export const schemaVersion = 1;
export const meta = {
  description: "Videos recommended by Hacker News",
  version: "1", id: "hackertube", name: "HackerTube", author: "Mydea",
  url: "https://hackertube.org/", icon: "builtin:hackertube",
  domains: ["hackertube.org"], requiresMetadataCompletion: false,
};
export const config = [{name:"requestTimeout", title:"Timeout in seconds", type:"count", defaultValue:30}];

function options(values) {
  return values.map(function (v) { return { title: v[0], value: v[1] }; });
}
const all = ["All", ""];
const filters = [
  {key:"title", title:"Title", type:"text"},
  {key:"channelTitle", title:"Channel", type:"text"},
  {key:"publishedAt", title:"Published", type:"date"},
  {key:"duration", title:"Duration (sec)", type:"number"},
];
export const queries = [
  {
    function:"videos", title:"Videos by Filter", symbol:"line.3.horizontal.decrease.circle",
    resultType:"youtube", preserveOrder:true, map:"map", filters:filters,
    params:[
      {name:"category", title:"Category", icon:"square.grid.2x2", type:"enumeration", lookup:"categories", enumOptions:options([all])},
      {name:"upload_date", title:"Upload Date", icon:"calendar", type:"enumeration", enumOptions:options([all,["Past year","year"],["2020s","2020s"],["2010s","2010s"],["2000s","2000s"]])},
      {name:"type", title:"Type", icon:"play.rectangle", type:"enumeration", enumOptions:options([all,["Talk","talk"],["Lecture","lecture"],["Explainer","explainer"],["Tutorial","tutorial"],["Documentary","documentary"],["Interview","interview"],["Demo","demo"],["Commentary","commentary"],["Comedy","comedy"],["Music","music"]])},
      {name:"duration", title:"Duration", icon:"clock", type:"enumeration", enumOptions:options([all,["Under 4 minutes","short"],["4–20 minutes","medium"],["20–60 minutes","long"],["Over 1 hour","xlong"]])},
      {name:"features", title:"Features", icon:"sparkles", type:"multi_select", enumOptions:options([["Hidden gems","gems"],["Evergreen only","evergreen"]])},
      {name:"sort_by", title:"Sort by", icon:"arrow.up.arrow.down", type:"enumeration", enumOptions:options([["Best first",""],["Recently recommended","recent"],["Upload date","date"],["Oldest first","old"],["View count","views"],["Like ratio","liked"]])},
      {name:"page", title:"Page", type:"page", defaultValue:"1", collapsed:true},
      {name:"offset", title:"Offset", type:"offset", collapsed:true},
      {name:"page_size", title:"Page Size", type:"count", defaultValue:"30", required:true, collapsed:true},
    ],
  },
  {
    function:"playlist", title:"Playlist", symbol:"list.bullet.rectangle",
    resultType:"youtube", preserveOrder:true, map:"map", filters:filters,
    params:[
      {name:"playlist_shortcut", title:"Playlists", icon:"list.bullet", type:"enumeration", shortcut:"playlist", lookup:"playlists"},
      {name:"playlist", title:"Playlist", type:"input", required:true, paste:true, lookup:"playlistName", placeholder:"Playlist slug or HackerTube URL"},
      {name:"order", title:"Order", icon:"arrow.up.arrow.down", type:"enumeration", defaultValue:"original", required:true, enumOptions:options([["Original","original"],["Reversed","reversed"]])},
    ],
    variables:[{name:"_playlist",title:"Playlist",param:"playlist"}], defaultTitle:"$_playlist",
  },
];

async function getJSON(path) {
  var response = await _mydea.http.get("https://hackertube.org" + path, {headers:{Accept:"application/json"}});
  if (!response || typeof response.statusCode !== "number" || response.statusCode < 200 || response.statusCode >= 300) throw new Error("HackerTube request failed (HTTP " + ((response || {}).statusCode || 0) + ")");
  var data = response.data;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch (_) { throw new Error("Invalid HackerTube response"); } }
  return data;
}
function array(data) {
  if (!Array.isArray(data)) throw new Error("Invalid HackerTube response");
  return data;
}
export async function categories() {
  var areas = array(await getJSON("/api/browse")), result = [];
  areas.forEach(function(area) {
    if (!area || !Array.isArray(area.categories)) throw new Error("Invalid HackerTube categories");
    result.push({title:area.name, value:"", isGroup:true});
    area.categories.forEach(function(cat) { if (cat && cat.id && cat.name) result.push({value:String(cat.id),title:String(cat.name)}); });
  });
  return result;
}
export async function playlists() {
  return array(await getJSON("/api/playlists")).filter(function(p) { return p && p.slug && p.title; }).map(function(p) { return {value:String(p.slug),title:String(p.title)}; });
}
export async function playlistName(request) {
  var input = _mydea.text((request || {}).keyword), match = input.match(/^https:\/\/hackertube\.org\/p\/([^/?#]+)\/?(?:[?#].*)?$/i);
  var slug = match ? match[1] : input;
  var found = (await playlists()).find(function(p) { return p.value === slug; });
  return found ? [{value:input, title:found.title}] : [];
}
function rows(data) {
  return array(data).map(function(row) {
    row = row || {};
    return {videoId:row.vid,title:row.title,channelTitle:row.channel,publishedAt:row.published,duration:row.duration_s,thumbnail:row.thumbnail};
  });
}
export async function videos(params) {
  var p = params || {}, size = Math.max(1, _mydea.intValue(p.page_size) || 30), page = Math.max(1, _mydea.intValue(p.page) || 1);
  var offset = _mydea.intValue(p.offset);
  var args = ["offset=" + (offset == null ? (page - 1) * size : Math.max(0, offset)), "n=" + size];
  [["category","cat"],["upload_date","date"],["type","type"],["duration","dur"],["sort_by","sort"]].forEach(function(pair) {
    var value = _mydea.text(p[pair[0]]); if (value) args.push(pair[1] + "=" + encodeURIComponent(value));
  });
  var features = Array.isArray(p.features) ? p.features : _mydea.text(p.features).split(",");
  if (features.indexOf("gems") >= 0) args.push("gems=1");
  if (features.indexOf("evergreen") >= 0) args.push("evergreen=1");
  return rows(await getJSON("/api/list?" + args.join("&")));
}
export async function playlist(params) {
  var input = _mydea.text((params || {}).playlist), match = input.match(/^https:\/\/hackertube\.org\/p\/([^/?#]+)\/?(?:[?#].*)?$/i);
  var slug = match ? match[1] : input;
  if (!/^[\w-]+$/.test(slug)) throw new Error("Enter a HackerTube playlist slug or URL");
  var data = await getJSON("/api/playlist?slug=" + encodeURIComponent(slug));
  if (!data || typeof data !== "object" || !Array.isArray(data.videos)) throw new Error("HackerTube playlist is unavailable");
  var videos = rows(data.videos);
  return (params || {}).order === "reversed" ? videos.reverse() : videos;
}
export function map(data) { return array(data).map(function(row) { if (!row || !_mydea.text(row.videoId)) { return null; } return _mydea.youtubeItem(row); }).filter(function(item) { return item != null; }); }

// Service contract, schemaVersion 1 (ARCH-service-contract §3.2): what the core may ask this module for.
export const capabilities = {
  query: true,
  lookup: {
    categories: "categories",
    playlists: "playlists",
    playlistName: "playlistName",
  },
};
