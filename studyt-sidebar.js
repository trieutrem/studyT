(() => {
  'use strict';
  const key = 'studyt.desktop-sidebar-collapsed';
  const root = document.body;
  const nav = document.getElementById('homeTabs');
  const landing = document.getElementById('landingView');
  if (!nav || !landing) return;

  const header = document.createElement('div');
  header.className = 'study-sidebar-header';
  const brand = nav.querySelector('.stux-brand');
  nav.prepend(header);
  if (brand) header.append(brand);

  const toggle = document.createElement('button');
  toggle.id = 'study-sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.innerHTML = window.StudyTUI.icon('panel');

  function setCollapsed(collapsed) {
    root.classList.toggle('st-sidebar-collapsed', collapsed);
    (collapsed ? landing : header).append(toggle);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    const label = collapsed ? 'Mở thanh điều hướng' : 'Thu gọn thanh điều hướng';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  let saved = false;
  try { saved = localStorage.getItem(key) === '1'; } catch {}
  setCollapsed(saved);
  toggle.onclick = () => {
    const collapsed = !root.classList.contains('st-sidebar-collapsed');
    setCollapsed(collapsed);
    toggle.focus({preventScroll: true});
    try { localStorage.setItem(key, collapsed ? '1' : '0'); } catch {}
  };
})();
