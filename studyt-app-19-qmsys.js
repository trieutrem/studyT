(()=>{
const APP_VERSION='1.0.0',APP_BUILD='01/11/2026';
const CHANGES=[['1.0.0','Thêm mục Hệ thống & hỗ trợ: ngôn ngữ, múi giờ, kiểm tra đồng bộ, phiên bản, góp ý, điều khoản.','Icon động đồng bộ cho các tab Cài đặt và logo StudyT ở đầu trang.']];
const IS_ADMIN=/Quản trị/i.test(document.title);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(typeof me!=='undefined'&&me&&me.id)||null;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KEY='qm_sys_v1_device',LAST='qm_sys_lastcheck_v1';
const DEF={lang:'vi',tz:'auto',df:'dmy',h12:false};
let C=Object.assign({},DEF,rd(KEY)||{});
const persist=()=>wr(KEY,C);

/* ---------- ngôn ngữ ---------- */
const EN={
'Giao diện':'Appearance','Tài khoản':'Account','Học tập':'Study','Thông báo':'Notifications','Dữ liệu':'Data','Riêng tư':'Privacy','Hệ thống & hỗ trợ':'System & support',
'Cài đặt':'Settings','Tùy chỉnh giao diện, tài khoản và cách học của bạn.':'Customize your appearance, account and study habits.','Tùy chỉnh giao diện, tài khoản của bạn.':'Customize your appearance and account.','Tùy chỉnh giao diện, tài khoản':'Customize your appearance, account','và cách học':'and study habits','của bạn.':'.',
'Ngôn ngữ giao diện':'Interface language','Chọn ngôn ngữ hiển thị cho toàn bộ ứng dụng.':'Choose the display language for the whole app.',
'Ngôn ngữ':'Language','Múi giờ và định dạng ngày giờ':'Time zone and date format','Áp dụng cho mọi ngày giờ hiển thị trong ứng dụng trên thiết bị này.':'Applies to every date and time shown in the app on this device.',
'Múi giờ':'Time zone','Thiết bị đang dùng':'Device time zone','Định dạng ngày':'Date format','Định dạng giờ':'Time format','24 giờ':'24-hour','12 giờ (AM/PM)':'12-hour (AM/PM)','Xem trước':'Preview',
'Tự động (theo thiết bị)':'Automatic (device)','Ngày/Tháng/Năm':'Day/Month/Year','Tháng/Ngày/Năm':'Month/Day/Year','Năm-Tháng-Ngày':'Year-Month-Day',
'Trạng thái đồng bộ dữ liệu':'Data sync status','Kiểm tra kết nối tới máy chủ và dữ liệu lưu trên trình duyệt này.':'Check the connection to the server and the data stored in this browser.',
'Kết nối mạng':'Network','Đang trực tuyến':'Online','Ngoại tuyến':'Offline','Phiên đăng nhập':'Login session','Còn hiệu lực':'Active','Hết hạn hoặc chưa đăng nhập':'Expired or signed out',
'Máy chủ dữ liệu':'Data server','Kết nối tốt':'Connected','Lỗi kết nối':'Connection error','Dữ liệu trên trình duyệt':'Data in this browser','mục':'items',
'Lần kiểm tra gần nhất':'Last check','Chưa kiểm tra':'Not checked yet','Kiểm tra ngay':'Check now','Đang kiểm tra…':'Checking…','Đã đồng bộ':'In sync','Cần chú ý':'Needs attention',
'Dữ liệu tài khoản, điểm thi nằm trên máy chủ; dữ liệu luyện tập nằm trên trình duyệt này nên hãy xuất sao lưu ở tab Dữ liệu.':'Account data and exam scores live on the server; practice data lives in this browser, so export a backup in the Data tab.',
'Phiên bản':'Version','Phiên bản ứng dụng':'App version','Ngày phát hành':'Release date','Thiết bị và trình duyệt':'Device and browser','Kiểm tra bản cập nhật':'Check for updates','Tải lại bản mới nhất':'Reload latest version',
'Đang là bản mới nhất.':'You are on the latest version.','Có bản mới':'New version available','Không kiểm tra được bản cập nhật.':'Could not check for updates.','Có gì mới':'What’s new',
'Hướng dẫn sử dụng':'User guide','Báo lỗi và gửi góp ý':'Report a bug and send feedback','Loại':'Type','Báo lỗi':'Bug report','Góp ý':'Feedback','Nội dung':'Message',
'Mô tả chi tiết (các bước tái hiện lỗi hoặc ý tưởng của bạn)…':'Describe in detail (steps to reproduce, or your idea)…','Đính kèm thông tin thiết bị và phiên bản':'Attach device and version info','Gửi':'Send','Sao chép nội dung':'Copy text',
'Hãy nhập ít nhất 10 ký tự.':'Please enter at least 10 characters.','Đã gửi. Cảm ơn bạn!':'Sent. Thank you!','Đã sao chép.':'Copied.','Không sao chép được.':'Could not copy.',
'Chưa bật nhận góp ý trên máy chủ. Hãy sao chép nội dung và gửi cho quản trị viên.':'Feedback is not enabled on the server yet. Copy the text and send it to the administrator.',
'Điều khoản và quyền riêng tư':'Terms and privacy','Điều khoản sử dụng':'Terms of use','Chính sách quyền riêng tư':'Privacy policy','Đọc':'Read','Đóng':'Close',
'Góp ý đã nhận':'Received feedback','Tải danh sách':'Load list','Xóa':'Delete','Chưa có góp ý nào.':'No feedback yet.','Đã lưu.':'Saved.'
};
const t=s=>C.lang==='en'&&EN[s]?EN[s]:s;
document.documentElement.lang=C.lang;

/* ---------- múi giờ & định dạng ngày: áp dụng cho toàn app ---------- */
const TZS=[['auto','Tự động (theo thiết bị)'],['Asia/Ho_Chi_Minh','Việt Nam (UTC+7)'],['Asia/Bangkok','Bangkok (UTC+7)'],['Asia/Singapore','Singapore (UTC+8)'],['Asia/Tokyo','Tokyo (UTC+9)'],['Asia/Seoul','Seoul (UTC+9)'],['Australia/Sydney','Sydney'],['Europe/London','London'],['Europe/Paris','Paris'],['America/New_York','New York'],['America/Los_Angeles','Los Angeles'],['UTC','UTC']];
const devTz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'—'}catch(e){return'—'}};
const active=()=>C.tz!=='auto'||C.df!=='dmy'||C.h12;
const pad=n=>String(n).padStart(2,'0');
const dtf={};
function partsOf(d){const k=C.tz;if(!dtf[k])dtf[k]=new Intl.DateTimeFormat('en-GB',{timeZone:k==='auto'?undefined:k,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});const P={};dtf[k].formatToParts(d).forEach(p=>{P[p.type]=p.value});return P}
function build(d,f){
 const P=partsOf(d),out=[];
 if(f.date){const m={d:f.day?P.day:null,m:f.month?P.month:null,y:f.year?P.year:null};
  const ord=C.df==='mdy'?['m','d','y']:C.df==='ymd'?['y','m','d']:['d','m','y'];
  out.push(ord.map(k=>m[k]).filter(Boolean).join(C.df==='ymd'?'-':'/'))}
 if(f.time){const h=+P.hour;let s;
  if(C.h12)s=pad(h%12||12)+':'+P.minute+(f.sec?':'+P.second:'')+' '+(h<12?'AM':'PM');
  else s=P.hour+':'+P.minute+(f.sec?':'+P.second:'');
  out.push(s)}
 return out.join(' ')}
