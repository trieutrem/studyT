import('./tutor-format.js?v=49').then(({formatReply,combineRegions})=>{
(async()=>{
const $=s=>document.querySelector(s), en=parent.document.documentElement.lang==='en', t=(vi,english)=>en?english:vi;
document.documentElement.lang=en?'en':'vi';
const maxFileBytes=500_000_000;
const owner=frameElement.dataset.owner,prefix='studyt.room.'+owner+'.';
const make=(tag,value)=>{const e=document.createElement(tag);if(value)e.textContent=value;return e};
const btn=(label,fn)=>{const b=make('button',label);b.onclick=fn;return b};
const sprite=parent.document.getElementById('ic-openbook')?.closest('svg');
if(sprite)document.body.prepend(document.importNode(sprite,true));
function iconLabel(node, icon, label) {
  const symbols={book:'books',start:'cap',desktop:'play',note:'note',file:'doc',back:'arrL'};
  node.innerHTML=sprite && symbols[icon]?parent.I3(symbols[icon]):parent.StudyTUI.icon(icon);
  node.append(make('span',label));
}
const status=value=>document.querySelector('output').textContent=value;
window.addEventListener('unhandledrejection',e=>status(String(e.reason?.message||e.reason)));
$('#back').onclick=()=>frameElement.parentNode.close();
$('h1').textContent=t('Không gian tự học','Study space');
iconLabel($('#back'),'back');
$('#back').setAttribute('aria-label',t('Quay lại','Back'));
const toggle=$('#menu-toggle'),drawer=$('#drawer');
/** Mũi tên chỉ hướng bảng sẽ chạy tới: đang đóng thì chỉ sang phải, đang mở thì chỉ sang trái */
const panelIcon=open=>'<svg class="study-line-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="'+(open?'M16 10l-2 2 2 2':'M14 10l2 2-2 2')+'"/></svg>';
toggle.innerHTML=panelIcon(false);
toggle.setAttribute('aria-label',t('Mở thanh bên','Open sidebar'));
$('#drawer-title').textContent=t('Không gian tự học','Study space');
$('#dismiss').setAttribute('aria-label',t('Đóng thanh bên','Close sidebar'));
function setSidebar(open){
  drawer.hidden=!open;
  document.body.classList.toggle('sidebar-open',open);
  toggle.setAttribute('aria-expanded',String(open));
}
toggle.removeAttribute('aria-haspopup');
toggle.onclick=()=>setSidebar(drawer.hidden);
$('#dismiss').innerHTML=panelIcon(true);
$('#dismiss').onclick=()=>{setSidebar(false);toggle.focus()};
$('#drawer-title').textContent=t('Cuộc hội thoại','Conversations');
const grip=$('#sidebar-grip');
function resizeSidebar(width){
  const next=Math.max(190,Math.min(430,width));
  document.body.style.setProperty('--study-sidebar-width',next+'px');
  localStorage.setItem(prefix+'sidebarWidth',String(next));
}
resizeSidebar(Number(localStorage.getItem(prefix+'sidebarWidth'))||288);
grip.onpointerdown=event=>grip.setPointerCapture(event.pointerId);
grip.onpointermove=event=>{if(grip.hasPointerCapture(event.pointerId))resizeSidebar(event.clientX)};
grip.onkeydown=event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();resizeSidebar(drawer.offsetWidth+(event.key==='ArrowRight'?16:-16));
};
const fileMenu=$('#uploaded-menu');
$('#uploaded-toggle').innerHTML=parent.StudyTUI.icon('sheet');
$('#uploaded-toggle').setAttribute('aria-label',t('Danh sách tệp đã tải lên','Uploaded files'));
document.addEventListener('pointerdown',e=>{if(!fileMenu.contains(e.target))fileMenu.open=false});
const preview=$('#preview');
$('#close-preview').setAttribute('aria-label',t('Đóng bản xem trước','Close preview'));
$('#close-preview').onclick=()=>preview.close();
const request=indexedDB.open(prefix+'files',2);
request.onupgradeneeded=()=>{
  const store=request.result;
  if(!store.objectStoreNames.contains('files'))store.createObjectStore('files');
  store.createObjectStore('chat',{keyPath:'id',autoIncrement:true}).createIndex('file','file');
};
const db=await new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});
const pendingChats=new Map();
function chatHistory(file){
  const req=db.transaction('chat').objectStore('chat').index('file').getAll(file);
  return new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});
}
function saveTurn(turn){
  const tx=db.transaction('chat','readwrite');
  tx.objectStore('chat').add(turn);
  return new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});
}
const files=new Map();
const pendingImages=new Map();
const isImage=file=>/^image\/(png|jpeg|webp|gif)$/.test(file?.type||'');
let attachments=[],audioClip=null,recording=null;
let reader=null,openVersion=0;
let active,url,media,tab=1,page=1;
const state=id=>JSON.parse(localStorage.getItem(prefix+id)||'{"at":0,"notes":[]}');
function patch(id,fields){localStorage.setItem(prefix+id,JSON.stringify({...state(id),...fields}))}
const chatKey=prefix+'conversations';
let conversations=JSON.parse(localStorage.getItem(chatKey)||'[]'), current;
function saveChats(){localStorage.setItem(chatKey,JSON.stringify(conversations));pushSoon()}
function touch(item){item.meta=Date.now()}
/* v97: lịch sử trò chuyện đi theo tài khoản. Chữ của hội thoại nằm trong dữ liệu StudyT (đồng bộ bởi studyt-sync.js);
   ảnh, PDF, video vẫn chỉ nằm ở máy đã tải lên. */
