export const schemaVersion = 1;

export const title = "Tencent Video";

export const meta = {
  id: "tencent-video",
  name: "Tencent Video",
  description: "Browse Tencent Video catalog, rankings, and search.",
  version: "1.0",
  url: "https://v.qq.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["qq.com", "qpic.cn"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const API_BASE = "https://pbaccess.video.qq.com";
const MVL_URL = API_BASE + "/trpc.multi_vector_layout.mvl_controller.MVLPageHTTPService/getMVLPage?vversion_platform=2";
const HOT_LIST_URL = API_BASE + "/trpc.tencentvideohotlistdata.hotlistdata.HotListHttp/GetHotListHttp";
const HOT_SEARCH_URL = API_BASE + "/trpc.tencentvideohotlistdata.hotlistdata.DoSearchHotListHttp/getSearchHotListHttp";
const SEARCH_URL = API_BASE + "/trpc.videosearch.mobile_search.MultiTerminalSearch/MbSearch?vversion_platform=2";

const DEFAULT_HEADERS = {
  Accept: "application/json",
  Origin: "https://v.qq.com",
  Referer: "https://v.qq.com/",
};

const MVL_PREFIX_CACHE_KEY = "mvl_cli_prefix_v1";
const RANK_SUBS_CACHE_PREFIX = "rank_subs_v1:";
const TMDB_MATCH_CACHE_PREFIX = "tmdb_match_v1:";

const CATALOG_CHANNELS = {
  tv: {
    id: "100113",
    mediaType: "tv",
    allowCrossType: false,
    sort: { hot: "75", new: "79", score: "85" },
    areaParam: "iarea",
    payParam: "ipay",
    pay: { free: "1", limited: "2", vip: "3" },
    extras: ["theater", "award"],
  },
  movie: {
    id: "100173",
    mediaType: "movie",
    allowCrossType: false,
    sort: { hot: "75", new: "83", score: "81" },
    areaParam: "iarea",
    payParam: "ipay",
    pay: { free: "1", vip: "8", paid: "4", limited: "3300" },
    extras: ["characteristic", "producer"],
  },
  cartoon: {
    id: "100119",
    mediaType: "tv",
    allowCrossType: true,
    sort: { hot: "75", new: "23", score: "85" },
    areaParam: "iarea",
    payParam: "ipay",
    pay: { free: "867", vip: "6", limited: "3300" },
    extras: ["anime_status", "anime_style"],
  },
  variety: {
    id: "100109",
    mediaType: "tv",
    allowCrossType: false,
    sort: { hot: "75", new: "23", score: "85" },
    areaParam: "iarea",
    payParam: "ipay",
    pay: { free: "1", vip: "6" },
    extras: ["exclusive"],
  },
  doco: {
    id: "100105",
    mediaType: "tv",
    allowCrossType: true,
    sort: { hot: "75", new: "74", score: "85" },
    areaParam: "iregion",
    payParam: "pay",
    pay: { free: "1", vip: "2", limited: "3" },
    extras: ["itrailer"],
  },
};

const RANK_CHANNELS = {
  all: { main: "rank300000", hotSearchId: "0" },
  tv: { main: "rank300001", hotSearchId: "2" },
  movie: { main: "rank300003", hotSearchId: "1" },
  variety: { main: "rank300002", hotSearchId: "10" },
  cartoon: { main: "rank300005", hotSearchId: "3" },
  doco: { main: "rank300006", hotSearchId: "9" },
  child: { main: "rank300004", hotSearchId: "106" },
  mini: { main: "rank300009", hotSearchId: "2" },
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
  tv: [
    ["Romance", "1"], ["Urban", "2"], ["Youth", "3"], ["Fantasy", "4"], ["Wuxia", "5"],
    ["Costume", "6"], ["Sci-Fi", "7"], ["Thriller", "8"], ["Sports", "9"], ["Legend", "10"],
    ["Comeback", "19"], ["Military", "11"], ["Family", "12"], ["Comedy", "13"], ["Mystery", "14"],
    ["Political Intrigue", "15"], ["Revolution", "16"], ["Realism", "17"], ["Crime & Police", "18"],
    ["Republican Era", "20"], ["IP Adaptation", "21"],
  ],
  movie: [
    ["Action", "4"], ["Comedy", "3"], ["Romance", "5"], ["Sci-Fi", "12"], ["Crime", "6"],
    ["Adventure", "7"], ["Horror", "11"], ["Animation", "15"], ["War", "8"], ["Mystery", "10"],
    ["Disaster", "25"], ["Youth", "26"],
  ],
  cartoon: [
    ["Xuanhuan", "9"], ["Sci-Fi", "4"], ["Fantasy", "21"], ["Wuxia", "13"], ["Xianxia", "23"],
    ["Urban", "24"], ["Romance", "7"], ["Comedy", "1"], ["Adventure", "2"], ["Mystery", "17"],
    ["Sports", "20"], ["Slice of Life", "15"], ["Live Action", "18"], ["Healing", "25"],
    ["Gaming", "26"], ["Supernatural", "27"], ["Historical", "19"], ["Ancient Style", "28"],
    ["Mind Games", "29"], ["Horror", "30"], ["Food", "31"], ["Music", "32"], ["Other", "12"],
  ],
  variety: [
    ["Games", "10"], ["Talk Show", "2"], ["Music & Stage", "11"], ["Relationships", "12"],
    ["Lifestyle", "22"], ["Workplace", "20"], ["Comedy", "14"], ["Food", "19"], ["Trendy Sports", "21"],
    ["Competition", "24"], ["Film & TV", "16"], ["Esports", "15"], ["Mystery & Deduction", "25"],
    ["Interview", "3"], ["Family & Kids", "17"], ["Culture", "26"], ["Interactive", "23"],
    ["Gala", "6"], ["News & Info", "7"],
  ],
  doco: [
    ["Nature", "4"], ["Food", "10"], ["Society", "3"], ["Humanities", "6"], ["History", "1"],
    ["Military", "2"], ["Science & Tech", "8"], ["Finance", "14"], ["Exploration", "15"],
    ["True Crime", "7"], ["Sports", "12"], ["Travel", "11"],
  ],
});

const SUPPORTED_REGIONS = [
  "CN", "HK", "TW", "US", "JP", "KR", "TH", "IN", "GB", "FR", "DE", "CA", "ES", "IT", "AU",
];

const REGION_CODE_MAP = {
  tv: {
    CN: "0", HK: "14", TW: "4", US: "8", TH: "9", GB: "1", KR: "5", JP: "10",
    _other: "9999",
  },
  movie: {
    CN: "100024", HK: "100025", TW: "100026", US: "100029", JP: "100027", KR: "100028",
    TH: "100031", IN: "100030", GB: "15", FR: "16", DE: "17", CA: "18", ES: "19", IT: "20", AU: "21",
    _other: "100033",
  },
  cartoon: {
    CN: "1", JP: "2",
    US: "3", GB: "3", FR: "3", DE: "3", CA: "3", ES: "3", IT: "3", AU: "3",
    _other: "4",
  },
  variety: {
    CN: "1", HK: "1", TW: "1",
    _other: "2",
  },
  doco: {
    CN: "1", HK: "1", TW: "1",
    _other: "2",
  },
};

