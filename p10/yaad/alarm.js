/* SANX Yaad — shared reminder engine + full-screen alarm. Loaded on the app home and on the Yaad page.
   Data: localStorage 'sanx-yaad-<app>' = {items:[{id,t,h,m,date,rep:'once'|'daily'|'weekly',dow,done:[days],snz,fired}]}
   Runs only while the app is open; the Yaad page also offers "Phone calendar mein daalo" for alerts when it's closed. */
(function(){
if(window.SANXYAAD)return;
var app=(location.pathname.split('/').filter(Boolean)[0])||'';var K='sanx-yaad-'+app;
function load(){try{return JSON.parse(localStorage.getItem(K)||'{"items":[]}')}catch(e){return {items:[]}}}
function save(d){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}try{window.dispatchEvent(new Event('yaad-change'))}catch(e){}}
function dk(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function occursOn(it,d){var k=dk(d);if(it.rep==='daily')return true;if(it.rep==='weekly')return d.getDay()===it.dow;return it.date===k}
function dueToday(it){var n=new Date();if(!occursOn(it,n))return null;if((it.done||[]).indexOf(dk(n))>-1)return null;if(it.snz&&it.snz>0&&dk(new Date(it.snz))===dk(n))return it.snz;var d=new Date(n);d.setHours(it.h,it.m,0,0);return +d}
/* ---- sound: a soft premium chime, repeated ---- */
var AC=null;function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
['pointerdown','keydown','touchstart'].forEach(function(e){window.addEventListener(e,function(){ac()},{once:true,passive:true})});
function chime(){var c=ac();if(!c)return;var t=c.currentTime;[[880,0],[1318.5,.16],[1760,.32],[1318.5,.62],[1760,.78],[2217,.94]].forEach(function(n){var o=c.createOscillator(),g=c.createGain(),o2=c.createOscillator(),g2=c.createGain();o.type='sine';o.frequency.value=n[0];o2.type='triangle';o2.frequency.value=n[0]*2;g.gain.setValueAtTime(0,t+n[1]);g.gain.linearRampToValueAtTime(.22,t+n[1]+.012);g.gain.exponentialRampToValueAtTime(.0008,t+n[1]+1.1);g2.gain.setValueAtTime(0,t+n[1]);g2.gain.linearRampToValueAtTime(.05,t+n[1]+.01);g2.gain.exponentialRampToValueAtTime(.0005,t+n[1]+.5);o.connect(g).connect(c.destination);o2.connect(g2).connect(c.destination);o.start(t+n[1]);o2.start(t+n[1]);o.stop(t+n[1]+1.2);o2.stop(t+n[1]+.6)})}
var ring=null;function startRing(){stopRing();chime();try{navigator.vibrate&&navigator.vibrate([400,200,400,200,700])}catch(e){}var n=0;ring=setInterval(function(){if(++n>14){stopRing();return}chime();try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}},3500)}
function stopRing(){if(ring){clearInterval(ring);ring=null}try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}}
/* ---- alarm overlay ---- */
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AC_COL={'mann-sports':'#D51213','ace-telecom':'#5f9416','classic-curves':'#C2185B','sanx-graphikians':'#743ae8','ace-electronics':'#2340c4','inner-space-interio':'#55606F','tru-water-solutions':'#118241','gradsmart-international':'#005BB4','himsagar-travels':'#3A3085','credit-aims':'#004AAD'};
function color(){if(AC_COL[app])return AC_COL[app];var v='';try{v=getComputedStyle(document.documentElement).getPropertyValue('--c').trim()}catch(e){}if(/^#/.test(v))return v;var m=document.querySelector('meta[name=sanx-color]');return m?m.content:'#743ae8'}
var cssDone=false;
function css(){if(cssDone)return;cssDone=true;var c=color();var s=document.createElement('style');s.textContent=
'#yaAl{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:22px;background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,'+c+' 70%,#000),color-mix(in srgb,'+c+' 25%,#000) 70%);color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;opacity:0;transition:opacity .3s}#yaAl.on{opacity:1}'+
'#yaAl *{box-sizing:border-box}#yaAl .w{width:100%;max-width:380px;text-align:center}'+
'#yaAl .bell{position:relative;width:132px;height:132px;margin:0 auto 22px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.3)}'+
'#yaAl .bell:before,#yaAl .bell:after{content:"";position:absolute;inset:-14px;border-radius:50%;border:2px solid rgba(255,255,255,.35);animation:yaR 1.8s infinite}#yaAl .bell:after{animation-delay:.9s}@keyframes yaR{0%{transform:scale(.85);opacity:1}100%{transform:scale(1.35);opacity:0}}'+
'#yaAl .bell svg{width:62px;height:62px;animation:yaS 1s infinite;transform-origin:50% 8%}@keyframes yaS{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}}'+
'#yaAl .k{font:700 11px/1 system-ui;letter-spacing:2.4px;opacity:.85}#yaAl .tm{margin:10px 0 0;font:800 54px/1 system-ui;letter-spacing:-1px}'+
'#yaAl h2{margin:16px 0 0;font:800 26px/1.2 system-ui;word-break:break-word}#yaAl .sub{margin:10px 0 0;font-size:14px;opacity:.8}'+
'#yaAl .bt{display:grid;gap:10px;margin-top:28px}#yaAl button{border:0;border-radius:18px;padding:17px;font:800 16px system-ui;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
'#yaAl .ok{background:#fff;color:color-mix(in srgb,'+c+' 70%,#000);box-shadow:0 16px 30px -14px rgba(0,0,0,.6)}#yaAl .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
'#yaAl .gh{background:rgba(255,255,255,.14);color:#fff;border:1.5px solid rgba(255,255,255,.3)!important}#yaAl .mt{margin-top:16px;font-size:12px;opacity:.6}';
document.head.appendChild(s)}
var showing=null,queue=[];
function fire(it){if(showing){if(queue.indexOf(it.id)<0&&showing!==it.id)queue.push(it.id);return}css();showing=it.id;var c=color();
 var d=document.createElement('div');d.id='yaAl';d.setAttribute('role','alertdialog');var tt=new Date();
 d.innerHTML='<div class="w"><div class="bell"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg></div><div class="k">SANX YAAD · ABHI KA KAAM</div><div class="tm">'+('0'+tt.getHours()).slice(-2)+':'+('0'+tt.getMinutes()).slice(-2)+'</div><h2>'+esc(it.t)+'</h2>'+(it.rep!=='once'?'<p class="sub">'+(it.rep==='daily'?'Roz ka kaam':'Har hafte ka kaam')+'</p>':'')+
 '<div class="bt"><button class="ok" data-a="done">✓ HO GAYA</button><div class="row"><button class="gh" data-a="s10">10 min baad</button><button class="gh" data-a="s60">1 ghante baad</button></div><button class="gh" data-a="tom">Kal yaad dilao</button></div><p class="mt">Sanx is human and can make mistakes.</p></div>';
 document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('on')});startRing();
 try{if(document.hidden&&'Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(function(r){r.showNotification('⏰ '+it.t,{body:'SANX Yaad · abhi ka kaam',tag:'yaad-'+it.id,renotify:true,requireInteraction:true,vibrate:[400,200,400]})})}catch(e){}
 d.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;act(it.id,b.dataset.a);stopRing();d.classList.remove('on');setTimeout(function(){d.remove();showing=null;var nx=queue.shift();if(nx){var D=load();var x=D.items.filter(function(i){return i.id===nx})[0];x&&fire(x)}},300)})}