const cloud=()=>{try{return frameElement.chatStore||null}catch{return null}};
const TURNS_MAX=80,CHATS_MAX=120,CLOUD_CHARS=1200000;
const allTurns=fn=>new Promise((ok,no)=>{const tx=db.transaction('chat','readwrite');fn(tx.objectStore('chat'));tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error)});
/** Lượt hỏi cũ chưa có mã riêng: gắn mã và giờ một lần để các máy nhận ra cùng một lượt */
async function turnsOf(chat){
  const list=await chatHistory(chat.id),old=list.filter(x=>!x.uid);
  if(old.length){
    const start=(chat.updated||Date.now())-list.length*1000;
    list.forEach((x,i)=>{if(!x.uid){x.uid=crypto.randomUUID();x.sent=start+i*1000}});
    await allTurns(store=>old.forEach(x=>store.put(x)));
  }
  return list.sort((a,b)=>(a.sent||0)-(b.sent||0)||a.id-b.id);
}
function cloudItem(chat,turns){
  const uids=new Map(turns.map(x=>[x.id,x.uid]));
  const keep=turns.slice(-TURNS_MAX).map(x=>{
    const out={uid:x.uid,sent:x.sent||0,question:x.question,reply:x.reply};
    if(x.webSources?.length)out.webSources=x.webSources;
    if(x.mode)out.mode=x.mode;
    if(typeof x.branch==='number'&&uids.has(x.branch))out.branch=uids.get(x.branch);
    if(x.imageIds?.length||x.files)out.files=x.imageIds?.length||x.files;
    return out;
  });
  return {id:chat.id,title:chat.title||'',named:!!chat.named,pinned:!!chat.pinned,archived:!!chat.archived,locked:!!chat.locked,pin:chat.pinDigest||'',updated:chat.updated||0,meta:chat.meta||0,turns:keep};
}
const bare=item=>{const {updatedAt,...rest}=item||{};return JSON.stringify(rest)};
let cloudTimer=0,cloudBusy=false,cloudAgain=false;
function pushSoon(){if(!cloud())return;clearTimeout(cloudTimer);cloudTimer=setTimeout(syncCloud,700)}
/** Kéo hội thoại từ tài khoản về máy này rồi đẩy phần máy này có thêm lên */
async function syncCloud(){
  const store=cloud();if(!store||!store.ready())return;
  if(cloudBusy){cloudAgain=true;return}
  cloudBusy=true;
  try{
    const remote=new Map(store.all().map(x=>[x.id,x]));
    const gone=new Set(JSON.parse(localStorage.getItem(prefix+'chatsGone')||'[]'));
    let changed=false,redraw=false;
    for(const item of remote.values()){
      const mine=conversations.find(chat=>chat.id===item.id);
      if(item.deleted){
        if(mine&&!pendingChats.has(item.id)){
          await dropTurns(item.id);
          conversations=conversations.filter(chat=>chat!==mine);changed=true;
          if(current===mine){current=null;redraw=true}
        }
        continue;
      }
      if(gone.has(item.id))continue;
      let chat=mine;
      if(!chat){chat={id:item.id,fileIds:[],updated:item.updated||0};conversations.push(chat);changed=true}
      if(!mine||(item.meta||0)>(chat.meta||0)){
        const was=bare(chat);
        chat.title=item.title||chat.title;chat.named=item.named;chat.pinned=item.pinned;chat.archived=item.archived;chat.locked=item.locked;
        if(item.pin)chat.pinDigest=item.pin;else delete chat.pinDigest;
        chat.meta=item.meta||0;
        if(bare(chat)!==was)changed=true;
      }
      if((item.updated||0)>(chat.updated||0)){chat.updated=item.updated;changed=true}
      const have=new Map((await turnsOf(chat)).map(x=>[x.uid,x.id]));
      const fresh=(item.turns||[]).filter(x=>x.uid&&!have.has(x.uid));
      if(fresh.length){
        await allTurns(box=>{
          const next=i=>{
            if(i>=fresh.length)return;
            const {uid,sent,question,reply,webSources,mode,branch,files:count}=fresh[i];
            const req=box.add({file:item.id,uid,sent,question,reply,webSources:webSources||[],mode,branch:have.get(branch)||null,imageIds:[],files:count||0});
            req.onsuccess=()=>{have.set(uid,req.result);next(i+1)};
          };
          next(0);
        });
        changed=true;if(current===chat)redraw=true;
      }
    }
    if(conversations.length>1){
      // Khung trống tạo sẵn khi mở trang thì bỏ đi nếu tài khoản đã có hội thoại
      const idle=conversations.filter(chat=>chat!==current&&!chat.title&&!chat.fileIds.length&&!pendingChats.has(chat.id));
      for(const chat of idle)if(!(await chatHistory(chat.id)).length){conversations=conversations.filter(x=>x!==chat);changed=true}
    }
    if(changed)localStorage.setItem(chatKey,JSON.stringify(conversations));
    const out=[...remote.values()].filter(x=>x.deleted);let size=0;
    for(const id of gone)if(!remote.get(id)?.deleted){const mark={id,deleted:true};out.push(mark)}
    for(const chat of conversations.slice().sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,CHATS_MAX)){
      const turns=await turnsOf(chat);
      if(!turns.length&&!chat.named)continue;
      const item=cloudItem(chat,turns);size+=JSON.stringify(item).length;
      if(size>CLOUD_CHARS)break;
      out.push(item);
    }
    const next=out.map(item=>{const old=remote.get(item.id);return old&&bare(old)===bare(item)?old:{...item,updatedAt:new Date().toISOString()}});
    if(next.length!==remote.size||next.some(item=>remote.get(item.id)!==item))store.save(next);
    if(gone.size)localStorage.removeItem(prefix+'chatsGone');
    if(changed||redraw)renderChats();
    if(redraw){const next=current||conversations.filter(chat=>!chat.archived&&!chat.locked).sort((a,b)=>b.updated-a.updated)[0];if(!current){if(next)selectChat(next);else newChat()}else if(tab===1&&!pendingChats.has(current.id)&&!document.querySelector('#panel textarea')?.value)panel()}
  }catch(error){console.warn('[StudyT chat]',error)}
  finally{cloudBusy=false;if(cloudAgain){cloudAgain=false;pushSoon()}}
}
async function dropTurns(id){
  const tx=db.transaction('chat','readwrite');
  const cursor=tx.objectStore('chat').index('file').openCursor(IDBKeyRange.only(id));
  cursor.onsuccess=()=>{const entry=cursor.result;if(entry){entry.delete();entry.continue()}};
  await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});
}
function renderChats(){
  const list=$('#conversation-list');
  list.replaceChildren();
  function group(label){const block=make('section');block.className='sidebar-group';block.append(make('h3',label));list.append(block);return block}
  const pinned=group(t('Đã ghim','Pinned'));
  const projects=group(t('Dự án','Projects'));
  projects.append(make('small',t('Không có dự án','No projects')));
  const recent=group(t('Gần đây','Recent'));
  const archived=make('details');
  archived.append(make('summary',t('Đã lưu trữ','Archived')));
  const sorted=conversations.slice().sort((a,b)=>Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||b.updated-a.updated);
  for(const item of sorted){
    const row=make('div');row.className='conversation-row';
    const label=item.title||t('Cuộc hội thoại mới','New conversation');
    const entry=btn(label,()=>selectChat(item));entry.title=label;entry.setAttribute('aria-current',item===current?'true':'false');
    if(item.pinned)entry.prepend(make('span','◆'));
    row.append(entry,conversationActions(item));(item.archived?archived:item.pinned?pinned:recent).append(row);
  }
  const activeOptions=$('#header-chat-actions');
  activeOptions.replaceChildren();
  if(current)activeOptions.append(conversationActions(current));
  if(archived.children.length>1)list.append(archived);
}
function conversationActions(item){
  const label=item.title||t('Cuộc hội thoại mới','New conversation');
    const options=make('details'),dots=make('summary','⋯'),actions=make('div');
    dots.setAttribute('aria-label',t('Tùy chọn hội thoại','Conversation options'));
    actions.className='conversation-actions';
    function action(icon,label,fn,disabled=false){
      const itemButton=lineButton(icon,label,()=>{options.open=false;fn()});
      itemButton.disabled=disabled;actions.append(itemButton);
    }
    action('pin',item.pinned?t('Bỏ ghim','Unpin'):t('Ghim','Pin'),()=>{item.pinned=!item.pinned;touch(item);saveChats();renderChats()});
    action('clipboard',t('Đổi tên','Rename'),()=>{
      const name=prompt(t('Tên hội thoại','Conversation name'),label)?.trim();
      if(name){item.title=name.slice(0,65);item.named=true;touch(item);saveChats();renderChats()}
    },item.locked);
    action('lock',item.locked?t('Mở khóa','Unlock'):t('Khóa','Lock'),async()=>{
      const locking=!item.locked||!item.pinDigest;
      if(!await askPin(item,locking))return;
      item.locked=locking;
      if(!locking)delete item.pinDigest;
      touch(item);
      saveChats();renderChats();if(current===item){if(locking){current=null;open(undefined)}else panel();}
    },pendingChats.has(item.id));
    action('link',t('Chia sẻ','Share'),()=>shareChat(item),item.locked);
    action('backup',item.archived?t('Khôi phục','Restore'):t('Lưu trữ','Archive'),()=>{
      item.archived=!item.archived;touch(item);saveChats();renderChats();
    });
    action('trash',t('Xóa','Delete'),async()=>{
      if(item.locked||pendingChats.has(item.id)||!confirm(t('Xóa cuộc hội thoại này?','Delete this conversation?')))return;
      await dropTurns(item.id);
      localStorage.setItem(prefix+'chatsGone',JSON.stringify([...new Set([...JSON.parse(localStorage.getItem(prefix+'chatsGone')||'[]'),item.id])]));
      conversations=conversations.filter(chat=>chat!==item);saveChats();
      if(current===item){const next=conversations.find(chat=>!chat.archived);if(next)selectChat(next);else newChat()}
      renderChats();
    },item.locked||pendingChats.has(item.id));
  options.append(dots,actions);
  return options;
}
document.addEventListener('pointerdown',event=>{
  for(const menu of document.querySelectorAll('.conversation-row details[open],#header-chat-actions details[open]')){
    if(!menu.contains(event.target))menu.open=false;
  }
});
function lineButton(icon,label,fn){
  const button=btn('',fn);button.innerHTML=parent.StudyTUI.icon(icon);button.append(make('span',label));return button;
}
function popup(title){
  const dialog=make('dialog');dialog.className='study-popup';
  dialog.append(make('h2',title));
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();return dialog;
}
function askPin(item,setting){
  const dialog=popup(setting?t('Đặt PIN 4 số','Set a four-digit PIN'):t('Nhập PIN 4 số','Enter your four-digit PIN'));
  const form=make('form'),field=make('input'),feedback=make('p');
  field.type='password';field.inputMode='numeric';field.pattern='[0-9]{4}';field.maxLength=4;field.required=true;
  field.setAttribute('aria-label','PIN');feedback.setAttribute('role','status');
  const submit=make('button',t('Xác nhận','Confirm'));submit.type='submit';
  const cancel=btn(t('Hủy','Cancel'),()=>dialog.close());cancel.type='button';
  let accepted=false;
  form.append(field,feedback,submit,cancel);dialog.append(form);field.focus();
  return new Promise(resolve=>{
    dialog.addEventListener('close',()=>resolve(accepted),{once:true});
    form.onsubmit=async event=>{
      event.preventDefault();submit.disabled=true;
      const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(item.id+':'+field.value));
      const digest=Array.from(new Uint8Array(bytes),value=>value.toString(16).padStart(2,'0')).join('');
      if(!dialog.open)return;
      if(!setting&&item.pinDigest!==digest){feedback.textContent=t('PIN chưa đúng.','Incorrect PIN.');submit.disabled=false;field.select();return}
      if(setting)item.pinDigest=digest;
      accepted=true;dialog.close();
    };
  });
}
async function shareChat(item){
  if(item.locked)return;
  const dialog=popup(t('Chia sẻ hội thoại','Share conversation'));
  dialog.append(make('p',t('Ai có liên kết đều có thể đọc bản sao tin nhắn.','Anyone with the link can read a copy of the messages.')));
  const history=await chatHistory(item.id);
  if(!dialog.open||item.locked)return;
  const snapshot={title:item.title||t('Cuộc hội thoại','Conversation'),turns:history.map(({question,reply})=>({question,reply}))};
  const link=new URL('study-share.html',location.href);
  try{link.hash=await frameElement.publishStudyChat(snapshot)}
  catch{
    if(dialog.open)dialog.append(make('p',t('Chưa tạo được liên kết. Kiểm tra cài đặt chia sẻ hoặc thử lại.','Unable to create the link. Check sharing setup or retry.')),btn(t('Đóng','Close'),()=>dialog.close()));
    return;
  }
  if(!dialog.open)return;
  const field=make('input');field.readOnly=true;field.value=link.href;field.setAttribute('aria-label',t('Liên kết chia sẻ','Share link'));
  dialog.append(field,btn(t('Sao chép','Copy'),async()=>{field.select();try{await navigator.clipboard.writeText(field.value)}catch{document.execCommand('copy')}}),btn(t('Đóng','Close'),()=>dialog.close()));
}
function chatTitle(question){
  const cleaned=question.replace(/^[\s#>*-]+/,'').replace(/^(?:bạn (?:ơi|hãy)|cho mình hỏi|giúp mình|xin hỏi)[,:!\s]+/iu,'');
  const topic=cleaned.split(/[?!\n]/,1)[0].trim();
  const words=topic.split(/\s+/);
  return words.slice(0,8).join(' ').slice(0,55).trim()||t('Cuộc hội thoại mới','New conversation');
}

async function selectChat(item){
  if(item.locked&&item.pinDigest&&!await askPin(item,false))return;
  current=item;tab=1;
  localStorage.setItem(prefix+'lastChat',item.id);
  open(item.fileIds.find(id=>id===item.source&&files.has(id))||item.fileIds.find(id=>files.has(id)));
  if(preview.open)preview.close();

  renderChats();
}
function newChat(){
  const item={id:crypto.randomUUID(),fileIds:[],updated:Date.now()};
  conversations.push(item);saveChats();selectChat(item);
}
$('#new-chat').innerHTML=parent.StudyTUI.icon('clipboard');
$('#new-chat').append(make('span',t('Trò chuyện mới','New chat')));
$('#new-chat').onclick=newChat;
const cursor=db.transaction('files').objectStore('files').openCursor();
cursor.onsuccess=()=>{
  const entry=cursor.result;
  if(entry){files.set(entry.key,entry.value);entry.continue();return}
  if(!localStorage.getItem(prefix+'chatsMigrated')){
    for(const [id,file] of files)conversations.push({id,fileIds:[id],title:file.name,updated:0});
    saveChats();localStorage.setItem(prefix+'chatsMigrated','1');
  }
  const last=localStorage.getItem(prefix+'lastChat')||localStorage.getItem(prefix+'last');
  renderChats();
  if(conversations.length)selectChat(conversations.find(item=>item.id===last)||conversations.at(-1));else newChat();
  cloud()?.watch(()=>pushSoon());pushSoon();
};
$('#upload').onchange=async e=>{
  const target=current,skipped=[];if(!target||target.locked){e.target.value='';return}
  const selected=Array.from(e.target.files);
  e.target.value='';
  for(const file of selected){
    if(file.size>maxFileBytes){skipped.push(file.name);continue}
    if(!file.type.startsWith('video/')&&file.type!=='application/pdf'&&!isImage(file))continue;
    const id=crypto.randomUUID(),tx=db.transaction('files','readwrite');
    tx.objectStore('files').put(file,id);
    await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});
    files.set(id,file);target.fileIds.push(id);
    if(isImage(file))pendingImages.set(target.id,[...(pendingImages.get(target.id)||[]),id]);target.source=id;target.updated=Date.now();saveChats();
  }
  if(current===target&&target.source)open(target.source);
  if(skipped.length)status(t('Tệp vượt giới hạn 500 MB','Files exceeding 500 MB')+' — '+skipped.join(', '));
};
function open(id){if(recording?.state==='recording')recording.stop();attachments=[];audioClip=null;const version=++openVersion;reader?.dispose();reader=null;active=id;const f=files.get(id);if(url)URL.revokeObjectURL(url);url=null;media=null;page=1;$('#viewer').replaceChildren();if(!f){panel();return}url=URL.createObjectURL(f);$('#title').textContent=f.name;$('#position').replaceChildren();media=null;
if(isImage(f)){
  const image=make('img');image.className='study-image-preview';image.src=url;image.alt=f.name;$('#viewer').append(image);
}
else if(f.type.startsWith('video')){const v=make('video');media=v;v.controls=true;v.playsInline=true;v.src=url;v.onloadedmetadata=()=>v.currentTime=state(id).at;v.ontimeupdate=()=>{const at=Math.floor(v.currentTime);if(active===id&&at!==state(id).at)patch(id,{at})};$('#viewer').replaceChildren(v)}
else{
  page=Math.max(1,state(id).at);$('#viewer').replaceChildren();
  import('./pdf-reader.js?v=48').then(({createReader})=>{
    if(version!==openVersion)return;
    reader=createReader($('#viewer'),url,page,t,n=>{if(page!==n){page=n;patch(id,{at:n})}},(i,sel)=>{
      if(i>1){const T=parent.StudyTTools,name=files.get(id)?.name||'PDF',src={label:name+' · '+t('Trang ','Page ')+sel.page,tag:name.replace(/\.pdf$/i,'')};if(T)(i===2?T.cardFrom:T.askHere)(sel.text,src);return}
      if(i===1&&reader.shot&&attachments.length<4)attachments.push({shot:reader.shot,region:reader.region});
      tab=i;if(preview.open)preview.close();panel();$('#panel textarea')?.focus();
    });
  });
}
panel()}
const at=()=>media?Math.floor(media.currentTime):page;
const mark=(n,video)=>video?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):t('Trang ','Page ')+n;
function showPreview(id,n,region){
  if(!files.has(id))return;
  if(active!==id)open(id);
  if(!preview.open)preview.showModal();
  if(n==null||isImage(files.get(id)))return;
  if(media){if(media.readyState)jump(n,region);else media.addEventListener('loadedmetadata',()=>jump(n,region),{once:true});}
  else {page=n;patch(id,{at:n});reader?.go(n,region);}
}
function jump(n,region){if(media)media.currentTime=n;else{reader?.go(n,region);$('#viewer').scrollIntoView({block:'start'})}}
function installVideoTools(menu,fileId,speaking,quiz){
  const video=media;
  const picker=make('input');picker.type='file';picker.accept='.vtt,.srt';picker.hidden=true;
  picker.onchange=async()=>{if(picker.files[0])patch(fileId,{subtitles:(await picker.files[0].text()).slice(0,400000)});};
  menu.append(picker,lineButton('sheet',t('Thêm phụ đề','Add subtitles'),()=>picker.click()));
  menu.append(lineButton('calendar',t('Đặt câu hỏi tại mốc này','Quiz at this timestamp'),()=>{
    const time=Math.floor(video.currentTime)+3;
    const check=()=>{if(video.currentTime<time)return;video.removeEventListener('timeupdate',check);if(fileId!==active)return;video.pause();quiz()};
    video.addEventListener('timeupdate',check);
    menu.open=false;
  }));
  menu.append(lineButton('clipboard',t('Nhận xét bản thu','Review recording'),speaking));
}

