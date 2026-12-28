/* StudyT · Trực quan — đồng bộ sáng/tối với web chính (khóa qm_theme_preference) cho các trang ôn tập nhúng. */
(function () {
  var d = document.documentElement, KEY = 'qm_theme_preference';
  d.classList.add('st-skin');
  var embedded = false; try { embedded = window.top !== window; } catch (e) { embedded = true; }
  if (embedded) d.classList.add('st-embed');
  function sysDark() { return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  function current() {
    try { var p = window.parent !== window && window.parent.document.documentElement.getAttribute('data-theme'); if (p === 'dark' || p === 'light') return p; } catch (e) {}
    var m = null; try { m = localStorage.getItem(KEY); } catch (e) {}
    if (m === 'dark' || m === 'light') return m;
    if (m === 'system') return sysDark() ? 'dark' : 'light';
    return 'light';
  }
  function apply(t) { if (t !== 'dark' && t !== 'light') t = current(); if (d.getAttribute('data-theme') !== t) d.setAttribute('data-theme', t); try { var mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = t === 'dark' ? '#000000' : '#f4f7fb'; } catch (e) {} }
  apply();
  // Mức kính (trong, mờ, tắt) đi theo web chính
  function kinh() { var g = null; try { g = localStorage.getItem('st_glass'); } catch (e) {} if (g === 'off') d.removeAttribute('data-kinh'); else d.setAttribute('data-kinh', g === 'tint' ? 'tint' : 'clear'); }
  kinh();
  window.addEventListener('storage', function (e) { if (e.key === 'st_glass' || e.key === null) kinh(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.type === 'studyt-theme') apply(e.data.theme); });
  if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', function () { apply(); }); }
  // Nút sáng/tối riêng của trang (nếu có) điều khiển luôn giao diện của web chính
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#themeBtn,[data-st-theme]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var nx = d.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, nx); } catch (er) {}
    try { if (window.parent !== window && window.parent.StudyTTheme) window.parent.StudyTTheme.set(nx); else if (window.parent !== window) { var s = window.parent.document.getElementById('themeSelect'); if (s) { s.value = nx; s.dispatchEvent(new Event('change', { bubbles: true })); } } } catch (er) {}
    apply(nx);
  }, true);
  // Trang không có nút sáng/tối: thêm một nút nhỏ khi mở riêng ngoài web chính
  document.addEventListener('DOMContentLoaded', function () {
    if (embedded || document.getElementById('themeBtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'st-themefab'; b.setAttribute('data-st-theme', ''); b.setAttribute('aria-label', 'Đổi giao diện sáng/tối'); b.title = 'Sáng / Tối';
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    document.body.appendChild(b);
  });
})();
