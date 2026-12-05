/* Englishverse v88 — AI thật cho chấm bài viết, nhận xét buổi nói, luyện A2–C2 / IELTS / TOEIC bằng AI, bảng xếp hạng XP xác thực trên Supabase. */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.D) return; const D = EV.D; const { h, html, toast, card, btn, runQuiz, award, progress, save } = EV; const S = () => EV.S();
  const client = () => { try { return typeof sb !== 'undefined' && sb ? sb : null; } catch (_) { return null; } };
  const user = () => { try { return typeof me !== 'undefined' && me && me.id ? me : null; } catch (_) { return null; } };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const errText = e => { const c = e && e.context && e.context.status; return c === 503 ? 'máy chủ chưa có khóa AI (503)' : c === 429 ? 'AI đang quá tải hoặc hết hạn mức miễn phí, thử lại sau ít phút (429)' : c === 401 ? 'phiên đăng nhập hết hạn, hãy đăng nhập lại (401)' : c === 404 ? 'chưa triển khai hàm AI (404)' : (e && e.message) || 'lỗi máy chủ'; };
  /* Gọi Gemini qua Edge Function studyt-tutor (khóa nằm trên máy chủ) */
  EV.askAI = async prompt => {
    const s = client(); if (!s || !s.functions) throw new Error('chưa kết nối máy chủ'); if (!user()) throw new Error('bạn cần đăng nhập StudyT');
    const { data, error } = await s.functions.invoke('studyt-tutor', { body: { prompt } }); if (error) throw new Error(errText(error));
    const a = data && data.answer; if (!a || !String(a).trim()) throw new Error('AI trả về nội dung trống'); return String(a).trim();
  };
  const json = t => { const m = String(t).replace(/```json|```/g, '').match(/[\[{][\s\S]*[\]}]/); if (!m) throw new Error('AI trả về sai định dạng'); return JSON.parse(m[0]); };
  const loading = t => html('div', 'ev88-wait', '<i></i><span>' + esc(t) + '</span>');

  /* ================= CHẤM BÀI VIẾT BẰNG AI ================= */
  EV.aiWrite = (out, task, text, band) => {
    const c = card('🤖 Mô hình AI chấm bài'); const w = loading('AI đang đọc bài của bạn…'); c.append(w); out.append(c);
    const prompt = 'Bạn là giám khảo chấm bài viết tiếng Anh cho người Việt, trình độ mục tiêu: ' + band + '.\nĐề bài: ' + task + '\nBài làm của học viên:\n"""' + text.slice(0, 3000) + '"""\n' +
      'Hãy trả về DUY NHẤT một JSON hợp lệ, không thêm chữ nào khác, theo mẫu:\n{"overall":7.5,"criteria":[{"name":"Hoàn thành yêu cầu đề","score":7,"comment":"..."},{"name":"Mạch lạc & liên kết","score":7,"comment":"..."},{"name":"Từ vựng","score":7,"comment":"..."},{"name":"Ngữ pháp","score":7,"comment":"..."}],"errors":[{"wrong":"...","right":"...","why":"giải thích tiếng Việt"}],"strengths":["..."],"improved":"bản viết lại tốt hơn bằng tiếng Anh, giữ ý của học viên","next":"1 việc nên luyện tiếp, bằng tiếng Việt"}\n' +
      'Điểm theo thang 0–10. Nhận xét bằng tiếng Việt, ngắn gọn. Tối đa 8 lỗi. Không hứa hẹn điểm thi thật.';
    EV.askAI(prompt).then(a => {
      const r = json(a); w.remove(); const sc = Math.max(0, Math.min(10, +r.overall || 0));
      c.append(html('div', 'ev88-score', '<b>' + sc.toFixed(1) + '</b><small>/10 · điểm tổng do AI ước lượng</small>'));
      const g = h('div', 'ev88-crit'); (r.criteria || []).forEach(x => g.append(html('div', '', '<span><b>' + esc(x.name) + '</b><em>' + esc(x.score) + '/10</em></span><i><s style="width:' + Math.max(0, Math.min(100, (+x.score || 0) * 10)) + '%"></s></i><small>' + esc(x.comment) + '</small>'))); c.append(g);
      if ((r.errors || []).length) { const e = h('div', 'ev88-err'); e.append(h('h4', '', 'Lỗi cần sửa')); r.errors.forEach(x => e.append(html('div', '', '<del>' + esc(x.wrong) + '</del> → <ins>' + esc(x.right) + '</ins><small>' + esc(x.why) + '</small>'))); c.append(e); }
      if ((r.strengths || []).length) c.append(html('p', 'ev-sub', '<b>Điểm tốt:</b> ' + r.strengths.map(esc).join(' · ')));
      if (r.improved) c.append(html('div', 'ev-col fix', '<h4>Bản viết lại gợi ý</h4><p>' + esc(r.improved) + '</p>'));
      if (r.next) c.append(html('p', 'ev-sub', '<b>Luyện tiếp:</b> ' + esc(r.next)));
      const s = S(); s.writing = s.writing || []; s.aiWrite = (s.aiWrite || []).concat([{ at: Date.now(), score: sc }]).slice(-50); save();
    }).catch(e => { w.remove(); c.append(html('p', 'ev88-off', 'AI chưa chấm được: ' + esc(e.message) + '. Phần nhận xét theo quy tắc ở trên vẫn dùng được.')); });
  };

  /* ================= NHẬN XÉT BUỔI NÓI BẰNG AI ================= */
  EV.aiSpeakFeedback = (host, sc, turns) => {
    if (!turns || !turns.length) return; const c = card('🤖 AI nhận xét buổi nói'); const w = loading('AI đang nghe lại cuộc hội thoại…'); c.append(w); host.append(c);
    const log = turns.map((t, i) => 'Lượt ' + (i + 1) + ' — Nhân vật: ' + t.npc + '\nHọc viên: ' + t.said).join('\n');
    EV.askAI('Bạn là giáo viên tiếng Anh giao tiếp. Tình huống: ' + sc.title + ' (' + sc.place + ').\n' + log + '\nNhận xét bằng tiếng Việt trong tối đa 140 từ: 1) mức độ hoàn thành giao tiếp, 2) 2–3 lỗi quan trọng kèm câu đúng, 3) 2 câu tự nhiên hơn người bản ngữ hay dùng, 4) điểm 0–10. Không chấm phát âm vì chỉ có văn bản.')
      .then(a => { w.remove(); a.split('\n').forEach(l => { if (l.trim()) c.append(h('p', 'ev-sub', l)); }); })
      .catch(e => { w.remove(); c.append(html('p', 'ev88-off', 'AI chưa nhận xét được: ' + esc(e.message))); });
  };

  /* ================= LUYỆN A2–C2 · IELTS · TOEIC BẰNG AI ================= */
  const LV = [['A2', 'A2 – Sơ cấp'], ['B1', 'B1 – Trung cấp'], ['B2', 'B2 – Trên trung cấp'], ['C1', 'C1 – Cao cấp'], ['C2', 'C2 – Thành thạo'], ['IELTS', 'IELTS'], ['TOEIC', 'TOEIC']];
  const SK = [['grammar', 'Ngữ pháp'], ['vocab', 'Từ vựng'], ['reading', 'Đọc hiểu'], ['listening', 'Hội thoại & tình huống'], ['mixed', 'Tổng hợp']];
  function advanced(host) {
    const c = card('🚀 Luyện nâng cao với AI · A2 → C2 · IELTS · TOEIC'); c.classList.add('ev88-adv');
    c.append(html('p', 'ev-sub', 'Mỗi lần bấm, AI soạn một bộ câu hỏi mới theo cấp độ và kỹ năng bạn chọn, kèm giải thích tiếng Việt. Không bao giờ hết bài.'));
    let lv = 'B1', sk = 'mixed'; const r1 = h('div', 'ev-row'), r2 = h('div', 'ev-row');
    LV.forEach(([id, t]) => { const b = btn(t, () => { lv = id; [...r1.children].forEach(x => x.classList.toggle('primary', x === b)); }); if (id === lv) b.classList.add('primary'); r1.append(b); });
    SK.forEach(([id, t]) => { const b = btn(t, () => { sk = id; [...r2.children].forEach(x => x.classList.toggle('primary', x === b)); }); if (id === sk) b.classList.add('primary'); r2.append(b); });
    const area = h('div'); const go = btn('✨ Tạo bộ 6 câu hỏi', () => gen(), 'primary'); c.append(r1, r2, go, area); host.append(c);
    async function gen() {
      go.disabled = true; area.innerHTML = ''; area.append(loading('AI đang soạn đề ' + lv + '…'));
      const fmt = lv === 'IELTS' ? 'theo phong cách IELTS (học thuật)' : lv === 'TOEIC' ? 'theo phong cách TOEIC (môi trường công sở: email, họp, đặt hàng)' : 'đúng trình độ CEFR ' + lv;
      const skill = { grammar: 'ngữ pháp', vocab: 'từ vựng & collocation', reading: 'đọc hiểu (mỗi câu kèm một đoạn văn 2–4 câu trong trường "q")', listening: 'phản xạ hội thoại (chọn câu đáp phù hợp)', mixed: 'tổng hợp ngữ pháp, từ vựng và đọc hiểu' }[sk];
      const prompt = 'Soạn 6 câu trắc nghiệm tiếng Anh ' + fmt + ', kỹ năng ' + skill + ', cho người Việt. Trả về DUY NHẤT JSON hợp lệ dạng mảng:\n[{"q":"câu hỏi tiếng Anh (có ___ nếu điền từ)","o":["A","B","C","D"],"a":0,"why":"giải thích ngắn bằng tiếng Việt"}]\n"a" là chỉ số đáp án đúng (0–3). Đáp án phân bố ngẫu nhiên. Không trùng câu với lần trước. Mã ngẫu nhiên: ' + Math.random().toString(36).slice(2, 8);
      try {
        const arr = json(await EV.askAI(prompt)).filter(x => x && x.q && Array.isArray(x.o) && x.o.length >= 2 && Number.isInteger(+x.a)).slice(0, 8);
        if (!arr.length) throw new Error('AI không trả về câu hỏi hợp lệ'); area.innerHTML = ''; area.append(html('p', 'ev-sub', '<b>' + esc(lv) + '</b> · ' + esc(SK.find(x => x[0] === sk)[1]) + ' · do AI soạn, có thể còn sai sót nhỏ'));
        const q = h('div'); area.append(q);
        runQuiz(q, arr.map(x => ({ t: 'mcq', q: String(x.q), o: x.o.map(String), a: +x.a, ok: String(x.why || ''), why: {} })), { onDone: (ok, n) => { const s = S(); s.adv = s.adv || []; s.adv.push({ at: Date.now(), lv, sk, ok, n }); award('quiz', 'adv-' + Date.now(), { type: 'quiz', sk: sk === 'vocab' ? 'vocab' : sk === 'reading' ? 'read' : 'grammar', ok: ok / n >= .6 }); progress(sk === 'vocab' ? 'vocab' : 'grammar', 1); save(); EV.paintBar && EV.paintBar(); area.append(btn('Tạo bộ mới', () => gen(), 'primary')); } });
      } catch (e) { area.innerHTML = ''; area.append(html('p', 'ev88-off', 'Chưa tạo được đề: ' + esc(e.message))); }
      go.disabled = false;
    }
  }
  ['lessons', 'grammar'].forEach(v => { const o = EV.views[v]; if (!o) return; const r = o.render; o.render = function (host) { r.call(this, host); try { if (!EV.pendingLesson && !host.querySelector('.ev88-adv')) advanced(host); } catch (e) { console.warn(e); } }; });

  /* ================= BẢNG XẾP HẠNG XÁC THỰC (Supabase) ================= */
  async function syncXP() {
    const s = client(), u = user(); if (!s || !u) return null; const st = S();
    const { data, error } = await s.rpc('ev_submit_xp', { p_xp: st.xp | 0, p_streak: (st.streak && st.streak.cur) | 0, p_name: String(u.name || u.username || 'Học viên').slice(0, 40), p_avatar: st.avatar || '🐣' });
    if (error) throw error; return Array.isArray(data) ? data[0] : data;
  }
  EV.syncXP = syncXP;
  EV.leaderboard = host => {
    const c = card('🏅 Bảng xếp hạng (XP xác thực trên máy chủ)'); const w = loading('Đang đồng bộ XP với máy chủ…'); c.append(w); host.append(c);
    (async () => {
      const s = client(), u = user(); if (!s || !u) { w.remove(); c.append(html('p', 'ev88-off', 'Đăng nhập StudyT để lên bảng xếp hạng.')); return; }
      let mine = null; try { mine = await syncXP(); } catch (e) { w.remove(); c.append(html('p', 'ev88-off', 'Chưa đồng bộ được: ' + esc(e.message || e))); return; }
      const { data, error } = await s.from('ev_leaderboard').select('user_id,name,avatar,xp,streak').order('xp', { ascending: false }).limit(20); w.remove();
      if (error) { c.append(html('p', 'ev88-off', 'Chưa tải được bảng xếp hạng: ' + esc(error.message))); return; }
      const st = S(); if (mine) c.append(html('p', 'ev-sub', 'XP máy chủ đã xác nhận cho bạn: <b>' + mine.xp + '</b>' + (mine.xp < st.xp ? ' (máy chủ chỉ cộng tối đa theo thời gian thực để chống gian lận; phần còn lại sẽ được cộng dần ở các lần đồng bộ sau)' : '') + '.'));
      const list = h('ol', 'ev88-lb'); (data || []).forEach((r, i) => list.append(html('li', r.user_id === u.id ? 'me' : '', '<em>' + (i + 1) + '</em><span>' + esc(r.avatar) + ' ' + esc(r.name) + '</span><small>🔥 ' + r.streak + '</small><b>' + r.xp + ' XP</b>'))); c.append(list);
      if (!(data || []).length) c.append(h('p', 'ev-sub', 'Chưa có ai trên bảng. Bạn là người đầu tiên!'));
    })();
  };
  /* đồng bộ XP định kỳ khi đang học (không chặn giao diện) */
  let lastSync = 0; setInterval(() => { if (!EV.root || Date.now() - lastSync < 120000) return; lastSync = Date.now(); syncXP().catch(() => {}); }, 30000);
})();
