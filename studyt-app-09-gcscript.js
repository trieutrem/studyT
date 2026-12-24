/* ===== MÁY TÍNH ĐIỂM MỤC TIÊU: điểm thành phần · dự kiến · tính ngược · GPA tích lũy ===== */
(()=>{
const L=document.getElementById('landingView'),bar=document.getElementById('homeTabs');
if(!L||!bar)return;
/* Thang quy đổi (điểm 10 → chữ → hệ 4). Sửa tại đây nếu trường dùng thang khác. */
const SC=[[8.5,'A',4],[8,'B+',3.5],[7,'B',3],[6.5,'C+',2.5],[5.5,'C',2],[5,'D+',1.5],[4,'D',1],[0,'F',0]];
const r1=v=>Math.round(v*10+1e-9)/10,gradeOf=s=>{const x=r1(s);return SC.find(g=>x>=g[0])};
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:null};
const f1=v=>(Math.round(v*10)/10).toFixed(1),f2=v=>(Math.round(v*100)/100).toFixed(2);
const uid=()=>Math.random().toString(36).slice(2,9);
const COL=['#2563eb','#16a34a','#eab308','#9333ea','#ea580c','#0891b2','#e11d48','#4f46e5','#65a30d','#db2777'];
const scCol=v=>v>=8.5?'#16a34a':v>=7?'#2563eb':v>=5.5?'#d99a00':v>=4?'#ea580c':'#dc2626';
const G=id=>document.getElementById(id);
const CN={};
const fmt=(v,d)=>d?(Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toFixed(d):String(Math.round(v));
const cn=(k,v,d)=>`<span class="cn" data-k="${k}" data-to="${v}" data-d="${d}">${fmt(v,d)}</span>`;
function runCnt(root){if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){root.querySelectorAll('.cn').forEach(e=>CN[e.dataset.k]=+e.dataset.to);return}
 root.querySelectorAll('.cn').forEach(el=>{const k=el.dataset.k,to=+el.dataset.to,d=+el.dataset.d,from=CN[k]==null?0:CN[k];CN[k]=to;if(from===to)return;
  const t0=performance.now(),dur=700,step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e,d);if(p<1&&el.isConnected)requestAnimationFrame(step)};
  el.textContent=fmt(from,d);requestAnimationFrame(step)})}
let S=null,tab='',loadedFor='';
const key=()=>'qm_gc_v1_'+((typeof me!=='undefined'&&me&&me.id)||'guest');
function load(){const k=key();if(S&&loadedFor===k&&!window.__qmGcDirty)return;window.__qmGcDirty=false;loadedFor=k;try{S=JSON.parse(localStorage.getItem(k)||'null')}catch(e){S=null}
 if(!S||!Array.isArray(S.courses))S={courses:[]};S.prev=S.prev||{credits:'',gpa:''};S.plan=S.plan||{gpa:'',credits:''};tab=S.tab||''}
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(S))}catch(e){}};
const cBy=id=>S.courses.find(x=>x.id===id);
const newCourse=name=>({id:uid(),name,credits:'3',semester:(window.qmSemester?qmSemester():''),target:'8.5',assume:'',need:'',manual:'',comps:[['Chuyên cần',10],['Thực hành',20],['Giữa kỳ',20],['Thi cuối kỳ',50]].map(([n,w])=>({id:uid(),name:n,w:String(w),score:''}))});

/* ---------- LÕI TÍNH TOÁN ---------- */
function calc(c){
 const cs=c.comps.map(x=>{const v=num(x.score);return{...x,w:Math.max(0,num(x.w)||0),s:v==null?null:Math.min(10,Math.max(0,v))}});
 const tw=cs.reduce((a,x)=>a+x.w,0),k=tw?100/tw:0;cs.forEach(x=>x.nw=x.w*k);
 const g=cs.filter(x=>x.s!=null),gw=g.reduce((a,x)=>a+x.nw,0),earned=g.reduce((a,x)=>a+x.nw*x.s/100,0),remW=Math.max(0,100-gw);
 const avg=gw>1e-9?earned/gw*100:null,as=num(c.assume),a=as!=null?Math.min(10,Math.max(0,as)):(avg!=null?avg:7);
 const proj=remW<1e-6?earned:earned+remW*a/100,man=num(c.manual);
 const final=man!=null?Math.min(10,Math.max(0,man)):(g.length?proj:null);
 return{cs,tw,gw,earned,remW,avg,a,proj,final,manual:man!=null,graded:g.length,total:cs.length,done:tw>0&&remW<1e-6}}
