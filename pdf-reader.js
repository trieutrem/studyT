import * as pdf from './vendor/pdfjs/pdf.min.mjs';
pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
export function createReader(host,url,start,t,onPage,onAction){
  const task=pdf.getDocument({url,isEvalSupported:false,disableAutoFetch:true,disableStream:true});
  const rail=document.createElement('div'),bar=document.createElement('div');
  rail.className='pdf-rail';bar.className='pdf-bar';
  host.replaceChildren(bar,rail);
  const picker=document.createElement('input');picker.type='number';picker.min=1;
  picker.setAttribute('aria-label',t('Trang','Page'));
  const total=document.createElement('span');
  function control(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
  const select=control(t('Khoanh vùng','Select region'),()=>{
    clear();rail.classList.toggle('selecting');select.setAttribute('aria-pressed',rail.classList.contains('selecting'));
  });
  bar.append(t('Trang','Page'),picker,total,select);
  const box=document.createElement('div');box.className='pdf-box';
  const actions=document.createElement('div');actions.className='pdf-actions';
  actions.append(control(t('Hỏi FromtremAI','Ask FromtremAI'),()=>{actions.remove();onAction(1)}),control(t('Ghi chú','Note'),()=>{actions.remove();onAction(0)}),control('×',()=>clear()));
  let doc,observer,disposed=false,region=null,drag=null,shot=null;
  const pages=[];
  /* v101: lớp chữ để bôi đen, thanh "Thành thẻ / Hỏi AI" tại chỗ */
  const pick=document.createElement('div');pick.className='pdf-pick';pick.setAttribute('role','toolbar');
  let picked=null,wait=0;
  const chosen=()=>{const s=document.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const r=s.getRangeAt(0),from=(r.startContainer.parentElement||r.startContainer).closest?.('.pdf-sheet');if(!from||!rail.contains(from))return null;const text=s.toString().replace(/-\s*\n\s*/g,'').replace(/\s+/g,' ').trim().slice(0,3000);return text.length<3?null:{text,page:+from.dataset.n,rect:r.getBoundingClientRect()}};
  for(const [label,n] of [[t('Thành thẻ','Make a card'),2],[t('Hỏi AI','Ask AI'),3]]){const b=control(label,()=>{const p=picked;pick.remove();document.getSelection().removeAllRanges();if(p)onAction(n,p)});b.onpointerdown=e=>e.preventDefault();pick.append(b)}
  const seePick=()=>{clearTimeout(wait);wait=setTimeout(()=>{picked=disposed?null:chosen();if(!picked){pick.remove();return}document.body.append(pick);const r=picked.rect,w=pick.offsetWidth,below=r.bottom+8;pick.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';pick.style.top=(below+44>innerHeight?Math.max(6,r.top-48):below)+'px'},240)};
  document.addEventListener('selectionchange',seePick);rail.addEventListener('scroll',seePick,{passive:true});
  async function letters(p,el,token){if(!pdf.TextLayer)return;const src=await p.getTextContent();if(disposed||el.token!==token)return;el.querySelector('.pdf-text')?.remove();const box=document.createElement('div');box.className='pdf-text';const v=p.getViewport({scale:1}),fit=()=>box.style.setProperty('--scale-factor',el.clientWidth/v.width);fit();el.append(box);el.fit?.disconnect();el.fit=new ResizeObserver(fit);el.fit.observe(el);await new pdf.TextLayer({textContentSource:src,container:box,viewport:v}).render()}
  function clear(){region=null;shot=null;drag=null;box.remove();actions.remove()}
  function paint(el,r){el.append(box);Object.assign(box.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w*100+'%',height:r.h*100+'%'})}
  function go(n,r){const el=pages[Math.max(1,Math.min(pages.length,n))-1];if(!el)return;clear();rail.scrollTop=el.offsetTop;if(r){paint(el,r)}}
  picker.onchange=()=>go(Math.trunc(+picker.value)||1);
  rail.onscroll=()=>{const center=rail.scrollTop+Math.min(rail.clientHeight*.45,220);let lo=0,hi=pages.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(pages[mid].offsetTop<=center)lo=mid;else hi=mid-1}const el=pages[lo];if(el){picker.value=el.dataset.n;onPage(+el.dataset.n)}};
  function point(e,el){const b=el.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))]}
  rail.onpointerdown=e=>{const el=e.target.closest('.pdf-sheet');if(!rail.classList.contains('selecting')||!el?.querySelector('canvas'))return;clear();drag={el,start:point(e,el)};rail.setPointerCapture(e.pointerId)};
  rail.onpointermove=e=>{if(!drag)return;const {el,start:[a,b]}=drag,[x,y]=point(e,el);region={x:Math.min(x,a),y:Math.min(y,b),w:Math.abs(x-a),h:Math.abs(y-b),page:+el.dataset.n};paint(el,region)};
  rail.onpointercancel=clear;
  rail.onpointerup=e=>{if(!drag)return;rail.onpointermove(e);const original=drag.el.querySelector('canvas');drag=null;rail.classList.remove('selecting');select.setAttribute('aria-pressed','false');if(!original||region.w*original.width<4||region.h*original.height<4){clear();return}
    const c=document.createElement('canvas');c.width=Math.ceil(region.w*original.width);c.height=Math.ceil(region.h*original.height);
    c.getContext('2d').drawImage(original,region.x*original.width,region.y*original.height,c.width,c.height,0,0,c.width,c.height);
    shot=new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.94));box.append(actions);
  };
  task.promise.then(async result=>{
    if(disposed)return;doc=result;const first=await doc.getPage(1);if(disposed)return;
    const size=first.getViewport({scale:1});
    observer=new IntersectionObserver(entries=>{for(const {target:el,isIntersecting} of entries){
      const token=Symbol();el.token=token;
      if(!isIntersecting){el.querySelector('canvas')?.remove();el.querySelector('.pdf-text')?.remove();el.fit?.disconnect();continue}
      (async()=>{const p=await doc.getPage(+el.dataset.n);if(disposed||el.token!==token)return;
        const viewport=p.getViewport({scale:1});el.style.aspectRatio=viewport.width+'/'+viewport.height;
        const view=p.getViewport({scale:Math.min(2.5,2100/Math.max(viewport.width,viewport.height))});
        const c=document.createElement('canvas');c.width=Math.ceil(view.width);c.height=Math.ceil(view.height);
        await p.render({canvasContext:c.getContext('2d'),viewport:view}).promise;
        if(!disposed&&el.token===token){el.querySelector('canvas')?.remove();el.prepend(c);letters(p,el,token).catch(()=>{})}
      })().catch(()=>{if(!disposed&&el.token===token)el.append(t('Lỗi đọc trang','Page unavailable'))});
    }},{root:rail,rootMargin:'50% 0px'});
    for(let n=1;n<=doc.numPages;n++){const el=document.createElement('div');el.className='pdf-sheet';el.dataset.n=n;el.style.aspectRatio=size.width+'/'+size.height;rail.append(el);pages.push(el);observer.observe(el)}
    total.textContent='/ '+doc.numPages;picker.max=doc.numPages;picker.value=Math.min(start,doc.numPages);go(+picker.value);onPage(+picker.value);
  }).catch(()=>{if(!disposed)bar.append(t('Không mở được PDF.','Unable to open PDF.'))});
  return {go,clear,get region(){return region},get shot(){return shot},dispose(){disposed=true;clearTimeout(wait);pick.remove();document.removeEventListener('selectionchange',seePick);observer?.disconnect();task.destroy()}};
}
