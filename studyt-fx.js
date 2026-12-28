/* StudyT v95 — giao diện và hiệu ứng theo Mech Solver AI.
   Sáu giao diện: Sáng, Tối (màu cũ của StudyT), Tuyết, Bản vẽ, Bảng phấn, Tết. Cảnh nền vẽ ở studyt-fx-scenes.js.
   - Đổi giao diện: màu mới loang tròn ra từ nút vừa bấm.
   - Chuyển trang: menu và thanh trên đứng yên, nội dung trượt nhẹ; Bảng phấn thì khăn lau quét ngang.
   - Tuyết đọng trên thẻ và nút, dây đèn, lồng đèn, khay phấn, người tuyết, chậu mai.
   - Viền thẻ sáng theo con trỏ.
   - Nút giảm hiệu ứng cho máy yếu: nền đứng yên, tắt làm mờ và chuyển động lặp. Máy đặt giảm chuyển động cũng vậy. */
(function () {
  'use strict';
  if (window.__stFx) return; window.__stFx = true;
  const root = document.documentElement;
  if (window.top !== window && !document.getElementById('homeTabs')) return; // không chạy trong khung nhúng
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) {} };
  const LOOK_KEY = 'st_look', AUTO_KEY = 'st_look_auto', BASE_KEY = 'st_look_base', FX_KEY = 'st_fx';
  const LOOKS = [
    { id: 'light', name: 'Sáng', c: ['#f4f7fb', '#ffffff', '#2563eb'] }, { id: 'dark', name: 'Tối', c: ['#000000', '#191919', '#5b8cff'] },
    { id: 'snow', name: 'Tuyết', c: ['#10301f', '#7d1220', '#f2cc6b'] }, { id: 'blue', name: 'Bản vẽ', c: ['#0d315f', '#07213f', '#ffd54a'] },
    { id: 'chalk', name: 'Bảng phấn', c: ['#23473a', '#5b3a22', '#ffe27a'] }, { id: 'tet', name: 'Tết', c: ['#fdf1dc', '#8f1018', '#f5c84c'] }
  ];
  const BASE = { snow: 'dark', blue: 'dark', chalk: 'dark', tet: 'light' };
  const BAR = { light: '#ffffff', dark: '#000000', snow: '#0a2417', blue: '#07213f', chalk: '#3d2616', tet: '#8f1018' };
  const special = l => l in BASE || l === 'custom';
  /* Giao diện tự ghép: màu nền, màu nhấn, kiểu nền động. Lưu ở máy, gửi bạn bè bằng liên kết ?giao-dien=... */
  const CUSTOM_KEY = 'st_look_custom', ACCENT_KEY = 'st_accent', SOUND_KEY = 'st_sound';
  const ACCENTS = [{ id: 'lam', name: 'Xanh dương', light: '#2563eb', dark: '#5b8cff' }, { id: 'tim', name: 'Tím', light: '#6a3fd0', dark: '#b79bff' }, { id: 'ngoc', name: 'Xanh ngọc', light: '#0b736b', dark: '#4fd1c0' }, { id: 'cam', name: 'Cam', light: '#b4480c', dark: '#ffa366' }, { id: 'hong', name: 'Hồng', light: '#bf2459', dark: '#ff8fb4' }];
  const SCENES = [{ id: 'mesh', name: 'Lưới' }, { id: 'blue', name: 'Nét vẽ' }, { id: 'chalk', name: 'Phấn' }, { id: 'tet', name: 'Hoa rơi' }, { id: 'snow', name: 'Tuyết' }, { id: 'none', name: 'Không' }];
  const hex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : null; };
  const lum = h => { const c = hex(h); if (!c) return 0; const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); if (!x || !y) return a; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const custom = () => { try { const c = JSON.parse(get(CUSTOM_KEY) || 'null'); if (c && hex(c.bg) && hex(c.ac)) return { bg: c.bg, ac: c.ac, sc: SCENES.some(x => x.id === c.sc) ? c.sc : 'mesh' }; } catch (_) {} return null; };
  const baseOf = l => l === 'custom' ? (lum((custom() || {}).bg) > 0.4 ? 'light' : 'dark') : BASE[l];
  function paintCustom() {
    const c = custom(), st = root.style;
    const keys = ['--st-page', '--st-card', '--st-fg', '--st-pri', '--st-pri-fg', '--st-pri-h', '--st-sec', '--st-muted', '--st-mfg', '--st-ink2', '--st-border', '--st-input', '--st-side', '--st-side-fg', '--st-side-m', '--st-on', '--st-on-fg', '--st-glow', '--st-mesh', '--st-mesh-hot'];
    if (root.dataset.stLook !== 'custom' || !c) { keys.forEach(k => st.removeProperty(k)); return; }
    const light = lum(c.bg) > 0.4, fg = light ? '#14161b' : '#f4f6fa', onFg = lum(c.ac) > 0.45 ? '#111318' : '#ffffff';
    const v = { '--st-page': c.bg, '--st-card': light ? mix(c.bg, '#ffffff', 0.7) : mix(c.bg, '#ffffff', 0.07), '--st-fg': fg, '--st-pri': c.ac, '--st-pri-fg': onFg, '--st-pri-h': mix(c.ac, light ? '#000000' : '#ffffff', 0.15),
      '--st-sec': mix(c.bg, c.ac, 0.16), '--st-muted': mix(c.bg, fg, 0.06), '--st-mfg': mix(fg, c.bg, 0.4), '--st-ink2': mix(fg, c.bg, 0.18), '--st-border': mix(c.bg, fg, 0.16), '--st-input': mix(c.bg, fg, 0.32),
      '--st-side': light ? mix(c.ac, '#000000', 0.55) : mix(c.bg, '#000000', 0.35), '--st-side-fg': '#f2f4f8', '--st-side-m': '#b9bfcc', '--st-on': c.ac, '--st-on-fg': onFg,
      '--st-glow': c.ac, '--st-mesh': mix(c.bg, c.ac, 0.35), '--st-mesh-hot': c.ac };
    for (const k in v) st.setProperty(k, v[k]);
  }
  const accent = () => { const a = get(ACCENT_KEY); return ACCENTS.some(x => x.id === a) ? a : 'lam'; };
  function paintAccent() { const a = accent(); if (a === 'lam') delete root.dataset.stAccent; else root.dataset.stAccent = a; }
  /* Âm thanh nhỏ bằng Web Audio, mặc định tắt: tiếng gõ khi bấm nút, tiếng giấy khi sang trang */
  let actx = null;
  const soundOn = () => get(SOUND_KEY) === '1';
  const audio = () => { if (!soundOn() || typeof AudioContext === 'undefined') return null; actx = actx || new AudioContext(); if (actx.state === 'suspended') actx.resume().catch(() => {}); return actx; };
  function tick() { const c = audio(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.035); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.06); }
  function flip(after = 0) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + after, b = c.createBuffer(1, Math.ceil(c.sampleRate * 0.4), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(4600, t + 0.2); f.frequency.exponentialRampToValueAtTime(1500, t + 0.38);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.09); g.gain.exponentialRampToValueAtTime(0.02, t + 0.2); g.gain.exponentialRampToValueAtTime(0.05, t + 0.27); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.39);
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  addEventListener('click', e => { if (soundOn() && e.isTrusted && e.target instanceof Element && e.target.closest('button,a,[role="option"],[role="switch"]')) tick(); }, true);
  const low = () => root.dataset.stFx === 'low';
  const calm = () => low() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look = () => root.dataset.stLook || (root.dataset.theme === 'dark' ? 'dark' : 'light');

  /* ---------- Giao diện theo mùa: gần Noel dùng Tuyết, gần Tết dùng Tết ---------- */
  function seasonal(now) {
    const m = now.getMonth() + 1, d = now.getDate();
    if (m === 12 && d >= 15 && d <= 26) return 'snow';
    try { // Tết theo âm lịch: từ 20 tháng Chạp đến mùng 7 tháng Giêng
      const p = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(now);
      const am = t => parseInt((p.find(k => k.type === t) || {}).value || '', 10);
      if ((am('month') === 12 && am('day') >= 20) || (am('month') === 1 && am('day') <= 7)) return 'tet';
    } catch (_) {}
    return null;
  }
  /** Tự đổi: gần Noel dùng Tuyết, gần Tết dùng Tết, còn lại từ 19 giờ đến 6 giờ dùng Tối, ban ngày dùng Sáng */
  const autoLook = now => seasonal(now) || (now.getHours() >= 19 || now.getHours() < 6 ? 'dark' : 'light');
  const isAuto = () => get(AUTO_KEY) !== '0';

  function setTheme(mode) {
    if (root.dataset.theme === mode) return;
    if (window.StudyTTheme) StudyTTheme.set(mode);
    else { root.dataset.theme = mode; put('qm_theme_preference', mode); }
  }
  /** Áp một giao diện. Sáng/Tối giữ nguyên cách StudyT lưu; giao diện đặc biệt nằm trên nền sáng hoặc tối của nó. */
  let applying = false; // đang tự đổi nền sáng/tối, không phải người dùng chọn ở ô Giao diện
  function apply(l) { applying = true; try { applyLook(l); } finally { applying = false; } }
  function applyLook(l) {
    const prev = root.dataset.stLook;
    if (special(l)) {
      if (!prev) put(BASE_KEY, root.dataset.theme === 'dark' ? 'dark' : 'light');
      root.dataset.stLook = l;
      setTheme(baseOf(l));
    } else {
      delete root.dataset.stLook;
      setTheme(l === 'dark' ? 'dark' : 'light');
    }
    if (l === 'chalk' || (l === 'custom' && (custom() || {}).sc === 'chalk')) loadChalkFont();
    paintCustom();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', l === 'custom' ? (custom() || {}).bg : BAR[l] || BAR.light);
    paintTools(); decorate(); restart();
    dispatchEvent(new CustomEvent('studyt:look', { detail: l }));
  }
  function choose(l, from) {
    put(AUTO_KEY, '0');
    put(LOOK_KEY, special(l) ? l : null);
    reveal(from, () => apply(l));
  }
  const baseLook = () => get(BASE_KEY) === 'dark' ? 'dark' : 'light';

  let fontDone = false;
  function loadChalkFont() {
    if (fontDone) return; fontDone = true;
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap';
    document.head.append(l);
  }

  /* ---------- Màu loang tròn từ nút vừa bấm ---------- */
  let point = null, soft = false, wash = null, reveals = 0;
  addEventListener('pointerdown', e => { point = [e.clientX, e.clientY, Date.now()]; }, { capture: true, passive: true });
  try { CSS.registerProperty({ name: '--st-vr', syntax: '<length>', inherits: true, initialValue: '0px' }); soft = CSS.supports('mask-image', 'radial-gradient(#000,transparent)'); } catch (_) {}
  if (soft) root.classList.add('st-soft-vt');
  /** Chỗ màu bắt đầu loang: nút vừa bấm, không có thì chỗ vừa chạm, không có nữa thì nút chọn giao diện hoặc giữa trang */
  function origin(from) {
    const mid = el => { const b = el && el.getBoundingClientRect(); return b && b.width ? [b.left + b.width / 2, b.top + b.height / 2] : null; };
    if (from) { const m = mid(from); if (m) return m; }
    if (point && Date.now() - point[2] < 1500) return [point[0], point[1]];
    return [...document.querySelectorAll('#stpro-head .st-lookbtn,#stux-topbar .st-lookbtn')].map(mid).find(Boolean) || [innerWidth / 2, innerHeight / 3];
  }
  function reveal(from, change) {
    if (!document.startViewTransition || calm() || document.hidden) { change(); return; }
    const [x, y] = origin(from);
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.dataset.stVt = '';
    let v; const turn = ++reveals; wash?.cancel(); wash = null; // bấm liên tiếp thì lượt sau thay lượt trước
    try {
      // Tắt chuyển màu trong lúc đổi, nếu không nút bấm giữ màu cũ một lúc
      v = document.startViewTransition(() => { const still = document.createElement('style'); still.textContent = '*,*::before,*::after{transition:none!important}'; document.head.append(still); change(); void document.body.offsetHeight; return new Promise(done => setTimeout(() => { still.remove(); done(); })); });
    } catch (_) { delete root.dataset.stVt; change(); return; }
    v.ready.then(() => {
      if (turn !== reveals) return;
      const to = { duration: 900, easing: 'cubic-bezier(.35,.05,.25,1)', pseudoElement: '::view-transition-new(root)', fill: 'both' };
      if (soft) { root.style.setProperty('--st-vx', x + 'px'); root.style.setProperty('--st-vy', y + 'px'); wash = root.animate({ '--st-vr': ['0px', Math.ceil(r + 140) + 'px'] }, to); }
      else wash = root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, to);
    }).catch(() => {});
    v.finished.finally(() => { if (turn !== reveals) return; wash?.cancel(); wash = null; delete root.dataset.stVt; root.style.removeProperty('--st-vx'); root.style.removeProperty('--st-vy'); });
  }

  /* ---------- Bắt cú bấm có sẵn: nút sáng/tối và chuyển trang ---------- */
  const THEME_BTN = '[data-stux-action="theme"],.st-themebtn';
  const NAV_BTN = 'nav#homeTabs button[data-p],nav#homeTabs .nv-subs button,nav#homeTabs .study-other-items button,#stpro-tabs button[data-tab]';
  let replay = false;
  document.addEventListener('click', e => {
    if (replay || !(e.target instanceof Element)) return;
    const tb = e.target.closest(THEME_BTN);
    if (tb && !tb.closest('.st-fxtools')) {
      e.preventDefault(); e.stopImmediatePropagation();
      const now = look();
      const next = special(now) ? baseLook() : now === 'dark' ? 'light' : 'dark'; // đang ở giao diện đặc biệt thì về giao diện dùng trước đó
      choose(next, tb);
      return;
    }
    const nb = e.target.closest(NAV_BTN);
    if (nb && document.startViewTransition && !calm() && !nb.disabled) {
      e.preventDefault(); e.stopImmediatePropagation();
      pageTransition(nb);
    }
  }, true);

  const current = () => document.querySelector('#stpro-shell .stpro-pane.active') && document.getElementById('stpro-shell')?.offsetParent !== null
    ? document.querySelector('#stpro-shell .stpro-pane.active') : document.querySelector('#landingView .home-pane.on');
  function pageTransition(btn) {
    const old = btn.closest('#stpro-tabs') ? document.querySelector('#stpro-shell .stpro-pane.active') : document.querySelector('#landingView .home-pane.on');
    const press = () => { replay = true; try { btn.click(); } finally { replay = false; } };
    root.dataset.stNav = '';
    flip();
    if (old) old.style.viewTransitionName = 'st-page';
    const chalk = look() === 'chalk';
    let v;
    try {
      v = document.startViewTransition(() => {
        if (old) old.style.viewTransitionName = '';
        press();
        const now = btn.closest('#stpro-tabs') ? document.querySelector('#stpro-shell .stpro-pane.active') : current();
        if (now) now.style.viewTransitionName = 'st-page';
        if (chalk) wipe();
      });
    } catch (_) { delete root.dataset.stNav; if (old) old.style.viewTransitionName = ''; press(); return; }
    v.finished.finally(() => {
      delete root.dataset.stNav;
      document.querySelectorAll('.home-pane,.stpro-pane').forEach(p => { if (p.style.viewTransitionName) p.style.viewTransitionName = ''; });
    });
  }
  /** Bảng phấn: khăn lau quét ngang khi sang trang khác */
  function wipe() {
    document.querySelector('.st-khan')?.remove();
    const k = document.createElement('div'); k.className = 'st-khan'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = '<i></i>';
    document.body.append(k);
    setTimeout(() => k.remove(), 1200);
  }

  /* ---------- Nút trên thanh trên: Tuyết, giảm hiệu ứng, chọn giao diện ---------- */
  const IC = {
    snow: '<path d="M2 12h20M12 2v20m8-17-4 4-4-4M4 5l4 4 4-4M20 19l-4-4-4 4M4 19l4-4 4 4M5 8l-3 4 3 4M19 8l3 4-3 4"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    zapoff: '<path d="M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"/><path d="M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"/><path d="M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"/><path d="m2 2 20 20"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  const tools = new Set();
  function paintTools() {
    const l = look(), lo = low();
    tools.forEach(w => {
      if (!w.isConnected) { tools.delete(w); return; }
      const s = w.querySelector('.st-snowbtn'), z = w.querySelector('.st-zapbtn');
      const sl = l === 'snow' ? 'Tắt giao diện Tuyết' : 'Bật giao diện Tuyết';
      s.title = sl; s.setAttribute('aria-label', sl); s.setAttribute('aria-pressed', String(l === 'snow'));
      const zl = lo ? 'Bật lại đủ hiệu ứng' : 'Giảm hiệu ứng cho máy yếu';
      z.title = zl; z.setAttribute('aria-label', zl); z.setAttribute('aria-pressed', String(lo)); z.innerHTML = svg(lo ? 'zapoff' : 'zap');
    });
    const pop = document.querySelector('.st-lookpop');
    if (pop) fillPop(pop);
  }
  function makeTools(cls) {
    const w = document.createElement('span'); w.className = 'st-fxtools';
    const mk = (k, c) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'v92-ic ' + c + ' ' + (cls || ''); b.innerHTML = svg(k); return b; };
    const s = mk('snow', 'st-snowbtn'), z = mk('zap', 'st-zapbtn'), p = mk('palette', 'st-lookbtn');
    p.title = 'Chọn giao diện'; p.setAttribute('aria-label', 'Chọn giao diện'); p.setAttribute('aria-haspopup', 'dialog');
    s.addEventListener('click', e => { e.stopPropagation(); choose(look() === 'snow' ? baseLook() : 'snow', s); });
    z.addEventListener('click', e => { e.stopPropagation(); setLow(!low()); });
    p.addEventListener('click', e => { e.stopPropagation(); togglePop(p); });
    w.append(s, z, p); tools.add(w); return w;
  }
  function attachTools() {
    const t = document.querySelector('#stux-topbar [data-stux-action="theme"]');
    if (t && !t.parentElement.querySelector('.st-fxtools')) { t.after(makeTools(t.className)); paintTools(); }
    const p = document.querySelector('#stpro-head .st-themebtn');
    if (p && !p.parentElement.querySelector('.st-fxtools')) { p.after(makeTools('st-themebtn st-themebtn-pro')); paintTools(); }
  }
  function setLow(on) {
    put(FX_KEY, on ? 'low' : 'full');
    if (on) root.dataset.stFx = 'low'; else delete root.dataset.stFx;
    paintTools(); restart();
  }

  /* ---------- Bảng chọn giao diện ---------- */
  const seg = (k, name, note, v, opts) => `<div class="st-seg" role="radiogroup" aria-label="${name}"><b>${name}</b><small>${note}</small><span>${opts.map(([id, t]) => `<button type="button" role="radio" data-seg="${k}" data-v="${id}" aria-checked="${v === id}">${t}</button>`).join('')}</span></div>`;
  function fillPop(pop) {
    const l = look(), auto = isAuto();
    pop.innerHTML = '<p class="st-pop-h">Giao diện</p><div class="st-pop-grid" role="group" aria-label="Giao diện">' +
      LOOKS.map(o => `<button type="button" data-look="${o.id}" aria-pressed="${l === o.id}"><em class="st-sw" style="--a:${o.c[0]};--b:${o.c[1]};--c:${o.c[2]}"></em>${o.name}</button>`).join('') +
      (custom() ? `<button type="button" data-look="custom" aria-pressed="${l === 'custom'}"><em class="st-sw" style="--a:${custom().bg};--b:${mix(custom().bg, '#000000', 0.3)};--c:${custom().ac}"></em>Của tôi</button>` : '') +
      '</div><p class="st-pop-h st-pop-h2">Màu nhấn</p>' +
      (l === 'light' || l === 'dark' ? '<div class="st-pop-ac" role="group" aria-label="Màu nhấn">' + ACCENTS.map(a => `<button type="button" data-ac="${a.id}" title="${a.name}" aria-label="${a.name}" aria-pressed="${accent() === a.id}" style="--c:${a[l]}"></button>`).join('') + '</div>' : '<p class="st-pop-note">Chọn được khi dùng giao diện Sáng hoặc Tối.</p>') +
      (window.StudyTGlass ? '<div class="st-pop-sw st-pop-lg">' + seg('glass', 'Kính lỏng', 'Trong: thấy rõ nền phía sau. Mờ: chữ dễ đọc hơn. Tắt: khối phẳng như trước.', StudyTGlass.mode(), [['clear', 'Trong'], ['tint', 'Mờ'], ['off', 'Tắt']]) + '</div>' : '') +
      '<details class="st-pop-mk"' + (pop.dataset.mk ? ' open' : '') + '><summary>Tự ghép giao diện</summary>' + mkForm() + '</details>' +
      '<div class="st-pop-sw">' +
      `<button type="button" role="switch" data-sw="auto" aria-checked="${auto}"><em class="st-swt"><b>Tự đổi theo giờ và mùa</b><small>Tối đến dùng Tối, gần Noel dùng Tuyết, gần Tết dùng Tết.</small></em><em class="st-tog"></em></button>` +
      `<button type="button" role="switch" data-sw="sound" aria-checked="${soundOn()}"><em class="st-swt"><b>Âm thanh nhỏ</b><small>Tiếng lật trang và tiếng bấm nút.</small></em><em class="st-tog"></em></button>` +
      `<button type="button" role="switch" data-sw="low" aria-checked="${low()}"><em class="st-swt"><b>Giảm hiệu ứng</b><small>Nền đứng yên, tắt làm mờ và chuyển động lặp. Hợp với máy yếu.</small></em><em class="st-tog"></em></button>` +
      seg('gfx', 'Đồ họa 3D', 'Dùng cho nông trại, nhóm học, tiếng Anh và các phòng 3D.', window.EVPerf ? EVPerf.mode() : 'auto', [['auto', 'Tự động'], ['low', 'Nhẹ'], ['high', 'Đẹp']]) +
      seg('net', 'Tiết kiệm dữ liệu', 'Thay cảnh 3D tự chạy bằng ảnh tĩnh. Tự động: chỉ bật khi dùng 4G hoặc mạng chậm.', window.StudyTNet ? StudyTNet.mode() : 'auto', [['auto', 'Tự động'], ['on', 'Bật'], ['off', 'Tắt']]) +
      '</div>';
  }
  function mkForm() {
    const c = custom() || { bg: root.dataset.theme === 'dark' ? '#0b0f1a' : '#f4f7fb', ac: '#2563eb', sc: 'mesh' };
    return `<div class="st-mk"><label>Màu nền<input type="color" data-mk="bg" value="${c.bg}"></label><label>Màu nhấn<input type="color" data-mk="ac" value="${c.ac}"></label>` +
      `<label class="st-mk-wide">Nền động<select data-mk="sc">${SCENES.map(x => `<option value="${x.id}"${x.id === c.sc ? ' selected' : ''}>${x.name}</option>`).join('')}</select></label>` +
      `<button type="button" class="st-mk-save" data-mk-do="save">Lưu và dùng</button><button type="button" class="st-mk-link" data-mk-do="link"${custom() ? '' : ' disabled'}>Chép liên kết gửi bạn</button><small class="st-mk-msg" aria-live="polite"></small></div>`;
  }
  const shareLink = () => { const c = custom(); if (!c) return ''; const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('giao-dien', [c.bg, c.ac, c.sc].join('.').replace(/#/g, '')); return u.href; };
  function readLink() {
    try {
      const u = new URL(location.href), v = u.searchParams.get('giao-dien'); if (!v) return false;
      const [bg, ac, sc] = v.split('.'); if (!hex(bg) || !hex(ac)) return false;
      put(CUSTOM_KEY, JSON.stringify({ bg: '#' + bg, ac: '#' + ac, sc })); put(LOOK_KEY, 'custom'); put(AUTO_KEY, '0');
      u.searchParams.delete('giao-dien'); history.replaceState(history.state, '', u.pathname + u.search + u.hash);
      return true;
    } catch (_) { return false; }
  }
  function togglePop(btn) {
    const old = document.querySelector('.st-lookpop');
    if (old) { old.remove(); return; }
    const pop = document.createElement('div'); pop.className = 'st-lookpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Chọn giao diện');
    fillPop(pop); document.body.append(pop);
    const b = btn.getBoundingClientRect(), w = Math.min(innerWidth * 0.94, 304);
    pop.style.top = Math.round(b.bottom + 10) + 'px';
    pop.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, b.right - w))) + 'px';
    pop.style.width = w + 'px';
    pop.addEventListener('toggle', e => { if (e.target.matches('.st-pop-mk')) { if (e.target.open) pop.dataset.mk = '1'; else delete pop.dataset.mk; } }, true);
    pop.addEventListener('click', e => {
      e.stopPropagation();
      const lb = e.target.closest('[data-look]');
      if (lb) { if (lb.dataset.look !== look() || isAuto()) choose(lb.dataset.look, lb); return; }
      const ab = e.target.closest('[data-ac]');
      if (ab) { put(ACCENT_KEY, ab.dataset.ac); reveal(ab, () => { paintAccent(); restart(); paintTools(); }); return; }
      const mk = e.target.closest('[data-mk-do]');
      if (mk) {
        const val = k => pop.querySelector(`[data-mk="${k}"]`).value, msg = pop.querySelector('.st-mk-msg');
        if (mk.dataset.mkDo === 'save') { put(CUSTOM_KEY, JSON.stringify({ bg: val('bg'), ac: val('ac'), sc: val('sc') })); pop.dataset.mk = '1'; choose('custom', mk); return; }
        const link = shareLink();
        (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => { msg.textContent = 'Đã chép liên kết.'; }, () => { msg.textContent = link; });
        return;
      }
      const sg = e.target.closest('[data-seg]');
      if (sg) {
        if (sg.dataset.seg === 'glass') { reveal(sg, () => { StudyTGlass.set(sg.dataset.v); paintTools(); }); return; }
        if (sg.dataset.seg === 'gfx') { if (window.EVPerf) EVPerf.set(sg.dataset.v); try { sessionStorage.removeItem('st_real_lv'); } catch (_) {} } else if (window.StudyTNet) StudyTNet.set(sg.dataset.v);
        sg.parentElement.querySelectorAll('[data-seg]').forEach(b => b.setAttribute('aria-checked', String(b === sg)));
        const box = sg.closest('.st-seg'); if (!box.querySelector('.st-seg-re')) { const r = document.createElement('button'); r.type = 'button'; r.className = 'st-seg-re'; r.textContent = 'Tải lại trang để áp dụng'; r.onclick = () => location.reload(); box.append(r); }
        return;
      }
      const sw = e.target.closest('[data-sw]');
      if (!sw) return;
      if (sw.dataset.sw === 'low') { setLow(!low()); return; }
      if (sw.dataset.sw === 'sound') { put(SOUND_KEY, soundOn() ? '0' : '1'); if (soundOn()) flip(); paintTools(); return; }
      const on = !isAuto(); put(AUTO_KEY, on ? '1' : '0');
      if (on) { const s = autoLook(new Date()); if (s !== look()) reveal(sw, () => apply(s)); else paintTools(); }
      else { put(LOOK_KEY, special(look()) ? look() : null); paintTools(); }
    });
    setTimeout(() => {
      const close = e => { if (!pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)) { pop.remove(); off(); } };
      const esc = e => { if (e.key === 'Escape') { pop.remove(); off(); btn.focus(); } };
      const off = () => { document.removeEventListener('pointerdown', close, true); document.removeEventListener('keydown', esc); };
      document.addEventListener('pointerdown', close, true); document.addEventListener('keydown', esc);
    });
  }

  /* ---------- Trang trí theo giao diện ---------- */
  const CARDS = '.stux-glass-card,.stst-card,.stux-progress-card,.stux-stat-card,.stux-hero,.stpro-card,.stn-hero,.panel,.subj,.mode-card,.dsh-card';
  const SNOWY = CARDS + ',.academic-card,.stux-feature-card,.gw-kpi,#stux-topbar';
  const KEYS = 'button.primary,.stpro-btn.primary,.v92-add,.stux-progress-link';
  const SNOWMAN = '<svg class="st-festive" viewBox="0 0 216 130" aria-hidden="true"><path d="M0 112Q50 96 108 108T216 104V130H0Z" fill="#fffaf0"/><g class="st-sway"><circle cx="70" cy="90" r="24" fill="#fffaf0"/><circle cx="70" cy="56" r="17" fill="#fffaf0"/><path d="M54 40H86V44H54ZM60 22H80V40H60Z" fill="#10301f"/><path d="M60 34H80V38H60Z" fill="#f2cc6b"/><circle cx="64" cy="53" r="1.9" fill="#10301f"/><circle cx="76" cy="53" r="1.9" fill="#10301f"/><path d="M70 57L83 60 70 62Z" fill="#f47230"/><path d="M54 68Q70 77 86 68V74Q70 83 54 74Z" fill="#c8102e"/><path d="M79 74L87 92 80 94 74 77Z" fill="#c8102e"/><circle cx="70" cy="90" r="2.1" fill="#10301f"/><circle cx="70" cy="100" r="2.1" fill="#10301f"/><path d="M48 82L30 68M36 73L30 76M92 82L108 66M103 71L110 73" stroke="#5b3a21" stroke-width="2.6" stroke-linecap="round" fill="none"/></g><g><path d="M126 84H160V112H126Z" fill="#1c6a41"/><path d="M123 78H163V87H123Z" fill="#237f4f"/><path d="M139 78H147V112H139Z" fill="#f2cc6b"/><path d="M143 78Q130 64 131 74T143 78Q156 64 155 74T143 78Z" fill="none" stroke="#f2cc6b" stroke-width="3"/></g><g><path d="M168 93H194V113H168Z" fill="#c8102e"/><path d="M166 88H196V95H166Z" fill="#df2a43"/><path d="M178 88H184V113H178Z" fill="#fffaf0"/><path d="M181 88Q171 78 172 85T181 88Q191 78 190 85T181 88Z" fill="none" stroke="#fffaf0" stroke-width="2.6"/></g></svg>';
  const bloom = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * 0.62}" rx="${r * 0.46}" ry="${r * 0.6}" transform="rotate(${a})" fill="#ffd23f"/>`).join('')}<circle r="${r * 0.26}" fill="#b8590a"/></g>`;
  const TET = '<svg class="st-festive" viewBox="0 0 216 140" aria-hidden="true"><path d="M0 122Q54 110 108 120T216 116V140H0Z" fill="#f5c84c"/><g class="st-sway"><path d="M46 98Q44 74 54 58T50 20M53 62Q70 52 78 32M50 76Q32 64 24 44M54 44Q64 34 66 16" fill="none" stroke="#6b3a26" stroke-width="3" stroke-linecap="round"/>' +
    [[50, 18, 9], [66, 16, 8], [78, 30, 10], [24, 42, 10], [36, 58, 8], [66, 50, 9], [54, 38, 8], [40, 28, 7], [80, 46, 7], [30, 70, 7]].map(([x, y, r]) => bloom(x, y, r)).join('') +
    '</g><path d="M28 96H72L66 122H34Z" fill="#c9d8ea"/><path d="M25 91H75V98H25Z" fill="#e6eefa"/><path d="M32 106Q41 112 50 106T68 106" fill="none" stroke="#2f62ad" stroke-width="2"/><g><path d="M94 82H142V122H94Z" fill="#2c7a3a"/><path d="M94 82L142 122M142 82L94 122" stroke="#246530" stroke-width="1.2"/><path d="M107 82V122M129 82V122M94 93H142M94 111H142" stroke="#f3e3b0" stroke-width="2.6"/></g><g transform="rotate(8 180 100)"><path d="M162 76H196V122H162Z" fill="#df2a35" stroke="#f5c84c" stroke-width="2"/><path d="M162 76L179 92 196 76" fill="none" stroke="#f5c84c" stroke-width="2"/><circle cx="179" cy="104" r="8" fill="#f5c84c"/><path d="M176 101H182V107H176Z" fill="#df2a35"/></g></svg>';
  function decorate() {
    const l = look();
    document.querySelectorAll('.st-cap').forEach(e => { if (l !== 'snow') e.remove(); });
    document.querySelectorAll('.st-garland').forEach(e => { if (e.dataset.look !== l) e.remove(); });
    document.querySelectorAll('.st-festive').forEach(e => { if (e.dataset.look !== l) e.remove(); });
    if (l === 'snow') {
      document.querySelectorAll(SNOWY).forEach(el => { if (!el.querySelector(':scope > .st-cap') && el.offsetWidth > 60) { const i = document.createElement('i'); i.className = 'st-cap'; i.setAttribute('aria-hidden', 'true'); el.prepend(i); } });
      document.querySelectorAll(KEYS).forEach(el => { if (!el.querySelector(':scope > .st-cap') && el.offsetWidth > 24) { const i = document.createElement('i'); i.className = 'st-cap st-cap-key'; i.setAttribute('aria-hidden', 'true'); el.prepend(i); } });
    }
    if (l === 'snow' || l === 'tet' || l === 'chalk')
      for (const bar of document.querySelectorAll('#stux-topbar,#stpro-head')) if (!bar.querySelector(':scope > .st-garland')) { const g = document.createElement('i'); g.className = 'st-garland st-garland-' + l; g.dataset.look = l; g.setAttribute('aria-hidden', 'true'); bar.append(g); }
    const foot = document.querySelector('nav#homeTabs .stux-sidefoot');
    if (foot && (l === 'snow' || l === 'tet') && !document.querySelector('nav#homeTabs .st-festive')) {
      foot.insertAdjacentHTML('beforebegin', l === 'snow' ? SNOWMAN : TET);
      foot.previousElementSibling.dataset.look = l;
    }
  }

  /* ---------- Cảnh nền ---------- */
  let back, front, stop = () => {}, falls = [];
  /** Tuyết vụn văng ra từ một chỗ (cục tuyết vỡ, tuyết trên nút rơi) */
  const crumbs = (x, y, n, power = 1) => { if (calm()) return; for (let i = 0; i < n && falls.length < 220; i++) { const a = Math.random() * 6.28, v = (30 + Math.random() * 130) * power; falls.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, r: 1 + Math.random() * 3.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0 }); } };
  function canvases() {
    if (!back) { back = document.createElement('canvas'); back.className = 'st-fx-back'; back.setAttribute('aria-hidden', 'true'); document.body.prepend(back); }
    if (!front) { front = document.createElement('canvas'); front.className = 'st-fx-front'; front.setAttribute('aria-hidden', 'true'); document.body.append(front); }
  }
  function restart() { stop(); if (!window.StudyTScenes) return; canvases(); const l = look(); stop = startScene(l === 'custom' ? (custom() || {}).sc || 'mesh' : l); }

  function startScene(kind) {
    const S = window.StudyTScenes;
    const mouse = { x: -1, y: -1, falls: [] }; falls = mouse.falls = [];
    Object.defineProperty(mouse, 'falls', { get: () => falls, set: v => { falls = v; } });
    let W = 0, H = 0, draw = () => {}, raf = 0, last = 0;
    const layered = (kind === 'snow' || kind === 'tet') && !calm();
    if (kind === 'none') { front.style.display = 'none'; for (const c of [back, front]) c.getContext('2d').clearRect(0, 0, c.width, c.height); return () => {}; }
    front.style.display = layered ? '' : 'none';
    const fit = () => {
      W = innerWidth; H = innerHeight;
      const k = Math.min(devicePixelRatio || 1, 1.5);
      for (const c of [back, front]) { c.width = Math.round(W * k); c.height = Math.round(H * k); c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); }
      const b = back.getContext('2d'), f = layered ? front.getContext('2d') : null;
      if (!layered) front.getContext('2d').clearRect(0, 0, W, H);
      draw = kind === 'snow' ? S.snow(b, f || front.getContext('2d'), W, H, mouse) : kind === 'tet' ? S.tet(b, f, W, H, mouse)
        : kind === 'blue' ? S.blueprint(b, W, H, mouse) : kind === 'chalk' ? S.chalkboard(b, W, H, mouse) : S.mesh(b, W, H, mouse);
      draw(0, true);
      if (kind === 'snow' && !layered) front.getContext('2d').clearRect(0, 0, W, H);
    };
    // Khoảng 30 hình mỗi giây là đủ mượt mà máy yếu vẫn chạy nhẹ
    const loop = t => { raf = requestAnimationFrame(loop); if (t - last < 31 || (!layered && root.classList.contains('stn-under')) || (window.StudyTReal && StudyTReal.idle())) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; draw(dt, false); };
    const play = () => { cancelAnimationFrame(raf); if (!calm() && !document.hidden) raf = requestAnimationFrame(loop); };
    const move = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const shed = e => { // rê chuột vào nút đang đọng tuyết thì tuyết trên nút rơi xuống
      const el = e.target instanceof Element && e.pointerType === 'mouse' ? e.target.closest(KEYS) : null;
      if (!el || calm() || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) || mouse.falls.length > 120) return;
      const b = el.getBoundingClientRect();
      for (let i = 0; i < Math.min(26, 6 + b.width / 9); i++) mouse.falls.push({ x: b.left + Math.random() * b.width, y: b.top + Math.random() * 4, r: 1 + Math.random() * 2.4, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 50, t: 0 });
    };
    const leave = () => { mouse.x = mouse.y = -1; };
    let fitT = 0; const refit = () => { clearTimeout(fitT); fitT = setTimeout(fit, 60); };
    fit(); play();
    const themeWatch = new MutationObserver(refit); // màu lưới đổi theo sáng/tối
    themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    addEventListener('resize', refit);
    addEventListener('pointermove', move, { passive: true });
    if (kind === 'snow') addEventListener('pointerover', shed, { passive: true });
    root.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', play);
    return () => {
      cancelAnimationFrame(raf); themeWatch.disconnect(); clearTimeout(fitT);
      removeEventListener('resize', refit); removeEventListener('pointermove', move); removeEventListener('pointerover', shed);
      root.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', play);
    };
  }

  /* ---------- Viền thẻ sáng theo con trỏ ---------- */
  function startGlow() {
    let raf = 0, x = -9999, y = -9999;
    const paint = () => {
      raf = 0;
      for (const el of document.querySelectorAll(CARDS)) {
        const b = el.getBoundingClientRect();
        const near = x > b.left - 120 && x < b.right + 120 && y > b.top - 120 && y < b.bottom + 120;
        if (near) { el.style.setProperty('--gx', `${x - b.left}px`); el.style.setProperty('--gy', `${y - b.top}px`); }
        if (near || el.style.getPropertyValue('--ga') === '1') el.style.setProperty('--ga', near ? '1' : '0');
        if (near && !el.querySelector(':scope > .st-glow')) { const i = document.createElement('i'); i.className = 'st-glow'; i.setAttribute('aria-hidden', 'true'); el.append(i); }
      }
    };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm()) return; x = e.clientX; y = e.clientY; raf ||= requestAnimationFrame(paint); }, { passive: true });
    root.addEventListener('pointerleave', () => { x = y = -9999; raf ||= requestAnimationFrame(paint); });
  }

  /* ---------- Khởi động ---------- */
  function startLook() {
    const saved = get(LOOK_KEY);
    if (readLink()) return 'custom';
    if (isAuto()) return autoLook(new Date());
    if (saved === 'custom' && custom()) return 'custom';
    if (saved && special(saved)) return saved;
    if (get('st_snow') === '1') return 'snow'; // bản v94 lưu Tuyết ở khóa này
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }
  function init() {
    if (get(FX_KEY) === 'low') root.dataset.stFx = 'low';
    paintAccent();
    const l = startLook();
    const turn = special(l) || l !== look(); if (turn) apply(l); else { delete root.dataset.stLook; }
    attachTools(); decorate(); if (!turn) restart(); startGlow();
    let pend = 0;
    new MutationObserver(() => { if (!pend) pend = setTimeout(() => { pend = 0; attachTools(); decorate(); }, 120); }).observe(document.body, { childList: true, subtree: true });
    // Tự đổi theo mùa khi người dùng chưa chọn; theo lựa chọn ở thẻ khác
    setInterval(() => { if (!isAuto()) return; const want = autoLook(new Date()); if (want !== look()) reveal(null, () => apply(want)); }, 60000);
    // Đổi sáng/tối ở trang Cài đặt cũng là chọn tay: tắt tự đổi
    document.addEventListener('change', e => { if (applying || !(e.target instanceof Element) || e.target.id !== 'themeSelect') return;
      const sel = e.target; e.stopImmediatePropagation();
      reveal(null, () => {
        applying = true;
        try { put(AUTO_KEY, '0'); put(LOOK_KEY, null); delete root.dataset.stLook; paintCustom(); sel.dispatchEvent(new Event('change', { bubbles: true })); }
        finally { applying = false; }
        paintTools(); decorate(); restart(); dispatchEvent(new CustomEvent('studyt:look', { detail: look() }));
      });
    }, true);
    addEventListener('storage', e => {
      if (e.key === LOOK_KEY) reveal(null, () => apply(e.newValue && special(e.newValue) ? e.newValue : baseLook()));
      if (e.key === FX_KEY) { if (e.newValue === 'low') root.dataset.stFx = 'low'; else delete root.dataset.stFx; paintTools(); restart(); }
    });
    window.StudyTFx = { setLook: (l, from) => choose(l, from), setLow, look, reveal, flip, calm, pageTransition, low, crumbs };
    dispatchEvent(new Event('studyt:fx'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
