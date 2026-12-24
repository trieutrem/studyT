/* ===== TRỢ LÝ LẬP KẾ HOẠCH ÔN TẬP ===== */
(()=>{
const L=document.getElementById('landingView'),bar=document.getElementById('homeTabs');
if(!L||!bar)return;
const G=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9);
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:null};
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today0=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const dayDiff=(a,b)=>Math.round((a-b)/864e5);
const jsW=d=>(d.getDay()+6)%7;
const WD=['T2','T3','T4','T5','T6','T7','CN'];
const PAL=['linear-gradient(135deg,#9b7bf0,#d79ac8 55%,#f6a98c)','linear-gradient(135deg,#f58a75,#f9a889 55%,#fbc08a)','linear-gradient(135deg,#4fb0a8,#7cc0b2 55%,#9bbfd0)','linear-gradient(135deg,#5b8def,#7aa7f7 55%,#a8c4f5)','linear-gradient(135deg,#e6609f,#f58fb4 55%,#fbb3a0)','linear-gradient(135deg,#43b074,#7acb8f 55%,#b1d98a)'];
const TT={learn:['Học mới','#3b82f6'],drill:['Câu hay sai','#ef4444'],review:['Ôn lại','#8b5cf6'],mock:['Thi thử','#f97316'],final:['Rà soát','#16a34a']};
const MLAB=['','Rất yếu','Yếu','Trung bình','Khá','Vững'];
let S=null,loadedFor='',selDate=ymd(today0()),vm=today0(),ed=null,fk=null;
const key=()=>'qm_sp_v1_'+((typeof me!=='undefined'&&me&&me.id)||'guest');
function load(){const k=key();if(S&&loadedFor===k)return;loadedFor=k;try{S=JSON.parse(localStorage.getItem(k)||'null')}catch(e){S=null}if(!S||!Array.isArray(S.subjects))S={subjects:[]}}
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(S))}catch(e){}};
const allTasks=()=>S.subjects.flatMap((s,i)=>s.tasks.map(t=>({t,s,i})));
const findT=id=>allTasks().find(x=>x.t.id===id);
function toast(m){let e=G('spToast');if(!e){document.body.insertAdjacentHTML('beforeend','<div class="sp-toast" id="spToast"></div>');e=G('spToast')}e.textContent=m;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),3600)}

/* ---------- ƯU TIÊN: chương yếu + câu hay sai ---------- */
const mastery=c=>Math.min(5,Math.max(1,Math.round(num(c.mastery)||3)));
const prio=c=>(6-mastery(c))*2+Math.min(20,Math.max(0,num(c.wrong)||0))*0.5;
const prioLabel=c=>{const p=prio(c);return p>=9?['Ưu tiên cao','#ef4444']:p>=6?['Trung bình','#d99a00']:['Thấp','#16a34a']};

/* ---------- CHIA NỘI DUNG THÀNH NHIỆM VỤ ---------- */
function buildTasks(sj){
 const ch=sj.chapters.filter(c=>(c.name||'').trim()).slice().sort((a,b)=>prio(b)-prio(a));
 const T=[],r5=v=>Math.max(5,Math.round(v/5)*5);
 const add=(type,c,mins,part,parts,title)=>T.push({type,cid:c?c.id:'',chapter:c?c.name:'Tổng hợp',min:mins,part,parts,title,key:type+':'+(c?c.id:'-')+':'+part});
 const chunks=(type,c,mins,label)=>{const n=Math.max(1,Math.ceil(mins/45)),per=r5(mins/n);for(let i=1;i<=n;i++)add(type,c,per,i,n,label+(n>1?` (${i}/${n})`:''))};
 ch.forEach(c=>{const m=mastery(c),w=Math.max(0,num(c.wrong)||0),base=Math.max(15,num(c.min)||90);
  chunks('learn',c,r5(base*(0.7+0.15*(5-m))),'Học: '+c.name);
  if(w>0||m<=2)chunks('drill',c,Math.min(45,Math.max(20,Math.round(15+w*1.5))),'Luyện câu hay sai: '+c.name)});
 ch.filter(c=>mastery(c)<=3).forEach(c=>chunks('review',c,25,'Ôn lại: '+c.name));
 add('mock',null,60,1,1,'Thi thử toàn bộ đề');add('final',null,30,1,1,'Rà soát nhanh câu sai và ghi chú');
 return T}
