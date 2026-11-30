const V="revision-pro-v2";
const LOCAL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
const CDN=["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js","https://fonts.googleapis.com/css2?family=Quicksand:wght@400;600;700&display=swap"];
self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await c.addAll(LOCAL);
    await Promise.allSettled(CDN.map(async u=>{const r=await fetch(u,{mode:"no-cors"});await c.put(u,r);}));
    self.skipWaiting();
  })());
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  if(/wikipedia\.org|wiktionary\.org/.test(e.request.url))return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(e.request,{ignoreSearch:false});
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==="opaque"))c.put(e.request,r.clone());return r;}).catch(()=>null);
    return hit||(await net)||(await c.match("./index.html"));
  })());
});
