/* StudyT v91 — Bài ôn › môn học › "Trực quan" (cạnh Trắc nghiệm, Tài liệu).
   Trang ôn tập trực quan đóng gói sẵn trong ./truc-quan, mở trong khung toàn trang, sáng/tối theo web chính.
   Trạng thái công bố lưu ở bảng study_visuals (mặc định chưa công bố: chỉ admin thấy). */
(function () {
  'use strict';
  const LIST = [
    { id: 'th-mang-may-tinh', title: 'NetLab · Thực hành Mạng máy tính', path: './truc-quan/th-mang-may-tinh/index.html', ic: '🖧',
      desc: 'Bài học có sơ đồ mạng, mô phỏng dòng lệnh Cisco, chia subnet, bài lab và khắc phục sự cố.', match: f => /mang may tinh/.test(f) },
    { id: 'th-csdl', title: 'Ôn thi Thực hành CSDL', path: './truc-quan/th-csdl/index.html', ic: '🧮',
      desc: 'Lý thuyết 3 chương SQL Server, 8 đề KT lần 1–2 có lời giải T-SQL, đồng hồ bấm giờ, trắc nghiệm nhanh.', match: f => /thuc hanh/.test(f) && /co so du lieu|csdl/.test(f) },
    { id: 'csdl', title: 'Ôn thi Cơ sở dữ liệu', path: './truc-quan/csdl/index.html', ic: '🗂️',
      desc: '6 chương (ERD, đại số quan hệ, SQL, RBTV, phụ thuộc hàm), đề 75 phút có đáp án, công cụ tìm khóa và dạng chuẩn.', match: f => /co so du lieu|csdl/.test(f) && !/thuc hanh/.test(f) }
  ];
  window.STUDYT_VISUALS = LIST;
  const g = n => { try { return (0, eval)(n); } catch (e) { return undefined; } };   // biến toàn cục của trang (me, sb)
  const B = () => window.__pfBridge || {};                                            // trạng thái Bài ôn (pfTab, pfCur, pfs) — cầu nối trong trang
  const rerender = () => { const b = B(); b.render && b.render(); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
  const isAdm = () => { const me = g('me'); return !!(me && me.role === 'admin'); };
  let rows = {}, err = '', loaded = false;

  async function load() {
    const sb = g('sb'); if (!sb) return; err = '';
    try { const { data, error } = await sb.from('study_visuals').select('*'); if (error) throw error; rows = {}; (data || []).forEach(r => { rows[r.id] = r; }); }
    catch (e) { rows = {}; err = e.message || 'lỗi'; }
    loaded = true;
  }
  const needSql = () => /study_visuals|relation|schema cache|does not exist/.test(err);
  // Trang thuộc môn nào: theo dòng đã lưu, nếu chưa lưu thì đoán theo tên môn
  function folderOf(v) { const r = rows[v.id]; if (r && r.folder_id) return String(r.folder_id); const fs = B().pfs || []; const f = fs.find(x => v.match(norm(x.title))); return f ? String(f.id) : null; }
  const pub = v => !!(rows[v.id] && rows[v.id].published);
  const visOf = (fid, adm) => LIST.filter(v => folderOf(v) === String(fid) && (adm || pub(v))).sort((a, b) => ((rows[a.id] || {}).sort || 0) - ((rows[b.id] || {}).sort || 0));

  async function save(id, patch) {
    const sb = g('sb'); if (!sb) return;
    const cur = rows[id] || { id, folder_id: null, published: false, sort: LIST.findIndex(v => v.id === id) + 1 };
    const row = Object.assign({}, { id: cur.id, folder_id: cur.folder_id, published: cur.published, sort: cur.sort }, patch, { updated_at: new Date().toISOString() });
    const { error } = await sb.from('study_visuals').upsert(row);
    if (error) { alert('Không lưu được: ' + error.message + (/study_visuals|relation|schema cache|does not exist/.test(error.message) ? '\n\nHãy chạy file supabase/migrations/20261208010000_study_visuals.sql trong Supabase (SQL Editor) trước.' : '')); return; }
    rows[id] = row; rerender();
  }
  window.tqPub = (id, v) => { const fid = folderOf(LIST.find(x => x.id === id)); save(id, { published: !!v, folder_id: fid }); };
  window.tqAttach = (id) => save(id, { folder_id: String(B().cur), published: rows[id] ? !!rows[id].published : false });
  window.tqDetach = (id) => { if (confirm('Gỡ trang trực quan này khỏi môn học? (Trang vẫn còn, có thể gắn lại.)')) save(id, { folder_id: '-', published: false }); };

  /* ---------- khung xem toàn trang ---------- */
  let view = null, frame = null, obs = null;
  function open(id) {
    const v = LIST.find(x => x.id === id); if (!v) return;
    if (!view) {
      view = document.createElement('div'); view.className = 'tq-view'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true');
      view.innerHTML = '<div class="tq-bar"><button type="button" class="tq-b tq-back" aria-label="Quay lại bài ôn">←</button><div class="tq-t"><b></b><small></small></div><div class="tq-acts"><a class="tq-b tq-new" target="_blank" rel="noopener" title="Mở ở tab mới" aria-label="Mở ở tab mới">↗</a><button type="button" class="tq-b tq-fs" title="Toàn màn hình" aria-label="Toàn màn hình">⛶</button><button type="button" class="tq-b tq-x" title="Đóng" aria-label="Đóng">✕</button></div></div><iframe class="tq-frame" title="Trang ôn tập trực quan" loading="eager"></iframe>';
      document.body.appendChild(view); frame = view.querySelector('iframe');
      view.querySelector('.tq-back').onclick = close; view.querySelector('.tq-x').onclick = close;
      view.querySelector('.tq-fs').onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else view.requestFullscreen && view.requestFullscreen().catch(() => {}); };
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && view.classList.contains('on') && !document.fullscreenElement) close(); });
      const push = () => { try { frame.contentWindow.postMessage({ type: 'studyt-theme', theme: document.documentElement.getAttribute('data-theme') }, location.origin); } catch (e) {} };
      obs = new MutationObserver(push); obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); frame.addEventListener('load', push);
    }
    view.querySelector('.tq-t b').textContent = v.title;
    view.querySelector('.tq-t small').textContent = isAdm() && !pub(v) ? 'Chưa công bố · chỉ admin thấy' : 'Trực quan';
    view.querySelector('.tq-new').href = v.path;
    if (frame.getAttribute('src') !== v.path) frame.setAttribute('src', v.path);
    view.classList.add('on'); document.documentElement.classList.add('tq-lock');
    setTimeout(() => { try { frame.focus(); } catch (e) {} }, 60);
  }
  function close() { if (!view) return; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); view.classList.remove('on'); document.documentElement.classList.remove('tq-lock'); }
  window.tqOpen = open; window.tqClose = close;

  /* ---------- tab "Trực quan" trong trang môn học ---------- */
  const tile = (v, adm) => {
    const p = pub(v);
    return '<div class="subj tq-tile" onclick="tqOpen(\'' + v.id + '\')"><div class="tq-ic" aria-hidden="true">' + v.ic + '</div><h3>' + esc(v.title) + '</h3><span>Trực quan · mở ngay trên web' + (adm && !p ? ' · <b>chưa công bố</b>' : '') + '</span><span>' + esc(v.desc) + '</span>' +
      (adm ? '<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();tqPub(\'' + v.id + '\',' + !p + ')">' + (p ? 'Ẩn' : 'Công bố') + '</button> <button class="ghost" onclick="event.stopPropagation();tqDetach(\'' + v.id + '\')">Gỡ khỏi môn</button></div>' : '') + '</div>';
  };
  function decorate() {
    const nav = document.querySelector('#pfBody .pf-nav'); if (!nav) return;
    const fid = B().cur; if (!fid || fid === 'none') return;
    const adm = isAdm(), mine = visOf(fid, adm), tab = B().tab;
    const sub = nav.querySelector('.pf-sub');
    // đếm thêm vào "Tài liệu đọc"
    const sec = nav.querySelector('.pf-sec button i'); if (sec && mine.length) sec.textContent = (+sec.textContent || 0) + mine.length;
    if (!sub) return;
    if (!adm && !mine.length) { if (tab === 'visual') B().tab = 'quiz'; return; }
    const b = document.createElement('button'); b.className = tab === 'visual' ? 'on' : ''; b.innerHTML = 'Trực quan<i>' + mine.length + '</i>'; b.onclick = () => window.pfSetTab('visual'); sub.appendChild(b);
    if (tab !== 'visual') return;
    sub.querySelectorAll('button').forEach(x => { if (x !== b) x.classList.remove('on'); });
    const body = document.getElementById('pfBody'); [...body.children].forEach(el => { if (el !== nav && !el.classList.contains('pf-bar')) el.remove(); });
    let h = '';
    if (adm && err && needSql()) h += '<div class="warn" style="grid-column:1/-1">Chưa dùng được nút Công bố cho Trực quan (' + esc(err) + '). Hãy chạy file supabase/migrations/20261208010000_study_visuals.sql trong Supabase (SQL Editor). Trước khi chạy, các trang vẫn ở trạng thái chưa công bố và chỉ admin thấy.</div>';
    h += '<div class="subj-grid">' + mine.map(v => tile(v, adm)).join('');
    if (adm) { const free = LIST.filter(v => !mine.includes(v)); free.forEach(v => { h += '<button class="subj add tq-add" onclick="tqAttach(\'' + v.id + '\')">+ Gắn “' + esc(v.title) + '” vào môn này</button>'; }); }
    h += '</div>';
    if (!mine.length && !adm) h += '<div class="empty">Chưa có trang trực quan nào được công bố.</div>';
    if (adm && mine.length) h += '<p class="tq-note">Trang trực quan đang <b>' + (mine.every(pub) ? 'công bố' : 'chưa công bố') + '</b>. Học viên chỉ thấy các trang đã bấm <b>Công bố</b>; giao diện sáng/tối đi theo web chính.</p>';
    body.insertAdjacentHTML('beforeend', h);
  }
  window.tqDecorate = decorate;
  window.tqLoad = load;
  function init() { if (!loaded) load().then(() => { const v = document.getElementById('pfView'); if (v && v.style.display === 'block') rerender(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
