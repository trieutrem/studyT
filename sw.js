/* StudyT v105 — chỉ giữ tệp giao diện trên máy. Không bao giờ giữ dữ liệu, đăng nhập hay yêu cầu gửi tới Supabase. */
const VERSION='studyt-aurora-v9.6-freefire-20261229-registration-v105';
/* Vỏ trang: tải sẵn khi cài. Phần còn lại (phòng 3D, tiếng Anh, công cụ) giữ lại sau lần mở đầu tiên. */
const CORE=["./index.html","./offline.html","./manifest.webmanifest","./icons/icon-192.png","./studyt-boost.js?v=1","./studyt-app-01.css?v=1","./studyt-language.js?v=76","./studyt-ui-icons.js?v=4","./studyt-app-02-dshstyle.css?v=1","./studyt-app-01.js?v=1","./studyt-app-02.js?v=1","./studyt-app-03.js?v=1","./studyt-app-04.js?v=1","./studyt-app-05-qmshared.js?v=1","./studyt-app-06.js?v=2","./studyt-app-03-sdstyle.css?v=1","./studyt-app-07.js?v=1","./studyt-app-04-xmstyle.css?v=1","./studyt-app-08-xmscript.js?v=1","./studyt-app-05-gcstyle.css?v=1","./studyt-app-09-gcscript.js?v=1","./studyt-app-06-tkstyle.css?v=1","./studyt-app-10-tkscript.js?v=1","./studyt-app-07-nvstyle.css?v=1","./studyt-app-11-nvscript.js?v=1","./studyt-app-12-nfscript.js?v=1","./studyt-app-13-dtscript.js?v=1","./studyt-app-14-pvscript.js?v=1","./studyt-app-08-spstyle.css?v=1","./studyt-app-15-spscript.js?v=1","./studyt-app-09-prexamstyle.css?v=1","./studyt-app-10-kmstyle.css?v=1","./studyt-app-16-kmscript.js?v=1","./studyt-app-11-unifystyle.css?v=1","./studyt-app-17-unifyscript.js?v=1","./studyt-app-12-vnavstyle.css?v=1","./studyt-app-13-pfstyle.css?v=1","./studyt-app-18-pfscript.js?v=1","./studyt-app-14-qmsettingsstyle.css?v=1","./studyt-app-15-qmpfstyle.css?v=1","./studyt-app-16-qmsysstyle.css?v=1","./studyt-app-17-qmuistyle.css?v=1","./studyt-app-19-qmsys.js?v=1","./studyt-app-18-qmststyle.css?v=1","./studyt-app-20-qmstscript.js?v=2","./studyt-app-21-qmi18n.js?v=1","./studyt-app-19-mobfloatnav.css?v=1","./studyt-app-20-mobsettingsrail.css?v=1","./studyt-app-21-ctlresponsive.css?v=1","./studyt-app-22-qmglass.css?v=1","./studyt-app-23-qmglass2.css?v=1","./studyt-app-22-qmcollect.js?v=1","./studyt-app-24-qmdoctoolscss.css?v=1","./studyt-app-23-qmdoctools.js?v=1","./studyt-app-25-qmpolish.css?v=1","./studyt-app-24-calconsent.js?v=1","./studyt-app-26-prtoolsstyle.css?v=1","./studyt-app-25-qmvisitjs.js?v=1","./studyt-app-26-qmnfc.js?v=1","./studyt-app-27-qmlogonew.css?v=1","./studyt-app-28-qmkpirow.css?v=1","./studyt-app-29-nvpdfcss.css?v=1","./studyt-app-27-nvpdfviewer.js?v=1","./studyt-app-30-qmnewcss.css?v=1","./studyt-app-28-studytpremiumcompanion.js?v=1","./studyt-app-31-studytproworkspacecss.css?v=1","./studyt-app-29-studytproworkspacescript.js?v=1","./studyt-app-32-studytpigtheme.css?v=1","./studyt-app-30-studytpiglauncher.js?v=1","./studyt-premium.css?v=4","./studyt-premium.js?v=10.5.5","./studyt-ux2.css?v=5.24","./studyt-ux2.js?v=9.23","./studyt-evolve.css?v=4","./studyt-evolve.js?v=4.2","./studyt-refine.css?v=4","./studyt-v5.css?v=5.2","./studyt-v5.js?v=5.4","./studyt-unified-v8.css?v=8.1","./studyt-unified-v8.js?v=8.4","./studyt-v92.css?v=9.2","./studyt-v93.css?v=9.6","./studyt-freefire.css?v=1.0.19","./studyt-freefire.js?v=1.0.24","./studyt-registration.css?v=77","./studyt-enrollment.js?v=77","./studyt-mailbox.js?v=4","./studyt-academic.js?v=77","./studyt-classroom.js?v=4","./studyt-sidebar.js?v=77","./studyt-plus.css?v=1","./studyt-plus.js?v=2","./studyt-sync.js?v=9","./studyt-grow.js?v=5","./studyt-theme.js?v=1","./studyt-learn.js?v=16","./studyt-group.js?v=10","./studyt-english-perf.js?v=1","./studyt-life3d.js?v=2","./studyt-scenes3d.js?v=6","./studyt-status.js?v=3","./studyt-guard.js?v=1","./studyt-nova.css?v=9","./studyt-scenes3d.css?v=7","./studyt-v90.css?v=1","./studyt-nova.js?v=1","./studyt-visuals.css?v=2","./studyt-visuals.js?v=2","./studyt-r92.css?v=1","./studyt-r92.js?v=1","./studyt-mech.css?v=1","./studyt-mech.js?v=3","./studyt-fx.css?v=3","./studyt-v96.css?v=3","./studyt-v97.css?v=2","./studyt-v98.css?v=1","./studyt-v99.css?v=1","./studyt-v100.css?v=1","./studyt-v101.css?v=3","./studyt-glass.css?v=1","./studyt-glass.js?v=1","./studyt-fx-scenes.js?v=3","./studyt-fx.js?v=7","./studyt-v96.js?v=6","./studyt-v97.js?v=1","./studyt-v98.js?v=2","./studyt-v99.js?v=1","./studyt-v101.js?v=3"];
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(self.location.hostname);
const STATIC=/\.(?:js|css|woff2?|png|jpe?g|webp|svg|ico|bin|glb|webmanifest)$/i;

