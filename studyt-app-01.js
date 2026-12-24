/* Lưu bền: localStorage + IndexedDB (song song), tự khôi phục từ bản còn lại */
const KEYS=['quizmaster_autosave_v2','quizmaster_essay_autosave_v1','quizmaster_exam_v1'];
const DB={p:null,open(){return this.p||(this.p=new Promise(r=>{try{const q=indexedDB.open('quizmaster',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}}))},
async get(k){const d=await this.open();return d?new Promise(r=>{try{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}}):undefined},
async set(k,v){const d=await this.open();return d?new Promise(r=>{try{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>r(true);t.onerror=()=>r(false)}catch(e){r(false)}}):false},
async del(k){const d=await this.open();return d?new Promise(r=>{try{const t=d.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=()=>r(true);t.onerror=()=>r(false)}catch(e){r(false)}}):false}};
let _si=null,_ri=null;try{_si=Storage.prototype.setItem;_ri=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){if(KEYS.includes(k)){if(!window.__ready)return;DB.set(k,v)}try{return _si.call(this,k,v)}catch(e){}};
Storage.prototype.removeItem=function(k){if(KEYS.includes(k))DB.del(k);try{return _ri.call(this,k)}catch(e){}}}catch(e){}
const _ts=v=>{try{return Date.parse(JSON.parse(v).savedAt)||0}catch(e){return 0}};
async function hydrate(){for(const k of KEYS){let ls=null;try{ls=localStorage.getItem(k)}catch(e){}const idb=await DB.get(k);const pick=!ls?idb:!idb?ls:(_ts(idb)>_ts(ls)?idb:ls);if(pick){if(pick!==ls){try{_si.call(localStorage,k,pick)}catch(e){}}if(pick!==idb)DB.set(k,pick)}}}
