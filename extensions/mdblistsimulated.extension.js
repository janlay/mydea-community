export const schemaVersion = 1;
export const meta = {
  description: "Import public MDBList lists without an API key.",
  version: "1",
  id: "mdblistsimulated",
  name: "MDBList Simulated",
  author: "Mydea",
  url: "https://mdblist.com/",
  icon: "builtin:MDBList",
  designatedLanguage: "en-US",
  domains: ["mdblist.com"],
  requiresMetadataCompletion: true,
};
// mdblist 的 Radarr / Sonarr 兼容 feed 只认 UA 前缀；版本号取两者当前正式版。
const RADARR_USER_AGENT = "Radarr/6.4.4.10685";
const SONARR_USER_AGENT = "Sonarr/4.0.20.3014";

export const config = [
  {
    // native 已经统一提供 User-Agent 配置项，这里只覆盖它的默认值：
    // mdblist 的 Radarr / Sonarr 兼容 feed 按 UA 前缀决定返回什么。
    name: "userAgent",
    defaultValue: RADARR_USER_AGENT,
  },
  {
    name: "concurrentRequests",
    title: "Max Concurrency",
    type: "count",
    defaultValue: 2,
  },
];

const paramPool = {
  list_url: {
    title: "List URL",
    type: "input",
    required: true,
    placeholder: "bjocampos-hotmail-com/oscars-best-picture",
    description: "How to enter a public MDBList URL",
  },
  // 该 feed 按 UA 前缀过滤 mediatype：Radarr UA 只回电影行，Sonarr UA 只回剧集行
  // （实测，对 official/ 三段式榜单同样成立）。抓取时先按配置 UA 取，空则自动换
  // Sonarr UA 重试一次，故电影/剧集榜单可以混在同一个 shortcut 里，用户不必选客户端。
  //
  // 官方榜单：路径形态（official/<movies|shows>/<slug>）与用户榜单（<user>/<list>）不同，
  // 拆成独立查询；movies|shows 收敛成一个参数，不再靠两份重复条目表达。
  // Streaming（JustWatch Streaming Charts）同样有 Radarr/Sonarr JSON feed：浏览器 UA
  // 拿到的是 HTML，Radarr / Sonarr UA 分别返回电影 / 剧集行（2026-10 实测）。
  official_slug: {
    title: "Official Chart",
    type: "input",
    required: true,
    defaultValue: "moviemeter",
    placeholder: "moviemeter",
    description: "How to enter an official chart slug",
  },
  official_shortcut: {
    title: "Chart",
    icon: "chart.bar.doc.horizontal",
    shortcut: "official_slug",
    type: "enumeration",
    enumOptions: [
      { title: "IMDb MovieMeter", value: "moviemeter", icon: "🎬" },
      { title: "Popular", value: "popular", icon: "🔥" },
      { title: "Streaming", value: "streaming-charts", icon: "📡" },
    ],
  },
  official_mediatype: {
    title: "Type",
    hide: true,
    type: "enumeration",
    defaultValue: "movies",
    icon: "play.rectangle",
    enumOptions: [
      { title: "Movies", value: "movies", icon: "🎬" },
      { title: "TV Shows", value: "shows", icon: "📺" },
    ],
  },
  list_shortcut: {
    title: "Popular List",
    icon: "chart.bar.doc.horizontal",
    shortcut: "list_url",
    type: "enumeration",
    enumOptions: [
      {
        title: "Top 20 Movies",
        value: "linaspurinis/most-popular-movies-top-20",
        icon: "⭐",
      },
      {
        title: "Top 50 Shows",
        value: "linaspurinis/most-popular-shows-top-50",
        icon: "🌟",
      },
      {
        title: "IMDb Top 100",
        value: "linaspurinis/imdb-moviemeter-top-100",
        icon: "🎞️",
      },
      {
        title: "Trending Movies",
        value: "linaspurinis/trending-movies-list",
        icon: "🚀",
      },
      {
        title: "Certified Fresh",
        value: "linaspurinis/certified-fresh",
        icon: "🍅",
      },
      {
        title: "Box Office",
        value: "linaspurinis/box-office-50",
        icon: "🎟️",
      },
      {
        title: "Most Pirated This Week",
        value: "linaspurinis/top-10-pirated-movies-of-the-week-50",
        icon: "🏴‍☠️",
      },
    ],
  },
  // 以下 5 组按主题分类的快捷参数，与 MDBList.js 共用同一份候选清单（取自
  // mdblist.com 的 Popular/Curated 榜单页，按点赞数排序挑靠前条目），逐条用
  // curl 验证过 Radarr/Sonarr 兼容 JSON feed 确有非空返回（Shows 变体用 Sonarr UA
  // 验证）；本脚本的自动重试已处理 UA 选择，这里不需要按 movies/shows 分开维护。
  genre_shortcut: {
    title: "Genre",
    icon: "theatermasks",
    shortcut: "list_url",
    type: "enumeration",
    enumOptions: [
      {
        title: "Action",
        value: "garycrawfordgc/action",
        icon: "💥",
      },
      {
        title: "Comedy",
        value: "garycrawfordgc/comedy",
        icon: "😄",
      },
      {
        title: "Crime",
        value: "garycrawfordgc/crime",
        icon: "🔪",
      },
      {
        title: "Drama",
        value: "garycrawfordgc/drama",
        icon: "🎭",
      },
      {
        title: "Horror",
        value: "garycrawfordgc/horror",
        icon: "👻",
      },
      {
        title: "Sci-Fi",
        value: "garycrawfordgc/sci-fi",
        icon: "🚀",
      },
      {
        title: "Thriller",
        value: "garycrawfordgc/thriller",
        icon: "😰",
      },
      {
        title: "War",
        value: "garycrawfordgc/war",
        icon: "⚔️",
      },
    ],
  },
  platform_shortcut: {
    title: "Platform",
    icon: "tv.badge.wifi",
    shortcut: "list_url",
    type: "enumeration",
    enumOptions: [
      { title: "Movies", isGroup: true },
      {
        title: "Netflix Movies",
        value: "garycrawfordgc/netflix-movies",
        icon: "🎬",
      },
      {
        title: "Disney+ Movies",
        value: "garycrawfordgc/disney-movies",
        icon: "🏰",
      },
      {
        title: "Hulu — Movies",
        value: "garycrawfordgc/hulu-movies",
        icon: "🟢",
      },
      {
        title: "Prime Movies",
        value: "garycrawfordgc/amazon-prime-movies",
        icon: "📦",
      },
      { title: "TV Shows", isGroup: true },
      {
        title: "Netflix — TV",
        value: "garycrawfordgc/netflix-shows",
        icon: "📺",
      },
      {
        title: "Disney+ — TV",
        value: "garycrawfordgc/disney-shows",
        icon: "🏰",
      },
      {
        title: "HBO — TV",
        value: "garycrawfordgc/hbo-shows",
        icon: "📺",
      },
      {
        title: "Hulu — TV",
        value: "garycrawfordgc/hulu-shows",
        icon: "🟢",
      },
      {
        title: "Prime TV",
        value: "garycrawfordgc/amazon-prime-shows",
        icon: "📦",
      },
      {
        title: "BBC — TV",
        value: "garycrawfordgc/bbc-shows",
        icon: "📺",
      },
    ],
  },
  universe_shortcut: {
    title: "Universe",
    icon: "sparkles",
    shortcut: "list_url",
    type: "enumeration",
    enumOptions: [
      {
        title: "MCU",
        value: "mmozeiko/marvel-cinematic-universe",
        icon: "🦸",
      },
      {
        title: "DC Universe",
        value: "mmozeiko/dc-universe",
        icon: "🦇",
      },
      {
        title: "Star Wars",
        value: "mmozeiko/star-wars-universe",
        icon: "🚀",
      },
      {
        title: "Star Trek",
        value: "csmith1210/star-trek-chronological-order",
        icon: "🖖",
      },
      {
        title: "James Bond",
        value: "andyhawks/universe-james-bond",
        icon: "🕴️",
      },
      {
        title: "John Wick",
        value: "inshanemagic/john-wick-universe",
        icon: "🐕",
      },
      {
        title: "X-Men Universe",
        value: "mmozeiko/x-men-universe",
        icon: "🧬",
      },
      {
        title: "Alien Universe",
        value: "nobnobz/collection-alien-universe",
        icon: "👽",
      },
    ],
  },
  // 颁奖礼与电影节的历年获奖片单。MDBList 上同题材榜单常有三四个作者各维护一份，
  // 逐个 curl 拉全量比过条目数、年份跨度与最新一届后定选：
  //   bjocampos-hotmail-com  一套 10 条主奖项，唯一更新到最近一届（奥斯卡 2025、
  //                          戛纳 2025、柏林 2026、圣丹斯 2026），故主奖项全部取它；
  //   oldmankestis           金球最佳影片把 Drama 与 Musical/Comedy 两条线合成一份
  //                          （163 条，1943–2025），比按线拆开的更完整；
  //   qjao / kackebob        分项最细（奥斯卡 20 项、金球 14 项）但整套停更在 2022/2024，
  //                          只在对方没有的类别才有价值，这里不取。
  // 榜单本身按年份倒序（最新一届在前），分页由 MDBList 服务（带 API key 那份）提供。
  // MDBList 上没有 MTV 电影大奖，亚洲奖项（金鸡 / 金马 / 金像 / 日本电影学院奖 / 旬报 /
  // 青龙 / 大钟 / 百想 / 新加坡金狮）一条都没有——榜单检索按名称前缀匹配，逐个奖名试过为空。
  award_shortcut: {
    title: "Awards",
    icon: "trophy",
    shortcut: "list_url",
    type: "enumeration",
    enumOptions: [
      { title: "Academy Awards", isGroup: true },
      { title: "Oscar Best Picture", value: "bjocampos-hotmail-com/oscars-best-picture", icon: "🏆" },
      { title: "Oscar International Feature", value: "bjocampos-hotmail-com/oscars-best-international-feature-film", icon: "🌍" },
      { title: "Golden Globe Best Picture", value: "oldmankestis/golden-globe-best-picture-winners", icon: "🥇" },
      { title: "Film Festivals", isGroup: true },
      { title: "Palme d'Or", value: "bjocampos-hotmail-com/cannes-film-festival-palme-dor", icon: "🌴" },
      { title: "Cannes Grand Prix", value: "bjocampos-hotmail-com/cannes-film-festival-grand-prix", icon: "🌴" },
      { title: "Cannes Jury Prize", value: "bjocampos-hotmail-com/cannes-film-festival-jury-prize", icon: "🌴" },
      { title: "Golden Lion", value: "bjocampos-hotmail-com/venice-film-festival-leone-doro", icon: "🦁" },
      { title: "Golden Bear", value: "bjocampos-hotmail-com/berlinale-goldener-bär", icon: "🐻" },
      { title: "TIFF People's Choice", value: "bjocampos-hotmail-com/tiff-peoples-choice-award", icon: "🍁" },
      { title: "Sundance Grand Jury Prize", value: "bjocampos-hotmail-com/sundance-grand-jury-prize", icon: "🏔️" },
      { title: "Critics", isGroup: true },
      { title: "RT Top 300", value: "tbotcotw/rotten-tomatoes-300-best-movies-of-all-time", icon: "🍅" },
      { title: "RT Top 200 Horror", value: "davo1624/rotten-tomatoes-200-best-horror-movies-of-all-time", icon: "🍅" },
    ],
  },
  decade_shortcut: {
    title: "Release Decade",
    icon: "calendar",
    shortcut: "list_url",
    type: "enumeration",
    enumOptions: [
      {
        title: "1990s Movies",
        value: "nkipling/movies-decades-1990s-xjybh167fa",
        icon: "📼",
      },
      {
        title: "2000s Movies",
        value: "marilyn65j/popular-2000s-movies",
        icon: "💿",
      },
      {
        title: "2010s Movies",
        value: "nkipling/movies-decades-2010s-hka44i6mr9",
        icon: "🎞️",
      },
    ],
  },
  page_size: {
    title: "Page Size",
    type: "count",
    defaultValue: "50",
    required: true,
    collapsed: true,
  },
};

