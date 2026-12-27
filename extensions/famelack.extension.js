// Mydea adapter for Famelack (famelack.com, formerly TV.Garden).
// Famelack is a directory of public live TV channels. Its site is a static-data SPA:
// every list is plain JSON on data.famelack.com (categories/all.json, categories/<slug>.json,
// countries/<cc>.json, plus country and language metadata), so no HTML parsing or private
// API is needed. Stream URLs come from those lists; the directory itself needs no login.
export const schemaVersion = 1;

export const meta = {
    id: "famelack",
    name: "Famelack Live",
    author: "Mydea",
    description: "Browse, search, and watch live TV channels from around the world on Famelack.",
    version: "1",
    url: "https://famelack.com/",
    icon: "https://famelack.com/",
    domains: ["*"]
};

export const capabilities = {
    query: true,
    search: { query: "search", type: "raw" },
    playback: { resolve: "stream" },
};

const dataRoot = "https://data.famelack.com/tv/";
const site = "https://famelack.com/";
const maxPageSize = 100;

// ---- Dictionaries (from data.famelack.com metadata, ordered by channel count) ----
// [slug, 中文名, English name]
const categories = [
    ["general", "综合", "General"],
    ["news", "新闻", "News"],
    ["religious", "宗教", "Religious"],
    ["music", "音乐", "Music"],
    ["entertainment", "娱乐", "Entertainment"],
    ["kids", "少儿", "Kids"],
    ["movies", "电影", "Movies"],
    ["sports", "体育", "Sports"],
    ["education", "教育", "Education"],
    ["culture", "文化", "Culture"],
    ["legislative", "议会", "Legislative"],
    ["series", "剧集", "Series"],
    ["animation", "动画", "Animation"],
    ["shop", "购物", "Shop"],
    ["documentary", "纪录片", "Documentary"],
    ["lifestyle", "生活", "Lifestyle"],
    ["business", "财经", "Business"],
    ["classic", "经典", "Classic"],
    ["comedy", "喜剧", "Comedy"],
    ["outdoor", "户外", "Outdoor"],
    ["travel", "旅游", "Travel"],
    ["cooking", "美食", "Cooking"],
    ["family", "家庭", "Family"],
    ["auto", "汽车", "Auto"],
    ["science", "科学", "Science"],
    ["top-news", "头条新闻", "Top News"],
    ["weather", "天气", "Weather"],
    ["relax", "放松", "Relax"],
    ["show", "演出", "Show"],
];

