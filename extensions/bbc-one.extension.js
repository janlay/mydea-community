export const schemaVersion = 1;
export const title = "BBC One";

export const meta = {
  id: "bbc-one",
  name: "BBC One",
  description: "Browse BBC One highlights and search BBC One programmes on iPlayer.",
  version: "1.1",
  url: "https://www.bbc.co.uk/bbcone",
  designatedLanguage: "en-GB",
  domains: ["www.bbc.co.uk", "ichef.bbci.co.uk"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  uses: ["tmdb"],
};

const paging = [
  { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true },
  { name: "page_size", title: "Page Size", type: "count", defaultValue: "20", collapsed: true },
];

export const queries = [
  {
    function: "catalog", title: "Catalog", icon: "square.grid.2x2",
    resultType: "mixed", preserveOrder: true, cacheTtlInDays: 1,
    params: [
      {
        name: "section", title: "Section", type: "enumeration", icon: "square.grid.2x2", defaultValue: "all",
        enumOptions: [
          { title: "All", value: "all" },
          { title: "Highlights", value: "highlights" },
          { title: "Drama", value: "Drama" },
          { title: "Comedy", value: "Comedy" },
          { title: "Entertainment", value: "Entertainment" },
        ],
      },
    ].concat(paging),
  },
  {
    function: "search", title: "Search", icon: "magnifyingglass",
    resultType: "mixed", preserveOrder: true,
    params: [
      { name: "query", title: "Query", type: "input", required: true },
    ].concat(paging),
  },
];

export const translation = {
  "BBC One": { "*": "BBC One" },
  "Browse BBC One highlights and search BBC One programmes on iPlayer.": {
    "zh-Hans": "浏览 BBC One 精选，在 iPlayer 搜索本频道节目。",
    "zh-Hant": "瀏覽 BBC One 精選，在 iPlayer 搜尋本頻道節目。",
    "*": "Browse BBC One highlights and search BBC One programmes on iPlayer.",
  },
  "Catalog": { "zh-Hans": "片库", "zh-Hant": "片庫", "*": "Catalog" },
  "Search": { "zh-Hans": "搜索", "zh-Hant": "搜尋", "*": "Search" },
  "Query": { "zh-Hans": "关键词", "zh-Hant": "關鍵字", "*": "Query" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Section": { "zh-Hans": "栏目", "zh-Hant": "欄目", "*": "Section" },
  "Highlights": { "zh-Hans": "精选", "zh-Hant": "精選", "*": "Highlights" },
  "Drama": { "zh-Hans": "剧情", "zh-Hant": "劇情", "*": "Drama" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Entertainment": { "zh-Hans": "娱乐", "zh-Hant": "娛樂", "*": "Entertainment" },
};

async function iPlayer(url) {
  const response = await _mydea.http.get(url, { headers: { "Accept-Language": "en-GB" } });
  if (response.error || response.statusCode !== 200) {
    throw new Error("BBC iPlayer request failed (HTTP " + response.statusCode + ")");
  }
  const match = /window\.__IPLAYER_REDUX_STATE__\s*=\s*({[\s\S]*?})\s*;?\s*<\/script>/.exec(response.data);
  if (!match) throw new Error("Invalid BBC iPlayer page");
  return JSON.parse(match[1]);
}

// BBC dates on TV results refer to individual episodes, not series premieres.
async function matchTMDB(item, context) {
  const key = "tmdb:" + item.id;
  const cached = _mydea.cache.get(key);
  if (cached) return JSON.parse(cached);
  if (context?.deadlineMs && Date.now() >= context.deadlineMs - 3000) return null;
  const params = { query: item.title, language: "en-GB" };
  if (item.releaseDate) params.year = item.releaseDate.slice(0, 4);
  const data = await _mydea.callTMDBAPI("/search/" + item.mediaType, { params });
  if (!Array.isArray(data?.results)) throw new Error("TMDB search unavailable");
  const matches = data.results.filter(row =>
    (row.name || row.title || "").toLowerCase() === item.title.toLowerCase() &&
    (item.mediaType === "movie" || row.origin_country?.includes("GB"))
  );
  const match = matches.length === 1 ? matches[0] : null;
  const result = match ? { tmdbId: match.id, posterPath: match.poster_path } : null;
  _mydea.cache.set(key, JSON.stringify(result), 86400);
  return result;
}

async function cards(rows, params, context) {
  const page = Math.max(1, _mydea.intValue(params.page) || 1);
  const size = Math.min(48, Math.max(1, _mydea.intValue(params.page_size) || 20));
  const programmes = new Map();
  for (const row of rows) {
    const id = row.tleo_id || row.id;
    if (id && row.title && !programmes.has(id)) programmes.set(id, row);
  }
  const items = [];
  let useTMDB = true;
  for (const [id, row] of Array.from(programmes).slice((page - 1) * size, page * size)) {
    const category = row.labels?.category || "";
    const film = /^Film\b/i.test(category);
    const path = row.type === "programme" ? "episodes/" : "episode/";
    const item = {
      id: meta.id + ":" + id,
      sourceType: meta.id,
      title: row.title,
      mediaType: film ? "movie" : "tv",
      link: "https://www.bbc.co.uk/iplayer/" + path + encodeURIComponent(row.id),
      description: row.synopses?.editorial || row.synopses?.small,
      genreTitle: category,
      backdrop: row.images?.standard?.replace("{recipe}", "960x540"),
      releaseDate: film ? row.release_date_time?.slice(0, 10) : undefined,
    };
    // Do not retry a failed service for each remaining programme.
    if (useTMDB) {
      try {
        Object.assign(item, await matchTMDB(item, context));
      } catch (_) {
        useTMDB = false;
      }
    }
    if (!item.posterPath) item.poster = item.backdrop;
    items.push(_mydea.mediaItem(item));
  }
  return items;
}

export async function catalog(params = {}, context) {
  const state = await iPlayer(meta.url);
  if (!Array.isArray(state.highlights?.items) || !Array.isArray(state.groups)) {
    throw new Error("Invalid BBC One catalog");
  }
  const section = params.section || "all";
  const rows = section === "all" || section === "highlights" ? state.highlights.items.slice() : [];
  for (const group of state.groups) {
    if (section === "all" || section === group.title) rows.push(...group.entities);
  }
  return cards(rows, params, context);
}

export async function search(params = {}, context) {
  const query = _mydea.text(params.query).trim();
  if (!query) return [];
  // iPlayer returns the same search window for every page. Filter before slicing it.
  const state = await iPlayer("https://www.bbc.co.uk/iplayer/search?q=" + encodeURIComponent(query));
  const rows = state.entities?.results;
  if (!Array.isArray(rows)) throw new Error("Invalid BBC iPlayer results");
  return cards(rows.filter(row => row.master_brand?.titles?.large === "BBC One"), params, context);
}
