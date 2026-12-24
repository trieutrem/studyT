(()=>{
/* sprite phụ: tờ báo + bảng ghi chép (dùng chung gradient của bộ icon 3D) */
document.body.insertAdjacentHTML('afterbegin','<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true"><symbol id="ic-news" viewBox="0 0 24 24"><rect x="6" y="5" width="16" height="14" rx="2" fill="url(#gB)"/><rect x="2" y="3" width="16" height="17" rx="2.2" fill="url(#gW)" stroke="#9fb0c8" stroke-width=".8"/><rect x="4.5" y="5.5" width="11" height="3" rx="1" fill="url(#gR)"/><rect x="4.5" y="10" width="5" height="4.5" rx="1" fill="url(#gB)"/><path d="M11 10.5h4.5M11 13h4.5M4.5 16.5h11" stroke="#6b7fa6" stroke-width="1.2" stroke-linecap="round"/></symbol><symbol id="ic-clip" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="18" rx="2.4" fill="url(#gO)"/><rect x="6.2" y="6.4" width="11.6" height="13.4" rx="1.4" fill="#fff"/><rect x="8.5" y="2" width="7" height="4.4" rx="1.4" fill="url(#gK)"/><path d="M8.2 11l1.6 1.6 3-3.2M8.2 16l1.6 1.6 3-3.2" fill="none" stroke="#10b981" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11.2h2.6M14 16.2h2.6" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/></symbol></svg>');
let q=0;
function run(){q=0;
 document.querySelectorAll('.home-h').forEach(h=>{const t=h.textContent,k=/Bảng tin/.test(t)?'news':/Phân tích/.test(t)?'dash':/[Kk]ỳ thi/.test(t)?'exam':/Bài ôn/.test(t)?'pr':'self';if(h.dataset.k!==k)h.dataset.k=k});
 if(window.I3){
  document.querySelectorAll('.mode-cards>.mode-card').forEach((c,i)=>{if(c.querySelector('.mc-ic'))return;const s=document.createElement('span');s.className='mc-ic';s.innerHTML=window.I3(i?'pencil':'books');c.insertBefore(s,c.firstChild)});
  document.querySelectorAll('.home-tabs .ic').forEach(ic=>{if(ic.dataset.u)return;const m={'📰':'news','📋':'clip'}[ic.textContent.trim().replace(/\uFE0F/g,'')];if(m){ic.dataset.u=1;ic.innerHTML=window.I3(m)}});
 }
}
const sch=()=>{if(!q)q=requestAnimationFrame(run)};
new MutationObserver(sch).observe(document.body,{childList:true,subtree:true});
run();
})();
