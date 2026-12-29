export const schemaVersion = 1;
export const meta = {
  description: "Search YouTube and follow your subscriptions, channels, and playlists.",
  version: "1.2",
  id: "youtube",
  name: "YouTube",
  author: "Mydea",
  url: "https://www.youtube.com",
  icon: "http://youtube.com",
  designatedLanguage: "en-US",
  domains: ["www.youtube.com", "i.ytimg.com", "i2.ytimg.com"],
  // Regular YouTube videos are not movies or TV shows, so skip metadata identification.
  playsInBackground: true,
};

// Web sign-in: when already signed in to Google, `passive` redirects straight back to YouTube.
// Only requests with `account: true` carry the signed-in cookies.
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
    defaultValue: true,
  },
];

const paramPool = {
  // Sources: a channel (the link may include a tab), `@handle`, channel ID, `/c/` or `/user/` URL, or a playlist.
  subscription: {
    title: "Subscription",
    type: "input",
    required: true,
    placeholder: "channel URL, @username, channel ID, or playlist URL / ID (PL…)",
    description: "Separate channels and playlists with spaces or commas",
    paste: true,
    lookup: "subscriptionName",
  },
  // Pick from the subscribed channels or own playlists; the selected ID goes into subscription.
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
  // Audio only: the script does not read this.
  audio_only: {
    title: "Open to Listen",
    description: "Start playback in audio mode; you can switch to video at any time during playback.",
    type: "boolean",
    defaultValue: false,
  },
  // Used by the subscription query only.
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

// Filter fields are the flat source keys returned by the query functions. ID fields are not declared.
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
  // The channel or playlist input of the collection that gave the row.
  { key: "sourceInput", title: "Source", type: "text" },
];

function youtubeQuery(query) {
  return Object.assign({ isPrivate: true, resultType: "youtube", map: "map", filters: FILTERS }, query);
}

// The signed-in user's own lists: report an error when signed out instead of returning an empty list.
function ownListQuery(name, ownList, title, icon) {
  return youtubeQuery({
    function: name, ownList: ownList, requiresCredential: true, title: title, cacheTtlInDays: 0, icon: icon,
    params: youtubeParams("hide_members_only", "audio_only", "page", "page_size"),
  });
}

