/* ===== QUYỀN RIÊNG TƯ & BẢO MẬT (Cài đặt → 🔒 Riêng tư) ===== */
(()=>{
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(typeof me!=='undefined'&&me&&me.id)||null;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const PK=()=>'qm_priv_v1_'+(uid()||'guest');
const DEF={reauth:true,idle:0,calPlan:null,calPhone:null};
const P=()=>Object.assign({},DEF,rd(PK())||{});
const setP=(k,v)=>{const p=P();p[k]=v;wr(PK(),p)};
const box=()=>document.getElementById('pvBox');
const fdt=t=>new Date(t).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
function modal(html){const o=document.createElement('div');o.className='nv-ov';o.style.zIndex=10001;o.innerHTML='<div class="nv-md">'+html+'</div>';o.addEventListener('mousedown',e=>{if(e.target===o)o.remove()});document.body.appendChild(o);return o}

/* ---------- xác nhận lại bằng mật khẩu ---------- */
const RK='qm_reauth_at';
window.qmReauth=async function(label){
 if(!P().reauth)return true;
 try{if(Date.now()-(+sessionStorage.getItem(RK)||0)<5*6e4)return true}catch(e){}
 let email=null;try{const r=await sb.auth.getUser();email=r.data&&r.data.user&&r.data.user.email}catch(e){}
 if(!email)return true;
 return new Promise(res=>{const o=modal(`<h3>Xác nhận lại danh tính</h3><p style="margin:0;color:var(--muted);font-size:13px">Thao tác nguy hiểm: <b style="color:var(--ink)">${esc(label||'')}</b>. Hãy nhập mật khẩu hiện tại để tiếp tục.</p><input type="password" id="pvPw" autocomplete="current-password" placeholder="Mật khẩu hiện tại" style="padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink)"><div id="pvE" class="nv-msg"></div><div class="nv-row"><button type="button" id="pvOk">Xác nhận</button><button type="button" class="ghost" id="pvNo">Hủy</button></div>`);
  const pw=o.querySelector('#pvPw'),E=o.querySelector('#pvE');setTimeout(()=>pw.focus(),50);
  const done=v=>{o.remove();res(v)};o.querySelector('#pvNo').onclick=()=>done(false);
  const go=async()=>{if(!pw.value){E.textContent='Hãy nhập mật khẩu.';return}const b=o.querySelector('#pvOk');b.disabled=true;
   try{const r=await sb.auth.signInWithPassword({email,password:pw.value});if(r.error)throw r.error;try{sessionStorage.setItem(RK,String(Date.now()))}catch(e){}done(true)}
   catch(e){E.textContent='Mật khẩu không đúng.';b.disabled=false}};
  o.querySelector('#pvOk').onclick=go;pw.addEventListener('keydown',e=>{if(e.key==='Enter')go()})})};

/* ---------- tự đăng xuất khi không hoạt động ---------- */
let lastAct=Date.now();['mousemove','keydown','click','scroll','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true}));
setInterval(async()=>{const m=P().idle;if(!uid()||!m)return;if(Date.now()-lastAct<m*6e4)return;
 try{if(typeof examRun!=='undefined'&&examRun&&!examRun.submitted)return}catch(e){}
 try{await sb.auth.signOut()}catch(e){}location.reload()},30000);

/* ---------- tên hiển thị trên bảng xếp hạng ---------- */
let MAP={};
const initials=n=>String(n||'').trim().split(/\s+/).filter(Boolean).map(w=>w[0].toUpperCase()+'.').join(' ');
window.qmPriv={
 async load(){try{const r=await sb.from('profile_privacy').select('full_name,name_mode');MAP={};(r.data||[]).forEach(x=>{if(x.full_name&&x.name_mode!=='full')MAP[x.full_name]=x.name_mode})}catch(e){MAP={}}},
 mask(r){const n=r.full_name||'Ẩn danh';if(r.is_me)return n;const m=MAP[n];return m==='anon'?'Ẩn danh':m==='initials'?initials(n):n}};
async function myMode(){try{const r=await sb.from('profile_privacy').select('name_mode').eq('user_id',uid()).maybeSingle();if(r.error)return{err:r.error.message};return{mode:(r.data&&r.data.name_mode)||'full'}}catch(e){return{err:e.message}}}
async function saveMode(m){const nm=(typeof me!=='undefined'&&me&&me.name)||'';
 const r=m==='full'?await sb.from('profile_privacy').delete().eq('user_id',uid()):await sb.from('profile_privacy').upsert({user_id:uid(),name_mode:m,full_name:nm,updated_at:new Date().toISOString()});
 return r.error}

/* ---------- dữ liệu nhóm học tập ---------- */
async function groupsData(){try{const[j,g,m,s]=await Promise.all([sb.from('nv_joins').select('member_id,group_id'),sb.from('nv_groups').select('id,title,owner'),sb.from('nv_members').select('id,group_id,full_name,student_code,class_name,birth_year'),sb.from('nv_subs').select('id,member_id,file_path,file_name').eq('user_id',uid())]);
 for(const x of[j,g,m,s])if(x.error)throw x.error;
 const mine=g.data.filter(x=>x.owner===uid()).map(x=>({g:x,n:m.data.filter(y=>y.group_id===x.id).length}));
 const joined=j.data.map(x=>({g:g.data.find(y=>y.id===x.group_id),m:m.data.find(y=>y.id===x.member_id),subs:s.data.filter(y=>y.member_id===x.member_id)})).filter(x=>x.g&&x.m);
 return{mine,joined}}catch(e){return{err:/nv_/.test(e.message||'')?'Chưa dùng tính năng Nhiệm vụ nhóm (chưa chạy nhiem_vu.sql).':e.message}}}

/* ---------- quyền trình duyệt ---------- */
const PST={granted:['Đã cho phép','#16a34a'],denied:['Bị chặn','#dc2626'],prompt:['Chưa hỏi','#64748b']};
async function perms(){const out=[];
 const q=async(n)=>{try{return(await navigator.permissions.query({name:n})).state}catch(e){return null}};
 out.push(['Thông báo','Nhắc lịch thi, hạn nộp, giờ học',window.Notification?({default:'prompt',granted:'granted',denied:'denied'})[Notification.permission]:null]);
 out.push(['Vị trí','Ứng dụng không dùng',await q('geolocation')]);
 out.push(['Camera','Ứng dụng không dùng',await q('camera')]);
 out.push(['Micro','Ứng dụng không dùng',await q('microphone')]);
 let per=null;try{if(navigator.storage&&navigator.storage.persisted)per=(await navigator.storage.persisted())?'granted':'prompt'}catch(e){}
 out.push(['Lưu trữ bền vững','Giữ dữ liệu học tập không bị trình duyệt tự dọn',per]);
 return out}

let GD=null,MODE=null,PM=null;
async function paint(){const b=box();if(!b)return;const p=P();
 b.innerHTML='<div class="st-card"><p class="st-sub">Đang tải…</p></div>';
 let ses=null;try{ses=(await sb.auth.getSession()).data.session}catch(e){}
 [GD,MODE,PM]=await Promise.all([groupsData(),myMode(),perms()]);if(!box())return;
 const ua=navigator.userAgent,br=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Trình duyệt khác',os=/Windows/.test(ua)?'Windows':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Mac OS/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'';
 const R=(t,d,c)=>`<div class="st-row"><div class="st-rt"><b>${t}</b>${d?`<small>${d}</small>`:''}</div><div class="st-rc">${c||''}</div></div>`;
 const sw=(k,v,l)=>`<button type="button" class="st-sw ${v?'on':''}" role="switch" aria-checked="${!!v}" aria-label="${esc(l)}" data-pvsw="${k}"><i></i></button>`;
 const seg=(k,o,v)=>`<div class="st-seg" role="radiogroup">${o.map(x=>`<button type="button" role="radio" aria-checked="${x[0]==v}" class="${x[0]==v?'on':''}" data-pvseg="${k}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 const u=ses&&ses.user;
 b.innerHTML=`<div class="st-note" id="pvNote"></div>
 <div class="st-card"><h3>Phiên đăng nhập</h3>
 ${R('Thiết bị này',esc(br+(os?' · '+os:''))+(u&&u.last_sign_in_at?'<br>Đăng nhập lúc '+fdt(u.last_sign_in_at):'')+(ses&&ses.expires_at?'<br>Phiên hiện tại tự làm mới, mã truy cập hết hạn '+fdt(ses.expires_at*1000):''),'<span class="st-badge ok">Đang dùng</span>')}
 ${R('Đăng xuất các thiết bị khác','Giữ lại thiết bị này. Hệ thống không liệt kê được từng thiết bị khác, nên đây là cách thu hồi nhanh khi nghi ngờ bị lộ tài khoản.','<button type="button" class="ghost" id="pvOthers">Đăng xuất thiết bị khác</button>')}
 ${R('Tự đăng xuất khi không hoạt động','Đăng xuất thiết bị này nếu bạn không thao tác. Không áp dụng khi đang làm bài thi.',seg('idle',[[0,'Tắt'],[15,'15 phút'],[30,'30 phút'],[60,'1 giờ']],p.idle))}
 </div>
 <div class="st-card"><h3>Hiển thị hồ sơ</h3><p class="st-sub">Cách tên của bạn xuất hiện với người khác trên bảng xếp hạng kỳ thi. Bạn luôn thấy tên đầy đủ của chính mình.</p>
 ${MODE.err?R('Chưa dùng được',esc(MODE.err)+'<br>Hãy chạy file quyen_rieng_tu.sql trong Supabase (SQL Editor).',''):R('Tên trên bảng xếp hạng','Đầy đủ, viết tắt (N. V. A.) hoặc ẩn danh. Áp dụng ở giao diện bảng xếp hạng.',seg('mode',[['full','Đầy đủ'],['initials','Viết tắt'],['anon','Ẩn danh']],MODE.mode))}
 </div>
 <div class="st-card"><h3>Dữ liệu chia sẻ trong nhóm học tập</h3>
 ${GD.err?`<p class="st-sub">${esc(GD.err)}</p>`:`<p class="st-sub">Nhóm trưởng thấy họ tên, MSSV, lớp, năm sinh do chính họ nhập cho bạn và các file bạn nộp. Bạn có thể xóa bài đã nộp hoặc rời nhóm bất cứ lúc nào.</p>
 ${GD.joined.length?GD.joined.map(x=>R(esc(x.g.title),`Bạn là: ${esc(x.m.full_name)} · MSSV ${esc(x.m.student_code)}${x.m.class_name?' · '+esc(x.m.class_name):''}${x.m.birth_year?' · '+x.m.birth_year:''}<br>${x.subs.length} file đã nộp`,`${x.subs.length?`<button type="button" class="ghost" data-pvsubs="${x.m.id}">Xóa bài đã nộp</button>`:''}<button type="button" class="st-danger" data-pvleave="${x.m.id}">Rời nhóm</button>`)).join(''):'<p class="st-sub">Bạn chưa tham gia nhóm nào với tư cách thành viên.</p>'}
 ${GD.mine.length?'<p class="st-sub" style="margin-top:10px">Môn học bạn tạo (bạn là người thấy dữ liệu của thành viên): '+GD.mine.map(x=>esc(x.g.title)+' ('+x.n+' thành viên)').join('; ')+'</p>':''}`}
 </div>
 <div class="st-card"><h3>Kế hoạch ôn và lịch trên điện thoại</h3><p class="st-sub">Chỉ dùng lịch thi, hạn nộp bài và việc ôn của bạn khi bạn cho phép. Dữ liệu ở lại trên thiết bị này.</p>
 ${R('Dùng cho Kế hoạch ôn','Cho phép Kế hoạch ôn đọc lịch thi và hạn nộp bài để chia việc theo ngày.<br>Trạng thái: '+(p.calPlan==null?'chưa hỏi':p.calPlan?'đã cho phép':'không cho phép'),sw('calPlan',p.calPlan,'Dùng cho Kế hoạch ôn'))}
 ${R('Hiện trong lịch điện thoại','Cho phép tạo tệp lịch (.ics) gồm lịch thi, hạn nộp và việc ôn để mở bằng ứng dụng Lịch. Chỉ tạo khi bạn bấm nút.<br>Trạng thái: '+(p.calPhone==null?'chưa hỏi':p.calPhone?'đã cho phép':'không cho phép'),sw('calPhone',p.calPhone,'Hiện trong lịch điện thoại'))}
 ${p.calPlan&&p.calPhone?R('Thêm vào lịch ngay','Tạo tệp lịch từ dữ liệu hiện có.','<button type="button" class="ghost" id="pvCalExport">Tạo tệp lịch</button>'):''}
 </div>
 <div class="st-card"><h3>Quyền truy cập đang sử dụng</h3><p class="st-sub">Quyền của trình duyệt dành cho trang này. Muốn thu hồi, đổi trong cài đặt trang web của trình duyệt.</p>
 ${PM.map(x=>{const s=x[2]?PST[x[2]]:['Không rõ','#64748b'];return R(x[0],x[1],`<span style="color:${s[1]};font-weight:700">${s[0]}</span>${x[0]==='Lưu trữ bền vững'&&x[2]!=='granted'&&navigator.storage&&navigator.storage.persist?'<button type="button" class="ghost" id="pvPersist">Yêu cầu</button>':''}`)}).join('')}
 ${R('Máy chủ dữ liệu (Supabase)','Lưu tài khoản, điểm thi và nhiệm vụ nhóm. Dữ liệu học tập khác chỉ nằm trên trình duyệt này.','<span class="st-badge ok">Đang kết nối</span>')}
 </div>
 <div class="st-card"><h3>Xác nhận trước thao tác nguy hiểm</h3>
 ${R('Nhập lại mật khẩu','Yêu cầu mật khẩu trước khi: xóa tài khoản, đăng xuất mọi nơi, xóa dữ liệu luyện tập, khôi phục bản sao lưu, xóa môn học nhóm. Sau khi xác nhận có hiệu lực 5 phút.',sw('reauth',p.reauth,'Nhập lại mật khẩu'))}
 </div>`}
function note(m,err){const n=document.getElementById('pvNote');if(!n)return;n.textContent=m;n.className='st-note show '+(err?'err':'ok');clearTimeout(note.h);note.h=setTimeout(()=>{n.className='st-note'},4500)}

document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||!box()||!box().contains(t))return;
 if(t.dataset.pvsw){const k=t.dataset.pvsw;if(k==='calPhone'&&!P().calPhone&&!P().calPlan){if(!confirm('Hiện trong lịch điện thoại cũng cần dùng lịch thi và hạn nộp của bạn. Cho phép cả hai?'))return;setP('calPlan',true)}if(k==='reauth'&&P().reauth&&!await window.qmReauth('Tắt yêu cầu nhập lại mật khẩu'))return;setP(k,!P()[k]);paint();return}
 if(t.dataset.pvseg==='idle'){setP('idle',+t.dataset.v);paint();return}
 if(t.dataset.pvseg==='mode'){const err=await saveMode(t.dataset.v);if(err){note('Không lưu được: '+err.message,1);return}await paint();note('Đã lưu cách hiển thị tên.');return}
 if(t.id==='pvOthers'){if(!confirm('Đăng xuất tất cả thiết bị KHÁC (giữ lại thiết bị này)?'))return;if(!await window.qmReauth('Đăng xuất thiết bị khác'))return;const r=await sb.auth.signOut({scope:'others'});note(r.error?'Lỗi: '+r.error.message:'Đã đăng xuất các thiết bị khác.',!!r.error);return}
 if(t.id==='pvCalExport'){if(window.qmCalExport)window.qmCalExport();return}
 if(t.id==='pvPersist'){try{const ok=await navigator.storage.persist();await paint();note(ok?'Đã bật lưu trữ bền vững.':'Trình duyệt chưa cấp lưu trữ bền vững.',!ok)}catch(x){note('Không yêu cầu được.',1)}return}
 if(t.dataset.pvsubs){const x=GD.joined.find(y=>y.m.id===t.dataset.pvsubs);if(!x||!confirm('Xóa '+x.subs.length+' file bạn đã nộp cho “'+x.g.title+'”? Nhóm trưởng sẽ không còn thấy các file này.'))return;if(!await window.qmReauth('Xóa bài đã nộp'))return;
  try{await sb.storage.from('nhiem-vu').remove(x.subs.map(s=>s.file_path));const r=await sb.from('nv_subs').delete().in('id',x.subs.map(s=>s.id));if(r.error)throw r.error;await paint();note('Đã xóa bài đã nộp.')}catch(er){note('Lỗi: '+er.message,1)}return}
 if(t.dataset.pvleave){const x=GD.joined.find(y=>y.m.id===t.dataset.pvleave);if(!x||!confirm('Rời nhóm “'+x.g.title+'”? Bạn sẽ không còn thấy nhiệm vụ, và cần MSSV + mật khẩu để vào lại.'))return;if(!await window.qmReauth('Rời nhóm học tập'))return;
  const r=await sb.from('nv_joins').delete().eq('member_id',x.m.id).eq('user_id',uid());if(r.error){note('Lỗi: '+r.error.message,1);return}await paint();note('Đã rời nhóm.')}});
window.qmPrivacy={mount:paint};
})();
