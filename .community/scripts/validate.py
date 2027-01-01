#!/usr/bin/env python3
"""Validate Community resources and their local List references."""
from __future__ import annotations

import codecs
import json
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

try:
    from jsonschema import Draft202012Validator
except ImportError:
    print("Install the validation dependency first: python3 -m pip install jsonschema", file=sys.stderr)
    raise SystemExit(2)

from extension_meta import LiteralError, read_extension

ROOT = Path(__file__).resolve().parents[2]
KINDS = {"pages": "page", "lists": "list", "themes": "theme"}
LIST_NOTICE = {"license": "CC-BY-NC-SA-4.0", "homepage": "https://github.com/janlay/mydea-community"}
NAME = re.compile(r"^[a-z0-9][a-z0-9-]*\.(page|list|theme)\.json$")
# Collection is not a published resource kind: its definition lives inline in the Page that uses
# it. A stray *.collection.json would sail past NAME's kind-specific glob unnoticed, so it gets
# its own explicit rejection below instead.
STRAY_COLLECTION = re.compile(r"^[a-z0-9][a-z0-9-]*\.collection\.json$")
# Language tag: a language subtag plus an optional script subtag, such as zh, zh-Hans or
# zh-Hant. Region subtags are rejected on purpose: Chinese is separated by script, never
# by region, so zh-CN, zh-HK and zh-TW are not accepted.
IDENTIFIER = re.compile(r"^[a-z0-9][a-z0-9-]*$")
LANGUAGE = re.compile(r"^[a-z]{2,3}(?:-[A-Z][a-z]{3})?$")
# Shared directories hold language-independent resources, stored flat instead of by collection.
SHARED_DIRS = {"themes", "extensions"}
EXTENSIONS = ROOT / "extensions"
EXTENSION_SCRIPT = re.compile(r"^([a-z0-9][a-z0-9-]*)\.extension\.js$")
EXTENSION_ICON = re.compile(r"^([a-z0-9][a-z0-9-]*)\.png$")
EXTENSION_META_KEYS = {"id", "version", "name", "title", "description", "icon", "author", "url",
                       "concurrentRequests", "domains", "requiresCredential",
                       "designatedLanguage"}
# Service identifiers of the app's built-in scripts (source.rs::BUILTINS) and its other providers.
RESERVED_SERVICE_IDS = {"tmdb", "imdb", "trakt", "letterboxd", "rottentomatoes", "mdblist",
                        "nuvio", "douban", "tvdb", "mydea", "library", "plex", "emby",
                        "jellyfin", "arr", "catalog"}
SUPPORTED_SCHEMA_VERSIONS = {1}
CAPABILITY_KEYS = {"query", "search", "lookup", "metadata", "account", "activity", "subtitles", "playback", "uses"}
ACTIVITY_STATES = {"watchlist", "watching", "watched", "rating"}
ACTIVITY_OPTIONS = {"seasons", "incremental"}
ACTIVITY_MEDIA_TYPES = {"movie", "show", "season", "episode"}
RAW_BASE = "https://raw.githubusercontent.com/janlay/mydea-community/main/"
HOST = re.compile(r"(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?")
BUILTIN_ICON = re.compile(r"builtin:[A-Za-z][A-Za-z0-9]*")
MAX_SCRIPT_BYTES = 512 * 1024
MAX_ICON_BYTES = 128 * 1024
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
REEXPORT = "re-export the script from the Mydea source"
# Extensions run only inside the app's sandbox as service scripts, so they may not load code themselves.
FORBIDDEN_CODE = [
    (re.compile(r"^export\s+default\b", re.M), "must not use export default"),
    (re.compile(r"^import\s", re.M), "must not contain a top-level import statement"),
    (re.compile(r"\bimport\s*\("), "must not use import()"),
    (re.compile(r"\brequire\s*\("), "must not call require()"),
    (re.compile(r"\beval\s*\("), "must not call eval()"),
    (re.compile(r"\bnew\s+Function\s*\("), "must not call new Function()"),
]


def localized_paths(pattern: str) -> list[Path]:
    """Resources under top-level category directories: <category>/<collection>/<language>/<file>."""
    return sorted(path for category in ROOT.iterdir()
                  if category.is_dir() and not category.name.startswith(".") and category.name not in SHARED_DIRS
                  for path in category.glob(f"*/*/{pattern}"))


def fail(path: Path, message: str) -> None:
    print(f"✗ {path.relative_to(ROOT)}: {message}", file=sys.stderr)


def schema_validator(kind: str):
    path = ROOT / ".community" / "schemas" / f"{kind}.schema.json"
    if not path.exists():
        return None
    schema = json.loads(path.read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema)


