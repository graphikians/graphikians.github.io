/* SANX core v1: loads the common look on the home screen + one standard footer on every screen */
(function(){
var me=document.currentScript&&document.currentScript.src||'';var base=me.replace(/core\.js.*$/,'');
if(!base){var ss=document.getElementsByTagName('script');for(var i=0;i<ss.length;i++){if(/p10\/core\/core\.js/.test(ss[i].src)){base=ss[i].src.replace(/core\.js.*$/,'');break}}}
var FOOT='<span class="sx-hm">Sanx is human and can make mistakes.</span><span class="sx-dd">Designed &amp; Developed by <a href="https://sanx.club" target="_blank" rel="noopener"><b>SANX</b></a></span>';
var st=document.createElement('style');st.textContent='@font-face{font-family:SXUI;src:url('+base+'inter-latin-500-normal.woff2) format("woff2");font-weight:500}@font-face{font-family:SXUI;src:url('+base+'inter-latin-700-normal.woff2) format("woff2");font-weight:700}'+
'.sx-foot{display:grid!important;gap:6px;justify-items:center;text-align:center;margin:30px auto 10px!important;padding:0!important;background:none!important;border:0!important;font:500 12px/1.4 SXUI,system-ui,sans-serif!important;color:#9a9a9a!important;letter-spacing:0!important;text-transform:none!important}'+
'.sx-foot .sx-hm{font-size:11.5px;color:#b0b0b0}.sx-foot a{color:inherit!important;text-decoration:none!important}.sx-foot b{font:700 12px SXUI,system-ui,sans-serif!important;color:var(--red,#743ae8)!important;letter-spacing:0!important}';
document.head.appendChild(st);
if(document.getElementById('home')&&!document.querySelector('link[data-sxcore]')){var l=document.createElement('link');l.rel='stylesheet';l.href=base+'core.css?v=6';l.setAttribute('data-sxcore','1');document.head.appendChild(l)}

/* one font set on app screens: Anton headings + Inter text (client kit products keep their own fonts) */
if(/\/(index\.html)?$|\/tools\/(power10|connectors|revenue|offer|darwaze|bazaar|fest|sukoon|games|yaad|shubh|post|showtime|maidan)(\.html)?\/?$/.test(location.pathname)){
 var W=['','font-weight:400;','font-weight:500;','font-weight:600;','font-weight:700;','font-weight:400 500;','font-weight:600 800;'];var css='';
 ['Anton','H'].forEach(function(f){W.forEach(function(w){css+='@font-face{font-family:"'+f+'";src:url('+base+'anton.woff2) format("woff2");font-display:block;'+w+'}'})});
 ['BC','Barlow Condensed','L','Bar','Barlow','B'].forEach(function(f){W.forEach(function(w){var bold=/600|700/.test(w)||((f==='BC'||f==='L'||f==='Barlow Condensed')&&!w);css+='@font-face{font-family:"'+f+'";src:url('+base+'inter-latin-'+(bold?'700':'500')+'-normal.woff2) format("woff2");'+w+'}'})});
 var fs=document.createElement('style');fs.setAttribute('data-sxfont','1');fs.textContent=css;document.head.appendChild(fs);
}

/* Anton is always CAPS on app screens */
function caps(root){var els=(root||document).querySelectorAll('body *:not(script):not(style):not(input):not(textarea):not(svg):not(path)');for(var i=0;i<els.length;i++){var e=els[i];if(e.dataset.sxc)continue;var f=getComputedStyle(e).fontFamily.replace(/["']/g,'').split(',')[0].trim();if(f==='Anton'||f==='H'){var cs=getComputedStyle(e),fs=parseFloat(cs.fontSize)||16,ls=cs.letterSpacing==='normal'?0:(parseFloat(cs.letterSpacing)||0);e.style.setProperty('text-transform','uppercase','important');if(ls<fs*.035)e.style.setProperty('letter-spacing',(fs*.035).toFixed(2)+'px','important')}e.dataset.sxc=1}}
if(document.querySelector('style[data-sxfont]')){var cn=0,civ=setInterval(function(){try{caps()}catch(e){}if(++cn>20)clearInterval(civ)},400);
 try{new MutationObserver(function(){clearTimeout(window.__sxct);window.__sxct=setTimeout(function(){try{caps()}catch(e){}},150)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}}
var HM=/Sanx is human and can make mistakes\.?/i,DD=/Designed\s*(&|&amp;)\s*Developed\s+by\s+SANX/i;
function fix(){var done=document.querySelector('.sx-foot');
 var els=document.querySelectorAll('p,div,small,footer,span');
 for(var i=0;i<els.length;i++){var e=els[i];if(e.closest('.sx-foot'))continue;var t=(e.textContent||'').trim();if(t.length>160)continue;
  if(DD.test(t)&&!e.querySelector('p,div')){if(!done){e.className=(e.className?e.className+' ':'')+'sx-foot';e.innerHTML=FOOT;done=e}else{e.style.display='none'}}}
 for(var j=0;j<els.length;j++){var x=els[j];if(x.closest('.sx-foot')||x.querySelector('p,div'))continue;var tx=(x.textContent||'').trim();
  if(HM.test(tx)){if(tx.replace(HM,'').replace(/^[\s·|-]+/,'').trim()==='')x.style.display='none';else if(x.childNodes.length===1)x.textContent=tx.replace(HM,'').replace(/^[\s·|-]+/,'').trim()}}
}
var n=0,iv=setInterval(function(){try{fix()}catch(e){}if(++n>40)clearInterval(iv)},300);
document.addEventListener('DOMContentLoaded',function(){try{fix()}catch(e){}});
})();
