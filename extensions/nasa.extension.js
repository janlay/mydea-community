export const schemaVersion = 1;

const api = "https://images-api.nasa.gov";
export const meta = {
    id: "nasa",
    name: "NASA",
    description: "Search and play public NASA videos by keyword. Requires Mydea with external video playback support.",
    version: "1",
    author: "Mydea",
    url: "https://images.nasa.gov/",
    icon: "http://nasa.gov",
    domains: ["images-api.nasa.gov", "images-assets.nasa.gov"],
};

export const capabilities = {
    query: true,
    search: { query: "videos", type: "raw" },
    playback: { resolve: "stream" },
};

const centers = [
    ["Johnson Space Center", "JSC"], ["Kennedy Space Center", "KSC"], ["Goddard Space Flight Center", "GSFC"],
    ["Jet Propulsion Laboratory", "JPL"], ["Ames Research Center", "ARC"], ["Marshall Space Flight Center", "MSFC"],
    ["Glenn Research Center", "GRC"], ["Langley Research Center", "LaRC"], ["Armstrong Flight Research Center", "AFRC"],
    ["Stennis Space Center", "SSC"], ["NASA Headquarters", "HQ"],
];
const thisYear = new Date().getFullYear();
const years = Array.from({ length: 12 }, (_, i) => String(thisYear - i));

export const queries = [
    {
        function: "videos",
        title: "Search",
        icon: "sparkles.tv",
        resultType: "video", fixedLayout: "landscape",
        preserveOrder: true,
        params: [
            { name: "keyword", title: "Keyword", type: "input", defaultValue: "artemis" },
        ],
    },
    {
        function: "browse",
        title: "Browse",
        icon: "line.3.horizontal.decrease.circle",
        resultType: "video", fixedLayout: "landscape",
        preserveOrder: true,
        params: [
            { name: "center", title: "Center", type: "enumeration", icon: "building.2", enumOptions: centers.map(([title, value]) => ({ title, value })) },
            { name: "year", title: "Year", type: "enumeration", icon: "calendar", enumOptions: years.map(y => ({ title: y, value: y })) },
            { name: "topic", title: "Topic", type: "input" },
            { name: "page", title: "Page", type: "page", defaultValue: "1", collapsed: true },
        ],
    },
];

async function getJSON(path) {
    const response = await _mydea.http.get(api + path, { headers: { Accept: "application/json" } });
    if (!response || response.error || response.statusCode < 200 || response.statusCode >= 300) {
        throw new Error("NASA request failed (HTTP " + (response?.statusCode || 0) + ")");
    }
    const data = typeof response.data === "string" ? JSON.parse(response.data) : response.data;
    if (!Array.isArray(data?.collection?.items)) throw new Error("Invalid NASA response");
    return data.collection.items;
}

function assetURL(value) {
    // NASA's manifest sometimes returns HTTP and literal spaces. Use HTTPS on the same host.
    const match = /^https?:\/\/images-assets\.nasa\.gov\/(video\/[^?#]+)$/i.exec(value || "");
    if (!match) return undefined;
    return "https://images-assets.nasa.gov/" + match[1].split("/").map(part => {
        try { return encodeURIComponent(decodeURIComponent(part)); }
        catch (_) { return encodeURIComponent(part); }
    }).join("/");
}

function cards(rows) {
    return rows.flatMap(row => {
        const data = row.data?.[0];
        if (!data?.nasa_id || !data.title) return [];
        const preview = row.links?.find(link => link.rel === "preview");
        return [_mydea.mediaItem({
            id: data.nasa_id,
            title: data.title,
            mediaType: "video",
            link: "https://images.nasa.gov/details/" + encodeURIComponent(data.nasa_id),
            poster: assetURL(preview?.href),
            releaseDate: data.date_created?.slice(0, 10),
        })];
    });
}

function search(fields, page) {
    const query = Object.entries({ ...fields, media_type: "video", page_size: 8, page: page || 1 })
        .filter(([, value]) => value)
        .map(([key, value]) => key + "=" + encodeURIComponent(value));
    return getJSON("/search?" + query.join("&")).then(cards);
}

// Also serves the "search" capability, which passes the text as `query`.
export async function videos(params) {
    return search({ q: _mydea.text(params.keyword ?? params.query) || "artemis" }, params.page);
}

export async function browse(params) {
    const center = _mydea.text(params.center), year = _mydea.text(params.year), topic = _mydea.text(params.topic);
    const page = /^[1-9]\d*$/.test(String(params.page || "")) ? params.page : 1;
    return search({
        q: topic || (center || year ? "" : "nasa"),
        center, year_start: year, year_end: year,
    }, page);
}

export async function stream(request) {
    const files = await getJSON("/asset/" + encodeURIComponent(request.id));
    const mp4 = files.map(file => assetURL(file.href)).filter(url => url && /\.mp4$/i.test(url));
    const preference = ["~medium.mp4", "~small.mp4", "~mobile.mp4", "~large.mp4", "~orig.mp4"];
    const ordered = preference.flatMap(suffix => mp4.filter(url => url.toLowerCase().endsWith(suffix)));
    return { sources: [...new Set([...ordered, ...mp4.filter(url => !/~preview\.mp4$/i.test(url))])].map(url => ({ url })) };
}
