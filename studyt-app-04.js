/* ===== Điền 2 giá trị này từ Supabase: Project Settings > API ===== */
const SB_URL='https://fptzipckjixsqghxtliy.supabase.co';   // ví dụ: https://abcdxyz.supabase.co
const SB_KEY='sb_publishable_DnuhYQtrXe7ffbEQNlWUlQ_aOOghF8k';   // anon / publishable key (khóa công khai, không phải service_role)
/* ================================================================== */
const STUDYT_ADMIN_EMAIL='hktrieuvioletvc@gmail.com';
let sb=null,me=null,exams=[],myAtt={},myGr={},readyServer=null,authMode='login';
const EMAIL=u=>u+'@studyt.app',EMAIL_OLD=u=>u+'@quizmaster.app',fmtT=d=>new Date(d).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
restoreExam=function(){};
function auMsg(m,t){const n=$('auMsg');n.textContent=m;n.className=m?'notice show '+(t||'error'):'notice'}
function setAuthMode(m){
  authMode=m;const reg=m==='reg';
  $('fName').style.display=reg?'block':'none';$('fGmail').style.display=reg?'block':'none';
  $('auEmail').required=reg;$('auUser').placeholder=reg?'Tên tài khoản (3–30 ký tự)':'tenban@gmail.com';
  $('auUserLabel').textContent=reg?'Tên tài khoản':'Email';
  $('auPass').autocomplete=reg?'new-password':'current-password';
  $('auGo').textContent=reg?'Tạo tài khoản':'Đăng nhập';$('tabLogin').className=reg?'ghost':'secondary';$('tabReg').className=reg?'secondary':'ghost';auMsg('')
} 
$('tabLogin').onclick=()=>setAuthMode('login');$('tabReg').onclick=()=>setAuthMode('reg');
/* Gmail canonicalization: lowercase, remove +aliases and dots for gmail.com only.
   Existing username@studyt.app accounts still sign in unchanged. */
