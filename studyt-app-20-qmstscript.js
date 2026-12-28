(function(){
'use strict';
const ADMIN=/Quản trị/i.test(document.title);
const root=document.documentElement;
const $$=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>{try{return(typeof me!=='undefined'&&me&&me.id)||null}catch(e){return null}};
const reduceOS=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- dữ liệu cài đặt (lưu theo tài khoản trên trình duyệt này) ---------- */
const DEF={theme:'system',accent:'default',font:'md',nav:'full',view:'card',motion:null,
 semester:'auto',dailyGoal:120,examMin:'',practiceCount:'20',level:'all',autoNext:false,confirmSubmit:true,hc:false,shortcuts:true,days:[1,2,3,4,5],from:'19:00',to:'21:00',studyMin:25,breakMin:5,reviewFreq:'2d',reviewFlash:true,subj:{},dlFmt:'json',dlAsk:false,dlExpl:true,dlWrong:false};
const DKEY='qm_settings_v1_device',UKEY=u=>'qm_settings_v1_'+u;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S=Object.assign({},DEF);
function load(){
 const legacy=(()=>{try{return localStorage.getItem('qm_theme_preference')}catch(e){return null}})();
 const dev=rd(DKEY)||{};
 const usr=uid()?rd(UKEY(uid())):null;
 S=Object.assign({},DEF,legacy?{theme:legacy}:{},dev,usr||{});
}
function persist(){wr(DKEY,S);if(uid())wr(UKEY(uid()),S)}

/* ---------- màu ---------- */
const ACC=[['default','Xanh mặc định','#315efb'],['violet','Tím','#7c3aed'],['teal','Ngọc','#0d9488'],['green','Lá','#16a34a'],['orange','Cam','#ea580c'],['rose','Hồng','#e11d48'],['slate','Than','#475569']];
function hex2hsl(h){h=h.replace('#','');const r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);let H=0,Sx=0;const L=(mx+mn)/2;if(mx!==mn){const d=mx-mn;Sx=L>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}return[H,Sx,L]}
function hsl2hex(h,s,l){const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12,c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
function applyAccent(){
 const v=S.accent,css=['--qm-a','--qm-a2','--qm-a3','--primary','--primary2'];
 if(!v||v==='default'){root.removeAttribute('data-qm-accent');css.forEach(p=>root.style.removeProperty(p));return}
 const base=(ACC.find(a=>a[0]===v)||[0,0,/^#[0-9a-f]{6}$/i.test(v)?v:'#315efb'])[2];
 const dark=root.dataset.theme==='dark';let[h,s,l]=hex2hsl(base);l=dark?Math.max(l,.62):Math.min(l,.5);s=Math.min(s,.92);
 const a=hsl2hex(h,s,l),a2=hsl2hex(h,s,Math.max(.12,l-.1)),a3=hsl2hex(h,s,Math.max(.1,l-.22));
 root.setAttribute('data-qm-accent','1');
 root.style.setProperty('--qm-a',a);root.style.setProperty('--qm-a2',a2);root.style.setProperty('--qm-a3',a3);
 root.style.setProperty('--primary',a);root.style.setProperty('--primary2',a2);
}

/* ---------- áp dụng giao diện ---------- */
const FM={sm:.9,md:1,lg:1.15};
function applyFont(){
 if(root.style.getPropertyValue('--fz'))root.style.removeProperty('--fz');
 if(S.font==='md'){if(root.hasAttribute('data-qm-fs'))root.removeAttribute('data-qm-fs');if(root.style.getPropertyValue('--qm-fm'))root.style.removeProperty('--qm-fm');return}
 const base=parseFloat(getComputedStyle(root).getPropertyValue('--fz'))||1,m=FM[S.font]||1;
 root.setAttribute('data-qm-fs',S.font);root.style.setProperty('--qm-fm',m);root.style.setProperty('--fz',(base*m).toFixed(3));
}
function applyTheme(pick){
 /* v97: đang dùng Tết, Tuyết, Bảng phấn… thì chỉ bỏ khi người dùng tự chọn sáng/tối ở đây; mở Cài đặt, đăng nhập hay đổi mục khác không đụng tới */
 if(root.dataset.stLook&&!pick)return;
 const sel=$$('themeSelect');
 if(sel&&(sel.value!==S.theme||root.dataset.stLook)){sel.value=S.theme;sel.dispatchEvent(new Event('change'))}
 else if(!sel){const dark=S.theme==='dark'||(S.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);root.dataset.theme=dark?'dark':'light'}
}
function applyLearning(){
 if(ADMIN)return;
 const c=$$('count');if(c&&[...c.options].some(o=>o.value===S.practiceCount))c.value=S.practiceCount;
 const l=$$('level');if(l)l.value=S.level;
}
function applyAll(pick){
 applyTheme(pick);applyAccent();applyFont();
 root.dataset.qmNav=S.nav==='rail'?'rail':'full';if(S.nav!=='rail')root.removeAttribute('data-qm-nav');
 root.dataset.qmView=S.view==='list'?'list':'card';if(S.view!=='list')root.removeAttribute('data-qm-view');
 const rm=S.motion==null?reduceOS():S.motion;
 if(rm)root.setAttribute('data-qm-motion','reduce');else root.removeAttribute('data-qm-motion');
 applyLearning();
 if(S.hc)root.setAttribute('data-qm-hc','1');else root.removeAttribute('data-qm-hc');
}
load();applyAll();
new MutationObserver(()=>applyAccent()).observe(root,{attributes:true,attributeFilter:['data-theme']});
let rz=null;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(applyFont,150)});
document.querySelectorAll('#themeSelect').forEach(s=>s.addEventListener('change',()=>{if(S.theme!==s.value){S.theme=s.value;persist();if(pane.classList.contains('on'))paint()}}));

/* ---------- học kỳ ---------- */
function semAuto(d){d=d||new Date();const m=d.getMonth()+1,y=d.getFullYear();return m>=8?`HK1 ${y}-${y+1}`:m<=5?`HK2 ${y-1}-${y}`:`HK hè ${y-1}-${y}`}
function semList(){const d=new Date(),y0=(d.getMonth()+1>=8?d.getFullYear():d.getFullYear()-1),out=[];for(let y=y0+1;y>=y0-3;y--){out.push(`HK2 ${y}-${y+1}`,`HK hè ${y}-${y+1}`,`HK1 ${y}-${y+1}`)}return out}
const semNow=()=>S.semester==='auto'||!S.semester?semAuto():S.semester;

/* ---------- mục tiêu GPA: dùng chung kho với tab "GPA tích lũy" ---------- */
const gcKey=()=>'qm_gc_v1_'+(uid()||'guest');
function gcGet(){const o=rd(gcKey());return o&&o.plan&&o.plan.gpa!=null?String(o.plan.gpa):''}
function gcSet(v){let o=rd(gcKey());if(!o||!Array.isArray(o.courses))o={courses:[]};o.prev=o.prev||{credits:'',gpa:''};o.plan=o.plan||{gpa:'',credits:''};o.plan.gpa=String(v);wr(gcKey(),o);window.__qmGcDirty=true}

/* ---------- thời gian học mỗi ngày (tính theo thời gian dùng ứng dụng) ---------- */
const TKEY=()=>'qm_study_v1_'+(uid()||'guest');
const dkey=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let lastAct=Date.now();['pointerdown','keydown','touchstart','scroll','mousemove'].forEach(e=>addEventListener(e,()=>{lastAct=Date.now()},{passive:true}));
function studyAdd(sec){const k=TKEY(),o=rd(k)||{};o[dkey()]=(o[dkey()]||0)+sec;const keep=Object.keys(o).sort().slice(-30),n={};keep.forEach(x=>n[x]=o[x]);wr(k,n)}
setInterval(()=>{if(ADMIN||!uid()||document.visibilityState!=='visible'||Date.now()-lastAct>120000)return;studyAdd(10);if(pane.classList.contains('on')&&sec==='study')paintGoal()},10000);

/* ---------- API cho phần còn lại của ứng dụng ---------- */
function qLevelOf(q){
 let p=0;const id=q.id;
 try{if((typeof wrongIds!=='undefined'&&wrongIds.has(id))||q.lastCorrect===false)p+=2;else if(q.lastCorrect===true)p-=1}catch(e){}
 if((q.answerIndices||[]).length>1)p+=1;
 if(String(q.question||'').length>200)p+=1;
 if((q.options||[]).reduce((a,o)=>a+String(o.text||'').length,0)>240)p+=1;
 if(/\b(không đúng|ngoại trừ|không phải|sai)\b/i.test(q.question||''))p+=1;
 return p<=0?'easy':p<=2?'medium':'hard';
}
window.qmSettings={get:k=>S[k],semester:semNow,levelOf:qLevelOf};
window.qmSemester=()=>semNow();
window.qmExamMinutes=n=>{const m=parseInt(S.examMin,10);return m>0?m:n};
window.qmConfirmSubmit=un=>S.confirmSubmit?confirm(un?`Còn ${un} câu chưa làm. Nộp bài luôn?`:'Nộp bài?'):true;
window.qmLevelOf=qLevelOf;

if(!ADMIN){
 /* tự chuyển câu sau khi chọn đáp án (chỉ câu một đáp án, không áp dụng câu cuối) */
 const _p=window.pickAns;
 if(typeof _p==='function')window.pickAns=function(j){
  const r=window.examRun||(typeof examRun!=='undefined'?examRun:null),i0=r?r.idx:0;
  const res=_p.apply(this,arguments);
  try{const rr=typeof examRun!=='undefined'?examRun:null;
   if(S.autoNext&&rr&&!rr.submitted&&rr.idx===i0&&i0<rr.ids.length-1){const q=(typeof qOf==='function'&&typeof subjOf==='function')?qOf(subjOf(rr.sid),rr.ids[i0]):null;
    if(q&&q.answerIndices.length<=1)setTimeout(()=>{if(typeof examRun!=='undefined'&&examRun&&!examRun.submitted&&examRun.idx===i0)goQ(1)},350)}}catch(e){}
  return res};
 /* bỏ hộp xác nhận khi nộp bài nếu người dùng tắt tùy chọn */
 const _s=window.submitExam;
 if(typeof _s==='function')window.submitExam=function(auto){
  if(S.confirmSubmit||auto)return _s.apply(this,arguments);
  const oc=window.confirm;window.confirm=()=>true;try{return _s.apply(this,arguments)}finally{window.confirm=oc}};
}

/* ---------- đăng xuất ---------- */
async function logout(scope){
 try{await sb.auth.signOut({scope})}catch(e){}
 try{me=null;examRun=null;subjects=[];if(typeof saveExam==='function')saveExam()}catch(e){}
 document.body.classList.remove('authed','is-admin','ff-restricted');
 window.__ffRestricted=false;
 window.StudyTFreeFire?.onLogout?.();
 try{setAuthMode('login')}catch(e){}
 pane.classList.remove('on');
}
window.doLogout=async function(){if(!confirm('Đăng xuất khỏi thiết bị này?'))return;await logout('local')};

/* ---------- ảnh đại diện (lưu trên trình duyệt này) ---------- */
const AKEY=()=>'qm_avatar_v1_'+(uid()||'guest');
const getAv=()=>{try{return localStorage.getItem(AKEY())||''}catch(e){return''}};
function resizeImg(file){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=()=>no(Error('Không đọc được ảnh.'));fr.onload=()=>{const im=new Image();im.onerror=()=>no(Error('Tệp không phải ảnh hợp lệ.'));im.onload=()=>{const N=192,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)/2;x.drawImage(im,sx,sy,m,m,0,0,N,N);ok(c.toDataURL('image/jpeg',.85))};im.src=fr.result};fr.readAsDataURL(file)})}


