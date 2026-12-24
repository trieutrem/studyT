(function(){
if(window.__qa)return;window.__qa=1;
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isAdm=()=>typeof me!=='undefined'&&!!me&&me.role==='admin';
const uid=()=>(typeof me!=='undefined'&&me&&me.id)||null;
const rid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const SQL_MSG='Chưa cấu hình chú thích: hãy chạy file studyt_annotations.sql trong Supabase (SQL Editor) rồi tải lại trang.';
const needSql=m=>/doc_notes|doc_note_versions|allow_download|relation|schema cache|does not exist|not found/i.test(m||'');
const IC={
 hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V13m0-2.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.7-2.3L4 15.5a1.6 1.6 0 0 1 2.4-2L8 15"/>',
 hl:'<path d="M9 11l-5 5v4h4l5-5"/><path d="M14.5 5.5l4 4-7.5 7.5-4-4z"/><path d="M13 20h8"/>',
 ul:'<path d="M7 4v7a5 5 0 0 0 10 0V4"/><path d="M5 20h14"/>',
 nt:'<path d="M4 4h16v11l-5 5H4z"/><path d="M15 20v-5h5"/><path d="M8 9h8M8 13h4"/>',
 dr:'<path d="M4 20l1-4L17 4a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
 bm:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
 nav:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
 srch:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
 read:'<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',
 hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
 car:'<path d="M6 9l6 6 6-6"/>',
 pen:'<path d="M4 20l1-4L17 4a2.1 2.1 0 0 1 3 3L8 19z"/>',
 hipen:'<path d="M8 3l13 13-5 5L3 8z"/><path d="M3 21h6"/>',
 erase:'<path d="M20 20H9L3.5 14.5a2 2 0 0 1 0-2.8L12 3.2a2 2 0 0 1 2.8 0l6 6a2 2 0 0 1 0 2.8L12 20"/><path d="M7 11l6 6"/>',
 ci:'<circle cx="12" cy="12" r="8"/>',sq:'<rect x="4" y="4" width="16" height="16" rx="1.5"/>',ar:'<path d="M5 19L19 5"/><path d="M9 5h10v10"/>',
 txt:'<path d="M5 6V4h14v2"/><path d="M12 4v16"/><path d="M9 20h6"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 note:'<path d="M5 4h14v10l-5 6H5z"/>',dl:'<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.6-2.4 2-2.4 3.6"/><path d="M12 17.3h.01"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[k]||'')+'</svg>';
const HLC=['#fde047','#fbbf24','#fb923c','#f87171','#f472b6','#e879f9','#a78bfa','#60a5fa','#22d3ee','#2dd4bf','#4ade80','#a3e635','#9ca3af'];
const ULK=[['ul','Gạch chân đơn'],['dul','Gạch chân đôi'],['st','Gạch ngang văn bản'],['wv','Gạch chân nét lượn sóng']];
const PAL=['#ef4444','#2563eb','#16a34a','#f59e0b','#7c3aed','#111827'];
const NTC=['#fde68a','#bfdbfe','#fbcfe8','#bbf7d0','#fed7aa'];
const TS={k:'hand',hl:{c:'#fde047',o:.5,w:16},ul:{k:'ul',c:'#ef4444'},nt:{c:'#fde68a'},dr:{c:'#ef4444',w:3},hp:{c:'#fde047',w:14},tx:{c:'#111827',sz:16}};
const RD=Object.assign({night:false,br:1,ct:1,zoom:1,two:false,single:false},(()=>{try{return JSON.parse(localStorage.getItem('qa_rd')||'{}')}catch(e){return{}}})());
let S=null,art=null,col=null,bar=null,dv=null,srch=null,pop=null,drawer=null,rail=null,B=[],P=[],pg=0,hits=[],hitI=-1,saveInflight=null;
const fmtT=t=>t?new Date(t).toLocaleString(document.documentElement.lang==='en'?'en-GB':'vi-VN',{dateStyle:'short',timeStyle:'short'}):'—';
const fmtH=t=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
/* ---------- engine văn bản ---------- */
function tnodes(){const w=document.createTreeWalker(art,NodeFilter.SHOW_TEXT,{acceptNode(n){if(!n.nodeValue)return 2;const p=n.parentElement;if(!p||p.closest('.qa-ov,.qa-ovh,.qa-pins,script,style'))return 2;return 1}});const r=[];let pos=0,n;while(n=w.nextNode()){r.push({n,s:pos,e:pos+n.nodeValue.length});pos+=n.nodeValue.length}r.total=pos;return r}
function fullText(l){return l.map(x=>x.n.nodeValue).join('')}
function toPos(c,o,l){
 if(c.nodeType===3){const it=l.find(x=>x.n===c);if(it)return it.s+o;return null}
 const t=c.childNodes[o];
 if(t){const it=l.find(x=>t===x.n||t.contains(x.n)||(t.compareDocumentPosition(x.n)&Node.DOCUMENT_POSITION_FOLLOWING));return it?it.s:l.total}
 const ins=l.filter(x=>c.contains(x.n));if(ins.length)return ins[ins.length-1].e;
 const it=l.find(x=>!c.contains(x.n)&&(c.compareDocumentPosition(x.n)&Node.DOCUMENT_POSITION_FOLLOWING));return it?it.s:l.total}
function wrapRange(s,e,make,l0){const l=l0||tnodes(),out=[];for(const it of l){if(it.e<=s||it.s>=e)continue;const a=Math.max(s,it.s)-it.s,b=Math.min(e,it.e)-it.s;let n=it.n;if(a>0)n=n.splitText(a);if(b-a<n.nodeValue.length)n.splitText(b-a);const el=make();n.parentNode.insertBefore(el,n);el.appendChild(n);out.push(el)}return out}
function unwrapAll(sel){art.querySelectorAll(sel).forEach(el=>{const p=el.parentNode;if(!p)return;while(el.firstChild)p.insertBefore(el.firstChild,el);p.removeChild(el);p.normalize()})}
function rangeAt(s,e){const l=tnodes(),r=document.createRange();let a=null,b=null;for(const it of l){if(!a&&it.e>s){a=[it.n,s-it.s]}if(it.s<e){b=[it.n,Math.min(e,it.e)-it.s]}}if(!a||!b)return null;try{r.setStart(a[0],a[1]);r.setEnd(b[0],b[1])}catch(x){return null}return r}
const fold=s=>{let o='';for(let i=0;i<s.length;i++){let c=s.charAt(i);if(c==='đ')c='d';else if(c==='Đ')c='D';else{const d=c.normalize('NFD').charAt(0);c=d||c}o+=c.toLowerCase().charAt(0)||c}return o};
function heal(a,ft){const q=a.q||'';if(a.e>ft.length)a.e=Math.min(a.e,ft.length);if(!q)return a.e>a.s;const cmp=q.slice(0,300);if(ft.substr(a.s,cmp.length)===cmp)return true;let best=-1,i=-1;while((i=ft.indexOf(cmp,i+1))>=0){if(best<0||Math.abs(i-a.s)<Math.abs(best-a.s))best=i;if(i>a.s+4000)break}if(best<0)return false;const len=a.e-a.s;a.s=best;a.e=best+len;return true}
/* ---------- khối (block) để neo hình vẽ ---------- */
function calcBlocks(){const set='p,h1,h2,h3,h4,h5,h6,li,pre,blockquote,td,th,div',arr=[];art.dataset.qb='-1';art.querySelectorAll('figure,'+set).forEach(el=>{if(el.closest('.qa-ov,.qa-ovh,.qa-pins'))return;if(el.matches('figure')){if(el.parentElement.closest('figure'))return;arr.push(el);return}if(el.closest('figure'))return;if(el.querySelector(set))return;arr.push(el)});arr.forEach((el,i)=>{el.dataset.qb=i;if(getComputedStyle(el).position==='static')el.style.position='relative'});return arr}
const blk=b=>b<0?art:B[b]||art;
function calcPages(){const kids=[...art.children].filter(n=>!n.classList.contains('qa-pins'));P=[];if(kids.some(n=>n.matches('figure.sd-pg'))){let cur=[];kids.forEach(n=>{cur.push(n);if(n.matches('figure.sd-pg')){P.push({nodes:cur,fig:n,label:String(P.length+1),title:''});cur=[]}});if(cur.length&&P.length)P[P.length-1].nodes.push(...cur)}else{let cur=null;kids.forEach(n=>{if(/^H[12]$/.test(n.tagName)||!cur){cur={nodes:[],fig:null,label:'',title:''};P.push(cur)}cur.nodes.push(n)});P.forEach((p,i)=>{p.label=String(i+1);const h=p.nodes.find(n=>/^H[1-6]$/.test(n.tagName));p.title=h?h.textContent.trim().slice(0,70):''})}if(!P.length&&kids.length)P=[{nodes:kids,fig:null,label:'1',title:''}]}
const pageOf=el=>{for(let i=0;i<P.length;i++)if(P[i].nodes.some(n=>n===el||n.contains(el)))return i;return 0};
function curPage(){const y=150;for(let i=0;i<P.length;i++){const n=P[i].nodes.find(x=>!x.classList.contains('qa-hide')&&x.getBoundingClientRect().height>0);if(!n)continue;const r=n.getBoundingClientRect();const last=P[i].nodes.filter(x=>!x.classList.contains('qa-hide')).pop();const bt=last.getBoundingClientRect().bottom;if(bt>y)return i}return Math.max(0,P.length-1)}
function curBlock(){const y=150;for(let i=0;i<B.length;i++){const r=B[i].getBoundingClientRect();if(r.height>0&&r.bottom>y)return i}return 0}
/* ---------- vẽ lại tất cả chú thích ---------- */
function ensurePins(){let p=art.querySelector(':scope>.qa-pins');if(!p){p=document.createElement('div');p.className='qa-pins';art.appendChild(p)}return p}
function mkEl(t,a){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e}
function ovSvg(el,cls){cls=cls||'qa-ov';let ov=el.querySelector(':scope>.'+cls);if(!ov){ov=document.createElement('div');ov.className=cls;const s=document.createElementNS(NS,'svg');ov.appendChild(s);el.appendChild(ov)}const s=ov.firstChild;const w=el.offsetWidth||el.clientWidth,h=el.offsetHeight||el.clientHeight;s.setAttribute('width',w);s.setAttribute('height',h);return{s,w,h}}
function wavePath(x1,x2,y,amp){let d='M'+x1+' '+y,up=1;for(let x=x1;x<x2;x+=5){d+=' q2.5 '+(-amp*up)+' 5 0';up=-up}return d}
function smoothD(pts,w,h){const P=pts.map(p=>[p[0]*w,p[1]*h]),f=n=>n.toFixed(1);if(P.length<3)return P.map((p,i)=>(i?'L':'M')+f(p[0])+' '+f(p[1])).join(' ')+(P.length===1?' l.1 0':'');let d='M'+f(P[0][0])+' '+f(P[0][1]);for(let i=1;i<P.length-1;i++){const m=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];d+=' Q'+f(P[i][0])+' '+f(P[i][1])+' '+f(m[0])+' '+f(m[1])}const l=P[P.length-1];return d+' L'+f(l[0])+' '+f(l[1])}
function drawAnn(g,a,w,h){
 const c=a.c||'#ef4444';
 if(a.t==='dr'){const d=smoothD(a.pts,w,h);
  g.appendChild(mkEl('path',{d,stroke:'transparent','stroke-width':Math.max(18,a.w||0),fill:'none','stroke-linecap':'round','stroke-linejoin':'round'}));
  const hp=a.k==='hi';const p=mkEl('path',{d,stroke:c,'stroke-width':a.w||3,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',opacity:hp?(a.o==null?.38:a.o):1});if(hp){p.style.mixBlendMode='multiply';p.setAttribute('data-hl','1')}g.appendChild(p)}
 else if(a.t==='sh'){const x1=a.x1*w,y1=a.y1*h,x2=a.x2*w,y2=a.y2*h,at={stroke:c,'stroke-width':a.w||3,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
  if(a.k==='ci'){const cx=(x1+x2)/2,cy=(y1+y2)/2,rx=Math.abs(x2-x1)/2,ry=Math.abs(y2-y1)/2;g.appendChild(mkEl('ellipse',{cx,cy,rx,ry,stroke:'transparent','stroke-width':18,fill:'none'}));g.appendChild(mkEl('ellipse',Object.assign({cx,cy,rx,ry},at)))}
  else if(a.k==='sq'){const r={x:Math.min(x1,x2),y:Math.min(y1,y2),width:Math.abs(x2-x1),height:Math.abs(y2-y1),rx:2};g.appendChild(mkEl('rect',Object.assign({},r,{stroke:'transparent','stroke-width':18,fill:'none'})));g.appendChild(mkEl('rect',Object.assign({},r,at)))}
  else{const ang=Math.atan2(y2-y1,x2-x1),L=Math.max(12,(a.w||3)*4.5),p1=[x2-L*Math.cos(ang-.42),y2-L*Math.sin(ang-.42)],p2=[x2-L*Math.cos(ang+.42),y2-L*Math.sin(ang+.42)];const d='M'+x1+' '+y1+' L'+x2+' '+y2+' M'+p1[0]+' '+p1[1]+' L'+x2+' '+y2+' L'+p2[0]+' '+p2[1];g.appendChild(mkEl('path',{d,stroke:'transparent','stroke-width':18,fill:'none'}));g.appendChild(mkEl('path',Object.assign({d},at)))}}
 else if(a.t==='rg'){const x=a.x*w,y=a.y*h,rw=a.w*w,rh=a.h*h;
  if(a.k==='hl'){const r=mkEl('rect',{x,y,width:rw,height:rh,fill:c,opacity:a.o==null?.5:a.o,rx:2});r.style.mixBlendMode='multiply';g.appendChild(r)}
  else{const st={stroke:c,'stroke-width':2,fill:'none','stroke-linecap':'round'};g.appendChild(mkEl('rect',{x,y,width:rw,height:rh,fill:'transparent'}));
   if(a.k==='ul')g.appendChild(mkEl('path',Object.assign({d:'M'+x+' '+(y+rh)+' h'+rw},st)));
   else if(a.k==='dul'){g.appendChild(mkEl('path',Object.assign({d:'M'+x+' '+(y+rh-2)+' h'+rw},st)));g.appendChild(mkEl('path',Object.assign({d:'M'+x+' '+(y+rh+2)+' h'+rw},st)))}
   else if(a.k==='st')g.appendChild(mkEl('path',Object.assign({d:'M'+x+' '+(y+rh/2)+' h'+rw},st)));
   else g.appendChild(mkEl('path',Object.assign({d:wavePath(x,x+rw,y+rh,2.2)},st)))}}}
function paintOv(){art.querySelectorAll('.qa-ov,.qa-ovh').forEach(o=>o.remove());if(!S||S.hideAnn)return;const by={},byh={};S.anns.forEach(a=>{if(a.t==='dr'||a.t==='sh'||a.t==='rg'){const m=((a.t==='dr'&&a.k==='hi')||(a.t==='rg'&&a.k==='hl'))?byh:by;(m[a.b]=m[a.b]||[]).push(a)}});
 [[by,'qa-ov'],[byh,'qa-ovh']].forEach(([m,cls])=>Object.keys(m).forEach(b=>{const el=blk(+b);const{s,w,h}=ovSvg(el,cls);m[b].forEach(a=>{const g=mkEl('g',{'data-id':a.id});drawAnn(g,a,w,h);s.appendChild(g)})}))}
function anchorXY(an){const ar=art.getBoundingClientRect();if(an.ty==='tx'){const r=rangeAt(an.s,an.e);if(!r)return null;const rr=r.getClientRects()[0]||r.getBoundingClientRect();if(!rr||(!rr.width&&!rr.height))return null;return{x:rr.left-ar.left-art.clientLeft,y:rr.top-ar.top-art.clientTop,w:rr.width,h:rr.height}}const el=blk(an.b),r=el.getBoundingClientRect();if(!r.width&&!r.height)return null;return{x:r.left-ar.left-art.clientLeft+an.x*r.width,y:r.top-ar.top-art.clientTop+an.y*r.height}}
function paintPins(){const L=ensurePins();L.innerHTML='';if(!S||S.hideAnn)return;const aw=art.clientWidth;
 S.anns.forEach(a=>{
  if(a.t==='nt'){const p=anchorXY(a.an);if(!p)return;const pin=document.createElement('button');pin.type='button';pin.className='qa-pin';pin.dataset.id=a.id;pin.style.cssText='left:'+Math.round(p.x)+'px;top:'+Math.round(p.y)+'px;--c:'+a.c;pin.innerHTML=svg('note');pin.title=a.txt?a.txt.slice(0,80):'Ghi chú';L.appendChild(pin);
   if(a.open){const card=document.createElement('div');card.className='qa-card';card.dataset.id=a.id;card.style.cssText='--c:'+a.c+';left:'+Math.round(clamp(p.x+10,6,aw-250))+'px;top:'+Math.round(p.y+26)+'px';
    card.innerHTML='<textarea placeholder="Nhập ghi chú…" rows="3">'+esc(a.txt)+'</textarea><div class="qa-ct">'+NTC.map(c=>'<button type="button" data-nc="'+c+'" style="background:'+c+'"></button>').join('')+'<button type="button" class="qa-ib" data-a="ntclose">Thu gọn</button><button type="button" class="qa-ib" data-a="ntdel">Xóa</button></div>';L.appendChild(card)}}
  else if(a.t==='tx'){const el=blk(a.b),r=el.getBoundingClientRect(),ar=art.getBoundingClientRect();if(!r.width&&!r.height)return;const d=document.createElement('div');d.className='qa-tx';d.dataset.id=a.id;d.textContent=a.txt;d.style.cssText='left:'+Math.round(r.left-ar.left-art.clientLeft+a.x*r.width)+'px;top:'+Math.round(r.top-ar.top-art.clientTop+a.y*r.height)+'px;color:'+a.c+';font-size:'+(a.sz||16)+'px';L.appendChild(d)}})}
function paintMarks(){unwrapAll('.qa-m');if(!S||S.hideAnn)return;const l=tnodes(),ft=fullText(l);S.anns.forEach(a=>{if(a.t==='mk'||(a.t==='nt'&&a.an&&a.an.ty==='tx')){const r=a.t==='mk'?a:a.an;a.orph=!heal(r,ft);if(a.orph)return;wrapRange(r.s,r.e,()=>{const sp=document.createElement('span');sp.className='qa-m '+(a.t==='mk'?'qa-k-'+a.k:'qa-k-nt');sp.dataset.id=a.id;sp.style.setProperty('--c',a.c);if(a.o!=null)sp.style.setProperty('--o',a.o);return sp})}})}
function paintAll(){if(!S||!art)return;paintMarks();paintOv();paintPins();refreshDrawer();}
/* ---------- trạng thái, lưu, phiên bản ---------- */
const ULNAME={ul:'Gạch chân đơn',dul:'Gạch chân đôi',st:'Gạch ngang',wv:'Gạch chân lượn sóng'};
const newS=id=>({id,dl:false,permMissing:false,dbMissing:false,anns:[],bms:[],groups:[],log:[],u:[],r:[],lastEdit:0,lastSaved:0,dirty:false,bdirty:false,stat:'',hideAnn:false});
const canSave=()=>!!S&&!S.dbMissing&&!!uid();
const dlAllowed=()=>isAdm()||(!!S&&S.dl);
const ser=()=>JSON.stringify({anns:S.anns,bms:S.bms,groups:S.groups});
const des=s=>{const o=JSON.parse(s);S.anns=o.anns||[];S.bms=o.bms||[];S.groups=o.groups||[]};
const addLog=l=>{S.log.push({t:Date.now(),a:l[0],k:l[1]||'',s:String(l[2]||'').slice(0,80)});if(S.log.length>300)S.log.splice(0,S.log.length-300)};
function mut(fn,log,np){S.u.push(ser());if(S.u.length>80)S.u.shift();S.r=[];fn();if(log)addLog(log);S.lastEdit=Date.now();S.bdirty=true;if(!np)paintAll();touchSave();ui()}
function quiet(fn){fn();S.lastEdit=Date.now();paintPins();touchSave();ui()}
function undo(){if(!S||!S.u.length)return;S.r.push(ser());des(S.u.pop());addLog(['undo','','']);S.lastEdit=Date.now();paintAll();touchSave();ui()}
function redo(){if(!S||!S.r.length)return;S.u.push(ser());des(S.r.pop());addLog(['redo','','']);S.lastEdit=Date.now();paintAll();touchSave();ui()}
function touchSave(){S.dirty=true;clearTimeout(S.st);if(canSave())S.st=setTimeout(()=>save(),1500)}
async function save(){if(!canSave()||!S.dirty)return;clearTimeout(S.st);const my=S;S.stat='sav';ui();S.dirty=false;
 const row={doc_id:String(S.id),user_id:uid(),data:{v:1,anns:S.anns,bms:S.bms,groups:S.groups,log:S.log,edited:S.lastEdit},updated_at:new Date().toISOString()};
 let error=null;try{error=(await sb.from('doc_notes').upsert(row,{onConflict:'doc_id,user_id'})).error}catch(e){error={message:String(e)}}
 if(S!==my)return;if(error){S.dirty=true;S.stat=needSql(error.message)?(S.dbMissing=true,'sql'):'err';ui();return}S.lastSaved=Date.now();S.stat='ok';ui()}
async function addVersion(kind,label){if(!canSave())return{error:{message:'no'}};const snap={anns:S.anns,bms:S.bms,groups:S.groups,edited:S.lastEdit};
 const r=await sb.from('doc_note_versions').insert({doc_id:String(S.id),user_id:uid(),kind,label:label||'',data:snap});
 if(!r.error){try{const o=await sb.from('doc_note_versions').select('id').eq('doc_id',String(S.id)).eq('user_id',uid()).order('created_at',{ascending:false}).range(40,200);if(o.data&&o.data.length)await sb.from('doc_note_versions').delete().in('id',o.data.map(x=>x.id))}catch(e){}}return r}
setInterval(async()=>{if(S&&canSave()&&S.bdirty){S.bdirty=false;await save();await addVersion('auto','Tự sao lưu')}},600000);
async function loadState(id){let perm=false,pe=null;
 try{const r=await sb.from('study_docs').select('allow_download').eq('id',id).maybeSingle();if(r.error)pe=r.error.message;else perm=!!(r.data&&r.data.allow_download)}catch(e){pe=String(e)}
 S.dl=perm;S.permMissing=!!(pe&&needSql(pe));
 try{const r=await sb.from('doc_notes').select('data,updated_at').eq('doc_id',String(id)).eq('user_id',uid()).maybeSingle();
  if(r.error){if(needSql(r.error.message))S.dbMissing=true}
  else if(r.data&&r.data.data){const d=r.data.data;S.anns=d.anns||[];S.bms=d.bms||[];S.groups=d.groups||[];S.log=d.log||[];S.lastSaved=Date.parse(r.data.updated_at)||0;S.lastEdit=d.edited||S.lastSaved}}catch(e){S.dbMissing=true}}
async function setPerm(v){const r=await sb.from('study_docs').update({allow_download:v}).eq('id',S.id);if(r.error){toast(needSql(r.error.message)?SQL_MSG:r.error.message);return}S.dl=v;applyGuard();toast(v?'Đã cho phép học viên tải tài liệu này.':'Đã tắt quyền tải: học viên chỉ xem trực tuyến, không tải về được.');ui()}
function toast(m){let t=$('qaToast');if(!t){t=document.createElement('div');t.id='qaToast';t.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:400;max-width:min(92vw,520px);padding:10px 16px;border-radius:12px;background:#172033;color:#fff;font-size:13px;line-height:1.4;box-shadow:0 14px 34px rgba(0,0,0,.4);transition:opacity .25s;text-align:center';document.body.appendChild(t)}t.textContent=m;t.style.opacity=1;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>{t.style.opacity=0;setTimeout(()=>{t.style.display='none'},260)},3200)}
const annName=a=>a.t==='mk'?(a.k==='hl'?'Tô sáng':ULNAME[a.k]):a.t==='nt'?'Ghi chú':a.t==='dr'?(a.k==='hi'?'Tô sáng':'Nét vẽ'):a.t==='sh'?{ci:'Hình tròn',sq:'Hình vuông',ar:'Mũi tên'}[a.k]:a.t==='rg'?'Vùng đánh dấu':a.t==='tx'?'Chữ':'Chú thích';
const annDesc=a=>annName(a)+((a.q||a.txt)?': “'+String(a.txt||a.q).slice(0,60)+'”':'');
function delAnn(id){const a=S.anns.find(x=>x.id===id);if(!a)return;mut(()=>{S.anns=S.anns.filter(x=>x.id!==id)},['del',annName(a),a.q||a.txt||''])}
/* ---------- thao tác trên bài đọc ---------- */
const TEXTTOOLS=['ul','nt'],DRAWTOOLS=['pen','hipen','ci','sq','ar','txt','erase'],FREETOOLS=['hl'];
function selInfo(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;const r=s.getRangeAt(0);if(!art.contains(r.commonAncestorContainer))return null;const l=tnodes();let a=toPos(r.startContainer,r.startOffset,l),b=toPos(r.endContainer,r.endOffset,l);if(a==null||b==null)return null;if(b<a){const t=a;a=b;b=t}const ft=fullText(l);while(a<b&&/\s/.test(ft[a]))a++;while(b>a&&/\s/.test(ft[b-1]))b--;if(b-a<1)return null;return{s:a,e:b,q:ft.slice(a,Math.min(b,a+300))}}
function applySel(){if(!S||!TEXTTOOLS.includes(TS.k))return false;const si=selInfo();if(!si)return false;
 if(TS.k==='hl')mut(()=>S.anns.push({id:rid(),t:'mk',k:'hl',c:TS.hl.c,o:TS.hl.o,s:si.s,e:si.e,q:si.q,at:Date.now()}),['add','Tô sáng',si.q]);
 else if(TS.k==='ul')mut(()=>S.anns.push({id:rid(),t:'mk',k:TS.ul.k,c:TS.ul.c,s:si.s,e:si.e,q:si.q,at:Date.now()}),['add',ULNAME[TS.ul.k],si.q]);
 else{const a={id:rid(),t:'nt',c:TS.nt.c,txt:'',open:true,an:{ty:'tx',s:si.s,e:si.e,q:si.q},at:Date.now()};mut(()=>S.anns.push(a),['add','Ghi chú',si.q]);focusNote(a.id)}
 try{getSelection().removeAllRanges()}catch(e){}return true}
function focusNote(id){setTimeout(()=>{const t=art.querySelector('.qa-card[data-id="'+id+'"] textarea');if(t)t.focus()},30)}
let D=null,pdown=false,selT=null;
const blockOf=t=>{const el=t&&t.closest?t.closest('[data-qb]'):null;return el?{el,b:+el.dataset.qb}:{el:art,b:-1}};
function nrm(D,e){return[(e.clientX-D.rect.left)/Math.max(1,D.rect.width),(e.clientY-D.rect.top)/Math.max(1,D.rect.height)]}
function preview(){if(!D||!D.pts)return;const{s,w,h}=ovSvg(D.el,D.k==='hl'?'qa-ovh':'qa-ov');let g=s.querySelector('.qa-pv');if(g)g.remove();g=mkEl('g',{class:'qa-pv'});const a=buildShape(D);if(a)drawAnn(g,a,w,h);s.appendChild(g)}
function buildShape(D,final){const k=D.k,p0=D.pts[0],p1=D.pts[D.pts.length-1];
 if(k==='pen'||k==='hipen'||k==='hl'){let pts=D.pts;if(final&&pts.length>400){const st=Math.ceil(pts.length/400);pts=pts.filter((_,i)=>i%st===0||i===pts.length-1)}return{id:rid(),t:'dr',k:k==='pen'?'pn':'hi',c:k==='pen'?TS.dr.c:k==='hl'?TS.hl.c:TS.hp.c,w:k==='pen'?TS.dr.w:k==='hl'?TS.hl.w:TS.hp.w,o:k==='hl'?TS.hl.o:undefined,b:D.b,pts:pts.map(p=>[+p[0].toFixed(4),+p[1].toFixed(4)]),at:Date.now()}}
 if(k==='ci'||k==='sq'||k==='ar')return{id:rid(),t:'sh',k,c:TS.dr.c,w:TS.dr.w,b:D.b,x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],at:Date.now()};
 if(k==='rg'){const x=Math.min(p0[0],p1[0]),y=Math.min(p0[1],p1[1]);let w=Math.abs(p1[0]-p0[0]),h=Math.abs(p1[1]-p0[1]);const kk=TS.k==='hl'?'hl':TS.ul.k;if(kk!=='hl')h=Math.max(h,10/Math.max(1,D.rect.height));return{id:rid(),t:'rg',k:kk,c:TS.k==='hl'?TS.hl.c:TS.ul.c,o:TS.hl.o,b:D.b,x,y,w,h,at:Date.now()}}}
function eraseAt(e){const L=document.elementsFromPoint(e.clientX,e.clientY);for(const t of L){if(!art.contains(t))continue;const n=t.closest?t.closest('[data-id]'):null;if(n&&art.contains(n)&&n.dataset.id){delAnn(n.dataset.id);return}}}
function onDown(e){pdown=true;if(!S)return;const k=TS.k;if(e.target.closest&&e.target.closest('.qa-pins')&&k!=='erase')return;if(e.pointerType==='mouse'&&e.button!==0)return;
 if(k==='erase'){e.preventDefault();eraseAt(e);D={erase:1};try{art.setPointerCapture(e.pointerId)}catch(x){}return}
 const bo=blockOf(e.target);
 if(k==='ul'){const fig=e.target.closest&&e.target.closest('figure.sd-pg');if(!fig||fig.querySelector('.sd-tl'))return;e.preventDefault();const f=blockOf(fig);D={k:'rg',el:f.el,b:f.b,rect:f.el.getBoundingClientRect(),pts:[],pid:e.pointerId};D.pts=[nrm(D,e)];try{art.setPointerCapture(e.pointerId)}catch(x){}return}
 if(['pen','hipen','ci','sq','ar','hl'].includes(k)){e.preventDefault();D={k,el:bo.el,b:bo.b,rect:bo.el.getBoundingClientRect(),pts:[],pid:e.pointerId};D.pts=[nrm(D,e)];try{art.setPointerCapture(e.pointerId)}catch(x){}return}
 if(k==='txt'){e.preventDefault();D=null;placeText(e,bo);return}
 if(k==='nt'){D={nt:1,x:e.clientX,y:e.clientY,target:e.target,moved:false}}}
function onMove(e){if(!D)return;if(D.erase){eraseAt(e);return}if(D.nt){if(Math.hypot(e.clientX-D.x,e.clientY-D.y)>6)D.moved=true;return}if(!D.pts)return;const p=nrm(D,e),l=D.pts[D.pts.length-1];if(D.k==='pen'||D.k==='hipen'||D.k==='hl'){if(Math.hypot((p[0]-l[0])*D.rect.width,(p[1]-l[1])*D.rect.height)<1.6)return;D.pts.push(p)}else{D.pts=[D.pts[0],p]}preview()}
function onUp(e){pdown=false;const d=D;D=null;
 if(d&&d.pts){const g=D&&0;try{art.releasePointerCapture(d.pid)}catch(x){}d.el.querySelectorAll(':scope>.qa-ov .qa-pv,:scope>.qa-ovh .qa-pv').forEach(x=>x.remove());const a=buildShape(d,true);
  const tiny=d.k==='pen'||d.k==='hipen'||d.k==='hl'?false:Math.hypot((d.pts[d.pts.length-1][0]-d.pts[0][0])*d.rect.width,(d.pts[d.pts.length-1][1]-d.pts[0][1])*d.rect.height)<(d.k==='rg'?5:7);
  if(a&&!tiny)mut(()=>S.anns.push(a),['add',annName(a),'']);else paintOv();return}
 setTimeout(()=>{if(!S)return;if(TEXTTOOLS.includes(TS.k)&&selInfo()){applySel();return}if(d&&d.nt&&!d.moved)ptNote(d)},30)}
function ptNote(d){if(d.target.closest&&d.target.closest('.qa-pins,.qa-pin'))return;const bo=blockOf(d.target),r=bo.el.getBoundingClientRect();const a={id:rid(),t:'nt',c:TS.nt.c,txt:'',open:true,an:{ty:'pt',b:bo.b,x:clamp((d.x-r.left)/Math.max(1,r.width),0,1),y:clamp((d.y-r.top)/Math.max(1,r.height),0,1)},at:Date.now()};mut(()=>S.anns.push(a),['add','Ghi chú','']);focusNote(a.id)}
function placeText(e,bo){const r=bo.el.getBoundingClientRect(),ar=art.getBoundingClientRect();const d=document.createElement('div');d.className='qa-tx ed';d.contentEditable='true';d.style.cssText='left:'+(e.clientX-ar.left-art.clientLeft)+'px;top:'+(e.clientY-ar.top-art.clientTop-10)+'px;color:'+TS.tx.c+';font-size:'+TS.tx.sz+'px';ensurePins().appendChild(d);setTimeout(()=>d.focus(),0);const x=(e.clientX-r.left)/Math.max(1,r.width),y=(e.clientY-10-r.top)/Math.max(1,r.height);let done=false;d.addEventListener('blur',()=>{if(done)return;done=true;const v=d.innerText.trim();d.remove();if(v)mut(()=>S.anns.push({id:rid(),t:'tx',c:TS.tx.c,sz:TS.tx.sz,txt:v,b:bo.b,x,y,at:Date.now()}),['add','Chữ',v])})}
function onClickArt(e){if(!S)return;const t=e.target;
 const pin=t.closest&&t.closest('.qa-pin');if(pin){const a=S.anns.find(x=>x.id===pin.dataset.id);if(!a)return;if(TS.k==='erase'){delAnn(a.id);return}quiet(()=>{a.open=!a.open});if(a.open)focusNote(a.id);return}
 const nc=t.closest&&t.closest('[data-nc]');if(nc){const id=nc.closest('.qa-card').dataset.id,a=S.anns.find(x=>x.id===id);if(a)mut(()=>{a.c=nc.dataset.nc},['edit','Ghi chú','đổi màu']);return}
 const ab=t.closest&&t.closest('[data-a]');if(ab&&ab.closest('.qa-card')){const id=ab.closest('.qa-card').dataset.id,a=S.anns.find(x=>x.id===id);if(!a)return;if(ab.dataset.a==='ntclose')quiet(()=>{a.open=false});else if(ab.dataset.a==='ntdel')delAnn(id);return}
 const tx=t.closest&&t.closest('.qa-tx');if(tx&&!tx.classList.contains('ed')&&TS.k==='txt'){const a=S.anns.find(x=>x.id===tx.dataset.id);if(!a)return;tx.contentEditable='true';tx.classList.add('ed');tx.focus();tx.addEventListener('blur',()=>{const v=tx.innerText.trim();if(!v)delAnn(a.id);else if(v!==a.txt)mut(()=>{a.txt=v},['edit','Chữ',v],true);tx.classList.remove('ed');tx.contentEditable='false'},{once:true})}
 const m=t.closest&&t.closest('.qa-m');if(m&&TS.k==='erase')delAnn(m.dataset.id)}
function onInputArt(e){const ta=e.target;if(!ta.matches||!ta.matches('.qa-card textarea')||!S)return;const a=S.anns.find(x=>x.id===ta.closest('.qa-card').dataset.id);if(!a)return;if(ta._snap){S.u.push(ta._snap);if(S.u.length>80)S.u.shift();S.r=[];ta._snap=null;addLog(['edit','Ghi chú',ta.value])}a.txt=ta.value;S.lastEdit=Date.now();S.bdirty=true;touchSave();ui()}
function onFocusArt(e){const ta=e.target;if(ta.matches&&ta.matches('.qa-card textarea')&&S)ta._snap=ser()}
/* ---------- đọc: trang, chế độ, zoom ---------- */
function showPages(){if(!P.length)return;pg=clamp(pg,0,P.length-1);P.forEach((p,j)=>{const vis=!RD.single||j===pg||(RD.two&&j===pg+1);p.nodes.forEach(n=>n.classList.toggle('qa-hide',!vis))})}
function goPage(i,smooth){i=clamp(i,0,P.length-1);if(RD.single){pg=RD.two?i-(i%2):i;showPages();const t=col.getBoundingClientRect().top+scrollY-64;scrollTo({top:Math.max(0,t),behavior:'auto'});paintAll();ui();return}
 const n=P[i].fig||P[i].nodes.find(x=>x.getBoundingClientRect().height>0)||P[i].nodes[0];n.scrollIntoView({behavior:smooth===false?'auto':'smooth',block:'start'})}
function goBlock(b){const el=blk(b);if(RD.single){pg=pageOf(el);if(RD.two)pg-=pg%2;showPages();paintAll()}el.scrollIntoView({behavior:'smooth',block:'start'})}
function applyRD(){if(!art)return;const filt=((RD.br!==1||RD.ct!==1)?'brightness('+RD.br+') contrast('+RD.ct+')':'')+(RD.night?' invert(.9) hue-rotate(180deg)':'');art.style.filter=filt.trim();
 const hasFig=P.some(p=>p.fig);if(!art._base){art._base=parseFloat(getComputedStyle(art).fontSize)||16;art._fz=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fz'))||1}
 if(hasFig){art.style.width=(RD.zoom*100)+'%';art.style.marginInline=RD.zoom<1?'auto':'';art.style.fontSize='';art.style.removeProperty('--fz')}
 else{art.style.width='';art.style.marginInline='';art.style.fontSize=(art._base*RD.zoom)+'px';art.style.setProperty('--fz',art._fz*RD.zoom)}
 art.classList.toggle('qa-twop',!!RD.two);const zw=art.parentNode;if(zw&&zw.classList.contains('qa-zw'))zw.style.overflowX=(hasFig&&RD.zoom>1)?'auto':'visible';if(S)showPages();try{localStorage.setItem('qa_rd',JSON.stringify(RD))}catch(e){}ui()}
function toggleFS(){const on=!(document.fullscreenElement||dv.classList.contains('qa-fs'));if(on){if(dv.requestFullscreen){dv.requestFullscreen().then(()=>dv.classList.add('qa-fs')).catch(()=>dv.classList.add('qa-fs'))}else dv.classList.add('qa-fs')}else{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});dv.classList.remove('qa-fs')}setTimeout(()=>{paintOv();paintPins()},300)}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&dv)dv.classList.remove('qa-fs');setTimeout(()=>{if(S){paintOv();paintPins()}},300)});
/* ---------- tìm kiếm ---------- */
function clearHits(){if(art)unwrapAll('.qa-hit');hits=[];hitI=-1;drawRail()}
function drawRail(){if(!rail)return;rail.innerHTML='';if(!hits.length){rail.style.display='none';return}rail.style.display='block';const H=Math.max(document.documentElement.scrollHeight,1),rh=rail.clientHeight||innerHeight-120;hits.forEach((els,i)=>{const r=els[0].getBoundingClientRect();if(!r.height)return;const b=document.createElement('b');b.style.top=((r.top+scrollY)/H*rh)+'px';b.dataset.i=i;if(i===hitI)b.className='cur';rail.appendChild(b)})}
function doSearch(q){clearHits();const cnt=srch.querySelector('.qa-cnt');q=(q||'').trim();if(!q){cnt.textContent='';return}
 const l=tnodes(),ft=fold(fullText(l)),fq=fold(q),found=[];let i=-1;while((i=ft.indexOf(fq,i+1))>=0&&found.length<3000)found.push(i);
 for(let j=found.length-1;j>=0;j--){hits.unshift(wrapRange(found[j],found[j]+fq.length,()=>{const sp=document.createElement('span');sp.className='qa-hit';return sp},l))}
 cnt.textContent=hits.length?'1/'+hits.length:'0';if(hits.length)gotoHit(0);else{const fig=P.some(p=>p.fig);if(fig)cnt.title='Trang dạng ảnh chưa có lớp chữ để tìm'}}
function gotoHit(i){if(!hits.length)return;hitI=(i+hits.length)%hits.length;art.querySelectorAll('.qa-hit.cur').forEach(x=>x.classList.remove('cur'));const els=hits[hitI];els.forEach(x=>x.classList.add('cur'));if(RD.single){pg=pageOf(els[0]);if(RD.two)pg-=pg%2;showPages()}els[0].scrollIntoView({block:'center',behavior:'smooth'});srch.querySelector('.qa-cnt').textContent=(hitI+1)+'/'+hits.length;setTimeout(drawRail,420)}
function openSearch(on){if(on===undefined)on=srch.hidden;srch.hidden=!on;bar.querySelector('[data-a="search"]').classList.toggle('on',on);if(on){const i=srch.querySelector('input');i.focus();i.select()}else clearHits()}
/* ---------- tìm trong tất cả tài liệu ---------- */
const DC={};
async function docText(id){if(DC[id]!==undefined)return DC[id];let r;try{r=await sb.from('study_docs').select('content').eq('id',id).single()}catch(e){return DC[id]=null}if(r.error||!r.data)return DC[id]=null;const raw=String(r.data.content||'');const d=document.createElement('div');d.innerHTML=raw.replace(/<img[^>]*>/gi,' ');const t=(d.textContent||'').replace(/\s+/g,' ');return DC[id]={t,noText:/class="sd-pg"|sd-pg/.test(raw)&&t.trim().length<20}}
function searchAll(){const folders=(typeof pfs!=='undefined'&&pfs)||[];const o=modal('<h3>Tìm trong tất cả tài liệu</h3><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><input type="search" id="qaAq" placeholder="Từ khóa…" style="flex:2 1 180px"><input type="search" id="qaAt" placeholder="Lọc theo tên tài liệu" style="flex:1 1 140px"><select id="qaAf" style="flex:1 1 140px"><option value="">Tất cả môn học</option>'+folders.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.title||f.name||'')+'</option>').join('')+'</select><button class="qa-btn pri" id="qaAg" type="button">Tìm</button></div><div id="qaAr" class="qa-sub">Nhập từ khóa rồi bấm Tìm. Chỉ tìm được trong tài liệu có lớp chữ.</div>');
 let run=0;const go=async()=>{const q=o.querySelector('#qaAq').value.trim(),ft=fold(o.querySelector('#qaAt').value.trim()),fo=o.querySelector('#qaAf').value,R=o.querySelector('#qaAr');if(!q){R.textContent='Hãy nhập từ khóa.';return}
  const list=((typeof docs!=='undefined'&&docs)||[]).filter(d=>(!fo||String(d.folder_id)===fo)&&(!ft||fold(d.title||'').includes(ft)));if(!list.length){R.textContent='Không có tài liệu nào khớp bộ lọc.';return}
  const my=++run,fq=fold(q);let out='',n=0,nt=0;R.innerHTML='';
  for(let i=0;i<list.length;i++){if(my!==run||!o.isConnected)return;R.innerHTML='<div class="qa-sub">Đang tìm… '+(i+1)+'/'+list.length+'</div>'+out;const d=list[i],c=await docText(d.id);if(!c)continue;if(c.noText){nt++;continue}
   const f=fold(c.t),idx=[];let k=-1;while((k=f.indexOf(fq,k+1))>=0&&idx.length<500)idx.push(k);if(!idx.length)continue;n++;
   out+='<div class="qa-vr"><div class="qa-g"><b>'+esc(d.title)+'</b> · '+idx.length+' kết quả'+idx.slice(0,2).map(p=>'<small>…'+esc(c.t.slice(Math.max(0,p-36),p))+'<mark>'+esc(c.t.substr(p,fq.length))+'</mark>'+esc(c.t.slice(p+fq.length,p+fq.length+50))+'…</small>').join('')+'</div><button class="qa-btn sm pri" type="button" data-open="'+esc(d.id)+'">Mở</button></div>'}
  R.innerHTML=(n?'<div class="qa-sub" style="margin-bottom:8px">'+n+' tài liệu có kết quả.</div>':'<div class="qa-empty">Không tìm thấy “'+esc(q)+'”.</div>')+out+(nt?'<div class="qa-sub">'+nt+' tài liệu là ảnh trang, chưa có lớp chữ nên chưa tìm được (nhờ admin tải lại file PDF để tạo lớp chữ).</div>':'');R.onclick=e=>{const b=e.target.closest('[data-open]');if(!b)return;const id=b.dataset.open;o.remove();window.__qaPending=q;if(typeof docOpen==='function')docOpen(id)}};
 o.querySelector('#qaAg').onclick=go;o.querySelector('#qaAq').addEventListener('keydown',e=>{if(e.key==='Enter')go()});o.querySelector('#qaAq').focus()}
/* ---------- modal & popover ---------- */
function modal(html){const o=document.createElement('div');o.className='qa-modal';o.innerHTML='<div>'+html+'<div style="text-align:right;margin-top:12px"><button class="qa-btn" type="button" data-x>Đóng</button></div></div>';o.addEventListener('mousedown',e=>{if(e.target===o)o.remove()});o.addEventListener('click',e=>{if(e.target.closest('[data-x]'))o.remove()});document.body.appendChild(o);return o}
function closePop(){if(pop){pop.remove();pop=null}bar&&bar.querySelectorAll('.qa-b[data-pop]').forEach(b=>b.classList.remove('open'))}
function openPop(btn,kind){if(pop&&pop.dataset.k===kind){closePop();return}closePop();pop=document.createElement('div');pop.className='qa-pop';pop.dataset.k=kind;dv.appendChild(pop);fillPop();const r=btn.getBoundingClientRect(),w=pop.offsetWidth;pop.style.left=clamp(r.left,8,innerWidth-w-8)+'px';pop.style.top=(r.bottom+8)+'px';btn.classList.add('open')}
const sw=(c,on,a)=>'<button type="button" class="qa-c'+(on?' on':'')+'" style="background:'+c+'" data-a="'+a+'" data-c="'+c+'"></button>';
function fillPop(){if(!pop)return;const k=pop.dataset.k;let h='';
 if(k==='hl'){h='<h4>Tô sáng</h4><div class="qa-cg">'+HLC.map(c=>'<button type="button" class="qa-cs'+(TS.hl.c===c?' on':'')+'" style="--c:'+c+'" data-a="hlc" data-c="'+c+'" aria-label="'+c+'"></button>').join('')+'<label class="qa-cs qa-cu'+(HLC.includes(TS.hl.c)?'':' on')+'" title="Màu tùy chỉnh"><input type="color" id="qaHlC" value="'+TS.hl.c+'" aria-label="Màu tùy chỉnh"></label></div><div class="qa-prev"><i id="qaHlP"></i></div><div class="qa-row"><span class="qa-sub qa-sl">Độ dày</span><input type="range" id="qaHlW" min="6" max="40" value="'+TS.hl.w+'"></div><div class="qa-row"><span class="qa-sub qa-sl">Độ đậm</span><input type="range" id="qaHlO" min="10" max="100" value="'+Math.round(TS.hl.o*100)+'"><b id="qaHlV">'+Math.round(TS.hl.o*100)+'%</b></div>'}
 else if(k==='ul'){h='<h4>Gạch chân &amp; gạch ngang</h4><div class="qa-row">'+ULK.map(x=>'<button type="button" class="qa-opt'+(TS.ul.k===x[0]?' on':'')+'" data-a="ulk" data-k="'+x[0]+'"><span class="qa-ulx qa-m qa-k-'+x[0]+'" style="--c:'+TS.ul.c+'">Aa</span>'+x[1]+'</button>').join('')+'</div><h4>Màu</h4><div class="qa-row">'+PAL.map(c=>sw(c,TS.ul.c===c,'ulc')).join('')+'<input type="color" id="qaUlC" value="'+TS.ul.c+'"></div>'}
 else if(k==='nt'){h='<h4>Ghi chú dán</h4><div class="qa-row">'+NTC.map(c=>sw(c,TS.nt.c===c,'ntc')).join('')+'</div><div class="qa-sub">Chạm vào vị trí bất kỳ để tạo ghi chú. Bôi đen chữ rồi tạo để gắn ghi chú vào đoạn văn. Chạm biểu tượng để thu gọn / mở rộng.</div>'}
 else if(k==='dr'){const tl=[['pen','Bút vẽ'],['erase','Tẩy'],['ci','Hình tròn'],['sq','Hình vuông'],['ar','Mũi tên'],['txt','Thêm chữ']];h='<h4>Vẽ &amp; chú thích</h4><div class="qa-row qa-grid">'+tl.map(x=>'<button type="button" class="qa-opt'+(TS.k===x[0]?' on':'')+'" data-a="tool" data-k="'+x[0]+'">'+svg(x[0])+x[1]+'</button>').join('')+'</div><h4>Màu</h4><div class="qa-row">'+PAL.concat(['#fde047']).map(c=>sw(c,(TS.k==='hipen'?TS.hp.c:TS.k==='txt'?TS.tx.c:TS.dr.c)===c,'drc')).join('')+'<input type="color" id="qaDrC" value="'+(TS.k==='hipen'?TS.hp.c:TS.dr.c)+'"></div><div class="qa-row"><span class="qa-sub">Độ dày</span><input type="range" id="qaDrW" min="1" max="24" value="'+(TS.k==='hipen'?TS.hp.w:TS.dr.w)+'"></div>'}
 else if(k==='bm'){const gs=[...new Set(S.groups.concat(S.bms.map(b=>b.group).filter(Boolean)))];const p=P[curPage()]||{};h='<h4>Đánh dấu trang</h4><div class="qa-row"><input type="text" id="qaBmN" placeholder="Tên dấu trang" value="'+esc(p.title||('Trang '+(curPage()+1)))+'"></div><div class="qa-row"><select id="qaBmG"><option value="">Không nhóm</option>'+gs.map(g=>'<option>'+esc(g)+'</option>').join('')+'<option value="__new">+ Nhóm mới…</option></select><input type="text" id="qaBmNG" placeholder="Tên nhóm mới" style="display:none"></div><div class="qa-row"><button class="qa-btn pri" type="button" data-a="bmsave">Lưu dấu trang</button><button class="qa-btn" type="button" data-a="bmlist">Xem danh sách</button></div>'}
 else if(k==='dl'){h='<h4>Tải tài liệu</h4><div class="qa-row"><button type="button" class="qa-opt" data-a="dlhtml">'+svg('dl')+'Tải bản có chú thích (.html)</button><button type="button" class="qa-opt" data-a="dlprint">'+svg('dl')+'In / lưu thành PDF</button></div><div class="qa-sub">Admin đã cho phép tải tài liệu này.</div>'}
 else if(k==='rd'){h='<h4>Chế độ đọc</h4><div class="qa-row"><button type="button" class="qa-opt" data-a="rfs">'+svg('full')+'Toàn màn hình</button></div><div class="qa-row"><label class="qa-tg"><span>Hai trang</span><input type="checkbox" data-a="rtwo"'+(RD.two?' checked':'')+'></label><label class="qa-tg"><span>Từng trang (thay vì cuộn liên tục)</span><input type="checkbox" data-a="rsingle"'+(RD.single?' checked':'')+'></label><label class="qa-tg"><span>Chế độ ban đêm</span><input type="checkbox" data-a="rnight"'+(RD.night?' checked':'')+'></label></div><div class="qa-row"><span class="qa-sub" style="width:76px">Độ sáng</span><input type="range" id="qaBr" min="50" max="130" value="'+Math.round(RD.br*100)+'"></div><div class="qa-row"><span class="qa-sub" style="width:76px">Tương phản</span><input type="range" id="qaCt" min="60" max="150" value="'+Math.round(RD.ct*100)+'"></div><div class="qa-row"><span class="qa-sub" style="width:76px">Phóng to</span><button class="qa-btn" type="button" data-a="zout">−</button><b id="qaZv">'+Math.round(RD.zoom*100)+'%</b><button class="qa-btn" type="button" data-a="zin">+</button><button class="qa-btn" type="button" data-a="zrs">100%</button></div>'}
 pop.innerHTML=h;if(k==='hl')hlPrev()}
function hlPrev(){const p=pop&&pop.querySelector('#qaHlP');if(!p)return;p.style.setProperty('--c',TS.hl.c);p.style.setProperty('--o',TS.hl.o);p.style.setProperty('--h',Math.round(TS.hl.w)+'px')}
/* ---------- ngăn bên (trang / mục lục / dấu trang / chú thích) ---------- */
let dTab='pg';
function openDrawer(tab,on){if(!drawer)return;if(tab)dTab=tab;const show=on===undefined?(drawer.hidden||tab&&false):on;drawer.hidden=!show;dv.classList.toggle('qa-dr-open',!!show);bar.querySelector('[data-a="nav"]').classList.toggle('on',show);if(show)refreshDrawer(true);placeDrawer();if(show)setTimeout(placeDrawer,260)}
function placeDrawer(){if(!drawer||drawer.hidden||!col)return;if(!matchMedia('(min-width:1180px)').matches){drawer.style.left='';return}const r=col.getBoundingClientRect(),w=drawer.offsetWidth||320;drawer.style.left=Math.max(12,Math.min(r.left-w-14,innerWidth-w-12))+'px'}
function refreshDrawer(force){if(!drawer||drawer.hidden)return;const body=drawer.querySelector('.qa-db'),tabs=drawer.querySelectorAll('.qa-tab');tabs.forEach(t=>t.classList.toggle('on',t.dataset.t===dTab));
 if(dTab==='pg'){const sig='pg'+P.length+RD.single;if(!force&&body.dataset.sig===sig){body.querySelectorAll('.qa-th').forEach((b,i)=>b.classList.toggle('cur',i===(RD.single?pg:curPage())));return}body.dataset.sig=sig;
  const fig=P.some(p=>p.fig);body.innerHTML=fig?'<div class="qa-thg">'+P.map((p,i)=>{const im=p.fig&&p.fig.querySelector('img');return'<button type="button" class="qa-th" data-a="gopg" data-i="'+i+'">'+(im?'<img loading="lazy" src="'+im.src+'" alt="">':'')+'Trang '+p.label+'</button>'}).join('')+'</div>':P.map((p,i)=>'<button type="button" class="qa-li" data-a="gopg" data-i="'+i+'"><b>'+p.label+'</b><span class="qa-g">'+esc(p.title||('Phần '+p.label))+'</span></button>').join('')||'<div class="qa-empty">Chưa có nội dung.</div>';body.querySelectorAll('.qa-th,.qa-li').forEach((b,i)=>b.classList.toggle('cur',i===curPage()))}
 else if(dTab==='toc'){const toc=$('docToc');body.dataset.sig='toc';body.innerHTML=toc&&toc.children.length?[...toc.querySelectorAll('a')].map(a=>'<button type="button" class="qa-li" data-a="gotoc" data-i="'+a.dataset.i+'" style="padding-left:'+(a.classList.contains('h2')?22:8)+'px"><span class="qa-g">'+esc(a.textContent)+'</span></button>').join(''):'<div class="qa-empty">Tài liệu chưa có mục lục.</div>'}
 else if(dTab==='bm'){body.dataset.sig='bm';const gs={};S.bms.forEach(b=>(gs[b.group||'']=gs[b.group||'']||[]).push(b));const names=Object.keys(gs).sort();body.innerHTML=names.length?names.map(g=>'<div class="qa-gh">'+esc(g||'Chưa phân nhóm')+'</div>'+gs[g].map(b=>'<div class="qa-li" data-a="gobm" data-id="'+b.id+'"><span class="qa-g"><b>'+esc(b.name)+'</b><small>Trang '+((b.p||0)+1)+' · '+fmtT(b.at)+'</small></span><button class="qa-del" type="button" data-a="bmren" data-id="'+b.id+'" title="Đổi tên">✎</button><button class="qa-del" type="button" data-a="bmdel" data-id="'+b.id+'" title="Xóa">✕</button></div>').join('')).join(''):'<div class="qa-empty">Chưa có dấu trang. Bấm biểu tượng dấu trang trên thanh công cụ để thêm.</div>'}
 else{body.dataset.sig='nt';const L=S.anns.filter(a=>a.t==='nt'||a.t==='mk'||a.t==='tx');body.innerHTML=L.length?L.map(a=>'<button type="button" class="qa-li" data-a="goann" data-id="'+a.id+'"><i class="qa-dot" style="width:12px;height:12px;border-radius:3px;background:'+a.c+';flex:0 0 auto"></i><span class="qa-g"><b>'+annName(a)+'</b><small>'+esc((a.txt||a.q||'').slice(0,70))+(a.orph?' · (không tìm lại được vị trí)':'')+'</small></span></button>').join(''):'<div class="qa-empty">Chưa có chú thích nào.</div>'}
 const dt=drawer.querySelector('.qa-dt');dt.style.display=dTab==='pg'?'flex':'none';const inp=dt.querySelector('input[type=number]');if(inp&&document.activeElement!==inp){inp.max=P.length;inp.value=(RD.single?pg:curPage())+1}}
function drawerGo(a,t){const id=t.dataset.id,i=+t.dataset.i;if(['gopg','gotoc','gobm','goann'].includes(a)&&!matchMedia('(min-width:1180px)').matches)setTimeout(()=>openDrawer(null,false),60);
 if(a==='gopg')goPage(i);else if(a==='gotoc'){const h=$('sd'+i);if(h){if(RD.single){pg=pageOf(h);showPages()}h.scrollIntoView({behavior:'smooth',block:'start'})}}
 else if(a==='gobm'){const b=S.bms.find(x=>x.id===id);if(b)goBlock(b.b)}
 else if(a==='bmdel'){mut(()=>{S.bms=S.bms.filter(x=>x.id!==id)},['del','Dấu trang',''])}
 else if(a==='bmren'){const b=S.bms.find(x=>x.id===id);const n=b&&prompt('Tên dấu trang:',b.name);if(n&&n.trim())mut(()=>{b.name=n.trim()},['edit','Dấu trang',n])}
 else if(a==='goann'){const an=S.anns.find(x=>x.id===id);if(!an)return;const el=an.t==='mk'?art.querySelector('.qa-m[data-id="'+id+'"]'):an.t==='nt'?art.querySelector('.qa-pin[data-id="'+id+'"]')||art.querySelector('.qa-m[data-id="'+id+'"]'):art.querySelector('.qa-tx[data-id="'+id+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}}

/* ---------- tải về: chỉ khi admin cho phép ---------- */
function applyGuard(){document.body.classList.toggle('qa-nodl',!!S&&!dlAllowed())}
function guardEv(e){if(!S||dv.style.display!=='block'||dlAllowed())return;const t=e.target;if(t&&t.closest&&t.closest('input,textarea,[contenteditable="true"]'))return;if(e.type==='copy'||e.type==='cut'){const s=getSelection();if(!s||s.isCollapsed||!art.contains(s.anchorNode))return}else if(!(t&&t.closest&&t.closest('#docArt')))return;e.preventDefault()}
function guardKey(e){if(!S||dv.style.display!=='block'||dlAllowed())return;const k=(e.key||'').toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='p'||k==='u'||(e.shiftKey&&k==='s'))){e.preventDefault();toast('Admin chưa cho phép tải hoặc in tài liệu này.')}}
function exportHtml(){if(!dlAllowed()){toast('Admin chưa cho phép tải tài liệu này.');return}
 const c=art.cloneNode(true);c.querySelectorAll('.qa-hit').forEach(e=>e.replaceWith(document.createTextNode(e.textContent)));c.querySelectorAll('.qa-card').forEach(e=>e.remove());c.removeAttribute('style');c.className='sd-art';
 const title=(($('docH')||{}).textContent||'Tài liệu').trim(),css=(()=>{try{return[...$('qmDocToolsCss').sheet.cssRules].map(r=>r.cssText).join('')}catch(e){return''}})();
 const html='<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#172033}.sd-art img{max-width:100%}.sd-pg img{width:100%;height:auto;display:block}.sd-anc{display:none}.sd-art{--line:#e3e9f2;--panel:#fff;--ink:#172033;--primary:#315efb}</style><style>'+css+'</style></head><body><h1>'+esc(title)+'</h1><article class="sd-art">'+c.innerHTML+'</article></body></html>';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=title.replace(/[\\/:*?"<>|]+/g,'_').slice(0,80)+'.html';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('Đã tải tài liệu.')}
/* ---------- lịch sử & phiên bản ---------- */
const KIND={auto:'Tự động',manual:'Thủ công',restore:'Khôi phục'};
const diffV=(a,b)=>{const ma=new Map((a.anns||[]).map(x=>[x.id,x])),mb=new Map((b.anns||[]).map(x=>[x.id,x])),r={add:[],rem:[],chg:[],bAdd:[],bRem:[]};mb.forEach((v,k)=>{if(!ma.has(k))r.add.push(v);else if(JSON.stringify(ma.get(k))!==JSON.stringify(v))r.chg.push(v)});ma.forEach((v,k)=>{if(!mb.has(k))r.rem.push(v)});const ba=new Set((a.bms||[]).map(x=>x.id)),bb=new Set((b.bms||[]).map(x=>x.id));(b.bms||[]).forEach(x=>{if(!ba.has(x.id))r.bAdd.push(x)});(a.bms||[]).forEach(x=>{if(!bb.has(x.id))r.bRem.push(x)});return r};
const dl=(t,c,L)=>L.length?'<div class="qa-gh '+c+'">'+t+' ('+L.length+')</div>'+L.map(x=>'<div class="qa-vr"><span class="qa-g">'+esc(x.name&&!x.t?'Dấu trang: '+x.name:annDesc(x))+'</span></div>').join(''):'';
async function openHist(){
 const o=modal('<h3>Lịch sử &amp; phiên bản</h3><div class="qa-tabs"><button class="on" data-t="v">Phiên bản</button><button data-t="l">Nhật ký thao tác</button><button data-t="i">Thông tin</button></div><div id="qaHb"></div>');const hb=o.querySelector('#qaHb');let tab='v',sel=new Set();
 const infoHtml=()=>'<div class="qa-vr"><span class="qa-g"><b>Sửa lần cuối</b><small>'+fmtT(S.lastEdit)+'</small></span></div><div class="qa-vr"><span class="qa-g"><b>Lưu gần nhất</b><small>'+(S.lastSaved?fmtT(S.lastSaved):'Chưa lưu')+'</small></span></div><div class="qa-vr"><span class="qa-g"><b>Chú thích &amp; phiên bản</b><small>'+(canSave()?'Tự động lưu cho tài khoản của bạn, đồng bộ giữa các thiết bị.':'Chưa cấu hình cơ sở dữ liệu (cần chạy studyt_annotations.sql).')+'</small></span></div><div class="qa-vr"><span class="qa-g"><b>Tải tài liệu</b><small>'+(dlAllowed()?'Admin đã cho phép tải tài liệu này.':'Chỉ xem trực tuyến — admin chưa cho phép tải hoặc in.')+'</small></span></div><div class="qa-vr"><span class="qa-g"><b>File gốc được giữ nguyên</b><small>Chú thích nằm ở một lớp riêng phía trên tài liệu; nội dung tài liệu gốc không bao giờ bị sửa.</small></span></div><div class="qa-vr"><span class="qa-g"><b>Tự sao lưu</b><small>Mỗi 10 phút nếu có thay đổi (giữ tối đa 40 bản gần nhất).</small></span></div>';
 const logHtml=()=>{const A={add:'Thêm',del:'Xóa',edit:'Sửa',undo:'Hoàn tác',redo:'Làm lại',restore:'Khôi phục'};return S.log.length?S.log.slice().reverse().slice(0,150).map(x=>'<div class="qa-vr"><span class="qa-g"><b>'+(A[x.a]||x.a)+(x.k?' · '+esc(x.k):'')+'</b><small>'+esc(x.s||'')+'</small></span><small>'+fmtT(x.t)+'</small></div>').join(''):'<div class="qa-empty">Chưa có thao tác nào.</div>'};
 async function verHtml(){hb.innerHTML='<div class="qa-sub">Đang tải…</div>';let r;try{r=await sb.from('doc_note_versions').select('id,kind,label,created_at').eq('doc_id',String(S.id)).eq('user_id',uid()).order('created_at',{ascending:false}).limit(40)}catch(e){r={error:{message:String(e)}}}
  if(r.error){hb.innerHTML='<div class="qa-empty">'+(needSql(r.error.message)?SQL_MSG:esc(r.error.message))+'</div>';return}
  const L=r.data||[];hb.innerHTML='<div class="qa-row" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="qa-btn pri sm" data-v="new" type="button"'+(canSave()?'':' disabled')+'>+ Lưu phiên bản hiện tại</button><button class="qa-btn sm" data-v="cmp2" type="button">So sánh 2 bản đã chọn</button></div>'+(canSave()?'':'<div class="qa-sub" style="margin-bottom:8px">Chưa cấu hình cơ sở dữ liệu nên chưa tạo được phiên bản.</div>')+(L.length?L.map(v=>'<div class="qa-vr"><input type="checkbox" data-v="pick" data-id="'+v.id+'"><span class="qa-g"><b>'+esc(v.label||KIND[v.kind]||'Phiên bản')+'</b><small>'+(KIND[v.kind]||v.kind)+' · '+fmtT(v.created_at)+'</small></span><button class="qa-btn sm" data-v="cmp" data-id="'+v.id+'" type="button">So với hiện tại</button><button class="qa-btn sm" data-v="res" data-id="'+v.id+'" type="button"'+(canSave()?'':' disabled')+'>Khôi phục</button></div>').join(''):'<div class="qa-empty">Chưa có phiên bản nào.</div>')}
 async function getData(id){if(id==='cur')return{anns:S.anns,bms:S.bms};const r=await sb.from('doc_note_versions').select('data,label,created_at').eq('id',id).single();return r.data?Object.assign({},r.data.data,{_l:r.data.label||fmtT(r.data.created_at)}):null}
 async function showDiff(ia,ib){hb.innerHTML='<div class="qa-sub">Đang so sánh…</div>';const a=await getData(ia),b=await getData(ib);if(!a||!b){hb.innerHTML='<div class="qa-empty">Không đọc được dữ liệu phiên bản.</div>';return}const d=diffV(a,b),n=d.add.length+d.rem.length+d.chg.length+d.bAdd.length+d.bRem.length;
  hb.innerHTML='<button class="qa-btn sm" data-v="back" type="button">← Quay lại</button><div class="qa-sub" style="margin:8px 0">So sánh “'+esc(a._l||'Hiện tại')+'” → “'+esc(b._l||'Hiện tại')+'”</div>'+(n?dl('Thêm mới','qa-add',d.add)+dl('Đã xóa','qa-rem',d.rem)+dl('Đã thay đổi','qa-chg',d.chg)+dl('Dấu trang thêm','qa-add',d.bAdd)+dl('Dấu trang xóa','qa-rem',d.bRem):'<div class="qa-empty">Hai phiên bản giống nhau.</div>')}
 const draw=()=>{o.querySelectorAll('.qa-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));if(tab==='v')verHtml();else hb.innerHTML=tab==='l'?logHtml():infoHtml()};
 o.querySelector('.qa-tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;sel.clear();draw()};
 o.addEventListener('change',e=>{const c=e.target.closest('[data-v="pick"]');if(c){c.checked?sel.add(c.dataset.id):sel.delete(c.dataset.id)}});
 hb.onclick=async e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;const v=b.dataset.v,id=b.dataset.id;
  if(v==='new'){const n=prompt('Tên phiên bản (có thể để trống):','');if(n===null)return;await save();const r=await addVersion('manual',n.trim());if(r.error)toast(r.error.message);else toast('Đã lưu phiên bản.');verHtml()}
  else if(v==='cmp')showDiff(id,'cur');else if(v==='cmp2'){if(sel.size!==2){toast('Hãy tích chọn đúng 2 phiên bản.');return}const[x,y]=[...sel];showDiff(x,y)}
  else if(v==='back')verHtml();
  else if(v==='res'){if(!confirm('Khôi phục phiên bản này? Bản hiện tại sẽ được sao lưu trước.'))return;const d=await getData(id);if(!d)return;await save();await addVersion('auto','Trước khi khôi phục');mut(()=>{S.anns=d.anns||[];S.bms=d.bms||[];S.groups=d.groups||[]},['restore','Phiên bản',d._l||'']);await save();await addVersion('restore','Đã khôi phục: '+(d._l||''));toast('Đã khôi phục phiên bản.');verHtml()}};
 draw()}
/* ---------- thanh công cụ ---------- */
const BTN=[['hand','hand','Chọn / cuộn trang'],['hl','hl','Tô sáng','p'],['ul','ul','Gạch chân &amp; gạch ngang','p'],['nt','nt','Ghi chú dán','p'],['dr','dr','Vẽ &amp; chú thích','p'],['bm','bm','Đánh dấu trang','p'],'|',['undo','undo','Hoàn tác'],['redo','redo','Làm lại'],'|',['nav','nav','Trang &amp; mục lục'],['search','srch','Tìm kiếm'],['rd','read','Chế độ đọc','p'],['hist','hist','Lịch sử &amp; phiên bản'],['dl','dl','Tải tài liệu','p'],['help','help','Hướng dẫn sử dụng']];
function buildBar(){bar=document.createElement('div');bar.className='qa-bar';bar.setAttribute('role','toolbar');
 bar.innerHTML=BTN.map(b=>b==='|'?'<span class="qa-sep"></span>':'<button type="button" class="qa-b" data-a="'+b[0]+'"'+(b[3]?' data-pop="'+b[0]+'"':'')+' title="'+b[2].replace(/&amp;/g,'&')+'" aria-label="'+b[2].replace(/&amp;/g,'&')+'">'+svg(b[1])+(['hl','ul','dr'].includes(b[0])?'<i class="qa-dot"></i>':'')+(b[3]?svg('car').replace('<svg','<svg class="qa-car"'):'')+'</button>').join('')+'<button type="button" class="qa-b" data-a="perm" style="display:none"></button><span class="qa-st"><span class="qa-pgn"></span><i></i><span class="qa-stt"></span></span>';
 col.insertBefore(bar,col.firstChild)}
function setTool(k){TS.k=k;if(!art)return;['qa-draw','qa-erase'].forEach(c=>art.classList.remove(c));[...art.classList].filter(c=>/^qa-t-/.test(c)).forEach(c=>art.classList.remove(c));art.classList.add('qa-t-'+k);if(DRAWTOOLS.includes(k)||FREETOOLS.includes(k))art.classList.add('qa-draw');if(k==='erase')art.classList.add('qa-erase');ui()}
function ui(){if(!bar||!S)return;const t=TS.k;
 bar.querySelectorAll('.qa-b[data-a]').forEach(b=>{const a=b.dataset.a;let on=false;if(a==='hand')on=t==='hand';else if(a==='hl'||a==='ul'||a==='nt')on=t===a;else if(a==='dr')on=DRAWTOOLS.includes(t);b.classList.toggle('on',on)});
 const dot=(a,c)=>{const d=bar.querySelector('[data-a="'+a+'"] .qa-dot');if(d)d.style.background=c};dot('hl',TS.hl.c);dot('ul',TS.ul.c);dot('dr',t==='hipen'?TS.hp.c:TS.dr.c);
 bar.querySelector('[data-a="undo"]').disabled=!S.u.length;bar.querySelector('[data-a="redo"]').disabled=!S.r.length;
 const pb=bar.querySelector('[data-a="perm"]');pb.style.display=isAdm()?'':'none';if(isAdm()){pb.innerHTML=svg('lock')+'<span>Cho tải: '+(S.dl?'Bật':'Tắt')+'</span>';pb.classList.toggle('on',S.dl);pb.title='Bật: học viên được tải tài liệu này về máy. Tắt: chỉ xem trực tuyến (chú thích và phiên bản vẫn được lưu).'}
 let txt,cls='';if(S.dbMissing){txt=isAdm()?'Cần chạy SQL':'Chưa dùng được lưu';cls='err'}else if(S.stat==='sav'){txt='Đang lưu…';cls='sav'}else if(S.stat==='err'){txt='Lỗi lưu · sẽ thử lại';cls='err'}else if(S.dirty){txt='Chưa lưu…';cls='sav'}else txt=S.lastSaved?'Đã lưu '+fmtH(S.lastSaved):'Tự động lưu: Bật';
 const st=bar.querySelector('.qa-st');st.className='qa-st '+cls;bar.querySelector('.qa-stt').textContent=txt;st.title='Sửa lần cuối: '+fmtT(S.lastEdit);updPg();
 let nt=$('qaNote');if(!nt){nt=document.createElement('div');nt.id='qaNote';nt.className='qa-note';col.insertBefore(nt,srch)}
 let m='';if(S.dbMissing||(S.permMissing&&isAdm()))m=isAdm()?SQL_MSG:'Tính năng lưu chú thích chưa sẵn sàng; bạn vẫn dùng được các công cụ nhưng chưa lưu được.';nt.style.display=m?'':'none';nt.textContent=m;const dB=bar.querySelector('[data-a="dl"]');if(dB){dB.style.opacity=dlAllowed()?'':'.45';dB.title=dlAllowed()?'Tải tài liệu':'Admin chưa cho phép tải'}applyGuard()}
function updPg(){if(!bar||!S)return;const p=RD.single?pg:curPage();const e=bar.querySelector('.qa-pgn');e.textContent=P.length>1?'Trang '+(p+1)+'/'+P.length+' ·':'';if(drawer&&!drawer.hidden&&dTab==='pg')refreshDrawer()}
let raf=0;const rafUpd=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;updPg()})};
function onBar(e){const b=e.target.closest('[data-a]');if(!b||!S||b.closest('.qa-card'))return;const a=b.dataset.a,inPop=!!b.closest('.qa-pop'),inDr=!!b.closest('.qa-drawer');
 if(!inPop&&!inDr){
  if(a==='hand'){closePop();setTool('hand');return}
  if(a==='hl'||a==='ul'||a==='nt'){setTool(a);applySel();openPop(b,a);return}
  if(a==='dr'){if(!DRAWTOOLS.includes(TS.k))setTool('pen');openPop(b,'dr');return}
  if(a==='dl'){if(!dlAllowed()){toast('Admin chưa cho phép tải tài liệu này. Bạn vẫn xem, chú thích và lưu phiên bản được.');return}openPop(b,'dl');return}
  if(a==='bm'||a==='rd'){openPop(b,a);return}
  if(a==='undo'){undo();return}if(a==='redo'){redo();return}
  if(a==='nav'){closePop();openDrawer(null,drawer.hidden);return}
  if(a==='search'){closePop();openSearch();return}
  if(a==='hist'){closePop();openHist();return}
  if(a==='help'){closePop();startTour(true);return}
  if(a==='perm'){setPerm(!S.dl);return}return}
 if(inDr){drawerGo(a,b);return}
 const c=b.dataset.c,k=b.dataset.k;
 if(a==='hlc'){TS.hl.c=c;setTool('hl');applySel();fillPop()}
 else if(a==='ulk'){TS.ul.k=k;setTool('ul');applySel();fillPop()}
 else if(a==='ulc'){TS.ul.c=c;setTool('ul');applySel();fillPop()}
 else if(a==='ntc'){TS.nt.c=c;setTool('nt');applySel();fillPop()}
 else if(a==='tool'){setTool(k);fillPop()}
 else if(a==='drc'){if(TS.k==='hipen')TS.hp.c=c;else if(TS.k==='txt')TS.tx.c=c;else TS.dr.c=c;fillPop();ui()}
 else if(a==='bmsave'){let n=(pop.querySelector('#qaBmN').value||'').trim()||('Trang '+(curPage()+1));let g=pop.querySelector('#qaBmG').value;if(g==='__new')g=(pop.querySelector('#qaBmNG').value||'').trim();const bi=curBlock(),pi=curPage();mut(()=>{if(g&&!S.groups.includes(g))S.groups.push(g);S.bms.push({id:rid(),name:n,group:g,b:bi,p:pi,at:Date.now()})},['add','Dấu trang',n]);closePop();toast('Đã đánh dấu: '+n);if(drawer&&!drawer.hidden)refreshDrawer(true)}
 else if(a==='bmlist'){closePop();openDrawer('bm',true)}
 else if(a==='dlhtml'){closePop();exportHtml()}
 else if(a==='dlprint'){closePop();if(dlAllowed())print()}
 else if(a==='rfs')toggleFS();
 else if(a==='rtwo'){RD.two=b.checked;applyRD()}
 else if(a==='rsingle'){if(b.checked)pg=curPage();RD.single=b.checked;applyRD();if(!b.checked&&P[pg])goPage(pg,false)}
 else if(a==='rnight'){RD.night=b.checked;applyRD()}
 else if(a==='zin'||a==='zout'||a==='zrs'){const Z=[.6,.75,.9,1,1.15,1.3,1.5,1.75,2,2.5];let i=Z.findIndex(z=>z>=RD.zoom-.001);if(i<0)i=3;RD.zoom=a==='zrs'?1:Z[clamp(i+(a==='zin'?1:-1),0,Z.length-1)];applyRD();const zv=pop.querySelector('#qaZv');if(zv)zv.textContent=Math.round(RD.zoom*100)+'%';setTimeout(()=>{paintOv();paintPins()},60)}}
function onInput(e){const t=e.target;if(!S)return;
 if(t.id==='qaHlC'){TS.hl.c=t.value;setTool('hl');ui();hlPrev()}else if(t.id==='qaHlO'){TS.hl.o=t.value/100;const v=pop.querySelector('#qaHlV');if(v)v.textContent=t.value+'%';setTool('hl');hlPrev()}else if(t.id==='qaHlW'){TS.hl.w=+t.value;setTool('hl');hlPrev()}
 else if(t.id==='qaUlC'){TS.ul.c=t.value;setTool('ul');ui()}
 else if(t.id==='qaDrC'){if(TS.k==='hipen')TS.hp.c=t.value;else if(TS.k==='txt')TS.tx.c=t.value;else TS.dr.c=t.value;ui()}
 else if(t.id==='qaDrW'){if(TS.k==='hipen')TS.hp.w=+t.value;else if(TS.k==='txt')TS.tx.sz=8+(+t.value);else TS.dr.w=+t.value}
 else if(t.id==='qaBr'){RD.br=t.value/100;applyRD()}else if(t.id==='qaCt'){RD.ct=t.value/100;applyRD()}
 else if(t.id==='qaBmG'){const n=pop.querySelector('#qaBmNG');n.style.display=t.value==='__new'?'':'none'}}
function onChangeCommit(e){const t=e.target;if(t.id==='qaHlC'||t.id==='qaHlO'||t.id==='qaUlC')applySel()}
/* ---------- hướng dẫn lần đầu (làm mờ màn hình, sáng từng nút) ---------- */
let tour=null,tourMem=false;
const tourKey=()=>'qa_tour_v1_'+(uid()||'guest');
const tourDone=()=>{try{return localStorage.getItem(tourKey())==='1'}catch(e){return tourMem}};
const tourMark=()=>{tourMem=true;try{localStorage.setItem(tourKey(),'1')}catch(e){}};
const TOUR=[
 [['hand'],'Chọn / cuộn trang','Đọc bình thường: cuộn trang, bôi đen chữ và chạm vào chú thích đã có.'],
 [['hl'],'Tô sáng','Chọn màu rồi dùng ngón tay hoặc chuột tô lên chữ như đang cầm bút dạ quang.'],
 [['ul'],'Gạch chân & gạch ngang','Bôi đen chữ rồi chọn kiểu: gạch chân đơn, đôi, gạch ngang hoặc lượn sóng.'],
 [['nt'],'Ghi chú dán','Chạm vào vị trí bất kỳ để dán ghi chú, gõ nội dung và đổi màu giấy.'],
 [['dr'],'Vẽ & chú thích','Bút vẽ, hình tròn, hình vuông, mũi tên, thêm chữ và cục tẩy.'],
 [['bm'],'Đánh dấu trang','Lưu lại chỗ đang đọc để quay lại nhanh bất cứ lúc nào.'],
 [['undo','redo'],'Hoàn tác / Làm lại','Lùi lại một bước nếu lỡ tay, hoặc làm lại nếu lỡ lùi.'],
 [['nav'],'Trang & mục lục','Mở danh sách trang, mục lục, dấu trang và chú thích để nhảy nhanh tới đúng chỗ.'],
 [['search'],'Tìm kiếm','Tìm từ khóa trong tài liệu đang mở hoặc trong tất cả tài liệu.'],
 [['rd'],'Chế độ đọc','Toàn màn hình, xem 2 trang, chế độ ban đêm, chỉnh độ sáng và phóng to.'],
 [['hist'],'Lịch sử & phiên bản','Xem lại thao tác, so sánh và khôi phục các bản chú thích cũ.'],
 [['dl'],'Tải tài liệu','Tải bản có chú thích hoặc in ra PDF.',()=>dlAllowed()],
 [['.qa-st'],'Trạng thái lưu','Cho biết bạn đang ở trang nào và chú thích đã được tự động lưu chưa.'],
 [['help'],'Hướng dẫn sử dụng','Bấm vào đây bất cứ lúc nào để xem lại hướng dẫn này.']
];
function tourSteps(){const out=[];TOUR.forEach(t=>{if(t[3]&&!t[3]())return;const els=t[0].map(k=>k.charAt(0)==='.'?bar.querySelector(k):bar.querySelector('[data-a="'+k+'"]')).filter(Boolean);if(els.length!==t[0].length)return;if(els.some(e=>!e.getClientRects().length))return;out.push({els,title:t[1],body:t[2]})});return out}
function tourPlace(){const T=tour;if(!T)return;const st=T.steps[T.i];let L=1e9,U=1e9,R=-1e9,Bt=-1e9;st.els.forEach(e=>{const r=e.getBoundingClientRect();L=Math.min(L,r.left);U=Math.min(U,r.top);R=Math.max(R,r.right);Bt=Math.max(Bt,r.bottom)});
 const pad=6,x=L-pad,y=U-pad,w=R-L+pad*2,h=Bt-U+pad*2,s=T.spot.style;s.left=x+'px';s.top=y+'px';s.width=w+'px';s.height=h+'px';
 const tip=T.tip,vw=document.documentElement.clientWidth,vh=window.innerHeight,tw=Math.min(340,vw-24);tip.style.width=tw+'px';const th=tip.offsetHeight;
 let top=y+h+14,pl='b';if(top+th>vh-10){const up=y-th-14;if(up>=10){top=up;pl='t'}else{top=clamp(vh-th-10,10,Math.max(10,vh-th-10));pl='x'}}
 const left=clamp(x+w/2-tw/2,12,Math.max(12,vw-tw-12));tip.style.left=left+'px';tip.style.top=top+'px';tip.dataset.p=pl;tip.style.setProperty('--ax',clamp(x+w/2-left,22,tw-22)+'px')}
function tourShow(i){const T=tour;if(!T)return;T.i=clamp(i,0,T.steps.length-1);const st=T.steps[T.i],last=T.i===T.steps.length-1,q=s=>T.tip.querySelector(s);
 q('.qa-tt').textContent=st.title;q('.qa-tb').textContent=st.body;q('.qa-tn').textContent=(T.i+1)+' / '+T.steps.length;
 q('[data-t="prev"]').hidden=T.i===0;q('[data-t="skip"]').hidden=last;q('[data-t="next"]').textContent=last?'Hoàn tất':'Tiếp theo';
 const br=bar.getBoundingClientRect();if(br.bottom<0||br.top>innerHeight-60)bar.scrollIntoView({block:'center'});
 if(bar.scrollWidth>bar.clientWidth+2){const a=st.els[0],z=st.els[st.els.length-1];bar.scrollLeft=Math.max(0,(a.offsetLeft+z.offsetLeft+z.offsetWidth)/2-bar.clientWidth/2)}
 tourPlace();try{q('[data-t="next"]').focus({preventScroll:true})}catch(e){}}
function tourEnd(mark){const T=tour;if(!T)return;tour=null;document.removeEventListener('keydown',T.key,true);removeEventListener('resize',T.rp);removeEventListener('orientationchange',T.rp);removeEventListener('scroll',T.rp,true);T.wrap.remove();if(mark)tourMark();try{if(bar)bar.scrollLeft=0}catch(e){}}
function startTour(force){if(tour||!bar||!S||document.fullscreenElement)return;if(!force&&tourDone())return;const steps=tourSteps();if(!steps.length)return;
 closePop();if(drawer&&!drawer.hidden)openDrawer(null,false);if(srch&&!srch.hidden)openSearch(false);
 const wrap=document.createElement('div');wrap.className='qa-tour qa-tnt';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','Hướng dẫn sử dụng');
 wrap.innerHTML='<div class="qa-tspot"></div><div class="qa-ttip" tabindex="-1"><i class="qa-tcar"></i><div class="qa-tt"></div><p class="qa-tb"></p><div class="qa-tf"><span class="qa-tn"></span><span class="qa-tbtns"><button type="button" class="qa-tbtn" data-t="skip">Bỏ qua</button><button type="button" class="qa-tbtn" data-t="prev">Quay lại</button><button type="button" class="qa-tbtn pri" data-t="next">Tiếp theo</button></span></div></div>';
 document.body.appendChild(wrap);
 const T=tour={wrap,steps,i:0,spot:wrap.querySelector('.qa-tspot'),tip:wrap.querySelector('.qa-ttip')};
 T.rp=()=>{if(tour)tourPlace()};
 T.key=e=>{if(!tour)return;const k=e.key;
  if(k==='Escape'){e.preventDefault();e.stopPropagation();tourEnd(true)}
  else if(k==='ArrowRight'){e.preventDefault();e.stopPropagation();tour.i>=tour.steps.length-1?tourEnd(true):tourShow(tour.i+1)}
  else if(k==='ArrowLeft'){e.preventDefault();e.stopPropagation();tourShow(tour.i-1)}
  else if(k==='Tab'){const bs=[...tour.tip.querySelectorAll('button:not([hidden])')];if(!bs.length)return;e.preventDefault();const j=bs.indexOf(document.activeElement);bs[(j+(e.shiftKey?-1:1)+bs.length)%bs.length].focus()}};
 document.addEventListener('keydown',T.key,true);addEventListener('resize',T.rp);addEventListener('orientationchange',T.rp);addEventListener('scroll',T.rp,true);
 wrap.addEventListener('wheel',e=>e.preventDefault(),{passive:false});wrap.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
 wrap.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||!tour)return;const t=b.dataset.t;if(t==='next'){tour.i>=tour.steps.length-1?tourEnd(true):tourShow(tour.i+1)}else if(t==='prev')tourShow(tour.i-1);else if(t==='skip')tourEnd(true)});
 tourShow(0);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(tour===T)wrap.classList.remove('qa-tnt')}))}
