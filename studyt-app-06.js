/* ===== MỞ RỘNG: đọc nhiều định dạng · rà soát câu · Bài ôn ===== */
(()=>{
const L='ABCDEFGH'.split(''),ACC='.docx,.pptx,.odt,.pdf,.txt,.md,.html,.htm,.xlsx,.xls,.csv,.json',EXT=/\.(docx|pptx|odt|pdf|txt|md|html?|xlsx?|csv|json)$/i;
const redHex=h=>{if(!/^[0-9a-f]{6}$/i.test(h))return false;const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return r>130&&r>g*1.5&&r>b*1.5&&g<130&&b<130};
const toHex=c=>{c=(c||'').trim().toLowerCase();if(c==='red')return'ff0000';let m=c.match(/^#([0-9a-f]{6})$/);if(m)return m[1];m=c.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/);if(m)return m[1]+m[1]+m[2]+m[2]+m[3]+m[3];m=c.match(/rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)/);return m?[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,'0')).join(''):''};
const mkQ=(q,o,a,e,n)=>({id:'q'+Math.random().toString(36).slice(2,9),number:String(n||''),question:q||'',options:o.map((t,i)=>({label:L[i]||'?',text:String(t||'')})),explanation:e||'',answerIndices:a||[],review:[],source:'file'});
const chk=q=>{q.review=[];if(!q.question.trim())q.review.push('Thiếu nội dung câu hỏi');if(q.options.length<2)q.review.push('Ít hơn 2 phương án');if(!q.answerIndices.length)q.review.push('Chưa xác định đáp án');if(q.answerIndices.length>1)q.review.push('Có nhiều đáp án được đánh dấu');return q};
const LIB={pdf:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',xlsx:'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'},LP={};
const loadLib=k=>LP[k]||(LP[k]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB[k];s.onload=()=>{if(k==='pdf')pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok()};s.onerror=()=>{LP[k]=0;no(Error('không tải được thư viện '+k+', hãy kiểm tra Internet'))};document.head.appendChild(s)}));
/* nhận diện nhãn linh hoạt hơn: "Câu 1.", "Question 1", "1.", "A.", "(A)" */
parseLabel=function(s){let m=s.match(/^\s*(?:câu|question|q)\s*(\d{1,4})\s*[.):\-–]?\s*(.*)$/i);if(m)return{type:'q',num:m[1],text:m[2]};m=s.match(/^\s*(\d{1,4})\s*[.)]\s+(.*)$/);if(m)return{type:'q',num:m[1],text:m[2]};m=s.match(/^\s*\(?([A-H])\s*[.):\-]\s*(.*)$/i);if(m)return{type:'o',label:m[1].toUpperCase(),text:m[2]};return{type:'other',text:s}};
/* ---- bộ đọc từng định dạng → danh sách đoạn {text,runs} ---- */
const xmlDom=async(z,p)=>{const f=z.file(p);if(!f)throw Error('thiếu '+p);const d=new DOMParser().parseFromString(await f.async('text'),'application/xml');if(d.querySelector('parsererror'))throw Error('file bị lỗi');return d};
/* ---- đọc Word chuẩn: đúng namespace, kế thừa style, danh sách tự đánh số A. B. C., xuống dòng mềm ---- */
const WNS='http://schemas.openxmlformats.org/wordprocessingml/2006/main',wa=(e,n)=>e?e.getAttributeNS(WNS,n):null,kid=(e,n)=>e?[...e.children].find(c=>c.localName===n):null;
function wprops(pr){const o={};if(!pr)return o;const b=kid(pr,'b');if(b){const v=wa(b,'val');o.bold=!(v==='0'||v==='false'||v==='off')}const u=kid(pr,'u');if(u){const v=wa(u,'val');o.underline=!(v==='none'||v==='0'||v==='false')}const c=kid(pr,'color');if(c)o.red=redHex((wa(c,'val')||'').toLowerCase());const h=kid(pr,'highlight');if(h){const v=wa(h,'val');if(v&&v!=='none')o.hl=true}return o}
const nf=(f,n)=>f==='upperLetter'?String.fromCharCode(65+(n-1)%26):f==='lowerLetter'?String.fromCharCode(97+(n-1)%26):String(n);
async function rDocx(f){const z=await JSZip.loadAsync(f),d=await xmlDom(z,'word/document.xml'),sty={},cnt={};let nm=null;
 const sf=z.file('word/styles.xml');if(sf){const sd=new DOMParser().parseFromString(await sf.async('text'),'application/xml');[...sd.getElementsByTagNameNS('*','style')].forEach(s=>{const pp=kid(s,'pPr'),np=pp&&kid(pp,'numPr');sty[wa(s,'styleId')]={base:wa(kid(s,'basedOn'),'val'),p:wprops(kid(s,'rPr')),num:np&&kid(np,'numId')?{id:wa(kid(np,'numId'),'val'),il:wa(kid(np,'ilvl'),'val')||'0'}:null}})}
 const nfl=z.file('word/numbering.xml');if(nfl){const nd=new DOMParser().parseFromString(await nfl.async('text'),'application/xml'),abs={},num={};[...nd.getElementsByTagNameNS('*','abstractNum')].forEach(a=>{const lv={};[...a.children].filter(c=>c.localName==='lvl').forEach(l=>{lv[wa(l,'ilvl')]={fmt:wa(kid(l,'numFmt'),'val'),txt:wa(kid(l,'lvlText'),'val')||'',st:+(wa(kid(l,'start'),'val')||1)}});abs[wa(a,'abstractNumId')]=lv});[...nd.getElementsByTagNameNS('*','num')].forEach(n=>{num[wa(n,'numId')]=wa(kid(n,'abstractNumId'),'val')});nm={abs,num}}
 const rs=(id,k=0)=>{const s=sty[id];if(!s||k>8)return{p:{},num:null};const b=s.base?rs(s.base,k+1):{p:{},num:null};return{p:{...b.p,...s.p},num:s.num||b.num}};
 const label=(id,il)=>{if(!nm)return'';const a=nm.abs[nm.num[id]];if(!a||!a[il])return'';const lv=a[il];if(lv.fmt==='bullet'||lv.fmt==='none')return'';const c=cnt[id]||(cnt[id]={});c[il]=c[il]==null?lv.st:c[il]+1;Object.keys(c).forEach(k=>{if(+k>+il)delete c[k]});return lv.txt.replace(/%(\d)/g,(_,k)=>{const l2=a[k-1];return l2?nf(l2.fmt,c[k-1]==null?l2.st:c[k-1]):''})};
 const out=[];[...d.getElementsByTagNameNS('*','p')].forEach(p=>{const pp=kid(p,'pPr'),ps=rs(wa(kid(pp,'pStyle'),'val')),np=pp&&kid(pp,'numPr');let num=ps.num;if(np&&kid(np,'numId'))num={id:wa(kid(np,'numId'),'val'),il:wa(kid(np,'ilvl'),'val')||'0'};
  const runs=[];[...p.getElementsByTagNameNS('*','r')].forEach(r=>{const rp=kid(r,'rPr'),m={...ps.p,...rs(wa(kid(rp,'rStyle'),'val')).p,...wprops(rp)};[...r.children].forEach(c=>{const ln=c.localName;if(ln==='t')runs.push({text:c.textContent,bold:!!m.bold,red:!!m.red,underline:!!m.underline||!!m.hl});else if(ln==='tab')runs.push({text:' ',bold:0,red:0,underline:0});else if((ln==='br'||ln==='cr')&&wa(c,'type')!=='page')runs.push({br:1})})});
  const first=runs.find(r=>r.text);let lab='';if(num&&num.id&&num.id!=='0'){lab=label(num.id,num.il);if(lab&&first&&/^\s*(?:câu|question)?\s*\(?[A-H\d]{1,4}\s*[.):\-]/i.test(first.text))lab=''}
  const groups=[[]];runs.forEach(r=>r.br?groups.push([]):groups[groups.length-1].push(r));if(lab)groups[0].unshift({text:lab+' ',bold:0,red:0,underline:0});
  groups.forEach(g=>{g=g.filter(r=>r.text);out.push({text:g.map(r=>r.text).join('').replace(/\u00a0/g,' ').trim(),runs:g,style:''})})});return out}
function splitOpts(p){const full=p.runs.map(r=>r.text).join(''),cuts=[];for(const m of full.matchAll(/\s+(?=[A-H][.)]\s)/gi))cuts.push([m.index,m.index+m[0].length]);const n=cuts.length+1;if(n<2)return[p];if(!(n>2||/^\s*[A-H][.)]/i.test(full.slice(0,cuts[0][0]))))return[p];const segs=[];let s0=0;[...cuts,[full.length,full.length]].forEach(c=>{segs.push([s0,c[0]]);s0=c[1]});
 return segs.map(([a,b])=>{let pos=0;const runs=[];p.runs.forEach(r=>{const e=pos+r.text.length,x=Math.max(a,pos),y=Math.min(b,e);if(y>x)runs.push({...r,text:r.text.slice(x-pos,y-pos)});pos=e});return{text:runs.map(r=>r.text).join('').replace(/\u00a0/g,' ').trim(),runs,style:p.style}})}
/* đáp án đúng: chỉ tính phần nội dung phương án (bỏ chữ "A."), phải phủ ≥50% chữ; nếu chỉ chữ cái A. được tô thì mới tính chữ cái */
marked=function(runs,rule){const full=runs.map(r=>r.text).join(''),m=full.match(/^\s*\(?[A-H]\s*[.):\-]\s*/i),sk=m?m[0].length:0,body=[],lab=[];let pos=0;runs.forEach(r=>{const e=pos+r.text.length;if(r.text.trim())(e<=sk?lab:body).push(r);pos=e});
 const t=rs=>{if(!rs.length)return false;const fr=k=>{let a=0,b=0;rs.forEach(r=>{const l=r.text.replace(/\s/g,'').length;b+=l;if(r[k])a+=l});return b>0&&a/b>=.5},B=fr('bold'),R=fr('red'),U=fr('underline');return rule==='bold'?B:rule==='red'?R:rule==='underline'?U:rule==='both'?B&&R:rule==='boldOrUnderline'?B||U:rule==='redOrUnderline'?R||U:B||R||U};
 return t(body)?1:t(lab)?2:false};
function fixMarks(qs){qs.forEach(q=>{const ix=v=>q.options.map((o,i)=>o.marked===v?i:-1).filter(i=>i>=0);let a=ix(1);if(!a.length){const l=ix(2);if(l.length<q.options.length)a=l}if(a.length>1&&a.length===q.options.length)a=[];q.answerIndices=a});return qs}
async function rPptx(f){const z=await JSZip.loadAsync(f),out=[];const ns=Object.keys(z.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.match(/\d+/)-b.match(/\d+/));for(const n of ns){const d=await xmlDom(z,n);[...d.getElementsByTagNameNS('*','p')].forEach(p=>{const runs=[...p.getElementsByTagNameNS('*','r')].map(r=>{const pr=r.getElementsByTagNameNS('*','rPr')[0],u=pr&&pr.getAttribute('u');return{text:r.getElementsByTagNameNS('*','t')[0]?.textContent||'',bold:!!pr&&pr.getAttribute('b')==='1',underline:!!u&&u!=='none',red:redHex(pr?.getElementsByTagNameNS('*','srgbClr')[0]?.getAttribute('val')||'')}}).filter(r=>r.text);out.push({text:runs.map(r=>r.text).join('').trim(),runs,style:''})})}return out}
async function rOdt(f){const d=await xmlDom(await JSZip.loadAsync(f),'content.xml'),st={};[...d.getElementsByTagNameNS('*','style')].forEach(s=>{const tp=s.getElementsByTagNameNS('*','text-properties')[0];if(tp)st[s.getAttribute('style:name')]={bold:/bold|[6-9]00/.test(tp.getAttribute('fo:font-weight')||''),underline:(tp.getAttribute('style:text-underline-style')||'none')!=='none',red:redHex((tp.getAttribute('fo:color')||'').replace('#',''))}});const fm=n=>st[n]||{};
 return [...d.getElementsByTagNameNS('*','p')].map(p=>{const runs=[];(function w(n,f0){n.childNodes.forEach(c=>{if(c.nodeType===3)runs.push({bold:0,red:0,underline:0,...f0,text:c.textContent});else if(c.localName==='s')runs.push({bold:0,red:0,underline:0,...f0,text:' '});else w(c,c.localName==='span'?{...f0,...fm(c.getAttribute('text:style-name'))}:f0)})})(p,fm(p.getAttribute('text:style-name')));return{text:runs.map(r=>r.text).join('').trim(),runs:runs.filter(r=>r.text),style:''}})}
async function rPdf(f){await loadLib('pdf');const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,out=[];for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i);try{await pg.getOperatorList()}catch(e){}const tc=await pg.getTextContent(),lines=[];tc.items.forEach(it=>{if(!it.str)return;const y=it.transform[5];let ln=lines.find(l=>Math.abs(l.y-y)<3);if(!ln)lines.push(ln={y,its:[]});ln.its.push({x:it.transform[4],s:it.str,fn:it.fontName})});
  lines.sort((a,b)=>b.y-a.y).forEach(ln=>{ln.its.sort((a,b)=>a.x-b.x);const runs=ln.its.map(t=>{let nm='';try{nm=pg.commonObjs.get(t.fn).name||''}catch(e){}return{text:t.s,bold:/bold|black|heavy|semibold|\.b$|-bd/i.test(nm),red:0,underline:0}});const text=runs.map(r=>r.text).join('').replace(/\s+/g,' ').trim();if(text&&!/^(\d+|trang\s*\d+(\/\d+)?)$/i.test(text))out.push({text,runs,style:''})})}return out}
async function rHtml(f){const d=new DOMParser().parseFromString(await f.text(),'text/html'),B='p,li,div,h1,h2,h3,h4,h5,h6,td,th,pre',css=(e,k)=>{for(;e&&e!==d.body;e=e.parentElement){const v=e.style&&e.style[k];if(v)return v}return''};
 return [...d.body.querySelectorAll(B)].filter(e=>!e.querySelector(B)).map(e=>{const runs=[];const w=n=>n.childNodes.forEach(c=>{if(c.nodeType===3){const p=c.parentElement,fw=css(p,'fontWeight');runs.push({text:c.textContent,bold:!!p.closest('b,strong,th')||fw==='bold'||+fw>=600,underline:!!p.closest('u')||/underline/.test(css(p,'textDecoration')),red:redHex(toHex(css(p,'color')||p.closest('font')?.getAttribute('color')))})}else w(c)});w(e);return{text:runs.map(r=>r.text).join('').replace(/\s+/g,' ').trim(),runs,style:''}})}
/* txt/md: nhận dấu *, **đậm**, [x], (đúng), ✓ ở cuối; tách "A. .. B. .. C. .." nằm chung một dòng */
function mkLine(s){let m=false;s=s.replace(/^\*\*(.+)\*\*$/,(_,x)=>(m=true,x)).replace(/^\*\s*(?=[A-H][.)])/i,()=>(m=true,'')).replace(/^\[[xX✓✔]\]\s*/,()=>(m=true,'')).replace(/\s*(\(\s*(đúng|correct)\s*\)|[✓✔]|\(\*\))\s*$/i,()=>(m=true,''));return{text:s,runs:[{text:s,bold:m,red:m,underline:m}],style:''}}
function txtParas(t){const out=[];t.split(/\r?\n/).forEach(l=>{l=l.replace(/\u00a0/g,' ').trim().replace(/^[-•]\s+(?=[A-H][.)])/i,'');if(!l)return;const ps=l.split(/\s+(?=[A-H][.)]\s)/i);(ps.length>2||(ps.length===2&&/^[A-H][.)]/i.test(ps[0]))?ps:[l]).forEach(p=>out.push(mkLine(p)))});return out}
/* bảng đáp án ở cuối file: "ĐÁP ÁN" rồi 1-A 2-B ... */
function splitKey(ps){const i=ps.findIndex((p,k)=>k>2&&/^(bảng\s+)?đáp án( chi tiết)?\s*:?$/i.test(p.text));if(i<0)return{ps,key:{}};const key={};for(const m of ps.slice(i+1).map(p=>p.text).join(' ').matchAll(/(\d{1,4})\s*[-.):=]?\s*([A-H](?:\s*[,;&]\s*[A-H])*)(?![a-zà-ỹ])/gi))key[m[1]]=m[2].toUpperCase().match(/[A-H]/g);return Object.keys(key).length?{ps:ps.slice(0,i),key}:{ps,key:{}}}
function finish(qs,key){qs.forEach(q=>{if(!q.answerIndices.length){let c=key[q.number];if(!c){const m=(q.explanation||'').match(/đáp án\s*(?:đúng)?\s*[:：]?\s*([A-H](?:\s*[,;&]\s*[A-H])*)\b/i);if(m)c=m[1].toUpperCase().match(/[A-H]/g)}if(c)q.answerIndices=c.map(x=>q.options.findIndex(o=>o.label===x)).filter(i=>i>=0)}chk(q)});return qs}
async function rSheet(f){await loadLib('xlsx');const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),qs=[];wb.SheetNames.forEach(sn=>{const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:''}).filter(r=>r.some(c=>String(c).trim()));if(!rows.length)return;const h=rows[0].map(c=>String(c).trim().toLowerCase()),isH=h.some(x=>/câu|question|nội dung|đề/.test(x))&&h.some(x=>/^(đáp án |phương án |option )?[a-h]$|đúng|answer/.test(x));let qi=0,oc=[],ai=-1,ei=-1;if(isH){qi=h.findIndex(x=>/câu|question|nội dung|đề/.test(x));h.forEach((x,i)=>{if(/^(đáp án |phương án |option |lựa chọn )?[a-h]$/.test(x))oc.push(i);else if(/giải thích|lời giải|explain/.test(x))ei=i;else if(ai<0&&/đúng|đáp án|answer|key/.test(x))ai=i})}else{const n=rows[0].length;ai=n>=4?n-1:-1;for(let i=1;i<(ai<0?n:n-1);i++)oc.push(i)}
 rows.slice(isH?1:0).forEach((r,k)=>{const o=oc.map(i=>String(r[i]).trim()).filter(Boolean),raw=ai>=0?String(r[ai]).trim().toUpperCase():'';let a=(raw.match(/[A-H]/g)||[]).map(c=>c.charCodeAt(0)-65);if(!a.length&&/^\d/.test(raw))a=(raw.match(/\d/g)||[]).map(x=>+x-1);qs.push(mkQ(String(r[qi]).trim(),o,a.filter(i=>i<o.length),ei>=0?String(r[ei]):'',k+1))})});return qs}
async function rJson(f){let j=JSON.parse(await f.text());if(j.questions)j=j.questions;if(!Array.isArray(j))throw Error('JSON không đúng định dạng');return j.map((x,k)=>{let a=x.answerIndices||x.answer||x.correct||[];if(!Array.isArray(a))a=[a];return mkQ(x.question||x.body||x.q,(x.options||x.choices||[]).map(v=>typeof v==='string'?v:v.text),a.map(v=>typeof v==='string'?v.toUpperCase().charCodeAt(0)-65:+v),x.explanation,x.number||k+1)})}
async function readAny(f){const ext=(f.name.toLowerCase().match(/\.([a-z0-9]+)$/)||[])[1]||'';let ps,qs;
 if(ext==='docx'||ext==='dotx')ps=await rDocx(f);else if(ext==='odt')ps=await rOdt(f);else if(ext==='pptx')ps=await rPptx(f);else if(ext==='pdf')ps=await rPdf(f);else if(/^html?$/.test(ext))ps=await rHtml(f);else if(ext==='txt'||ext==='md')ps=txtParas(await f.text());else if(/^(xlsx|xls|csv|tsv)$/.test(ext))qs=await rSheet(f);else if(ext==='json')qs=await rJson(f);else if(ext==='doc')throw Error('file .doc đời cũ không đọc trực tiếp được — mở bằng Word, Lưu thành .docx (hoặc PDF) rồi tải lại');else throw Error('định dạng .'+ext+' chưa hỗ trợ');
 if(ps){ps=ps.filter(p=>p.text);if(ext!=='txt'&&ext!=='md')ps=ps.flatMap(splitOpts).filter(p=>p.text);if(!ps.length)throw Error('không có chữ nào (PDF dạng ảnh scan cần chuyển sang chữ trước)');const k=splitKey(ps);qs=finish(fixMarks(parseParagraphs(k.ps).questions),k.key)}else qs.forEach(chk);return qs}
