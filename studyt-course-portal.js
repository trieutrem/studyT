(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const message=byId('portal-message');
  const form=byId('portal-login');
  const frame=byId('portal-planner');
  const {url,key}=window.studyTEnrollmentConfig;
  const client=window.supabase?.createClient(url,key,{auth:{
    storage:sessionStorage,storageKey:'studyt-course-session',detectSessionInUrl:false
  }});
  let code='', account=null, mode='', revision=0;
  function challenge() {
    const canvas=byId('portal-code'),ctx=canvas.getContext('2d');
    const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const random=crypto.getRandomValues(new Uint32Array(36));
    code=Array.from(random.slice(0,5),n=>alphabet[n%alphabet.length]).join('');
    ctx.fillStyle='#eaf1fa';ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<5;i++){
      ctx.save();ctx.translate(26+33*i,40+random[5+i]%7);ctx.rotate((random[10+i]%41-20)*Math.PI/180);
      ctx.font='bold 34px monospace';ctx.fillStyle=i%2?'#234d69':'#252948';ctx.fillText(code[i],0,0);ctx.restore();
    }
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.moveTo(0,random[15+i]%64);ctx.bezierCurveTo(60,random[20+i]%64,135,random[25+i]%64,200,random[30+i]%64);
      ctx.strokeStyle='#48688d66';ctx.stroke();
    }
    form.elements.protection.value='';
  }
  async function rpc(name) {
    const {data,error}=await client.rpc('studyt_'+name);
    if(error) throw error;
    return data;
  }
  async function signIn(username,password) {
    let emails;
    if(username.includes('@')){
      const gmail=username.match(/^([^@]+)@gmail\.com$/);
      emails=[gmail?gmail[1].split('+')[0].replaceAll('.','')+'@gmail.com':username];
    }else{
      if(!/^[a-z0-9._-]{3,30}$/.test(username)) throw Error('Tên đăng nhập không hợp lệ.');
      emails=[username+'@studyt.app',username+'@quizmaster.app'];
    }
    for(const email of emails){
      const {data,error}=await client.auth.signInWithPassword({email,password});
      if(!error&&data.user)return data.user;
      if(error&&!/invalid login|invalid credentials|email address.*invalid/i.test(error.message))throw error;
    }
    throw Error('Tài khoản hoặc mật khẩu không đúng.');
  }
  function displayProfile(profile) {
    const target=byId('portal-details');
    target.replaceChildren();
    byId('portal-name').textContent=profile.name||'Học viên StudyT';
    for(const [title,value] of [['Họ và tên',profile.name],['MSSV',profile.fields?.studentCode],['Lớp',profile.fields?.class],['Email',profile.email],['Ngành',profile.major||profile.fields?.major],['Chuyên ngành',profile.fields?.specialty],['Trạng thái',profile.status]]){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=title;dd.textContent=value||'Chưa có thông tin';
      target.append(dt,dd);
    }
  }
  function closePlanner() {
    mode='';
    frame.hidden=true;
    frame.removeAttribute('src');
  }
  async function choose(next) {
    const request=++revision;
    closePlanner();
    byId('portal-profile').hidden=next!=='profile';
    message.textContent='';
    if(!account||next==='profile')return;
    try{
      if(next==='live'){
        const state=await rpc('registration_status');
        if(request!==revision||!account)return;
        if(state?.phase!=='open'){
          message.textContent=state?.phase==='ineligible'?'Chưa có đợt đăng ký dành cho khóa và ngành của bạn.':'Hiện không trong thời gian đăng ký học phần.';
          return;
        }
      }
      const planner=new URL('index.html',location.href);
      planner.searchParams.set('mode',next);
      planner.searchParams.set('theme',document.documentElement.dataset.theme);
      mode=next;
      frame.src=planner;
      frame.hidden=false;
    }catch(error){
      if(request===revision)message.textContent=error.message||'Không kiểm tra được đợt đăng ký.';
    }
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!client){message.textContent='Không kết nối được dịch vụ đăng nhập.';return;}
    if(form.elements.protection.value.trim().toUpperCase()!==code){
      message.textContent='Mã bảo vệ không đúng. Hãy nhập mã mới.';
      challenge();
      form.elements.protection.focus();
      return;
    }
    const submit=byId('portal-submit');
    submit.disabled=true;
    message.textContent='Đang đăng nhập…';
    try{
      const user=await signIn(form.elements.username.value.trim().toLowerCase(),form.elements.password.value);
      const profile=await rpc('academic_read');
      if(!profile)throw Error('Tài khoản này không thuộc khu vực đăng ký học viên.');
      account=user.id;
      displayProfile(profile);
      form.reset();
      form.hidden=true;
      byId('portal-actions').hidden=false;
      choose('profile');
    }catch(error){
      await client.auth.signOut({scope:'local'}).catch(()=>{});
      message.textContent=error.message||'Không đăng nhập được.';
      challenge();
    }finally{submit.disabled=false;}
  };
  for(const button of document.querySelectorAll('[data-portal-mode]'))button.onclick=()=>choose(button.dataset.portalMode);
  byId('portal-refresh-code').onclick=challenge;
  byId('portal-logout').onclick=async ()=>{
    account=null;++revision;closePlanner();
    byId('portal-profile').hidden=true;
    byId('portal-details').replaceChildren();
    byId('portal-actions').hidden=true;
    await client.auth.signOut({scope:'local'});
    form.hidden=false;challenge();message.textContent='';
  };
  window.addEventListener('message',event=>{
    if(event.origin===location.origin&&event.source===frame.contentWindow&&event.data?.type==='studyt-registration-closed'&&mode==='live'){
      ++revision;closePlanner();message.textContent='Đợt đăng ký học phần đã đóng hoặc không còn khả dụng.';
    }
  });
  challenge();
})();