def local_list(value: object) -> str | None:
    """A Community List reference: a bare filename, or a repository-relative
    <category>/<collection>/<language>/<file>.list.json path. Absolute http(s) URLs point
    outside the repository and are left alone; relative path steps are never accepted."""
    if not isinstance(value, str) or not value or urlparse(value).scheme in {"http", "https"}:
        return None
    value = value.lstrip("/")
    if not value.endswith(".list.json") or ".." in value.split("/"):
        return None
    parts = value.split("/")
    if len(parts) == 1:
        return value
    if (len(parts) == 4 and all(IDENTIFIER.fullmatch(part) for part in parts[:2])
            and LANGUAGE.fullmatch(parts[2]) and NAME.fullmatch(parts[3])):
        return value
    return None


def check_list_refs(value: object) -> list[str]:
    found: list[str] = []
    if isinstance(value, dict):
        for key, child in value.items():
            if key in {"url", "list", "listUrl", "listURL", "source"}:
                candidate = local_list(child)
                if candidate:
                    found.append(candidate)
            found.extend(check_list_refs(child))
    elif isinstance(value, list):
        for child in value:
            found.extend(check_list_refs(child))
    return sorted(set(found))


def check_icon(path: Path) -> int:
    data = path.read_bytes()
    if data[:8] != PNG_SIGNATURE or len(data) < 24:
        fail(path, "must be a PNG image")
        return 1
    width, height = struct.unpack(">II", data[16:24])
    if width != height or len(data) > MAX_ICON_BYTES:
        fail(path, "must be a square PNG of at most 128 KiB")
        return 1
    return 0


def activity_problems(activity: object) -> list[str]:
    """The rules of `capabilities.activity`; the app turns the capability off for an invalid declaration."""
    field = "field capabilities.activity"
    if not isinstance(activity, dict):
        return [f"{field} must be an object"]
    problems = [f"{field}.{key} is not an activity state or option"
                for key in sorted(set(activity) - ACTIVITY_STATES - ACTIVITY_OPTIONS)]
    problems += [f"{field}.{key} must be a boolean"
                 for key in sorted(ACTIVITY_OPTIONS & set(activity)) if not isinstance(activity[key], bool)]
    has_handler = False
    for name in sorted(ACTIVITY_STATES & set(activity)):
        state = activity[name]
        if not isinstance(state, dict):
            problems.append(f"{field}.{name} must be an object with pull, push, and mediaTypes")
            continue
        problems += [f"{field}.{name}.{key} is not a field of an activity state"
                     for key in sorted(set(state) - {"pull", "push", "mediaTypes"})]
        for direction in ("pull", "push"):
            if direction in state:
                has_handler = True
                if not (isinstance(state[direction], str) and state[direction].strip()):
                    problems.append(f"{field}.{name}.{direction} must be a non-empty handler name")
        if "mediaTypes" in state:
            types = state["mediaTypes"]
            if (not isinstance(types, list) or not types or not all(isinstance(kind, str) for kind in types)
                    or len(set(types)) != len(types) or not set(types) <= ACTIVITY_MEDIA_TYPES):
                problems.append(f"{field}.{name}.mediaTypes must be a non-empty list of movie, show, season, or episode without duplicates")
    if not has_handler:
        problems.append(f"{field} must have a pull or push handler in at least one state")
    return problems


