/* SANX Shubh Post — page: the live festival's options with Save + Share. */
(function(){
var root=SANXSHUBH.root,app=(location.pathname.split('/').filter(Boolean)[0])||'';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var box=document.getElementById('sh');
fetch(root+'p10/shubh/'+app+'.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).then(function(j){var p=(Array.isArray(j)?j:[]).filter(SANXSHUBH.live)[0];
 if(!p){box.innerHTML='<div class="empty"><b>ABHI KOI TYOHAAR POST NAHI</b>Agle tyohaar se 2 din pehle aapki post yahan aa jaayegi.</div>';return}
 document.getElementById('fn').textContent=p.fest;var o=p.opts||[];
 box.innerHTML=o.map(function(im,i){var u=root+'p10/shubh/'+im;var nm=(p.fest||'shubh').replace(/[^\w]+/g,'-')+'-'+(i+1)+'.webp';return '<div class="it" style="animation-delay:'+(i*.08)+'s">'+(o.length>1?'<span class="on">OPTION '+(i+1)+'</span>':'')+'<img src="'+esc(u)+'" alt=""><div class="ft"><a class="dl" href="'+esc(u)+'" download="'+esc(nm)+'"><svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>SAVE</a><button class="sh" data-u="'+esc(u)+'" data-n="'+esc(nm)+'"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>SHARE</button></div></div>'}).join('');
 box.addEventListener('click',function(e){var b=e.target.closest('.sh');if(!b)return;fetch(b.dataset.u).then(function(r){return r.blob()}).then(function(bl){var f=new File([bl],b.dataset.n,{type:bl.type||'image/webp'});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]});var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=f.name;a.click()}).catch(function(){})})
}).catch(function(){box.innerHTML='<div class="empty">Internet check karke dobara kholiye.</div>'});
})();
