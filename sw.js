// Keeps a copy of the page on the phone, so it opens with no signal.
// Shows the saved copy at once and fetches any newer one in the background.
const CACHE='next-trolley';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','manifest.json','icon.svg'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const saved=await c.match(e.request,{ignoreSearch:true});
    const fresh=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!saved)return fresh;
    e.waitUntil(fresh.catch(()=>{}));
    return saved;
  }));
});
