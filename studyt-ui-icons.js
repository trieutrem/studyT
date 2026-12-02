(() => {
  'use strict';
  const shapes = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
    desktop: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    tablet: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 19h2"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 19h2"/>',
    printer: '<path d="M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M18 12h.01"/><path d="M6 14h12v7H6z"/>',
    start: '<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c3 2.6 9 2.6 12 0v-5m4-2v6"/>',
    book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"/>',
    backup: '<path d="M4 15h16l1 5H3l1-5ZM12 3v9m-4-4 4 4 4-4m1 9h.01"/>',
    bell: '<path d="M6 11a6 6 0 0 1 12 0v3l2 3H4l2-3v-3Zm4 9a2 2 0 0 0 4 0"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    bug: '<rect x="7" y="6" width="10" height="15" rx="5"/><path d="M12 11v10M8 4l2 2m6-2-2 2m-7 5L4 9m13 2 3-2M7 14H3m14 0h4M7 17l-3 3m13-3 3 3"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5m-5 0a8 8 0 0 1 14-5l2 5m-16 0 2 5a8 8 0 0 0 14-5"/>',
    menu: '<path stroke-width="2.2" d="M4 8h16M4 16h10"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-11-2 3 2 3"/>',
    user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 4v2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
    shield: '<path d="M12 22c5-2 8-5.5 8-11V5l-8-3-8 3v6c0 5.5 3 9 8 11Zm-3-10 2 2 4-4"/>',
    logout: '<path d="M10 4H5v16h5m0-8h11m-4-4 4 4-4 4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 18l9 5 9-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    trash: '<path d="M3 6h18m-13 0V3h8v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    home: '<path d="m3 10 9-7 9 7m-16-1v12h14V9M9 21v-7h6v7"/>',
    badge: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="1.5"/><path d="M5.5 15a2.5 2.5 0 1 1 5 0M14 10h4m-4 4h4"/>',
    clipboard: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 3h6v4H9zm0 9h6m-6 4h6"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="m5 6 13-3v3m3 5h-5a2 2 0 0 0 0 4h5"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    upload: '<path d="M4 15v5h16v-5m-8 2V4M8 8l4-4 4 4"/>',
    sheet: '<path d="M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6m-3-4v4"/>',
    checked: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    filter: '<path d="M4 7h16M4 12h16M4 17h16"/><path d="M8 4v6m8-1v6m-5-1v6"/>',
    exchange: '<path d="M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4"/>',
    alert: '<path d="M12 3 2 20h20zm0 6v4m0 3h.01"/>',
    link: '<path d="M14 4h6v6m0-6-9 9M10 4H4v16h16v-6"/>',
    loader: '<path d="M21 12a9 9 0 1 1-9-9"/>',
    doubleCheck: '<path d="m3 12 4 4L17 6m-6 10L21 6"/>',
    save: '<path d="M4 4h13l3 3v13H4zm4 0v6h8V4M8 20v-6h8v6"/>',
    idea: '<path d="M9 18h6m-5 3h4M8 13a6 6 0 1 1 8 0c-1 .9-1 2-1 3H9c0-1 0-2-1-3Z"/>'
  };
  function icon(name, size = 18) {
    return `<svg class="study-line-icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shapes[name] || ''}</svg>`;
  }
  function deviceIcon() {
    const {userAgent, platform, maxTouchPoints} = navigator;
    if (/iPad|Tablet/i.test(userAgent) || (/Android/i.test(userAgent) && !/Mobile/i.test(userAgent)) ||
        ((platform === 'MacIntel' || /Macintosh/i.test(userAgent)) && maxTouchPoints > 1)) return 'tablet';
    if (/iPhone|iPod|Android|Mobile/i.test(userAgent)) return 'phone';
    return 'desktop';
  }
  function themeOptions(value) {
    const en = document.documentElement.lang === 'en';
    const options = [
      ['light', 'sun', en ? 'Light' : 'Sáng'],
      ['dark', 'moon', en ? 'Dark' : 'Tối'],
      ['system', deviceIcon(), en ? 'Follow device' : 'Theo thiết bị']
    ];
    return `<div class="st-seg study-theme-options" role="group" aria-label="${en ? 'Display mode' : 'Chế độ hiển thị'}" data-seg="theme">${options.map(([key, glyph, label]) =>
      `<button type="button" class="${key === value ? 'on' : ''}" aria-label="${label}" title="${label}" aria-pressed="${key === value}" data-v="${key}">${icon(glyph)}</button>`
    ).join('')}</div>`;
  }
  window.StudyTUI = {icon, themeOptions};
})();