const lastIdx=(a,f)=>{for(let i=a.length-1;i>=0;i--)if(f(a[i]))return i;return -1};
function gen(sj){
 const ex=pd(sj.exam),t0=today0();
 if(!(sj.name||'').trim())return{err:'Hãy đặt tên môn.'};
 if(!ex)return{err:'Hãy chọn ngày thi.'};
 if(ex<=t0)return{err:'Ngày thi phải sau hôm nay.'};
 if(!sj.chapters.some(c=>(c.name||'').trim()))return{err:'Hãy thêm ít nhất một chương/nội dung cần ôn.'};
 const keep=sj.tasks.filter(t=>t.done),late=sj.tasks.filter(t=>!t.done&&pd(t.date)<t0).length;
 const doneKeys=new Set(keep.map(t=>t.key)),todayUsed=keep.filter(t=>t.date===ymd(t0)).reduce((a,t)=>a+t.min,0);
 const days=[];for(let d=t0;d<ex;d=addD(d,1)){let cap=Math.max(0,num(sj.free[jsW(d)])||0);if(ymd(d)===ymd(t0))cap=Math.max(0,cap-todayUsed);days.push({date:ymd(d),cap})}
 const live=days.filter(d=>d.cap>0);if(!live.length)return{err:'Không có ngày rảnh nào trước ngày thi. Hãy tăng thời gian rảnh.'};
 const tasks=buildTasks(sj).filter(t=>!doneKeys.has(t.key)),warn=[];
 const body=tasks.filter(t=>t.type!=='mock'&&t.type!=='final'),tail=tasks.filter(t=>t.type==='mock'||t.type==='final');
 const placed=[],place=(t,date)=>placed.push({id:uid(),date,type:t.type,title:t.title,chapter:t.chapter,cid:t.cid,min:t.min,part:t.part,key:t.key,done:false,doneDay:''});
 let bodyDays=live;
 if(live.length>=3){tail.forEach(t=>place(t,t.type==='mock'?live[live.length-2].date:live[live.length-1].date));bodyDays=live.slice(0,live.length-2)}else tail.forEach(t=>body.push(t));
 let capSum=bodyDays.reduce((a,d)=>a+d.cap,0),tot=body.reduce((a,t)=>a+t.min,0),dropped=0;
 while(tot>capSum){const i=lastIdx(body,t=>t.type==='review');if(i<0)break;tot-=body[i].min;body.splice(i,1);dropped++}
 if(dropped)warn.push(`Thời gian hơi ít nên đã bỏ bớt ${dropped} buổi ôn lại.`);
 if(tot>capSum&&tot>0){const f=capSum/tot;body.forEach(t=>t.min=Math.max(10,Math.round(t.min*f/5)*5));warn.push('Thời gian rảnh khá ít, các buổi học đã được rút ngắn.')}
 let idx=0,remain=body.reduce((a,t)=>a+t.min,0);
 bodyDays.forEach((d,i)=>{const left=bodyDays.length-i,quota=Math.min(d.cap,Math.ceil(remain/left));let used=0;
  while(idx<body.length&&used<quota){const t=body[idx];if(used>0&&used+t.min>d.cap)break;t.min=Math.min(t.min,Math.max(10,d.cap));place(t,d.date);used+=t.min;remain-=t.min;idx++}});
 if(idx<body.length){const ld=bodyDays[bodyDays.length-1].date;while(idx<body.length)place(body[idx++],ld);warn.push('Một số nhiệm vụ vượt thời gian rảnh ở ngày cuối.')}
 sj.tasks=keep.concat(placed).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
 if(late)warn.unshift(`Đã dồn ${late} nhiệm vụ trễ sang các ngày tới.`);
 return{warn,count:placed.length}}

