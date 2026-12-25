/* SANX Post Studio — the client makes a promotional post in 4 steps:
   pick products/services → pick angle + designer layout → copy a short one-time prompt for ChatGPT → upload the image,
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
function pick(a){return a[Math.floor(Math.random()*a.length)]}


/* ---------------- sizes (step 1): every size gets its own fresh design, never stretched ---------------- */
var FMT=[
 {k:'post',n:'Post',s:'Insta · FB · 4:5',w:1080,h:1350,ic:[4,5],gen:'portrait 4:5 (1080×1350 px)'},
 {k:'story',n:'Status / Story',s:'WhatsApp · Insta · 9:16',w:1080,h:1920,ic:[9,16],gen:'tall vertical 9:16 (1080×1920 px)',ext:'top and bottom',st:.12,sb:.17,rule:'Instagram and WhatsApp cover the top 14% and the bottom 20% of a status with their own buttons — keep ALL text and the hero inside the middle area; the logo space sits just below the top 14% and the footer zone just above the bottom 20%. The very top and bottom bands are only calm continuous background.'},
 {k:'carousel',n:'Carousel',s:'5 slides · 4:5',w:1080,h:1350,ic:[4,5],gen:'portrait 4:5 (1080×1350 px)',multi:5},
 {k:'reel',n:'Reel Cover',s:'9:16 · grid-safe',w:1080,h:1920,ic:[9,16],gen:'tall vertical 9:16 (1080×1920 px)',ext:'top and bottom',st:.13,sb:.13,foot:'none',rule:'This is a Reel COVER: the Instagram profile grid shows only the centre 3:4 area — keep the headline and the hero inside the centre (the middle 75% of the height); outside it only calm background. Very little text: a short headline only, no key-point list, no CTA needed.',noPts:1},
 {k:'gbp',n:'Google Business',s:'Google post · 4:3',w:1200,h:900,ic:[4,3],gen:'landscape 4:3 (1200×900 px)',foot:'none',rule:'Google Business post: photo-led, very little text — a short headline and at most one short line; no key-point list (Google adds its own button).',noPts:1},
 {k:'fb',n:'Facebook Cover',s:'Page cover · chauda',w:1640,h:624,ic:[2.63,1],gen:'very wide panoramic banner, about 2.6:1 (1640×624 px)',ext:'left and right sides',rule:'Facebook cover: phones crop both sides — keep all text and the hero inside the centre 60% of the width; the outer sides only calm continuous background.'},
 {k:'a5',n:'A5 Flyer',s:'Print · 148×210 mm',mm:[148,210],bl:3,dpi:200,ic:[148,210],gen:'portrait print flyer in A-size ratio 1:1.414',rule:'PRINT flyer held in the hand: more information is welcome — headline, sub-line, 3–5 short points and the offer — all readable when printed; keep 5% inner margin for cutting.',morePts:1},
 {k:'a4',n:'A4 Flyer / Poster',s:'Print · 210×297 mm',mm:[210,297],bl:3,dpi:200,ic:[210,297],gen:'portrait print poster in A-size ratio 1:1.414',rule:'PRINT A4 flyer/poster: more information is welcome — headline, sub-line, 3–5 short points and the offer — all readable when printed; keep 5% inner margin for cutting.',morePts:1},
 {k:'hoard',n:'Hoarding',s:'20 × 10 ft · chauda',mm:[6096,3048],bl:20,dpi:20,ic:[2,1],gen:'wide 2:1 billboard',ext:'left and right sides',rule:'BILLBOARD seen from 50 metres for 3 seconds: headline of max 7 words, huge; one big hero; NO small text and no key-point list; a very short CTA.',noPts:1},
 {k:'standee',n:'Standee',s:'2.5 × 6 ft · lamba',mm:[762,1829],bl:10,dpi:60,ic:[1,2.4],gen:'tall 1:2.4 roll-up standee',ext:'top and bottom',sb:.08,rule:'ROLL-UP STANDEE seen from 3–5 metres: headline in the top third (eye level), hero in the middle, 3 points below it, contact zone at the bottom — nothing important in the bottom 8% (stand base).'}];
function F_(){return FMT.filter(function(f){return f.k===S.fmt})[0]||FMT[0]}
function pxOf(f){if(!f.mm)return [f.w,f.h];var b=f.bl||0;return [Math.round((f.mm[0]+b*2)/25.4*f.dpi),Math.round((f.mm[1]+b*2)/25.4*f.dpi)]}
function genLine(f){return f.gen+(f.ext?' (if you cannot make this exact ratio, use the closest one and keep the '+f.ext+' as plain continuous background colour so the app can extend them)':'')}
function carouselBlock(L){return ['',
 'THIS IS A 5-SLIDE INSTAGRAM CAROUSEL — one story, identical style, colours, typography and grid on every slide, so they read as one swipeable series:',
 '• Slide 1 — HOOK: the hook headline + the hero visual (makes people swipe).',
 '• Slide 2 — PROBLEM: the customer’s real pain in one short line + a supporting visual.',
 '• Slide 3 — SOLUTION: the product/service as the answer.',
 '• Slide 4 — BENEFITS: the 3 key points with their icons.',
 '• Slide 5 — ACTION: offer/CTA; only this slide keeps the footer zone empty at the bottom.',
 '• Every slide keeps the same empty logo space. Small slide-flow cue (e.g. a subtle arrow) on slides 1–4 only.',
 'GENERATE ONLY SLIDE 1 NOW. After that, every time I type NEXT, generate the next slide in exactly the same style, until slide 5. All text in '+L+'.','']}

/* ---------------- brand-level design system (Creative Director master prompt: 6 categories × 20 directions) ---------------- */
var CDS=[{"k": "A", "n": "Creative Director Vision", "s": "Elite director ka signature pick", "d": "execute with the confidence and polish of an elite creative director's personal, signature pick — nothing generic, nothing template-like.", "o": ["Creative Director's Vision", "Art Director's Selection", "Design Director's Signature", "Museum Curator's Choice", "Global Campaign Direction", "Luxury Brand Creative", "Editorial Master Direction", "Visual Identity Leadership", "Signature Design Language", "World-Class Visual Thinking", "Creative Excellence Framework", "Premium Design Philosophy", "Elite Art Direction", "Award Jury Favorite", "International Campaign Standard", "Visual Excellence System", "Creative Genius Composition", "Luxury Creative Authority", "Design Innovation Leader", "Creative Director's Masterpiece"]}, {"k": "B", "n": "Design Philosophy", "s": "Ek principle, poori discipline", "d": "the chosen principle must be literally, visibly and structurally true of the finished image — not just a vibe, an actual structural discipline.", "o": ["Less But Better", "Function Before Decoration", "Emotion Before Information", "Story Before Design", "Meaning Before Beauty", "Simplicity Creates Luxury", "Silence Creates Impact", "One Hero One Message", "Design with Intention", "Every Element Must Earn Its Place", "Timeless Over Trend", "Form Meets Meaning", "Luxury Through Restraint", "Invisible Complexity", "Intelligent Simplicity", "Purpose-Driven Design", "Minimal Maximum Impact", "Elegant Visual Logic", "Sophisticated Simplicity", "Design Beyond Decoration"]}, {"k": "C", "n": "Visual Intelligence", "s": "Nazar ka safar design karo", "d": "apply genuine eye-flow / attention-engineering craft — a deliberate entry point, a guided journey through headline and points, a deliberate exit point at the CTA.", "o": ["Psychological Composition", "Eye Flow Engineering", "Emotional Visual Hierarchy", "Premium Attention Design", "Luxury Reading Flow", "Strategic Focus Control", "Cognitive Visual Design", "Human Attention Mapping", "Intelligent Composition", "Eye Journey Design", "Visual Balance Engineering", "Precision Hierarchy", "Premium White Space Logic", "Luxury Information Architecture", "Editorial Grid Intelligence", "Story Flow Design", "Visual Weight Distribution", "Design Psychology", "Focus Architecture", "Perception-Driven Design"]}, {"k": "D", "n": "Luxury Brand Language", "s": "World luxury brand ki bhasha", "d": "execute with the specific, genuine visual language of the named brand (Apple's minimalism, Hermès's material luxury, Rolex's precision, etc.) — accurate to that brand's real aesthetic, not a generic 'luxury' gesture.", "o": ["Apple-Level Minimalism", "Hermès Luxury Language", "Rolex Precision Design", "Aman Luxury Experience", "Dior Editorial Luxury", "Bentley Heritage Luxury", "Ferrari Performance Aesthetic", "Cartier Elegance", "Louis Vuitton Campaign Style", "Rolls-Royce Presence", "Global Luxury Identity", "Executive Brand Language", "Museum Collection Style", "Bespoke Luxury Direction", "Signature Luxury Experience", "Premium Lifestyle Branding", "Timeless Prestige Design", "High-End Editorial Language", "Collector's Edition Visual", "Luxury Brand Universe"]}, {"k": "E", "n": "Award-Winning Design", "s": "Award jury level craft", "d": "execute at the craft level implied by the named award/platform (Cannes Lions boldness, D&AD technical precision, Red Dot product-design cleanliness, Awwwards digital polish).", "o": ["Cannes Lions Standard", "D&AD Black Pencil Quality", "Red Dot Design Standard", "Awwwards Quality", "Behance Featured Quality", "Design Week Standard", "Communication Arts Style", "World Design Excellence", "Gallery Exhibition Quality", "International Design Award Style", "Creative Review Standard", "Elite Portfolio Quality", "Design Museum Worthy", "Collector's Artwork", "Editorial Excellence", "Premium Campaign Standard", "Creative Festival Winner", "Iconic Design Quality", "Masterpiece Grade", "Design Hall of Fame"]}, {"k": "F", "n": "Emotional Intelligence", "s": "Dil mein utar jaye", "d": "the design must create a genuine, lasting emotional impression — not decoration, a real felt resonance.", "o": ["Design That Feels Alive", "Silent Emotional Impact", "Deep Human Connection", "Timeless Emotional Memory", "Emotional Luxury", "Human-First Storytelling", "Emotional Brand Experience", "Design That Inspires", "Design That Stays", "Emotional Legacy", "Human Soul in Design", "Visual Empathy", "Aspirational Emotion", "Hope Through Design", "Wonder Through Simplicity", "Quiet Confidence", "Authentic Human Presence", "Emotional Resonance", "Lasting Impression", "Design That Moves People"]}];


