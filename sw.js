const CACHE='recomp-v1.33.2';
const SHELL=['./','index.html','css/app.css','js/data.js','js/programs.js','js/features.js','js/polish.js','js/share.js','js/moments.js','js/premium.js','js/demos.js','js/pro.js','js/pro2.js','js/pro3.js','js/pro4.js','js/pro5.js','js/calm.js','js/water.js','js/foods.js','js/tabslide.js','js/everyday.js','js/days.js','js/pull.js','js/cardio2.js','js/train2.js','js/medals.js','js/medals2.js','js/build.js','js/i18n.js','js/app.js','fonts/outfit-latin.woff2','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'];
// Install: cache the app shell and take over right away (no waiting for old tabs to close).
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
// Code and pages: network first (so updates show up immediately), cache as offline fallback.
// Icons and fonts: cache first.
const FRESH=/\.(html|js|css|webmanifest)$/;
function netFirst(req){return Promise.race([fetch(req,{cache:'no-cache'}),new Promise((_,rej)=>setTimeout(()=>rej('slow'),4000))]).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req,{ignoreSearch:true}).then(h=>h||caches.match('index.html')))}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'||FRESH.test(u.pathname)||u.pathname.endsWith('/')){e.respondWith(netFirst(e.request));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./#train')}))});
