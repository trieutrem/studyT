(() => {
  const t=window.StudyTLanguage.t;
  const planner = location.pathname.startsWith('/course-registration');
  const plannerMode = new URLSearchParams(location.search).get('mode');
  const liveRegistration = planner && plannerMode==='live';
  const simulation = planner && plannerMode==='simulation';
  const embeddedSimulation = simulation && window.parent!==window;
  function showLiveCatalog(open) {
    if(!liveRegistration) return;
    document.getElementById('root').style.display=open?'block':'none';
    document.getElementById('planner-closed').hidden=open;
    if(!open && window.parent!==window)parent.postMessage({type:'studyt-registration-closed'},location.origin);
  }
  const admin = document.body.dataset.studytEnrollment === 'admin';
  const phases = {
    unconfigured: 'Quản trị viên chưa đặt thời gian đăng ký.',
    ineligible: 'Hiện chưa có đợt đăng ký dành cho khóa và khoa của bạn. Hãy kiểm tra Lớp và Khoa trong hồ sơ kê khai.',
    upcoming: 'Chưa tới giờ mở đăng ký.',
    open: 'Đang mở đăng ký.',
    closed: 'Đã đóng đăng ký. Thời khóa biểu đã chốt.'
  };
  const date = new Intl.DateTimeFormat('vi-VN', { dateStyle:'short', timeStyle:'short', timeZone:'Asia/Ho_Chi_Minh' });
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
  } else panel.append(el('h2', 'THỜI KHÓA BIỂU', 'enrollment-timetable-title'));
  panel.append(status);
  const content = el('div');
  panel.append(content);
  const payment = el('dialog', null, 'enrollment-panel enrollment-payment');
  const paymentStatus = el('p');
  paymentStatus.setAttribute('role', 'status');
  const setStatus = data => {
    current = data;
    if (admin) document.dispatchEvent(new CustomEvent('studyt-registration-phase', {detail:data.catalogLocked === undefined ? data.phase : (data.catalogLocked ? 'open' : 'unconfigured')}));
    status.textContent = admin || planner ? phases[data.phase] : '';
    if (planner && data.roundId) status.textContent += ' ' + data.cohort + ' · ' + data.major + ' · ' + data.academicYear + '–' + (data.academicYear + 1) + '.';
    if ((admin || planner) && data.opensAt) status.textContent += ' ' + date.format(new Date(data.opensAt)) + ' → ' + date.format(new Date(data.closesAt)) + ' (giờ Việt Nam).';
  };
  let scheduleWeek = null;
  let scheduleFilter = 'all';
  let scheduleSignature = '';
  let scheduleInfo, infoRequest;
  const dayMs = 86400000;
  const shortDate = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'2-digit',month:'2-digit',year:'numeric'});
  const examClock = new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});
  function vietnamDay(value) {
    return Math.floor((Date.parse(value) + 7*3600000)/dayMs);
  }
  const types = {theory:'Lý thuyết',practice:'Thực hành (gồm LT + TH)',online:'Học online',exam:'Lịch thi StudyT'};
  async function loadScheduleInfo() {
    let data;
    try { data = (await rpc('course_settings_read',{p_revision:null}))?.dataset; } catch {}
    if (!data) {
      const result = await fetch('./course-registration/timetable.json');
      if (!result.ok) throw Error('Không tải được ngày bắt đầu học kỳ.');
      data = await result.json();
    }
    const { scheduleKind } = await import('./studyt-course-parser.js');
    return { start:Date.parse(data.semesterStart)/dayMs, courses:new Map(data.courses.map(c=>[c.id,c])), scheduleKind };
  }
  function renderSchedule(data) {
    const publishedExams = typeof exams === 'undefined' ? [] : exams
      .filter(exam => exam.published && Number.isFinite(Date.parse(exam.start_at)));
    const signature = JSON.stringify([data.courses, data.payment, data.paymentDue, data.submittedAt, data.semesterStart, publishedExams, Boolean(scheduleInfo)]);
    if (scheduleSignature === signature) return;
    scheduleSignature = signature;
    content.replaceChildren();
    if (!data.courses.length && !publishedExams.length) {
      content.append(el('p', data.payment === 'unpaid' ? 'Thời khóa biểu đã được xóa theo xác nhận chưa thanh toán.' : 'Chưa có lớp nào được lưu vào thời khóa biểu.'));
      return;
    }
    if (!scheduleInfo) {
      content.append(el('p','Đang chuẩn bị lưới thời khóa biểu…'));
      if (!infoRequest) infoRequest = loadScheduleInfo().then(info => {
        scheduleInfo = info;
        if (current) renderSchedule(current);
      }).catch(error => {
        if (content.firstElementChild) content.firstElementChild.textContent = error.message;
        scheduleSignature = '';
      }).finally(() => { infoRequest = null; });
      return;
    }
    if (data.courses.length && data.submittedAt) content.append(el('p', 'Đã lưu lúc ' + date.format(new Date(data.submittedAt)) +
      (data.payment === 'paid' ? ' · Đã xác nhận thanh toán.' : '.'), 'enrollment-schedule-note'));
    if (data.paymentDue) content.append(button('Xác nhận học phí', () => {
      paymentStatus.textContent = '';
      if (!payment.open) payment.showModal();
    }));
    const semesterStart = data.semesterStart ? Date.parse(data.semesterStart) / dayMs : scheduleInfo.start;
    const meetings = data.courses.flatMap(course => course.sessions.map(session => ({course,session})));
    const examDays = publishedExams.map(exam => {
      const dayIndex = vietnamDay(exam.start_at);
      const offset = dayIndex - semesterStart;
      return { exam, day:((offset % 7 + 7) % 7)+2, week:Math.floor(offset/7)+1, dayIndex };
    });
    const weeks = [...meetings.flatMap(({session}) => session.weeks), ...examDays.map(item=>item.week)];
    if (!weeks.length) { content.append(el('p','Chưa có buổi học trong dữ liệu.')); return; }
    const first = Math.min(...weeks), last = Math.max(...weeks);
    const weekDate = week => shortDate.format(new Date((semesterStart+(week-1)*7)*dayMs));
    const weekLabel = week => (week > 0 ? 'Tuần '+week : 'Trước học kỳ')+' · '+weekDate(week);
    if (scheduleWeek === null || scheduleWeek < first || scheduleWeek > last) scheduleWeek = weeks.some(week => week > 0) ? Math.min(...weeks.filter(week => week > 0)) : first;
    const toolbar = el('div',null,'enrollment-schedule-tools');
    const weekControls = el('div',null,'enrollment-week-picker');
    const previous = button('‹',() => setWeek(scheduleWeek-1));
    const next = button('›',() => setWeek(scheduleWeek+1));
    previous.setAttribute('aria-label','Tuần trước');
    next.setAttribute('aria-label','Tuần sau');
    const picker = el('select');
    picker.setAttribute('aria-label','Chọn tuần');
    for (let week = first; week <= last; week++) {
      const option = el('option',weekLabel(week));
      option.value = String(week);
      picker.append(option);
    }
    weekControls.append(previous,picker,next);
    const filter = el('select');
    filter.setAttribute('aria-label','Hiện loại lịch');
    for (const [value,label] of [['all','Tất cả'],['classes','Lịch học'],['exams','Lịch thi']]) {
      const option=el('option',label);
      option.value=value;
      filter.append(option);
    }
    filter.value=scheduleFilter;
    const display = el('div',null,'enrollment-timetable-scroll');
    display.tabIndex=0;
    display.setAttribute('role','region');
    display.setAttribute('aria-label','Lưới thời khóa biểu');
    const legend = el('div',null,'enrollment-time-legend');
    for (const [kind,label] of Object.entries(types)) legend.append(el('span',label,'schedule-kind-'+kind));
    const print = button('In lịch', () => printSchedule(display,legend,weekLabel(scheduleWeek)));
    print.classList.add('enrollment-print');
    print.insertAdjacentHTML('afterbegin', window.StudyTUI.icon('printer'));
    const expand = button('⛶', async () => {
      if (document.fullscreenElement === panel) { await document.exitFullscreen(); return; }
      if (panel.classList.contains('enrollment-expanded')) {
        panel.classList.remove('enrollment-expanded');
        document.body.classList.remove('enrollment-expanded-body');
        return;
      }
      try {
        if (!panel.requestFullscreen) throw Error('Fullscreen unavailable');
        await panel.requestFullscreen();
      } catch {
        panel.classList.add('enrollment-expanded');
        document.body.classList.add('enrollment-expanded-body');
      }
    });
    expand.classList.add('enrollment-expand-button');
    expand.title='Mở rộng lịch';
    expand.setAttribute('aria-label','Mở rộng hoặc thu nhỏ lịch');
    toolbar.append(weekControls,filter,print,expand);
    content.append(toolbar,display,legend);
    try { localStorage.setItem('st_sched_' + (typeof me !== 'undefined' && me ? me.id : ''), JSON.stringify({ at: Date.now(), start: semesterStart, items: meetings.map(({ course, session }) => ({ name: course.name, day: session.day, from: session.from, to: session.to, weeks: session.weeks })) })); } catch {}
    function drawWeek() {
      display.replaceChildren();
      const active = scheduleFilter === 'exams' ? [] : meetings.filter(({session})=>session.weeks.includes(scheduleWeek));
      const activeExams = scheduleFilter === 'classes' ? [] : examDays.filter(item=>item.week===scheduleWeek);
      if (!active.length && !activeExams.length) {
        display.append(el('p',scheduleFilter==='exams'?'Tuần này không có lịch thi StudyT.':scheduleFilter==='classes'?'Tuần này không có buổi học.':'Tuần này không có buổi học hoặc lịch thi.'));
        return;
      }
      const start = active.length ? Math.min(...active.map(({session})=>session.from)) : 1;
      const end = active.length ? Math.max(...active.map(({session})=>session.to)) : 0;
      const grid = el('div',null,'enrollment-timetable');
      const place = (node, column, row, span=1) => {
        node.style.gridColumn=column;
        node.style.gridRow=row+' / span '+span;
        grid.append(node);
      };
      function gridRow(row,label) {
        place(el('strong',label,'enrollment-time-heading'),1,row);
        for(let weekday=2;weekday<=8;weekday++) place(el('div',null,'enrollment-time-cell'),weekday,row);
      }
      place(el('strong','Tiết','enrollment-time-heading'),1,1);
      for(let weekday=2;weekday<=8;weekday++) {
        const header=el('strong',day(weekday),'enrollment-time-heading');
        header.append(el('small',shortDate.format(new Date((semesterStart+(scheduleWeek-1)*7+weekday-2)*dayMs)).slice(0,5)));
        place(header,weekday,1);
      }
      for(let period=start;period<=end;period++) gridRow(period-start+2,String(period));
      for(const {course,session} of active.sort((a,b)=>a.session.day-b.session.day||a.session.from-b.session.from)) {
        const source=semesterStart === scheduleInfo.start ? scheduleInfo.courses.get(course.id)||course : course;
        const kind=scheduleInfo.scheduleKind(source,session);
        const event=el('article',null,'enrollment-time-event schedule-kind-'+kind);
        event.append(el('strong',course.name),el('small',course.id),el('small','Tiết '+session.from+'–'+session.to));
        if(session.room) event.append(el('small',session.room));
        if(session.teacherName) event.append(el('small',session.teacherName));
        place(event,session.day,session.from-start+2,session.to-session.from+1);
      }
      if(activeExams.length) {
        const row=end-start+3;
        gridRow(row,'Thi');
        for(let weekday=2;weekday<=8;weekday++){
          const examsToday=activeExams.filter(item=>item.day===weekday).sort((a,b)=>Date.parse(a.exam.start_at)-Date.parse(b.exam.start_at));
          if(!examsToday.length) continue;
          const slot=el('div',null,'enrollment-exam-stack');
          for(const {exam,dayIndex} of examsToday) {
            const event=el('article',null,'enrollment-time-event schedule-kind-exam');
            const startTime=examClock.format(new Date(exam.start_at));
            const endTime=Number.isFinite(Date.parse(exam.end_at))
              ? (vietnamDay(exam.end_at)===dayIndex?examClock:date).format(new Date(exam.end_at))
              : '';
            event.append(el('strong',exam.title),el('small','Mở '+startTime+(endTime?' · Đóng '+endTime:'')));
            slot.append(event);
          }
          place(slot,weekday,row);
        }
      }
      display.append(grid);
    }
    function setWeek(week) {
      scheduleWeek=week;
      picker.value=String(week);
      previous.disabled=week===first;
      next.disabled=week===last;
      drawWeek();
    }
    picker.onchange=()=>setWeek(Number(picker.value));
    filter.onchange=()=>{scheduleFilter=filter.value;drawWeek();};
    setWeek(scheduleWeek);
  }
  function printSchedule(display,legend,label) {
    document.querySelector('iframe.enrollment-print-frame')?.remove();
    const frame=el('iframe',null,'enrollment-print-frame');
    frame.title='Bản in thời khóa biểu';
    frame.setAttribute('aria-hidden','true');
    frame.tabIndex=-1;
    frame.onload=()=>{
      frame.onload=null;
      const target=frame.contentDocument;
      if(!target?.body) return;
      target.body.append(el('h1','THỜI KHÓA BIỂU'),el('p',label),display.cloneNode(true),legend.cloneNode(true));
      const sheet=target.createElement('style');
      sheet.textContent=`
        @page { size:A4 landscape; margin:9mm; }
        html { color-scheme:light; }
        body { margin:0; color:#172331; background:white; font:11px/1.35 Arial,sans-serif; }
        h1 { text-align:center; margin:0 0 4px; font-size:24px; }
        p { margin:0 0 10px; text-align:center; }
        .enrollment-timetable { display:grid; grid-template-columns:31px repeat(7,minmax(0,1fr)); border-top:1px solid #aeb8c5; border-left:1px solid #aeb8c5; }
        .enrollment-time-heading,.enrollment-time-cell { border-right:1px solid #aeb8c5; border-bottom:1px solid #aeb8c5; min-height:32px; box-sizing:border-box; }
        .enrollment-time-heading { padding:4px; background:#edf2f8; text-align:center; }
        .enrollment-time-event { z-index:1; min-width:0; margin:2px; padding:4px; background:var(--tint,#f2f5f9); border:1px solid var(--accent,#486584); border-left-width:3px; overflow-wrap:anywhere; break-inside:avoid; }
        .enrollment-time-event strong,.enrollment-time-event small,.enrollment-time-heading small { display:block; }
        .enrollment-exam-stack { z-index:1; min-width:0; }
        .enrollment-time-legend { display:flex; flex-wrap:wrap; gap:6px 12px; padding-top:7px; }
        .enrollment-time-legend span { border-left:3px solid var(--accent,#486584); padding-left:5px; }
        .schedule-kind-theory { --accent:#166a60; --tint:#e4f3ef; }
        .schedule-kind-practice { --accent:#8a5005; --tint:#fff1dc; }
        .schedule-kind-online { --accent:#60429c; --tint:#efe9fa; }
        .schedule-kind-exam { --accent:#9b3150; --tint:#fae8ed; }
        * { print-color-adjust:exact; -webkit-print-color-adjust:exact; }
      `;
      target.head.append(sheet);
      target.body.getBoundingClientRect();
      frame.contentWindow.focus();
      frame.contentWindow.print();
    };
    frame.srcdoc='<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Thời khóa biểu</title></head><body></body></html>';
    document.body.append(frame);
  }
  function renderAdmin() {
    if (content.childElementCount) return;
    status.textContent = '';
    const rounds = el('div',null,'academic-body');
    content.append(rounds);
    window.StudyTAcademic?.mountRounds(rounds);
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
  const submit = liveRegistration ? button('Lưu đăng ký', async () => {
    const ids = draftIds();
    if (!ids.length && !confirm(t('Danh sách đang trống. Xóa các lớp đã lưu trong đợt này?'))) return;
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
      notifyPlanner(t('Đã lưu {count} lớp vào Thời khóa biểu StudyT.',{count:data.courses.length}));
    } catch (error) {notifyPlanner(t(errorText(error)));}
    finally { pending = false; submit.disabled = current?.phase !== 'open'; }
  }) : null;
  if(submit){submit.disabled = true;submit.classList.add('enrollment-save');}
  const back = el(embeddedSimulation?'button':'a',null,'enrollment-back');
  back.innerHTML = window.StudyTUI.icon('back');
  if(embeddedSimulation) {
    back.type = 'button';
    back.title = t('Quay về trang đăng ký học phần');
    back.onclick = () => parent.postMessage({type:'studyt-simulation-back'},location.origin);
  } else {
    back.href = '/index.html';
    back.title = t('Về Trang chủ');
  }
  back.setAttribute('aria-label',back.title);
  function showPlanner(data) {
    showLiveCatalog(data.phase==='open');
    submit.disabled = data.phase !== 'open' || pending;
    submit.textContent = t(data.phase === 'ineligible' ? 'Chưa có đợt phù hợp' : 'Lưu đăng ký');
    submit.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('save'));
    submit.title = status.textContent || t(phases[data.phase] || phases.unconfigured);
  }
  async function answer(paid) {
    if (!paid && !confirm(t('Xóa toàn bộ thời khóa biểu của đợt đăng ký này?'))) return;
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
      if(!submit)return;
      showLiveCatalog(false);
      submit.title = 'Tài khoản đã thay đổi. Hãy tải lại trang để dùng đúng bản nháp.';
      submit.disabled = true;
      return;
    }
    if (!account) {
      showLiveCatalog(false);
      scheduleSignature = '';
      scheduleWeek = null;
      scheduleFilter = 'all';
      current = null;
      if (planner && submit) { submit.textContent = 'Lưu đăng ký'; submit.title = 'Hãy đăng nhập StudyT để lưu đăng ký.'; submit.disabled = true; }
      else if (admin) content.replaceChildren();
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
      scheduleFilter = 'all';
      if (!admin && !planner) content.replaceChildren();
      if (payment.open) payment.close();
    }
    try {
      const data = await rpc('registration_status');
      if (request !== revision) return;
      setStatus(data);
      if (planner && submit) showPlanner(data);
      else if (admin) renderAdmin();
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
      status.textContent = t(errorText(error));
      if (planner && submit) { showLiveCatalog(false); submit.title = status.textContent; submit.disabled = true; }
    }
  }
  if (planner) {
    const syncLanguage=()=>{
      const label=t(embeddedSimulation?'Quay về trang đăng ký học phần':'Về Trang chủ');
      back.title=label;
      back.setAttribute('aria-label',label);
      const closed=document.getElementById('planner-closed');
      if(closed)closed.textContent=t('Hiện không trong thời gian đăng ký học phần.');
      if(current&&submit)showPlanner(current);
    };
    syncLanguage();
    new MutationObserver(syncLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    document.body.append(plannerStatus);
    const mountPlannerNav = () => {
      const header = document.querySelector('#root .topbar');
      const nav = header?.querySelector('.main-nav');
      if (!nav) return;
      if (liveRegistration && submit.parentNode !== nav) nav.append(submit);
      if ((embeddedSimulation || window.parent===window) && back.parentNode !== header) header.prepend(back);
    };
    new MutationObserver(mountPlannerNav).observe(document.querySelector('#root'), { childList:true, subtree:true });
    mountPlannerNav();
    if(simulation)return;
    window.studyTPlannerReady?.then(context => {
      plannerContext = context;
      standalone = context.client;
      refresh();
      standalone.auth.onAuthStateChange(() => setTimeout(refresh, 0));
      window.addEventListener('focus',refresh);
      setInterval(()=>{if(document.visibilityState==='visible')refresh();},30000);
    }).catch(error => { if(submit)submit.title = t(errorText(error)); });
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
    nav.addEventListener('click', () => {
      if (admin) content.replaceChildren();
      setTimeout(refresh, 0);
    });
    document.body.append(payment);
    new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && panel.classList.contains('enrollment-expanded')) {
      panel.classList.remove('enrollment-expanded');
      document.body.classList.remove('enrollment-expanded-body');
    }
  });
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 30000);
  refresh();
})();
