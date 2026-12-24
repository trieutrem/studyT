/* StudyT v101 — quản trị: Câu cả lớp hay sai, Lỗi trang web, Học viên cần để ý (v103). Cần chạy 20261224010000_v101.sql và 20261225010000_v103.sql trong Supabase. */
(() => {
  'use strict';
  const landing = document.getElementById('landingView'); if (!landing || document.querySelector('[data-pane="hard-questions"]')) return;
  const h = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; k.flat().forEach(x => { if (x != null && x !== false && x !== '') e.append(x); }); return e; };
  const btn = (t, f, c = 'ghost') => { const b = h('button', c, t); b.type = 'button'; b.onclick = f; return b; };
  const fmt = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }), when = v => fmt.format(new Date(v));
  const client = () => { try { return typeof sb !== 'undefined' ? sb : null; } catch (_) { return null; } };
  async function rpc(n, a) { const c = client(); if (!c) throw new Error('Chưa kết nối máy chủ.'); const r = await c.rpc(n, a || {}); if (r.error) throw new Error(r.error.code === 'PGRST202' || /schema cache|Could not find/i.test(r.error.message) ? 'Máy chủ chưa cài phần này. Mở Supabase, vào SQL Editor, dán tệp supabase/migrations/' + (n === 'studyt_watch_list' ? '20261225010000_v103' : '20261224010000_v101') + '.sql rồi bấm Run.' : r.error.message || 'Không tải được.'); return r.data || []; }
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

  /* ---------- Học viên cần để ý ---------- */
  let watch = []; const far = h('select'); far.setAttribute('aria-label', 'Vắng từ bao nhiêu ngày'); [3, 7, 14, 30].forEach(n => far.add(new Option('Vắng từ ' + n + ' ngày', n))); far.value = '7';
  const signs = r => { const l = [], d = +far.value; if (r.days == null) { if (Date.now() - new Date(r.created_at) > d * 864e5) l.push(['Chưa học lần nào', 2]); } else if (r.days >= d) l.push(['Vắng ' + r.days + ' ngày', r.days >= d * 2 ? 3 : 2]); if (r.recent_pct != null && r.old_pct - r.recent_pct >= 15) l.push(['Tỉ lệ đúng giảm từ ' + r.old_pct + '% xuống ' + r.recent_pct + '%', 2]); if (r.days != null && r.days < d && r.prev_min >= 60 && r.week_min < r.prev_min * .4) l.push(['Giờ học tuần này ' + r.week_min + ' phút, tuần trước ' + r.prev_min + ' phút', 1]); return l; };
  const put = (name, rows2) => { const q = s => '"' + String(s == null ? '' : s).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"', a = h('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows2.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  pane('watch-list', 'Học viên cần để ý', '🔔', 'Gồm bạn vắng lâu, tỉ lệ đúng giảm hoặc giờ học giảm mạnh so với tuần trước. Trang này chỉ dùng thời gian học và tỉ lệ đúng, không đọc ghi chú của học viên.', load => { far.onchange = load; return [far, btn('Xuất CSV', () => watch.length && put('hoc-vien-can-de-y.csv', [['Họ tên', 'Tài khoản', 'Dấu hiệu', 'Hoạt động gần nhất', 'Phút học 7 ngày qua']].concat(watch.map(r => [r.name, r.username, r.why.map(x => x[0]).join('; '), r.last_at ? when(r.last_at) : '', r.week_min]))))]; }, async box => {
    const all = await rpc('studyt_watch_list'); watch = all.map(r => ({ ...r, why: signs(r) })).filter(r => r.why.length).sort((a, b) => b.why.reduce((t, x) => t + x[1], 0) - a.why.reduce((t, x) => t + x[1], 0) || (b.days ?? 999) - (a.days ?? 999));
    box.replaceChildren(...watch.map(r => { const c = btn('Chép lời nhắn', async () => { const t = 'Chào ' + r.name + ', dạo này mình thấy bạn ' + (r.days == null || r.days >= +far.value ? 'chưa vào StudyT học' : 'học có vẻ khó hơn trước') + '. Bạn có vướng phần nào không, nhắn mình để cùng gỡ nhé.'; try { await navigator.clipboard.writeText(t); c.textContent = 'Đã chép'; } catch (_) { prompt('Chép lời nhắn này:', t); } setTimeout(() => { c.textContent = 'Chép lời nhắn'; }, 1800); });
      return h('article', 'study-mail-card st1-watch', h('div', '', h('strong', '', r.name), h('small', '', [r.username && r.username !== r.name && r.username, r.last_at ? 'hoạt động gần nhất ' + when(r.last_at) : 'tạo tài khoản ' + when(r.created_at)].filter(Boolean).join(' · '))), h('ul', '', r.why.map(x => h('li', 's' + x[1], x[0]))), c); }));
    return watch.length ? watch.length + ' trong ' + all.length + ' học viên cần để ý' : all.length ? 'Cả ' + all.length + ' học viên đều đang học đều.' : 'Chưa có học viên nào.';
  });
})();