// [ISO 639 code, English name, native name]
const languages = [
    ["eng", "English", "English"],
    ["spa", "Spanish", "Español"],
    ["fra", "French", "Français"],
    ["rus", "Russian", "Русский"],
    ["hin", "Hindi", "हिन्दी"],
    ["ara", "Arabic", "العربية"],
    ["ita", "Italian", "Italiano"],
    ["por", "Portuguese", "Português"],
    ["deu", "German", "Deutsch"],
    ["tur", "Turkish", "Türkçe"],
    ["ron", "Romanian", "Română"],
    ["nld", "Dutch", "Nederlands"],
    ["zho", "Chinese", "中文"],
    ["ind", "Indonesian", "Bahasa Indonesia"],
    ["fas", "Persian", "فارسی"],
    ["tam", "Tamil", "தமிழ்"],
    ["kor", "Korean", "한국어"],
    ["vie", "Vietnamese", "Tiếng Việt"],
    ["ben", "Bengali", "বাংলা"],
    ["heb", "Hebrew", "עברית"],
    ["ell", "Greek", "Ελληνικά"],
    ["mal", "Malayalam", "മലയാളം"],
    ["urd", "Urdu", "اردو"],
    ["pan", "Punjabi", "ਪੰਜਾਬੀ"],
    ["tel", "Telugu", "తెలుగు"],
    ["tha", "Thai", "ไทย"],
    ["pol", "Polish", "Polski"],
    ["ukr", "Ukrainian", "Українська"],
    ["cat", "Catalan", "Català"],
    ["jpn", "Japanese", "日本語"],
    ["hun", "Hungarian", "Magyar"],
    ["ces", "Czech", "Čeština"],
    ["aze", "Azerbaijani", "Azərbaycan"],
    ["bul", "Bulgarian", "Български"],
    ["slk", "Slovak", "Slovenčina"],
    ["kur", "Kurdish", "Kurdî / کوردی"],
    ["kan", "Kannada", "ಕನ್ನಡ"],
    ["mar", "Marathi", "मराठी"],
    ["srp", "Serbian", "Српски"],
    ["zxx", "No speech", ""],
    ["sqi", "Albanian", "Shqip"],
    ["fin", "Finnish", "Suomi"],
    ["guj", "Gujarati", "ગુજરાતી"],
    ["asm", "Assamese", "অসমীয়া"],
    ["pap", "Papiamento", "Papiamentu"],
    ["tgl", "Tagalog", "Tagalog"],
    ["khm", "Khmer", "ខ្មែរ"],
    ["kaz", "Kazakh", "Қазақ тілі"],
    ["ori", "Odia", "ଓଡ଼ିଆ"],
    ["sin", "Sinhala", "සිංහල"],
    ["swe", "Swedish", "Svenska"],
    ["hrv", "Croatian", "Hrvatski"],
    ["bho", "Bhojpuri", "भोजपुरी"],
    ["pus", "Pashto", "پښتو"],
    ["eus", "Basque", "Euskara"],
    ["glg", "Galician", "Galego"],
    ["lug", "Ganda", "Luganda"],
    ["kat", "Georgian", "ქართული"],
    ["hat", "Haitian Creole", "Kreyòl ayisyen"],
    ["hye", "Armenian", "Հայերեն"],
    ["prd", "Dari", ""],
    ["lit", "Lithuanian", "Lietuvių"],
    ["ltz", "Luxembourgish", "Lëtzebuergesch"],
    ["bel", "Belarusian", "Беларуская"],
    ["dan", "Danish", "Dansk"],
    ["est", "Estonian", "Eesti"],
    ["msa", "Malay", "Melayu"],
    ["slv", "Slovenian", "Slovenščina"],
    ["swa", "Swahili", "Kiswahili"],
    ["lav", "Latvian", "Latviešu"],
    ["mon", "Mongolian", "Монгол"],
    ["kin", "Kinyarwanda", "Ikinyarwanda"],
    ["lao", "Lao", "ລາວ"],
    ["und", "Undetermined", ""],
    ["amh", "Amharic", "አማርኛ"],
    ["div", "Dhivehi", "ދިވެހި"],
    ["isl", "Icelandic", "Íslenska"],
    ["jav", "Javanese", "Jawa"],
    ["mkd", "Macedonian", "Македонски"],
    ["nep", "Nepali", "नेपाली"],
    ["som", "Somali", "Soomaali"],
    ["sun", "Sundanese", "Basa Sunda"],
    ["zza", "Zaza", "Zazaki"],
    ["afr", "Afrikaans", "Afrikaans"],
    ["bos", "Bosnian", "Bosanski"],
    ["gle", "Irish", "Gaeilge"],
    ["mlt", "Maltese", "Malti"],
    ["snd", "Sindhi", "سنڌي"],
    ["wol", "Wolof", "Wolof"],
    ["ceb", "Cebuano", "Cebuano"],
    ["ckb", "Central Kurdish", "کوردیی ناوەندی"],
    ["cgg", "Chiga", "Rukiga"],
    ["fil", "Filipino", "Filipino"],
    ["fon", "Fon", "Fɔ̀ngbè"],
    ["kal", "Greenlandic", "Kalaallisut"],
    ["hau", "Hausa", "Hausa"],
    ["hmn", "Hmong", "Hmoob / Moob"],
    ["kok", "Konkani", "कोंकणी"],
    ["cnr", "Montenegrin", "Crnogorski"],
    ["mri", "Māori", "Māori"],
    ["nor", "Norwegian", "Norsk"],
    ["ser", "Serrano", ""],
    ["arb", "Standard Arabic", "العربية الفصحى"],
    ["tmh", "Tamashek", ""],
    ["ttj", "Tooro", "Orutooro"],
    ["dje", "Zarma", "Zarmaciine"],
    ["abk", "Abkhazian", "Аԥсшәа"],
    ["ach", "Acoli", "Acoli"],
    ["adh", "Adhola", "Dhopadhola"],
    ["aar", "Afar", "Qafár af"],
    ["aho", "Ahom", ""],
    ["asp", "Algerian Sign Language", ""],
    ["alz", "Alur", "Dho-Alur"],
    ["ayb", "Ayizo Gbe", "Ayizɔ"],
    ["aym", "Aymara", "Aymar aru"],
    ["bba", "Baatonum", "Baatɔnum"],
    ["bak", "Bashkir", "Башҡорт"],
    ["mya", "Burmese", "မြန်မာ"],
    ["yue", "Cantonese", "粵語"],
    ["tzm", "Central Atlas Tamazight", "Tamaziɣt n laṭlaṣ"],
    ["nya", "Chewa", "Chi-Chewa"],
    ["hne", "Chhattisgarhi", "छत्तीसगढ़ी"],
    ["luo", "Dholuo", "Dholuo"],
    ["fao", "Faroese", "Føroyskt"],
    ["ful", "Fula", "Fulfulde / Pulaar / Pular"],
    ["gej", "Gen", ""],
    ["gom", "Goan Konkani", "कोंकणी"],
    ["gcf", "Guadeloupean Creole French", "Kréyòl Gwadloup"],
    ["guw", "Gun", "Gungbe"],
    ["hmo", "Hiri Motu", "Hiri Motu"],
    ["iku", "Inuktitut", "ᐃᓄᒃᑎᑐᑦ"],
    ["its", "Isekiri", "Iṣẹkírì"],
    ["icr", "Islander Creole English", ""],
    ["kab", "Kabyle", "Taqbaylit"],
    ["kdi", "Kumam", "Kumam"],
    ["laj", "Lango", "Lëblaŋo"],
    ["mai", "Maithili", "मैथिली"],
    ["lus", "Mizo", "Mizo ţawng"],
    ["xms", "Moroccan Sign Language", ""],
    ["mos", "Mossi", "Moore"],
    ["nyn", "Nyankole", "Runyankore"],
    ["nyo", "Nyoro", "Orunyoro"],
    ["gug", "Paraguayan Guaraní", "Avañe'ẽ"],
    ["que", "Quechua", "Runasimi"],
    ["run", "Rundi", "Ikirundi"],
    ["acf", "Saint Lucian Creole French", "Kwéyòl Sent Lisi"],
    ["sat", "Santali", "ᱥᱟᱱᱛᱟᱲᱤ"],
    ["scn", "Sicilian", "Sicilianu"],
    ["sfs", "South African Sign Language", ""],
    ["nbl", "South Ndebele", "isiNdebele seSewula"],
    ["ssw", "Swati", "siSwati"],
    ["shy", "Tachawit", "Tacawit"],
    ["shi", "Tachelhit", "ⵜⴰⵛⵍⵃⵉⵜ"],
    ["taq", "Tamasheq", "ⵜⴰⵎⴰⵌⴰⵆ"],
    ["rif", "Tarifit", "Tarifit"],
    ["tat", "Tatar", "Татар"],
    ["bod", "Tibetan", "བོད་སྐད་"],
    ["tig", "Tigre", "ትግሬ"],
    ["tir", "Tigrinya", "ትግርኛ"],
    ["tpi", "Tok Pisin", "Tok Pisin"],
    ["tso", "Tsonga", "Xitsonga"],
    ["tuk", "Turkmen", "Türkmen dili"],
    ["uig", "Uyghur", "ئۇيغۇرچە"],
    ["uzb", "Uzbek", "O‘zbek"],
    ["ven", "Venda", "Tshivenḓa"],
    ["cym", "Welsh", "Cymraeg"],
    ["fry", "Western Frisian", "Frysk"],
    ["xho", "Xhosa", "isiXhosa"],
    ["sah", "Yakut", "Саха тыла"],
    ["yor", "Yoruba", "Èdè Yorùbá"],
    ["yua", "Yucatec Maya", "Maaya T'aan"],
    ["zul", "Zulu", "isiZulu"],
];