const stuxGmail=v=>{const e=String(v||'').trim().toLowerCase();const a=e.match(/^([^@\s]+)@gmail\.com$/);if(!a)return null;const local=a[1].split('+')[0].replace(/\./g,'');return /^[a-z0-9]{1,64}$/.test(local)?local+'@gmail.com':null};
$('auGo').onclick=async()=>{
 if(!sb){auMsg('Chưa cấu hình Supabase.');return}
 const u=$('auUser').value.trim().toLowerCase(),pw=$('auPass').value,nm=$('auName').value.trim();
 if(authMode==='reg'&&!/^[a-z0-9._-]{3,30}$/.test(u)){auMsg('Tên tài khoản cần 3–30 ký tự, chỉ dùng chữ không dấu, số, . _ -');return}
 if(!u){auMsg(authMode==='reg'?'Hãy nhập tên tài khoản.':'Hãy nhập email của bạn.');return}
 if(authMode!=='reg'&&!u.includes('@')){auMsg('Hãy nhập địa chỉ email, ví dụ tenban@gmail.com.');return}
 if(pw.length<6){auMsg('Mật khẩu cần ít nhất 6 ký tự.');return}
 $('auGo').disabled=true;
 try{
  if(authMode==='reg'){
   if(!nm){auMsg('Hãy nhập họ và tên.');return}
   const email=stuxGmail($('auEmail').value);
   if(!email){auMsg('Hãy nhập địa chỉ Gmail hợp lệ, ví dụ tenban@gmail.com.');return}
   if(email===STUDYT_ADMIN_EMAIL){auMsg('Gmail này dành riêng cho quản trị StudyT, không thể đăng ký tài khoản học viên.');return}
   const {data,error}=await sb.auth.signUp({email,password:pw,options:{emailRedirectTo:location.origin+'/',data:{full_name:nm,username:u}}});
   if(error)throw error;
   if(!data?.session){auMsg('Nếu Gmail này chưa có tài khoản, hãy mở hộp thư Gmail để xác nhận đăng ký rồi đăng nhập.','info');return}
   await onLogin();
  }else{
   let error=null;
   if(u.includes('@')){
    const email=stuxGmail(u)||u;
    if(email===STUDYT_ADMIN_EMAIL){auMsg('Gmail quản trị không đăng nhập tại trang học viên. Hãy sử dụng admin.html.');return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){auMsg('Địa chỉ email chưa đúng định dạng.');return}
    const r=await sb.auth.signInWithPassword({email,password:pw});error=r.error;
   }else{
    const resolved=await sb.rpc('ff_resolve_login',{p_name:u});
    const officialEmail=resolved.data;
    if(!officialEmail&&!/^[a-z0-9._-]{3,30}$/.test(u)){auMsg('Không tìm thấy tên đăng nhập chính thức.');return}
    const r=await sb.auth.signInWithPassword({email:officialEmail||EMAIL(u),password:pw});error=r.error;
    if(error&&/Invalid login|Email address.*invalid/i.test(error.message)){const r2=await sb.auth.signInWithPassword({email:EMAIL_OLD(u),password:pw});error=r2.error}
   }
   if(error)throw error;
   await onLogin();
  }
 }catch(e){
  const msg=String(e?.message||'Có lỗi khi kết nối, vui lòng thử lại.');
  auMsg(msg==='IS_ADMIN'?'Tài khoản quản trị vui lòng đăng nhập tại trang quản trị.':/Email address.*invalid/i.test(msg)?'Tài khoản cũ sử dụng email giả nên Supabase không chấp nhận đăng nhập. Quản trị viên cần chuyển email tài khoản cũ sang Gmail thật, giữ nguyên mã người dùng (UID).':/Invalid login/i.test(msg)?'Gmail / tên tài khoản hoặc mật khẩu không đúng. Nếu dùng tài khoản cũ @studyt.app, hãy liên hệ quản trị để đổi email.':/Email not confirmed/i.test(msg)?'Gmail chưa được xác nhận. Hãy mở email xác nhận mới nhất và kiểm tra đường dẫn quay về StudyT.':/already registered|already exists|already in use/i.test(msg)?'Gmail này đã có tài khoản. Hãy chọn Đăng nhập.':msg);
 }finally{$('auGo').disabled=false}
};
async function onLogin(){const {data:{user},error:uErr}=await sb.auth.getUser();if(uErr||!user)throw uErr||new Error('NO_USER');const {data:p,error}=await sb.from('profiles').select('*').eq('id',user.id).single();if(error)throw error;me={id:user.id,name:p.full_name||p.username,role:p.role};if(p.role==='admin'||String(user.email||'').toLowerCase()===STUDYT_ADMIN_EMAIL){await sb.auth.signOut();me=null;throw new Error('IS_ADMIN')}
 // Restricted tournament-only accounts come from server-side ff_accounts, never a client-defined list.
 let ffLocked=false;
 const ffAccess=await sb.from('ff_accounts').select('user_id,active,alias').eq('user_id',user.id).maybeSingle();
 if(!ffAccess.error&&ffAccess.data&&/^ffplayer(?:0[1-9]|1[0-5])$/.test(ffAccess.data.alias)){if(!ffAccess.data.active){await sb.auth.signOut();me=null;throw new Error('Tài khoản giải đấu đã bị quản trị viên tạm khóa.')}ffLocked=true;}
 document.body.classList.toggle('ff-restricted',ffLocked);window.__ffRestricted=ffLocked;
 examRun=null;subjects=[];document.body.classList.add('authed');$('whoami').textContent=me.name+(ffLocked?' · Điện tử':'');document.body.classList.toggle('is-admin',me.role==='admin');$('landingView').style.display='block';$('quizView').style.display='none';$('essayView').style.display='none';$('examView').style.display='none';$('auPass').value='';if(!ffLocked){await loadExams();renderHome()}else{exams=[];myAtt={};myGr={};}window.StudyTFreeFire?.onLogin?.()}

