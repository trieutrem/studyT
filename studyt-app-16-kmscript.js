/* ===== BẢN ĐỒ KIẾN THỨC: môn → chương → chủ đề, tô màu theo mức độ thành thạo ===== */
(()=>{
const L=document.getElementById('landingView'),bar=document.getElementById('homeTabs');if(!L||!bar)return;
const G=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const who=()=>(typeof me!=='undefined'&&me&&me.id)||'guest';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
let K=null,view='map';
const kk=()=>'qm_km_v1_'+who();
const loadK=()=>{K=rd(kk());if(!K||typeof K!=='object')K={};K.topics=K.topics||{};K.lv=K.lv||{}};
const saveK=()=>{try{localStorage.setItem(kk(),JSON.stringify(K))}catch(e){}};
/* mức 1–5: ≤2 đỏ (đang yếu) · 3 vàng (cần ôn thêm) · ≥4 xanh (đã nắm vững) */
const st=m=>m>=4?'g':m>=3?'y':'r';
const LAB={g:'Vững',y:'Cần ôn',r:'Yếu'};
const NEXT={r:3,y:5,g:2};
const spSubjects=()=>{const d=rd('qm_sp_v1_'+who());return d&&Array.isArray(d.subjects)?d.subjects:[]};
function lvl(c){
 const t=K.topics[c.id]||[];
 if(t.length)return Math.round(t.reduce((a,x)=>a+x.m,0)/t.length);
 if(K.lv[c.id]!=null)return K.lv[c.id];
 return Math.min(5,Math.max(1,Math.round(parseFloat(String(c.mastery).replace(',','.'))||3)));
}
function model(){
 return spSubjects().map(s=>({id:s.id,name:s.name||'Môn chưa đặt tên',ch:(s.chapters||[]).filter(c=>(c.name||'').trim()).map(c=>({id:c.id,name:c.name,wrong:+c.wrong||0,m:lvl(c),topics:K.topics[c.id]||[]}))})).filter(s=>s.ch.length);
}
function chapterTile(c){
  const k=st(c.m);
  return `<div class="km-c ${k}"><button class="km-ct" onclick="kmA.cyc('${c.id}')" title="Bấm để đổi mức thành thạo"><b>${esc(c.name)}</b><span class="km-tag">${LAB[k]}</span></button><div class="km-tp">${c.topics.map(t=>`<button class="km-t ${st(t.m)}" onclick="kmA.cycT('${c.id}','${t.id}')" oncontextmenu="kmA.delT('${c.id}','${t.id}');return false" title="Bấm: đổi mức · Chuột phải: xóa">${esc(t.name)}</button>`).join('')}<button class="km-add" onclick="kmA.addT('${c.id}')">+ Chủ đề</button></div></div>`;
}
function mapView(M){
  const lg=`<div class="km-lg"><span><i style="background:#16a34a"></i>Xanh: đã nắm vững</span><span><i style="background:#f59e0b"></i>Vàng: cần ôn thêm</span><span><i style="background:#ef4444"></i>Đỏ: đang yếu</span></div>`;
  return lg+M.map(s=>{const n={g:0,y:0,r:0};s.ch.forEach(c=>n[st(c.m)]++);const T=s.ch.length;
   return `<section class="km-s"><div class="km-sh"><h3>${esc(s.name)}</h3><div class="km-mix" title="${n.g} vững · ${n.y} cần ôn · ${n.r} yếu"><i style="width:${n.g/T*100}%;background:#16a34a"></i><i style="width:${n.y/T*100}%;background:#f59e0b"></i><i style="width:${n.r/T*100}%;background:#ef4444"></i></div></div><div class="km-grid">${s.ch.map(chapterTile).join('')}</div></section>`}).join('');
}
function weakList(M){
  const rows=[];
  M.forEach(s=>s.ch.forEach(c=>{
    if(c.topics.length)c.topics.filter(t=>t.m<4).forEach(t=>rows.push({s:s.name,c:c.name,n:t.name,m:t.m,w:c.wrong}));
    else if(c.m<4)rows.push({s:s.name,c:c.name,n:'',m:c.m,w:c.wrong});
  }));
  rows.sort((a,b)=>a.m-b.m||b.w-a.w);
  if(!rows.length)return '<div class="km-empty"><b>Chưa có học phần nào đang yếu</b><p>Mọi chương và chủ đề đều ở mức vững. Cập nhật lại mức thành thạo sau mỗi lần ôn nhé.</p></div>';
  return `<div class="km-w">${rows.map(r=>`<div class="km-wr ${st(r.m)}"><div><small>${esc(r.s)} › ${esc(r.c)}</small><b>${esc(r.n||r.c)}</b></div><span class="km-tag" style="background:${st(r.m)==='r'?'#ef4444':'#d97706'}">${LAB[st(r.m)]}</span></div>`).join('')}</div><div><button class="primary" onclick="homePane('sp')">Lập kế hoạch ôn các phần này</button></div>`;
}
function weakCount(M){let n=0;M.forEach(s=>s.ch.forEach(c=>{if(c.topics.length)n+=c.topics.filter(t=>t.m<4).length;else if(c.m<4)n++}));return n}
function render(){
  const P=G('kmPane');if(!P)return;loadK();const M=model();
  const body=!M.length?`<div class="km-empty"><b>Chưa có môn nào để vẽ bản đồ</b><p>Bản đồ lấy môn và chương từ phần Kế hoạch ôn. Thêm môn cùng các chương cần ôn trước nhé.</p><button class="primary" onclick="homePane('sp')">Mở Kế hoạch ôn</button></div>`:view==='map'?mapView(M):weakList(M);
  const wn=weakCount(M);
  P.innerHTML=`<div class="km"><div class="km-h"><h2>Bản đồ kiến thức</h2><p>Mỗi môn chia theo chương, mỗi chương chia theo chủ đề. Màu cho biết bạn đã nắm vững đến đâu.</p></div><div class="km-top"><div class="km-seg"><button type="button" class="${view==='map'?'on':''}" onclick="kmA.view('map')">Bản đồ kiến thức</button><button type="button" class="${view==='weak'?'on':''}" onclick="kmA.view('weak')">Học phần đang yếu${wn?`<b>${wn}</b>`:''}</button></div></div>${body}</div>`;
}
window.kmA={
 view(v){view=v;render()},
 cyc(id){loadK();const s=spSubjects();let cur=null;s.forEach(x=>(x.chapters||[]).forEach(c=>{if(c.id===id)cur=c}));if(!cur)return;if((K.topics[id]||[]).length){alert('Chương này đã có chủ đề, hãy bấm vào từng chủ đề để đổi mức.');return}K.lv[id]=NEXT[st(lvl(cur))];saveK();render()},
 cycT(cid,tid){loadK();const t=(K.topics[cid]||[]).find(x=>x.id===tid);if(!t)return;t.m=NEXT[st(t.m)];saveK();render()},
 addT(cid){const v=prompt('Tên chủ đề (có thể dán nhiều dòng, mỗi dòng một chủ đề):','');if(!v)return;loadK();const a=K.topics[cid]=K.topics[cid]||[];v.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach(n=>a.push({id:uid(),name:n,m:3}));saveK();render()},
 delT(cid,tid){if(!confirm('Xóa chủ đề này?'))return;loadK();K.topics[cid]=(K.topics[cid]||[]).filter(x=>x.id!==tid);saveK();render()}
};
const pane=document.createElement('div');pane.className='home-pane';pane.dataset.pane='km';pane.id='kmPane';L.appendChild(pane);
const btn=document.createElement('button');btn.type='button';btn.dataset.p='km';
btn.innerHTML='<span class="ic">🧭</span><span>Bản đồ kiến thức</span>';bar.appendChild(btn);
btn.addEventListener('click',()=>setTimeout(render,0));
new MutationObserver(()=>{K=null;if(pane.classList.contains('on'))render();else pane.innerHTML=''}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
