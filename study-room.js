(()=>{
const nav=document.querySelector('#homeTabs');
if(!nav)return;
function mount(){
 const menu=nav.querySelector('.nv-subs');
 if(!menu||menu.querySelector('.room-entry'))return;
 const button=document.createElement('button');
 button.className='room-entry';
 button.innerHTML=`<span class="ic" aria-hidden="true">${window.I3('openbook')}</span><span></span>`;
 const label=()=>{button.lastChild.textContent=document.documentElement.lang==='en'?'Study space':'Không gian tự học'};
 label();new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 button.onclick=e=>{
 e.stopPropagation();
 if(typeof me==='undefined'||!me?.id)return;
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe');
 dialog.style='padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#141516';
 frame.style='width:100%;height:100%;border:0;display:block';frame.title=button.textContent;
 frame.publishStudyChat=async payload=>{
   if(me?.id!==frame.dataset.owner)throw Error('401');
   const {data,error}=await sb.rpc('studyt_publish_chat',{payload});
   if(error)throw error;
   return data;
 };
 frame.allow='microphone';
 frame.askTutor=async payload=>{
   if(me?.id!==frame.dataset.owner)throw Error('401');
   const {data,error}=await sb.functions.invoke('studyt-tutor',{body:payload});
   if(error)throw Error(String(error.context?.status||503));
   return data.answer;
 };frame.dataset.owner=me.id;frame.src='study-room.html?v=53';dialog.append(frame);document.body.append(dialog);
 dialog.onclose=()=>dialog.remove();dialog.showModal();
 };menu.append(button);
}
mount();new MutationObserver(mount).observe(nav,{childList:true,subtree:true});
})();
