/* StudyT v92 — dùng chung cho mọi trang:
   · Menu chuột phải riêng (về trang chủ, quay lại, sao chép liên kết, tải lại) thay menu của trình duyệt → không “Lưu trang / Lưu ảnh / Xem nguồn”.
   · Chặn Ctrl+S / Ctrl+U / Ctrl+P, kéo-thả ảnh.
   · Nút chỉ có biểu tượng: bỏ khung bo góc quanh icon.
   · Gọn biểu mẫu: “Tạo thẻ ôn tập”, “Thêm vào sổ tay”, “Tạo lộ trình”, “Nhìn lại hôm nay” ẩn sau nút + ở góc phải. */
(function () {
  'use strict';
  if (window.__stV92) return; window.__stV92 = true;
  const SRC = (document.currentScript && document.currentScript.src) || location.href;
  const ROOT = new URL('./', SRC);
  const topWin = () => { try { void window.top.location.href; return window.top; } catch (e) { return window; } };
  const isEdit = t => !!(t && t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]'));
  const SVG = d => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';

  /* ---------------- menu chuột phải ---------------- */
  let menu = null;
  function toast(msg) {
    let t = document.querySelector('.v92-toast'); if (!t) { t = document.createElement('div'); t.className = 'v92-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 1800);
  }
  async function copyLink() {
    const url = topWin().location.href;
    try { await navigator.clipboard.writeText(url); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = url; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); }
    toast('Đã sao chép liên kết trang này');
  }
  const ITEMS = [
    ['home', 'Về trang chủ', SVG('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'), () => { const w = topWin(); const adm = /admin\.html$/i.test(w.location.pathname); w.location.href = new URL(adm ? 'admin.html' : 'index.html', ROOT).href; }],
    ['back', 'Quay lại trang trước', SVG('<path d="M15 18l-6-6 6-6"/>'), () => { const w = topWin(); if (w.history.length > 1) w.history.back(); else w.location.href = new URL('index.html', ROOT).href; }],
    ['copy', 'Sao chép liên kết trang này', SVG('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'), copyLink],
    ['reload', 'Tải lại trang này', SVG('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'), () => topWin().location.reload()]
  ];
  function buildMenu() {
    menu = document.createElement('div'); menu.className = 'v92-menu'; menu.setAttribute('role', 'menu'); menu.hidden = true;
    ITEMS.forEach(([id, label, ic, fn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.dataset.k = id; b.className = 'v92-mi';
      b.innerHTML = ic + '<span>' + label + '</span>';
      b.addEventListener('click', e => { e.stopPropagation(); hide(); fn(); });
      menu.appendChild(b);
    });
    menu.addEventListener('keydown', e => {
      const bs = [...menu.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); hide(); }
    });
    document.body.appendChild(menu);
  }
  function hide() { if (menu) menu.hidden = true; }
  function show(x, y) {
    if (!menu) buildMenu();
    menu.hidden = false; menu.style.left = '0px'; menu.style.top = '0px';
    const r = menu.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    menu.style.left = Math.max(6, Math.min(x, W - r.width - 6)) + 'px';
    menu.style.top = Math.max(6, Math.min(y, H - r.height - 6)) + 'px';
    const f = menu.querySelector('button'); f && f.focus({ preventScroll: true });
  }
  window.addEventListener('contextmenu', e => {
    const t = e.target;
    if (isEdit(t)) return;                                  // ô nhập: giữ menu dán/chép của trình duyệt
    e.preventDefault();
    if (t && t.tagName === 'CANVAS') return;               // cảnh 3D dùng chuột phải để xoay → chỉ chặn lưu ảnh
    show(e.clientX, e.clientY);
  }, true);
  ['pointerdown', 'scroll', 'resize', 'blur'].forEach(ev => window.addEventListener(ev, e => { if (menu && !menu.hidden && !(e.target && e.target.closest && e.target.closest('.v92-menu'))) hide(); }, true));
  window.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey;
    if (m && ['s', 'u', 'p'].includes(k) && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); toast('Trang này không cho lưu về máy'); }
    if (k === 'escape') hide();
  }, true);
  document.addEventListener('dragstart', e => { const t = e.target; if (t && (t.tagName === 'IMG' || t.tagName === 'A')) e.preventDefault(); }, true);

  /* ---------------- nút chỉ có biểu tượng: bỏ khung ---------------- */
  const HAS_WORD = /[\p{L}\p{N}]/u;
  function tagIcons(root) {
    (root || document).querySelectorAll('button:not(.v92-ic):not([data-keep-box]),a[role="button"]:not(.v92-ic)').forEach(b => {
      if (b.closest('.v92-menu,.stn-moods,.gw-pick,.evc-item,.stplus-heat')) return;
      const txt = (b.textContent || '').trim();
      const hasIcon = !!b.querySelector('svg,img') || (txt && !HAS_WORD.test(txt));
      if (hasIcon && !HAS_WORD.test(txt) && txt.length <= 4) b.classList.add('v92-ic');
    });
  }

  /* ---------------- gọn biểu mẫu: nút + ở góc phải ---------------- */
  const SHEETS = [
    { re: /^Tạo thẻ ôn tập$/, key: 'card', label: 'Tạo', title: 'Tạo thẻ ôn tập' },
    { re: /^Thêm nội dung vào sổ tay$/, key: 'note', label: 'Thêm', title: 'Thêm vào sổ tay' },
    { re: /^(Tạo lộ trình ôn thi|Sửa lộ trình)$/, key: 'plan', label: 'Tạo', title: 'Tạo lộ trình ôn thi', open: /^Sửa/ },
    { re: /^Nhìn lại hôm nay$/, key: 'journal', label: 'Viết', title: 'Viết nhật ký' }
  ];
  const openState = {};
  const PLUS = SVG('<path d="M12 5v14M5 12h14"/>');
  function setOpen(card, cfg, on, focus) {
    openState[cfg.key] = on; card.classList.toggle('v92-open', on);
    const pane = card.closest('.stpro-pane') || card.parentElement; pane && pane.classList.toggle('v92-has-open-' + cfg.key, on);
    const tb = pane && pane.querySelector('.v92-tools[data-k="' + cfg.key + '"] .v92-add'); if (tb) { tb.setAttribute('aria-expanded', String(on)); tb.classList.toggle('on', on); }
    if (on && focus) { card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const f = card.querySelector('input:not([type=hidden]),textarea,select'); f && setTimeout(() => f.focus({ preventScroll: true }), 120); }
  }
  function sheetify(root) {
    (root || document).querySelectorAll('.stpro-card > h3:first-child').forEach(h => {
      const card = h.parentElement; if (card.dataset.v92) return;
      const txt = (h.textContent || '').trim(); const cfg = SHEETS.find(s => s.re.test(txt)); if (!cfg) return;
      const pane = card.closest('.stpro-pane'); if (!pane) return;
      card.dataset.v92 = cfg.key; card.classList.add('v92-sheet');
      const x = document.createElement('button'); x.type = 'button'; x.className = 'v92-close v92-ic'; x.setAttribute('aria-label', 'Thu gọn'); x.title = 'Thu gọn'; x.innerHTML = SVG('<path d="M6 6l12 12M18 6L6 18"/>');
      x.addEventListener('click', () => setOpen(card, cfg, false)); card.appendChild(x);
      let bar = pane.querySelector('.v92-tools[data-k="' + cfg.key + '"]');
      if (!bar) {
        bar = document.createElement('div'); bar.className = 'v92-tools'; bar.dataset.k = cfg.key;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'v92-add'; b.setAttribute('aria-expanded', 'false'); b.title = cfg.title;
        b.innerHTML = PLUS + '<span>' + cfg.label + '</span>';
        bar.appendChild(b); pane.insertBefore(bar, pane.firstChild);
      }
      bar.querySelector('.v92-add').onclick = () => { const c = pane.querySelector('.v92-sheet[data-v92="' + cfg.key + '"]'); if (c) setOpen(c, cfg, !c.classList.contains('v92-open'), true); };
      setOpen(card, cfg, !!(openState[cfg.key] || (cfg.open && cfg.open.test(txt))), false);
    });
  }
  // “Sửa” ở danh sách → mở biểu mẫu trước khi trang điền nội dung vào
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('button'); if (!b) return;
    const t = (b.textContent || '').trim(); if (!/^(Sửa|✏️)/.test(t)) return;
    const pane = b.closest('.stpro-pane'); if (!pane) return;
    const card = pane.querySelector('.v92-sheet:not(.v92-open)'); if (!card) return;
    const cfg = SHEETS.find(s => s.key === card.dataset.v92); if (cfg) setOpen(card, cfg, true, false);
  }, true);

  /* ---------------- chạy & theo dõi DOM ---------------- */
  let pend = false;
  function run() { pend = false; try { sheetify(); tagIcons(); } catch (e) { console.warn('[v92]', e); } }
  const mo = new MutationObserver(() => { if (!pend) { pend = true; requestAnimationFrame(run); setTimeout(() => pend && run(), 120); } });
  function init() { run(); mo.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