function mdblistParams(...params) {
  return params.map((param) =>
    Object.assign({ name: param }, paramPool[param]),
  );
}

export const queries = [
  {
    function: "official",
    title: "Official Chart",
    icon: "crown",
    params: mdblistParams(
      "official_shortcut",
      "official_slug",
      "official_mediatype",
      "page_size",
    ),
    resultType: "mixed",
    filters: mdblistFilters(),
  },
  {
    function: "list",
    title: "Public List",
    icon: "list.bullet.rectangle",
    params: mdblistParams(
      "list_shortcut",
      "genre_shortcut",
      "platform_shortcut",
      "universe_shortcut",
      "award_shortcut",
      "decade_shortcut",
      "list_url",
      "page_size",
    ),
    resultType: "mixed",
    filters: mdblistFilters(),
  },
];

function mdblistFilters() {
  return [
    { key: "title", title: "Title", type: "text" },
    { key: "releaseDate", title: "Release Date", type: "date" },
    {
      key: "rating",
      title: "MDBList Score",
      type: "number",
      description: "Scale: 0-100",
    },
    { key: "mediaType", title: "Media Type", type: "text" },
    { key: "tmdbId", title: "TMDB ID", type: "number" },
    { key: "imdbId", title: "IMDb ID", type: "text" },
    { key: "tvdbId", title: "TVDB ID", type: "text" },
    { key: "description", title: "Description", type: "text" },
    { key: "link", title: "Link", type: "text" },
  ];
}

