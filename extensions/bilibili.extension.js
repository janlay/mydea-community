export const schemaVersion = 1;
export const title = "Bilibili";

export const meta = {
  id: "bilibili",
  name: "Bilibili",
  description: "Browse and play Bilibili videos. Sign in for eligible VIP episodes.",
  version: "1.1",
  url: "https://www.bilibili.com/",
  designatedLanguage: "zh-Hans-CN",
  domains: ["api.bilibili.com", "b23.tv", "hdslb.com", "bilivideo.com", "bilivideo.cn"],
};

export const signIn = {
  url: "https://passport.bilibili.com/login?gourl=https%3A%2F%2Fwww.bilibili.com%2F",
  cookieDomains: ["bilibili.com"],
  sessionCookies: ["SESSDATA"],
  jar: "account",
};

export const capabilities = {
  account: { get: "getAccount", stats: "getAccountStats", signIn: signIn, writeBack: true },
  query: true,
  search: { query: "search", type: "raw" },
  // The app reads the YouTube lookup names from the first service that declares them. Do not reuse them.
  lookup: {
    uploaderName: "uploaderName", followedUploaders: "followedUploaders", myFavorites: "myFavorites", ownFavorites: "ownFavorites",
    uploaderLists: "uploaderLists",
  },
  playback: { resolve: "stream" },
};

const page = { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true };
const keyword = { name: "query", title: "Query", type: "input", required: true };
const channels = [
  { title: "Movies", value: "2" },
  { title: "TV Series", value: "5" },
  { title: "Anime", value: "1" },
  { title: "Chinese Animation", value: "4" },
  { title: "Documentaries", value: "3" },
  { title: "Variety Shows", value: "7" },
];

const sections = [
  ["动画", "1"], ["音乐", "3"], ["舞蹈", "129"], ["游戏", "4"], ["知识", "36"],
  ["科技", "188"], ["运动", "234"], ["汽车", "223"], ["生活", "160"], ["美食", "211"],
  ["动物圈", "217"], ["鬼畜", "119"], ["时尚", "155"], ["娱乐", "5"], ["影视投稿", "181"],
];

// The season index uses different options per channel. Share an option only where the IDs agree.
function filter(name, title, icon, groups) {
  const options = new Map();
  for (const [ids, pairs] of groups) {
    for (const [label, value] of pairs) {
      if (!options.has(value)) options.set(value, { title: label, value, "@channel": [] });
      options.get(value)["@channel"].push(...ids);
    }
  }
  const param = {
    name, title, type: "enumeration", defaultValue: "",
    ...(icon && { icon }),
    enumOptions: [{ title: "All", value: "" }, ...options.values()],
  };
  const allowed = [...new Set(groups.flatMap(([ids]) => ids))];
  if (allowed.length < channels.length) param.belongTo = { paramName: "channel", value: allowed };
  return param;
}

const animation = ["1", "4"];
const thisYear = new Date().getFullYear();
const years = Array.from({ length: thisYear - 1979 }, (_, i) => {
  const year = String(thisYear - i);
  return [year, year];
});
const filters = [
  filter("style_id", "Genre", "tag", [
    [["2"], [
      ["短片", "10104"], ["剧情", "10050"], ["喜剧", "10051"], ["爱情", "10052"], ["动作", "10053"],
      ["恐怖", "10054"], ["科幻", "10023"], ["犯罪", "10055"], ["惊悚", "10056"], ["悬疑", "10057"],
      ["奇幻", "10018"], ["战争", "10058"], ["动画", "10059"], ["传记", "10060"], ["家庭", "10061"],
      ["歌舞", "10062"], ["历史", "10033"], ["冒险", "10032"], ["纪实", "10063"], ["灾难", "10064"],
      ["漫画改", "10011"], ["小说改", "10012"],
    ]],
    [["5"], [
      ["剧情", "10050"], ["情感", "10084"], ["搞笑", "10021"], ["悬疑", "10057"], ["都市", "10080"],
      ["家庭", "10061"], ["古装", "10081"], ["历史", "10033"], ["奇幻", "10018"], ["青春", "10079"],
      ["战争", "10058"], ["武侠", "10078"], ["励志", "10039"], ["短剧", "10103"], ["科幻", "10023"],
      ["其他", "10086,10088,10089,10017,10083,10082,10087,10085"],
    ]],
    [animation, [
      ["原创", "10010"], ["漫画改", "10011"], ["小说改", "10012"], ["游戏改", "10013"], ["布袋戏", "10015"],
      ["热血", "10016"], ["奇幻", "10018"], ["战斗", "10020"], ["搞笑", "10021"], ["日常", "10022"],
      ["科幻", "10023"], ["萌系", "10024"], ["治愈", "10025"], ["校园", "10026"], ["少儿", "10027"],
      ["泡面", "10028"], ["恋爱", "10029"], ["少女", "10030"], ["魔法", "10031"], ["历史", "10033"],
      ["机战", "10035"], ["神魔", "10036"], ["声控", "10037"], ["运动", "10038"], ["励志", "10039"],
      ["音乐", "10040"], ["推理", "10041"], ["社团", "10042"], ["智斗", "10043"], ["催泪", "10044"],
      ["美食", "10045"], ["偶像", "10046"], ["乙女", "10047"], ["职场", "10048"],
    ]],
    [["1"], [["特摄", "10102"], ["穿越", "10017"], ["冒险", "10032"], ["架空", "10034"]]],
    [["4"], [["动态漫", "10014"], ["玄幻", "10019"], ["武侠", "10078"], ["悬疑", "10057"], ["古风", "10049"]]],
    [["3"], [
      ["历史", "10033"], ["美食", "10045"], ["人文", "10065"], ["科技", "10066"], ["探险", "10067"],
      ["宇宙", "10068"], ["萌宠", "10069"], ["社会", "10070"], ["动物", "10071"], ["自然", "10072"],
      ["医疗", "10073"], ["军事", "10074"], ["灾难", "10064"], ["罪案", "10075"], ["神秘", "10076"],
      ["旅行", "10077"], ["运动", "10038"], ["电影", "-10"],
    ]],
    [["7"], [
      ["音乐", "10040"], ["访谈", "10090"], ["脱口秀", "10091"], ["真人秀", "10092"], ["选秀", "10094"],
      ["美食", "10045"], ["旅游", "10095"], ["晚会", "10098"], ["演唱会", "10096"], ["情感", "10084"],
      ["喜剧", "10051"], ["亲子", "10097"], ["文化", "10100"], ["职场", "10048"], ["萌宠", "10069"], ["养成", "10099"],
    ]],
  ]),
  filter("area", "Region", "globe", [
    [["2"], [["中国大陆", "1"], ["中国港台", "6,7"], ["韩国", "8"], ["法国", "9"], ["德国", "15"],
      ["泰国", "10"], ["意大利", "35"], ["西班牙", "13"]]],
    [["5"], [["中国", "1,6,7"]]],
    [["2", "5"], [["英国", "4"]]],
    [["1", "2", "5"], [["日本", "2"], ["美国", "3"]]],
    [["1"], [["其他", "1,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70"]]],
    [["2"], [["其他", "5,11,12,14,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70"]]],
    [["5"], [["其他", "5,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70"]]],
  ]),
  filter("year", "Year", "calendar", [[["1", "2", "3", "4", "5"], years]]),
  filter("producer_id", "Producer", null, [[["3"], [
    ["央视", "4"], ["BBC", "1"], ["探索频道", "7"], ["国家地理", "14"], ["NHK", "2"], ["历史频道", "6"],
    ["卫视", "8"], ["自制", "9"], ["ITV", "5"], ["SKY", "3"], ["ZDF", "10"], ["合作机构", "11"],
    ["国内其他", "12"], ["国外其他", "13"], ["索尼", "15"], ["环球", "16"], ["迪士尼", "19"],
  ]]]),
  filter("season_version", "Format", null, [[animation, [["正片", "1"], ["电影", "2"], ["其他", "3"]]]]),
  filter("is_finish", "Status", null, [[animation, [["完结", "1"], ["连载", "0"]]]]),
  filter("spoken_language_type", "Audio", null, [[["1"], [["原声", "1"], ["中文配音", "2"]]]]),
  filter("season_month", "Season", null, [[["1"], [["1月", "1"], ["4月", "4"], ["7月", "7"], ["10月", "10"]]]]),
  filter("copyright", "Copyright", null, [[animation, [["独家", "3"], ["其他", "1,2,4"]]]]),
  filter("season_status", "Access", "lock.open", [
    [channels.map(c => c.value), [["免费", "1"], ["大会员", "4,6"]]],
    [["1", "2", "4"], [["付费", "2,6"]]],
  ]),
  {
    name: "order", title: "Sort", icon: "arrow.up.arrow.down", type: "enumeration", defaultValue: "2",
    enumOptions: [
      { title: "Views", value: "2" },
      { title: "Rating", value: "4" },
      { title: "Latest Updates", value: "0" },
      { title: "Release Date", value: "6", "@channel": ["2", "3", "7"] },
      { title: "Premiere", value: "5", "@channel": ["1", "4"] },
      { title: "Followers", value: "3", "@channel": ["1", "4", "5"] },
      { title: "Danmaku", value: "1", "@channel": ["2", "3", "5", "7"] },
    ],
  },
];

