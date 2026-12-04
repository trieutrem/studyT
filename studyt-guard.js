/* StudyT Guard (v73) — Tài khoản bị quản trị viên xoá thì người đang đăng nhập bị đăng xuất ngay.
   · Tức thì: trang quản trị gửi tín hiệu "đã xoá" qua Supabase Realtime (kênh studyt-account).
   · Dự phòng: cứ 45 giây (và mỗi khi quay lại tab / có mạng lại) kiểm tra tài khoản còn tồn tại không.
   Tín hiệu Realtime chỉ là lời nhắc: máy người dùng luôn tự hỏi lại máy chủ trước khi đăng xuất,
   nên không ai giả tín hiệu để đá người khác ra được. Lỗi mạng không bao giờ làm đăng xuất. */
(() => {
  'use strict';
  if (window.__studytGuard) return;
  window.__studytGuard = true;

  const CHECK_MS = 45000;
  const client = () => { try { return (typeof sb !== 'undefined' && sb && sb.auth) ? sb : null; } catch (_) { return null; } };
  const user = () => { try { return (typeof me !== 'undefined' && me && me.id) ? me : null; } catch (_) { return null; } };
  const authed = () => document.body.classList.contains('authed');

  let busy = false, kicked = false, last = 0, ch = null, chFor = '';

  // Trả về true chỉ khi máy chủ khẳng định tài khoản không còn
  async function isGone(c, id) {
    // 1) Hồ sơ: bị xoá cùng tài khoản. Truy vấn thành công mà không có dòng nào = đã xoá.
    const p = await c.from('profiles').select('id').eq('id', id).maybeSingle();
    if (!p.error && !p.data) return true;
    // 2) Tài khoản đăng nhập: máy chủ trả lỗi "không tồn tại" (không tính lỗi mạng / 5xx)
    const u = await c.auth.getUser();
    if (u.error) {
      const st = +u.error.status || 0, msg = String(u.error.message || '') + ' ' + String(u.error.code || '');
      if (/user_not_found|from sub claim in JWT does not exist/i.test(msg) && st >= 400 && st < 500) return true;
    } else if (u.data && u.data.user && u.data.user.id !== id) return false;
    return false;
  }

  async function check(force) {
    const c = client(), m = user();
    if (kicked || busy || !c || !m || !authed()) return;
    if (!force && (document.hidden || Date.now() - last < CHECK_MS - 1000)) return;
    if (!navigator.onLine) return;
    busy = true; last = Date.now();
    try { if (await isGone(c, m.id)) await kick(c, m); }
    catch (e) { /* lỗi mạng: thử lại lần sau */ }
    finally { busy = false; }
  }

  async function kick(c, m) {
    if (kicked) return; kicked = true;
    try { window.StudyTGroup && window.StudyTGroup.room && window.StudyTGroup.leave(); } catch (_) {}
    try { await c.auth.signOut({ scope: 'local' }); } catch (_) {}
    // Xoá dữ liệu cục bộ của tài khoản đã xoá trên máy này
    try {
      Object.keys(localStorage).filter(k => k.includes(m.id)).forEach(k => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch (_) {}
    document.body.classList.remove('authed', 'is-admin', 'ff-restricted');
    const box = document.createElement('div');
    box.className = 'stg-kick'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'stgKickT');
    box.innerHTML = '<div class="stg-card"><h3 id="stgKickT">Tài khoản đã bị xoá</h3><p>Quản trị viên đã xoá tài khoản này nên bạn đã được đăng xuất. Nếu đây là nhầm lẫn, hãy liên hệ quản trị viên.</p><button type="button">Về trang đăng nhập</button></div>';
    const st = document.createElement('style');
    st.textContent = '.stg-kick{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.6);backdrop-filter:blur(6px)}.stg-card{max-width:420px;width:100%;padding:26px 24px;border-radius:20px;background:#111;color:#f5f5f5;font:15px/1.55 system-ui,sans-serif;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)}html[data-theme=light] .stg-card{background:#fff;color:#111}.stg-card h3{margin:0 0 8px;font-size:20px}.stg-card p{margin:0 0 18px;opacity:.8}.stg-card button{width:100%;padding:12px 16px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:700;font-size:15px;cursor:pointer}';
    document.head.append(st); document.body.append(box);
    const go = () => { location.href = location.pathname; };
    box.querySelector('button').addEventListener('click', go);
    box.querySelector('button').focus();
    setTimeout(go, 15000);
  }

  // Lắng nghe tín hiệu tức thì từ trang quản trị
  function listen() {
    const c = client(), m = user();
    const want = c && m && authed() && typeof c.channel === 'function' ? m.id : '';
    if (want === chFor) return;
    if (ch) { try { c && c.removeChannel(ch); } catch (_) {} ch = null; }
    chFor = want;
    if (!want) return;
    try {
      ch = c.channel('studyt-account', { config: { broadcast: { self: false } } });
      ch.on('broadcast', { event: 'deleted' }, ({ payload }) => { if (payload && payload.id === chFor) check(true); });
      ch.subscribe();
    } catch (_) { ch = null; }
  }

  setInterval(() => { listen(); check(false); }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(true); });
  addEventListener('focus', () => check(false));
  addEventListener('online', () => check(true));
  window.StudyTGuard = { check: () => check(true) };
})();
