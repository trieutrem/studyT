/* Trình đọc PDF cho Nhiệm vụ: hiện toàn bộ trang, có cột trang thu nhỏ, mục lục, phóng to/thu nhỏ */
(function(){
if(window.nvPdfView)return;
const CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let LP=null;
function loadPdfJs(){
 if(window.pdfjsLib){if(!pdfjsLib.GlobalWorkerOptions.workerSrc)pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.worker.min.js';return Promise.resolve()}
 return LP||(LP=new Promise((ok,no)=>{const s=document.createElement('script');s.src=CDN+'pdf.min.js';
  s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.worker.min.js';ok()};
  s.onerror=()=>{LP=null;no(new Error('pdfjs'))};document.head.appendChild(s)}))}
const IC={nav:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
 fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',dl:'<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 20h16"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
async function saveBlob(url,name){try{const r=await fetch(url);const b=await r.blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}catch(e){window.open(url,'_blank')}}

window.nvPdfView=async function(o,u,n,canDl){
 const fr=o.querySelector('iframe');if(!fr)return;
 const host=document.createElement('div');host.className='nvp'+(canDl?'':' nodl');
 host.innerHTML='<div class="nvp-msg">Đang mở tài liệu…</div>';fr.replaceWith(host);
 let pdf=null,dead=false,keyG=null;
 o._nvpDestroy=()=>{dead=true;if(keyG)document.removeEventListener('keydown',keyG,true);try{pdf&&pdf.destroy()}catch(e){}};
 const fail=()=>{if(dead)return;dead=true;if(keyG)document.removeEventListener('keydown',keyG,true);host.replaceWith(fr)};
 try{
  await loadPdfJs();if(dead)return;
  pdf=await pdfjsLib.getDocument({url:u,cMapUrl:CDN+'cmaps/',cMapPacked:true,standardFontDataUrl:CDN+'standard_fonts/'}).promise;
  if(dead){try{pdf.destroy()}catch(e){}return}
 }catch(e){fail();return}
 const N=pdf.numPages;
 let ratio0=1/Math.SQRT2;
 try{const p1=await pdf.getPage(1),v=p1.getViewport({scale:1});ratio0=v.width/v.height}catch(e){}
 if(dead)return;
 host.innerHTML='<div class="nvp-bar"><button type="button" class="nvp-b" data-a="nav" title="Danh sách trang" aria-label="Danh sách trang">'+svg('nav')+'</button>'
  +'<button type="button" class="nvp-b" data-a="zo" title="Thu nhỏ" aria-label="Thu nhỏ">−</button><span class="nvp-zv">100%</span><button type="button" class="nvp-b" data-a="zi" title="Phóng to" aria-label="Phóng to">+</button>'
  +'<button type="button" class="nvp-b" data-a="fit" title="Vừa chiều rộng" aria-label="Vừa chiều rộng">'+svg('fit')+'</button><span class="nvp-sp"></span><span class="nvp-pn">Trang 1/'+N+'</span>'
  +(canDl?'<button type="button" class="nvp-b" data-a="dl" title="Tải xuống" aria-label="Tải xuống">'+svg('dl')+'</button>':'')+'</div>'
  +'<div class="nvp-main"><aside class="nvp-dr" hidden><div class="nvp-dh"><button type="button" class="nvp-tab on" data-t="pg">Trang</button><button type="button" class="nvp-tab" data-t="toc" hidden>Mục lục</button><button type="button" class="nvp-x" data-a="close" aria-label="Đóng">×</button></div>'
  +'<div class="nvp-db"></div><div class="nvp-dt"><span>Đến trang</span><input type="number" min="1" max="'+N+'" value="1" inputmode="numeric" aria-label="Số trang"><button type="button" data-a="go">Đi</button></div></aside>'
  +'<div class="nvp-sc"><div class="nvp-col"></div></div></div>';
 const $=s=>host.querySelector(s),sc=$('.nvp-sc'),col=$('.nvp-col'),dr=$('.nvp-dr'),db=$('.nvp-db'),zv=$('.nvp-zv'),pn=$('.nvp-pn'),inp=$('.nvp-dt input'),navB=$('[data-a="nav"]');
 let z=1,cur=0,tab='pg',tocItems=null;
 const pages=[],ths=[];
 const frag=document.createDocumentFragment();
 for(let i=0;i<N;i++){const d=document.createElement('div');d.className='nvp-pg';d.dataset.i=i;d.dataset.l=String(i+1);d.style.aspectRatio=String(ratio0);d.appendChild(document.createElement('canvas'));frag.appendChild(d);pages.push(d)}
 col.appendChild(frag);
 /* kích thước thật của từng trang (nền, không chặn giao diện) */
 (async()=>{for(let i=0;i<N&&!dead;i++){try{const p=await pdf.getPage(i+1),v=p.getViewport({scale:1}),r=v.width/v.height;if(Math.abs(r-ratio0)>.002){pages[i].style.aspectRatio=String(r);if(ths[i])ths[i].firstChild.style.aspectRatio=String(r)}pages[i]._r=r}catch(e){}if(i%8===7)await new Promise(r=>setTimeout(r,0))}})();

 const dpr=()=>Math.min(window.devicePixelRatio||1,2);
 async function renderPage(el){
  if(el._busy||el._done||dead)return;el._busy=true;el._need=false;
  try{
   const p=await pdf.getPage(+el.dataset.i+1);if(dead)return;
   const v0=p.getViewport({scale:1}),css=el.clientWidth||col.clientWidth||300;
   let s=css/v0.width*dpr();const MAX=14e6;if(v0.width*v0.height*s*s>MAX)s=Math.sqrt(MAX/(v0.width*v0.height));
   const v=p.getViewport({scale:s}),cv=el.firstChild;cv.width=Math.max(1,Math.floor(v.width));cv.height=Math.max(1,Math.floor(v.height));
   const task=p.render({canvasContext:cv.getContext('2d'),viewport:v});el._rt=task;await task.promise;
   if(!dead){el._done=true;el.classList.add('rd')}
  }catch(e){}
  finally{el._busy=false;el._rt=null;if(el._need&&el._vis&&!dead)renderPage(el)}
 }
 const pageObs=new IntersectionObserver(es=>{es.forEach(e=>{const el=e.target;el._vis=e.isIntersecting;
  if(e.isIntersecting)renderPage(el);
  else if(el._done){el.firstChild.width=0;el._done=false;el.classList.remove('rd')}})},{root:sc,rootMargin:'900px 0px'});
 pages.forEach(p=>pageObs.observe(p));
 function invalidate(){pages.forEach(el=>{el._done=false;
  if(el._busy){el._need=true;try{el._rt&&el._rt.cancel()}catch(e){}}
  else if(el._vis)renderPage(el);
  else{el.firstChild.width=0;el.classList.remove('rd')}})}
 let tInv=0;const later=()=>{clearTimeout(tInv);tInv=setTimeout(invalidate,140)};

 /* phóng to / thu nhỏ */
 const base=()=>Math.max(240,Math.min(1000,sc.clientWidth-14));
 function applyZoom(){
  const mid=sc.scrollHeight?(sc.scrollTop+sc.clientHeight/2)/sc.scrollHeight:0;
  col.style.width=Math.round(base()*z)+'px';zv.textContent=Math.round(z*100)+'%';
  if(sc.scrollHeight)sc.scrollTop=mid*sc.scrollHeight-sc.clientHeight/2;later()}
 const setZ=v=>{z=clamp(Math.round(v*100)/100,.5,3);applyZoom()};
 let lastW=0;const ro=new ResizeObserver(()=>{const w=sc.clientWidth;if(w===lastW)return;lastW=w;applyZoom()});ro.observe(sc);
 sc.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();setZ(z*(e.deltaY<0?1.1:.9))}},{passive:false});
 applyZoom();

 /* trang hiện tại */
 const pageTop=i=>pages[i].offsetTop;
 function whichPage(){const y=sc.scrollTop-col.offsetTop+Math.min(120,sc.clientHeight/3);let lo=0,hi=N-1;while(lo<hi){const m=(lo+hi+1)>>1;if(pageTop(m)<=y)lo=m;else hi=m-1}return lo}
 let raf=0;
 function onScroll(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const c=whichPage();if(c!==cur)setCur(c)})}
 sc.addEventListener('scroll',onScroll,{passive:true});
 function setCur(c){cur=c;pn.textContent='Trang '+(c+1)+'/'+N;if(document.activeElement!==inp)inp.value=c+1;
  if(tab==='pg'&&!dr.hidden){ths.forEach((b,i)=>b.classList.toggle('cur',i===c));const b=ths[c];if(b)b.scrollIntoView({block:'nearest'})}}
 function goPage(i,smooth){i=clamp(i,0,N-1);sc.scrollTo({top:pageTop(i)+col.offsetTop-4,behavior:smooth?'smooth':'auto'});setCur(i)}

 /* cột trang thu nhỏ */
 let thBuilt=false;
 const thObs=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const b=e.target;thObs.unobserve(b);renderThumb(b)})},{root:db,rootMargin:'300px 0px'});
 async function renderThumb(b){try{const i=+b.dataset.i,p=await pdf.getPage(i+1);if(dead)return;const v0=p.getViewport({scale:1}),w=b.firstChild.clientWidth||110,s=w/v0.width*dpr(),v=p.getViewport({scale:s}),cv=b.firstChild.firstChild;cv.width=Math.max(1,Math.floor(v.width));cv.height=Math.max(1,Math.floor(v.height));await p.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;b._done=1}catch(e){}}
 function buildThumbs(){db.innerHTML='';const g=document.createElement('div');g.className='nvp-thg';ths.length=0;
  for(let i=0;i<N;i++){const b=document.createElement('button');b.type='button';b.className='nvp-th'+(i===cur?' cur':'');b.dataset.i=i;
   b.innerHTML='<span class="nvp-tc" style="aspect-ratio:'+(pages[i]._r||ratio0)+'"><canvas></canvas></span>Trang '+(i+1);g.appendChild(b);ths.push(b)}
  db.appendChild(g);ths.forEach(b=>thObs.observe(b));thBuilt=true}
 function showTab(t){tab=t;host.querySelectorAll('.nvp-tab').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
  host.querySelector('.nvp-dt').style.display=t==='pg'?'flex':'none';
  if(t==='pg'){if(!thBuilt)buildThumbs();else{db.innerHTML='';const g=document.createElement('div');g.className='nvp-thg';ths.forEach(b=>{g.appendChild(b);b.classList.toggle('cur',+b.dataset.i===cur)});db.appendChild(g);ths.forEach(b=>{if(!b._done)thObs.observe(b)})}
   const b=ths[cur];if(b)setTimeout(()=>b.scrollIntoView({block:'nearest'}),0)}
  else{db.innerHTML='';if(!tocItems||!tocItems.length){db.innerHTML='<div class="nvp-empty">Tài liệu chưa có mục lục.</div>';return}
   tocItems.forEach((it,k)=>{const b=document.createElement('button');b.type='button';b.className='nvp-li';b.dataset.k=k;b.style.paddingLeft=(8+it.d*14)+'px';b.textContent=it.t;db.appendChild(b)})}}
 function toggleDrawer(on){if(on===undefined)on=dr.hidden;dr.hidden=!on;navB.classList.toggle('on',on);if(on)showTab(tab)}
 /* mục lục (nếu file có) */
 (async()=>{try{const ol=await pdf.getOutline();if(!ol||!ol.length||dead)return;const out=[];const walk=(a,d)=>a.forEach(x=>{if(x.dest)out.push({t:(x.title||'').trim()||'(không tên)',dest:x.dest,d:Math.min(d,4)});if(x.items&&x.items.length)walk(x.items,d+1)});walk(ol,0);
  if(!out.length)return;tocItems=out;host.querySelector('.nvp-tab[data-t="toc"]').hidden=false}catch(e){}})();
 async function tocGo(k){const it=tocItems&&tocItems[k];if(!it)return;try{let d=it.dest;if(typeof d==='string')d=await pdf.getDestination(d);if(!Array.isArray(d))return;const r=d[0];const i=typeof r==='object'&&r!==null?await pdf.getPageIndex(r):+r;if(i>=0)goPage(i,true);if(matchMedia('(max-width:700px)').matches)toggleDrawer(false)}catch(e){}}

 host.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-a],[data-t],.nvp-th,.nvp-li');if(!t||!host.contains(t))return;
  if(t.classList.contains('nvp-th')){goPage(+t.dataset.i,true);if(matchMedia('(max-width:700px)').matches)toggleDrawer(false);return}
  if(t.classList.contains('nvp-li')){tocGo(+t.dataset.k);return}
  if(t.dataset.t){showTab(t.dataset.t);return}
  const a=t.dataset.a;
  if(a==='nav')toggleDrawer();else if(a==='close')toggleDrawer(false);
  else if(a==='zi')setZ(z+.25);else if(a==='zo')setZ(z-.25);else if(a==='fit')setZ(1);
  else if(a==='go'){goPage((parseInt(inp.value,10)||1)-1,true)}
  else if(a==='dl'&&canDl)saveBlob(u,n)});
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();goPage((parseInt(inp.value,10)||1)-1,true);inp.blur()}});
 /* chế độ chỉ xem: chặn chuột phải và phím tải/in */
 if(!canDl){host.addEventListener('contextmenu',e=>e.preventDefault());host.addEventListener('dragstart',e=>e.preventDefault());
  keyG=e=>{if(!document.body.contains(o))return;const k=(e.key||'').toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='p'))e.preventDefault()};document.addEventListener('keydown',keyG,true)}
 if(window.innerWidth>=1000)toggleDrawer(true);
};
})();
