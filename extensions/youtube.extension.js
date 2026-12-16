export const schemaVersion = 1;
export const meta = {
  description: "How YouTube channel and playlist browsing works",
  version: "1",
  id: "youtube",
  name: "YouTube",
  author: "Mydea",
  url: "https://www.youtube.com/",
  icon: "builtin:youtube",
  designatedLanguage: "en-US",
  domains: ["www.youtube.com", "i.ytimg.com", "i2.ytimg.com"],
  // 普通 YouTube 视频不是 Movie / TV Show，不走 TMDB 身份补全。
  requiresMetadataCompletion: false,
  playsInBackground: true,
};

// 网页登录（ARCH-script-runtime §5）：已登录 Google 时 `passive` 直接跳回 YouTube。
// cookie 进账号 jar，只有 `account: true` 的请求带这份身份。
export const signIn = {
  url:
    "https://accounts.google.com/ServiceLogin?service=youtube&passive=true&continue=" +
    "https%3A%2F%2Fwww.youtube.com%2Fsignin%3Faction_handle_signin%3Dtrue%26next%3D%252F",
  cookieDomains: ["youtube.com"],
  sessionCookies: ["LOGIN_INFO", "SAPISID", "__Secure-1PAPISID", "__Secure-3PAPISID"],
  clearDomains: ["youtube.com", "google.com", "youtube-nocookie.com", "googlevideo.com"],
  jar: "account",
};

export const config = [
  // Channel and playlist pages are large HTML pages.
  { name: "requestTimeout", title: "Timeout in seconds", type: "count", defaultValue: 30 },
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
  { name: "backgroundPlayback", title: "Background Playback on iPhone and iPad", type: "boolean", defaultValue: true },
  {
    name: "backgroundPlaybackDataSaver",
    title: "Data-Saving Background Playback on iPhone and iPad",
    description: "Playback may pause briefly when switching to or from the background.",
    type: "boolean",
    defaultValue: false,
  },
];

const paramPool = {
  // 订阅源：频道（链接可带标签页）、`@handle`、频道 ID、`/c/` 与 `/user/` 地址，或播放列表。
  subscription: {
    title: "Subscription",
    type: "input",
    required: true,
    placeholder: "channel URL, @username, channel ID, or playlist URL / ID (PL…)",
    description: "Separate channels and playlists with spaces or commas",
    paste: true,
    lookup: "subscriptionName",
  },
  // 从登录用户的订阅频道 / 自己的播放列表里挑一个，选中项的 ID 填进 subscription。
  channel_shortcut: {
    title: "Subscriptions",
    icon: "person.2",
    shortcut: "subscription",
    type: "youtubeChannel",
    lookup: "subscriptions",
  },
  playlist_shortcut: {
    title: "My Playlists",
    icon: "list.bullet",
    shortcut: "subscription",
    type: "youtubePlaylist",
    lookup: "myPlaylists",
  },
  page: { title: "Page", type: "page", defaultValue: "1", collapsed: true },
  page_size: { title: "Page Size", type: "count", defaultValue: "30", required: true, collapsed: true },
  sort_by: {
    title: "Sort by", type: "enumeration", defaultValue: "default", icon: "arrow.up.arrow.down",
    description: "Sorting playlists may take longer",
    enumOptions: [
      {title: "Default", value: "default"},
      {title: "Latest", value: "latest"},
      {title: "Popular", value: "popular"},
      {title: "Oldest", value: "oldest"},
    ],
  },
  exclude_streams: { title: "Excludes streams", type: "boolean", defaultValue: false },
  hide_members_only: { title: "Hide Member Only", type: "boolean", defaultValue: true },
  // 仅音频（PRD-youtube「仅音频」）：脚本不读取它。
  audio_only: {
    title: "Open to Listen",
    description: "Start playback in audio mode; you can switch to video at any time during playback.",
    type: "boolean",
    defaultValue: false,
  },
  // 只有订阅查询使用。
  removePattern: {
    title: "Remove from Title",
    description: "Case-insensitive Regular Expression. Every match is removed from the video titles.",
    type: "input",
    placeholder: "e.g. [.*?]|Official",
  },
};

function youtubeParams() {
  return Array.prototype.slice.call(arguments).map(function (name) {
    return Object.assign({ name: name }, paramPool[name]);
  });
}

// 过滤字段 = 查询函数产出的扁平源键（native 在映射前读源字段）。ID 类不声明。
const FILTERS = [
  { key: "title", title: "Title", type: "text" },
  { key: "channelTitle", title: "Channel", type: "text" },
  {
    key: "publishedAt",
    title: "Published",
    type: "date",
    description: "Approximate: YouTube gives a relative time on these pages",
  },
  { key: "duration", title: "Duration (sec)", type: "number" },
  // The channel or playlist input of the collection that gave the row. An offline download
  // keeps it: when no collection uses the input, the download goes (ARCH-offline §2 item 7).
  { key: "sourceInput", title: "Source", type: "text" },
];

function youtubeQuery(query) {
  return Object.assign({ isPrivate: true, resultType: "youtube", map: "map", filters: FILTERS }, query);
}

// 登录用户自己的列表：没登录时报错说明，而不是给一个空列表（见 ownListRows）。
function ownListQuery(name, ownList, title, symbol) {
  return youtubeQuery({
    function: name, ownList: ownList, requiresCredential: true, title: title, cacheTtlInDays: 0, symbol: symbol,
    params: youtubeParams("hide_members_only", "audio_only", "page", "page_size"),
  });
}

export const queries = [
  youtubeQuery({
    function: "search",
    title: "Search",
    symbol: "magnifyingglass",
    params: [{ name: "query", title: "Query", type: "input", required: true }].concat(youtubeParams("page_size", "audio_only")),
  }),
  youtubeQuery({
    function: "subscription",
    title: "Subscription",
    cacheTtlInDays: 0,
    symbol: "person.crop.rectangle.stack",
    params: youtubeParams("channel_shortcut", "playlist_shortcut", "subscription", "sort_by", "exclude_streams", "hide_members_only", "audio_only", "removePattern", "page", "page_size"),
    preserveOrder: true,
    // `$channel.title` / `$channel.icon`：选中订阅源时随 ID 一起写入。
    variables: [{ name: "channel", title: "Channel", param: "subscription" }],
    defaultTitle: "$channel.title",
  }),
  ownListQuery("history", "history", "History", "clock.arrow.circlepath"),
  ownListQuery("watch_later", "watchLater", "Watch Later", "clock"),
  ownListQuery("liked_videos", "liked", "Liked Videos", "hand.thumbsup"),
];

// Subscription accepts comma-separated sources. Apply the requested complete order before paging.
export async function subscription(params) {
  var p = params || {};
  return removeTitlePattern(await subscriptionPage(p), p.removePattern);
}

// 删除标题中匹配 removePattern 的片段；清空后保留原标题。
function removeTitlePattern(rows, pattern) {
  var text = _mydea.text(pattern);
  if (!text) return rows;
  var regex;
  try { regex = new RegExp(text, "gi"); } catch (error) { throw new Error("Remove from Title must be a valid regular expression."); }
  rows.forEach(function(row) {
    var title = _mydea.text(row.title).replace(regex, "").trim();
    if (title) row.title = title;
  });
  return rows;
}

