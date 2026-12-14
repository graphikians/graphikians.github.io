/* ================= TAP TRAP STUDIO · UI ================= */
(() => {
  const $ = id => document.getElementById(id);
  const st = { style: 'fail99', length: 'standard', outro: true, busy: false, stop: false, n: 0 };
  try { if (localStorage.getItem('ttsDark') === '1') document.body.classList.add('dark'); } catch (e) { }
  const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2400); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* styles */
  $('styles').innerHTML = Object.entries(STUDIO.STYLES).map(([k, s]) => `<button class="sty${k === st.style ? ' on' : ''}" data-k="${k}"><span class="ic">${s.icon}</span><span><b>${s.name.toUpperCase()}</b><span>${esc(s.desc)}</span></span></button>`).join('');
  $('styles').onclick = e => { const b = e.target.closest('.sty'); if (!b) return; st.style = b.dataset.k; document.querySelectorAll('.sty').forEach(x => x.classList.toggle('on', x === b)); $('hook').value = ''; };
  $('len').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.length = b.dataset.v; $('len').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  $('dice').onclick = () => { const h = STUDIO.STYLES[st.style].hooks; $('hook').value = h[Math.floor(Math.random() * h.length)].replace('{L}', $('level').value || (20 + Math.floor(Math.random() * 150))); };
  $('mvol').oninput = () => $('mvl').textContent = $('mvol').value + '%';
  $('outro').onclick = () => { st.outro = !st.outro; $('outro').classList.toggle('on', st.outro); };
  $('theme').onclick = () => { const d = document.body.classList.toggle('dark'); $('theme').textContent = d ? 'Light mode' : 'Dark mode'; try { localStorage.setItem('ttsDark', d ? '1' : '0'); } catch (e) { } };
  if (document.body.classList.contains('dark')) $('theme').textContent = 'Light mode';

  /* engine */
  const setStatus = (t, ok) => { $('status').classList.toggle('ok', !!ok); $('status').querySelector('span').textContent = t; };
  (async () => {
    if (!STUDIO.canHD()) { setStatus('Please open in Chrome or Edge'); return; }
    try {
      await STUDIO.boot($('engine'), s => setStatus(s + '…'));
      setStatus(`Ready · ${STUDIO.E.solvable.length} traps on camera`, true);
      $('make').disabled = $('batch').disabled = false;
    } catch (e) { setStatus('Could not start: ' + e.message); }
  })();

  const fmtT = s => s > 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`;
  async function makeOne(styleOverride) {
    const style = styleOverride || st.style;
    const opts = { style, length: st.length, hook: styleOverride ? '' : $('hook').value, level: +$('level').value || 0, mvol: +$('mvol').value / 100, outro: st.outro, seed: (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0 };
    $('idle').style.display = 'none'; $('prog').classList.add('on');
    const r = await STUDIO.render(opts, {
      preview: $('pv'), abort: () => st.stop,
      onProgress: (k, label, eta) => { $('pb').style.width = (k * 100).toFixed(1) + '%'; $('pp').textContent = Math.round(k * 100) + '%'; $('pl').textContent = label + (eta ? ` · ${fmtT(eta)} left` : ''); }
    });
    addOut(r);
  }
  async function guard(fn) {
    if (st.busy) return; st.busy = true; st.stop = false;
    $('make').disabled = $('batch').disabled = true; $('stop').style.display = 'block';
    try { await fn(); } catch (e) { if (e.message !== 'Stopped') { toast('Something went wrong: ' + e.message); console.error(e); } else toast('Stopped'); }
    st.busy = false; $('make').disabled = $('batch').disabled = false; $('stop').style.display = 'none'; $('prog').classList.remove('on');
  }
  $('make').onclick = () => guard(() => makeOne());
  $('batch').onclick = () => guard(async () => { const keys = Object.keys(STUDIO.STYLES); for (let i = 0; i < 5 && !st.stop; i++) { toast(`Video ${i + 1} of 5`); await makeOne(i === 0 ? st.style : keys[(keys.indexOf(st.style) + i) % keys.length]); } });
  $('stop').onclick = () => { st.stop = true; };

  function addOut(r) {
    const list = $('list'); if (list.querySelector('.empty')) list.innerHTML = '';
    st.n++; $('cnt').textContent = st.n + (st.n === 1 ? ' video' : ' videos');
    const url = URL.createObjectURL(r.blob), d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`;
    const name = `TapTrap_${r.plan.style}_${stamp}`;
    const el = document.createElement('div'); el.className = 'out';
    el.innerHTML = `<video src="${url}" controls playsinline preload="metadata"></video><div class="m"><b>${esc(r.plan.hook)}</b><small>${STUDIO.STYLES[r.plan.style].name} · ${r.plan.target}s · ${(r.blob.size / 1048576).toFixed(1)} MB</small>
      <div class="a"><a class="mp4" href="${url}" download="${name}.mp4">MP4</a><a class="th" download="${name}_thumb.png">Thumb</a><button class="cp">Captions</button></div></div>`;
    r.thumb.toBlob(b => { el.querySelector('.th').href = URL.createObjectURL(b); }, 'image/png');
    el.querySelector('.cp').onclick = async () => { try { await navigator.clipboard.writeText(r.captions); toast('Title, description and hashtags copied'); } catch (e) { const b = new Blob([r.captions], { type: 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '_captions.txt'; a.click(); } };
    list.prepend(el);
    $('pv').getContext('2d');
  }
})();