/* ---------- THỐNG KÊ: chuỗi ngày học, tỷ lệ hoàn thành ---------- */
function stats(){const all=allTasks(),done=all.filter(x=>x.t.done),ds=new Set(done.map(x=>x.t.doneDay).filter(Boolean)),t0=today0();
 let d=new Date(t0),streak=0;if(!ds.has(ymd(d)))d=addD(d,-1);while(ds.has(ymd(d))){streak++;d=addD(d,-1)}
 let best=0,run=0,prev=null;[...ds].sort().forEach(s=>{const x=pd(s);run=prev&&dayDiff(x,prev)===1?run+1:1;best=Math.max(best,run);prev=x});
 const td=all.filter(x=>x.t.date===ymd(t0)),exams=S.subjects.map(s=>({s,ex:pd(s.exam)})).filter(x=>x.ex&&x.ex>=t0).sort((a,b)=>a.ex-b.ex);
 return{streak,best,total:all.length,done:done.length,rate:all.length?Math.round(done.length/all.length*100):0,todayTot:td.length,todayDone:td.filter(x=>x.t.done).length,studiedToday:ds.has(ymd(t0)),next:exams[0]?{name:exams[0].s.name,left:dayDiff(exams[0].ex,t0)}:null}}

/* ---------- SỐ CHẠY LÊN ---------- */
const CN={};
const fmt=v=>String(Math.round(v));
const cn=(k,v)=>`<span class="cn" data-k="${k}" data-to="${v}">${fmt(v)}</span>`;
function runCnt(root){const red=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 root.querySelectorAll('.cn').forEach(el=>{const k=el.dataset.k,to=+el.dataset.to,from=CN[k]==null?0:CN[k];CN[k]=to;if(red||from===to)return;
  const t0=performance.now(),step=t=>{const p=Math.min(1,(t-t0)/700),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e);if(p<1&&el.isConnected)requestAnimationFrame(step)};
  el.textContent=fmt(from);requestAnimationFrame(step)})}

/* ---------- GIAO DIỆN ---------- */
function render(){load();const P=G('spPane');if(!P)return;if(window.qmCalGate&&window.qmCalGate(P,render))return;
 P.innerHTML=`<div class="sp"><div class="sp-h"><div><h2>Kế hoạch ôn tập</h2><p>Chọn môn, ngày thi và thời gian rảnh, hệ thống tự chia việc theo ngày và ưu tiên chương yếu</p></div><div class="sp-acts"><button type="button" class="sp-cta" onclick="spA.plan()">Lập kế hoạch</button><button type="button" class="primary" onclick="spA.today()">Học hôm nay</button><button type="button" class="secondary" onclick="spA.edit()">+ Thêm môn</button></div></div><div class="gc-kpis" id="spK"></div><div class="sp-grid"><div class="sp-col" id="spSubj"></div><div class="sp-col"><div class="sp-card" id="spCal"></div><div class="sp-card" id="spTasks"></div></div></div></div>`;
 paintAll()}
const paintAll=()=>{paintK();paintSubj();paintCal();paintTasks()};
function paintK(){const st=stats();
 G('spK').innerHTML=`<div class="gc-kpi t4"><div class="l">Chuỗi ngày học</div><div class="v">${cn('sk',st.streak)}<small>ngày 🔥</small></div><div class="d">Dài nhất <b>${st.best}</b> ngày · ${st.studiedToday?'hôm nay đã học':'hôm nay chưa học'}</div></div>
 <div class="gc-kpi t2"><div class="l">Tỷ lệ hoàn thành</div><div class="v">${cn('sr',st.rate)}<small>%</small></div><div class="d"><b>${st.done}</b> / ${st.total} nhiệm vụ</div></div>
 <div class="gc-kpi t1"><div class="l">Hôm nay</div><div class="v">${cn('st',st.todayDone)}<small>/ ${st.todayTot} việc</small></div><div class="d">${st.todayTot?(st.todayDone===st.todayTot?'Xong hết rồi, giỏi lắm!':'Còn '+(st.todayTot-st.todayDone)+' việc'):'Chưa có việc hôm nay'}</div></div>
 <div class="gc-kpi t3"><div class="l">Đến kỳ thi gần nhất</div><div class="v">${st.next?cn('sd',st.next.left):'—'}<small>${st.next?'ngày':''}</small></div><div class="d">${st.next?'Môn <b>'+esc(st.next.name)+'</b>':'Chưa có môn nào'}</div></div>`;
 runCnt(G('spK'))}
