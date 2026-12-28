/* ===== PHÒNG THI NGHIÊM NGẶT + ICON 3D ===== */
window.chNm=n=>String(n||'').replace(/\.[a-z0-9]+$/i,'').trim()||'Chung';
(()=>{
/* ---------- 1. BỘ ICON 3D (sprite SVG) ---------- */
const G={gB:['#8ec5ff','#2e5ce6'],gG:['#7df0c0','#059669'],gY:['#ffe58a','#f59e0b'],gR:['#ff9aa8','#e11d48'],gP:['#cdb2ff','#7c3aed'],gO:['#ffc98a','#ea580c'],gT:['#7bf0ff','#0891b2'],gW:['#ffffff','#cfd8e6'],gK:['#a9b6c8','#4b5a70']};
const defs='<defs>'+Object.entries(G).map(([k,[a,b]])=>`<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')+'</defs>';
const gloss='<ellipse cx="9" cy="6" rx="5" ry="2.4" fill="#fff" opacity=".3"/>';
const S={
home:'<path d="M4.5 11 12 4l7.5 7v8.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5z" fill="url(#gY)"/><path d="M2.5 11.5 12 2.8l9.5 8.7-1.3 1.4L12 5.5 3.8 12.9z" fill="url(#gR)"/><rect x="10" y="13.5" width="4" height="7.5" rx="1" fill="url(#gB)"/>',
books:'<rect x="2.5" y="4" width="5.2" height="16.5" rx="1.3" fill="url(#gB)"/><rect x="8.6" y="2.5" width="5.2" height="18" rx="1.3" fill="url(#gG)"/><path d="M15.2 6.3l4.6-1.2 3 12.8-4.6 1.2z" fill="url(#gO)"/><rect x="3.6" y="6" width="3" height="1.6" rx=".8" fill="#fff" opacity=".7"/><rect x="9.7" y="4.6" width="3" height="1.6" rx=".8" fill="#fff" opacity=".7"/>',
note:'<rect x="3.5" y="3" width="14" height="18" rx="2.2" fill="url(#gW)" stroke="#9fb0c8" stroke-width=".8"/><path d="M6.5 8h8M6.5 11.5h8M6.5 15h5" stroke="#6b7fa6" stroke-width="1.4" stroke-linecap="round"/><g transform="rotate(38 17.5 16)"><rect x="15.8" y="8" width="3.4" height="10" rx=".9" fill="url(#gY)"/><path d="M15.8 18h3.4l-1.7 3.4z" fill="#f3d9b1"/><path d="M16.9 20.1h1.2l-.6 1.3z" fill="#475569"/></g>',
up:'<rect x="3" y="14" width="4" height="7" rx="1" fill="url(#gB)"/><rect x="9" y="10" width="4" height="11" rx="1" fill="url(#gG)"/><rect x="15" y="6.5" width="4" height="14.5" rx="1" fill="url(#gY)"/><path d="M3.5 9.5 9 5.2l4 3 7-5" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 3h4v4" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
down:'<rect x="3" y="6" width="4" height="15" rx="1" fill="url(#gO)"/><rect x="9" y="10" width="4" height="11" rx="1" fill="url(#gR)"/><rect x="15" y="14" width="4" height="7" rx="1" fill="url(#gP)"/><path d="M3.5 3.5 9 7.5l4-3 7 4.5" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 10h4V6" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(90 18.5 8)"/>',
bars:'<rect x="3" y="11" width="4.4" height="10" rx="1.2" fill="url(#gP)"/><rect x="9.8" y="4" width="4.4" height="17" rx="1.2" fill="url(#gB)"/><rect x="16.6" y="8" width="4.4" height="13" rx="1.2" fill="url(#gG)"/>',
check:'<circle cx="12" cy="12" r="10" fill="url(#gG)"/><path d="M7 12.5l3.6 3.6L17.2 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+gloss,
tick:'<path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#10b981" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
xmark:'<circle cx="12" cy="12" r="10" fill="url(#gR)"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'+gloss,
warn:'<path d="M12 2.6 22.4 20.4a1.2 1.2 0 0 1-1 1.8H2.6a1.2 1.2 0 0 1-1-1.8z" fill="url(#gY)" stroke="#d97706" stroke-width=".8" stroke-linejoin="round"/><path d="M12 9v5.5" stroke="#7c3a00" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.8" r="1.4" fill="#7c3a00"/>',
siren:'<circle cx="12" cy="12" r="10" fill="url(#gR)"/><path d="M12 6.5v7" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.6" fill="#fff"/>'+gloss,
clock:'<circle cx="12" cy="12" r="10" fill="url(#gT)"/><circle cx="12" cy="12" r="7.6" fill="#fff"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="#0e7490" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
inbox:'<path d="M3 13l3-8h12l3 8v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="url(#gK)"/><path d="M3 13h5.2a3.8 3.8 0 0 0 7.6 0H21v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#e2e8f0"/>',
trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0z" fill="url(#gY)"/><path d="M7 5H3.5v1.5A4 4 0 0 0 7.3 10.5M17 5h3.5v1.5a4 4 0 0 1-3.8 4" fill="none" stroke="#f59e0b" stroke-width="1.8"/><rect x="10.6" y="13.5" width="2.8" height="4" fill="#d97706"/><rect x="7" y="17.5" width="10" height="3.5" rx="1.2" fill="url(#gO)"/><path d="M9 4.5v4.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>',
pin:'<path d="M12 22l-1.3-7h2.6z" fill="url(#gK)"/><path d="M8 3h8l-1 6 3 3.5H6L9 9z" fill="url(#gR)"/>',
openbook:'<path d="M12 6.5C9.6 4.6 6.2 4 2.5 4.6V19c3.7-.6 7.1 0 9.5 1.9z" fill="url(#gW)" stroke="#8aa0c4" stroke-width=".8"/><path d="M12 6.5c2.4-1.9 5.8-2.5 9.5-1.9V19c-3.7-.6-7.1 0-9.5 1.9z" fill="url(#gB)"/><path d="M5 8.5c2-.3 4 0 5.5.9M5 11.5c2-.3 4 0 5.5.9" stroke="#8aa0c4" stroke-width="1" fill="none"/>',
pencil:'<g transform="rotate(40 12 12)"><rect x="9.8" y="2" width="4.4" height="14" rx="1" fill="url(#gY)"/><rect x="9.8" y="2" width="4.4" height="3" rx="1" fill="url(#gR)"/><path d="M9.8 16h4.4L12 21z" fill="#f3d9b1"/><path d="M11 19.2h2L12 21z" fill="#475569"/></g>',
cards:'<rect x="3" y="6" width="12" height="15" rx="2" transform="rotate(-12 9 13)" fill="url(#gP)"/><rect x="9" y="3" width="12" height="15" rx="2" transform="rotate(8 15 10)" fill="url(#gW)" stroke="#9fb0c8" stroke-width=".8"/>',
doc:'<rect x="4" y="2.5" width="16" height="19" rx="2.2" fill="url(#gW)" stroke="#9fb0c8" stroke-width=".8"/><path d="M7.5 8h9M7.5 12h9M7.5 16h5.5" stroke="#6b7fa6" stroke-width="1.4" stroke-linecap="round"/><rect x="4" y="2.5" width="16" height="3.4" rx="1.6" fill="url(#gB)"/>',
compass:'<circle cx="12" cy="12" r="10" fill="url(#gT)"/><circle cx="12" cy="12" r="7.5" fill="#fff"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z" fill="url(#gR)"/><path d="M15.8 8.2l-2.2 5.4-3.2-3.2z" fill="#fff" opacity=".4"/>',
key:'<circle cx="8" cy="8" r="5.2" fill="url(#gY)"/><circle cx="6.8" cy="6.8" r="1.8" fill="#fff" opacity=".8"/><path d="M11.8 11.8 21 21M16.5 16.5l2.6-2.6M19 19l2.2-2.2" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>',
ruler:'<g transform="rotate(-45 12 12)"><rect x="1.5" y="8" width="21" height="8" rx="1.6" fill="url(#gY)"/><path d="M5 8v3.5M8.5 8v2.5M12 8v3.5M15.5 8v2.5M19 8v3.5" stroke="#92400e" stroke-width="1.1"/></g>',
search:'<circle cx="10" cy="10" r="6.6" fill="#e0f2fe" stroke="#3b6fe8" stroke-width="3"/><path d="M15 15l6.2 6.2" stroke="#475569" stroke-width="3.4" stroke-linecap="round"/><path d="M6.8 8.6a4 4 0 0 1 3-2.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
flag:'<path d="M5 2v20" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3.5c3-1.6 5 1.4 8.5 0 1.6-.7 3-.6 4.5 0v9c-1.5-.6-2.9-.7-4.5 0-3.5 1.4-5.5-1.6-8.5 0z" fill="url(#gR)"/>',
star:'<path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.8l1.4-6.8L2.2 9.3l6.9-.8z" fill="url(#gY)" stroke="#f59e0b" stroke-width=".7" stroke-linejoin="round"/>',
star0:'<path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.8l1.4-6.8L2.2 9.3l6.9-.8z" fill="url(#gW)" stroke="#94a3b8" stroke-width=".9" stroke-linejoin="round"/>',
refresh:'<path d="M20 12a8 8 0 1 1-2.6-5.9" fill="none" stroke="#3b6fe8" stroke-width="3" stroke-linecap="round"/><path d="M19.8 2.5v5.6h-5.6z" fill="#2e5ce6"/>',
lock:'<path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="#64748b" stroke-width="2.4"/><rect x="4.5" y="10" width="15" height="11.5" rx="2.6" fill="url(#gY)"/><circle cx="12" cy="15" r="1.8" fill="#92400e"/><rect x="11.2" y="15.5" width="1.6" height="3.4" rx=".8" fill="#92400e"/>',
arrL:'<path d="M14.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
arrR:'<path d="M9.5 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
compare:'<path d="M3 8h14" stroke="#3b6fe8" stroke-width="3" stroke-linecap="round"/><path d="M13.5 3.8 18 8l-4.5 4.2z" fill="#2e5ce6"/><path d="M21 16H7" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/><path d="M10.5 11.8 6 16l4.5 4.2z" fill="#ea580c"/>',
play:'<circle cx="12" cy="12" r="10" fill="url(#gG)"/><path d="M10 7.8v8.4l7-4.2z" fill="#fff"/>',
bulb:'<path d="M12 2.5a6.8 6.8 0 0 0-3.8 12.4c.7.6 1 1.3 1 2.1v.5h5.6V17c0-.8.3-1.5 1-2.1A6.8 6.8 0 0 0 12 2.5z" fill="url(#gY)"/><rect x="9.4" y="18.6" width="5.2" height="2.2" rx="1" fill="#94a3b8"/><rect x="10.2" y="21" width="3.6" height="1.4" rx=".7" fill="#64748b"/><path d="M9 7.5a3.6 3.6 0 0 1 2.4-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/>',
cap:'<path d="M12 3 1.8 8.4 12 13.8l10.2-5.4z" fill="url(#gB)"/><path d="M6 11.6v4.6c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.6l-6 3.2z" fill="url(#gK)"/><path d="M21 9.2v6.3" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round"/><circle cx="21" cy="16.4" r="1.6" fill="url(#gY)"/>'
};
document.body.insertAdjacentHTML('afterbegin','<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true">'+defs+Object.entries(S).map(([k,v])=>`<symbol id="ic-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')+'</svg>');
const I3=n=>`<span class="i3d i-${n}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#ic-${n}"/></svg></span>`;
window.I3=I3;
const MAP={'🏠':'home','⌂':'home','📚':'books','📝':'note','📈':'up','📊':'bars','☷':'bars','✅':'check','⚠':'warn','🚨':'siren','📉':'down','🐢':'clock','🕘':'clock','⏱':'clock','📭':'inbox','🏆':'trophy','📌':'pin','📖':'openbook','✍':'pencil','✎':'pencil','🃏':'cards','📄':'doc','🧭':'compass','🔑':'key','📏':'ruler','🔎':'search','⚑':'flag','★':'star','☆':'star0','↻':'refresh','🔒':'lock','⇄':'compare','▶':'play','✕':'xmark','✗':'xmark','✓':'tick','✔':'tick','←':'arrL','→':'arrR','💡':'bulb','🔥':'flame','🎯':'target','🎉':'party','⭐':'star','✨':'sparkles','✦':'sparkles','☁':'cloud','🌱':'sprout','🌿':'leaf','🦋':'butterfly','🐸':'frog','🦟':'mosquito','🐞':'ladybug','🏡':'barn','🏅':'medal','🥇':'m1','🥈':'m2','🥉':'m3','⚡':'bolt','🏔':'mountain','🧠':'brain','📔':'diary','📒':'diary','💯':'hundred','🛠':'tool','🗺':'map','📍':'mappin','🔁':'repeat','🔀':'shuffle','🧩':'puzzle','🧮':'calc','🔔':'bell','🛡':'shield','👋':'hand','🔊':'sound','🔈':'sound','🔇':'mute','🖥':'monitor','💻':'monitor','⛶':'expand','📅':'calendar','🗓':'calendar','☀':'sun','🌙':'moon','👑':'crown','💬':'chat','👥':'users','💤':'moon','🔗':'link','⏸':'pause','⏹':'stop','💾':'save','⚙':'gear','✏':'pencil','📋':'clip','📰':'news','🎙':'mic','📷':'camera','👁':'eye','🌧':'rain','🌊':'wave','🏃':'run','☕':'coffee','🎓':'cap','🪪':'idcard','✉':'mail','📥':'download','🗂':'folder','🖼':'image','❔':'help','☰':'menu','❤':'heart','♥':'heart','😫':'f0','😕':'f1','😐':'f2','🙂':'f3','🤩':'f4','❌':'xmark'};
const RG=new RegExp('('+Object.keys(MAP).join('|')+')\\uFE0F?','g'),RT=new RegExp('('+Object.keys(MAP).join('|')+')');
const SKIP='script,style,textarea,option,select,input,title,.sd-art,.qtext,.optiontext,.ex-q,.xq-text,.xq-ot,.essay-write,.news-b,.gr-bubble,.gr-react,.stn-jitem p,.stn-moods,.stn-jmood,[data-raw],[contenteditable]';
function fix(t){const s=t.data;if(!RT.test(s))return;const p=t.parentElement;if(!p||p.closest(SKIP))return;const inBtn=!!p.closest('button'),fr=document.createDocumentFragment();let last=0,m,hit=false;RG.lastIndex=0;
 while((m=RG.exec(s))){const k=m[1];if((k==='←'||k==='→')&&!inBtn)continue;if(m.index>last)fr.appendChild(document.createTextNode(s.slice(last,m.index)));const w=document.createElement('span');w.innerHTML=I3(MAP[k]);fr.appendChild(w.firstChild);last=RG.lastIndex;hit=true}
 if(!hit)return;if(last<s.length)fr.appendChild(document.createTextNode(s.slice(last)));t.replaceWith(fr)}
function conv(root){if(!root)return;if(root.nodeType===3){fix(root);return}if(root.nodeType!==1)return;if(root.closest&&root.closest(SKIP))return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())if(RT.test(w.currentNode.data))a.push(w.currentNode);a.forEach(fix)}
const LOGO={Q:'cap','✓':'check',T:'clock','✍':'pencil','Ô':'openbook'};
function logos(){document.querySelectorAll('.logo:not(.i3)').forEach(l=>{const k=l.textContent.trim();l.innerHTML=I3(LOGO[k]||'cap');l.classList.add('i3')})}
const mo=new MutationObserver(ms=>{mo.disconnect();try{ms.forEach(m=>{if(m.type==='characterData')conv(m.target);else m.addedNodes.forEach(conv)});logos()}catch(e){}mo.observe(document.body,{childList:true,subtree:true,characterData:true})});
logos();conv(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true});

/* ---------- 2. KHÓA PHÒNG THI ---------- */
const FS=()=>document.fullscreenElement||document.webkitFullscreenElement;
const root=document.documentElement,canFS=!!(root.requestFullscreen||root.webkitRequestFullscreen);
const coarse=matchMedia('(pointer:coarse)').matches;
const WHY={fs:'Thoát chế độ toàn màn hình',tab:'Chuyển tab hoặc thu nhỏ trình duyệt',blur:'Chuyển sang cửa sổ hoặc ứng dụng khác',dev:'Mở công cụ nhà phát triển',bye:'Đóng hoặc tải lại trang khi đang thi'};
let armed=false,vBusy=false,enteredFS=false,token='',tokT=0,dlg=0,fsGrace=0;
const active=()=>{try{return !!(examRun&&!examRun.submitted&&examRun.attId&&me&&$('examView').style.display!=='none'&&$('exRun').style.display!=='none')}catch(e){return false}};
async function getToken(){try{const{data}=await sb.auth.getSession();token=data.session?data.session.access_token:''}catch(e){}tokT=Date.now()}
async function reqFS(){try{if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen()}catch(e){}
 try{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock().catch(()=>{})}catch(e){}await new Promise(r=>setTimeout(r,120))}
function unlockKb(){try{navigator.keyboard&&navigator.keyboard.unlock&&navigator.keyboard.unlock()}catch(e){}}
document.body.insertAdjacentHTML('beforeend',`<div id="xmGate"><div class="xg-card"><button type="button" class="xb next" id="xgGo">Tiếp tục làm bài ${I3('arrR')}</button><p id="xgMsg"></p></div></div><div class="modalback" id="xmAsk"><div class="modal">${I3('check')}<h3>Nộp bài?</h3><p class="sub" id="xmAskT"></p><div class="modalbuttons"><button type="button" class="xb ghostb" id="xmAskNo">Làm tiếp</button><button type="button" class="xb danger2" id="xmAskYes">Nộp bài</button></div></div></div>`);
const showGate=()=>$('xmGate').classList.add('show'),hideGate=()=>$('xmGate').classList.remove('show');
function armNow(){armed=true;hideGate();getToken();try{history.pushState(null,'',location.href)}catch(e){}}
$('xgGo').onclick=async()=>{const m=$('xgMsg');m.textContent='';if(canFS){await reqFS();if(!FS()){m.textContent='Hãy bấm lại để tiếp tục.';return}enteredFS=true}armNow()};
function goFS(){if(!canFS)return;fsGrace=Date.now()+20000;enteredFS=true;try{const p=root.requestFullscreen?root.requestFullscreen({navigationUI:'hide'}):root.webkitRequestFullscreen();if(p&&p.catch)p.catch(()=>{})}catch(x){}try{navigator.keyboard&&navigator.keyboard.lock&&navigator.keyboard.lock().catch(()=>{})}catch(x){}}
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#rdGo')){goFS();return}const sc=t.closest('.subj');if(sc){const m=(sc.getAttribute('onclick')||'').match(/openServerExam\('([^']+)'\)/);if(m){const at=(typeof myAtt!=='undefined')&&myAtt[m[1]];if(at&&!at.submitted_at)goFS()}}},true);
function beacon(){const id=examRun&&examRun.attId;if(!id||!token)return;try{fetch(SB_URL+'/rest/v1/rpc/submit_attempt',{method:'POST',keepalive:true,headers:{apikey:SB_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_attempt:id})}).catch(()=>{})}catch(e){}}
function violate(why){if(!armed||vBusy||!active())return;vBusy=true;armed=false;try{examRun.violation=why}catch(e){}
 (async()=>{try{for(let i=0;i<5&&examRun&&!examRun.submitted;i++){await submitExam(true);if(examRun&&!examRun.submitted)await new Promise(r=>setTimeout(r,1500))}}finally{vBusy=false}})()}
