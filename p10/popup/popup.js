/* SANX Smart Pop-ups — max 1 per day, home page only. Config: p10/popup/popup.json
   Priority: Naya Tool > Festival > SANX Message > Morning Kick-off */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';var base='../p10/popup/';
var CL=app==='classic-curves';
var LK='sanx-pop-'+app;var S={};try{S=JSON.parse(localStorage.getItem(LK)||'{}')}catch(e){}
function save(){try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
if(S.day===today())return;S.seen=S.seen||{};
function path(k){return CL?k+'/':'tools/'+k+'.html'}
function J(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
var IC={gift:'<path d="M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',flag:'<path d="M5 22V3M5 4h11l-2 4 2 4H5"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',spark:'<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(IC[k]||IC.spark)+'</svg>'}
function fill(t,p){return String(t||'').replace(/\{name\}/g,p.name||'').replace(/\{biz\}/g,p.biz||'')}
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}

function show(o,p){
 S.day=today();if(o.id)S.seen[o.id]=S.day;save();
 var c=o.sanx?'#743ae8':p.c||'#743ae8',d=o.sanx?'#5b25d4':p.d||'#5b25d4',c2=o.sanx?'#9a6df5':c;
 var css='@font-face{font-family:SXP;src:url('+base+'anton.woff2) format("woff2");font-display:swap}'+
 '#sxpop,#sxpop *{box-sizing:border-box}#sxpop{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(10,8,20,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .35s;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}#sxpop.on{opacity:1}'+
 '#sxpop .pp{position:relative;width:100%;max-width:380px;border-radius:28px;overflow:hidden;background:#fff;color:#18151f;box-shadow:0 40px 80px -30px rgba(0,0,0,.6);transform:translateY(30px) scale(.92);transition:transform .55s cubic-bezier(.2,1.3,.3,1)}#sxpop.on .pp{transform:none}'+
 '#sxpop .hd{position:relative;padding:22px 22px 26px;color:#fff;background:linear-gradient(140deg,'+d+','+c+' 60%,'+c2+');overflow:hidden;min-height:150px}'+
 '#sxpop .hd:before{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:30px solid rgba(255,255,255,.08)}#sxpop .hd:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.22) 50%,transparent 60%);transform:translateX(-130%);animation:sxpsh 3.5s .8s infinite}@keyframes sxpsh{0%{transform:translateX(-130%)}35%,100%{transform:translateX(130%)}}'+
 '#sxpop .ey{position:relative;z-index:1;display:inline-flex;align-items:center;gap:6px;font:700 9.5px/1 system-ui;letter-spacing:1.8px;background:#fff;color:'+d+';padding:5px 9px;border-radius:999px}#sxpop .ey i{width:6px;height:6px;border-radius:50%;background:'+c+';animation:sxpp 1.4s infinite}@keyframes sxpp{50%{opacity:.25}}'+
 '#sxpop h3{position:relative;z-index:1;margin:12px 0 0;max-width:'+(o.photo?'62%':'86%')+';font:400 '+(o.big||30)+'px/1 SXP,Impact,sans-serif;letter-spacing:.5px;color:#fff;text-transform:uppercase}'+
 '#sxpop .bg{position:absolute;right:18px;bottom:-14px;z-index:0;width:110px;height:110px;color:rgba(255,255,255,.16)}#sxpop .bg svg{width:100%;height:100%}'+
 '#sxpop .ph{position:absolute;right:-6px;bottom:0;z-index:0;height:150px;filter:drop-shadow(0 10px 16px rgba(0,0,0,.35))}'+
 '#sxpop .x{position:absolute;top:12px;right:12px;z-index:3;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:rgba(255,255,255,.22);color:#fff;cursor:pointer}#sxpop .x svg{width:16px;height:16px}'+
 '#sxpop .bd{padding:20px 22px 22px}#sxpop .bd p{margin:0;font-size:14.5px;line-height:1.55;color:#3b3646}#sxpop .bd p b{color:#18151f}'+
 '#sxpop .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}#sxpop .ch span{font:600 11.5px system-ui;padding:6px 10px;border-radius:999px;background:'+c+'14;color:'+d+';border:1px solid '+c+'33}'+
 '#sxpop .go{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:18px;padding:15px;border-radius:16px;text-decoration:none;color:#fff;font:400 17px/1 SXP,Impact,sans-serif;letter-spacing:1px;background:linear-gradient(120deg,'+d+','+c+');box-shadow:0 14px 26px -14px '+d+'}#sxpop .go:active{transform:scale(.98)}'+
 '#sxpop .lt{display:block;width:100%;margin-top:8px;padding:10px;border:0;background:none;color:#8a8496;font:600 12.5px system-ui;cursor:pointer}'+
 '#sxpop .cf{position:absolute;top:-10px;width:7px;height:12px;border-radius:2px;z-index:2;animation:sxpcf linear forwards}@keyframes sxpcf{to{transform:translateY(260px) rotate(540deg);opacity:0}}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var w=document.createElement('div');w.id='sxpop';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 var cf='';if(o.party)for(var i=0;i<26;i++)cf+='<i class="cf" style="left:'+(Math.random()*100)+'%;background:'+(['#fff',c2,'#fff','rgba(255,255,255,.6)'][i%4])+';animation-duration:'+(1.6+Math.random()*1.6)+'s;animation-delay:'+(Math.random()*.6)+'s"></i>';
 w.innerHTML='<div class="pp"><div class="hd">'+cf+(o.photo?'<img class="ph" src="'+o.photo+'" alt="">':'<span class="bg">'+ic(o.icon)+'</span>')+'<button class="x" aria-label="Band karo">'+ic('x')+'</button><span class="ey"><i></i>'+esc(o.eyebrow)+'</span><h3>'+o.title+'</h3></div>'+
  '<div class="bd"><p>'+o.text+'</p>'+(o.chips&&o.chips.length?'<div class="ch">'+o.chips.map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</div>':'')+
  (o.href?'<a class="go" href="'+o.href+'"'+(/^https?:/.test(o.href)?' target="_blank" rel="noopener"':'')+'>'+esc(o.btn||'KHOLO')+'</a>':'')+'<button class="lt">'+(o.href?'Baad mein':'Theek hai')+'</button></div></div>';
 document.body.appendChild(w);requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add('on')})});
 function close(){w.classList.remove('on');setTimeout(function(){w.remove()},350)}
 w.addEventListener('click',function(e){if(e.target===w||e.target.closest('.x')||e.target.closest('.lt'))close()});
 var go=w.querySelector('.go');go&&go.addEventListener('click',function(){setTimeout(close,300)});
 try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}
}

