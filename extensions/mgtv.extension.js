export const schemaVersion = 1;

export const title = "Mango TV";

export const meta = {
  id: "mgtv",
  name: "Mango TV",
  description: "Browse Mango TV catalog, rankings, and search.",
  version: "1.0",
  url: "https://www.mgtv.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["mgtv.com", "hitv.com"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const CATALOG_URL = "https://pianku.api.mgtv.com/rider/list/pcweb/v3";
const SEARCH_URL = "https://mobileso.bz.mgtv.com/pc/search/v2";
const SEARCH_SIGN_SECRET = "xHAa3YZflWLogZUOzl";

const DEFAULT_HEADERS = {
  Accept: "application/json",
  Origin: "https://www.mgtv.com",
  Referer: "https://www.mgtv.com/",
};

const SEARCH_HEADERS = {
  Accept: "application/json",
  Origin: "https://so.mgtv.com",
  Referer: "https://so.mgtv.com/",
};

const TMDB_MATCH_CACHE_PREFIX = "mgtv_tmdb_match_v1:";

const CATALOG_CHANNELS = {
  movie: {
    id: "3",
    mediaType: "movie",
    allowCrossType: false,
    hasYear: true,
    pay: { free: "b1", vip: "b2", voucher: "b3", paid: "b4" },
    extras: ["movie_edition"],
  },
  tv: {
    id: "2",
    mediaType: "tv",
    allowCrossType: false,
    hasYear: true,
    pay: { free: "b1", vip: "b2" },
    extras: ["tv_feature"],
  },
  variety: {
    id: "1",
    mediaType: "tv",
    allowCrossType: false,
    hasYear: false,
    pay: { free: "b1", vip: "b2" },
    extras: [],
  },
  cartoon: {
    id: "50",
    mediaType: "tv",
    allowCrossType: true,
    hasYear: false,
    pay: {},
    extras: ["anime_edition"],
  },
  doco: {
    id: "51",
    mediaType: "tv",
    allowCrossType: true,
    hasYear: false,
    pay: {},
    extras: [],
  },
};

const SORT_CODE_MAP = {
  hot: "c2",
  new: "c1",
  score: "c3",
  classic: "c4",
};

const RANK_CHANNELS = {
  variety: { id: "1", mediaType: "tv", allowCrossType: false },
  tv: { id: "2", mediaType: "tv", allowCrossType: false },
  movie: { id: "3", mediaType: "movie", allowCrossType: false },
  cartoon: { id: "50", mediaType: "tv", allowCrossType: true },
  doco: { id: "51", mediaType: "tv", allowCrossType: true },
  child: { id: "10", mediaType: "tv", allowCrossType: true },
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
    ["Romance", "175"], ["Comedy", "176"], ["Youth", "39"], ["Fantasy", "3027"],
    ["Drama", "3028"], ["Chinese Animation", "3096"], ["Sci-Fi", "178"], ["Action", "177"],
    ["Inspirational", "34"], ["Historical", "46"], ["Costume", "35"], ["Family", "36"],
    ["War", "44"], ["Crime", "3097"], ["Mystery", "3029"], ["Classic", "3098"],
    ["Adventure", "3099"], ["Disaster", "3100"],
  ],
  tv: [
    ["Romance", "3094"], ["Urban", "3093"], ["Youth", "3003"], ["Fantasy", "3092"],
    ["Military", "3091"], ["Wuxia", "3090"], ["Costume", "148"], ["Sci-Fi", "3088"],
    ["Sports", "3087"], ["Legend", "3086"], ["Family", "3007"], ["Historical", "3085"],
    ["Xianxia", "3084"], ["Comedy", "3005"], ["Revolution", "3083"], ["Mystery", "3002"],
    ["Republican Era", "3153"], ["Realism", "3082"], ["Rural", "3010"],
    ["Political Intrigue", "3080"], ["Business", "3078"], ["Comeback", "3077"],
    ["Period", "3116"], ["Mythology", "3076"],
  ],
  variety: [
    ["Music", "8"], ["Mystery & Deduction", "3075"], ["Lifestyle", "9"], ["Relationships", "7"],
    ["Travel", "170"], ["Podcast", "3157"], ["Culture", "3143"], ["Food", "3011"],
    ["Language", "3152"], ["Family & Kids", "179"], ["Games", "3144"], ["Concert", "4"],
    ["Competition", "174"], ["Performance", "180"],
  ],
  cartoon: [
    ["Romance", "84"], ["Adventure", "87"], ["Magic", "64"], ["Youth", "63"],
    ["Comedy", "62"], ["Xuanhuan", "3150"], ["Wuxia", "195"], ["Sci-Fi", "90"],
    ["Classic", "71"], ["Tokusatsu", "66"], ["Mystery", "3112"],
  ],
  doco: [
    ["Culture", "98"], ["Inspirational", "99"], ["Historical", "100"], ["Lifestyle", "97"],
    ["Rural", "3147"], ["Career", "3148"], ["Youth", "3149"], ["Travel", "103"],
    ["Popular Science", "3146"], ["Military", "101"], ["Sports", "104"], ["Animals", "3026"],
  ],
});