function paintSubj(){const t0=today0();
 G('spSubj').innerHTML=S.subjects.length?S.subjects.map((s,i)=>{const done=s.tasks.filter(t=>t.done).length,tot=s.tasks.length,pct=tot?Math.round(done/tot*100):0,ex=pd(s.exam),left=ex?dayDiff(ex,t0):null;
  const top=s.chapters.filter(c=>(c.name||'').trim()).slice().sort((a,b)=>prio(b)-prio(a)).slice(0,3).map(c=>esc(c.name)).join(' · ');
  return`<div class="sp-sc" style="background:${PAL[i%PAL.length]}"><div class="sp-sh"><div><h3>${esc(s.name)}</h3><div class="sp-m">${done} / ${tot} nhiệm vụ · thi ${ex?ex.toLocaleDateString('vi-VN'):'—'}</div></div><span class="sp-ex">${left==null?'—':left>0?'Còn '+left+' ngày':left===0?'Thi hôm nay':'Đã thi'}</span></div><div class="sp-pb"><span>Tiến độ</span><div class="tr"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>${top?`<div class="sp-pr">Ưu tiên: <b>${top}</b></div>`:''}<div class="sp-sb"><button type="button" onclick="spA.gen('${s.id}')">${tot?'Lập lại kế hoạch':'Lập kế hoạch'}</button><button type="button" onclick="spA.edit('${s.id}')">Sửa</button><button type="button" onclick="spA.del('${s.id}')">Xóa</button></div></div>`}).join(''):'<div class="sp-empty"><b>Chưa có môn nào</b><p>Bấm “+ Thêm môn” để nhập ngày thi, thời gian rảnh và các chương cần ôn.</p></div>'}
function paintCal(){const y=vm.getFullYear(),m=vm.getMonth(),off=jsW(new Date(y,m,1)),dim=new Date(y,m+1,0).getDate(),t0=ymd(today0());
 const by={};allTasks().forEach(x=>{const b=by[x.t.date]||(by[x.t.date]={t:0,d:0});b.t++;if(x.t.done)b.d++});
 const exs=new Set(S.subjects.map(s=>s.exam));
 let h='';for(let i=0;i<off;i++)h+='<span></span>';
 for(let d=1;d<=dim;d++){const k=y+'-'+p2(m+1)+'-'+p2(d),b=by[k];h+=`<button type="button" class="sp-d ${k===selDate?'sel':''} ${k===t0?'td':''} ${exs.has(k)?'ex':''}" onclick="spA.pick('${k}')">${d}<i class="${b?(b.d===b.t?'ok':''):'none'}"></i>${exs.has(k)?'<small>THI</small>':''}</button>`}
 G('spCal').innerHTML=`<div class="sp-calh"><button type="button" class="sp-nv" onclick="spA.mv(-1)">←</button><b>Tháng ${m+1}/${y}</b><button type="button" class="sp-nv" onclick="spA.mv(1)">→</button></div><div class="sp-wd">${WD.map(w=>`<span>${w}</span>`).join('')}</div><div class="sp-cg">${h}</div>`}
function paintTasks(){const d=pd(selDate),t0=ymd(today0()),items=allTasks().filter(x=>x.t.date===selDate);const mins=items.reduce((a,x)=>a+x.t.min,0);
 G('spTasks').innerHTML=`<h3>Nhiệm vụ ngày ${d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})}${selDate===t0?' (hôm nay)':''}</h3><p class="sub" style="margin:0 0 4px">${items.length?items.length+' việc · khoảng '+mins+' phút':'Không có việc nào trong ngày này'}</p>`
 +(items.length?items.map(({t,s})=>{const ty=TT[t.type]||TT.learn,late=!t.done&&t.date<t0;
  return`<div class="sp-t ${t.done?'dn':''}" style="--tc:${ty[1]}"><div class="sp-tb"><div class="tt">${esc(t.title)}</div><div class="mm"><span class="sp-chip">${ty[0]}</span><span>${esc(s.name)}</span><span>${t.min} phút</span>${late?'<span class="sp-late">Trễ hạn</span>':''}</div></div><div class="sp-ta">${t.done?'':`<button type="button" class="secondary" onclick="spA.start('${t.id}')">Học</button>`}<button type="button" class="${t.done?'ghost':'primary'}" onclick="spA.done('${t.id}')">${t.done?'Bỏ hoàn thành':'Hoàn thành'}</button></div></div>`}).join(''):`<div class="sp-empty" style="margin-top:10px">Chọn ngày khác hoặc bấm “Lập kế hoạch”.</div>`)}

