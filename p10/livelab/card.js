/* SANX Live Lab — top card on the client app home + details sheet.
   Data: p10/livelab/live.json (built by release.py from the vault; the Zoom link is only present on the session day).
   Registration = one tap: opens WhatsApp to Sanx with the client's name, business and session; remembered on this phone. */
(function(){
var app=(location.pathname.split('/').filter(Boolean)[0])||'';
var base=(document.querySelector('script[src*="livelab/card.js"]')||{}).src||'';base=base.replace(/card\.js.*$/,'');
var D=null,K='sxll-reg';
var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DY=['Ravivar','Somvar','Mangalvar','Budhvar','Guruvar','Shukravar','Shanivar'];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function at(s){return new Date(s.date+'T'+(s.time||'16:00')+':00+05:30')}
function fdate(s){var d=at(s);return d.getUTCDate()?(new Date(d.getTime()+5.5*36e5)):d}
function ist(s){var d=new Date(at(s).getTime()+5.5*36e5);return{d:d.getUTCDate(),m:MO[d.getUTCMonth()],y:d.getUTCFullYear(),w:DY[d.getUTCDay()]}}
function t12(t){var p=(t||'16:00').split(':'),h=+p[0],m=p[1];return (h%12||12)+':'+m+(h<12?' AM':' PM')}
function dur(n){n=+n||120;return n%60?n+' MIN':(n/60)+(n===60?' GHANTA':' GHANTE')}
function reg(){try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}}
function setReg(id,v){var r=reg();r[id]=v;try{localStorage.setItem(K,JSON.stringify(r))}catch(e){}}
function who(){return (D.who||{})[app]||''}
function wa(msg){var u='https://wa.me/'+(D.wa||'919824503600')+'?text='+encodeURIComponent(msg);window.open(u,'_blank')}
function next(){var now=Date.now();var L=(D.sessions||[]).filter(function(s){return at(s).getTime()+(+s.mins||120)*6e4>now});L.sort(function(a,b){return at(a)-at(b)});return L}
function state(s){var now=Date.now(),t=at(s).getTime(),end=t+(+s.mins||120)*6e4;if(now>=t-30*6e4&&now<end)return'live';return'soon'}
function left(s){var ms=at(s).getTime()-Date.now();if(ms<=0)return'ABHI LIVE';var d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d?d+' DIN '+h+' GHANTE BAAKI':h?h+' GHANTE '+m+' MIN BAAKI':m+' MIN BAAKI'}
var I={cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',cam:'<rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 10l6-3v10l-6-3"/>',seat:'<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M21 21v-2a4 4 0 0 0-3-3.9"/>',spark:'<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/>',check:'<path d="M20 6L9 17l-5-5"/>',gift:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S9.5 3 7 4.5 9 8 12 8zm0 0s2.5-5 5-3.5S15 8 12 8z"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+I[k]+'</svg>'}
var WAI='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.6 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.3z"/></svg>';
var CSS='#sxll{position:relative;overflow:hidden;margin:14px 0 18px;border-radius:26px;padding:18px 16px 16px;color:#fff;background:radial-gradient(120% 90% at 100% 0%,#9a6df5 0%,#743ae8 46%,#4b1fb0 100%);box-shadow:0 22px 44px -22px #743ae8;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:Inter,system-ui,sans-serif;animation:sxllIn .6s cubic-bezier(.2,.8,.2,1) both}'+
'@keyframes sxllIn{from{opacity:0;transform:translateY(14px) scale(.98)}}'+
'#sxll:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,#ffffff08 0 2px,transparent 2px 14px);pointer-events:none}'+
'#sxll:after{content:"";position:absolute;right:-70px;bottom:-90px;width:240px;height:240px;border-radius:50%;border:34px solid #ffffff12;pointer-events:none}'+
'#sxll .r{position:relative;z-index:1;display:flex;gap:12px;align-items:stretch}#sxll .l{flex:1;min-width:0}'+
'#sxll .tg{display:inline-flex;align-items:center;gap:7px;font:800 10.5px Inter,sans-serif;letter-spacing:.16em;background:#ffffff24;border:1px solid #ffffff3d;padding:5px 10px 5px 8px;border-radius:99px}'+
'#sxll .tg i{width:8px;height:8px;border-radius:50%;background:#ff4d6d;box-shadow:0 0 0 0 #ff4d6d99;animation:sxllP 1.6s infinite}@keyframes sxllP{70%{box-shadow:0 0 0 8px #ff4d6d00}100%{box-shadow:0 0 0 0 #ff4d6d00}}'+
'#sxll h3{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.06em;font-size:24px;line-height:1.08;margin:11px 0 6px;color:#fff}'+
'#sxll .by{font-size:12px;opacity:.9;font-weight:600}'+
'#sxll .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px}#sxll .ch span{display:inline-flex;align-items:center;gap:5px;font:800 11px Inter,sans-serif;letter-spacing:.05em;background:#ffffff1f;padding:5px 9px;border-radius:10px}#sxll .ch svg{width:13px;height:13px}'+
'#sxll .ch .pr{background:#fff;color:#5b25d6}'+
'#sxll .ph{width:104px;flex:none;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start}'+
'#sxll .ph .c{width:96px;height:96px;border-radius:50%;background:#fff;overflow:hidden;border:3px solid #ffffffb3;box-shadow:0 12px 26px -8px #2a0b7a}#sxll .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block}'+
'#sxll .ph b{margin-top:7px;font-family:Anton,Impact,sans-serif;font-weight:400;letter-spacing:.14em;font-size:14px}#sxll .ph small{font:800 9px Inter,sans-serif;opacity:.85;text-align:center;letter-spacing:.14em}'+
'#sxll .ft{position:relative;z-index:1;display:flex;align-items:center;gap:10px;margin-top:14px}'+
'#sxll .cd{flex:1;font:800 11px Inter,sans-serif;letter-spacing:.1em;opacity:.95}'+
'#sxll .go{display:inline-flex;align-items:center;gap:7px;background:#fff;color:#5b25d6;font:800 12.5px Inter,sans-serif;letter-spacing:.04em;padding:11px 14px;border-radius:14px;box-shadow:0 10px 20px -10px #1b0560;white-space:nowrap}#sxll .go svg{width:16px;height:16px}'+
'#sxll .go.live{background:#ff3b5c;color:#fff;animation:sxllG 1.4s infinite}@keyframes sxllG{50%{transform:scale(1.05)}}#sxll .go.ok{background:#e9fff1;color:#0a8a3e}'+
'#sxllS{position:fixed;inset:0;z-index:9999;background:#140a2bcc;backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .25s;font-family:Inter,system-ui,sans-serif}#sxllS.on{opacity:1}'+
'#sxllS .sh{width:100%;max-width:560px;max-height:94vh;overflow:auto;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence baseFrequency=\'.9\' numOctaves=\'2\'/%3E%3CfeColorMatrix values=\'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .035 0\'/%3E%3C/filter%3E%3Crect width=\'120\' height=\'120\' filter=\'url(%23n)\'/%3E%3C/svg%3E");border-radius:28px 28px 0 0;transform:translateY(40px);transition:transform .35s cubic-bezier(.2,.8,.2,1);color:#1c1530}#sxllS.on .sh{transform:none}'+
'#sxllS .hd{position:relative;overflow:hidden;color:#fff;background:radial-gradient(120% 100% at 100% 0%,#9a6df5,#743ae8 50%,#4b1fb0);padding:22px 18px 20px;border-radius:28px 28px 0 0}'+
'#sxllS .hd .x{position:absolute;right:12px;top:12px;width:40px;height:40px;border-radius:12px;border:0;background:#ffffff26;color:#fff;display:grid;place-items:center;cursor:pointer}#sxllS .hd .x svg{width:20px;height:20px}'+
'#sxllS .who{display:flex;gap:12px;align-items:center}#sxllS .who .c{width:62px;height:62px;border-radius:50%;background:#fff;overflow:hidden;border:2px solid #ffffffb3;flex:none}#sxllS .who img{width:100%;height:100%;object-fit:cover;object-position:50% 12%}'+
'#sxllS .who b{display:block;font-family:Anton,Impact,sans-serif;font-weight:400;letter-spacing:.14em;font-size:18px}#sxllS .who small{font-size:11.5px;opacity:.9;line-height:1.35;display:block}'+
'#sxllS h2{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.05em;font-size:28px;line-height:1.08;margin:16px 0 0;color:#fff}'+
'#sxllS .bd{padding:16px 16px 26px}'+
'#sxllS .gr{display:grid;grid-template-columns:1fr 1fr;gap:8px}#sxllS .gr div{background:#f4efff;border-radius:16px;padding:11px 12px;display:flex;gap:9px;align-items:center}#sxllS .gr svg{width:20px;height:20px;color:#743ae8;flex:none}#sxllS .gr b{display:block;font-size:13.5px}#sxllS .gr small{display:block;font-size:10.5px;color:#6b5f86;font-weight:700;letter-spacing:.08em}'+
'#sxllS h4{font:800 11.5px Inter,sans-serif;letter-spacing:.16em;color:#743ae8;margin:20px 0 9px;display:flex;align-items:center;gap:8px}#sxllS h4:after{content:"";flex:1;height:1px;background:#e7dcff}'+
'#sxllS ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}#sxllS li{display:flex;gap:10px;font-size:14px;line-height:1.45}#sxllS li i{width:24px;height:24px;border-radius:8px;background:#743ae8;color:#fff;flex:none;display:grid;place-items:center;font:400 13px Anton,Impact,sans-serif;font-style:normal}#sxllS li.b i{background:#e9fff1;color:#0a8a3e}#sxllS li.b i svg{width:15px;height:15px}'+
'#sxllS .wow{background:linear-gradient(135deg,#1c0f45,#3b1696);color:#fff;border-radius:20px;padding:15px 16px;display:flex;gap:12px;align-items:flex-start}#sxllS .wow svg{width:26px;height:26px;color:#c7b0ff;flex:none}#sxllS .wow b{display:block;font:800 10.5px Inter,sans-serif;letter-spacing:.16em;color:#c7b0ff;margin-bottom:4px}#sxllS .wow p{margin:0;font-size:14px;line-height:1.45}'+
'#sxllS .cta{position:sticky;bottom:0;padding:12px 16px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#fff0,#fff 30%);display:grid;gap:8px}'+
'#sxllS .btn{border:0;cursor:pointer;width:100%;min-height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:9px;font:800 15px Inter,sans-serif;letter-spacing:.03em;background:linear-gradient(135deg,#743ae8,#9a6df5);color:#fff;box-shadow:0 14px 26px -14px #743ae8}#sxllS .btn svg{width:20px;height:20px}'+
'#sxllS .btn.g{background:#25d366;box-shadow:0 14px 26px -14px #25d366}#sxllS .btn.l{background:#fff;color:#743ae8;border:1.5px solid #d9c9ff;box-shadow:none}#sxllS .btn.r{background:#ff3b5c;box-shadow:0 14px 26px -14px #ff3b5c;animation:sxllG 1.4s infinite}'+
'#sxllS .qr{background:#fff;border:1.5px solid #e7dcff;border-radius:22px;padding:16px;text-align:center}#sxllS .qr .q{width:220px;height:220px;margin:6px auto 10px;display:block}#sxllS .qr .q img,#sxllS .qr .q svg{width:100%;height:100%}#sxllS .qr b{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:30px;letter-spacing:.04em;color:#1c1530}#sxllS .qr small{display:block;color:#6b5f86;font-size:12.5px;margin-top:4px}#sxllS .qr code{display:inline-block;margin-top:8px;background:#f4efff;padding:6px 10px;border-radius:10px;font-weight:700;color:#4b1fb0}'+
'#sxllS .note{font-size:12.5px;color:#6b5f86;text-align:center;line-height:1.45;margin:4px 0 0}#sxllS .ok{background:#e9fff1;color:#0a6e33;border-radius:16px;padding:12px 14px;font-size:13.5px;font-weight:700;display:flex;gap:9px;align-items:center}#sxllS .ok svg{width:20px;height:20px;flex:none}'+
'#sxllS .tp{display:grid;gap:8px}#sxllS .tp>div{background:#f4efff;border-radius:16px;padding:12px 14px;display:flex;gap:11px;align-items:center}#sxllS .tp i{font:400 18px Anton,Impact,sans-serif;font-style:normal;color:#743ae8;width:26px;text-align:center}#sxllS .tp b{font-size:14px;display:block}#sxllS .tp small{font-size:12px;color:#6b5f86}'+
'#sxllS .hm{font-size:11.5px;color:#8a7fa3;text-align:center;margin:18px 0 0}';
function card(){
 var host=document.querySelector('#home .hero')||document.querySelector('header.hero');if(!host||!D)return;
 var old=document.getElementById('sxll');if(old)old.remove();
 var L=next(),s=L[0],r=reg(),h;
 if(s){var d=ist(s),st=state(s),rg=r[s.id],price=+s.price?'₹'+(+s.price).toLocaleString('en-IN'):'FREE';
  var btn=st==='live'&&rg?'<span class="go live">'+ic('cam')+'JOIN NOW</span>':rg?'<span class="go ok">'+ic('check')+'REGISTERED</span>':'<span class="go">DETAILS &amp; REGISTER '+ic('arrow')+'</span>';
  h='<div class="r"><div class="l"><span class="tg"><i></i>SANX LIVE LAB · '+(st==='live'?'ABHI LIVE':'LIVE TRAINING')+'</span><h3>'+esc(s.t)+'</h3><div class="by">AI masterclass · Sirf SANX clients ke liye</div>'+
   '<div class="ch"><span>'+ic('cal')+d.d+' '+d.m.toUpperCase()+'</span><span>'+ic('clock')+t12(s.time)+'</span><span>'+ic('cam')+'ZOOM</span><span class="pr">'+price+'</span></div></div>'+
   '<div class="ph"><div class="c"><img src="'+base+'sanx.webp" alt="Sanx"></div><b>SANX</b><small>AI MENTOR</small></div></div>'+
   '<div class="ft"><span class="cd" data-cd>'+left(s)+'</span>'+btn+'</div>';
 }else{
  var tp=(D.topics||[]).slice(0,3).map(function(t){return '<span>'+ic('spark')+esc(t.short||t.t)+'</span>'}).join('');
  h='<div class="r"><div class="l"><span class="tg"><i></i>SANX LIVE LAB · JALDI AA RAHA HAI</span><h3>AI masterclass, Sanx ke saath</h3><div class="by">2 ghante ki live Zoom training · Sirf SANX clients ke liye</div><div class="ch">'+tp+'</div></div>'+
   '<div class="ph"><div class="c"><img src="'+base+'sanx.webp" alt="Sanx"></div><b>SANX</b><small>AI MENTOR</small></div></div>'+
   '<div class="ft"><span class="cd">'+(D.topics||[]).length+' TOPICS TAIYAAR</span><span class="go">TOPICS DEKHO '+ic('arrow')+'</span></div>';
 }
 var el=document.createElement('div');el.id='sxll';el.setAttribute('role','button');el.setAttribute('aria-label','SANX Live Lab');el.innerHTML=h;
 el.onclick=function(){sheet(s)};host.insertAdjacentElement('afterend',el);
}
function close(){var S=document.getElementById('sxllS');if(!S)return;S.classList.remove('on');setTimeout(function(){S.remove();document.body.style.overflow=''},260)}
function open(html){close();var S=document.createElement('div');S.id='sxllS';S.innerHTML='<div class="sh">'+html+'</div>';document.body.appendChild(S);document.body.style.overflow='hidden';requestAnimationFrame(function(){S.classList.add('on')});S.onclick=function(e){if(e.target===S||e.target.closest('[data-x]'))close()};return S}
function head(title){return '<div class="hd"><button class="x" data-x aria-label="Band karo">'+ic('x')+'</button><div class="who"><div class="c"><img src="'+base+'sanx.webp" alt="Sanx"></div><div><b>SANX</b><small>India\'s AIpreneur Mentor<br>Founder &amp; CEO, SANX Graphikians</small></div></div><h2>'+esc(title)+'</h2></div>'}
var FOOT='<p class="hm">Sanx is human and can make mistakes.</p>';
function sheet(s){
 if(!s){
  var tp=(D.topics||[]).map(function(t,i){return '<div><i>'+(i+1)+'</i><div><b>'+esc(t.t)+'</b><small>'+esc(t.g||'')+'</small></div></div>'}).join('');
  var S=open(head('SANX Live Lab')+'<div class="bd"><div class="ok" style="background:#f4efff;color:#4b1fb0">'+ic('spark')+'2 ghante ki live Zoom masterclass — ChatGPT, Gemini aur Claude ko business mein pro level par chalana. Pehla session announce hote hi yahan dikhega.</div><h4>AANE WALE TOPICS</h4><div class="tp">'+tp+'</div>'+FOOT+'</div><div class="cta"><button class="btn g" data-int>'+WAI+'Mujhe pehle batana</button></div>');
  S.querySelector('[data-int]').onclick=function(){wa('Hi Sanx 👋\n\n'+(who()?'Main '+who()+' hoon. ':'')+'*SANX Live Lab* ka pehla session announce ho to mujhe zaroor batana. 🙏')};
  return;
 }
 var d=ist(s),st=state(s),r=reg(),rg=r[s.id],paid=+s.price>0,price=paid?'₹'+(+s.price).toLocaleString('en-IN'):'FREE';
 var gr='<div class="gr"><div>'+ic('cal')+'<span><small>TAREEKH</small><b>'+d.d+' '+d.m+' '+d.y+', '+d.w+'</b></span></div><div>'+ic('clock')+'<span><small>SAMAY</small><b>'+t12(s.time)+' · '+dur(s.mins)+'</b></span></div><div>'+ic('cam')+'<span><small>KAHAN</small><b>Zoom par, live</b></span></div><div>'+ic(paid?'lock':'gift')+'<span><small>FEES</small><b>'+price+(s.seats?' · '+s.seats+' seats':'')+'</b></span></div></div>';
 var k=(s.k||[]).map(function(x,i){return '<li><i>'+(i+1)+'</i><span>'+esc(x)+'</span></li>'}).join('');
 var b=(s.b||[]).map(function(x){return '<li class="b"><i>'+ic('check')+'</i><span>'+esc(x)+'</span></li>'}).join('');
 var body=head(s.t)+'<div class="bd">'+gr+(k?'<h4>SESSION MEIN KYA SEEKHENGE</h4><ul>'+k+'</ul>':'')+(b?'<h4>AAPKO KYA MILEGA</h4><ul>'+b+'</ul>':'')+(s.w?'<h4>WOW MOMENT</h4><div class="wow">'+ic('spark')+'<div><b>LIVE DEMO</b><p>'+esc(s.w)+'</p></div></div>':'')+'<div data-step></div>'+FOOT+'</div><div class="cta" data-cta></div>';
 var S=open(body),cta=S.querySelector('[data-cta]'),step=S.querySelector('[data-step]');
 var when=d.d+' '+d.m+' '+d.y+', '+t12(s.time);
 var me=who()?'Main '+who()+' hoon. ':'';
 function done(){
  step.innerHTML='<h4>AAPKI SEAT</h4><div class="ok">'+ic('check')+(paid&&rg==='paid'?'Payment ki khabar Sanx ko bhej di. Confirm hote hi seat pakki.':'Aap registered hain. Session ke din yahin "JOIN NOW" button aa jayega.')+'</div>';
  if(state(s)==='live'&&s.zoom){cta.innerHTML='<button class="btn r" data-join>'+ic('cam')+'JOIN NOW — ZOOM</button>';cta.querySelector('[data-join]').onclick=function(){window.open(s.zoom,'_blank')}}
  else cta.innerHTML='<button class="btn l" data-x>Theek hai</button>';
  card();
 }
 function free(){
  cta.innerHTML='<button class="btn g" data-reg>'+WAI+'Ek tap mein register karo</button><p class="note">WhatsApp khulega — message pehle se likha hai, bas bhej dijiye.</p>';
  cta.querySelector('[data-reg]').onclick=function(){wa('Hi Sanx 👋\n\n'+me+'*SANX Live Lab* mein meri seat book kar dijiye:\n\n📚 *'+s.t+'*\n📅 '+when+'\n💻 Zoom\n\nThank you! 🙏');setReg(s.id,'free');rg='free';done()};
 }
 function pay(){
  var upi='upi://pay?pa='+encodeURIComponent(D.upi||'graphikians@okicici')+'&pn='+encodeURIComponent(D.payee||'Graphikians')+'&am='+(+s.price)+'&cu=INR&tn='+encodeURIComponent('SANX Live Lab '+s.id);
  step.innerHTML='<h4>PAYMENT</h4><div class="qr"><small>Kisi bhi UPI app se scan karo</small><div class="q" data-q></div><b>₹'+(+s.price).toLocaleString('en-IN')+'</b><small>'+esc(D.payee||'Graphikians')+'</small><code>'+esc(D.upi||'graphikians@okicici')+'</code></div>';
  cta.innerHTML='<a class="btn l" href="'+upi+'" style="text-decoration:none">UPI app se pay karo</a><button class="btn g" data-paid>'+WAI+'Pay kar diya — Sanx ko batao</button><p class="note">Payment ka screenshot WhatsApp par bhej dijiye. Sanx confirm karenge.</p>';
  qr(step.querySelector('[data-q]'),upi);
  step.scrollIntoView({behavior:'smooth',block:'start'});
  cta.querySelector('[data-paid]').onclick=function(){wa('Hi Sanx 👋\n\n'+me+'*SANX Live Lab* ke liye payment kar diya hai ✅\n\n📚 *'+s.t+'*\n📅 '+when+'\n💰 ₹'+(+s.price)+' (UPI)\n\nScreenshot bhej raha hoon, seat confirm kar dijiye. 🙏');setReg(s.id,'paid');rg='paid';done()};
 }
 if(rg)done();else if(paid){cta.innerHTML='<button class="btn" data-go>'+ic('lock')+'Seat book karo · ₹'+(+s.price).toLocaleString('en-IN')+'</button>';cta.querySelector('[data-go]').onclick=pay}else free();
}
function qr(el,txt){
 function draw(){try{var q=qrcode(0,'M');q.addData(txt);q.make();el.innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){el.innerHTML=''}}
 if(window.qrcode)return draw();var sc=document.createElement('script');sc.src=base+'qr.js';sc.onload=draw;document.head.appendChild(sc);
}
function tick(){var s=next()[0],c=document.querySelector('#sxll [data-cd]');if(!s||!c)return;var was=c.textContent;c.textContent=left(s);if(state(s)==='live'&&was.indexOf('LIVE')<0)card()}
function start(){
 if(document.getElementById('sxllCss'))return;var st=document.createElement('style');st.id='sxllCss';st.textContent=CSS;document.head.appendChild(st);
 fetch(base+'live.json?t='+Math.floor(Date.now()/6e5),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(!j||j.on===false||(j.hide||[]).indexOf(app)>=0)return;D=j;card();setInterval(tick,30000)}).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
