'use strict';
/* ================= TAP TRAP — GAME DATA ================= */
const VERSION = '1.0.0';
const LEVELS_LIVE = 10000;             // 100 worlds × 100 levels
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.sanxgraphikians.taptrap';

const WORLDS = []; // 100 worlds, built in microgames2.js (one per new category)

/* ---------- Bots for Challenge the World ---------- */
const BOTS = [
  { id: 'lite', name: 'FUSE Lite', lv: 1, lo: 1200, hi: 2000, cos: 'none' },
  { id: 'std', name: 'FUSE Standard', lv: 15, lo: 2000, hi: 3000, cos: 'shades' },
  { id: 'pro', name: 'FUSE Pro', lv: 35, lo: 3000, hi: 4200, cos: 'party' },
  { id: 'elite', name: 'FUSE Elite', lv: 60, lo: 4200, hi: 5600, cos: 'pirate' },
  { id: 'legend', name: 'FUSE Legend', lv: 100, lo: 5600, hi: 7500, cos: 'crown' }
];

/* ---------- Modes ---------- */
const MODES = [
  { id: 'campaign', name: 'Campaign', sub: '10,000 levels across 100 worlds', lv: 1, ic: 'map' },
  { id: 'endless', name: 'Endless', sub: 'Every challenge, faster and faster', lv: 3, ic: 'heart' },
  { id: 'blitz', name: 'Blitz 60', sub: '60 seconds. Clear as many as you can.', lv: 5, ic: 'clock' },
  { id: 'daily', name: 'Daily Trap', sub: 'Same challenges for the whole world', lv: 8, ic: 'cal' },
  { id: 'boss', name: 'Boss Rush', sub: 'Every boss, back to back', lv: 11, ic: 'fuse' },
  { id: 'impossible', name: 'IMPOSSIBLE 100', sub: '100 in a row. One heart. Ten tiers of chaos.', lv: 10, ic: 'skull' },
  { id: 'duel', name: 'Duels', sub: 'Beat FUSE bots or a friend', lv: 12, ic: 'vs' },
  { id: 'practice', name: 'Practice', sub: 'Train one category at a time', lv: 15, ic: 'rule' },
  { id: 'perfect', name: 'Perfect Run', sub: 'One mistake and it is over', lv: 20, ic: 'star' }
];