['fullscreenchange','webkitfullscreenchange'].forEach(v=>document.addEventListener(v,()=>{if(armed&&!FS()&&canFS)violate(WHY.fs)}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&armed)violate(WHY.tab)});
addEventListener('blur',()=>{if(!armed||Date.now()-dlg<700)return;setTimeout(()=>{if(armed&&!document.hasFocus())violate(WHY.blur)},120)});
const bye=()=>{if(armed&&active()){try{localStorage.setItem('qm_exam_viol',examRun.attId)}catch(e){}beacon()}};
addEventListener('beforeunload',bye);addEventListener('pagehide',bye);
addEventListener('popstate',()=>{if(armed){try{history.pushState(null,'',location.href)}catch(e){}}});
document.addEventListener('paste',e=>{if(active())e.preventDefault()},true);
document.addEventListener('keydown',e=>{if(!active())return;const k=(e.key||'').toLowerCase(),m=e.ctrlKey||e.metaKey;
 const bad=['f1','f3','f5','f6','f7','f10','f11','f12','escape','printscreen','contextmenu'].includes(k)||(m&&['r','w','t','n','l','d','f','g','h','j','k','p','s','u','o','e','b','tab','pageup','pagedown','+','-','=','0'].includes(k))||(e.altKey&&['arrowleft','arrowright','tab','f4','d','home'].includes(k));
 if(bad){e.preventDefault();e.stopPropagation();return}
 if(armed&&!m&&!e.altKey&&!e.shiftKey){const r=examRun;
  if(k==='arrowright'){e.preventDefault();goQ(1)}else if(k==='arrowleft'){e.preventDefault();goQ(-1)}
  else if(/^[a-h]$/.test(k)||/^[1-8]$/.test(k)){const q=qOf(subjOf(r.sid),r.ids[r.idx]),j=/^[a-h]$/.test(k)?k.charCodeAt(0)-97:+k-1;if(q&&j<q.options.length){e.preventDefault();pickAns(j)}}}},true);
