export const schemaVersion = 1;

export const title = "CathayPlay";

export const meta = {
  id: "cathayplay",
  name: "CathayPlay",
  description: "The only streaming platform dedicated to independent East Asian cinema",
  version: "1.0",
  url: "https://cathayplay.com/",
  icon: "cathayplay.png",
  domains: ["cathayplay.com"],
};

export const capabilities = {
  query: true,
  search: { query: "search", type: "media" },
  lookup: {
    cathayplayCurations: "lookupCurations",
    cathayplayDirectors: "lookupDirectors",
    cathayplayTags: "lookupTags",
  },
  uses: ["tmdb"],
};

export const config = [
  { name: "concurrentRequests", title: "Max Concurrency", type: "count", defaultValue: 2 },
];

const SITE_ORIGIN = "https://cathayplay.com";
const DEFAULT_HEADERS = {
  Accept: "text/html,application/json;q=0.9,*/*;q=0.8",
  Referer: "https://cathayplay.com/",
};

const CATALOG_CACHE_PREFIX = "cp_catalog_v1:";
const ALT_FILMS_CACHE_PREFIX = "cp_alt_films_v1:";
const CURATION_LIST_CACHE_PREFIX = "cp_curation_list_v1:";
const CURATION_FILMS_CACHE_PREFIX = "cp_curation_films_v1:";
const HOME_SECTIONS_CACHE_PREFIX = "cp_home_v1:";
const TMDB_MATCH_CACHE_PREFIX = "cp_tmdb_v1:";

const CATALOG_TTL_SECS = 21600;
const CURATION_TTL_SECS = 21600;
const HOME_TTL_SECS = 3600;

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

const categoryOptions = options([
  ["All Categories", ""],
  ["Non-Fiction", "Non-Fiction"],
  ["Fiction", "Fiction"],
  ["Female Director", "Female Director"],
  ["Anthropology Film", "Anthropology Film"],
  ["Experiment", "Experiment"],
  ["LGBTQIA+", "LGBTQIA+"],
  ["Animation", "Animation"],
  ["And More...", "And More..."],
  ["Coming soon", "Coming soon"],
]);

const yearOptions = options([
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
  ["2000s", "2000s"],
  ["1990s", "1990s"],
  ["1980s", "1980s"],
]);

const sortOptions = options([
  ["Date", "date"],
  ["Year", "year_desc"],
  ["Title A-Z", "az"],
]);

const curationProgramOptions = scopedOptions([
  ["FIRST Selections", "festival-focus/first-international-film-festival", ["festival-focus"]],
  ["TGHFF Selections", "festival-focus/tghff-selections", ["festival-focus"]],
  ["Berlinale Selections", "festival-focus/berlinale", ["festival-focus"]],
  ["Busan International Film Festival (BIFF)", "festival-focus/biff-selections", ["festival-focus"]],
  ["Beijing Independent Film Festival (BIFF)", "festival-focus/biff", ["festival-focus"]],
  ["CIFF Selections", "festival-focus/ciff", ["festival-focus"]],
  ["Cinéma du Réel Selections", "festival-focus/cinema-du-reel", ["festival-focus"]],
  ["DMZ Docs Selections", "festival-focus/dmz-docs-selections", ["festival-focus"]],
  ["Golden Harvest Awards Selections", "festival-focus/golden-harvest", ["festival-focus"]],
  ["IDFA Selections", "festival-focus/idfa-selections", ["festival-focus"]],
  ["Locarno Selections", "festival-focus/locarno-selections", ["festival-focus"]],
  ["PYIFF Selections", "festival-focus/pyiff-selections", ["festival-focus"]],
  ["IFFR Selections", "festival-focus/rotterdam-iffr", ["festival-focus"]],
  ["SIFF Selections", "festival-focus/shanghai-iff", ["festival-focus"]],
  ["South Taiwan Film Festival Selections", "festival-focus/south-taiwan-film-festival-selections", ["festival-focus"]],
  ["TIDF Selections", "festival-focus/tidf", ["festival-focus"]],
  ["VIFF Selections", "festival-focus/venice-international-film-festival", ["festival-focus"]],
  ["Yunfest Selections", "festival-focus/yunfest", ["festival-focus"]],

  ["Mothers, Mothers, Mothers", "curated-lists/mothers-mothers-mothers", ["curated-lists"]],
  ["Echoes from Afar: A Global Touring Program of Chinese Independent Cinema, February 2026", "curated-lists/echoes-from-afar", ["curated-lists"]],
  ["Beyond the Assembly Line: Restructuring the East Asian Labor Landscape", "curated-lists/beyond-the-assembly-line-restructuring-the-east-asian-labor-", ["curated-lists"]],
  ["Beyond the Family: Existential Moments in Southeast Asian Cinema", "curated-lists/beyond-the-family-existential-moments-in-southeast-asian-cin", ["curated-lists"]],
  ["Between Here and There: Fluid Dwellings", "curated-lists/between-here-and-there-fluid-dwellings", ["curated-lists"]],
  ["The Body as Battlefield – A Program on Body Politics", "curated-lists/body-politics", ["curated-lists"]],
  ["Development Below, Lives Above", "curated-lists/development-below-lives-above", ["curated-lists"]],
  ["Dongzhi: A Season of Togetherness", "curated-lists/dongzhi-a-season-of-togetherness", ["curated-lists"]],
  ["All I Want for Christmas Is a Good Film", "curated-lists/christmas-tales-winter-escapes", ["curated-lists"]],
  ["11.11: Double the Stories", "curated-lists/1111-double-the-stories", ["curated-lists"]],
  ["Faltering Bodies, Unfinished Lives: A Program on Failure and Becoming", "curated-lists/faltering-bodies-unfinished-lives", ["curated-lists"]],
  ["Halloween Special: Strange Tales & Forbidden Secrets", "curated-lists/halloween-special-strange-tales-forbidden-secrets", ["curated-lists"]],
  ["How Film Develops Memory: 16mm, 8mm, and the Ghost of the Image", "curated-lists/how-film-develops-memory-16mm-8mm-and-the-ghost-of-the-image", ["curated-lists"]],
  ["Living Elsewhere", "curated-lists/living-elsewhere", ["curated-lists"]],
  ["Millennium Cities: Visual Memories of Urban and Rural China", "curated-lists/millennium-cities", ["curated-lists"]],
  ["No Place for Youth – Struggles and Departures of a Generation", "curated-lists/no-place-for-youth", ["curated-lists"]],
  ["Religion in Independent Cinema: The Religious Landscape of Contemporary China", "curated-lists/religion-in-independent-cinema", ["curated-lists"]],
  ["Seeing the Nonhuman: The Gaze of Animals, Objects, and Ghosts", "curated-lists/seeing-the-nonhuman", ["curated-lists"]],
  ["Stories That Say What We Can’t", "curated-lists/some-stories-make-us-feel-less-alone", ["curated-lists"]],
  ["Specters of the Image", "curated-lists/specters-of-the-image", ["curated-lists"]],
  ["The Adult World: Not Suitable for Children?", "curated-lists/the-adult-world-not-suitable-for-children", ["curated-lists"]],
  ["The Female Gaze – “Body and Camera: An Exploration of Contemporary Chinese Women’s Independent Filmmaking”", "curated-lists/the-female-gaze-body-and-camera-an-exploration-of-contempora", ["curated-lists"]],
  ["The Limits of Seeing: Images, Noise, and the Unrecorded", "curated-lists/the-limits-of-seeing-images-noise-and-the-unrecorded", ["curated-lists"]],
  ["Things Didn’t Go According to Plan", "curated-lists/things-didnt-go-according-to-plan", ["curated-lists"]],
  ["Unfinished Journeys Home: Diaspora, Migration and the Redefinition of Home", "curated-lists/unfinished-journeys-home-diaspora-migration-and-the-redefini", ["curated-lists"]],
  ["Wandering, Memory, and the Reconstruction of Identity", "curated-lists/wandering-memory-and-the-reconstruction-of-identity", ["curated-lists"]],
  ["What Happens After Nora Leaves: Departure, Drifting, and New Nomadism of East Asian Women", "curated-lists/what-happens-after-nora-leaves", ["curated-lists"]],
  ["What on Earth Are Fathers Doing?", "curated-lists/what-on-earth-are-fathers-doing", ["curated-lists"]],
  ["Women Passing Through an Era——Images of the Feminization of Poverty in China", "curated-lists/women-passing-through-an-eraimages-of-the-feminization-of-po", ["curated-lists"]],
  ["Working Class Goes to Heaven", "curated-lists/working-class-goes-to-heaven", ["curated-lists"]],

  ["Made in Malaysia", "special-programs/made-in-malaysia", ["special-programs"]],
  ["Our Selves on Screen: A Global Chinese Queer Film Showcase", "special-programs/our-selves-on-screen", ["special-programs"]],
], "group");

const commonFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "releaseDate", title: "Year", type: "text" },
  { key: "genreTitle", title: "Category", type: "text" },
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
    title: "All Films",
    description: "Browse CathayPlay films by category, year, tag, director, and sort order.",
    icon: "square.grid.2x2",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "category",
        title: "Category",
        icon: "folder",
        type: "enumeration",
        defaultValue: "",
        enumOptions: categoryOptions,
      },
      {
        name: "year",
        title: "Year",
        icon: "calendar",
        type: "enumeration",
        defaultValue: "",
        enumOptions: yearOptions,
      },
      {
        name: "sort",
        title: "Sort by",
        icon: "arrow.up.arrow.down",
        type: "enumeration",
        defaultValue: "date",
        enumOptions: sortOptions,
      },
      {
        name: "tag",
        title: "Tags",
        icon: "tag",
        type: "input",
        defaultValue: "",
        collapsed: true,
        lookup: "cathayplayTags",
        placeholder: "Explore our collection of film tags",
      },
      {
        name: "director",
        title: "Directors",
        icon: "person",
        type: "input",
        defaultValue: "",
        collapsed: true,
        lookup: "cathayplayDirectors",
      },
    ].concat(pagingParams(24)),
    variables: [
      { name: "_category", title: "Category", param: "category" },
    ],
    defaultTitle: "CathayPlay · $_category",
  },
  {
    function: "featured",
    title: "Featured",
    description: "Browse CathayPlay homepage selections including Recently Added, Trending, New Voices, Talent Spotlight, and Rediscovery.",
    icon: "sparkles",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "section",
        title: "Featured",
        icon: "star",
        type: "enumeration",
        defaultValue: "recently-added",
        required: true,
        enumOptions: options([
          ["Recently Added", "recently-added"],
          ["Trending", "trending"],
          ["New Voices", "staff-picks"],
          ["Talent Spotlight", "talent-spotlight"],
          ["Rediscovery", "rediscovery"],
          ["All", "all"],
        ]),
      },
    ].concat(pagingParams(20)),
    variables: [
      { name: "_section", title: "Featured", param: "section" },
    ],
    defaultTitle: "CathayPlay · $_section",
  },
  {
    function: "curation",
    title: "Curation",
    description: "CathayPlay approaches cinema through curation — not algorithms. Our films are organized through themes, festivals, and special programs, offering multiple ways to engage with independent Asian cinema.",
    icon: "rectangle.stack",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "group",
        title: "Curation",
        icon: "square.stack.3d.up",
        type: "enumeration",
        defaultValue: "festival-focus",
        required: true,
        enumOptions: options([
          ["Festival Focus", "festival-focus"],
          ["Curated Lists", "curated-lists"],
          ["Special Programs", "special-programs"],
        ]),
      },
      {
        name: "program",
        title: "Curated Lists",
        icon: "list.bullet.rectangle",
        type: "enumeration",
        defaultValue: "festival-focus/first-international-film-festival",
        required: true,
        enumOptions: curationProgramOptions,
      },
      {
        name: "custom_program",
        title: "Other Program",
        icon: "link",
        type: "input",
        defaultValue: "",
        collapsed: true,
        paste: true,
        lookup: "cathayplayCurations",
        placeholder: "Curation slug or CathayPlay URL",
      },
    ].concat(pagingParams(24)),
    variables: [
      { name: "_program", title: "Curated Lists", param: "program" },
    ],
    defaultTitle: "$_program",
  },
  {
    function: "director",
    title: "Directors",
    description: "Browse films by director on CathayPlay.",
    icon: "person.2",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "director_shortcut",
        title: "Directors",
        icon: "person.2",
        type: "enumeration",
        shortcut: "director",
        lookup: "cathayplayDirectors",
        hide: true,
      },
      {
        name: "director",
        title: "Directors",
        icon: "person",
        type: "input",
        required: true,
        paste: true,
        lookup: "cathayplayDirectors",
        placeholder: "Director name or CathayPlay URL",
      },
      {
        name: "sort",
        title: "Sort by",
        icon: "arrow.up.arrow.down",
        type: "enumeration",
        defaultValue: "year_desc",
        enumOptions: sortOptions,
      },
    ].concat(pagingParams(24)),
    variables: [
      { name: "_director", title: "Directors", param: "director" },
    ],
    defaultTitle: "$_director",
  },
  {
    function: "tag",
    title: "Tags",
    description: "Explore our collection of film tags",
    icon: "tag",
    resultType: "movie",
    preserveOrder: true,
    cacheTtlInDays: 1,
    filters: commonFilters,
    params: [
      {
        name: "tag_shortcut",
        title: "Tags",
        icon: "tag",
        type: "enumeration",
        shortcut: "tag",
        lookup: "cathayplayTags",
        hide: true,
      },
      {
        name: "tag",
        title: "Tags",
        icon: "number",
        type: "input",
        required: true,
        lookup: "cathayplayTags",
        placeholder: "Explore our collection of film tags",
      },
      {
        name: "sort",
        title: "Sort by",
        icon: "arrow.up.arrow.down",
        type: "enumeration",
        defaultValue: "date",
        enumOptions: sortOptions,
      },
    ].concat(pagingParams(24)),
    variables: [
      { name: "_tag", title: "Tags", param: "tag" },
    ],
    defaultTitle: "CathayPlay · $_tag",
  },
  {
    function: "search",
    title: "Search",
    description: "Search films, posts, and more",
    icon: "magnifyingglass",
    resultType: "movie",
    preserveOrder: true,
    params: [
      {
        name: "query",
        title: "Search query",
        type: "input",
        required: true,
        placeholder: "Search films, posts, and more",
      },
      {
        name: "category",
        title: "Category",
        icon: "folder",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        enumOptions: categoryOptions,
      },
      {
        name: "year",
        title: "Year",
        icon: "calendar",
        type: "enumeration",
        defaultValue: "",
        collapsed: true,
        enumOptions: yearOptions,
      },
    ].concat(pagingParams(20)),
  },
];