function nearbySubtitles(text,pos){
  const seconds=value=>value.replace(',','.').split(':').reduce((sum,x)=>sum*60+Number(x),0);
  return text.split(/\r?\n\s*\r?\n/).filter(block=>{
    const match=block.match(/([\d:.,]+)\s*-->/);
    return match&&Math.abs(seconds(match[1])-pos)<=35;
  }).join('\n').slice(0,900);
}
function panel(){const p=$('#panel');p.replaceChildren();if(!current){$('#uploaded-files').replaceChildren();return;}
if(!tab&&reader?.shot){const clear=btn(mark(reader.region.page,false)+' · '+t('Bỏ vùng chọn','Clear selection'),()=>{reader.clear();clear.remove()});p.append(clear)}
const input=make('textarea');if(!tab){p.append(btn(t('Về hội thoại','Back to conversation'),()=>{tab=1;panel()}));input.placeholder=t('Ghi chú tại vị trí đang học…','Note at this position…');p.append(input,btn(t('Lưu ghi chú','Save note'),()=>{if(!input.value.trim())return;patch(active,{notes:[...state(active).notes,{pos:reader?.region?.page||at(),region:reader?.region,text:input.value.trim()}]});panel()}));const fileId=active;
const notes=state(fileId).notes;
if(notes.some(note=>!note.id)){
  for(const note of notes)note.id ||= crypto.randomUUID();
  patch(fileId,{notes});
}
for(const note of notes){
  const row=make('article');
  row.className='note-row';
  const location=btn(mark(note.pos,!!media),()=>jump(note.pos,note.region));
  const remove=btn('',()=>{
    if(!confirm(t('Xóa ghi chú này?','Delete this note?')))return;
    patch(fileId,{notes:state(fileId).notes.filter(item=>item.id!==note.id)});
    row.remove();
  });
  iconLabel(remove,'trash',t('Xóa','Delete'));
  const tools=make('div');
  tools.append(location,remove);
  row.append(tools,make('p',note.text));
  p.append(row);
}return}
const chat=current,chatFile=chat.id;


const sourceMode=make('select');sourceMode.setAttribute('aria-label',t('Nguồn học','Study source'));
for(const [value,label] of [['auto',t('Nguồn tự động','Automatic source')],['page',t('Trang / vị trí hiện tại','Current page / position')],['file',t('Toàn bộ tệp','Whole file')]]){
  const option=make('option',label);option.value=value;sourceMode.append(option);
}
const sources=make('div');sources.className='chat-sources';
function showSources(){
  sources.replaceChildren();
  attachments.forEach(({shot,region},i)=>{
    const chip=btn(mark(region.page,false)+' ×',()=>{attachments.splice(i,1);showSources()});
    shot.then(blob=>{if(!blob)return;const image=make('img');const link=URL.createObjectURL(blob);image.onload=image.onerror=()=>URL.revokeObjectURL(link);image.src=link;chip.prepend(image)});
    sources.append(chip);
  });
}
showSources();
let branch=null;

input.placeholder=t('Nhắn cho FromtremAI…','Message FromtremAI…');
const thread=make('div'),answer=make('div');
thread.className='chat-thread';thread.setAttribute('role','log');
answer.setAttribute('role','status');
function imageStrip(ids,removable=false){
  const strip=make('div');strip.className='message-images';
  for(const id of ids){
    const file=files.get(id);if(!isImage(file))continue;
    const thumb=btn('',()=>showPreview(id));thumb.title=file.name;
    const image=make('img');image.alt=file.name;
    const link=URL.createObjectURL(file);image.onload=image.onerror=()=>URL.revokeObjectURL(link);image.src=link;
    thumb.append(image);strip.append(thumb);
    if(removable){
      const remove=btn('×',()=>{
        pendingImages.set(current.id,(pendingImages.get(current.id)||[]).filter(value=>value!==id));
        if(active===id){
          current.source=current.fileIds.find(value=>value!==id&&!isImage(files.get(value)))||null;
          saveChats();open(current.source);
        }else panel();
      });
      remove.setAttribute('aria-label',t('Bỏ ảnh khỏi tin nhắn','Remove image from message'));strip.append(remove);
    }
  }
  return strip;
}
function drawTurn(turn){
  const row=make('article');row.className='chat-turn';
  const q=make('div',turn.question);q.className='chat-question';
  const reply=make('div');reply.className='chat-reply';formatReply(reply,turn.reply,t);
  if(turn.webUnavailable)reply.append(make('small',t('Chưa xác minh câu trả lời bằng nguồn web.','This answer was not verified against web sources.')));
  const references=make('div');references.className='web-references';
  if(turn.webSources?.length){
    for(const item of turn.webSources){
      if(typeof item.url!=='string'||!item.url.startsWith('https://'))continue;
      const link=make('a',item.title||item.url);link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';references.append(link);
    }

  }
  const edit=btn(t('Sửa và gửi lại','Edit and resend'),()=>{input.value=turn.question;input.focus()});
  const fork=btn(t('Hỏi theo nhánh','Ask in branch'),()=>{branch=turn.id;input.focus();input.placeholder=t('Hỏi tiếp từ câu này…','Continue from this turn…')});
  const pin=btn(t('Chưa hiểu','Review later'),()=>{
    const items=state(chatFile).review||[];
    if(!items.some(item=>item.id===turn.id))patch(chatFile,{review:[...items,turn]});
    pin.textContent=t('Đã ghim','Pinned');
  });
  const card=btn(t('Tạo thẻ nhớ','Create flashcard'),()=>{
    const flash=make('details');flash.append(make('summary',turn.question),make('p',turn.reply));row.append(flash);
    const items=state(chatFile).cards||[];
    if(!items.some(item=>item.id===turn.id))patch(chatFile,{cards:[...items,turn]});
    try{frameElement.addStudyCard?.({q:turn.question,a:turn.reply,tags:t('Gia sư AI','AI tutor')})}catch{}
  });
  if(turn.mode==='exercise'){
    const work=make('textarea');work.placeholder=t('Bài làm của mình','My attempt');
    reply.append(work,btn(t('Nhận xét','Review attempt'),()=>{if(work.value.trim())ask('review',work.value,turn.id)}),btn(t('Đáp án mẫu','Model answer'),()=>ask('solution',turn.question,turn.id)));
  }
  const sourceId=turn.sourceId|| (files.has(chatFile)?chatFile:null);
  const source=btn(isImage(files.get(sourceId))?t('Xem ảnh','View image'):mark(turn.pos,turn.video),()=>showPreview(sourceId,turn.pos,turn.region));
  if(!sourceId)source.style.display='none';
  const save=btn(t('Lưu vào ghi chú','Save to notes'),()=>{
    patch(sourceId||chatFile,{notes:[...state(sourceId||chatFile).notes,{pos:turn.pos,region:turn.region,text:turn.question+'\n\n'+turn.reply}]});
    if(sourceId&&sourceId!==active)open(sourceId);tab=0;panel();
  });
  if(!sourceId)save.style.display='none';
  references.prepend(source);
  if(sourceId||references.querySelector('a'))reply.append(references);
  if(turn.files&&!(turn.imageIds||[]).some(id=>files.has(id)))q.append(make('small',t('Có ảnh kèm theo, nằm ở máy đã gửi.','Attached image is on the device that sent it.')));
  row.append(imageStrip(turn.imageIds||[]),q,reply,save,edit,fork,pin,card);
  thread.append(row);
}
async function refreshChat(){
  const history=(await chatHistory(chatFile)).sort((a,b)=>(a.sent||0)-(b.sent||0)||a.id-b.id);
  if(!thread.isConnected)return;
  thread.replaceChildren();
  history.forEach(drawTurn);
  const waiting=pendingChats.get(chatFile);
  if(waiting){const q=make('div',waiting.question);q.className='chat-question';thread.append(imageStrip(waiting.imageIds),q)}
  buttons.forEach(b=>b.disabled=chat.locked||Boolean(waiting));
  answer.replaceChildren();
  if(waiting){
    const spinner=make('span');spinner.className='study-spinner';spinner.setAttribute('aria-hidden','true');
    answer.append(spinner,make('span',t('Đang trả lời…','Answering…')));
  }

}
const modes={
  exercise:t('Ra một bài tương tự để tôi làm. Chưa đưa đáp án.','Create a similar exercise. Withhold the solution.'),
  hint:t('Chỉ cho tôi một gợi ý nhỏ tiếp theo.','Give one incremental hint only.'),
  solution:t('Trình bày lời giải mẫu từng bước.','Show the model solution step by step.'),
  review:t('Chỉ ra lỗi đầu tiên và đưa ví dụ để tôi tự sửa.','Identify the first error and give an example to help me fix it.'),
  rubric:t('Chấm theo rubric trong nguồn, trình bày bảng Yêu cầu | Bằng chứng | Điểm tham khảo. Thiếu rubric thì yêu cầu cung cấp và chưa cho điểm.','Grade against the attached rubric in a Requirement | Evidence | Provisional score table. Ask for a rubric before scoring if missing.'),
  explain:t('Giải thích từng dòng và cho một ví dụ nhỏ.','Explain line by line and give a small example.'),
  diagram:t('Vẽ sơ đồ bằng chữ và mũi tên.','Draw a diagram using text and arrows.'),
  quiz:t('Hỏi tôi một câu kiểm tra và chờ tôi trả lời.','Ask one quiz question and wait for my answer.'),
  voice:t('Trả lời câu hỏi trong bản thu.', 'Answer the spoken question in the recording.'),
  speaking:t('Nhận xét nội dung và cách diễn đạt của bản thu rồi hỏi thêm một câu.','Review the recording for content and expression, then ask a follow-up.')
};
async function ask(mode,work,from){
 const isBranch=from||branch;
 const picked=sourceMode.value==='auto'?attachments.slice():[];

 const sourceId=active,file=files.get(sourceId),region=picked.at(-1)?.region,selected=picked.length,pos=region?.page||at(),video=!!media;
 const queued=pendingImages.get(chatFile)||[];
 if(queued.length>4 && mode!=='voice' && mode!=='speaking'){answer.textContent=t('Chọn tối đa 4 ảnh cho mỗi tin nhắn.','Select up to 4 images per message.');return}
 const imageIds=mode==='voice'||mode==='speaking'?[]:queued.length?queued:isImage(file)?[sourceId]:[];
 const question=(modes[mode]?(modes[mode]+' '+(work??input.value)):input.value).trim().slice(0,6500);
 if(chat.locked||!question||pendingChats.has(chatFile))return;
 pendingChats.set(chatFile,{question,imageIds});
 buttons.forEach(b=>b.disabled=true);
 input.value='';fitComposer();
 let errorText='';
try{await refreshChat();
if(thread.isConnected)window.scrollTo(0,document.documentElement.scrollHeight);
const previewUrl=url,previewMedia=media,clip=audioClip;
const {sourceForQuestion}=await import('./study-source.js?v=55');
if(sourceMode.value==='file'&&file?.size>14*1024*1024)throw Error('FILE_LIMIT');
const voiceMode=mode==='speaking'||mode==='voice';
const source=voiceMode?clip:imageIds.length?await combineRegions(await Promise.all(imageIds.map(id=>sourceForQuestion(files.get(id),null,null,1,imageIds.length>1)))):selected?await combineRegions(await Promise.all(picked.map(item=>item.shot))):file?await sourceForQuestion(file,previewUrl,previewMedia,pos,sourceMode.value==='page'):null;
if(voiceMode&&!source)throw Error('NO_AUDIO');
const data=source?await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(reader.error);reader.readAsDataURL(source)}):undefined;
const instruction=(en?'Answer in English. ':'Trả lời bằng tiếng Việt. ')+(imageIds.length?'Inspect the attached image or montage in upload order. ':'')+(selected&&!imageIds.length?'Regions from pages '+picked.map(item=>item.region.page).join(', ')+'. ':'')+(voiceMode?'The attachment is the learner’s recording. ':'')+(source&&!voiceMode?'Use the attached source and cite the relevant location. Current position: '+(imageIds.length?'attached image(s)':mark(pos,video))+'. ':source?'Answer using the recording and the conversation when relevant. ':'Use web search when available. Cross-check factual claims against independent reliable sources where possible. Answer using the conversation when relevant. ');
const history=(await chatHistory(chatFile)).sort((a,b)=>(a.sent||0)-(b.sent||0)||a.id-b.id);
const recent=history.filter(turn=>isBranch?turn.id<=isBranch||turn.branch===isBranch:!turn.branch).slice(-8).map(turn=>'User: '+turn.question+'\nFromtremAI: '+turn.reply).join('\n');
const subtitles=video?nearbySubtitles(state(sourceId).subtitles||'',pos):'';
const suffix='\nSubtitles: '+subtitles+'\nCurrent question: '+question;
const budget=Math.max(0,7900-instruction.length-suffix.length-28);
const prompt=instruction+'\nRecent conversation:\n'+(budget?recent.slice(-budget):'')+suffix;
const result=await frameElement.askTutor(source?{data,mime:source.type,prompt}:{prompt});
const response=result?.answer;
if(typeof response!=='string'||!response.trim())throw Error('502');
await saveTurn({uid:crypto.randomUUID(),sent:Date.now(),file:chatFile,question,reply:response,imageIds,webSources:result.sources||[],webUnavailable:result.webUnavailable,pos,video,region,sourceId,mode,branch:isBranch});
if(imageIds.length){pendingImages.set(chatFile,(pendingImages.get(chatFile)||[]).filter(id=>!imageIds.includes(id)));if(current===chat)queuedPreview.replaceWith(queuedPreview= imageStrip(pendingImages.get(chatFile)||[],true));}
if(voiceMode&&current===chat&&audioClip===clip){audioClip=null;audioStatus.textContent=''}
if(!chat.named&&(!chat.title||!history.length)){chat.title=chatTitle(question);chat.named=true;touch(chat);}chat.updated=Date.now();saveChats();renderChats();
}catch(err){errorText=err.message==='FILE_LIMIT'?t('Tệp quá lớn để hỏi toàn bộ. Hãy chọn một trang hoặc vùng.','File too large. Choose a page or region.'):err.message==='NO_AUDIO'?t('Hãy thu âm trước.','Record an answer first.'):err.message==='VIDEO_NOT_READY'?t('Hãy phát video rồi dừng tại đoạn muốn hỏi.','Play the video and pause at the desired frame.'):err.message==='INVALID_PAGE'?t('Số trang vượt quá số trang của PDF.','Page number exceeds PDF length.'):err.message==='429'?t('AI đang bận. Vui lòng thử lại sau.','AI is busy. Please retry later.'):err.message==='401'?t('Vui lòng đăng nhập lại.','Please sign in again.'):t('FromtremAI hiện chưa sẵn sàng. Vui lòng thử lại hoặc liên hệ quản trị viên.','FromtremAI is unavailable. Please retry or contact the administrator.')}finally{
 pendingChats.delete(chatFile);
 if(current===chat&&tab===1){
   if(!thread.isConnected)panel();
   else await refreshChat();
   if($('.tutor-composer'))window.scrollTo(0,document.documentElement.scrollHeight);
   if(errorText){const current=$('#panel [role="status"]');if(current)current.textContent=errorText;const field=$('#panel textarea');if(field&&!field.value)field.value=question}
 }
}}
const composer=make('div'), actions=make('div'), menu=make('details'), plus=make('summary','+');
composer.className='tutor-composer';
actions.className='tutor-actions';
plus.setAttribute('aria-label',t('Thêm tùy chọn','More options'));
const practice=btn('',()=>{menu.open=false;ask('exercise')});
practice.innerHTML=parent.StudyTUI.icon('book');practice.append(make('span',t('Bài tương tự','Similar exercise')));
const send=btn('↑',()=>{if(recording?.state==='recording')return;ask(audioClip?'voice':undefined)});
send.className='tutor-send';
send.setAttribute('aria-label',t('Gửi câu hỏi','Send question'));
send.title=send.getAttribute('aria-label');
const buttons=[send,practice];
input.maxLength=7000;
input.setAttribute('aria-label',t('Câu hỏi','Question'));
input.onkeydown=event=>{
  if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
    event.preventDefault();
    if(!send.disabled)send.click();
  }
};
const menuPopup=make('div');menuPopup.className='composer-popup';
menu.append(plus,menuPopup);
const closePopup=event=>{if(!menu.contains(event.target))menu.open=false;else if(menu.isConnected&&menu.open)document.addEventListener('pointerdown',closePopup,{once:true})};
menu.ontoggle=()=>{
  if(menu.open)document.addEventListener('pointerdown',closePopup,{once:true});
  else document.removeEventListener('pointerdown',closePopup);
};
menu.onkeydown=event=>{if(event.key==='Escape'&&menu.open){event.stopPropagation();menu.open=false;plus.focus()}};

