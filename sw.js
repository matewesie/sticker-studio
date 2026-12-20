/* Sticker Studio offline support: keeps a copy of the whole app on the device. */
const VERSION='ss-v2.1.0';
const FILES=['./','index.html','styles.css','app.js','printer.js','manifest.webmanifest','lib/qrcode.js','lib/jsbarcode.code128.min.js',
  'icons/icon.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png',
  'fonts/plus-jakarta-sans-latin-400-normal.woff2','fonts/plus-jakarta-sans-latin-600-normal.woff2','fonts/plus-jakarta-sans-latin-700-normal.woff2',
  'fonts/nunito-latin-400-normal.woff2','fonts/nunito-latin-800-normal.woff2','fonts/fredoka-latin-400-normal.woff2','fonts/fredoka-latin-600-normal.woff2',
  'fonts/bebas-neue-latin-400-normal.woff2','fonts/playfair-display-latin-400-normal.woff2','fonts/playfair-display-latin-700-normal.woff2',
  'fonts/pacifico-latin-400-normal.woff2','fonts/caveat-latin-400-normal.woff2','fonts/caveat-latin-700-normal.woff2','fonts/permanent-marker-latin-400-normal.woff2',
  'fonts/roboto-mono-latin-400-normal.woff2','fonts/roboto-mono-latin-700-normal.woff2'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('message',e=>{ if(e.data==='skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;
  if(req.mode==='navigate'){ e.respondWith(caches.match('index.html').then(r=>r||fetch(req))); return; }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{ if(res.ok){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); } return res; })));
});
