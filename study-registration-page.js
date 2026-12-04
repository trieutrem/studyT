import {normalize, conflicts, scheduleKind, tuition, dayName} from './studyt-course-parser.js';

export async function renderRegistration({root,client,profile,message}){
  const english=document.documentElement.lang==='en';
  const t=(vi,en)=>english?en:vi;
  const el=(tag,value)=>{const node=document.createElement(tag);if(value!=null)node.textContent=value;return node};
  const rpc=async (name,args)=>{
    const {data,error}=await client.rpc('studyt_'+name,args);
    if(error)throw Error(error.message);
    return data;
  };
  const [initial,settings,terms]=await Promise.all([
    rpc('registration_status'),rpc('course_settings_read',{p_revision:null}),
    rpc('list_academic_semesters').catch(()=>[])
  ]);
  if(!initial)throw Error(t('Bạn cần đăng nhập.','Please sign in.'));
  if(root.hidden)return;
  let state=initial;
  const published=settings?.dataset;
  let dataset=published;
  if(!dataset&&state.phase==='open'){
    const result=await fetch(new URL('./course-registration/timetable.json',import.meta.url));
    if(result.ok)dataset=await result.json();
  }
  const classes=dataset?.courses||[];
  const groups=new Map();
  for(const item of classes){
    const key=normalize(item.name);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(item);
  }
  const [calendarYear,month]=(dataset?.semesterStart||'').split('-').map(Number);
  const inferredTerm=month>=8?1:month>=6?3:month>=1?2:null;
  const catalogYear=Number(dataset?.academicYear)|| (calendarYear?calendarYear-(month<8?1:0):null);
  const catalogTerm=Number(dataset?.semester)||inferredTerm;
  const matchesCatalog=()=>!state.roundId||(Number(state.academicYear)===catalogYear&&Number(state.semester||catalogTerm)===catalogTerm);
  const roundId=state.roundId??null;
  const start=Number(state.academicYear)||catalogYear;
  const activeTerm=Number(state.semester)||catalogTerm;
  const termKey=(year,semester)=>year+'-'+semester;
  const roundTerm=start&&activeTerm?termKey(start,activeTerm):'';
  const cohort=state.cohort||('K'+(profile.fields?.class?.match(/^\d{2}/)?.[0]||''));
  const fees=settings?.fees?.[start+'-'+(start+1)+'|'+cohort+'|common'];
  const formatter=new Intl.NumberFormat(english?'en':'vi-VN',{style:'currency',currency:'VND'});
  const date=new Intl.DateTimeFormat(english?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short'});
  const money=value=>value==null?'—':formatter.format(value);
  let subject='',selected='',busy=false;
  const availability=el('p');availability.className='registration-availability';
  const resultNote=el('div');resultNote.setAttribute('role','status');
  const filterLabel=el('label',t('Tìm môn học','Find a subject'));
  const search=el('input');search.type='search';search.placeholder=t('Nhập tên môn học','Enter a subject name');filterLabel.append(search);
  const info=el('div');info.className='registration-controls';
  const termLabel=el('label',t('Học kỳ','Semester'));
  const termSelect=el('select');
  termSelect.setAttribute('aria-label',t('Học kỳ đăng ký','Registration semester'));
  const termMap=new Map();
  for(const {year,semester} of [...terms,...(roundTerm?[{year:start,semester:activeTerm}]:[])]){
    termMap.set(termKey(year,semester),{year,semester});
  }
  termSelect.append(el('option',t('Chọn học kỳ','Choose semester')));
  termSelect.options[0].value='';
  for(const {year,semester} of [...termMap.values()].sort((a,b)=>b.year-a.year||b.semester-a.semester)){
    const option=el('option',(english?'Semester ':'HK')+semester+' ('+year+'–'+(year+1)+')');
    option.value=termKey(year,semester);termSelect.append(option);
  }
  termSelect.value=roundTerm;
  termLabel.append(termSelect);info.append(termLabel,filterLabel);
  const correctTerm=()=>Boolean(roundTerm)&&termSelect.value===roundTerm;
  const roundOpen=()=>state.phase==='open'&&(!state.closesAt||Date.now()+clockOffset<Date.parse(state.closesAt));
  let clockOffset=Date.parse(state.serverNow)-Date.now();if(!Number.isFinite(clockOffset))clockOffset=0;
  function panel(title){
    const section=el('section');section.className='registration-section';
    const head=el('div');head.className='registration-section-title';
    head.append(el('h2',title));
    const body=el('div');body.className='registration-table-area';section.append(head,body);return {section,head,body};
  }
  const subjects=panel(t('Môn học phần đang chờ đăng ký','Subjects available for registration'));
  const options=panel(t('Lớp học phần chờ đăng ký','Available class sections'));
  const detail=panel(t('Chi tiết lớp học phần','Class section details'));
  const done=panel(t('Lớp học phần đã đăng ký','Registered class sections'));
  done.section.classList.add('registration-printable');
  const print=el('button');
  print.type='button';print.className='registration-print';
  print.innerHTML=window.StudyTUI.icon('printer');
  print.title=t('In lớp đã đăng ký','Print registered classes');
  print.setAttribute('aria-label',print.title);
  print.onclick=()=>window.print();
  done.head.append(print);
  const onlyLabel=el('label');onlyLabel.className='registration-conflict-filter';
  const only=el('input');only.type='checkbox';onlyLabel.append(only,t(' Chỉ hiện lớp không trùng lịch',' Show classes without conflicts only'));
  options.head.append(onlyLabel);
  root.replaceChildren(info,availability,subjects.section,options.section,detail.section,done.section,resultNote);

  function table(host,head,rows,empty){
    host.replaceChildren();
    const node=el('table'),thead=el('thead'),header=el('tr');
    for(const name of head){const th=el('th',name);th.scope='col';header.append(th)}
    thead.append(header);node.append(thead);
    const body=el('tbody');
    for(const cells of rows){
      const row=el('tr');
      for(const value of cells){const cell=el('td');cell.append(value instanceof Node?value:String(value??'—'));row.append(cell)}
      if(row.querySelector('[aria-pressed="true"]'))row.className='registration-selected';
      body.append(row);
    }
    node.append(body);host.append(node);
    if(!rows.length&&empty)host.append(el('p',empty));
  }
  function action(label,fn,selectedState){
    const button=el('button',label);button.type='button';button.onclick=fn;
    if(selectedState!==undefined)button.setAttribute('aria-pressed',String(selectedState));
    return button;
  }
  const saved=()=>correctTerm()?state.courses||[]:[];
  const hasCatalog=()=>correctTerm()&&roundOpen()&&matchesCatalog()&&Boolean(dataset);
  const canRegister=()=>hasCatalog()&&!busy;
  const hasConflict=course=>saved().some(other=>conflicts(course,other,dataset?.semesterStart));
  function render(){
    if(state.phase==='ineligible'){
      const k=(profile.cohort||'').match(/\d{2}$/)?.[0]||profile.fields?.class?.trim().match(/^(\d{2})(?!\d)/)?.[1]||'';
      const khoa=profile.major||profile.fields?.major||'';
      availability.textContent=k&&khoa
        ? t('Chưa có đợt đăng ký cho Khóa ','No registration round for cohort ')+k+' · '+khoa+t('. Đợt sẽ hiện khi quản trị viên mở cho khóa và khoa này.','. It appears once an administrator opens one for this cohort and faculty.')
        : t('Hồ sơ còn thiếu Lớp hoặc Khoa. Hãy cập nhật tại Thông tin chung → Kê khai thông tin.','Your profile is missing a class or faculty. Update it under Profile → Declaration.');
    }else if(state.phase==='unconfigured'){
      availability.textContent=t('Chưa có đợt đăng ký được thiết lập.','No registration round has been configured.');
    }else if(!correctTerm()){
      availability.textContent=t('Học kỳ đã chọn không khớp với đợt của tài khoản.','The selected semester does not match your registration round.');
    }else if(!roundOpen()){
      const time=new Intl.DateTimeFormat(english?'en-GB':'vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
      availability.textContent=state.phase==='upcoming'&&state.opensAt
        ? t('Đợt đăng ký mở lúc ','Registration opens at ')+time.format(new Date(state.opensAt))
        : t('Đợt đăng ký đã đóng.','The registration round is closed.');
    }else if(!hasCatalog()||!classes.length){
      availability.textContent=t('Chưa có danh mục lớp đúng năm học và học kỳ được công bố.','No matching catalog has been published for this academic year and semester.');
    }else availability.textContent=t('Đang mở đăng ký trên StudyT','Registration is open on StudyT');
    print.disabled=!saved().length;
    search.disabled=!hasCatalog();
    only.disabled=!hasCatalog();
    const visible=hasCatalog()?[...groups].filter(([key])=>key.includes(normalize(search.value))):[];
    table(subjects.body,[t('STT','No.'),t('Tên môn học','Subject'),t('Tín chỉ','Credits'),t('Số lớp','Sections')],visible.map(([key,items],i)=>[
      i+1,action(items[0].name,()=>{subject=key;selected='';render();options.section.scrollIntoView({block:'start'})},subject===key),items[0].credits,items.length
    ]),hasCatalog()?t('Không có môn phù hợp.','No matching subjects.'):'');
    const alternatives=(visible.length&&groups.get(subject)||[]).filter(item=>!only.checked||!hasConflict(item));
    table(options.body,[t('Mã LHP','Class ID'),t('Tên lớp học phần','Section'),t('Tính chất','Type'),t('Lớp dự kiến','Class group'),t('Sĩ số tối đa','Capacity'),t('Đã đăng ký','Enrolled'),t('Trạng thái','Status')],alternatives.map(item=>[
      item.id,action(item.name,()=>{selected=item.id;render();detail.section.scrollIntoView({block:'start'})},selected===item.id),
      item.nature||'—',item.nominals?.join(', ')||'—',item.capacity??'—',item.enrolled??'—',
      saved().some(row=>row.id===item.id)?t('Đã đăng ký','Registered'):hasConflict(item)?t('Trùng lịch','Conflict'):item.status||t('Có trong danh mục','In catalog')
    ]),!hasCatalog()?'':subject?t('Không có lớp phù hợp.','No matching sections.'):t('Chọn một môn để xem các lớp.','Select a subject to view sections.'));
    const course=alternatives.find(item=>item.id===selected);
    table(detail.body,[t('Lịch học','Schedule'),t('Hình thức','Format'),t('Nhóm TH','Lab group'),t('Phòng','Room'),t('Giảng viên','Instructor'),t('Thời gian','Date range')],(course?.sessions||[]).map(session=>[
      (english?(session.day===8?'Sunday':'Day '+session.day):dayName(session.day))+' · '+t('Tiết','Periods')+' '+session.from+'–'+session.to,
      ({theory:t('Lý thuyết','Theory'),practice:t('Thực hành','Lab'),online:t('Trực tuyến','Online')})[scheduleKind(course,session)]||'—',
      session.group||'—',session.room||'—',session.teacherName||session.teacher||'—',[session.start,session.end].filter(Boolean).join(' → ')
    ]),!hasCatalog()?'':course?t('Lớp này chưa có chi tiết lịch học.','No schedule details for this section.'):t('Chọn một lớp học phần để xem chi tiết.','Select a class section to view details.'));
    const register=action(t('Đăng ký môn học','Register section'),()=>{if(course)return registerCourse(course)});
    register.className='portal-primary registration-submit';
    register.disabled=!course||!canRegister()||hasConflict(course)||saved().some(item=>normalize(item.name)===normalize(course.name));
    detail.body.append(register);
    table(done.body,[t('Mã LHP','Class ID'),t('Tên môn học','Subject'),t('Lớp dự kiến','Class group'),t('Tín chỉ','Credits'),t('Học phí dự kiến','Estimated fee'),t('Lần lưu gần nhất','Last saved'),t('Trạng thái','Status')],saved().map(item=>[
      item.id,item.name,item.nominals?.join(', ')||'—',item.credits,
      money(fees?tuition(item,fees).total:null),
      state.submittedAt?date.format(new Date(state.submittedAt)):'—',t('Đã đăng ký','Registered')
    ]),correctTerm()?t('Chưa có lớp đã đăng ký.','No registered sections.'):'');
  }
  async function registerCourse(course){
    if(!canRegister())return;
    busy=true;termSelect.disabled=true;render();
    message.textContent=t('Đang lưu đăng ký…','Saving registration…');
    try{
      const latest=await rpc('registration_status');
      if(root.hidden)return;
      state=latest;
      if(state.phase!=='open'||(state.roundId??null)!==roundId||Number(state.semester||activeTerm)!==activeTerm)throw Error(t('Đợt đăng ký đã thay đổi. Vui lòng tải lại trang.','The registration round changed. Reload this page.'));
      const enrolled=saved();
      if(enrolled.some(item=>normalize(item.name)===normalize(course.name)))throw Error(t('Bạn đã đăng ký một lớp của môn này.','You already registered a section for this subject.'));
      if(hasConflict(course))throw Error(t('Lớp này trùng lịch với lớp đã đăng ký.','This section conflicts with a registered class.'));
      state=await rpc('submit_registration',{p_ids:[...enrolled.map(item=>item.id),course.id]});
      if(root.hidden)return;
      message.textContent='';resultNote.textContent=t('Đã đăng ký ','Registered ')+course.name;
      done.section.scrollIntoView({block:'start'});
    }catch(error){if(!root.hidden){message.textContent='';resultNote.textContent=error.message;resultNote.scrollIntoView({block:'nearest'})}}
    finally{busy=false;termSelect.disabled=false;if(!root.hidden)render();}
  }
  termSelect.onchange=()=>{subject='';selected='';search.value='';resultNote.textContent='';render()};
  const expires=Date.parse(state.closesAt)-clockOffset-Date.now();
  if(roundOpen()&&Number.isFinite(expires)&&expires<2147483647){
    setTimeout(()=>{if(!root.hidden)render()},Math.max(0,expires)+20);
  }
  search.oninput=()=>{subject='';selected='';render()};
  only.onchange=render;
  message.textContent='';
  render();
}
