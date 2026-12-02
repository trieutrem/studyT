(async()=>{
const $=s=>document.querySelector(s), en=parent.document.documentElement.lang==='en', t=(vi,english)=>en?english:vi;
document.documentElement.lang=en?'en':'vi';
const owner=frameElement.dataset.owner,prefix='studyt.room.'+owner+'.';
const make=(tag,value)=>{const e=document.createElement(tag);if(value)e.textContent=value;return e};
const btn=(label,fn)=>{const b=make('button',label);b.onclick=fn;return b};
const status=value=>document.querySelector('output').textContent=value;
window.addEventListener('unhandledrejection',e=>status(String(e.reason?.message||e.reason)));
$('#back').onclick=()=>frameElement.parentNode.close();
$('h1').textContent=t('📚 Không gian tự học','📚 Study space');
$('#lib').textContent=t('Tài liệu trên thiết bị','On this device');
$('#title').textContent=t('Chọn video hoặc PDF để bắt đầu','Choose a video or PDF to begin');
const request=indexedDB.open(prefix+'files',1);
request.onupgradeneeded=()=>request.result.createObjectStore('files');
const db=await new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});
const files=new Map();
let active,url,media,tab=0,key='',page=1;
const state=id=>JSON.parse(localStorage.getItem(prefix+id)||'{"at":0,"notes":[]}');
function patch(id,fields){localStorage.setItem(prefix+id,JSON.stringify({...state(id),...fields}))}
function library(){const list=$('.items');list.replaceChildren();for(const [id,file] of files){const b=btn((file.type.startsWith('video')?'▶ ':'📄 ')+file.name,()=>open(id));b.setAttribute('aria-pressed',active===id);list.append(b)}}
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
[t('✎ Ghi chú','✎ Notes'),t('🎓 Gia sư AI','🎓 AI tutor')].forEach((name,i)=>{const b=btn(name,()=>{tab=i;panel()});b.setAttribute('aria-pressed',tab===i);$('nav').append(b)});
const input=make('textarea');if(!tab){input.placeholder=t('Ghi chú tại vị trí đang học…','Note at this position…');p.append(input,btn(t('Lưu ghi chú','Save note'),()=>{if(!input.value.trim())return;patch(active,{notes:[...state(active).notes,{pos:at(),text:input.value.trim()}]});panel()}));for(const note of state(active).notes)p.append(btn(mark(note.pos,!!media)+' · '+note.text,()=>jump(note.pos)));return}
const secret=make('input');secret.type='password';secret.placeholder='Gemini API key';secret.value=key;secret.oninput=()=>key=secret.value;
input.placeholder=t('Bạn muốn hỏi gì về bài này?','What would you like to ask?');
const answer=make('p'),hint=make('small',t('Khi hỏi, tệp được gửi tới Google Gemini bằng khóa của bạn. Giới hạn 14 MB mỗi tệp cho AI.','Asking sends this file to Google Gemini using your key. AI file limit: 14 MB.'));
async function ask(practice){const file=files.get(active),pos=at(),video=!!media;
if(!key||(!practice&&!input.value.trim())){answer.textContent=t('Nhập khóa API và câu hỏi.','Enter your API key and question.');return}
if(file.size>14*1024*1024){answer.textContent=t('Hãy dùng một đoạn video hoặc PDF nhỏ hơn 14 MB.','Use a clip or PDF under 14 MB.');return}
buttons.forEach(b=>b.disabled=true);answer.textContent=t('Đang đọc nguồn…','Reading source…');
try{const data=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(reader.error);reader.readAsDataURL(file)});
const prompt=(en?'Answer in English. ':'Trả lời bằng tiếng Việt. ')+'Use only the attached source. Cite the relevant page or timestamp, and say when evidence is missing. Current position: '+mark(pos,video)+'. '+(practice?'Create a similar practice question at this position, with a hint.':input.value);
const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{inline_data:{mime_type:file.type,data}},{text:prompt}]}]})});
const result=await r.json();if(!r.ok)throw Error(result.error?.message||r.status);const response=result.candidates?.[0]?.content?.parts?.map(x=>x.text).join('\n');if(!response)throw Error(t('Không có phản hồi','No response'));answer.textContent=response;answer.append(make('br'),btn(mark(pos,video),()=>jump(pos)),btn(t('Lưu vào ghi chú','Save to notes'),()=>{patch(active,{notes:[...state(active).notes,{pos,text:response}]});tab=0;panel()}))
}catch(err){answer.textContent=err.message}finally{buttons.forEach(b=>b.disabled=false)}}
const buttons=[btn(t('Hỏi AI','Ask AI'),()=>ask(false)),btn(t('Bài tương tự','Similar exercise'),()=>ask(true))];p.append(hint,secret,input,...buttons,answer)}
})();
