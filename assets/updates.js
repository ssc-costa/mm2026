const homeUpdates = document.querySelector("[data-updates-home]");
const archive = document.querySelector("[data-updates-archive]");
const target = homeUpdates || archive;
if (target) {
  const postsGrid = target.querySelector("[data-posts]");
  let livePosts = [];
  let pageUrl = "";
  const translations = () => document.documentElement.lang === "es"
    ? { title:"Novedades de Mr Move",intro:"Publicaciones de nuestra página de Facebook.",link:"Ver en Facebook ↗",all:"Todas las novedades →",photo:"Foto de la publicación" }
    : { title:"Latest updates from Mr Move",intro:"Posts from our Facebook business page.",link:"View on Facebook ↗",all:"All updates →",photo:"Post photo" };
  function renderPosts() {
    const labels = translations();
    if (!livePosts.length) return;
    if (homeUpdates) {
      document.querySelector("#updates-title").textContent = labels.title;
      document.querySelector("#updates-intro").textContent = labels.intro;
      const link = target.querySelector("[data-updates-link]");
      link.hidden = false; link.textContent = labels.all;
    }
    const pageLink = target.querySelector("[data-facebook-page]");
    if (pageLink && pageUrl) { pageLink.href = pageUrl; pageLink.hidden = false; }
    postsGrid.replaceChildren();
    for (const post of livePosts.slice(0,homeUpdates ? 3 : 12)) {
      const article = document.createElement("article");
      article.className = "post-card";
      if (post.image) {
        const image = document.createElement("img");
        image.src = post.image; image.alt = labels.photo; image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        image.addEventListener("error",()=>image.remove()); article.append(image);
      }
      const content = document.createElement("div"); content.className="post-content";
      const date = document.createElement("time"); date.dateTime=post.publishedAt;
      date.textContent=new Intl.DateTimeFormat(document.documentElement.lang==="es"?"es-ES":"en-GB",{dateStyle:"medium",timeZone:"Europe/Madrid"}).format(new Date(post.publishedAt));
      content.append(date);
      if (post.message) {
        const p = document.createElement("p");
        const limit = homeUpdates ? 230 : 1000;
        p.textContent = post.message.slice(0,limit)+(post.message.length>limit?"…":""); content.append(p);
      }
      const link=document.createElement("a"); link.className="text-link";link.href=post.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=labels.link;
      content.append(link);article.append(content);postsGrid.append(article);
    }
    if (archive) archive.querySelector("[data-feed-status]").hidden = true;
  }
  document.addEventListener("mrmove-language-change",renderPosts);
  fetch("/api/facebook-updates", {headers:{Accept:"application/json"}}).then(res=>res.ok?res.json():null).then(result=>{
    if (result?.configured && Array.isArray(result.posts) && result.posts.length) {
      livePosts=result.posts; pageUrl=result.pageUrl; renderPosts();
    } else if (archive) archive.querySelector("[data-feed-status]").textContent="There are no Facebook updates available right now. Please check back later.";
  }).catch(()=>{if(archive)archive.querySelector("[data-feed-status]").textContent="Updates are temporarily unavailable. Please check back later.";});
}
