/* StudyT Plus — tiện ích bổ sung cho trang học viên (index.html).
   1) Đăng nhập: Enter để gửi, hiện/ẩn mật khẩu, cảnh báo Caps Lock.
   2) Quên mật khẩu tự phục vụ qua Gmail (Supabase resetPasswordForEmail).
   3) Đặt mật khẩu mới khi mở liên kết khôi phục từ Gmail.
   4) Lối vào "Sổ tay & thẻ nhớ" trên thanh điều hướng (mở không gian StudyT Premium).
   Chỉ dùng các biến toàn cục sẵn có: sb, authMode, auMsg, stuxGmail, STUDYT_ADMIN_EMAIL. */
(() => {
  'use strict';
  if (window.__studytPlus) return;
  window.__studytPlus = true;

  const $ = id => document.getElementById(id);
  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v;
      else if (k === 'hidden') n.hidden = !!v;
      else n.setAttribute(k, v);
    }
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const getSb = () => { try { return typeof sb !== 'undefined' ? sb : null; } catch (_) { return null; } };
  const isLoginMode = () => { try { return typeof authMode === 'undefined' || authMode !== 'reg'; } catch (_) { return true; } };
  const canonGmail = v => {
    const raw = String(v || '').trim().toLowerCase();
    try { if (typeof stuxGmail === 'function') return stuxGmail(raw) || raw; } catch (_) {}
    return raw;
  };
  const adminEmail = () => { try { return String(STUDYT_ADMIN_EMAIL || '').toLowerCase(); } catch (_) { return ''; } };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- 1) Form đăng nhập ---------- */
  function enhanceLogin() {
    const user = $('auUser'), pass = $('auPass'), go = $('auGo'), name = $('auName'), mail = $('auEmail');
    if (!pass || !go || pass.dataset.stplus) return;
    pass.dataset.stplus = '1';

    // Enter trong bất kỳ ô nào của form => bấm nút Đăng nhập / Tạo tài khoản
    [user, pass, name, mail].forEach(input => input && input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing && !go.disabled) { e.preventDefault(); go.click(); }
    }));

    // Hiện / ẩn mật khẩu
    const wrap = el('div', { class: 'stplus-pw' });
    pass.parentNode.insertBefore(wrap, pass);
    wrap.append(pass);
    const eye = el('button', { type: 'button', class: 'stplus-eye', 'aria-label': 'Hiện mật khẩu', title: 'Hiện mật khẩu', 'aria-pressed': 'false' }, '👁');
    eye.addEventListener('click', e => {
      e.preventDefault();
      const show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(show));
      const label = show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu';
      eye.setAttribute('aria-label', label); eye.title = label;
      pass.focus();
    });
    wrap.append(eye);

    // Cảnh báo Caps Lock
    const caps = el('small', { class: 'stplus-caps', hidden: true, 'aria-live': 'polite' }, '⇪ Caps Lock đang bật');
    wrap.after(caps);
    const capsCheck = e => { if (e.getModifierState) caps.hidden = !e.getModifierState('CapsLock'); };
    pass.addEventListener('keydown', capsCheck);
    pass.addEventListener('keyup', capsCheck);
    pass.addEventListener('blur', () => { caps.hidden = true; });

    // Liên kết "Quên mật khẩu?"
    const forgot = el('button', { type: 'button', class: 'stplus-link stplus-forgot' }, 'Quên mật khẩu?');
    forgot.addEventListener('click', () => openForgot(user && user.value));
    go.before(forgot);
    const sync = () => { forgot.hidden = !isLoginMode(); };
    ['tabLogin', 'tabReg'].forEach(id => $(id) && $(id).addEventListener('click', () => setTimeout(sync)));
    sync();
  }

  /* ---------- Hộp thoại dùng chung ---------- */
  function dialog(title, sub) {
    const back = el('div', { class: 'stplus-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const box = el('div', { class: 'stplus-box' });
    const close = el('button', { type: 'button', class: 'stplus-x', 'aria-label': 'Đóng' }, '×');
    const h = el('h3', {}, title);
    const p = el('p', { class: 'stplus-sub' }, sub || '');
    const msg = el('div', { class: 'stplus-msg', 'aria-live': 'polite' });
    box.append(close, h, p);
    back.append(box);
    const prevFocus = document.activeElement;
    const shut = () => { back.remove(); document.removeEventListener('keydown', onKey, true); if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (_) {} };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    close.addEventListener('click', shut);
    back.addEventListener('click', e => { if (e.target === back) shut(); });
    document.addEventListener('keydown', onKey, true);
    document.body.append(back);
    const say = (text, type = 'error') => { msg.textContent = text; msg.className = 'stplus-msg ' + (text ? 'show ' + type : ''); };
    return { back, box, msg, say, shut, finish: () => box.append(msg) };
  }

  function field(label, attrs) {
    const lab = el('label', { class: 'stplus-field' });
    const input = el('input', attrs);
    lab.append(el('span', {}, label), input);
    return { lab, input };
  }

  /* ---------- 2) Quên mật khẩu ---------- */
  const COOLDOWN_KEY = 'stplus_reset_last';
  function openForgot(prefill) {
    const d = dialog('Khôi phục mật khẩu', 'Nhập Gmail đã dùng để đăng ký. StudyT sẽ gửi liên kết đặt lại mật khẩu vào hộp thư của bạn.');
    const f = field('Gmail', { type: 'email', autocomplete: 'email', inputmode: 'email', autocapitalize: 'none', spellcheck: 'false', placeholder: 'tenban@gmail.com' });
    if (prefill && prefill.includes('@')) f.input.value = prefill.trim();
    const send = el('button', { type: 'button', class: 'primary full' }, 'Gửi liên kết khôi phục');
    const note = el('p', { class: 'stplus-note' }, 'Tài khoản cũ chỉ có tên đăng nhập (không có Gmail) vẫn cần liên hệ quản trị viên để được đặt lại mật khẩu.');
    d.box.append(f.lab, send);
    d.finish();
    d.box.append(note);
    f.input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send.click(); } });
    setTimeout(() => f.input.focus(), 30);

    send.addEventListener('click', async () => {
      const client = getSb();
      if (!client) { d.say('Chưa kết nối được máy chủ. Hãy tải lại trang và thử lại.'); return; }
      const email = canonGmail(f.input.value);
      if (!EMAIL_RE.test(email)) { d.say('Hãy nhập địa chỉ Gmail hợp lệ, ví dụ tenban@gmail.com.'); return; }
      if (email === adminEmail()) { d.say('Gmail quản trị vui lòng khôi phục mật khẩu tại trang quản trị / Supabase.'); return; }
      if (/@(studyt|quizmaster)\.app$/.test(email)) { d.say('Tài khoản dùng tên đăng nhập cũ không nhận được email. Hãy liên hệ quản trị viên.'); return; }
      let last = 0; try { last = +localStorage.getItem(COOLDOWN_KEY) || 0; } catch (_) {}
      const wait = Math.ceil((last + 60000 - Date.now()) / 1000);
      if (wait > 0) { d.say('Vui lòng đợi ' + wait + ' giây trước khi gửi lại.', 'info'); return; }
      send.disabled = true; d.say('Đang gửi…', 'info');
      try {
        const redirectTo = location.origin + location.pathname;
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
        if (error && !/user.*not.*found/i.test(error.message)) {
          if (/rate|seconds|too many/i.test(error.message)) throw new Error('Bạn đã yêu cầu quá nhiều lần. Hãy thử lại sau ít phút.');
          throw error;
        }
        try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch (_) {}
        // Không tiết lộ Gmail có tồn tại hay không.
        d.say('Nếu Gmail này đã có tài khoản StudyT, liên kết đặt lại mật khẩu đã được gửi. Hãy kiểm tra cả mục Thư rác / Quảng cáo. Liên kết chỉ dùng được một lần.', 'ok');
        send.textContent = 'Gửi lại';
      } catch (e) {
        d.say(String(e && e.message || 'Không gửi được email, vui lòng thử lại.'));
      } finally { send.disabled = false; }
    });
  }

  /* ---------- 3) Mở liên kết khôi phục từ Gmail ---------- */
  let recoveryShown = false;
  function hashParams() {
    const h = String(window.__stAuthHash || location.hash || '').replace(/^#/, '');
    try { return new URLSearchParams(h); } catch (_) { return new URLSearchParams(); }
  }
  async function waitSession(client, ms = 10000) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      try { const { data } = await client.auth.getSession(); if (data && data.session) return data.session; } catch (_) {}
      await new Promise(r => setTimeout(r, 400));
    }
    return null;
  }
  function openRecovery() {
    if (recoveryShown) return;
    recoveryShown = true;
    const d = dialog('Đặt mật khẩu mới', 'Bạn đang mở liên kết khôi phục mật khẩu. Hãy chọn mật khẩu mới cho tài khoản StudyT.');
    const p1 = field('Mật khẩu mới', { type: 'password', autocomplete: 'new-password', placeholder: 'ít nhất 8 ký tự' });
    const p2 = field('Nhập lại mật khẩu mới', { type: 'password', autocomplete: 'new-password' });
    const meter = el('div', { class: 'stplus-strength' }); const bar = el('i'); meter.append(bar);
    const hint = el('small', { class: 'stplus-note' }, 'Nên dùng ít nhất 8 ký tự, có chữ hoa, chữ thường và số.');
    const save = el('button', { type: 'button', class: 'primary full' }, 'Lưu mật khẩu mới');
    d.box.append(p1.lab, meter, hint, p2.lab, save);
    d.finish();
    p1.input.addEventListener('input', () => {
      const v = p1.input.value; let s = 0;
      if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^\w\s]/.test(v)) s++;
      bar.style.width = (s / 5 * 100) + '%'; bar.dataset.s = String(Math.min(4, s));
    });
    [p1.input, p2.input].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); save.click(); } }));
    setTimeout(() => p1.input.focus(), 30);
    save.addEventListener('click', async () => {
      const a = p1.input.value, b = p2.input.value;
      if (a.length < 8) { d.say('Mật khẩu mới cần ít nhất 8 ký tự.'); return; }
      if (a !== b) { d.say('Hai mật khẩu chưa khớp nhau.'); return; }
      if (/^studyt123$/i.test(a)) { d.say('Hãy chọn mật khẩu khác mật khẩu mặc định.'); return; }
      const client = getSb();
      if (!client) { d.say('Chưa kết nối được máy chủ. Hãy tải lại trang.'); return; }
      save.disabled = true; d.say('Đang lưu…', 'info');
      try {
        const session = await waitSession(client);
        if (!session) throw new Error('Liên kết khôi phục đã hết hạn hoặc đã được dùng. Hãy yêu cầu gửi liên kết mới.');
        const { error } = await client.auth.updateUser({ password: a });
        if (error) throw error;
        d.say('Đã đổi mật khẩu thành công. Từ nay hãy đăng nhập bằng mật khẩu mới.', 'ok');
        save.textContent = 'Xong';
        save.disabled = false;
        save.onclick = () => d.shut();
        try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
        return;
      } catch (e) {
        const m = String(e && e.message || '');
        d.say(/different from the old|same/i.test(m) ? 'Mật khẩu mới phải khác mật khẩu cũ.' : /weak|short|least/i.test(m) ? 'Mật khẩu quá yếu theo cấu hình máy chủ. Hãy chọn mật khẩu dài và phức tạp hơn.' : (m || 'Không đổi được mật khẩu, vui lòng thử lại.'));
      }
      save.disabled = false;
    });
  }
  function recoveryError() {
    const q = hashParams();
    if (!q.get('error') && !q.get('error_code')) return;
    const code = q.get('error_code') || q.get('error');
    const d = dialog('Liên kết không còn hiệu lực', code === 'otp_expired'
      ? 'Liên kết khôi phục đã hết hạn hoặc đã được dùng. Hãy yêu cầu gửi liên kết mới.'
      : 'Không xác thực được liên kết: ' + (q.get('error_description') || code).replace(/\+/g, ' '));
    const again = el('button', { type: 'button', class: 'primary full' }, 'Gửi liên kết mới');
    again.addEventListener('click', () => { d.shut(); openForgot(); });
    d.box.append(again); d.finish();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
  }
  function watchRecovery() {
    if (window.__stRecovery) openRecovery();
    else recoveryError();
    const hook = () => {
      const client = getSb();
      if (!client) return false;
      try { client.auth.onAuthStateChange(evt => { if (evt === 'PASSWORD_RECOVERY') openRecovery(); }); } catch (_) {}
      return true;
    };
    if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 40) clearInterval(t); }, 250); }
  }

  /* ---------- 4) Lối vào Sổ tay & thẻ nhớ ---------- */
  function addNavEntry() {
    const nav = $('homeTabs');
    if (!nav || nav.querySelector('[data-stplus="pro"]') || !window.StudyTPro) return !!nav;
    const icon = (window.StudyTUI && typeof window.StudyTUI.icon === 'function') ? window.StudyTUI.icon('book') : '📒';
    const b = el('button', { type: 'button', 'data-stplus': 'pro', 'aria-label': 'Không gian tự học', title: 'Sổ tay, thẻ nhớ, Pomodoro và tiến độ (Ctrl+Shift+P)' });
    b.innerHTML = '<span class="ic">' + icon + '</span><span>Không gian tự học</span>';
    b.addEventListener('click', e => { e.stopPropagation(); window.StudyTPro.open('today'); });
    const anchor = nav.querySelector('button[data-p="st"]') || nav.querySelector('.study-settings-heading');
    if (anchor && anchor.parentNode === nav) nav.insertBefore(b, anchor); else nav.append(b);
    return true;
  }

  function init() {
    try { enhanceLogin(); } catch (e) { console.warn('[StudyT+] login', e); }
    try { watchRecovery(); } catch (e) { console.warn('[StudyT+] recovery', e); }
    // v67: lối vào riêng đã gộp vào mục "Không gian tự học" có sẵn (study-room.js), không thêm nút trùng.
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.StudyTPlus = { openForgot, openRecovery };
})();
