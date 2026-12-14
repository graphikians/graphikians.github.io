'use strict';
/* ================= TAP TRAP — FUSE PERSONALITY + PRO SCREEN LAYER =================
   Context-aware taunts (time of day, comebacks, money, lives, streaks, how you lost),
   5 moods with their own face and bubble style, a FUSE banner on every screen,
   live in-game heckles, and roast lines on every result. */

/* mood -> face + bubble style */
const MOOD = { smug: ['smug', 'smug'], shout: ['rage', 'shout'], laugh: ['laugh', 'smug'], scared: ['scared', 'sweat'], sad: ['cry', 'sweat'], wink: ['wink', 'smug'], shock: ['shock', 'shout'], grin: ['grin', 'smug'], angry: ['angry', 'shout'] };
/* each line: [mood, text]; tokens: {name} {score} {best} {streak} {level} {world} {left} {coins} */
const TL = {
  morning: [['grin', 'Good morning, {name}. I set new traps while you slept.'], ['smug', 'Coffee first? The bombs won\'t wait.'], ['wink', 'Early bird gets the bomb.']],
  night: [['smug', 'Still awake, {name}? My bombs never sleep.'], ['grin', 'Midnight runs are my favourite. You get sloppy.'], ['wink', 'One more level before bed? Sure. Famous last words.']],
  comeback: [['shock', 'Oh. You came back. I thought you were scared.'], ['laugh', 'Missed me, {name}? I missed beating you.'], ['angry', 'Where were you? My bombs got bored!'], ['smug', 'Welcome back. Your fingers forgot everything, right?']],
  home: [['grin', 'Back for more traps?'], ['smug', 'My bombs missed you.'], ['grin', 'Bet you tap a bomb in 10 seconds.'], ['smug', 'Rules change. You don\'t.'], ['wink', 'I never sleep. Do you?'], ['laugh', 'Level {level}? Cute.'], ['smug', '{world} is my favourite trap. You\'ll see.'], ['grin', 'Tap PLAY. I dare you.'], ['angry', 'Stop staring at me and play.'], ['wink', 'Psst… the next level has a surprise.'], ['smug', 'I read the rules. You should try it sometime.'], ['laugh', 'Your best is {best}? I\'ve seen better from a toaster.']],
  rich: [['shock', '{coins} coins and you still lose to me?'], ['smug', 'Rich but slow. Classic.']],
  broke: [['laugh', 'Empty pockets, {name}? Win something first.'], ['smug', 'Coins don\'t grow on bombs. Go earn them.']],
  nolives: [['laugh', 'Out of lives! Wait it out… or don\'t.'], ['smug', 'No lives? Try a mode. I\'ll still win.']],
  map: [['grin', '10,000 levels. You won\'t see the end.'], ['smug', 'Every world has my fingerprints on it.'], ['wink', 'The next boss is waiting. He\'s grumpy.'], ['laugh', 'Pick a level. Any level. They\'re all traps.'], ['grin', 'Level {level}. Halfway to giving up?']],
  modes: [['smug', 'So many ways to lose to me.'], ['grin', 'Try Chaos. I designed it on a bad day.'], ['wink', 'Zen mode? Coward. I mean… relax.'], ['laugh', 'Glass Cannon. One heart. One chance. Zero hope.'], ['angry', 'Impossible 100 is impossible. That\'s the point.']],
  events: [['grin', 'New week, new traps. You\'re welcome.'], ['smug', 'The Showdown is two of my best tricks at once.'], ['laugh', 'Rival League? Rank 30 looks good on you.'], ['wink', 'Events end soon. Tick tock, {name}.']],
  event: [['grin', 'Read the rules. Then forget them under pressure.'], ['smug', 'Three free tries. You\'ll want a fourth.'], ['laugh', 'That reward road looks long, huh?']],
  chal: [['grin', 'Five challenges. Five chances to fail.'], ['smug', 'Sanx Specials are different. Fresh rules every day.'], ['wink', 'Finish all five. I bet you won\'t.'], ['laugh', 'Tier V? Bold. Very bold.']],
  shop: [['grin', 'Buy something shiny. You\'ll still lose.'], ['smug', 'Legendary skins don\'t make you faster.'], ['wink', 'Today\'s deals are good. My traps are better.'], ['laugh', 'Dress up all you want. Bombs don\'t care.']],
  settings: [['smug', 'Turning off the sound won\'t save you.'], ['grin', 'Change your name. I\'ll still find you.']],
  pause: [['smug', 'Paused? Afraid of something?'], ['laugh', 'Take your time. I\'m re-arming the bombs.'], ['wink', 'Deep breaths, {name}. It doesn\'t help.'], ['grin', 'Go on, resume. I dare you.']],
  start: [['grin', 'Ready? Doesn\'t matter.'], ['smug', 'Watch the rules this time.'], ['laugh', 'Let the trapping begin!'], ['angry', 'Focus! …Just kidding, please don\'t.']],
  streak5: [['shock', 'Five in a row? Okay, okay…'], ['scared', 'Hey! Slow down!'], ['angry', 'Lucky streak. It ends now.']],
  streak10: [['scared', 'TEN? Who taught you this?!'], ['rage', 'STOP WINNING!'], ['shock', 'I need new bombs. Better bombs.']],
  fever: [['scared', 'FEVER?! Turn it off! Turn it off!'], ['rage', 'Too hot! Too hot!']],
  oops: [['laugh', 'HA! Got you!'], ['smug', 'Read the rule next time.'], ['laugh', 'That\'s the trap, {name}.'], ['wink', 'Oops. Not oops for me.'], ['smug', 'One heart down. Lovely.']],
  oopsbomb: [['laugh', 'BOOM! Right in the trap!'], ['wink', 'You touched my bomb. Bold.'], ['laugh', 'Bombs are not buttons, {name}.']],
  oopstime: [['smug', 'Too slow. Way too slow.'], ['laugh', 'Tick tock. Time\'s up.']],
  winperfect: [['shock', 'Three stars?! That\'s… illegal.'], ['sad', 'Flawless. I\'m going to cry.'], ['angry', 'Perfect? Next level is not perfect. Promise.']],
  winclose: [['laugh', 'One heart left. I almost had you!'], ['smug', 'Barely. That was BARELY.'], ['wink', 'Sweaty finish. I saw that.']],
  winboss: [['sad', 'My boss… you broke my boss.'], ['rage', 'That boss was my best friend!'], ['shock', 'Boss down? Fine. The next one bites.']],
  win: [['smug', 'Lucky. Very lucky.'], ['angry', 'Fine. Next time.'], ['wink', 'I let you win that one.'], ['shock', 'Hmph. Not bad.'], ['smug', 'You got lucky with that one.'], ['grin', 'Enjoy it. Level {level} is mine.']],
  newbest: [['shock', 'A NEW RECORD? Who is helping you?'], ['sad', '{score}? That\'s my worst nightmare.'], ['angry', 'New best. Don\'t get used to it.']],
  losebomb: [['laugh', 'You tapped my bomb! Classic.'], ['laugh', 'BOOM. Again. Every time.'], ['wink', 'That bomb had your name on it.'], ['smug', 'Bombs look like buttons. That\'s the joke.']],
  losetime: [['smug', 'Too slow, {name}.'], ['laugh', 'My grandma taps faster.'], ['grin', 'The clock is my best friend.']],
  losewrong: [['laugh', 'Got you!'], ['smug', 'That twist got you, huh?'], ['laugh', 'Read the rule. Then read it again.'], ['wink', 'Wrong answer. Right trap.']],
  loseclose: [['scared', '{left} away… phew, that was close.'], ['laugh', 'SO close. That\'s the best part.'], ['smug', 'Almost! Almost is my favourite word.']],
  loseearly: [['laugh', '{score} points? Did you even try?'], ['laugh', 'That was fast. For me.'], ['smug', 'Warm-up round? Sure, let\'s call it that.']],
  losestreak: [['laugh', 'A {streak} streak… gone. Beautiful.'], ['smug', 'Big streak, bigger fall.']],
  impfail: [['laugh', 'Impossible means impossible.'], ['smug', 'Tier after tier… and down you go.'], ['wink', 'Told you. Nobody finishes.']],
  impwin: [['sad', 'You did the impossible. I need a new job.'], ['rage', 'IMPOSSIBLE! You were supposed to fail!']],
  chalwin: [['shock', 'Challenge complete? Tomorrow\'s are harder.'], ['sad', 'Take your reward. I hate this part.']],
  chalfail: [['laugh', 'Challenge failed. Try again, champ.'], ['smug', 'That one is called a challenge for a reason.']]
};
const _recent = [];
function taunt(ctx, v = {}) {
  let pool = TL[ctx] || TL.home; let pick = pool.filter(x => !_recent.includes(x[1])); if (!pick.length) pick = pool;
  const [mood, raw] = pickR(pick); _recent.push(raw); if (_recent.length > 14) _recent.shift();
  const lv = Math.min(SAVE.maxLv, LEVELS_LIVE), W = WORLDS[Math.ceil(lv / 100) - 1] || WORLDS[0];
  const vars = Object.assign({ name: SAVE.name || 'player', level: lv, world: W.name, best: fmt(Math.max(0, ...Object.values(SAVE.best || {}).map(Number).filter(n => !isNaN(n)))), coins: fmt(SAVE.coins) }, v);
  const t = raw.replace(/\{(\w+)\}/g, (_, k) => vars[k] != null ? vars[k] : '');
  const [face, style] = MOOD[mood] || MOOD.grin; return { t, face, style, mood };
}
function homeCtx() { const h = new Date().getHours(), away = Date.now() - (SAVE.prevOpen || Date.now()); if (away > 20 * 36e5 && !homeCtx.done) { homeCtx.done = 1; return 'comeback'; }
  if (livesOn() && lives().n === 0) return 'nolives'; const r = Math.random(); if (r < .2) return h < 11 && h >= 5 ? 'morning' : h >= 22 || h < 4 ? 'night' : 'home'; if (r < .3) return SAVE.coins > 10000 ? 'rich' : SAVE.coins < 200 ? 'broke' : 'home'; return 'home'; }
