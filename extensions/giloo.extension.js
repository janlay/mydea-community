export const schemaVersion = 1;

export const title = "Giloo";

export const meta = {
  id: "giloo",
  name: "Giloo",
  description: "Giloo, rooted in Taiwan, champions festival films and issue-driven storytelling — uniting film lovers and creators in a vibrant community. Support independent cinema today!",
  version: "1.0",
  url: "https://giloo.ist/",
  domains: ["giloo.ist"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  lookup: {
    gilooSpotlights: "lookupSpotlights",
    gilooPeople: "lookupPeople",
  },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const SITE_ORIGIN = "https://giloo.ist";
const API_BASE = "https://api.giloo.ist";

const TMDB_MATCH_CACHE_PREFIX = "giloo_tmdb_v1:";
const SPOTLIGHT_LIST_CACHE_PREFIX = "giloo_spotlights_v1:";
const SPOTLIGHT_META_CACHE_PREFIX = "giloo_spotlight_meta_v1:";

function options(pairs) {
  return pairs.map(function (pair) {
    return { title: pair[0], value: pair[1] };
  });
}

const genreTagOptions = options([
  ["All", ""],
  ["Documentary", "371"],
  ["Drama", "402"],
  ["Shorts", "332"],
  ["Animation", "374"],
  ["Classics", "376"],
  ["Experimental", "333"],
  ["Video Art", "403"],
  ["Giloo Exclusive", "385"],
  ["Festivals & Awards", "460"],
  ["Society & Humanities", "453"],
  ["Biography", "454"],
  ["Asian Perspectives", "455"],
  ["Gender & Romance", "456"],
  ["Lifestyle", "457"],
  ["Nature & Science", "458"],
  ["Arts & Culture", "459"],
  ["Fantasy & Special Forms", "461"],
  ["Contemporary Issues", "462"],
]);

const sortOptions = options([
  ["Popular", "recommend"],
  ["Date Added: Newest", "release_desc"],
  ["Date Added: Oldest", "release_asc"],
  ["Release Year: Newest", "year_desc"],
  ["Release Year: Oldest", "year_asc"],
]);

const catalogAvailabilityOptions = options([
  ["All", "all"],
  ["Now Showing", "geo"],
  ["Rentals", "rentable"],
]);

const geoAvailabilityOptions = options([
  ["All", "all"],
  ["Available to Watch", "geo"],
]);

const festivalOptions = options([
  ["Golden Horse Awards", "8"],
  ["Golden Harvest Awards", "119"],
  ["Taipei Film Festival", "2"],
  ["Kaohsiung Film Festival", "41"],
  ["Cannes Film Festival", "61"],
  ["Taiwan International Documentary Festival", "23"],
  ["Taipei Golden Horse Film Festival", "30"],
  ["Berlin International Film Festival", "24"],
  ["Academy Awards (Oscars)", "94"],
  ["South Taiwan Film Festival", "35"],
  ["Busan International Film Festival", "31"],
  ["Fresh Wave International Short Film Festival", "184"],
  ["IDFA (International Documentary Film Festival Amsterdam)", "4"],
  ["Venice Film Festival", "9"],
  ["CPH:DOX", "33"],
  ["Women Make Waves Film Festival, Taiwan", "60"],
  ["New Taipei City Student Film Awards", "192"],
  ["Sundance Film Festival", "7"],
  ["International Film Festival Rotterdam", "32"],
  ["Annecy International Animated Film Festival", "149"],
  ["Kuan-Du Film Festival", "188"],
  ["Hot Docs Canadian International Documentary Festival", "6"],
  ["Taichung International Animation Festival", "189"],
  ["Hong Kong International Film Festival", "27"],
  ["FIRST International Film Festival", "29"],
  ["Taoyuan Film Festival", "118"],
  ["Visions du Réel", "97"],
  ["Clermont-Ferrand International Short Film Festival", "150"],
  ["DMZ International Documentary Film Festival", "17"],
  ["New Taipei City Documentary Film Award", "65"],
  ["Golden Bell Awards", "109"],
  ["Hong Kong Film Awards", "167"],
  ["Yamagata International Documentary Film Festival", "50"],
  ["Locarno International Film Festival", "52"],
]);

const COUNTRY_CODE_MAP = {
  TW: 11, JP: 18, HK: 32, CN: 5, KR: 9, SG: 35, MY: 33, MO: 77,
  VN: 63, ID: 49, MM: 62, NP: 53,
  US: 24, GB: 27, FR: 20, DE: 15, IT: 25, ES: 31, CA: 8, AU: 58,
  NL: 28, BE: 34, CH: 23, AT: 12, SE: 22, DK: 6, FI: 26, IE: 42,
  PL: 43, CZ: 64, SK: 65, PT: 29, GR: 89, IL: 59, UA: 51, RU: 45,
  LV: 37, SI: 36, AR: 56, CU: 38, EG: 75,
};

const SUPPORTED_REGIONS = Object.keys(COUNTRY_CODE_MAP);

const thisYear = new Date().getFullYear();
const yearOptions = Array.from({ length: Math.max(1, thisYear - 1979) }, function (_, i) {
  var y = String(thisYear - i);
  return { title: y, value: y };
});

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "genreTitle", title: "Genres", type: "text" },
  { key: "popularity", title: "Popularity", type: "number" },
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
    title: "Films",
    description: "Stream Asian independent cinema, festival winners, and classic films on Giloo. Documentaries and features from Golden Horse and TIDF to Berlin and Cannes.",
    icon: "square.grid.2x2",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "tag",
        title: "Genres",
        icon: "tag",
        type: "enumeration",
        defaultValue: "",
        enumOptions: genreTagOptions,
      },
      {
        name: "sort",
        title: "Sort",
        icon: "arrow.up.arrow.down",
        type: "enumeration",
        defaultValue: "recommend",
        enumOptions: sortOptions,
      },
      {
        name: "availability",
        title: "Availability",
        icon: "play.circle",
        type: "enumeration",
        defaultValue: "all",
        enumOptions: catalogAvailabilityOptions,
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_tag", title: "Genres", param: "tag" },
    ],
    defaultTitle: "Giloo · $_tag",
  },
  {
    function: "popular",
    title: "Popular Films",
    description: "Discover the latest popular films on Giloo and see what everyone’s watching right now.",
    icon: "flame",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "board",
        title: "Popular Films",
        icon: "star",
        type: "enumeration",
        defaultValue: "popular",
        required: true,
        enumOptions: options([
          ["Popular Films", "popular"],
          ["Featured Curations", "hero"],
        ]),
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_board", title: "Popular Films", param: "board" },
    ],
    defaultTitle: "Giloo · $_board",
  },
  {
    function: "festival",
    title: "Festivals & Awards",
    description: "Explore selected and award-winning documentaries and features from major film festivals on Giloo.",
    icon: "trophy",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "festival",
        title: "Festivals & Awards",
        icon: "trophy",
        type: "enumeration",
        defaultValue: "8",
        required: true,
        enumOptions: festivalOptions,
      },
      {
        name: "availability",
        title: "Availability",
        icon: "play.circle",
        type: "enumeration",
        defaultValue: "all",
        collapsed: true,
        enumOptions: geoAvailabilityOptions,
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_festival", title: "Festivals & Awards", param: "festival" },
    ],
    defaultTitle: "Giloo · $_festival",
  },
  {
    function: "spotlight",
    title: "Giloo Spotlight",
    description: "Giloo presents curated programs, director spotlights, and collaborations with film festivals, cultural institutions, and notable figures—alongside film criticism and in-depth features on Asian and global cinema.",
    icon: "rectangle.stack",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "spotlight_shortcut",
        title: "Curations",
        icon: "list.bullet",
        type: "enumeration",
        shortcut: "spotlight",
        lookup: "gilooSpotlights",
        hide: true,
      },
      {
        name: "spotlight",
        title: "Spotlights",
        icon: "sparkles",
        type: "input",
        defaultValue: "66992",
        required: true,
        paste: true,
        lookup: "gilooSpotlights",
        placeholder: "Spotlight ID or Giloo URL",
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_spotlight", title: "Spotlights", param: "spotlight" },
    ],
    defaultTitle: "$_spotlight",
  },
  {
    function: "regionYear",
    title: "Country & Year",
    description: "Browse documentaries and features on Giloo by country or release year.",
    icon: "globe",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "mode",
        title: "Filter",
        icon: "line.3.horizontal.decrease.circle",
        type: "enumeration",
        defaultValue: "country",
        required: true,
        enumOptions: options([
          ["Country", "country"],
          ["Year", "year"],
        ]),
      },
      {
        name: "region",
        title: "Country",
        icon: "globe",
        type: "region",
        defaultValue: "TW",
        regions: SUPPORTED_REGIONS,
        belongTo: { paramName: "mode", value: ["country"] },
      },
      {
        name: "year",
        title: "Year",
        icon: "calendar",
        type: "enumeration",
        defaultValue: String(thisYear),
        enumOptions: yearOptions,
        belongTo: { paramName: "mode", value: ["year"] },
      },
      {
        name: "availability",
        title: "Availability",
        icon: "play.circle",
        type: "enumeration",
        defaultValue: "all",
        collapsed: true,
        enumOptions: geoAvailabilityOptions,
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_mode", title: "Filter", param: "mode" },
    ],
    defaultTitle: "Giloo · $_mode",
  },
  {
    function: "people",
    title: "People",
    description: "Browse filmographies by director, cast, and crew on Giloo.",
    icon: "person.2",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "person",
        title: "People",
        icon: "person",
        type: "input",
        required: true,
        paste: true,
        lookup: "gilooPeople",
        placeholder: "Person name, ID, or Giloo URL",
      },
      {
        name: "availability",
        title: "Availability",
        icon: "play.circle",
        type: "enumeration",
        defaultValue: "all",
        collapsed: true,
        enumOptions: geoAvailabilityOptions,
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_person", title: "People", param: "person" },
    ],
    defaultTitle: "$_person",
  },
  {
    function: "search",
    title: "Search",
    description: "Search films, spotlights, people",
    icon: "magnifyingglass",
    resultType: "movie",
    preserveOrder: true,
    params: [
      {
        name: "query",
        title: "Search",
        type: "input",
        required: true,
        placeholder: "Search films, spotlights, people",
      },
      {
        name: "availability",
        title: "Availability",
        icon: "play.circle",
        type: "enumeration",
        defaultValue: "all",
        collapsed: true,
        enumOptions: geoAvailabilityOptions,
      },
    ].concat(pagingParams(20)),
  },
];