const nat={s:Date.prototype.toLocaleString,d:Date.prototype.toLocaleDateString,t:Date.prototype.toLocaleTimeString};
function wrap(kind){return function(loc,o){
 const orig=nat[kind];
 try{
  if(!active()||isNaN(this)||(loc!==undefined&&!/^vi(-VN)?$/.test(loc))||(o&&o.timeZone))return orig.apply(this,arguments);
  o=o||{};
  const tzo=C.tz!=='auto'?{timeZone:C.tz}:{};
  if(o.month==='long'||o.month==='short'||o.weekday||o.era||o.timeZoneName||o.fractionalSecondDigits||o.dateStyle==='full'||o.dateStyle==='long'||o.dateStyle==='medium')return orig.call(this,loc,Object.assign({},o,tzo));
  let f;
  if(o.dateStyle||o.timeStyle)f={date:!!o.dateStyle,time:!!o.timeStyle,day:1,month:1,year:1,sec:o.timeStyle==='medium'||o.timeStyle==='long'};
  else{const h=k=>o[k]!==undefined,hd=h('day')||h('month')||h('year'),ht=h('hour')||h('minute')||h('second');
   if(hd||ht)f={date:hd,time:ht,day:h('day'),month:h('month'),year:h('year'),sec:h('second')};
   else f={date:kind!=='t',time:kind!=='d',day:1,month:1,year:1,sec:true}}
  return build(this,f)||orig.apply(this,arguments);
 }catch(e){return orig.apply(this,arguments)}}}