const uploadButton=lineButton('upload',t('Thêm ảnh và tệp','Add images and files'),()=>{menu.open=false;$('#upload').click()});uploadButton.disabled=Boolean(chat.locked);
menuPopup.append(uploadButton,practice);

for(const [mode,vi,en] of [['hint','Gợi ý','Hint'],['exercise','Luyện tập','Practice'],['rubric','Chấm bài','Grade'],['review','Tìm lỗi','Find error'],['explain','Từng dòng','Line by line'],['diagram','Sơ đồ','Diagram'],['quiz','Kiểm tra','Quiz']]){
  const icons={hint:'idea',exercise:'book',rubric:'clipboard',review:'bug',explain:'sheet',diagram:'layers',quiz:'checked'};
  const control=lineButton(icons[mode],t(vi,en),()=>{menu.open=false;ask(mode)});
  menuPopup.append(control);
}
for(const [key,vi,en] of [['review','Chưa hiểu','Review later'],['cards','Thẻ nhớ','Flashcards']]){
  menuPopup.append(lineButton(key==='cards'?'layers':'pin',t(vi,en),()=>{menu.open=false;thread.replaceChildren();for(const turn of state(chatFile)[key]||[]){const entry=make('details');entry.append(make('summary',turn.question),make('p',turn.reply),btn(mark(turn.pos,turn.video),()=>jump(turn.pos,turn.region)));thread.append(entry)}if(!thread.childNodes.length)thread.append(t('Chưa có mục đã lưu.','No saved items.'))}));
}
if(media){
  installVideoTools(menuPopup,active,()=>ask('speaking'),()=>ask('quiz'));
  menuPopup.append(lineButton('sheet',t('Đoạn phụ đề gần đây','Nearby subtitles'),()=>{
    const cues=nearbySubtitles(state(active).subtitles||'',at());
    thread.replaceChildren();
    for(const cue of cues.split(/(?=\d{2}:\d{2}:\d{2}[.,]\d+\s*-->)/)){
      const time=cue.match(/(\d{2}:\d{2}:\d{2})[.,]/)?.[1];
      if(time)thread.append(btn(time,()=>jump(time.split(':').reduce((sum,x)=>sum*60+Number(x),0))),make('p',cue));
    }
    if(!thread.childNodes.length)thread.append(t('Chưa có phụ đề ở mốc này.','No subtitles near this timestamp.'));
    menu.open=false;
  }));
}