function pick(C,F,P10){
 var p=(C.people||{})[app]||{};var t=today();var now=new Date();
 // 1. Naya Tool launch
 var out=[];(C.launches||[]).filter(function(l){return l.from<=t&&t<=l.to&&!S.seen[l.id]&&(!l.apps||l.apps.indexOf(app)>-1)}).forEach(function(l){out.push({id:l.id,need:1,eyebrow:'NAYA HATHIYAR · AB LIVE',title:l.title,icon:l.icon,party:1,text:esc(fill(l.text,p)),btn:l.btn,href:path(l.key)})});
 // 2. Festival alert (7 days before, and on the day)
 if(F&&F.offer&&F.offer.at){var o=F.offer;var at=new Date(o.at);var dd=Math.round((new Date(at.getFullYear(),at.getMonth(),at.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
  var fid='f-'+o.fest+'-'+(dd===0?'day':'wk');
  if(dd>=0&&dd<=7&&!S.seen[fid])out.push({id:fid,eyebrow:dd===0?'AAJ TYOHAAR HAI':'TYOHAAR '+dd+' DIN MEIN',title:dd===0?'HAPPY '+o.fest+'!':o.fest+' AA RAHA HAI',icon:'cal',party:dd===0,
   text:dd===0?'Aaj ka din <b>'+esc(o.name||o.fest)+'</b> campaign ke liye sabse khaas hai. Aakhri messages aur posts abhi bhejiye.':'Aapka <b>'+esc(o.name||o.fest)+'</b> campaign taiyaar hai'+(o.gold?' · <b>GOLD</b>, isse asli business aa sakta hai':'')+'. Plan aur WhatsApp messages abhi dekhiye.',
   chips:[o.date||'',o.sub||''].filter(Boolean),btn:'CAMPAIGN DEKHO',href:path('fest'),need:1})}
 // 6. SANX Message
 var M=(C.msgs||[]).filter(function(m){return (!m.from||m.from<=t)&&(!m.until||t<=m.until)&&!S.seen[m.id]&&(!m.to||m.to==='all'||m.to.indexOf(app)>-1)});
 if(M.length){var m=M[0];out.push({id:m.id,sanx:1,eyebrow:'SANX KA MESSAGE',title:esc(fill(m.title,p)),photo:'../sanx-graphikians/app/img/founder.webp',big:28,text:esc(fill(m.text,p)).replace(/\*([^*]+)\*/g,'<b>$1</b>').replace(/\n/g,'<br>'),btn:m.btn,href:m.url?fill(m.url,p):(m.tool?path(m.tool):''),need:!m.url&&m.tool})}
 // 1. Morning kick-off (daily)
 if(P10&&P10.items&&P10.items.length){var per=P10.per||10,days=Math.ceil(P10.items.length/per),s=P10.start.split('-').map(Number),n0=new Date();n0.setHours(0,0,0,0);
  var day=Math.max(0,Math.min(days-1,Math.round((n0-new Date(s[0],s[1]-1,s[2]))/864e5)));var it=P10.items.slice(day*per,day*per+per);var cats=[];it.forEach(function(x){cats.indexOf(x.c)<0&&cats.push(x.c)});
  var h=now.getHours();var g=h<12?'GOOD MORNING':h<17?'GOOD AFTERNOON':'GOOD EVENING';
  out.push({id:'',need:1,eyebrow:g+' · DAY '+(day+1),title:esc(p.name||'')+'!',icon:'sun',text:'Aaj ke <b>'+it.length+' Specific Asks</b> taiyaar hain. Aaj ka darwaza in jagahon mein khul sakta hai:',chips:cats.slice(0,4),btn:'AAJ KE ASKS DEKHO',href:path('power10')})}
 return out;
}

function ready(cb){var t0=Date.now();(function chk(){var h=document.getElementById('home');var ok=h?h.classList.contains('on'):document.readyState!=='loading'&&Date.now()-t0>1500;if(ok)setTimeout(cb,2000);else if(Date.now()-t0<600000)setTimeout(chk,500)})()}
Promise.all([J(base+'popup.json'),J('fest.json'),J('power10.json')]).then(function(r){
 var C=r[0];if(!C||!C.on)return;
 ready(function(){if(document.getElementById('sxpop'))return;S={};try{S=JSON.parse(localStorage.getItem(LK)||'{}')}catch(e){}S.seen=S.seen||{};if(S.day===today())return;var L=pick(C,r[1],r[2]);(function nx(i){var o=L[i];if(!o)return;if(!o.need)return show(o,(C.people||{})[app]||{});fetch(o.href,{method:'HEAD',cache:'no-store'}).then(function(x){if(x.ok)show(o,(C.people||{})[app]||{});else nx(i+1)}).catch(function(){nx(i+1)})})(0)});
});
})();
