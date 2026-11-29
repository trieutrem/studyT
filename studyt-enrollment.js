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
  const panel = el('section', null, 'enrollment-panel' + (admin ? ' enrollment-admin' : ''));
  const status = el('p', 'Đang tải thông tin đăng ký…');
  status.setAttribute('role','status');
  status.className = 'enrollment-status';
  if (admin) {
    const heading = el('header', null, 'enrollment-admin-head');
    heading.append(el('span', '◷', 'enrollment-admin-clock'), el('h2', 'Thời gian đăng ký học phần'));
    panel.append(heading);
  } else panel.append(el('h2', 'Thời khóa biểu'));
  panel.append(status);
  const content = el('div');
  panel.append(content);
  const payment = el('dialog', null, 'enrollment-panel enrollment-payment');
  const paymentStatus = el('p');
  paymentStatus.setAttribute('role', 'status');
  const setStatus = data => {
    current = data;
    if (admin) document.dispatchEvent(new CustomEvent('studyt-registration-phase', {detail:data.phase}));
    status.textContent = admin || planner ? phases[data.phase] : '';
    if ((admin || planner) && data.opensAt) status.textContent += ' ' + date.format(new Date(data.opensAt)) + ' → ' + date.format(new Date(data.closesAt)) + ' (giờ Việt Nam).';
  };
  let scheduleWeek = null;
  let scheduleSignature = '';
  function renderSchedule(data) {
    const signature = JSON.stringify([data.courses, data.payment, data.paymentDue, data.submittedAt]);
    if (scheduleSignature === signature) return;
    scheduleSignature = signature;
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
    const meetings = data.courses.flatMap(course =>
      course.sessions.map(session => ({ course, session })));
    const weeks = meetings.flatMap(({ session }) => session.weeks);
    if (!weeks.length) {
      content.append(el('p', 'Các lớp đã lưu chưa có buổi học trong dữ liệu.'));
      return;
    }
    const first = Math.min(...weeks);
    const last = Math.max(...weeks);
    if (scheduleWeek === null || scheduleWeek < first || scheduleWeek > last) scheduleWeek = first;
    const controls = el('label', 'Tuần học', 'enrollment-week-picker');
    const picker = el('select');
    for (let week = first; week <= last; week++) {
      const option = el('option', 'Tuần ' + week);
      option.value = String(week);
      picker.append(option);
    }
    picker.value = String(scheduleWeek);
    controls.append(picker);
    const display = el('div', null, 'enrollment-timetable-scroll');
    display.tabIndex = 0;
    display.setAttribute('role', 'region');
    display.setAttribute('aria-label', 'Lưới thời khóa biểu');
    content.append(controls, display);
    function drawWeek() {
      display.replaceChildren();
      const active = meetings.filter(({ session }) => session.weeks.includes(scheduleWeek));
      if (!active.length) {
        display.append(el('p', 'Tuần này không có buổi học.'));
        return;
      }
      const start = Math.min(...active.map(({ session }) => session.from));
      const end = Math.max(...active.map(({ session }) => session.to));
      const grid = el('div', null, 'enrollment-timetable');
      const place = (node, dayColumn, row, span = 1) => {
        node.style.gridColumn = dayColumn;
        node.style.gridRow = row + ' / span ' + span;
        grid.append(node);
      };
      place(el('strong', 'Tiết', 'enrollment-time-heading'), 1, 1);
      for (let weekday = 2; weekday <= 8; weekday++) {
        place(el('strong', day(weekday), 'enrollment-time-heading'), weekday, 1);
      }
      for (let period = start; period <= end; period++) {
        const row = period - start + 2;
        place(el('strong', String(period), 'enrollment-time-heading'), 1, row);
        for (let weekday = 2; weekday <= 8; weekday++) {
          place(el('div', null, 'enrollment-time-cell'), weekday, row);
        }
      }
      active.sort((a,b) => a.session.day - b.session.day || a.session.from - b.session.from);
      for (const { course, session } of active) {
        const event = el('article', null, 'enrollment-time-event');
        event.append(el('strong', course.name), el('small', course.id),
          el('small', day(session.day) + ' · Tiết ' + session.from + '–' + session.to));
        if (session.room) event.append(el('small', session.room));
        if (session.teacherName) event.append(el('small', session.teacherName));
        place(event, session.day, session.from - start + 2, session.to - session.from + 1);
      }
      display.append(grid);
    }
    picker.onchange = () => { scheduleWeek = Number(picker.value); drawWeek(); };
    drawWeek();
  }
  function renderAdmin(data) {
    if (content.querySelector('form') && ['unconfigured','upcoming'].includes(data.phase)) return;
    content.replaceChildren();
    const milestones = el('div', null, 'enrollment-milestones');
    for (const [label, value] of [['Mở đăng ký', data.opensAt], ['Chốt thời khóa biểu', data.closesAt], ['Xác nhận học phí', data.paymentAt]]) {
      const tile = el('div', null, 'enrollment-milestone');
      tile.append(el('span', label), el('strong', value ? date.format(new Date(value)) : 'Chưa đặt'));
      milestones.append(tile);
    }
    content.append(milestones);
    if (!['unconfigured','upcoming'].includes(data.phase)) {
      content.append(el('p', 'Mốc thời gian được khóa từ lúc đợt đăng ký bắt đầu.'));
      return;
    }
    const form = el('form', null, 'enrollment-window-form');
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
    form.append(el('p', 'Sau giờ đóng, lịch được chốt. Câu hỏi xác nhận học phí xuất hiện sau 7 ngày.'), save);
    form.onsubmit = async event => {
      event.preventDefault();
      if (closes.value <= opens.value) {
        status.textContent = 'Giờ đóng phải sau giờ mở.';
        closes.focus();
        return;
      }
      save.disabled = true;
      ++revision;
      try {
        const next = await rpc('set_registration_window', {p_opens: opens.value + ':00+07:00', p_closes: closes.value + ':00+07:00'});
        setStatus(next);
        status.textContent = 'Đã lưu. ' + status.textContent;
        form.remove();
        renderAdmin(next);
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
  const plannerStatus = el('p', '', 'enrollment-toast');
  plannerStatus.setAttribute('role','status');
  plannerStatus.hidden = true;
  let toastTimer;
  const notifyPlanner = message => {
    clearTimeout(toastTimer);
    plannerStatus.textContent = message;
    plannerStatus.hidden = false;
    toastTimer = setTimeout(() => { plannerStatus.hidden = true; }, 5500);
  };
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
      notifyPlanner('Đã lưu ' + data.courses.length + ' lớp vào Thời khóa biểu StudyT.');
    } catch (error) {notifyPlanner(errorText(error));}
    finally { pending = false; submit.disabled = current?.phase !== 'open'; }
  });
  submit.disabled = true;
  submit.classList.add('enrollment-save');
  const back = el('a','←','enrollment-back');
  back.href = '/index.html';
  back.title = 'Về Trang chủ';
  back.setAttribute('aria-label',back.title);
  function showPlanner(data) {
    submit.disabled = data.phase !== 'open' || pending;
    submit.title = phases[data.phase];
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
      submit.title = 'Tài khoản đã thay đổi. Hãy tải lại trang để dùng đúng bản nháp.';
      submit.disabled = true;
      return;
    }
    if (!account) {
      scheduleSignature = '';
      scheduleWeek = null;
      current = null;
      if (planner) { submit.title = 'Hãy đăng nhập StudyT để lưu đăng ký.'; submit.disabled = true; }
      else { status.textContent = 'Hãy đăng nhập để xem thời khóa biểu.'; content.replaceChildren(); if (payment.open) payment.close(); }
      lastUser = null;
      asked = false;
      return;
    }
    if (account.id !== lastUser) {
      asked = false;
      lastUser = account.id;
      scheduleSignature = '';
      scheduleWeek = null;
      if (!admin && !planner) content.replaceChildren();
      if (payment.open) payment.close();
    }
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
      if (planner) { submit.title = status.textContent; submit.disabled = true; }
    }
  }
  if (planner) {
    document.body.append(plannerStatus);
    const mountPlannerNav = () => {
      const header = document.querySelector('#root .topbar');
      const nav = header?.querySelector('.main-nav');
      if (!nav) return;
      if (submit.parentNode !== nav) nav.append(submit);
      if (back.parentNode !== header) header.prepend(back);
    };
    new MutationObserver(mountPlannerNav).observe(document.querySelector('#root'), { childList:true, subtree:true });
    mountPlannerNav();
    window.studyTPlannerReady?.then(context => {
      plannerContext = context;
      standalone = context.client;
      refresh();
      standalone.auth.onAuthStateChange(() => setTimeout(refresh, 0));
    }).catch(error => { submit.title = errorText(error); });
  } else {
    const sidebar = document.querySelector('#homeTabs');
    const landing = document.querySelector('#landingView');
    if (!sidebar || !landing) return;
    const pane = el('div', null, 'home-pane');
    const key = admin ? 'registration-admin' : 'timetable';
    pane.dataset.pane = key;
    pane.append(panel);
    if (admin) pane.append(el('section', null, 'enrollment-panel enrollment-admin study-course-admin'));
    landing.append(pane);
    const nav = el('button');
    nav.type = 'button';
    nav.dataset.p = key;
    nav.setAttribute('aria-label', admin ? 'Quản lý học phần' : 'Thời khóa biểu');
    nav.append(el('span', admin ? '⏱️' : '🗓️','ic'), el('span', admin ? 'Quản lý học phần' : 'Thời khóa biểu'));
    (admin ? sidebar.querySelector('.study-admin-learning-items') || sidebar : sidebar.querySelector('.nv-subs') || sidebar).append(nav);
    nav.addEventListener('click', () => setTimeout(refresh, 0));
    document.body.append(payment);
    new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 30000);
  refresh();
})();