const needAvg=(T,r)=>r.remW<1e-6?null:(T-r.earned)/r.remW*100;
function lvl(n,r,T){if(n==null)return r.earned>=T-1e-9?{t:'Đã đạt',c:'#16a34a'}:{t:'Không thể',c:'#dc2626'};
 if(n<=0)return{t:'Đã đạt chắc',c:'#16a34a'};if(n<=5.5)return{t:'Dễ',c:'#16a34a'};if(n<=7.5)return{t:'Vừa sức',c:'#2563eb'};if(n<=9)return{t:'Thử thách',c:'#d99a00'};if(n<=10)return{t:'Rất khó',c:'#ea580c'};return{t:'Không thể',c:'#dc2626'}}
const classify=g=>g>=3.6?'Xuất sắc':g>=3.2?'Giỏi':g>=2.5?'Khá':g>=2?'Trung bình':'Yếu';

/* ---------- KHUNG TRANG ---------- */
let gcQ='';
function gcFit(){const T=G('gcTabs');if(!T)return;const all=[...T.querySelectorAll('.gc-tab:not(.gc-more)')],more=T.querySelector('.gc-more');
 all.forEach(b=>b.classList.remove('ov'));if(more)more.style.display='none';
 const vis=all.filter(b=>!b.classList.contains('hide'));if(!vis.length||!more)return;
 const GAP=6,avail=T.clientWidth,tot=vis.reduce((x,b)=>x+b.offsetWidth,0)+GAP*(vis.length-1);
 if(tot<=avail+0.5)return;
 more.style.display='';const budget=avail-more.offsetWidth-GAP;
 const act=vis.find(b=>b.classList.contains('on'));let used=act?act.offsetWidth+GAP:0,stop=false,hidden=0;
 vis.forEach(b=>{if(b===act)return;const w=b.offsetWidth+GAP;if(!stop&&used+w<=budget){used+=w}else{stop=true;b.classList.add('ov');hidden++}});
 more.title='Còn '+hidden+' môn nữa, bấm để chọn từ danh sách';}
window.addEventListener('resize',()=>{try{gcFit();gcMenuClose()}catch(e){}});
/* Nút "Danh sách": chọn nhanh bất kỳ môn nào khi thanh tab hết chỗ */
function gcMenuClose(){const m=document.getElementById('gcMenu');if(m)m.remove();document.removeEventListener('click',gcMenuOut,true);document.removeEventListener('keydown',gcMenuKey,true)}
function gcMenuOut(e){const m=document.getElementById('gcMenu');if(m&&!m.contains(e.target)&&!e.target.closest('.gc-more'))gcMenuClose()}
function gcMenuKey(e){if(e.key==='Escape')gcMenuClose()}
function gcMenu(ev){
 if(ev)ev.stopPropagation();
 if(document.getElementById('gcMenu')){gcMenuClose();return}
 const nav=document.querySelector('#gcPane .gc-nav'),btn=ev&&ev.currentTarget;if(!nav||!btn)return;
 const items=S.courses.map(c=>{const r=calc(c),g=r.final!=null?gradeOf(r.final):null;return`<button type="button" class="${tab===c.id?'on':''}" onclick="gcMenuClose();gcA.tab('${c.id}')"><span>${esc(c.name)}</span>${g?`<small>${g[1]}</small>`:''}</button>`}).join('');
 const m=document.createElement('div');m.id='gcMenu';m.className='gc-menu';m.setAttribute('role','listbox');
 m.innerHTML=items||'<div class="e">Chưa có môn nào</div>';
 nav.appendChild(m);
 const nb=nav.getBoundingClientRect(),bb=btn.getBoundingClientRect();
 let left=bb.left-nb.left;left=Math.max(6,Math.min(left,nb.width-m.offsetWidth-6));m.style.left=left+'px';
 const on=m.querySelector('.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest'})}catch(e){}
 document.addEventListener('click',gcMenuOut,true);document.addEventListener('keydown',gcMenuKey,true);
}
window.gcMenu=gcMenu;