const SUPPORTED_REGIONS = [
  "CN", "HK", "TW", "US", "GB", "FR", "DE", "TH", "JP", "KR",
];

const REGION_CODE_MAP = {
  movie: {
    CN: "27", HK: "3036",
    US: "3073", GB: "3073", FR: "3073", DE: "3073",
    _other: "other",
  },
  tv: {
    CN: "10", HK: "12", TW: "12", TH: "193",
  },
  cartoon: {
    CN: "52",
    US: "53", GB: "53", FR: "53", DE: "53",
    _other: "55",
  },
  variety: {},
  doco: {},
};

function mapRegionCode(channelKey, rawArea) {
  var code = _mydea.text(rawArea).toUpperCase();
  if (!code) return "";
  var table = REGION_CODE_MAP[channelKey];
  if (!table) return "";
  return table[code] || table._other || "";
}

const catalogYears = scopedOptions([
  ["All", ""],
  ["2026", "2026", ["movie", "tv"]],
  ["2025", "2025", ["movie", "tv"]],
  ["2024", "2024", ["movie", "tv"]],
  ["2023", "2023", ["movie", "tv"]],
  ["2022", "2022", ["movie", "tv"]],
  ["2021", "2021", ["movie", "tv"]],
  ["2020", "2020", ["movie", "tv"]],
  ["2019", "2019", ["movie", "tv"]],
  ["2018", "2018", ["movie", "tv"]],
  ["2017", "2017", ["movie", "tv"]],
  ["2016", "2016", ["movie", "tv"]],
  ["2015", "2015", ["movie", "tv"]],
  ["2014-2010", "2014t2010", ["movie", "tv"]],
  ["2009-2000", "2009t2000", ["movie", "tv"]],
  ["1990s", "1990s", ["movie", "tv"]],
  ["Earlier", "1989e", ["movie", "tv"]],
], "channel");

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "rating", title: "Rating", type: "number", description: "Mango TV score (0-10)" },
  { key: "genreTitle", title: "Genre", type: "text" },
];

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
    description: "Filter Mango TV by channel, genre, region, year, access, and sort order.",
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
        defaultValue: "variety",
        required: true,
        enumOptions: options([
          ["Variety Shows", "variety"],
          ["TV Shows", "tv"],
          ["Movies", "movie"],
          ["Animation", "cartoon"],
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
          ["Acclaimed Classics", "classic"],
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
          ["Free", "free", ["movie", "tv", "variety"]],
          ["VIP", "vip", ["movie", "tv", "variety"]],
          ["VIP Voucher", "voucher", ["movie"]],
          ["Paid", "paid", ["movie"]],
        ], "channel"),
      },
      {
        name: "movie_edition",
        title: "Feature",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Theatrical", "182"], ["Exclusive Cinema", "183"],
        ]),
      },
      {
        name: "tv_feature",
        title: "Status",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["tv"] },
        enumOptions: options([
          ["All", ""], ["Completed", "0"],
        ]),
      },
      {
        name: "anime_edition",
        title: "Format",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["cartoon"] },
        enumOptions: options([
          ["All", ""], ["TV Series", "57"], ["Theatrical Film", "165"],
          ["Live Action", "167"], ["Other", "58"],
        ]),
      },
    ].concat(pagingParams(12)),
    variables: [
      { name: "_channel", title: "Channel", param: "channel" },
    ],
    defaultTitle: "Mango TV · $_channel",
  },
  {
    function: "ranking",
    title: "Rankings",
    description: "Browse Mango TV channel charts including Hot Play, Top Rated, New Releases, Free, and genre charts.",
    icon: "flame",
    resultType: "mixed",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "channel",
        title: "Channel",
        icon: "square.grid.2x2",
        type: "enumeration",
        defaultValue: "variety",
        required: true,
        enumOptions: options([
          ["Variety Shows", "variety"],
          ["TV Shows", "tv"],
          ["Movies", "movie"],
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
        defaultValue: "hot",
        required: true,
        enumOptions: scopedOptions([
          ["Hot Play", "hot", ["variety", "tv", "movie", "cartoon", "doco", "child"]],
          ["Newest", "new", ["variety", "tv", "movie", "cartoon", "doco", "child"]],
          ["Top Rated", "score", ["variety", "tv", "movie", "cartoon", "doco"]],
          ["Acclaimed Classics", "classic", ["variety", "tv", "movie", "cartoon", "doco"]],
          ["Free", "free", ["variety", "tv", "movie"]],
          ["Theatrical", "theatrical", ["movie"]],
          ["Exclusive Cinema", "exclusive", ["movie"]],
          ["Completed", "completed", ["tv"]],
          ["Music", "kind:8", ["variety"]],
          ["Mystery & Deduction", "kind:3075", ["variety"]],
          ["Lifestyle", "kind:9", ["variety"]],
          ["Relationships", "kind:7", ["variety"]],
          ["Travel", "kind:170", ["variety"]],
          ["Romance", "kind:3094", ["tv"]],
          ["Urban", "kind:3093", ["tv"]],
          ["Costume", "kind:148", ["tv"]],
          ["Mystery", "kind:3002", ["tv"]],
          ["Action", "kind:177", ["movie"]],
          ["Comedy", "kind:176", ["movie"]],
          ["Sci-Fi", "kind:178", ["movie"]],
          ["Xuanhuan", "kind:3150", ["cartoon"]],
          ["Adventure", "kind:87", ["cartoon"]],
          ["Culture", "kind:98", ["doco"]],
          ["Historical", "kind:100", ["doco"]],
        ], "channel"),
      },
    ].concat(pagingParams(24)),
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
  "Mango TV": { "zh-Hans": "芒果TV", "zh-Hant": "芒果TV", "*": "Mango TV" },
  "Browse Mango TV catalog, rankings, and search.": {
    "zh-Hans": "浏览芒果TV片库筛选、频道榜单与全站搜索。",
    "zh-Hant": "瀏覽芒果TV片庫篩選、頻道榜單與全站搜尋。",
    "*": "Browse Mango TV catalog, rankings, and search.",
  },
  "Filter Mango TV by channel, genre, region, year, access, and sort order.": {
    "zh-Hans": "按频道、类型、地区、年份、资费与排序筛选芒果TV片库。",
    "zh-Hant": "按頻道、類型、地區、年份、資費與排序篩選芒果TV片庫。",
    "*": "Filter Mango TV by channel, genre, region, year, access, and sort order.",
  },
  "Browse Mango TV channel charts including Hot Play, Top Rated, New Releases, Free, and genre charts.": {
    "zh-Hans": "浏览芒果TV各频道热播榜、高分榜、上新榜、免费榜及题材榜单。",
    "zh-Hant": "瀏覽芒果TV各頻道熱播榜、高分榜、上新榜、免費榜及題材榜單。",
    "*": "Browse Mango TV channel charts including Hot Play, Top Rated, New Releases, Free, and genre charts.",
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
  "Feature": { "zh-Hans": "特色", "zh-Hant": "特色", "*": "Feature" },
  "Status": { "zh-Hans": "状态", "zh-Hant": "狀態", "*": "Status" },
  "Format": { "zh-Hans": "版本", "zh-Hant": "版本", "*": "Format" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "Title": { "zh-Hans": "标题", "zh-Hant": "標題", "*": "Title" },
  "Rating": { "zh-Hans": "评分", "zh-Hant": "評分", "*": "Rating" },
  "Mango TV score (0-10)": { "zh-Hans": "芒果TV评分（0-10）", "zh-Hant": "芒果TV評分（0-10）", "*": "Mango TV score (0-10)" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Variety Shows": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety Shows" },
  "TV Shows": { "zh-Hans": "电视剧", "zh-Hant": "電視劇", "*": "TV Shows" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "Animation": { "zh-Hans": "动漫", "zh-Hant": "動漫", "*": "Animation" },
  "Documentaries": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentaries" },
  "Kids": { "zh-Hans": "少儿", "zh-Hant": "少兒", "*": "Kids" },
  "Most Popular": { "zh-Hans": "最热", "zh-Hant": "最熱", "*": "Most Popular" },
  "Newest": { "zh-Hans": "最新", "zh-Hant": "最新", "*": "Newest" },
  "Top Rated": { "zh-Hans": "高分好评", "zh-Hant": "高分好評", "*": "Top Rated" },
  "Acclaimed Classics": { "zh-Hans": "口碑经典", "zh-Hant": "口碑經典", "*": "Acclaimed Classics" },
  "Hot Play": { "zh-Hans": "热播榜", "zh-Hant": "熱播榜", "*": "Hot Play" },
  "Free": { "zh-Hans": "免费", "zh-Hant": "免費", "*": "Free" },
  "VIP": { "zh-Hans": "会员", "zh-Hant": "會員", "*": "VIP" },
  "VIP Voucher": { "zh-Hans": "VIP用券", "zh-Hant": "VIP用券", "*": "VIP Voucher" },
  "Paid": { "zh-Hans": "付费点播", "zh-Hant": "付費點播", "*": "Paid" },
  "Earlier": { "zh-Hans": "更早", "zh-Hant": "更早", "*": "Earlier" },
  "Other": { "zh-Hans": "其他", "zh-Hant": "其他", "*": "Other" },
  "Completed": { "zh-Hans": "已完结", "zh-Hant": "已完結", "*": "Completed" },
  "Theatrical": { "zh-Hans": "院线大片", "zh-Hant": "院線大片", "*": "Theatrical" },
  "Exclusive Cinema": { "zh-Hans": "独播影院", "zh-Hant": "獨播影院", "*": "Exclusive Cinema" },
  "TV Series": { "zh-Hans": "TV版", "zh-Hant": "TV版", "*": "TV Series" },
  "Theatrical Film": { "zh-Hans": "剧场版", "zh-Hant": "劇場版", "*": "Theatrical Film" },
  "Live Action": { "zh-Hans": "真人版", "zh-Hant": "真人版", "*": "Live Action" },
  "Romance": { "zh-Hans": "爱情", "zh-Hant": "愛情", "*": "Romance" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Youth": { "zh-Hans": "青春", "zh-Hant": "青春", "*": "Youth" },
  "Fantasy": { "zh-Hans": "奇幻", "zh-Hant": "奇幻", "*": "Fantasy" },
  "Drama": { "zh-Hans": "剧情", "zh-Hant": "劇情", "*": "Drama" },
  "Chinese Animation": { "zh-Hans": "国漫", "zh-Hant": "國漫", "*": "Chinese Animation" },
  "Sci-Fi": { "zh-Hans": "科幻", "zh-Hant": "科幻", "*": "Sci-Fi" },
  "Action": { "zh-Hans": "动作", "zh-Hant": "動作", "*": "Action" },
  "Inspirational": { "zh-Hans": "励志", "zh-Hant": "勵志", "*": "Inspirational" },
  "Historical": { "zh-Hans": "历史", "zh-Hant": "歷史", "*": "Historical" },
  "Costume": { "zh-Hans": "古装", "zh-Hant": "古裝", "*": "Costume" },
  "Family": { "zh-Hans": "家庭", "zh-Hant": "家庭", "*": "Family" },
  "War": { "zh-Hans": "战争", "zh-Hant": "戰爭", "*": "War" },
  "Crime": { "zh-Hans": "犯罪", "zh-Hant": "犯罪", "*": "Crime" },
  "Mystery": { "zh-Hans": "悬疑", "zh-Hant": "懸疑", "*": "Mystery" },
  "Classic": { "zh-Hans": "经典", "zh-Hant": "經典", "*": "Classic" },
  "Adventure": { "zh-Hans": "冒险", "zh-Hant": "冒險", "*": "Adventure" },
  "Disaster": { "zh-Hans": "灾难", "zh-Hant": "災難", "*": "Disaster" },
  "Urban": { "zh-Hans": "都市", "zh-Hant": "都市", "*": "Urban" },
  "Military": { "zh-Hans": "军旅", "zh-Hant": "軍旅", "*": "Military" },
  "Wuxia": { "zh-Hans": "武侠", "zh-Hant": "武俠", "*": "Wuxia" },
  "Sports": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Sports" },
  "Legend": { "zh-Hans": "传奇", "zh-Hant": "傳奇", "*": "Legend" },
  "Xianxia": { "zh-Hans": "仙侠", "zh-Hant": "仙俠", "*": "Xianxia" },
  "Revolution": { "zh-Hans": "革命", "zh-Hant": "革命", "*": "Revolution" },
  "Republican Era": { "zh-Hans": "民国", "zh-Hant": "民國", "*": "Republican Era" },
  "Realism": { "zh-Hans": "现实", "zh-Hant": "現實", "*": "Realism" },
  "Rural": { "zh-Hans": "乡村", "zh-Hant": "鄉村", "*": "Rural" },
  "Political Intrigue": { "zh-Hans": "权谋", "zh-Hant": "權謀", "*": "Political Intrigue" },
  "Business": { "zh-Hans": "商战", "zh-Hant": "商戰", "*": "Business" },
  "Comeback": { "zh-Hans": "逆袭", "zh-Hant": "逆襲", "*": "Comeback" },
  "Period": { "zh-Hans": "年代剧", "zh-Hant": "年代劇", "*": "Period" },
  "Mythology": { "zh-Hans": "神话", "zh-Hant": "神話", "*": "Mythology" },
  "Music": { "zh-Hans": "音乐", "zh-Hant": "音樂", "*": "Music" },
  "Mystery & Deduction": { "zh-Hans": "推理", "zh-Hant": "推理", "*": "Mystery & Deduction" },
  "Lifestyle": { "zh-Hans": "生活", "zh-Hant": "生活", "*": "Lifestyle" },
  "Relationships": { "zh-Hans": "情感", "zh-Hant": "情感", "*": "Relationships" },
  "Travel": { "zh-Hans": "旅游", "zh-Hant": "旅遊", "*": "Travel" },
  "Podcast": { "zh-Hans": "播客", "zh-Hant": "播客", "*": "Podcast" },
  "Culture": { "zh-Hans": "文化", "zh-Hant": "文化", "*": "Culture" },
  "Food": { "zh-Hans": "美食", "zh-Hant": "美食", "*": "Food" },
  "Language": { "zh-Hans": "语言", "zh-Hant": "語言", "*": "Language" },
  "Family & Kids": { "zh-Hans": "亲子", "zh-Hant": "親子", "*": "Family & Kids" },
  "Games": { "zh-Hans": "游戏", "zh-Hant": "遊戲", "*": "Games" },
  "Concert": { "zh-Hans": "演唱会", "zh-Hant": "演唱會", "*": "Concert" },
  "Competition": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Competition" },
  "Performance": { "zh-Hans": "表演", "zh-Hant": "表演", "*": "Performance" },
  "Magic": { "zh-Hans": "魔法", "zh-Hant": "魔法", "*": "Magic" },
  "Xuanhuan": { "zh-Hans": "玄幻", "zh-Hant": "玄幻", "*": "Xuanhuan" },
  "Tokusatsu": { "zh-Hans": "特摄", "zh-Hant": "特攝", "*": "Tokusatsu" },
  "Career": { "zh-Hans": "职业", "zh-Hant": "職業", "*": "Career" },
  "Popular Science": { "zh-Hans": "科普", "zh-Hant": "科普", "*": "Popular Science" },
  "Animals": { "zh-Hans": "动物", "zh-Hant": "動物", "*": "Animals" },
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

function scopedValue(raw, channelKey) {
  var text = _mydea.text(raw);
  if (!text) return "";
  var prefix = channelKey + ":";
  if (text.indexOf(prefix) === 0) return text.slice(prefix.length);
  return text.indexOf(":") >= 0 ? "" : text;
}

function mediaTypeFromFstlvl(id, fallback) {
  var s = String(id == null ? "" : id).trim();
  if (s === "3") return "movie";
  if (s === "1" || s === "2" || s === "10" || s === "50" || s === "51") return "tv";
  return fallback || "tv";
}

function mediaTypeFromLabel(label, fallback) {
  var s = cleanText(label);
  if (!s) return fallback || "tv";
  if (s.indexOf("电影") >= 0) return "movie";
  if (s.indexOf("电视剧") >= 0 || s.indexOf("综艺") >= 0 || s.indexOf("动漫") >= 0 ||
      s.indexOf("纪录片") >= 0 || s.indexOf("少儿") >= 0) return "tv";
  return fallback || "tv";
}

function clipLink(clipId, rawUrl) {
  var existing = httpsUrl(rawUrl);
  if (existing) return existing;
  return clipId ? ("https://www.mgtv.com/h/" + encodeURIComponent(clipId) + ".html") : "https://www.mgtv.com/";
}

function extractClipIdFromUrl(url) {
  var raw = _mydea.text(url);
  if (!raw) return "";
  var m = /\/b\/(\d+)\//.exec(raw) || /\/h\/(\d+)\.html/.exec(raw);
  return m ? m[1] : "";
}

function splitPeople(value) {
  var text = cleanText(value);
  if (!text || text === "未知") return [];
  return text.split(/[\s,，/、]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10);
}

function md5Hex(input) {
  function utf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 128) {
        out.push(c);
      } else if (c < 2048) {
        out.push((c >> 6) | 192, (c & 63) | 128);
      } else if ((c & 0xfc00) === 0xd800 && i + 1 < str.length && (str.charCodeAt(i + 1) & 0xfc00) === 0xdc00) {
        c = 0x10000 + ((c & 0x3ff) << 10) + (str.charCodeAt(++i) & 0x3ff);
        out.push((c >> 18) | 240, ((c >> 12) & 63) | 128, ((c >> 6) & 63) | 128, (c & 63) | 128);
      } else {
        out.push((c >> 12) | 224, ((c >> 6) & 63) | 128, (c & 63) | 128);
      }
    }
    return out;
  }
  function add(x, y) { return (x + y) | 0; }
  function rol(num, cnt) { return (num << cnt) | (num >>> (32 - cnt)); }
  function cmn(q, a, b, x, s, t) { return add(rol(add(add(a, q), add(x, t)), s), b); }
  function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
  function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
  function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
  function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }

  var bytes = utf8Bytes(String(input));
  var bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (var b = 0; b < 4; b++) bytes.push((bitLen >>> (b * 8)) & 0xff);
  var hi = Math.floor(bitLen / 4294967296);
  for (var h = 0; h < 4; h++) bytes.push((hi >>> (h * 8)) & 0xff);

  var a = 1732584193, bv = -271733879, c = -1732584194, d = 271733878;
  var x = new Array(16);
  for (var i = 0; i < bytes.length; i += 64) {
    for (var j = 0; j < 16; j++) {
      var o = i + j * 4;
      x[j] = bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24);
    }
    var oa = a, ob = bv, oc = c, od = d;
    a = ff(a, bv, c, d, x[0], 7, -680876936); d = ff(d, a, bv, c, x[1], 12, -389564586);
    c = ff(c, d, a, bv, x[2], 17, 606105819); bv = ff(bv, c, d, a, x[3], 22, -1044525330);
    a = ff(a, bv, c, d, x[4], 7, -176418897); d = ff(d, a, bv, c, x[5], 12, 1200080426);
    c = ff(c, d, a, bv, x[6], 17, -1473231341); bv = ff(bv, c, d, a, x[7], 22, -45705983);
    a = ff(a, bv, c, d, x[8], 7, 1770035416); d = ff(d, a, bv, c, x[9], 12, -1958414417);
    c = ff(c, d, a, bv, x[10], 17, -42063); bv = ff(bv, c, d, a, x[11], 22, -1990404162);
    a = ff(a, bv, c, d, x[12], 7, 1804603682); d = ff(d, a, bv, c, x[13], 12, -40341101);
    c = ff(c, d, a, bv, x[14], 17, -1502002290); bv = ff(bv, c, d, a, x[15], 22, 1236535329);

    a = gg(a, bv, c, d, x[1], 5, -165796510); d = gg(d, a, bv, c, x[6], 9, -1069501632);
    c = gg(c, d, a, bv, x[11], 14, 643717713); bv = gg(bv, c, d, a, x[0], 20, -373897302);
    a = gg(a, bv, c, d, x[5], 5, -701558691); d = gg(d, a, bv, c, x[10], 9, 38016083);
    c = gg(c, d, a, bv, x[15], 14, -660478335); bv = gg(bv, c, d, a, x[4], 20, -405537848);
    a = gg(a, bv, c, d, x[9], 5, 568446438); d = gg(d, a, bv, c, x[14], 9, -1019803690);
    c = gg(c, d, a, bv, x[3], 14, -187363961); bv = gg(bv, c, d, a, x[8], 20, 1163531501);
    a = gg(a, bv, c, d, x[13], 5, -1444681467); d = gg(d, a, bv, c, x[2], 9, -51403784);
    c = gg(c, d, a, bv, x[7], 14, 1735328473); bv = gg(bv, c, d, a, x[12], 20, -1926607734);

    a = hh(a, bv, c, d, x[5], 4, -378558); d = hh(d, a, bv, c, x[8], 11, -2022574463);
    c = hh(c, d, a, bv, x[11], 16, 1839030562); bv = hh(bv, c, d, a, x[14], 23, -35309556);
    a = hh(a, bv, c, d, x[1], 4, -1530992060); d = hh(d, a, bv, c, x[4], 11, 1272893353);
    c = hh(c, d, a, bv, x[7], 16, -155497632); bv = hh(bv, c, d, a, x[10], 23, -1094730640);
    a = hh(a, bv, c, d, x[13], 4, 681279174); d = hh(d, a, bv, c, x[0], 11, -358537222);
    c = hh(c, d, a, bv, x[3], 16, -722521979); bv = hh(bv, c, d, a, x[6], 23, 76029189);
    a = hh(a, bv, c, d, x[9], 4, -640364487); d = hh(d, a, bv, c, x[12], 11, -421815835);
    c = hh(c, d, a, bv, x[15], 16, 530742520); bv = hh(bv, c, d, a, x[2], 23, -995338651);

    a = ii(a, bv, c, d, x[0], 6, -198630844); d = ii(d, a, bv, c, x[7], 10, 1126891415);
    c = ii(c, d, a, bv, x[14], 15, -1416354905); bv = ii(bv, c, d, a, x[5], 21, -57434055);
    a = ii(a, bv, c, d, x[12], 6, 1700485571); d = ii(d, a, bv, c, x[3], 10, -1894986606);
    c = ii(c, d, a, bv, x[10], 15, -1051523); bv = ii(bv, c, d, a, x[1], 21, -2054922799);
    a = ii(a, bv, c, d, x[8], 6, 1873313359); d = ii(d, a, bv, c, x[15], 10, -30611744);
    c = ii(c, d, a, bv, x[6], 15, -1560198380); bv = ii(bv, c, d, a, x[13], 21, 1309151649);
    a = ii(a, bv, c, d, x[4], 6, -145523070); d = ii(d, a, bv, c, x[11], 10, -1120210379);
    c = ii(c, d, a, bv, x[2], 15, 718787259); bv = ii(bv, c, d, a, x[9], 21, -343485551);

    a = add(a, oa); bv = add(bv, ob); c = add(c, oc); d = add(d, od);
  }
  var hex = "0123456789abcdef";
  var out = "";
  var state = [a, bv, c, d];
  for (var s = 0; s < 4; s++) {
    for (var k = 0; k < 4; k++) {
      var v = (state[s] >>> (k * 8)) & 0xff;
      out += hex.charAt((v >>> 4) & 0xf) + hex.charAt(v & 0xf);
    }
  }
  return out;
}

