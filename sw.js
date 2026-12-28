// Keeps a copy of the page on the phone, so it opens with no signal.
// Shows the saved copy at once and fetches any newer one in the background.
const CACHE='next-trolley-2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(
  ['./','manifest.json','icon.svg'].map(u=>fetch(u,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(u,r)})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(names=>Promise.all(names.filter(n=>n!==CACHE).map(n=>caches.delete(n))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  const key=url.origin+url.pathname; // one saved copy per file
  e.respondWith(caches.open(CACHE).then(async c=>{
    const saved=await c.match(key);
    // Asks whether the file changed; an unchanged one costs almost no data.
    const fresh=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!saved)return fresh;
    e.waitUntil(fresh.catch(()=>{}));
    return saved;
  }));
});