Date.prototype.toLocaleString=wrap('s');Date.prototype.toLocaleDateString=wrap('d');Date.prototype.toLocaleTimeString=wrap('t');

/* ---------- trạng thái ---------- */
const SY={res:rd(LAST),busy:false,upd:null,fb:{kind:'bug',msg:'',dev:true},fbList:null};
const box=()=>document.querySelector('.home-pane.on #syFeedbackBox')||document.getElementById('syBox');
const hasSb=()=>typeof sb!=='undefined'&&sb;
const fdt=ts=>ts?new Date(ts).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('Hết thời gian chờ')),ms))]);
function localStats(){let n=0,c=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('qm_')===0){n++;c+=k.length+(localStorage.getItem(k)||'').length}}}catch(e){}return{n,kb:Math.round(c*2/1024)}}
async function check(){
 if(SY.busy)return;SY.busy=true;paint();
 const r={at:Date.now(),net:navigator.onLine,sess:null,srv:null};
 if(hasSb()){
  try{const g=await withTimeout(sb.auth.getSession(),8000);const s=g&&g.data&&g.data.session;r.sess=s?{exp:(s.expires_at||0)*1000}:null}catch(e){r.sess=null}
  const t0=performance.now();
  try{const id=uid();const q=id?sb.from('profiles').select('id').eq('id',id).limit(1):sb.from('profiles').select('id').limit(1);const x=await withTimeout(q,8000);r.srv=x&&x.error?{err:x.error.message}:{ms:Math.round(performance.now()-t0)}}catch(e){r.srv={err:e.message||'Lỗi'}}
 }else r.srv={err:'Chưa cấu hình máy chủ'};
 r.local=localStats();
 r.ok=r.net&&!!r.sess&&r.srv&&!r.srv.err;
 SY.res=r;SY.busy=false;wr(LAST,r);paint();
}
async function checkUpdate(){
 SY.upd={busy:true};paint();
 try{const res=await withTimeout(fetch(location.href.split('#')[0],{cache:'no-store'}),10000);if(!res.ok)throw new Error('HTTP '+res.status);
  const tx=await res.text(),m=tx.match(/APP_VERSION\s*=\s*'([^']+)'/);
  SY.upd=!m?{err:1}:m[1]===APP_VERSION?{ok:1}:{nv:m[1]}}
 catch(e){SY.upd={err:1}}
 paint();
}
const deviceInfo=()=>{const n=navigator;return'Phiên bản '+APP_VERSION+' · '+(n.userAgent||'')+' · '+screen.width+'×'+screen.height+' · '+devTz()+' · '+(n.language||'')};