export const translation = {
  "Giloo": { "*": "Giloo" },
  "Giloo, rooted in Taiwan, champions festival films and issue-driven storytelling — uniting film lovers and creators in a vibrant community. Support independent cinema today!": {
    "zh-Hant": "Giloo 是來自台灣的影音平台，以影展與議題策展為導向，致力於打造影迷與創作者的共同社群。邀請你以行動支持獨立電影，讓多元故事被看見！",
    "zh-Hans": "Giloo 是来自台湾的影音平台，以影展与议题策展为导向，致力于打造影迷与创作者的共同社群。邀请你以行动支持独立电影，让多元故事被看见！",
    "*": "Giloo, rooted in Taiwan, champions festival films and issue-driven storytelling — uniting film lovers and creators in a vibrant community. Support independent cinema today!",
  },
  "Stream Asian independent cinema, festival winners, and classic films on Giloo. Documentaries and features from Golden Horse and TIDF to Berlin and Cannes.": {
    "zh-Hant": "線上看亞洲獨立電影、影展得獎作品與經典電影。從金馬、TIDF 到柏林、坎城，精選來自亞洲與世界各地的紀錄片和劇情片。",
    "zh-Hans": "在线看亚洲独立电影、影展获奖作品与经典电影。从金马、TIDF 到柏林、戛纳，精选来自亚洲与世界各地的纪录片和剧情片。",
    "*": "Stream Asian independent cinema, festival winners, and classic films on Giloo. Documentaries and features from Golden Horse and TIDF to Berlin and Cannes.",
  },
  "Discover the latest popular films on Giloo and see what everyone’s watching right now.": {
    "zh-Hant": "Giloo 近期熱門電影一覽，看看大家最近都在看什麼。",
    "zh-Hans": "Giloo 近期热门电影一览，看看大家最近都在看什么。",
    "*": "Discover the latest popular films on Giloo and see what everyone’s watching right now.",
  },
  "Explore selected and award-winning documentaries and features from major film festivals on Giloo.": {
    "zh-Hant": "探索 Giloo 各大影展入選與得獎的紀錄片與劇情片。",
    "zh-Hans": "探索 Giloo 各大影展入选与获奖的纪录片与剧情片。",
    "*": "Explore selected and award-winning documentaries and features from major film festivals on Giloo.",
  },
  "Giloo presents curated programs, director spotlights, and collaborations with film festivals, cultural institutions, and notable figures—alongside film criticism and in-depth features on Asian and global cinema.": {
    "zh-Hant": "Giloo 定期推出線上策展與導演特輯，並攜手影展、文化機構及名人策劃片單，搭配影評與深度專欄，帶你探索院線之外的亞洲與世界電影。",
    "zh-Hans": "Giloo 定期推出线上策展与导演特辑，并携手影展、文化机构及名人策划片单，搭配影评与深度专栏，带你探索院线之外的亚洲与世界电影。",
    "*": "Giloo presents curated programs, director spotlights, and collaborations with film festivals, cultural institutions, and notable figures—alongside film criticism and in-depth features on Asian and global cinema.",
  },
  "Browse documentaries and features on Giloo by country or release year.": {
    "zh-Hant": "依國家或年份瀏覽 Giloo 的紀錄片與劇情片。",
    "zh-Hans": "按国家或年份浏览 Giloo 的纪录片与剧情片。",
    "*": "Browse documentaries and features on Giloo by country or release year.",
  },
  "Browse filmographies by director, cast, and crew on Giloo.": {
    "zh-Hant": "依導演與製作團隊瀏覽 Giloo 電影作品。",
    "zh-Hans": "按导演与制作团队浏览 Giloo 电影作品。",
    "*": "Browse filmographies by director, cast, and crew on Giloo.",
  },
  "Max Concurrency": { "zh-Hant": "最大並發數", "zh-Hans": "最大并发数", "*": "Max Concurrency" },
  "Films": { "zh-Hant": "電影", "zh-Hans": "电影", "*": "Films" },
  "Popular Films": { "zh-Hant": "社群熱門", "zh-Hans": "社群热门", "*": "Popular Films" },
  "Featured Curations": { "zh-Hant": "精選策展", "zh-Hans": "精选策展", "*": "Featured Curations" },
  "Festivals & Awards": { "zh-Hant": "影展與獎項", "zh-Hans": "影展与奖项", "*": "Festivals & Awards" },
  "Giloo Spotlight": { "*": "Giloo Spotlight" },
  "Curations": { "zh-Hant": "策展", "zh-Hans": "策展", "*": "Curations" },
  "Spotlights": { "zh-Hant": "主題", "zh-Hans": "主题", "*": "Spotlights" },
  "Country & Year": { "zh-Hant": "國家與年份", "zh-Hans": "国家与年份", "*": "Country & Year" },
  "Country": { "zh-Hant": "國家", "zh-Hans": "国家", "*": "Country" },
  "Year": { "zh-Hant": "年份", "zh-Hans": "年份", "*": "Year" },
  "People": { "zh-Hant": "人物", "zh-Hans": "人物", "*": "People" },
  "Search": { "zh-Hant": "搜尋", "zh-Hans": "搜索", "*": "Search" },
  "Search films, spotlights, people": {
    "zh-Hant": "搜尋電影、主題、人物",
    "zh-Hans": "搜索电影、主题、人物",
    "*": "Search films, spotlights, people",
  },
  "Spotlight ID or Giloo URL": {
    "zh-Hant": "主題 ID 或 Giloo 連結",
    "zh-Hans": "主题 ID 或 Giloo 链接",
    "*": "Spotlight ID or Giloo URL",
  },
  "Person name, ID, or Giloo URL": {
    "zh-Hant": "人物名稱、ID 或 Giloo 連結",
    "zh-Hans": "人物名称、ID 或 Giloo 链接",
    "*": "Person name, ID, or Giloo URL",
  },
  "Filter": { "zh-Hant": "篩選", "zh-Hans": "筛选", "*": "Filter" },
  "Genres": { "zh-Hant": "類型", "zh-Hans": "类型", "*": "Genres" },
  "Sort": { "zh-Hant": "排序", "zh-Hans": "排序", "*": "Sort" },
  "Availability": { "zh-Hant": "放映", "zh-Hans": "放映", "*": "Availability" },
  "All": { "zh-Hant": "全部", "zh-Hans": "全部", "*": "All" },
  "Now Showing": { "zh-Hant": "開放觀影", "zh-Hans": "开放观影", "*": "Now Showing" },
  "Available to Watch": { "zh-Hant": "開放觀影", "zh-Hans": "开放观影", "*": "Available to Watch" },
  "Rentals": { "zh-Hant": "單片租借", "zh-Hans": "单片租借", "*": "Rentals" },
  "Popular": { "zh-Hant": "熱門", "zh-Hans": "热门", "*": "Popular" },
  "Date Added: Newest": { "zh-Hant": "上架時間 新 - 舊", "zh-Hans": "上架时间 新 - 旧", "*": "Date Added: Newest" },
  "Date Added: Oldest": { "zh-Hant": "上架時間 舊 - 新", "zh-Hans": "上架时间 旧 - 新", "*": "Date Added: Oldest" },
  "Release Year: Newest": { "zh-Hant": "發行時間 新 - 舊", "zh-Hans": "发行时间 新 - 旧", "*": "Release Year: Newest" },
  "Release Year: Oldest": { "zh-Hant": "發行時間 舊 - 新", "zh-Hans": "发行时间 旧 - 新", "*": "Release Year: Oldest" },
  "Title": { "zh-Hant": "標題", "zh-Hans": "标题", "*": "Title" },
  "Popularity": { "zh-Hant": "熱門", "zh-Hans": "热门", "*": "Popularity" },
  "Page": { "zh-Hant": "頁碼", "zh-Hans": "页码", "*": "Page" },
  "Page Size": { "zh-Hant": "每頁數量", "zh-Hans": "每页数量", "*": "Page Size" },

  "Documentary": { "zh-Hant": "紀錄片", "zh-Hans": "纪录片", "*": "Documentary" },
  "Drama": { "zh-Hant": "劇情片", "zh-Hans": "剧情片", "*": "Drama" },
  "Shorts": { "zh-Hant": "短片", "zh-Hans": "短片", "*": "Shorts" },
  "Animation": { "zh-Hant": "動畫", "zh-Hans": "动画", "*": "Animation" },
  "Classics": { "zh-Hant": "經典片", "zh-Hans": "经典片", "*": "Classics" },
  "Experimental": { "zh-Hant": "實驗", "zh-Hans": "实验", "*": "Experimental" },
  "Video Art": { "zh-Hant": "錄像藝術", "zh-Hans": "录像艺术", "*": "Video Art" },
  "Giloo Exclusive": { "zh-Hant": "Giloo 獨家", "zh-Hans": "Giloo 独家", "*": "Giloo Exclusive" },
  "Society & Humanities": { "zh-Hant": "社會人文", "zh-Hans": "社会人文", "*": "Society & Humanities" },
  "Biography": { "zh-Hant": "傳記", "zh-Hans": "传记", "*": "Biography" },
  "Asian Perspectives": { "zh-Hant": "亞洲視野", "zh-Hans": "亚洲视野", "*": "Asian Perspectives" },
  "Gender & Romance": { "zh-Hant": "性別及愛情", "zh-Hans": "性别及爱情", "*": "Gender & Romance" },
  "Lifestyle": { "zh-Hant": "生活風格", "zh-Hans": "生活风格", "*": "Lifestyle" },
  "Nature & Science": { "zh-Hant": "自然科普", "zh-Hans": "自然科普", "*": "Nature & Science" },
  "Arts & Culture": { "zh-Hant": "藝術文化", "zh-Hans": "艺术文化", "*": "Arts & Culture" },
  "Fantasy & Special Forms": { "zh-Hant": "奇幻及特殊形式", "zh-Hans": "奇幻及特殊形式", "*": "Fantasy & Special Forms" },
  "Contemporary Issues": { "zh-Hant": "時事", "zh-Hans": "时事", "*": "Contemporary Issues" },

  "Golden Horse Awards": { "zh-Hant": "金馬獎", "zh-Hans": "金马奖", "*": "Golden Horse Awards" },
  "Golden Harvest Awards": { "zh-Hant": "金穗獎", "zh-Hans": "金穗奖", "*": "Golden Harvest Awards" },
  "Taipei Film Festival": { "zh-Hant": "台北電影節", "zh-Hans": "台北电影节", "*": "Taipei Film Festival" },
  "Kaohsiung Film Festival": { "zh-Hant": "高雄電影節", "zh-Hans": "高雄电影节", "*": "Kaohsiung Film Festival" },
  "Cannes Film Festival": { "zh-Hant": "坎城影展", "zh-Hans": "戛纳电影节", "*": "Cannes Film Festival" },
  "Taiwan International Documentary Festival": { "zh-Hant": "台灣國際紀錄片影展", "zh-Hans": "台湾国际纪录片影展", "*": "Taiwan International Documentary Festival" },
  "Taipei Golden Horse Film Festival": { "zh-Hant": "金馬影展", "zh-Hans": "台北金马影展", "*": "Taipei Golden Horse Film Festival" },
  "Berlin International Film Festival": { "zh-Hant": "柏林影展", "zh-Hans": "柏林国际电影节", "*": "Berlin International Film Festival" },
  "Academy Awards (Oscars)": { "zh-Hant": "奧斯卡金像獎", "zh-Hans": "奥斯卡金像奖", "*": "Academy Awards (Oscars)" },
  "South Taiwan Film Festival": { "zh-Hant": "南方影展", "zh-Hans": "南方影展", "*": "South Taiwan Film Festival" },
  "Busan International Film Festival": { "zh-Hant": "釜山國際影展", "zh-Hans": "釜山国际电影节", "*": "Busan International Film Festival" },
  "Fresh Wave International Short Film Festival": { "zh-Hant": "鮮浪潮國際短片節", "zh-Hans": "鲜浪潮国际短片节", "*": "Fresh Wave International Short Film Festival" },
  "IDFA (International Documentary Film Festival Amsterdam)": { "zh-Hant": "IDFA阿姆斯特丹國際紀錄片影展", "zh-Hans": "阿姆斯特丹国际纪录片电影节", "*": "IDFA (International Documentary Film Festival Amsterdam)" },
  "Venice Film Festival": { "zh-Hant": "威尼斯國際影展", "zh-Hans": "威尼斯电影节", "*": "Venice Film Festival" },
  "CPH:DOX": { "zh-Hant": "CPH:DOX哥本哈根國際紀錄片影展", "zh-Hans": "哥本哈根国际纪录片电影节", "*": "CPH:DOX" },
  "Women Make Waves Film Festival, Taiwan": { "zh-Hant": "台灣國際女性影展", "zh-Hans": "台湾国际女性影展", "*": "Women Make Waves Film Festival, Taiwan" },
  "New Taipei City Student Film Awards": { "zh-Hant": "新北市學生影像新星獎", "zh-Hans": "新北市学生影像新星奖", "*": "New Taipei City Student Film Awards" },
  "Sundance Film Festival": { "zh-Hant": "日舞影展", "zh-Hans": "圣丹斯电影节", "*": "Sundance Film Festival" },
  "International Film Festival Rotterdam": { "zh-Hant": "鹿特丹國際影展", "zh-Hans": "鹿特丹国际电影节", "*": "International Film Festival Rotterdam" },
  "Annecy International Animated Film Festival": { "zh-Hant": "安錫國際動畫影展", "zh-Hans": "安锡国际动画电影节", "*": "Annecy International Animated Film Festival" },
  "Kuan-Du Film Festival": { "zh-Hant": "關渡電影節", "zh-Hans": "关渡电影节", "*": "Kuan-Du Film Festival" },
  "Hot Docs Canadian International Documentary Festival": { "zh-Hant": "Hot Docs加拿大國際紀錄片影展", "zh-Hans": "加拿大国际纪录片节", "*": "Hot Docs Canadian International Documentary Festival" },
  "Taichung International Animation Festival": { "zh-Hant": "台中國際動畫影展", "zh-Hans": "台中国际动画影展", "*": "Taichung International Animation Festival" },
  "Hong Kong International Film Festival": { "zh-Hant": "香港國際電影節", "zh-Hans": "香港国际电影节", "*": "Hong Kong International Film Festival" },
  "FIRST International Film Festival": { "zh-Hant": "西寧FIRST青年電影展", "zh-Hans": "西宁FIRST青年电影展", "*": "FIRST International Film Festival" },
  "Taoyuan Film Festival": { "zh-Hant": "桃園電影節", "zh-Hans": "桃园电影节", "*": "Taoyuan Film Festival" },
  "Visions du Réel": { "zh-Hant": "瑞士 Visions du Réel 真實影展", "zh-Hans": "真实影展 (瑞士)", "*": "Visions du Réel" },
  "Clermont-Ferrand International Short Film Festival": { "zh-Hant": "法國克萊蒙費宏短片影展", "zh-Hans": "克莱蒙费朗国际短片电影节", "*": "Clermont-Ferrand International Short Film Festival" },
  "DMZ International Documentary Film Festival": { "zh-Hant": "DMZ國際紀錄片影展", "zh-Hans": "DMZ国际纪录片电影节", "*": "DMZ International Documentary Film Festival" },
  "New Taipei City Documentary Film Award": { "zh-Hant": "新北市紀錄片獎", "zh-Hans": "新北市纪录片奖", "*": "New Taipei City Documentary Film Award" },
  "Golden Bell Awards": { "zh-Hant": "金鐘獎", "zh-Hans": "金钟奖", "*": "Golden Bell Awards" },
  "Hong Kong Film Awards": { "zh-Hant": "香港電影金像獎", "zh-Hans": "香港电影金像奖", "*": "Hong Kong Film Awards" },
  "Yamagata International Documentary Film Festival": { "zh-Hant": "山形國際紀錄片影展", "zh-Hans": "山形国际纪录片电影节", "*": "Yamagata International Documentary Film Festival" },
  "Locarno International Film Festival": { "zh-Hant": "盧卡諾影展", "zh-Hans": "洛迦诺国际电影节", "*": "Locarno International Film Festival" },
};

