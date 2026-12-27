#!/usr/bin/env python3
"""Power 10 exclusive look ("Aaj ka Mission") patcher. Usage: p10x.py <power10.html> <accent> <ring> <hl> [heroDark]"""
import sys, re
p, ACC, RING, HL = sys.argv[1:5]
HD = sys.argv[5] if len(sys.argv) > 5 else 'var(--cd)'
s = open(p, encoding='utf-8').read()
if 'P10X' in s:
    print('already', p); sys.exit(0)

CSS = r"""
/* P10X — exclusive Power 10 look (Aaj ka Mission) */
.who[hidden]{display:none!important}.hero h1 em{font-family:Anton,Impact,sans-serif!important;font-style:normal!important}
:root{--a:%ACC%;--a2:color-mix(in srgb,var(--a) 78%%,#fff);--rg:%RING%;--hl:%HL%;--hd:%HD%;--bg:#f6f7fb;--line:color-mix(in srgb,var(--c) 10%%,#e9ebf2)}
body{background:var(--bg);padding-bottom:calc(110px + env(safe-area-inset-bottom))}
.hero{border-radius:28px;padding:20px 20px 18px;background:radial-gradient(120%% 90%% at 100%% 0,color-mix(in srgb,var(--c) 70%%,#fff) 0,transparent 55%%),linear-gradient(150deg,var(--hd) 0%%,color-mix(in srgb,var(--hd) 50%%,var(--c)) 55%%,var(--c) 100%%);box-shadow:0 24px 44px -24px var(--hd)}
.hero::before{display:none}
.hero::after{right:-18px;bottom:-56px;font-size:200px;color:#ffffff10;letter-spacing:4px}
.brand{font:700 10.5px Barlow;letter-spacing:.18em;opacity:.85;text-transform:uppercase}
.brand i{width:7px;height:7px;background:var(--rg);box-shadow:0 0 0 4px color-mix(in srgb,var(--rg) 25%%,transparent)}
.xrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;position:relative;z-index:1}
.hero h1{font-size:46px;line-height:.95;margin:0;letter-spacing:1.5px}
.hero h1 em{color:var(--hd);padding:2px 9px 0}
.hero p{font:600 13px/1.4 Barlow;opacity:.9;margin-top:8px;max-width:220px}
.ring{position:relative;width:104px;height:104px;flex:none}
.ring svg{transform:rotate(-90deg);display:block}
.ring circle{transition:stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)}
.ring b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 30px/1 Anton;letter-spacing:1px}
.ring b small{font:700 9px Barlow;letter-spacing:.14em;opacity:.8;margin-top:4px}
.who{margin:16px 0 0;gap:4px;background:#ffffff18;border:1px solid #ffffff26;border-radius:14px;padding:4px;position:relative;z-index:1}
.who button{border:0;background:transparent;border-radius:10px;padding:9px 6px}
.who button small{font-weight:700;letter-spacing:.12em;opacity:.7;margin-left:2px}
.who button.on{background:#fff;color:var(--hd)}
.kp{margin-top:10px}
.kp div{background:#ffffff14;border:1px solid #ffffff22;border-radius:14px;padding:10px 12px;backdrop-filter:none}
.kp b{font-size:22px;letter-spacing:1px}
.kp span{font:700 9.5px Barlow;letter-spacing:.14em;opacity:.8}
.kp .fl b{color:var(--hl)}
.bell{border-radius:18px;border:0;box-shadow:inset 0 0 0 1px var(--line)}
.tabs{background:color-mix(in srgb,var(--bg) 92%%,transparent);border-bottom:0}
.seg{background:#fff;box-shadow:inset 0 0 0 1px var(--line)}
.seg button{font:700 12px Barlow;letter-spacing:.12em}
.seg button.on{background:var(--hd);color:#fff;box-shadow:none}
.head{margin:20px 2px 10px}
.head h2{font-size:22px;letter-spacing:1px}
.head span{font:700 10.5px Barlow;letter-spacing:.14em}
.chips{display:flex;gap:6px;overflow-x:auto;margin:0 -14px 12px;padding:0 14px 2px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chips button{flex:none;border:0;white-space:nowrap;font:700 11px Barlow;letter-spacing:.06em;padding:8px 12px;border-radius:99px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);color:var(--mut);text-transform:uppercase}
.chips button.on{background:var(--hd);color:#fff;box-shadow:none}
.list{gap:12px}
.k{border:0;border-radius:22px;box-shadow:0 1px 2px #0000000a,0 14px 30px -22px color-mix(in srgb,var(--hd) 60%%,transparent);padding:16px 16px 14px;display:grid;grid-template-columns:46px minmax(0,1fr);gap:0 12px;scroll-margin:90px}
.k::before{content:"";position:absolute;left:0;top:18px;bottom:18px;width:4px;border-radius:0 4px 4px 0;background:linear-gradient(var(--c),var(--hd))}
.k .num{font:400 34px/1 Anton;letter-spacing:1px;color:var(--hd);padding-top:2px}
.k .num small{display:block;font:700 9px Barlow;letter-spacing:.12em;color:var(--mut);margin-top:6px}
.tg{gap:6px;margin-bottom:6px}
.tg span{font:700 9.5px Barlow;letter-spacing:.1em;padding:4px 8px;border-radius:7px;background:color-mix(in srgb,var(--c) 9%%,#fff)}
.tg .nw{background:var(--a);color:#fff}
.tg .ar{background:#f1f2f6;color:var(--mut)}
.k .co{font-size:19px;line-height:1.12;letter-spacing:.8px}
.k .wh{font:600 12.5px Barlow;margin-top:5px}.k .wh b{color:var(--ink)}
.k .xm{grid-column:2;margin-top:10px}
.k .lo{padding:0;font-size:12.5px;margin-bottom:6px}
.k p{margin:0;padding:11px 13px;background:#f4f6fb;border-radius:14px;font:500 13.5px/1.55 Barlow;color:#30354f}
.k .op{grid-column:2;margin-top:10px;border:0;background:none;padding:6px 0;font:700 12px Barlow;color:var(--c);display:flex;align-items:center;gap:6px;justify-self:start}
.k .op svg{width:14px;height:14px}
.k .ac{grid-column:1/-1;grid-template-columns:1fr 1fr 1.2fr;padding:14px 0 0}
.b{border-radius:13px;min-height:44px;font:700 12.5px Barlow;letter-spacing:.04em}
.k .bp{background:var(--hd)}
.k .bs{box-shadow:none;border:1.5px solid var(--line);color:var(--hd)}
.k .bd{background:linear-gradient(135deg,var(--a2),var(--a));color:#fff;box-shadow:0 10px 18px -10px var(--a)}
.k.done{opacity:.6}.k.done::before{background:var(--ok)}.k.done .num{color:var(--ok)}
.k.done .bd{background:#e8f7ef;color:var(--ok);box-shadow:none}
.k.mini{padding:13px 16px;opacity:.65}.k.mini .num{font-size:26px}.k.mini .co{font-size:16px}
.k.hit{animation:hit .6s}
@keyframes hit{40%%{box-shadow:0 0 0 3px var(--a),0 14px 30px -22px var(--hd)}}
.dbar{display:flex;align-items:center;gap:10px;width:100%%;border:0;background:#eaf7f0;color:#137a45;border-radius:16px;padding:12px 14px;font:700 13px Barlow;margin:12px 0}
.dbar b{margin-left:auto;font:400 18px Anton;letter-spacing:1px}
.dbar svg{width:16px;height:16px;transition:.25s}.dbar.open svg{transform:rotate(180deg)}
.dock{position:fixed;left:50%%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translate(-50%%,140%%);width:min(732px,calc(100%% - 28px));display:flex;align-items:center;gap:12px;background:#0B0C2Aee;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;border:0;border-radius:20px;padding:10px 10px 10px 16px;box-shadow:0 20px 40px -18px #000;z-index:9;text-align:left;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.dock.on{transform:translate(-50%%,0)}
.dock>span:first-child{min-width:0;flex:1}
.dock small{display:block;font:700 9.5px Barlow;letter-spacing:.14em;opacity:.6}
.dock b{display:block;font:400 16px Anton;letter-spacing:.8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dock i{flex:none;background:var(--a);border-radius:14px;width:46px;height:46px;display:grid;place-items:center}
.dock i svg{width:20px;height:20px}
.t{bottom:calc(92px + env(safe-area-inset-bottom))}
body.allok .hero,body.allok .bell{display:none}
.win{position:relative;overflow:hidden;margin-top:calc(14px + env(safe-area-inset-top));border-radius:28px;padding:26px 22px 22px;color:#fff;text-align:center;background:radial-gradient(100%% 80%% at 50%% 0,color-mix(in srgb,var(--c) 70%%,#fff),transparent 60%%),linear-gradient(160deg,var(--hd),color-mix(in srgb,var(--hd) 50%%,var(--c)) 60%%,var(--c));box-shadow:0 24px 44px -24px var(--hd);animation:up .5s both}
.win>div{position:relative}
.win .big{font:400 58px/.95 Anton;letter-spacing:2px;margin:12px 0 8px}
.win .big span{color:var(--hl)}
.win .sub{font:600 14px/1.45 Barlow;opacity:.9;max-width:360px;margin:0 auto}
.win .ring{margin:18px auto 0}
.conf{position:absolute;inset:0;pointer-events:none}.conf i{position:absolute;width:8px;height:14px;border-radius:2px;animation:fl 3.5s ease-in-out infinite alternate}
@keyframes fl{to{translate:0 10px}}
.badge{display:inline-flex;align-items:center;gap:8px;background:#ffffff1c;border:1px solid #ffffff30;padding:7px 12px;border-radius:99px;font:700 11px Barlow;letter-spacing:.12em}
.wst{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:18px 0 16px}
.wst div{background:#ffffff14;border-radius:14px;padding:10px}.wst b{display:block;font:400 26px Anton;letter-spacing:1px}.wst small{font:700 9px Barlow;letter-spacing:.14em;opacity:.8}
.wbt{display:flex;gap:8px}.wbt button{flex:1;min-height:48px;border:0;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;font:700 13px Barlow;letter-spacing:.04em}
.wbt svg{width:18px;height:18px}
.wa{background:#1fa855;color:#fff}.wl{background:#fff;color:var(--hd)}
.kal{margin-top:12px;background:#ffffff14;border-radius:14px;padding:12px 14px;font:600 13px/1.45 Barlow;text-align:left}
.kal b{display:block;font:700 10px Barlow;letter-spacing:.14em;opacity:.7;margin-bottom:4px}
""".replace('%ACC%', ACC).replace('%RING%', RING).replace('%HL%', HL).replace('%HD%', HD).replace('%%', '%')
s = s.replace('</style>\n</head>', CSS + '</style>\n</head>', 1)
assert 'P10X' in s