function act(id,a){var D=load();var it=D.items.filter(function(i){return i.id===id})[0];if(!it)return;var n=new Date(),k=dk(n);
 if(a==='done'){it.done=(it.done||[]).concat([k]).slice(-60);it.snz=0;it.fired=k+'d'}
 else if(a==='s10'||a==='s60'){it.snz=Date.now()+(a==='s10'?10:60)*60000;it.fired=''}
 else if(a==='tom'){if(it.rep==='once'){var t=new Date(n);t.setDate(t.getDate()+1);it.date=dk(t);it.snz=0;it.fired=''}else{it.fired=k+'s';it.snz=0}}
 save(D)}
function tick(){var D=load(),n=Date.now(),k=dk();(D.items||[]).forEach(function(it){var due=dueToday(it);if(due==null)return;var key=k+'@'+(it.snz||0);if(n>=due&&it.fired!==key&&it.fired!==k+'s'&&it.fired!==k+'d'&&n-due<6*3600e3){it.fired=key;save(D);fire(it)}})}

/* ---- real phone notifications via SANX Push (Cloudflare Worker, own VAPID keys) ---- */
var PW='https://sanx-push.sanx-clients.workers.dev',PK='sanx-push-'+app;
function pid(){try{return localStorage.getItem(PK)}catch(e){return null}}
function ub64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
var isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
function pushState(){if(isIOS&&!standalone)return 'ios';if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return 'nosupport';if(Notification.permission==='denied')return 'blocked';if(Notification.permission==='granted'&&pid())return 'on';return 'off'}
function upcoming(){var D=load(),now=Date.now(),out=[];for(var d=0;d<8;d++){var day=new Date();day.setDate(day.getDate()+d);var k=dk(day);(D.items||[]).forEach(function(it){if(!occursOn(it,day)||(it.done||[]).indexOf(k)>-1)return;var t=new Date(day);t.setHours(it.h,it.m,0,0);var ts=+t;if(d===0&&it.snz&&dk(new Date(it.snz))===k)ts=it.snz;if(d===0&&it.fired===k+'s')return;if(ts>now)out.push({id:it.id,t:it.t,ts:ts})})}return out.sort(function(a,b){return a.ts-b.ts}).slice(0,150)}
var syncT;function syncRem(){if(!pid())return;clearTimeout(syncT);syncT=setTimeout(function(){fetch(PW+'/rem',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:pid(),app:app,rem:upcoming()}),keepalive:true}).then(function(r){if(r.status===410){try{localStorage.removeItem(PK)}catch(e){}}}).catch(function(){})},700)}
function pushOn(){if(pushState()==='ios'||pushState()==='nosupport')return Promise.resolve(pushState());
 return Notification.requestPermission().then(function(p){if(p!=='granted')return p==='denied'?'blocked':'off';
  return navigator.serviceWorker.ready.then(function(reg){return fetch(PW+'/vapid').then(function(r){return r.json()}).then(function(v){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ub64(v.key)})})})})
  .then(function(sub){return fetch(PW+'/sub',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({app:app,sub:sub.toJSON(),hello:1})}).then(function(r){return r.json()})})
  .then(function(r){if(!r.id)throw 0;localStorage.setItem(PK,r.id);syncRem();return 'on'})}).catch(function(){return 'error'})}
window.addEventListener('yaad-change',syncRem);

window.SANXYAAD={pushOn:pushOn,pushState:pushState,syncRem:syncRem,load:load,save:save,dk:dk,occursOn:occursOn,dueToday:dueToday,act:act,chime:chime,fire:fire,K:K};
setInterval(tick,15000);setTimeout(tick,2500);setTimeout(syncRem,3000);document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(tick,400)});
})();