/* ---------- Weekly event pool (3 featured each week) ---------- */
const EVENTS = [
  { id: 'shuffle', name: 'Shuffle Storm', ic: 'shuffle', acc: '#9a6df5', sub: 'The answers never sit still.', rules: ['Answer buttons swap places every second', 'The bomb shuffles too, so look before you tap', 'Points are worth 1.5×'], mods: { mech: 'shuffle', ptsMul: 1.5 } },
  { id: 'lights', name: 'Lights Out', ic: 'bulb', acc: '#743ae8', sub: 'One peek. Then darkness.', rules: ['You see each challenge for a moment', 'Then the lights go out: answer from memory', 'Points are worth 2×'], mods: { mech: 'lights', ptsMul: 2, durMul: 1.25 } },
  { id: 'flip', name: 'Upside Down', ic: 'flip', acc: '#8a55f7', sub: 'FUSE turned your world over.', rules: ['Tap challenges can spin upside down', 'Read it flipped, tap it flipped', 'Points are worth 1.5×'], mods: { mech: 'flip', ptsMul: 1.5 } },
  { id: 'shrink', name: 'Shrink Ray', ic: 'shrink', acc: '#6a2fe0', sub: 'Every win makes the stage smaller.', rules: ['Each win shrinks the stage a little more', 'Smaller stage = bigger points (up to 3×)', 'One mistake and it grows back'], mods: { mech: 'shrink' } },
  { id: 'rain', name: 'Bomb Rain', ic: 'bomb', acc: '#e0243f', sub: 'Bombs fall from the sky.', rules: ['Bombs rain across every challenge', 'Touch one and you lose a heart', 'Points are worth 2×'], mods: { mech: 'rain', ptsMul: 2 } },
  { id: 'glass', name: 'Glass Heart', ic: 'heart', acc: '#c3abff', sub: 'One heart. Three times the points.', rules: ['You play with a single heart', 'Every 8 wins in a row grows a glass shield', 'Points are worth 3×'], mods: { mech: 'glass', hearts: 1, ptsMul: 3 } },
  { id: 'gold', name: 'Gold Rush', ic: 'coin', acc: '#9a6df5', sub: 'Faster answers mine more gold.', rules: ['Every win drops gold for the time you have left', 'Tap a bomb and you lose half your gold', 'All gold becomes coins at the end'], mods: { mech: 'gold' } },
  { id: 'timebomb', name: 'Time Bomb', ic: 'clock', acc: '#e0243f', sub: 'No hearts. Just a ticking clock.', rules: ['You start with a 30 second fuse', 'Every win adds 2.5 seconds, every mistake burns 6', 'When the fuse hits zero, BOOM'], mods: { mech: 'timebomb', time: 30, noHeartLoss: true, ptsMul: 1.5 } },
  { id: 'jackpot', name: 'Jackpot Spin', ic: 'slot', acc: '#8a55f7', sub: 'Every win spins the reel.', rules: ['Each win drops a symbol on a 3-slot reel', 'Three of a kind = JACKPOT (gems pay extra)', 'Three bombs = BUST, your streak is gone'], mods: { mech: 'jackpot' } },
  { id: 'searchlight', name: 'Searchlight', ic: 'search', acc: '#5a24c9', sub: 'The stage is dark. Follow the light.', rules: ['Only a moving spotlight shows the stage', 'Bombs hide in the dark too', 'Points are worth 2×'], mods: { mech: 'searchlight', ptsMul: 2, durMul: 1.3 } },
  { id: 'mirror', name: 'Mirror World', ic: 'mirror', acc: '#9a6df5', sub: 'FUSE put the stage in a mirror.', rules: ['The stage is flipped left to right', 'Swipes are mirrored too', 'Points are worth 1.5×'], mods: { mech: 'mirror', ptsMul: 1.5, durMul: 1.15 } },
  { id: 'blind', name: 'Blind Rules', ic: 'blind', acc: '#743ae8', sub: 'Guess the rule before it shows.', rules: ['Every rule is hidden for the first second', 'Answer before it shows for 3× points', 'Wait, and you play it safe at 1×'], mods: { mech: 'blind' } }
];
const EV_MILES = [1500, 3500, 6000, 9000, 13000];
const EV_REW = [{ c: 150 }, { c: 300 }, { g: 5 }, { c: 600, boost: { shield: 1 } }, { g: 15, c: 800 }];

/* ---------- Festival events (fixed dates, repeat every year, worldwide) ---------- */
/* Festivals repeat every year. Fixed-date festivals use from/to (MM-DD); moon-calendar festivals list their window per year.
   Listed in priority order: if two windows touch, the first one wins. */
