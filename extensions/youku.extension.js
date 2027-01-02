export const schemaVersion = 1;

export const title = "Youku";

export const meta = {
  id: "youku",
  name: "Youku",
  description: "Browse Youku catalog, rankings, and search.",
  version: "1.1",
  url: "https://www.youku.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["youku.com", "ykimg.com"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  lookup: { youkuTags: "lookupTags" },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const CATEGORY_URL = "https://www.youku.com/category/data";
const SEARCH_URL = "https://search.youku.com/api/search";

const DEFAULT_HEADERS = {
  Accept: "application/json",
  Origin: "https://www.youku.com",
  Referer: "https://www.youku.com/",
};

const SEARCH_HEADERS = {
  Accept: "application/json",
  Origin: "https://so.youku.com",
  Referer: "https://so.youku.com/",
};

const SESSION_CACHE_PREFIX = "youku_session_v1:";
const TMDB_MATCH_CACHE_PREFIX = "youku_tmdb_match_v1:";

const CATALOG_CHANNELS = {
  movie: {
    type: "电影",
    mediaType: "movie",
    allowCrossType: false,
    sort: { hot: "7", play: "2", new: "1", score: "3", default: "" },
    pay: { free: "0", vip: "2", paid: "1" },
    extras: ["movie_source", "movie_theatre", "movie_brand"],
  },
  tv: {
    type: "电视剧",
    mediaType: "tv",
    allowCrossType: false,
    sort: { hot: "7", new: "1", score: "3", play: "2", default: "" },
    pay: { free: "0", vip: "2", limited: "3" },
    extras: ["tv_status", "tv_theatre"],
  },
  cartoon: {
    type: "动漫",
    mediaType: "tv",
    allowCrossType: true,
    sort: { hot: "", play: "2", score: "3", new: "1", default: "" },
    pay: { free: "0", vip: "2", paid: "1" },
    extras: ["anime_completed"],
  },
  variety: {
    type: "综艺",
    mediaType: "tv",
    allowCrossType: false,
    sort: { hot: "", new: "8", premiere: "9", comment: "4", default: "" },
    pay: { free: "0", vip: "2", paid: "1" },
    extras: ["variety_status", "variety_theatre"],
  },
  doco: {
    type: "纪录片",
    mediaType: "tv",
    allowCrossType: true,
    sort: { hot: "", default: "0", new: "1", score: "3", collect: "5" },
    pay: { free: "0", vip: "2", paid: "1" },
    extras: ["doco_company"],
  },
};

const RANK_CHANNELS = {
  tv: { type: "电视剧", mediaType: "tv", allowCrossType: false },
  movie: { type: "电影", mediaType: "movie", allowCrossType: false },
  variety: { type: "综艺", mediaType: "tv", allowCrossType: false },
  cartoon: { type: "动漫", mediaType: "tv", allowCrossType: true },
  doco: { type: "纪录片", mediaType: "tv", allowCrossType: true },
  child: { type: "少儿", mediaType: "tv", allowCrossType: true },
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
    ["Comedy", "喜剧,搞笑"], ["Action", "动作"], ["Monster", "怪兽"], ["War", "战争"],
    ["Romance", "爱情"], ["Mystery", "悬疑"], ["Wuxia", "武侠"], ["Fantasy", "奇幻"],
    ["Sci-Fi", "科幻"], ["Adventure", "冒险"], ["Crime & Police", "警匪"], ["Animation", "动画"],
    ["Thriller", "惊悚"], ["Crime", "犯罪"], ["Horror", "恐怖"], ["Drama", "剧情"],
    ["Historical", "历史"], ["Documentary", "纪录片"], ["Biography", "传记"], ["Musical", "歌舞"],
    ["Short Film", "短片"], ["Sports", "运动"], ["Other", "其他"],
  ],
  tv: [
    ["Youth", "青春"], ["Costume", "古装"], ["Romance", "爱情"], ["Urban", "都市"],
    ["Comedy", "喜剧,搞笑"], ["War", "战争"], ["Military", "军旅"], ["Spy", "谍战"],
    ["Idol", "偶像"], ["Crime & Police", "警匪"], ["Adventure", "冒险"], ["Time Travel", "穿越"],
    ["Xianxia", "仙侠"], ["Wuxia", "武侠"], ["Mystery", "悬疑"], ["True Crime", "罪案"],
    ["Family", "家庭"], ["Historical", "历史"], ["Period", "年代"], ["Rural", "农村"],
  ],
  cartoon: [
    ["Action & Passion", "热血,战斗"], ["Inspirational", "励志"], ["Xuanhuan", "玄幻"],
    ["Ancient Style", "历史,古风"], ["Motion Comic", "动态漫画"], ["Romance", "恋爱"],
    ["Youth", "青春"], ["School", "校园"], ["Sports", "社团,运动"], ["Sci-Fi", "科幻"],
    ["Adventure", "冒险"], ["Magic", "魔法"], ["Slice of Life", "日常"], ["Healing", "治愈"],
    ["Mecha", "机战"], ["Mystery", "推理"], ["Urban", "都市"], ["Novel Adaptation", "小说改编"],
    ["Game Adaptation", "游戏改编"], ["Manga Adaptation", "漫画改编"], ["Tokusatsu", "特摄"],
    ["Puppetry", "布袋戏"],
  ],
  variety: [
    ["Idol", "偶像"], ["Dance", "舞蹈"], ["Music", "音乐"], ["Relationships", "情感"],
    ["Comedy", "喜剧,搞笑"], ["Sports", "体育"], ["Games", "游戏"], ["Crosstalk", "相声"],
    ["Dating", "婚恋"], ["Fashion", "时尚"], ["Gala", "晚会"], ["Interview", "明星访谈"],
    ["Family & Kids", "亲子"], ["Lifestyle", "生活"], ["Culture", "文化"], ["Food", "美食"],
    ["Travel", "旅游"], ["Puzzle & Quiz", "益智"],
  ],
  doco: [
    ["Food", "美食"], ["Nature", "自然"], ["Historical", "历史"], ["Exploration", "探险"],
    ["Military", "军事"], ["People", "人物"], ["Universe", "宇宙"], ["True Crime", "刑侦"],
    ["Society", "社会"], ["Science & Tech", "科技"], ["Travel", "旅游"], ["Knowledge", "知识"],
  ],
});

