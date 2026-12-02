(() => {
  'use strict';
  const t=window.StudyTLanguage.t;
  const kinds={announcement:'Thông báo',assignment:'Bài tập',material:'Tài liệu',question:'Câu hỏi',quiz:'Bài kiểm tra'};
  const kindIcons={announcement:'bell',assignment:'clipboard',quiz:'checked',question:'info',material:'book'};
  const labels={submitted:'Đã nộp',withdrawn:'Đã hủy nộp',returned:'Đã trả bài'};
  const tabs={stream:'Bảng tin',work:'Bài tập trên lớp',people:'Mọi người',grades:'Điểm'};
  const date=new Intl.DateTimeFormat(document.documentElement.lang==='en'?'en-GB':'vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
  const localDate=new Intl.DateTimeFormat('sv-SE',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
  const fmt=value=>date.format(new Date(value));
  const toLocal=value=>value?localDate.format(new Date(value)).replace(' ','T'):'';
  const toTime=value=>value?value+':00+07:00':null;
  const uid=()=>me?.id;
  const bucket=()=>sb.storage.from('studyt-class-files');
  let group,host,legacy,onPeople,account,active='stream',postId=null,model,revision=0;
  const elem=(tag,text,parent,cls)=>{
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    if(cls)el.className=cls;
    parent?.append(el);
    return el;
  };
  const actionIcons={
    'Bảng tin':'book','Bài tập trên lớp':'layers','Mọi người':'users','Điểm':'start',
    'Đóng':'close','← Quay lại':'back','+ Đăng bài':'plus','Hủy nộp':'back',
    'Xóa bình luận':'trash','Chỉnh sửa':'book','Khôi phục':'refresh','Lưu trữ':'backup','Tạo':'plus','Thông báo mới':'bell','Xem bài tập':'layers','Sao chép mã lớp':'copy'
  };
  const button=(parent,label,click,cls='ghost')=>{
    const b=elem('button',label,parent,cls);
    b.type='button';
    const glyph=actionIcons[label]||(label?.startsWith('↓ ')?'backup':label?.startsWith('Bỏ ')?'close':null);
    if(glyph){
      b.textContent=label.replace(/^(?:← |↓ |\+ )/,'');
      b.insertAdjacentHTML('afterbegin',window.StudyTUI.icon(glyph));
      b.classList.add('st-class-icon-button');
    }
    b.onclick=click;
    return b;
  };
  const status=(parent,msg='')=>{
    const p=elem('p',msg,parent,'st-class-status');
    p.setAttribute('role','status');
    return p;
  };
  const card=(parent,title)=>{
    const el=elem('section',null,parent,'st-class-card');
    if(title)elem('h3',title,el);
    return el;
  };
  const isWork=post=>['assignment','question','quiz'].includes(post.kind);
  const published=post=>post.publish_at && Date.parse(post.publish_at)<=Date.now() && !post.archived;
  const courseworkStatus=(sub,post)=>{
    if(sub?.state==='withdrawn' || !sub?.state) return sub?.joined===false?'Chưa vào lớp':
      (post.due_at && Date.parse(post.due_at)<Date.now()?'Chưa nộp · Quá hạn':'Chưa nộp');
    return labels[sub.state]+(sub.late?' · Nộp muộn':'');
  };
  async function rpc(action,args) {
    const {data,error}=await sb.rpc('studyt_class_'+action,args);
    if(error) {
      if(error.code==='PGRST202')throw Error('Hãy cập nhật SQL lớp học trên Supabase (v28 và v34).');
      throw error;
    }
    return data;
  }
  function field(form,label,name,options={}) {
    const {type='text',value='',required=false,maxLength}=options;
    const wrap=elem('label',label,form);
    const input=elem(type==='textarea'?'textarea':'input',null,wrap);
    if(type!=='textarea')input.type=type;
    input.name=name;
    input.value=value??'';
    input.required=required;
    if(maxLength)input.maxLength=maxLength;
    if(type==='textarea')input.rows=4;
    return input;
  }
  function select(form,label,name,options,value) {
    const input=elem('select',null,elem('label',label,form));
    input.name=name;
    for(const [key,text] of options)input.add(new Option(text,key));
    input.value=value;
    return input;
  }
  function submit(form,label,run) {
    const b=elem('button',label,form,'primary');
    b.type='submit';
    const info=status(form);
    form.onsubmit=async e=>{
      e.preventDefault();
      if(b.disabled)return;
      b.disabled=true;
      info.textContent='Đang lưu…';
      try{await run(new FormData(form));info.textContent='Đã lưu.';}
      catch(error){info.textContent=error.message||'Không lưu được.';}
      finally{b.disabled=false;}
    };
  }
  function dialog(title) {
    const d=elem('dialog',null,document.body,'st-class-dialog');
    const header=elem('header',null,d,'st-class-row');
    elem('h3',title,header);
    button(header,'Đóng',()=>d.close());
    d.addEventListener('close',()=>d.remove(),{once:true});
    d.showModal();
    return d;
  }
  function files(parent,items=[]) {
    if(!items?.length)return;
    const list=elem('div',null,parent,'st-class-files');
    const info=status(parent);
    for(const file of items) button(list,'↓ '+file.name,async ()=>{
      info.textContent='';
      try {
        const {data,error}=await bucket().createSignedUrl(file.path,60,{download:file.name});
        if(error) throw error;
        const link=elem('a',null,document.body);
        link.href=data.signedUrl;
        link.rel='noopener';
        link.click();
        link.remove();
      } catch(error) {info.textContent=error.message;}
    });
  }
  function filePicker(form,initial=[]) {
    initial=initial??[];
    const chosen=initial.slice();
    const input=field(form,'Tệp đính kèm (tối đa 10 tệp, 50 MB mỗi tệp)','files',{type:'file'});
    input.multiple=true;
    const list=elem('div',null,form,'st-class-files');
    function draw(){
      list.replaceChildren();
      for(const [i,file] of chosen.entries())button(list,'Bỏ '+file.name,()=>{chosen.splice(i,1);draw();});
    }
    draw();
    return {input,chosen,initial};
  }
  async function writeWithFiles(picker,groupId,write) {
    const added=[...(picker.input.files||[])];
    const previous=picker.chosen;
    if(added.length+previous.length>10 || added.some(file=>file.size>52428800 || file.name.length>200)){
      throw Error('Mỗi bài có tối đa 10 tệp, 50 MB mỗi tệp và tên dài tối đa 200 ký tự.');
    }
    const uploaded=[];
    const remove=async paths=>{if(paths.length)try{await bucket().remove(paths)}catch{}};
    try{
      for(const file of added) {
        const path=groupId+'/'+uid()+'/'+crypto.randomUUID();
        const {error}=await bucket().upload(path,file,{contentType:'application/octet-stream'});
        if(error)throw error;
        uploaded.push({path,name:file.name});
      }
      await write([...previous,...uploaded]);
    }catch(error){
      await remove(uploaded.map(file=>file.path));
      throw error;
    }
    await remove(picker.initial.filter(file=>!previous.some(old=>old.path===file.path)).map(file=>file.path));
  }

  function editPost(existing,kindValue='assignment',source) {
    const groupId=group.id;
    const draft=existing||source;
    const kind=draft?.kind||kindValue;
    const d=dialog(existing?'Chỉnh sửa '+kinds[kind].toLocaleLowerCase('vi'):kinds[kind]);
    d.classList.add('st-class-editor');
    const form=elem('form',null,d,'st-class-form st-class-editor-grid');
    const contents=card(form), settings=card(form,'Thiết lập bài đăng');
    elem('p',group.title,settings,'st-class-meta');
    field(contents,'Tiêu đề','title',{required:true,maxLength:160,value:draft?.title});
    field(contents,'Nội dung / hướng dẫn','body',{type:'textarea',maxLength:12000,value:draft?.body}).rows=7;
    const picker=filePicker(contents,draft?.files);
    field(contents,kind==='quiz'?'Đường liên kết (ví dụ Google Biểu mẫu, mỗi dòng một link)':'Đường liên kết (mỗi dòng một link)','links',
      {type:'textarea',value:draft?.links?.join('\n'),maxLength:20010});
    const topic=field(settings,'Chủ đề','topic',{maxLength:100,value:draft?.topic});
    topic.setAttribute('list','study-class-editor-topics');
    const options=elem('datalist',null,settings);
    options.id='study-class-editor-topics';
    for(const title of topicNames(model.posts))options.append(new Option(title));
    const work=elem('div',null,settings,'st-class-form');
    field(work,'Hạn nộp (giờ Việt Nam)','due',{type:'datetime-local',value:toLocal(existing?.due_at)});
    const points=field(work,'Điểm tối đa','points',{type:'number',value:draft?.points||100});
    points.min=1;points.max=1000;
    const audience=select(work,'Giao cho','audience',[['all','Cả lớp'],['selected','Chọn học viên']],
      existing?.target_members?.length?'selected':'all');
    field(work,'Tiêu chí chấm điểm','rubric',{type:'textarea',maxLength:4000,value:draft?.rubric});
    const roster=elem('fieldset',null,work,'st-class-roster');
    elem('legend','Chọn người nhận bài',roster);
    for(const student of model.members) {
      const input=field(roster,student.name,'recipient',{type:'checkbox',value:student.id});
      input.checked=existing?.target_members?.includes(student.id)||false;
    }
    if(!model.members.length)elem('p','Chưa có học viên trong lớp.',roster);
    const availability=select(settings,'Hiển thị','visibility',[['now','Đăng ngay'],['draft','Lưu bản nháp'],['schedule','Lên lịch đăng']],
      !existing?'now':!existing.publish_at?'draft':Date.parse(existing.publish_at)>Date.now()?'schedule':'now');
    const schedule=field(settings,'Thời gian đăng (giờ Việt Nam)','publish',{type:'datetime-local',value:toLocal(existing?.publish_at)});
    function formState(){
      work.hidden=!isWork({kind});
      points.disabled=work.hidden;
      roster.hidden=audience.value!=='selected';
      schedule.parentElement.hidden=availability.value!=='schedule';
      schedule.required=!schedule.parentElement.hidden;
    }
    availability.onchange=audience.onchange=formState;
    formState();
    submit(form,'Lưu bài đăng',async data=>{
      const visibility=data.get('visibility');
      const targets=isWork({kind})&&data.get('audience')==='selected'?data.getAll('recipient'):[];
      if(isWork({kind})&&data.get('audience')==='selected'&&!targets.length)throw Error('Hãy chọn ít nhất một học viên.');
      const publishAt=visibility==='draft'?null:visibility==='schedule'?toTime(data.get('publish')):
        (existing?.publish_at && Date.parse(existing.publish_at)<=Date.now()?existing.publish_at:'now');
      const links=parseLinks(data.get('links'));
      await writeWithFiles(source?{...picker,initial:[]}:picker,groupId,attachments=>rpc('save_post',{p_group:groupId,p_post:existing?.id||null,p_data:{
        kind,title:data.get('title'),topic:data.get('topic'),body:data.get('body'),links,
        publishAt,dueAt:toTime(data.get('due')),rubric:isWork({kind})?data.get('rubric'):'',points:Number(data.get('points')||100),files:attachments,targets
      }}));
      d.close();
      if(group?.id===groupId)await reload();
    });
  }
  function submissionForm(parent,post,sub) {
    const f=elem('form',null,parent,'st-class-form');
    field(f,'Nội dung bài nộp','body',{type:'textarea',maxLength:12000,value:sub?.body});
    const picker=filePicker(f,sub?.files);
    const groupId=group.id;
    submit(f,sub?.state?'Nộp lại':'Nộp bài',async data=>{
      await writeWithFiles(picker,groupId,attachments=>rpc('submit',{p_post:post.id,p_body:data.get('body'),p_files:attachments}));
      if(group?.id===groupId)await reload();
    });
  }
  function gradeForm(parent,post,sub) {
    const f=elem('form',null,parent,'st-class-form');
    const score=field(f,'Điểm / '+post.points,'score',{type:'number',value:sub.score});
    score.min=0;score.max=post.points;score.step='.01';
    field(f,'Nhận xét riêng cho học viên','feedback',{type:'textarea',maxLength:4000,value:sub.feedback});
    const groupId=group.id;
    submit(f,'Trả bài',async data=>{
      const value=data.get('score');
      await rpc('grade',{p_post:post.id,p_user:sub.user_id,p_score:value===''?null:Number(value),
        p_feedback:data.get('feedback'),p_submitted_at:sub.submitted_at});
      if(group?.id===groupId)await reload();
    });
  }
  function drawSubmission(area,post,sub,isOwner) {
    const note=courseworkStatus(sub,post)+(sub?.score!=null?' · '+sub.score+' / '+post.points:'');
    elem('p',note,area,'st-class-status');
    if(sub?.body)elem('p',sub.body,area,'st-class-text');
    files(area,sub?.files);
    if(sub?.feedback)elem('p','Nhận xét: '+sub.feedback,area,'st-class-feedback');
    if(isOwner) {
      if(['submitted','returned'].includes(sub?.state))gradeForm(area,post,sub);
    } else if(sub?.state==='submitted') {
      button(area,'Hủy nộp',async ()=>{
        if(!confirm(t('Hủy nộp bài để chỉnh sửa?')))return;
        await act(area,()=>rpc('withdraw',{p_post:post.id}));
      });
    } else submissionForm(area,post,sub);
  }
  async function act(area,run) {
    const info=status(area,'Đang lưu…');
    const groupId=group.id;
    try {await run();if(group?.id===groupId)await reload();}
    catch(error){info.textContent=error.message;}
  }
  function comments(parent,post,entries) {
    const area=card(parent,'Thảo luận lớp');
    if(!entries.length)elem('p','Chưa có bình luận.',area);
    for(const item of entries) {
      const row=elem('article',null,area,'st-class-comment');
      elem('strong',item.name,row);
      elem('small',fmt(item.created_at),row);
      elem('p',item.body,row,'st-class-text');
      if(item.can_delete)button(row,'Xóa bình luận',async ()=>{
        if(confirm(t('Xóa bình luận này?')))await act(row,()=>rpc('comment',{p_post:post.id,p_body:null,p_delete:item.id}));
      });
    }
    if(!published(post))return;
    const f=elem('form',null,area,'st-class-form');
    field(f,'Thêm bình luận','comment',{type:'textarea',required:true,maxLength:2500});
    const groupId=group.id;
    submit(f,'Gửi bình luận',async data=>{
      await rpc('comment',{p_post:post.id,p_body:data.get('comment')});
      if(group?.id===groupId)await reload();
    });
  }
  const stateOf=post=>post.archived?'Đã lưu trữ':!post.publish_at?'Bản nháp':
    Date.parse(post.publish_at)>Date.now()?'Lên lịch '+fmt(post.publish_at):fmt(post.publish_at);
  function drawPost(parent,data) {
    const post=data.post;
    button(parent,'← Quay lại',()=>{postId=null;reload();});
    const item=card(parent,post.title);
    elem('p',kinds[post.kind]+' · '+stateOf(post)+(post.topic?' · '+post.topic:''),item,'st-class-meta');
    if(post.body)elem('p',post.body,item,'st-class-text');
    if(isWork(post))elem('p',(post.due_at?'Hạn nộp '+fmt(post.due_at)+' · ':'')+'Điểm tối đa '+post.points,item);
    if(post.rubric){
      elem('h4','Tiêu chí chấm điểm',item);
      elem('p',post.rubric,item,'st-class-text');
    }
    drawAttachments(item,post);
    if(model.owner) {
      if(isWork(post) && post.target_members?.length) elem('p','Giao cho '+post.target_members.length+' học viên',item);
      const actions=elem('div',null,item,'st-class-row');
      button(actions,'Chỉnh sửa',()=>editPost(post));
      button(actions,post.archived?'Khôi phục':'Lưu trữ',()=>{
        if(post.archived || confirm(t('Ẩn bài đăng này khỏi học viên?')))act(actions,()=>rpc('archive',{p_post:post.id,p_archived:!post.archived}));
      });
    }
    if(isWork(post)){
      const results=card(parent,model.owner?'Bài nộp của học viên':'Bài nộp của bạn');
      if(model.owner) {
        if(!data.submissions.length)elem('p','Lớp chưa có thành viên.',results);
        for(const sub of data.submissions) {
          const row=elem('details',null,results,'st-class-submission');
          elem('summary',sub.name+' · '+courseworkStatus(sub,post),row);
          drawSubmission(row,post,sub,true);
        }
      } else drawSubmission(results,post,data.submissions[0],false);
    }
    comments(parent,post,data.comments);
  }
  function parseLinks(value) {
    const links=[...new Set(String(value||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean))];
    if(links.length>10||links.some(link=>link.length>2000||!isWebLink(link))) {
      throw Error('Nhập tối đa 10 đường liên kết HTTP hoặc HTTPS, mỗi đường dẫn trên một dòng.');
    }
    return links;
  }
  function isWebLink(value) {
    try { return /^https?:\/\/[^\s]+$/i.test(value)&&['https:','http:'].includes(new URL(value).protocol); }
    catch { return false; }
  }
  function drawAttachments(parent,post) {
    files(parent,post.files);
    if(!post.links?.length)return;
    const list=elem('ul',null,parent,'st-class-links');
    for(const url of post.links.filter(isWebLink)) {
      const link=elem('a',url,elem('li',null,list));
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    }
  }
  function topicNames(posts) {
    return [...new Set([...(model.topics||[]),...posts.map(post=>post.topic)].filter(Boolean))]
      .sort((a,b)=>a.localeCompare(b,'vi'));
  }
  function showPost(post) {postId=post.id;reload();}
  function postButton(parent,post) {
    const b=button(parent,null,()=>showPost(post),'st-class-post');
    const details=elem('span',null,b,'st-class-post-title');
    const glyph=elem('span',null,details,'st-class-post-glyph');
    glyph.innerHTML=window.StudyTUI.icon(kindIcons[post.kind]);
    const text=elem('span',null,details);
    elem('strong',post.title,text);
    elem('small',kinds[post.kind]+' · '+stateOf(post),text);
    if(post.due_at)elem('small','Hạn nộp '+fmt(post.due_at),b,'st-class-post-date');
    if(isWork(post))elem('span',model.owner?(post.pending||0)+' chờ chấm':courseworkStatus(post.mine,post),b,'st-class-badge');
  }
  function copyClassCode(area) {
    const info=status(area);
    button(area,'Sao chép mã lớp',async ()=>{
      try {
        if(!navigator.clipboard)throw Error();
        await navigator.clipboard.writeText(group.class_code);
        info.textContent='Đã sao chép mã lớp.';
      }catch {
        const code=area.querySelector('code');
        const range=document.createRange();
        range.selectNodeContents(code);
        const selection=getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        info.textContent='Mã đã được chọn. Nhấn Ctrl+C hoặc ⌘+C để sao chép.';
      }
    });
  }
  function drawStream(body) {
    const banner=elem('header',null,body,'st-class-banner');
    elem('h3',group.title,banner);
    if(group.description)elem('p',group.description,banner);
    const layout=elem('div',null,body,'st-class-stream');
    const aside=elem('aside',null,layout,'st-class-content');
    if(group.class_code){
      const code=card(aside,'Mã lớp');
      elem('code',group.class_code,code,'st-class-code');
      copyClassCode(code);
    }
    const due=card(aside,'Sắp đến hạn');
    const upcoming=model.posts.filter(post=>isWork(post)&&published(post)&&post.due_at&&Date.parse(post.due_at)>Date.now()&&
      (model.owner||!['submitted','returned'].includes(post.mine?.state)))
      .sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at)).slice(0,4);
    for(const post of upcoming){
      const row=elem('div',null,due,'st-class-upcoming');
      button(row,post.title,()=>showPost(post),'ghost');
      elem('small',fmt(post.due_at),row);
    }
    if(!upcoming.length)elem('p','Chưa có bài sắp đến hạn.',due,'st-class-status');
    button(due,'Xem bài tập',()=>{active='work';reload();});
    const feed=elem('div',null,layout,'st-class-content');
    const actions=elem('div',null,feed,'st-class-row');
    if(model.owner){
      button(actions,'Thông báo mới',()=>editPost(null,'announcement'),'primary');
      button(actions,'Sử dụng lại bài đăng',reusePost);
    }
    const posts=model.posts.filter(published);
    for(const post of posts){
      const entry=card(feed);
      elem('p',model.leader||'Người phụ trách lớp',entry,'st-class-meta');
      postButton(entry,post);
      if(post.body)elem('p',post.body,entry,'st-class-preview');
      drawAttachments(entry,post);
    }
    if(!posts.length)status(feed,'Bảng tin chưa có bài đăng.');
  }
  function reusePost() {
    const d=dialog('Sử dụng lại bài đăng');
    if(!model.posts.length){status(d,'Lớp chưa có bài đăng để sử dụng lại.');return;}
    for(const post of model.posts){
      button(d,kinds[post.kind]+' · '+post.title,()=>{d.close();editPost(null,post.kind,post);},'ghost st-class-reuse-option');
    }
  }
  function addTopic() {
    const d=dialog('Tạo chủ đề');
    const form=elem('form',null,d,'st-class-form');
    field(form,'Tên chủ đề','title',{maxLength:100,required:true});
    const groupId=group.id;
    submit(form,'Tạo chủ đề',async data=>{
      const title=data.get('title').trim();
      if(!title)throw Error('Hãy nhập tên chủ đề.');
      await rpc('add_topic',{p_group:groupId,p_title:title});
      d.close();
      if(group?.id===groupId)await reload();
    });
  }
  function drawWork(body) {
    const area=card(body,'Bài tập trên lớp');
    const controls=elem('div',null,area,'st-class-work-controls');
    if(model.owner){
      const menu=elem('details',null,controls,'st-class-create');
      const trigger=elem('summary','Tạo',menu);
      trigger.insertAdjacentHTML('afterbegin',window.StudyTUI.icon('plus'));
      const options=elem('div',null,menu,'st-class-create-options');
      for(const type of ['assignment','quiz','question','material']){
        const item=button(options,kinds[type],()=>{menu.open=false;editPost(null,type);});
        if(!item.querySelector('svg'))item.insertAdjacentHTML('afterbegin',window.StudyTUI.icon(kindIcons[type]));
      }
      button(options,'Sử dụng lại bài đăng',()=>{menu.open=false;reusePost();});
      button(options,'Chủ đề',()=>{menu.open=false;addTopic();});
      menu.onkeydown=event=>{if(event.key==='Escape'){menu.open=false;trigger.focus();}};
    }
    const posts=model.posts.filter(post=>post.kind!=='announcement');
    const topics=topicNames(posts);
    const filter=select(controls,'Lọc theo chủ đề','topic',[['','Tất cả chủ đề'],['none','Không có chủ đề'],...topics.map(x=>['topic:'+x,x])],'');
    const archived=model.owner?field(controls,'Hiện bài lưu trữ','archive',{type:'checkbox'}):null;
    const entries=elem('div',null,area,'st-class-work-list');
    const collapse=button(controls,'Thu gọn tất cả',()=>{
      const panels=[...entries.querySelectorAll('details')];
      const expand=!panels.some(panel=>panel.open);
      for(const panel of panels)panel.open=expand;
      collapse.textContent=expand?'Thu gọn tất cả':'Mở rộng tất cả';
    });
    function list() {
      entries.replaceChildren();
      collapse.textContent='Thu gọn tất cả';
      for(const topic of ['',...topics]){
        if(filter.value && filter.value!==(topic?'topic:'+topic:'none'))continue;
        const visible=posts.filter(post=>(archived?.checked||!post.archived)&&(post.topic||'')===topic);
        if(!visible.length&&(!topic||!model.topics?.includes(topic)))continue;
        const panel=elem('details',null,entries,'st-class-topic');
        panel.open=true;
        elem('summary',topic||'Không có chủ đề',panel);
        if(!visible.length)status(panel,'Chủ đề chưa có bài đăng.');
        for(const post of visible)postButton(panel,post);
      }
      collapse.hidden=!entries.childElementCount;
      if(!entries.childElementCount)status(entries,'Chưa có bài đăng phù hợp.');
    }
    filter.onchange=list;
    if(archived)archived.onchange=list;
    list();
  }
  function drawPeople(body) {
    const person=(parent,name,subtitle)=>{
      const row=elem('div',null,parent,'st-class-person');
      elem('span',name.trim().split(/\s+/).at(-1)?.[0]?.toUpperCase()||'S',row,'st-class-initial');
      const text=elem('div',null,row);
      elem('strong',name,text);
      if(subtitle)elem('small',subtitle,text);
    };
    const leader=card(body,'Người phụ trách');
    person(leader,model.leader||'Người phụ trách lớp');
    const learners=card(body,'Học viên');
    elem('p',model.members.length+' học viên',learners,'st-class-meta');
    for(const student of model.members)person(learners,student.name,student.joined===false?'Chưa tham gia':'');
    if(!model.members.length)status(learners,'Lớp chưa có học viên.');
  }
  function drawGrades(body,rows) {
    const area=card(body,model.owner?'Sổ điểm lớp':'Điểm và nhận xét của bạn');
    if(!rows.length){elem('p','Chưa có bài được giao.',area);return;}
    const toolbar=elem('div',null,area,'st-class-row');
    const sort=model.owner?select(toolbar,'Sắp xếp theo','sort',[['family','Họ'],['given','Tên']],'family'):null;
    const table=elem('table',null,elem('div',null,area,'st-class-table-scroll'));
    const head=elem('tr',null,elem('thead',null,table));
    const tbody=elem('tbody',null,table);
    if(!model.owner){
      for(const text of ['Bài tập','Trạng thái','Điểm','Nhận xét'])elem('th',text,head);
      for(const item of rows) {
        const row=elem('tr',null,tbody);
        button(elem('td',null,row),item.title,()=>showPost({id:item.post}));
        elem('td',courseworkStatus(item,item),row);
        elem('td',item.score==null?'—':item.score+' / '+item.points,row);
        elem('td',item.feedback||'—',row);
      }
      return;
    }
    const posts=[...new Map(rows.map(item=>[item.post,item])).values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
    const byMember=new Map();
    for(const item of rows){
      const member=item.member_id||item.name;
      if(!byMember.has(member))byMember.set(member,{name:item.name,scores:new Map()});
      byMember.get(member).scores.set(item.post,item);
    }
    table.classList.add('st-class-grade-matrix');
    elem('th','Học viên',head);
    for(const post of posts){
      const cell=elem('th',null,head);
      button(cell,post.title,()=>showPost({id:post.post}));
      elem('small',(post.due_at?'Hạn '+fmt(post.due_at)+' · ':'')+'Thang '+post.points,cell);
    }
    const average=elem('tr',null,tbody,'st-class-average');
    elem('th','Trung bình lớp',average);
    for(const post of posts){
      const scores=[...byMember.values()].map(member=>member.scores.get(post.post)?.score).filter(score=>score!=null).map(Number);
      const value=scores.length?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(scores.reduce((a,b)=>a+b,0)/scores.length):'—';
      elem('td',value,average);
    }
    const scoreRows=elem('tbody',null,table);
    function drawScores(){
      scoreRows.replaceChildren();
      const ordered=[...byMember.values()];
      const sortKey=member=>sort.value==='given'?member.name.trim().split(/\s+/).at(-1):member.name;
      ordered.sort((a,b)=>sortKey(a).localeCompare(sortKey(b),'vi')||a.name.localeCompare(b.name,'vi'));
      for(const member of ordered) {
        const row=elem('tr',null,scoreRows);
        elem('th',member.name,row);
        for(const post of posts){
          const item=member.scores.get(post.post);
          const cell=elem('td',null,row);
          if(!item){cell.textContent='—';continue;}
          elem('strong',item.score==null?'— / '+post.points:item.score+' / '+post.points,cell);
          elem('small',courseworkStatus(item,item),cell);
        }
      }
    }
    sort.onchange=drawScores;
    drawScores();
  }

  async function reload() {
    if(!host?.isConnected)return;
    const request=++revision;
    const target=host;
    const currentGroup=group.id;
    const selected=postId;
    const currentTab=active;
    target.replaceChildren();
    const controls=elem('nav',null,target,'st-class-tabs');
    controls.setAttribute('aria-label','Điều hướng lớp học');
    for(const [key,label] of Object.entries(tabs)) {
      const b=button(controls,label,()=>{active=key;postId=null;reload();});
      if(key===currentTab)b.setAttribute('aria-current','page');
    }
    legacy.hidden=currentTab!=='people';
    const body=elem('div',null,target,'st-class-content');
    status(body,'Đang tải lớp học…');
    try {
      const args={p_group:currentGroup};
      const [data,detail]=await Promise.all([rpc('overview',args),selected?
        rpc('detail',{p_post:selected}):currentTab==='grades'?rpc('gradebook',args):null]);
      if(request!==revision||!target.isConnected||uid()!==account)return;
      model=data;
      body.replaceChildren();
      if(selected)drawPost(body,detail);
      else if(currentTab==='grades')drawGrades(body,detail);
      else if(currentTab==='people'){drawPeople(body);onPeople?.();}
      else if(currentTab==='work')drawWork(body);
      else drawStream(body);
    }catch(error){
      if(request!==revision||!target.isConnected)return;
      body.replaceChildren();
      status(body,error.message||'Không tải được lớp học.');
      if(selected)button(body,'← Quay lại',()=>{postId=null;reload();});
    }
  }
  function mount(target,groupData,people,loadPeople) {
    if(host===target)return;
    if(account!==uid() || group?.id!==groupData.id){active='stream';postId=null;model=null;}
    account=uid();
    host=target; group=groupData; legacy=people; onPeople=loadPeople;
    reload();
  }
  window.StudyTClassroom={mount};
})();
