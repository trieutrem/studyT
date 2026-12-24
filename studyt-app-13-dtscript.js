/* ===== DỮ LIỆU & SAO LƯU (Cài đặt → 💾 Dữ liệu) ===== */
(()=>{
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(typeof me!=='undefined'&&me&&me.id)||null;
const box=()=>document.getElementById('dtBox');
const LS=localStorage;
const BK=()=>'qm_backup_at_v1_'+(uid()||'guest');
const EXC=/^(qm_exam_viol|sb-)/;
const PRACT=['quizmaster_autosave_v2','quizmaster_essay_autosave_v1','quizmaster_exam_v1'];
const SETK=()=>['qm_settings_v1_device','qm_theme_preference','qm_settings_v1_'+uid(),'qm_notif_v1_'+uid(),'qm_notif_log_v1_'+uid(),'qm_notif_sent_v1_'+uid()];
const allKeys=()=>{const sfx='_'+uid(),out=[];try{for(let i=0;i<LS.length;i++){const k=LS.key(i);if(!k||EXC.test(k))continue;
 if(PRACT.includes(k)||k==='qm_settings_v1_device'||k==='qm_theme_preference'||k.startsWith('qm_prh_')||(uid()&&k.startsWith('qm_')&&k.endsWith(sfx)))out.push(k)}}catch(e){}return out};
const cat=k=>PRACT.includes(k)||k.startsWith('qm_prh_')?'prac':/^qm_(gc|tk|sp|pf|km|study)_/.test(k)?'study':k.startsWith('qm_avatar_')?'avatar':'set';
const CATN={prac:'Luyện tập, bài thi, câu sai',study:'GPA, bài tập & đồ án, kế hoạch ôn, hồ sơ, bản đồ',set:'Cài đặt và thông báo',avatar:'Ảnh đại diện',essay:'Tài liệu tự luận đã nạp'};
const sz=s=>{try{return new Blob([s]).size}catch(e){return String(s).length}};
const fb=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':n>=1024?(n/1024).toFixed(1)+' KB':n+' B';
const fdt=t=>new Date(t).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<=0?'hôm nay':d+' ngày trước'};
const essayAll=async()=>{try{return typeof essayDB!=='undefined'?await essayDB.all():[]}catch(e){return[]}};
const flush=()=>{try{if(typeof saveState==='function'){saveState();saveEssayState();saveExam()}}catch(e){}};

async function exportData(){flush();const data={};allKeys().forEach(k=>{try{const v=LS.getItem(k);if(v!=null)data[k]=v}catch(e){}});
 const docs=await essayAll();const d=new Date();
 const payload={app:'studyt',version:4,kind:'personal',exportedAt:d.toISOString(),uid:uid(),name:(typeof me!=='undefined'&&me&&me.name)||'',data,essayDocs:docs};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));
 a.download=`studyt-du-lieu-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
 try{LS.setItem(BK(),String(Date.now()));LS.setItem('qm_last_backup',String(Date.now()))}catch(e){}
 note('Đã tải file sao lưu ('+Object.keys(data).length+' mục dữ liệu'+(docs.length?', '+docs.length+' tài liệu tự luận':'')+'). Hãy cất ở nơi an toàn.');paint()}

function note(m,err){const n=document.getElementById('dtNote');if(!n)return;n.textContent=m;n.className='st-note show '+(err?'err':'ok');clearTimeout(note.h);note.h=setTimeout(()=>{n.className='st-note'},err?7000:5000)}

/* ---- nhập / khôi phục ---- */
function modal(html){const o=document.createElement('div');o.className='nv-ov';o.innerHTML='<div class="nv-md">'+html+'</div>';o.addEventListener('mousedown',e=>{if(e.target===o)o.remove()});document.body.appendChild(o);return o}
async function importFile(f){let j;try{j=JSON.parse(await f.text())}catch(e){note('Không thể đọc bản sao lưu này.',1);return}
 if(!j||!['quizmaster','studyt'].includes(j.app)||!j.data||typeof j.data!=='object'){note('Đây không phải file sao lưu của StudyT.',1);return}
 const cur=uid(),src=j.uid||null,map={};let skipped=0;
 for(const k of Object.keys(j.data)){if(typeof j.data[k]!=='string'||EXC.test(k))continue;let nk=k;
  if(src&&k.endsWith('_'+src)&&/^qm_/.test(k))nk=k.slice(0,k.length-src.length)+cur;
  const ok=PRACT.includes(nk)||nk==='qm_settings_v1_device'||nk==='qm_theme_preference'||nk.startsWith('qm_prh_')||(cur&&/^qm_/.test(nk)&&nk.endsWith('_'+cur));
  if(ok)map[nk]=j.data[k];else skipped++}
 const docs=Array.isArray(j.essayDocs)?j.essayDocs.filter(d=>d&&d.id):[];
 const n=Object.keys(map).length;if(!n&&!docs.length){note('File không có dữ liệu nào có thể khôi phục cho tài khoản này.',1);return}
 const by={};Object.keys(map).forEach(k=>{const c=cat(k);by[c]=(by[c]||0)+1});
 const o=modal(`<h3>Khôi phục từ bản sao lưu</h3>
 <div style="font-size:13px;color:var(--muted);line-height:1.6">Tạo lúc: <b style="color:var(--ink)">${j.exportedAt?fdt(j.exportedAt):'không rõ'}</b>${j.name?' · Tài khoản: <b style="color:var(--ink)">'+esc(j.name)+'</b>':''}<br>Gồm: ${Object.keys(by).map(c=>CATN[c]+' ('+by[c]+')').join('; ')||'—'}${docs.length?'; '+CATN.essay+' ('+docs.length+')':''}${skipped?'<br>Bỏ qua '+skipped+' mục không thuộc tài khoản này.':''}</div>
 <div class="notice warn" style="margin:0">Các mục trên sẽ <b>ghi đè</b> dữ liệu hiện có của bạn trên trình duyệt này. Dữ liệu không có trong file được giữ nguyên. Không thể hoàn tác.</div>
 <label style="display:flex;gap:8px;align-items:flex-start;font-weight:400"><input type="checkbox" id="dtSafe" checked style="margin-top:3px"><span>Tải về bản sao lưu dữ liệu hiện tại trước khi khôi phục (khuyên dùng)</span></label>
 <label style="display:flex;gap:8px;align-items:flex-start;font-weight:400"><input type="checkbox" id="dtOk" style="margin-top:3px"><span>Tôi hiểu và muốn khôi phục.</span></label>
 <div class="nv-row"><button type="button" id="dtGo" disabled>Khôi phục</button><button type="button" class="ghost" id="dtX">Hủy</button></div>`);
 const ok=o.querySelector('#dtOk'),go=o.querySelector('#dtGo');ok.onchange=()=>{go.disabled=!ok.checked};o.querySelector('#dtX').onclick=()=>o.remove();
 go.onclick=async()=>{if(window.qmReauth&&!await window.qmReauth('Khôi phục từ bản sao lưu'))return;go.disabled=true;go.textContent='Đang khôi phục…';
  if(o.querySelector('#dtSafe').checked){await exportData();await new Promise(r=>setTimeout(r,500))}
  try{for(const k of Object.keys(map)){try{(typeof _si!=='undefined'?_si:Storage.prototype.setItem).call(LS,k,map[k])}catch(e){}
    if(typeof DB!=='undefined'&&PRACT.includes(k))await DB.set(k,map[k])}
   if(typeof essayDB!=='undefined')for(const d of docs)await essayDB.put(d);
   location.reload()}catch(e){go.textContent='Khôi phục';go.disabled=false;note('Khôi phục không thành công: '+(e.message||e),1);o.remove()}}}

/* ---- xóa / đặt lại ---- */
async function clearPractice(){
 if(!confirm('Xóa TOÀN BỘ dữ liệu luyện tập trên trình duyệt này?\n\nGồm: bộ câu hỏi đã nạp, câu sai, lịch sử làm bài ôn, bài thi đang làm dở và tài liệu tự luận.\nGPA, bài tập, kế hoạch ôn và cài đặt được giữ nguyên.\nKhông thể hoàn tác (hãy xuất sao lưu trước nếu cần).'))return;
 if(window.qmReauth&&!await window.qmReauth('Xóa dữ liệu luyện tập'))return;
 try{for(const k of PRACT){LS.removeItem(k);if(typeof DB!=='undefined')await DB.del(k)}
  allKeys().filter(k=>k.startsWith('qm_prh_')).forEach(k=>LS.removeItem(k));
  if(typeof essayDB!=='undefined')await essayDB.clear()}catch(e){}
 location.reload()}
function resetSettings(){
 if(!confirm('Đặt lại cài đặt về mặc định?\n\nGồm: giao diện, màu, cỡ chữ, mục tiêu, tùy chọn luyện tập và thông báo.\nDữ liệu học tập của bạn KHÔNG bị xóa.'))return;
 SETK().forEach(k=>{try{LS.removeItem(k)}catch(e){}});location.reload()}

/* ---- hiển thị ---- */
async function paint(){const b=box();if(!b)return;
 const keys=allKeys(),by={};let tot=0;keys.forEach(k=>{const s=sz(k)+sz(LS.getItem(k)||'');by[cat(k)]=(by[cat(k)]||0)+s;tot+=s});
 const docs=await essayAll();const es=docs.reduce((a,d)=>a+sz(JSON.stringify(d)),0);if(es){by.essay=es;tot+=es}
 let est=null;try{if(navigator.storage&&navigator.storage.estimate)est=await navigator.storage.estimate()}catch(e){}
 const t1=+LS.getItem(BK())||0,t2=+LS.getItem('qm_last_backup')||0,last=Math.max(t1,t2);
 if(!box())return;
 b.innerHTML=`<div class="st-note" id="dtNote"></div>
 <div class="st-card"><h3>Sao lưu và khôi phục</h3><p class="st-sub">Dữ liệu học tập lưu trên trình duyệt này. Hãy sao lưu định kỳ, nhất là trước khi đổi máy hoặc xóa dữ liệu trình duyệt. Điểm thi và nhiệm vụ nhóm lưu trên máy chủ nên không nằm trong file.</p>
 ${R('Lần sao lưu gần nhất',last?`<b>${fdt(last)}</b> (${ago(last)})`:'<b style="color:#d97706">Chưa sao lưu lần nào</b>','<button type="button" class="primary" id="dtExp">Tải bản sao lưu</button>')}
 ${R('Nhập từ bản sao lưu','Chọn bản sao lưu đã tải xuống trước đó. Sẽ có bước xác nhận trước khi khôi phục.','<button type="button" class="secondary" id="dtImpB">Chọn file…</button><input type="file" id="dtImp" accept=".json,application/json" hidden>')}
 </div>
 <div class="st-card"><h3>Dung lượng dữ liệu</h3>
 ${R('Dữ liệu của bạn',`<b>${fb(tot)}</b> trên trình duyệt này`,'')}
 ${Object.keys(CATN).filter(c=>by[c]).map(c=>`<div class="st-row"><div class="st-rt"><small>${CATN[c]}</small></div><div class="st-rc"><b>${fb(by[c])}</b></div></div>`).join('')}
 ${R('Toàn bộ website trên trình duyệt',est&&est.usage!=null?`<b>${fb(est.usage)}</b>${est.quota?' / khoảng '+fb(est.quota)+' ('+(est.usage/est.quota*100).toFixed(2)+'%)':''}`:'Trình duyệt không cho đo.','')}
 </div>
 <div class="st-card st-zone"><h3>Xóa và đặt lại</h3>
 ${R('Xóa dữ liệu luyện tập','Xóa bộ câu hỏi đã nạp, câu sai, lịch sử bài ôn, bài thi dở và tài liệu tự luận. Giữ nguyên GPA, bài tập, kế hoạch ôn và cài đặt.','<button type="button" class="st-danger" id="dtClr">Xóa dữ liệu luyện tập…</button>')}
 ${R('Đặt lại cài đặt','Đưa giao diện, mục tiêu, luyện tập và thông báo về mặc định. Không xóa dữ liệu học tập.','<button type="button" class="st-danger" id="dtRst">Đặt lại cài đặt…</button>')}
 </div>`}
function R(t,d,c){return`<div class="st-row"><div class="st-rt"><b>${t}</b>${d?`<small>${d}</small>`:''}</div><div class="st-rc">${c}</div></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!box()||!box().contains(t))return;
 if(t.id==='dtExp')exportData();else if(t.id==='dtImpB')document.getElementById('dtImp').click();else if(t.id==='dtClr')clearPractice();else if(t.id==='dtRst')resetSettings()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='dtImp'){const f=t.files&&t.files[0];t.value='';if(f)importFile(f)}});
window.qmData={mount:paint};
})();