const audioOnly = {
  name: "audio_only", title: "Open to Listen", type: "boolean", defaultValue: false,
  description: "Start playback in audio mode; you can switch to video at any time during playback.",
};
const videoFilters = [
  { key: "title", title: "Title", type: "text" },
  { key: "channelTitle", title: "Uploader", type: "text" },
  { key: "publishedAt", title: "Published", type: "date" },
  { key: "duration", title: "Duration (sec)", type: "number" },
];

const pageSizeParam = { name: "page_size", title: "Page Size", type: "count", defaultValue: "30", required: true, collapsed: true };
const subscriptionParams = [
  // Pick a followed uploader or a favorites folder. The selected value goes into subscription.
  // `hide` keeps these long lists out of the quick controls of a collection.
  {
    name: "uploader_shortcut", title: "Followed Uploaders", icon: "person.2", type: "enumeration",
    shortcut: "subscription", lookup: "followedUploaders", hide: true,
  },
  {
    name: "favorite_shortcut", title: "My Favorites", icon: "list.bullet", type: "enumeration",
    shortcut: "subscription", lookup: "myFavorites", hide: true,
  },
  {
    name: "subscription", title: "Subscription", type: "input", required: true, paste: true, lookup: "uploaderName",
    placeholder: "Uploader URL, UID, @name, or favorites / series URL",
    description: "Separate uploaders and lists with spaces or commas",
  },
  {
    name: "sort_by", title: "Sort", type: "enumeration", defaultValue: "default", icon: "arrow.up.arrow.down",
    enumOptions: [
      { title: "Default", value: "default" }, { title: "Latest", value: "latest" },
      { title: "Popular", value: "popular" }, { title: "Oldest", value: "oldest" },
    ],
  },
  // The name is the one of the YouTube parameter.
  { name: "hide_members_only", title: "Hide Member Only", type: "boolean", defaultValue: true },
  audioOnly,
  {
    name: "removePattern", title: "Remove from Title", type: "input", placeholder: "e.g. [.*?]|Official",
    description: "Case-insensitive Regular Expression. Every match is removed from the video titles.",
  },
  page, pageSizeParam,
];

// A list of the signed-in user. `ownList` turns on the card actions that change it.
function ownListQuery(name, ownList, title, icon) {
  return {
    function: name, ownList, title, icon, resultType: "bilibili", filters: videoFilters, preserveOrder: true,
    isPrivate: true, requiresCredential: true, cacheTtlInDays: 0, params: [audioOnly, page, pageSizeParam],
  };
}

export const queries = [
  {
    // A channel can contain both movies and series.
    function: "catalog", title: "Movies and Series", icon: "film",
    resultType: "mixed", preserveOrder: true, cacheTtlInDays: 1, defaultTitle: "$channel.selectedItem.title",
    params: [
      { name: "channel", title: "Channel", type: "enumeration", defaultValue: "2", icon: "tv", enumOptions: channels },
      ...filters, page,
    ],
  },
  {
    function: "videos", title: "Popular Videos", icon: "play.rectangle",
    resultType: "bilibili", filters: videoFilters, preserveOrder: true, cacheTtlInDays: 0,
    params: [
      {
        name: "section", title: "Section", type: "enumeration", defaultValue: "", icon: "square.grid.2x2",
        enumOptions: [{ title: "All", value: "" }, ...sections.map(([title, value]) => ({ title, value }))],
      },
      audioOnly, page,
    ],
  },
  {
    function: "search", title: "Search Videos", icon: "magnifyingglass",
    resultType: "bilibili", filters: videoFilters, preserveOrder: true, params: [keyword, page],
  },
  {
    function: "searchVideos", title: "Search Videos", icon: "magnifyingglass",
    resultType: "bilibili", filters: videoFilters, preserveOrder: true, params: [keyword, audioOnly, page],
  },
  {
    function: "subscription", title: "Subscription", icon: "person.crop.rectangle.stack",
    resultType: "bilibili", filters: [...videoFilters, { key: "sourceInput", title: "Source", type: "text" }],
    preserveOrder: true, isPrivate: true, cacheTtlInDays: 0, params: subscriptionParams,
    variables: [{ name: "channel", title: "Uploader / Playlist", param: "subscription" }],
    defaultTitle: "$channel.title",
  },
  ownListQuery("history", "history", "History", "clock.arrow.circlepath"),
  ownListQuery("watch_later", "watchLater", "Watch Later", "clock"),
  ownListQuery("liked_videos", "liked", "Liked Videos", "hand.thumbsup"),
];