(function () { try { SAVE.prevOpen = SAVE.lastOpenPrev || SAVE.lastOpen; SAVE.lastOpenPrev = Date.now(); } catch (e) { } })();

/* the screen banner: FUSE + bubble, tap him for a new line */
function fbar(ctx) { const x = taunt(ctx); return `<button class="fbar" data-act="fusepoke" data-v="${ctx}"><span class="fbface">${fuseSVG(x.face)}</span><span class="fbub s-${x.style}">${esc(x.t)}</span></button>`; }
function pokeFuse(el, ctx) { const x = taunt(ctx || 'home'), face = el.querySelector('.fbface, .fusebox'), bub = el.querySelector('.fbub, .bubble');
  if (bub) { bub.textContent = x.t; bub.className = (bub.classList.contains('bubble') ? 'bubble' : 'fbub') + ' s-' + x.style; retrigger(bub, 'say'); }
  const f = el.querySelector('.fuse'); if (f) { f.outerHTML = fuseSVG(x.face); } retrigger(el, 'poked'); try { SFX.click(); vib(12); } catch (e) { } }
ACT.fusepoke = (v, b) => pokeFuse(b || document.querySelector(`.fbar[data-v="${v}"]`), v);
document.addEventListener('click', e => { const fb = e.target.closest('.fusebox'); if (fb && fb.closest('#s-home')) pokeFuse(fb, homeCtx()); });

