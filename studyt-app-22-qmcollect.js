(function(){
/* ---- Menu "Học tập": bấm chỉ mở danh sách, chọn mục nào mới chuyển trang ---- */
window.addEventListener('click',function(e){
 const bar=document.getElementById('homeTabs');if(!bar)return;
 const main=bar.querySelector('button[data-p="tk"]');
 if(!main || e.target.closest?.('button')!==main || !e.isTrusted)return;
 e.stopImmediatePropagation();
 e.preventDefault();
 const expanded=!bar.classList.contains('nv-open');
 bar.classList.toggle('nv-open',expanded);
 bar.classList.toggle('nv-fold',!expanded);
 main.classList.toggle('nv-x',expanded);
 main.setAttribute('aria-expanded',String(expanded));
},true);

/* ---- Tài liệu đọc: thu bài ---- */
const BUCKET='doc-subs',$q=id=>document.getElementById(id);
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9._-]+/g,'_').slice(-90);
const isAdm=()=>typeof me!=='undefined'&&me&&me.role==='admin';
const need=m=>/collect|doc_subs|relation|bucket|not found|schema cache|policy|row-level/i.test(m||'')?'Chưa cấu hình thu bài. Hãy chạy file studyt_supabase.sql trong Supabase (SQL Editor) rồi thử lại.':(m||'lỗi');
const fd=t=>new Date(t).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
function modal(html){const o=document.createElement('div');o.className='modalback show';o.innerHTML='<div class="modal" style="max-height:90vh;overflow:auto">'+html+'</div>';o.addEventListener('mousedown',e=>{if(e.target===o)o.remove()});document.body.appendChild(o);return o}
let cur=null,fab=null,bar=null;
function sync(){const dv=$q('docView'),on=!!dv&&dv.style.display==='block';if(fab)fab.style.display=on&&cur&&cur.collect&&!isAdm()?'flex':'none';if(bar)bar.style.display=on&&cur&&isAdm()?'flex':'none'}
function mkFab(){if(fab)return;fab=document.createElement('button');fab.type='button';fab.className='qc-fab';fab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/></svg><span>Nộp bài</span>';fab.onclick=submitUI;document.body.appendChild(fab)}
function mkBar(){const art=$q('docArt');if(!art)return;if(!bar||!bar.isConnected){bar=document.createElement('div');bar.className='qc-bar';art.parentNode.insertBefore(bar,art);bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='qcTg')toggle();if(b.id==='qcLs')listUI()})}}
async function count(){try{const r=await sb.from('doc_subs').select('id',{count:'exact',head:true}).eq('doc_id',cur.id);return r.error?null:r.count}catch(e){return null}}
async function paintBar(){mkBar();if(!bar)return;const n=await count();bar.innerHTML=`<button type="button" id="qcTg" class="${cur.collect?'primary':'ghost'}">${cur.collect?'Thu bài: Bật':'Thu bài: Tắt'}</button>${cur.collect?`<button type="button" id="qcLs" class="ghost">Bài nộp${n!=null?' ('+n+')':''}</button>`:''}`;sync()}
async function toggle(){const v=!cur.collect;const{error}=await sb.from('study_docs').update({collect:v}).eq('id',cur.id);if(error){alert(need(error.message));return}cur.collect=v;await paintBar();try{homeNote(v?'Đã bật thu bài cho tài liệu này.':'Đã tắt thu bài.')}catch(e){}}
async function submitUI(){
 if(!cur)return;const id=cur.id;
 const o=modal(`<h3>Nộp bài</h3><div id="qcOld" class="small"></div><label class="field"><span>Chọn file bài làm (tối đa 50 MB mỗi file)</span><input type="file" id="qcF" multiple></label><div class="notice" id="qcM"></div><div class="modalbuttons"><button class="ghost" type="button" id="qcX">Đóng</button><button class="primary" type="button" id="qcGo">Gửi bài</button></div>`);
 const M=(t,err)=>{const n=o.querySelector('#qcM');n.textContent=t||'';n.className=t?'notice show'+(err?' error':''):'notice'};
 o.querySelector('#qcX').onclick=()=>o.remove();
 const old=async()=>{try{const{data}=await sb.from('doc_subs').select('file_name,created_at').eq('doc_id',id).eq('user_id',me.id).order('created_at',{ascending:false});o.querySelector('#qcOld').innerHTML=data&&data.length?'<b>Đã nộp:</b>'+data.map(x=>`<div class="qc-row"><span>${E(x.file_name)}</span><span>${E(fd(x.created_at))}</span></div>`).join(''):'<span>Chưa nộp bài nào.</span>'}catch(e){}};old();
 o.querySelector('#qcGo').onclick=async()=>{
  const fs=[...o.querySelector('#qcF').files];if(!fs.length){M('Hãy chọn ít nhất một file.',1);return}
  const go=o.querySelector('#qcGo');go.disabled=true;
  for(const f of fs){
   if(f.size>52428800){M(f.name+' vượt quá 50 MB.',1);go.disabled=false;return}
   M('Đang gửi '+f.name+'…');
   const p=`${id}/${me.id}/${Date.now()}_${safe(f.name)}`;
   let r=await sb.storage.from(BUCKET).upload(p,f,{contentType:f.type||undefined});if(r.error){M(need(r.error.message),1);go.disabled=false;return}
   r=await sb.from('doc_subs').insert({doc_id:id,user_id:me.id,file_name:f.name,file_path:p,size:f.size});if(r.error){M(need(r.error.message),1);go.disabled=false;return}}
  M('Đã gửi bài ✔');go.disabled=false;o.querySelector('#qcF').value='';old()};
}
async function listUI(){
 const id=cur.id;const o=modal('<h3>Bài nộp</h3><div id="qcL" class="small">Đang tải…</div><div class="modalbuttons"><button class="ghost" type="button" id="qcX">Đóng</button></div>');o.querySelector('#qcX').onclick=()=>o.remove();
 const{data,error}=await sb.from('doc_subs').select('*').eq('doc_id',id).order('created_at',{ascending:false});
 const L=o.querySelector('#qcL');if(error){L.textContent=need(error.message);return}
 if(!data.length){L.textContent='Chưa có ai nộp bài.';return}
 const ids=[...new Set(data.map(x=>x.user_id))],nm={};
 try{const{data:ps}=await sb.from('profiles').select('id,full_name').in('id',ids);(ps||[]).forEach(p=>nm[p.id]=p.full_name)}catch(e){}
 const by={};data.forEach(x=>(by[x.user_id]=by[x.user_id]||[]).push(x));
 L.innerHTML=Object.keys(by).map(u=>`<div class="qc-who">${E(nm[u]||'Ẩn danh')}</div>`+by[u].map(x=>`<div class="qc-row"><span>${E(x.file_name)} · ${E(fd(x.created_at))}</span><button type="button" class="ghost" data-p="${E(x.file_path)}" data-n="${E(x.file_name)}">Tải</button></div>`).join('')).join('');
 L.onclick=async e=>{const b=e.target.closest('button[data-p]');if(!b)return;const{data:u}=await sb.storage.from(BUCKET).createSignedUrl(b.dataset.p,3600,{download:b.dataset.n});if(u&&u.signedUrl)window.open(u.signedUrl,'_blank')};
}
async function load(id){
 cur={id,collect:false};
 try{const{data,error}=await sb.from('study_docs').select('collect').eq('id',id).maybeSingle();cur.collect=!error&&!!(data&&data.collect)}catch(e){}
 if(isAdm())await paintBar();else mkFab();
 mkFab();sync();
}
const _do=window.docOpen;
if(typeof _do==='function')window.docOpen=async function(id){cur={id,collect:false};sync();await _do.apply(this,arguments);await load(id)};
const dv=$q('docView');if(dv)new MutationObserver(sync).observe(dv,{attributes:true,attributeFilter:['style']});
/* hộp thoại thêm tài liệu: ô tích "Thu bài" */
const m=$q('dnM');if(m){const r=m.closest('.rd-row');if(r&&!$q('dnCol'))r.insertAdjacentHTML('afterend','<label class="checkline"><input type="checkbox" id="dnCol"><span>Thu bài (học viên nộp bài cho tài liệu này)</span></label>')}
})();
