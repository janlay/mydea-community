export const schemaVersion = 1;

export const title = "iQIYI";

export const meta = {
  id: "iqiyi",
  name: "iQIYI",
  description: "Browse iQIYI catalog, rankings, and search.",
  version: "1.1",
  url: "https://www.iqiyi.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["iqiyi.com", "iqiyipic.com"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const CATALOG_URL = "https://pcw-api.iqiyi.com/search/recommend/list";
const RANK_URL = "https://mesh.if.iqiyi.com/portal/pcw/rankList/comSecRankList";
const SEARCH_URL = "https://mesh.if.iqiyi.com/portal/lw/search/homePageV3";

const DEFAULT_HEADERS = {
  Accept: "application/json",
  Origin: "https://www.iqiyi.com",
  Referer: "https://www.iqiyi.com/",
};

const TMDB_MATCH_CACHE_PREFIX = "iqiyi_tmdb_match_v1:";

const CATALOG_CHANNELS = {
  movie: {
    id: 1,
    mediaType: "movie",
    allowCrossType: false,
    extras: ["movie_spec"],
  },
  tv: {
    id: 2,
    mediaType: "tv",
    allowCrossType: false,
    extras: [],
  },
  cartoon: {
    id: 4,
    mediaType: "tv",
    allowCrossType: true,
    extras: ["anime_version", "anime_origin"],
  },
  variety: {
    id: 6,
    mediaType: "tv",
    allowCrossType: false,
    extras: ["variety_theme"],
  },
  doco: {
    id: 3,
    mediaType: "tv",
    allowCrossType: true,
    extras: ["doco_producer", "doco_kind", "doco_duration"],
  },
};

const SORT_MODE_MAP = {
  hot: "11",
  new: "4",
  score: "8",
  default: "24",
};

const PAY_CODE_MAP = {
  free: "0",
  vip: "2",
  paid: "1",
};

const RANK_CHANNELS = {
  all: { id: "-1", fallbackType: "tv", allowCrossType: true },
  tv: { id: "2", fallbackType: "tv", allowCrossType: false },
  movie: { id: "1", fallbackType: "movie", allowCrossType: false },
  variety: { id: "6", fallbackType: "tv", allowCrossType: false },
  cartoon: { id: "4", fallbackType: "tv", allowCrossType: true },
  doco: { id: "3", fallbackType: "tv", allowCrossType: true },
  child: { id: "15", fallbackType: "tv", allowCrossType: true },
};

function options(pairs) {
  return pairs.map(function (pair) {
    return { title: pair[0], value: pair[1] };
  });
}

function scopedOptions(pairs, paramName) {
  return pairs.map(function (pair) {
    var opt = { title: pair[0], value: pair[1] };
    if (pair[2]) opt["@" + paramName] = pair[2];
    return opt;
  });
}

function channelPrefixedOptions(byChannel) {
  var list = [{ title: "All", value: "" }];
  Object.keys(byChannel).forEach(function (ch) {
    byChannel[ch].forEach(function (pair) {
      list.push({ title: pair[0], value: ch + ":" + pair[1], "@channel": [ch] });
    });
  });
  return list;
}

const catalogGenres = channelPrefixedOptions({
  movie: [
    ["Comedy", "8"], ["Romance", "6"], ["Action", "11"], ["Gunfight", "131"], ["Crime", "291"],
    ["Thriller", "128"], ["Horror", "10"], ["Mystery", "289"], ["Animation", "12"], ["Family", "27356"],
    ["Fantasy", "1284"], ["Magic", "129"], ["Sci-Fi", "9"], ["War", "7"], ["Youth", "130"],
  ],
  tv: [
    ["Original", "11992"], ["Costume", "24"], ["Romance", "20"], ["Wuxia", "23"], ["Idol", "30"],
    ["Family", "1654"], ["Youth", "1653"], ["Urban", "24064"], ["Comedy", "135"], ["War", "27916"],
    ["Military", "1655"], ["Spy", "290"], ["Mystery", "32"], ["Crime", "149"], ["Time Travel", "148"],
    ["Palace", "139"], ["Historical", "21"], ["Mythology", "145"], ["Sci-Fi", "34"], ["Period", "27"],
    ["Rural", "29"], ["Business", "140"], ["Drama", "24063"], ["Fantasy", "27881"], ["Web Drama", "24065"],
  ],
  cartoon: [
    ["Comedy", "30230"], ["Action & Passion", "30232"], ["Tearjerker", "30233"], ["Healing", "30234"],
    ["Inspirational", "30237"], ["Mecha", "30241"], ["Romance", "30243"], ["Sci-Fi", "30245"],
    ["Fantasy", "30247"], ["Mystery", "30248"], ["School", "30249"], ["Slice of Life", "30252"],
    ["Historical", "30254"], ["Food", "30255"], ["Workplace", "30256"], ["Idol", "30258"],
    ["Short Anime", "30265"], ["Adventure", "30267"], ["Sports", "30268"], ["Family", "30270"],
    ["Wuxia", "32792"], ["Xuanhuan", "32793"],
  ],
  variety: [
    ["Reality", "2224"], ["Talk Show", "2118"], ["Games", "158"], ["Interview", "156"],
    ["Competition", "30278"], ["Performance Competition", "33860"], ["Gala", "292"], ["Folk Art", "293"],
    ["Broadcast", "155"], ["iQIYI Original", "30279"],
  ],
  doco: [
    ["Humanities", "70"], ["Food", "33908"], ["Medical", "33924"], ["Nature", "33933"],
    ["Pets", "33945"], ["Finance", "33953"], ["True Crime", "33960"], ["Sports", "33967"],
    ["Disaster", "33974"], ["Military", "72"], ["Historical", "74"], ["Exploration", "73"],
    ["Society", "71"], ["Science & Tech", "28119"], ["Travel", "310"],
  ],
});

const SUPPORTED_REGIONS = [
  "CN", "HK", "TW", "US", "JP", "KR", "TH", "IN", "GB", "FR", "DE", "IT", "ES",
];

const REGION_TAG_MAP = {
  movie: {
    CN: "1", TW: "1", HK: "28997", US: "2", KR: "4", JP: "308", TH: "1115", IN: "28999",
    GB: "3", FR: "3", DE: "3", IT: "3", ES: "3",
    _other: "5",
  },
  tv: {
    CN: "15", HK: "16", KR: "17", US: "18", JP: "309", TH: "1114", TW: "1117", GB: "28916",
    _other: "19",
  },
  cartoon: {
    CN: "37", JP: "38", KR: "1106",
    US: "30218", GB: "30218", FR: "30218", DE: "30218", IT: "30218", ES: "30218",
    _other: "40",
  },
  variety: {
    CN: "151", HK: "152", TW: "152", KR: "33306",
    US: "154", GB: "154", FR: "154", DE: "154", IT: "154", ES: "154",
    _other: "1113",
  },
  doco: {
    CN: "20323", HK: "20323", TW: "20323",
    _other: "20324",
  },
};

function mapRegionTag(channelKey, rawArea) {
  var code = _mydea.text(rawArea).toUpperCase();
  if (!code) return "";
  var table = REGION_TAG_MAP[channelKey];
  if (!table) return "";
  return table[code] || table._other || "";
}

const catalogYears = options([
  ["All", ""],
  ["2026", "2026"],
  ["2025", "2025"],
  ["2024", "2024"],
  ["2023", "2023"],
  ["2022", "2022"],
  ["2021", "2021"],
  ["2020", "2020"],
  ["2019", "2019"],
  ["2018", "2018"],
  ["2017", "2017"],
  ["2016-2011", "2011-2016"],
  ["2010-2000", "2000-2010"],
  ["1990s", "1990-1999"],
  ["1980s", "1980-1989"],
  ["Earlier", "1900-1979"],
]);

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "rating", title: "Rating", type: "number", description: "iQIYI score (0-10)" },
  { key: "genreTitle", title: "Genre", type: "text" },
];

