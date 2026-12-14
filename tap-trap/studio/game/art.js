'use strict';
/* ================= TAP TRAP — ART (all original SVG) ================= */
const sv = (inner, vb = '0 0 100 100', cls = '') => `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${inner}</svg>`;
const COL = { purple: ['#ece2ff', '#9a6df5', '#5420cf'], blue: ['#e0f1ff', '#3b8cf6', '#1546b8'], green: ['#e2ffe9', '#2fcf6c', '#0e7a3a'], prism: ['#e8fdff', '#3ee6ff', '#ff6bd5'], diamond: ['#ffffff', '#bff4ff', '#5fb7ff'] };
const HL = '<ellipse cx="38" cy="33" rx="11" ry="6" fill="#fff" opacity=".6" transform="rotate(-25 38 33)"/>';
const SHADOW = '<ellipse cx="50" cy="92" rx="25" ry="5" fill="rgba(0,0,0,.28)"/>';
const HEART_P = 'M50 86C19 63 10 47 20 31 30 16 45 21 50 32 55 21 70 16 80 31 90 47 81 63 50 86Z';

function shapeEl(s, attrs, ins = 0) {
  if (s === 'square') return `<rect x="${17 + ins}" y="${17 + ins}" width="${66 - 2 * ins}" height="${66 - 2 * ins}" rx="${Math.max(4, 16 - ins / 2)}" ${attrs}/>`;
  if (s === 'diamond') { const a = 9 + ins, b = 91 - ins; return `<polygon points="50,${a} ${b},50 50,${b} ${a},50" stroke-linejoin="round" ${attrs}/>`; }
  return `<circle cx="50" cy="50" r="${36 - ins}" ${attrs}/>`;
}
function gemArt(s, c, skin = 'classic') {
  const C = COL[c] || COL.purple, f = `url(#g-${c})`, ow = 'stroke="rgba(255,255,255,.7)" stroke-width="2"';
  if (c === 'diamond') return `<polygon points="50,8 86,36 50,92 14,36" fill="url(#g-diamond)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 36H86M32 36L50 92L68 36M32 36L42 8M68 36L58 8" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>`;
  switch (skin) {
    case 'neon': return shapeEl(s, `fill="#1d0a52" stroke="${C[1]}" stroke-width="8"`) + shapeEl(s, `fill="none" stroke="${C[0]}" stroke-width="2.5"`) + `<circle cx="50" cy="50" r="10" fill="${C[1]}"/>`;
    case 'crystal': return shapeEl(s, `fill="${f}" ${ow}`) + `<g clip-path="url(#k-${s})" stroke="#fff" stroke-opacity=".45" stroke-width="2.5"><path d="M50 8V92M8 50H92M20 20L80 80M80 20L20 80"/></g>` + HL;
    case 'candy': return shapeEl(s, `fill="${f}" ${ow}`) + `<g clip-path="url(#k-${s})" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"><path d="M10 38Q50 14 90 38M10 56Q50 32 90 56M10 74Q50 50 90 74"/></g>`;
    case 'pixel': return shapeEl(s, `fill="${C[1]}" stroke="${C[2]}" stroke-width="7" shape-rendering="crispEdges"`) + `<rect x="32" y="30" width="10" height="10" fill="#fff" opacity=".8"/><rect x="44" y="30" width="6" height="6" fill="#fff" opacity=".6"/>`;
    case 'planet': return shapeEl(s, `fill="${f}" ${ow}`) + `<ellipse cx="50" cy="52" rx="47" ry="11" fill="none" stroke="${C[0]}" stroke-width="5" transform="rotate(-18 50 50)"/>` + HL;
    case 'galaxy': return shapeEl(s, `fill="${f}"`) + shapeEl(s, `fill="rgba(16,4,50,.55)" stroke="${C[1]}" stroke-width="4"`) + `<g fill="#fff"><circle cx="40" cy="40" r="2.5"/><circle cx="60" cy="52" r="1.8"/><circle cx="48" cy="64" r="2"/><circle cx="62" cy="36" r="1.4"/><circle cx="36" cy="58" r="1.4"/></g>`;
    case 'chrome': return shapeEl(s, `fill="url(#g-chrome)" stroke="${C[1]}" stroke-width="7"`) + HL;
    case 'xmas': return `<rect x="43" y="5" width="14" height="10" rx="3" fill="#dcd6ee"/>` + shapeEl(s, `fill="${f}" ${ow}`) + `<path d="M24 52Q37 42 50 52T76 52" stroke="#fff" stroke-width="4" fill="none" stroke-opacity=".8"/>` + HL;
    case 'season1': return shapeEl(s, `fill="url(#g-prism)" stroke="${C[1]}" stroke-width="8"`) + HL;
    default: return shapeEl(s, `fill="${f}" ${ow}`) + HL;
  }
}
const BOMB = (() => {
  const p = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = k % 2 ? 30 : 43; p.push((50 + Math.cos(a) * r).toFixed(1) + ',' + (55 + Math.sin(a) * r).toFixed(1)); }
  return `<polygon points="${p.join(' ')}" fill="#a10f2c"/><circle cx="50" cy="55" r="28" fill="url(#g-red)" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M61 30q7-13 18-12" stroke="#4a1020" stroke-width="5" fill="none" stroke-linecap="round"/><circle class="spark" cx="79" cy="18" r="7" fill="#ffe3e8"/><text x="50" y="68" font-family="Anton,Impact,sans-serif" font-size="34" fill="#fff" text-anchor="middle">!</text>`;
})();
const GIFT = `<rect x="18" y="38" width="64" height="48" rx="8" fill="url(#g-red)" stroke="#fff" stroke-width="2"/><rect x="14" y="28" width="72" height="16" rx="5" fill="#ff7a92" stroke="#fff" stroke-width="2"/><rect x="45" y="28" width="10" height="58" fill="#fff"/><path d="M50 28C40 12 26 18 34 28M50 28C60 12 74 18 66 28" stroke="#fff" stroke-width="5" fill="none"/>`;
const STOP = '<circle cx="50" cy="50" r="38" fill="#ff3b5c" stroke="#fff" stroke-width="4"/><rect x="25" y="43" width="50" height="14" rx="7" fill="#fff"/>';

