/* ============================================================
   Tap Trap — Avatars: 20 hand-built vector portraits (10 male, 10 female).
   Shop category 'avatar' (buy / ad shelf / deals / chests all work),
   shown inside the player frame everywhere, plus a pro picker sheet.
   ============================================================ */
const AVSK = { s1: '#f7d7bf', s2: '#eec29e', s3: '#d9a274', s4: '#b8774c', s5: '#8f5534', s6: '#673b24' };
function avShade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f); r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
/* id, name, gender, skin, hair style, hair colour, eye colour, outfit, outfit colour, bg, mouth, extras, unlock */
const AVATARS = [
  { id: 'm1', n: 'Blaze', g: 'm', sk: 's3', h: 'quiff', hc: '#24182e', e: '#5b3a24', o: 'hoodie', oc: '#743ae8', bg: '#3ee6ff', m: 'grin', x: [], p: 0 },
  { id: 'm2', n: 'Kai', g: 'm', sk: 's1', h: 'crop', hc: '#5a3420', e: '#3b8cf6', o: 'tee', oc: '#ff5a6e', bg: '#9a6df5', m: 'smile', x: ['phones'], xc: '#22c3e6', p: 0 },
  { id: 'm3', n: 'Jayden', g: 'm', sk: 's5', h: 'curly', hc: '#1a1220', e: '#3a2214', o: 'tee', oc: '#22c3e6', bg: '#ff6bd5', m: 'grin', x: [], p: 6000 },
  { id: 'm4', n: 'Hiro', g: 'm', sk: 's2', h: 'spiky', hc: '#1b1630', e: '#2a1a12', o: 'jacket', oc: '#2a2350', bg: '#ff7a3d', m: 'smirk', x: [], p: 6000 },
  { id: 'm5', n: 'Arjun', g: 'm', sk: 's4', h: 'sidepart', hc: '#1d1424', e: '#3a2214', o: 'jacket', oc: '#743ae8', bg: '#14b8a6', m: 'smile', x: ['beard', 'glasses'], p: 12000 },
  { id: 'm6', n: 'Mateo', g: 'm', sk: 's3', h: 'manbun', hc: '#3b2418', e: '#2fa36b', o: 'tee', oc: '#14b8a6', bg: '#743ae8', m: 'smirk', x: ['stubble'], p: 12000 },
  { id: 'm7', n: 'Leo', g: 'm', sk: 's1', h: 'cap', hc: '#8a3a1e', e: '#2fa36b', o: 'hoodie', oc: '#ff7a3d', bg: '#3b8cf6', m: 'grin', x: ['freckles'], xc: '#ff3b5c', p: 22000 },
  { id: 'm8', n: 'Omar', g: 'm', sk: 's6', h: 'buzz', hc: '#140d18', e: '#2a1a12', o: 'jacket', oc: '#ff3b5c', bg: '#22c55e', m: 'smile', x: ['fullbeard', 'mic'], p: 22000 },
  { id: 'm9', n: 'Viktor', g: 'm', sk: 's1', h: 'long', hc: '#cfc8dd', e: '#3b8cf6', o: 'jacket', oc: '#1b1630', bg: '#ff3b5c', m: 'smirk', x: ['band', 'stubble'], xc: '#743ae8', p: 32000 },
  { id: 'm10', n: 'Zane', g: 'm', sk: 's5', h: 'locs', hc: '#1d1424', e: '#3a2214', o: 'hoodie', oc: '#1b1630', bg: '#743ae8', m: 'smirk', x: ['visor', 'chain'], xc: '#3ee6ff', gm: 1500 },
  { id: 'f1', n: 'Nova', g: 'f', sk: 's3', h: 'longf', hc: '#2a1a2e', e: '#5b3a24', o: 'hoodie', oc: '#9a6df5', bg: '#ff6bd5', m: 'lips', lc: '#d9465f', x: ['studs'], p: 0 },
  { id: 'f2', n: 'Mia', g: 'f', sk: 's1', h: 'bob', hc: '#9a6df5', e: '#743ae8', o: 'tee', oc: '#22c3e6', bg: '#3ee6ff', m: 'lips', lc: '#e0507a', x: [], p: 0 },
  { id: 'f3', n: 'Zara', g: 'f', sk: 's6', h: 'puff', hc: '#140d18', e: '#3a2214', o: 'tee', oc: '#ff7a3d', bg: '#14b8a6', m: 'grin', x: ['hoops', 'hband'], xc: '#ff3b5c', p: 6000 },
  { id: 'f4', n: 'Yuki', g: 'f', sk: 's1', h: 'buns', hc: '#1b1630', e: '#2a1a12', o: 'hoodie', oc: '#ff6bd5', bg: '#9a6df5', m: 'grin', x: ['blushx'], p: 6000 },
  { id: 'f5', n: 'Priya', g: 'f', sk: 's4', h: 'braid', hc: '#1d1424', e: '#3a2214', o: 'jacket', oc: '#ff3b5c', bg: '#3ee6ff', m: 'lips', lc: '#b8324e', x: ['hoops'], xc: '#e9e1ff', p: 12000 },
  { id: 'f6', n: 'Aisha', g: 'f', sk: 's3', h: 'hijab', hc: '#743ae8', e: '#5b3a24', o: 'jacket', oc: '#2a2350', bg: '#ff7a3d', m: 'lips', lc: '#c94462', x: [], p: 12000 },
  { id: 'f7', n: 'Luna', g: 'f', sk: 's1', h: 'wavy', hc: '#d6cfe6', e: '#743ae8', o: 'tee', oc: '#743ae8', bg: '#1b1630', m: 'lips', lc: '#d64d7e', x: ['stars'], p: 22000 },
  { id: 'f8', n: 'Sofia', g: 'f', sk: 's2', h: 'pony', hc: '#8a3a1e', e: '#2fa36b', o: 'jacket', oc: '#14b8a6', bg: '#ff3b5c', m: 'grin', x: ['freckles', 'studs'], p: 22000 },
  { id: 'f9', n: 'Amara', g: 'f', sk: 's5', h: 'boxbraids', hc: '#1d1424', e: '#3a2214', o: 'hoodie', oc: '#22c55e', bg: '#743ae8', m: 'lips', lc: '#9e2f48', x: ['phones'], xc: '#ff6bd5', p: 32000 },
  { id: 'f10', n: 'Ivy', g: 'f', sk: 's2', h: 'pixie', hc: '#3ee6ff', e: '#743ae8', o: 'jacket', oc: '#1b1630', bg: '#ff6bd5', m: 'smirk', x: ['visor', 'studs'], xc: '#9a6df5', gm: 1500 }
];
const AV_BY = Object.fromEntries(AVATARS.map(a => [a.id, a]));

