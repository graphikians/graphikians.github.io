/* SANX — "AAPKA PERSONAL KIT": folds every personal product section on the home page into one premium
   collapsible card, so the Updates-for-All cards (the package USPs) stand out. Learns favourites (top 3). */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';
var COL={'mann-sports':['#D51213','#8E0B0C'],'ace-telecom':['#5f9416','#2c4709'],'classic-curves':['#C2185B','#4A0A1C'],'sanx-graphikians':['#743ae8','#5b25d4'],'ace-electronics':['#2340c4','#0A2090'],'inner-space-interio':['#55606F','#282D36'],'tru-water-solutions':['#118241','#135B2F'],'gradsmart-international':['#005BB4','#010269'],'himsagar-travels':['#3A3085','#251d63'],'credit-aims':['#004AAD','#00347d']}[app]||['#743ae8','#5b25d4'];
var FK='sanx-kitfav-'+app,OK='sanx-kitopen-'+app;
function J(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function S(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var IC={pres:'<path d="M3 4h18v12H3z"/><path d="M8 20h8M12 16v4"/>',mkt:'<path d="M3 11l14-6v14L3 13z"/><path d="M7 13v5h3"/>',net:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-3.8M8.2 13l7.6 3.8"/>',sale:'<path d="M3 6h2l2.4 10h10.2L20 8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',doc:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',soon:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',kit:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',chev:'<path d="M6 9l6 6 6-6"/>'};
function ic(k,w){return '<svg viewBox="0 0 24 24" width="'+(w||18)+'" height="'+(w||18)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(IC[k]||IC.kit)+'</svg>'}
function kind(t){t=t.toUpperCase();return /PRESENT/.test(t)?'pres':/MARKET|SOCIAL|POST/.test(t)?'mkt':/NETWORK|ASK/.test(t)?'net':/SALE|CUSTOMER/.test(t)?'sale':/DOC|PDF|BROCH/.test(t)?'doc':/IMAGE/.test(t)?'img':/SOON/.test(t)?'soon':'kit'}
function nice(t){t=t.trim().toLowerCase().replace(/\s+/g,' ');return t.replace(/(^|\s)\S/g,function(c){return c.toUpperCase()}).replace(/\bPdfs\b/,'PDFs').replace(/\bLvb\b/,'LVB')}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function collect(){
 var secs=document.getElementById('secs'),groups=[],nodes=[];
 if(secs){[].slice.call(secs.children).forEach(function(el){if(el.classList.contains('sec')){var h=el.querySelector('h3');var em=h&&h.querySelector('em');var n=em?parseInt(em.textContent,10)||0:0;var gr=n?[]:el.querySelectorAll('.grid,.imgs');[].forEach.call(gr,function(g){n+=g.children.length});if(!n)n=el.querySelectorAll('.card').length||el.querySelectorAll('a[href]').length;var t=h?(h.firstChild&&h.firstChild.nodeType===3?h.firstChild.nodeValue:h.innerText):'Kit';groups.push({t:nice(t),n:n,k:kind(t)});nodes.push(el)}});return {nodes:nodes,groups:groups,anchor:nodes[0]}}
 var main=document.querySelector('main');if(!main)return null;var labs=[].slice.call(main.querySelectorAll(':scope > .lab'));if(!labs.length)return null;
 var start=labs[0],el=start,cur=null;
 while(el){var nx=el.nextElementSibling;if(el.classList.contains('lab')){cur={t:nice(el.innerText),n:0,k:kind(el.innerText)};groups.push(cur);nodes.push(el)}else if(el.classList.contains('grid')||el.classList.contains('soon')){if(cur)cur.n+=el.classList.contains('grid')?el.querySelectorAll('a').length:el.children.length;nodes.push(el)}else break;el=nx}
 return {nodes:nodes,groups:groups,anchor:start};
}
function css(){var c=COL[0],d=COL[1],s=document.createElement('style');s.textContent=
'#sxkit{margin:26px 0 6px}#sxkit *{box-sizing:border-box}'+
'#sxkit .fv{display:flex;align-items:center;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 12px;padding:2px}#sxkit .fv::-webkit-scrollbar{display:none}'+
'#sxkit .fv>span{flex:none;display:inline-flex;align-items:center;gap:5px;font:700 10px/1 system-ui;letter-spacing:1.6px;color:'+d+';opacity:.8}'+
'#sxkit .fv a{flex:none;display:inline-flex;align-items:center;gap:7px;padding:9px 13px;border-radius:99px;background:#fff;border:1.5px solid '+c+'33;color:#1c1a22;font:700 12.5px system-ui;text-decoration:none;box-shadow:0 8px 18px -14px '+d+';white-space:nowrap}#sxkit .fv a i{width:7px;height:7px;border-radius:50%;background:'+c+'}'+
'#sxkit .kc{position:relative;overflow:hidden;border-radius:24px;background:#fff;border:1.5px solid '+c+'2b;box-shadow:0 20px 40px -30px '+d+'}'+
'#sxkit .kh{position:relative;display:flex;align-items:center;gap:14px;width:100%;padding:16px;border:0;background:none;text-align:left;cursor:pointer;color:#18151f;-webkit-tap-highlight-color:transparent}'+
'#sxkit .kh:before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,'+c+'14 50%,transparent 60%);transform:translateX(-130%);animation:sxks 6s 1.5s infinite;pointer-events:none}@keyframes sxks{0%{transform:translateX(-130%)}28%,100%{transform:translateX(130%)}}'+
'#sxkit .ki{flex:none;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,'+d+','+c+');box-shadow:0 12px 22px -12px '+d+'}'+
'#sxkit .kt{flex:1;min-width:0}#sxkit .kt small{display:block;font:700 9px/1 system-ui;letter-spacing:1.1px;color:'+c+';white-space:nowrap}#sxkit .kt b{display:block;margin-top:5px;font:900 19px/1.05 system-ui;letter-spacing:.2px;text-transform:uppercase}#sxkit .kt em{display:block;margin-top:4px;font:500 12px system-ui;font-style:normal;color:#6b6578}'+
'#sxkit .kn{flex:none;display:grid;place-items:center;min-width:46px;height:46px;padding:0 8px;border-radius:14px;background:'+c+'12;color:'+d+';font:900 20px/1 system-ui}'+
'#sxkit .kv{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:'+c+'14;color:'+d+';transition:transform .35s cubic-bezier(.2,1,.3,1)}#sxkit.open .kv{transform:rotate(180deg)}'+
'#sxkit .kg{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 16px}#sxkit .kg span{display:inline-flex;align-items:center;gap:5px;padding:6px 9px;border-radius:10px;background:'+c+'0d;color:#3b3646;font:600 11.5px system-ui}#sxkit .kg span b{color:'+d+';font-weight:800}#sxkit .kg svg{color:'+c+'}'+
'#sxkit .kb{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.2,1,.3,1)}#sxkit.open .kb{grid-template-rows:1fr}#sxkit .kb>div{overflow:hidden;min-height:0}#sxkit .kin{padding:2px 14px 16px;border-top:1.5px dashed '+c+'26}'+
'#sxkit .kin>*:first-child{margin-top:14px!important}#sxkit.open .kg{display:none}';
document.head.appendChild(s)}
function build(){
 if(document.getElementById('sxkit'))return true;
 var C=collect();if(!C||!C.nodes.length)return false;
 var total=C.groups.reduce(function(a,g){return a+(g.k==='soon'?0:g.n)},0);
 css();
 var hf='';try{var src=document.querySelector('.ufa a.p10 b, .ufa a.p10 strong, #secs .sec h3, main > .lab, .hero h1');if(src){var cs=getComputedStyle(src);hf=cs.fontFamily}}catch(e){}
 var w=document.createElement('section');w.id='sxkit';
 w.innerHTML='<div class="fv" hidden></div><div class="kc"><button class="kh" aria-expanded="false"><span class="ki">'+ic('kit',26)+'</span><span class="kt"><small>SIRF AAPKE BUSINESS KE LIYE</small><b>Aapka Personal Kit</b><em>Presentations, studios, PDFs aur images, sab ek jagah</em></span><span class="kn">'+total+'</span><span class="kv">'+ic('chev',18)+'</span></button>'+
  '<div class="kg">'+C.groups.filter(function(g){return g.n}).map(function(g){return '<span>'+ic(g.k,14)+'<b>'+g.n+'</b> '+esc(g.t)+'</span>'}).join('')+'</div><div class="kb"><div><div class="kin"></div></div></div></div>';
 C.anchor.parentNode.insertBefore(w,C.anchor);
 if(hf){var st=document.createElement('style');st.textContent='#sxkit .kt b,#sxkit .kn{font-family:'+hf+';font-weight:400;letter-spacing:.5px}#sxkit .kt b{font-size:'+(/AB|Archivo|Unbounded|Sora/.test(hf)?'18px':'24px')+';line-height:1.02}#sxkit .kn{font-size:24px}';document.head.appendChild(st)}
 var inn=w.querySelector('.kin');C.nodes.forEach(function(n){inn.appendChild(n)});
 var btn=w.querySelector('.kh');function set(o){w.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false');S(OK,o)}
 set(!!J(OK,false));btn.addEventListener('click',function(){set(!w.classList.contains('open'));try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}});
 inn.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a)return;var t=(a.querySelector('b')||a).innerText.trim().split('\n')[0].slice(0,40);if(!t)return;var F=J(FK,{});F[t]={n:((F[t]||{}).n||0)+1,h:a.getAttribute('href'),at:Date.now()};S(FK,F)},true);
 fav(w);hero(total);
 return true;
}
function fav(w){var F=J(FK,{});var L=Object.keys(F).map(function(k){return {t:k,n:F[k].n,h:F[k].h}}).filter(function(x){return x.h}).sort(function(a,b){return b.n-a.n}).slice(0,3);var box=w.querySelector('.fv');if(!L.length){box.hidden=true;return}
 box.hidden=false;box.innerHTML='<span>'+ic('star',13)+'AAPKE FAVOURITE</span>'+L.map(function(x){return '<a href="'+esc(x.h)+'"><i></i>'+esc(x.t)+'</a>'}).join('')}
function hero(total){var ch=document.getElementById('chips');if(!ch)return;var live=document.querySelectorAll('.ufa a.p10:not(.soon)').length+['bSuk','bKhel','bYaad'].filter(function(id){return document.getElementById(id)}).length;if(!live)return;
 ch.innerHTML='<span>'+live+' SANX LIVE TOOLS</span><span>'+total+' PERSONAL KIT</span>'}
var tries=0;(function go(){if(build()){var secs=document.getElementById('secs');if(secs&&window.MutationObserver){new MutationObserver(function(){if(!document.getElementById('sxkit')||[].some.call(secs.children,function(c){return c.classList&&c.classList.contains('sec')})){var k=document.getElementById('sxkit');if(k&&[].some.call(secs.children,function(c){return c.classList&&c.classList.contains('sec')})){var inn=k.querySelector('.kin');[].slice.call(secs.children).forEach(function(c){if(c.classList.contains('sec'))inn.appendChild(c)})}else if(!k)build()}}).observe(secs,{childList:true})}setTimeout(function(){var t=document.querySelector('#sxkit .kn');t&&hero(+t.textContent)},1500);return}if(++tries<40)setTimeout(go,250)})();
})();