/* ---------- đồng bộ ảnh đại diện + giới hạn đổi tên ---------- */
const AVSYNC={};
const nameUsed=()=>{const m=USER&&USER.user_metadata;return m?(+m.name_changes||0):0};
async function pushAv(d){try{if(typeof sb==='undefined'||!sb||!uid())return false;const{error}=await sb.from('profiles').update({avatar:d}).eq('id',uid());return !error}catch(x){return false}}
async function pullAv(){const id=uid();if(!id||typeof sb==='undefined'||!sb)return;if(AVSYNC[id]&&Date.now()-AVSYNC[id]<20000)return;AVSYNC[id]=Date.now();try{const{data,error}=await sb.from('profiles').select('avatar').eq('id',id).maybeSingle();if(error)return;const r=data&&data.avatar,l=getAv();if(r&&r!==l){try{localStorage.setItem(AKEY(),r)}catch(x){}paint()}else if(!r&&l)pushAv(l)}catch(x){}}

/* ---------- dựng trang ---------- */
const L=$$('landingView'),bar=$$('homeTabs');
if(!L||!bar)return;
const pane=document.createElement('div');pane.className='home-pane';pane.dataset.pane='st';pane.id='stPane';L.appendChild(pane);
const tabBtn=document.createElement('button');tabBtn.type='button';tabBtn.dataset.p='st';
tabBtn.innerHTML='<span class="ic">⚙️</span><span>Cài đặt</span>';bar.appendChild(tabBtn);
const settingsNav=document.createElement('div');
settingsNav.className='study-settings-nav';
const settingsBack=document.createElement('button');
settingsBack.className='study-settings-back';
settingsBack.type='button';
settingsBack.innerHTML='<span aria-hidden="true">←</span>';
settingsBack.onclick=()=>bar.querySelector('button[data-p="home"]')?.click();
const settingsTabs=document.createElement('div');
settingsTabs.className='study-settings-tabs';
settingsTabs.setAttribute('role','tablist');
const settingsHeader=document.createElement('header');
settingsHeader.className='study-settings-heading';
const settingsTitle=document.createElement('strong');
settingsTitle.textContent='Cài đặt';
settingsHeader.append(settingsBack,settingsTitle);
settingsNav.append(settingsHeader,settingsTabs);
bar.append(settingsNav);
const syncSettingsNav=()=>bar.classList.toggle('settings-mode',pane.classList.contains('on'));
new MutationObserver(syncSettingsNav).observe(pane,{attributes:true,attributeFilter:['class']});
syncSettingsNav();
settingsTabs.addEventListener('click',event=>{
 const trigger=event.target.closest('button[data-sec]');
 if(!trigger)return;
 sec=trigger.dataset.sec;
 paint();
 settingsTabs.querySelector('button[aria-selected="true"]')?.focus();
 if(sec==='acct')loadUser();
});
let sec='look',USER=null,flashT=null;
const SECS=ADMIN?[['look','Giao diện'],['acct','Tài khoản'],['notif','Thông báo'],['data','Dữ liệu'],['priv','Riêng tư'],['tools','Nâng cao'],['sys','Hệ thống & hỗ trợ']]:[['look','Giao diện'],['acct','Tài khoản'],['notif','Thông báo'],['data','Dữ liệu'],['priv','Riêng tư'],['subj','Từng môn'],['tools','Nâng cao'],['sys','Hệ thống & hỗ trợ']];

