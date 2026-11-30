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
    idea: '<path d="M9 18h6m-5 3h4M8 13a6 6 0 1 1 8 0c-1 .9-1 2-1 3H9c0-1 0-2-1-3Z"/>'
  };
  function icon(name) {
    return `<svg class="study-line-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shapes[name] || ''}</svg>`;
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
