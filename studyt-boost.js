/* StudyT v101 — nạp sớm: tiết kiệm dữ liệu, mức đồ họa chung, gom lỗi trang, chỉ tải Không gian tiếng Anh khi mở. */
(() => {
  'use strict';
  if (window.StudyTBoost) return;
  const root = document.documentElement, nav = navigator;
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) {} };

  /* ---------- 1. Tiết kiệm dữ liệu: auto | on | off ---------- */
  const DK = 'st_data';
  const dataMode = () => { const m = get(DK); return m === 'on' || m === 'off' ? m : 'auto'; };
  const slowNet = () => { const c = nav.connection; return !!c && (c.saveData || c.type === 'cellular' || /2g/.test(c.effectiveType || '') || (c.effectiveType === '3g' && c.downlink > 0 && c.downlink < 0.7)); };
  const save = () => { const m = dataMode(); return m === 'on' || (m === 'auto' && slowNet()); };
  const paint = () => root.toggleAttribute('data-st-save', save());
  window.StudyTNet = { save, mode: dataMode, set(m) { put(DK, m === 'auto' ? null : m); paint(); dispatchEvent(new Event('studyt:net')); } };
  paint();
  if (!save()) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.crossOrigin = ''; l.href = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'; document.head.append(l); }
  if (nav.connection && nav.connection.addEventListener) nav.connection.addEventListener('change', paint);

  /* ---------- v106. Máy đồ họa yếu: bật kính nhẹ ngay từ lúc mở trang, theo mức đã đo ở lần trước ---------- */
  const weak = () => { const g = get('st_ev_gfx'); if (g === 'high') return false; if (g === 'low') return true; try { const v = JSON.parse(get('st_real_lv2')); return !!v && v.lv >= 1 && Date.now() - v.t < 6048e5; } catch (_) { return false; } };
  if (weak()) { root.setAttribute('data-st-weak', ''); root.setAttribute('data-lg-lite', ''); }

  /* Hình động trang trí lặp mãi (chuông, bàn tay vẫy, chấm nhấp nháy, hình trang trống…) bắt cả thẻ kính vẽ lại 60 lần mỗi giây.
     Cho chạy vài nhịp rồi nghỉ đúng lúc hết nhịp, rê chuột vào thẻ là chạy lại. Vòng chờ tải không đụng tới. */
  const BUSY = /spin|load|skel|shimmer|progress|wait|boot|typing|rec|marquee|caret|blink-cur|dots?|bar/i, resting = new WeakMap(), seenAt = new WeakMap();
  const calmDown = () => {
    if (document.hidden || !document.getAnimations || !document.body) return;
    const lazy = root.hasAttribute('data-st-weak'), now = performance.now();
    for (const a of document.getAnimations()) {
      if (!(a instanceof CSSAnimation) || a.playState !== 'running' || BUSY.test(a.animationName)) continue;
      const f = a.effect, el = f && f.target; if (!el || f.getTiming().iterations !== Infinity || (el.closest && el.closest('.ev-app,[aria-busy=true],.st-veil'))) continue;
      const since = seenAt.get(a); if (since == null) { seenAt.set(a, now); continue; } if (now - since < (lazy ? 5000 : 14000)) continue;
      const d = f.getTiming().duration || 1000, two = f.getTiming().direction.startsWith('alternate') ? 2 : 1, n = Math.ceil(((a.currentTime || 0) + 30) / d / two) * two;
      f.updateTiming({ iterations: Math.max(two, n) }); seenAt.delete(a); const list = resting.get(el) || []; if (!list.includes(a)) list.push(a); resting.set(el, list); if (el.classList) el.setAttribute('data-st-rest', '');
    }
  };
  setInterval(() => (window.requestIdleCallback || setTimeout)(calmDown), 2500);
  addEventListener('pointerover', e => {
    if (!(e.target instanceof Element)) return; const box = e.target.closest('.stux-glass-card,.stst-card,.stux-progress-card,.stux-stat-card,.stux-hero,.stpro-card,.stn-card,button,a'); if (!box || (e.relatedTarget instanceof Node && box.contains(e.relatedTarget))) return;
    const els = box.hasAttribute('data-st-rest') ? [box, ...box.querySelectorAll('[data-st-rest]')] : box.querySelectorAll('[data-st-rest]');
    for (const el of els) for (const a of resting.get(el) || []) { if (a.playState !== 'finished' && a.playState !== 'idle') continue; try { const two = a.effect.getTiming().direction.startsWith('alternate') ? 2 : 1; a.effect.updateTiming({ iterations: 2 * two }); a.currentTime = 0; a.play(); } catch (_) {} }
  }, { passive: true });

  /* ---------- 2. Gom lỗi: gửi về trang quản trị, mỗi lỗi một lần mỗi phiên, tối đa 8 lỗi ---------- */
  const seen = new Set(), wait = []; let off = false, timer = 0;
  const clean = s => String(s || '').replace(/https?:\/\/[^\s)]*\//g, '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/eyJ[\w.-]{20,}/g, '[mã]').slice(0, 700);
  const NOISE = /ResizeObserver loop|Transition was (skipped|aborted)|AbortError|Script error\.?$|Load failed$|Failed to fetch$|NetworkError|extension:\/\//i;
  function note(msg, where, stack) {
    msg = clean(msg); if (off || !msg || NOISE.test(msg) || /extension:\/\//.test(String(stack) + where) || seen.size >= 8) return;
    const key = msg + '|' + where; if (seen.has(key)) return; seen.add(key);
    wait.push({ message: msg, source: clean(where).slice(0, 200), stack: clean(stack), page: (location.hash || location.pathname).split('?')[0].slice(0, 80), ua: nav.userAgent.slice(0, 200) });
    clearTimeout(timer); timer = setTimeout(flush, 4000);
  }
  async function flush() {
    let c = null; try { c = typeof sb !== 'undefined' ? sb : null; } catch (_) {}
    if (!c || !document.body || !document.body.classList.contains('authed') || nav.onLine === false) { if (wait.length) timer = setTimeout(flush, 15000); return; }
    while (wait.length && !off) { const r = await c.rpc('studyt_report_error', { p: wait.shift() }).then(x => x, e => ({ error: e })); if (r && r.error) off = true; }
  }
  addEventListener('error', e => { if (e.message) note(e.message, (e.filename || '') + ':' + (e.lineno || 0), e.error && e.error.stack); });
  addEventListener('unhandledrejection', e => { const r = e.reason; note(r && r.message || r, 'promise', r && r.stack); });

  /* ---------- 3. Không gian tiếng Anh: để sẵn danh sách tệp trong <template id="st-english">, mở mới tải ---------- */
  let enP = null;
  function english() {
    if (enP) return enP;
    enP = new Promise((ok, bad) => {
      const t = document.getElementById('st-english'); if (!t) { bad(new Error('Thiếu danh sách tệp tiếng Anh')); return; }
      const css = [...t.content.querySelectorAll('link')].map(l => { const n = l.cloneNode(); const p = new Promise(r => { n.onload = n.onerror = r; }); t.before(n); return p; });
      const js = [...t.content.querySelectorAll('script')].map(s => { const n = document.createElement('script'); n.src = s.getAttribute('src'); n.async = false; const p = new Promise((r, x) => { n.onload = r; n.onerror = () => { n.remove(); x(new Error('Không tải được ' + n.src.split('/').pop())); }; }); document.body.append(n); return p; });
      Promise.all([...css, ...js]).then(() => window.EV ? ok(window.EV) : bad(new Error('Không gian tiếng Anh chưa sẵn sàng')), bad);
    });
    enP.catch(() => { enP = null; });
    return enP;
  }
  function veil(text) {
    const v = document.createElement('div'); v.className = 'st-veil'; v.setAttribute('role', 'status');
    v.innerHTML = '<div><i></i><b></b></div>'; v.querySelector('b').textContent = text; document.body.append(v);
    return { off() { v.classList.add('out'); setTimeout(() => v.remove(), 260); }, fail(m) { v.querySelector('b').textContent = m; v.querySelector('i').remove(); const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Đóng'; b.onclick = () => v.remove(); v.firstChild.append(b); } };
  }
  async function openEnglish(view) {
    if (window.EV && window.EV.open) { window.EV.open(view); return; }
    if (document.querySelector('.st-veil')) return;
    const v = veil('Đang mở Không gian tiếng Anh…');
    try { const EV = await english(); EV.open(view); v.off(); }
    catch (e) { v.fail(nav.onLine === false ? 'Đang mất mạng. Có mạng lại rồi mở nhé.' : 'Chưa tải được Không gian tiếng Anh. Thử mở lại nhé.'); }
  }
  window.StudySpaces = { openEnglish, choose() { if (window.StudyTPro) window.StudyTPro.open('today'); } };
  window.StudyTBoost = { english, openEnglish, veil, note };
})();
