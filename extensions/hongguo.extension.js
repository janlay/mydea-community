export const schemaVersion = 1;
export const title = "Hongguo";

export const meta = {
  id: "hongguo",
  name: "Hongguo",
  description: "Browse short dramas, search by title or cast, and play episodes published on the public website.",
  version: "1.1",
  url: "https://hongguoduanju.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["hongguoduanju.com", "byteimg.com"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "raw" },
  playback: { resolve: "stream", detail: "videoDetail" },
};

const channel = {
  name: "channel", title: "Channel", type: "enumeration", defaultValue: "1", icon: "tv",
  enumOptions: [
    { title: "Live Action", value: "1" },
    { title: "Animated Comics", value: "3" },
    { title: "AI Dramas", value: "4" },
  ],
};
// Genre slugs of the website. The category ID differs in each channel.
const genreIds = {
  romance: { 1: "5000", 3: "5876", 4: "5463" },
  period: { 1: "5021", 3: "5891", 4: "5464" },
  comeback: { 1: "5031" },
  legend: { 1: "5011", 3: "5912", 4: "5466" },
  growth: { 1: "5010", 3: "5916", 4: "5467" },
  family: { 1: "5001", 3: "5924", 4: "5468" },
  clan: { 1: "5002", 3: "5931", 4: "5469" },
  "cute-kids": { 1: "5003", 3: "5936", 4: "5470" },
  suspense: { 1: "5004", 3: "5939", 4: "5471" },
  thriller: { 1: "5132", 3: "5949", 4: "5472" },
  horror: { 1: "5133", 3: "5951", 4: "5473" },
  supernatural: { 1: "5006", 3: "5955", 4: "5474" },
  costume: { 1: "5007", 3: "5958", 4: "5475" },
  fantasy: { 1: "5008", 3: "5967", 4: "5476" },
  wonder: { 1: "5009", 3: "5975", 4: "5477" },
  urban: { 1: "5022", 3: "5981", 4: "5478" },
  youth: { 1: "5023", 3: "5987", 4: "5479" },
  comedy: { 1: "5024", 3: "5991", 4: "5480" },
  "sci-fi": { 1: "5025", 3: "5994", 4: "5481" },
  disaster: { 1: "5026", 3: "5998", 4: "5482" },
  war: { 1: "5028", 3: "6014", 4: "5484" },
  variety: { 1: "5029", 3: "9280", 4: "9282" },
  drama: { 1: "5030", 3: "6019", 4: "5485" },
  action: { 1: "9165", 3: "9281", 4: "9324" },
  adventure: { 1: "9163", 3: "6003", 4: "5483" },
  "magic-fantasy": { 3: "6023", 4: "5486" },
};
const genre = {
  name: "genre", title: "Genre", type: "enumeration", defaultValue: "", icon: "theatermasks",
  enumOptions: [
    { title: "All", value: "" },
    { title: "Romance", value: "romance", "@channel": ["1", "3", "4"] },
    { title: "Period", value: "period", "@channel": ["1", "3", "4"] },
    { title: "Comeback", value: "comeback", "@channel": ["1"] },
    { title: "Legend", value: "legend", "@channel": ["1", "3", "4"] },
    { title: "Growth", value: "growth", "@channel": ["1", "3", "4"] },
    { title: "Family", value: "family", "@channel": ["1", "3", "4"] },
    { title: "Clan", value: "clan", "@channel": ["1", "3", "4"] },
    { title: "Cute Kids", value: "cute-kids", "@channel": ["1", "3", "4"] },
    { title: "Suspense", value: "suspense", "@channel": ["1", "3", "4"] },
    { title: "Thriller", value: "thriller", "@channel": ["1", "3", "4"] },
    { title: "Horror", value: "horror", "@channel": ["1", "3", "4"] },
    { title: "Supernatural", value: "supernatural", "@channel": ["1", "3", "4"] },
    { title: "Costume", value: "costume", "@channel": ["1", "3", "4"] },
    { title: "Xuanhuan", value: "fantasy", "@channel": ["1", "3", "4"] },
    { title: "Fantasy", value: "wonder", "@channel": ["1", "3", "4"] },
    { title: "Urban", value: "urban", "@channel": ["1", "3", "4"] },
    { title: "Youth", value: "youth", "@channel": ["1", "3", "4"] },
    { title: "Comedy", value: "comedy", "@channel": ["1", "3", "4"] },
    { title: "Sci-Fi", value: "sci-fi", "@channel": ["1", "3", "4"] },
    { title: "Disaster", value: "disaster", "@channel": ["1", "3", "4"] },
    { title: "War", value: "war", "@channel": ["1", "3", "4"] },
    { title: "Variety", value: "variety", "@channel": ["1", "3", "4"] },
    { title: "Drama", value: "drama", "@channel": ["1", "3", "4"] },
    { title: "Action", value: "action", "@channel": ["1", "3", "4"] },
    { title: "Adventure", value: "adventure", "@channel": ["1", "3", "4"] },
    { title: "Magic", value: "magic-fantasy", "@channel": ["3", "4"] },
  ],
};
const page = { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true };

