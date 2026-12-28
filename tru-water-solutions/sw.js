/* Tru Water Solutions app service worker */
const SHELL='tws-shell-v1.17.0core', CONTENT='tws-content-v1';
const CORE=["./", "index.html", "manifest.webmanifest", "app/sgx.js", "app/img/art.webp", "app/img/owner.webp", "app/img/logo.webp", "app/img/mark.webp", "app/img/p-lens.webp", "app/img/p-drop.webp", "app/img/p-machine.webp", "app/img/p-business.webp", "app/fonts/Outfit-900.woff2", "app/fonts/Outfit-800.woff2", "app/fonts/Figtree-500.woff2", "app/fonts/Figtree-700.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('tws-shell-')&&k!==SHELL)||(k.startsWith('tws-content-')&&k!==CONTENT)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  const path=u.pathname;
  /* p10net: shared SANX tools (Post Studio, Shubh…) always network first, so new pages never run with old scripts */
  if(/\/p10\//.test(path)){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open('p10-net').then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Response.error())));return}
  // app shell + helper: network first (gets updates), cache fallback
  if(r.mode==='navigate'&&(!/\/tools\//.test(path)||/power10|connectors|revenue|darwaze|bazaar|offer|fest|sukoon|games|yaad|shubh|post|poststudio|promo|popup/.test(path)) || /\/app\/sgx\.js$/.test(path) || /power10|connectors|revenue|darwaze|bazaar|offer|fest|sukoon|games|yaad|promo|\/p10\/faces\//.test(path)){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(SHELL).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));return;
  }
  // films and music: answer byte ranges from the saved copy (iPhone needs this offline); never store partial answers
  const rg=r.headers.get('range');
  if(rg){e.respondWith(caches.match(u.pathname).then(async m=>{if(!m)return fetch(r);const b=await m.arrayBuffer(),x=/bytes=(\d*)-(\d*)/.exec(rg)||[],n=b.byteLength;let s=x[1]?+x[1]:0,t=x[2]?+x[2]:n-1;if(!x[1]&&x[2]){s=n-+x[2];t=n-1}t=Math.min(t,n-1);if(s>t)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
   return new Response(b.slice(s,t+1),{status:206,headers:{'Content-Type':m.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${s}-${t}/${n}`,'Content-Length':t-s+1,'Accept-Ranges':'bytes'}})}));return}
  // tools, documents, images, fonts: cache first, then network (and keep a copy)
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.status===200){const cp=res.clone();caches.open(/\/(tools|docs|media)\//.test(path)?CONTENT:SHELL).then(c=>c.put(r,cp))}return res})));
});

/* SANX Push — real notifications (Yaad reminders, SANX Messages, new tools) */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={title:'SANX',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'SANX',{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:d.tag||'sanx',renotify:true,requireInteraction:/^yaad/.test(d.tag||''),vibrate:[300,120,300,120,500],data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.split('#')[0]===u&&'focus' in c)return c.focus()}return clients.openWindow(u)}))});
