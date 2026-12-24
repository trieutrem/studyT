/* ===== BẢNG TIN ===== */
(()=>{
const ADM=false;
let news=[],newsErr='',nwId=null;
const NW_AUD=[['all','Tất cả','Mọi tài khoản'],['students','Học viên','Tài khoản học viên'],['managers','Người quản lý kỳ thi','Tài khoản được giao quản lý kỳ thi'],['admins','Quản trị viên','Chỉ quản trị viên xem được']];
const nwAud=n=>{const a=String((n&&n.audience)||'all').split(',').map(x=>x.trim()).filter(Boolean);return a.length?a:['all']};
const nwSees=n=>{const a=nwAud(n);if(!ADM)return !!n.published&&(a.includes('all')||a.includes('students'));const em=typeof me!=='undefined'&&me&&me.em;if(!em)return true;return a.includes('all')||a.includes('managers')||a.includes('students')};
const nwChips=n=>'<div class="news-aud"><span>Dành cho:</span>'+nwAud(n).map(k=>{const a=NW_AUD.find(x=>x[0]===k);return a?'<i class="aud-chip">'+a[1]+'</i>':''}).join('')+'</div>';
const nwGetAud=()=>[...document.querySelectorAll('#nwAud input:checked')].map(x=>x.value);
const nwSetAud=a=>document.querySelectorAll('#nwAud input').forEach(x=>x.checked=a.includes(x.value));

const nwFmt=t=>new Date(t).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
const nwLink=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u+'</a>');
async function loadNews(){newsErr='';try{const{data,error}=await sb.from('announcements').select('*').order('pinned',{ascending:false}).order('created_at',{ascending:false});if(error)throw error;news=(data||[]).filter(nwSees)}catch(e){news=[];newsErr=e.message||'lỗi'}}
function renderNews(){const b=$('newsBox'),hd=$('newsHead');if(!b)return;
 if(!ADM&&newsErr){b.style.display=hd.style.display='none';return}
 b.style.display=hd.style.display='';
 let h='';
 if(ADM&&newsErr)h+='<div class="warn">Chưa dùng được Bảng tin ('+esc(newsErr)+'). Hãy chạy file bang_tin.sql trong Supabase (SQL Editor).</div>';
 h+=news.map(n=>`<article class="news-item${n.pinned?' pin':''}"><div class="news-h"><h3>${n.pinned?'<span class="pin-ic" aria-hidden="true"></span>':''}<span class="nt">${esc(n.title)}</span></h3><span class="news-d">${nwFmt(n.created_at)}${ADM&&!n.published?' · <b>đang ẩn</b>':''}</span></div>${ADM?nwChips(n):''}<div class="news-b">${nwLink(n.content||'')}</div>${ADM?`<div class="news-act"><button class="ghost" onclick="nwOpen('${n.id}')">Sửa</button><button class="ghost" onclick="nwSet('${n.id}',{pinned:${!n.pinned}})">${n.pinned?'Bỏ ghim':'Ghim lên đầu'}</button><button class="ghost" onclick="nwSet('${n.id}',{published:${!n.published}})">${n.published?'Ẩn':'Công bố'}</button><button class="ghost danger" onclick="nwDel('${n.id}')">Xóa</button></div>`:''}</article>`).join('');
 if(!news.length&&!newsErr)h+='<div class="empty">'+(ADM?'Chưa có bảng tin nào. Bấm “Đăng bảng tin” để tạo.':'Chưa có thông báo nào.')+'</div>';
 if(ADM)h+='<button class="primary news-add" onclick="nwOpen()">+ Đăng bảng tin</button>';
 b.innerHTML=h}
if(ADM)document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="nwModal"><div class="modal"><h3 id="nwT">Đăng bảng tin</h3><label class="field"><span>Tiêu đề</span><input id="nwTitle" maxlength="200" placeholder="Ví dụ: Lịch thi giữa kỳ"></label><label class="field"><span>Nội dung</span><textarea id="nwBody" rows="7" placeholder="Nhập nội dung thông báo. Đường link http(s) sẽ tự bấm được."></textarea></label><div class="field"><span>Đăng cho ai</span><small class="aud-hint">Chọn một hoặc nhiều nhóm sẽ thấy bản tin này.</small><div class="aud-grid" id="nwAud">'+NW_AUD.map(a=>`<label class="aud-opt"><input type="checkbox" value="${a[0]}"${a[0]==='all'?' checked':''}><span class="aud-t"><b>${a[1]}</b><small>${a[2]}</small></span></label>`).join('')+'</div></div><label class="checkline"><input type="checkbox" id="nwPin"><span>Ghim lên đầu bảng tin</span></label><label class="checkline"><input type="checkbox" id="nwPub" checked><span>Công bố ngay</span></label><div class="notice" id="nwMsg"></div><div class="modalbuttons"><button class="ghost" onclick="$(\'nwModal\').classList.remove(\'show\')">Hủy</button><button class="primary" id="nwSave">Lưu</button></div></div></div>');
if(ADM)document.addEventListener('change',e=>{const c=e.target;if(!c||!c.matches||!c.matches('#nwAud input'))return;const all=document.querySelector('#nwAud input[value=all]'),rest=[...document.querySelectorAll('#nwAud input:not([value=all])')];if(c===all&&all.checked)rest.forEach(x=>x.checked=false);else if(c!==all&&c.checked)all.checked=false;if(!all.checked&&!rest.some(x=>x.checked))all.checked=true});
function nwMsg(m){const n=$('nwMsg');n.textContent=m;n.className=m?'notice show error':'notice'}
const nwDone=async()=>{await loadNews();renderNews()};
Object.assign(window,{
 nwOpen(id){nwId=id||null;const n=news.find(x=>x.id===id);$('nwT').textContent=n?'Sửa bảng tin':'Đăng bảng tin';$('nwTitle').value=n?n.title:'';$('nwBody').value=n?n.content||'':'';$('nwPin').checked=n?!!n.pinned:false;$('nwPub').checked=n?!!n.published:true;nwSetAud(n?nwAud(n):['all']);nwMsg('');$('nwModal').classList.add('show')},
 async nwSet(id,p){const{error}=await sb.from('announcements').update({...p,updated_at:new Date().toISOString()}).eq('id',id);if(error)alert(error.message);await nwDone()},
 async nwDel(id){if(!confirm('Xóa bảng tin này?'))return;const{error}=await sb.from('announcements').delete().eq('id',id);if(error)alert(error.message);await nwDone()}});
if(ADM)$('nwSave').onclick=async()=>{const title=$('nwTitle').value.trim(),content=$('nwBody').value.trim();if(!title){nwMsg('Hãy nhập tiêu đề.');return}if(!content){nwMsg('Hãy nhập nội dung.');return}
 const aud=nwGetAud();if(!aud.length){nwMsg('Hãy chọn đối tượng nhận bản tin.');return}const row={title,content,audience:aud.join(','),pinned:$('nwPin').checked,published:$('nwPub').checked};$('nwSave').disabled=true;
 const r=nwId?await sb.from('announcements').update({...row,updated_at:new Date().toISOString()}).eq('id',nwId):await sb.from('announcements').insert(row);
 $('nwSave').disabled=false;if(r.error){nwMsg(/audience/i.test(r.error.message)?'Cần thêm cột audience: chạy file bang_tin_audience.sql trong Supabase (SQL Editor) rồi thử lại.':'Lỗi: '+r.error.message);return}
 $('nwModal').classList.remove('show');await nwDone()};
const _rh=renderHome;renderHome=function(){_rh();renderNews()};
const _le=loadExams;loadExams=async function(){await _le();await loadNews()};
})();