/* ---------- HỘP THOẠI THÊM / SỬA MÔN ---------- */
document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="spModal"><div class="modal sp-modal" id="spMb"></div></div><div class="modalback" id="spFocus"><div class="modal sp-focus" id="spFb"></div></div>');
function openEd(id){const s=id?S.subjects.find(x=>x.id===id):null;
 ed=s?JSON.parse(JSON.stringify(s)):{id:uid(),name:'',exam:ymd(addD(today0(),14)),free:['90','90','90','90','90','120','120'],chapters:[],tasks:[]};ed._new=!s;
 const subm=(typeof exams!=='undefined'&&typeof myAtt!=='undefined')?exams.filter(e=>myAtt[e.id]&&myAtt[e.id].submitted_at):[];
 G('spMb').innerHTML=`<h3>${ed._new?'Thêm môn ôn tập':'Sửa môn ôn tập'}</h3>
 <label class="field"><span>Tên môn</span><input class="sp-nm" value="${esc(ed.name)}" placeholder="VD: Cơ sở dữ liệu" oninput="spA.f('name',this)"></label>
 <div class="rd-row"><label class="field"><span>Ngày thi</span><input type="date" value="${esc(ed.exam)}" oninput="spA.f('exam',this)"></label><div></div></div>
 <div class="field"><span>Thời gian rảnh mỗi ngày (phút, nhập 0 nếu nghỉ)</span><div class="sp-fw">${WD.map((w,i)=>`<label><span>${w}</span><input inputmode="numeric" value="${esc(ed.free[i])}" oninput="spA.fr(${i},this)"></label>`).join('')}</div></div>
 <div class="field"><span>Các chương / nội dung cần ôn</span>
 <div class="sp-fr hd"><span>Tên chương</span><span>Mức nắm</span><span>Câu sai</span><span>Phút học</span><span style="width:36px"></span></div><div id="spRows"></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="secondary" onclick="spA.addc()">+ Thêm chương</button><button type="button" class="ghost" onclick="spA.paste()">Dán nhiều dòng</button>${subm.length?`<select id="spImpSel" style="padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink);max-width:100%">${subm.map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join('')}</select><button type="button" class="ghost" onclick="spA.imp()">Lấy điểm yếu từ kết quả thi</button>`:''}</div>
 <p class="small" style="margin-top:8px">“Mức nắm” 1 là rất yếu, 5 là vững. “Câu sai” là số câu hay làm sai. Chương yếu và nhiều câu sai sẽ được xếp học sớm, học lâu hơn và có thêm buổi luyện lại.</p></div>
 <div class="notice" id="spErr"></div>
 <div class="modalbuttons"><button type="button" class="ghost" onclick="spA.close()">Hủy</button><button type="button" class="secondary" onclick="spA.save(false)">Lưu</button><button type="button" class="sp-cta" onclick="spA.save(true)">Lưu và lập kế hoạch</button></div>`;
 rows();G('spModal').classList.add('show')}
function rows(){G('spRows').innerHTML=ed.chapters.length?ed.chapters.map(c=>{const pl=prioLabel(c);return`<div class="sp-fr"><input value="${esc(c.name)}" placeholder="Tên chương" oninput="spA.ch('${c.id}','name',this)"><select onchange="spA.ch('${c.id}','mastery',this)">${[1,2,3,4,5].map(n=>`<option value="${n}" ${mastery(c)===n?'selected':''}>${n} · ${MLAB[n]}</option>`).join('')}</select><input inputmode="numeric" value="${esc(c.wrong)}" oninput="spA.ch('${c.id}','wrong',this)"><input inputmode="numeric" value="${esc(c.min)}" oninput="spA.ch('${c.id}','min',this)"><button type="button" class="ghost" title="Xóa" onclick="spA.rmc('${c.id}')">✕</button><span class="sp-pl" id="spPl-${c.id}" style="color:${pl[1]};grid-column:1/-1">${pl[0]}</span></div>`}).join(''):'<p class="small">Chưa có chương nào. Bấm “+ Thêm chương” hoặc “Dán nhiều dòng”.</p>'}
const newCh=(name,m,w,mn)=>({id:uid(),name:name||'',mastery:String(m||3),wrong:String(w||0),min:String(mn||90)});

