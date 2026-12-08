/* Englishverse v90 — Word Lab: thẻ từ vựng kiểu kính (sáng/tối) với 5 cách học — Thẻ lật, Trắc nghiệm nghĩa, Nghe & chọn, Đánh vần, Ghép cặp.
   Từ lấy từ những gì bạn "nhặt" trong English City + kho từ của khóa học. Hộp nhớ Leitner 5 ngăn, ôn lại đúng lúc. */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.D) return; const D = EV.D; const { h, html, toast, speak, save, award, shuffle, norm } = EV; const S = () => EV.S();
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const GAP = [0, 1, 2, 4, 8, 16].map(d => d * 86400000);
  const box = () => { const s = S(); s.city = s.city || {}; return s.city.box = s.city.box || {}; };
  function pool() {
    const seen = new Set(), out = []; const add = (w, vi, ex, ipa, src) => { const k = String(w || '').toLowerCase().trim(); if (!k || !vi || seen.has(k)) return; seen.add(k); out.push({ w: k, vi, ex: ex || '', ipa: ipa || '', src }); };
    ((S().city || {}).words || []).forEach(x => add(x.w, x.vi, '', '', 'city'));
    (EV.ALLWORDS || D.VOCAB || []).forEach(x => add(x.w, x.vi, x.ex, x.ipa, 'course'));
    return out;
  }
  const due = list => { const b = box(), now = Date.now(); return list.filter(x => { const r = b[x.w]; return !r || r.t <= now; }).sort((a, c) => ((box()[a.w] || {}).n || 0) - ((box()[c.w] || {}).n || 0) || (a.src === 'city' ? -1 : 1)); };
  function grade(w, ok) { const b = box(), r = b[w] || { n: 0, t: 0 }; r.n = ok ? Math.min(5, r.n + 1) : 0; r.t = Date.now() + (ok ? GAP[r.n] : 60000); b[w] = r; save(); if (ok && EV.cityEvent) EV.cityEvent('lab'); }
  const btn = (t, fn, cls) => { const b = h('button', 'wl-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.onclick = fn; return b; };
  const MODES = [['flip', '🃏', 'Thẻ lật', 'Xem từ, đoán nghĩa, lật thẻ'], ['mcq', '🎯', 'Trắc nghiệm', 'Chọn nghĩa đúng trong 4'], ['listen', '🎧', 'Nghe & chọn', 'Nghe phát âm, chọn từ'], ['spell', '⌨️', 'Đánh vần', 'Nghe rồi gõ lại từ'], ['match', '🧩', 'Ghép cặp', 'Nối 5 từ với nghĩa']];

  function lab(host, o) {
    o = o || {}; host.innerHTML = ''; const all = pool(); const wrap = h('div', 'wl'); host.append(wrap);
    const b = box(); const learned = all.filter(x => (b[x.w] || {}).n >= 3).length, d = due(all).length, cityN = all.filter(x => x.src === 'city').length;
    const top = h('div', 'wl-top'); top.append(html('div', 'wl-ttl', '<span>🧪</span><div><h2>Word Lab</h2><p>Thẻ từ kiểu kính · ôn đúng lúc theo hộp nhớ 5 ngăn</p></div>')); if (o.onClose) top.append(btn('✕', o.onClose, 'wl-x')); wrap.append(top);
    wrap.append(html('div', 'wl-stats', '<div><b>' + cityN + '</b><small>từ nhặt trong thành phố</small></div><div><b>' + d + '</b><small>thẻ cần ôn bây giờ</small></div><div><b>' + learned + '</b><small>từ đã thuộc (ngăn ≥ 3)</small></div><div><b>' + all.length + '</b><small>tổng số thẻ</small></div>'));
    const shelf = h('div', 'wl-boxes'); for (let i = 0; i <= 5; i++) { const n = all.filter(x => ((b[x.w] || {}).n || 0) === i).length; shelf.append(html('div', 'wl-box', '<i style="--h:' + Math.min(100, n / Math.max(1, all.length) * 300) + '%"></i><b>' + n + '</b><small>' + (i === 0 ? 'Mới' : 'Ngăn ' + i) + '</small>')); } wrap.append(shelf);
    const g = h('div', 'wl-modes'); MODES.forEach(([k, ic, t, sub]) => { const c = h('button', 'wl-mode'); c.type = 'button'; c.innerHTML = '<i>' + ic + '</i><b>' + t + '</b><small>' + sub + '</small>'; c.onclick = () => run(k); g.append(c); }); wrap.append(g);
    const area = h('div', 'wl-area'); wrap.append(area);
    function pick(n) { let p = due(all); if (p.length < n) p = p.concat(shuffle(all.filter(x => !p.includes(x)))); return p.slice(0, n); }
    function finish(ok, n, k) { area.innerHTML = ''; const pct = Math.round(ok / Math.max(1, n) * 100); area.append(html('div', 'wl-done', '<b>' + pct + '%</b><p>Đúng ' + ok + '/' + n + ' · các từ sai sẽ quay lại sớm, từ đúng được đẩy sang ngăn sau.</p>'), btn('Học tiếp', () => run(k), 'pri'), btn('Chọn cách khác', () => lab(host, o))); if (ok) { award('lab', 'lab-' + Date.now(), { xp: Math.max(2, ok * 2), type: 'vocab', ok: true }); const s = S(); s.city = s.city || {}; s.city.bonus = (s.city.bonus || 0) + ok; save(); } }
    function run(k) {
      g.querySelectorAll('.wl-mode').forEach((x, i) => x.classList.toggle('on', MODES[i][0] === k)); area.innerHTML = ''; const set = pick(k === 'match' ? 5 : 8); if (set.length < 4) { area.append(html('p', 'wl-note', 'Chưa đủ từ. Chạm đồ vật trong thành phố để nhặt thêm từ.')); return; }
      let i = 0, ok = 0; const prog = h('div', 'wl-prog'); const pf = h('i'); prog.append(pf); area.append(prog); const stage = h('div', 'wl-stage'); area.append(stage);
      const step = () => { pf.style.width = (i / set.length * 100) + '%'; };
      const opts = (x, key) => shuffle([x].concat(shuffle(all.filter(y => y.w !== x.w && y[key] !== x[key])).slice(0, 3)));
      if (k === 'flip') { const show = () => { if (i >= set.length) return finish(ok, set.length, k); step(); const x = set[i]; stage.innerHTML = ''; const card = h('div', 'wl-card'); card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-label', 'Lật thẻ: ' + x.w);
          card.innerHTML = '<div class="wl-face wl-front"><small>' + (x.src === 'city' ? '🏙️ nhặt trong thành phố' : '📘 từ khóa học') + '</small><b>' + esc(x.w) + '</b>' + (x.ipa ? '<em>' + esc(x.ipa) + '</em>' : '') + '<span>Chạm để lật</span></div><div class="wl-face wl-back"><b>' + esc(x.vi) + '</b>' + (x.ex ? '<p>' + esc(x.ex) + '</p>' : '') + '</div>';
          const flip = () => { card.classList.toggle('flip'); if (card.classList.contains('flip')) row.hidden = false; }; card.onclick = flip; card.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
          const row = h('div', 'wl-row'); row.hidden = true; row.append(btn('😕 Chưa nhớ', () => { grade(x.w, false); i++; show(); }, 'bad'), btn('🙂 Nhớ rồi', () => { grade(x.w, true); ok++; i++; show(); }, 'pri'));
          stage.append(card, html('div', 'wl-row', ''), row); stage.querySelector('.wl-row').append(btn('🔊 Nghe', () => speak(x.w))); speak(x.w); setTimeout(() => card.focus(), 50); }; show(); }
      if (k === 'mcq' || k === 'listen') { const show = () => { if (i >= set.length) return finish(ok, set.length, k); step(); const x = set[i]; stage.innerHTML = ''; const q = k === 'mcq' ? html('div', 'wl-q', '<small>Nghĩa của từ</small><b>' + esc(x.w) + '</b>') : html('div', 'wl-q', '<small>Nghe và chọn từ đúng</small><b>🎧</b>');
          const sayB = btn('🔊 Nghe lại', () => speak(x.w)); const g2 = h('div', 'wl-opts'); let done = false;
          opts(x, k === 'mcq' ? 'vi' : 'w').forEach(y => { const b2 = btn(k === 'mcq' ? y.vi : y.w, () => { if (done) return; done = true; const good = y.w === x.w; b2.classList.add(good ? 'ok' : 'no'); if (!good) [...g2.children].find(z => z.textContent === (k === 'mcq' ? x.vi : x.w)).classList.add('ok'); grade(x.w, good); if (good) ok++; setTimeout(() => { i++; show(); }, good ? 650 : 1400); }); g2.append(b2); });
          stage.append(q, sayB, g2); speak(x.w); }; show(); }
      if (k === 'spell') { const show = () => { if (i >= set.length) return finish(ok, set.length, k); step(); const x = set[i]; stage.innerHTML = ''; const f = h('form', 'wl-spell'); const inp = h('input'); inp.autocomplete = 'off'; inp.spellcheck = false; inp.autocapitalize = 'off'; inp.placeholder = 'Gõ từ bạn nghe được…'; inp.setAttribute('aria-label', 'Từ nghe được'); const go = h('button', 'wl-btn pri', 'Kiểm tra'); go.type = 'submit'; f.append(inp, go); const fb = h('p', 'wl-fb');
          stage.append(html('div', 'wl-q', '<small>Gợi ý: ' + esc(x.vi) + ' · ' + x.w.length + ' chữ cái</small><b>⌨️</b>'), btn('🔊 Nghe', () => speak(x.w)), btn('🐢 Chậm', () => speak(x.w, { rate: .6 })), f, fb); speak(x.w);
          f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return; const good = norm(inp.value) === norm(x.w); grade(x.w, good); if (good) ok++; fb.className = 'wl-fb ' + (good ? 'ok' : 'no'); fb.innerHTML = good ? '✓ Chính xác!' : 'Đáp án: <b>' + esc(x.w) + '</b>'; inp.disabled = go.disabled = true; setTimeout(() => { i++; show(); }, good ? 700 : 1600); }; setTimeout(() => inp.focus(), 50); }; show(); }
      if (k === 'match') { step(); const L2 = h('div', 'wl-col'), R2 = h('div', 'wl-col'); const mt = h('div', 'wl-match'); mt.append(L2, R2); stage.append(html('p', 'wl-note', 'Chọn một từ tiếng Anh rồi chọn nghĩa của nó.'), mt); let sel = null, left = set.length, miss = 0;
        set.forEach(x => { const b2 = btn(x.w, () => { if (b2.disabled) return; speak(x.w); [...L2.children].forEach(c => c.classList.remove('on')); b2.classList.add('on'); sel = x; }); b2.dataset.w = x.w; L2.append(b2); });
        shuffle(set.slice()).forEach(x => { const b2 = btn(x.vi, () => { if (!sel || b2.disabled) return; if (sel.w === x.w) { b2.classList.add('ok'); b2.disabled = true; const l = L2.querySelector('[data-w="' + CSS.escape(x.w) + '"]'); l.classList.remove('on'); l.classList.add('ok'); l.disabled = true; grade(x.w, true); ok++; left--; pf.style.width = ((set.length - left) / set.length * 100) + '%'; sel = null; if (!left) setTimeout(() => finish(ok, set.length + miss, k), 500); } else { miss++; b2.classList.add('no'); grade(sel.w, false); setTimeout(() => b2.classList.remove('no'), 500); } }); R2.append(b2); }); }
    }
    if (o.mode) run(o.mode);
  }
  EV.wordLab = lab;
  EV.reg('wordlab', { render(host) { const t = h('div', 'evx-top'); const b = h('button', 'ev-btn', '← English City'); b.type = 'button'; b.onclick = () => EV.go('city'); t.append(b); host.append(t); const box2 = h('div', 'wl-page'); host.append(box2); lab(box2, {}); } });
})();