/* ---------------- big-idea techniques (what makes a top-1% creative, not just a clean layout) ---------------- */
var IDEA=[
 {k:'meta',n:'Visual Metaphor',s:'Product = ek idea',p:'VISUAL METAPHOR — express the main benefit through one clever visual metaphor built from the product itself (e.g. the product shaped or arranged so it becomes a symbol of the benefit). One instant "aha", understood in 1 second.'},
 {k:'trans',n:'Transformation',s:'Cheez badal jaaye',p:'OBJECT TRANSFORMATION — one familiar object or scene smoothly transforms into the product/result, showing the change it brings. Seamless, photographic, believable.'},
 {k:'scale',n:'Scale Play',s:'Chhota-bada ka khel',p:'SCALE PLAY — dramatic, unexpected scale: the product monumental like architecture, or the world tiny around it. Surreal but clean and photoreal.'},
 {k:'type',n:'Type × Image',s:'Text aur photo milke',p:'TYPE MEETS IMAGE — the headline and the hero physically interact in depth: the hero stands in front of giant headline letters and partly covers them, or breaks through them, like a top magazine cover. Still fully readable.'},
 {k:'macro',n:'Extreme Close-up',s:'Detail mein jaadu',p:'EXTREME CLOSE-UP — a bold macro crop of the most beautiful detail (texture, stitch, material, finish), so the quality is felt. Confident cropping, the rest implied.'},
 {k:'top',n:'Top-down Story',s:'Upar se flat-lay',p:'TOP-DOWN STORY — a perfectly arranged overhead flat-lay that tells a little story of use, every object placed on a strict grid with precise spacing and real shadows.'},
 {k:'split',n:'One Object, Two Worlds',s:'Ek cheez, do kahani',p:'ONE OBJECT, TWO WORLDS — a single hero split cleanly down the middle: the problem world on one side, the better world on the other, joined seamlessly.'},
 {k:'neg',n:'Negative Space Trick',s:'Khaali jagah mein shape',p:'NEGATIVE SPACE TRICK — the empty space between/around objects forms a second meaningful shape (a symbol tied to the benefit). Smart, subtle, rewarding a second look.'},
 {k:'hero',n:'Iconic Hero Shot',s:'Campaign jaisa hero',p:'ICONIC HERO SHOT — the product/person shot like a world-class campaign: dramatic low or eye-level angle, sculpted directional light, deep crisp shadow, one strong graphic shape behind.'},
 {k:'moment',n:'Decisive Moment',s:'Asli pal pakdo',p:'DECISIVE MOMENT — a real, candid peak moment of a customer experiencing the result (joy, pride, relief), photographed like award-winning documentary/brand photography.'},
 {k:'pattern',n:'Product Pattern',s:'Product se pattern',p:'PRODUCT PATTERN — many identical units of the product arranged into a bold graphic rhythm, with exactly one unit different (colour, angle or state) that carries the message.'},
 {k:'shadow',n:'Shadow Story',s:'Parchhai kuch kahe',p:'SHADOW STORY — the product casts a hard, clean shadow that reveals a different shape — the benefit or the customer’s dream. Minimal and memorable.'}];
var ART=['shot on a medium-format camera, 85mm lens, sculpted soft-box key light with a crisp directional shadow','overhead strobe with clean hard shadows, studio product-campaign look','natural window light, soft contrast, real textures, editorial lifestyle look','low-angle hero shot, strong rim light separating the subject from the background','high-key studio light, ultra-crisp detail, precise reflections'];

/* ---------------- ad angles (formula) ---------------- */
var ANG=[
 {k:'spot',n:'Product Spotlight',s:'AIDA · dhyan kheenche',p:'AIDA — grab attention with the product itself, build desire with its best benefit, end with a clear action.'},
 {k:'pas',n:'Problem → Solution',s:'PAS · dard, phir hal',p:'PAS — name a real everyday problem the customer feels, make it sting a little, then show this product/service as the relief.'},
 {k:'bab',n:'Pehle → Baad',s:'BAB · badlaav dikhao',p:'BAB — show the life/result before vs after choosing this, the after side clearly better and brighter.'},
 {k:'offer',n:'Offer & Urgency',s:'Abhi lo · limited',p:'OFFER — make the deal or reason-to-act-now the hero, with honest urgency (season, limited slots) and a bold call-to-action.'},
 {k:'trust',n:'Kyun Hum?',s:'Bharosa · proof',p:'TRUST — why customers choose this business: quality, service, experience. Use only honest claims; never invent numbers, awards or customer names.'},
 {k:'tips',n:'Tips / Jaankari',s:'Kaam ki baat',p:'VALUE — share 3 genuinely useful tips related to the product/service, so the post is worth saving; the business is the expert behind them.'},
 {k:'new',n:'Naya Launch',s:'Kuch naya aaya',p:'LAUNCH — announce it as new/now available, with excitement and curiosity.'},
 {k:'range',n:'Poori Range',s:'Sab ek jagah',p:'RANGE — show the variety on offer, so the customer sees "everything I need is here".'}];

