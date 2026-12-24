/* StudyT v100 — đồ họa Không gian tiếng Anh: Tự động / Nhẹ / Đẹp.
   Tự động: chọn sẵn mức Nhẹ cho máy yếu, đo số khung hình khi đang chạy rồi hạ dần độ nét, bóng đổ nếu bị giật. */
(() => {
  'use strict';
  if (window.EVPerf) return;
  const KEY = 'st_ev_gfx', SLOW = 'st_ev_slow', root = document.documentElement, nav = navigator;
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) {} };
  const mode = () => { const m = get(KEY); return m === 'low' || m === 'high' ? m : 'auto'; };
  const fxLow = () => root.dataset.stFx === 'low';
  const slowSeen = () => { const t = +get(SLOW) || 0; return t && Date.now() - t < 14 * 864e5; }; // máy từng bị giật trong 14 ngày
  const weak = () => matchMedia('(max-width: 800px)').matches || (nav.hardwareConcurrency || 4) <= 4 || (nav.deviceMemory || 8) <= 4 || !!(nav.connection && nav.connection.saveData);
  const low = () => { const m = mode(); return m === 'low' || (m === 'auto' && (fxLow() || slowSeen() || weak())); };
  let fps = 0, live = null, told = false, menu = null, btn = null;
  const paint = () => { root.toggleAttribute('data-ev-lite', low()); if (btn) { btn.title = 'Đồ họa: ' + NAME[mode()]; btn.classList.toggle('on', low()); } if (menu) state(); };
  const NAME = { auto: 'Tự động', low: 'Nhẹ', high: 'Đẹp' };

  /* Gắn vào một WebGLRenderer: giới hạn 30 khung/giây ở mức Nhẹ, hạ độ nét theo tốc độ đo được */
  function tune(r) {
    const draw = r.render.bind(r), L = low(), fixed = mode() === 'high'; let base = 0, step = 0, shown = 0, prev = 0, n = 0, sum = 0, fr = 0, frT = 0, bad = 0;
    const R = [1, .8, .64, .5], me = {}; live = me;
    r.render = (scene, cam) => {
      if (r.getRenderTarget()) { draw(scene, cam); return; } // bước dựng ánh sáng môi trường
      const now = performance.now();
      if (!base) { base = Math.min(r.getPixelRatio(), L ? .9 : 9); if (L) r.setPixelRatio(base); }
      const gap = now - prev; prev = now;
      if (L && now - shown < 30) return; // khung cũ vẫn còn trên màn hình
      shown = now; draw(scene, cam); live = me;
      fr++; if (now - frT > 1000) { if (frT && now - frT < 1600) { fps = Math.round(fr * 1000 / (now - frT)); if (menu) state(); } fr = 0; frT = now; }
      if (fixed || document.hidden || gap > 400) { n = sum = 0; return; }
      if (++n > 12) sum += gap; // bỏ mấy khung đầu còn đang nạp
      if (n < 72) return;
      const avg = sum / (n - 12); n = sum = 0;
      if (avg < (L ? 34 : 25)) { bad = 0; return; }
      if (++bad < 2) return; bad = 0;
      if (step < R.length - 1) {
        step++; r.setPixelRatio(Math.max(.5, base * R[step]));
        if (step === 2) scene.traverse(o => { if (o.isLight && o.castShadow) o.castShadow = false; });
      } else if (!L && mode() === 'auto' && !slowSeen()) { put(SLOW, Date.now()); paint(); if (!told && window.EV && EV.toast) { told = true; EV.toast('Máy đang hơi chậm nên đồ họa chuyển sang mức Nhẹ. Đổi lại ở nút tia sét phía trên.'); } }
    };
  }

  /* Gộp nhiều khối đứng yên thành một lưới (một lệnh vẽ). plain: màu của từng khối ghi thẳng vào đỉnh. inv: tính theo khớp cha */
  function weld(T, reg, list, mat, into, inv, plain) {
    const line = !!list[0].isLine, nrm = new T.Matrix3(), v = new T.Vector3(), mx = new T.Matrix4(); let nv = 0, ni = 0, at = 0, ix = 0;
    list.forEach(o => { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = line ? null : new Float32Array(nv * 3), X = line ? null : new Float32Array(nv * (plain ? 3 : 2)), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    list.forEach(o => {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, c = o.material.color; mx.copy(o.matrixWorld); if (inv) mx.premultiply(inv); const flip = !line && mx.determinant() < 0; nrm.getNormalMatrix(mx);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mx).toArray(P, (at + i) * 3); if (line) continue; if (n) v.fromBufferAttribute(n, i).applyMatrix3(nrm).normalize().toArray(N, (at + i) * 3); if (plain) c.toArray(X, (at + i) * 3); else if (uv) { X[(at + i) * 2] = uv.getX(i); X[(at + i) * 2 + 1] = uv.getY(i); } }
      const len = g.index ? g.index.count : p.count; for (let i = 0; i < len; i++) { const j = flip ? i - i % 3 + 2 - i % 3 : i; I[ix + i] = at + (g.index ? g.index.getX(j) : j); }
      at += p.count; ix += len; o.visible = false;
    });
    const g = reg(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(P, 3)); if (!line) { g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute(plain ? 'color' : 'uv', new T.BufferAttribute(X, plain ? 3 : 2)); } g.setIndex(new T.BufferAttribute(I, 1));
    const mesh = line ? new T.LineSegments(g, mat) : new T.Mesh(g, mat); if (!inv) mesh.matrixAutoUpdate = false; into.add(mesh); return mesh;
  }
  /* Gộp mọi khối trong cảnh dùng chung vật liệu */
  function weldSame(T, reg, scene) {
    scene.updateMatrixWorld(true); const bag = new Map();
    scene.traverseVisible(o => { const m = o.material; if (!m || Array.isArray(m) || m.transparent || o.isInstancedMesh || !(o.isLineSegments && !o.isGridHelper || o.isMesh && !o.children.length) || !o.geometry.attributes.position) return; const k = m.uuid + !!o.isLine; if (!bag.has(k)) bag.set(k, []); bag.get(k).push(o); });
    bag.forEach(l => { if (l.length > 1) weld(T, reg, l, l[0].material, scene, null, false); });
  }

  /* Nút tia sét trên thanh đầu */
  const state = () => { menu.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.g === mode()))); menu.querySelector('output').textContent = 'Đang chạy mức ' + (low() ? 'Nhẹ' : 'Đẹp') + (fps && live ? ' · ' + fps + ' khung/giây' : ''); };
  const shut = () => { if (!menu) return; menu.remove(); menu = null; if (btn) btn.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', out, true); };
  const out = e => { if (!menu.contains(e.target) && !btn.contains(e.target)) shut(); };
  function pick(m) {
    const was = low(); put(KEY, m === 'auto' ? null : m); if (m !== 'low') put(SLOW, null); paint();
    if (was !== low() && window.EV && EV.root) { if (['hub', 'city', 'world'].includes(EV.cur)) { fps = 0; EV.go(EV.cur); } else if (EV.toast) EV.toast('Đã đổi. Cảnh 3D mở sau sẽ dùng mức mới.'); }
  }
  function button() {
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ev-ibtn ev-gfx'; btn.setAttribute('aria-label', 'Mức đồ họa'); btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>';
    btn.onclick = () => {
      if (menu) { shut(); return; }
      menu = document.createElement('div'); menu.className = 'ev-gfxm'; menu.setAttribute('role', 'radiogroup'); menu.setAttribute('aria-label', 'Mức đồ họa');
      menu.innerHTML = '<b>Đồ họa</b>' + [['auto', 'Tự động', 'Tự hạ độ nét khi máy bị giật'], ['low', 'Nhẹ', 'Cho máy yếu, đỡ nóng và đỡ hao pin'], ['high', 'Đẹp', 'Nét, có bóng đổ, cần máy khỏe']].map(([g, t, d]) => '<button type="button" role="radio" data-g="' + g + '"><span>' + t + '</span><small>' + d + '</small></button>').join('') + '<output></output>';
      menu.onclick = e => { const b = e.target.closest('[data-g]'); if (b) pick(b.dataset.g); };
      menu.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); btn.focus(); } };
      const q = btn.getBoundingClientRect(); menu.style.top = q.bottom + 8 + 'px'; menu.style.right = Math.max(8, innerWidth - q.right - 40) + 'px';
      EV.root.append(menu); btn.setAttribute('aria-expanded', 'true'); state(); menu.querySelector('[aria-checked=true]').focus({ preventScroll: true }); addEventListener('pointerdown', out, true);
    };
    shutOnNew(); paint(); return btn;
  }
  const shutOnNew = () => { if (menu) { menu.remove(); menu = null; } };

  /* Rê chuột vào thẻ, nút trong Không gian tiếng Anh thì icon của nó cử động một nhịp */
  const EMO = /^\p{Extended_Pictographic}[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]*$/u, ease = 'cubic-bezier(.3,.7,.3,1)';
  const MOVE = {
    hop: [{ t: '0 0', s: 1 }, { t: '0 6%', s: '1.12 .88', o: .18 }, { t: '0 -26%', s: '.95 1.1', o: .45 }, { t: '0 0', s: '1.08 .93', o: .72 }, { t: '0 0', s: 1 }],
    ring: [0, -16, 13, -9, 6, 0].map(r => ({ r: r + 'deg' })),
    go: [{ t: '0 0' }, { t: '-14% 0', o: .25 }, { t: '20% -4%', o: .6 }, { t: '0 0' }],
    beat: [{ s: 1 }, { s: 1.22, o: .25 }, { s: 1, o: .5 }, { s: 1.14, o: .72 }, { s: 1 }],
    spin: [{ r: '0deg', s: 1 }, { r: '200deg', s: 1.15, o: .55 }, { r: '360deg', s: 1 }]
  };
  const KIND = [[/[\u{1f3a4}\u{1f399}\u{1f50a}\u{1f3a7}\u{1f514}\u{23f0}\u{1f5e3}\u{1f4ac}\u{1f3b5}]/u, 'ring'], [/[\u{1f697}\u{1f695}\u{1f68c}\u{1f680}\u{2708}\u{1f6b2}\u{1f3c3}\u{1f6b6}\u{1f3cd}\u{1f682}]/u, 'go'], [/[\u{2764}\u{1f525}\u{2b50}\u{1f496}\u{2728}\u{1f3af}\u{1f4a1}]/u, 'beat'], [/[\u{1f30d}\u{1f30e}\u{1f30f}\u{1f310}\u{1f30c}\u{2699}\u{1f504}\u{1f3b2}\u{1fa99}]/u, 'spin']];
  const busy = new WeakSet();
  document.addEventListener('pointerover', e => {
    if (!window.EV || !EV.root || fxLow() || matchMedia('(prefers-reduced-motion: reduce)').matches || !(e.target instanceof Element)) return;
    const b = e.target.closest('.ev-app :is(button,a,.ev-card,.ev-item,[role=button])'); if (!b || (e.relatedTarget instanceof Node && b.contains(e.relatedTarget))) return;
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let x, i = 0, ic = null; while (i++ < 8 && (x = w.nextNode())) if (EMO.test(x.data.trim()) && x.parentElement !== b) { ic = x.parentElement; break; }
    if (!ic) { ic = b.querySelector('.i3d,.st-ic,svg,img'); if (ic && ic.getBoundingClientRect().width > 140) ic = null; } // icon nét vẽ
    if (!ic || busy.has(ic) || !ic.animate) return;
    const k = (KIND.find(([q]) => q.test(ic.textContent)) || [0, 'hop'])[1]; if (getComputedStyle(ic).display === 'inline') ic.style.display = 'inline-block';
    busy.add(ic); ic.animate(MOVE[k].map(f => { const o = { easing: ease }; if (f.t) o.translate = f.t.replace(/(^|\s)0(?=\s|$)/g, '$10px'); if (f.s != null) o.scale = String(f.s); if (f.r) o.rotate = f.r; if (f.o != null) o.offset = f.o; return o; }), { duration: k === 'spin' ? 900 : 640 }).finished.catch(() => {}).then(() => busy.delete(ic));
  }, { passive: true });

  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-st-fx'] });
  addEventListener('storage', e => { if (e.key === KEY) paint(); });
  window.EVPerf = { low, mode, tune, weld, weldSame, button, set: pick, fps: () => fps }; paint();
})();