/* ---------- ĐỒNG HỒ HỌC ---------- */
const clk=s=>p2(Math.floor(Math.max(0,s)/60))+':'+p2(Math.max(0,s)%60);
function focusShow(){const x=findT(fk.id);if(!x){closeF();return}const ty=TT[x.t.type]||TT.learn;
 G('spFb').innerHTML=`<span class="sp-chip" style="--tc:${ty[1]}">${ty[0]}</span><h3 style="margin:10px 0 0">${esc(x.t.title)}</h3><div class="sp-clock" id="spClk">${clk(fk.left)}</div><p class="sub">${esc(x.s.name)} · dự kiến ${x.t.min} phút</p><div class="modalbuttons" style="justify-content:center"><button type="button" class="ghost" id="spPb" onclick="spA.pause()">Tạm dừng</button><button type="button" class="sp-cta" onclick="spA.finish()">Hoàn thành</button><button type="button" class="ghost" onclick="spA.closeF()">Đóng</button></div>`;
 G('spFocus').classList.add('show')}
function closeF(){if(fk){clearInterval(fk.h);fk=null}G('spFocus').classList.remove('show')}
function startF(id){const x=findT(id);if(!x)return;closeF();fk={id,left:x.t.min*60,run:true};
 fk.h=setInterval(()=>{if(!fk||!fk.run)return;fk.left--;const e=G('spClk');if(e)e.textContent=clk(fk.left);if(fk.left<=0){fk.run=false;clearInterval(fk.h);if(e)e.textContent='Hết giờ';toast('Hết giờ rồi! Bấm Hoàn thành nếu đã học xong.')}},1000);focusShow()}
function setDone(id,v){const x=findT(id);if(!x)return;x.t.done=v;x.t.doneDay=v?ymd(new Date()):'';save();paintAll();
 if(v){const st=stats();toast(st.todayTot&&st.todayDone===st.todayTot?`Xong hết việc hôm nay! Chuỗi: ${st.streak} ngày 🔥`:`Đã hoàn thành. Chuỗi hiện tại: ${st.streak} ngày 🔥`)}}