const FESTIVALS = [
  { id: 'ny', name: 'New Year Blast', tag: 'COUNTDOWN TO MIDNIGHT', from: '12-29', to: '01-04', acc: '#9a6df5', acc2: '#3ee6ff', theme: 'fireworks', costume: 'party', mech: 'midnight', sub: 'Every 10th challenge strikes midnight.',
    rules: ['Every 10th challenge is a MIDNIGHT round worth 3×', 'Fireworks explode on every streak of 5', 'Final prize: Confetti tap effect'], prize: { cat: 'fx', id: 'confetti' },
    taunts: ['New year. Same old traps.', 'My resolution? Beat you.', '3… 2… 1… BOOM!'] },
  { id: 'lunar', name: 'Lunar New Year', tag: 'RED ENVELOPES ARE FALLING', dates: { 2027: ['02-04', '02-10'], 2028: ['01-23', '01-29'], 2029: ['02-09', '02-13'], 2030: ['01-31', '02-03'] }, acc: '#e0243f', acc2: '#ff8a7a', theme: 'lanterns', costume: 'lion', mech: 'envelopes', sub: 'Lucky red envelopes hide in the answers.',
    rules: ['Red envelopes appear among the answers', 'Tap one for lucky coins or gems, it never costs a heart', 'Final prize: Lion Dance FUSE costume'], prize: { cat: 'fuse', id: 'lion' },
    taunts: ['Lucky year? Not against me.', 'Lanterns up. Guard down?', 'May your envelopes be full.'] },
  { id: 'eid', name: 'Eid Moon Night', tag: 'THE CRESCENT IS HERE', dates: { 2027: ['03-07', '03-13'], 2028: ['02-24', '03-01'], 2029: ['02-14', '02-20'], 2030: ['02-04', '02-10'] }, acc: '#743ae8', acc2: '#c3abff', theme: 'moon', costume: 'moon', mech: 'moon', sub: 'Lanterns of generosity light every win.',
    rules: ['Every win lights a lantern worth bonus coins', 'Moonlight: every timer is 20% longer', 'Final prize: Crescent Moon FUSE costume'], prize: { cat: 'fuse', id: 'moon' },
    taunts: ['Eid Mubarak. Now play.', 'Even I am generous tonight.', 'The moon is watching you.'] },
  { id: 'holi', name: 'Holi Colour Clash', tag: 'THROW YOUR COLOURS', dates: { 2027: ['03-19', '03-25'], 2028: ['03-08', '03-14'], 2029: ['02-26', '03-04'], 2030: ['03-16', '03-22'] }, acc: '#ff3b8a', acc2: '#3ee6ff', theme: 'powder', costume: 'holi', mech: 'colour', sub: 'FUSE splashes colour on your stage.',
    rules: ['Colour splashes cover part of the stage', 'Every 5 wins in a row: COLOUR BURST, 2× points', 'Final prize: Rainbow tap effect'], prize: { cat: 'fx', id: 'rainbow' },
    taunts: ['Bura na mano, Holi hai!', 'You look good in pink.', 'Colour me unbeatable.'] },
  { id: 'diwali', name: 'Diwali Festival of Lights', tag: 'LIGHT UP THE NIGHT', dates: { 2027: ['10-24', '10-30'], 2028: ['10-13', '10-20'], 2029: ['11-02', '11-08'], 2030: ['10-21', '10-27'] }, acc: '#ff6b3d', acc2: '#ff3b8a', theme: 'diyas', costume: 'diya', mech: 'diyas', sub: 'Light 10 diyas. Set the sky on fire.',
    rules: ['Every win lights a diya, 10 in a row bursts the sky', 'A full row of light pays 500 bonus points', 'Final prize: Diya Flame FUSE costume'], prize: { cat: 'fuse', id: 'diya' },
    taunts: ['Happy Diwali. Watch your step.', 'Lights on. Bombs too.', 'Brighter than you think.'] },
  { id: 'hallo', name: 'Halloween Night', tag: 'THE GHOSTS ARE AWAKE', from: '10-28', to: '11-01', acc: '#ff6b3d', acc2: '#9a6df5', theme: 'bats', costume: 'witch', mech: 'ghost', sub: 'Ghost answers fade in and out.',
    rules: ['Answers turn into ghosts and fade away', 'Trap twists 70% of the time', 'Final prize: Smoke explosion'], prize: { cat: 'boom', id: 'smoke' },
    taunts: ['Boo. Did I scare you?', 'Trick or TRAP?', 'Your answers are ghosting you.'] },
  { id: 'xmas', name: 'Christmas Trap', tag: 'GIFTS OR COAL?', from: '12-15', to: '12-27', acc: '#e0243f', acc2: '#2fcf6c', theme: 'snow', costume: 'santa', mech: 'gifts', sub: 'Gifts hide in the answers. Some are coal.',
    rules: ['Gift boxes appear among the answers', 'Most gifts pay coins, some hide coal bombs', 'Final prize: Santa FUSE costume'], prize: { cat: 'fuse', id: 'santa' },
    taunts: ['Naughty list. You.', 'Ho ho BOOM!', 'I got you a gift. It ticks.'] },
  { id: 'val', name: 'Valentine Hearts', tag: 'LOVE IS A TRAP', from: '02-11', to: '02-16', acc: '#ff3b8a', acc2: '#c3abff', theme: 'hearts', costume: 'hearts', mech: 'love', sub: 'Catch floating hearts to heal.',
    rules: ['Start with 4 hearts', 'Pink hearts float in: tap one to heal', 'Final prize: Hearts tap effect'], prize: { cat: 'fx', id: 'hearts' },
    taunts: ['Be mine… or be trapped.', 'Roses are red. So am I.', 'You had me at BOOM.'] },
  { id: 'earth', name: 'Earth Week', tag: 'GROW SOMETHING GREAT', from: '04-19', to: '04-25', acc: '#2fcf6c', acc2: '#3ee6ff', theme: 'leaves', costume: 'leaf', mech: 'grow', sub: 'Every win grows your tree.',
    rules: ['Each win grows your tree one step', '10 wins in a row: full bloom, +300 points', 'Final prize: Mint board'], prize: { cat: 'board', id: 'mint' },
    taunts: ['Even trees fear me.', 'Plant a win. If you can.', 'Go green. Go fast.'] },
  { id: 'music', name: 'World Music Week', tag: 'FEEL THE BEAT', from: '06-18', to: '06-24', acc: '#9a6df5', acc2: '#ff3b8a', theme: 'notes', costume: 'phones', mech: 'beat', sub: 'Answer on the beat for double points.',
    rules: ['The whole stage pulses to a beat', 'Answer right on a beat: ON BEAT, 2× points', 'Final prize: Drum Kit sounds'], prize: { cat: 'sound', id: 'drums' },
    taunts: ['Drop the beat. Not the ball.', 'You are off-beat.', 'My bass is louder.'] },
  { id: 'friend', name: 'Friendship Week', tag: 'BETTER TOGETHER', from: '08-01', to: '08-07', acc: '#6cc4ff', acc2: '#9a6df5', theme: 'stars', costume: 'shades', mech: 'buddy', sub: 'Your buddy saves you every 5 wins.',
    rules: ['Every 5 wins in a row your buddy gives a shield', 'All coins are doubled', 'Final prize: Double Ring frame'], prize: { cat: 'frame', id: 'double' },
    taunts: ['Bring a friend. Lose together.', 'Friends? I prefer fans.', 'Who saves you now?'] }
];

