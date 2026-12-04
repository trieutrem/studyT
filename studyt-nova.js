/* StudyT Nova — vi tương tác: gợn sóng khi nhấn nút, hiệu ứng vào trang một lần (hero + thẻ màn hình đầu). */
(() => {
  'use strict';
  if (window.__studytNova) return;
  window.__studytNova = true;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Gợn sóng tại điểm nhấn (nút chính và nút trong không gian tự học)
  document.addEventListener('pointerdown', e => {
    if (reduced() || e.button !== 0) return;
    const b = e.target.closest('button.primary, .stpro-btn, .stn-sug, .stn-opt, #homeTabs button');
    if (!b || b.disabled) return;
    const cs = getComputedStyle(b);
    if (cs.position === 'static') b.style.position = 'relative';
    if (cs.overflow !== 'hidden') b.style.overflow = 'hidden';
    const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'nv-ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.append(s);
    setTimeout(() => s.remove(), 550);
  }, { passive: true });

  // Hiệu ứng vào trang: chỉ phần nhìn thấy ở màn hình đầu, chạy một lần mỗi lần hiện
  function enter(nodes) {
    if (reduced()) return;
    let i = 0;
    nodes.forEach(n => {
      if (!n || n.dataset.nvEntered) return;
      const r = n.getBoundingClientRect();
      if (r.top > innerHeight || r.height === 0) return;      // không làm mờ thứ nằm dưới màn hình
      n.dataset.nvEntered = '1';
      // Web Animations: không đổi style cố định của phần tử nên không thể bị kẹt ở trạng thái ẩn.
      try { n.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: (i++) * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); } catch (_) {}
    });
  }
  const guestTargets = () => [...document.querySelectorAll('[class*="guest-hero"] > *, [class*="guest"] article')];
  const dashTargets = () => [...document.querySelectorAll('.stux-hero, .stux-progress-card, .stux-stat-card, .stux-glass-card')];

  function run() {
    if (document.body.classList.contains('authed')) enter(dashTargets());
    else enter(guestTargets());
  }
  // Khi đăng nhập xong (body đổi class) chạy lại cho bảng điều khiển
  let wasAuthed = document.body.classList.contains('authed');
  new MutationObserver(() => {
    const now = document.body.classList.contains('authed');
    if (now !== wasAuthed) { wasAuthed = now; setTimeout(run, 60); }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.readyState === 'complete') setTimeout(run, 60); else addEventListener('load', () => setTimeout(run, 60), { once: true });
})();