function randomHex(len) {
  var hex = "0123456789abcdef";
  var out = "";
  for (var i = 0; i < len; i++) {
    out += hex.charAt(Math.floor(Math.random() * 16));
  }
  return out;
}

function makeUuid() {
  return randomHex(8) + "-" + randomHex(4) + "-4" + randomHex(3) + "-a" + randomHex(3) + "-" + randomHex(12);
}

function signSearchParams(params) {
  var filtered = {};
  var keys = Object.keys(params).filter(function (k) {
    var v = params[k];
    if (v == null) return false;
    if (typeof v === "string" && !v.trim()) return false;
    filtered[k] = String(v);
    return true;
  });
  keys.sort(function (a, b) {
    return a.localeCompare(b);
  });
  var encoded = keys.map(function (k) {
    return encodeURI(k) + "=" + encodeURI(filtered[k]);
  }).join("&");
  filtered.signature = md5Hex(SEARCH_SIGN_SECRET + encoded + SEARCH_SIGN_SECRET);
  return filtered;
}

async function getJSON(url, params, headers) {
  var response = await _mydea.http.get(url, { headers: headers || DEFAULT_HEADERS, params: params });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Mango TV request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid Mango TV response");
  }
  if (typeof data.code === "number" && data.code !== 200 && data.code !== 0) {
    throw new Error(_mydea.text(data.msg) || ("Mango TV API error (" + data.code + ")"));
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
  var suffix = /[·•\-—–:：\s]*(?:第[0-9一二三四五六七八九十百]+[季部辑]|Season\s*\d+|S\d{1,2}|年番\d*|特别版|周年纪念版|纪念版|精编版|加长版|导演剪辑版|未删减版|纯享版|舞台纯享版|先导片|重制版|3D版|修复版|重映版)$/i;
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
    row.ratingText ? _mydea.rating("Mango TV", row.ratingText) : null,
  ]);
  var item = {
    id: "mgtv:" + row.id,
    sourceType: "mgtv",
    title: row.title,
    mediaType: row.mediaType === "movie" ? "movie" : "tv",
    link: row.link || "https://www.mgtv.com/",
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
    item.ratingSource = "Mango TV";
  }
  if (ratings.length > 0) item.ratings = ratings;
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