def check_extension(path: Path, node: str | None) -> int:
    identifier = EXTENSION_SCRIPT.fullmatch(path.name)[1]
    raw = path.read_bytes()
    errors = 0

    def problem(message: str) -> None:
        nonlocal errors
        fail(path, message)
        errors += 1

    if raw.startswith(codecs.BOM_UTF8):
        problem("must not start with a byte order mark")
    if len(raw) > MAX_SCRIPT_BYTES:
        problem("must be at most 512 KiB")
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        problem("must use UTF-8 encoding")
        return errors
    for pattern, message in FORBIDDEN_CODE:
        if pattern.search(text):
            problem(f"{message}; {REEXPORT}")
    try:
        script = read_extension(text)
    except LiteralError as exc:
        problem(f"{exc}; {REEXPORT}")
        return errors
    if type(script["schemaVersion"]) is not int or script["schemaVersion"] not in SUPPORTED_SCHEMA_VERSIONS:
        problem(f"export schemaVersion must be one of {sorted(SUPPORTED_SCHEMA_VERSIONS)}; {REEXPORT}")
    capabilities = script["capabilities"]
    # A subtitle provider has no query (the app loads it for the online subtitle search).
    if not script["has_queries"] and "subtitles" not in (capabilities or {}):
        problem(f"missing export queries; {REEXPORT}")
    for index, handler in enumerate(script["query_images"]):
        if handler is not None and not (isinstance(handler, str) and handler.strip()):
            problem(f"field queries[{index}].resolveImage must be a non-empty handler name or null")
    if not isinstance((script["meta"] or {}).get("description", ""), str):
        problem("field meta.description must be a string")
    if capabilities is None:
        problem(f"missing export capabilities; {REEXPORT}")
    else:
        for key in sorted(set(capabilities) - CAPABILITY_KEYS):
            problem(f"field capabilities.{key} is not a Mydea capability; {REEXPORT}")
        if "query" in capabilities:
            query = capabilities["query"]
            if isinstance(query, dict):
                for key in sorted(set(query) - {"resolveImage"}):
                    problem(f"field capabilities.query.{key} is not a query option")
                handler = query.get("resolveImage")
                if "resolveImage" in query and not (isinstance(handler, str) and handler.strip()):
                    problem("field capabilities.query.resolveImage must be a non-empty handler name")
            elif not isinstance(query, bool):
                problem("field capabilities.query must be a boolean or an object")
        if "playback" in capabilities:
            playback = capabilities["playback"]
            if (not isinstance(playback, dict) or not {"resolve"} <= set(playback) <= {"resolve", "detail"}
                    or not all(isinstance(handler, str) and handler.strip() for handler in playback.values())):
                problem("field capabilities.playback must be an object with a non-empty resolve handler and an optional detail handler")
        if "activity" in capabilities:
            for message in activity_problems(capabilities["activity"]):
                problem(message)
        if "subtitles" in capabilities:
            subtitles = capabilities["subtitles"]
            if (not isinstance(subtitles, dict) or set(subtitles) != {"search", "fetch"}
                    or not all(isinstance(subtitles[key], str) and subtitles[key].strip() for key in ("search", "fetch"))):
                problem("field capabilities.subtitles must be an object with non-empty search and fetch handlers")
        if "uses" in capabilities and not (isinstance(capabilities["uses"], list)
                                           and all(isinstance(use, str) for use in capabilities["uses"])):
            problem("field capabilities.uses must be a list of strings")
    meta = script["meta"]
    if not isinstance(meta, dict):
        problem(f"missing export meta or it is not an object; {REEXPORT}")
        return errors
    for key in sorted(set(meta) - EXTENSION_META_KEYS):
        problem(f"field meta.{key} is not a Mydea meta field; {REEXPORT}")
    if meta.get("id") != identifier:
        problem("field meta.id must match the filename")
    elif identifier in RESERVED_SERVICE_IDS:
        problem("field meta.id is reserved for a built-in service")
    for key in ("name", "author"):
        if key == "author" and key not in meta:
            continue
        if not isinstance(meta.get(key), str) or not meta[key].strip():
            problem(f"field meta.{key} must be a non-empty string")
    if not isinstance(meta.get("version"), str) or not re.fullmatch(r"[0-9]+(\.[0-9]+)*", meta["version"]):
        problem("field meta.version must be digits, optionally in dot-separated parts")
    domains = meta.get("domains")
    if not isinstance(domains, list) or not domains or not all(
            isinstance(domain, str) and (domain == "*" or HOST.fullmatch(domain.removeprefix("*.")))
            for domain in domains):
        problem("field meta.domains must be a non-empty list of lowercase hosts, *.host patterns, or * without a scheme or port")
    if "url" in meta and not (isinstance(meta["url"], str) and urlparse(meta["url"]).scheme == "https"
                              and urlparse(meta["url"]).netloc):
        problem("field meta.url must be an https URL")
    if "icon" in meta:
        icon = meta["icon"]
        if icon in (f"{identifier}.png", f"{RAW_BASE}extensions/{identifier}.png"):
            if not (EXTENSIONS / f"{identifier}.png").is_file():
                problem(f"field meta.icon points at {icon} but that file is missing")
        elif not (isinstance(icon, str) and (BUILTIN_ICON.fullmatch(icon) or (
                urlparse(icon).scheme in ("http", "https") and urlparse(icon).netloc))):
            problem(f"field meta.icon must be builtin:<Name>, an http(s) URL of an image or page, or {identifier}.png")
    if meta.get("requiresCredential") is not None and not isinstance(meta["requiresCredential"], bool):
        problem("field meta.requiresCredential must be true, false, or null")
    if "concurrentRequests" in meta and not (type(meta["concurrentRequests"]) is int
                                             and 1 <= meta["concurrentRequests"] <= 60):
        problem("field meta.concurrentRequests must be an integer from 1 to 60")
    if node:
        check = subprocess.run([node, "--input-type=module", "--check"], input=text, text=True, capture_output=True)
        if check.returncode:
            detail = next((line for line in check.stderr.splitlines() if "SyntaxError" in line), "syntax error")
            problem(f"must be valid JavaScript ({detail.strip()}); {REEXPORT}")
    return errors