/* ---------- giao diện ---------- */
const R=(ti,d,c,cls)=>`<div class="st-row"><div class="st-rt"><b>${ti}</b>${d?`<small>${d}</small>`:''}</div><div class="st-rc ${cls||''}">${c}</div></div>`;
const seg=(k,opts,v)=>`<div class="st-seg" role="radiogroup" data-sysseg="${k}">${opts.map(o=>`<button type="button" role="radio" aria-checked="${String(o[0])===String(v)}" class="${String(o[0])===String(v)?'on':''}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
const preview=()=>{const d=new Date(2026,10,1,15,5,9);return d.toLocaleString('vi-VN')};
const GUIDE=[
 ['start','Bắt đầu','<ol><li>Đăng nhập bằng tên đăng nhập và mật khẩu của bạn.</li><li>Ở thanh bên chọn <b>Bài ôn</b>, <b>Tự ôn từ file</b> hoặc <b>Kỳ thi</b> để bắt đầu học.</li><li>Mở <b>Cài đặt</b> (cuối thanh bên) để đổi giao diện, màu, cỡ chữ và mục tiêu học.</li></ol>'],
 ['book','Luyện tập và thi thử','<ul><li><b>Bài ôn</b>: làm câu hỏi theo chương, năm hoặc bộ đề, câu sai được ghi lại để ôn lại.</li><li><b>Tự ôn từ file</b>: nạp tệp câu hỏi của bạn để tự luyện.</li><li><b>Kỳ thi</b>: làm bài theo thời gian, nộp bài để xem điểm và đáp án.</li></ul>'],
 ['backup','Sao lưu và chuyển dữ liệu','<ul><li>Dữ liệu luyện tập lưu trên trình duyệt này, nên hãy xuất sao lưu định kỳ ở <b>Cài đặt → Dữ liệu</b>.</li><li>Khi đổi máy, nhập tệp sao lưu vào cùng mục đó để khôi phục.</li></ul>'],
 ['bell','Thông báo và nhắc nhở','<ul><li>Bật nhắc học và thông báo ở <b>Cài đặt → Thông báo</b>.</li><li>Nếu trình duyệt chặn, hãy cho phép thông báo trong cài đặt trang web.</li></ul>'],
 ['lock','Mật khẩu và đăng nhập','<ul><li>Đổi mật khẩu ở <b>Cài đặt → Tài khoản</b>; cần nhập mật khẩu hiện tại.</li><li>Nếu nghi ngờ bị lộ, dùng <b>Đăng xuất mọi nơi</b> rồi đổi mật khẩu.</li><li>Quên mật khẩu: liên hệ quản trị viên để được hỗ trợ.</li></ul>']
];
function guideHtml(){return GUIDE.map(g=>`<details><summary>${window.StudyTUI.icon(g[0])}${esc(g[1])}</summary><div class="sy-gb">${g[2]}</div></details>`).join('')}
function fbListHtml(){
 const L=SY.fbList;if(L==null)return '';if(L.err)return `<p class="st-sub">${esc(L.err)}</p>`;
 if(!L.rows.length)return `<p class="st-sub">${t('Chưa có góp ý nào.')}</p>`;
 return `<div class="sy-list">${L.rows.map(x=>`<div class="sy-item"><b>${x.kind==='bug'?'🐞 '+t('Báo lỗi'):'💡 '+t('Góp ý')}</b> · ${esc(fdt(x.created_at))} · v${esc(x.app_version||'?')}<div style="margin-top:4px;white-space:pre-wrap">${esc(x.message)}</div>${x.device?`<small>${esc(x.device)}</small>`:''}<div style="margin-top:6px"><button type="button" class="ghost" data-sydel="${esc(x.id)}">${t('Xóa')}</button></div></div>`).join('')}</div>`}
function statusRow(){
 const r=SY.res;
 if(SY.busy)return R(t('Kết nối mạng'),'','<span class="sy-spin" aria-hidden="true"></span> '+t('Đang kiểm tra…'));
 if(!r)return R(t('Lần kiểm tra gần nhất'),'',`<span class="sy-b">${t('Chưa kiểm tra')}</span>`);
 const b=(ok,a,c)=>`<span class="sy-b ${ok?'ok':'bad'}">${ok?a:c}</span>`;
 const srv=r.srv&&!r.srv.err?`<span class="sy-b ok">${t('Kết nối tốt')} · ${r.srv.ms} ms</span>`:`<span class="sy-b bad">${t('Lỗi kết nối')}</span>`;
 const sessTxt=r.sess&&r.sess.exp?` <small style="color:var(--muted)">(${esc(fdt(r.sess.exp))})</small>`:'';
 return R(t('Kết nối mạng'),'',b(r.net,t('Đang trực tuyến'),t('Ngoại tuyến')))
 +R(t('Phiên đăng nhập'),'',b(!!r.sess,t('Còn hiệu lực'),t('Hết hạn hoặc chưa đăng nhập'))+sessTxt)
 +R(t('Máy chủ dữ liệu'),r.srv&&r.srv.err?esc(r.srv.err):'',srv)
 +R(t('Dữ liệu trên trình duyệt'),'',`<b>${r.local.n}</b> ${t('mục')} · ~${r.local.kb} KB`)
 +R(t('Lần kiểm tra gần nhất'),'',esc(fdt(r.at))+' '+`<span class="sy-b ${r.ok?'ok':'warn'}">${r.ok?t('Đã đồng bộ'):t('Cần chú ý')}</span>`)}
