/* EduTube Ethiopia offline shell — versioned cache, network-first HTML, cache-first static files. */
const CACHE_NAME = "edutube-shell-v2";
const SHELL = ["/", "/index.html", "/manifest.json", "/style.css", "/home-pro.css", "/upgrade.css", "/player-pro.css", "/super-controller.css", "/script.js", "/home-pro.js", "/upgrade.js", "/exam-center-pro.js", "/player-pro.js", "/super-controller.js", "/admin-advanced.js", "/app-upgrade.js", "/app-upgrade.css", "/site-recovery.js", "/assets/favicon-64.png", "/assets/logo-192.png", "/assets/logo-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith("edutube-shell-")&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const req=event.request, url=new URL(req.url);
  if(req.method!=="GET" || url.origin!==location.origin) return;
  if(req.mode==="navigate"){
    event.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy));return res;}).catch(()=>caches.match(req).then(r=>r||caches.match("/index.html"))));
    return;
  }
  // Keep the exam-bank fresh online; fall back to cache if offline.
  if(url.pathname.endsWith("/exam-bank.json")){
    event.respondWith(fetch(req).then(res=>{if(res.ok)caches.open(CACHE_NAME).then(c=>c.put(req,res.clone()));return res;}).catch(()=>caches.match(req)));
    return;
  }
  if(SHELL.includes(url.pathname)){
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{if(res.ok)caches.open(CACHE_NAME).then(c=>c.put(req,res.clone()));return res;})));
  }
});