function normalizeHitDoc(doc, fallbackMediaType) {
  if (!doc || typeof doc !== "object") return null;
  var clipId = _mydea.text(doc.clipId);
  var name = cleanText(doc.title);
  if (!clipId || !name) return null;

  var year = validYear(doc.year);
  var score = validScore(doc.score);
  var poster = httpsUrl(doc.img) || httpsUrl(doc.imgV);
  var backdrop = httpsUrl(doc.imgUrlH);
  var genre = Array.isArray(doc.kind)
    ? doc.kind.map(cleanText).filter(Boolean).slice(0, 3).join(" / ")
    : cleanText(doc.kind);
  var cast = splitPeople(doc.subtitle);
  var desc = cleanText(doc.story || doc.updateInfo);

  return {
    id: clipId,
    title: name,
    mediaType: mediaTypeFromFstlvl(doc.fstlvlId, fallbackMediaType),
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: genre,
    tagline: cleanText(doc.updateInfo),
    poster: poster,
    backdrop: backdrop,
    description: desc,
    cast: cast,
    directors: [],
    link: clipLink(clipId, doc.playUrl),
    tmdbId: null,
  };
}

async function fetchCatalogList(queryParams, fallbackMediaType, allowCrossType, size, context) {
  var data = await getJSON(CATALOG_URL, queryParams, DEFAULT_HEADERS);
  var docs = Array.isArray(data && data.hitDocs) ? data.hitDocs : [];
  var seen = {};
  var rows = [];
  for (var i = 0; i < docs.length && rows.length < size; i++) {
    var row = normalizeHitDoc(docs[i], fallbackMediaType);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, allowCrossType, context);
}

