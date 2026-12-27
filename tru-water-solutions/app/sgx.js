/* Tru Water Solutions app · shared helper for every tool (home button, PIN guard, iPhone save-to-Photos, phone fixes) */
(function () {
  var M = window.SGX || {};
  var inApp = /\/tools\//.test(location.pathname);
  // ---- PIN guard: tools open only after unlocking the app ----
  try {
    if (inApp && !sessionStorage.getItem('tws-ok')) {
      // SANX owner pass: links from the SANX Command Center carry #sx=<pass> and open the tool directly
      var sx = location.hash.match(/^#sx=([A-Za-z0-9]+)$/);
      if (sx && window.crypto && crypto.subtle && window.TextEncoder) {
        document.documentElement.style.visibility = 'hidden';
        crypto.subtle.digest('SHA-256', new TextEncoder().encode(sx[1])).then(function (b) {
          var h = Array.prototype.map.call(new Uint8Array(b), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
          if (h === '3af128c148b9bb8ee7112200522e80db5be7cbb35b8566939799103216e95798') { sessionStorage.setItem('tws-ok', '1'); history.replaceState(null, '', location.pathname + location.search); location.reload(); }
          else location.replace('../index.html?to=' + encodeURIComponent(M.tool || ''));
        }, function () { location.replace('../index.html?to=' + encodeURIComponent(M.tool || '')); });
        return;
      }
      location.replace('../index.html?to=' + encodeURIComponent(M.tool || ''));
      return;
    }
  } catch (e) {}

  var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var canFiles = !!(navigator.canShare && window.File);

  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var css = document.createElement('style');
    css.textContent =
      '#sgx-home{position:fixed;z-index:2147483000;width:46px;height:46px;border-radius:50%;background:rgba(17,130,65,.94);box-shadow:0 8px 22px -6px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent;border:2px solid #fff;opacity:.9;transition:opacity .2s,transform .2s}' +
      '#sgx-home:active{transform:scale(.92)}#sgx-home svg{width:22px;height:22px}' +
      '#sgx-sheet{position:fixed;inset:0;z-index:2147483001;background:rgba(10,10,10,.55);display:none;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '#sgx-sheet.on{display:flex}#sgx-sheet .b{background:#fff;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));animation:sgxUp .3s ease}' +
      '@keyframes sgxUp{from{transform:translateY(100%)}}#sgx-sheet h4{margin:0 0 4px;font:800 18px system-ui;color:#111}#sgx-sheet p{margin:0 0 14px;color:#666;font-size:13.5px;line-height:1.45}' +
      '#sgx-sheet .it{display:flex;align-items:center;gap:12px;padding:10px;border:1.5px solid #eee;border-radius:14px;margin-bottom:8px}#sgx-sheet .it img{width:52px;height:52px;object-fit:cover;border-radius:10px;background:#f3f3f3}' +
      '#sgx-sheet .it span{flex:1;font-size:13.5px;color:#222;word-break:break-all}#sgx-sheet button{border:0;border-radius:12px;background:#118241;color:#fff;font:700 14px system-ui;padding:11px 16px}' +
      '#sgx-sheet .x{display:block;width:100%;margin-top:6px;background:#f2f2f2;color:#333}' +
      '#sgx-rot{position:fixed;inset:0;z-index:2147482999;background:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;font-family:system-ui;padding:30px}' +
      '#sgx-rot.on{display:flex}#sgx-rot .sgx-ph{position:relative;flex:none;background:none;margin:10px 0 22px;width:64px;height:104px;border:5px solid #118241;border-radius:14px;animation:sgxRot 1.8s ease-in-out infinite}' +
      '@keyframes sgxRot{0%,25%{transform:rotate(0)}55%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}#sgx-rot b{font:800 21px/1.25 system-ui;color:#111;max-width:280px}#sgx-rot small{color:#666;font:500 14px system-ui}#sgx-rot button{margin-top:6px;border:0;background:none;color:#118241;font:700 14px system-ui;padding:10px}#sgx-rot small{color:#777}' +
      '#sgx-rot button{border:0;background:none;color:#118241;font:700 14px system-ui;margin-top:6px}';
    document.head.appendChild(css);

    // ---- floating Home button (draggable, remembers place) ----
    if (inApp) {
      var h = document.createElement('div');
      h.id = 'sgx-home'; h.title = 'Home';
      h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>';
      var pos = {}; try { pos = JSON.parse(localStorage.getItem('tws-homepos') || '{}'); } catch (e) {}
      h.style.left = (pos.x != null ? pos.x : 12) + 'px';
      h.style.top = (pos.y != null ? pos.y : Math.max(80, innerHeight - 150)) + 'px';
      document.body.appendChild(h);
      h.addEventListener('click', function (e) { e.stopPropagation(); });
      var sx, sy, ox, oy, moved = false;
      h.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; ox = h.offsetLeft; oy = h.offsetTop; moved = false; h.setPointerCapture(e.pointerId); });
      h.addEventListener('pointermove', function (e) {
        if (sx == null) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (moved) {
          h.style.left = Math.min(innerWidth - 50, Math.max(4, ox + dx)) + 'px';
          h.style.top = Math.min(innerHeight - 50, Math.max(4, oy + dy)) + 'px';
        }
      });
      h.addEventListener('pointerup', function () {
        if (sx == null) return; sx = null;
        if (moved) { try { localStorage.setItem('tws-homepos', JSON.stringify({ x: h.offsetLeft, y: h.offsetTop })); } catch (e) {} return; }
        location.href = '../index.html#home';
      });
    }

    // ---- presentations: ask to turn the phone ----
    if (M.kind === 'deck') {
      var r = document.createElement('div');
      r.id = 'sgx-rot';
      r.innerHTML = '<div class="sgx-ph"></div><b>Phone ko landscape mein ghumaiye</b><small>Presentation poori screen par dikhegi</small><button type="button">Phir bhi aise hi dekhein</button>';
      document.body.appendChild(r);
      r.addEventListener('click', function (e) { e.stopPropagation(); });
      var skip = false;
      r.querySelector('button').onclick = function () { skip = true; r.classList.remove('on'); };
      var chk = function () { r.classList.toggle('on', !skip && matchMedia('(pointer:coarse)').matches && innerHeight > innerWidth); };
      addEventListener('resize', chk); chk();
    }

    // ---- email preview: shrink the 600px mail to fit the phone ----
    if (M.kind === 'email') {
      var fit = function () {
        var R = document.documentElement, ml = document.getElementById('mail'); if (!ml) return;
        R.style.setProperty('--mmz', '1');
        var p = ml.parentElement, w = p ? p.clientWidth : innerWidth; if (w > R.clientWidth - 16) w = R.clientWidth - 16;
        var k = w / ml.offsetWidth; R.style.setProperty('--mmz', k < 1 ? k.toFixed(3) : '1');
      };
      new MutationObserver(function () { clearTimeout(fit.t); fit.t = setTimeout(fit, 60); }).observe(document.body, { childList: true, subtree: true });
      addEventListener('resize', fit); setTimeout(fit, 300);
    }
    if (M.kind === 'sig') {
      var z = function () { var s = document.getElementById('sig'); if (!s) return; var R = document.documentElement; R.style.setProperty('--msz', '1'); var k = (R.clientWidth - 28) / s.offsetWidth; R.style.setProperty('--msz', k < 1 ? k.toFixed(3) : '1'); };
      addEventListener('resize', z); setTimeout(z, 150); setTimeout(z, 900);
    }
  });

  // ---- iPhone/iPad: downloads go to the Share sheet ("Save Image" -> Photos) ----
  if (!isIOS || !canFiles) return;
  var queue = [], sheet;
  var TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf', zip: 'application/zip', csv: 'text/csv', txt: 'text/plain' };
  function guess(n) { var m = /\.([a-z0-9]+)$/i.exec(n || ''); return (m && TYPES[m[1].toLowerCase()]) || 'application/octet-stream'; }
  function isDl(a) { return a && a.hasAttribute && a.hasAttribute('download') && /^(blob:|data:)/.test(a.href || ''); }

  function ensureSheet() {
    if (sheet) return sheet;
    sheet = document.createElement('div');
    sheet.id = 'sgx-sheet';
    sheet.innerHTML = '<div class="b"><h4>Gallery mein save karein</h4><p>"Save" dabaiye, phir menu mein <b>Save Image / Save Video</b> chuniye — file Photos mein aa jayegi. WhatsApp par bhejna ho to wahi menu mein WhatsApp chuniye.</p><div class="ls"></div><button class="all" type="button">Sab ek saath save karein</button><button class="x" type="button">Band karein</button></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('.x').onclick = function () { sheet.classList.remove('on'); queue = []; };
    sheet.querySelector('.all').onclick = function () {
      var files = queue.slice();
      if (files.length && navigator.canShare({ files: files })) navigator.share({ files: files }).then(function () { queue = []; sheet.classList.remove('on'); }).catch(function () {});
    };
    return sheet;
  }
  function renderSheet() {
    var s = ensureSheet(), ls = s.querySelector('.ls');
    ls.innerHTML = '';
    queue.forEach(function (f, i) {
      var row = document.createElement('div'); row.className = 'it';
      var th = /^image\//.test(f.type) ? '<img src="' + URL.createObjectURL(f) + '">' : '<img alt="">';
      row.innerHTML = th + '<span></span><button type="button">Save</button>';
      row.querySelector('span').textContent = f.name;
      row.querySelector('button').onclick = function () {
        navigator.share({ files: [f] }).then(function () {
          queue.splice(queue.indexOf(f), 1);
          if (!queue.length) s.classList.remove('on'); else renderSheet();
        }).catch(function () {});
      };
      ls.appendChild(row);
    });
    s.querySelector('.all').style.display = queue.length > 1 ? 'block' : 'none';
    s.classList.add('on');
  }
  function handle(url, name, fallback) {
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      var f = new File([b], name || 'SANX', { type: b.type || guess(name) });
      if (!navigator.canShare({ files: [f] })) { fallback(); return; }
      queue.push(f);
      if (sheet && sheet.classList.contains('on')) { renderSheet(); return; }
      navigator.share({ files: [f] }).then(function () { queue.splice(queue.indexOf(f), 1); })
        .catch(function (err) { if (err && err.name === 'AbortError') { queue.splice(queue.indexOf(f), 1); return; } renderSheet(); });
    }).catch(fallback);
  }
  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (isDl(this)) { var a = this; handle(a.href, a.getAttribute('download'), function () { origClick.call(a); }); return; }
    return origClick.call(this);
  };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (!isDl(a) || a.__msx) return;
    e.preventDefault(); e.stopPropagation();
    handle(a.href, a.getAttribute('download'), function () { a.__msx = 1; origClick.call(a); a.__msx = 0; });
  }, true);
})();

/* SANX core footer on every screen */
(function(){var s=document.createElement("script");s.src="../../p10/core/core.js?v=8";(document.head||document.documentElement).appendChild(s)})();