const categoryIndex = {};
categories.forEach(function (row) { categoryIndex[row[0]] = row; });
const languageIndex = {};
languages.forEach(function (row) { languageIndex[row[0]] = row; });

// Famelack stores the United Kingdom as "uk"; its flag uses the ISO code "gb".
function regionCode(cc) {
    return cc === "uk" ? "gb" : cc;
}

// ---- Labels ----
function languageLabel(row) {
    const name = row[1];
    const native = row[2];
    if (!native || native === name) return name;
    return native + " (" + name + ")";
}

function flagOf(code) {
    const cc = regionCode(code);
    if (!/^[a-z]{2}$/.test(cc)) return "";
    return String.fromCodePoint(0x1f1e6 + cc.charCodeAt(0) - 97, 0x1f1e6 + cc.charCodeAt(1) - 97);
}

// ---- Option lists ----
const categoryOptions = [{ title: "全部分类", value: "" }].concat(categories.map(function (row) {
    return { title: row[1], value: row[0] };
}));
const languageOptions = [{ title: "全部语言", value: "" }].concat(languages.map(function (row) {
    return { title: languageLabel(row), value: row[0] };
}));
const accessOptions = [
    { title: "全部", value: "" },
    { title: "无地区限制", value: "open" },
    { title: "有地区限制", value: "blocked" },
];
const sourceOptions = [
    { title: "全部", value: "" },
    { title: "含直播流", value: "stream" },
    { title: "含 YouTube", value: "youtube" },
    { title: "仅 YouTube", value: "youtubeOnly" },
];
const sortOptions = [
    { title: "名称 A→Z", value: "name" },
    { title: "名称 Z→A", value: "nameDesc" },
    { title: "国家", value: "country" },
];

