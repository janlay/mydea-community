export const schemaVersion = 1;

export const title = "Migu Video";

export const meta = {
  id: "migu-video",
  name: "Migu Video",
  description: "Browse Migu Video catalog, rankings, and search.",
  version: "1.0",
  url: "https://www.miguvideo.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["miguvideo.com", "migu.cn", "cmvideo.cn"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const CATEGORY_URL = "https://jadeite.migu.cn/search/v3/category";
const SEARCH_URL = "https://jadeite.migu.cn/search/v3/open-search";
const PACK_ID_URL = "https://webapi.miguvideo.com/gateway/common/v1/settings/SEARCH_PACK_ID";
const OVERALL_CHART_URL = "https://webapi.miguvideo.com/gateway/program/staticcache/v3/cont/chart-info/8ec7f279d44f4193b666ebb7f501d916/1";
const DISPLAY_BASE = "https://display-sc.miguvideo.com/display/v3/static/827409d6832f4c67acbbe46417ac9a52/";

const DEFAULT_SEARCH_PACK_ID = "1002581,1002601,1003861,1003862,1003863,1003864,1003865,1003866,1004041,1004121,1004261,1004262,1004281,1004321,1004322,1004421,1004422,1002781,1004301,1004641,1004761,1005061,1005261,1005301,1005321,1005361,1005362,1005341,1005342,1005521,1005722,1005721,1015749,1015761,1015760,1015762,1015763,1015768,1015786,1015790,1015812,1015813,1015814,1015815,1015816,1015817,1015820,1015819,1015821,1015837,1015836,1015839";

const DEFAULT_HEADERS = {
  Accept: "application/json",
  Origin: "https://www.miguvideo.com",
  Referer: "https://www.miguvideo.com/",
  appId: "miguvideo",
  terminalId: "www",
};

const PACK_ID_CACHE_KEY = "migu_search_pack_id_v1";
const TMDB_MATCH_CACHE_PREFIX = "migu_tmdb_match_v1:";

const ALLOWED_PROGRAM_TYPES = {
  MOVIE: true,
  ALBUM: true,
  TV_PLAY: true,
  VARIETY_SHOW: true,
  MANGA: true,
  DOCUMENTARY: true,
  DOCUMENTARY_COLUMN: true,
  JUVENILE: true,
};

const CATALOG_CHANNELS = {
  movie: {
    contDisplayType: "1000",
    packId: "1002581,1002601,1003862,1003864,1003866,1004121,1003861,1004761,1004641",
    mediaShape: "全片",
    order: "2",
    mediaType: "movie",
    allowCrossType: false,
    pay: { free: "1", vip: "2", voucher: "3", limited: "4", paid: "5" },
  },
  tv: {
    contDisplayType: "1001",
    packId: "1002581,1003861,1003863,1003866,1002601,1004761,1004121,1004641,1005521,1005261,1015768",
    mediaShape: "",
    order: "",
    mediaType: "tv",
    allowCrossType: false,
    pay: { free: "1", vip: "2", limited: "4" },
  },
  variety: {
    contDisplayType: "1005",
    packId: "1002581,1002601",
    mediaShape: "连载",
    order: "2",
    mediaType: "tv",
    allowCrossType: false,
    pay: { free: "1", vip: "2" },
  },
  cartoon: {
    contDisplayType: "1007",
    packId: "1002581,1003861,1003863,1003866,1002601,1004761,1004121,1004641",
    mediaShape: "连载",
    order: "",
    mediaType: "tv",
    allowCrossType: true,
    pay: { free: "1", vip: "2", voucher: "3", limited: "4" },
  },
  doco: {
    contDisplayType: "1002",
    packId: "1002581,1002601",
    mediaShape: "连载",
    order: "2",
    mediaType: "tv",
    allowCrossType: true,
    pay: { free: "1", vip: "2", limited: "4" },
  },
  child: {
    contDisplayType: "601382",
    packId: "1002581,1002601",
    mediaShape: "",
    order: "",
    mediaType: "tv",
    allowCrossType: true,
    pay: { free: "1", vip: "0" },
  },
};

const SORT_RANKING_MAP = {
  default: "",
  hot: "0",
  new: "1",
  score: "2",
};

const RANK_CHANNELS = {
  all: { groupId: "", mediaType: "tv", allowCrossType: true },
  tv: { groupId: "8ce936c4008249369b78a710c6616219", mediaType: "tv", allowCrossType: false },
  movie: { groupId: "5d81314244bd40d3bd017515cbf4126b", mediaType: "movie", allowCrossType: false },
  variety: { groupId: "f9dfd67b39754cc89696c0593ed1a525", mediaType: "tv", allowCrossType: false },
  cartoon: { groupId: "3dd4efea99db48cb98fa1f4ddf6e7422", mediaType: "tv", allowCrossType: true },
  doco: { groupId: "", mediaType: "tv", allowCrossType: true },
  child: { groupId: "0519e94ae7304664adb086fd5b7b4430", mediaType: "tv", allowCrossType: true },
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
    ["Action", "动作"], ["Comedy", "喜剧"], ["Thriller", "惊悚"], ["Spy", "谍战"],
    ["Mystery", "悬疑"], ["Crime", "犯罪"], ["War", "战争"], ["Romance", "爱情"],
    ["Historical", "历史"], ["Animation", "动画"], ["Sci-Fi", "科幻"], ["Fantasy", "奇幻"],
    ["Adventure", "冒险"], ["Disaster", "灾难"], ["Horror", "恐怖"], ["Drama", "剧情"],
    ["Western", "西部"], ["Biography", "传记"],
  ],
  tv: [
    ["Romance", "爱情"], ["Costume", "古装"], ["War", "战争"], ["Mystery", "悬疑"],
    ["Youth", "青春"], ["Urban", "都市"], ["Melodrama", "言情"], ["Xuanhuan", "玄幻"],
    ["Crime & Police", "警匪"], ["Spy", "谍战"], ["Comedy", "喜剧"], ["Family", "家庭"],
    ["Military", "军旅"], ["Wuxia", "武侠"], ["Workplace", "职场"], ["Fantasy", "奇幻"],
    ["Sci-Fi", "科幻"], ["Idol", "偶像"], ["Historical", "历史"], ["Period", "年代"],
    ["Rural", "农村"], ["Drama", "剧情"], ["Short Dramas", "微短剧"],
  ],
  variety: [
    ["Reality", "真人秀"], ["Comedy", "搞笑"], ["Relationships", "情感"], ["Music", "音乐"],
    ["Games", "游戏"], ["Gala", "晚会"], ["Lifestyle", "生活"], ["Workplace", "职场"],
    ["Food", "美食"], ["Culture", "文化"], ["Travel", "旅行"], ["Puzzle & Quiz", "益智"],
    ["Family & Kids", "亲子"],
  ],
  cartoon: [
    ["Action & Passion", "热血"], ["Fantasy", "奇幻"], ["Youth", "青春"], ["Romance", "爱情"],
    ["Comedy", "搞笑"], ["Mystery", "悬疑"], ["Sports", "竞技"],
  ],
  doco: [
    ["Military", "军事"], ["Society", "社会"], ["Nature", "自然"], ["Historical", "历史"],
    ["True Crime", "刑侦"], ["Science & Tech", "科技"], ["People", "人物"], ["Art", "艺术"],
    ["Animals", "动物"], ["Cultural Relics", "文物"], ["Food", "美食"], ["Travel", "旅游"],
    ["Historic Sites", "古迹"], ["Exploration", "探秘"], ["Other", "其他"],
  ],
});