const row=(t,d,c,cls)=>`<div class="st-row"><div class="st-rt"><b>${t}</b>${d?`<small>${d}</small>`:''}</div><div class="st-rc ${cls||''}">${c}</div></div>`;
const seg=(k,opts,v)=>`<div class="st-seg" role="radiogroup" data-seg="${k}">${opts.map(o=>`<button type="button" role="radio" aria-checked="${String(o[0])===String(v)}" class="${String(o[0])===String(v)?'on':''}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
const sw=(k,v,label)=>`<button type="button" class="st-sw ${v?'on':''}" role="switch" aria-checked="${!!v}" aria-label="${esc(label)}" data-sw="${k}"><i></i></button>`;

function secLook(){
 const accCur=S.accent;const isCustom=/^#[0-9a-f]{6}$/i.test(accCur);
 const rm=S.motion==null?reduceOS():S.motion;
 const narrow=matchMedia('(max-width:900px)').matches;
 return `<div class="st-card"><h3>Giao diện và hiển thị</h3><p class="st-sub">Lưu riêng cho tài khoản này trên trình duyệt này.</p>
 ${row('Chế độ hiển thị','Sáng, tối hoặc tự đổi theo thiết bị của bạn.',window.StudyTUI.themeOptions(S.theme))}
 ${row('Màu chủ đạo','Áp dụng cho nút chính, thanh điều hướng và các điểm nhấn.',`<div class="st-sats" role="radiogroup" aria-label="Màu chủ đạo">${ACC.map(a=>`<button type="button" class="st-sat ${accCur===a[0]?'on':''}" role="radio" aria-checked="${accCur===a[0]}" aria-label="${a[1]}" title="${a[1]}" data-acc="${a[0]}" style="background:${a[2]}"></button>`).join('')}<label class="st-sat custom ${isCustom?'on':''}" title="Chọn màu khác"><input type="color" id="stAccCustom" aria-label="Chọn màu tùy ý" value="${isCustom?accCur:'#315efb'}"></label></div>`)}
 ${window.StudyTGlass?row('Kính lỏng','Trong thì thấy rõ nền phía sau, Mờ thì chữ dễ đọc hơn, Tắt là khối phẳng như trước.',seg('glass',[['clear','Trong'],['tint','Mờ'],['off','Tắt']],StudyTGlass.mode())):''}
 ${row('Cỡ chữ','Phóng to hoặc thu nhỏ chữ trên toàn trang.',seg('font',[['sm','Nhỏ'],['md','Vừa'],['lg','Lớn']],S.font))}
 ${row('Thanh điều hướng',narrow?'Trên điện thoại thanh điều hướng luôn ở dạng thu gọn.':'Thu gọn chỉ còn biểu tượng để có thêm chỗ cho nội dung.',seg('nav',[['full','Mở rộng'],['rail','Thu gọn']],S.nav))}
 ${row('Kiểu hiển thị danh sách','Áp dụng cho danh sách kỳ thi, bài ôn và bảng tin.',seg('view',[['card','▦ Thẻ'],['list','☰ Danh sách']],S.view))}
 ${row('Giảm hiệu ứng chuyển động','Tắt hoạt ảnh và hiệu ứng trượt. '+(S.motion==null?'Hiện đang theo thiết lập của hệ điều hành.':''),sw('motion',rm,'Giảm hiệu ứng chuyển động'))}
 </div>`;
}

