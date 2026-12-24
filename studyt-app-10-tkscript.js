/* ===== THEO DÕI BÀI TẬP LỚN · THỰC HÀNH · BÁO CÁO · ĐỒ ÁN · THUYẾT TRÌNH ===== */
(()=>{
const L=document.getElementById('landingView'),bar=document.getElementById('homeTabs');
if(!L||!bar)return;
const G=id=>document.getElementById(id),uid=()=>Math.random().toString(36).slice(2,9);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TY=['Bài tập lớn','Bài thực hành','Báo cáo','Đồ án','Thuyết trình','Khác'];
const ST=[['todo','Chưa làm','#64748b'],['doing','Đang làm','#2563eb'],['sub','Đã nộp','#d99a00'],['done','Hoàn thành','#16a34a']];
const F={st:'all',ty:'all',q:''},OP=new Set();let S=null,lf='';
const key=()=>'qm_tk_v1_'+((typeof me!=='undefined'&&me&&me.id)||'guest');
function load(){const k=key();if(S&&lf===k)return;lf=k;try{S=JSON.parse(localStorage.getItem(k)||'null')}catch(e){S=null}if(!S||!Array.isArray(S.items))S={items:[]}}
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(S))}catch(e){}};
const by=id=>S.items.find(x=>x.id===id);
/* gợi ý tên môn lấy từ Máy tính điểm */
const courses=()=>{try{const g=JSON.parse(localStorage.getItem('qm_gc_v1_'+key().slice(9))||'null');return((g&&g.courses)||[]).map(c=>c.name).filter(Boolean)}catch(e){return[]}};
const fd=d=>d.toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const dueD=t=>{if(!t.due)return null;const d=new Date(t.due);return isNaN(d)?null:d};
function dl(t){const d=dueD(t);if(!d)return{x:'Chưa đặt hạn nộp',c:'var(--muted)',k:2,n:0};
 const ms=d-Date.now(),days=Math.ceil(ms/864e5),fin=t.status==='sub'||t.status==='done';
 if(fin)return{x:'Hạn nộp '+fd(d),c:'var(--muted)',k:3,n:+d};
 if(ms<0)return{x:'Quá hạn '+Math.ceil(-ms/864e5)+' ngày · '+fd(d),c:'#dc2626',k:0,n:+d};
 return{x:(days<=0?'Hôm nay':'Còn '+days+' ngày')+' · '+fd(d),c:days<=3?'#ea580c':'#2563eb',k:1,n:+d}}
