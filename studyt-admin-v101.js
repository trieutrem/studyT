/* StudyT v101 — quản trị: Câu cả lớp hay sai, Lỗi trang web. Cần chạy 20261224010000_v101.sql trong Supabase. */
(() => {
  'use strict';
  const landing = document.getElementById('landingView'); if (!landing || document.querySelector('[data-pane="hard-questions"]')) return;
  const h = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; k.flat().forEach(x => { if (x != null && x !== false && x !== '') e.append(x); }); return e; };
  const btn = (t, f, c = 'ghost') => { const b = h('button', c, t); b.type = 'button'; b.onclick = f; return b; };
  const fmt = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }), when = v => fmt.format(new Date(v));
  const client = () => { try { return typeof sb !== 'undefined' ? sb : null; } catch (_) { return null; } };
  async function rpc(n, a) { const c = client(); if (!c) throw new Error('Chưa kết nối máy chủ.'); const r = await c.rpc(n, a || {}); if (r.error) throw new Error(r.error.code === 'PGRST202' || /schema cache|Could not find/i.test(r.error.message) ? 'Máy chủ chưa cài phần này. Mở Supabase, vào SQL Editor, dán tệp supabase/migrations/20261224010000_v101.sql rồi bấm Run.' : r.error.message || 'Không tải được.'); return r.data || []; }
  const letters = s => String(s == null ? '' : s).split(',').filter(x => x !== '').map(x => String.fromCharCode(65 + +x)).join(', ');

  function pane(key, title, icon, sub, tools, draw) {
    const p = h('section', 'home-pane study-mail st1-adm'), box = h('div', 'study-mail-list'), st = h('p', 'study-mail-status'); st.setAttribute('role', 'status'); p.dataset.pane = key;
    let run = 0; const load = async () => { const me = ++run; st.textContent = 'Đang tải…'; try { const n = await draw(box); if (me === run) st.textContent = n; } catch (e) { if (me === run) { box.replaceChildren(); st.textContent = e.message; } } };
    p.append(h('header', 'study-mail-heading', h('h2', '', title), h('div', 'study-mail-actions', tools(load, box), btn('Tải lại', load))), h('p', 'st1-admsub', sub), st, box); landing.append(p);
    const add = () => { const items = document.getElementById('study-other-items'); if (!items) return false; const b = h('button', '', h('span', 'ic', icon), h('span', '', title)); b.type = 'button'; b.dataset.p = key; b.firstChild.setAttribute('aria-hidden', 'true'); b.addEventListener('click', load); items.append(b); return true; };
    if (!add()) { const o = new MutationObserver(() => { if (add()) o.disconnect(); }); o.observe(document.body, { childList: true, subtree: true }); }
  }

  /* ---------- Câu cả lớp hay sai ---------- */
  let rows = []; const flt = h('select'); flt.setAttribute('aria-label', 'Bộ câu hỏi'); flt.add(new Option('Tất cả bộ câu hỏi', ''));
  const min = h('select'); min.setAttribute('aria-label', 'Số người làm tối thiểu'); [1, 3, 5, 10].forEach(n => min.add(new Option('Từ ' + n + ' người làm', n))); min.value = '3';
  const csv = () => { const q = s => '"' + String(s == null ? '' : s).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"', b = new Blob(['\ufeff' + [['Bộ câu hỏi', 'Câu hỏi', 'Tỉ lệ sai (%)', 'Số người', 'Lượt làm', 'Đáp án đúng', 'Hay chọn nhầm']].concat(rows.map(r => [r.practice_title, r.body, r.wrong_rate, r.users, r.tries, letters((r.answer || []).join(',')), letters(r.common_pick)])).map(l => l.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), a = h('a'); a.href = URL.createObjectURL(b); a.download = 'cau-hay-sai.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  pane('hard-questions', 'Câu cả lớp hay sai', '📉', 'Tính từ lúc cài v101. Mỗi người tính một lần, nên một bạn làm lại nhiều lượt không kéo lệch kết quả.', load => { flt.onchange = min.onchange = load; return [flt, min, btn('Xuất CSV', () => rows.length && csv())]; }, async box => {
    rows = (await rpc('studyt_question_stats', { p_practice: flt.value || null, p_min: +min.value })).filter(r => +r.wrong_rate > 0);
    rows.forEach(r => { if (![...flt.options].some(o => o.value === String(r.practice_id))) flt.add(new Option(r.practice_title, r.practice_id)); });
    box.replaceChildren(...rows.map(r => {
      const right = (r.answer || []).map(Number), bad = String(r.common_pick || '').split(',').filter(Boolean).map(Number), n = +r.wrong_rate;
      const m = h('div', 'st1-admbar', h('i')); m.firstChild.style.width = n + '%'; m.setAttribute('role', 'img'); m.setAttribute('aria-label', 'Sai ' + n + '%');
      return h('article', 'study-mail-card', h('div', 'st1-admtop', h('b', 'st1-admn', String(n).replace('.', ',') + '%'), h('div', '', h('strong', '', r.body), h('small', '', r.practice_title + ' · ' + r.users + ' người, ' + r.tries + ' lượt'))), m,
        h('details', '', h('summary', '', 'Xem đáp án'), h('ol', 'st1-admopts', (r.options || []).map((o, i) => h('li', right.includes(i) ? 'ok' : bad.includes(i) ? 'no' : '', (o && o.text != null ? o.text : String(o)), right.includes(i) ? h('em', '', 'Đáp án đúng') : bad.includes(i) ? h('em', '', r.common_n + ' người chọn nhầm') : ''))), btn('Mở bộ câu hỏi', () => window.prOpen && window.prOpen(r.practice_id))));
    }));
    return rows.length ? rows.length + ' câu, xếp từ sai nhiều nhất' : 'Chưa đủ dữ liệu. Câu hỏi hiện ở đây khi có đủ số người làm và có người sai.';
  });

  /* ---------- Lỗi trang web ---------- */
  pane('client-errors', 'Lỗi trang web', '🐞', 'Lỗi do trình duyệt của học viên tự gửi về. Không kèm nội dung bài, email hay mật khẩu.', (load, box) => btn('Xóa hết', async e => { const ks = [...box.querySelectorAll('[data-key]')].map(x => x.dataset.key); if (!ks.length || !confirm('Xóa ' + ks.length + ' lỗi đang hiện? Không lấy lại được.')) return; e.target.disabled = true; try { for (const k of ks) await rpc('studyt_client_error_drop', { p_key: k }); } catch (er) { alert(er.message); } e.target.disabled = false; load(); }), async box => {
    const l = await rpc('studyt_client_errors');
    box.replaceChildren(...l.map(x => { const c = h('article', 'study-mail-card', h('strong', 'st1-admmsg', x.message), h('small', '', x.hits + ' lần, ' + x.users + ' người · gần nhất ' + when(x.last_at) + (x.page ? ' · ' + x.page : '')), h('details', '', h('summary', '', 'Chi tiết'), h('pre', '', [x.source, x.stack, x.ua, 'Lần đầu: ' + when(x.first_at)].filter(Boolean).join('\n'))), h('div', 'study-mail-actions', btn('Đã sửa, xóa khỏi danh sách', async e => { e.target.disabled = true; try { await rpc('studyt_client_error_drop', { p_key: x.key }); c.remove(); } catch (er) { e.target.disabled = false; alert(er.message); } }))); c.dataset.key = x.key; return c; }));
    return l.length ? l.length + ' lỗi, mới nhất ở trên' : 'Chưa có lỗi nào được gửi về.';
  });
})();