/* add banners to screens after they render */
const BANNER = { map: 'map', modes: 'modes', events: 'events', event: 'event', chal: 'chal', shop: 'shop' };
Object.keys(BANNER).forEach(k => { const orig = RENDER[k]; if (!orig) return; RENDER[k] = function () { orig.apply(this, arguments); const scr = $('s-' + k), hd = scr && scr.querySelector('.shead'); if (hd && !scr.querySelector('.fbar')) hd.insertAdjacentHTML('afterend', fbar(BANNER[k])); }; });
['renderShop', 'renderModes', 'renderEvents', 'renderEventScreen'].forEach(n => { const k = { renderShop: 'shop', renderModes: 'modes', renderEvents: 'events', renderEventScreen: 'event' }[n]; const f = window[n]; if (typeof f !== 'function') return;
  window[n] = function () { f.apply(this, arguments); const scr = $('s-' + k), hd = scr && scr.querySelector('.shead'); if (hd && !scr.querySelector('.fbar')) hd.insertAdjacentHTML('afterend', fbar(BANNER[k])); }; });
RENDER.shop = window.renderShop; RENDER.modes = window.renderModes; RENDER.events = window.renderEvents; RENDER.event = window.renderEventScreen;
renderShop = window.renderShop; renderModes = window.renderModes; renderEvents = window.renderEvents; renderEventScreen = window.renderEventScreen;

