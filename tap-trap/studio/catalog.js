/* ================= TAP TRAP STUDIO · 25 VIDEO STYLES =================
   Every style is a recipe for the REAL game: which traps, how the player plays (calm, fast,
   last-second, noob, pro), how the video ends (clean win, one fail, rage, gotcha), what the
   info dock shows, its hooks, punch lines, viewer triggers and the music that fits it.
====================================================================== */
const CAT = (() => {
  const POOLS = {
    MATH: ['math', 'rush', 'not7', 'count', 'bigger', 'fractions', 'percent', 'estimate', 'mathsigns', 'bignumbers', 'roman', 'tally', 'running', 'multiples', 'skipcount', 'clockmath', 'magicsq', 'sudoku', 'money', 'dice', 'fingers', 'cards', 'dominoes'],
    EYE: ['oddarrow', 'oddshade', 'colorlie', 'spotdiff', 'hidden', 'camo', 'crowds', 'shadow', 'gradients', 'colormix', 'mirror', 'symmetry', 'faces', 'feelings', 'shadows'],
    LOGIC: ['patterns', 'mazes', 'paths', 'pipes', 'gears', 'codebreak', 'ifthen', 'cubes', 'cubenets', 'paperfold', 'tangled', 'magnets', 'waterflow', 'circuits', 'rail', 'knight', 'tictactoe', 'connect3', 'rotation', 'mirrors', 'balance', 'tangram', 'puzzlepiece', 'sizeorder', 'weight', 'path', 'locks', 'lightsout', 'slidepuzzle', 'tileswap', 'elevator', 'coords'],
    WORDS: ['spelling', 'rhymes', 'opposites', 'synonyms', 'anagrams', 'letters', 'wordsearch', 'speedread'],
    TIME: ['clocks', 'clockmath', 'calendar', 'compass', 'angles', 'measure', 'temperature', 'weather', 'barcharts', 'graphs'],
    MEMORY: ['cups', 'flash', 'echo', 'double', 'chain', 'beatcount', 'rhythm']
  };
  const P = {
    win: ['EASY 😎', 'TOO FAST ⚡', 'BIG BRAIN 🧠', 'CLEAN ✨', 'NEXT! 👉', 'SHEESH 🔥', 'NO SWEAT 💅', 'LIGHTNING ⚡', 'BUILT DIFFERENT 💪', 'NOT EVEN CLOSE 😏'],
    tense: ['WAIT… 😰', 'OH NO…', 'CAREFUL… 😬', "DON'T DO IT 😬", 'THIS ONE IS EVIL 😈', 'HANDS SHAKING 🫨'],
    fail: ['NOOO! 💥', 'BOOM 💀', 'SO CLOSE 😭', 'WHY?! 😭', 'NOT AGAIN 💀', 'ARE YOU KIDDING?! 😤'],
    quiz: ['DID YOU GET IT? 🤔', 'EASY? 😏', 'GENIUS 🧠', 'TOO EASY? 👀', 'BRAIN.EXE ✅'],
    rage: ['ARE YOU KIDDING?! 😤', 'THIS GAME HATES ME 💀', 'RIGGED!! 😡', 'I WANT TO CRY 😭', 'ONE MORE TRY…'],
    chill: []
  };
  /* mode: level | endless | imp | ho | boss · fail: none | end | rage | gotcha */
  const S = {
    fail99: { g: 'fail', name: '99% Fail', icon: '😱', desc: 'Wins a few traps, then fails the last one on a bomb. Cliffhanger.', mode: 'level', L: [20, 180], fail: 'end', react: [.55, 1], music: 'hype', dock: 'level', punch: 'win',
      hooks: ['99% FAIL THIS LEVEL 😱', 'ONLY 1% PASS LEVEL {L}', 'THIS LEVEL BROKE ME 💀', 'I WAS SO CLOSE… 😭', 'LEVEL {L} IS EVIL 😈', 'NOBODY PASSES THIS 😤'], cta: ['Would YOU pass?', 'Can you do better?', 'Your turn. 👇'] },
    quiz: { g: 'brain', name: 'IQ Trap Test', icon: '🧠', desc: 'Freezes on each trap with a 3-2-1 timer so viewers answer, then reveals it.', mode: 'endless', pool: 'THINK', quiz: 3.2, react: [.35, .6], music: 'ticker', punch: 'quiz',
      hooks: ['IQ TRAP TEST 🧠', 'PAUSE & ANSWER ⏸️', 'ONLY GENIUSES GET ALL {Q}', 'BRAIN TEST: 3 SECONDS EACH ⏱️', 'ARE YOU SMARTER THAN ME? 🤓'], cta: ['How many did you get? 👇', 'Comment your score!', 'Tag a smart friend 🧠'] },
    handsoff: { g: 'reflex', name: 'Hands Off', icon: '✋', desc: 'The board begs you to tap. Viewers dare themselves not to. GOTCHA ending.', mode: 'ho', fail: 'gotcha', react: [1.2, 1.6], music: 'night', dock: 'label', label: "DON'T TAP ✋", punch: 'tense',
      hooks: ["DON'T TOUCH YOUR SCREEN ✋", 'IMPOSSIBLE NOT TO TAP 😈', 'CAN YOU RESIST? 👀', 'DO NOT TAP. SERIOUSLY.', 'THIS GAME IS A LIAR 🤥'], cta: ['Did you tap? Be honest 👀', 'Comment if you resisted ✋'] },
    impossible: { g: 'fail', name: 'Impossible 100', icon: '🔥', desc: 'One heart, rising floors, nonstop traps. Ends on the floor that breaks it.', mode: 'imp', fail: 'end', react: [.4, .7], speed: 1.12, music: 'boss', dock: 'floor', punch: 'win',
      hooks: ['IMPOSSIBLE 100 🔥', 'NOBODY REACHES FLOOR 100', '100 TRAPS. 1 HEART. 💀', 'HOW FAR CAN YOU GO?', 'THE HARDEST MODE EVER 😤'], cta: ['Can YOU reach 100?', 'Beat my floor! 👇'] },
    speedrun: { g: 'reflex', name: 'Speedrun', icon: '⚡', desc: 'A fast, clean, satisfying level clear with a live run timer.', mode: 'level', L: [6, 60], fail: 'none', react: [.26, .4], speed: 1.35, music: 'hype', dock: 'timer', punch: 'win', noHO: 1,
      hooks: ['SATISFYING SPEEDRUN ⚡', 'LEVEL {L} · NO MISTAKES', 'PERFECT RUN 🔥', 'ODDLY SATISFYING TAPS', 'WORLD RECORD PACE? ⏱️'], cta: ['Beat my time! ⏱️', 'Can you go faster?'] },
    math: { g: 'brain', name: 'Math Speed Test', icon: '➗', desc: 'Number traps with a quick 2-second timer. Can viewers beat the player?', mode: 'endless', pool: 'MATH', quiz: 2.2, react: [.3, .5], music: 'ticker', punch: 'quiz',
      hooks: ['SOLVE BEFORE I DO ➗', 'MATH TEST: 2 SECONDS ⏱️', 'CALCULATOR NOT ALLOWED 🚫', 'YOUR BRAIN VS ME 🧠', 'QUICK MATH! 🔢'], cta: ['How many did you solve?', 'Comment your score 👇'] },
    eye: { g: 'brain', name: 'Eye Test', icon: '👁️', desc: 'Spot-the-odd, colour lies and hidden things. Only sharp eyes win.', mode: 'endless', pool: 'EYE', quiz: 3, react: [.35, .6], music: 'night', punch: 'quiz',
      hooks: ['ONLY 2% SEE IT 👁️', 'EYE TEST: FIND IT FAST', 'YOUR EYES WILL LIE 😵', 'SHARP EYES ONLY 🦅', 'CAN YOU SPOT IT? 🔍'], cta: ['Did you see it first? 👀', 'Comment your score 👇'] },
    logic: { g: 'brain', name: 'Big Brain Logic', icon: '🧩', desc: 'Pipes, gears, mazes and puzzles. Longer think time, satisfying reveals.', mode: 'endless', pool: 'LOGIC', quiz: 3.6, react: [.35, .6], music: 'ticker', punch: 'quiz',
      hooks: ['BIG BRAIN PUZZLES 🧩', 'ONLY LOGIC CAN SAVE YOU', 'THINK FAST 🤯', 'PUZZLE MASTER TEST 🏆', 'YOUR BRAIN NEEDS THIS 🧠'], cta: ['Which one got you? 👇', 'Tag a puzzle lover 🧩'] },
    words: { g: 'brain', name: 'Word Wizard', icon: '🔤', desc: 'Spelling, opposites, anagrams and rhymes with a pause to answer.', mode: 'endless', pool: 'WORDS', quiz: 2.8, react: [.35, .6], music: 'comedy', punch: 'quiz',
      hooks: ['WORD WIZARD TEST 🔤', 'SPELL IT FASTER THAN ME', '90% MISS NUMBER 3 😅', 'ENGLISH TEACHERS ONLY 📚', 'VOCAB CHECK ✅'], cta: ['How many did you get? 👇', 'Tag your English teacher 📚'] },
    clock: { g: 'brain', name: 'Time Master', icon: '⏰', desc: 'Clocks, calendars and compasses. Read them before the timer ends.', mode: 'endless', pool: 'TIME', quiz: 3, react: [.35, .6], music: 'ticker', punch: 'quiz',
      hooks: ['CAN YOU READ A CLOCK? ⏰', 'TIME MASTER TEST ⏱️', 'MOST ADULTS FAIL THIS 😳', '3 SECONDS PER CLOCK', 'TICK TOCK… 🕰️'], cta: ['Did you get them all?', 'Comment your score 👇'] },
    reflex: { g: 'reflex', name: 'Reflex Test', icon: '🎯', desc: 'Action traps only, tapped at insane speed. Live reaction time on screen.', mode: 'endless', pool: 'ACTION', fail: 'none', react: [.22, .34], speed: 1.2, music: 'phonk', dock: 'reaction', punch: 'win', noHO: 1,
      hooks: ['REFLEX TEST 🎯', 'FASTER THAN YOUR BRAIN ⚡', '0.2 SECOND REACTIONS', 'HUMAN OR ROBOT? 🤖', 'BLINK AND YOU MISS IT 👀'], cta: ["What's your reaction time?", 'Beat my reflexes 🎯'] },
    lastsec: { g: 'fail', name: 'Last Second Saves', icon: '⏳', desc: 'Every answer lands at the very last moment. Pure tension.', mode: 'level', L: [30, 200], fail: 'none', last: 1, react: [.4, .6], music: 'boss', dock: 'left', punch: 'tense', noHO: 1,
      hooks: ['LAST SECOND EVERY TIME ⏳', 'MY HEART CAN’T TAKE THIS 😰', 'TOO CLOSE!! 😱', 'WAITING TILL 0.1 SECONDS…', 'STRESS TEST 🫨'], cta: ['Could you stay calm? 😅', 'Tag someone who always waits 😂'] },
    bombs: { g: 'fail', name: 'Bomb Dodge', icon: '💣', desc: 'Extra bombs everywhere, marked in red. One wrong tap ends it.', mode: 'level', L: [40, 300], fail: 'end', bombs: 3, rings: 1, react: [.6, .9], music: 'phonk', dock: 'label', label: "DON'T TAP 💣", punch: 'tense',
      hooks: ["DON'T TAP THE BOMB 💣", 'BOMBS EVERYWHERE 😱', 'ONE WRONG TAP = BOOM 💥', 'DODGE OR DIE 💀', 'HOW LONG CAN YOU SURVIVE?'], cta: ['Would you survive? 💣', 'Your turn 👇'] },
    streak: { g: 'reflex', name: 'Combo Streak', icon: '🔥', desc: 'A flawless combo climbing higher and higher, fever mode and all.', mode: 'endless', fail: 'none', react: [.3, .5], speed: 1.15, music: 'hype', dock: 'streak', punch: 'win', noHO: 1,
      hooks: ['HOW HIGH CAN MY COMBO GO? 🔥', 'NO MISTAKES ALLOWED', 'FLAWLESS STREAK ✨', 'x10 COMBO CHALLENGE', 'DON’T BREAK THE CHAIN ⛓️'], cta: ['Beat my streak! 🔥', "What's your best combo?"] },
    v999: { g: 'story', name: 'Level 1 vs Level 999', icon: '🆚', desc: 'Starts on Level 1, then jumps to Level 999. The difference is wild.', mode: 'seg', music: 'phonk', dock: 'seg', punch: 'win',
      segs: [{ label: 'LEVEL 1', L: 1, react: [.45, .7], fail: 'none' }, { label: 'LEVEL 999', L: 999, react: [.5, .8], fail: 'end' }],
      hooks: ['LEVEL 1 VS LEVEL 999 😳', 'IT GETS WORSE… 💀', 'FROM EASY TO EVIL 😈', 'WAIT FOR LEVEL 999', 'THE GLOW UP NOBODY WANTED'], cta: ['Which level are YOU? 👇', 'Could you pass 999?'] },
    noobpro: { g: 'story', name: 'Noob vs Pro', icon: '🐢', desc: 'A slow noob who keeps failing, then a pro who clears everything.', mode: 'seg', music: 'comedy', dock: 'seg', punch: 'win',
      segs: [{ label: 'NOOB 🐢', L: 43, react: [1.05, 1.4], fail: 'rage', speed: 1 }, { label: 'PRO ⚡', L: 43, react: [.24, .36], speed: 1.3, fail: 'none' }],
      hooks: ['NOOB VS PRO 😂', 'WHICH ONE ARE YOU?', 'ME VS MY BROTHER 😅', 'BEGINNER VS EXPERT', 'DAY 1 VS DAY 100'], cta: ['Noob or Pro? Be honest 👇', 'Tag the noob 😂'] },
    waitforit: { g: 'story', name: 'Wait For It', icon: '👀', desc: 'Calm, easy rounds… then the twist at the very end.', mode: 'level', L: [25, 160], fail: 'end', react: [.6, .9], music: 'lofi', dock: 'label', label: 'WAIT FOR IT… 👀', calm: 1, punch: 'tense',
      hooks: ['WAIT FOR IT… 👀', 'WATCH TILL THE END 😳', "IT'S EASY… RIGHT? 😏", 'THE ENDING THOUGH 💀', 'DON’T SKIP 👀'], cta: ['Did you see it coming? 👀', 'Saw that coming? 👇'] },
    rage: { g: 'fail', name: 'Rage Bait', icon: '😡', desc: 'Fail, fail, fail. Hearts gone one by one until GAME OVER.', mode: 'level', L: [150, 400], fail: 'rage', react: [.6, .9], music: 'phonk', dock: 'hearts', punch: 'rage',
      hooks: ['THIS GAME MAKES ME RAGE 😡', 'I LOST 3 LIVES IN 10 SECONDS', 'RAGE QUIT INCOMING 💀', 'WHY IS THIS SO HARD?! 😤', 'DO NOT PLAY THIS ANGRY'], cta: ['Could you do better? 😤', 'Comment if this game made you rage'] },
    boss: { g: 'reflex', name: 'Boss Fight', icon: '👹', desc: 'A real boss level: the FUSE boss, double points, boss music.', mode: 'boss', fail: 'none', react: [.4, .6], speed: 1.1, music: 'boss', dock: 'label', label: 'BOSS FIGHT 👹', punch: 'win', noHO: 1,
      hooks: ['BOSS FIGHT 👹', 'CAN I BEAT THE BOSS?', 'THE FUSE BOSS IS HERE 💣', 'BOSS LEVEL {L} 😈', 'FINAL BOSS ENERGY 🔥'], cta: ['Could you beat the boss? 👹', 'Your turn 👇'] },
    twist: { g: 'reflex', name: 'Twist Chaos', icon: '🌀', desc: 'Upside down, mirrored, lights off. Real twist rounds from the game.', mode: 'level', L: [30, 250], fail: 'none', twists: ['flip', 'mirror', 'lights', 'shrink', 'searchlight'], react: [.5, .8], music: 'phonk', dock: 'label', label: 'TWIST ROUND 🌀', punch: 'win', noHO: 1,
      hooks: ['UPSIDE DOWN CHALLENGE 🙃', 'THE SCREEN IS MIRRORED 😵', 'LIGHTS OFF MODE 🔦', 'CHAOS MODE 🌀', 'MY BRAIN HURTS 🤯'], cta: ['Could you play upside down?', 'Comment 🙃 if you got dizzy'] },
    asmr: { g: 'chill', name: 'Satisfying ASMR', icon: '✨', desc: 'Slow, smooth, perfect taps over lo-fi. No noise, pure satisfaction.', mode: 'level', L: [3, 40], fail: 'none', react: [.55, .8], speed: .95, music: 'lofi', calm: 1, punch: 'chill', mvol: .8, noHO: 1,
      hooks: ['ODDLY SATISFYING ✨', 'ASMR GAMING 🎧', 'SO SMOOTH… 😌', 'RELAX AND WATCH 🌙', 'PERFECT TAPS ONLY'], cta: ['Satisfying, right? ✨', 'Save this for later 📌'] },
    genius: { g: 'brain', name: 'Only Geniuses', icon: '🎓', desc: 'Two very hard traps with a long 5-second think. Built for comments.', mode: 'endless', pool: 'HARD', quiz: 5, quizN: 2, dOff: 5, react: [.35, .6], music: 'night', punch: 'quiz',
      hooks: ['97% GET THIS WRONG 🤯', 'ONLY GENIUSES SOLVE THIS', 'IQ 150+ ONLY 🎓', 'YOU HAVE 5 SECONDS ⏱️', 'NOBODY GETS #2 😳'], cta: ['Did you get both? 🎓', 'Comment your answer 👇'] },
    countdown: { g: 'reflex', name: '10 Traps Challenge', icon: '🔟', desc: 'A countdown of traps cleared at full speed. Satisfying to the last one.', mode: 'level', L: [10, 90], fail: 'none', react: [.26, .4], speed: 1.25, music: 'hype', dock: 'countdown', punch: 'win', noHO: 1,
      hooks: ['10 TRAPS. NO MISTAKES.', 'CAN I CLEAR 10 IN A ROW?', 'COUNT WITH ME 🔟', 'TRAP RUSH ⚡', '10… 9… 8… 🔥'], cta: ['Beat my run! 🔟', 'How many can you clear?'] },
    pov: { g: 'story', name: 'POV Fail', icon: '🎬', desc: 'A relatable POV line on screen, then the game humbles you.', mode: 'level', L: [40, 220], fail: 'end', react: [.5, .8], music: 'comedy', dock: 'pov', punch: 'win',
      povs: ['POV: you said "this game is easy"', 'POV: 2 AM, just one more level', 'POV: your little brother is watching', 'POV: you have 1 heart left', 'POV: showing off to your friends'],
      hooks: ['POV: "THIS GAME IS EASY" 😏', 'POV: 2 AM. ONE MORE LEVEL.', 'POV: SHOWING OFF 😎', 'POV: CONFIDENCE 100% 💪', 'POV: YOU GOT TOO COCKY'], cta: ['Relatable? 😂', 'Tag the friend who does this 😂'] },
    memory: { g: 'brain', name: 'Memory Test', icon: '🧠', desc: 'Cup shuffles, flashes and sequences. Watch closely, then the reveal.', mode: 'endless', pool: 'MEMORY', fail: 'end', react: [.4, .7], music: 'night', dock: 'label', label: 'WATCH CLOSELY 👀', punch: 'tense',
      hooks: ['MEMORY TEST 🧠', 'WATCH THE CUP 🥤', 'DON’T BLINK 👀', 'GOLDFISH MEMORY? 🐟', 'FOLLOW IT IF YOU CAN'], cta: ['Did you keep up? 🧠', 'Comment your score 👇'] }
  };
  const GROUPS = [['all', 'All 25'], ['fail', 'Fail & Rage'], ['brain', 'Brain Tests'], ['reflex', 'Speed & Reflex'], ['story', 'Story & Versus'], ['chill', 'Chill']];
  const TRIGGERS = [
    { id: 'bar', name: 'Progress bar', d: 'Thin bar on top: viewers stay to see it fill.' },
    { id: 'tease', name: 'Watch till the end', d: 'Curiosity sticker at about one third.' },
    { id: 'stat', name: 'Fail-rate warning', d: '"97% fail here" right before the big moment.' },
    { id: 'bait', name: 'Comment bait', d: 'Asks for a comment just before the end card.' },
    { id: 'part', name: 'Part number', d: 'Series tag so viewers follow for the next part.' }
  ];
  return { S, POOLS, P, GROUPS, TRIGGERS, ids: Object.keys(S) };
})();