function secAcct(){
 pullAv();const u=USER,name=(typeof me!=='undefined'&&me&&me.name)||'',av=getAv();
 const login=u&&u.email?u.email.replace(/@(?:quizmaster|studyt)\.app$/,''):'';
 const verified=!!(u&&u.email_confirmed_at&&!/@(?:studyt|quizmaster)\.app$/i.test(u.email||''));
 const idn=(u&&u.identities)||[];
 const idHtml=idn.length?idn.map(i=>`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="st-badge ok">Đang dùng</span><b>${i.provider==='email'?'Tên đăng nhập + mật khẩu':esc(i.provider)}</b></div>`).join(''):'<span class="st-badge ok">Tên đăng nhập + mật khẩu</span>';
 return `<div class="st-card"><h3>Hồ sơ</h3>
 ${row('Ảnh đại diện','Ảnh được thu nhỏ và đồng bộ theo tài khoản trên mọi thiết bị.',`<div class="st-av" id="stAv">${av?`<img alt="Ảnh đại diện" src="${av}">`:esc((name||'?').trim().charAt(0).toUpperCase())}</div><div style="display:grid;gap:6px"><button type="button" class="secondary" id="stAvPick">Chọn ảnh</button>${av?'<button type="button" class="ghost" id="stAvDel">Xóa ảnh</button>':''}</div><input type="file" id="stAvFile" accept="image/*" hidden>`)}
 ${row('Tên hiển thị','Tên này hiện ở góc trên và trong bảng xếp hạng. Đổi tối đa 5 lần. Còn lại: '+Math.max(0,5-nameUsed())+'.',`<input type="text" id="stName" maxlength="60" value="${esc(name)}" aria-label="Tên hiển thị" style="width:220px"><button type="button" class="primary" id="stNameSave">Lưu</button>`)}
 ${row('Tên đăng nhập','Dùng để đăng nhập, không thể đổi.',`<b>${esc(login||'—')}</b>`)}
 ${row('Email và xác thực',u?(/@(?:studyt|quizmaster)\.app$/i.test(u.email||'')?'Chưa liên kết Gmail thật. Hãy cập nhật Gmail trong phần xác thực tài khoản.':`<span style="word-break:break-all">${esc(u.email||'—')}</span>`):'Đang tải…',u?`<span class="st-badge ${verified?'ok':'warn'}">${verified?'Đã xác thực':'Chưa xác thực'}</span>`:'')}
 </div>
 <div class="st-card"><h3>Đăng nhập và bảo mật</h3>
 ${row('Phương thức đăng nhập','Hệ thống hiện chỉ hỗ trợ tên đăng nhập và mật khẩu.',`<div style="display:grid;gap:6px">${idHtml}</div>`)}
 ${row('Đổi mật khẩu','Ít nhất 6 ký tự. Bạn cần nhập mật khẩu hiện tại.',`<input type="password" id="stPw0" autocomplete="current-password" placeholder="Mật khẩu hiện tại"><input type="password" id="stPw1" autocomplete="new-password" placeholder="Mật khẩu mới"><input type="password" id="stPw2" autocomplete="new-password" placeholder="Nhập lại mật khẩu mới"><button type="button" class="primary" id="stPwSave">Đổi mật khẩu</button>`,'col')}
 ${row('Đăng xuất thiết bị này','Các thiết bị khác vẫn giữ phiên đăng nhập.','<button type="button" class="ghost" id="stOut1">Đăng xuất</button>')}
 ${row('Đăng xuất tất cả thiết bị','Thu hồi mọi phiên đăng nhập. Thiết bị khác có thể còn truy cập thêm tối đa khoảng 1 giờ cho đến khi phiên hết hạn.','<button type="button" class="ghost" id="stOutAll">Đăng xuất mọi nơi</button>')}
 </div>
 ${ADMIN?'':`<div class="st-card st-zone"><h3>Vùng nguy hiểm</h3>
 ${row('Xóa tài khoản','Xóa vĩnh viễn tài khoản cùng toàn bộ bài thi và điểm số. Không thể hoàn tác.','<button type="button" class="st-danger" id="stDel">Xóa tài khoản…</button>')}
 <div class="st-code" id="stSql"></div></div>`}`;
}

function secStudy(){
 const gpa=gcGet(),sl=semList(),cur=S.semester==='auto'?'auto':(sl.includes(S.semester)?S.semester:'auto');
 return `<div class="st-card"><h3>Mục tiêu và thói quen</h3>
 ${row('Học kỳ hiện tại',`Đang dùng: <b>${esc(semNow())}</b>. Là học kỳ mặc định khi thêm môn mới ở tab GPA.`,`<select id="stSem" aria-label="Học kỳ hiện tại"><option value="auto" ${cur==='auto'?'selected':''}>Tự động theo ngày (${esc(semAuto())})</option>${sl.map(s=>`<option ${cur===s?'selected':''}>${esc(s)}</option>`).join('')}</select>`)}
 ${row('Mục tiêu GPA (hệ 4)','Cũng là ô “GPA mong muốn” ở tab GPA tích lũy; hai nơi luôn khớp nhau.',`<input type="number" class="num" id="stGpa" min="0" max="4" step="0.05" value="${esc(gpa)}" placeholder="3.2" aria-label="Mục tiêu GPA">`)}
 ${row('Mục tiêu thời gian học mỗi ngày','Tính theo thời gian bạn thực sự mở và thao tác trong ứng dụng.',`<input type="number" class="num" id="stGoal" min="0" max="1440" step="5" value="${esc(S.dailyGoal)}" aria-label="Phút mỗi ngày"> <span>phút</span>`)}
 <div class="st-row" id="stGoalRow"></div>
 </div>
 <div class="st-card"><h3>Luyện tập và làm bài</h3>
 ${row('Thời lượng làm bài thi mặc định','Áp dụng cho bài thi thử tự tạo từ ngân hàng câu hỏi. Kỳ thi do quản trị viên tạo luôn theo thời gian của kỳ thi đó. Để trống = bằng số câu.',`<input type="number" class="num" id="stExam" min="1" max="600" value="${esc(S.examMin)}" placeholder="auto" aria-label="Phút làm bài"> <span>phút</span>`)}
 ${row('Số câu hỏi mỗi lượt luyện tập','Giá trị mặc định ở thanh luyện tập.',seg('practiceCount',[['10','10'],['20','20'],['30','30'],['50','50'],['all','Tất cả']],S.practiceCount))}
 ${row('Mức độ câu hỏi mặc định','Mức độ được ước lượng từ lịch sử làm bài (câu từng sai là khó hơn), số đáp án đúng và độ dài câu. “Tất cả” không lọc.',seg('level',[['all','Tất cả'],['easy','Dễ'],['medium','Trung bình'],['hard','Khó']],S.level))}
 ${row('Tự động chuyển câu','Khi làm bài thi, tự sang câu kế tiếp sau khi chọn đáp án (chỉ câu một đáp án).',sw('autoNext',S.autoNext,'Tự động chuyển câu'))}
 ${row('Xác nhận trước khi nộp bài','Hiện hộp xác nhận (kèm số câu chưa làm) trước khi nộp. Tắt để nộp ngay.',sw('confirmSubmit',S.confirmSubmit,'Xác nhận trước khi nộp bài'))}
 </div>`;
}