/* ---------- Daily & weekly quests ---------- */
const QUESTS = [
  { k: 'gems', t: 'Clear {n} challenges', d: [15, 25, 40], w: 300 },
  { k: 'runs', t: 'Play {n} runs', d: [3, 5, 7], w: 30 },
  { k: 'combo', t: 'Reach a {n} streak', d: [5, 8, 12], w: 20, max: 1 },
  { k: 'rules', t: 'Win {n} boss rounds', d: [2, 4, 6], w: 30 },
  { k: 'fevers', t: 'Trigger Fever {n} times', d: [1, 2, 4], w: 25 },
  { k: 'levels', t: 'Clear {n} levels', d: [2, 4, 6], w: 25 },
  { k: 'score', t: 'Score {n} in one run', d: [1500, 3000, 5000], w: 12000, max: 1 },
  { k: 'stars', t: 'Earn {n} stars', d: [3, 6, 9], w: 40 },
  { k: 'dodge', t: 'Clear {n} challenges in under 1 second', d: [3, 6, 10], w: 60 },
  { k: 'bosses', t: 'Defeat {n} boss', d: [1, 1, 2], w: 5 }
];

/* ---------- Trap Trials (50) ---------- */
const TRIALS = [];
(() => {
  const add = (id, name, desc, test, rew) => TRIALS.push({ id, name, desc, test, rew });
  const R = i => i < 3 ? { c: 150 + i * 150 } : { c: 500 + i * 100, g: 5 * (i - 2) };
  [['endless', 'Endless', [1500, 3000, 6000, 10000, 15000]], ['blitz', 'Blitz 60', [1000, 2000, 3500, 5000, 7000]], ['practice', 'Practice', [1000, 2500, 4500, 7000, 10000]], ['daily', 'Daily Trap', [1000, 2000, 3500, 5000, 7000]], ['perfect', 'Perfect Run', [500, 1200, 2500, 4000, 6000]]]
    .forEach(([m, n, a]) => a.forEach((v, i) => add(m + i, `${n} ${fmtK(v)}`, `Score ${v.toLocaleString('en-US')} in ${n}`, r => r.mode === m && r.score >= v, R(i))));
  [5, 10, 15, 20, 30].forEach((v, i) => add('combo' + i, `Streak ${v}`, `Clear ${v} challenges in a row`, r => r.bestCombo >= v, R(i)));
  [1, 2, 3, 4, 5].forEach((v, i) => add('fever' + i, `Fever ×${v}`, `Trigger Fever ${v} times in one run`, r => r.fevers >= v, R(i)));
  [1, 2, 3, 4, 5].forEach((v, i) => add('rush' + i, `Boss Rush ${v}`, `Defeat ${v} boss${v > 1 ? 'es' : ''} in one Boss Rush`, r => r.mode === 'boss' && r.bosses >= v, R(i)));
  [3, 6, 10].forEach((v, i) => add('rev' + i, `Trap Master ${i + 1}`, `Beat ${v} trap twists in one run`, r => r.reverseClean >= v, R(i + 1)));
  [['clear', 'Clean Sweep', 'Clear a level with zero mistakes'], ['boss', 'Flawless Boss', 'Defeat a boss with zero mistakes'], ['clear', 'Speed Sweep', 'Clear a level with 5+ challenges under 1 second']].forEach(([g, n, dsc], i) => add('clean' + i, n, dsc, r => r.mode === 'level' && r.win && r.goal === g && (i === 2 ? r.dodge >= 5 : r.mistakes === 0), R(i + 1)));
  add('boss1h', 'Last Breath', 'Defeat a boss with only 1 heart left', r => r.mode === 'level' && r.goal === 'boss' && r.win && r.hearts === 1, { c: 600, g: 10 });
  [1600, 1300, 1000].forEach((v, i) => add('react' + i, `${(v / 1000).toFixed(1)}s Brain`, `Average solve time under ${(v / 1000).toFixed(1)}s (15+ challenges)`, r => r.taps >= 15 && r.avg > 0 && r.avg < v, R(i + 2)));
})();
function fmtK(v) { return v >= 1000 ? (v / 1000) + 'K' : String(v); }

