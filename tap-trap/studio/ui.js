/* ================= TAP TRAP STUDIO · UI ================= */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LS = { get(k, d) { try { const v = localStorage.getItem('tts_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('tts_' + k, JSON.stringify(v)); } catch (e) { } } };
  const st = { style: LS.get('style', 'fail99'), group: 'all', length: LS.get('length', 'standard'), outro: LS.get('outro', true), punch: LS.get('punch', true), sync: LS.get('sync', true), trig: LS.get('trig', ['bar', 'tease', 'stat', 'bait']), music: LS.get('music', 'auto'), busy: false, stop: false, n: 0 };
  if (!CAT.S[st.style]) st.style = 'fail99';
  let SONG = null;
  if (LS.get('dark', false)) document.body.classList.add('dark');
  const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2400); };
  const save = () => { for (const k of ['style', 'length', 'outro', 'punch', 'sync', 'trig', 'music']) LS.set(k, st[k]); };

  /* ---------- styles ---------- */
  $('tabs').innerHTML = CAT.GROUPS.map(([k, n]) => `<button data-g="${k}" class="${k === st.group ? 'on' : ''}">${n}</button>`).join('');
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.group = b.dataset.g; $('tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); drawStyles(); };
  const gName = Object.fromEntries(CAT.GROUPS);
  function drawStyles() {
    const ids = CAT.ids.filter(k => st.group === 'all' || CAT.S[k].g === st.group);
    $('styles').innerHTML = ids.map((k, i) => { const s = CAT.S[k]; return `<button class="sty${k === st.style ? ' on' : ''}" data-k="${k}" style="animation-delay:${i * 18}ms" title="${esc(s.desc)}"><span class="ic">${s.icon}</span><span><b>${s.name.toUpperCase()}</b><small>${gName[s.g]}</small></span></button>`; }).join('');
  }
  function pickStyle(k) {
    st.style = k; save(); drawStyles(); const s = CAT.S[k];
    $('sdesc').innerHTML = `<b>${s.icon} ${esc(s.name)}:</b> ${esc(s.desc)}`;
    $('hook').value = '';
    const lv = $('level').value || (20 + Math.floor(Math.random() * 150)); $('hooks').innerHTML = s.hooks.map(h => `<button>${esc(h.replace('{L}', lv).replace('{Q}', s.quizN || 4))}</button>`).join('');
    musicInfo();
  }
  $('styles').onclick = e => { const b = e.target.closest('.sty'); if (b) pickStyle(b.dataset.k); };
  $('hooks').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('hook').value = b.textContent; };
  $('dice').onclick = () => { const h = CAT.S[st.style].hooks; $('hook').value = h[Math.floor(Math.random() * h.length)].replace('{L}', $('level').value || (20 + Math.floor(Math.random() * 150))).replace('{Q}', CAT.S[st.style].quizN || 4); };

  /* ---------- toggles ---------- */
  const tg = (id, key) => { $(id).classList.toggle('on', st[key]); $(id).onclick = () => { st[key] = !st[key]; $(id).classList.toggle('on', st[key]); save(); }; };
  tg('punch', 'punch'); tg('sync', 'sync'); tg('outro', 'outro');
  $('trig').innerHTML = CAT.TRIGGERS.map(t => `<button data-t="${t.id}" title="${esc(t.d)}" class="${st.trig.includes(t.id) ? 'on' : ''}">${esc(t.name)}</button>`).join('');
  const partRow = () => $('partrow').classList.toggle('on', st.trig.includes('part'));
  $('trig').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.t; st.trig = st.trig.includes(k) ? st.trig.filter(x => x !== k) : st.trig.concat(k); b.classList.toggle('on'); partRow(); save(); };
  partRow(); $('part').value = LS.get('part', 1); $('part').onchange = () => LS.set('part', +$('part').value || 1);
  $('len').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === st.length));
  $('len').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.length = b.dataset.v; $('len').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); save(); };
  $('mvol').value = LS.get('mvol', 60); $('mvl').textContent = $('mvol').value + '%';
  $('mvol').oninput = () => { $('mvl').textContent = $('mvol').value + '%'; LS.set('mvol', +$('mvol').value); };
  $('theme').onclick = () => { const d = document.body.classList.toggle('dark'); $('theme').textContent = d ? 'Light mode' : 'Dark mode'; LS.set('dark', d); };
  if (document.body.classList.contains('dark')) $('theme').textContent = 'Light mode';

  /* ---------- music ---------- */
  $('mus').innerHTML = `<option value="auto">✨ Auto: best track for the style</option><optgroup label="Studio tracks (no copyright)">${MUSIC.TRACKS.map(t => `<option value="${t.id}">${t.name} · ${t.bpm} BPM · ${t.feel}</option>`).join('')}</optgroup><optgroup label="Tap Trap soundtrack (re-cut on its bars)">${Object.entries(MUSIC.GAME).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</optgroup><optgroup label="Your music"><option value="upload">⬆ Upload my own song…</option><option value="none">No music (game sounds only)</option></optgroup>`;
  $('mus').value = st.music === 'upload' ? 'auto' : st.music; if (!$('mus').value) $('mus').value = 'auto';
  const actx = () => new OfflineAudioContext(1, 1, 44100);
  async function musicInfo() {
    const v = $('mus').value, s = CAT.S[st.style], el = $('minfo');
    if (v === 'none') { el.innerHTML = '<i>Game sounds only</i>'; return; }
    if (v === 'upload') { el.innerHTML = SONG ? `<i class="ok">✓ ${esc(SONG.name)}</i><i>${SONG.bpm} BPM</i><i>drop found at ${(SONG.drops[0] || 0).toFixed(1)}s</i><i>re-cut on bars to fit</i>` : '<i>Pick a song file…</i>'; return; }
    if (MUSIC.GAME[v]) { el.innerHTML = '<i>Listening to the track…</i>'; try { const m = await MUSIC.gameSong(v, actx()); el.innerHTML = `<i class="ok">✓ ${esc(MUSIC.GAME[v].name)}</i><i>${m.bpm} BPM</i><i>cut & joined on its bars</i><i>drop on the big moment</i>`; } catch (e) { el.innerHTML = '<i>Could not read this track</i>'; } return; }
    const tr = MUSIC.byId(v === 'auto' ? s.music : v);
    el.innerHTML = `<i class="ok">✓ ${esc(tr.name)}</i><i>${tr.bpm} BPM</i><i>riser → drop on the big moment</i><i>hard cut on every fail</i>`;
  }
  $('mus').onchange = () => { const v = $('mus').value; if (v === 'upload') { $('upFile').click(); } else { st.music = v; save(); } musicInfo(); };
  $('upFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) { $('mus').value = 'auto'; return; }
    $('minfo').innerHTML = '<i>Listening to your song: tempo, bars, drop…</i>';
    try { SONG = await MUSIC.analyze(f, actx()); st.music = 'upload'; musicInfo(); toast(`Song ready: ${SONG.bpm} BPM`); }
    catch (er) { SONG = null; $('mus').value = 'auto'; $('minfo').innerHTML = '<i>Could not read this song. Try an MP3 or WAV.</i>'; }
  };

  /* ---------- engine ---------- */
  const setStatus = (t, ok) => { $('status').classList.toggle('ok', !!ok); $('status').querySelector('span').textContent = t; };
  pickStyle(st.style);
  (async () => {
    if (!STUDIO.canHD()) { setStatus('Please open in Chrome or Edge'); return; }
    try {
      await STUDIO.boot($('engine'), s => setStatus(s + '…'));
      setStatus(`Ready · ${STUDIO.E.solvable.length} traps on camera`, true);
      $('make').disabled = $('batch').disabled = $('surprise').disabled = false;
    } catch (e) { setStatus('Could not start: ' + e.message); }
  })();

  const fmtT = s => s > 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`;
  async function makeOne(over = {}) {
    const style = over.style || st.style, mv = over.music || (st.music === 'upload' && !SONG ? 'auto' : st.music);
    const opts = { style, length: st.length, hook: over.style ? '' : $('hook').value, level: over.style ? 0 : (+$('level').value || 0), mvol: +$('mvol').value / 100, outro: st.outro, punches: st.punch, sync: st.sync, triggers: st.trig, part: +$('part').value || 1, music: over.style && mv === 'upload' && !SONG ? 'auto' : mv, song: SONG, seed: (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0 };
    $('idle').style.display = 'none'; $('prog').classList.add('on');
    const r = await STUDIO.render(opts, {
      preview: $('pv'), abort: () => st.stop,
      onProgress: (k, label, eta) => { $('pb').style.width = (k * 100).toFixed(1) + '%'; $('pp').textContent = Math.round(k * 100) + '%'; $('pl').textContent = label + (eta ? ` · ${fmtT(eta)} left` : ''); }
    });
    addOut(r);
    if (st.trig.includes('part')) { $('part').value = (+$('part').value || 1) + 1; LS.set('part', +$('part').value); }
  }
  async function guard(fn) {
    if (st.busy) return; st.busy = true; st.stop = false;
    $('make').disabled = $('batch').disabled = $('surprise').disabled = true; $('stop').style.display = 'block';
    try { await fn(); } catch (e) { if (e.message !== 'Stopped') { toast('Something went wrong: ' + e.message); console.error(e); } else toast('Stopped'); }
    st.busy = false; $('make').disabled = $('batch').disabled = $('surprise').disabled = false; $('stop').style.display = 'none'; $('prog').classList.remove('on');
  }
  $('make').onclick = () => guard(() => makeOne());
  $('batch').onclick = () => guard(async () => {
    const pool = CAT.ids.filter(k => st.group === 'all' || CAT.S[k].g === st.group), list = [st.style, ...pool.filter(k => k !== st.style).sort(() => Math.random() - .5)];
    for (let i = 0; i < 5 && !st.stop; i++) { toast(`Video ${i + 1} of 5 · ${CAT.S[list[i % list.length]].name}`); await makeOne(i === 0 ? {} : { style: list[i % list.length] }); }
  });
  $('surprise').onclick = () => guard(async () => {
    const k = CAT.ids[Math.floor(Math.random() * CAT.ids.length)], tr = MUSIC.TRACKS.map(t => t.id).concat(Object.keys(MUSIC.GAME));
    toast(`Surprise: ${CAT.S[k].name}`); await makeOne({ style: k, music: Math.random() < .5 ? 'auto' : tr[Math.floor(Math.random() * tr.length)] });
  });
  $('stop').onclick = () => { st.stop = true; };

  function addOut(r) {
    const list = $('list'); if (list.querySelector('.empty')) list.innerHTML = '';
    st.n++; $('cnt').textContent = st.n + (st.n === 1 ? ' video' : ' videos');
    const url = URL.createObjectURL(r.blob), d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`;
    const name = `TapTrap_${r.plan.style}_${stamp}`;
    const el = document.createElement('div'); el.className = 'out';
    el.innerHTML = `<video src="${url}" controls playsinline preload="metadata"></video><div class="m"><b>${esc(r.plan.hook)}</b><small>${r.plan.st.icon} ${esc(r.plan.st.name)} · ${Math.round(r.plan.total)}s · ${esc(r.plan.musicName)} ${r.plan.musicOn ? r.plan.bpm + ' BPM' : ''} · ${(r.blob.size / 1048576).toFixed(1)} MB</small>
      <div class="a"><a class="mp4" href="${url}" download="${name}.mp4">MP4</a><a class="th" download="${name}_thumb.png">Thumb</a><button class="cp">Captions</button></div></div>`;
    r.thumb.toBlob(b => { el.querySelector('.th').href = URL.createObjectURL(b); }, 'image/png');
    el.querySelector('.cp').onclick = async () => { try { await navigator.clipboard.writeText(r.captions); toast('Title, description and hashtags copied'); } catch (e) { const b = new Blob([r.captions], { type: 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '_captions.txt'; a.click(); } };
    list.prepend(el);
  }
})();