/* ---------- gắn / gỡ ---------- */
let wired=false,docObs=null,rz=0;
function wire(){if(wired)return;wired=true;
 bar.addEventListener('mousedown',e=>{if(!e.target.closest('input,select,textarea'))e.preventDefault()});
 dv.addEventListener('click',onBar);dv.addEventListener('input',onInput);dv.addEventListener('change',e=>{onInput(e);onChangeCommit(e)});
 pop_outside();
 art.addEventListener('contextmenu',guardEv);art.addEventListener('dragstart',guardEv);document.addEventListener('copy',guardEv);document.addEventListener('cut',guardEv);document.addEventListener('keydown',guardKey,true);
 art.addEventListener('pointerdown',onDown);art.addEventListener('pointermove',onMove);art.addEventListener('pointerup',onUp);art.addEventListener('pointercancel',()=>{pdown=false;D=null});
 art.addEventListener('click',onClickArt);art.addEventListener('input',onInputArt);art.addEventListener('focusin',onFocusArt);art.addEventListener('change',()=>{});
 art.addEventListener('dragstart',e=>{if(DRAWTOOLS.includes(TS.k)||TEXTTOOLS.includes(TS.k)||FREETOOLS.includes(TS.k))e.preventDefault()});
 document.addEventListener('selectionchange',()=>{if(!S||pdown||!TEXTTOOLS.includes(TS.k)||dv.style.display!=='block')return;clearTimeout(selT);selT=setTimeout(()=>{if(!pdown)applySel()},550)});
 document.addEventListener('keydown',e=>{if(!S||dv.style.display!=='block')return;const tg=e.target,typing=tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable);
  if(e.key==='Escape'){if(pop)closePop();else if(!srch.hidden)openSearch(false);else if(drawer&&!drawer.hidden)openDrawer(null,false);else if(TS.k!=='hand')setTool('hand');return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();openSearch(true);return}
  if(typing)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}
  if(RD.single&&(e.key==='ArrowRight'||e.key==='PageDown')){e.preventDefault();goPage(pg+(RD.two?2:1))}
  if(RD.single&&(e.key==='ArrowLeft'||e.key==='PageUp')){e.preventDefault();goPage(pg-(RD.two?2:1))}});
 addEventListener('scroll',rafUpd,{passive:true});addEventListener('resize',()=>placeDrawer());
 addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(S){paintOv();paintPins();drawRail()}},180)});
 if(window.ResizeObserver)new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(S){paintOv();paintPins()}},120)}).observe(art);
 addEventListener('pagehide',()=>{if(S&&S.dirty)save()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&S&&S.dirty)save()});
 docObs=new MutationObserver(()=>{if(dv.style.display!=='block')detach()});docObs.observe(dv,{attributes:true,attributeFilter:['style']})}