function gcFilter(){const q=gcQ.trim().toLowerCase();let n=0;document.querySelectorAll('#gcTabs .gc-tab').forEach(b=>{const m=!q||(b.dataset.n||'').indexOf(q)>=0;b.classList.toggle('hide',!m);if(m)n++});const e=G('gcNm');if(e&&e.style)e.style.display=(q&&!n&&S.courses.length)?'':'none';gcFit()}
function render(){load();const P=G('gcPane');if(!P)return;
 if(tab!=='gpa'&&!cBy(tab))tab=S.courses[0]?S.courses[0].id:'gpa';
 const tabs=S.courses.map(c=>{const r=calc(c),g=r.final!=null?gradeOf(r.final):null;return`<button type="button" class="gc-tab ${tab===c.id?'on':''}" data-tid="${c.id}" data-n="${esc(c.name).toLowerCase()}" onclick="gcA.tab('${c.id}')"><span class="nm">${esc(c.name)}</span>${g?`<small>${g[1]}</small>`:''}</button>`}).join('');
 const fix=`<button type="button" class="gc-tab ${tab==='gpa'?'on':''}" onclick="gcA.tab('gpa')">GPA tích lũy</button><button type="button" class="gc-tab add" onclick="gcA.add()">+ Thêm môn</button>`;
 P.innerHTML=`<div class="gc"><div class="gc-h"><h2>Máy tính điểm</h2><p>Nhập điểm thành phần, xem điểm tổng kết dự kiến và biết cần đạt bao nhiêu để được điểm mục tiêu</p></div><div class="gc-bar"><input class="gc-srch" id="gcSrch" type="search" placeholder="Tìm môn..." value="${esc(gcQ)}" oninput="gcA.q(this.value)"><div class="gc-nav"><div class="gc-tabs" id="gcTabs">${tabs}<button type="button" class="gc-tab gc-more" style="display:none" onclick="gcMenu(event)">☰ Danh sách</button><span class="gc-nomatch" id="gcNm" style="display:none">Không có môn phù hợp</span></div><div class="gc-fix">${fix}</div></div></div><div id="gcBody"></div></div>`;
 gcFilter();const _on=P.querySelector&&P.querySelector('.gc-tabs .gc-tab.on');if(_on&&_on.scrollIntoView)try{_on.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}
 if(tab==='gpa'){G('gcBody').innerHTML=viewG();paintG()}
 else{const c=cBy(tab);if(!c){G('gcBody').innerHTML='<div class="gc-empty"><b>Chưa có môn nào</b><p>Bấm “+ Thêm môn” để nhập điểm thành phần và tỷ trọng của môn đầu tiên.</p></div>';return}
  G('gcBody').innerHTML=viewC(c);paint(c)}}