/** Tile art. t = tile object. opts: ring (life ring), now (game clock), xray, hidden */
function tileArt(t, o = {}) {
  let a = SHADOW;
  if (o.hidden && !o.xray) a += `<circle cx="50" cy="50" r="38" fill="#2a0f6b" stroke="rgba(255,255,255,.35)" stroke-width="3"/><text x="50" y="64" font-family="Anton,Impact,sans-serif" font-size="40" fill="rgba(255,255,255,.55)" text-anchor="middle">?</text>`;
  else if (t.k === 'bomb') a += BOMB;
  else if (t.k === 'heart') a += `<path d="${HEART_P}" fill="url(#g-pink)" stroke="rgba(255,255,255,.75)" stroke-width="2"/>` + HL;
  else if (t.k === 'gift') a += GIFT;
  else {
    a += gemArt(t.s, t.c, o.skin || SAVE.eq.skin);
    if (t.ice && t.hp > 0) a += shapeEl(t.s, `fill="rgba(225,244,255,${.25 + t.hp * .15})" stroke="#fff" stroke-width="3"`, -2) + (t.hp < 3 ? '<path d="M30 30L46 48L38 60M70 28L56 46L66 62" stroke="#fff" stroke-width="3" fill="none"/>' : '') + (t.hp < 2 ? '<path d="M50 14L52 40L72 54" stroke="#fff" stroke-width="3" fill="none"/>' : '');
    if (t.dbl) a += `<circle cx="50" cy="50" r="43" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 6"/><circle cx="80" cy="20" r="13" fill="#fff"/><text x="80" y="27" font-family="Anton,Impact,sans-serif" font-size="19" fill="#743ae8" text-anchor="middle">${t.hp}</text>`;
    if (t.fake && o.xray) a += `<circle cx="50" cy="50" r="44" fill="none" stroke="#ff3b5c" stroke-width="5" stroke-dasharray="6 5"/>`;
  }
  if (o.ring) a += `<circle class="ring" cx="50" cy="50" r="47" pathLength="100" transform="rotate(-90 50 50)" style="animation-duration:${t.life.toFixed(2)}s;animation-delay:${(-(o.now - t.born)).toFixed(2)}s"/>`;
  return a;
}

