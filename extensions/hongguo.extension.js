export const schemaVersion = 1;
export const title = "Hongguo";

export const meta = {
  id: "hongguo",
  name: "Hongguo",
  description: "Browse short dramas, search by title or cast, and play episodes published on the public website.",
  version: "1.2",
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
  name: "channel", title: "Channel", type: "enumeration", defaultValue: "1",
  enumOptions: [
    { title: "Live Action", value: "1" },
    { title: "Animated Comics", value: "3" },
    { title: "AI Dramas", value: "4" },
  ],
};
const page = { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true };

export const queries = [
  {
    function: "catalog", title: "Short Dramas", icon: "tv",
    resultType: "video", fixedLayout: "portrait", onSelect: "play", preserveOrder: true, params: [channel, page],
  },
  {
    function: "search", title: "Search", icon: "magnifyingglass",
    description: "Search up to 800 titles in one channel. The first search loads the catalog.",
    resultType: "video", fixedLayout: "portrait", onSelect: "play", preserveOrder: true,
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
    tagline: row.episode_cnt ? row.episode_cnt + " 集" : undefined,
    rating: row.rating ? String(row.rating) : undefined, ratingSource: row.rating ? title : undefined,
    cast: cast.filter(Boolean),
  };
}

// Cache only series metadata. Browsing and local search use the same pages.
async function pages(id, first, count) {
  const results = [];
  const missing = [];
  for (let i = 0; i < count; i++) {
    const number = first + i;
    const key = "catalog:v2:" + id + ":" + number;
    const cached = _mydea.cache.get(key);
    if (cached) results[i] = JSON.parse(cached);
    else missing.push({ i, number, key });
  }
  if (!missing.length) return results;
  const urls = missing.map(({ number }) => meta.url +
    "api/category/page?tab=1&min_first_visible_time=0&gender=2&sort_type=1&content_type=" +
    id + "&page_num=" + number);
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
  const [result] = await pages(channelId(params), number, 1);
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