const EXTRA_API_KEY = {
  movie_edition: "edition",
  tv_feature: "feature",
  anime_edition: "edition",
};

export async function catalog(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "variety";
  var cfg = CATALOG_CHANNELS[channelKey] || CATALOG_CHANNELS.variety;
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(48, Math.max(1, _mydea.intValue(p.page_size) || 12));

  var sortKey = _mydea.text(p.sort) || "hot";
  var queryParams = {
    allowedRC: "1",
    platform: "pcweb",
    channelId: cfg.id,
    pn: String(page),
    pc: String(size),
    hudong: "1",
    _support: "10000000",
    sort: SORT_CODE_MAP[sortKey] || "c2",
  };

  var genreVal = scopedValue(p.genre, channelKey);
  if (genreVal) queryParams.kind = genreVal;

  var areaVal = mapRegionCode(channelKey, p.area);
  if (areaVal) queryParams.area = areaVal;

  if (cfg.hasYear) {
    var yearVal = _mydea.text(p.year);
    if (yearVal) queryParams.year = yearVal;
  }

  var payKey = _mydea.text(p.pay);
  var payVal = payKey ? cfg.pay[payKey] : "";
  if (payVal) queryParams.chargeInfo = payVal;

  cfg.extras.forEach(function (name) {
    var val = _mydea.text(p[name]);
    if (!val) return;
    var apiKey = EXTRA_API_KEY[name] || name;
    queryParams[apiKey] = val;
  });

  return fetchCatalogList(queryParams, cfg.mediaType, cfg.allowCrossType, size, context);
}