/* ---------- FUSE, the villain ---------- */
function fuseSVG(expr = 'grin', cos = SAVE.eq.fuse) {
  const sp = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, r = k % 2 ? 36 : 45; sp.push((50 + Math.cos(a) * r).toFixed(1) + ',' + (64 + Math.sin(a) * r).toFixed(1)); }
  const eyes = {
    smug: '<path d="M29 60Q38 55 47 60" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M53 60Q62 55 71 60" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M29 49L45 46M55 46L73 52" stroke="#1d0a52" stroke-width="5" stroke-linecap="round"/>',
    scared: '<circle cx="38" cy="60" r="10" fill="#fff"/><circle cx="62" cy="60" r="10" fill="#fff"/><circle cx="38" cy="62" r="3" fill="#1d0a52"/><circle cx="62" cy="62" r="3" fill="#1d0a52"/><path d="M28 46Q36 42 44 48M56 48Q64 42 72 46" stroke="#1d0a52" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M80 52Q84 60 80 64Q76 60 80 52Z" fill="#9be9ff"/>',
    cry: '<path d="M30 58Q38 64 46 58" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 58Q62 64 70 58" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 46L44 52M70 46L56 52" stroke="#1d0a52" stroke-width="4" stroke-linecap="round"/><path d="M33 64Q30 74 34 78Q38 74 35 64Z" fill="#9be9ff"/><path d="M67 64Q64 74 68 78Q72 74 69 64Z" fill="#9be9ff"/>',
    wink: '<ellipse cx="38" cy="60" rx="8" ry="9" fill="#fff"/><circle cx="40" cy="62" r="4" fill="#1d0a52"/><path d="M54 61Q62 55 70 61" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M28 48L46 52M54 50L72 46" stroke="#1d0a52" stroke-width="5" stroke-linecap="round"/>',
    rage: '<ellipse cx="38" cy="62" rx="8" ry="6" fill="#fff"/><ellipse cx="62" cy="62" rx="8" ry="6" fill="#fff"/><circle cx="39" cy="63" r="3.5" fill="#e0243f"/><circle cx="61" cy="63" r="3.5" fill="#e0243f"/><path d="M24 44L48 58M76 44L52 58" stroke="#1d0a52" stroke-width="7" stroke-linecap="round"/><path d="M14 30L20 38M86 30L80 38M50 24V32" stroke="#ff8a5c" stroke-width="4" stroke-linecap="round"/>',
    grin: '<ellipse cx="38" cy="60" rx="8" ry="9" fill="#fff"/><ellipse cx="62" cy="60" rx="8" ry="9" fill="#fff"/><circle cx="40" cy="62" r="4" fill="#1d0a52"/><circle cx="60" cy="62" r="4" fill="#1d0a52"/><path d="M27 48L46 54M73 48L54 54" stroke="#1d0a52" stroke-width="5" stroke-linecap="round"/>',
    angry: '<ellipse cx="38" cy="61" rx="8" ry="7" fill="#fff"/><ellipse cx="62" cy="61" rx="8" ry="7" fill="#fff"/><circle cx="40" cy="62" r="4" fill="#1d0a52"/><circle cx="60" cy="62" r="4" fill="#1d0a52"/><path d="M26 46L47 56M74 46L53 56" stroke="#1d0a52" stroke-width="6" stroke-linecap="round"/>',
    shock: '<circle cx="38" cy="59" r="9" fill="#fff"/><circle cx="62" cy="59" r="9" fill="#fff"/><circle cx="38" cy="59" r="3.5" fill="#1d0a52"/><circle cx="62" cy="59" r="3.5" fill="#1d0a52"/><path d="M28 44Q38 38 46 44M54 44Q62 38 72 44" stroke="#1d0a52" stroke-width="4" fill="none" stroke-linecap="round"/>',
    laugh: '<path d="M30 60Q38 52 46 60M54 60Q62 52 70 60" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M27 47L45 51M73 47L55 51" stroke="#1d0a52" stroke-width="5" stroke-linecap="round"/>'
  }[expr] || '';
  const mouth = {
    smug: '<path d="M38 80Q52 86 66 74" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/>',
    scared: '<path d="M36 82Q40 76 44 82Q48 76 52 82Q56 76 60 82Q64 76 66 80" stroke="#1d0a52" stroke-width="4" fill="none" stroke-linecap="round"/>',
    cry: '<path d="M36 84Q50 72 64 84" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/>',
    wink: '<path d="M34 74Q50 88 66 74" stroke="#1d0a52" stroke-width="5" fill="#1d0a52"/><path d="M52 80Q58 90 62 80Z" fill="#ff6b8a"/>',
    rage: '<rect x="34" y="74" width="32" height="12" rx="4" fill="#1d0a52"/><path d="M38 80H62M42 74V86M50 74V86M58 74V86" stroke="#fff" stroke-width="2"/>',
    grin: '<path d="M33 74Q50 90 67 74Z" fill="#1d0a52"/><path d="M36 75H64" stroke="#fff" stroke-width="4"/>',
    angry: '<path d="M36 82Q50 72 64 82" stroke="#1d0a52" stroke-width="5" fill="none" stroke-linecap="round"/>',
    shock: '<ellipse cx="50" cy="80" rx="7" ry="9" fill="#1d0a52"/>',
    laugh: '<path d="M30 70Q50 98 70 70Z" fill="#1d0a52"/><path d="M40 86Q50 92 60 86" stroke="#ff6b8a" stroke-width="5" fill="none"/>'
  }[expr] || '';
  const C = {
    shades: '<rect x="25" y="52" width="22" height="14" rx="5" fill="#1d0a52"/><rect x="53" y="52" width="22" height="14" rx="5" fill="#1d0a52"/><path d="M47 58H53" stroke="#1d0a52" stroke-width="3"/><path d="M29 55L36 55" stroke="#9a6df5" stroke-width="2"/>',
    party: '<polygon points="50,0 36,32 64,32" fill="#9a6df5" stroke="#fff" stroke-width="2"/><path d="M41 22L59 22M45 12L55 12" stroke="#3ee6ff" stroke-width="3"/><circle cx="50" cy="1" r="5" fill="#ff6bd5"/>',
    pirate: '<path d="M18 40Q50 14 82 40L80 46Q50 26 20 46Z" fill="#2a0f6b"/><circle cx="62" cy="60" r="10" fill="#1d0a52"/><path d="M30 44L74 70" stroke="#1d0a52" stroke-width="3"/>',
    crown: '<polygon points="28,32 32,10 42,24 50,6 58,24 68,10 72,32" fill="#e9e1ff" stroke="#743ae8" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="22" r="4" fill="#ff6bd5"/><circle cx="38" cy="26" r="3" fill="#3ee6ff"/><circle cx="62" cy="26" r="3" fill="#3ee6ff"/>',
    santa: '<path d="M22 36Q46 2 78 30L84 18" fill="#c41d3c" stroke="#c41d3c" stroke-width="2"/><path d="M22 36Q50 0 80 34Z" fill="#c41d3c"/><rect x="18" y="32" width="64" height="11" rx="5.5" fill="#fff"/><circle cx="85" cy="17" r="7" fill="#fff"/>',
    lion: '<path d="M12 44Q8 20 30 12Q50 2 70 12Q92 20 88 44L80 40Q78 22 50 18Q22 22 20 40Z" fill="#e0243f" stroke="#fff" stroke-width="2"/><path d="M24 22L16 10M76 22L84 10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="12" r="6" fill="#fff"/><path d="M30 14Q50 6 70 14" stroke="#ff9a8a" stroke-width="4" fill="none"/>',
    moon: '<path d="M40 4A18 18 0 1 0 66 30A14 14 0 1 1 40 4Z" fill="#e9e1ff" stroke="#743ae8" stroke-width="3"/><polygon points="70,6 72,12 78,12 73,16 75,22 70,18 65,22 67,16 62,12 68,12" fill="#fff"/>',
    holi: '<circle cx="30" cy="70" r="6" fill="#ff3b8a" opacity=".9"/><circle cx="72" cy="66" r="7" fill="#3ee6ff" opacity=".9"/><circle cx="64" cy="82" r="4" fill="#2fcf6c"/><circle cx="36" cy="40" r="5" fill="#9a6df5"/><path d="M20 36Q34 14 52 26Q70 8 82 34" stroke="#ff3b8a" stroke-width="6" fill="none" stroke-linecap="round"/>',
    diya: '<path d="M26 30Q50 44 74 30L70 38Q50 50 30 38Z" fill="#ff6b3d" stroke="#fff" stroke-width="2"/><path d="M50 30Q40 18 50 2Q60 18 50 30Z" fill="#ff8a3d"/><path d="M50 28Q45 20 50 10Q55 20 50 28Z" fill="#fff"/>',
    witch: '<path d="M14 40Q50 30 86 40L80 46Q50 38 20 46Z" fill="#2a0f6b"/><path d="M30 40L52 0L58 22L70 40Z" fill="#2a0f6b"/><rect x="34" y="32" width="32" height="7" fill="#ff6b3d"/>',
    hearts: '<path d="M30 30L30 14M70 30L70 14" stroke="#fff" stroke-width="3"/><path d="M30 18C22 8 12 16 18 24L30 34L42 24C48 16 38 8 30 18Z" fill="#ff3b8a" stroke="#fff" stroke-width="2"/><path d="M70 18C62 8 52 16 58 24L70 34L82 24C88 16 78 8 70 18Z" fill="#ff3b8a" stroke="#fff" stroke-width="2"/>',
    leaf: '<path d="M18 38Q34 16 50 30Q66 16 82 38" stroke="#1c9e86" stroke-width="6" fill="none"/><path d="M30 30Q22 14 36 8Q42 22 30 30Z" fill="#2fcf6c"/><path d="M50 26Q44 8 58 4Q62 18 50 26Z" fill="#2fcf6c"/><path d="M70 30Q66 14 80 10Q82 24 70 30Z" fill="#2fcf6c"/>',
    phones: '<path d="M16 62Q14 18 50 16Q86 18 84 62" stroke="#2a0f6b" stroke-width="7" fill="none"/><rect x="8" y="52" width="16" height="24" rx="7" fill="#9a6df5" stroke="#fff" stroke-width="2"/><rect x="76" y="52" width="16" height="24" rx="7" fill="#9a6df5" stroke="#fff" stroke-width="2"/>',
    visor: '<rect x="22" y="51" width="56" height="16" rx="8" fill="url(#g-prism)" stroke="#fff" stroke-width="2"/>'
  }[cos] || '';
  const fuse = '<path d="M56 24Q62 10 74 10" stroke="#3a1530" stroke-width="5" fill="none" stroke-linecap="round"/><circle class="spark" cx="76" cy="9" r="6" fill="#ffe3e8"/>';
  return sv(`${fuse}<polygon points="${sp.join(' ')}" fill="#a10f2c"/><circle cx="50" cy="64" r="34" fill="url(#g-red)" stroke="#fff" stroke-width="3"/><ellipse cx="38" cy="44" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 38 44)"/>${eyes}${mouth}${C}`, '0 0 100 110', 'fuse');
}