const SITE_LANGS = {
  "en-US": {
    apiLang: "en-US",
    prefix: "",
    tmdbLang: "en-US",
    filmCount: "{n} films",
    filmCountOne: "{n} film",
    groups: { featured: "Featured Curations", popular: "Popular", latest: "Latest Curations" },
  },
  "zh-TW": {
    apiLang: "zh-TW",
    prefix: "/zh-TW",
    tmdbLang: "zh-TW",
    filmCount: "{n} 部電影",
    filmCountOne: "{n} 部電影",
    groups: { featured: "精選策展", popular: "熱門精選", latest: "最新策展" },
  },
  "zh-CN": {
    apiLang: "zh-CN",
    prefix: "/zh-CN",
    tmdbLang: "zh-CN",
    filmCount: "{n} 部电影",
    filmCountOne: "{n} 部电影",
    groups: { featured: "精选策展", popular: "热门精选", latest: "最新策展" },
  },
};

function resolveSiteLang(context) {
  var locale = _mydea.text(context && context.locale).replace(/_/g, "-").toLowerCase();
  if (!locale) return SITE_LANGS["en-US"];
  if (locale.indexOf("zh-hant") === 0 || locale === "zh-tw" || locale === "zh-hk" || locale === "zh-mo") {
    return SITE_LANGS["zh-TW"];
  }
  if (locale === "zh" || locale.indexOf("zh-") === 0) {
    return SITE_LANGS["zh-CN"];
  }
  return SITE_LANGS["en-US"];
}

