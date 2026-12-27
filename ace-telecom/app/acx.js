/* ACE Telecom app · shared helper for every tool
   home button · PIN guard · iPhone save-to-Photos · phone fixes (learned from the Mann Sports app) */
(function () {
  var M = window.ACX || {};
  var inApp = /\/tools\//.test(location.pathname);

  // ---- PIN guard: tools open only after unlocking the app ----
  try {
    if (inApp && !sessionStorage.getItem('ace-ok')) {
      // SANX owner pass: links from the SANX Command Center carry #sx=<pass> and open the tool directly
      var sx = location.hash.match(/^#sx=([A-Za-z0-9]+)$/);
      if (sx && window.crypto && crypto.subtle && window.TextEncoder) {
        document.documentElement.style.visibility = 'hidden';
        crypto.subtle.digest('SHA-256', new TextEncoder().encode(sx[1])).then(function (b) {
          var h = Array.prototype.map.call(new Uint8Array(b), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
          if (h === '3af128c148b9bb8ee7112200522e80db5be7cbb35b8566939799103216e95798') { sessionStorage.setItem('ace-ok', '1'); history.replaceState(null, '', location.pathname + location.search); location.reload(); }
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
      '#acx-home{position:fixed;z-index:2147483000;width:48px;height:48px;border-radius:50%;background:rgba(24,25,23,.92);box-shadow:0 0 0 2px #9AD625,0 10px 24px -6px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent;opacity:.92;transition:opacity .2s,transform .2s}' +
      '#acx-home:active{transform:scale(.92)}#acx-home svg{width:22px;height:22px}' +
      '#acx-home::after{content:"";position:absolute;right:3px;top:3px;width:8px;height:8px;border-radius:50%;background:#ff3b30;animation:acxRec 1.2s steps(2) infinite}@keyframes acxRec{50%{opacity:0}}' +
      '#acx-sheet{position:fixed;inset:0;z-index:2147483001;background:rgba(8,9,8,.6);display:none;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '#acx-sheet.on{display:flex}#acx-sheet .b{background:#fff;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));animation:acxUp .3s ease}' +
      '@keyframes acxUp{from{transform:translateY(100%)}}#acx-sheet h4{margin:0 0 4px;font:800 18px system-ui;color:#111}#acx-sheet p{margin:0 0 14px;color:#666;font-size:13.5px;line-height:1.45}' +
      '#acx-sheet .it{display:flex;align-items:center;gap:12px;padding:10px;border:1.5px solid #eee;border-radius:14px;margin-bottom:8px}#acx-sheet .it img{width:52px;height:52px;object-fit:cover;border-radius:10px;background:#f3f3f3}' +
      '#acx-sheet .it span{flex:1;font-size:13.5px;color:#222;word-break:break-all}#acx-sheet button{border:0;border-radius:12px;background:#1d1e1c;color:#9AD625;font:700 14px system-ui;padding:11px 16px}' +
      '#acx-sheet .x{display:block;width:100%;margin-top:6px;background:#f2f2f2;color:#333}' +
      '#acx-rot{position:fixed;inset:0;z-index:2147482999;background:#0b0d0a;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;font-family:system-ui;padding:30px;color:#fff}' +
      '#acx-rot.on{display:flex}#acx-rot .ph{width:62px;height:104px;border:4px solid #9AD625;border-radius:14px;box-shadow:0 0 30px #9AD62555;margin:6px 0 20px;animation:acxRot 1.8s ease-in-out infinite}' +
      '@keyframes acxRot{0%,25%{transform:rotate(0)}55%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}' +
      '#acx-rot small.k{font:700 11px system-ui;letter-spacing:4px;color:#9AD625}#acx-rot b{font:800 21px/1.25 system-ui;max-width:280px}#acx-rot small{color:#a9aba3;font:500 14px system-ui}#acx-rot button{margin-top:8px;border:0;background:none;color:#9AD625;font:700 14px system-ui;padding:10px}';
    document.head.appendChild(css);

    // ---- floating Home button (draggable, remembers its place) ----
    if (inApp) {
      var h = document.createElement('div');
      h.id = 'acx-home'; h.title = 'Home'; h.setAttribute('role', 'button'); h.setAttribute('aria-label', 'Home');
      h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#9AD625" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>';
      var pos = {}; try { pos = JSON.parse(localStorage.getItem('ace-homepos') || '{}'); } catch (e) {}
      var place = function () {
        var x = pos.x != null ? pos.x : 12, y = pos.y != null ? pos.y : Math.max(80, innerHeight - 150);
        h.style.left = Math.min(innerWidth - 52, Math.max(4, x)) + 'px';
        h.style.top = Math.min(innerHeight - 52, Math.max(4, y)) + 'px';
      };
      place(); addEventListener('resize', place);
      if (M.kind === 'deck') { h.style.width = h.style.height = '40px'; h.style.opacity = '.6'; }
      document.body.appendChild(h);
      var sx, sy, ox, oy, moved = false;
      h.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; ox = h.offsetLeft; oy = h.offsetTop; moved = false; try { h.setPointerCapture(e.pointerId); } catch (_) {} e.stopPropagation(); });
      h.addEventListener('pointermove', function (e) {
        if (sx == null) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (moved) { h.style.left = Math.min(innerWidth - 52, Math.max(4, ox + dx)) + 'px'; h.style.top = Math.min(innerHeight - 52, Math.max(4, oy + dy)) + 'px'; }
      });
      h.addEventListener('pointerup', function (e) {
        e.stopPropagation();
        if (sx == null) return; sx = null;
        if (moved) { pos = { x: h.offsetLeft, y: h.offsetTop }; try { localStorage.setItem('ace-homepos', JSON.stringify(pos)); } catch (_) {} return; }
        location.href = '../index.html#home';
      });
      // decks listen to clicks/keys for "next slide" — the home button must never trigger them
      ['click', 'mousedown', 'touchstart', 'touchend'].forEach(function (t) { h.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    }

    // ---- presentations: ask to turn the phone ----
    if (M.kind === 'deck') {
      var r = document.createElement('div');
      r.id = 'acx-rot';
      r.innerHTML = '<small class="k">● REC · ACE TELECOM</small><div class="ph"></div><b>Phone ko landscape mein ghumaiye</b><small>Presentation poori screen par dikhegi</small><button type="button">Phir bhi aise hi dekhein</button>';
      document.body.appendChild(r);
      var skip = false;
      r.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); skip = true; r.classList.remove('on'); });
      var chk = function () { r.classList.toggle('on', !skip && matchMedia('(pointer:coarse)').matches && innerHeight > innerWidth); };
      addEventListener('resize', chk); addEventListener('orientationchange', function () { setTimeout(chk, 250); }); chk();
    }

    // ---- email signature: shrink the 540px preview to fit the phone (copy keeps the real size) ----
    if (M.kind === 'sig') {
      var fit = function () {
        var s = document.getElementById('sig'); if (!s) return;
        s.style.zoom = ''; s.style.width = '';
        var p = s.parentElement, cs = p ? getComputedStyle(p) : null;
        var w = (p ? p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : innerWidth) - 2;
        var nat = s.scrollWidth; s.querySelectorAll('table,img').forEach(function (t) { nat = Math.max(nat, t.offsetWidth); });
        var k = w / nat; if (k < 1) { s.style.width = nat + 'px'; s.style.zoom = k.toFixed(3); }
      };
      new MutationObserver(function () { clearTimeout(fit.t); fit.t = setTimeout(fit, 60); }).observe(document.body, { childList: true, subtree: true });
      addEventListener('resize', fit); setTimeout(fit, 200); setTimeout(fit, 1000);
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
    sheet.id = 'acx-sheet';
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
    queue.forEach(function (f) {
      var row = document.createElement('div'); row.className = 'it';
      row.innerHTML = (/^image\//.test(f.type) ? '<img src="' + URL.createObjectURL(f) + '">' : '<img alt="">') + '<span></span><button type="button">Save</button>';
      row.querySelector('span').textContent = f.name;
      row.querySelector('button').onclick = function () {
        navigator.share({ files: [f] }).then(function () { queue.splice(queue.indexOf(f), 1); if (!queue.length) s.classList.remove('on'); else renderSheet(); }).catch(function () {});
      };
      ls.appendChild(row);
    });
    s.querySelector('.all').style.display = queue.length > 1 ? 'block' : 'none';
    s.classList.add('on');
  }
  function handle(url, name, fallback) {
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      var f = new File([b], name || 'ACETelecom', { type: b.type || guess(name) });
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
    if (!isDl(a) || a.__acx) return;
    e.preventDefault(); e.stopPropagation();
    handle(a.href, a.getAttribute('download'), function () { a.__acx = 1; origClick.call(a); a.__acx = 0; });
  }, true);
})();

/* SANX core footer on every screen */
(function(){var s=document.createElement("script");s.src="../../p10/core/core.js?v=8";(document.head||document.documentElement).appendChild(s)})();
