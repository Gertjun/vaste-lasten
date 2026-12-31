const root='http://127.0.0.1:49173/vl-a/'
if(self.registration.scope!==root) throw Error('Onjuiste scope')
const cacheName='vl-test-a-98d7a2-01'
const urls=['','index.html','app.css','app.mjs','model.mjs','bijdrage.mjs','css/base.css',
  'js/config.js','js/core/nav.js','js/core/dom.js','test.webmanifest','icons/icon-192.png','icons/icon-512.png'].map(x=>root+x)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(urls))))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!urls.includes(e.request.url))return e.respondWith(Response.error())
  e.respondWith(caches.open(cacheName).then(c=>c.match(e.request)).then(r=>r||Response.error()))
})