/* ---- ôn trắc nghiệm (trang ôn riêng) ---- */
$('fileInput').accept=ACC;$('dropzone').querySelector('.upload-icon').textContent='DOCX · PDF · TXT · XLSX…';$('dropzone').querySelector('strong').textContent='Kéo thả file vào đây';$('dropzone').querySelector('p').textContent='Word, PDF, PowerPoint, Excel, TXT, HTML, JSON…';
setFile=function(f){if(!f)return;if(!EXT.test(f.name)){notice('Định dạng chưa hỗ trợ. Dùng .docx .pdf .pptx .odt .txt .html .xlsx .csv .json (file .doc cũ hãy lưu lại thành .docx).','error');return}selectedFile=f;$('parseBtn').disabled=false;$('setName').value=$('setName').value||f.name.replace(/\.\w+$/,'');notice('Đã chọn: '+f.name+' ('+(f.size/1024).toFixed(1)+' KB). Nhấn “Phân tích tài liệu”.','success')};
{const pb=$('parseBtn'),pn=pb.cloneNode(true);pb.replaceWith(pn);pn.onclick=async()=>{if(!selectedFile)return;pn.disabled=true;pn.textContent='Đang phân tích…';try{const qs=await readAny(selectedFile);if(!qs.length)throw Error('Chưa nhận diện được câu hỏi. Kiểm tra định dạng: Câu 1. … và các phương án A. B. C. D.');questions=qs;sourceName=$('setName').value.trim()||selectedFile.name.replace(/\.\w+$/,'');stats={attempted:0,correct:0};wrongIds.clear();currentSession=[];sessionAnswers={};sessionActive=false;sessionSubmitted=false;lastSessionResult=null;renderAll();saveState();notice(`Đã nhận diện ${qs.length} câu. Hãy lọc “Cần kiểm tra” để rà soát trước khi ôn.`,'success');$('exportBtn').disabled=false;$('clearBtn').disabled=false}catch(e){notice(e.message||'Có lỗi khi phân tích file.','error')}finally{pn.disabled=false;pn.textContent='Phân tích tài liệu'}}}
/* ---- tạo kỳ thi / bài ôn: danh sách rà soát ---- */
let setupKind='exam',rvF='fix',rvQ='',rvLim=40,rvFile='',qe=null;
const FL={all:()=>1,fix:q=>!q._skip&&iss(q).some(c=>c!=='multi'),noans:q=>iss(q).includes('noans'),multi:q=>iss(q).includes('multi'),fewopt:q=>iss(q).some(c=>c==='fewopt'||c==='noq'),dup:q=>q._dup,ok:q=>usable(q),skip:q=>q._skip};
const FN={fix:'Cần sửa',all:'Tất cả câu',noans:'Chưa có đáp án',multi:'Nhiều đáp án',fewopt:'Thiếu nội dung / phương án',dup:'Câu trùng',ok:'Dùng được',skip:'Đã loại bỏ'};
const IL={noq:'Thiếu câu hỏi',fewopt:'Thiếu phương án',noans:'Chưa có đáp án',multi:'Nhiều đáp án',dup:'Trùng'};
const dk=q=>(q.question+'|'+q.options.map(o=>o.text).join('|')).toLowerCase().replace(/\s+/g,' ');
function allQ(){const seen=new Set(),out=[];setupFiles.forEach(f=>f.qs.forEach(q=>{const k=dk(q);q._dup=seen.has(k);seen.add(k);q._i=out.length;out.push(q)}));return out}
function iss(q){const r=[];if(!q.question.trim())r.push('noq');if(q.options.length<2)r.push('fewopt');if(!q.answerIndices.length)r.push('noans');if(q.answerIndices.length>1)r.push('multi');if(q._dup)r.push('dup');return r}
const usable=q=>validQ(q)&&!q._skip&&!q._dup,byId=id=>allQ().find(q=>q.id===id);
function rvCard(q){const is=iss(q),bad=is.some(c=>c!=='multi');return `<article class="qcard" style="${q._skip?'opacity:.5':''}"><div class="qtop"><span class="qnum">#${q._i+1}</span><div class="qtext" style="font-size:14px!important">${esc(q.question||'(trống)')}</div><span class="qmeta ${bad?'warn':'ok'}">${is.length?is.map(c=>IL[c]).join(' · '):'OK'}</span></div><div class="options">${q.options.map((o,j)=>`<div class="option ${q.answerIndices.includes(j)?'correct':''}" style="cursor:pointer" title="Bấm để đặt / bỏ đáp án đúng" onclick="rvTog('${q.id}',${j})"><span class="letter">${esc(o.label)}</span><span class="optiontext">${esc(o.text)}</span></div>`).join('')}</div><div class="qfoot"><span class="small">${esc(q._f||'')} · bấm vào phương án để đổi đáp án đúng</span><div class="actions"><button class="ghost" onclick="rvEdit('${q.id}')">✎ Sửa</button><button class="ghost" onclick="rvSkip('${q.id}')">${q._skip?'Khôi phục':'Loại bỏ'}</button></div></div></article>`}
function rvVis(){return allQ().filter(q=>FL[rvF](q)&&(!rvFile||q._f===rvFile)&&(!rvQ||(q.question+' '+q.options.map(o=>o.text).join(' ')).toLowerCase().includes(rvQ)))}
function rvList(){const v=rvVis();$('qrvList').innerHTML=(v.slice(0,rvLim).map(rvCard).join('')||'<div class="empty">Không có câu nào trong bộ lọc này.</div>')+(v.length>rvLim?`<button class="ghost" onclick="rvMore()">Hiện thêm (${v.length-rvLim} câu)</button>`:'')}
renderSetupList=function(){const all=allQ(),ok=all.filter(usable).length,bad=all.filter(q=>!q._skip&&!usable(q)).length;$('exDone').disabled=!ok;let box=$('qrv');if(!box){box=document.createElement('div');box.id='qrv';$('exFileList').after(box)}$('exSetup').style.maxWidth=setupFiles.length?'980px':'640px';
 $('exFileList').innerHTML=setupFiles.map((f,i)=>`<div class="fitem"><span>${esc(f.name)} · <b>${f.qs.length}</b> câu</span><button class="ghost" style="padding:5px 9px!important;font-size:11px" onclick="rvDelFile(${i})">Bỏ file</button></div>`).join('');if(!all.length){box.innerHTML='';return}
 box.innerHTML=`<div class="sectionhead" style="margin-top:18px"><div><h3 style="font-size:16px">Rà soát câu hỏi</h3><p class="sub" style="margin:2px 0 0"><b>${ok}</b> câu dùng được · <b>${bad}</b> câu cần sửa · tổng ${all.length}. Câu lỗi/trùng sẽ không được lưu nếu chưa sửa.</p></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><select id="rvSel">${Object.keys(FN).map(k=>`<option value="${k}" ${k===rvF?'selected':''}>${FN[k]} (${all.filter(FL[k]).length})</option>`).join('')}</select><input id="rvSearch" placeholder="Tìm trong câu hỏi…" value="${esc(rvQ)}" style="flex:1;min-width:140px">${setupFiles.length>1?`<select id="rvFile"><option value="">Mọi file</option>${setupFiles.map(f=>`<option ${f.name===rvFile?'selected':''}>${esc(f.name)}</option>`).join('')}</select>`:''}<button class="ghost" onclick="rvBulk()">Loại các câu đang lọc</button></div><div id="qrvList" class="question-list"></div>`;
 $('rvSel').onchange=e=>{rvF=e.target.value;rvLim=40;rvList()};$('rvSearch').oninput=e=>{rvQ=e.target.value.trim().toLowerCase();rvLim=40;rvList()};if($('rvFile'))$('rvFile').onchange=e=>{rvFile=e.target.value;rvLim=40;rvList()};rvList()};
const rv=()=>{const y=scrollY;renderSetupList();scrollTo(0,y)};
Object.assign(window,{rvMore(){rvLim+=40;rvList()},rvTog(id,j){const q=byId(id);q.answerIndices=q.answerIndices.includes(j)?q.answerIndices.filter(x=>x!==j):[...q.answerIndices,j].sort();q._ed=1;chk(q);rv()},rvSkip(id){const q=byId(id);q._skip=!q._skip;rv()},rvDelFile(i){setupFiles.splice(i,1);rv()},rvBulk(){const v=rvVis().filter(q=>!q._skip);if(!v.length||!confirm(`Loại ${v.length} câu đang hiển thị khỏi bộ đề?`))return;v.forEach(q=>q._skip=1);rv()},
 rvEdit(id){const q=byId(id);qe={q,o:q.options.map((o,j)=>({t:o.text,ok:q.answerIndices.includes(j)}))};$('qeQ').value=q.question;$('qeE').value=q.explanation||'';qeR();$('qeModal').classList.add('show')}});
document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="qeModal"><div class="modal"><h3>Sửa câu hỏi</h3><label class="field"><span>Nội dung câu hỏi</span><textarea id="qeQ" rows="3"></textarea></label><div id="qeO"></div><button class="ghost" id="qeAdd" style="margin-top:10px">+ Thêm phương án</button><label class="field"><span>Lời giải (không bắt buộc)</span><textarea id="qeE" rows="2"></textarea></label><div class="modalbuttons"><button class="ghost" id="qeX">Hủy</button><button class="primary" id="qeS">Lưu</button></div></div></div>');
function qeSync(){$('qeO').querySelectorAll('textarea').forEach(t=>qe.o[+t.dataset.j].t=t.value);$('qeO').querySelectorAll('input').forEach(c=>qe.o[+c.dataset.c].ok=c.checked)}
function qeR(){$('qeO').innerHTML=qe.o.map((o,j)=>`<div style="display:flex;gap:6px;align-items:flex-start;margin-top:8px"><b style="padding-top:10px;width:16px">${L[j]}</b><textarea data-j="${j}" rows="2" style="flex:1">${esc(o.t)}</textarea><label style="white-space:nowrap;font-size:12px;margin-top:10px"><input type="checkbox" data-c="${j}" ${o.ok?'checked':''}> Đúng</label><button class="ghost danger" data-d="${j}">✕</button></div>`).join('');$('qeO').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{qeSync();qe.o.splice(+b.dataset.d,1);qeR()})}
$('qeAdd').onclick=()=>{if(qe.o.length>=8)return;qeSync();qe.o.push({t:'',ok:false});qeR()};$('qeX').onclick=()=>$('qeModal').classList.remove('show');
$('qeS').onclick=()=>{qeSync();const q=qe.q,keep=qe.o.map((o,j)=>({...o,j})).filter(o=>o.t.trim());q.question=$('qeQ').value.trim();q.explanation=$('qeE').value.trim();q.options=keep.map((o,i)=>({label:L[i],text:o.t.trim()}));q.answerIndices=keep.map((o,i)=>o.ok?i:-1).filter(i=>i>=0);q._ed=1;chk(q);$('qeModal').classList.remove('show');rv()};
async function addFiles(fs){$('answerRule').value=$('exRule').value;const msgs=[];exNote('Đang đọc file…');for(const f of fs){try{const qs=await readAny(f);if(!qs.length)throw Error('không nhận diện được câu hỏi nào');qs.forEach(q=>q._f=f.name);const ms=qs.filter(q=>!q.answerIndices.length).length;if(ms>qs.length*.5)msgs.push(f.name+': '+ms+'/'+qs.length+' câu chưa thấy đáp án — thử đổi mục “Đáp án đúng được đánh dấu bằng”, hoặc kiểm tra file có đánh dấu đáp án đúng (in đậm / đỏ / gạch chân) không');setupFiles.push({name:f.name,file:f,qs})}catch(e){msgs.push(f.name+': '+(e.message||'lỗi'))}}rvF=allQ().some(FL.fix)?'fix':'all';rvLim=40;renderSetupList();exNote(msgs.join(' · '),msgs.length?'error':'')}
{const ef=$('exFiles'),e2=ef.cloneNode(true);ef.replaceWith(e2);e2.accept=ACC;e2.addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';await addFiles(fs)});
 const dr=$('exSetup').querySelector('.drop');dr.querySelector('p').textContent='Word, PDF, PowerPoint, Excel, TXT, HTML, JSON… chọn được nhiều file.';dr.querySelector('button').textContent='Chọn file đề';['dragenter','dragover'].forEach(v=>dr.addEventListener(v,e=>{e.preventDefault();dr.classList.add('drag')}));['dragleave','drop'].forEach(v=>dr.addEventListener(v,e=>{e.preventDefault();dr.classList.remove('drag')}));dr.addEventListener('drop',e=>addFiles([...e.dataTransfer.files]));
 $('exRule').addEventListener('change',async()=>{if(!setupFiles.length)return;if(setupFiles.some(f=>f.qs.some(q=>q._ed))&&!confirm('Đọc lại theo quy tắc mới sẽ mất các chỉnh sửa tay. Tiếp tục?'))return;const old=setupFiles;setupFiles=[];await addFiles(old.map(o=>o.file))})}
const _ss=showSetup;showSetup=function(){_ss();rvF='fix';rvQ='';rvFile='';$('qrv')&&($('qrv').innerHTML='')};
function kindUI(){const p=setupKind==='practice';$('exSetup').querySelector('h3').textContent=p?'Tạo bài ôn mới':'Tạo kỳ thi mới';$('exSetup').querySelector('.sub').textContent='Tải một hoặc nhiều file (Word, PDF, PowerPoint, Excel, TXT, HTML…). Sau khi tải sẽ hiện danh sách câu để lọc, rà soát và sửa lỗi trước khi lưu.';$('exName').previousElementSibling.textContent=p?'Tên bài ôn':'Tên kỳ thi';$('exStart').closest('.sched').style.display=p?'none':'';$('examSub').textContent=p?'Tạo bài ôn mới':'Tạo kỳ thi mới';$('exDone').textContent=p?'Đăng bài ôn':'Xong'}
const _om=openMode;openMode=function(m){if(m==='exam'){if(!window.__pk)setupKind='exam';window.__pk=0}$('prView').style.display='none';if($('pfView'))$('pfView').style.display='none';const r=_om(m);if(m==='exam')kindUI();return r};
const _gh=goHome;goHome=function(){clearInterval(prT);$('prView').style.display='none';_gh()};
{const od=$('exDone').onclick;$('exDone').onclick=()=>{if(setupKind==='practice')return mkPractice();setupFiles.forEach(f=>f.qs=f.qs.filter(q=>!q._skip));return od()}}
async function mkPractice(){const title=$('exName').value.trim();if(!title){exNote('Hãy nhập tên bài ôn.','error');return}const rows=allQ().filter(usable).map((q,i)=>({body:q.question,options:q.options.map(o=>({label:o.label,text:o.text})),answer:q.answerIndices,explanation:q.explanation||'',ord:i}));if(!rows.length){exNote('Chưa có câu nào dùng được.','error');return}$('exDone').disabled=true;exNote('Đang tải lên…','info');
 try{const{data:p,error}=await sb.from('practices').insert({title,num_questions:rows.length,published:$('exPub').checked,...(window.__pf?{folder_id:window.__pf}:{})}).select().single();if(error)throw error;for(let i=0;i<rows.length;i+=300){const{error:e2}=await sb.from('practice_questions').insert(rows.slice(i,i+300).map(r=>({...r,practice_id:p.id})));if(e2){await sb.from('practices').delete().eq('id',p.id);throw e2}}await loadPractices();const _pf=window.__pf;window.__pf=null;goHome();homeNote(`Đã tạo bộ câu hỏi “${title}” với ${rows.length} câu.`);if(_pf&&pfs.some(x=>x.id===_pf))pfOpen(_pf)}catch(e){exNote('Lỗi: '+e.message+(/relation|does not exist|schema cache/.test(e.message)?' — hãy chạy file bai_on.sql trong Supabase (SQL Editor) trước.':''),'error');$('exDone').disabled=false}}