export const queries = [
  {
    function: "catalog", title: "Short Dramas", icon: "tv",
    resultType: "video", fixedLayout: "portrait", preserveOrder: true, params: [channel, genre, page],
  },
  {
    function: "search", title: "Search", icon: "magnifyingglass",
    description: "Search up to 800 titles in one channel. The first search loads the catalog.",
    resultType: "video", fixedLayout: "portrait", preserveOrder: true,
    params: [
      { name: "query", title: "Title or Cast", type: "input", required: true },
      channel, page,
    ],
  },
];

export const translation = {
  "Hongguo": { "zh-Hans": "红果短剧", "zh-Hant": "紅果短劇", "*": "Hongguo" },
  "Browse short dramas, search by title or cast, and play episodes published on the public website.": {
    "zh-Hans": "浏览短剧，按剧名或演员搜索，播放官网公开提供的剧集。通常仅限首集。",
    "zh-Hant": "瀏覽短劇，按劇名或演員搜尋，播放官網公開提供的劇集。通常僅限首集。",
    "*": "Browse short dramas, search by title or cast, and play episodes published on the public website.",
  },
  "Search up to 800 titles in one channel. The first search loads the catalog.": {
    "zh-Hans": "在所选栏目中搜索最多 800 部短剧。首次搜索需要加载片库。",
    "zh-Hant": "在所選欄目中搜尋最多 800 部短劇。首次搜尋需要載入片庫。",
    "*": "Search up to 800 titles in one channel. The first search loads the catalog.",
  },
  "Catalog loading timed out. Search again to resume.": {
    "zh-Hans": "加载片库超时。再次搜索可继续加载。",
    "zh-Hant": "載入片庫逾時。再次搜尋可繼續載入。",
    "*": "Catalog loading timed out. Search again to resume.",
  },
  "Short Dramas": { "zh-Hans": "短剧片库", "zh-Hant": "短劇片庫", "*": "Short Dramas" },
  "Search": { "zh-Hans": "搜索", "zh-Hant": "搜尋", "*": "Search" },
  "Title or Cast": { "zh-Hans": "剧名或演员", "zh-Hant": "劇名或演員", "*": "Title or Cast" },
  "Channel": { "zh-Hans": "栏目", "zh-Hant": "欄目", "*": "Channel" },
  "Live Action": { "zh-Hans": "真人剧", "zh-Hant": "真人劇", "*": "Live Action" },
  "Animated Comics": { "zh-Hans": "漫剧", "zh-Hant": "漫劇", "*": "Animated Comics" },
  "AI Dramas": { "zh-Hans": "AI 剧", "zh-Hant": "AI 劇", "*": "AI Dramas" },
  "Genre": { "zh-Hans": "类型", "zh-Hant": "類型", "*": "Genre" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Romance": { "zh-Hans": "爱情", "zh-Hant": "愛情", "*": "Romance" },
  "Period": { "zh-Hans": "年代", "zh-Hant": "年代", "*": "Period" },
  "Comeback": { "zh-Hans": "逆袭", "zh-Hant": "逆襲", "*": "Comeback" },
  "Legend": { "zh-Hans": "传奇", "zh-Hant": "傳奇", "*": "Legend" },
  "Growth": { "zh-Hans": "成长", "zh-Hant": "成長", "*": "Growth" },
  "Family": { "zh-Hans": "家庭", "zh-Hant": "家庭", "*": "Family" },
  "Clan": { "zh-Hans": "家族", "zh-Hant": "家族", "*": "Clan" },
  "Cute Kids": { "zh-Hans": "萌宝", "zh-Hant": "萌寶", "*": "Cute Kids" },
  "Suspense": { "zh-Hans": "悬疑", "zh-Hant": "懸疑", "*": "Suspense" },
  "Thriller": { "zh-Hans": "惊悚", "zh-Hant": "驚悚", "*": "Thriller" },
  "Horror": { "zh-Hans": "恐怖", "zh-Hant": "恐怖", "*": "Horror" },
  "Supernatural": { "zh-Hans": "志怪", "zh-Hant": "志怪", "*": "Supernatural" },
  "Costume": { "zh-Hans": "古装", "zh-Hant": "古裝", "*": "Costume" },
  "Xuanhuan": { "zh-Hans": "玄幻", "zh-Hant": "玄幻", "*": "Xuanhuan" },
  "Fantasy": { "zh-Hans": "奇幻", "zh-Hant": "奇幻", "*": "Fantasy" },
  "Urban": { "zh-Hans": "都市", "zh-Hant": "都市", "*": "Urban" },
  "Youth": { "zh-Hans": "青春", "zh-Hant": "青春", "*": "Youth" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Sci-Fi": { "zh-Hans": "科幻", "zh-Hant": "科幻", "*": "Sci-Fi" },
  "Disaster": { "zh-Hans": "灾难", "zh-Hant": "災難", "*": "Disaster" },
  "War": { "zh-Hans": "战争", "zh-Hant": "戰爭", "*": "War" },
  "Variety": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety" },
  "Drama": { "zh-Hans": "剧情", "zh-Hant": "劇情", "*": "Drama" },
  "Action": { "zh-Hans": "动作", "zh-Hant": "動作", "*": "Action" },
  "Adventure": { "zh-Hans": "冒险", "zh-Hant": "冒險", "*": "Adventure" },
  "Magic": { "zh-Hans": "魔幻", "zh-Hant": "魔幻", "*": "Magic" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
};

function channelId(params) {
  const id = _mydea.text(params.channel) || "1";
  if (!channel.enumOptions.some(option => option.value === id)) throw new Error("Invalid drama channel");
  return id;
}

function series(row) {
  const cast = (row.celebrities || []).filter(person => !person.is_label).map(person => person.nickname);
  return {
    id: "hongguo:" + row.series_id, sourceType: meta.id, mediaType: "video",
    title: row.series_name, poster: row.series_cover,
    link: meta.url + "detail?series_id=" + row.series_id,
    description: row.series_intro, genreTitle: (row.tags || []).join(" / "),
    tagline: _mydea.text(row.episode_right_text) || undefined,
    rating: row.rating ? String(row.rating) : undefined, ratingSource: row.rating ? title : undefined,
    cast: cast.filter(Boolean),
  };
}

// Cache only series metadata. Browsing and local search use the same pages.
async function pages(id, first, count, category = "") {
  const results = [];
  const missing = [];
  for (let i = 0; i < count; i++) {
    const number = first + i;
    const key = "catalog:v3:" + id + ":" + category + ":" + number;
    const cached = _mydea.cache.get(key);
    if (cached) results[i] = JSON.parse(cached);
    else missing.push({ i, number, key });
  }
  if (!missing.length) return results;
  const urls = missing.map(({ number }) => meta.url +
    "api/category/page?tab=1&min_first_visible_time=0&gender=2&sort_type=1&content_type=" +
    id + "&page_num=" + number + (category && "&category_json_ids=" + category));
  const responses = await _mydea.http.getAll(urls, { headers: { Referer: meta.url } });
  for (const [index, { i, number, key }] of missing.entries()) {
    const response = responses[index];
    if (response?.statusCode !== 200 || response.error) {
      throw new Error("Hongguo request failed (HTTP " + (response?.statusCode || 0) + ")");
    }
    const data = typeof response.data === "string" ? JSON.parse(response.data) : response.data;
    if (!data?.isSuccess || !Array.isArray(data.recommendList) || Number(data.pageNum) !== number ||
        !(data.pageSize > 0) || !(data.total >= 0)) {
      throw new Error("Invalid Hongguo catalog");
    }
    results[i] = {
      pageCount: Math.ceil(Math.min(data.total, 800) / data.pageSize),
      items: data.recommendList.filter(row => row.series_name && typeof row.series_id === "string" &&
        /^\d+$/.test(row.series_id)).map(series),
    };
    _mydea.cache.set(key, JSON.stringify(results[i]), 86400);
  }
  return results;
}

export async function catalog(params = {}) {
  const number = Math.max(1, _mydea.intValue(params.page) || 1);
  const id = channelId(params);
  // A genre that the channel does not have gives the unfiltered list.
  const category = genreIds[_mydea.text(params.genre)]?.[id] || "";
  const [result] = await pages(id, number, 1, category);
  return result.items.map(_mydea.mediaItem);
}

export async function search(params = {}, context) {
  const query = _mydea.text(params.query).toLowerCase();
  if (!query) return [];
  const id = channelId(params);
  const number = Math.max(1, _mydea.intValue(params.page) || 1);
  const end = number * 24;
  const matches = new Map();
  let pageCount = 1;
  for (let start = 1; start <= pageCount && matches.size < end;) {
    if (context?.deadlineMs && Date.now() >= context.deadlineMs - 1500) {
      throw new Error("Catalog loading timed out. Search again to resume.");
    }
    const batch = await pages(id, start, Math.min(4, pageCount - start + 1));
    pageCount = batch[0].pageCount;
    for (const result of batch) {
      for (const item of result.items) {
        if ([item.title, ...item.cast].some(name => name.toLowerCase().includes(query))) {
          matches.set(item.id, item);
        }
      }
    }
    start += batch.length;
  }
  return Array.from(matches.values()).slice(end - 24, end).map(_mydea.mediaItem);
}

function playerData(response) {
  if (response?.statusCode !== 200 || response.error) return [];
  const match = /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i.exec(response.data);
  if (!match) return [];
  try {
    const graph = JSON.parse(match[1])["@graph"];
    return Array.isArray(graph) ? graph : [];
  } catch (_) {
    return [];
  }
}

async function player(request) {
  const id = /^hongguo:(\d+)$/.exec(request?.id)?.[1];
  if (!id) throw new Error("红果短剧条目无效");
  const url = meta.url + "player/" + id;
  const response = await _mydea.http.get(url, { headers: { Referer: meta.url } });
  if (response?.statusCode !== 200 || response.error) {
    throw new Error("红果短剧播放页请求失败 (HTTP " + (response?.statusCode || 0) + ")");
  }
  const graph = playerData(response);
  const show = graph.find(row => row["@type"] === "TVSeason") ||
    graph.find(row => row["@type"] === "TVSeries");
  if (!show?.name) throw new Error("红果短剧播放页缺少剧集信息");
  return { url, show, graph };
}

export async function videoDetail(request) {
  const { show } = await player(request);
  return _mydea.mediaDetail({
    title: show.name, mediaType: "video", poster: show.image,
    overview: show.description, genres: show.genre, releaseDate: show.datePublished,
    numberOfEpisodes: show.numberOfEpisodes,
    people: (show.actor || []).map(actor => ({ name: actor.name, role: "Actor" })),
  });
}

// A listed episode can have only a teaser. Use the MP4 published on its own player page.
function publicVideo(graph) {
  const video = graph.find(row => row["@type"] === "VideoObject");
  const url = video?.contentUrl;
  return /^https:\/\/hongguoduanju\.com\/video\/public\/[\w-]+\/\d+p\.mp4$/.test(url) ? url : null;
}

export async function stream(request) {
  const { url, show, graph } = await player(request);
  const playlist = [];
  const first = publicVideo(graph);
  if (first) playlist.push({ title: "第1集", url: first });
  const episodes = (show.episode || []).filter(ep =>
    ep.episodeNumber > 1 && ep.url?.startsWith(url + "/") && /^[\w-]+$/.test(ep.url.slice(url.length + 1))
  );
  if (episodes.length) {
    const pages = await _mydea.http.getAll(episodes.map(ep => ep.url), { headers: { Referer: url } });
    episodes.forEach((ep, i) => {
      const src = publicVideo(playerData(pages[i]));
      if (src && !playlist.some(entry => entry.url === src)) {
        playlist.push({ title: "第" + ep.episodeNumber + "集", url: src });
      }
    });
  }
  if (!playlist.length) throw new Error("红果官网暂未提供可直接播放的公开剧集");
  const source = { name: "红果短剧", url: playlist[0].url };
  if (playlist.length > 1) source.playlist = playlist;
  return { sources: [source] };
}