function html(){
 const u=SY.upd;
 const updTxt=!u?'':u.busy?'<span class="sy-spin" aria-hidden="true"></span>':u.ok?`<span class="sy-b ok">${t('Đang là bản mới nhất.')}</span>`:u.nv?`<span class="sy-b warn">${t('Có bản mới')} ${esc(u.nv)}</span>`:`<span class="sy-b bad">${t('Không kiểm tra được bản cập nhật.')}</span>`;
 return `<div class="st-note" id="syNote"></div>
 <div class="st-card"><h3>${t('Ngôn ngữ giao diện')}</h3><p class="st-sub">${t('Chọn ngôn ngữ hiển thị cho toàn bộ ứng dụng.')}</p>
 ${R(t('Ngôn ngữ'),'',seg('lang',[['vi','🇻🇳 Tiếng Việt'],['en','🇬🇧 English']],C.lang))}</div>
 <div class="st-card"><h3>${t('Múi giờ và định dạng ngày giờ')}</h3><p class="st-sub">${t('Áp dụng cho mọi ngày giờ hiển thị trong ứng dụng trên thiết bị này.')}</p>
 ${R(t('Múi giờ'),t('Thiết bị đang dùng')+': <b>'+esc(devTz())+'</b>',`<select id="syTz" aria-label="${t('Múi giờ')}">${TZS.map(z=>`<option value="${z[0]}" ${C.tz===z[0]?'selected':''}>${z[0]==='auto'?t(z[1]):esc(z[1])}</option>`).join('')}</select>`)}
 ${R(t('Định dạng ngày'),'',seg('df',[['dmy',t('Ngày/Tháng/Năm')],['mdy',t('Tháng/Ngày/Năm')],['ymd',t('Năm-Tháng-Ngày')]],C.df))}
 ${R(t('Định dạng giờ'),'',seg('h12',[['0',t('24 giờ')],['1',t('12 giờ (AM/PM)')]],C.h12?'1':'0'))}
 ${R(t('Xem trước'),'',`<span class="sy-prev" id="syPrev">${esc(preview())}</span>`)}</div>
 <div class="st-card"><h3>${t('Trạng thái đồng bộ dữ liệu')}</h3><p class="st-sub">${t('Kiểm tra kết nối tới máy chủ và dữ liệu lưu trên trình duyệt này.')}</p>
 ${statusRow()}
 ${R('',t('Dữ liệu tài khoản, điểm thi nằm trên máy chủ; dữ liệu luyện tập nằm trên trình duyệt này nên hãy xuất sao lưu ở tab Dữ liệu.'),`<button type="button" class="primary" id="syCheck" ${SY.busy?'disabled':''}>${SY.busy?t('Đang kiểm tra…'):t('Kiểm tra ngay')}</button>`)}</div>
 <div class="st-card"><h3>${t('Phiên bản')}</h3>
 ${R(t('Phiên bản ứng dụng'),'',`<b>StudyT v${APP_VERSION}</b>`)}
 ${R(t('Ngày phát hành'),'',esc(APP_BUILD))}
 ${R(t('Thiết bị và trình duyệt'),esc(navigator.userAgent.slice(0,140)),'')}
 ${R(t('Kiểm tra bản cập nhật'),'',`${updTxt}<button type="button" class="secondary" id="syUpd" ${u&&u.busy?'disabled':''}>${t('Kiểm tra bản cập nhật')}</button><button type="button" class="ghost" id="syReload">${t('Tải lại bản mới nhất')}</button>`)}
 ${R(t('Có gì mới'),CHANGES.map(c=>'<b>v'+c[0]+'</b><br>'+c.slice(1).map(esc).join('<br>')).join('<br>'),'')}</div>
 <div class="st-card sy-guide"><h3>${t('Hướng dẫn sử dụng')}</h3><p class="st-sub" style="margin-bottom:6px">${C.lang==='en'?'Tap a topic to expand.':'Nhấn vào từng mục để xem chi tiết.'}</p>${guideHtml()}</div>
 <div class="st-card"><h3>${t('Điều khoản và quyền riêng tư')}</h3>
 ${R('📄 '+t('Điều khoản sử dụng'),'',`<button type="button" class="secondary" data-sylaw="terms">${t('Đọc')}</button>`)}
 ${R('🛡️ '+t('Chính sách quyền riêng tư'),'',`<button type="button" class="secondary" data-sylaw="privacy">${t('Đọc')}</button>`)}</div>`}