function paintGoal(){
 const el=$$('stGoalRow');if(!el)return;
 const o=rd(TKEY())||{},t=Math.floor((o[dkey()]||0)/60),g=+S.dailyGoal||0,pct=g>0?Math.min(100,Math.round(t/g*100)):0;
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push([dkey(d),d])}
 const mx=Math.max(g,...days.map(x=>Math.floor((o[x[0]]||0)/60)),1);
 el.innerHTML=`<div class="st-rt"><b>Hôm nay: ${t} / ${g||'—'} phút ${g>0&&t>=g?'🎉':''}</b><small>7 ngày gần nhất (cột tô màu là ngày đạt mục tiêu)</small></div><div class="st-rc" style="flex:1 1 280px;gap:18px"><div class="st-prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div><div class="st-bars">${days.map(x=>{const m=Math.floor((o[x[0]]||0)/60);return `<span class="${g>0&&m>=g?'hit':''}" style="height:${Math.max(4,Math.round(m/mx*44))}px" title="${x[1].toLocaleDateString('vi-VN')}: ${m} phút"></span>`}).join('')}</div></div>`;
}

function flash(msg,err){
 let n=$$('stFlash');if(!n)return;n.textContent=msg;n.className='st-note show '+(err?'err':'ok');n.setAttribute('role',err?'alert':'status');
 clearTimeout(flashT);flashT=setTimeout(()=>{n.className='st-note'},err?6000:2200);
}
function paint(){
 const body=sec==='look'?secLook():sec==='acct'?secAcct():sec==='notif'?'<div id="nfBox"></div>':sec==='data'?'<div id="dtBox"></div>':sec==='priv'?'<div id="pvBox"></div>':sec==='sys'?'<div id="syBox"></div>':sec==='subj'?secSubj():sec==='tools'?secTools():secStudy()+secPlan();
 const T=s=>window.qmSys?window.qmSys.t(s):s;
 pane.innerHTML=`<div class="st">

 <div class="st-note" id="stFlash"></div>${body}</div>`;
 settingsBack.setAttribute('aria-label',T('Về trang chủ'));
 settingsBack.title=T('Về trang chủ');
 settingsTitle.textContent=T('Cài đặt');
 settingsTabs.setAttribute('aria-label',T('Cài đặt'));
 settingsTabs.innerHTML=`${SECS.map(s=>`<button type="button" role="tab" aria-selected="${s[0]===sec}" class="${s[0]===sec?'on':''}" data-sec="${s[0]}">${window.qmSys?window.qmSys.tab(s[0],s[1]):s[1]}</button>`).join('')}`;
 syncSettingsNav();
 if(sec==='study')paintGoal();
 if(sec==='sys'&&window.qmSys)window.qmSys.mount();
 if(sec==='notif'&&window.qmNotif)window.qmNotif.mount();
 if(sec==='data'&&window.qmData)window.qmData.mount();
 if(sec==='priv'&&window.qmPrivacy)window.qmPrivacy.mount();
}
async function loadUser(){
 try{const r=await sb.auth.getUser();USER=r&&r.data&&r.data.user||null}catch(e){USER=null}
 if(pane.classList.contains('on')&&sec==='acct')paint();
}
function open(){load();applyAll();paint();if(sec==='acct')loadUser()}
if(window.qmSys)window.qmSys.refresh=()=>paint();

/* ---------- xử lý thao tác ---------- */
function setKey(k,v){S[k]=v;persist();applyAll(k==='theme');logAct('Đã đổi cài đặt: '+(LBL[k]||k)+' → '+(v===true?'Bật':v===false?'Tắt':v));paint();flash('Đã lưu.')}
pane.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t||!pane.contains(t))return;
 const sg=t.closest('[data-seg]');
 if(sg&&sg.dataset.seg==='glass'){StudyTGlass.set(t.dataset.v);paint();flash('Đã lưu.');return}
 if(sg){let v=t.dataset.v;setKey(sg.dataset.seg,v);return}
 if(t.dataset.sw){const k=t.dataset.sw,cur=k==='motion'?(S.motion==null?reduceOS():S.motion):S[k];setKey(k,!cur);return}
 if(t.dataset.acc){setKey('accent',t.dataset.acc);return}
 if(t.id==='stAvPick'){$$('stAvFile').click();return}
 if(t.id==='stAvDel'){try{localStorage.removeItem(AKEY())}catch(x){}await pushAv(null);paint();flash('Đã xóa ảnh đại diện.');return}
 if(t.id==='stNameSave')return saveName();
 if(t.id==='stPwSave')return savePw();
 if(t.id==='stOut1'){if(confirm('Đăng xuất khỏi thiết bị này?'))await logout('local');return}
 if(t.id==='stOutAll'){if(confirm('Đăng xuất khỏi TẤT CẢ thiết bị, kể cả thiết bị này?')&&(!window.qmReauth||await window.qmReauth('Đăng xuất mọi nơi')))await logout('global');return}
 if(t.id==='stDel'){if(window.qmReauth&&!await window.qmReauth('Xóa tài khoản'))return;return openDel()}
});
pane.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='stAccCustom'){setKey('accent',t.value);return}
 if(t.id==='stAvFile'){const f=t.files&&t.files[0];if(!f)return;if(f.size>8*1024*1024){flash('Ảnh quá lớn (tối đa 8 MB).',1);return}
  try{const d=await resizeImg(f);try{localStorage.setItem(AKEY(),d)}catch(x){flash('Trình duyệt không cho lưu ảnh.',1);return}const okv=await pushAv(d);paint();flash(okv?'Đã cập nhật ảnh đại diện.':'Ảnh mới chỉ lưu trên máy này, chưa đồng bộ được. Hãy chạy file avatar_sync.sql trong Supabase.',!okv)}catch(x){flash(x.message,1)}return}
 if(t.id==='stSem'){setKey('semester',t.value);return}
 if(t.id==='stGpa'){let v=t.value.trim();if(v!==''){const n=parseFloat(v.replace(',','.'));if(!isFinite(n)||n<0||n>4){flash('GPA mục tiêu phải từ 0 đến 4.',1);t.value=gcGet();return}v=String(Math.round(n*100)/100)}gcSet(v);flash('Đã lưu mục tiêu GPA.');return}
 if(t.id==='stGoal'){const n=Math.round(+t.value);if(!(n>=0&&n<=1440)){flash('Hãy nhập từ 0 đến 1440 phút.',1);t.value=S.dailyGoal;return}S.dailyGoal=n;persist();paintGoal();flash('Đã lưu mục tiêu thời gian học.');return}
 if(t.id==='stExam'){const v=t.value.trim();if(v===''){S.examMin='';persist();flash('Đã lưu.');return}const n=Math.round(+v);if(!(n>=1&&n<=600)){flash('Thời lượng phải từ 1 đến 600 phút.',1);t.value=S.examMin;return}S.examMin=n;persist();flash('Đã lưu thời lượng mặc định.');return}
});

