(()=>{
const nav=document.querySelector('#homeTabs');
if(!nav)return;
/* Tạo khung phòng học (gia sư AI) kèm các cầu nối tới tài khoản — dùng chung cho Không gian tự học và hộp thoại cũ */
function makeFrame(){
 const frame=document.createElement('iframe');
 frame.style='width:100%;height:100%;border:0;display:block';
 frame.title=document.documentElement.lang==='en'?'Study space':'Không gian tự học';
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
   return data;
 };
 frame.dataset.owner=me.id;
 // v97: hội thoại lưu chung với dữ liệu học tập của tài khoản, studyt-sync.js lo phần đồng bộ
 const pro=()=>window.StudyTPro&&window.StudyTPro.ext&&!window.StudyTPro.admin?window.StudyTPro:null;
 const mine=()=>{const p=pro();return !!p&&typeof me!=='undefined'&&me?.id===frame.dataset.owner&&String(p.key()).includes(frame.dataset.owner)};
 frame.chatStore={
   ready:mine,
   all:()=>mine()&&Array.isArray(pro().ext.live().chats)?pro().ext.live().chats:[],
   save:list=>{if(!mine())return;pro().ext.live().chats=list;pro().ext.persist()},
   watch:fn=>{pro()?.ext.onRender(()=>{if(frame.isConnected)fn()})}
 };
 frame.src='study-room.html?v=101';
 return frame;
}
window.StudyTRoom={makeFrame};
function mount(){
 const menu=nav.querySelector('.nv-subs');
 const old=nav.querySelector('.room-entry');if(!menu||(old&&old.previousElementSibling===menu))return;if(old){menu.after(old);return}
 const button=document.createElement('button');
 button.className='room-entry';
 button.innerHTML=`<span class="ic" aria-hidden="true">${window.I3('openbook')}</span><span></span><b class="room-dot" hidden></b>`;
 const label=()=>{button.children[1].textContent=document.documentElement.lang==='en'?'Spaces':'Không gian'};
 label();new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 button.onclick=e=>{
 e.stopPropagation();
 if(typeof me==='undefined'||!me?.id)return;
 // Không gian tự học: phòng học AI gốc + công cụ tự học (Hôm nay, Thẻ nhớ, Luyện tập, Tập trung, Kế hoạch…)
 if(window.StudyTPro?.ext&&!window.StudyTPro.admin&&window.StudyTLearn){if(window.StudySpaces){window.StudySpaces.choose()}else window.StudyTPro.open('today');return}
 const dialog=document.createElement('dialog'),frame=makeFrame();
 dialog.style='padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#000';
 dialog.append(frame);document.body.append(dialog);
 dialog.onclose=()=>dialog.remove();dialog.showModal();
 };menu.after(button);
}
mount();new MutationObserver(mount).observe(nav,{childList:true,subtree:true});
})();