/* ---------- THAO TÁC ---------- */
function genOne(s){const r=gen(s);if(r.err)return r;save();return r}
window.spA={
 pick(k){selDate=k;const d=pd(k);vm=new Date(d.getFullYear(),d.getMonth(),1);paintCal();paintTasks()},
 mv(n){vm=new Date(vm.getFullYear(),vm.getMonth()+n,1);paintCal()},
 done(id){const x=findT(id);if(x)setDone(id,!x.t.done)},
 start(id){startF(id)},
 pause(){if(!fk)return;fk.run=!fk.run;G('spPb').textContent=fk.run?'Tạm dừng':'Tiếp tục'},
 closeF,
 finish(){if(!fk)return;const id=fk.id;closeF();setDone(id,true)},
 today(){load();const t0=ymd(today0()),list=allTasks().filter(x=>x.t.date===t0);
  if(!S.subjects.length){openEd();return}
  const nx=list.find(x=>!x.t.done);
  if(nx){spA.pick(t0);startF(nx.t.id);return}
  if(list.length){spA.pick(t0);toast('Hôm nay bạn đã hoàn thành hết rồi! 🎉');return}
  const fut=allTasks().filter(x=>!x.t.done&&x.t.date>t0).sort((a,b)=>a.t.date<b.t.date?-1:1)[0];
  if(fut){spA.pick(fut.t.date);toast('Hôm nay chưa có việc. Mình chuyển tới ngày có việc gần nhất.')}else toast('Chưa có kế hoạch. Bấm “Lập kế hoạch” trước nhé.')},
 plan(){load();if(!S.subjects.length){openEd();return}let n=0,errs=[],warns=[];S.subjects.forEach(s=>{const r=genOne(s);if(r.err)errs.push(s.name+': '+r.err);else{n+=r.count;warns=warns.concat(r.warn)}});
  spA.pick(ymd(today0()));paintAll();toast(errs.length?errs[0]:(warns[0]||`Đã lập kế hoạch: ${n} nhiệm vụ mới.`))},
 gen(id){const s=S.subjects.find(x=>x.id===id),r=genOne(s);paintAll();toast(r.err||r.warn[0]||`Đã lập kế hoạch: ${r.count} nhiệm vụ mới.`)},
 edit(id){load();openEd(id)},
 del(id){const s=S.subjects.find(x=>x.id===id);if(!s||!confirm(`Xóa môn “${s.name}” và toàn bộ kế hoạch?`))return;S.subjects=S.subjects.filter(x=>x.id!==id);save();paintAll()},
 close(){G('spModal').classList.remove('show');ed=null},
 f(k,el){ed[k]=el.value},fr(i,el){ed.free[i]=el.value},
 ch(id,k,el){const c=ed.chapters.find(x=>x.id===id);if(!c)return;c[k]=el.value;const pl=prioLabel(c),e=G('spPl-'+id);if(e){e.textContent=pl[0];e.style.color=pl[1]}},
 addc(){ed.chapters.push(newCh('',3,0,90));rows()},
 rmc(id){ed.chapters=ed.chapters.filter(x=>x.id!==id);rows()},
 paste(){const t=prompt('Dán danh sách chương, mỗi dòng một chương:','');if(!t)return;t.split(/\r?\n/).map(s=>s.replace(/^[\s\-•\d.)]+/,'').trim()).filter(Boolean).forEach(n=>ed.chapters.push(newCh(n,3,0,90)));rows()},
 async imp(){const sel=G('spImpSel');if(!sel)return;const e=exams.find(x=>x.id===sel.value),at=e&&myAtt[e.id];if(!at)return;
  const{data,error}=await sb.rpc('get_attempt',{p_attempt:at.id});if(error||!data){G('spErr').textContent='Không đọc được kết quả thi: '+(error?error.message:'lỗi');G('spErr').className='notice show error';return}
  const ans=data.attempt.answers||{},by={};
  data.questions.forEach(q=>{const b=String(q.body),ch=b.indexOf('␞')>=0?b.split('␞')[0]:'Chung',o=by[ch]||(by[ch]={t:0,w:0});o.t++;const a=(ans[q.id]||[]).slice().sort().join(),k=(q.answer||[]).slice().sort().join();if(!(a&&a===k))o.w++});
  Object.entries(by).forEach(([name,o])=>{const acc=1-o.w/o.t,m=acc>=.85?5:acc>=.7?4:acc>=.55?3:acc>=.4?2:1,ex=ed.chapters.find(c=>c.name.trim().toLowerCase()===name.trim().toLowerCase());
   if(ex){ex.mastery=String(m);ex.wrong=String(o.w)}else ed.chapters.push(newCh(name,m,o.w,90))});
  if(!ed.name.trim()){ed.name=e.title;const inp=document.querySelector('#spMb .sp-nm');if(inp)inp.value=e.title}
  rows();G('spErr').textContent=`Đã cập nhật ${Object.keys(by).length} chương từ kết quả “${e.title}”.`;G('spErr').className='notice show success'},
 save(andPlan){const m=G('spErr');const fail=t=>{m.textContent=t;m.className='notice show error'};
  if(!ed.name.trim())return fail('Hãy đặt tên môn.');if(!pd(ed.exam))return fail('Hãy chọn ngày thi.');
  ed.chapters=ed.chapters.filter(c=>c.name.trim());if(!ed.chapters.length)return fail('Hãy thêm ít nhất một chương cần ôn.');
  const o={...ed};delete o._new;const i=S.subjects.findIndex(x=>x.id===o.id);if(i>=0){o.tasks=S.subjects[i].tasks;S.subjects[i]=o}else S.subjects.push(o);
  let msg='Đã lưu môn học.';if(andPlan){const r=genOne(o);if(r.err){save();return fail(r.err)}msg=r.warn[0]||`Đã lập kế hoạch: ${r.count} nhiệm vụ.`}else save();
  G('spModal').classList.remove('show');ed=null;selDate=ymd(today0());vm=today0();paintAll();toast(msg)}};

/* ---------- GẮN VÀO THANH TAB TRANG CHỦ ---------- */
const pane=document.createElement('div');pane.className='home-pane';pane.dataset.pane='sp';pane.id='spPane';L.appendChild(pane);
const btn=document.createElement('button');btn.type='button';btn.dataset.p='sp';
btn.innerHTML=`<span class="ic">${window.I3?window.I3('clock'):'🕘'}</span><span>Kế hoạch ôn</span>`;bar.appendChild(btn);
btn.addEventListener('click',()=>setTimeout(render,0));
new MutationObserver(()=>{S=null;loadedFor='';closeF();if(pane.classList.contains('on'))render();else pane.innerHTML=''}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