async function saveName(){
 const v=$$('stName').value.trim().replace(/\s+/g,' ');
 if(!v){flash('Hãy nhập tên hiển thị.',1);return}
 if(v.length>60){flash('Tên tối đa 60 ký tự.',1);return}
 if(typeof sb==='undefined'||!sb||!uid()){flash('Chưa đăng nhập.',1);return}
 const b=$$('stNameSave');b.disabled=true;
 try{
  let used=nameUsed();try{const g=await sb.auth.getUser(),m=g&&g.data&&g.data.user&&g.data.user.user_metadata;if(m)used=+m.name_changes||0}catch(x){}
  if(v===((typeof me!=='undefined'&&me&&me.name)||'')){flash('Tên mới trùng với tên hiện tại.',1);return}
  if(used>=5){flash('Bạn đã dùng hết 5 lượt đổi tên hiển thị.',1);return}
  const u2=await sb.auth.updateUser({data:{full_name:v,name_changes:used+1}});if(u2.error)throw u2.error;
  if(USER)USER={...USER,user_metadata:{...(USER.user_metadata||{}),full_name:v,name_changes:used+1}};
  const{error}=await sb.from('profiles').update({full_name:v}).eq('id',uid());
  if(error)throw error;
  me.name=v;const w=$$('whoami');if(w)w.textContent=v+(me.role==='admin'?' · admin':'');
  paint();flash('Đã đổi tên hiển thị.');
 }catch(x){flash('Không đổi được tên: '+(x.message||x),1)}finally{b.disabled=false}
}
async function savePw(){
 const a=$$('stPw0').value,b=$$('stPw1').value,c=$$('stPw2').value;
 if(!a){flash('Hãy nhập mật khẩu hiện tại.',1);return}
 if(b.length<6){flash('Mật khẩu mới cần ít nhất 6 ký tự.',1);return}
 if(b===a){flash('Mật khẩu mới phải khác mật khẩu hiện tại.',1);return}
 if(b!==c){flash('Hai lần nhập mật khẩu mới chưa khớp.',1);return}
 if(!USER||!USER.email){await loadUser();if(!USER){flash('Không lấy được thông tin tài khoản.',1);return}}
 const btn=$$('stPwSave');btn.disabled=true;
 try{
  const r0=await sb.auth.signInWithPassword({email:USER.email,password:a});
  if(r0.error)throw new Error('Mật khẩu hiện tại không đúng.');
  const r=await sb.auth.updateUser({password:b});
  if(r.error)throw r.error;
  ['stPw0','stPw1','stPw2'].forEach(i=>{$$(i).value=''});
  flash('Đã đổi mật khẩu. Hãy dùng mật khẩu mới ở lần đăng nhập sau.');
 }catch(x){flash(x.message||String(x),1)}finally{btn.disabled=false}
}