/* ---- BÀI ÔN: trang chủ ---- */
let prs=[],prErr='',pr=null,prT=null,prCur=null;
$('landingView').querySelectorAll('.home-h').forEach(h=>{if(/Ôn tập/.test(h.textContent)){h.insertAdjacentHTML('beforebegin','<h2 class="home-h">Bài ôn <small>Chọn môn học</small></h2><div class="subj-grid" id="prGrid"></div>');h.firstChild.textContent='Tự ôn từ file của bạn '}});
const prHist=id=>{try{return JSON.parse(localStorage.getItem('qm_prh_'+id)||'null')}catch(e){return null}};
async function loadPractices(){prErr='';try{const{data,error}=await sb.from('practices').select('*').order('created_at',{ascending:false});if(error)throw error;prs=(window.natSort?natSort(data||[]):(data||[]))}catch(e){prs=[];prErr=e.message||'lỗi'}}
function renderPr(){const g=$('prGrid');if(!g)return;const adm=me&&me.role==='admin';let h=prs.map(p=>{const s=prHist(p.id);return `<div class="subj" onclick="prOpen('${p.id}')"><h3>${esc(p.title)}</h3><span>${p.num_questions} câu${adm&&!p.published?' · <b>chưa công bố</b>':''}</span><span>${s&&s.n?`Lần ôn gần nhất ${(+s.score).toFixed(1)}/10 · đã ôn ${s.n} lần`:'Chưa ôn lần nào'}${s&&s.wrong&&s.wrong.length?` · <b>${s.wrong.length} câu sai cần ôn</b>`:''}${s&&s.exWrong&&s.exWrong.length?` · <b>${s.exWrong.length} câu sai ở kỳ thi cần ôn</b>`:''}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();prPub('${p.id}',${!p.published})">${p.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();prDel('${p.id}')">Xóa</button></div>`:''}</div>`}).join('');
 if(adm)h+='<button class="subj add" onclick="prNew()">+ Tạo bài ôn</button>';else if(!prs.length)h='<div class="empty" style="grid-column:1/-1">Chưa có bài ôn nào được công bố.</div>';if(adm&&prErr)h='<div class="warn" style="grid-column:1/-1">Chưa dùng được Bài ôn ('+esc(prErr)+'). Hãy chạy file bai_on.sql trong Supabase.</div>'+h;g.innerHTML=h}
const _rh=renderHome;renderHome=function(){_rh();renderPr()};const _le=loadExams;loadExams=async function(){await _le();await loadPractices()};
Object.assign(window,{prNew(){window.__pk=1;setupKind='practice';openMode('exam')},async prPub(id,v){const{error}=await sb.from('practices').update({published:v}).eq('id',id);if(error)alert(error.message);await loadPractices();renderHome()},async prDel(id){if(!confirm('Xóa bài ôn này cùng toàn bộ câu hỏi?'))return;const{error}=await sb.from('practices').delete().eq('id',id);if(error)alert(error.message);await loadPractices();renderHome()}});
/* ---- BÀI ÔN: chọn cách ôn ---- */
document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="pcModal"><div class="modal"><h3 id="pcT"></h3><p class="sub" id="pcI"></p><div class="rd-row"><label class="field"><span>Số câu muốn ôn</span><input type="number" id="pcN" min="1"></label><label class="field"><span>Chọn nhanh</span><div class="actions" id="pcQ"></div></label></div><div class="rd-row"><label class="field"><span>Phạm vi</span><select id="pcS"></select></label><label class="field"><span>Thứ tự câu</span><select id="pcO"><option value="rand">Ngẫu nhiên</option><option value="seq">Theo thứ tự đề</option></select></label></div><div class="rd-row" id="pcRg" style="display:none"><label class="field"><span>Từ câu số</span><input type="number" id="pcA" min="1"></label><label class="field"><span>Đến câu số</span><input type="number" id="pcB" min="1"></label></div><div class="rd-row"><label class="field"><span>Xem đáp án</span><select id="pcF"><option value="instant">Ngay sau mỗi câu</option><option value="end">Sau khi nộp bài</option></select></label><label class="field"><span>Giới hạn thời gian</span><select id="pcT2"><option value="0">Không giới hạn</option><option value="1">Có, tính tổng</option></select></label></div><label class="field" id="pcMw" style="display:none"><span>Số phút</span><input type="number" id="pcM" min="1"></label><label class="checkline"><input type="checkbox" id="pcX"><span>Xáo trộn thứ tự đáp án A, B, C, D</span></label><div class="modalbuttons"><button class="ghost" onclick="$(\'pcModal\').classList.remove(\'show\')">Hủy</button><button class="primary" id="pcGo">Bắt đầu ôn</button></div></div></div>');
document.body.insertAdjacentHTML('beforeend','<div id="prView" class="app" style="display:none"><header class="topbar"><div class="brand"><div class="logo">Ô</div><div><h1 id="prH">Bài ôn</h1><p id="prSub"></p></div></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill" id="prClk"></span><button class="nav-home" onclick="prLeave()">← Thoát</button></div></header><section id="prRun"><div class="ex-wrap"><div class="panel" id="prQ"></div><aside class="panel" id="prPal"></aside></div></section><section id="prRes" class="panel" style="display:none"></section></div>');
const mm=s=>mmss(s);
Object.assign(window,{async prOpen(id){window.__prFrom={pf:$('pfView')&&$('pfView').style.display==='block'?pfCur:null};const p=prs.find(x=>x.id===id),{data,error}=await sb.from('practice_questions').select('id,body,options,answer,explanation,ord').eq('practice_id',id).order('ord');if(error){alert(error.message);return}prCur={p,qs:data.map((r,i)=>({no:i+1,id:r.id,question:r.body,options:r.options,answerIndices:r.answer,explanation:r.explanation||''}))};prCfg()},prLeave(){if(pr&&!pr.done&&!confirm('Thoát bài ôn đang làm?'))return;clearInterval(prT);pr=null;{const f=window.__prFrom||{};if(f.pf&&(f.pf==='none'||pfs.some(x=>x.id===f.pf))){$('prView').style.display='none';pfOpen(f.pf,'quiz')}else{goHome();const b=document.querySelector('#homeTabs button[data-p="pr"]');if(b)b.click()}}}});
const prExN=()=>{const h=prCur&&prHist(prCur.p.id);return h&&h.exWrong?prCur.qs.filter(q=>h.exWrong.includes(q.id)).length:0};
function pcRange(){const n=prCur.qs.length;let a=Math.floor(+$('pcA').value)||1,b=Math.floor(+$('pcB').value)||n;a=Math.min(Math.max(1,a),n);b=Math.min(Math.max(1,b),n);return[Math.min(a,b),Math.max(a,b)]}
function pcChips(m){$('pcQ').innerHTML=[10,20,50,m].filter((v,i,a)=>v>0&&v<=m&&a.indexOf(v)===i).map(v=>`<button class="ghost" type="button" data-v="${v}">${v===m?'Hết':v}</button>`).join('');$('pcQ').querySelectorAll('button').forEach(b=>b.onclick=()=>$('pcN').value=b.dataset.v)}
function pcSync(){const n=prCur.qs.length,rg=$('pcS').value==='range';$('pcRg').style.display=rg?'':'none';let m=n;const ew=$('pcS').value==='exwrong'?prExN():0;if(ew)m=ew;if(rg){const[a,b]=pcRange();$('pcA').value=a;$('pcB').value=b;m=b-a+1;$('pcI').textContent=`Ngân hàng có ${n} câu · đang chọn câu ${a} → ${b} (${m} câu).`}else $('pcI').textContent=ew?`Ngân hàng có ${n} câu · bạn làm sai ${ew} câu trong số này ở kỳ thi.`:`Ngân hàng có ${n} câu.`;$('pcN').max=m;$('pcN').value=m;pcChips(m)}
function prCfg(){const{p,qs}=prCur,n=qs.length,s=prHist(p.id),w=s?qs.filter(q=>s.wrong.includes(q.id)).length:0,ew=prExN();$('pcT').textContent=p.title;$('pcM').value=Math.max(1,Math.ceil(n*.75));$('pcS').innerHTML=`<option value="all">Toàn bộ ${n} câu</option><option value="range">Một đoạn: từ câu … đến câu …</option>${w?`<option value="wrong">Chỉ câu sai lần trước (${w})</option>`:''}${ew?`<option value="exwrong">Ôn lại các câu sai ở kỳ thi (${ew})</option>`:''}`;$('pcA').min=$('pcB').min=1;$('pcA').max=$('pcB').max=n;$('pcA').value=1;$('pcB').value=n;$('pcMw').style.display='none';$('pcT2').value='0';pcSync();$('pcModal').classList.add('show');setTimeout(()=>{try{window.qmTourRun&&qmTourRun('pc')}catch(e){}},350)}
$('pcS').onchange=pcSync;$('pcA').onchange=$('pcB').onchange=pcSync;
$('pcT2').onchange=()=>$('pcMw').style.display=$('pcT2').value==='1'?'block':'none';
$('pcGo').onclick=()=>{$('pcModal').classList.remove('show');const rg=$('pcS').value==='range',[ra,rb]=pcRange();prStart({scope:$('pcS').value,from:rg?ra:1,to:rg?rb:prCur.qs.length,n:+$('pcN').value||0,order:$('pcO').value,fb:$('pcF').value,tm:$('pcT2').value==='1'?Math.max(1,+$('pcM').value||1):0,shuf:$('pcX').checked})};
function prStart(c){const{p,qs}=prCur,s=prHist(p.id);let pool=qs.slice();if(c.scope==='wrong')pool=pool.filter(q=>s&&s.wrong.includes(q.id));if(c.scope==='exwrong')pool=pool.filter(q=>s&&s.exWrong&&s.exWrong.includes(q.id));if(c.scope==='range')pool=pool.filter(q=>q.no>=c.from&&q.no<=c.to);if(c.order==='rand')for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}pool=pool.slice(0,Math.min(Math.max(1,c.n||pool.length),pool.length));
 pool=pool.map(q=>{const pm=q.options.map((_,i)=>i);if(c.shuf)for(let i=pm.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pm[i],pm[j]]=[pm[j],pm[i]]}return{...q,options:pm.map((o,j)=>({label:L[j],text:q.options[o].text})),answerIndices:q.answerIndices.map(a=>pm.indexOf(a)).sort()}});
 pr={p,cfg:c,qs:pool,ans:{},chk:{},flags:[],idx:0,fb:c.fb,start:Date.now(),endAt:c.tm?Date.now()+c.tm*60000:0,done:0};['landingView','quizView','essayView','examView','pfView'].forEach(i=>$(i).style.display='none');$('prView').style.display='block';$('prRun').style.display='block';$('prRes').style.display='none';$('prH').textContent=p.title;$('prSub').textContent=`${pool.length} câu${c.scope==='range'?` (câu ${c.from}–${c.to})`:''} · ${c.fb==='instant'?'xem đáp án ngay':'xem đáp án khi nộp'}${c.tm?' · '+c.tm+' phút':''}`;scrollTo(0,0);prR();setTimeout(()=>{try{window.qmTourRun&&qmTourRun('prrun')}catch(e){}},400);clearInterval(prT);prClock()}
function prClock(){const f=()=>{if(!pr||pr.done)return clearInterval(prT);const sec=pr.endAt?Math.round((pr.endAt-Date.now())/1000):Math.round((Date.now()-pr.start)/1000),k=$('prClk');k.textContent=(pr.endAt?'Còn ':'Đã ôn ')+mm(sec);k.classList.toggle('low',!!pr.endAt&&sec<60);document.querySelectorAll('#prView .pt-clk').forEach(x=>{x.textContent=k.textContent;x.classList.toggle('low',k.classList.contains('low'))});if(pr.endAt&&sec<=0)prSubmit(true)};f();prT=setInterval(f,1000)}
window.__stPr={
 save(){return pr&&prCur&&!pr.res?{pr,cur:prCur,from:window.__prFrom||null}:null},
 load(o){pr=o.pr;prCur=o.cur;window.__prFrom=o.from;['landingView','quizView','essayView','examView','pfView'].forEach(i=>$(i).style.display='none');$('prView').style.display='block';$('prRun').style.display='block';$('prRes').style.display='none';$('prH').textContent=pr.p.title;$('prSub').textContent=pr.qs.length+' câu · '+(pr.fb==='instant'?'xem đáp án ngay':'xem đáp án khi nộp')+(pr.cfg.tm?' · '+pr.cfg.tm+' phút':'');prR();clearInterval(prT);prClock()}};
const ok=(q,a)=>a.length&&a.slice().sort().join()===q.answerIndices.join();
/* ---- Thanh bo tròn của bài ôn: tô sáng, báo cáo, chú thích, số câu, thời gian ---- */
const PR_FLAG='<svg class="wf" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 1.5v13" fill="none" stroke-width="1.5" stroke-linecap="round"/><path class="cl" d="M3.9 2.3h8.6l-2 2.9 2 2.9H3.9z"/></svg>';
function prPill(r,q){const dn=r.qs.filter(x=>(r.ans[x.id]||[]).length).length,k=$('prClk'),ct=k?k.textContent:'',low=k&&k.classList.contains('low');
 return `<div class="pq-pill"><span class="pt-tools"><button type="button" class="pt-btn" onclick="prReport()" title="Báo cáo lỗi hoặc sai câu hỏi này"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>Báo cáo</button>${qmHl.tools()}</span><span class="pt-sp"></span><span class="pt-lg"><span class="d">Đã làm</span><span class="f">${PR_FLAG}Đánh dấu</span><span class="c">Đang xem</span></span><b class="pt-cnt">${dn}/${r.qs.length} câu</b><b class="pt-clk ${low?'low':''}">${esc(ct)}</b></div>`}
Object.assign(window,{
 prReport(){const r=pr;if(!r)return;const q=r.qs[r.idx],o=document.createElement('div');o.className='modalback show';
  o.innerHTML=`<div class="modal"><h3>Báo cáo câu hỏi</h3><p class="sub">Câu ${r.idx+1}/${r.qs.length}${r.cfg.scope==='range'?' (gốc '+q.no+')':''}: ${esc(String(q.question).slice(0,140))}${String(q.question).length>140?'…':''}</p><label class="field"><span>Lý do</span><select id="rpR"><option>Sai đáp án</option><option>Sai nội dung câu hỏi</option><option>Thiếu hoặc sai phương án</option><option>Lỗi chính tả, lỗi font</option><option>Câu bị trùng</option><option>Khác</option></select></label><label class="field"><span>Mô tả thêm (không bắt buộc)</span><textarea id="rpN" maxlength="1000" rows="4" placeholder="Ví dụ: đáp án đúng phải là B vì…"></textarea></label><p class="small" id="rpM"></p><div class="modalbuttons"><button class="ghost" type="button" id="rpX">Hủy</button><button class="primary" type="button" id="rpS">Gửi báo cáo</button></div></div>`;
  document.body.appendChild(o);const M=o.querySelector('#rpM'),close=()=>o.remove();o.querySelector('#rpX').onclick=close;o.addEventListener('mousedown',e=>{if(e.target===o)close()});
  o.querySelector('#rpS').onclick=async()=>{const bt=o.querySelector('#rpS');bt.disabled=true;M.style.color='';M.textContent='Đang gửi…';
   const row={practice_id:String(r.p.id),practice_title:r.p.title,question_id:String(q.id),question_no:q.no,question_text:q.question,options:q.options.map(x=>({label:x.label,text:x.text})),answer:q.answerIndices.map(i=>({label:q.options[i]&&q.options[i].label,text:q.options[i]&&q.options[i].text})),reason:o.querySelector('#rpR').value,note:o.querySelector('#rpN').value.trim()||null,reporter_name:(typeof me!=='undefined'&&me&&(me.name||me.username))||null};
   const{error}=await sb.from('practice_reports').insert(row);
   if(error){bt.disabled=false;M.style.color='#b3261e';M.textContent=/practice_reports|schema cache|does not exist|relation/.test(error.message)?'Chức năng báo cáo chưa được cài đặt. Hãy báo quản trị viên chạy file bai_on_bao_cao.sql trong Supabase.':error.message;return}
   M.style.color='#16a34a';M.textContent='Đã gửi báo cáo cho quản trị viên. Cảm ơn bạn!';setTimeout(close,1100)}}});
qmHl.attach({root:()=>$('prQ'),ids:()=>(pr&&!pr.done&&$('prView').style.display==='block'&&pr.qs[pr.idx])?{pid:pr.p.id,qid:pr.qs[pr.idx].id}:null,rerender:()=>{if(pr&&!pr.done)prR()}});
function prR(){const r=pr,q=r.qs[r.idx],a=r.ans[q.id]||[],multi=q.answerIndices.length>1,sh=r.fb==='instant'&&r.chk[q.id],lock=!!sh;
 $('prQ').classList.toggle('hlmode',qmHl.on);$('prQ').innerHTML=`<div class="pq-head"><span class="pq-no">Câu ${r.idx+1}<small>/${r.qs.length}</small></span><span class="pq-meta">${r.cfg.scope==='range'?`Câu gốc số ${q.no}`:''}${multi?`${r.cfg.scope==='range'?' · ':''}Chọn ${q.answerIndices.length} đáp án`:(r.cfg.scope==='range'?'':'Chọn 1 đáp án')}</span>${prPill(r,q)}<span class="pq-bar"><i style="width:${Math.round((r.idx+1)/r.qs.length*100)}%"></i></span></div><div class="ex-q" data-hk="q">${qmHl.html(r.p.id,q.id,'q',q.question)}</div><div class="options">${q.options.map((o,j)=>{let c=a.includes(j)?'picked':'';if(sh)c=q.answerIndices.includes(j)?'correct':a.includes(j)?'wrong':'';return`<label class="option ${c}"><input type="${multi?'checkbox':'radio'}" style="display:none" ${lock?'disabled':''} onchange="prPick(${j})"><span class="letter">${o.label}</span><span class="optiontext" data-hk="o${qmHl.key(o.text)}">${qmHl.html(r.p.id,q.id,'o'+qmHl.key(o.text),o.text)}</span></label>`}).join('')}</div>${sh?`<div class="answerhint">${ok(q,a)?'✓ Chính xác.':'✗ Chưa đúng — đáp án: <b>'+q.answerIndices.map(i=>q.options[i].label).join(', ')+'</b>'}${q.explanation?'<br>'+esc(q.explanation):''}</div>`:''}<div class="ex-nav"><button class="ghost" onclick="prGo(-1)" ${r.idx?'':'disabled'}>← Câu trước</button>${r.fb==='instant'&&!sh&&a.length&&multi?'<button class="secondary" onclick="prCheck()">Kiểm tra đáp án</button>':`<button class="ghost ${r.flags.includes(q.id)?'flagged':''}" onclick="prFlag()">${r.flags.includes(q.id)?PR_FLAG+' Bỏ đánh dấu':'Đánh dấu'}</button>`}<button class="primary" onclick="prGo(1)" ${r.idx<r.qs.length-1?'':'disabled'}>Câu sau →</button></div>`;
  $('prPal').innerHTML=`<div class="pal">${r.qs.map((x,i)=>{const fl=r.flags.includes(x.id);return`<button class="pn ${i===r.idx?'cur':''} ${(r.ans[x.id]||[]).length?'done':''} ${fl?'flag':''}" onclick="prJump(${i})" aria-label="Câu ${i+1}${fl?' (đã đánh dấu)':''}">${i+1}${fl?PR_FLAG:''}</button>`}).join('')}</div><button class="primary full" onclick="prSubmit(false)">Nộp bài</button>`}
Object.assign(window,{prPick(j){const r=pr,q=r.qs[r.idx];if(r.chk[q.id])return;let a=r.ans[q.id]||[];if(q.answerIndices.length>1)a=a.includes(j)?a.filter(x=>x!==j):[...a,j];else{a=[j];if(r.fb==='instant')r.chk[q.id]=1}r.ans[q.id]=a;prR()},prCheck(){pr.chk[pr.qs[pr.idx].id]=1;prR()},prGo(d){pr.idx=Math.min(Math.max(0,pr.idx+d),pr.qs.length-1);prR()},prJump(i){pr.idx=i;prR()},prFlag(){const id=pr.qs[pr.idx].id;pr.flags=pr.flags.includes(id)?pr.flags.filter(x=>x!==id):[...pr.flags,id];prR()},prSubmit,prFilter(v){prF=v;prRes()},prRetry(){prCur.qs.forEach(q=>{});const wr=pr.qs.filter(q=>!ok(q,pr.ans[q.id]||[])).map(q=>q.id),o=prCur.qs.filter(q=>wr.includes(q.id));if(!o.length)return;const keep=prCur.qs;prCur.qs=o;prStart({...pr.cfg,scope:'all',n:o.length});prCur.qs=keep},prAgain(){prCfg()}});
let prF='all';
function prSubmit(auto){const r=pr;if(!r||r.done)return;const un=r.qs.filter(q=>!(r.ans[q.id]||[]).length).length;if(!auto&&!confirm(un?`Còn ${un} câu chưa làm. Nộp bài?`:'Nộp bài?'))return;clearInterval(prT);r.done=1;let c=0;const wr=[];r.qs.forEach(q=>ok(q,r.ans[q.id]||[])?c++:wr.push(q.id));r.res={c,total:r.qs.length,un,score:c/r.qs.length*10,secs:Math.round((Math.min(Date.now(),r.endAt||Infinity)-r.start)/1000),auto};const h=prHist(r.p.id)||{n:0,wrong:[]},st=new Set(h.wrong);r.qs.forEach(q=>st.delete(q.id));wr.forEach(i=>st.add(i));try{localStorage.setItem('qm_prh_'+r.p.id,JSON.stringify({n:h.n+1,score:r.res.score,wrong:[...st],exWrong:(h.exWrong||[]).filter(id=>!r.qs.some(q=>q.id===id&&ok(q,r.ans[q.id]||[])))}))}catch(e){}try{dispatchEvent(new CustomEvent('studyt:practice',{detail:{id:r.p.id,title:r.p.title,folder:r.p.folder_id,ok:c,total:r.qs.length,secs:r.res.secs,items:r.qs.filter(q=>(r.ans[q.id]||[]).length).map(q=>{const a=r.ans[q.id],src=(prCur&&prCur.qs.find(x=>x.id===q.id))||q,t=i=>(q.options[i]||{}).text||'';return{id:q.id,q:q.question,ok:ok(q,a),pick:a.map(i=>src.options.findIndex(o=>o.text===t(i))).join(','),wrong:a.map(t).join(' | '),right:q.answerIndices.map(t).join(' | ')}})}}))}catch(e){}prF='all';prRes()}
function prRes(){const r=pr,R=r.res;$('prRun').style.display='none';$('prRes').style.display='block';$('prClk').textContent='';const it=r.qs.map((q,i)=>({q,i,a:r.ans[q.id]||[],ok:ok(q,r.ans[q.id]||[])})).filter(x=>prF==='all'||!x.ok),nw=R.total-R.c;
 $('prRes').innerHTML=`<div class="big-score">${R.score.toFixed(1)}<span style="font-size:22px;color:var(--muted)">/10</span></div><p class="sub">Đúng ${R.c}/${R.total} · sai ${nw-R.un} · bỏ trống ${R.un} · ${mm(R.secs)}${R.auto?' (hết giờ, bài tự nộp)':''}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${nw?`<button class="primary" onclick="prRetry()">Ôn lại ${nw} câu sai/bỏ trống</button>`:''}<button class="secondary" onclick="prAgain()">Ôn lại với tuỳ chọn khác</button><button class="ghost" onclick="prLeave()">Về trang chủ</button></div><div class="sectionhead" style="margin-top:22px"><h3>Xem lại bài</h3><div class="actions"><button class="${prF==='all'?'secondary':'ghost'}" onclick="prFilter('all')">Tất cả</button><button class="${prF==='wrong'?'secondary':'ghost'}" onclick="prFilter('wrong')">Chỉ câu sai/bỏ trống</button></div></div><div class="question-list">${it.map(x=>`<article class="qcard"><div class="qtop"><span class="qnum">Câu ${x.i+1}${r.cfg.scope==='range'?` (gốc ${x.q.no})`:''}</span><div class="qtext">${esc(x.q.question)}</div><span class="qmeta ${x.ok?'ok':'warn'}">${x.ok?'Đúng':x.a.length?'Sai':'Bỏ trống'}</span></div><div class="options">${x.q.options.map((o,j)=>`<div class="option ${x.q.answerIndices.includes(j)?'correct':x.a.includes(j)?'wrong':''}"><span class="letter">${o.label}</span><span class="optiontext">${esc(o.text)}</span></div>`).join('')}</div>${x.q.explanation?`<div class="answerhint">${esc(x.q.explanation)}</div>`:''}</article>`).join('')||'<div class="empty">Không có câu nào để hiển thị.</div>'}</div>`}
/* ---- Tài liệu đọc (trong mục Bài ôn) ---- */
let docs=[],docErr='';
async function loadDocs(){docErr='';try{let{data,error}=await sb.from('study_docs').select('id,title,description,published,publish_at,folder_id,chapter_id,created_at,is_reference').order('created_at',{ascending:true});if(error&&/is_reference/.test(error.message)){({data,error}=await sb.from('study_docs').select('id,title,description,published,publish_at,folder_id,chapter_id,created_at').order('created_at',{ascending:true}))}if(error&&/chapter_id/.test(error.message)){({data,error}=await sb.from('study_docs').select('id,title,description,published,publish_at,folder_id,created_at').order('created_at',{ascending:true}))}if(error&&/publish_at|folder_id/.test(error.message)){({data,error}=await sb.from('study_docs').select('id,title,description,published,created_at').order('created_at',{ascending:true}))}if(error)throw error;docs=(window.natSort?natSort(data||[]):(data||[]))}catch(e){docs=[];docErr=e.message||'lỗi'}}
{const _lp=loadPractices;loadPractices=async function(){await _lp();await loadDocs()}}
{const _rp=renderPr;renderPr=function(){_rp();const g=$('prGrid');if(!g)return;const adm=me&&me.role==='admin';
 if(adm&&docErr&&/study_docs|relation|schema cache|does not exist/.test(docErr))g.insertAdjacentHTML('afterbegin','<div class="warn" style="grid-column:1/-1">Chưa dùng được Tài liệu đọc ('+esc(docErr)+'). Hãy chạy file bai_on_OOP_tai_lieu.sql trong Supabase.</div>');
 const h=docs.map(d=>`<div class="subj" onclick="docOpen('${d.id}')"><h3>${esc(d.title)}</h3><span>Tài liệu đọc${adm?' · '+docSt(d):''}</span><span>${esc(d.description||'')}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();docPub('${d.id}',${!dnVis(d)})">${dnVis(d)?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();docSch('${d.id}')">Hẹn giờ</button> <button class="ghost" onclick="event.stopPropagation();docDel('${d.id}')">Xóa</button></div>`:''}</div>`).join('');
 if(h){const e=g.querySelector('.empty');if(e)e.remove();const w=g.querySelector('.warn');if(w)w.insertAdjacentHTML('afterend',h);else g.insertAdjacentHTML('afterbegin',h)}}}
