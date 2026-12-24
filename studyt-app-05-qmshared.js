(function(){
if(window.qmHl)return;
const uid=()=>{try{return(typeof me!=='undefined'&&me&&me.id)||'guest'}catch(e){return'guest'}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ===== 2. Tô sáng trong khung câu hỏi (Bài ôn): chỉ trong câu hỏi và đáp án A, B, C, D ===== */
const HLC=['#fde047','#86efac','#f9a8d4','#93c5fd','#fdba74'];
const H=window.qmHl={colors:HLC,on:false,c:HLC[0],last:0,ctx:null,_t:0};
const hk=pid=>'qm_prhl_'+pid;
const hrd=pid=>{try{return JSON.parse(localStorage.getItem(hk(pid))||'{}')||{}}catch(e){return{}}};
const hwr=(pid,o)=>{try{localStorage.setItem(hk(pid),JSON.stringify(o))}catch(e){}};
H.key=s=>{s=String(s);let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};
H.html=function(pid,qid,k,text){text=String(text==null?'':text);
 const rs=((((hrd(pid))[qid])||{})[k]||[]).filter(r=>r[0]<r[1]&&r[1]<=text.length).sort((a,b)=>a[0]-b[0]);
 if(!rs.length)return esc(text);let o='',p=0;
 for(const r of rs){if(r[0]<p)continue;o+=esc(text.slice(p,r[0]))+'<mark class="pr-hl" data-hs="'+r[0]+'" style="--hc:'+r[2]+'">'+esc(text.slice(r[0],r[1]))+'</mark>';p=r[1]}
 return o+esc(text.slice(p))};
H.pop=false;
H.tools=function(){const on=H.on;
 return '<span class="pr-hlw"><button type="button" class="pt-btn pt-hl'+(on?' on':'')+'" onclick="qmHl.tog(event)" aria-pressed="'+on+'" aria-expanded="'+H.pop+'" title="Tô sáng chữ trong câu hỏi và các đáp án"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l-5 5v4h4l5-5"/><path d="M14.5 5.5l4 4-7.5 7.5-4-4z"/><path d="M13 20h8"/></svg>Tô sáng'+(on?'<i class="pr-hld" style="--hc:'+H.c+'"></i>':'')+'</button>'
 +(H.pop?'<div class="pr-hlpop" role="dialog" aria-label="Chọn màu tô sáng" onclick="event.stopPropagation()"><div class="pr-hlsw">'+HLC.map(c=>'<button type="button" class="pr-hls'+(on&&c===H.c?' on':'')+'" style="--hc:'+c+'" onclick="qmHl.col(\''+c+'\')" aria-label="Chọn màu tô"></button>').join('')+'</div><div class="pr-hlact"><button type="button" class="pr-hlb" onclick="qmHl.clr()" title="Xóa các tô sáng của câu này">Xóa tô</button>'+(on?'<button type="button" class="pr-hlb" onclick="qmHl.off()">Tắt</button>':'')+'</div><p class="pr-hlh">'+(on?'Bôi đen chữ trong câu hỏi hoặc đáp án để tô.':'Chọn một màu để bắt đầu tô.')+'</p></div>':'')+'</span>'};
H.tog=function(ev){if(ev){ev.stopPropagation()}H.pop=!H.pop;H.ctx&&H.ctx.rerender();if(H.pop)H.place()};
H.col=function(c){H.c=c;H.on=true;H.pop=false;try{getSelection().removeAllRanges()}catch(e){}H.ctx&&H.ctx.rerender()};
H.off=function(){H.on=false;H.pop=false;try{getSelection().removeAllRanges()}catch(e){}H.ctx&&H.ctx.rerender()};
H.clr=function(){const x=H.ctx&&H.ctx.ids();if(!x)return;const all=hrd(x.pid);if(all[x.qid]){delete all[x.qid];hwr(x.pid,all)}H.pop=false;H.ctx.rerender()};
function mergeR(list,s,e,c){const out=[];list.forEach(r=>{if(r[1]<=s||r[0]>=e){out.push(r);return}if(r[0]<s)out.push([r[0],s,r[2]]);if(r[1]>e)out.push([e,r[1],r[2]])});out.push([s,e,c]);return out.sort((a,b)=>a[0]-b[0])}
const frameOf=(n,root)=>{const e=n&&(n.nodeType===1?n:n.parentElement);const f=e&&e.closest&&e.closest('[data-hk]');return f&&root.contains(f)?f:null};
H._apply=function(){const c=H.ctx;if(!H.on||!c)return false;const x=c.ids();if(!x)return false;const root=c.root();if(!root)return false;
 const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return false;const rg=sel.getRangeAt(0);
 /* điểm đầu và điểm cuối vùng chọn đều phải nằm trong khung câu hỏi / đáp án, ngoài khung thì bỏ qua */
 if(!frameOf(rg.startContainer,root)&&!frameOf(rg.endContainer,root))return false;
 const all=hrd(x.pid),mine=all[x.qid]=all[x.qid]||{};let n=0;
 root.querySelectorAll('[data-hk]').forEach(el=>{if(!rg.intersectsNode(el))return;const full=el.textContent;let s=0,e=full.length;
  if(el.contains(rg.startContainer)){const p=document.createRange();p.selectNodeContents(el);p.setEnd(rg.startContainer,rg.startOffset);s=p.toString().length}
  if(el.contains(rg.endContainer)){const p=document.createRange();p.selectNodeContents(el);p.setEnd(rg.endContainer,rg.endOffset);e=p.toString().length}
  while(s<e&&/\s/.test(full[s]))s++;while(e>s&&/\s/.test(full[e-1]))e--;if(e<=s)return;
  mine[el.dataset.hk]=mergeR(mine[el.dataset.hk]||[],s,e,H.c);n++});
 if(!n)return false;hwr(x.pid,all);H.last=Date.now();try{sel.removeAllRanges()}catch(e){}c.rerender();return true};
H.place=function(){/* giữ popup nằm gọn trong màn hình (điện thoại, máy tính bảng, cửa sổ hẹp) */
 const p=document.querySelector('#prQ .pr-hlpop');if(!p)return;p.style.left='0px';p.style.right='auto';
 const r=p.getBoundingClientRect(),vw=document.documentElement.clientWidth,m=8;let dx=0;
 if(r.right>vw-m)dx=vw-m-r.right;if(r.left+dx<m)dx=m-r.left;
 if(dx){p.style.left=dx+'px';p.style.setProperty('--ax',(22-dx)+'px')}};
H.attach=function(ctx){H.ctx=ctx;if(H._wired)return;H._wired=1;
 const later=ms=>{clearTimeout(H._t);H._t=setTimeout(()=>{if(H.on)H._apply()},ms)};
 let down=false,ptr='mouse';
 const inWrap=t=>!!(t&&t.closest&&t.closest('.pr-hlw'));
 const shut=()=>{if(H.pop){H.pop=false;H.ctx&&H.ctx.rerender()}};
 /* pointer events: chuột, cảm ứng và bút dùng chung một luồng */
 if(window.PointerEvent){
  document.addEventListener('pointerdown',e=>{ptr=e.pointerType||'mouse';down=true;clearTimeout(H._t);if(!inWrap(e.target))shut()},true);
  document.addEventListener('pointerup',()=>{down=false;if(H.on&&ptr==='mouse')later(30);else if(H.on)later(450)},true);
  document.addEventListener('pointercancel',()=>{down=false},true);
 }else{
  document.addEventListener('mousedown',e=>{ptr='mouse';down=true;clearTimeout(H._t);if(!inWrap(e.target))shut()},true);
  document.addEventListener('mouseup',()=>{down=false;if(H.on)later(30)},true);
  document.addEventListener('touchstart',e=>{ptr='touch';if(!inWrap(e.target))shut()},{passive:true,capture:true});
  document.addEventListener('touchend',()=>{if(H.on)later(450)},{passive:true,capture:true});
 }
 /* cảm ứng / bút: người dùng kéo tay cầm chọn chữ nên chờ vùng chọn đứng yên rồi mới tô */
 document.addEventListener('selectionchange',()=>{if(H.on&&ptr!=='mouse'&&!down)later(700)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
 window.addEventListener('resize',()=>{if(H.pop)H.place()});
 window.addEventListener('orientationchange',shut);
 document.addEventListener('click',e=>{if(!H.on||!H.ctx)return;const root=H.ctx.root();if(!root||!H.ctx.ids())return;const t=e.target;if(!t.closest||!root.contains(t))return;
  const m=t.closest('mark.pr-hl');
  if(m){const p=m.closest('[data-hk]'),x=H.ctx.ids();if(p&&x){const all=hrd(x.pid),mine=(all[x.qid]||{}),k=p.dataset.hk;if(mine[k]){mine[k]=mine[k].filter(r=>r[0]!==+m.dataset.hs);hwr(x.pid,all)}e.preventDefault();e.stopPropagation();H.ctx.rerender();return}}
  if(t.closest('.options')||t.closest('.ex-q')){const s=getSelection();if((s&&!s.isCollapsed)||Date.now()-H.last<600){e.preventDefault();e.stopPropagation()}}},true)};

/* ===== 3. Hướng dẫn lần đầu: làm tối màn hình, sáng một vùng rồi giải thích chi tiết ===== */
const tkey=n=>'qm_tour_'+n+'_v1_'+uid();const tmem={};
const tDone=n=>{try{return localStorage.getItem(tkey(n))==='1'}catch(e){return !!tmem[n]}};
const tMark=n=>{tmem[n]=1;try{localStorage.setItem(tkey(n),'1')}catch(e){}};
const TOURS={
 pc:[
  {e:[['#pcT'],['#pcI']],t:'Chọn cách ôn',b:'Đây là bảng thiết lập trước khi bắt đầu ôn. Tên môn nằm ở trên cùng, dòng bên dưới cho biết bộ câu hỏi có bao nhiêu câu. Chọn xong các mục bên dưới rồi bấm “Bắt đầu ôn”.'},
  {e:[['#pcN','.field'],['#pcQ','.field']],t:'Số câu muốn ôn',b:'Gõ số câu bạn muốn làm trong lượt này. Bấm nhanh 10, 20, 50 hoặc “Hết” để điền sẵn. Hệ thống sẽ lấy đúng số câu theo phạm vi và thứ tự bạn chọn ở các mục dưới.'},
  {e:[['#pcS','.field']],t:'Phạm vi',b:'“Toàn bộ” lấy từ tất cả các câu. “Một đoạn” cho bạn chọn từ câu số … đến câu số … (hợp khi ôn theo từng chương). “Chỉ câu sai lần trước” hiện ra khi bạn đã làm sai ở lần ôn trước. “Ôn lại các câu sai ở kỳ thi” hiện ra khi bạn từng làm sai ở kỳ thi những câu có trong bộ này.'},
  {e:[['#pcO','.field']],t:'Thứ tự câu',b:'“Ngẫu nhiên” xáo trộn thứ tự để bạn không nhớ theo vị trí câu. “Theo thứ tự đề” giữ nguyên thứ tự như file gốc, hợp khi muốn làm lần lượt từ đầu đến cuối.'},
  {e:[['#pcF','.field']],t:'Xem đáp án',b:'“Ngay sau mỗi câu”: chọn xong là biết đúng hay sai và xem được lời giải liền. “Sau khi nộp bài”: làm hết rồi mới xem kết quả, giống như thi thật.'},
  {e:[['#pcT2','.field']],t:'Giới hạn thời gian',b:'“Không giới hạn” cho bạn làm thoải mái. “Có, tính tổng” sẽ hiện thêm ô nhập số phút, đồng hồ đếm ngược cho cả bài và tự nộp bài khi hết giờ.'},
  {e:[['#pcX','.checkline']],t:'Xáo trộn đáp án',b:'Tick ô này để thứ tự các đáp án A, B, C, D của mỗi câu bị đổi ngẫu nhiên, giúp bạn nhớ nội dung đáp án thay vì nhớ vị trí.'},
  {e:[['#pcGo']],t:'Bắt đầu ôn',b:'Chọn xong thì bấm nút này để vào làm bài. Bấm “Hủy” nếu muốn đóng bảng mà chưa ôn. Hướng dẫn này chỉ hiện ở lần đầu bạn vào.'}
 ],
 prrun:[
  {e:[['#prQ .pt-hl']],t:'Tô sáng',b:'Bấm để mở bảng màu nhỏ, chọn một màu rồi bôi đen chữ trong câu hỏi hoặc các đáp án A, B, C, D để tô lại ý quan trọng. Chỉ tô được trong khung câu hỏi này. Chạm vào đoạn đã tô để xóa, hoặc bấm “Xóa” để bỏ hết tô sáng của câu đang xem.'},
  {e:[['#prQ .pt-tools .pt-btn']],t:'Báo cáo câu hỏi',b:'Thấy câu hỏi sai đáp án, thiếu phương án hay lỗi chính tả? Bấm vào đây để gửi báo cáo cho quản trị viên.'},
  {e:[['#prQ .options']],t:'Chọn đáp án',b:'Bấm vào đáp án bạn chọn. Câu có nhiều đáp án đúng thì chọn đủ các đáp án rồi bấm “Kiểm tra đáp án” (khi bạn chọn xem đáp án ngay sau mỗi câu).'},
  {e:[['#prPal']],t:'Bảng câu hỏi',b:'Bấm vào số để nhảy tới câu bất kỳ. Số có màu là câu đã làm, số có cờ là câu bạn đã đánh dấu. Làm xong thì bấm “Nộp bài” để xem điểm.'},
  {e:[['#prQ .ex-nav']],t:'Chuyển câu và đánh dấu',b:'Dùng “Câu trước” và “Câu sau” để di chuyển. Bấm “Đánh dấu” để ghi nhớ câu muốn xem lại. Hướng dẫn này chỉ hiện ở lần đầu bạn vào.'}
 ]
};
let T=null;
function stepsFor(name){const out=[];(TOURS[name]||[]).forEach(d=>{const els=d.e.map(x=>{const a=document.querySelector(x[0]);return a&&x[1]?a.closest(x[1]):a}).filter(Boolean);if(!els.length||els.length!==d.e.length||els.some(e=>!e.getClientRects().length))return;out.push({els,t:d.t,b:d.b})});return out}
function place(){if(!T)return;const st=T.steps[T.i];let L=1e9,U=1e9,R=-1e9,B=-1e9;st.els.forEach(e=>{const r=e.getBoundingClientRect();L=Math.min(L,r.left);U=Math.min(U,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom)});
 const pad=6,x=L-pad,y=U-pad,w=R-L+pad*2,h=B-U+pad*2,s=T.spot.style;s.left=x+'px';s.top=y+'px';s.width=w+'px';s.height=h+'px';
 const tip=T.tip,vw=document.documentElement.clientWidth,vh=window.innerHeight,tw=Math.min(340,vw-24);tip.style.width=tw+'px';const th=tip.offsetHeight;
 let top=y+h+14,pl='b';if(top+th>vh-10){const up=y-th-14;if(up>=10){top=up;pl='t'}else{top=clamp(vh-th-10,10,Math.max(10,vh-th-10));pl='x'}}
 const left=clamp(x+w/2-tw/2,12,Math.max(12,vw-tw-12));tip.style.left=left+'px';tip.style.top=top+'px';tip.dataset.p=pl;tip.style.setProperty('--ax',clamp(x+w/2-left,22,tw-22)+'px')}
function show(i){if(!T)return;T.i=clamp(i,0,T.steps.length-1);const st=T.steps[T.i],last=T.i===T.steps.length-1,q=s=>T.tip.querySelector(s);
 q('.qa-tt').textContent=st.t;q('.qa-tb').textContent=st.b;q('.qa-tn').textContent=(T.i+1)+' / '+T.steps.length;
 q('[data-t="prev"]').hidden=T.i===0;q('[data-t="skip"]').hidden=last;q('[data-t="next"]').textContent=last?'Hoàn tất':'Tiếp theo';
 const r0=st.els[0].getBoundingClientRect();if(r0.top<8||r0.bottom>innerHeight-8){try{st.els[0].scrollIntoView({block:'center',inline:'nearest'})}catch(e){}}
 place();requestAnimationFrame(place);try{q('[data-t="next"]').focus({preventScroll:true})}catch(e){}}
function end(mark){if(!T)return;const t=T;T=null;document.removeEventListener('keydown',t.key,true);removeEventListener('resize',t.rp);removeEventListener('orientationchange',t.rp);removeEventListener('scroll',t.rp,true);t.wrap.remove();if(mark)tMark(t.name)}
window.qmTourRun=function(name,force){if(T)return;if(!force&&tDone(name))return;const steps=stepsFor(name);if(!steps.length)return;
 const wrap=document.createElement('div');wrap.className='qa-tour qa-tnt';wrap.style.zIndex='99990';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','Hướng dẫn sử dụng');
 wrap.innerHTML='<div class="qa-tspot"></div><div class="qa-ttip" tabindex="-1"><i class="qa-tcar"></i><div class="qa-tt"></div><p class="qa-tb"></p><div class="qa-tf"><span class="qa-tn"></span><span class="qa-tbtns"><button type="button" class="qa-tbtn" data-t="skip">Bỏ qua</button><button type="button" class="qa-tbtn" data-t="prev">Quay lại</button><button type="button" class="qa-tbtn pri" data-t="next">Tiếp theo</button></span></div></div>';
 document.body.appendChild(wrap);
 const t=T={name,wrap,steps,i:0,spot:wrap.querySelector('.qa-tspot'),tip:wrap.querySelector('.qa-ttip')};
 t.rp=()=>{if(T)place()};
 t.key=e=>{if(!T)return;const k=e.key;
  if(k==='Escape'){e.preventDefault();e.stopPropagation();end(true)}
  else if(k==='ArrowRight'){e.preventDefault();e.stopPropagation();T.i>=T.steps.length-1?end(true):show(T.i+1)}
  else if(k==='ArrowLeft'){e.preventDefault();e.stopPropagation();show(T.i-1)}
  else if(k==='Tab'){const bs=[...T.tip.querySelectorAll('button:not([hidden])')];if(!bs.length)return;e.preventDefault();const j=bs.indexOf(document.activeElement);bs[(j+(e.shiftKey?-1:1)+bs.length)%bs.length].focus()}};
 document.addEventListener('keydown',t.key,true);addEventListener('resize',t.rp);addEventListener('orientationchange',t.rp);addEventListener('scroll',t.rp,true);
 wrap.addEventListener('wheel',e=>e.preventDefault(),{passive:false});wrap.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
 wrap.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||!T)return;const a=b.dataset.t;if(a==='next'){T.i>=T.steps.length-1?end(true):show(T.i+1)}else if(a==='prev')show(T.i-1);else if(a==='skip')end(true)});
 show(0);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(T===t)wrap.classList.remove('qa-tnt')}))};
})();