/* ---------- icons ---------- */
const ICO = {
  coin: sv('<circle cx="50" cy="53" r="42" fill="#9a5c06"/><circle cx="50" cy="50" r="42" fill="#e0a412"/><circle cx="50" cy="50" r="37" fill="#ffc83a"/><circle cx="50" cy="50" r="29" fill="none" stroke="#d1930c" stroke-width="4"/><circle cx="50" cy="50" r="25" fill="#ffd65a"/><path d="M36 38H64V46H54V68H46V46H36Z" fill="#c4870a"/><path d="M36 36H64V44H54V66H46V44H36Z" fill="#fff3c4"/><ellipse cx="36" cy="30" rx="12" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 36 30)"/>', '0 0 100 100', 'ic coinic'),
  gem: sv('<polygon points="50,8 88,38 50,92 12,38" fill="url(#g-diamond)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M12 38H88M50 8L34 38L50 92L66 38Z" stroke="#5fb7ff" stroke-width="3" fill="none"/>', '0 0 100 100', 'ic'),
  play: sv('<path d="M30 18L82 50L30 82Z" fill="currentColor"/>', '0 0 100 100', 'ic'),
  tag: sv('<path d="M10 50L50 10H88V48L48 88Z" fill="#ff6bd5" stroke="#fff" stroke-width="5"/><circle cx="70" cy="30" r="7" fill="#fff"/>', '0 0 100 100', 'ic'),
  ticket: sv('<path d="M8 28H92V42A9 9 0 0 0 92 58V72H8V58A9 9 0 0 0 8 42Z" fill="#3ee6ff" stroke="#fff" stroke-width="5"/><path d="M36 30V70" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/>', '0 0 100 100', 'ic'),
  lock: sv('<rect x="22" y="44" width="56" height="44" rx="10" fill="currentColor"/><path d="M34 46V32A16 16 0 0 1 66 32V46" stroke="currentColor" stroke-width="10" fill="none"/>', '0 0 100 100', 'ic'),
  star: sv('<path d="M50 6L62 36L94 38L69 58L78 90L50 72L22 90L31 58L6 38L38 36Z" fill="currentColor" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>', '0 0 100 100', 'ic'),
  gear: sv('<path d="M50 30A20 20 0 1 0 50.1 30Z" fill="none" stroke="#fff" stroke-width="10"/><path d="M50 4V20M50 80V96M4 50H20M80 50H96M17 17L28 28M72 72L83 83M17 83L28 72M72 28L83 17" stroke="#fff" stroke-width="11" stroke-linecap="round"/>', '0 0 100 100', 'ic'),
  info: sv('<circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="8"/><rect x="44" y="42" width="12" height="32" rx="5" fill="currentColor"/><circle cx="50" cy="28" r="7" fill="currentColor"/>', '0 0 100 100', 'ic'),
  share: sv('<circle cx="74" cy="22" r="12" fill="currentColor"/><circle cx="74" cy="78" r="12" fill="currentColor"/><circle cx="26" cy="50" r="12" fill="currentColor"/><path d="M74 22L26 50L74 78" stroke="currentColor" stroke-width="8" fill="none"/>', '0 0 100 100', 'ic'),
  chest: sv('<path d="M10 42Q10 14 50 14T90 42V44H10Z" fill="#9a6df5" stroke="#fff" stroke-width="5"/><rect x="10" y="44" width="80" height="44" rx="8" fill="#743ae8" stroke="#fff" stroke-width="5"/><rect x="42" y="36" width="16" height="22" rx="4" fill="#3ee6ff" stroke="#fff" stroke-width="4"/>', '0 0 100 100', 'ic'),
  cal: sv('<rect x="10" y="18" width="80" height="72" rx="12" fill="#fff" stroke="#743ae8" stroke-width="6"/><rect x="10" y="18" width="80" height="22" rx="10" fill="#743ae8"/><text x="50" y="80" font-family="Anton,Impact,sans-serif" font-size="34" fill="#743ae8" text-anchor="middle">7</text>', '0 0 100 100', 'ic'),
  quest: sv('<rect x="16" y="8" width="68" height="84" rx="10" fill="#fff" stroke="#743ae8" stroke-width="6"/><path d="M30 34L38 42L52 28M30 60L38 68L52 54" stroke="#743ae8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M60 36H72M60 62H72" stroke="#9a6df5" stroke-width="7" stroke-linecap="round"/>', '0 0 100 100', 'ic'),
  pass: sv('<path d="M14 10H86V90L50 72L14 90Z" fill="url(#g-prism)" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M50 26L56 40L71 41L59 50L63 64L50 56L37 64L41 50L29 41L44 40Z" fill="#fff"/>', '0 0 100 100', 'ic'),
  vs: sv('<text x="50" y="70" font-family="Anton,Impact,sans-serif" font-size="56" fill="#fff" text-anchor="middle" stroke="#743ae8" stroke-width="3">VS</text>', '0 0 100 100', 'ic'),
  map: sv('<path d="M8 22L34 12L66 24L92 14V78L66 88L34 76L8 86Z" fill="#fff" stroke="#743ae8" stroke-width="6" stroke-linejoin="round"/><path d="M34 12V76M66 24V88" stroke="#743ae8" stroke-width="5"/><circle cx="50" cy="48" r="8" fill="#ff3b5c"/>', '0 0 100 100', 'ic'),
  heart: sv(`<path d="${HEART_P}" fill="#ff3b5c" stroke="#fff" stroke-width="5"/>`, '0 0 100 100', 'ic'),
  clock: sv('<circle cx="50" cy="52" r="38" fill="#fff" stroke="#743ae8" stroke-width="7"/><path d="M50 30V52L64 62" stroke="#743ae8" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="40" y="4" width="20" height="10" rx="4" fill="#743ae8"/>', '0 0 100 100', 'ic'),
  rule: sv('<rect x="14" y="10" width="72" height="80" rx="12" fill="#ff3b5c" stroke="#fff" stroke-width="6" transform="rotate(-8 50 50)"/><text x="50" y="66" font-family="Anton,Impact,sans-serif" font-size="44" fill="#fff" text-anchor="middle" transform="rotate(-8 50 50)">!?</text>', '0 0 100 100', 'ic'),
  bolt: sv('<path d="M58 4L18 58H46L38 96L82 40H54Z" fill="#3ee6ff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>', '0 0 100 100', 'ic')
};
ICO.fuse = fuseSVG('grin', 'none');
ICO.bomb = sv(BOMB);
ICO.gemT = sv(gemArt('circle', 'purple', 'classic'));
const NAV = {
  home: '<path d="M12 46L50 14L88 46V88H62V62H38V88H12Z" fill="currentColor"/>',
  modes: '<rect x="10" y="10" width="34" height="34" rx="9" fill="currentColor"/><rect x="56" y="10" width="34" height="34" rx="9" fill="currentColor"/><rect x="10" y="56" width="34" height="34" rx="9" fill="currentColor"/><rect x="56" y="56" width="34" height="34" rx="9" fill="currentColor"/>',
  events: '<path d="M50 6C58 26 80 34 80 60A30 30 0 0 1 20 60C20 44 30 36 34 26C38 38 44 40 46 40C44 26 46 16 50 6Z" fill="currentColor"/>',
  chal: '<path d="M28 10H72V36A22 22 0 0 1 28 36Z" fill="currentColor"/><path d="M28 18H12V26A16 16 0 0 0 28 42M72 18H88V26A16 16 0 0 1 72 42" stroke="currentColor" stroke-width="7" fill="none"/><rect x="44" y="56" width="12" height="16" fill="currentColor"/><rect x="28" y="72" width="44" height="14" rx="5" fill="currentColor"/>',
  shop: '<path d="M14 32H86L80 90H20Z" fill="currentColor"/><path d="M34 40V26A16 16 0 0 1 66 26V40" stroke="currentColor" stroke-width="8" fill="none"/>'
};