const SUPPORTED_REGIONS = [
  "CN", "HK", "TW", "US", "GB", "JP", "KR", "TH", "IN", "DE", "FR", "IT", "ES", "AU", "RU", "BR", "SG", "NZ",
];

const REGION_VALUE_MAP = {
  movie: {
    CN: "内地", HK: "中国香港", TW: "中国台湾", US: "美国", GB: "英国", JP: "日本", KR: "韩国",
    TH: "泰国", IN: "印度", DE: "德国", BR: "巴西", IT: "意大利", RU: "俄罗斯", ES: "西班牙",
    FR: "法国", AU: "澳大利亚", SG: "新加坡", NZ: "新西兰", _other: "其他",
  },
  tv: {
    CN: "内地", HK: "中国香港", TW: "中国台湾", JP: "日本", US: "美国", GB: "英国", KR: "韩国", TH: "泰国",
  },
  variety: {
    CN: "内地",
  },
  cartoon: {
    CN: "内地", JP: "日本",
  },
  doco: {
    CN: "中国", HK: "中国", TW: "中国", US: "美国", GB: "英国", _other: "其他",
  },
};

function mapRegionValue(channelKey, rawArea) {
  var code = _mydea.text(rawArea).toUpperCase();
  if (!code) return "";
  var table = REGION_VALUE_MAP[channelKey];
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
  ["2016", "2016"],
  ["2015", "2015"],
  ["2014", "2014"],
  ["2013", "2013"],
  ["2012", "2012"],
  ["2011", "2011"],
  ["2010", "2010"],
  ["1990s", "90年代"],
  ["1980s", "80年代"],
  ["Earlier", "更早"],
]);

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "rating", title: "Rating", type: "number", description: "Migu Video score (0-10)" },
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
    description: "Filter Migu Video by channel, genre, region, year, access, and sort order.",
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
          ["Variety Shows", "variety"],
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
        enumOptions: scopedOptions([
          ["All", ""],
          ["Free", "free"],
          ["VIP", "vip"],
          ["Voucher", "voucher", ["movie", "cartoon"]],
          ["Limited Free", "limited", ["movie", "tv", "cartoon", "doco"]],
          ["Paid", "paid", ["movie"]],
        ], "channel"),
      },
    ].concat(pagingParams(12)),
    variables: [
      { name: "_channel", title: "Channel", param: "channel" },
    ],
    defaultTitle: "Migu Video · $_channel",
  },
  {
    function: "ranking",
    title: "Rankings",
    description: "Browse Migu Video overall and channel charts including Hot Play, Top Rated, New Releases, and Free charts.",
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
        defaultValue: "hot",
        required: true,
        enumOptions: scopedOptions([
          ["Hot Play", "hot", ["all", "tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Top Rated", "score", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Newest", "new", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Free", "free", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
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
  "Migu Video": { "zh-Hans": "咪咕视频", "zh-Hant": "咪咕視頻", "*": "Migu Video" },
  "Browse Migu Video catalog, rankings, and search.": {
    "zh-Hans": "浏览咪咕视频片库筛选、频道排行榜与全站搜索。",
    "zh-Hant": "瀏覽咪咕視頻片庫篩選、頻道排行榜與全站搜尋。",
    "*": "Browse Migu Video catalog, rankings, and search.",
  },
  "Filter Migu Video by channel, genre, region, year, access, and sort order.": {
    "zh-Hans": "按频道、类型、地区、年份、资费与排序筛选咪咕视频片库。",
    "zh-Hant": "按頻道、類型、地區、年份、資費與排序篩選咪咕視頻片庫。",
    "*": "Filter Migu Video by channel, genre, region, year, access, and sort order.",
  },
  "Browse Migu Video overall and channel charts including Hot Play, Top Rated, New Releases, and Free charts.": {
    "zh-Hans": "浏览咪咕视频热度总榜及各频道热播榜、好评榜、最新榜与免费榜。",
    "zh-Hant": "瀏覽咪咕視頻熱度總榜及各頻道熱播榜、好評榜、最新榜與免費榜。",
    "*": "Browse Migu Video overall and channel charts including Hot Play, Top Rated, New Releases, and Free charts.",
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
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "Title": { "zh-Hans": "标题", "zh-Hant": "標題", "*": "Title" },
  "Rating": { "zh-Hans": "评分", "zh-Hant": "評分", "*": "Rating" },
  "Popularity": { "zh-Hans": "热度", "zh-Hant": "熱度", "*": "Popularity" },
  "Migu Video score (0-10)": { "zh-Hans": "咪咕视频评分（0-10）", "zh-Hant": "咪咕視頻評分（0-10）", "*": "Migu Video score (0-10)" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Overall": { "zh-Hans": "总榜", "zh-Hant": "總榜", "*": "Overall" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "TV Shows": { "zh-Hans": "电视剧", "zh-Hant": "電視劇", "*": "TV Shows" },
  "Variety Shows": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety Shows" },
  "Animation": { "zh-Hans": "动漫", "zh-Hant": "動漫", "*": "Animation" },
  "Documentaries": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentaries" },
  "Kids": { "zh-Hans": "少儿", "zh-Hant": "少兒", "*": "Kids" },
  "Most Popular": { "zh-Hans": "最热", "zh-Hant": "最熱", "*": "Most Popular" },
  "Newest": { "zh-Hans": "最新", "zh-Hant": "最新", "*": "Newest" },
  "Top Rated": { "zh-Hans": "好评", "zh-Hant": "好評", "*": "Top Rated" },
  "Recommended": { "zh-Hans": "综合", "zh-Hant": "綜合", "*": "Recommended" },
  "Hot Play": { "zh-Hans": "热播榜", "zh-Hant": "熱播榜", "*": "Hot Play" },
  "Free": { "zh-Hans": "免费", "zh-Hant": "免費", "*": "Free" },
  "VIP": { "zh-Hans": "会员", "zh-Hant": "會員", "*": "VIP" },
  "Voucher": { "zh-Hans": "用券", "zh-Hant": "用券", "*": "Voucher" },
  "Limited Free": { "zh-Hans": "限免", "zh-Hant": "限免", "*": "Limited Free" },
  "Paid": { "zh-Hans": "单点付费", "zh-Hant": "單點付費", "*": "Paid" },
  "Earlier": { "zh-Hans": "更早", "zh-Hant": "更早", "*": "Earlier" },
  "Other": { "zh-Hans": "其他", "zh-Hant": "其他", "*": "Other" },
  "Action": { "zh-Hans": "动作", "zh-Hant": "動作", "*": "Action" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Thriller": { "zh-Hans": "惊悚", "zh-Hant": "驚悚", "*": "Thriller" },
  "Spy": { "zh-Hans": "谍战", "zh-Hant": "諜戰", "*": "Spy" },
  "Mystery": { "zh-Hans": "悬疑", "zh-Hant": "懸疑", "*": "Mystery" },
  "Crime": { "zh-Hans": "犯罪", "zh-Hant": "犯罪", "*": "Crime" },
  "War": { "zh-Hans": "战争", "zh-Hant": "戰爭", "*": "War" },
  "Romance": { "zh-Hans": "爱情", "zh-Hant": "愛情", "*": "Romance" },
  "Historical": { "zh-Hans": "历史", "zh-Hant": "歷史", "*": "Historical" },
  "Sci-Fi": { "zh-Hans": "科幻", "zh-Hant": "科幻", "*": "Sci-Fi" },
  "Fantasy": { "zh-Hans": "奇幻", "zh-Hant": "奇幻", "*": "Fantasy" },
  "Adventure": { "zh-Hans": "冒险", "zh-Hant": "冒險", "*": "Adventure" },
  "Disaster": { "zh-Hans": "灾难", "zh-Hant": "災難", "*": "Disaster" },
  "Horror": { "zh-Hans": "恐怖", "zh-Hant": "恐怖", "*": "Horror" },
  "Drama": { "zh-Hans": "剧情", "zh-Hant": "劇情", "*": "Drama" },
  "Western": { "zh-Hans": "西部", "zh-Hant": "西部", "*": "Western" },
  "Biography": { "zh-Hans": "传记", "zh-Hant": "傳記", "*": "Biography" },
  "Costume": { "zh-Hans": "古装", "zh-Hant": "古裝", "*": "Costume" },
  "Youth": { "zh-Hans": "青春", "zh-Hant": "青春", "*": "Youth" },
  "Urban": { "zh-Hans": "都市", "zh-Hant": "都市", "*": "Urban" },
  "Melodrama": { "zh-Hans": "言情", "zh-Hant": "言情", "*": "Melodrama" },
  "Xuanhuan": { "zh-Hans": "玄幻", "zh-Hant": "玄幻", "*": "Xuanhuan" },
  "Crime & Police": { "zh-Hans": "警匪", "zh-Hant": "警匪", "*": "Crime & Police" },
  "Family": { "zh-Hans": "家庭", "zh-Hant": "家庭", "*": "Family" },
  "Military": { "zh-Hans": "军旅", "zh-Hant": "軍旅", "*": "Military" },
  "Wuxia": { "zh-Hans": "武侠", "zh-Hant": "武俠", "*": "Wuxia" },
  "Workplace": { "zh-Hans": "职场", "zh-Hant": "職場", "*": "Workplace" },
  "Idol": { "zh-Hans": "偶像", "zh-Hant": "偶像", "*": "Idol" },
  "Period": { "zh-Hans": "年代", "zh-Hant": "年代", "*": "Period" },
  "Rural": { "zh-Hans": "农村", "zh-Hant": "農村", "*": "Rural" },
  "Short Dramas": { "zh-Hans": "微短剧", "zh-Hant": "微短劇", "*": "Short Dramas" },
  "Reality": { "zh-Hans": "真人秀", "zh-Hant": "真人秀", "*": "Reality" },
  "Relationships": { "zh-Hans": "情感", "zh-Hant": "情感", "*": "Relationships" },
  "Music": { "zh-Hans": "音乐", "zh-Hant": "音樂", "*": "Music" },
  "Games": { "zh-Hans": "游戏", "zh-Hant": "遊戲", "*": "Games" },
  "Gala": { "zh-Hans": "晚会", "zh-Hant": "晚會", "*": "Gala" },
  "Lifestyle": { "zh-Hans": "生活", "zh-Hant": "生活", "*": "Lifestyle" },
  "Food": { "zh-Hans": "美食", "zh-Hant": "美食", "*": "Food" },
  "Culture": { "zh-Hans": "文化", "zh-Hant": "文化", "*": "Culture" },
  "Travel": { "zh-Hans": "旅游", "zh-Hant": "旅遊", "*": "Travel" },
  "Puzzle & Quiz": { "zh-Hans": "益智", "zh-Hant": "益智", "*": "Puzzle & Quiz" },
  "Family & Kids": { "zh-Hans": "亲子", "zh-Hant": "親子", "*": "Family & Kids" },
  "Action & Passion": { "zh-Hans": "热血", "zh-Hant": "熱血", "*": "Action & Passion" },
  "Sports": { "zh-Hans": "竞技", "zh-Hant": "競技", "*": "Sports" },
  "Society": { "zh-Hans": "社会", "zh-Hant": "社會", "*": "Society" },
  "Nature": { "zh-Hans": "自然", "zh-Hant": "自然", "*": "Nature" },
  "True Crime": { "zh-Hans": "刑侦", "zh-Hant": "刑偵", "*": "True Crime" },
  "Science & Tech": { "zh-Hans": "科技", "zh-Hant": "科技", "*": "Science & Tech" },
  "People": { "zh-Hans": "人物", "zh-Hant": "人物", "*": "People" },
  "Art": { "zh-Hans": "艺术", "zh-Hant": "藝術", "*": "Art" },
  "Animals": { "zh-Hans": "动物", "zh-Hant": "動物", "*": "Animals" },
  "Cultural Relics": { "zh-Hans": "文物", "zh-Hant": "文物", "*": "Cultural Relics" },
  "Historic Sites": { "zh-Hans": "古迹", "zh-Hant": "古蹟", "*": "Historic Sites" },
  "Exploration": { "zh-Hans": "探秘", "zh-Hant": "探秘", "*": "Exploration" },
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

function httpsImgUrl(value) {
  var raw = _mydea.text(value);
  if (!raw) return "";
  if (raw.indexOf("//") === 0) raw = "https:" + raw;
  else if (raw.indexOf("http://") === 0) raw = "https://" + raw.slice(7);
  if (raw.indexOf("https://") !== 0) return "";
  return raw.replace(/^https:\/\/wapx\.cmvideo\.cn:8080\//, "https://wapx.cmvideo.cn/");
}

function validYear(value) {
  var m = /\b(19\d{2}|20\d{2}|2100)\b/.exec(_mydea.text(value));
  var n = m ? _mydea.intValue(m[1]) : _mydea.intValue(value);
  return n != null && n >= 1900 && n <= 2100 ? n : null;
}

function validScore(value) {
  var num = _mydea.numberValue(cleanText(value));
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

function splitNames(value) {
  var text = cleanText(value);
  if (!text) return [];
  return text.split(/[\s,，/、;；|]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10);
}

function mediaTypeFromEntry(entry, fallback) {
  var pt = cleanText(entry.programTypeV2 || entry.programType).toUpperCase();
  var cd = cleanText(entry.contDisplayName);
  if (pt === "MOVIE" || cd === "电影") return "movie";
  if (pt === "TV_PLAY" || pt === "VARIETY_SHOW" || pt === "MANGA" ||
      pt === "DOCUMENTARY" || pt === "DOCUMENTARY_COLUMN" || pt === "JUVENILE" || pt === "ALBUM") {
    return "tv";
  }
  return fallback || "tv";
}

function detailLink(pid) {
  return "https://www.miguvideo.com/p/detail/" + encodeURIComponent(pid);
}

function pickPics(entry) {
  var pics = (entry && entry.pics) || {};
  var h5 = (entry && entry.h5pics) || {};
  var poster = httpsImgUrl(pics.highResolutionV || pics.lowResolutionV || pics.lowResolutionV34 ||
    h5.highResolutionV || h5.lowResolutionV || pics.highResolutionH || pics.lowResolutionH);
  var backdrop = httpsImgUrl(pics.highResolutionH || pics.lowResolutionH || h5.highResolutionH || h5.lowResolutionH);
  return { poster: poster, backdrop: backdrop };
}

function randomHex(len) {
  var hex = "0123456789abcdef";
  var out = "";
  for (var i = 0; i < len; i++) {
    out += hex.charAt(Math.floor(Math.random() * 16));
  }
  return out;
}

async function getJSON(url, params) {
  var response = await _mydea.http.get(url, { headers: DEFAULT_HEADERS, params: params });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Migu Video request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid Migu Video response");
  }
  if (typeof data.code === "number" && data.code !== 200 && data.code !== 700) {
    throw new Error(_mydea.text(data.message) || ("Migu Video API error (" + data.code + ")"));
  }
  return data;
}

async function postJSON(url, body) {
  var response = await _mydea.http.post(url, body, {
    headers: Object.assign({ "Content-Type": "application/json" }, DEFAULT_HEADERS),
  });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Migu Video request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid Migu Video response");
  }
  if (typeof data.code === "number" && data.code !== 200) {
    throw new Error(_mydea.text(data.message) || ("Migu Video API error (" + data.code + ")"));
  }
  return data;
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
  var suffix = /[·•\-—–:：\s]*(?:第[0-9一二三四五六七八九十百]+[季部辑]|Season\s*\d+|S\d{1,2}|年番\d*|特别版|周年纪念版|纪念版|精编版|VIP加长版|加长版|导演剪辑版|未删减版|纯享版|先导片|重制版|3D版|修复版|重映版|普通话|粤语|国语)$/i;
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
    row.ratingText ? _mydea.rating("Migu Video", row.ratingText) : null,
  ]);
  var item = {
    id: "migu-video:" + row.id,
    sourceType: "migu-video",
    title: row.title,
    mediaType: row.mediaType === "movie" ? "movie" : "tv",
    link: detailLink(row.id),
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
    item.ratingSource = "Migu Video";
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

function normalizeAsset(entry, fallbackMediaType) {
  if (!entry || typeof entry !== "object") return null;
  var pid = _mydea.text(entry.pID || entry.assetID || entry.id);
  var name = cleanText(entry.name || entry.title);
  if (!pid || !name) return null;

  var year = validYear(entry.year || entry.publishDate);
  var score = validScore(entry.score);
  var imgs = pickPics(entry);
  var style = cleanText(entry.contentStyle);
  var genre = style
    ? style.split(/[\s,，/、]+/).filter(Boolean).slice(0, 3).join(" / ")
    : (Array.isArray(entry.recommendation) ? entry.recommendation.map(cleanText).filter(Boolean).slice(0, 3).join(" / ") : cleanText(entry.contDisplayName));
  var cast = splitNames(entry.actor);
  var directors = splitNames(entry.director).slice(0, 5);
  var desc = cleanText(entry.detail || entry.subTitle || entry.updateEP);
  var pop = _mydea.numberValue(entry.chartDataValue);

  return {
    id: pid,
    title: name,
    mediaType: mediaTypeFromEntry(entry, fallbackMediaType),
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: genre,
    tagline: cleanText(entry.updateEP),
    poster: imgs.poster,
    backdrop: imgs.backdrop,
    description: desc,
    cast: cast,
    directors: directors,
    popularity: pop != null && pop > 0 ? pop : null,
    tmdbId: null,
  };
}

async function fetchCategoryList(channelKey, extraParams, page, size, context) {
  var cfg = CATALOG_CHANNELS[channelKey] || CATALOG_CHANNELS.movie;
  var queryParams = {
    packId: cfg.packId,
    contDisplayType: cfg.contDisplayType,
    pageStart: String(page),
    pageNum: String(size),
    copyrightTerminal: "3",
  };
  if (cfg.mediaShape) queryParams.mediaShape = cfg.mediaShape;
  if (cfg.order) queryParams.order = cfg.order;

  Object.keys(extraParams || {}).forEach(function (k) {
    if (extraParams[k] != null && extraParams[k] !== "") {
      queryParams[k] = String(extraParams[k]);
    }
  });

  var data = await getJSON(CATEGORY_URL, queryParams);
  if (data.code === 700) return [];
  var list = (data.body && Array.isArray(data.body.data)) ? data.body.data : [];
  var seen = {};
  var rows = [];
  for (var i = 0; i < list.length && rows.length < size; i++) {
    var row = normalizeAsset(list[i], cfg.mediaType);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, cfg.allowCrossType, context);
}

export async function catalog(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "movie";
  var cfg = CATALOG_CHANNELS[channelKey] || CATALOG_CHANNELS.movie;
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(48, Math.max(1, _mydea.intValue(p.page_size) || 12));

  var extra = {};
  var sortKey = _mydea.text(p.sort) || "hot";
  if (SORT_RANKING_MAP[sortKey]) {
    extra.rankingType = SORT_RANKING_MAP[sortKey];
  }

  var genreVal = scopedValue(p.genre, channelKey);
  if (genreVal) extra.mediaType = genreVal;

  var areaVal = mapRegionValue(channelKey, p.area);
  if (areaVal) extra.mediaArea = areaVal;

  var yearVal = _mydea.text(p.year);
  if (yearVal) extra.mediaYear = yearVal;

  var payKey = _mydea.text(p.pay);
  var payVal = payKey ? cfg.pay[payKey] : "";
  if (payVal) extra.payType = payVal;

  return fetchCategoryList(channelKey, extra, page, size, context);
}

export async function ranking(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "all";
  var cfg = RANK_CHANNELS[channelKey] || RANK_CHANNELS.all;
  var board = _mydea.text(p.board) || "hot";
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(50, Math.max(1, _mydea.intValue(p.page_size) || 25));

  if (channelKey === "all") {
    var overall = await getJSON(OVERALL_CHART_URL, null);
    var datas = (overall.body && Array.isArray(overall.body.datas)) ? overall.body.datas : [];
    var start = (page - 1) * size;
    var slice = datas.slice(start, start + size);
    var overallRows = [];
    var seenAll = {};
    for (var i = 0; i < slice.length; i++) {
      var rAll = normalizeAsset(slice[i], "tv");
      if (rAll && !seenAll[rAll.id]) {
        seenAll[rAll.id] = true;
        overallRows.push(rAll);
      }
    }
    return enrichWithTmdb(overallRows, true, context);
  }

  if (board === "hot" && cfg.groupId) {
    var groupRes = await getJSON(DISPLAY_BASE + cfg.groupId, null);
    var comps = (groupRes.body && Array.isArray(groupRes.body.components)) ? groupRes.body.components : [];
    var list = (comps[0] && Array.isArray(comps[0].data)) ? comps[0].data : [];
    var offset = (page - 1) * size;
    var pageSlice = list.slice(offset, offset + size);
    var seen = {};
    var rows = [];
    for (var j = 0; j < pageSlice.length; j++) {
      var row = normalizeAsset(pageSlice[j], cfg.mediaType);
      if (row && !seen[row.id]) {
        seen[row.id] = true;
        rows.push(row);
      }
    }
    return enrichWithTmdb(rows, cfg.allowCrossType, context);
  }

  var extra = { rankingType: "0" };
  if (board === "score") extra.rankingType = "2";
  else if (board === "new") extra.rankingType = "1";
  else if (board === "free") extra.payType = "1";

  return fetchCategoryList(channelKey, extra, page, size, context);
}

async function resolveSearchPackId() {
  var cached = _mydea.text(_mydea.cache.get(PACK_ID_CACHE_KEY));
  if (cached) return cached;
  try {
    var res = await getJSON(PACK_ID_URL, null);
    var val = _mydea.text(res && res.body && res.body.paramValue);
    if (val) {
      _mydea.cache.set(PACK_ID_CACHE_KEY, val, 21600);
      return val;
    }
  } catch (_) {}
  return DEFAULT_SEARCH_PACK_ID;
}

function isGiftPackEntry(name) {
  return /(?:观剧礼|加速礼|收官礼|爽看礼包|大礼包|畅看礼)$/.test(name);
}

export async function search(params, context) {
  var p = params || {};
  var keyword = _mydea.text(p.query);
  if (!keyword) return [];
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(30, Math.max(1, _mydea.intValue(p.page_size) || 20));
  var packId = await resolveSearchPackId();

  var res = await postJSON(SEARCH_URL, {
    appVersion: "6.1.1.00",
    ct: 101,
    isCorrectWord: 1,
    k: keyword,
    mediaSource: 9000000,
    packId: packId,
    pageSize: 50,
    pageIdx: page,
    sid: randomHex(32),
    copyrightTerminal: 3,
    searchScene: 2,
    uiVersion: "A3.26.0",
  });

  var body = (res && res.body) || {};
  var rawList = [];
  var contentInfoList = Array.isArray(body.contentInfoList) ? body.contentInfoList : [];
  contentInfoList.forEach(function (entry) {
    if (entry && entry.contentType === 1 && entry.shortMediaAsset) {
      rawList.push(entry.shortMediaAsset);
    }
  });
  var specialList = Array.isArray(body.specialTopicAssetList) ? body.specialTopicAssetList : [];
  specialList.forEach(function (entry) {
    if (entry && typeof entry === "object") rawList.push(entry);
  });

  var seen = {};
  var rows = [];
  for (var i = 0; i < rawList.length && rows.length < size; i++) {
    var asset = rawList[i];
    var pt = cleanText(asset && asset.programTypeV2).toUpperCase();
    if (pt && !ALLOWED_PROGRAM_TYPES[pt]) continue;
    var row = normalizeAsset(asset, "tv");
    if (!row || isGiftPackEntry(row.title) || seen[row.id]) continue;
    seen[row.id] = true;
    rows.push(row);
  }
  return enrichWithTmdb(rows, true, context);
}