const SUPPORTED_REGIONS = [
  "CN", "HK", "TW", "US", "JP", "KR", "TH", "IN", "GB", "FR", "DE", "ES", "IT",
];

const REGION_VALUE_MAP = {
  movie: {
    CN: "中国内地", HK: "中国香港", TW: "中国台湾", US: "美国", IN: "印度",
    GB: "英国", FR: "法国", JP: "日本", KR: "韩国", TH: "泰国",
    DE: "欧洲", ES: "欧洲", IT: "欧洲",
  },
  tv: {
    CN: "中国内地", HK: "中国香港", TW: "中国台湾", KR: "韩国",
    US: "美国", GB: "英国", JP: "日本", TH: "泰国",
  },
  cartoon: {
    CN: "中国内地", JP: "日本", US: "美国", TW: "中国台湾", _other: "其他",
  },
  variety: {
    CN: "中国内地", TW: "中国台湾", US: "美国", GB: "英国",
  },
  doco: {},
};

function mapRegionValue(channelKey, rawArea) {
  var code = _mydea.text(rawArea).toUpperCase();
  if (!code) return "";
  var table = REGION_VALUE_MAP[channelKey];
  if (!table) return "";
  return table[code] || table._other || "";
}

const catalogYears = channelPrefixedOptions({
  movie: [
    ["2027", "2027"], ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "2020"], ["2019", "2019"], ["2018", "2018"], ["2017", "2017"],
    ["2016", "2016"], ["2015", "2015"], ["2014-2010", "2010-2014"], ["2009-2000", "2000-2009"],
    ["1990s", "1990-1999"], ["1980s", "1980-1989"], ["1970s", "1970-1979"], ["Earlier", "-1969"],
  ],
  tv: [
    ["2027", "2027"], ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "2020"], ["2019", "2019"], ["2018", "2018"], ["2017", "2017"],
    ["2016", "2016"], ["2015", "2015"], ["2014-2011", "2011-2014"], ["Earlier", "-2010"],
  ],
  cartoon: [
    ["2027", "2027"], ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "2020"], ["2019", "2019"], ["2018", "2018"], ["2017", "2017"],
    ["2016", "2016"], ["2015", "2015"], ["2014", "2014"], ["2013", "2013"], ["2012", "2012"],
    ["2011", "2011"], ["2000s", "2000-2010"], ["Earlier", "-1999"],
  ],
  variety: [
    ["2027", "2027"], ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "2020"], ["2019", "2019"], ["2018", "2018"], ["2017", "2017"],
    ["2016", "2016"], ["2015", "2015"], ["2014-2011", "2011-2014"], ["Earlier", "-2010"],
  ],
  doco: [
    ["2027", "2027"], ["2026", "2026"], ["2025", "2025"], ["2024", "2024"], ["2023", "2023"], ["2022", "2022"],
    ["2021", "2021"], ["2020", "2020"], ["2019", "2019"], ["2018", "2018"], ["2017", "2017"],
    ["2016", "2016"], ["2015", "2015"], ["2014-2011", "2011-2014"], ["Earlier", "-2010"],
  ],
});

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "rating", title: "Rating", type: "number", description: "Youku score (0-10)" },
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
    description: "Filter Youku by channel, genre, region, year, access, and sort order.",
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
        enumOptions: scopedOptions([
          ["Most Popular", "hot", ["movie", "tv", "cartoon", "variety", "doco"]],
          ["Most Played", "play", ["movie", "tv", "cartoon"]],
          ["Newest", "new", ["movie", "tv", "cartoon", "variety", "doco"]],
          ["Top Rated", "score", ["movie", "tv", "cartoon", "doco"]],
          ["Recently Premiered", "premiere", ["variety"]],
          ["Most Commented", "comment", ["variety"]],
          ["Most Favorited", "collect", ["doco"]],
          ["Recommended", "default", ["movie", "tv", "cartoon", "doco"]],
        ], "channel"),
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
          ["Paid", "paid", ["movie", "cartoon", "variety", "doco"]],
          ["Limited Free", "limited", ["tv"]],
        ], "channel"),
      },
      {
        name: "movie_source",
        title: "Feature",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Theatrical", "1"], ["Web Movie", "0"], ["Exclusive", "2"],
          ["HD Remastered", "3"], ["1080P", "4"], ["Cantonese", "6"], ["Mandarin Dub", "7"],
        ]),
      },
      {
        name: "movie_theatre",
        title: "Theater",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Comedy Hall", "0"], ["HK Cinema Hall", "1"],
          ["Art House Hall", "2"], ["Dark Room Hall", "3"],
        ]),
      },
      {
        name: "movie_brand",
        title: "Studio",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["movie"] },
        enumOptions: options([
          ["All", ""], ["Youku Original", "0"], ["Universal", "1"], ["Disney", "2"], ["Sony", "3"],
          ["Paramount", "4"], ["Warner Bros.", "5"], ["Shaw Brothers", "6"], ["Marvel", "7"],
          ["DC", "8"], ["Pixar", "9"], ["DreamWorks", "10"], ["Illumination", "11"],
          ["Milkyway Image", "12"], ["Mahua FunAge", "13"], ["Emperor Motion Pictures", "14"],
          ["Light Chaser Animation", "15"], ["20th Century Studios", "16"],
        ]),
      },
      {
        name: "tv_status",
        title: "Feature",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["tv"] },
        enumOptions: options([
          ["All", ""], ["Exclusive", "1"], ["Youku Original", "7"],
          ["Completed", "3"], ["Coming Soon", "4"], ["Short Dramas", "5"],
        ]),
      },
      {
        name: "tv_theatre",
        title: "Theater",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["tv"] },
        enumOptions: options([
          ["All", ""], ["Baoku Theater", "0"], ["White Night Theater", "1"],
          ["Shenghua Theater", "2"], ["HK Drama Theater", "3"],
          ["Urban Theater", "4"], ["Family Theater", "5"],
        ]),
      },
      {
        name: "tag",
        title: "Featured Tag",
        type: "input",
        defaultValue: "",
        collapsed: true,
        lookup: "youkuTags",
        placeholder: "Actors, topics and other tags of the selected channel",
      },
      {
        name: "anime_completed",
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
        name: "variety_status",
        title: "Origin",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["variety"] },
        enumOptions: options([
          ["All", ""], ["Youku Original", "2"], ["Exclusive", "1"], ["TV Variety", "6"],
          ["Completed", "3"], ["Coming Soon", "4"],
        ]),
      },
      {
        name: "variety_theatre",
        title: "Theater",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["variety"] },
        enumOptions: options([
          ["All", ""], ["Kuku Variety", "6"], ["Sweet Variety", "7"],
          ["Drama Variety", "8"], ["Mealtime Buddy", "9"],
          ["Hormone Live", "10"], ["Laugh Out Loud", "11"],
        ]),
      },
      {
        name: "doco_company",
        title: "Producer",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        belongTo: { paramName: "channel", value: ["doco"] },
        enumOptions: options([
          ["All", ""], ["BBC", "bbc,british"],
          ["CCTV", "央视,中央电视台,cctv,中国广播电影电视节目交易中心"],
          ["National Geographic", "国家地理"], ["Love Nature", "love nature"],
          ["LGI", "looking"], ["A&E", "ae"], ["OTF", "fence"],
        ]),
      },
    ].concat(pagingParams(12)),
    variables: [
      { name: "_channel", title: "Channel", param: "channel" },
    ],
    defaultTitle: "Youku · $_channel",
  },
  {
    function: "ranking",
    title: "Rankings",
    description: "Browse Youku channel charts including Hot Play, Most Played, Top Rated, New Releases, Free, and genre charts.",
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
        defaultValue: "tv",
        required: true,
        enumOptions: options([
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
          ["Hot Play", "hot", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Most Played", "play", ["tv", "movie", "cartoon", "child"]],
          ["Top Rated", "score", ["tv", "movie", "cartoon", "doco"]],
          ["Newest", "new", ["tv", "movie", "variety", "cartoon", "doco", "child"]],
          ["Free", "free", ["tv", "movie", "variety", "cartoon", "doco"]],
          ["Anticipated", "upcoming", ["tv", "variety"]],
          ["Theatrical", "theatrical", ["movie"]],
          ["Web Movie", "web_movie", ["movie"]],
          ["Most Commented", "comment", ["variety"]],
          ["Most Favorited", "collect", ["doco"]],
          ["Costume", "genre:古装", ["tv"]],
          ["Mystery", "genre:悬疑", ["tv", "movie"]],
          ["Romance", "genre:爱情", ["tv", "movie"]],
          ["Urban", "genre:都市", ["tv"]],
          ["Action", "genre:动作", ["movie"]],
          ["Comedy", "genre:喜剧,搞笑", ["movie", "tv", "variety"]],
          ["Sci-Fi", "genre:科幻", ["movie", "cartoon"]],
          ["Action & Passion", "genre:热血,战斗", ["cartoon"]],
          ["Xuanhuan", "genre:玄幻", ["cartoon"]],
          ["Food", "genre:美食", ["doco"]],
          ["Nature", "genre:自然", ["doco"]],
          ["Historical", "genre:历史", ["doco"]],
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
  "Youku": { "zh-Hans": "优酷", "zh-Hant": "優酷", "*": "Youku" },
  "Browse Youku catalog, rankings, and search.": {
    "zh-Hans": "浏览优酷片库筛选、频道榜单与全站搜索。",
    "zh-Hant": "瀏覽優酷片庫篩選、頻道榜單與全站搜尋。",
    "*": "Browse Youku catalog, rankings, and search.",
  },
  "Filter Youku by channel, genre, region, year, access, and sort order.": {
    "zh-Hans": "按频道、类型、地区、年份、资费与排序筛选优酷片库。",
    "zh-Hant": "按頻道、類型、地區、年份、資費與排序篩選優酷片庫。",
    "*": "Filter Youku by channel, genre, region, year, access, and sort order.",
  },
  "Browse Youku channel charts including Hot Play, Most Played, Top Rated, New Releases, Free, and genre charts.": {
    "zh-Hans": "浏览优酷各频道热度榜、播放榜、好评榜、上新榜、免费榜及题材榜单。",
    "zh-Hant": "瀏覽優酷各頻道熱度榜、播放榜、好評榜、上新榜、免費榜及題材榜單。",
    "*": "Browse Youku channel charts including Hot Play, Most Played, Top Rated, New Releases, Free, and genre charts.",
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
  "Theater": { "zh-Hans": "剧场", "zh-Hant": "劇場", "*": "Theater" },
  "Studio": { "zh-Hans": "出品方", "zh-Hant": "出品方", "*": "Studio" },
  "Status": { "zh-Hans": "连载", "zh-Hant": "連載", "*": "Status" },
  "Origin": { "zh-Hans": "规格", "zh-Hant": "規格", "*": "Origin" },
  "Producer": { "zh-Hans": "出品机构", "zh-Hant": "出品機構", "*": "Producer" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "Title": { "zh-Hans": "标题", "zh-Hant": "標題", "*": "Title" },
  "Rating": { "zh-Hans": "评分", "zh-Hant": "評分", "*": "Rating" },
  "Youku score (0-10)": { "zh-Hans": "优酷评分（0-10）", "zh-Hant": "優酷評分（0-10）", "*": "Youku score (0-10)" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "TV Shows": { "zh-Hans": "电视剧", "zh-Hant": "電視劇", "*": "TV Shows" },
  "Animation": { "zh-Hans": "动漫", "zh-Hant": "動漫", "*": "Animation" },
  "Variety Shows": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety Shows" },
  "Documentaries": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentaries" },
  "Kids": { "zh-Hans": "少儿", "zh-Hant": "少兒", "*": "Kids" },
  "Most Popular": { "zh-Hans": "热度最高", "zh-Hant": "熱度最高", "*": "Most Popular" },
  "Most Played": { "zh-Hans": "最多播放", "zh-Hant": "最多播放", "*": "Most Played" },
  "Newest": { "zh-Hans": "最新上线", "zh-Hant": "最新上線", "*": "Newest" },
  "Top Rated": { "zh-Hans": "最好评", "zh-Hant": "最好評", "*": "Top Rated" },
  "Recently Premiered": { "zh-Hans": "最近开播", "zh-Hant": "最近開播", "*": "Recently Premiered" },
  "Most Commented": { "zh-Hans": "最多评论", "zh-Hant": "最多評論", "*": "Most Commented" },
  "Most Favorited": { "zh-Hans": "最多收藏", "zh-Hant": "最多收藏", "*": "Most Favorited" },
  "Recommended": { "zh-Hans": "综合排序", "zh-Hant": "綜合排序", "*": "Recommended" },
  "Hot Play": { "zh-Hans": "热度榜", "zh-Hant": "熱度榜", "*": "Hot Play" },
  "Anticipated": { "zh-Hans": "新剧预约榜", "zh-Hant": "新劇預約榜", "*": "Anticipated" },
  "Free": { "zh-Hans": "免费", "zh-Hant": "免費", "*": "Free" },
  "VIP": { "zh-Hans": "会员", "zh-Hant": "會員", "*": "VIP" },
  "Paid": { "zh-Hans": "付费", "zh-Hant": "付費", "*": "Paid" },
  "Limited Free": { "zh-Hans": "限免中", "zh-Hant": "限免中", "*": "Limited Free" },
  "Ongoing": { "zh-Hans": "更新中", "zh-Hant": "更新中", "*": "Ongoing" },
  "Completed": { "zh-Hans": "已完结", "zh-Hant": "已完結", "*": "Completed" },
  "Coming Soon": { "zh-Hans": "即将上线", "zh-Hant": "即將上線", "*": "Coming Soon" },
  "Short Dramas": { "zh-Hans": "短剧", "zh-Hant": "短劇", "*": "Short Dramas" },
  "Earlier": { "zh-Hans": "更早", "zh-Hant": "更早", "*": "Earlier" },
  "Other": { "zh-Hans": "其他", "zh-Hant": "其他", "*": "Other" },
  "Comedy": { "zh-Hans": "喜剧", "zh-Hant": "喜劇", "*": "Comedy" },
  "Action": { "zh-Hans": "动作", "zh-Hant": "動作", "*": "Action" },
  "Monster": { "zh-Hans": "怪兽", "zh-Hant": "怪獸", "*": "Monster" },
  "War": { "zh-Hans": "战争", "zh-Hant": "戰爭", "*": "War" },
  "Romance": { "zh-Hans": "爱情", "zh-Hant": "愛情", "*": "Romance" },
  "Mystery": { "zh-Hans": "悬疑", "zh-Hant": "懸疑", "*": "Mystery" },
  "Wuxia": { "zh-Hans": "武侠", "zh-Hant": "武俠", "*": "Wuxia" },
  "Fantasy": { "zh-Hans": "奇幻", "zh-Hant": "奇幻", "*": "Fantasy" },
  "Sci-Fi": { "zh-Hans": "科幻", "zh-Hant": "科幻", "*": "Sci-Fi" },
  "Adventure": { "zh-Hans": "冒险", "zh-Hant": "冒險", "*": "Adventure" },
  "Crime & Police": { "zh-Hans": "警匪", "zh-Hant": "警匪", "*": "Crime & Police" },
  "Thriller": { "zh-Hans": "惊悚", "zh-Hant": "驚悚", "*": "Thriller" },
  "Crime": { "zh-Hans": "犯罪", "zh-Hant": "犯罪", "*": "Crime" },
  "Horror": { "zh-Hans": "恐怖", "zh-Hant": "恐怖", "*": "Horror" },
  "Drama": { "zh-Hans": "剧情", "zh-Hant": "劇情", "*": "Drama" },
  "Historical": { "zh-Hans": "历史", "zh-Hant": "歷史", "*": "Historical" },
  "Documentary": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentary" },
  "Biography": { "zh-Hans": "传记", "zh-Hant": "傳記", "*": "Biography" },
  "Musical": { "zh-Hans": "歌舞", "zh-Hant": "歌舞", "*": "Musical" },
  "Short Film": { "zh-Hans": "短片", "zh-Hant": "短片", "*": "Short Film" },
  "Sports": { "zh-Hans": "运动", "zh-Hant": "運動", "*": "Sports" },
  "Youth": { "zh-Hans": "青春", "zh-Hant": "青春", "*": "Youth" },
  "Costume": { "zh-Hans": "古装", "zh-Hant": "古裝", "*": "Costume" },
  "Urban": { "zh-Hans": "都市", "zh-Hant": "都市", "*": "Urban" },
  "Military": { "zh-Hans": "军旅", "zh-Hant": "軍旅", "*": "Military" },
  "Spy": { "zh-Hans": "谍战", "zh-Hant": "諜戰", "*": "Spy" },
  "Idol": { "zh-Hans": "偶像", "zh-Hant": "偶像", "*": "Idol" },
  "Time Travel": { "zh-Hans": "穿越", "zh-Hant": "穿越", "*": "Time Travel" },
  "Xianxia": { "zh-Hans": "仙侠", "zh-Hant": "仙俠", "*": "Xianxia" },
  "True Crime": { "zh-Hans": "罪案", "zh-Hant": "罪案", "*": "True Crime" },
  "Family": { "zh-Hans": "家庭", "zh-Hant": "家庭", "*": "Family" },
  "Period": { "zh-Hans": "年代", "zh-Hant": "年代", "*": "Period" },
  "Rural": { "zh-Hans": "农村", "zh-Hant": "農村", "*": "Rural" },
  "Action & Passion": { "zh-Hans": "热血", "zh-Hant": "熱血", "*": "Action & Passion" },
  "Inspirational": { "zh-Hans": "励志", "zh-Hant": "勵志", "*": "Inspirational" },
  "Xuanhuan": { "zh-Hans": "玄幻", "zh-Hant": "玄幻", "*": "Xuanhuan" },
  "Ancient Style": { "zh-Hans": "古风", "zh-Hant": "古風", "*": "Ancient Style" },
  "Motion Comic": { "zh-Hans": "动态漫", "zh-Hant": "動態漫", "*": "Motion Comic" },
  "School": { "zh-Hans": "校园", "zh-Hant": "校園", "*": "School" },
  "Magic": { "zh-Hans": "魔法", "zh-Hant": "魔法", "*": "Magic" },
  "Slice of Life": { "zh-Hans": "日常", "zh-Hant": "日常", "*": "Slice of Life" },
  "Healing": { "zh-Hans": "治愈", "zh-Hant": "治癒", "*": "Healing" },
  "Mecha": { "zh-Hans": "机战", "zh-Hant": "機戰", "*": "Mecha" },
  "Novel Adaptation": { "zh-Hans": "小说改", "zh-Hant": "小說改", "*": "Novel Adaptation" },
  "Game Adaptation": { "zh-Hans": "游戏改", "zh-Hant": "遊戲改", "*": "Game Adaptation" },
  "Manga Adaptation": { "zh-Hans": "漫画改", "zh-Hant": "漫畫改", "*": "Manga Adaptation" },
  "Tokusatsu": { "zh-Hans": "特摄", "zh-Hant": "特攝", "*": "Tokusatsu" },
  "Puppetry": { "zh-Hans": "布袋戏", "zh-Hant": "布袋戲", "*": "Puppetry" },
  "Dance": { "zh-Hans": "舞蹈", "zh-Hant": "舞蹈", "*": "Dance" },
  "Music": { "zh-Hans": "音乐", "zh-Hant": "音樂", "*": "Music" },
  "Relationships": { "zh-Hans": "情感", "zh-Hant": "情感", "*": "Relationships" },
  "Games": { "zh-Hans": "游戏", "zh-Hant": "遊戲", "*": "Games" },
  "Crosstalk": { "zh-Hans": "相声", "zh-Hant": "相聲", "*": "Crosstalk" },
  "Dating": { "zh-Hans": "婚恋", "zh-Hant": "婚戀", "*": "Dating" },
  "Fashion": { "zh-Hans": "时尚", "zh-Hant": "時尚", "*": "Fashion" },
  "Gala": { "zh-Hans": "晚会", "zh-Hant": "晚會", "*": "Gala" },
  "Interview": { "zh-Hans": "明星访谈", "zh-Hant": "明星訪談", "*": "Interview" },
  "Family & Kids": { "zh-Hans": "亲子", "zh-Hant": "親子", "*": "Family & Kids" },
  "Lifestyle": { "zh-Hans": "生活", "zh-Hant": "生活", "*": "Lifestyle" },
  "Culture": { "zh-Hans": "文化", "zh-Hant": "文化", "*": "Culture" },
  "Food": { "zh-Hans": "美食", "zh-Hant": "美食", "*": "Food" },
  "Travel": { "zh-Hans": "旅游", "zh-Hant": "旅遊", "*": "Travel" },
  "Puzzle & Quiz": { "zh-Hans": "益智", "zh-Hant": "益智", "*": "Puzzle & Quiz" },
  "Nature": { "zh-Hans": "自然", "zh-Hant": "自然", "*": "Nature" },
  "Exploration": { "zh-Hans": "探险", "zh-Hant": "探險", "*": "Exploration" },
  "People": { "zh-Hans": "人物", "zh-Hant": "人物", "*": "People" },
  "Universe": { "zh-Hans": "宇宙", "zh-Hant": "宇宙", "*": "Universe" },
  "Society": { "zh-Hans": "社会", "zh-Hant": "社會", "*": "Society" },
  "Science & Tech": { "zh-Hans": "科技", "zh-Hant": "科技", "*": "Science & Tech" },
  "Knowledge": { "zh-Hans": "知识", "zh-Hant": "知識", "*": "Knowledge" },
  "Theatrical": { "zh-Hans": "院线", "zh-Hant": "院線", "*": "Theatrical" },
  "Web Movie": { "zh-Hans": "网络电影", "zh-Hant": "網絡電影", "*": "Web Movie" },
  "Exclusive": { "zh-Hans": "独播", "zh-Hant": "獨播", "*": "Exclusive" },
  "HD Remastered": { "zh-Hans": "高清修复", "zh-Hant": "高清修復", "*": "HD Remastered" },
  "Cantonese": { "zh-Hans": "粤语", "zh-Hant": "粵語", "*": "Cantonese" },
  "Mandarin Dub": { "zh-Hans": "国配", "zh-Hant": "國配", "*": "Mandarin Dub" },
  "Comedy Hall": { "zh-Hans": "爆笑影厅", "zh-Hant": "爆笑影廳", "*": "Comedy Hall" },
  "HK Cinema Hall": { "zh-Hans": "港片影厅", "zh-Hant": "港片影廳", "*": "HK Cinema Hall" },
  "Art House Hall": { "zh-Hans": "文艺影厅", "zh-Hant": "文藝影廳", "*": "Art House Hall" },
  "Dark Room Hall": { "zh-Hans": "黑灯影厅", "zh-Hant": "黑燈影廳", "*": "Dark Room Hall" },
  "Youku Original": { "zh-Hans": "优酷出品", "zh-Hant": "優酷出品", "*": "Youku Original" },
  "Baoku Theater": { "zh-Hans": "人间宝酷", "zh-Hant": "人間寶酷", "*": "Baoku Theater" },
  "White Night Theater": { "zh-Hans": "白夜剧场", "zh-Hant": "白夜劇場", "*": "White Night Theater" },
  "Shenghua Theater": { "zh-Hans": "生花剧场", "zh-Hant": "生花劇場", "*": "Shenghua Theater" },
  "HK Drama Theater": { "zh-Hans": "港剧场", "zh-Hant": "港劇場", "*": "HK Drama Theater" },
  "Urban Theater": { "zh-Hans": "都市剧场", "zh-Hant": "都市劇場", "*": "Urban Theater" },
  "Family Theater": { "zh-Hans": "合家欢剧场", "zh-Hant": "合家歡劇場", "*": "Family Theater" },
  "TV Variety": { "zh-Hans": "电视综艺", "zh-Hant": "電視綜藝", "*": "TV Variety" },
  "Kuku Variety": { "zh-Hans": "酷酷综", "zh-Hant": "酷酷綜", "*": "Kuku Variety" },
  "Sweet Variety": { "zh-Hans": "小甜综", "zh-Hant": "小甜綜", "*": "Sweet Variety" },
  "Drama Variety": { "zh-Hans": "戏精剧场", "zh-Hant": "戲精劇場", "*": "Drama Variety" },
  "Mealtime Buddy": { "zh-Hans": "下饭搭子", "zh-Hant": "下飯搭子", "*": "Mealtime Buddy" },
  "Hormone Live": { "zh-Hans": "荷尔蒙现场", "zh-Hant": "荷爾蒙現場", "*": "Hormone Live" },
  "Laugh Out Loud": { "zh-Hans": "大笑特笑", "zh-Hant": "大笑特笑", "*": "Laugh Out Loud" },
  "Featured Tag": { "zh-Hans": "推荐标签", "zh-Hant": "推薦標籤", "*": "Featured Tag" },
  "Actors, topics and other tags of the selected channel": { "zh-Hans": "所选频道的演员、话题等标签", "zh-Hant": "所選頻道的演員、話題等標籤", "*": "Actors, topics and other tags of the selected channel" },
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
  var text = _mydea.text(value);
  if (!/^\d(?:\.\d)?$/.test(text)) return null;
  var num = _mydea.numberValue(text);
  return num != null && num > 0 && num <= 10 ? { value: num, text: num.toFixed(1) } : null;
}

function scopedValue(raw, channelKey) {
  var text = _mydea.text(raw);
  if (!text) return "";
  var prefix = channelKey + ":";
  if (text.indexOf(prefix) === 0) return text.slice(prefix.length);
  return text.indexOf(":") >= 0 ? "" : text;
}

function extractShowId(videoLink) {
  var raw = _mydea.text(videoLink);
  if (!raw) return "";
  var m = /[?&]s=([a-zA-Z0-9_-]+)/.exec(raw) || /\/id_([a-zA-Z0-9_-]+)\.html/.exec(raw);
  return m ? m[1] : "";
}

function showLink(showId, rawLink) {
  var existing = httpsUrl(rawLink);
  if (existing) return existing;
  return showId ? ("https://v.youku.com/v_nextstage/id_" + encodeURIComponent(showId) + ".html") : "https://www.youku.com/";
}

function mediaTypeFromLabel(label, fallback) {
  var s = cleanText(label);
  if (!s) return fallback || "tv";
  if (s.indexOf("电影") >= 0) return "movie";
  if (s.indexOf("电视剧") >= 0 || s.indexOf("综艺") >= 0 || s.indexOf("动漫") >= 0 ||
      s.indexOf("纪录片") >= 0 || s.indexOf("少儿") >= 0) return "tv";
  return fallback || "tv";
}

async function getJSON(url, params, headers) {
  var response = await _mydea.http.get(url, { headers: headers || DEFAULT_HEADERS, params: params });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Youku request failed (HTTP " + response.statusCode + ")");
  }
  var data = parseJSON(response.data);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid Youku response");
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
  var suffix = /[·•\-—–:：\s]*(?:第[0-9一二三四五六七八九十百]+[季部辑]|Season\s*\d+|S\d{1,2}|年番\d*|特别版|周年纪念版|纪念版|精编版|精简版|加长版|导演剪辑版|未删减版|纯享版|高光版|DVD版|先导片|重制版|3D版|修复版|重映版|普通话|粤语|国语)$/i;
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
    row.ratingText ? _mydea.rating("Youku", row.ratingText) : null,
  ]);
  var item = {
    id: "youku:" + row.id,
    sourceType: "youku",
    title: row.title,
    mediaType: row.mediaType === "movie" ? "movie" : "tv",
    link: row.link || "https://www.youku.com/",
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
    item.ratingSource = "Youku";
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

function normalizeCategoryItem(entry, mediaType, yearHint, genreHint) {
  if (!entry || typeof entry !== "object") return null;
  var name = cleanText(entry.title);
  var showId = extractShowId(entry.videoLink) || _mydea.text(entry.showId);
  if (!name || !showId) return null;

  var score = entry.summaryType === "SCORE" ? validScore(entry.summary) : null;
  var year = validYear(yearHint);
  var desc = cleanText(entry.subTitle);
  if (!desc && entry.summaryType !== "SCORE") {
    desc = cleanText(entry.summary);
  }

  return {
    id: showId,
    title: name,
    mediaType: mediaType,
    year: year,
    releaseDate: year ? String(year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: cleanText(genreHint),
    // The label can also be a promotion ("限免06集").
    tagline: /全|更新/.test(entry.summary) ? cleanText(entry.summary) : "",
    poster: httpsUrl(entry.img),
    backdrop: "",
    description: desc,
    cast: [],
    directors: [],
    link: showLink(showId, entry.videoLink),
    tmdbId: null,
  };
}

async function fetchCategoryItems(filterObj, page, size, mediaType, allowCrossType, yearHint, genreHint, context) {
  var paramsJson = JSON.stringify(filterObj);
  var cacheKey = SESSION_CACHE_PREFIX + paramsJson;
  var list = [];

  if (page === 1) {
    var firstRes = await getJSON(CATEGORY_URL, {
      params: paramsJson,
      optionRefresh: "1",
      pageNo: "1",
    });
    var fd1 = (firstRes.data && firstRes.data.filterData) || {};
    if (fd1.session && typeof fd1.session === "object") {
      _mydea.cache.set(cacheKey, JSON.stringify(fd1.session), 1800);
    }
    list = Array.isArray(fd1.listData) ? fd1.listData : [];
  } else {
    var sess = parseJSON(_mydea.cache.get(cacheKey));
    if (!sess || typeof sess !== "object") {
      var probeRes = await getJSON(CATEGORY_URL, {
        params: paramsJson,
        optionRefresh: "1",
        pageNo: "1",
      });
      var pfd = (probeRes.data && probeRes.data.filterData) || {};
      sess = pfd.session;
      if (sess && typeof sess === "object") {
        _mydea.cache.set(cacheKey, JSON.stringify(sess), 1800);
      }
    }
    if (!sess || typeof sess !== "object") return [];
    var pageRes = await getJSON(CATEGORY_URL, {
      session: JSON.stringify(sess),
      params: paramsJson,
      pageNo: String(page),
    });
    var fdN = (pageRes.data && pageRes.data.filterData) || {};
    if (fdN.session && typeof fdN.session === "object") {
      _mydea.cache.set(cacheKey, JSON.stringify(fdN.session), 1800);
    }
    list = Array.isArray(fdN.listData) ? fdN.listData : [];
  }

  var seen = {};
  var rows = [];
  for (var i = 0; i < list.length && rows.length < size; i++) {
    var row = normalizeCategoryItem(list[i], mediaType, yearHint, genreHint);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }
  return enrichWithTmdb(rows, allowCrossType, context);
}

const EXTRA_API_KEY = {
  movie_source: "source",
  movie_theatre: "movie_theatre",
  movie_brand: "brand",
  tv_status: "status",
  tv_theatre: "theatre",
  anime_completed: "completed",
  variety_status: "status",
  variety_theatre: "theatre",
  doco_company: "company",
};

export async function catalog(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "movie";
  var cfg = CATALOG_CHANNELS[channelKey] || CATALOG_CHANNELS.movie;
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(32, Math.max(1, _mydea.intValue(p.page_size) || 12));

  var filterObj = { type: cfg.type };
  var sortKey = _mydea.text(p.sort) || "hot";
  var sortVal = cfg.sort[sortKey];
  if (sortVal) filterObj.sort = sortVal;

  var areaVal = mapRegionValue(channelKey, p.area);
  if (areaVal) filterObj.main_area = areaVal;

  var genreVal = scopedValue(p.genre, channelKey);
  if (genreVal) filterObj.tags = genreVal;

  var yearVal = scopedValue(p.year, channelKey);
  if (yearVal) filterObj.year = yearVal;

  var payKey = _mydea.text(p.pay);
  var payVal = payKey ? cfg.pay[payKey] : "";
  if (payVal) filterObj.pay_type = payVal;

  cfg.extras.forEach(function (name) {
    var val = _mydea.text(p[name]);
    if (!val) return;
    var apiKey = EXTRA_API_KEY[name] || name;
    filterObj[apiKey] = val;
  });

  var tagVal = scopedValue(p.tag, channelKey);
  if (tagVal) filterObj.tag_label_name = tagVal;

  var yearHint = /^\d{4}$/.test(yearVal) ? yearVal : "";
  var genreHint = genreVal ? genreVal.split(",")[0] : "";
  return fetchCategoryItems(filterObj, page, size, cfg.mediaType, cfg.allowCrossType, yearHint, genreHint, context);
}

// The website changes its featured tags, so they come from the filter data of each channel.
export async function lookupTags(request) {
  var keyword = _mydea.text(request && request.keyword).toLowerCase();
  var channels = Object.keys(CATALOG_CHANNELS);
  var groups = await Promise.all(channels.map(async function (channelKey) {
    var cacheKey = "youku_tags_v1:" + channelKey;
    var tags = parseJSON(_mydea.cache.get(cacheKey));
    if (!Array.isArray(tags)) {
      var res = await getJSON(CATEGORY_URL, {
        params: JSON.stringify({ type: CATALOG_CHANNELS[channelKey].type }),
        optionRefresh: "1",
        pageNo: "1",
      });
      var rows = (((res.data || {}).filterData || {}).filter || {}).filterData || [];
      tags = [];
      rows.forEach(function (row) {
        (row.subFilter || []).forEach(function (option) {
          if (option.filterType === "tag_label_name" && option.value) tags.push(option.value);
        });
      });
      if (tags.length) _mydea.cache.set(cacheKey, JSON.stringify(tags), 86400);
    }
    var matches = tags.filter(function (tag) { return tag.toLowerCase().indexOf(keyword) >= 0; });
    if (!matches.length) return [];
    return [{ title: CATALOG_CHANNELS[channelKey].type, value: "", isGroup: true }].concat(
      matches.map(function (tag) { return { title: tag, value: channelKey + ":" + tag }; }));
  }));
  return [].concat.apply([], groups);
}

export async function ranking(params, context) {
  var p = params || {};
  var channelKey = _mydea.text(p.channel) || "tv";
  var cfg = RANK_CHANNELS[channelKey] || RANK_CHANNELS.tv;
  var board = _mydea.text(p.board) || "hot";
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(32, Math.max(1, _mydea.intValue(p.page_size) || 24));

  var filterObj = { type: cfg.type };
  var genreHint = "";

  if (board.indexOf("genre:") === 0) {
    var tagVal = board.slice(6);
    if (tagVal) {
      filterObj.tags = tagVal;
      genreHint = tagVal.split(",")[0];
    }
    if (channelKey === "tv" || channelKey === "movie") filterObj.sort = "7";
  } else if (board === "hot") {
    if (channelKey === "tv" || channelKey === "movie") filterObj.sort = "7";
  } else if (board === "play") {
    filterObj.sort = "2";
  } else if (board === "score") {
    filterObj.sort = "3";
  } else if (board === "new") {
    filterObj.sort = channelKey === "variety" ? "8" : "1";
  } else if (board === "free") {
    filterObj.pay_type = "0";
    if (channelKey === "tv" || channelKey === "movie") filterObj.sort = "7";
  } else if (board === "upcoming") {
    filterObj.status = "4";
  } else if (board === "theatrical") {
    filterObj.source = "1";
    filterObj.sort = "7";
  } else if (board === "web_movie") {
    filterObj.source = "0";
    filterObj.sort = "7";
  } else if (board === "comment") {
    filterObj.sort = "4";
  } else if (board === "collect") {
    filterObj.sort = "5";
  }

  return fetchCategoryItems(filterObj, page, size, cfg.mediaType, cfg.allowCrossType, "", genreHint, context);
}

function parsePeopleField(value, prefixPattern) {
  var text = cleanText(value).replace(prefixPattern, "").trim();
  if (!text) return [];
  return text.split(/[\s,，/、]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10);
}

function parseFeatureLine(feature) {
  var parts = cleanText(feature).split(/[·•]/).map(function (s) { return s.trim(); }).filter(Boolean);
  var year = null;
  var mediaType = "tv";
  var genre = "";
  for (var i = 0; i < parts.length; i++) {
    var seg = parts[i];
    if (!year && /^(?:19\d{2}|20\d{2})$/.test(seg)) {
      year = validYear(seg);
    } else if (/(?:电影|电视剧|综艺|动漫|纪录片|少儿)/.test(seg)) {
      mediaType = mediaTypeFromLabel(seg, mediaType);
      genre = seg;
    }
  }
  return { year: year, mediaType: mediaType, genre: genre };
}

function normalizeSearchCard(card) {
  var cd = card && card.commonData;
  if (!cd || typeof cd !== "object") return null;
  var showId = _mydea.text(cd.showId || cd.realShowId);
  var track = (((cd.action || {}).report || {}).trackInfo) || {};
  var name = cleanText((cd.titleDTO && cd.titleDTO.displayName) || track.object_title);
  if (!showId || !name) return null;

  var feat = parseFeatureLine(cd.feature);
  var poster = httpsUrl((cd.posterDTO && cd.posterDTO.vThumbUrl) || cd.thumbUrl);
  var score = validScore(cd.score);
  var directors = parsePeopleField(cd.director, /^导演[：:]\s*/);
  var cast = parsePeopleField(cd.notice, /^(?:演员|主演|嘉宾)[：:]\s*/);
  var desc = cleanText(cd.desc || cd.summary || cd.stripeBottom);

  return {
    id: showId,
    title: name,
    mediaType: feat.mediaType,
    year: feat.year,
    releaseDate: feat.year ? String(feat.year) : "",
    rating: score ? score.value : null,
    ratingText: score ? score.text : "",
    genre: feat.genre,
    tagline: cleanText(cd.stripeBottom),
    poster: poster,
    backdrop: "",
    description: desc,
    cast: cast,
    directors: directors,
    link: showLink(showId, ""),
    tmdbId: null,
  };
}

export async function search(params, context) {
  var p = params || {};
  var keyword = _mydea.text(p.query);
  if (!keyword) return [];
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(30, Math.max(1, _mydea.intValue(p.page_size) || 20));
  var needed = Math.min(100, page * size);
  var start = (page - 1) * size;
  if (start >= needed) return [];

  var seen = {};
  var rows = [];

  var data = await getJSON(SEARCH_URL, {
    keyword: keyword,
    pg: "1",
    pz: String(Math.max(20, needed)),
    site: "1",
  }, SEARCH_HEADERS);
  var cards = Array.isArray(data && data.pageComponentList) ? data.pageComponentList : [];
  for (var i = 0; i < cards.length && rows.length < needed; i++) {
    var row = normalizeSearchCard(cards[i]);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }

  if (rows.length < needed) {
    var filmData = await getJSON(SEARCH_URL, {
      keyword: keyword,
      pg: "1",
      pz: String(Math.max(30, needed)),
      site: "1",
      categories: "2007",
    }, SEARCH_HEADERS);
    var filmCards = Array.isArray(filmData && filmData.pageComponentList) ? filmData.pageComponentList : [];
    for (var j = 0; j < filmCards.length && rows.length < needed; j++) {
      var frow = normalizeSearchCard(filmCards[j]);
      if (frow && !seen[frow.id]) {
        seen[frow.id] = true;
        rows.push(frow);
      }
    }
  }

  return enrichWithTmdb(rows.slice(start, start + size), true, context);
}
