/* SANX Shubh Post — page: the live festival's options with Save + Share.
   Images are converted to JPG on the phone (gallery + WhatsApp friendly) and kept ready,
   so Save / Share work in one tap (iPhone needs the share sheet to call inside the tap). */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var box=document.getElementById('sh'),F=[];
var ts=document.createElement('div');ts.style.cssText='position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;transition:.3s;background:#141414;color:#fff;padding:12px 16px;border-radius:14px;font:600 13.5px system-ui;z-index:99;max-width:88vw;text-align:center;pointer-events:none';document.body.appendChild(ts);
function toast(t){ts.textContent=t;ts.style.opacity=1;ts.style.transform='translate(-50%,0)';clearTimeout(ts._t);ts._t=setTimeout(function(){ts.style.opacity=0;ts.style.transform='translate(-50%,20px)'},3200)}
function toJpg(url,name){return fetch(url).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(bl){return new Promise(function(ok,no){var u=URL.createObjectURL(bl),im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(new File([b],name,{type:'image/jpeg'})):no()},'image/jpeg',.93)};im.onerror=no;im.src=u})})}
function canShare(f){try{return !!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){return false}}
function download(f){var a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
fetch(SANXSHUBH.api+app,{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).then(function(j){var p=(Array.isArray(j)?j:[]).filter(SANXSHUBH.live)[0];
 if(!p){box.innerHTML='<div class="empty"><b>ABHI KOI TYOHAAR POST NAHI</b>Agle tyohaar se 2 din pehle aapki post yahan aa jaayegi.</div>';return}
 document.getElementById('fn').textContent=p.fest;var o=p.opts||[],base=(p.fest||'Shubh').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'');
 box.innerHTML=o.map(function(u,i){return '<div class="it" style="animation-delay:'+(i*.08)+'s">'+(o.length>1?'<span class="on">OPTION '+(i+1)+'</span>':'')+'<img src="'+esc(u)+'" alt=""><div class="ft"><button class="dl" data-i="'+i+'" disabled><svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>SAVE</button><button class="sh" data-i="'+i+'" disabled><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>SHARE</button></div></div>'}).join('');
 o.forEach(function(u,i){toJpg(u,base+'-'+(i+1)+'.jpg').then(function(f){F[i]=f;box.querySelectorAll('[data-i="'+i+'"]').forEach(function(b){b.disabled=false})}).catch(function(){F[i]=null;box.querySelectorAll('[data-i="'+i+'"]').forEach(function(b){b.disabled=false})})});
 box.addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(!b)return;var i=+b.dataset.i,f=F[i],save=b.classList.contains('dl');
  if(!f){window.open(o[i],'_blank');toast('Image ko dabaa ke rakhiye → "Save image"');return}
  if(save&&!IOS){download(f);toast('Phone mein save ho gayi ✓ (Gallery / Downloads)');return}
  if(canShare(f)){navigator.share({files:[f]}).then(function(){if(save)toast('Save ho gayi ✓')}).catch(function(){});if(save)toast('Neeche "Save Image" dabaiye');return}
  download(f);toast('Phone mein save ho gayi ✓')});
}).catch(function(){box.innerHTML='<div class="empty">Internet check karke dobara kholiye.</div>'});
})();
