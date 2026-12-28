/* StudyT v99: thanh bên trong Không gian học tập thu gọn như menu ngoài, chuyển cảnh vào không gian, icon màu ở nội dung. */
(() => {
  'use strict';
  if (window.StudyTGate) return;
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s);
  const calm = () => root.dataset.stFx === 'low' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const frame = () => new Promise(r => { let d = 0; const ok = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(() => requestAnimationFrame(ok)); setTimeout(ok, 120); });

  /* ---------- 1. Chuyển cảnh vào không gian ----------
     Một vòng màu của giao diện nở ra từ chỗ vừa bấm, che kín rồi mới dựng trang phía sau, xong thì tan đi.
     Vòng chỉ dùng transform và opacity nên vẫn chạy đều trong lúc trang bận dựng nội dung. */
  let px = innerWidth / 2, py = innerHeight / 2, pt = -1e9, busy = false;
  addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; pt = performance.now(); }, true);
  addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = document.activeElement && document.activeElement.getBoundingClientRect(); if (b && b.width) { px = b.left + b.width / 2; py = b.top + b.height / 2; pt = performance.now(); } }, true);
  const byHand = () => performance.now() - pt < 1600;
  const NAME = { study: ['Không gian học tập', 'books'], english: ['Không gian tiếng Anh', 'globe'] };
  async function gate(kind, go) {
    if (busy) return;
    if (calm() || document.hidden || root.classList.contains('st-boot')) { go(); return; }
    busy = true;
    const [name, ic] = NAME[kind] || NAME.study, w = document.createElement('div');
    w.className = 'st-gate'; w.setAttribute('aria-hidden', 'true');
    const r = Math.hypot(Math.max(px, innerWidth - px), Math.max(py, innerHeight - py)) + 40;
    w.innerHTML = '<i></i><div>' + (window.StudyTColor ? window.StudyTColor.svg(ic) : '') + '<b></b><span><u></u></span></div>';
    w.querySelector('b').textContent = name;
    w.style.setProperty('--x', px + 'px'); w.style.setProperty('--y', py + 'px'); w.style.setProperty('--r', r + 'px');
    document.body.append(w);
    try {
      await wait(430); root.dataset.stEnter = kind; go(); await frame(); await wait(170); await frame();
    } finally {
      w.classList.add('out'); setTimeout(() => w.remove(), 520); setTimeout(() => { delete root.dataset.stEnter; dispatchEvent(new Event('st-entered')); }, 900); busy = false;
    }
  }
  window.StudyTGate = gate;
  function hookPro() {
    const P = window.StudyTPro; if (!P || !P.ext || P.__gate) return !!(P && P.__gate); P.__gate = true;
    const open = P.open, shell = P.ext.shell, on = () => shell.classList.contains('stpro-open');
    P.open = tab => { if (on() || !byHand()) { open(tab); return; } if (!busy) gate('study', () => open(tab)); };
    document.addEventListener('click', e => {
      const b = e.target instanceof Element && e.target.closest('#stpro-close'); if (!b || !on() || calm()) return;
      e.preventDefault(); e.stopImmediatePropagation(); if (shell.classList.contains('st-leave')) return;
      root.classList.remove('stn-under'); shell.classList.add('st-leave'); setTimeout(() => { P.close(); shell.classList.remove('st-leave'); }, 250);
    }, true);
    return true;
  }

  /* ---------- 2. Thanh bên trong Không gian: thu gọn còn cột biểu tượng, rê chuột thì mở tạm, mấu ở mép ---------- */
  const small = matchMedia('(max-width:900px)');
  const ARROW = { left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>' };
  function hookSide() {
    const app = $('#stpro-app.stn-app'), side = app && $('.stn-side', app), menu = app && $('.stn-menu', app); if (!side || !menu) return false; if (side.dataset.tab99) return true; side.dataset.tab99 = '1';
    const tab = document.createElement('button'); tab.type = 'button'; tab.className = 'st-sidetab st-sidetab-in'; app.append(tab);
    const slim = () => app.classList.contains('stn-collapsed') && !small.matches; let end = 0, raf = 0;
    const place = () => { const a = app.getBoundingClientRect(), s = side.getBoundingClientRect(); tab.hidden = small.matches || !s.width; tab.style.left = (s.right - a.left - 1).toFixed(2) + 'px'; };
    const follow = () => { end = performance.now() + 420; place(); if (raf) return; const step = () => { place(); raf = performance.now() < end ? requestAnimationFrame(step) : 0; }; raf = requestAnimationFrame(step); setTimeout(place, 460); };
    for (const ev of ['transitionend', 'animationend']) side.addEventListener(ev, e => { if (e.target === side) place(); });
    const paint = () => {
      const peek = slim() && side.classList.contains('st-peek-side'), at = peek ? 'pin' : slim() ? 'right' : 'left', l = peek ? 'Ghim thanh mục mở' : slim() ? 'Mở rộng thanh mục' : 'Thu gọn thanh mục';
      if (tab.dataset.at !== at) { tab.dataset.at = at; tab.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ARROW[at] + '</svg>'; tab.title = l; tab.setAttribute('aria-label', l); tab.setAttribute('aria-expanded', String(!slim())); }
      side.querySelectorAll('button[data-tab]').forEach(b => { const n = b.dataset.name99 || (b.dataset.name99 = ([...b.children].find(c => !c.matches('.stn-ic,.ic,svg,.stn-badge')) || b).textContent.trim()); if (slim() && !peek) b.title = n; else if (b.title === n) b.removeAttribute('title'); });
    };
    const shut = () => { if (side.matches(':hover') || tab.matches(':hover')) return; if (side.classList.contains('st-peek-side')) { side.classList.remove('st-peek-side'); paint(); follow(); } };
    side.addEventListener('mouseenter', () => { if (slim()) { side.classList.add('st-peek-side'); paint(); follow(); } });
    side.addEventListener('mouseleave', () => setTimeout(shut, 60)); tab.addEventListener('mouseleave', () => setTimeout(shut, 60));
    tab.addEventListener('click', () => { side.classList.remove('st-peek-side'); menu.click(); paint(); follow(); });
    new MutationObserver(() => { if (!slim()) side.classList.remove('st-peek-side'); paint(); follow(); }).observe(app, { attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) { const ro = new ResizeObserver(place); ro.observe(app); ro.observe(side); }
    new MutationObserver(() => follow()).observe($('#stpro-shell'), { attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('st-entered', follow); paint(); follow(); return true;
  }

  /* ---------- 3. Icon màu cho phần nội dung. Menu, thanh trên và chữ trong nút vẫn là icon nét ---------- */
  const SAME = { books: 'books', openbook: 'books', note: 'pencil', pencil: 'pencil', check: 'check', trophy: 'trophy', clock: 'timer', cards: 'cards', bulb: 'bulb', flame: 'flame', target: 'target', party: 'party', star: 'star', sparkles: 'sparkles', sprout: 'sprout', barn: 'barn', medal: 'medal', bolt: 'bolt', mountain: 'mountain', brain: 'brain', diary: 'journal', hundred: 'hundred', tool: 'wrench', map: 'map', mappin: 'pin', pin: 'pin', calendar: 'calendar', chat: 'chat', users: 'users', bars: 'bars', up: 'chartup', down: 'chartdown', doc: 'doc', clip: 'doc', inbox: 'inbox', bell: 'bell', cap: 'cap', compass: 'compass', puzzle: 'puzzle', calc: 'calc', shield: 'shield', lock: 'lock', key: 'key', search: 'search', news: 'news', warn: 'warn', siren: 'warn', moon: 'moon', sun: 'sun', camera: 'camera', monitor: 'monitor', crown: 'crown', globe: 'globe', hand: 'wave', folder: 'fold', ruler: 'ruler', save: 'save' };
  const NOT = 'nav,button:not(.stux-stat-card):not(.stux-feature-card):not(.subj):not(.mode-card):not(.stpro-item),#stux-topbar,#stpro-head,.st-ciw,.qa-bar,.tq-view,.v92-menu,.st-cmd,.stn-moods,.gw-pick,.chat-turn,table,.st-duoi,#examView,#prRun,.room-entry,.stn-side';
  const IN = '#landingView,#stpro-body,#yrView,#pfView,#chView,.modal';
  const HERO = '.stux-stat-icon svg.st-li,.stux-feature-img svg.st-li';
  function tint(el) {
    const C = window.StudyTColor; if (!C || !el || el.nodeType !== 1) return;
    const each = (sel, fn) => { if (el.matches(sel)) fn(el); el.querySelectorAll(sel).forEach(fn); };
    each('.i3d', e => {
      if (e.dataset.c99) return; const k = SAME[(e.className.match(/\bi-([a-z0-9]+)/) || [])[1]];
      if (!k || !C.names.includes(k) || !e.closest(IN) || e.closest(NOT)) return;
      e.dataset.c99 = '1'; e.innerHTML = C.svg(k); e.classList.add('st-ciw', 'st-ci99');
    });
    each(HERO, s => {
      const u = s.querySelector('use'), k = u && SAME[(u.getAttribute('href') || '').replace('#ic-', '')]; if (!k || !C.names.includes(k)) return;
      const w = document.createElement('span'); w.className = 'st-ciw st-ci99'; w.innerHTML = C.svg(k); s.replaceWith(w);
    });
  }

  function start() {
    let n = 0; const t = setInterval(() => { const a = hookPro(), b = hookSide(); if ((a && b) || ++n > 80) clearInterval(t); }, 150);
    tint(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(tint))).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