document.body.insertAdjacentHTML('beforeend','<div id="docView" class="app"><header class="topbar"><div class="brand"><div class="logo">Ô</div><div><h1 id="docH">Tài liệu</h1><p>Tài liệu đọc</p></div></div><div style="display:flex;gap:8px;align-items:center"><button class="nav-home" onclick="goHome()">← Thoát</button></div></header><div class="sd-wrap"><details class="sd-tocbox" id="docTocBox" open><summary>Mục lục</summary><nav class="sd-toc" id="docToc"></nav></details><article class="sd-art" id="docArt"></article></div></div>');
{const _gh=goHome;goHome=function(){if(window.__sdIO){window.__sdIO.disconnect();window.__sdIO=null}$('docView').style.display='none';$('docArt').innerHTML='';_gh()}}
Object.assign(window,{
docBack(){if(window.__sdIO){try{window.__sdIO.disconnect()}catch(e){}window.__sdIO=null}$('docView').style.display='none';$('docArt').innerHTML='';const f=window.__docFrom||{};
 if(f.ch&&(f.ch==='none'||chs.some(c=>c.id===f.ch)))return chOpen(f.ch);
 if(f.pf&&(f.pf==='none'||pfs.some(x=>x.id===f.pf)))return pfOpen(f.pf,'doc');
 goHome();const b=document.querySelector('#homeTabs button[data-p="pr"]');if(b)b.click()},
async docOpen(id){window.__docFrom={ch:$('chView')&&$('chView').style.display==='block'?chCur:null,pf:$('pfView')&&$('pfView').style.display==='block'?pfCur:null};const d=docs.find(x=>x.id===id);if(!d)return;const{data,error}=await sb.from('study_docs').select('content').eq('id',id).single();if(error){alert(error.message);return}
 ['landingView','quizView','essayView','examView','prView','pfView','chView'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});
 $('docView').style.display='block';$('docH').textContent=d.title;const art=$('docArt');art.innerHTML=data.content;
 const hs=[...art.querySelectorAll('h1,h2')];hs.forEach((h,i)=>h.id='sd'+i);
 const toc=$('docToc');toc.innerHTML=hs.map((h,i)=>`<a class="${h.tagName.toLowerCase()}" data-i="${i}">${esc(h.textContent)}</a>`).join('');
 toc.onclick=e=>{const a=e.target.closest('a');if(!a)return;$('sd'+a.dataset.i).scrollIntoView({behavior:'smooth',block:'start'});if(matchMedia('(max-width:900px)').matches)$('docTocBox').open=false};
 $('docTocBox').open=!matchMedia('(max-width:900px)').matches;
 if(window.__sdIO)window.__sdIO.disconnect();
 window.__sdIO=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){toc.querySelectorAll('a.on').forEach(x=>x.classList.remove('on'));const a=toc.querySelector(`a[data-i="${en.target.id.slice(2)}"]`);if(a){a.classList.add('on')}}})},{rootMargin:'-8% 0px -85% 0px'});
 hs.forEach(h=>window.__sdIO.observe(h));scrollTo(0,0)},