const keywordParam = { name: "keyword", title: "关键词", type: "input", placeholder: "频道名、地区代码或语言，留空浏览全部" };
const categoryParam = { name: "category", title: "分类", type: "enumeration", icon: "square.grid.2x2", enumOptions: categoryOptions };
const countryParam = { name: "country", title: "国家/地区", type: "region", icon: "globe" };
// Not named "language": the host fills a parameter of that name with the metadata language.
const languageParam = { name: "lang", title: "语言", type: "enumeration", icon: "character.bubble", enumOptions: languageOptions };
const accessParam = { name: "access", title: "地区限制", type: "enumeration", icon: "lock.circle", enumOptions: accessOptions };
const sourceParam = { name: "source", title: "片源", type: "enumeration", hide: true, enumOptions: sourceOptions };
const sortParam = { name: "sort", title: "排序", type: "enumeration", defaultValue: "name", icon: "arrow.up.arrow.down", enumOptions: sortOptions };
const pageParam = { name: "page", title: "页码", type: "page", defaultValue: "1", collapsed: true };
const countParam = { name: "count", title: "每页数量", type: "count", defaultValue: "30", collapsed: true };

export const queries = [
    {
        function: "catalog",
        title: "直播频道",
        description: "Filter live channels by keyword, region, category, language, availability, and source.",
        icon: "tv",
        resultType: "tvlive",
        fixedLayout: "landscape",
        onSelect: "play",
        preserveOrder: true,
        params: [keywordParam, categoryParam, countryParam, languageParam, accessParam, sourceParam, sortParam, pageParam, countParam],
    },
    {
        function: "random",
        title: "随机发现",
        description: "Pick random channels that match the filters. Each refresh gives a new selection.",
        icon: "shuffle",
        resultType: "tvlive",
        fixedLayout: "landscape",
        onSelect: "play",
        preserveOrder: true,
        cacheTtlInDays: 0,
        params: [
            categoryParam,
            countryParam,
            languageParam,
            accessParam,
            sourceParam,
            { name: "count", title: "数量", type: "count", defaultValue: "24", collapsed: true },
        ],
    },
    {
        function: "search",
        title: "搜索频道",
        resultType: "tvlive",
        fixedLayout: "landscape",
        onSelect: "play",
        preserveOrder: true,
        params: [
            { name: "query", title: "关键词", type: "input", required: true },
            pageParam,
            countParam,
        ],
    },
];