export async function ranking(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "variety";
  var cfg = RANK_CHANNELS[channelKey] || RANK_CHANNELS.variety;
  var board = _mydea.text(p.board) || "hot";
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(48, Math.max(1, _mydea.intValue(p.page_size) || 24));

  var queryParams = {
    allowedRC: "1",
    platform: "pcweb",
    channelId: cfg.id,
    pn: String(page),
    pc: String(size),
    hudong: "1",
    _support: "10000000",
    sort: "c2",
  };

  if (board.indexOf("kind:") === 0) {
    queryParams.kind = board.slice(5);
  } else if (board === "new") {
    queryParams.sort = "c1";
  } else if (board === "score") {
    queryParams.sort = "c3";
  } else if (board === "classic") {
    queryParams.sort = "c4";
  } else if (board === "free") {
    queryParams.chargeInfo = "b1";
  } else if (board === "theatrical") {
    queryParams.edition = "182";
  } else if (board === "exclusive") {
    queryParams.edition = "183";
  } else if (board === "completed") {
    queryParams.feature = "0";
  }

  return fetchCatalogList(queryParams, cfg.mediaType, cfg.allowCrossType, size, context);
}

function extractFirstSourceUrl(entry) {
  var sources = Array.isArray(entry && entry.sourceList) ? entry.sourceList : [];
  for (var i = 0; i < sources.length; i++) {
    var src = sources[i];
    if (src && (src.url || src.playUrl)) return src.url || src.playUrl;
    var vlist = Array.isArray(src && src.videoList) ? src.videoList : [];
    if (vlist[0] && vlist[0].url) return vlist[0].url;
  }
  var tabs = Array.isArray(entry && entry.tablist) ? entry.tablist : [];
  for (var j = 0; j < tabs.length; j++) {
    var list = Array.isArray(tabs[j] && tabs[j].data) ? tabs[j].data : [];
    if (list[0] && list[0].url) return list[0].url;
  }
  return "";
}

