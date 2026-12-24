/* StudyT Premium Companion — additive layer; existing modules remain untouched. */
(()=>{
  'use strict';
  const ROLE='student';
  const STORE='studyt_premium_companion_v1_'+ROLE;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const safeRead=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')||{}}catch(_){return {}}};
  const state=safeRead();
  const saveState=()=>{try{localStorage.setItem(STORE,JSON.stringify({note:note.value,focus:!!state.focus,updatedAt:new Date().toISOString()}));status.textContent='Đã lưu trên trình duyệt này';}catch(_){status.textContent='Không thể lưu — trình duyệt có thể đang chặn bộ nhớ';}};
  const style=el('style');
  style.textContent=`
  #stp-launch{position:fixed;right:20px;bottom:20px;z-index:99980;border:0;border-radius:999px;padding:0;width:54px;height:54px;background:linear-gradient(135deg,#315efb,#7655ee);color:#fff;box-shadow:0 12px 34px #1c3fa84d;font:800 14px/1 system-ui;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:0}
  #stp-launch:hover{transform:translateY(-2px);box-shadow:0 16px 38px #1c3fa866}#stp-launch:focus-visible,#stp-panel button:focus-visible,#stp-panel input:focus-visible,#stp-panel textarea:focus-visible{outline:3px solid #f4b942;outline-offset:3px}
  #stp-panel{position:fixed;right:20px;bottom:86px;z-index:99981;width:min(440px,calc(100vw - 24px));max-height:min(78vh,760px);overflow:auto;background:var(--panel,#fff);color:var(--ink,#172033);border:1px solid var(--line,#e3e9f2);border-radius:20px;box-shadow:0 24px 80px #101b3440;padding:16px;display:none;font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}
  #stp-panel.open{display:block;animation:stpIn .16s ease-out}@keyframes stpIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  #stp-panel .stp-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}#stp-panel .stp-brand{font-weight:850;font-size:16px;letter-spacing:-.3px}#stp-panel .stp-sub{font-size:11px;color:var(--muted,#68748a)}
  #stp-panel button{font:inherit;cursor:pointer}#stp-panel .stp-icon{border:1px solid var(--line,#e3e9f2);background:transparent;color:inherit;border-radius:10px;padding:7px 10px}
  #stp-panel .stp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 12px}#stp-panel .stp-tab{border:1px solid var(--line,#e3e9f2);background:transparent;color:inherit;border-radius:999px;padding:7px 11px;font-size:12px;font-weight:750}#stp-panel .stp-tab[aria-selected=true]{background:var(--primary,#315efb);border-color:var(--primary,#315efb);color:#fff}
  #stp-panel .stp-view{display:none}#stp-panel .stp-view.active{display:block}#stp-panel .stp-search{width:100%;border:1px solid var(--line,#e3e9f2);border-radius:12px;padding:12px;background:var(--bg,#f4f7fb);color:inherit;box-sizing:border-box;font:inherit}
  #stp-panel .stp-results{display:grid;gap:6px;margin-top:10px;max-height:260px;overflow:auto}#stp-panel .stp-result{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;border:1px solid var(--line,#e3e9f2);background:transparent;color:inherit;border-radius:11px;padding:10px 12px}#stp-panel .stp-result:hover{background:color-mix(in srgb,var(--primary,#315efb) 8%,transparent)}#stp-panel .stp-result small{display:block;color:var(--muted,#68748a);font-size:11px}#stp-panel .stp-empty{color:var(--muted,#68748a);padding:12px;font-size:12px}
  #stp-panel textarea{width:100%;min-height:128px;resize:vertical;border:1px solid var(--line,#e3e9f2);border-radius:12px;padding:11px;background:var(--bg,#f4f7fb);color:inherit;box-sizing:border-box;font:13px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace}
  #stp-panel .stp-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}#stp-panel .stp-action{border:1px solid var(--line,#e3e9f2);background:transparent;color:inherit;border-radius:10px;padding:8px 10px;font-size:12px;font-weight:750}#stp-panel .stp-primary{background:var(--primary,#315efb);border-color:var(--primary,#315efb);color:#fff}
  #stp-panel .stp-timer{font-size:42px;font-weight:850;letter-spacing:-2px;text-align:center;margin:18px 0 4px;font-variant-numeric:tabular-nums}#stp-panel .stp-center{text-align:center;color:var(--muted,#68748a);font-size:12px}#stp-panel .stp-shortcuts{display:grid;grid-template-columns:1fr auto;gap:8px;font-size:12px}#stp-panel kbd{border:1px solid var(--line,#e3e9f2);border-radius:6px;padding:3px 6px;background:var(--bg,#f4f7fb);font:11px ui-monospace,monospace}
  #stp-panel .stp-status{font-size:11px;color:var(--muted,#68748a);margin-top:9px;min-height:16px}#stp-panel .stp-notehint{font-size:11px;color:var(--muted,#68748a);margin:6px 0 0}
  body.stp-focus-mode #stp-panel{border-color:var(--primary,#315efb)}body.stp-focus-mode #stp-launch{box-shadow:0 0 0 5px color-mix(in srgb,var(--primary,#315efb) 18%,transparent),0 12px 34px #1c3fa84d}
  @media(max-width:600px){#stp-launch{right:14px;bottom:14px;width:50px;height:50px}#stp-panel{right:8px;bottom:72px;width:calc(100vw - 16px);max-height:80vh;padding:13px}}
  @media(prefers-reduced-motion:reduce){#stp-panel.open{animation:none}#stp-launch{transition:none}}
  `;
  document.head.appendChild(style);

  const launch=el('button','', 'ST+');launch.id='stp-launch';launch.type='button';launch.title='StudyT Premium — Tiện ích';launch.setAttribute('aria-label','Mở StudyT Premium');
  const panel=el('section');panel.id='stp-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');panel.setAttribute('aria-label','StudyT Premium Companion');
  const head=el('div','stp-head');const brand=el('div');brand.append(el('div','stp-brand','StudyT Premium'),el('div','stp-sub',ROLE==='admin'?'Không gian tiện ích quản trị':'Không gian tiện ích học tập'));
  const close=el('button','stp-icon','Đóng');close.type='button';close.setAttribute('aria-label','Đóng bảng tiện ích');head.append(brand,close);panel.append(head);
  const tabs=el('div','stp-tabs');tabs.setAttribute('role','tablist');
  const viewWrap=el('div');
  const mkTab=(id,label)=>{const b=el('button','stp-tab',label);b.type='button';b.dataset.tab=id;b.setAttribute('role','tab');b.setAttribute('aria-selected','false');tabs.append(b);return b};
  const searchTab=mkTab('search','⌕ Tìm nhanh'),noteTab=mkTab('note','✎ Ghi chú'),timerTab=mkTab('timer','◷ Tập trung'),helpTab=mkTab('help','⌘ Phím tắt'),diagTab=mkTab('diag','✓ Kiểm tra');
  const searchView=el('div','stp-view');searchView.dataset.view='search';
  const search=el('input','stp-search');search.type='search';search.placeholder='Tìm môn học, đề thi, tài liệu, chức năng…';search.setAttribute('aria-label','Tìm kiếm nội dung trên trang hiện tại');
  const results=el('div','stp-results');const searchHint=el('div','stp-notehint','Tìm trong nội dung đang hiển thị trên trang này; không truy vấn dữ liệu máy chủ.');searchView.append(search,results,searchHint);
  const noteView=el('div','stp-view');noteView.dataset.view='note';const note=el('textarea');note.placeholder='Ghi nhanh ý tưởng, công thức, việc cần làm…';note.setAttribute('aria-label','Ghi chú nhanh');note.value=typeof state.note==='string'?state.note:'';const noteHint=el('div','stp-notehint','Ghi chú được lưu cục bộ trên trình duyệt và thiết bị này, không tự đồng bộ lên Supabase.');const noteActions=el('div','stp-actions');const copyNote=el('button','stp-action','Sao chép');const downloadNote=el('button','stp-action','Xuất .txt');const clearNote=el('button','stp-action','Xóa ghi chú');noteActions.append(copyNote,downloadNote,clearNote);noteView.append(note,noteHint,noteActions);
  const timerView=el('div','stp-view');timerView.dataset.view='timer';const timer=el('div','stp-timer','25:00');const timerLabel=el('div','stp-center','Phiên tập trung · 25 phút');const timerActions=el('div','stp-actions');timerActions.style.justifyContent='center';const startTimer=el('button','stp-action stp-primary','Bắt đầu');const resetTimer=el('button','stp-action','Đặt lại');const focusToggle=el('button','stp-action',state.focus?'Tắt chế độ tập trung':'Bật chế độ tập trung');timerActions.append(startTimer,resetTimer,focusToggle);timerView.append(timer,timerLabel,timerActions);
  const helpView=el('div','stp-view');helpView.dataset.view='help';const shortcuts=el('div','stp-shortcuts');[['Mở bảng tiện ích','Nhấn biểu tượng heo StudyT'],['Đóng bảng','Esc'],['Tìm nhanh','Nhập từ khóa ở tab Tìm nhanh'],['Đi tới nội dung','Chọn kết quả tìm kiếm'],['Ghi chú','Tự lưu trên thiết bị']].forEach(([a,b])=>{shortcuts.append(el('div','',a),el('div','',b))});helpView.append(shortcuts,el('p','stp-notehint','Các phím tắt chỉ hoạt động khi không nhập trong ô văn bản, trừ Ctrl/⌘ + K và Esc.'));
  const diagView=el('div','stp-view');diagView.dataset.view='diag';const diagIntro=el('p','stp-notehint','Kiểm tra nhanh ngay trên trình duyệt. Báo cáo không đọc dữ liệu cá nhân và không xác nhận trạng thái máy chủ Supabase.');const diagList=el('div','stp-results');const runDiag=el('button','stp-action stp-primary','Chạy kiểm tra');const copyDiag=el('button','stp-action','Sao chép báo cáo');const diagActions=el('div','stp-actions');diagActions.append(runDiag,copyDiag);diagView.append(diagIntro,diagList,diagActions);
  viewWrap.append(searchView,noteView,timerView,helpView,diagView);panel.append(tabs,viewWrap);
  const status=el('div','stp-status','Tiện ích độc lập · Không thay thế dữ liệu StudyT');panel.append(status);
  document.body.append(launch,panel);

  let active='search',remaining=25*60,running=false,interval=null;
  const switchTab=id=>{active=id;[searchTab,noteTab,timerTab,helpTab,diagTab].forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===id)));[searchView,noteView,timerView,helpView,diagView].forEach(v=>v.classList.toggle('active',v.dataset.view===id));if(id==='search')setTimeout(()=>search.focus(),30)};
  const open=()=>{panel.classList.add('open');launch.setAttribute('aria-expanded','true');switchTab(active)};
  const shut=()=>{panel.classList.remove('open');launch.setAttribute('aria-expanded','false');launch.focus()};
  launch.setAttribute('aria-expanded','false');launch.addEventListener('click',()=>panel.classList.contains('open')?shut():open());close.addEventListener('click',shut);
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)switchTab(b.dataset.tab)});

  const visible=e=>!!(e&&e.getClientRects&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
  const candidates=()=>[...document.querySelectorAll('h1,h2,h3,h4,button,a,[role="button"],label,.news-item,.panel,.mode-card,.subject-card,.subj,.exam-card,.doc-card')].filter(e=>!panel.contains(e)&&!launch.contains(e)&&visible(e));
  const renderSearch=()=>{
    const q=search.value.trim().toLocaleLowerCase('vi');results.replaceChildren();
    if(!q){results.append(el('div','stp-empty','Nhập từ khóa để tìm nội dung và chức năng đang có trên trang.'));return}
    const hits=[];const seen=new Set();
    for(const node of candidates()){
      const txt=(node.innerText||node.textContent||'').replace(/\s+/g,' ').trim();if(!txt||txt.length<2||txt.length>500||!txt.toLocaleLowerCase('vi').includes(q))continue;
      const key=txt.slice(0,160);if(seen.has(key))continue;seen.add(key);hits.push({node,txt});if(hits.length>=30)break;
    }
    if(!hits.length){results.append(el('div','stp-empty','Không tìm thấy nội dung phù hợp trên phần trang hiện đang hiển thị.'));return}
    hits.forEach(({node,txt})=>{const b=el('button','stp-result');b.type='button';const wrap=el('span');wrap.append(el('span','',txt.slice(0,100)+(txt.length>100?'…':'')),el('small','',node.tagName.toLowerCase()==='button'?'Chức năng':'Nội dung trên trang'));b.append(wrap,el('span','','↗'));b.addEventListener('click',()=>{const target=node.closest('button,a,[role="button"]')||node;try{target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});if(target.matches('button,a,[role="button"]'))target.focus({preventScroll:true});else target.setAttribute('tabindex','-1')}catch(_){}if(target.matches('button,a,[role="button"]')){try{target.click()}catch(_){}}shut()});results.append(b)});
  };
  search.addEventListener('input',renderSearch);
  note.addEventListener('input',()=>{state.note=note.value;saveState()});
  copyNote.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(note.value);status.textContent='Đã sao chép ghi chú'}catch(_){note.focus();note.select();status.textContent='Hãy nhấn Ctrl/⌘ + C để sao chép'}});
  downloadNote.addEventListener('click',()=>{const blob=new Blob([note.value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='StudyT-Ghi-chu-nhanh.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Đã tạo tệp ghi chú'});
  clearNote.addEventListener('click',()=>{if(!note.value)return;if(!confirm('Xóa toàn bộ ghi chú nhanh trên thiết bị này?'))return;note.value='';state.note='';saveState()});
  const showTime=()=>{const m=Math.floor(remaining/60),s=remaining%60;timer.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')};
  const stopTimer=()=>{running=false;if(interval){clearInterval(interval);interval=null}startTimer.textContent='Tiếp tục'};
  startTimer.addEventListener('click',()=>{if(running){stopTimer();return}running=true;startTimer.textContent='Tạm dừng';interval=setInterval(()=>{remaining=Math.max(0,remaining-1);showTime();if(remaining===0){stopTimer();timerLabel.textContent='Hoàn thành phiên tập trung! Hãy nghỉ ngắn nhé.';try{if('Notification'in window&&Notification.permission==='granted')new Notification('StudyT',{body:'Bạn đã hoàn thành phiên tập trung 25 phút.'})}catch(_){}}},1000)});
  resetTimer.addEventListener('click',()=>{stopTimer();remaining=25*60;timerLabel.textContent='Phiên tập trung · 25 phút';showTime()});
  const setFocus=on=>{state.focus=!!on;document.body.classList.toggle('stp-focus-mode',!!on);focusToggle.textContent=on?'Tắt chế độ tập trung':'Bật chế độ tập trung';saveState()};setFocus(!!state.focus);focusToggle.addEventListener('click',()=>setFocus(!document.body.classList.contains('stp-focus-mode')));
  document.addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase(),mod=e.ctrlKey||e.metaKey;if(false&&mod&&k==='k'){e.preventDefault();if(panel.classList.contains('open'))shut();else open();return}if(k==='escape'&&panel.classList.contains('open')){shut();return}});
  const net=()=>{status.textContent=navigator.onLine?'Tiện ích độc lập · Kết nối mạng đang khả dụng':'Đang ngoại tuyến · Ghi chú vẫn lưu trên thiết bị';};window.addEventListener('online',net);window.addEventListener('offline',net);
  let lastDiag=[];const runDiagnostics=()=>{const checks=[];checks.push(['JavaScript','Đang hoạt động',true]);checks.push(['Kết nối mạng',navigator.onLine?'Có kết nối':'Đang ngoại tuyến',!!navigator.onLine]);let storage=false;try{const k=STORE+'_probe';localStorage.setItem(k,'1');storage=localStorage.getItem(k)==='1';localStorage.removeItem(k)}catch(_){}checks.push(['Bộ nhớ trình duyệt',storage?'Có thể đọc và ghi':'Không thể đọc/ghi',storage]);checks.push(['IndexedDB',typeof indexedDB!=='undefined'?'Trình duyệt hỗ trợ':'Không khả dụng',typeof indexedDB!=='undefined']);checks.push(['Thư viện Supabase',window.supabase&&typeof window.supabase.createClient==='function'?'SDK đã được nạp':'Không phát hiện SDK',!!(window.supabase&&typeof window.supabase.createClient==='function')]);checks.push(['Giao diện',!!$('#landingView')?'Đã tìm thấy vùng ứng dụng':'Chưa tìm thấy vùng ứng dụng',!!$('#landingView')]);lastDiag=checks.map(([a,b,ok])=>`${ok?'[OK]':'[LƯU Ý]'} ${a}: ${b}`);diagList.replaceChildren();checks.forEach(([a,b,ok])=>{const row=el('div','stp-result');const left=el('span');left.append(el('span','',a),el('small','',b));row.append(left,el('span','',ok?'✓':'!'));diagList.append(row)});status.textContent='Đã kiểm tra cục bộ · Không kiểm tra quyền RLS hoặc kết nối database';};runDiag.addEventListener('click',runDiagnostics);copyDiag.addEventListener('click',async()=>{if(!lastDiag.length)runDiagnostics();try{await navigator.clipboard.writeText('StudyT · Báo cáo kiểm tra cục bộ\n'+lastDiag.join('\n'));status.textContent='Đã sao chép báo cáo kiểm tra'}catch(_){status.textContent='Không thể truy cập clipboard trên trình duyệt này'}});
  switchTab('search');renderSearch();net();
})();