/* ---------------- designer layouts (human graphic-designer style, from real social media flyers) ---------------- */
var LAY=[
 {k:'hero',n:'Hero Splash',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M5 6h6M5 9h7M5 12h5"/><circle cx="16" cy="15" r="6"/>',p:'HERO SPLASH — one big hero photo of the product/result, cropped so it bleeds off one edge of the canvas. Big bold headline stacked in 2–3 lines on the open side, one key word in the second brand colour. A simple solid rounded CTA button.'},
 {k:'split',n:'Colour Block Split',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M14 2c-4 7 4 13 0 20h8V2z"/><path d="M5 7h5M5 10h4"/>',p:'COLOUR BLOCK SPLIT — canvas divided by one big clean solid brand-colour shape (simple curve or straight edge); one side light and clean with the headline, sub-line and points, the other side the brand colour with the product/scene breaking out of the shape edge with a natural shadow.'},
 {k:'grid',n:'Range Grid',m:3,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M5 5h14M5 7h9"/><rect x="4" y="10" width="7" height="5" rx="1"/><rect x="13" y="10" width="7" height="5" rx="1"/><rect x="4" y="16" width="7" height="4" rx="1"/><rect x="13" y="16" width="7" height="4" rx="1"/>',p:'RANGE GRID — headline on top, then the products/services as 3–4 neat rounded cards in a grid; each card has its own real photo and a bold label (and a price pill only if a price is given). Cards equal size, well aligned, consistent spacing.'},
 {k:'menu',n:'Menu Bars',m:3,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><rect x="4" y="6" width="12" height="3.5" rx="1.5"/><rect x="4" y="11" width="12" height="3.5" rx="1.5"/><rect x="4" y="16" width="12" height="3.5" rx="1.5"/><circle cx="18.5" cy="7.8" r="2"/><circle cx="18.5" cy="12.8" r="2"/><circle cx="18.5" cy="17.8" r="2"/>',p:'MENU BARS — headline on top, then 3–4 stacked horizontal rounded bars in brand colours, one per product/service: a bold name in heavy condensed type plus one short line, and a real photo of that item sitting at the end of each bar, overlapping it.'},
 {k:'steps',n:'Numbered Points',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M4 5h9"/><rect x="4" y="9" width="9" height="3" rx="1.5"/><rect x="4" y="13.5" width="9" height="3" rx="1.5"/><rect x="4" y="18" width="9" height="2.5" rx="1.2"/><circle cx="17.5" cy="14" r="4"/>',p:'NUMBERED POINTS — headline at top, the 3 points as numbered pill rows (01, 02, 03 in solid brand-colour number chips), and one strong product/scene photo on the other side.'},
 {k:'offer',n:'Offer Badges',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M5 6h8M5 9h6"/><circle cx="16" cy="9" r="3.5"/><circle cx="9" cy="16" r="3.5"/><circle cx="17" cy="17" r="2.5"/>',p:'OFFER BADGES — bold sale-flyer energy: big product photo, one clean round or rectangular price/offer tag in solid colour, bold headline, solid CTA button. Organised and simple.'},
 {k:'typo',n:'Bold Typo Poster',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M4 6h16M4 10h16M4 14h10"/><circle cx="16" cy="16" r="4"/>',p:'BOLD TYPO POSTER — the headline is the design: very large bold letters filling most of the width (same font family, two weights), with the product photo placed neatly beside or slightly overlapping the letters.'},
 {k:'life',n:'Real Life Moment',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><circle cx="12" cy="8" r="3"/><path d="M6 14c1-3 11-3 12 0"/><rect x="2" y="15" width="20" height="7"/>',p:'REAL LIFE MOMENT — a real candid photo of a happy Indian customer/person using the product or enjoying the result, filling the top ~60%; below it a solid brand-colour panel with the headline, points and CTA.'},
 {k:'trust',n:'Why Choose Us',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M4 5h10"/><path d="M5 9l1 1 2-2M5 13l1 1 2-2M5 17l1 1 2-2"/><path d="M10 9h4M10 13h4M10 17h4"/><circle cx="18" cy="13" r="3.5"/>',p:'WHY CHOOSE US — product/scene photo on one side, on the other the headline and the points as tick-mark pills with a small check icon each, plus one confident trust line. No invented numbers.'},
 {k:'vs',n:'Problem vs Solution',m:1,ic:'<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M12 2v20"/><path d="M5 9l3 3M8 9l-3 3"/><path d="M15 11l1.5 1.5L20 9"/>',p:'PROBLEM vs SOLUTION — two halves: left shows the problem (muted, greyish, a small ✕ icon), right shows the solution with this product/service (bright, brand colours, a ✓), headline across the top, CTA at the bottom.'}];
var BG={brand:'solid main brand colour '+'(full canvas), text in white',dark:'deep dark shade of the main brand colour, text in white',tint:'very light tint of the brand colour (soft pastel), text in dark brand colour',scene:'a real, softly blurred photo of the place where this product/service is used (e.g. its real setting), with a solid brand-colour panel behind the text for readability',duo:'two solid blocks: main brand colour and the second brand colour',white:'clean white'};
var LANG={en:'English',hg:'Hinglish (Hindi in Latin script)',hi:'Hindi (Devanagari)',gu:'Gujarati (Gujarati script)'};
var POS={left:'TOP-LEFT corner area',center:'TOP-CENTER area',right:'TOP-RIGHT corner area'};
var VIS={product:'real product / service photography (art-directed studio campaign shots)',human:'real Indian people photographed naturally with the product/service (genuine expressions, not stiff stock poses)',both:'real product photography plus one real Indian person using it'};

function ideaLines(S){var I=IDEA.filter(function(x){return x.k===S.idea})[0]||IDEA[0];return [
 'BIG IDEA — THE MOST IMPORTANT PART. Work like a top-1% creative director at a world-class agency (Apple, Nike, Ogilvy, Wieden+Kennedy level), not like a template designer:',
 '• Technique: '+I.p,
 '• Before drawing, silently think of 5 different ideas with this technique, throw away the 3 most obvious ones, and execute the most surprising idea that is still understood in 1 second. Never the first, literal idea (never just "the product placed in the middle").',
 '• Art direction: '+S._art+'. Every choice deliberate — colour, crop, angle, light.',
 '• The result must make a scroll-stopping "wow, that is clever" reaction while staying clean and premium.'];}
function buildPrompt(C,S,items){
 var L=LANG[S.lang]||LANG.en,lay=LAY.filter(function(x){return x.k===S.lay})[0]||LAY[0],ang=ANG.filter(function(x){return x.k===S.ang})[0]||ANG[0],multi=items.length>1;
 var vari=lay.m>1&&!multi;var what=vari?'this product/service, shown as 3–4 variants/styles of the SAME item (no other products): '+items[0].n:multi?'these products/services: '+items.map(function(x){return x.n}).join('; '):'this product/service: '+items[0].n;
 var text=S.write==='ai'
  ?['TEXT — write it yourself, in '+L+', specific to '+(multi?'these items':'this item')+' and this business (never generic):',
    '• HOOK HEADLINE: max 6 words, scroll-stopping, emotional and benefit-first, built on the ANGLE above.',
    '• SUB-LINE: max 10 words.',
    (multi||vari)?'• A short bold label for each item/variant (max 4 words).':'• 3 KEY POINTS: max 4 words each, concrete benefits.',
    '• CTA: one small pill button, 2–3 words on ONE single line (never wrapped to 2 lines), text size about the same as the key points — clearly smaller than the headline, not a big banner.']
  :['TEXT — use exactly this, in '+L+' (translate faithfully if written in another language):',
    '• HEADLINE: "'+S.h+'"',
    multi?'• Item labels: '+items.map(function(x){return '"'+x.n+'"'}).join(', '):'• 3 KEY POINTS: "'+S.k[0]+'" · "'+S.k[1]+'" · "'+S.k[2]+'"',
    '• Add a short sub-line (max 10 words) and a small CTA pill: 2–3 words on ONE single line, text about the size of the key points.'];
 return [
 (F_().multi?'Create an Instagram carousel. Each slide: '+genLine(F_())+'. No questions.':'Create ONE promotional design: '+genLine(F_())+'. Generate it directly — no questions.'),
 '',
 'BUSINESS (context only — do not depict its other products): '+C.type+'. Brand colours: '+C.A+' and '+C.B+' (plus white and black; no other main colours).',
 'PROMOTE '+what+'.',
 'STRICT: show ONLY '+(multi?'these items':'this item')+'. Do not show or mention any other product or service of this business.',
 S.price?'OFFER/PRICE to show clearly: '+S.price+'.':'Do not show any price, discount or made-up number.',
 '',
 'ANGLE: '+ang.p,
 'LAYOUT: '+lay.p,
 F_().rule?'FORMAT: '+F_().rule:'',
 ''].concat(ideaLines(S)).concat(['',
 'PHOTOS: '+(VIS[S.vis]||VIS.product)+'. Show exactly the selected item(s), realistic and desirable, as a real customer would see it.',
 '']).concat(text).concat([
 '',
 'LOOK & FEEL — it must look made by an experienced professional graphic designer for a real brand, NOT AI-generated. Keep it restrained:',
 '• TYPOGRAPHY: ONE clean modern sans-serif family only (like Montserrat / Poppins / Inter), maximum 2 weights — bold for the headline, regular/medium for everything else. NO script, brush, handwritten, decorative, 3D or outlined fonts. Text left-aligned or cleanly centred in tidy blocks, consistent sizes, comfortable spacing, no single-word orphan lines, every word spelled perfectly.',
 '• SHAPES: only flat solid shapes in the brand colours (rectangles, rounded cards, one simple curve at most). Small simple line icons if needed, all in one matching style.',
 '• PHOTOS: real, natural photography with true lighting and real textures — like a professional product/brand photoshoot.',
 '• BANNED (these make a design look AI-made): paint splashes, brush strokes, splatter, ink, smoke, water splashes, flying or floating objects, confetti, sparkles, glow, lens flare, light rays, bokeh, grunge, gradients with shine, glossy 3D or CGI renders, plastic look, random leaves/props, stickers and burst shapes, faded repeated background text, extra decoration of any kind.',
 '• Fewer elements, perfectly aligned on a clear grid, equal margins — calm, confident and clean like a real agency post.',
 '',
 'BACKGROUND: '+(BG[S.bg]||BG.brand),
 '',
 'KEEP EMPTY — very important (added later by the app):',
 '• LOGO SPACE: a calm empty area in the '+(POS[S.align]||POS.center)+' (about 26% of width × 9% of height) — no text or shapes there, background simply continues.',
 F_().foot==='none'?'• No footer zone needed.':'• FOOTER: the bottom 15% of the design'+(F_().sb?' (just above the bottom safe band)':'')+' plain and calm — no phone, address, website, social icons or text there.',
 '• NEVER write the business name, a logo, phone number or address anywhere.',
 '',
 'After the image, also write a ready Instagram caption in '+L+' with 8–10 relevant hashtags.']).join('\n');
}
function buildBrand(C,S,items){
 var L=LANG[S.lang]||LANG.en,ang=ANG.filter(function(x){return x.k===S.ang})[0]||ANG[0],cat=CDS.filter(function(x){return x.k===S.cdc})[0]||CDS[0],dir=cat.o[(S.cdd||0)%cat.o.length],multi=items.length>1;
 var al={left:'LEFT ALIGNMENT — all content anchored to the left portion of the canvas, the right side left genuinely open as breathing space. Self-check: does it read top-to-bottom along the left edge without feeling cramped?',center:'CENTER ALIGNMENT — everything built around one central vertical axis, symmetric and balanced. Self-check: does visual weight sit evenly left-to-right?',right:'RIGHT ALIGNMENT — all content anchored to the right portion of the canvas, the left side left genuinely open. Self-check: does the right-anchored flow feel intentional, not accidental?'}[S.align]||'';
 var pts=S.write==='me'&&S.k.every(function(v){return String(v).trim()})?'exactly these 3: "'+S.k.join('" · "')+'"':'write exactly 3 yourself (2–4 words each, concrete benefits of this item)';
 var head=S.write==='me'&&String(S.h).trim()?'"'+S.h+'"':'write it yourself — a scroll-stopping, emotional, benefit-first hook, max 6 words, built on the ANGLE';
 return [
 (F_().multi?'Create a premium Instagram carousel. Each slide: '+genLine(F_())+'. Do not ask any questions.':'Create ONE premium promotional design: '+genLine(F_())+'. Generate it directly — do not ask any questions.'),
 '',
 'BUSINESS (context only — do not depict its other products): '+C.type+'.',
 'PROMOTE: '+(multi?'these, together in one hero composition: '+items.map(function(x){return x.n}).join('; '):items[0].n)+'. Show ONLY this — no other product or service of the business.',
 S.price?'OFFER/PRICE to show clearly: '+S.price+'.':'Do not show any price, discount or made-up number.',
 'ANGLE: '+ang.p,
 'LANGUAGE of all text: '+L+'.',
 F_().rule?'FORMAT: '+F_().rule:'',
 '',
 'DIRECTION — Category '+cat.k+' · '+cat.n+': "'+dir+'".',
 'This category is a CRAFT STANDARD, not a subject. First build one strong, concrete hero visual straight from what is being promoted, THEN execute it at the highest level this direction implies: '+cat.d,
 ''].concat(ideaLines(S)).concat(['',
 'The image must represent the business clearly: a viewer looking only at the image (no text) must understand what this business/offer is.',
 'PHOTO STYLE: '+(VIS[S.vis]||VIS.product)+'.',
 '',
 'MINIMAL COMPOSITION — every rule applies (only where the BIG IDEA truly needs it, e.g. a product pattern or giant type, the idea wins):',
 '• Ultra-clean, no visual clutter. Every element must have a purpose. Large clean shapes only. Maximum 3–5 primary elements.',
 '• No random dots, floating particles, tiny sparkles, swirls, repeated motifs, ornaments, filler graphics, micro details or background noise.',
 '• Strong visual hierarchy, generous negative space — about 70% calm space and 30% designed. Design like a luxury brand advertisement, not a generic promotional banner. If forced to choose, remove rather than add.',
 '• HERO: one dominant hero only, 50–70% of visual weight, instantly attention-grabbing; secondary elements subtle.',
 '• If the concept is vector/illustration: bold simplified elegant shapes, clean outlines, silhouette first, no micro illustrations.',
 '• BANNED (they make a design look AI-made): paint splash, brush strokes, splatter, smoke, flying/floating objects, confetti, glow, lens flare, light rays, bokeh, grunge, shiny gradients, plastic CGI look, stickers, burst shapes, faded repeated background text.',
 '',
 'BACKGROUND: '+(BG[S.bg]||BG.brand)+', with a very subtle fine matte texture — plain, calm and distraction-free.',
 'COLOUR: only '+C.A+' and '+C.B+' plus white/black. No unrelated colours.',
 '',
 'CANVAS: treat the outer ~5% on every side as strictly off-limits — no element touches, crops against or bleeds into the edge.',
 'LAYOUT: '+al+' Every element follows this same alignment, never mixed.',
 '',
 'THE ONLY ELEMENTS — NOTHING ELSE:',
 '1. Reserved logo space in the '+(POS[S.align]||POS.center)+' (about 26% of width × 9% of height): quiet and untouched — no box, outline, border, frame, placeholder text or shape; the background passes through it completely undisturbed.',
 '2. The hero image (built from the direction above) — dominates the canvas.',
 '3. HEADLINE: '+head+'. Big, bold, heavy (weight 800–900), at least 15–20% of the canvas height, the single most dominant text. 2–3 lines max, 2–4 words per line in natural phrase chunks, lines balanced in width — never one word alone on a line. Never calligraphy or script. Zero spelling or grammar mistakes.',
 '4. CTA: short, confident, action-oriented — 2–3 words on ONE single line (never wrapped), inside a small slim pill; its text about the size of the key-point labels, clearly smaller and lighter than the headline. Never a big banner-style button.',
 (F_().noPts?'5. No key-point list for this format.':(F_().morePts?'5. KEY POINTS: 3–5 short benefit points (start with: '+pts+').':'5. 3 KEY POINTS: '+pts+'.')+' Each with its own small premium 3D icon (frosted-glass / matte, soft realistic shadow — never a shiny rainbow icon-pack look). All 3 in one consistent structure (one evenly spaced row or one clean stack), aligned identically, generous gaps, never competing with the headline.'),
 (F_().foot==='none'?'6. No footer zone needed.':'6. FOOTER ZONE: keep the bottom 15% of the design'+(F_().sb?' (just above the bottom safe band)':'')+' empty and calm — NO phone, address, icons or text there (added later).'),
 'NEVER write the business name or any logo anywhere.',
 '',
 'TYPOGRAPHY & SPACING: one clean premium sans-serif family; only the headline heavy, everything else readable regular/medium. No orphan single-word lines anywhere. No ragged gaps beside short lines. Clear breathing room around every text block. The concept must feel one-of-a-kind — never a template, never crowded.',
 '',
 'FINAL CHECK before output: headline and 3 points exactly as specified · no orphan words · points aligned · logo space and footer empty · nothing touching the edges · only the listed elements · 4:5 portrait.',
 '',
 'After the image, also write a ready Instagram caption in '+L+' with 8–10 relevant hashtags.']).join('\n');
}

/* ---------------- canvas helpers ---------------- */
var W=1080,H=1350,RW=1080,RH=1350,U=1;
function setFmt(){var p=pxOf(F_());RW=p[0];RH=p[1];U=Math.sqrt(RW*RH)/Math.sqrt(1080*1350);var cv=document.getElementById('cv');if(cv&&(cv.width!==RW||cv.height!==RH)){cv.width=RW;cv.height=RH}}
function realWH(){W=RW;H=RH}function logWH(){W=RW/U;H=RH/U}
function loadImg(src){return new Promise(function(ok,no){var i=new Image();if(/^https?:/.test(src)&&src.indexOf(location.origin)!==0)i.crossOrigin='anonymous';i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function trimLogo(img){var c=document.createElement('canvas');c.width=img.naturalWidth||img.width;c.height=img.naturalHeight||img.height;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);var d=x.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height,x0=w,y0=h,x1=-1,y1=-1;
 for(var y=0;y<h;y++)for(var i=0;i<w;i++){var p=(y*w+i)*4;if(d[p+3]>16&&!(d[p]>246&&d[p+1]>246&&d[p+2]>246)){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)return c;var o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
function hexRGB(h){h=String(h||'#000').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(h.substr(i,2),16)||0})}
function lumOf(c){return (0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255}
function rgba(c,a){return 'rgba('+c.join(',')+','+a+')'}
function areaLum(ctx,x,y,w,h){x*=U;y*=U;w*=U;h*=U;var CW=ctx.canvas.width,CH=ctx.canvas.height;x=Math.max(0,x|0);y=Math.max(0,y|0);w=Math.max(1,Math.min(CW-x,w|0));h=Math.max(1,Math.min(CH-y,h|0));var d=ctx.getImageData(x,y,w,h).data,s=0,n=0;for(var i=0;i<d.length;i+=16){s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];n++}return s/n/255}
function logoLum(img){var c=document.createElement('canvas');c.width=80;c.height=Math.max(1,Math.round(80*img.height/img.width));var x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);var d=x.getImageData(0,0,c.width,c.height).data,s=0,n=0;for(var i=0;i<d.length;i+=4)if(d[i+3]>140){s+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];n++}return n?s/n/255:.5}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
var ICO={ph:'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',ad:'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z',wa:'M3 21l1.6-4.6A9 9 0 1 1 8 19.6L3 21z'};
function icon(ctx,k,cx,cy,r,bg,fg){ctx.save();ctx.fillStyle=bg;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.strokeStyle=fg;ctx.lineWidth=2.2;ctx.lineCap=ctx.lineJoin='round';var s=r*.5;ctx.translate(cx-s*1.05,cy-s*1.08);ctx.scale(s*2.1/24,s*2.1/24);ctx.stroke(new Path2D(ICO[k]));
 if(k==='ad'){ctx.beginPath();ctx.arc(12,10,3,0,7);ctx.stroke()}if(k==='wa'){ctx.lineWidth=1.9;ctx.stroke(new Path2D('M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1.2-1.6-2-1-1 1c-1.2-.5-2.1-1.4-2.6-2.6l1-1-1-2L9 8.5'))}ctx.restore()}
function fmtPh(p){p=String(p||'').replace(/\D/g,'').slice(-10);return p?'+91 '+p.slice(0,5)+' '+p.slice(5):''}

/* draw the uploaded image: contain-fit by default, empty edges filled by stretching the image's own edges (soft) */
function edgeCols(img){var c=document.createElement('canvas'),n=48;c.width=n;c.height=n;var x=c.getContext('2d');x.drawImage(img,0,0,n,n);var d=x.getImageData(0,0,n,n).data;
 function avg(x0,y0,x1,y1){var r=0,g=0,b=0,k=0;for(var y=y0;y<y1;y++)for(var i=x0;i<x1;i++){var p=(y*n+i)*4;r+=d[p];g+=d[p+1];b+=d[p+2];k++}return 'rgb('+Math.round(r/k)+','+Math.round(g/k)+','+Math.round(b/k)+')'}
 return {t:avg(0,0,n,2),b:avg(0,n-2,n,n),l:avg(0,0,2,n),r:avg(n-2,0,n,n)}}
function drawPhoto(ctx,img,size,yoff){
 var con=Math.min(W/img.width,H/img.height),sc=con*size/100,dw=img.width*sc,dh=img.height*sc,dx=(W-dw)/2,dy=(H-dh)/2+H*yoff/100;
 var gL=dx>0.5,gR=dx+dw<W-0.5,gT=dy>0.5,gB=dy+dh<H-0.5;
 if(!(gL||gR||gT||gB)){ctx.drawImage(img,dx,dy,dw,dh);return}
 var E=edgeCols(img);ctx.fillStyle=E.t;ctx.fillRect(0,0,W,Math.max(0,dy)+2);ctx.fillStyle=E.b;ctx.fillRect(0,Math.min(H,dy+dh)-2,W,H);
 ctx.fillStyle=E.l;ctx.fillRect(0,Math.max(0,dy),Math.max(0,dx)+2,Math.min(H,dy+dh)-Math.max(0,dy));ctx.fillStyle=E.r;ctx.fillRect(Math.min(W,dx+dw)-2,Math.max(0,dy),W,Math.min(H,dy+dh)-Math.max(0,dy));
 if(gT&&!gB&&!gL&&!gR||gB&&!gT){}
 var o=document.createElement('canvas');o.width=Math.ceil(dw);o.height=Math.ceil(dh);var ox=o.getContext('2d');ox.drawImage(img,0,0,dw,dh);ox.globalCompositeOperation='destination-in';
 var Fv=Math.min(90*U,Math.min(dw,dh)*.07),g1=ox.createLinearGradient(0,0,dw,0);g1.addColorStop(0,gL?'rgba(0,0,0,0)':'#000');g1.addColorStop(Fv/dw,'#000');g1.addColorStop(1-Fv/dw,'#000');g1.addColorStop(1,gR?'rgba(0,0,0,0)':'#000');ox.fillStyle=g1;ox.fillRect(0,0,dw,dh);
 var g2=ox.createLinearGradient(0,0,0,dh);g2.addColorStop(0,gT?'rgba(0,0,0,0)':'#000');g2.addColorStop(Fv/dh,'#000');g2.addColorStop(1-Fv/dh,'#000');g2.addColorStop(1,gB?'rgba(0,0,0,0)':'#000');ox.fillStyle=g2;ox.fillRect(0,0,dw,dh);
 ctx.drawImage(o,dx,dy)}

function drawLogo(ctx,L,pos,k,mode,yo){if(!L)return;var bw=Math.min(470*k,W*.36*k),bh=Math.min(170*k,H*.12*k),s=Math.min(bw/L.width,bh/L.height),lw=L.width*s,lh=L.height*s,m=78,lx=pos==='left'?m:pos==='right'?W-m-lw:(W-lw)/2,ly=Math.max(20,76+H*(yo||0)/100);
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

/* ---------------- footer layouts 2 & 3: Number + QR + Address · slim Number + Address ---------------- */
function pal(C){var cols=[C.A,C.B].sort(function(a,b){return lumOf(hexRGB(a))-lumOf(hexRGB(b))}),base=hexRGB(cols[0]);if(lumOf(base)>.42)base=base.map(function(v){return Math.round(v*.32)});
 var deep=base.map(function(v){return Math.round(v*.55)}),accR=hexRGB(cols[1]),ok=Math.abs(lumOf(accR)-lumOf(base))>.16&&lumOf(accR)>.18,acc=ok?cols[1]:'#ffffff';
 return {base:base,deep:deep,acc:acc,accFg:lumOf(ok?accR:[255,255,255])>.62?rgba(deep,1):'#fff',ok:ok}}
var QRC={};
function qrCanvas(text){if(QRC[text])return QRC[text];if(typeof qrcode!=='function')return null;var q=qrcode(0,'M');q.addData(text);q.make();var n=q.getModuleCount(),c=document.createElement('canvas'),s=8;c.width=c.height=n*s;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#111';
 for(var r=0;r<n;r++)for(var cc=0;cc<n;cc++)if(q.isDark(r,cc))x.fillRect(cc*s,r*s,s,s);return QRC[text]=c}
function fitText(ctx,t,weight,size,max,F){var sz=size;ctx.font=weight+' '+sz+'px '+F;while(ctx.measureText(t).width>max&&sz>size*.62){sz-=1;ctx.font=weight+' '+sz+'px '+F}
 if(ctx.measureText(t).width>max){while(t.length>4&&ctx.measureText(t+'…').width>max)t=t.slice(0,-1);t=t.replace(/[\s,]+$/,'')+'…'}return {t:t,s:sz}}
function wrap2(ctx,t,font,w){ctx.font=font;var ws=t.split(/\s+/),L=[''],i=0;ws.forEach(function(x){var tr=L[i]?L[i]+' '+x:x;if(ctx.measureText(tr).width>w&&L[i]&&i<1){i++;L[i]=x}else L[i]=tr});
 if(ctx.measureText(L[L.length-1]).width>w){var l=L[L.length-1];while(l.length>4&&ctx.measureText(l+'…').width>w)l=l.slice(0,-1);L[L.length-1]=l+'…'}return L}
function drawFooterQR(ctx,C,k){var P=pal(C),F='"Plus Jakarta Sans",system-ui,sans-serif',LS=function(v){if('letterSpacing' in ctx)ctx.letterSpacing=v};LS('0px');
 var m=54,ch=Math.round(176*k),cw=W-m*2,cx=m,cy=H-m*.85-ch,r=26*k,pad=26*k,tile=ch-pad*1.3,qx=cx+cw-pad*.65-tile,qy=cy+(ch-tile)/2;
 ctx.save();ctx.shadowColor='rgba(0,0,0,.38)';ctx.shadowBlur=40;ctx.shadowOffsetY=14;var g=ctx.createLinearGradient(cx,cy,cx+cw,cy+ch);g.addColorStop(0,rgba(P.base,.97));g.addColorStop(1,rgba(P.deep,.97));ctx.fillStyle=g;rr(ctx,cx,cy,cw,ch,r);ctx.fill();ctx.restore();
 ctx.save();ctx.strokeStyle='rgba(255,255,255,.15)';ctx.lineWidth=1.5;rr(ctx,cx+.75,cy+.75,cw-1.5,ch-1.5,r-1);ctx.stroke();ctx.restore();
 ctx.fillStyle=P.acc;rr(ctx,cx+pad,cy-3*k,70*k,6*k,3*k);ctx.fill();
 // QR tile
 ctx.fillStyle='#fff';rr(ctx,qx,qy,tile,tile,16*k);ctx.fill();var q=qrCanvas('https://wa.me/91'+String(C.wa||C.phone||'').replace(/\D/g,'').slice(-10)),lab=15*k,qs=tile-lab-22*k;
 if(q){ctx.imageSmoothingEnabled=false;ctx.drawImage(q,qx+(tile-qs)/2,qy+9*k,qs,qs);ctx.imageSmoothingEnabled=true}
 var lt='SCAN · WHATSAPP',ls2=lab;LS('0px');ctx.font='800 '+ls2+'px '+F;while(ctx.measureText(lt).width+lt.length*1*k>tile-14*k&&ls2>7){ls2-=.5;ctx.font='800 '+ls2+'px '+F}ctx.fillStyle=rgba(P.deep,1);ctx.textAlign='center';ctx.textBaseline='alphabetic';LS((1*k)+'px');ctx.fillText(lt,qx+tile/2,qy+tile-9*k);LS('0px');
 // text side
 var tx=cx+pad,tw=qx-tx-pad*.9,ir=24*k,ph=fmtPh(C.phone),ad=String(C.addr||'').trim();ctx.textAlign='left';ctx.textBaseline='middle';
 var y1=cy+ch*.34;icon(ctx,'ph',tx+ir,y1,ir,P.acc,P.accFg);var f1=fitText(ctx,ph,'800',40*k,tw-ir*2-16*k,F);ctx.fillStyle='#fff';ctx.fillText(f1.t,tx+ir*2+16*k,y1);
 var y2=cy+ch*.72,ir2=20*k;icon(ctx,'ad',tx+ir,y2,ir2,'rgba(255,255,255,.16)','#fff');var font='600 '+(23*k)+'px '+F,L=wrap2(ctx,ad,font,tw-ir*2-16*k),lh=29*k;
 ctx.font=font;ctx.fillStyle='rgba(255,255,255,.88)';L.forEach(function(l,i){ctx.fillText(l,tx+ir*2+16*k,y2+(i-(L.length-1)/2)*lh)});ctx.textBaseline='alphabetic'}
function drawFooterSlim(ctx,C,k){var P=pal(C),F='"Plus Jakarta Sans",system-ui,sans-serif';if('letterSpacing' in ctx)ctx.letterSpacing='0px';
 var bh=Math.round(70*k),by=H-bh,g=ctx.createLinearGradient(0,by,W,H);g.addColorStop(0,rgba(P.base,.96));g.addColorStop(1,rgba(P.deep,.96));ctx.fillStyle=g;ctx.fillRect(0,by,W,bh);ctx.fillStyle=P.acc;ctx.fillRect(0,by,W,Math.max(2,3*k));
 var ir=17*k,gp=11*k,sp=26*k,ph=fmtPh(C.phone),ad=String(C.addr||'').trim(),maxW=W-90,cy=by+bh/2+1;ctx.textBaseline='middle';
 ctx.font='800 '+(25*k)+'px '+F;var pw=ctx.measureText(ph).width,left=ir*2+gp+pw,room=maxW-left-sp*2-2-ir*2-gp,fa=fitText(ctx,ad,'600',21*k,room,F),aw=ctx.measureText(fa.t).width,tot=left+sp*2+2+ir*2+gp+aw,x=(W-tot)/2;
 icon(ctx,'ph',x+ir,cy,ir,P.acc,P.accFg);ctx.font='800 '+(25*k)+'px '+F;ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(ph,x+ir*2+gp,cy);x+=left+sp;
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,cy-bh*.24,2,bh*.48);x+=2+sp;
 icon(ctx,'ad',x+ir,cy,ir,'rgba(255,255,255,.16)','#fff');ctx.font='600 '+fa.s+'px '+F;ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillText(fa.t,x+ir*2+gp,cy);ctx.textBaseline='alphabetic'}

/* ---------------- footers v3: clean, designer-made ---------------- */
var LICO={ph:ICO.ph,ad:'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z',wa:'M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.3z'};
function lineIcon(ctx,k,cx,cy,sz,col){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.lineCap=ctx.lineJoin='round';ctx.translate(cx-sz/2,cy-sz/2);ctx.scale(sz/24,sz/24);ctx.stroke(new Path2D(LICO[k]));
 if(k==='ad'){ctx.beginPath();ctx.arc(12,10,3,0,7);ctx.stroke()}if(k==='wa'){ctx.lineWidth=1.7;ctx.stroke(new Path2D('M9 8.6c0 3.5 2.9 6.4 6.4 6.4l1.1-1.5-1.9-1-.9.9c-1.1-.5-2-1.4-2.5-2.5l.9-.9-1-1.9L9 8.6'))}ctx.restore()}
function numOf(C,S){return S.num==='wa'?{k:'wa',t:fmtPh(C.wa||C.phone)}:{k:'ph',t:fmtPh(C.phone)}}
var FF='"Plus Jakarta Sans",system-ui,sans-serif';
function glass(ctx,x,y,w,h,r,tint){var src=ctx.canvas,t=document.createElement('canvas');t.width=src.width;t.height=src.height;var tx=t.getContext('2d');tx.filter='blur('+Math.round(26*U)+'px)';tx.drawImage(src,0,0);
 ctx.save();rr(ctx,x,y,w,h,r);ctx.clip();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(t,0,0);ctx.restore();ctx.fillStyle=tint;ctx.fillRect(x,y,w,h);ctx.restore();ctx.save();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.5;rr(ctx,x+.75,y+.75,w-1.5,h-1.5,r);ctx.stroke();ctx.restore()}
/* row: number | address, returns needed width; draws when d=true */
function contactRow(ctx,k,num,ad,x,cy,maxW,col,sub,d){var is=26*k,g=12*k,sp=30*k,f1=34*k,f2=23*k;
 ctx.font='700 '+f1+'px '+FF;var nw=ctx.measureText(num.t).width,left=is+g+nw,room=Math.max(120,maxW-left-sp*2-1-is-g),fa=fitText(ctx,ad,'500',f2,room,FF),aw=ctx.measureText(fa.t).width,tot=left+(ad?sp*2+1+is+g+aw:0);
 if(!d)return tot;var X=x;ctx.textAlign='left';ctx.textBaseline='middle';lineIcon(ctx,num.k,X+is/2,cy,is,col);ctx.font='700 '+f1+'px '+FF;ctx.fillStyle=col;ctx.fillText(num.t,X+is+g,cy+1);X+=left;
 if(ad){X+=sp;ctx.fillStyle=sub;ctx.globalAlpha=.45;ctx.fillRect(X,cy-18*k,1.5,36*k);ctx.globalAlpha=1;X+=1+sp;lineIcon(ctx,'ad',X+is/2,cy,is*.92,sub);ctx.font='500 '+fa.s+'px '+FF;ctx.fillStyle=sub;ctx.fillText(fa.t,X+is+g,cy+1)}
 ctx.textBaseline='alphabetic';return tot}
function ftGlass(ctx,C,S,k){var num=numOf(C,S),ad=String(C.addr||'').trim(),padX=34*k,h=88*k,maxW=W-120;var tw=contactRow(ctx,k,num,ad,0,0,maxW-padX*2,'#fff','#fff',false),w=tw+padX*2,x=(W-w)/2,y=H-52*k-h;
 glass(ctx,x,y,w,h,h/2,'rgba(12,12,16,.42)');contactRow(ctx,k,num,ad,x+padX,y+h/2,maxW-padX*2,'#fff','rgba(255,255,255,.9)',true)}
function ftStrip(ctx,C,S,k){var P=pal(C),num=numOf(C,S),ad=String(C.addr||'').trim(),h=104*k,y=H-h;ctx.fillStyle=rgba(P.base,1);ctx.fillRect(0,y,W,h);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(0,y,W,1.5);
 var tw=contactRow(ctx,k,num,ad,0,0,W-120,'#fff','#fff',false);contactRow(ctx,k,num,ad,(W-tw)/2,y+h/2,W-120,'#fff','rgba(255,255,255,.88)',true)}
function ftSlim(ctx,C,S,k){var P=pal(C),num=numOf(C,S),ad=String(C.addr||'').trim(),h=62*k,y=H-h,kk=k*.72;ctx.fillStyle=rgba(P.base,1);ctx.fillRect(0,y,W,h);
 var tw=contactRow(ctx,kk,num,ad,0,0,W-100,'#fff','#fff',false);contactRow(ctx,kk,num,ad,(W-tw)/2,y+h/2,W-100,'#fff','rgba(255,255,255,.88)',true)}
function ftQR(ctx,C,S,k){var num=numOf(C,S),ad=String(C.addr||'').trim(),h=150*k,m=60,w=W-m*2,x=m,y=H-50*k-h,r=30*k,pad=22*k;glass(ctx,x,y,w,h,r,'rgba(12,12,16,.46)');
 var tile=h-pad*2,qx=x+w-pad-tile,qy=y+pad;ctx.fillStyle='#fff';rr(ctx,qx,qy,tile,tile,14*k);ctx.fill();var q=qrCanvas('https://wa.me/91'+String(C.wa||C.phone||'').replace(/\D/g,'').slice(-10)),qs=tile-16*k;
 if(q){ctx.imageSmoothingEnabled=false;ctx.drawImage(q,qx+8*k,qy+8*k,qs,qs);ctx.imageSmoothingEnabled=true}
 var tx=x+pad+8*k,tw=qx-tx-24*k,is=26*k,g=12*k;ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.font='600 '+(15*k)+'px '+FF;ctx.fillStyle='rgba(255,255,255,.6)';if('letterSpacing' in ctx)ctx.letterSpacing=(2.5*k)+'px';ctx.fillText('SCAN · WHATSAPP KARO',tx,y+pad+10*k);if('letterSpacing' in ctx)ctx.letterSpacing='0px';
 var y1=y+h*.47;lineIcon(ctx,num.k,tx+is/2,y1,is,'#fff');var f1=fitText(ctx,num.t,'700',36*k,tw-is-g,FF);ctx.fillStyle='#fff';ctx.fillText(f1.t,tx+is+g,y1+1);
 var y2=y+h*.78;lineIcon(ctx,'ad',tx+is/2,y2,is*.9,'rgba(255,255,255,.9)');var fa=fitText(ctx,ad,'500',22*k,tw-is-g,FF);ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillText(fa.t,tx+is+g,y2+1);ctx.textBaseline='alphabetic'}
function balance2(ctx,t,font){ctx.font=font;var w=t.split(/\s+/);if(w.length<2)return [t];var best=null;for(var i=1;i<w.length;i++){var A=w.slice(0,i).join(' '),B=w.slice(i).join(' '),m=Math.max(ctx.measureText(A).width,ctx.measureText(B).width);if(!best||m<best.m)best={m:m,L:[A.replace(/,$/,','),B]}}return best.L}
function ftLogo(ctx,C,S,k,L){var num=numOf(C,S),ad=String(C.addr||'').trim(),maxW=W-110,h=104*k,pad=12*k,sp=24*k,is=24*k,g=10*k;
 var f1=32*k,f2=21*k,lines,aw,nw,lb,lbw,tot;
 for(var t=0;t<14;t++){var bh=h-pad*2,inner=bh-22*k;lbw=0;if(L){var s2=Math.min(210*k/L.width,inner/L.height);lb={w:L.width*s2,h:L.height*s2};lbw=lb.w+26*k}
  ctx.font='700 '+f1+'px '+FF;nw=is+g+ctx.measureText(num.t).width;var font='500 '+f2+'px '+FF;ctx.font=font;lines=[ad];aw=ctx.measureText(ad).width;
  var fixed=pad+lbw+(lbw?sp*2+1.5:sp)+nw+sp*2+1.5+is+g+pad*1.6;if(fixed+aw>maxW&&ad){lines=balance2(ctx,ad,font);aw=Math.max.apply(null,lines.map(function(l){return ctx.measureText(l).width}))}
  tot=fixed+aw;if(tot<=maxW)break;f1*=.95;f2*=.95;k*=.97;h=104*k;pad=12*k;sp=24*k;is=24*k;g=10*k}
 var x=(W-tot)/2,y=H-50*k-h,r=Math.min(h/2,30*k);glass(ctx,x,y,tot,h,r,'rgba(12,12,16,.42)');
 var X=x+pad,cy=y+h/2;ctx.textAlign='left';ctx.textBaseline='middle';
 if(L){var bh2=h-pad*2;ctx.fillStyle='#fff';rr(ctx,X,y+pad,lbw,bh2,Math.min(18*k,r-pad));ctx.fill();ctx.drawImage(L,X+(lbw-lb.w)/2,y+pad+(bh2-lb.h)/2,lb.w,lb.h);X+=lbw+sp;
  ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(X,cy-h*.26,1.5,h*.52);X+=1.5+sp}else X+=sp-pad;
 lineIcon(ctx,num.k,X+is/2,cy,is,'#fff');ctx.font='700 '+f1+'px '+FF;ctx.fillStyle='#fff';ctx.fillText(num.t,X+is+g,cy+1);X+=nw+sp;
 if(ad){ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(X,cy-h*.26,1.5,h*.52);X+=1.5+sp;lineIcon(ctx,'ad',X+is/2,cy,is*.92,'rgba(255,255,255,.9)');ctx.font='500 '+f2+'px '+FF;ctx.fillStyle='rgba(255,255,255,.9)';var lh=f2*1.32;
  lines.forEach(function(l,i){ctx.fillText(l,X+is+g,cy+1+(i-(lines.length-1)/2)*lh)})}
 ctx.textBaseline='alphabetic'}

/* ---------------- state ---------------- */
var C=null,LOGO=null,IMG=null,ITEMS=[],SLIDES=[];
var S=Object.assign({sel:[],cat:'',write:'ai',ang:'spot',lay:'hero',idea:'auto',sys:'brand',cdc:'A',cdd:0,vis:'product',bg:'auto',price:'',align:'center',lang:'en',h:'',k:['','',''],size:100,y:0,logoK:100,footK:100,logoMode:'auto',foot:'band',content:'ca',fl:'glass',num:'ph',logoY:0,fmt:'post',slide:0,cfoot:'last'},ls.get('s2')||{});
function save(){var o={};['sel','cat','write','ang','lay','vis','bg','idea','sys','cdc','cdd','price','align','lang','h','k','logoK','footK','logoMode','foot','content','fl','num','fmt','cfoot'].forEach(function(k){o[k]=S[k]});ls.set('s2',o)}
function cats(){var o=[];ITEMS.forEach(function(x){if(o.indexOf(x.c)<0)o.push(x.c)});return o}
function byName(n){return ITEMS.filter(function(x){return x.n===n})[0]}
function layOf(){return LAY.filter(function(x){return x.k===S.lay})[0]||LAY[0]}
function chosen(){var L=S.sel.map(byName).filter(Boolean);if(!L.length)L=[ITEMS[0]];
 if(S.sys==='flyer'&&layOf().m===1)L=L.slice(0,1);return L}
function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2800)}
function seg(sel,v){var b=document.querySelectorAll(sel+' button');for(var i=0;i<b.length;i++)b[i].classList.toggle('on',b[i].dataset.v===v)}
function promptNow(){var it=chosen(),s=Object.assign({},S);if(!S._art)S._art=pick(ART);s._art=S._art;if(s.idea==='auto'){if(!S._aid)S._aid=pick(IDEA).k;s.idea=S._aid}if(s.bg==='auto'){if(!S._abg)S._abg=pick(['brand','brand','dark','tint','scene','duo']);s.bg=S._abg}
 if(s.write==='me'){if(!String(s.h).trim())s.write='ai';else if(!s.k.every(function(v){return String(v).trim()}))s.k=s.k.map(function(v){return String(v).trim()||'(write a fitting short point)'})}
 var out=s.sys==='flyer'?buildPrompt(C,s,it):buildBrand(C,s,it);if(F_().multi){var L=LANG[s.lang]||LANG.en;out=out.replace(/\n\n/,'\n'+carouselBlock(L).join('\n')+'\n')}return out.replace(/\n{3,}/g,'\n\n')}

/* ---------------- render ---------------- */
function render(){
 var ff=F_();$('#fmts').innerHTML=FMT.map(function(f){var r=f.ic[0]/f.ic[1],w=r>=1?30:Math.round(30*r),h=r>=1?Math.round(30/r):30;return '<button class="fm'+(f.k===ff.k?' on':'')+'" data-f="'+f.k+'"><span class="fr"><i style="width:'+w+'px;height:'+h+'px"></i></span><b>'+esc(f.n)+'</b><small>'+esc(f.s)+'</small></button>'}).join('');
 $('#fmtNote').innerHTML=ff.multi?'📚 ChatGPT pehle <b>slide 1</b> banayega. Phir usi chat mein <b>NEXT</b> likhte jao — 5 slides ek hi style mein.':ff.mm?'🖨 Print ke liye: aakhir mein <b>PDF</b> milega — exact size, cutting ke liye extra kinara (bleed) ke saath.':ff.st?'📱 Upar-neeche ka hissa Instagram/WhatsApp ke buttons ke liye safe chhoda jayega.':'';
 var cs=cats();if(cs.indexOf(S.cat)<0)S.cat=cs[0];
 $('#ctab').innerHTML=cs.map(function(c){var n=ITEMS.filter(function(x){return x.c===c&&S.sel.indexOf(x.n)>=0}).length;return '<button class="ct'+(c===S.cat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+(n?' <i>'+n+'</i>':'')+'</button>'}).join('');
 $('#items').innerHTML=ITEMS.filter(function(x){return x.c===S.cat}).map(function(x){var on=S.sel.indexOf(x.n)>=0;return '<button class="it'+(on?' on':'')+'" data-n="'+esc(x.n)+'">'+(on?'✓ ':'')+esc(x.n)+'</button>'}).join('');
 var ac=document.querySelector('#ctab .ct.on');if(ac)ac.parentNode.scrollLeft=ac.offsetLeft-ac.parentNode.offsetLeft-20;
 var it=chosen();$('#picked').innerHTML='<b>Post mein:</b> '+it.map(function(x){return esc(x.n)}).join(' · ')+(S.sys==='flyer'&&layOf().m>1&&S.sel.length<2?' <small>(isi product ke 3–4 styles dikhenge)</small>':'');
 seg('#sWrite',S.write);$('#meBox').hidden=S.write!=='me';$('#hl').value=S.h;['k0','k1','k2'].forEach(function(id,i){$('#'+id).value=S.k[i]||''});$('#kRow').hidden=it.length>1;$('#pr').value=S.price;
 $('#angs').innerHTML=ANG.map(function(a){return '<button class="ag'+(a.k===S.ang?' on':'')+'" data-a="'+a.k+'"><b>'+esc(a.n)+'</b><small>'+esc(a.s)+'</small></button>'}).join('');
 $('#lays').innerHTML=LAY.map(function(l){return '<button class="ly'+(l.k===S.lay?' on':'')+'" data-l="'+l.k+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">'+l.ic+'</svg><b>'+esc(l.n)+'</b>'+(l.m>1?'<small>3–4 items</small>':'')+'</button>'}).join('');
 $('#ideas').innerHTML='<button class="ag'+(S.idea==='auto'?' on':'')+'" data-i="auto"><b>✨ Auto</b><small>Har baar naya idea</small></button>'+IDEA.map(function(x){return '<button class="ag'+(x.k===S.idea?' on':'')+'" data-i="'+x.k+'"><b>'+esc(x.n)+'</b><small>'+esc(x.s)+'</small></button>'}).join('');
 seg('#sSys',S.sys);$('#brandBox').hidden=S.sys!=='brand';$('#flyBox').hidden=S.sys!=='flyer';
 var cc=CDS.filter(function(x){return x.k===S.cdc})[0]||CDS[0];
 $('#cdcs').innerHTML=CDS.map(function(c){return '<button class="ag'+(c.k===cc.k?' on':'')+'" data-cd="'+c.k+'"><b>'+c.k+' · '+esc(c.n)+'</b><small>'+esc(c.s)+'</small></button>'}).join('');
 $('#cdds').innerHTML=cc.o.map(function(o,i){return '<button class="it'+(i===(S.cdd%cc.o.length)?' on':'')+'" data-dd="'+i+'">'+(i+1)+'. '+esc(o)+'</button>'}).join('');
 seg('#sVis',S.vis);seg('#sBg',S.bg);seg('#sAl',S.align);seg('#sLang',S.lang);
 $('#prm').value=promptNow();renderEdit()}
function renderEdit(){
 var ff=F_();$('#fi').multiple=!!ff.multi;$('#dropT').textContent=ff.multi?'CHATGPT KI 5 SLIDES YAHAN DAALO':'CHATGPT WALI IMAGE YAHAN DAALO';$('#dropS').textContent=ff.multi?'Saari slides ek saath chuno (kram se)':'Tap karke gallery se chuno';
 var has=!!curImg();$('#edit').hidden=!has;$('#drop').classList.toggle('has',has);if(!has)return;setFmt();
 $('#slideBox').hidden=!ff.multi;if(ff.multi){$('#slides').innerHTML=SLIDES.map(function(im,i){return '<button class="sl'+(i===(S.slide||0)?' on':'')+'" data-s="'+i+'">'+(i+1)+'</button>'}).join('');seg('#sCF',S.cfoot)}
 $('#svP').textContent=ff.multi?'⬇ SAARI SLIDES SAVE':ff.mm?'⬇ PRINT PDF':'⬇ SAVE';$('#svS').hidden=!(ff.multi||ff.mm);$('#svS').textContent=ff.multi?'⬇ SIRF YEH SLIDE':'⬇ JPG BHI';
 seg('#sPos',S.align);seg('#sLogo',S.logoMode);if(['glass','strip','slim','logo','none'].indexOf(S.fl)<0)S.fl='glass';seg('#sFL',S.fl);seg('#sNum',S.num);$('#logoBox').hidden=S.fl==='logo';
 [['rSize','size','vSize',''],['rY','y','vY','±'],['rLY','logoY','vLY','±'],['rLogo','logoK','vLogo',''],['rFoot','footK','vFoot','']].forEach(function(a){$('#'+a[0]).value=S[a[1]];$('#'+a[2]).textContent=(a[3]&&S[a[1]]>0?'+':'')+S[a[1]]+'%'});
 draw();cap()}
var busy=false,again=false;
function draw(){if(busy){again=true;return}busy=true;requestAnimationFrame(function(){try{var cv=$('#cv'),ctx=cv.getContext('2d',{willReadFrequently:true});compose(ctx)}catch(e){console.error(e)}busy=false;if(again){again=false;draw()}})}
function curImg(){return F_().multi?(SLIDES[S.slide||0]||SLIDES[0]):IMG}
function compose(ctx,idx){var f=F_(),im=idx==null?curImg():SLIDES[idx];setFmt();realWH();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);if(!im){return}
 drawPhoto(ctx,im,S.size,S.y);logWH();ctx.setTransform(U,0,0,U,0,0);
 var last=idx==null?(S.slide||0)===SLIDES.length-1:idx===SLIDES.length-1,fl=S.fl;if(f.multi&&S.cfoot!=='all'&&!last)fl='none';
 var fk=S.footK/100,yo=S.logoY+(f.st||0)*100;if(fl!=='logo')drawLogo(ctx,LOGO,S.align,S.logoK/100*(f.multi&&!last?0.8:1),S.logoMode,yo);
 ctx.save();ctx.translate(0,-(f.sb||0)*H);if(fl==='slim')ftSlim(ctx,C,S,fk);else if(fl==='strip')ftStrip(ctx,C,S,fk);else if(fl==='logo')ftLogo(ctx,C,S,fk,LOGO);else if(fl==='glass')ftGlass(ctx,C,S,fk);ctx.restore();
 ctx.setTransform(1,0,0,1,0,0);realWH()}
function cap(){var it=chosen(),city=(String(C.addr).match(/Navsari|Surat|Vapi|Valsad|Bilimora|Bardoli/g)||['Navsari']).filter(function(v,i,a){return a.indexOf(v)===i});
 var tag=function(w){return '#'+w.replace(/[^A-Za-z0-9]/g,'')};
 var tags=[tag(C.biz)].concat(city.map(tag)).concat(it.map(function(x){return tag(x.n.split(/[,(&]/)[0].trim().split(' ').slice(0,3).join(''))})).concat([tag(it[0].c)]);
 var head=S.write==='me'&&S.h?S.h:it.length>1?it[0].c+' — sab ek jagah':it[0].n;
 $('#cap').value=head+' ✨\n\n'+(it.length>1?it.map(function(x){return '✅ '+x.n}).join('\n'):(S.write==='me'&&S.k[0]?S.k.filter(Boolean).map(function(k){return '✅ '+k}).join('\n'):'✅ '+it[0].n))+(S.price?'\n🔥 '+S.price:'')+'\n\n'+C.biz+'\n📞 '+fmtPh(C.phone)+(C.wa&&C.wa!==C.phone?'\n💬 WhatsApp '+fmtPh(C.wa):'')+'\n📍 '+C.addr+'\n\n'+tags.filter(function(v,i,a){return a.indexOf(v)===i}).join(' ')}

function jpg(cv,name){return new Promise(function(ok){cv.toBlob(function(b){ok(new File([b],name,{type:'image/jpeg'}))},'image/jpeg',.93)})}
function fname(t){t=t||F_().k;return (C.biz+'-'+chosen()[0].n).replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').slice(0,60)+'-'+t+'.jpg'}
function giveFile(f,share){var can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
 if(share||IOS){if(can){navigator.share({files:[f]}).catch(function(){});if(!share)toast('Neeche "Save Image" dabaiye');return}}
 var a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast('Phone mein save ho gayi ✓')}
function surprise(){var x=pick(ITEMS);S.cat=x.c;S.ang=pick(ANG).k;var multi=S.sys==='flyer'&&(S.ang==='range'||Math.random()<.25);S.lay=pick(LAY.filter(function(l){return multi?l.m>1:l.m===1})).k;if(S.sys!=='flyer')S.lay='hero';
 S.sel=multi?ITEMS.filter(function(y){return y.c===x.c}).sort(function(){return Math.random()-.5}).slice(0,3).map(function(y){return y.n}):[x.n];
 if(x.h){S.h=x.h;S.k=x.k.slice()}S.vis=S.lay==='life'?'human':pick(['product','product','both']);S.align=pick(['left','center','right']);S._abg=null;S._aid=null;S._art=null;S.cdc=pick(CDS).k;S.cdd=Math.floor(Math.random()*20)}

function slideFile(i){var c=document.createElement('canvas');c.width=RW;c.height=RH;compose(c.getContext('2d'),i);return jpg(c,fname('slide'+(i+1)))}
function saveAll(share){if(!SLIDES.length)return;toast('Slides ban rahi hain…');var P=SLIDES.map(function(_,i){return slideFile(i)});Promise.all(P).then(function(files){draw();var can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:files}))}catch(e){}
 if((share||IOS)&&can){navigator.share({files:files}).catch(function(){});return}
 files.forEach(function(f,i){setTimeout(function(){var a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)},i*600)});toast(files.length+' slides save ho rahi hain ✓')})}
function loadJs(src){return new Promise(function(ok,no){if(window.jspdf)return ok();var sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
function savePDF(){var f=F_();toast('PDF ban rahi hai…');loadJs(ROOT+'p10/poststudio/jspdf.js?v=1').then(function(){
 var b=f.bl||0,slug=f.mm[0]<500?8:0,pw=f.mm[0]+b*2+slug*2,ph=f.mm[1]+b*2+slug*2,doc=new window.jspdf.jsPDF({unit:'mm',format:[pw,ph],orientation:pw>ph?'landscape':'portrait',compress:true});
 doc.addImage($('#cv').toDataURL('image/jpeg',.92),'JPEG',slug,slug,f.mm[0]+b*2,f.mm[1]+b*2);
 if(slug){doc.setLineWidth(.25);doc.setDrawColor(0);var x0=slug+b,y0=slug+b,x1=x0+f.mm[0],y1=y0+f.mm[1],L=5;[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].forEach(function(p){var sx=p[0]===x0?-1:1,sy=p[1]===y0?-1:1;doc.line(p[0]+sx*(b+1),p[1],p[0]+sx*(b+1+L),p[1]);doc.line(p[0],p[1]+sy*(b+1),p[0],p[1]+sy*(b+1+L))})}
 var blob=doc.output('blob'),file=new File([blob],fname(f.k).replace(/\.jpg$/,'.pdf'),{type:'application/pdf'});giveFile(file,false)}).catch(function(){toast('PDF nahi bani — internet check karo')})}

/* ---------------- events ---------------- */
function bind(){
 $('#fmts').addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b)return;S.fmt=b.dataset.f;var f=F_();S.size=100;S.y=0;S.slide=0;if(f.foot==='none')S.fl='none';else if(S.fl==='none')S.fl='glass';if(!f.multi&&SLIDES.length&&!IMG)IMG=SLIDES[0];save();render();toast(f.n+' chuna — prompt isi size ke liye ban gaya')});
 $('#slides').addEventListener('click',function(e){var b=e.target.closest('[data-s]');if(!b)return;S.slide=+b.dataset.s;renderEdit()});
 $('#sCF').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.cfoot=b.dataset.v;save();renderEdit()});
 $('#ctab').addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;S.cat=b.dataset.c;save();render()});
 $('#items').addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b)return;var n=b.dataset.n,i=S.sel.indexOf(n);
  if(i>=0)S.sel.splice(i,1);else{if(S.sel.length>=4){toast('Ek post mein 4 tak');return}S.sel.push(n)}
  if(S.sys==='flyer'&&S.sel.length>=2&&layOf().m===1)S.lay=Math.random()<.5?'grid':'menu';
  if(S.sys==='flyer'&&S.sel.length===1&&layOf().m>1)S.lay='hero';
  var x=byName(S.sel[0]);if(x&&x.h&&S.sel.length===1){S.h=x.h;S.k=x.k.slice()}
  save();render()});
 [['#sSys','sys'],['#sWrite','write'],['#sVis','vis'],['#sBg','bg'],['#sAl','align'],['#sLang','lang'],['#sPos','align'],['#sFL','fl'],['#sNum','num'],['#sLogo','logoMode']].forEach(function(a){$(a[0]).addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S[a[1]]=b.dataset.v;save();render()})});
 $('#ideas').addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(!b)return;S.idea=b.dataset.i;S._aid=null;S._art=null;save();render()});
 $('#newIdea').onclick=function(){S._aid=null;S._art=null;if(S.idea!=='auto')S.idea=pick(IDEA).k;S._abg=null;save();render();toast('Naya idea ✨ — prompt badal gaya')};
 $('#cdcs').addEventListener('click',function(e){var b=e.target.closest('[data-cd]');if(!b)return;S.cdc=b.dataset.cd;S.cdd=Math.floor(Math.random()*20);save();render()});
 $('#cdds').addEventListener('click',function(e){var b=e.target.closest('[data-dd]');if(!b)return;S.cdd=+b.dataset.dd;save();render()});
 $('#cdRnd').onclick=function(){S.cdd=Math.floor(Math.random()*20);save();render()};
 $('#angs').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;S.ang=b.dataset.a;if(S.ang==='range'&&layOf().m===1)S.lay='grid';save();render()});
 $('#lays').addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;S.lay=b.dataset.l;if(layOf().m===1&&S.sel.length>1)S.sel=S.sel.slice(0,1);if(S.lay==='life')S.vis='human';save();render()});
 ['hl','k0','k1','k2','pr'].forEach(function(id){$('#'+id).addEventListener('input',function(){S.h=$('#hl').value;S.k=[$('#k0').value,$('#k1').value,$('#k2').value];S.price=$('#pr').value;save();$('#prm').value=promptNow();if(IMG)cap()})});
 $('#surp').onclick=function(){surprise();save();render();toast('Naya product, naya design ✨')};
 $('#copy').onclick=function(){var t=$('#prm').value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Prompt copy ho gaya ✓ — ab ChatGPT mein paste karo')},function(){$('#prm').hidden=false;$('#prm').select();document.execCommand('copy');toast('Prompt copy ho gaya ✓')})};
 $('#showP').onclick=function(){$('#prm').hidden=!$('#prm').hidden};
 $('#fi').onchange=function(e){var fs=[].slice.call(e.target.files||[]);if(!fs.length)return;if(F_().multi)fs=fs.slice(0,5);else fs=fs.slice(0,1);Promise.all(fs.map(function(f){return loadImg(URL.createObjectURL(f))})).then(function(ims){if(F_().multi){SLIDES=ims;S.slide=0;IMG=ims[0];if(ims.length<5)toast(ims.length+' slide mili — 5 tak daal sakte ho')}else{IMG=ims[0];SLIDES=[ims[0]]}S.size=100;S.y=0;renderEdit();setTimeout(function(){$('#edit').scrollIntoView({behavior:'smooth',block:'start'})},60)})};
 [['#rSize','size','#vSize'],['#rY','y','#vY'],['#rLY','logoY','#vLY'],['#rLogo','logoK','#vLogo'],['#rFoot','footK','#vFoot']].forEach(function(a){$(a[0]).addEventListener('input',function(e){S[a[1]]=+e.target.value;$(a[2]).textContent=((a[1]==='y'||a[1]==='logoY')&&S[a[1]]>0?'+':'')+S[a[1]]+'%';save();draw()})});
 $('#rst').onclick=function(){S.size=100;S.y=0;S.logoK=100;S.footK=100;S.logoY=0;save();renderEdit()};
 $('#svP').onclick=function(){var f=F_();if(f.multi)return saveAll();if(f.mm)return savePDF();jpg($('#cv'),fname()).then(function(x){giveFile(x,false)})};
 $('#svS').onclick=function(){jpg($('#cv'),fname(F_().multi?'slide'+((S.slide||0)+1):'print')).then(function(x){giveFile(x,false)})};
 $('#shP').onclick=function(){if(F_().multi)return saveAll(true);jpg($('#cv'),fname()).then(function(x){giveFile(x,true)})};
 $('#cpC').onclick=function(){var t=$('#cap').value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Caption copy ✓')},function(){$('#cap').select();document.execCommand('copy');toast('Caption copy ✓')})};
}

/* ---------------- boot ---------------- */
Promise.all([
 fetch(ROOT+'p10/poststudio/clients.json',{cache:'no-cache'}).then(function(r){return r.json()}),
 fetch(ROOT+'p10/shubh/apps.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []}),
 fetch(ROOT+app+'/offer.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})
]).then(function(r){
 C=r[0][app];if(!C){$('#main').innerHTML='<div class="empty">Post Studio jald hi aapke liye taiyar hoga.</div>';return}
 ITEMS=(C.items&&C.items.length?C.items:(C.offers||[]).map(function(o){return {c:'Services',n:o.t,h:o.h,k:o.k}})).slice();
 var of=r[2]&&r[2].offer;if(of&&of.name){var cl=function(t){return String(t||'').replace(/\*\*/g,'').trim()},pts=((of.after&&of.after.l)||[]).map(cl).filter(function(t){return t&&t.length<=44}).slice(0,3);
  ITEMS.unshift({c:'⭐ Naya Offer',n:cl(of.name+(of.sub?' — '+of.sub:'')),h:cl((of.poster&&of.poster.t)||of.line||of.name).split('.')[0],k:pts.length===3?pts:['','','']})}
 S.sel=(S.sel||[]).filter(byName);
 if(!S.sel.length){surprise()}
 var a=(r[1]||[]).filter(function(x){return x.app===app})[0];
 $('#bn').textContent=C.biz;
 if(a&&a.logo)loadImg(ROOT+a.logo).then(function(im){LOGO=trimLogo(im);draw()}).catch(function(){});
 bind();render();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(IMG)draw()});
}).catch(function(e){console.error(e);$('#main').innerHTML='<div class="empty">Internet check karke dobara kholiye.</div>'});
})();