// 官方榜单：slug + mediatype 拼出三段式页面 URL，其余走与用户榜单相同的抓取路径
// （normalizeMDBListURL 已支持三段式，见其注释）。
export async function official(params) {
  var p = params || {};
  var slug = _mydea.text(p.official_slug || "");
  if (!slug) return [];
  var mediatype = _mydea.text(p.official_mediatype) || "movies";
  var listURL = "https://mdblist.com/lists/official/" + mediatype + "/" + slug;
  return list(Object.assign({}, p, { list_url: listURL }));
}

export async function list(params) {
  var p = params || {};
  var listURL = normalizeMDBListURL(_mydea.text(p.list_url || p.url || ""));
  var pageSize = _mydea.intValue(p.page_size) || 50;
  if (!listURL) return [];

  var configuredUA = _mydea.config.userAgent || RADARR_USER_AGENT;
  var rows = await mdblistSimulatedRows(listURL, configuredUA);
  // 电影榜单用 Radarr UA 才有数据，剧集榜单则要换成 Sonarr UA（同一 URL 用另一个
  // UA 请求会返回空数组，反之亦然，见 mdblistSimulatedRows 调用点旁的实测记录）。
  // 首次按配置 UA 取空时自动换 Sonarr UA 重试，用户不必知道也不用手动切换。
  //
  // 这个回退只对**真的空**成立。请求失败也返回空的话，一次网络抖动就会被读成
  // 「那大概是剧集榜单」，换 UA 再问一次电影榜单，自然又是空——Section 于是静默空白，
  // 用户连出错都不知道。故取数失败在 mdblistSimulatedRows 里直接抛错，不参与回退。
  if (!rows.length) {
    rows = await mdblistSimulatedRows(listURL, SONARR_USER_AGENT);
  }

  return rows
    .map(mediaItemFromRadarrRow)
    .filter(function (item) {
      return item !== null;
    })
    .slice(0, pageSize);
}