/* hộp xác nhận nộp bài nằm trong trang (không dùng confirm) */
function xmAsk(msg){return new Promise(res=>{$('xmAskT').textContent=msg;$('xmAsk').classList.add('show');const done=v=>{$('xmAsk').classList.remove('show');res(v)};$('xmAskYes').onclick=()=>done(true);$('xmAskNo').onclick=()=>done(false)})}
const _se=submitExam;
submitExam=async function(auto){const r=examRun;if(!r||r.submitted||r.busy)return;
 if(!auto&&r.attId){const un=r.ids.filter(i=>!(r.ans[i]||[]).length).length;if(!(await xmAsk(un?`Còn ${un} câu chưa làm. Nộp bài luôn?`:'Bạn đã làm hết các câu. Nộp bài?')))return;await _se(true);if(examRun&&examRun.result){examRun.result.auto=false;if($('examView').style.display!=='none'&&examRun.submitted)showResult()}return}
 return _se(auto)};
const _gh=goHome;goHome=function(){if(active())return;return _gh.apply(this,arguments)};
const _sx=setEx;setEx=function(id){_sx(id);const t=id==='exRun';$('examView').classList.toggle('xm-on',t);document.body.classList.toggle('qm-taking',t);document.documentElement.classList.toggle('qm-taking',t)};
$('exRun').insertAdjacentHTML('afterbegin','<div class="xm-crumb" id="xmCrumb"></div>');
function syncTime(){const c=$('examClock');if(!c)return;const t=c.textContent.replace(/^Còn\s*/,''),low=c.classList.contains('low');const a=$('xqTime'),b=$('xmTimeTop'),p=$('xpTime');if(a)a.textContent=t;if(b){b.textContent=t;b.parentElement.classList.toggle('low',low)}if(p)p.classList.toggle('low',low)}
let vioTry=0;
setInterval(()=>{const a=active();
 if(a){if(!armed&&!vBusy){if(FS())armNow();else showGate()}if(armed){syncTime();if(canFS&&!FS())violate(WHY.fs);else if(!coarse&&(outerWidth-innerWidth>200||outerHeight-innerHeight>200))violate(WHY.dev);if(Date.now()-tokT>60000)getToken()}}
 else{hideGate();armed=false;if(enteredFS&&Date.now()>fsGrace){if(FS()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}enteredFS=false;unlockKb()}}
 /* đã đóng/tải lại trang khi đang thi lần trước → nộp ngay khi vào lại */
 let v=null;try{v=localStorage.getItem('qm_exam_viol')}catch(e){}
 if(v&&me&&!examRun&&!vBusy){const at=Object.values(myAtt||{}).find(x=>x.id===v);if(at){try{localStorage.removeItem('qm_exam_viol')}catch(e){}if(!at.submitted_at){vBusy=true;(async()=>{try{await enterServer(v);if(examRun&&!examRun.submitted){examRun.violation=WHY.bye;for(let i=0;i<5&&!examRun.submitted;i++){await submitExam(true);if(!examRun.submitted)await new Promise(r=>setTimeout(r,1500))}}}catch(e){}vBusy=false})()}}else if(++vioTry>60){try{localStorage.removeItem('qm_exam_viol')}catch(e){}}}
},300);

