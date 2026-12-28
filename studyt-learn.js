/* StudyT Learn — biến "Sổ tay & thẻ nhớ" thành không gian tự học toàn diện.
   Thêm: Hôm nay · Luyện tập (trắc nghiệm / tự gõ) · Kế hoạch (việc + đếm ngược kỳ thi) · Nhật ký học ·
   Thành tích (XP, cấp độ, huy hiệu) · Âm thanh nền & chế độ Zen cho Tập trung · Tạo thẻ từ ghi chú (cloze).
   Dữ liệu nằm chung trong StudyTPro (đồng bộ bởi studyt-sync.js). */
(() => {
  'use strict';
  if (window.__studytLearn) return;
  window.__studytLearn = true;

  const DAY = 86400000;
  const icon = n => { try { return window.StudyTUI && window.StudyTUI.icon ? window.StudyTUI.icon(n) : ''; } catch (_) { return ''; } };
  const userName = () => { try { return (typeof me !== 'undefined' && me && me.name) ? String(me.name).split(' ').slice(-1)[0] : ''; } catch (_) { return ''; } };
  const dk = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const uid = () => String(Date.now()) + Math.random().toString(16).slice(2, 8);
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  const lev = (a, b) => { if (a === b) return 0; const m = a.length, n = b.length; if (!m || !n) return m || n; let prev = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
  const similar = (a, b) => { a = norm(a); b = norm(b); if (!a || !b) return 0; if (a === b) return 1; return 1 - lev(a, b) / Math.max(a.length, b.length); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtMin = m => m >= 60 ? Math.floor(m / 60) + ' giờ ' + (m % 60 ? (m % 60) + ' phút' : '') : m + ' phút';

  function boot() {
    const P = window.StudyTPro;
    if (!P || !P.ext) return false;
    if (P.admin) return true;
    const E = P.ext, D = () => E.live(), save = () => E.persist();
    const make = (tag, cls, text) => E.make(tag, cls, text);
    const btn = (t, f, c) => E.btn(t, f, c);
    const arr = k => { const d = D(); if (!Array.isArray(d[k])) d[k] = []; return d[k]; };
    const go = id => E.switchTab(id);

    /* ---------- toast & confetti ---------- */
    const toastBox = make('div', 'stn-toasts'); toastBox.setAttribute('aria-live', 'polite'); E.app.append(toastBox);
    function toast(text, kind = '') { const t = make('div', 'stn-toast ' + kind, text); toastBox.append(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100); }
    function confetti() {
      if (reduced()) return;
      const box = make('div', 'stn-confetti');
      const colors = ['#2563eb', '#14b8a6', '#f97362', '#f5b83d', '#22c55e'];
      for (let i = 0; i < 46; i++) { const c = make('i'); c.style.left = Math.random() * 100 + '%'; c.style.background = colors[i % colors.length]; c.style.animationDelay = Math.random() * .35 + 's'; c.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); box.append(c); }
      E.app.append(box); setTimeout(() => box.remove(), 2200);
    }

    /* ---------- thống kê dùng chung ---------- */
    function stats() {
      const d = D(), byDay = {};
      (d.sessions || []).forEach(s => { const k = dk(s.at); byDay[k] = (byDay[k] || 0) + (+s.minutes || 0); });
      const t0 = today0(), rest = new Set(d.rests || []), on = k => byDay[k] || rest.has(k);
      let streak = 0; const c = new Date(t0); if (!on(dk(c))) c.setDate(c.getDate() - 1); while (on(dk(c))) { streak++; c.setDate(c.getDate() - 1); }
      const days = [...new Set([...Object.keys(byDay), ...rest])].sort(); let best = 0, run = 0, prev = null;
      days.forEach(k => { const t = new Date(k + 'T00:00:00'); run = prev && (t - prev) <= DAY * 1.5 ? run + 1 : 1; best = Math.max(best, run); prev = t; });
      const totalMin = (d.sessions || []).reduce((a, s) => a + (+s.minutes || 0), 0);
      const reviews = (d.reviewLog || []).length;
      const tasksDone = (d.tasks || []).filter(t => t.done).length;
      const quizCorrect = (d.quizLog || []).reduce((a, q) => a + (+q.correct || 0), 0);
      const topicsDone = (d.roadmaps || []).reduce((a, r) => a + (r.topics || []).filter(t => t.done).length, 0);
      const fixedMistakes = (d.mistakes || []).filter(m => m.fixedAt).length;
      const questXp = (d.quests || []).reduce((a, q) => a + (+q.xp || 0), 0);
      const xp = questXp + totalMin + reviews * 2 + tasksDone * 5 + topicsDone * 8 + fixedMistakes * 5 + (d.journal || []).length * 10 + quizCorrect + (d.notes || []).length * 3;
      const level = Math.floor(Math.sqrt(xp / 40)) + 1, lvFrom = 40 * (level - 1) ** 2, lvTo = 40 * level ** 2;
      const due = (d.cards || []).filter(x => !x.due || x.due <= Date.now()).length;
      return { byDay, streak, best, totalMin, reviews, tasksDone, quizCorrect, xp, level, lvPct: (xp - lvFrom) / (lvTo - lvFrom), lvLeft: lvTo - xp, due, todayMin: byDay[dk(t0)] || 0 };
    }

    /* ---------- huy hiệu ---------- */
    const BADGES = [
      ['first', '🌱', 'Bước đầu tiên', 'Ghi nhận phiên học đầu tiên', s => [Math.min(1, (D().sessions || []).length), 1]],
      ['streak3', '🔥', 'Lửa nhỏ', 'Học 3 ngày liên tiếp', s => [s.best, 3]],
      ['streak7', '⚡', 'Một tuần bền bỉ', 'Học 7 ngày liên tiếp', s => [s.best, 7]],
      ['streak30', '🏔️', 'Kiên trì 30 ngày', 'Học 30 ngày liên tiếp', s => [s.best, 30]],
      ['focus10', '⏱️', '10 giờ tập trung', 'Tổng 600 phút học', s => [s.totalMin, 600]],
      ['focus50', '🧠', '50 giờ tập trung', 'Tổng 3000 phút học', s => [s.totalMin, 3000]],
      ['rev100', '🃏', 'Trăm lượt ôn', 'Chấm 100 lượt thẻ nhớ', s => [s.reviews, 100]],
      ['rev1000', '🏆', 'Bậc thầy ghi nhớ', 'Chấm 1000 lượt thẻ nhớ', s => [s.reviews, 1000]],
      ['cards100', '📚', 'Bộ sưu tập', 'Sở hữu 100 thẻ nhớ', s => [(D().cards || []).length, 100]],
      ['notes20', '✍️', 'Người ghi chép', 'Viết 20 ghi chú', s => [(D().notes || []).length, 20]],
      ['tasks20', '✅', 'Kỷ luật', 'Hoàn thành 20 việc trong kế hoạch', s => [s.tasksDone, 20]],
      ['journal7', '📔', 'Tự soi', 'Viết 7 trang nhật ký học', s => [(D().journal || []).length, 7]],
      ['perfect', '💯', 'Điểm tuyệt đối', 'Đúng 100% một bài luyện từ 10 câu', s => [(D().quizLog || []).some(q => q.total >= 10 && q.correct === q.total) ? 1 : 0, 1]],
      ['quiz10', '🎯', 'Chăm luyện', 'Hoàn thành 10 bài luyện tập', s => [(D().quizLog || []).length, 10]],
      ['fix10', '🛠️', 'Sửa sai', 'Khắc phục 10 lỗi trong Sổ lỗi sai', s => [(D().mistakes || []).filter(m => m.fixedAt).length, 10]],
      ['roadmap', '🗺️', 'Về đích đề cương', 'Học xong mọi chủ đề của một lộ trình ôn thi', s => [(D().roadmaps || []).some(r => (r.topics || []).length && r.topics.every(t => t.done)) ? 1 : 0, 1]]
    ];
    function checkBadges(silent) {
      const s = stats(), d = D(); d.badges = d.badges || {}; let fresh = [];
      BADGES.forEach(([id, ic, name, , f]) => { const [v, max] = f(s); if (v >= max && !d.badges[id]) { d.badges[id] = new Date().toISOString(); fresh.push(ic + ' ' + name); } });
      if (fresh.length) { save(); if (!silent) { fresh.forEach(n => toast('Mở khoá huy hiệu: ' + n, 'gold')); confetti(); } }
    }

    /* ---------- bố cục: thanh bên ---------- */
    E.app.classList.add('stn-app');
    const side = make('aside', 'stn-side');
    const brand = make('div', 'stn-brand');
    // v76: ảnh đại diện của người dùng thay cho biểu tượng quyển sách
    const logo = make('span', 'stn-logo stn-avatar'); logo.setAttribute('aria-hidden', 'true'); brand.append(logo);
    const bt = make('div'); bt.append(make('strong', '', 'Không gian học tập'), make('small', '', 'StudyT'));
    brand.append(bt);
    let logoSig = '';
    function paintLogo() {
      let id = '', nm = '', av = '';
      try { if (typeof me !== 'undefined' && me) { id = me.id || ''; nm = me.name || me.full_name || me.username || ''; } } catch (_) {}
      try { av = localStorage.getItem('qm_avatar_v1_' + (id || 'guest')) || ''; } catch (_) {}
      const sig = id + '|' + av.length + '|' + av.slice(-24) + '|' + nm;
      if (sig === logoSig) return; logoSig = sig;
      logo.replaceChildren();
      if (av) { const im = new Image(); im.src = av; im.alt = ''; im.decoding = 'async'; logo.append(im); logo.classList.add('has-img'); }
      else { logo.classList.remove('has-img'); logo.textContent = (nm.trim().split(/\s+/).pop() || 'S').charAt(0).toUpperCase(); }
    }
    paintLogo(); setInterval(() => { if (!document.hidden && E.app.isConnected) paintLogo(); }, 3000);
    addEventListener('storage', e => { if (!e.key || e.key.startsWith('qm_avatar_v1_')) paintLogo(); });
    const lvl = make('button', 'stn-level'); lvl.type = 'button'; lvl.addEventListener('click', () => go('badges'));
    side.append(brand, lvl);
    E.app.insertBefore(side, E.app.firstChild);
    side.append(E.tabs);
    const foot = [...E.app.querySelectorAll(':scope > .stpro-row')].pop();
    if (foot) { foot.classList.add('stn-foot'); side.append(foot); }

    // Tiêu đề trang ở thanh trên
    const headTitle = make('div', 'stn-headtitle');
    const hTitle = make('h2', '', ''), hSub = make('small', '', '');
    headTitle.append(hTitle, hSub);
    const headChips = make('div', 'stn-headchips');
    const oldBrand = E.head.firstElementChild;
    if (oldBrand) oldBrand.replaceWith(headTitle);
    const closeBtn = E.head.querySelector('#stpro-close');
    if (closeBtn) { closeBtn.textContent = ''; closeBtn.innerHTML = icon('home') || '⌂'; closeBtn.setAttribute('aria-label', 'Về Trang chủ'); closeBtn.title = 'Về Trang chủ (Esc)'; closeBtn.classList.add('stn-home'); }
    // v71: một nút thu/mở thanh mục bên trái (máy tính: thu gọn để nội dung chiếm toàn màn; điện thoại: trượt danh mục ra)
    const mobile = () => matchMedia('(max-width:900px)').matches;
    const menuBtn = make('button', 'stn-menu'); menuBtn.type = 'button';
    const syncMenuBtn = () => {
      const collapsed = !mobile() && E.app.classList.contains('stn-collapsed');
      const openM = mobile() && E.app.classList.contains('stn-side-open');
      menuBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="' + (collapsed ? 'M14 10l2 2-2 2' : 'M16 10l-2 2 2 2') + '"/></svg>';
      const label = mobile() ? (openM ? 'Đóng danh mục' : 'Mở danh mục') : (collapsed ? 'Hiện thanh mục bên trái' : 'Thu gọn thanh mục – xem toàn màn');
      menuBtn.setAttribute('aria-label', label); menuBtn.title = label;
      menuBtn.setAttribute('aria-expanded', String(mobile() ? openM : !collapsed));
    };
    try { if (localStorage.getItem('studyt_side_collapsed') === '1') E.app.classList.add('stn-collapsed'); } catch (_) {}
    menuBtn.addEventListener('click', () => {
      if (mobile()) E.app.classList.toggle('stn-side-open');
      else { const c = E.app.classList.toggle('stn-collapsed'); try { localStorage.setItem('studyt_side_collapsed', c ? '1' : '0'); } catch (_) {} }
      syncMenuBtn();
    });
    new MutationObserver(syncMenuBtn).observe(E.app, { attributes: true, attributeFilter: ['class'] });
    matchMedia('(max-width:900px)').addEventListener?.('change', syncMenuBtn);
    syncMenuBtn();
    E.head.prepend(menuBtn);
    E.head.insertBefore(headChips, closeBtn || null);

    /* ---------- tab: thêm, đổi tên, sắp xếp, gắn icon ---------- */
    const META = {
      today: ['Hôm nay', 'home', 'Tổng quan và việc nên làm tiếp'],
      room: ['Phòng học AI', 'idea', 'Hỏi gia sư FromtremAI, mở tài liệu, ghi chú theo trang'],
      group: ['Học nhóm', 'users', 'Cùng bấm giờ, trò chuyện và đố nhau theo thời gian thực'],
      review: ['Thẻ nhớ', 'layers', 'Lặp lại ngắt quãng – nhớ lâu, ôn đúng lúc'],
      quiz: ['Luyện tập', 'check', 'Tự kiểm tra bằng trắc nghiệm hoặc tự gõ đáp án'],
      mistakes: ['Sổ lỗi sai', 'bug', 'Mọi câu sai được ghi lại – sửa đúng chỗ hay sai nhất'],
      notebook: ['Sổ tay', 'book', 'Ghi chú, công thức, trích dẫn'],
      study: ['Tập trung', 'clock', 'Pomodoro, âm thanh nền và chế độ Zen'],
      roadmap: ['Lộ trình ôn thi', 'sheet', 'Chia đề cương theo ngày đến kỳ thi, tự xếp lại khi trễ'],
      plan: ['Kế hoạch', 'calendar', 'Việc cần làm và đếm ngược kỳ thi'],
      journal: ['Nhật ký học', 'pin', 'Nhìn lại mỗi ngày để học tốt hơn'],
      progress: ['Tiến độ', 'grid', 'Chuỗi ngày học, bản đồ nhiệt, thời gian theo môn'],
      examlog: ['Kết quả thi', 'clipboard', 'Điểm và chủ đề cần ôn lại'],
      badges: ['Thành tích', 'badge', 'Cấp độ, điểm kinh nghiệm và huy hiệu']
    };
    const GROUPS = [['Học', ['today', 'room', 'group', 'review', 'quiz', 'mistakes', 'notebook', 'study']], ['Tổ chức', ['roadmap', 'plan', 'journal']], ['Theo dõi', ['progress', 'badges']]];
    const panes = {};
    ['today', 'room', 'group', 'quiz', 'mistakes', 'roadmap', 'plan', 'journal', 'badges'].forEach(id => { panes[id] = E.addTab(id, META[id][0]); });
    E.tabs.querySelectorAll('button[data-tab]').forEach(b => { const m = META[b.dataset.tab]; if (!m) return; b.innerHTML = '<span class="stn-ic" aria-hidden="true">' + icon(m[1]) + '</span><span class="stn-lb"></span><span class="stn-badge" hidden></span>'; b.querySelector('.stn-lb').textContent = m[0]; b.setAttribute('aria-label', m[0]); });
    const byId = id => E.tabs.querySelector('button[data-tab="' + id + '"]');
    { const ex = byId('examlog'); if (ex) ex.remove(); }
    GROUPS.forEach(([label, ids]) => { E.tabs.append(make('div', 'stn-group', label)); ids.forEach(id => { const b = byId(id); if (b) E.tabs.append(b); }); });
    E.tabs.setAttribute('aria-label', 'Các mục của không gian tự học');
    /* v103: ghim tối đa 5 mục lên đầu, phần còn lại nằm dưới "Xem thêm" */
    const PIN0 = ['today', 'room', 'review', 'mistakes', 'tools'], PIN_MAX = 5, homeOf = {}; let gNow = '';
    [...E.tabs.children].forEach(n => { if (n.classList.contains('stn-group')) gNow = n.textContent; else if (n.dataset.tab) homeOf[n.dataset.tab] = gNow; });
    const pinHead = make('div', 'stn-group stn-pinhead'), pinEdit = make('button', 'stn-pinedit', 'Sửa'), more = make('button', 'stn-more'); pinHead.append(make('span', '', 'Ghim'), pinEdit); pinEdit.type = more.type = 'button'; pinEdit.setAttribute('aria-label', 'Chọn mục ghim');
    more.innerHTML = '<span class="stn-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span><span class="stn-lb"></span>';
    const pins = () => { const p = D().pins; return (Array.isArray(p) && p.length ? p : PIN0).filter(x => byId(x)).slice(0, PIN_MAX); };
    let wide = false; try { wide = localStorage.getItem('studyt_side_more') === '1'; } catch (_) {}
    const paintMore = () => { E.tabs.classList.toggle('stn-less', !wide); more.setAttribute('aria-expanded', String(wide)); more.querySelector('.stn-lb').textContent = wide ? 'Thu gọn' : 'Xem thêm'; more.title = wide ? 'Chỉ hiện các mục ghim' : 'Hiện mọi mục'; };
    function arrange() {
      const on = pins(), heads = [...E.tabs.querySelectorAll('.stn-group:not(.stn-pinhead)')], seq = [pinHead, ...on.map(byId), more];
      heads.forEach(g => { seq.push(g, ...Object.keys(homeOf).filter(id => homeOf[id] === g.textContent && !on.includes(id)).map(byId).filter(Boolean)); });
      E.tabs.querySelectorAll('button[data-tab]').forEach(b => b.classList.toggle('stn-pin', on.includes(b.dataset.tab)));
      const now = [...E.tabs.children]; if (seq.length === now.length && seq.every((x, i) => x === now[i])) return; seq.forEach(x => E.tabs.append(x));
      heads.forEach(g => { const n = g.nextElementSibling; g.classList.toggle('stn-bare', !n || n.classList.contains('stn-group')); });
    }
    more.addEventListener('click', () => { wide = !wide; try { localStorage.setItem('studyt_side_more', wide ? '1' : '0'); } catch (_) {} paintMore(); });
    pinEdit.addEventListener('click', () => {
      const X = window.StudyTTools; if (!X) return; const pick = pins().slice(), msg = make('p', 'stpro-muted'), list = X.h('div', 'st1-checks st1-pins'), say = () => { msg.textContent = 'Đã chọn ' + pick.length + '/' + PIN_MAX + '. Thứ tự ghim theo thứ tự bạn chọn.'; list.querySelectorAll('input').forEach(i => { i.disabled = !i.checked && pick.length >= PIN_MAX; }); };
      Object.keys(homeOf).forEach(id => { const i = X.h('input'); i.type = 'checkbox'; i.checked = pick.includes(id); i.onchange = () => { if (i.checked) pick.push(id); else pick.splice(pick.indexOf(id), 1); say(); }; list.append(X.h('label', '', i, X.h('span', '', META[id][0]))); }); say();
      const put = l => { D().pins = l; save(); arrange(); d.close(); toast('Đã đổi mục ghim', 'ok'); }, d = X.dlg('Chọn mục ghim', X.h('div', 'st1-form', msg, list, X.row(btn('Lưu', () => { if (!pick.length) { toast('Chọn ít nhất một mục.', 'warn'); return; } put(pick.slice()); }, 'primary'), btn('Về mặc định', () => put([])))));
    });
    arrange(); paintMore();
    const paneOf = id => E.body.querySelector('.stpro-pane[data-pane="' + id + '"]');

    const onShow = {};
    /* v101: mục thêm từ tệp khác (Công cụ, Bản đồ, Thời gian, Phòng 3D) */
    function addPane(id, meta, group, render) {
      if (panes[id]) return panes[id];
      META[id] = meta; const p = panes[id] = E.addTab(id, meta[0]), b = byId(id);
      b.innerHTML = '<span class="stn-ic" aria-hidden="true">' + (meta[3] || icon(meta[1])) + '</span><span class="stn-lb"></span><span class="stn-badge" hidden></span>'; b.querySelector('.stn-lb').textContent = meta[0]; b.title = meta[2] || meta[0];
      homeOf[id] = group; arrange();
      onShow[id] = () => render(p); return p;
    }
    function syncHead() {
      const id = E.active(), m = META[id] || [id, '', ''];
      hTitle.textContent = m[0]; hSub.textContent = m[2];
      const s = stats();
      if (!headChips.firstChild) {
        const sb = make('button', 'st-streak'); sb.type = 'button'; sb.append(make('span', 'st-fire'), make('b'), make('span', '', 'ngày')); sb.addEventListener('click', () => go('progress'));
        const fb = make('button', 'st-farmbtn'); fb.type = 'button'; fb.title = 'Mở nông trại của bạn'; fb.setAttribute('aria-label', 'Nông trại');
        fb.innerHTML = '<svg class="st-li" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V10l9-6 9 6v11z"/><path d="M8 21v-7h8v7M8 14l8 7M16 14l-8 7M10 9.5h4"/></svg><span>Nông trại</span>'; fb.addEventListener('click', () => openFarm());
        headChips.append(sb, fb, make('span', 'stn-chip'));
      }
      const [sb, , mc] = headChips.children;
      sb.children[0].dataset.lv = s.streak >= 7 ? 2 : s.streak ? 1 : 0; sb.children[1].textContent = s.streak;
      sb.title = 'Chuỗi ' + s.streak + ' ngày học liên tiếp, dài nhất ' + s.best + ' ngày'; sb.setAttribute('aria-label', sb.title);
      const mt = s.todayMin + '/' + (D().goal || 60) + ' phút'; if (mc.textContent !== mt) mc.textContent = mt; mc.title = 'Phút học hôm nay / mục tiêu';
      lvl.replaceChildren();
      const lt = make('span', 'stn-lvtext'); lt.append(make('b', '', 'Cấp ' + s.level), make('span', '', s.xp + ' XP'));
      const bar = make('span', 'stn-lvbar'); const fill = make('i'); fill.style.width = Math.round(s.lvPct * 100) + '%'; bar.append(fill);
      lvl.append(lt, bar); lvl.title = 'Còn ' + s.lvLeft + ' XP để lên cấp ' + (s.level + 1);
      const badge = (id, n) => { const b = byId(id); const x = b && b.querySelector('.stn-badge'); if (x) { x.hidden = !n; x.textContent = n > 99 ? '99+' : n; } };
      badge('review', s.due);
      try { const rt = roadmapToday(); badge('roadmap', rt ? rt.open.length : 0); } catch (_) { badge('roadmap', 0); }
      badge('mistakes', (D().mistakes || []).filter(m => !m.fixedAt && (m.count || 1) >= 2).length);
      try { badge('badges', questReady()); } catch (_) {}
      const t0 = today0().getTime();
      badge('plan', (D().tasks || []).filter(t => !t.done && t.due && new Date(t.due + 'T00:00:00').getTime() <= t0).length);
    }
    new MutationObserver(() => {
      const id = E.active();
      E.app.classList.remove('stn-side-open');
      if (id === 'review' || id === 'progress') E.refresh();
      syncHead();
      if (onShow[id]) try { onShow[id](); } catch (e) { console.warn('[StudyT Learn]', id, e); }
      E.body.scrollTop = 0;
    }).observe(E.tabs, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    E.onRender(() => { arrange(); checkBadges(true); syncHead(); try { dispatchEvent(new CustomEvent('studyt:data')); } catch (_) {} const id = E.active(); if (onShow[id]) onShow[id](); });
    // Cập nhật chip khi có thay đổi dữ liệu
    const origPersist = P._onPersist;
    Object.defineProperty(P, '_onPersist', { configurable: true, get() { return () => { try { syncHead(); checkBadges(); } catch (_) {} try { dispatchEvent(new CustomEvent('studyt:data')); } catch (_) {} if (typeof this.__syncHook === 'function') this.__syncHook(); }; }, set(f) { this.__syncHook = f; } });
    if (origPersist) P.__syncHook = origPersist;

    /* ================= HÔM NAY ================= */
    const T = panes.today;
    function ring(pct, label, sub) {
      const r = 52, c = 2 * Math.PI * r, w = make('div', 'stn-ring');
      w.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" class="bg"/><circle cx="60" cy="60" r="' + r + '" class="fg" stroke-dasharray="' + c + '" stroke-dashoffset="' + c + '"/></svg>';
      const txt = make('div', 'stn-ring-t'); txt.append(make('b', '', label), make('small', '', sub)); w.append(txt);
      requestAnimationFrame(() => requestAnimationFrame(() => { const fg = w.querySelector('.fg'); if (fg) fg.style.strokeDashoffset = c * (1 - Math.min(1, pct)); }));
      return w;
    }
    function renderToday() {
      T.replaceChildren();
      const d = D(), s = stats(), goal = d.goal || 60, t0 = today0(), h = new Date().getHours();
      const hello = make('section', 'stn-hero');
      const left = make('div', 'stn-hero-l');
      const greet = (h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối') + (userName() ? ', ' + userName() : '');
      left.append(make('p', 'stn-eyebrow', new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })), Object.assign(make('h3', '', greet + ' ')));
      left.lastChild.append(ci('', 'wave'));
      const msg = s.todayMin >= goal ? 'Bạn đã đạt mục tiêu hôm nay. Ôn thêm vài thẻ để giữ nhịp nhé.' : s.todayMin ? 'Còn ' + (goal - s.todayMin) + ' phút nữa là đạt mục tiêu ' + goal + ' phút.' : 'Bắt đầu bằng một phiên tập trung ' + (d.focusMin || 25) + ' phút.';
      left.append(make('p', 'stn-lead', msg));
      const kpis = make('div', 'stn-kpis');
      [[s.streak + ' ngày', 'Chuỗi học', '🔥'], [s.due, 'Thẻ đến hạn', '🃏'], [(d.tasks || []).filter(t => !t.done && t.due === dk(t0)).length, 'Việc hôm nay', '✅'], ['Cấp ' + s.level, s.xp + ' XP', '⭐']].forEach(([v, l, ic]) => { const k = make('div', 'stn-kpi'); const ico = ic === '🔥' ? make('span', 'stn-kpi-ic') : ci('stn-kpi-ic', { '🃏': 'cards', '✅': 'check', '⭐': 'star' }[ic]); if (ic === '🔥') { const fr = make('span', 'st-fire'); fr.dataset.lv = s.streak >= 7 ? 2 : s.streak ? 1 : 0; ico.append(fr); } k.append(ico, make('b', '', String(v)), make('small', '', l)); kpis.append(k); });
      left.append(kpis);
      const quick = make('div', 'stpro-row stn-quick');
      quick.append(btn('▶ Bắt đầu tập trung', () => { go('study'); setTimeout(() => { const b = [...paneOf('study').querySelectorAll('button')].find(x => /^Bắt đầu/.test(x.textContent)); if (b) b.click(); }, 80); }, 'primary'), btn('Ôn thẻ đến hạn', () => go('review')), btn('Luyện nhanh 10 câu', () => { go('quiz'); }));
      left.append(quick);
      hello.append(left, ring(s.todayMin / goal, s.todayMin + '′', 'trên ' + goal + ' phút'));
      T.append(hello, questCard(renderToday));

      const grid = make('div', 'stn-grid2');
      // Việc nên làm tiếp
      const next = make('section', 'stpro-card stn-next'); next.append(make('h3', '', 'Việc nên làm tiếp'));
      const sug = [];
      const overdue = (d.tasks || []).filter(t => !t.done && t.due && t.due < dk(t0));
      const exams = (d.targets || []).map(x => ({ ...x, left: Math.ceil((new Date(x.date + 'T00:00:00') - t0) / DAY) })).filter(x => x.left >= 0).sort((a, b) => a.left - b.left);
      try { const rt = roadmapToday(); if (rt && rt.open.length) { const f = rt.open[0]; sug.push(['📍', 'Lộ trình ' + rt.r.name + ': ' + f.title, rt.open.length + ' việc hôm nay · ~' + rt.open.reduce((a, i) => a + (i.minutes || 0), 0) + ' phút' + (rt.pace.late ? ' · đang chậm ' + rt.pace.late + ' chủ đề' : ''), () => go('roadmap')]); } else if (!rt && exams[0] && exams[0].left > 3) sug.push(['🗺️', 'Lập lộ trình cho ' + exams[0].name, 'Chia đề cương theo ngày, tự xếp lại khi trễ', () => { rmEdit = 'new'; go('roadmap'); }]); } catch (_) {}
      try { const op = (d.mistakes || []).filter(m => !m.fixedAt && m.right && m.src !== 'exam'), rp = op.filter(m => (m.count || 1) >= 2); if (rp.length || op.length >= 5) sug.push(['🛠️', 'Sửa ' + (rp.length ? rp.length + ' lỗi lặp lại' : op.length + ' lỗi sai gần đây'), 'Luyện lại đúng câu hay sai · khoảng ' + Math.max(2, Math.round(Math.min(15, op.length) * 0.5)) + ' phút', () => { go('mistakes'); setTimeout(() => startDrill(op), 60); }]); } catch (_) {}
      if (s.due) sug.push(['🃏', 'Ôn ' + s.due + ' thẻ đến hạn', 'Khoảng ' + Math.max(1, Math.round(s.due * 0.3)) + ' phút', () => go('review')]);
      if (!(d.cards || []).length) sug.push(['✨', 'Tạo bộ thẻ nhớ đầu tiên', 'Dán 2 cột từ Excel hoặc tạo từ ghi chú', () => go('review')]);
      if (s.todayMin < goal) sug.push(['⏱️', 'Một phiên tập trung ' + (d.focusMin || 25) + ' phút', 'Còn ' + (goal - s.todayMin) + ' phút để đạt mục tiêu', () => go('study')]);
      if (overdue.length) sug.push(['⚠️', overdue.length + ' việc đã quá hạn', overdue.slice(0, 2).map(t => t.title).join(' · '), () => go('plan')]);
      if (exams[0] && exams[0].left <= 21) sug.push(['🎯', 'Còn ' + exams[0].left + ' ngày đến ' + exams[0].name, 'Luyện đề với thẻ ' + (exams[0].subject || 'của môn này'), () => { quizTag = exams[0].subject || ''; go('quiz'); }]);
      const weak = (d.examResults || []).find(r => r.wrongTopics && r.score < 8);
      if (weak) sug.push(['📌', 'Ôn lại chủ đề yếu', weak.subject + ': ' + weak.wrongTopics.slice(0, 60), () => go('mistakes')]);
      if (s.todayMin && !(d.journal || []).some(j => j.date === dk(t0))) sug.push(['📔', 'Viết nhật ký cuối ngày', '3 câu hỏi, 2 phút', () => go('journal')]);
      if (sug.length < 4 && window.StudyTRoom) sug.push(['💡', 'Hỏi gia sư AI về bài đang học', 'Tải PDF, ảnh hoặc video rồi hỏi theo từng trang', () => go('room')]);
      if (!sug.length) sug.push(['🌿', 'Mọi thứ đã xong', 'Nghỉ ngơi hoặc thêm thẻ mới cho ngày mai', () => go('review')]);
      const list = make('div', 'stn-sugs');
      sug.slice(0, 5).forEach(([ic, t, sub, f]) => { const r = make('button', 'stn-sug'); r.type = 'button'; r.addEventListener('click', f); const tx = make('span', 'stn-sug-t'); tx.append(make('b', '', t), make('small', '', sub)); r.append(make('span', 'stn-sug-ic', ic), tx, make('span', 'stn-sug-go', '→')); list.append(r); });
      next.append(list); grid.append(next);

      // Việc hôm nay
      const tk = make('section', 'stpro-card stn-today-tasks'); tk.append(make('h3', '', 'Việc hôm nay'));
      const add = make('form', 'stn-inline'); const inp = make('input'); inp.placeholder = 'Thêm việc cho hôm nay… (Enter)'; inp.setAttribute('aria-label', 'Thêm việc cho hôm nay'); add.append(inp, btn('Thêm', () => add.requestSubmit(), 'primary'));
      add.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; arr('tasks').unshift({ id: uid(), title: v, subject: '', due: dk(t0), prio: 'normal', done: false, createdAt: new Date().toISOString() }); save(); renderToday(); setTimeout(() => { const i = T.querySelector('.stn-inline input'); if (i) i.focus(); }); });
      tk.append(add);
      const todays = (d.tasks || []).filter(t => t.due && t.due <= dk(t0) && (!t.done || (t.doneAt && dk(t.doneAt) === dk(t0))));
      const tl = make('div', 'stn-tasklist');
      if (!todays.length) tl.append(make('div', 'stpro-empty', 'Chưa có việc nào cho hôm nay.'));
      todays.sort((a, b) => (a.done - b.done) || String(a.due).localeCompare(String(b.due))).forEach(t => tl.append(taskRow(t, renderToday)));
      tk.append(tl); grid.append(tk);
      T.append(grid);

      const grid2 = make('div', 'stn-grid2');
      // 7 ngày
      const wk = make('section', 'stpro-card'); wk.append(make('h3', '', '7 ngày gần nhất'));
      const bars = make('div', 'stn-week'); let max = goal;
      const days = [...Array(7)].map((_, i) => { const x = new Date(t0); x.setDate(x.getDate() - 6 + i); const m = s.byDay[dk(x)] || 0; max = Math.max(max, m); return [x, m]; });
      days.forEach(([x, m]) => { const col = make('div', 'stn-wcol' + (dk(x) === dk(t0) ? ' now' : '')); const b = make('i'); b.style.setProperty('--h', Math.max(3, m / max * 100) + '%'); if (m >= goal) b.classList.add('hit'); b.title = x.toLocaleDateString('vi-VN') + ': ' + m + ' phút'; col.append(make('small', 'v', m ? String(m) : ''), b, make('small', '', x.toLocaleDateString('vi-VN', { weekday: 'short' }).replace('Th ', 'T'))); bars.append(col); });
      const goalLine = make('span', 'stn-goal'); goalLine.style.bottom = 'calc(' + (goal / max * 100) + '% * .78 + 22px)'; goalLine.title = 'Mục tiêu ' + goal + ' phút'; bars.append(goalLine);
      wk.append(bars); grid2.append(wk);
      // Kỳ thi sắp tới
      const ex = make('section', 'stpro-card'); ex.append(make('h3', '', 'Kỳ thi sắp tới'));
      if (!exams.length) { ex.append(make('div', 'stpro-empty', 'Thêm kỳ thi trong Kế hoạch để thấy đếm ngược.')); ex.append(btn('Thêm kỳ thi', () => go('plan'))); }
      exams.slice(0, 3).forEach(x => ex.append(countdownRow(x)));
      grid2.append(ex);
      T.append(grid2);
    }
    onShow.today = renderToday;

    /* ================= KẾ HOẠCH ================= */
    function taskRow(t, rerender) {
      const row = make('div', 'stn-task' + (t.done ? ' done' : '') + (t.prio === 'high' ? ' high' : ''));
      const cb = make('input'); cb.type = 'checkbox'; cb.checked = !!t.done; cb.setAttribute('aria-label', 'Đánh dấu hoàn thành: ' + t.title);
      cb.addEventListener('change', () => { t.done = cb.checked; t.doneAt = cb.checked ? new Date().toISOString() : null; t.updatedAt = new Date().toISOString(); save(); if (cb.checked) { toast('Đã xong: ' + t.title + ' · +5 XP', 'ok'); } rerender(); });
      const tx = make('div', 'stn-task-t'); tx.append(make('b', '', t.title));
      const meta = []; if (t.subject) meta.push(t.subject); if (t.due) { const left = Math.round((new Date(t.due + 'T00:00:00') - today0()) / DAY); meta.push(left === 0 ? 'Hôm nay' : left === 1 ? 'Ngày mai' : left < 0 ? 'Quá hạn ' + (-left) + ' ngày' : new Date(t.due + 'T00:00:00').toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' })); }
      if (t.prio === 'high') meta.push('Ưu tiên');
      const m = make('small', '', meta.join(' · ')); if (t.due && !t.done && t.due < dk(today0())) m.classList.add('late'); tx.append(m);
      const del = make('button', 'stn-x'); del.type = 'button'; del.innerHTML = icon('trash') || '×'; del.setAttribute('aria-label', 'Xoá việc ' + t.title);
      del.addEventListener('click', () => { D().tasks = arr('tasks').filter(x => x.id !== t.id); save(); rerender(); });
      const lab = make('label', 'stn-check'); lab.append(cb, make('span'));
      row.append(lab, tx, del); return row;
    }
    function countdownRow(x) {
      const r = make('div', 'stn-count'); const big = make('div', 'stn-count-n'); big.append(make('b', '', String(x.left)), make('small', '', 'ngày'));
      if (x.left <= 7) r.classList.add('soon');
      const tx = make('div'); tx.append(make('b', '', x.name), make('small', '', [x.subject, new Date(x.date + 'T00:00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' })].filter(Boolean).join(' · ')));
      r.append(big, tx); return r;
    }
    const PL = panes.plan; let planFilter = 'today';
    function renderPlan() {
      PL.replaceChildren(); const d = D(), t0 = dk(today0());
      const g = make('div', 'stn-grid2 wide-left');
      const tc = make('section', 'stpro-card'); tc.append(make('h3', '', 'Việc cần làm'));
      const f = make('form', 'stn-taskform');
      const ti = E.field('Việc cần làm', 'input', 'Ví dụ: Làm bài tập chương 3'), su = E.field('Môn', 'input', 'Tuỳ chọn'), du = E.field('Hạn', 'input'), pr = E.field('Mức độ', 'select');
      du.input.type = 'date'; du.input.value = t0; [['normal', 'Bình thường'], ['high', 'Ưu tiên']].forEach(([v, l]) => pr.input.add(new Option(l, v)));
      ti.input.required = true; f.append(ti.wrap, su.wrap, du.wrap, pr.wrap); const sb = btn('Thêm việc', () => f.requestSubmit(), 'primary'); f.append(sb);
      f.addEventListener('submit', e => { e.preventDefault(); const v = ti.input.value.trim(); if (!v) return; arr('tasks').unshift({ id: uid(), title: v, subject: su.input.value.trim(), due: du.input.value || '', prio: pr.input.value, done: false, createdAt: new Date().toISOString() }); save(); toast('Đã thêm việc'); renderPlan(); });
      tc.append(f);
      const chips = make('div', 'stn-seg'); chips.setAttribute('role', 'tablist');
      const tasks = d.tasks || [];
      const F = { today: ['Hôm nay', t => !t.done && t.due && t.due <= t0], next: ['Sắp tới', t => !t.done && (!t.due || t.due > t0)], late: ['Quá hạn', t => !t.done && t.due && t.due < t0], done: ['Đã xong', t => t.done], all: ['Tất cả', () => true] };
      Object.entries(F).forEach(([k, [l, fn]]) => { const b = btn(l + ' · ' + tasks.filter(fn).length, () => { planFilter = k; renderPlan(); }, planFilter === k ? 'on' : ''); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(planFilter === k)); chips.append(b); });
      tc.append(chips);
      const list = make('div', 'stn-tasklist');
      const shown = tasks.filter(F[planFilter][1]).sort((a, b) => (a.done - b.done) || ((b.prio === 'high') - (a.prio === 'high')) || String(a.due || '9').localeCompare(String(b.due || '9')));
      if (!shown.length) list.append(make('div', 'stpro-empty', planFilter === 'done' ? 'Chưa hoàn thành việc nào.' : 'Không có việc nào ở mục này.'));
      shown.slice(0, 200).forEach(t => list.append(taskRow(t, renderPlan)));
      if (planFilter === 'done' && shown.length) list.append(btn('Xoá các việc đã xong', () => { if (!confirm('Xoá ' + shown.length + ' việc đã xong?')) return; D().tasks = arr('tasks').filter(t => !t.done); save(); renderPlan(); }));
      tc.append(list); g.append(tc);

      const ec = make('section', 'stpro-card'); ec.append(make('h3', '', 'Đếm ngược kỳ thi'));
      const ef = make('form', 'stn-taskform one');
      const en = E.field('Tên kỳ thi', 'input', 'Ví dụ: Cuối kỳ Giải tích'), ed = E.field('Ngày thi', 'input'), es = E.field('Môn / chủ đề thẻ', 'input', 'Dùng để luyện đúng bộ thẻ');
      ed.input.type = 'date'; en.input.required = true; ed.input.required = true; ef.append(en.wrap, ed.wrap, es.wrap, btn('Thêm kỳ thi', () => ef.requestSubmit(), 'primary'));
      ef.addEventListener('submit', e => { e.preventDefault(); if (!en.input.value.trim() || !ed.input.value) return; arr('targets').push({ id: uid(), name: en.input.value.trim(), date: ed.input.value, subject: es.input.value.trim(), createdAt: new Date().toISOString() }); save(); renderPlan(); });
      ec.append(ef);
      const tz = today0();
      const ts = (d.targets || []).map(x => ({ ...x, left: Math.ceil((new Date(x.date + 'T00:00:00') - tz) / DAY) })).sort((a, b) => a.left - b.left);
      if (!ts.length) ec.append(make('div', 'stpro-empty', 'Chưa có kỳ thi nào.'));
      ts.forEach(x => { const r = countdownRow({ ...x, left: Math.max(0, x.left) }); if (x.left < 0) { r.classList.add('past'); r.querySelector('.stn-count-n small').textContent = 'đã qua'; } const del = make('button', 'stn-x'); del.type = 'button'; del.innerHTML = icon('trash') || '×'; del.setAttribute('aria-label', 'Xoá kỳ thi ' + x.name); del.addEventListener('click', () => { D().targets = arr('targets').filter(y => y.id !== x.id); save(); renderPlan(); }); r.append(del); ec.append(r); });
      g.append(ec);
      PL.append(g);
    }
    onShow.plan = renderPlan;

    /* ================= LUYỆN TẬP ================= */
    const Q = panes.quiz; let quizTag = '', quiz = null;
    function renderQuizSetup() {
      quiz = null; Q.replaceChildren(); const d = D(); const cards = d.cards || [];
      const card = make('section', 'stpro-card stn-quiz-setup'); card.append(make('h3', '', 'Tạo bài luyện từ thẻ nhớ'));
      if (cards.length < 2) { card.append(make('div', 'stpro-empty', 'Cần ít nhất 2 thẻ nhớ để luyện tập. Hãy tạo thẻ trong mục Thẻ nhớ.')); card.append(btn('Tạo thẻ nhớ', () => go('review'), 'primary')); Q.append(card); return; }
      const tags = [...new Set(cards.map(c => (c.tags || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
      const tg = E.field('Chủ đề', 'select'); tg.input.add(new Option('Tất cả (' + cards.length + ' thẻ)', '')); tags.forEach(t => tg.input.add(new Option(t + ' (' + cards.filter(c => (c.tags || '').trim() === t).length + ')', t)));
      if (quizTag && tags.includes(quizTag)) tg.input.value = quizTag;
      const n = E.field('Số câu', 'select'); [5, 10, 20, 30].forEach(x => n.input.add(new Option(x + ' câu', x))); n.input.value = '10';
      const md = make('div', 'stn-seg big'); let mode = 'mc';
      [['mc', 'Trắc nghiệm', 'Chọn 1 trong 4 đáp án'], ['type', 'Tự gõ đáp án', 'Nhớ chủ động, chấm gần đúng'], ['tf', 'Đúng / Sai', 'Nhanh, phản xạ']].forEach(([k, l, sub]) => { const b = make('button', k === mode ? 'on' : ''); b.type = 'button'; b.append(make('b', '', l), make('small', '', sub)); b.addEventListener('click', () => { mode = k; md.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }); md.append(b); });
      const pri = make('label', 'stplus-check'); const pc = make('input'); pc.type = 'checkbox'; pc.checked = true; pri.append(pc, document.createTextNode(' Ưu tiên thẻ hay quên và thẻ đến hạn'));
      const row = make('div', 'stn-grid2'); row.append(tg.wrap, n.wrap);
      card.append(row, make('p', 'stn-label', 'Hình thức'), md, pri, btn('Bắt đầu luyện tập', () => start(), 'primary big'));
      Q.append(card);
      function start() {
        let pool = cards.filter(c => !tg.input.value || (c.tags || '').trim() === tg.input.value);
        if (pool.length < 2) { toast('Chủ đề này chưa đủ 2 thẻ.', 'warn'); return; }
        pool = shuffle(pool);
        if (pc.checked) pool.sort((a, b) => ((b.lapses || 0) + (b.due <= Date.now() ? 2 : 0)) - ((a.lapses || 0) + (a.due <= Date.now() ? 2 : 0)));
        const items = pool.slice(0, +n.input.value);
        const answers = [...new Set(cards.map(c => c.a))];
        let m = mode; if (m === 'mc' && answers.length < 4) { m = 'type'; toast('Chưa đủ 4 đáp án khác nhau nên chuyển sang tự gõ.', 'warn'); }
        quiz = { tag: tg.input.value, mode: m, i: 0, items: items.map(c => { const q = { c }; if (m === 'mc') q.opts = shuffle([c.a, ...shuffle(answers.filter(a => a !== c.a)).slice(0, 3)]); if (m === 'tf') { q.shown = Math.random() < .5 ? c.a : (shuffle(answers.filter(a => a !== c.a))[0] || c.a); q.truth = q.shown === c.a; } return q; }), right: 0, wrong: [], answered: false, startedAt: Date.now() };
        quizTag = tg.input.value; renderQuestion();
      }
      const hist = (d.quizLog || []).slice(0, 8);
      if (hist.length) {
        const hc = make('section', 'stpro-card'); hc.append(make('h3', '', 'Lịch sử luyện tập'));
        hist.forEach(q => { const r = make('div', 'stn-hist'); const pct = Math.round(q.correct / q.total * 100); const b = make('span', 'stn-score ' + (pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low'), pct + '%'); const tx = make('div'); tx.append(make('b', '', (q.tag || 'Tất cả chủ đề') + ' · ' + ({ mc: 'Trắc nghiệm', type: 'Tự gõ', tf: 'Đúng/Sai' }[q.mode] || '')), make('small', '', q.correct + '/' + q.total + ' câu đúng · ' + new Date(q.at).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }))); r.append(b, tx); hc.append(r); });
        Q.append(hc);
      }
    }
    /* v101: đoán độ chắc chắn trước khi xem đáp án */
    const CONF = { sure: 'Chắc', mid: 'Phân vân', guess: 'Đoán' };
    function calib(k, ok) { const c = D().calib = JSON.parse(JSON.stringify(D().calib || {})); c[k] = c[k] || [0, 0]; c[k][0]++; if (ok) c[k][1]++; }
    function confRow() {
      const el = make('div', 'st-conf'), r = { el, v: '' }; el.setAttribute('role', 'radiogroup'); el.setAttribute('aria-label', 'Bạn chắc đến đâu?'); el.append(make('span', '', 'Bạn chắc đến đâu?'));
      Object.entries(CONF).forEach(([k, l]) => { const b = make('button', '', l); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.addEventListener('click', () => { r.v = r.v === k ? '' : k; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b && !!r.v))); }); el.append(b); });
      return r;
    }
    window.StudyTConf = { row: confRow, log: calib, CONF };
    function renderQuestion() {
      Q.replaceChildren(); const q = quiz.items[quiz.i]; quiz.answered = false;
      const card = make('section', 'stpro-card stn-qcard');
      const top = make('div', 'stn-qtop'); top.append(make('span', 'stpro-pill', 'Câu ' + (quiz.i + 1) + '/' + quiz.items.length), make('span', 'stn-qscore', '✓ ' + quiz.right + '  ✗ ' + quiz.wrong.length));
      const pb = make('div', 'stpro-meter'); const pf = make('i'); pf.style.width = (quiz.i / quiz.items.length * 100) + '%'; pb.append(pf);
      card.append(top, pb, make('div', 'stn-qtext', q.c.q));
      if (q.c.tags) card.append(make('small', 'stpro-muted', q.c.tags));
      const cf = confRow(); card.append(cf.el);
      const fb = make('div', 'stn-feedback'); fb.setAttribute('aria-live', 'polite');
      const nextB = btn(quiz.i + 1 < quiz.items.length ? 'Câu tiếp theo →' : 'Xem kết quả', () => { quiz.i++; if (quiz.i < quiz.items.length) renderQuestion(); else finishQuiz(); }, 'primary'); nextB.hidden = true;
      const mark = (ok, detail, given) => { if (quiz.answered) return; quiz.answered = true; if (ok) quiz.right++; else quiz.wrong.push(q.c);
        try { if (ok) recordCorrect(q.c.q, q.c.id); else { const m = recordMistake({ q: q.c.q, wrong: given || '', right: q.c.a, subject: q.c.tags, src: 'quiz', cardId: q.c.id, cause: quiz.mode === 'type' ? guessCause(given, q.c.a) : '' }); if (m && cf.v === 'sure') { m.sure = (m.sure || 0) + 1; q.c.due = Date.now(); q.c.updatedAt = new Date().toISOString(); detail = (detail || 'Đáp án: ' + q.c.a) + ' Bạn đã chọn “Chắc” mà vẫn sai, nên câu này sẽ được ôn trước.'; } } if (cf.v) calib(cf.v, ok); save(); } catch (e) { console.warn('[StudyT] mistake', e); } fb.className = 'stn-feedback show ' + (ok ? 'ok' : 'bad'); fb.replaceChildren(make('b', '', ok ? 'Chính xác!' : 'Chưa đúng'), make('span', '', detail || (ok ? '' : 'Đáp án: ' + q.c.a))); nextB.hidden = false; nextB.focus(); top.lastChild.textContent = '✓ ' + quiz.right + '  ✗ ' + quiz.wrong.length; };
      if (quiz.mode === 'mc') {
        const opts = make('div', 'stn-opts');
        q.opts.forEach((o, i) => { const b = make('button', 'stn-opt'); b.type = 'button'; b.append(make('kbd', '', String(i + 1)), make('span', '', o)); b.addEventListener('click', () => { if (quiz.answered) return; const ok = o === q.c.a; b.classList.add(ok ? 'ok' : 'bad'); opts.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.lastChild.textContent === q.c.a) x.classList.add('ok'); }); mark(ok, '', o); }); opts.append(b); });
        card.append(opts);
      } else if (quiz.mode === 'tf') {
        card.append(make('div', 'stn-tfshown', q.shown));
        const opts = make('div', 'stn-opts two');
        [['Đúng', true], ['Sai', false]].forEach(([l, v], i) => { const b = make('button', 'stn-opt'); b.type = 'button'; b.append(make('kbd', '', String(i + 1)), make('span', '', l)); b.addEventListener('click', () => { if (quiz.answered) return; const ok = v === q.truth; b.classList.add(ok ? 'ok' : 'bad'); opts.querySelectorAll('button').forEach(x => x.disabled = true); mark(ok, ok ? '' : 'Đáp án đúng: ' + q.c.a, l + ' với “' + q.shown + '”'); }); opts.append(b); });
        card.append(opts);
      } else {
        const f = make('form', 'stn-inline'); const inp = make('input'); inp.placeholder = 'Gõ câu trả lời rồi nhấn Enter'; inp.setAttribute('aria-label', 'Câu trả lời'); inp.autocomplete = 'off';
        f.append(inp, btn('Kiểm tra', () => f.requestSubmit(), 'primary'), btn('Không nhớ', () => { inp.disabled = true; mark(false, '', ''); }));
        f.addEventListener('submit', e => { e.preventDefault(); if (quiz.answered) { nextB.click(); return; } const sc = similar(inp.value, q.c.a); inp.disabled = true; mark(sc >= .85, sc >= .85 ? (sc < 1 ? 'Gần đúng chính tả – đáp án: ' + q.c.a : '') : sc >= .6 ? 'Gần đúng (' + Math.round(sc * 100) + '%). Đáp án: ' + q.c.a : 'Đáp án: ' + q.c.a, inp.value.trim()); });
        card.append(f); setTimeout(() => inp.focus(), 50);
      }
      card.append(fb, make('div', 'stpro-row stn-qnav'));
      card.lastChild.append(btn('Dừng', () => { if (confirm('Dừng bài luyện? Kết quả các câu đã làm sẽ được lưu.')) { quiz.items = quiz.items.slice(0, quiz.i + (quiz.answered ? 1 : 0)); if (quiz.items.length) finishQuiz(); else renderQuizSetup(); } }), nextB);
      Q.append(card);
    }
    function finishQuiz() {
      const total = quiz.items.length, right = quiz.right, pct = Math.round(right / total * 100);
      arr('quizLog').unshift({ id: uid(), at: new Date().toISOString(), total, correct: right, tag: quiz.tag, mode: quiz.mode, secs: Math.round((Date.now() - quiz.startedAt) / 1000) });
      D().quizLog = arr('quizLog').slice(0, 500);
      save();
      Q.replaceChildren();
      const card = make('section', 'stpro-card stn-result');
      card.append(make('div', 'stn-result-big ' + (pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low'), pct + '%'), make('h3', '', pct === 100 ? 'Tuyệt đối! Không sai câu nào.' : pct >= 80 ? 'Rất tốt! Bạn nắm chắc phần này.' : pct >= 50 ? 'Khá ổn – ôn thêm các câu sai nhé.' : 'Cần ôn lại – đừng nản, lặp lại là cách nhớ lâu nhất.'), make('p', 'stpro-muted', right + '/' + total + ' câu đúng · ' + Math.max(1, Math.round((Date.now() - quiz.startedAt) / 60000)) + ' phút'));
      const wrong = quiz.wrong;
      const row = make('div', 'stpro-row');
      if (wrong.length) {
        row.append(btn('Luyện lại ' + wrong.length + ' câu sai', () => { const m = quiz.mode === 'mc' && [...new Set((D().cards || []).map(c => c.a))].length >= 4 ? 'mc' : 'type'; const answers = [...new Set((D().cards || []).map(c => c.a))]; quiz = { ...quiz, mode: m, i: 0, right: 0, wrong: [], startedAt: Date.now(), items: shuffle(wrong).map(c => ({ c, opts: m === 'mc' ? shuffle([c.a, ...shuffle(answers.filter(a => a !== c.a)).slice(0, 3)]) : null })) }; renderQuestion(); }, 'primary'));
        row.append(btn('Đưa câu sai vào ôn ngay', () => { const ids = new Set(wrong.map(c => c.id)); (D().cards || []).forEach(c => { if (ids.has(c.id)) { c.due = Date.now(); c.interval = 0; c.lapses = (c.lapses || 0) + 1; c.updatedAt = new Date().toISOString(); } }); save(); E.refresh(); toast('Đã đưa ' + wrong.length + ' thẻ vào hàng ôn tập.', 'ok'); }));
      }
      if (wrong.length) row.append(btn('Mở Sổ lỗi sai', () => { mkFilter = 'open'; go('mistakes'); }));
      row.append(btn('Bài luyện mới', renderQuizSetup));
      card.append(row);
      if (wrong.length) { const l = make('div', 'stpro-list'); wrong.forEach(c => E.addItem(l, c.q, 'Đáp án: ' + c.a)); card.append(make('h3', 'stn-sub', 'Các câu cần xem lại'), l); }
      Q.append(card);
      if (pct === 100 && total >= 5) confetti();
      checkBadges();
    }
    onShow.quiz = () => { if (!quiz) renderQuizSetup(); };
    document.addEventListener('keydown', e => {
      if (E.active() !== 'quiz' || !quiz || !E.shell.classList.contains('stpro-open') || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (/^[1-4]$/.test(e.key) && !quiz.answered) { const b = Q.querySelectorAll('.stn-opt')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
    });

    /* ================= NHẬT KÝ ================= */
    const J = panes.journal;
    const MOODS = [['😫', 'Mệt'], ['😕', 'Chưa ổn'], ['😐', 'Bình thường'], ['🙂', 'Tốt'], ['🤩', 'Tuyệt vời']];
    function renderJournal() {
      J.replaceChildren(); const d = D(); const t0 = dk(today0());
      const g = make('div', 'stn-grid2 wide-left');
      const fc = make('section', 'stpro-card'); fc.append(make('h3', '', 'Nhìn lại hôm nay'));
      const f = make('form', 'stn-journal');
      const dt = E.field('Ngày', 'input'); dt.input.type = 'date'; dt.input.value = t0; dt.input.max = t0;
      const moodBox = make('div', 'stn-moods'); moodBox.setAttribute('role', 'radiogroup'); moodBox.setAttribute('aria-label', 'Cảm nhận hôm nay'); let mood = 3;
      const learned = E.field('Hôm nay mình đã học được gì?', 'textarea', 'Viết bằng lời của bạn – như đang giảng cho người khác (kỹ thuật Feynman).');
      const hard = E.field('Điều gì còn khó / chưa hiểu?', 'textarea', 'Ghi cụ thể để lần sau hỏi thầy cô, bạn bè hoặc ôn lại.');
      const plan = E.field('Ngày mai mình sẽ làm gì? (mỗi dòng một việc)', 'textarea', 'Làm 10 câu bài tập chương 4\nÔn 30 thẻ Tiếng Anh');
      function fill() { const ex = (d.journal || []).find(j => j.date === dt.input.value); mood = ex ? ex.mood : 3; learned.input.value = ex ? ex.learned : ''; hard.input.value = ex ? ex.hard : ''; plan.input.value = ex ? ex.plan : ''; paintMood(); saveB.textContent = ex ? 'Cập nhật nhật ký' : 'Lưu nhật ký'; }
      function paintMood() { moodBox.querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-checked', String(i === mood)); b.classList.toggle('on', i === mood); }); }
      MOODS.forEach(([e, l], i) => { const b = make('button', ''); b.type = 'button'; b.setAttribute('role', 'radio'); b.title = l; b.setAttribute('aria-label', l); b.append(make('span', '', e), make('small', '', l)); b.addEventListener('click', () => { mood = i; paintMood(); }); moodBox.append(b); });
      dt.input.addEventListener('change', fill);
      const saveB = btn('Lưu nhật ký', () => f.requestSubmit(), 'primary');
      const toTasks = btn('Chuyển kế hoạch thành việc ngày mai', () => { const lines = plan.input.value.split(/\r?\n/).map(x => x.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean); if (!lines.length) { toast('Hãy viết mỗi việc trên một dòng.', 'warn'); return; } const tm = new Date(dt.input.value + 'T00:00:00'); tm.setDate(tm.getDate() + 1); lines.forEach(l => arr('tasks').unshift({ id: uid(), title: l, subject: '', due: dk(tm), prio: 'normal', done: false, createdAt: new Date().toISOString() })); save(); toast('Đã thêm ' + lines.length + ' việc vào Kế hoạch.', 'ok'); });
      f.append(dt.wrap, make('p', 'stn-label', 'Cảm nhận hôm nay'), moodBox, learned.wrap, hard.wrap, plan.wrap);
      const r = make('div', 'stpro-row'); r.append(saveB, toTasks); f.append(r);
      f.addEventListener('submit', e => { e.preventDefault(); if (!learned.input.value.trim() && !hard.input.value.trim() && !plan.input.value.trim()) { toast('Hãy viết ít nhất một ý.', 'warn'); return; } const list = arr('journal'); let ex = list.find(j => j.date === dt.input.value); const rec = { date: dt.input.value, mood, learned: learned.input.value.trim(), hard: hard.input.value.trim(), plan: plan.input.value.trim(), updatedAt: new Date().toISOString() }; if (ex) Object.assign(ex, rec); else list.push({ id: uid(), createdAt: new Date().toISOString(), ...rec }); list.sort((a, b) => b.date.localeCompare(a.date)); save(); toast(ex ? 'Đã cập nhật nhật ký.' : 'Đã lưu nhật ký · +10 XP', 'ok'); renderJournal(); });
      fc.append(f); g.append(fc);
      const lc = make('section', 'stpro-card'); lc.append(make('h3', '', 'Các ngày trước'));
      const js = (d.journal || []).slice(0, 60);
      if (js.length) { const avg = js.slice(0, 14).reduce((a, j) => a + (+j.mood || 0), 0) / Math.min(14, js.length); lc.append(make('p', 'stpro-muted', 'Tâm trạng trung bình 2 tuần: ' + MOODS[Math.round(avg)][0] + ' ' + MOODS[Math.round(avg)][1])); }
      if (!js.length) lc.append(make('div', 'stpro-empty', 'Chưa có trang nhật ký nào. Viết 2 phút mỗi tối giúp bạn nhớ bài lâu hơn.'));
      js.forEach(j => { const it = make('details', 'stn-jitem'); const s = make('summary'); s.append(make('span', 'stn-jmood', MOODS[j.mood] ? MOODS[j.mood][0] : '🙂'), make('b', '', new Date(j.date + 'T00:00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' })), make('small', '', (j.learned || j.hard || '').slice(0, 70))); it.append(s); [['Đã học', j.learned], ['Còn khó', j.hard], ['Kế hoạch', j.plan]].forEach(([l, v]) => { if (v) { const p = make('p'); p.append(make('b', '', l + ': '), document.createTextNode(v)); it.append(p); } }); lc.append(it); });
      g.append(lc); J.append(g); fill();
    }
    onShow.journal = renderJournal;

    /* ================= THÀNH TÍCH ================= */
    const B = panes.badges;
    /* v71: Thành tích = "bạn đồng hành" 3D lớn lên theo XP (cây nảy mầm hoặc bướm nở từ kén) */
    let gw = { stage: null, host: null, ctrl: null, loading: false, key: '', failed: false };
    const growthOf = s => clamp01((s.level - 1 + s.lvPct) / 11);
    const clamp01 = x => Math.max(0, Math.min(1, x));
    const xpForGrowth = g => { const u = clamp01(g) * 11, L = Math.floor(u), f = u - L; return Math.round(40 * L * L + f * (40 * (L + 1) * (L + 1) - 40 * L * L)); };
    const seenKey = () => 'studyt_grow_seen_' + (P.key ? P.key() : '');
    const userSeed = () => { let h = 7; for (const c of String(P.key ? P.key() : 'x')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
    // bạn đồng hành 3D: [biểu tượng, tên, chữ khi đang tải, phần thưởng mỗi cột mốc, khi đạt cấp 12]
    const KINDS = {
      tree: ['🌱', 'Cây', 'Đang gieo hạt…', 'một chùm hoa trên cây', 'cây thành cổ thụ.'],
      butterfly: ['🦋', 'Bướm', 'Đang chuẩn bị kén…', 'một bướm nhỏ bay cùng', 'bướm bay lượn tự do.'],
      frog: ['🐸', 'Ếch', 'Đang thả trứng xuống ao…', 'một chú ếch nhỏ quanh ao', 'ếch nhảy quanh ao.'],
      mosquito: ['🦟', 'Muỗi', 'Đang đổ nước vào ao…', 'một chú muỗi bay cùng', 'muỗi bay vo ve.'],
      ladybug: ['🐞', 'Bọ rùa', 'Đang đặt trứng lên lá…', 'một bọ rùa nhỏ bay cùng', 'bọ rùa tung cánh bay.']
    };
    function companionKind() { const d = D(); if (d.pets && KINDS[d.pets.active]) return d.pets.active; if (KINDS[d.companion]) return d.companion; const l = localStorage.getItem('studyt_companion'); return KINDS[l] ? l : 'tree'; }
    function ensureStage(kind, g, extras) {
      const key = P.key ? P.key() : '';
      if (gw.ctrl && gw.key !== key) { try { gw.ctrl.dispose(); } catch (_) {} gw = { stage: null, host: null, ctrl: null, loading: false, key: '', failed: false }; }
      if (!gw.stage) {
        gw.stage = make('div', 'gw-stage'); gw.host = make('div', 'gw-3d'); gw.stage.append(gw.host);
        gw.host.append(make('div', 'gw-loading', KINDS[kind][2]));
      }
      if (gw.ctrl) { gw.ctrl.setKind(kind); gw.ctrl.setGrowth(g); gw.ctrl.setExtras(extras); return; }
      if (gw.loading || gw.failed || !window.StudyTGrow) return;
      gw.loading = true; gw.key = key;
      const seen = parseFloat(localStorage.getItem(seenKey()));
      const from = Number.isFinite(seen) ? Math.min(seen, g) : Math.max(0, g - .12);
      new Promise(r => setTimeout(r, 90)).then(() => window.StudyTGrow.mount(gw.host, { kind, growth: g, from, extras, seed: userSeed() })).then(c => {
        gw.ctrl = c; gw.loading = false; gw.host.querySelector('.gw-loading')?.remove();
        const canvas = gw.host.querySelector('canvas'); if (canvas) canvas.setAttribute('aria-label', KINDS[companionKind()][1] + ' 3D của bạn. Kéo hoặc dùng phím mũi tên để xoay, cuộn để phóng to.');
        if (from < g - .004) toast(KINDS[companionKind()][0] + ' ' + KINDS[companionKind()][1] + ' của bạn đã lớn thêm từ lần trước!', 'ok');
        try { localStorage.setItem(seenKey(), String(g)); } catch (_) {}
      }).catch(e => {
        console.warn('[StudyT Grow]', e); gw.loading = false; gw.failed = true;
        gw.host.replaceChildren(make('div', 'gw-loading gw-fail', 'Không tải được cảnh 3D (cần mạng và trình duyệt hỗ trợ WebGL). Tiến độ của bạn vẫn được tính bình thường.'));
      });
    }
    /* v97: đổi bạn đồng hành khi chưa nuôi xong tốn 1 lượt, mỗi tài khoản có 2 lượt. Nuôi trưởng thành rồi thì chọn bạn mới không tốn lượt. */
    const SWAPS = 2;
    const swapsLeft = () => Math.max(0, SWAPS - ((D().pets && +D().pets.swaps) || 0));
    function petState() {
      const s = stats(), d = D();
      if (!d.pets || !d.pets.by) { const k0 = companionKind(), g0 = d.gen && typeof d.gen.n === 'number' ? d.gen : { n: 1, start: 0, hist: [] }; const by = {}; by[k0] = { acc: 0, since: Math.min(g0.start || 0, s.xp), n: g0.n || 1, hist: [], done: false }; (g0.hist || []).forEach(x => { const k = KINDS[x.kind] ? x.kind : 'tree'; const pp = by[k] = by[k] || { acc: 0, since: null, n: 1, hist: [], done: true }; pp.hist.push({ n: x.n, at: x.at, xp: x.xp }); if (k !== k0) pp.n = Math.max(pp.n, (x.n || 1) + 1); }); d.pets = { active: k0, by }; save(); }
      const kind = companionKind();
      const pet = d.pets.by[kind] = d.pets.by[kind] || { acc: 0, since: s.xp, n: 1, hist: [], done: false }; if (pet.since == null || pet.since > s.xp) pet.since = s.xp;
      const gen = { n: pet.n, hist: pet.hist };
      const xpRel = (pet.acc || 0) + s.xp - pet.since, lvR = Math.floor(Math.sqrt(xpRel / 40)) + 1, g = growthOf({ level: lvR, lvPct: (xpRel - 40 * (lvR - 1) ** 2) / (40 * lvR ** 2 - 40 * (lvR - 1) ** 2) });
      const st = window.StudyTGrow ? window.StudyTGrow.stageOf(kind, g) : { name: '', desc: '', next: g >= 1 ? null : 1 };
      return { s, d, kind, pet, gen, xpRel, g, st };
    }
    function switchPet(k) {
      const { s, d, kind, pet, xpRel, st } = petState(); if (k === kind || !KINDS[k]) return;
      if (st.next == null) { pet.hist.push({ n: pet.n, at: Date.now(), xp: xpRel }); pet.n++; pet.done = true; pet.acc = 0; }
      else { if (!swapsLeft()) return; d.pets.swaps = (+d.pets.swaps || 0) + 1; pet.acc = xpRel; }
      pet.since = null; const nx = d.pets.by[k] = d.pets.by[k] || { acc: 0, since: null, n: 1, hist: [], done: false };
      if (nx.done) { nx.done = false; nx.acc = 0; } nx.since = s.xp; d.pets.active = k; d.companion = k;
      try { localStorage.setItem('studyt_companion', k); localStorage.removeItem(seenKey()); } catch (_) {} save();
      if (gw.ctrl) { try { gw.ctrl.dispose(); } catch (_) {} } gw = { stage: null, host: null, ctrl: null, loading: false, key: '', failed: false };
      toast(KINDS[k][0] + ' ' + KINDS[k][1] + (nx.hist.length ? ' bắt đầu vòng đời thứ ' + nx.n + '.' : ' là bạn đồng hành mới của bạn.'), 'ok');
      if (E.active() === 'badges') renderBadges();
    }
    /* Nông trại mở trong hộp nổi từ nút cạnh chuỗi ngày: xem mọi bạn đã nuôi, đổi con vật */
    let farmDlg = null;
    function openFarm(ask) {
      if (farmDlg) farmDlg.close();
      const back = document.activeElement;
      const dlg = make('div', 'gw-modal st-farmdlg'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Nông trại của bạn');
      const box = make('div', 'gw-mbox'), hd = make('div', 'gw-mhd'), body = make('div', 'st-farmin'); hd.append(make('b', '', '🏡 Nông trại của bạn'));
      const x = make('button', 'gw-mx'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; hd.append(x);
      box.append(hd, body); dlg.append(box); document.body.append(dlg);
      const esc = e => { if (e.key === 'Escape' && !document.querySelector('.gw-modal:not(.st-farmdlg)')) { e.stopImmediatePropagation(); close(); } };
      const close = () => { dlg.remove(); document.removeEventListener('keydown', esc, true); farmDlg = null; if (back && back.isConnected) back.focus(); };
      farmDlg = { close }; x.onclick = close; dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); document.addEventListener('keydown', esc, true);
      const draw = asking => {
        const { d, kind, g, st } = petState(), by = d.pets.by, left = swapsLeft(), grown = st.next == null; let shown = 0;
        body.replaceChildren();
        const top = make('div', 'st-farmtop'), sw = make('span', 'st-swaps');
        for (let i = 0; i < SWAPS; i++) sw.append(make('i', i < left ? '' : 'off'));
        sw.append(document.createTextNode(grown ? 'Đổi không tốn lượt' : 'Còn ' + left + ' lượt đổi'));
        top.append(make('p', '', grown ? KINDS[kind][1] + ' đã trưởng thành. Chọn bạn mới để nuôi tiếp.' : 'Bấm vào con vật để xem mô hình 3D. Muốn nuôi con khác khi chưa lớn hẳn thì dùng lượt đổi.'), sw); body.append(top);
        const field = make('div', 'gw-field');
        Object.keys(KINDS).forEach((k, idx) => {
          const pp = by[k], [ic, lb] = KINDS[k], had = !!pp && (pp.hist.length || k === kind || (pp.acc || 0) > 0), n = pp ? pp.hist.length : 0;
          const wrap = make('div', 'st-pet'), cell = make('button', 'gw-fcell' + (had ? '' : ' empty') + (k === kind ? ' cur' : '')); cell.type = 'button'; cell.style.setProperty('--i', idx);
          cell.append(ci('gw-fic', k), make('b', '', lb), make('small', '', k === kind ? 'Thế hệ ' + pp.n : n ? 'Trưởng thành ' + n + ' lần' : had ? 'Đang nghỉ · ' + (pp.acc || 0) + ' XP' : 'Chưa nuôi'));
          if (n) cell.append(make('i', 'gw-fbadge', '×' + n));
          cell.addEventListener('click', () => farmDetail(k, pp || { n: 1, hist: [] }, k === kind ? g : had && !n ? growthOf(lvOf(pp.acc || 0)) : 1, k === kind));
          wrap.append(cell);
          if (k !== kind) { const b = btn('Nuôi ' + lb.toLowerCase(), () => draw(k), ''); b.classList.add('st-swapbtn'); if (!grown && !left) { b.disabled = true; b.title = 'Đã hết lượt đổi'; } wrap.append(b); } else wrap.append(make('span', 'st-petnow', 'Đang nuôi'));
          field.append(wrap); if (had) shown++;
        });
        body.append(field);
        if (asking && asking !== kind && (grown || left)) {
          const q = make('div', 'st-swapask'), acts = make('div');
          acts.append(btn('Để sau', () => draw()), btn('Đổi sang ' + KINDS[asking][1].toLowerCase(), () => { switchPet(asking); draw(); }, 'primary'));
          q.append(make('span', '', grown ? 'Cho ' + KINDS[kind][1].toLowerCase() + ' vào nông trại và nuôi ' + KINDS[asking][1].toLowerCase() + '?' : 'Dùng 1 trong ' + left + ' lượt để nuôi ' + KINDS[asking][1].toLowerCase() + '? ' + KINDS[kind][1] + ' giữ nguyên XP đã có.'), acts);
          body.append(q); q.scrollIntoView({ block: 'nearest' }); acts.lastChild.focus();
        }
        body.append(make('p', 'gw-fsum', shown + '/' + Object.keys(KINDS).length + ' loài · ' + Object.values(by).reduce((a, x) => a + x.hist.length, 0) + ' lần trưởng thành'));
      };
      draw(ask); if (!ask) setTimeout(() => { x.focus({ preventScroll: true }); box.scrollTop = dlg.scrollTop = 0; }, 30);
    }
    const lvOf = xp => { const L = Math.floor(Math.sqrt(xp / 40)) + 1; return { level: L, lvPct: (xp - 40 * (L - 1) ** 2) / (40 * L ** 2 - 40 * (L - 1) ** 2) }; };
    P.openFarm = openFarm;

    /* v97: nhiệm vụ hằng ngày. v98: năm việc mỗi ngày, tiến độ tự tính từ dữ liệu học, bấm Nhận để cộng XP. */
    const ci = (cls, n) => { const e = make('span', cls); e.dataset.ci = n; return e; };
    const BADGE_CI = {'first': 'sprout', 'streak3': 'flame', 'streak7': 'bolt', 'streak30': 'mountain', 'focus10': 'timer', 'focus50': 'brain', 'rev100': 'cards', 'rev1000': 'trophy', 'cards100': 'books', 'notes20': 'pencil', 'tasks20': 'check', 'journal7': 'journal', 'perfect': 'hundred', 'quiz10': 'target', 'fix10': 'wrench', 'roadmap': 'map'};
    const at = v => { try { return v ? dk(v) : ''; } catch (_) { return ''; } };
    const QUESTS = {
      min: ['timer', 'Học 25 phút', 25, 20, 'study', (d, t, s) => s.byDay[t] || 0, () => true],
      rev: ['cards', 'Ôn 10 thẻ nhớ', 10, 15, 'review', (d, t) => (d.reviewLog || []).filter(x => at(x.at) === t).length, d => (d.cards || []).length >= 10],
      quiz: ['target', 'Đúng 8 câu luyện tập', 8, 15, 'quiz', (d, t) => (d.quizLog || []).filter(x => at(x.at) === t).reduce((a, x) => a + (+x.correct || 0), 0), d => (d.cards || []).length >= 4],
      task: ['check', 'Xong 1 việc trong kế hoạch', 1, 10, 'plan', (d, t) => (d.tasks || []).filter(x => x.done && at(x.doneAt) === t).length, () => true],
      note: ['pencil', 'Viết 1 ghi chú', 1, 10, 'notebook', (d, t) => (d.notes || []).filter(x => at(x.createdAt) === t).length, () => true],
      jour: ['journal', 'Viết nhật ký hôm nay', 1, 10, 'journal', (d, t) => (d.journal || []).filter(x => x.date === t).length, () => true],
      fix: ['wrench', 'Sửa 1 lỗi trong Sổ lỗi sai', 1, 15, 'mistakes', (d, t) => (d.mistakes || []).filter(x => at(x.fixedAt) === t).length, d => (d.mistakes || []).some(x => !x.fixedAt)],
      ask: ['chat', 'Hỏi gia sư AI 1 câu', 1, 10, 'room', (d, t) => (d.chats || []).reduce((a, c) => a + (c.turns || []).filter(x => at(x.sent) === t).length, 0), () => true],
      twice: ['bolt', 'Học 2 phiên trong ngày', 2, 15, 'study', (d, t) => (d.sessions || []).filter(x => at(x.at) === t).length, () => true],
      sharp: ['hundred', 'Một bài luyện đúng từ 80%', 1, 15, 'quiz', (d, t) => (d.quizLog || []).some(x => at(x.at) === t && +x.total >= 5 && x.correct / x.total >= .8) ? 1 : 0, d => (d.cards || []).length >= 5],
      next: ['calendar', 'Lên 1 việc cho ngày mai', 1, 10, 'plan', (d, t) => { const m = dk(new Date(new Date(t + 'T12:00:00').getTime() + DAY)); return (d.tasks || []).filter(x => x.due === m).length; }, () => true],
      road: ['map', 'Xong 1 chủ đề trong lộ trình', 1, 15, 'roadmap', (d, t) => (d.roadmaps || []).reduce((a, r) => a + (r.topics || []).filter(x => x.done && at(x.doneAt) === t).length, 0), d => (d.roadmaps || []).some(r => (r.topics || []).some(x => !x.done))]
    };
    const BONUS = 30, PER_DAY = 5;
    function questDay(create) {
      const d = D(), t = dk(today0()); let r = (d.quests || []).find(x => x.id === t);
      const more = r && create && !r.bonus && r.pick.length < PER_DAY; /* ngày đã có sẵn 3 việc thì bù thêm cho đủ, phần đã nhận giữ nguyên */
      if (create && (!r || more)) {
        let seed = [...(t + (P.key ? P.key() : ''))].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
        const rnd = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647, pool = Object.keys(QUESTS).filter(k => k !== 'min' && !(r && r.pick.includes(k)) && QUESTS[k][6](d)), pick = r ? r.pick : ['min'];
        while (pick.length < PER_DAY && pool.length) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
        if (r) r.updatedAt = new Date().toISOString(); else { r = { id: t, pick, got: {}, bonus: false, xp: 0, updatedAt: new Date().toISOString() }; arr('quests').unshift(r); }
        save();
      }
      return r;
    }
    function questReady() { const r = questDay(false); if (!r) return 0; const d = D(), s = stats(); const n = r.pick.filter(k => QUESTS[k] && !r.got[k] && QUESTS[k][5](d, r.id, s) >= QUESTS[k][2]).length; return n + (!r.bonus && r.pick.every(k => r.got[k]) ? 1 : 0); }
    /* v101: ngày mệt. Chọn "Mệt" trong Nhật ký hoặc bấm "Hôm nay mình mệt": chỉ còn một việc nhỏ, làm xong vẫn giữ chuỗi. Tối đa 2 ngày trong 7 ngày. */
    const restWeek = () => (D().rests || []).filter(k => (today0() - new Date(k + 'T00:00:00')) / DAY < 7 && k !== dk(today0())).length;
    function tired() { const d = D(), t = dk(today0()), j = (d.journal || []).find(x => x.date === t); return d.tiredDay === t || (d.tiredDay !== '-' + t && !!j && +j.mood === 0); }
    const restDone = () => (D().rests || []).includes(dk(today0()));
    function restCard(rerender) {
      const t = dk(today0()), sec = make('section', 'stpro-card st-quests st-rest'), hd = make('div', 'st-qh'), full = restWeek() >= 2;
      hd.append(make('h3', '', 'Hôm nay làm nhẹ thôi')); sec.append(hd);
      const back = btn('Mình ổn lại rồi', () => { D().tiredDay = '-' + t; save(); rerender(); });
      if (restDone()) { sec.append(make('p', '', 'Xong việc nhỏ của hôm nay, chuỗi ngày học vẫn giữ. Nghỉ cho khỏe nhé.'), back); return sec; }
      const cards = (D().cards || []).slice().sort((a, b) => (a.due || 0) - (b.due || 0)).slice(0, 3), box = make('div', 'st-restbox'); let i = 0;
      const fin = () => { if (!full) { D().rests = [...(D().rests || []), t].slice(-120); save(); toast('Đã giữ chuỗi ngày học', 'ok'); } rerender(); };
      const show = () => {
        box.replaceChildren(); if (i >= cards.length) { fin(); return; }
        const c = cards[i], a = make('p', 'st-rest-a', c.a); a.hidden = true;
        const nx = btn('Tiếp', () => { i++; show(); }, 'primary'); nx.hidden = true;
        box.append(make('small', '', 'Thẻ ' + (i + 1) + '/' + cards.length), make('b', '', c.q), a, btn('Xem đáp án', e => { a.hidden = false; nx.hidden = false; e.target.remove(); nx.focus(); }), nx);
      };
      sec.append(make('p', '', full ? 'Tuần này bạn đã dùng 2 ngày nghỉ nhẹ, nên hôm nay chuỗi chỉ được giữ khi có phiên học. Vẫn có thể xem 3 thẻ cho đỡ quên.' : cards.length ? 'Các nhiệm vụ khác tạm ẩn. Xem lại 3 thẻ là giữ được chuỗi ngày học.' : 'Các nhiệm vụ khác tạm ẩn. Đọc lại một trang bất kỳ rồi bấm nút là giữ được chuỗi ngày học.'), box);
      const row = make('div', 'stpro-row'); row.append(cards.length ? btn('Xem 3 thẻ', e => { e.target.remove(); show(); }, 'primary') : btn('Mình đọc xong rồi', fin, 'primary'), back); sec.append(row); return sec;
    }
    function questCard(rerender) {
      if (tired()) return restCard(rerender);
      const r = questDay(true), d = D(), s = stats(), sec = make('section', 'stpro-card st-quests'), hd = make('div', 'st-qh');
      const done = r.pick.filter(k => r.got[k]).length, left = new Date(today0().getTime() + DAY + 3600000), hrs = Math.max(1, Math.ceil((new Date(left.getFullYear(), left.getMonth(), left.getDate()) - Date.now()) / 3600000));
      const dots = make('div', 'st-qdots'); dots.setAttribute('aria-hidden', 'true');
      r.pick.filter(k => QUESTS[k]).forEach(k => dots.append(make('i', r.got[k] ? 'got' : QUESTS[k][5](d, r.id, s) >= QUESTS[k][2] ? 'ok' : '')));
      { const tb = btn('Hôm nay mình mệt', () => { D().tiredDay = dk(today0()); save(); rerender(); }); tb.classList.add('st-tiredbtn'); hd.append(tb); }
      hd.prepend(make('h3', '', 'Nhiệm vụ hằng ngày'), dots, make('small', '', done + '/' + r.pick.length + ' đã nhận · đổi mới sau ' + hrs + ' giờ')); sec.append(hd);
      const take = (xp, mark, msg) => { mark(); r.xp = (+r.xp || 0) + xp; r.updatedAt = new Date().toISOString(); save(); toast(msg + ' · +' + xp + ' XP', 'ok'); rerender(); };
      const list = make('div', 'st-qs');
      r.pick.filter(k => QUESTS[k]).forEach(k => {
        const [ic, name, max, xp, tabId, val] = QUESTS[k], v = Math.min(max, val(d, r.id, s)), got = !!r.got[k], ok = got || v >= max;
        const row = make('div', 'st-q' + (ok ? ' done' : '')), top = make('div', 'st-q-top'), prog = make('div', 'st-q-prog'), bar = make('span', 'st-q-bar'), f = make('i');
        f.style.width = Math.round((got ? 1 : v / max) * 100) + '%'; bar.append(f); prog.append(bar, make('span', '', (got ? max : v) + '/' + max));
        top.append(ci('st-q-ic', ic), make('span', 'st-q-xp', '+' + xp + ' XP')); row.append(top, make('b', '', name), prog);
        if (got) row.append(make('span', 'st-q-got', '✓ Đã nhận'));
        else if (ok) row.append(btn('Nhận', () => take(xp, () => { r.got[k] = Date.now(); }, name), 'primary'));
        else row.append(btn('Làm ngay', () => go(tabId)));
        list.append(row);
      });
      sec.append(list);
      const all = r.pick.every(k => r.got[k]), bn = make('div', 'st-qbonus');
      bn.append(make('span', '', r.bonus ? 'Bạn đã nhận thưởng cả ' + r.pick.length + ' nhiệm vụ hôm nay.' : 'Nhận đủ ' + r.pick.length + ' nhiệm vụ được thêm ' + BONUS + ' XP.'));
      if (!r.bonus) { const b = btn('Nhận thưởng', () => take(BONUS, () => { r.bonus = true; confetti(); }, 'Đủ nhiệm vụ hôm nay'), 'primary'); b.disabled = !all; bn.append(b); }
      sec.append(bn); return sec;
    }
    function renderBadges() {
      B.replaceChildren(); checkBadges(true); const s = stats(), d = D();
      // v92: mỗi lúc nuôi MỘT bạn đồng hành; nuôi trưởng thành mới chọn được bạn mới; bạn cũ vẫn giữ trong Nông trại, chọn lại là sang vòng đời tiếp
      const { kind, pet, gen, xpRel, g, st } = petState();
      const gotN = BADGES.filter(b => d.badges && d.badges[b[0]]).length;
      // sức sống: nghỉ học nhiều ngày thì bạn đồng hành héo/mệt dần (không bao giờ mất tiến độ), học lại là hồi phục ngay
      const lastDay = Object.keys(s.byDay).filter(k => s.byDay[k] > 0).sort().pop();
      const away = lastDay ? Math.round((today0() - new Date(lastDay + 'T00:00:00')) / DAY) : 0;
      const vital = away <= 1 ? 1 : Math.max(.2, 1 - (away - 1) * .2);
      ensureStage(kind, g, gotN + pet.hist.length * 2);
      if (gw.host) gw.host.style.filter = vital < 1 ? 'saturate(' + (.3 + .7 * vital).toFixed(2) + ') brightness(' + (.78 + .22 * vital).toFixed(2) + ')' : '';
      const hero = make('section', 'gw-hero');
      const ov = make('div', 'gw-over');
      const nm = make('h3'); nm.append(ci('', kind), document.createTextNode(st.name)); const mini = make('small', '', 'Cấp ' + s.level); nm.append(mini);
      ov.append(nm, make('p', 'stn-eyebrow', 'Bạn đồng hành · Cấp ' + s.level + ' · Thế hệ ' + gen.n), make('p', 'gw-desc', st.desc));
      if (st.next != null) {
        const need = Math.max(0, xpForGrowth(st.next) - xpRel), from = xpForGrowth(STAGE_FROM(kind, g)), to = xpForGrowth(st.next);
        const bar = make('div', 'gw-bar'); const f = make('i'); f.style.width = Math.round(clamp01((xpRel - from) / Math.max(1, to - from)) * 100) + '%'; bar.append(f);
        ov.append(bar, make('small', 'gw-next', 'Còn ' + need + ' XP nữa đến giai đoạn "' + st.nextName + '"'));
      } else {
        ov.append(make('small', 'gw-next', 'Đã trưởng thành hoàn toàn 🎉 Giờ bạn có thể chọn bạn đồng hành mới bên dưới, hoặc gieo thế hệ mới — bạn cũ vẫn ở trong Nông trại.'));
        const nb = btn('🌰 Gieo thế hệ ' + (gen.n + 1), () => { pet.hist.push({ n: pet.n, at: Date.now(), xp: xpRel }); pet.n++; pet.since = s.xp; pet.acc = 0; pet.done = false; try { localStorage.removeItem(seenKey()); } catch (_) {} save(); confetti(); toast(KINDS[kind][0] + ' ' + KINDS[kind][1] + ' thế hệ ' + (gen.n - 1) + ' đã vào Vườn kỷ niệm. Bắt đầu thế hệ ' + gen.n + '!', 'ok'); if (gw.ctrl) { try { gw.ctrl.dispose(); } catch (_) {} } gw = { stage: null, host: null, ctrl: null, loading: false, key: '', failed: false }; renderBadges(); }, 'primary');
        nb.classList.add('gw-newgen'); ov.append(nb);
      }
      const vt = make('div', 'gw-vital' + (vital < .6 ? ' low' : vital < 1 ? ' mid' : '')); const vb = make('i'); const vf = make('u'); vf.style.width = Math.round(vital * 100) + '%'; vb.append(vf);
      const goal = +(d.dailyGoal || d.goal || 60) || 60, fed = Math.min(goal, s.todayMin);
      vt.append(make('span', '', '❤️ Sức sống ' + Math.round(vital * 100) + '%'), vb, make('small', '', vital < 1 ? 'Bạn đã nghỉ ' + away + ' ngày nên ' + KINDS[kind][1].toLowerCase() + ' đang mệt. Học vài phút hôm nay để hồi phục ngay.' : 'Hôm nay đã nuôi ' + fed + '/' + goal + ' phút · học đều mỗi ngày để luôn khỏe mạnh.'));
      ov.append(vt); if (window.StudyTPeek) window.StudyTPeek(ov, k => k.matches('h3,.gw-bar'), 'Bạn đồng hành: ' + st.name);
      const fsb = make('button', 'gw-fs'); fsb.type = 'button'; const paintFs = () => { const on = document.fullscreenElement === gw.stage; fsb.innerHTML = on ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; fsb.title = on ? 'Thu nhỏ' : 'Xem toàn màn hình'; fsb.setAttribute('aria-label', fsb.title); };
      fsb.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (gw.stage.requestFullscreen) gw.stage.requestFullscreen().catch(() => toast('Trình duyệt không cho phép toàn màn hình.', 'warn')); }); paintFs(); document.addEventListener('fullscreenchange', paintFs);
      const pick = make('div', 'gw-pick'); pick.setAttribute('role', 'radiogroup'); pick.setAttribute('aria-label', 'Chọn bạn đồng hành');
      Object.entries(KINDS).forEach(([k, [ic, lb]]) => {
        const can = kind === k || st.next == null || swapsLeft() > 0, had = d.pets.by[k];
        const b = make('button', (kind === k ? 'on' : '') + (can ? '' : ' lock')); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(kind === k)); b.title = can ? lb + (had && had.hist.length ? ' · đã nuôi ' + had.hist.length + ' lần' : '') : lb + ' · đã hết lượt đổi, nuôi ' + KINDS[kind][1].toLowerCase() + ' trưởng thành để chọn bạn mới'; b.setAttribute('aria-label', b.title);
        b.append(ci('gw-pic', k), make('span', 'gw-plb', lb)); if (!can) b.append(make('span', 'gw-lock', '🔒'));
        b.addEventListener('click', () => { if (companionKind() === k) return;
          if (!can) { toast('Bạn đã dùng hết 2 lượt đổi. Nuôi ' + KINDS[kind][1].toLowerCase() + ' trưởng thành (còn ' + Math.max(0, xpForGrowth(1) - xpRel) + ' XP) là được chọn bạn mới.', 'warn'); return; }
          if (st.next == null) switchPet(k); else openFarm(k); });
        pick.append(b);
      });
      gw.stage.querySelectorAll('.gw-over,.gw-pick,.gw-hint,.gw-fs').forEach(x => x.remove());
      gw.stage.append(ov, pick, fsb);
      hero.append(gw.stage);
      B.append(hero);
      B.append(questCard(renderBadges));
      const kp = make('div', 'gw-kpis');
      [['star', 'Cấp ' + s.level, s.xp + ' XP'], ['timer', fmtMin(s.totalMin), 'Tổng thời gian'], ['flame', s.best + ' ngày', 'Chuỗi dài nhất'], ['cards', s.reviews, 'Lượt ôn thẻ'], ['check', s.tasksDone, 'Việc hoàn thành'], ['medal', gotN + '/' + BADGES.length, 'Cột mốc']].forEach(([ic, v, t]) => { const k = make('div', 'gw-kpi'); k.append(ci('gw-kic', ic), make('b', '', String(v)), make('small', '', t)); kp.append(k); });
      B.append(kp);
      const how = make('section', 'stpro-card gw-how');
      how.append(make('h3', '', KINDS[kind][1] + ' lớn lên nhờ điểm kinh nghiệm (XP)'),
        make('p', 'stpro-muted', '1 phút học = 1 XP · 1 lượt ôn thẻ = 2 · 1 câu luyện đúng = 1 · 1 việc xong = 5 · 1 chủ đề lộ trình = 8 · 1 lỗi đã sửa = 5 · 1 ghi chú = 3 · 1 trang nhật ký = 10 · nhiệm vụ hằng ngày = 10 đến 20. Đạt cấp 12 (' + xpForGrowth(1) + ' XP) là ' + KINDS[kind][4]));
      const list = make('div', 'gw-miles');
      /* v98: việc gần xong đứng trước, cột mốc đã đạt nằm sau */
      const near = b => { const [v, max] = b[4](s); return d.badges && d.badges[b[0]] ? -1 : Math.min(1, v / max); };
      BADGES.slice().sort((a, b) => near(b) - near(a)).forEach(([id, , name, desc, fn]) => {
        const [v, max] = fn(s), got = d.badges && d.badges[id];
        const row = make('div', 'gw-mile' + (got ? ' got' : ''));
        const info = make('div', 'gw-minfo'); info.append(make('b', '', name), make('small', '', desc));
        const right = make('div', 'gw-mright');
        if (got) right.append(make('em', '', '✓ Đạt ngày ' + new Date(got).toLocaleDateString('vi-VN')));
        else { const m = make('div', 'gw-mbar'); const f = make('i'); f.style.width = Math.min(100, Math.round(v / max * 100)) + '%'; m.append(f); right.append(m, make('small', '', Math.min(v, max) + '/' + max)); }
        row.append(ci('gw-mic', BADGE_CI[id] || 'medal'), info, right);
        list.append(row);
      });
      const mh = make('div', 'gw-mhead'); mh.append(make('h3', '', 'Các cột mốc'), make('span', '', 'Đã đạt ' + gotN + '/' + BADGES.length));
      how.append(mh, list);
      B.append(how);
    }
    function farmDetail(k, pp, growth, cur) {
      const [ic, lb] = KINDS[k]; const dlg = make('div', 'gw-modal'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', lb);
      const box = make('div', 'gw-mbox'); const hd = make('div', 'gw-mhd'); const ttl = make('b'); ttl.append(ci('', k), document.createTextNode(' ' + lb + (cur ? ' · đang nuôi' : ''))); hd.append(ttl);
      const x = make('button', 'gw-mx'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; hd.append(x);
      const view = make('div', 'gw-mview'); view.append(make('div', 'gw-loading', 'Đang dựng mô hình 3D…'));
      const info = make('div', 'gw-minfo2'); const st = window.StudyTGrow ? window.StudyTGrow.stageOf(k, growth) : { name: '' };
      info.append(make('p', '', (cur ? 'Giai đoạn hiện tại: ' : 'Hình dáng trưởng thành: ') + st.name), make('h4', '', 'Các vòng đời'));
      const ul = make('ul', 'gw-gens'); pp.hist.slice().reverse().forEach(h0 => ul.append(make('li', '', 'Thế hệ ' + h0.n + ' · trưởng thành ' + new Date(h0.at).toLocaleDateString('vi-VN') + ' · ' + h0.xp + ' XP'))); if (cur) ul.prepend(make('li', 'now', 'Thế hệ ' + pp.n + ' · đang lớn')); if (!ul.children.length) ul.append(make('li', '', 'Chưa có vòng đời nào hoàn tất.'));
      info.append(ul); box.append(hd, view, info); dlg.append(box); document.body.append(dlg);
      let ctrl = null; const close = () => { try { ctrl && ctrl.dispose(); } catch (_) {} dlg.remove(); document.removeEventListener('keydown', esc); }; const esc = e => { if (e.key === 'Escape') close(); };
      x.onclick = close; dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); document.addEventListener('keydown', esc); setTimeout(() => x.focus(), 30);
      if (window.StudyTGrow) window.StudyTGrow.mount(view, { kind: k, growth, from: growth, extras: pp.hist.length * 2, seed: userSeed() + k.length }).then(c => { ctrl = c; view.querySelector('.gw-loading')?.remove(); if (!dlg.isConnected) { try { c.dispose(); } catch (_) {} } }).catch(() => { view.replaceChildren(make('div', 'gw-loading gw-fail', 'Không tải được cảnh 3D.')); });
    }
    const STAGE_FROM = (kind, g) => { let f = 0; ((window.StudyTGrow && window.StudyTGrow.STAGES[kind]) || []).forEach(s => { if (g >= s[0]) f = s[0]; }); return f; };
    onShow.badges = renderBadges;

    /* ================= TẬP TRUNG: âm thanh nền + Zen ================= */
    const SP = paneOf('study');
    if (SP) {
      const card = make('section', 'stpro-card stn-ambient'); card.append(make('h3', '', 'Âm thanh nền'));
      card.append(make('p', 'stpro-muted', 'Âm thanh được tạo trực tiếp trên máy, không cần tải về, không cần mạng.'));
      const seg = make('div', 'stn-seg'); let ctx = null, src = null, gain = null, kind = 'off';
      const vol = make('input'); vol.type = 'range'; vol.min = '0'; vol.max = '100'; vol.value = String(D().ambientVol ?? 40); vol.setAttribute('aria-label', 'Âm lượng âm thanh nền');
      function noise(type) {
        const sr = ctx.sampleRate, buf = ctx.createBuffer(1, sr * 4, sr), ch = buf.getChannelData(0); let last = 0, b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < ch.length; i++) { const w = Math.random() * 2 - 1; if (type === 'brown') { last = (last + .02 * w) / 1.02; ch[i] = last * 3.2; } else if (type === 'pink') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; ch[i] = (b0 + b1 + b2 + w * .1848) * .11; } else ch[i] = w * .35; }
        return buf;
      }
      function play(k) {
        stop(); kind = k; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); if (k === 'off') return;
        try {
          const A = window.AudioContext || window.webkitAudioContext; ctx = ctx || new A(); if (ctx.state === 'suspended') ctx.resume();
          src = ctx.createBufferSource(); src.buffer = noise(k === 'rain' ? 'pink' : k === 'ocean' ? 'brown' : k === 'white' ? 'white' : 'brown'); src.loop = true;
          gain = ctx.createGain(); gain.gain.value = (+vol.value / 100) * .5; let node = src;
          if (k === 'rain') { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400; node.connect(hp); node = hp; }
          if (k === 'ocean') { const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .09; lg.gain.value = .22; const g2 = ctx.createGain(); g2.gain.value = .3; lfo.connect(lg); lg.connect(g2.gain); lfo.start(); node.connect(g2); node = g2; src._lfo = lfo; }
          if (k === 'cafe') { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .4; node.connect(bp); node = bp; }
          node.connect(gain); gain.connect(ctx.destination); src.start();
        } catch (_) { toast('Trình duyệt không hỗ trợ phát âm thanh.', 'warn'); }
      }
      function stop() { try { if (src) { src.stop(); if (src._lfo) src._lfo.stop(); } } catch (_) {} src = null; }
      [['off', 'Tắt'], ['rain', '🌧 Mưa'], ['ocean', '🌊 Sóng biển'], ['cafe', '☕ Quán cà phê'], ['white', '〰 Tiếng ồn trắng']].forEach(([k, l]) => { const b = btn(l, () => play(k), k === 'off' ? 'on' : ''); b.dataset.k = k; seg.append(b); });
      vol.addEventListener('input', () => { if (gain) gain.gain.value = (+vol.value / 100) * .5; });
      vol.addEventListener('change', () => { D().ambientVol = +vol.value; save(); });
      const vr = make('label', 'stn-vol'); vr.append(make('span', '', '🔈'), vol, make('span', '', '🔊'));
      card.append(seg, vr);
      SP.append(card);
      E.shell.addEventListener('transitionend', () => {});
      const obs = new MutationObserver(() => { if (!E.shell.classList.contains('stpro-open')) play('off'); }); obs.observe(E.shell, { attributes: true, attributeFilter: ['class'] });

      // Chế độ Zen
      const clockCard = SP.querySelector('.stplus-clock') && SP.querySelector('.stplus-clock').closest('.stpro-card');
      if (clockCard) {
        clockCard.classList.add('stn-focuscard');
        // Sắp lại: đồng hồ bên trái, cài đặt bên phải
        const clockEl = clockCard.querySelector('.stplus-clock');
        const timerBox = make('div', 'stn-fc-timer'), setBox = make('div', 'stn-fc-set'), wrapBox = make('div', 'stn-fc-wrap');
        const pill = [...clockCard.children].find(x => x.classList && x.classList.contains('stpro-pill'));
        const info = clockEl.nextElementSibling, ctlRow = [...clockCard.children].filter(x => x.classList && x.classList.contains('stpro-row')).pop();
        [pill, clockEl, info, clockCard.querySelector(':scope > .stfg'), ctlRow].forEach(x => x && timerBox.append(x));
        [...clockCard.querySelectorAll(':scope > .stpro-field, :scope > .stplus-check')].forEach(x => setBox.append(x));
        wrapBox.append(timerBox, setBox); clockCard.append(wrapBox);
        const h = clockCard.querySelector(':scope > h3'); if (h) h.textContent = 'Phiên tập trung';
        const zen = btn('⛶ Chế độ Zen', () => toggleZen(), '');
        zen.classList.add('stn-zenbtn');
        const ctl = clockCard.querySelector('.stplus-clock') && [...clockCard.querySelectorAll('.stpro-row')].pop();
        if (ctl) ctl.append(zen);
        function toggleZen(force) { const on = force !== undefined ? force : !E.app.classList.contains('stn-zen'); E.app.classList.toggle('stn-zen', on); zen.textContent = on ? '✕ Thoát Zen' : '⛶ Chế độ Zen'; if (on) { try { E.shell.requestFullscreen && E.shell.requestFullscreen().catch(() => {}); } catch (_) {} } else if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); } }
        // v90: thanh trên Zen (toàn màn hình, sáng/tối) + thanh tiến độ phiên
        const zbar = make('div', 'stn-zbar'); const zl = make('div', 'stn-zbar-l'); zl.append(make('span', 'stn-zdot'), make('b', '', 'Phiên tập trung'), make('small', 'stn-zsub', ''));
        const zr = make('div', 'stn-zbar-r');
        const fsb = make('button', 'stn-zicon'); fsb.type = 'button'; const paintFs = () => { const on = !!document.fullscreenElement; fsb.innerHTML = on ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; fsb.title = on ? 'Thu nhỏ' : 'Toàn màn hình'; fsb.setAttribute('aria-label', fsb.title); };
        fsb.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else (E.shell.requestFullscreen ? E.shell.requestFullscreen() : Promise.reject()).catch(() => {}); }); paintFs(); document.addEventListener('fullscreenchange', paintFs);
        zr.append(fsb); if (window.StudyTTheme) zr.append(window.StudyTTheme.button('stn-zicon'));
        zbar.append(zl, zr); clockCard.append(zbar);
        const zprog = make('div', 'stn-zprog'); const zf = make('i'); zprog.append(zf); clockEl.after(zprog);
        setInterval(() => { if (!E.app.classList.contains('stn-zen')) return; const t = clockEl.textContent.trim(), [m, sec] = t.split(':').map(Number), left = (m || 0) * 60 + (sec || 0); const pill2 = clockCard.querySelector('.stpro-pill'); const brk = pill2 && /NGHỈ/i.test(pill2.textContent); const full = Math.max(60, (+((clockCard.querySelector('input[type=number]') || {}).value) || 25) * 60); zf.style.width = (brk ? 100 : Math.max(0, Math.min(100, (1 - left / full) * 100))) + '%'; zprog.classList.toggle('brk', !!brk); const subj = clockCard.querySelector('input:not([type]), input[type=text]'); zbar.querySelector('.stn-zsub').textContent = subj && subj.value.trim() ? '· ' + subj.value.trim() : ''; }, 500);
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && E.app.classList.contains('stn-zen')) { e.stopImmediatePropagation(); e.preventDefault(); toggleZen(false); } }, true);
        document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && E.app.classList.contains('stn-zen')) toggleZen(false); });
      }
    }

    /* ================= SỔ TAY: tạo thẻ từ ghi chú ================= */
    const NB = paneOf('notebook');
    if (NB) {
      const c = make('details', 'stpro-card stn-cloze'); const s = make('summary', '', '✨ Biến ghi chú thành thẻ nhớ'); c.append(s);
      c.append(make('p', 'stpro-muted', 'Đặt phần cần nhớ trong {{ }} để tạo thẻ điền khuyết, ví dụ: “Thủ đô của Pháp là {{Paris}}”. Ghi chú không có {{ }} sẽ thành 1 thẻ: tiêu đề → nội dung.'));
      const sel = E.field('Chọn ghi chú', 'select');
      const fillSel = () => { sel.input.replaceChildren(new Option('Tất cả ghi chú có {{ }}', '__cloze')); (D().notes || []).forEach(n => sel.input.add(new Option(n.title, n.id))); };
      c.addEventListener('toggle', () => { if (c.open) fillSel(); });
      c.append(sel.wrap, btn('Tạo thẻ', () => {
        const notes = D().notes || []; const pick = sel.input.value === '__cloze' ? notes.filter(n => /\{\{.+?\}\}/.test(n.content)) : notes.filter(n => n.id === sel.input.value);
        const have = new Set((D().cards || []).map(x => norm(x.q))); let added = 0;
        pick.forEach(n => {
          const cl = [...n.content.matchAll(/\{\{(.+?)\}\}/g)];
          const mk = (q, a) => { if (have.has(norm(q))) return; have.add(norm(q)); arr('cards').push({ id: uid(), q, a, tags: n.subject || n.tags || '', due: Date.now(), interval: 0, reps: 0, fromNote: n.id }); added++; };
          if (cl.length) cl.forEach(m => mk(n.content.replace(m[0], '[ … ]').replace(/\{\{(.+?)\}\}/g, '$1'), m[1].trim()));
          else mk(n.title, n.content);
        });
        save(); toast(added ? 'Đã tạo ' + added + ' thẻ nhớ mới.' : 'Không có thẻ mới (có thể đã tồn tại).', added ? 'ok' : 'warn');
        if (added) E.refresh();
        const rv = byId('review'); if (added && rv) { const b = rv.querySelector('.stn-badge'); if (b) { b.hidden = false; } }
      }, 'primary'));
      NB.insertBefore(c, NB.children[1] || null);
    }

    /* ================= PHÒNG HỌC AI (không gian tự học gốc) ================= */
    const R = panes.room;
    R.classList.add('stn-room-pane');
    let roomFrame = null, roomOwner = '';
    function addStudyCard(item) {
      const q = String(item && item.q || '').trim().slice(0, 500), a = String(item && item.a || '').trim().slice(0, 1500);
      if (!q || !a) return false;
      if ((D().cards || []).some(x => norm(x.q) === norm(q))) { toast('Thẻ này đã có trong Thẻ nhớ.', 'warn'); return false; }
      arr('cards').push({ id: uid(), q, a, tags: item.tags || 'Gia sư AI', due: Date.now(), interval: 0, reps: 0, fromRoom: true });
      save(); E.refresh(); toast('Đã thêm vào Thẻ nhớ – ôn lại theo lịch lặp ngắt quãng.', 'ok');
      return true;
    }
    function renderRoom() {
      const owner = (typeof me !== 'undefined' && me && me.id) || '';
      if (roomFrame && roomOwner === owner && roomFrame.isConnected) return;
      R.replaceChildren();
      if (!owner || !window.StudyTRoom) { R.append(E.empty('Đăng nhập để dùng Phòng học AI.')); return; }
      const wrap = make('div', 'stn-room');
      wrap.close = () => P.close();                       // nút "Quay lại" trong phòng học gọi frameElement.parentNode.close()
      roomFrame = window.StudyTRoom.makeFrame();
      roomFrame.addStudyCard = addStudyCard;
      roomOwner = owner;
      wrap.append(roomFrame); R.append(wrap);
    }
    onShow.room = renderRoom;
    new MutationObserver(() => { if (roomFrame && !document.body.classList.contains('authed')) { R.replaceChildren(); roomFrame = null; roomOwner = ''; } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    /* ================= LỘ TRÌNH ÔN THI ================= */
    const RM = panes.roadmap;
    const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const KIND = { learn: ['Học', 'learn'], review: ['Ôn nhắc', 'review'], total: ['Ôn tổng', 'total'], mock: ['Thi thử', 'mock'], exam: ['Ngày thi', 'exam'], rest: ['Nghỉ', 'rest'] };
    const WLABEL = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
    let rmOpen = '', rmDay = '', rmEdit = false;
    const rmNow = () => new Date().toISOString();
    const dParse = k => new Date(k + 'T00:00:00');
    const addDays = (k, n) => { const d = dParse(k); d.setDate(d.getDate() + n); return dk(d); };
    const fmtDay = (k, o) => dParse(k).toLocaleDateString('vi-VN', o || { weekday: 'short', day: 'numeric', month: 'numeric' });
    const round5 = m => Math.max(10, Math.round(m / 5) * 5);
    let fid = 0;
    function fld(label, tag, ph) { const f = E.field(label, tag || 'input', ph || ''); const id = 'rm-f' + (++fid); f.input.id = id; const l = f.wrap.querySelector('label'); if (l) l.htmlFor = id; return f; }

    /** Parse đề cương: mỗi dòng một chủ đề. "!" ở đầu = khó, "~" = dễ. */
    function parseTopics(text) {
      return String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 120).map(l => {
        let w = 2; if (/^!/.test(l)) w = 3; else if (/^~/.test(l)) w = 1;
        if (/\((khó|kho)\)\s*$/i.test(l)) w = 3; else if (/\((dễ|de)\)\s*$/i.test(l)) w = 1;
        const title = l.replace(/^[!~]+\s*/, '').replace(/^[-•*\d.)\s]+(?=\S)/, m => /^\d+[.)]\s/.test(m) ? m : '').replace(/\s*\((khó|kho|dễ|de)\)\s*$/i, '').trim();
        return { id: uid(), title: title.slice(0, 160), w, done: false };
      }).filter(t => t.title);
    }

    /** Xếp lịch: các ngày học từ `from` tới trước ngày thi (bỏ ngày nghỉ), chia chủ đề theo độ khó,
        chèn ôn nhắc (ngày +1, +3), dành ngày ôn tổng và thi thử. Gọi lại mỗi lần → tự xếp lại khi trễ. */
    function buildPlan(r, from, topicsIn) {
      const exam = r.examDate, rest = r.rest || [], mins = Math.max(15, +r.minutes || 60);
      const days = []; let k = from > (r.start || from) ? from : (r.start || from);
      for (let i = 0; i < 400 && k < exam; i++, k = addDays(k, 1)) if (!rest.includes(dParse(k).getDay())) days.push(k);
      const topics = topicsIn || (r.topics || []).filter(t => !t.done);
      const items = {}; const push = (day, it) => { (items[day] = items[day] || []).push(it); };
      const n = days.length, mockOn = !!r.mock && n >= 3;
      const avail = n - (mockOn ? 1 : 0);
      const review = Math.min(Math.max(0, +r.reviewDays || 0), Math.max(0, avail - (topics.length ? 1 : 0)));
      const learnDays = days.slice(0, avail - review);
      const L = learnDays.length, W = topics.reduce((a, t) => a + (+t.w || 2), 0);
      const span = {};
      if (L && W) {
        const per = W / L; let pos = 0;
        topics.forEach(t => {
          const w = +t.w || 2, a = pos / per, b = (pos + w) / per; pos += w;
          const i0 = Math.floor(a + 1e-9), i1 = Math.max(i0, Math.ceil(b - 1e-9) - 1);
          for (let i = i0; i <= i1 && i < L; i++) {
            const share = Math.min(b, i + 1) - Math.max(a, i);
            push(learnDays[i], { kind: 'learn', topic: t.id, title: t.title, w, minutes: round5(share * mins * 0.8), last: i === Math.min(i1, L - 1), part: i1 > i0 ? (i - i0 + 1) + '/' + (i1 - i0 + 1) : '' });
          }
          span[t.id] = [i0, Math.min(i1, L - 1)];
          [1, 3].forEach(g => { const j = span[t.id][1] + g; if (j < L) push(learnDays[j], { kind: 'review', topic: t.id, title: t.title, minutes: 10 }); });
        });
      } else if (L) {
        // Đã học hết chủ đề: ngày học còn lại dùng để ôn vòng tròn
        const all = r.topics || [];
        learnDays.forEach((d, i) => { if (all.length) { const t = all[i % all.length]; push(d, { kind: 'review', topic: t.id, title: t.title, minutes: round5(mins / 2) }); } });
      }
      const rv = days.slice(avail - review, avail), all = r.topics || [];
      rv.forEach((d, i) => {
        const chunk = all.filter((_, j) => rv.length ? j % rv.length === i : true);
        push(d, { kind: 'total', title: chunk.length ? chunk.slice(0, 4).map(t => t.title).join(' · ') + (chunk.length > 4 ? ' …' : '') : 'Ôn toàn bộ', minutes: mins });
      });
      if (mockOn) push(days[n - 1], { kind: 'mock', title: 'Làm một đề thi thử có bấm giờ, chấm và ghi lỗi sai', minutes: mins });
      push(exam, { kind: 'exam', title: r.name, minutes: 0 });
      return { days, learnDays, items, span, review, mockOn, overload: L ? topics.length / L > 4 : topics.length > 0 };
    }
    function pace(r) {
      const t0 = dk(today0());
      const total = (r.topics || []).reduce((a, t) => a + (+t.w || 2), 0) || 1;
      const doneW = (r.topics || []).filter(t => t.done).reduce((a, t) => a + (+t.w || 2), 0);
      // Kế hoạch gốc (từ ngày bắt đầu, toàn bộ chủ đề): chủ đề nào lẽ ra phải xong trước hôm nay?
      const base = buildPlan(r, r.start || t0, r.topics || []);
      const due = (r.topics || []).filter(t => { const s = base.span[t.id]; return s && base.learnDays[s[1]] < t0; });
      const late = due.filter(t => !t.done).length;
      const left = Math.ceil((dParse(r.examDate) - today0()) / DAY);
      return { pct: doneW / total, doneN: (r.topics || []).filter(t => t.done).length, n: (r.topics || []).length, late, left, ahead: !late && (r.topics || []).filter(t => t.done).length > due.length };
    }
    const rmList = () => arr('roadmaps');
    const rmGet = id => rmList().find(r => r.id === id);
    const touch = r => { r.updatedAt = rmNow(); save(); };
    function todayItems(r) { const t0 = dk(today0()); return (buildPlan(r, t0).items[t0] || []).filter(i => i.kind !== 'exam'); }
    function itemKey(it) { return it.kind + ':' + (it.topic || it.title); }
    function isChecked(r, day, it) { if (it.kind === 'learn' && it.last) { const t = (r.topics || []).find(x => x.id === it.topic); return !!(t && t.done); } return ((r.log || {})[day] || []).includes(itemKey(it)); }
    function setChecked(r, day, it, on) {
      r.log = r.log || {}; const L = new Set(r.log[day] || []); const key = itemKey(it);
      on ? L.add(key) : L.delete(key); r.log[day] = [...L];
      // dọn nhật ký cũ hơn 60 ngày cho gọn dữ liệu đồng bộ
      Object.keys(r.log).forEach(k => { if (k < addDays(dk(today0()), -60)) delete r.log[k]; });
      if (it.kind === 'learn' && it.last) { const t = (r.topics || []).find(x => x.id === it.topic); if (t) { t.done = on; t.doneAt = on ? rmNow() : null; } }
      touch(r);
      if (on) { toast(it.kind === 'learn' && it.last ? 'Xong chủ đề: ' + it.title + ' · +8 XP' : 'Đã xong: ' + KIND[it.kind][0] + ' · ' + it.title, 'ok'); }
      if (on && (r.topics || []).length && (r.topics || []).every(t => t.done)) { toast('Bạn đã học hết đề cương "' + r.name + '"! Phần còn lại là ôn tổng và thi thử.', 'gold'); confetti(); }
    }
    function startItem(r, it) {
      if (it.kind === 'learn') {
        go('study');
        setTimeout(() => { const p = paneOf('study'); const f = p && [...p.querySelectorAll('.stpro-field')].find(x => /Môn học/.test(x.textContent)); const i = f && f.querySelector('input'); if (i) { i.value = (r.subject ? r.subject + ' – ' : '') + it.title; i.dispatchEvent(new Event('input', { bubbles: true })); } toast('Học: ' + it.title + ' · khoảng ' + it.minutes + ' phút'); }, 80);
      } else if (it.kind === 'total') go('review');
      else { quizTag = r.subject || ''; go('quiz'); }
    }

    function kindChip(kind) { return make('span', 'rm-k rm-k-' + KIND[kind][1], KIND[kind][0]); }
    function itemRow(r, day, it, interactive) {
      const row = make('div', 'rm-item rm-' + it.kind);
      const on = isChecked(r, day, it); if (on) row.classList.add('done');
      if (interactive && it.kind !== 'exam') {
        const cb = make('input'); cb.type = 'checkbox'; cb.checked = on;
        cb.setAttribute('aria-label', (it.kind === 'learn' && it.last ? 'Đã học xong chủ đề: ' : 'Đã làm xong: ') + it.title);
        cb.addEventListener('change', () => { setChecked(r, day, it, cb.checked); renderRoadmap(); });
        const lab = make('label', 'stn-check'); lab.append(cb, make('span')); row.append(lab);
      }
      const tx = make('div', 'rm-item-t');
      const h = make('div', 'rm-item-h'); h.append(kindChip(it.kind), make('b', '', it.title)); tx.append(h);
      const meta = [];
      if (it.minutes) meta.push('~' + it.minutes + ' phút');
      if (it.part) meta.push('phần ' + it.part);
      if (it.kind === 'learn' && it.last) meta.push('đánh dấu là xong chủ đề');
      if (it.kind === 'learn' && it.w) meta.push(WLABEL[it.w]);
      if (meta.length) tx.append(make('small', '', meta.join(' · ')));
      row.append(tx);
      if (interactive && it.kind !== 'exam') row.append(btn(it.kind === 'learn' ? '▶ Học' : it.kind === 'total' ? 'Ôn thẻ' : 'Luyện', () => startItem(r, it)));
      return row;
    }

    function exportTasks(r) {
      const t0 = dk(today0()), its = todayItems(r); let n = 0;
      its.forEach(it => {
        const key = 'rm:' + r.id + ':' + t0 + ':' + itemKey(it);
        if ((D().tasks || []).some(t => t.src === key)) return;
        arr('tasks').unshift({ id: uid(), title: KIND[it.kind][0] + ': ' + it.title + (it.minutes ? ' (' + it.minutes + 'p)' : ''), subject: r.subject || r.name, due: t0, prio: it.kind === 'learn' ? 'high' : 'normal', done: false, src: key, createdAt: rmNow() }); n++;
      });
      save(); toast(n ? 'Đã thêm ' + n + ' việc vào Kế hoạch hôm nay.' : 'Các việc hôm nay đã có trong Kế hoạch.', n ? 'ok' : 'warn');
    }
    function exportIcs(r) {
      const p = buildPlan(r, dk(today0())), esc = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
      const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//StudyT//Lo trinh on thi//VI', 'CALSCALE:GREGORIAN'];
      Object.keys(p.items).sort().forEach(day => {
        const its = p.items[day], d = day.replace(/-/g, ''), e = addDays(day, 1).replace(/-/g, '');
        L.push('BEGIN:VEVENT', 'UID:' + r.id + '-' + d + '@studyt', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + e,
          'SUMMARY:' + esc((its.some(i => i.kind === 'exam') ? '🎯 ' : '📚 ') + r.name + ': ' + its.map(i => KIND[i.kind][0]).filter((v, i, a) => a.indexOf(v) === i).join(', ')),
          'DESCRIPTION:' + esc(its.map(i => '• ' + KIND[i.kind][0] + ': ' + i.title + (i.minutes ? ' (~' + i.minutes + ' phút)' : '')).join('\n')), 'END:VEVENT');
      });
      L.push('END:VCALENDAR');
      E.download('lo-trinh-' + norm(r.name).replace(/\s+/g, '-').slice(0, 40) + '.ics', L.join('\r\n') + '\r\n', 'text/calendar');
    }

    /* ----- form tạo / sửa ----- */
    function roadmapForm(r) {
      const editing = !!r, box = make('section', 'stpro-card rm-form');
      box.append(make('h3', '', editing ? 'Sửa lộ trình' : 'Tạo lộ trình ôn thi'));
      if (!editing) box.append(make('p', 'stpro-muted', 'Nhập đề cương và ngày thi, StudyT chia chủ đề theo độ khó vào các ngày học, tự chèn ôn nhắc, ngày ôn tổng và một buổi thi thử. Bạn học trễ thì lộ trình tự xếp lại.'));
      const f = make('form', 'rm-grid');
      const t0 = dk(today0()), future = (D().targets || []).filter(x => x.date > t0).sort((a, b) => a.date.localeCompare(b.date));
      const ex = fld('Kỳ thi', 'select'); ex.input.add(new Option('— Kỳ thi mới —', ''));
      future.forEach(x => ex.input.add(new Option(x.name + ' · ' + fmtDay(x.date, { day: 'numeric', month: 'numeric' }), x.id)));
      const nm = fld('Tên kỳ thi', 'input', 'Ví dụ: Cuối kỳ Giải tích 1'), sj = fld('Môn (trùng chủ đề thẻ nhớ)', 'input', 'Ví dụ: Giải tích');
      const dt = fld('Ngày thi', 'input'); dt.input.type = 'date'; dt.input.min = addDays(t0, 1);
      const mn = fld('Mỗi ngày học', 'select'); [30, 45, 60, 90, 120, 180].forEach(m => mn.input.add(new Option(m + ' phút', m)));
      const rvw = fld('Ngày ôn tổng cuối', 'select'); [0, 1, 2, 3, 4, 5].forEach(v => rvw.input.add(new Option(v ? v + ' ngày' : 'Không', v)));
      nm.input.required = true; dt.input.required = true;
      const restBox = make('fieldset', 'rm-rest'); restBox.append(make('legend', '', 'Ngày nghỉ trong tuần'));
      const rest = new Set(r ? r.rest || [] : []);
      [1, 2, 3, 4, 5, 6, 0].forEach(w => { const b = make('button', 'rm-wd' + (rest.has(w) ? ' on' : ''), WD[w]); b.type = 'button'; b.setAttribute('aria-pressed', String(rest.has(w))); b.addEventListener('click', () => { rest.has(w) ? rest.delete(w) : rest.add(w); b.classList.toggle('on', rest.has(w)); b.setAttribute('aria-pressed', String(rest.has(w))); preview(); }); restBox.append(b); });
      const mockW = make('label', 'stplus-check rm-mock'); const mock = make('input'); mock.type = 'checkbox'; mockW.append(mock, document.createTextNode(' Dành ngày trước hôm thi để thi thử'));
      const tp = fld('Đề cương (mỗi dòng một chủ đề)', 'textarea', 'Chương 1: Giới hạn và liên tục\n! Chương 2: Đạo hàm và ứng dụng\n~ Chương 3: Vi phân\n…\n\nĐầu dòng "!" = khó, "~" = dễ.');
      tp.input.rows = 8;
      const fromNotes = btn('Lấy tên ghi chú trong Sổ tay của môn này', () => {
        const s = norm(sj.input.value); if (!s) { toast('Nhập tên môn trước nhé.', 'warn'); sj.input.focus(); return; }
        const titles = (D().notes || []).filter(n => norm(n.subject || n.tags || '').includes(s) && n.title).map(n => n.title);
        if (!titles.length) { toast('Chưa có ghi chú nào của môn này.', 'warn'); return; }
        tp.input.value = (tp.input.value.trim() ? tp.input.value.trim() + '\n' : '') + [...new Set(titles)].join('\n'); preview();
      });
      fromNotes.classList.add('rm-link');
      const sum = make('div', 'rm-preview'); sum.setAttribute('aria-live', 'polite');
      if (r) { nm.input.value = r.name; sj.input.value = r.subject || ''; dt.input.value = r.examDate; mn.input.value = String(r.minutes || 60); rvw.input.value = String(r.reviewDays ?? 2); mock.checked = !!r.mock; ex.wrap.hidden = true; tp.wrap.hidden = true; fromNotes.hidden = true; }
      else { mn.input.value = '60'; rvw.input.value = '2'; mock.checked = true; }
      ex.input.addEventListener('change', () => { const x = future.find(y => y.id === ex.input.value); if (x) { nm.input.value = x.name; dt.input.value = x.date; if (x.subject) sj.input.value = x.subject; } preview(); });
      function draft() { return { name: nm.input.value.trim(), subject: sj.input.value.trim(), examDate: dt.input.value, minutes: +mn.input.value, reviewDays: +rvw.input.value, mock: mock.checked, rest: [...rest], start: r ? r.start : t0, topics: r ? r.topics : parseTopics(tp.input.value) }; }
      function preview() {
        const x = draft(); sum.replaceChildren();
        if (!x.examDate || x.examDate <= t0) { sum.append(make('span', '', 'Chọn ngày thi sau hôm nay để xem trước lộ trình.')); return; }
        const p = buildPlan(x, t0, (x.topics || []).filter(t => !t.done));
        const left = Math.ceil((dParse(x.examDate) - today0()) / DAY);
        [['📅', left + ' ngày đến kỳ thi'], ['📖', p.learnDays.length + ' ngày học mới'], ['🔁', p.review + ' ngày ôn tổng'], ['🧩', (x.topics || []).length + ' chủ đề'], ['📝', p.mockOn ? 'Có thi thử' : 'Không thi thử']].forEach(([ic, t]) => sum.append(make('span', 'rm-pv', ic + ' ' + t)));
        if (p.overload) sum.append(make('span', 'rm-pv warn', '⚠️ Hơn 4 chủ đề mỗi ngày – nên tăng thời gian, bớt ngày nghỉ hoặc gộp chủ đề.'));
        if (!p.days.length) sum.append(make('span', 'rm-pv warn', '⚠️ Không còn ngày học nào trước kỳ thi.'));
      }
      [nm, sj, dt, mn, rvw, tp].forEach(x => x.input.addEventListener('input', preview)); mock.addEventListener('change', preview); [mn, rvw].forEach(x => x.input.addEventListener('change', preview));
      f.append(ex.wrap, nm.wrap, sj.wrap, dt.wrap, mn.wrap, rvw.wrap, restBox, mockW, tp.wrap, fromNotes, sum);
      const act = make('div', 'stpro-row rm-actions');
      act.append(btn(editing ? 'Lưu thay đổi' : 'Tạo lộ trình', () => f.requestSubmit(), 'primary'));
      if (editing || rmList().length) act.append(btn('Huỷ', () => { rmEdit = false; if (!editing) rmOpen = rmList()[0] ? rmList()[0].id : ''; renderRoadmap(); }));
      f.append(act);
      f.addEventListener('submit', e => {
        e.preventDefault(); const x = draft();
        if (!x.name) { toast('Nhập tên kỳ thi.', 'warn'); nm.input.focus(); return; }
        if (!x.examDate || x.examDate <= t0) { toast('Ngày thi phải sau hôm nay.', 'warn'); dt.input.focus(); return; }
        if (!editing && !x.topics.length) { toast('Thêm ít nhất một chủ đề vào đề cương.', 'warn'); tp.input.focus(); return; }
        if (editing) { Object.assign(r, { name: x.name, subject: x.subject, examDate: x.examDate, minutes: x.minutes, reviewDays: x.reviewDays, mock: x.mock, rest: x.rest }); const tg = (D().targets || []).find(y => y.id === r.targetId); if (tg) { tg.name = x.name; tg.date = x.examDate; tg.subject = x.subject; } touch(r); rmEdit = false; toast('Đã cập nhật – lộ trình được xếp lại.', 'ok'); renderRoadmap(); return; }
        let targetId = ex.input.value;
        if (!targetId) { targetId = uid(); arr('targets').push({ id: targetId, name: x.name, date: x.examDate, subject: x.subject, createdAt: rmNow() }); }
        const nr = { id: uid(), ...x, targetId, log: {}, createdAt: rmNow(), updatedAt: rmNow() };
        rmList().unshift(nr); save(); rmOpen = nr.id; rmEdit = false; rmDay = '';
        toast('Đã tạo lộ trình "' + x.name + '".', 'ok'); renderRoadmap();
      });
      preview(); box.append(f); return box;
    }

    /* ----- lịch dạng tuần ----- */
    function calendar(r, p) {
      const t0 = dk(today0()), cal = make('div', 'rm-cal'); cal.setAttribute('role', 'grid'); cal.setAttribute('aria-label', 'Lịch lộ trình theo tuần');
      ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(w => cal.append(make('div', 'rm-cal-h', w)));
      const first = (() => { const d = dParse(t0); const off = (d.getDay() + 6) % 7; d.setDate(d.getDate() - off); return dk(d); })();
      const lastD = addDays(r.examDate, (7 - ((dParse(r.examDate).getDay() + 6) % 7) - 1));
      for (let k = first, i = 0; k <= lastD && i < 140; k = addDays(k, 1), i++) {
        const its = p.items[k] || [], cell = make('button', 'rm-cell'); cell.type = 'button';
        if (k < t0) cell.classList.add('past'); if (k === t0) cell.classList.add('today'); if (k === (rmDay || t0)) cell.classList.add('sel');
        if (k > r.examDate) cell.classList.add('after');
        if ((r.rest || []).includes(dParse(k).getDay()) && k >= t0 && k < r.examDate) cell.classList.add('rest');
        if (k === r.examDate) cell.classList.add('examday');
        const top = make('span', 'rm-cell-d', String(dParse(k).getDate()) + (dParse(k).getDate() === 1 || k === first ? '/' + (dParse(k).getMonth() + 1) : ''));
        cell.append(top);
        const dots = make('span', 'rm-dots'); its.slice(0, 4).forEach(it => dots.append(make('i', 'rm-dot rm-k-' + KIND[it.kind][1]))); cell.append(dots);
        const learn = its.filter(i => i.kind === 'learn'); if (learn.length) cell.append(make('span', 'rm-cell-t', learn[0].title));
        else if (its[0]) cell.append(make('span', 'rm-cell-t', KIND[its[0].kind][0]));
        const mins = its.reduce((a, i) => a + (i.minutes || 0), 0);
        cell.setAttribute('aria-label', fmtDay(k, { weekday: 'long', day: 'numeric', month: 'numeric' }) + ': ' + (its.length ? its.map(i => KIND[i.kind][0] + ' ' + i.title).join('; ') + (mins ? ' – khoảng ' + mins + ' phút' : '') : 'không có việc'));
        cell.addEventListener('click', () => { rmDay = k; renderRoadmap(); });
        cal.append(cell);
      }
      return cal;
    }

    /* ----- màn hình chính ----- */
    function renderRoadmap() {
      RM.replaceChildren();
      const list = rmList(), t0 = dk(today0());
      if (rmEdit === 'new' || !list.length) { RM.append(roadmapForm(null)); return; }
      let r = rmGet(rmOpen) || list.find(x => x.examDate >= t0) || list[0]; rmOpen = r.id;

      // chọn lộ trình
      {
        const bar = make('div', 'rm-switch'); bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Các lộ trình');
        list.slice().sort((a, b) => a.examDate.localeCompare(b.examDate)).forEach(x => { const pc = pace(x), b = make('button', 'rm-tab' + (x.id === r.id ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(x.id === r.id)); b.append(make('b', '', x.name), make('small', '', pc.left >= 0 ? 'còn ' + pc.left + ' ngày · ' + Math.round(pc.pct * 100) + '%' : 'đã thi')); b.addEventListener('click', () => { rmOpen = x.id; rmDay = ''; rmEdit = false; renderRoadmap(); }); bar.append(b); });
        const add = make('button', 'rm-tab rm-add'); add.type = 'button'; add.textContent = '+ Lộ trình mới'; add.addEventListener('click', () => { rmEdit = 'new'; renderRoadmap(); }); bar.append(add);
        RM.append(bar);
      }
      if (rmEdit === r.id) { RM.append(roadmapForm(r)); return; }

      const pc = pace(r), p = buildPlan(r, t0);
      // Tổng quan
      const hero = make('section', 'stn-hero rm-hero');
      const left = make('div', 'stn-hero-l');
      left.append(make('p', 'stn-eyebrow', (r.subject ? r.subject + ' · ' : '') + 'Thi ' + fmtDay(r.examDate, { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' })), make('h3', '', r.name));
      const status = pc.left < 0 ? ['Kỳ thi đã qua', 'muted'] : pc.late ? ['Chậm ' + pc.late + ' chủ đề so với kế hoạch – lộ trình đã xếp lại', 'late'] : pc.ahead ? ['Vượt tiến độ – rất tốt!', 'ok'] : ['Đúng tiến độ', 'ok'];
      left.append(make('p', 'rm-status ' + status[1], status[0]));
      const kp = make('div', 'stn-kpis');
      [[Math.max(0, pc.left), 'ngày còn lại', '📅'], [pc.doneN + '/' + pc.n, 'chủ đề đã học', '🧩'], [p.learnDays.length, 'ngày học mới', '📖'], [(r.minutes || 60) + 'p', 'mỗi ngày', '⏱']].forEach(([v, l, ic]) => { const k = make('div', 'stn-kpi'); k.append(make('span', 'stn-kpi-ic', ic), make('b', '', String(v)), make('small', '', l)); kp.append(k); });
      left.append(kp);
      const act = make('div', 'stpro-row stn-quick');
      act.append(btn('Đưa việc hôm nay vào Kế hoạch', () => exportTasks(r), 'primary'), btn('Tải lịch (.ics)', () => exportIcs(r)), btn('Sửa', () => { rmEdit = r.id; renderRoadmap(); }),
        btn('Xoá', () => { if (!confirm('Xoá lộ trình "' + r.name + '"? Kỳ thi trong Đếm ngược vẫn được giữ.')) return; D().roadmaps = rmList().filter(x => x.id !== r.id); save(); rmOpen = ''; renderRoadmap(); }, 'danger'));
      left.append(act);
      hero.append(left, ring(pc.pct, Math.round(pc.pct * 100) + '%', 'đề cương'));
      RM.append(hero);

      const g = make('div', 'stn-grid2 rm-g2');
      // Ngày được chọn (mặc định hôm nay)
      const day = rmDay || t0, dItems = (p.items[day] || []);
      const dc = make('section', 'stpro-card rm-daycard');
      const isToday = day === t0;
      dc.append(make('h3', '', isToday ? 'Hôm nay theo lộ trình' : fmtDay(day, { weekday: 'long', day: 'numeric', month: 'numeric' })));
      const mins = dItems.reduce((a, i) => a + (i.minutes || 0), 0);
      if (mins) dc.append(make('p', 'stpro-muted', 'Khoảng ' + fmtMin(mins) + (isToday ? '. Bấm ▶ Học để mở Tập trung với đúng chủ đề.' : '.')));
      if (!dItems.length) dc.append(make('div', 'stpro-empty', day < t0 ? 'Ngày đã qua – các chủ đề chưa xong đã được dời sang ngày sau.' : (r.rest || []).includes(dParse(day).getDay()) ? 'Ngày nghỉ theo lộ trình. Nghỉ ngơi cũng là một phần của việc học 🌿' : 'Không có việc nào.'));
      const il = make('div', 'rm-items'); dItems.forEach(it => il.append(itemRow(r, day, it, isToday && day < r.examDate))); dc.append(il);
      if (!isToday) dc.append(btn('← Về hôm nay', () => { rmDay = ''; renderRoadmap(); }));
      g.append(dc);

      // Đề cương
      const tc = make('section', 'stpro-card rm-topics'); tc.append(make('h3', '', 'Đề cương · ' + pc.doneN + '/' + pc.n));
      tc.append(make('p', 'stpro-muted', 'Đổi độ khó, thứ tự hoặc thêm bớt chủ đề – lịch tự xếp lại ngay.'));
      const tl = make('ol', 'rm-tlist');
      (r.topics || []).forEach((t, i) => {
        const li = make('li', 'rm-t' + (t.done ? ' done' : ''));
        const cb = make('input'); cb.type = 'checkbox'; cb.checked = !!t.done; cb.setAttribute('aria-label', 'Đã học xong: ' + t.title);
        cb.addEventListener('change', () => { t.done = cb.checked; t.doneAt = cb.checked ? rmNow() : null; touch(r); if (cb.checked) toast('Xong chủ đề: ' + t.title + ' · +8 XP', 'ok'); renderRoadmap(); });
        const lab = make('label', 'stn-check'); lab.append(cb, make('span'));
        const name = make('input', 'rm-tname'); name.value = t.title; name.setAttribute('aria-label', 'Tên chủ đề ' + (i + 1));
        name.addEventListener('change', () => { const v = name.value.trim(); if (v) { t.title = v.slice(0, 160); touch(r); renderRoadmap(); } else name.value = t.title; });
        const w = make('select', 'rm-tw'); w.setAttribute('aria-label', 'Độ khó của ' + t.title); [1, 2, 3].forEach(v => w.add(new Option(WLABEL[v], v))); w.value = String(t.w || 2);
        w.addEventListener('change', () => { t.w = +w.value; touch(r); renderRoadmap(); });
        const mv = (dir) => { const a = r.topics, j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; touch(r); renderRoadmap(); };
        const up = make('button', 'stn-x rm-mv', '↑'); up.type = 'button'; up.setAttribute('aria-label', 'Đưa lên: ' + t.title); up.disabled = i === 0; up.addEventListener('click', () => mv(-1));
        const dn = make('button', 'stn-x rm-mv', '↓'); dn.type = 'button'; dn.setAttribute('aria-label', 'Đưa xuống: ' + t.title); dn.disabled = i === r.topics.length - 1; dn.addEventListener('click', () => mv(1));
        const del = make('button', 'stn-x'); del.type = 'button'; del.innerHTML = icon('trash') || '×'; del.setAttribute('aria-label', 'Xoá chủ đề ' + t.title);
        del.addEventListener('click', () => { r.topics = r.topics.filter(x => x.id !== t.id); touch(r); renderRoadmap(); });
        li.append(lab, name, w, up, dn, del); tl.append(li);
      });
      tc.append(tl);
      const af = make('form', 'stn-inline'); const ai = make('input'); ai.placeholder = 'Thêm chủ đề… (Enter)'; ai.setAttribute('aria-label', 'Thêm chủ đề vào đề cương');
      af.append(ai, btn('Thêm', () => af.requestSubmit(), 'primary'));
      af.addEventListener('submit', e => { e.preventDefault(); const add = parseTopics(ai.value); if (!add.length) return; r.topics = (r.topics || []).concat(add); touch(r); renderRoadmap(); setTimeout(() => { const x = RM.querySelector('.rm-topics .stn-inline input'); if (x) x.focus(); }, 30); });
      tc.append(af);
      g.append(tc);
      RM.append(g);

      // Lịch
      const cc = make('section', 'stpro-card rm-calcard');
      const hh = make('div', 'rm-calhead'); hh.append(make('h3', '', 'Lịch ôn đến ngày thi'));
      const legend = make('div', 'rm-legend'); ['learn', 'review', 'total', 'mock', 'exam'].forEach(k => { const s = make('span'); s.append(make('i', 'rm-dot rm-k-' + KIND[k][1]), document.createTextNode(KIND[k][0])); legend.append(s); });
      hh.append(legend); cc.append(hh);
      if (p.overload) cc.append(make('p', 'rm-status late', '⚠️ Mỗi ngày đang phải học hơn 4 chủ đề. Cân nhắc tăng thời gian mỗi ngày, bớt ngày nghỉ hoặc giảm ngày ôn tổng (bấm Sửa).'));
      cc.append(calendar(r, p));
      RM.append(cc);
    }
    onShow.roadmap = renderRoadmap;

    /** Dùng cho Hôm nay / Trạng thái học: việc theo lộ trình của kỳ thi gần nhất. */
    function roadmapToday() {
      const t0 = dk(today0());
      const r = rmList().filter(x => x.examDate > t0).sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
      if (!r) return null;
      const its = todayItems(r), open = its.filter(i => !isChecked(r, t0, i));
      return { r, items: its, open, pace: pace(r) };
    }

    /* ================= SỔ LỖI SAI ================= */
    const MK = panes.mistakes;
    const CAUSES = {
      rush: ['Đọc đề vội', '🏃'], concept: ['Nhầm khái niệm', '🔀'], forget: ['Quên kiến thức', '🫥'],
      calc: ['Tính toán / chính tả', '✏️'], gap: ['Chưa học tới', '📭'], other: ['Khác', '❔']
    };
    const SRC = { quiz: 'Luyện tập', card: 'Thẻ nhớ', exam: 'Kết quả thi', manual: 'Tự ghi', drill: 'Sửa lỗi', group: 'Học nhóm', practice: 'Bài ôn', tool: 'Công cụ' };
    const FIX_STREAK = 2;                         // đúng 2 lần liên tiếp → coi như đã khắc phục
    let mkFilter = 'open', mkSubject = '', mkQuery = '', mkDrill = null, mkAddOpen = false;
    const mistakes = () => arr('mistakes');
    const mkKey = (q, cardId) => cardId ? 'card:' + cardId : 'q:' + norm(q).slice(0, 200);
    function findMistake(q, cardId) { const k = mkKey(q, cardId); return mistakes().find(m => m.key === k); }

    /** Từng lần gặp câu này: lúc nào, đúng hay sai, chọn gì (giữ 30 lần gần nhất) */
    const mkLog = (m, ok, pick) => { m.log = [...(m.log || []), ok ? { a: rmNowIso(), k: 1 } : { a: rmNowIso(), p: String(pick || '').slice(0, 160) }].slice(-30); };
    /** Ghi một lần sai. Gộp theo câu hỏi (hoặc thẻ) để đếm số lần lặp lại. */
    function recordMistake({ q, wrong = '', right = '', subject = '', src = 'manual', cardId = null, cause = '' }) {
      q = String(q || '').trim(); if (!q) return null;
      const now = rmNowIso();
      let m = findMistake(q, cardId);
      if (m) {
        m.count = (m.count || 1) + 1; m.lastAt = now; m.streak = 0; m.fixedAt = null; m.updatedAt = now;
        if (wrong) { m.wrong = String(wrong).slice(0, 500); m.wrongs = [...new Set([String(wrong).slice(0, 200), ...(m.wrongs || [])])].slice(0, 5); }
        if (!m.cause && cause) m.cause = cause;
        m.src = src;
      } else {
        m = { id: uid(), key: mkKey(q, cardId), cardId, q: q.slice(0, 800), wrong: String(wrong).slice(0, 500), wrongs: wrong ? [String(wrong).slice(0, 200)] : [], right: String(right).slice(0, 1500), subject: String(subject || '').slice(0, 80), src, cause, count: 1, streak: 0, firstAt: now, lastAt: now, fixedAt: null, note: '', updatedAt: now };
        mistakes().unshift(m);
        if (mistakes().length > 2000) D().mistakes = mistakes().slice(0, 2000);
      }
      if (src !== 'exam') mkLog(m, false, wrong);
      return m;
    }
    /** Ghi một lần làm đúng cho câu đã từng sai: đủ chuỗi đúng thì đánh dấu đã khắc phục. */
    function recordCorrect(q, cardId) {
      const m = findMistake(q, cardId); if (!m) return null;
      mkLog(m, true); if (m.fixedAt) { m.updatedAt = rmNowIso(); return null; }
      m.streak = (m.streak || 0) + 1; m.updatedAt = rmNowIso();
      if (m.streak >= FIX_STREAK) { m.fixedAt = rmNowIso(); toast('Đã khắc phục lỗi: ' + m.q.slice(0, 60) + (m.q.length > 60 ? '…' : '') + ' · +5 XP', 'ok'); }
      return m;
    }
    const rmNowIso = () => new Date().toISOString();
    const guessCause = (given, right) => { if (!given) return 'forget'; const sc = similar(given, right); return sc >= .6 ? 'calc' : ''; };

    // Lấy chủ đề sai từ "Kết quả thi" (nhập tay) vào sổ, không tạo trùng
    function importExamResults() {
      let n = 0;
      (D().examResults || []).forEach(r => {
        if (!r || !r.wrongTopics) return;
        String(r.wrongTopics).split(/[;,\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 30).forEach(tp => {
          const key = mkKey('[' + (r.subject || '') + '] ' + tp);
          if (mistakes().some(m => m.key === key || m.examRef === r.id + ':' + tp)) return;
          const m = recordMistake({ q: '[' + (r.subject || 'Kỳ thi') + '] ' + tp, right: 'Tự giải thích lại kiến thức và làm thêm một ví dụ.', subject: r.subject || '', src: 'exam', cause: 'gap' });
          if (m) { m.examRef = r.id + ':' + tp; if (r.date) { m.firstAt = m.lastAt = new Date(r.date + 'T12:00:00').toISOString(); } n++; }
        });
      });
      return n;
    }

    // Móc vào thẻ nhớ (chấm "Quên" trong mục Thẻ nhớ gọi window.StudyTMistake.fromCard)
    window.StudyTMistake = {
      fromCard(c, r) {
        try {
          if (!c) return;
          if (r === 'again') recordMistake({ q: c.q, right: c.a, subject: c.tags, src: 'card', cardId: c.id, cause: 'forget' });
          else if (r === 'good' || r === 'easy') recordCorrect(c.q, c.id);
        } catch (e) { console.warn('[StudyT] mistake', e); }
      },
      record: recordMistake,
      find: findMistake,
      correct: recordCorrect
    };

    function mkStats() {
      const all = mistakes(), open = all.filter(m => !m.fixedAt), weekAgo = Date.now() - 7 * DAY;
      const causes = {}; open.forEach(m => { const c = m.cause || 'unset'; causes[c] = (causes[c] || 0) + (m.count || 1); });
      const subj = {}; open.forEach(m => { const s = m.subject || 'Chưa rõ môn'; subj[s] = (subj[s] || 0) + (m.count || 1); });
      return {
        all, open, repeat: open.filter(m => (m.count || 1) >= 2),
        fixedWeek: all.filter(m => m.fixedAt && Date.parse(m.fixedAt) >= weekAgo).length,
        newWeek: all.filter(m => Date.parse(m.firstAt) >= weekAgo).length,
        causes, subj, fixedAll: all.filter(m => m.fixedAt).length
      };
    }

    /* ----- luyện sửa lỗi ----- */
    function startDrill(list) {
      const pool = list.filter(m => m.right && m.src !== 'exam').sort((a, b) => (b.sure || 0) - (a.sure || 0) || (b.count || 1) - (a.count || 1) || String(a.lastAt).localeCompare(String(b.lastAt))).slice(0, 15);
      if (!pool.length) { toast('Chưa có lỗi nào có đáp án để luyện lại.', 'warn'); return; }
      mkDrill = { items: shuffle(pool.slice(0, 15)), i: 0, right: 0, fixed: 0 }; renderMistakes();
      setTimeout(() => { const i = MK.querySelector('.mk-drill input'); if (i) i.focus(); }, 60);
    }
    function drillView() {
      const dr = mkDrill, m = dr.items[dr.i];
      const card = make('section', 'stpro-card stn-qcard mk-drill');
      const top = make('div', 'stn-qtop'); top.append(make('span', 'stpro-pill', 'Sửa lỗi ' + (dr.i + 1) + '/' + dr.items.length), make('span', 'stn-qscore', '✓ ' + dr.right));
      const pb = make('div', 'stpro-meter'); const pf = make('i'); pf.style.width = (dr.i / dr.items.length * 100) + '%'; pb.append(pf);
      card.append(top, pb, make('div', 'stn-qtext', m.q));
      const meta = [m.subject, 'Đã sai ' + (m.count || 1) + ' lần', m.cause ? CAUSES[m.cause] && CAUSES[m.cause][0] : ''].filter(Boolean);
      card.append(make('small', 'stpro-muted', meta.join(' · ')));
      if (m.wrongs && m.wrongs.length) { const w = make('p', 'mk-was'); w.append(make('span', '', 'Lần trước bạn trả lời: '), make('s', '', m.wrongs[0])); card.append(w); }
      const fb = make('div', 'stn-feedback'); fb.setAttribute('aria-live', 'polite');
      const f = make('form', 'stn-inline'); const inp = make('input'); inp.placeholder = 'Gõ câu trả lời đúng rồi nhấn Enter'; inp.setAttribute('aria-label', 'Câu trả lời'); inp.autocomplete = 'off';
      let done = false;
      const next = btn(dr.i + 1 < dr.items.length ? 'Câu tiếp →' : 'Xem kết quả', () => { dr.i++; if (dr.i >= dr.items.length) { toast('Xong lượt sửa lỗi: đúng ' + dr.right + '/' + dr.items.length + (dr.fixed ? ' · khắc phục ' + dr.fixed + ' lỗi' : '') + '.', 'ok'); mkDrill = null; checkBadges(); } renderMistakes(); setTimeout(() => { const i = MK.querySelector('.mk-drill input'); if (i) i.focus(); }, 60); }, 'primary');
      next.hidden = true;
      const finish = (ok, given) => {
        if (done) return; done = true; inp.disabled = true;
        if (ok) { dr.right++; const was = !m.fixedAt; recordCorrect(m.q, m.cardId); if (was && m.fixedAt) dr.fixed++; }
        else recordMistake({ q: m.q, wrong: given, right: m.right, subject: m.subject, src: 'drill', cardId: m.cardId });
        save();
        fb.className = 'stn-feedback show ' + (ok ? 'ok' : 'bad');
        fb.replaceChildren(make('b', '', ok ? (m.fixedAt ? 'Chính xác – lỗi này đã được khắc phục!' : 'Chính xác! Đúng thêm ' + (FIX_STREAK - (m.streak || 0)) + ' lần nữa là khắc phục.') : 'Vẫn chưa đúng'), make('span', '', 'Đáp án: ' + m.right));
        next.hidden = false; next.focus();
      };
      f.append(inp, btn('Kiểm tra', () => f.requestSubmit(), 'primary'), btn('Không nhớ', () => finish(false, '')));
      f.addEventListener('submit', e => { e.preventDefault(); if (done) { next.click(); return; } const v = inp.value.trim(); if (!v) { toast('Gõ câu trả lời trước nhé.', 'warn'); return; } finish(similar(v, m.right) >= .85, v); });
      card.append(f, fb);
      const nav = make('div', 'stpro-row stn-qnav'); nav.append(btn('Dừng', () => { mkDrill = null; renderMistakes(); }), next); card.append(nav);
      return card;
    }

    /* ----- một dòng lỗi ----- */
    function mistakeRow(m) {
      const row = make('article', 'mk-row' + (m.fixedAt ? ' fixed' : '') + ((m.count || 1) >= 3 && !m.fixedAt ? ' hot' : ''));
      const head = make('div', 'mk-head');
      const cnt = make('span', 'mk-count', m.fixedAt ? '✓ Đã khắc phục' : 'Sai ' + (m.count || 1) + ' lần');
      head.append(cnt, make('span', 'mk-src', SRC[m.src] || m.src));
      if (m.subject) head.append(make('span', 'mk-subj', m.subject));
      head.append(make('time', 'mk-time', new Date(m.lastAt).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })));
      row.append(head, make('p', 'mk-q', m.q));
      const ans = make('div', 'mk-ans');
      if (m.wrong) { const w = make('div', 'mk-wrong'); w.append(make('small', '', 'Bạn trả lời'), make('span', '', m.wrong)); ans.append(w); }
      if (m.right) { const r = make('div', 'mk-right'); r.append(make('small', '', 'Đáp án đúng'), make('span', '', m.right)); ans.append(r); }
      if (ans.children.length) row.append(ans);
      // Nguyên nhân
      const cz = make('div', 'mk-causes'); cz.setAttribute('role', 'group'); cz.setAttribute('aria-label', 'Vì sao sai?');
      cz.append(make('span', 'mk-cz-l', 'Vì sao sai?'));
      Object.entries(CAUSES).forEach(([k, [l, ic]]) => { const b = make('button', 'mk-cz' + (m.cause === k ? ' on' : ''), ic + ' ' + l); b.type = 'button'; b.setAttribute('aria-pressed', String(m.cause === k)); b.addEventListener('click', () => { m.cause = m.cause === k ? '' : k; m.updatedAt = rmNowIso(); save(); renderMistakes(); }); cz.append(b); });
      row.append(cz);
      // Ghi chú cách tránh
      const nt = make('input', 'mk-note'); nt.value = m.note || ''; nt.placeholder = 'Lần sau mình sẽ… (ghi cách tránh lỗi này)'; nt.setAttribute('aria-label', 'Ghi chú cách tránh lỗi');
      nt.addEventListener('change', () => { m.note = nt.value.trim().slice(0, 300); m.updatedAt = rmNowIso(); save(); toast('Đã lưu ghi chú'); });
      row.append(nt);
      const act = make('div', 'mk-act');
      if (!m.fixedAt && m.right && m.src !== 'exam') act.append(btn('Luyện lại câu này', () => startDrill([m])));
      if (!m.cardId && m.right && m.src !== 'exam') act.append(btn('Tạo thẻ nhớ', () => {
        if ((D().cards || []).some(c => norm(c.q) === norm(m.q))) { toast('Thẻ này đã có.', 'warn'); return; }
        const id = uid(); arr('cards').push({ id, q: m.q, a: m.right, tags: m.subject || 'Sổ lỗi sai', due: Date.now(), interval: 0, reps: 0 }); m.cardId = id; m.key = 'card:' + id; save(); E.refresh(); toast('Đã tạo thẻ nhớ từ lỗi này.', 'ok'); renderMistakes();
      }));
      if (window.StudyTTools && m.src !== 'exam') act.append(btn('Lịch sử', () => window.StudyTTools.qHistory(m.q, m.cardId)));
      act.append(btn(m.fixedAt ? 'Mở lại' : 'Đã hiểu', () => { m.fixedAt = m.fixedAt ? null : rmNowIso(); m.streak = m.fixedAt ? FIX_STREAK : 0; m.updatedAt = rmNowIso(); save(); if (m.fixedAt) toast('Đã đánh dấu khắc phục · +5 XP', 'ok'); renderMistakes(); }));
      const del = make('button', 'stn-x'); del.type = 'button'; del.innerHTML = icon('trash') || '×'; del.setAttribute('aria-label', 'Xoá lỗi: ' + m.q.slice(0, 40));
      del.addEventListener('click', () => { D().mistakes = mistakes().filter(x => x.id !== m.id); save(); renderMistakes(); });
      act.append(del); row.append(act);
      return row;
    }

    /* ----- form ghi lỗi tay ----- */
    function addForm() {
      const box = make('section', 'stpro-card mk-add');
      const f = make('form', 'rm-grid');
      const q = fld('Câu hỏi / bài', 'textarea', 'Ví dụ: Tính đạo hàm của y = x·ln x'), w = fld('Mình đã làm', 'input', 'Ví dụ: ln x'), r = fld('Đáp án đúng', 'input', 'Ví dụ: ln x + 1'), s = fld('Môn', 'input', 'Ví dụ: Giải tích'), c = fld('Vì sao sai?', 'select');
      q.input.rows = 2; c.input.add(new Option('— Chọn sau —', '')); Object.entries(CAUSES).forEach(([k, [l]]) => c.input.add(new Option(l, k)));
      f.append(q.wrap, w.wrap, r.wrap, s.wrap, c.wrap);
      const a = make('div', 'stpro-row rm-actions'); a.append(btn('Ghi vào sổ', () => f.requestSubmit(), 'primary'), btn('Đóng', () => { mkAddOpen = false; renderMistakes(); })); f.append(a);
      f.addEventListener('submit', e => { e.preventDefault(); if (!q.input.value.trim()) { toast('Nhập câu hỏi trước nhé.', 'warn'); q.input.focus(); return; } recordMistake({ q: q.input.value, wrong: w.input.value.trim(), right: r.input.value.trim(), subject: s.input.value.trim(), src: 'manual', cause: c.input.value }); save(); toast('Đã ghi vào Sổ lỗi sai.', 'ok'); mkAddOpen = false; mkFilter = 'open'; renderMistakes(); });
      box.append(make('h3', '', 'Ghi lỗi từ bài kiểm tra trên giấy'), f);
      setTimeout(() => q.input.focus(), 40);
      return box;
    }

    /* ----- màn hình chính ----- */
    function renderMistakes() {
      MK.replaceChildren();
      if (importExamResults()) save();
      if (mkDrill) { MK.append(drillView()); return; }
      const s = mkStats();
      // Tổng quan
      const hero = make('section', 'stn-hero mk-hero');
      const left = make('div', 'stn-hero-l');
      left.append(make('p', 'stn-eyebrow', 'Sổ lỗi sai'), make('h3', '', s.open.length ? s.open.length + ' lỗi đang chờ sửa' : s.all.length ? 'Không còn lỗi nào chờ sửa 🎉' : 'Chưa có lỗi nào'));
      left.append(make('p', 'stn-lead', s.all.length ? 'Câu sai ở Luyện tập, thẻ chấm "Quên" và chủ đề yếu trong Kết quả thi được ghi tự động. Trả lời đúng ' + FIX_STREAK + ' lần liên tiếp là lỗi được khắc phục.' : 'Làm một bài Luyện tập hoặc ôn Thẻ nhớ – mọi câu sai sẽ tự vào đây để bạn sửa đúng chỗ hay sai nhất.'));
      const kp = make('div', 'stn-kpis');
      [[s.repeat.length, 'lỗi lặp lại', '🔁'], [s.newWeek, 'lỗi mới 7 ngày', '🆕'], [s.fixedWeek, 'đã sửa 7 ngày', '✅'], [s.fixedAll, 'đã sửa tất cả', '🏅']].forEach(([v, l, ic]) => { const k = make('div', 'stn-kpi'); k.append(make('span', 'stn-kpi-ic', ic), make('b', '', String(v)), make('small', '', l)); kp.append(k); });
      left.append(kp);
      const act = make('div', 'stpro-row stn-quick');
      act.append(btn('▶ Luyện sửa lỗi' + (s.open.length ? ' (' + Math.min(15, s.open.filter(m => m.right && m.src !== 'exam').length) + ' câu)' : ''), () => startDrill(s.open), 'primary'), btn('+ Ghi lỗi từ bài trên giấy', () => { mkAddOpen = true; renderMistakes(); }));
      left.append(act);
      const fixedPct = s.all.length ? s.fixedAll / s.all.length : 0;
      hero.append(left, ring(fixedPct, Math.round(fixedPct * 100) + '%', 'đã khắc phục'));
      MK.append(hero);
      if (mkAddOpen) MK.append(addForm());

      if (s.open.length) {
        const g = make('div', 'stn-grid2 rm-g2');
        // Kiểu lỗi
        const cc = make('section', 'stpro-card'); cc.append(make('h3', '', 'Bạn hay sai vì đâu?'));
        const tot = Object.values(s.causes).reduce((a, b) => a + b, 0) || 1;
        const rows = Object.entries(s.causes).sort((a, b) => b[1] - a[1]);
        rows.forEach(([k, v]) => { const r = make('div', 'mk-bar'); const lab = k === 'unset' ? ['Chưa phân loại', '•'] : CAUSES[k] || [k, '•']; r.append(make('span', 'mk-bar-l', lab[1] + ' ' + lab[0])); const t = make('span', 'mk-bar-t'); const fl = make('i', 'mk-c-' + k); fl.style.width = Math.round(v / tot * 100) + '%'; t.append(fl); r.append(t, make('b', '', Math.round(v / tot * 100) + '%')); cc.append(r); });
        const top = rows.find(([k]) => k !== 'unset');
        const TIP = { rush: 'Gạch chân từ khoá trong đề và đọc lại câu hỏi trước khi chốt đáp án.', concept: 'Viết lại định nghĩa bằng lời của bạn và so sánh hai khái niệm hay nhầm cạnh nhau.', forget: 'Đưa các câu này vào Thẻ nhớ và ôn theo lịch lặp ngắt quãng.', calc: 'Kiểm tra lại từng bước tính và đơn vị; gõ chậm, soát chính tả trước khi nộp.', gap: 'Thêm chủ đề này vào Lộ trình ôn thi để học lại từ đầu.', other: 'Ghi chú cụ thể "lần sau mình sẽ…" ngay dưới mỗi lỗi.' };
        if (top) { const tip = make('p', 'mk-tip'); tip.append(make('b', '', '💡 Gợi ý: '), document.createTextNode(TIP[top[0]] || '')); cc.append(tip); }
        if (rows.some(([k]) => k === 'unset')) cc.append(make('p', 'stpro-muted', 'Chọn "Vì sao sai?" ở mỗi lỗi để gợi ý chính xác hơn.'));
        g.append(cc);
        // Theo môn
        const sc = make('section', 'stpro-card'); sc.append(make('h3', '', 'Lỗi theo môn'));
        const subs = Object.entries(s.subj).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = subs[0] ? subs[0][1] : 1;
        subs.forEach(([k, v]) => { const r = make('button', 'mk-bar mk-bar-btn'); r.type = 'button'; r.append(make('span', 'mk-bar-l', k)); const t = make('span', 'mk-bar-t'); const fl = make('i'); fl.style.width = Math.round(v / mx * 100) + '%'; t.append(fl); r.append(t, make('b', '', String(v))); r.addEventListener('click', () => { mkSubject = k === 'Chưa rõ môn' ? '' : k; renderMistakes(); }); r.setAttribute('aria-label', 'Lọc lỗi môn ' + k); sc.append(r); });
        const worst = subs[0] && subs[0][0] !== 'Chưa rõ môn' ? subs[0][0] : '';
        if (worst) sc.append(btn('Thêm "' + worst + '" vào Lộ trình ôn thi', () => { rmEdit = 'new'; go('roadmap'); setTimeout(() => { const i = [...RM.querySelectorAll('.stpro-field')].find(x => /Môn/.test(x.textContent)); const inp = i && i.querySelector('input'); if (inp) { inp.value = worst; inp.dispatchEvent(new Event('input', { bubbles: true })); } const ta = RM.querySelector('textarea'); if (ta) { ta.value = [...new Set(s.open.filter(m => m.subject === worst).map(m => m.q.replace(/^\[[^\]]*\]\s*/, '').slice(0, 120)))].slice(0, 20).join('\n'); ta.dispatchEvent(new Event('input', { bubbles: true })); } }, 120); }));
        g.append(sc);
        MK.append(g);
      }

      // Danh sách
      const lc = make('section', 'stpro-card mk-listcard');
      const bar = make('div', 'mk-tools');
      const seg = make('div', 'stn-seg'); seg.setAttribute('role', 'tablist');
      const F = { open: ['Cần sửa', m => !m.fixedAt], repeat: ['Lặp lại', m => !m.fixedAt && (m.count || 1) >= 2], fixed: ['Đã khắc phục', m => !!m.fixedAt], all: ['Tất cả', () => true] };
      const bySub = m => !mkSubject || m.subject === mkSubject;
      const byQ = m => !mkQuery || norm(m.q + ' ' + m.right + ' ' + m.wrong + ' ' + m.note).includes(norm(mkQuery));
      Object.entries(F).forEach(([k, [l, fn]]) => { const b = btn(l + ' · ' + s.all.filter(m => fn(m) && bySub(m)).length, () => { mkFilter = k; renderMistakes(); }, mkFilter === k ? 'on' : ''); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(mkFilter === k)); seg.append(b); });
      const subs = [...new Set(s.all.map(m => m.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
      const ss = make('select', 'mk-sub'); ss.setAttribute('aria-label', 'Lọc theo môn'); ss.add(new Option('Tất cả môn', '')); subs.forEach(x => ss.add(new Option(x, x))); ss.value = mkSubject; ss.addEventListener('change', () => { mkSubject = ss.value; renderMistakes(); });
      const qs = make('input', 'mk-search'); qs.type = 'search'; qs.placeholder = 'Tìm trong sổ…'; qs.value = mkQuery; qs.setAttribute('aria-label', 'Tìm lỗi');
      let tmr; qs.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { mkQuery = qs.value; const pos = qs.selectionStart; renderMistakes(); const n = MK.querySelector('.mk-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); });
      bar.append(seg, ss, qs); lc.append(bar);
      const shown = s.all.filter(m => F[mkFilter][1](m) && bySub(m) && byQ(m)).sort((a, b) => (!!a.fixedAt - !!b.fixedAt) || ((b.count || 1) - (a.count || 1)) || String(b.lastAt).localeCompare(String(a.lastAt)));
      const list = make('div', 'mk-list');
      if (!shown.length) list.append(make('div', 'stpro-empty', mkFilter === 'fixed' ? 'Chưa khắc phục lỗi nào – bấm "Luyện sửa lỗi" để bắt đầu.' : s.all.length ? 'Không có lỗi nào ở mục này.' : 'Sổ còn trống. Lỗi sẽ tự xuất hiện khi bạn luyện tập.'));
      shown.slice(0, 120).forEach(m => list.append(mistakeRow(m)));
      if (shown.length > 120) list.append(make('p', 'stpro-muted', 'Đang hiện 120/' + shown.length + ' lỗi. Dùng bộ lọc hoặc ô tìm kiếm để thu hẹp.'));
      lc.append(list);
      if (mkFilter === 'fixed' && shown.length) lc.append(btn('Xoá các lỗi đã khắc phục', () => { if (!confirm('Xoá ' + shown.length + ' lỗi đã khắc phục khỏi sổ?')) return; const ids = new Set(shown.map(m => m.id)); D().mistakes = mistakes().filter(m => !ids.has(m.id)); save(); renderMistakes(); }));
      MK.append(lc);
    }
    onShow.mistakes = renderMistakes;

    /* ---------- v71: tự động sao lưu (thay cho các nút Đồng bộ / Xuất / Nhập) ----------
       Dữ liệu đã tự đồng bộ lên Supabase khi có thay đổi (studyt-sync.js). Thêm một bản chụp mỗi ngày trên máy này
       (giữ 3 ngày gần nhất) để khôi phục nếu lỡ xoá nhầm. */
    const BAK = () => 'studyt_autobackup_' + (P.key ? P.key() : 'local');
    const readBak = () => { try { const a = JSON.parse(localStorage.getItem(BAK()) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
    let bakTimer = 0;
    function snapshot() {
      if (!document.body.classList.contains('authed') || !P.key || !/_u_/.test(String(P.key()))) return;
      const today = dk(Date.now()); let list = readBak().filter(b => b && b.date !== today);
      const d = D(); if (!d || !Object.keys(d).length) return;
      list.unshift({ date: today, at: new Date().toISOString(), data: d });
      list = list.slice(0, 3);
      while (list.length) { try { localStorage.setItem(BAK(), JSON.stringify(list)); break; } catch (_) { list.pop(); } }
      stamp();
    }
    addEventListener('studyt:data', () => { clearTimeout(bakTimer); bakTimer = setTimeout(snapshot, 4000); });
    const statusBar = E.app.querySelector('.stpro-status');
    const bakLine = make('div', 'stn-autobak');
    const bakText = make('span', '', '');
    const restoreBtn = make('button', 'stn-linkbtn', 'Khôi phục'); restoreBtn.type = 'button';
    restoreBtn.title = 'Khôi phục từ bản sao lưu tự động trên máy này';
    restoreBtn.addEventListener('click', () => {
      const list = readBak(); if (!list.length) { toast('Chưa có bản sao lưu tự động nào.', 'warn'); return; }
      const opts = list.map((b, i) => (i + 1) + '. ' + new Date(b.at).toLocaleString('vi-VN')).join('\n');
      const pick = prompt('Chọn bản sao lưu để khôi phục (nhập số):\n' + opts, '1');
      const b = list[(+pick || 0) - 1]; if (!b) return;
      if (!confirm('Khôi phục dữ liệu về lúc ' + new Date(b.at).toLocaleString('vi-VN') + '? Dữ liệu hiện tại sẽ được thay thế.')) return;
      P.load(b.data, P.key()); save(); toast('Đã khôi phục bản sao lưu', 'ok');
    });
    function stamp() { const l = readBak()[0]; bakText.textContent = '☁ Tự động đồng bộ & sao lưu' + (l ? ' · bản gần nhất ' + new Date(l.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date(l.at).toLocaleDateString('vi-VN') : ''); }
    bakLine.append(bakText, restoreBtn); stamp();
    side.append(bakLine);
    setTimeout(snapshot, 6000);

    /* ---------- v71: Không gian tự học là một trang riêng (cùng tab trình duyệt, có địa chỉ #tu-hoc/…) ---------- */
    const origOpen = P.open, origClose = P.close;
    const HASH = '#tu-hoc';
    const shell = E.shell;
    shell.classList.add('stn-page'); shell.setAttribute('role', 'main'); shell.removeAttribute('aria-modal'); shell.setAttribute('aria-label', 'Không gian tự học');
    const isOpen = () => shell.classList.contains('stpro-open');
    const hashTab = () => { const m = location.hash.match(/^#tu-hoc(?:\/([a-z]+))?/); return m ? (m[1] || 'today') : null; };
    let pageY = 0;
    /* stn-under: Không gian đã phủ kín thì trang bên dưới thôi không vẽ nữa (studyt-v101.css), máy chỉ lo một trang */
    let underT = 0; const cover = () => { clearTimeout(underT); underT = setTimeout(() => { if (isOpen() && !shell.classList.contains('st-leave')) document.documentElement.classList.add('stn-under'); }, 1100); };
    function enterPage() { cover(); if (!document.documentElement.classList.contains('stn-paged')) { pageY = scrollY; document.documentElement.classList.add('stn-paged'); } }
    function leavePage() { clearTimeout(underT); document.documentElement.classList.remove('stn-paged', 'stn-under'); requestAnimationFrame(() => scrollTo(0, pageY)); }
    P.open = (tab) => {
      const id = typeof tab === 'string' ? tab : (hashTab() || 'today');
      const was = isOpen();
      enterPage(); origOpen(id); syncHead(); if (onShow[E.active()]) onShow[E.active()]();
      const url = HASH + '/' + E.active();
      if (!was && !hashTab()) history.pushState({ stn: 1 }, '', url); else if (location.hash !== url) history.replaceState(history.state, '', url);
      requestAnimationFrame(() => { if (isOpen()) E.body.focus?.({ preventScroll: true }); }); // gộp vào lượt tính bố cục của khung hình kế
    };
    // Đổi mục → cập nhật địa chỉ (không tạo thêm bước Back cho mỗi mục)
    new MutationObserver(() => { if (isOpen() && hashTab() && hashTab() !== E.active()) history.replaceState(history.state, '', HASH + '/' + E.active()); })
      .observe(E.tabs, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    // Nút Trang chủ / Esc / đóng: quay lại trang trước trong cùng tab
    const closePage = () => { if (!isOpen()) return; if (hashTab() && history.state && history.state.stn) history.back(); else { origClose(); leavePage(); if (hashTab()) history.replaceState(null, '', location.pathname + location.search); } };
    P.close = closePage;
    if (closeBtn) { const nb = closeBtn.cloneNode(true); closeBtn.replaceWith(nb); nb.addEventListener('click', closePage); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen() && !e.defaultPrevented && !document.querySelector('dialog[open],.gw-modal,.st3d-life')) { e.stopImmediatePropagation(); closePage(); } }, true);
    addEventListener('popstate', () => {
      const t = hashTab();
      if (t && document.body.classList.contains('authed')) { if (!isOpen() || E.active() !== t) P.open(t); }
      else if (isOpen()) { origClose(); leavePage(); }
    });
    // Thoát khi đăng xuất
    new MutationObserver(() => { if (!document.body.classList.contains('authed') && isOpen()) { origClose(); leavePage(); if (hashTab()) history.replaceState(null, '', location.pathname + location.search); } })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
    // Mở thẳng địa chỉ #tu-hoc/… (tải lại trang, dán link)
    if (hashTab()) { let n = 0; const w = setInterval(() => { if (document.body.classList.contains('authed') && P.key && /_u_/.test(String(P.key()))) { clearInterval(w); history.replaceState({ stn: 0 }, '', location.href); P.open(hashTab()); } else if (++n > 380) clearInterval(w); }, 80); }
    E.switchTab('today');
    syncHead();
    checkBadges(true);
    window.StudyTLearn = { stats, toast, go, addStudyCard, roadmapToday, addPane, ci, dk, uid, norm, similar, shuffle, confetti, tired, restDone, mistakes, startDrill: l => { go('mistakes'); startDrill(l); }, openQuiz: tag => { quizTag = tag || ''; quiz = null; go('quiz'); }, today: renderToday };
    return true;
  }

  let tries = 0;
  const t = setInterval(() => { let ok = false; try { ok = boot(); } catch (e) { console.error('[StudyT Learn]', e); ok = true; } if (ok || ++tries > 60) clearInterval(t); }, 200);
})();