function safe(u){u=String(u).trim();if(!u)return'';if(!/^https?:\/\//i.test(u))u='https://'+u;try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.href:''}catch(e){return''}}
const links=t=>String(t.links||'').split('\n').map(safe).filter(Boolean);
const lnH=t=>links(t).map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(new URL(u).hostname)}</a>`).join('');
const scT=t=>t.score!==''&&t.score!=null?`${esc(t.score)}<small>/${esc(t.max||'10')}</small>`:'';

function card(t){
 const id=t.id,o=OP.has(id),d=dl(t),si=Math.max(0,ST.findIndex(s=>s[0]===t.status)),cur=ST[si],fin=t.status==='sub'||t.status==='done';
 const stp=ST.map((s,i)=>`<button type="button" class="${i===si?'on':i<si?'past':''}" style="--c:${s[2]}" onclick="tkA.st('${id}','${s[0]}')">${s[1]}</button>`).join('');
 const fb=fin?`<label>Điểm đạt được<input inputmode="decimal" value="${esc(t.score)}" placeholder="VD: 17" oninput="tkA.f('${id}','score',this)"></label><label>Thang điểm<input inputmode="decimal" value="${esc(t.max)}" placeholder="10" oninput="tkA.f('${id}','max',this)"></label><label class="w">Nhận xét sau khi hoàn thành<textarea rows="3" placeholder="Nhận xét của giảng viên, điều cần rút kinh nghiệm..." oninput="tkA.f('${id}','fb',this)">${esc(t.fb)}</textarea></label>`:`<div class="w tk-hint">Điểm và nhận xét sẽ mở khi bạn chuyển sang “Đã nộp” hoặc “Hoàn thành”.</div>`;
 const form=o?`<div class="tk-form"><label class="w">Tên đầu việc<input value="${esc(t.title)}" oninput="tkA.f('${id}','title',this)"></label>
<label>Loại<select onchange="tkA.f('${id}','type',this,1)">${TY.map(x=>`<option ${x===t.type?'selected':''}>${x}</option>`).join('')}</select></label>
<label>Môn học<input list="tkCo" value="${esc(t.course)}" oninput="tkA.f('${id}','course',this)"></label>
<label class="w">Hạn nộp<input type="datetime-local" value="${esc(t.due)}" onchange="tkA.f('${id}','due',this,1)"></label>
<label class="w">Liên kết tài liệu (mỗi dòng một link)<textarea rows="2" placeholder="Google Drive, GitHub, Canva..." oninput="tkA.f('${id}','links',this)">${esc(t.links)}</textarea></label>
<label class="w">Ghi chú / yêu cầu<textarea rows="2" oninput="tkA.f('${id}','note',this)">${esc(t.note)}</textarea></label>${fb}
<div class="w"><button type="button" class="ghost danger" onclick="tkA.del('${id}')">Xóa đầu việc</button></div></div>`:'';
 return`<div class="tk-c" style="--c:${d.k===0?'#dc2626':cur[2]}"><div class="tk-top"><div style="min-width:0"><div class="tk-t" id="tktt-${id}">${esc(t.title)||'(chưa đặt tên)'}</div><div class="tk-m"><span class="tk-b">${esc(t.type)}</span><span id="tkco-${id}">${esc(t.course)||'Chưa chọn môn'}</span><span style="color:${d.c};font-weight:700">${d.x}</span></div></div><div class="tk-sc" id="tksc-${id}">${scT(t)}</div></div>
<div class="tk-st">${stp}</div><div class="tk-ln" id="tkln-${id}">${lnH(t)}</div>${t.fb&&!o?`<div class="tk-fb"><b>Nhận xét:</b> ${esc(t.fb)}</div>`:''}
<div><button type="button" class="ghost" onclick="tkA.tg('${id}')">${o?'Thu gọn':'Chi tiết / chỉnh sửa'}</button></div>${form}</div>`}

function list(){
 const all=S.items,act=all.filter(t=>t.status!=='sub'&&t.status!=='done'),now=Date.now();
 const soon=act.filter(t=>{const d=dueD(t);return d&&d-now>=0&&d-now<=3*864e5}).length,od=act.filter(t=>dl(t).k===0).length;
 G('tkK').innerHTML=[['Đang làm',all.filter(t=>t.status==='doing').length,'#2563eb'],['Sắp đến hạn (≤ 3 ngày)',soon,'#ea580c'],['Quá hạn',od,'#dc2626'],['Hoàn thành',all.filter(t=>t.status==='done').length,'#16a34a']].map(([l,v,c])=>`<div style="--c:${c}"><b>${v}</b><span>${l}</span></div>`).join('');
 const q=F.q.trim().toLowerCase();
 const arr=all.filter(t=>(F.st==='all'||t.status===F.st)&&(F.ty==='all'||t.type===F.ty)&&(!q||((t.title||'')+' '+(t.course||'')).toLowerCase().includes(q))).sort((a,b)=>{const x=dl(a),y=dl(b);return x.k-y.k||x.n-y.n});
 G('tkL').innerHTML=arr.length?arr.map(card).join(''):`<div class="gc-empty">${all.length?'Không có đầu việc phù hợp bộ lọc.':'Chưa có đầu việc nào. Bấm “+ Thêm đầu việc” để theo dõi bài tập lớn, thực hành, báo cáo, đồ án hay thuyết trình.'}</div>`}

function render(){load();const P=G('tkPane');if(!P)return;
 P.innerHTML=`<div class="tk"><div class="tk-h"><div><h2>Bài tập &amp; Đồ án</h2><p>Theo dõi bài tập lớn, bài thực hành, báo cáo, đồ án và thuyết trình: trạng thái, hạn nộp, liên kết tài liệu và nhận xét sau khi hoàn thành.</p></div><div class="tk-header-actions"><button type="button" class="tk-open-tasks ghost" onclick="window.nvA?.show()"><span>🎯 Nhiệm vụ</span></button><button type="button" onclick="tkA.add()">+ Thêm đầu việc</button></div></div>
<div class="tk-k" id="tkK"></div>
<div class="tk-f">${[['all','Tất cả']].concat(ST.map(s=>[s[0],s[1]])).map(([v,l])=>`<button type="button" class="ghost ${F.st===v?'on':''}" onclick="tkA.fs('${v}')">${l}</button>`).join('')}<select onchange="tkA.ft(this.value)"><option value="all">Mọi loại</option>${TY.map(x=>`<option ${F.ty===x?'selected':''}>${x}</option>`).join('')}</select><input type="search" placeholder="Tìm đầu việc..." value="${esc(F.q)}" oninput="tkA.fq(this.value)"></div>
<div id="tkL" class="tk-list"></div><datalist id="tkCo">${courses().map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div>`;list()}

window.tkA={
 add(){load();const t={id:uid(),title:'',type:'Bài tập lớn',course:'',status:'todo',due:'',links:'',note:'',score:'',max:'',fb:''};S.items.unshift(t);OP.add(t.id);save();render()},
 f(id,k,el,re){const t=by(id);if(!t)return;t[k]=el.value;save();if(re){list();return}
  if(k==='title'){const e=G('tktt-'+id);if(e)e.textContent=el.value||'(chưa đặt tên)'}
  if(k==='course'){const e=G('tkco-'+id);if(e)e.textContent=el.value||'Chưa chọn môn'}
  if(k==='links'){const e=G('tkln-'+id);if(e)e.innerHTML=lnH(t)}
  if(k==='score'||k==='max'){const e=G('tksc-'+id);if(e)e.innerHTML=scT(t)}},
 st(id,s){const t=by(id);if(t){t.status=s;save();list()}},
 tg(id){if(OP.has(id))OP.delete(id);else OP.add(id);list()},
 del(id){const t=by(id);if(!t||!confirm('Xóa “'+(t.title||'đầu việc này')+'”?'))return;S.items=S.items.filter(x=>x.id!==id);OP.delete(id);save();list()},
 fs(v){F.st=v;render()},ft(v){F.ty=v;list()},fq(v){F.q=v;list()}};

const pane=document.createElement('div');pane.className='home-pane';pane.dataset.pane='tk';pane.id='tkPane';L.appendChild(pane);
const btn=document.createElement('button');btn.type='button';btn.dataset.p='tk';
btn.innerHTML=`<span class="ic">${window.I3?window.I3('note'):'📝'}</span><span>Bài tập &amp; Đồ án</span>`;bar.appendChild(btn);
btn.addEventListener('click',()=>setTimeout(render,0));
/* đổi tài khoản → nạp lại dữ liệu của tài khoản mới */
new MutationObserver(()=>{S=null;lf='';if(pane.classList.contains('on'))render();else pane.innerHTML=''}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
