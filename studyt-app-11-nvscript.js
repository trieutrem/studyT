/* ===== NHIỆM VỤ NHÓM (nằm trong Bài tập & Đồ án) ===== */
(()=>{
const P=document.getElementById('tkPane');if(!P)return;
const BK='nhiem-vu',esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const meId=()=>(typeof me!=='undefined'&&me&&me.id)||null;
let open=false,view=null /* {gid,mine:bool} */,D={groups:[],joins:[],members:[],subs:[]},loading=false,err='';
const SKEY='qm_nv_state';function saveNv(){try{sessionStorage.setItem(SKEY,JSON.stringify({u:meId(),open:!!open,gid:view&&view.gid||null}))}catch(e){}}
const hint=e=>{const m=(e&&e.message)||String(e);return /relation|does not exist|schema cache|function/i.test(m)&&/nv_/.test(m)?'Chưa cài đặt: hãy chạy file nhiem_vu.sql trong Supabase → SQL Editor.':m};
const fsz=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const safe=n=>{const e=(String(n).match(/\.[A-Za-z0-9]{1,8}$/)||[''])[0];return Date.now().toString(36)+Math.random().toString(36).slice(2,6)+e};
const kind=(n,t)=>/^image\//.test(t||'')||/\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(n)?'img':/^video\//.test(t||'')||/\.(mp4|webm|mov|m4v|ogg)$/i.test(n)?'vid':'doc';
const sign=async p=>{const{data}=await sb.storage.from(BK).createSignedUrl(p,3600);return data&&data.signedUrl};

async function load(){const u=meId();if(!u||typeof sb==='undefined')return;loading=true;err='';paint();
 try{
  const[g,j,m,s]=await Promise.all([sb.from('nv_groups').select('*').order('created_at',{ascending:false}),sb.from('nv_joins').select('*'),sb.from('nv_members').select('*').order('created_at'),sb.from('nv_subs').select('*').order('created_at',{ascending:false})]);
  for(const r of[g,j,m,s])if(r.error)throw r.error;
  D={groups:g.data,joins:j.data,members:m.data,subs:s.data};
 }catch(e){err=hint(e)}
 loading=false;paint()}

function modal(html){const o=document.createElement('div');o.className='nv-ov';o.innerHTML='<div class="nv-md">'+html+'</div>';o.addEventListener('mousedown',e=>{if(e.target===o)o.remove()});document.body.appendChild(o);return o}

function paint(){const box=$('nvBox');if(!box)return;box.classList.toggle('open',open);
 const b=$('nvBd');if(!b)return;
 if(!open){b.innerHTML='';fab();return}
 if(!meId()){b.innerHTML='<div class="gc-empty">Hãy đăng nhập để dùng Nhiệm vụ.</div>';fab();return}
 if(err){b.innerHTML=`<div class="nv-msg">${esc(err)}</div>`;fab();return}
 if(loading&&!D.groups.length&&!D.joins.length){b.innerHTML='<div class="gc-empty">Đang tải…</div>';fab();return}
 if(view){
  const expanded=new Set([...b.querySelectorAll('.nv-cell[open]')].map(card=>card.dataset.member));
  b.innerHTML=groupHTML();
  b.querySelectorAll('.nv-cell').forEach(card=>{card.open=expanded.has(card.dataset.member)});
  const group=D.groups.find(g=>g.id===view.gid);
  const classroom=b.querySelector('.st-classroom');
  const people=b.querySelector('.st-class-legacy');
  if(group && classroom && window.StudyTClassroom) {
   window.StudyTClassroom.mount(classroom,group,people,()=>{fillMedia();fab();});
  }else if(people){people.hidden=false;fillMedia();}
  fab();return;
 }
 const u=meId(),own=D.groups.filter(g=>g.owner===u),jg=[...new Set(D.joins.map(j=>j.group_id))].filter(id=>!own.some(g=>g.id===id)).map(id=>D.groups.find(g=>g.id===id)).filter(Boolean);
 const icon=window.StudyTUI.icon;
 b.innerHTML=`<div class="nv-row nv-list-actions">
 <button type="button" class="primary" onclick="nvA.newGroup()">${icon('plus')} Tạo lớp</button>
 <button type="button" class="ghost" onclick="nvA.join()">${icon('start')} Tham gia lớp</button>
 <button type="button" class="ghost" onclick="nvA.reload()">${icon('refresh')} Làm mới</button></div>
 ${classShelf('Lớp bạn quản lý','users',own,true)}
 ${classShelf('Lớp bạn tham gia','start',jg,false)}
 ${own.length||jg.length?'':'<div class="gc-empty">Chưa có lớp học. Bạn có thể tạo lớp hoặc tham gia bằng mã lớp do người phụ trách chia sẻ.</div>'}`;fab()}
function classShelf(title,glyph,groups,own){
 if(!groups.length)return '';
 return `<section class="nv-class-shelf"><h3>${window.StudyTUI.icon(glyph)}${title}</h3><div class="nv-class-grid">${groups.map(g=>card(g,own)).join('')}</div></section>`;
}
function card(g,own){
 const icon=window.StudyTUI.icon,n=D.members.filter(m=>m.group_id===g.id).length;
 return `<article class="nv-class-card"><header><div><h4>${esc(g.title)}</h4><small>${own?'Lớp quản lý':'Lớp tham gia'}</small></div>${icon(own?'book':'start')}</header>
 <div class="nv-class-content">${g.description?`<p>${esc(g.description)}</p>`:''}
 ${g.class_code?`<small class="nv-class-code">${icon('shield')} Mã lớp <code>${esc(g.class_code)}</code></small>`:''}</div>
 <footer>${own?`<small>${icon('users')} ${n} thành viên</small>`:'<span></span>'}
 <button type="button" class="ghost" onclick="nvA.openG('${esc(g.id)}')">Mở lớp ${icon('next')}</button></footer></article>`;
}

function groupHTML(){const g=D.groups.find(x=>x.id===view.gid);if(!g)return'<div class="gc-empty">Không tìm thấy nhóm.</div>';
 const own=g.owner===meId(),ms=D.members.filter(m=>m.group_id===g.id);
 const icon=window.StudyTUI.icon;
 let h=`<header class="nv-row nv-group-heading"><button type="button" class="ghost" onclick="nvA.back()">${icon('back')} Danh sách</button><h3>${icon('book')} ${esc(g.title)}</h3>
`;
 if(own)h+=`<div class="nv-row nv-group-actions"><button type="button" class="ghost" onclick="nvA.subs('${g.id}')">${icon('layers')} Bài đã nộp</button><button type="button" class="ghost nv-delete" onclick="nvA.delG('${g.id}')">${icon('trash')} Xóa lớp</button></div>`;
 h+='</header>';
 h+='<div class="st-classroom"></div><details class="st-class-legacy" hidden><summary>Nhiệm vụ giao riêng</summary><div class="nv-cells">'+(ms.length?ms.map(m=>cell(m,own)).join(''):'<div class="gc-empty">Chưa có thành viên.</div>')+'</div></details>';return h}
function cell(m,own){const t=m.task&&!Array.isArray(m.task)?m.task:{text:'',files:[]};
 return`<details class="nv-cell" data-member="${esc(m.id)}"><summary>${esc(m.full_name)}</summary><div class="nv-cell-body"><div class="sub">MSSV ${m.class_join_alias?'Chưa kê khai':esc(m.student_code)}${m.class_name?' · Lớp '+esc(m.class_name):''}${m.birth_year?' · '+m.birth_year:''}</div>
 ${t.text?`<div class="nv-txt">${esc(t.text)}</div>`:'<div class="sub">Chưa có nhiệm vụ.</div>'}
 <div class="nv-media" data-m="${m.id}">${(t.files||[]).map((f,i)=>`<div data-p="${esc(f.path)}" data-n="${esc(f.name)}" data-k="${f.k}"></div>`).join('')}</div>
 ${own?`<div class="nv-row nv-member-actions"><button type="button" class="primary" onclick="nvA.task('${m.id}')">Giao nhiệm vụ</button><button type="button" class="ghost" onclick="nvA.editM('${m.group_id}','${m.id}')">Sửa</button><button type="button" class="ghost nv-delete" onclick="nvA.delM('${m.id}')">Xóa</button></div>`:''}</div></details>`}
async function fillMedia(){const gOwn=(()=>{try{const g=D.groups.find(x=>x.id===view.gid);return !!g&&g.owner===meId()}catch(e){return false}})();for(const el of document.querySelectorAll('#nvBd .nv-media [data-p]')){const p=el.dataset.p,n=el.dataset.n,k=el.dataset.k;const u=await sign(p);if(!u){el.textContent=n;continue}
  const mm=D.members.find(x=>x.id===(el.closest('.nv-media')||{dataset:{}}).dataset.m);const canDl=gOwn||!!(mm&&mm.task&&!Array.isArray(mm.task)&&mm.task.dl);
  const dlb=`<a href="#" class="nv-dlb" data-u="${esc(u)}" data-n="${esc(n)}">Tải xuống</a>`;
  if(k==='img')el.innerHTML=`<img src="${u}" alt="${esc(n)}" loading="lazy"${canDl?'':' draggable="false" oncontextmenu="return false"'}>`+(canDl?`<span class="nv-fa">${dlb}</span>`:'');else if(k==='vid')el.innerHTML=`<video src="${u}" controls preload="metadata"${canDl?'':' controlsList="nodownload noremoteplayback" disablePictureInPicture oncontextmenu="return false"'}></video>`+(canDl?`<span class="nv-fa">${dlb}</span>`:'');
  else if(canDl)el.innerHTML=`<div class="nv-file"><span>📄 ${esc(n)}</span><span class="nv-fa"><button type="button" class="nv-open" data-u="${esc(u)}" data-n="${esc(n)}" data-dl="1">Mở</button>${dlb}</span></div>`;else el.innerHTML=`<div class="nv-file nv-vo"><span>📄 ${esc(n)}</span><button type="button" class="nv-open" data-u="${esc(u)}" data-n="${esc(n)}">Mở</button></div><small class="nv-note">Chỉ xem.</small>`;
  el.querySelectorAll('.nv-dlb').forEach(a=>a.onclick=ev=>{ev.preventDefault();dl(a.dataset.u,a.dataset.n)})}}

/* nút nộp bài cố định (chỉ thành viên, khi đang xem nhóm được giao) */
function mine(){if(!view)return null;const g=D.groups.find(x=>x.id===view.gid);if(!g||g.owner===meId())return null;const j=D.joins.find(x=>x.group_id===g.id&&x.user_id===meId());return j?{g,m:j.member_id}:null}
let fb=null;function fab(){if(!fb){fb=document.createElement('button');fb.type='button';fb.className='nv-fab';fb.title='Nộp bài';
 fb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/></svg><span>Nộp bài</span>';fb.onclick=()=>nvA.submit();document.body.appendChild(fb)}
 fb.style.display=open&&mine()&&P.classList.contains('on')&&!$('nvBd')?.querySelector('.st-class-legacy')?.hidden?'flex':'none'}

async function dl(url,name){try{const r=await fetch(url);const b=await r.blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}catch(e){window.open(url,'_blank')}}

window.nvA={
 reload(){load()},
 show(){setMode('nv')},hide(){setMode('tk')},
 openG(id){view={gid:id};saveNv();paint()},back(){view=null;saveNv();paint()},
 newGroup(){
  const icon=window.StudyTUI.icon;
  const o=modal(`<form class="nv-create-class"><h3>${icon('start')} Tạo lớp học</h3>
   <label>Tên lớp học<input id="nvT" maxlength="120" required></label>
   <label>Ghi chú chung (tùy chọn)<textarea id="nvD" rows="3" maxlength="1000"></textarea></label>
   <p class="nv-code-note">${icon('shield')} Mã lớp gồm 10 chữ cái sẽ được tạo tự động.</p>
   <div id="nvE" class="nv-msg" role="status"></div>
   <div class="nv-row"><button id="nvOk" class="primary" type="submit">${icon('plus')} Tạo lớp</button><button type="button" class="ghost" id="nvX">${icon('close')} Hủy</button></div></form>`);
  const form=o.querySelector('form'), input=o.querySelector('#nvT'), button=o.querySelector('#nvOk'), note=o.querySelector('#nvE');
  input.focus();
  o.querySelector('#nvX').onclick=()=>o.remove();
  form.onsubmit=async event=>{
   event.preventDefault();
   const title=input.value.trim();
   if(!title){note.textContent='Nhập tên lớp học.';return}
   if(button.disabled)return;
   button.disabled=true;
   note.textContent='';
   try{
    const {data,error}=await sb.from('nv_groups').insert({title,description:o.querySelector('#nvD').value.trim()||null}).select('id,class_code').single();
    if(error)throw error;
    o.remove();await load();view={gid:data.id};saveNv();paint();
   }catch(error){
    note.textContent=/class_code/.test(error.message||'')?'Hãy cài SQL v31 để bật mã lớp tự động.':hint(error);
   }finally{button.disabled=false}
  };
 },
 join(){
  const o=modal(`<form class="nv-create-class"><h3>Tham gia lớp</h3>
   <label>Mã lớp<input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false"
    maxlength="10" pattern="[A-Za-z]{10}" required placeholder="Nhập 10 chữ cái"></label>
   <div class="nv-msg" role="status"></div>
   <div class="nv-row"><button class="primary" type="submit">Tham gia</button><button class="ghost" type="button">Hủy</button></div>
  </form>`);
  const form=o.querySelector('form'), input=form.elements.code, submit=form.querySelector('[type="submit"]'), status=form.querySelector('[role="status"]');
  form.querySelector('[type="button"]').onclick=()=>o.remove();
  input.focus();
  form.onsubmit=async event=>{
   event.preventDefault();
   if(submit.disabled)return;
   submit.disabled=true;
   status.textContent='Đang vào lớp…';
   try{
    const {data,error}=await sb.rpc('studyt_class_join_code',{p_code:input.value.trim().toUpperCase()});
    if(error)throw error;
    o.remove();
    await load();
    if(D.groups.some(group=>group.id===data))nvA.openG(data);
   }catch(error){
    status.textContent=error.code==='PGRST202'?'Hãy cài SQL v34 để bật tham gia bằng mã lớp.':error.message||'Không thể tham gia lớp.';
   }finally{submit.disabled=false}
  };
 },
 editM(gid,mid){
  const member=D.members.find(x=>x.id===mid && x.group_id===gid);
  if(!member)return;
  const year=new Date().getFullYear();
  const o=modal(`<h3>Sửa thành viên</h3>
   <p>Họ tên và lớp được lấy từ hồ sơ kê khai khớp MSSV.</p>
   ${member?`<p><strong>${esc(member.full_name)}</strong> · ${esc(member.class_name||'')}</p>`:''}
   <form id="nvMemberForm">
    <div class="nv-g2">
     <label>Mã số sinh viên<input name="code" required inputmode="numeric" readonly value="${esc(member?.student_code||'')}"></label>
     <label>Năm sinh<input name="year" required type="number" min="1900" max="${year}" step="1" value="${esc(member?.birth_year||'')}"></label>
    </div>
    <label>Mật khẩu nhóm (để trống để giữ nguyên)<input name="password" type="password" autocomplete="new-password"></label>
    <div id="nvE" class="nv-msg" role="status"></div>
    <div class="nv-row"><button id="nvOk" type="submit">Lưu</button><button type="button" class="ghost" id="nvX">Hủy</button></div>
   </form>`);
  o.querySelector('#nvX').onclick=()=>o.remove();
  const form=o.querySelector('#nvMemberForm');
  form.onsubmit=async e=>{
   e.preventDefault();
   const save=o.querySelector('#nvOk'), status=o.querySelector('#nvE');
   const data=new FormData(form);
   save.disabled=true;
   try {
    const {error}=await sb.rpc('studyt_nv_save_member',{p_group:gid,p_member:mid,p_code:String(data.get('code')).trim(),p_birth:Number(data.get('year')),p_pass:String(data.get('password'))});
    if(error)throw error;
    o.remove();await load();
   }catch(error){status.textContent=/duplicate|unique/i.test(error.message)?'MSSV này đã có trong nhóm.':error.message;}
   finally{save.disabled=false;}
  };
 },
 async delM(id){if(!confirm('Xóa thành viên này?'))return;const{error}=await sb.from('nv_members').delete().eq('id',id);if(error)alert(hint(error));load()},
 async delG(id){if(!confirm('Xóa cả môn học, nhiệm vụ và bài nộp?'))return;if(window.qmReauth&&!await window.qmReauth('Xóa môn học nhóm'))return;const{error}=await sb.from('nv_groups').delete().eq('id',id);if(error)alert(hint(error));view=null;load()},
 task(mid){const m=D.members.find(x=>x.id===mid);let t=m.task&&!Array.isArray(m.task)?JSON.parse(JSON.stringify(m.task)):{text:'',files:[]};t.files=t.files||[];
  const o=modal(`<h3>Nhiệm vụ của ${esc(m.full_name)}</h3><label>Nội dung chi tiết<textarea id="tx">${esc(t.text||'')}</textarea></label><label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer"><input type="checkbox" id="dlOk" style="width:auto"${t.dl?' checked':''}> Cho phép thành viên này tải file xuống (bỏ chọn = chỉ xem)</label><div class="nv-row"><label style="cursor:pointer" class="nv-tag">+ Ảnh / video / Word / PDF<input id="fi" type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt" hidden></label></div><div id="fl"></div><div id="nvE" class="nv-msg"></div><div class="nv-row"><button id="nvOk" type="button">Lưu</button><button type="button" class="ghost" id="nvX">Hủy</button></div>`);
  const fl=o.querySelector('#fl'),E=o.querySelector('#nvE');const rf=()=>{fl.innerHTML=t.files.map((f,i)=>`<div class="nv-file"><span>${f.k==='img'?'🖼':f.k==='vid'?'🎬':'📄'} ${esc(f.name)}</span><a href="#" data-i="${i}">Bỏ</a></div>`).join('');fl.querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();t.files.splice(+a.dataset.i,1);rf()})};rf();
  o.querySelector('#fi').onchange=async e=>{for(const f of e.target.files){if(f.size>52428800){E.textContent=f.name+' vượt quá 50 MB.';continue}E.className='nv-msg nv-ok';E.textContent='Đang tải '+f.name+'…';const p=`${m.group_id}/task/${m.id}/${safe(f.name)}`;const{error}=await sb.storage.from(BK).upload(p,f,{contentType:f.type||undefined});if(error){E.className='nv-msg';E.textContent=hint(error);return}t.files.push({path:p,name:f.name,k:kind(f.name,f.type)});rf()}E.textContent='';e.target.value=''};
  o.querySelector('#nvX').onclick=()=>o.remove();o.querySelector('#nvOk').onclick=async()=>{t.text=o.querySelector('#tx').value;t.dl=!!o.querySelector('#dlOk').checked;const{error}=await sb.from('nv_members').update({task:t}).eq('id',mid);if(error){E.className='nv-msg';E.textContent=hint(error);return}o.remove();load()}},
 submit(){const c=mine();if(!c)return;const o=modal(`<h3>Nộp bài</h3><p style="margin:0;color:var(--muted);font-size:13px">Nên nén toàn bộ bài thành một file <b>.zip</b> hoặc <b>.rar</b> để gửi đầy đủ. Cũng nhận PDF, Word, PowerPoint… (tối đa 50 MB/file).</p><input id="sf" type="file" multiple accept=".zip,.rar,.7z,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,image/*,video/*"><div id="nvE" class="nv-msg"></div><div id="ms"></div><div class="nv-row"><button id="nvOk" type="button">Gửi bài</button><button type="button" class="ghost" id="nvX">Đóng</button></div>`);
  const E=o.querySelector('#nvE'),mm=()=>D.subs.filter(s=>s.member_id===c.m);const rl=()=>{o.querySelector('#ms').innerHTML=mm().length?'<b style="font-size:13px">Đã gửi</b>'+mm().map(s=>`<div class="nv-file"><span>${esc(s.file_name)} · ${fsz(s.size||0)}</span><small>${new Date(s.created_at).toLocaleString('vi-VN')}</small></div>`).join(''):''};rl();
  o.querySelector('#nvX').onclick=()=>o.remove();o.querySelector('#nvOk').onclick=async()=>{const fs=[...o.querySelector('#sf').files];if(!fs.length){E.className='nv-msg';E.textContent='Chọn file để gửi.';return}
   for(const f of fs){if(f.size>52428800){E.className='nv-msg';E.textContent=f.name+' vượt quá 50 MB.';return}E.className='nv-msg nv-ok';E.textContent='Đang gửi '+f.name+'…';const p=`${c.g.id}/sub/${c.m}/${safe(f.name)}`;
    let r=await sb.storage.from(BK).upload(p,f,{contentType:f.type||undefined});if(r.error){E.className='nv-msg';E.textContent=hint(r.error);return}
    r=await sb.from('nv_subs').insert({group_id:c.g.id,member_id:c.m,file_name:f.name,file_path:p,size:f.size});if(r.error){E.className='nv-msg';E.textContent=hint(r.error);return}}
   E.textContent='Đã gửi bài cho nhóm trưởng ✔';o.querySelector('#sf').value='';await load();rl()}},
 subs(gid){const ms=D.members.filter(m=>m.group_id===gid),ss=D.subs.filter(s=>s.group_id===gid);
  const o=modal(`<h3>Bài đã nộp</h3>${ss.length?`<div class="nv-row"><button type="button" id="all">Lưu tất cả về máy</button></div>`:''}${ms.map(m=>{const l=ss.filter(s=>s.member_id===m.id);return`<div><b>${esc(m.full_name)}</b> <small>(${l.length} file)</small>${l.map(s=>`<div class="nv-file"><span>${esc(s.file_name)} · ${fsz(s.size||0)}<br><small>${new Date(s.created_at).toLocaleString('vi-VN')}</small></span><a href="#" data-s="${s.id}">Lưu về máy</a></div>`).join('')||'<div class="sub" style="color:var(--muted);font-size:13px">Chưa nộp.</div>'}</div>`}).join('')}<div class="nv-row"><button type="button" class="ghost" id="nvX">Đóng</button></div>`);
  o.querySelector('#nvX').onclick=()=>o.remove();const one=async s=>{const u=await sign(s.file_path);if(u)await dl(u,s.file_name)};
  o.querySelectorAll('a[data-s]').forEach(a=>a.onclick=e=>{e.preventDefault();one(ss.find(x=>x.id===a.dataset.s))});
  const al=o.querySelector('#all');if(al)al.onclick=async()=>{for(const s of ss){const m=ms.find(x=>x.id===s.member_id);await one({...s,file_name:(m?m.student_code+'_':'')+s.file_name});await new Promise(r=>setTimeout(r,600))}}}
};

/* gắn vào trang Bài tập & Đồ án mỗi lần nó vẽ lại */
function mount(){if($('nvBox'))return;
 const d=document.createElement('div');d.id='nvBox';d.className='nv open';
 d.innerHTML=`<div class="nv-hh"><button type="button" class="ghost nv-back-assignments" onclick="nvA.hide()" aria-label="Về Bài tập và Đồ án" title="Về Bài tập và Đồ án">${window.StudyTUI.icon('back')}</button><h2>Nhiệm vụ</h2><p>Mở lớp, giao bài tập, theo dõi bài nộp và trả bài cho học viên.</p></div><div class="nv-bd" id="nvBd"></div>`;
 P.appendChild(d);paint();if(open&&!loading&&!D.groups.length)load()}
/* Menu Học tập. Nhiệm vụ mở trong Bài tập & Đồ án. */
const bar=document.getElementById('homeTabs'),main=bar&&bar.querySelector('button[data-p="tk"]');
let subs=null;
function setMode(m){P.dataset.mode=m;open=m==='nv';saveNv();if(subs)subs.querySelectorAll('button[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m&&P.classList.contains('on')));
 if(open){view=null;if(!D.groups.length&&!loading)load();else paint()}else paint();fab()}
if(main){const lb=main.querySelector(':scope>span:last-child');if(lb)lb.textContent='Học tập';
 subs=document.createElement('div');subs.className='nv-subs';
 subs.innerHTML=`<button type="button" data-m="tk"><span class="ic" aria-hidden="true">${window.I3?window.I3('pencil'):'✏️'}</span><span>Bài tập &amp; Đồ án</span></button>`;
 main.after(subs);bar.classList.add('nv-fold');main.setAttribute('aria-expanded','false');
 const registrationButton=bar.querySelector('button[data-p="registration"]');
 if(registrationButton)subs.after(registrationButton);
 const KEYS=['gc','self','sp','km'];const place=()=>{const tb=subs.querySelector('button[data-m="tk"]');for(const k of ['pr','exam','dash']){const b=bar.querySelector('button[data-p="'+k+'"]');if(b&&tb&&!subs.contains(b))subs.insertBefore(b,tb)}const pb=bar.querySelector('button[data-p="pf"]');if(pb&&tb)tb.after(pb);KEYS.forEach(k=>{const b=bar.querySelector('button[data-p="'+k+'"]');if(b&&!subs.contains(b))subs.appendChild(b)})};place();new MutationObserver(place).observe(bar,{childList:true});setTimeout(place,500);
 subs.querySelectorAll('button[data-m]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!P.classList.contains('on'))main.click();setMode(b.dataset.m)});
 main.addEventListener('click',()=>setMode('tk'));
 const sync=()=>{const on=P.classList.contains('on'),sOn=KEYS.concat(['pf','pr','exam','dash','timetable']).some(k=>{const e=document.querySelector('#landingView .home-pane[data-pane="'+k+'"]');return e&&e.classList.contains('on')});subs.classList.toggle('show',on||sOn);main.classList.toggle('nv-x',bar.classList.contains('nv-open'));subs.querySelectorAll('button[data-m]').forEach(b=>b.classList.toggle('on',on&&b.dataset.m===(P.dataset.mode||'tk')));fab()};
 new MutationObserver(sync).observe(P,{attributes:true,attributeFilter:['class']});const LV=document.getElementById('landingView');if(LV)new MutationObserver(sync).observe(LV,{attributes:true,subtree:true,attributeFilter:['class']});sync()}
new MutationObserver(()=>{mount();fab()}).observe(P,{childList:true});
/* đổi tài khoản → xóa dữ liệu cũ */
let last=meId();new MutationObserver(()=>{const u=meId();if(u!==last){last=u;D={groups:[],joins:[],members:[],subs:[]};view=null;open=false;err='';P.dataset.mode='tk';paint()}}).observe(document.body,{attributes:true,attributeFilter:['class']});
mount();
/* quay lại từ file đã mở: trả về đúng môn/nhóm đang xem thay vì về trang đầu */
(()=>{let st=null,ret=false;try{st=JSON.parse(sessionStorage.getItem(SKEY)||'null');ret=sessionStorage.getItem('qm_nv_ret')==='1'}catch(e){}
 if(!st||!st.open||!ret)return;let tries=0;const iv=setInterval(async()=>{if(++tries>80){clearInterval(iv);return}
  if(!meId()||typeof sb==='undefined'||!main)return;clearInterval(iv);if(st.u&&st.u!==meId())return;
  try{sessionStorage.removeItem('qm_nv_ret')}catch(e){}
  if(!P.classList.contains('on'))main.click();setMode('nv');await load();if(st.gid&&D.groups.some(g=>g.id===st.gid)){view={gid:st.gid};paint()}},250)})();
})();