/* ---------- TRANG TỪNG MÔN ---------- */
function viewC(c){
 const rows=c.comps.map((x,i)=>`<div class="gc-row"><span class="gc-dot" style="background:${COL[i%COL.length]}"></span><input value="${esc(x.name)}" placeholder="Tên thành phần" oninput="gcA.c('${c.id}','${x.id}','name',this)"><input inputmode="decimal" value="${esc(x.w)}" oninput="gcA.c('${c.id}','${x.id}','w',this)"><input inputmode="decimal" placeholder="chưa có" value="${esc(x.score)}" oninput="gcA.c('${c.id}','${x.id}','score',this)"><button type="button" class="ghost" title="Xóa thành phần" onclick="gcA.rm('${c.id}','${x.id}')">✕</button></div>`).join('');
 const T=num(c.target);
 const chips=SC.filter(g=>g[2]>0).map(g=>`<button type="button" class="ghost" onclick="gcA.chip('${c.id}',${g[0]})">${g[1]} · ${g[0]}</button>`).join('');
 return`<div class="gc-card"><h3>Thông tin môn và thành phần điểm</h3><p class="sub">Tỷ trọng tính theo %. Để trống ô điểm với phần chưa thi/chưa có điểm.</p>
 <div class="gc-meta"><label><span>Tên môn</span><input value="${esc(c.name)}" oninput="gcA.meta('${c.id}','name',this)"></label><label><span>Tín chỉ</span><input inputmode="decimal" value="${esc(c.credits)}" oninput="gcA.meta('${c.id}','credits',this)"></label><label><span>Học kỳ</span><input value="${esc(c.semester)}" placeholder="VD: HK1 2025-2026" oninput="gcA.meta('${c.id}','semester',this)"></label><label><span>Điểm TK nhập tay</span><input inputmode="decimal" value="${esc(c.manual)}" placeholder="chưa có" oninput="gcA.man('${c.id}',this)"></label><label class="gc-inc"><input type="checkbox" ${c.inc===false?'':'checked'} onchange="gcA.inc('${c.id}',this.checked)">Tính vào GPA</label><button type="button" class="ghost danger" onclick="gcA.del('${c.id}')">Xóa môn</button></div>
 <div class="gc-row hd"><span></span><span>Thành phần</span><span>Tỷ trọng %</span><span>Điểm (0–10)</span><span style="width:40px"></span></div>${rows}
 <div style="margin-top:12px"><button type="button" class="secondary" onclick="gcA.addc('${c.id}')">+ Thêm thành phần</button></div><div id="gcW"></div></div>
 <div class="gc-kpis" id="gcK"></div>
 <div class="gc-grid"><div class="gc-col"><div class="gc-card"><h3>Tôi cần bao nhiêu điểm?</h3><p class="sub">Tính ngược điểm cần đạt ở phần còn lại để được điểm tổng kết mục tiêu.</p>
 <div class="gc-ctl"><label><span>Điểm tổng kết mục tiêu</span><input id="gcT" inputmode="decimal" value="${esc(c.target)}" oninput="gcA.tg('${c.id}',this)"></label><label><span>Giả định phần chưa có điểm đạt</span><input id="gcAs" inputmode="decimal" value="${esc(c.assume)}" placeholder="tự động" oninput="gcA.as('${c.id}',this)"></label></div>
 <div class="gc-chips">${chips}</div><div id="gcN"></div><div style="margin-top:20px;color:var(--muted);font-weight:600">So sánh nhanh các mục tiêu</div><div class="gc-qc" id="gcQ"></div></div></div>
 <div class="gc-col"><div class="gc-card"><h3>Phân bố tỷ trọng</h3><div id="gcD"></div></div><div class="gc-card"><h3>Điểm theo thành phần</h3><div id="gcB"></div></div></div></div>`}

