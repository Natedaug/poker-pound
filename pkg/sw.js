// Poker Pound service worker: installable, fast repeat loads, offline solo play.
const C='pp-v127',H='pp-hashed',STATIC=['./','index.html','favicon.svg','icon-192.png','icon-512.png','site.webmanifest','app.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==H).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(r,q)=>{try{const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}catch(e){}return r};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  // CDN scripts and fonts never change per URL: serve from cache first, fill in the background
  if(/cdn\.jsdelivr\.net|fonts\.gstatic\.com|fonts\.googleapis\.com/.test(u.host)){
    e.respondWith(caches.match(q).then(m=>m||fetch(q).then(r=>put(r,q)).catch(()=>m)));return}
  if(u.origin!==location.origin)return;
  // video/audio use range requests; a service worker answering them with a plain 200 breaks playback (notably iOS), so let the browser handle media itself
  if(q.headers.has('range')||/\.(mp4|webm|mov|m4v)$/i.test(u.pathname))return;
  // r32: files whose URL carries ?v=<content hash> (app.js, td.css, the late chunks) never change under that URL: cache first, no network at all on repeat visits
  if(/[?&]v=/.test(u.search)&&/\.(js|css)$/.test(u.pathname)){e.respondWith(caches.open(H).then(c=>c.match(q).then(m=>m||fetch(q).then(r=>{if(r.ok){c.put(q,r.clone());c.keys().then(k=>{if(k.length>24)c.delete(k[0])})}return r}))));return}
  // our own files: network first, but fall back to the cache after 2.5s so slow connections still open fast
  e.respondWith(new Promise(res=>{let done=0;const t=setTimeout(()=>caches.match(q).then(m=>{if(m&&!done){done=1;res(m)}}),2500);
    fetch(q).then(r=>{clearTimeout(t);if(!done){done=1;res(put(r,q))}else put(r,q)}).catch(()=>caches.match(q).then(m=>{clearTimeout(t);if(!done){done=1;res(m||caches.match('index.html'))}}))}));
});