function formatFilmCount(langInfo, count) {
  var tmpl = count === 1 ? langInfo.filmCountOne : langInfo.filmCount;
  return tmpl.replace("{n}", String(count));
}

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
  return _mydea.text(value).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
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

function normalizeForCompare(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[\s·•:：\-—–_,.，。!！?？'"“”‘’《》()（）\[\]【】\/~～]+/g, "");
}

function stripEditionSuffix(rawTitle) {
  var text = cleanText(rawTitle);
  if (!text) return "";
  return text
    .replace(/[（(][^）)]*(?:restored|remastered|only available in|修復|修复|數位|数字|僅供|仅供|版|版本|導演|导演|4K|HD)[^）)]*[）)]/gi, " ")
    .replace(/\s+/g, " ")
    .trim() || text;
}

async function postAPI(path, body, langInfo) {
  var response = await _mydea.http.post(API_BASE + path, JSON.stringify(body || {}), {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      lang: langInfo.apiLang,
      Origin: SITE_ORIGIN,
      Referer: SITE_ORIGIN + "/",
    },
  });
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("Giloo request failed (HTTP " + response.statusCode + ")");
  }
  var parsed = parseJSON(response.data);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid Giloo response");
  }
  if (parsed.status && parsed.status !== "SUCCESS") {
    throw new Error(_mydea.text(parsed.message) || "Giloo API error");
  }
  return parsed.data;
}