self.addEventListener('install',event=>event.waitUntil(caches.open(VERSION).then(cache=>{
  /* mỗi lúc chỉ tải 5 tệp để không giành đường truyền với trang đang mở. Tệp có ?v= mà bản cũ đã giữ thì chép sang, không tải lại */
  const list=[...CORE],work=async()=>{while(list.length){const u=list.shift();try{const old=u.includes('?v=')&&await caches.match(u);if(old)await cache.put(u,old);else await cache.add(new Request(u,{cache:u.includes('?v=')?'default':'no-cache'}));}catch(_){}}};
  return Promise.all(Array.from({length:5},work));
}).then(()=>self.skipWaiting())));

self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('studyt-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

const keep=(request,response)=>{if(response&&response.ok&&response.status===200&&response.type==='basic'){const copy=response.clone();caches.open(VERSION).then(cache=>cache.put(request,copy)).catch(()=>{});}return response;};
const inCache=request=>caches.open(VERSION).then(cache=>cache.match(request));

self.addEventListener('fetch',event=>{
  const request=event.request,u=new URL(request.url);
  if(request.method!=='GET'||u.origin!==self.location.origin||request.headers.has('range'))return;
  if(request.mode==='navigate'){
    /* Luôn lấy trang mới khi có mạng. Mất mạng thì mở trang học không cần mạng, không mở trang chính vì cần đăng nhập và dữ liệu */
    if(u.pathname.endsWith('/offline.html')){event.respondWith(fetch(request).then(r=>keep('./offline.html',r)).catch(()=>caches.match('./offline.html')));return;}
    const off=new URL('./offline.html',self.registration.scope),near=u.pathname.slice(0,u.pathname.lastIndexOf('/')+1)===off.pathname.replace('offline.html','');
    event.respondWith(fetch(request).catch(()=>near?caches.match('./offline.html').then(hit=>hit||Response.error()):Response.redirect(off.href)));return;
  }
  if(!STATIC.test(u.pathname))return;
  /* Tệp có ?v= không đổi nội dung nên dùng bản trên máy trước. Máy phát triển luôn hỏi mạng trước. */
  if(u.searchParams.has('v')&&!LOCAL){event.respondWith(inCache(request).then(hit=>hit||fetch(request).then(r=>keep(request,r))));return;}
  event.respondWith(fetch(request).then(r=>keep(request,r)).catch(()=>caches.match(request).then(hit=>hit||caches.match(request,{ignoreSearch:true})).then(hit=>hit||new Promise(ok=>setTimeout(ok,700)).then(()=>fetch(request)))));
});

/* ---------- Nhắc ôn ---------- */
self.addEventListener('push',event=>{
  let d={};try{d=event.data?event.data.json():{};}catch(_){}
  const cut=(s,n)=>String(s||'').slice(0,n);
  event.waitUntil(self.registration.showNotification(cut(d.title,80)||'StudyT',{body:cut(d.body,200)||'Có thẻ đến hạn ôn.',icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',tag:'studyt-on',renotify:false,data:{hash:/^#[\w\/-]{1,60}$/.test(d.hash||'')?d.hash:'#tu-hoc/review'}}));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();const url=new URL('./index.html'+(event.notification.data&&event.notification.data.hash||''),self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const w=list.find(c=>new URL(c.url).origin===self.location.origin&&!/offline\.html/.test(c.url));return w?w.focus().then(c=>c&&c.navigate?c.navigate(url):c).catch(()=>self.clients.openWindow(url)):self.clients.openWindow(url);}));
});