/* ---------- drawing ---------- */
const AVP = {
  faceM: 'M31 41C31 25 39 17.5 50 17.5C61 17.5 69 25 69 41C69 53 66 61 60.5 66C56.5 69.5 53.5 71 50 71C46.5 71 43.5 69.5 39.5 66C34 61 31 53 31 41Z',
  faceF: 'M31.5 41C31.5 25 39.5 17.5 50 17.5C60.5 17.5 68.5 25 68.5 41C68.5 52 65.5 60 60 65.5C56.5 69 53.5 70.5 50 70.5C46.5 70.5 43.5 69 40 65.5C34.5 60 31.5 52 31.5 41Z',
  faceSh: 'M58 19.5C65 22.5 69 30 69 41C69 53 66 61 60.5 66C56.5 69.5 53.5 71 50 71C56.5 67 61.5 60 63 50C64.5 40 63 27 58 19.5Z',
  torso: 'M8 102C9 87 21 78.5 38 75.8C42 78.8 46 79.8 50 79.8C54 79.8 58 78.8 62 75.8C79 78.5 91 87 92 102Z',
  neck: 'M42.5 58H57.5V77.5C55 80 45 80 42.5 77.5Z',
  jaw: 'M42.5 63.5C46 68.5 54 68.5 57.5 63.5V70C54 73 46 73 42.5 70Z'
};
const HAIR = {
  /* [back, front] — back sits behind the face, front over the forehead */
  crop: ['', 'M29.5 44C27 27 36 13 50.5 13C65 13 73 25 70.5 44C69.5 38 68 33 65.5 30C60 32.5 52 32 45.5 29.5C41 33 36 33.5 33 32C31 35.5 30 39.5 29.5 44Z'],
  quiff: ['', 'M29.5 44C27.5 30 31 18 42 12.5C50 8.5 62 8 68 13.5C72.5 17.5 72.5 24 70.5 30C71 35 71 39.5 70.5 44C69 37 67 33 64 30.5C58 31.5 50 30 44 27C40 31 35 32.5 31.8 33.2C30.6 36.5 29.9 40 29.5 44Z'],
  buzz: ['', 'M30.6 40C30.6 25 39 16.3 50 16.3C61 16.3 69.4 25 69.4 40C68 33 65 28.8 61 27C55 25.6 45 25.6 39 27C35 28.8 32 33 30.6 40Z'],
  spiky: ['', 'M29.5 44C28 36 28.5 30 30 26L25.5 21.5L33 20.5L30.5 12.5L39 16.5L40.5 7.5L47 13.5L52 5.5L55.5 13.5L61.5 7.5L62.5 15.5L70.5 12.5L67.5 20.5L75 22.5L69.5 28C71 33 71 38.5 70.5 44C69 38 67 33.5 64.5 31L58 33.2L53 29L47 33.2L42 29.5L36 33.6L32.5 32C31 36 30 40 29.5 44Z'],
  curly: ['', 'M27 44C24 36 25 27 29 22C31 14 39 9 47 9.5C53 7 61 9 66 14C73 17 76 25 74 32C75.5 36 74 41 72 44C70 38 68 34 65 31.5C58 33 52 32 46 30C41 33 35 33.5 31.5 32.5C29.5 36 28 40 27 44Z'],
  sidepart: ['', 'M29.5 44C27 28 35 14.5 49 13.5C64 12.5 73 23 70.5 44C69.5 37 68 33 66 30.5C60 30.5 49 28 41 23.5C40 28 35.5 32 31.6 33.6C30.5 37 29.8 40.5 29.5 44Z'],
  manbun: ['', 'M30 42C28.5 26 37.5 15 50 15C62.5 15 71.5 26 70 42C69 34 66 29 61.5 27C55 25.5 45 25.5 38.5 27C34 29 31 34 30 42Z'],
  cap: ['', ''],
  long: ['M28 40C25 56 25.5 70 28.5 80C32 82 36 81.5 38.5 79.5C36 70 35 58 35.5 46ZM72 40C75 56 74.5 70 71.5 80C68 82 64 81.5 61.5 79.5C64 70 65 58 64.5 46Z', 'M29.5 47C27 28 37 13.5 50 13.5C63 13.5 73 28 70.5 47C69 38.5 66 31 61 26.5C56.5 28.5 53 30.5 50 33C47 30.5 43.5 28.5 39 26.5C34 31 31 38.5 29.5 47Z'],
  locs: ['', 'M29 44C27 27 37 13 50 13C63 13 73 27 71 44C70 36 66 30 61 28C55 29 45 29 39 28C34 30 30.5 36 29 44Z'],
  longf: ['M26 92C22 70 22 50 26 34C30 18 40 11 50 11C60 11 70 18 74 34C78 50 78 70 74 92C67 95 61 91 59 85C62 72 63 58 62.5 46H37.5C37 58 38 72 41 85C39 91 33 95 26 92Z', 'M29.5 46C27 27 37 13 51 13C65 13 73.5 27 70.5 46C69.5 39 68.5 34 67 31C61 29 53 25 47 19C44 26 37 31 31.5 33.5C30.4 37.5 29.8 41.5 29.5 46Z'],
  bob: ['M25.5 66C22.5 50 23.5 30 31.5 21C37.5 14 44 12 50 12C56 12 62.5 14 68.5 21C76.5 30 77.5 50 74.5 66C70.5 69.5 65.5 69 63 66L62.5 46H37.5L37 66C34.5 69 29.5 69.5 25.5 66Z', 'M30 43C28.5 26 38 15.5 50 15.5C62 15.5 71.5 26 70 43C69.2 38 68.4 35 67.4 33C60 31.5 40 31.5 32.6 33C31.6 35 30.8 38 30 43Z'],
  puff: ['', 'M30.5 42C29.5 27 38 17 50 17C62 17 70.5 27 69.5 42C68 34 64 28.5 58 26.5C53 25.5 47 25.5 42 26.5C36 28.5 32 34 30.5 42Z'],
  buns: ['', 'M29.8 44C28 27 37.5 15.5 50 15.5C62.5 15.5 72 27 70.2 44C69.4 38.5 68.6 35 67.6 33C64 31 60.5 31.5 58 33.5C56 30.5 53 29.8 50 31.5C47 29.8 44 30.5 42 33.5C39.5 31.5 36 31 32.4 33C31.4 35 30.6 38.5 29.8 44Z'],
  braid: ['', 'M29.5 46C27.5 28 37 14 50 14C63 14 72.5 28 70.5 46C69 38 66 30.5 60 27.5C56 27 52.5 26 50 22.5C47.5 26 44 27 40 27.5C34 30.5 31 38 29.5 46Z'],
  hijab: ['M21 104C19 84 21 66 25.5 53C25 28 35.5 11.5 50 11.5C64.5 11.5 75 28 74.5 53C79 66 81 84 79 104Z', 'M30.6 47C29.8 31 38.5 20.5 50 20.5C61.5 20.5 70.2 31 69.4 47C71.5 40 71.6 30 66.5 22.8C62.3 17.2 56.5 15 50 15C43.5 15 37.7 17.2 33.5 22.8C28.4 30 28.5 40 30.6 47Z'],
  wavy: ['M25 90C19 84 23 76 21 68C18 58 23 52 22 42C21 26 34 11 50 11C66 11 79 26 78 42C77 52 82 58 79 68C77 76 81 84 75 90C69 94 62 90 60 84C63 72 63.5 58 62.5 46H37.5C36.5 58 37 72 40 84C38 90 31 94 25 90Z', 'M29.5 46C27.5 28 37 14 50 14C63 14 72.5 28 70.5 46C69 38 66 30.5 60 27.5C56 27 52.5 26 50 22.5C47.5 26 44 27 40 27.5C34 30.5 31 38 29.5 46Z'],
  pony: ['M65 23C76 19 84 29 82 44C81 55 76 64 70.5 69C72.5 58 73.5 47 71 39C70 33 68 28 64.5 25Z', 'M30 42C28.5 26 37.5 15 50 15C62.5 15 71.5 26 70 42C69 34 66 29 61.5 27C55 25.5 45 25.5 38.5 27C34 29 31 34 30 42Z'],
  boxbraids: ['M25 96C22 74 22 52 26 35C30 18 40 11 50 11C60 11 70 18 74 35C78 52 78 74 75 96C68 98 62 94 60 88C62.5 74 63 59 62.5 46H37.5C37 59 37.5 74 40 88C38 94 32 98 25 96Z', 'M29.5 46C27.5 28 37 14 50 14C63 14 72.5 28 70.5 46C69 38 66 30.5 60 27.5C56 27 52.5 26 50 22.5C47.5 26 44 27 40 27.5C34 30.5 31 38 29.5 46Z'],
  pixie: ['', 'M30 43C28 26 37 13.5 51 13.5C64 13.5 72.5 24 70 41C68.5 34 65.5 29.5 61.5 27.5C57 32.5 49.5 35.5 41.5 35.5C40 33.5 39 31.5 38.5 29.5C35 32.5 31.5 37 30 43Z']
};
let _avN = 0;
function avatarArt(id) {
  const a = AV_BY[id] || AVATARS[0], sk = AVSK[a.sk], skd = avShade(sk, -.16), skdd = avShade(sk, -.3), hc = a.hc, hl = avShade(hc, .28), hd = avShade(hc, -.25), F = a.g === 'f', cid = 'avc' + (++_avN);
  const oc = a.oc, ocd = avShade(oc, -.25), ocl = avShade(oc, .2), bgd = avShade(a.bg, -.22), X = k => a.x.includes(k), xc = a.xc || '#743ae8';
  const H = HAIR[a.h] || ['', ''];
  const G = (id, stops, rad = '') => rad ? `<radialGradient id="${cid}${id}" ${rad}>${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`
    : `<linearGradient id="${cid}${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const U = k => `url(#${cid}${k})`, xcc = a.xc || '#743ae8';
  let s = `<defs><clipPath id="${cid}"><circle cx="50" cy="50" r="50"/></clipPath><clipPath id="${cid}fc"><path d="${F ? AVP.faceF : AVP.faceM}"/></clipPath>
    ${G('s', [[0, avShade(sk, .22)], [.5, sk], [.86, avShade(sk, -.14)], [1, avShade(sk, -.24)]], 'cx=".4" cy=".34" r=".78" fx=".36" fy=".28"')}
    ${G('n', [[0, avShade(sk, -.38)], [.5, avShade(sk, -.2)], [1, avShade(sk, -.08)]])}
    ${G('h', [[0, avShade(hc, .42)], [.35, avShade(hc, .08)], [.75, hc], [1, avShade(hc, -.42)]], 'cx=".36" cy=".22" r=".9"')}
    ${G('o', [[0, avShade(oc, .32)], [.45, oc], [1, avShade(oc, -.42)]], 'cx=".5" cy=".05" r="1"')}
    ${G('b', [[0, avShade(a.bg, .38)], [.55, a.bg], [1, avShade(a.bg, -.4)]], 'cx=".38" cy=".3" r=".85"')}
    ${G('w', [[0, '#ffffff'], [.7, '#f1ecf9'], [1, '#cfc4e3']], 'cx=".45" cy=".6" r=".7"')}
    ${G('i', [[0, avShade(a.e, .45)], [.55, a.e], [1, avShade(a.e, -.55)]], 'cx=".45" cy=".65" r=".6"')}
    ${G('x', [[0, avShade(xcc, .45)], [.5, xcc], [1, avShade(xcc, -.38)]], 'cx=".35" cy=".25" r=".9"')}
    ${G('sp', [[0, '#ffffff', .75], [1, '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"')}
    ${G('ao', [[0, '#000000', .45], [1, '#000000', 0]], 'cx=".5" cy=".5" r=".5"')}
    <filter id="${cid}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><g clip-path="url(#${cid})">`;
  /* background: colour, soft light, rings */
  s += `<rect width="100" height="100" fill="${U('b')}"/><circle cx="50" cy="50" r="41" fill="none" stroke="#fff" stroke-width="7" opacity=".07"/><ellipse cx="54" cy="92" rx="44" ry="16" fill="${U('ao')}"/>`;
  s += ``;
  s += `<g transform="translate(-5 -2.5) scale(1.1)"><ellipse cx="55" cy="50" rx="23" ry="27" fill="#000" opacity=".22" filter="url(#${cid}f)"/>`;
  if (a.h === 'hijab') s += `<path d="${H[0]}" fill="${U('h')}"/><path d="M28 70C34 82 42 86 50 86C58 86 66 82 72 70" fill="none" stroke="${avShade(hc, -.2)}" stroke-width="2.2" opacity=".6"/>`;
  /* hair that falls behind the head and shoulders */
  if (a.h === 'manbun') s += `<circle cx="50" cy="11" r="7.5" fill="${U('h')}"/><path d="M44 15H56" stroke="${hd}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (a.h === 'puff') s += `<g transform="translate(4 9.5) scale(.92)"><g fill="${U('h')}"><circle cx="50" cy="13" r="15"/><circle cx="38" cy="9" r="7"/><circle cx="62" cy="9" r="7"/><circle cx="44" cy="2" r="7"/><circle cx="56" cy="2" r="7"/><circle cx="35" cy="19" r="6"/><circle cx="65" cy="19" r="6"/></g><g fill="none" stroke="${hl}" stroke-width="1.3" opacity=".6"><path d="M40 8Q43 5 46 8M52 4Q55 1 58 4M56 13Q59 10 62 13M42 16Q45 13 48 16M36 12Q38 10 40 12"/></g></g>`;
  if (a.h === 'buns') s += `<g fill="${U('h')}"><circle cx="31" cy="17" r="9"/><circle cx="69" cy="17" r="9"/></g><g fill="none" stroke="${hl}" stroke-width="1.4" opacity=".7"><path d="M26 14C28 10 33 9 36 11"/><path d="M64 11C67 9 72 10 74 14"/></g>`;
  /* torso + outfit */
  s += `<path d="${AVP.torso}" fill="${U('o')}"/><path d="M14 92C22 84 33 80 40 79" fill="none" stroke="#fff" stroke-width="1.6" opacity=".28" stroke-linecap="round"/><path d="M8 102C9 93 13 87 19 83C17 90 17 96 18 102Z" fill="${ocd}" opacity=".5"/><path d="M92 102C91 93 87 87 81 83C83 90 83 96 82 102Z" fill="${ocd}" opacity=".5"/>`;
  if (a.o === 'hoodie') s += `<path d="M29 82C31 73 40 69.5 50 69.5C60 69.5 69 73 71 82C65 78.5 58 77.5 50 77.5C42 77.5 35 78.5 29 82Z" fill="${ocl}"/><path d="M45 80V92M55 80V92" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><circle cx="45" cy="93" r="1.4" fill="#fff"/><circle cx="55" cy="93" r="1.4" fill="#fff"/>`;
  if (a.o === 'jacket') s += `<path d="M38 75.8L44 90L50 80L56 90L62 75.8C58 78.8 54 79.8 50 79.8C46 79.8 42 78.8 38 75.8Z" fill="#fff" opacity=".92"/><path d="M38 75.6L33 79L41 96L45 89ZM62 75.6L67 79L59 96L55 89Z" fill="${ocl}"/><path d="M50 80V102" stroke="${ocd}" stroke-width="1.2" opacity=".6"/>`;
  if (a.o === 'tee') s += `<path d="M39.5 75.2C42.5 80.2 46 81.6 50 81.6C54 81.6 57.5 80.2 60.5 75.2" fill="none" stroke="${ocd}" stroke-width="2.4"/><path d="M24 90L25 100M76 90L75 100" stroke="${ocd}" stroke-width="1.4" opacity=".5"/>`;
  if (X('chain')) s += `<path d="M41 79C43 88 57 88 59 79" fill="none" stroke="#e9e1ff" stroke-width="1.8" stroke-dasharray="2 1.2"/><rect x="47.5" y="86.5" width="5" height="6" rx="1.5" fill="#e9e1ff" stroke="#9a6df5" stroke-width=".8"/>`;
  /* neck */
  if (a.h !== 'hijab') s += `<path d="${AVP.neck}" fill="${U('n')}"/><ellipse cx="50" cy="78.5" rx="11" ry="3.4" fill="#000" opacity=".28" filter="url(#${cid}f)"/>`;
  /* back hair */
  if (H[0] && a.h !== 'hijab') s += `<path d="${H[0]}" fill="${U('h')}"/>`;
  if (a.h === 'boxbraids') s += `<g stroke="${hd}" stroke-width="1" opacity=".75" fill="none"><path d="M29 50V92M33 50V95M67 50V95M71 50V92"/><path d="M26 60H38M26 72H38M26 84H39M62 60H74M62 72H74M61 84H74" stroke-dasharray="1.5 1.5"/></g>`;
  if (a.h === 'long' || a.h === 'wavy' || a.h === 'longf') s += `<g fill="none" stroke="${hl}" stroke-width="1.2" opacity=".45"><path d="M30 50C29 62 30 72 32 80"/><path d="M70 50C71 62 70 72 68 80"/></g>`;
  if (a.h === 'locs') s += `<g fill="${U('h')}"><rect x="24.5" y="36" width="6" height="44" rx="3"/><rect x="30" y="40" width="5.5" height="34" rx="2.8"/><rect x="69.5" y="36" width="6" height="44" rx="3"/><rect x="64.5" y="40" width="5.5" height="34" rx="2.8"/></g><g stroke="${hl}" stroke-width=".9" opacity=".55"><path d="M25 46H30M25 56H30M25 66H30M70 46H75M70 56H75M70 66H75"/></g>`;
  if (a.h === 'braid') { let b = ''; for (let i = 0; i < 6; i++) b += `<ellipse cx="${67 - i * .6}" cy="${50 + i * 7.2}" rx="4.4" ry="4.6" fill="${i % 2 ? hc : avShade(hc, .1)}" stroke="${hd}" stroke-width=".8"/>`; s += b + `<path d="M62 92L66.5 98L70 92Z" fill="${U('h')}"/><rect x="61.5" y="89" width="7" height="3" rx="1.5" fill="${xc}"/>`; }
  if (a.h === 'pony') s += `<circle cx="67" cy="24" r="3.6" fill="#ff6bd5"/><path d="M73 34C76 44 76 54 72 62" fill="none" stroke="${hl}" stroke-width="1.3" opacity=".55"/>`;
  /* ears */
  if (a.h !== 'hijab') s += `<ellipse cx="31" cy="45" rx="4" ry="6" fill="${U('s')}"/><ellipse cx="69" cy="45" rx="4" ry="6" fill="${U('s')}"/><path d="M30.2 42.5C29 45 29.6 48 31.2 49.2M69.8 42.5C71 45 70.4 48 68.8 49.2" fill="none" stroke="${skdd}" stroke-width="1.1" opacity=".6"/>`;
  /* face */
  s += `<path d="${F ? AVP.faceF : AVP.faceM}" fill="${U('s')}"/><path d="${AVP.faceSh}" fill="${skdd}" opacity=".12"/><g clip-path="url(#${cid}fc)"><path d="M30 60C36 70 44 73 50 73C56 73 64 70 70 60V76H30Z" fill="${skdd}" opacity=".35" filter="url(#${cid}f)"/>${H[1] && a.h !== 'hijab' ? `<path d="${H[1]}" transform="translate(.8 2.8)" fill="${avShade(sk, -.5)}" opacity=".42" filter="url(#${cid}f)"/>` : ''}${a.h === 'cap' ? `<path d="M28.5 40C35.5 37 42.5 36 50 36C57.5 36 64.5 37 71.5 40V43C64 40 57 39 50 39C43 39 36 40 28.5 43Z" fill="${avShade(sk, -.5)}" opacity=".4" filter="url(#${cid}f)"/>` : ''}${a.h === 'hijab' ? `<path d="M30 46C30 30 39 21 50 21C61 21 70 30 70 46" fill="none" stroke="${avShade(sk, -.5)}" stroke-width="3" opacity=".35" filter="url(#${cid}f)"/>` : ''}</g>`;
  if (X('beard') || X('fullbeard')) s += `<path d="M31.5 46C32 56 36 63 41 67C44 70 47 71.8 50 71.8C53 71.8 56 70 59 67C64 63 68 56 68.5 46C66 54 63 58.5 59 60C56 58 53 57.5 50 58C47 57.5 44 58 41 60C37 58.5 34 54 31.5 46Z" fill="${U('h')}" opacity="${X('fullbeard') ? 1 : .92}"/>`;
  if (X('fullbeard')) s += `<path d="M31 44C31 58 36 68 43 73C46 75.5 48 76.5 50 76.5C52 76.5 54 75.5 57 73C64 68 69 58 69 44C67 54 63 60 58 61.5C55 59 53 58.5 50 59C47 58.5 45 59 42 61.5C37 60 33 54 31 44Z" fill="${U('h')}"/>`;
  if (X('stubble')) s += `<path d="M33 50C34 58 38 64 42 67.5C45 70 47.5 70.8 50 70.8C52.5 70.8 55 70 58 67.5C62 64 66 58 67 50C65 56 61 59.5 57.5 60.5C55 59 52.5 58.7 50 59C47.5 58.7 45 59 42.5 60.5C39 59.5 35 56 33 50Z" fill="${U('h')}" opacity=".28"/>`;
  /* eyes */
  const eye = x => {
    if (X('visor')) return '';
    let e = `<ellipse cx="${x}" cy="46.8" rx="6" ry="${F ? 5.6 : 5.2}" fill="${skdd}" opacity=".3" filter="url(#${cid}f)"/><ellipse cx="${x}" cy="46.2" rx="5" ry="${F ? 4.8 : 4.4}" fill="${U('w')}"/><circle cx="${x + .3}" cy="46.7" r="3.4" fill="${U('i')}"/><circle cx="${x + .3}" cy="46.8" r="1.65" fill="#0d0716"/><path d="M${x - 4.8} 45.2C${x - 2.4} 42.6 ${x + 2.4} 42.6 ${x + 4.8} 45.2C${x + 2.4} 44.4 ${x - 2.4} 44.4 ${x - 4.8} 45.2Z" fill="#000" opacity=".22"/><circle cx="${x + 1.6}" cy="45.2" r="1.25" fill="#fff"/><circle cx="${x - .9}" cy="48.3" r=".6" fill="#fff" opacity=".85"/>`;
    e += `<path d="M${x - 5.3} 45.6Q${x} ${F ? 39.8 : 40.4} ${x + 5.3} 45.6" fill="none" stroke="#1d1530" stroke-width="${F ? 2 : 1.5}" stroke-linecap="round"/>`;
    if (F) e += x < 50 ? `<path d="M${x - 5} 44.6L${x - 7} 42.6" stroke="#1d1530" stroke-width="1.3" stroke-linecap="round"/>` : `<path d="M${x + 5} 44.6L${x + 7} 42.6" stroke="#1d1530" stroke-width="1.3" stroke-linecap="round"/>`;
    return e;
  };
  s += eye(41.5) + eye(58.5);
  /* brows */
  const bc = a.h === 'hijab' ? '#2a1a1e' : (avShade(hc, -.1)), bw = F ? 1.7 : 2.5, sm = a.m === 'smirk';
  s += `<path d="M36.5 ${F ? 38.6 : 39.4}Q41 ${F ? 36 : 37.2} 46 ${sm ? 39.6 : 38.8}" fill="none" stroke="${bc}" stroke-width="${bw}" stroke-linecap="round"/><path d="M54 ${sm ? 38.2 : 38.8}Q59 ${F ? 36 : sm ? 35.8 : 37.2} 63.5 ${F ? 38.6 : 39.4}" fill="none" stroke="${bc}" stroke-width="${bw}" stroke-linecap="round"/>`;
  /* nose */
  s += `<path d="M50.6 48.6C49.6 52 48.6 54 49.7 55C50.7 55.6 52 55.3 52.8 54.4" fill="none" stroke="${skdd}" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>`;
  s += `<ellipse cx="51.3" cy="53.6" rx="1.3" ry=".9" fill="#fff" opacity=".55"/><ellipse cx="44" cy="28.5" rx="8" ry="4.2" fill="${U('sp')}" opacity=".55" transform="rotate(-12 44 28.5)"/><ellipse cx="38" cy="50.5" rx="3.2" ry="2" fill="${U('sp')}" opacity=".5"/><ellipse cx="50" cy="67.6" rx="3" ry="1.3" fill="${U('sp')}" opacity=".45"/>`;
  s += `<g filter="url(#${cid}f)" opacity=".5"><ellipse cx="50.6" cy="56.2" rx="3.4" ry="1.4" fill="${skdd}"/><path d="M48.2 49C47.2 52 47 54 47.6 55.4" stroke="${skdd}" stroke-width="1.6" fill="none"/></g><g filter="url(#${cid}f)" opacity=".18"><ellipse cx="41.5" cy="41.6" rx="5.5" ry="1.6" fill="${skdd}"/><ellipse cx="58.5" cy="41.6" rx="5.5" ry="1.6" fill="${skdd}"/></g>`;
  s += `<path d="M32.4 36C31.4 48 33.6 57 39.4 64.2" fill="none" stroke="${avShade(a.bg, .55)}" stroke-width="1.7" stroke-linecap="round" opacity=".6" filter="url(#${cid}f)"/><path d="M67.8 36C68.6 48 66.4 57 60.6 64.2" fill="none" stroke="${avShade(a.bg, .35)}" stroke-width="1.2" stroke-linecap="round" opacity=".35" filter="url(#${cid}f)"/>`;
  /* cheeks */
  s += `<g filter="url(#${cid}f)"><ellipse cx="37.5" cy="54.2" rx="${X('blushx') ? 5 : 4.2}" ry="2.8" fill="#ff5a8a" opacity="${X('blushx') ? .6 : .32}"/><ellipse cx="62.5" cy="54.2" rx="${X('blushx') ? 5 : 4.2}" ry="2.8" fill="#ff5a8a" opacity="${X('blushx') ? .6 : .32}"/></g>`;
  if (X('freckles')) s += `<g fill="${skdd}" opacity=".6"><circle cx="36" cy="51" r=".7"/><circle cx="38.6" cy="52.4" r=".7"/><circle cx="35.6" cy="53.8" r=".6"/><circle cx="64" cy="51" r=".7"/><circle cx="61.4" cy="52.4" r=".7"/><circle cx="64.4" cy="53.8" r=".6"/></g>`;
  /* mouth */
  if (X('beard') || X('fullbeard')) s += `<path d="M43.5 57.6C46 55.4 48.5 55.8 50 57C51.5 55.8 54 55.4 56.5 57.6C54 59 52 59.2 50 58.7C48 59.2 46 59 43.5 57.6Z" fill="${hd}"/>`;
  if (a.m === 'grin') s += `<path d="M43.5 59.4C45 66 55 66 56.5 59.4Z" fill="#5a1530"/><path d="M44.4 59.8H55.6C55.4 61.4 44.6 61.4 44.4 59.8Z" fill="#fff"/><path d="M46.5 63.6C48.5 62.2 51.5 62.2 53.5 63.6C52 64.8 48 64.8 46.5 63.6Z" fill="#ff6b8a"/>`;
  else if (a.m === 'smirk') s += `<path d="M45 61.2C48.5 62.8 53 62.2 56.2 58.8" fill="none" stroke="#7a2338" stroke-width="1.9" stroke-linecap="round"/>`;
  else if (a.m === 'lips') s += `<path d="M44 59.8C46 58.6 48.5 58.4 50 59.4C51.5 58.4 54 58.6 56 59.8C54 65.4 46 65.4 44 59.8Z" fill="${a.lc}"/><path d="M44 59.8C46 58.6 48.5 58.4 50 59.4C51.5 58.4 54 58.6 56 59.8C53 60.8 47 60.8 44 59.8Z" fill="${avShade(a.lc, -.25)}"/><path d="M44.5 59.8C47 61.6 53 61.6 55.5 59.8" fill="none" stroke="${avShade(a.lc, -.3)}" stroke-width="1"/><ellipse cx="48.4" cy="62.4" rx="2.4" ry=".8" fill="#fff" opacity=".6"/>`;
  else s += `<path d="M44.5 59.8C47 63.4 53 63.4 55.5 59.8" fill="none" stroke="#7a2338" stroke-width="1.9" stroke-linecap="round"/>`;
  /* front hair */
  if (a.h === 'curly') { s += `<path d="${H[1]}" fill="${U('h')}"/><g fill="${U('h')}">${[[28, 31], [29.5, 22], [36, 14.5], [45, 10.5], [55, 10], [63.5, 13], [70, 20], [72.5, 29], [33, 27], [67, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.6"/>`).join('')}</g><g fill="none" stroke="${hl}" stroke-width="1.2" opacity=".55">${[[36, 17], [46, 13], [56, 12.5], [64, 16], [30, 25], [70, 24]].map(([x, y]) => `<path d="M${x - 2.5} ${y}Q${x} ${y - 3} ${x + 2.5} ${y}"/>`).join('')}</g>`; }
  else if (a.h === 'cap') s += `<path d="M29.5 44C29 40.5 29.2 37.8 30.4 35.6L34 36.8C32.6 39 31.4 41.5 30.6 44.5ZM70.5 44C71 40.5 70.8 37.8 69.6 35.6L66 36.8C67.4 39 68.6 41.5 69.4 44.5Z" fill="${U('h')}"/><path d="M28.5 38C28.5 22.5 38 14.5 50 14.5C62 14.5 71.5 22.5 71.5 38C64.5 35 57.5 34 50 34C42.5 34 35.5 35 28.5 38Z" fill="${U('x')}"/><path d="M28.5 38C35.5 35 42.5 34 50 34C57.5 34 64.5 35 71.5 38L71.2 40.6C64.4 37.8 57.2 36.8 50 36.8C42.8 36.8 35.6 37.8 28.8 40.6Z" fill="${avShade(xc, -.25)}"/><path d="M50 14.5V34" stroke="${avShade(xc, -.25)}" stroke-width="1.2"/><circle cx="50" cy="15" r="1.6" fill="${avShade(xc, -.25)}"/><path d="M38 18C42 16 47 15.5 50 15.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".45" fill="none"/><path d="M41 31H59" stroke="${avShade(xc, -.35)}" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
  else if (H[1]) s += `<path d="${H[1]}" fill="${U('h')}"/>`;
  if (H[1] && a.h !== 'hijab') s += `<path d="M30 44C28.5 33 31 24 36 18" fill="none" stroke="${avShade(a.bg, .5)}" stroke-width="1.6" stroke-linecap="round" opacity=".55" filter="url(#${cid}f)"/>`;
  /* hair shine */
  const shine = { crop: 'M40 17.5C46 15 55 15 61 18', quiff: 'M44 15.5C52 11.5 61 12 66 16', sidepart: 'M44 16.5C52 14.5 60 16 65 20', spiky: 'M42 16C47 13 55 13 60 16', buzz: 'M40 19.5C46 17.8 54 17.8 60 19.5', manbun: 'M40 19C46 17 54 17 60 19', long: 'M41 18C46 16 54 16 59 18', locs: 'M41 17C46 15 54 15 59 17', longf: 'M53 16C58 16.5 63 19 66 23', bob: 'M40 19C46 17 54 17 60 19', puff: 'M40 21C46 19 54 19 60 21', buns: 'M40 19C46 17.5 54 17.5 60 19', braid: 'M41 18.5C45 16.8 48 17 49.5 18.5M51 18.5C53 17 56 16.8 59.5 18.5', wavy: 'M41 18.5C45 16.8 48 17 49.5 18.5M51 18.5C53 17 56 16.8 59.5 18.5', pony: 'M40 19C46 17 54 17 60 19', boxbraids: 'M41 18.5C45 16.8 48 17 49.5 18.5M51 18.5C53 17 56 16.8 59.5 18.5', pixie: 'M44 17C51 15 59 16.5 64 20.5' }[a.h];
  if (shine) s += `<path d="${shine}" fill="none" stroke="${avShade(hc, .55)}" stroke-width="3.2" stroke-linecap="round" opacity=".55" filter="url(#${cid}f)"/><path d="${shine}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>`;
  if (a.h === 'sidepart') s += `<path d="M41 23.5C40 19 41.5 15.8 43.5 14.2" fill="none" stroke="${hd}" stroke-width="1.2"/>`;
  if (a.h === 'boxbraids') s += `<g stroke="${hd}" stroke-width=".9" opacity=".7" fill="none"><path d="M36 22L33 34M41 18L38 28M59 18L62 28M64 22L67 34"/></g>`;
  if (a.h === 'locs') s += `<g fill="${U('h')}"><rect x="38" y="24" width="5" height="13" rx="2.5" transform="rotate(14 40.5 30)"/><rect x="57" y="24" width="5" height="13" rx="2.5" transform="rotate(-14 59.5 30)"/></g>`;
  if (a.h === 'hijab') s += `<path d="M33.5 22.8C37.7 17.2 43.5 15 50 15C56.5 15 62.3 17.2 66.5 22.8" fill="none" stroke="#fff" stroke-width="1.4" opacity=".3"/><path d="M50 15C55 20 61 30 69.4 47" fill="none" stroke="${avShade(hc, -.2)}" stroke-width="1.2" opacity=".55"/>`;
  /* headbands */
  if (X('band')) s += `<path d="M29.8 33.5C36 29 43 27.5 50 27.5C57 27.5 64 29 70.2 33.5L70.6 37.6C64 33.2 57 31.6 50 31.6C43 31.6 36 33.2 29.4 37.6Z" fill="${xc}"/>`;
  if (X('hband')) s += `<path d="M30.4 34.5C36 28.5 43 26 50 26C57 26 64 28.5 69.6 34.5L69.8 38.5C64 32.5 57 30 50 30C43 30 36 32.5 30.2 38.5Z" fill="${xc}"/><circle cx="64" cy="29" r="3.6" fill="${avShade(xc, .25)}"/>`;
  /* jewellery */
  if (X('hoops')) s += `<circle cx="31" cy="54.5" r="3.2" fill="none" stroke="${xc === '#ff3b5c' ? '#e9e1ff' : xc}" stroke-width="1.5"/><circle cx="69" cy="54.5" r="3.2" fill="none" stroke="${xc === '#ff3b5c' ? '#e9e1ff' : xc}" stroke-width="1.5"/>`;
  if (X('studs')) s += `<circle cx="31.2" cy="50.6" r="1.4" fill="#e9e1ff" stroke="#9a6df5" stroke-width=".6"/><circle cx="68.8" cy="50.6" r="1.4" fill="#e9e1ff" stroke="#9a6df5" stroke-width=".6"/>`;
  if (X('stars')) s += `<path d="M31 50.5L31.9 52.6L34 53L32.4 54.4L32.9 56.6L31 55.4L29.1 56.6L29.6 54.4L28 53L30.1 52.6Z" fill="#e9e1ff"/><path d="M69 50.5L69.9 52.6L72 53L70.4 54.4L70.9 56.6L69 55.4L67.1 56.6L67.6 54.4L66 53L68.1 52.6Z" fill="#e9e1ff"/>`;
  /* eyewear */
  if (X('glasses')) s += `<g fill="#fff" fill-opacity=".14" stroke="#1d1530" stroke-width="1.6"><rect x="35" y="41" width="13" height="10" rx="4"/><rect x="52" y="41" width="13" height="10" rx="4"/></g><path d="M48 45C49.3 44 50.7 44 52 45M35 44.5L31.5 43M65 44.5L68.5 43" stroke="#1d1530" stroke-width="1.6" fill="none"/>`;
  if (X('visor')) s += `<path d="M31 41.5C37 39 44 38.2 50 38.2C56 38.2 63 39 69 41.5L68 49.5C62 51.5 56 52 50 51C44 52 38 51.5 32 49.5Z" fill="${U('x')}"/><path d="M31 41.5C37 39 44 38.2 50 38.2C56 38.2 63 39 69 41.5L68.6 44.5C62.6 42.2 56 41.5 50 41.5C44 41.5 37.4 42.2 31.4 44.5Z" fill="#fff" opacity=".35"/><path d="M36 47L41 42.5M40 48.2L45 43.4" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".7"/><path d="M30 44L27.5 43M70 44L72.5 43" stroke="#1d1530" stroke-width="2"/>`;
  /* headphones / mic */
  if (X('phones')) s += `<path d="M26.5 46C25 24 36.5 11 50 11C63.5 11 75 24 73.5 46" fill="none" stroke="${avShade(xc, -.3)}" stroke-width="4.6" stroke-linecap="round"/><path d="M27.8 40C27 24 37.5 13.5 50 13.5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".35"/><rect x="22.5" y="38" width="10" height="16" rx="5" fill="${U('x')}"/><rect x="67.5" y="38" width="10" height="16" rx="5" fill="${U('x')}"/><rect x="24.5" y="40.5" width="3" height="10" rx="1.5" fill="#fff" opacity=".45"/><rect x="69.5" y="40.5" width="3" height="10" rx="1.5" fill="#fff" opacity=".45"/>`;
  if (X('mic')) s += `<path d="M69 48C70 54 66 59 58 60.5" fill="none" stroke="#1d1530" stroke-width="1.6" stroke-linecap="round"/><circle cx="57.5" cy="60.6" r="2" fill="#1d1530"/><rect x="66.5" y="42" width="5" height="9" rx="2.5" fill="#1d1530"/>`;
  s += `</g></g><circle cx="50" cy="50" r="49.3" fill="none" stroke="#fff" stroke-width="1.4" opacity=".35"/>`;
  return s;
}
const avatarSVG = (id, cls = 'th') => sv(avatarArt(id), '0 0 100 100', cls);

/* ---------- shop category ---------- */
SHOP.avatar = AVATARS.map(a => { const it = { id: a.id, n: a.n }; if (a.gm) it.g = a.gm; else it.p = a.p; return it; });
CAT_N.avatar = 'Avatar';
SHOP_TABS2.splice(2, 0, { id: 'avatar', n: 'Avatars' });
if (!SAVE.own.avatar) SAVE.own.avatar = [];
['m1', 'm2', 'f1', 'f2'].forEach(id => { if (!SAVE.own.avatar.includes(id)) SAVE.own.avatar.push(id); });
if (!SAVE.eq.avatar) SAVE.eq.avatar = 'm1';
{ const _it = itemThumb; itemThumb = function (cat, id) { return cat === 'avatar' ? avatarSVG(id) : _it(cat, id); }; }
{ const _fr = frameSVG; frameSVG = function (id, inner) { return _fr(id, inner != null ? inner : `<g transform="translate(14 14) scale(.72)">${avatarArt(SAVE.eq.avatar || 'm1')}</g>`); }; }
{ const _eq = equip; equip = function (cat, id) { _eq(cat, id); if (cat === 'avatar') { SAVE.avPick = 1; save(); } }; }

/* ---------- picker sheet ---------- */
let AVG = 'm', AVSEL = null;
function avatarSheet(first) {
  AVSEL = SAVE.eq.avatar; AVG = (AV_BY[AVSEL] || {}).g || 'm';
  const w = sheet(`<div class="avsheet"></div>`, { cls: 'tall', onClose: () => { renderNav && renderNav(); RENDER[CUR] && RENDER[CUR](); } });
  const box = w.querySelector('.avsheet');
  const draw = () => {
    const a = AV_BY[AVSEL], it = SHOP.avatar.find(x => x.id === AVSEL), r = rarity(it), own = owns('avatar', AVSEL), eq = SAVE.eq.avatar === AVSEL;
    const got = AVATARS.filter(x => owns('avatar', x.id)).length;
    const act = eq ? `<button class="btn pri big" data-x="close">${first ? "LET'S PLAY" : 'LOOKING GOOD'}</button>` : own ? `<button class="btn pri big" data-x="equip">USE THIS AVATAR</button>`
      : it.g ? `<button class="btn pri big" data-x="buy">${ICO.gem} UNLOCK · ${fmt(it.g)}</button>` : `<button class="btn pri big" data-x="buy">${ICO.coin} UNLOCK · ${fmt(price(it.p))}</button>`;
    box.innerHTML = `<h2 class="an ctr">${first ? 'PICK YOUR LOOK' : 'AVATARS'}</h2><p class="muted ctr sm">${got}/20 unlocked · win chests and deals for more</p>
      <div class="avhero r-${r}"><i class="avrays"></i><div class="avbig">${frameSVG(SAVE.eq.frame, `<g transform="translate(14 14) scale(.72)">${avatarArt(AVSEL)}</g>`)}</div>
        <span class="rtag big">${RAR[r]}</span><b class="an">${esc(a.n)}</b>${own ? '' : `<em class="avlock">${ICO.lock || ''}Locked</em>`}</div>
      <div class="avact">${act}</div>
      <div class="avseg"><button class="${AVG === 'm' ? 'on' : ''}" data-g="m">MALE</button><button class="${AVG === 'f' ? 'on' : ''}" data-g="f">FEMALE</button></div>
      <div class="avgrid">${AVATARS.filter(x => x.g === AVG).map(x => { const o = owns('avatar', x.id), it2 = SHOP.avatar.find(y => y.id === x.id);
        return `<button class="avc r-${rarity(it2)} ${x.id === AVSEL ? 'avsel' : ''} ${o ? '' : 'avlk'}" data-a="${x.id}">${avatarSVG(x.id)}<small>${esc(x.n)}</small>${o ? '' : `<i class="avp">${it2.g ? ICO.gem + fmt(it2.g) : ICO.coin + fmt(it2.p)}</i>`}${SAVE.eq.avatar === x.id ? '<i class="avok">✓</i>' : ''}</button>`; }).join('')}</div>
      <button class="btn alt" data-x="shop">More in the Shop</button>`;
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { AVSEL = b.dataset.a; SFX.tap && SFX.tap(); draw(); });
    box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { AVG = b.dataset.g; draw(); });
    const x = k => box.querySelector(`[data-x=${k}]`);
    if (x('close')) x('close').onclick = () => w.close();
    if (x('equip')) x('equip').onclick = () => { SAVE.eq.avatar = AVSEL; SAVE.avPick = 1; save(); SFX.win && SFX.win(); draw(); };
    if (x('buy')) x('buy').onclick = () => {
      if (it.g ? SAVE.gems < it.g : SAVE.coins < price(it.p)) return toast(it.g ? `You need ${fmt(it.g - SAVE.gems)} more gems` : `You need ${fmt(price(it.p) - SAVE.coins)} more coins`);
      if (it.g) addGems(-it.g); else addCoins(-price(it.p), false);
      SAVE.own.avatar.push(AVSEL); SAVE.eq.avatar = AVSEL; SAVE.avPick = 1; save(); SFX.victory && SFX.victory(); confetti && confetti(90); toast(`${a.n} unlocked!`, 'ok'); draw();
    };
    x('shop').onclick = () => { w.close(); SHOPTAB = 'avatar'; window._quiet = false; go('shop'); };
  };
  draw();
}
ACT.avatars = () => avatarSheet();
/* settings: avatar card on top */
{ const _ss = settingsSheet; settingsSheet = function () {
    _ss(); const h2 = [...document.querySelectorAll('.sheet h2')].pop(); if (!h2) return;
    const card = document.createElement('button'); card.className = 'avcard'; card.innerHTML = `${frameSVG(SAVE.eq.frame)}<span><small>Your avatar</small><b>${esc((AV_BY[SAVE.eq.avatar] || AVATARS[0]).n)}</b></span><i class="an">CHANGE</i>`;
    card.onclick = () => avatarSheet(); h2.after(card);
  }; }
/* first launch after this update: offer the picker once, right after the welcome screen */
window.TT_AFTER_WELCOME = () => { if (SAVE.avPick) return; SAVE.avPick = 1; save(); setTimeout(() => { if (!document.body.classList.contains('playing') && !SHEETS.length) avatarSheet(true); }, 300); };
