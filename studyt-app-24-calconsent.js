(()=>{
const uid=()=>(typeof me!=='undefined'&&me&&me.id)||'guest';
const PK=()=>'qm_priv_v1_'+uid();
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const getP=()=>Object.assign({calPlan:null,calPhone:null},rd(PK())||{});
const setP=o=>{try{localStorage.setItem(PK(),JSON.stringify(Object.assign({},rd(PK())||{},o)))}catch(e){}};
const T=s=>window.qmTr?window.qmTr(s):s;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.qmCalOk=()=>getP().calPlan===true;
/* Cổng: hỏi người dùng trước khi dùng Kế hoạch ôn */
window.qmCalGate=(P,render)=>{
 const p=getP();if(p.calPlan===true)return false;
 const denied=p.calPlan===false;
 P.innerHTML='<div class="sp"><div class="sp-h"><div><h2>Kế hoạch ôn tập</h2></div></div><div class="panel cal-gate">'+
  (denied
   ?'<p>Bạn đang tắt quyền dùng lịch thi và hạn nộp cho Kế hoạch ôn. Bật lại để dùng tính năng này.</p><div class="actions"><button type="button" class="primary" id="cgYes">Bật lại</button></div>'
   :'<h3>Cho phép dùng lịch thi và hạn nộp?</h3><p>Kế hoạch ôn cần đọc lịch thi, hạn nộp bài và việc ôn của bạn để chia việc theo ngày. Dữ liệu chỉ nằm trên thiết bị này. Bạn có thể đổi lại ở Cài đặt → Riêng tư.</p><label class="checkline"><input type="checkbox" id="cgPhone"> <span>Cũng cho phép đưa lịch vào lịch điện thoại (tạo tệp .ics khi bạn bấm)</span></label><div class="actions"><button type="button" class="primary" id="cgYes">Cho phép</button><button type="button" class="ghost" id="cgNo">Không cho phép</button></div>')+
  '</div></div>';
 const y=P.querySelector('#cgYes'),n=P.querySelector('#cgNo'),c=P.querySelector('#cgPhone');
 y.onclick=()=>{setP({calPlan:true,calPhone:c?!!c.checked:getP().calPhone});render()};
 if(n)n.onclick=()=>{setP({calPlan:false,calPhone:false});render()};
 return true};
/* Xuất tệp .ics (mở bằng Lịch trên điện thoại) */
const z=n=>String(n).padStart(2,'0');
const utc=d=>d.getUTCFullYear()+z(d.getUTCMonth()+1)+z(d.getUTCDate())+'T'+z(d.getUTCHours())+z(d.getUTCMinutes())+z(d.getUTCSeconds())+'Z';
const day=d=>d.getFullYear()+z(d.getMonth()+1)+z(d.getDate());
const ie=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function fold(l){const enc=new TextEncoder();if(enc.encode(l).length<=74)return l;const ch=Array.from(l),out=[];let cur='',len=0;for(const c of ch){const b=enc.encode(c).length;if(len+b>(out.length?73:74)){out.push(cur);cur='';len=0}cur+=c;len+=b}out.push(cur);return out.join('\r\n ')}
window.qmCalExport=()=>{
 const p=getP();if(!(p.calPlan&&p.calPhone)){alert('Bạn cần bật “Hiện trong lịch điện thoại” trong Cài đặt → Riêng tư.');return}
 const now=new Date(),ev=[],u=uid();
 const add=(id,sum,body,al)=>ev.push(['BEGIN:VEVENT','UID:'+id+'@studyt','DTSTAMP:'+utc(now),...body,'SUMMARY:'+ie(sum),...(al?['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ie(sum),'TRIGGER:'+al,'END:VALARM']:[]),'END:VEVENT']);
 try{if(typeof exams!=='undefined'&&Array.isArray(exams)){const sub=typeof myAtt!=='undefined'?myAtt:{};exams.forEach(e=>{const s=new Date(e.start_at),en=new Date(e.end_at);if(isNaN(s)||isNaN(en)||en<now)return;if(sub[e.id]&&sub[e.id].submitted_at)return;add('exam-'+e.id,T('Kỳ thi:')+' '+e.title,['DTSTART:'+utc(s),'DTEND:'+utc(en)],'-PT60M')})}}catch(x){}
 try{const d=rd('qm_tk_v1_'+u);((d&&d.items)||[]).forEach(t=>{if(!t.due||t.status==='done'||t.status==='sub')return;const s=new Date(t.due);if(isNaN(s))return;add('due-'+t.id,T('Hạn nộp:')+' '+(t.title||t.course||''),['DTSTART:'+utc(s),'DTEND:'+utc(new Date(+s+30*6e4))],'-P1D')})}catch(x){}
 try{const d=rd('qm_sp_v1_'+u),t0=new Date();t0.setHours(0,0,0,0);const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  ((d&&d.subjects)||[]).forEach((s,i)=>{const x=pd(s.exam);if(x&&x>=t0)add('spx-'+i+'-'+s.exam,T('Ngày thi:')+' '+(s.name||''),['DTSTART;VALUE=DATE:'+day(x),'DTEND;VALUE=DATE:'+day(new Date(+x+864e5))],'-P1D');
   (s.tasks||[]).forEach(k=>{const x=pd(k.date);if(!x||x<t0||k.done)return;add('spt-'+k.id,T('Ôn tập:')+' '+(s.name||'')+(k.title?' · '+k.title:''),['DTSTART;VALUE=DATE:'+day(x),'DTEND;VALUE=DATE:'+day(new Date(+x+864e5))],null)})})}catch(x){}
 if(!ev.length){alert('Chưa có lịch thi, hạn nộp hay việc ôn nào để thêm vào lịch.');return}
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyT//Lich//VI','CALSCALE:GREGORIAN','METHOD:PUBLISH',...ev.flat(),'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines],{type:'text/calendar;charset=utf-8'}));a.download='studyt-lich.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
 alert('Đã tạo tệp lịch. Mở tệp này bằng ứng dụng Lịch để thêm sự kiện.')};
/* Thành viên: chỉ xem tài liệu trong ứng dụng, không có nút tải */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button.nv-open[data-u]');if(!b)return;e.preventDefault();
  const u=b.dataset.u,n=b.dataset.n||'',canDl=b.dataset.dl==='1';const o=document.createElement('div');o.className='nvv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<div class="nvv-h"><b>'+esc(n)+'</b><button type="button" class="ghost" data-x>Đóng</button></div>'+(/\.pdf$/i.test(n)?'<iframe title="'+esc(n)+'" src="'+esc(u)+(canDl?'':'#toolbar=0&navpanes=0')+'"></iframe>':'<div class="nvv-m">Định dạng này chưa xem trực tuyến được trong ứng dụng.</div>');
  if(!canDl)o.addEventListener('contextmenu',ev=>ev.preventDefault());
  try{sessionStorage.setItem('qm_nv_ret','1')}catch(_){}
  let closed=false;const done=()=>{if(closed)return;closed=true;try{o._nvpDestroy&&o._nvpDestroy()}catch(_){}o.remove();document.removeEventListener('keydown',k);window.removeEventListener('popstate',pop);try{sessionStorage.removeItem('qm_nv_ret')}catch(_){}};
  const pop=()=>done();const close=()=>{if(closed)return;const own=history.state&&history.state.nvv;done();if(own){try{history.back()}catch(_){}}};
  const k=ev=>{if(ev.key==='Escape')close()};
  try{history.pushState({nvv:1},'',location.href)}catch(_){}
  window.addEventListener('popstate',pop);
  o.querySelector('[data-x]').onclick=close;document.addEventListener('keydown',k);document.body.appendChild(o);try{if(/\.pdf$/i.test(n)&&window.nvPdfView)window.nvPdfView(o,u,n,canDl)}catch(_){}});
/* Trình đọc: cỡ chữ và nền đọc */
const BG=[['Nền giấy','#fbf8f0','#27303a'],['Nền sepia','#f1e6d0','#3b3226'],['Nền trắng','#ffffff','#1b2230']];
let sc=1,bi=0;try{sc=+localStorage.getItem('qm_rd_scale')||1;bi=+localStorage.getItem('qm_rd_bg')||0}catch(e){}
const root=document.documentElement;
function applyRd(){sc=Math.min(1.6,Math.max(.8,sc));root.style.setProperty('--rd-scale',sc);const b=BG[bi%BG.length];root.style.setProperty('--rd-bg',b[1]);root.style.setProperty('--rd-ink',b[2]);try{localStorage.setItem('qm_rd_scale',sc);localStorage.setItem('qm_rd_bg',bi)}catch(e){}}
applyRd();
const ctl=document.createElement('div');ctl.className='rd-ctl';
ctl.innerHTML='<button type="button" data-a="-" aria-label="Cỡ chữ nhỏ hơn" title="Cỡ chữ nhỏ hơn">A−</button><button type="button" data-a="+" aria-label="Cỡ chữ lớn hơn" title="Cỡ chữ lớn hơn">A+</button><button type="button" data-a="bg" aria-label="Đổi nền đọc" title="Đổi nền đọc">◐</button>';
ctl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='-')sc=Math.round((sc-.1)*10)/10;else if(a==='+')sc=Math.round((sc+.1)*10)/10;else bi=(bi+1)%BG.length;applyRd()});
document.body.appendChild(ctl);
const dv=()=>document.getElementById('docView');
setInterval(()=>{const d=dv();ctl.classList.toggle('on',!!d&&getComputedStyle(d).display!=='none'&&!!d.querySelector('.sd-art'))},600);
})();