export const translation = {
  "CathayPlay": { "*": "CathayPlay" },
  "The only streaming platform dedicated to independent East Asian cinema": {
    "zh-Hans": "唯一致力于独立华语电影的电影平台",
    "zh-Hant": "唯一致力於獨立華語電影的電影平台",
    "ja": "中国インディペンデント映画専門のストリーミングプラットフォーム",
    "ko": "중국 독립영화 전문 스트리밍 플랫폼",
    "*": "The only streaming platform dedicated to independent East Asian cinema",
  },
  "Browse CathayPlay films by category, year, tag, director, and sort order.": {
    "zh-Hans": "按分类、年份、标签、导演与排序浏览 CathayPlay 全部影片。",
    "zh-Hant": "按分類、年份、標籤、導演與排序瀏覽 CathayPlay 全部影片。",
    "ja": "カテゴリー、年、タグ、監督、並べ替え順で CathayPlay の全作品を閲覧します。",
    "ko": "카테고리, 연도, 태그, 감독 및 정렬 기준으로 CathayPlay 전체 영화를 탐색합니다.",
    "*": "Browse CathayPlay films by category, year, tag, director, and sort order.",
  },
  "Browse CathayPlay homepage selections including Recently Added, Trending, New Voices, Talent Spotlight, and Rediscovery.": {
    "zh-Hans": "浏览 CathayPlay 首页精选：最新上架、热门影片、编辑推荐、焦点影人与遗珠。",
    "zh-Hant": "瀏覽 CathayPlay 首頁精選：最新上架、熱門影片、編輯推薦、焦點影人與遺珠。",
    "ja": "最近追加、人気作品、スタッフのおすすめ、フォーカス映画制作者、遺物などの注目作品を閲覧します。",
    "ko": "최근 추가, 인기 영화, 에디터 추천, 포커스 필름메이커, 유물 등 추천작을 탐색합니다.",
    "*": "Browse CathayPlay homepage selections including Recently Added, Trending, New Voices, Talent Spotlight, and Rediscovery.",
  },
  "CathayPlay approaches cinema through curation — not algorithms. Our films are organized through themes, festivals, and special programs, offering multiple ways to engage with independent Asian cinema.": {
    "zh-Hans": "CathayPlay 以策展而非算法理解电影。我们通过主题选集、影展脉络与特别策划，提供多种进入华语与亚洲独立电影的观看路径。",
    "zh-Hant": "CathayPlay 以策展而非算法理解電影。我們通過主題選集、影展脈絡與特別策劃，提供多種進入華語與亞洲獨立電影的觀看路徑。",
    "*": "CathayPlay approaches cinema through curation — not algorithms. Our films are organized through themes, festivals, and special programs, offering multiple ways to engage with independent Asian cinema.",
  },
  "Browse films by director on CathayPlay.": {
    "zh-Hans": "按导演浏览 CathayPlay 影片。",
    "zh-Hant": "按導演瀏覽 CathayPlay 影片。",
    "ja": "監督別に CathayPlay の作品を閲覧します。",
    "ko": "감독별로 CathayPlay 영화를 탐색합니다.",
    "*": "Browse films by director on CathayPlay.",
  },
  "Explore our collection of film tags": {
    "zh-Hans": "探索我们的影片标签集合",
    "zh-Hant": "探索我們的影片標籤集合",
    "ja": "映画タグコレクションを探索",
    "ko": "영화 태그 컬렉션 탐색",
    "*": "Explore our collection of film tags",
  },
  "Max Concurrency": {
    "zh-Hans": "最大并发数",
    "zh-Hant": "最大並發數",
    "ja": "最大同時リクエスト数",
    "ko": "최대 동시 요청 수",
    "*": "Max Concurrency",
  },
  "All Films": {
    "zh-Hans": "全部影片",
    "zh-Hant": "全部影片",
    "ja": "全作品",
    "ko": "전체 영화",
    "*": "All Films",
  },
  "Featured": {
    "zh-Hans": "精选",
    "zh-Hant": "精選",
    "ja": "注目作品",
    "ko": "추천작",
    "*": "Featured",
  },
  "Curation": {
    "zh-Hans": "策展",
    "zh-Hant": "策展",
    "ja": "キュレーション",
    "ko": "큐레이션",
    "*": "Curation",
  },
  "Directors": {
    "zh-Hans": "导演",
    "zh-Hant": "導演",
    "ja": "監督",
    "ko": "감독",
    "*": "Directors",
  },
  "Tags": {
    "zh-Hans": "标签",
    "zh-Hant": "標籤",
    "ja": "タグ",
    "ko": "태그",
    "*": "Tags",
  },
  "Search": {
    "zh-Hans": "搜索",
    "zh-Hant": "搜尋",
    "ja": "検索",
    "ko": "검색",
    "*": "Search",
  },
  "Search query": {
    "zh-Hans": "搜索关键词",
    "zh-Hant": "搜尋關鍵詞",
    "ja": "検索キーワード",
    "ko": "검색어",
    "*": "Search query",
  },
  "Search films, posts, and more": {
    "zh-Hans": "搜索影片、文章等内容",
    "zh-Hant": "搜尋影片、文章等內容",
    "ja": "作品、記事などを検索",
    "ko": "영화, 기사 등 검색",
    "*": "Search films, posts, and more",
  },
  "Category": {
    "zh-Hans": "分类",
    "zh-Hant": "分類",
    "ja": "カテゴリー",
    "ko": "카테고리",
    "*": "Category",
  },
  "All Categories": {
    "zh-Hans": "全部分类",
    "zh-Hant": "全部分類",
    "ja": "すべてのカテゴリー",
    "ko": "모든 카테고리",
    "*": "All Categories",
  },
  "Sort by": {
    "zh-Hans": "排序",
    "zh-Hant": "排序",
    "ja": "並べ替え",
    "ko": "정렬",
    "*": "Sort by",
  },
  "Date": {
    "zh-Hans": "按日期",
    "zh-Hant": "按日期",
    "ja": "日付順",
    "ko": "날짜순",
    "*": "Date",
  },
  "Title A-Z": {
    "zh-Hans": "按标题 A-Z",
    "zh-Hant": "按標題 A-Z",
    "ja": "タイトル順（A–Z）",
    "ko": "제목순(A–Z)",
    "*": "Title A-Z",
  },
  "Year": {
    "zh-Hans": "年份",
    "zh-Hant": "年份",
    "ja": "年",
    "ko": "연도",
    "*": "Year",
  },
  "Title": {
    "zh-Hans": "标题",
    "zh-Hant": "標題",
    "ja": "タイトル",
    "ko": "제목",
    "*": "Title",
  },
  "All": {
    "zh-Hans": "全部",
    "zh-Hant": "全部",
    "ja": "すべて",
    "ko": "전체",
    "*": "All",
  },
  "Page": {
    "zh-Hans": "页码",
    "zh-Hant": "頁碼",
    "ja": "ページ",
    "ko": "페이지",
    "*": "Page",
  },
  "Page Size": {
    "zh-Hans": "每页数量",
    "zh-Hant": "每頁數量",
    "ja": "1ページの件数",
    "ko": "페이지당 개수",
    "*": "Page Size",
  },
  "Recently Added": {
    "zh-Hans": "最新上架",
    "zh-Hant": "最新上架",
    "ja": "最近追加",
    "ko": "최근 추가",
    "*": "Recently Added",
  },
  "Trending": {
    "zh-Hans": "热门影片",
    "zh-Hant": "熱門影片",
    "ja": "人気作品",
    "ko": "인기 영화",
    "*": "Trending",
  },
  "New Voices": {
    "zh-Hans": "编辑推荐",
    "zh-Hant": "編輯推薦",
    "ja": "スタッフのおすすめ",
    "ko": "에디터 추천",
    "*": "New Voices",
  },
  "Talent Spotlight": {
    "zh-Hans": "焦点影人",
    "zh-Hant": "焦點影人",
    "ja": "フォーカス映画制作者",
    "ko": "포커스 필름메이커",
    "*": "Talent Spotlight",
  },
  "Rediscovery": {
    "zh-Hans": "遗珠",
    "zh-Hant": "遺珠",
    "ja": "遺物",
    "ko": "유물",
    "*": "Rediscovery",
  },
  "Curated Lists": {
    "zh-Hans": "策展选集",
    "zh-Hant": "策展選集",
    "*": "Curated Lists",
  },
  "Festival Focus": {
    "zh-Hans": "影展聚焦",
    "zh-Hant": "影展聚焦",
    "*": "Festival Focus",
  },
  "Special Programs": {
    "zh-Hans": "特别策划",
    "zh-Hant": "特別策劃",
    "*": "Special Programs",
  },
  "Other Program": {
    "zh-Hans": "其他策展专题",
    "zh-Hant": "其他策展專題",
    "ja": "その他のプログラム",
    "ko": "기타 프로그램",
    "*": "Other Program",
  },
  "Curation slug or CathayPlay URL": {
    "zh-Hans": "策展专题路径或 CathayPlay 链接",
    "zh-Hant": "策展專題路徑或 CathayPlay 連結",
    "ja": "キュレーションのスラッグまたは CathayPlay URL",
    "ko": "큐레이션 슬러그 또는 CathayPlay URL",
    "*": "Curation slug or CathayPlay URL",
  },
  "Director name or CathayPlay URL": {
    "zh-Hans": "导演姓名或 CathayPlay 链接",
    "zh-Hant": "導演姓名或 CathayPlay 連結",
    "ja": "監督名または CathayPlay URL",
    "ko": "감독 이름 또는 CathayPlay URL",
    "*": "Director name or CathayPlay URL",
  },

  "FIRST Selections": { "zh-Hans": "FIRST青年电影展", "zh-Hant": "FIRST青年電影展", "*": "FIRST Selections" },
  "TGHFF Selections": { "zh-Hans": "台北金马影展", "zh-Hant": "台北金馬影展", "*": "TGHFF Selections" },
  "Berlinale Selections": { "zh-Hans": "柏林国际电影节", "zh-Hant": "柏林國際電影節", "*": "Berlinale Selections" },
  "Busan International Film Festival (BIFF)": { "zh-Hans": "釜山国际电影节", "zh-Hant": "釜山國際電影節", "*": "Busan International Film Festival (BIFF)" },
  "Beijing Independent Film Festival (BIFF)": { "zh-Hans": "北京独立电影节", "zh-Hant": "北京獨立電影節", "*": "Beijing Independent Film Festival (BIFF)" },
  "CIFF Selections": { "zh-Hans": "中国独立影像年度展", "zh-Hant": "中國獨立影像年度展", "*": "CIFF Selections" },
  "Cinéma du Réel Selections": { "zh-Hans": "法国真实影展", "zh-Hant": "法國真實影展", "*": "Cinéma du Réel Selections" },
  "DMZ Docs Selections": { "zh-Hans": "DMZ 国际纪录片电影节", "zh-Hant": "DMZ 國際紀錄片電影節", "*": "DMZ Docs Selections" },
  "Golden Harvest Awards Selections": { "zh-Hans": "金穗奖", "zh-Hant": "金穗獎", "*": "Golden Harvest Awards Selections" },
  "IDFA Selections": { "zh-Hans": "IDFA精选", "zh-Hant": "IDFA精選", "*": "IDFA Selections" },
  "Locarno Selections": { "zh-Hans": "洛迦诺国际电影节", "zh-Hant": "洛迦諾國際電影節", "*": "Locarno Selections" },
  "PYIFF Selections": { "zh-Hans": "平遥国际电影展", "zh-Hant": "平遙國際電影展", "*": "PYIFF Selections" },
  "IFFR Selections": { "zh-Hans": "鹿特丹国际电影节", "zh-Hant": "鹿特丹國際電影節", "*": "IFFR Selections" },
  "SIFF Selections": { "zh-Hans": "上海国际电影节", "zh-Hant": "上海國際電影節", "*": "SIFF Selections" },
  "South Taiwan Film Festival Selections": { "zh-Hans": "南方影展", "zh-Hant": "南方影展", "*": "South Taiwan Film Festival Selections" },
  "TIDF Selections": { "zh-Hans": "台湾国际纪录片影展", "zh-Hant": "臺灣國際紀錄片影展", "*": "TIDF Selections" },
  "VIFF Selections": { "zh-Hans": "威尼斯国际电影节", "zh-Hant": "威尼斯國際電影節", "*": "VIFF Selections" },
  "Yunfest Selections": { "zh-Hans": "云之南纪录影像展", "zh-Hant": "雲之南紀錄影像展", "*": "Yunfest Selections" },

  "11.11: Double the Stories": { "zh-Hans": "11.11：故事成双", "zh-Hant": "11.11：故事成雙", "*": "11.11: Double the Stories" },
  "Between Here and There: Fluid Dwellings": { "zh-Hans": "此与彼之间：流动的居所", "zh-Hant": "此與彼之間：流動的居所", "*": "Between Here and There: Fluid Dwellings" },
  "Beyond the Assembly Line: Restructuring the East Asian Labor Landscape": { "zh-Hans": "流水线之后：东亚劳动景观的重组", "zh-Hant": "流水線之後：東亞勞動景觀的重組", "*": "Beyond the Assembly Line: Restructuring the East Asian Labor Landscape" },
  "Beyond the Family: Existential Moments in Southeast Asian Cinema": { "zh-Hans": "家庭之后：东南亚电影中的存在主义时刻", "zh-Hant": "家庭之後：東南亞電影中的存在主義時刻", "*": "Beyond the Family: Existential Moments in Southeast Asian Cinema" },
  "The Body as Battlefield – A Program on Body Politics": { "zh-Hans": "肉身即战场——影像中的身体政治", "zh-Hant": "肉身即戰場——影像中的身體政治", "*": "The Body as Battlefield – A Program on Body Politics" },
  "All I Want for Christmas Is a Good Film": { "zh-Hans": "圣诞节我只想要一部好电影", "zh-Hant": "聖誕節我只想要一部好電影", "*": "All I Want for Christmas Is a Good Film" },
  "Development Below, Lives Above": { "zh-Hans": "山下有工程，山上有人家", "zh-Hant": "山下有工程，山上有人家", "*": "Development Below, Lives Above" },
  "Dongzhi: A Season of Togetherness": { "zh-Hans": "冬至：团聚的时节", "zh-Hant": "冬至：團聚的時節", "*": "Dongzhi: A Season of Togetherness" },
  "Echoes from Afar: A Global Touring Program of Chinese Independent Cinema, February 2026": { "zh-Hans": "离散的坐标，共同的回响：2026年2月华语独立电影全球巡展精选片单", "zh-Hant": "離散的座標，共同的回響：2026年2月華語獨立電影全球巡展精選片單", "*": "Echoes from Afar: A Global Touring Program of Chinese Independent Cinema, February 2026" },
  "Faltering Bodies, Unfinished Lives: A Program on Failure and Becoming": { "zh-Hans": "失败的身体，未完成的人生：当代东亚的失序叙事", "zh-Hant": "失敗的身體，未完成的人生：當代東亞的失序敘事", "*": "Faltering Bodies, Unfinished Lives: A Program on Failure and Becoming" },
  "Halloween Special: Strange Tales & Forbidden Secrets": { "zh-Hans": "万圣节特辑：诡异传说与禁忌秘事", "zh-Hant": "萬聖節特輯：詭異傳說與禁忌祕事", "*": "Halloween Special: Strange Tales & Forbidden Secrets" },
  "How Film Develops Memory: 16mm, 8mm, and the Ghost of the Image": { "zh-Hans": "胶片如何显影记忆：16mm、8mm 与影像的幽灵", "zh-Hant": "膠片如何顯影記憶：16mm、8mm 與影像的幽靈", "*": "How Film Develops Memory: 16mm, 8mm, and the Ghost of the Image" },
  "Living Elsewhere": { "zh-Hans": "在别处生活", "zh-Hant": "在別處生活", "*": "Living Elsewhere" },
  "Millennium Cities: Visual Memories of Urban and Rural China": { "zh-Hans": "千禧城事：城乡之间的影像记忆", "zh-Hant": "千禧城事：城鄉之間的影像記憶", "*": "Millennium Cities: Visual Memories of Urban and Rural China" },
  "Mothers, Mothers, Mothers": { "zh-Hans": "母亲，母亲，母亲", "zh-Hant": "母親，母親，母親", "*": "Mothers, Mothers, Mothers" },
  "No Place for Youth – Struggles and Departures of a Generation": { "zh-Hans": "无处安放的青春——青年人的困境与出走", "zh-Hant": "無處安放的青春——青年人的困境與出走", "*": "No Place for Youth – Struggles and Departures of a Generation" },
  "Religion in Independent Cinema: The Religious Landscape of Contemporary China": { "zh-Hans": "独立影像中的宗教：中国社会的信仰图景", "zh-Hant": "獨立影像中的宗教：中國社會的信仰圖景", "*": "Religion in Independent Cinema: The Religious Landscape of Contemporary China" },
  "Seeing the Nonhuman: The Gaze of Animals, Objects, and Ghosts": { "zh-Hans": "“看见非人”：动物、物体与幽灵的凝视", "zh-Hant": "「看見非人」：動物、物體與幽靈的凝視", "*": "Seeing the Nonhuman: The Gaze of Animals, Objects, and Ghosts" },
  "Stories That Say What We Can’t": { "zh-Hans": "有些故事，让我们觉得自己并不孤单", "zh-Hant": "有些故事，讓我們覺得自己並不孤單", "*": "Stories That Say What We Can’t" },
  "Specters of the Image": { "zh-Hans": "缺席者影像学", "zh-Hant": "缺席者影像學", "*": "Specters of the Image" },
  "The Adult World: Not Suitable for Children?": { "zh-Hans": "大人的世界，儿童不宜？", "zh-Hant": "大人的世界，兒童不宜？", "*": "The Adult World: Not Suitable for Children?" },
  "The Female Gaze – “Body and Camera: An Exploration of Contemporary Chinese Women’s Independent Filmmaking”": { "zh-Hans": "女性凝视 “身体与镜头：华语当代女性独立影像探索”", "zh-Hant": "女性凝視「身體與鏡頭：華語當代女性獨立影像探索」", "*": "The Female Gaze – “Body and Camera: An Exploration of Contemporary Chinese Women’s Independent Filmmaking”" },
  "The Limits of Seeing: Images, Noise, and the Unrecorded": { "zh-Hans": "看见的限度：图像、噪声与未被记录之物", "zh-Hant": "看見的限度：圖像、噪聲與未被記錄之物", "*": "The Limits of Seeing: Images, Noise, and the Unrecorded" },
  "Things Didn’t Go According to Plan": { "zh-Hans": "事情没有照计划走", "zh-Hant": "事情沒有照計畫走", "*": "Things Didn’t Go According to Plan" },
  "Unfinished Journeys Home: Diaspora, Migration and the Redefinition of Home": { "zh-Hans": "未完成的归途：离散、迁徙与家的重新定义", "zh-Hant": "未完成的歸途：離散、遷徙與家的重新定義", "*": "Unfinished Journeys Home: Diaspora, Migration and the Redefinition of Home" },
  "Wandering, Memory, and the Reconstruction of Identity": { "zh-Hans": "漂泊、记忆与身份的重建", "zh-Hant": "漂泊、記憶與身份的重建", "*": "Wandering, Memory, and the Reconstruction of Identity" },
  "What Happens After Nora Leaves: Departure, Drifting, and New Nomadism of East Asian Women": { "zh-Hans": "娜拉走后怎样：东亚女性的「出走」、漂泊与新游牧", "zh-Hant": "娜拉走後怎樣：東亞女性的「出走」、漂泊與新遊牧", "*": "What Happens After Nora Leaves: Departure, Drifting, and New Nomadism of East Asian Women" },
  "What on Earth Are Fathers Doing?": { "zh-Hans": "爸爸，你到底在干嘛？", "zh-Hant": "爸爸，你到底在幹嘛？", "*": "What on Earth Are Fathers Doing?" },
  "Women Passing Through an Era——Images of the Feminization of Poverty in China": { "zh-Hans": "她们经过时代——关于中国女性贫困的几种影像", "zh-Hant": "她們經過時代——關於中國女性貧困的幾種影像", "*": "Women Passing Through an Era——Images of the Feminization of Poverty in China" },
  "Working Class Goes to Heaven": { "zh-Hans": "工人阶级上天堂", "zh-Hant": "工人階級上天堂", "*": "Working Class Goes to Heaven" },

  "Made in Malaysia": { "zh-Hans": "大马制作", "zh-Hant": "大馬製作", "*": "Made in Malaysia" },
  "Our Selves on Screen: A Global Chinese Queer Film Showcase": { "zh-Hans": "银幕上的我们：华语酷儿电影全球联展", "zh-Hant": "銀幕上的我們：華語酷兒電影全球聯展", "*": "Our Selves on Screen: A Global Chinese Queer Film Showcase" },
};