export const translation = {
    "Browse, search, and watch live TV channels from around the world on Famelack.": {
        "zh-Hans": "浏览、搜索和观看 Famelack 收录的全球电视直播频道。",
        "zh-Hant": "瀏覽、搜尋和觀看 Famelack 收錄的全球電視直播頻道。",
        ja: "Famelack に掲載された世界中のライブテレビチャンネルを閲覧、検索、視聴できます。",
        ko: "Famelack에 등록된 전 세계 라이브 TV 채널을 탐색하고 검색하고 시청합니다.",
    },
    "Filter live channels by keyword, region, category, language, availability, and source.": {
        "zh-Hans": "按关键词、地区、分类、语言、地区限制和片源筛选直播频道。",
        "zh-Hant": "依關鍵字、地區、分類、語言、地區限制和片源篩選直播頻道。",
        ja: "キーワード、地域、カテゴリ、言語、地域制限、配信元でライブチャンネルを絞り込みます。",
        ko: "키워드, 지역, 카테고리, 언어, 지역 제한, 소스로 라이브 채널을 필터링합니다.",
    },
    "Pick random channels that match the filters. Each refresh gives a new selection.": {
        "zh-Hans": "在筛选条件内随机抽取一批频道，每次刷新都会变化。",
        "zh-Hant": "在篩選條件內隨機抽取一批頻道，每次重新整理都會變化。",
        ja: "条件に合うチャンネルをランダムに選びます。更新するたびに内容が変わります。",
        ko: "조건에 맞는 채널을 무작위로 골라 보여 줍니다. 새로 고칠 때마다 바뀝니다.",
    },
};

// ---- Value helpers ----
function clean(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
}

function positive(value) {
    return /^[1-9]\d*$/.test(String(value == null ? "" : value));
}

function pageOf(value) {
    return positive(value) ? Number(value) : 1;
}

function pageSizeOf(value, fallback) {
    const size = _mydea.intValue(value);
    if (size == null || size < 1) return fallback;
    return Math.min(maxPageSize, size);
}

function categoryOf(value) {
    const raw = clean(value).toLowerCase();
    return raw && categoryIndex[raw] ? raw : "";
}

function countryOf(value) {
    const raw = clean(value).toLowerCase();
    if (!/^[a-z]{2}$/.test(raw)) return "";
    return raw === "gb" ? "uk" : raw;
}

function languageOf(value) {
    const raw = clean(value).toLowerCase();
    return raw && languageIndex[raw] ? raw : "";
}

function accessOf(value) {
    const raw = clean(value);
    return raw === "open" || raw === "blocked" ? raw : "";
}

function sourceOf(value) {
    const raw = clean(value);
    return raw === "stream" || raw === "youtube" || raw === "youtubeOnly" ? raw : "";
}

function sortOf(value) {
    const raw = clean(value);
    return raw === "name" || raw === "nameDesc" || raw === "country" ? raw : "name";
}

