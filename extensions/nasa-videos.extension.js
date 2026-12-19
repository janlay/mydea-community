export const schemaVersion = 1;

const api = "https://images-api.nasa.gov";
export const meta = {
    id: "nasa-videos",
    name: "NASA Videos",
    description: "Search and play public NASA videos by keyword. Requires Mydea with external video playback support.",
    version: "1",
    author: "Mydea",
    url: "https://images.nasa.gov/",
    icon: "http://nasa.gov",
    domains: ["images-api.nasa.gov", "images-assets.nasa.gov"],
};

export const capabilities = { query: true, playback: { resolve: "stream" } };

export const queries = [{
    function: "videos",
    title: "NASA Videos",
    icon: "sparkles.tv",
    resultType: "video",
    preserveOrder: true,
    params: [
        { name: "keyword", title: "Keyword", type: "input", defaultValue: "artemis" },
    ],
}];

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

export async function videos(params) {
    const keyword = _mydea.text(params.keyword) || "artemis";
    const rows = await getJSON("/search?q=" + encodeURIComponent(keyword) + "&media_type=video&page_size=8");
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

export async function stream(request) {
    const files = await getJSON("/asset/" + encodeURIComponent(request.id));
    const mp4 = files.map(file => assetURL(file.href)).filter(url => url && /\.mp4$/i.test(url));
    const preference = ["~medium.mp4", "~small.mp4", "~mobile.mp4", "~large.mp4", "~orig.mp4"];
    const ordered = preference.flatMap(suffix => mp4.filter(url => url.toLowerCase().endsWith(suffix)));
    return { sources: [...new Set([...ordered, ...mp4.filter(url => !/~preview\.mp4$/i.test(url))])].map(url => ({ url })) };
}
