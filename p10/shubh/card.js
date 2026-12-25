/* SANX Shubh Post — home card. Shows only from 2 days before a festival till the festival day ends,
   and only while Sanx has switched it on (manifest "on":true). Data: SANX server (sanx-push worker) /shubh/<app> → [{id,fest,date,on,opts:[full image urls]}].
   Images auto-delete from the server 7 days after the festival. */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';var root=location.pathname.slice(0,location.pathname.indexOf('/'+app+'/'))+'/';
var CL=app==='classic-curves';var PAGE=CL?'shubh/':'tools/shubh.html';
var COL={'mann-sports':['#D51213','#8E0B0C'],'ace-telecom':['#5f9416','#2c4709'],'classic-curves':['#C2185B','#4A0A1C'],'sanx-graphikians':['#743ae8','#5b25d4'],'ace-electronics':['#2340c4','#0A2090'],'inner-space-interio':['#55606F','#282D36'],'tru-water-solutions':['#118241','#135B2F'],'gradsmart-international':['#005BB4','#010269'],'himsagar-travels':['#3A3085','#251d63'],'credit-aims':['#004AAD','#00347d']}[app]||['#743ae8','#5b25d4'];
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function live(p){if(!p||!p.on||!p.date||!(p.opts||[]).length)return false;var d=p.date.split('-').map(Number);var day=new Date(d[0],d[1]-1,d[2]);var from=new Date(day);from.setDate(from.getDate()-2);var to=new Date(day);to.setDate(to.getDate()+1);var n=new Date();return n>=from&&n<to}
var API='https://sanx-push.sanx-clients.workers.dev/shubh/';
window.SANXSHUBH={live:live,root:root,api:API};
function show(p){var host=document.querySelector('.ufa');if(!host){return false}if(document.getElementById('sxShC'))return true;
 var c=COL[0],d=COL[1],hf='';try{var src=document.querySelector('.ufa a.p10 b, .ufa a.p10 strong');if(src)hf=getComputedStyle(src).fontFamily}catch(e){}
 var s=document.createElement('style');s.textContent=
 '#sxShC{position:relative;display:block;margin:6px 0 18px;padding:16px;border-radius:24px;overflow:hidden;text-decoration:none;color:#fff;background:linear-gradient(135deg,'+d+','+c+');box-shadow:0 22px 40px -24px '+d+';-webkit-tap-highlight-color:transparent}'+
 '#sxShC:before{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:30px solid rgba(255,255,255,.08)}#sxShC:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.18) 50%,transparent 60%);transform:translateX(-130%);animation:sxsc 5s 1s infinite;pointer-events:none}@keyframes sxsc{0%{transform:translateX(-130%)}30%,100%{transform:translateX(130%)}}'+
 '#sxShC .t{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px}#sxShC small{display:inline-flex;align-items:center;gap:6px;font:700 10px/1 system-ui;letter-spacing:1.8px;background:#fff;color:'+d+';padding:5px 9px;border-radius:99px}#sxShC small i{width:6px;height:6px;border-radius:50%;background:'+c+';animation:sxsp 1.4s infinite}@keyframes sxsp{50%{opacity:.25}}'+
 '#sxShC b{display:block;margin-top:10px;font-family:'+(hf||'inherit')+';font-weight:400;font-size:28px;line-height:1;letter-spacing:.5px;text-transform:uppercase}#sxShC p{margin:6px 0 0;font:500 12.5px system-ui;opacity:.92}'+
 '#sxShC .th{position:relative;z-index:1;display:flex;gap:8px;margin-top:14px}#sxShC .th img{flex:1;min-width:0;aspect-ratio:4/5;object-fit:cover;border-radius:14px;border:2px solid rgba(255,255,255,.55);box-shadow:0 10px 18px -10px rgba(0,0,0,.6)}'+
 '#sxShC .go{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;padding:13px;border-radius:16px;background:#fff;color:'+d+';font:800 14px system-ui;letter-spacing:.5px}';
 document.head.appendChild(s);
 var a=document.createElement('a');a.id='sxShC';a.href=PAGE;var o=p.opts.slice(0,3);
 var dd=p.date.split('-').map(Number),day=new Date(dd[0],dd[1]-1,dd[2]),n=new Date();n.setHours(0,0,0,0);var left=Math.round((day-n)/864e5);
 a.innerHTML='<div class="t"><div><small><i></i>'+(left>0?'TYOHAAR '+left+' DIN MEIN':'AAJ TYOHAAR HAI')+'</small><b>Aapki Tyohaar Post</b><p>'+esc(p.fest)+' · '+o.length+' premium option'+(o.length>1?'s':'')+', sirf aapke business ke liye</p></div></div><div class="th">'+o.map(function(im){return '<img src="'+esc(im)+'" alt="" loading="lazy">'}).join('')+'</div><div class="go">POST DEKHO · SAVE · SHARE ›</div>';
 host.insertBefore(a,host.firstChild);return true}
fetch(API+app,{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).then(function(j){var p=(Array.isArray(j)?j:[]).filter(live)[0];if(!p)return;var t=0;(function go(){if(!show(p)&&++t<40)setTimeout(go,250)})()}).catch(function(){});
})();
