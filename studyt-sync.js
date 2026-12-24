/* StudyT Sync — đồng bộ "Sổ tay & thẻ nhớ" (window.StudyTPro) lên Supabase theo tài khoản.
   Cần chạy migration supabase/migrations/20261204040000_study_workspace_sync.sql.

   Cách gộp: 3 chiều (máy này / máy chủ / bản đồng bộ gần nhất) theo từng mục có id.
   - Mục chỉ đổi ở một phía → lấy phía đã đổi.  - Đổi ở cả hai phía → lấy bản mới hơn.
   - Mục bị xoá ở một phía và không bị sửa ở phía kia → xoá.  - Mục mới ở bất kỳ phía nào → giữ.
   Dữ liệu trên máy được tách riêng theo tài khoản; đăng xuất sẽ không để lộ dữ liệu cho người dùng sau. */
(() => {
  'use strict';
  if (window.__studytSync) return;
  window.__studytSync = true;

  const COLLS = { notes: 0, cards: 5000, sessions: 500, examResults: 300, trash: 200, checks: 200, audit: 300, tasks: 2000, targets: 100, journal: 1000, quizLog: 500, roadmaps: 50, mistakes: 2000, groups: 30, chats: 400, quests: 2000, formulas: 500, maps: 60, palaces: 30, timelines: 30, plog: 500, pics: 16, worked: 60 };
  const SCALARS = ['goal', 'focusMin', 'breakMin', 'autoLog', 'ambientVol', 'badges', 'pets', 'companion', 'rests', 'tiredDay', 'calib', 'busy', 'remind', 'pins', 'examPlans', 'gradeQuick'];
  const LOCAL_ONLY = ['_owner'];
  const PERSIST_DELAY = 2500, PERIODIC = 5 * 60 * 1000;

  const P = () => window.StudyTPro;
  const client = () => { try { return typeof sb !== 'undefined' ? sb : null; } catch (_) { return null; } };
  const currentUid = () => { try { return (typeof me !== 'undefined' && me && me.id) || null; } catch (_) { return null; } };

  /* ---------- tiện ích gộp (thuần, có thể kiểm thử riêng) ---------- */
  const canon = v => {
    if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  };
  const hash = v => { const s = canon(v); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + '.' + s.length.toString(36); };
  const time = x => { let t = 0; for (const k of ['updatedAt', 'lastReviewed', 'deletedAt', 'createdAt', 'at', 'date']) { const v = x && Date.parse(x[k]); if (v > t) t = v; } return t; };
  const sorters = {
    notes: (a, b) => (Date.parse(b.createdAt) || +b.id || 0) - (Date.parse(a.createdAt) || +a.id || 0),
    sessions: (a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0),
    examResults: (a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (+b.id || 0) - (+a.id || 0),
    tasks: (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
    journal: (a, b) => String(b.date || '').localeCompare(String(a.date || '')),
    quizLog: (a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0),
    targets: (a, b) => String(a.date || '').localeCompare(String(b.date || '')),
    mistakes: (a, b) => (Date.parse(b.lastAt) || 0) - (Date.parse(a.lastAt) || 0),
    groups: (a, b) => (Date.parse(b.lastAt) || 0) - (Date.parse(a.lastAt) || 0),
    roadmaps: (a, b) => String(a.examDate || '').localeCompare(String(b.examDate || '')),
    trash: (a, b) => (Date.parse(b.deletedAt) || 0) - (Date.parse(a.deletedAt) || 0),
    checks: (a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0),
    audit: (a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0),
    chats: (a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0),
    quests: (a, b) => String(b.id).localeCompare(String(a.id)),
    cards: (a, b) => (parseFloat(a.id) || 0) - (parseFloat(b.id) || 0)
  };

  function mergeList(local, remote, base) {
    const lm = new Map(), rm = new Map(), b = base || {};
    (Array.isArray(local) ? local : []).forEach(x => { if (x && x.id != null) lm.set(String(x.id), x); });
    (Array.isArray(remote) ? remote : []).forEach(x => { if (x && x.id != null) rm.set(String(x.id), x); });
    const out = [];
    for (const id of new Set([...rm.keys(), ...lm.keys()])) {
      const L = lm.get(id), R = rm.get(id), bh = b[id];
      if (L && R) {
        const lh = hash(L), rh = hash(R);
        if (lh === rh || rh === bh) out.push(L);
        else if (lh === bh) out.push(R);
        else out.push(time(L) >= time(R) ? L : R);
      } else if (L) { if (bh === undefined || hash(L) !== bh) out.push(L); }   // mới ở máy này, hoặc sửa sau khi máy khác xoá
      else if (bh === undefined || hash(R) !== bh) out.push(R);                 // mới trên máy chủ, hoặc sửa sau khi máy này xoá
    }
    return out;
  }
  function mergeReviewLog(l, r) {
    const seen = new Set(), out = [];
    [...(l || []), ...(r || [])].forEach(x => { const k = x && (x.at + '|' + x.r); if (k && !seen.has(k)) { seen.add(k); out.push(x); } });
    return out.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 2000);
  }
  function merge(L, R, base) {
    L = L || {}; R = R || {}; base = base || { c: {}, s: {} };
    const out = { ...R, ...L };
    for (const [k, cap] of Object.entries(COLLS)) {
      if (!(k in L) && !(k in R)) continue;
      let arr = mergeList(L[k], R[k], (base.c || {})[k]);
      if (sorters[k]) arr.sort(sorters[k]);
      if (cap) arr = arr.slice(0, cap);
      out[k] = arr;
    }
    for (const k of SCALARS) {
      if (!(k in L) && !(k in R)) continue;
      const lh = hash(L[k]), rh = hash(R[k]), bh = (base.s || {})[k];
      out[k] = lh === rh || rh === bh ? L[k] : lh === bh ? R[k] : ((+L._mt || 0) >= (+R._mt || 0) ? L[k] : R[k]);
      if (out[k] === undefined) delete out[k];
    }
    if (L.reviewLog || R.reviewLog) out.reviewLog = mergeReviewLog(L.reviewLog, R.reviewLog);
    out._mt = Math.max(+L._mt || 0, +R._mt || 0);
    return out;
  }
  function snapshotBase(d) {
    const c = {}, s = {};
    for (const k of Object.keys(COLLS)) if (Array.isArray(d[k])) { c[k] = {}; d[k].forEach(x => { if (x && x.id != null) c[k][String(x.id)] = hash(x); }); }
    for (const k of SCALARS) if (k in d) s[k] = hash(d[k]);
    return { c, s };
  }
  const forServer = d => { const o = { ...d }; LOCAL_ONLY.forEach(k => delete o[k]); return o; };
  const hasContent = d => !!d && Object.keys(COLLS).some(k => Array.isArray(d[k]) && d[k].length);

  /* ---------- trạng thái ---------- */
  const stateKey = uid => 'stplus_sync_state_' + uid;
  const readJSON = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };

  let uid = null, running = null, again = false, timer = 0, disabled = false, lastSync = 0, lastError = '';
  const say = t => { try { P() && P().setStatus(t); } catch (_) {} if (syncBtn) syncBtn.title = t; };
  const hhmm = () => new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  async function syncOnce() {
    const c = client(), api = P();
    if (!c || !api || !uid || disabled) return;
    const myUid = uid;
    for (let attempt = 0; attempt < 4; attempt++) {
      const got = await c.rpc('studyt_workspace_get');
      if (got.error) throw got.error;
      if (uid !== myUid) return;                                   // đã đổi tài khoản giữa chừng
      const row = got.data || {}, remote = row.data || null, rev = +row.rev || 0;
      const st = readJSON(stateKey(myUid)) || {};
      const local = api.getData();
      const merged = remote ? merge(local, remote, st.base) : local;
      if (hash(forServer(merged)) !== hash(forServer(local))) api.load(merged);
      if (!remote && !hasContent(merged)) { lastSync = Date.now(); say('☁ Đồng bộ đã bật cho tài khoản này.'); return; }
      if (!remote || hash(forServer(merged)) !== hash(forServer(remote))) {
        const saved = await c.rpc('studyt_workspace_save', { p_data: forServer(merged), p_rev: rev });
        if (saved.error) throw saved.error;
        if (!saved.data || !saved.data.ok) continue;               // máy khác vừa lưu → đọc lại và gộp
        writeJSON(stateKey(myUid), { base: snapshotBase(merged), rev: saved.data.rev, at: Date.now() });
      } else {
        writeJSON(stateKey(myUid), { base: snapshotBase(merged), rev, at: Date.now() });
      }
      lastSync = Date.now(); lastError = '';
      say('☁ Đã đồng bộ với tài khoản lúc ' + hhmm());
      return;
    }
    throw new Error('Nhiều thiết bị đang lưu cùng lúc, sẽ thử lại sau.');
  }

  function sync() {
    if (running) { again = true; return running; }
    running = (async () => {
      try { await syncOnce(); }
      catch (e) {
        const m = String(e && (e.message || e.details) || e);
        if (/studyt_workspace_(get|save)|schema cache|does not exist|PGRST202/i.test(m)) {
          disabled = true;
          say('Chưa bật đồng bộ: quản trị viên cần chạy migration study_workspace_sync.sql trên Supabase. Dữ liệu vẫn lưu trên máy này.');
        } else {
          lastError = m;
          say(navigator.onLine === false ? 'Đang ngoại tuyến · dữ liệu lưu trên máy, sẽ đồng bộ khi có mạng.' : 'Chưa đồng bộ được (' + m.slice(0, 90) + '). Sẽ thử lại.');
          schedule(60000);
        }
      } finally {
        running = null;
        if (again) { again = false; schedule(500); }
      }
    })();
    return running;
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(sync, ms); }

  /* ---------- đổi tài khoản ---------- */
  function onUserChange(next) {
    const api = P();
    if (!api || api.admin) return;
    const prev = uid;
    uid = next;
    disabled = false; clearTimeout(timer);
    if (next) {
      const userKey = api.baseKey + '_u_' + next;
      let local = readJSON(userKey);
      if (!local) {
        // Lần đầu tài khoản này đăng nhập trên máy: nhận dữ liệu khách (chưa thuộc ai) đang có trên máy.
        const guest = readJSON(api.baseKey);
        local = guest && !guest._owner && hasContent(guest) ? guest : {};
        if (local === guest) { try { localStorage.setItem(api.baseKey, JSON.stringify({ _owner: next })); } catch (_) {} }
      }
      api.load(local, userKey);
      say('☁ Đang đồng bộ với tài khoản…');
      sync();
    } else if (prev) {
      // Đăng xuất: không để dữ liệu của người trước hiện cho người dùng sau.
      const guest = readJSON(api.baseKey) || {};
      api.load(guest._owner ? {} : guest, api.baseKey);
      try { api.close(); } catch (_) {}
      say('Dữ liệu tiện ích được lưu riêng trên thiết bị này.');
    }
  }

  /* ---------- nút "Đồng bộ ngay" ---------- */
  let syncBtn = null;
  function addButton() {
    const exp = [...document.querySelectorAll('#stpro-app .stpro-btn')].find(b => /Xuất dữ liệu tiện ích/.test(b.textContent));
    if (!exp || syncBtn) return !!syncBtn;
    syncBtn = document.createElement('button');
    syncBtn.type = 'button'; syncBtn.className = 'stpro-btn'; syncBtn.textContent = '☁ Đồng bộ ngay';
    syncBtn.addEventListener('click', () => {
      if (!uid) { say('Hãy đăng nhập để đồng bộ dữ liệu giữa các thiết bị.'); return; }
      disabled = false; say('☁ Đang đồng bộ…'); sync();
    });
    exp.parentNode.insertBefore(syncBtn, exp);
    return true;
  }

  function wrapLogout() {
    const orig = window.doLogout;
    if (typeof orig !== 'function' || orig.__stsync) return;
    const wrapped = async function () {
      if (uid && !disabled) { clearTimeout(timer); try { await Promise.race([sync(), new Promise(r => setTimeout(r, 4000))]); } catch (_) {} }
      return orig.apply(this, arguments);
    };
    wrapped.__stsync = true;
    window.doLogout = wrapped;
  }

  function init() {
    const api = P();
    if (!api || api.admin) return false;
    api._onPersist = () => { if (uid && !disabled) { say('Đã lưu trên máy · đang chờ đồng bộ…'); schedule(PERSIST_DELAY); } };
    addButton();
    wrapLogout();
    const who = () => { const u = currentUid(); if (u !== uid) onUserChange(u); };
    setInterval(who, 1200);
    new MutationObserver(who).observe(document.body, { attributes: true, attributeFilter: ['class'] }); /* v98: nhận tài khoản ngay khi vừa đăng nhập */
    setInterval(() => { if (uid && !disabled && !document.hidden) sync(); }, PERIODIC);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && uid && !disabled && Date.now() - lastSync > 30000) sync(); });
    window.addEventListener('online', () => { if (uid) { disabled = false; sync(); } });
    const u = currentUid(); if (u) onUserChange(u);
    return true;
  }

  window.StudyTSync = { merge, snapshotBase, hash, sync: () => sync(), status: () => ({ uid, disabled, lastSync, lastError }) };
  let tries = 0;
  const boot = () => { if (init() || ++tries > 40) return; setTimeout(boot, 250); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