function normalizeSearchEntry(content) {
  if (!content || typeof content !== "object") return null;
  var ctype = _mydea.text(content.type);
  if (ctype !== "program" && ctype !== "serial" && ctype !== "movie" && ctype !== "preview" && ctype !== "doc") {
    return null;
  }
  var raw = content.data;
  if (!raw || typeof raw !== "object") return null;
  var entry = raw;
  if (ctype === "program" && Array.isArray(raw.yearList) && raw.yearList.length > 0) {
    entry = raw.yearList[0];
  }

  var name = cleanText(entry.hitTitle || entry.title || content.title);
  if (!name) return null;

  var rawUrl = extractFirstSourceUrl(entry) || _mydea.text(entry.url || entry.playUrl);
  var clipId = extractClipIdFromUrl(rawUrl) || _mydea.text(entry.clipId || raw.clipId);
  if (!clipId) {
    var rpt = _mydea.text(entry.rpt || raw.rpt);
    var m = /(?:^|&)id=([a-zA-Z0-9]+)/.exec(rpt);
    if (m) clipId = m[1];
  }
  if (!clipId) return null;

  var typeLabel = "";
  var directors = [];
  var cast = [];
  var descList = Array.isArray(entry.desc) ? entry.desc : [];
  for (var i = 0; i < descList.length; i++) {
    var d = descList[i] || {};
    var label = cleanText(d.label);
    var text = cleanText(d.text);
    if (!text) continue;
    if (label === "类型") {
      typeLabel = text;
    } else if (label === "导演") {
      directors = splitPeople(text).slice(0, 5);
    } else if (label === "主演" || label === "嘉宾") {
      cast = splitPeople(text);
    }
  }

  var mediaType = ctype === "movie" ? "movie" : mediaTypeFromLabel(typeLabel, "tv");
  var year = validYear(entry.playTime || entry.year || name);
  var score = validScore(entry.score);
  var poster = httpsUrl(entry.pic || entry.img);
  var desc = cleanText(entry.story || entry.brief);

  return {
    id: clipId,
    title: name,
    mediaType: mediaType,
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: typeLabel,
    poster: poster,
    backdrop: "",
    description: desc,
    cast: cast,
    directors: directors,
    link: clipLink(clipId, rawUrl),
    tmdbId: null,
  };
}

export async function search(params, context) {
  var p = params || {};
  var keyword = _mydea.text(p.query);
  if (!keyword) return [];
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(30, Math.max(1, _mydea.intValue(p.page_size) || 20));

  var signed = signSearchParams({
    src: "mgtv",
    did: makeUuid(),
    timestamp: new Date().toISOString().replace(/\.\d{3}Z/, "Z"),
    signVersion: "1",
    signNonce: randomHex(32),
    q: keyword,
    pn: String(page),
    pc: String(size),
    ty: "0",
    du: "0",
    pt: "0",
    corr: "1",
    abroad: "0",
    allowedRC: "1",
    _support: "10000000",
  });

  var data = await getJSON(SEARCH_URL, signed, SEARCH_HEADERS);
  var contents = Array.isArray(data && data.contents) ? data.contents : [];
  var seen = {};
  var rows = [];
  for (var i = 0; i < contents.length && rows.length < size; i++) {
    var row = normalizeSearchEntry(contents[i]);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, true, context);
}