function feedbackHtml(){
 const f=SY.fb;
 return `<p id="syNote" class="st-note" role="status"></p> <div class="st-card"><h3>${t('Báo cáo & Góp ý')}</h3>
 <div class="sy-fb"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>${t('Loại')}</b>${seg('fbk',[['bug',window.StudyTUI.icon('bug')+t('Báo lỗi')],['idea',window.StudyTUI.icon('idea')+t('Góp ý')]],f.kind)}</div>
 <textarea id="syMsg" maxlength="2000" placeholder="${esc(t('Mô tả chi tiết (các bước tái hiện lỗi hoặc ý tưởng của bạn)…'))}" aria-label="${t('Nội dung')}">${esc(f.msg)}</textarea>
 <label class="sy-chk"><input type="checkbox" id="syDev" ${f.dev?'checked':''}> ${t('Đính kèm thông tin thiết bị và phiên bản')}</label>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="primary" id="syFbSend">${t('Gửi')}</button><button type="button" class="ghost" id="syFbCopy">${t('Sao chép nội dung')}</button></div></div>
 ${IS_ADMIN?`<div style="border-top:1px solid var(--line);padding:14px 0"><b>${t('Góp ý đã nhận')}</b> <button type="button" class="ghost" id="syFbLoad" style="margin-left:8px">${t('Tải danh sách')}</button>${fbListHtml()}</div>`:''}</div>
`;
}
function paint(){
 const b=box();if(!b)return;
 const ta=document.getElementById('syMsg');if(ta)SY.fb.msg=ta.value;
 const dv=document.getElementById('syDev');if(dv)SY.fb.dev=dv.checked;
 const open=[...b.querySelectorAll('.sy-guide details')].map(d=>d.open);
 b.innerHTML=b.id==='syFeedbackBox'?feedbackHtml():html();
 b.querySelectorAll('.sy-guide details').forEach((d,i)=>{if(open[i])d.open=true});
}
function note(m,err){const n=box()?.querySelector('#syNote');if(!n)return;n.textContent=m;n.className='st-note show '+(err?'err':'ok');n.setAttribute('role',err?'alert':'status');clearTimeout(note.h);note.h=setTimeout(()=>{n.className='st-note'},4500)}