const SITE_LANGS = {
  "en": { code: "en", prefix: "", tmdbLang: "en-US", filmCount: "{n} films", filmCountOne: "{n} film" },
  "zh-Hans": { code: "zh-Hans", prefix: "/zh-hans", tmdbLang: "zh-CN", filmCount: "{n} 部影片", filmCountOne: "{n} 部影片" },
  "zh-Hant": { code: "zh-Hant", prefix: "/zh-hant", tmdbLang: "zh-TW", filmCount: "{n} 部影片", filmCountOne: "{n} 部影片" },
  "ja": { code: "ja", prefix: "/ja", tmdbLang: "ja-JP", filmCount: "{n} 作品", filmCountOne: "{n} 作品" },
  "ko": { code: "ko", prefix: "/ko", tmdbLang: "ko-KR", filmCount: "작품 {n}편", filmCountOne: "작품 {n}편" },
};

const CURATION_GROUP_LABELS = {
  "festival-focus": { "zh-Hans": "影展聚焦", "zh-Hant": "影展聚焦", "*": "Festival Focus" },
  "curated-lists": { "zh-Hans": "策展选集", "zh-Hant": "策展選集", "*": "Curated Lists" },
  "special-programs": { "zh-Hans": "特别策划", "zh-Hant": "特別策劃", "*": "Special Programs" },
};