/* ---------- tính năng bổ sung: từng môn, lịch học, ôn thông minh, phím tắt, trợ năng, lịch sử, đặt lại, tải xuống ---------- */
const LOGK=()=>'qm_actlog_v1_'+(uid()||'guest');
function logAct(m){const k=LOGK(),a=rd(k)||[];a.unshift({t:Date.now(),m});wr(k,a.slice(0,100))}
window.qmLog=logAct;
const LBL={theme:'Chế độ hiển thị',accent:'Màu chủ đạo',font:'Cỡ chữ',nav:'Thanh điều hướng',view:'Kiểu hiển thị danh sách',motion:'Giảm hiệu ứng chuyển động',semester:'Học kỳ hiện tại',practiceCount:'Số câu hỏi mỗi lượt luyện tập',level:'Mức độ',autoNext:'Tự chuyển câu',confirmSubmit:'Xác nhận khi nộp bài',hc:'Tương phản cao',shortcuts:'Phím tắt',reviewFreq:'Tần suất ôn lại câu sai',reviewFlash:'Thẻ ghi nhớ',dlFmt:'Định dạng xuất',dlAsk:'Hỏi nơi lưu mỗi lần tải',dlExpl:'Xuất kèm giải thích',dlWrong:'Chỉ xuất câu sai'};
const DAYN={1:'Thứ 2',2:'Thứ 3',3:'Thứ 4',4:'Thứ 5',5:'Thứ 6',6:'Thứ 7',0:'Chủ nhật'};
const kbd=k=>`<kbd class="st-kbd">${k}</kbd>`;
function secSubj(){
 const list=(typeof subjects!=='undefined'&&Array.isArray(subjects))?subjects:[],cfg=S.subj||{};
 const LV=[['all','Mọi mức'],['easy','Dễ'],['medium','Vừa phải'],['hard','Khó']];
 const rows=list.length?list.map(s=>{const c=cfg[s.id]||{};return `<div class="st-row"><div class="st-rt"><b>${esc(s.name)}</b><small>Ngân hàng có ${s.questions.length} câu.</small></div><div class="st-rc" style="gap:8px;flex-wrap:wrap"><input type="number" class="num" min="1" max="600" placeholder="Phút" value="${esc(c.min||'')}" data-sj="${esc(s.id)}:min" aria-label="Thời gian thi (phút)"><input type="number" class="num" min="1" max="${s.questions.length}" placeholder="Số câu" value="${esc(c.count||'')}" data-sj="${esc(s.id)}:count" aria-label="Số câu"><select data-sj="${esc(s.id)}:level" aria-label="Mức độ">${LV.map(o=>`<option value="${o[0]}" ${(c.level||'all')===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div></div>`}).join(''):'<div class="st-row"><div class="st-rt"><small>Chưa có môn nào. Hãy tạo môn ở trang chủ để cài đặt riêng.</small></div></div>';
 return `<div class="st-card"><h3>Cài đặt theo từng môn</h3><p class="st-sub">Để trống để dùng giá trị mặc định. Áp dụng khi bắt đầu thi thử môn đó.</p>${rows}</div>`;
}
function secPlan(){
 const days=S.days||[],today=new Date().getDay();
 const wrong=(()=>{try{return typeof wrongIds!=='undefined'?wrongIds.size:0}catch(e){return 0}})();
 const dBtn=[1,2,3,4,5,6,0].map(d=>`<button type="button" aria-pressed="${days.includes(d)}" class="${days.includes(d)?'on':''}" data-day="${d}">${DAYN[d]}</button>`).join('');
 return `<div class="st-card"><h3>Lịch học cá nhân</h3><p class="st-sub">Chọn ngày học, giờ học và thời gian nghỉ.</p>
 ${row('Ngày học','Chọn các ngày bạn muốn học trong tuần.',`<div class="st-seg" role="group">${dBtn}</div>`)}
 ${row('Giờ học','Khung giờ bạn thường học.',`<input type="time" data-pk="from" value="${esc(S.from)}" aria-label="Giờ học"> – <input type="time" data-pk="to" value="${esc(S.to)}" aria-label="Giờ học">`)}
 ${row('Thời gian nghỉ','Học bao nhiêu phút thì nghỉ, và nghỉ mấy phút.',`<input type="number" class="num" min="5" max="180" data-pk="studyMin" value="${esc(S.studyMin)}" aria-label="phút học"> phút học · <input type="number" class="num" min="0" max="60" data-pk="breakMin" value="${esc(S.breakMin)}" aria-label="phút nghỉ"> phút nghỉ`)}
 <div class="st-row"><div class="st-rt"><small>${days.includes(today)?'Hôm nay là ngày học.':'Hôm nay là ngày nghỉ.'}</small></div></div></div>
 <div class="st-card"><h3>Chế độ ôn tập thông minh</h3><p class="st-sub">Tùy chỉnh tần suất ôn lại câu sai và thẻ ghi nhớ.</p>
 ${row('Tần suất ôn lại câu sai','',seg('reviewFreq',[['off','Tắt'],['daily','Mỗi ngày'],['2d','2 ngày/lần'],['weekly','Mỗi tuần']],S.reviewFreq))}
 ${row('Thẻ ghi nhớ','Đưa câu sai vào thẻ ghi nhớ để ôn nhanh.',sw('reviewFlash',S.reviewFlash,'Thẻ ghi nhớ'))}
 ${row('Câu đang chờ ôn',`<b>${wrong}</b> câu sai hoặc đã đánh dấu đang chờ ôn.`,'')}</div>`;
}
function secTools(){
 const rm=S.motion==null?reduceOS():S.motion,fs=!!window.showSaveFilePicker;
 const hist=(rd(LOGK())||[]).slice(0,20);
 return `<div class="st-card"><h3>Phím tắt</h3>
 ${row('Bật phím tắt','Dùng bàn phím để làm bài nhanh hơn.',sw('shortcuts',S.shortcuts,'Phím tắt'))}
 ${row(kbd('←')+' '+kbd('→'),'Chuyển về câu trước hoặc sang câu sau khi làm bài.','')}
 ${row(kbd('1')+'–'+kbd('9')+' / '+kbd('A')+'–'+kbd('F'),'Chọn đáp án theo số (1–9) hoặc theo chữ cái (A–F).','')}</div>
 <div class="st-card"><h3>Trợ năng</h3>
 ${row('Tương phản cao','Viền và chữ đậm hơn, dễ nhìn hơn.',sw('hc',S.hc,'Tương phản cao'))}
 ${window.StudyTGlass?row('Kính lỏng','Trong thì thấy rõ nền phía sau, Mờ thì chữ dễ đọc hơn, Tắt là khối phẳng như trước.',seg('glass',[['clear','Trong'],['tint','Mờ'],['off','Tắt']],StudyTGlass.mode())):''}
 ${row('Cỡ chữ','Phóng to hoặc thu nhỏ chữ trên toàn trang.',seg('font',[['sm','Nhỏ'],['md','Vừa'],['lg','Lớn']],S.font))}
 ${row('Giảm hiệu ứng chuyển động','Tắt hoạt ảnh và hiệu ứng trượt.',sw('motion',rm,'Giảm hiệu ứng chuyển động'))}</div>
 <div class="st-card"><h3>Quản lý tải xuống</h3><p class="st-sub">Chọn nơi lưu, định dạng xuất và tùy chọn xuất dữ liệu.</p>
 ${row('Hỏi nơi lưu mỗi lần tải',fs?'Trình duyệt sẽ mở hộp thoại chọn thư mục.':'Trình duyệt này chưa hỗ trợ; tệp sẽ vào thư mục Tải xuống.',sw('dlAsk',S.dlAsk&&fs,'Hỏi nơi lưu mỗi lần tải'))}
 ${row('Định dạng xuất','',seg('dlFmt',[['json','JSON'],['csv','CSV'],['docx','Word']],S.dlFmt))}
 ${row('Xuất kèm giải thích','',sw('dlExpl',S.dlExpl,'Xuất kèm giải thích'))}
 ${row('Chỉ xuất câu sai','',sw('dlWrong',S.dlWrong,'Chỉ xuất câu sai'))}</div>
 <div class="st-card"><h3>Lịch sử hoạt động</h3><p class="st-sub">Xem các lần thay đổi cài đặt và hoạt động quan trọng.</p>
 ${hist.length?hist.map(h=>`<div class="st-row"><div class="st-rt"><b>${esc(h.m)}</b><small>${esc(new Date(h.t).toLocaleString())}</small></div></div>`).join(''):'<div class="st-row"><div class="st-rt"><small>Chưa có hoạt động nào.</small></div></div>'}
 ${hist.length?'<div class="st-row"><div class="st-rc"><button type="button" class="ghost" id="stHistClear">Xóa lịch sử</button></div></div>':''}</div>
 <div class="st-card"><h3>Đặt lại mặc định</h3>
 ${row('Đặt lại cài đặt','Khôi phục cài đặt mà không xóa điểm số hoặc đề thi.','<button type="button" class="ghost" id="stReset">Đặt lại cài đặt</button>')}</div>`;
}
window.qmDl={get fmt(){return S.dlFmt},get explanations(){return S.dlExpl},get wrongOnly(){return S.dlWrong}};
const _ac=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){
 const a=this;
 if(a.download&&/^blob:/.test(a.href)){
  if(S.dlAsk&&window.showSaveFilePicker){
   fetch(a.href).then(r=>r.blob()).then(async b=>{try{const h=await showSaveFilePicker({suggestedName:a.download});const w=await h.createWritable();await w.write(b);await w.close();logAct('Đã lưu tệp: '+a.download)}catch(x){if(!x||x.name!=='AbortError')_ac.call(a)}});return}
  logAct('Đã tải xuống: '+a.download)}
 return _ac.call(a)};
if(!ADMIN){
 const _or=window.openReady;
 if(typeof _or==='function')window.openReady=function(id){const r=_or.apply(this,arguments);try{const c=(S.subj||{})[id],s=subjOf(id);if(c&&s){if(c.count>0)$$('rdCount').value=Math.min(c.count,s.questions.length);if(c.min>0)$$('rdMin').value=c.min}}catch(x){}return r};
 const go=$$('rdGo');
 if(go&&go.onclick){const _g=go.onclick;go.onclick=function(){const sid=readyId,r=_g.apply(this,arguments);try{const c=(S.subj||{})[sid];if(c&&c.level&&c.level!=='all'&&examRun){const s=subjOf(sid),n=examRun.ids.length,f=s.questions.filter(q=>qLevelOf(q)===c.level).map(q=>q.id).sort(()=>Math.random()-.5);if(f.length){examRun.ids=f.slice(0,n);saveExam();renderExam()}}}catch(x){}return r}}
}
addEventListener('keydown',e=>{
 if(!S.shortcuts||e.ctrlKey||e.metaKey||e.altKey||ADMIN)return;
 const g=e.target;if(g&&(/^(INPUT|TEXTAREA|SELECT)$/.test(g.tagName)||g.isContentEditable))return;
 let r=null;try{r=typeof examRun!=='undefined'?examRun:null}catch(x){}
 const o=document.querySelector('.xq-opt');if(!r||r.submitted||!o||!o.offsetParent)return;
 if(e.key==='ArrowRight'){e.preventDefault();goQ(1);return}
 if(e.key==='ArrowLeft'){e.preventDefault();goQ(-1);return}
 const k=e.key.toLowerCase();let j=/^[1-9]$/.test(k)?+k-1:/^[a-f]$/.test(k)?k.charCodeAt(0)-97:-1;
 if(j>=0&&j<document.querySelectorAll('.xq-opt').length){e.preventDefault();pickAns(j)}
});
pane.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.day!==undefined){const d=+t.dataset.day,a=new Set(S.days||[]);a.has(d)?a.delete(d):a.add(d);S.days=[...a].sort();persist();logAct('Đã đổi cài đặt: Ngày học');paint();flash('Đã lưu.');return}
 if(t.id==='stHistClear'){wr(LOGK(),[]);paint();flash('Đã xóa lịch sử.');return}
 if(t.id==='stReset'){if(!confirm('Đặt lại toàn bộ cài đặt về mặc định? Điểm số và đề thi sẽ được giữ nguyên.'))return;S=Object.assign({},DEF);persist();applyAll(true);logAct('Đã đặt lại cài đặt.');paint();flash('Đã đặt lại cài đặt.')}
});
pane.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.sj){const[id,f]=t.dataset.sj.split(':');S.subj=S.subj||{};const c=S.subj[id]=S.subj[id]||{};if(f==='level')c.level=t.value;else{const n=Math.round(+t.value);c[f]=n>0?n:''}persist();logAct('Đã đổi cài đặt: Cài đặt theo từng môn');flash('Đã lưu.');return}
 if(t.dataset.pk){const k=t.dataset.pk;S[k]=k==='from'||k==='to'?t.value:Math.round(+t.value);
  if(S.from&&S.to&&S.to<=S.from){flash('Giờ kết thúc phải sau giờ bắt đầu.',1);S.to=DEF.to;paint();return}
  if(k==='studyMin'&&!(S.studyMin>=5&&S.studyMin<=180)||k==='breakMin'&&!(S.breakMin>=0&&S.breakMin<=60)){S[k]=DEF[k];flash('Nhập từ 5 đến 180 phút học và 0 đến 60 phút nghỉ.',1);paint();return}
  persist();logAct('Đã đổi cài đặt: '+(k==='from'||k==='to'?'Giờ học':'Thời gian nghỉ'));flash('Đã lưu.')}
});

/* ---------- xóa tài khoản ---------- */
const SQL=`-- Chạy một lần trong Supabase → SQL Editor để bật chức năng "Xóa tài khoản"
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
declare r text;
begin
  if auth.uid() is null then raise exception 'Chưa đăng nhập.'; end if;
  select role into r from public.profiles where id = auth.uid();
  if r = 'admin' then raise exception 'Không thể xóa tài khoản quản trị bằng chức năng này.'; end if;
  begin delete from public.exam_grants where user_id = auth.uid(); exception when undefined_table then null; end;
  begin delete from public.attempts    where user_id = auth.uid(); exception when undefined_table then null; end;
  begin delete from public.profiles    where id      = auth.uid(); exception when undefined_table then null; end;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;`;
const modal=$$('stModal'),dN=$$('stDelName'),dC=$$('stDelChk'),dG=$$('stDelGo'),dM=$$('stDelMsg');
const uname=()=>USER&&USER.email?USER.email.replace(/@(?:quizmaster|studyt)\.app$/,''):'';
const dCheck=()=>{dG.disabled=!(uname()&&dN.value.trim().toLowerCase()===uname().toLowerCase()&&dC.checked)};
async function openDel(){
 if(!USER)await loadUser();
 if(!uname()){flash('Không lấy được thông tin tài khoản.',1);return}
 $$('stDelWho').textContent=uname();dN.value='';dC.checked=false;dM.className='st-note err';dM.textContent='';dG.disabled=true;modal.classList.add('show');dN.focus();
}
dN.addEventListener('input',dCheck);dC.addEventListener('change',dCheck);
$$('stDelCancel').onclick=()=>modal.classList.remove('show');
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('show')});
addEventListener('keydown',e=>{if(e.key==='Escape')modal.classList.remove('show')});
dG.onclick=async()=>{
 dG.disabled=true;dM.className='st-note err';dM.textContent='';
 try{
  const{error}=await sb.rpc('delete_my_account');
  if(error){
   if(/delete_my_account|schema cache|does not exist|Could not find/i.test(error.message)){
    modal.classList.remove('show');sec='acct';paint();const c=$$('stSql');if(c){c.textContent=SQL;c.classList.add('show')}
    flash('Chức năng xóa tài khoản chưa được bật trên Supabase. Hãy chạy đoạn SQL bên dưới một lần (tài khoản chưa bị xóa).',1);return}
   throw error}
  const id=uid();
  try{Object.keys(localStorage).filter(k=>id&&k.indexOf(id)>=0).forEach(k=>localStorage.removeItem(k))}catch(x){}
  modal.classList.remove('show');await logout('local');
  try{alert('Tài khoản đã được xóa.')}catch(x){}
 }catch(x){dM.textContent='Không xóa được: '+(x.message||x);dCheck()}
};

/* ---------- mở trang, đồng bộ khi đăng nhập/đăng xuất ---------- */
tabBtn.addEventListener('click',()=>setTimeout(open,0));
let lastUid=uid();
new MutationObserver(()=>{
 const u=uid();
 if(u!==lastUid){lastUid=u;USER=null;load();applyAll()}
 if(!document.body.classList.contains('authed')){pane.classList.remove('on');pane.innerHTML=''}
 else if(pane.classList.contains('on'))paint();
}).observe(document.body,{attributes:true,attributeFilter:['class']});
setTimeout(()=>{load();applyAll()},0);
})();
