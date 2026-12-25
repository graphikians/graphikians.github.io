/* SANX Post Studio — the client makes a promotional post in 4 steps:
   pick what to promote → pick style → copy a short one-time prompt for ChatGPT → upload the image,
   and the studio adds the real logo (left / center / right) and a brand footer, then Save / Share.
   The full master prompts never reach the client: only a short prompt for the chosen style is built here. */
(function(){
'use strict';
var app=(location.pathname.split('/').filter(Boolean)[0])||'';
var ROOT=location.pathname.slice(0,location.pathname.indexOf('/'+app+'/'))+'/';
var $=function(s){return document.querySelector(s)};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var ls={get:function(k){try{return JSON.parse(localStorage.getItem('sanx-post-'+app+'-'+k))}catch(e){return null}},set:function(k,v){try{localStorage.setItem('sanx-post-'+app+'-'+k,JSON.stringify(v))}catch(e){}}};
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

/* ---------------- style library (short) ---------------- */
var CD=[
 {k:'A',n:'Creative Director',s:'Signature, confident look',d:'elite creative-director craft — confident, signature, never template-like',o:["Creative Director's Vision","Art Director's Selection","Global Campaign Direction","Editorial Master Direction","Signature Design Language","Elite Art Direction"]},
 {k:'B',n:'Design Philosophy',s:'Ek saaf design idea',d:'one design principle that is visibly, structurally true in the finished image',o:['Less But Better','One Hero One Message','Silence Creates Impact','Simplicity Creates Luxury','Every Element Must Earn Its Place','Emotion Before Information']},
 {k:'C',n:'Visual Intelligence',s:'Nazar seedha offer par',d:'engineered eye-flow: a clear entry point, a guided journey through headline and points, a clear exit at the call-to-action',o:['Eye Flow Engineering','Psychological Composition','Premium White Space Logic','Precision Hierarchy','Focus Architecture','Story Flow Design']},
 {k:'D',n:'Luxury Brand Language',s:'World luxury brand jaisa',d:'the genuine visual language of a world luxury brand (materials, restraint, precision) applied to this business',o:['Apple-Level Minimalism','Hermès Luxury Language','Rolex Precision Design','Cartier Elegance','Dior Editorial Luxury','Aman Luxury Experience']},
 {k:'E',n:'Award-Winning Design',s:'Award level craft',d:'the craft level of a major design award: bold idea, flawless execution',o:['Cannes Lions Standard','D&AD Black Pencil Quality','Red Dot Design Standard','Communication Arts Style','Iconic Design Quality','Premium Campaign Standard']},
 {k:'F',n:'Emotional Intelligence',s:'Dil ko chhoo jaye',d:'a design that creates a genuine, lasting feeling — not decoration, a real emotional pull',o:['Design That Feels Alive','Deep Human Connection','Quiet Confidence','Aspirational Emotion','Hope Through Design','Design That Moves People']}];
var HM=[
 {k:'A',n:'Real Model Photo',s:'Asli insaan, natural smile',d:'photo-realistic real Indian person, authentic expression (genuine smile, natural eyes and body language), never stiff stock-photo posing',o:['Confident Professional Portrait','Lifestyle Editorial Photography','Candid Customer Moment','Real Customer in Action','Golden-Hour Lifestyle Photography','Real-World Product-in-Use Photo']},
 {k:'B',n:'Business in Action',s:'Kaam karte hue photo',d:'founder, team or customer photographed inside the real business moment',o:['Business in Action','Founder at Work','Product-in-Use Lifestyle','Customer Success Story','Authentic Workplace Photo','Brand Experience Photography']},
 {k:'C',n:'Concept + Human',s:'Insaan + ek sharp idea',d:'the person is a symbol or metaphor for the benefit — one sharp visual idea',o:['Human Visual Metaphor','Mindset Visualization','Dream vs Reality','Human Transformation Story','Success Symbolism','Human & Light Story']},
 {k:'D',n:'Hero Portrait',s:'Ek hero, bada aur bold',d:'one person as the undisputed visual hero, monumental and confident',o:['Hero Before Everything','Iconic Human Presence','Hero of Success','Hero in Motion','Hero with Authority','Hero Editorial Portrait']},
 {k:'E',n:'Indian Heritage',s:'Modern Indian andaaz',d:'authentic, contemporary Indian cultural portraiture tied to the offer',o:['Contemporary Indian Editorial','Modern Tradition Portrait','Heritage Lifestyle Photography','Cultural Identity Portrait','Modern Indian Identity','Luxury Indian Editorial']},
 {k:'F',n:'Luxury Campaign',s:'Magazine campaign look',d:'Vogue / Harper’s Bazaar level campaign photography',o:['Luxury Brand Campaign','Luxury Lifestyle Campaign','Premium Advertisement Scene','Executive Luxury Portrait','Luxury Magazine Cover','Global Brand Campaign']},
 {k:'G',n:'Human + Business Fusion',s:'Insaan + brand ek saath',d:'person, business identity and one sharp concept fused into a single powerful image',o:['Brand Through the Human','Business Through the Hero','Conceptual Brand Portrait','Visionary Entrepreneur Portrait','Human × Brand DNA','Innovation Through the Human']},
 {k:'H',n:'Emotional Story',s:'Asli jazbaat ki kahani',d:'a genuine human emotion or relationship is the core story',o:['Genuine Human Emotion','Family Connection Moment','Joyful Achievement','Trust in Action','Dreams Becoming Reality','Everyday Hero Moment']}];
var LANG={en:'English',hg:'Hinglish (Hindi in Latin script)',hi:'Hindi (Devanagari)',gu:'Gujarati (Gujarati script)'};
var ALIGN={left:{n:'Left',rule:'LEFT ALIGNMENT — every element anchored to the left part of the canvas, the right side left open as calm breathing space. Reserved logo space: TOP-LEFT.'},center:{n:'Center',rule:'CENTER ALIGNMENT — everything built on one central vertical axis, symmetric and balanced. Reserved logo space: TOP-CENTER.'},right:{n:'Right',rule:'RIGHT ALIGNMENT — every element anchored to the right part of the canvas, the left side left open as calm breathing space. Reserved logo space: TOP-RIGHT.'}};

function buildPrompt(C,S){
 var lib=S.mode==='hm'?HM:CD,cat=lib.filter(function(x){return x.k===S.cat})[0]||lib[0],dir=cat.o[S.dir%cat.o.length],o=S.offer,L=LANG[S.lang]||LANG.en,al=ALIGN[S.align]||ALIGN.center;
 var human=S.mode==='hm';
 return [
 'Create ONE premium Instagram promotional post image. Portrait 4:5 (2000×2500 px). Generate it directly — do not ask questions.',
 '',
 'BUSINESS: '+C.type+'. Brand colours: '+C.A+' and '+C.B+' (use only these two plus white/black).',
 'PROMOTE: '+o.t+'.',
 'HEADLINE (exact meaning, in '+L+'): "'+o.h+'"',
 '3 KEY POINTS (exactly these, in '+L+'): 1) '+o.k[0]+'  2) '+o.k[1]+'  3) '+o.k[2],
 'CTA: one short, confident action line in '+L+' that fits the offer (e.g. book a free consultation / call today).',
 '',
 'STYLE: '+(human?'Human model photography':'Concept visual (no people needed)')+' — '+cat.n+': "'+dir+'". Apply this as the craft standard: '+cat.d+'. First build one strong, concrete hero visual straight from what is being promoted, then execute it at this standard. A viewer must understand the business and offer from the image alone.'+(human?' The person looks Indian and fits the business; real, natural expression.':''),
 '',
 'LAYOUT: '+al.rule,
 'ELEMENTS (only these): reserved logo space (empty) · one dominant hero (50–70% of visual weight) · big bold heavy headline (the most dominant text, ~15% of canvas height) · 3 key points, each with its own small premium matte/frosted 3D icon, evenly spaced in one clean row or stack · the CTA.',
 'RESERVED LOGO SPACE: a quiet, completely empty area (about 26% of canvas width × 9% of height) in the position above — no text, no shape, no box, no border, background continues through it.',
 'RESERVED FOOTER: the bottom 16% of the canvas stays completely empty and calm — NO phone number, NO address, NO icons, NO text, NO line or band there. The footer is added later.',
 'NEVER write or draw the business name or any logo anywhere.',
 '',
 'QUALITY: luxury-brand advertisement, not a generic banner. Ultra-clean, 3–5 primary elements, generous negative space (feels ~70% calm, 30% designed). No clutter, no sparkles, no particles, no tiny decorations, no stock-template look. Even ~5% safe margin on every side — nothing touches the edges. No single-word orphan lines; text blocks well spaced and aligned. Spell every word perfectly in '+L+'.',
 'Before finishing, check: headline and 3 points exactly as given · logo space and footer strip empty · alignment followed · 4:5 portrait.'
 ].join('\n');
}

/* ---------------- canvas helpers ---------------- */
var W=1080,H=1350;
function loadImg(src){return new Promise(function(ok,no){var i=new Image();if(/^https?:/.test(src)&&src.indexOf(location.origin)!==0)i.crossOrigin='anonymous';i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function trimLogo(img){var c=document.createElement('canvas');c.width=img.naturalWidth||img.width;c.height=img.naturalHeight||img.height;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);var d=x.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height,x0=w,y0=h,x1=-1,y1=-1;
 for(var y=0;y<h;y++)for(var i=0;i<w;i++){var p=(y*w+i)*4;if(d[p+3]>16&&!(d[p]>246&&d[p+1]>246&&d[p+2]>246)){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)return c;var o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
function hexRGB(h){h=String(h||'#000').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(h.substr(i,2),16)||0})}
function lumOf(c){return (0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255}
function rgba(c,a){return 'rgba('+c.join(',')+','+a+')'}
function areaLum(ctx,x,y,w,h){x=Math.max(0,x|0);y=Math.max(0,y|0);w=Math.max(1,Math.min(W-x,w|0));h=Math.max(1,Math.min(H-y,h|0));var d=ctx.getImageData(x,y,w,h).data,s=0,n=0;for(var i=0;i<d.length;i+=16){s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];n++}return s/n/255}
function logoLum(img){var c=document.createElement('canvas');c.width=80;c.height=Math.max(1,Math.round(80*img.height/img.width));var x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);var d=x.getImageData(0,0,c.width,c.height).data,s=0,n=0;for(var i=0;i<d.length;i+=4)if(d[i+3]>140){s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];n++}return n?s/n/255:.5}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
var ICO={ph:'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',ad:'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z',wa:'M3 21l1.6-4.6A9 9 0 1 1 8 19.6L3 21z'};
function icon(ctx,k,cx,cy,r,bg,fg){ctx.save();ctx.fillStyle=bg;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.strokeStyle=fg;ctx.lineWidth=2.2;ctx.lineCap=ctx.lineJoin='round';var s=r*.5;ctx.translate(cx-s*1.05,cy-s*1.08);ctx.scale(s*2.1/24,s*2.1/24);ctx.stroke(new Path2D(ICO[k]));
 if(k==='ad'){ctx.beginPath();ctx.arc(12,10,3,0,7);ctx.stroke()}if(k==='wa'){ctx.lineWidth=1.9;ctx.stroke(new Path2D('M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1.2-1.6-2-1-1 1c-1.2-.5-2.1-1.4-2.6-2.6l1-1-1-2L9 8.5'))}ctx.restore()}
function fmtPh(p){p=String(p||'').replace(/\D/g,'').slice(-10);return p?'+91 '+p.slice(0,5)+' '+p.slice(5):''}

/* draw the uploaded image: contain-fit by default, empty edges filled by stretching the image's own edges (soft) */
function drawPhoto(ctx,img,size,yoff){
 var con=Math.min(W/img.width,H/img.height),sc=con*size/100,dw=img.width*sc,dh=img.height*sc,dx=(W-dw)/2,dy=(H-dh)/2+H*yoff/100;
 var gL=dx>0,gR=dx+dw<W,gT=dy>0,gB=dy+dh<H;
 if(!(gL||gR||gT||gB)){ctx.drawImage(img,dx,dy,dw,dh);return}
 var bg=document.createElement('canvas');bg.width=W;bg.height=H;var bx=bg.getContext('2d'),iw=img.width,ih=img.height,e=Math.max(2,Math.round(iw*.012)),f=Math.max(2,Math.round(ih*.012));
 var cx0=Math.max(0,dx),cx1=Math.min(W,dx+dw),cy0=Math.max(0,dy),cy1=Math.min(H,dy+dh),sx=function(v){return (v-dx)/sc},sy=function(v){return (v-dy)/sc};
 bx.drawImage(img,0,0,iw,ih,0,0,W,H);
 if(gL)bx.drawImage(img,0,Math.max(0,sy(cy0)),e,Math.max(1,sy(cy1)-sy(cy0)),0,cy0,dx+40,cy1-cy0);
 if(gR)bx.drawImage(img,iw-e,Math.max(0,sy(cy0)),e,Math.max(1,sy(cy1)-sy(cy0)),dx+dw-40,cy0,W-dx-dw+40,cy1-cy0);
 if(gT)bx.drawImage(img,Math.max(0,sx(cx0)),0,Math.max(1,sx(cx1)-sx(cx0)),f,cx0,0,cx1-cx0,dy+40);
 if(gB)bx.drawImage(img,Math.max(0,sx(cx0)),ih-f,Math.max(1,sx(cx1)-sx(cx0)),f,cx0,dy+dh-40,cx1-cx0,H-dy-dh+40);
 if(gT&&gL)bx.drawImage(img,0,0,e,f,0,0,dx+40,dy+40);if(gT&&gR)bx.drawImage(img,iw-e,0,e,f,dx+dw-40,0,W-dx-dw+40,dy+40);
 if(gB&&gL)bx.drawImage(img,0,ih-f,e,f,0,dy+dh-40,dx+40,H-dy-dh+40);if(gB&&gR)bx.drawImage(img,iw-e,ih-f,e,f,dx+dw-40,dy+dh-40,W-dx-dw+40,H-dy-dh+40);
 ctx.save();ctx.filter='blur(22px)';ctx.drawImage(bg,-30,-30,W+60,H+60);ctx.restore();
 var o=document.createElement('canvas');o.width=Math.ceil(dw);o.height=Math.ceil(dh);var ox=o.getContext('2d');ox.drawImage(img,0,0,dw,dh);ox.globalCompositeOperation='destination-in';
 var F=Math.min(70,Math.min(dw,dh)*.08),g1=ox.createLinearGradient(0,0,dw,0);g1.addColorStop(0,gL?'rgba(0,0,0,0)':'#000');g1.addColorStop(F/dw,'#000');g1.addColorStop(1-F/dw,'#000');g1.addColorStop(1,gR?'rgba(0,0,0,0)':'#000');ox.fillStyle=g1;ox.fillRect(0,0,dw,dh);
 var g2=ox.createLinearGradient(0,0,0,dh);g2.addColorStop(0,gT?'rgba(0,0,0,0)':'#000');g2.addColorStop(F/dh,'#000');g2.addColorStop(1-F/dh,'#000');g2.addColorStop(1,gB?'rgba(0,0,0,0)':'#000');ox.fillStyle=g2;ox.fillRect(0,0,dw,dh);
 ctx.drawImage(o,dx,dy)}

function drawLogo(ctx,L,pos,k,mode){if(!L)return;var bw=470*k,bh=170*k,s=Math.min(bw/L.width,bh/L.height),lw=L.width*s,lh=L.height*s,m=78,lx=pos==='left'?m:pos==='right'?W-m-lw:(W-lw)/2,ly=76;
 var badge=mode==='badge';if(mode==='auto')badge=Math.abs(areaLum(ctx,lx-20,ly-14,lw+40,lh+28)-logoLum(L))<.38;
 if(badge){var px=34*k,py=24*k;ctx.save();ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=30;ctx.shadowOffsetY=10;ctx.fillStyle='rgba(255,255,255,.96)';rr(ctx,lx-px,ly-py,lw+px*2,lh+py*2,28*k);ctx.fill();ctx.restore()}
 ctx.drawImage(L,lx,ly,lw,lh)}

/* footer: style band (Signature) | pill (Brand card) | line (Minimal line); content: ca (call+address) | wa (WhatsApp+address) | cw (call+WhatsApp) */
function drawFooter(ctx,C,st,content,k){
 var ph=fmtPh(C.phone),wa=fmtPh(C.wa||C.phone),ad=String(C.addr||'').trim();
 var items=content==='wa'?[['wa',wa,'WHATSAPP'],['ad',ad,'VISIT US']]:content==='cw'?[['ph',ph,'CALL'],['wa',wa,'WHATSAPP']]:[['ph',ph,'CALL'],['ad',ad,'VISIT US']];
 items=items.filter(function(x){return x[1]});if(!items.length)return;
 var LS=function(v){if('letterSpacing' in ctx)ctx.letterSpacing=v};LS('0px');
 var cols=[C.A,C.B].sort(function(a,b){return lumOf(hexRGB(a))-lumOf(hexRGB(b))}),base=hexRGB(cols[0]);if(lumOf(base)>.42)base=base.map(function(v){return Math.round(v*.32)});
 var deep=base.map(function(v){return Math.round(v*.55)}),accR=hexRGB(cols[1]),accOk=Math.abs(lumOf(accR)-lumOf(base))>.16&&lumOf(accR)>.18,acc=accOk?cols[1]:'#ffffff',accFg=lumOf(accOk?accR:[255,255,255])>.62?rgba(deep,1):'#fff';
 var F='"Plus Jakarta Sans",system-ui,sans-serif',line=st==='line',ir=(line?25:30)*k,gp=(line?14:20)*k,sp=(line?30:40)*k,L1=line?0:17*k,L2=line?0:10*k,maxW=W-110;
 var big=function(kind){return kind==='ad'?600:800},fz=function(kind){return (kind==='ad'?(line?25:27):(line?31:38))*k};
 var lab=function(t){LS('0px');ctx.font='800 '+(17*k)+'px '+F;return ctx.measureText(t).width+t.length*3.2*k};
 var wrapT=function(t,font,w){LS('0px');ctx.font=font;var ws=t.split(/\s+/),out=[],cur='';ws.forEach(function(x){var tr=cur?cur+' '+x:x;if(ctx.measureText(tr).width>w&&cur){out.push(cur);cur=x}else cur=tr});if(cur)out.push(cur);return out};
 var blocks,total,blkH,shrink=1;
 for(var tries=0;tries<12;tries++){
  blocks=items.map(function(it,i){var size=fz(it[0])*shrink,font=big(it[0])+' '+size+'px '+F,lines=[it[1]];LS('0px');ctx.font=font;var tw=ctx.measureText(it[1]).width;
   if(it[0]==='ad'&&!line){var room=Math.min(560,maxW-(items.length>1?(ir*2+gp+sp*2+2+360*k):0)-ir*2-gp);if(tw>room){lines=wrapT(it[1],font,room);if(lines.length>2){lines=wrapT(it[1],font,room*1.25)}tw=Math.max.apply(null,lines.map(function(l){ctx.font=font;return ctx.measureText(l).width}))}}
   var lw=Math.max(tw,line?0:lab(it[2])),lh=Math.round(size*1.3);return {k:it[0],label:it[2],lines:lines,font:font,size:size,lh:lh,w:ir*2+gp+lw,h:L1+L2+lines.length*lh}});
  total=blocks.reduce(function(s,b){return s+b.w},0)+(blocks.length-1)*(sp*2+2);blkH=Math.max.apply(null,blocks.map(function(b){return b.h}));
  if(total<=maxW)break;shrink*=.93}
 var card=st==='pill',padX=40*k,padY=30*k,by=card?H-56*k-padY-blkH:line?H-46*k-blkH:H-48*k-blkH,x=(W-total)/2;
 if(card){var cw=total+padX*2,cx=(W-cw)/2,cy=by-padY,ch=blkH+padY*2;ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=44;ctx.shadowOffsetY=16;var g=ctx.createLinearGradient(cx,cy,cx+cw,cy+ch);g.addColorStop(0,rgba(base,.97));g.addColorStop(1,rgba(deep,.97));ctx.fillStyle=g;rr(ctx,cx,cy,cw,ch,30*k);ctx.fill();ctx.restore();
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1.5;rr(ctx,cx+.75,cy+.75,cw-1.5,ch-1.5,30*k-1);ctx.stroke();ctx.restore();ctx.fillStyle=acc;rr(ctx,W/2-34*k,cy-3*k,68*k,6*k,3*k);ctx.fill()}
 else if(line){var lh2=blkH+40*k,ly2=by-20*k,g3=ctx.createLinearGradient(0,ly2-60*k,0,H);g3.addColorStop(0,rgba(base,0));g3.addColorStop(.5,rgba(base,.55));g3.addColorStop(1,rgba(deep,.85));ctx.fillStyle=g3;ctx.fillRect(0,ly2-60*k,W,H-ly2+60*k);ctx.fillStyle=acc;ctx.fillRect(W/2-total/2,ly2-2,total,2)}
 else{var top=by-150*k,g4=ctx.createLinearGradient(0,top,0,H);g4.addColorStop(0,rgba(base,0));g4.addColorStop(.45,rgba(base,.82));g4.addColorStop(.7,rgba(deep,.96));g4.addColorStop(1,rgba(deep,1));ctx.fillStyle=g4;ctx.fillRect(0,top,W,H-top);
  var lg=ctx.createLinearGradient(0,0,W,0),ac=hexRGB(accOk?cols[1]:'#ffffff');lg.addColorStop(0,rgba(ac,0));lg.addColorStop(.5,acc);lg.addColorStop(1,rgba(ac,0));ctx.fillStyle=lg;ctx.fillRect(0,H-6*k,W,6*k)}
 blocks.forEach(function(b,i){
  if(i){x+=sp;var dg=ctx.createLinearGradient(0,by-6,0,by+blkH+6);dg.addColorStop(0,'rgba(255,255,255,0)');dg.addColorStop(.5,'rgba(255,255,255,.45)');dg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=dg;ctx.fillRect(x,by-6,2,blkH+12);x+=2+sp}
  var y=by+(blkH-b.h)/2;icon(ctx,b.k,x+ir,by+blkH/2,ir,acc,accFg);var tx=x+ir*2+gp;ctx.textAlign='left';ctx.textBaseline='top';
  if(!line){ctx.font='800 '+(17*k)+'px '+F;ctx.fillStyle=accOk?acc:'rgba(255,255,255,.7)';if('letterSpacing' in ctx){LS((3*k)+'px');ctx.fillText(b.label,tx,y);LS('0px')}else ctx.fillText(b.label.split('').join(' '),tx,y)}
  ctx.font=b.font;ctx.fillStyle='#fff';b.lines.forEach(function(l,j){ctx.fillText(l,tx,y+L1+L2+j*b.lh+(b.lh-b.size)/2)});x+=b.w});
 ctx.textBaseline='alphabetic'}

/* ---------------- state ---------------- */
var C=null,LOGO=null,IMG=null,OFFER=null;
var S=Object.assign({oi:0,mode:'cd',cat:'C',dir:0,align:'center',lang:'en',size:100,y:0,logoK:100,footK:100,logoMode:'auto',foot:'band',content:'ca',edits:{}},ls.get('s')||{});
function save(){ls.set('s',{oi:S.oi,mode:S.mode,cat:S.cat,dir:S.dir,align:S.align,lang:S.lang,logoK:S.logoK,footK:S.footK,logoMode:S.logoMode,foot:S.foot,content:S.content,edits:S.edits})}
function offers(){var L=(C.offers||[]).slice();if(OFFER)L.unshift(OFFER);return L}
function cur(){var L=offers(),o=L[Math.min(S.oi,L.length-1)]||L[0],e=S.edits[o.t]||{};return {t:o.t,h:e.h||o.h,k:(e.k&&e.k.length===3)?e.k:o.k,tag:o.tag}}
function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2800)}