def check_extensions() -> int:
    paths = sorted(p for p in EXTENSIONS.iterdir() if not p.name.startswith(".")) if EXTENSIONS.is_dir() else []
    node = shutil.which("node")
    if node is None:
        print("notice: node is not on PATH; Extension syntax checks were skipped", file=sys.stderr)
    errors = 0
    for path in paths:
        icon = EXTENSION_ICON.fullmatch(path.name)
        if path.is_dir():
            fail(path, "extensions must be flat; remove this subdirectory")
            errors += 1
        elif EXTENSION_SCRIPT.fullmatch(path.name):
            errors += check_extension(path, node)
        elif icon and (EXTENSIONS / f"{icon[1]}.extension.js").is_file():
            errors += check_icon(path)
        else:
            fail(path, "only <id>.extension.js scripts and <id>.png icons of existing Extensions belong in extensions/")
            errors += 1
    print("✓ extensions validation complete")
    return errors


def main() -> int:
    validators = {kind: schema_validator(kind) for kind in KINDS.values()}
    errors = 0
    for path in localized_paths("*.collection.json"):
        if path.is_file() and STRAY_COLLECTION.fullmatch(path.name):
            fail(path, "standalone Collection resources are no longer published; embed the Collection in the Page that uses it")
            errors += 1
    for directory, kind in KINDS.items():
        paths = (sorted((ROOT / directory).glob("**/*")) if kind == "theme"
                 else localized_paths(f"*.{kind}.json"))
        for path in paths:
            if not path.is_file():
                continue
            language = None
            if kind != "theme":
                language = path.parent.name
                parent_parts = list(path.parents)[1:3]
                if (not LANGUAGE.fullmatch(language) or not all(IDENTIFIER.fullmatch(p.name) for p in parent_parts)):
                    fail(path, "localized resources must be stored as <category>/<collection>/<language>/<file>")
                    errors += 1
            elif path.parent != ROOT / directory:
                fail(path, "themes must remain flat")
                errors += 1
            if not NAME.fullmatch(path.name) or not path.name.endswith(f".{kind}.json"):
                fail(path, f"filename must be <id>.{kind}.json and use only lowercase letters, digits, and hyphens")
                errors += 1
                continue
            try:
                raw = path.read_bytes()
                text = raw.decode("utf-8")
                value = json.loads(text)
            except UnicodeDecodeError:
                fail(path, "must use UTF-8 encoding")
                errors += 1
                continue
            except json.JSONDecodeError as exc:
                fail(path, f"invalid JSON (line {exc.lineno}, column {exc.colno})")
                errors += 1
                continue
            if validators[kind] is None:
                fail(path, f"no upstream OpenAPI schema is available for {kind}")
                errors += 1
                continue
            messages = sorted(validators[kind].iter_errors(value), key=lambda e: tuple(map(str, e.path)))
            for error in messages:
                location = ".".join(map(str, error.path)) or "root object"
                fail(path, f"field {location}: {error.message}; re-export the resource from Mydea")
                errors += 1
            if kind == "list":
                for key, expected in LIST_NOTICE.items():
                    if value.get(key) != expected:
                        fail(path, f"field {key} must be {expected!r}; it keeps the license notice in every copy")
                        errors += 1
            if kind == "page" and language:
                local_lists = {p.name for p in path.parent.glob("*.list.json")}
                for ref in check_list_refs(value):
                    if "/" in ref:
                        if not (ROOT / ref).is_file():
                            fail(path, f"referenced Community List does not exist in this repository: {ref}")
                            errors += 1
                    elif ref not in local_lists:
                        fail(path, f"referenced Community List does not exist in the same collection: {ref}")
                        errors += 1
        print(f"✓ {directory} validation complete")
    errors += check_extensions()
    featured = ROOT / ".community" / "featured.json"
    try:
        data = json.loads(featured.read_text(encoding="utf-8"))
        for category in [*KINDS, "extensions"]:
            entries = data.get(category, [] if category in SHARED_DIRS else {})
            if isinstance(entries, dict):
                entries = [identifier for language_entries in entries.values() for identifier in language_entries]
            for identifier in entries:
                if category == "extensions":
                    available = {p.name[: -len(".extension.js")] for p in EXTENSIONS.glob("*.extension.js")}
                elif category == "themes":
                    available = {p.stem.rsplit(".", 1)[0] for p in (ROOT / category).glob(f"*.{KINDS[category]}.json")}
                else:
                    available = {identifier for p in localized_paths(f"*.{KINDS[category]}.json")
                                 for identifier in (p.stem.rsplit(".", 1)[0], f"{p.parents[2].name}/{p.parents[1].name}/{p.stem.rsplit('.', 1)[0]}")}
                if not isinstance(identifier, str) or identifier not in available:
                    fail(featured, f"Featured resource does not exist in {category}: {identifier}")
                    errors += 1
    except (OSError, json.JSONDecodeError) as exc:
        fail(featured, f"cannot read: {exc}")
        errors += 1
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
