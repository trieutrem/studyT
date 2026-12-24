/* Chuẩn hóa chữ về dạng dựng sẵn (NFC): sửa lỗi dấu bị tách như "đồ´i" */
(()=>{
const ACC={'´':'\u0301','ˊ':'\u0301','΄':'\u0301','ˋ':'\u0300','˜':'\u0303'};
/* dấu rời (´ ˊ ˋ ˜) đứng ngay sau nguyên âm -> ghép thành dấu thật, rồi chuẩn hóa NFC */
const N=s=>{if(!s||!s.normalize)return s;let t=s;if(/[´ˊ΄ˋ˜]/.test(t))t=t.replace(/(\p{L}[\u0300-\u036f]*)([´ˊ΄ˋ˜])/gu,(m,a,b)=>/^[aeiouy]/i.test(a.normalize('NFD'))?a+ACC[b]:m);return t.normalize('NFC')};
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/;
const AT=['placeholder','title','aria-label','alt'];
function fixEl(e){if(e.nodeType!==1||SKIP.test(e.nodeName))return;for(const a of AT){const v=e.getAttribute(a);if(v){const n=N(v);if(n!==v)e.setAttribute(a,n)}}if(e.nodeName==='INPUT'&&/^(button|submit)$/.test(e.type)){const n=N(e.value);if(n!==e.value)e.value=n}}
function fix(root){if(!root)return;if(root.nodeType===3){const p=root.parentNode;if(p&&!SKIP.test(p.nodeName)){const n=N(root.nodeValue);if(n!==root.nodeValue)root.nodeValue=n}return}
 if(root.nodeType!==1||SKIP.test(root.nodeName))return;fixEl(root);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===1&&SKIP.test(n.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 let n;while(n=w.nextNode()){if(n.nodeType===3){const x=N(n.nodeValue);if(x!==n.nodeValue)n.nodeValue=x}else fixEl(n)}}
let pend=new Set(),raf=0;
const mo=new MutationObserver(ms=>{ms.forEach(m=>{if(m.type==='childList')m.addedNodes.forEach(n=>pend.add(n));else pend.add(m.target)});
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;const s=pend;pend=new Set();s.forEach(n=>{if(n.isConnected)fix(n)})})});
fix(document.body);document.title=N(document.title);
mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true});
/* chữ người dùng nhập: chuẩn hóa khi rời ô, trước khi lưu */
document.addEventListener('change',e=>{const el=e.target;if(el&&(el.nodeName==='INPUT'||el.nodeName==='TEXTAREA')&&/^(text|search|email|url|tel|)$/.test(el.type||'')){const n=N(el.value);if(n!==el.value)el.value=n}},true);
})();