/* home: context line + mood face */
{ const orig = RENDER.home; RENDER.home = renderHome = function () { orig(); const fb = $('s-home').querySelector('.fusebox'); if (!fb || activeFestival()) return; const x = taunt(homeCtx()); const b = fb.querySelector('.bubble'); if (b) { b.textContent = x.t; b.className = 'bubble s-' + x.style; } const f = fb.querySelector('.fuse'); if (f) f.outerHTML = fuseSVG(x.face); }; }

/* in-game heckles: FUSE pops in at key moments */
let _lastPop = 0;
function fusePop(ctx, v) {
  if (!S || Date.now() - _lastPop < 2600) return; _lastPop = Date.now(); const x = taunt(ctx, v), w = $('stagewrap'); if (!w) return;
  const old = w.querySelector('.fpop'); if (old) old.remove();
  w.insertAdjacentHTML('beforeend', `<div class="fpop s-${x.style}"><span class="fpface">${fuseSVG(x.face)}</span><span class="fptxt">${esc(x.t)}</span></div>`);
  const el = w.lastElementChild; setTimeout(() => el.classList.add('out'), 1900); setTimeout(() => el.remove(), 2300);
}
{ const _res = resolve; resolve = function (ok, why) {
    const before = S ? S.streak : 0, ph = S && S.phase; _res(ok, why); if (!S || ph !== 'play' || S.cfg.mode === 'potato' || S.cfg.mode === 'passplay') return;
    if (!ok || S.streak === 0 && before > 0) { S.lastWhy = why || ''; if (before >= 6) return fusePop('losestreak', { streak: before }); if (Math.random() < .45) fusePop(/bomb/i.test(why || '') ? 'oopsbomb' : why === 'time' ? 'oopstime' : 'oops'); return; }
    if (S.streak === 5) fusePop('streak5'); else if (S.streak === 10 || S.streak === 20) fusePop('streak10');
  }; }

/* pause: FUSE has something to say */
{ const _p = pauseRun; pauseRun = function () { const was = paused; _p(); if (was || !paused) return; const top = SHEETS[SHEETS.length - 1], sh = top && top.querySelector('.sheet'); if (!sh) return; const x = taunt('pause');
    sh.insertAdjacentHTML('afterbegin', `<div class="sayhead">${fuseSVG(x.face)}<div class="bubble s-${x.style}">${esc(x.t)}</div></div>`); sh.classList.add('paused-sheet'); }; }

/* results: rays, ribbon, mood face, roast line by how you won or lost */
function dressResult(r, kind) {
  const top = SHEETS[SHEETS.length - 1], sh = top && top.querySelector('.sheet'); if (!sh) return; sh.classList.add('pro-res', r.win ? 'won' : 'lost');
  const rf = sh.querySelector('.resfuse'); const h2 = sh.querySelector('h2'); if (h2 && !h2.parentNode.classList.contains('ribbon')) { const rb = document.createElement('div'); rb.className = 'ribbon ' + (r.win ? 'win' : 'lose'); h2.replaceWith(rb); rb.appendChild(h2); }
  let ctx; const c = r.cfg, why = (S && S.lastWhy) || '', g = c.goal;
  if (kind === 'imp') ctx = r.win ? 'impwin' : 'impfail';
  else if (kind === 'chal') ctx = r.win ? 'chalwin' : 'chalfail';
  else if (r.win) ctx = c.boss && c.mode === 'level' ? 'winboss' : r.hearts <= 1 && c.mode === 'level' ? 'winclose' : r.hearts >= 3 && c.mode === 'level' ? 'winperfect' : 'win';
  else { const left = g && (g.type === 'rounds' || g.type === 'clear') ? Math.max(0, g.value - (g.type === 'clear' ? r.gems : r.taps)) : 99;
    ctx = r.score > (c.bestRef || 0) && c.bestRef > 0 ? 'newbest' : left <= 2 ? 'loseclose' : r.score < 300 ? 'loseearly' : /bomb/i.test(why) ? 'losebomb' : why === 'time' || r.reason === 'time' ? 'losetime' : 'losewrong'; }
  const x = taunt(ctx, { score: fmt(r.score), left: (() => { const g2 = g; if (!g2) return ''; const l = Math.max(1, g2.value - (g2.type === 'clear' ? r.gems : r.taps)); return `${l} round${l > 1 ? 's' : ''}`; })() });
  if (rf) { const b = rf.querySelector('.bubble'); if (b) { b.textContent = x.t; b.className = 'bubble s-' + x.style; } const f = rf.querySelector('.fuse'); if (f) f.outerHTML = fuseSVG(x.face); rf.classList.add('rays'); }
  if (!r.win && why && !/time/.test(why)) { const p = sh.querySelector('.ribbon'); p && p.insertAdjacentHTML('afterend', `<div class="whychip">${/bomb/i.test(why) ? sv(BOMB) : ICO.info}<span>${esc(why)}</span></div>`); }
}
{ const _lr = levelResult; levelResult = function (r, o) { _lr(r, o); dressResult(r, 'level'); }; }
{ const _rr = runResult; runResult = function (r, o) { _rr(r, o); dressResult(r, r.cfg.mode === 'impossible' ? 'imp' : r.cfg.mode === 'chal' ? 'chal' : 'run'); }; }

