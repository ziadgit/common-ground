// Run after Vite builds. A new generation is installed only if all files load.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const assets = [
  "index.html",
  ...readdirSync("dist/intro").map(f=>"intro/"+f),
  "corner.glb",
  "ellis.glb",
  ...readdirSync("dist/ellis").map((f) => "ellis/" + f),
  "sentinel.jpg",
  "droid.txt",
  ...readdirSync("dist/bakery").map((f) => "bakery/" + f),
  ...readdirSync("dist/site").map((f) => "site/" + f),
  ...readdirSync("dist/assets").map((f) => "assets/" + f),
];
const hash = createHash("sha256");
for (const file of assets) hash.update(readFileSync("dist/" + file));
writeFileSync(
  "dist/sw.js",
  `
const name='ground-'+${JSON.stringify(hash.digest("hex").slice(0, 14))}
const assets=${JSON.stringify(assets.map((a) => "/" + a))}
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('ground-')&&key!==name)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 if(u.pathname==='/'||u.pathname==='/index.html'){
 e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')))
 }else if(assets.includes(u.pathname)){
 e.respondWith(caches.match(u.pathname).then(r=>r||fetch(e.request)))
 }
})
`,
);
