// Only published posts from the configured Page are returned. The token stays on the server.
const text = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
function safeUrl(value, type) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const isFacebook = host === "facebook.com" || host.endsWith(".facebook.com");
    const isCdn = host.endsWith(".fbcdn.net") || host.endsWith(".fbsbx.com");
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return (type === "image" ? isFacebook || isCdn : isFacebook) ? url.href : null;
  } catch { return null; }
}
export function normalizePosts(data) {
  if (!Array.isArray(data)) return [];
  return data.map(post => {
    const url = safeUrl(post.permalink_url, "link");
    const timestamp = Date.parse(post.created_time);
    const message = text(post.message, 1400);
    const image = safeUrl(post.full_picture, "image");
    if (!url || !Number.isFinite(timestamp) || (!message && !image)) return null;
    return {url, message, image, publishedAt:new Date(timestamp).toISOString()};
  }).filter(Boolean).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,12);
}
export default async function handler(req,res) {
  if (req.method !== "GET") return res.status(405).json({ok:false});
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const version = process.env.FACEBOOK_GRAPH_VERSION || "v27.0";
  res.setHeader("Cache-Control", "no-store");
  if (!pageId || !token || !/^\d+$/.test(pageId) || !/^v\d+\.\d+$/.test(version)) {
    return res.status(200).json({ok:true, configured:false, posts:[]});
  }
  try {
    const url = new URL("https://graph.facebook.com/"+version+"/"+pageId+"/published_posts");
    url.searchParams.set("fields","message,created_time,permalink_url,full_picture");
    url.searchParams.set("limit","12");
    const response = await fetch(url, {headers:{Authorization:"Bearer "+token}, signal:AbortSignal.timeout(7000), redirect:"error"});
    if (!response.ok) return res.status(502).json({ok:false, configured:true, posts:[]});
    const result = await response.json();
    if (result.error || !Array.isArray(result.data)) return res.status(502).json({ok:false, configured:true, posts:[]});
    res.setHeader("Cache-Control","public, max-age=60, s-maxage=900, stale-while-revalidate=1800");
    return res.status(200).json({ok:true, configured:true, posts:normalizePosts(result.data), pageUrl:"https://www.facebook.com/"+pageId});
  } catch { return res.status(502).json({ok:false, configured:true, posts:[]}); }
}
