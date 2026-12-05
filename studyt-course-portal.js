(() => {
  'use strict';
  const registrationPage=new URL(location.href).searchParams.get('mode')==='live';
  const t=window.StudyTLanguage.t;
  if(document.documentElement.lang==='en'){
    document.title=t('Đăng ký học phần')+' · StudyT';
    const portal=document.querySelector('.course-portal');
    const text=document.createTreeWalker(portal,NodeFilter.SHOW_TEXT);
    while(text.nextNode()){
      const node=text.currentNode;
      const trimmed=node.data.trim();
      if(trimmed)node.data=node.data.replace(trimmed,()=>t(trimmed));
    }
    for(const item of portal.querySelectorAll('[aria-label],[title]')){
      for(const key of ['aria-label','title'])if(item.hasAttribute(key))item.setAttribute(key,t(item.getAttribute(key)));
    }
  }
  const byId=id=>document.getElementById(id);
  const message=byId('portal-message');
  const form=byId('portal-login');
  const frame=byId('portal-planner');
  const {url,key}=window.studyTEnrollmentConfig;
  const client=window.supabase?.createClient(url,key,{auth:{
    storage:sessionStorage,storageKey:'studyt-course-session',detectSessionInUrl:false
  }});
  let code='', account=null, mode='', revision=0, currentProfile=null;
  const icon=window.StudyTUI.icon;
  const workspace=byId('portal-workspace');
  if(registrationPage){
    document.body.classList.add('portal-registration-page');
    const back=document.querySelector('.portal-heading a');
    const destination=new URL('portal.html',location.href);
    destination.searchParams.set('lang',document.documentElement.lang);
    back.href=destination.href;
    back.textContent=document.documentElement.lang==='en'?'Course portal':'Cổng học phần';
  }
  for(const item of document.querySelectorAll('[data-icon]'))item.insertAdjacentHTML('afterbegin',icon(item.dataset.icon));
  function challenge() {
    const canvas=byId('portal-code'),ctx=canvas.getContext('2d');
    const {width,height}=canvas;
    const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const random=crypto.getRandomValues(new Uint32Array(440));
    code=Array.from(random.slice(0,5),n=>alphabet[n%alphabet.length]).join('');
    ctx.fillStyle='#e9eff8';
    ctx.fillRect(0,0,width,height);
    for(let i=50;i<420;i+=2){
      ctx.fillStyle=i%4?'#38597739':'#74699136';
      ctx.fillRect(random[i]%width,random[i+1]%height,2,1);
    }
    for(let i=0;i<5;i++){
      ctx.save();
      ctx.translate(22+42*i+random[5+i]%7,48+random[10+i]%15-7);
      ctx.rotate((random[15+i]%55-27)*Math.PI/180);
      ctx.font='bold '+(33+random[20+i]%9)+'px monospace';
      ctx.fillStyle=['#25344c','#244e63','#433759'][i%3];
      ctx.fillText(code[i],0,0);
      ctx.restore();
    }
    for(let i=0;i<6;i++){
      const offset=25+4*i;
      ctx.beginPath();
      ctx.moveTo(0,random[offset]%height);
      ctx.bezierCurveTo(65,random[offset+1]%height,155,random[offset+2]%height,width,random[offset+3]%height);
      ctx.strokeStyle=i%2?'#4f67836b':'#2a587e59';
      ctx.lineWidth=i%2?1.4:1;
      ctx.stroke();
    }
    form.elements.protection.value='';
  }
  async function rpc(name) {
    const {data,error}=await client.rpc('studyt_'+name);
    if(error) throw error;
    return data;
  }
  async function signIn(studentCode,password) {
    // Use the signed-in StudyT account to read its own declaration, without a public MSSV → email lookup.
    const homeClient=window.supabase.createClient(url,key,{auth:{detectSessionInUrl:false}});
    const {data:session,error:sessionError}=await homeClient.auth.getUser();
    const user=session?.user;
    if(sessionError||!user?.email)throw Error(t('Hãy đăng nhập ở Trang chủ StudyT trước khi vào cổng học phần.'));

    const {data:declaration,error}=await homeClient.rpc('studyt_academic_read');
    if(error)throw error;
    if(!declaration)throw Error(t('Tài khoản này không thuộc khu vực đăng ký học viên.'));
    if(!declaration.fields?.studentCode)throw Error(t('Hãy bổ sung MSSV tại Thông tin chung → Kê khai thông tin.'));
    if(declaration.fields.studentCode!==studentCode)throw Error(t('MSSV hoặc mật khẩu không đúng.'));

    const {data,error:loginError}=await client.auth.signInWithPassword({email:user.email,password});
    if(loginError||data?.user?.id!==user.id)throw Error(t('MSSV hoặc mật khẩu không đúng.'));
    const profile=await rpc('academic_read');
    if(profile?.fields?.studentCode!==studentCode)throw Error(t('MSSV đã thay đổi. Hãy kiểm tra lại hồ sơ kê khai.'));
    return {user:data.user,profile};
  }
  function displayProfile(profile) {
    const target=byId('portal-details');
    target.replaceChildren();
    byId('portal-name').textContent=profile.name||t('Học viên StudyT');
    const fields=profile.fields||{};
    const identity=byId('portal-identity');
    identity.replaceChildren();
    identity.hidden=true;
    for(const [label,value] of [['MSSV',fields.studentCode],['Giới tính',fields.gender],['Trạng thái',fields.status||profile.status]]){
      const field=document.createElement('div'),name=document.createElement('dt'),entry=document.createElement('dd');
      name.textContent=document.documentElement.lang==='en'&&label==='Giới tính'?'Gender':t(label);
      entry.textContent=label==='MSSV'?(value||'—'):t(value||'Chưa có thông tin');
      field.append(name,entry);identity.append(field);
    }
    const cohort=fields.class?.trim().match(/^\d{2}/)?.[0];
    for(const [glyph,title,value] of [
      ['user','Họ và tên',profile.name],['badge','MSSV',fields.studentCode],['users','Lớp',fields.class],
      ['calendar','Khóa',cohort && t('Khóa')+' '+cohort],['mail','Email',profile.email],
      ['book','Khoa',profile.major||fields.major],['layers','Chuyên ngành',fields.specialty],
      ['clipboard','Trạng thái',fields.status||profile.status]
    ]){
      const field=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.innerHTML=icon(glyph);
      dt.append(t(title));
      dd.textContent=title==='Trạng thái'?t(value||'Chưa có thông tin'):value||t('Chưa có thông tin');
      field.append(dt,dd);
      target.append(field);
    }
  }
  function closePlanner() {
    mode='';
    workspace.hidden=true;
    workspace.inert=true;
    document.body.classList.remove('portal-expanded');
    byId('portal-actions').inert=false;
    document.querySelector('.portal-heading').inert=false;
    frame.removeAttribute('src');
  }
  async function choose(next) {
    const request=++revision;
    closePlanner();
    byId('portal-profile').hidden=next!=='profile';
    byId('portal-identity').hidden=next!=='live';
    document.body.classList.toggle('portal-registration-page',registrationPage||next==='live');
    if(next!=='live')byId('portal-registration').hidden=true;
    for(const button of document.querySelectorAll('[data-portal-mode]'))button.setAttribute('aria-pressed',String(button.dataset.portalMode===next));
    message.textContent='';
    if(!account||next==='profile')return;
    try{
      if(next==='live'){
        // Đã đăng nhập rồi: mở đăng ký học phần ngay tại đây, không hỏi lại mật khẩu
        const root=byId('portal-registration');root.hidden=false;
        if(root.dataset.loaded==='1')return;
        const loading=document.documentElement.lang==='en'?'Loading registration…':'Đang tải đăng ký học phần…';
        message.textContent=loading;
        const {renderRegistration}=await import('./study-registration-page.js?v=80');
        if(request!==revision||!account)return;
        root.replaceChildren();
        await renderRegistration({root,client,profile:currentProfile,message});
        root.dataset.loaded='1';
        if(message.textContent===loading)message.textContent='';
        return;
      }
      const planner=new URL('index.html',location.href);
      planner.searchParams.set('mode',next);
      planner.searchParams.set('theme',document.documentElement.dataset.theme);
      planner.searchParams.set('lang',document.documentElement.lang);
      mode=next;
      frame.src=planner;
      workspace.hidden=false;
      workspace.inert=false;
      if(next==='simulation'){
        document.body.classList.add('portal-expanded');
        byId('portal-actions').inert=true;
        document.querySelector('.portal-heading').inert=true;
        frame.focus();
      }
    }catch(error){
      if(request===revision)message.textContent=error.message||t('Không kiểm tra được đợt đăng ký.');
    }
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!client){message.textContent=t('Không kết nối được dịch vụ đăng nhập.');return;}
    if(form.elements.protection.value.trim().toUpperCase()!==code){
      message.textContent=t('Mã bảo vệ không đúng. Hãy nhập mã mới.');
      challenge();
      form.elements.protection.focus();
      return;
    }
    const submit=byId('portal-submit');
    submit.disabled=true;
    message.textContent=t('Đang đăng nhập…');
    try{
      const {user,profile}=await signIn(form.elements.studentCode.value.trim(),form.elements.password.value);
      account=user.id;currentProfile=profile;
      displayProfile(profile);
      form.reset();
      form.hidden=true;
      byId('portal-actions').hidden=false;
      if(registrationPage){
        for(const button of document.querySelectorAll('[data-portal-mode]'))button.hidden=true;
        const root=byId('portal-registration');root.hidden=false;byId('portal-identity').hidden=false;
        message.textContent=document.documentElement.lang==='en'?'Loading registration…':'Đang tải đăng ký học phần…';
        try{
          const {renderRegistration}=await import('./study-registration-page.js?v=80');
          if(account===user.id)await renderRegistration({root,client,profile,message});
        }catch(error){if(account===user.id)message.textContent=error.message;}
      }else choose('profile');
    }catch(error){
      await client.auth.signOut({scope:'local'}).catch(()=>{});
      message.textContent=error.message||t('Không đăng nhập được.');
      challenge();
    }finally{submit.disabled=false;}
  };
  for(const button of document.querySelectorAll('[data-portal-mode]'))button.onclick=()=>choose(button.dataset.portalMode);
  byId('portal-refresh-code').onclick=()=>{
    challenge();
    form.elements.protection.focus();
  };
  byId('portal-logout').onclick=async ()=>{
    account=null;++revision;closePlanner();
    byId('portal-profile').hidden=true;
    byId('portal-registration').hidden=true;
    byId('portal-registration').replaceChildren();
    delete byId('portal-registration').dataset.loaded;currentProfile=null;byId('portal-identity').hidden=true;
    byId('portal-details').replaceChildren();
    byId('portal-actions').hidden=true;
    await client.auth.signOut({scope:'local'});
    form.hidden=false;challenge();message.textContent='';
  };
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==frame.contentWindow)return;
    if(event.data?.type==='studyt-simulation-back'&&mode==='simulation'){
      choose('profile');
      document.querySelector('[data-portal-mode="simulation"]').focus();
    }
    if(event.data?.type==='studyt-registration-closed'&&mode==='live'){
      ++revision;closePlanner();message.textContent=t('Đợt đăng ký học phần đã đóng hoặc không còn khả dụng.');
    }
  });
  form.reset();
  window.addEventListener('pageshow',event=>{if(event.persisted&&!form.hidden){form.reset();challenge();}});
  challenge();
})();
