/* ===== Góc phải dưới: số lượt truy cập và số người đang online ===== */
(()=>{
const TRACK=!/Quản trị/i.test(document.title);
const fmt=n=>n==null?'—':Number(n).toLocaleString('vi-VN');
let total=null,online=null,tries=0;
const el=document.createElement('div');el.id='qmVisit';el.setAttribute('aria-label','Thống kê truy cập');
const paint=()=>{el.innerHTML='<span title="Tổng số lượt truy cập"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg><b>'+fmt(total)+'</b></span><span title="Số người đang truy cập"><i class="on-dot"></i><b>'+fmt(online)+'</b> online</span>'};
paint();document.body.appendChild(el);
const mountOnHome=()=>{const home=document.querySelector('#landingView .home-pane[data-pane="home"]');if(home&&el.parentNode!==home)home.append(el)};
mountOnHome();document.addEventListener('DOMContentLoaded',mountOnHome);setTimeout(mountOnHome,500);
const rpc=async n=>{try{const r=await sb.rpc(n);if(r.error)return null;const v=Array.isArray(r.data)?r.data[0]:r.data;return v==null?null:+v}catch(e){return null}};
async function init(){
 if(typeof sb==='undefined'||!sb){if(++tries<40)setTimeout(init,500);return}
 /* mỗi lần mở trang mới (phiên trình duyệt mới) tính một lượt */
 let counted=false;try{counted=sessionStorage.getItem('qm_visit_counted')==='1'}catch(e){}
 if(TRACK&&!counted){const v=await rpc('record_visit');if(v!=null){total=v;try{sessionStorage.setItem('qm_visit_counted','1')}catch(e){}}}
 if(total==null)total=await rpc('get_visits');paint();
 setInterval(async()=>{const v=await rpc('get_visits');if(v!=null){total=v;paint()}},60000);
 try{
  let id;try{id=sessionStorage.getItem('qm_visit_id');if(!id){id=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('qm_visit_id',id)}}catch(e){id=Math.random().toString(36).slice(2)}
  const ch=sb.channel('studyt-online',{config:{presence:{key:id}}});
  ch.on('presence',{event:'sync'},()=>{online=Object.keys(ch.presenceState()).length;paint()})
    .subscribe(async st=>{if(st==='SUBSCRIBED'&&TRACK){try{await ch.track({at:Date.now()})}catch(e){}}});
 }catch(e){}
}
init();
})();