function mapRegionParam(channelKey, rawArea) {
  var code = _mydea.text(rawArea).toUpperCase();
  if (!code) return "";
  var table = REGION_CODE_MAP[channelKey];
  if (!table) return "";
  return table[code] || table._other || "";
}

const catalogYears = channelPrefixedOptions({
  tv: [
    ["Coming Soon", "1"], ["2026", "2026"], ["2025", "2025"], ["2024", "2"], ["2023", "3"],
    ["2022", "4"], ["2021", "5"], ["2020-2016", "6"], ["2015-2011", "7"], ["2010-2000", "8"], ["Earlier", "9"],
  ],
  movie: [
    ["Coming Soon", "999"], ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"],
    ["2022", "2022"], ["2021", "2021"], ["2020", "2020"], ["2019", "20"], ["2018", "2018"],
    ["2017", "1"], ["2016", "2"], ["2015", "3"], ["2014", "4"], ["2013-2011", "5"],
    ["2010-2006", "6"], ["2005-2000", "7"], ["1990s", "8"], ["1980s", "9"], ["Other", "10"],
  ],
  cartoon: [
    ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "50"], ["2019", "11"], ["2018", "2018"], ["2017", "2017"],
    ["2016", "1"], ["2015", "2"], ["2014", "3"], ["2013", "4"], ["2012", "5"],
    ["2011", "6"], ["2000s", "7"], ["1990s", "8"], ["1980s", "9"], ["Earlier", "10"],
  ],
  variety: [
    ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "50"], ["2019", "7"], ["2018", "1"], ["2017", "2"],
    ["2016", "3"], ["2015", "4"], ["2014", "5"], ["2013", "6"], ["2012", "2012"],
    ["2011", "2011"], ["2010", "2010"], ["Earlier", "99"],
  ],
  doco: [
    ["2026", "2026"], ["2025", "2025"], ["2024", "1"], ["2023", "2"], ["2022", "3"],
    ["2021", "4"], ["2020", "5"], ["2019-2015", "6"], ["2014-2010", "7"], ["2009-2005", "8"], ["Earlier", "9"],
  ],
});

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "rating", title: "Rating", type: "number", description: "Tencent Video score (0-10)" },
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
    description: "Filter Tencent Video by channel, genre, region, year, access, and sort order.",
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
        enumOptions: scopedOptions([
          ["All", ""],
          ["Free", "free"],
          ["VIP", "vip"],
          ["Limited Free", "limited", ["tv", "movie", "cartoon", "doco"]],
          ["Paid", "paid", ["movie"]],
        ], "channel"),
      },
      {
        name: "theater",
        title: "Theater",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["tv"] },
        enumOptions: options([
          ["All", ""], ["X Theater", "1"], ["Bench Unit", "2"], ["Firefly Unit", "3"], ["Short Drama Theater", "4"],
        ]),
      },
      {
        name: "award",
        title: "Award",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["tv"] },
        enumOptions: options([
          ["All", ""], ["Magnolia Awards", "1"], ["Feitian Awards", "2"], ["Golden Eagle Awards", "3"],
        ]),
      },
      {
        name: "characteristic",
        title: "Feature",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Theatrical", "1"], ["Web Movie", "2"], ["Exclusive", "5"],
          ["Original Audio", "8"], ["Cantonese", "9"], ["Award-Winning", "6"],
        ]),
      },
      {
        name: "producer",
        title: "Studio",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Tencent Pictures", "1"], ["Sony", "2"], ["Paramount", "3"], ["Disney", "4"],
          ["Universal", "5"], ["Huayi Brothers", "6"], ["Warner Bros.", "7"], ["Enlight Pictures", "8"],
          ["BBC", "10"], ["20th Century Studios", "11"], ["Mahua FunAge", "12"],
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
          ["All", ""], ["Coming Soon", "46"], ["Ongoing", "44"], ["Completed", "45"],
        ]),
      },
      {
        name: "anime_style",
        title: "Style",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["cartoon"] },
        enumOptions: options([
          ["All", ""], ["3D Animation", "2"], ["2D Animation", "3"], ["Tokusatsu", "4"], ["Other", "5"],
        ]),
      },
      {
        name: "exclusive",
        title: "Origin",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["variety"] },
        enumOptions: options([
          ["All", ""], ["Tencent Original", "1"], ["Exclusive", "2"],
        ]),
      },
      {
        name: "itrailer",
        title: "Producer",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["doco"] },
        enumOptions: options([
          ["All", ""], ["Tencent Pictures", "15"], ["CCTV", "8"], ["BBC", "1"],
          ["National Geographic", "4"], ["Discovery", "3174"], ["HBO", "3175"],
          ["NHK", "2"], ["ITV", "3530"], ["History Channel", "7"],
        ]),
      },
    ].concat(pagingParams(12)),
    variables: [
      { name: "_channel", title: "Channel", param: "channel" },
    ],
    defaultTitle: "Tencent Video · $_channel",
  },
  {
    function: "ranking",
    title: "Rankings",
    description: "Browse Tencent Video overall and channel charts including Hot Play, Trending Search, Rising, and genre rankings.",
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
          ["Short Dramas", "mini"],
        ]),
      },
      {
        name: "board",
        title: "Chart",
        icon: "chart.bar",
        type: "enumeration",
        defaultValue: "流行畅销",
        required: true,
        enumOptions: scopedOptions([
          ["Hot Play", "热播榜", ["tv", "movie", "variety", "cartoon", "doco", "child", "mini"]],
          ["Trending Search", "热搜榜", ["all", "tv", "movie", "variety", "cartoon", "doco", "child", "mini"]],
          ["Rising", "飙升榜", ["all", "tv", "variety", "cartoon", "child"]],
          ["Top Rated", "高分榜", ["movie"]],
          ["Rewatch", "N刷榜", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Trending Bestsellers", "流行畅销", ["all"]],
          ["Classic Bestsellers", "经典畅销", ["all"]],
          ["Paid Bestsellers", "付费畅销", ["all"]],
          ["Free", "免费榜", ["movie"]],
          ["Hollywood", "好莱坞榜", ["movie"]],
          ["Overseas", "海外榜", ["movie", "doco"]],
          ["Mainland China", "内地榜", ["movie"]],
          ["Domestic", "国产榜", ["doco"]],
          ["Chinese Animation", "国漫榜", ["cartoon"]],
          ["Japanese Anime", "日漫榜", ["cartoon"]],
          ["3D Animation", "3D榜", ["cartoon"]],
          ["2D Animation", "2D榜", ["cartoon"]],
          ["Action", "动作榜", ["movie"]],
          ["Comedy", "喜剧榜", ["movie", "tv", "variety"]],
          ["Animation", "动画榜", ["movie"]],
          ["Romance", "爱情榜", ["movie"]],
          ["Romance Dramas", "爱情剧榜", ["tv"]],
          ["Costume Dramas", "古装剧榜", ["tv"]],
          ["Mystery Dramas", "悬疑剧榜", ["tv"]],
          ["Urban Dramas", "都市剧榜", ["tv"]],
          ["Crime & Police", "刑侦剧榜", ["tv"]],
          ["Sci-Fi", "科幻榜", ["movie", "cartoon"]],
          ["Horror", "恐怖榜", ["movie"]],
          ["Crime", "犯罪榜", ["movie"]],
          ["Mystery", "悬疑榜", ["movie"]],
          ["Xuanhuan", "玄幻榜", ["cartoon"]],
          ["Xianxia", "仙侠榜", ["cartoon"]],
          ["Game Variety", "游戏综艺榜", ["variety"]],
          ["Relationship Variety", "情感综艺榜", ["variety"]],
          ["Music & Stage", "音乐舞台榜", ["variety"]],
          ["Talk Show", "脱口秀榜", ["variety"]],
          ["Mystery Variety", "推理综艺榜", ["variety"]],
          ["Food", "美食榜", ["doco"]],
          ["History", "历史榜", ["doco"]],
          ["Military", "军事榜", ["doco"]],
          ["Society", "社会榜", ["doco"]],
          ["Humanities", "人文榜", ["doco"]],
          ["Nature & Wildlife", "自然动物榜", ["doco"]],
          ["Male-Oriented", "男频榜", ["mini"]],
          ["Female-Oriented", "女频榜", ["mini"]],
        ], "channel"),
      },
    ].concat(pagingParams(30)),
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
  "Tencent Video": { "zh-Hans": "腾讯视频", "zh-Hant": "騰訊視頻", "*": "Tencent Video" },
  "Browse Tencent Video catalog, rankings, and search.": {
    "zh-Hans": "浏览腾讯视频片库筛选、频道排行榜与全站搜索。",
    "zh-Hant": "瀏覽騰訊視頻片庫篩選、頻道排行榜與全站搜尋。",
    "*": "Browse Tencent Video catalog, rankings, and search.",
  },
  "Filter Tencent Video by channel, genre, region, year, access, and sort order.": {
    "zh-Hans": "按频道、类型、地区、年份、资费与排序筛选腾讯视频片库。",
    "zh-Hant": "按頻道、類型、地區、年份、資費與排序篩選騰訊視頻片庫。",
    "*": "Filter Tencent Video by channel, genre, region, year, access, and sort order.",
  },
  "Browse Tencent Video overall and channel charts including Hot Play, Trending Search, Rising, and genre rankings.": {
    "zh-Hans": "浏览腾讯视频总榜与各频道热播榜、热搜榜、飙升榜及题材榜单。",
    "zh-Hant": "瀏覽騰訊視頻總榜與各頻道熱播榜、熱搜榜、飆升榜及題材榜單。",
    "*": "Browse Tencent Video overall and channel charts including Hot Play, Trending Search, Rising, and genre rankings.",
  },
  "Max Concurrency": { "zh-Hans": "最大并发数", "zh-Hant": "最大並發數", "*": "Max Concurrency" },
  "Catalog": { "zh-Hans": "片库筛选", "zh-Hant": "片庫篩選", "*": "Catalog" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "TV Shows": { "zh-Hans": "电视剧", "zh-Hant": "電視劇", "*": "TV Shows" },
  "Animation": { "zh-Hans": "动漫", "zh-Hant": "動漫", "*": "Animation" },
  "Variety Shows": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety Shows" },
  "Documentaries": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentaries" },
  "Rankings": { "zh-Hans": "排行榜", "zh-Hant": "排行榜", "*": "Rankings" },
  "Search": { "zh-Hans": "搜索", "zh-Hant": "搜尋", "*": "Search" },
  "Query": { "zh-Hans": "关键词", "zh-Hant": "關鍵詞", "*": "Query" },
  "Sort by": { "zh-Hans": "排序", "zh-Hant": "排序", "*": "Sort by" },
  "Genre": { "zh-Hans": "类型", "zh-Hant": "類型", "*": "Genre" },
  "Region": { "zh-Hans": "地区", "zh-Hant": "地區", "*": "Region" },
  "Year": { "zh-Hans": "年份", "zh-Hant": "年份", "*": "Year" },
  "Access": { "zh-Hans": "资费", "zh-Hant": "資費", "*": "Access" },
  "Feature": { "zh-Hans": "特色", "zh-Hant": "特色", "*": "Feature" },
  "Studio": { "zh-Hans": "出品方", "zh-Hant": "出品方", "*": "Studio" },
  "Theater": { "zh-Hans": "剧场", "zh-Hant": "劇場", "*": "Theater" },
  "Award": { "zh-Hans": "奖项", "zh-Hant": "獎項", "*": "Award" },
  "Status": { "zh-Hans": "状态", "zh-Hant": "狀態", "*": "Status" },
  "Style": { "zh-Hans": "画风", "zh-Hant": "畫風", "*": "Style" },
  "Origin": { "zh-Hans": "出品", "zh-Hant": "出品", "*": "Origin" },
  "Producer": { "zh-Hans": "出品机构", "zh-Hant": "出品機構", "*": "Producer" },
  "Channel": { "zh-Hans": "频道", "zh-Hant": "頻道", "*": "Channel" },
  "Chart": { "zh-Hans": "榜单", "zh-Hant": "榜單", "*": "Chart" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "Title": { "zh-Hans": "标题", "zh-Hant": "標題", "*": "Title" },
  "Rating": { "zh-Hans": "评分", "zh-Hant": "評分", "*": "Rating" },
  "Popularity": { "zh-Hans": "热度", "zh-Hant": "熱度", "*": "Popularity" },
  "Tencent Video score (0-10)": { "zh-Hans": "腾讯视频评分（0-10）", "zh-Hant": "騰訊視頻評分（0-10）", "*": "Tencent Video score (0-10)" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Most Popular": { "zh-Hans": "最热", "zh-Hant": "最熱", "*": "Most Popular" },
  "Newest": { "zh-Hans": "最新", "zh-Hant": "最新", "*": "Newest" },
  "Top Rated": { "zh-Hans": "高分好评", "zh-Hant": "高分好評", "*": "Top Rated" },
  "Free": { "zh-Hans": "免费", "zh-Hant": "免費", "*": "Free" },
  "VIP": { "zh-Hans": "会员", "zh-Hant": "會員", "*": "VIP" },
  "Paid": { "zh-Hans": "付费", "zh-Hant": "付費", "*": "Paid" },
  "Limited Free": { "zh-Hans": "限免", "zh-Hant": "限免", "*": "Limited Free" },
  "Coming Soon": { "zh-Hans": "即将上线", "zh-Hant": "即將上線", "*": "Coming Soon" },
  "Ongoing": { "zh-Hans": "更新中", "zh-Hant": "更新中", "*": "Ongoing" },
  "Completed": { "zh-Hans": "已完结", "zh-Hant": "已完結", "*": "Completed" },
  "Earlier": { "zh-Hans": "更早", "zh-Hant": "更早", "*": "Earlier" },
  "Other": { "zh-Hans": "其他", "zh-Hant": "其他", "*": "Other" },
  "Overall": { "zh-Hans": "总榜", "zh-Hant": "總榜", "*": "Overall" },
  "Kids": { "zh-Hans": "少儿", "zh-Hant": "少兒", "*": "Kids" },
  "Short Dramas": { "zh-Hans": "短剧", "zh-Hant": "短劇", "*": "Short Dramas" },
  "Hot Play": { "zh-Hans": "热播榜", "zh-Hant": "熱播榜", "*": "Hot Play" },
  "Trending Search": { "zh-Hans": "热搜榜", "zh-Hant": "熱搜榜", "*": "Trending Search" },
  "Rising": { "zh-Hans": "飙升榜", "zh-Hant": "飆升榜", "*": "Rising" },
  "Rewatch": { "zh-Hans": "N刷榜", "zh-Hant": "N刷榜", "*": "Rewatch" },
  "Trending Bestsellers": { "zh-Hans": "流行畅销", "zh-Hant": "流行暢銷", "*": "Trending Bestsellers" },
  "Classic Bestsellers": { "zh-Hans": "经典畅销", "zh-Hant": "經典暢銷", "*": "Classic Bestsellers" },
  "Paid Bestsellers": { "zh-Hans": "付费畅销", "zh-Hant": "付費暢銷", "*": "Paid Bestsellers" },
  "Hollywood": { "zh-Hans": "好莱坞榜", "zh-Hant": "好萊塢榜", "*": "Hollywood" },
  "Overseas": { "zh-Hans": "海外", "zh-Hant": "海外", "*": "Overseas" },
  "Domestic": { "zh-Hans": "国内", "zh-Hant": "國內", "*": "Domestic" },
  "Mainland China": { "zh-Hans": "内地", "zh-Hant": "內地", "*": "Mainland China" },
  "Hong Kong": { "zh-Hans": "中国香港", "zh-Hant": "中國香港", "*": "Hong Kong" },
  "Taiwan": { "zh-Hans": "中国台湾", "zh-Hant": "中國台灣", "*": "Taiwan" },
  "United States": { "zh-Hans": "美国", "zh-Hant": "美國", "*": "United States" },
  "Japan": { "zh-Hans": "日本", "zh-Hant": "日本", "*": "Japan" },
  "South Korea": { "zh-Hans": "韩国", "zh-Hant": "韓國", "*": "South Korea" },
  "Thailand": { "zh-Hans": "泰国", "zh-Hant": "泰國", "*": "Thailand" },
  "India": { "zh-Hans": "印度", "zh-Hant": "印度", "*": "India" },
  "United Kingdom": { "zh-Hans": "英国", "zh-Hant": "英國", "*": "United Kingdom" },
  "France": { "zh-Hans": "法国", "zh-Hant": "法國", "*": "France" },
  "Germany": { "zh-Hans": "德国", "zh-Hant": "德國", "*": "Germany" },
  "Canada": { "zh-Hans": "加拿大", "zh-Hant": "加拿大", "*": "Canada" },
  "Spain": { "zh-Hans": "西班牙", "zh-Hant": "西班牙", "*": "Spain" },
  "Italy": { "zh-Hans": "意大利", "zh-Hant": "意大利", "*": "Italy" },
  "Australia": { "zh-Hans": "澳大利亚", "zh-Hant": "澳大利亞", "*": "Australia" },
  "Europe & US": { "zh-Hans": "欧美", "zh-Hant": "歐美", "*": "Europe & US" },
  "Action": { "zh-Hans": "动作", "zh-Hant": "動作", "*": "Action" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Romance": { "zh-Hans": "爱情", "zh-Hant": "愛情", "*": "Romance" },
  "Sci-Fi": { "zh-Hans": "科幻", "zh-Hant": "科幻", "*": "Sci-Fi" },
  "Crime": { "zh-Hans": "犯罪", "zh-Hant": "犯罪", "*": "Crime" },
  "Adventure": { "zh-Hans": "冒险", "zh-Hant": "冒險", "*": "Adventure" },
  "Horror": { "zh-Hans": "恐怖", "zh-Hant": "恐怖", "*": "Horror" },
  "War": { "zh-Hans": "战争", "zh-Hant": "戰爭", "*": "War" },
  "Mystery": { "zh-Hans": "悬疑", "zh-Hant": "懸疑", "*": "Mystery" },
  "Disaster": { "zh-Hans": "灾难", "zh-Hant": "災難", "*": "Disaster" },
  "Youth": { "zh-Hans": "青春", "zh-Hant": "青春", "*": "Youth" },
  "Urban": { "zh-Hans": "都市", "zh-Hant": "都市", "*": "Urban" },
  "Fantasy": { "zh-Hans": "奇幻", "zh-Hant": "奇幻", "*": "Fantasy" },
  "Wuxia": { "zh-Hans": "武侠", "zh-Hant": "武俠", "*": "Wuxia" },
  "Costume": { "zh-Hans": "古装", "zh-Hant": "古裝", "*": "Costume" },
  "Thriller": { "zh-Hans": "猎奇", "zh-Hant": "獵奇", "*": "Thriller" },
  "Sports": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Sports" },
  "Legend": { "zh-Hans": "传奇", "zh-Hant": "傳奇", "*": "Legend" },
  "Comeback": { "zh-Hans": "逆袭", "zh-Hant": "逆襲", "*": "Comeback" },
  "Military": { "zh-Hans": "军旅", "zh-Hant": "軍旅", "*": "Military" },
  "Family": { "zh-Hans": "家庭", "zh-Hant": "家庭", "*": "Family" },
  "Political Intrigue": { "zh-Hans": "权谋", "zh-Hant": "權謀", "*": "Political Intrigue" },
  "Revolution": { "zh-Hans": "革命", "zh-Hant": "革命", "*": "Revolution" },
  "Realism": { "zh-Hans": "现实", "zh-Hant": "現實", "*": "Realism" },
  "Crime & Police": { "zh-Hans": "刑侦", "zh-Hant": "刑偵", "*": "Crime & Police" },
  "Republican Era": { "zh-Hans": "民国", "zh-Hant": "民國", "*": "Republican Era" },
  "IP Adaptation": { "zh-Hans": "IP改编", "zh-Hant": "IP改編", "*": "IP Adaptation" },
  "Theatrical": { "zh-Hans": "院线电影", "zh-Hant": "院線電影", "*": "Theatrical" },
  "Web Movie": { "zh-Hans": "网络电影", "zh-Hant": "網絡電影", "*": "Web Movie" },
  "Exclusive": { "zh-Hans": "独播", "zh-Hant": "獨播", "*": "Exclusive" },
  "Original Audio": { "zh-Hans": "原声", "zh-Hant": "原聲", "*": "Original Audio" },
  "Cantonese": { "zh-Hans": "粤语", "zh-Hant": "粵語", "*": "Cantonese" },
  "Award-Winning": { "zh-Hans": "获奖佳片", "zh-Hant": "獲獎佳片", "*": "Award-Winning" },
  "Tencent Pictures": { "zh-Hans": "腾讯出品", "zh-Hant": "騰訊出品", "*": "Tencent Pictures" },
  "Tencent Original": { "zh-Hans": "腾讯自制", "zh-Hant": "騰訊自製", "*": "Tencent Original" },
  "X Theater": { "zh-Hans": "X剧场", "zh-Hant": "X劇場", "*": "X Theater" },
  "Bench Unit": { "zh-Hans": "板凳单元", "zh-Hant": "板凳單元", "*": "Bench Unit" },
  "Firefly Unit": { "zh-Hans": "萤火单元", "zh-Hant": "螢火單元", "*": "Firefly Unit" },
  "Short Drama Theater": { "zh-Hans": "十分剧场", "zh-Hant": "十分劇場", "*": "Short Drama Theater" },
  "Magnolia Awards": { "zh-Hans": "白玉兰奖", "zh-Hant": "白玉蘭獎", "*": "Magnolia Awards" },
  "Feitian Awards": { "zh-Hans": "飞天奖", "zh-Hant": "飛天獎", "*": "Feitian Awards" },
  "Golden Eagle Awards": { "zh-Hans": "金鹰奖", "zh-Hant": "金鷹獎", "*": "Golden Eagle Awards" },
  "Xuanhuan": { "zh-Hans": "玄幻", "zh-Hant": "玄幻", "*": "Xuanhuan" },
  "Xianxia": { "zh-Hans": "仙侠", "zh-Hant": "仙俠", "*": "Xianxia" },
  "Slice of Life": { "zh-Hans": "日常", "zh-Hant": "日常", "*": "Slice of Life" },
  "Live Action": { "zh-Hans": "真人", "zh-Hant": "真人", "*": "Live Action" },
  "Healing": { "zh-Hans": "治愈", "zh-Hant": "治癒", "*": "Healing" },
  "Gaming": { "zh-Hans": "游戏", "zh-Hant": "遊戲", "*": "Gaming" },
  "Supernatural": { "zh-Hans": "异能", "zh-Hant": "異能", "*": "Supernatural" },
  "Historical": { "zh-Hans": "历史", "zh-Hant": "歷史", "*": "Historical" },
  "Ancient Style": { "zh-Hans": "古风", "zh-Hant": "古風", "*": "Ancient Style" },
  "Mind Games": { "zh-Hans": "智斗", "zh-Hant": "智鬥", "*": "Mind Games" },
  "Food": { "zh-Hans": "美食", "zh-Hant": "美食", "*": "Food" },
  "Music": { "zh-Hans": "音乐", "zh-Hant": "音樂", "*": "Music" },
  "3D Animation": { "zh-Hans": "3D动画", "zh-Hant": "3D動畫", "*": "3D Animation" },
  "2D Animation": { "zh-Hans": "2D动画", "zh-Hant": "2D動畫", "*": "2D Animation" },
  "Tokusatsu": { "zh-Hans": "特摄", "zh-Hant": "特攝", "*": "Tokusatsu" },
  "Games": { "zh-Hans": "游戏", "zh-Hant": "遊戲", "*": "Games" },
  "Talk Show": { "zh-Hans": "脱口秀", "zh-Hant": "脫口秀", "*": "Talk Show" },
  "Music & Stage": { "zh-Hans": "音乐舞台", "zh-Hant": "音樂舞台", "*": "Music & Stage" },
  "Relationships": { "zh-Hans": "情感", "zh-Hant": "情感", "*": "Relationships" },
  "Lifestyle": { "zh-Hans": "生活", "zh-Hant": "生活", "*": "Lifestyle" },
  "Workplace": { "zh-Hans": "职场", "zh-Hant": "職場", "*": "Workplace" },
  "Trendy Sports": { "zh-Hans": "潮流运动", "zh-Hant": "潮流運動", "*": "Trendy Sports" },
  "Competition": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Competition" },
  "Film & TV": { "zh-Hans": "影视", "zh-Hant": "影視", "*": "Film & TV" },
  "Esports": { "zh-Hans": "电竞", "zh-Hant": "電競", "*": "Esports" },
  "Mystery & Deduction": { "zh-Hans": "推理", "zh-Hant": "推理", "*": "Mystery & Deduction" },
  "Interview": { "zh-Hans": "访谈", "zh-Hant": "訪談", "*": "Interview" },
  "Family & Kids": { "zh-Hans": "亲子", "zh-Hant": "親子", "*": "Family & Kids" },
  "Culture": { "zh-Hans": "文化", "zh-Hant": "文化", "*": "Culture" },
  "Interactive": { "zh-Hans": "互动", "zh-Hant": "互動", "*": "Interactive" },
  "Gala": { "zh-Hans": "晚会", "zh-Hant": "晚會", "*": "Gala" },
  "News & Info": { "zh-Hans": "资讯", "zh-Hant": "資訊", "*": "News & Info" },
  "Nature": { "zh-Hans": "自然", "zh-Hant": "自然", "*": "Nature" },
  "Society": { "zh-Hans": "社会", "zh-Hant": "社會", "*": "Society" },
  "Humanities": { "zh-Hans": "人文", "zh-Hant": "人文", "*": "Humanities" },
  "History": { "zh-Hans": "历史", "zh-Hant": "歷史", "*": "History" },
  "Science & Tech": { "zh-Hans": "科技", "zh-Hant": "科技", "*": "Science & Tech" },
  "Finance": { "zh-Hans": "财经", "zh-Hant": "財經", "*": "Finance" },
  "Exploration": { "zh-Hans": "探险", "zh-Hant": "探險", "*": "Exploration" },
  "True Crime": { "zh-Hans": "罪案", "zh-Hant": "罪案", "*": "True Crime" },
  "Travel": { "zh-Hans": "旅游", "zh-Hant": "旅遊", "*": "Travel" },
  "Chinese Animation": { "zh-Hans": "国漫榜", "zh-Hant": "國漫榜", "*": "Chinese Animation" },
  "Japanese Anime": { "zh-Hans": "日漫榜", "zh-Hant": "日漫榜", "*": "Japanese Anime" },
  "Romance Dramas": { "zh-Hans": "爱情剧榜", "zh-Hant": "愛情劇榜", "*": "Romance Dramas" },
  "Costume Dramas": { "zh-Hans": "古装剧榜", "zh-Hant": "古裝劇榜", "*": "Costume Dramas" },
  "Mystery Dramas": { "zh-Hans": "悬疑剧榜", "zh-Hant": "懸疑劇榜", "*": "Mystery Dramas" },
  "Urban Dramas": { "zh-Hans": "都市剧榜", "zh-Hant": "都市劇榜", "*": "Urban Dramas" },
  "Game Variety": { "zh-Hans": "游戏综艺榜", "zh-Hant": "遊戲綜藝榜", "*": "Game Variety" },
  "Relationship Variety": { "zh-Hans": "情感综艺榜", "zh-Hant": "情感綜藝榜", "*": "Relationship Variety" },
  "Mystery Variety": { "zh-Hans": "推理综艺榜", "zh-Hant": "推理綜藝榜", "*": "Mystery Variety" },
  "Nature & Wildlife": { "zh-Hans": "自然动物榜", "zh-Hant": "自然動物榜", "*": "Nature & Wildlife" },
  "Male-Oriented": { "zh-Hans": "男频榜", "zh-Hant": "男頻榜", "*": "Male-Oriented" },
  "Female-Oriented": { "zh-Hans": "女频榜", "zh-Hant": "女頻榜", "*": "Female-Oriented" },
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
  var n = _mydea.intValue(value);
  return n != null && n >= 1900 && n <= 2100 ? n : null;
}

function parseBracketNames(value) {
  var text = cleanText(value);
  if (!text) return [];
  if (text.charAt(0) === "[" && text.charAt(text.length - 1) === "]") {
    text = text.slice(1, -1).trim();
  }
  if (!text) return [];
  return text.split(/[\s,，/、]+/).map(function (s) {
    return s.trim();
  }).filter(function (s) {
    return Boolean(s);
  }).slice(0, 10);
}

// The corner label of a poster: the score of a movie, or the episodes of a show ("全30集").
function cornerLabel(markLabelJson) {
  var parsed = parseJSON(markLabelJson);
  if (!parsed || typeof parsed !== "object") return "";
  var slot = parsed["4"] && parsed["4"].info;
  return _mydea.text(slot && slot.text);
}

function extractScore(markLabelJson) {
  var text = cornerLabel(markLabelJson);
  if (!/^\d(?:\.\d)?$/.test(text)) return null;
  var num = _mydea.numberValue(text);
  return num != null && num > 0 && num <= 10 ? { text: text, value: num } : null;
}

function isSupportedMediaCode(code) {
  var s = String(code == null ? "" : code).trim();
  return s === "1" || s === "2" || s === "3" || s === "9" || s === "10" || s === "106";
}

function mediaTypeFromCode(code, fallback) {
  var s = String(code == null ? "" : code).trim();
  if (s === "1") return "movie";
  if (s === "2" || s === "3" || s === "9" || s === "10" || s === "106") return "tv";
  return fallback || "tv";
}

function coverLink(cid) {
  return "https://v.qq.com/x/cover/" + encodeURIComponent(cid) + ".html";
}

function scopedValue(raw, channelKey) {
  var text = _mydea.text(raw);
  if (!text) return "";
  var prefix = channelKey + ":";
  if (text.indexOf(prefix) === 0) return text.slice(prefix.length);
  return text.indexOf(":") >= 0 ? "" : text;
}

async function postJSON(url, body) {
  var response = await _mydea.http.post(url, body, { headers: DEFAULT_HEADERS });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Tencent Video request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid Tencent Video response");
  }
  if (typeof data.ret === "number" && data.ret !== 0) {
    throw new Error(_mydea.text(data.msg) || ("Tencent Video API error (" + data.ret + ")"));
  }
  return data.data || data;
}

async function getJSON(url, params) {
  var response = await _mydea.http.get(url, { headers: DEFAULT_HEADERS, params: params });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Tencent Video request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid Tencent Video response");
  }
  return data.data || data;
}

function extractMvlPrefix(pageContext) {
  if (!pageContext || typeof pageContext !== "object") return "";
  var keys = Object.keys(pageContext);
  for (var i = 0; i < keys.length; i++) {
    var m = /^(_ds_cli_[a-zA-Z0-9]+_)poster_offset$/.exec(keys[i]);
    if (m) return m[1];
  }
  return "";
}

function readMvlPosterCards(data) {
  var cards = (((data || {}).modules || {}).normal || {}).cards;
  if (!Array.isArray(cards)) return [];
  var out = [];
  cards.forEach(function (card) {
    var list = (((card || {}).children_list || {}).poster_card || {}).cards;
    if (Array.isArray(list)) {
      list.forEach(function (item) {
        if (item && typeof item === "object") out.push(item);
      });
    }
  });
  return out;
}

function mvlRequest(channelId, filterParams, pageContext) {
  return postJSON(MVL_URL, {
    page_context: pageContext,
    page_params: {
      page_type: "operation",
      page_id: "channel_list",
      channel_id: channelId,
      filter_params: filterParams,
      page: "0",
    },
    page_bypass_params: {
      params: {
        page_id: "channel_list",
        channel_id: channelId,
        page_type: "operation",
        filter_params: filterParams,
      },
      scene: "operation",
    },
  });
}

function normalizeMvlCard(card, fallbackMediaType) {
  var p = (card && card.params) || {};
  var cid = _mydea.text(p.cid || (card && card.id));
  var title = cleanText(p.title);
  if (!cid || !title) return null;
  var year = validYear(p.year || (p.publish_date ? String(p.publish_date).slice(0, 4) : ""));
  var score = extractScore(p.latest_mark_label);
  var poster = httpsUrl(p.new_pic_vt) || httpsUrl(p.new_pic_hz);
  var backdrop = httpsUrl(p.new_pic_hz);
  var cast = parseBracketNames(p.leading_actor || p.protagonist_name);
  var desc = cleanText(p.second_title || p.sub_title);
  return {
    id: cid,
    type: "tencent-video",
    title: title,
    mediaType: mediaTypeFromCode(p.type, fallbackMediaType),
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    area: cleanText(p.area_name || p.areaName || p.gen_area_name),
    genre: cleanText(p.main_genre),
    tagline: cleanText(p.timelong) || (score ? "" : cornerLabel(p.latest_mark_label)),
    poster: poster,
    backdrop: backdrop,
    description: desc,
    cast: cast,
    directors: [],
    popularity: null,
    tmdbId: null,
  };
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
  var suffix = /[·•\-—–:：\s]*(?:第[0-9一二三四五六七八九十百]+[季部辑]|Season\s*\d+|S\d{1,2}|年番\d*|特别版|周年纪念版|纪念版|精编版|加长版|导演剪辑版|未删减版|纯享版|先导片|重制版|3D版|修复版|重映版)$/i;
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
  var cidKey = TMDB_MATCH_CACHE_PREFIX + row.id;
  var titleKey = TMDB_MATCH_CACHE_PREFIX + "t:" + (allowCrossType ? "any" : kind) + ":" + normalizeForCompare(parsed.base) + ":" + (parsed.hasSeason ? "" : (row.year || ""));

  var cached = _mydea.text(_mydea.cache.get(cidKey)) || _mydea.text(_mydea.cache.get(titleKey));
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
  if (!found && row.originalTitle) {
    found = await searchTmdbOne(endpoint, row.originalTitle, row.year, parsed.hasSeason, kind, allowCrossType, memo);
  }

  if (found && found.id) {
    var val = found.id + "|" + found.kind;
    row.tmdbId = found.id;
    row.mediaType = found.kind;
    _mydea.cache.set(cidKey, val, 1209600);
    _mydea.cache.set(titleKey, val, 1209600);
  } else {
    _mydea.cache.set(cidKey, "-", 86400);
    _mydea.cache.set(titleKey, "-", 86400);
  }
}

function toMediaItem(row) {
  var ratings = _mydea.compactRatings([
    row.ratingText ? _mydea.rating("Tencent Video", row.ratingText) : null,
  ]);
  var item = {
    id: "tencent-video:" + row.id,
    sourceType: "tencent-video",
    title: row.title,
    mediaType: row.mediaType === "movie" ? "movie" : "tv",
    link: coverLink(row.id),
  };
  if (row.tmdbId != null) item.tmdbId = row.tmdbId;
  if (row.originalTitle) item.originalTitle = row.originalTitle;
  if (row.releaseDate) item.releaseDate = row.releaseDate;
  if (row.poster) item.poster = row.poster;
  if (row.backdrop) item.backdrop = row.backdrop;
  if (row.description) item.description = row.description;
  if (row.tagline && item.mediaType === "tv") item.tagline = row.tagline;
  if (row.genre) item.genreTitle = row.genre;
  if (row.ratingText) {
    item.rating = row.ratingText;
    item.ratingSource = "Tencent Video";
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

function buildCatalogFilterParams(channelKey, cfg, params) {
  var p = params || {};
  var parts = [];
  var sortKey = _mydea.text(p.sort) || "hot";
  var sortVal = cfg.sort[sortKey] || cfg.sort.hot;
  if (sortVal) parts.push("sort=" + encodeURIComponent(sortVal));

  var genreVal = scopedValue(p.genre, channelKey);
  if (genreVal) parts.push("itype=" + encodeURIComponent(genreVal));

  var areaVal = mapRegionParam(channelKey, p.area);
  if (areaVal) parts.push(cfg.areaParam + "=" + encodeURIComponent(areaVal));

  var yearVal = scopedValue(p.year, channelKey);
  if (yearVal) parts.push("iyear=" + encodeURIComponent(yearVal));

  var payKey = _mydea.text(p.pay);
  var payVal = payKey ? cfg.pay[payKey] : "";
  if (payVal) parts.push(cfg.payParam + "=" + encodeURIComponent(payVal));

  cfg.extras.forEach(function (name) {
    var val = _mydea.text(p[name]);
    if (!val) return;
    var apiKey = name === "anime_style" ? "item" : name;
    parts.push(apiKey + "=" + encodeURIComponent(val));
  });

  return parts.join("&");
}

export async function catalog(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "tv";
  var cfg = CATALOG_CHANNELS[channelKey] || CATALOG_CHANNELS.tv;
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(48, Math.max(1, _mydea.intValue(p.page_size) || 24));
  var offset = (page - 1) * size;
  var filterParams = buildCatalogFilterParams(channelKey, cfg, p);

  var prefix = _mydea.text(_mydea.cache.get(MVL_PREFIX_CACHE_KEY));
  var data;
  if (!prefix) {
    var probe = await mvlRequest(cfg.id, filterParams, { page_index: "0" });
    prefix = extractMvlPrefix(probe && probe.page_context);
    if (prefix) _mydea.cache.set(MVL_PREFIX_CACHE_KEY, prefix, 86400);
    if (offset === 0 && readMvlPosterCards(probe).length >= size) {
      data = probe;
    }
  }

  if (!data) {
    var ctx = { page_index: offset === 0 ? "0" : String(page - 1) };
    if (prefix) {
      ctx[prefix + "poster_offset"] = String(offset);
      ctx[prefix + "poster_size"] = String(size);
    } else if (offset > 0) {
      return [];
    }
    data = await mvlRequest(cfg.id, filterParams, ctx);
    var discovered = extractMvlPrefix(data && data.page_context);
    if (discovered && discovered !== prefix) {
      _mydea.cache.set(MVL_PREFIX_CACHE_KEY, discovered, 86400);
    }
  }

  var cards = readMvlPosterCards(data);
  var seen = {};
  var rows = [];
  for (var i = 0; i < cards.length && rows.length < size; i++) {
    var row = normalizeMvlCard(cards[i], cfg.mediaType);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, cfg.allowCrossType, context);
}

function normalizeVideoInfoItem(item, fallbackMediaType) {
  var doc = (item && item.doc) || {};
  if (doc.dataType !== 2) return null;
  var cid = _mydea.text(doc.id);
  var vi = (item && item.videoInfo) || {};
  if (vi.videoType != null && vi.videoType !== 0 && !isSupportedMediaCode(vi.videoType)) return null;
  var title = cleanText(vi.title);
  if (!cid || !title) return null;

  var year = validYear(vi.year);
  var score = extractScore(vi.imgTag);
  var poster = httpsUrl(vi.imgUrl);
  var genres = [];
  if (Array.isArray(vi.mainType)) genres = genres.concat(vi.mainType);
  if (Array.isArray(vi.minorType)) genres = genres.concat(vi.minorType);
  var genre = genres.map(cleanText).filter(Boolean).slice(0, 3).join(" / ");
  var directors = Array.isArray(vi.directors) ? vi.directors.map(cleanText).filter(Boolean).slice(0, 5) : [];
  var actors = Array.isArray(vi.actors) ? vi.actors.map(cleanText).filter(Boolean).slice(0, 10) : [];
  var coverDoc = vi.coverDoc || {};
  var desc = cleanText(vi.descrip || vi.secondTitle || vi.subTitle);
  var originalTitle = cleanText(coverDoc.englishName);
  var hotNum = _mydea.numberValue(doc.hotNum);

  return {
    id: cid,
    type: "tencent-video",
    title: title,
    originalTitle: originalTitle && originalTitle !== title ? originalTitle : "",
    mediaType: mediaTypeFromCode(vi.videoType, fallbackMediaType),
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    area: cleanText(vi.area),
    genre: genre,
    tagline: score ? "" : cornerLabel(vi.imgTag),
    poster: poster,
    backdrop: "",
    description: desc,
    cast: actors,
    directors: directors,
    popularity: hotNum,
    tmdbId: null,
  };
}

async function fetchHotSearchRanking(hotSearchId, page, size, context) {
  var data = await getJSON(HOT_SEARCH_URL, {
    ChannelID: hotSearchId,
    PageSize: size,
    PageNum: page - 1,
    SceneID: 2,
  });
  var results = Array.isArray(data && data.Results) ? data.Results : [];
  var bucket = null;
  for (var i = 0; i < results.length; i++) {
    if (String(results[i] && results[i].ChannelID) === String(hotSearchId)) {
      bucket = results[i];
      break;
    }
  }
  if (!bucket && results.length > 0) bucket = results[0];
  var list = (bucket && bucket.Result && Array.isArray(bucket.Result.ListInfo)) ? bucket.Result.ListInfo : [];
  var seen = {};
  var rows = [];
  for (var j = 0; j < list.length; j++) {
    var entry = list[j] || {};
    var cid = _mydea.text(entry.ID);
    var title = cleanText(entry.Query);
    if (!cid || !title || seen[cid]) continue;
    if (entry.VideoType != null && String(entry.VideoType) !== "" && !isSupportedMediaCode(entry.VideoType)) continue;
    seen[cid] = true;
    var hz = httpsUrl(entry.HzImgURL);
    rows.push({
      id: cid,
      type: "tencent-video",
      title: title,
      mediaType: mediaTypeFromCode(entry.VideoType, "tv"),
      year: null,
      releaseDate: "",
      rating: null,
      ratingText: "",
      area: "",
      genre: "",
      poster: hz,
      backdrop: hz,
      description: cleanText(entry.SecondTitle),
      cast: [],
      directors: [],
      popularity: _mydea.numberValue(entry.HotLevel),
      tmdbId: null,
    });
  }
  return enrichWithTmdb(rows, true, context);
}

async function resolveRankSubMap(rankMain) {
  var cacheKey = RANK_SUBS_CACHE_PREFIX + rankMain;
  var cached = parseJSON(_mydea.cache.get(cacheKey));
  if (cached && typeof cached === "object") return cached;

  var data = await postJSON(HOT_LIST_URL, {
    type: 3,
    hotPageNum: 0,
    hotPageSize: 1,
    sceneID: 1,
    version: "1.0.0",
    filterValue: "rankMain=" + rankMain,
  });
  var subs = ((((data || {}).hotRank || {}).filters || {}).secondLine || {}).filterValue;
  var map = {};
  if (Array.isArray(subs)) {
    subs.forEach(function (entry) {
      var name = _mydea.text(entry && entry.name);
      var val = _mydea.text(entry && entry.paramVal);
      if (name && val) map[name] = val;
    });
  }
  if (Object.keys(map).length > 0) {
    _mydea.cache.set(cacheKey, JSON.stringify(map), 21600);
  }
  return map;
}

export async function ranking(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "tv";
  var channelInfo = RANK_CHANNELS[channelKey] || RANK_CHANNELS.tv;
  var board = _mydea.text(p.board) || (channelKey === "all" ? "飙升榜" : "热播榜");
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(50, Math.max(1, _mydea.intValue(p.page_size) || 30));

  if (board === "热搜榜") {
    return fetchHotSearchRanking(channelInfo.hotSearchId, page, size, context);
  }

  var subMap = await resolveRankSubMap(channelInfo.main);
  var subId = subMap[board] || "";
  if (!subId && channelKey === "all") {
    subId = subMap["飙升榜"] || "";
  }
  var filterValue = "rankMain=" + channelInfo.main + (subId ? "&rankSub=" + subId : "");

  var data = await postJSON(HOT_LIST_URL, {
    type: 3,
    hotPageNum: page - 1,
    hotPageSize: size,
    sceneID: 1,
    version: "1.0.0",
    filterValue: filterValue,
  });
  var hr = (data && data.hotRank) || {};
  var items = Array.isArray(hr.itemList) ? hr.itemList : [];
  if (items.length > 0 && items.every(function (it) { return ((it && it.doc) || {}).dataType === 57; })) {
    return fetchHotSearchRanking(channelInfo.hotSearchId, page, size, context);
  }

  var fallbackType = channelKey === "movie" ? "movie" : "tv";
  var allowCrossType = channelKey === "all" || channelKey === "doco" || channelKey === "cartoon";
  var seen = {};
  var rows = [];
  for (var i = 0; i < items.length; i++) {
    var row = normalizeVideoInfoItem(items[i], fallbackType);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, allowCrossType, context);
}

export async function search(params, context) {
  var p = params || {};
  var keyword = _mydea.text(p.query);
  if (!keyword) return [];
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(30, Math.max(1, _mydea.intValue(p.page_size) || 20));

  var data = await postJSON(SEARCH_URL, {
    version: "25042201",
    clientType: 1,
    filterValue: "",
    uuid: "mydea-" + Date.now(),
    retry: 0,
    query: keyword,
    pagenum: page - 1,
    isPrefetch: page === 1,
    pagesize: size,
    queryFrom: 0,
    searchDatakey: "",
    transInfo: "",
    isNeedQc: true,
    preQid: "",
    adClientInfo: "",
    extraInfo: { isNewMarkLabel: "1", multi_terminal_pc: "1" },
  });

  var boxMap = {};
  var boxes = Array.isArray(data && data.areaBoxList) ? data.areaBoxList : [];
  boxes.forEach(function (box) {
    if (box && box.boxId && Array.isArray(box.itemList)) {
      boxMap[box.boxId] = box.itemList;
    }
  });

  var usedBoxes = {};
  var ordered = [];
  var normalItems = (data && data.normalList && Array.isArray(data.normalList.itemList)) ? data.normalList.itemList : [];
  normalItems.forEach(function (item) {
    var doc = (item && item.doc) || {};
    if (doc.dataType === 5000 && doc.id && boxMap[doc.id]) {
      usedBoxes[doc.id] = true;
      boxMap[doc.id].forEach(function (sub) { ordered.push(sub); });
    } else {
      ordered.push(item);
    }
  });
  boxes.forEach(function (box) {
    if (box && box.boxId && !usedBoxes[box.boxId] && Array.isArray(box.itemList)) {
      box.itemList.forEach(function (sub) { ordered.push(sub); });
    }
  });

  var seen = {};
  var rows = [];
  for (var i = 0; i < ordered.length && rows.length < size; i++) {
    var row = normalizeVideoInfoItem(ordered[i], "tv");
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, true, context);
}
