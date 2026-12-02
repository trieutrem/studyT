(() => {
  'use strict';

  const datasetUrl = '/course-registration/timetable.json';
  const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
  const formatDate = new Intl.DateTimeFormat('vi-VN', {day:'2-digit', month:'2-digit', year:'numeric', timeZone:'UTC'});
  const dayMs = 86400000;
  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  };

  function termInfo(dataset) {
    const start = new Date(dataset.semesterStart + 'T00:00:00Z');
    if (Number.isNaN(start.getTime())) throw Error('Tệp thời khóa biểu thiếu ngày bắt đầu hợp lệ.');
    const label = (dataset.filename || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const month = start.getUTCMonth();
    const year = Number(label.match(/(20\d\d)\s*[-–]\s*20\d\d/)?.[1])
      || (month >= 6 ? start.getUTCFullYear() : start.getUTCFullYear() - 1);
    const term = Number(label.match(/(?:hoc\s*ky|\bhk)\s*([12])\b/i)?.[1]) || (month >= 6 ? 1 : 2);
    return {year, term, start:dataset.semesterStart};
  }

  function sessionsFor(schedule, selectedWeek = 0) {
    const start = Date.parse(schedule.start + 'T00:00:00Z');
    const sessions = [];
    for (const course of schedule.courses) {
      for (const session of course.sessions || []) {
        if (!dayNames[session.day - 2] || !Array.isArray(session.weeks)) continue;
        const weeks = session.weeks.filter(week => {
          if (!Number.isInteger(week) || week < 1 || (selectedWeek && week !== selectedWeek)) return false;
          const date = new Date(start + (7 * (week - 1) + session.day - 2) * dayMs).toISOString().slice(0,10);
          return (!session.start || date >= session.start) && (!session.end || date <= session.end);
        });
        if (weeks.length) sessions.push({course, session, weeks});
      }
    }
    return sessions.sort((a,b) => a.session.day - b.session.day || a.session.from - b.session.from
      || a.course.name.localeCompare(b.course.name,'vi'));
  }

  function renderTerm(term, schedule) {
    const section = node('section',null,'study-term-card');
    const heading = node('header');
    const name = node('h3','Học kỳ ' + term);
    name.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('calendar'));
    heading.append(name);
    section.append(heading);
    if (!schedule?.courses.length) {
      section.append(node('p', 'Chưa có học phần đã đăng ký trong học kỳ này.'));
      return section;
    }

    const label = node('label',null,'study-term-week');
    label.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('calendar'));
    label.append(node('span','Tuần học'));
    const select = node('select');
    select.add(new Option('Tất cả các tuần','0'));
    const sessions = sessionsFor(schedule);
    const weeks = [...new Set(sessions.flatMap(item => item.weeks))].sort((a,b) => a - b);
    const start = Date.parse(schedule.start + 'T00:00:00Z');
    for (const week of weeks) {
      select.add(new Option('Tuần ' + week + ' · ' + formatDate.format(new Date(start + (week - 1)*7*dayMs)), week));
    }
    label.append(select);
    const results = node('div',null,'study-term-days');
    function draw() {
      results.replaceChildren();
      const week = Number(select.value);
      const visible = week ? sessionsFor(schedule,week) : sessions;
      for (const [index, name] of dayNames.entries()) {
        const meetings = visible.filter(item => item.session.day === index + 2);
        if (!meetings.length) continue;
        const group = node('div',null,'study-term-day');
        const dayTitle = week ? name + ' · ' + formatDate.format(new Date(start + ((week - 1)*7 + index)*dayMs)) : name;
        group.append(node('h4',dayTitle));
        for (const {course, session, weeks} of meetings) {
          const row = node('article',null,'study-term-meeting');
          row.append(node('strong',course.name),
            node('small',[course.id,'Tiết ' + session.from + '–' + session.to,session.room,session.teacherName].filter(Boolean).join(' · ')));
          if (!week) row.append(node('small','Tuần ' + weeks.join(', ')));
          group.append(row);
        }
        results.append(group);
      }
      if (!results.childElementCount) results.append(node('p','Không có buổi học trong lịch này.'));
    }
    select.onchange = draw;
    section.append(node('p',schedule.courses.length + ' lớp · Tuần 1 bắt đầu ' + formatDate.format(new Date(start))),label,results);
    draw();
    return section;
  }

  const dialog = node('dialog',null,'study-full-schedule');
  dialog.setAttribute('aria-labelledby','study-full-schedule-title');
  const heading = node('header');
  const title = node('h2','Lịch đầy đủ');
  title.id = 'study-full-schedule-title';
  const close = node('button','Đóng','btn small');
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
    if (!response.ok) throw Error('Không tải được thời khóa biểu của đợt đăng ký.');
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
    setTitle('Lịch đầy đủ');
    body.replaceChildren();
    status.textContent = 'Đang tải lịch học…';
    dialog.showModal();
    try {
      const context = await window.studyTPlannerReady;
      if (!context?.uid) {
        status.textContent = 'Đăng nhập để xem lịch của các học phần đã đăng ký.';
        return;
      }
      const {data:state,error} = await context.client.rpc('studyt_registration_status');
      if (error) throw error;
      if (request !== generation || !dialog.open) return;
      if (!state || !state.opensAt || state.phase === 'ineligible') {
        status.textContent = 'Chưa có đợt đăng ký học phần hiện hành cho tài khoản này.';
        return;
      }
      const dataset = state.semesterStart ? {semesterStart:state.semesterStart} : await loadDataset(context.client);
      if (request !== generation || !dialog.open) return;
      const {year,term,start} = termInfo(dataset);
      const courses = state.submittedAt && Date.parse(state.submittedAt) >= Date.parse(state.opensAt) && Array.isArray(state.courses) ? state.courses : [];
      const academicYear = state.academicYear || year + '–' + (year + 1);
      setTitle('Lịch đầy đủ · Năm học ' + academicYear);
      status.textContent = '';
      body.append(renderTerm(term,{start,courses}));
    } catch (error) {
      if (request === generation) status.textContent = error.message || 'Không tải được thời khóa biểu.';
    }
  }

  const trigger = node('button','Lịch đầy đủ','btn small study-full-schedule-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('book'));
  trigger.onclick = open;
  const root = document.getElementById('root');
  function mount() {
    const actions = root.querySelector('.schedule-page .heading-actions');
    if (actions && trigger.parentNode !== actions) actions.prepend(trigger);
  }
  new MutationObserver(mount).observe(root,{childList:true,subtree:true});
  mount();
})();