function resolveSiteLang(context) {
  var locale = _mydea.text(context && context.locale).replace(/_/g, "-").toLowerCase();
  if (!locale) return SITE_LANGS["en"];
  if (locale.indexOf("zh-hant") === 0 || locale === "zh-tw" || locale === "zh-hk" || locale === "zh-mo") {
    return SITE_LANGS["zh-Hant"];
  }
  if (locale === "zh" || locale.indexOf("zh-") === 0) {
    return SITE_LANGS["zh-Hans"];
  }
  if (locale === "ja" || locale.indexOf("ja-") === 0) {
    return SITE_LANGS["ja"];
  }
  if (locale === "ko" || locale.indexOf("ko-") === 0) {
    return SITE_LANGS["ko"];
  }
  return SITE_LANGS["en"];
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

function decodeEntities(value) {
  return String(value == null ? "" : value)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (_, code) {
      var n = parseInt(code, 10);
      return isFinite(n) ? String.fromCharCode(n) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, function (_, hex) {
      var n = parseInt(hex, 16);
      return isFinite(n) ? String.fromCharCode(n) : "";
    });
}

function cleanText(value) {
  return decodeEntities(_mydea.text(value).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function validYear(value) {
  var n = _mydea.intValue(value);
  return n != null && n >= 1900 && n <= 2100 ? n : null;
}

function normalizeCategory(name) {
  var text = cleanText(name);
  if (!text) return "";
  if (text.toLowerCase() === "lgbtq+") return "LGBTQIA+";
  if (text.toLowerCase() === "coming soon") return "Coming soon";
  return text;
}

function filmSlugFromPermalink(permalink) {
  var raw = _mydea.text(permalink);
  var m = /\/films\/([^/?#]+)\/?/i.exec(raw);
  return m ? decodeURIComponent(m[1]).trim() : "";
}

function curationPathFromPermalink(permalink) {
  var raw = _mydea.text(permalink);
  var m = /\/curation\/([^?#]+)/i.exec(raw);
  return m ? m[1].replace(/^\/+|\/+$/g, "") : "";
}

function directorSlugFromUrl(input) {
  var raw = _mydea.text(input);
  var m = /\/directors\/([^/?#]+)\/?/i.exec(raw);
  return m ? decodeURIComponent(m[1]).trim().toLowerCase() : "";
}

function normalizeForCompare(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[\s·•:：\-—–_,.，。!！?？'"“”‘’《》()（）\[\]【】\/&]+/g, "");
}

function absoluteSiteUrl(path) {
  var raw = _mydea.text(path);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return _mydea.absoluteURL(SITE_ORIGIN + "/", raw);
}

function responseToText(response) {
  if (!response) return "";
  if (typeof response.data === "string") return response.data;
  if (response.data && typeof response.data === "object") {
    try { return JSON.stringify(response.data); } catch (_) { return ""; }
  }
  return "";
}

function responseToJSON(response) {
  if (!response) return null;
  if (response.data && typeof response.data === "object") return response.data;
  if (typeof response.data === "string") return parseJSON(response.data);
  return null;
}

function assertOkResponse(response) {
  if (!response) throw new Error("Empty CathayPlay response");
  if (response.error) throw new Error(response.error);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error("CathayPlay request failed (HTTP " + response.statusCode + ")");
  }
  return response;
}

async function fetchText(path) {
  var url = absoluteSiteUrl(path);
  var response = assertOkResponse(await _mydea.http.get(url, { headers: DEFAULT_HEADERS }));
  return responseToText(response);
}

async function fetchJSON(path) {
  var url = absoluteSiteUrl(path);
  var response = assertOkResponse(await _mydea.http.get(url, { headers: DEFAULT_HEADERS }));
  var data = responseToJSON(response);
  if (data == null) throw new Error("Invalid CathayPlay JSON response");
  return data;
}

async function fetchBatch(paths) {
  var urls = paths.map(absoluteSiteUrl);
  if (_mydea.http && typeof _mydea.http.getAll === "function") {
    return await _mydea.http.getAll(urls, { headers: DEFAULT_HEADERS });
  }
  return Promise.all(urls.map(function (u) {
    return _mydea.http.get(u, { headers: DEFAULT_HEADERS });
  }));
}

function extractJsonScript(html, id) {
  var re = new RegExp("<script[^>]*\\bid=[\"']?" + id + "[\"']?[^>]*>([\\s\\S]*?)<\\/script>", "i");
  var match = re.exec(html);
  if (!match) return null;
  return parseJSON(match[1]);
}

function splitDirectors(value) {
  if (Array.isArray(value)) {
    return value.map(cleanText).filter(Boolean);
  }
  var text = cleanText(value);
  if (!text) return [];
  return text.split(/[,，、\/]+/).map(function (s) {
    return s.trim();
  }).filter(Boolean);
}

function uniqueStrings(list) {
  var seen = {};
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var val = cleanText(list[i]);
    if (!val) continue;
    var key = val.toLowerCase();
    if (!seen[key]) {
      seen[key] = true;
      out.push(val);
    }
  }
  return out;
}

function extractAltMap(filmsArray) {
  var map = {};
  if (!Array.isArray(filmsArray)) return map;
  for (var i = 0; i < filmsArray.length; i++) {
    var item = filmsArray[i];
    if (!item || typeof item !== "object") continue;
    var slug = filmSlugFromPermalink(item.permalink);
    if (!slug) continue;
    map[slug] = {
      t: cleanText(item.title),
      d: splitDirectors(item.director),
    };
  }
  return map;
}

async function loadCatalog(langInfo) {
  var cacheKey = CATALOG_CACHE_PREFIX + langInfo.code;
  var cached = parseJSON(_mydea.cache.get(cacheKey));
  if (Array.isArray(cached) && cached.length > 0) {
    return cached;
  }

  var isChinese = langInfo.code === "zh-Hans" || langInfo.code === "zh-Hant";
  var altCacheKey = ALT_FILMS_CACHE_PREFIX + (isChinese ? "en" : "zh-Hans");
  var altMap = parseJSON(_mydea.cache.get(altCacheKey));
  var needAlt = !(altMap && typeof altMap === "object");

  var filmsPath = langInfo.prefix + "/films/";
  var indexPath = langInfo.prefix + "/index.json";
  var batchPaths = [filmsPath, indexPath];
  if (needAlt) batchPaths.push((isChinese ? "" : "/zh-hans") + "/films/");

  var responses = await fetchBatch(batchPaths);
  var filmsResp = assertOkResponse(responses[0]);
  var filmsHtml = responseToText(filmsResp);
  var filmsArray = extractJsonScript(filmsHtml, "films-data");
  if (!Array.isArray(filmsArray)) filmsArray = [];

  var indexData = [];
  var idxResp = responses[1];
  if (idxResp && !idxResp.error && idxResp.statusCode >= 200 && idxResp.statusCode < 300) {
    var parsedIdx = responseToJSON(idxResp);
    if (Array.isArray(parsedIdx)) indexData = parsedIdx;
  }

  if (needAlt) {
    altMap = {};
    var altResp = responses[2];
    if (altResp && !altResp.error && altResp.statusCode >= 200 && altResp.statusCode < 300) {
      var altArr = extractJsonScript(responseToText(altResp), "films-data");
      altMap = extractAltMap(altArr);
      if (Object.keys(altMap).length > 0) {
        _mydea.cache.set(altCacheKey, JSON.stringify(altMap), CATALOG_TTL_SECS);
      }
    }
  }

  var indexBySlug = {};
  var curations = [];
  for (var i = 0; i < indexData.length; i++) {
    var entry = indexData[i];
    if (!entry || typeof entry !== "object") continue;
    if (entry.section === "films") {
      var s = filmSlugFromPermalink(entry.permalink);
      if (s) indexBySlug[s] = entry;
    } else if (entry.section === "curation") {
      var cPath = curationPathFromPermalink(entry.permalink);
      var cTitle = cleanText(entry.title);
      if (cPath && cTitle) {
        var group = cPath.split("/")[0] || "";
        curations.push({ path: cPath, group: group, title: cTitle });
      }
    }
  }
  if (curations.length > 0) {
    _mydea.cache.set(CURATION_LIST_CACHE_PREFIX + langInfo.code, JSON.stringify(curations), CURATION_TTL_SECS);
  }

  var seen = {};
  var rows = [];
  for (var j = 0; j < filmsArray.length; j++) {
    var f = filmsArray[j];
    if (!f || typeof f !== "object") continue;
    var slug = filmSlugFromPermalink(f.permalink);
    if (!slug || seen[slug]) continue;
    seen[slug] = true;

    var idx = indexBySlug[slug] || {};
    var alt = altMap[slug] || {};
    var titleText = cleanText(f.title || idx.title);
    if (!titleText) continue;

    var rawCats = [];
    if (Array.isArray(f.categories)) rawCats = rawCats.concat(f.categories);
    if (Array.isArray(idx.categories)) rawCats = rawCats.concat(idx.categories);
    var categories = uniqueStrings(rawCats.map(normalizeCategory).filter(Boolean));

    var directors = splitDirectors(
      Array.isArray(idx.directors) && idx.directors.length > 0 ? idx.directors : f.director
    );
    var tags = Array.isArray(idx.tags) ? uniqueStrings(idx.tags) : [];
    var year = validYear(f.year || idx.year);
    var date = cleanText(f.date || idx.date);
    var poster = absoluteSiteUrl(f.image);
    var link = absoluteSiteUrl(f.permalink || (langInfo.prefix + "/films/" + slug + "/"));
    var desc = cleanText(idx.introduction);
    var altTitle = cleanText(alt.t);
    var altDirectors = Array.isArray(alt.d) ? alt.d : [];

    rows.push({
      s: slug,
      t: titleText,
      at: altTitle && altTitle !== titleText ? altTitle : "",
      y: year,
      dt: date,
      p: poster,
      l: link,
      d: desc,
      c: categories,
      dr: directors,
      adr: altDirectors,
      tg: tags,
    });
  }

  // Fallback for any films present only in index.json
  var idxSlugs = Object.keys(indexBySlug);
  for (var k = 0; k < idxSlugs.length; k++) {
    var slug2 = idxSlugs[k];
    if (seen[slug2]) continue;
    var idx2 = indexBySlug[slug2];
    var alt2 = altMap[slug2] || {};
    var t2 = cleanText(idx2.title);
    if (!t2) continue;
    seen[slug2] = true;
    var cats2 = Array.isArray(idx2.categories) ? uniqueStrings(idx2.categories.map(normalizeCategory).filter(Boolean)) : [];
    rows.push({
      s: slug2,
      t: t2,
      at: cleanText(alt2.t) !== t2 ? cleanText(alt2.t) : "",
      y: validYear(idx2.year),
      dt: cleanText(idx2.date),
      p: absoluteSiteUrl("/images/films/" + slug2 + "/poster-400w.webp"),
      l: absoluteSiteUrl(idx2.permalink || (langInfo.prefix + "/films/" + slug2 + "/")),
      d: cleanText(idx2.introduction),
      c: cats2,
      dr: splitDirectors(idx2.directors),
      adr: Array.isArray(alt2.d) ? alt2.d : [],
      tg: Array.isArray(idx2.tags) ? uniqueStrings(idx2.tags) : [],
    });
  }

  if (rows.length > 0) {
    _mydea.cache.set(cacheKey, JSON.stringify(rows), CATALOG_TTL_SECS);
  }
  return rows;
}

function catalogMapBySlug(rows) {
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    map[rows[i].s] = rows[i];
  }
  return map;
}

function matchesYear(row, yearFilter) {
  if (!yearFilter) return true;
  var yr = row.y;
  if (!yr) return false;
  if (yearFilter === "2000s") return yr >= 2000 && yr <= 2009;
  if (yearFilter === "1990s") return yr >= 1990 && yr <= 1999;
  if (yearFilter === "1980s") return yr >= 1980 && yr <= 1989;
  var exact = _mydea.intValue(yearFilter);
  return exact != null ? yr === exact : true;
}

function matchesCategory(row, catFilter) {
  if (!catFilter) return true;
  var want = normalizeCategory(catFilter).toLowerCase();
  for (var i = 0; i < row.c.length; i++) {
    if (normalizeCategory(row.c[i]).toLowerCase() === want) return true;
  }
  return false;
}

function matchesTag(row, tagFilter) {
  var raw = _mydea.text(tagFilter).replace(/^#/, "").trim();
  if (!raw) return true;
  var m = /#([^?#]+)$/.exec(raw);
  if (m) {
    try {
      raw = decodeURIComponent(m[1]).trim();
    } catch (_) {
      raw = m[1].trim();
    }
  }
  var wantNorm = normalizeForCompare(raw);
  var wantLower = raw.toLowerCase();
  for (var i = 0; i < row.tg.length; i++) {
    var tg = row.tg[i];
    if (tg.toLowerCase() === wantLower || normalizeForCompare(tg) === wantNorm) return true;
  }
  return false;
}

function matchesDirectorName(row, dirFilter) {
  var raw = cleanText(dirFilter);
  if (!raw) return true;
  var wantLower = raw.toLowerCase();
  var wantNorm = normalizeForCompare(raw);
  var allDirs = row.dr.concat(row.adr || []);
  for (var i = 0; i < allDirs.length; i++) {
    var name = allDirs[i];
    if (name.toLowerCase() === wantLower || normalizeForCompare(name) === wantNorm) return true;
  }
  for (var j = 0; j < allDirs.length; j++) {
    var name2 = allDirs[j];
    if (name2.toLowerCase().indexOf(wantLower) >= 0) return true;
  }
  return false;
}

function sortRows(rows, sortKey) {
  var list = rows.slice();
  if (sortKey === "az") {
    list.sort(function (a, b) {
      return a.t.localeCompare(b.t);
    });
  } else if (sortKey === "year_desc") {
    list.sort(function (a, b) {
      var ya = a.y || 0;
      var yb = b.y || 0;
      if (yb !== ya) return yb - ya;
      if (b.dt !== a.dt) return b.dt > a.dt ? 1 : -1;
      return a.t.localeCompare(b.t);
    });
  } else {
    list.sort(function (a, b) {
      if (b.dt !== a.dt) return b.dt > a.dt ? 1 : -1;
      var ya = a.y || 0;
      var yb = b.y || 0;
      if (yb !== ya) return yb - ya;
      return a.t.localeCompare(b.t);
    });
  }
  return list;
}

function slicePage(list, params, defaultSize, maxSize) {
  var p = params || {};
  var page = Math.max(1, _mydea.intValue(p.page) || 1);
  var size = Math.min(maxSize || 48, Math.max(1, _mydea.intValue(p.page_size) || defaultSize || 24));
  var start = (page - 1) * size;
  return list.slice(start, start + size);
}

// Parse CathayPlay extended search syntax (matching Fuse.js extended search):
// - top-level | splits OR branches (e.g. Hu Jie|Ai Xiaoming => (Hu AND Jie) OR (Ai AND Xiaoming))
// - within each branch, spaces act as AND, "quoted" is exact phrase, !term excludes
function splitOutsideQuotes(text, sep) {
  var parts = [];
  var buf = "";
  var inQuote = false;
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (ch === "\"") {
      inQuote = !inQuote;
      buf += ch;
    } else if (!inQuote && ch === sep) {
      parts.push(buf);
      buf = "";
    } else {
      buf += ch;
    }
  }
  parts.push(buf);
  return parts;
}

function parseSearchBranch(branchText) {
  var terms = [];
  var excludes = [];
  var re = /(!?"[^"]+"|\S+)/g;
  var m;
  while ((m = re.exec(branchText)) !== null) {
    var tok = m[1];
    if (tok.charAt(0) === "!") {
      var ex = tok.slice(1);
      var exExact = ex.length >= 2 && ex.charAt(0) === "\"" && ex.charAt(ex.length - 1) === "\"";
      var exVal = (exExact ? ex.slice(1, -1) : ex).trim().toLowerCase();
      if (exVal) excludes.push({ term: exVal, exact: exExact });
      continue;
    }
    var exact = tok.length >= 2 && tok.charAt(0) === "\"" && tok.charAt(tok.length - 1) === "\"";
    var val = (exact ? tok.slice(1, -1) : tok).trim().toLowerCase();
    if (val) terms.push({ term: val, exact: exact });
  }
  return { terms: terms, excludes: excludes };
}

function parseSearchQuery(rawQuery) {
  var text = cleanText(rawQuery);
  if (!text) return [];
  var rawBranches = splitOutsideQuotes(text, "|");
  var branches = [];
  for (var i = 0; i < rawBranches.length; i++) {
    var branch = parseSearchBranch(rawBranches[i]);
    if (branch.terms.length > 0 || branch.excludes.length > 0) {
      branches.push(branch);
    }
  }
  return branches;
}

function fieldHasTerm(textLower, term) {
  return Boolean(textLower && term && textLower.indexOf(term) >= 0);
}

function scoreTermAgainstRow(row, termObj) {
  var term = termObj.term;
  var termNorm = normalizeForCompare(term);
  var score = 0;

  var tLower = row.t.toLowerCase();
  var atLower = (row.at || "").toLowerCase();
  var tNorm = normalizeForCompare(row.t);
  var atNorm = normalizeForCompare(row.at);

  if (tLower === term || atLower === term || (termNorm && (tNorm === termNorm || atNorm === termNorm))) {
    score = Math.max(score, 120);
  } else if (tLower.indexOf(term) === 0 || atLower.indexOf(term) === 0) {
    score = Math.max(score, 95);
  } else if (fieldHasTerm(tLower, term) || fieldHasTerm(atLower, term)) {
    score = Math.max(score, 80);
  }

  var dirs = row.dr.concat(row.adr || []);
  for (var i = 0; i < dirs.length; i++) {
    var dLower = dirs[i].toLowerCase();
    if (dLower === term || (termNorm && normalizeForCompare(dirs[i]) === termNorm)) {
      score = Math.max(score, 90);
    } else if (fieldHasTerm(dLower, term)) {
      score = Math.max(score, 68);
    }
  }

  for (var j = 0; j < row.c.length; j++) {
    var cLower = row.c[j].toLowerCase();
    if (cLower === term) score = Math.max(score, 60);
    else if (fieldHasTerm(cLower, term)) score = Math.max(score, 48);
  }

  for (var k = 0; k < row.tg.length; k++) {
    var tgLower = row.tg[k].toLowerCase();
    if (tgLower === term) score = Math.max(score, 62);
    else if (fieldHasTerm(tgLower, term)) score = Math.max(score, 50);
  }

  if (row.y && String(row.y) === term) {
    score = Math.max(score, 45);
  }

  if (fieldHasTerm(row.d.toLowerCase(), term)) {
    score = Math.max(score, 32);
  }

  return score;
}

function rowMatchesExclude(row, exObj) {
  var term = exObj.term;
  if (fieldHasTerm(row.t.toLowerCase(), term) || fieldHasTerm((row.at || "").toLowerCase(), term)) return true;
  if (fieldHasTerm(row.d.toLowerCase(), term)) return true;
  var dirs = row.dr.concat(row.adr || []);
  for (var i = 0; i < dirs.length; i++) {
    if (fieldHasTerm(dirs[i].toLowerCase(), term)) return true;
  }
  for (var j = 0; j < row.c.length; j++) {
    if (fieldHasTerm(row.c[j].toLowerCase(), term)) return true;
  }
  for (var k = 0; k < row.tg.length; k++) {
    if (fieldHasTerm(row.tg[k].toLowerCase(), term)) return true;
  }
  return false;
}

function extractSlugsFromHtml(html) {
  var slugs = [];
  var seen = {};
  var re = /href=["']?(?:\/(?:zh-hans|zh-hant|ja|ko))?\/films\/([^/"' >?#]+)\/?["']?/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var slug = decodeURIComponent(m[1]).trim();
    if (slug && !seen[slug]) {
      seen[slug] = true;
      slugs.push(slug);
    }
  }
  return slugs;
}

async function loadHomeSections(langInfo) {
  var cacheKey = HOME_SECTIONS_CACHE_PREFIX + langInfo.code;
  var cached = parseJSON(_mydea.cache.get(cacheKey));
  if (cached && typeof cached === "object") return cached;

  var html = await fetchText(langInfo.prefix + "/");
  var sections = {
    "recently-added": [],
    "trending": [],
    "staff-picks": [],
    "talent-spotlight": [],
    "rediscovery": [],
    "all": [],
  };

  var mainSections = [];
  var secRe = /<section([^>]*)>([\s\S]*?)<\/section>/gi;
  var m;
  while ((m = secRe.exec(html)) !== null) {
    var attrs = m[1] || "";
    var body = m[2] || "";
    var clsMatch = /class=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(attrs);
    var cls = clsMatch ? (clsMatch[1] || clsMatch[2] || clsMatch[3] || "") : "";
    var slugs = extractSlugsFromHtml(body);
    if (slugs.length === 0) continue;

    if (/\brecently-added\b/.test(cls)) {
      sections["recently-added"] = slugs;
    } else if (/\btrending\b/.test(cls)) {
      sections["trending"] = slugs;
    } else if (/\bstaff-picks\b/.test(cls)) {
      sections["staff-picks"] = slugs;
    } else if (/\bmain\b/.test(cls)) {
      mainSections.push({ cls: cls, body: body, slugs: slugs });
    }

    for (var i = 0; i < slugs.length; i++) {
      if (sections["all"].indexOf(slugs[i]) < 0) sections["all"].push(slugs[i]);
    }
  }

  for (var j = 0; j < mainSections.length; j++) {
    var ms = mainSections[j];
    var h2m = /<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(ms.body);
    var heading = h2m ? cleanText(h2m[1]).toLowerCase() : "";
    if (!sections["talent-spotlight"].length && (j === 0 || /talent|焦点|焦點|フォーカス|포커스/.test(heading))) {
      sections["talent-spotlight"] = ms.slugs;
    } else if (!sections["rediscovery"].length && (j === 1 || /rediscover|遗珠|遺珠|遺物|유물/.test(heading))) {
      sections["rediscovery"] = ms.slugs;
    }
  }

  if (sections["all"].length > 0) {
    _mydea.cache.set(cacheKey, JSON.stringify(sections), HOME_TTL_SECS);
  }
  return sections;
}

function normalizeCurationPath(input) {
  var raw = _mydea.text(input).trim();
  if (!raw) return "";
  var m = /\/curation\/([^?#]+)/i.exec(raw);
  if (m) return m[1].replace(/^\/+|\/+$/g, "");
  return raw.replace(/^\/+|\/+$/g, "");
}

async function loadCurationSlugs(langInfo, programPath) {
  var cleanPath = normalizeCurationPath(programPath);
  if (!cleanPath || cleanPath.indexOf("..") >= 0) {
    throw new Error("Invalid CathayPlay curation program");
  }
  var cacheKey = CURATION_FILMS_CACHE_PREFIX + cleanPath;
  var cached = parseJSON(_mydea.cache.get(cacheKey));
  if (Array.isArray(cached) && cached.length > 0) return cached;

  var html = await fetchText(langInfo.prefix + "/curation/" + cleanPath + "/");
  var secMatch = /<section[^>]*class=["']?program-films["']?[^>]*>([\s\S]*?)<\/section>/i.exec(html);
  var body = secMatch ? secMatch[1] : html;
  var slugs = extractSlugsFromHtml(body);
  if (slugs.length > 0) {
    _mydea.cache.set(cacheKey, JSON.stringify(slugs), CURATION_TTL_SECS);
  }
  return slugs;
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
    var params = { query: queryTitle, language: tmdbLang, page: 1 };
    var res = await _mydea.callTMDBAPI("/search/movie", { params: params });
    results = res && !res.error && Array.isArray(res.results) ? res.results : [];
    if (memo) memo[key] = results;
  }
  return pickBestTmdbMovie(results, allTitles, rowYear);
}

async function resolveTmdbForRow(row, langInfo, memo) {
  if (!row || !row.s || !row.t) return null;
  var cacheKey = TMDB_MATCH_CACHE_PREFIX + row.s;
  var cached = _mydea.text(_mydea.cache.get(cacheKey));
  if (cached) {
    if (cached === "-") return null;
    var cachedId = _mydea.intValue(cached);
    if (cachedId) return cachedId;
  }

  var titles = [row.t];
  if (row.at && row.at !== row.t) titles.push(row.at);

  var found = await searchTmdbMovie(row.t, titles, row.y, langInfo.tmdbLang, memo);
  if (!found && row.at && row.at !== row.t) {
    var altLang = (langInfo.code === "zh-Hans" || langInfo.code === "zh-Hant") ? "en-US" : "zh-CN";
    found = await searchTmdbMovie(row.at, titles, row.y, altLang, memo);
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
    id: "cathayplay:" + row.s,
    sourceType: "cathayplay",
    title: row.t,
    mediaType: "movie",
    link: row.l,
  };
  if (tmdbId != null) item.tmdbId = tmdbId;
  if (row.at && row.at !== row.t) item.originalTitle = row.at;
  if (row.y) item.releaseDate = String(row.y);
  else if (row.dt) item.releaseDate = row.dt;
  if (row.p) item.poster = row.p;
  if (row.d) item.description = row.d;
  if (row.c && row.c.length > 0) item.genreTitle = row.c.slice(0, 3).join(" / ");
  if (row.dr && row.dr.length > 0) item.directors = row.dr;
  return _mydea.mediaItem(item);
}

async function enrichWithTmdb(rows, langInfo, context) {
  var startedAt = Date.now();
  var rawDeadline = context && typeof context.deadlineMs === "number" ? context.deadlineMs : 0;
  var deadlineAt = rawDeadline > 1e12 ? rawDeadline : (rawDeadline > 0 ? startedAt + rawDeadline : 0);
  var memo = {};
  var items = [];
  for (var i = 0; i < rows.length; i++) {
    var tmdbId = null;
    if (!(deadlineAt > 0 && Date.now() >= deadlineAt - 3000)) {
      try {
        tmdbId = await resolveTmdbForRow(rows[i], langInfo, memo);
      } catch (_) {
        tmdbId = null;
      }
    }
    items.push(toMediaItem(rows[i], tmdbId));
  }
  return items;
}

function rowsFromSlugs(slugs, bySlug) {
  var rows = [];
  var seen = {};
  for (var i = 0; i < slugs.length; i++) {
    var slug = slugs[i];
    if (!slug || seen[slug]) continue;
    var row = bySlug[slug];
    if (row) {
      seen[slug] = true;
      rows.push(row);
    }
  }
  return rows;
}

export async function catalog(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var all = await loadCatalog(langInfo);

  var catFilter = _mydea.text(p.category);
  var yearFilter = _mydea.text(p.year);
  var tagFilter = _mydea.text(p.tag);
  var dirFilter = _mydea.text(p.director);
  var sortKey = _mydea.text(p.sort) || "date";

  var filtered = all.filter(function (row) {
    if (!matchesCategory(row, catFilter)) return false;
    if (!matchesYear(row, yearFilter)) return false;
    if (!matchesTag(row, tagFilter)) return false;
    if (!matchesDirectorName(row, dirFilter)) return false;
    return true;
  });

  var sorted = sortRows(filtered, sortKey);
  var pageRows = slicePage(sorted, p, 24, 48);
  return enrichWithTmdb(pageRows, langInfo, context);
}

export async function featured(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var sectionKey = _mydea.text(p.section) || "recently-added";

  var results = await Promise.all([
    loadHomeSections(langInfo),
    loadCatalog(langInfo),
  ]);
  var sections = results[0];
  var all = results[1];
  var bySlug = catalogMapBySlug(all);

  var slugs = Array.isArray(sections[sectionKey]) ? sections[sectionKey] : sections["recently-added"];
  var rows = rowsFromSlugs(slugs || [], bySlug);
  var pageRows = slicePage(rows, p, 20, 48);
  return enrichWithTmdb(pageRows, langInfo, context);
}

export async function curation(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var programPath = _mydea.text(p.custom_program) || _mydea.text(p.program);
  if (!programPath) return [];

  var results = await Promise.all([
    loadCurationSlugs(langInfo, programPath),
    loadCatalog(langInfo),
  ]);
  var slugs = results[0];
  var all = results[1];
  var bySlug = catalogMapBySlug(all);
  var rows = rowsFromSlugs(slugs, bySlug);
  var pageRows = slicePage(rows, p, 24, 48);
  return enrichWithTmdb(pageRows, langInfo, context);
}

export async function director(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var input = _mydea.text(p.director).trim();
  if (!input) return [];
  var sortKey = _mydea.text(p.sort) || "year_desc";

  var all = await loadCatalog(langInfo);
  var dirSlug = directorSlugFromUrl(input);
  var matched;

  if (dirSlug) {
    var html = await fetchText(langInfo.prefix + "/directors/" + encodeURIComponent(dirSlug) + "/");
    var slugs = extractSlugsFromHtml(html);
    matched = rowsFromSlugs(slugs, catalogMapBySlug(all));
  } else {
    matched = all.filter(function (row) {
      return matchesDirectorName(row, input);
    });
  }

  var sorted = sortRows(matched, sortKey);
  var pageRows = slicePage(sorted, p, 24, 48);
  return enrichWithTmdb(pageRows, langInfo, context);
}

export async function tag(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var input = _mydea.text(p.tag).trim();
  if (!input) return [];
  var sortKey = _mydea.text(p.sort) || "date";

  var all = await loadCatalog(langInfo);
  var matched = all.filter(function (row) {
    return matchesTag(row, input);
  });

  var sorted = sortRows(matched, sortKey);
  var pageRows = slicePage(sorted, p, 24, 48);
  return enrichWithTmdb(pageRows, langInfo, context);
}

export async function search(params, context) {
  var p = params || {};
  var langInfo = resolveSiteLang(context);
  var rawQuery = _mydea.text(p.query).trim();
  if (!rawQuery) return [];

  var branches = parseSearchQuery(rawQuery);
  if (branches.length === 0) return [];

  var catFilter = _mydea.text(p.category);
  var yearFilter = _mydea.text(p.year);
  var all = await loadCatalog(langInfo);

  var scored = [];
  for (var i = 0; i < all.length; i++) {
    var row = all[i];
    if (!matchesCategory(row, catFilter)) continue;
    if (!matchesYear(row, yearFilter)) continue;

    var bestBranchScore = 0;
    var matchedAny = false;
    for (var b = 0; b < branches.length; b++) {
      var branch = branches[b];
      var excluded = false;
      for (var e = 0; e < branch.excludes.length; e++) {
        if (rowMatchesExclude(row, branch.excludes[e])) {
          excluded = true;
          break;
        }
      }
      if (excluded) continue;

      var branchScore = 0;
      var ok = true;
      for (var t = 0; t < branch.terms.length; t++) {
        var s = scoreTermAgainstRow(row, branch.terms[t]);
        if (s === 0) {
          ok = false;
          break;
        }
        branchScore += s;
      }
      if (!ok) continue;

      matchedAny = true;
      if (branchScore > bestBranchScore) bestBranchScore = branchScore;
    }
    if (!matchedAny) continue;

    scored.push({ row: row, score: bestBranchScore });
  }

  scored.sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score;
    if (b.row.dt !== a.row.dt) return b.row.dt > a.row.dt ? 1 : -1;
    return a.row.t.localeCompare(b.row.t);
  });

  var ordered = scored.map(function (entry) { return entry.row; });
  var pageRows = slicePage(ordered, p, 20, 48);
  return enrichWithTmdb(pageRows, langInfo, context);
}

export async function lookupCurations(request, context) {
  var langInfo = resolveSiteLang(context);
  var kw = cleanText(request && request.keyword).toLowerCase();

  var cacheKey = CURATION_LIST_CACHE_PREFIX + langInfo.code;
  var curations = parseJSON(_mydea.cache.get(cacheKey));
  if (!Array.isArray(curations) || curations.length === 0) {
    await loadCatalog(langInfo);
    curations = parseJSON(_mydea.cache.get(cacheKey)) || [];
  }

  var groupsOrder = ["festival-focus", "curated-lists", "special-programs"];
  var byGroup = {};
  for (var i = 0; i < curations.length; i++) {
    var item = curations[i];
    if (!item || !item.path || !item.title) continue;
    if (kw && item.title.toLowerCase().indexOf(kw) < 0 && item.path.toLowerCase().indexOf(kw) < 0) {
      continue;
    }
    var g = item.group || "other";
    if (!byGroup[g]) byGroup[g] = [];
    byGroup[g].push(item);
  }

  var out = [];
  for (var j = 0; j < groupsOrder.length; j++) {
    var gk = groupsOrder[j];
    var list = byGroup[gk];
    if (!list || list.length === 0) continue;
    var labels = CURATION_GROUP_LABELS[gk] || {};
    var groupTitle = labels[langInfo.code] || labels["*"] || gk;
    out.push({ title: groupTitle, value: "", isGroup: true });
    list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    for (var k = 0; k < list.length; k++) {
      out.push({ title: list[k].title, value: list[k].path });
    }
  }
  return out;
}

export async function lookupDirectors(request, context) {
  var langInfo = resolveSiteLang(context);
  var kw = cleanText(request && request.keyword).toLowerCase();
  var all = await loadCatalog(langInfo);

  var counts = {};
  var altNames = {};
  for (var i = 0; i < all.length; i++) {
    var row = all[i];
    for (var j = 0; j < row.dr.length; j++) {
      var name = row.dr[j];
      if (!name) continue;
      counts[name] = (counts[name] || 0) + 1;
      if (row.adr && row.adr[j] && row.adr[j] !== name && !altNames[name]) {
        altNames[name] = row.adr[j];
      }
    }
  }

  var names = Object.keys(counts);
  if (kw) {
    names = names.filter(function (name) {
      var alt = altNames[name] || "";
      return name.toLowerCase().indexOf(kw) >= 0 || alt.toLowerCase().indexOf(kw) >= 0;
    });
  }

  names.sort(function (a, b) {
    if (counts[b] !== counts[a]) return counts[b] - counts[a];
    return a.localeCompare(b);
  });

  return names.slice(0, 80).map(function (name) {
    var alt = altNames[name];
    var countText = formatFilmCount(langInfo, counts[name]);
    return {
      title: name,
      value: name,
      subtitle: alt ? alt + " · " + countText : countText,
    };
  });
}

export async function lookupTags(request, context) {
  var langInfo = resolveSiteLang(context);
  var kw = cleanText(request && request.keyword).replace(/^#/, "").toLowerCase();
  var all = await loadCatalog(langInfo);

  var counts = {};
  var display = {};
  for (var i = 0; i < all.length; i++) {
    var tags = all[i].tg || [];
    for (var j = 0; j < tags.length; j++) {
      var tg = tags[j];
      if (!tg) continue;
      var key = tg.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
      if (!display[key]) display[key] = tg;
    }
  }

  var keys = Object.keys(counts);
  if (kw) {
    keys = keys.filter(function (key) {
      return key.indexOf(kw) >= 0;
    });
  }

  keys.sort(function (a, b) {
    if (counts[b] !== counts[a]) return counts[b] - counts[a];
    return display[a].localeCompare(display[b]);
  });

  return keys.slice(0, 80).map(function (key) {
    return {
      title: display[key],
      value: display[key],
      subtitle: formatFilmCount(langInfo, counts[key]),
    };
  });
}
