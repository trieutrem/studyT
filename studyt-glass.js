/* StudyT v105 — kính lỏng: mức kính, khúc xạ ở mép, thanh trên thu nhỏ khi cuộn. Phần nhìn nằm ở studyt-glass.css.
   Mức kính lưu ở st_glass: clear (trong), tint (mờ), off (tắt, dùng giao diện phẳng cũ). */
(function () {
  'use strict';
  if (window.StudyTGlass) return;
  const root = document.documentElement, KEY = 'st_glass', MODES = ['clear', 'tint', 'off'];
  const get = () => { try { const v = localStorage.getItem(KEY); return MODES.includes(v) ? v : 'clear'; } catch (_) { return 'clear'; } };
  const paint = v => { if (v === 'off') delete root.dataset.stGlass; else root.dataset.stGlass = v; };
  const low = () => root.dataset.stFx === 'low';
  /* Chỉ nhân Chromium vẽ được bộ lọc SVG lên phần nền phía sau; nơi khác giữ kính mờ thường */
  const chromium = !!window.chrome || /\bChrom(e|ium)\//.test(navigator.userAgent);
  const canBend = chromium && !matchMedia('(prefers-reduced-transparency: reduce)').matches;

  /* ---------- Khúc xạ: mép kính bẻ cong hình phía sau ---------- */
  const NS = 'http://www.w3.org/2000/svg', LENS = ['#stux-topbar', '#stpro-head', 'nav#homeTabs', '#stpro-app .stn-side', '.st-duoi'];
  let defs = null, seq = 0;
  const live = new Map();
  /** Bản đồ dịch điểm ảnh: ở giữa đứng yên, càng sát mép càng lấy hình từ phía trong ra, như mép thấu kính lồi */
  function lensMap(w, h, r, bezel) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(w, h), d = im.data; r = Math.min(r, w / 2, h / 2);
    new Uint32Array(d.buffer).fill(0xff808080); const lo = Math.ceil(bezel), hi = Math.floor(w - bezel); // giữa kính đứng yên: tô một lần, chỉ tính vành mép
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x === lo && y > bezel && y < h - bezel && hi > lo) x = hi;
      const p = (y * w + x) * 4;
      const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      let nx, ny, inside;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; inside = r - l; }
      else if (qx > qy) { nx = 1; ny = 0; inside = r - qx; } else { nx = 0; ny = 1; inside = r - qy; }
      if (inside < 0) inside = 0; if (inside >= bezel) continue;
      const t = 1 - inside / bezel, m = 1 - Math.sqrt(1 - t * t); // mặt cong hình tròn: sát mép bẻ mạnh nhất
      d[p] = 128 - Math.sign(px) * nx * m * 127; d[p + 1] = 128 - Math.sign(py) * ny * m * 127;
    }
    g.putImageData(im, 0, 0); return c.toDataURL();
  }
  const mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function grind(el) {
    const s = live.get(el), w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h || w > 4000) return;
    if (s.w === w && s.h === h) return;
    s.w = w; s.h = h;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2), bezel = Math.max(10, Math.min(24, h / 2.4));
    const id = 'lg-lens-' + (++seq), f = mk('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
    f.append(mk('feImage', { href: lensMap(w, h, r, bezel), x: 0, y: 0, width: w, height: h, result: 'm', preserveAspectRatio: 'none' }), mk('feDisplacementMap', { in: 'SourceGraphic', in2: 'm', scale: 64, xChannelSelector: 'R', yChannelSelector: 'G' }));
    defs.append(f); el.style.setProperty('--lg-ref', `url(#${id})`); s.f?.remove(); s.f = f;
  }
  const size = typeof ResizeObserver === 'function' ? new ResizeObserver(list => { for (const e of list) { const s = live.get(e.target); if (!s) continue; clearTimeout(s.t); s.t = setTimeout(() => grind(e.target), 140); } }) : null;
  function lenses() {
    if (!canBend || !size) return;
    const on = !!root.dataset.stGlass && !low();
    if (!defs) { const v = mk('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0' }); defs = mk('defs', {}); v.append(defs); document.body.append(v); }
    for (const [el, s] of live) if (!on || !el.isConnected) { size.unobserve(el); clearTimeout(s.t); el.style.removeProperty('--lg-ref'); s.f?.remove(); live.delete(el); }
    if (on) for (const q of LENS) for (const el of document.querySelectorAll(q)) if (!live.has(el)) { live.set(el, {}); size.observe(el); }
  }

  /* ---------- Thanh trên thu nhỏ khi cuộn xuống, nở lại khi cuộn lên ---------- */
  let lastY = 0;
  function onScroll() {
    const y = scrollY; if (Math.abs(y - lastY) < 6) return;
    if (y > 90 && y > lastY) root.dataset.lgDown = ''; else delete root.dataset.lgDown;
    lastY = y;
  }

  /* ---------- Đo độ mượt: vẽ không kịp thì thử bỏ làm mờ ở thẻ, có nhanh hơn thật mới giữ ---------- */
  const LITE = 'st_glass_lite:' + location.pathname;
  const pace = n => new Promise(done => {
    const gaps = []; let last = 0;
    const step = t => {
      if (document.hidden) last = 0; else { if (last) gaps.push(t - last); last = t; }
      if (gaps.length < n) requestAnimationFrame(step); else done(gaps.sort((a, b) => a - b)[Math.floor(n * 0.6)]);
    };
    requestAnimationFrame(step);
  });
  async function measure() {
    let saved = null; try { saved = sessionStorage.getItem(LITE); } catch (_) {}
    if (root.hasAttribute('data-st-weak')) return; // máy đồ họa yếu đã bật kính nhẹ sẵn (studyt-boost.js)
    if (saved === '1') { root.dataset.lgLite = ''; return; }
    if (saved === '0' || !root.dataset.stGlass || low()) return;
    const full = await pace(110); let keep = false;
    if (full > 30) { // dưới khoảng 33 hình mỗi giây
      root.dataset.lgLite = ''; await pace(20);
      keep = await pace(70) < full * 0.8;
      if (!keep) delete root.dataset.lgLite;
    }
    try { sessionStorage.setItem(LITE, keep ? '1' : '0'); } catch (_) {}
  }

  function set(v) {
    if (!MODES.includes(v)) return;
    try { localStorage.setItem(KEY, v); } catch (_) {}
    paint(v); lenses(); dispatchEvent(new CustomEvent('studyt:glass', { detail: v }));
  }
  function init() {
    paint(get()); lenses(); setTimeout(measure, 4000); // chờ trang tải xong mới đo
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('storage', e => { if (e.key === KEY) { paint(get()); lenses(); } });
    let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; lenses(); }, 200); }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(lenses).observe(root, { attributes: true, attributeFilter: ['data-st-fx'] });
  }
  window.StudyTGlass = { mode: get, set, modes: MODES, bend: canBend };
  paint(get());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