/* ---------- Achievements (10 × 10 = 100) ---------- */
const ACH = [
  { k: 'gems', n: 'Challenger', t: 'Clear {n} challenges', a: [50, 200, 500, 1000, 2500, 5000, 10000, 20000, 40000, 80000] },
  { k: 'dodge', n: 'Lightning Brain', t: 'Clear {n} challenges in under 1s', a: [10, 50, 150, 400, 800, 1500, 3000, 6000, 12000, 25000] },
  { k: 'levels', n: 'Explorer', t: 'Clear {n} levels', a: [5, 25, 100, 250, 500, 1000, 2500, 5000, 7500, 10000] },
  { k: 'stars', n: 'Star Collector', t: 'Earn {n} stars', a: [10, 50, 200, 500, 1000, 2500, 5000, 10000, 20000, 30000] },
  { k: 'bosses', n: 'FUSE Breaker', t: 'Defeat {n} bosses', a: [1, 3, 5, 8, 12, 15, 25, 40, 60, 100] },
  { k: 'fevers', n: 'Fever Pitch', t: 'Trigger {n} Fevers', a: [5, 20, 50, 100, 200, 400, 700, 1000, 1500, 2500] },
  { k: 'combo', n: 'Unstoppable', t: 'Reach a {n} streak', a: [5, 8, 10, 12, 15, 18, 22, 26, 30, 40] },
  { k: 'runs', n: 'Regular', t: 'Play {n} runs', a: [10, 30, 75, 150, 300, 500, 800, 1200, 2000, 3000] },
  { k: 'coins', n: 'Coin Magnet', t: 'Earn {n} coins', a: [1000, 5000, 15000, 40000, 80000, 150000, 300000, 600000, 1000000, 2000000] },
  { k: 'clean', n: 'Untouchable', t: 'Clear {n} levels with no mistakes', a: [1, 5, 10, 20, 35, 50, 70, 90, 120, 150] }
];

