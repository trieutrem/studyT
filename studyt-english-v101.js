/* StudyT v101 — Không gian tiếng Anh: Nhại giọng, Chép chính tả theo tốc độ, Từ vựng chuyên ngành. Nạp sau cùng trong nhóm tiếng Anh. */
(() => {
  'use strict';
  const EV = window.EV; if (!EV || EV.views.echo) return;
  const { h, card, btn, pageHead, playBtn, speak, listen, norm, shuffle, save, toast, D, SR } = EV, S = EV.S, T = () => window.StudyTTools;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = l => l[Math.random() * l.length | 0], today = () => EV.today();

  /** Câu luyện: lấy từ bài nghe và bài đọc, mỗi câu 4 đến 18 từ */
  let bank = null;
  function sentences(lv) {
    if (!bank) {
      const seen = new Set(); bank = [];
      const add = (t, vi, l) => { const n = norm(t).split(' ').length, k = norm(t); if (n < 4 || n > 18 || seen.has(k)) return; seen.add(k); bank.push({ s: t.trim(), vi: vi || '', lv: l || 0 }); };
      (D.LISTEN || []).forEach(x => add(x.s, x.vi, x.lv));
      (D.READ || []).forEach(r => (r.text || []).forEach(p => (p.match(/[^.!?]+[.!?]+/g) || []).forEach(s => add(s, '', r.lv))));
    }
    const l = bank.filter(x => lv < 0 || x.lv === lv); return l.length ? l : bank;
  }
  /** So hai câu theo đúng thứ tự từ (dãy con chung dài nhất). Trả về từng từ của câu mẫu kèm từ nghe được ở chỗ đó */
  function align(want, got) {
    const a = norm(want).split(' ').filter(Boolean), b = norm(got).split(' ').filter(Boolean), m = a.length, n = b.length, t = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const out = []; let i = 0, j = 0, miss = [], extra = [];
    const flush = () => { miss.forEach((w, k) => out.push({ w, ok: false, got: extra[k] || '' })); if (extra.length > miss.length && out.length) out[out.length - 1].plus = extra.slice(miss.length).join(' '); miss = []; extra = []; };
    while (i < m || j < n) { if (i < m && j < n && a[i] === b[j]) { flush(); out.push({ w: a[i], ok: true }); i++; j++; } else if (j >= n || (i < m && t[i + 1][j] >= t[i][j + 1])) miss.push(a[i++]); else extra.push(b[j++]); }
    flush(); return { words: out, hit: out.filter(x => x.ok).length, all: m };
  }
  function diffView(r) {
    const d = h('div', 'ev-diff ev1-diff'); r.words.forEach(x => { const b = h('button', x.ok ? 'ok' : 'miss'); b.type = 'button'; b.append(h('span', '', x.w)); if (!x.ok) b.append(h('small', '', x.got || 'không nghe thấy')); b.title = 'Nghe từ này'; b.onclick = () => speak(x.w, { rate: .85 }); d.append(b); }); return d;
  }
  const levels = (cur, on) => { const r = h('div', 'ev-row'); [[-1, 'Tất cả']].concat(D.LEVEL_NAMES.map((n, i) => [i, n])).filter(([k]) => k < 0 || sentences(k).some(x => x.lv === k)).forEach(([k, n]) => { const b = btn(n, () => { [...r.children].forEach(c => c.classList.toggle('primary', c === b)); on(k); }); if (k === cur) b.classList.add('primary'); r.append(b); }); return r; };
  const slider = (label, min, max, step, val, show, on) => { const w = h('label', 'ev1-range'), t = h('span'), i = h('input'); i.type = 'range'; Object.assign(i, { min, max, step, value: val }); const p = () => { t.textContent = label + ': ' + show(+i.value); }; i.oninput = () => { p(); on(+i.value); }; p(); w.append(t, i); return w; };

  /* ================= 1. Nhại giọng ================= */
  EV.reg('echo', { render(host) {
    host.append(pageHead('Nhại giọng', 'Nghe một câu rồi nói lại ngay, giữ nhịp như người đọc. Máy tô đỏ những từ nó nghe ra khác câu mẫu.'));
    const s = S(), E = s.echo = s.echo || { miss: {}, n: 0 }; let lv = -1, rate = 1, cur = null, hide = false, rec = null, take = null;
    const set = card('Câu luyện'); set.append(levels(lv, k => { lv = k; next(); }), slider('Tốc độ đọc', .6, 1.2, .05, 1, v => v.toFixed(2).replace('.', ',') + ' lần', v => { rate = v; }));
    const box = card(), text = h('p', 'ev1-big'), vi = h('p', 'ev-sub'), row = h('div', 'ev-row'), out = h('div'), weak = h('div'); host.append(set, box, weak);
    const say = btn('Nghe câu mẫu', () => speak(cur.s, { rate })), mic = btn('Nói lại', talk, 'primary'), hb = btn('Ẩn chữ', () => { hide = !hide; hb.textContent = hide ? 'Hiện chữ' : 'Ẩn chữ'; paint(); }), nx = btn('Câu khác', () => next());
    row.append(say, mic, hb, nx); box.append(text, vi, row, out);
    if (!SR) { mic.disabled = true; out.append(h('p', 'ev-sub', 'Trình duyệt này không nhận dạng được giọng nói. Hãy mở bằng Chrome hoặc Edge.')); }
    const paint = () => { text.textContent = hide ? '• • •' : cur.s; vi.textContent = hide ? '' : cur.vi; };
    function next(x) { if (rec) { try { rec.abort(); } catch (_) {} rec = null; } cur = x || pick(sentences(lv).filter(y => y !== cur)); if (take) { URL.revokeObjectURL(take); take = null; } if (SR) out.replaceChildren(); paint(); }
    /** Máy tính thu thêm tiếng để nghe lại giọng mình. Điện thoại chỉ cho một nơi dùng micro nên bỏ phần này */
    async function tape() {
      if (matchMedia('(pointer:coarse)').matches || !navigator.mediaDevices || !window.MediaRecorder) return null;
      try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(st), c = []; r.ondataavailable = e => c.push(e.data); const done = new Promise(k => { r.onstop = () => { st.getTracks().forEach(t => t.stop()); k(new Blob(c, { type: r.mimeType })); }; }); r.start(); return () => { if (r.state !== 'inactive') r.stop(); return done; }; } catch (_) { return null; }
    }
    async function talk() {
      if (rec) { try { rec.stop(); } catch (_) {} return; }
      if (window.speechSynthesis) speechSynthesis.cancel(); mic.disabled = true; const me = cur, end = await tape(); mic.disabled = false; if (!box.isConnected || me !== cur) { if (end) end(); return; }
      mic.textContent = 'Đang nghe, bấm để dừng'; mic.classList.add('rec'); out.replaceChildren(h('p', 'ev-sub', 'Nói đi, mình đang nghe.'));
      let got = false; const reset = async () => { rec = null; mic.textContent = 'Nói lại'; mic.classList.remove('rec'); if (!end) return; const b = await end(); if (!got || me !== cur || !box.isConnected || !b.size) return; take = URL.createObjectURL(b); const a = h('audio'); a.controls = true; a.src = take; out.append(h('p', 'ev-sub', 'Giọng của bạn (chỉ nằm trên máy này, rời câu là xóa)'), a); };
      rec = listen(t => { got = true; if (me === cur) result(t); }, m => { got = true; out.replaceChildren(h('p', 'ev-sub', m)); });
      if (!rec) { reset(); return; } rec.addEventListener('end', () => { if (!got) out.replaceChildren(h('p', 'ev-sub', 'Mình chưa nghe thấy gì. Kiểm tra micro rồi nói lại.')); reset(); });
    }
    function result(t) {
      const r = align(cur.s, t), pct = Math.round(r.hit / r.all * 100), ok = pct >= 80;
      out.replaceChildren(h('p', 'ev1-score', r.hit + '/' + r.all + ' từ khớp'), diffView(r), h('p', 'ev-sub', 'Máy nghe ra: “' + t + '”. Đây là chữ máy chép lại, không phải điểm phát âm. Bấm vào từng từ để nghe riêng.'));
      r.words.forEach(x => { if (x.ok) { if (E.miss[x.w] && --E.miss[x.w] <= 0) delete E.miss[x.w]; } else E.miss[x.w] = Math.min(9, (E.miss[x.w] || 0) + 1); });
      const ks = Object.keys(E.miss); if (ks.length > 120) ks.sort((a, b) => E.miss[a] - E.miss[b]).slice(0, ks.length - 120).forEach(k => delete E.miss[k]);
      E.n++; EV.award('speak', 'echo' + norm(cur.s).slice(0, 40), { type: 'speak', sk: 'speak', ok, xp: ok ? 8 : 3 }); EV.progress('speak', 1); save(); drawWeak();
    }
    function drawWeak() {
      const l = Object.entries(E.miss).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 16); weak.replaceChildren(); if (!l.length) return;
      const c = card('Từ hay bị nghe khác', 'Bấm để nghe từ đó và lấy một câu có chứa nó.'), r = h('div', 'ev-row');
      l.forEach(([w, n]) => r.append(btn(w + ' · ' + n + ' lần', () => { speak(w, { rate: .85 }); const x = sentences(-1).filter(y => norm(y.s).split(' ').includes(w)); if (x.length) next(pick(x)); }))); c.append(r); weak.append(c);
    }
    next(); drawWeak();
  } });

  /* ================= 2. Chép chính tả theo tốc độ ================= */
  const RATES = [.65, .8, .95, 1.1, 1.25, 1.4];
  EV.reg('dictate', { render(host) {
    host.append(pageHead('Chép chính tả theo tốc độ', 'Chép đúng 3 câu liền thì máy đọc nhanh hơn. Sai 2 câu liền thì chậm lại.'));
    const s = S(), M = s.dictate = s.dictate || { i: 1, up: 0, down: 0, best: 0, log: [] }; let lv = -1, cur = null, plays = 0, done = false;
    const set = card('Mức hiện tại'), ladder = h('div', 'ev1-ladder'); set.append(ladder, levels(lv, k => { lv = k; next(); }));
    const box = card(), row = h('div', 'ev-row'), f = h('form', 'ev-fill'), inp = h('input'), go = h('button', 'ev-btn primary', 'Kiểm tra'), out = h('div'), info = h('p', 'ev-sub'); go.type = 'submit'; Object.assign(inp, { autocomplete: 'off', spellcheck: false, placeholder: 'Gõ câu bạn nghe được' }); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('aria-label', 'Câu bạn nghe được');
    const say = btn('Nghe', () => play()), nx = btn('Câu tiếp', () => next()); row.append(say, nx); f.append(inp, go); box.append(row, info, f, out); host.append(set, box);
    const paint = () => { ladder.replaceChildren(...RATES.map((r, i) => h('span', i === M.i ? 'on' : i < M.i ? 'done' : '', r.toFixed(2).replace('.', ',') + ' lần'))); info.textContent = 'Đã nghe ' + plays + ' lượt. Chuỗi đúng: ' + M.up + '/3.' + (M.best ? ' Mức cao nhất từng đạt: ' + RATES[M.best].toFixed(2).replace('.', ',') + ' lần.' : ''); };
    const play = () => { plays++; speak(cur.s, { rate: RATES[M.i] }); paint(); inp.focus(); };
    function next(auto) { const l = sentences(lv).filter(x => x !== cur), len = [6, 8, 10, 12, 15, 18][M.i], fit = l.filter(x => norm(x.s).split(' ').length <= len); cur = pick(fit.length > 5 ? fit : l); plays = 0; done = false; inp.value = ''; inp.disabled = go.disabled = false; out.replaceChildren(); paint(); if (auto !== false) play(); }
    f.onsubmit = e => {
      e.preventDefault(); if (done || !inp.value.trim()) return; done = true; inp.disabled = go.disabled = true;
      const r = align(cur.s, inp.value), pct = Math.round(r.hit / r.all * 100), ok = pct >= 90, was = M.i; let msg = '';
      if (ok) { M.down = 0; M.best = Math.max(M.best, M.i); if (++M.up >= 3) { M.up = 0; if (M.i < RATES.length - 1) { M.i++; msg = 'Đúng 3 câu liền. Câu sau đọc nhanh hơn.'; } else msg = 'Bạn đang ở tốc độ cao nhất.'; } }
      else { M.up = 0; if (pct < 60 && ++M.down >= 2) { M.down = 0; if (M.i) { M.i--; msg = 'Câu sau đọc chậm lại một mức.'; } } }
      M.log.push({ t: Date.now(), r: RATES[was], p: pct, n: plays }); if (M.log.length > 60) M.log.shift();
      out.append(h('p', 'ev1-score', r.hit + '/' + r.all + ' từ đúng'), diffView(r)); if (cur.vi) out.append(h('p', 'ev-sub', cur.vi)); if (msg) out.append(h('p', 'ev-sub', msg));
      const b = btn('Câu tiếp', () => next(), 'primary'); out.append(b); b.focus();
      EV.award('listen', 'dict' + norm(cur.s).slice(0, 40), { type: 'listen', sk: 'listen', ok, xp: ok ? 8 : 3 }); EV.progress('listen', 1); save(); paint();
    };
    next(false);
  } });

  /* ================= 3. Từ vựng chuyên ngành ================= */
  const DAYS = [0, 1, 3, 7, 16, 35, 90];
  EV.reg('terms', { render(host) {
    host.append(pageHead('Từ vựng chuyên ngành', 'AI lấy thuật ngữ tiếng Anh từ chính tài liệu môn bạn đang học.'));
    const s = S(), W = s.terms = s.terms || [], mk = card('Lấy từ mới'), out = h('div'), rev = h('div'), list = h('div'); host.append(rev, mk, list);
    if (!T()) mk.append(h('p', 'ev-sub', 'Phần này cần mở từ trang StudyT đã đăng nhập.'));
    else {
      const src = T().source({ max: 5000 }), n = T().field('Số từ', 'select'); [10, 15, 20].forEach(x => n.input.add(new Option(x + ' từ', x)));
      const b = btn('Lấy thuật ngữ', () => T().busy(b, out, 'AI đang đọc nội dung…', async () => {
        const c = await src.get(), have = W.slice(-60).map(x => x.w).join(', ');
        const r = await T().aiJson(T().srcPrompt('Chọn tối đa ' + n.input.value + ' thuật ngữ chuyên ngành quan trọng nhất trong nội dung dưới đây và cho dạng tiếng Anh chuẩn mà sách giáo trình quốc tế dùng. Bỏ từ thông dụng. ' + (have ? 'Không lặp lại các từ: ' + have + '. ' : '') + 'Trả về mảng JSON, mỗi phần tử {"w": thuật ngữ tiếng Anh, "ipa": phiên âm, "p": loại từ viết tắt tiếng Anh, "m": nghĩa tiếng Việt ngắn, "d": một câu ví dụ tiếng Anh đúng chuyên ngành, "v": bản dịch câu ví dụ}.', c), c);
        const ok = (Array.isArray(r) ? r : []).filter(x => x && x.w && x.m && !W.some(y => norm(y.w) === norm(x.w))); if (!ok.length) throw new Error('Không có thuật ngữ mới trong phần này. Thử phần khác.');
        out.replaceChildren(h('p', 'ev-sub', 'Bỏ chọn những từ bạn đã biết rồi bấm lưu. AI có thể sai, nên đối chiếu với tài liệu.')); const cks = ok.map(x => { const l = h('label', 'ev1-term'), i = h('input'); i.type = 'checkbox'; i.checked = true; const d = h('div'); d.append(h('b', '', x.w), h('small', '', [x.ipa, x.p].filter(Boolean).join(' · ')), h('span', '', x.m), x.d ? h('em', '', x.d) : ''); l.append(i, d, playBtn(x.w)); out.append(l); return [i, x]; });
        out.append(btn('Lưu các từ đã chọn', () => { const g = cks.filter(y => y[0].checked).map(y => y[1]); g.forEach(x => W.push({ id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), w: String(x.w).slice(0, 80), ipa: String(x.ipa || '').slice(0, 60), p: String(x.p || '').slice(0, 20), m: String(x.m).slice(0, 160), d: String(x.d || '').slice(0, 240), v: String(x.v || '').slice(0, 240), src: String(c.name || '').slice(0, 80), box: 0, due: 0, at: Date.now() })); if (W.length > 600) W.splice(0, W.length - 600); save(); out.replaceChildren(h('p', 'ev-sub', 'Đã lưu ' + g.length + ' từ.')); draw(); }, 'primary'));
      }), 'primary');
      mk.append(src.el, n.wrap, b, out);
    }
    function draw() {
      const due = W.filter(x => (x.due || 0) <= Date.now()); rev.replaceChildren(); list.replaceChildren(); if (!W.length) return;
      const c = card('Ôn từ', due.length ? due.length + ' từ cần ôn.' : 'Hôm nay không còn từ nào cần ôn.'); if (due.length) c.append(btn('Ôn ' + Math.min(20, due.length) + ' từ', () => study(c, shuffle(due).slice(0, 20)), 'primary')); rev.append(c);
      const l = card('Từ đã lưu', W.length + ' từ'), q = h('input', 'ev1-find'), g = h('div'), act = h('div', 'ev-row'); q.placeholder = 'Tìm từ hoặc nghĩa'; q.setAttribute('aria-label', 'Tìm từ hoặc nghĩa');
      const rows = () => { const k = q.value.trim().toLowerCase(); g.replaceChildren(...W.slice().reverse().filter(x => !k || (x.w + ' ' + x.m).toLowerCase().includes(k)).slice(0, 60).map(x => { const r = h('div', 'ev1-term'), d = h('div'); d.append(h('b', '', x.w), h('small', '', [x.ipa, x.p, x.src].filter(Boolean).join(' · ')), h('span', '', x.m), x.d ? h('em', '', x.d) : ''); r.append(d, playBtn(x.w), btn('Xóa', () => { W.splice(W.indexOf(x), 1); save(); draw(); })); return r; })); };
      q.oninput = rows; rows(); if (T()) act.append(btn('Đưa sang Thẻ nhớ của StudyT', () => { const cs = T().arr('cards'), add = W.filter(x => !cs.some(y => y.q === x.w)); add.forEach(x => cs.unshift({ id: T().uid(), q: x.w, a: x.m + (x.d ? '\n' + x.d : ''), tags: 'Tiếng Anh chuyên ngành', reps: 0, lapses: 0, interval: 0, ease: 2.5, due: Date.now(), createdAt: T().iso(), updatedAt: T().iso() })); T().save(); toast(add.length ? 'Đã thêm ' + add.length + ' thẻ' : 'Các từ này đã có trong Thẻ nhớ'); }));
      l.append(q, act, g); list.append(l);
    }
    function study(c, q) {
      let i = 0, ok = 0; const all = q.length;
      const step = () => {
        c.replaceChildren(h('h2', '', 'Ôn từ ' + Math.min(i + 1, all) + '/' + all)); if (i >= all) { c.replaceChildren(h('h2', '', 'Xong'), h('p', 'ev-sub', 'Nhớ ' + ok + '/' + all + ' từ.'), btn('Đóng', draw, 'primary')); EV.award('vocab', 'terms', { type: 'vocab', sk: 'vocab', ok: ok / all >= .6, xp: 10 }); EV.progress('vocab', all); save(); return; }
        const x = q[i], back = h('div'), f = h('form', 'ev-fill'), a = h('input'), g = h('button', 'ev-btn primary', 'Kiểm tra'), type = (x.box || 0) >= 2; g.type = 'submit'; a.placeholder = 'Gõ từ tiếng Anh'; a.setAttribute('aria-label', 'Từ tiếng Anh'); a.autocomplete = 'off'; a.spellcheck = false;
        const rate = r => { x.box = r ? Math.min(6, (x.box || 0) + 1) : 0; x.due = Date.now() + (r ? DAYS[x.box] * 864e5 - 36e5 : 6e5); if (r) ok++; i++; save(); step(); };
        const show = got => { back.replaceChildren(h('p', 'ev1-big', type ? x.w : x.m), h('p', 'ev-sub', [x.ipa, x.p].filter(Boolean).join(' · ')), x.d ? h('p', 'ev-read', x.d) : '', x.v ? h('p', 'ev-sub', x.v) : ''); speak(x.w); const r = h('div', 'ev-row'); if (type) { const good = norm(got) === norm(x.w); back.prepend(h('p', 'ev1-score', good ? 'Đúng' : 'Chưa đúng')); const n = btn('Tiếp', () => rate(good), 'primary'); r.append(n); back.append(r); n.focus(); } else { r.append(btn('Chưa nhớ', () => rate(false)), btn('Nhớ rồi', () => rate(true), 'primary')); back.append(r); } };
        c.append(h('p', 'ev1-big', type ? x.m : x.w), back); if (type) { f.append(a, g); f.onsubmit = e => { e.preventDefault(); if (!a.value.trim() || a.disabled) return; a.disabled = g.disabled = true; show(a.value); }; back.append(f); a.focus(); } else back.append(btn('Xem nghĩa', () => show(), 'primary'));
      }; step();
    }
    draw();
  } });

  /* ---------- Thêm vào menu và trung tâm ---------- */
  const NEW = [['pron', 'echo', '🎙️', 'Nhại giọng', '#ff8ac0', 'Nói lại theo người đọc'], ['listen', 'dictate', '⌨️', 'Chép chính tả', '#4fd1ff', () => 'Tốc độ ' + RATES[(S().dictate || { i: 1 }).i].toFixed(2).replace('.', ',') + ' lần'], ['vocab', 'terms', '📚', 'Từ chuyên ngành', '#c58bff', () => (S().terms || []).length + ' từ đã lưu']];
  NEW.forEach(([after, id, ic, t, c, sub]) => {
    if (EV.NAV) EV.NAV.splice(EV.NAV.findIndex(x => x[0] === after) + 1, 0, [id, ic, t]);
    if (EV.HUB_ITEMS) EV.HUB_ITEMS.splice(EV.HUB_ITEMS.findIndex(x => x.id === after) + 1, 0, { id, ic, t, c, sub: typeof sub === 'function' ? sub : () => sub });
  });
})();