export const translation = {
  "Bilibili": { "zh-Hans": "哔哩哔哩", "zh-Hant": "嗶哩嗶哩", "*": "Bilibili" },
  "Browse and play Bilibili videos. Sign in for eligible VIP episodes.": {
    "zh-Hans": "浏览、搜索和播放哔哩哔哩视频。登录后可播放账号有权观看的大会员剧集。",
    "zh-Hant": "瀏覽、搜尋和播放嗶哩嗶哩影片。登入後可播放帳號有權觀看的大會員劇集。",
    "*": "Browse and play Bilibili videos. Sign in for eligible VIP episodes.",
  },
  "Popular Videos": { "zh-Hans": "热门视频", "zh-Hant": "熱門影片", "*": "Popular Videos" },
  "Search Videos": { "zh-Hans": "视频搜索", "zh-Hant": "影片搜尋", "*": "Search Videos" },
  "Movies and Series": { "zh-Hans": "影视片库", "zh-Hant": "影視片庫", "*": "Movies and Series" },
  "Channel": { "zh-Hans": "频道", "zh-Hant": "頻道", "*": "Channel" },
  "Movies": { "zh-Hans": "电影", "zh-Hant": "電影", "*": "Movies" },
  "TV Series": { "zh-Hans": "电视剧", "zh-Hant": "電視劇", "*": "TV Series" },
  "Anime": { "zh-Hans": "番剧", "zh-Hant": "番劇", "*": "Anime" },
  "Chinese Animation": { "zh-Hans": "国创", "zh-Hant": "國創", "*": "Chinese Animation" },
  "Documentaries": { "zh-Hans": "纪录片", "zh-Hant": "紀錄片", "*": "Documentaries" },
  "Variety Shows": { "zh-Hans": "综艺", "zh-Hant": "綜藝", "*": "Variety Shows" },
  "Section": { "zh-Hans": "分区", "zh-Hant": "分區", "*": "Section" },
  "All": { "zh-Hans": "全部", "zh-Hant": "全部", "*": "All" },
  "Genre": { "zh-Hans": "题材", "zh-Hant": "題材", "*": "Genre" },
  "Region": { "zh-Hans": "地区", "zh-Hant": "地區", "*": "Region" },
  "Year": { "zh-Hans": "年份", "zh-Hant": "年份", "*": "Year" },
  "Producer": { "zh-Hans": "出品方", "zh-Hant": "出品方", "*": "Producer" },
  "Format": { "zh-Hans": "类型", "zh-Hant": "類型", "*": "Format" },
  "Status": { "zh-Hans": "连载状态", "zh-Hant": "連載狀態", "*": "Status" },
  "Audio": { "zh-Hans": "配音", "zh-Hant": "配音", "*": "Audio" },
  "Season": { "zh-Hans": "开播月份", "zh-Hant": "開播月份", "*": "Season" },
  "Access": { "zh-Hans": "付费方式", "zh-Hant": "付費方式", "*": "Access" },
  "Release Date": { "zh-Hans": "上映时间", "zh-Hant": "上映時間", "*": "Release Date" },
  "Premiere": { "zh-Hans": "开播时间", "zh-Hant": "開播時間", "*": "Premiere" },
  "Followers": { "zh-Hans": "追剧人数", "zh-Hant": "追劇人數", "*": "Followers" },
  "Danmaku": { "zh-Hans": "弹幕数量", "zh-Hant": "彈幕數量", "*": "Danmaku" },
  "Sort": { "zh-Hans": "排序", "zh-Hant": "排序", "*": "Sort" },
  "Views": { "zh-Hans": "播放量", "zh-Hant": "播放量", "*": "Views" },
  "Rating": { "zh-Hans": "评分", "zh-Hant": "評分", "*": "Rating" },
  "Latest Updates": { "zh-Hans": "最近更新", "zh-Hant": "最近更新", "*": "Latest Updates" },
  "Query": { "zh-Hans": "关键词", "zh-Hant": "關鍵字", "*": "Query" },
  "Hide Member Only": { "zh-Hans": "隐藏充电专属视频", "zh-Hant": "隱藏充電專屬影片", "*": "Hide Member Only" },
  "Open to Listen": { "zh-Hans": "打开即听", "zh-Hant": "開啟即聽", "*": "Open to Listen" },
  "Start playback in audio mode; you can switch to video at any time during playback.": {
    "zh-Hans": "以音频模式开始播放，播放时可以随时切换到视频。",
    "zh-Hant": "以音訊模式開始播放，播放時可以隨時切換到影片。",
    "*": "Start playback in audio mode; you can switch to video at any time during playback.",
  },
  "Uploader": { "zh-Hans": "UP 主", "zh-Hant": "UP 主", "*": "Uploader" },
  "Uploader / Playlist": { "zh-Hans": "UP 主 / 播放列表", "zh-Hant": "UP 主 / 播放清單", "*": "Uploader / Playlist" },
  "Published": { "zh-Hans": "发布日期", "zh-Hant": "發佈日期", "*": "Published" },
  "Duration (sec)": { "zh-Hans": "时长（秒）", "zh-Hant": "時長（秒）", "*": "Duration (sec)" },
  "Subscription": { "zh-Hans": "订阅", "zh-Hant": "訂閱", "*": "Subscription" },
  "Followed Uploaders": { "zh-Hans": "关注的 UP 主", "zh-Hant": "關注的 UP 主", "*": "Followed Uploaders" },
  "My Favorites": { "zh-Hans": "我的收藏", "zh-Hant": "我的收藏", "*": "My Favorites" },
  "Uploader URL, UID, @name, or favorites / series URL": {
    "zh-Hans": "UP 主链接、UID、@名称，或收藏夹、合集、系列链接",
    "zh-Hant": "UP 主連結、UID、@名稱，或收藏夾、合集、系列連結",
    "*": "Uploader URL, UID, @name, or favorites / series URL",
  },
  "Separate uploaders and lists with spaces or commas": {
    "zh-Hans": "用空格或逗号分隔多个 UP 主和列表",
    "zh-Hant": "用空格或逗號分隔多個 UP 主和列表",
    "*": "Separate uploaders and lists with spaces or commas",
  },
  "Default": { "zh-Hans": "默认", "zh-Hant": "預設", "*": "Default" },
  "Latest": { "zh-Hans": "最新", "zh-Hant": "最新", "*": "Latest" },
  "Popular": { "zh-Hans": "最热", "zh-Hant": "最熱門", "*": "Popular" },
  "Oldest": { "zh-Hans": "最早", "zh-Hant": "最舊", "*": "Oldest" },
  "Remove from Title": { "zh-Hans": "从标题中移除", "zh-Hant": "從標題中移除", "*": "Remove from Title" },
  "e.g. [.*?]|Official": { "zh-Hans": "例如 [.*?]|官方", "zh-Hant": "例如 [.*?]|官方", "*": "e.g. [.*?]|Official" },
  "Case-insensitive Regular Expression. Every match is removed from the video titles.": {
    "zh-Hans": "不区分大小写的正则表达式。视频标题中所有匹配的内容都会被移除。",
    "zh-Hant": "不區分大小寫的正規表示式。影片標題中所有符合的內容都會被移除。",
    "*": "Case-insensitive Regular Expression. Every match is removed from the video titles.",
  },
  "Source": { "zh-Hans": "来源", "zh-Hant": "來源", "*": "Source" },
  "History": { "zh-Hans": "历史记录", "zh-Hant": "歷史記錄", "*": "History" },
  "Watch Later": { "zh-Hans": "稍后再看", "zh-Hant": "稍後再看", "*": "Watch Later" },
  "Liked Videos": { "zh-Hans": "点赞的视频", "zh-Hant": "按讚的影片", "*": "Liked Videos" },
  "Page Size": { "zh-Hans": "每页数量", "zh-Hant": "每頁數量", "*": "Page Size" },
  "Page": { "zh-Hans": "页码", "zh-Hant": "頁碼", "*": "Page" },
  "Copyright": { "zh-Hans": "版权", "zh-Hant": "版權", "*": "Copyright" },
};

