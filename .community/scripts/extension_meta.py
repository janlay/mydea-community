"""Read an Extension script's exports without running it.

Read literal metadata, selected capabilities, and the poster handler on each literal query.
Skip query factories and unrelated expressions such as parameter builders.
"""
from __future__ import annotations

import re

IDENTIFIER = re.compile(r"[A-Za-z_$][\w$]*")
NUMBER = re.compile(r"-?\d+(?:\.\d+)?")
KEYWORD = re.compile(r"(true|false|null)(?![\w$])")
STRING = re.compile(r"\"((?:\\.|[^\"\\\n])*)\"|'((?:\\.|[^'\\\n])*)'", re.S)
TEMPLATE = re.compile(r"`(?:\\.|[^`\\])*`", re.S)
SPACE = re.compile(r"(?:\s+|//[^\n]*|/\*.*?\*/)+", re.S)
ESCAPE = re.compile(r"\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)", re.S)
ESCAPES = {"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}
KEYWORDS = {"true": True, "false": False, "null": None}


class LiteralError(ValueError):
    pass


def _unescape(match: re.Match) -> str:
    code = match.group(1)
    if code[0] in "ux" and len(code) > 1:
        return chr(int(code[1:], 16))
    return ESCAPES.get(code, code)


class _Reader:
    def __init__(self, text: str, pos: int, name: str):
        self.text = text
        self.pos = pos
        self.name = name

    def error(self) -> LiteralError:
        line = self.text.count("\n", 0, self.pos) + 1
        return LiteralError(f"export {self.name} must be a literal (line {line})")

    def peek(self) -> str:
        """The next significant character; whitespace and comments are skipped first."""
        match = SPACE.match(self.text, self.pos)
        if match:
            self.pos = match.end()
        return self.text[self.pos:self.pos + 1]

    def expect(self, char: str) -> None:
        if self.peek() != char:
            raise self.error()
        self.pos += 1

    def string(self) -> str:
        match = STRING.match(self.text, self.pos)
        if not match:
            raise self.error()
        self.pos = match.end()
        body = match.group(1) if match.group(1) is not None else match.group(2)
        return ESCAPE.sub(_unescape, body)

    def key(self) -> str:
        if self.peek() in {"'", '"'}:
            return self.string()
        match = IDENTIFIER.match(self.text, self.pos)
        if not match:
            raise self.error()
        self.pos = match.end()
        return match.group()

    def value(self):
        char = self.peek()
        if char == "{":
            self.pos += 1
            return dict(self.sequence("}", self.pair))
        if char == "[":
            self.pos += 1
            return self.sequence("]", self.value)
        if char in {"'", '"'}:
            return self.string()
        match = NUMBER.match(self.text, self.pos)
        if match:
            self.pos = match.end()
            return float(match.group()) if "." in match.group() else int(match.group())
        match = KEYWORD.match(self.text, self.pos)
        if match:
            self.pos = match.end()
            return KEYWORDS[match.group()]
        raise self.error()

    def pair(self) -> tuple[str, object]:
        key = self.key()
        self.expect(":")
        return key, self.value()

    def capability(self) -> tuple[str, object]:
        """Read the literals the validator needs; skip the other handler declarations."""
        key = self.key()
        self.expect(":")
        if key in {"query", "uses", "playback", "activity", "subtitles"}:
            return key, self.value()
        self.skip_value()
        return key, None

    def query_field(self) -> tuple[str, object]:
        if self.peek() in {"'", '"'} or IDENTIFIER.match(self.text, self.pos):
            key = self.key()
            if key == "resolveImage":
                self.expect(":")
                return key, self.value()
        self.skip_value()
        return "", None

    def query_image(self) -> object:
        if self.peek() != "{":
            self.skip_value()
            return None
        self.pos += 1
        return dict(self.sequence("}", self.query_field)).get("resolveImage")

    def sequence(self, close: str, read) -> list:
        items = []
        while self.peek() != close:
            items.append(read())
            if self.peek() == ",":
                self.pos += 1
            elif self.peek() != close:
                raise self.error()
        self.pos += 1
        return items

    def skip_value(self) -> None:
        """Step over an expression that is not read, such as a function call or an identifier."""
        depth = 0
        while True:
            char = self.peek()
            if char == "":
                raise self.error()
            if depth == 0 and char in {",", "}", "]", ")"}:
                return
            if char in {"'", '"'}:
                self.string()
                continue
            if char == "`":
                match = TEMPLATE.match(self.text, self.pos)
                if not match:
                    raise self.error()
                self.pos = match.end()
                continue
            if char in {"{", "[", "("}:
                depth += 1
            elif char in {"}", "]", ")"}:
                depth -= 1
            self.pos += 1


def _export(text: str, name: str) -> _Reader | None:
    match = re.search(rf"^export\s+const\s+{name}\s*=", text, re.M)
    return _Reader(text, match.end(), name) if match else None


def read_extension(text: str) -> dict:
    """Return the Extension exports. A missing export is None; a non-literal export raises LiteralError."""
    queries = _export(text, "queries")
    result: dict = {"schemaVersion": None, "meta": None, "capabilities": None,
                    "has_queries": queries is not None, "query_images": []}
    if queries and queries.peek() == "[":
        queries.pos += 1
        result["query_images"] = queries.sequence("]", queries.query_image)
    for name in ("schemaVersion", "meta"):
        reader = _export(text, name)
        if reader is not None:
            result[name] = reader.value()
    reader = _export(text, "capabilities")
    if reader is not None:
        reader.expect("{")
        result["capabilities"] = dict(reader.sequence("}", reader.capability))
    return result
