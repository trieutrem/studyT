/* StudyT Status — đồng bộ "trạng thái học" ra toàn web.
   Một nguồn dữ liệu (Không gian tự học / StudyTPro, đồng bộ Supabase bởi studyt-sync.js) → hiển thị ở:
   · Thẻ "Trạng thái học hôm nay" trên Trang chủ
   · Chấm số trên mục "Không gian tự học" ở thanh bên (thẻ đến hạn + việc hôm nay/quá hạn)
   Tự cập nhật khi: lưu dữ liệu, đồng bộ xong, đổi tab trình duyệt khác, quay lại trang, qua ngày mới. */
(() => {
  'use strict';
  if (window.__studytStatus) return;
  window.__studytStatus = true;

  const DAY = 86400000;
  const dk = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const authed = () => document.body.classList.contains('authed');
  const ready = () => window.StudyTPro && window.StudyTPro.ext && window.StudyTLearn && !window.StudyTPro.admin;

  function snapshot() {
    const P = window.StudyTPro, d = P.ext.live(), s = window.StudyTLearn.stats();
    const t0 = new Date(); t0.setHours(0, 0, 0, 0); const today = dk(t0);
    const tasks = (d.tasks || []).filter(t => !t.done);
    const todayTasks = tasks.filter(t => t.due === today).length;
    const overdue = tasks.filter(t => t.due && t.due < today).length;
    const exam = (d.targets || []).map(x => ({ name: x.name, left: Math.ceil((new Date(x.date + 'T00:00:00') - t0) / DAY) }))
      .filter(x => x.left >= 0).sort((a, b) => a.left - b.left)[0];
    let road = null; try { road = window.StudyTLearn.roadmapToday && window.StudyTLearn.roadmapToday(); } catch (_) {}
    return { ...s, goal: d.goal || 60, todayTasks, overdue, exam, road };
  }

  /* ---------- thẻ trên Trang chủ ---------- */
  let card = null;
  function ensureCard() {
    const hero = document.querySelector('#stux-dashboard .stux-hero') || document.querySelector('.stux-hero');
    if (!hero || !hero.parentNode) return null;
    if (card && card.isConnected && card.previousElementSibling === hero) return card;
    card = el('section', 'stst-card');
    card.setAttribute('aria-label', 'Trạng thái học hôm nay');
    hero.after(card);
    return card;
  }
  const open = tab => { try { window.StudyTPro.open(tab); } catch (_) {} };

  function render() {
    const pending = !authed() || !ready();
    if (pending) { if (card) card.hidden = true; dot(0); return; }
    let s; try { s = snapshot(); } catch (e) { return; }
    dot(s.due + s.todayTasks + s.overdue + (s.road ? s.road.open.length : 0));
    const c = ensureCard(); if (!c) return;
    c.hidden = false;
    const pct = Math.min(1, s.todayMin / s.goal), r = 32, len = 2 * Math.PI * r;
    c.replaceChildren();
    const ring = el('div', 'stst-ring');
    ring.innerHTML = '<svg viewBox="0 0 76 76" aria-hidden="true"><defs><linearGradient id="ststGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#0ea5a4"/></linearGradient></defs>'
      + '<circle class="bg" cx="38" cy="38" r="' + r + '"/><circle class="fg" cx="38" cy="38" r="' + r + '" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '"/></svg>';
    ring.append(el('b', '', Math.round(pct * 100) + '%'));
    ring.title = s.todayMin + ' / ' + s.goal + ' phút hôm nay';
    requestAnimationFrame(() => requestAnimationFrame(() => { const fg = ring.querySelector('.fg'); if (fg) fg.style.strokeDashoffset = len * (1 - pct); }));

    const main = el('div', 'stst-main');
    const h = el('h3', '', 'Trạng thái học hôm nay');
    const live = el('span', 'stst-live'); live.append(el('i'), document.createTextNode('Đồng bộ')); live.title = 'Cập nhật theo Không gian tự học trên mọi thiết bị đã đăng nhập';
    h.append(live);
    const msg = s.todayMin >= s.goal ? 'Đã đạt mục tiêu ' + s.goal + ' phút. Giữ nhịp bằng vài thẻ nhớ nhé!'
      : s.todayMin ? 'Đã học ' + s.todayMin + ' phút, còn ' + (s.goal - s.todayMin) + ' phút nữa là đạt mục tiêu.'
      : 'Chưa có phiên học nào hôm nay — bắt đầu một phiên tập trung nhé.';
    main.append(h, el('p', '', msg));
    const stats = el('div', 'stst-stats');
    const stat = (ic, val, label, tab, cls) => { const b = el('button', 'stst-stat ' + (cls || '')); b.type = 'button'; if (ic === '🔥') { const f = el('span', 'st-fire'); f.dataset.lv = val >= 7 ? 2 : val ? 1 : 0; b.append(f); } else b.append(document.createTextNode(ic + ' ')); b.append(el('b', '', String(val)), document.createTextNode(' ' + label)); b.addEventListener('click', () => open(tab)); stats.append(b); };
    stat('🔥', s.streak, 'ngày liên tiếp', 'progress', s.streak ? 'hot' : '');
    stat('🃏', s.due, 'thẻ đến hạn', 'review');
    stat('✅', s.todayTasks, 'việc hôm nay' + (s.overdue ? ' · ' + s.overdue + ' quá hạn' : ''), 'plan');
    stat('⭐', 'Cấp ' + s.level, '· ' + s.xp + ' XP', 'badges');
    if (s.road) stat('📍', s.road.open.length ? s.road.open.length + ' việc' : '✓', s.road.open.length ? 'lộ trình hôm nay: ' + s.road.open[0].title.slice(0, 40) : 'lộ trình hôm nay đã xong', 'roadmap', s.road.pace.late ? 'hot' : '');
    else if (s.exam) stat('🎯', s.exam.left, 'ngày đến ' + s.exam.name, 'roadmap');
    main.append(stats);

    const act = el('div', 'stst-actions');
    const go = el('button', 'primary', '▶ Tiếp tục học'); go.type = 'button'; go.addEventListener('click', () => open('today'));
    const ai = el('button', 'ghost2', '💡 Phòng học AI'); ai.type = 'button'; ai.addEventListener('click', () => open('room'));
    act.append(go, ai);
    c.append(ring, main, act);
  }

  /* ---------- chấm số trên mục Không gian tự học ---------- */
  function dot(n) {
    const b = document.querySelector('#homeTabs .room-entry .room-dot');
    if (!b) return;
    b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n);
    b.parentNode.title = n ? n + ' việc đang chờ: thẻ đến hạn và việc trong kế hoạch' : '';
  }

  /* ---------- lịch cập nhật ---------- */
  let timer = 0;
  const schedule = () => { clearTimeout(timer); timer = setTimeout(render, 120); };
  addEventListener('studyt:data', schedule);
  // Tab khác của cùng tài khoản vừa lưu → nạp lại (chỉ khi không gian tự học ở tab này đang đóng, tránh mất chữ đang gõ)
  addEventListener('storage', e => {
    const P = window.StudyTPro;
    if (!P || !e.newValue || e.key !== (P.key && P.key())) return;
    const openHere = document.querySelector('#stpro-shell.stpro-open');
    if (!openHere) { try { P.load(JSON.parse(e.newValue), e.key); } catch (_) {} }
    schedule();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  // Bảng điều khiển được vẽ lại bởi các lớp cũ → gắn lại thẻ khi mất
  new MutationObserver(() => { if (authed() && ready() && (!card || !card.isConnected)) schedule(); }).observe(document.body, { childList: true, subtree: true });
  let day = dk(Date.now());
  setInterval(() => { if (dk(Date.now()) !== day) { day = dk(Date.now()); schedule(); } }, 60000);
  let n = 0; const boot = setInterval(() => { if (ready() || ++n > 80) { clearInterval(boot); schedule(); } }, 250);
  window.StudyTStatus = { refresh: render };
})();