async function mdblistSimulatedRows(listURL, userAgent) {
  var response = await _mydea.http.get(listURL, {
    headers: {
      Accept: "application/json",
      "User-Agent": userAgent,
    },
    timeout: 30,
  });
  // 「取不到」与「取到了但是空的」必须分开：前者抛错让 Section 显示原因，
  // 后者才是合法的空结果。
  if (response && response.error) {
    throw new Error("MDBList request failed: " + response.error);
  }
  return mdblistRows(response && response.data);
}

function mediaItemFromRadarrRow(row) {
  var imdbId = row.imdbid || row.imdb_id || row.imdbId;
  var tmdbId = row.tmdbid || row.tmdb_id || row.tmdbId || row.id;
  var type = normalizeMediaType(row.mediatype || row.media_type || row.type);
  if (!type) return null;
  var title = row.title || row.name || imdbId || tmdbId;
  var releaseDate =
    row.release_date || row.released || row.release_year || row.year;

  return _mydea.mediaItem({
    id: "mdblist-simulated:" + (imdbId || tmdbId || title),
    sourceType: "mdblist",
    tmdbId: tmdbId,
    imdbId: imdbId,
    tvdbId: row.tvdbid || row.tvdb_id || row.tvdbId,
    title: title,
    releaseDate: releaseDate,
    mediaType: type,
    // MDBList 是聚合器不是评分方：`mdblist` 不在 RatingSourcePreference 里，标上它
    // 只会被评分池整条丢弃（见 DomainCoreTests「不受支持来源不入池」）。分数仍作为
    // 源字段留在 rating 上供过滤与卡片 Service Fields 取用，但不冒充某个来源的评分；
    // 真正入池的是 mdblistRatings() 拆出来的 imdb / tmdb / 烂番茄 / Metacritic。
    rating: row.score || row.rating,
    ratings: mdblistRatings(row),
    description: row.description || row.overview || row.plot,
    link: imdbId
      ? "https://www.imdb.com/title/" + imdbId + "/"
      : "https://mdblist.com/",
  });
}

function mdblistRatings(row) {
  var ratings = row.ratings || {};
  return _mydea.compactRatings([
    _mydea.rating(
      "imdb",
      ratingFromRatings(ratings, "imdb") ||
        row.imdb_rating ||
        row.imdbRating ||
        row.imdbrating,
    ),
    _mydea.rating(
      "tmdb",
      ratingFromRatings(ratings, "tmdb") ||
        row.tmdb_rating ||
        row.tmdbRating ||
        row.tmdbrating,
    ),
    _mydea.rating(
      "rottentomatoes.critics",
      ratingFromRatings(
        ratings,
        "tomatoes",
        "rottentomatoes",
        "rottenTomatoes",
      ) ||
        row.rotten_tomatoes_rating ||
        row.tomatoMeter,
    ),
    _mydea.rating(
      "metacritic",
      ratingFromRatings(ratings, "metacritic") ||
        row.metacritic_rating ||
        row.metacriticRating,
    ),
    _mydea.rating(
      "letterboxd",
      ratingFromRatings(ratings, "letterboxd") ||
        row.letterboxd_rating ||
        row.letterboxdRating,
    ),
  ]);
}

function ratingFromRatings(ratings) {
  var sources = Array.prototype.slice.call(arguments, 1);
  if (Array.isArray(ratings)) {
    for (var i = 0; i < ratings.length; i++) {
      var rating = ratings[i] || {};
      var source = _mydea.text(rating.source).toLowerCase();
      for (var s = 0; s < sources.length; s++) {
        var target = sources[s].toLowerCase();
        if (source === target) return ratingValue(rating, target);
      }
    }
    return "";
  }
  if (!ratings || typeof ratings !== "object") return "";
  var keys = Object.keys(ratings);
  for (var j = 0; j < sources.length; j++) {
    var sourceName = sources[j].toLowerCase();
    for (var k = 0; k < keys.length; k++) {
      if (_mydea.text(keys[k]).toLowerCase() !== sourceName) continue;
      var value = ratingValue(ratings[keys[k]], sourceName);
      if (value) return value;
    }
  }
  return "";
}

function ratingValue(value, source) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "object")
    return normalizedMDBListRatingValue(value, source);
  var direct = firstRatingValue(
    value.value,
    value.rating,
    value.score,
    value.average,
    value.averageRating,
  );
  if (direct !== "") return normalizedMDBListRatingValue(direct, source);
  if (
    (usesTenPointScale(source) || usesFivePointScale(source)) &&
    typeof value.url === "number"
  ) {
    return normalizedMDBListRatingValue(value.url, source);
  }
  return "";
}

function firstRatingValue() {
  for (var i = 0; i < arguments.length; i++) {
    if (
      arguments[i] !== undefined &&
      arguments[i] !== null &&
      arguments[i] !== ""
    ) {
      return arguments[i];
    }
  }
  return "";
}

function normalizedMDBListRatingValue(value, source) {
  var raw = _mydea.text(value);
  if (!raw) return "";
  var numeric = parseFloat(raw.replace("%", ""));
  if (isNaN(numeric)) return raw;
  if (usesFivePointScale(source)) {
    if (numeric > 5 && numeric <= 100) numeric = numeric / 20;
    return numeric.toFixed(1);
  }
  if (usesTenPointScale(source)) {
    if (numeric > 10 && numeric <= 100) numeric = numeric / 10;
    return numeric.toFixed(1);
  }
  return String(Math.round(numeric));
}