HERO = '''<header class="hero">
  <div class="brand"><i></i>SANX POWER 10 · <span id="dTop">ROZ KE 10 SPECIFIC ASKS</span></div>
  <div class="xrow"><div><h1 class="an">POWER<em>10</em></h1><p id="hSub">Aaj ke 10 naye Specific Asks — copy karo, LVB app mein daalo, aur sahi logon se connect ho jao.</p></div><div class="ring" id="ring"></div></div>
  <div class="who" id="who" hidden></div>
  <div class="kp"><div><b id="kDay">–</b><span>DAY</span></div><div class="fl"><b>🔥 <span id="kStreak">0</span></b><span>STREAK</span></div><div><b id="kAll">0</b><span>SAB ASKS</span></div></div><b id="kDone" hidden></b>
 </header>'''
s, n = re.subn(r'<header class="hero">.*?</header>', HERO, s, count=1, flags=re.S); assert n == 1
s = s.replace(' <main id="main"></main>', ' <div id="winx"></div>\n <main id="main"></main>', 1)
s = s.replace('<div class="t" id="t"></div>', '<button class="dock" id="dock" aria-label="Agla ask"><span><small id="dkN">AGLA ASK</small><b id="dkT"></b></span><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>\n<div class="t" id="t"></div>', 1)