function episodeLink(id, shareLink, langInfo) {
  var raw = httpsUrl(shareLink);
  if (raw && raw.indexOf(SITE_ORIGIN + "/") === 0) return raw;
  return SITE_ORIGIN + langInfo.prefix + "/episodes/" + encodeURIComponent(String(id));
}

function normalizeEpisode(ep, langInfo) {
  if (!ep || typeof ep !== "object") return null;
  var id = _mydea.intValue(ep.id);
  if (!id) return null;
  if (ep.status === "no_video" && !ep.duration && !validYear(ep.year)) return null;
  if (ep.status === "no_video" && cleanText(ep.description).length <= 3) return null;

  var titleText = cleanText(ep.title || ep.title_zh_tw || ep.title_en_us);
  if (!titleText) return null;

  var altTitle = "";
  if (langInfo.apiLang === "en-US") {
    altTitle = cleanText(ep.title_zh_tw);
  } else {
    altTitle = cleanText(ep.title_en_us);
  }
  if (altTitle === titleText) altTitle = "";

  var year = validYear(ep.year);
  var cover = httpsUrl(ep.cover_url || ep.cover_url_medium || ep.cover_master_url);
  var poster = httpsUrl(ep.poster_img_url) || cover;
  var desc = cleanText(ep.description || ep.story);

  var genreParts = [];
  if (Array.isArray(ep.tags)) {
    for (var i = 0; i < ep.tags.length; i++) {
      var tg = cleanText(ep.tags[i] && (ep.tags[i].title || ep.tags[i].name));
      if (tg) genreParts.push(tg);
    }
  }
  if (genreParts.length === 0 && Array.isArray(ep.countries)) {
    for (var j = 0; j < ep.countries.length; j++) {
      var cn = cleanText(ep.countries[j] && ep.countries[j].name);
      if (cn) genreParts.push(cn);
    }
  }

  var directors = [];
  if (Array.isArray(ep.directors)) {
    for (var k = 0; k < ep.directors.length; k++) {
      var dn = cleanText(ep.directors[k] && ep.directors[k].name);
      if (dn) directors.push(dn);
    }
  }

  var watched = _mydea.numberValue(ep.watched_number || ep.watched_count);

  return {
    id: String(id),
    title: titleText,
    altTitle: altTitle,
    year: year,
    poster: poster,
    backdrop: cover,
    description: desc,
    genre: genreParts.slice(0, 3).join(" / "),
    directors: directors,
    popularity: watched != null && watched > 0 ? watched : null,
    link: episodeLink(id, ep.share_link, langInfo),
  };
}

