/* Englishverse 360° — lõi: trạng thái, XP, SRS, bộ làm bài, khung giao diện, lộ trình, từ vựng, bài học.
   Dữ liệu lưu cục bộ theo tài khoản (localStorage). Không có máy chủ nên XP chưa được xác thực phía server. */
(function () {
  'use strict';
  const D = window.EVData; if (!D) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const html = (tag, cls, markup) => { const e = h(tag, cls); e.innerHTML = markup; return e; };
  const uid = () => { try { return (typeof me !== 'undefined' && me && me.id) || 'guest'; } catch (_) { return 'guest'; } };
  const today = (d = new Date()) => d.toLocaleDateString('en-CA');
  const KEY = () => 'stenglish:v1:' + uid();
  const DAY = 864e5;

  /* ---------- trạng thái ---------- */
  const defState = () => ({ v: 1, onboarded: false, goals: [], minutes: 15, level: 0, placement: null, xp: 0, xpLog: [], given: {}, streak: { cur: 0, best: 0, last: '' }, lessons: {}, srs: {}, reviews: [], collections: { 'Từ đã lưu': [] }, act: [], quests: { date: '', prog: {}, done: {} }, ach: {}, stats: { vocab: 0, grammar: 0, listen: 0, speak: 0, read: 0, write: 0, pron: 0 }, time: {}, listenDone: {}, readDone: {}, writing: [], speaking: [], chat: [], plan: { paused: false, day: '', items: [], later: [] }, avatar: '🐣', tourDone: false, set: { xp: { lesson: 20, quiz: 10, vocab: 5, speak: 30, daily: 25, read: 15, listen: 10, write: 15, pron: 10 }, accent: 'en-US', rate: 1, theme: 'dark' } });
  let S = defState(); let loadedFor = null;
  function load() { const k = KEY(); if (loadedFor === k) return; loadedFor = k; try { const raw = JSON.parse(localStorage.getItem(k) || 'null'); S = raw && raw.v === 1 ? Object.assign(defState(), raw) : defState(); S.set = Object.assign(defState().set, S.set); S.set.xp = Object.assign(defState().set.xp, S.set.xp); S.stats = Object.assign(defState().stats, S.stats); } catch (_) { S = defState(); } }
  let saveT = 0; function save() { clearTimeout(saveT); saveT = setTimeout(flush, 250); } function flush() { try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch (e) { toast('Không lưu được dữ liệu (bộ nhớ trình duyệt đầy?)', 'warn'); } }
  addEventListener('pagehide', flush);

  /* ---------- tiện ích ---------- */
  function toast(msg, type) { let box = $('#ev-toasts'); if (!box) { box = h('div'); box.id = 'ev-toasts'; (EV.root || document.body).append(box); } const t = h('div', 'ev-toast ' + (type || ''), msg); box.append(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700); }
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  const levelOf = xp => Math.floor((1 + Math.sqrt(1 + .08 * xp)) / 2);
  const xpAt = n => 50 * n * (n - 1);
  const canSpeak = 'speechSynthesis' in window;
  let voicesCache = null;
  // v92: chọn giọng Nam / Nữ (lưu trên máy); không có giọng đúng giới tính thì đổi cao độ
  const V_F = /female|woman|zira|aria|jenny|samantha|susan|hazel|libby|sonia|emma|ava|allison|karen|moira|tessa|fiona|victoria|serena|kate|catherine|michelle|natasha|clara|google us english/i, V_M = /male|man|david|mark|guy|ryan|george|daniel|alex|fred|thomas|oliver|arthur|james|eric|christopher|roger|steffan|william|brian|google uk english male/i;
  const voiceSex = v => V_F.test(v.name) ? 'f' : V_M.test(v.name) ? 'm' : '';
  window.EVVoice = { get: () => { try { return localStorage.getItem('ev_voice_sex') === 'm' ? 'm' : 'f'; } catch (e) { return 'f'; } }, set: x => { try { localStorage.setItem('ev_voice_sex', x === 'm' ? 'm' : 'f'); } catch (e) {} }, sexOf: voiceSex };
  function voiceFor(lang) { if (!canSpeak) return null; const vs = speechSynthesis.getVoices(); if (vs.length) voicesCache = vs; const all = voicesCache || vs; const want = window.EVVoice.get();
    const same = all.filter(v => v.lang === lang), pre = all.filter(v => v.lang.replace('_', '-').startsWith(lang)), en = all.filter(v => v.lang.startsWith('en'));
    for (const g of [same, pre, en]) { const hit = g.find(v => voiceSex(v) === want && /natural|online|neural/i.test(v.name)) || g.find(v => voiceSex(v) === want); if (hit) return hit; }
    return same[0] || pre[0] || en[0] || null; }
  if (canSpeak) speechSynthesis.onvoiceschanged = () => { voicesCache = speechSynthesis.getVoices(); };
  function speak(text, o = {}) {
    if (!canSpeak) { toast('Trình duyệt này chưa hỗ trợ đọc thành tiếng.', 'warn'); return null; }
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = o.accent || S.set.accent; const v = voiceFor(u.lang); if (v) u.voice = v; { const want = window.EVVoice.get(); if (!v || voiceSex(v) !== want) u.pitch = want === 'm' ? .72 : 1.18; } u.rate = (o.rate || S.set.rate) * (o.slow ? .7 : 1);
    if (o.onstart) u.onstart = o.onstart; u.onend = u.onerror = () => { if (o.onend) o.onend(); };
    speechSynthesis.speak(u); return u;
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function listen(cb, err) {
    if (!SR) { err && err('Trình duyệt này không có nhận dạng giọng nói. Hãy gõ câu trả lời.'); return null; }
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = e => cb(e.results[0][0].transcript, e.results[0][0].confidence); r.onerror = e => err && err(e.error === 'not-allowed' ? 'Trình duyệt đang chặn micro. Hãy cho phép micro hoặc gõ câu trả lời.' : 'Không nghe được (' + e.error + '). Hãy thử lại hoặc gõ câu trả lời.');
    try { r.start(); } catch (e) { err && err('Không bật được micro.'); return null; } return r;
  }

  /* ---------- streak, XP, nhiệm vụ ---------- */
  function touchStreak() { const t = today(), y = today(new Date(Date.now() - DAY)), s = S.streak; if (s.last === t) return; s.cur = s.last === y ? s.cur + 1 : 1; s.last = t; s.best = Math.max(s.best, s.cur); }
  function ensureQuests() { const t = today(); if (S.quests.date !== t) S.quests = { date: t, prog: {}, done: {} }; }
  function award(kind, ref, o = {}) {
    load(); touchStreak(); const key = kind + ':' + ref + (o.once ? '' : ':' + today());
    let gain = 0; if (!S.given[key]) { gain = (o.xp != null ? o.xp : S.set.xp[kind]) || 0; S.given[key] = 1; const ks = Object.keys(S.given); if (ks.length > 600) ks.slice(0, 200).forEach(k => delete S.given[k]); }
    const before = levelOf(S.xp); S.xp += gain; if (gain) { S.xpLog.push({ t: Date.now(), kind, xp: gain }); if (S.xpLog.length > 400) S.xpLog.shift(); }
    S.act.push({ t: Date.now(), type: o.type || kind, xp: gain, ok: o.ok, n: o.n, sk: o.sk }); if (S.act.length > 3000) S.act.splice(0, 500);
    const after = levelOf(S.xp); checkAch(); save(); if (EV.paintBar) EV.paintBar();
    if (gain) toast('+' + gain + ' XP', 'xp'); if (after > before) toast('🎉 Lên cấp ' + after + '!', 'xp');
    return gain;
  }
  function progress(type, n = 1, ref) {
    load(); ensureQuests(); S.stats[type] = (S.stats[type] || 0) + n; S.quests.prog[type] = (S.quests.prog[type] || 0) + n;
    D.QUESTS.forEach(q => { if (q.type === type && !S.quests.done[q.id] && S.quests.prog[type] >= q.need) { S.quests.done[q.id] = 1; const g = S.set.xp.daily; S.xp += g; S.xpLog.push({ t: Date.now(), kind: 'quest', xp: g }); toast('✅ Nhiệm vụ xong: ' + q.t + ' · +' + g + ' XP', 'xp'); } });
    const it = S.plan.items.find(i => !i.done && i.type === type); if (it && (!ref || !it.ref || it.ref === ref || it.type === type)) it.done = true;
    checkAch(); save(); if (EV.paintBar) EV.paintBar();
  }
  function checkAch() { D.ACH.forEach(a => { if (!S.ach[a.id] && a.test(S)) { S.ach[a.id] = Date.now(); toast('🏅 Thành tích mới: ' + a.n, 'xp'); } }); }
  function track(view, sec) { const t = today(); S.time[t] = S.time[t] || {}; S.time[t][view] = (S.time[t][view] || 0) + sec; }

  /* ---------- SRS (SM-2 rút gọn) ---------- */
  const srsOf = id => S.srs[id];
  function review(id, q) {
    const prior = !!S.srs[id]; const c = S.srs[id] || { ease: 2.5, int: 0, rep: 0, lapses: 0, due: 0 }; const now = Date.now();
    if (q < 3) { c.rep = 0; c.int = 0; c.lapses++; c.due = now + 10 * 60000; }
    else { c.int = c.rep === 0 ? 1 : c.rep === 1 ? (q === 3 ? 2 : 3) : Math.round(c.int * c.ease * (q === 3 ? .85 : q === 5 ? 1.2 : 1)); c.rep++; c.due = now + c.int * DAY; }
    c.ease = Math.max(1.3, c.ease + .1 - (5 - q) * (.08 + (5 - q) * .02)); c.last = now; c.q = q; S.srs[id] = c;
    S.reviews.push({ id, q, t: now, prior }); if (S.reviews.length > 4000) S.reviews.splice(0, 800);
    S.act.push({ t: now, type: 'vocab', ok: q >= 3, sk: 'vocab', rev: true, prior }); save();
  }
  function srsCounts() { const now = Date.now(); const ids = Object.keys(S.srs); const o = { new: D.VOCAB.length - ids.length, due: 0, learning: 0, mastered: 0, forgotten: 0 }; ids.forEach(k => { const c = S.srs[k]; if (c.due <= now) o.due++; if (c.int >= 21) o.mastered++; else if (c.lapses > 0 && c.rep < 2) o.forgotten++; else o.learning++; }); return o; }

  /* ---------- bộ làm bài dùng chung (mcq | fill | order) ---------- */
  function runQuiz(host, qs, o = {}) {
    host.innerHTML = ''; let i = 0, right = 0; const wrongs = [];
    const box = h('div', 'ev-quiz'); host.append(box);
    function done() {
      box.innerHTML = ''; const pct = Math.round(right / qs.length * 100); box.append(html('div', 'ev-result', '<div class="ev-ring" style="--p:' + pct + '"><b>' + pct + '%</b></div><h3>' + (pct >= 80 ? 'Rất tốt!' : pct >= 60 ? 'Khá ổn!' : 'Cần luyện thêm') + '</h3><p>Đúng ' + right + '/' + qs.length + ' câu.</p>'));
      if (wrongs.length) { const w = h('div', 'ev-wrong'); w.append(h('h4', '', 'Xem lại các câu chưa đúng')); wrongs.forEach(x => w.append(html('div', 'ev-wi', '<b>' + x.q + '</b><span>' + x.note + '</span>'))); box.append(w); }
      const row = h('div', 'ev-row'); const again = h('button', 'ev-btn', 'Làm lại'); again.onclick = () => runQuiz(host, qs, o); row.append(again); box.append(row);
      if (o.onDone) o.onDone(right, qs.length, box, row);
    }
    function show() {
      box.innerHTML = ''; const q = qs[i]; let locked = false;
      const bar = h('div', 'ev-qbar'); bar.append(html('i', '', '<u style="width:' + (i / qs.length * 100) + '%"></u>'), h('span', '', (i + 1) + '/' + qs.length)); box.append(bar);
      const head = h('div', 'ev-qhead'); head.append(h('h3', '', q.q)); if (q.say) { const p = h('button', 'ev-play', '🔊'); p.type = 'button'; p.title = 'Nghe'; p.onclick = () => speak(q.say); head.append(p); setTimeout(() => speak(q.say), 250); } box.append(head);
      if (q.p) box.append(h('blockquote', 'ev-passage', q.p));
      const fb = h('div', 'ev-fb'); fb.hidden = true; const next = h('button', 'ev-btn primary', i === qs.length - 1 ? 'Xem kết quả' : 'Câu tiếp'); next.hidden = true; next.onclick = () => { i++; i < qs.length ? show() : done(); };
      const finish = (ok, why) => { locked = true; if (ok) right++; else wrongs.push({ q: q.q, note: why }); fb.hidden = false; fb.className = 'ev-fb ' + (ok ? 'good' : 'bad'); fb.innerHTML = ''; fb.append(h('b', '', ok ? '✓ Chính xác' : '✗ Chưa đúng'), h('p', '', why)); next.hidden = false; next.focus(); if (o.onAnswer) o.onAnswer(q, ok); };
      if (q.t === 'fill' || q.t === 'dict') {
        const f = h('form', 'ev-fill'); const inp = h('input'); inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false; inp.placeholder = 'Gõ đáp án…'; inp.setAttribute('aria-label', 'Đáp án'); const ok = h('button', 'ev-btn primary', 'Kiểm tra'); ok.type = 'submit'; f.append(inp, ok); box.append(f); setTimeout(() => inp.focus(), 50);
        f.onsubmit = e => { e.preventDefault(); if (locked || !inp.value.trim()) return; const v = norm(inp.value), good = q.a.some(a => norm(a) === v); inp.disabled = ok.disabled = true; finish(good, good ? q.ok : 'Đáp án chưa khớp. Đáp án đúng: “' + q.a[0] + '”. ' + q.ok); };
      } else if (q.t === 'order') {
        const ans = h('div', 'ev-ans'); const pool = h('div', 'ev-pool'); const picked = [];
        const chips = shuffle(q.w).map(w => { const b = h('button', 'ev-wchip', w); b.type = 'button'; b.onclick = () => { if (locked) return; if (b.parentNode === pool) { ans.append(b); picked.push(w); } else { pool.append(b); picked.splice(picked.indexOf(w), 1); } }; return b; });
        pool.append(...chips); const chk = h('button', 'ev-btn primary', 'Kiểm tra'); chk.onclick = () => { if (locked) return; const v = [...ans.children].map(c => c.textContent).join(' '); const good = norm(v) === norm(q.a); finish(good, good ? q.ok : 'Câu đúng là: “' + q.a + '”. ' + q.ok); }; box.append(ans, pool, chk);
      } else {
        const list = h('div', 'ev-opts'); q.o.forEach((t, k) => { const b = h('button', 'ev-opt', t); b.type = 'button'; b.onclick = () => { if (locked) return; [...list.children].forEach((c, n) => { c.disabled = true; if (n === q.a) c.classList.add('right'); }); const good = k === q.a; if (!good) b.classList.add('wrong'); finish(good, good ? q.ok : ((q.why && q.why[k]) || 'Đáp án này chưa phù hợp.') + ' Đáp án đúng: “' + q.o[q.a] + '”. ' + q.ok); }; list.append(b); }); box.append(list);
      }
      box.append(fb, next);
    }
    show();
  }

  /* ---------- khung giao diện ---------- */
  const EV = { S: () => { load(); return S; }, save, h, html, $, toast, speak, listen, award, progress, review, srsCounts, srsOf, runQuiz, shuffle, rand, norm, levelOf, xpAt, today, track, canSpeak, SR, views: {}, reg(id, def) { this.views[id] = def; }, go: null, paintBar: null, root: null, DAY, D };
  window.EV = EV;
  const NAV = [['home', '🏠', 'Tổng quan'], ['world', '🌍', 'Thế giới 3D'], ['life', '🏙️', 'Thực Anh'], ['lessons', '🎓', 'Khóa học'], ['vocab', '🔤', 'Từ vựng'], ['grammar', '🧩', 'Ngữ pháp'], ['listen', '🎧', 'Nghe'], ['speak', '🗣️', 'Nói'], ['pron', '🔬', 'Phát âm'], ['read', '📖', 'Đọc'], ['write', '✍️', 'Viết'], ['tutor', '🤖', 'Gia sư AI'], ['plan', '🗓️', 'Lộ trình'], ['quests', '🏆', 'Nhiệm vụ'], ['stats', '📊', 'Thống kê'], ['settings', '⚙️', 'Cài đặt']];
  EV.NAV = NAV; let cur = 'home', tickT = 0;
  function open(view) {
    load(); ensureQuests(); ensurePlan();
    if (EV.root) { go(view || cur); return; }
    const root = h('div', 'ev-app'); root.id = 'ev-app'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Không gian tiếng Anh'); EV.root = root; document.body.append(root); document.documentElement.classList.add('ev-open');
    root.classList.toggle('ev-light', S.set.theme === 'light');
    const side = h('nav', 'ev-side'); side.setAttribute('aria-label', 'Các mục tiếng Anh');
    side.append(html('div', 'ev-brand', '<b>ENGLISHVERSE</b><small>Learn Beyond Limits</small>'));
    NAV.forEach(([id, ic, lb]) => { const b = h('button', 'ev-nav'); b.type = 'button'; b.dataset.v = id; b.innerHTML = '<span>' + ic + '</span><em>' + lb + '</em>'; b.onclick = () => go(id); side.append(b); });
    const top = h('header', 'ev-top'); const chips = h('div', 'ev-chips'); EV.chips = chips;
    const syncTheme = () => { const light = document.documentElement.dataset.theme !== 'dark'; S.set.theme = light ? 'light' : 'dark'; const was = root.classList.contains('ev-light'); root.classList.toggle('ev-light', light); if (was !== light && EV.cur === 'hub' && EV.go) EV.go('hub'); }; syncTheme(); EV._themeObs = new MutationObserver(syncTheme); EV._themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const x = h('button', 'ev-ibtn ev-x'); x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.setAttribute('aria-label', 'Đóng'); x.onclick = close;
    const hb = h('button', 'ev-hubbtn', '⬡ Trung tâm'); hb.type = 'button'; hb.onclick = () => go('hub'); hb.setAttribute('aria-label', 'Về trung tâm'); const cb = h('button', 'ev-citybtn', '🏙️ City'); cb.type = 'button'; cb.title = 'English City — thành phố 3D toàn tiếng Anh'; cb.setAttribute('aria-label', 'Vào English City'); cb.onclick = () => go('city'); const tb = window.StudyTTheme ? window.StudyTTheme.button('ev-themebtn') : h('span'); top.append(hb, html('div', 'ev-title', 'Không gian tiếng Anh'), cb, chips, ...(window.EVPerf ? [EVPerf.button()] : []), tb, x);
    const main = h('main', 'ev-main'); main.tabIndex = -1; EV.main = main;
    root.append(side, top, main);
    EV.paintBar = () => { const lv = levelOf(S.xp), a = xpAt(lv), b = xpAt(lv + 1); chips.innerHTML = '<span class="ev-chip" title="Chuỗi ngày học">🔥 ' + S.streak.cur + '</span><span class="ev-chip" title="Cấp độ">' + S.avatar + ' Cấp ' + lv + '</span><span class="ev-chip xp" title="' + (S.xp - a) + '/' + (b - a) + ' XP đến cấp tiếp theo">⭐ ' + S.xp + ' XP<i><u style="width:' + Math.round((S.xp - a) / (b - a) * 100) + '%"></u></i></span>'; };
    EV.paintBar();
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) close(); });
    tickT = setInterval(() => { if (!document.hidden && EV.root) { track(cur, 15); save(); } }, 15000);
    go(S.onboarded ? (view || 'hub') : 'onboard');
  }
  function close() { if (!EV.root) return; if (EV._themeObs) { EV._themeObs.disconnect(); EV._themeObs = null; } if (canSpeak) speechSynthesis.cancel(); clearInterval(tickT); if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; } flush(); EV.root.remove(); EV.root = null; document.documentElement.classList.remove('ev-open'); }
  function go(view) {
    if (!EV.views[view]) view = 'home'; if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; } cur = view; EV.cur = view; if (canSpeak) speechSynthesis.cancel();
    EV.root.querySelectorAll('.ev-nav').forEach(b => { b.classList.toggle('on', b.dataset.v === view); if (b.dataset.v === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    EV.main.innerHTML = ''; EV.main.scrollTop = 0; try { EV.views[view].render(EV.main); } catch (e) { console.error('[Englishverse]', view, e); EV.main.append(html('div', 'ev-card', '<h3>Có lỗi khi mở mục này</h3><p>' + String(e.message).replace(/</g, '&lt;') + '</p>')); }
    EV.main.focus({ preventScroll: true });
  }
  EV.open = open; EV.close = close; EV.go = go;
  const card = (title, sub) => { const c = h('section', 'ev-card'); if (title) c.append(h('h2', '', title)); if (sub) c.append(h('p', 'ev-sub', sub)); return c; };
  const pageHead = (t, s) => html('div', 'ev-phead', '<h1>' + t + '</h1>' + (s ? '<p>' + s + '</p>' : ''));
  const bar = (v, max) => html('div', 'ev-meter', '<u style="width:' + Math.min(100, Math.round(v / (max || 1) * 100)) + '%"></u>');
  const btn = (t, fn, cls) => { const b = h('button', 'ev-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.onclick = fn; return b; };
  EV.card = card; EV.pageHead = pageHead; EV.bar = bar; EV.btn = btn;
  const playBtn = (text, o) => { const b = h('button', 'ev-play', '🔊'); b.type = 'button'; b.title = 'Nghe'; b.setAttribute('aria-label', 'Nghe: ' + text); b.onclick = () => speak(text, o); return b; };
  EV.playBtn = playBtn;

  /* ---------- lộ trình cá nhân ---------- */
  function lessonList(maxLv) { return D.LESSONS.filter(l => l.lv <= maxLv && !S.lessons[l.id]); }
  function weakest() { const sk = S.placement ? S.placement.skills : {}; const acc = {}; S.act.forEach(a => { if (a.sk && a.ok != null) { acc[a.sk] = acc[a.sk] || [0, 0]; acc[a.sk][1]++; if (a.ok) acc[a.sk][0]++; } }); const all = {}; ['vocab', 'grammar', 'listen', 'read'].forEach(k => { const a = acc[k]; all[k] = a && a[1] >= 5 ? a[0] / a[1] : (sk[k] != null ? sk[k] : 0.5); }); return Object.keys(all).sort((a, b) => all[a] - all[b])[0]; }
  function genPlan() {
    const items = []; let left = S.minutes; const c = srsCounts(); const lv = S.level; const add = (type, ref, title, min, why) => { if (min <= left || !items.length) { items.push({ id: type + ':' + ref, type, ref, title, min, why, done: false }); left -= min; } };
    (S.plan.later || []).forEach(it => { items.push(Object.assign({}, it, { done: false })); left -= it.min; }); S.plan.later = [];
    if (c.due > 0) add('vocab', 'review', 'Ôn ' + Math.min(c.due, 15) + ' thẻ từ vựng đến hạn', 5, 'Có ' + c.due + ' thẻ đến hạn — ôn đúng lúc giúp nhớ lâu hơn.');
    const nx = lessonList(lv)[0]; if (nx) add(nx.grammar ? 'grammar' : 'lesson', nx.id, 'Bài: ' + nx.title, nx.min || 10, 'Bài tiếp theo chưa học trong lộ trình ' + D.LEVEL_NAMES[nx.lv] + '.');
    const w = weakest(); const wm = { vocab: ['vocab', 'new', 'Học 5 từ vựng mới', 6], grammar: ['grammar', 'practice', 'Luyện một bài ngữ pháp', 10], listen: ['listen', 'any', 'Nghe một đoạn hội thoại ngắn', 6], read: ['read', 'any', 'Đọc một bài ngắn', 8] }[w];
    add(wm[0], wm[1], wm[2], wm[3], 'Kỹ năng ' + { vocab: 'từ vựng', grammar: 'ngữ pháp', listen: 'nghe', read: 'đọc' }[w] + ' của bạn đang yếu nhất, nên luyện thêm.');
    if (S.minutes >= 20) { const sc = D.SCENARIOS.find(s => s.lv <= lv + 1 && !S.speaking.some(x => x.id === s.id)) || rand(D.SCENARIOS); add('speak', sc.id, 'Nói: ' + sc.title, 10, 'Luyện giao tiếp thực tế giúp tự tin hơn.'); }
    if (items.length < 2) add('vocab', 'new', 'Học 5 từ vựng mới', 6, 'Mỗi ngày vài từ mới là đủ để tiến bộ đều.');
    S.plan.items = items; S.plan.day = today(); save();
  }
  function ensurePlan() { if (S.onboarded && !S.plan.paused && S.plan.day !== today()) genPlan(); }
  EV.genPlan = () => { load(); genPlan(); };

  /* ---------- màn hình: onboarding ---------- */
  EV.reg('onboard', { render(host) {
    let step = 0; const goalsAll = ['Học tiếng Anh từ con số 0', 'Cải thiện giao tiếp', 'Học để đi học đại học', 'Cải thiện kỹ năng nghe', 'Cải thiện phát âm', 'Chuẩn bị IELTS', 'Chuẩn bị TOEIC', 'Tiếng Anh công việc'];
    const wrap = h('div', 'ev-onb'); host.append(wrap);
    const steps = [
      () => { const c = card('Chào mừng đến Englishverse', 'Không cần biết gì về tiếng Anh. Mình sẽ giải thích bằng tiếng Việt, từng bước nhỏ.'); c.append(html('ul', 'ev-list', '<li>Học bài ngắn: giải thích tiếng Việt, ví dụ, nghe đọc, bài tập, tóm tắt.</li><li>Từ vựng ôn theo lịch lặp lại ngắt quãng (SM-2) để nhớ lâu.</li><li>Nói, nghe, đọc, viết, phát âm — kèm thế giới 3D để khám phá.</li><li>Kiểm tra trình độ nội bộ để gợi ý điểm bắt đầu (không phải chứng chỉ CEFR).</li>'), btn('Bắt đầu', () => { step++; render(); }, 'primary')); return c; },
      () => { const c = card('Mục tiêu của bạn', 'Chọn một hoặc nhiều. Bạn có thể đổi sau.'); const g = h('div', 'ev-grid'); goalsAll.forEach(t => { const b = h('button', 'ev-opt' + (S.goals.includes(t) ? ' sel' : ''), t); b.type = 'button'; b.onclick = () => { const i = S.goals.indexOf(t); i < 0 ? S.goals.push(t) : S.goals.splice(i, 1); b.classList.toggle('sel'); }; g.append(b); }); c.append(g, btn('Tiếp tục', () => { if (!S.goals.length) { toast('Hãy chọn ít nhất một mục tiêu.', 'warn'); return; } step++; render(); }, 'primary')); return c; },
      () => { const c = card('Thời gian học mỗi ngày', 'Chọn mức bạn duy trì được. Đều đặn quan trọng hơn dài.'); const g = h('div', 'ev-grid'); [10, 15, 20, 30, 45, 60].forEach(m => { const b = h('button', 'ev-opt' + (S.minutes === m ? ' sel' : ''), m + ' phút'); b.type = 'button'; b.onclick = () => { S.minutes = m; [...g.children].forEach(x => x.classList.remove('sel')); b.classList.add('sel'); }; g.append(b); }); c.append(g, btn('Tiếp tục', () => { step++; render(); }, 'primary')); return c; },
      () => { const c = card('Kiểm tra trình độ', 'Gồm 16 câu từ vựng, ngữ pháp, đọc, nghe. Kết quả chỉ để gợi ý điểm bắt đầu, không phải chứng chỉ chính thức.'); const zero = btn('Mình mới bắt đầu từ con số 0', () => { S.level = 0; S.placement = { level: 0, skills: {}, zero: true, at: Date.now() }; finishOnb(); }); c.append(btn('Làm bài kiểm tra', () => { step++; render(); }, 'primary'), zero); return c; },
      () => { const c = card('Bài kiểm tra trình độ'); const box = h('div'); c.append(box); const qs = D.PLACEMENT.map(p => ({ t: 'mcq', q: p.q, o: p.o, a: p.a, ok: '', why: {}, say: p.say, p: p.p, lv: p.lv, sk: p.sk })); const res = []; runQuiz(box, qs, { onAnswer: (q, ok) => res.push({ lv: q.lv, sk: q.sk, ok }), onDone: () => { const by = {}, sk = {}; res.forEach(r => { by[r.lv] = by[r.lv] || [0, 0]; by[r.lv][1]++; if (r.ok) by[r.lv][0]++; sk[r.sk] = sk[r.sk] || [0, 0]; sk[r.sk][1]++; if (r.ok) sk[r.sk][0]++; }); let lvl = 0; if (by[0] && by[0][0] / by[0][1] >= .75) { lvl = 1; for (let k = 1; k <= 2; k++) { if (by[k] && by[k][0] / by[k][1] >= .6) lvl = k + 1; else break; } } const skills = {}; Object.keys(sk).forEach(k => { skills[k] = sk[k][0] / sk[k][1]; }); S.level = Math.min(lvl, 2); S.placement = { level: lvl, skills, at: Date.now() }; setTimeout(finishOnb, 600); } }); return c; }
    ];
    function render() { wrap.innerHTML = ''; const dots = h('div', 'ev-dots'); steps.forEach((_, i) => dots.append(h('i', i <= step ? 'on' : ''))); wrap.append(dots, steps[step]()); }
    function finishOnb() { S.onboarded = true; genPlan(); save(); wrap.innerHTML = ''; const p = S.placement, c = card('Kế hoạch học của bạn'); const nm = D.LEVEL_NAMES[Math.min(p.level, 3)]; c.append(html('p', '', 'Gợi ý điểm bắt đầu (nội bộ): <b>' + (p.zero ? 'Pre-A1 – bắt đầu từ con số 0' : nm) + '</b>.')); const sk = { vocab: 'Từ vựng', grammar: 'Ngữ pháp', read: 'Đọc', listen: 'Nghe' }; const ks = Object.keys(p.skills || {}); if (ks.length) { const sorted = ks.sort((a, b) => p.skills[b] - p.skills[a]); c.append(html('p', '', '💪 Điểm mạnh: <b>' + sk[sorted[0]] + '</b> · 🎯 Cần luyện: <b>' + sk[sorted[sorted.length - 1]] + '</b>')); } c.append(html('p', '', 'Mỗi ngày: <b>' + S.minutes + ' phút</b>. Mục tiêu tuần: <b>' + Math.max(3, Math.round(S.minutes / 4)) + ' bài học</b> và ôn từ vựng hằng ngày.'), btn('Vào bài đầu tiên', () => go('lessons'), 'primary'), btn('Xem lộ trình hôm nay', () => go('plan'))); wrap.append(c); EV.paintBar(); }
    render();
  } });

  /* ---------- tổng quan ---------- */
  EV.reg('home', { render(host) {
    host.append(pageHead('Xin chào! Hôm nay học gì nhé?', 'Mỗi ngày một chút — đều đặn là cách nhanh nhất.'));
    const lv = levelOf(S.xp), g = h('div', 'ev-cols');
    const a = card('Hôm nay'); S.plan.items.slice(0, 5).forEach(it => { const r = h('div', 'ev-task' + (it.done ? ' done' : '')); r.append(html('span', '', (it.done ? '✅ ' : '⬜ ') + it.title), html('small', '', it.why)); r.onclick = () => openTask(it); a.append(r); }); if (!S.plan.items.length) a.append(h('p', 'ev-sub', 'Chưa có việc hôm nay. Mở “Lộ trình” để tạo kế hoạch.')); a.append(btn('Mở lộ trình', () => go('plan')));
    const b = card('Tiến độ'); const c = srsCounts(); b.append(html('p', '', 'Cấp <b>' + lv + '</b> · ' + S.xp + ' XP · chuỗi <b>' + S.streak.cur + '</b> ngày'), html('p', '', 'Từ vựng: ' + c.due + ' đến hạn · ' + c.new + ' mới · ' + c.mastered + ' thuộc kỹ'), html('p', '', 'Bài đã học: <b>' + Object.keys(S.lessons).length + '/' + D.LESSONS.length + '</b>'), bar(Object.keys(S.lessons).length, D.LESSONS.length));
    const q = card('Nhiệm vụ hôm nay'); ensureQuests(); D.QUESTS.forEach(x => { const p = Math.min(x.need, S.quests.prog[x.type] || 0); q.append(html('div', 'ev-q', '<span>' + (S.quests.done[x.id] ? '✅' : '⬜') + ' ' + x.t + '</span><small>' + p + '/' + x.need + '</small>')); });
    g.append(a, b, q); host.append(g);
    const k = h('div', 'ev-tiles'); [['life', '🏙️', 'Thực Anh'], ['world', '🌍', 'Thế giới 3D'], ['lessons', '🎓', 'Khóa học'], ['vocab', '🔤', 'Từ vựng'], ['speak', '🗣️', 'Nói'], ['tutor', '🤖', 'Gia sư AI'], ['stats', '📊', 'Thống kê']].forEach(([id, ic, t]) => { const x = h('button', 'ev-tile'); x.type = 'button'; x.innerHTML = '<span>' + ic + '</span><b>' + t + '</b>'; x.onclick = () => go(id); k.append(x); }); host.append(k);
  } });
  function openTask(it) { if (it.type === 'lesson' || it.type === 'grammar' && it.ref !== 'practice') { EV.pendingLesson = it.ref; go(it.type === 'grammar' ? 'grammar' : 'lessons'); return; } go({ vocab: 'vocab', grammar: 'grammar', listen: 'listen', read: 'read', speak: 'speak' }[it.type] || 'home'); }

  /* ---------- lộ trình ---------- */
  EV.reg('plan', { render(host) {
    host.append(pageHead('Lộ trình học của bạn', 'Kế hoạch dựa trên trình độ, mục tiêu, thời gian rảnh và kết quả luyện tập. Không hứa hẹn mốc “thành thạo” cụ thể — tiến bộ phụ thuộc vào sự đều đặn.'));
    const c = card('Việc hôm nay · ' + S.minutes + ' phút/ngày'); const info = h('p', 'ev-sub', S.plan.paused ? '⏸ Kế hoạch đang tạm dừng.' : 'Mỗi việc kèm lý do được gợi ý.'); c.append(info);
    S.plan.items.forEach(it => { const r = h('div', 'ev-task' + (it.done ? ' done' : '')); const t = html('div', 'ev-tt', '<b>' + (it.done ? '✅ ' : '⬜ ') + it.title + '</b><small>~' + it.min + ' phút · ' + it.why + '</small>'); const ac = h('div', 'ev-row'); ac.append(btn('Bắt đầu', () => openTask(it), 'primary'), btn(it.done ? 'Bỏ đánh dấu' : 'Đã xong', () => { it.done = !it.done; save(); go('plan'); }), btn('Dời sang mai', () => { S.plan.later.push({ id: it.id, type: it.type, ref: it.ref, title: it.title, min: it.min, why: it.why + ' (dời từ hôm qua)' }); S.plan.items = S.plan.items.filter(x => x !== it); save(); go('plan'); })); r.append(t, ac); c.append(r); });
    const row = h('div', 'ev-row'); row.append(btn('Tạo lại gợi ý', () => { S.plan.paused = false; genPlan(); go('plan'); }), btn(S.plan.paused ? 'Tiếp tục kế hoạch' : 'Tạm dừng kế hoạch', () => { S.plan.paused = !S.plan.paused; if (!S.plan.paused) genPlan(); save(); go('plan'); }), btn('Đổi thời gian/ mục tiêu', () => { S.onboarded = false; save(); go('onboard'); })); c.append(row); host.append(c);
    const w = card('Tuần này'); const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * DAY), k = today(d); const n = S.act.filter(a => today(new Date(a.t)) === k).length; const mins = Math.round(Object.values(S.time[k] || {}).reduce((a, b) => a + b, 0) / 60); days.push([d.toLocaleDateString('vi-VN', { weekday: 'short' }), n, mins, i === 0]); }
    const cal = h('div', 'ev-cal'); days.forEach(d => cal.append(html('div', 'ev-day' + (d[3] ? ' now' : '') + (d[1] ? ' has' : ''), '<b>' + d[0] + '</b><span>' + d[1] + ' hoạt động</span><small>' + d[2] + ' phút</small>'))); w.append(cal, html('p', 'ev-sub', 'Mục tiêu tuần: ' + Math.max(3, Math.round(S.minutes / 4)) + ' bài học · ôn từ vựng mỗi ngày · 2 buổi nói hoặc nghe.')); host.append(w);
  } });

  /* ---------- bài học ---------- */
  let openId = null; function openLesson(id) { openId = id; }
  EV.reg('lessons', { render(host) { renderLessons(host, false); } });
  EV.reg('grammar', { render(host) { renderLessons(host, true); } });
  function renderLessons(host, grammarOnly) {
    if (EV.pendingLesson) { openId = EV.pendingLesson; EV.pendingLesson = null; }
    const id = openId; openId = null; if (id) { const l = D.LESSONS.find(x => x.id === id); if (l) return lessonPage(host, l, grammarOnly); }
    host.append(pageHead(grammarOnly ? 'Ngữ pháp' : 'Khóa học', grammarOnly ? 'Mỗi bài: khái niệm, giải thích tiếng Việt, công thức, ví dụ, lỗi hay gặp, bài tập có giải thích.' : 'Từ con số 0 (Pre-A1) đến A1. Các cấp A2–C2 chưa có nội dung trong bản này.'));
    const lvls = grammarOnly ? [1] : [0, 1];
    lvls.forEach(lv => { const c = card(D.LEVEL_NAMES[lv] + (lv === 0 ? ' — Tiếng Anh từ con số 0' : ' — Tiếng Anh cơ bản')); const list = D.LESSONS.filter(l => l.lv === lv && (!grammarOnly || l.grammar)); const done = list.filter(l => S.lessons[l.id]).length; c.append(html('p', 'ev-sub', done + '/' + list.length + ' bài hoàn thành'), bar(done, list.length)); const g = h('div', 'ev-lgrid'); list.forEach((l, i) => { const d = S.lessons[l.id]; const b = h('button', 'ev-lcard' + (d ? ' done' : '')); b.type = 'button'; b.innerHTML = '<small>' + (i + 1) + '. ' + l.mod + '</small><b>' + l.title + '</b><span>' + (d ? '✅ ' + d.score + '%' : '~' + l.min + ' phút') + '</span>'; b.onclick = () => { openId = l.id; go(grammarOnly ? 'grammar' : 'lessons'); }; g.append(b); }); c.append(g); host.append(c); });
    if (!grammarOnly) host.append(html('div', 'ev-card ev-soon', '<h3>A2 → C2</h3><p>Chưa có nội dung. Giáo viên/quản trị sẽ thêm qua trình quản lý nội dung ở phiên bản có máy chủ.</p>'));
  }
  function lessonPage(host, l, g) {
    const back = btn('← Danh sách bài', () => go(g ? 'grammar' : 'lessons')); host.append(back);
    host.append(pageHead(l.title, l.mod + ' · ' + D.LEVEL_NAMES[l.lv]));
    const c = card('1. Giải thích bằng tiếng Việt'); if (l.concept) c.append(html('p', 'ev-concept', '<b>Khái niệm:</b> ' + l.concept)); c.append(html('div', 'ev-prose', l.vi)); if (l.formula) c.append(html('div', 'ev-formula', '<small>Công thức</small><b>' + l.formula + '</b>')); { const dg = EV.diagram && EV.diagram(l); if (dg) c.append(dg); } host.append(c);
    if (l.alphabet) { const a = card('Bảng chữ cái — bấm để nghe tên chữ'); const grid = h('div', 'ev-alpha'); 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(ch => { const b = h('button', 'ev-letter' + ('AEIOU'.includes(ch) ? ' vowel' : ''), ch + ch.toLowerCase()); b.type = 'button'; b.onclick = () => speak(ch === 'A' ? 'ay' : ch); grid.append(b); }); a.append(grid, html('p', 'ev-sub', 'Chữ in đậm màu khác là nguyên âm (A, E, I, O, U).')); host.append(a); }
    const exs = [].concat(l.pos || [], l.ex || []); const exc = card('2. Ví dụ'); const showEx = (title, arr) => { if (!arr || !arr.length) return; if (title) exc.append(h('h4', '', title)); arr.forEach(([en, vi]) => { const row = html('div', 'ev-ex', '<div><b>' + en + '</b><small>' + vi + '</small></div>'); row.append(playBtn(en)); exc.append(row); }); };
    if (l.grammar) { showEx('Câu khẳng định', l.pos); showEx('Câu phủ định', l.neg); showEx('Câu hỏi', l.q); showEx('Thêm ví dụ', l.ex); } else showEx('', exs); host.append(exc);
    if (l.mistakes && l.mistakes.length) { const m = card('3. Lỗi thường gặp'); l.mistakes.forEach(([w, r, why]) => m.append(html('div', 'ev-mis', '<s>' + w + '</s> → <b>' + r + '</b><small>' + why + '</small>'))); host.append(m); }
    if (l.vocab && l.vocab.length) { const v = card('Từ vựng của bài'); const row = h('div', 'ev-tags'); l.vocab.forEach(w => { const it = D.VOCAB.find(x => x.w === w); if (!it) return; const t = h('button', 'ev-tag'); t.type = 'button'; t.innerHTML = '<b>' + it.w + '</b> <small>' + it.ipa + '</small> · ' + it.vi; t.onclick = () => speak(it.w); row.append(t); }); v.append(row); host.append(v); }
    const q = card('4. Bài tập & kiểm tra nhanh'); const qb = h('div'); q.append(qb); host.append(q);
    runQuiz(qb, l.quiz, { onDone: (right, total, box, row) => { const pct = Math.round(right / total * 100); const first = !S.lessons[l.id]; if (pct >= 60) { const prev = S.lessons[l.id]; S.lessons[l.id] = { score: Math.max(pct, prev ? prev.score : 0), at: Date.now() }; if (first) { award('lesson', l.id, { once: true, type: 'lesson', sk: l.grammar ? 'grammar' : 'vocab', ok: true, n: pct }); if (l.grammar) progress('grammar', 1, l.id); else progress('grammar', 0); } award('quiz', l.id, { type: 'quiz', sk: l.grammar ? 'grammar' : 'vocab', ok: true }); row.append(h('span', 'ev-sub', first ? '🎉 Hoàn thành bài học!' : 'Đã cập nhật điểm bài học.')); const nx = D.LESSONS[D.LESSONS.indexOf(l) + 1]; if (nx) row.append(btn('Bài tiếp theo →', () => { openId = nx.id; go(g ? 'grammar' : 'lessons'); }, 'primary')); } else { award('quiz', l.id, { type: 'quiz', sk: l.grammar ? 'grammar' : 'vocab', ok: false }); row.append(h('span', 'ev-sub', 'Cần đạt từ 60% để hoàn thành bài. Xem lại phần giải thích rồi thử lại.')); } S.act.push({ t: Date.now(), type: 'lesson-quiz', ok: pct >= 60, sk: l.grammar ? 'grammar' : 'vocab' }); save(); EV.paintBar(); } });
    { const sm = card('5. Tóm tắt'); const u = h('ul', 'ev-list'); l.sum.forEach(t => u.append(h('li', '', t))); sm.append(u); host.append(sm); }
  }

  /* ---------- từ vựng ---------- */
  EV.reg('vocab', { render(host) {
    host.append(pageHead('Thiên hà từ vựng', 'Mỗi từ có phiên âm, nghĩa, ví dụ, phát âm Anh/Mỹ. Ôn bằng lịch lặp lại ngắt quãng (SM-2 rút gọn).'));
    const c = srsCounts(); const top = card('Tình trạng của bạn'); const st = h('div', 'ev-stats'); [['Mới', c.new], ['Đến hạn', c.due], ['Đang học', c.learning], ['Thuộc kỹ', c.mastered], ['Hay quên', c.forgotten]].forEach(([t, n]) => st.append(html('div', 'ev-stat', '<b>' + n + '</b><small>' + t + '</small>'))); top.append(st); host.append(top);
    const modes = card('Chọn cách học'); const g = h('div', 'ev-tiles'); const mk = (ic, t, d, fn) => { const x = h('button', 'ev-tile wide'); x.type = 'button'; x.innerHTML = '<span>' + ic + '</span><b>' + t + '</b><small>' + d + '</small>'; x.onclick = fn; g.append(x); };
    const area = h('div', 'ev-area');
    mk('🃏', 'Thẻ ghi nhớ 3D', c.due + ' đến hạn · lật thẻ để xem nghĩa', () => flash(area, 'review')); mk('✨', 'Học 5 từ mới', 'Thẻ lật + chấm mức nhớ', () => flash(area, 'new'));
    mk('🔠', 'Trắc nghiệm', 'Chọn nghĩa đúng', () => vq(area, 'mc')); mk('✏️', 'Điền vào chỗ trống', 'Hoàn thành câu ví dụ', () => vq(area, 'fill')); mk('🧲', 'Nối từ', 'Nối từ với nghĩa', () => match(area)); mk('🎧', 'Nghe nhận biết', 'Nghe từ, chọn nghĩa', () => vq(area, 'listen')); mk('⌨️', 'Chính tả', 'Nghe và gõ lại từ', () => vq(area, 'spell')); mk('🧠', 'Nhớ lại từ', 'Nhìn nghĩa, gõ từ tiếng Anh', () => vq(area, 'recall')); mk('⚡', 'Thử thách hằng ngày', '10 câu hỗn hợp', () => vq(area, 'daily')); mk('📁', 'Bộ sưu tập của tôi', 'Từ đã lưu & nhóm riêng', () => collections(area));
    modes.append(g); host.append(modes, area);
  } });
  function pool(kind) { const now = Date.now(); const due = D.VOCAB.filter(v => S.srs[v.id] && S.srs[v.id].due <= now); const neu = D.VOCAB.filter(v => !S.srs[v.id] && v.lv <= Math.max(1, S.level + 1)); return kind === 'due' ? due : neu; }
  function flash(area, kind) {
    area.innerHTML = ''; let queue = kind === 'review' ? shuffle(pool('due')).slice(0, 15) : shuffle(pool('new')).slice(0, 5); if (!queue.length) { area.append(card(kind === 'review' ? 'Chưa có thẻ đến hạn 🎉' : 'Bạn đã học hết từ mới ở mức này', 'Hãy thử “Học 5 từ mới” hoặc quay lại sau.')); return; }
    const total = queue.length; let n = 0, good = 0; const c = card(kind === 'review' ? 'Ôn tập thẻ đến hạn' : 'Học 5 từ mới'); area.append(c); area.scrollIntoView({ behavior: 'smooth', block: 'start' });
    function next() {
      c.innerHTML = ''; c.append(h('h2', '', kind === 'review' ? 'Ôn tập thẻ đến hạn' : 'Học 5 từ mới')); if (!queue.length) { c.append(html('div', 'ev-result', '<h3>Xong ' + total + ' thẻ 🎉</h3><p>Nhớ tốt: ' + good + '/' + total + '</p>')); award('vocab', 'session' + Date.now(), { type: 'vocab', once: true, sk: 'vocab', n: total }); progress('vocab', total); return; }
      const v = queue[0]; c.append(html('p', 'ev-sub', 'Còn ' + queue.length + ' thẻ'));
      const fl = h('div', 'ev-flip'); const inner = h('div', 'ev-flip-in'); const f = h('div', 'ev-face front'); f.append(h('div', 'ev-pic', EV.pic ? EV.pic(v) : ''), h('b', 'ev-big', v.w), h('span', 'ev-ipa', v.ipa), h('small', '', v.pos + ' · ' + v.topic)); const pr = h('div', 'ev-row'); [['Mỹ', 'en-US'], ['Anh', 'en-GB']].forEach(([t, a]) => { const b = btn('🔊 ' + t, e => { e.stopPropagation(); speak(v.w, { accent: a }); }); pr.append(b); }); f.append(pr, h('small', 'ev-hint', 'Bấm vào thẻ để lật'));
      const b = h('div', 'ev-face back'); b.append(h('b', 'ev-big', v.vi), html('p', '', '“' + v.ex + '”<br><small>' + v.exVi + '</small>')); const ext = []; if (v.syn) ext.push('Đồng nghĩa: ' + v.syn.join(', ')); if (v.ant) ext.push('Trái nghĩa: ' + v.ant.join(', ')); if (v.col) ext.push('Cụm hay đi cùng: ' + v.col.join(', ')); if (v.fam) ext.push('Họ từ: ' + v.fam.join(', ')); if (ext.length) b.append(html('small', '', ext.join('<br>')));
      const sv = btn(inCollection(v.id) ? '★ Đã lưu' : '☆ Lưu từ', e => { e.stopPropagation(); toggleSaved(v.id); sv.textContent = inCollection(v.id) ? '★ Đã lưu' : '☆ Lưu từ'; }); b.append(sv, playBtn(v.ex));
      inner.append(f, b); fl.append(inner); fl.tabIndex = 0; const flip = () => { fl.classList.toggle('flipped'); rate.hidden = !fl.classList.contains('flipped'); }; fl.onclick = flip; fl.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
      const rate = h('div', 'ev-row ev-rate'); rate.hidden = true; [['Quên', 0, 'bad'], ['Khó', 3], ['Được', 4], ['Dễ', 5, 'good']].forEach(([t, q, cl]) => rate.append(btn(t, () => { review(v.id, q); queue.shift(); if (q < 3) queue.push(v); else { good++; } n++; next(); }, cl)));
      c.append(fl, rate); speak(v.w);
    }
    next();
  }
  function inCollection(id) { return S.collections['Từ đã lưu'].includes(id); }
  function toggleSaved(id) { const a = S.collections['Từ đã lưu']; const i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); save(); }
  function vq(area, kind) {
    area.innerHTML = ''; const now = Date.now(); let base = shuffle(D.VOCAB.filter(v => S.srs[v.id] && S.srs[v.id].due <= now)).concat(shuffle(D.VOCAB)); const seen = new Set(); base = base.filter(v => !seen.has(v.id) && seen.add(v.id)).slice(0, 10);
    const qs = base.map((v, i) => {
      const k = kind === 'daily' ? ['mc', 'fill', 'listen', 'spell', 'recall'][i % 5] : kind; const opts = shuffle([v].concat(shuffle(D.VOCAB.filter(x => x.id !== v.id)).slice(0, 3)));
      const base = { vid: v.id };
      if (k === 'mc') return Object.assign({ t: 'mcq', q: 'Từ “' + v.w + '” nghĩa là gì?', o: opts.map(x => x.vi), a: opts.indexOf(v), ok: v.w + ' = ' + v.vi + '.', why: {} }, base);
      if (k === 'listen') return Object.assign({ t: 'mcq', q: 'Nghe và chọn nghĩa đúng.', say: v.w, o: opts.map(x => x.vi), a: opts.indexOf(v), ok: '“' + v.w + '” = ' + v.vi + '.', why: {} }, base);
      if (k === 'spell') return Object.assign({ t: 'fill', q: 'Nghe và gõ lại từ (nghĩa: ' + v.vi + ').', say: v.w, a: [v.w], ok: 'Từ đúng là “' + v.w + '” ' + v.ipa + '.' }, base);
      if (k === 'recall') return Object.assign({ t: 'fill', q: 'Từ tiếng Anh của “' + v.vi + '” là gì?', a: [v.w], ok: v.w + ' ' + v.ipa + '.' }, base);
      const blank = v.ex.replace(new RegExp(v.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____'); return Object.assign({ t: 'fill', q: blank.includes('_____') ? 'Điền từ còn thiếu: ' + blank + ' (' + v.exVi + ')' : 'Gõ từ có nghĩa “' + v.vi + '”', a: [v.w], ok: v.ex }, base);
    });
    const c = card('Luyện từ vựng'); const box = h('div'); c.append(box); area.append(c); area.scrollIntoView({ behavior: 'smooth', block: 'start' });
    runQuiz(box, qs, { onAnswer: (q, ok) => { if (q.vid != null) review(q.vid, ok ? 4 : 0); }, onDone: (r, t) => { award('quiz', 'vq' + Date.now(), { type: 'vocab-quiz', once: true, sk: 'vocab' }); progress('vocab', t); EV.paintBar(); } });
  }
  function match(area) {
    area.innerHTML = ''; const set = shuffle(D.VOCAB).slice(0, 5); const c = card('Nối từ với nghĩa', 'Bấm một từ ở cột trái, rồi bấm nghĩa tương ứng ở cột phải.'); area.append(c); const g = h('div', 'ev-match'); const L = h('div'), R = h('div'); let sel = null, ok = 0, wrong = 0;
    set.forEach(v => { const b = h('button', 'ev-opt', v.w); b.type = 'button'; b.dataset.id = v.id; b.onclick = () => { if (b.classList.contains('right')) return; L.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; speak(v.w); }; L.append(b); });
    shuffle(set).forEach(v => { const b = h('button', 'ev-opt', v.vi); b.type = 'button'; b.dataset.id = v.id; b.onclick = () => { if (!sel || b.classList.contains('right')) return; if (sel.dataset.id === b.dataset.id) { sel.classList.add('right'); b.classList.add('right'); sel.classList.remove('sel'); sel = null; ok++; review(v.id, 4); if (ok === set.length) { c.append(html('p', 'ev-result', '🎉 Nối đúng cả ' + set.length + ' cặp' + (wrong ? ' (sai ' + wrong + ' lần)' : ' không sai lần nào') + '!')); award('quiz', 'match' + Date.now(), { type: 'vocab-quiz', once: true, sk: 'vocab' }); progress('vocab', set.length); } } else { wrong++; b.classList.add('wrong'); review(+sel.dataset.id, 0); setTimeout(() => b.classList.remove('wrong'), 500); } }; R.append(b); });
    g.append(L, R); c.append(g); area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function collections(area) {
    area.innerHTML = ''; const c = card('Bộ sưu tập của tôi'); area.append(c);
    const f = h('form', 'ev-fill'); const inp = h('input'); inp.placeholder = 'Tên bộ sưu tập mới…'; inp.maxLength = 40; const ok = h('button', 'ev-btn', 'Tạo'); ok.type = 'submit'; f.append(inp, ok); f.onsubmit = e => { e.preventDefault(); const n = inp.value.trim(); if (!n) return; if (S.collections[n]) { toast('Tên này đã có.', 'warn'); return; } S.collections[n] = []; save(); collections(area); }; c.append(f);
    Object.keys(S.collections).forEach(n => { const arr = S.collections[n]; const s = h('div', 'ev-coll'); s.append(h('h4', '', n + ' (' + arr.length + ')')); const tags = h('div', 'ev-tags'); arr.forEach(id => { const v = D.VOCAB[id]; const t = h('button', 'ev-tag'); t.type = 'button'; t.innerHTML = '<b>' + v.w + '</b> · ' + v.vi + ' ×'; t.title = 'Bấm để bỏ khỏi bộ'; t.onclick = () => { arr.splice(arr.indexOf(id), 1); save(); collections(area); }; tags.append(t); }); if (!arr.length) tags.append(h('small', '', n === 'Từ đã lưu' ? 'Lưu từ khi học thẻ ghi nhớ (nút ☆).' : 'Chưa có từ nào. Thêm từ bên dưới.')); s.append(tags);
      if (n !== 'Từ đã lưu') { const sel = h('select'); sel.append(new Option('+ Thêm từ…', '')); D.VOCAB.filter(v => !arr.includes(v.id)).forEach(v => sel.append(new Option(v.w + ' — ' + v.vi, v.id))); sel.onchange = () => { if (sel.value === '') return; arr.push(+sel.value); save(); collections(area); }; const del = btn('Xóa bộ này', () => { delete S.collections[n]; save(); collections(area); }); s.append(sel, del); }
      c.append(s); });
    area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- lối vào từ thanh bên ---------- */
  function choose() {
    if (document.getElementById('ev-choose')) return;
    const ov = h('div', 'ev-choose'); ov.id = 'ev-choose'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Chọn không gian'); const box = h('div', 'ev-cbox');
    const head = h('div', 'ev-chead'); head.append(h('h2', '', 'Chọn không gian'), (() => { const x = h('button', 'ev-ibtn ev-x'); x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.setAttribute('aria-label', 'Đóng'); x.onclick = () => ov.remove(); return x; })());
    const mk = (ic, t, d, fn, cl) => { const b = h('button', 'ev-ccard ' + cl); b.type = 'button'; b.innerHTML = '<span>' + ic + '</span><b>' + t + '</b><small>' + d + '</small>'; b.onclick = () => { ov.remove(); fn(); }; return b; };
    const row = h('div', 'ev-crow'); row.append(mk('📚', 'Không gian học tập', 'Sổ tay, thẻ nhớ, tập trung, học nhóm, lộ trình ôn thi…', () => { if (window.StudyTPro) window.StudyTPro.open('today'); }, 'study'), mk('🌍', 'Không gian tiếng Anh', 'Học tiếng Anh từ con số 0: thế giới 3D, từ vựng, nói, nghe, gia sư AI…', () => open(), 'english'));
    box.append(head, row); ov.append(box); ov.onclick = e => { if (e.target === ov) ov.remove(); }; ov.addEventListener('keydown', e => { if (e.key === 'Escape') ov.remove(); }); document.body.append(ov); box.querySelector('.ev-ccard').focus();
  }
  EV.open = open; window.StudySpaces = { choose, openEnglish: open };
  EV.openLesson = openLesson;
})();
