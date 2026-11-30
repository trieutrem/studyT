(() => {
  const root = document.querySelector('.study-course-admin');
  if (!root) return;
  const pane = root.closest('.home-pane');
  const add = (tag, text, parent, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };
  const button = (text,parent) => {
    const node = add('button',text,parent,'enrollment-button');
    node.type = 'button';
    return node;
  };
  async function rpc(name,args) {
    const {data,error} = await sb.rpc('studyt_'+name,args);
    if (error) throw error;
    return data;
  }
  const note = error => error.code === 'PGRST202' ? 'Hãy chạy tệp SQL Quản lý học phần trên Supabase.' : error.message;
  const fields = [
    ['theory','Lý thuyết (VNĐ/TC)'],['practice','Thực hành (VNĐ/TC)'],
    ['repeat','Hệ số học lại'],['improve','Hệ số học cải thiện'],
    ['quality','Hệ số chất lượng cao'],['english','Hệ số chương trình tiếng Anh'],
    ['minCredits','Tín chỉ tối thiểu tham khảo'],['maxCredits','Tín chỉ tối đa tham khảo']
  ];
  let phase, preview, available = false, publishing = false, profiles = {};
  let parser, loaded = false;
  add('h2','Quản trị học phần',root);
  const reference = add('p','Đang tải cấu hình…',root);
  reference.setAttribute('role','status');
  const layout = add('div',null,root,'study-course-grid');
  const catalog = add('section',null,layout,'study-course-tool');
  add('h3','Danh mục lớp học phần',catalog);
  const version = add('p','Dữ liệu đang dùng được hiển thị tại đây.',catalog);
  const fileLabel = add('label','Tệp thời khóa biểu Excel',catalog);
  const file = add('input',null,fileLabel);
  file.type = 'file';
  file.accept = '.xls,.xlsx';
  const check = add('p',null,catalog);
  check.setAttribute('role','status');
  const warnings = add('ul',null,catalog);
  const publish = button('Công bố danh mục',catalog);
  const fee = add('section',null,layout,'study-course-tool');
  add('h3','Biểu phí dự kiến',fee);
  const form = add('form',null,fee,'study-course-fees');
  const yearLabel = add('label','Năm học',form);
  const year = add('input',null,yearLabel);
  year.value = '2026-2027';
  year.pattern = '[0-9]{4}-[0-9]{4}';
  year.required = true;
  const cohortLabel = add('label','Khóa',form);
  const cohort = add('select',null,cohortLabel);
  for (const name of ['K14','K15','K16','K26']) add('option',name,cohort).value = name;
  cohort.value = 'K15';
  const inputs = Object.fromEntries(fields.map(([key,label]) => {
    const labelNode = add('label',label,form);
    const input = add('input',null,labelNode);
    input.type = 'number';
    input.min = '0.01';
    input.max = '100000000';
    input.step = 'any';
    input.required = true;
    return [key,input];
  }));
  const source = add('input',null,add('label','Nguồn biểu phí',form));
  source.maxLength = 300;
  const store = button('Lưu biểu phí',form);
  store.type = 'submit';
  const feeStatus = add('p',null,fee);
  feeStatus.setAttribute('role','status');
  const feeKey = () => year.value + '|' + cohort.value + '|common';
  const canPublish = () => available && ['unconfigured','upcoming'].includes(phase) && !publishing;
  function updateControls() {
    file.disabled = !canPublish();
    publish.disabled = !canPublish() || !preview;
    store.disabled = !available;
  }
  function fillFees() {
    const data = profiles[feeKey()] || (cohort.value === 'K26' ? parser?.officialFee : parser?.defaultFee);
    if (!data) return;
    for (const [key,input] of Object.entries(inputs)) input.value = data[key];
    source.value = data.source || '';
  }
  async function load() {
    try {
      const [result, windowStatus] = await Promise.all([
        rpc('course_settings_read', { p_revision:null }),
        rpc('registration_status')
      ]);
      phase = windowStatus.catalogLocked === undefined ? windowStatus.phase : (windowStatus.catalogLocked ? 'open' : 'unconfigured');
      available = Boolean(result);
      profiles = result.fees || {};
      version.textContent = result.filename ? result.filename + ' · ' + result.classCount + ' lớp' : 'Đang dùng thời khóa biểu HUIT đi kèm.';
      reference.textContent = '';
      fillFees();
    } catch(error) { available = false; loaded = false; reference.textContent = note(error); }
    updateControls();
  }
  document.addEventListener('studyt-registration-phase',event => {
    const oldPhase = phase;
    phase = event.detail;
    if (phase !== oldPhase) check.textContent = ['open','closed'].includes(phase) ? 'Danh mục đã khóa vì có đợt đăng ký đang mở hoặc đã lên lịch.' : '';
    updateControls();
  });
  file.onchange = async () => {
    const chosen = file.files[0];
    preview = null;
    warnings.replaceChildren();
    updateControls();
    if (!chosen) return;
    try {
      if (!/\.xlsx?$/i.test(chosen.name) || chosen.size > 25*1024*1024) throw Error('Chọn tệp .xls hoặc .xlsx tối đa 25 MB.');
      check.textContent = 'Đang đọc thời khóa biểu…';
      const data = parser.parseExcel(await chosen.arrayBuffer(),chosen.name);
      if (file.files[0] !== chosen) return;
      check.textContent = 'Xem trước: ' + data.courses.length + ' lớp · ' + data.subjectCount + ' môn · Tuần 1: ' + data.semesterStart + '.';
      for (const warning of data.warnings.slice(0,5)) add('li',warning.message,warnings);
      if (data.warnings.length > 5) add('li','Còn ' + (data.warnings.length - 5) + ' cảnh báo khác.',warnings);
      preview = {...data,warnings:data.warnings.slice(0,100)};
    } catch(error) {check.textContent = note(error);}
    updateControls();
  };
  publish.onclick = async () => {
    if (!preview || !canPublish() || !confirm('Công bố danh mục lớp mới cho học viên?')) return;
    publishing = true;
    updateControls();
    try {
      await rpc('publish_course_dataset',{p_dataset:preview});
      preview = null;
      file.value = '';
      warnings.replaceChildren();
      check.textContent = 'Đã công bố danh mục.';
      await load();
    } catch(error) {check.textContent = note(error);}
    finally {publishing = false;updateControls();}
  };
  year.onchange = cohort.onchange = fillFees;
  form.onsubmit = async event => {
    event.preventDefault();
    if (store.disabled) return;
    store.disabled = true;
    const key = feeKey();
    const profile = {...(profiles[key] || {}), source:source.value.trim() || 'Biểu phí dự kiến do quản trị viên StudyT cập nhật.'};
    for (const [name,input] of Object.entries(inputs)) profile[name] = input.valueAsNumber;
    try {
      await rpc('save_course_fee',{p_key:key,p_fee:profile});
      profiles[key] = profile;
      feeStatus.textContent = 'Đã lưu biểu phí ' + key.replace('|common','').replace('|',' · ') + '.';
    } catch(error) {feeStatus.textContent = note(error);}
    finally {store.disabled = !available;}
  };
  const init = async () => {
    if (loaded || !pane.classList.contains('on')) return;
    loaded = true;
    try {
      parser = await import('./studyt-course-parser.js');
      await load();
    } catch(error) { loaded = false; reference.textContent = note(error); }
  };
  new MutationObserver(init).observe(pane,{attributes:true,attributeFilter:['class']});
  updateControls();
  init();
})();
