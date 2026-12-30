import test from "node:test";
import assert from "node:assert/strict";
import handler, {normalizePosts} from "../api/facebook-updates.js";

const valid = {message:"Mr Move job",created_time:"2026-12-29T10:00:00+0000",permalink_url:"https://www.facebook.com/123/posts/456",full_picture:"https://scontent.xx.fbcdn.net/example.jpg"};
test("normalizes, sorts and limits published posts",()=>{
 const posts=normalizePosts([{...valid,created_time:"2026-12-01T10:00:00Z"},valid,{...valid,permalink_url:"https://example.com/post"}, {...valid,message:"",full_picture:"javascript:alert(1)"}, {...valid,full_picture:"https://example.com/image.jpg"}]);
 assert.equal(posts.length,3); assert.equal(posts[0].publishedAt,"2026-12-29T10:00:00.000Z"); assert.equal(posts[2].publishedAt,"2026-12-01T10:00:00.000Z"); assert.equal(posts[1].image,null);
 assert.equal(normalizePosts(Array.from({length:20},()=>valid)).length,12);
});
function response() {
 return {headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(body){this.body=body;return this;}};
}
test("unconfigured mode returns a safe empty result",async()=>{
 const original=process.env.FACEBOOK_PAGE_ACCESS_TOKEN;delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
 const res=response();await handler({method:"GET"},res);
 assert.equal(res.statusCode,200);assert.deepEqual(res.body,{ok:true,configured:false,posts:[]});
 if(original!==undefined)process.env.FACEBOOK_PAGE_ACCESS_TOKEN=original;
});
test("configured fetch is server-only and only reads published page posts",async t=>{
 const before={...process.env};const realFetch=globalThis.fetch;
 t.after(()=>{globalThis.fetch=realFetch; for(const key of ["FACEBOOK_PAGE_ID","FACEBOOK_PAGE_ACCESS_TOKEN","FACEBOOK_GRAPH_VERSION"]){if(before[key]===undefined)delete process.env[key];else process.env[key]=before[key];}});
 process.env.FACEBOOK_PAGE_ID="123";process.env.FACEBOOK_PAGE_ACCESS_TOKEN="mock-token";process.env.FACEBOOK_GRAPH_VERSION="v27.0";
 globalThis.fetch=async (url,options)=>{
   assert.equal(url.pathname,"/v27.0/123/published_posts");
   assert.equal(options.headers.Authorization,"Bearer mock-token");
   assert.equal(url.searchParams.has("access_token"),false);
   return {ok:true,json:async()=>({data:[valid]})};
 };
 const res=response();await handler({method:"GET"},res);
 assert.equal(res.statusCode,200);assert.equal(res.body.posts.length,1);assert.equal(JSON.stringify(res.body).includes("mock-token"),false);assert.match(res.headers["Cache-Control"],/s-maxage=900/);
 globalThis.fetch=async()=>({ok:false});
 const failure=response();await handler({method:"GET"},failure);assert.equal(failure.statusCode,502);assert.deepEqual(failure.body.posts,[]);
});

test("homepage prioritises the quote form, then Facebook updates, before services", async () => {
 const {readFile}=await import("node:fs/promises");
 const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
 const quote=html.indexOf('id="quote"');
 const updates=html.indexOf('id="updates"');
 const services=html.indexOf('id="services"');
 assert.ok(quote>=0 && updates>quote && services>updates);
 assert.match(html,/data-posts tabindex="0" role="region" aria-labelledby="updates-title"/);
 const css=await readFile(new URL("../assets/home.css",import.meta.url),"utf8");
 assert.match(css,/\.home \.updates-section \.updates-grid\s*\{[^}]*overflow-x:auto/);
});
