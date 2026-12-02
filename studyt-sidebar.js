(() => {
  'use strict';
  const key = 'studyt.desktop-sidebar-collapsed';
  const root = document.body;
  const toggle = document.createElement('button');
  toggle.id = 'study-sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'homeTabs');
  toggle.innerHTML = window.StudyTUI.icon('panel');
  root.append(toggle);

  function setCollapsed(collapsed) {
    root.classList.toggle('st-sidebar-collapsed', collapsed);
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
    try { localStorage.setItem(key, collapsed ? '1' : '0'); } catch {}
  };
})();