function tmdbCandidateYear(item) {
  var date = _mydea.text(item && (item.release_date || item.first_air_date));
  return date.length >= 4 ? validYear(date.slice(0, 4)) : null;
}

function pickBestTmdbMovie(results, queryTitles, rowYear) {
  if (!Array.isArray(results) || results.length === 0) return null;
  var targets = queryTitles.map(normalizeForCompare).filter(Boolean);
  if (targets.length === 0) return null;

  var best = null;
  var bestScore = -1;
  for (var i = 0; i < results.length && i < 12; i++) {
    var cand = results[i];
    if (!cand || !cand.id) continue;

    var candTitles = [cand.title, cand.original_title].map(normalizeForCompare).filter(Boolean);
    var titleScore = 0;
    for (var j = 0; j < candTitles.length; j++) {
      var ct = candTitles[j];
      for (var k = 0; k < targets.length; k++) {
        var qt = targets[k];
        if (ct === qt) {
          titleScore = Math.max(titleScore, 100);
        } else if (ct.indexOf(qt) === 0 || qt.indexOf(ct) === 0) {
          var ratio = Math.min(ct.length, qt.length) / Math.max(ct.length, qt.length);
          if (ratio >= 0.6) titleScore = Math.max(titleScore, 65 + Math.round(ratio * 25));
        } else if (ct.indexOf(qt) >= 0 || qt.indexOf(ct) >= 0) {
          var subRatio = Math.min(ct.length, qt.length) / Math.max(ct.length, qt.length);
          if (subRatio >= 0.7) titleScore = Math.max(titleScore, 50 + Math.round(subRatio * 20));
        }
      }
    }
    if (titleScore === 0) continue;

    var candYear = tmdbCandidateYear(cand);
    var yearScore = 0;
    if (rowYear && candYear) {
      var diff = Math.abs(candYear - rowYear);
      if (diff === 0) yearScore = 30;
      else if (diff === 1) yearScore = 22;
      else if (diff === 2) yearScore = 10;
      else if (diff > 3) yearScore = -45;
      else yearScore = -15;
    } else if (rowYear && !candYear) {
      yearScore = -10;
    }

    var pop = _mydea.numberValue(cand.popularity) || 0;
    var popBonus = Math.min(8, Math.log(pop + 1) * 1.5);
    var total = titleScore + yearScore + popBonus - i * 0.5;
    if (total > bestScore) {
      bestScore = total;
      best = cand;
    }
  }
  return bestScore >= 75 ? _mydea.intValue(best.id) : null;
}

async function searchTmdbMovie(queryTitle, allTitles, rowYear, tmdbLang, memo) {
  var key = tmdbLang + ":" + queryTitle + ":" + (rowYear || "");
  var results;
  if (memo && Object.prototype.hasOwnProperty.call(memo, key)) {
    results = memo[key];
  } else {
    var res = await _mydea.callTMDBAPI("/search/movie", {
      params: { query: queryTitle, language: tmdbLang, page: 1 },
    });
    results = res && !res.error && Array.isArray(res.results) ? res.results : [];
    if (memo) memo[key] = results;
  }
  return pickBestTmdbMovie(results, allTitles, rowYear);
}

async function resolveTmdbForRow(row, langInfo, memo) {
  if (!row || !row.id || !row.title) return null;
  var cacheKey = TMDB_MATCH_CACHE_PREFIX + row.id;
  var cached = _mydea.text(_mydea.cache.get(cacheKey));
  if (cached) {
    if (cached === "-") return null;
    var cachedId = _mydea.intValue(cached);
    if (cachedId) return cachedId;
  }

  var baseTitle = stripEditionSuffix(row.title);
  var titles = [row.title];
  if (baseTitle && baseTitle !== row.title) titles.push(baseTitle);
  if (row.altTitle) {
    titles.push(row.altTitle);
    var altBase = stripEditionSuffix(row.altTitle);
    if (altBase && altBase !== row.altTitle) titles.push(altBase);
  }

  var found = await searchTmdbMovie(baseTitle || row.title, titles, row.year, langInfo.tmdbLang, memo);
  if (!found && row.altTitle) {
    var altLang = langInfo.apiLang === "en-US" ? "zh-TW" : "en-US";
    found = await searchTmdbMovie(stripEditionSuffix(row.altTitle) || row.altTitle, titles, row.year, altLang, memo);
  }

  if (found) {
    _mydea.cache.set(cacheKey, String(found), 1209600);
    return found;
  }
  _mydea.cache.set(cacheKey, "-", 86400);
  return null;
}

