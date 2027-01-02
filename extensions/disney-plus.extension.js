export const schemaVersion = 1;
export const title = "Disney+";

export const meta = {
  id: "disney-plus",
  name: "Disney+",
  description: "Browse and search the Disney+ catalog by region via JustWatch.",
  version: "1.1",
  url: "https://www.disneyplus.com/",
  domains: ["apis.justwatch.com", "images.justwatch.com", "disneyplus.com"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
};

const paging = [
  { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true },
  { name: "page_size", title: "Page Size", type: "count", defaultValue: "20", collapsed: true },
];

const region = {
  name: "region", title: "Region", type: "region", icon: "globe", defaultValue: "US",
  regions: ["US", "GB", "SG", "HK", "TW", "AU", "DE", "ES", "FR", "BR", "CA", "JP", "KR"],
};
const thisYear = new Date().getFullYear();

export const queries = [
  {
    function: "catalog", title: "Catalog", icon: "square.grid.2x2",
    resultType: "mixed", preserveOrder: true, cacheTtlInDays: 1,
    params: [
      region,
      {
        name: "channel", title: "Type", type: "enumeration", icon: "tv", defaultValue: "all",
        enumOptions: [
          { title: "All", value: "all" },
          { title: "Movies", value: "movie" },
          { title: "TV Shows", value: "tv" },
        ],
      },
      {
        name: "year", title: "Year", type: "enumeration", icon: "calendar", defaultValue: "",
        enumOptions: [{ title: "All", value: "" }].concat(
          Array.from({ length: thisYear - 1899 }, (_, i) => {
            const year = String(thisYear - i);
            return { title: year, value: year };
          })
        ),
      },
      {
        name: "sort", title: "Sort", type: "enumeration", icon: "arrow.up.arrow.down", defaultValue: "POPULAR",
        enumOptions: [
          { title: "Popularity", value: "POPULAR" },
          { title: "Release Year", value: "RELEASE_YEAR" },
        ],
      },
    ].concat(paging),
  },
  {
    function: "search", title: "Search", icon: "magnifyingglass",
    resultType: "mixed", preserveOrder: true,
    params: [
      { name: "query", title: "Query", type: "input", required: true },
      region,
    ].concat(paging),
  },
];

export const translation = {
  "Disney+": { "*": "Disney+" },
  "Browse and search the Disney+ catalog by region via JustWatch.": {
    "zh-Hans": "通过 JustWatch 按地区浏览和搜索 Disney+ 片库。",
    "zh-Hant": "透過 JustWatch 按地區瀏覽和搜尋 Disney+ 片庫。",
    "*": "Browse and search the Disney+ catalog by region via JustWatch.",
  },
  "Catalog": { "zh-Hans": "片库", "zh-Hant": "片庫", "*": "Catalog" },
  "Search": { "zh-Hans": "搜索", "zh-Hant": "搜尋", "*": "Search" },
  "Query": { "zh-Hans": "关键词", "zh-Hant": "關鍵字", "*": "Query" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Region": { "zh-Hans": "地区", "zh-Hant": "地區", "*": "Region" },
  "Type": { "zh-Hans": "类型", "zh-Hant": "類型", "*": "Type" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "TV Shows": { "zh-Hans": "剧集", "zh-Hant": "影集", "*": "TV Shows" },
  "Year": { "zh-Hans": "年份", "zh-Hant": "年份", "*": "Year" },
  "Sort": { "zh-Hans": "排序", "zh-Hant": "排序", "*": "Sort" },
  "Popularity": { "zh-Hans": "热度", "zh-Hant": "熱門程度", "*": "Popularity" },
  "Release Year": { "zh-Hans": "发行年份", "zh-Hant": "發行年份", "*": "Release Year" },
};

const provider = "dnp";
const query = `query Catalog($country: Country!, $language: Language!, $filter: TitleFilter!, $offset: Int!, $first: Int!, $sort: PopularTitlesSorting!) {
  popularTitles(country: $country, filter: $filter, offset: $offset, first: $first, sortBy: $sort) {
    edges {
      node {
        id objectType
        offers(country: $country, platform: WEB, filter: { packages: ["${provider}"] }) { standardWebURL elementCount }
        content(country: $country, language: $language) {
          title originalTitle originalReleaseYear shortDescription fullPath
          posterUrl(profile: S332, format: JPG)
          externalIds { tmdbId imdbId }
        }
      }
    }
  }
}`;

// The number of seasons in the subscription.
function seasonText(node, context) {
  const count = Math.max(0, ...(node.offers || []).map(offer => _mydea.intValue(offer.elementCount) || 0));
  if (node.objectType !== "SHOW" || !count) return undefined;
  return /^zh/i.test(context?.locale) ? count + " 季" : count + (count === 1 ? " season" : " seasons");
}

function mediaItem({ node }, context) {
  const data = node?.content;
  if (!node?.id || !data?.title || !["MOVIE", "SHOW"].includes(node.objectType)) return null;
  const url = node.offers?.[0]?.standardWebURL;
  return _mydea.mediaItem({
    id: meta.id + ":" + node.id,
    sourceType: meta.id,
    mediaType: node.objectType === "MOVIE" ? "movie" : "tv",
    tmdbId: _mydea.intValue(data.externalIds?.tmdbId),
    imdbId: data.externalIds?.imdbId,
    title: data.title,
    originalTitle: data.originalTitle,
    releaseDate: data.originalReleaseYear ? String(data.originalReleaseYear) : undefined,
    tagline: seasonText(node, context),
    description: data.shortDescription,
    poster: data.posterUrl ? "https://images.justwatch.com" + data.posterUrl : undefined,
    link: /^https:\/\/(?:[a-z0-9-]+\.)*disneyplus\.com\//i.test(url)
      ? url : "https://www.justwatch.com" + data.fullPath,
  });
}

async function titles(params, context, filter) {
  const page = Math.max(1, _mydea.intValue(params.page) || 1);
  const first = Math.min(48, Math.max(1, _mydea.intValue(params.page_size) || 20));
  const variables = {
    country: _mydea.text(params.region).toUpperCase() || "US",
    language: /^zh/i.test(context?.locale) ? "zh" : "en",
    filter: { ...filter, packages: [provider], monetizationTypes: ["FLATRATE"] },
    sort: params.sort === "RELEASE_YEAR" ? "RELEASE_YEAR" : "POPULAR",
    offset: (page - 1) * first, first,
  };
  const response = await _mydea.http.post("https://apis.justwatch.com/graphql", JSON.stringify({ query, variables }), {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
  });
  if (response.error || response.statusCode !== 200) {
    throw new Error("JustWatch request failed (HTTP " + response.statusCode + ")");
  }
  const body = typeof response.data === "string" ? JSON.parse(response.data) : response.data;
  const rows = body?.data?.popularTitles?.edges;
  if (!Array.isArray(rows)) throw new Error(body?.errors?.[0]?.message || "Invalid JustWatch response");
  return rows.map(row => mediaItem(row, context)).filter(Boolean);
}

export async function catalog(params = {}, context) {
  const filter = {};
  if (params.channel === "movie") filter.objectTypes = ["MOVIE"];
  if (params.channel === "tv") filter.objectTypes = ["SHOW"];
  const year = _mydea.intValue(params.year);
  if (year) filter.releaseYear = { min: year, max: year };
  return titles(params, context, filter);
}

export async function search(params = {}, context) {
  const searchQuery = _mydea.text(params.query).trim();
  return searchQuery ? titles(params, context, { searchQuery }) : [];
}