/* ---------------- render ---------------- */
function render(){
 var L=offers(),lib=S.mode==='hm'?HM:CD;if(!lib.some(function(x){return x.k===S.cat}))S.cat=lib[0].k;var cat=lib.filter(function(x){return x.k===S.cat})[0],o=cur();
 $('#offs').innerHTML=L.map(function(x,i){return '<button class="off'+(i===S.oi?' on':'')+'" data-o="'+i+'">'+(x.tag?'<i>'+esc(x.tag)+'</i>':'')+esc(x.t)+'</button>'}).join('');
 $('#hl').value=o.h;['k0','k1','k2'].forEach(function(id,i){$('#'+id).value=o.k[i]||''});
 seg('#sAl',S.align);seg('#sMode',S.mode);seg('#sLang',S.lang);
 $('#cats').innerHTML=lib.map(function(x){return '<button class="cat'+(x.k===S.cat?' on':'')+'" data-c="'+x.k+'"><b>'+esc(x.n)+'</b><small>'+esc(x.s||'')+'</small></button>'}).join('');
 $('#dirN').textContent=cat.o[S.dir%cat.o.length];
 $('#prm').value=buildPrompt(C,{offer:o,mode:S.mode,cat:S.cat,dir:S.dir,align:S.align,lang:S.lang});
 renderEdit()}