function paint(c){
 const r=calc(c),t0=num(c.target),T=t0==null?8.5:t0;
 const g=r.avg!=null?gradeOf(r.avg):null,showP=r.graded>0||num(c.assume)!=null,pg=showP?gradeOf(r.proj):null;
 const open=r.cs.filter(x=>x.s==null&&x.nw>0);
 /* cảnh báo tỷ trọng */
 G('gcW').innerHTML=(r.manual?`<div class="gc-warn">Đang dùng điểm TK nhập tay <b>${f1(r.final)}</b> (${gradeOf(r.final)[1]}) để tính GPA tích lũy. Xóa ô này để quay lại điểm tự động.</div>`:'')+(Math.abs(r.tw-100)>0.01?`<div class="gc-warn">Tổng tỷ trọng đang là <b>${f1(r.tw)}%</b> (không phải 100%). Hệ thống tự quy đổi theo tỷ lệ để tính.</div>`:'');
 /* 4 thẻ tổng quan */
 G('gcK').innerHTML=`<div class="gc-kpi t1"><div class="l">Điểm hiện tại</div><div class="v" style="--c:${r.avg!=null?scCol(r.avg):'var(--muted)'}">${r.avg!=null?cn(tab+'a',r.avg,1):'—'}<small>/10</small></div><div class="d">${g?`Xếp loại <b>${g[1]}</b> · hệ 4: <b>${g[2].toFixed(1)}</b>`:'Chưa có thành phần nào có điểm'}</div><div class="d">Đã tích được ${f2(r.earned)}/10 điểm</div></div>
 <div class="gc-kpi t2"><div class="l">Tổng kết dự kiến</div><div class="v" style="--c:${showP?scCol(r.proj):'var(--muted)'}">${showP?cn(tab+'p',r.proj,1):'—'}<small>/10</small></div><div class="d">${pg?`Xếp loại <b>${pg[1]}</b> · hệ 4: <b>${pg[2].toFixed(1)}</b>`:'Nhập điểm để dự báo'}</div><div class="d">${r.remW<1e-6?'Đã có đủ điểm':`Nếu phần còn lại đạt ${f1(r.a)}`}</div></div>
 <div class="gc-kpi t3"><div class="l">Hoàn thành</div><div class="v">${cn(tab+'g',Math.round(r.gw),0)}<small>%</small></div><div class="d">${r.graded} / ${r.total} thành phần đã có điểm</div><div class="gc-prog"><i style="width:${Math.min(100,r.gw)}%"></i></div></div>
 <div class="gc-kpi t4"><div class="l">Phần còn lại</div><div class="v">${cn(tab+'o',open.length,0)}</div><div class="d">${f1(r.remW)}% tổng điểm</div>${open.slice(0,2).map(x=>`<div class="d">• ${esc(x.name||'(chưa đặt tên)')} (${f1(x.nw)}%)</div>`).join('')}${open.length>2?`<div class="d">+ ${open.length-2} phần nữa</div>`:''}</div>`;
 runCnt(G('gcK'));
 /* khung tính ngược */
 const n=needAvg(T,r),lv=lvl(n,r,T),maxP=r.earned+r.remW/10;let big,msg;
 if(r.remW<1e-6){big=r.earned>=T-1e-9?'Đạt':'Chưa đạt';msg=`Đã có đủ điểm: tổng kết ${f2(r.earned)}/10 so với mục tiêu ${f1(T)}.`}
 else if(n<=0){big='Đã đạt';msg=`Dù các phần còn lại 0 điểm, tổng kết vẫn tối thiểu ${f2(r.earned)}/10.`}
 else if(n>10){big='Không thể';msg=`Dù đạt 10/10 ở mọi phần còn lại, tổng kết tối đa chỉ ${f2(maxP)}/10.`}
 else{big=f1(n)+'/10';msg=n>9?'Cần nỗ lực rất lớn.':n>7.5?'Cần nỗ lực đáng kể.':'Trong tầm tay nếu duy trì đều.'}
 let sel=open.find(x=>x.id===c.need)||open.find(x=>/cuối|final/i.test(x.name))||open.slice().sort((a,b)=>b.nw-a.nw)[0],selH='';
 if(sel&&r.remW>1e-6){const ns=(T-r.earned-(r.remW-sel.nw)*r.a/100)/(sel.nw/100),ls=lvl(ns,{remW:1,earned:r.earned},T);
  selH=`<div class="gc-sel"><div>Điểm cần đạt ở <select onchange="gcA.sel('${c.id}',this.value)">${open.map(x=>`<option value="${x.id}" ${x.id===sel.id?'selected':''}>${esc(x.name||'(chưa đặt tên)')} (${f1(x.nw)}%)</option>`).join('')}</select></div><div class="num" style="color:${ls.c}">${ns<=0?'Đã đạt':ns>10?'Không thể':f1(ns)+'/10'}</div><div style="font-size:13px;color:var(--muted)">${ns>10?'Không đủ ngay cả khi được 10 điểm':ns<=0?'Kể cả 0 điểm vẫn đạt mục tiêu':'Giả định các phần chưa có điểm còn lại đạt '+f1(r.a)}</div></div>`}
 G('gcN').innerHTML=`<div class="gc-need"><div class="top"><span>Điểm trung bình cần ở phần còn lại (${f1(r.remW)}% tổng điểm):</span><span class="gc-chip" style="color:${lv.c};border-color:${lv.c}">${lv.t}</span></div><div class="big" style="color:${lv.c}">${big}</div><p>${msg}</p></div>${selH}`;
 /* lưới so sánh nhanh */
 const TH=[[10,''],[9.5,''],[9,''],[8.5,'A'],[8,'B+'],[7,'B'],[6.5,'C+'],[5.5,'C'],[5,'D+'],[4,'D']];
 G('gcQ').innerHTML=TH.map(([t,ch])=>{const nn=needAvg(t,r),l=lvl(nn,r,t),tx=nn==null?(r.earned>=t-1e-9?'Đạt':'Chưa đạt'):nn<=0?'Đã đạt':nn>10?'Không thể':f1(nn);
  return`<button type="button" class="gc-q ${Math.abs(t-T)<1e-9?'on':''}" onclick="gcA.chip('${c.id}',${t})"><div class="a">${t}${ch?' · '+ch:''}</div><div class="b" style="color:${l.c}">${tx}</div></button>`}).join('');
 /* biểu đồ tròn + thanh */
 const R=70,C2=2*Math.PI*R;let off=0;
 const segs=r.cs.filter(x=>x.nw>0).map(x=>{const len=x.nw/100*C2,s=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="${COL[r.cs.indexOf(x)%COL.length]}" stroke-width="30" stroke-dasharray="${Math.max(0,len-2)} ${C2}" stroke-dashoffset="${-off}"/>`;off+=len;return s}).join('');
 G('gcD').innerHTML=r.tw>0?`<div class="gc-dw"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(130,140,160,.2)" stroke-width="30"/>${segs}</svg><div class="c"><div><b>${f1(r.tw)}%</b><br><span>tổng tỷ trọng</span></div></div></div><div class="gc-leg">${r.cs.map((x,i)=>`<div><i style="background:${COL[i%COL.length]}"></i><span title="${esc(x.name)}">${esc(x.name||'(chưa đặt tên)')}</span><b>${f1(x.w)}%</b></div>`).join('')}</div>`:'<div class="gc-empty">Nhập tỷ trọng để xem biểu đồ.</div>';
 G('gcB').innerHTML=r.cs.length?r.cs.map((x,i)=>`<div class="gc-br"><span title="${esc(x.name)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.name||'(chưa đặt tên)')}</span><div class="tr"><i style="width:${x.s==null?0:x.s*10}%;background:${x.s==null?'transparent':scCol(x.s)}"></i></div><b>${x.s==null?'—':f1(x.s)}</b></div>`).join(''):'<div class="gc-empty">Chưa có thành phần.</div>'}

/* ---------- TRANG GPA TÍCH LŨY ---------- */
function viewG(){
 const rows=S.courses.map(c=>`<tr><td><b class="gcn gc-go" data-gn="${c.id}" title="Bấm để mở trang môn và chỉnh sửa" onclick="gcA.tab('${c.id}')">${esc(c.name)}</b><div class="st" id="gcs-${c.id}"></div></td><td>${esc(c.semester)||'—'}</td><td>${esc(c.credits)||'—'}</td><td id="gcm-${c.id}">—</td><td id="gcl-${c.id}"></td><td id="gc4-${c.id}"></td><td>${c.inc===false?'—':'✓'}</td></tr>`).join('');
 return`<div class="gc-sum" id="gcG1"></div>
 <div class="gc-card"><h3>Các môn học</h3><p class="sub">Điểm tổng kết lấy tự động từ trang từng môn (dự kiến nếu chưa đủ điểm). Bảng này chỉ để xem. Muốn sửa học kỳ, tín chỉ, điểm TK nhập tay hoặc bỏ môn khỏi GPA, bấm vào tên môn để mở trang môn đó.</p>
 ${S.courses.length?`<div class="gc-tw"><table class="gc-tbl"><tr><th>Môn</th><th>Học kỳ</th><th>Tín chỉ</th><th>Điểm TK nhập tay</th><th>Chữ</th><th>Hệ 4</th><th>Tính GPA</th></tr>${rows}</table></div>`:'<div class="gc-empty">Chưa có môn nào. Bấm “+ Thêm môn” ở trên.</div>'}</div>
 <div class="gc-grid"><div class="gc-col"><div class="gc-card"><h3>GPA theo học kỳ</h3><div id="gcSem"></div></div></div>
 <div class="gc-col"><div class="gc-card"><h3>Đã tích lũy trước đó</h3><p class="sub">Nếu đã có kết quả các kỳ trước, nhập tổng tín chỉ và GPA hệ 4 để tính gộp.</p><div class="gc-ctl"><label><span>Tín chỉ đã tích lũy</span><input inputmode="decimal" value="${esc(S.prev.credits)}" oninput="gcA.pv('credits',this)"></label><label><span>GPA hệ 4</span><input inputmode="decimal" value="${esc(S.prev.gpa)}" oninput="gcA.pv('gpa',this)"></label></div></div>
 <div class="gc-card"><h3>GPA mục tiêu</h3><p class="sub">Cần đạt GPA trung bình bao nhiêu ở các tín chỉ sắp học?</p><div class="gc-ctl"><label><span>GPA mong muốn</span><input inputmode="decimal" value="${esc(S.plan.gpa)}" oninput="gcA.pl('gpa',this)"></label><label><span>Tín chỉ sắp học</span><input inputmode="decimal" value="${esc(S.plan.credits)}" oninput="gcA.pl('credits',this)"></label></div><div id="gcPl"></div></div></div></div>`}

function paintG(){
 const pc=Math.max(0,num(S.prev.credits)||0),pg=Math.min(4,Math.max(0,num(S.prev.gpa)||0));
 const rows=S.courses.map(c=>{const r=calc(c),cr=Math.max(0,num(c.credits)||0),f=r.final,g=f!=null?gradeOf(f):null;return{c,r,cr,f,g,inc:c.inc!==false&&g!=null&&cr>0}});
 rows.forEach(x=>{const id=x.c.id,m=G('gcm-'+id);if(m)m.textContent=x.r.manual?f1(x.r.final):(x.r.final!=null?f1(x.r.final)+' (tự động)':'—');
  const st=x.r.manual?'Điểm nhập tay':x.r.graded===0?'Chưa có điểm':x.r.done?'Đã đủ điểm':'Dự kiến';
  const set=(k,v)=>{const e=G(k+id);if(e)e.innerHTML=v};set('gcs-',st);set('gcl-',x.g?`<b>${x.g[1]}</b> <span class="st">(${f1(x.f)})</span>`:'—');set('gc4-',x.g?x.g[2].toFixed(1):'—')});
 const inc=rows.filter(x=>x.inc),cr=inc.reduce((a,x)=>a+x.cr,0),pts=inc.reduce((a,x)=>a+x.cr*x.g[2],0),pass=inc.filter(x=>x.g[2]>0).reduce((a,x)=>a+x.cr,0);
 const cc=pc+cr,cp=pc*pg+pts,gpa=cc>0?cp/cc:null,g10=cr>0?inc.reduce((a,x)=>a+x.cr*x.f,0)/cr:null;
 G('gcG1').innerHTML=`<div class="gc-kpi t1"><div class="l">GPA tích lũy (hệ 4)</div><div class="v" style="--c:${gpa!=null?scCol(gpa*2.5):'var(--muted)'}">${gpa!=null?cn('Gg',gpa,2):'—'}</div><div class="d">${gpa!=null?'Xếp loại <b>'+classify(gpa)+'</b>':'Chưa có dữ liệu'}</div></div>
 <div class="gc-kpi t2"><div class="l">Điểm TB hệ 10</div><div class="v">${g10!=null?cn('Gt',g10,2):'—'}</div><div class="d">Tính trên các môn đang liệt kê</div></div>
 <div class="gc-kpi t3"><div class="l">Tín chỉ tính GPA</div><div class="v">${cn('Gc',cc,cc%1?1:0)}</div><div class="d">${pc?`Gồm ${f1(pc).replace(/\.0$/,'')} tín chỉ đã tích lũy trước`:'Chưa nhập kỳ trước'}</div></div>
 <div class="gc-kpi t4"><div class="l">Tín chỉ tích lũy (đạt)</div><div class="v">${cn('Gp',pc+pass,(pc+pass)%1?1:0)}</div><div class="d">Không tính môn điểm F</div></div>`;
 runCnt(G('gcG1'));
 /* bảng học kỳ */
 const order=[],by={};inc.forEach(x=>{const s=(x.c.semester||'').trim()||'Chưa đặt';if(!by[s]){by[s]={cr:0,pts:0};order.push(s)}by[s].cr+=x.cr;by[s].pts+=x.cr*x.g[2]});
 let a=pc,b=pc*pg;
 G('gcSem').innerHTML=order.length?`<div class="gc-tw"><table class="gc-tbl" style="min-width:420px"><tr><th>Học kỳ</th><th>Tín chỉ</th><th>GPA học kỳ</th><th>GPA tích lũy</th></tr>${order.map(s=>{const o=by[s];a+=o.cr;b+=o.pts;return`<tr><td>${esc(s)}</td><td>${f1(o.cr).replace(/\.0$/,'')}</td><td><b>${f2(o.pts/o.cr)}</b></td><td><b>${f2(b/a)}</b></td></tr>`}).join('')}</table></div>`:'<div class="gc-empty">Chưa có môn nào có điểm để thống kê.</div>';
 /* GPA mục tiêu */
 const T=num(S.plan.gpa),up=num(S.plan.credits);let h='';
 if(T!=null&&up!=null&&up>0){const need=(T*(cc+up)-cp)/up;
  if(need<=0)h=`<div class="gc-warn" style="background:rgba(22,163,74,.12);border-color:rgba(22,163,74,.4)">Bạn đã đạt mục tiêu ${f2(T)} ngay cả khi các môn sắp tới điểm F.</div>`;
  else if(need>4+1e-9)h=`<div class="gc-warn" style="background:rgba(220,38,38,.1);border-color:rgba(220,38,38,.4)">Không thể: cần GPA ${f2(need)} (> 4.0) ở ${f1(up).replace(/\.0$/,'')} tín chỉ sắp tới. Tối đa đạt được ${f2((cp+4*up)/(cc+up))}.</div>`;
  else{const mg=SC.slice().reverse().find(g=>g[2]>=need-1e-9);h=`<div class="gc-need"><div style="color:var(--muted)">Cần GPA trung bình tối thiểu ở các tín chỉ sắp học</div><div class="big" style="font-size:42px;color:${scCol(need*2.5)}">${f2(need)}</div><p>Tương đương khoảng <b>${mg?mg[1]:'A'}</b> (${mg?mg[2].toFixed(1):'4.0'}) trở lên ở mọi môn.</p></div>`}}
 else h='<div style="color:var(--muted);font-size:13px">Nhập GPA mong muốn và số tín chỉ sắp học để xem kết quả.</div>';
 G('gcPl').innerHTML=h}

/* ---------- SỰ KIỆN ---------- */
window.gcA={
 q(v){gcQ=v;gcFilter()},
 tab(id){tab=id;S.tab=id;save();render()},
 add(){const n=prompt('Tên môn học:','');if(n===null)return;const c=newCourse(n.trim()||'Môn học mới');S.courses.push(c);tab=c.id;S.tab=c.id;save();render()},
 del(id){const c=cBy(id);if(!c||!confirm(`Xóa môn “${c.name}”?`))return;S.courses=S.courses.filter(x=>x.id!==id);tab=S.courses[0]?S.courses[0].id:'gpa';save();render()},
 meta(id,k,el){const c=cBy(id);if(!c)return;c[k]=el.value;save();if(k==='name'){const t=document.querySelector(`[data-tid="${id}"] .nm`);if(t)t.textContent=el.value}},
 c(id,cid,k,el){const c=cBy(id),x=c&&c.comps.find(y=>y.id===cid);if(!x)return;x[k]=el.value;
  if(k==='score'||k==='w'){const v=num(el.value);el.classList.toggle('bad',el.value.trim()!==''&&(v==null||v<0||(k==='score'&&v>10)))}save();paint(c)},
 addc(id){const c=cBy(id);c.comps.push({id:uid(),name:'Thành phần mới',w:'0',score:''});save();render()},
 rm(id,cid){const c=cBy(id);c.comps=c.comps.filter(x=>x.id!==cid);save();render()},
 tg(id,el){const c=cBy(id);c.target=el.value;save();paint(c)},
 as(id,el){const c=cBy(id);c.assume=el.value;save();paint(c)},
 chip(id,v){const c=cBy(id);c.target=String(v);const e=G('gcT');if(e)e.value=v;save();paint(c)},
 sel(id,v){const c=cBy(id);c.need=v;save();paint(c)},
 g(id,k,el){const c=cBy(id);if(!c)return;c[k]=el.value;save();paintG()},
 inc(id,v){const c=cBy(id);c.inc=v;save();if(G('gcG1'))paintG()},
 man(id,el){const c=cBy(id);if(!c)return;c.manual=el.value;save();paint(c)},
 pv(k,el){S.prev[k]=el.value;save();paintG()},
 pl(k,el){S.plan[k]=el.value;save();paintG()}};

/* ---------- GẮN VÀO THANH TAB TRANG CHỦ ---------- */
const pane=document.createElement('div');pane.className='home-pane';pane.dataset.pane='gc';pane.id='gcPane';L.appendChild(pane);
const btn=document.createElement('button');btn.type='button';btn.dataset.p='gc';
btn.innerHTML=`<span class="ic">${window.I3?window.I3('ruler'):'🧮'}</span><span>Máy tính điểm</span>`;bar.appendChild(btn);
btn.addEventListener('click',()=>setTimeout(render,0));
/* đổi tài khoản → nạp lại dữ liệu của tài khoản mới */
new MutationObserver(()=>{S=null;loadedFor='';if(pane.classList.contains('on'))render();else pane.innerHTML=''}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
