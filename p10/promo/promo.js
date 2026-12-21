/* SANX Early Bird Bar — shared by all apps. Config: p10/promo/promo.json */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';
var base='../p10/promo/';
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
var IC={crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',spark:'<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
var WA='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.6 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.3z"/></svg>';
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>'}
fetch(base+'promo.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(P){
 if(!P||!P.on||(P.hide||[]).indexOf(app)>-1)return;
 var end=new Date(P.ends+'T23:59:59+05:30');var now=new Date();if(now>end)return;
 var LK='sanx-eb-'+P.key;try{var s=+localStorage.getItem(LK)||0;if(Date.now()-s<20*3600e3)return}catch(e){}
 var days=Math.max(0,Math.ceil((end-now)/864e5));
 var who=(P.who||{})[app];
 var msg='Hi Sanx 👋\n\n'+(who?'Main '+who+' hoon. ':'')+'Mujhe *Early Bird '+P.name+'* offer claim karna hai — ₹'+P.price+' mein (₹'+P.was+' nahi), website design ke saath.\n\nPlease details bhejiye. 🙏';
 var url='https://wa.me/'+P.wa+'?text='+encodeURIComponent(msg);
 var css='@font-face{font-family:SXA;src:url('+base+'anton.woff2) format("woff2");font-display:swap}'+
 '#sxeb{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9990;max-width:560px;margin:0 auto;border-radius:20px;overflow:hidden;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:linear-gradient(120deg,#5a22d6 0%,#743ae8 45%,#9a6df5 100%);box-shadow:0 18px 40px -14px rgba(116,58,232,.75),0 0 0 1px rgba(255,255,255,.18) inset;transform:translateY(140%);transition:transform .7s cubic-bezier(.2,1.2,.3,1);-webkit-tap-highlight-color:transparent}'+
 '#sxeb.on{transform:none}#sxeb .sh{position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.28) 50%,transparent 65%);transform:translateX(-120%);animation:sxsh 4.5s 1.2s infinite;pointer-events:none}'+
 '@keyframes sxsh{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}'+
 '#sxeb .orb{position:absolute;right:-30px;top:-40px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),transparent 65%);pointer-events:none}'+
 '#sxeb .in{position:relative;display:flex;align-items:center;gap:10px;padding:11px 10px 11px 14px;cursor:pointer}'+
 '#sxeb .tx{flex:1;min-width:0}#sxeb .bd{display:inline-flex;align-items:center;gap:5px;font:700 9.5px/1 system-ui,sans-serif;letter-spacing:1.6px;background:#fff;color:#743ae8;padding:4px 7px;border-radius:6px}'+
 '#sxeb .bd i{width:6px;height:6px;border-radius:50%;background:#743ae8;animation:sxp 1.4s infinite}@keyframes sxp{50%{opacity:.25}}'+
 '#sxeb .bd em{font-style:normal;color:#9a6df5;font-weight:600;letter-spacing:.8px}'+
 '#sxeb h4{margin:6px 0 2px;font:400 22px/1 SXA,Impact,sans-serif;letter-spacing:.6px;white-space:nowrap}'+
 '#sxeb .pl{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}#sxeb .pl b{font:400 20px/1 SXA,Impact,sans-serif;letter-spacing:.4px}#sxeb .pl s{font:500 12px system-ui,sans-serif;opacity:.75}#sxeb .pl span{font-size:11px;opacity:.95;flex-basis:100%;margin-top:3px}'+
 '#sxeb .go{flex:none;margin-top:16px;display:flex;align-items:center;gap:6px;background:#fff;color:#743ae8;border:0;border-radius:14px;padding:11px 12px;font:400 15px/1 SXA,Impact,sans-serif;letter-spacing:.8px;text-decoration:none;box-shadow:0 8px 18px -8px rgba(0,0,0,.4);animation:sxg 2.4s infinite}'+
 '#sxeb .go svg{width:18px;height:18px;color:#25a244}@keyframes sxg{0%,80%,100%{transform:scale(1)}88%{transform:scale(1.07)}}'+
 '#sxeb .cl{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;display:grid;place-items:center;padding:0;cursor:pointer;z-index:2}#sxeb .cl svg{width:12px;height:12px}'+
 '#sxebS{position:fixed;inset:0;z-index:9995;background:rgba(30,10,70,.45);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .3s}#sxebS.on{opacity:1;pointer-events:auto}'+
 '#sxebS .pn{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;background:#fff;border-radius:26px 26px 0 0;padding:0 0 calc(18px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .45s cubic-bezier(.2,1,.3,1);overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1c1530}#sxebS.on .pn{transform:none}'+
 '#sxebS .hd{position:relative;padding:22px 20px 20px;color:#fff;background:linear-gradient(130deg,#5a22d6,#743ae8 50%,#9a6df5);overflow:hidden}#sxebS .hd:after{content:"";position:absolute;right:-50px;bottom:-70px;width:200px;height:200px;border-radius:50%;border:28px solid rgba(255,255,255,.1)}'+
 '#sxebS .hd .bd{display:inline-block;font:700 10px system-ui;letter-spacing:1.8px;background:#fff;color:#743ae8;padding:4px 8px;border-radius:6px}'+
 '#sxebS h3{margin:10px 0 4px;font:400 34px/1 SXA,Impact,sans-serif;letter-spacing:.5px}#sxebS .pr{display:flex;align-items:baseline;gap:10px;font-family:SXA,Impact,sans-serif}#sxebS .pr b{font-weight:400;font-size:46px;line-height:1}#sxebS .pr s{font:500 16px system-ui;opacity:.75}#sxebS .pr span{font:700 10px system-ui;letter-spacing:1.4px;background:rgba(255,255,255,.2);padding:4px 7px;border-radius:6px}'+
 '#sxebS .dl{margin-top:8px;font-size:12.5px;opacity:.95}#sxebS .x{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff;display:grid;place-items:center;z-index:2;cursor:pointer}#sxebS .x svg{width:16px;height:16px}'+
 '#sxebS ul{list-style:none;margin:0;padding:14px 18px 4px}#sxebS li{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #efe9fb;opacity:0;transform:translateY(8px);transition:.4s}#sxebS.on li{opacity:1;transform:none}#sxebS li:last-child{border:0}'+
 '#sxebS li i{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#743ae8,#9a6df5)}#sxebS li i svg{width:19px;height:19px}#sxebS li b{display:block;font-size:14.5px;margin-bottom:2px}#sxebS li small{font-size:12.5px;color:#6b6280}'+
 '#sxebS .cta{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 18px 0;padding:16px;border-radius:16px;background:linear-gradient(120deg,#5a22d6,#743ae8 55%,#9a6df5);color:#fff;text-decoration:none;font:400 19px/1 SXA,Impact,sans-serif;letter-spacing:1px;box-shadow:0 14px 26px -12px rgba(116,58,232,.8)}#sxebS .cta svg{width:22px;height:22px}'+
 '#sxebS .ft{text-align:center;font-size:11px;color:#8a82a0;margin:10px 18px 0}body.sxeb-pad{padding-bottom:130px!important}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var bar=el('<div id="sxeb" role="region" aria-label="Early bird offer"><div class="orb"></div><div class="sh"></div><button class="cl" aria-label="Band karo">'+ic('x')+'</button><div class="in"><div class="tx"><span class="bd"><i></i>'+P.badge+(days<=30?' <em>· '+days+' DIN BAAKI</em>':'')+'</span><h4>'+P.name+'</h4><div class="pl"><b>₹'+P.price+'</b><s>₹'+P.was+'</s><span>'+P.sub+'</span></div></div><a class="go" href="'+url+'" target="_blank" rel="noopener">'+WA+'CLAIM</a></div></div>');
 var sheet=el('<div id="sxebS"><div class="pn"><div class="hd"><button class="x" aria-label="Band karo">'+ic('x')+'</button><span class="bd">'+P.badge+' OFFER</span><h3>'+P.name+'</h3><div class="pr"><b>₹'+P.price+'</b><s>₹'+P.was+'</s><span>SAVE ₹'+(parseInt(P.was.replace(/,/g,''))-parseInt(P.price.replace(/,/g,''))).toLocaleString('en-IN')+'</span></div><div class="dl">Offer 26 January 2027 tak · sirf '+days+' din baaki</div></div><ul>'+(P.points||[]).map(function(p,i){return '<li style="transition-delay:'+(.08+i*.07)+'s"><i>'+ic(p[0])+'</i><div><b>'+p[1]+'</b><small>'+p[2]+'</small></div></li>'}).join('')+'</ul><a class="cta" href="'+url+'" target="_blank" rel="noopener">'+WA+'WHATSAPP PE CLAIM KARO</a><p class="ft">Message pehle se likha hai, bas Send dabaiye · 98245 03600</p></div></div>');
 document.body.appendChild(bar);document.body.appendChild(sheet);document.body.classList.add('sxeb-pad');
 setTimeout(function(){bar.classList.add('on')},1800);
 bar.querySelector('.in').addEventListener('click',function(e){if(e.target.closest('.go'))return;sheet.classList.add('on')});
 bar.querySelector('.cl').addEventListener('click',function(e){e.stopPropagation();bar.classList.remove('on');document.body.classList.remove('sxeb-pad');try{localStorage.setItem(LK,Date.now())}catch(_){}});
 sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('.x'))sheet.classList.remove('on')});
}).catch(function(){});
})();
