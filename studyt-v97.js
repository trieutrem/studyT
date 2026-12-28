/* StudyT v97: bộ icon nét chung, logo heo theo giao diện, lửa chuỗi ngày, cục tuyết nắn được. */
(() => {
  'use strict';
  const root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  const calm = () => root.dataset.stFx === 'low' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look = () => root.dataset.stLook || (root.dataset.theme === 'dark' ? 'dark' : 'light');

  /* ---------- 1. Một bộ icon nét cho toàn web ---------- */
  const F = 'fill="currentColor" stroke="none"';
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    books: '<path d="M4 4h4v16H4zM8 4h4v16H8z"/><path d="m13 5.6 3.9-1L21 19l-3.9 1zM4 8h8"/>',
    note: '<path d="M13.4 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M20.4 6.6a2.1 2.1 0 0 0-3-3L11 10l-1 4 4-1z"/>',
    up: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>', down: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    bars: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>', tick: '<path d="m5 12.5 4.5 4.5L19 7"/>', xmark: '<path d="M6 6l12 12M18 6 6 18"/>',
    warn: '<path d="M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.500h15.400a2 2 0 0 0 1.700-3L13.700 4.200a2 2 0 0 0-3.400 0z"/><path d="M12 9v4.500M12 17v.01"/>',
    siren: '<path d="M7 18v-6a5 5 0 0 1 10 0v6"/><path d="M5 21h14v-3H5zM12 2v2M4 5l1.500 1.500M20 5l-1.500 1.500M2 12h1.500M20.500 12H22"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    inbox: '<path d="M3 13h5l1.500 3h5L16 13h5"/><path d="M6 5h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v1.500A3.500 3.500 0 0 0 7.500 10M17 5h3v1.500a3.500 3.500 0 0 1-3.500 3.500M12 14v4M8 21h8M9.500 21a2.500 2.500 0 0 1 5 0"/>',
    pin: '<path d="M12 16v5"/><path d="M9 10.800a2 2 0 0 1-1.100 1.800l-1.800.900A2 2 0 0 0 5 15.200V16h14v-.800a2 2 0 0 0-1.100-1.700l-1.800-.900a2 2 0 0 1-1.100-1.800V7a2 2 0 0 0 1-4H8a2 2 0 0 0 1 4z"/>',
    openbook: '<path d="M12 7v13M12 7c-1.600-1.700-4-2.500-9-2.500V18c5 0 7.400.600 9 2 1.600-1.400 4-2 9-2V4.500c-5 0-7.400.800-9 2.500z"/>',
    pencil: '<path d="M20.200 6.800a2.400 2.400 0 0 0-3.400-3.400L4.500 15.700 3 21l5.300-1.500zM14.500 5.700l3.400 3.400"/>',
    cards: '<rect x="8" y="7" width="12" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.800 8.200-2.300 5.300-5.300 2.300 2.300-5.300z"/>',
    key: '<circle cx="8" cy="15.500" r="4.500"/><path d="m11.200 12.300 8.300-8.300M16 7.500l3 3"/>',
    ruler: '<path d="M3 16 16 3l5 5L8 21z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.500 20.500-4.500-4.500"/>', flag: '<path d="M5 21V4s1.500-1 4-1 4.500 2 7 2 3-.700 3-.700V14s-1 .900-3.500.900S11 13 8.500 13 5 14 5 14"/>',
    star: '<path fill="currentColor" d="m12 3 2.700 5.700 6.300.800-4.600 4.300 1.200 6.200-5.600-3-5.600 3 1.200-6.200L3 9.500l6.300-.800z"/>', star0: '<path d="m12 3 2.700 5.700 6.300.800-4.600 4.300 1.200 6.200-5.600-3-5.600 3 1.200-6.200L3 9.500l6.300-.800z"/>',
    refresh: '<path d="M20 11A8 8 0 0 0 6.300 6.300L4 8.500M4 4v4.500h4.500M4 13a8 8 0 0 0 13.700 4.700l2.300-2.200M20 20v-4.500h-4.500"/>',
    lock: '<rect x="4.500" y="11" width="15" height="10" rx="2"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>',
    arrL: '<path d="M20 12H4M10 6l-6 6 6 6"/>', arrR: '<path d="M4 12h16M14 6l6 6-6 6"/>', compare: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
    play: '<path d="M7 4.500v15l12-7.500z"/>', bulb: '<path d="M9 18h6M10 21.500h4M8.500 15c0-1.500-2.500-2.800-2.500-6a6 6 0 0 1 12 0c0 3.200-2.500 4.500-2.500 6z"/>',
    cap: '<path d="M12 4 1.500 9.500 12 15l10.500-5.500z"/><path d="M6 12v4.500c1.500 1.600 3.500 2.500 6 2.500s4.500-.900 6-2.500V12M22.500 9.500V15"/>',
    news: '<path d="M4 4h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h4v9a2 2 0 0 1-4 0M7.500 8h6M7.500 12h6M7.500 16h4"/>',
    clip: '<rect x="5" y="4.500" width="14" height="17" rx="2"/><path d="M9 6.500V3h6v3.500zM9 11.500h6M9 15.500h4"/>',
    flame: '<path d="M12 2.500c.500 3.500 6.500 6 6.500 12a6.500 6.500 0 0 1-13 0c0-2.500 1.200-4.200 2.500-5.500.300 1.700 1 2.700 2 3 .500-3-.500-6 2-9.500z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" ' + F + '/>',
    sprout: '<path d="M12 21v-9M12 14c0-4-2.500-6.500-8-6.500 0 4.500 2.500 6.500 8 6.500zM12 11c0-4.500 2.500-7.500 8-7.500 0 5-2.500 7.500-8 7.500zM7 21h10"/>',
    leaf: '<path d="M5 20c0-9 5-14 15-15 .500 10-4 15-11 15-2.500 0-4-2-4-4M5 20c2-5 5-8 9-9.500"/>',
    butterfly: '<path d="M12 7v11M12 9C10 4 3 3 3 7.500S7 13 12 12c5 1 9 0 9-4.500S14 4 12 9zM12 12.500C8 12.500 5 14 5.500 17s5 3 6.500-2c1.500 5 6 5 6.500 2s-2.500-4.500-6.500-4.500M12 7l-2-3M12 7l2-3"/>',
    frog: '<circle cx="7.500" cy="7" r="2.800"/><circle cx="16.500" cy="7" r="2.800"/><path d="M4.800 8C3.600 9.300 3 11 3 13c0 4 4 7 9 7s9-3 9-7c0-2-.600-3.700-1.800-5M10.200 6.500a10 10 0 0 1 3.600 0M7.500 14c2.500 2.300 6.500 2.300 9 0"/><path d="M7.500 7v.01M16.500 7v.01"/>',
    mosquito: '<ellipse cx="12" cy="13" rx="1.800" ry="5"/><circle cx="12" cy="6.500" r="1.700"/><path d="M12 5V1.500M10.500 10C7 5 3 5.500 3 8s4 3.500 7.300 3.500M13.500 10C17 5 21 5.500 21 8s-4 3.500-7.300 3.500M10.300 14 6 16.500 5 21M13.700 14l4.300 2.500 1 4.500"/>',
    ladybug: '<path d="M12 7a6.500 6.500 0 0 1 6.500 6.500 6.500 6.500 0 0 1-13 0A6.500 6.500 0 0 1 12 7zM12 7v13M8.500 7.800a3.500 3.500 0 0 1 7 0M9.500 4.700 8 2.500M14.500 4.700 16 2.500"/><path d="M9 12v.01M15 12v.01M9 16v.01M15 16v.01" stroke-width="2.600"/>',
    barn: '<path d="M3 21V10l9-6 9 6v11z"/><path d="M8 21v-7h8v7M8 14l8 7M16 14l-8 7M10 9.500h4"/>',
    medal: '<circle cx="12" cy="15" r="6"/><path d="M8.500 10 5 3h5l2 4.500L14 3h5l-3.500 7M12 12.500v5"/>',
    m1: '<circle cx="12" cy="15" r="6"/><path d="M8.500 10 5 3h5l2 4.500L14 3h5l-3.500 7M11 13.500l1.300-1v5"/>',
    m2: '<circle cx="12" cy="15" r="6"/><path d="M8.500 10 5 3h5l2 4.500L14 3h5l-3.500 7M10.500 13.600c.300-1.500 3-1.400 3 .200 0 1.300-3 2-3 3.700h3.200"/>',
    m3: '<circle cx="12" cy="15" r="6"/><path d="M8.500 10 5 3h5l2 4.500L14 3h5l-3.500 7M10.500 12.500h3l-1.700 2c2.600 0 2.200 3-.100 3-.600 0-1.100-.200-1.500-.600"/>',
    sparkles: '<path d="M12 3c.800 5 3 7.500 8 8.500-5 1-7.200 3.500-8 8.500-.800-5-3-7.500-8-8.500 5-1 7.200-3.500 8-8.500zM19 3v3.500M17.300 4.700h3.500M5 17.500v3M3.500 19h3"/>',
    heart: '<path d="M12 20.500C6 16.500 3 13 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4-3 7.500-9 11.500z"/>', cloud: '<path d="M7 19a5 5 0 0 1-.600-9.900A6.500 6.500 0 0 1 19 10.600 4.300 4.300 0 0 1 17.700 19z"/>',
    sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    hand: '<path d="M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 10.500V4.500a1.500 1.500 0 0 1 3 0v6M13 10.500V6a1.500 1.500 0 0 1 3 0v6M16 10a1.500 1.500 0 0 1 3 0v4.500a6.500 6.500 0 0 1-12 3.500l-3-5a1.500 1.500 0 0 1 2.600-1.500L8 13.500"/>',
    coffee: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M8 3v2.500M12.500 3v2.500"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/><circle cx="12" cy="12" r="6.500"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', calendar: '<rect x="3.500" y="5" width="17" height="16" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>', moon: '<path d="M20.500 14A8.500 8.500 0 1 1 10 3.500 7 7 0 0 0 20.500 14z"/>',
    crown: '<path d="M4 18 2.500 7l5.500 4 4-6.500L16 11l5.500-4L20 18zM4 21h16"/>', tool: '<path d="M14.500 6.500a4.500 4.500 0 0 1 5.700-1.900L17 7.800l.700 2.500 2.500.700 1.300-1.300a4.500 4.500 0 0 1-6 4.600L8 21.500 3.500 17l7.200-7.500a4.500 4.500 0 0 1 3.800-3z"/>',
    chat: '<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4v-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 9h8M8 12.500h5"/>', users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>', link: '<path d="M10 14a4.500 4.500 0 0 0 6.500.300l3-3A4.500 4.500 0 0 0 13 5l-1.500 1.500M14 10a4.500 4.500 0 0 0-6.500-.300l-3 3A4.500 4.500 0 0 0 11 19l1.500-1.500"/>',
    bolt: '<path d="M13 2.500 4.500 13.500H12l-1 8 8.500-11H12z"/>', map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', mappin: '<path d="M12 21.500C7.500 17 5 13.500 5 10a7 7 0 0 1 14 0c0 3.500-2.500 7-7 11.500z"/><circle cx="12" cy="10" r="2.500"/>',
    repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h13M16.500 2.500 20 6l-3.500 3.500M20 13v2a3 3 0 0 1-3 3H4M7.500 21.500 4 18l3.500-3.500"/>', shuffle: '<path d="M3 6h3c5 0 7 12 12 12h3M3 18h3c2 0 3.500-2 5-4.500M13.500 9.500C15 7.500 16.200 6 18 6h3M18.500 3 21.500 6l-3 3M18.500 15l3 3-3 3"/>',
    puzzle: '<path d="M4 8h4.500a2.500 2.500 0 1 1 5 0H18v4.500a2.500 2.500 0 1 1 0 5V21H4v-4.500a2.500 2.500 0 1 0 0-5z"/>', calc: '<rect x="4.500" y="2.500" width="15" height="19" rx="2"/><path d="M8 6.500h8v3H8zM8.500 13.500v.01M12 13.500v.01M15.500 13.500v.01M8.500 17.500v.01M12 17.500v.01M15.500 17.500v.01"/>',
    bell: '<path d="M6 9.500a6 6 0 0 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15.500 6 9.500M10 20.500a2.300 2.300 0 0 0 4 0"/>', shield: '<path d="M12 2.500 4.500 5.500V11c0 5 3 8.500 7.500 10.500 4.500-2 7.500-5.500 7.500-10.500V5.500zM8.500 12l2.500 2.500 4.500-5"/>',
    mountain: '<path d="M2.500 20 9 7l4 7 2.500-4 6 10zM7 11l2 1.500 2-1.500"/>', brain: '<path d="M12 5a3 3 0 0 0-5.700-1A3.500 3.500 0 0 0 4 9.500 4 4 0 0 0 4.500 16 3.800 3.800 0 0 0 12 18zM12 5a3 3 0 0 1 5.700-1A3.500 3.500 0 0 1 20 9.500a4 4 0 0 1-.500 6.500 3.800 3.800 0 0 1-7.500 2zM8 9.500c1.500 0 2.500 1 2.500 2.500M16 9.500c-1.500 0-2.500 1-2.500 2.500"/>',
    hundred: '<path d="M3 8l2-1.500V16"/><ellipse cx="11" cy="11.200" rx="2.700" ry="4.700"/><ellipse cx="18.800" cy="11.200" rx="2.700" ry="4.700"/><path d="M5 20.500c5-1 9-1 15 0"/>',
    diary: '<path d="M7 3h11a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 18 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 3v18M12.500 8H16M12.500 11.500H16M3 7.500h4M3 12h4M3 16.500h4"/>',
    party: '<path d="M3.500 20.500 8 8l8 8zM13 4.500c2 1 1.500 3 .500 4.500M20 11c-1.500-1-3.500-.500-4.500.500M18 3v.01M20.500 6.500v.01M17 6.500v.01M21 15v.01" /><path d="M5.700 14.500l3.800 3.800"/>',
    mic: '<rect x="9" y="2.500" width="6" height="11.500" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500"/>', camera: '<path d="M4 7h3.500L9 4.500h6L16.500 7H20a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 7z"/><circle cx="12" cy="12.700" r="3.500"/>',
    eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', rain: '<path d="M7 15a4.500 4.500 0 0 1-.500-9A6 6 0 0 1 18 7.300 3.900 3.900 0 0 1 17 15M8 18l-1 3M12.500 17l-1 3M17 18l-1 3"/>',
    wave: '<path d="M2 8c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2M2 14c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2"/>', run: '<circle cx="15" cy="4.500" r="1.800"/><path d="m6 9 4-2.500 4 2-2.500 5 3.500 3v5M11.500 13.500 9.500 17H5M14 8.500l2 3h3.500"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', idcard: '<rect x="2.500" y="5" width="19" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16a3 3 0 0 1 6 0M14 10h4.500M14 14h4.500"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6 8.500-6"/>',
    download: '<path d="M12 3v12M7 10.500l5 5 5-5M4 20.500h16"/>', folder: '<path d="M3 6a1.500 1.500 0 0 1 1.500-1.500H9l2.500 3h8A1.500 1.500 0 0 1 21 9v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18z"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.700"/><path d="m4 18 5.500-5 3.500 3 3-2.500 4.500 4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.700 2.300c-.900.500-1.200 1-1.200 2M12 17v.01"/>', grid: '<path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>', sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 9v12"/>', wallet: '<path d="M4 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.500A2.500 2.500 0 0 1 5.500 4H17M20 11.500h-4a2 2 0 0 0 0 4h4"/>',
    f0: '<circle cx="12" cy="12" r="9"/><path d="M7.500 10l2.500-1M16.500 10 14 9M8.500 16.500c2-2.200 5-2.200 7 0"/>', f1: '<circle cx="12" cy="12" r="9"/><path d="M9 9.500v.01M15 9.500v.01M9 16l6-1.500"/>', f2: '<circle cx="12" cy="12" r="9"/><path d="M9 9.500v.01M15 9.500v.01M8.500 15h7"/>',
    f3: '<circle cx="12" cy="12" r="9"/><path d="M9 9.500v.01M15 9.500v.01M8 14c2 2.500 6 2.500 8 0"/>', f4: '<circle cx="12" cy="12" r="9"/><path d="M7.500 9.500c.500-1.200 2-1.200 2.500 0M14 9.500c.500-1.200 2-1.200 2.500 0M7.500 13.500h9c-.500 3-2.300 4.500-4.500 4.500s-4-1.500-4.500-4.500z"/>'
  };
  /** Thay ruột các <symbol> cũ (nhiều màu) bằng nét; icon mới thì thêm vào cùng bảng để Phòng AI chép sang được */
  function sprite() {
    let host = document.getElementById('ic-openbook')?.closest('svg');
    if (!host) { host = document.createElementNS(NS, 'svg'); host.setAttribute('width', 0); host.setAttribute('height', 0); host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'position:absolute;overflow:hidden'; document.body.prepend(host); }
    for (const [n, body] of Object.entries(ICONS)) {
      let s = document.getElementById('ic-' + n);
      if (!s) { s = document.createElementNS(NS, 'symbol'); s.id = 'ic-' + n; host.append(s); }
      s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = body;
    }
  }
  const PNG = { BookOpen: 'openbook', Layers: 'layers', Clock: 'clock', FileSpreadsheet: 'sheet', CheckCircle2: 'check', Check: 'tick', CheckCheck: 'tick', Sparkles: 'sparkles', LayoutGrid: 'grid', AlertTriangle: 'warn', ArrowLeftRight: 'compare', CalendarCheck: 'calendar', CalendarDays: 'calendar', GraduationCap: 'cap', MapPin: 'mappin', Search: 'search', ShieldCheck: 'shield', UserRound: 'user', Wallet: 'wallet', Download: 'download', Save: 'save', Settings2: 'gear', Sun: 'sun', Moon: 'moon', RefreshCw: 'refresh', Info: 'help' };
  function swapPng() {
    document.querySelectorAll('img[src*="icons-3d/"]').forEach(im => {
      const n = PNG[(im.getAttribute('src').match(/icons-3d\/(\w+)\.png/) || [])[1]]; if (!n) return;
      const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', ('st-li ' + im.className).trim()); s.setAttribute('aria-hidden', 'true');
      if (im.width && !im.closest('.stux-stat-icon,.stux-feature-img,.stux-activity-symbol')) { s.setAttribute('width', im.width); s.setAttribute('height', im.height || im.width); }
      s.innerHTML = ICONS[n];
      if (im.classList.contains('ic')) { const w = document.createElement('span'); w.className = im.className; w.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'st-li'); s.setAttribute('width', 20); s.setAttribute('height', 20); w.append(s); im.replaceWith(w); return; }
      im.replaceWith(s);
    });
  }

  /* ---------- 2. Logo heo đổi trang phục theo giao diện ---------- */
  function pig(l) {
    const line = l === 'blue' || l === 'chalk';
    const pri = (getComputedStyle(root).getPropertyValue('--st-pri') || '').trim() || '#2563eb';
    const cap = (a, b, t) => `<path d="M18 17v7c4 4 24 4 28 0v-7z" fill="${b}"/><path d="M32 5 8 14.500 32 24l24-9.500z" fill="${a}"/><path d="M32 5 8 14.500l24 2.500 24-2.500z" fill="#fff" opacity=".14"/><path d="M32 14.500 51 18v9" fill="none" stroke="${t}" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M49 26h4l1 6h-6z" fill="${t}"/>`;
    const defs = `<defs><radialGradient id="f" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffe0ea"/><stop offset=".55" stop-color="#ffb3cb"/><stop offset="1" stop-color="#ee7fa3"/></radialGradient><radialGradient id="s" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#ffc4d6"/><stop offset="1" stop-color="#e96f97"/></radialGradient><filter id="c" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.200"/></filter></defs>`;
    if (line) { // Bản vẽ: nét trắng mảnh có đường tâm; Bảng phấn: nét phấn run tay
      const s = l === 'blue' ? '#e8f3ff' : '#f7f4e6', a = l === 'blue' ? '#8fd0ff' : '#ffd873', w = l === 'blue' ? 1.7 : 2.6;
      return `<g fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${l === 'chalk' ? ' filter="url(#c)"' : ''}><path d="M13.500 31C8 26 8 20 10 17.500c4 0 7 1.500 9.500 4M50.500 31c5.500-5 5.500-11 3.500-13.500-4 0-7 1.500-9.500 4"/><ellipse cx="32" cy="39" rx="21" ry="17.500"/><ellipse cx="32" cy="43.500" rx="8" ry="5.500"/><path d="M29 42.500v2M35 42.500v2M27.500 52c2.500 2 6.500 2 9 0"/><circle cx="22.500" cy="36" r="1.500"/><circle cx="41.500" cy="36" r="1.500"/><g stroke="${a}"><path d="M32 6 11 14l21 8 21-8zM20 18v5M44 18v5M53 14v9"/></g>${l === 'blue' ? `<g stroke="${a}" stroke-width=".9" stroke-dasharray="4 2 1 2"><path d="M32 2v60M4 39h56"/></g>` : ''}</g>`.replace(/^/, defs);
    }
    const ears = '<path d="M14 32C6 27 6 18 9 15c6 0 11 3 13 8z" fill="#ee7fa3"/><path d="M50 32c8-5 8-14 5-17-6 0-11 3-13 8z" fill="#ee7fa3"/><path d="M14 28c-4-3-4-7-3-9 3 .500 6 2 7 5zM50 28c4-3 4-7 3-9-3 .500-6 2-7 5z" fill="#d95f88"/>';
    const eye = x => `<ellipse cx="${x}" cy="36" rx="2.500" ry="3" fill="#33202a"/><circle cx="${x + .8}" cy="34.800" r=".95" fill="#fff"/>`;
    const face = `<ellipse cx="32" cy="39.500" rx="22" ry="18" fill="url(#f)"/><ellipse cx="17" cy="43" rx="4" ry="2.600" fill="#ff7ba5" opacity=".55"/><ellipse cx="47" cy="43" rx="4" ry="2.600" fill="#ff7ba5" opacity=".55"/>${eye(22.5)}${eye(41.5)}<ellipse cx="32" cy="43.500" rx="8" ry="5.700" fill="url(#s)"/><ellipse cx="29.200" cy="43.500" rx="1.400" ry="2" fill="#a83c62"/><ellipse cx="34.800" cy="43.500" rx="1.400" ry="2" fill="#a83c62"/><path d="M27.500 51.500c2.500 2.200 6.500 2.200 9 0" fill="none" stroke="#a83c62" stroke-width="1.700" stroke-linecap="round"/>`;
    if (l === 'snow') return defs + ears + face
      + '<path d="M12 23C15 9 27 3 41 5c8 1.500 13 8 13 15l-4 1c-1-4-3-6-6-6.500 2 3 3 6 3.500 9z" fill="#d3202f"/><path d="M27 7c-7 3-11 8-12 15l8 1c0-7 1-12 4-16z" fill="#fff" opacity=".13"/><rect x="9" y="20.500" width="41" height="8.500" rx="4.250" fill="#fff"/><path d="M13 27.500c10 1.500 24 1.500 34 0" stroke="#cfdcea" stroke-width="1.500" fill="none" stroke-linecap="round"/><circle cx="54" cy="23" r="4.800" fill="#fff"/><path d="M15 53c10 7 24 7 34 0l1 5c-11 6-25 6-36 0z" fill="#1f7a45"/><path d="M41 55l7 8h-9l-3-6z" fill="#17613a"/><path d="M20 55.500l-.500 5M28 58l-.200 4M36 58l.200 3.500" stroke="#f2cc6b" stroke-width="1.600"/>';
    if (l === 'tet') {
      const mai = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * .62}" rx="${r * .46}" ry="${r * .6}" transform="rotate(${a})" fill="#ffd23f"/>`).join('')}<circle r="${r * .3}" fill="#c4480e"/></g>`;
      return defs + ears + face + '<path d="M10.500 26C12 12 21 7 32 7s20 5 21.500 19c-6-6-13-8-21.500-8s-15.500 2-21.500 8z" fill="#b3121d"/><path d="M11 22c4-6 12-9.500 21-9.500S49 16 53 22M13 17.500C17 12 24 9.500 32 9.500s15 2.500 19 8" fill="none" stroke="#f4c04a" stroke-width="1.700"/><path d="M32 9l3 4-3 4-3-4z" fill="#ffd98a"/>' + mai(50, 17, 7.500) + mai(56, 25, 4.500) + '<path d="M19 55c8 4 18 4 26 0l1 4c-9 4-19 4-28 0z" fill="#b3121d"/><circle cx="32" cy="59" r="2" fill="#f4c04a"/>';
    }
    if (l === 'dark') return defs + ears + face + cap('#262a33', '#14161b', '#ffd45e') + '<path d="M9 40C7 25 57 25 55 40" fill="none" stroke="#7aa7ff" stroke-width="2.600" opacity=".95"/><rect x="5.500" y="37" width="7" height="12" rx="3.500" fill="#4d82f5"/><rect x="51.500" y="37" width="7" height="12" rx="3.500" fill="#4d82f5"/>';
    if (l === 'custom') return defs + ears + face + `<g>${cap(pri, pri, '#fff')}</g><path d="M18 19v5c4 4 24 4 28 0v-5L32 24z" fill="#000" opacity=".25"/>`;
    return defs + ears + face + cap('#2f6bed', '#1f4fb8', '#ffb524');
  }
  let shown = '';
  function logo() {
    const l = look(), key = l + (l === 'custom' ? getComputedStyle(root).getPropertyValue('--st-pri') : '');
    const imgs = [...document.querySelectorAll('img[src*="pig-logo"],img.st-pig')];
    if (key === shown && imgs.every(i => i.dataset.pig === key)) return;
    shown = key;
    const src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="${NS}" viewBox="0 0 64 64" width="128" height="128">${pig(l)}</svg>`);
    imgs.forEach(i => { i.classList.add('st-pig'); i.dataset.pig = key; i.src = src; });
  }

  /* ---------- 3. Lửa chuỗi ngày: một khung WebGL vẽ, các chỗ chép lại ---------- */
  const FRAG = `precision mediump float;varying vec2 v;uniform float t,h;
float r(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float tongue(vec2 q,float cx,float hh,float ww,float sd){float y=q.y/hh;float x=q.x-cx;
x+=(fb(vec2(q.x*1.3+sd,q.y*1.7-t*1.3))-.47)*.95*y*hh;x+=(n(vec2(q.x*5.+sd,q.y*5.-t*3.6))-.5)*.24*y;
float w=ww*pow(max(1.-y,0.),.70)*(.62+.38*smoothstep(.0,.26,y));
return 1.-abs(x)/max(w,.001)-smoothstep(.78,1.1,y)*.8;}
void main(){vec2 q=vec2((v.x-.5)*2.,0.);q.y=(v.y-.03-.34*q.x*q.x*h)/h;float y=q.y;float b=.5+.5*n(vec2(t*2.1,3.)),b2=.5+.5*n(vec2(t*2.6,9.));
float d=exp(6.*tongue(q,0.,.99,.54,0.))+exp(6.*(tongue(q,-.27,.50+.24*b,.36,5.)-.08))+exp(6.*(tongue(q,.28,.46+.28*b2,.35,11.)-.08));d=log(d)/6.-.10;
d-=fb(vec2(v.x*4.6,v.y*3.6-t*2.6))*1.05*smoothstep(.16,1.,y);
float a=smoothstep(0.,.26,d)*smoothstep(-.01,.09,y);float k=clamp(d*1.12-y*.42+.02-.35*(1.-smoothstep(0.,.16,y)),0.,1.);
vec3 c=mix(vec3(.70,.05,.01),vec3(1.,.30,.02),smoothstep(-.02,.22,k));
c=mix(c,vec3(1.,.64,.10),smoothstep(.20,.50,k));c=mix(c,vec3(1.,.95,.66),smoothstep(.50,.88,k));
c=mix(c,vec3(.35,.40,1.),smoothstep(.10,.0,y)*.30*(1.-k*.6));
gl_FragColor=vec4(c*a,a);}`;
  let gl = null, glc = null, U = null, dead = false, cooking = false;
  /* Biên dịch ở nền: hỏi kết quả quá sớm là trang phải đứng chờ card màn hình, nên đợi tới lúc nó báo xong */
  function engine() {
    if (gl || dead || cooking) return gl; cooking = true;
    try {
      glc = document.createElement('canvas'); glc.width = 72; glc.height = 104;
      const g = glc.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!g) throw 0;
      const p = g.createProgram(), sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
      sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}'); sh(g.FRAGMENT_SHADER, FRAG);
      const par = g.getExtension('KHR_parallel_shader_compile'); g.linkProgram(p); let tries = 0;
      const ready = () => {
       try {
      if (g.isContextLost()) { cooking = false; return; } if (par ? !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR) && ++tries < 100 : ++tries < 4) { setTimeout(ready, 120); return; }
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      U = { t: g.getUniformLocation(p, 't'), h: g.getUniformLocation(p, 'h') };
      glc.addEventListener('webglcontextlost', () => { gl = null; }); gl = g; cooking = false; findFires();
       } catch (e) { dead = true; console.warn('[StudyT lửa]', e); }
      };
      setTimeout(ready, 120);
    } catch (e) { dead = true; console.warn('[StudyT lửa]', e); }
    return gl;
  }
  const STILL = '<svg viewBox="0 0 24 32" width="100%" height="100%" aria-hidden="true"><path d="M12 1c1 7 9 10 9 19a9 9 0 0 1-18 0c0-5 3-7 4-11 2 2 2 4 2 5 3-3 4-7 3-13z" fill="#ff6a13"/><path d="M12 13c1 4 5 5 5 9.500a5 5 0 0 1-10 0c0-3 2-4 2.500-6 1 .800 1 1.500 1 2.500 1-1 1.500-3 1.500-6z" fill="#ffd05a"/></svg>';
  let fires = [], fireRaf = 0, fireLast = 0;
  let lit = false; // lúc mới mở trang vẽ ngọn lửa tĩnh trước, trang rảnh mới bật lửa cháy thật
  function findFires() {
    fires = [...document.querySelectorAll('.st-fire')];
    fires.forEach(f => {
      if (f.firstChild && (!lit || dead || f.querySelector('canvas'))) return;
      f.setAttribute('aria-hidden', 'true');
      if (!lit) { f.innerHTML = STILL; return; }
      if (!engine()) { if (!f.firstChild) f.innerHTML = STILL; return; }
      const c = document.createElement('canvas'); c.width = 72; c.height = 104; f.replaceChildren(c); f.stSparks = []; f.dataset.drawn = '';
    });
    if (lit && fires.length && !fireRaf) fireRaf = requestAnimationFrame(burn);
  }
  function burn(now) {
    fireRaf = 0;
    if (document.hidden || !gl) return;
    if (window.StudyTReal && StudyTReal.idle()) { later(1500); return; } // không ai dùng máy thì lửa cũng nghỉ
    if (now - fireLast < (root.hasAttribute('data-st-weak') ? 62 : 32)) { fireRaf = requestAnimationFrame(burn); return; }
    const dt = Math.min(.09, (now - fireLast) / 1000), still = calm(); fireLast = now; let alive = 0;
    for (const lv of ['0', '1', '2']) {
      const mine = fires.filter(f => (f.dataset.lv || '1') === lv && f.isConnected && f.offsetWidth && seen(f) && !(still && f.dataset.drawn === lv)); if (!mine.length) continue;
      alive += mine.length;
      gl.uniform1f(U.t, still ? 3.4 : (now / 1000) % 600); gl.uniform1f(U.h, lv === '2' ? .96 : lv === '1' ? .8 : .42);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      mine.forEach(f => {
        const c = f.querySelector('canvas'), x = c && c.getContext('2d'); if (!x) return;
        x.clearRect(0, 0, 72, 104); x.globalAlpha = lv === '0' ? .45 : 1; x.drawImage(glc, 0, 0); x.globalAlpha = 1; f.dataset.drawn = lv;
        if (still || lv === '0') return;
        const sp = f.stSparks; if (sp.length < 5 && Math.random() < dt * (lv === '2' ? 5 : 2.4)) sp.push({ x: 28 + Math.random() * 16, y: 52, v: 34 + Math.random() * 34, a: Math.random() * 6, l: 1 });
        x.globalCompositeOperation = 'lighter';
        for (const s of sp) { s.y -= s.v * dt; s.a += dt * 6; s.x += Math.sin(s.a) * 12 * dt; s.l -= dt * 1.1; if (s.l > 0) { x.fillStyle = `rgba(255,${150 + 80 * s.l | 0},60,${s.l})`; x.beginPath(); x.arc(s.x, s.y, 1.5, 0, 7); x.fill(); } }
        x.globalCompositeOperation = 'source-over'; f.stSparks = sp.filter(s => s.l > 0 && s.y > 0);
      });
    }
    if (alive && !still) fireRaf = requestAnimationFrame(burn); else if (!still && fires.some(f => f.isConnected)) later(700);
  }
  let fireT = 0; const seen = f => { const r = f.getBoundingClientRect(); return r.bottom > -20 && r.top < innerHeight + 20; };
  const later = ms => { if (!fireT) fireT = setTimeout(() => { fireT = 0; if (!fireRaf) fireRaf = requestAnimationFrame(burn); }, ms); };

  /* ---------- 4. Cục tuyết: kéo trái phải để lăn to dần ---------- */
  const HOSTS = '.stux-glass-card,.stst-card,.stux-progress-card,.stux-stat-card,.stux-hero,.stpro-card,.stn-hero,.panel,.subj,.mode-card,.dsh-card,.academic-card,.stux-feature-card,.gw-kpi,#stux-topbar';
  const R0 = 7, RMAX = 32;
  const set = (b, x, r, rot) => { b.stX = x; b.stR = r; b.stRot = rot; b.style.setProperty('--x', x.toFixed(1) + 'px'); b.style.setProperty('--r', r.toFixed(1) + 'px'); b.style.setProperty('--rot', rot.toFixed(2) + 'rad'); };
  function makeBall(host, x, r) {
    const b = document.createElement('span'); b.className = 'st-ball st-new'; b.setAttribute('aria-hidden', 'true'); b.append(document.createElement('i'), document.createElement('b'));
    set(b, x, r || R0, 0); const cap = host.querySelector(':scope > .st-cap'); if (cap) cap.after(b); else host.prepend(b); // đặt đầu thẻ để không hỏng quy tắc :last-child
    setTimeout(() => b.classList.remove('st-new'), 520); return b;
  }
  function balls() {
    if (look() !== 'snow') { document.querySelectorAll('.st-ball').forEach(b => b.remove()); return; }
    document.querySelectorAll(HOSTS).forEach((h, i) => {
      if (h.querySelector(':scope > .st-ball') || (h.stSnow && Date.now() < h.stSnow)) return;
      const w = h.offsetWidth; if (w < 120 || !h.querySelector(':scope > .st-cap')) return;
      makeBall(h, w * (.16 + ((i * 37) % 64) / 100), R0 + (i % 3));
    });
  }
  // Đổi cỡ màn hình thì cục tuyết vẫn nằm trên thẻ
  let fit; addEventListener('resize', () => { clearTimeout(fit); fit = setTimeout(() => document.querySelectorAll('.st-ball').forEach(b => { const w = b.parentElement?.offsetWidth; if (w && b.stX > w - b.stR) set(b, Math.max(b.stR, w - b.stR - 8), b.stR, b.stRot); }), 160); });
  /** Vệt trống sau khi cục tuyết lăn qua, rồi tuyết phủ lại dần */
  function bare(host, a, b) {
    const cap = host.querySelector(':scope > .st-cap'); if (!cap) return;
    const z = cap.stZone = cap.stZone ? [Math.min(cap.stZone[0], a), Math.max(cap.stZone[1], b)] : [a, b];
    const m = `linear-gradient(90deg,#000 ${z[0] - 7}px,rgb(0 0 0 / .12) ${z[0]}px,rgb(0 0 0 / .12) ${z[1]}px,#000 ${z[1] + 7}px)`;
    cap.style.webkitMaskImage = cap.style.maskImage = m;
    clearInterval(cap.stHeal);
    cap.stHeal = setInterval(() => {
      z[0] += 1.6; z[1] -= 1.6;
      if (z[0] >= z[1]) { clearInterval(cap.stHeal); cap.stZone = null; cap.style.webkitMaskImage = cap.style.maskImage = ''; return; }
      const g = `linear-gradient(90deg,#000 ${z[0] - 7}px,rgb(0 0 0 / .12) ${z[0]}px,rgb(0 0 0 / .12) ${z[1]}px,#000 ${z[1] + 7}px)`; cap.style.webkitMaskImage = cap.style.maskImage = g;
    }, 90);
  }
  const spray = (b, n, p) => { const q = b.getBoundingClientRect(); window.StudyTFx?.crumbs?.(q.left + q.width / 2, q.top + q.height / 2, n, p); };
  function gone(b, wait) { const h = b.parentElement; if (h) { h.stSnow = Date.now() + wait; setTimeout(balls, wait + 60); } b.remove(); }
  function roll(b, dx) {
    const w = b.parentElement.offsetWidth, from = b.stX, r = Math.min(RMAX, Math.sqrt(b.stR * b.stR + Math.abs(dx) * 1.5));
    const x = from + dx; set(b, x, r, b.stRot + dx / r);
    bare(b.parentElement, Math.max(0, Math.min(from, x) - 3), Math.min(w, Math.max(from, x) + 3));
    return x < -2 || x > w + 2;
  }
  /** Lăn quá mép thẻ thì rơi xuống và vỡ */
  function drop(b, vx) {
    if (calm()) { gone(b, 900); return; }
    const q = b.getBoundingClientRect(), g = b.cloneNode(true); g.classList.remove('st-hold', 'st-new');
    g.style.cssText += `;position:fixed;z-index:2147483001;left:${q.left}px;top:${q.top}px;transform:none;pointer-events:none`; document.body.append(g); gone(b, 1500);
    let y = 0, x = 0, v = -40, rot = b.stRot, t = performance.now();
    const step = n => { const dt = Math.min(.04, (n - t) / 1000); t = n; v += 1500 * dt; y += v * dt; x += vx * dt; rot += vx / b.stR * dt; g.style.transform = `translate(${x}px,${y}px)`; g.style.setProperty('--rot', rot + 'rad');
      if (q.bottom + y >= innerHeight - 4) { spray(g, 14 + b.stR, 1.1); g.remove(); } else requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  let held = null;
  addEventListener('pointerdown', e => {
    if (e.button || look() !== 'snow' || !(e.target instanceof Element)) return;
    let b = e.target.closest('.st-ball');
    if (!b) { // chạm đúng lớp tuyết trên mép thẻ: vo một cục mới ngay chỗ đó
      if (e.pointerType !== 'mouse' || e.target.closest('input,textarea,select,a')) return;
      const h = [...document.querySelectorAll('.st-cap:not(.st-cap-key)')].map(c => c.parentElement).find(h => { const q = h.getBoundingClientRect(); return q.width && e.clientX > q.left && e.clientX < q.right && e.clientY > q.top - 10 && e.clientY < q.top + 7; });
      if (!h || !(e.target === h || h.contains(e.target) || e.target.contains(h))) return;
      const near = document.elementFromPoint(e.clientX, h.getBoundingClientRect().top + 12); if (!near || !h.contains(near)) return;
      h.querySelector(':scope > .st-ball')?.remove(); b = makeBall(h, e.clientX - h.getBoundingClientRect().left, R0);
    }
    e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(b.stRaf);
    held = { b, id: e.pointerId, x: e.clientX, v: 0, t: e.timeStamp }; b.classList.add('st-hold'); root.style.cursor = 'grabbing';
  }, true);
  addEventListener('pointermove', e => {
    if (!held || e.pointerId !== held.id) return;
    const { b } = held; if (!b.isConnected) { held = null; root.style.cursor = ''; return; }
    const dx = e.clientX - held.x; if (!dx) return;
    held.v = .6 * held.v + .4 * dx / Math.max(.008, (e.timeStamp - held.t) / 1000); held.x = e.clientX; held.t = e.timeStamp;
    const over = roll(b, dx);
    if (Math.random() < .25) spray(b, 1, .35);
    if (over) { const v = held.v; release(); drop(b, Math.max(-260, Math.min(260, v))); }
  }, { passive: true });
  function release() { if (!held) return; held.b.classList.remove('st-hold'); held = null; root.style.cursor = ''; eat = Date.now() + 80; }
  let eat = 0; // bỏ cú bấm sinh ra sau khi kéo, để thẻ bên dưới không bị mở
  addEventListener('click', e => { if (Date.now() < eat || (e.target instanceof Element && e.target.closest('.st-ball'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  const up = e => {
    if (!held || e.pointerId !== held.id) return;
    const { b, v: v0, t } = held; release(); if (!b.isConnected) return;
    if (b.stR >= RMAX - .5) { spray(b, 44, 1.3); gone(b, 1600); return; }
    let v = e.timeStamp - t > 90 || calm() ? 0 : Math.max(-900, Math.min(900, v0)), last = performance.now();
    const coast = n => { if (!b.isConnected) return; const dt = Math.min(.04, (n - last) / 1000); last = n; v *= Math.exp(-2.6 * dt); if (Math.abs(v) < 12) return; if (roll(b, v * dt)) { drop(b, v * .5); return; } if (b.stR >= RMAX - .2) { spray(b, 44, 1.3); gone(b, 1600); return; } b.stRaf = requestAnimationFrame(coast); };
    if (v) b.stRaf = requestAnimationFrame(coast);
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  /* ---------- Khởi động ---------- */
  function start() {
    sprite();
    const all = () => { swapPng(); logo(); findFires(); balls(); };
    all();
    const light = () => { if (window.StudyTReal && StudyTReal.busy && StudyTReal.busy()) { setTimeout(light, 1500); return; } lit = true; findFires(); }, // đợi cảnh 3D dựng xong, hai bên cùng gọi card màn hình là trang khựng
      idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 500);
    const soon = () => setTimeout(() => idle(light), 5000); if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
    let q = 0; new MutationObserver(() => { if (!q) q = setTimeout(() => { q = 0; all(); }, 140); }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(() => { logo(); balls(); fires.forEach(f => { f.dataset.drawn = ''; }); findFires(); }).observe(root, { attributes: true, attributeFilter: ['data-st-look', 'data-theme', 'data-st-fx', 'style'] });
    document.addEventListener('visibilitychange', findFires);
    addEventListener('studyt:look', () => { setTimeout(balls, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