function toMediaItem(row, tmdbId) {
  var item = {
    id: "giloo:" + row.id,
    sourceType: "giloo",
    title: row.title,
    mediaType: "movie",
    link: row.link,
  };
  if (tmdbId != null) item.tmdbId = tmdbId;
  if (row.altTitle) item.originalTitle = row.altTitle;
  if (row.year) item.releaseDate = String(row.year);
  if (row.poster) item.poster = row.poster;
  if (row.backdrop) item.backdrop = row.backdrop;
  if (row.description) item.description = row.description;
  if (row.genre) item.genreTitle = row.genre;
  if (row.popularity != null) item.popularity = row.popularity;
  if (row.directors && row.directors.length > 0) item.directors = row.directors;
  return _mydea.mediaItem(item);
}

async function mapAndEnrich(rawEpisodes, langInfo, context) {
  var list = Array.isArray(rawEpisodes) ? rawEpisodes : [];
  var seen = {};
  var rows = [];
  for (var i = 0; i < list.length; i++) {
    var row = normalizeEpisode(list[i], langInfo);
    if (row && !seen[row.id]) {
      seen[row.id] = true;
      rows.push(row);
    }
  }

  var startedAt = Date.now();
  var rawDeadline = context && typeof context.deadlineMs === "number" ? context.deadlineMs : 0;
  var deadlineAt = rawDeadline > 1e12 ? rawDeadline : (rawDeadline > 0 ? startedAt + rawDeadline : 0);
  var memo = {};
  var items = [];
  for (var j = 0; j < rows.length; j++) {
    var tmdbId = null;
    if (!(deadlineAt > 0 && Date.now() >= deadlineAt - 3000)) {
      try {
        tmdbId = await resolveTmdbForRow(rows[j], langInfo, memo);
      } catch (_) {
        tmdbId = null;
      }
    }
    items.push(toMediaItem(rows[j], tmdbId));
  }
  return items;
}

function paging(params, defaultSize, maxSize) {
  var p = params || {};
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var limit = Math.min(maxSize || 48, Math.max(1, _mydea.intValue(p.page_size) || defaultSize || 20));
  return { page: page, limit: limit };
}

function parseNumericId(input, pattern) {
  var raw = _mydea.text(input).trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return _mydea.intValue(raw);
  if (pattern) {
    var m = pattern.exec(raw);
    if (m) return _mydea.intValue(m[1]);
  }
  return null;
}

export async function catalog(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var pg = paging(p, 20, 48);
  var avail = _mydea.text(p.availability) || "all";
  var body = {
    sort: _mydea.text(p.sort) || "recommend",
    page: pg.page,
    limit: pg.limit,
    enable_geo: avail === "geo",
  };
  var tagId = _mydea.intValue(p.tag);
  if (tagId) body.tag_id = tagId;
  if (avail === "rentable") body.rentable = true;

  var data = await postAPI("/v2/collections/getFilms", body, langInfo);
  return mapAndEnrich(data && data.episodes, langInfo, context);
}

export async function popular(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var board = _mydea.text(p.board) || "popular";
  var pg = paging(p, 20, 48);

  var items;
  if (board === "hero") {
    var hero = await postAPI("/v2/playlists/getHeroPlaylist", {}, langInfo);
    items = (hero && Array.isArray(hero.data)) ? hero.data : [];
  } else {
    var pop = await postAPI("/v2/episodes/getPopularEpisodes", {}, langInfo);
    items = (pop && Array.isArray(pop.items)) ? pop.items : [];
  }
  var start = (pg.page - 1) * pg.limit;
  return mapAndEnrich(items.slice(start, start + pg.limit), langInfo, context);
}

export async function festival(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var festId = _mydea.intValue(p.festival) || 8;
  var pg = paging(p, 20, 48);
  var avail = _mydea.text(p.availability) || "all";

  var data = await postAPI("/v2/collections/getFilmsByFestival", {
    festival_meta_id: festId,
    page: pg.page,
    limit: pg.limit,
    enable_geo: avail === "geo",
  }, langInfo);
  return mapAndEnrich(data && data.episodes, langInfo, context);
}

export async function spotlight(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var raw = _mydea.text(p.spotlight);
  var id = parseNumericId(raw, /\/(?:topics|spotlights|playlists)\/(\d+)/i);
  if (!id) {
    if (!raw) return [];
    var found = await postAPI("/v2/playlists/searchSpotlights", { query: raw, page: 1, limit: 5 }, langInfo);
    var hits = (found && Array.isArray(found.data)) ? found.data : [];
    for (var i = 0; i < hits.length; i++) {
      if (hits[i] && hits[i].id) {
        id = _mydea.intValue(hits[i].id);
        break;
      }
    }
  }
  if (!id) return [];

  var pg = paging(p, 20, 48);
  var data = await postAPI("/v2/episodes/getEpisodesBySpotlightId", {
    id: id,
    page: pg.page,
    limit: pg.limit,
  }, langInfo);
  return mapAndEnrich(data && data.data, langInfo, context);
}

export async function regionYear(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var mode = _mydea.text(p.mode) || "country";
  var pg = paging(p, 20, 48);
  var enableGeo = _mydea.text(p.availability) === "geo";

  if (mode === "year") {
    var year = validYear(p.year) || thisYear;
    var yData = await postAPI("/v2/collections/getFilmsByYear", {
      year: year,
      page: pg.page,
      limit: pg.limit,
      enable_geo: enableGeo,
    }, langInfo);
    return mapAndEnrich(yData && yData.episodes, langInfo, context);
  }

  var code = _mydea.text(p.region).toUpperCase() || "TW";
  var countryId = COUNTRY_CODE_MAP[code] || COUNTRY_CODE_MAP.TW;
  var cData = await postAPI("/v2/collections/getFilmsByCountry", {
    country_id: countryId,
    page: pg.page,
    limit: pg.limit,
    enable_geo: enableGeo,
  }, langInfo);
  return mapAndEnrich(cData && cData.episodes, langInfo, context);
}