async function subscriptionPage(p) {
  var inputs = channelInputs(p.subscription);
  var storedTitle = _mydea.text(((p.__mydeaParamTitles || {}).subscription));
  var singleName = inputs.length === 1 ? storedTitle || inputs[0] : "";
  var sort = _mydea.text(p.sort_by) || "default";
  if (["default", "latest", "popular", "oldest"].indexOf(sort) < 0) throw new Error("Invalid YouTube sort order.");
  if (!inputs.length) throw new Error("Enter a YouTube channel or playlist.");
  var page = pageNumber(p), size = pageSize(p);
  var start = (page - 1) * size, end = page * size;
  if (inputs.length === 1 && /\/featured\/?$/i.test(inputs[0].trim().replace(/[?#].*$/, ""))) {
    // channelForYouRows gives fresh rows on every call, so they can be changed in place.
    var featured = await channelForYouRows(inputs[0]);
    featured.forEach(function(row) {
      row.sourceInput = inputs[0];
      row._hideMemberOnly = p.hide_members_only !== false && row.membersOnly === true;
    });
    return featured.slice(start, end);
  }
  // A single explicit tab keeps the direct path, including its server-side paging.
  if (inputs.length === 1 && sort === "default") {
    var only = await subscriptionSource(inputs[0], p.exclude_streams === true);
    if (!only.playlist && only.urls.length === 1) {
      only.url = only.urls[0];
      return await subscriptionSourceRows(only, sort, start, end, p);
    }
  }
  // The video and stream tabs of a channel are merged by date first. Default order then orders the
  // rows of all sources by date as one list; explicit sort modes merge all candidates by their
  // exact facts.
  var rows = [], sourceRows = [], failed = [], successful = 0, ordered = sort !== "default";
  for (var j = 0; j < inputs.length; j++) {
    try {
      var source = await subscriptionSource(inputs[j], p.exclude_streams === true);
      var sourceEnd = source.playlist && ordered ? null : end;
      var tabs = [], tabFailures = [], lastError = null;
      for (var t = 0; t < source.urls.length; t++) {
        source.url = source.urls[t];
        try {
          tabs.push(await subscriptionSourceRows(source, sort, 0, sourceEnd, p, ordered));
        } catch (error) {
          lastError = error;
          var tab = source.urls[t].match(/\/(videos|streams|shorts)$/i);
          tabFailures.push({input: inputs[j], tab: tab ? tab[1].toLowerCase() : ""});
          if (error && error.youtubeConnectionFailure) break;
        }
      }
      if (!tabs.length) throw lastError;
      successful++;
      failed = failed.concat(tabFailures);
      if (ordered) {
        tabs.forEach(function(tab) { rows = rows.concat(tab); });
      } else {
        sourceRows.push(mergeTabsByDate(tabs));
      }
    } catch (_) {
      if (inputs.length === 1) throw new Error("Could not load " + singleName + ".");
      failed.push({input: inputs[j], tab: ""});
    }
  }
  if (!successful) throw new Error("No YouTube source could be loaded: " + inputs.join(", "));
  if (failed.length && page === 1) {
    _mydea.toastWarn("YouTube: could not load " + failed.map(function(failure) {
      var name = inputs.length === 1 ? singleName : failure.input;
      return name + (failure.tab ? " (" + failure.tab + ")" : "");
    }).join(", "));
  }
  if (!ordered) {
    rows = dedupeByVideoId([].concat.apply([], sourceRows));
    // One source keeps its own order (a playlist is a curated list). Mixed sources are one list
    // ordered by date, so the newest rows of every source appear before older rows of any source.
    if (sourceRows.length > 1) rows.sort(subscriptionDateOrder);
  } else {
    // Explicit sort modes merge all source prefixes before paging.
    rows = await subscriptionVideoFacts(dedupeByVideoId(rows), sort);
    rows.sort(function(a, b) {
      var left = sort === "popular" ? a._sortViews : Date.parse(a._sortDate);
      var right = sort === "popular" ? b._sortViews : Date.parse(b._sortDate);
      return sort === "oldest" ? left - right : right - left;
    });
  }
  return await withAccountListTitles(rows.slice(start, end), p.__mydeaPreviousVideoIds);
}

// Each tab is newest first; a row without a date (live or upcoming) counts as newest.
function mergeTabsByDate(tabs) {
  var rows = [], heads = tabs.map(function() { return 0; });
  while (true) {
    var pick = -1;
    for (var i = 0; i < tabs.length; i++) {
      if (heads[i] < tabs[i].length && (pick < 0 || subscriptionDate(tabs[i][heads[i]]) > subscriptionDate(tabs[pick][heads[pick]]))) pick = i;
    }
    if (pick < 0) return rows;
    rows.push(tabs[pick][heads[pick]++]);
  }
}

// Newest first; a row without a date counts as newest. Sort is stable, so equal dates keep the
// input order of the sources and the order within a source.
function subscriptionDateOrder(a, b) {
  var left = subscriptionDate(a), right = subscriptionDate(b);
  return left === right ? 0 : left < right ? 1 : -1;
}

function subscriptionDate(row) {
  var time = Date.parse(row.publishedAt);
  return isNaN(time) ? Infinity : time;
}

async function subscriptionSource(input, excludeStreams) {
  var playlistId = parsePlaylistId(input);
  if (playlistId) return {
    playlist: true, accountOwned: isAccountOwnedPlaylist(playlistId),
    urls: ["https://www.youtube.com/playlist?list=" + enc(playlistId)], input: input,
  };
  var source = await resolveSource(input);
  if (!source) throw new Error("A YouTube source is unavailable or invalid.");
  var explicit = /\/(videos|streams|shorts)\/?$/i.test(_mydea.text(input).trim().replace(/[?#].*$/, ""));
  var tabs = excludeStreams ? ["videos"] : explicit ? [source.tab] : ["videos", "streams"];
  return {playlist: false, urls: tabs.map(function(tab) { return "https://www.youtube.com" + source.path + "/" + tab; }), input: input};
}

function subscriptionSortToken(root, name) {
  var found = null;
  walk(root, function(node) {
    var chip = node.chipViewModel || node.chipCloudChipRenderer;
    if (!chip || _mydea.text(label(chip.text)).toLowerCase() !== name) return;
    var endpoint = chip.tapCommand || chip.navigationEndpoint || chip.serviceEndpoint || {};
    var command = endpoint.innertubeCommand || endpoint;
    found = { selected: chip.selected === true || chip.isSelected === true, token: _mydea.text((command.continuationCommand || {}).token) };
  });
  return found;
}

function subscriptionNextToken(root) {
  var token = "";
  walk(root.contents || root, function(node) {
    if (token || !node.continuationItemRenderer) return;
    var endpoint = node.continuationItemRenderer.continuationEndpoint || {};
    token = _mydea.text((endpoint.continuationCommand || {}).token);
  });
  return token;
}

function isBrowsePage(data) {
  return data && (data.onResponseReceivedActions || data.actions || data.contents || data.items);
}

async function subscriptionSourceRows(source, sort, start, end, params, needsFacts) {
  // 带账号时 YouTube 偶尔给一个只有 responseContext 的空壳页（重取也一样）：退回匿名读取。
  var html = await youtubePage(source.url, PARSE_LANGUAGE, true, false, true);
  var data = parseInitialData(html);
  if (!data || !data.contents) data = parseInitialData(html = await youtubePage(source.url, PARSE_LANGUAGE, false, false, true));
  if (!data || !data.contents || typeof data.contents !== "object") throw new Error("YouTube source is unavailable or could not be parsed.");
  var unavailable = false;
  walk(data, function(node) { if (node.alertRenderer && node.alertRenderer.type === "ERROR") unavailable = true; });
  if (unavailable) throw new Error("YouTube source is unavailable.");
  var owner = pageOwnerTitle(data), ownerId = source.playlist ? "" : pageChannelId(data), currentToken = "";
  // The Streams tab has no reliable Latest sort chip. Sort its rows by the video's exact
  // publish date below instead of trying to apply a Videos-tab chip to the Streams page.
  var nativeSort = sort !== "latest" || !/\/streams\/?$/i.test(source.url);
  if (!source.playlist && sort !== "default" && nativeSort) {
    var chip = subscriptionSortToken(data, sort);
    if (!chip) {
      // A signed-in account can override hl=en; the anonymous page gives English chip labels.
      chip = subscriptionSortToken(parseInitialData(await youtubePage(source.url, PARSE_LANGUAGE, false, false, true)), sort);
      if (chip) chip.selected = false;
    }
    if (!chip || (!chip.selected && !chip.token)) throw new Error("YouTube sort order is unavailable for this channel.");
    if (!chip.selected) {
      currentToken = chip.token;
      data = await continuationPage(html, currentToken, PARSE_LANGUAGE, true);
      if (!isBrowsePage(data)) throw new Error("Could not load YouTube sorted videos.");
    } else if (sort !== "latest") {
      // The anonymous title request must open the same sort even when the account already did.
      currentToken = chip.token;
    }
  }
  var sortContext = needsFacts ? {
    key: _mydea.firstMatch(html, /"INNERTUBE_API_KEY":"([^"]+)"/),
    version: _mydea.firstMatch(html, /"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)
  } : null;
  var collected = [], seen = {}, seenVideos = {}, cursor = currentToken;
  while (true) {
    var chunk = fillOwner(lockupRows(data.contents || data), owner, ownerId);
    // Account-owned playlists cannot be read anonymously. Resolve their titles after paging.
    if (source.accountOwned) chunk.forEach(function(row) { row._needsAccountListTitle = true; });
    else chunk = await withOriginalTitles(chunk, source.url, html, cursor);
    chunk.forEach(function(row) {
      if (seenVideos[row.videoId]) return;
      seenVideos[row.videoId] = true;
      row._hideMemberOnly = params.hide_members_only !== false && row.membersOnly === true;
      row.sourceInput = source.input;
      if (needsFacts) row._sortContext = sortContext;
      collected.push(row);
    });
    if (end !== null && collected.length >= end) break;
    var next = subscriptionNextToken(data);
    if (!next) break;
    if (seen[next]) throw new Error("YouTube pagination repeated a page.");
    seen[next] = true;
    cursor = next;
    data = await continuationPage(html, next, PARSE_LANGUAGE, true);
    if (!isBrowsePage(data)) throw new Error("Could not load the next YouTube page.");
  }
  return end === null ? collected : collected.slice(start, end);
}

// Fetch only missing facts, through the native parallel queue. Promise.all around
// individual bridge calls is still serial; a small POST batch makes real parallel requests.
async function subscriptionVideoFacts(rows, sort) {
  var missing = [], resolved = [];
  function valid(facts) {
    return facts && (sort === "popular"
      ? typeof facts.views === "number" && Number.isFinite(facts.views)
      : facts.published && Number.isFinite(Date.parse(facts.published)));
  }
  function apply(row, facts) {
    row._sortDate = facts.published;
    row._sortViews = facts.views;
    if (facts.published) row.publishedAt = facts.published;
    delete row._sortContext;
    resolved.push(row);
  }
  rows.forEach(function(row) {
    var cached = _mydea.cache.get("youtube-sort-facts-v1:" + row.videoId), facts = null;
    if (cached) { try { facts = JSON.parse(cached); } catch (_) {} }
    if (valid(facts)) apply(row, facts); else missing.push(row);
  });
  for (var start = 0; start < missing.length; start += 8) {
    var batch = missing.slice(start, start + 8), context = batch[0]._sortContext || {};
    if (!context.key) throw new Error("YouTube video metadata is unavailable.");
    var bodies = batch.map(function(row) {
      var version = (row._sortContext || {}).version;
      if (!version) throw new Error("YouTube video metadata is unavailable.");
      return {context: {client: {clientName: "WEB", clientVersion: version, hl: PARSE_LANGUAGE}}, videoId: row.videoId};
    });
    var responses = await _mydea.http.postAll(
      "https://www.youtube.com/youtubei/v1/player?key=" + enc(context.key), bodies,
      {headers: {Accept: "application/json"}, account: true}
    );
    for (var n = 0; n < batch.length; n++) {
      var response = responses[n];
      if (!isOk(response) || !response.data || typeof response.data !== "object") {
        throw new Error("Could not load YouTube video metadata.");
      }
      var details = response.data.videoDetails || {};
      var micro = ((response.data.microformat || {}).playerMicroformatRenderer || {});
      var views = _mydea.text(details.viewCount), published = _mydea.text(micro.publishDate || micro.uploadDate);
      var count = /^\d+$/.test(views) ? Number(views) : null;
      var facts = {published: published, views: Number.isSafeInteger(count) ? count : null};
      if (!valid(facts)) throw new Error(sort === "popular" ? "YouTube view count is unavailable for a video." : "YouTube upload date is unavailable for a video.");
      if (facts.published && Number.isFinite(Date.parse(facts.published)) && facts.views !== null) {
        _mydea.cache.set("youtube-sort-facts-v1:" + batch[n].videoId, JSON.stringify(facts), 3600);
      }
      apply(batch[n], facts);
    }
  }
  return resolved;
}

function channelInputs(value) {
  return _mydea.text(value).split(",").map(function (part) {
    return part.trim();
  }).filter(Boolean);
}

// 登录用户的页面及其 browse 续页（最多 20 次）。没登录返回 null，由界面提示登录。
async function accountPages(url) {
  var html = await youtubePage(url, PARSE_LANGUAGE, true);
  if (html.indexOf('"LOGGED_IN":true') < 0) return null;
  var pages = [parseInitialData(html)];
  var token = continuationToken(pages[0]);
  for (var page = 0; token && page < 20; page++) {
    var next = await continuationPage(html, token, PARSE_LANGUAGE, true);
    if (!next) break;
    pages.push(next);
    var nextToken = continuationToken(next);
    token = nextToken === token ? "" : nextToken;
  }
  return pages;
}

// 登录用户订阅的频道（`lookup`）：订阅管理页的 `channelRenderer`，按名称排序。
export async function subscriptions() {
  var pages = await accountPages("https://www.youtube.com/feed/channels");
  if (!pages) return [];
  var seen = {};
  return subscriptionRows(pages)
    .filter(function (row) {
      if (seen[row.value]) return false;
      seen[row.value] = true;
      return true;
    })
    .sort(function (a, b) {
      return a.title.localeCompare(b.title);
    });
}

function subscriptionRows(root) {
  var rows = [];
  walk(root, function (node) {
    var renderer = node.channelRenderer;
    if (!renderer || !/^UC[\w-]{20,}$/.test(_mydea.text(renderer.channelId))) return;
    var title = label(renderer.title);
    if (!title) return;
    rows.push({
      value: renderer.channelId,
      title: title,
      subtitle: _mydea.text((renderer.subscriberCountText || {}).simpleText) || undefined,
      image: avatarURL((renderer.thumbnail || {}).thumbnails),
    });
  });
  return rows;
}

// 登录用户自己的播放列表（`lookup`），保持页面顺序。
export async function myPlaylists() {
  var pages = await accountPages("https://www.youtube.com/feed/playlists");
  return pages ? playlistRows(pages) : [];
}

// 频道公开信息（`lookup`）：读取频道导航与公开播放列表。
// `subtitle` 是导航标签列表；播放列表行的 `subtitle` 是视频数。
export async function channelPlaylists(request) {
  var channel = await resolveChannel(_mydea.text((request || {}).keyword).trim());
  if (!channel.path) return [];
  var html = await youtubePage("https://www.youtube.com" + channel.path + "/playlists?view=1&sort=lad&flow=grid", PARSE_LANGUAGE, false);
  var channelId = channel.channelId || _mydea.firstMatch(html, /"channelId":"(UC[\w-]{20,})"/);
  if (!channelId) return [];
  var data = parseInitialData(html);
  // The channel name shows beside the "Channel" menu item; the ID stands in when the page has none.
  var name = _mydea.text((((data || {}).metadata || {}).channelMetadataRenderer || {}).title);
  var tabs = channelNavigationTabs(data);
  if (tabs.indexOf("home") >= 0) {
    try {
      var featuredRows = await channelForYouRows(
        "https://www.youtube.com" + channel.path + "/featured",
        {path: channel.path, channelId: channelId}, name);
      if (featuredRows.length) tabs.push("forYou");
    } catch (_) {}
  }
  return [{ isGroup: true, value: channelId, title: name || channelId, subtitle: "tabs:" + tabs.join(",") }]
    .concat(playlistRows(data));
}

function channelNavigationTabs(root) {
  var found = {};
  walk(root, function(node) {
    var tab = node.tabRenderer;
    if (!tab) return;
    var endpoint = tab.endpoint || {};
    var url = _mydea.text((((endpoint.commandMetadata || {}).webCommandMetadata || {}).url))
      || _mydea.text(((endpoint.browseEndpoint || {}).canonicalBaseUrl));
    var match = url.match(/\/(videos|streams|shorts|featured)\/?(?:[?#].*)?$/i);
    if (match) found[match[1].toLowerCase() === "featured" ? "home" : match[1].toLowerCase()] = true;
  });
  return ["videos", "home", "streams", "shorts"].filter(function(tab) { return found[tab]; });
}

function channelSectionTitle(renderer) {
  var header = renderer.header || {}, content = renderer.content || {};
  var richShelf = content.richShelfRenderer || {}, richHeader = richShelf.header || {};
  var candidates = [
    renderer.title, renderer.titleText, content.title,
    (header.shelfHeaderRenderer || {}).title,
    (header.richSectionHeaderRenderer || {}).title,
    (header.richListHeaderRenderer || {}).title,
    (header.carouselHeaderRenderer || {}).title,
    richShelf.title,
    (richHeader.shelfHeaderRenderer || {}).title,
    (richHeader.richSectionHeaderRenderer || {}).title,
  ];
  for (var i = 0; i < candidates.length; i++) {
    var value = candidates[i] || {};
    var title = (label(value) || _mydea.text(value.content)
      || _mydea.text((((value.dynamicTextViewModel || {}).text || {}).content))).trim();
    if (title) return title;
  }
  return "";
}

function channelForYouSection(root) {
  var found = null;
  walk(root, function(node) {
    ["shelfRenderer", "richShelfRenderer", "richSectionRenderer", "itemSectionRenderer", "reelShelfRenderer"]
      .forEach(function(key) {
        var renderer = node[key];
        if (!found && renderer && channelSectionTitle(renderer).toLowerCase() === "for you") found = node;
      });
  });
  return found;
}

async function channelForYouRows(input, resolvedChannel, channelTitle) {
  var channel = resolvedChannel || await resolveChannel(input);
  if (!channel.path) return [];
  var htmlChannelId = channel.channelId || parseChannelId(input);
  var cacheKey = "youtube-channel-for-you-v1:" + htmlChannelId;
  if (htmlChannelId) {
    var cached = _mydea.cache.get(cacheKey);
    if (cached) { try { return JSON.parse(cached); } catch (_) {} }
  }
  var url = "https://www.youtube.com" + channel.path + "/featured";
  var data = parseInitialData(await youtubePage(url, PARSE_LANGUAGE, true, false, true));
  if (!data || !data.contents) data = parseInitialData(await youtubePage(url, PARSE_LANGUAGE, false, false, true));
  var shelf = channelForYouSection(data);
  var channelId = htmlChannelId || pageChannelId(data);
  var sourceInput = channelId ? "https://www.youtube.com/channel/" + channelId + "/featured" : url;
  var rows = fillOwner(shelf ? dedupeByVideoId(lockupRows(shelf)) : [], channelTitle || pageOwnerTitle(data), channelId);
  rows.forEach(function(row) { row.sourceInput = sourceInput; });
  if (channelId) _mydea.cache.set(cacheKey, JSON.stringify(rows), 300);
  return rows;
}

// 页面里的播放列表卡片，按出现顺序去重。
function playlistRows(data) {
  var rows = [], seen = {};
  walk(data, function (node) {
    var id = "", title = "", count = "";
    var lockup = node.lockupViewModel, grid = node.gridPlaylistRenderer;
    if (lockup && lockup.contentType === "LOCKUP_CONTENT_TYPE_PLAYLIST") {
      id = _mydea.text(lockup.contentId);
      title = _mydea.text((((lockup.metadata || {}).lockupMetadataViewModel || {}).title || {}).content);
      count = playlistCount(lockup.contentImage);
    } else if (grid) {
      id = _mydea.text(grid.playlistId);
      title = runsText((grid.title || {}).runs);
      count = _mydea.firstMatch(JSON.stringify(grid.videoCountShortText || {}), /([\d,]+)/);
    }
    if (!id || !title || seen[id]) return;
    seen[id] = true;
    var row = { value: id, title: title };
    if (count) row.subtitle = count.replace(/,/g, "");
    rows.push(row);
  });
  return rows;
}

// 手填的订阅源没有名称与头像（`$channel.title` / `$channel.icon`）：编辑器在编辑结束时按输入值调
// 这个 `lookup`。名称取原语言那份（见 `TITLE_LANGUAGE`）。多个源时名称用 ", " 连起来、头像取第一个
// 源的；有一个查不出名称就不给。播放列表带账号读，否则私有列表读不到。
export async function subscriptionName(request) {
  var input = _mydea.text((request || {}).keyword).trim();
  var sources = await Promise.all(channelInputs(input).map(async function (part) {
    var playlistId = parsePlaylistId(part);
    if (playlistId) {
      var playlist = parseInitialData(
        await youtubePage("https://www.youtube.com/playlist?list=" + enc(playlistId), TITLE_LANGUAGE, true),
      );
      var owner;
      walk(playlist, function (node) {
        if (!owner && node.videoOwnerRenderer) owner = node.videoOwnerRenderer;
      });
      return {
        title: _mydea.text((((playlist || {}).metadata || {}).playlistMetadataRenderer || {}).title),
        image: avatarURL(((owner || {}).thumbnail || {}).thumbnails),
      };
    }
    var source = await resolveSource(part);
    if (!source) return { title: "" };
    var data = parseInitialData(await youtubePage("https://www.youtube.com" + source.path, TITLE_LANGUAGE, false));
    var channel = ((data || {}).metadata || {}).channelMetadataRenderer || {};
    return { title: _mydea.text(channel.title), image: avatarURL((channel.avatar || {}).thumbnails) };
  }));
  var titles = sources.map(function (source) { return source.title; });
  if (!titles.length || titles.indexOf("") >= 0) return [];
  return [{ value: input, title: titles.join(", "), image: sources[0].image }];
}

function avatarURL(thumbnails) {
  var image = largestSource(thumbnails);
  return image ? image.replace(/^\/\//, "https://") : undefined;
}

// 频道标签页是 URL 的最后一段。去掉标签页后按频道输入解析；只有 videos / shorts / streams 列视频，其余读 `videos`。
var CHANNEL_TABS = /\/(videos|shorts|streams|playlists|community|channels|featured|releases|podcasts|store|about)$/i;

async function resolveSource(input) {
  var raw = _mydea.text(input).trim();
  var text = raw.replace(/[?#].*$/, "").replace(/\/+$/, "");
  var tab = CHANNEL_TABS.exec(text);
  // 视频链接的 `v=` 在去掉查询串之前取出，交给 resolveChannel 反查频道。
  var resolved = await resolveChannel(parseVideoId(raw) ? raw : tab ? text.slice(0, -tab[0].length) : text);
  if (!resolved.path) return null;
  var name = tab ? tab[1].toLowerCase() : "videos";
  return {
    path: resolved.path,
    channelId: resolved.channelId,
    tab: name === "shorts" || name === "streams" ? name : "videos",
  };
}

// 频道输入可以是频道链接、`@handle`、频道 ID，或者该频道任意一个视频的链接（观看页带着频道 ID）。
async function resolveChannel(input) {
  var direct = channelPath(input);
  if (direct) return { path: direct, channelId: parseChannelId(input) };
  var videoId = parseVideoId(input);
  if (!videoId) return { path: "", channelId: "" };
  var response = await _mydea.http.get(
    "https://www.youtube.com/watch?v=" + enc(videoId) + "&app=desktop",
    { headers: { Accept: "text/html" } },
  );
  var channelId = _mydea.firstMatch(typeof response.data === "string" ? response.data : "", /"browseId":"(UC[\w-]{20,})"/);
  if (!channelId) return { path: "", channelId: "" };
  return { path: "/channel/" + channelId, channelId: channelId };
}

// watch 链接、短链、embed、Shorts 与裸 11 位 id（与 native 侧 `YouTubePlayerHost.videoId` 同口径）。
function parseVideoId(value) {
  var text = _mydea.text(value).trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  var query = text.match(/[?&]v=([\w-]{11})/);
  if (query) return query[1];
  var path = text.match(/(?:youtu\.be|\/embed|\/shorts|\/live)\/([\w-]{11})/);
  return path ? path[1] : "";
}

// 只取结果页的第一页：视频、直播（没有时长）、频道、播放列表，保持 YouTube 的结果顺序；
// Shorts 与会员专享的视频播不了，丢掉。
export async function search(params) {
  var p = params || {};
  var query = _mydea.text(p.query).trim();
  if (!query) return [];
  var url = "https://www.youtube.com/results?search_query=" + enc(query);
  var html = await youtubePage(url, PARSE_LANGUAGE, true);
  var data = parseInitialData(html);
  if (!data) throw new Error("Cannot read YouTube search results. Sign in to YouTube in Services and try again.");
  var rows = lockupRows(data, true).filter(function (row) {
    return !row.isShort && !row.membersOnly;
  });
  rows.forEach(function (row) {
    if (!row.kind) row.kind = row.duration ? "video" : "stream";
  });
  rows = await withOriginalTitles(rows, url, html, "");
  return dedupeByVideoId(rows).slice(0, pageSize(p));
}

export async function history(params) {
  return await ownListRows("https://www.youtube.com/feed/history", params || {});
}

export async function watch_later(params) {
  return await ownListRows("https://www.youtube.com/playlist?list=WL", params || {}, true);
}

// 赞过的视频：YouTube 本身按点赞时间倒序，不需要反转。
export async function liked_videos(params) {
  return await ownListRows("https://www.youtube.com/playlist?list=LL", params || {});
}

// 登录用户自己的列表取自页面里的 `ytInitialData`：首页直接解 HTML，第二页起用页面自带的 InnerTube key 走
// browse continuation。请求带账号身份，没登录就报错说明。`newestFirst`：新加的在末尾（Watch Later）——
// 读完全部续页（最多 20 次）后反转，再按页切。
async function ownListRows(url, params, newestFirst) {
  var page = pageNumber(params), size = pageSize(params);
  var html = await youtubePage(url, PARSE_LANGUAGE, true, true);
  if (html.indexOf('"LOGGED_IN":true') < 0) {
    if (html.indexOf('"LOGGED_IN":false') >= 0) {
      throw new Error("Sign in to YouTube in Services to see this list.");
    }
    throw new Error("Could not read the YouTube list.");
  }
  var data = parseInitialData(html);
  var rows = data ? lockupRows(data) : [];
  if (!rows.length) return [];
  // 条目行里不带频道名时按页面所有者补齐。
  var owner = pageOwnerTitle(data);
  fillOwner(rows, owner);

  var token = continuationToken(data);
  if (newestFirst) {
    for (var chunk = 0; token && chunk < 20; chunk++) {
      var more = await continuationPage(html, token, PARSE_LANGUAGE, true);
      if (!more) break;
      rows = rows.concat(lockupRows(more));
      token = continuationToken(more);
    }
    rows = rows.reverse();
  } else {
    var seenTokens = {};
    while (token && dedupeByVideoId(rows).length < page * size) {
      if (seenTokens[token]) throw new Error("YouTube pagination repeated a page.");
      seenTokens[token] = true;
      var next = await continuationPage(html, token, PARSE_LANGUAGE, true);
      if (!next) throw new Error("Could not load the next YouTube page.");
      var known = dedupeByVideoId(rows).length;
      rows = rows.concat(fillOwner(lockupRows(next), owner));
      // 续页只重复已有视频时停下：删掉历史条目后分页会错位，每页都带新 token，不停就一直翻下去。
      if (dedupeByVideoId(rows).length === known) break;
      token = continuationToken(next);
    }
  }
  rows = dedupeByVideoId(rows).slice((page - 1) * size, page * size);
  rows = await withOriginalAccountListTitles(rows, params.__mydeaPreviousVideoIds);
  rows.forEach(function (row) {
    row._hideMemberOnly = params.hide_members_only !== false && row.membersOnly === true;
  });
  return rows;
}

// 解析用英文页面：相对时间与播放量只按英文认。显式给 `hl`，否则登录账号的界面语言会盖过来。
var PARSE_LANGUAGE = "en";
// 取原始标题用的界面语言。YouTube 按界面语言给译名或机翻标题；祖鲁语几乎没有上传者译名，也不机翻，
// 实测给的都是原始标题。这一份不带账号：登录后 `hl` 与 Accept-Language 都不起作用（实测）。
var TITLE_LANGUAGE = "zu";

// 当前账号：桌面版账号切换器的接口。没登录时拿到的不是 JSON。多账号取选中的那个；名字依次退到
// Google 账号头与频道 handle。
export async function getAccount() {
  var membership = youtubePage("https://www.youtube.com/paid_memberships", PARSE_LANGUAGE, true, true)
    .then(parseMembership).catch(function () { return ""; });
  var response = await _mydea.http.get("https://www.youtube.com/getAccountSwitcherEndpoint", { account: true });
  if (response.error) throw new Error(String(response.error));
  var data = response.data;
  if (typeof data === "string") {
    try { data = JSON.parse(data.replace(/^\)\]}'[^\n]*\n/, "")); } catch (_) { data = null; }
  }
  var accounts = [], header = null;
  walk(data, function (node) {
    if (node.accountName) accounts.push(node);
    if (!header && node.googleAccountHeaderRenderer) header = node.googleAccountHeaderRenderer;
  });
  var selected = accounts.filter(function (item) { return item.isSelected; })[0] || accounts[0] || {};
  // Runs are joined as given: their spaces belong to the name.
  function text(value) {
    return value && (value.simpleText || (value.runs || []).map(function (run) { return run.text || ""; }).join(""));
  }
  var handle = text(selected.channelHandle);
  var name = text(selected.accountName) || text((header || {}).name) || handle;
  if (!name) return { signedIn: false };
  var plan = await membership;
  _mydea.log.info("account membership: " + (plan || "none"));
  var photos = (selected.accountPhoto || {}).thumbnails || [];
  var photo = (photos[photos.length - 1] || {}).url || "";
  return {
    username: name,
    handle: handle || undefined,
    avatar: photo ? (photo.indexOf("//") === 0 ? "https:" + photo : photo) : undefined,
    plan: plan || undefined,
  };
}

// 服务页账号行的计数：稍后观看列表头部的视频数。读不出数量时抛错，交给核心报告。
export async function getAccountStats() {
  var count = parseWatchLaterCount(await youtubePage("https://www.youtube.com/playlist?list=WL", PARSE_LANGUAGE, true, true));
  if (!count) throw new Error("The Watch Later count is not on the page.");
  return { stats: [{ key: "watchLater", value: Number(count) }] };
}

// 先找 `playlistHeaderRenderer.numVideosText`，再退到任意「N videos」文案（头部 stats / byline）。
function parseWatchLaterCount(html) {
  var data = parseInitialData(html);
  if (!data) return "";
  var header = (data.header || {}).playlistHeaderRenderer || {};
  var text = JSON.stringify(header.numVideosText || header.stats || header.byline || {});
  var count = _mydea.firstMatch(text, /([\d,]+)\s*(?:videos?|episodes?)/) || _mydea.firstMatch(text, /"text":"([\d,]+)"/) ||
    _mydea.firstMatch(JSON.stringify(data.header || data.metadata || {}), /"(?:text|simpleText|content)":"([\d,]+) videos?"/);
  return count.replace(/,/g, "");
}

// 会员状态：顶栏 logo 的 iconType 带 PREMIUM，或会员列表里有 YouTube Premium。读不出返回空。
function parseMembership(html) {
  var text = JSON.stringify(parseInitialData(html));
  return /"iconType":"[A-Z_]*PREMIUM[A-Z_]*"/.test(text) || /YouTube Premium/.test(text) ? "Premium" : "";
}

// 取桌面页面 HTML。保留平台 UA；app=desktop 防止 iPhone UA 重定向到移动站。
async function youtubePage(url, hl, account, requireSuccess, failOnConnectionError) {
  var response;
  try {
    response = await _mydea.http.get(url + (url.indexOf("?") < 0 ? "?" : "&") + "app=desktop&hl=" + hl, {
      headers: { Accept: "text/html", "Accept-Language": hl },
      account: account,
    });
  } catch (error) {
    if (failOnConnectionError) throw youtubeConnectionFailure();
    throw error;
  }
  if (requireSuccess && (!response || response.error || response.statusCode < 200 || response.statusCode >= 300)) {
    throw new Error("Could not load the YouTube page.");
  }
  if (failOnConnectionError && (!response || response.error)) throw youtubeConnectionFailure();
  return response && typeof response.data === "string" ? response.data : "";
}

function youtubeConnectionFailure() {
  var error = new Error("YouTube request failed.");
  error.youtubeConnectionFailure = true;
  return error;
}

// 用同一页的匿名 hl=zu 版本按视频 ID 换上原始标题；`pageToken` 为空表示第一页。取不到时保留英文页
// 的标题（请求失败已由 native 记日志）。
async function withOriginalTitles(rows, url, html, pageToken) {
  var data = null;
  try {
    data = pageToken
      ? await continuationPage(html, pageToken, TITLE_LANGUAGE, false)
      : parseInitialData(await youtubePage(url, TITLE_LANGUAGE, false));
  } catch (error) {}
  var titles = {};
  lockupRows(data || {}).forEach(function (row) {
    titles[row.videoId] = row.title;
  });
  rows.forEach(function (row) {
    if (titles[row.videoId]) row.title = titles[row.videoId];
  });
  return rows;
}

// 账号列表本身不可匿名读取：只为原始合集缓存中没有的视频匿名读取观看页的原始标题。
async function withOriginalAccountListTitles(rows, previousVideoIds) {
  if (!Array.isArray(previousVideoIds) || !previousVideoIds.length) return rows;
  var previous = {};
  previousVideoIds.forEach(function (id) { previous[id] = true; });
  var targets = rows.filter(function (row) { return row.videoId && !previous[row.videoId]; });
  if (!targets.length) return rows;
  var responses;
  try {
    responses = await _mydea.http.getAll(targets.map(function (row) {
      return "https://www.youtube.com/watch?v=" + enc(row.videoId) + "&app=desktop&hl=" + TITLE_LANGUAGE;
    }), { headers: { Accept: "text/html", "Accept-Language": TITLE_LANGUAGE }, timeout: 30 });
  } catch (error) {
    return rows;
  }
  targets.forEach(function (row, i) {
    var response = responses[i];
    var html = isOk(response) && typeof response.data === "string" ? response.data : "";
    var encoded = _mydea.firstMatch(html, /"videoDetails":\{"videoId":"[\w-]+","title":"((?:\\.|[^"\\])*)"/);
    if (encoded) {
      try { row.title = JSON.parse('"' + encoded + '"'); } catch (_) {}
    }
  });
  return rows;
}

async function withAccountListTitles(rows, previousVideoIds) {
  await withOriginalAccountListTitles(rows.filter(function (row) { return row._needsAccountListTitle; }), previousVideoIds);
  rows.forEach(function (row) { delete row._needsAccountListTitle; });
  return rows;
}

function isOk(response) {
  return !!response && typeof response.statusCode === "number" && response.statusCode >= 200 && response.statusCode < 300;
}

async function continuationPage(html, token, hl, account) {
  var key = _mydea.firstMatch(html, /"INNERTUBE_API_KEY":"([^"]+)"/);
  var version = _mydea.firstMatch(html, /"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
  if (!key || !version) return null;
  var response = await _mydea.http.post(
    "https://www.youtube.com/youtubei/v1/browse?key=" + enc(key),
    {
      context: { client: { clientName: "WEB", clientVersion: version, hl: hl } },
      continuation: token,
    },
    { headers: { Accept: "application/json" }, account: account },
  );
  return isOk(response) && response.data && typeof response.data === "object" ? response.data : null;
}

// `var ytInitialData = {...};` 里的那段 JSON：按花括号配平切出来（跳过字符串里的括号），
// 不用正则跨 1 MB 文本回溯。`_mydea.jsonFromScript` 不认字符串，标题里的括号会切错。
function parseInitialData(html) {
  var marker = html ? html.indexOf("ytInitialData") : -1;
  var start = marker < 0 ? -1 : html.indexOf("{", marker);
  if (start < 0) return null;
  var depth = 0, inString = false, escaped = false;
  for (var i = start; i < html.length; i++) {
    var ch = html.charAt(i);
    if (escaped) escaped = false;
    else if (ch === "\\") escaped = true;
    else if (ch === '"') inString = !inString;
    else if (inString) continue;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) {
      try { return JSON.parse(html.slice(start, i + 1)); } catch (e) { return null; }
    }
  }
  return null;
}

// 当前的卡片模型是 `lockupViewModel`（取代了早先的 `videoRenderer`，两种都认）。
// `withEntities`：搜索结果页还认频道与播放列表（行带 `kind`，没有 `videoId`，以 `entityId` 去重）。
function lockupRows(root, withEntities) {
  var rows = [], position = 0;
  function add(row) {
    if (!row) return;
    rows.push(row);
    position++;
  }
  walk(root, function (node) {
    var short = node.shortsLockupViewModel, lockup = node.lockupViewModel;
    if (short) return add(markMembersOnly(rowFromShort(short, position), short));
    var entity = withEntities && entityRow(node, position);
    if (entity) return add(entity);
    if (lockup && lockup.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") {
      return add(markMembersOnly(rowFromLockup(lockup, position), lockup));
    }
    // 播放列表页（含 Watch Later）的条目。
    if (node.playlistVideoRenderer) {
      return add(markMembersOnly(rowFromPlaylistVideoRenderer(node.playlistVideoRenderer, position), node.playlistVideoRenderer));
    }
    if (node.videoRenderer) add(markMembersOnly(rowFromVideoRenderer(node.videoRenderer, position), node.videoRenderer));
  });
  return rows;
}

// 搜索结果里的频道（`channelRenderer`）与播放列表（`lockupViewModel`，旧写法 `playlistRenderer`）。
function entityRow(node, position) {
  var channel = node.channelRenderer;
  if (channel) {
    var channelId = _mydea.text(channel.channelId);
    var name = label(channel.title);
    if (!/^UC[\w-]{20,}$/.test(channelId) || !name) return null;
    var handle = [(channel.subscriberCountText || {}).simpleText, (channel.videoCountText || {}).simpleText]
      .map(_mydea.text)
      .filter(Boolean)
      .join(" · ");
    return {
      kind: "channel",
      entityId: "youtube-channel:" + channelId,
      channelId: channelId,
      title: name,
      description: handle || undefined,
      thumbnail: avatarURL((channel.thumbnail || {}).thumbnails),
      link: "https://www.youtube.com/channel/" + channelId,
      position: position,
    };
  }
  var lockup = node.lockupViewModel, legacy = node.playlistRenderer;
  var playlistId = "", row = null;
  if (lockup && lockup.contentType === "LOCKUP_CONTENT_TYPE_PLAYLIST") {
    playlistId = _mydea.text(lockup.contentId);
    var metadata = (lockup.metadata || {}).lockupMetadataViewModel || {};
    var parts = metadataParts(metadata);
    var image = lockup.contentImage || {};
    row = {
      title: _mydea.text((metadata.title || {}).content),
      channelTitle: parts.channelTitle,
      channelId: parts.channelId,
      videoCount: playlistCount(image),
      thumbnail: largestSource(
        (((((image.collectionThumbnailViewModel || {}).primaryThumbnail || {}).thumbnailViewModel || {}).image || {}).sources)
          || ((image.thumbnailViewModel || {}).image || {}).sources,
      ),
    };
  } else if (legacy) {
    playlistId = _mydea.text(legacy.playlistId);
    row = {
      title: label(legacy.title),
      channelTitle: runsText((legacy.shortBylineText || {}).runs),
      channelId: channelIdIn(legacy.shortBylineText),
      videoCount: _mydea.text(legacy.videoCount).replace(/,/g, ""),
      thumbnail: largestSource((legacy.thumbnails || [{}])[0].thumbnails || (legacy.thumbnail || {}).thumbnails),
    };
  }
  if (!playlistId || !row || !row.title) return null;
  row.kind = "playlist";
  row.entityId = "youtube-playlist:" + playlistId;
  row.playlistId = playlistId;
  row.link = "https://www.youtube.com/playlist?list=" + playlistId;
  row.position = position;
  return row;
}

// 封面角标「28 videos」（`PARSE_LANGUAGE` 下的英文）。
function playlistCount(image) {
  return _mydea.firstMatch(JSON.stringify(image || {}), /"text":"([\d,]+) (?:videos?|episodes?|lessons?)"/);
}

// 会员专享视频带一个徽标：新卡片是 `BADGE_MEMBERS_ONLY`，旧卡片是 `BADGE_STYLE_TYPE_MEMBERS_ONLY`。
function markMembersOnly(row, node) {
  if (row && /"(BADGE_MEMBERS_ONLY|BADGE_STYLE_TYPE_MEMBERS_ONLY)"/.test(JSON.stringify(node))) {
    row.membersOnly = true;
  }
  return row;
}

function rowFromShort(short, position) {
  var videoId = _mydea.text((((short.onTap || {}).innertubeCommand || {}).reelWatchEndpoint || {}).videoId);
  var title = _mydea.text(((short.overlayMetadata || {}).primaryText || {}).content);
  if (!videoId || !title) return null;
  return {videoId: videoId, title: title, isShort: true,
    thumbnail: largestSource(((((short.thumbnailViewModel || {}).thumbnailViewModel || {}).image || {}).sources)),
    position: position};
}

function rowFromLockup(lockup, position) {
  var videoId = _mydea.text(lockup.contentId);
  var metadata = (lockup.metadata || {}).lockupMetadataViewModel || {};
  var title = _mydea.text((metadata.title || {}).content);
  if (!videoId || !title) return null;
  var parts = metadataParts(metadata);
  return {
    videoId: videoId,
    title: title,
    channelTitle: parts.channelTitle,
    channelId: parts.channelId,
    publishedAt: approximateDate(parts.publishedText),
    publishedText: parts.publishedText,
    duration: durationSeconds(lockupBadgeText(lockup)),
    thumbnail: largestSource(
      (((lockup.contentImage || {}).thumbnailViewModel || {}).image || {}).sources,
    ),
    watchedPercent: firstNumber(lockup.contentImage, "startPercent"),
    position: position,
  };
}

// 播放列表页的条目：时长给秒数，相对时间在 `videoInfo` 里（"1.2M views • 2 years ago"）。
function rowFromPlaylistVideoRenderer(renderer, position) {
  var videoId = _mydea.text(renderer.videoId);
  var title = label(renderer.title);
  if (!videoId || !title) return null;
  var publishedText = (((renderer.videoInfo || {}).runs) || [])
    .map(function (run) { return _mydea.text(run.text); })
    .filter(function (text) { return /ago$/i.test(text); })[0] || "";
  return {
    videoId: videoId,
    title: title,
    channelTitle: runsText((renderer.shortBylineText || {}).runs),
    channelId: channelIdIn(renderer.shortBylineText),
    publishedAt: approximateDate(publishedText),
    publishedText: publishedText,
    duration: _mydea.intValue(renderer.lengthSeconds) || durationSeconds((renderer.lengthText || {}).simpleText),
    thumbnail: largestSource((renderer.thumbnail || {}).thumbnails),
    watchedPercent: firstNumber(renderer.thumbnailOverlays, "percentDurationWatched"),
    position: position,
  };
}

// 旧卡片模型，保留以免一改版两头都断。
function rowFromVideoRenderer(renderer, position) {
  var videoId = _mydea.text(renderer.videoId);
  var title = label(renderer.title);
  if (!videoId || !title) return null;
  var publishedText = _mydea.text((renderer.publishedTimeText || {}).simpleText);
  return {
    videoId: videoId,
    title: title,
    channelTitle: runsText((renderer.ownerText || {}).runs),
    channelId: channelIdIn(renderer.ownerText || renderer.shortBylineText),
    publishedAt: approximateDate(publishedText),
    publishedText: publishedText,
    duration: durationSeconds((renderer.lengthText || {}).simpleText),
    thumbnail: largestSource((renderer.thumbnail || {}).thumbnails),
    isShort: /^\/shorts\//.test(_mydea.text((((renderer.navigationEndpoint || {}).commandMetadata || {}).webCommandMetadata || {}).url)),
    position: position,
  };
}

// 页面所有者（频道页的频道名 / 播放列表页的列表作者）：`pageHeaderViewModel` 或旧的 `c4TabbedHeaderRenderer`。
function pageOwnerTitle(root) {
  var title = "";
  walk(root, function (node) {
    var header = node.pageHeaderViewModel || node.c4TabbedHeaderRenderer;
    if (title || !header || !header.title) return;
    title = typeof header.title === "string" ? header.title
      : _mydea.text(((header.title.dynamicTextViewModel || {}).text || {}).content) || _mydea.text(header.title.content);
  });
  return title;
}

// 补上整页共用的频道名与频道 ID。
function fillOwner(rows, owner, ownerId) {
  rows.forEach(function (row) {
    if (owner && !row.channelTitle) row.channelTitle = owner;
    if (ownerId && !row.channelId) row.channelId = ownerId;
  });
  return rows;
}

// 频道名不是播放量、相对时间或时长；按形状排除掉，剩下的第一个才当频道名。
function isChannelNamePart(text) {
  return !/ago$/i.test(text) && !/^[\d.,]+\s*[KMB]?(\s*views?)?$/i.test(text) && !/^\d+(:\d+)+$/.test(text);
}

// Read only the channel metadata or byline, never an arbitrary browse ID from the page.
function channelIdIn(node) {
  var id = "";
  walk(node, function(value) {
    var candidate = (value.browseEndpoint || {}).browseId;
    if (!id && /^UC[\w-]{20,}$/.test(_mydea.text(candidate))) id = candidate;
  });
  return id;
}

function pageChannelId(root) {
  var id = _mydea.text(((((root || {}).metadata || {}).channelMetadataRenderer || {}).externalId));
  return /^UC[\w-]{20,}$/.test(id) ? id : "";
}

// 频道名是第一个像名字的 part；相对时间是唯一带 "ago" 的 part（取 accessibilityLabel 的完整写法）。
function metadataParts(metadata) {
  var result = { channelTitle: "", channelId: "", publishedText: "" };
  ((((metadata.metadata || {}).contentMetadataViewModel || {}).metadataRows) || []).forEach(function (row) {
    (row.metadataParts || []).forEach(function (part) {
      var text = _mydea.text((part.text || {}).content);
      if (!text) return;
      if (!result.channelTitle && isChannelNamePart(text)) {
        result.channelTitle = text;
        result.channelId = channelIdIn(part);
      }
      if (/ago$/i.test(text)) result.publishedText = _mydea.text(part.accessibilityLabel || text);
    });
  });
  return result;
}

function lockupBadgeText(lockup) {
  var text = "";
  (((lockup.contentImage || {}).thumbnailViewModel || {}).overlays || []).forEach(function (overlay) {
    ((overlay.thumbnailBottomOverlayViewModel || {}).badges || []).forEach(function (badge) {
      var value = _mydea.text((badge.thumbnailBadgeViewModel || {}).text);
      if (!text && /^\d+(:\d+)+$/.test(value)) text = value;
    });
  });
  return text;
}

function durationSeconds(text) {
  var value = _mydea.text(text);
  if (!/^\d+(:\d+)+$/.test(value)) return null;
  return value.split(":").reduce(function (total, part) {
    return total * 60 + parseInt(part, 10);
  }, 0);
}

// 频道页与列表页只给相对时间（"2 weeks ago" 或 "2w ago"）。卡片与 Filter 要日期，故倒推一个近似的
// 时刻（带时间，「3 hours ago」才不会变成「今天」）；排序仍以页面顺序为准。`mo` 先于 `m` 判断。
function approximateDate(text) {
  var match = _mydea.text(text).toLowerCase().match(/(\d+)\s*([a-z]+)/);
  if (!match) return "";
  var seconds = [
    [/^mo/, 2629800],
    [/^s/, 1],
    [/^m/, 60],
    [/^h/, 3600],
    [/^d/, 86400],
    [/^w/, 604800],
    [/^y/, 31557600],
  ].filter(function (entry) {
    return entry[0].test(match[2]);
  })[0];
  if (!seconds) return "";
  return new Date(Date.now() - parseInt(match[1], 10) * seconds[1] * 1000).toISOString().slice(0, 19) + "Z";
}

function largestSource(sources) {
  var best = "", bestWidth = -1;
  (Array.isArray(sources) ? sources : []).forEach(function (source) {
    var width = _mydea.intValue(source.width) || 0;
    var url = _mydea.text(source.url);
    if (url && width >= bestWidth) {
      best = url;
      bestWidth = width;
    }
  });
  return best;
}

function runsText(runs) {
  return (Array.isArray(runs) ? runs : []).map(function (run) { return _mydea.text(run.text); }).join("");
}

// 纯文本或 `{simpleText}` / `{runs}` 形式的文字。
function label(value) {
  if (typeof value === "string") return value;
  return _mydea.text((value || {}).simpleText) || runsText((value || {}).runs);
}

// 缩略图上那条红色进度：登录用户自己的列表才有，是账号在所有设备上的观看进度。
function firstNumber(root, key) {
  var value = null;
  walk(root, function (node) {
    if (value === null && typeof node[key] === "number") value = node[key];
  });
  return value;
}

function continuationToken(root) {
  var token = "";
  walk(root, function (node) {
    if (!token && node.continuationCommand) token = _mydea.text(node.continuationCommand.token);
  });
  return token;
}

function walk(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) return node.forEach(function (item) { walk(item, visit); });
  visit(node);
  Object.keys(node).forEach(function (key) { walk(node[key], visit); });
}

function pageNumber(params) {
  return Math.max(1, _mydea.intValue(params.page) || 1);
}

function pageSize(params) {
  var value = _mydea.intValue(params.page_size) || 30;
  if (value < 1) return 30;
  return value > 60 ? 60 : value;
}

function dedupeByVideoId(rows) {
  var seen = {};
  return rows.filter(function (row) {
    var id = row.videoId || row.entityId;
    if (seen[id]) return false;
    seen[id] = true;
    return true;
  });
}

// native 在源字段上过滤后对存活行调用此映射（见 query 的 map 声明）。
export function map(rows) {
  return (Array.isArray(rows) ? rows : []).filter(function(row) { return !row._hideMemberOnly; }).map(function(row) {
    var item = row.entityId ? entityItem(row) : _mydea.youtubeItem(row);
    if (item) {
      item.serviceFields = row.serviceFields || {};
      if (row.channelId) item.serviceFields.channelId = row.channelId;
      if (row.kind) item.serviceFields.kind = row.kind;
      if (row.playlistId) item.serviceFields.playlistId = row.playlistId;
      if (row.isShort) item.serviceFields.isShort = "true";
      if (row.kind === "playlist" && row.channelTitle) item.serviceFields.channelTitle = row.channelTitle;
      if (row.kind === "playlist" && row.videoCount) item.serviceFields.videoCount = row.videoCount;
    }
    return item;
  }).filter(function (item) { return item !== null && item !== undefined; });
}

// 频道与播放列表的卡片：没有 `videoUrl`，不能直接起播。
function entityItem(row) {
  return _mydea.mediaItem({
    id: row.entityId,
    sourceType: "youtube",
    title: row.title,
    posterPath: row.thumbnail,
    description: row.description,
    mediaType: "video",
    link: row.link,
  });
}

// 频道页路径：`@handle`（handle 里也可能有点号）、`UC…` 频道 ID 与旧式 `/c/`、`/user/`。
// 其余带协议、带斜杠的一律认不出，交给上层提示，否则会拼出 `/@https://youtu.be/xxx` 这种路径。
function channelPath(value) {
  var text = _mydea.text(value).trim().replace(/\/+$/, "");
  if (!text) return "";
  if (/^@[\w.-]+$/.test(text)) return "/" + text;
  if (/^[\w-]+$/.test(text)) return "/channel/" + text;
  var match = _mydea.firstMatch(text, /youtube\.com\/(channel\/UC[\w-]+)/i) || _mydea.firstMatch(text, /youtube\.com\/(@[\w.-]+)/i)
    || _mydea.firstMatch(text, /youtube\.com\/((?:c|user)\/[\w.-]+)/i);
  return match ? "/" + match : "";
}

// feed 只认 channel_id：解不出就返回空串。
function parseChannelId(value) {
  var text = _mydea.text(value).trim().replace(/\/+$/, "");
  if (/^[\w-]+$/.test(text)) return text;
  return _mydea.firstMatch(text, /youtube\.com\/channel\/(UC[\w-]+)/i);
}

// 播放列表：`list=` 链接，或播放列表前缀的 ID（`WL` 为稍后观看）。频道 ID 以 `UC` 开头，不在这里认。
function parsePlaylistId(value) {
  var text = _mydea.text(value).trim().replace(/\/+$/, "");
  var match = _mydea.firstMatch(text, /[?&]list=([\w-]+)/i);
  if (match) return match;
  return /^(PL|UU|FL|OL|RD)[\w-]{8,}$/.test(text) || text === "WL" || text === "LL" ? text : "";
}

function isAccountOwnedPlaylist(playlistId) {
  return playlistId === "WL" || playlistId === "LL";
}

function enc(value) {
  return encodeURIComponent(_mydea.text(value));
}

// Service contract, schemaVersion 1 (ARCH-service-contract §3.2): what the core may ask this module for.
export const capabilities = {
  query: true,
  search: { query: "search", type: "youtube" },
  lookup: {
    subscriptionName: "subscriptionName",
    subscriptions: "subscriptions",
    myPlaylists: "myPlaylists",
    channelPlaylists: "channelPlaylists",
  },
  account: { get: "getAccount", stats: "getAccountStats", signIn: signIn, writeBack: true },
};
