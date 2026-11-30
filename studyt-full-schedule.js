(() => {
  'use strict';

  const datasetUrl = '/course-registration/timetable.json';
  const huitTermOneSource = 'https://sinhvien.huit.edu.vn/sinh-vien/tin-tuc/thoi-khoa-bieu-du-kien-hoc-ky-1-nam-hoc-2026-2026-he-dai-hoc-chinh-quy.html?pIDDanhMuc=426';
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

  function scheduleFor(dataset, ids) {
    const wanted = new Set(ids);
    return {
      start:dataset.semesterStart,
      courses:dataset.courses.filter(course => wanted.has(String(course.id))).map(course => ({
        id:String(course.id), name:course.name,
        sessions:(course.sessions || []).map(({day,from,to,room,teacherName,start,end,weeks}) =>
          ({day,from,to,room,teacherName,start,end,weeks}))
      }))
    };
  }

  function sessionsFor(schedule, selectedWeek = 0) {
    const start = Date.parse(schedule.start + 'T00:00:00Z');
    const sessions = [];
    for (const course of schedule.courses) {
      for (const session of course.sessions) {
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

  function renderTerm(term, schedule, active) {
    const section = node('section',null,'study-term-card');
    const heading = node('header');
    heading.append(node('h3','Học kỳ ' + term));
    if (active) heading.append(node('span','Đợt đang dùng','study-term-label'));
    section.append(heading);
    if (!schedule?.courses.length) {
      section.append(node('p', active ? 'Chưa chọn lớp trong công cụ xếp lịch.' : 'Chưa lưu lớp nào cho học kỳ này.'));
      return section;
    }

    const label = node('label',null,'study-term-week');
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
    title.textContent = 'Lịch đầy đủ';
    body.replaceChildren();
    status.textContent = 'Đang tải lịch học…';
    dialog.showModal();
    try {
      const context = await window.studyTPlannerReady;
      const draftKey = context?.draftKey || 'huit.selection.studyt.guest';
      const storageKey = draftKey + '.fullSchedule';
      const dataset = await loadDataset(context?.client);
      if (request !== generation || !dialog.open) return;
      const {year, term} = termInfo(dataset);
      const otherTerm = term === 1 ? 2 : 1;
      let history = {};
      let draft = [];
      try { history = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
      try { draft = JSON.parse(localStorage.getItem(draftKey)) || []; } catch {}
      const active = scheduleFor(dataset,Array.isArray(draft) ? draft.map(String) : []);
      const termKey = number => year + '-' + number;
      function save(number,schedule) {
        const next = {...history,[termKey(number)]:schedule};
        localStorage.setItem(storageKey,JSON.stringify(next));
        history = next;
      }
      try { save(term,active); } catch {}

      title.textContent = 'Lịch đầy đủ · Năm học ' + year + '–' + (year + 1);
      status.textContent = '';
      const terms = node('div',null,'study-term-grid');
      function draw() {
        terms.replaceChildren(...[1,2].map(number => renderTerm(number,
          number === term ? active : history[termKey(number)], number === term)));
      }
      draw();

      const form = node('form',null,'study-term-import');
      const label = node('label','Tệp Excel thời khóa biểu học kỳ ' + otherTerm);
      const file = node('input');
      file.type = 'file';
      file.accept = '.xls,.xlsx';
      file.required = true;
      label.append(file);
      const codesLabel = node('label','Mã lớp học phần của bạn');
      const codes = node('input');
      codes.type = 'text';
      codes.placeholder = 'Ví dụ 010100472502, 0101100252909';
      codes.required = true;
      codesLabel.append(codes);
      const add = node('button','Lưu lịch học kỳ ' + otherTerm,'btn small');
      add.type = 'submit';
      const importStatus = node('p');
      importStatus.setAttribute('role','status');
      form.append(node('h3','Bổ sung lịch học kỳ ' + otherTerm),
        node('p','Lịch bổ sung được lưu trên trình duyệt này.'),label,codesLabel,add,importStatus);
      if (year === 2026 && otherTerm === 1) {
        const source = node('a','Mở thông báo và tải tệp HK1 từ HUIT');
        source.href = huitTermOneSource;
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
        form.insertBefore(source,label);
      }
      form.onsubmit = async event => {
        event.preventDefault();
        const ids = [...new Set(codes.value.trim().split(/[\s,;]+/).filter(Boolean))];
        if (!ids.length) { importStatus.textContent = 'Nhập ít nhất một mã lớp.'; return; }
        const workbook = file.files[0];
        add.disabled = true;
        importStatus.textContent = 'Đang đọc thời khóa biểu…';
        try {
          const {parseExcel} = await import('/studyt-course-parser.js');
          const imported = parseExcel(await workbook.arrayBuffer(),workbook.name);
          if (request !== generation || !dialog.open) return;
          const meta = termInfo(imported);
          if (meta.term !== otherTerm || meta.year !== year) {
            throw Error('Chọn đúng tệp học kỳ ' + otherTerm + ' năm học ' + year + '–' + (year + 1) + '.');
          }
          const schedule = scheduleFor(imported,ids);
          const found = new Set(schedule.courses.map(course => course.id));
          const missing = ids.filter(id => !found.has(id));
          if (missing.length) throw Error('Không tìm thấy mã lớp: ' + missing.join(', ') + '.');
          save(otherTerm,schedule);
          draw();
          form.reset();
          importStatus.textContent = 'Đã lưu ' + schedule.courses.length + ' lớp cho học kỳ ' + otherTerm + '.';
        } catch (error) {
          importStatus.textContent = error.name === 'QuotaExceededError' ? 'Trình duyệt đã hết chỗ lưu.' : error.message;
        } finally { add.disabled = false; }
      };
      body.append(terms,form);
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
