(() => {
  'use strict';
  const landing = document.getElementById('landingView');
  const nav = document.getElementById('homeTabs');
  if (!landing || !nav) return;
  const t=window.StudyTLanguage.t;
  const admin = document.body.dataset.studytEnrollment === 'admin';
  const account = () => typeof me === 'undefined' ? null : me;
  const client = () => typeof sb === 'undefined' ? null : sb;
  const fields = [
    ['THÔNG TIN CÁ NHÂN', [['name','Họ và tên',true],['email','Email'],['gender','Giới tính'],['ethnicity','Dân tộc'],
      ['nationality','Quốc tịch'],['birthplace','Nơi sinh'],['religion','Tôn giáo'],['residence','Nơi sống']]],
    ['THÔNG TIN ĐÀO TẠO', [['studentCode','Mã số sinh viên'],['class','Lớp',true],['cohort','Khóa'],['major','Khoa',true],['specialty','Chuyên ngành'],
      ['level','Bậc đào tạo',true],['program','Loại hình đào tạo',true],['status','Trạng thái']]]
  ];
  function cohortFromClass(value) {
    const prefix=String(value??'').trim().match(/^([0-9]{2})(?![0-9])/);
    return prefix?t('Khóa')+' '+prefix[1]:'';
  }

  const countryCodes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
  const regionNames=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames('vi',{type:'region'}):null;
  const countries=countryCodes.map(code=>regionNames?.of(code)||code).sort((a,b)=>a.localeCompare(b,'vi'));
  // Vietnamese ethnic groups, following the General Statistics Office classification.
  const ethnicities='Kinh|Tày|Thái|Mường|Khmer|Hoa|Nùng|Mông|Dao|Gia Rai|Ngái|Ê Đê|Ba Na|Xơ Đăng|Sán Chay|Cơ Ho|Chăm|Sán Dìu|Hrê|Mnông|Raglay|Xtiêng|Bru Vân Kiều|Thổ|Giáy|Cơ Tu|Gié Triêng|Mạ|Khơ Mú|Co|Tà Ôi|Chơ Ro|Kháng|Xinh Mun|Hà Nhì|Chu Ru|Lào|La Chí|La Ha|Phù Lá|La Hủ|Lự|Lô Lô|Chứt|Mảng|Pà Thẻn|Cơ Lao|Cống|Bố Y|Si La|Pu Péo|Brâu|Ơ Đu|Rơ Măm'.split('|');
  const declarationChoices={
    ethnicity:ethnicities,level:['Trung cấp', 'Cao đẳng', 'Đại học', 'Thạc sĩ', 'Tiến sĩ'],
    program:['Chính quy', 'Vừa làm vừa học', 'Đào tạo từ xa'],gender:['Nam','Nữ'],nationality:countries,birthplace:'An Giang|Bắc Ninh|Cà Mau|Cần Thơ|Cao Bằng|Đà Nẵng|Đắk Lắk|Điện Biên|Đồng Nai|Đồng Tháp|Gia Lai|Hà Nội|Hà Tĩnh|Hải Phòng|Huế|Hưng Yên|Khánh Hòa|Lai Châu|Lâm Đồng|Lạng Sơn|Lào Cai|Nghệ An|Ninh Bình|Phú Thọ|Quảng Ngãi|Quảng Ninh|Quảng Trị|Sơn La|Tây Ninh|Thanh Hóa|Thái Nguyên|Thành phố Hồ Chí Minh|Tuyên Quang|Vĩnh Long|Nước ngoài'.split('|')};
  const fieldIcons={
    name:'user',email:'mail',gender:'users',ethnicity:'users',nationality:'badge',birthplace:'pin',
    religion:'book',residence:'home',studentCode:'badge',class:'users',cohort:'calendar',major:'book',
    specialty:'layers',level:'start',program:'sheet',status:'clipboard'
  };
  const studentPanes={'academic-profile':'badge','academic-declare':'sheet','academic-survey':'clipboard'};
  function glyph(node,name) {
    if(!name || !node.closest('.academic-student'))return node;
    node.classList.add('academic-with-icon');
    node.insertAdjacentHTML('afterbegin',window.StudyTUI.icon(name));
    return node;
  }
  function fieldLabel(parent,label,name) {
    const wrap=make('label',null,parent);
    glyph(make('span',label,wrap),fieldIcons[name]);
    return wrap;
  }
  const types = {study_docs:'Tài liệu', practices:'Bài ôn', exams:'Kỳ thi', study_folders:'Môn học', study_chapters:'Chương', study_years:'Năm học trong Bài ôn'};
  const statuses = ['Chưa xác nhận','Đang học','Bảo lưu','Đã tốt nghiệp','Ngừng học'];
  const dateText = value => new Intl.DateTimeFormat(document.documentElement.lang==='en'?'en-GB':'vi-VN',
    {dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(value));
  const make = (tag,text,parent,className) => {
    const item = document.createElement(tag);
    if (text !== null) item.textContent = text;
    if (className) item.className = className;
    parent?.append(item);
    return item;
  };
  function button(parent,title,fn,primary=false) {
    const b=make('button',title,parent,primary?'primary':'ghost');
    b.type='button';
    b.onclick=fn;
    if(title==='Đăng xuất')glyph(b,'logout');
    return b;
  }
  function pane(key,title) {
    const wrapper=make('section',null,landing,'home-pane academic-page');
    wrapper.dataset.pane=key;
    if(studentPanes[key])wrapper.classList.add('academic-student');
    glyph(make('h2',title,wrapper),studentPanes[key]);
    return make('div',null,wrapper,'academic-body');
  }
  function section(parent,title) {
    const card=make('section',null,parent,'academic-card');
    make('h3',title,card);
    return card;
  }
  function notice(parent,text='') {
    const p=make('p',text,parent,'academic-notice');
    p.setAttribute('role','status');
    return p;
  }
  function input(parent,label,name,value='',type='text',required=false) {
    const wrap=fieldLabel(parent,label,name);
    const box=make('input',null,wrap);
    box.type=type;
    box.name=name;
    box.value=value;
    box.required=required;
    if (type==='text') box.maxLength=200;
    return box;
  }
  function select(parent,label,name,values,value='',placeholder='Chọn một mục') {
    const wrap=fieldLabel(parent,label,name);
    const box=make('select',null,wrap);
    box.name=name;
    if (placeholder) box.add(new Option(placeholder,''));
    for (const item of values) {
      const [id,text]=Array.isArray(item)?item:[item,item];
      box.add(new Option(t(text),id));
    }
    box.value=value || (placeholder?'':String(Array.isArray(values[0]) ? values[0][0] : values[0] ?? ''));
    box.required=Boolean(placeholder);
    return box;
  }
  function form(parent) { return make('form',null,parent,'academic-form'); }
  function values(form) { return Object.fromEntries(new FormData(form)); }
  async function rpc(name,args) {
    const api=client();
    if (!api || !account()) throw Error('Hãy đăng nhập lại.');
    const {data,error}=await api.rpc('studyt_'+name,args);
    if (error) {
      if (['PGRST202','42883'].includes(error.code)) throw Error('Máy chủ chưa cập nhật tính năng Thông tin chung.');
      throw error;
    }
    return data;
  }
  function submit(panel,title,handler,searching=false) {
    const send=make('button',title,panel,'primary');
    send.type='submit';
    glyph(send,title==='Nộp khảo sát'?'checked':'save');
    const status=notice(panel);
    panel.onsubmit=async event=>{
      event.preventDefault();
      if(send.disabled) return;
      send.disabled=true;
      status.textContent=searching?'Đang tìm…':'Đang lưu…';
      try {
        await handler(values(panel));
        status.textContent=searching?'':'Đã lưu.';
      } catch(error) { status.textContent=error.message; }
      finally { send.disabled=false; }
    };
    return status;
  }
  function dates(panel) {
    input(panel,'Mở lúc (giờ Việt Nam)','opens','','datetime-local',true);
    input(panel,'Đóng lúc (giờ Việt Nam)','closes','','datetime-local',true);
  }
  function withOffset(data) {
    return {...data,opens:data.opens+':00+07:00',closes:data.closes+':00+07:00'};
  }
  function menuIcon(parent,symbol,fallback) {
    const icon=make('span',null,parent,'ic');
    icon.setAttribute('aria-hidden','true');
    if(typeof window.I3==='function' && document.getElementById('ic-'+symbol)) {
      icon.innerHTML=window.I3(symbol);
    } else icon.textContent=fallback;
  }

  function buildMenu(title,symbol,fallback,items) {
    const group=make('div',null,null,'study-other academic-nav');
    const anchor=nav.querySelector('button[data-p="home"]');
    if(anchor) anchor.after(group);
    else nav.prepend(group);

    const learning=nav.querySelector('button[data-p="tk"], .study-admin-learning-toggle');
    const compact=window.matchMedia('(max-width:700px)');
    const toggle=make('button','',group,'study-other-toggle');
    toggle.type='button';
    toggle.setAttribute('aria-label',title);
    toggle.setAttribute('aria-controls','academic-nav-items');
    menuIcon(toggle,symbol,fallback);
    make('span',title,toggle,'study-other-label');
    make('span','',toggle,'study-other-chevron').setAttribute('aria-hidden','true');
    const list=make('div',null,group,'study-other-items');
    list.id='academic-nav-items';
    function setExpanded(open) {
      list.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      group.classList.toggle('is-expanded',open);
    }
    toggle.onclick=()=>{
      const open=list.hidden;
      if(open && compact.matches) {
        nav.querySelector('.study-other:not(.academic-nav) .study-other-toggle[aria-expanded="true"]')?.click();
        if(admin) {
          if(learning?.getAttribute('aria-expanded')==='true') learning.click();
        } else {
          nav.classList.remove('nv-open');
          nav.classList.add('nv-fold');
          learning?.classList.remove('nv-x');
          learning?.setAttribute('aria-expanded','false');
        }
      }
      setExpanded(open);
    };
    setExpanded(false);
    if(learning) new MutationObserver(()=>{
      if(compact.matches && learning.getAttribute('aria-expanded')==='true') setExpanded(false);
    }).observe(learning,{attributes:true,attributeFilter:['aria-expanded']});
    for(const [key,label,iconName,iconFallback,open] of items) {
      const b=make('button',null,list);
      menuIcon(b,iconName,iconFallback);
      make('span',label,b);
      b.type='button';
      b.dataset.p=key;
      b.onclick=open;
      new MutationObserver(()=>{
        if(b.classList.contains('on')) b.setAttribute('aria-current','page');
        else b.removeAttribute('aria-current');
      }).observe(b,{attributes:true,attributeFilter:['class']});
    }
    group.addEventListener('keydown',event=>{
      if(event.key!=='Escape' || list.hidden) return;
      setExpanded(false);
      toggle.focus();
    });
    document.addEventListener('click',event=>{
      if(!list.hidden && (!group.contains(event.target) || (compact.matches && list.contains(event.target)))) {
        setExpanded(false);
      }
    });
  }

  let reloadRound;
  if (admin) {
    const root=pane('academic-admin','Quản lý thông tin sinh viên');
    const inbox=pane('academic-survey-inbox','Tiếp thu bài khảo sát');
    buildMenu('Quản lý sinh viên','cap','🎓',[
      ['academic-admin','Quản lý thông tin sinh viên','cards','🪪',()=>loadAdmin(root,false)],
      ['academic-survey-inbox','Tiếp thu bài khảo sát','inbox','📥',()=>loadSurveyInbox(inbox)]
    ]);
    reloadRound=container=>loadAdmin(container,true);
  } else {
    const profile=pane('academic-profile','Thông tin học viên');
    const declare=pane('academic-declare','Kê khai thông tin');
    const survey=pane('academic-survey','Khảo sát sự kiện');
    buildMenu('Thông tin chung','openbook','📖',[
      ['academic-profile','Thông tin học viên','cap','🎓',()=>loadStudent(true)],
      ['academic-declare','Kê khai thông tin','doc','📄',()=>loadStudent(true)],
      ['academic-survey','Khảo sát sự kiện','clip','📋',()=>{loadStudent(true);loadSurveyHistory();}]
    ]);
    const dialog=make('dialog',null,document.body,'academic-gate academic-student');
    dialog.setAttribute('aria-label','Khảo sát sự kiện bắt buộc');
    dialog.addEventListener('cancel',event=>event.preventDefault());
    let currentId=null, currentSurvey=null, revision=0, historyRevision=0;
    const surveyStatus=make('div',null,survey);
    const surveyHistory=make('div',null,survey);
    async function loadSurveyHistory() {
      const request=++historyRevision;
      const id=account()?.id;
      if(!id) return;
      surveyHistory.replaceChildren();
      const card=section(surveyHistory,'Khảo sát đã thực hiện');
      glyph(card.querySelector('h3'),'clock');
      const status=notice(card,'Đang tải lịch sử…');
      try {
        const items=await rpc('survey_history');
        if(request!==historyRevision || account()?.id!==id) return;
        status.textContent=items.length?'':'Bạn chưa nộp khảo sát nào.';
        for(const item of items) {
          surveyEntry(card,quarterLabel(item.quarter)+' · '+item.title,item,item.questions);
        }
      } catch(error) {
        if(request===historyRevision && account()?.id===id) status.textContent=error.message;
      }
    }
    function showProfile(data) {
      profile.replaceChildren();
      for (const [heading,items] of fields) {
        const box=make('dl',null,section(profile,heading),'academic-dl');
        for(const [key,label] of items) {
          const cell=make('div',null,box);
          glyph(make('dt',label,cell),fieldIcons[key]);
          const value=key==='cohort'?cohortFromClass(data.fields.class):
            key==='status'?data.fields.status||data.status:data[key]||data.fields[key];
          make('dd',value || 'Chưa có thông tin',cell);
        }
      }
    }
    function setupStudentCode(box) {
      box.pattern='[0-9]{4,20}';
      box.inputMode='numeric';
      box.maxLength=20;
    }
    function matchEthnicity(value) {
      const normalize=name=>name.toLocaleLowerCase('vi').normalize('NFC').replace(/[\s-]+/g,'');
      const match=normalize(value);
      const aliases={khơme:'Khmer',raglai:'Raglay',cờlao:'Cơ Lao',colao:'Cơ Lao',hmông:'Mông'};
      return aliases[match] || ethnicities.find(name=>normalize(name)===match) || value;
    }
    function showDeclaration(data) {
      declare.replaceChildren();
      const card=section(declare,'CẬP NHẬT HỒ SƠ');
      card.classList.add('academic-declaration-card');
      if(!data.until) {
        glyph(make('p','Hiện không trong thời gian kê khai.',card),'info');
        if(!data.fields.studentCode && data.fields.name && data.fields.class) {
          const supplement=form(card);
          glyph(make('p','Bạn có thể bổ sung MSSV một lần.',supplement,'academic-wide'),'badge');
          const code=input(supplement,'Mã số sinh viên','studentCode','','text',true);
          setupStudentCode(code);
          submit(supplement,'Bổ sung MSSV',async ({studentCode})=>{
            const updated=await rpc('register_student_code',{p_code:studentCode});
            showProfile(updated);
            showDeclaration(updated);
          });
        }
        return;
      }
      glyph(make('p',t('Hạn kê khai đến {date} (giờ Việt Nam)',{date:dateText(data.until)}),card,'academic-deadline'),'clock');
      const edit=form(card);
      for (const [,items] of fields) {
        for(const [key,label,required] of items) {
          if(['email','cohort','residence'].includes(key)) continue;
          if(key==='status') {
            select(edit,label,key,statuses.slice(1),data.fields.status ||
              (statuses.slice(1).includes(data.status)?data.status:''));
          } else if(key==='major' && data.majors.length) {
            const selected=data.fields.major || data.major || '';
            select(edit,label,key,[...new Set([...data.majors,...(selected?[selected]:[])])],selected);
          } else if(declarationChoices[key]) {
            const stored=data.fields[key]||'';
            const choices=declarationChoices[key];
            const matching=key==='ethnicity'?matchEthnicity(stored):stored;
            const legacy=stored&&!choices.includes(matching);
            const useLegacy=legacy&&key!=='ethnicity';
            const options=useLegacy?[...choices,[stored,stored+' (đã lưu)']]:choices;
            const box=select(edit,label,key,options,legacy&&!useLegacy?'':matching);
            box.required=Boolean(required || (legacy&&key!=='ethnicity'));
            if(legacy&&key==='ethnicity')box.options[0].textContent=t('Đã lưu: {value}',{value:stored});
          } else {
            const box=input(edit,label,key,data.fields[key]||data[key]||'','text',required);
            if(key==='studentCode') setupStudentCode(box);
            if(key==='class') {
              const section=fieldLabel(edit,'Khóa','cohort');
              const preview=make('output',null,section,'academic-notice');
              const refresh=()=>{preview.textContent=cohortFromClass(box.value)||'Chưa xác định';};
              box.addEventListener('input',refresh);
              refresh();
            }
          }
        }
      }
      submit(edit,'Lưu kê khai',async record=>{
        const updated=await rpc('declare',{p_fields:record});
        showProfile(updated);
      });
    }
    function showSurvey(data) {
      surveyStatus.replaceChildren();
      const card=section(surveyStatus,data.title);
      glyph(card.querySelector('h3'),'clipboard');
      if (!data.due) {
        glyph(make('p','Bạn đã hoàn thành khảo sát của quý này.',card),'checked');
        if(dialog.open) dialog.close();
        currentSurvey=null;
        return;
      }
      if (dialog.open && currentSurvey===JSON.stringify(data)) return;
      if (typeof examRun !== 'undefined' && examRun && !examRun.submitted
          && document.getElementById('examView')?.getBoundingClientRect().height>0 &&
          document.getElementById('exRun')?.getBoundingClientRect().height>0) return;
      currentSurvey=JSON.stringify(data);
      dialog.replaceChildren();
      glyph(make('h2','Khảo sát sự kiện',dialog),'clipboard');
      glyph(make('h3',data.title,dialog),'book');
      glyph(make('p','Khảo sát bắt buộc theo quý. Vui lòng chọn một phương án cho mỗi câu.',dialog),'info');
      const edit=form(dialog);
      edit.classList.add('academic-survey-form');
      data.questions.forEach(({prompt,choices},i)=>{
        const group=make('fieldset',null,edit);
        const legend=make('legend',null,group);
        make('span',(i+1)+'. '+prompt,legend);
        choices.forEach((choice,j)=>{
          const label=make('label',null,group,'academic-choice');
          const option=make('input',null,label);
          option.type='radio';
          option.name=String(i);
          option.value=j;
          option.required=true;
          glyph(make('span',choice,label),'sheet');
        });
      });
      submit(edit,'Nộp khảo sát',async record=>{
        await rpc('answer_survey',{p_quarter:data.quarter,p_answers:data.questions.map((_,i)=>Number(record[i]))});
        await loadStudent(true);
        if(survey.parentElement.classList.contains('on')) await loadSurveyHistory();
      });
      button(dialog,'Đăng xuất',()=>window.doLogout());
      if (!dialog.open) dialog.showModal();
    }
    async function loadStudent(render=false) {
      const id=account()?.id;
      if(!id || !document.body.classList.contains('authed') || document.body.classList.contains('ff-restricted')) {
        ++revision;
        ++historyRevision;
        currentId=null;currentSurvey=null;
        if(dialog.open) dialog.close();
        [profile,declare,surveyStatus,surveyHistory].forEach(body=>body.replaceChildren());
        return;
      }
      const request=++revision;
      try {
        const data=await rpc('academic_read');
        if(request!==revision || account()?.id!==id || !data) return;
        if (render || currentId!==id) {
          showProfile(data);showDeclaration(data);
        }
        currentId=id;
        showSurvey(data.survey);
      } catch(error) {
        if(request!==revision) return;
        for(const body of [profile,declare,surveyStatus]) {
          if(body.closest('.home-pane')?.classList.contains('on') || !body.childElementCount) {
            body.replaceChildren();notice(body,error.message);
          }
        }
      }
    }
    new MutationObserver(()=>loadStudent()).observe(document.body,{attributes:true,attributeFilter:['class']});
    window.addEventListener('focus',()=>loadStudent());
    setInterval(()=>{if(document.visibilityState==='visible')loadStudent();},60000);
    loadStudent();
  }

  const saveAction=(action,data)=>rpc('academic_manage',{p_action:action,p_data:data});
  async function loadAdmin(root,roundsOnly) {
    root.replaceChildren(notice(null,'Đang tải cấu hình…'));
    try {
      const data=await rpc('academic_admin_data',{p_query:''});
      root.replaceChildren();
      if(roundsOnly) return rounds(root,data);
      catalogs(root,data);
      declarations(root,data);
      students(root,data);
      audiences(root,data);
    } catch(error) { root.replaceChildren(notice(null,error.message)); }
  }
  const semesterOptions=[1,2,3].map(number=>[number,t('Học kỳ')+' '+number]);
  function addYearSemester(edit){
    const field=input(edit,'Năm bắt đầu năm học','value','','number',true);
    field.min=2000;field.max=2199;
    select(edit,'Học kỳ','semester',semesterOptions);
  }
  function catalogs(root,data) {
    const card=section(root,'Khóa, khoa và năm học');
    const list=(items)=>items.join(', ') || 'Chưa có';
    make('p','Khóa: '+list(data.cohorts),card);
    const khoa=make('div',null,card,'academic-khoa');
    make('p','Khoa:'+(data.majors.length?'':' Chưa có'),khoa);
    for(const name of data.majors){
      const row=make('div',null,khoa,'academic-row');
      make('span',name,row);
      button(row,'Sửa',async()=>{
        const value=prompt(t('Tên mới cho khoa'),name);
        if(value==null||!value.trim()||value.trim()===name)return;
        try{await rpc('manage_khoa',{p_action:'rename',p_old:name,p_new:value.trim()});await loadAdmin(root,false);}
        catch(error){alert(error.message);}
      });
      button(row,'Xóa',async()=>{
        if(!confirm(t('Xóa khoa')+' "'+name+'"? '+t('Sinh viên đang thuộc khoa này sẽ về trạng thái chưa xác nhận khoa.')))return;
        try{await rpc('manage_khoa',{p_action:'delete',p_old:name});await loadAdmin(root,false);}
        catch(error){alert(error.message);}
      });
    }
    make('p','Năm học và học kỳ: '+list((data.semesters||[]).map(({year,semester})=>year+'–'+(year+1)+' · HK'+semester)),card);
    for(const [key,label] of [['cohort','Khóa'],['major','Khoa'],['year','Năm bắt đầu năm học']]) {
      const edit=form(card);
      if(key==='year')addYearSemester(edit);else input(edit,label,'value','','text',true);
      submit(edit,'Thêm '+(key==='year'?'năm học':label.toLowerCase()),async record=>{
        await saveAction(key,record);
        await loadAdmin(root,false);
      });
    }
  }
  function declarations(root,data) {
    const card=section(root,'Thời gian kê khai');
    make('p','Tài khoản mới có thêm 7 ngày kê khai kể từ thời điểm tạo.',card);
    for(const w of data.windows) {
      const row=make('div',null,card,'academic-row');
      make('span',dateText(w.opens_at)+' – '+dateText(w.closes_at),row);
      button(row,'Xóa đợt',async()=>{
        if(!confirm('Xóa khoảng thời gian kê khai này?')) return;
        try {await saveAction('cancel_declaration',{id:w.id});await loadAdmin(root,false);}
        catch(error) {alert(error.message);}
      });
    }
    const edit=form(card);
    dates(edit);
    submit(edit,'Thêm đợt kê khai',async record=>{
      await saveAction('declaration',withOffset(record));
      await loadAdmin(root,false);
    });
  }
  function students(root,data) {
    const card=section(root,'Xác nhận khóa, khoa và trạng thái');
    const search=form(card);
    input(search,'Tìm theo tên, tên đăng nhập hoặc email','q','','search',true);
    const matches=make('div',null,card,'academic-results');
    submit(search,'Tìm học viên',async ({q})=>{
      const result=await rpc('academic_admin_data',{p_query:q});
      matches.replaceChildren();
      if(!result.students.length) make('p','Không tìm thấy học viên.',matches);
      for(const student of result.students) {
        const entry=make('details',null,matches,'academic-record');
        make('summary',[student.full_name,student.username,student.email].filter(Boolean).join(' · '),entry);
        const list=make('dl',null,entry,'academic-dl');
        for(const [key,label] of fields.flatMap(([,items])=>items)) {
          if(!student.declared?.[key]) continue;
          const cell=make('div',null,list);
          make('dt',label+' đã khai',cell);make('dd',student.declared[key],cell);
        }
        const edit=form(entry);
        const cohort=select(edit,'Khóa đã xác nhận','cohort',data.cohorts,student.cohort,'Chưa xác nhận');
        const major=select(edit,'Khoa đã xác nhận','major',data.majors,student.major,'Chưa xác nhận');
        cohort.required=false;major.required=false;
        select(edit,'Trạng thái','status',statuses,student.status || statuses[0],null);
        submit(edit,'Lưu xác nhận',record=>saveAction('student',{...record,id:student.id}));
      }
    },true);
  }
  const quarterLabel=value=>{
    const [year,month]=value.split('-').map(Number);
    return t('Quý {quarter} / {year}',{quarter:Math.ceil(month/3),year});
  };

  function surveyEntry(parent,title,response,questions) {
    const entry=make('details',null,parent,'academic-record academic-survey-entry');
    const summary=make('summary',null,entry);
    glyph(make('strong',title,summary),'clipboard');
    make('span',dateText(response.submittedAt),summary,'academic-survey-date');
    const answers=make('ol',null,entry,'academic-answer-list');
    questions.forEach((question,i)=>{
      const field=make('li',null,answers);
      make('strong',question.prompt,field);
      glyph(make('span',question.choices[response.answers[i]]??'Không có câu trả lời',field),'check');
    });
  }

  async function loadSurveyInbox(root) {
    const loading=notice(null,'Đang tải bài khảo sát…');
    root.replaceChildren(loading);
    const card=section(null,'Bài khảo sát đã nộp');
    const filters=make('div',null,card,'academic-form');
    const results=make('div',null,card,'academic-results');
    const counts=notice(results);
    const list=make('div',null,results,'academic-results');
    const pagination=make('div',null,results,'academic-pagination');
    let quarterControl, revision=0, selectedQuarter, exporting=false;
    const exportStatus=notice(card);
    const exportButton=button(filters,'Xuất Excel',async ()=>{
      const quarter=selectedQuarter;
      if(!quarter || exporting) return;
      exporting=true;
      exportButton.disabled=true;
      exportStatus.textContent='Đang tạo Excel…';
      try {
        const data=await rpc('survey_export',{p_quarter:quarter});
        await window.StudyTSurveyExcel.download(quarter,quarterLabel(quarter),data.title,data.questions,data.responses,dateText);
        exportStatus.textContent='Đã tạo file Excel.';
      } catch(error) { exportStatus.textContent=error.message; }
      finally { exporting=false; exportButton.disabled=!selectedQuarter; }
    },true);
    exportButton.disabled=true;
    async function draw(quarter=null,page=0) {
      const request=++revision;
      counts.textContent='Đang tải…';
      selectedQuarter=null; exportButton.disabled=true;
      list.replaceChildren();
      pagination.replaceChildren();
      try {
        const data=await rpc('survey_inbox',{p_quarter:quarter,p_page:page});
        if(request!==revision || !card.isConnected) return;
        if(!quarterControl) {
          quarterControl=select(filters,'Quý khảo sát','quarter',
            data.quarters.map(q=>[q,quarterLabel(q)]),data.quarter,null);
          filters.prepend(quarterControl.parentElement);
          quarterControl.onchange=()=>draw(quarterControl.value);
        }
        selectedQuarter=data.total ? data.quarter : null;
        exportButton.disabled=exporting || !selectedQuarter;
        counts.textContent=data.title+' · '+data.total+' bài đã nộp';
        if(!data.responses.length) {
          notice(list,'Chưa có bài nộp trong quý này.');
          return;
        }
        for(const response of data.responses) surveyEntry(list,response.name,response,data.questions);
        if(page>0) button(pagination,'Trang trước',()=>draw(data.quarter,page-1));
        if(data.hasMore) button(pagination,'Trang sau',()=>draw(data.quarter,page+1));
      } catch(error) {
        if(request===revision) counts.textContent=error.message;
      }
    }

    try {
      const data=await rpc('academic_admin_data',{p_query:''});
      if(loading.parentElement!==root) return;
      root.replaceChildren(card);
      await draw();
      if(card.parentElement===root) surveyEditor(root,data);
    } catch(error) {
      if(loading.parentElement===root) loading.textContent=error.message;
    }
  }
  function surveyEditor(root,data) {
    const card=section(root,'Khảo sát theo quý');
    make('p','Quý hiện tại đã có '+data.responseCount+' lượt nộp.',card);
    const edit=form(card);
    input(edit,'Ngày đầu quý (ví dụ 01/01, 01/04, 01/07, 01/10)','quarter',data.survey.quarter,'date',true);
    input(edit,'Tên khảo sát','title',data.survey.title,'text',true);
    const label=make('label','Mỗi dòng gồm câu hỏi và các phương án, cách nhau bằng dấu |',edit);
    label.className='academic-wide';
    const text=make('textarea',null,label);
    text.name='questions';text.rows=6;text.required=true;
    text.value=data.survey.questions.map(q=>[q.prompt,...q.choices].join(' | ')).join('\n');
    submit(edit,'Lưu bộ câu hỏi',record=>{
      const questions=record.questions.split(/\r?\n/).filter(line=>line.trim()).map(line=>{
        const [prompt,...choices]=line.split('|').map(s=>s.trim());
        return {prompt,choices};
      });
      return saveAction('survey',{...record,questions});
    });
  }
  function rounds(root,data) {
    const card=section(root,'Đợt đăng ký theo khóa và khoa');
    make('p','Công bố danh mục lớp đúng năm học và học kỳ trước khi tạo đợt. Sinh viên tự vào đợt theo Lớp (2 số đầu = khóa) và Khoa đã kê khai, không cần chờ xác nhận.',card);
    const setup=make('details',null,card,'academic-round-catalog');
    make('summary','Thêm năm học hoặc khóa',setup);
    for(const [key,label] of [['year','Năm bắt đầu năm học'],['cohort','Khóa']]){
      const addForm=form(setup);
      if(key==='year')addYearSemester(addForm);else input(addForm,label,'value','','text',true);
      submit(addForm,key==='year'?'Thêm năm học':'Thêm khóa',async record=>{
        await saveAction(key,record);await loadAdmin(root,true);
      });
    }
    for(const row of data.rounds) {
      const detail=make('div',null,card,'academic-row');
      make('span',row.academic_year+'–'+(row.academic_year+1)+' · HK'+(row.semester||'—')+' · '+row.cohort+' · '+row.major+' · '+dateText(row.opens_at)+' – '+dateText(row.closes_at),detail);
      const remove=button(detail,'Xóa đợt',async()=>{
        const label=row.academic_year+'–'+(row.academic_year+1)+' · HK'+(row.semester||'—')+' · '+row.cohort+' · '+row.major;
        if(!confirm(t('Bạn có muốn xóa đợt đăng ký này?')+'\n'+label))return;
        remove.disabled=true;
        try {await rpc('delete_registration_round',{p_id:row.id});await loadAdmin(root,true);}
        catch(error){alert(error.message);remove.disabled=false;}
      });
    }
    const edit=form(card);
    const year=select(edit,'Năm học','year',data.years.map(y=>[y,y+'–'+(y+1)]));
    const semester=select(edit,'Học kỳ','semester',[]);
    function filterSemesters(){
      semester.options.length=1;
      for(const row of data.semesters||[])if(Number(year.value)===row.year){
        make('option',t('Học kỳ')+' '+row.semester,semester).value=row.semester;
      }
    }
    year.onchange=filterSemesters;filterSemesters();
    select(edit,'Khóa','cohort',data.cohorts);
    select(edit,'Khoa','major',data.majors);
    dates(edit);
    submit(edit,'Tạo đợt đăng ký',async record=>{
      await saveAction('round',withOffset(record));
      await loadAdmin(root,true);
    });
  }
  function audiences(root,data) {
    const card=section(root,'Đối tượng được xem tài liệu, bài ôn và kỳ thi');
    make('p','Có thể thêm nhiều cặp khóa và khoa. Nội dung chưa gán đối tượng tiếp tục theo quyền công bố hiện có.',card);
    const search=form(card);
    select(search,'Loại nội dung','kind',Object.entries(types),'study_docs',null);
    input(search,'Tên nội dung (để trống để xem nội dung gần đây)','q','','search');
    const selected=make('div',null,card,'academic-results');
    let revision=0;
    submit(search,'Tìm nội dung',async ({kind,q})=>{
      const current=++revision;
      selected.replaceChildren();
      const titleColumn=kind==='study_years'?null:'title';
      let query=client().from(kind).select(titleColumn?'id,title':'*');
      if (titleColumn && q.trim()) query=query.ilike(titleColumn,'%'+q.trim()+'%');
      const {data:items,error}=await query.order('created_at',{ascending:false}).limit(60);
      if(error) throw error;
      if(current!==revision) return;
      const edit=form(selected);
      const label=item=>item.title || item.name || [item.start_year,item.end_year].filter(Boolean).join('–') || item.id;
      const item=select(edit,'Nội dung','item',(items||[]).filter(x=>titleColumn||label(x).toString().toLowerCase().includes(q.trim().toLowerCase())).map(x=>[x.id,label(x)]));
      const pairs=make('div',null,edit,'academic-wide');
      const choose=async ()=>{
        pairs.replaceChildren();
        const id=item.value;
        if(!id)return;
        try {
          const list=await rpc('audience_read',{p_kind:kind,p_item:id});
          if(item.value!==id || current!==revision) return;
          if(!list.length) notice(pairs,'Chưa đặt đối tượng riêng.');
          for(const pair of list){
            const row=make('div',null,pairs,'academic-row');
            make('span',pair.cohort+' · '+pair.major,row);
            button(row,'Bỏ cặp này',async()=>{
              if(!confirm('Bỏ cặp khóa và khoa? Khi bỏ cặp cuối, nội dung trở về quyền công bố chung.')) return;
              try {await rpc('audience_write',{p_kind:kind,p_item:id,p_cohort:pair.cohort,p_major:pair.major,p_add:false});await choose();}
              catch(error) {alert(error.message);}
            });
          }
        } catch(error) {notice(pairs,error.message);}
      };
      item.onchange=choose;
      select(edit,'Khóa được xem','cohort',data.cohorts);
      select(edit,'Khoa được xem','major',data.majors);
      submit(edit,'Thêm đối tượng',async record=>{
        await rpc('audience_write',{p_kind:kind,p_item:record.item,p_cohort:record.cohort,p_major:record.major,p_add:true});
        await choose();
      });
    },true);
  }
  window.StudyTAcademic={mountRounds:container=>reloadRound?.(container)};
})();