function isStreamURL(value) {
    return /^https?:\/\/[^\s"'<>\\]+$/i.test(clean(value));
}

function channelMedia(channel) {
    const sources = channel && channel.sources ? channel.sources : {};
    const streams = Array.isArray(sources.streams) ? sources.streams.filter(isStreamURL) : [];
    const youtube = Array.isArray(sources.youtube) ? sources.youtube.filter(isStreamURL) : [];
    return { streams: streams, youtube: youtube };
}

// ---- Data ----
async function fetchList(path) {
    const response = await _mydea.http.get(dataRoot + path, { headers: { Accept: "application/json" } });
    if (!response || response.error) {
        throw new Error("Famelack 请求失败：" + (clean(response && response.error) || "网络错误"));
    }
    // The native region picker includes regions without a Famelack country file.
    if (response.statusCode === 404 && path.startsWith("countries/")) return [];
    let body = response.data;
    if (typeof body === "string") {
        try { body = JSON.parse(body); }
        catch (error) { body = null; }
    }
    const status = Number(response.statusCode || 0);
    if (status < 200 || status >= 300) throw new Error("Famelack 返回 HTTP " + status);
    if (!Array.isArray(body)) throw new Error("Famelack 返回的数据无效");
    return body;
}

// A category list is the narrowest prebuilt file; a country list is tiny. Only an unfiltered
// request needs the full directory (about 2 MB).
async function loadChannels(filters) {
    if (filters.category) return await fetchList("categories/" + filters.category + ".json");
    if (filters.country) return await fetchList("countries/" + filters.country + ".json");
    return await fetchList("categories/all.json");
}

function haystack(channel) {
    const cc = clean(channel.country).toLowerCase();
    const parts = [clean(channel.name), regionCode(cc), cc];
    const list = Array.isArray(channel.languages) ? channel.languages : [];
    for (const code of list) {
        const row = languageIndex[code];
        if (row) {
            parts.push(row[1]);
            parts.push(row[2]);
        }
        parts.push(String(code));
    }
    return parts.join(" ").toLowerCase();
}

function matches(channel, filters) {
    if (filters.country && clean(channel.country).toLowerCase() !== filters.country) return false;
    if (filters.lang) {
        const list = Array.isArray(channel.languages) ? channel.languages : [];
        if (list.indexOf(filters.lang) === -1) return false;
    }
    if (filters.access === "open" && channel.isGeoBlocked === true) return false;
    if (filters.access === "blocked" && channel.isGeoBlocked !== true) return false;
    if (filters.source) {
        const media = channelMedia(channel);
        if (filters.source === "stream" && !media.streams.length) return false;
        if (filters.source === "youtube" && !media.youtube.length) return false;
        if (filters.source === "youtubeOnly" && (media.streams.length || !media.youtube.length)) return false;
    }
    if (filters.keyword && haystack(channel).indexOf(filters.keyword) === -1) return false;
    return true;
}

function compareText(a, b) {
    const x = a.toLowerCase();
    const y = b.toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
}

function sortChannels(channels, sort) {
    const list = channels.slice();
    if (sort === "nameDesc") {
        list.sort(function (a, b) { return compareText(clean(b.name), clean(a.name)); });
    } else if (sort === "country") {
        list.sort(function (a, b) {
            const byCountry = compareText(clean(a.country), clean(b.country));
            return byCountry !== 0 ? byCountry : compareText(clean(a.name), clean(b.name));
        });
    } else {
        list.sort(function (a, b) { return compareText(clean(a.name), clean(b.name)); });
    }
    return list;
}

// ---- Cards ----
function youtubeIdOf(youtube) {
    for (const url of youtube) {
        const match = /^https:\/\/www\.youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})(?:[?#]|$)/.exec(url);
        if (match) return match[1];
    }
    return "";
}

// Famelack has no channel artwork. Prefer a video thumbnail when an embed is available.
function artworkOf(cc, videoId) {
    if (videoId) return "https://i.ytimg.com/vi/" + videoId + "/mqdefault.jpg";
    return "https://flagcdn.com/w640/" + regionCode(cc) + ".png";
}

function cardOf(channel, category) {
    const nanoid = clean(channel && channel.nanoid);
    const name = clean(channel && channel.name);
    const cc = clean(channel && channel.country).toLowerCase();
    if (!name || !/^[A-Za-z0-9_-]+$/.test(nanoid) || !/^[a-z]{2}$/.test(cc)) return null;

    const media = channelMedia(channel);
    const langs = (Array.isArray(channel.languages) ? channel.languages : []).filter(function (code) {
        return typeof code === "string" && code;
    });

    const region = regionCode(cc).toUpperCase();
    const subtitle = [flagOf(cc) + " " + region];
    if (category) subtitle.push(category[1]);
    if (langs.length) {
        const first = languageIndex[langs[0]];
        const label = first ? languageLabel(first) : langs[0];
        subtitle.push(langs.length > 1 ? label + " +" + (langs.length - 1) : label);
    }

    const parts = [];
    if (media.streams.length && media.youtube.length) parts.push("直播流 " + media.streams.length + " 路 · 另含 YouTube 源");
    else if (media.streams.length) parts.push("直播流 " + media.streams.length + " 路");
    else if (media.youtube.length) parts.push("YouTube 直播源");
    parts.push(channel.isGeoBlocked === true ? "有地区限制" : "无地区限制");

    const videoId = youtubeIdOf(media.youtube);
    const artwork = artworkOf(cc, videoId);
    const tagline = subtitle.join(" · ");
    const item = {
        id: cc + ":" + nanoid,
        title: name,
        mediaType: "video",
        link: site + "tv/" + cc + "/" + nanoid,
        poster: artwork,
        backdrop: artwork,
        tagline: tagline,
        genreTitle: tagline,
        description: parts.join(" · "),
        originCountry: [region],
    };
    if (langs.length) item.originalLanguage = langs[0];
    // Without a stream, the card is the YouTube broadcast itself and opens in the YouTube player.
    if (!media.streams.length && videoId) {
        item.id = "youtube:" + videoId;
        item.sourceType = "youtube";
        item.link = item.videoUrl = "https://www.youtube.com/watch?v=" + videoId;
    }
    return _mydea.mediaItem(item);
}

function cardsOf(channels, category) {
    const rows = [];
    const seen = new Set();
    for (const channel of channels) {
        const card = cardOf(channel, category);
        // Two channels can share one YouTube broadcast.
        if (!card || seen.has(card.id)) continue;
        seen.add(card.id);
        rows.push(card);
    }
    return rows;
}

function filtersOf(params, withKeyword) {
    const p = params || {};
    return {
        category: categoryOf(p.category),
        country: countryOf(p.country),
        lang: languageOf(p.lang),
        access: accessOf(p.access),
        source: sourceOf(p.source),
        keyword: withKeyword ? clean(p.keyword).toLowerCase() : "",
    };
}

async function selectChannels(filters) {
    const channels = await loadChannels(filters);
    const rows = [];
    for (const channel of channels) {
        if (!channel || typeof channel !== "object") continue;
        if (matches(channel, filters)) rows.push(channel);
    }
    return rows;
}

// ---- Queries ----
export async function catalog(params) {
    const p = params || {};
    const filters = filtersOf(p, true);
    const channels = sortChannels(await selectChannels(filters), sortOf(p.sort));
    const category = filters.category ? categoryIndex[filters.category] : null;
    const page = pageOf(p.page);
    const size = pageSizeOf(p.count, 30);
    const start = (page - 1) * size;
    return cardsOf(channels.slice(start, start + size), category);
}

export async function random(params) {
    const p = params || {};
    const filters = filtersOf(p, false);
    const channels = await selectChannels(filters);
    const category = filters.category ? categoryIndex[filters.category] : null;
    const size = Math.min(channels.length, pageSizeOf(p.count, 24));
    // Partial Fisher-Yates shuffle: only the first `size` slots are randomized.
    for (let i = 0; i < size; i++) {
        const j = i + Math.floor(Math.random() * (channels.length - i));
        const picked = channels[i];
        channels[i] = channels[j];
        channels[j] = picked;
    }
    return cardsOf(channels.slice(0, size), category);
}

export async function search(params) {
    const p = params || {};
    const keyword = clean(p.query != null ? p.query : p.keyword).toLowerCase();
    if (!keyword) return [];
    const filters = { category: "", country: "", lang: "", access: "", source: "", keyword: keyword };
    const channels = sortChannels(await selectChannels(filters), "name");
    const page = pageOf(p.page);
    const size = pageSizeOf(p.count, 30);
    const start = (page - 1) * size;
    return cardsOf(channels.slice(start, start + size), null);
}

// ---- Playback ----
// The card id is "<country>:<nanoid>", so the resolver only downloads that country's list.
export async function stream(request) {
    const id = clean(request && request.id);
    const match = /^([a-z]{2}):([A-Za-z0-9_-]+)$/.exec(id);
    if (!match) throw _mydea.fail("invalidInput", "无法识别的频道标识");
    const cc = match[1];
    const nanoid = match[2];
    const list = await fetchList("countries/" + cc + ".json");
    let channel = null;
    for (const item of list) {
        if (item && clean(item.nanoid) === nanoid) {
            channel = item;
            break;
        }
    }
    if (!channel) throw _mydea.fail("notFound", "没有找到该频道");
    const media = channelMedia(channel);
    const sources = media.streams.map(function (url, index) {
        return { name: "线路 " + (index + 1), url: url };
    });
    if (!sources.length) {
        if (media.youtube.length) throw _mydea.fail("unavailable", "该频道仅有 YouTube 直播源，无法直接播放");
        throw _mydea.fail("unavailable", "该频道暂无可播放的直播源");
    }
    return { sources: sources };
}
