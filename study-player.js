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
iconLabel($('h1'),'start',t('Không gian tự học','Study space'));
iconLabel($('#back'),'back');
$('#back').setAttribute('aria-label',t('Quay lại','Back'));
const toggle=$('#menu-toggle'),drawer=$('#drawer');
toggle.innerHTML=parent.StudyTUI.icon('menu');
toggle.setAttribute('aria-label',t('Mở thanh bên','Open sidebar'));
$('#drawer-title').textContent=t('Không gian tự học','Study space');
$('#dismiss').setAttribute('aria-label',t('Đóng thanh bên','Close sidebar'));
iconLabel($('#folder-label'),'book',t('Thư mục','Folder'));
iconLabel($('#add-file'),'note',t('Thêm tài liệu','Add files'));
$('#add-file').onclick=()=>$('#upload').click();
toggle.onclick=()=>{
  drawer.showModal();
  toggle.setAttribute('aria-expanded','true');
};
drawer.onclose=()=>{
  toggle.setAttribute('aria-expanded','false');
  toggle.focus();
};
$('#dismiss').onclick=()=>drawer.close();
drawer.onclick=event=>{
  if(event.target===drawer && event.clientX>=drawer.getBoundingClientRect().right)drawer.close();
};
$('#title').textContent=t('Mở Thư mục để chọn video hoặc PDF','Open Folder to choose a video or PDF');
const request=indexedDB.open(prefix+'files',1);
request.onupgradeneeded=()=>request.result.createObjectStore('files');
const db=await new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});
const files=new Map();
let reader=null,openVersion=0;
let active,url,media,tab=0,page=1;
const state=id=>JSON.parse(localStorage.getItem(prefix+id)||'{"at":0,"notes":[]}');
function patch(id,fields){localStorage.setItem(prefix+id,JSON.stringify({...state(id),...fields}))}
function library(){const list=$('.items');list.replaceChildren();if(!files.size)list.append(make('small',t('Chưa có tài liệu.','No files yet.')));for(const [id,file] of files){const b=btn('',()=>{open(id);drawer.close()});iconLabel(b,file.type.startsWith('video')?'desktop':'file',file.name);b.setAttribute('aria-pressed',active===id);list.append(b)}}
const cursor=db.transaction('files').objectStore('files').openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c){files.set(c.key,c.value);c.continue()}else{library();const last=localStorage.getItem(prefix+'last');if(files.has(last))open(last)}};
$('#upload').onchange=async e=>{const skipped=[];status('');for(const f of Array.from(e.target.files)){if(f.size>maxFileBytes){skipped.push(f.name);continue}if(!f.type.startsWith('video/')&&f.type!=='application/pdf')continue;
const id=crypto.randomUUID(),tx=db.transaction('files','readwrite');tx.objectStore('files').put(f,id);await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});files.set(id,f);open(id);if(drawer.open)drawer.close()}e.target.value='';if(skipped.length){const message=t('Tệp vượt giới hạn 500 MB','Files exceeding 500 MB')+' — '+skipped.join(', ');status(message);alert(message)}};
function open(id){const version=++openVersion;reader?.dispose();reader=null;active=id;const f=files.get(id);localStorage.setItem(prefix+'last',id);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);$('#title').textContent=f.name;$('#position').replaceChildren();media=null;
if(f.type.startsWith('video')){const v=make('video');media=v;v.controls=true;v.playsInline=true;v.src=url;v.onloadedmetadata=()=>v.currentTime=state(id).at;v.ontimeupdate=()=>{const at=Math.floor(v.currentTime);if(active===id&&at!==state(id).at)patch(id,{at})};$('#viewer').replaceChildren(v)}
else{
  page=Math.max(1,state(id).at);$('#viewer').replaceChildren();
  import('./pdf-reader.js?v=47').then(({createReader})=>{
    if(version!==openVersion)return;
    reader=createReader($('#viewer'),url,page,t,n=>{if(page!==n){page=n;patch(id,{at:n})}},i=>{
      tab=i;panel();$('#panel textarea')?.focus();
    });
  });
}
library();panel()}
const at=()=>media?Math.floor(media.currentTime):page;
const mark=(n,video)=>video?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):t('Trang ','Page ')+n;
function jump(n,region){if(media)media.currentTime=n;else{reader?.go(n,region);$('#viewer').scrollIntoView({block:'start'})}}
function panel(){const p=$('#panel');p.replaceChildren();$('nav').replaceChildren();if(!active)return;
[t('Ghi chú','Notes'),'FromtremAI'].forEach((name,i)=>{const b=btn('',()=>{tab=i;panel()});iconLabel(b,i?'start':'note',name);b.setAttribute('aria-pressed',tab===i);$('nav').append(b)});
if(reader?.shot){const clear=btn(mark(reader.region.page,false)+' · '+t('Bỏ vùng chọn','Clear selection'),()=>{reader.clear();clear.remove()});p.append(clear)}
const input=make('textarea');if(!tab){input.placeholder=t('Ghi chú tại vị trí đang học…','Note at this position…');p.append(input,btn(t('Lưu ghi chú','Save note'),()=>{if(!input.value.trim())return;patch(active,{notes:[...state(active).notes,{pos:reader?.region?.page||at(),region:reader?.region,text:input.value.trim()}]});panel()}));const fileId=active;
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
input.placeholder=t('Bạn muốn hỏi gì về bài này?','What would you like to ask?');
const answer=make('div');answer.className='tutor-answer';answer.setAttribute('role','status');
async function ask(practice){const file=files.get(active),region=reader?.region,selected=reader?.shot,pos=region?.page||at(),video=!!media;
if(!practice&&!input.value.trim()){answer.textContent=t('Nhập câu hỏi của bạn.','Enter your question.');return}
buttons.forEach(b=>b.disabled=true);answer.textContent=t('Đang đọc nguồn…','Reading source…');
try{const previewUrl=url,previewMedia=media;
const {sourceForQuestion}=await import('./study-source.js?v=47');
const source=selected?await selected:await sourceForQuestion(file,previewUrl,previewMedia,pos);
const data=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(reader.error);reader.readAsDataURL(source)});
const prompt=(en?'Answer in English. ':'Trả lời bằng tiếng Việt. ')+(selected?'This image is the selected region of the indicated page. ':'')+'Use only the attached source. Cite the relevant page or timestamp, and say when evidence is missing. Current position: '+mark(pos,video)+'. '+(practice?'Create a similar practice question at this position, with a hint.':input.value);
const response=await frameElement.askTutor({data,mime:source.type,prompt});if(typeof response!=='string'||!response.trim())throw Error('502');answer.textContent=response;answer.append(make('br'),btn(mark(pos,video),()=>jump(pos,region)),btn(t('Lưu vào ghi chú','Save to notes'),()=>{patch(active,{notes:[...state(active).notes,{pos,region,text:response}]});tab=0;panel()}))
}catch(err){answer.textContent=err.message==='VIDEO_NOT_READY'?t('Hãy phát video rồi dừng tại đoạn muốn hỏi.','Play the video and pause at the desired frame.'):err.message==='INVALID_PAGE'?t('Số trang vượt quá số trang của PDF.','Page number exceeds PDF length.'):err.message==='429'?t('AI đang bận. Vui lòng thử lại sau.','AI is busy. Please retry later.'):err.message==='401'?t('Vui lòng đăng nhập lại.','Please sign in again.'):t('FromtremAI hiện chưa sẵn sàng. Vui lòng thử lại hoặc liên hệ quản trị viên.','FromtremAI is unavailable. Please retry or contact the administrator.')}finally{buttons.forEach(b=>b.disabled=false)}}
const composer=make('div'), actions=make('div'), menu=make('details'), plus=make('summary','+');
composer.className='tutor-composer';
actions.className='tutor-actions';
plus.setAttribute('aria-label',t('Thêm tùy chọn','More options'));
const practice=btn('',()=>{menu.open=false;ask(true)});
iconLabel(practice,'book',t('Bài tương tự','Similar exercise'));
const send=btn('↑',()=>ask(false));
send.className='tutor-send';
send.setAttribute('aria-label',t('Gửi câu hỏi','Send question'));
send.title=send.getAttribute('aria-label');
const buttons=[send,practice];
input.maxLength=7000;
input.setAttribute('aria-label',t('Câu hỏi','Question'));
input.onkeydown=event=>{
  if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
    event.preventDefault();
    if(!send.disabled)ask(false);
  }
};
menu.append(plus,practice);
actions.append(menu,send);
composer.append(input,actions);
if(files.get(active).size>14*1024*1024)p.append(make('small',media?t('FromtremAI xem khung hình tại thời điểm gửi.','FromtremAI sees the video frame at send time.'):t('FromtremAI đọc trang đang xem.','FromtremAI reads the current page.')));
p.append(composer,answer)}
})();
