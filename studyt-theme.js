/* StudyT v90 — nút sáng/tối dùng chung cho mọi khu vực (trang chính, không gian học, Zen, Không gian tiếng Anh, English City).
   Dùng chung khóa qm_theme_preference với bộ chọn giao diện gốc nên mọi nơi luôn đồng bộ. */
(function () {
  'use strict';
  const KEY = 'qm_theme_preference', root = document.documentElement;
  const isDark = () => root.dataset.theme === 'dark';
  function set(mode) {
    const sel = document.getElementById('themeSelect');
    if (sel) { sel.value = mode; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    else { root.dataset.theme = mode; try { localStorage.setItem(KEY, mode); } catch (_) {} }
    if (root.dataset.theme !== mode) root.dataset.theme = mode;
  }
  const toggle = () => set(isDark() ? 'light' : 'dark');
  const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  const buttons = new Set();
  function paint(b) { const d = isDark(); b.innerHTML = d ? MOON : SUN; const l = d ? 'Đang tối · chuyển sang giao diện sáng' : 'Đang sáng · chuyển sang giao diện tối'; b.title = l; b.setAttribute('aria-label', l); b.setAttribute('aria-pressed', String(d)); }
  function button(cls) { const b = document.createElement('button'); b.type = 'button'; b.className = 'st-themebtn' + (cls ? ' ' + cls : ''); b.addEventListener('click', e => { e.stopPropagation(); toggle(); }); paint(b); buttons.add(b); return b; }
  new MutationObserver(() => { buttons.forEach(b => b.isConnected ? paint(b) : buttons.delete(b)); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.StudyTTheme = { isDark, set, toggle, button };

  /* Gắn nút vào đầu trang của không gian học (StudyT Pro) — nơi thanh trên cùng của trang chính bị che */
  function attach() {
    const head = document.getElementById('stpro-head');
    if (head && !head.querySelector('.st-themebtn')) {
      const b = button('st-themebtn-pro'); const home = head.querySelector('#stpro-close'); if (home) head.insertBefore(b, home); else head.append(b);
    }
  }
  const start = () => { attach(); new MutationObserver(() => { if (!document.querySelector('#stpro-head .st-themebtn')) attach(); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