/* ---------- boosters & shop thumbs ---------- */
function boostIcon(k) {
  const m = {
    shield: '<path d="M50 6L88 20V48C88 72 70 88 50 96C30 88 12 72 12 48V20Z" fill="#3ee6ff" stroke="#fff" stroke-width="6"/><path d="M34 50L46 62L68 38" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>',
    heart: `<path d="${HEART_P}" fill="#ff3b5c" stroke="#fff" stroke-width="5"/><text x="50" y="66" font-family="Anton,Impact,sans-serif" font-size="30" fill="#fff" text-anchor="middle">+1</text>`,
    slow: '<circle cx="50" cy="52" r="40" fill="#9a6df5" stroke="#fff" stroke-width="6"/><path d="M50 28V52L66 60" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>',
    xray: '<circle cx="50" cy="50" r="42" fill="#743ae8" stroke="#fff" stroke-width="6"/><path d="M28 30L50 50L28 70ZM52 30L74 50L52 70Z" fill="#fff"/><rect x="74" y="30" width="7" height="40" rx="3" fill="#fff"/>',
    radar: '<circle cx="50" cy="50" r="42" fill="#e0243f" stroke="#fff" stroke-width="6"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/><path d="M50 50L50 12A38 38 0 0 1 82 30Z" fill="#fff" opacity=".85"/><circle cx="64" cy="62" r="7" fill="#fff"/>',
    auto: '<circle cx="50" cy="50" r="42" fill="#3ee6ff" stroke="#fff" stroke-width="6"/><path d="M50 16V84M20 33L80 67M80 33L20 67M42 22L50 30L58 22M42 78L50 70L58 78" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>'
  };
  return sv(m[k] || '', '0 0 100 100', 'ic');
}
const BOARDS = {
  violet: ['#8b55f7', '#5a24c9', '#2a0f6b', '#1d0a52', '#4a1cb3', '#3a1690'], ocean: ['#53b6ff', '#2363c9', '#0f2f6e', '#08183d', '#1c4fa8', '#143b80'],
  mint: ['#5ff0c0', '#1c9e86', '#0c4f52', '#062b30', '#167a70', '#0f5a55'], lava: ['#ff9a5c', '#d1452f', '#6e1424', '#3a0812', '#a52a2a', '#7a1a20'],
  sakura: ['#ffa6dc', '#c24fa8', '#5e1a63', '#300a36', '#8f2e86', '#6a1f66'], midnight: ['#6170e8', '#2c3399', '#141850', '#0a0c2c', '#262d84', '#1b2068'],
  aurora: ['#4ff0ff', '#6a4dff', '#3a1080', '#1a0644', '#4c2ad1', '#3418a0'], prism: ['#ff8ae0', '#7a52ff', '#2b6bd9', '#141a4a', '#5a3ad8', '#3d2aa8']
};
function itemThumb(cat, id) {
  if (cat === 'skin') return sv(gemArt('circle', 'purple', id) + '', '0 0 100 100', 'th');
  if (cat === 'board') { const b = BOARDS[id] || BOARDS.violet; return sv(`<defs><linearGradient id="tb-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b[0]}"/><stop offset="1" stop-color="${b[3]}"/></linearGradient></defs><rect x="6" y="6" width="88" height="88" rx="18" fill="url(#tb-${id})"/>${[0, 1, 2, 3].map(i => `<rect x="${16 + (i % 2) * 38}" y="${16 + Math.floor(i / 2) * 38}" width="30" height="30" rx="8" fill="${b[5]}"/>`).join('')}<circle cx="31" cy="31" r="11" fill="url(#g-purple)"/>`, '0 0 100 100', 'th'); }
  if (cat === 'fx') { const c = { sparkle: ['#b794ff', '#fff'], stars: ['#fff', '#3ee6ff'], hearts: ['#ff6b9a', '#fff'], confetti: ['#3ee6ff', '#ff6bd5'], lightning: ['#3ee6ff', '#fff'], pixels: ['#9a6df5', '#2fcf6c'], rainbow: ['#ff6bd5', '#3ee6ff'] }[id] || ['#fff', '#fff']; return sv(`<circle cx="50" cy="50" r="12" fill="${c[0]}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, x = 50 + Math.cos(a) * 32, y = 50 + Math.sin(a) * 32; return id === 'pixels' ? `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${c[i % 2]}"/>` : id === 'lightning' ? `<path d="M50 50L${x} ${y}" stroke="${c[i % 2]}" stroke-width="4"/>` : `<circle cx="${x}" cy="${y}" r="${id === 'confetti' ? 7 : 5}" fill="${id === 'rainbow' ? `hsl(${i * 45},90%,65%)` : c[i % 2]}"/>`; }).join('')}`, '0 0 100 100', 'th'); }
  if (cat === 'boom') return sv(BOMB + ({ smoke: '<circle cx="20" cy="30" r="14" fill="#ccc" opacity=".8"/><circle cx="82" cy="34" r="12" fill="#ddd" opacity=".8"/>', pixel: '<rect x="6" y="20" width="12" height="12" fill="#ff3b5c"/><rect x="82" y="70" width="12" height="12" fill="#ff3b5c"/>', glitch: '<rect x="0" y="44" width="100" height="6" fill="#3ee6ff" opacity=".8"/><rect x="0" y="62" width="100" height="4" fill="#ff6bd5" opacity=".8"/>', shatter: '<polygon points="4,10 20,18 10,30" fill="#fff"/><polygon points="90,80 80,96 96,94" fill="#fff"/>' }[id] || ''), '0 0 100 100', 'th');
  if (cat === 'sound') return sv(`<path d="M14 38H32L54 18V82L32 62H14Z" fill="#743ae8" stroke="#fff" stroke-width="4"/>${id === 'arcade' ? '' : `<path d="M66 32Q78 50 66 68M76 22Q96 50 76 78" stroke="#9a6df5" stroke-width="7" fill="none" stroke-linecap="round"/>`}<text x="50" y="98" font-family="Anton,Impact,sans-serif" font-size="14" fill="#743ae8" text-anchor="middle">${{ arcade: '', bubble: 'POP', retro: '8-BIT', drums: 'DRUM' }[id]}</text>`, '0 0 100 100', 'th');
  if (cat === 'fuse') return fuseSVG('grin', id);
  if (cat === 'frame') return frameSVG(id, '');
  return '';
}
function frameSVG(id, inner) {
  const ring = { none: '', ring: '<circle cx="50" cy="50" r="44" fill="none" stroke="#9a6df5" stroke-width="8"/>', double: '<circle cx="50" cy="50" r="45" fill="none" stroke="#3ee6ff" stroke-width="5"/><circle cx="50" cy="50" r="37" fill="none" stroke="#ff6bd5" stroke-width="4"/>', flame: '<circle cx="50" cy="50" r="42" fill="none" stroke="#ff6b4a" stroke-width="7"/><path d="M20 20Q24 6 32 12M80 20Q76 6 68 12M50 2Q56 10 50 14" stroke="#ff9a5c" stroke-width="5" fill="none"/>', legend: '<circle cx="50" cy="50" r="44" fill="none" stroke="url(#g-prism)" stroke-width="9"/><path d="M38 6L44 14L50 4L56 14L62 6V16H38Z" fill="#e9e1ff" stroke="#743ae8" stroke-width="2"/>', season1: '<circle cx="50" cy="50" r="44" fill="none" stroke="url(#g-prism)" stroke-width="6" stroke-dasharray="10 6"/>' }[id] || '';
  return sv(`<circle cx="50" cy="50" r="36" fill="#efe8ff"/>${inner || `<g transform="translate(18 16) scale(.64)">${gemArt('circle', 'purple', SAVE.eq.skin)}</g>`}${ring}`, '0 0 100 100', 'th');
}
function itemName(cat, id) { const it = (SHOP[cat] || []).find(i => i.id === id); return it ? it.n : id; }
function applyBoard() {
  const b = BOARDS[SAVE.eq.board] || BOARDS.violet, r = document.documentElement.style;
  ['--b1', '--b2', '--b3', '--b4', '--bd', '--sk'].forEach((k, i) => r.setProperty(k, b[i]));
}