function pop_outside(){document.addEventListener('pointerdown',e=>{if(pop&&!e.target.closest('.qa-pop,.qa-b[data-pop]'))closePop()},true)}
function build(){dv=$('docView');art=$('docArt');if(!dv||!art)return false;
 const host=art.parentNode;col=document.createElement('div');col.className='qa-col';host.insertBefore(col,art);
 srch=document.createElement('div');srch.className='qa-search';srch.hidden=true;srch.innerHTML='<input type="search" placeholder="Tìm trong tài liệu…" aria-label="Tìm trong tài liệu"><span class="qa-cnt"></span><button type="button" class="qa-b" data-a="sprev" title="Kết quả trước">'+svg('car').replace('<svg','<svg style="transform:rotate(180deg)"')+'</button><button type="button" class="qa-b" data-a="snext" title="Kết quả sau">'+svg('car')+'</button><button type="button" class="qa-btn" data-a="sall" style="border:1px solid var(--line);border-radius:9px;background:transparent;color:var(--ink);font:inherit;font-weight:700;padding:7px 10px;cursor:pointer">Tất cả tài liệu</button><button type="button" class="qa-b" data-a="sclose" title="Đóng">✕</button>';
 const zw=document.createElement('div');zw.className='qa-zw';zw.style.cssText='overflow-x:visible;min-width:0';col.appendChild(srch);col.appendChild(zw);zw.appendChild(art);buildBar();
 srch.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='snext')gotoHit(hitI+1);else if(a==='sprev')gotoHit(hitI-1);else if(a==='sclose')openSearch(false);else if(a==='sall')searchAll()});
 let tt=0;const inp=srch.querySelector('input');inp.addEventListener('input',()=>{clearTimeout(tt);tt=setTimeout(()=>doSearch(inp.value),220)});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();hits.length?gotoHit(hitI+(e.shiftKey?-1:1)):doSearch(inp.value)}});
 rail=document.createElement('div');rail.className='qa-rail';rail.style.display='none';rail.addEventListener('click',e=>{const b=e.target.closest('b');if(b)gotoHit(+b.dataset.i)});document.body.appendChild(rail);
 drawer=document.createElement('div');drawer.className='qa-drawer';drawer.hidden=true;drawer.innerHTML='<div class="qa-dh"><button class="qa-tab on" data-t="pg" type="button">Trang</button><button class="qa-tab" data-t="toc" type="button">Mục lục</button><button class="qa-tab" data-t="bm" type="button">Dấu trang</button><button class="qa-tab" data-t="nt" type="button">Chú thích</button><button class="qa-x" type="button" data-x aria-label="Đóng">×</button></div><div class="qa-db"></div><div class="qa-dt"><span>Đến trang</span><input type="number" min="1" value="1"><button class="qa-btn" type="button" data-go style="padding:5px 10px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer">Đi</button></div>';
 drawer.addEventListener('click',e=>{const t=e.target.closest('.qa-tab');if(t){dTab=t.dataset.t;refreshDrawer(true);return}if(e.target.closest('[data-x]')){openDrawer(null,false);return}if(e.target.closest('[data-go]')){goPage((+drawer.querySelector('input[type=number]').value||1)-1);return}});
 drawer.querySelector('input[type=number]').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();goPage((+e.target.value||1)-1)}});
 dv.appendChild(drawer);return true}
