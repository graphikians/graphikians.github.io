/* SANX Early Bird Card — home page only, at the end. Config: p10/promo/promo.json */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';var base='../p10/promo/';
var IC={crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
var WA='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.6 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.3z"/></svg>';
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>'}
function go(P){
 var host=document.getElementById('sxref')||document.querySelector('#home .ft2');if(!host||document.getElementById('sxeb'))return;
 var end=new Date(P.ends+'T23:59:59+05:30');if(new Date()>end)return;
 var who=(P.who||{})[app];
 var msg='Hi Sanx 👋\n\n'+(who?'Main '+who+' hoon. ':'')+'Maine *Networth Gold* early bird mein liya hai — ab mujhe *Business Gold* package bhi early bird price *₹'+P.price+'* mein claim karna hai (regular ₹'+P.was+'), website design ke saath.\n\nPlease details bhejiye. 🙏';
 var url='https://wa.me/'+P.wa+'?text='+encodeURIComponent(msg);
 var save=(parseInt(P.was.replace(/,/g,''))-parseInt(P.price.replace(/,/g,''))).toLocaleString('en-IN');
 var days=Math.max(0,Math.ceil((end-new Date())/864e5));
 var css='@font-face{font-family:SXA;src:url('+base+'anton.woff2) format("woff2");font-display:swap}'+
 '#sxeb,#sxeb *{box-sizing:border-box}#sxeb{position:relative;z-index:0;display:flex;align-items:center;gap:12px;margin:22px 0 14px;padding:12px 12px 12px 10px;border-radius:18px;overflow:hidden;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;text-decoration:none;background:linear-gradient(115deg,#5b25d4 0%,#743ae8 55%,#9a6df5 100%);box-shadow:0 12px 24px -14px rgba(116,58,232,.8),0 0 0 1px rgba(255,255,255,.16) inset;-webkit-tap-highlight-color:transparent}'+
 '#sxeb .sx-sh{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.2) 50%,transparent 62%);transform:translateX(-130%);animation:sxsh 5s 1.5s infinite}@keyframes sxsh{0%{transform:translateX(-130%)}30%,100%{transform:translateX(130%)}}'+
 '#sxeb .sx-rg{position:absolute;z-index:-1;right:-40px;top:-50px;width:140px;height:140px;border-radius:50%;border:1.5px solid rgba(255,255,255,.16)}'+
 '#sxeb .sx-av{flex:none;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#b28cff,#743ae8);border:2px solid rgba(255,255,255,.75);overflow:hidden}#sxeb .sx-av img{display:block;width:100%;height:auto;margin-top:2px}'+
 '#sxeb .sx-tx{flex:1;min-width:0}#sxeb .sx-ey{display:inline-block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 8px/1 system-ui;letter-spacing:1.2px;background:#fff;color:#743ae8;padding:4px 7px;border-radius:5px}'+
 '#sxeb .sx-nm{display:flex;align-items:baseline;gap:6px;margin-top:5px;white-space:nowrap}#sxeb .sx-nm b{font:400 18px/1 SXA,Impact,sans-serif;letter-spacing:.5px}#sxeb .sx-nm s{font:500 11px system-ui;opacity:.75}'+
 '#sxeb .sx-pr{display:flex;align-items:baseline;gap:6px;margin-top:3px;white-space:nowrap;overflow:hidden}#sxeb .sx-pr b{font:400 17px/1 SXA,Impact,sans-serif;letter-spacing:.4px}#sxeb .sx-pr s{font:500 11px system-ui;opacity:.75}#sxeb .sx-pr i{font:600 10px system-ui;font-style:normal;opacity:.9;overflow:hidden;text-overflow:ellipsis}'+
 '#sxeb .sx-go{flex:none;display:flex;align-items:center;gap:5px;background:#fff;color:#5b25d4;border-radius:12px;padding:9px 9px;font:400 13px/1 SXA,Impact,sans-serif;letter-spacing:.8px}#sxeb .sx-go svg{width:16px;height:16px;color:#25a244}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var d=document.createElement('a');d.id='sxeb';d.href=url;d.target='_blank';d.rel='noopener';d.setAttribute('aria-label','Early bird offer: Business Gold');
 d.innerHTML='<span class="sx-sh"></span><span class="sx-rg"></span><span class="sx-av"><img src="../sanx-graphikians/app/img/founder.webp" alt=""></span>'+
  '<span class="sx-tx"><span class="sx-ey">EARLY BIRD REWARD</span><span class="sx-nm"><b>'+P.name+'</b></span><span class="sx-pr"><b>₹'+P.price+'</b><s>₹'+P.was+'</s><i>'+days+' din</i></span></span>'+
  '<span class="sx-go">'+WA+'CLAIM</span>';
 host.parentNode.insertBefore(d,host);

}

/* ---- Footer: referral button (always on, independent of the offer) ---- */
var USERS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M16 4.6a3 3 0 0 1 0 6M18 14.6c1.7.6 2.8 2.4 3 5.4"/></svg>';
function refMsg(biz){return 'Namaste 🙏\n\nMere business ke liye *SANX* ne ek private AI app aur premium networking tools banaye hain — presentations, asks, posts, connectors, sab ek jagah.\n\nAap bhi networking mein ho, isliye aapko recommend kar raha/rahi hoon. Ek baar zaroor dekhiye 👇\n\n🌐 https://sanx.club\n📞 Sanx: 98245 03600'+(biz?'\n\nSanx ko bataiye ki *'+biz+'* ne refer kiya hai. 😊':'')}
function refUrl(biz){return 'https://wa.me/?text='+encodeURIComponent(refMsg(biz))}
function footer(){
 var ft=document.querySelector('#home .ft2');if(!ft||document.getElementById('sxref'))return;
 var st=document.createElement('style');st.textContent='#sxref{display:flex;align-items:center;gap:12px;margin:22px 0 0;padding:11px 12px;border-radius:16px;background:#fff;border:1.5px solid rgba(116,58,232,.35);box-shadow:0 10px 22px -16px rgba(116,58,232,.7);text-decoration:none;color:#1c1530;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent}#sxref:active{transform:scale(.985)}#sxref>i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;color:#fff;background:linear-gradient(135deg,#743ae8,#9a6df5)}#sxref>i svg{width:21px;height:21px}#sxref span{flex:1;min-width:0}#sxref b{display:block;font:400 15px/1.05 SXA,Impact,sans-serif;letter-spacing:.5px;color:#5b25d4}#sxref small{display:block;margin-top:3px;font-size:11px;color:#6b6280}#sxref em{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#e9fbe9;color:#25a244}#sxref em svg{width:18px;height:18px}#home .ft2{margin-top:14px!important}@font-face{font-family:SXA;src:url('+base+'anton.woff2) format("woff2");font-display:swap}';
 document.head.appendChild(st);
 var a=document.createElement('a');a.id='sxref';a.href=refUrl('');a.target='_blank';a.rel='noopener';
 a.innerHTML='<i>'+USERS+'</i><span><b>REFER A NETWORKING BUSINESS FRIEND</b><small>Ek tap mein WhatsApp pe message bhejiye</small></span><em>'+WA+'</em>';
 ft.parentNode.insertBefore(a,ft);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',footer);else footer();
fetch(base+'promo.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(P){
 if(P&&P.who&&P.who[app]){var m=P.who[app].match(/\(([^)]+)\)/);var r=document.getElementById('sxref');var b=m?m[1]:'';if(r)r.href=refUrl(b);else document.addEventListener('DOMContentLoaded',function(){var r2=document.getElementById('sxref');r2&&(r2.href=refUrl(b))})}
 if(!P||!P.on||(P.hide||[]).indexOf(app)>-1)return;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){go(P)});else go(P);
}).catch(function(){});
})();