JS = r'''
const XI={down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'};
const xNet=()=>typeof NET!=='undefined'?NET:'LVB';
const xMe=()=>(typeof ME!=='undefined'&&ME)||D.member||{};
const pad=n=>String(n).padStart(2,'0');
let xOpen=-1,xCat='',xShowDone=false;
function ringH(d,t){const R=44,C=2*Math.PI*R,f=t?d/t:0;return `<svg width="104" height="104" viewBox="0 0 104 104"><circle cx="52" cy="52" r="${R}" stroke="#ffffff22" stroke-width="9" fill="none"/><circle cx="52" cy="52" r="${R}" stroke="var(--rg)" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}"/></svg><b>${d}/${t}<small>AAJ DONE</small></b>`}
function streak(){const hist=LS.g('hist',{});let st=0;const d=new Date();if(!hist[ymd(d)])d.setDate(d.getDate()-1);while(hist[ymd(d)]){st++;d.setDate(d.getDate()-1)}return st}
function counts(){
 const t=slice(today),u=unlocked(),td=t.filter(x=>done.has(x.i)).length;
 $('#nT').textContent=t.length;$('#nA').textContent=u.length;$('#nD').textContent=u.filter(x=>done.has(x.i)).length;
 $('#kDone').textContent=`${td}/${t.length}`;$('#kAll').textContent=u.length;$('#kStreak').textContent=streak();
 const r=$('#ring');const old=r.querySelector('circle+circle');if(old){const R=44,C=2*Math.PI*R;old.setAttribute('stroke-dashoffset',C*(1-(t.length?td/t.length:0)));r.querySelector('b').innerHTML=`${td}/${t.length}<small>AAJ DONE</small>`}else r.innerHTML=ringH(td,t.length);
}
function card(x,k,mini){
 const isNew=x.day===today&&D.newDay,dn=done.has(x.i),op=x.i===xOpen;
 const tags=`${isNew&&!dn?'<span class="nw">NEW</span>':''}<span>${e(String(x.c).replace(/\s*\(.*?\)/,'').toUpperCase())}</span>${x.ar?`<span class="ar">📍 ${e(String(x.ar).toUpperCase())}</span>`:''}`;
 const head=`<div class="num">${pad(x.i%D.per+1)}<small>${dn?'DONE':'/'+pad(D.per)}</small></div><div><div class="tg">${mini?'':tags}</div><div class="co an">${e(x.co)}</div><div class="wh">${x.p?e(x.p)+' · '+e(x.d):'Milna hai: <b>'+e(x.d)+'</b>'}</div></div>`;
 if(mini)return `<article class="k done mini" data-i="${x.i}" style="animation-delay:${Math.min(k,8)*40}ms">${head}</article>`;
 return `<article class="k ${dn?'done':''}" id="k${x.i}" style="animation-delay:${Math.min(k,8)*45}ms" data-i="${x.i}">${head}
 ${op?`<div class="xm"><div class="lo">${ICO.pin}<span>${e(x.l)}</span></div><p>${e(x.t)}</p></div>`:`<button class="op" data-x="o">${XI.eye}Message dekho</button>`}
 <div class="ac"><button class="b bp" data-a="c">${ICO.copy}COPY</button><button class="b bs" data-a="p">${ICO.post}POST</button><button class="b bd" data-a="d">${ICO.ok}${dn?'HO GAYA ✓':'HO GAYA'}</button></div></article>`;
}
function winH(t){
 const st=streak(),me=xMe(),fn=String(me.name||'').split(' ')[0],tot=unlocked().filter(x=>done.has(x.i)).length;
 const cols=['var(--rg)','var(--hl)','#fff','color-mix(in srgb,var(--c) 60%,#fff)','#ffffffaa'];let cf='';
 for(let k=0;k<34;k++){const l=k%2?(2+(k*7)%12):(86+(k*5)%12);cf+=`<i style="left:${l}%;top:${(k*53)%62}%;background:${cols[k%5]};transform:rotate(${k*41}deg);opacity:${.5+((k*7)%5)/10};animation-delay:${-(k%7)*.5}s"></i>`}
 const nx=today+1<D.days&&D.items.length>(today+1)*D.per?slice(today+1):[];const nc=[...new Set(nx.map(x=>String(x.c).replace(/\s*\(.*?\)/,'')))];
 return `<section class="win"><div class="conf">${cf}</div><div>${st>1?`<span class="badge">🔥 ${st} DIN KI STREAK</span>`:'<span class="badge">✓ DAY '+(today+1)+' DONE</span>'}<div class="big an">AAJ KA<br>MISSION <span>COMPLETE</span></div><div class="sub">${fn?e(fn)+' ji, aaj':'Aaj'} ke ${t.length} Specific Asks ${xNet()} mein daal diye. Kal subah naye ${D.per} milenge.</div><div class="ring">${ringH(t.length,t.length)}</div>
 <div class="wst"><div><b>${t.length}</b><small>AAJ</small></div><div><b>${tot}</b><small>KUL DONE</small></div><div><b>${st}</b><small>STREAK</small></div></div>
 <div class="wbt"><button class="wa" data-x="w">${XI.wa}STATUS PAR SHARE</button><button class="wl" data-x="k">KAL KA PREVIEW</button></div>
 <div class="kal" id="kal" hidden><b>KAL KE ASKS</b>${nc.length?`${nx.length} naye asks · ${e(nc.slice(0,4).join(', '))}${nc.length>4?' +'+(nc.length-4):''}`:'Naye asks jald judenge — notification ON rakho.'}</div></div></section>`;
}
function dock(t){const d=$('#dock'),nx=tab==='today'?t.find(x=>!done.has(x.i)&&x.i!==xOpen&&(!xCat||x.c===xCat))||null:null;d.classList.toggle('on',!!nx);if(nx){d.dataset.i=nx.i;$('#dkN').textContent=`AGLA ASK · ${pad(nx.i%D.per+1)}/${pad(D.per)}`;$('#dkT').textContent=nx.co}}
function render(){
 counts();
 [...$('#tabs').children].forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 $('#flt').hidden=tab==='today';
 let h='';const t=slice(today);const left=t.filter(x=>!done.has(x.i));const all=!left.length&&t.length;
 document.body.classList.toggle('allok',tab==='today'&&!!all);$('#winx').innerHTML=tab==='today'&&all?winH(t):'';
 if(tab==='today'){
  if(all){h=`<div class="head"><h2 class="an">HO GAYE · ${t.length}</h2><span>DAY ${today+1}</span></div><div class="list">${t.map((x,k)=>card(x,k,1)).join('')}</div>`}
  else{
   if(xOpen<0||done.has(xOpen)||!t.some(x=>x.i===xOpen))xOpen=(left.find(x=>!xCat||x.c===xCat)||left[0]).i;
   const cats=[...new Set(t.map(x=>x.c))];if(xCat&&!cats.includes(xCat))xCat='';
   const pend=left.filter(x=>!xCat||x.c===xCat),dn=t.filter(x=>done.has(x.i));
   h=`<div class="head"><h2 class="an">AAJ KA MISSION</h2><span>${left.length} BAAKI</span></div>`;
   if(cats.length>1)h+=`<div class="chips"><button data-x="f" data-c="" class="${xCat?'':'on'}">SAB · ${left.length}</button>${cats.map(c=>`<button data-x="f" data-c="${e(c)}" class="${xCat===c?'on':''}">${e(String(c).replace(/\s*\(.*?\)/,''))}</button>`).join('')}</div>`;
   h+=`<div class="list">${pend.length?pend.map((x,k)=>card(x,k)).join(''):'<div class="empty" style="padding:22px 10px">Is category ke saare asks ho gaye ✓</div>'}</div>`;
   if(dn.length)h+=`<button class="dbar ${xShowDone?'open':''}" data-x="s">✓ Ho gaye <b>${dn.length}</b>${XI.down}</button>${xShowDone?`<div class="list">${dn.map((x,k)=>card(x,k)).join('')}</div>`:''}`;
  }
  if(today>=D.days-1)h+=`<div class="empty" style="padding:24px 10px">Yeh is set ka aakhri din hai — naye asks jald judenge.</div>`;
 }else{
  const q=$('#q').value.trim().toLowerCase(),fc=$('#fc').value;
  let L=unlocked().filter(x=>(tab==='all'||done.has(x.i))&&(!fc||x.c===fc)&&(!q||(x.co+' '+x.p+' '+x.l+' '+(x.ar||'')+' '+x.c).toLowerCase().includes(q)));
  L.reverse();
  if(!L.length)h=`<div class="empty"><div class="an">${tab==='done'?'ABHI KOI DONE NAHI':'KUCH NAHI MILA'}</div>${tab==='done'?'Ask ko '+xNet()+' app mein daalne ke baad "HO GAYA" dabao.':'Search ya category badal kar dekho.'}</div>`;
  else{let lastD=-1,k=0;h='<div class="list">';for(const x of L.slice(0,limit)){if(x.day!==lastD){lastD=x.day;const dd=pd(D.start);dd.setDate(dd.getDate()+x.day);h+=`</div><div class="day">DAY ${x.day+1} <small>${fmt(dd)}</small></div><div class="list">`}h+=card(x,k++)}h+='</div>';
   if(L.length>limit)h+=`<button class="b bs more" id="more">AUR DIKHAO (${L.length-limit})</button>`}
 }
 $('#main').innerHTML=h;dock(t);
}
function goK(i){xOpen=i;render();const el=document.getElementById('k'+i);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('hit')}}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-x]');if(!b)return;const a=b.dataset.x;
 if(a==='o'){xOpen=+b.closest('.k').dataset.i;if(tab==='today'){render();const el=document.getElementById('k'+xOpen);if(el)el.classList.add('hit')}else{const x=Object.assign({i:xOpen},D.items[xOpen]);const k=b.closest('.k');k.outerHTML=card(Object.assign(x,{day:Math.floor(xOpen/D.per)}),0)}}
 if(a==='f'){xCat=b.dataset.c;xOpen=-1;render()}
 if(a==='s'){xShowDone=!xShowDone;render()}
 if(a==='k'){$('#kal').hidden=!$('#kal').hidden}
 if(a==='w'){const t=slice(today),st=streak(),msg=`✅ Aaj ka Power 10 mission complete!\n${t.length} Specific Asks ${xNet()} mein daal diye${st>1?` · 🔥 ${st} din ki streak`:''}.\nKya aap inmein se kisi ko jaante ho? Connect karwaiye 🙏`;
  try{if(navigator.share){await navigator.share({text:msg});return}}catch(err){if(err&&err.name==='AbortError')return}
  location.href='https://wa.me/?text='+encodeURIComponent(msg)}
});
$('#dock').addEventListener('click',()=>{const i=+$('#dock').dataset.i;if(!isNaN(i))goK(i)});
'''
s, n = re.subn(r'\nfunction counts\(\)\{.*?\n\}\nfunction card\(x,k\)\{.*?\n\}\nfunction render\(\)\{.*?\n \$\(\'#main\'\)\.innerHTML=h;\n\}\n', lambda m: JS, s, count=1, flags=re.S)
assert n == 1, 'render block'
# DONE toggle: keep next card open after HO GAYA
s = s.replace("if(b.dataset.a==='d'){mark(i,!done.has(i));render()}", "if(b.dataset.a==='d'){const was=done.has(i);mark(i,!was);if(!was&&tab==='today'){xOpen=-1;render();if(navigator.vibrate)navigator.vibrate(15);const nx=slice(today).find(y=>!done.has(y.i)&&(!xCat||y.c===xCat));if(nx){const el=document.getElementById('k'+nx.i);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('hit')}}else scrollTo({top:0,behavior:'smooth'})}else render()}", 1)
assert "const was=done.has(i)" in s
s = s.replace("toast('🔥 Aaj ke saare 10 DONE! Shabaash')", "toast('🔥 Mission complete! Shabaash')")
open(p, 'w', encoding='utf-8').write(s)
print('ok', p)