let ready=false;
async function attach(id){if(!ready){ready=build();if(!ready)return;wire()}
 if(dv.style.display!=='block'||!art.innerHTML.trim())return;
 S=newS(id);art.style.position='relative';B=calcBlocks();calcPages();pg=0;hits=[];hitI=-1;setTool('hand');applyRD();ui();await loadState(id);if(!S||S.id!==id)return;paintAll();ui();setTimeout(()=>{if(S&&S.id===id&&dv.style.display==='block'&&!window.__qaPending)startTour(false)},650);
 if(window.__qaPending){const q=window.__qaPending;window.__qaPending=null;openSearch(true);srch.querySelector('input').value=q;doSearch(q)}}
function detach(){if(!S)return;if(tour)tourEnd(false);document.body.classList.remove('qa-nodl');if(canSave()&&S.dirty)save();clearHits();closePop();if(drawer)drawer.hidden=true;dv.classList.remove('qa-dr-open');if(srch)srch.hidden=true;try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}dv.classList.remove('qa-fs');S=null;D=null;const nt=$('qaNote');if(nt)nt.style.display='none'}
(function hook(){const prev=window.docOpen;if(typeof prev!=='function'){return}window.docOpen=async function(id){detach();const r=await prev.apply(this,arguments);try{await attach(id)}catch(e){console.error('qa',e)}return r}})();
window.qmDocTools={attach,detach,state:()=>S,tool:TS,rd:RD};
})();
