(() => {
  'use strict';
  const kinds={announcement:'Thông báo',assignment:'Bài tập',material:'Tài liệu',question:'Câu hỏi'};
  const labels={submitted:'Đã nộp',withdrawn:'Đã hủy nộp',returned:'Đã trả bài'};
  const tabs={stream:'Bảng tin',work:'Bài tập',people:'Thành viên',grades:'Điểm'};
  const date=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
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
    'Bảng tin':'book','Bài tập':'layers','Thành viên':'users','Điểm':'start',
    'Đóng':'close','← Quay lại':'back','+ Đăng bài':'plus','Hủy nộp':'back',
    'Xóa bình luận':'trash','Chỉnh sửa':'book','Khôi phục':'refresh','Lưu trữ':'backup'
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
  const isWork=post=>['assignment','question'].includes(post.kind);
  const published=post=>post.publish_at && Date.parse(post.publish_at)<=Date.now() && !post.archived;
  const courseworkStatus=(sub,post)=>{
    if(sub?.state==='withdrawn' || !sub?.state) return sub?.joined===false?'Chưa vào lớp':
      (post.due_at && Date.parse(post.due_at)<Date.now()?'Chưa nộp · Quá hạn':'Chưa nộp');
    return labels[sub.state]+(sub.late?' · Nộp muộn':'');
  };
  async function rpc(action,args) {
    const {data,error}=await sb.rpc('studyt_class_'+action,args);
    if(error) {
      if(error.code==='PGRST202')throw Error('Hãy chạy tệp SQL v28 trên Supabase để bật lớp học.');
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

  function editPost(existing) {
    const groupId=group.id;
    const d=dialog(existing?'Chỉnh sửa bài đăng':'Đăng bài mới');
    const form=elem('form',null,d,'st-class-form');
    const kind=select(form,'Loại bài đăng','kind',Object.entries(kinds),existing?.kind||'assignment');
    kind.disabled=Boolean(existing);
    field(form,'Tiêu đề','title',{required:true,maxLength:160,value:existing?.title});
    field(form,'Chủ đề (để trống nếu chưa phân nhóm)','topic',{maxLength:100,value:existing?.topic});
    field(form,'Nội dung / hướng dẫn','body',{type:'textarea',maxLength:12000,value:existing?.body});
    const work=elem('div',null,form,'st-class-form');
    field(work,'Hạn nộp (giờ Việt Nam)','due',{type:'datetime-local',value:toLocal(existing?.due_at)});
    const points=field(work,'Điểm tối đa','points',{type:'number',value:existing?.points||100});
    points.min=1;points.max=1000;
    const audience=select(work,'Giao cho','audience',[['all','Cả lớp'],['selected','Chọn học viên']],
      existing?.target_members?.length?'selected':'all');
    const roster=elem('fieldset',null,work,'st-class-roster');
    elem('legend','Chọn người nhận bài',roster);
    for(const student of model.members) {
      const input=field(roster,student.name,'recipient',{type:'checkbox',value:student.id});
      input.checked=existing?.target_members?.includes(student.id)||false;
    }
    if(!model.members.length)elem('p','Chưa có học viên trong lớp.',roster);
    const availability=select(form,'Hiển thị','visibility',[['now','Đăng ngay'],['draft','Lưu bản nháp'],['schedule','Lên lịch đăng']],
      !existing?'now':!existing.publish_at?'draft':Date.parse(existing.publish_at)>Date.now()?'schedule':'now');
    const schedule=field(form,'Thời gian đăng (giờ Việt Nam)','publish',{type:'datetime-local',value:toLocal(existing?.publish_at)});
    function formState(){
      work.hidden=!isWork({kind:kind.value});
      points.disabled=work.hidden;
      roster.hidden=audience.value!=='selected';
      schedule.parentElement.hidden=availability.value!=='schedule';
      schedule.required=!schedule.parentElement.hidden;
    }
    kind.onchange=availability.onchange=audience.onchange=formState;
    formState();
    const picker=filePicker(form,existing?.files);
    submit(form,'Lưu bài đăng',async data=>{
      const visibility=data.get('visibility');
      const targets=isWork({kind:kind.value})&&data.get('audience')==='selected'?data.getAll('recipient'):[];
      if(isWork({kind:kind.value})&&data.get('audience')==='selected'&&!targets.length)throw Error('Hãy chọn ít nhất một học viên.');
      const publishAt=visibility==='draft'?null:visibility==='schedule'?toTime(data.get('publish')):
        (existing?.publish_at && Date.parse(existing.publish_at)<=Date.now()?existing.publish_at:'now');
      await writeWithFiles(picker,groupId,attachments=>rpc('save_post',{p_group:groupId,p_post:existing?.id||null,p_data:{
        kind:kind.value,title:data.get('title'),topic:data.get('topic'),body:data.get('body'),
        publishAt,dueAt:toTime(data.get('due')),points:Number(data.get('points')||100),files:attachments,targets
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
        if(!confirm('Hủy nộp bài để chỉnh sửa?'))return;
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
        if(confirm('Xóa bình luận này?'))await act(row,()=>rpc('comment',{p_post:post.id,p_body:null,p_delete:item.id}));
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
    files(item,post.files);
    if(model.owner) {
      if(isWork(post) && post.target_members?.length) elem('p','Giao cho '+post.target_members.length+' học viên',item);
      const actions=elem('div',null,item,'st-class-row');
      button(actions,'Chỉnh sửa',()=>editPost(post));
      button(actions,post.archived?'Khôi phục':'Lưu trữ',()=>{
        if(post.archived || confirm('Ẩn bài đăng này khỏi học viên?'))act(actions,()=>rpc('archive',{p_post:post.id,p_archived:!post.archived}));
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
  function drawList(body) {
    const view=card(body,active==='stream'?'Bảng tin lớp':'Bài tập và tài liệu');
    const controls=elem('div',null,view,'st-class-row');
    if(model.owner)button(controls,'+ Đăng bài',()=>editPost(), 'primary');
    const entries=elem('div',null,view,'st-class-posts');
    const posts=model.posts.filter(post=>active!=='work'||post.kind!=='announcement');
    function list(topic='',includeArchived=false) {
      entries.replaceChildren();
      const displayed=posts.filter(post=>(includeArchived || !post.archived)&&(!topic || post.topic===topic));
      if(!displayed.length){elem('p','Chưa có bài đăng trong mục này.',entries,'st-class-status');return;}
      for(const post of displayed) {
        const b=button(entries,null,()=>{postId=post.id;reload();},'st-class-post');
        const details=elem('span',null,b);
        elem('strong',post.title,details);
        elem('small',kinds[post.kind]+' · '+stateOf(post)+(post.topic?' · '+post.topic:''),details);
        if(post.due_at)elem('small','Hạn nộp '+fmt(post.due_at),details);
        if(isWork(post))elem('span',model.owner?post.pending+' chờ chấm':courseworkStatus(post.mine,post),b,'st-class-badge');
      }
    }
    const topics=[...new Set(posts.map(post=>post.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
    const filter=select(controls,'Chủ đề','topic',[['','Tất cả'],...topics.map(x=>[x,x])],'');
    const archived=model.owner?field(controls,'Hiện bài lưu trữ','archive',{type:'checkbox'}):null;
    filter.onchange=()=>list(filter.value,archived?.checked);
    if(archived)archived.onchange=filter.onchange;
    list();
  }
  function drawGrades(body,rows) {
    const area=card(body,model.owner?'Sổ điểm lớp':'Điểm và nhận xét của bạn');
    if(!rows.length){elem('p','Chưa có bài được giao.',area);return;}
    const scroller=elem('div',null,area,'st-class-table-scroll');
    const table=elem('table',null,scroller);
    const head=elem('tr',null,elem('thead',null,table));
    for(const text of [...(model.owner?['Thành viên']:[]),'Bài tập','Trạng thái','Điểm','Nhận xét'])elem('th',text,head);
    const tbody=elem('tbody',null,table);
    for(const item of rows) {
      const row=elem('tr',null,tbody);
      if(model.owner)elem('td',item.name,row);
      button(elem('td',null,row),item.title,()=>{postId=item.post;reload();});
      elem('td',courseworkStatus(item,item),row);
      elem('td',item.score==null?'—':item.score+' / '+item.points,row);
      elem('td',item.feedback||'—',row);
    }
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
    if(currentTab==='people'){onPeople?.();return;}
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
      else drawList(body);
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
