/* Pro pop-ups: one design system for every in-game pop-up.
   Hero art floats above the card, the title sits on a ribbon, celebrations get a light-ray burst,
   danger pop-ups get a red ribbon, and pop-ups animate in and out. Wraps sheet(), so every caller gets it. */
(function () {
  const ROOTS = ['feat', 'reveal', 'unl', 'lives', 'stk', 'chests1', 'spin', 'cont'];
  const DANGER = /DANGER|TRAPPED|TIME'S UP|NO INTERNET|LEAVING|OUT OF|ONE MORE|GAME OVER/i;
  const SKIP_HERO = el => el.matches('.burst,.kick,.bubble,.x3');

  function decorate(w) {
    if (w.classList.contains('adov') || w.classList.contains('tall')) return;
    const sh = w.querySelector('.sheet'); if (!sh) return;
    const kids = [...sh.children].filter(e => !e.classList.contains('x'));
    let root = kids.length === 1 && kids[0].tagName === 'DIV' ? kids[0] : sh;
    const known = root !== sh ? ROOTS.find(c => root.classList.contains(c)) : (sh.querySelector(':scope>.days') ? 'daily' : null);
    if (!known) return;
    const h2 = root.querySelector(':scope>h2.an'); if (!h2) return;
    const title = h2.textContent || '';
    const kind = known === 'cont' || DANGER.test(title) ? 'danger'
      : (known === 'reveal' || known === 'feat' || known === 'daily' || (known === 'unl' && root.querySelector(':scope>.unlic'))) ? 'cel' : 'plain';
    w.classList.add('pp', 'pp-' + kind, 'pp-' + known);

    /* hero: everything that sat above the title, or a fitting default */
    const hero = document.createElement('div'); hero.className = 'phero';
    let el = root.firstElementChild;
    while (el && el !== h2) { const nx = el.nextElementSibling; if (!SKIP_HERO(el)) hero.appendChild(el); else if (el.classList.contains('x3')) hero.appendChild(el); el = nx; }
    if (!hero.children.length) {
      if (known === 'reveal') hero.innerHTML = typeof chestArt === 'function' ? chestArt(/LEGEND/i.test(title) ? 'legend' : /EPIC/i.test(title) ? 'epic' : 'gold') : ICO.chest;
      else if (known === 'daily') hero.innerHTML = `<div class="pcal">${ICO.cal}</div>`;
    }
    const kick = root.querySelector(':scope>.kick');
    /* ribbon */
    const rib = document.createElement('div'); rib.className = 'prib';
    h2.replaceWith(rib); if (kick) rib.appendChild(kick); rib.appendChild(h2);
    const bub = root.querySelector(':scope>.bubble'); if (bub) rib.after(bub);
    if (hero.children.length) rib.before(hero); else w.classList.add('pp-nohero');
    if (kind === 'cel') { const r = document.createElement('div'); r.className = 'prays'; w.prepend(r); }

    /* float hero + ribbon outside the card only when the card does not need to scroll */
    requestAnimationFrame(() => { if (sh.scrollHeight <= sh.clientHeight + 2) w.classList.add('pp-float'); });

    /* soft exit: a ghost copy animates out while the real pop-up is removed at once (callers stay synchronous) */
    const close0 = w.close;
    w.close = function () {
      if (w.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const g = w.cloneNode(true); g.classList.add('ppghost'); g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
        w.after(g); setTimeout(() => g.remove(), 220);
      }
      return close0.apply(this, arguments);
    };
  }

  const sheet0 = sheet;
  sheet = function (html, opt) { const w = sheet0(html, opt); try { decorate(w); } catch (e) { } return w; };
})();
