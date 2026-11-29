(() => {
  const planner = location.pathname.startsWith('/course-registration');
  const admin = document.body.dataset.studytEnrollment === 'admin';
  const phases = {
    unconfigured: 'Quản trị viên chưa đặt thời gian đăng ký.',
    upcoming: 'Chưa tới giờ mở đăng ký.',
    open: 'Đang mở đăng ký.',
    closed: 'Đã đóng đăng ký. Thời khóa biểu đã chốt.'
  };
  const date = new Intl.DateTimeFormat('vi-VN', { dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh' });
  const localInput = new Intl.DateTimeFormat('sv-SE', { dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh' });
  const day = n => n === 8 ? 'Chủ nhật' : 'Thứ ' + n;
  const el = (tag, text, className) => {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (className) item.className = className;
    return item;
  };
  const button = (text, action) => {
    const item = el('button', text, 'enrollment-button');
    item.type = 'button';
    item.onclick = action;
    return item;
  };
  let standalone, plannerContext, current, pending = false, revision = 0;
  const client = () => planner ? standalone : (typeof sb !== 'undefined' ? sb : null);
  const rpc = async (name, args) => {
    const { data, error } = await client().rpc('studyt_' + name, args);
    if (error) throw error;
    return data;
  };
  const errorText = error => error.code === 'PGRST202'
    ? 'Chưa cài đặt cơ sở dữ liệu đăng ký học phần.'
    : error.message || 'Không tải được thông tin đăng ký.';
  const panel = el('section', null, 'enrollment-panel');
  const status = el('p', 'Đang tải thông tin đăng ký…');
  status.setAttribute('role','status');
  panel.append(el('h2', admin ? 'Thời gian đăng ký học phần' : 'Thời khóa biểu'), status);
  const content = el('div');
  panel.append(content);
  const payment = el('dialog', null, 'enrollment-panel enrollment-payment');
  const paymentStatus = el('p');
  paymentStatus.setAttribute('role', 'status');
  const setStatus = data => {
    current = data;
    status.textContent = phases[data.phase];
    if (data.opensAt) status.textContent += ' ' + date.format(new Date(data.opensAt)) + ' → ' + date.format(new Date(data.closesAt)) + ' (giờ Việt Nam).';
  };
  function renderSchedule(data) {
    content.replaceChildren();
    if (data.payment === 'unpaid') {
      content.append(el('p', 'Thời khóa biểu đã được xóa theo xác nhận chưa thanh toán.'));
      return;
    }
    if (!data.courses.length) {
      content.append(el('p', 'Chưa có lớp nào được lưu vào thời khóa biểu.'));
      return;
    }
    content.append(el('p', 'Đã lưu lúc ' + date.format(new Date(data.submittedAt)) +
      (data.payment === 'paid' ? ' · Đã xác nhận thanh toán.' : '.')));
    if (data.paymentDue) content.append(button('Xác nhận học phí', () => {
      paymentStatus.textContent = '';
      if (!payment.open) payment.showModal();
    }));
    for (const course of data.courses) {
      const card = el('article', null, 'enrollment-course');
      card.append(el('h3', course.name), el('p', course.id + ' · ' + course.credits + ' tín chỉ'));
      for (const session of course.sessions) {
        const line = [day(session.day), 'Tiết ' + session.from + '–' + session.to, session.room, session.teacherName,
          'Tuần ' + session.weeks.join(', ')].filter(Boolean).join(' · ');
        card.append(el('p', line));
      }
      content.append(card);
    }
  }
  function renderAdmin(data) {
    if (content.querySelector('form') && ['unconfigured','upcoming'].includes(data.phase)) return;
    content.replaceChildren();
    if (!['unconfigured','upcoming'].includes(data.phase)) {
      content.append(el('p', 'Mốc thời gian được khóa từ lúc đợt đăng ký bắt đầu.'));
      return;
    }
    const form = el('form');
    const makeDate = (label, value) => {
      const wrap = el('label', label);
      const input = el('input');
      input.type = 'datetime-local';
      input.required = true;
      if (value) input.value = localInput.format(new Date(value)).replace(' ','T');
      wrap.append(input);
      form.append(wrap);
      return input;
    };
    const opens = makeDate('Thời gian mở (giờ Việt Nam)', data.opensAt);
    const closes = makeDate('Thời gian đóng (giờ Việt Nam)', data.closesAt);
    const save = el('button', 'Lưu thời gian', 'enrollment-button');
    save.type = 'submit';
    form.append(save);
    form.onsubmit = async event => {
      event.preventDefault();
      save.disabled = true;
      ++revision;
      try {
        const next = await rpc('set_registration_window', {p_opens: opens.value + ':00+07:00', p_closes: closes.value + ':00+07:00'});
        setStatus(next);
        status.textContent = 'Đã lưu. ' + status.textContent;
        if (!['unconfigured','upcoming'].includes(next.phase)) renderAdmin(next);
      } catch (error) { status.textContent = errorText(error); }
      finally { save.disabled = false; }
    };
    content.append(form);
  }
  function draftIds() {
    try {
      const ids = JSON.parse(localStorage.getItem(plannerContext?.draftKey || 'huit.selection.studyt.guest') || '[]');
      return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
    } catch { return []; }
  }
  const plannerControls = el('section', null, 'enrollment-panel enrollment-planner');
  const plannerStatus = el('p','Đang tải trạng thái đăng ký…');
  plannerStatus.setAttribute('role','status');
  const submit = button('Lưu đăng ký', async () => {
    const ids = draftIds();
    if (!ids.length && !confirm('Danh sách đang trống. Xóa các lớp đã lưu trong đợt này?')) return;
    if (pending || current?.phase !== 'open') return;
    pending = true;
    submit.disabled = true;
    ++revision;
    try {
      const session = (await client().auth.getSession()).data.session;
      if (session?.user?.id !== plannerContext?.uid || !session) throw Error('Tài khoản đã thay đổi. Hãy tải lại trang.');
      const data = await rpc('submit_registration', {p_ids:ids});
      setStatus(data);
      showPlanner(data);
      plannerStatus.textContent = 'Đã lưu ' + data.courses.length + ' lớp vào Thời khóa biểu StudyT.';
    } catch (error) {plannerStatus.textContent = errorText(error);}
    finally { pending = false; submit.disabled = current?.phase !== 'open'; }
  });
  submit.disabled = true;
  const back = el('a','Về StudyT');
  back.href = '/index.html';
  plannerControls.append(plannerStatus, submit, back);
  function showPlanner(data) {
    submit.disabled = data.phase !== 'open' || pending;
    plannerStatus.textContent = status.textContent + ' ' +
      (data.phase === 'open' ? 'Chọn lớp bên dưới rồi bấm Lưu đăng ký. ' : 'Các thay đổi trong công cụ chỉ là bản nháp. ') +
      'Đã lưu ' + data.courses.length + ' lớp trên StudyT.';
  }
  async function answer(paid) {
    if (!paid && !confirm('Xóa toàn bộ thời khóa biểu của đợt đăng ký này?')) return;
    if (pending) return;
    pending = true;
    ++revision;
    payment.querySelectorAll('button').forEach(item => item.disabled = true);
    try {
      const data = await rpc('confirm_registration_payment', {p_paid:paid});
      setStatus(data);
      renderSchedule(data);
      payment.close();
    } catch (error) { paymentStatus.textContent = errorText(error); }
    finally { pending = false; payment.querySelectorAll('button').forEach(item => item.disabled = false); }
  }
  payment.append(el('h2','Bạn đã thanh toán học phí chưa?'),
    el('p','Đây là xác nhận của bạn. Nếu chọn Chưa thanh toán, thời khóa biểu của đợt này sẽ bị xóa.'),
    paymentStatus, button('Đã thanh toán', () => answer(true)), button('Chưa thanh toán', () => answer(false)),
    button('Để sau', () => payment.close()));
  payment.setAttribute('aria-label','Xác nhận thanh toán học phí');
  let asked = false, lastUser = null;
  async function refresh() {
    const request = ++revision;
    if (pending) return;
    const account = planner ? (await client()?.auth.getSession())?.data?.session?.user : (typeof me !== 'undefined' ? me : null);
    if (request !== revision) return;
    if (planner && account && account.id !== plannerContext?.uid) {
      plannerStatus.textContent = 'Tài khoản đã thay đổi. Hãy tải lại trang để dùng đúng bản nháp.';
      submit.disabled = true;
      return;
    }
    if (!account) {
      current = null;
      if (planner) { plannerStatus.textContent = 'Hãy đăng nhập StudyT để lưu đăng ký.'; submit.disabled = true; }
      else { status.textContent = 'Hãy đăng nhập để xem thời khóa biểu.'; content.replaceChildren(); if (payment.open) payment.close(); }
      lastUser = null;
      asked = false;
      return;
    }
    if (account.id !== lastUser) { asked = false; lastUser = account.id; if (payment.open) payment.close(); }
    try {
      const data = await rpc('registration_status');
      if (request !== revision) return;
      setStatus(data);
      if (planner) showPlanner(data);
      else if (admin) renderAdmin(data);
      else {
        renderSchedule(data);
        if (!data.paymentDue && payment.open) payment.close();
        if (data.paymentDue && !asked && document.visibilityState === 'visible' && !document.body.classList.contains('ff-restricted')) {
          asked = true;
          paymentStatus.textContent = '';
          payment.showModal();
        }
      }
    } catch (error) {
      if (request !== revision) return;
      status.textContent = errorText(error);
      if (planner) { plannerStatus.textContent = status.textContent; submit.disabled = true; }
    }
  }
  if (planner) {
    document.body.prepend(plannerControls);
    window.studyTPlannerReady?.then(context => {
      plannerContext = context;
      standalone = context.client;
      refresh();
      standalone.auth.onAuthStateChange(() => setTimeout(refresh, 0));
    }).catch(error => { plannerStatus.textContent = errorText(error); });
  } else {
    const sidebar = document.querySelector('#homeTabs');
    const landing = document.querySelector('#landingView');
    if (!sidebar || !landing) return;
    const pane = el('div', null, 'home-pane');
    const key = admin ? 'registration-admin' : 'timetable';
    pane.dataset.pane = key;
    pane.append(panel);
    landing.append(pane);
    const nav = el('button');
    nav.type = 'button';
    nav.dataset.p = key;
    nav.setAttribute('aria-label', admin ? 'Thời gian đăng ký' : 'Thời khóa biểu');
    nav.append(el('span', admin ? '⏱️' : '🗓️','ic'), el('span', admin ? 'Thời gian đăng ký' : 'Thời khóa biểu'));
    (admin ? sidebar : sidebar.querySelector('.nv-subs') || sidebar).append(nav);
    nav.addEventListener('click', () => setTimeout(refresh, 0));
    document.body.append(payment);
    new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 30000);
  refresh();
})();