export const queries = [
  youtubeQuery({
    function: "search",
    title: "Search",
    icon: "magnifyingglass",
    params: [{ name: "query", title: "Query", type: "input", required: true }].concat(youtubeParams("page_size", "audio_only")),
  }),
  youtubeQuery({
    function: "subscription",
    title: "Subscription",
    cacheTtlInDays: 0,
    icon: "person.crop.rectangle.stack",
    params: youtubeParams("channel_shortcut", "playlist_shortcut", "subscription", "sort_by", "exclude_streams", "hide_members_only", "audio_only", "removePattern", "page", "page_size"),
    preserveOrder: true,
    // `$channel.title` / `$channel.icon`: written together with the ID when a source is selected.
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

// Remove the title parts that match removePattern; keep the original title if nothing is left.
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
    var only = await subscriptionSource(inputs[0], p.exclude_streams === true, singleName);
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

async function subscriptionSource(input, excludeStreams, name) {
  var playlistId = parsePlaylistId(input);
  if (playlistId) return {
    playlist: true, accountOwned: isAccountOwnedPlaylist(playlistId),
    urls: ["https://www.youtube.com/playlist?list=" + enc(playlistId)], input: input,
  };
  var source = await resolveSource(input);
  if (!source) throw new Error(await unknownSourceReason(input, name || input));
  var explicit = /\/(videos|streams|shorts)\/?$/i.test(_mydea.text(input).trim().replace(/[?#].*$/, ""));
  var tabs = excludeStreams ? ["videos"] : explicit ? [source.tab] : ["videos", "streams"];
  return {playlist: false, urls: tabs.map(function(tab) { return "https://www.youtube.com" + source.path + "/" + tab; }), input: input};
}

// A subscription can be a link to a video of the channel. When YouTube hides the video, the link no longer leads to the channel.
async function unknownSourceReason(input, name) {
  var videoId = parseVideoId(input), subject = "\u201c" + name + "\u201d";
  if (!videoId) return subject + " is not a link to a YouTube channel or playlist. Correct the subscription link.";
  var player = parseInitialData(await videoPage(videoId), "ytInitialPlayerResponse = ") || {};
  var playability = player.playabilityStatus || {}, reason = _mydea.text(playability.reason);
  if (!playability.status || playability.status === "OK") return "Could not find the channel of " + subject + ". Try again later.";
  return subject + " is saved as a link to a video that YouTube no longer shows" + (reason ? " (" + reason + ")" : "") +
    ". Replace it with the link of the channel.";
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
  // With an account, YouTube sometimes returns an empty page that has only responseContext: read anonymously.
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
  var useSortChip = sort !== "latest" || !/\/streams\/?$/i.test(source.url);
  if (!source.playlist && sort !== "default" && useSortChip) {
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

// Fetch only missing facts. A small POST batch makes the requests run in parallel.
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

// A signed-in page and its browse continuations (at most 20). Returns null when signed out.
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

// Subscribed channels (`lookup`): `channelRenderer` items of the subscription page, sorted by name.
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

// The user's own playlists (`lookup`), in page order.
export async function myPlaylists() {
  var pages = await accountPages("https://www.youtube.com/feed/playlists");
  return pages ? playlistRows(pages) : [];
}

// Public channel information (`lookup`): the channel navigation and public playlists.
// `subtitle` is the list of tabs; for a playlist row, `subtitle` is the video count.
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

// Playlist cards on the page, deduplicated in order of appearance.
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

// A typed source has no name or avatar (`$channel.title` / `$channel.icon`), so this `lookup` resolves them.
// The name is in the original language (see `TITLE_LANGUAGE`). Multiple sources: names are joined with ", " and
// the first avatar is used; if any name is missing, return none. Playlists are read with the account for private ones.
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

// The channel tab is the last URL segment. Only videos / shorts / streams list videos; others read `videos`.
var CHANNEL_TABS = /\/(videos|shorts|streams|playlists|community|channels|featured|releases|podcasts|store|about)$/i;

async function resolveSource(input) {
  var raw = _mydea.text(input).trim();
  var text = raw.replace(/[?#].*$/, "").replace(/\/+$/, "");
  var tab = CHANNEL_TABS.exec(text);
  // Take `v=` from a video link before the query string is removed, so resolveChannel can find the channel.
  var resolved = await resolveChannel(parseVideoId(raw) ? raw : tab ? text.slice(0, -tab[0].length) : text);
  if (!resolved.path) return null;
  var name = tab ? tab[1].toLowerCase() : "videos";
  return {
    path: resolved.path,
    channelId: resolved.channelId,
    tab: name === "shorts" || name === "streams" ? name : "videos",
  };
}

// A channel input is a channel link, `@handle`, channel ID, or a link to any video of the channel.
async function resolveChannel(input) {
  var direct = channelPath(input);
  if (direct) return { path: direct, channelId: parseChannelId(input) };
  var videoId = parseVideoId(input);
  if (!videoId) return { path: "", channelId: "" };
  // The video can become private or be deleted later: its channel stays known.
  var key = "video-channel:" + videoId, channelId = _mydea.text(_mydea.storage.get(key));
  if (!channelId) {
    channelId = _mydea.firstMatch(await videoPage(videoId), /"browseId":"(UC[\w-]{20,})"/);
    if (!channelId) return { path: "", channelId: "" };
    _mydea.storage.set(key, channelId);
  }
  return { path: "/channel/" + channelId, channelId: channelId };
}

function videoPage(videoId) {
  return youtubePage("https://www.youtube.com/watch?v=" + enc(videoId), "en", false, true);
}

// Watch links, short links, embed, Shorts and bare 11-character IDs.
function parseVideoId(value) {
  var text = _mydea.text(value).trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  var query = text.match(/[?&]v=([\w-]{11})/);
  if (query) return query[1];
  var path = text.match(/(?:youtu\.be|\/embed|\/shorts|\/live)\/([\w-]{11})/);
  return path ? path[1] : "";
}

// Only the first result page: videos, live streams (no duration), channels and playlists, in YouTube order.
// Shorts and members-only videos cannot be played and are dropped.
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
  return await ownListRows("https://www.youtube.com/feed/history", "YouTube watch history", params || {});
}

export async function watch_later(params) {
  return await ownListRows("https://www.youtube.com/playlist?list=WL", "YouTube Watch Later", params || {}, true);
}

// Liked videos: YouTube already orders them by like time, newest first.
export async function liked_videos(params) {
  return await ownListRows("https://www.youtube.com/playlist?list=LL", "YouTube Liked Videos", params || {});
}

// The user's own lists come from `ytInitialData`: page one from HTML, later pages from browse continuations.
// Requests carry the account; signed out is an error. `newestFirst`: new items are at the end (Watch Later),
// so read all continuations (at most 20), reverse, then slice by page.
async function ownListRows(url, name, params, newestFirst) {
  var page = pageNumber(params), size = pageSize(params);
  var html;
  try {
    html = await youtubePage(url, PARSE_LANGUAGE, true, true);
  } catch (_) {
    throw new Error("Could not load " + name + ". Try again later.");
  }
  if (/"LOGGED_IN"\s*:\s*false/.test(html)) {
    throw new Error("Sign in to YouTube in Services to view " + name + ".");
  }
  var data = parseInitialData(html);
  if (!/"LOGGED_IN"\s*:\s*true/.test(html) || !isBrowsePage(data)) {
    throw new Error("Could not read " + name + ". Try again later.");
  }
  var rows = lockupRows(data);
  if (!rows.length) return [];
  // Fill in the page owner when a row has no channel name.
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
      if (seenTokens[token]) throw new Error("YouTube returned the same page twice for " + name + ".");
      seenTokens[token] = true;
      var next = await continuationPage(html, token, PARSE_LANGUAGE, true).catch(function () { return null; });
      if (!next || next.error) throw new Error("Could not load the next page of " + name + ".");
      var known = dedupeByVideoId(rows).length;
      rows = rows.concat(fillOwner(lockupRows(next), owner));
      // Stop when a page only repeats known videos: deleting history entries shifts paging and never ends.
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

// Parse English pages: relative times and view counts are only recognized in English. Set `hl` explicitly.
var PARSE_LANGUAGE = "en";
// UI language for original titles. YouTube translates titles per UI language; Zulu has almost no translations,
// so it returns original titles. No account here: when signed in, `hl` and Accept-Language have no effect.
var TITLE_LANGUAGE = "zu";

// Current account: the desktop account switcher endpoint (not JSON when signed out). Use the selected account;
// the name falls back to the Google account header, then the channel handle.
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

// Count for the account row: the number of videos in Watch Later. Throw if it cannot be read.
export async function getAccountStats() {
  var count = parseWatchLaterCount(await youtubePage("https://www.youtube.com/playlist?list=WL", PARSE_LANGUAGE, true, true));
  if (!count) throw new Error("The Watch Later count is not on the page.");
  return { stats: [{ key: "watchLater", value: Number(count) }] };
}

// Try `playlistHeaderRenderer.numVideosText`, then any "N videos" text (header stats / byline).
function parseWatchLaterCount(html) {
  var data = parseInitialData(html);
  if (!data) return "";
  var header = (data.header || {}).playlistHeaderRenderer || {};
  var text = JSON.stringify(header.numVideosText || header.stats || header.byline || {});
  var count = _mydea.firstMatch(text, /([\d,]+)\s*(?:videos?|episodes?)/) || _mydea.firstMatch(text, /"text":"([\d,]+)"/) ||
    _mydea.firstMatch(JSON.stringify(data.header || data.metadata || {}), /"(?:text|simpleText|content)":"([\d,]+) videos?"/);
  return count.replace(/,/g, "");
}

// Membership: the logo iconType has PREMIUM, or the memberships list has YouTube Premium. Empty if unknown.
function parseMembership(html) {
  var text = JSON.stringify(parseInitialData(html));
  return /"iconType":"[A-Z_]*PREMIUM[A-Z_]*"/.test(text) || /YouTube Premium/.test(text) ? "Premium" : "";
}

// Fetch desktop HTML. Keep the platform UA; app=desktop avoids a redirect to the mobile site.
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

// Replace titles by video ID with the originals from the anonymous hl=zu page; empty `pageToken` is page one.
// If that fails, keep the titles from the English page.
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

// Account lists cannot be read anonymously: read original titles from watch pages only for uncached videos.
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

// Cut the JSON out of `var ytInitialData = {...};` by matching braces (skipping braces inside strings),
// instead of a backtracking regex. `_mydea.jsonFromScript` ignores strings and breaks on braces in titles.
function parseInitialData(html, name) {
  var marker = html ? html.indexOf(name || "ytInitialData") : -1;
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

// The current card model is `lockupViewModel` (the older `videoRenderer` is also accepted).
// `withEntities`: also accept channels and playlists (rows with `kind`, no `videoId`, deduplicated by `entityId`).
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
    // Items of a playlist page (including Watch Later).
    if (node.playlistVideoRenderer) {
      return add(markMembersOnly(rowFromPlaylistVideoRenderer(node.playlistVideoRenderer, position), node.playlistVideoRenderer));
    }
    if (node.videoRenderer) add(markMembersOnly(rowFromVideoRenderer(node.videoRenderer, position), node.videoRenderer));
  });
  return rows;
}

// Channels (`channelRenderer`) and playlists (`lockupViewModel`, or `playlistRenderer`) in search results.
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

// Thumbnail badge "28 videos" (English, `PARSE_LANGUAGE`).
function playlistCount(image) {
  return _mydea.firstMatch(JSON.stringify(image || {}), /"text":"([\d,]+) (?:videos?|episodes?|lessons?)"/);
}

// Members-only badge: `BADGE_MEMBERS_ONLY` on new cards, `BADGE_STYLE_TYPE_MEMBERS_ONLY` on old ones.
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

// Playlist items: duration in seconds; relative time is in `videoInfo` ("1.2M views • 2 years ago").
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

// Old card model, kept as a fallback.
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

// Page owner (channel name or playlist author): `pageHeaderViewModel` or the old `c4TabbedHeaderRenderer`.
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

// Fill in the channel name and ID shared by the whole page.
function fillOwner(rows, owner, ownerId) {
  rows.forEach(function (row) {
    if (owner && !row.channelTitle) row.channelTitle = owner;
    if (ownerId && !row.channelId) row.channelId = ownerId;
  });
  return rows;
}

// A channel name is not a view count, relative time or duration; the first remaining part is the name.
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

// The channel name is the first name-like part; relative time is the only part with "ago".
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

// Channel and list pages give only relative times. Cards and filters need dates, so derive an approximate
// time (with clock time, so "3 hours ago" stays accurate). Page order still decides sorting. Match `mo` before `m`.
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

// Plain text or `{simpleText}` / `{runs}` text.
function label(value) {
  if (typeof value === "string") return value;
  return _mydea.text((value || {}).simpleText) || runsText((value || {}).runs);
}

// The red progress bar on thumbnails: the account's watch progress, only on the user's own lists.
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

// Pre-order walk with an explicit stack: page data can be deeper than the script stack allows.
function walk(root, visit) {
  var stack = [root];
  while (stack.length) {
    var node = stack.pop();
    if (!node || typeof node !== "object") continue;
    var children = Array.isArray(node) ? node : Object.keys(node).map(function (key) { return node[key]; });
    if (!Array.isArray(node)) visit(node);
    for (var i = children.length - 1; i >= 0; i--) stack.push(children[i]);
  }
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

// Maps a source row to a card (see `map` in the query).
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

// Channel and playlist cards have no `videoUrl` and cannot be played directly.
function entityItem(row) {
  return _mydea.mediaItem({
    id: row.entityId,
    sourceType: "youtube",
    title: row.title,
    poster: row.thumbnail,
    description: row.description,
    mediaType: "video",
    link: row.link,
  });
}

// Channel paths: `@handle` (may contain dots), `UC…` channel ID, and legacy `/c/`, `/user/`.
// Other inputs with a protocol or slash are rejected, to avoid paths like `/@https://youtu.be/xxx`.
function channelPath(value) {
  var text = _mydea.text(value).trim().replace(/\/+$/, "");
  if (!text) return "";
  if (/^@[^\/?#\s]+$/.test(text)) return "/" + handlePath(text);
  if (/^[\w-]+$/.test(text)) return "/channel/" + text;
  var handle = _mydea.firstMatch(text, /youtube\.com\/(@[^\/?#\s]+)/i);
  if (handle) return "/" + handlePath(handle);
  var match = _mydea.firstMatch(text, /youtube\.com\/(channel\/UC[\w-]+)/i)
    || _mydea.firstMatch(text, /youtube\.com\/((?:c|user)\/[\w.-]+)/i);
  return match ? "/" + match : "";
}

// Handles can be Unicode, raw or percent-encoded (`@%E6%9D%8E…`); encode once either way.
function handlePath(handle) {
  var name = handle.slice(1);
  try { name = decodeURIComponent(name); } catch (e) {}
  return "@" + encodeURIComponent(name);
}

// The feed accepts channel_id only; return an empty string if it cannot be resolved.
function parseChannelId(value) {
  var text = _mydea.text(value).trim().replace(/\/+$/, "");
  if (/^[\w-]+$/.test(text)) return text;
  return _mydea.firstMatch(text, /youtube\.com\/channel\/(UC[\w-]+)/i);
}

// Playlist: a `list=` link or a playlist-prefixed ID (`WL` is Watch Later). `UC` channel IDs are not matched.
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

// Service contract, schemaVersion 1.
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
