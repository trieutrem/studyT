from pathlib import Path
p=Path('studyt-enrollment.js');s=p.read_text()
s=s.replace("  } else panel.append(el('h2', 'Thời khóa biểu'));","  } else panel.append(el('h2', 'Thời khóa biểu', 'enrollment-timetable-title'));",1)
a=s.index('  let scheduleWeek = null;')
b=s.index('  function renderAdmin(data)',a)
s=s[:a]+'''  let scheduleWeek = null;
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
    const signature = JSON.stringify([data.courses, data.payment, data.paymentDue, data.submittedAt, publishedExams, Boolean(scheduleInfo)]);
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
        content.firstElementChild.textContent = error.message;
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
    const meetings = data.courses.flatMap(course => course.sessions.map(session => ({course,session})));
    const examDays = publishedExams.map(exam => {
      const dayIndex = vietnamDay(exam.start_at);
      const offset = dayIndex - scheduleInfo.start;
      return { exam, day:((offset % 7 + 7) % 7)+2, week:Math.floor(offset/7)+1, dayIndex };
    });
    const weeks = [...meetings.flatMap(({session}) => session.weeks), ...examDays.map(item=>item.week)];
    if (!weeks.length) { content.append(el('p','Chưa có buổi học trong dữ liệu.')); return; }
    const first = Math.min(...weeks), last = Math.max(...weeks);
    const weekDate = week => shortDate.format(new Date((scheduleInfo.start+(week-1)*7)*dayMs));
    const weekLabel = week => (week > 0 ? 'Tuần '+week : 'Trước học kỳ')+' · '+weekDate(week);
    if (scheduleWeek === null || scheduleWeek < first || scheduleWeek > last) scheduleWeek = weeks.find(week => week > 0) ?? first;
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
        header.append(el('small',shortDate.format(new Date((scheduleInfo.start+(scheduleWeek-1)*7+weekday-2)*dayMs)).slice(0,5)));
        place(header,weekday,1);
      }
      for(let period=start;period<=end;period++) gridRow(period-start+2,String(period));
      for(const {course,session} of active.sort((a,b)=>a.session.day-b.session.day||a.session.from-b.session.from)) {
        const source=scheduleInfo.courses.get(course.id)||course;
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
    const copy=el('section',null,'enrollment-print-copy');
    copy.append(el('h1','Thời khóa biểu'),el('p',label),display.cloneNode(true),legend.cloneNode(true));
    document.body.append(copy);
    document.body.classList.add('enrollment-printing');
    const clear=()=>{
      document.body.classList.remove('enrollment-printing');
      copy.remove();
    };
    try { window.print(); } finally { clear(); }
  }
'''+s[b:]
# Escape fallback fullscreen even on devices without the native fullscreen API.
s=s.replace("  window.addEventListener('focus', refresh);","""  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && panel.classList.contains('enrollment-expanded')) {
      panel.classList.remove('enrollment-expanded');
      document.body.classList.remove('enrollment-expanded-body');
    }
  });
  window.addEventListener('focus', refresh);""",1)
s=s.replace('      scheduleWeek = null;\n      current = null;', "      scheduleWeek = null;\n      scheduleFilter = 'all';\n      current = null;",1)
s=s.replace("      scheduleWeek = null;\n      if (!admin", "      scheduleWeek = null;\n      scheduleFilter = 'all';\n      if (!admin",1)
p.write_text(s)
for name in ('admin.html','index.html','course-registration/index.html','sw.js'):
 p=Path(name);p.write_text(p.read_text().replace('studyt-registration.css?v=16','studyt-registration.css?v=17').replace('studyt-enrollment.js?v=5','studyt-enrollment.js?v=6').replace('20261129-registration-v16','20261129-registration-v17'))