const mic=btn('',async()=>{
  if(recording?.state==='recording'){recording.stop();return}
  if(chat.locked||current!==chat)return;
  mic.disabled=true;
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(current!==chat||chat.locked){stream.getTracks().forEach(track=>track.stop());return}
    const capture=new MediaRecorder(stream);
    const chunks=[];
    capture.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)};
    capture.onstop=()=>{
      stream.getTracks().forEach(track=>track.stop());
      recording=null;
      mic.setAttribute('aria-pressed','false');
      if(current!==chat||!mic.isConnected||!chunks.length)return;
      audioClip=new Blob(chunks,{type:capture.mimeType.split(';')[0]});
      audioStatus.textContent=t('Đã thu âm. Bấm gửi để hỏi bằng giọng nói.','Recording ready. Press send to ask.');
    };
    capture.start();recording=capture;
    mic.setAttribute('aria-pressed','true');
    audioStatus.textContent=t('Đang thu âm… Bấm mic để dừng.','Recording… Press mic to stop.');
    setTimeout(()=>{if(capture.state==='recording')capture.stop()},60000);
  }catch{stream?.getTracks().forEach(track=>track.stop());audioStatus.textContent=t('Không mở được micrô.','Unable to open microphone.')}
  finally{mic.disabled=Boolean(chat.locked)}
});
mic.className='tutor-mic';
mic.innerHTML='<svg class="study-line-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6"/></svg>';
mic.setAttribute('aria-label',t('Bắt đầu hoặc dừng thu âm','Start or stop recording'));
mic.setAttribute('aria-pressed','false');
mic.disabled=Boolean(chat.locked);
const audioStatus=make('small');audioStatus.setAttribute('role','status');
const sendControls=make('div');sendControls.className='send-controls';sendControls.append(mic,send);
actions.append(menu,input,sendControls);
composer.append(audioStatus);
composer.append(actions);
const fileChips=$('#uploaded-files');fileChips.replaceChildren();
for(const id of chat.fileIds){
  const file=files.get(id);if(!file)continue;
  const chip=btn('',()=>{chat.source=id;saveChats();fileMenu.open=false;showPreview(id)});
  chip.innerHTML=parent.StudyTUI.icon('sheet');chip.append(make('span',file.name));chip.setAttribute('aria-pressed',id===active);
  fileChips.append(chip);
}
if(!fileChips.childNodes.length)fileChips.append(make('p',t('Chưa có tệp tải lên.','No uploaded files.')));
let queuedPreview=imageStrip(pendingImages.get(chatFile)||[],true);
composer.prepend(sources,queuedPreview);
function fitComposer(){
  input.style.height='auto';input.style.height=Math.min(160,input.scrollHeight)+'px';
}
input.addEventListener('input',fitComposer);
requestAnimationFrame(fitComposer);
input.readOnly=Boolean(chat.locked);
if(chat.locked)input.placeholder=t('Hội thoại đã khóa','Conversation locked');
if(!chat.locked&&!thread.childNodes.length && !chat.title)input.placeholder=t('Hỏi FromtremAI hoặc đính kèm tài liệu…','Ask FromtremAI or attach a file…');
p.append(thread,answer,composer);refreshChat()}
})();

});