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
      const t0 = today0();
      let streak = 0; const c = new Date(t0); if (!byDay[dk(c)]) c.setDate(c.getDate() - 1); while (byDay[dk(c)]) { streak++; c.setDate(c.getDate() - 1); }
      const days = Object.keys(byDay).sort(); let best = 0, run = 0, prev = null;
      days.forEach(k => { const t = new Date(k + 'T00:00:00'); run = prev && (t - prev) <= DAY * 1.5 ? run + 1 : 1; best = Math.max(best, run); prev = t; });
      const totalMin = (d.sessions || []).reduce((a, s) => a + (+s.minutes || 0), 0);
      const reviews = (d.reviewLog || []).length;
      const tasksDone = (d.tasks || []).filter(t => t.done).length;
      const quizCorrect = (d.quizLog || []).reduce((a, q) => a + (+q.correct || 0), 0);
      const xp = totalMin + reviews * 2 + tasksDone * 5 + (d.journal || []).length * 10 + quizCorrect + (d.notes || []).length * 3;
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
      ['quiz10', '🎯', 'Chăm luyện', 'Hoàn thành 10 bài luyện tập', s => [(D().quizLog || []).length, 10]]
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
    brand.innerHTML = '<span class="stn-logo" aria-hidden="true">' + icon('book') + '</span>';
    const bt = make('div'); bt.append(make('strong', '', 'Không gian tự học'), make('small', '', 'StudyT'));
    brand.append(bt);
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
    if (closeBtn) { closeBtn.textContent = ''; closeBtn.innerHTML = icon('close') || '×'; closeBtn.setAttribute('aria-label', 'Đóng không gian tự học'); closeBtn.title = 'Đóng (Esc)'; }
    const menuBtn = make('button', 'stn-menu'); menuBtn.type = 'button'; menuBtn.innerHTML = icon('menu') || '☰'; menuBtn.setAttribute('aria-label', 'Mở danh mục');
    menuBtn.addEventListener('click', () => E.app.classList.toggle('stn-side-open'));
    E.head.prepend(menuBtn);
    E.head.insertBefore(headChips, closeBtn || null);

    /* ---------- tab: thêm, đổi tên, sắp xếp, gắn icon ---------- */
    const META = {
      today: ['Hôm nay', 'home', 'Tổng quan và việc nên làm tiếp'],
      review: ['Thẻ nhớ', 'layers', 'Lặp lại ngắt quãng – nhớ lâu, ôn đúng lúc'],
      quiz: ['Luyện tập', 'check', 'Tự kiểm tra bằng trắc nghiệm hoặc tự gõ đáp án'],
      notebook: ['Sổ tay', 'book', 'Ghi chú, công thức, trích dẫn'],
      study: ['Tập trung', 'clock', 'Pomodoro, âm thanh nền và chế độ Zen'],
      plan: ['Kế hoạch', 'calendar', 'Việc cần làm và đếm ngược kỳ thi'],
      journal: ['Nhật ký học', 'pin', 'Nhìn lại mỗi ngày để học tốt hơn'],
      progress: ['Tiến độ', 'grid', 'Chuỗi ngày học, bản đồ nhiệt, thời gian theo môn'],
      examlog: ['Kết quả thi', 'clipboard', 'Điểm và chủ đề cần ôn lại'],
      badges: ['Thành tích', 'badge', 'Cấp độ, điểm kinh nghiệm và huy hiệu']
    };
    const GROUPS = [['Học', ['today', 'review', 'quiz', 'notebook', 'study']], ['Tổ chức', ['plan', 'journal']], ['Theo dõi', ['progress', 'examlog', 'badges']]];
    const panes = {};
    ['today', 'quiz', 'plan', 'journal', 'badges'].forEach(id => { panes[id] = E.addTab(id, META[id][0]); });
    E.tabs.querySelectorAll('button[data-tab]').forEach(b => { const m = META[b.dataset.tab]; if (!m) return; b.innerHTML = '<span class="stn-ic" aria-hidden="true">' + icon(m[1]) + '</span><span class="stn-lb"></span><span class="stn-badge" hidden></span>'; b.querySelector('.stn-lb').textContent = m[0]; b.setAttribute('aria-label', m[0]); });
    const byId = id => E.tabs.querySelector('button[data-tab="' + id + '"]');
    GROUPS.forEach(([label, ids]) => { E.tabs.append(make('div', 'stn-group', label)); ids.forEach(id => { const b = byId(id); if (b) E.tabs.append(b); }); });
    E.tabs.setAttribute('aria-label', 'Các mục của không gian tự học');
    const paneOf = id => E.body.querySelector('.stpro-pane[data-pane="' + id + '"]');

    const onShow = {};
    function syncHead() {
      const id = E.active(), m = META[id] || [id, '', ''];
      hTitle.textContent = m[0]; hSub.textContent = m[2];
      const s = stats();
      headChips.replaceChildren();
      const chip = (t, title, cls) => { const c = make('span', 'stn-chip ' + (cls || ''), t); c.title = title; headChips.append(c); };
      chip('🔥 ' + s.streak, 'Chuỗi ngày học liên tiếp', s.streak ? 'hot' : '');
      chip('⏱ ' + s.todayMin + '/' + (D().goal || 60) + 'p', 'Phút học hôm nay / mục tiêu');
      lvl.replaceChildren();
      const lt = make('span', 'stn-lvtext'); lt.append(make('b', '', 'Cấp ' + s.level), make('span', '', s.xp + ' XP'));
      const bar = make('span', 'stn-lvbar'); const fill = make('i'); fill.style.width = Math.round(s.lvPct * 100) + '%'; bar.append(fill);
      lvl.append(lt, bar); lvl.title = 'Còn ' + s.lvLeft + ' XP để lên cấp ' + (s.level + 1);
      const badge = (id, n) => { const b = byId(id); const x = b && b.querySelector('.stn-badge'); if (x) { x.hidden = !n; x.textContent = n > 99 ? '99+' : n; } };
      badge('review', s.due);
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
    E.onRender(() => { checkBadges(true); syncHead(); const id = E.active(); if (onShow[id]) onShow[id](); });
    // Cập nhật chip khi có thay đổi dữ liệu
    const origPersist = P._onPersist;
    Object.defineProperty(P, '_onPersist', { configurable: true, get() { return () => { try { syncHead(); checkBadges(); } catch (_) {} if (typeof this.__syncHook === 'function') this.__syncHook(); }; }, set(f) { this.__syncHook = f; } });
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
      left.append(make('p', 'stn-eyebrow', new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })), make('h3', '', greet));
      const msg = s.todayMin >= goal ? 'Bạn đã đạt mục tiêu hôm nay. Ôn thêm vài thẻ để giữ nhịp nhé.' : s.todayMin ? 'Còn ' + (goal - s.todayMin) + ' phút nữa là đạt mục tiêu ' + goal + ' phút.' : 'Bắt đầu bằng một phiên tập trung ' + (d.focusMin || 25) + ' phút.';
      left.append(make('p', 'stn-lead', msg));
      const kpis = make('div', 'stn-kpis');
      [[s.streak + ' ngày', 'Chuỗi học', '🔥'], [s.due, 'Thẻ đến hạn', '🃏'], [(d.tasks || []).filter(t => !t.done && t.due === dk(t0)).length, 'Việc hôm nay', '✅'], ['Cấp ' + s.level, s.xp + ' XP', '⭐']].forEach(([v, l, ic]) => { const k = make('div', 'stn-kpi'); k.append(make('span', 'stn-kpi-ic', ic), make('b', '', String(v)), make('small', '', l)); kpis.append(k); });
      left.append(kpis);
      const quick = make('div', 'stpro-row stn-quick');
      quick.append(btn('▶ Bắt đầu tập trung', () => { go('study'); setTimeout(() => { const b = [...paneOf('study').querySelectorAll('button')].find(x => /^Bắt đầu/.test(x.textContent)); if (b) b.click(); }, 80); }, 'primary'), btn('Ôn thẻ đến hạn', () => go('review')), btn('Luyện nhanh 10 câu', () => { go('quiz'); }));
      left.append(quick);
      hello.append(left, ring(s.todayMin / goal, s.todayMin + '′', 'trên ' + goal + ' phút'));
      T.append(hello);

      const grid = make('div', 'stn-grid2');
      // Việc nên làm tiếp
      const next = make('section', 'stpro-card stn-next'); next.append(make('h3', '', 'Việc nên làm tiếp'));
      const sug = [];
      const overdue = (d.tasks || []).filter(t => !t.done && t.due && t.due < dk(t0));
      const exams = (d.targets || []).map(x => ({ ...x, left: Math.ceil((new Date(x.date + 'T00:00:00') - t0) / DAY) })).filter(x => x.left >= 0).sort((a, b) => a.left - b.left);
      if (s.due) sug.push(['🃏', 'Ôn ' + s.due + ' thẻ đến hạn', 'Khoảng ' + Math.max(1, Math.round(s.due * 0.3)) + ' phút', () => go('review')]);
      if (!(d.cards || []).length) sug.push(['✨', 'Tạo bộ thẻ nhớ đầu tiên', 'Dán 2 cột từ Excel hoặc tạo từ ghi chú', () => go('review')]);
      if (s.todayMin < goal) sug.push(['⏱️', 'Một phiên tập trung ' + (d.focusMin || 25) + ' phút', 'Còn ' + (goal - s.todayMin) + ' phút để đạt mục tiêu', () => go('study')]);
      if (overdue.length) sug.push(['⚠️', overdue.length + ' việc đã quá hạn', overdue.slice(0, 2).map(t => t.title).join(' · '), () => go('plan')]);
      if (exams[0] && exams[0].left <= 21) sug.push(['🎯', 'Còn ' + exams[0].left + ' ngày đến ' + exams[0].name, 'Luyện đề với thẻ ' + (exams[0].subject || 'của môn này'), () => { quizTag = exams[0].subject || ''; go('quiz'); }]);
      const weak = (d.examResults || []).find(r => r.wrongTopics && r.score < 8);
      if (weak) sug.push(['📌', 'Ôn lại chủ đề yếu', weak.subject + ': ' + weak.wrongTopics.slice(0, 60), () => go('examlog')]);
      if (s.todayMin && !(d.journal || []).some(j => j.date === dk(t0))) sug.push(['📔', 'Viết nhật ký cuối ngày', '3 câu hỏi, 2 phút', () => go('journal')]);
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
    function renderQuestion() {
      Q.replaceChildren(); const q = quiz.items[quiz.i]; quiz.answered = false;
      const card = make('section', 'stpro-card stn-qcard');
      const top = make('div', 'stn-qtop'); top.append(make('span', 'stpro-pill', 'Câu ' + (quiz.i + 1) + '/' + quiz.items.length), make('span', 'stn-qscore', '✓ ' + quiz.right + '  ✗ ' + quiz.wrong.length));
      const pb = make('div', 'stpro-meter'); const pf = make('i'); pf.style.width = (quiz.i / quiz.items.length * 100) + '%'; pb.append(pf);
      card.append(top, pb, make('div', 'stn-qtext', q.c.q));
      if (q.c.tags) card.append(make('small', 'stpro-muted', q.c.tags));
      const fb = make('div', 'stn-feedback'); fb.setAttribute('aria-live', 'polite');
      const nextB = btn(quiz.i + 1 < quiz.items.length ? 'Câu tiếp theo →' : 'Xem kết quả', () => { quiz.i++; if (quiz.i < quiz.items.length) renderQuestion(); else finishQuiz(); }, 'primary'); nextB.hidden = true;
      const mark = (ok, detail) => { if (quiz.answered) return; quiz.answered = true; if (ok) quiz.right++; else quiz.wrong.push(q.c); fb.className = 'stn-feedback show ' + (ok ? 'ok' : 'bad'); fb.replaceChildren(make('b', '', ok ? 'Chính xác!' : 'Chưa đúng'), make('span', '', detail || (ok ? '' : 'Đáp án: ' + q.c.a))); nextB.hidden = false; nextB.focus(); top.lastChild.textContent = '✓ ' + quiz.right + '  ✗ ' + quiz.wrong.length; };
      if (quiz.mode === 'mc') {
        const opts = make('div', 'stn-opts');
        q.opts.forEach((o, i) => { const b = make('button', 'stn-opt'); b.type = 'button'; b.append(make('kbd', '', String(i + 1)), make('span', '', o)); b.addEventListener('click', () => { if (quiz.answered) return; const ok = o === q.c.a; b.classList.add(ok ? 'ok' : 'bad'); opts.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.lastChild.textContent === q.c.a) x.classList.add('ok'); }); mark(ok); }); opts.append(b); });
        card.append(opts);
      } else if (quiz.mode === 'tf') {
        card.append(make('div', 'stn-tfshown', q.shown));
        const opts = make('div', 'stn-opts two');
        [['Đúng', true], ['Sai', false]].forEach(([l, v], i) => { const b = make('button', 'stn-opt'); b.type = 'button'; b.append(make('kbd', '', String(i + 1)), make('span', '', l)); b.addEventListener('click', () => { if (quiz.answered) return; const ok = v === q.truth; b.classList.add(ok ? 'ok' : 'bad'); opts.querySelectorAll('button').forEach(x => x.disabled = true); mark(ok, ok ? '' : 'Đáp án đúng: ' + q.c.a); }); opts.append(b); });
        card.append(opts);
      } else {
        const f = make('form', 'stn-inline'); const inp = make('input'); inp.placeholder = 'Gõ câu trả lời rồi nhấn Enter'; inp.setAttribute('aria-label', 'Câu trả lời'); inp.autocomplete = 'off';
        f.append(inp, btn('Kiểm tra', () => f.requestSubmit(), 'primary'), btn('Không nhớ', () => { inp.disabled = true; mark(false); }));
        f.addEventListener('submit', e => { e.preventDefault(); if (quiz.answered) { nextB.click(); return; } const sc = similar(inp.value, q.c.a); inp.disabled = true; mark(sc >= .85, sc >= .85 ? (sc < 1 ? 'Gần đúng chính tả – đáp án: ' + q.c.a : '') : sc >= .6 ? 'Gần đúng (' + Math.round(sc * 100) + '%). Đáp án: ' + q.c.a : 'Đáp án: ' + q.c.a); });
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
    function renderBadges() {
      B.replaceChildren(); checkBadges(true); const s = stats(), d = D();
      const hero = make('section', 'stn-hero stn-lvhero');
      const l = make('div', 'stn-hero-l'); l.append(make('p', 'stn-eyebrow', 'Cấp độ hiện tại'), make('h3', '', 'Cấp ' + s.level), make('p', 'stn-lead', s.xp + ' XP · còn ' + s.lvLeft + ' XP để lên cấp ' + (s.level + 1)));
      const bar = make('div', 'stpro-meter big'); const f = make('i'); bar.append(f); l.append(bar); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.width = Math.round(s.lvPct * 100) + '%'; }));
      const how = make('p', 'stpro-muted', 'XP: 1 phút học = 1 · 1 lượt ôn thẻ = 2 · 1 câu luyện đúng = 1 · 1 việc xong = 5 · 1 ghi chú = 3 · 1 trang nhật ký = 10');
      l.append(how);
      const kp = make('div', 'stn-kpis'); [[fmtMin(s.totalMin), 'Tổng thời gian'], [s.best + ' ngày', 'Chuỗi dài nhất'], [s.reviews, 'Lượt ôn thẻ'], [s.tasksDone, 'Việc hoàn thành']].forEach(([v, t]) => { const k = make('div', 'stn-kpi'); k.append(make('b', '', String(v)), make('small', '', t)); kp.append(k); });
      hero.append(l, kp); B.append(hero);
      const grid = make('div', 'stn-badges');
      BADGES.forEach(([id, ic, name, desc, fn]) => { const [v, max] = fn(s); const got = d.badges && d.badges[id]; const c = make('div', 'stn-badge-card' + (got ? ' got' : '')); c.append(make('span', 'stn-bic', ic), make('b', '', name), make('small', '', desc)); if (got) c.append(make('em', '', 'Đạt ' + new Date(got).toLocaleDateString('vi-VN'))); else { const m = make('div', 'stpro-meter'); const i = make('i'); i.style.width = Math.min(100, v / max * 100) + '%'; m.append(i); c.append(m, make('em', '', Math.min(v, max) + '/' + max)); } grid.append(c); });
      B.append(grid);
    }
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
        [pill, clockEl, info, ctlRow].forEach(x => x && timerBox.append(x));
        [...clockCard.querySelectorAll(':scope > .stpro-field, :scope > .stplus-check')].forEach(x => setBox.append(x));
        wrapBox.append(timerBox, setBox); clockCard.append(wrapBox);
        const h = clockCard.querySelector(':scope > h3'); if (h) h.textContent = 'Phiên tập trung';
        const zen = btn('⛶ Chế độ Zen', () => toggleZen(), '');
        zen.classList.add('stn-zenbtn');
        const ctl = clockCard.querySelector('.stplus-clock') && [...clockCard.querySelectorAll('.stpro-row')].pop();
        if (ctl) ctl.append(zen);
        function toggleZen(force) { const on = force !== undefined ? force : !E.app.classList.contains('stn-zen'); E.app.classList.toggle('stn-zen', on); zen.textContent = on ? '✕ Thoát Zen' : '⛶ Chế độ Zen'; if (on) { try { E.shell.requestFullscreen && E.shell.requestFullscreen().catch(() => {}); } catch (_) {} } else if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); } }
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

    /* ---------- mở mặc định vào Hôm nay ---------- */
    const origOpen = P.open;
    P.open = (tab) => { origOpen(typeof tab === 'string' ? tab : 'today'); syncHead(); if (onShow[E.active()]) onShow[E.active()](); };
    E.switchTab('today');
    syncHead();
    checkBadges(true);
    window.StudyTLearn = { stats, toast, go };
    return true;
  }

  let tries = 0;
  const t = setInterval(() => { let ok = false; try { ok = boot(); } catch (e) { console.error('[StudyT Learn]', e); ok = true; } if (ok || ++tries > 60) clearInterval(t); }, 200);
})();