/* ---------- 3. GIAO DIỆN LÀM BÀI ---------- */
renderExam=function(){const r=examRun,s=subjOf(r.sid);setEx('exRun');
 const n=r.ids.length,id=r.ids[r.idx],q=qOf(s,id),a=r.ans[id]||[],multi=q.answerIndices.length>1,fl=r.flags.includes(id);
 $('examSub').textContent=`${s.name} · ${n} câu`;
 $('xmCrumb').innerHTML=`<span>Kỳ thi</span><span class="sl">/</span><b>${esc(s.name)}</b><span class="xm-time">${I3('clock')}<em id="xmTimeTop"></em></span>`;
 $('exQ').innerHTML=`<div class="xq-card"><div class="xq-side"><div class="xq-lab">CÂU HỎI</div><div class="xq-num">${r.idx+1}</div><div class="xq-st ${a.length?'ok':''}">${a.length?'Đã trả lời':'Chưa trả lời'}</div><div class="xq-sep"></div><button type="button" class="xq-flag ${fl?'on':''}" onclick="flagQ()">${I3('flag')} ${fl?'Bỏ đánh dấu':'Đánh dấu xem lại'}</button></div><div class="xq-body"><h2 class="xq-text">${esc(q.question)}</h2><p class="xq-hint">${multi?`Chọn ${q.answerIndices.length} đáp án:`:'Chọn một đáp án:'}</p><div class="xq-opts">${q.options.map((o,j)=>`<label class="xq-opt ${a.includes(j)?'sel':''}"><input type="${multi?'checkbox':'radio'}" style="display:none" ${a.includes(j)?'checked':''} onchange="pickAns(${j})"><span class="xq-dot"></span><b class="xq-l">${esc(o.label||String.fromCharCode(65+j))}.</b><span class="xq-ot">${esc(o.text)}</span></label>`).join('')}</div></div></div><div class="xq-foot"><button type="button" class="xb prev" onclick="goQ(-1)" ${r.idx?'':'disabled'}>${I3('arrL')} Trước</button><span class="xq-cnt">${r.idx+1} / ${n}</span><button type="button" class="xb next" onclick="goQ(1)" ${r.idx<n-1?'':'disabled'}>Sau ${I3('arrR')}</button></div>`;
 const done=r.ids.filter(x=>(r.ans[x]||[]).length).length;
 $('exPal').innerHTML=`<div class="xp-title">ĐIỀU HƯỚNG BÀI THI</div><div class="xp-grid" style="--c:${n<=25?5:n<=60?7:10}">${r.ids.map((x,i)=>`<button type="button" class="xp-n ${i===r.idx?'cur':''} ${(r.ans[x]||[]).length?'done':''} ${r.flags.includes(x)?'flag':''}" onclick="jumpQ(${i})">${i+1}</button>`).join('')}</div><div class="xp-leg"><span><i class="d1"></i>Đã làm</span><span><i class="d2"></i>Chưa làm</span><span><i class="d3"></i>Đánh dấu</span></div><div class="xp-time" id="xpTime">${I3('clock')}<div><small>Thời gian còn lại</small><b id="xqTime">--:--</b></div></div><div class="xp-sum"><b>${done}</b>/${n} đã làm · <b>${r.flags.length}</b> đánh dấu</div><button type="button" class="xb sub" onclick="submitExam(false)">${I3('check')} Nộp bài</button>`;
 syncTime()};

