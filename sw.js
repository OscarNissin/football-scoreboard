/* Futistaulu – offline-tuki (service worker). Päivitä CACHE-versio jokaisessa julkaisussa. */
const CACHE='futistaulu-1.2.1';
const CORE=['./','./index.html','./en.html','./manifest.webmanifest','./manifest-en.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate'||/(\.html?|\/)$/.test(url.pathname)){
    // Sivut: verkko ensin (päivitykset), välimuisti ilman verkkoa
    e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return r;})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
    return;
  }
  // Muut (kuvakkeet, manifestit): välimuisti ensin
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});