/* ---------- điều khoản & chính sách ---------- */
const LAW={
 terms:{vi:['Điều khoản sử dụng','<h4>1. Chấp nhận điều khoản</h4><p>Khi tạo tài khoản hoặc sử dụng StudyT, bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, vui lòng ngừng sử dụng.</p><h4>2. Tài khoản</h4><ul><li>Bạn chịu trách nhiệm giữ bí mật mật khẩu và mọi hoạt động dưới tài khoản của mình.</li><li>Thông tin đăng ký cần chính xác; không mạo danh người khác.</li></ul><h4>3. Sử dụng hợp lệ</h4><ul><li>Không gian lận trong kỳ thi, không chia sẻ đề hoặc đáp án khi chưa được phép.</li><li>Không tấn công, dò quét, làm quá tải hệ thống hoặc truy cập trái phép dữ liệu của người khác.</li><li>Không tải lên nội dung vi phạm pháp luật hoặc quyền sở hữu trí tuệ.</li></ul><h4>4. Nội dung học tập</h4><p>Câu hỏi, tài liệu do bạn nạp vẫn thuộc về bạn hoặc chủ sở hữu hợp pháp. Bạn cam kết có quyền sử dụng chúng.</p><h4>5. Giới hạn trách nhiệm</h4><p>Dịch vụ được cung cấp “nguyên trạng” nhằm hỗ trợ ôn tập; điểm và kết quả chỉ mang tính tham khảo. Chúng tôi cố gắng duy trì hoạt động ổn định nhưng không đảm bảo không gián đoạn. Hãy sao lưu dữ liệu quan trọng.</p><h4>6. Chấm dứt và thay đổi</h4><p>Tài khoản vi phạm có thể bị khóa. Điều khoản có thể được cập nhật; việc tiếp tục sử dụng nghĩa là bạn chấp nhận bản mới.</p>'],
  en:['Terms of use','<h4>1. Acceptance</h4><p>By creating an account or using StudyT you agree to these terms. If you do not agree, please stop using the service.</p><h4>2. Account</h4><ul><li>You are responsible for keeping your password secret and for all activity under your account.</li><li>Provide accurate information and do not impersonate others.</li></ul><h4>3. Acceptable use</h4><ul><li>No cheating in exams and no sharing of questions or answers without permission.</li><li>No attacking, scanning or overloading the system, and no unauthorized access to others’ data.</li><li>No uploading unlawful or infringing content.</li></ul><h4>4. Study content</h4><p>Questions and documents you upload remain yours or their lawful owner’s. You confirm you have the right to use them.</p><h4>5. Limitation of liability</h4><p>The service is provided “as is” to support revision; scores are for reference only and uninterrupted operation is not guaranteed. Please back up important data.</p><h4>6. Termination and changes</h4><p>Accounts that violate these terms may be suspended. Terms may be updated; continuing to use the service means you accept the new version.</p>']},
 privacy:{vi:['Chính sách quyền riêng tư','<h4>1. Dữ liệu chúng tôi lưu</h4><ul><li><b>Trên máy chủ:</b> tên đăng nhập, tên hiển thị, kết quả thi, nhiệm vụ và dữ liệu nhóm học tập bạn tham gia.</li><li><b>Trên trình duyệt của bạn:</b> bộ câu hỏi đã nạp, câu sai, GPA, kế hoạch ôn, cài đặt và ảnh đại diện.</li></ul><h4>2. Mục đích sử dụng</h4><p>Chỉ dùng để vận hành tính năng học tập: đăng nhập, chấm điểm, bảng xếp hạng, nhắc học và đồng bộ trong nhóm. Chúng tôi không bán dữ liệu cá nhân.</p><h4>3. Chia sẻ</h4><ul><li>Quản trị viên kỳ thi xem được kết quả bài thi của kỳ thi họ quản lý.</li><li>Nhóm trưởng xem được thông tin bạn tự nhập khi tham gia nhóm và các tệp bạn nộp.</li></ul><h4>4. Bảo mật</h4><p>Kết nối được mã hóa (HTTPS), mật khẩu không lưu dạng văn bản thô. Thao tác nhạy cảm yêu cầu nhập lại mật khẩu. Không phương thức nào an toàn tuyệt đối.</p><h4>5. Quyền của bạn</h4><ul><li>Xuất hoặc xóa dữ liệu trên trình duyệt ở <b>Cài đặt → Dữ liệu</b>.</li><li>Rời nhóm, xóa bài đã nộp hoặc xóa tài khoản ở <b>Cài đặt → Riêng tư / Tài khoản</b>.</li></ul><h4>6. Liên hệ</h4><p>Mọi thắc mắc về quyền riêng tư, hãy gửi qua mục Báo lỗi và góp ý hoặc liên hệ quản trị viên.</p>'],
  en:['Privacy policy','<h4>1. Data we store</h4><ul><li><b>On the server:</b> username, display name, exam results, tasks and study-group data you take part in.</li><li><b>In your browser:</b> imported question sets, wrong answers, GPA, revision plans, settings and avatar.</li></ul><h4>2. Purpose</h4><p>Used only to run study features: sign-in, grading, leaderboards, reminders and group sync. We do not sell personal data.</p><h4>3. Sharing</h4><ul><li>Exam administrators can see results of the exams they manage.</li><li>Group leaders can see the details you enter when joining and the files you submit.</li></ul><h4>4. Security</h4><p>Connections are encrypted (HTTPS) and passwords are not stored in plain text. Sensitive actions require your password again. No method is perfectly secure.</p><h4>5. Your rights</h4><ul><li>Export or delete browser data in <b>Settings → Data</b>.</li><li>Leave groups, delete submissions or delete your account in <b>Settings → Privacy / Account</b>.</li></ul><h4>6. Contact</h4><p>For privacy questions use Report a bug and send feedback, or contact the administrator.</p>']}
};
let lastFocus=null;
function openLaw(k){
 const d=LAW[k][C.lang==='en'?'en':'vi'];lastFocus=document.activeElement;
 const o=document.createElement('div');o.className='sy-ov';o.id='syLaw';
 o.innerHTML=`<div class="sy-md" role="dialog" aria-modal="true" aria-label="${esc(d[0])}"><h3>${esc(d[0])}</h3><p>${C.lang==='en'?'Last updated':'Cập nhật'}: ${APP_BUILD}</p>${d[1]}<div class="sy-ft"><button type="button" class="primary" id="syLawX">${t('Đóng')}</button></div></div>`;
 const close=()=>{o.remove();document.removeEventListener('keydown',esck);if(lastFocus&&lastFocus.focus)lastFocus.focus()};
 const esck=e=>{if(e.key==='Escape')close()};
 o.addEventListener('mousedown',e=>{if(e.target===o)close()});
 o.querySelector('#syLawX').onclick=close;document.addEventListener('keydown',esck);
 document.body.appendChild(o);o.querySelector('#syLawX').focus();
}

