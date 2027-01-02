const CACHE='vaste-lasten-3.10.4-core-v1.6.2';
const PRECACHE=[
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./core-manifest.json",
  "./pwa-core.lock.json",
  "./css/base.css",
  "./css/app.css",
  "./js/app.js",
  "./js/month-close.js",
  "./js/core/biometric-factory.js",
  "./js/core/biometric.js",
  "./js/core/crypto.js",
  "./js/core/deletions.js",
  "./js/core/device-pairing.js",
  "./js/core/dom.js",
  "./js/core/github.js",
  "./js/core/nav.js",
  "./js/core/pair.js",
  "./js/core/pairing-ui.js",
  "./js/core/qrcode.js",
  "./js/core/records.js",
  "./js/core/session-lock-factory.js",
  "./js/core/session-lock.js",
  "./js/core/shell.js",
  "./js/core/sync-factory.js",
  "./js/core/sync.js",
  "./js/core/ui.js",
  "./js/core/vault-factory.js",
  "./js/core/vault.js",
  "./js/multi-vault-adapter.js",
  "./js/bundle-biometric.js",
  "./js/vastelasten-core.js",
  "./js/conflict-review.js",
  "./js/cr06-fixture.js",
  "./js/backup-restore.js",
  "./js/device-pairing.js",
  "./js/vendor/qrcode.js",
  "./js/vendor/qrcode_UTF8.js",
  "./js/vendor/jsQR.js",
  "./js/vendor/xlsx-0.20.3.full.min.js"
];
const ASSETS=PRECACHE;
const SCOPE=new URL(self.registration.scope);
const SHELL=new URL('./index.html',SCOPE).href;
// CacheStorage is origin-breed, niet serviceworker-scopegebonden.
// Ruim alleen aantoonbaar eigen oude releasecaches op; geen generieke delete.
const ownReleaseCache=k=>/^vaste-lasten-\d+\.\d+\.\d+(?:-core-v\d+\.\d+\.\d+)?$/.test(k);
const staticOrigins=new Set(['https://fonts.googleapis.com','https://fonts.gstatic.com']);
async function readOwn(request){
  try{return await (await caches.open(CACHE)).match(request)}catch(e){return undefined}
}
async function remember(request,response){
  try{await (await caches.open(CACHE)).put(request,response.clone())}catch(e){/* netwerkantwoord blijft bruikbaar */}
}
// cache:'reload' = altijd vers van de server; GitHub Pages laat de browser bestanden 10 minuten bewaren.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>ownReleaseCache(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),sameOrigin=u.origin===SCOPE.origin;
  if(u.hostname==='api.github.com'||u.pathname.endsWith('/version.json'))return;
  if(sameOrigin&&!u.href.startsWith(SCOPE.href))return;
  if(!sameOrigin&&!staticOrigins.has(u.origin))return;
  if(e.request.mode==='navigate'){
    if(!sameOrigin)return;
    e.respondWith((async()=>{
      try{
        const r=await fetch(e.request);
        // Geen foutpagina of een andere HTML-route over de werkende app-shell.
        if(r.ok&&(u.pathname===SCOPE.pathname||u.pathname===new URL(SHELL).pathname))await remember(SHELL,r);
        return r;
      }catch(error){const hit=await readOwn(SHELL);if(hit)return hit;throw error}
    })());
    return;
  }
  e.respondWith((async()=>{
    const hit=await readOwn(e.request);if(hit)return hit;
    const r=await fetch(e.request);
    if(r.ok||r.type==='opaque')await remember(e.request,r);
    return r;
  })());
});