// Bilibili sometimes answers -352 to a short User-Agent.
const headers = {
  Referer: meta.url,
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
};

const accountPath = "/x/web-interface/nav";

// The answers for a video that is deleted (-404), hidden (62002) or visible only to its uploader (62012).
function gone(code) {
  return [-404, 62002, 62012].includes(code);
}

async function request(path, account = false, retries = 2) {
  const response = await _mydea.http.get("https://api.bilibili.com" + path, {
    account,
    headers: { Accept: "application/json", ...headers },
  });
  // The uploader list and the search sometimes answer 412 to a valid request.
  if (response.statusCode === 412 && retries > 0) return request(path, account, retries - 1);
  if (response.error || response.statusCode !== 200) {
    throw new Error("Bilibili request failed (HTTP " + response.statusCode + ")");
  }
  let body = response.data;
  if (typeof body === "string") {
    try { body = JSON.parse(body); }
    catch (_) { throw new Error("Invalid Bilibili response"); }
  }
  if (body?.code === -101) {
    if (path === accountPath) return null;
    throw new Error("哔哩哔哩登录已失效，请重新登录");
  }
  const data = body?.data ?? body?.result;
  if (body?.code !== 0 || !data) {
    if (gone(body?.code) && /\/(?:view|playurl)\b/.test(path)) throw _mydea.fail("notFound", "视频已失效或被删除");
    if (account) throw new Error("哔哩哔哩未返回有效的账号或播放信息");
    throw new Error(body?.message || "Invalid Bilibili response");
  }
  return data;
}

async function profile() {
  const user = await request(accountPath, true);
  if (!user || user.isLogin === false) return null;
  if (user.isLogin !== true || !user.mid || !user.uname) throw new Error("无法确认哔哩哔哩登录状态");
  return user;
}

function isVIP(user) {
  return (user?.vip?.status ?? user?.vipStatus) === 1;
}

export async function getAccount() {
  const user = await profile();
  if (!user) return { signedIn: false };
  return {
    username: user.uname,
    identity: String(user.mid),
    avatar: image(user.face) || undefined,
    plan: isVIP(user) ? "大会员" : undefined,
  };
}

// The account row shows the number of videos in Watch Later.
export async function getAccountStats() {
  const data = await request("/x/v2/history/toview", true);
  return { stats: [{ key: "watchLater", value: data.count || 0 }] };
}

