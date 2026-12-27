/* ACE Telecom app service worker
   shell + helper + Power 10: network first (always fresh), cache fallback offline
   tools, documents, images, fonts: serve the saved copy at once and refresh it in the background,
   so updated tools reach the phone without changing cache names (Mann Sports lesson) */
const SHELL='ace-shell-v1.0.6ncore', CONTENT='ace-content';
const CORE=['./','index.html','manifest.webmanifest','app/acx.js','app/img/founder.webp','app/img/logo_w.webp','app/img/logo.webp',
 'app/fonts/Anton-Regular.woff2','app/fonts/BarlowCondensed-SemiBold.woff2','app/fonts/Barlow-Medium.woff2','app/fonts/Barlow-SemiBold.woff2',
 'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ace-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const RETRY=()=>new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>ACE Telecom</title><body style="margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0b0f0a;color:#e8ffe0;font:600 16px/1.5 system-ui;text-align:center;padding:24px"><b style="font-size:22px;letter-spacing:.06em">NET SLOW HAI</b><span style="opacity:.75;max-width:300px">Ye tool pehli baar download ho raha tha aur net beech mein toot gaya. Ek baar phir try kijiye — download hone ke baad ye offline bhi chalega.</span><button onclick="location.reload()" style="font:700 14px system-ui;letter-spacing:.12em;padding:14px 28px;border-radius:30px;border:0;background:#7CFC00;color:#0b0f0a">TRY AGAIN</button><a href="../index.html#home" style="color:#9be37a;font-size:13px">‹ Back to app</a></body>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  if(!u.pathname.includes('/ace-telecom/'))return;
  const path=u.pathname;
  /* p10net: shared SANX tools (Post Studio, Shubh…) always network first, so new pages never run with old scripts */
  if(/\/p10\//.test(path)){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open('p10-net').then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Response.error())));return}
  if((r.mode==='navigate'&&(!/\/tools\//.test(path)||/power10|connectors|revenue|darwaze|bazaar|offer|fest|sukoon|games|yaad|shubh|post|poststudio|promo|popup|radar|watch/.test(path))) || /\/app\/acx\.js$/.test(path) || /power10|connectors|revenue|darwaze|bazaar|offer|fest|sukoon|games|yaad|promo|radar|watch|\/p10\/faces\//.test(path)){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(SHELL).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match(r.mode==='navigate'&&!/\/tools\//.test(path)?'index.html':r.url)).then(m=>m||(r.mode==='navigate'?RETRY():Response.error()))));return;
  }
  const bucket=/\/(tools|docs)\//.test(path)?CONTENT:SHELL;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(bucket).then(c=>c.put(r,cp))}return res});
    if(m){e.waitUntil(net.catch(()=>{}));return m}
    return net.catch(()=>fetch(r)).catch(()=>r.mode==='navigate'?RETRY():Response.error());
  }));
});

/* SANX Push — real notifications (Yaad reminders, SANX Messages, new tools) */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={title:'SANX',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'SANX',{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:d.tag||'sanx',renotify:true,requireInteraction:/^yaad/.test(d.tag||''),vibrate:[300,120,300,120,500],data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.split('#')[0]===u&&'focus' in c)return c.focus()}return clients.openWindow(u)}))});