function usesTenPointScale(source) {
  var normalized = _mydea.text(source).toLowerCase();
  return normalized === "imdb" || normalized === "tmdb";
}

// Letterboxd 是 5 分制：评分池按 0–5 校验（RatingPool.isPlausible），当成 10 分制
// 换算出来的 8.6 会被整条拒收。MDBList 对该来源有时给 value（4.3，原刻度）、
// 有时只给 score（86，百分制），故超过 5 的按百分制回落。
function usesFivePointScale(source) {
  return _mydea.text(source).toLowerCase() === "letterboxd";
}

function normalizeMediaType(value) {
  var raw = _mydea.text(value).toLowerCase();
  if (!raw) return "movie";
  if (raw === "movie" || raw === "movies") return "movie";
  if (raw === "tv" || raw === "show" || raw === "shows" || raw === "series")
    return "tv";
  return "";
}

function mdblistRows(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  if (Array.isArray(data.items)) return data.items;

  var rows = [];
  ["movies", "shows", "seasons", "episodes"].forEach(function (key) {
    if (Array.isArray(data[key])) rows = rows.concat(data[key]);
  });
  return rows;
}

// 官方榜单页是三段式 official/(movies|shows)/<slug>；按用户列表的两段式正则去匹配
// 会把第三段（真正的 slug）截掉，拼出 .../lists/official/movies 这种 404 路径，
// 故三段式必须先于两段式匹配，且把三段原样保留。
function normalizeMDBListURL(list) {
  // 榜单地址一律以 https://mdblist.com/lists/ 开头，故只写后半段（`<user>/<list>`
  // 或 `official/<movies|shows>/<slug>`）与写全 URL 等价；快捷项存的就是这种短形式。
  var url = /^https?:\/\//i.test(list)
    ? list
    : "https://mdblist.com/lists/" + list.replace(/^\/+/, "");
  var official = url.match(
    /^https?:\/\/(?:www\.)?mdblist\.com\/lists\/official\/(movies|shows)\/([^\/?#]+)/i,
  );
  if (official) {
    return (
      "https://mdblist.com/lists/official/" +
      official[1].toLowerCase() +
      "/" +
      encodeURIComponent(decodeURIComponent(official[2]))
    );
  }
  var match = url.match(
    /^https?:\/\/(?:www\.)?mdblist\.com\/lists\/([^\/?#]+)\/([^\/?#]+)/i,
  );
  if (!match) return "";
  return (
    "https://mdblist.com/lists/" +
    encodeURIComponent(decodeURIComponent(match[1])) +
    "/" +
    encodeURIComponent(decodeURIComponent(match[2]))
  );
}

// 文案原文短（<16 字符）的直接拿原文当 key；长文案改用简短英语 key，原文整段放進 "*"。
// 与 MDBList.js 共用同一批快捷参数文案，译文保持一致；品牌/系列名同样不翻译。
export const translation = {
  "Scale: 0-100": {
    "zh-Hans": "百分制，填 0-100 的整数",
    "zh-Hant": "百分制，填 0-100 的整數",
    ja: "100点満点（0〜100の整数）",
    ko: "100점 만점 (0~100 정수)",
  },
  "Import public MDBList lists without an API key.": {
    "zh-Hans": "无需 API key 即可导入 MDBList 公开榜单。",
    "zh-Hant": "無需 API key 即可匯入 MDBList 公開榜單。",
    ja: "API key なしで MDBList の公開リストを取り込みます。",
    ko: "API key 없이 MDBList 공개 리스트를 가져옵니다.",
  },
  "Max Concurrency": {
    "zh-Hans": "并发请求数",
    "zh-Hant": "並發請求數",
    ja: "同時リクエスト数",
    ko: "동시 요청 수",
    "*": "Concurrent Requests",
  },
  "List URL": {
    "zh-Hans": "榜单 URL",
    "zh-Hant": "榜單 URL",
    ja: "リスト URL",
    ko: "리스트 URL",
  },
  "How to enter a public MDBList URL": {
    "zh-Hans": "榜单地址的 https://mdblist.com/lists/ 前缀可省略：填 username/listname 即可，完整 URL 同样接受。使用 Radarr 兼容 JSON feed，无需 API key。或直接选择下方热门榜单。",
    "zh-Hant": "榜單地址的 https://mdblist.com/lists/ 前綴可省略：填 username/listname 即可，完整 URL 同樣接受。使用 Radarr 相容 JSON feed，無需 API key。或直接選擇下方熱門榜單。",
    ja: "https://mdblist.com/lists/ の部分は省略できます: username/listname だけで指定でき、完全な URL も使えます。Radarr 互換の JSON feed を使用し、API key は不要です。または下の人気リストから選んでください。",
    ko: "https://mdblist.com/lists/ 접두사는 생략할 수 있습니다: username/listname 만 입력해도 되고, 전체 URL도 그대로 받습니다. API key 없이 Radarr 호환 JSON feed를 사용합니다. 또는 아래 인기 리스트를 선택하세요.",
    "*": "The https://mdblist.com/lists/ prefix is optional: username/listname is enough, and a full URL still works. Uses Radarr-compatible JSON feed without API key. Or pick a popular list below.",
  },
  "Official Chart": {
    "zh-Hans": "官方榜单",
    "zh-Hant": "官方榜單",
    ja: "公式チャート",
    ko: "공식 차트",
  },
  "How to enter an official chart slug": {
    "zh-Hans": "MDBList 官方榜单 slug（moviemeter / popular / streaming-charts），或直接选择上方榜单。",
    "zh-Hant": "MDBList 官方榜單 slug（moviemeter / popular / streaming-charts），或直接選擇上方榜單。",
    ja: "MDBList の公式チャート slug（moviemeter / popular / streaming-charts）を入力するか、上のチャートから選んでください。",
    ko: "MDBList 공식 차트 slug（moviemeter / popular / streaming-charts）를 입력하거나 위의 차트를 선택하세요.",
    "*": "Official MDBList chart slug (moviemeter / popular / streaming-charts), or pick one above.",
  },
  Chart: { "zh-Hans": "榜单", "zh-Hant": "榜單", ja: "チャート", ko: "차트" },
  "IMDb MovieMeter": { "zh-Hans": "IMDb 热度榜", "zh-Hant": "IMDb 熱度榜" },
  Popular: { "zh-Hans": "热门", "zh-Hant": "熱門", ja: "人気", ko: "인기" },
  Streaming: {
    "zh-Hans": "流媒体榜单",
    "zh-Hant": "串流榜單",
    ja: "配信チャート",
    ko: "스트리밍 차트",
    "*": "Streaming Charts",
  },
  Type: { "zh-Hans": "类型", "zh-Hant": "類型", ja: "タイプ", ko: "유형" },
  Movies: { "zh-Hans": "电影", "zh-Hant": "電影", ja: "映画", ko: "영화" },
  "TV Shows": {
    "zh-Hans": "剧集",
    "zh-Hant": "劇集",
    ja: "ドラマ",
    ko: "드라마",
  },
  "Popular List": {
    "zh-Hans": "热门榜单",
    "zh-Hant": "熱門榜單",
    ja: "人気リスト",
    ko: "인기 리스트",
  },
  "Top 20 Movies": {
    "zh-Hans": "最受欢迎电影 [Top-20]",
    "zh-Hant": "最受歡迎電影 [Top-20]",
    ja: "人気映画ランキング [Top-20]",
    ko: "인기 영화 [Top-20]",
    "*": "Most Popular Movies [Top-20]",
  },
  "Top 50 Shows": {
    "zh-Hans": "最受欢迎剧集 (Top 50)",
    "zh-Hant": "最受歡迎劇集 (Top 50)",
    ja: "人気ドラマランキング (Top 50)",
    ko: "인기 드라마 (Top 50)",
    "*": "Most Popular TV Shows (Top 50)",
  },
  "IMDb Top 100": {
    "zh-Hans": "IMDb 热度榜 (Top 100)",
    "zh-Hant": "IMDb 熱度榜 (Top 100)",
    "*": "IMDb Moviemeter (Top 100)",
  },
  "Trending Movies": {
    "zh-Hans": "热门趋势电影",
    "zh-Hant": "熱門趨勢電影",
    ja: "トレンド映画",
    ko: "트렌드 영화",
  },
  "Certified Fresh": {
    "zh-Hans": "新鲜认证",
    "zh-Hant": "新鮮認證",
    ja: "認定フレッシュ",
    ko: "인증 프레시",
  },
  "Box Office": {
    zh: "票房",
    ja: "興行収入",
    ko: "박스오피스",
  },
  "Most Pirated This Week": {
    "zh-Hans": "本周盗版热门电影 Top 10",
    "zh-Hant": "本週盜版熱門電影 Top 10",
    ja: "今週の海賊版人気映画 Top 10",
    ko: "이번 주 불법 복제 인기 영화 Top 10",
    "*": "Top 10 Pirated Movies of the Week",
  },
  Genre: { "zh-Hans": "类型", "zh-Hant": "類型", ja: "ジャンル", ko: "장르" },
  Action: { "zh-Hans": "动作", "zh-Hant": "動作", ja: "アクション", ko: "액션" },
  Comedy: { "zh-Hans": "喜剧", "zh-Hant": "喜劇", ja: "コメディ", ko: "코미디" },
  Crime: { zh: "犯罪", ja: "クライム", ko: "범죄" },
  Drama: { "zh-Hans": "剧情", "zh-Hant": "劇情", ja: "ドラマ", ko: "드라마" },
  Horror: { zh: "恐怖", ja: "ホラー", ko: "공포" },
  "Sci-Fi": { zh: "科幻", ja: "SF", ko: "SF" },
  Thriller: { "zh-Hans": "惊悚", "zh-Hant": "驚悚", ja: "スリラー", ko: "스릴러" },
  War: { "zh-Hans": "战争", "zh-Hant": "戰爭", ja: "戦争", ko: "전쟁" },
  Platform: {
    "zh-Hans": "流媒体平台",
    "zh-Hant": "串流平台",
    ja: "配信プラットフォーム",
    ko: "스트리밍 플랫폼",
    "*": "Streaming Platform",
  },
  "Netflix Movies": {
    "zh-Hans": "Netflix 电影",
    "zh-Hant": "Netflix 電影",
    ja: "Netflix 映画",
    ko: "Netflix 영화",
    "*": "Netflix — Movies",
  },
  "Disney+ Movies": {
    "zh-Hans": "Disney+ 电影",
    "zh-Hant": "Disney+ 電影",
    ja: "Disney+ 映画",
    ko: "Disney+ 영화",
    "*": "Disney+ — Movies",
  },
  "Hulu — Movies": {
    "zh-Hans": "Hulu 电影",
    "zh-Hant": "Hulu 電影",
    ja: "Hulu 映画",
    ko: "Hulu 영화",
  },
  "Prime Movies": {
    "zh-Hans": "Amazon Prime 电影",
    "zh-Hant": "Amazon Prime 電影",
    ja: "Amazon Prime 映画",
    ko: "Amazon Prime 영화",
    "*": "Amazon Prime — Movies",
  },
  "Netflix — TV": {
    "zh-Hans": "Netflix 剧集",
    "zh-Hant": "Netflix 劇集",
    ja: "Netflix ドラマ",
    ko: "Netflix 드라마",
  },
  "Disney+ — TV": {
    "zh-Hans": "Disney+ 剧集",
    "zh-Hant": "Disney+ 劇集",
    ja: "Disney+ ドラマ",
    ko: "Disney+ 드라마",
  },
  "HBO — TV": {
    "zh-Hans": "HBO 剧集",
    "zh-Hant": "HBO 劇集",
    ja: "HBO ドラマ",
    ko: "HBO 드라마",
  },
  "Hulu — TV": {
    "zh-Hans": "Hulu 剧集",
    "zh-Hant": "Hulu 劇集",
    ja: "Hulu ドラマ",
    ko: "Hulu 드라마",
  },
  "Prime TV": {
    "zh-Hans": "Amazon Prime 剧集",
    "zh-Hant": "Amazon Prime 劇集",
    ja: "Amazon Prime ドラマ",
    ko: "Amazon Prime 드라마",
    "*": "Amazon Prime — TV",
  },
  "BBC — TV": {
    "zh-Hans": "BBC 剧集",
    "zh-Hant": "BBC 劇集",
    ja: "BBC ドラマ",
    ko: "BBC 드라마",
  },
  Universe: {
    "zh-Hans": "电影宇宙",
    "zh-Hant": "電影宇宙",
    ja: "シネマティックユニバース",
    ko: "시네마틱 유니버스",
    "*": "Cinematic Universe",
  },
  MCU: {
    "zh-Hans": "漫威电影宇宙",
    "zh-Hant": "漫威電影宇宙",
    ja: "マーベル・シネマティック・ユニバース",
    ko: "마블 시네마틱 유니버스",
    "*": "Marvel Cinematic Universe",
  },
  "DC Universe": {
    zh: "DC宇宙",
    ja: "DCユニバース",
    ko: "DC 유니버스",
  },
  "Star Wars": {
    "zh-Hans": "星球大战宇宙",
    "zh-Hant": "星際大戰宇宙",
    ja: "スター・ウォーズ・ユニバース",
    ko: "스타워즈 유니버스",
    "*": "Star Wars Universe",
  },
  "Star Trek": {
    "zh-Hans": "星际迷航",
    "zh-Hant": "星際爭霸戰",
    ja: "スタートレック",
    ko: "스타트렉",
  },
  "James Bond": {
    zh: "007系列",
    ja: "007シリーズ",
    ko: "007 시리즈",
  },
  "John Wick": {
    "zh-Hans": "疾速追杀",
    "zh-Hant": "捍衛任務",
    ja: "ジョン・ウィック",
    ko: "존 윅",
  },
  "X-Men Universe": {
    "zh-Hans": "X战警宇宙",
    "zh-Hant": "X戰警宇宙",
    ja: "X-MENユニバース",
    ko: "엑스맨 유니버스",
  },
  "Alien Universe": {
    "zh-Hans": "异形宇宙",
    "zh-Hant": "異形宇宙",
    ja: "エイリアン・ユニバース",
    ko: "에이리언 유니버스",
  },
  Awards: {
    "zh-Hans": "奖项与影评",
    "zh-Hant": "獎項與影評",
    ja: "受賞＆評論家選",
    ko: "수상 및 평단",
    "*": "Awards & Critics",
  },
  "Oscar Best Picture": {
    "zh-Hans": "奥斯卡最佳影片",
    "zh-Hant": "奧斯卡最佳影片",
    ja: "アカデミー賞作品賞",
    ko: "오스카 작품상",
    "*": "Oscar — Best Picture",
  },
  "Palme d'Or": {
    "zh-Hans": "戛纳金棕榈奖",
    "zh-Hant": "坎城影展金棕櫚獎",
    ja: "カンヌ・パルムドール",
    ko: "칸 황금종려상",
    "*": "Cannes — Palme d'Or",
  },
  "Sundance Grand Jury Prize": {
    "zh-Hans": "圣丹斯评审团大奖",
    "zh-Hant": "日舞影展評審團大獎",
    ja: "サンダンス・審査員大賞",
    ko: "선댄스 심사위원대상",
    "*": "Sundance — Grand Jury Prize",
  },
  "TIFF People's Choice": {
    "zh-Hans": "多伦多观众选择奖",
    "zh-Hant": "多倫多觀眾票選獎",
    ja: "トロント・観客賞",
    ko: "토론토 관객상",
    "*": "TIFF — People's Choice",
  },
  "Golden Bear": {
    "zh-Hans": "柏林金熊奖",
    "zh-Hant": "柏林影展金熊獎",
    ja: "ベルリン・金熊賞",
    ko: "베를린 황금곰상",
    "*": "Berlinale — Golden Bear",
  },
  "Golden Lion": {
    "zh-Hans": "威尼斯金狮奖",
    "zh-Hant": "威尼斯影展金獅獎",
    ja: "ヴェネツィア・金獅子賞",
    ko: "베네치아 황금사자상",
    "*": "Venice — Golden Lion",
  },
  "Cannes Grand Prix": {
    "zh-Hans": "戛纳评审团大奖",
    "zh-Hant": "坎城影展評審團大獎",
    ja: "カンヌ・グランプリ",
    ko: "칸 심사위원대상",
    "*": "Cannes — Grand Prix",
  },
  "Golden Globe Best Picture": {
    "zh-Hans": "金球奖最佳影片",
    "zh-Hant": "金球獎最佳影片",
    ja: "ゴールデングローブ賞作品賞",
    ko: "골든글로브 작품상",
    "*": "Golden Globe — Best Picture",
  },
  "Oscar International Feature": {
    "zh-Hans": "奥斯卡最佳国际影片",
    "zh-Hant": "奧斯卡最佳國際影片",
    ja: "アカデミー賞国際長編映画賞",
    ko: "오스카 국제장편영화상",
    "*": "Oscar — International Feature",
  },
  Critics: {
    "zh-Hans": "影评榜单",
    "zh-Hant": "影評榜單",
    ja: "批評家選",
    ko: "평단 선정",
  },
  "Film Festivals": {
    "zh-Hans": "电影节",
    "zh-Hant": "影展",
    ja: "映画祭",
    ko: "영화제",
  },
  "Academy Awards": {
    "zh-Hans": "颁奖礼",
    "zh-Hant": "頒獎典禮",
    ja: "映画賞",
    ko: "영화상",
  },
  "Cannes Jury Prize": {
    "zh-Hans": "戛纳评审团奖",
    "zh-Hant": "坎城影展評審團獎",
    ja: "カンヌ・審査員賞",
    ko: "칸 심사위원상",
    "*": "Cannes — Jury Prize",
  },
  "RT Top 300": {
    "zh-Hans": "烂番茄 300 佳片",
    "zh-Hant": "爛番茄 300 佳片",
    ja: "ロッテン・トマト ベスト300",
    ko: "로튼 토마토 300선",
    "*": "Rotten Tomatoes 300 Best Movies",
  },
  "RT Top 200 Horror": {
    "zh-Hans": "烂番茄 200 佳恐怖片",
    "zh-Hant": "爛番茄 200 佳恐怖片",
    ja: "ロッテン・トマト ベストホラー200",
    ko: "로튼 토마토 공포영화 200선",
    "*": "Rotten Tomatoes 200 Greatest Horror",
  },
  "Release Decade": {
    zh: "上映年代",
    ja: "公開年代",
    ko: "개봉 연대",
  },
  "1990s Movies": {
    "zh-Hans": "1990年代电影",
    "zh-Hant": "1990年代電影",
    ja: "1990年代の映画",
    ko: "1990년대 영화",
  },
  "2000s Movies": {
    "zh-Hans": "2000年代电影",
    "zh-Hant": "2000年代電影",
    ja: "2000年代の映画",
    ko: "2000년대 영화",
  },
  "2010s Movies": {
    "zh-Hans": "2010年代电影",
    "zh-Hant": "2010年代電影",
    ja: "2010年代の映画",
    ko: "2010년대 영화",
  },
  "Page Size": {
    "zh-Hans": "每页数量",
    "zh-Hant": "每頁數量",
    ja: "1ページの件数",
    ko: "페이지당 개수",
  },
  "Public List": {
    "zh-Hans": "公开榜单",
    "zh-Hant": "公開榜單",
    ja: "公開リスト",
    ko: "공개 리스트",
  },
  Title: { "zh-Hans": "标题", "zh-Hant": "標題", ja: "タイトル", ko: "제목" },
  "Release Date": {
    "zh-Hans": "上映日期",
    "zh-Hant": "上映日期",
    ja: "公開日",
    ko: "개봉일",
  },
  "MDBList Score": {
    "zh-Hans": "MDBList 评分",
    "zh-Hant": "MDBList 評分",
    ja: "MDBList評価",
    ko: "MDBList 평점",
  },
  "Media Type": {
    "zh-Hans": "媒体类型",
    "zh-Hant": "媒體類型",
    ja: "メディア種別",
    ko: "미디어 유형",
  },
  Description: {
    "zh-Hans": "简介",
    "zh-Hant": "簡介",
    ja: "あらすじ",
    ko: "설명",
  },
  Link: { "zh-Hans": "链接", "zh-Hant": "連結", ja: "リンク", ko: "링크" },
};

// Service contract, schemaVersion 1 (ARCH-service-contract §3.2): what the core may ask this module for.
export const capabilities = {
  query: true,
};