/* ---------- góp ý ---------- */
async function sendFb(){
 const ta=document.getElementById('syMsg'),dv=document.getElementById('syDev');SY.fb.msg=ta.value;SY.fb.dev=dv.checked;
 const msg=ta.value.trim();
 if(msg.length<10){note(t('Hãy nhập ít nhất 10 ký tự.'),1);return}
 const btn=document.getElementById('syFbSend');btn.disabled=true;
 try{
  if(!hasSb()||!uid())throw new Error('nosb');
  const x=await withTimeout(sb.from('feedback').insert({user_id:uid(),kind:SY.fb.kind,message:msg,device:SY.fb.dev?deviceInfo():null,app_version:APP_VERSION}),10000);
  if(x.error)throw x.error;
  SY.fb.msg='';paint();note(t('Đã gửi. Cảm ơn bạn!'));
 }catch(e){btn.disabled=false;note(t('Chưa bật nhận góp ý trên máy chủ. Hãy sao chép nội dung và gửi cho quản trị viên.'),1)}
}
async function copyFb(){
 const ta=document.getElementById('syMsg'),dv=document.getElementById('syDev');
 const txt=(SY.fb.kind==='bug'?'[Báo lỗi] ':'[Góp ý] ')+ta.value.trim()+(dv.checked?'\n\n'+deviceInfo():'');
 try{await navigator.clipboard.writeText(txt);note(t('Đã sao chép.'))}catch(e){try{ta.select();document.execCommand('copy');note(t('Đã sao chép.'))}catch(x){note(t('Không sao chép được.'),1)}}
}
async function loadFbList(){
 try{const x=await withTimeout(sb.from('feedback').select('id,kind,message,device,app_version,created_at').order('created_at',{ascending:false}).limit(30),10000);
  SY.fbList=x.error?{err:x.error.message}:{rows:x.data||[]}}catch(e){SY.fbList={err:e.message||'Lỗi'}}
 paint();
}

/* ---------- sự kiện ---------- */
document.addEventListener('click',async e=>{
 const b=box();if(!b)return;const tg=e.target.closest('button');if(!tg||!b.contains(tg))return;
 const sg=tg.closest('[data-sysseg]');
 if(sg){const k=sg.dataset.sysseg,v=tg.dataset.v;
  if(k==='fbk'){SY.fb.kind=v;paint();return}
  if(k==='lang'){C.lang=v;persist();document.documentElement.lang=v;if(window.qmSys&&window.qmSys.refresh)window.qmSys.refresh();else paint();note(t('Đã lưu.'));return}
  if(k==='df'){C.df=v;persist()}
  if(k==='h12'){C.h12=v==='1';persist()}
  paint();note(t('Đã lưu.'));return}
 if(tg.id==='syCheck'){check();return}
 if(tg.id==='syUpd'){checkUpdate();return}
 if(tg.id==='syReload'){const u=new URL(location.href);u.searchParams.set('_v',Date.now());location.replace(u.toString());return}
 if(tg.id==='syFbSend'){sendFb();return}
 if(tg.id==='syFbCopy'){copyFb();return}
 if(tg.id==='syFbLoad'){loadFbList();return}
 if(tg.dataset.sylaw){openLaw(tg.dataset.sylaw);return}
 if(tg.dataset.sydel){if(!confirm('Xóa góp ý này?'))return;const x=await sb.from('feedback').delete().eq('id',tg.dataset.sydel);if(x.error){note(x.error.message,1);return}loadFbList()}
});
document.addEventListener('change',e=>{
 const b=box();if(!b||!b.contains(e.target))return;
 if(e.target.id==='syTz'){C.tz=e.target.value;persist();paint();note(t('Đã lưu.'))}
});

window.qmSys={
 version:APP_VERSION,t,
 mountFeedback(){paint();},
 setLanguage(v){if(!['vi','en'].includes(v))return;C.lang=v;persist();document.documentElement.lang=v;window.qmI18n?.sync();if(window.qmSys?.refresh)window.qmSys.refresh();},
 mount(){SY.upd=null;paint();if(!SY.busy)check()},
 refresh:null,
 tab(key,label){const ICO={look:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',acct:'<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',study:'<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',notif:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',data:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',priv:'<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',subj:'<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/>',tools:'<path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10M20 18h0"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',sys:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><path d="M12 17h.01"/>'};return `<span class="st-ico ico-${key}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICO[key]||'<circle cx="12" cy="12" r="2"/>'}</svg></span><span>${esc(t(label))}</span>`},
 cfg:()=>Object.assign({},C)
};
})();
