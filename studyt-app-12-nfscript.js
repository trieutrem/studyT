/* ===== THÔNG BÁO & NHẮC NHỞ (cấu hình trong Cài đặt → 🔔 Thông báo) ===== */
(()=>{
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(typeof me!=='undefined'&&me&&me.id)||null;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const PK=()=>'qm_notif_v1_'+(uid()||'guest'),LK=()=>'qm_notif_log_v1_'+(uid()||'guest'),SK=()=>'qm_notif_sent_v1_'+(uid()||'guest');
const DEF={app:true,browser:false,exam:true,examLead:60,due:true,dueLead:1440,plan:true,planTime:'19:00',wrong:true,wrongTime:'20:00'};
const P=()=>Object.assign({},DEF,rd(PK())||{});
const setP=(k,v)=>{const p=P();p[k]=v;wr(PK(),p)};
const ymd=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fd=d=>new Date(d).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const leadTxt=m=>m>=1440?(m/1440)+' ngày':m>=60?(m/60)+' giờ':m+' phút';

/* ---------- hiển thị ---------- */
function toast(title,body){let c=document.getElementById('nfToasts');if(!c){c=document.createElement('div');c.id='nfToasts';document.body.appendChild(c)}
 const d=document.createElement('div');d.className='nf-toast';d.innerHTML=`<b>🔔 ${esc(title)}</b><span>${esc(body)}</span><button type="button" aria-label="Đóng">×</button>`;
 const rm=()=>{d.classList.add('out');setTimeout(()=>d.remove(),250)};d.querySelector('button').onclick=rm;d.onclick=e=>{if(e.target.tagName!=='BUTTON')rm()};c.appendChild(d);setTimeout(rm,14000)}
function log(title,body){const l=rd(LK())||[];l.unshift({t:Date.now(),title,body});wr(LK(),l.slice(0,30))}
function deliver(title,body,force){const p=P();const bro=p.browser&&window.Notification&&Notification.permission==='granted';
 if(!force&&!p.app&&!bro)return false;
 log(title,body);if(p.app||force)toast(title,body);
 if(bro){try{new Notification(title,{body,tag:'qm-'+title})}catch(e){}}
 if(box())paintBox();return true}

/* ---------- kiểm tra định kỳ ---------- */
function tick(){if(!uid())return;const p=P(),now=Date.now(),sent=rd(SK())||{};let ch=false;
 const fire=(k,t,b)=>{if(sent[k])return;if(deliver(t,b)){sent[k]=now;ch=true}};
 /* lịch thi */
 if(p.exam&&typeof exams!=='undefined'&&Array.isArray(exams)){for(const e of exams){const done=typeof myAtt!=='undefined'&&myAtt&&myAtt[e.id]&&myAtt[e.id].submitted_at;if(done||e.published===false)continue;
  const st=+new Date(e.start_at),en=+new Date(e.end_at);if(isNaN(st))continue;const lead=p.examLead*6e4;
  if(st>now&&st-now<=lead)fire('ex:'+e.id+':'+p.examLead,'Sắp đến giờ thi','Kỳ thi “'+e.title+'” mở lúc '+fd(st)+'.');
  else if(st<=now&&en>now&&en-now<=lead)fire('exe:'+e.id+':'+p.examLead,'Kỳ thi sắp đóng','Kỳ thi “'+e.title+'” đóng lúc '+fd(en)+' mà bạn chưa nộp bài.')}}
 /* hạn nộp bài tập & đồ án */
 if(p.due){const d=rd('qm_tk_v1_'+uid()),items=d&&Array.isArray(d.items)?d.items:[];const lead=p.dueLead*6e4;
  for(const t of items){if(!t.due||t.status==='sub'||t.status==='done')continue;const dd=+new Date(t.due);if(isNaN(dd))continue;const df=dd-now,nm=t.title||'(chưa đặt tên)';
   if(df>0&&df<=lead)fire('tk:'+t.id+':'+t.due+':'+p.dueLead,'Sắp đến hạn nộp','“'+nm+'” hạn nộp '+fd(dd)+'.');
   else if(df<=0&&df>-864e5)fire('tkl:'+t.id+':'+t.due,'Đã quá hạn nộp','“'+nm+'” đã quá hạn từ '+fd(dd)+'.')}}
 const hm=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(s||'');return m?+m[1]*60+ +m[2]:null};const nowM=new Date().getHours()*60+new Date().getMinutes(),today=ymd();
 /* giờ học hằng ngày + việc trong kế hoạch ôn */
 const pm=hm(p.planTime);if(p.plan&&(!window.qmCalOk||window.qmCalOk())&&pm!=null&&nowM>=pm&&nowM-pm<=180){
  const sp=rd('qm_sp_v1_'+uid()),subj=sp&&Array.isArray(sp.subjects)?sp.subjects:[];let n=0,mins=0,late=0;
  subj.forEach(s=>(s.tasks||[]).forEach(t=>{if(t.done)return;if(t.date===today){n++;mins+=+t.min||0}else if(t.date<today)late++}));
  fire('plan:'+today,'Đến giờ học rồi',n?`Hôm nay còn ${n} việc trong kế hoạch ôn (~${mins} phút)${late?`, và ${late} việc trễ hạn`:''}.`:late?`Bạn còn ${late} việc ôn tập trễ hạn.`:'Dành ít phút ôn bài nhé!')}
 /* xem lại câu sai */
 const wm=hm(p.wrongTime);if(p.wrong&&wm!=null&&nowM>=wm&&nowM-wm<=180&&typeof questions!=='undefined'&&typeof wrongIds!=='undefined'){
  const n=questions.filter(q=>wrongIds.has(q.id)||q.lastCorrect===false).length;if(n)fire('wr:'+today,'Xem lại câu sai','Bạn có '+n+' câu sai cần xem lại. Vào Luyện tập → chế độ “Câu sai”.')}
 if(ch){for(const k in sent)if(now-sent[k]>45*864e5)delete sent[k];wr(SK(),sent)}}
setInterval(tick,30000);setTimeout(tick,4000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')tick()});

/* ---------- giao diện trong Cài đặt ---------- */
const box=()=>document.getElementById('nfBox');
const row=(t,d,c)=>`<div class="st-row"><div class="st-rt"><b>${t}</b>${d?`<small>${d}</small>`:''}</div><div class="st-rc">${c}</div></div>`;
const sw=(k,v,l)=>`<button type="button" class="st-sw ${v?'on':''}" role="switch" aria-checked="${!!v}" aria-label="${esc(l)}" data-nfsw="${k}"><i></i></button>`;
const seg=(k,opts,v)=>`<div class="st-seg" role="radiogroup">${opts.map(o=>`<button type="button" role="radio" aria-checked="${o[0]==v}" class="${o[0]==v?'on':''}" data-nfseg="${k}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
function paintBox(){const b=box();if(!b)return;const p=P(),perm=window.Notification?Notification.permission:'unsupported';const lg=rd(LK())||[];
 b.innerHTML=`<div class="st-card"><h3>Kênh nhận thông báo</h3><p class="st-sub">Nhắc nhở hoạt động khi bạn đang mở website này. Lưu riêng cho tài khoản này trên trình duyệt này.</p>
 ${row('Thông báo trong website','Hiện thẻ nhắc ở góc màn hình.',sw('app',p.app,'Thông báo trong website'))}
 ${row('Thông báo của trình duyệt','Hiện thông báo hệ thống'+(perm==='denied'?' <b style="color:#dc2626">(trình duyệt đang chặn, hãy cho phép trong cài đặt trang web)</b>':perm==='unsupported'?' <b>(trình duyệt không hỗ trợ)</b>':'')+'.',sw('browser',p.browser&&perm==='granted','Thông báo của trình duyệt'))}
 ${row('Email','Chưa tích hợp gửi email. Khi được tích hợp, tùy chọn này sẽ xuất hiện ở đây.','<span class="st-badge">Chưa tích hợp</span>')}
 </div>
 <div class="st-card"><h3>Loại nhắc nhở</h3>
 ${row('Lịch thi','Nhắc trước giờ mở kỳ thi và khi kỳ thi sắp đóng mà bạn chưa nộp.',sw('exam',p.exam,'Nhắc lịch thi'))}
 ${p.exam?row('Nhắc lịch thi trước',null,seg('examLead',[[30,'30 phút'],[60,'1 giờ'],[180,'3 giờ'],[1440,'1 ngày']],p.examLead)):''}
 ${row('Hạn nộp bài tập & đồ án','Nhắc các đầu việc chưa nộp, và báo khi quá hạn.',sw('due',p.due,'Nhắc hạn nộp'))}
 ${p.due?row('Nhắc hạn nộp trước',null,seg('dueLead',[[180,'3 giờ'],[1440,'1 ngày'],[4320,'3 ngày']],p.dueLead)):''}
 ${row('Giờ học hằng ngày','Nhắc vào giờ bạn chọn, kèm số việc trong Kế hoạch ôn của hôm nay.',sw('plan',p.plan,'Nhắc giờ học'))}
 ${p.plan?row('Giờ nhắc học',null,`<input type="time" id="nfPlanT" value="${esc(p.planTime)}" aria-label="Giờ nhắc học">`):''}
 ${row('Xem lại câu sai','Nhắc ôn lại những câu bạn từng làm sai.',sw('wrong',p.wrong,'Nhắc xem lại câu sai'))}
 ${p.wrong?row('Giờ nhắc xem câu sai',null,`<input type="time" id="nfWrongT" value="${esc(p.wrongTime)}" aria-label="Giờ nhắc xem câu sai">`):''}
 ${row('Thử ngay','Gửi một thông báo mẫu để kiểm tra.','<button type="button" class="secondary" id="nfTest">Gửi thử</button>')}
 </div>
 <div class="st-card"><h3>Thông báo gần đây</h3>${lg.length?`<div style="display:grid;gap:8px">${lg.slice(0,10).map(x=>`<div class="st-row"><div class="st-rt"><b>${esc(x.title)}</b><small>${esc(x.body)}</small></div><div class="st-rc"><small>${fd(x.t)}</small></div></div>`).join('')}</div><div style="margin-top:10px"><button type="button" class="ghost" id="nfClr">Xóa lịch sử</button></div>`:'<p class="st-sub">Chưa có thông báo nào.</p>'}</div>`}
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||!box()||!box().contains(t))return;
 if(t.dataset.nfsw){const k=t.dataset.nfsw,p=P();
  if(k==='browser'){if(p.browser){setP('browser',false)}else{if(!window.Notification){alert('Trình duyệt này không hỗ trợ thông báo.');return}let r=Notification.permission;if(r==='default')r=await Notification.requestPermission();if(r!=='granted'){alert('Bạn cần cho phép thông báo cho trang web này trong trình duyệt.');paintBox();return}setP('browser',true)}}
  else setP(k,!p[k]);paintBox();return}
 if(t.dataset.nfseg){setP(t.dataset.nfseg,+t.dataset.v);paintBox();setTimeout(tick,50);return}
 if(t.id==='nfTest'){deliver('Thông báo thử','Nhắc nhở đang hoạt động bình thường.',true);return}
 if(t.id==='nfClr'){wr(LK(),[]);paintBox()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='nfPlanT'&&t.value){setP('planTime',t.value);setTimeout(tick,50)}if(t.id==='nfWrongT'&&t.value){setP('wrongTime',t.value);setTimeout(tick,50)}});
window.qmNotif={mount:paintBox,tick};
})();