/* continue + lives sheets get mood faces too */
{ const _oc = offerContinue; offerContinue = function (r) { _oc(r); const top = SHEETS[SHEETS.length - 1]; if (!top) return; const x = taunt(r.cfg.goal && (r.cfg.goal.type === 'rounds' || r.cfg.goal.type === 'clear') ? 'loseclose' : 'losewrong', { left: '1 round' }); const b = top.querySelector('.bubble'); if (b) { b.textContent = x.t; b.className = 'bubble s-' + x.style; } const f = top.querySelector('.fuse'); if (f) f.outerHTML = fuseSVG(x.face); }; }

/* boss trash talk: bigger pool */
TAUNT.boss.push('Bow before the boss!', 'My HP is bigger than your patience.', 'You hit like a feather.', 'I eat heroes for breakfast.', 'Every hit makes me stronger. Not really. But still.', 'Is that all you have?', 'Phase two. Just kidding. Or am I?', 'Run while you can!');
TAUNT.lose.push('Read the rule. Then read it again.', 'Bombs are not buttons.', 'That was my favourite trap.', 'Again? Sure, I have all day.');
TAUNT.win.push('Enjoy it while it lasts.', 'The next level remembers this.', 'Okay, that was clean. Don\'t tell anyone I said that.');

/* ---- more lines, so FUSE rarely repeats himself ---- */
const MORE = {
  home: [['smug', 'I added three new traps today. Guess where.'], ['grin', 'Your thumbs look nervous.'], ['wink', 'Pro tip: don\'t tap the bombs. You\'re welcome.'], ['laugh', 'Last time was funny. For me.'], ['angry', 'You again? Fine. Let\'s go.'], ['smug', 'I\'ve been practising. Have you?'], ['grin', 'Every rule is a lie. Except this one.'], ['wink', 'Tap fast. Read faster.'], ['laugh', 'I keep a list of your mistakes. It\'s long.'], ['smug', 'Champions play. You… also play.'], ['grin', 'The bombs are restless today.'], ['angry', 'Don\'t you dare beat level {level}.']],
  map: [['smug', 'Bosses every ten levels. Each one hates you.'], ['wink', 'Stars are for winners. Collect a few.'], ['laugh', 'Scroll all you want. The traps don\'t move.'], ['grin', 'Hundred worlds. Hundred ways to fall.']],
  modes: [['grin', 'Party mode? Bring friends to lose with.'], ['smug', 'Double or Nothing. Mostly nothing.'], ['wink', 'Ghost Race: lose to yourself for once.'], ['laugh', 'Speed Ladder. Fast, faster, gone.'], ['smug', 'Medals? Bronze looks great on you.']],
  events: [['wink', 'Showdowns mix my two favourite tricks.'], ['grin', 'Next week\'s events? Even meaner.'], ['laugh', 'Your league rank is very… humble.'], ['smug', 'Festival season means festival traps.']],
  event: [['wink', 'Claim fast. Rewards don\'t wait forever.'], ['grin', 'Every twist has a twist.'], ['smug', 'Out of tries? An ad fixes that. Losing doesn\'t.']],
  chal: [['grin', 'Crown chest for all five. Ha. Good luck.'], ['smug', 'Fresh rules every day. Fresh mistakes too.'], ['laugh', 'Patience challenge? You don\'t have any.'], ['wink', 'Defuse Duty. Multitasking is hard, huh?']],
  shop: [['smug', 'Ad Shelf: watch, wait, win. Or just lose.'], ['grin', 'Collect a full set. I dare you.'], ['laugh', 'A Legendary skin! Still taps bombs though.'], ['wink', 'Free item today. Don\'t say I never gave you anything.']],
  pause: [['smug', 'The bombs are getting cold.'], ['laugh', 'Pausing won\'t change the answer.'], ['grin', 'Snack break? I\'ll be here. Plotting.']],
  oops: [['laugh', 'Did you even read it?'], ['smug', 'Classic {name} move.'], ['wink', 'That rule changed. Did you notice?'], ['laugh', 'I\'m writing this one down.'], ['smug', 'Wrong! But confidently wrong.']],
  oopsbomb: [['laugh', 'Kaboom. Love that sound.'], ['wink', 'Bomb-tapping champion of the day!'], ['laugh', 'You found my favourite bomb.']],
  oopstime: [['smug', 'Clock: 1. You: 0.'], ['laugh', 'Were you thinking? Don\'t.']],
  streak5: [['shock', 'Wait, what? Five?!'], ['scared', 'Okay that\'s enough winning.'], ['angry', 'Who gave you a manual?']],
  streak10: [['scared', 'I\'m calling for backup!'], ['rage', 'TEN?! UNACCEPTABLE!'], ['shock', 'Are you a robot?']],
  win: [['smug', 'Even a broken clock wins twice a day.'], ['angry', 'I was going easy on you.'], ['wink', 'Nice. Now do it again. Bet you can\'t.'], ['shock', 'Who are you and what did you do with the old {name}?'], ['smug', 'One level. Don\'t write a book about it.'], ['grin', 'Victory tastes nice, huh? Enjoy the sample.']],
  winperfect: [['rage', 'THREE STARS? I demand a rematch!'], ['shock', 'Not a single mistake? Suspicious.']],
  winclose: [['laugh', 'You were shaking. I could feel it.'], ['smug', 'Close call. I\'ll get you next round.']],
  winboss: [['angry', 'You beat him… he\'ll be back. Angrier.'], ['sad', 'I spent all week building that boss.']],
  newbest: [['shock', 'Record broken? My bombs are embarrassed.'], ['angry', 'Enjoy the record. I\'m coming for it.']],
  losebomb: [['laugh', 'Bomb + finger = my favourite combo.'], ['wink', 'Red, round, ticking… and you tapped it.'], ['laugh', 'Sparkly bomb. Irresistible, huh?']],
  losetime: [['smug', 'Time waits for no one. Especially you.'], ['laugh', 'Did you fall asleep?'], ['grin', 'Tick… tock… BOOM.']],
  losewrong: [['laugh', 'So confident. So wrong.'], ['smug', 'The rule said the OPPOSITE, genius.'], ['wink', 'That\'s why it\'s called Tap TRAP.'], ['laugh', 'You tapped with your elbow, right?']],
  loseclose: [['laugh', 'Next time, maybe. Probably not.'], ['scared', 'Phew. You scared me there.']],
  loseearly: [['laugh', 'Speedrun to losing? New record!'], ['smug', 'Blink and you lost. Literally.']],
  losestreak: [['laugh', 'From hero to zero in one tap.'], ['smug', 'Streaks end. Mine never do.']],
  impfail: [['laugh', 'One heart. Ten tiers. Zero chance.'], ['smug', 'See you at the checkpoint. Or not.']],
  chalfail: [['laugh', 'Today\'s challenge: 1. You: 0.'], ['wink', 'Retry is free. Embarrassment too.']],
  chalwin: [['angry', 'Fine, take it. Tomorrow\'s is nastier.']],
  start: [['smug', 'Rules change in three… two…'], ['grin', 'Let\'s see what you\'ve got.'], ['wink', 'Don\'t blink.']],
  morning: [['smug', 'Breakfast of champions: my traps.']], night: [['laugh', 'Sleepy fingers make my favourite mistakes.']],
  comeback: [['grin', 'The traps kept your seat warm.']], rich: [['wink', 'Big wallet. Small skills. Let\'s fix that.']], broke: [['laugh', 'Coins: zero. Confidence: somehow high.']],
  nolives: [['wink', 'Watch an ad for a life. I\'ll wait. Grinning.']], settings: [['wink', 'Vibration off? You\'ll still feel the loss.']]
};
for (const k in MORE) (TL[k] = TL[k] || []).push(...MORE[k]);
TAUNT.boss.push('Hit me harder. I dare you.', 'Boss music is playing. For me.', 'My HP bar laughs at you.', 'Tap faster or tap out.');
if (SAVE.set && SAVE.set.shake === undefined) { SAVE.set.shake = true; save(); }
