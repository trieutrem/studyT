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
const side=$('#study-links');
side.append(btn(t('Tài liệu','Documents'),()=>toggle.click()),btn(t('Ghi chú','Notes'),()=>{tab=0;panel()}),btn(t('Lịch sử chat','Chat history'),()=>{tab=1;panel();$('#chat-search')?.focus()}));
$('#chat-handle').textContent=t('Thu gọn / mở rộng','Collapse / expand');
$('#chat-handle').onclick=()=>$('#study-chat').classList.toggle('chat-collapsed');
$('#title').textContent=t('Mở Thư mục để chọn video hoặc PDF','Open Folder to choose a video or PDF');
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
let attachments=[],audioClip=null,recording=null;
let reader=null,openVersion=0;
let active,url,media,tab=1,page=1;
const state=id=>JSON.parse(localStorage.getItem(prefix+id)||'{"at":0,"notes":[]}');
function patch(id,fields){localStorage.setItem(prefix+id,JSON.stringify({...state(id),...fields}))}
function library(){const list=$('.items');list.replaceChildren();if(!files.size)list.append(make('small',t('Chưa có tài liệu.','No files yet.')));for(const [id,file] of files){const b=btn('',()=>{open(id);drawer.close()});iconLabel(b,file.type.startsWith('video')?'desktop':'file',file.name);b.setAttribute('aria-pressed',active===id);list.append(b)}}
const cursor=db.transaction('files').objectStore('files').openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c){files.set(c.key,c.value);c.continue()}else{library();const last=localStorage.getItem(prefix+'last');if(files.has(last))open(last)}};
$('#upload').onchange=async e=>{const skipped=[];status('');for(const f of Array.from(e.target.files)){if(f.size>maxFileBytes){skipped.push(f.name);continue}if(!f.type.startsWith('video/')&&f.type!=='application/pdf')continue;
const id=crypto.randomUUID(),tx=db.transaction('files','readwrite');tx.objectStore('files').put(f,id);await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});files.set(id,f);open(id);if(drawer.open)drawer.close()}e.target.value='';if(skipped.length){const message=t('Tệp vượt giới hạn 500 MB','Files exceeding 500 MB')+' — '+skipped.join(', ');status(message);alert(message)}};
function open(id){attachments=[];audioClip=null;const version=++openVersion;reader?.dispose();reader=null;active=id;const f=files.get(id);localStorage.setItem(prefix+'last',id);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);$('#title').textContent=f.name;$('#position').replaceChildren();media=null;
if(f.type.startsWith('video')){const v=make('video');media=v;v.controls=true;v.playsInline=true;v.src=url;v.onloadedmetadata=()=>v.currentTime=state(id).at;v.ontimeupdate=()=>{const at=Math.floor(v.currentTime);if(active===id&&at!==state(id).at)patch(id,{at})};$('#viewer').replaceChildren(v)}
else{
  page=Math.max(1,state(id).at);$('#viewer').replaceChildren();
  import('./pdf-reader.js?v=47').then(({createReader})=>{
    if(version!==openVersion)return;
    reader=createReader($('#viewer'),url,page,t,n=>{if(page!==n){page=n;patch(id,{at:n})}},i=>{
      if(i===1&&reader.shot&&attachments.length<4)attachments.push({shot:reader.shot,region:reader.region});
      tab=i;panel();$('#panel textarea')?.focus();
    });
  });
}
library();panel()}
const at=()=>media?Math.floor(media.currentTime):page;
const mark=(n,video)=>video?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):t('Trang ','Page ')+n;
function jump(n,region){if(media)media.currentTime=n;else{reader?.go(n,region);$('#viewer').scrollIntoView({block:'start'})}}
function installVideoTools(menu,fileId,speaking,quiz){
  const video=media;
  const picker=make('input');picker.type='file';picker.accept='.vtt,.srt';picker.hidden=true;
  picker.onchange=async()=>{if(picker.files[0])patch(fileId,{subtitles:(await picker.files[0].text()).slice(0,400000)});};
  menu.append(picker,btn(t('Thêm phụ đề','Add subtitles'),()=>picker.click()));
  menu.append(btn(t('Đặt câu hỏi tại mốc này','Quiz at this timestamp'),()=>{
    const time=Math.floor(video.currentTime)+3;
    const check=()=>{if(video.currentTime<time)return;video.removeEventListener('timeupdate',check);if(fileId!==active)return;video.pause();quiz()};
    video.addEventListener('timeupdate',check);
    menu.open=false;
  }));
  const record=btn(t('Thu âm luyện nói','Record speaking'),async()=>{
    if(recording){if(recording.state==='recording')recording.stop();return}
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      let capture;
      try{capture=new MediaRecorder(stream)}catch(error){stream.getTracks().forEach(track=>track.stop());throw error}
      recording=capture;
      const chunks=[];
      capture.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      capture.onstop=()=>{
        stream.getTracks().forEach(track=>track.stop());recording=null;
        if(active===fileId)audioClip=new Blob(chunks,{type:capture.mimeType.split(';')[0]});
        record.textContent=t('Thu âm luyện nói','Record speaking');
      };
      capture.start();
      setTimeout(()=>{if(capture.state==='recording')capture.stop()},60000);
      record.textContent=t('Dừng thu âm','Stop recording');
    }catch{status(t('Không mở được micrô.','Unable to open microphone.'))}
  });
  menu.append(record,btn(t('Nhận xét bản thu','Review recording'),speaking));
}
function nearbySubtitles(text,pos){
  const seconds=value=>value.replace(',','.').split(':').reduce((sum,x)=>sum*60+Number(x),0);
  return text.split(/\r?\n\s*\r?\n/).filter(block=>{
    const match=block.match(/([\d:.,]+)\s*-->/);
    return match&&Math.abs(seconds(match[1])-pos)<=35;
  }).join('\n').slice(0,900);
}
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
const chatFile=active;
$('#study-chat').classList.remove('chat-collapsed');
const search=make('input');search.id='chat-search';search.type='search';search.placeholder=t('Tìm trong hội thoại','Search conversation');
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
function drawTurn(turn){
  const row=make('article');row.className='chat-turn';
  const q=make('div',turn.question);q.className='chat-question';
  const reply=make('div');reply.className='chat-reply';formatReply(reply,turn.reply,t);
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
  });
  if(turn.mode==='exercise'){
    const work=make('textarea');work.placeholder=t('Bài làm của mình','My attempt');
    reply.append(work,btn(t('Nhận xét','Review attempt'),()=>{if(work.value.trim())ask('review',work.value,turn.id)}),btn(t('Đáp án mẫu','Model answer'),()=>ask('solution',turn.question,turn.id)));
  }
  const source=btn(mark(turn.pos,turn.video),()=>jump(turn.pos,turn.region));
  const save=btn(t('Lưu vào ghi chú','Save to notes'),()=>{
    patch(chatFile,{notes:[...state(chatFile).notes,{pos:turn.pos,region:turn.region,text:turn.question+'\n\n'+turn.reply}]});
    tab=0;panel();
  });
  row.append(q,make('strong','FromtremAI'),reply,source,save,edit,fork,pin,card);
  thread.append(row);
}
async function refreshChat(){
  const history=await chatHistory(chatFile);
  if(!thread.isConnected)return;
  thread.replaceChildren();
  const query=search.value.trim().toLocaleLowerCase();
  history.filter(turn=>!query||(turn.question+' '+turn.reply).toLocaleLowerCase().includes(query)).forEach(drawTurn);
  const waiting=pendingChats.get(chatFile);
  if(waiting){const q=make('div',waiting);q.className='chat-question';thread.append(q)}
  buttons.forEach(b=>b.disabled=Boolean(waiting));
  answer.textContent=waiting?t('Đang trả lời…','Answering…'):'';
  thread.scrollTop=thread.scrollHeight;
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
  speaking:t('Nhận xét nội dung và cách diễn đạt của bản thu rồi hỏi thêm một câu.','Review the recording for content and expression, then ask a follow-up.')
};
async function ask(mode,work,from){
 const isBranch=from||branch;
 const picked=sourceMode.value==='auto'?attachments.slice():[];

 const file=files.get(chatFile),region=picked.at(-1)?.region,selected=picked.length,pos=region?.page||at(),video=!!media;
 const question=(modes[mode]?(modes[mode]+' '+(work??input.value)):input.value).trim().slice(0,6500);
 if(!question||pendingChats.has(chatFile))return;
 pendingChats.set(chatFile,question);
 buttons.forEach(b=>b.disabled=true);
 input.value='';
 refreshChat();
 let errorText='';
try{const previewUrl=url,previewMedia=media;
const {sourceForQuestion}=await import('./study-source.js?v=47');
if(sourceMode.value==='file'&&file.size>14*1024*1024)throw Error('FILE_LIMIT');
const source=mode==='speaking'?audioClip:selected?await combineRegions(await Promise.all(picked.map(item=>item.shot))):await sourceForQuestion(file,previewUrl,previewMedia,pos,sourceMode.value==='page');
if(!source)throw Error('NO_AUDIO');
const data=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(reader.error);reader.readAsDataURL(source)});
const instruction=(en?'Answer in English. ':'Trả lời bằng tiếng Việt. ')+(selected?'Regions from pages '+picked.map(item=>item.region.page).join(', ')+'. ':'')+(mode==='speaking'?'The attachment is the learner’s spoken answer. ':'')+'Use only the attached source. Cite the relevant page or timestamp, and say when evidence is missing. Current position: '+mark(pos,video)+'. ';
const history=await chatHistory(chatFile);
const recent=history.filter(turn=>isBranch?turn.id<=isBranch||turn.branch===isBranch:!turn.branch).slice(-8).map(turn=>'User: '+turn.question+'\nFromtremAI: '+turn.reply).join('\n');
const subtitles=video?nearbySubtitles(state(chatFile).subtitles||'',pos):'';
const suffix='\nSubtitles: '+subtitles+'\nCurrent question: '+question;
const budget=Math.max(0,7900-instruction.length-suffix.length-28);
const prompt=instruction+'\nRecent conversation:\n'+(budget?recent.slice(-budget):'')+suffix;
const response=await frameElement.askTutor({data,mime:source.type,prompt});
if(typeof response!=='string'||!response.trim())throw Error('502');
await saveTurn({file:chatFile,question,reply:response,pos,video,region,mode,branch:isBranch});
}catch(err){errorText=err.message==='FILE_LIMIT'?t('Tệp quá lớn để hỏi toàn bộ. Hãy chọn một trang hoặc vùng.','File too large. Choose a page or region.'):err.message==='NO_AUDIO'?t('Hãy thu âm trước.','Record an answer first.'):err.message==='VIDEO_NOT_READY'?t('Hãy phát video rồi dừng tại đoạn muốn hỏi.','Play the video and pause at the desired frame.'):err.message==='INVALID_PAGE'?t('Số trang vượt quá số trang của PDF.','Page number exceeds PDF length.'):err.message==='429'?t('AI đang bận. Vui lòng thử lại sau.','AI is busy. Please retry later.'):err.message==='401'?t('Vui lòng đăng nhập lại.','Please sign in again.'):t('FromtremAI hiện chưa sẵn sàng. Vui lòng thử lại hoặc liên hệ quản trị viên.','FromtremAI is unavailable. Please retry or contact the administrator.')}finally{
 pendingChats.delete(chatFile);
 if(active===chatFile&&tab===1){
   if(!thread.isConnected)panel();
   else await refreshChat();
   if(errorText){const current=$('#panel [role="status"]');if(current)current.textContent=errorText;const field=$('#panel textarea');if(field&&!field.value)field.value=question}
 }
}}
const composer=make('div'), actions=make('div'), menu=make('details'), plus=make('summary','+');
composer.className='tutor-composer';
actions.className='tutor-actions';
plus.setAttribute('aria-label',t('Thêm tùy chọn','More options'));
const practice=btn('',()=>{menu.open=false;ask('exercise')});
iconLabel(practice,'book',t('Bài tương tự','Similar exercise'));
const send=btn('↑',()=>ask());
send.className='tutor-send';
send.setAttribute('aria-label',t('Gửi câu hỏi','Send question'));
send.title=send.getAttribute('aria-label');
const buttons=[send,practice];
input.maxLength=7000;
input.setAttribute('aria-label',t('Câu hỏi','Question'));
input.onkeydown=event=>{
  if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
    event.preventDefault();
    if(!send.disabled)ask();
  }
};
menu.append(plus,practice);
const quick=make('div');quick.className='chat-quick';
for(const [mode,vi,en] of [['hint','Gợi ý','Hint'],['exercise','Luyện tập','Practice'],['rubric','Chấm bài','Grade'],['review','Tìm lỗi','Find error'],['explain','Từng dòng','Line by line'],['diagram','Sơ đồ','Diagram'],['quiz','Kiểm tra','Quiz']]){
  const control=btn(t(vi,en),()=>{menu.open=false;ask(mode)});
  (['hint','exercise','rubric'].includes(mode)?quick:menu).append(control);
}
for(const [key,vi,en] of [['review','Chưa hiểu','Review later'],['cards','Thẻ nhớ','Flashcards']]){
  menu.append(btn(t(vi,en),()=>{menu.open=false;thread.replaceChildren();for(const turn of state(chatFile)[key]||[]){const entry=make('details');entry.append(make('summary',turn.question),make('p',turn.reply),btn(mark(turn.pos,turn.video),()=>jump(turn.pos,turn.region)));thread.append(entry)}if(!thread.childNodes.length)thread.append(t('Chưa có mục đã lưu.','No saved items.'))}));
}
if(media){
  installVideoTools(menu,chatFile,()=>ask('speaking'),()=>ask('quiz'));
  menu.append(btn(t('Đoạn phụ đề gần đây','Nearby subtitles'),()=>{
    const cues=nearbySubtitles(state(chatFile).subtitles||'',at());
    thread.replaceChildren();
    for(const cue of cues.split(/(?=\d{2}:\d{2}:\d{2}[.,]\d+\s*-->)/)){
      const time=cue.match(/(\d{2}:\d{2}:\d{2})[.,]/)?.[1];
      if(time)thread.append(btn(time,()=>jump(time.split(':').reduce((sum,x)=>sum*60+Number(x),0))),make('p',cue));
    }
    if(!thread.childNodes.length)thread.append(t('Chưa có phụ đề ở mốc này.','No subtitles near this timestamp.'));
    menu.open=false;
  }));
}
search.oninput=refreshChat;
actions.append(menu,send);
composer.append(input,actions);
if(files.get(active).size>14*1024*1024)p.append(make('small',media?t('FromtremAI xem khung hình tại thời điểm gửi.','FromtremAI sees the video frame at send time.'):t('FromtremAI đọc trang đang xem.','FromtremAI reads the current page.')));
p.append(quick,sourceMode,sources,search,thread,answer,composer);refreshChat()}
})();

});