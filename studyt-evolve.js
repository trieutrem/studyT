/* StudyT Aurora V3 — incremental, safe enhancement. Existing StudyT handlers and backend tables are not replaced.
   Local learning data stays per signed-in account on this browser. The optional report/settings tables are documented in SQL. */
(()=>{
'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const root=$('#landingView'),bar=$('#stux-topbar'),newsSource=$('#newsBox');
if(!root||!bar||$('#stnx-notifications'))return;
const ADMIN=/admin\.html/i.test(location.pathname)||/Quản trị/i.test(document.title);
const eye=(x)=>String(x??'').normalize('NFC').trim();
const identity=()=>{try{return typeof me!=='undefined'&&me?.id?String(me.id):null}catch(_){return null}};
const key=()=>`studyt_evolve_v3_${ADMIN?'admin':'student'}_${identity()||'not_signed_in'}`;
const clean=()=>({version:3,updatedAt:0,cloudLastSync:0,notes:[],weak:[],sessions:[],reports:[],goals:{minutes:90},read:[],preferences:{},audit:[]});
let cachedKey='',data=clean();
const uid=()=>identity();
function sync(){let k=key();if(k===cachedKey)return;cachedKey=k;try{const o=JSON.parse(localStorage.getItem(k)||'null');data=o&&typeof o==='object'&&o.version===3?Object.assign(clean(),o):clean()}catch(_){data=clean()}for(const field of ['notes','weak','sessions','reports','read','audit'])if(!Array.isArray(data[field]))data[field]=[];if(!data.goals||typeof data.goals!=='object')data.goals={minutes:90};}
function persist(){if(!uid())return false;data.updatedAt=now();try{localStorage.setItem(key(),JSON.stringify(data));return true}catch(e){toast('Không lưu được dữ liệu. Hãy kiểm tra dung lượng lưu trữ.',true);return false}}
const now=()=>Date.now();
const el=(tag,cls='',value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=String(value);return e};
const button=(label,fn,cls='stnx-btn')=>{const e=el('button',cls,label);e.type='button';e.addEventListener('click',fn);return e};
function toast(message,isError=false){const t=$('#stnx-toast');if(!t)return;t.textContent=message;t.dataset.type=isError?'error':'success';t.hidden=false;clearTimeout(toast._timer);toast._timer=setTimeout(()=>t.hidden=true,4500)}
const localCards=()=>{let o;try{o=JSON.parse(localStorage.getItem('studyt_pro_workspace_v1_student')||'{}')}catch(_){o={}};return Array.isArray(o.cards)?o.cards:[]};
function snapshot(){try{return typeof window.__stuxReadStats==='function'?window.__stuxReadStats():null}catch(_){return null}}


/* I. The bell always opens the actual legacy Bảng tin (#newsBox). News rendering/admin actions stay owned by the old app. */
const bell=bar.querySelector('[data-stux-action="news"]');
const oldPop=$('#stux-news-panel');if(oldPop)oldPop.hidden=true;
const popup=el('section','stnx-notifications');popup.id='stnx-notifications';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Trung tâm thông báo StudyT');
popup.innerHTML=`<div class="stnx-notif-head"><div class="stnx-notif-headline"><span class="stnx-notif-emoji">🔔</span><div><strong>Trung tâm thông báo</strong><small>Bảng tin và cập nhật StudyT</small></div></div><div class="stnx-row"><button type="button" id="stnx-news-refresh" title="Tải lại bảng tin" aria-label="Tải lại bảng tin"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7v5h-5M20 12a8 8 0 1 0-2.3 5.7"/></svg></button><button type="button" id="stnx-news-close" title="Đóng" aria-label="Đóng"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div></div>
 <nav class="stnx-notif-tabs" aria-label="Nhóm thông báo"><button type="button" data-notif="news" class="selected">Bảng tin</button><button type="button" data-notif="personal">Cá nhân</button><button type="button" data-notif="system">Hệ thống</button></nav>
 <div class="stnx-notif-body"><div class="stnx-notif-pane active" data-notif-pane="news"><div id="stnx-news-state" class="stnx-empty" hidden></div><div id="stnx-news-slot"></div></div><div class="stnx-notif-pane" data-notif-pane="personal"></div><div class="stnx-notif-pane" data-notif-pane="system"></div></div><div class="stnx-notif-footer"><span id="stnx-unread" aria-live="polite">Bảng tin StudyT</span><button type="button" id="stnx-mark-read">Đánh dấu đã đọc</button></div>`;
document.body.append(popup);
const newsSlot=$('#stnx-news-slot');if(newsSource)newsSlot.append(newsSource);
if(oldPop)oldPop.querySelector('#stux-news-fallback')?.remove();
let notifTab='news';
const newsItems=()=>newsSource?$$('.news-item',newsSource):[];
const newsIdentity=node=>eye(node.querySelector('h3')?.textContent)+'|'+eye(node.querySelector('.news-d')?.textContent);
function badges(){sync();const items=newsItems();const unseen=items.filter(item=>!data.read.includes(newsIdentity(item))).length;const dot=bell?.querySelector('.stux-indicator');if(dot){dot.hidden=unseen===0;dot.title=unseen+' bản tin chưa đọc'}$('#stnx-unread').textContent=items.length?`${unseen} chưa đọc · ${items.length} bài đăng`:'Bảng tin StudyT';}
function position(){if(popup.hidden||!bell)return;const b=bell.getBoundingClientRect(),width=Math.min(515,innerWidth-20);popup.style.top=Math.min(innerHeight-130,Math.max(62,Math.round(b.bottom+10)))+'px';popup.style.left=Math.round(Math.max(10,Math.min(innerWidth-width-10,b.right-width)))+'px';popup.style.right='auto'}
function newsStatus(){const n=newsItems().length;const state=$('#stnx-news-state');const oldHidden=newsSource?.style.display==='none';const hasText=!!newsSource?.textContent?.trim();state.hidden=n>0||(!oldHidden&&hasText);state.textContent=oldHidden?'Không thể tải Bảng tin từ máy chủ. Kiểm tra kết nối và quyền truy cập rồi thử “↻”.':'Chưa có bài đăng nào trên Bảng tin.';badges()}
function renderNotifTab(tab){notifTab=tab;$$('[data-notif]',popup).forEach(b=>{b.classList.toggle('selected',b.dataset.notif===tab);b.setAttribute('aria-selected',String(b.dataset.notif===tab))});$$('[data-notif-pane]',popup).forEach(p=>p.classList.toggle('active',p.dataset.notifPane===tab));
 if(tab==='news')newsStatus();if(tab==='personal'){sync();const pane=$('[data-notif-pane="personal"]',popup);pane.replaceChildren();const due=data.weak.filter(w=>!w.due||w.due<=now());const late=data.notes.filter(n=>n.review&&n.review<=now());const nc=localCards().filter(c=>!c.due||c.due<=now()).length;const notices=[`${due.length} chủ đề yếu đến hạn ôn`,`${late.length} ghi chú đến hạn xem lại`,`${nc} thẻ ôn tập ST PRO đến hạn`];for(const message of notices){const box=el('div','stnx-personal-note');box.append(el('strong','',message));pane.append(box)}if(!due.length&&!late.length&&!nc)pane.append(el('p','stnx-muted','Bạn chưa có nhiệm vụ ôn tập đến hạn.'))}
 if(tab==='system'){const pane=$('[data-notif-pane="system"]',popup);pane.replaceChildren();const row=(a,b)=>{const e=el('div','stnx-personal-note');e.append(el('strong','',a),el('small','',b));pane.append(e)};row('Kết nối hiện tại',navigator.onLine?'Trình duyệt đang trực tuyến':'Trình duyệt đang ngoại tuyến');row('Lưu dữ liệu cá nhân','Sổ tay nâng cấp đang lưu cục bộ theo tài khoản trên trình duyệt này.');row('Bản tin','Các bản tin lấy từ hệ thống StudyT hiện có; lỗi tải tin không làm mất nội dung đã lưu trên server.')}}
function closeNotif(){popup.hidden=true;bell?.setAttribute('aria-expanded','false');bell?.classList.remove('stux-active')}
function openNotif(){if(!uid()){return}const open=popup.hidden;if(!open){closeNotif();return}popup.hidden=false;bell?.setAttribute('aria-expanded','true');bell?.classList.add('stux-active');renderNotifTab('news');position();}
if(bell){bell.setAttribute('aria-haspopup','dialog');bell.setAttribute('aria-controls','stnx-notifications');bell.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openNotif()});}
window.stuxOpenNews=()=>openNotif();
$$('[data-notif]',popup).forEach(b=>b.addEventListener('click',()=>renderNotifTab(b.dataset.notif)));
$('#stnx-news-close').addEventListener('click',closeNotif);
$('#stnx-mark-read').addEventListener('click',()=>{sync();data.read=[...new Set([...data.read,...newsItems().map(newsIdentity)])].slice(-500);persist();badges();toast('Đã đánh dấu các bản tin hiện có là đã đọc trên thiết bị này.')});
$('#stnx-news-refresh').addEventListener('click',async()=>{const btn=$('#stnx-news-refresh');btn.disabled=true;try{if(typeof loadExams==='function'&&typeof renderHome==='function'){await loadExams();renderHome()}else if(typeof renderHome==='function')renderHome();newsStatus();toast('Đã cập nhật danh sách Bảng tin.')}catch(e){newsStatus();toast('Không thể tải Bảng tin: '+(e.message||'lỗi kết nối'),true)}finally{btn.disabled=false}});
document.addEventListener('pointerdown',e=>{if(!popup.hidden&&!popup.contains(e.target)&&!bell?.contains(e.target))closeNotif()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden){closeNotif();bell?.focus()}});
window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});
if(newsSource){new MutationObserver(()=>{newsStatus()}).observe(newsSource,{childList:true,subtree:false});setTimeout(newsStatus,0)}

window.StudyTEvolve={openNews:openNotif,refresh:badges};
window.addEventListener('online',()=>{if(!popup.hidden)renderNotifTab(notifTab)});window.addEventListener('offline',()=>{if(!popup.hidden)renderNotifTab(notifTab)});
})();