async function doLogout(){if(!confirm('Đăng xuất?'))return;await sb.auth.signOut();me=null;examRun=null;subjects=[];saveExam();document.body.classList.remove('authed','is-admin','ff-restricted');window.__ffRestricted=false;window.StudyTFreeFire?.onLogout?.();setAuthMode('login')}
async function loadExams(){const [e,a,g]=await Promise.all([sb.from('exams').select('*').order('start_at',{ascending:false}),sb.from('attempts').select('id,exam_id,submitted_at,score').eq('user_id',me.id),sb.from('exam_grants').select('exam_id,remaining').eq('user_id',me.id)]);exams=e.data||[];myAtt={};(a.data||[]).forEach(x=>myAtt[x.exam_id]=x);myGr={};(g.data||[]).forEach(x=>myGr[x.exam_id]=x.remaining)}
renderHome=function(){const adm=me&&me.role==='admin';let h=exams.map(e=>{const at=myAtt[e.id],n=Date.now(),st=+new Date(e.start_at),en=+new Date(e.end_at);const stt=at&&at.submitted_at?`Đã thi · ${(+at.score).toFixed(1)}/10${(myGr[e.id]||0)>0?` · còn ${myGr[e.id]} lượt thi lại`:''}`:at?'Đang làm dở, bấm để tiếp tục':n<st?'Chưa mở':n>en?'Đã đóng':'Đang mở · bấm để vào thi';
 return `<div class="subj" onclick="openServerExam('${e.id}')"><h3>${esc(e.title)}</h3><span>${e.num_questions} câu · ${e.duration_min} phút${adm&&!e.published?' · <b>chưa công bố</b>':''}</span><span><b>${stt}</b></span><div class="subj-act">${(adm||(at&&at.submitted_at))?`<button class="ghost" onclick="event.stopPropagation();lbOpen('${e.id}')">🏆 Xếp hạng</button>`:`<button class="ghost lb-lock" type="button" title="Thi xong mới xem được xếp hạng" onclick="event.stopPropagation();alert('Bạn cần thi xong kỳ thi này mới xem được bảng xếp hạng.')">🏆 Xếp hạng</button>`} ${adm?`<button class="ghost" onclick="event.stopPropagation();adminResults('${e.id}')">Xem điểm</button> <button class="ghost" onclick="event.stopPropagation();togglePub('${e.id}',${!e.published})">${e.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();delExam('${e.id}')">Xóa</button>`:''}</div></div>`}).join('');
 if(adm)h+='<button class="subj add" onclick="openMode(\'exam\')">+ Tạo kỳ thi mới</button>';else if(!exams.length)h='<div class="empty" style="grid-column:1/-1">Chưa có kỳ thi nào được công bố.</div>';
 $('subjectGrid').innerHTML=h;let t=null;try{t=localStorage.getItem('qm_last_backup')}catch(e){}$('backupInfo').textContent=t?'Sao lưu phần ôn tập: '+new Date(+t).toLocaleString('vi-VN'):'Phần ôn tập chưa sao lưu'};
/* admin */
async function togglePub(id,v){const {error}=await sb.from('exams').update({published:v}).eq('id',id);if(error)alert(error.message);await loadExams();renderHome()}
async function delExam(id){if(!confirm('Xóa kỳ thi này cùng toàn bộ câu hỏi và bài làm?'))return;const {error}=await sb.from('exams').delete().eq('id',id);if(error)alert(error.message);await loadExams();renderHome()}
function showExamView(){['landingView','quizView','essayView'].forEach(i=>$(i).style.display='none');$('examView').style.display='block';scrollTo(0,0)}
/* lượt thi mới nhất lên đầu; lượt đang làm (chưa nộp) coi là mới nhất; mỗi lượt là một dòng riêng */
function admSortRes(rows){const t=r=>r.submitted_at?+new Date(r.submitted_at):(r.started_at?+new Date(r.started_at):Infinity);return (rows||[]).slice().sort((a,b)=>(t(b)-t(a))||((+b.attempt_no||0)-(+a.attempt_no||0)))}
async function adminResults(id){const e=exams.find(x=>x.id===id),{data:rawRes,error}=await sb.rpc('admin_results2',{p_exam:id});if(error){alert(error.message+(/admin_results2|schema cache|does not exist/.test(error.message)?'\nHãy chạy file index.sql mới trong Supabase (SQL Editor) trước.':''));return}
 const data=admSortRes(rawRes);showExamView();setEx('exResult');$('examSub').textContent=e.title+' · bảng điểm';window.__admExam=id;window.__res=data;
 window.__resultTitle=e.title;
 const people=new Set(data.map(r=>r.user_id)).size;
 $('exResult').innerHTML=`<h3>${esc(e.title)}</h3><p class="sub">${people} người đã vào thi · ${data.length} lượt thi (${data.filter(r=>r.submitted_at).length} đã nộp). Mỗi lượt thi là một dòng riêng, lượt mới nhất ở trên cùng; điểm các lượt cũ luôn được giữ lại.</p><div class="adm-bar"><button class="ghost" onclick="goHome()">← Trang chủ</button><button class="secondary" onclick="dlExamExcel(this)">Tải Excel</button></div><div class="tbl-wrap"><table class="tbl"><tr><th>Họ tên</th><th>Tài khoản</th><th>Lượt</th><th>Điểm</th><th>Đúng</th><th>Nộp lúc</th><th>Còn được thi lại</th><th></th></tr>${data.map((r,i)=>`<tr><td>${esc(r.full_name)}</td><td>${esc(r.username)}</td><td>${r.attempt_no}</td><td>${r.score==null?'—':(+r.score).toFixed(1)}</td><td>${r.correct==null?'—':r.correct+'/'+r.total}</td><td>${r.submitted_at?fmtT(r.submitted_at):'đang làm'}</td><td>${r.is_current?r.remaining+' lượt':''}</td><td>${r.is_current?`<button class="ghost" style="padding:5px 9px!important;font-size:11px" onclick="adminGrant(${i})">Cho thi lại</button>`:''}</td></tr>`).join('')}</table></div>`}
async function adminGrant(i){const r=window.__res[i];const v=prompt(`Cho “${r.full_name}” được thi lại tối đa bao nhiêu lượt nữa?\n(Hiện còn ${r.remaining} lượt. Nhập 0 để thu hồi. Kết quả các lượt đã thi vẫn được giữ lại.)`,'1');if(v===null)return;const n=parseInt(v,10);if(isNaN(n)||n<0||n>100){alert('Hãy nhập số từ 0 đến 100.');return}const{error}=await sb.rpc('admin_grant_attempts',{p_exam:window.__admExam,p_user:r.user_id,p_n:n});if(error){alert(error.message);return}await adminResults(window.__admExam)}
/* admin: quản lý tài khoản */
async function adminUsers(){const{data,error}=await sb.rpc('admin_list_users');if(error){alert(error.message+(/admin_list_users|schema cache|does not exist/.test(error.message)?'\nHãy chạy file index.sql mới trong Supabase (SQL Editor) trước.':''));return}window.__usr=data;window.__uq='';showExamView();setEx('exResult');$('examSub').textContent='Quản lý tài khoản';
 $('exResult').innerHTML=`<h3>Tất cả tài khoản (<span id="usrCnt"></span>)</h3><p class="sub">Nút “Đặt lại mật khẩu” sẽ đổi mật khẩu của tài khoản đó thành <b>studyt123</b> và đăng xuất các thiết bị đang dùng.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="ghost" onclick="goHome()">← Trang chủ</button><input id="usrQ" placeholder="Tìm theo tên hoặc tài khoản…" style="flex:1;min-width:160px"></div><div class="tbl-wrap" id="usrBody"></div>`;$('usrQ').oninput=e=>{window.__uq=e.target.value.trim().toLowerCase();usersTable()};usersTable()}
function usersTable(){const q=window.__uq||'';const rows=window.__usr.map((u,i)=>({u,i})).filter(x=>!q||((x.u.full_name||'')+' '+(x.u.username||'')).toLowerCase().includes(q));$('usrCnt').textContent=rows.length+'/'+window.__usr.length;$('usrBody').innerHTML=`<table class="tbl"><tr><th>Họ tên</th><th>Tài khoản</th><th>Vai trò</th><th>Tạo lúc</th><th>Đăng nhập gần nhất</th><th></th></tr>${rows.map(x=>`<tr><td>${esc(x.u.full_name||'')}</td><td>${esc(x.u.username||'')}</td><td>${esc(x.u.role||'')}</td><td>${x.u.created_at?fmtT(x.u.created_at):''}</td><td>${x.u.last_sign_in_at?fmtT(x.u.last_sign_in_at):'chưa đăng nhập'}</td><td><button class="ghost" style="padding:5px 9px!important;font-size:11px" onclick="resetPw(${x.i})">Đặt lại mật khẩu</button></td></tr>`).join('')||'<tr><td colspan="6">Không có tài khoản phù hợp.</td></tr>'}</table>`}
async function resetPw(i){const u=window.__usr[i];if(!confirm(`Đặt lại mật khẩu của “${u.full_name||u.username}” (${u.username}) thành studyt123?`))return;const{error}=await sb.rpc('admin_reset_password',{p_user:u.id});if(error){alert(error.message);return}alert(`Đã đặt lại mật khẩu của ${u.username} thành: studyt123`)}
async function dlExamExcel(button){
 const rows=window.__res.slice(), title=window.__resultTitle;
 button.disabled=true;
 try{
  await loadLib('xlsx');
  const headers=['Họ tên','Tài khoản','Lượt thi','Điểm','Số câu đúng','Tổng số câu','Nộp lúc','Lượt thi lại còn lại'];
  const number=v=>v==null||v===''?null:Number(v);
  const data=rows.map(r=>[String(r.full_name??''),String(r.username??''),number(r.attempt_no),number(r.score),number(r.correct),number(r.total),r.submitted_at?fmtT(r.submitted_at):'Đang làm',r.is_current?number(r.remaining):null]);
  const sheet=XLSX.utils.aoa_to_sheet([headers,...data]);
  sheet['!cols']=[26,20,11,10,15,15,22,22].map(wch=>({wch}));
  sheet['!autofilter']={ref:XLSX.utils.encode_range({r:0,c:0},{r:data.length,c:headers.length-1})};
  const book=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book,sheet,'Bảng điểm');
  const slug=String(title||'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,65);
  XLSX.writeFile(book, (slug?'Bang-diem-'+slug:'Bang-diem')+'.xlsx');
 }catch(error){alert('Không thể tải Excel: '+error.message)}
 finally{button.disabled=false}
}
$('exDone').onclick=async()=>{const title=$('exName').value.trim(),st=$('exStart').value,en=$('exEnd').value;if(!title){exNote('Hãy nhập tên kỳ thi.','error');return}if(!st||!en||new Date(en)<=new Date(st)){exNote('Hãy chọn giờ mở và giờ đóng hợp lệ (đóng sau mở).','error');return}
 const seen=new Set(),rows=[];let drop=0;setupFiles.forEach(f=>f.qs.forEach(q=>{const k=(q.question+'|'+q.options.map(o=>o.text).join('|')).toLowerCase().replace(/\s+/g,' ');if(!validQ(q)||seen.has(k)){drop++;return}seen.add(k);rows.push({body:chNm(f.name)+'␞'+q.question,options:q.options.map(o=>({label:o.label,text:o.text})),answer:q.answerIndices,explanation:q.explanation||''})}));if(!rows.length){exNote('Chưa có câu nào dùng được.','error');return}
 $('exDone').disabled=true;exNote('Đang tải lên…','info');try{const {data:ex,error}=await sb.from('exams').insert({title,start_at:new Date(st).toISOString(),end_at:new Date(en).toISOString(),duration_min:Math.max(1,+$('exDur').value||50),num_questions:Math.max(1,+$('exNum').value||50),published:$('exPub').checked}).select().single();if(error)throw error;
  for(let i=0;i<rows.length;i+=300){const {error:e2}=await sb.from('questions').insert(rows.slice(i,i+300).map(r=>({...r,exam_id:ex.id})));if(e2){await sb.from('exams').delete().eq('id',ex.id);throw e2}}
  await loadExams();goHome();homeNote(`Đã tạo kỳ thi “${title}” với ${rows.length} câu${drop?` (bỏ ${drop} câu trùng hoặc thiếu đáp án)`:''}.`)}catch(e){exNote('Lỗi: '+e.message,'error');$('exDone').disabled=false}};
/* học viên */
async function openServerExam(id){const e=exams.find(x=>x.id===id),at=myAtt[id];if(at){await enterServer(at.id);return}const n=Date.now();if(n<+new Date(e.start_at)){alert('Chưa đến giờ thi.');return}if(n>+new Date(e.end_at)){alert('Kỳ thi đã đóng.');return}
 readyServer=e;$('rdName').textContent=e.title;$('rdInfo').textContent='Hãy làm bài nghiêm túc và cẩn thận.';$('rdCount').value=e.num_questions;$('rdMin').value=e.duration_min;$('rdCount').disabled=$('rdMin').disabled=true;document.querySelector('#readyModal .rd-row').style.display='none';$('rdHist').textContent='';$('readyModal').classList.add('show')}
$('rdGo').onclick=async()=>{$('readyModal').classList.remove('show');const {data,error}=await sb.rpc('start_exam',{p_exam:readyServer.id});if(error){alert(error.message);return}await loadExams();await enterServer(data)};
async function enterServer(attId){const {data,error}=await sb.rpc('get_attempt',{p_attempt:attId});if(error){alert(error.message);return}const A=data.attempt,off=A.now_ms-Date.now(),old=examRun&&examRun.attId===attId?examRun:null;
 const qs=data.questions.map(q=>({id:q.id,question:String(q.body).split('␞').pop(),chapter:(String(q.body).indexOf('␞')>=0?String(q.body).split('␞')[0]:'Chung'),options:q.options,answerIndices:q.answer||Array(q.n).fill(0),explanation:q.explanation||''}));subjects=[{id:'srv',name:A.exam_title,questions:qs,files:[],attempts:[]}];
 const ans=A.answers||{};examRun={sid:'srv',attId,ids:qs.map(q=>q.id),ans,flags:old?old.flags:[],idx:old?old.idx:0,startedAt:A.started_ms-off,endAt:A.deadline_ms-off,limitMin:Math.round((A.deadline_ms-A.started_ms)/60000),submitted:A.submitted};
 if(A.submitted){const blank=qs.filter(q=>!(ans[q.id]||[]).length).length;examRun.result={correct:A.correct,total:A.total,blank,score:+A.score,secs:Math.round((A.submitted_ms-A.started_ms)/1000),auto:false};reviewFilter='all'}enterExam()}
let svT=null;const _pick=pickAns;pickAns=function(j){_pick(j);const r=examRun;clearTimeout(svT);svT=setTimeout(()=>{if(r&&!r.submitted)sb.rpc('save_answers',{p_attempt:r.attId,p_answers:r.ans})},120)};
submitExam=async function(auto){const r=examRun;if(!r||r.submitted||r.busy)return;const un=r.ids.filter(i=>!(r.ans[i]||[]).length).length;if(!auto&&!confirm(un?`Còn ${un} câu chưa làm. Nộp bài luôn?`:'Nộp bài?'))return;r.busy=true;clearInterval(exTick);
 await sb.rpc('save_answers',{p_attempt:r.attId,p_answers:r.ans});const {data,error}=await sb.rpc('submit_attempt',{p_attempt:r.attId});if(error){r.busy=false;alert(error.message);startTick();return}
 const A=data.attempt,s=subjOf('srv');data.questions.forEach(q=>{const x=s.questions.find(y=>y.id===q.id);if(x){x.answerIndices=q.answer||x.answerIndices;x.explanation=q.explanation||''}});
 await qmExReview(r,s);r.submitted=true;r.busy=false;r.result={correct:A.correct,total:A.total,blank:un,score:+A.score,secs:Math.round((A.submitted_ms-A.started_ms)/1000),auto:!!auto};reviewFilter='all';saveExam();await loadExams();if($('examView').style.display!=='none')showResult();else renderHome()};
const _sr=showResult;showResult=function(){_sr();if(examRun&&examRun.sid==='srv'){const rs=$('exResult');if(rs){rs.querySelectorAll('.sectionhead,.question-list').forEach(n=>n.remove());rs.insertAdjacentHTML('beforeend','<p class="sub">Đáp án không được hiển thị sau kỳ thi. Các câu sai sẽ được thêm vào mục Bài ôn nếu có bài ôn tương ứng.</p>')}}const b=[...$('exResult').querySelectorAll('button')].find(x=>x.textContent==='Thi lại môn này');if(!b)return;const ex=examRun&&exams.find(x=>myAtt[x.id]&&myAtt[x.id].id===examRun.attId),n=ex?(myGr[ex.id]||0):0;if(ex&&n>0&&Date.now()<+new Date(ex.end_at)){b.textContent=`Thi lại (còn ${n} lượt)`;b.onclick=()=>retakeServer(ex.id)}else b.remove()};
async function retakeServer(eid){if(!confirm('Thi lại sẽ bắt đầu một bài mới và đồng hồ chạy ngay. Kết quả lần này vẫn được lưu lại. Tiếp tục?'))return;const r1=await sb.rpc('restart_exam',{p_exam:eid});if(r1.error){alert(r1.error.message);return}const r2=await sb.rpc('start_exam',{p_exam:eid});if(r2.error){alert(r2.error.message);await loadExams();goHome();return}await loadExams();await enterServer(r2.data)}
/* khởi động */
(async()=>{setAuthMode('login');if(!SB_URL||!SB_KEY||!window.supabase){$('cfgWarn').style.display='block';window.StudyTBoot&&StudyTBoot.end();return}sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});const {data}=await sb.auth.getSession();if(data.session){for(let i=0;;i++){try{await onLogin();return}catch(e){
 /* Mạng chập chờn thì thử lại, không đăng xuất người dùng */
 const net=!navigator.onLine||/fetch|network|timeout|load failed/i.test((e&&(e.name+' '+e.message))||'')||(e&&e.status>=500);
 if(net&&i<3){await new Promise(r=>setTimeout(r,700*(i+1)));continue}
 if(net)auMsg('Mạng đang yếu nên chưa mở lại được tài khoản. Bạn tải lại trang giúp mình nhé.');else await sb.auth.signOut();break}}}
 window.StudyTBoot&&StudyTBoot.end()})().catch(()=>window.StudyTBoot&&StudyTBoot.end());