function seg(sel,v){var b=document.querySelectorAll(sel+' button');for(var i=0;i<b.length;i++)b[i].classList.toggle('on',b[i].dataset.v===v)}
function renderEdit(){
 var has=!!IMG;$('#edit').hidden=!has;$('#drop').classList.toggle('has',has);if(!has)return;
 seg('#sPos',S.align);seg('#sLogo',S.logoMode);seg('#sFoot',S.foot);seg('#sCont',S.content);
 [['rSize','size','vSize',''],['rY','y','vY','±'],['rLogo','logoK','vLogo',''],['rFoot','footK','vFoot','']].forEach(function(a){$('#'+a[0]).value=S[a[1]];$('#'+a[2]).textContent=(a[3]&&S[a[1]]>0?'+':'')+S[a[1]]+'%'});
 draw();cap()}
var busy=false,again=false;
function draw(){if(busy){again=true;return}busy=true;requestAnimationFrame(function(){try{var cv=$('#cv'),ctx=cv.getContext('2d',{willReadFrequently:true});compose(ctx)}catch(e){console.error(e)}busy=false;if(again){again=false;draw()}})}
function compose(ctx){ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);if(!IMG)return;drawPhoto(ctx,IMG,S.size,S.y);drawLogo(ctx,LOGO,S.align,S.logoK/100,S.logoMode);drawFooter(ctx,C,S.foot,S.content,S.footK/100)}
function statusCanvas(){var post=$('#cv'),c=document.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');x.save();x.filter='blur(40px)';x.drawImage(post,0,-300,1080,2520);x.restore();x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,0,1080,1920);
 var o=document.createElement('canvas');o.width=1080;o.height=1350;var ox=o.getContext('2d');ox.drawImage(post,0,0);ox.globalCompositeOperation='destination-in';var g=ox.createLinearGradient(0,0,0,1350);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.06,'#000');g.addColorStop(.94,'#000');g.addColorStop(1,'rgba(0,0,0,0)');ox.fillStyle=g;ox.fillRect(0,0,1080,1350);x.drawImage(o,0,285);return c}