async docPub(id,v){const er=await dnUpd(id,{published:v,publish_at:null});if(er)alert(er);await loadDocs();renderHome()},
async docDel(id){if(!confirm('Xóa tài liệu này?'))return;const{error}=await sb.from('study_docs').delete().eq('id',id);if(error)alert(error.message);await loadDocs();renderHome()}});
/* ---- ADMIN: kéo thả file → tài liệu đọc, công bố / hẹn giờ ---- */
const dnVis=d=>!!d.published||!!(d.publish_at&&new Date(d.publish_at)<=new Date());
const dnFmt=t=>new Date(t).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
const docSt=d=>d.published?'<b>đã công bố</b>':d.publish_at?(new Date(d.publish_at)>new Date()?'<b>hẹn công bố '+dnFmt(d.publish_at)+'</b>':'<b>đã công bố (theo hẹn)</b>'):'<b>chưa công bố</b>';
const dnLocal=d=>{const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())};
const dnNeedSql=m=>/\bcollect\b/.test(m||'')?'Chưa có cột Thu bài. Hãy chạy file studyt_supabase.sql (SQL Editor) rồi thử lại.':/chapter_id|study_chapters/.test(m||'')?'Chưa có bảng Chương trong Supabase. Hãy chạy file tai_lieu_chuong.sql (SQL Editor) rồi thử lại.':/publish_at/.test(m||'')?'Chưa có cột hẹn giờ trong Supabase. Hãy chạy file tai_lieu_hen_gio.sql (SQL Editor) rồi thử lại.':(m||'lỗi');
async function dnUpd(id,patch){let r=await sb.from('study_docs').update(patch).eq('id',id);if(r.error&&/publish_at/.test(r.error.message)&&patch.publish_at===null){const p2={...patch};delete p2.publish_at;r=await sb.from('study_docs').update(p2).eq('id',id)}return r.error?dnNeedSql(r.error.message):''}
/* --- chuyển file → HTML --- */
const dnImgType={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',webp:'image/webp',bmp:'image/bmp'};
async function dnDocx(f){const z=await JSZip.loadAsync(f),d=await xmlDom(z,'word/document.xml'),sty={},numFmt={},rel={},img={};
 const sf=z.file('word/styles.xml');if(sf){const sd=new DOMParser().parseFromString(await sf.async('text'),'application/xml');[...sd.getElementsByTagNameNS('*','style')].forEach(s=>{const pp=kid(s,'pPr'),ol=pp&&kid(pp,'outlineLvl'),np=pp&&kid(pp,'numPr');sty[wa(s,'styleId')]={name:(wa(kid(s,'name'),'val')||'').toLowerCase(),ol:ol?+wa(ol,'val'):null,num:np&&kid(np,'numId')?{id:wa(kid(np,'numId'),'val'),il:wa(kid(np,'ilvl'),'val')||'0'}:null}})}
 const nfl=z.file('word/numbering.xml');if(nfl){const nd=new DOMParser().parseFromString(await nfl.async('text'),'application/xml'),abs={},num={};[...nd.getElementsByTagNameNS('*','abstractNum')].forEach(a=>{const lv={};[...a.children].filter(c=>c.localName==='lvl').forEach(l=>lv[wa(l,'ilvl')]=wa(kid(l,'numFmt'),'val'));abs[wa(a,'abstractNumId')]=lv});[...nd.getElementsByTagNameNS('*','num')].forEach(n=>num[wa(n,'numId')]=wa(kid(n,'abstractNumId'),'val'));Object.keys(num).forEach(id=>numFmt[id]=abs[num[id]]||{})}
 const rf=z.file('word/_rels/document.xml.rels');if(rf){const rd=new DOMParser().parseFromString(await rf.async('text'),'application/xml');[...rd.getElementsByTagName('Relationship')].forEach(r=>rel[r.getAttribute('Id')]=r.getAttribute('Target'))}
 for(const[id,t]of Object.entries(rel)){const ext=(t.match(/\.([a-z0-9]+)$/i)||[])[1];if(!ext||!dnImgType[ext.toLowerCase()])continue;const zf=z.file(t.startsWith('/')?t.slice(1):'word/'+t);if(zf)img[id]='data:'+dnImgType[ext.toLowerCase()]+';base64,'+await zf.async('base64')}
 const RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const flag=(rp,n)=>{const e=rp&&kid(rp,n);if(!e)return false;const v=wa(e,'val');return!(v==='0'||v==='false'||v==='none'||v==='off')};
 const inl=(p,plain)=>{let h='';[...p.getElementsByTagNameNS('*','r')].forEach(r=>{const rp=kid(r,'rPr');let s='';[...r.children].forEach(c=>{const ln=c.localName;if(ln==='t')s+=esc(c.textContent);else if(ln==='tab')s+='&nbsp;&nbsp;';else if((ln==='br'||ln==='cr')&&wa(c,'type')!=='page')s+=plain?' ':'<br>';else if(ln==='drawing'&&!plain){const b=c.getElementsByTagNameNS('*','blip')[0],id=b&&b.getAttributeNS(RNS,'embed');if(id&&img[id])s+='</p><figure class="sd-fig"><img src="'+img[id]+'" alt=""></figure><p>'}});
  if(!s)return;if(!plain){const rfn=rp&&kid(rp,'rFonts'),fn=((rfn&&wa(rfn,'ascii'))||'').toLowerCase();if(/consolas|courier|mono/.test(fn)&&!/<figure/.test(s))s='<code>'+s+'</code>';if(flag(rp,'b'))s='<strong>'+s+'</strong>';if(flag(rp,'i'))s='<em>'+s+'</em>';if(flag(rp,'u'))s='<u>'+s+'</u>'}h+=s});return h};
 const lvl=p=>{const pp=kid(p,'pPr'),id=wa(kid(pp,'pStyle'),'val'),s=sty[id]||{},nm=s.name||'',m=nm.match(/^(?:heading|tiêu đề)\s*(\d)/)||(id||'').match(/^Heading(\d)/i);if(m)return+m[1];if(nm==='title')return 1;const ol=pp&&kid(pp,'outlineLvl');if(ol&&+wa(ol,'val')<3)return+wa(ol,'val')+1;if(s.ol!=null&&s.ol<3)return s.ol+1;return 0};
 let out='',list=null,title='';const cl=()=>{if(list){out+='</'+list+'>';list=null}};
 const para=p=>{const L=lvl(p),pp=kid(p,'pPr');if(L){cl();const t=inl(p,true).replace(/\s+/g,' ').trim();if(!t)return;if(!title&&L<=2)title=t;const n=Math.min(L,3);out+='<h'+n+'>'+t+'</h'+n+'>';return}
  const np=pp&&kid(pp,'numPr'),st=sty[wa(kid(pp,'pStyle'),'val')]||{};let num=st.num;if(np&&kid(np,'numId'))num={id:wa(kid(np,'numId'),'val'),il:wa(kid(np,'ilvl'),'val')||'0'};
  let h=inl(p,false);const has=/<img|<figure/.test(h);if(!h.replace(/<[^>]+>|&nbsp;|\s/g,'')&&!has)return;
  if(num&&num.id&&num.id!=='0'){const f=(numFmt[num.id]||{})[num.il],tp=f==='bullet'||f==='none'?'ul':'ol';if(list!==tp){cl();out+='<'+tp+'>';list=tp}out+='<li'+(+num.il?' style="margin-left:'+num.il*18+'px"':'')+'>'+h+'</li>';return}
  cl();const jc=pp&&kid(pp,'jc'),c=jc&&wa(jc,'val')==='center';out+='<p'+(c?' class="ctr"':'')+'>'+h+'</p>';out=out.replace(/<p[^>]*><\/p>/g,'')};
 const tbl=t=>{cl();const rows=[...t.children].filter(c=>c.localName==='tr');if(!rows.length)return;out+='<div class="sd-tw"><table class="sd-table">';rows.forEach((r,ri)=>{const tag=ri===0&&rows.length>1?'th':'td';out+=(ri===0&&tag==='th'?'<thead>':ri===1?'<tbody>':'')+'<tr>';[...r.children].filter(c=>c.localName==='tc').forEach(c=>{const gs=kid(kid(c,'tcPr'),'gridSpan'),cs=gs?+wa(gs,'val'):1;const ps=[...c.children].filter(x=>x.localName==='p').map(x=>inl(x,false)).filter(x=>x.replace(/<[^>]+>|&nbsp;|\s/g,''));out+='<'+tag+(cs>1?' colspan="'+cs+'"':'')+'>'+ps.map(x=>'<p>'+x+'</p>').join('')+'</'+tag+'>'});out+='</tr>'+(ri===0&&tag==='th'?'</thead>':'')});out+=(rows.length>1?'</tbody>':'')+'</table></div>'};
 const walk=ns=>[...ns].forEach(n=>{if(n.localName==='p')para(n);else if(n.localName==='tbl')tbl(n);else if(n.localName==='sdt'){const c=kid(n,'sdtContent');if(c)walk(c.children)}});
 walk(d.getElementsByTagNameNS('*','body')[0].children);cl();return{html:out,title}}
function dnText(t){const out=[];let list=null;const cl=()=>{if(list){out.push('</'+list+'>');list=null}},il=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');let title='';
 t.split(/\r?\n/).forEach(l=>{l=l.replace(/\s+$/,'');if(!l.trim()){cl();return}let m;if(m=l.match(/^(#{1,6})\s+(.*)$/)){cl();const n=Math.min(m[1].length,3);if(!title)title=m[2];out.push('<h'+n+'>'+esc(m[2])+'</h'+n+'>')}else if(m=l.match(/^\s*[-*•]\s+(.*)$/)){if(list!=='ul'){cl();out.push('<ul>');list='ul'}out.push('<li>'+il(m[1])+'</li>')}else if(m=l.match(/^\s*\d+[.)]\s+(.*)$/)){if(list!=='ol'){cl();out.push('<ol>');list='ol'}out.push('<li>'+il(m[1])+'</li>')}else{cl();out.push('<p>'+il(l)+'</p>')}});cl();return{html:out.join(''),title}}
function dnHtml(t){const d=new DOMParser().parseFromString(t,'text/html');d.querySelectorAll('script,style,iframe,object,embed,link,meta,form,noscript,base').forEach(e=>e.remove());d.body.querySelectorAll('*').forEach(e=>{[...e.attributes].forEach(a=>{const n=a.name.toLowerCase();if(/^on/.test(n)||n==='style'||n==='class'||n==='id'||(/^(href|src|xlink:href)$/.test(n)&&/^\s*(javascript|data:text)/i.test(a.value)))e.removeAttribute(a.name)})});d.body.querySelectorAll('table').forEach(tb=>{tb.className='sd-table';const w=d.createElement('div');w.className='sd-tw';tb.replaceWith(w);w.appendChild(tb)});const h=d.body.querySelector('h1,h2');return{html:d.body.innerHTML,title:(h&&h.textContent.trim())||(d.title||'').trim()}}
/* PDF -> tài liệu đọc: dựng từng trang thành ảnh để giữ NGUYÊN định dạng (bảng, cột, hình, công thức...) thay vì rút chữ */
async function dnTextLayer(pg,v,w,h){try{const tc=await pg.getTextContent(),U=pdfjsLib.Util,cx=(window.__dnMc=window.__dnMc||document.createElement('canvas').getContext('2d'));let out='';for(const it of tc.items){const s=it.str;if(!s||!s.trim())continue;const m=U.transform(v.transform,it.transform),fs=Math.hypot(m[2],m[3]);if(!(fs>2)||Math.abs(m[1])>.06*fs)continue;cx.font=fs.toFixed(1)+'px sans-serif';const nat=cx.measureText(s).width||1,k=Math.min(3,Math.max(.3,(it.width*v.scale)/nat));out+='<span style="left:'+(m[4]/w*100).toFixed(2)+'%;top:'+((m[5]-fs*.86)/h*100).toFixed(2)+'%;font-size:'+(fs/w*100).toFixed(3)+'cqw;transform:scaleX('+k.toFixed(3)+')">'+esc(s.replace(/\s+$/,''))+' </span>'}return out?'<div class="sd-tl">'+out+'</div>':''}catch(e){return''}}
async function dnPdf(f){await loadLib('pdf');const CDN='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
 const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer(),cMapUrl:CDN+'cmaps/',cMapPacked:true,standardFontDataUrl:CDN+'standard_fonts/'}).promise,N=pdf.numPages;
 let title='';try{title=((await pdf.getMetadata()).info.Title||'').trim()}catch(e){}
 const heads={};let hasOl=false;
 try{const ol=await pdf.getOutline();if(ol&&ol.length){const walk=async(items,lv)=>{for(const it of items){try{let d=it.dest;if(typeof d==='string')d=await pdf.getDestination(d);if(Array.isArray(d)&&d[0]!=null){const pi=typeof d[0]==='object'?await pdf.getPageIndex(d[0]):d[0],t=(it.title||'').replace(/\s+/g,' ').trim();if(t){(heads[pi]=heads[pi]||[]).push({t,lv});hasOl=true}}}catch(e){}if(it.items&&it.items.length&&lv<1)await walk(it.items,lv+1)}};await walk(ol,0)}}catch(e){}
 const tries=[[1500,.86],[1250,.76],[1000,.66],[800,.56]];let html='';
 for(let t=0;t<tries.length;t++){const[W,Q]=tries[t];const parts=[];let size=0,over=false;
  for(let i=1;i<=N;i++){(window.__dnProg||dnMsg)('Đang dựng trang '+i+'/'+N+(t?' (nén lần '+(t+1)+')':'')+'…');
   const pg=await pdf.getPage(i),v0=pg.getViewport({scale:1}),sc=Math.min(3,Math.max(1,W/v0.width)),v=pg.getViewport({scale:sc}),cv=document.createElement('canvas'),w=Math.floor(v.width),h=Math.floor(v.height);cv.width=w;cv.height=h;
   const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,w,h);
   await pg.render({canvasContext:cx,viewport:v}).promise;const url=cv.toDataURL('image/jpeg',Q);cv.width=cv.height=0;const tl=await dnTextLayer(pg,v,w,h);try{pg.cleanup()}catch(e){}
   size+=url.length+tl.length;if(size>7.6e6&&t<tries.length-1){over=true;break}
   const hh=(heads[i-1]||[]).map(x=>{const n=x.lv?2:1;return'<h'+n+' class="sd-anc">'+esc(x.t)+'</h'+n+'>'}).join('')||(hasOl?'':'<h2 class="sd-anc">Trang '+i+'</h2>');
   parts.push(hh+'<figure class="sd-fig sd-pg"><img src="'+url+'" alt="Trang '+i+'" width="'+w+'" height="'+h+'" decoding="async">'+tl+'</figure>')}
  if(!over){html=parts.join('');break}}
 return{html,title}}
async function dnConvert(f){const ext=(f.name.toLowerCase().match(/\.([a-z0-9]+)$/)||[])[1]||'';let r;
 if(ext==='docx'||ext==='dotx')r=await dnDocx(f);else if(ext==='txt'||ext==='md')r=dnText(await f.text());else if(/^html?$/.test(ext))r=dnHtml(await f.text());else if(ext==='pdf')r=await dnPdf(f);else if(ext==='doc')throw Error('File .doc đời cũ không đọc được — mở bằng Word, Lưu thành .docx rồi kéo lại.');else throw Error('Định dạng .'+ext+' chưa hỗ trợ (dùng .docx, .pdf, .html, .txt, .md).');
 if(!r.html.replace(/<[^>]+>|&nbsp;|\s/g,'').length&&!/<img/.test(r.html))throw Error('Không đọc được nội dung nào trong file (PDF dạng ảnh scan cần chuyển sang chữ trước).');return r}
/* --- hộp thoại thêm tài liệu --- */
document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="dnModal"><div class="modal" style="width:min(900px,96vw);max-height:92vh;overflow:auto"><h3>Thêm tài liệu đọc</h3><div class="drop" id="dnDrop" style="text-align:center"><strong>Kéo thả file tài liệu vào đây</strong><p class="small">Word (.docx), PDF, HTML, TXT, Markdown</p><button class="secondary" type="button" id="dnPick">Chọn file</button><input class="fileinput" type="file" id="dnFile" accept=".docx,.dotx,.pdf,.html,.htm,.txt,.md"></div><p class="small" id="dnMsg"></p><div id="dnForm" style="display:none"><div class="rd-row"><label class="field"><span>Tên tài liệu</span><input id="dnT"></label><label class="field"><span>Mô tả ngắn (không bắt buộc)</span><input id="dnD"></label></div><label class="field"><span>Xem trước (đúng như người học sẽ thấy)</span></label><article class="sd-art" id="dnPrev" style="max-height:42vh;overflow:auto"></article><div class="rd-row" style="margin-top:12px"><label class="field"><span>Công bố</span><select id="dnM"><option value="draft">Chưa công bố (lưu nháp, chỉ admin thấy)</option><option value="now">Công bố ngay</option><option value="sched">Hẹn ngày giờ công bố</option></select></label><label class="field" id="dnTw" style="display:none"><span>Ngày giờ công bố</span><input type="datetime-local" id="dnAt"></label></div></div><div class="modalbuttons"><button class="ghost" type="button" id="dnX">Hủy</button><button class="primary" type="button" id="dnS" disabled>Lưu tài liệu</button></div></div></div><div class="modalback" id="dsModal"><div class="modal"><h3>Hẹn ngày công bố</h3><p class="sub" id="dsI"></p><label class="field"><span>Ngày giờ công bố</span><input type="datetime-local" id="dsT"></label><div class="modalbuttons"><button class="ghost" type="button" id="dsX">Hủy</button><button class="ghost" type="button" id="dsC">Bỏ hẹn giờ</button><button class="primary" type="button" id="dsS">Lưu hẹn giờ</button></div></div></div>');
let dnData=null,dsId=null;
const dnMsg=(t,c)=>{const e=$('dnMsg');e.textContent=t||'';e.style.color=c==='err'?'#b3261e':''};
const dnTomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);d.setHours(8,0,0,0);return dnLocal(d)};
async function dnTake(f){if(!f)return;dnData=null;$('dnS').disabled=true;$('dnForm').style.display='none';dnMsg('Đang đọc file…');try{const r=await dnConvert(f);if(r.html.length>8e6)throw Error('Tài liệu quá nặng (nhiều ảnh lớn). Hãy nén ảnh hoặc tách file.');dnData=r;$('dnT').value=r.title||f.name.replace(/\.\w+$/,'');$('dnD').value='';$('dnPrev').innerHTML=r.html;$('dnForm').style.display='block';$('dnS').disabled=false;dnMsg('Đã đọc “'+f.name+'”. Kiểm tra phần xem trước rồi chọn cách công bố.')}catch(e){dnMsg(e.message||'Không đọc được file.','err')}}
{const dr=$('dnDrop');['dragenter','dragover'].forEach(v=>dr.addEventListener(v,e=>{e.preventDefault();dr.classList.add('drag')}));['dragleave','drop'].forEach(v=>dr.addEventListener(v,e=>{e.preventDefault();dr.classList.remove('drag')}));dr.addEventListener('drop',e=>dnTake(e.dataTransfer.files[0]));
 $('dnPick').onclick=()=>$('dnFile').click();$('dnFile').onchange=e=>{const f=e.target.files[0];e.target.value='';dnTake(f)};
 $('dnM').onchange=()=>{const s=$('dnM').value==='sched';$('dnTw').style.display=s?'':'none';if(s&&!$('dnAt').value)$('dnAt').value=dnTomorrow()};
 $('dnX').onclick=()=>$('dnModal').classList.remove('show');
 $('dnS').onclick=async()=>{if(!dnData)return;const title=$('dnT').value.trim();if(!title){dnMsg('Hãy nhập tên tài liệu.','err');return}const m=$('dnM').value,row={title,description:$('dnD').value.trim()||null,content:dnData.html,published:m==='now'};
  if(m==='sched'){const v=$('dnAt').value;if(!v||isNaN(new Date(v))){dnMsg('Hãy chọn ngày giờ công bố.','err');return}if(new Date(v)<=new Date()){dnMsg('Ngày giờ hẹn phải ở tương lai. Muốn hiện ngay thì chọn “Công bố ngay”.','err');return}row.publish_at=new Date(v).toISOString()}
  $('dnS').disabled=true;dnMsg('Đang lưu…');if(window.__dnRef)row.is_reference=true;if(window.__dnF)row.folder_id=window.__dnF;if(window.__dnC)row.chapter_id=window.__dnC;if($('dnCol')&&$('dnCol').checked)row.collect=true;const{error}=await sb.from('study_docs').insert(row);if(error){dnMsg('Lỗi: '+dnNeedSql(error.message),'err');$('dnS').disabled=false;return}
  $('dnModal').classList.remove('show');await loadDocs();renderHome();if($('pfView')?.style.display==='block')pfRender();try{homeNote(m==='now'?`Đã đăng tài liệu “${title}”.`:m==='sched'?`Đã lưu tài liệu “${title}”, sẽ công bố lúc ${dnFmt(row.publish_at)}.`:`Đã lưu tài liệu “${title}” ở trạng thái chưa công bố.`)}catch(e){}}}
{$('dsX').onclick=()=>$('dsModal').classList.remove('show');
 $('dsS').onclick=async()=>{const v=$('dsT').value;if(!v||isNaN(new Date(v))){alert('Hãy chọn ngày giờ công bố.');return}if(new Date(v)<=new Date()){alert('Ngày giờ hẹn phải ở tương lai.');return}const er=await dnUpd(dsId,{published:false,publish_at:new Date(v).toISOString()});if(er){alert(er);return}$('dsModal').classList.remove('show');await loadDocs();renderHome()};
 $('dsC').onclick=async()=>{const er=await dnUpd(dsId,{publish_at:null});if(er){alert(er);return}$('dsModal').classList.remove('show');await loadDocs();renderHome()}}
Object.assign(window,{__dnConvert:dnConvert,__rPdf:rPdf,__rHtml:rHtml,dnOpen(reference=false){window.__dnRef=reference===true;const heading=$('dnModal').querySelector('h2,h3');if(heading)heading.textContent=window.__dnRef?'Thêm đề tham khảo':'Thêm tài liệu đọc';dnData=null;$('dnForm').style.display='none';$('dnS').disabled=true;$('dnM').value='draft';$('dnTw').style.display='none';$('dnAt').value='';dnMsg('');$('dnModal').classList.add('show')},
 docSch(id){const d=docs.find(x=>x.id===id);if(!d)return;dsId=id;const fut=d.publish_at&&new Date(d.publish_at)>new Date();$('dsI').textContent=d.title+(fut?' · đang hẹn '+dnFmt(d.publish_at):'');$('dsT').value=fut?dnLocal(new Date(d.publish_at)):dnTomorrow();$('dsC').style.display=d.publish_at?'':'none';$('dsModal').classList.add('show')}});
/* ---- BÀI ÔN dạng thư mục: admin tạo bài ôn trống → bấm vào để thêm bộ câu hỏi / tài liệu đọc ---- */
let pfs=[],pfErr='',pfCur=null;
async function loadFolders(){pfErr='';try{const{data,error}=await sb.from('study_folders').select('*').order('created_at',{ascending:false});if(error)throw error;pfs=data||[]}catch(e){pfs=[];pfErr=e.message||'lỗi'}}
{const _lp=loadPractices;loadPractices=async function(){await _lp();await loadFolders()}}
const prTile=(p,adm)=>{const s=prHist(p.id);return `<div class="subj" onclick="prOpen('${p.id}')"><h3>${esc(p.title)}</h3><span>Bộ câu hỏi · ${p.num_questions} câu${adm&&!p.published?' · <b>chưa công bố</b>':''}</span><span>${s&&s.n?`Lần ôn gần nhất ${(+s.score).toFixed(1)}/10 · đã ôn ${s.n} lần`:'Chưa ôn lần nào'}${s&&s.wrong&&s.wrong.length?` · <b>${s.wrong.length} câu sai cần ôn</b>`:''}${s&&s.exWrong&&s.exWrong.length?` · <b>${s.exWrong.length} câu sai ở kỳ thi cần ôn</b>`:''}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();prPub('${p.id}',${!p.published})">${p.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();prDel('${p.id}')">Xóa</button></div>`:''}</div>`};
const dcTile=(d,adm)=>`<div class="subj" onclick="docOpen('${d.id}')"><h3>${esc(d.title)}</h3><span>Tài liệu đọc${adm?' · '+docSt(d):''}</span><span>${esc(d.description||'')}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();docPub('${d.id}',${!dnVis(d)})">${dnVis(d)?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();docSch('${d.id}')">Hẹn giờ</button> <button class="ghost" onclick="event.stopPropagation();docDel('${d.id}')">Xóa</button></div>`:''}</div>`;
const pfNum=(f,adm)=>{const np=prs.filter(p=>p.folder_id===f.id&&(adm||p.published)).length,cs=chs.filter(c=>c.folder_id===f.id&&(adm||c.published));
 const nd=cs.reduce((n,c)=>n+chNd(c.id,adm),0)+docs.filter(d=>!d.is_reference&&!d.chapter_id&&d.folder_id===f.id&&(adm||dnVis(d))).length;return[np,cs.length,nd]};
const pfCard=(f,adm)=>{const[np,nc,nd]=pfNum(f,adm);
 return `<div class="subj" onclick="pfOpen('${f.id}','quiz')"><h3>${esc(f.title)}</h3><span>${np} bộ trắc nghiệm · ${nc} chương · ${nd} tài liệu đọc</span><span>${esc(f.description||'')}${adm&&!f.published?' <b>· chưa công bố</b>':''}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();pfPub('${f.id}',${!f.published})">${f.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();pfRename('${f.id}')">Đổi tên</button> <button class="ghost" onclick="event.stopPropagation();pfDel('${f.id}')">Xóa</button></div>`:''}</div>`};
renderPr=function(){const g=$('prGrid');if(!g)return;const adm=me&&me.role==='admin';let h='';const m=pfErr||prErr;
 if(adm&&m&&/study_folders|folder_id|relation|schema cache|does not exist/.test(m))h+='<div class="warn" style="grid-column:1/-1">Chưa dùng được thư mục Bài ôn ('+esc(m)+'). Hãy chạy file bai_on_thu_muc_xep_hang.sql trong Supabase.</div>';
 h+=pfs.map(f=>pfCard(f,adm)).join('');
 const op=prs.filter(p=>!p.folder_id),od=docs.filter(d=>!d.folder_id);
 h+=op.map(p=>prTile(p,adm)).join('')+od.map(d=>dcTile(d,adm)).join('');
 if(adm)h+='<button class="subj add" onclick="pfNew()">+ Tạo bài ôn</button>';
 else if(!pfs.length&&!op.length&&!od.length)h='<div class="empty" style="grid-column:1/-1">Chưa có bài ôn nào được công bố.</div>';
 g.innerHTML=h};
document.body.insertAdjacentHTML('beforeend','<div id="pfView" class="app" style="display:none"><header class="topbar"><div class="brand"><div class="logo">Ô</div><div><h1 id="pfH"></h1><p id="pfSub"></p></div></div><div class="homebar"><button class="nav-home" onclick="goHome()">← Về trang chủ</button></div></header><div id="pfBody"></div></div><div class="modalback" id="pfModal"><div class="modal"><h3>Tạo môn học mới</h3><p class="sub">Đặt tên môn học. Sau đó bấm vào môn học để thêm bộ câu hỏi trắc nghiệm và tài liệu đọc (theo chương).</p><label class="field"><span>Tên môn học</span><input id="pfT" maxlength="120" placeholder="Ví dụ: Lập trình hướng đối tượng"></label><label class="field"><span>Mô tả ngắn (không bắt buộc)</span><input id="pfD" maxlength="200"></label><p class="small" id="pfMsg" style="color:#b3261e"></p><div class="modalbuttons"><button class="ghost" type="button" id="pfX">Hủy</button><button class="primary" type="button" id="pfS">Tạo môn học</button></div></div></div>');
let pfTab='quiz';
const pfAddBtn=(html,b)=>{const i=html.lastIndexOf('</div></div>');return i<0?html:html.slice(0,i)+' '+b+html.slice(i)};
function pfRender(){const none=pfCur==='none';const f=none?{id:'none',title:'Chưa phân môn',published:true}:pfs.find(x=>x.id===pfCur);if(!f){goHome();return}const adm=me&&me.role==='admin';
 $('pfH').textContent=f.title;$('pfSub').textContent=none?'Nội dung cũ chưa thuộc môn học nào':(adm&&!f.published?'Chưa công bố · chỉ admin thấy':(f.description||'Môn học'));
 const inF=x=>none?!x.folder_id:x.folder_id===f.id;
 const ps=prs.filter(p=>inF(p)&&(adm||p.published)),cs=chs.filter(c=>inF(c)&&(adm||c.published)),ls=docs.filter(d=>!d.is_reference&&!d.chapter_id&&inF(d)&&(adm||dnVis(d)));
 const nd=cs.reduce((n,c)=>n+chNd(c.id,adm),0)+ls.length;let h='';
 if(adm&&!none)h+=`<div class="pf-bar"><button class="${f.published?'ghost':'primary'}" onclick="pfPub('${f.id}',${!f.published})">${f.published?'Ẩn môn học này':'Công bố môn học này'}</button><button class="ghost" onclick="pfRename('${f.id}')">Đổi tên</button></div>`;
 if(none&&adm)h+='<div class="pf-empty">Đây là nội dung cũ chưa thuộc môn học nào. Bấm <b>Chuyển môn</b> trên từng mục để xếp vào môn học.</div>';
 h+=`<div class="pr-cats"><button class="${pfTab==='quiz'?'on':''}" onclick="pfSetTab('quiz')">Trắc nghiệm <i>${ps.length}</i></button><button class="${pfTab==='doc'?'on':''}" onclick="pfSetTab('doc')">Tài liệu đọc <i>${nd}</i></button></div>`;
 if(adm&&!none&&!ps.length&&!nd)h+='<div class="pf-empty">Môn học đang trống. Ở tab <b>Trắc nghiệm</b> bấm <b>+ Thêm bộ câu hỏi</b>; ở tab <b>Tài liệu đọc</b> bấm <b>+ Tạo chương</b> rồi upload tài liệu vào chương.</div>';
 const mvP=p=>none&&adm?pfAddBtn(prTile(p,adm),`<button class="ghost" onclick="event.stopPropagation();pfMove('pr','${p.id}')">Chuyển môn</button>`):prTile(p,adm);
 const mvC=c=>none&&adm?pfAddBtn(chCard(c,adm),`<button class="ghost" onclick="event.stopPropagation();pfMove('ch','${c.id}')">Chuyển môn</button>`):chCard(c,adm);
 if(pfTab==='quiz'){
  h+='<div class="subj-grid">'+ps.map(mvP).join('')+(adm&&!none?'<button class="subj add" onclick="pfAddQ()">+ Thêm bộ câu hỏi</button>':'')+'</div>';
  if(!ps.length&&!(adm&&!none))h+='<div class="empty">Chưa có bộ câu hỏi trắc nghiệm nào được công bố.</div>'}
 else{
  h+='<div class="subj-grid">'+cs.map(mvC).join('')+(none&&ls.length?`<div class="subj ch-none" onclick="chOpen('none')"><h3>Tài liệu chưa phân chương</h3><span>${ls.length} tài liệu đọc</span></div>`:ls.map(d=>chDocTile(d,adm)).join(''))+(adm&&!none?'<button class="subj add" onclick="pfAddCh()">+ Tạo chương</button>':'')+'</div>';
  if(!cs.length&&!ls.length&&!(adm&&!none))h+='<div class="empty">Chưa có tài liệu đọc nào được công bố.</div>'}
 $('pfBody').innerHTML=h}
{const _g=goHome;goHome=function(){$('pfView').style.display='none';pfCur=null;_g()}}
{const _r=renderHome;renderHome=function(){_r();if(pfCur&&$('pfView').style.display==='block')pfRender()}}
{$('pfX').onclick=()=>$('pfModal').classList.remove('show');
 $('pfS').onclick=async()=>{const title=$('pfT').value.trim();if(!title){$('pfMsg').textContent='Hãy nhập tên môn học.';return}$('pfS').disabled=true;$('pfMsg').textContent='';
  const{data,error}=await sb.from('study_folders').insert({title,description:$('pfD').value.trim()||null,published:false}).select().single();$('pfS').disabled=false;
  if(error){$('pfMsg').textContent='Lỗi: '+error.message+(/study_folders|schema cache|relation|does not exist/.test(error.message)?' — hãy chạy file bai_on_thu_muc_xep_hang.sql trong Supabase trước.':'');return}
  $('pfModal').classList.remove('show');await loadFolders();renderHome();pfOpen(data.id,'quiz')};
 $('pfT').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('pfS').click()}})}
Object.assign(window,{
 pfOpen(id,tab){pfCur=id;if(tab)pfTab=tab;['landingView','quizView','essayView','examView','prView','docView','chView'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});$('pfView').style.display='block';pfRender();scrollTo(0,0)},
 pfNew(){$('pfT').value='';$('pfD').value='';$('pfMsg').textContent='';$('pfModal').classList.add('show');setTimeout(()=>$('pfT').focus(),50)},
 async pfPub(id,v){const{error}=await sb.from('study_folders').update({published:v}).eq('id',id);if(error)alert(error.message);await loadFolders();renderHome()},
 async pfRename(id){const f=pfs.find(x=>x.id===id);if(!f)return;const t=prompt('Tên mới của môn học:',f.title);if(t===null||!t.trim())return;const{error}=await sb.from('study_folders').update({title:t.trim()}).eq('id',id);if(error)alert(error.message);await loadFolders();renderHome()},
 async pfDel(id){const f=pfs.find(x=>x.id===id);if(!f)return;const[np,nc,nd]=pfNum(f,true);if(!confirm(`Xóa môn học “${f.title}”${np+nc+nd?` cùng ${np} bộ câu hỏi, ${nc} chương và ${nd} tài liệu bên trong`:''}? Không thể hoàn tác.`))return;const{error}=await sb.from('study_folders').delete().eq('id',id);if(error){alert(error.message);return}if(pfCur===id)goHome();await loadPractices();await loadDocs();renderHome()},
 pfSetTab(k){pfTab=k;pfRender()},
 pfAddCh(){window.__chF=pfCur;chNew()},
 async pfMove(kind,id){if(!pfs.length){alert('Hãy tạo môn học trước rồi mới chuyển vào.');return}const v=prompt('Chuyển vào môn học nào? Nhập số:\n'+pfs.map((f,i)=>(i+1)+'. '+f.title).join('\n'));if(v===null)return;const f=pfs[(+v)-1];if(!f){alert('Số không hợp lệ.');return}
  const{error}=await sb.from(kind==='pr'?'practices':'study_chapters').update({folder_id:f.id}).eq('id',id);if(error){alert(error.message);return}await loadPractices();renderHome()},
 pfAddQ(){window.__pf=pfCur;prNew()},
 pfAddDoc(){window.__dnF=pfCur;window.__dnC=null;dnOpen()}});
/* ---- TÀI LIỆU ĐỌC theo CHƯƠNG: tạo chương trước → rồi mới upload tài liệu vào chương đó ---- */
let chs=[],chErr='',chCur=null,prCat='quiz';
async function loadChapters(){chErr='';try{const{data,error}=await sb.from('study_chapters').select('*').order('created_at',{ascending:true});if(error)throw error;chs=(window.natSort?natSort(data||[]):(data||[]))}catch(e){chs=[];chErr=e.message||'lỗi'}}
{const _lc=loadPractices;loadPractices=async function(){await _lc();await loadChapters()}}
const chNd=(id,adm)=>docs.filter(d=>!d.is_reference&&(id==='none'?!d.chapter_id:d.chapter_id===id)&&(adm||dnVis(d))).length;
const chCard=(c,adm)=>`<div class="subj" onclick="chOpen('${c.id}')"><h3>${esc(c.title)}</h3><span>${chNd(c.id,adm)} tài liệu đọc${adm&&!c.published?' · <b>chưa công bố</b>':''}</span><span>${esc(c.description||'')}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();chPub('${c.id}',${!c.published})">${c.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();chRename('${c.id}')">Đổi tên</button> <button class="ghost" onclick="event.stopPropagation();chDel('${c.id}')">Xóa</button></div>`:''}</div>`;
const chDocTile=(d,adm)=>`<div class="subj" onclick="docOpen('${d.id}')"><h3>${esc(d.title)}</h3><span>Tài liệu đọc${adm?' · '+docSt(d):''}</span><span>${esc(d.description||'')}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();docPub('${d.id}',${!dnVis(d)})">${dnVis(d)?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();docSch('${d.id}')">Hẹn giờ</button> <button class="ghost" onclick="event.stopPropagation();docMove('${d.id}')">Chuyển chương</button> <button class="ghost" onclick="event.stopPropagation();docDel('${d.id}')">Xóa</button></div>`:''}</div>`;
renderPr=function(){const g=$('prGrid');if(!g)return;const adm=me&&me.role==='admin';
 const vf=pfs.filter(f=>adm||f.published);
 const oq=prs.filter(p=>!p.folder_id&&(adm||p.published)).length,oc=chs.filter(c=>!c.folder_id&&(adm||c.published)).length,od=docs.filter(d=>!d.is_reference&&!d.chapter_id&&!d.folder_id&&(adm||dnVis(d))).length;
 let h='';const m=pfErr||prErr||chErr;
 if(adm&&m&&/study_folders|folder_id|relation|schema cache|does not exist/.test(m))h+='<div class="warn" style="grid-column:1/-1">Chưa dùng được Môn học ('+esc(m)+'). Hãy chạy file bai_on_thu_muc_xep_hang.sql trong Supabase (SQL Editor).</div>';
 h+=vf.map(f=>pfCard(f,adm)).join('');
 if(oq+oc+od)h+=`<div class="subj ch-none" onclick="pfOpen('none')"><h3>Chưa phân môn</h3><span>${oq} bộ trắc nghiệm · ${oc} chương · ${od} tài liệu lẻ</span><span>${adm?'Nội dung cũ — mở ra rồi dùng “Chuyển môn” để xếp vào môn học.':''}</span></div>`;
 if(adm)h+='<button class="subj add" onclick="pfNew()">+ Tạo môn học</button>';
 else if(!vf.length&&!(oq+oc+od))h+='<div class="empty" style="grid-column:1/-1">Chưa có môn học nào được công bố.</div>';
 g.innerHTML=h};
document.body.insertAdjacentHTML('beforeend','<div id="chView" class="app" style="display:none"><header class="topbar"><div class="brand"><div class="logo">Ô</div><div><h1 id="chH"></h1><p id="chSub"></p></div></div><div class="homebar"><button class="nav-home" id="chBack" style="display:none" onclick="chBackF()">← Về môn học</button><button class="nav-home" onclick="goHome()">← Về trang chủ</button></div></header><div id="chBody"></div></div><div class="modalback" id="chModal"><div class="modal"><h3>Tạo chương mới</h3><p class="sub">Tạo chương trước, sau đó bấm vào chương để upload tài liệu đọc vào chương đó.</p><label class="field"><span>Tên chương</span><input id="chT" maxlength="120" placeholder="Ví dụ: Chương 1 — Giới thiệu"></label><label class="field"><span>Mô tả ngắn (không bắt buộc)</span><input id="chD" maxlength="200"></label><p class="small" id="chMsg" style="color:#b3261e"></p><div class="modalbuttons"><button class="ghost" type="button" id="chX">Hủy</button><button class="primary" type="button" id="chS">Tạo chương</button></div></div></div>');
function chRender(){const adm=me&&me.role==='admin';let c=null,ds;{const cc=chs.find(x=>x.id===chCur);const bk=$('chBack');if(bk){bk.style.display=cc&&cc.folder_id&&pfs.some(f=>f.id===cc.folder_id)?'':'none'}}
 if(chCur==='none'){$('chH').textContent='Tài liệu chưa phân chương';$('chSub').textContent=adm?'Tài liệu cũ chưa thuộc chương nào':'Tài liệu đọc';ds=docs.filter(d=>!d.is_reference&&!d.chapter_id&&(adm||dnVis(d)))}
 else{c=chs.find(x=>x.id===chCur);if(!c){goHome();return}$('chH').textContent=c.title;$('chSub').textContent=adm&&!c.published?'Chưa công bố · chỉ admin thấy':(c.description||'Chương tài liệu đọc');ds=docs.filter(d=>d.chapter_id===c.id&&(adm||dnVis(d)))}
 let h='';
 if(adm&&c){h+=`<div class="pf-bar"><button class="${c.published?'ghost':'primary'}" onclick="chPub('${c.id}',${!c.published})">${c.published?'Ẩn chương này':'Công bố chương này'}</button><button class="ghost" onclick="chRename('${c.id}')">Đổi tên</button></div>`;
  if(!ds.length)h+='<div class="pf-empty">Chương đang trống. Bấm <b>+ Thêm tài liệu đọc</b> để upload file tài liệu vào chương này.</div>'}
 if(ds.length||(adm&&c))h+='<h2 class="home-h">Tài liệu đọc <small>Đọc trực tiếp trên web</small></h2><div class="subj-grid">'+ds.map(d=>chDocTile(d,adm)).join('')+(adm&&c?'<button class="subj add" onclick="chAddDoc()">+ Thêm tài liệu đọc</button>':'')+'</div>';
 else h='<div class="empty">Chương này chưa có tài liệu nào được công bố.</div>';
 $('chBody').innerHTML=h}
{const _g=goHome;goHome=function(){$('chView').style.display='none';chCur=null;_g()}}
{const _r=renderHome;renderHome=function(){_r();if(chCur&&$('chView').style.display==='block')chRender()}}
{$('chX').onclick=()=>{$('chModal').classList.remove('show');window.__chF=null};
 $('chS').onclick=async()=>{const title=$('chT').value.trim();if(!title){$('chMsg').textContent='Hãy nhập tên chương.';return}$('chS').disabled=true;$('chMsg').textContent='';
  const{data,error}=await sb.from('study_chapters').insert({title,description:$('chD').value.trim()||null,published:false,...(window.__chF?{folder_id:window.__chF}:{})}).select().single();$('chS').disabled=false;
  if(error){$('chMsg').textContent='Lỗi: '+error.message+(/study_chapters|folder_id|schema cache|relation|does not exist/.test(error.message)?' — hãy chạy file tai_lieu_chuong.sql rồi bai_on_thu_muc_xep_hang.sql trong Supabase trước.':'');return}
  $('chModal').classList.remove('show');window.__chF=null;await loadChapters();renderHome();chOpen(data.id)};
 $('chT').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('chS').click()}})}
Object.assign(window,{
 prSetCat(k){prCat=k;renderPr()},
 chBackF(){const c=chs.find(x=>x.id===chCur);if(c&&c.folder_id)pfOpen(c.folder_id,'doc');else goHome()},
 chOpen(id){chCur=id;['landingView','quizView','essayView','examView','prView','pfView','docView'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});$('chView').style.display='block';chRender();scrollTo(0,0)},
 chNew(){$('chT').value='';$('chD').value='';$('chMsg').textContent='';$('chModal').classList.add('show');setTimeout(()=>$('chT').focus(),50)},
 async chPub(id,v){const{error}=await sb.from('study_chapters').update({published:v}).eq('id',id);if(error)alert(error.message);await loadChapters();renderHome()},
 async chRename(id){const c=chs.find(x=>x.id===id);if(!c)return;const t=prompt('Tên mới của chương:',c.title);if(t===null||!t.trim())return;const{error}=await sb.from('study_chapters').update({title:t.trim()}).eq('id',id);if(error)alert(error.message);await loadChapters();renderHome()},
 async chDel(id){const c=chs.find(x=>x.id===id);if(!c)return;const nd=docs.filter(d=>d.chapter_id===id).length;if(!confirm(`Xóa chương “${c.title}”${nd?` cùng ${nd} tài liệu bên trong`:''}? Không thể hoàn tác.`))return;const{error}=await sb.from('study_chapters').delete().eq('id',id);if(error){alert(error.message);return}if(chCur===id)goHome();await loadDocs();await loadChapters();renderHome()},
 chAddDoc(){window.__dnF=null;window.__dnC=chCur;dnOpen()},
 async docMove(id){if(!chs.length){alert('Hãy tạo chương trước rồi mới chuyển tài liệu vào.');return}const v=prompt('Chuyển tài liệu vào chương nào? Nhập số:\n'+chs.map((c,i)=>(i+1)+'. '+c.title).join('\n'));if(v===null)return;const c=chs[(+v)-1];if(!c){alert('Số không hợp lệ.');return}const er=await dnUpd(id,{chapter_id:c.id});if(er){alert(er);return}await loadDocs();renderHome()}});

/* ---- BẢNG XẾP HẠNG từng kỳ thi (🥇🥈🥉) ---- */
document.body.insertAdjacentHTML('beforeend','<div class="modalback" id="lbModal"><div class="modal lb-modal"><div class="lb-head"><h3 id="lbT">Bảng xếp hạng</h3><button class="ghost" type="button" id="lbX">Đóng</button></div><p class="sub" id="lbS"></p><div id="lbB"></div></div></div>');
$('lbX').onclick=()=>$('lbModal').classList.remove('show');
const LB_N=['','Hạng nhất','Hạng nhì','Hạng ba'];
const lbDur=r=>{if(r.duration_sec!=null)return +r.duration_sec;if(r.time_spent!=null)return +r.time_spent;if(r.started_at&&r.submitted_at)return(+new Date(r.submitted_at)-+new Date(r.started_at))/1000;return null};
const lbDay=r=>r.submitted_at?new Date(r.submitted_at).toDateString():'';
function lbBest(rows){
 /* mỗi người chỉ giữ 1 dòng: lượt có điểm cao nhất (bằng điểm thì nhiều câu đúng hơn, làm nhanh hơn, nộp sớm hơn) */
 const better=(a,b)=>{const sa=+a.score||0,sb=+b.score||0;if(sa!==sb)return sa>sb;const ca=a.correct==null?-1:+a.correct,cb=b.correct==null?-1:+b.correct;if(ca!==cb)return ca>cb;const da=lbDur(a),db=lbDur(b);if(da!=null&&db!=null&&da!==db)return da<db;return(a.submitted_at?+new Date(a.submitted_at):Infinity)<(b.submitted_at?+new Date(b.submitted_at):Infinity)};
 const m=new Map();(rows||[]).forEach((r,i)=>{if(r.score==null)return;const k=r.user_id!=null?'u'+r.user_id:(r.username?'n'+r.username:(r.full_name?'f'+r.full_name:'i'+i));const c=m.get(k);if(!c||better(r,c))m.set(k,r)});
 return [...m.values()]}
function lbRerank(rows){
 rows=lbBest(rows);
 const key=r=>[-(+r.score||0),-(r.correct==null?-1:+r.correct),lbDur(r)==null?0:lbDur(r),r.submitted_at?+new Date(r.submitted_at):0];
 const cmp=(x,y)=>{const a=key(x),b=key(y);for(let i=0;i<4;i++){if(a[i]!==b[i])return a[i]-b[i]}return 0};
 const sorted=rows.slice().sort(cmp);
 /* chỉ đồng hạng khi điểm, số câu đúng, thời gian làm và ngày làm đều giống hệt */
 sorted.forEach((r,i)=>{r.rank=i?(cmp(sorted[i-1],r)===0&&lbDay(sorted[i-1])===lbDay(r)?sorted[i-1].rank:i+1):1});
 return sorted}
function lbFmtDur(r){const d=lbDur(r);if(d==null)return '';const m=Math.floor(d/60),s=Math.round(d%60);return m+'p'+String(s).padStart(2,'0')+'s'}
function lbTrophy(k){
 const C={1:['#fff6b0','#ffd23f','#e8a100','#b36b00'],2:['#ffffff','#dfe6ee','#a9b6c5','#7b8a9c'],3:['#ffe2c2','#e9a468','#c47a3a','#8a4a1c']}[k];
 const u='lbg'+k;
 return `<svg class="lb-svg" viewBox="0 0 120 130" aria-hidden="true"><defs>
 <linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset=".35" stop-color="${C[1]}"/><stop offset=".7" stop-color="${C[2]}"/><stop offset="1" stop-color="${C[3]}"/></linearGradient>
 <linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C[3]}"/><stop offset=".5" stop-color="${C[1]}"/><stop offset="1" stop-color="${C[3]}"/></linearGradient>
 <radialGradient id="${u}c" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <ellipse class="lb-shadow" cx="60" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.35)"/>
 <path d="M26 22C6 22 6 56 32 62" fill="none" stroke="url(#${u}b)" stroke-width="7" stroke-linecap="round"/>
 <path d="M94 22C114 22 114 56 88 62" fill="none" stroke="url(#${u}b)" stroke-width="7" stroke-linecap="round"/>
 <path d="M28 14H92V44C92 66 78 80 60 82C42 80 28 66 28 44Z" fill="url(#${u}a)" stroke="${C[3]}" stroke-width="2"/>
 <path d="M28 14H92V44C92 66 78 80 60 82C42 80 28 66 28 44Z" fill="url(#${u}c)"/>
 <path class="lb-shine" d="M38 20V44C38 58 46 68 54 72" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>
 <rect x="53" y="80" width="14" height="18" rx="3" fill="url(#${u}b)"/>
 <path d="M38 98H82L88 116H32Z" fill="url(#${u}a)" stroke="${C[3]}" stroke-width="2"/>
 <rect x="30" y="114" width="60" height="9" rx="3" fill="url(#${u}b)" stroke="${C[3]}" stroke-width="1.5"/>
 <circle cx="60" cy="42" r="15" fill="${C[3]}" opacity=".35"/>
 <text x="60" y="50" text-anchor="middle" font-family="Be Vietnam Pro,Segoe UI,Arial,sans-serif" font-weight="900" font-size="24" fill="#fff" stroke="${C[3]}" stroke-width=".8">${k}</text>
 <g class="lb-spark"><path d="M104 12l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#fff"/><path d="M14 80l1.8 4.5 4.5 1.8-4.5 1.8-1.8 4.5-1.8-4.5-4.5-1.8 4.5-1.8z" fill="#fff"/></g></svg>`}
async function lbOpen(id){const e=exams.find(x=>x.id===id);$('lbT').textContent='🏆 Bảng xếp hạng · '+(e?e.title:'');$('lbS').textContent='';$('lbB').innerHTML='<p class="small">Đang tải…</p>';$('lbModal').classList.add('show');
 const{data,error}=await sb.rpc('exam_leaderboard',{p_exam:id});
 if(error){$('lbB').innerHTML='<p class="small" style="color:#b3261e">'+esc(error.message)+(/exam_leaderboard|schema cache|does not exist/.test(error.message)?'<br>Hãy chạy file bai_on_thu_muc_xep_hang.sql trong Supabase (SQL Editor) rồi thử lại.':'')+'</p>';return}
 try{await window.qmPriv.load()}catch(e){}const rows=lbRerank(data||[]);if(!rows.length){$('lbB').innerHTML='<div class="empty">Chưa có ai nộp bài trong kỳ thi này.</div>';return}
 const mine=rows.find(r=>r.is_me);$('lbS').textContent=`${rows.length} người đã thi · tính điểm cao nhất của mỗi người${mine?` · Hạng của bạn: ${mine.rank}`:''}`;
 const nm=r=>esc(window.qmPriv?qmPriv.mask(r):(r.full_name||'Ẩn danh'));
 const card=r=>`<div class="lb-card r${r.rank}">${lbTrophy(r.rank)}<div class="lb-n">${nm(r)}${r.is_me?' <small>(Bạn)</small>':''}</div><div class="lb-sc">${(+r.score).toFixed(1)}</div><div class="lb-rk">${LB_N[r.rank]}${lbFmtDur(r)?' · '+lbFmtDur(r):''}</div></div>`;
 const top=k=>rows.filter(r=>r.rank===k).map(card).join('');
 const g=top(1),sv=top(2),br=top(3);
 const pod=`<div class="lb-podium"><div class="lb-col c2">${sv}</div><div class="lb-col c1">${g}</div><div class="lb-col c3">${br}</div></div>`;
 const medal=r=>r.rank<=3?`<span class="lb-mini r${r.rank}">${r.rank}</span>`:r.rank;
 const row=r=>`<tr class="${r.is_me?'me':''}"><td class="lb-rc">${medal(r)}</td><td>${nm(r)}${r.is_me?' <b>(Bạn)</b>':''}</td><td><b>${(+r.score).toFixed(1)}</b></td><td>${r.correct==null?'—':r.correct+'/'+r.total}</td><td>${lbFmtDur(r)||'—'}</td><td>${r.submitted_at?fmtT(r.submitted_at):''}</td></tr>`;
 let shown=rows.slice(0,100);if(mine&&!shown.includes(mine))shown=shown.concat(mine);
 $('lbB').innerHTML=`${pod}<div class="tbl-wrap"><table class="lb-table"><tr><th>Hạng</th><th>Họ tên</th><th>Điểm</th><th>Đúng</th><th>Thời gian</th><th>Nộp lúc</th></tr>${shown.map(row).join('')}</table></div><p class="small" style="margin-top:8px">Mỗi hạng một người: bằng điểm thì xét số câu đúng, rồi thời gian làm bài, rồi ngày nộp. Chỉ đồng hạng khi tất cả đều giống hệt.${rows.length>100?' Hiển thị 100 người đầu.':''}</p>`}

/* ---- BẢNG PHÂN TÍCH HỌC TẬP ---- */
const DSH={recs:[],tab:'overview',subj:'all'};
const DSH_TABS=[['overview','🏠','Tổng quan'],['scores','📊','Điểm theo môn'],['compare','⇄','So sánh lần thi'],['accuracy','✅','Đúng/sai & thời gian'],['alerts','⚠️','Cảnh báo']];
const dAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const dCol=v=>v>=8?'#16a34a':v>=6.5?'#3b82f6':v>=5?'#f59e0b':'#e5484d';
const dDate=d=>{d=new Date(d);return isNaN(d)?'—':String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()};
const dMS=s=>{if(s==null||isNaN(s))return '—';s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const dPer=r=>r.secs!=null&&r.total?r.secs/r.total:null;
function dGroups(){const m=new Map();DSH.recs.slice().sort((a,b)=>a.at-b.at).forEach(r=>{if(!m.has(r.subj))m.set(r.subj,[]);m.get(r.subj).push(r)});return m}
async function dshLoad(){
 const recs=[];
 (subjects||[]).forEach(s=>{if(s.id==='srv')return;(s.attempts||[]).forEach(a=>recs.push({subj:s.name,at:new Date(a.at),score:+a.score||0,correct:+a.correct||0,total:+a.total||0,secs:a.secs!=null?+a.secs:null}))});
 try{const{data}=await sb.from('attempts').select('*').eq('user_id',me.id);
  (data||[]).filter(a=>a.submitted_at).forEach(a=>{const ex=exams.find(x=>x.id===a.exam_id);
   let secs=null;if(a.started_at)secs=(+new Date(a.submitted_at)-+new Date(a.started_at))/1000;else if(a.started_ms&&a.submitted_ms)secs=(a.submitted_ms-a.started_ms)/1000;else if(a.duration_sec!=null)secs=+a.duration_sec;
   const total=+(a.total??(ex?ex.num_questions:0))||0,score=+a.score||0,correct=a.correct!=null?+a.correct:Math.round(score/10*total);
   recs.push({subj:ex?ex.title:'Kỳ thi',at:new Date(a.submitted_at),score,correct,total,secs:secs!=null&&secs>=0?secs:null})})}catch(e){}
 DSH.recs=recs}
function dAlerts(){const out=[];dGroups().forEach((L,name)=>{const n=L.length,last=L[n-1],prev=n>1?L[n-2]:null,a3=dAvg(L.slice(-3).map(r=>r.score));let bad=false;
  if(last.score<5){bad=true;out.push({lvl:'danger',em:'🚨',subj:name,t:'Điểm thấp',d:`Lần thi gần nhất chỉ ${last.score.toFixed(1)}/10 (${dDate(last.at)}). Cần ôn lại gấp phần kiến thức của môn này.`})}
  else if(last.score<6.5){bad=true;out.push({lvl:'warn',em:'⚠️',subj:name,t:'Điểm dưới mức khá',d:`Lần gần nhất ${last.score.toFixed(1)}/10${n>1?`, trung bình ${Math.min(n,3)} lần gần đây ${a3.toFixed(1)}/10`:''}.`})}
  if(prev){const df=last.score-prev.score;if(df<=-1){bad=true;out.push({lvl:df<=-2?'danger':'warn',em:'📉',subj:name,t:'Tụt điểm so với lần trước',d:`Giảm ${Math.abs(df).toFixed(1)} điểm (từ ${prev.score.toFixed(1)} xuống ${last.score.toFixed(1)}).`})}}
  if(n>=3){const d1=L[n-1].score-L[n-2].score,d2=L[n-2].score-L[n-3].score;if(d1<0&&d2<0){bad=true;out.push({lvl:'warn',em:'📉',subj:name,t:'Giảm liên tiếp 3 lần thi',d:`Điểm đi xuống: ${L.slice(-3).map(r=>r.score.toFixed(1)).join(' → ')}. Phong độ đang tụt dần.`})}}
  const ps=L.map(dPer).filter(v=>v!=null);if(ps.length>=3){const cur=ps[ps.length-1],base=dAvg(ps.slice(0,-1));if(cur>base*1.4&&cur-base>=5){bad=true;out.push({lvl:'warn',em:'🐢',subj:name,t:'Làm bài chậm hơn thường lệ',d:`Mỗi câu mất ${Math.round(cur)} giây, trong khi mức trung bình trước đó là ${Math.round(base)} giây.`})}}
  if(!bad)out.push({lvl:'ok',em:'✅',subj:name,t:'Phong độ ổn định',d:`Lần gần nhất ${last.score.toFixed(1)}/10${n>1?` (${last.score>=prev.score?'giữ hoặc tăng':'giảm nhẹ'} so với lần trước)`:''}.`})});
 const rank={danger:0,warn:1,ok:2};return out.sort((x,y)=>rank[x.lvl]-rank[y.lvl])}
function dBars(items,o={}){const h=o.h||220;return `<div class="dsh-bars">${items.map(it=>`<div class="dsh-col"><span class="dsh-val" style="color:${it.color}">${it.val}</span><div class="dsh-track" style="height:${h}px">${it.v2!=null?`<div class="dsh-fill" style="height:${Math.max(2,it.p1)}%;background:${it.c1||'#3b6fe8'}"></div><div class="dsh-fill" style="height:${Math.max(2,it.p2)}%;background:${it.c2||'#22c55e'}"></div>`:`<div class="dsh-fill" style="height:${Math.max(2,it.p1)}%;background:linear-gradient(180deg,${it.color},${it.color}cc)"></div>`}${o.line!=null?`<div class="dsh-avgline" style="bottom:${o.line}%"></div>`:''}</div><div class="dsh-lab">${it.lab}</div></div>`).join('')}</div>`}
function dDonut(c,w,tot){const R=80,C=2*Math.PI*R,pc=tot?c/tot*C:0,pw=tot?w/tot*C:0;return `<div class="dsh-donut"><svg width="200" height="200" viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(130,140,160,.18)" stroke-width="26"/><circle class="seg" cx="100" cy="100" r="${R}" fill="none" stroke="#2f9bf0" stroke-width="26" stroke-linecap="round" stroke-dasharray="${Math.max(0,pc-4)} ${C}"/><circle class="seg" cx="100" cy="100" r="${R}" fill="none" stroke="#f87171" stroke-width="26" stroke-linecap="round" stroke-dasharray="${Math.max(0,pw-4)} ${C}" stroke-dashoffset="${-pc}"/></svg><div class="c"><b>${tot}</b><span>Tổng số câu</span></div></div>`}
function dRows(){return DSH.subj==='all'?DSH.recs:DSH.recs.filter(r=>r.subj===DSH.subj)}
function dSel(){const names=[...dGroups().keys()];return `<div class="dsh-sel"><button class="${DSH.subj==='all'?'on':''}" onclick="dshSetSubj('all')">Tất cả</button>${names.map((n,i)=>`<button class="${DSH.subj===n?'on':''}" data-i="${i}" onclick="dshSetSubj(${i})">${esc(n)}</button>`).join('')}</div>`}
function dshSetSubj(i){DSH.subj=i==='all'?'all':[...dGroups().keys()][i];dshRender()}
function dshTab(t){DSH.tab=t;dshRender();window.scrollTo({top:0,behavior:'smooth'})}
function dshNav(){const al=dAlerts().filter(a=>a.lvl!=='ok').length;$('dshNav').innerHTML=DSH_TABS.map(t=>`<button class="${DSH.tab===t[0]?'on':''}" onclick="dshTab('${t[0]}')"><span class="ic">${t[1]}</span><span>${t[2]}</span>${t[0]==='alerts'&&al?`<span class="dsh-badge">${al}</span>`:''}</button>`).join('')}
function dTblRows(){const g=dGroups(),rows=DSH.recs.slice().sort((a,b)=>b.at-a.at).slice(0,8);return rows.map(r=>{const L=g.get(r.subj),i=L.indexOf(r),pv=i>0?L[i-1].score:null,pc=pv==null?'<span class="chip eq">N/A</span>':`<span class="chip eq">${pv.toFixed(1)}</span>`;
 return `<tr><td>${esc(r.subj)}</td><td>${r.total}</td><td>${dDate(r.at)}</td><td>${pc}</td><td>${dMS(r.secs)}</td><td><div class="dsh-sbar"><div class="tr"><i style="width:${r.score*10}%;background:${dCol(r.score)}"></i></div><b>${Math.round(r.score*10)}%</b></div></td></tr>`}).join('')}