export async function people(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var raw = _mydea.text(p.person);
  if (!raw) return [];

  var personId = parseNumericId(raw, /\/browse\/people\/(\d+)/i);
  if (!personId) {
    var res = await postAPI("/v2/search/searchByType", {
      type: "people",
      query: raw,
      page: 1,
      limit: 5,
      enable_geo: false,
    }, langInfo);
    var hits = (res && Array.isArray(res.data)) ? res.data : [];
    if (hits.length > 0 && hits[0] && hits[0].id) {
      personId = _mydea.intValue(hits[0].id);
    }
  }
  if (!personId) return [];

  var pg = paging(p, 20, 48);
  var enableGeo = _mydea.text(p.availability) === "geo";
  var data = await postAPI("/v2/collections/getFilmsByPeople", {
    people_id: personId,
    page: pg.page,
    limit: pg.limit,
    enable_geo: enableGeo,
  }, langInfo);
  return mapAndEnrich(data && data.episodes, langInfo, context);
}

export async function search(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var keyword = _mydea.text(p.query).trim();
  if (!keyword) return [];

  var pg = paging(p, 20, 48);
  var enableGeo = _mydea.text(p.availability) === "geo";
  var data = await postAPI("/v2/search/searchByType", {
    type: "episode",
    query: keyword,
    page: pg.page,
    limit: pg.limit,
    enable_geo: enableGeo,
  }, langInfo);
  return mapAndEnrich(data && data.data, langInfo, context);
}

function spotlightCandidate(item, langInfo) {
  if (!item || !item.id) return null;
  var t = cleanText(item.title);
  if (!t) return null;
  var count = _mydea.intValue(item.episode_count || item.video_count);
  var out = { title: t, value: String(item.id) };
  if (count && count > 0) out.subtitle = formatFilmCount(langInfo, count);
  var img = httpsUrl(item.cover_url);
  if (img) out.image = img;
  return out;
}

export async function lookupSpotlights(request, context) {
  var langInfo = resolveSiteLang(context);
  var kw = cleanText(request && request.keyword);

  var numericId = parseNumericId(kw, /\/(?:topics|spotlights|playlists)\/(\d+)/i);
  if (numericId) {
    var metaKey = SPOTLIGHT_META_CACHE_PREFIX + langInfo.apiLang + ":" + numericId;
    var cachedMeta = parseJSON(_mydea.cache.get(metaKey));
    if (cachedMeta && cachedMeta.title) {
      return [{ title: cachedMeta.title, value: kw }];
    }
    try {
      var detail = await postAPI("/v2/playlists/getSpotlight", { id: numericId }, langInfo);
      var titleText = cleanText(detail && detail.title);
      if (titleText) {
        _mydea.cache.set(metaKey, JSON.stringify({ title: titleText }), 21600);
        return [{ title: titleText, value: kw }];
      }
    } catch (_) {
      return [];
    }
    return [];
  }

  if (kw) {
    var res = await postAPI("/v2/playlists/searchSpotlights", { query: kw, page: 1, limit: 25 }, langInfo);
    var hits = (res && Array.isArray(res.data)) ? res.data : [];
    var out = [];
    for (var i = 0; i < hits.length; i++) {
      var c = spotlightCandidate(hits[i], langInfo);
      if (c) out.push(c);
    }
    return out;
  }

  var cacheKey = SPOTLIGHT_LIST_CACHE_PREFIX + langInfo.apiLang;
  var cached = parseJSON(_mydea.cache.get(cacheKey));
  if (Array.isArray(cached) && cached.length > 0) return cached;

  var results = await Promise.all([
    postAPI("/v2/playlists/getTopicHubSpotlights", { page: 1, limit: 10 }, langInfo).catch(function () { return []; }),
    postAPI("/v2/playlists/getSpotlightsByAlgorithm", { algorithm: "popular_topic", page: 1, limit: 20 }, langInfo).catch(function () { return null; }),
    postAPI("/v2/playlists/getSpotlightsByAlgorithm", { algorithm: "latest_topic", page: 1, limit: 20 }, langInfo).catch(function () { return null; }),
  ]);

  var hubList = Array.isArray(results[0]) ? results[0] : [];
  var popList = (results[1] && Array.isArray(results[1].data)) ? results[1].data : [];
  var latestList = (results[2] && Array.isArray(results[2].data)) ? results[2].data : [];

  var seen = {};
  var merged = [];

  function appendGroup(groupLabel, list) {
    var items = [];
    for (var k = 0; k < list.length; k++) {
      var cand = spotlightCandidate(list[k], langInfo);
      if (cand && !seen[cand.value]) {
        seen[cand.value] = true;
        items.push(cand);
      }
    }
    if (items.length > 0) {
      merged.push({ title: groupLabel, value: "", isGroup: true });
      for (var m = 0; m < items.length; m++) merged.push(items[m]);
    }
  }

  appendGroup(langInfo.groups.featured, hubList);
  appendGroup(langInfo.groups.popular, popList);
  appendGroup(langInfo.groups.latest, latestList);

  if (merged.length > 0) {
    _mydea.cache.set(cacheKey, JSON.stringify(merged), 21600);
  }
  return merged;
}

export async function lookupPeople(request, context) {
  var langInfo = resolveSiteLang(context);
  var kw = cleanText(request && request.keyword);
  if (!kw) return [];

  var numericId = parseNumericId(kw, /\/browse\/people\/(\d+)/i);
  if (numericId) {
    try {
      var pData = await postAPI("/v2/collections/getFilmsByPeople", {
        people_id: numericId,
        page: 1,
        limit: 1,
        enable_geo: false,
      }, langInfo);
      var name = cleanText(pData && pData.profile && pData.profile.name);
      if (name) {
        var total = _mydea.intValue(pData && pData.total);
        var entry = { title: name, value: kw };
        if (total && total > 0) entry.subtitle = formatFilmCount(langInfo, total);
        return [entry];
      }
    } catch (_) {
      return [];
    }
    return [];
  }

  var res = await postAPI("/v2/search/searchByType", {
    type: "people",
    query: kw,
    page: 1,
    limit: 20,
    enable_geo: false,
  }, langInfo);
  var hits = (res && Array.isArray(res.data)) ? res.data : [];
  var out = [];
  for (var i = 0; i < hits.length; i++) {
    var h = hits[i];
    if (!h || !h.id) continue;
    var n = cleanText(h.name);
    if (!n) continue;
    var cand = { title: n, value: String(h.id) };
    var av = httpsUrl(h.avatar_url);
    if (av) cand.image = av;
    out.push(cand);
  }
  return out;
}
