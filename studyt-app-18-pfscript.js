/* ===== HỒ SƠ NĂNG LỰC HỌC TẬP: dự án, thực hành, tài liệu tự viết, chứng nhận, sản phẩm theo học kỳ; xuất PDF ===== */
(()=>{
const L=document.getElementById('landingView'),bar=document.getElementById('homeTabs');
if(!L||!bar)return;
const G=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9);
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const who=()=>(typeof me!=='undefined'&&me&&me.id)||'guest';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const KINDS={proj:['Dự án','#3b6cf6'],lab:['Bài thực hành','#0ea5a4'],doc:['Tài liệu tự viết','#8b5cf6'],cert:['Chứng nhận','#16a34a'],prod:['Sản phẩm khác','#ec4899']};
const TKMAP={'Bài tập lớn':'proj','Đồ án':'proj','Bài thực hành':'lab','Báo cáo':'doc','Thuyết trình':'prod','Khác':'prod'};
let P=null,loadedFor='',F={sem:'all',kind:'all',q:''},ed=null;
const key=()=>'qm_pf_v1_'+who();
function load(){const k=key();if(P&&loadedFor===k)return;loadedFor=k;P=rd(k);if(!P||typeof P!=='object')P={};
 P.profile=P.profile||{name:'',school:'',major:'',headline:'',about:''};P.items=Array.isArray(P.items)?P.items:[];P.hide=Array.isArray(P.hide)?P.hide:[]}
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(P))}catch(e){}};
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
/* học kỳ suy từ ngày: 8–12 → HK1, 1–5 → HK2, 6–7 → HK hè */
function semOf(dt){const d=dt?new Date(dt):new Date();if(isNaN(d))return'Chưa phân học kỳ';const m=d.getMonth()+1,y=d.getFullYear();
 if(m>=8)return`HK1 ${y}-${y+1}`;if(m<=5)return`HK2 ${y-1}-${y}`;return`HK hè ${y-1}-${y}`}