/* ---------- Shop ---------- */
const SHOP_TABS = [
  { id: 'boost', n: 'Boosters' }, { id: 'skin', n: 'Gem Skins' }, { id: 'board', n: 'Boards' }, { id: 'fx', n: 'Tap Effects' },
  { id: 'boom', n: 'Explosions' }, { id: 'sound', n: 'Sounds' }, { id: 'fuse', n: 'FUSE Looks' }, { id: 'frame', n: 'Frames' }
];
const SHOP = {
  skin: [{ id: 'classic', n: 'Classic Gloss', p: 0 }, { id: 'neon', n: 'Neon Ring', p: 5000 }, { id: 'crystal', n: 'Crystal Cut', p: 9000 }, { id: 'candy', n: 'Candy Swirl', p: 14000 }, { id: 'pixel', n: 'Pixel Gems', p: 20000 }, { id: 'planet', n: 'Planets', p: 30000 }, { id: 'galaxy', n: 'Galaxy Core', g: 600 }, { id: 'chrome', n: 'Chrome', g: 1500 }, { id: 'xmas', n: 'Christmas Baubles', fest: 'xmas' }, { id: 'season1', n: 'Season 1 Prism', pass: 40 }],
  board: [{ id: 'violet', n: 'Violet Arcade', p: 0 }, { id: 'ocean', n: 'Deep Ocean', p: 6000 }, { id: 'mint', n: 'Mint Lab', p: 10000, fest: 'earth' }, { id: 'lava', n: 'Lava Core', p: 16000 }, { id: 'sakura', n: 'Sakura Night', p: 24000 }, { id: 'midnight', n: 'Midnight', p: 35000 }, { id: 'aurora', n: 'Aurora', g: 900 }, { id: 'prism', n: 'Season 1 Prism', pass: 30 }],
  fx: [{ id: 'sparkle', n: 'Sparkle', p: 0 }, { id: 'stars', n: 'Stars', p: 5000 }, { id: 'hearts', n: 'Hearts', p: 8000, fest: 'val' }, { id: 'confetti', n: 'Confetti', p: 12000, fest: 'ny' }, { id: 'lightning', n: 'Lightning', p: 18000 }, { id: 'pixels', n: 'Pixels', p: 25000 }, { id: 'rainbow', n: 'Rainbow', g: 700 }],
  boom: [{ id: 'classic', n: 'Red Flash', p: 0 }, { id: 'smoke', n: 'Smoke Puff', p: 6000, fest: 'hallo' }, { id: 'pixel', n: 'Pixel Blast', p: 12000 }, { id: 'glitch', n: 'Glitch', p: 20000 }, { id: 'shatter', n: 'Shatter', g: 600 }],
  sound: [{ id: 'arcade', n: 'Arcade', p: 0 }, { id: 'bubble', n: 'Bubble Pop', p: 7000 }, { id: 'retro', n: 'Retro 8-bit', p: 12000 }, { id: 'drums', n: 'Drum Kit', p: 18000, fest: 'music' }],
  fuse: [{ id: 'none', n: 'Classic FUSE', p: 0 }, { id: 'shades', n: 'Cool Shades', p: 8000 }, { id: 'party', n: 'Party Hat', p: 14000 }, { id: 'pirate', n: 'Pirate', p: 22000 }, { id: 'crown', n: 'Royal Crown', g: 1200 }, { id: 'santa', n: 'Santa FUSE', fest: 'xmas' }, { id: 'lion', n: 'Lion Dance FUSE', fest: 'lunar' }, { id: 'moon', n: 'Crescent Moon FUSE', fest: 'eid' }, { id: 'diya', n: 'Diya Flame FUSE', fest: 'diwali' }, { id: 'visor', n: 'Season 1 Visor', pass: 20 }],
  frame: [{ id: 'none', n: 'No Frame', p: 0 }, { id: 'ring', n: 'Violet Ring', p: 5000 }, { id: 'double', n: 'Double Ring', p: 10000, fest: 'friend' }, { id: 'flame', n: 'Flames', p: 20000 }, { id: 'legend', n: 'Legend', g: 2000 }, { id: 'season1', n: 'Season 1 Frame', pass: 10 }]
};
const BOOSTERS = [
  { id: 'shield', n: 'Shield', d: 'Blocks your first mistake', p: 800, type: 'passive' },
  { id: 'heart', n: 'Extra Heart', d: 'Tap in-run for +1 heart, or start with 4', p: 1200, type: 'passive' },
  { id: 'slow', n: 'Slow-Mo', d: 'Tap in-run: +50% time for 3 challenges', p: 700, type: 'active' },
  { id: 'xray', n: 'Skip', d: 'Tap in-run: skip one challenge, no heart lost', p: 700, type: 'active' },
  { id: 'auto', n: 'Freeze', d: 'Tap in-run: stop the timer for 3 seconds', p: 1000, type: 'active' },
  { id: 'radar', n: 'Bomb Radar', d: 'Tap in-run: reveal every hidden bomb for 3 seconds', p: 900, type: 'active' }
];

/* ---------- Daily login (7-day cycle) ---------- */
const DAILY = [{ c: 100 }, { boost: { shield: 1 } }, { c: 200 }, { g: 5 }, { c: 300 }, { boost: { auto: 2 } }, { c: 600, g: 10 }];

/* ---------- FUSE taunts ---------- */
const TAUNT = {
  home: ['Back for more traps?', 'My bombs missed you.', 'Bet you tap a bomb in 10 seconds.', 'Rules change. You don\'t.', 'I never sleep. Do you?'],
  lose: ['Too slow!', 'Got you!', 'That bomb had your name on it.', 'That twist got you, huh?', 'My grandma taps faster.', 'Boom. Again.'],
  win: ['Lucky. Very lucky.', 'Fine. Next time.', 'I let you win that one.', 'Hmph. Not bad.', 'You got lucky with that one.'],
  boss: ['You can\'t beat me!', 'Boss round. Good luck!', 'Rules? I make the rules.', 'Feel the heat!', 'Faster! FASTER!']
};
