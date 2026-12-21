/* SANX Early Bird Card — home page only, at the end. Config: p10/promo/promo.json */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';var base='../p10/promo/';
var IC={crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
var WA='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.6 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.3z"/></svg>';
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>'}
function go(P){
 var host=document.querySelector('#home .ft2');if(!host||document.getElementById('sxeb'))return;
 var end=new Date(P.ends+'T23:59:59+05:30');if(new Date()>end)return;
 var who=(P.who||{})[app];
 var msg='Hi Sanx 👋\n\n'+(who?'Main '+who+' hoon. ':'')+'Maine *Networth Gold* early bird mein liya hai — ab mujhe *Business Gold* package bhi early bird price *₹'+P.price+'* mein claim karna hai (regular ₹'+P.was+'), website design ke saath.\n\nPlease details bhejiye. 🙏';
 var url='https://wa.me/'+P.wa+'?text='+encodeURIComponent(msg);
 var save=(parseInt(P.was.replace(/,/g,''))-parseInt(P.price.replace(/,/g,''))).toLocaleString('en-IN');
 var css='@font-face{font-family:SXA;src:url('+base+'anton.woff2) format("woff2");font-display:swap}'+
 '#sxeb,#sxeb *{box-sizing:border-box}#sxeb h3,#sxeb p{color:#fff;text-transform:none}#sxeb{position:relative;margin:26px 0 18px;border-radius:28px;overflow:hidden;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:radial-gradient(120% 90% at 100% 0%,#9a6df5 0%,#743ae8 45%,#5b25d4 100%);box-shadow:0 30px 60px -28px rgba(116,58,232,.85),0 0 0 1px rgba(255,255,255,.16) inset;isolation:isolate;opacity:0;transform:translateY(24px);transition:opacity .8s,transform .8s cubic-bezier(.2,1,.3,1)}'+
 '#sxeb.on{opacity:1;transform:none}'+
 '#sxeb .sx-gr{position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:26px 26px;-webkit-mask:linear-gradient(160deg,#000 0%,transparent 60%);mask:linear-gradient(160deg,#000 0%,transparent 60%)}'+
 '#sxeb .sx-rg{position:absolute;z-index:-1;border-radius:50%;border:1.5px solid rgba(255,255,255,.18)}#sxeb .sx-r1{width:300px;height:300px;right:-110px;top:-60px}#sxeb .sx-r2{width:200px;height:200px;right:-60px;top:-10px;border-color:rgba(255,255,255,.12)}'+
 '#sxeb .sx-glow{position:absolute;z-index:-1;right:-40px;top:10px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.35),transparent 62%)}'+
 '#sxeb .sx-sh{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.22) 50%,transparent 62%);transform:translateX(-130%);animation:sxsh 5s 1.5s infinite}@keyframes sxsh{0%{transform:translateX(-130%)}30%,100%{transform:translateX(130%)}}'+
 '#sxeb .sx-ph{position:absolute;right:-14px;top:30px;width:56%;max-width:250px;z-index:0;filter:drop-shadow(0 18px 24px rgba(40,10,110,.45));-webkit-mask:linear-gradient(#000 70%,transparent 98%);mask:linear-gradient(#000 70%,transparent 98%)}'+
 '#sxeb .sx-top{position:relative;z-index:1;padding:20px 20px 0}#sxeb .sx-ey{display:inline-flex;align-items:center;gap:7px;font:700 10px/1 system-ui;letter-spacing:2px;background:#fff;color:#743ae8;padding:6px 10px;border-radius:999px;box-shadow:0 8px 18px -8px rgba(0,0,0,.35)}#sxeb .sx-ey i{width:7px;height:7px;border-radius:50%;background:#743ae8;box-shadow:0 0 0 0 rgba(116,58,232,.6);animation:sxp 1.6s infinite}@keyframes sxp{70%{box-shadow:0 0 0 7px rgba(116,58,232,0)}100%{box-shadow:0 0 0 0 rgba(116,58,232,0)}}'+
 '#sxeb .sx-k{margin:16px 0 0;font:600 11px/1 system-ui;letter-spacing:2.6px;opacity:.85}#sxeb h3{margin:6px 0 0;font:400 52px/.9 SXA,Impact,sans-serif;letter-spacing:.5px;text-shadow:0 6px 20px rgba(40,10,110,.35);max-width:62%}'+
 '#sxeb .sx-ln{margin:12px 0 0;max-width:60%;font-size:13px;line-height:1.5;opacity:.95}#sxeb .sx-ln b{font-weight:700}'+
 '#sxeb .sx-pc{position:relative;z-index:2;margin:18px 14px 0;padding:16px;border-radius:22px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}'+
 '#sxeb .sx-pr{display:flex;align-items:flex-end;justify-content:space-between;gap:10px}#sxeb .sx-pr small{display:block;font:700 9.5px system-ui;letter-spacing:1.8px;opacity:.85}#sxeb .sx-pr b{display:block;font:400 54px/1 SXA,Impact,sans-serif;letter-spacing:.5px;margin-top:4px}'+
 '#sxeb .sx-pr .sx-rt{text-align:right}#sxeb .sx-pr s{display:block;font:500 16px system-ui;opacity:.8;margin:4px 0 8px}#sxeb .sx-pr em{display:inline-block;font:700 10.5px system-ui;font-style:normal;letter-spacing:1.4px;background:#fff;color:#743ae8;padding:6px 9px;border-radius:8px}'+
 '#sxeb .sx-pts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px;padding-top:14px;border-top:1px dashed rgba(255,255,255,.3)}#sxeb .sx-pts div{text-align:center}#sxeb .sx-pts i{display:grid;place-items:center;width:38px;height:38px;margin:0 auto 7px;border-radius:12px;background:#fff;color:#743ae8}#sxeb .sx-pts i svg{width:19px;height:19px}#sxeb .sx-pts b{display:block;font-size:12px;line-height:1.2}#sxeb .sx-pts span{display:block;font-size:10.5px;opacity:.8;margin-top:2px}'+
 '#sxeb .sx-cd{position:relative;z-index:2;display:flex;align-items:center;gap:10px;margin:14px 14px 0}#sxeb .sx-cd>span{font:700 9.5px/1.35 system-ui;letter-spacing:1.6px;opacity:.9;width:62px}#sxeb .sx-cd .sx-u{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#sxeb .sx-cd .sx-u div{background:#fff;color:#5b25d4;border-radius:12px;padding:7px 0 6px;text-align:center}#sxeb .sx-cd .sx-u b{display:block;font:400 22px/1 SXA,Impact,sans-serif}#sxeb .sx-cd .sx-u small{font:700 8.5px system-ui;letter-spacing:1.4px;opacity:.7}'+
 '#sxeb .sx-cta{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;margin:14px;padding:17px;border-radius:18px;background:#fff;color:#5b25d4;text-decoration:none;font:400 20px/1 SXA,Impact,sans-serif;letter-spacing:1.2px;box-shadow:0 16px 30px -14px rgba(30,5,90,.7);animation:sxg 2.6s infinite}#sxeb .sx-cta svg{width:24px;height:24px;color:#25a244}#sxeb .sx-cta:active{transform:scale(.98)}@keyframes sxg{0%,82%,100%{transform:scale(1)}90%{transform:scale(1.035)}}'+
 '#sxeb .sx-ft{position:relative;z-index:2;text-align:center;font-size:11px;opacity:.85;margin:-2px 14px 16px}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var d=document.createElement('div');d.id='sxeb';
 d.innerHTML='<div class="sx-gr"></div><div class="sx-rg sx-r1"></div><div class="sx-rg sx-r2"></div><div class="sx-glow"></div><div class="sx-sh"></div>'+
  '<img class="sx-ph" src="../sanx-graphikians/app/img/founder.webp" alt="Sanx">'+
  '<div class="sx-top"><span class="sx-ey"><i></i>'+P.badge+' · EXCLUSIVE</span><p class="sx-k">'+P.eyebrow+'</p><h3>'+P.name.replace(' ','<br>')+'</h3><p class="sx-ln">'+P.line+'</p></div>'+
  '<div class="sx-pc"><div class="sx-pr"><div><small>AAPKA EARLY BIRD PRICE</small><b>₹'+P.price+'</b></div><div class="sx-rt"><small>REGULAR PRICE</small><s>₹'+P.was+'</s><em>SAVE ₹'+save+'</em></div></div>'+
  '<div class="sx-pts">'+(P.points||[]).map(function(p){return '<div><i>'+ic(p[0])+'</i><b>'+p[1]+'</b><span>'+p[2]+'</span></div>'}).join('')+'</div></div>'+
  '<div class="sx-cd"><span>OFFER KHATAM HOGA</span><div class="sx-u"><div><b id="sxD">0</b><small>DIN</small></div><div><b id="sxH">0</b><small>GHANTE</small></div><div><b id="sxM">0</b><small>MINUTE</small></div><div><b id="sxS">0</b><small>SECOND</small></div></div></div>'+
  '<a class="sx-cta" href="'+url+'" target="_blank" rel="noopener">'+WA+'WHATSAPP PE CLAIM KARO</a>'+
  '<p class="sx-ft">Message pehle se likha hai, bas Send dabaiye</p>';
 host.parentNode.insertBefore(d,host);
 var p2=function(n){return n<10?'0'+n:''+n};
 (function tick(){var t=Math.max(0,end-new Date());var s=Math.floor(t/1e3);document.getElementById('sxD').textContent=Math.floor(s/86400);document.getElementById('sxH').textContent=p2(Math.floor(s%86400/3600));document.getElementById('sxM').textContent=p2(Math.floor(s%3600/60));document.getElementById('sxS').textContent=p2(s%60);if(t>0)setTimeout(tick,1000)})();
 if('IntersectionObserver' in window){new IntersectionObserver(function(e,o){if(e[0].isIntersecting){d.classList.add('on');o.disconnect()}},{threshold:.15}).observe(d)}else d.classList.add('on');
}
fetch(base+'promo.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(P){
 if(!P||!P.on||(P.hide||[]).indexOf(app)>-1)return;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){go(P)});else go(P);
}).catch(function(){});
})();