function clean(value) {
  return _mydea.text(value).replace(/<\/?em\b[^>]*>/gi, "").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function image(url) {
  return _mydea.text(url).replace(/^(?:http:)?\/\//, "https://");
}

function date(seconds) {
  if (seconds > 0) return new Date(seconds * 1000).toISOString().slice(0, 10);
}

function seasons(rows) {
  const seen = new Set();
  return rows.flatMap(row => {
    const id = _mydea.text(row.season_id);
    const channel = _mydea.text(row.season_type);
    if (!channels.some(c => c.value === channel) || !id || id === "0" || !row.title || seen.has(id)) return [];
    seen.add(id);
    const rating = row.media_score?.score || row.score;
    return [_mydea.mediaItem({
      id: meta.id + ":ss" + id, sourceType: meta.id,
      mediaType: channel === "2" ? "movie" : "tv",
      title: clean(row.title), originalTitle: row.org_title,
      link: meta.url + "bangumi/play/ss" + id,
      poster: image(row.cover), description: clean(row.desc || row.subTitle),
      tagline: row.index_show, genreTitle: row.styles,
      releaseDate: date(row.pubtime) || row.index_show?.match(/^\d{4}(?=年)/)?.[0],
      rating: rating ? String(rating) : undefined, ratingSource: rating ? title : undefined,
    })];
  });
}

function videoCards(rows) {
  return rows.filter(row => row.bvid && row.title).map(row => {
    const channelTitle = row.author || row.owner?.name;
    const publishedAt = date(row.pubdate);
    const channelId = _mydea.text(row.mid || row.owner?.mid || row.author_mid) || undefined;
    const item = _mydea.mediaItem({
      id: meta.id + ":" + row.bvid, sourceType: meta.id, mediaType: "video",
      title: clean(row.title), link: meta.url + "video/" + row.bvid,
      poster: image(row.pic), description: clean(row.description || row.desc),
      tagline: channelTitle, genreTitle: row.typename || row.tname, releaseDate: publishedAt,
      duration: String(row.duration || 0).split(":").reduce((total, part) => total * 60 + Number(part), 0),
    });
    // The progress is in seconds, or -1 for a finished video. A video with parts gives it for one part only.
    const { progress, duration } = row;
    if (progress && !(row.videos > 1)) {
      item.isWatched = progress === -1 || progress >= duration * 0.95;
      if (!item.isWatched) item.viewOffset = progress * 1000;
    }
    return { ...item, channelTitle, channelId, publishedAt, sourceInput: row.sourceInput, unavailable: row.unavailable };
  });
}

function pageNumber(params) {
  return Math.max(1, _mydea.intValue(params.page) || 1);
}

function pageRange(params) {
  const size = Math.min(60, Math.max(1, _mydea.intValue(params.page_size) || 30));
  const end = pageNumber(params) * size;
  return [end - size, end];
}

export async function catalog(params = {}) {
  const channel = _mydea.text(params.channel) || "2";
  if (!channels.some(c => c.value === channel)) return [];
  const args = [];
  // Ignore choices left over from another channel when the user changes it.
  for (const { name, enumOptions } of filters) {
    const value = _mydea.text(params[name]);
    const valid = value && enumOptions.some(o => o.value === value && (!o["@channel"] || o["@channel"].includes(channel)));
    if (name === "order") args.push("order=" + (valid ? value : "2"));
    else if (valid && name === "year") {
      const next = Number(value) + 1;
      const range = animation.includes(channel) ? "[" + value + "," + next + ")" :
        "[" + value + "-01-01 00:00:00," + next + "-01-01 00:00:00)";
      args.push((animation.includes(channel) ? "year=" : "release_date=") + encodeURIComponent(range));
    } else if (valid) args.push(name + "=" + encodeURIComponent(value));
  }
  const data = await request("/pgc/season/index/result?type=1&season_type=" + channel +
    "&" + args.join("&") + "&sort=0&pagesize=20&page=" + pageNumber(params));
  return seasons(data.list);
}

export async function videos(params = {}) {
  const section = _mydea.text(params.section);
  const page = pageNumber(params);
  if (section) {
    if (!sections.some(([, id]) => id === section) || page > 5) return [];
    const data = await request("/x/web-interface/ranking/v2?rid=" + section + "&type=all");
    return videoCards(data.list.slice((page - 1) * 20, page * 20));
  }
  const data = await request("/x/web-interface/popular?ps=20&pn=" + page);
  return videoCards(data.list);
}

// Global search and the editable video-search collection share one video-only endpoint.
export function search(params) { return searchVideos(params); }

export async function searchVideos(params = {}) {
  const query = _mydea.text(params.query);
  if (!query) return [];
  const data = await request("/x/web-interface/search/type?search_type=video&keyword=" +
    encodeURIComponent(query) + "&page=" + pageNumber(params));
  return videoCards(data.result || []);
}

// `sorts`: the endpoint can sort the list. Otherwise read the complete list and sort it here.
const lists = {
  uploader: {
    size: 50, sorts: true,
    path: ({ id }, page, sort) => "/x/series/recArchivesByKeywords?mid=" + id + "&keywords=&ps=50&pn=" + page +
      "&orderby=" + (sort === "popular" ? "views" : "pubdate"),
    rows: data => data.archives, total: data => data.page?.total,
  },
  favorite: {
    size: 40, sorts: true,
    path: ({ id }, page, sort) => "/x/v3/fav/resource/list?platform=web&media_id=" + id + "&ps=40&pn=" + page +
      "&order=" + (sort === "default" ? "mtime" : sort === "popular" ? "view" : "pubtime"),
    // Type 2 is a video. A nonzero `attr` marks a video that is not available.
    rows: data => (data.medias || []).map(row => row.type === 2 && !row.attr ? {
      aid: row.id, bvid: row.bvid, title: row.title, pic: row.cover, desc: row.intro, pubdate: row.pubtime,
      duration: row.duration, author: row.upper?.name, mid: row.upper?.mid, stat: { view: row.cnt_info?.play },
    } : {}),
    total: data => data.info?.media_count,
  },
  season: {
    size: 100,
    path: ({ id, mid }, page) => "/x/polymer/web-space/seasons_archives_list?mid=" + mid + "&season_id=" + id +
      "&sort_reverse=true&page_size=100&page_num=" + page,
    rows: data => data.archives, total: data => data.page?.total,
  },
  series: {
    size: 100,
    path: ({ id, mid }, page) => "/x/series/archives?mid=" + mid + "&series_id=" + id +
      "&only_normal=true&sort=desc&ps=100&pn=" + page,
    rows: data => data.archives, total: data => data.page?.total,
  },
};

function sourceInputs(value) {
  return _mydea.text(value).split(/[\s,，]+/).filter(Boolean);
}

// An uploader is a space link, a UID, `@name`, or a link to one of the videos. A list is a favorites folder,
// a season (合集) or a series (系列).
async function parseSource(input) {
  const code = _mydea.text(input.match(/^(?:https?:\/\/)?b23\.tv\/([A-Za-z0-9]+)/i)?.[1]);
  const link = code ? await cached("short-link-v1:" + code, () => shortLinkTarget(code)) || "" : input;
  const find = pattern => _mydea.text(link.match(pattern)?.[1]);
  const mid = find(/space\.bilibili\.com\/(\d+)/i) || find(/bilibili\.com\/space\/(\d+)/i);
  // A season in the favorites page of a user has `ctype=21`. The season endpoint accepts the UID of any user.
  const season = find(/\/collectiondetail\?(?:.*&)?sid=(\d+)/i) ||
    (/[?&]ctype=21(?:&|$)/.test(link) ? find(/[?&]fid=(\d+)/i) : "");
  const series = find(/\/seriesdetail\?(?:.*&)?sid=(\d+)/i);
  const list = find(/\/lists\/(\d+)/i);
  if (mid && (season || series || list)) {
    const kind = series || (list && /[?&]type=series(?:&|$)/i.test(link)) ? "series" : "season";
    return { kind, id: season || series || list, mid, input };
  }
  const favorite = find(/(?:^|\/)ml(\d+)/i) || find(/[?&]fid=(\d+)/i);
  if (favorite) return { kind: "favorite", id: favorite, input };
  const uploader = mid || find(/^(?:UID[:：]?)?(\d+)$/i);
  if (uploader) return { kind: "uploader", id: uploader, mid: uploader, input };
  const bvid = find(/(?:^|\/)(BV[A-Za-z0-9]{10})/);
  if (bvid) {
    const video = await request("/x/web-interface/view?bvid=" + bvid);
    const id = String(video.owner?.mid || "");
    if (id) return { kind: "uploader", id, mid: id, input };
  }
  const name = find(/^@(.+)$/);
  if (name) {
    const id = await cached("uploader-id-v1:" + name, async () => {
      const data = await request("/x/web-interface/search/type?search_type=bili_user&keyword=" + encodeURIComponent(name));
      return (data.result || []).find(user => user.uname?.toLowerCase() === name.toLowerCase())?.mid;
    });
    if (id) return { kind: "uploader", id, mid: id, input };
  }
  throw new Error("无法识别哔哩哔哩 UP 主或列表：" + input);
}

// The app does not follow a redirect to a host outside `meta.domains`. It returns the redirect response.
async function shortLinkTarget(code) {
  const response = await _mydea.http.get("https://b23.tv/" + code, { headers });
  if (response.error) throw new Error("无法打开哔哩哔哩短链：b23.tv/" + code);
  const name = Object.keys(response.headers || {}).find(key => key.toLowerCase() === "location");
  return name && response.headers[name];
}

// Keep a value for one day. Do not keep an empty value.
async function cached(key, load) {
  const stored = _mydea.cache.get(meta.id + "-" + key);
  if (stored) {
    try { return JSON.parse(stored); } catch (_) {}
  }
  const value = await load();
  if (value) _mydea.cache.set(meta.id + "-" + key, JSON.stringify(value), 86400);
  return value;
}

function uploader(mid) {
  return cached("uploader-v1:" + mid, async () => {
    const { card } = await request("/x/web-interface/card?mid=" + mid);
    return card?.name ? { title: card.name, image: image(card.face) || undefined } : null;
  });
}

// The rows from `start` to `end`. The position of a row includes the videos that cannot play.
async function sourceRows(source, sort, start, end, hidesMemberOnly) {
  const { size, sorts, path, rows, total } = lists[source.kind];
  let count = Infinity;
  const read = async page => {
    const data = await request(path(source, page, sort), true);
    count = total(data) || 0;
    // The link of a season can have the UID of another user.
    if (data.meta?.mid) source.mid = data.meta.mid;
    return rows(data) || [];
  };
  const complete = sort !== "default" && !sorts;
  const reversed = sort === "oldest" && sorts;
  let [first, last] = complete ? [0, Infinity] : [start, end];
  if (reversed) {
    await read(1);
    [first, last] = [Math.max(0, count - end), Math.max(0, count - start)];
  }
  const base = Math.floor(first / size);
  let result = [];
  for (let page = base; page * size < Math.min(last, count); page++) result.push(...await read(page + 1));
  result = result.slice(first - base * size, last - base * size);
  if (reversed) result.reverse();
  if (complete) result = result.sort(rowOrder(sort)).slice(start, end);
  result = await checkedRows(source, sort, result, hidesMemberOnly);
  // A missing name must not hide the videos.
  const author = source.mid ? (await uploader(source.mid).catch(() => null))?.title : undefined;
  return result.map(row => ({ author, mid: source.mid, ...row, sourceInput: source.input }));
}

function rowOrder(sort) {
  if (sort === "popular") return (a, b) => (b.stat?.view || 0) - (a.stat?.view || 0);
  if (sort === "oldest") return (a, b) => (a.pubdate || 0) - (b.pubdate || 0);
  return (a, b) => (b.pubdate || 0) - (a.pubdate || 0);
}

function unique(rows) {
  const seen = new Set();
  return rows.filter(row => row.bvid && !seen.has(row.bvid) && seen.add(row.bvid));
}

// Drop videos that `stream` cannot play: paid, interactive, or part of a series page.
function listCards(rows) {
  return videoCards(rows.filter(row => !row.ugc_pay && !row.interactive_video && !row.redirect_url &&
    !row.rights?.ugc_pay && !row.rights?.pay && !row.rights?.is_stein_gate));
}

// Mark the videos that are deleted or hidden: the app strikes their titles through. With `hidesMemberOnly`, drop those
// for paying supporters (充电专属). The lists tell neither. The playlist of the same source marks the supporter videos
// in the badge that the app shows, and it can start at the first row. It leaves out the videos that are gone: ask for
// each video that it does not have. A failed request keeps the videos as they are.
async function checkedRows(source, sort, rows, hidesMemberOnly) {
  const first = rows.find(row => row.bvid && row.aid);
  if (!first) return rows;
  const marks = new Map(), dead = new Set();
  try {
    const data = await request("/x/v2/medialist/resource/list?mobi_app=web&otype=2&direction=false&with_current=true" +
      "&type=" + { uploader: 1, favorite: 3, series: 5, season: 8 }[source.kind] + "&biz_id=" + source.id +
      "&oid=" + first.aid + "&ps=" + Math.min(100, rows.length + 5) +
      "&sort_field=" + (sort === "popular" ? 2 : 1) + "&desc=" + (sort !== "oldest"), true);
    for (const item of data.media_list || []) marks.set(item.bv_id, hidesMemberOnly && item.badge?.text === "充电专属");
  } catch (_) {}
  const open = rows.filter(row => row.bvid && !marks.has(row.bvid));
  for (let i = 0; i < open.length; i += 32) {
    const batch = open.slice(i, i + 32);
    const responses = await _mydea.http.getAll(
      batch.map(row => "https://api.bilibili.com/x/web-interface/view?bvid=" + row.bvid),
      { headers: { Accept: "application/json", ...headers } });
    batch.forEach((row, index) => {
      const body = responses[index]?.data;
      marks.set(row.bvid, hidesMemberOnly && body?.data?.is_upower_exclusive === true);
      if (gone(body?.code)) dead.add(row.bvid);
    });
  }
  return rows.filter(row => !marks.get(row.bvid)).map(row => dead.has(row.bvid) ? { ...row, unavailable: true } : row);
}

export async function subscription(params = {}) {
  const inputs = sourceInputs(params.subscription);
  if (!inputs.length) throw new Error("请输入哔哩哔哩 UP 主或列表");
  const sort = _mydea.text(params.sort_by) || "default";
  if (!["default", "latest", "popular", "oldest"].includes(sort)) throw new Error("排序方式无效");
  let pattern;
  try { pattern = params.removePattern && new RegExp(_mydea.text(params.removePattern), "gi"); }
  catch (_) { throw new Error("“从标题中移除”必须是有效的正则表达式"); }
  const [start, end] = pageRange(params);
  const hidesMemberOnly = params.hide_members_only !== false;
  let rows;
  if (inputs.length === 1) {
    rows = await sourceRows(await parseSource(inputs[0]), sort, start, end, hidesMemberOnly);
  } else {
    // Merge the start of each source into one list. The default order is by date.
    const merged = [], failed = [];
    for (const input of inputs) {
      try { merged.push(...await sourceRows(await parseSource(input), sort, 0, end, hidesMemberOnly)); }
      catch (_) { failed.push(input); }
    }
    if (failed.length === inputs.length) throw new Error("无法加载哔哩哔哩订阅：" + inputs.join("、"));
    if (failed.length && start === 0) _mydea.toastWarn("哔哩哔哩：无法加载 " + failed.join("、"));
    rows = unique(merged).sort(rowOrder(sort)).slice(start, end);
  }
  const cards = listCards(rows);
  if (pattern) for (const card of cards) card.title = card.title.replace(pattern, "").trim() || card.title;
  return cards;
}

export async function history(params = {}) {
  const [start, end] = pageRange(params);
  let rows = [], cursor = { max: 0, view_at: 0 };
  while (rows.length < end) {
    const data = await request("/x/web-interface/history/cursor?type=archive&business=archive&ps=30&max=" +
      cursor.max + "&view_at=" + cursor.view_at, true);
    const next = unique([...rows, ...(data.list || []).map(row => ({
      ...row, bvid: row.history?.bvid, pic: row.cover, author: row.author_name, tname: row.tag_name,
    }))]);
    // Stop when a page has no new videos.
    if (next.length === rows.length) break;
    rows = next;
    cursor = data.cursor || {};
    if (!cursor.max) break;
  }
  return listCards(rows.slice(start, end));
}

export async function watch_later(params = {}) {
  const data = await request("/x/v2/history/toview", true);
  return listCards((data.list || []).sort((a, b) => b.add_at - a.add_at).slice(...pageRange(params)));
}

// Bilibili returns only the recent likes, newest first.
export async function liked_videos(params = {}) {
  const data = await request("/x/space/like/video?vmid=" + await accountId(), true);
  return listCards((data.list || []).slice(...pageRange(params)));
}

async function accountId() {
  const user = await profile();
  if (!user) throw new Error("请先登录哔哩哔哩账号");
  return user.mid;
}

// Read at most 20 pages of an account list.
async function accountPages(path, size) {
  const rows = [];
  for (let page = 1; page <= 20; page++) {
    const list = (await request(path + "&ps=" + size + "&pn=" + page, true)).list || [];
    rows.push(...list);
    if (list.length < size) break;
  }
  return rows;
}

export async function followedUploaders() {
  const rows = await accountPages("/x/relation/followings?vmid=" + await accountId(), 50);
  return rows.map(row => ({ value: String(row.mid), title: row.uname, image: image(row.face) || undefined }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

async function createdFolders(mid) {
  return (await request("/x/v3/fav/folder/created/list-all?up_mid=" + mid, true)).list || [];
}

// The folders that the user can change. The app offers "Remove from Playlist" on their cards.
export async function ownFavorites() {
  const user = await profile();
  return user ? (await createdFolders(user.mid)).map(row => ({ value: "ml" + row.id, title: row.title })) : [];
}

// The folders of the user, then the folders and seasons of other users that the user keeps.
export async function myFavorites() {
  const mid = await accountId();
  const own = await createdFolders(mid);
  const kept = await accountPages("/x/v3/fav/folder/collected/list?platform=web&up_mid=" + mid, 20)
    .catch(() => []);
  return [...own, ...kept].map(row => ({
    value: row.type === 21 ? "https://space.bilibili.com/" + row.mid + "/lists/" + row.id + "?type=season" : "ml" + row.id,
    title: row.title, subtitle: String(row.media_count ?? ""),
  }));
}

// The channel page and the card menu of the app: the uploader, then the seasons (合集) and series (系列) of the uploader,
// the list with the newest video first. `subtitle` is the tabs of the page, and the number of videos of a list.
// `updatedAt` is the time of the newest video of a season, or of the last change of a series.
export async function uploaderLists({ keyword } = {}) {
  const { mid } = await parseSource(_mydea.text(keyword).trim());
  if (!mid) return [];
  const found = [];
  for (let page = 1, total = 1; page <= 10 && (page - 1) * 20 < total; page++) {
    const { items_lists: items } = await request(
      "/x/polymer/web-space/seasons_series_list?mid=" + mid + "&page_size=20&page_num=" + page);
    total = items?.page?.total || 0;
    for (const { meta: list } of [...(items?.seasons_list || []), ...(items?.series_list || [])]) if (list?.total) found.push(list);
  }
  const newest = list => list.ptime || list.last_update_ts || 0;
  const info = await uploader(mid);
  return [
    { isGroup: true, value: mid, title: info?.title || mid, image: info?.image, subtitle: "tabs:videos" },
    ...found.sort((a, b) => newest(b) - newest(a)).map(list => ({
      value: "https://space.bilibili.com/" + mid + "/lists/" + (list.season_id || list.series_id) +
        "?type=" + (list.season_id ? "season" : "series"),
      title: list.title || list.name, subtitle: String(list.total),
      updatedAt: newest(list) ? new Date(newest(list) * 1000).toISOString() : undefined,
    })),
  ];
}

// Find the name and picture of a typed source. The app uses them for the title of the collection.
export async function uploaderName({ keyword } = {}) {
  const input = _mydea.text(keyword).trim();
  const found = [];
  for (const part of sourceInputs(input)) {
    const source = await parseSource(part);
    if (source.kind === "uploader") {
      found.push(await uploader(source.id));
    } else if (source.kind === "series") {
      const data = await request("/x/series/series?series_id=" + source.id);
      found.push({ title: data.meta?.name });
    } else {
      const data = await request(lists[source.kind].path(source, 1, "default"), true);
      const info = data.info || data.meta;
      found.push({ title: info?.title || info?.name, image: image(info?.cover) || undefined });
    }
  }
  if (!found.length || found.some(source => !source?.title)) return [];
  return [{ value: input, title: found.map(source => source.title).join(", "), image: found[0].image }];
}

function memberEpisode(ep) {
  return ep.status === 13 || /会员/.test(ep.badge || "");
}

async function parts(key, account) {
  if (key.startsWith("ss")) {
    const season = await request("/pgc/view/web/season?season_id=" + key.slice(2), account);
    const status = season.user_status;
    if (status?.area_limit) throw new Error("当前地区无法播放该剧集");
    const episodes = (season.episodes || []).filter(ep =>
      (ep.status === 2 || ep.status === 13) && ep.id > 0 && ep.cid > 0 && !ep.rights?.area_limit &&
      !ep.is_view_hide && !ep.showDrmLoginDialog && !ep.pv && !/预告|付费|购买|试看/.test(ep.badge || "")
    );
    const hasMembers = episodes.some(memberEpisode);
    const hasFree = episodes.some(ep => !memberEpisode(ep));
    let vip = false;
    if (hasMembers && account && status?.login === 1 && status.area_limit === 0) {
      // A failed membership check must not block free episodes.
      const user = hasFree ? await profile().catch(() => null) : await profile();
      vip = isVIP(user);
    }
    if (hasMembers && !hasFree && !vip) {
      if (!account) throw new Error("没有免费分集，请先登录哔哩哔哩大会员账号");
      if (status?.login === 0) throw new Error("哔哩哔哩登录已失效，请重新登录");
      throw new Error("当前账号没有可用的大会员权益");
    }
    return episodes.filter(ep => !memberEpisode(ep) || vip).map(ep => {
      const label = /^\d+$/.test(ep.title) ? "第" + ep.title + "集" : ep.title;
      return {
        id: meta.id + ":" + key + ":" + ep.id,
        member: memberEpisode(ep),
        duration: ep.duration,
        title: [label, ep.long_title].filter(Boolean).join(" · ") || ep.show_title || "EP" + ep.id,
        path: "/pgc/player/web/playurl?ep_id=" + ep.id + "&cid=" + ep.cid,
      };
    });
  }
  const video = await request("/x/web-interface/view?bvid=" + key);
  if (video.redirect_url || video.rights?.is_stein_gate || video.rights?.pay || video.rights?.ugc_pay) {
    throw new Error("该视频需要在哔哩哔哩中播放");
  }
  const videoInfo = {
    title: clean(video.title), channelTitle: video.owner?.name, channelId: video.owner?.mid ? String(video.owner.mid) : undefined,
    thumbnailUrl: image(video.pic), uploadDate: date(video.pubdate),
    channelThumbnailUrl: image(video.owner?.face) || undefined,
    viewCount: video.stat?.view > 0 ? String(video.stat.view) : undefined,
    // Bilibili gives "-" for a video without a description.
    overview: video.desc && video.desc !== "-" ? clean(video.desc) : undefined,
  };
  return (video.pages || []).filter(part => part.cid > 0).map(part => ({
    id: meta.id + ":" + key + ":" + part.cid, videoInfo,
    title: "P" + part.page + (part.part ? " · " + clean(part.part) : ""),
    path: "/x/player/playurl?bvid=" + key + "&cid=" + part.cid,
    chaptersPath: "/x/player/v2?bvid=" + key + "&cid=" + part.cid,
  }));
}

async function chapters(path) {
  const { view_points: points } = await request(path);
  return (points || []).filter(point => point.type === 2 && point.content)
    .map(point => ({ startMilliseconds: Math.round(point.from * 1000), title: clean(point.content) }));
}

// The MP4 holds the picture and the sound. DASH has the sound alone, which audio playback uses to save data and power.
async function audioSources(path) {
  const { dash } = await request(path + "&fnval=16");
  const lowest = 30216;
  return (dash?.audio || []).filter(track => /^mp4a/.test(track.codecs)).flatMap(track =>
    [track.baseUrl, ...(track.backupUrl || [])]
      .filter(url => /^https:\/\/(?:[a-z0-9-]+\.)+bilivideo\.(?:com|cn)(?::\d+)?\/\S+$/i.test(url))
      // An address with a port is of an edge node. Prefer the regular servers.
      .map(url => ({ url, edge: /^https:\/\/[^/]+:\d/.test(url), low: track.id === lowest, bandwidth: track.bandwidth }))
  ).sort((a, b) => a.low - b.low || a.edge - b.edge || b.bandwidth - a.bandwidth)
    .map(({ url }) => ({ url, headers }));
}

export async function stream(input, context = {}) {
  const match = /^bilibili:(BV[A-Za-z0-9]{10}|ss[1-9]\d*)(?::(\d+))?$/.exec(input?.id);
  if (!match) throw new Error("哔哩哔哩播放条目无效");
  const account = match[1].startsWith("ss") && context.signedIn === true;
  const entries = await parts(match[1], account);
  const index = match[2] ? entries.findIndex(entry => entry.id === input.id) : 0;
  const entry = entries[index];
  if (!entry) throw new Error("当前没有可播放的分集");

  // The server decides which MP4 the current session can play.
  // A failed chapter request must not block playback.
  const chapterList = entry.chaptersPath ? chapters(entry.chaptersPath).catch(() => []) : [];
  const audioList = entry.videoInfo ? audioSources(entry.path).catch(() => []) : [];
  const data = await request(entry.path + "&qn=64&fnval=1", account);
  if (data.is_drm || data.is_preview || data.durl?.length !== 1 || !/mp4/i.test(data.format)) {
    throw new Error("该视频没有可播放的完整 MP4");
  }
  const file = data.durl[0];
  // Both durations are in milliseconds. Allow for rounding in the episode metadata.
  if (entry.member && (![0, false].includes(data.is_preview) || ![0, false].includes(data.is_drm) ||
      !(data.timelength > 0 && file.length > 0 && file.length >= Math.max(data.timelength, entry.duration || 0) - 1000))) {
    throw new Error("哔哩哔哩未返回完整的会员视频");
  }
  const urls = [file.url, ...(file.backup_url || [])].filter(url =>
    /^https:\/\/(?:[a-z0-9-]+\.)*bilivideo\.(?:com|cn)\/[^\s]+$/i.test(url)
  );
  if (!urls.length) throw new Error("哔哩哔哩未返回可用的播放地址");
  const result = { sources: [...new Set(urls)].map(url => ({ url, headers })) };
  if (entry.videoInfo) {
    result.videoInfo = { ...entry.videoInfo, durationMilliseconds: data.timelength, chapters: await chapterList };
    result.audioSources = await audioList;
  }
  if (entries.length > 1) {
    result.playlist = entries.map(({ id, title }) => ({ id, title }));
    result.playlistIndex = index;
  }
  return result;
}
