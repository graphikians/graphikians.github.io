/* SANX Shubh Post — premium festival greeting posts (made in the Command Center's Shubh Post Factory),
   shown at the top of the Festive Gold page. Data: /p10/shubh/<app>.json → [{id,fest,img,at}] (newest first). */
(function(){
var parts=location.pathname.split('/').filter(Boolean),app=parts[0]||'';var root=location.pathname.slice(0,location.pathname.indexOf('/'+app+'/'))+'/';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var L=[];
function css(){if(document.getElementById('sxShC'))return;var s=document.createElement('style');s.id='sxShC';s.textContent=
'#sxSh{margin:18px 0 6px}#sxSh *{box-sizing:border-box}#sxSh .hd{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:0 2px 12px}#sxSh .hd small{display:block;font:700 10px/1 system-ui;letter-spacing:2px;color:var(--c,#743ae8)}#sxSh .hd b{display:block;margin-top:6px;font-family:var(--hf,inherit);font-size:24px;line-height:1;letter-spacing:.4px}#sxSh .hd span{font:600 12px system-ui;opacity:.7}'+
'#sxSh .rail{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;scrollbar-width:none}#sxSh .rail::-webkit-scrollbar{display:none}'+
'#sxSh .it{flex:0 0 78%;max-width:340px;scroll-snap-align:start;border-radius:22px;background:#fff;overflow:hidden;box-shadow:0 22px 40px -26px rgba(0,0,0,.55);border:1px solid rgba(0,0,0,.06)}#sxSh .it img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#eee}'+
'#sxSh .ft{display:flex;align-items:center;gap:8px;padding:10px}#sxSh .ft em{flex:1;min-width:0;font:700 12.5px system-ui;font-style:normal;color:#222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#sxSh .ft a,#sxSh .ft button{flex:none;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:9px 11px;font:700 12px system-ui;text-decoration:none;cursor:pointer}#sxSh .dl{background:rgba(0,0,0,.06);color:#222}#sxSh .sh{background:linear-gradient(135deg,var(--cd,#5b25d4),var(--c,#743ae8));color:#fff}#sxSh svg{width:15px;height:15px}';
document.head.appendChild(s)}
var DL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',SH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
function place(){var A=document.getElementById('app');if(!A||!L.length||document.getElementById('sxSh'))return;css();
 var d=document.createElement('section');d.id='sxSh';
 d.innerHTML='<div class="hd"><div><small>SHUBH POST · SIRF AAPKE LIYE</small><b>AAPKI TYOHAAR POST</b></div><span>'+L.length+' post</span></div><div class="rail">'+L.map(function(p){var u=root+'p10/shubh/'+p.img;return '<div class="it"><img loading="lazy" src="'+esc(u)+'" alt="'+esc(p.fest)+'"><div class="ft"><em>'+esc(p.fest)+'</em><a class="dl" href="'+esc(u)+'" download="'+esc((p.fest||'shubh').replace(/[^\w]+/g,'-'))+'.webp">'+DL+'Save</a><button class="sh" data-u="'+esc(u)+'" data-f="'+esc(p.fest)+'">'+SH+'Share</button></div></div>'}).join('')+'</div>';
 var first=A.firstElementChild;if(first&&first.nextSibling)A.insertBefore(d,first.nextSibling);else A.appendChild(d);
 try{var h=document.querySelector('#app h1, #app h2');if(h)d.style.setProperty('--hf',getComputedStyle(h).fontFamily)}catch(e){}
 d.addEventListener('click',function(e){var b=e.target.closest('.sh');if(!b)return;var u=b.dataset.u,f=b.dataset.f;
  fetch(u).then(function(r){return r.blob()}).then(function(bl){var file=new File([bl],(f||'shubh').replace(/[^\w]+/g,'-')+'.webp',{type:bl.type||'image/webp'});
   if(navigator.canShare&&navigator.canShare({files:[file]}))return navigator.share({files:[file],title:f});var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=file.name;a.click()}).catch(function(){})})}
fetch(root+'p10/shubh/'+app+'.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).then(function(j){L=(Array.isArray(j)?j:[]).slice(0,12);if(!L.length)return;place();var A=document.getElementById('app');if(A&&window.MutationObserver)new MutationObserver(place).observe(A,{childList:true})}).catch(function(){});
})();
