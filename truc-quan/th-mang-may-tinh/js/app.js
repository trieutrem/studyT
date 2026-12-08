/* NetLab – ứng dụng chính: lưu tiến độ, điều hướng, các trang. */
(function () {
  'use strict';
  const NL = window.NL, N = window.NetCalc, C = window.CiscoSim, W = window.W;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  NL.esc = esc;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  NL.shuffle = shuffle;

  /* ================= LƯU TRỮ ================= */
  const KEY = 'netlab.v1';
  const blank = () => ({ done: {}, q: {}, star: [], sk: {}, scores: [], hist: [], time: {}, last: null, goal: { mins: 45, exam: '' }, crash: { days: 5, start: '', checked: {} }, badges: {}, labs: {}, trouble: {}, name: '' });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = blank(); }
  let canSave = true;
  function save() { if (!canSave) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; toast('Không lưu được tiến độ', 'Trình duyệt đang chặn bộ nhớ cục bộ – tiến độ chỉ giữ trong phiên này.'); } }
  NL.S = () => S; NL.save = save;
  function addHist(kind, label) { S.hist.unshift({ t: Date.now(), kind, label }); S.hist = S.hist.slice(0, 200); bumpDay(); save(); }
  function bumpDay() { const k = today(); S.time[k] = S.time[k] || 0; }
  NL.addHist = addHist;
  NL.recordQ = function (q, ok) {
    if (q.id && !String(q.id).startsWith('gen')) { const r = S.q[q.id] || { c: 0, w: 0 }; ok ? r.c++ : r.w++; r.last = ok; r.t = Date.now(); S.q[q.id] = r; }
    const sk = q.skill || 'khac'; const k = S.sk[sk] || { c: 0, w: 0 }; ok ? k.c++ : k.w++; S.sk[sk] = k;
    bumpDay(); save(); checkBadges();
  };
  NL.addScore = function (kind, label, score, max, extra) { S.scores.push({ t: Date.now(), kind, label, score, max, extra }); S.scores = S.scores.slice(-100); addHist(kind, `${label}: ${score}/${max}`); checkBadges(); };
  // Đếm thời gian học khi trang đang được xem
  setInterval(() => { if (document.visibilityState === 'visible' && document.hasFocus()) { const k = today(); S.time[k] = (S.time[k] || 0) + 15; save(); } }, 15000);

  function streak() {
    let n = 0; const d = new Date();
    if (!S.time[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (S.time[dayKey(d)] !== undefined) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const allChapters = () => NL.modules.flatMap(m => m.chapters.map(c => ({ ...c, mod: m })));
  NL.allChapters = allChapters;
  const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
  function modProgress(m) { const c = m.chapters.filter(x => S.done[x.id]).length; return { c, n: m.chapters.length, p: pct(c, m.chapters.length) }; }
  function totalProgress() { const ch = allChapters(); const c = ch.filter(x => S.done[x.id]).length; return { c, n: ch.length, p: pct(c, ch.length) }; }

  /* ================= HUY HIỆU ================= */
  const BADGES = [
    { id: 'first', t: 'Bước đầu tiên', d: 'Hoàn thành bài học đầu tiên', ok: () => Object.keys(S.done).length >= 1 },
    { id: 'm1', t: 'Nhà hoạch định IP', d: 'Hoàn thành toàn bộ Học phần 1', ok: () => modProgress(NL.modules[0]).p === 100 },
    { id: 'm2', t: 'Kỹ sư thi công', d: 'Hoàn thành toàn bộ Học phần 2', ok: () => NL.modules[1] && modProgress(NL.modules[1]).p === 100 },
    { id: 'subnet', t: 'Bậc thầy Subnet', d: 'Trả lời đúng 15 câu về subnet/VLSM', ok: () => ((S.sk.subnet || {}).c || 0) + ((S.sk.vlsm || {}).c || 0) >= 15 },
    { id: 'lab1', t: 'Gõ lệnh đầu tiên', d: 'Hoàn thành 1 bài Lab CLI', ok: () => Object.values(S.labs).filter(x => x.done).length >= 1 },
    { id: 'lab5', t: 'Tay lệnh vững', d: 'Hoàn thành 5 bài Lab CLI', ok: () => Object.values(S.labs).filter(x => x.done).length >= 5 },
    { id: 'exam80', t: 'Sẵn sàng đi thi', d: 'Đạt ≥ 80% một bài thi thử', ok: () => S.scores.some(s => s.kind === 'exam' && s.score / s.max >= .8) },
    { id: 'bank50', t: 'Chăm luyện', d: 'Trả lời 50 câu hỏi', ok: () => Object.values(S.sk).reduce((a, k) => a + k.c + k.w, 0) >= 50 },
    { id: 'doctor', t: 'Bác sĩ mạng', d: 'Chẩn đoán đúng 5 sự cố', ok: () => Object.values(S.trouble).filter(x => x).length >= 5 },
    { id: 'streak3', t: 'Giữ lửa 3 ngày', d: 'Học 3 ngày liên tiếp', ok: () => streak() >= 3 },
    { id: 'streak7', t: 'Một tuần bền bỉ', d: 'Học 7 ngày liên tiếp', ok: () => streak() >= 7 }
  ];
  function checkBadges() {
    BADGES.forEach(b => { if (!S.badges[b.id] && b.ok()) { S.badges[b.id] = Date.now(); save(); toast('Huy hiệu mới: ' + b.t, b.d); } });
  }
  NL.checkBadges = checkBadges;

  /* ================= THÔNG BÁO ================= */
  function toast(title, body) {
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3fcf95" stroke-width="2.4" style="flex:none;margin-top:1px"><path d="M20 6 9 17l-5-5"/></svg><div><b>${esc(title)}</b>${body ? esc(body) : ''}</div>`;
    $('#toasts').appendChild(el); setTimeout(() => el.remove(), 4800);
  }
  NL.toast = toast;

  /* ================= ICON ================= */
  const I = {
    home: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
    book: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
    term: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    bug: '<path d="M8 8a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM4 13h4M16 13h4M5 7l3 2M19 7l-3 2M5 19l3-2M19 19l-3-2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    note: '<path d="M12 9v4M12 17h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    dict: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM20 17v4H6.5"/>'
  };
  const ic = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

  /* ================= SIDEBAR ================= */
  function renderSide() {
    const tp = totalProgress();
    const L = (h, k, t, extra) => `<a href="#${h}" data-h="${h}">${ic(k)}<span>${t}</span>${extra || ''}</a>`;
    let html = `<a class="brand" href="#home"><svg width="38" height="38" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#1b64da"/><circle cx="20" cy="12" r="4" fill="#fff"/><circle cx="10" cy="28" r="4" fill="#fff"/><circle cx="30" cy="28" r="4" fill="#fff"/><path d="M20 16v5M20 21l-8 5M20 21l8 5" stroke="#fff" stroke-width="2.2"/></svg><span><b>NetLab</b><small>Thực hành Mạng máy tính</small></span></a><nav class="nav">`;
    html += L('home', 'home', 'Trang chủ') + L('learn', 'map', 'Lộ trình học');
    NL.modules.forEach(m => {
      html += `<div class="nav-g">${esc(m.short)}</div>`;
      m.chapters.forEach(c => { html += `<a class="sub" href="#${c.id}" data-h="${c.id}"><span>${c.no}. ${esc(c.title)}</span>${S.done[c.id] ? '<i class="dot" title="Đã hoàn thành"></i>' : ''}</a>`; });
    });
    html += `<div class="nav-g">Thực hành</div>` + L('labs', 'term', 'Phòng Lab CLI') + L('exercises', 'clip', 'Bài tập theo tài liệu') + L('tools', 'tool', 'Công cụ tính toán');
    html += `<div class="nav-g">Ôn luyện</div>` + L('crash', 'bolt', 'Ôn thi cấp tốc') + L('exam', 'clip', 'Thi thử thực hành') + L('bank', 'list', 'Ngân hàng câu hỏi') + L('trouble', 'bug', 'Chẩn đoán sự cố');
    html += `<div class="nav-g">Hỗ trợ</div>` + L('tutor', 'chat', 'Trợ giảng') + L('dict', 'dict', 'Từ điển lệnh & thuật ngữ') + L('notes', 'note', 'Ghi chú về tài liệu') + L('progress', 'chart', 'Tiến độ học tập');
    html += `</nav><div class="pill"><div class="row between"><span>Tiến độ chung</span><b>${tp.p}%</b></div><div class="bar"><i style="width:${tp.p}%"></i></div><div class="xs" style="margin-top:8px;color:#93a9cc">${tp.c}/${tp.n} bài học · chuỗi ${streak()} ngày</div></div>`;
    $('#side').innerHTML = html;
    markNav();
  }
  function markNav() { const h = location.hash.slice(1) || 'home'; $$('#side a[data-h]').forEach(a => a.classList.toggle('on', a.dataset.h === h || (h.startsWith('lab-') && a.dataset.h === 'labs') || (h.startsWith('ex-') && a.dataset.h === 'exercises') || (h.startsWith('tool-') && a.dataset.h === 'tools'))); }

  /* ================= ĐIỀU HƯỚNG ================= */
  const view = $('#view');
  let cleanup = [];
  function setCrumb(parts) { $('#crumb').innerHTML = parts.map((p, i) => i === parts.length - 1 ? `<b>${esc(p)}</b>` : esc(p)).join(' / '); document.title = parts[parts.length - 1] + ' – NetLab'; }
  function route() {
    cleanup.forEach(f => { try { f(); } catch (e) { } }); cleanup = [];
    const h = location.hash.slice(1) || 'home';
    $('#side').classList.remove('open'); $('#scrim').classList.remove('open');
    let ok = true;
    if (h === 'home') pageHome();
    else if (h === 'learn') pageLearn();
    else if (/^m\d-c\d+$/.test(h) && allChapters().some(c => c.id === h)) pageLesson(h);
    else if (h === 'labs') pageLabs();
    else if (h.startsWith('lab-') && NL.labs.some(l => 'lab-' + l.id === h)) pageLab(h.slice(4));
    else if (h === 'exercises') pageExercises();
    else if (h.startsWith('ex-') && NL.exercises.some(e => 'ex-' + e.id === h)) pageExercise(h.slice(3));
    else if (h === 'tools') pageTools();
    else if (h.startsWith('tool-') && W.tools.some(t => 'tool-' + t.id === h)) pageTool(h.slice(5));
    else if (h === 'bank') pageBank();
    else if (h === 'exam') pageExam();
    else if (h === 'crash') pageCrash();
    else if (h === 'trouble') pageTrouble();
    else if (h === 'tutor') { setCrumb(['Hỗ trợ', 'Trợ giảng']); window.Tutor.render(view); }
    else if (h === 'dict') pageDict();
    else if (h === 'notes') pageNotes();
    else if (h === 'progress') pageProgress();
    else ok = false;
    if (!ok) { setCrumb(['Không tìm thấy']); view.innerHTML = `<div class="card empty"><h2>Không tìm thấy trang</h2><p>Đường dẫn "${esc(h)}" không tồn tại.</p><a class="btn" href="#home">Về trang chủ</a></div>`; }
    view.style.animation = 'none'; void view.offsetWidth; view.style.animation = '';
    W.mount(view);
    markNav();
    if (!/^m\d-c\d+$/.test(h)) window.scrollTo(0, 0);
  }
  NL.onCleanup = f => cleanup.push(f);

  /* ================= TRANG CHỦ ================= */
  function lastScore() { const s = S.scores[S.scores.length - 1]; return s ? { v: pct(s.score, s.max) + '%', l: s.label } : { v: '—', l: 'Chưa làm bài kiểm tra' }; }
  function nextLesson() { return allChapters().find(c => !S.done[c.id]) || allChapters()[0]; }
  function homeTasks() {
    const t = [];
    const nl = allChapters().filter(c => !S.done[c.id]).slice(0, 2);
    nl.forEach(c => t.push({ t: `Học: ${c.mod.short} – ${c.title}`, h: c.id, done: false }));
    const mins = Math.round((S.time[today()] || 0) / 60);
    t.push({ t: `Học đủ ${S.goal.mins} phút hôm nay (đã ${mins} phút)`, h: 'progress', done: mins >= S.goal.mins });
    const lab = NL.labs.find(l => !(S.labs[l.id] || {}).done);
    if (lab) t.push({ t: `Làm lab: ${lab.title}`, h: 'lab-' + lab.id, done: false });
    const wrong = Object.values(S.q).filter(r => r.last === false).length;
    t.push({ t: wrong ? `Ôn lại ${wrong} câu đã làm sai` : 'Luyện 10 câu trong ngân hàng câu hỏi', h: 'bank', done: false });
    if (S.crash.start) { const d = crashToday(); if (d) t.push({ t: `Lộ trình cấp tốc – ${d.title}`, h: 'crash', done: d.items.every(i => S.crash.checked[i.key]) }); }
    return t;
  }
  function pageHome() {
    setCrumb(['Trang chủ']);
    const tp = totalProgress(), ls = lastScore(), nl = nextLesson();
    const hr = new Date().getHours();
    const greet = hr < 11 ? 'Chào buổi sáng' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
    const resume = S.last && S.last.h ? S.last : { h: nl.id, title: nl.title };
    view.innerHTML = `
    <section class="hero">
      <div class="card welcome">
        <svg class="deco" viewBox="0 0 300 200" aria-hidden="true">${heroArt()}</svg>
        <div style="position:relative">
          <div class="xs" style="color:#9fb6dc">${greet}${S.name ? ', ' + esc(S.name) : ''}</div>
          <h1 style="margin:6px 0 10px">Từ mất gốc đến tự làm bài thực hành mạng</h1>
          <p>Học theo đúng 2 tài liệu của môn: <b>Bài 1 – Hoạch định địa chỉ IP</b> và <b>Bài 2 – Thi công mạng</b>. Mỗi bài có giải thích từ số 0, ví dụ tính tay, công cụ kiểm tra và phòng lab gõ lệnh.</p>
          <div class="row mt"><a class="btn" href="#${nl.id}">${tp.c ? 'Học bài tiếp theo' : 'Bắt đầu học ngay'}</a><a class="btn ghost" href="#crash">Ôn thi cấp tốc</a></div>
        </div>
      </div>
      <div class="card">
        <div class="row between"><h3 style="margin:0">Tổng quan tiến độ</h3><span class="tag">${tp.c}/${tp.n} bài</span></div>
        <div class="grid g2 mt">
          <div class="kpi"><b>${tp.p}%</b><span>Hoàn thành lộ trình</span></div>
          <div class="kpi"><b>${streak()}</b><span>Ngày học liên tiếp</span></div>
          <div class="kpi"><b>${ls.v}</b><span title="${esc(ls.l)}">Điểm kiểm tra gần nhất</span></div>
          <div class="kpi"><b>${Math.round((S.time[today()] || 0) / 60)}<small style="font-size:15px"> phút</small></b><span>Đã học hôm nay</span></div>
        </div>
        <div class="mt">${NL.modules.map(m => { const p = modProgress(m); return `<div class="hbar"><span>${esc(m.short)}</span><div class="bar"><i style="width:${p.p}%"></i></div><b class="num">${p.p}%</b></div>`; }).join('')}</div>
      </div>
    </section>
    <section class="grid g3 mt">
      <div class="card"><div class="xs muted">Tiếp tục bài học</div><h3 style="margin:6px 0">${esc(resume.title)}</h3><p class="small muted">${S.last ? 'Bạn dừng ở đây lần trước.' : 'Bài đầu tiên trong lộ trình.'}</p><a class="btn soft" href="#${resume.h}">Tiếp tục</a></div>
      <div class="card" style="grid-column:span 2"><div class="row between"><h3 style="margin:0">Nhiệm vụ cần hoàn thành</h3><a class="small" href="#progress">Đặt mục tiêu</a></div>
        <div class="mt">${homeTasks().map(t => `<div class="task ${t.done ? 'done' : ''}"><span class="ck">${t.done ? '✓' : ''}</span><span class="tt">${esc(t.t)}</span><a class="btn ghost sm" href="#${t.h}">Mở</a></div>`).join('')}</div></div>
    </section>
    <h2 class="mt2">Hai học phần chính</h2>
    <section class="grid g2">${NL.modules.map(m => { const p = modProgress(m); return `<a class="card modcard" href="#${m.chapters.find(c => !S.done[c.id])?.id || m.chapters[0].id}"><div class="row"><span class="num">${m.no}</span><div><h3 style="margin:0">${esc(m.title)}</h3><div class="xs muted">${m.chapters.length} chương · ${p.c} đã xong</div></div></div><p class="small muted" style="margin:0">${esc(m.desc)}</p><div class="bar"><i style="width:${p.p}%"></i></div></a>`; }).join('')}</section>
    <section class="card mt2" style="background:var(--navy);color:#fff;border:0">
      <div class="row between"><div><h2 style="color:#fff;margin:0">Luyện thi cấp tốc</h2><p style="color:#c4d4ee;margin:6px 0 0">Sắp kiểm tra? Lộ trình 5 ngày ưu tiên đúng nội dung của 2 tài liệu, chỉnh được theo số ngày còn lại.</p></div>
      <div class="row"><a class="btn" href="#crash">Mở lộ trình</a><a class="btn ghost" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.35)" href="#exam">Thi thử ngay</a></div></div>
    </section>
    <section class="grid g4 mt">
      ${[['labs', 'term', 'Phòng Lab CLI', 'Gõ lệnh Cisco mô phỏng, chấm tự động'], ['tools', 'tool', 'Công cụ tính toán', 'Subnet, VLSM, IPv6, DHCP có lời giải'], ['trouble', 'bug', 'Chẩn đoán sự cố', '12 tình huống lỗi thực tế'], ['tutor', 'chat', 'Trợ giảng', 'Hỏi bất cứ điều gì về bài thực hành']].map(x => `<a class="card modcard" href="#${x[0]}"><span class="num">${ic(x[1]).replace('class="ic"', 'width="22" height="22"')}</span><b>${x[2]}</b><span class="small muted">${x[3]}</span></a>`).join('')}
    </section>`;
  }
  function heroArt() {
    return `<g stroke="#4b8ff5" stroke-width="2" fill="none" opacity=".8"><path d="M150 60 70 130M150 60l80 70M70 130h160M150 60v-40"/></g>
    <g fill="#16305f" stroke="#4b8ff5" stroke-width="2"><rect x="120" y="40" width="60" height="34" rx="8"/><rect x="40" y="118" width="60" height="26" rx="6"/><rect x="200" y="118" width="60" height="26" rx="6"/><rect x="130" y="8" width="40" height="22" rx="5"/></g>
    <g fill="#8fb8ff"><circle cx="136" cy="57" r="3"/><circle cx="148" cy="57" r="3"/><circle cx="160" cy="57" r="3"/></g>
    <g fill="#3fcf95">${[52, 62, 72, 82].map(x => `<rect x="${x}" y="128" width="6" height="6" rx="1"/>`).join('')}${[212, 222, 232, 242].map(x => `<rect x="${x}" y="128" width="6" height="6" rx="1"/>`).join('')}</g>
    <g fill="#c8d9f7" font-family="JetBrains Mono" font-size="10"><text x="128" y="92">R1 G0/0/1</text><text x="36" y="162">192.168.1.0/26</text><text x="196" y="162">192.168.1.64/26</text></g>`;
  }

  /* ================= LỘ TRÌNH ================= */
  function pageLearn() {
    setCrumb(['Lộ trình học']);
    view.innerHTML = `<h1>Lộ trình từ con số 0</h1><p class="muted">Học lần lượt từ trên xuống. Mỗi chương có bài giảng, ví dụ, kiểm tra nhanh và liên kết tới lab/bài tập tương ứng. Nhãn <span class="tag doc">Tài liệu</span> = nội dung lấy từ tài liệu môn học; <span class="tag ext">Mở rộng</span> = kiến thức nền bổ sung để hiểu tài liệu.</p>
    ${NL.modules.map(m => `<section class="card mt"><div class="row between"><h2 style="margin:0">${esc(m.title)}</h2><span class="tag">${modProgress(m).p}%</span></div><p class="muted small">${esc(m.desc)}</p>
      ${m.chapters.map(c => `<div class="task ${S.done[c.id] ? 'done' : ''}"><span class="ck">${S.done[c.id] ? '✓' : ''}</span><div style="flex:1"><div class="tt"><b>Chương ${c.no}.</b> ${esc(c.title)}</div><div class="xs muted">${c.mins} phút · ${c.sections.length} mục · ${esc(c.goals.slice(0, 2).join('; '))}</div></div><a class="btn ${S.done[c.id] ? 'ghost' : 'soft'} sm" href="#${c.id}">${S.done[c.id] ? 'Xem lại' : 'Học'}</a></div>`).join('')}</section>`).join('')}`;
  }

  /* ================= BÀI GIẢNG ================= */
  function pageLesson(id) {
    const all = allChapters(); const i = all.findIndex(c => c.id === id); const c = all[i];
    setCrumb([c.mod.short, 'Chương ' + c.no + '. ' + c.title]);
    S.last = { h: id, title: `${c.mod.short} · Chương ${c.no}: ${c.title}` }; save();
    const prev = all[i - 1], next = all[i + 1];
    const srcTag = s => s === 'doc' ? '<span class="tag doc">Tài liệu</span>' : s === 'ext' ? '<span class="tag ext">Mở rộng</span>' : '<span class="tag doc">Tài liệu</span><span class="tag ext">+ Mở rộng</span>';
    const rel = c.related || {};
    const relHtml = [
      ...(rel.labs || []).map(x => { const l = NL.labs.find(y => y.id === x); return l ? `<a class="btn ghost sm" href="#lab-${l.id}">Lab: ${esc(l.title)}</a>` : ''; }),
      ...(rel.ex || []).map(x => { const e = NL.exercises.find(y => y.id === x); return e ? `<a class="btn ghost sm" href="#ex-${e.id}">Bài tập: ${esc(e.title)}</a>` : ''; }),
      ...(rel.tools || []).map(x => { const t = W.tools.find(y => y.id === x); return t ? `<a class="btn ghost sm" href="#tool-${t.id}">Công cụ: ${esc(t.name)}</a>` : ''; })
    ].join('');
    const qs = (c.quiz || []).map(q => NL.questions.find(x => x.id === q)).filter(Boolean);
    view.innerHTML = `
      <div class="lesson-head"><div class="row"><span class="tag">${esc(c.mod.title)}</span><span class="tag">Chương ${c.no}</span><span class="tag">${c.mins} phút</span>${S.done[c.id] ? '<span class="tag ok">Đã hoàn thành</span>' : ''}</div>
      <h1>${esc(c.title)}</h1>
      <div class="callout"><b>Sau bài này bạn sẽ:</b><ul>${c.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div></div>
      <nav class="toc" aria-label="Mục lục bài">${c.sections.map((s, k) => `<a href="#${id}" data-jump="s${k}">${k + 1}. ${esc(s.h)}</a>`).join('')}${qs.length ? `<a href="#${id}" data-jump="quick">Kiểm tra nhanh</a>` : ''}</nav>
      ${c.sections.map((s, k) => `<section class="sec" id="s${k}"><div class="sh"><h2>${k + 1}. ${esc(s.h)}</h2><div class="row">${srcTag(s.src)}</div></div>${s.html}</section>`).join('')}
      ${relHtml ? `<section class="sec"><h3>Thực hành ngay</h3><div class="row">${relHtml}</div></section>` : ''}
      ${qs.length ? `<section class="sec quick" id="quick"><div class="sh"><h2>Kiểm tra nhanh</h2><span class="tag">${qs.length} câu</span></div><p class="small muted">Trả lời để tự kiểm tra – mỗi câu có giải thích. Kết quả được tính vào thống kê kỹ năng.</p>${qs.map((q, k) => NL.renderQ(q, k)).join('')}</section>` : ''}
      <div class="card row between mt">
        <div>${prev ? `<a class="btn ghost" href="#${prev.id}">← ${esc(prev.title)}</a>` : ''}</div>
        <div class="row"><button class="btn ${S.done[c.id] ? 'ghost' : 'ok'}" id="doneBtn">${S.done[c.id] ? 'Đánh dấu chưa xong' : 'Hoàn thành bài học'}</button>${next ? `<a class="btn" href="#${next.id}">${esc(next.title)} →</a>` : ''}</div>
      </div>`;
    $$('[data-jump]', view).forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('#' + a.dataset.jump).scrollIntoView({ behavior: 'smooth' }); }));
    $('#doneBtn').onclick = () => {
      if (S.done[c.id]) { delete S.done[c.id]; save(); renderSide(); pageLesson(id); W.mount(view); return; }
      S.done[c.id] = Date.now(); addHist('lesson', 'Hoàn thành: ' + c.title); renderSide();
      toast('Hoàn thành bài học!', `Chương ${c.no}: ${c.title}. ${next ? 'Bài tiếp theo: ' + next.title : 'Bạn đã đi hết lộ trình!'}`);
      checkBadges();
      if (next) location.hash = next.id; else { pageLesson(id); W.mount(view); }
    };
    window.scrollTo(0, 0);
  }

  /* ================= CÂU HỎI (dùng chung) ================= */
  const qState = {}; // id -> {sel, done, order}
  NL.qState = qState;
  NL.renderQ = function (q, k, opts) {
    opts = opts || {};
    const st = qState[q.id] = qState[q.id] || {};
    const star = S.star.includes(q.id);
    let body = '';
    const L = 'ABCDEFGH';
    if (q.type === 'mc' || q.type === 'tf') {
      const os = q.type === 'tf' ? ['Đúng', 'Sai'] : q.opts;
      body = `<div class="opts">${os.map((o, i) => `<button class="opt" data-q="${esc(q.id)}" data-i="${i}"><span class="k">${q.type === 'tf' ? '' : L[i]}</span><span>${o}</span></button>`).join('')}</div>`;
    } else if (q.type === 'fill') {
      body = `<div class="row"><input class="in mono" style="flex:1;min-width:220px" data-fill="${esc(q.id)}" placeholder="${esc(q.ph || 'Nhập câu trả lời')}" autocomplete="off" spellcheck="false">${opts.exam ? '' : `<button class="btn sm" data-check="${esc(q.id)}">Kiểm tra</button>`}</div>`;
    } else if (q.type === 'order') {
      st.order = st.order || shuffle(q.items.map((_, i) => i));
      if (st.order.every((v, i) => v === i) && q.items.length > 2) st.order = [st.order[1], st.order[0], ...st.order.slice(2)];
      body = `<div class="order-list" data-order="${esc(q.id)}">${st.order.map((ix, p) => `<div class="order-item"><span class="muted">${p + 1}.</span><span>${esc(q.items[ix])}</span><span class="mv"><button data-mv="-1" data-p="${p}" aria-label="Lên">↑</button><button data-mv="1" data-p="${p}" aria-label="Xuống">↓</button></span></div>`).join('')}</div>${opts.exam ? '' : `<button class="btn sm mt" data-check="${esc(q.id)}">Kiểm tra thứ tự</button>`}`;
    }
    return `<div class="q" data-qbox="${esc(q.id)}" data-mode="${opts.exam ? 'exam' : 'practice'}"><div class="row between" style="align-items:flex-start"><div class="qt">${k !== undefined ? `Câu ${k + 1}. ` : ''}${q.q}</div>${opts.exam ? '' : `<button class="chip" data-star="${esc(q.id)}" title="Đánh dấu câu khó">${star ? '★ Câu khó' : '☆ Đánh dấu'}</button>`}</div>${q.code ? `<div class="code">${esc(q.code)}</div>` : ''}${body}<div class="fbk"></div></div>`;
  };
  const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  NL.gradeQ = function (q, box) {
    const st = qState[q.id] || {};
    if (q.type === 'mc') return st.sel === q.ans;
    if (q.type === 'tf') return st.sel === (q.ans ? 0 : 1);
    if (q.type === 'fill') { const v = $('[data-fill]', box).value; if (q.check) return q.check(v); return q.ans.map(norm).includes(norm(v)); }
    if (q.type === 'order') return (st.order || []).every((v, i) => v === i);
    return false;
  };
  NL.answerText = function (q) {
    if (q.type === 'mc') return q.opts[q.ans];
    if (q.type === 'tf') return q.ans ? 'Đúng' : 'Sai';
    if (q.type === 'fill') return esc(q.ans[0]);
    if (q.type === 'order') return q.items.map((x, i) => `${i + 1}. ${esc(x)}`).join('<br>');
  };
  function showFeedback(q, box, ok) {
    const fb = $('.fbk', box);
    fb.innerHTML = `<div class="explain ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Chính xác!' : 'Chưa đúng.'}</b> ${ok ? '' : 'Đáp án: ' + NL.answerText(q) + '. '}<br>${q.exp || ''}</div>`;
    if (q.type === 'mc' || q.type === 'tf') $$('.opt', box).forEach((b, i) => { b.disabled = true; const right = q.type === 'tf' ? i === (q.ans ? 0 : 1) : i === q.ans; if (right) b.classList.add('right'); else if (i === qState[q.id].sel) b.classList.add('wrong'); });
  }
  NL.showFeedback = showFeedback;
  function findQ(id) { return NL.questions.find(x => x.id === id) || (NL.genPool || {})[id]; }
  NL.findQ = findQ;
  document.addEventListener('click', e => {
    const o = e.target.closest('.opt[data-q]');
    if (o && !o.disabled) {
      const box = o.closest('[data-qbox]'); const q = findQ(o.dataset.q); if (!q) return;
      qState[q.id].sel = +o.dataset.i;
      if (box.dataset.mode === 'exam') { $$('.opt', box).forEach(b => b.classList.toggle('sel', b === o)); return; }
      const ok = NL.gradeQ(q, box); NL.recordQ(q, ok); showFeedback(q, box, ok); if (NL.onAnswer) NL.onAnswer(q, ok);
      return;
    }
    const ck = e.target.closest('[data-check]');
    if (ck) { const box = ck.closest('[data-qbox]'); const q = findQ(ck.dataset.check); const ok = NL.gradeQ(q, box); NL.recordQ(q, ok); showFeedback(q, box, ok); ck.disabled = true; if (NL.onAnswer) NL.onAnswer(q, ok); return; }
    const mv = e.target.closest('[data-mv]');
    if (mv) {
      const list = mv.closest('[data-order]'); const q = findQ(list.dataset.order); const st = qState[q.id];
      const p = +mv.dataset.p, np = p + +mv.dataset.mv; if (np < 0 || np >= st.order.length) return;
      [st.order[p], st.order[np]] = [st.order[np], st.order[p]];
      const box = list.closest('[data-qbox]'); const tmp = document.createElement('div'); tmp.innerHTML = NL.renderQ(q, undefined, { exam: box.dataset.mode === 'exam' });
      list.replaceWith($('[data-order]', tmp)); return;
    }
    const sb = e.target.closest('[data-star]');
    if (sb) { const id = sb.dataset.star; const i = S.star.indexOf(id); if (i >= 0) S.star.splice(i, 1); else S.star.push(id); save(); sb.textContent = i >= 0 ? '☆ Đánh dấu' : '★ Câu khó'; return; }
    const cp = e.target.closest('.copy');
    if (cp) { const t = cp.parentElement.dataset.raw || cp.parentElement.innerText.replace(/^Sao chép\s*/, ''); navigator.clipboard && navigator.clipboard.writeText(t).then(() => { cp.textContent = 'Đã chép'; }, () => { cp.textContent = 'Không chép được'; }); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-fill]')) { const b = $(`[data-check="${CSS.escape(e.target.dataset.fill)}"]`); if (b && !b.disabled) b.click(); } });

  /* ================= NGÂN HÀNG CÂU HỎI ================= */
  const TYPE_NAMES = { mc: 'Trắc nghiệm', tf: 'Đúng/Sai', fill: 'Điền', order: 'Sắp xếp lệnh' };
  function pageBank() {
    setCrumb(['Ôn luyện', 'Ngân hàng câu hỏi']);
    const topics = allChapters();
    const f = pageBank.f = pageBank.f || { topic: '', type: '', set: 'all', mix: false, n: 10, kind: '' };
    view.innerHTML = `<h1>Ngân hàng câu hỏi</h1><p class="muted">${NL.questions.length} câu soạn sẵn bám sát 2 tài liệu + câu tính toán sinh ngẫu nhiên không giới hạn. Mỗi câu có giải thích; câu sai được lưu để ôn lại.</p>
    <div class="card"><div class="grid g4">
      <div class="fld"><label class="f" for="bt">Chủ đề</label><select class="in" id="bt"><option value="">Tất cả chủ đề</option>${topics.map(c => `<option value="${c.id}" ${f.topic === c.id ? 'selected' : ''}>${esc(c.mod.short)} · ${esc(c.title)}</option>`).join('')}</select></div>
      <div class="fld"><label class="f" for="bk">Dạng câu</label><select class="in" id="bk"><option value="">Tất cả dạng</option>${Object.entries(TYPE_NAMES).map(([k, v]) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${v}</option>`).join('')}<option value="gen" ${f.type === 'gen' ? 'selected' : ''}>Tính Subnet/VLSM ngẫu nhiên</option></select></div>
      <div class="fld"><label class="f" for="bs">Bộ câu</label><select class="in" id="bs"><option value="all">Tất cả</option><option value="wrong" ${f.set === 'wrong' ? 'selected' : ''}>Câu đã làm sai</option><option value="star" ${f.set === 'star' ? 'selected' : ''}>Câu đánh dấu khó</option><option value="new" ${f.set === 'new' ? 'selected' : ''}>Câu chưa làm</option></select></div>
      <div class="fld"><label class="f" for="bn">Số câu</label><select class="in" id="bn">${[5, 10, 20, 40].map(n => `<option ${f.n === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    </div><div class="row"><label class="row small"><input type="checkbox" id="bm" ${f.mix ? 'checked' : ''}> Trộn ngẫu nhiên thứ tự</label><button class="btn" id="bgo">Bắt đầu luyện</button>
    <span class="small muted">Đã sai: ${Object.values(S.q).filter(r => r.last === false).length} · Đánh dấu: ${S.star.length}</span></div></div>
    <div id="bq" class="mt"></div>`;
    const go = () => {
      f.topic = $('#bt').value; f.type = $('#bk').value; f.set = $('#bs').value; f.n = +$('#bn').value; f.mix = $('#bm').checked;
      let list;
      if (f.type === 'gen') { list = Array.from({ length: f.n }, () => NL.genQuestion()); }
      else {
        list = NL.questions.filter(q => (!f.topic || q.topic === f.topic) && (!f.type || q.type === f.type));
        if (f.set === 'wrong') list = list.filter(q => S.q[q.id] && S.q[q.id].last === false);
        if (f.set === 'star') list = list.filter(q => S.star.includes(q.id));
        if (f.set === 'new') list = list.filter(q => !S.q[q.id]);
        if (f.mix) list = shuffle(list);
        list = list.slice(0, f.n);
      }
      list.forEach(q => { delete qState[q.id]; });
      $('#bq').innerHTML = list.length ? `<div class="card">${list.map((q, k) => `<div><div class="row" style="margin-top:10px"><span class="tag">${TYPE_NAMES[q.type] || 'Tính toán'}</span><span class="tag">Cấp ${q.level}</span>${q.src === 'doc' ? '<span class="tag doc">Theo tài liệu</span>' : ''}</div>${NL.renderQ(q, k)}</div>`).join('')}</div>` : `<div class="card empty">Không có câu nào khớp bộ lọc${f.set === 'wrong' ? ' – bạn chưa làm sai câu nào' : ''}.</div>`;
    };
    $('#bgo').onclick = go; go();
  }

  /* ================= THI THỬ ================= */
  const LEVELS = [
    { n: 1, t: 'Nhận biết', d: 'Nhận diện thiết bị, cổng, dây cáp, địa chỉ IP, lệnh Cisco.' },
    { n: 2, t: 'Thông hiểu', d: 'Giải thích lệnh, tính subnet, Network ID, Broadcast, phân tích sơ đồ.' },
    { n: 3, t: 'Vận dụng', d: 'Cấu hình PC, Router, Switch, DHCP, thiết kế mạng Packet Tracer.' },
    { n: 4, t: 'Thực hành tổng hợp', d: 'Đề hoàn chỉnh: đọc đề, tính IP (VLSM), cấu hình router trong lab mô phỏng, cấu hình PC, lưu cấu hình. Chấm tự động.' }
  ];
  function pageExam() {
    setCrumb(['Ôn luyện', 'Thi thử thực hành']);
    view.innerHTML = `<h1>Thi thử thực hành</h1><p class="muted">Chọn cấp độ. Có đồng hồ đếm ngược, chấm điểm tự động, thống kê câu sai và đáp án sau khi nộp.</p>
    <div class="grid g2">${LEVELS.map(l => `<div class="card"><div class="row between"><h3 style="margin:0">Cấp độ ${l.n} – ${l.t}</h3>${bestOf(l.n)}</div><p class="small muted">${l.d}</p>
    <div class="row"><select class="in" style="width:auto" data-time="${l.n}">${(l.n === 4 ? [30, 45, 60] : [10, 15, 20]).map(m => `<option value="${m}">${m} phút</option>`).join('')}</select>
    <label class="row small"><input type="checkbox" data-nohint="${l.n}" checked> Không gợi ý</label><button class="btn" data-start="${l.n}">Bắt đầu</button></div></div>`).join('')}</div>`;
    $$('[data-start]', view).forEach(b => b.onclick = () => { const n = +b.dataset.start; startExam(n, +$(`[data-time="${n}"]`).value, $(`[data-nohint="${n}"]`).checked); });
  }
  function bestOf(n) { const s = S.scores.filter(x => x.kind === 'exam' && x.extra === n); if (!s.length) return '<span class="tag">Chưa thi</span>'; const b = Math.max(...s.map(x => pct(x.score, x.max))); return `<span class="tag ${b >= 80 ? 'ok' : b >= 50 ? 'warn' : 'bad'}">Tốt nhất ${b}%</span>`; }
  function timer(el, mins, onEnd) {
    let left = mins * 60; const tick = () => { const m = Math.floor(left / 60), s = left % 60; el.textContent = `${m}:${String(s).padStart(2, '0')}`; el.classList.toggle('low', left < 60); if (left <= 0) { clearInterval(iv); onEnd(); } left--; };
    const iv = setInterval(tick, 1000); tick(); NL.onCleanup(() => clearInterval(iv)); return () => clearInterval(iv);
  }
  function startExam(level, mins, noHint) {
    if (level === 4) return startExam4(mins, noHint);
    let pool = NL.questions.filter(q => q.level === level);
    let list = shuffle(pool).slice(0, level === 2 ? 12 : 15);
    if (level === 2) list = list.concat(Array.from({ length: 6 }, () => NL.genQuestion()));
    list = shuffle(list); list.forEach(q => { delete qState[q.id]; });
    const L = LEVELS[level - 1];
    view.innerHTML = `<div class="row between" style="position:sticky;top:64px;z-index:5;background:var(--bg);padding:8px 0"><h2 style="margin:0">Cấp độ ${level} – ${L.t}</h2><div class="row"><span class="timer" id="tm"></span><button class="btn" id="sub">Nộp bài</button></div></div>
    <p class="small muted">${list.length} câu · ${noHint ? 'Chế độ thi: không gợi ý, không đánh dấu đúng/sai cho tới khi nộp.' : 'Có thể đánh dấu câu khó.'}</p>
    <div class="card">${list.map((q, k) => NL.renderQ(q, k, { exam: true })).join('')}</div><div class="row mt"><button class="btn" id="sub2">Nộp bài</button></div>`;
    let stop;
    const submit = () => {
      if (stop) stop();
      let sc = 0; const wrong = [];
      list.forEach(q => { const box = $(`[data-qbox="${CSS.escape(q.id)}"]`); const ok = NL.gradeQ(q, box); if (ok) sc++; else wrong.push(q); NL.recordQ(q, ok); showFeedback(q, box, ok); $$('input,button.opt,[data-mv]', box).forEach(x => x.disabled = true); });
      NL.addScore('exam', `Thi thử cấp ${level}`, sc, list.length, level);
      const bySkill = {}; wrong.forEach(q => { bySkill[q.skill] = (bySkill[q.skill] || 0) + 1; });
      const box = document.createElement('div'); box.className = 'card mb'; box.style.borderColor = 'var(--pri)';
      box.innerHTML = `<h2>Kết quả: ${sc}/${list.length} (${pct(sc, list.length)}%)</h2><p>${pct(sc, list.length) >= 80 ? 'Rất tốt – bạn đã sẵn sàng cho cấp độ tiếp theo.' : pct(sc, list.length) >= 50 ? 'Khá – hãy ôn lại các kỹ năng dưới đây.' : 'Cần ôn lại kiến thức nền trước khi thi lại.'}</p>
      ${wrong.length ? `<b>Thống kê câu sai theo kỹ năng:</b><div class="mt">${Object.entries(bySkill).map(([k, v]) => `<div class="hbar"><span>${esc(SKILL[k] || k)}</span><div class="bar"><i style="width:${pct(v, wrong.length)}%;background:var(--bad)"></i></div><b class="num">${v}</b></div>`).join('')}</div>` : ''}
      <div class="row mt"><a class="btn" href="#bank">Ôn câu sai</a><button class="btn ghost" id="again">Làm đề khác</button></div><p class="small muted mt">Đáp án và giải thích hiển thị dưới mỗi câu.</p>`;
      view.insertBefore(box, view.children[1]); $('#sub').disabled = $('#sub2').disabled = true;
      $('#again').onclick = () => startExam(level, mins, noHint); window.scrollTo(0, 0);
    };
    stop = timer($('#tm'), mins, () => { toast('Hết giờ', 'Bài thi được nộp tự động.'); submit(); });
    $('#sub').onclick = $('#sub2').onclick = () => submit();
  }
  /* Cấp 4: đề tổng hợp sinh ngẫu nhiên */
  function startExam4(mins, noHint) {
    const o3 = 10 + Math.floor(Math.random() * 200);
    const names = shuffle(['Kế toán', 'Kinh doanh', 'Kỹ thuật', 'Nhân sự', 'Phòng họp']).slice(0, 2);
    const h1 = 20 + Math.floor(Math.random() * 40), h2 = 8 + Math.floor(Math.random() * 18);
    const reqs = [{ name: 'LAN ' + names[0] + ' (G0/0/0)', hosts: h1 }, { name: 'LAN ' + names[1] + ' (G0/0/1)', hosts: h2 }, { name: 'WAN R1 – ISP (S0/1/0)', hosts: 2 }];
    const base = N.parseIP(`192.168.${o3}.0`);
    const sol = N.vlsm(base, 24, reqs, 'desc');
    const rows = reqs.map(r => sol.rows.find(x => x.name === r.name));
    const lan1 = rows[0].s, lan2 = rows[1].s, wan = rows[2].s;
    const pw = { en: 'Exam@' + o3, con: 'Con' + o3, vty: 'Vty' + o3 };
    const lab = {
      id: 'exam4', title: 'Đề tổng hợp', devices: [{ id: 'R1', model: '4331', dce: ['Serial0/1/0'] }, { id: 'ISP', model: '4331', locked: true, preset: ['enable', 'conf t', 'hostname ISP', 'int s0/1/0', `ip address ${N.ip(wan.last)} ${wan.maskS}`, 'no shut', 'exit', `ip route 192.168.${o3}.0 255.255.255.0 ${N.ip(wan.first)}`, 'end'] }],
      pcs: { PC1: { ip: '', mask: '', gw: '', editable: true }, PC2: { ip: N.ip(lan2.last), mask: lan2.maskS, gw: N.ip(lan2.first) } },
      segs: [['R1:GigabitEthernet0/0/0', 'PC1'], ['R1:GigabitEthernet0/0/1', 'PC2'], ['R1:Serial0/1/0', 'ISP:Serial0/1/0']],
      tasks: []
    };
    const T = NL.labCheck;
    lab.tasks = [
      { t: 'Đặt hostname R1', w: 1, check: L => L.d.R1.cfg.hostname === 'R1' || 'Hostname hiện là ' + L.d.R1.cfg.hostname },
      { t: `enable secret ${pw.en}`, w: 1, check: L => L.d.R1.cfg.enSecret === pw.en || 'Chưa có enable secret đúng.' },
      { t: `Console: password ${pw.con} + login`, w: 1, check: L => T.line(L.d.R1.cfg.lines.con, pw.con) },
      { t: `VTY 0 4: password ${pw.vty} + login`, w: 1, check: L => T.line(L.d.R1.cfg.lines.vty[0], pw.vty) },
      { t: 'Mã hoá mật khẩu', w: 1, check: L => L.d.R1.cfg.encrypt || 'Thiếu service password-encryption' },
      { t: `G0/0/0: IP khả dụng ĐẦU TIÊN của ${reqs[0].name}`, w: 2, check: L => T.ifc(L.d.R1, 'GigabitEthernet0/0/0', lan1.firstS, lan1.maskS) },
      { t: `G0/0/1: IP khả dụng ĐẦU TIÊN của ${reqs[1].name}`, w: 2, check: L => T.ifc(L.d.R1, 'GigabitEthernet0/0/1', lan2.firstS, lan2.maskS) },
      { t: `S0/1/0: IP khả dụng ĐẦU TIÊN của mạng WAN (ISP đã dùng IP cuối)`, w: 2, check: L => T.ifc(L.d.R1, 'Serial0/1/0', wan.firstS, wan.maskS) },
      { t: 'Default route trỏ về ISP', w: 2, check: L => L.d.R1.cfg.routes.some(r => r.net === '0.0.0.0' && r.mask === '0.0.0.0' && (r.nh === N.ip(wan.last) || r.ifc === 'Serial0/1/0')) || 'Chưa có ip route 0.0.0.0 0.0.0.0 <IP của ISP>.' },
      { t: `PC1: IP khả dụng CUỐI của ${reqs[0].name}, đúng mask và gateway`, w: 2, check: L => { const p = L.pcs.PC1; return (p.ip === N.ip(lan1.last) && p.mask === lan1.maskS && p.gw === lan1.firstS) || 'PC1 chưa đúng: cần IP khả dụng CUỐI của LAN, đúng subnet mask và Default Gateway = IP cổng G0/0/0.'; } },
      { t: 'PC1 ping được ISP (' + N.ip(wan.last) + ')', w: 2, check: L => L.net.ping('PC1', N.ip(wan.last)).ok || 'Ping chưa thành công: ' + (L.net.ping('PC1', N.ip(wan.last)).reason || '') },
      { t: 'Lưu cấu hình R1', w: 1, check: L => (L.d.R1.startup && !L.d.R1.isDirty()) || 'Cấu hình chưa lưu hoặc đã thay đổi sau lần lưu cuối.' }
    ];
    view.innerHTML = `<div class="row between" style="position:sticky;top:64px;z-index:5;background:var(--bg);padding:8px 0"><h2 style="margin:0">Cấp độ 4 – Thực hành tổng hợp</h2><div class="row"><span class="timer" id="tm"></span><button class="btn" id="sub">Nộp bài</button></div></div>
    <div class="card"><h3>Đề bài</h3><p>Công ty được cấp mạng <code>192.168.${o3}.0/24</code>. Router <b>R1</b> (ISR 4331) nối 2 phòng ban và đường WAN tới <b>ISP</b>:</p>
    <ul><li>${esc(reqs[0].name)}: <b>${h1}</b> máy</li><li>${esc(reqs[1].name)}: <b>${h2}</b> máy</li><li>${esc(reqs[2].name)}: 2 địa chỉ (R1 dùng IP đầu, ISP đã cấu hình sẵn IP cuối)</li></ul>
    <p><b>Phần A (tính IP – 30%):</b> chia VLSM theo thứ tự lớn → nhỏ, bắt đầu từ ${N.ip(base)}. Điền bảng.</p>
    <p><b>Phần B (cấu hình – 70%):</b> trong lab mô phỏng bên dưới, cấu hình R1 và PC1 theo các yêu cầu, kiểm tra ping, lưu cấu hình. PC2 đã được cấu hình sẵn.</p>
    <details class="acc"><summary>Bước tự kiểm tra trên Packet Tracer (không chấm điểm)</summary><div><ul><li>Vẽ sơ đồ: R1 (4331, thêm module NIM-2T), 2 Switch 2960, 2 PC, 1 router ISP; nối Serial DCE ở phía R1.</li><li>Chọn đúng cáp: Copper Straight-Through cho PC–Switch–Router, Serial DCE/DTE cho R1–ISP.</li><li>Sau khi làm xong ở đây, làm lại y hệt trên Packet Tracer để luyện thao tác thật.</li></ul></div></details></div>
    <div class="card mt"><h3>Phần A – Bảng VLSM</h3><div class="tw"><table class="stack"><thead><tr><th>Mạng</th><th>Network ID</th><th>Subnet mask</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>
    ${reqs.map((r, i) => `<tr><td>${esc(r.name)}</td>${['net', 'mask', 'first', 'last', 'bc'].map(k => `<td><input class="in mono" data-a="${i}-${k}" placeholder="${k === 'mask' ? '255.255.255.x' : 'x.x.x.x'}" style="min-width:130px"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
    <div class="mt" id="exlab"></div>`;
    const api = mountLab($('#exlab'), lab, { exam: true, noHint });
    let stop;
    const submit = () => {
      if (stop) stop();
      let a = 0, aMax = 15;
      reqs.forEach((r, i) => { const s = rows[i].s; const exp = { net: s.netS, mask: s.maskS, first: s.firstS, last: s.lastS, bc: s.bcS }; Object.entries(exp).forEach(([k, v]) => { const inp = $(`[data-a="${i}-${k}"]`); const ok = inp.value.trim() === v; if (ok) a++; inp.classList.add(ok ? 'good' : 'badv'); if (!ok) inp.title = 'Đáp án: ' + v; inp.disabled = true; if (!ok) inp.insertAdjacentHTML('afterend', `<div class="xs" style="color:var(--ok)">${v}</div>`); }); });
      const res = api.grade(true);
      const scoreA = a / aMax * 30, scoreB = res.score / res.max * 70;
      const total = Math.round(scoreA + scoreB);
      NL.addScore('exam', 'Thi thử cấp 4 (tổng hợp)', total, 100, 4);
      NL.recordQ({ id: 'gen-x4a', skill: 'vlsm' }, a >= 12);
      const box = document.createElement('div'); box.className = 'card mb'; box.style.borderColor = 'var(--pri)';
      box.innerHTML = `<h2>Kết quả: ${total}/100 điểm</h2><p>Phần A: ${a}/${aMax} ô đúng (${scoreA.toFixed(1)}/30) · Phần B: ${res.score}/${res.max} điểm yêu cầu (${scoreB.toFixed(1)}/70).</p><p class="small muted">Ô sai được tô đỏ kèm đáp án; yêu cầu cấu hình sai có giải thích trong danh sách nhiệm vụ của lab. Nút "Xem đáp án" của lab đã được mở.</p><button class="btn ghost" id="again">Làm đề mới</button>`;
      view.insertBefore(box, view.children[1]); $('#sub').disabled = true; window.scrollTo(0, 0);
      $('#again').onclick = () => startExam4(mins, noHint);
      api.reveal([`! R1`, 'enable', 'configure terminal', 'hostname R1', `enable secret ${pw.en}`, 'line console 0', `password ${pw.con}`, 'login', 'exit', 'line vty 0 4', `password ${pw.vty}`, 'login', 'exit', 'service password-encryption',
        'interface g0/0/0', `ip address ${lan1.firstS} ${lan1.maskS}`, 'no shutdown', 'interface g0/0/1', `ip address ${lan2.firstS} ${lan2.maskS}`, 'no shutdown', 'interface s0/1/0', `ip address ${wan.firstS} ${wan.maskS}`, 'clock rate 2000000', 'no shutdown', 'exit',
        `ip route 0.0.0.0 0.0.0.0 ${N.ip(wan.last)}`, 'end', 'copy running-config startup-config', '', `! PC1: IP ${lan1.lastS} / ${lan1.maskS} / GW ${lan1.firstS}`]);
    };
    stop = timer($('#tm'), mins, () => { toast('Hết giờ', 'Bài thi được nộp tự động.'); submit(); });
    $('#sub').onclick = submit;
  }

  /* ================= PHÒNG LAB ================= */
  const SKILL = { thietbi: 'Thiết bị & khái niệm', ipv4: 'Địa chỉ IPv4', binary: 'Nhị phân', subnet: 'Subnetting', vlsm: 'VLSM', ipv6: 'IPv6', dhcp: 'DHCP', pt: 'Packet Tracer', cap: 'Bấm cáp', cli: 'Chế độ CLI', switch: 'Cấu hình Switch', router: 'Cấu hình Router', routing: 'Định tuyến tĩnh', ap: 'Wireless/AP', trouble: 'Chẩn đoán sự cố', khac: 'Khác' };
  NL.SKILL = SKILL;
  /* Bộ kiểm tra dùng chung cho lab */
  NL.labCheck = {
    ifc(d, name, ip, mask, opts) {
      opts = opts || {};
      const o = d.cfg.ifs[name];
      if (!o.ip || o.ip !== ip) {
        const other = Object.entries(d.cfg.ifs).find(([n, x]) => x.ip === ip);
        if (other) return `IP ${ip} đang nằm trên ${other[0]} – SAI CỔNG. Cần đặt trên ${name}. Sửa: vào "interface ${other[0]}" gõ "no ip address", rồi vào "interface ${name}" đặt lại.`;
        if (!o.ip) return `${name} chưa có địa chỉ IP (cần ${ip} ${mask}).`;
        return `${name} đang có IP ${o.ip} – sai, cần ${ip}.`;
      }
      if (o.mask !== mask) return `${name} đúng IP nhưng SAI SUBNET MASK: đang là ${o.mask}, cần ${mask} (/${N.prefixFromMask(mask)}).`;
      if (!opts.allowShut && o.shut) return `${name} đã đúng IP nhưng còn SHUTDOWN (administratively down). Quên "no shutdown".`;
      if (opts.desc && o.desc !== opts.desc) return `${name} cần description "${opts.desc}" (hiện: "${o.desc || 'chưa có'}").`;
      return true;
    },
    v6(d, name, addr, ll) {
      const o = d.cfg.ifs[name];
      if (addr) { const want = N.compress6(N.parse6(addr).g).toUpperCase() + '/' + N.parse6(addr).plen; if (!o.v6.includes(want)) return `${name} chưa có IPv6 ${addr}${o.v6.length ? ' (hiện có ' + o.v6.join(', ') + ')' : ''}.`; }
      if (ll) { const w = N.compress6(N.parse6(ll).g).toUpperCase(); if (o.ll !== w) return `${name} chưa có link-local ${ll} (lệnh: ipv6 address ${ll} link-local).`; }
      if (o.shut) return `${name} còn shutdown – quên "no shutdown".`;
      return true;
    },
    line(l, pass, extra) {
      if (!l.pass) return 'Chưa đặt password cho line.';
      if (l.pass !== pass) return `Password của line là "${l.pass}" – đề yêu cầu "${pass}" (phân biệt hoa/thường, số 0 và chữ O).`;
      if (!l.login) return 'Đã có password nhưng THIẾU lệnh "login" → mật khẩu không được kiểm tra.';
      extra = extra || {};
      if (extra.hist !== undefined && l.hist !== extra.hist) return `Thiếu/sai "history size ${extra.hist}".`;
      if (extra.to !== undefined && l.to !== extra.to) return `Thiếu/sai "exec-timeout ${extra.to}" (hiện: ${l.to || 'mặc định 10 0'}).`;
      if (extra.sync && !l.sync) return 'Thiếu "logging synchronous".';
      return true;
    },
    saved(d) { return (d.startup && !d.isDirty()) || (d.startup ? 'Đã có thay đổi SAU lần lưu cuối – lưu lại bằng copy running-config startup-config.' : 'Chưa lưu cấu hình (copy running-config startup-config).'); }
  };
  function pageLabs() {
    setCrumb(['Thực hành', 'Phòng Lab CLI']);
    view.innerHTML = `<h1>Phòng Lab Cisco CLI (mô phỏng)</h1>
    <div class="callout warn"><b>Đây là bộ mô phỏng phục vụ học tập</b>Không phải Cisco IOS thật và không thay thế Packet Tracer. Bộ mô phỏng hỗ trợ các lệnh dùng trong 2 tài liệu, kiểm tra thứ tự, chế độ, cú pháp, địa chỉ, và mô phỏng ping/định tuyến theo sơ đồ của từng bài. Sau khi làm được ở đây, hãy làm lại trên Packet Tracer.</div>
    <div class="grid g2">${NL.labs.map(l => { const r = S.labs[l.id] || {}; return `<a class="card modcard" href="#lab-${l.id}"><div class="row between"><span class="tag ${l.src === 'doc' ? 'doc' : 'ext'}">${esc(l.source)}</span>${r.done ? '<span class="tag ok">Đã hoàn thành</span>' : r.best ? `<span class="tag warn">${r.best}%</span>` : ''}</div><h3 style="margin:0">${esc(l.title)}</h3><p class="small muted" style="margin:0">${esc(l.desc)}</p><div class="xs muted">${l.tasks.length} nhiệm vụ · thiết bị: ${l.devices.filter(d => !d.locked).map(d => d.id).join(', ')}</div></a>`; }).join('')}</div>`;
  }
  function pageLab(id) {
    const lab = NL.labs.find(l => l.id === id);
    setCrumb(['Phòng Lab CLI', lab.title]);
    view.innerHTML = `<div class="row between"><div><span class="tag ${lab.src === 'doc' ? 'doc' : 'ext'}">${esc(lab.source)}</span><h1 style="margin-top:8px">${esc(lab.title)}</h1></div><div class="row"><button class="btn ghost sm" id="modeT">Chế độ thi (ẩn gợi ý)</button></div></div>
    <div class="card mb"><h3>Đề bài</h3>${lab.brief}${lab.topo ? `<figure class="fig">${W.diagram(lab.topo)}${W.legend}</figure>` : ''}${lab.note ? `<div class="callout warn">${lab.note}</div>` : ''}</div><div id="labhost"></div>`;
    let exam = false;
    let api = mountLab($('#labhost'), lab, {});
    $('#modeT').onclick = () => { exam = !exam; $('#modeT').textContent = exam ? 'Chế độ luyện tập (hiện gợi ý)' : 'Chế độ thi (ẩn gợi ý)'; api = mountLab($('#labhost'), lab, { noHint: exam }); };
    S.last = { h: 'lab-' + id, title: 'Lab: ' + lab.title }; save();
  }

  /* Gắn một lab vào phần tử host. Trả về API {grade, reveal} */
  function mountLab(host, lab, opts) {
    opts = opts || {};
    const devs = {};
    lab.devices.forEach(dd => { devs[dd.id] = new C.Device(dd.id, dd.model, { dce: dd.dce, upPorts: dd.upPorts, hostname: dd.hostname }); });
    const pcs = JSON.parse(JSON.stringify(lab.pcs || {}));
    const net = new C.Net(devs, pcs, lab.segs || []);
    lab.devices.forEach(dd => { (dd.preset || []).forEach(c => C.exec(devs[dd.id], c)); if (dd.preset) { devs[dd.id].history = []; if (dd.presetSave) C.exec(devs[dd.id], 'copy running-config startup-config') && C.exec(devs[dd.id], ''); devs[dd.id].mode = dd.keepMode ? devs[dd.id].mode : 'user'; } });
    const L = { d: devs, pcs, net };
    const tabs = [...lab.devices.map(d => ({ k: d.id, t: d.id + (d.locked ? ' (đã cấu hình sẵn)' : ''), dev: devs[d.id] })), ...Object.keys(pcs).map(p => ({ k: 'pc:' + p, t: p, pc: p }))];
    let cur = tabs.find(t => !lab.devices.find(d => d.id === t.k && d.locked)) || tabs[0];
    const logs = {}; tabs.forEach(t => { logs[t.k] = []; });
    tabs.forEach(t => { if (t.dev) logs[t.k].push({ c: 'l-sys', t: `${t.dev.m.label} – console (MÔ PHỎNG HỌC TẬP)\nGõ lệnh rồi nhấn Enter. "?" để xem lệnh của chế độ hiện tại, Tab để tự hoàn thành, ↑/↓ để gọi lại lệnh cũ.\n` }); });
    host.innerHTML = `<div class="lab"><div><div class="termwrap"><div class="termbar" id="tb"></div><div class="term" id="tout" tabindex="0" aria-live="polite"></div><div class="tline"><span class="pr" id="tpr"></span><input id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nhập lệnh"></div></div>
      <div class="row mt"><button class="btn" id="lchk">Kiểm tra</button>${opts.noHint ? '' : '<button class="btn ghost" id="lhint">Gợi ý</button>'}<button class="btn ghost" id="lreset">Làm lại</button>${opts.exam ? '' : '<button class="btn ghost" id="lans">Xem đáp án</button>'}</div><div id="lansbox"></div></div>
      <div><div class="card"><div class="row between"><h3 style="margin:0">Nhiệm vụ</h3><span class="tag" id="lscore">0/${lab.tasks.length}</span></div><div class="tasks mt" id="ltasks"></div></div>
      ${opts.noHint ? '' : `<div class="card mt"><h3>Hướng dẫn</h3><div id="lguide" class="small">${lab.guide || 'Làm lần lượt từng nhiệm vụ. Bấm <b>Kiểm tra</b> bất cứ lúc nào để xem nhiệm vụ nào đã đạt và lý do chưa đạt.'}</div></div>`}</div></div>`;
    const tout = $('#tout', host), tin = $('#tin', host), tpr = $('#tpr', host);
    let hidx = -1;
    function renderTabs() {
      $('#tb', host).innerHTML = tabs.map(t => `<button class="dv ${t === cur ? 'on' : ''}" data-k="${esc(t.k)}">${esc(t.t)}</button>`).join('') + `<span class="mode">${cur.dev ? esc(C.modeName[cur.dev.mode] || '') : 'PC – Command Prompt'}</span>`;
      $$('#tb .dv', host).forEach(b => b.onclick = () => { cur = tabs.find(t => t.k === b.dataset.k); renderTabs(); paint(); tin.focus(); });
    }
    function paint() {
      const lg = logs[cur.k];
      if (cur.pc) {
        const p = pcs[cur.pc];
        tout.innerHTML = `<div class="coach" style="border-color:#4b8ff5"><b>${esc(cur.pc)} – Desktop › IP Configuration</b> (giống Packet Tracer)<div class="grid g3" style="margin-top:8px">${['ip', 'mask', 'gw'].map(k => `<label style="font-size:12.5px">${{ ip: 'IPv4 Address', mask: 'Subnet Mask', gw: 'Default Gateway' }[k]}<input class="in mono" data-pcf="${k}" value="${esc(p[k] || '')}" ${p.editable ? '' : 'disabled'} style="height:38px;font-size:14px;background:#0f1726;color:#fff;border-color:#2a3a58"></label>`).join('')}</div>${p.v6 ? `<div style="margin-top:6px">IPv6: <code>${esc(p.v6)}</code> · Gateway IPv6: <code>${esc(p.v6gw || '')}</code></div>` : ''}${p.editable ? '' : '<div style="margin-top:6px;opacity:.8">PC này đã được cấu hình sẵn theo đề.</div>'}</div>` + lg.map(x => `<div class="${x.c}">${x.h || esc(x.t)}</div>`).join('');
        $$('[data-pcf]', tout).forEach(i => i.oninput = () => { p[i.dataset.pcf] = i.value.trim(); });
      } else tout.innerHTML = lg.map(x => `<div class="${x.c}">${x.h || esc(x.t)}</div>`).join('');
      tpr.textContent = cur.dev ? cur.dev.prompt() : 'C:\\>';
      tin.type = cur.dev && cur.dev.pending && cur.dev.pending.mask ? 'password' : 'text';
      tout.scrollTop = tout.scrollHeight;
    }
    function pcCmd(p, line) {
      const pc = pcs[p]; const t = line.trim(); const lg = logs['pc:' + p];
      lg.push({ c: 'l-in', h: `<span class="pr">C:\\&gt;</span>${esc(t)}` });
      if (/^ipconfig(\s+\/all)?$/i.test(t)) lg.push({ c: '', t: `\nFastEthernet0 Connection:\n   IPv4 Address. . . . . . . . . . : ${pc.ip || '0.0.0.0'}\n   Subnet Mask . . . . . . . . . . : ${pc.mask || '0.0.0.0'}\n   Default Gateway . . . . . . . . : ${pc.gw || '0.0.0.0'}` + (pc.v6 ? `\n   IPv6 Address. . . . . . . . . . : ${pc.v6}\n   IPv6 Gateway. . . . . . . . . . : ${pc.v6gw || '::'}` : '') });
      else if (/^ping\s+\S+$/i.test(t)) {
        const dst = t.split(/\s+/)[1]; const r = net.ping(p, dst);
        if (r.bad) lg.push({ c: 'l-err', t: 'Ping request could not find host ' + dst + '. Please check the name and try again.' });
        else if (r.ok) lg.push({ c: 'l-ok', t: `\nPinging ${dst} with 32 bytes of data:\n\n` + Array(4).fill(`Reply from ${dst}: bytes=32 time<1ms TTL=${255 - (r.hops || []).length}`).join('\n') + `\n\nPing statistics for ${dst}:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)` });
        else { lg.push({ c: 'l-err', t: `\nPinging ${dst} with 32 bytes of data:\n\nRequest timed out.\nRequest timed out.\nRequest timed out.\nRequest timed out.\n\nPing statistics for ${dst}:\n    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)` }); lg.push({ c: 'coach', h: `<b>Giải thích (bộ mô phỏng):</b> ${esc(r.reason)}` }); }
      } else if (/^tracert\s+\S+$/i.test(t)) {
        const dst = N.addr(t.split(/\s+/)[1]); if (!dst) { lg.push({ c: 'l-err', t: 'Unable to resolve target system name.' }); return; }
        const r = net.send(p, dst); let o = `\nTracing route to ${t.split(/\s+/)[1]} over a maximum of 30 hops:\n\n`;
        (r.hops || []).forEach((h, i) => { o += `  ${i + 1}   0 ms   0 ms   0 ms   ${net.fmt(h.addr)}\n`; });
        if (!r.ok) o += `  ${(r.hops || []).length + 1}   *      *      *      Request timed out.\n`;
        lg.push({ c: r.ok ? '' : 'l-err', t: o + (r.ok ? '\nTrace complete.' : '') }); if (!r.ok) lg.push({ c: 'coach', h: `<b>Giải thích:</b> ${esc(r.reason)}` });
      } else if (t) lg.push({ c: 'l-err', t: `Invalid Command. (PC mô phỏng hỗ trợ: ipconfig, ipconfig /all, ping <IP>, tracert <IP>)` });
    }
    function run(line, echo) {
      if (cur.pc) { pcCmd(cur.pc, line); paint(); return; }
      const d = cur.dev; const lg = logs[cur.k];
      const mine = lab.devices.find(x => x.id === cur.k);
      if (mine && mine.locked && !line.match(/^\s*(sh|show|pi|ping|tr|en|ex|end|do|$)/i)) { lg.push({ c: 'coach', h: '<b>Thiết bị này đã được cấu hình sẵn theo đề.</b> Bạn chỉ nên dùng các lệnh show/ping để kiểm tra.' }); paint(); return; }
      const masked = d.pending && d.pending.mask;
      lg.push({ c: 'l-in', h: `<span class="pr">${esc(d.prompt())}</span>${masked ? '' : esc(line)}` });
      const r = C.exec(d, line);
      if (r.out) r.out.split('\n').forEach(x => lg.push({ c: /^%LINK|^%LINEPROTO/.test(x) ? 'l-log' : /^\s*\^|^%|Bad |Invalid|Unknown|Translating|Unrecognized|\.\.\.\.\./.test(x) ? 'l-err' : /!!!|\[OK\]|Success rate is (8|10)/.test(x) ? 'l-ok' : '', t: x }));
      if (r.coach && !opts.noHint) lg.push({ c: 'coach', h: `<b>Trợ giảng phòng lab:</b> ${esc(r.coach)}` });
      paint();
    }
    tin.addEventListener('keydown', e => {
      const d = cur.dev;
      if (e.key === 'Enter') { const v = tin.value; tin.value = ''; hidx = -1; run(v); }
      else if (e.key === 'Tab') { e.preventDefault(); if (d) tin.value = C.complete(d, tin.value); }
      else if (e.key === 'ArrowUp' && d) { e.preventDefault(); const hs = d.history; if (!hs.length) return; hidx = hidx < 0 ? hs.length - 1 : Math.max(0, hidx - 1); tin.value = hs[hidx]; }
      else if (e.key === 'ArrowDown' && d) { e.preventDefault(); const hs = d.history; if (hidx < 0) return; hidx++; if (hidx >= hs.length) { hidx = -1; tin.value = ''; } else tin.value = hs[hidx]; }
      else if (e.key === 'z' && e.ctrlKey && d) { e.preventDefault(); if (d.mode.startsWith('config')) { run('end'); } }
    });
    tout.addEventListener('click', e => { if (!e.target.closest('input') && !window.getSelection().toString()) tin.focus(); });
    function grade(final) {
      let sc = 0, max = 0; const html = [];
      lab.tasks.forEach((t, i) => {
        const w = t.w || 1; max += w;
        let r; try { r = t.check(L); } catch (e) { r = 'Chưa thể kiểm tra: ' + e.message; }
        if (r === true) sc += w;
        html.push(`<div class="ti ${r === true ? 'pass' : 'fail'}"><span class="st">${r === true ? '✓' : '✗'}</span><div><div>${t.t}</div>${r === true ? '' : `<div class="fb" style="color:var(--bad)">${esc(r)}</div>`}${r !== true && t.hint && !opts.noHint && !final ? `<div class="fb muted">Gợi ý: ${t.hint}</div>` : ''}</div></div>`);
      });
      $('#ltasks', host).innerHTML = html.join('');
      $('#lscore', host).textContent = `${sc}/${max}`;
      return { score: sc, max };
    }
    function listTasks() { $('#ltasks', host).innerHTML = lab.tasks.map(t => `<div class="ti"><span class="st"></span><div>${t.t}</div></div>`).join(''); }
    function reveal(cmds) {
      const box = $('#lansbox', host);
      const blocks = cmds ? [['Đáp án', cmds]] : Object.entries(lab.answer || {});
      box.innerHTML = `<div class="card mt"><h3>Đáp án tham khảo</h3><p class="small muted">Các lệnh dưới đây là một cách làm đúng. Nên tự làm trước – đọc đáp án rồi gõ lại bằng tay sẽ nhớ lâu hơn.</p>${blocks.map(([dv, cs]) => `<h4>${esc(dv)}</h4><div class="code" data-raw="${esc(cs.filter(x => !x.startsWith('!')).join('\n'))}"><button class="copy">Sao chép</button>${cs.map(x => x.startsWith('!') ? `<span class="c">${esc(x)}</span>` : esc(x)).join('\n')}</div>${!cmds && devs[dv] ? `<button class="btn soft sm" data-runans="${esc(dv)}">Chạy đáp án vào ${esc(dv)}</button>` : ''}`).join('')}</div>`;
      $$('[data-runans]', box).forEach(b => b.onclick = () => { const dv = b.dataset.runans; cur = tabs.find(t => t.k === dv); renderTabs(); (lab.answer[dv] || []).forEach(c => { if (!c.startsWith('!')) run(c); }); toast('Đã chạy đáp án', 'Xem kết quả trong terminal, rồi bấm Kiểm tra.'); });
    }
    $('#lchk', host).onclick = () => {
      const r = grade();
      const p = pct(r.score, r.max);
      if (!opts.exam) {
        const rec = S.labs[lab.id] || {}; rec.best = Math.max(rec.best || 0, p);
        if (p === 100 && !rec.done) { rec.done = Date.now(); toast('Hoàn thành lab!', lab.title); addHist('lab', 'Hoàn thành lab: ' + lab.title); }
        S.labs[lab.id] = rec; NL.recordQ({ id: 'gen-lab', skill: lab.skill || 'router' }, p === 100); save(); checkBadges();
      }
    };
    const hb = $('#lhint', host);
    if (hb) hb.onclick = () => { const r = lab.tasks.find(t => { try { return t.check(L) !== true; } catch (e) { return true; } }); logs[cur.k].push({ c: 'coach', h: r ? `<b>Gợi ý cho nhiệm vụ "${r.t}":</b> ${r.hint || 'Đọc lại đề và kiểm tra bằng lệnh show.'}` : '<b>Mọi nhiệm vụ đã đạt.</b> Bấm Kiểm tra để ghi nhận kết quả.' }); paint(); };
    $('#lreset', host).onclick = () => { mountLab(host, lab, opts); };
    const ab = $('#lans', host); if (ab) ab.onclick = () => reveal();
    renderTabs(); paint(); listTasks();
    return { grade, reveal, L };
  }
  NL.mountLab = mountLab;

  /* ================= BÀI TẬP ================= */
  function pageExercises() {
    setCrumb(['Thực hành', 'Bài tập theo tài liệu']);
    const g = [1, 2].map(m => ({ m, list: NL.exercises.filter(e => e.mod === m) }));
    view.innerHTML = `<h1>Thư viện bài tập theo tài liệu</h1><p class="muted">Toàn bộ bài tập mẫu, bài tập vận dụng và bài tập làm thêm của 2 tài liệu. Mỗi bài gồm: đề gốc, mục tiêu, kiến thức, sơ đồ, bảng IP, thiết bị, các bước, câu lệnh, kết quả mong đợi, cách kiểm tra, lỗi thường gặp và đáp án.</p>
    ${g.map(x => `<h2 class="mt2">${x.m === 1 ? 'Bài 1 – Hoạch định địa chỉ IP' : 'Bài 2 – Thi công mạng'}</h2><div class="grid g2">${x.list.map(e => `<a class="card modcard" href="#ex-${e.id}"><div class="row"><span class="tag doc">${esc(e.kind)}</span>${e.lab ? '<span class="tag">Có lab CLI</span>' : ''}${e.tool ? '<span class="tag">Có công cụ</span>' : ''}${e.flag ? '<span class="tag warn">Có ghi chú tài liệu</span>' : ''}</div><h3 style="margin:0">${esc(e.title)}</h3><p class="small muted" style="margin:0">${esc(e.short)}</p></a>`).join('')}</div>`).join('')}`;
  }
  function pageExercise(id) {
    const e = NL.exercises.find(x => x.id === id);
    setCrumb(['Bài tập', e.title]);
    const F = [['original', 'Đề bài gốc'], ['goal', 'Mục tiêu'], ['knowledge', 'Kiến thức cần sử dụng'], ['diagram', 'Sơ đồ mạng'], ['table', 'Bảng địa chỉ IP'], ['devices', 'Thiết bị cần sử dụng'], ['steps', 'Hướng dẫn thực hiện từng bước'], ['commands', 'Các câu lệnh cần nhập'], ['expected', 'Kết quả mong đợi'], ['verify', 'Cách kiểm tra'], ['errors', 'Lỗi thường gặp'], ['answer', 'Đáp án chi tiết']];
    const val = (k) => { const v = e[k]; if (k === 'diagram' && v && typeof v === 'object' && !Array.isArray(v)) return `<figure class="fig">${W.diagram(v)}${W.legend}</figure>`; if (!v) return '<p class="muted small">Tài liệu không cung cấp nội dung cho mục này.</p>'; if (Array.isArray(v)) return `<ul>${v.map(x => `<li>${x}</li>`).join('')}</ul>`; if (k === 'commands' && typeof v === 'string' && !v.startsWith('<')) return `<div class="code"><button class="copy">Sao chép</button>${esc(v)}</div>`; return v; };
    view.innerHTML = `<div class="row"><span class="tag doc">${e.mod === 1 ? 'Bài 1' : 'Bài 2'} · ${esc(e.kind)}</span></div><h1 style="margin-top:8px">${esc(e.title)}</h1>
    <div class="row mb">${e.lab ? `<a class="btn" href="#lab-${e.lab}">Làm trong Lab CLI</a>` : ''}${e.tool ? `<a class="btn ghost" href="#tool-${e.tool}">Mở công cụ</a>` : ''}${e.lesson ? `<a class="btn ghost" href="#${e.lesson}">Xem bài giảng liên quan</a>` : ''}</div>
    ${e.flag ? `<div class="callout warn"><b>Ghi chú về tài liệu</b>${e.flag}</div>` : ''}
    <nav class="toc">${F.map(([k, t], i) => `<a href="#ex-${id}" data-jump="f${i}">${i + 1}. ${t}</a>`).join('')}</nav>
    ${F.map(([k, t], i) => `<section class="sec" id="f${i}"><div class="sh"><h2>${i + 1}. ${t}</h2>${k === 'original' ? '<span class="tag doc">Trích tài liệu</span>' : ''}</div>${k === 'answer' ? `<details class="acc"><summary>Hiện đáp án (nên tự làm trước)</summary><div>${val(k)}</div></details>` : val(k)}</section>`).join('')}`;
    $$('[data-jump]', view).forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); $('#' + a.dataset.jump).scrollIntoView({ behavior: 'smooth' }); }));
    S.last = { h: 'ex-' + id, title: 'Bài tập: ' + e.title }; save();
  }

  /* ================= CÔNG CỤ ================= */
  function pageTools() {
    setCrumb(['Thực hành', 'Công cụ tính toán']);
    view.innerHTML = `<h1>Bộ công cụ tính toán mạng</h1><p class="muted">Mỗi kết quả kèm <b>công thức</b>, <b>cách tính tay</b>, <b>giải thích</b> và <b>cách tự kiểm tra</b> – để bạn làm được bài kiểm tra khi không có công cụ.</p>
    <div class="grid g3">${W.tools.map((t, i) => `<a class="card modcard" href="#tool-${t.id}"><span class="num">${i + 1}</span><b>${esc(t.name)}</b><span class="small muted">${esc(t.desc)}</span></a>`).join('')}</div>`;
  }
  function pageTool(id) {
    const t = W.tools.find(x => x.id === id);
    setCrumb(['Công cụ', t.name]);
    view.innerHTML = `<div class="row between"><h1 style="margin:0">${esc(t.name)}</h1><a class="btn ghost sm" href="#tools">Tất cả công cụ</a></div><p class="muted">${esc(t.desc)}</p><div id="toolhost"></div>`;
    t.render($('#toolhost'));
  }

  /* ================= ÔN CẤP TỐC ================= */
  const CRASH = [
    { title: 'Thiết bị mạng, IPv4, Subnet Mask, nhị phân, Subnetting cơ bản', items: [['m1-c1', 'Thiết bị & khái niệm mạng'], ['m1-c2', 'IPv4, nhị phân, Subnet Mask'], ['tool-binary', 'Luyện đổi nhị phân 10 phút'], ['m1-c3', 'Subnetting – ví dụ 192.168.1.0/24 chia 4'], ['ex-b1-bt1', 'Bài tập mẫu 1 (tài liệu)'], ['bank', 'Luyện 10 câu tính subnet ngẫu nhiên']] },
    { title: 'VLSM, IPv6, cấu hình IP, Default Gateway', items: [['m1-c4', 'VLSM'], ['ex-b1-vd1', 'Bài VLSM theo ngày sinh (tài liệu)'], ['m1-c5', 'IPv6'], ['ex-b1-bt3', 'Bảng IP 2 Router – 4 PC (tài liệu)'], ['ex-b1-bt4', 'Dual-Stack IPv4/IPv6 (tài liệu)']] },
    { title: 'Packet Tracer, chế độ CLI, cấu hình PC – Router – Switch', items: [['m1-c7', 'Packet Tracer từ số 0'], ['m2-c3', 'Các chế độ CLI'], ['m2-c4', 'Cấu hình Switch'], ['lab-b2-sw', 'Lab: Switch S1 (Bài 2 mẫu 1)'], ['m2-c5', 'Cấu hình Router'], ['lab-b2-r1', 'Lab: Router R1 + ISP (Bài 2 mẫu 2)']] },
    { title: 'Bảo mật thiết bị, DHCP, định tuyến tĩnh, kiểm tra kết nối', items: [['lab-b2-s1s2', 'Lab: S1 & S2 bảo mật line'], ['m1-c6', 'DHCP'], ['tool-dhcp', 'Tính dải DHCP (bài quán cafe)'], ['m2-c6', 'Định tuyến tĩnh'], ['lab-b1-route', 'Lab: định tuyến tĩnh R1–R2'], ['lab-b2-ranet', 'Lab: Router RanetA']] },
    { title: 'Thực hành tổng hợp, thi thử, phân tích lỗi, ôn phần yếu', items: [['exam', 'Thi thử cấp độ 4 – tổng hợp'], ['trouble', 'Chẩn đoán 5 sự cố ngẫu nhiên'], ['exam', 'Thi thử cấp độ 2 – tính toán'], ['progress', 'Xem kỹ năng yếu & ôn lại'], ['bank', 'Ôn lại câu đã sai']] }
  ];
  function crashPlan() {
    const n = Math.max(1, Math.min(14, S.crash.days || 5));
    const items = CRASH.flatMap((d, di) => d.items.map((it, k) => ({ key: di + '-' + k, h: it[0], t: it[1], topic: d.title })));
    const per = Math.ceil(items.length / n);
    const days = [];
    for (let i = 0; i < n; i++) { const its = items.slice(i * per, (i + 1) * per); if (its.length) days.push({ title: n === 5 ? CRASH[i].title : [...new Set(its.map(x => x.topic))].join(' + '), items: its }); }
    return days;
  }
  function crashToday() { if (!S.crash.start) return null; const d0 = new Date(S.crash.start + 'T00:00:00'); const diff = Math.floor((new Date() - d0) / 864e5); const p = crashPlan(); return p[Math.min(Math.max(diff, 0), p.length - 1)]; }
  function pageCrash() {
    setCrumb(['Ôn luyện', 'Ôn thi cấp tốc']);
    const plan = crashPlan(); const td = crashToday();
    const done = plan.flatMap(d => d.items).filter(i => S.crash.checked[i.key]).length, total = plan.flatMap(d => d.items).length;
    view.innerHTML = `<h1>ÔN THI CẤP TỐC – TỪ MẤT GỐC ĐẾN LÀM ĐƯỢC BÀI</h1>
    <p class="muted">Lộ trình ưu tiên những nội dung xuất hiện trực tiếp trong 2 tài liệu (bài mẫu, bài vận dụng, các lệnh bắt buộc). Mặc định 5 ngày – chỉnh theo số ngày còn lại, hệ thống tự chia lại.</p>
    <div class="card row between"><div class="row"><label class="f" for="cd" style="margin:0">Số ngày còn lại trước kỳ thi</label><select class="in" id="cd" style="width:auto">${Array.from({ length: 14 }, (_, i) => i + 1).map(n => `<option ${n === (S.crash.days || 5) ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <button class="btn" id="cs">${S.crash.start ? 'Bắt đầu lại từ hôm nay' : 'Bắt đầu lộ trình'}</button></div><div style="min-width:200px"><div class="row between small"><span>Đã xong</span><b>${done}/${total}</b></div><div class="bar"><i style="width:${pct(done, total)}%"></i></div></div></div>
    ${(S.crash.days || 5) <= 2 ? '<div class="callout warn"><b>Chỉ còn rất ít ngày</b>Tập trung: tính subnet/VLSM bằng tay, chuỗi lệnh cấu hình Switch/Router cơ bản (hostname, mật khẩu, IP, no shutdown, lưu), và thi thử cấp 4.</div>' : ''}
    ${plan.map((d, i) => `<section class="card mt" ${td === d ? 'style="border-color:var(--pri);border-width:2px"' : ''}><div class="row between"><h3 style="margin:0">Ngày ${i + 1}${td === d ? ' · Hôm nay' : ''}</h3><span class="tag">${d.items.filter(x => S.crash.checked[x.key]).length}/${d.items.length}</span></div><p class="small muted">${esc(d.title)}</p>
    ${d.items.map(it => `<div class="task ${S.crash.checked[it.key] ? 'done' : ''}"><button class="ck" data-ck="${it.key}" aria-label="Đánh dấu xong" style="cursor:pointer;background:${S.crash.checked[it.key] ? 'var(--ok)' : 'transparent'};color:#fff">${S.crash.checked[it.key] ? '✓' : ''}</button><span class="tt">${esc(it.t)}</span><a class="btn ghost sm" href="#${it.h}">Mở</a></div>`).join('')}</section>`).join('')}`;
    $('#cd').onchange = () => { S.crash.days = +$('#cd').value; save(); pageCrash(); };
    $('#cs').onclick = () => { S.crash.start = today(); S.crash.days = +$('#cd').value; save(); toast('Đã tạo lộ trình', `${S.crash.days} ngày, bắt đầu hôm nay.`); pageCrash(); };
    $$('[data-ck]', view).forEach(b => b.onclick = () => { const k = b.dataset.ck; S.crash.checked[k] = !S.crash.checked[k]; if (!S.crash.start) S.crash.start = today(); save(); pageCrash(); });
  }

  /* ================= CHẨN ĐOÁN SỰ CỐ ================= */
  function pageTrouble() {
    setCrumb(['Ôn luyện', 'Chẩn đoán sự cố']);
    view.innerHTML = `<h1>Chẩn đoán & xử lý sự cố</h1><p class="muted">Mỗi sự cố gồm: tình huống, biểu hiện, nguyên nhân có thể, lệnh kiểm tra, cách đọc kết quả, các bước sửa và kiểm tra lại. Chế độ <b>Sự cố ngẫu nhiên</b> cho bạn đọc kết quả lệnh và tự tìm nguyên nhân.</p>
    <div class="row mb"><button class="btn" id="rnd">Sự cố ngẫu nhiên – tự chẩn đoán</button><span class="small muted">Đã chẩn đoán đúng: ${Object.values(S.trouble).filter(Boolean).length}/${NL.trouble.length}</span></div><div id="trnd"></div>
    <div class="grid g2">${NL.trouble.map((t, i) => `<details class="acc" style="margin:0"><summary>${i + 1}. ${esc(t.title)} ${S.trouble[t.id] ? '<span class="tag ok">Đã làm đúng</span>' : ''}</summary><div>${troubleBody(t)}</div></details>`).join('')}</div>`;
    $('#rnd').onclick = () => {
      const t = NL.trouble[Math.floor(Math.random() * NL.trouble.length)];
      const opts = shuffle(t.quiz.opts.map((o, i) => ({ o, i })));
      $('#trnd').innerHTML = `<div class="card mb" style="border-color:var(--pri)"><span class="tag warn">Sự cố ngẫu nhiên</span><h3 class="mt">${esc(t.situation)}</h3><p><b>Biểu hiện:</b> ${t.symptom}</p><p class="small muted">Kết quả các lệnh kiểm tra bạn thu được:</p><div class="code">${esc(t.output)}</div><p><b>${esc(t.quiz.q)}</b></p><div class="opts">${opts.map(x => `<button class="opt" data-tr="${x.i}"><span>${esc(x.o)}</span></button>`).join('')}</div><div id="trfb"></div></div>`;
      $$('[data-tr]').forEach(b => b.onclick = () => {
        const ok = +b.dataset.tr === t.quiz.ans; S.trouble[t.id] = S.trouble[t.id] || ok; NL.recordQ({ id: 'gen-tr', skill: 'trouble' }, ok); save(); checkBadges();
        $$('[data-tr]').forEach(x => { x.disabled = true; if (+x.dataset.tr === t.quiz.ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        $('#trfb').innerHTML = `<div class="explain ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Chẩn đoán chính xác!' : 'Chưa đúng.'}</b> ${esc(t.quiz.exp)}</div><details class="acc"><summary>Xem quy trình xử lý đầy đủ</summary><div>${troubleBody(t)}</div></details><button class="btn ghost sm mt" onclick="document.getElementById('rnd').click()">Sự cố khác</button>`;
      });
      $('#trnd').scrollIntoView({ behavior: 'smooth' });
    };
  }
  function troubleBody(t) {
    return `<p><b>1. Tình huống:</b> ${esc(t.situation)}</p><p><b>2. Biểu hiện:</b> ${t.symptom}</p><p><b>3. Nguyên nhân có thể:</b></p><ul>${t.causes.map(c => `<li>${c}</li>`).join('')}</ul>
    <p><b>4. Lệnh kiểm tra & 5. Cách đọc kết quả:</b></p><div class="tw"><table><thead><tr><th>Lệnh</th><th>Đọc kết quả</th></tr></thead><tbody>${t.cmds.map(c => `<tr><td><code>${esc(c[0])}</code></td><td>${c[1]}</td></tr>`).join('')}</tbody></table></div>
    <p class="mt"><b>6. Các bước sửa:</b></p><ol>${t.fix.map(c => `<li>${c}</li>`).join('')}</ol><p><b>7. Kiểm tra lại:</b> ${t.verify}</p>${t.lab ? `<a class="btn soft sm" href="#lab-${t.lab}">Thực hành trong lab</a>` : ''}`;
  }

  /* ================= TỪ ĐIỂN ================= */
  function pageDict() {
    setCrumb(['Hỗ trợ', 'Từ điển lệnh & thuật ngữ']);
    view.innerHTML = `<h1>Từ điển lệnh Cisco & thuật ngữ</h1><p class="muted">Mỗi lệnh được giải thích theo 8 mục: câu lệnh, ý nghĩa, dùng khi nào, chế độ, cách nhập, kết quả mong đợi, lỗi thường gặp, cách khắc phục.</p>
    <div class="tabs" role="tablist"><button class="on" data-t="c">Lệnh Cisco (${NL.cmds.length})</button><button data-t="g">Thuật ngữ tiếng Anh (${NL.glossary.length})</button></div>
    <input class="in mb" id="df" placeholder="Lọc… (ví dụ: shutdown, vty, gateway)"><div id="dl"></div>`;
    let tab = 'c';
    const draw = () => {
      const f = norm($('#df').value);
      if (tab === 'c') $('#dl').innerHTML = NL.cmds.filter(c => !f || norm(c.cmd + ' ' + c.meaning).includes(f)).map(NL.cmdCard).join('') || '<div class="empty">Không có lệnh phù hợp.</div>';
      else $('#dl').innerHTML = `<div class="tw"><table class="stack"><thead><tr><th>Thuật ngữ</th><th>Tiếng Việt</th><th>Giải thích dễ hiểu</th></tr></thead><tbody>${NL.glossary.filter(g => !f || norm(g.t + g.vi + g.d).includes(f)).map(g => `<tr><td><b>${esc(g.t)}</b></td><td>${esc(g.vi)}</td><td>${esc(g.d)}</td></tr>`).join('')}</tbody></table></div>`;
    };
    $$('.tabs button', view).forEach(b => b.onclick = () => { tab = b.dataset.t; $$('.tabs button', view).forEach(x => x.classList.toggle('on', x === b)); draw(); });
    $('#df').oninput = draw; draw();
  }
  NL.cmdCard = c => `<div class="cmdbox" id="cmd-${esc(c.id)}"><div class="ch"><span><span class="p">${esc(c.prompt || '')}</span>${esc(c.cmd)}</span>${c.src === 'doc' ? '<span class="tag doc">Có trong tài liệu</span>' : '<span class="tag ext">Mở rộng</span>'}</div><dl>
    <dt>Ý nghĩa</dt><dd>${c.meaning}</dd><dt>Dùng khi nào</dt><dd>${c.when}</dd><dt>Chế độ cấu hình</dt><dd>${c.mode}</dd><dt>Cách nhập</dt><dd>${c.how}</dd><dt>Kết quả mong đợi</dt><dd>${c.expect}</dd><dt>Lỗi thường gặp</dt><dd>${c.errors}</dd><dt>Cách khắc phục</dt><dd>${c.fix}</dd></dl></div>`;

  /* ================= GHI CHÚ TÀI LIỆU ================= */
  function pageNotes() {
    setCrumb(['Hỗ trợ', 'Ghi chú về tài liệu']);
    view.innerHTML = `<h1>Ghi chú về tài liệu</h1><p class="muted">Website giữ nguyên mọi thông số của tài liệu. Những chỗ bất thường, mâu thuẫn hoặc thiếu thông tin được liệt kê riêng tại đây – kèm giải thích và cách website xử lý – thay vì âm thầm sửa.</p>
    ${NL.anomalies.map((a, i) => `<div class="card mt"><div class="row between"><h3 style="margin:0">${i + 1}. ${esc(a.title)}</h3><span class="tag ${a.sev === 'cao' ? 'bad' : a.sev === 'tb' ? 'warn' : ''}">${a.sev === 'cao' ? 'Ảnh hưởng kết quả' : a.sev === 'tb' ? 'Cần lưu ý' : 'Nhỏ'}</span></div><p class="small muted">Vị trí: ${esc(a.where)}</p><p><b>Vấn đề:</b> ${a.issue}</p><p><b>Giải thích:</b> ${a.explain}</p><p style="margin:0"><b>Website xử lý:</b> ${a.handling}</p></div>`).join('')}`;
  }

  /* ================= TIẾN ĐỘ ================= */
  function pageProgress() {
    setCrumb(['Hỗ trợ', 'Tiến độ học tập']);
    const tp = totalProgress();
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return { k: dayKey(d), l: d.getDate() + '/' + (d.getMonth() + 1), v: Math.round((S.time[dayKey(d)] || 0) / 60) }; });
    const totalMin = Math.round(Object.values(S.time).reduce((a, b) => a + b, 0) / 60);
    const sk = Object.entries(S.sk).map(([k, v]) => ({ k, n: v.c + v.w, p: pct(v.c, v.c + v.w) })).filter(x => x.n).sort((a, b) => a.p - b.p);
    const weak = sk.filter(x => x.p < 70 && x.n >= 3);
    view.innerHTML = `<h1>Tiến độ học tập</h1>
    <div class="grid g4"><div class="card kpi"><b>${tp.p}%</b><span>${tp.c}/${tp.n} bài học hoàn thành</span></div><div class="card kpi"><b>${totalMin}</b><span>Phút học tổng cộng</span></div><div class="card kpi"><b>${streak()}</b><span>Ngày học liên tiếp</span></div><div class="card kpi"><b>${Object.values(S.labs).filter(x => x.done).length}/${NL.labs.length}</b><span>Lab CLI hoàn thành</span></div></div>
    <div class="grid g2 mt"><div class="card"><h3>Thời gian học 14 ngày gần nhất (phút)</h3><div class="chart" id="ch1" style="height:220px"></div></div>
    <div class="card"><h3>Điểm các bài kiểm tra (%)</h3><div class="chart" id="ch2" style="height:220px"></div>${S.scores.length ? '' : '<p class="small muted">Chưa có bài kiểm tra nào.</p>'}</div></div>
    <div class="grid g2 mt"><div class="card"><h3>Tiến độ từng chương</h3>${allChapters().map(c => `<div class="hbar"><a href="#${c.id}" class="small" style="color:inherit">${esc(c.mod.no + '.' + c.no + ' ' + c.title)}</a><div class="bar"><i style="width:${S.done[c.id] ? 100 : 0}%"></i></div><b class="num">${S.done[c.id] ? '✓' : '–'}</b></div>`).join('')}</div>
    <div class="card"><h3>Độ chính xác theo kỹ năng</h3>${sk.length ? sk.map(x => `<div class="hbar"><span>${esc(SKILL[x.k] || x.k)}</span><div class="bar"><i style="width:${x.p}%;background:${x.p < 50 ? 'var(--bad)' : x.p < 70 ? 'var(--warn)' : 'var(--ok)'}"></i></div><b class="num">${x.p}%</b></div>`).join('') : '<p class="small muted">Chưa có dữ liệu – hãy làm câu hỏi hoặc lab.</p>'}
    ${weak.length ? `<div class="callout bad mt"><b>Kỹ năng còn yếu</b>${weak.map(w => esc(SKILL[w.k] || w.k) + ` (${w.p}%)`).join(', ')}. Nên ôn lại bài giảng tương ứng và làm "Câu đã làm sai" trong Ngân hàng câu hỏi.</div>` : ''}</div></div>
    <div class="grid g2 mt"><div class="card"><h3>Mục tiêu học tập</h3><div class="grid g2"><div class="fld"><label class="f" for="gm">Số phút học mỗi ngày</label><input class="in" id="gm" type="number" min="5" max="600" value="${S.goal.mins}"></div><div class="fld"><label class="f" for="ge">Ngày kiểm tra thực hành</label><input class="in" id="ge" type="date" value="${esc(S.goal.exam)}"></div></div>
    <div class="fld"><label class="f" for="gn">Tên hiển thị (tuỳ chọn)</label><input class="in" id="gn" value="${esc(S.name)}" maxlength="40"></div><button class="btn" id="gs">Lưu mục tiêu</button> <span class="small muted" id="gx">${S.goal.exam ? examCountdown() : ''}</span></div>
    <div class="card"><h3>Lịch sử luyện tập</h3>${S.hist.length ? `<div style="max-height:320px;overflow:auto">${S.hist.slice(0, 60).map(x => `<div class="task"><span class="xs muted" style="width:92px;flex:none">${new Date(x.t).toLocaleDateString('vi-VN')} ${new Date(x.t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span><span class="small">${esc(x.label)}</span></div>`).join('')}</div>` : '<p class="small muted">Chưa có hoạt động.</p>'}</div></div>
    <h2 class="mt2">Huy hiệu</h2><div class="grid g3">${BADGES.map(b => `<div class="badge ${S.badges[b.id] ? 'got' : ''}"><span class="md">${S.badges[b.id] ? '★' : '☆'}</span><div><b>${esc(b.t)}</b><div class="xs muted">${esc(b.d)}</div></div></div>`).join('')}</div>
    <div class="card mt"><h3>Dữ liệu</h3><p class="small muted">Tiến độ được lưu trong trình duyệt này (LocalStorage), không gửi đi đâu. Đổi máy/trình duyệt sẽ không mang theo được.</p><button class="btn bad sm" id="reset">Xoá toàn bộ tiến độ</button><span id="rsc"></span></div>`;
    barChart($('#ch1'), days.map(d => ({ l: d.l, v: d.v })), S.goal.mins);
    lineChart($('#ch2'), S.scores.slice(-15).map(s => ({ l: new Date(s.t).getDate() + '/' + (new Date(s.t).getMonth() + 1), v: pct(s.score, s.max), t: s.label })));
    $('#gs').onclick = () => { S.goal.mins = Math.max(5, +$('#gm').value || 45); S.goal.exam = $('#ge').value; S.name = $('#gn').value.trim(); save(); toast('Đã lưu mục tiêu', S.goal.exam ? examCountdown() : ''); $('#gx').textContent = S.goal.exam ? examCountdown() : ''; };
    $('#reset').onclick = () => { $('#rsc').innerHTML = ' <span class="small">Chắc chắn xoá? Không thể hoàn tác.</span> <button class="btn bad sm" id="rs2">Xoá</button> <button class="btn ghost sm" id="rs3">Huỷ</button>'; $('#rs2').onclick = () => { S = blank(); save(); renderSide(); pageProgress(); toast('Đã xoá tiến độ', ''); }; $('#rs3').onclick = () => { $('#rsc').innerHTML = ''; }; };
  }
  function examCountdown() { const d = Math.ceil((new Date(S.goal.exam + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5); return d > 0 ? `Còn ${d} ngày tới kỳ kiểm tra.` : d === 0 ? 'Hôm nay là ngày kiểm tra – chúc bạn làm bài tốt!' : 'Ngày kiểm tra đã qua.'; }
  function barChart(el, data, goal) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.appendChild(s);
    const draw = () => {
      const Wd = el.clientWidth, H = el.clientHeight, pl = 30, pb = 24, pt = 10;
      const mx = Math.max(goal || 0, ...data.map(d => d.v), 10);
      const bw = (Wd - pl) / data.length;
      let h = `<line x1="${pl}" x2="${Wd}" y1="${H - pb}" y2="${H - pb}" stroke="var(--line)"/>`;
      [0, .5, 1].forEach(f => { const y = H - pb - f * (H - pb - pt); h += `<text x="${pl - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${Math.round(mx * f)}</text>`; });
      if (goal) { const y = H - pb - goal / mx * (H - pb - pt); h += `<line x1="${pl}" x2="${Wd}" y1="${y}" y2="${y}" stroke="var(--warn)" stroke-dasharray="4 4"/><text x="${Wd - 4}" y="${y - 4}" text-anchor="end" font-size="11" fill="var(--warn)">Mục tiêu ${goal}</text>`; }
      data.forEach((d, i) => { const bh = d.v / mx * (H - pb - pt); const x = pl + i * bw + bw * .18; h += `<rect x="${x}" y="${H - pb - bh}" width="${bw * .64}" height="${Math.max(bh, 0)}" rx="3" fill="var(--pri)"><title>${d.l}: ${d.v} phút</title></rect>`; if (Wd > 520 || i % 2 === 1) h += `<text x="${x + bw * .32}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${d.l}</text>`; });
      s.innerHTML = h;
    };
    const ro = new ResizeObserver(draw); ro.observe(el); NL.onCleanup(() => ro.disconnect());
  }
  function lineChart(el, data) {
    if (!data.length) { el.style.minHeight = '0'; el.style.height = '0'; return; }
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.appendChild(s);
    const draw = () => {
      const Wd = el.clientWidth, H = el.clientHeight, pl = 34, pb = 24, pt = 12, pr = 12;
      const X = i => pl + (data.length === 1 ? (Wd - pl - pr) / 2 : i * (Wd - pl - pr) / (data.length - 1)); const Y = v => H - pb - v / 100 * (H - pb - pt);
      let h = '';
      [0, 50, 80, 100].forEach(v => { h += `<line x1="${pl}" x2="${Wd - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" ${v === 80 ? 'stroke-dasharray="4 4"' : ''}/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}</text>`; });
      h += `<polyline fill="none" stroke="var(--pri)" stroke-width="2.5" points="${data.map((d, i) => X(i) + ',' + Y(d.v)).join(' ')}"/>`;
      data.forEach((d, i) => { h += `<circle cx="${X(i)}" cy="${Y(d.v)}" r="4.5" fill="var(--surface)" stroke="var(--pri)" stroke-width="2.5"><title>${esc(d.t)}: ${d.v}%</title></circle>`; if (Wd > 520 || i === data.length - 1) h += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${d.l}</text>`; });
      s.innerHTML = h;
    };
    const ro = new ResizeObserver(draw); ro.observe(el); NL.onCleanup(() => ro.disconnect());
  }

  /* ================= TÌM KIẾM ================= */
  let IDX = null;
  function buildIndex() {
    IDX = [];
    allChapters().forEach(c => { IDX.push({ t: c.title, s: c.mod.short + ' · Chương ' + c.no, h: c.id }); c.sections.forEach(x => IDX.push({ t: x.h, s: c.title, h: c.id, body: x.html.replace(/<[^>]+>/g, ' ') })); });
    NL.cmds.forEach(c => IDX.push({ t: c.cmd, s: 'Lệnh Cisco · ' + c.meaning.replace(/<[^>]+>/g, '').slice(0, 60), h: 'dict' }));
    NL.glossary.forEach(g => IDX.push({ t: g.t, s: 'Thuật ngữ · ' + g.vi, h: 'dict' }));
    NL.exercises.forEach(e => IDX.push({ t: e.title, s: 'Bài tập · ' + e.kind, h: 'ex-' + e.id }));
    NL.labs.forEach(l => IDX.push({ t: l.title, s: 'Lab CLI', h: 'lab-' + l.id }));
    W.tools.forEach(t => IDX.push({ t: t.name, s: 'Công cụ', h: 'tool-' + t.id }));
    NL.trouble.forEach(t => IDX.push({ t: t.title, s: 'Sự cố', h: 'trouble' }));
  }
  const unacc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  function search(q) {
    if (!IDX) buildIndex();
    const k = unacc(q.trim()); if (k.length < 2) return [];
    const sc = IDX.map(x => { const t = unacc(x.t), b = unacc(x.body || ''); let s = 0; if (t.startsWith(k)) s = 3; else if (t.includes(k)) s = 2; else if (b.includes(k)) s = 1; return { x, s }; }).filter(x => x.s);
    return sc.sort((a, b) => b.s - a.s).slice(0, 12).map(x => x.x);
  }
  function setupSearch() {
    const q = $('#q'), r = $('#sres'); let hl = -1, res = [];
    const draw = () => { r.hidden = !res.length; r.innerHTML = res.map((x, i) => `<a href="#${x.h}" class="${i === hl ? 'hl' : ''}">${esc(x.t)}<small>${esc(x.s)}</small></a>`).join(''); };
    q.addEventListener('input', () => { res = search(q.value); hl = -1; if (!res.length && q.value.trim().length >= 2) { r.hidden = false; r.innerHTML = '<a href="#tutor">Không thấy kết quả – hỏi Trợ giảng<small>Mở trang trợ giảng</small></a>'; return; } draw(); });
    q.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { hl = Math.min(res.length - 1, hl + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { hl = Math.max(0, hl - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter' && res[Math.max(0, hl)]) { location.hash = res[Math.max(0, hl)].h; r.hidden = true; q.blur(); } else if (e.key === 'Escape') { r.hidden = true; } });
    r.addEventListener('click', () => { r.hidden = true; q.value = ''; });
    document.addEventListener('click', e => { if (!e.target.closest('.search')) r.hidden = true; });
  }

  /* ================= KHỞI ĐỘNG ================= */
  function init() {
    renderSide(); setupSearch();
    $('#menuBtn').onclick = () => { $('#side').classList.add('open'); $('#scrim').classList.add('open'); };
    $('#scrim').onclick = () => { $('#side').classList.remove('open'); $('#scrim').classList.remove('open'); };
    $('#themeBtn').onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', nx); try { localStorage.setItem('netlab.theme', nx); } catch (e) { }
    };
    if (!document.documentElement.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.setAttribute('data-theme', 'dark');
    window.addEventListener('hashchange', () => { route(); renderSide(); });
    bumpDay(); save(); route(); checkBadges();
  }
  NL.renderSide = renderSide;
  init();
})();