/* ---------- 4. KẾT QUẢ: điểm, đáp án, lời giải, thống kê theo chương ---------- */
showResult=function(){const r=examRun,s=subjOf(r.sid),R=r.result;setEx('exResult');$('examSub').textContent=s.name+' · kết quả';
 const rows=r.ids.map((id,i)=>{const q=qOf(s,id),a=r.ans[id]||[],ok=a.length>0&&a.slice().sort().join()===q.answerIndices.slice().sort().join();return{q,a,ok,i,blank:!a.length,fl:r.flags.includes(id)}});
 const wrong=R.total-R.correct-R.blank,p=R.total?R.correct/R.total:0,C=2*Math.PI*62;
 const by={};rows.forEach(x=>{const c=x.q.chapter||'Chung',b=by[c]||(by[c]={c:0,t:0,b:0});b.t++;if(x.ok)b.c++;if(x.blank)b.b++});
 const chs=Object.entries(by);let weak=null;chs.forEach(([n,b])=>{const v=b.c/b.t;if(!weak||v<weak.v)weak={n,v}});
 const col=v=>v>=.8?'#16a34a':v>=.65?'#2563eb':v>=.5?'#f59e0b':'#e11d48';
 const items=rows.filter(x=>reviewFilter==='all'||(reviewFilter==='wrong'&&!x.ok)||(reviewFilter==='flag'&&x.fl));
 const ex=exams.find(x=>myAtt[x.id]&&myAtt[x.id].id===r.attId),nr=ex?(myGr[ex.id]||0):0,canRe=ex&&nr>0&&Date.now()<+new Date(ex.end_at);
 const why=r.violation?`<div class="xr-viol">${I3('siren')}<div>Bài đã được nộp tự động vì bạn đã rời khỏi phòng thi.</div></div>`:'';
 const lab=x=>x.q.options.map((o,j)=>x.a.includes(j)?(o.label||String.fromCharCode(65+j)):'').filter(Boolean).join(', ')||'Bỏ trống';
 $('exResult').innerHTML=`${why}<div class="xr-hero"><div class="xr-ringw"><svg class="xr-ring" viewBox="0 0 150 150"><defs><linearGradient id="xrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#7dd3fc"/></linearGradient></defs><circle cx="75" cy="75" r="62" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="16"/><circle class="xr-arc" cx="75" cy="75" r="62" fill="none" stroke="url(#xrg)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 75 75)"/></svg><div class="xr-c"><div><b>${R.score.toFixed(1)}</b><span>/ 10 điểm</span></div></div></div><div><div class="xr-stats"><div class="xr-st">${I3('check')}<b>${R.correct}</b><span>Câu đúng</span></div><div class="xr-st">${I3('xmark')}<b>${wrong}</b><span>Câu sai</span></div><div class="xr-st">${I3('inbox')}<b>${R.blank}</b><span>Bỏ trống</span></div><div class="xr-st">${I3('clock')}<b>${mmss(R.secs)}</b><span>Thời gian làm</span></div></div></div></div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px">${canRe?`<button type="button" class="xb next" onclick="retakeServer('${ex.id}')">${I3('refresh')} Thi lại (còn ${nr} lượt)</button>`:''}<button type="button" class="xb prev" onclick="leaveExam()">${I3('home')} Về trang chủ</button></div>
 <div class="sectionhead"><div><h3>Thống kê theo chương</h3><p class="sub" style="margin:4px 0 0">Mỗi file đề được tính là một chương.</p></div></div>
 <div>${chs.map(([n,b])=>{const v=b.c/b.t;return `<div class="xr-tp"><b>${esc(n)}</b><div class="xr-bar"><i style="width:${Math.max(2,v*100)}%;background:linear-gradient(90deg,${col(v)}aa,${col(v)})"></i></div><span><b style="color:${col(v)}">${Math.round(v*100)}%</b> · ${b.c}/${b.t}</span></div>`}).join('')}</div>
 <div class="xr-tip">${I3(weak&&weak.v<.8?'bulb':'star')}<div>${weak&&weak.v<.8?`Nên ôn thêm: <b>${esc(weak.n)}</b> (đúng ${Math.round(weak.v*100)}%).`:'Bạn nắm vững các chương trong đề này. Hãy giữ phong độ!'}</div></div>
 ${(wrong+R.blank>0&&r.sid==='srv')?`<div class="xr-tip">${I3('bulb')}<div>Các câu sai hoặc bỏ trống của bài thi này sẽ được chuyển sang môn học tương ứng trong <b>Bài ôn</b> (nếu bộ câu hỏi ở đó có các câu này). Vào đó chọn <b>“Ôn lại các câu sai ở kỳ thi”</b> để luyện lại.</div></div>`:''}`;
 conv($('exResult'))};
})();