const semKey=s=>{const m=/(\d{4})-(\d{4})/.exec(s);const t=/HK1/.test(s)?1:/HK2/.test(s)?2:3;return m?(+m[1])*10+t:0};
const fdate=s=>{const d=s?new Date(s):null;return d&&!isNaN(d)?d.toLocaleDateString('vi-VN'):''};
function safe(u){u=String(u||'').trim();if(!u)return'';if(!/^https?:\/\//i.test(u))u='https://'+u;try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.href:''}catch(e){return''}}
const links=t=>String(t.links||'').split('\n').map(safe).filter(Boolean);
const skillsOf=t=>String(t.skills||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);

/* gom: mục tự nhập + bài tập/đồ án đã nộp hoặc hoàn thành ở tab "Bài tập & Đồ án" */
function tkItems(){const d=rd('qm_tk_v1_'+who());return d&&Array.isArray(d.items)?d.items:[]}
function all(){load();
 const auto=tkItems().filter(t=>(t.status==='sub'||t.status==='done')&&!P.hide.includes('tk:'+t.id)).map(t=>({id:'tk:'+t.id,auto:true,kind:TKMAP[t.type]||'prod',title:t.title||'(chưa đặt tên)',course:t.course||'',date:t.due?String(t.due).slice(0,10):'',sem:'',desc:t.note||'',skills:'',links:t.links||'',score:t.score!==''&&t.score!=null?t.score+'/'+(t.max||'10'):'',fb:t.fb||'',star:false,typ:t.type}));
 return P.items.concat(auto).map(x=>Object.assign({},x,{sem:(x.sem||'').trim()||semOf(x.date)}))}
const filtered=()=>{const q=F.q.trim().toLowerCase();return all().filter(x=>(F.sem==='all'||x.sem===F.sem)&&(F.kind==='all'||x.kind===F.kind)&&(!q||((x.title||'')+' '+(x.course||'')+' '+(x.skills||'')).toLowerCase().includes(q)))}
const bySem=a=>{const m={};a.forEach(x=>(m[x.sem]=m[x.sem]||[]).push(x));return Object.keys(m).sort((a,b)=>semKey(b)-semKey(a)).map(k=>[k,m[k].sort((a,b)=>(b.star?1:0)-(a.star?1:0)||(a.date<b.date?1:-1))])}
const topSkills=a=>{const c={};a.forEach(x=>skillsOf(x).forEach(s=>c[s]=(c[s]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}

/* số chạy lên */
const CN={};
const cn=(k,v)=>`<span class="cn" data-k="${k}" data-to="${v}">${v}</span>`;
function runCnt(root){const red=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 root.querySelectorAll('.cn').forEach(el=>{const k=el.dataset.k,to=+el.dataset.to,from=CN[k]==null?0:CN[k];CN[k]=to;if(red||from===to)return;
  const t0=performance.now(),step=t=>{const p=Math.min(1,(t-t0)/700),e=1-Math.pow(1-p,3);el.textContent=Math.round(from+(to-from)*e);if(p<1&&el.isConnected)requestAnimationFrame(step)};
  el.textContent=from;requestAnimationFrame(step)})}

function card(x){const k=KINDS[x.kind]||KINDS.prod,ln=links(x),sk=skillsOf(x);
 return`<div class="pf-c" style="--c:${k[1]}"><div class="top"><div class="t">${x.star?'<span class="pf-star">★</span> ':''}${E(x.title)}</div><span class="pf-kind">${k[0]}</span></div>
 <div class="m">${[x.course&&E(x.course),fdate(x.date),x.score&&`<span class="sc">${E(x.score)}</span>`].filter(Boolean).join(' · ')}${x.auto?' · <span class="pf-auto">tự lấy từ Bài tập &amp; Đồ án</span>':''}</div>
 ${x.desc?`<div class="d">${E(x.desc)}</div>`:''}${x.fb?`<div class="m"><b>Nhận xét:</b> ${E(x.fb)}</div>`:''}
 ${sk.length?`<div class="pf-sk">${sk.map(s=>`<span class="pf-tag">${E(s)}</span>`).join('')}</div>`:''}
 ${ln.length?`<div class="ln">${ln.map(u=>`<a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(new URL(u).hostname)}</a>`).join('')}</div>`:''}
 <div class="ac">${x.auto?`<button type="button" class="ghost" onclick="pfA.hide('${x.id}')">Ẩn khỏi hồ sơ</button>`:`<button type="button" class="ghost" onclick="pfA.star('${x.id}')">${x.star?'Bỏ nổi bật':'Đánh dấu nổi bật'}</button><button type="button" class="ghost" onclick="pfA.edit('${x.id}')">Sửa</button><button type="button" class="ghost danger" onclick="pfA.del('${x.id}')">Xóa</button>`}</div></div>`}

function render(){load();const Pn=G('pfPane');if(!Pn)return;
 Pn.innerHTML=`<div class="pf"><div class="pf-h"><div><h2>Hồ sơ năng lực</h2><p>Tổng hợp dự án, bài thực hành, tài liệu tự viết, chứng nhận và sản phẩm học tập theo học kỳ. Thể hiện bạn đã làm được gì, không chỉ đạt bao nhiêu điểm.</p></div><div class="pf-acts"><button type="button" class="pf-cta" onclick="pfA.pdf()">Xuất PDF</button><button type="button" class="primary" onclick="pfA.add()">+ Thêm mục</button><button type="button" class="secondary" onclick="pfA.prof()">Thông tin cá nhân</button></div></div><div id="pfId"></div><div class="gc-kpis" id="pfK"></div><div id="pfSk"></div><div class="pf-flt" id="pfF"></div><div id="pfL" style="display:grid;gap:28px"></div></div>`;
 paint()}
function paint(){const A=all(),pr=P.profile,nm=pr.name||(typeof me!=='undefined'&&me&&me.name)||'Chưa nhập tên';
 let pfAvUrl='';try{const u=(typeof me!=='undefined'&&me&&me.id)||'guest';pfAvUrl=localStorage.getItem('qm_avatar_v1_'+u)||''}catch(x){}if(!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(pfAvUrl))pfAvUrl='';
 G('pfId').innerHTML=`<div class="pf-id"><div class="pf-av${pfAvUrl?' has-img':''}">${pfAvUrl?`<img src="${pfAvUrl}" alt="Ảnh đại diện">`:E(nm.trim().charAt(0).toUpperCase()||'?')}</div><div class="tx"><h3>${E(nm)}</h3><div class="hl">${E(pr.headline||'Thêm một dòng giới thiệu bản thân')}</div><div class="m" style="color:var(--muted);font-size:13px">${E([pr.major,pr.school].filter(Boolean).join(' · '))}</div>${pr.about?`<div class="ab">${E(pr.about)}</div>`:''}</div></div>`;
 const sems=new Set(A.map(x=>x.sem)),cert=A.filter(x=>x.kind==='cert').length,sk=topSkills(A);
 G('pfK').innerHTML=`<div class="gc-kpi t1"><div class="l">Sản phẩm trong hồ sơ</div><div class="v">${cn('pa',A.length)}</div><div class="d">Dự án, thực hành, tài liệu, sản phẩm</div></div><div class="gc-kpi t2"><div class="l">Chứng nhận</div><div class="v">${cn('pc',cert)}</div><div class="d">Chứng chỉ và giấy chứng nhận</div></div><div class="gc-kpi t3"><div class="l">Học kỳ</div><div class="v">${cn('ps',sems.size)}</div><div class="d">Có sản phẩm được ghi nhận</div></div><div class="gc-kpi t4"><div class="l">Kỹ năng</div><div class="v">${cn('pk',sk.length)}</div><div class="d">Kỹ năng đã thể hiện qua sản phẩm</div></div>`;
 runCnt(G('pfK'));
 G('pfSk').innerHTML=sk.length?`<div class="pf-sk">${sk.slice(0,24).map(s=>`<span class="pf-tag">${E(s)}</span>`).join('')}</div>`:'';
 const semList=[...sems].sort((a,b)=>semKey(b)-semKey(a));
 G('pfF').innerHTML=['all'].concat(semList).map(s=>`<button type="button" class="pf-ch ${F.sem===s?'on':''}" onclick="pfA.fs(this.dataset.s)" data-s="${E(s)}">${s==='all'?'Mọi học kỳ':E(s)}</button>`).join('')
  +`<select onchange="pfA.fk(this.value)" style="padding:8px;border:1px solid var(--line);border-radius:99px;background:var(--panel);color:var(--ink)"><option value="all">Mọi loại</option>${Object.entries(KINDS).map(([k,v])=>`<option value="${k}" ${F.kind===k?'selected':''}>${v[0]}</option>`).join('')}</select><input type="search" placeholder="Tìm trong hồ sơ..." value="${E(F.q)}" oninput="pfA.fq(this.value)">`;
 list()}
function list(){const f=filtered();
 G('pfL').innerHTML=f.length?bySem(f).map(([s,a])=>`<section class="pf-sem"><h3>${E(s)}<small>${a.length} mục</small></h3><div class="pf-grid">${a.map(card).join('')}</div></section>`).join(''):`<div class="gc-empty">${all().length?'Không có mục phù hợp bộ lọc.':'Hồ sơ còn trống. Bấm “+ Thêm mục” để ghi lại dự án, chứng nhận hay sản phẩm của bạn. Bài tập và đồ án đã nộp ở tab “Bài tập & Đồ án” sẽ tự xuất hiện ở đây.'}</div>`}

/* ---------- hộp thoại ---------- */
document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="pfModal"><div class="modal pf-modal" id="pfMb"></div></div>');
const close=()=>{G('pfModal').classList.remove('show');ed=null};
const sems4=()=>{const s=new Set(all().map(x=>x.sem));s.add(semOf());return[...s]};
function openItem(id){load();const o=id&&P.items.find(x=>x.id===id);
 ed=o?Object.assign({},o):{id:uid(),kind:'proj',title:'',course:'',date:ymd(new Date()),sem:'',desc:'',skills:'',links:'',score:'',star:false};ed._new=!o;
 const gc=rd('qm_gc_v1_'+who()),cs=((gc&&gc.courses)||[]).map(c=>c.name).filter(Boolean);
 G('pfMb').innerHTML=`<h3>${o?'Sửa mục hồ sơ':'Thêm vào hồ sơ'}</h3><div class="pf-form">
 <label class="w">Tên sản phẩm / chứng nhận<input id="pfT" value="${E(ed.title)}" oninput="pfA.f('title',this)" placeholder="VD: Website quản lý thư viện"></label>
 <label>Loại<select onchange="pfA.f('kind',this)">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}" ${ed.kind===k?'selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label>Môn học<input list="pfCo" value="${E(ed.course)}" oninput="pfA.f('course',this)"><datalist id="pfCo">${cs.map(n=>`<option value="${E(n)}">`).join('')}</datalist></label>
 <label>Ngày hoàn thành / cấp<input type="date" value="${E(ed.date)}" oninput="pfA.f('date',this)"></label>
 <label>Học kỳ (để trống để tự suy ra từ ngày)<input list="pfSm" value="${E(ed.sem)}" oninput="pfA.f('sem',this)" placeholder="VD: HK1 2026-2027"><datalist id="pfSm">${sems4().map(n=>`<option value="${E(n)}">`).join('')}</datalist></label>
 <label class="w">Mô tả: bạn đã làm gì, vai trò, kết quả<textarea rows="4" oninput="pfA.f('desc',this)" placeholder="VD: Thiết kế CSDL 12 bảng, viết 20 truy vấn, làm báo cáo và demo trước lớp.">${E(ed.desc)}</textarea></label>
 <label class="w">Kỹ năng thể hiện (cách nhau bằng dấu phẩy)<input value="${E(ed.skills)}" oninput="pfA.f('skills',this)" placeholder="SQL, Thiết kế CSDL, Làm việc nhóm"></label>
 <label class="w">Liên kết (mỗi dòng một link: GitHub, Drive, ảnh chứng nhận...)<textarea rows="2" oninput="pfA.f('links',this)">${E(ed.links)}</textarea></label>
 <label>Điểm / thành tích (nếu có)<input value="${E(ed.score)}" oninput="pfA.f('score',this)" placeholder="VD: 9.0/10, Giải nhì"></label></div>
 <div class="notice" id="pfErr"></div><div class="modalbuttons"><button type="button" class="ghost" onclick="pfA.close()">Hủy</button><button type="button" class="primary" onclick="pfA.ok()">Lưu</button></div>`;
 G('pfModal').classList.add('show')}
function openProf(){load();const p=P.profile;
 G('pfMb').innerHTML=`<h3>Thông tin cá nhân trong hồ sơ</h3><div class="pf-form">
 <label class="w">Họ và tên<input value="${E(p.name||(typeof me!=='undefined'&&me&&me.name)||'')}" oninput="pfA.p('name',this)"></label>
 <label>Khoa<input value="${E(p.major)}" oninput="pfA.p('major',this)" placeholder="VD: Công nghệ thông tin"></label>
 <label>Trường<input value="${E(p.school)}" oninput="pfA.p('school',this)" placeholder="VD: HUFI"></label>
 <label class="w">Dòng giới thiệu ngắn<input value="${E(p.headline)}" oninput="pfA.p('headline',this)" placeholder="VD: Sinh viên CNTT, quan tâm cơ sở dữ liệu và phát triển web"></label>
 <label class="w">Giới thiệu bản thân<textarea rows="4" oninput="pfA.p('about',this)">${E(p.about)}</textarea></label></div>
 <div class="modalbuttons"><button type="button" class="primary" onclick="pfA.close();pfA.rp()">Xong</button></div>`;
 G('pfModal').classList.add('show')}

/* ---------- xuất PDF: dựng trang in riêng rồi mở hộp thoại in (chọn "Lưu dưới dạng PDF") ---------- */
function pdf(){const f=filtered(),A=all();if(!f.length){alert('Hồ sơ chưa có mục nào để xuất.');return}
 const pr=P.profile,nm=pr.name||(typeof me!=='undefined'&&me&&me.name)||'',sk=topSkills(f),sel=F.sem==='all'?'Toàn bộ quá trình học':F.sem;
 const certs=f.filter(x=>x.kind==='cert');
 const item=x=>{const k=KINDS[x.kind]||KINDS.prod,ln=links(x),s=skillsOf(x);
  return`<div class="it" style="--c:${k[1]}"><div class="r1"><b>${x.star?'★ ':''}${E(x.title)}</b><span class="kd">${k[0]}</span></div><div class="mt">${[x.course&&E(x.course),fdate(x.date),x.score&&E(x.score)].filter(Boolean).join(' · ')}</div>${x.desc?`<p>${E(x.desc)}</p>`:''}${x.fb?`<p class="fb">Nhận xét: ${E(x.fb)}</p>`:''}${s.length?`<div class="tg">${s.map(t=>`<i>${E(t)}</i>`).join('')}</div>`:''}${ln.length?`<div class="lk">${ln.map(u=>E(u)).join('<br>')}</div>`:''}</div>`};
 const css=`*{box-sizing:border-box}body{font-family:"Segoe UI",Roboto,Arial,sans-serif;color:#1f2937;margin:0;padding:28px 34px;font-size:13px;line-height:1.5}
 .hd{border-bottom:3px solid #3b6cf6;padding-bottom:14px;margin-bottom:16px}h1{margin:0;font-size:28px}.hl{color:#3b6cf6;font-weight:700;margin-top:3px;font-size:15px}.sb{color:#6b7280;margin-top:2px}.ab{margin-top:8px;white-space:pre-wrap}
 .st{display:flex;gap:26px;margin:14px 0}.st div{text-align:center}.st b{display:block;font-size:26px;color:#3b6cf6}.st span{font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em}
 h2{font-size:15px;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid #d1d5db;color:#111827;break-after:avoid}.tg{margin-top:5px}.tg i{display:inline-block;font-style:normal;font-size:11px;font-weight:600;background:#eef2ff;color:#4338ca;border-radius:10px;padding:1px 9px;margin:0 5px 3px 0}
 .it{border-left:4px solid var(--c);padding:6px 0 6px 12px;margin:0 0 10px;break-inside:avoid}.r1{display:flex;justify-content:space-between;gap:10px}.kd{font-size:11px;font-weight:700;color:var(--c);white-space:nowrap}.mt{color:#6b7280;font-size:12px}.it p{margin:4px 0 0;white-space:pre-wrap}.it .fb{color:#4b5563;font-style:italic}.lk{font-size:11px;color:#2563eb;margin-top:4px;word-break:break-all}
 .ft{margin-top:22px;color:#9ca3af;font-size:11px;text-align:center}@page{size:A4;margin:12mm}`;
 const html=`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Ho so nang luc${nm?' - '+E(nm):''}</title><style>${css}</style></head><body>
 <div class="hd"><h1>${E(nm||'Hồ sơ năng lực học tập')}</h1>${pr.headline?`<div class="hl">${E(pr.headline)}</div>`:''}<div class="sb">${E([pr.major,pr.school,sel].filter(Boolean).join(' · '))}</div>${pr.about?`<div class="ab">${E(pr.about)}</div>`:''}</div>
 <div class="st"><div><b>${f.length}</b><span>Sản phẩm</span></div><div><b>${certs.length}</b><span>Chứng nhận</span></div><div><b>${new Set(f.map(x=>x.sem)).size}</b><span>Học kỳ</span></div><div><b>${sk.length}</b><span>Kỹ năng</span></div></div>
 ${sk.length?`<h2>Kỹ năng nổi bật</h2><div class="tg">${sk.slice(0,30).map(t=>`<i>${E(t)}</i>`).join('')}</div>`:''}
 ${bySem(f).map(([s,a])=>`<h2>${E(s)}</h2>${a.map(item).join('')}`).join('')}
 <div class="ft">Xuất từ StudyT · ${new Date().toLocaleDateString('vi-VN')}</div></body></html>`;
 const old=G('pfPrint');if(old)old.remove();
 const fr=document.createElement('iframe');fr.id='pfPrint';fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';document.body.appendChild(fr);
 fr.srcdoc=html;fr.onload=()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){alert('Trình duyệt không mở được hộp thoại in.')}}}

window.pfA={
 add(){openItem()},edit(id){openItem(id)},prof(){openProf()},close,pdf,
 f(k,el){ed[k]=el.value},p(k,el){P.profile[k]=el.value},rp(){save();paint()},
 ok(){const m=G('pfErr');if(!ed.title.trim()){m.textContent='Hãy nhập tên.';m.className='notice show error';return}
  const o=Object.assign({},ed);delete o._new;const i=P.items.findIndex(x=>x.id===o.id);if(i>=0)P.items[i]=o;else P.items.unshift(o);save();close();paint()},
 del(id){const x=P.items.find(y=>y.id===id);if(!x||!confirm('Xóa “'+(x.title||'mục này')+'”?'))return;P.items=P.items.filter(y=>y.id!==id);save();paint()},
 star(id){const x=P.items.find(y=>y.id===id);if(x){x.star=!x.star;save();list()}},
 hide(id){if(!confirm('Ẩn mục này khỏi hồ sơ? (Dữ liệu ở tab Bài tập & Đồ án vẫn giữ nguyên)'))return;P.hide.push(id);save();paint()},
 fs(v){F.sem=v;paint()},fk(v){F.kind=v;list()},fq(v){F.q=v;list()}};

const pane=document.createElement('div');pane.className='home-pane';pane.dataset.pane='pf';pane.id='pfPane';L.appendChild(pane);
const btn=document.createElement('button');btn.type='button';btn.dataset.p='pf';
btn.innerHTML=`<span class="ic">${window.I3?window.I3('cards'):'📁'}</span><span>Hồ sơ năng lực</span>`;bar.appendChild(btn);
btn.addEventListener('click',()=>setTimeout(render,0));
new MutationObserver(()=>{P=null;loadedFor='';F={sem:'all',kind:'all',q:''};if(pane.classList.contains('on'))render();else pane.innerHTML=''}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
