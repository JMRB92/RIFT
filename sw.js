const CACHE='rift-1.4-hero-access-scope-r1';const FILES=['./','./index.html','./style.css?v=1.4-hero-access','./ui.mjs?v=1.4-hero-access','./battle-controls.mjs?v=1.4-faction-names','./crossover.mjs','./sound.mjs','./art.mjs','./assets/cards/manifest.mjs','./local-complete.mjs','./advanced32.mjs','./local33.mjs','./play33.mjs','./engine.mjs','./design24.mjs','./design24.mjs?v=1.4-faction-names','./identities29.mjs','./stories30.mjs','./audit.mjs','./progress.mjs','./persistence.mjs','./mission-text.mjs?v=1.4-faction-names','./presentation.mjs?v=1.4-faction-names','./manifest.webmanifest','./assets/icon-32.png','./assets/icon-180.png','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable-512.png','./assets/rift.svg','./assets/elemental.svg','./assets/multiverse.svg','./assets/beasts.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const APP_SCOPE=new URL(self.registration.scope);
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==APP_SCOPE.origin||!url.pathname.startsWith(APP_SCOPE.pathname))return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
  if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});}
  return r;
 }).catch(()=>caches.open(CACHE).then(cache=>cache.match(e.request)).then(r=>r||Response.error())));
});