function dOverview(){const R=DSH.recs,g=dGroups(),last5=R.slice().sort((a,b)=>b.at-a.at).slice(0,5),avg5=dAvg(last5.map(r=>r.score)),tc=R.reduce((s,r)=>s+r.correct,0),tt=R.reduce((s,r)=>s+r.total,0),ps=R.map(dPer).filter(v=>v!=null),al=dAlerts().filter(a=>a.lvl!=='ok');
 let weak=null;g.forEach((L,n)=>{const a=dAvg(L.map(r=>r.score));if(!weak||a<weak.a)weak={n,a}});
 const items=[...g.entries()].map(([n,L])=>{const best=Math.max(...L.map(r=>r.score)),av=dAvg(L.map(r=>r.score));return{lab:esc(n),val:av.toFixed(1),color:dCol(av),v2:1,p1:best*10,p2:av*10}});
 const wrong=tt-tc;
 return `<div class="dsh-row"><div class="dsh-hero"><div><div style="opacity:.9">Điểm TB ${last5.length} lần thi gần nhất</div><div class="big">${Math.round(avg5*10)}%</div><div style="opacity:.85;margin-top:4px">${avg5.toFixed(1)}/10</div></div><button onclick="dshClose()">Luyện ngay →</button></div>
 <div class="dsh-card" style="padding:14px"><div class="dsh-kpis">
 <div class="dsh-kpi k-blue"><div><div class="t">Tỷ lệ đúng</div><div class="v">${tt?Math.round(tc/tt*100):0}%</div></div><div class="d">${weak?'Môn yếu nhất: '+esc(weak.n):'—'}</div></div>
 <div class="dsh-kpi k-green"><div><div class="t">Thời gian TB / câu</div><div class="v">${ps.length?Math.round(dAvg(ps))+'s':'—'}</div></div><div class="d">${ps.length?'Tính trên '+ps.length+' bài có ghi thời gian':'Chưa có dữ liệu thời gian'}</div></div>
 <div class="dsh-kpi ${al.length?'k-red':'k-amber'}"><div><div class="t">${al.length?'Cần chú ý':'Số bài đã thi'}</div><div class="v">${String(al.length?al.length:R.length).padStart(2,'0')}</div></div><div class="d">${al.length?'Cảnh báo đang mở':R.length+' lần thi, '+g.size+' môn'}</div></div>
 </div></div></div>
 <div class="dsh-row2"><div class="dsh-card"><h3>Điểm theo từng môn</h3><div class="dsh-legend"><span><i style="background:#3b6fe8"></i>Điểm cao nhất</span><span><i style="background:#22c55e"></i>Điểm trung bình</span></div><div class="dsh-scroll">${dBars(items)}</div></div>
 <div class="dsh-card"><h3>Tổng kết câu hỏi</h3><p class="sub2">Toàn bộ các lần thi</p><div class="dsh-donutw">${dDonut(tc,wrong,tt)}<div class="dsh-leg"><div><i style="background:#2f9bf0"></i>Đúng<b>${tc} (${tt?Math.round(tc/tt*100):0}%)</b></div><div><i style="background:#f87171"></i>Sai / bỏ trống<b>${wrong} (${tt?Math.round(wrong/tt*100):0}%)</b></div></div></div></div></div>
 <div class="dsh-card"><h3>Kết quả các lần thi gần đây</h3><div class="dsh-scroll"><table class="dsh-tbl"><tr><th>Môn / kỳ thi</th><th>Số câu</th><th>Ngày thi</th><th>Lần trước</th><th>Thời lượng</th><th>Điểm</th></tr>${dTblRows()}</table></div></div>`}
