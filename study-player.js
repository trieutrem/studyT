(async()=>{
const $=s=>document.querySelector(s), en=parent.document.documentElement.lang==='en', t=(vi,english)=>en?english:vi;
document.documentElement.lang=en?'en':'vi';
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
iconLabel($('#lib'),'book',t('Tài liệu trên thiết bị','On this device'));
$('#title').textContent=t('Chọn video hoặc PDF để bắt đầu','Choose a video or PDF to begin');
const request=indexedDB.open(prefix+'files',1);
request.onupgradeneeded=()=>request.result.createObjectStore('files');
const db=await new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});
const files=new Map();
let active,url,media,tab=0,page=1;
const state=id=>JSON.parse(localStorage.getItem(prefix+id)||'{"at":0,"notes":[]}');
function patch(id,fields){localStorage.setItem(prefix+id,JSON.stringify({...state(id),...fields}))}
function library(){const list=$('.items');list.replaceChildren();for(const [id,file] of files){const b=btn('',()=>open(id));iconLabel(b,file.type.startsWith('video')?'desktop':'file',file.name);b.setAttribute('aria-pressed',active===id);list.append(b)}}
const cursor=db.transaction('files').objectStore('files').openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c){files.set(c.key,c.value);c.continue()}else{library();const last=localStorage.getItem(prefix+'last');if(files.has(last))open(last)}};
$('#upload').onchange=async e=>{for(const f of Array.from(e.target.files)){if(!f.type.startsWith('video/')&&f.type!=='application/pdf')continue;
const id=crypto.randomUUID(),tx=db.transaction('files','readwrite');tx.objectStore('files').put(f,id);await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});files.set(id,f);open(id)}e.target.value=''};
function open(id){active=id;const f=files.get(id);localStorage.setItem(prefix+'last',id);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);$('#title').textContent=f.name;$('#position').replaceChildren();media=null;
if(f.type.startsWith('video')){const v=make('video');media=v;v.controls=true;v.playsInline=true;v.src=url;v.onloadedmetadata=()=>v.currentTime=state(id).at;v.ontimeupdate=()=>{const at=Math.floor(v.currentTime);if(active===id&&at!==state(id).at)patch(id,{at})};$('#viewer').replaceChildren(v)}
else{page=Math.max(1,state(id).at);const frame=make('iframe');frame.title=f.name;frame.src=url+'#page='+page;$('#viewer').replaceChildren(frame);const label=make('label',t('Trang để ghi chú hoặc hỏi AI','Page to annotate or discuss')),n=make('input');n.type='number';n.min=1;n.value=page;n.onchange=()=>{page=Math.max(1,Math.floor(Number(n.value)||1));n.value=page;frame.src=url+'#page='+page;patch(id,{at:page})};label.append(n);$('#position').append(label)}
library();panel()}
const at=()=>media?Math.floor(media.currentTime):page;
const mark=(n,video)=>video?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):t('Trang ','Page ')+n;
function jump(n){if(media)media.currentTime=n;else{const input=$('#position input');input.value=n;input.onchange()}}
function panel(){const p=$('#panel');p.replaceChildren();$('nav').replaceChildren();if(!active)return;
[t('Ghi chú','Notes'),'FromtremAI'].forEach((name,i)=>{const b=btn('',()=>{tab=i;panel()});iconLabel(b,i?'start':'note',name);b.setAttribute('aria-pressed',tab===i);$('nav').append(b)});
const input=make('textarea');if(!tab){input.placeholder=t('Ghi chú tại vị trí đang học…','Note at this position…');p.append(input,btn(t('Lưu ghi chú','Save note'),()=>{if(!input.value.trim())return;patch(active,{notes:[...state(active).notes,{pos:at(),text:input.value.trim()}]});panel()}));const fileId=active;
const notes=state(fileId).notes;
if(notes.some(note=>!note.id)){
  for(const note of notes)note.id ||= crypto.randomUUID();
  patch(fileId,{notes});
}
for(const note of notes){
  const row=make('article');
  row.className='note-row';
  const location=btn(mark(note.pos,!!media),()=>jump(note.pos));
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
async function ask(practice){const file=files.get(active),pos=at(),video=!!media;
if(!practice&&!input.value.trim()){answer.textContent=t('Nhập câu hỏi của bạn.','Enter your question.');return}
if(file.size>14*1024*1024){answer.textContent=t('Hãy dùng một đoạn video hoặc PDF nhỏ hơn 14 MB.','Use a clip or PDF under 14 MB.');return}
buttons.forEach(b=>b.disabled=true);answer.textContent=t('Đang đọc nguồn…','Reading source…');
try{const data=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(reader.error);reader.readAsDataURL(file)});
const prompt=(en?'Answer in English. ':'Trả lời bằng tiếng Việt. ')+'Use only the attached source. Cite the relevant page or timestamp, and say when evidence is missing. Current position: '+mark(pos,video)+'. '+(practice?'Create a similar practice question at this position, with a hint.':input.value);
const response=await frameElement.askTutor({data,mime:file.type,prompt});if(typeof response!=='string'||!response.trim())throw Error('502');answer.textContent=response;answer.append(make('br'),btn(mark(pos,video),()=>jump(pos)),btn(t('Lưu vào ghi chú','Save to notes'),()=>{patch(active,{notes:[...state(active).notes,{pos,text:response}]});tab=0;panel()}))
}catch(err){answer.textContent=err.message==='429'?t('AI đang bận. Vui lòng thử lại sau.','AI is busy. Please retry later.'):err.message==='401'?t('Vui lòng đăng nhập lại.','Please sign in again.'):t('FromtremAI hiện chưa sẵn sàng. Vui lòng thử lại hoặc liên hệ quản trị viên.','FromtremAI is unavailable. Please retry or contact the administrator.')}finally{buttons.forEach(b=>b.disabled=false)}}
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
p.append(composer,answer)}
})();
