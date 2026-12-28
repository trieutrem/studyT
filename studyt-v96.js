/* StudyT v96 — menu và tiện ích theo Mech Solver AI:
   menu trái thu gọn còn cột biểu tượng (rê chuột thì mở), mũi tên nhóm đồng bộ, Không gian mở danh sách,
   bản điện thoại (gom nút vào menu, bảng thành thẻ, thanh nút dưới, bảng trượt từ dưới lên),
   bảng lệnh Ctrl+K, chuyển trang phóng từ thẻ, xem toàn màn hình, khung chờ, trang trống có hình, màn hình mở đầu,
   hướng dẫn lần đầu, huy hiệu luyện tập, ảnh kết quả để chia sẻ, kính lúp chữ, lời giải hiện như trang vở,
   tải lại trang thì về đúng chỗ đang xem. */
(function () {
  'use strict';
  if (window.__stV96) return; window.__stV96 = true;
  if (window.top !== window && !document.getElementById('homeTabs')) return;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (_) {} };
  const sget = k => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const sput = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const calm = () => (window.StudyTFx && StudyTFx.calm) ? StudyTFx.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 700px)');
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  const visible = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    menu: '<path d="M4 12h16M4 6h16M4 18h16"/>', full: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
    shrink: '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>', books: '<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>'
  };

  /* ================= Menu trái ================= */
  const nav = () => $('nav#homeTabs');
  /** Mũi tên của nhóm Học tập dùng cùng kiểu với Thông tin chung và Khác */
  function chevrons() {
    const n = nav(); if (!n) return;
    for (const b of $$(':scope > button', n).filter(x => x.nextElementSibling && x.nextElementSibling.classList.contains('nv-subs') && !x.nextElementSibling.classList.contains('st-room-subs'))) {
      if (!b.classList.contains('st-grp')) b.classList.add('st-grp'); // ghi lại y như cũ vẫn bị tính là thay đổi, tick() sẽ tự gọi mình mãi
      if (!b.querySelector('.study-other-chevron')) { const c = document.createElement('span'); c.className = 'study-other-chevron st-chev'; c.setAttribute('aria-hidden', 'true'); b.append(c); }
      const open = visible(b.nextElementSibling);
      if (b.classList.contains('st-open') !== open) b.classList.toggle('st-open', open); if (b.getAttribute('aria-expanded') !== String(open)) b.setAttribute('aria-expanded', String(open));
    }
    for (const g of $$(':scope > .study-other', n)) {
      const t = g.querySelector('.study-other-toggle'), items = g.querySelector('.study-other-items');
      if (t && items && t.classList.contains('st-open') !== visible(items)) t.classList.toggle('st-open');
    }
  }

  /** Không gian: mở danh sách ngay trong menu thay cho hộp chọn */
  let roomBusy = false;
  /* v102: sáu phòng 3D nằm trong Không gian học tập, ở đây chỉ dùng cho ô tìm kiếm */
  const R3 = [['exam', 'Phòng thi', '<path d="M4 5h16v10H4zM9 20h6M12 15v5"/>'], ['lib', 'Thư viện 3D', '<path d="M4 4v16M9 4v16M13 5l5 15M4 20h16"/>'], ['cafe', 'Quán cà phê học đêm', '<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2.5 2.5 0 0 1 0 5h-2M9 3v3M12 3v3"/>'], ['palace', 'Cung điện ký ức', '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>'], ['line', 'Dòng thời gian 3D', '<path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="16" cy="12" r="2"/>'], ['talk', 'Phòng thuyết trình', '<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/>']];
  function roomList() {
    const n = nav(), entry = n && $(':scope > .room-entry', n); if (!entry) return;
    if (!entry.querySelector('.st-chev')) { const c = document.createElement('span'); c.className = 'study-other-chevron st-chev'; c.setAttribute('aria-hidden', 'true'); entry.append(c); }
    let list = entry.nextElementSibling;
    if (!list || !list.classList.contains('st-room-subs')) {
      list = document.createElement('div'); list.className = 'nv-subs st-room-subs'; list.hidden = true;
      list.innerHTML = `<button type="button" data-room="study"><span class="ic">${svg(IC.books)}</span><span>Không gian học tập</span></button><button type="button" data-room="english"><span class="ic">${svg(IC.globe)}</span><span>Không gian tiếng Anh</span></button>`;
      entry.after(list);
      list.addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (b) { e.stopPropagation(); openRoom(b.dataset.room); if (phone.matches) document.body.classList.remove('st-sidebar-drawer-open'); } });
    }
    entry.classList.toggle('st-open', !list.hidden); entry.setAttribute('aria-expanded', String(!list.hidden));
  }
  /** Mở một không gian. Tiếng Anh chỉ tải tệp khi mở lần đầu (studyt-boost.js) */
  function openRoom(kind) {
    if (roomBusy) return; roomBusy = true; setTimeout(() => { roomBusy = false; saveWhere(); }, 400);
    const run = () => { if (kind.startsWith('3d:')) { if (window.StudyTTools) window.StudyTTools.room(kind.slice(3)); } else if (kind === 'english') window.StudySpaces.openEnglish(); else if (window.StudyTPro) window.StudyTPro.open('today'); };
    if (kind === 'english' && window.StudyTGate) window.StudyTGate('english', run); else run();
  }
  document.addEventListener('click', e => {
    const entry = e.target instanceof Element && e.target.closest('nav#homeTabs > .room-entry');
    if (!entry || entry.dataset.stReplay) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const list = entry.nextElementSibling;
    if (list && list.classList.contains('st-room-subs')) {
      if (document.body.classList.contains('st-sidebar-collapsed') && !$('nav#homeTabs').classList.contains('st-peek')) { openRoom('study'); return; }
      list.hidden = !list.hidden; list.classList.toggle('show', !list.hidden); roomList();
    }
  }, true);

  /** Nút thu gọn kiểu Mech: một mấu nhỏ ở mép menu. Thu gọn thì còn cột biểu tượng, rê chuột vào thì menu mở ra tạm */
  let tab;
  function sideTab() {
    const n = nav(), old = $('#study-sidebar-toggle'); if (!n || !old) return;
    if (!tab) {
      tab = document.createElement('button'); tab.type = 'button'; tab.className = 'st-sidetab';
      tab.addEventListener('click', () => { n.classList.remove('st-peek'); old.click(); paintTab(); follow(); });
      document.body.append(tab);
      /* v99: mấu dính liền mép menu. Rê từ menu sang mấu thì menu vẫn mở, không co lại giữa chừng */
      const shut = () => { if (n.matches(':hover') || tab.matches(':hover')) return; n.classList.remove('st-peek'); paintTab(); follow(); };
      n.addEventListener('mouseenter', () => { if (document.body.classList.contains('st-sidebar-collapsed') && !phone.matches) { n.classList.add('st-peek'); paintTab(); follow(); } });
      n.addEventListener('mouseleave', () => setTimeout(shut, 60));
      tab.addEventListener('mouseleave', () => setTimeout(shut, 60));
      n.addEventListener('transitionend', placeTab);
      addEventListener('resize', placeTab);
      new MutationObserver(() => { paintTab(); follow(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    paintTab(); placeTab();
  }
  function paintTab() {
    if (!tab) return;
    // Mũi tên chỉ hướng menu sẽ chạy: đang rộng thì sang trái, đang hẹp thì sang phải; đang mở tạm thì là ghim
    const slim = document.body.classList.contains('st-sidebar-collapsed'), peek = slim && !!nav()?.classList.contains('st-peek');
    const at = peek ? 'pin' : slim ? 'right' : 'left', l = peek ? 'Ghim menu mở' : slim ? 'Mở rộng menu' : 'Thu gọn menu';
    if (tab.dataset.at === at) return;
    tab.dataset.at = at;
    tab.innerHTML = svg(IC[at], 16); tab.title = l; tab.setAttribute('aria-label', l); tab.setAttribute('aria-expanded', String(!slim));
  }
  /** Trong lúc menu đang co giãn thì từng khung hình đặt mấu đúng vào mép menu */
  let folEnd = 0, folOn = 0;
  function follow() { folEnd = performance.now() + 420; placeTab(); if (folOn) return; const step = () => { placeTab(); folOn = performance.now() < folEnd ? requestAnimationFrame(step) : 0; }; folOn = requestAnimationFrame(step); }
  function placeTab() {
    const n = nav(); if (!tab || !n) return;
    const r = n.getBoundingClientRect();
    const show = document.body.classList.contains('authed') && !phone.matches && r.width > 0 && visible(n);
    tab.hidden = !show;
    if (show) tab.style.left = (r.right - 1).toFixed(2) + 'px';
  }

  /* ================= Bản điện thoại ================= */
  let more, duoi;
  function phoneBar() {
    const bar = $('#stux-topbar'); if (!bar) return;
    if (!more) {
      more = document.createElement('button'); more.type = 'button'; more.className = 'v92-ic stux-tool-btn st-morebtn'; more.innerHTML = svg(IC.more); more.title = 'Thêm'; more.setAttribute('aria-label', 'Thêm');
      more.addEventListener('click', e => { e.stopPropagation(); openMore(); });
    }
    const avatar = bar.lastElementChild;
    if (!bar.contains(more)) { if (avatar) avatar.before(more); else bar.append(more); }
    if (!duoi) {
      duoi = document.createElement('nav'); duoi.className = 'st-duoi'; duoi.setAttribute('aria-label', 'Điều hướng nhanh');
      duoi.innerHTML = [['home', 'Trang chủ', IC.house], ['pr', 'Bài ôn', IC.book], ['exam', 'Kỳ thi', IC.target], ['menu', 'Menu', IC.menu]]
        .map(([p, l, i]) => `<button type="button" data-go="${p}"><span>${svg(i, 20)}</span>${l}</button>`).join('');
      duoi.addEventListener('click', e => {
        const b = e.target.closest('[data-go]'); if (!b) return;
        if (b.dataset.go === 'menu') { $('#study-sidebar-toggle')?.click(); return; }
        const t = $(`nav#homeTabs button[data-p="${b.dataset.go}"]`); if (t) t.click();
        setTimeout(paintDuoi, 60);
      });
      document.body.append(duoi);
    }
    paintDuoi();
  }
  function paintDuoi() {
    if (!duoi) return;
    const on = $('#landingView .home-pane.on')?.dataset.pane;
    $$('[data-go]', duoi).forEach(b => b.setAttribute('aria-current', String(b.dataset.go === on && !visible($('#stpro-shell')))));
  }
  /** Bảng "Thêm" trên điện thoại: giao diện, giảm hiệu ứng, ngôn ngữ */
  function openMore() {
    closeSheets();
    const lang = $('#stux-topbar select');
    const s = sheet('Thêm');
    s.body.innerHTML = `<button type="button" class="st-sheet-row" data-do="look">${svg('<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>')}<span>Giao diện và màu</span></button>` +
      `<button type="button" class="st-sheet-row" data-do="low" role="switch" aria-checked="${root.dataset.stFx === 'low'}">${svg('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>')}<span>Giảm hiệu ứng</span><em class="st-tog"></em></button>` +
      `<button type="button" class="st-sheet-row" data-do="find">${svg(IC.search)}<span>Tìm trang</span></button>` +
      (lang ? '<label class="st-sheet-row st-sheet-lang"><span>Ngôn ngữ</span></label>' : '');
    if (lang) { const holder = s.body.querySelector('.st-sheet-lang'); const mark = document.createComment('lang'); lang.before(mark); holder.append(lang); s.onclose = () => mark.replaceWith(lang); }
    s.body.addEventListener('click', e => {
      const b = e.target.closest('[data-do]'); if (!b) return;
      if (b.dataset.do === 'low') { StudyTFx.setLow(root.dataset.stFx !== 'low'); b.setAttribute('aria-checked', String(root.dataset.stFx === 'low')); return; }
      closeSheets();
      if (b.dataset.do === 'look') setTimeout(() => $('#stux-topbar .st-lookbtn')?.click(), 30);
      if (b.dataset.do === 'find') palette();
    });
  }
  /** Bảng trượt từ dưới lên (điện thoại) hoặc hộp giữa màn hình (máy tính) */
  function sheet(title) {
    const wrap = document.createElement('div'); wrap.className = 'st-sheet-wrap';
    wrap.innerHTML = `<div class="st-sheet" role="dialog" aria-modal="true" aria-label="${title}"><i class="st-sheet-grip" aria-hidden="true"></i><p class="st-sheet-h">${title}</p><div class="st-sheet-b"></div></div>`;
    document.body.append(wrap);
    const api = { el: wrap, body: wrap.querySelector('.st-sheet-b'), onclose: null };
    wrap.addEventListener('click', e => { if (e.target === wrap) closeSheets(); });
    wrap._api = api;
    return api;
  }
  function closeSheets() { $$('.st-sheet-wrap').forEach(w => { w._api?.onclose?.(); w.remove(); }); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.st-sheet-wrap')) closeSheets(); });

  /** Bảng trên điện thoại thành thẻ: mỗi ô mang tên cột của nó */
  function cardTables() {
    for (const t of $$('#landingView table, #stpro-shell table')) {
      if (t.dataset.stCards === String(t.rows.length)) continue;
      const head = t.tHead ? [...t.tHead.rows[0].cells].map(c => c.textContent.trim()) : [];
      if (!head.length) continue;
      t.classList.add('st-cards');
      for (const tb of t.tBodies) for (const r of tb.rows) [...r.cells].forEach((c, i) => { if (head[i] && !c.dataset.label) c.dataset.label = head[i]; });
      t.dataset.stCards = String(t.rows.length);
    }
  }

  /* ================= Bảng lệnh Ctrl+K ================= */
  function entries() {
    const out = [], seen = new Set(), n = nav();
    const add = (name, group, run, extra = '') => { const k = group + '|' + name; if (!name || seen.has(k)) return; seen.add(k); out.push({ name, group, run, key: norm(name + ' ' + group + ' ' + extra) }); };
    if (n) for (const b of $$('button', n)) {
      if (b.closest('.study-sidebar-header') || b.classList.contains('room-entry') || b.classList.contains('study-other-toggle') || b.classList.contains('st-grp') || b.closest('.st-room-subs')) continue;
      const name = (b.querySelector('span:not(.ic)')?.textContent || b.textContent).trim().replace(/\s+/g, ' ');
      const grp = b.closest('.nv-subs') ? 'Học tập' : b.closest('.study-other') ? (b.closest('.study-other').querySelector('.study-other-label')?.textContent.trim() || 'Khác') : b.closest('.study-settings-nav') ? 'Cài đặt' : 'Trang';
      add(name, grp, () => b.click());
    }
    add('Không gian học tập', 'Không gian', () => openRoom('study'), 'so tay the nho tap trung hoc nhom');
    add('Không gian tiếng Anh', 'Không gian', () => openRoom('english'), 'english'); if (window.StudyTTools) R3.forEach(([id, t]) => add(t, 'Không gian', () => openRoom('3d:' + id), 'phong 3d'));
    if (window.StudyTFx) {
      [['light', 'Sáng'], ['dark', 'Tối'], ['snow', 'Tuyết'], ['blue', 'Bản vẽ'], ['chalk', 'Bảng phấn'], ['tet', 'Tết']].forEach(([id, l]) => add('Giao diện ' + l, 'Giao diện', () => StudyTFx.setLook(id), 'theme'));
      add(root.dataset.stFx === 'low' ? 'Bật lại đủ hiệu ứng' : 'Giảm hiệu ứng', 'Giao diện', () => StudyTFx.setLow(root.dataset.stFx !== 'low'));
    }
    add('Xem lại hướng dẫn', 'Trợ giúp', () => tour(true), 'tour');
    return out;
  }
  function palette() {
    if ($('.st-cmd')) return;
    const list = entries();
    const w = document.createElement('div'); w.className = 'st-cmd-wrap';
    w.innerHTML = `<div class="st-cmd" role="dialog" aria-modal="true" aria-label="Tìm trang"><label class="st-cmd-in">${svg(IC.search)}<input type="text" placeholder="Tìm trang, tài liệu, ghi chú, thẻ, câu sai" aria-label="Tìm trang" autocomplete="off"><kbd>Esc</kbd></label><div class="st-cmd-list" role="listbox"></div></div>`;
    document.body.append(w);
    const inp = w.querySelector('input'), box = w.querySelector('.st-cmd-list');
    let hits = [], at = 0;
    const draw = () => {
      const q = norm(inp.value), words = q.split(' ').filter(Boolean);
      hits = list.filter(x => words.every(t => x.key.includes(t))).slice(0, 40);
      if (window.StudyTTools && StudyTTools.find) { try { hits = hits.concat(StudyTTools.find(inp.value)); } catch (_) {} }
      at = Math.min(at, Math.max(0, hits.length - 1));
      let g = '';
      box.innerHTML = hits.length ? hits.map((x, i) => (x.group !== g ? `<p class="st-cmd-g">${g = x.group}</p>` : '') + `<button type="button" role="option" data-i="${i}" aria-selected="${i === at}">${esc(x.name)}</button>`).join('') : '<p class="st-cmd-none">Không tìm thấy gì khớp.</p>';
      box.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    };
    const go = i => { const x = hits[i]; close(); if (x) setTimeout(x.run, 10); };
    const close = () => w.remove();
    inp.addEventListener('input', () => { at = 0; draw(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); at = Math.min(hits.length - 1, at + 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(0, at - 1); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(at); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    box.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
    w.addEventListener('pointerdown', e => { if (e.target === w) close(); });
    draw(); inp.focus();
  }
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k' && document.body.classList.contains('authed')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if ($('.st-cmd')) $('.st-cmd-wrap').remove(); else palette();
    }
  }, true);

  /* ================= Chuyển trang phóng từ thẻ vừa bấm ================= */
  let morphReplay = false;
  document.addEventListener('click', e => {
    if (morphReplay || !(e.target instanceof Element)) return;
    const btn = e.target.closest('#stux-dashboard [data-stux-action]');
    if (!btn || btn.dataset.stuxAction === 'theme' || btn.dataset.stuxAction === 'pro' || !document.startViewTransition || calm()) return;
    const card = btn.closest('.stux-glass-card,.stux-stat-card,.stst-card,.stux-progress-card,.stux-task') || btn;
    const before = $('#landingView .home-pane.on');
    e.preventDefault(); e.stopImmediatePropagation();
    root.dataset.stMorph = '';
    card.style.viewTransitionName = 'st-morph';
    let v;
    try {
      v = document.startViewTransition(() => {
        card.style.viewTransitionName = '';
        morphReplay = true; try { btn.click(); } finally { morphReplay = false; }
        const now = $('#landingView .home-pane.on');
        if (now && now !== before) now.style.viewTransitionName = 'st-morph';
        StudyTFx?.flip?.();
      });
    } catch (_) { card.style.viewTransitionName = ''; delete root.dataset.stMorph; morphReplay = true; try { btn.click(); } finally { morphReplay = false; } return; }
    v.finished.finally(() => { delete root.dataset.stMorph; $$('#landingView .home-pane').forEach(p => { if (p.style.viewTransitionName === 'st-morph') p.style.viewTransitionName = ''; }); saveWhere(); });
  }, true);

  /* ================= Xem toàn màn hình cho biểu đồ ================= */
  function fullButtons() {
    for (const card of $$('#landingView :is(.stux-glass-card,.dsh-card,.stpro-card,.panel), #stpro-shell :is(.stpro-card,.panel)')) {
      if (card.querySelector(':scope > .st-fullbtn')) continue;
      const fig = [...card.querySelectorAll('canvas, svg')].find(x => !x.closest('button') && x.getBoundingClientRect().width > 220 && x.getBoundingClientRect().height > 120 && !x.classList.contains('st-fx-back'));
      if (!fig) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'st-fullbtn'; b.innerHTML = svg(IC.full, 16); b.title = 'Xem toàn màn hình'; b.setAttribute('aria-label', 'Xem toàn màn hình');
      b.addEventListener('click', e => { e.stopPropagation(); toggleFull(card, b); });
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      card.append(b);
    }
  }
  function toggleFull(card, b) {
    const on = document.fullscreenElement === card || card.classList.contains('st-full');
    if (on) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); card.classList.remove('st-full'); delete root.dataset.stFull; }
    else if (card.requestFullscreen) card.requestFullscreen().catch(() => { card.classList.add('st-full'); root.dataset.stFull = ''; });
    else { card.classList.add('st-full'); root.dataset.stFull = ''; }
    setTimeout(() => { const now = document.fullscreenElement === card || card.classList.contains('st-full'); b.innerHTML = svg(now ? IC.shrink : IC.full, 16); b.title = now ? 'Thoát toàn màn hình' : 'Xem toàn màn hình'; dispatchEvent(new Event('resize')); }, 120);
  }
  document.addEventListener('fullscreenchange', () => { $$('.st-fullbtn').forEach(b => { const c = b.parentElement, now = document.fullscreenElement === c; b.innerHTML = svg(now ? IC.shrink : IC.full, 16); }); dispatchEvent(new Event('resize')); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.st-full').forEach(c => c.classList.remove('st-full')); delete root.dataset.stFull; } });

  /* ================= Khung chờ và trang trống có hình ================= */
  const EMPTY_ART = '<svg class="st-empty-art" viewBox="0 0 120 84" aria-hidden="true"><ellipse cx="60" cy="78" rx="38" ry="4" fill="currentColor" opacity=".1"/><g class="st-empty-bob"><path d="M60 22C48 15 32 15 20 19v46c12-4 28-4 40 3 12-7 28-7 40-3V19c-12-4-28-4-40 3z" fill="var(--m-card,#fff)" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M60 22v46" stroke="currentColor" stroke-width="2.2"/><path d="M28 31c7-2 15-2 22 1M28 41c7-2 15-2 22 1M70 32c7-3 15-3 22-1M70 42c7-3 15-3 22-1" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".45"/></g><g class="st-empty-pen"><path d="M92 6l8 8-22 22-10 2 2-10z" fill="var(--m-pri,#2563eb)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></g><circle class="st-empty-spark" cx="22" cy="10" r="2.5" fill="var(--m-pri,#2563eb)"/><circle class="st-empty-spark st-d2" cx="104" cy="40" r="2" fill="var(--m-pri,#2563eb)"/></svg>';
  function empties() {
    for (const el of $$('.stux-empty, .stpro-empty, #landingView .empty')) {
      const t = el.textContent.trim();
      const loading = /^(đang tải|loading)/i.test(t);
      if (el.classList.contains('st-skel') !== loading) el.classList.toggle('st-skel', loading);
      if (!loading && !el.querySelector('.st-empty-art') && el.offsetWidth > 140) el.insertAdjacentHTML('afterbegin', EMPTY_ART);
    }
  }

  /* ================= Màn hình mở đầu: chỉ lần đầu vào trang ================= */
  function splash() {
    if (get('st_splash') || calm()) return;
    put('st_splash', '1');
    const logo = $('.stux-brand img, #homeTabs .study-sidebar-header img, link[rel="icon"]');
    const src = logo ? (logo.src || logo.href) : '';
    const s = document.createElement('div'); s.className = 'st-splash'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<div class="st-splash-in">${src ? `<img src="${src}" alt="">` : ''}<b>${'StudyT'.split('').map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</b><span>Mỗi bước tiến, một con người</span></div>`;
    document.body.append(s);
    setTimeout(() => s.classList.add('st-out'), 1500);
    setTimeout(() => s.remove(), 2100);
    s.addEventListener('click', () => s.remove());
  }

  /* ================= Hướng dẫn lần đầu ================= */
  function tour(force) {
    if ((!force && get('st_tour_done')) || $('.st-tour')) return;
    const steps = [
      [phone.matches ? '#stux-topbar .stux-search-trigger' : '#stux-topbar .stux-search-trigger', 'Tìm nhanh', 'Tìm đề thi, tài liệu, ghi chú. Trên máy tính nhấn Ctrl+K để nhảy thẳng tới một trang.'],
      ['nav#homeTabs > button.st-grp', 'Học tập', 'Bài ôn, kỳ thi, phân tích, thời khóa biểu đều nằm trong nhóm này.'],
      ['nav#homeTabs > .room-entry', 'Không gian', 'Mở Không gian học tập hoặc Không gian tiếng Anh ngay trong menu.'],
      [phone.matches ? '#stux-topbar .st-morebtn' : '#stux-topbar .st-lookbtn', 'Giao diện', 'Đổi giao diện, màu nhấn, tự ghép giao diện riêng, bật giảm hiệu ứng khi máy chạy chậm.'],
      [phone.matches ? '.st-duoi' : '.st-sidetab', phone.matches ? 'Thanh nút dưới' : 'Thu gọn menu', phone.matches ? 'Bốn nút lớn bấm bằng ngón cái, khỏi mở menu.' : 'Thu gọn menu còn cột biểu tượng. Rê chuột vào là menu mở ra.']
    ].filter(([s]) => visible($(s)));
    if (!steps.length) return;
    let i = 0;
    const hole = document.createElement('div'); hole.className = 'st-tour';
    hole.innerHTML = '<i class="st-tour-hole"></i><div class="st-tour-tip" role="dialog" aria-live="polite"><p class="st-tour-n"></p><b></b><p class="st-tour-t"></p><div class="st-tour-a"><button type="button" class="st-tour-skip">Bỏ qua</button><button type="button" class="st-tour-next primary">Tiếp</button></div></div>';
    document.body.append(hole);
    const h = hole.querySelector('.st-tour-hole'), tip = hole.querySelector('.st-tour-tip');
    const end = () => { put('st_tour_done', '1'); hole.remove(); removeEventListener('resize', show); };
    const show = () => {
      const [sel, title, text] = steps[i], el = $(sel); if (!el) { end(); return; }
      const r = el.getBoundingClientRect(), pad = 6;
      Object.assign(h.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
      tip.querySelector('.st-tour-n').textContent = `Bước ${i + 1} trên ${steps.length}`;
      tip.querySelector('b').textContent = title; tip.querySelector('.st-tour-t').textContent = text;
      tip.querySelector('.st-tour-next').textContent = i === steps.length - 1 ? 'Xong' : 'Tiếp';
      const tw = Math.min(300, innerWidth - 24), below = r.bottom + 14 + 170 < innerHeight;
      tip.style.width = tw + 'px';
      tip.style.left = Math.round(Math.max(12, Math.min(innerWidth - tw - 12, r.left + r.width / 2 - tw / 2))) + 'px';
      tip.style.top = Math.round(below ? r.bottom + 14 : Math.max(12, r.top - 14 - tip.offsetHeight)) + 'px';
      if (r.right < 260 && r.top > 60 && !phone.matches) { tip.style.left = Math.round(r.right + 16) + 'px'; tip.style.top = Math.round(Math.max(12, r.top - 10)) + 'px'; }
    };
    hole.querySelector('.st-tour-skip').onclick = end;
    hole.querySelector('.st-tour-next').onclick = () => { if (++i >= steps.length) end(); else show(); };
    addEventListener('resize', show);
    show();
  }

  /* ================= Huy hiệu luyện tập và pháo giấy ================= */
  const BADGES = [5, 10, 20];
  function confetti(from) {
    if (calm()) return;
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); if (!g) return;
    const k = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * k; cv.height = H * k; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483003;pointer-events:none';
    document.body.append(cv); g.scale(k, k);
    const cs = getComputedStyle(root), colors = [cs.getPropertyValue('--m-pri').trim() || '#2563eb', '#f47230', '#22c55e', '#f5c84c', '#a78bfa'];
    const b = from && from.getBoundingClientRect(), x0 = b ? b.left + b.width / 2 : W / 2, y0 = b ? Math.min(H * 0.8, Math.max(H * 0.25, b.top)) : H * 0.6;
    const bits = Array.from({ length: W < 640 ? 50 : 80 }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, v = 330 + Math.random() * 420; return { x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, w: 5 + Math.random() * 5, s: (Math.random() - 0.5) * 12, c: colors[i % colors.length] }; });
    const t0 = performance.now(); let last = t0;
    const step = now => {
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (t > 3 || calm()) { cv.remove(); return; }
      g.clearRect(0, 0, W, H); g.globalAlpha = Math.min(1, (3 - t) / 0.8);
      for (const p of bits) { p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.s * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 1.7)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 3, p.w, p.w / 1.5); g.restore(); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function badgeToast(n) {
    const t = document.createElement('div'); t.className = 'st-badge'; t.setAttribute('role', 'status');
    t.innerHTML = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M16 4h16l-4 14h-8z" fill="#c8102e"/><path d="M20 4h8l-2 14h-4z" fill="#f2cc6b"/><circle cx="24" cy="30" r="14" fill="#f5c84c" stroke="#b98325" stroke-width="2.5"/><text x="24" y="35.5" text-anchor="middle" font-size="14" font-weight="800" fill="#6b3a10" font-family="Saira,system-ui">${n}</text></svg><span><b>Huy hiệu mới: ${n} câu đúng liên tiếp</b><small>Giữ phong độ nhé.</small></span>`;
    document.body.append(t);
    setTimeout(() => t.classList.add('st-out'), 4200); setTimeout(() => t.remove(), 4800);
    confetti(t);
  }
  function hookSubmit() {
    if (typeof window.submitSession !== 'function' || window.submitSession.__st) return;
    const orig = window.submitSession;
    const wrapped = function () {
      const r = orig.apply(this, arguments);
      try {
        // currentSession là biến chung của trang chính; câu nào đúng có q.lastCorrect
        const list = typeof currentSession !== 'undefined' && typeof sessionSubmitted !== 'undefined' && sessionSubmitted ? currentSession : null; // eslint-disable-line no-undef
        if (list && list.length) {
          let run = +get('st_streak') || 0; const got = JSON.parse(get('st_badges') || '[]'); const fresh = [];
          for (const q of list) { run = q.lastCorrect ? run + 1 : 0; for (const n of BADGES) if (run === n && !got.includes(n)) { got.push(n); fresh.push(n); } }
          put('st_streak', String(run)); put('st_badges', JSON.stringify(got));
          fresh.forEach((n, i) => setTimeout(() => badgeToast(n), 600 + i * 1800));
        }
        shareButton();
      } catch (_) {}
      return r;
    };
    wrapped.__st = true;
    window.submitSession = wrapped;
  }

  /* ================= Ảnh kết quả để chia sẻ (1200 x 630, vừa Facebook và Zalo) ================= */
  function shareButton() {
    const res = $('#result'); if (!res || res.querySelector('.st-sharebtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'secondary st-sharebtn'; b.innerHTML = svg(IC.image, 16) + '<span>Tải ảnh kết quả</span>';
    b.addEventListener('click', () => shareImage(b));
    const retry = $('#retryWrong', res); if (retry) retry.after(b); else res.append(b);
  }
  async function shareImage(btn) {
    const r = typeof lastSessionResult !== 'undefined' ? lastSessionResult : null; // eslint-disable-line no-undef
    const score = $('#score')?.textContent.trim() || (r ? r.score.toFixed(1) + '/10' : '');
    const line = r ? `Đúng ${r.correct} trên ${r.total} câu` : ($('#resultText')?.textContent.trim() || '');
    const subj = ($('#sessionSubject, #subjectName, .session-title, #practiceTitle')?.textContent || '').trim().slice(0, 60);
    const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    try { await document.fonts.load('700 40px Saira'); } catch (_) {}
    const cs = getComputedStyle(root), pri = cs.getPropertyValue('--m-pri').trim() || '#2563eb';
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#05070c'); bg.addColorStop(1, '#101a33'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(150,180,230,.12)'; g.lineWidth = 1;
    for (let x = 0; x <= W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const glow = g.createRadialGradient(860, 300, 20, 860, 300, 330); glow.addColorStop(0, pri + '66'); glow.addColorStop(1, 'transparent'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffffff'; g.font = '700 40px Saira, "Be Vietnam Pro", sans-serif'; g.fillText('StudyT', 80, 110);
    g.fillStyle = '#9fb0cc'; g.font = '600 26px "Be Vietnam Pro", sans-serif'; g.fillText('KẾT QUẢ LUYỆN TẬP', 80, 200);
    if (subj) { g.fillStyle = '#dbe5f5'; g.font = '600 34px "Be Vietnam Pro", sans-serif'; g.fillText(subj, 80, 252); }
    g.fillStyle = '#ffffff'; g.font = '800 150px Saira, "Be Vietnam Pro", sans-serif'; g.fillText(score.split('/')[0] || score, 74, 430);
    const sw = g.measureText(score.split('/')[0] || score).width; g.fillStyle = '#9fb0cc'; g.font = '700 56px Saira, sans-serif'; if (score.includes('/')) g.fillText('/' + score.split('/')[1], 84 + sw, 430);
    g.fillStyle = '#dbe5f5'; g.font = '500 32px "Be Vietnam Pro", sans-serif'; g.fillText(line, 80, 500);
    g.fillStyle = '#6f7f9c'; g.font = '500 24px "Be Vietnam Pro", sans-serif'; g.fillText(new Date().toLocaleDateString('vi-VN') + '  ·  itsstudyt.vercel.app', 80, 570);
    // vòng tròn phần trăm đúng
    const pct = r && r.total ? r.correct / r.total : 0, cx = 900, cy = 315;
    g.lineWidth = 26; g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(cx, cy, 150, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = pri; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '800 72px Saira, sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(pct * 100) + '%', cx, cy + 24); g.textAlign = 'left';
    c.toBlob(async blob => {
      if (!blob) return;
      const file = new File([blob], 'studyt-ket-qua.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && phone.matches) { try { await navigator.share({ files: [file], title: 'Kết quả StudyT' }); return; } catch (_) {} }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      if (btn) { const s = btn.querySelector('span'); const t = s.textContent; s.textContent = 'Đã tải ảnh'; setTimeout(() => { s.textContent = t; }, 1800); }
    }, 'image/png');
  }

  /* ================= Lời giải hiện như trang vở, kèm thanh tiến độ ================= */
  let io, rail;
  function notebook() {
    const cards = $$('#questionList [id^="card-"]');
    const review = cards.length >= 3 && cards.some(c => c.querySelector('.answerhint'));
    if (!review) { rail?.remove(); rail = null; return; }
    if (!io) io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.remove('st-cho'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
    for (const c of cards) if (!c.dataset.stVo) { c.dataset.stVo = '1'; c.classList.add('st-vo'); if (!calm() && c.getBoundingClientRect().top > innerHeight) { c.classList.add('st-cho'); io.observe(c); } }
    if (!rail) {
      rail = document.createElement('div'); rail.className = 'st-tiendo'; rail.setAttribute('aria-hidden', 'true');
      rail.innerHTML = '<i><b></b></i><span></span>'; document.body.append(rail);
    }
    paintRail();
  }
  function paintRail() {
    if (!rail) return;
    const cards = $$('#questionList [id^="card-"]'); if (!cards.length || !visible($('#questionList'))) { rail.hidden = true; return; }
    const mid = innerHeight * 0.45; let at = 0;
    cards.forEach((c, i) => { if (c.getBoundingClientRect().top < mid) at = i; });
    rail.hidden = false;
    rail.querySelector('b').style.height = ((at + 1) / cards.length * 100) + '%';
    rail.querySelector('span').textContent = `Câu ${at + 1}/${cards.length}`;
  }
  addEventListener('scroll', () => { if (rail) requestAnimationFrame(paintRail); }, { passive: true });

  /* ================= Kính lúp chữ: giữ tay vào câu hỏi hay đáp án trên điện thoại ================= */
  let lp = 0;
  document.addEventListener('touchstart', e => {
    const el = e.target instanceof Element && e.target.closest('#questionList :is(.option,.answerhint), #questionList [id^="card-"] :is(h3,h4,.qtext,.question-text,p)');
    if (!el) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY;
    clearTimeout(lp);
    lp = setTimeout(() => {
      const t = el.innerText.trim(); if (t.length < 12) return;
      const m = document.createElement('div'); m.className = 'st-lupa'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Phóng to chữ');
      m.innerHTML = '<div></div><small>Chạm để đóng</small>'; m.firstChild.textContent = t;
      m.addEventListener('click', () => m.remove()); document.body.append(m);
      if (navigator.vibrate) navigator.vibrate(8);
    }, 480);
    const cancel = ev => { const p = ev.touches?.[0]; if (!p || Math.hypot(p.clientX - x, p.clientY - y) > 10) clearTimeout(lp); };
    el.addEventListener('touchmove', cancel, { passive: true, once: true });
    el.addEventListener('touchend', () => clearTimeout(lp), { once: true });
  }, { passive: true });

  /* ================= Tải lại trang thì về đúng chỗ đang xem ================= */
  const WHERE = 'st_where';
  /* v98: năm học, môn, chương, tài liệu, bài ôn dở, tự luận do trang chính nhớ và mở lại (window.__stDeep) */
  const deepNow = () => { try { return window.__stDeep ? window.__stDeep.now() : null; } catch (_) { return null; } };
  const deepOpen = w => { try { window.__stDeep.open(w); } catch (e) { console.warn('[StudyT] mở lại chỗ cũ', e); } };
  const dataReady = w => { try { return !!window.__stDeep && window.__stDeep.ready(w); } catch (_) { return false; } };
  const bootEnd = () => { if (window.StudyTBoot) window.StudyTBoot.end(); };
  function until(ok, then, max) { const t0 = Date.now(); (function go() { if (ok() || Date.now() - t0 > max) then(ok()); else setTimeout(go, 60); })(); }
  function whereNow() {
    const eng = $('.ev-app'); if (eng && visible(eng)) return { en: (window.EV && window.EV.cur) || 'home', y: scrollY };
    const deep = deepNow(); if (deep) return { d: deep, y: scrollY };
    const pro = $('#stpro-shell');
    if (pro && visible(pro)) return { pro: $('#stpro-tabs button[aria-selected="true"]')?.dataset.tab || '', y: scrollY, by: Math.round($('#stpro-body')?.scrollTop || 0) };
    const n = nav(), on = $('#landingView .home-pane.on')?.dataset.pane || 'home';
    const btn = n && ($('.nv-subs > button.on', n) || $('.study-other-items > button.on', n) || $(':scope > button.on[data-p]', n));
    return { p: on, t: btn ? btn.textContent.trim() : '', y: scrollY };
  }
  let restored = false, saveT = 0;
  function saveWhere() { if (!restored || !document.body.classList.contains('authed')) return; clearTimeout(saveT); saveT = setTimeout(() => sput(WHERE, whereNow()), 150); }
  addEventListener('scroll', saveWhere, { passive: true });
  addEventListener('pagehide', () => { if (restored) sput(WHERE, whereNow()); });
  document.addEventListener('click', () => setTimeout(saveWhere, 400), true);
  document.addEventListener('visibilitychange', () => { if (document.hidden && restored) sput(WHERE, whereNow()); });
  function restore() {
    if (restored) return;
    const n = nav(); if (!document.body.classList.contains('authed') || !n || !$('#landingView .home-pane.on')) return;
    restored = true;
    const w = sget(WHERE), hash = /^#tu-hoc/.test(location.hash);
    if (document.body.classList.contains('ff-restricted') || (!w && !hash)) { bootEnd(); return; }
    const toY = () => { scrollTo({ top: (w && w.y) || 0, behavior: 'instant' }); const b = w && w.by && $('#stpro-body'); if (b) b.scrollTo({ top: w.by, behavior: 'instant' }); };
    const back = () => { toY(); requestAnimationFrame(() => { toY(); bootEnd(); }); setTimeout(bootEnd, 250); setTimeout(() => { if (w && ((w.y && scrollY < 4) || (w.by && ($('#stpro-body')?.scrollTop || 0) < 4))) toY(); }, 700); };
    const quiet = run => { root.dataset.stRestore = ''; run(); setTimeout(() => root.removeAttribute('data-st-restore'), 600); };
    const proOn = () => $('#stpro-shell') && visible($('#stpro-shell'));
    /* Trang tự học có địa chỉ riêng (#tu-hoc/...) và tự mở lại theo địa chỉ */
    if (hash) {
      let once = false; const show = () => { if (once) return; once = true; mo.disconnect(); back(); };
      const mo = new MutationObserver(() => { if (root.classList.contains('stn-paged')) show(); }); mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      until(proOn, show, 7000); return;
    }
    if (w.d) { until(() => dataReady(w.d), ok => { if (ok) quiet(() => deepOpen(w.d)); setTimeout(back, 60); }, 8000); return; }
    if (w.en && window.StudySpaces) { Promise.resolve(window.StudySpaces.openEnglish(typeof w.en === 'string' ? w.en : undefined)).then(() => setTimeout(back, 120)); return; }
    if (w.pro != null) { if (window.StudyTPro && window.StudyTPro.open) window.StudyTPro.open(w.pro || 'today'); else openRoom('study'); until(proOn, back, 4000); return; }
    if (w.p && w.p !== 'home') {
      const cands = $$(`button[data-p="${w.p}"], button[data-m]`, n).filter(b => b.dataset.p === w.p || b.textContent.trim() === w.t);
      const b = cands.find(x => x.textContent.trim() === w.t) || cands.find(x => x.dataset.p === w.p);
      if (b) quiet(() => b.click());
    }
    setTimeout(back, 90);
  }

  /* ================= Chạy và theo dõi thay đổi ================= */
  function tick() {
    chevrons(); roomList(); sideTab(); phoneBar(); cardTables(); empties(); fullButtons(); notebook(); hookSubmit(); restore();
    if ($('#result') && visible($('#result'))) shareButton();
    if (document.body.classList.contains('authed') && $('#stux-dashboard') && visible($('#stux-dashboard')) && !get('st_tour_done') && !tourT) tourT = setTimeout(() => tour(false), 1800);
  }
  let tourT = 0, pend = 0;
  function init() {
    splash();
    tick();
    new MutationObserver(() => { if (!pend) pend = setTimeout(() => { pend = 0; tick(); paintDuoi(); }, 140); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    phone.addEventListener('change', () => { placeTab(); closeSheets(); });
    window.StudyTV96 = { palette, tour: () => tour(true), share: shareImage, confetti };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