function cap(){var o=cur(),city=(String(C.addr).match(/Navsari|Surat|Vapi|Valsad|Bilimora|Bardoli/g)||['Navsari']).filter(function(v,i,a){return a.indexOf(v)===i});
 var tags=['#'+C.biz.replace(/[^A-Za-z0-9]/g,'')].concat(city.map(function(c){return '#'+c})).concat(o.t.split(/[^A-Za-z]+/).filter(function(w){return w.length>4}).slice(0,3).map(function(w){return '#'+w[0].toUpperCase()+w.slice(1).toLowerCase()}));
 $('#cap').value=o.h+' ✨\n\n✅ '+o.k[0]+'\n✅ '+o.k[1]+'\n✅ '+o.k[2]+'\n\n'+o.t+' — '+C.biz+'\n📞 '+fmtPh(C.phone)+(C.wa&&C.wa!==C.phone?'\n💬 WhatsApp '+fmtPh(C.wa):'')+'\n📍 '+C.addr+'\n\n'+tags.join(' ')}

function jpg(cv,name){return new Promise(function(ok){cv.toBlob(function(b){ok(new File([b],name,{type:'image/jpeg'}))},'image/jpeg',.93)})}
function fname(t){return (C.biz+'-'+cur().t).replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').slice(0,60)+'-'+t+'.jpg'}
function giveFile(f,share){var can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
 if(share||IOS){if(can){navigator.share({files:[f]}).catch(function(){});if(!share)toast('Neeche "Save Image" dabaiye');return}}
 var a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast('Phone mein save ho gayi ✓')}

/* ---------------- events ---------------- */
function bind(){
 $('#offs').addEventListener('click',function(e){var b=e.target.closest('[data-o]');if(!b)return;S.oi=+b.dataset.o;save();render()});
 function editPts(){var o=offers()[S.oi]||offers()[0];S.edits[o.t]={h:$('#hl').value,k:[$('#k0').value,$('#k1').value,$('#k2').value]};save();$('#prm').value=buildPrompt(C,{offer:cur(),mode:S.mode,cat:S.cat,dir:S.dir,align:S.align,lang:S.lang});if(IMG)cap()}
 ['hl','k0','k1','k2'].forEach(function(id){$('#'+id).addEventListener('input',editPts)});
 $('#reset').onclick=function(){var o=offers()[S.oi]||offers()[0];delete S.edits[o.t];save();render()};
 [['#sAl','align'],['#sMode','mode'],['#sLang','lang'],['#sPos','align'],['#sLogo','logoMode'],['#sFoot','foot'],['#sCont','content']].forEach(function(a){$(a[0]).addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S[a[1]]=b.dataset.v;if(a[1]==='mode')S.dir=0;save();render()})});
 $('#cats').addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;S.cat=b.dataset.c;S.dir=Math.floor(Math.random()*6);save();render()});
 $('#dirNext').onclick=function(){S.dir++;save();render()};
 $('#surp').onclick=function(){var lib=S.mode==='hm'?HM:CD;S.cat=lib[Math.floor(Math.random()*lib.length)].k;S.dir=Math.floor(Math.random()*6);S.align=['left','center','right'][Math.floor(Math.random()*3)];save();render();toast('Naya style chuna ✨')};
 $('#copy').onclick=function(){var t=$('#prm').value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Prompt copy ho gaya ✓ — ab ChatGPT mein paste karo')},function(){$('#prm').hidden=false;$('#prm').select();document.execCommand('copy');toast('Prompt copy ho gaya ✓')})};
 $('#showP').onclick=function(){$('#prm').hidden=!$('#prm').hidden};
 $('#fi').onchange=function(e){var f=e.target.files[0];if(!f)return;loadImg(URL.createObjectURL(f)).then(function(im){IMG=im;S.size=100;S.y=0;renderEdit();setTimeout(function(){$('#edit').scrollIntoView({behavior:'smooth',block:'start'})},60)})};
 [['#rSize','size','#vSize'],['#rY','y','#vY'],['#rLogo','logoK','#vLogo'],['#rFoot','footK','#vFoot']].forEach(function(a){$(a[0]).addEventListener('input',function(e){S[a[1]]=+e.target.value;$(a[2]).textContent=(a[1]==='y'&&S.y>0?'+':'')+S[a[1]]+'%';save();draw()})});
 $('#rst').onclick=function(){S.size=100;S.y=0;S.logoK=100;S.footK=100;save();renderEdit()};
 $('#svP').onclick=function(){jpg($('#cv'),fname('post')).then(function(f){giveFile(f,false)})};
 $('#svS').onclick=function(){jpg(statusCanvas(),fname('status')).then(function(f){giveFile(f,false)})};
 $('#shP').onclick=function(){jpg($('#cv'),fname('post')).then(function(f){giveFile(f,true)})};
 $('#cpC').onclick=function(){var t=$('#cap').value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Caption copy ✓')},function(){$('#cap').select();document.execCommand('copy');toast('Caption copy ✓')})};
}

/* ---------------- boot ---------------- */
Promise.all([
 fetch(ROOT+'p10/poststudio/clients.json',{cache:'no-cache'}).then(function(r){return r.json()}),
 fetch(ROOT+'p10/shubh/apps.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []}),
 fetch(ROOT+app+'/offer.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})
]).then(function(r){
 C=r[0][app];if(!C){$('#main').innerHTML='<div class="empty">Post Studio jald hi aapke liye taiyar hoga.</div>';return}
 var a=(r[1]||[]).filter(function(x){return x.app===app})[0];
 var of=r[2]&&r[2].offer;if(of&&of.name){var cl=function(t){return String(t||'').replace(/\*\*/g,'').trim()},pts=((of.after&&of.after.l)||[]).map(cl).filter(function(t){return t&&t.length<=44}).slice(0,3);OFFER={t:(of.name+(of.sub?' — '+of.sub:'')).replace(/\*\*/g,''),h:cl((of.poster&&of.poster.t)||of.line||of.name).split('.')[0],k:pts.length===3?pts:['Ek hi order mein sab','Time par delivery','Bharosemand quality'],tag:'NAYA OFFER'}}
 $('#bn').textContent=C.biz;
 if(a&&a.logo)loadImg(ROOT+a.logo).then(function(im){LOGO=trimLogo(im);draw()}).catch(function(){});
 bind();render();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(IMG)draw()});
}).catch(function(){$('#main').innerHTML='<div class="empty">Internet check karke dobara kholiye.</div>'});
})();
