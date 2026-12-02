(() => {
  'use strict';

  const t=window.StudyTLanguage.t;
  const datasetUrl = '/course-registration/timetable.json';
  const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
  const formatDate = date => new Intl.DateTimeFormat(document.documentElement.lang==='en'?'en-GB':'vi-VN',
    {day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(date);
  const dayMs = 86400000;
  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  };

  function termInfo(dataset) {
    const start = new Date(dataset.semesterStart + 'T00:00:00Z');
    if (Number.isNaN(start.getTime())) throw Error(t('Tệp thời khóa biểu thiếu ngày bắt đầu hợp lệ.'));
    const label = (dataset.filename || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const month = start.getUTCMonth();
    const year = Number(label.match(/(20\d\d)\s*[-–]\s*20\d\d/)?.[1])
      || (month >= 6 ? start.getUTCFullYear() : start.getUTCFullYear() - 1);
    const term = Number(label.match(/(?:hoc\s*ky|\bhk)\s*([12])\b/i)?.[1]) || (month >= 6 ? 1 : 2);
    return {year, term, start:dataset.semesterStart};
  }

  function sessionsFor(schedule) {
    const start = Date.parse(schedule.start + 'T00:00:00Z');
    const sessions = [];
    for (const course of schedule.courses) {
      for (const session of course.sessions || []) {
        if (!dayNames[session.day - 2] || !Array.isArray(session.weeks) ||
            !Number.isInteger(session.from) || !Number.isInteger(session.to) ||
            session.from < 1 || session.to < session.from) continue;
        const weeks = session.weeks.filter(week => {
          if (!Number.isInteger(week) || week < 1) return false;
          const date = new Date(start + (7 * (week - 1) + session.day - 2) * dayMs).toISOString().slice(0,10);
          return (!session.start || date >= session.start) && (!session.end || date <= session.end);
        });
        if (weeks.length) sessions.push({course, session, weeks});
      }
    }
    return sessions.sort((a,b) => a.session.day - b.session.day || a.session.from - b.session.from
      || a.course.name.localeCompare(b.course.name,'vi'));
  }

  function layoutDay(meetings) {
    const blocks = [];
    let lanes = [];
    let cluster = [];
    let end = 0;
    function finishCluster() {
      for (const block of cluster) block.columns = lanes.length;
      cluster = [];
      lanes = [];
    }
    for (const meeting of meetings) {
      const {from, to} = meeting.session;
      if (from > end) finishCluster();
      let lane = lanes.findIndex(lastPeriod => lastPeriod < from);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = to;
      end = Math.max(end, to);
      const block = {...meeting, lane};
      cluster.push(block);
      blocks.push(block);
    }
    finishCluster();
    return blocks;
  }

  function drawGrid(results, meetings, week, start, periodCount) {
    const days = dayNames.map((name,index) => ({
      name, index, blocks:layoutDay(meetings.filter(item => item.session.day === index + 2))
    }));
    const grid = node('div',null,'study-term-grid');
    grid.style.setProperty('--term-period-count',periodCount);
    grid.style.gridTemplateColumns = '52px ' + days.map(({blocks}) => {
      const lanes = Math.max(1,...blocks.map(block => block.columns));
      return 'minmax(' + 125 * lanes + 'px,1fr)';
    }).join(' ');

    grid.append(node('strong',t('Tiết'),'study-term-grid-head study-term-grid-corner'));
    for(const {name,index} of days) {
      const heading = node('div',null,'study-term-grid-head');
      heading.append(node('strong',t(name)));
      if(week) heading.append(node('small',formatDate(new Date(start+((week-1)*7+index)*dayMs))));
      grid.append(heading);
    }

    const periods = node('div',null,'study-term-grid-periods');
    for(let period=1;period<=periodCount;period++) periods.append(node('span',String(period).padStart(2,'0')));
    grid.append(periods);
    for(const {name,blocks} of days) {
      const day = node('section',null,'study-term-grid-day');
      day.setAttribute('aria-label',t(name));
      for (const {course, session, weeks, lane, columns} of blocks) {
        const card = node('article',null,'study-term-meeting');
        card.style.gridRow = session.from + ' / ' + (session.to + 1);
        card.style.setProperty('--term-lane',lane);
        card.style.setProperty('--term-lanes',columns);
        const periodLabel = t('Tiết')+' ' + session.from + (session.to!==session.from?'–'+session.to:'');
        card.append(node('strong',course.name),node('small',[course.id,periodLabel].filter(Boolean).join(' · ')));
        if(session.room) card.append(node('small',session.room));
        if(session.teacherName) card.append(node('small',session.teacherName));
        if(!week) card.append(node('small',t('Tuần')+' '+weeks.join(', ')));
        day.append(card);
      }
      grid.append(day);
    }
    results.append(grid);
  }

  function renderTerm(term, schedule) {
    const section = node('section',null,'study-term-card');
    const heading = node('header');
    const name = node('h3',t('Học kỳ {term}',{term}));
    name.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('calendar'));
    heading.append(name);
    section.append(heading);
    if (!schedule?.courses.length) {
      section.append(node('p', t('Chưa có học phần đã đăng ký trong học kỳ này.')));
      return section;
    }

    const label = node('label',null,'study-term-week');
    label.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('calendar'));
    label.append(node('span',t('Tuần học')));
    const select = node('select');
    select.add(new Option(t('Tất cả các tuần'),'0'));
    const sessions = sessionsFor(schedule);
    const weeks = [...new Set(sessions.flatMap(item => item.weeks))].sort((a,b) => a - b);
    const start = Date.parse(schedule.start + 'T00:00:00Z');
    for (const week of weeks) {
      select.add(new Option(t('Tuần {week} · {date}',{week,date:formatDate(new Date(start+(week-1)*7*dayMs))}),week));
    }
    label.append(select);
    const results = node('div',null,'study-term-scroll');
    results.tabIndex = 0;
    results.setAttribute('role','region');
    results.setAttribute('aria-label',t('Lưới thời khóa biểu theo ngày và tiết'));
    const periodCount = Math.max(1,...sessions.map(item => item.session.to));
    function draw() {
      const week = Number(select.value);
      const visible = week ? sessions.filter(item => item.weeks.includes(week)) : sessions;
      results.replaceChildren();
      if (visible.length) drawGrid(results,visible,week,start,periodCount);
      else results.append(node('p',t('Không có buổi học trong lịch này.')));
      results.scrollTo(0,0);
    }
    select.onchange = draw;
    section.append(node('p',t('{count} lớp · Tuần 1 bắt đầu {date}',{count:schedule.courses.length,date:formatDate(new Date(start))})),label,results);
    draw();
    return section;
  }

  const dialog = node('dialog',null,'study-full-schedule');
  dialog.setAttribute('aria-labelledby','study-full-schedule-title');
  const heading = node('header');
  const title = node('h2',t('Lịch đầy đủ'));
  title.id = 'study-full-schedule-title';
  const close = node('button',t('Đóng'),'btn small');
  close.type = 'button';
  close.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('close'));
  close.onclick = () => dialog.close();
  heading.append(title,close);
  const status = node('p');
  status.setAttribute('role','status');
  const body = node('div');
  dialog.append(heading,status,body);
  document.body.append(dialog);

  async function loadDataset(client) {
    if (client) {
      try {
        const result = await client.rpc('studyt_course_settings_read',{p_revision:null});
        if (!result?.error && result?.data?.dataset) return result.data.dataset;
      } catch {
        // Use the bundled timetable when the published dataset is unavailable.
      }
    }
    const response = await fetch(datasetUrl);
    if (!response.ok) throw Error(t('Không tải được thời khóa biểu của đợt đăng ký.'));
    return response.json();
  }

  let generation = 0;
  async function open() {
    if (dialog.open) return;
    const request = ++generation;
    function setTitle(label) {
      title.textContent = label;
      title.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('calendar'));
    }
    setTitle(t('Lịch đầy đủ'));
    body.replaceChildren();
    status.textContent = t('Đang tải lịch học…');
    dialog.showModal();
    try {
      const context = await window.studyTPlannerReady;
      if (!context?.uid) {
        status.textContent = t('Đăng nhập để xem lịch của các học phần đã đăng ký.');
        return;
      }
      const {data:state,error} = await context.client.rpc('studyt_registration_status');
      if (error) throw error;
      if (request !== generation || !dialog.open) return;
      if (!state || !state.opensAt || state.phase === 'ineligible') {
        status.textContent = t('Chưa có đợt đăng ký học phần hiện hành cho tài khoản này.');
        return;
      }
      const dataset = state.semesterStart ? {semesterStart:state.semesterStart} : await loadDataset(context.client);
      if (request !== generation || !dialog.open) return;
      const {year,term,start} = termInfo(dataset);
      const courses = state.submittedAt && Date.parse(state.submittedAt) >= Date.parse(state.opensAt) && Array.isArray(state.courses) ? state.courses : [];
      const academicYear = state.academicYear || year + '–' + (year + 1);
      setTitle(t('Lịch đầy đủ · Năm học {year}',{year:academicYear}));
      status.textContent = '';
      body.append(renderTerm(term,{start,courses}));
    } catch (error) {
      if (request === generation) status.textContent = error.message || t('Không tải được thời khóa biểu.');
    }
  }

  const trigger = node('button',t('Lịch đầy đủ'),'btn small study-full-schedule-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('book'));
  trigger.onclick = open;
  const root = document.getElementById('root');
  const updateLabel=()=>{
    trigger.lastChild.textContent=t('Lịch đầy đủ');
    close.lastChild.textContent=t('Đóng');
  };
  new MutationObserver(updateLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function mount() {
    const actions = root.querySelector('.schedule-page .heading-actions');
    if (actions && trigger.parentNode !== actions) actions.prepend(trigger);
  }
  new MutationObserver(mount).observe(root,{childList:true,subtree:true});
  mount();
})();