function dScores(){const rows=dRows().slice().sort((a,b)=>a.at-b.at),g=dGroups(),avg=dAvg(rows.map(r=>r.score));
 const per=rows.map((r,i)=>({lab:(DSH.subj==='all'?esc(r.subj)+'<br>':'')+'Lần '+(g.get(r.subj).indexOf(r)+1)+'<br>'+dDate(r.at).slice(0,5),val:r.score.toFixed(1),color:dCol(r.score),p1:r.score*10}));
 const subs=[...g.entries()].map(([n,L])=>({n,av:dAvg(L.map(r=>r.score)),best:Math.max(...L.map(r=>r.score)),last:L[L.length-1].score,k:L.length}));
 return `<div class="dsh-card"><h3>Điểm từng lần thi</h3><p class="sub2">Đường nét đứt là điểm trung bình (${avg.toFixed(1)}/10). Xanh lá ≥ 8 · xanh dương ≥ 6.5 · cam ≥ 5 · đỏ &lt; 5.</p>${dSel()}<div class="dsh-scroll">${rows.length?dBars(per,{line:avg*10}):'<div class="dsh-empty">Chưa có dữ liệu.</div>'}</div></div>
 <div class="dsh-card"><h3>Tổng hợp theo môn</h3><div class="dsh-hb">${subs.map(s=>`<div class="r"><span>${esc(s.n)}</span><div class="tr"><i style="width:${s.av*10}%;background:${dCol(s.av)}"></i></div><b>${s.av.toFixed(1)}</b></div><div style="font-size:12px;color:var(--muted);margin:-8px 0 2px">${s.k} lần thi · cao nhất ${s.best.toFixed(1)} · gần nhất ${s.last.toFixed(1)}</div>`).join('')}</div></div>`}
function dCompare(){const g=dGroups();let h='';g.forEach((L,n)=>{const c=L[L.length-1],p=L.length>1?L[L.length-2]:null,df=p?c.score-p.score:null;
 h+=`<div class="dsh-cmpc"><h4>${esc(n)}</h4>${p?`<div class="dsh-pair"><div class="col"><b>${p.score.toFixed(1)}</b><div class="bar" style="height:${p.score*10*1.1}%;background:rgba(130,140,160,.55)"></div><span class="dsh-lab">Lần trước<br>${dDate(p.at).slice(0,5)}</span></div><div class="col"><b style="color:${dCol(c.score)}">${c.score.toFixed(1)}</b><div class="bar" style="height:${c.score*10*1.1}%;background:linear-gradient(180deg,${dCol(c.score)},${dCol(c.score)}bb)"></div><span class="dsh-lab">Hiện tại<br>${dDate(c.at).slice(0,5)}</span></div></div>
 <div style="text-align:center"><span class="chip ${df>0?'up':df<0?'down':'eq'}">${df>0?'↑ +':df<0?'↓ ':'＝ '}${df.toFixed(1)} điểm</span></div>`:`<div class="dsh-empty" style="padding:30px 0">Mới thi 1 lần (${c.score.toFixed(1)}/10)<br>Thi thêm để so sánh.</div>`}</div>`});
 const both=[...g.values()].filter(L=>L.length>1),up=both.filter(L=>L[L.length-1].score>L[L.length-2].score).length,dn=both.filter(L=>L[L.length-1].score<L[L.length-2].score).length;
 return `<div class="dsh-card"><h3>So sánh lần trước và hiện tại</h3><p class="sub2">${both.length?`${up} môn tăng · ${dn} môn giảm · ${both.length-up-dn} môn giữ nguyên`:'Chưa có môn nào thi từ 2 lần trở lên.'}</p><div class="dsh-cmp">${h||'<div class="dsh-empty">Chưa có dữ liệu.</div>'}</div></div>`}
function dAccuracy(){const rows=dRows(),g=dGroups(),tc=rows.reduce((s,r)=>s+r.correct,0),tt=rows.reduce((s,r)=>s+r.total,0),ps=rows.map(dPer).filter(v=>v!=null),w=tt-tc;
 const acc=[...g.entries()].map(([n,L])=>{const c=L.reduce((s,r)=>s+r.correct,0),t=L.reduce((s,r)=>s+r.total,0),p=t?c/t*100:0;return{n,p,c,t}});
 const tm=[...g.entries()].map(([n,L])=>{const v=L.map(dPer).filter(x=>x!=null);return{n,v:v.length?dAvg(v):null}}),mx=Math.max(1,...tm.map(x=>x.v||0));
 return `<div class="dsh-card"><h3>Tỷ lệ đúng / sai</h3>${dSel()}<div class="dsh-donutw">${dDonut(tc,w,tt)}<div class="dsh-leg"><div><i style="background:#2f9bf0"></i>Đúng<b>${tc} (${tt?Math.round(tc/tt*100):0}%)</b></div><div><i style="background:#f87171"></i>Sai / bỏ trống<b>${w} (${tt?Math.round(w/tt*100):0}%)</b></div><div style="color:var(--muted)">Thời gian TB mỗi câu<b style="color:var(--ink)">${ps.length?Math.round(dAvg(ps))+' giây':'—'}</b></div></div></div></div>
 <div class="dsh-row2"><div class="dsh-card"><h3>Tỷ lệ đúng theo môn</h3><div class="dsh-hb" style="margin-top:12px">${acc.map(a=>`<div class="r"><span>${esc(a.n)}</span><div class="tr"><i style="width:${a.p}%;background:${dCol(a.p/10)}"></i></div><b>${Math.round(a.p)}%</b></div>`).join('')}</div></div>
 <div class="dsh-card"><h3>Thời gian TB mỗi câu</h3><p class="sub2">Càng thấp là làm càng nhanh</p><div class="dsh-hb">${tm.map(a=>`<div class="r"><span>${esc(a.n)}</span><div class="tr"><i style="width:${a.v?a.v/mx*100:0}%;background:#8b5cf6"></i></div><b>${a.v!=null?Math.round(a.v)+'s':'—'}</b></div>`).join('')}</div></div></div>`}
function dAlertsV(){const al=dAlerts(),bad=al.filter(a=>a.lvl!=='ok').length;
 return `<div class="dsh-card"><h3>Cảnh báo học tập</h3><p class="sub2">${bad?`Có ${bad} cảnh báo cần chú ý.`:'Mọi môn đều ổn định, hãy tiếp tục phát huy.'} Quy tắc: điểm lần gần nhất &lt; 5 là nguy cấp, &lt; 6.5 là cảnh báo; giảm từ 1 điểm trở lên so với lần trước, hoặc giảm liên tiếp 3 lần thi, hoặc làm chậm hơn hẳn mọi khi cũng được báo.</p><div style="display:flex;flex-direction:column;gap:10px">${al.map(a=>`<div class="dsh-al ${a.lvl}"><div class="em">${a.em}</div><div><h4>${esc(a.subj)} · ${a.t}</h4><p>${a.d}</p></div></div>`).join('')||'<div class="dsh-empty">Chưa có dữ liệu.</div>'}</div></div>`}
function dshRender(){dshNav();const m=$('dshMain');if(!DSH.recs.length){m.innerHTML='<div class="dsh-card dsh-empty"><div style="font-size:48px">📭</div><h3>Chưa có dữ liệu phân tích</h3><p>Hãy làm ít nhất một bài thi để xem biểu đồ, so sánh điểm và cảnh báo.</p><button class="primary" onclick="dshClose()">Về trang chủ</button></div>';return}
 m.innerHTML=({overview:dOverview,scores:dScores,compare:dCompare,accuracy:dAccuracy,alerts:dAlertsV})[DSH.tab]()}
let HP='home',dshReady=false,dshT=null;
window.dshRefresh=async()=>{if(!$('dshMain')||!document.body.classList.contains('authed'))return;try{await dshLoad();dshRender()}catch(e){}};
const HP_TABS=[['home','🏠','Trang chủ'],['pr','📚','Bài ôn'],['self','📝','Tự ôn từ file'],['exam','🎯','Kỳ thi'],['dash','📊','Phân tích'],['registration','📅','Đăng ký học phần']];
function homeSetup(){const L=$('landingView');if(!L||L.querySelector('.home-tabs'))return;
 const panes={home:document.createElement('div'),exam:document.createElement('div'),pr:document.createElement('div'),self:document.createElement('div'),dash:document.createElement('div')};
 Object.keys(panes).forEach(k=>{panes[k].className='home-pane';panes[k].dataset.pane=k});
 const kids=[...L.children],start=kids.findIndex(e=>e.id==='homeNote')+1;let cur='home';
 kids.slice(start).forEach(e=>{if(e.id==='dashView'||e.classList.contains('home-tabs'))return;if(e.classList&&e.classList.contains('home-h')){const t=e.textContent;cur=/Bảng tin/.test(t)?'home':/[Kk]ỳ thi/.test(t)?'exam':/Bài ôn/.test(t)?'pr':'self'}panes[cur].appendChild(e)});
 L.appendChild(panes.home);L.appendChild(panes.exam);L.appendChild(panes.pr);L.appendChild(panes.self);L.appendChild(panes.dash);
 {const dv=$('dashView');dv.classList.remove('home-pane');delete dv.dataset.pane;panes.dash.appendChild(dv)}
 const bar=document.createElement('nav');bar.className='home-tabs';bar.id='homeTabs';
 bar.innerHTML=HP_TABS.map(t=>`<button type="button" data-p="${t[0]}"><span class="ic">${t[1]}</span><span>${t[2]}</span></button>`).join('');
 bar.querySelectorAll('button[data-p]').forEach(button=>{
  const label=HP_TABS.find(tab=>tab[0]===button.dataset.p)?.[2];
  if(label)button.setAttribute('aria-label',label);
 });
 bar.onclick=e=>{
  const b=e.target.closest('button[data-p]');
  if(!b)return;
  if(b.dataset.p==='registration'){
   if(document.body.classList.contains('ff-restricted'))return;
   const url=new URL('/course-registration/portal.html',location.origin);
   url.searchParams.set('theme',document.documentElement.dataset.theme==='dark'?'dark':'light');
   url.searchParams.set('lang',document.documentElement.lang==='en'?'en':'vi');
   window.location.assign(url.href);
   return;
  }
  if(document.querySelector('#landingView .home-pane[data-pane="'+CSS.escape(b.dataset.p)+'"]'))homePane(b.dataset.p);
 };
 const hd=L.querySelector('header.landing-nav');hd.insertAdjacentElement('afterend',bar);homePane(HP,true)}