const rankingFilters = commonFilters.concat([
  { key: "popularity", title: "Popularity", type: "number" },
]);

function pagingParams(defaultSize) {
  return [
    { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true },
    { name: "page_size", title: "Page Size", type: "count", defaultValue: String(defaultSize), collapsed: true },
  ];
}

export const queries = [
  {
    function: "catalog",
    title: "Catalog",
    description: "Filter iQIYI by channel, genre, region, year, access, and sort order.",
    icon: "square.grid.2x2",
    resultType: "mixed",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "channel",
        title: "Channel",
        icon: "tv",
        type: "enumeration",
        defaultValue: "movie",
        required: true,
        enumOptions: options([
          ["Movies", "movie"],
          ["TV Shows", "tv"],
          ["Animation", "cartoon"],
          ["Variety Shows", "variety"],
          ["Documentaries", "doco"],
        ]),
      },
      {
        name: "sort",
        title: "Sort by",
        icon: "arrow.up.arrow.down",
        type: "enumeration",
        defaultValue: "hot",
        enumOptions: options([
          ["Most Popular", "hot"],
          ["Newest", "new"],
          ["Top Rated", "score"],
          ["Recommended", "default"],
        ]),
      },
      {
        name: "genre",
        title: "Genre",
        icon: "theatermasks",
        type: "enumeration",
        defaultValue: "",
        enumOptions: catalogGenres,
      },
      {
        name: "area",
        title: "Region",
        icon: "globe",
        type: "region",
        defaultValue: "",
        regions: SUPPORTED_REGIONS,
      },
      {
        name: "year",
        title: "Year",
        icon: "calendar",
        type: "enumeration",
        defaultValue: "",
        enumOptions: catalogYears,
      },
      {
        name: "pay",
        title: "Access",
        icon: "crown",
        type: "enumeration",
        defaultValue: "",
        enumOptions: options([
          ["All", ""],
          ["Free", "free"],
          ["VIP", "vip"],
          ["Paid", "paid"],
        ]),
      },
      {
        name: "movie_spec",
        title: "Feature",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Blockbuster", "27397"], ["Theatrical", "27815"],
          ["Exclusive", "30149"], ["Web Movie", "27401"],
        ]),
      },
      {
        name: "anime_version",
        title: "Format",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["cartoon"] },
        enumOptions: options([
          ["All", ""], ["Animation", "30220"], ["Tokusatsu", "30223"], ["Puppetry", "30224"],
          ["Special", "32782"], ["Motion Comic", "32783"], ["Animated Film", "32784"],
          ["Vertical Video", "32785"], ["Short Drama", "33483"],
        ]),
      },
      {
        name: "anime_origin",
        title: "Source",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["cartoon"] },
        enumOptions: options([
          ["All", ""], ["Light Novel Adaptation", "32796"], ["Manga Adaptation", "32797"],
          ["Game Adaptation", "32798"], ["Original", "32799"],
        ]),
      },
      {
        name: "anime_status",
        title: "Status",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["cartoon"] },
        enumOptions: options([
          ["All", ""], ["Ongoing", "0"], ["Completed", "1"],
        ]),
      },
      {
        name: "variety_theme",
        title: "Theme",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["variety"] },
        enumOptions: options([
          ["All", ""], ["Music", "33163"], ["Dance", "33172"], ["Culture", "33173"], ["Food", "33182"],
          ["Dating", "33193"], ["Documentary", "33195"], ["Lifestyle", "33196"], ["Family & Kids", "33197"],
          ["Travel", "33205"], ["Romance", "33316"], ["Comedy", "33317"], ["Puzzle & Quiz", "33318"],
          ["Workplace", "33319"], ["Language", "33530"],
          ["Ethics", "33184"], ["Children", "33198"], ["Finance", "33199"], ["Health", "33200"],
          ["Fashion", "33203"], ["Education", "33206"], ["Speech", "33843"], ["Other", "33220"],
        ]),
      },
      {
        name: "doco_producer",
        title: "Producer",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["doco"] },
        enumOptions: options([
          ["All", ""], ["iQIYI Original", "31283"], ["CCTV", "28472"], ["BBC", "28468"],
          ["Discovery", "28471"], ["History Channel", "28470"], ["NHK", "28480"], ["Netflix", "31286"],
          ["Beijing Documentary Channel", "28473"], ["Shanghai Documentary Channel", "28474"],
          ["Lonsee Media", "28476"], ["CNEX", "28477"], ["Wuxing Chuanqi", "28478"], ["IMG", "28479"],
        ]),
      },
      {
        name: "doco_kind",
        title: "Format",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["doco"] },
        enumOptions: options([
          ["All", ""], ["Documentary Film", "29077"], ["Documentary Series", "29078"],
          ["Web Documentary", "29082"], ["Documentary Program", "29083"],
        ]),
      },
      {
        name: "doco_duration",
        title: "Length",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["doco"] },
        enumOptions: options([
          ["All", ""], ["Micro", "29079"], ["Long", "29080"], ["Short", "29081"],
        ]),
      },
    ].concat(pagingParams(12)),
    variables: [
      { name: "_channel", title: "Channel", param: "channel" },
    ],
    defaultTitle: "iQIYI · $_channel",
  },
  {
    function: "ranking",
    title: "Rankings",
    description: "Browse iQIYI overall and channel charts including Hot Play, Rising, Must Watch, Top Rated, Box Office, and genre rankings.",
    icon: "flame",
    resultType: "mixed",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: rankingFilters,
    params: [
      {
        name: "channel",
        title: "Channel",
        icon: "square.grid.2x2",
        type: "enumeration",
        defaultValue: "all",
        required: true,
        enumOptions: options([
          ["Overall", "all"],
          ["TV Shows", "tv"],
          ["Movies", "movie"],
          ["Variety Shows", "variety"],
          ["Animation", "cartoon"],
          ["Documentaries", "doco"],
          ["Kids", "child"],
        ]),
      },
      {
        name: "board",
        title: "Chart",
        icon: "chart.bar",
        type: "enumeration",
        defaultValue: "0",
        required: true,
        enumOptions: scopedOptions([
          ["Hot Play", "0", ["all", "tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Rising", "-1", ["all", "tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Must Watch", "-6", ["all", "tv", "movie", "variety", "cartoon"]],
          ["Top Rated", "-4", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Free", "-18", ["all", "tv", "movie", "cartoon"]],
          ["Anticipated", "-8", ["all", "tv", "cartoon"]],
          ["Rewatch", "-21", ["all", "tv", "movie"]],
          ["Trending Search", "-10", ["all", "movie", "cartoon"]],
          ["Box Office", "-22", ["movie"]],
          ["Web Box Office", "-23", ["movie"]],
          ["Cloud Cinema Box Office", "-16", ["movie"]],
          ["Xianxia", "2702998094667233", ["tv"]],
          ["Urban", "8014138172289033", ["tv"]],
          ["Period", "4087536347797533", ["tv"]],
          ["Spy", "3986463450987233", ["tv"]],
          ["Crime & Police", "7245663290192433", ["tv"]],
          ["Family", "2375714428805633", ["tv", "movie"]],
          ["Mystery & Crime", "5836257895783433", ["tv", "movie"]],
          ["Comedy", "3842875764248933", ["tv", "movie"]],
          ["Costume Romance", "4560012032092733", ["tv"]],
          ["Inspirational", "2971723653646733", ["tv"]],
          ["Sci-Fi", "2771984357569433", ["movie"]],
          ["War", "4705204050526533", ["movie"]],
          ["Fantasy", "8035796650176933", ["movie", "cartoon"]],
          ["Youth", "8902937931540733", ["movie"]],
          ["Action", "7086834452347833", ["movie", "cartoon"]],
          ["Horror", "7128547076428333", ["movie"]],
          ["Gunfight", "8201844980650933", ["movie"]],
          ["Japanese Anime", "6234934322090433", ["cartoon"]],
          ["Chinese Animation", "8052642132978633", ["cartoon"]],
          ["Action & Passion", "1521407801005233", ["cartoon"]],
          ["Mystery", "7174270529747233", ["cartoon"]],
          ["Slice of Life", "7226411309847633", ["cartoon"]],
          ["School", "4022560914133933", ["cartoon"]],
          ["Adventure", "5354958387163433", ["cartoon"]],
          ["Romance", "1843878471780633", ["cartoon"]],
          ["Comedy Anime", "1708312443519433", ["cartoon"]],
          ["Reality", "7220796148913633", ["variety"]],
          ["Music", "1733179584798033", ["variety"]],
          ["Comedy Variety", "4749323172149933", ["variety"]],
          ["Games", "2709415421448933", ["variety"]],
          ["Puzzle & Quiz", "8540358968380133", ["variety"]],
          ["Interview", "7119723252103433", ["variety"]],
          ["Culture", "1026471472974333", ["variety"]],
          ["Food Variety", "1295197031954033", ["variety"]],
          ["Travel", "4529529729880233", ["variety"]],
          ["Relationships", "5844279554260833", ["variety"]],
          ["Humanities", "7692469667361233", ["doco"]],
          ["Food", "5083826330640833", ["doco"]],
          ["Society", "4868043717609733", ["doco"]],
          ["Historical", "5641331594792433", ["doco"]],
          ["Military", "8868444800089633", ["doco"]],
          ["Nature & Exploration", "3254086032037333", ["doco"]],
          ["Popular Science", "5384638523528433", ["doco"]],
        ], "channel"),
      },
    ].concat(pagingParams(25)),
    variables: [
      { name: "_channel", title: "Channel", param: "channel" },
      { name: "_board", title: "Chart", param: "board" },
    ],
    defaultTitle: "$_channel · $_board",
  },
  {
    function: "search",
    title: "Search",
    icon: "magnifyingglass",
    resultType: "mixed",
    preserveOrder: true,
    params: [
      { name: "query", title: "Query", type: "input", required: true },
    ].concat(pagingParams(20)),
  },
];

export const translation = {
  "iQIYI": { "zh-Hans": "爱奇艺", "zh-Hant": "愛奇藝", "*": "iQIYI" },
  "Browse iQIYI catalog, rankings, and search.": {
    "zh-Hans": "浏览爱奇艺片库筛选、频道排行榜与全站搜索。",
    "zh-Hant": "瀏覽愛奇藝片庫篩選、頻道排行榜與全站搜尋。",
    "*": "Browse iQIYI catalog, rankings, and search.",
  },
  "Filter iQIYI by channel, genre, region, year, access, and sort order.": {
    "zh-Hans": "按频道、类型、地区、年份、资费与排序筛选爱奇艺片库。",
    "zh-Hant": "按頻道、類型、地區、年份、資費與排序篩選愛奇藝片庫。",
    "*": "Filter iQIYI by channel, genre, region, year, access, and sort order.",
  },
  "Browse iQIYI overall and channel charts including Hot Play, Rising, Must Watch, Top Rated, Box Office, and genre rankings.": {
    "zh-Hans": "浏览爱奇艺总榜与各频道热播榜、飙升榜、必看榜、高分榜、票房榜及题材榜单。",
    "zh-Hant": "瀏覽愛奇藝總榜與各頻道熱播榜、飆升榜、必看榜、高分榜、票房榜及題材榜單。",
    "*": "Browse iQIYI overall and channel charts including Hot Play, Rising, Must Watch, Top Rated, Box Office, and genre rankings.",
  },
  "Max Concurrency": { "zh-Hans": "最大并发数", "zh-Hant": "最大並發數", "*": "Max Concurrency" },
  "Catalog": { "zh-Hans": "片库筛选", "zh-Hant": "片庫篩選", "*": "Catalog" },
  "Rankings": { "zh-Hans": "排行榜", "zh-Hant": "排行榜", "*": "Rankings" },
  "Search": { "zh-Hans": "搜索", "zh-Hant": "搜尋", "*": "Search" },
  "Query": { "zh-Hans": "关键词", "zh-Hant": "關鍵詞", "*": "Query" },
  "Channel": { "zh-Hans": "频道", "zh-Hant": "頻道", "*": "Channel" },
  "Chart": { "zh-Hans": "榜单", "zh-Hant": "榜單", "*": "Chart" },
  "Sort by": { "zh-Hans": "排序", "zh-Hant": "排序", "*": "Sort by" },
  "Genre": { "zh-Hans": "类型", "zh-Hant": "類型", "*": "Genre" },
  "Region": { "zh-Hans": "地区", "zh-Hant": "地區", "*": "Region" },
  "Year": { "zh-Hans": "年份", "zh-Hant": "年份", "*": "Year" },
  "Access": { "zh-Hans": "资费", "zh-Hant": "資費", "*": "Access" },
  "Feature": { "zh-Hans": "规格", "zh-Hant": "規格", "*": "Feature" },
  "Format": { "zh-Hans": "版本", "zh-Hant": "版本", "*": "Format" },
  "Source": { "zh-Hans": "改编", "zh-Hant": "改編", "*": "Source" },
  "Theme": { "zh-Hans": "题材", "zh-Hant": "題材", "*": "Theme" },
  "Producer": { "zh-Hans": "出品方", "zh-Hant": "出品方", "*": "Producer" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "Title": { "zh-Hans": "标题", "zh-Hant": "標題", "*": "Title" },
  "Rating": { "zh-Hans": "评分", "zh-Hant": "評分", "*": "Rating" },
  "Popularity": { "zh-Hans": "热度", "zh-Hant": "熱度", "*": "Popularity" },
  "iQIYI score (0-10)": { "zh-Hans": "爱奇艺评分（0-10）", "zh-Hant": "愛奇藝評分（0-10）", "*": "iQIYI score (0-10)" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Overall": { "zh-Hans": "总榜", "zh-Hant": "總榜", "*": "Overall" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "TV Shows": { "zh-Hans": "电视剧", "zh-Hant": "電視劇", "*": "TV Shows" },
  "Animation": { "zh-Hans": "动漫", "zh-Hant": "動漫", "*": "Animation" },
  "Variety Shows": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety Shows" },
  "Documentaries": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentaries" },
  "Kids": { "zh-Hans": "少儿", "zh-Hant": "少兒", "*": "Kids" },
  "Most Popular": { "zh-Hans": "最热", "zh-Hant": "最熱", "*": "Most Popular" },
  "Newest": { "zh-Hans": "最新", "zh-Hant": "最新", "*": "Newest" },
  "Top Rated": { "zh-Hans": "高分榜", "zh-Hant": "高分榜", "*": "Top Rated" },
  "Free": { "zh-Hans": "免费", "zh-Hant": "免費", "*": "Free" },
  "VIP": { "zh-Hans": "会员", "zh-Hant": "會員", "*": "VIP" },
  "Paid": { "zh-Hans": "付费点播", "zh-Hant": "付費點播", "*": "Paid" },
  "Earlier": { "zh-Hans": "更早", "zh-Hant": "更早", "*": "Earlier" },
  "Hot Play": { "zh-Hans": "热播榜", "zh-Hant": "熱播榜", "*": "Hot Play" },
  "Rising": { "zh-Hans": "飙升榜", "zh-Hant": "飆升榜", "*": "Rising" },
  "Must Watch": { "zh-Hans": "必看榜", "zh-Hant": "必看榜", "*": "Must Watch" },
  "Anticipated": { "zh-Hans": "期待榜", "zh-Hant": "期待榜", "*": "Anticipated" },
  "Rewatch": { "zh-Hans": "N刷榜", "zh-Hant": "N刷榜", "*": "Rewatch" },
  "Trending Search": { "zh-Hans": "热搜榜", "zh-Hant": "熱搜榜", "*": "Trending Search" },
  "Box Office": { "zh-Hans": "票房榜", "zh-Hant": "票房榜", "*": "Box Office" },
  "Web Box Office": { "zh-Hans": "网络票房榜", "zh-Hant": "網絡票房榜", "*": "Web Box Office" },
  "Cloud Cinema Box Office": { "zh-Hans": "云影院票房榜", "zh-Hant": "雲影院票房榜", "*": "Cloud Cinema Box Office" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Romance": { "zh-Hans": "爱情", "zh-Hant": "愛情", "*": "Romance" },
  "Action": { "zh-Hans": "动作", "zh-Hant": "動作", "*": "Action" },
  "Gunfight": { "zh-Hans": "枪战", "zh-Hant": "槍戰", "*": "Gunfight" },
  "Crime": { "zh-Hans": "犯罪", "zh-Hant": "犯罪", "*": "Crime" },
  "Thriller": { "zh-Hans": "惊悚", "zh-Hant": "驚悚", "*": "Thriller" },
  "Horror": { "zh-Hans": "恐怖", "zh-Hant": "恐怖", "*": "Horror" },
  "Mystery": { "zh-Hans": "悬疑", "zh-Hant": "懸疑", "*": "Mystery" },
  "Family": { "zh-Hans": "家庭", "zh-Hant": "家庭", "*": "Family" },
  "Fantasy": { "zh-Hans": "奇幻", "zh-Hant": "奇幻", "*": "Fantasy" },
  "Magic": { "zh-Hans": "魔幻", "zh-Hant": "魔幻", "*": "Magic" },
  "Sci-Fi": { "zh-Hans": "科幻", "zh-Hant": "科幻", "*": "Sci-Fi" },
  "War": { "zh-Hans": "战争", "zh-Hant": "戰爭", "*": "War" },
  "Youth": { "zh-Hans": "青春", "zh-Hant": "青春", "*": "Youth" },
  "Original": { "zh-Hans": "原创", "zh-Hant": "原創", "*": "Original" },
  "Costume": { "zh-Hans": "古装", "zh-Hant": "古裝", "*": "Costume" },
  "Wuxia": { "zh-Hans": "武侠", "zh-Hant": "武俠", "*": "Wuxia" },
  "Idol": { "zh-Hans": "偶像", "zh-Hant": "偶像", "*": "Idol" },
  "Urban": { "zh-Hans": "都市", "zh-Hant": "都市", "*": "Urban" },
  "Military": { "zh-Hans": "军旅", "zh-Hant": "軍旅", "*": "Military" },
  "Spy": { "zh-Hans": "谍战", "zh-Hant": "諜戰", "*": "Spy" },
  "Time Travel": { "zh-Hans": "穿越", "zh-Hant": "穿越", "*": "Time Travel" },
  "Palace": { "zh-Hans": "宫廷", "zh-Hant": "宮廷", "*": "Palace" },
  "Historical": { "zh-Hans": "历史", "zh-Hant": "歷史", "*": "Historical" },
  "Mythology": { "zh-Hans": "神话", "zh-Hant": "神話", "*": "Mythology" },
  "Period": { "zh-Hans": "年代", "zh-Hant": "年代", "*": "Period" },
  "Rural": { "zh-Hans": "农村", "zh-Hant": "農村", "*": "Rural" },
  "Business": { "zh-Hans": "商战", "zh-Hant": "商戰", "*": "Business" },
  "Drama": { "zh-Hans": "剧情", "zh-Hant": "劇情", "*": "Drama" },
  "Web Drama": { "zh-Hans": "网剧", "zh-Hant": "網劇", "*": "Web Drama" },
  "Action & Passion": { "zh-Hans": "热血", "zh-Hant": "熱血", "*": "Action & Passion" },
  "Tearjerker": { "zh-Hans": "催泪", "zh-Hant": "催淚", "*": "Tearjerker" },
  "Healing": { "zh-Hans": "治愈", "zh-Hant": "治癒", "*": "Healing" },
  "Inspirational": { "zh-Hans": "励志", "zh-Hant": "勵志", "*": "Inspirational" },
  "Mecha": { "zh-Hans": "机战", "zh-Hant": "機戰", "*": "Mecha" },
  "School": { "zh-Hans": "校园", "zh-Hant": "校園", "*": "School" },
  "Slice of Life": { "zh-Hans": "日常", "zh-Hant": "日常", "*": "Slice of Life" },
  "Food": { "zh-Hans": "美食", "zh-Hant": "美食", "*": "Food" },
  "Workplace": { "zh-Hans": "职场", "zh-Hant": "職場", "*": "Workplace" },
  "Short Anime": { "zh-Hans": "泡面番", "zh-Hant": "泡麵番", "*": "Short Anime" },
  "Adventure": { "zh-Hans": "冒险", "zh-Hant": "冒險", "*": "Adventure" },
  "Sports": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Sports" },
  "Xuanhuan": { "zh-Hans": "玄幻", "zh-Hant": "玄幻", "*": "Xuanhuan" },
  "Xianxia": { "zh-Hans": "仙侠", "zh-Hant": "仙俠", "*": "Xianxia" },
  "Reality": { "zh-Hans": "真人秀", "zh-Hant": "真人秀", "*": "Reality" },
  "Talk Show": { "zh-Hans": "脱口秀", "zh-Hant": "脫口秀", "*": "Talk Show" },
  "Games": { "zh-Hans": "游戏", "zh-Hant": "遊戲", "*": "Games" },
  "Interview": { "zh-Hans": "访谈", "zh-Hant": "訪談", "*": "Interview" },
  "Competition": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Competition" },
  "Performance Competition": { "zh-Hans": "竞演", "zh-Hant": "競演", "*": "Performance Competition" },
  "Gala": { "zh-Hans": "晚会", "zh-Hant": "晚會", "*": "Gala" },
  "Folk Art": { "zh-Hans": "曲艺", "zh-Hant": "曲藝", "*": "Folk Art" },
  "Broadcast": { "zh-Hans": "播报", "zh-Hant": "播報", "*": "Broadcast" },
  "iQIYI Original": { "zh-Hans": "爱奇艺出品", "zh-Hant": "愛奇藝出品", "*": "iQIYI Original" },
  "Humanities": { "zh-Hans": "人文", "zh-Hant": "人文", "*": "Humanities" },
  "Medical": { "zh-Hans": "医疗", "zh-Hant": "醫療", "*": "Medical" },
  "Nature": { "zh-Hans": "自然", "zh-Hant": "自然", "*": "Nature" },
  "Pets": { "zh-Hans": "萌宠", "zh-Hant": "萌寵", "*": "Pets" },
  "Finance": { "zh-Hans": "财经", "zh-Hant": "財經", "*": "Finance" },
  "True Crime": { "zh-Hans": "罪案", "zh-Hant": "罪案", "*": "True Crime" },
  "Disaster": { "zh-Hans": "灾难", "zh-Hant": "災難", "*": "Disaster" },
  "Exploration": { "zh-Hans": "探险", "zh-Hant": "探險", "*": "Exploration" },
  "Society": { "zh-Hans": "社会", "zh-Hant": "社會", "*": "Society" },
  "Science & Tech": { "zh-Hans": "科技", "zh-Hant": "科技", "*": "Science & Tech" },
  "Travel": { "zh-Hans": "旅游", "zh-Hant": "旅遊", "*": "Travel" },
  "Blockbuster": { "zh-Hans": "巨制", "zh-Hant": "巨製", "*": "Blockbuster" },
  "Theatrical": { "zh-Hans": "院线", "zh-Hant": "院線", "*": "Theatrical" },
  "Exclusive": { "zh-Hans": "独播", "zh-Hant": "獨播", "*": "Exclusive" },
  "Web Movie": { "zh-Hans": "网络电影", "zh-Hant": "網絡電影", "*": "Web Movie" },
  "Tokusatsu": { "zh-Hans": "特摄", "zh-Hant": "特攝", "*": "Tokusatsu" },
  "Puppetry": { "zh-Hans": "布袋戏", "zh-Hant": "布袋戲", "*": "Puppetry" },
  "Special": { "zh-Hans": "特别篇", "zh-Hant": "特別篇", "*": "Special" },
  "Motion Comic": { "zh-Hans": "动态漫画", "zh-Hant": "動態漫畫", "*": "Motion Comic" },
  "Animated Film": { "zh-Hans": "动画电影", "zh-Hant": "動畫電影", "*": "Animated Film" },
  "Light Novel Adaptation": { "zh-Hans": "轻小说改编", "zh-Hant": "輕小說改編", "*": "Light Novel Adaptation" },
  "Manga Adaptation": { "zh-Hans": "漫画改编", "zh-Hant": "漫畫改編", "*": "Manga Adaptation" },
  "Game Adaptation": { "zh-Hans": "游戏改编", "zh-Hant": "遊戲改編", "*": "Game Adaptation" },
  "Music": { "zh-Hans": "音乐", "zh-Hant": "音樂", "*": "Music" },
  "Dance": { "zh-Hans": "舞蹈", "zh-Hant": "舞蹈", "*": "Dance" },
  "Culture": { "zh-Hans": "文化", "zh-Hant": "文化", "*": "Culture" },
  "Dating": { "zh-Hans": "相亲", "zh-Hant": "相親", "*": "Dating" },
  "Documentary": { "zh-Hans": "纪实", "zh-Hant": "紀實", "*": "Documentary" },
  "Lifestyle": { "zh-Hans": "生活", "zh-Hant": "生活", "*": "Lifestyle" },
  "Family & Kids": { "zh-Hans": "亲子", "zh-Hant": "親子", "*": "Family & Kids" },
  "Puzzle & Quiz": { "zh-Hans": "益智", "zh-Hant": "益智", "*": "Puzzle & Quiz" },
  "Language": { "zh-Hans": "语言", "zh-Hant": "語言", "*": "Language" },
  "Documentary Film": { "zh-Hans": "纪录电影", "zh-Hant": "紀錄電影", "*": "Documentary Film" },
  "Documentary Series": { "zh-Hans": "系列纪录片", "zh-Hant": "系列紀錄片", "*": "Documentary Series" },
  "Web Documentary": { "zh-Hans": "网络纪录片", "zh-Hant": "網絡紀錄片", "*": "Web Documentary" },
  "Documentary Program": { "zh-Hans": "纪实栏目", "zh-Hant": "紀實欄目", "*": "Documentary Program" },
  "Crime & Police": { "zh-Hans": "警匪榜", "zh-Hant": "警匪榜", "*": "Crime & Police" },
  "Mystery & Crime": { "zh-Hans": "悬疑罪案榜", "zh-Hant": "懸疑罪案榜", "*": "Mystery & Crime" },
  "Costume Romance": { "zh-Hans": "古偶榜", "zh-Hant": "古偶榜", "*": "Costume Romance" },
  "Japanese Anime": { "zh-Hans": "日漫榜", "zh-Hant": "日漫榜", "*": "Japanese Anime" },
  "Chinese Animation": { "zh-Hans": "国漫榜", "zh-Hant": "國漫榜", "*": "Chinese Animation" },
  "Comedy Anime": { "zh-Hans": "搞笑榜", "zh-Hant": "搞笑榜", "*": "Comedy Anime" },
  "Comedy Variety": { "zh-Hans": "搞笑榜", "zh-Hant": "搞笑榜", "*": "Comedy Variety" },
  "Food Variety": { "zh-Hans": "美食榜", "zh-Hant": "美食榜", "*": "Food Variety" },
  "Relationships": { "zh-Hans": "情感榜", "zh-Hant": "情感榜", "*": "Relationships" },
  "Nature & Exploration": { "zh-Hans": "自然探索榜", "zh-Hant": "自然探索榜", "*": "Nature & Exploration" },
  "Popular Science": { "zh-Hans": "科普榜", "zh-Hant": "科普榜", "*": "Popular Science" },
  "Recommended": { "zh-Hans": "综合排序", "zh-Hant": "綜合排序", "*": "Recommended" },
  "Vertical Video": { "zh-Hans": "竖版视频", "zh-Hant": "直式影片", "*": "Vertical Video" },
  "Short Drama": { "zh-Hans": "短剧", "zh-Hant": "短劇", "*": "Short Drama" },
  "Ethics": { "zh-Hans": "伦理", "zh-Hant": "倫理", "*": "Ethics" },
  "Children": { "zh-Hans": "少儿", "zh-Hant": "少兒", "*": "Children" },
  "Health": { "zh-Hans": "健康", "zh-Hant": "健康", "*": "Health" },
  "Fashion": { "zh-Hans": "时尚", "zh-Hant": "時尚", "*": "Fashion" },
  "Education": { "zh-Hans": "教育", "zh-Hant": "教育", "*": "Education" },
  "Speech": { "zh-Hans": "演讲", "zh-Hant": "演講", "*": "Speech" },
  "Other": { "zh-Hans": "其他", "zh-Hant": "其他", "*": "Other" },
  "Beijing Documentary Channel": { "zh-Hans": "北京纪实频道", "zh-Hant": "北京紀實頻道", "*": "Beijing Documentary Channel" },
  "Shanghai Documentary Channel": { "zh-Hans": "上海纪实频道", "zh-Hant": "上海紀實頻道", "*": "Shanghai Documentary Channel" },
  "Lonsee Media": { "zh-Hans": "朗思文化", "zh-Hant": "朗思文化", "*": "Lonsee Media" },
  "Wuxing Chuanqi": { "zh-Hans": "五星传奇", "zh-Hant": "五星傳奇", "*": "Wuxing Chuanqi" },
  "CNEX": { "zh-Hans": "CNEX", "zh-Hant": "CNEX", "*": "CNEX" },
  "IMG": { "zh-Hans": "IMG", "zh-Hant": "IMG", "*": "IMG" },
  "Length": { "zh-Hans": "时长", "zh-Hant": "時長", "*": "Length" },
  "Micro": { "zh-Hans": "微纪录", "zh-Hant": "微紀錄", "*": "Micro" },
  "Long": { "zh-Hans": "长纪录", "zh-Hant": "長紀錄", "*": "Long" },
  "Short": { "zh-Hans": "短纪录", "zh-Hant": "短紀錄", "*": "Short" },
  "Status": { "zh-Hans": "状态", "zh-Hant": "狀態", "*": "Status" },
  "Ongoing": { "zh-Hans": "连载", "zh-Hant": "連載", "*": "Ongoing" },
  "Completed": { "zh-Hans": "完结", "zh-Hant": "完結", "*": "Completed" },
};

function parseJSON(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch (_) {
    return null;
  }
}

function cleanText(value) {
  return _mydea.text(value).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function httpsUrl(value) {
  var raw = _mydea.text(value);
  if (!raw) return "";
  if (raw.indexOf("//") === 0) return "https:" + raw;
  if (raw.indexOf("http://") === 0) return "https://" + raw.slice(7);
  return raw.indexOf("https://") === 0 ? raw : "";
}

function validYear(value) {
  var m = /\b(19\d{2}|20\d{2}|2100)\b/.exec(_mydea.text(value));
  var n = m ? _mydea.intValue(m[1]) : _mydea.intValue(value);
  return n != null && n >= 1900 && n <= 2100 ? n : null;
}

function validScore(value) {
  var num = _mydea.numberValue(value);
  if (num == null || num <= 0 || num > 10) return null;
  return { value: num, text: num.toFixed(1) };
}

function mediaTypeFromChannelId(channelId, fallback) {
  var s = String(channelId == null ? "" : channelId).trim();
  if (s === "1") return "movie";
  if (s === "2" || s === "3" || s === "4" || s === "6" || s === "15") return "tv";
  return fallback || "tv";
}

function isSupportedChannelId(channelId) {
  var s = String(channelId == null ? "" : channelId).trim();
  return s === "1" || s === "2" || s === "3" || s === "4" || s === "6" || s === "15";
}

function mediaTypeFromLabel(label, fallback) {
  var s = cleanText(label);
  if (!s) return fallback || "tv";
  if (s.indexOf("电影") >= 0) return "movie";
  if (s.indexOf("电视剧") >= 0 || s.indexOf("综艺") >= 0 || s.indexOf("动漫") >= 0 ||
      s.indexOf("纪录片") >= 0 || s.indexOf("少儿") >= 0) return "tv";
  return fallback || "tv";
}

function scopedValue(raw, channelKey) {
  var text = _mydea.text(raw);
  if (!text) return "";
  var prefix = channelKey + ":";
  if (text.indexOf(prefix) === 0) return text.slice(prefix.length);
  return text.indexOf(":") >= 0 ? "" : text;
}

function normalizeImageUrl(raw, preferredSize) {
  var url = httpsUrl(raw);
  if (!url) return "";
  if (preferredSize && /\.(jpg|jpeg|png)$/i.test(url) && !/_\d+_\d+\.[a-z]+$/i.test(url)) {
    return url.replace(/(\.[a-z]+)$/i, "_" + preferredSize + "$1");
  }
  return url;
}

async function getJSON(url, params) {
  var response = await _mydea.http.get(url, { headers: DEFAULT_HEADERS, params: params });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("iQIYI request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid iQIYI response");
  }
  if (data.code && data.code !== "A00000" && data.code !== 0 && data.code !== "0") {
    throw new Error(_mydea.text(data.msg) || ("iQIYI API error (" + data.code + ")"));
  }
  return data.data || data;
}

function stripSeasonAndEdition(rawTitle) {
  var title = cleanText(rawTitle);
  if (!title) return { base: "", hasSeason: false };
  var hasSeason = /(?:第[0-9一二三四五六七八九十百]+[季部辑]|Season\s*\d+|S\d{1,2}\b|年番)/i.test(title);
  var base = title
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/【[^】]*】/g, " ")
    .replace(/[（(][^）)]*(?:版|上|下|中|普通话|粤语|国语|原声|4K|HD|独播|全集|彩蛋)[^）)]*[）)]/gi, " ")
    .replace(/[·•\-—–:：\s]*第[0-9一二三四五六七八九十百]+[季部辑](?:[:：·•\-—–\s].*)?$/i, "")
    .trim();
  var suffix = /[·•\-—–:：\s]*(?:第[0-9一二三四五六七八九十百]+[季部辑]|Season\s*\d+|S\d{1,2}|年番\d*|特别版|周年纪念版|纪念版|精编版|加长版|导演剪辑版|未删减版|纯享版|先导片|重制版|3D版|修复版|重映版|普通话|粤语|国语)$/i;
  var prev = "";
  while (base && base !== prev) {
    prev = base;
    base = base.replace(suffix, "").trim();
  }
  base = base.replace(/\s+/g, " ").trim();
  if (!base) base = title;
  return { base: base, hasSeason: hasSeason };
}

function normalizeForCompare(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[\s·•:：\-—–_,.，。!！?？'"“”‘’《》()（）\[\]【】]/g, "");
}

function tmdbCandidateYear(item, kind) {
  var date = _mydea.text(kind === "movie" ? item.release_date : item.first_air_date);
  return date.length >= 4 ? validYear(date.slice(0, 4)) : null;
}

function pickBestTmdbResult(results, queryTitle, rowYear, hasSeason, preferredKind, allowCrossType) {
  if (!Array.isArray(results) || results.length === 0) return null;
  var targetNorm = normalizeForCompare(queryTitle);
  if (!targetNorm) return null;

  var best = null;
  var bestKind = preferredKind;
  var bestScore = -1;
  for (var i = 0; i < results.length && i < 12; i++) {
    var cand = results[i];
    if (!cand || !cand.id) continue;
    var candKind = cand.media_type === "movie" || cand.media_type === "tv" ? cand.media_type : preferredKind;
    if (cand.media_type && cand.media_type !== "movie" && cand.media_type !== "tv") continue;
    if (!allowCrossType && candKind !== preferredKind) continue;

    var titles = [
      cand.title,
      cand.name,
      cand.original_title,
      cand.original_name,
    ].map(normalizeForCompare).filter(Boolean);

    var titleScore = 0;
    for (var j = 0; j < titles.length; j++) {
      var t = titles[j];
      if (t === targetNorm) {
        titleScore = Math.max(titleScore, 100);
      } else if (t.indexOf(targetNorm) === 0 || targetNorm.indexOf(t) === 0) {
        var ratio = Math.min(t.length, targetNorm.length) / Math.max(t.length, targetNorm.length);
        if (ratio >= 0.5) titleScore = Math.max(titleScore, 65 + Math.round(ratio * 25));
      } else if (t.indexOf(targetNorm) >= 0 || targetNorm.indexOf(t) >= 0) {
        var subRatio = Math.min(t.length, targetNorm.length) / Math.max(t.length, targetNorm.length);
        if (subRatio >= 0.6) titleScore = Math.max(titleScore, 50 + Math.round(subRatio * 20));
      }
    }
    if (titleScore === 0) continue;

    var candYear = tmdbCandidateYear(cand, candKind);
    var yearScore = 0;
    if (rowYear && candYear) {
      var diff = Math.abs(candYear - rowYear);
      if (diff === 0) {
        yearScore = 30;
      } else if (diff === 1) {
        yearScore = 22;
      } else if (candKind === "tv" && candYear < rowYear && (hasSeason || rowYear - candYear <= 10)) {
        yearScore = 15;
      } else if (diff <= 2) {
        yearScore = 8;
      } else if (candKind === "movie" && diff > 3) {
        yearScore = -40;
      } else if (candYear > rowYear + 1) {
        yearScore = -35;
      } else {
        yearScore = -10;
      }
    }

    var typeBonus = candKind === preferredKind ? 12 : 0;
    var pop = _mydea.numberValue(cand.popularity) || 0;
    var popBonus = Math.min(10, Math.log(pop + 1) * 2);
    var total = titleScore + yearScore + typeBonus + popBonus - i * 0.5;
    if (total > bestScore) {
      bestScore = total;
      best = cand;
      bestKind = candKind;
    }
  }
  return bestScore >= 60 ? { id: _mydea.intValue(best.id), kind: bestKind } : null;
}

async function searchTmdbOne(endpoint, queryTitle, rowYear, hasSeason, preferredKind, allowCrossType, memo) {
  var key = endpoint + ":" + queryTitle;
  var results;
  if (memo && Object.prototype.hasOwnProperty.call(memo, key)) {
    results = memo[key];
  } else {
    var res = await _mydea.callTMDBAPI("/search/" + endpoint, {
      params: { query: queryTitle, language: "zh-CN", page: 1 },
    });
    results = res && !res.error && Array.isArray(res.results) ? res.results : [];
    if (memo) memo[key] = results;
  }
  return pickBestTmdbResult(results, queryTitle, rowYear, hasSeason, preferredKind, allowCrossType);
}

async function resolveTmdbForRow(row, allowCrossType, memo) {
  if (!row || !row.id || !row.title) return;
  var kind = row.mediaType === "movie" ? "movie" : "tv";
  var parsed = stripSeasonAndEdition(row.title);
  var idKey = TMDB_MATCH_CACHE_PREFIX + row.id;
  var titleKey = TMDB_MATCH_CACHE_PREFIX + "t:" + (allowCrossType ? "any" : kind) + ":" + normalizeForCompare(parsed.base) + ":" + (parsed.hasSeason ? "" : (row.year || ""));

  var cached = _mydea.text(_mydea.cache.get(idKey)) || _mydea.text(_mydea.cache.get(titleKey));
  if (cached) {
    if (cached === "-") return;
    var parts = cached.split("|");
    var cachedId = _mydea.intValue(parts[0]);
    if (cachedId) {
      row.tmdbId = cachedId;
      if (parts[1] === "movie" || parts[1] === "tv") row.mediaType = parts[1];
      return;
    }
  }

  var endpoint = allowCrossType ? "multi" : kind;
  var found = await searchTmdbOne(endpoint, parsed.base, row.year, parsed.hasSeason, kind, allowCrossType, memo);
  if (found && found.id) {
    var val = found.id + "|" + found.kind;
    row.tmdbId = found.id;
    row.mediaType = found.kind;
    _mydea.cache.set(idKey, val, 1209600);
    _mydea.cache.set(titleKey, val, 1209600);
  } else {
    _mydea.cache.set(idKey, "-", 86400);
    _mydea.cache.set(titleKey, "-", 86400);
  }
}

function toMediaItem(row) {
  var ratings = _mydea.compactRatings([
    row.ratingText ? _mydea.rating("iQIYI", row.ratingText) : null,
  ]);
  var item = {
    id: "iqiyi:" + row.id,
    sourceType: "iqiyi",
    title: row.title,
    mediaType: row.mediaType === "movie" ? "movie" : "tv",
    link: row.link || "https://www.iqiyi.com/",
  };
  if (row.tmdbId != null) item.tmdbId = row.tmdbId;
  if (row.releaseDate) item.releaseDate = row.releaseDate;
  if (row.poster) item.poster = row.poster;
  if (row.backdrop) item.backdrop = row.backdrop;
  if (row.description) item.description = row.description;
  if (row.tagline && item.mediaType === "tv") item.tagline = row.tagline;
  if (row.genre) item.genreTitle = row.genre;
  if (row.ratingText) {
    item.rating = row.ratingText;
    item.ratingSource = "iQIYI";
  }
  if (ratings.length > 0) item.ratings = ratings;
  if (row.popularity != null) item.popularity = row.popularity;
  if (Array.isArray(row.directors) && row.directors.length > 0) item.directors = row.directors;
  if (Array.isArray(row.cast) && row.cast.length > 0) item.cast = row.cast;
  return _mydea.mediaItem(item);
}

async function enrichWithTmdb(rows, allowCrossType, context) {
  var deadline = context && typeof context.deadlineMs === "number" ? context.deadlineMs : 0;
  var memo = {};
  var items = [];
  for (var i = 0; i < rows.length; i++) {
    if (deadline > 0 && Date.now() >= deadline - 3000) break;
    await resolveTmdbForRow(rows[i], allowCrossType, memo);
    items.push(toMediaItem(rows[i]));
  }
  return items;
}

// The catalog gives only numbers: write them as the site does. A variety show has the date of the
// last issue.
function episodeText(entry) {
  var total = _mydea.intValue(entry.videoCount) || 0;
  var latest = _mydea.intValue(entry.latestOrder) || 0;
  if (String(entry.channelId) === "6") return entry.period ? cleanText(entry.period) + "期" : "";
  if (latest <= 0) return "";
  return total > 0 && latest >= total ? total + "集全" : "更新至" + latest + "集";
}

function normalizeCatalogItem(entry, fallbackMediaType) {
  if (!entry || typeof entry !== "object") return null;
  var id = _mydea.text(entry.albumId || entry.sourceId || entry.tvId);
  var name = cleanText(entry.name || entry.title);
  if (!id || !name) return null;

  var year = validYear(entry.period);
  var score = validScore(entry.score);
  var sizes = Array.isArray(entry.imageSize) ? entry.imageSize : [];
  var poster = sizes.indexOf("260_360") >= 0
    ? normalizeImageUrl(entry.imageUrl, "260_360")
    : httpsUrl(entry.imageUrl);
  var backdrop = sizes.indexOf("592_333") >= 0
    ? normalizeImageUrl(entry.imageUrl, "592_333")
    : "";

  var people = entry.people || {};
  var actors = Array.isArray(people.main_charactor)
    ? people.main_charactor.map(function (p) { return cleanText(p && p.name); }).filter(Boolean).slice(0, 10)
    : [];
  var directors = Array.isArray(people.director)
    ? people.director.map(function (p) { return cleanText(p && p.name); }).filter(Boolean).slice(0, 5)
    : [];
  var cats = Array.isArray(entry.categories)
    ? entry.categories.map(cleanText).filter(Boolean).slice(0, 3).join(" / ")
    : "";

  return {
    id: id,
    title: name,
    mediaType: mediaTypeFromChannelId(entry.channelId, fallbackMediaType),
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: cats,
    tagline: episodeText(entry),
    poster: poster,
    backdrop: backdrop,
    description: cleanText(entry.description || entry.focus),
    cast: actors,
    directors: directors,
    popularity: null,
    link: httpsUrl(entry.playUrl) || "https://www.iqiyi.com/",
    tmdbId: null,
  };
}

export async function catalog(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "movie";
  var cfg = CATALOG_CHANNELS[channelKey] || CATALOG_CHANNELS.movie;
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(48, Math.max(1, _mydea.intValue(p.page_size) || 12));

  var sortKey = _mydea.text(p.sort) || "hot";
  var queryParams = {
    channel_id: String(cfg.id),
    data_type: "1",
    mode: SORT_MODE_MAP[sortKey] || "11",
    page_id: String(page),
    ret_num: String(size),
  };

  var tags = [];
  var areaTag = mapRegionTag(channelKey, p.area);
  if (areaTag) tags.push(areaTag);
  var genreTag = scopedValue(p.genre, channelKey);
  if (genreTag) tags.push(genreTag);
  cfg.extras.forEach(function (name) {
    var val = _mydea.text(p[name]);
    if (val) tags.push(val);
  });
  if (tags.length > 0) {
    queryParams.three_category_id = tags.join(",");
  }

  var statusVal = channelKey === "cartoon" ? _mydea.text(p.anime_status) : "";
  if (statusVal) queryParams.is_album_finished = statusVal;

  var yearVal = _mydea.text(p.year);
  if (yearVal) queryParams.market_release_date_level = yearVal;

  var payKey = _mydea.text(p.pay);
  if (payKey && PAY_CODE_MAP[payKey] !== undefined) {
    queryParams.is_purchase = PAY_CODE_MAP[payKey];
  }

  var data = await getJSON(CATALOG_URL, queryParams);
  var list = Array.isArray(data && data.list) ? data.list : [];
  var seen = {};
  var rows = [];
  for (var i = 0; i < list.length && rows.length < size; i++) {
    var row = normalizeCatalogItem(list[i], cfg.mediaType);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, cfg.allowCrossType, context);
}

function parseRankTags(tagsStr, fallbackMediaType) {
  var parts = cleanText(tagsStr).split("/").map(function (s) { return s.trim(); }).filter(Boolean);
  var mediaType = fallbackMediaType;
  var year = null;
  var genre = "";
  var cast = [];

  for (var i = 0; i < parts.length; i++) {
    var seg = parts[i];
    if (i === 0 && /(?:电影|电视剧|综艺|动漫|纪录片|少儿)/.test(seg)) {
      mediaType = mediaTypeFromLabel(seg, fallbackMediaType);
    } else if (!year && /^(?:19\d{2}|20\d{2})$/.test(seg)) {
      year = validYear(seg);
    } else if (!genre) {
      genre = seg.replace(/\s+/g, " / ");
    } else if (cast.length === 0) {
      cast = seg.split(/[\s,，、]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10);
    }
  }
  return { mediaType: mediaType, year: year, genre: genre, cast: cast };
}

function normalizeRankItem(entry, fallbackMediaType) {
  if (!entry || typeof entry !== "object") return null;
  var id = _mydea.text(entry.aid || entry.id || entry.tvid);
  var name = cleanText(entry.title);
  if (!id || !name) return null;

  var parsedTags = parseRankTags(entry.tags, fallbackMediaType);
  var score = null;
  var popularity = null;
  var mainNum = _mydea.numberValue(entry.mainIndex);
  if (mainNum != null) {
    if (String(entry.indexType) === "2" || (mainNum > 0 && mainNum <= 10 && String(entry.mainIndex).indexOf(".") >= 0)) {
      score = validScore(mainNum);
    } else if (mainNum > 0) {
      popularity = mainNum;
    }
  }

  return {
    id: id,
    title: name,
    mediaType: parsedTags.mediaType,
    year: parsedTags.year,
    releaseDate: parsedTags.year ? String(parsedTags.year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: parsedTags.genre,
    poster: httpsUrl(entry.img),
    backdrop: "",
    description: cleanText(entry.desc || entry.promptDesc),
    cast: parsedTags.cast,
    directors: [],
    popularity: popularity,
    link: httpsUrl(entry.pageUrl) || "https://www.iqiyi.com/",
    tmdbId: null,
  };
}

export async function ranking(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "all";
  var cfg = RANK_CHANNELS[channelKey] || RANK_CHANNELS.all;
  var boardId = _mydea.text(p.board) || "0";
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(50, Math.max(1, _mydea.intValue(p.page_size) || 25));

  var data = await getJSON(RANK_URL, {
    category_id: cfg.id,
    page_st: boardId,
    tag: boardId,
    pg_num: String(page),
  });
  var items = Array.isArray(data && data.items) ? data.items : [];
  var contents = (items[0] && Array.isArray(items[0].contents)) ? items[0].contents : [];

  var seen = {};
  var rows = [];
  for (var i = 0; i < contents.length && rows.length < size; i++) {
    var row = normalizeRankItem(contents[i], cfg.fallbackType);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, cfg.allowCrossType, context);
}

function normalizeSearchTemplate(tmpl) {
  if (!tmpl || typeof tmpl !== "object") return null;
  if (tmpl.template === 108) return null;
  var info = tmpl.albumInfo;
  if (!info || typeof info !== "object") return null;

  var chParts = _mydea.text(info.channel).split(",");
  var chLabel = chParts[0] || "";
  var chId = chParts[1] || "";
  if (chId && !isSupportedChannelId(chId)) return null;

  var id = _mydea.text(info.qipuId || info.playQipuId || tmpl.docId);
  var name = cleanText(info.title);
  if (!id || !name) return null;

  var yearRaw = info.year && typeof info.year === "object" ? info.year.value : info.year;
  var year = validYear(yearRaw);
  var score = validScore(info.rating);
  var hotNum = _mydea.numberValue(info.hot);

  var tags = Array.isArray(info.tags)
    ? info.tags.map(function (t) { return cleanText(typeof t === "object" ? t.text : t); }).filter(Boolean).slice(0, 3).join(" / ")
    : "";
  var actors = Array.isArray(info.actors)
    ? info.actors.map(function (a) { return cleanText(typeof a === "object" ? (a.name || a.title) : a); }).filter(Boolean).slice(0, 10)
    : [];
  var directors = Array.isArray(info.directors)
    ? info.directors.map(function (d) { return cleanText(typeof d === "object" ? (d.name || d.title) : d); }).filter(Boolean).slice(0, 5)
    : [];

  return {
    id: id,
    title: name,
    mediaType: chId ? mediaTypeFromChannelId(chId, "tv") : mediaTypeFromLabel(chLabel, "tv"),
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: tags,
    tagline: cleanText(info.subscriptContent),
    poster: httpsUrl(info.img),
    backdrop: httpsUrl(info.imgH),
    description: cleanText(info.introduction || info.brief || info.subtitle),
    cast: actors,
    directors: directors,
    popularity: hotNum != null && hotNum > 0 ? hotNum : null,
    link: httpsUrl(info.pageUrl) || "https://www.iqiyi.com/",
    tmdbId: null,
  };
}

export async function search(params, context) {
  var p = params || {};
  var keyword = _mydea.text(p.query);
  if (!keyword) return [];
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(30, Math.max(1, _mydea.intValue(p.page_size) || 20));

  var data = await getJSON(SEARCH_URL, {
    key: keyword,
    pageNum: String(page),
    pageSize: String(Math.max(size, 20)),
  });
  var templates = Array.isArray(data && data.templates) ? data.templates : [];
  var seen = {};
  var rows = [];
  for (var i = 0; i < templates.length && rows.length < size; i++) {
    var row = normalizeSearchTemplate(templates[i]);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, true, context);
}