async function homePane(p,silent){if(document.body.classList.contains('ff-restricted')&&p!=='dientu')p='dientu';HP=p;document.querySelectorAll('#landingView .home-pane').forEach(e=>e.classList.toggle('on',e.dataset.pane===p));document.querySelectorAll('#homeTabs button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
 if(p==='home'||p==='dash'){DSH.tab='overview';DSH.subj='all';if(window.dshRefresh)window.dshRefresh()}
 if(!silent)window.scrollTo({top:0,behavior:'smooth'})}
const openDash=()=>{$('landingView').style.display='block';homePane('dash')};
const dshClose=()=>homePane('home');
/* ===== NĂM HỌC / ĐỀ THAM KHẢO ===== */
/* ===== Bài ôn: Năm học → Môn học → (Tài liệu đọc: Trắc nghiệm + Tài liệu đọc theo chương) | (Đề tham khảo) ===== */
(function(){
let yrs=[],yrErr='',yrCur=null,pfSec='read';
const isAdm=()=>!!(me&&me.role==='admin');
const yrName=y=>/^\s*năm/i.test(y.title||'')?y.title:'Năm học '+y.title;
const SQLHINT=' — hãy chạy file nam_hoc_de_tham_khao.sql trong Supabase (SQL Editor) trước.';
const needSql=m=>/study_years|year_id|kind|schema cache|relation|does not exist/.test(m||'');
const subjOf=yid=>pfs.filter(f=>yid==='none'?!f.year_id:f.year_id===yid);
const visSubj=(yid,adm)=>subjOf(yid).filter(f=>adm||f.published);
const refsOf=(fid,adm)=>prs.filter(p=>p.folder_id===fid&&p.kind==='ref'&&(adm||p.published));
const quizOf=(fid,adm)=>prs.filter(p=>p.folder_id===fid&&p.kind!=='ref'&&(adm||p.published));
function counts(f,adm){const cs=chs.filter(c=>c.folder_id===f.id&&(adm||c.published));const nd=cs.reduce((n,c)=>n+chNd(c.id,adm),0)+docs.filter(d=>!d.is_reference&&!d.chapter_id&&d.folder_id===f.id&&(adm||dnVis(d))).length;return{q:quizOf(f.id,adm).length,c:cs.length,d:nd,r:refsOf(f.id,adm).length+docs.filter(d=>d.is_reference&&d.folder_id===f.id&&(adm||dnVis(d))).length}}

/* ---------- tải dữ liệu ---------- */
async function loadYears(){yrErr='';try{const{data,error}=await sb.from('study_years').select('*');if(error)throw error;yrs=(data||[]).slice().sort((a,b)=>String(b.title).localeCompare(String(a.title),'vi',{numeric:true}))}catch(e){yrs=[];yrErr=e.message||'lỗi'}}
{const _l=loadPractices;loadPractices=async function(){await _l();await loadYears()}}

/* ---------- trang chủ: danh sách năm học ---------- */
const yrCard=(y,adm)=>{const fs=visSubj(y.id,adm);const names=fs.slice(0,3).map(f=>esc(f.title)).join(', ')+(fs.length>3?'…':'');
 return `<div class="subj" onclick="yrOpen('${y.id}')"><h3>${esc(yrName(y))}</h3><span>${fs.length} môn học${adm&&!y.published?' · <b>chưa công bố</b>':''}</span><span>${names}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();yrPub('${y.id}',${!y.published})">${y.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();yrRename('${y.id}')">Đổi tên</button> <button class="ghost" onclick="event.stopPropagation();yrDel('${y.id}')">Xóa</button></div>`:''}</div>`};
renderPr=function(){const g=$('prGrid');if(!g)return;const adm=isAdm();
 document.querySelectorAll('.home-h small').forEach(s=>{if(/Chọn môn học/.test(s.textContent))s.textContent='Chọn năm học'});
 let h='';
 if(adm&&yrErr&&needSql(yrErr))h+='<div class="warn" style="grid-column:1/-1">Chưa dùng được Năm học ('+esc(yrErr)+'). Hãy chạy file nam_hoc_de_tham_khao.sql trong Supabase (SQL Editor).</div>';
 else{const m=pfErr||prErr||chErr;if(adm&&m&&/study_folders|folder_id|relation|schema cache|does not exist/.test(m))h+='<div class="warn" style="grid-column:1/-1">Chưa dùng được Môn học ('+esc(m)+'). Hãy chạy file bai_on_thu_muc_xep_hang.sql trong Supabase (SQL Editor).</div>'}
 const vy=yrs.filter(y=>adm||y.published);h+=vy.map(y=>yrCard(y,adm)).join('');
 const lg=visSubj('none',adm).length;
 if(lg)h+=`<div class="subj ch-none" onclick="yrOpen('none')"><h3>Chưa phân năm học</h3><span>${lg} môn học</span><span>${adm?'Nội dung cũ — mở ra rồi dùng “Chuyển năm” để xếp vào năm học.':''}</span></div>`;
 const oq=prs.filter(p=>!p.folder_id&&(adm||p.published)).length,oc=chs.filter(c=>!c.folder_id&&(adm||c.published)).length,od=docs.filter(d=>!d.is_reference&&!d.chapter_id&&!d.folder_id&&(adm||dnVis(d))).length;
 if(oq+oc+od)h+=`<div class="subj ch-none" onclick="yrToSubj('none')"><h3>Chưa phân môn</h3><span>${oq} bộ trắc nghiệm · ${oc} chương · ${od} tài liệu lẻ</span><span>${adm?'Nội dung cũ — mở ra rồi dùng “Chuyển môn” để xếp vào môn học.':''}</span></div>`;
 if(adm)h+='<button class="subj add" onclick="yrNew()">+ Tạo năm học</button>';
 else if(!vy.length&&!lg&&!(oq+oc+od))h+='<div class="empty" style="grid-column:1/-1">Chưa có năm học nào được công bố.</div>';
 g.innerHTML=h};

/* ---------- trang năm học: danh sách môn ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="yrView" class="app" style="display:none"><header class="topbar"><div class="brand"><div class="logo">Ô</div><div><h1 id="yrH"></h1><p id="yrSub"></p></div></div><div class="homebar"><button class="nav-home" onclick="yrHome()">← Về trang chủ</button></div></header><div id="yrBody"></div></div><div class="modalback" id="yrModal"><div class="modal"><h3>Tạo năm học mới</h3><p class="sub">Nhập năm học (ví dụ 2026-2027). Sau đó bấm vào năm học để tạo các môn học bên trong.</p><label class="field"><span>Năm học</span><input id="yrT" maxlength="40" placeholder="Ví dụ: 2026-2027"></label><p class="small" id="yrMsg" style="color:#b3261e"></p><div class="modalbuttons"><button class="ghost" type="button" id="yrX">Hủy</button><button class="primary" type="button" id="yrS">Tạo năm học</button></div></div></div>');
const subjCard=(f,adm)=>{const c=counts(f,adm);
 return `<div class="subj" onclick="yrToSubj('${f.id}')"><h3>${esc(f.title)}</h3><span>${c.q} trắc nghiệm · ${c.c} chương · ${c.d} tài liệu đọc</span><span>${c.r} đề tham khảo${f.description?' · '+esc(f.description):''}${adm&&!f.published?' <b>· chưa công bố</b>':''}</span>${adm?`<div class="subj-act"><button class="ghost" onclick="event.stopPropagation();pfPub('${f.id}',${!f.published})">${f.published?'Ẩn':'Công bố'}</button> <button class="ghost" onclick="event.stopPropagation();pfRename('${f.id}')">Đổi tên</button> <button class="ghost" onclick="event.stopPropagation();yrMoveSubj('${f.id}')">Chuyển năm</button> <button class="ghost" onclick="event.stopPropagation();pfDel('${f.id}')">Xóa</button></div>`:''}</div>`};
function yrRender(){const adm=isAdm(),none=yrCur==='none';const y=none?{id:'none',title:'Chưa phân năm học',published:true}:yrs.find(x=>x.id===yrCur);if(!y){goHome();return}
 $('yrH').textContent=none?y.title:yrName(y);$('yrSub').textContent=none?'Môn học cũ chưa thuộc năm học nào':(adm&&!y.published?'Chưa công bố · chỉ admin thấy':'Chọn môn học');
 const fs=visSubj(y.id,adm);let h='';
 if(adm&&!none)h+=`<div class="pf-bar"><button class="${y.published?'ghost':'primary'}" onclick="yrPub('${y.id}',${!y.published})">${y.published?'Ẩn năm học này':'Công bố năm học này'}</button><button class="ghost" onclick="yrRename('${y.id}')">Đổi tên</button></div>`;
 if(adm&&none)h+='<div class="pf-empty">Đây là các môn học cũ chưa thuộc năm học nào. Bấm <b>Chuyển năm</b> trên từng môn để xếp vào năm học.</div>';
 else if(adm&&!fs.length)h+='<div class="pf-empty">Năm học đang trống. Bấm <b>+ Tạo môn học</b>, rồi mở môn học để thêm Tài liệu đọc và Đề tham khảo.</div>';
 h+='<div class="subj-grid">'+fs.map(f=>subjCard(f,adm)).join('')+(adm&&!none?'<button class="subj add" onclick="yrAddSubj()">+ Tạo môn học</button>':'')+'</div>';
 if(!fs.length&&!adm)h+='<div class="empty">Chưa có môn học nào được công bố trong năm học này.</div>';
 $('yrBody').innerHTML=h}
{const _g=goHome;goHome=function(){$('yrView').style.display='none';yrCur=null;_g()}}
{const _r=renderHome;renderHome=function(){_r();if(yrCur&&$('yrView').style.display==='block')yrRender()}}

/* ---------- tạo / sửa năm học ---------- */
$('yrX').onclick=()=>$('yrModal').classList.remove('show');
$('yrS').onclick=async()=>{const title=$('yrT').value.trim();if(!title){$('yrMsg').textContent='Hãy nhập năm học.';return}
 if(yrs.some(y=>String(y.title).trim().toLowerCase()===title.toLowerCase())){$('yrMsg').textContent='Năm học này đã có rồi.';return}
 $('yrS').disabled=true;$('yrMsg').textContent='';
 const{data,error}=await sb.from('study_years').insert({title,published:false}).select().single();$('yrS').disabled=false;
 if(error){$('yrMsg').textContent='Lỗi: '+error.message+(needSql(error.message)?SQLHINT:'');return}
 $('yrModal').classList.remove('show');await loadYears();renderHome();yrOpen(data.id)};
$('yrT').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('yrS').click()}});

/* ---------- tạo môn học: gắn vào năm học đang mở ---------- */
{const m=$('pfModal');if(m){const s=m.querySelector('.sub');if(s)s.textContent='Môn học sẽ nằm trong năm học đang mở. Sau đó bấm vào môn học để thêm Tài liệu đọc (trắc nghiệm, tài liệu theo chương) và Đề tham khảo.'}}
{const _x=$('pfX').onclick;$('pfX').onclick=()=>{window.__yrF=null;_x()}}
$('pfS').onclick=async()=>{const title=$('pfT').value.trim();if(!title){$('pfMsg').textContent='Hãy nhập tên môn học.';return}$('pfS').disabled=true;$('pfMsg').textContent='';
 const yid=window.__yrF&&window.__yrF!=='none'?window.__yrF:null;
 const{data,error}=await sb.from('study_folders').insert({title,description:$('pfD').value.trim()||null,published:false,...(yid?{year_id:yid}:{})}).select().single();$('pfS').disabled=false;
 if(error){$('pfMsg').textContent='Lỗi: '+error.message+(/study_folders|schema cache|relation|does not exist|year_id/.test(error.message)?' — hãy chạy file nam_hoc_de_tham_khao.sql (và bai_on_thu_muc_xep_hang.sql) trong Supabase trước.':'');return}
 $('pfModal').classList.remove('show');window.__yrF=null;pfSec='read';await loadFolders();renderHome();pfOpen(data.id,'quiz')};

/* ---------- trang môn học: Tài liệu đọc | Đề tham khảo ---------- */
{const hb=document.querySelector('#pfView .homebar');if(hb)hb.insertAdjacentHTML('afterbegin','<button class="nav-home" id="pfBackY" style="display:none" onclick="pfBackYear()">← Về năm học</button>')}
pfRender=function(){const none=pfCur==='none';const f=none?{id:'none',title:'Chưa phân môn',published:true}:pfs.find(x=>x.id===pfCur);if(!f){goHome();return}const adm=isAdm();
 const y=!none&&f.year_id?yrs.find(x=>x.id===f.year_id):null;
 $('pfH').textContent=f.title;$('pfSub').textContent=none?'Nội dung cũ chưa thuộc môn học nào':(adm&&!f.published?'Chưa công bố · chỉ admin thấy':((y?yrName(y)+' · ':'')+(f.description||'Môn học')));
 const yb=$('pfBackY');if(yb){yb.style.display=none?'none':'';yb.textContent=y?'← Về '+yrName(y):'← Về năm học'}
 const inF=x=>none?!x.folder_id:x.folder_id===f.id;
 const all=prs.filter(p=>inF(p)&&(adm||p.published)),pq=all.filter(p=>p.kind!=='ref'),pRef=all.filter(p=>p.kind==='ref');
 const refFiles=docs.filter(d=>d.is_reference&&inF(d)&&(adm||dnVis(d)));
 const cs=chs.filter(c=>inF(c)&&(adm||c.published)),ls=docs.filter(d=>!d.is_reference&&!d.chapter_id&&inF(d)&&(adm||dnVis(d)));
 const nd=cs.reduce((n,c)=>n+chNd(c.id,adm),0)+ls.length;let h='';
 if(adm&&!none)h+=`<div class="pf-bar"><button class="${f.published?'ghost':'primary'}" onclick="pfPub('${f.id}',${!f.published})">${f.published?'Ẩn môn học này':'Công bố môn học này'}</button><button class="ghost" onclick="pfRename('${f.id}')">Đổi tên</button></div>`;
 if(none&&adm)h+='<div class="pf-empty">Đây là nội dung cũ chưa thuộc môn học nào. Bấm <b>Chuyển môn</b> trên từng mục để xếp vào môn học.</div>';
 if(adm&&!none&&!pq.length&&!nd&&!pRef.length&&!refFiles.length)h+='<div class="pf-empty">Môn học đang trống. Trong <b>Tài liệu đọc</b>: tab <b>Trắc nghiệm</b> để thêm bộ câu hỏi, tab <b>Tài liệu đọc</b> để tạo chương hoặc upload tài liệu. Trong <b>Đề tham khảo</b>: bấm <b>+ Thêm đề tham khảo</b>.</div>';
 const sub=pfSec==='read'?`<div class="pf-sub"><button class="${pfTab==='quiz'?'on':''}" onclick="pfSetTab('quiz')">Trắc nghiệm<i>${pq.length}</i></button><button class="${pfTab==='doc'?'on':''}" onclick="pfSetTab('doc')">Tài liệu<i>${nd}</i></button></div>`:'';
 h+=`<div class="pf-nav"><div class="pf-sec"><button class="${pfSec==='read'?'on':''}" onclick="pfSetSec('read')">Tài liệu đọc<i>${pq.length+nd}</i></button><button class="${pfSec==='ref'?'on':''}" onclick="pfSetSec('ref')">Đề tham khảo<i>${pRef.length+refFiles.length}</i></button></div>${sub}</div>`;
 const mvP=p=>none&&adm?pfAddBtn(prTile(p,adm),`<button class="ghost" onclick="event.stopPropagation();pfMove('pr','${p.id}')">Chuyển môn</button>`):prTile(p,adm);
 const mvC=c=>none&&adm?pfAddBtn(chCard(c,adm),`<button class="ghost" onclick="event.stopPropagation();pfMove('ch','${c.id}')">Chuyển môn</button>`):chCard(c,adm);
 if(pfSec==='ref'){
  const rt=p=>mvP(p).replace('Bộ câu hỏi','Đề tham khảo');
  h+='<div class="subj-grid">'+refFiles.map(d=>chDocTile(d,adm).replace('<span>Tài liệu đọc','<span>Đề tham khảo')).join('')+pRef.map(rt).join('')+(adm&&!none?'<button class="subj add" onclick="pfAddRef()">+ Thêm đề tham khảo</button>':'')+'</div>';
  if(!pRef.length&&!refFiles.length&&!(adm&&!none))h+='<div class="empty">Chưa có đề tham khảo nào được công bố.</div>'}
 else{
  if(pfTab==='quiz'){
   h+='<div class="subj-grid">'+pq.map(mvP).join('')+(adm&&!none?'<button class="subj add" onclick="pfAddQ()">+ Thêm bộ câu hỏi</button>':'')+'</div>';
   if(!pq.length&&!(adm&&!none))h+='<div class="empty">Chưa có bộ câu hỏi trắc nghiệm nào được công bố.</div>'}
  else{
   h+='<div class="subj-grid">'+cs.map(mvC).join('')+(none&&ls.length?`<div class="subj ch-none" onclick="chOpen('none')"><h3>Tài liệu chưa phân chương</h3><span>${ls.length} tài liệu đọc</span></div>`:ls.map(d=>chDocTile(d,adm)).join(''))+(adm&&!none?'<button class="subj add" onclick="pfAddCh()">+ Tạo chương</button><button class="subj add" onclick="pfAddDoc()">+ Thêm tài liệu (không chương)</button>':'')+'</div>';
   if(!cs.length&&!ls.length&&!(adm&&!none))h+='<div class="empty">Chưa có tài liệu đọc nào được công bố.</div>'}}
 $('pfBody').innerHTML=h};

/* ---------- đề tham khảo: dùng lại luồng tạo bộ câu hỏi, đánh dấu kind='ref' ---------- */
{const _k=kindUI;kindUI=function(){_k();if(setupKind==='practice'&&window.__pkRef){$('exSetup').querySelector('h3').textContent='Thêm đề tham khảo';$('exName').previousElementSibling.textContent='Tên đề';$('examSub').textContent='Thêm đề tham khảo';$('exDone').textContent='Đăng đề'}}}
mkPractice=async function(){const ref=!!window.__pkRef,what=ref?'đề tham khảo':'bộ câu hỏi';const title=$('exName').value.trim();if(!title){exNote('Hãy nhập tên '+(ref?'đề':'bài ôn')+'.','error');return}
 const rows=allQ().filter(usable).map((q,i)=>({body:q.question,options:q.options.map(o=>({label:o.label,text:o.text})),answer:q.answerIndices,explanation:q.explanation||'',ord:i}));if(!rows.length){exNote('Chưa có câu nào dùng được.','error');return}
 $('exDone').disabled=true;exNote('Đang tải lên…','info');
 try{const{data:p,error}=await sb.from('practices').insert({title,num_questions:rows.length,published:$('exPub').checked,...(window.__pf?{folder_id:window.__pf}:{}),...(ref?{kind:'ref'}:{})}).select().single();if(error)throw error;
  for(let i=0;i<rows.length;i+=300){const{error:e2}=await sb.from('practice_questions').insert(rows.slice(i,i+300).map(r=>({...r,practice_id:p.id})));if(e2){await sb.from('practices').delete().eq('id',p.id);throw e2}}
  await loadPractices();const _pf=window.__pf;window.__pf=null;window.__pkRef=0;goHome();homeNote(`Đã tạo ${what} “${title}” với ${rows.length} câu.`);if(_pf&&pfs.some(x=>x.id===_pf))pfOpen(_pf,'quiz')}
 catch(e){exNote('Lỗi: '+e.message+(/relation|does not exist|schema cache|kind/.test(e.message)?' — hãy chạy file nam_hoc_de_tham_khao.sql (và bai_on.sql) trong Supabase (SQL Editor) trước.':''),'error');$('exDone').disabled=false}};

/* ---------- hàm gọi từ giao diện ---------- */
{const _po=window.pfOpen;window.pfOpen=function(id,tab){if(tab==='doc')pfSec='read';$('yrView').style.display='none';return _po(id,tab)}}
Object.assign(window,{
 yrOpen(id){yrCur=id;pfCur=null;['landingView','quizView','essayView','examView','prView','pfView','docView','chView'].forEach(i=>{const e=$(i);if(e)e.style.display='none'});$('yrView').style.display='block';yrRender();scrollTo(0,0)},
 yrHome(){goHome();const b=document.querySelector('#homeTabs button[data-p="pr"]');if(b)b.click()},
 yrToSubj(id){pfSec='read';pfOpen(id,'quiz')},
 pfBackYear(){const f=pfs.find(x=>x.id===pfCur);yrOpen(f&&f.year_id&&yrs.some(y=>y.id===f.year_id)?f.year_id:'none')},
 pfSetSec(k){pfSec=k;pfRender()},
 pfAddQ(){window.__pkRef=0;window.__pf=pfCur;prNew()},
 pfAddRef(){window.__dnF=pfCur;window.__dnC=null;dnOpen(true)},
 yrNew(){$('yrT').value='';$('yrMsg').textContent='';$('yrModal').classList.add('show');setTimeout(()=>$('yrT').focus(),50)},
 yrAddSubj(){window.__yrF=yrCur;pfNew()},
 async yrPub(id,v){const{error}=await sb.from('study_years').update({published:v}).eq('id',id);if(error)alert(error.message);await loadYears();renderHome()},
 async yrRename(id){const y=yrs.find(x=>x.id===id);if(!y)return;const t=prompt('Tên mới của năm học (ví dụ 2026-2027):',y.title);if(t===null||!t.trim())return;const{error}=await sb.from('study_years').update({title:t.trim()}).eq('id',id);if(error)alert(error.message);await loadYears();renderHome()},
 async yrDel(id){const y=yrs.find(x=>x.id===id);if(!y)return;const n=subjOf(id).length;if(!confirm(`Xóa ${yrName(y)}${n?` cùng ${n} môn học và toàn bộ nội dung bên trong`:''}? Không thể hoàn tác.`))return;const{error}=await sb.from('study_years').delete().eq('id',id);if(error){alert(error.message);return}if(yrCur===id)goHome();await loadPractices();renderHome()},
 async yrMoveSubj(id){if(!yrs.length){alert('Hãy tạo năm học trước rồi mới chuyển môn học vào.');return}const v=prompt('Chuyển môn học vào năm học nào? Nhập số:\n'+yrs.map((y,i)=>(i+1)+'. '+yrName(y)).join('\n'));if(v===null)return;const y=yrs[(+v)-1];if(!y){alert('Số không hợp lệ.');return}const{error}=await sb.from('study_folders').update({year_id:y.id}).eq('id',id);if(error){alert(error.message+(needSql(error.message)?SQLHINT:''));return}await loadFolders();renderHome()}
});
/* v91 · cầu nối cho tab Trực quan (studyt-visuals.js) */
{const _r=pfRender;pfRender=function(){const v=pfTab==='visual';if(v)pfTab='quiz';try{_r.apply(this,arguments)}finally{if(v)pfTab='visual'}try{window.tqDecorate&&window.tqDecorate()}catch(e){console.warn('[truc-quan]',e)}};
const _l=loadPractices;loadPractices=async function(){const r=await _l.apply(this,arguments);try{window.tqLoad&&await window.tqLoad()}catch(e){}return r};
/* v98: nhớ chỗ đang xem để tải lại trang là về đúng chỗ đó */
{let docId='';const _d=window.docOpen;window.docOpen=function(id){docId=id;return _d.apply(this,arguments)};
const on=i=>{const e=$(i);return !!e&&e.style.display!=='none'&&e.getClientRects().length>0};
window.__stDeep={
 now(){
  if(on('prView')){const o=window.__stPr.save();if(o)return{k:'pr',o}}
  if(on('docView')&&docId)return{k:'doc',id:docId,from:window.__docFrom||null};
  if(on('chView')&&chCur)return{k:'ch',id:chCur,pf:pfCur};
  if(on('pfView')&&pfCur)return{k:'pf',id:pfCur,tab:pfTab,sec:pfSec};
  if(on('yrView')&&yrCur)return{k:'yr',id:yrCur};
  if(on('quizView'))return{k:'mode',id:'quiz'};
  if(on('essayView'))return{k:'mode',id:'essay'};
  return null},
 ready(w){return w.k==='pr'||w.k==='mode'||(w.k==='yr'?w.id==='none'||yrs.some(y=>y.id===w.id):w.k==='pf'?w.id==='none'||pfs.some(f=>f.id===w.id):w.k==='ch'?w.id==='none'||chs.some(c=>c.id===w.id):docs.some(d=>d.id===w.id))},
 open(w){
  if(w.k==='pr')return window.__stPr.load(w.o);
  if(w.k==='mode')return openMode(w.id);
  if(w.k==='yr')return window.yrOpen(w.id);
  if(w.k==='pf'){window.pfOpen(w.id,w.tab);if(w.sec==='ref')window.pfSetSec('ref');return}
  if(w.k==='ch'){pfCur=w.pf||null;return window.chOpen(w.id)}
  if(w.k==='doc'){const p=window.docOpen(w.id);if(w.from)window.__docFrom=w.from;return p}}}}
window.__pfBridge={get tab(){return pfTab},set tab(v){pfTab=v},get cur(){return pfCur},get pfs(){return pfs},render(){pfRender()}}}
})();
homeSetup();
/* StudyT Aurora: read-only counters for the premium dashboard; no backend writes. */
window.__stuxReadStats=()=>({
  subjectCount: Array.isArray(pfs)?pfs.length:0,
  documentCount: Array.isArray(docs)?docs.length:0,
  attempts: Array.isArray(DSH.recs)?DSH.recs.map(r=>({subj:r.subj,at:r.at,score:r.score})):[],
  exams: (typeof exams!=='undefined'&&Array.isArray(exams))?exams.map(e=>({published:e.published===true,publishedKnown:typeof e.published==='boolean'})):[],
  tasks: (()=>{try{if(!me?.id)return [];return (JSON.parse(localStorage.getItem('qm_tk_v1_'+me.id)||'{}').items||[]).filter(t=>t.due&&t.status!=='done'&&t.status!=='sub'&&!isNaN(new Date(t.due))).map(t=>({title:t.title||t.course||'—',date:t.due}))}catch(e){return []}})(),
  upcoming: (typeof exams!=='undefined'&&Array.isArray(exams))?exams.filter(e=>e.start_at&&!(typeof myAtt!=='undefined'&&myAtt[e.id]?.submitted_at)).map(e=>({title:e.title,date:e.start_at})):[],
  schedule: (()=>{try{if(!me?.id)return [];const d=JSON.parse(localStorage.getItem('qm_sp_v1_'+me.id)||'{}');return (d.subjects||[]).flatMap(s=>(s.tasks||[]).filter(t=>t.date&&!t.done&&t.date>=new Date().toLocaleDateString('sv-SE')).map(t=>({title:[s.name,t.title].filter(Boolean).join(' · '),date:t.date+'T00:00:00'})))}catch(e){return []}})(),
  localSubjects: (typeof subjects!=='undefined'&&Array.isArray(subjects))?subjects.length:0
});
{const sg=$('subjectGrid');if(sg)new MutationObserver(()=>{clearTimeout(dshT);dshT=setTimeout(()=>{if(HP==='home')window.dshRefresh()},350)}).observe(sg,{childList:true})}
Object.assign(window,{lbOpen,openDash,dshClose,dshTab,dshSetSubj});
/* v101: cho các công cụ học đọc danh sách môn, chương, tài liệu, bài ôn đang có */
window.StudyTData={get prs(){return prs},get docs(){return docs},get pfs(){return pfs},get chs(){return chs},get dnVis(){return dnVis}};
})();
