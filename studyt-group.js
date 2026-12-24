/* StudyT Group — Phòng học nhóm (v71: gọi thoại/video WebRTC, đang nhập…, phòng không giới hạn thời gian, chủ phòng kết thúc cho mọi người).
   Học cùng bạn bè theo thời gian thực: vào phòng bằng mã 6 ký tự hoặc đường liên kết mời.
   · Pomodoro chung: chủ phòng điều khiển (hoặc cho mọi người cùng điều khiển), ai ở trong phòng đủ phiên tập trung
     thì phiên được ghi vào "Tiến độ" của chính người đó (tính phút, chuỗi ngày, XP).
   · Thành viên trực tuyến: đang tập trung / nghỉ / rời màn hình, đang học môn gì, số phút đã học trong phòng.
   · Trò chuyện + thả cảm xúc, mục tiêu chung (danh sách việc cùng tick), Đố nhanh từ thẻ nhớ của chủ phòng
     (câu sai tự vào Sổ lỗi sai của người trả lời).
   Truyền tin: Supabase Realtime (kênh broadcast, không cần bảng/SQL). Nếu máy chủ không kết nối được thì chạy chế độ
   "trên máy này" (BroadcastChannel giữa các tab) và nói rõ cho người dùng. Không lưu nội dung trò chuyện lên máy chủ. */
(() => {
  'use strict';
  if (window.__studytGroup) return;
  window.__studytGroup = true;

  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const HB_MS = 6000, GONE_MS = 70000, Q_MS = 20000, REVEAL_MS = 4500;
  const TAB = Math.random().toString(36).slice(2, 8);
  const CUR_KEY = 'studyt_group_current';
  const REACTS = ['👍', '🔥', '💪', '👏', '😂', '☕'];
  const PRESETS = [[25, 5], [50, 10], [45, 15], [15, 3]];

  const now = () => Date.now();
  const uid = () => now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, n);
  const newCode = () => { const a = new Uint32Array(6); crypto.getRandomValues(a); return [...a].map(x => ABC[x % ABC.length]).join(''); };
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').split('').filter(c => ABC.includes(c)).join('').slice(0, 6);
  const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s % 60).padStart(2, '0'); };
  const mmss = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const initials = n => String(n || '?').trim().split(/\s+/).slice(-2).map(w => w[0] || '').join('').toUpperCase() || '?';
  const icon = n => { try { return window.StudyTUI && window.StudyTUI.icon ? window.StudyTUI.icon(n) : ''; } catch (_) { return ''; } };
  const meObj = () => { try { return (typeof me !== 'undefined' && me) ? me : null; } catch (_) { return null; } };
  const sbClient = () => { try { return (typeof sb !== 'undefined' && sb && typeof sb.channel === 'function') ? sb : null; } catch (_) { return null; } };
  const authed = () => document.body.classList.contains('authed');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= truyền tin ================= */
  function localTransport(name, onMsg) {
    if (!('BroadcastChannel' in window)) return { send() {}, close() {} };
    const bc = new BroadcastChannel(name);
    bc.onmessage = e => onMsg(e.data);
    return { send: p => bc.postMessage(p), close: () => bc.close() };
  }
  function openTransport(code, onMsg, onStatus) {
    const name = 'studyt-group-' + code;
    const c = localStorage.getItem('studyt_group_local') === '1' ? null : sbClient();
    if (!c) { const l = localTransport(name, onMsg); setTimeout(() => onStatus('local'), 0); return l; }
    let ch = null, ready = false, closed = false, local = null;
    const fallback = () => {
      if (local || closed) return;
      try { if (ch) c.removeChannel(ch); } catch (_) {}
      local = localTransport(name, onMsg); onStatus('local');
    };
    try {
      ch = c.channel(name, { config: { broadcast: { self: false, ack: false } } });
      ch.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
      ch.subscribe(st => {
        if (closed) return;
        if (st === 'SUBSCRIBED') { ready = true; onStatus('online'); }
        else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') { if (!ready) fallback(); else onStatus('reconnecting'); }
        else if (st === 'CLOSED' && ready) onStatus('reconnecting');
      });
    } catch (e) { console.warn('[StudyT Group]', e); fallback(); }
    const guard = setTimeout(() => { if (!ready) fallback(); }, 9000);
    return {
      send(p) { if (local) return local.send(p); if (ready && ch) ch.send({ type: 'broadcast', event: 'm', payload: p }).catch?.(() => {}); },
      close() { closed = true; clearTimeout(guard); if (local) local.close(); else try { c.removeChannel(ch); } catch (_) {} }
    };
  }

  /* ================= khởi động khi Không gian tự học sẵn sàng ================= */
  function boot() {
    const P = window.StudyTPro, L = window.StudyTLearn;
    if (!P || !P.ext || !L) return false;
    if (P.admin) return true;
    const E = P.ext, D = () => E.live(), save = () => E.persist();
    const pane = E.body.querySelector('.stpro-pane[data-pane="group"]');
    if (!pane) return true; // bản studyt-learn cũ chưa có tab
    const make = (t, c, x) => E.make(t, c, x), btn = (t, f, c) => E.btn(t, f, c);
    const toast = (t, k) => { if (typeof ui !== 'undefined' && ui && ui.stage && ui.stage.isConnected) { const el = make('div', 'gr-stoast ' + (k || ''), t); ui.stage.append(el); setTimeout(() => el.remove(), 2800); return; } try { L.toast(t, k); } catch (_) {} };
    const tabBtn = () => E.tabs.querySelector('button[data-tab="group"]');
    // Dữ liệu đang mở đúng là của tài khoản đã đăng nhập (không phải kho chung trước khi đăng nhập)
    const userReady = () => { const m = meObj(); if (!authed() || !m || !m.id) return false; try { return !P.key || String(P.key()).includes('_u_' + m.id); } catch (_) { return true; } };
    const groups = () => { const d = D(); if (!Array.isArray(d.groups)) d.groups = []; return d.groups; };

    let R = null;        // phòng đang ở
    let ui = null;       // các vùng giao diện của phòng
    let ticker = 0, hbTimer = 0;
    const baseTitle = document.title;

    const myKey = () => ((meObj() && meObj().id) || 'guest') + ':' + TAB;
    const myName = () => clip((meObj() && meObj().name) || 'Bạn học', 40);
    const fresh = m => m && now() - m.seen < GONE_MS;
    const present = () => R ? [...R.members.values()].filter(fresh) : [];
    const everyone = () => R ? [{ k: R.me.k, name: R.me.name, joinedAt: R.joinedAt, status: myStatus(), subject: R.subject, mins: R.mins, me: true }, ...present()] : [];
    function hostKey() {
      if (!R) return '';
      if (R.hostKey === R.me.k) return R.me.k;
      if (R.hostKey && fresh(R.members.get(R.hostKey))) return R.hostKey;
      if (!R.settled) return R.hostKey || '';
      return everyone().slice().sort((a, b) => a.joinedAt - b.joinedAt || (a.k < b.k ? -1 : 1))[0].k;
    }
    const isHost = () => R && hostKey() === R.me.k;
    const canControl = () => R && (isHost() || R.shared);
    function myStatus() {
      if (!R) return 'idle';
      if (document.hidden) return 'away';
      const t = R.timer;
      if (t.running && t.phase === 'focus') return 'focus';
      if (t.running && t.phase === 'break') return 'break';
      return 'idle';
    }
    const send = (t, body = {}) => { if (R && R.tr) R.tr.send({ t, from: R.me.k, name: R.me.name, at: now(), ...body }); };

    /* ---------- lưu phòng gần đây ---------- */
    function remember(extra = {}) {
      if (!R || !userReady()) return;
      const list = groups(); let g = list.find(x => x.code === R.code);
      const t = new Date().toISOString();
      if (!g) { g = { id: R.code, code: R.code, name: R.name, createdAt: t, minutes: 0, sessions: 0 }; list.unshift(g); }
      Object.assign(g, { name: R.name, lastAt: t, updatedAt: t }, extra);
      list.sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)));
      if (list.length > 30) D().groups = list.slice(0, 30);
      save();
    }
    const chatKey = code => 'studyt_group_chat_' + code;
    const saveChat = () => { try { localStorage.setItem(chatKey(R.code), JSON.stringify(R.chat.filter(m => !m.sys).slice(-60))); } catch (_) {} };
    const loadChat = code => { try { const a = JSON.parse(localStorage.getItem(chatKey(code)) || '[]'); return Array.isArray(a) ? a.slice(-60) : []; } catch (_) { return []; } };

    /* ================= vào / rời phòng ================= */
    function join(code, opts = {}) {
      code = cleanCode(code);
      if (code.length !== 6) { toast('Mã phòng gồm 6 ký tự, ví dụ: K7M2QX', 'warn'); return; }
      if (R && R.code === code) { render(); return; }
      if (R) leave(true);
      const t0 = now();
      R = {
        code, name: clip(opts.name || (groups().find(g => g.code === code) || {}).name || 'Phòng ' + code, 60),
        me: { k: myKey(), name: myName() }, joinedAt: t0, members: new Map(), hostKey: opts.create ? myKey() : '', settled: !!opts.create,
        shared: false, subject: (groups().find(g => g.code === code) || {}).subject || '', mins: 0, status: 'connecting',
        timer: { id: '', phase: 'idle', running: false, endsAt: 0, remain: 0, focusMin: opts.focusMin || 25, breakMin: opts.breakMin || 5, round: 0, startedAt: 0, ver: 0, by: '' },
        quietUntil: 0, goals: [], goalsVer: 0, goalsBy: '', chat: loadChat(code), quiz: null, credited: new Set(), react: [],
        openedAt: t0 // phòng không có giờ kết thúc cố định: mở đến khi mọi người rời hoặc chủ phòng kết thúc
      };
      try { sessionStorage.setItem(CUR_KEY, code); } catch (_) {}
      R.tr = openTransport(code, onMsg, st => { if (!R || R.code !== code) return; R.status = st; renderHead(); });
      remember(opts.create ? { host: true, endedAt: null } : {});
      sysMsg(opts.create ? 'Bạn đã tạo phòng. Gửi mã ' + code + ' cho bạn bè để cùng học.' : 'Bạn đã vào phòng.');
      send('hello', { joinedAt: t0 });
      heartbeat();
      clearInterval(hbTimer); hbTimer = setInterval(heartbeat, HB_MS);
      clearInterval(ticker); ticker = setInterval(tick, 250);
      setTimeout(() => { if (R && R.code === code) { R.settled = true; if (!R.hostKey || !fresh(R.members.get(R.hostKey))) R.hostKey = hostKey(); renderAll(); } }, 2500);
      render();
    }
    function leave(silent) {
      if (!R) return;
      endCall(true);
      if (R.wb) { R.wb.close(); R.wb = null; }
      send('bye');
      // để tin "bye"/"end" kịp đi trước khi đóng kênh
      const tr = R.tr; setTimeout(() => { try { tr.close(); } catch (_) {} }, 700);
      clearInterval(hbTimer); clearInterval(ticker);
      remember();
      R = null; ui = null; dropStage(); document.querySelector('.gr-dlg')?.remove(); document.title = baseTitle;
      try { sessionStorage.removeItem(CUR_KEY); } catch (_) {}
      setBadge();
      if (!silent) { toast('Đã rời phòng'); render(); }
    }

    function heartbeat() {
      if (!R) return;
      send('hb', { joinedAt: R.joinedAt, status: myStatus(), subject: clip(R.subject, 60), mins: R.mins, host: isHost(), call: C.on, mic: C.mic, cam: C.cam });
      // dọn thành viên đã rời
      let changed = false;
      R.members.forEach((m, k) => { if (now() - m.seen > GONE_MS * 3) { R.members.delete(k); changed = true; } else if (!fresh(m) && !m.goneSaid) { m.goneSaid = true; sysMsg(m.name + ' đã mất kết nối.'); changed = true; } });
      const h = hostKey();
      if (R.settled && !quiet() && h === R.me.k && R.hostKey !== R.me.k) { R.hostKey = R.me.k; sysMsg('Bạn là chủ phòng mới.'); sendState(); changed = true; }
      const hostNow = isHost();
      if (hostNow !== R.wasHost) { R.wasHost = hostNow; renderHead(); renderTimer(); renderQuiz(); changed = true; }
      if (changed) renderMembers();
      syncPeers();
      setBadge();
    }

    function stateBody() {
      return {
        roomName: R.name, hostKey: R.hostKey || hostKey(), shared: R.shared,
        timer: timerWire(), goals: R.goals, goalsVer: R.goalsVer, goalsBy: R.goalsBy,
        chat: R.chat.filter(m => !m.sys).slice(-30), quiz: quizWire(), openedAgo: now() - R.openedAt
      };
    }
    const sendState = () => send('state', stateBody());

    /* ================= nhận tin ================= */
    function onMsg(p) {
      if (!R || !p || typeof p !== 'object' || p.from === R.me.k || typeof p.from !== 'string') return;
      const name = clip(p.name, 40) || 'Bạn học';
      let m = R.members.get(p.from);
      const isNew = !m || !fresh(m);
      if (!m) { m = { k: p.from, name, joinedAt: +p.joinedAt || now(), seen: now(), status: 'idle', subject: '', mins: 0 }; R.members.set(p.from, m); }
      m.seen = now(); m.name = name; m.goneSaid = false;
      if (p.t === 'bye') { R.members.delete(p.from); closePeer(p.from); sysMsg(name + ' đã rời phòng.'); if (R.hostKey === p.from) { R.hostKey = ''; R.quietUntil = 0; } renderMembers(); heartbeat(); renderCall(); return; }
      if (p.t === 'end') {
        if (p.from !== R.hostKey && p.from !== hostKey()) return;
        const n = R.name;
        remember({ endedAt: new Date().toISOString() });
        leave(true); render();
        toast('Chủ phòng đã kết thúc phòng "' + n + '"', 'warn');
        return;
      }
      if (p.t === 'rtc') { onRtc(p); return; }
      if (p.t === 'wb') { boardMsg(p); return; }
      if (p.t === 'typing') { m.typingUntil = now() + 4000; renderTyping(); return; }
      if (isNew && now() - R.joinedAt > 3000) sysMsg(name + ' đã vào phòng.');
      switch (p.t) {
        case 'call': {
          const on = !!p.on;
          if (on !== !!m.call) sysMsg(name + (on ? ' đã vào cuộc gọi.' : ' đã rời cuộc gọi.'));
          m.call = on; m.mic = on && !!p.mic; m.cam = on && !!p.cam;
          syncPeers(); renderCall();
          break;
        }
        case 'hello':
          m.joinedAt = +p.joinedAt || m.joinedAt;
          heartbeat();
          if (isHost()) sendState();
          if (R.wb) R.wb.answer(p.from);
          break;
        case 'hb':
          m.joinedAt = +p.joinedAt || m.joinedAt; m.status = ['focus', 'break', 'away', 'idle'].includes(p.status) ? p.status : 'idle';
          m.subject = clip(p.subject, 60); m.mins = Math.max(0, Math.min(1440, +p.mins || 0));
          if (p.host && !R.hostKey) R.hostKey = p.from;
          if (!!p.call !== !!m.call || !!p.mic !== !!m.mic || !!p.cam !== !!m.cam) { m.call = !!p.call; m.mic = m.call && !!p.mic; m.cam = m.call && !!p.cam; syncPeers(); renderCall(); }
          break;
        case 'state': {
          if (p.hostKey && typeof p.hostKey === 'string') R.hostKey = p.hostKey;
          R.settled = true;
          if (p.roomName) { R.name = clip(p.roomName, 60); remember(); }
          R.shared = !!p.shared;
          if (+p.openedAgo > 0) R.openedAt = Math.min(R.openedAt, now() - Math.min(+p.openedAgo, 30 * 864e5));
          applyTimer(p.timer, true);
          applyGoals(p.goals, p.goalsVer, p.goalsBy);
          mergeChat(p.chat);
          if (p.quiz) applyQuiz(p.quiz);
          renderAll();
          return;
        }
        case 'timer': applyTimer(p.timer); break;
        case 'cfg': if (p.from === hostKey()) { R.shared = !!p.shared; if (p.roomName) R.name = clip(p.roomName, 60); renderAll(); } break;
        case 'goals': applyGoals(p.goals, p.goalsVer, p.goalsBy); break;
        case 'chat': m.typingUntil = 0; renderTyping(); mergeChat([{ id: p.id, k: p.from, name, text: p.text, at: p.at }]); break;
        case 'react': if (REACTS.includes(p.e)) floatReact(p.e, name); break;
        case 'quiz': applyQuiz(p.quiz); break;
        case 'ans': quizAnswer(p.from, name, p.qid, p.idx, p.ms); break;
      }
      renderMembers();
    }

    /* ================= Pomodoro chung ================= */
    function timerWire() { const t = R.timer; return { id: t.id, endedId: t.endedId || '', phase: t.phase, running: t.running, remain: t.running ? Math.max(0, t.endsAt - now()) : t.remain, focusMin: t.focusMin, breakMin: t.breakMin, round: t.round, elapsed: t.startedAt ? now() - t.startedAt : 0, ver: t.ver, by: t.by }; }
    function applyTimer(w, force) {
      if (!w || typeof w !== 'object') return;
      const t = R.timer;
      if (!force && !(w.ver > t.ver || (w.ver === t.ver && String(w.by) > String(t.by)))) return;
      if (force && w.ver < t.ver) return;
      const prevPhase = t.phase, prevId = t.id, prevSnap = { joinedForPhase: t.joinedForPhase, focusMin: t.focusMin };
      // Chủ phòng báo phiên tập trung vừa kết thúc tự nhiên → cộng phút dù đồng hồ máy này chậm hơn một chút
      if (w.endedId && w.endedId === prevId && prevPhase === 'focus' && !R.credited.has(prevId)) { R.credited.add(prevId); creditFocus(prevSnap); }
      Object.assign(t, {
        id: clip(w.id, 40), endedId: clip(w.endedId, 40), phase: ['focus', 'break', 'idle'].includes(w.phase) ? w.phase : 'idle', running: !!w.running,
        focusMin: Math.max(1, Math.min(180, +w.focusMin || 25)), breakMin: Math.max(1, Math.min(60, +w.breakMin || 5)), round: Math.max(0, +w.round || 0),
        remain: Math.max(0, +w.remain || 0), ver: +w.ver || 0, by: clip(w.by, 80)
      });
      t.endsAt = t.running ? now() + t.remain : 0;
      t.startedAt = now() - Math.max(0, +w.elapsed || 0);
      if (t.phase === 'focus' && (t.id !== prevId || prevPhase !== 'focus') && t.running) t.joinedForPhase = R.joinedAt <= t.startedAt + 60000;
      renderTimer();
    }
    function setTimer(patch) {
      const t = R.timer;
      Object.assign(t, patch, { ver: t.ver + 1, by: R.me.k });
      send('timer', { timer: timerWire() });
      renderTimer(); heartbeat();
    }
    function startPhase(phase, round, endedId) {
      const t = R.timer, ms = (phase === 'focus' ? t.focusMin : t.breakMin) * 60000;
      setTimer({ id: uid(), endedId: endedId || '', phase, running: true, remain: ms, endsAt: now() + ms, startedAt: now(), round: round == null ? t.round : round, joinedForPhase: true });
    }
    const pauseTimer = () => { const t = R.timer; if (!t.running) return; setTimer({ running: false, remain: Math.max(0, t.endsAt - now()), endsAt: 0 }); };
    const resumeTimer = () => { const t = R.timer; if (t.running || t.phase === 'idle') return; setTimer({ running: true, endsAt: now() + t.remain }); };
    const resetTimer = () => setTimer({ id: '', endedId: '', phase: 'idle', running: false, remain: 0, endsAt: 0, round: 0, startedAt: 0 });

    let lastTick = 0;
    const quiet = () => now() < R.quietUntil;
    function tick() {
      if (!R) return;
      // Tab vừa bị treo/ngủ: chờ nhận lại tín hiệu của mọi người rồi mới tự chuyển pha hay giành quyền chủ phòng
      if (lastTick && now() - lastTick > 5000) R.quietUntil = now() + HB_MS * 2;
      lastTick = now();
      const t = R.timer;
      if (t.running && now() >= t.endsAt) {
        const ended = t.phase === 'focus' ? t.id : '';
        if (ended && !R.credited.has(ended)) { R.credited.add(ended); creditFocus(t); }
        const turn = isHost() || (R.shared && t.by === R.me.k) || (now() - t.endsAt > 4000 && !hostOnline());
        if (turn && !quiet()) {
          chime(t.phase === 'focus');
          if (t.phase === 'focus') startPhase('break', t.round + 1, ended); else startPhase('focus');
        }
      }
      if (R.quiz && isHost()) quizTick();
      if (ui) {
        renderClock(); if (R.quiz && R.quiz.phase === 'ask') renderQuizClock();
        if (ui.elapsed) { const s = 'Đã mở ' + hms(now() - R.openedAt); if (ui.elapsed.textContent !== s) ui.elapsed.textContent = s; }
        renderTyping(); if (C.on) speaking();
      }
    }
    const hostOnline = () => { const h = hostKey(); return h === R.me.k || fresh(R.members.get(h)); };
    function creditFocus(t) {
      if (!t.joinedForPhase) return;
      const minutes = t.focusMin, d = D();
      if (!Array.isArray(d.sessions)) d.sessions = [];
      d.sessions.unshift({ id: String(now()), subject: (R.subject || 'Học nhóm') + ' · ' + R.name, minutes, at: new Date().toISOString(), group: R.code });
      R.mins += minutes;
      const g = groups().find(x => x.code === R.code);
      remember({ minutes: ((g && g.minutes) || 0) + minutes, sessions: ((g && g.sessions) || 0) + 1 });
      toast('Xong phiên tập trung nhóm · +' + minutes + ' phút vào tiến độ của bạn', 'ok');
      sysMsg('Hết giờ tập trung! Cả phòng nghỉ một chút nhé.');
      heartbeat();
    }
    function chime(longer) {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = longer ? 880 : 660; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.18, ac.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .9);
        o.start(); o.stop(ac.currentTime + .95); setTimeout(() => ac.close(), 1200);
      } catch (_) {}
    }

    /* ================= mục tiêu chung ================= */
    function applyGoals(list, ver, by) {
      if (!Array.isArray(list)) return;
      ver = +ver || 0; by = String(by || '');
      if (!(ver > R.goalsVer || (ver === R.goalsVer && by > R.goalsBy))) return;
      R.goals = list.slice(0, 30).map(g => ({ id: clip(g.id, 40), text: clip(g.text, 140), done: !!g.done, by: clip(g.by, 40) })).filter(g => g.id && g.text);
      R.goalsVer = ver; R.goalsBy = by;
      renderGoals();
    }
    function changeGoals(fn) { fn(R.goals); R.goalsVer++; R.goalsBy = R.me.k; send('goals', { goals: R.goals, goalsVer: R.goalsVer, goalsBy: R.goalsBy }); renderGoals(); }

    /* ================= trò chuyện ================= */
    function mergeChat(list) {
      if (!Array.isArray(list)) return;
      const ids = new Set(R.chat.map(m => m.id)); let added = 0;
      list.forEach(m => {
        if (!m || !m.id || ids.has(m.id)) return;
        const text = clip(m.text, 400).trim(); if (!text) return;
        R.chat.push({ id: clip(m.id, 40), k: clip(m.k, 80), name: clip(m.name, 40) || 'Bạn học', text, at: +m.at || now() }); ids.add(m.id); added++;
      });
      if (!added) return;
      R.chat.sort((a, b) => a.at - b.at); if (R.chat.length > 120) R.chat = R.chat.slice(-120);
      saveChat(); renderChat(true);
    }
    function sysMsg(text) { if (!R) return; R.chat.push({ id: uid(), sys: true, text, at: now() }); if (R.chat.length > 120) R.chat = R.chat.slice(-120); renderChat(true); }
    function sendChat(text) {
      text = clip(text, 400).trim(); if (!text) return;
      const m = { id: uid(), k: R.me.k, name: R.me.name, text, at: now() };
      R.chat.push(m); saveChat(); send('chat', { id: m.id, text }); renderChat(true);
    }
    function floatReact(e, who) {
      if (!ui) return;
      const f = make('span', 'gr-float'); f.textContent = e; f.title = who;
      f.style.left = (15 + Math.random() * 70) + '%';
      const lab = make('small', '', who.split(' ').slice(-1)[0]); f.append(lab);
      (ui.view || ui.timerCard).append(f); setTimeout(() => f.remove(), reduced() ? 1200 : 2600);
    }

    /* ================= đang nhập… ================= */
    let typingSent = 0;
    function renderTyping() {
      if (!ui || !ui.typing || !R) return;
      const who = present().filter(m => m.typingUntil > now()).map(m => m.name.split(' ').slice(-1)[0]);
      const s = !who.length ? '' : who.length > 3 ? 'Nhiều người đang nhập…' : who.join(', ') + ' đang nhập…';
      if (ui.typing.textContent !== s) ui.typing.textContent = s;
    }

    /* ================= gọi thoại & video (WebRTC: âm thanh, hình ảnh đi thẳng giữa các máy) =================
       Mỗi cặp người trong cuộc gọi có một kết nối riêng; người có mã nhỏ hơn gửi lời mời (offer), người kia trả lời.
       Tín hiệu kết nối đi qua kênh của phòng (tin "rtc" có người nhận "to"). Luôn mở sẵn 1 kênh âm thanh + 1 kênh hình,
       bật/tắt micro, camera chỉ thay track (replaceTrack) nên không phải thương lượng lại. */
    const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
    const canRtc = () => !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const C = { on: false, mic: false, cam: false, audio: null, video: null, peers: new Map(), tiles: new Map(), ac: null, busy: false, needTap: false, ice: null, pendIce: new Map(), fails: new Map() };
    // Máy chủ chuyển tiếp TURN: cần cho mạng 4G / wifi trường, công ty (chặn kết nối trực tiếp giữa hai máy).
    // Lấy thông tin đăng nhập TURN tạm thời từ Supabase Edge Function "studyt-turn" (khoá bí mật nằm trên máy chủ).
    let iceCache = null, iceAt = 0, iceTried = 0, hasTurn = false;
    async function iceServers() {
      const extra = Array.isArray(window.STUDYT_TURN) ? window.STUDYT_TURN.filter(s => s && s.urls) : [];
      if (iceCache && now() - iceAt < 6 * 3600e3) return iceCache;
      let list = [];
      const c = sbClient();
      if (c && c.functions && now() - iceTried > 60000) {
        iceTried = now();
        try {
          const r = await Promise.race([c.functions.invoke('studyt-turn', { body: {} }), new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 6000))]);
          if (r && !r.error && r.data && Array.isArray(r.data.iceServers)) list = r.data.iceServers.filter(s => s && s.urls).slice(0, 12);
        } catch (_) {}
      }
      const all = STUN.concat(list, extra);
      hasTurn = all.some(s => [].concat(s.urls).some(u => /^turns?:/i.test(String(u))));
      if (list.length) { iceCache = all; iceAt = now(); }
      return all;
    }
    const MAX_CALL = 8;

    function mediaErr(e, what) {
      const n = e && e.name;
      toast(n === 'NotAllowedError' || n === 'SecurityError' ? 'Trình duyệt đang chặn ' + what + '. Bấm biểu tượng ổ khoá cạnh thanh địa chỉ để cho phép.'
        : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'Không tìm thấy ' + what + ' trên máy này.'
        : n === 'NotReadableError' ? 'Ứng dụng khác đang dùng ' + what + '.' : 'Không mở được ' + what + '.', 'warn');
    }
    async function getTrack(kind) {
      const s = await navigator.mediaDevices.getUserMedia(kind === 'audio'
        ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }
        : { video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 }, facingMode: 'user' } });
      return kind === 'audio' ? s.getAudioTracks()[0] : s.getVideoTracks()[0];
    }
    const senderOf = (pc, kind) => { const t = pc.getTransceivers().find(x => x.receiver && x.receiver.track && x.receiver.track.kind === kind); return t && t.sender; };
    function pushOne(p) {
      ['audio', 'video'].forEach(kd => {
        const s = senderOf(p.pc, kd);
        if (s) s.replaceTrack(kd === 'audio' ? (C.mic ? C.audio : null) : (C.cam ? C.video : null)).catch(() => {});
      });
    }
    const pushTracks = () => C.peers.forEach(pushOne);
    const callState = () => send('call', { on: C.on, mic: C.mic, cam: C.cam });
    function ensureAC() {
      if (C.ac) { if (C.ac.state === 'suspended') C.ac.resume().catch(() => {}); return; }
      try { C.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { C.ac = null; }
    }

    async function joinCall(withMic) {
      if (!R || C.on || C.busy) return;
      if (!canRtc()) { toast('Trình duyệt này chưa hỗ trợ gọi thoại/video.', 'warn'); return; }
      if (!window.isSecureContext) { toast('Cần mở trang bằng https để dùng micro và camera.', 'warn'); return; }
      if (present().filter(m => m.call).length >= MAX_CALL - 1) { toast('Cuộc gọi đã đủ ' + MAX_CALL + ' người.', 'warn'); return; }
      const code = R.code;
      C.busy = true; ensureAC();
      if (withMic) { try { C.audio = await getTrack('audio'); C.mic = true; } catch (e) { mediaErr(e, 'micro'); } }
      try { C.ice = await iceServers(); } catch (_) { C.ice = STUN; }
      C.busy = false;
      if (!R || R.code !== code) { [C.audio].forEach(t => t && t.stop()); C.audio = null; C.mic = false; return; }
      C.on = true;
      callState();
      sysMsg('Bạn đã vào cuộc gọi' + (C.mic ? '' : ' (micro đang tắt)') + '.');
      syncPeers(); renderCall(); renderMembers();
    }
    function endCall(quietly) {
      const was = C.on;
      stopRec(true);
      [...C.peers.keys()].forEach(closePeer);
      [C.audio, C.video].forEach(t => { try { t && t.stop(); } catch (_) {} });
      Object.assign(C, { on: false, mic: false, cam: false, audio: null, video: null, needTap: false });
      C.pendIce.clear(); C.fails.clear();
      C.tiles.forEach(t => { dropAn(t); t.el.remove(); }); C.tiles.clear();
      if (C.ac) { try { C.ac.close(); } catch (_) {} C.ac = null; }
      if (was && R && !quietly) { callState(); sysMsg('Bạn đã rời cuộc gọi.'); }
      renderCall(); if (!quietly) renderMembers();
    }
    async function toggleMic() {
      if (!C.on) return joinCall(true);
      if (!C.audio) { try { C.audio = await getTrack('audio'); } catch (e) { mediaErr(e, 'micro'); return; } }
      if (!C.on) { C.audio.stop(); C.audio = null; return; }
      C.mic = !C.mic; pushTracks(); callState(); renderCall(); renderMembers();
    }
    async function toggleCam() {
      if (!C.on) { await joinCall(false); if (!C.on) return; }
      if (C.cam) { C.cam = false; try { C.video && C.video.stop(); } catch (_) {} C.video = null; }
      else {
        try { C.video = await getTrack('video'); } catch (e) { mediaErr(e, 'camera'); return; }
        if (!C.on) { C.video.stop(); C.video = null; return; }
        C.cam = true;
        const v = C.video;
        v.addEventListener('ended', () => { if (C.video === v) { C.cam = false; C.video = null; pushTracks(); callState(); renderCall(); } });
      }
      pushTracks(); callState(); renderCall(); renderMembers();
    }

    function newPeer(k, offerer, sid) {
      const pc = new RTCPeerConnection({ iceServers: C.ice || STUN });
      const p = { k, pc, offerer, sid, at: now(), audio: null, video: null, out: [], outT: 0, ok: false };
      // Trickle ICE: gửi từng địa chỉ kết nối ngay khi tìm được (nhanh hơn, không bỏ sót địa chỉ qua STUN/TURN)
      const flush = () => { p.outT = 0; if (C.peers.get(k) !== p) return; while (p.out.length) send('rtc', { to: k, kind: 'ice', sid: p.sid, cands: p.out.splice(0, 20) }); };
      pc.onicecandidate = e => {
        if (!e.candidate || !e.candidate.candidate) return;
        p.out.push({ c: e.candidate.candidate, m: e.candidate.sdpMid, i: e.candidate.sdpMLineIndex });
        if (!p.outT) p.outT = setTimeout(flush, 150);
      };
      pc.ontrack = e => {
        if (e.track.kind === 'audio') p.audio = e.track; else if (e.track.kind === 'video') p.video = e.track;
        e.track.onunmute = () => renderCall();
        renderCall();
      };
      pc.onconnectionstatechange = () => {
        if (C.peers.get(k) !== p) return;
        const s = pc.connectionState;
        if (s === 'connected') { p.ok = true; C.fails.delete(k); }
        else if (s === 'failed') { C.fails.set(k, (C.fails.get(k) || 0) + 1); closePeer(k); if (R && R.me.k < k) setTimeout(syncPeers, 1200); }
        else if (s === 'disconnected') setTimeout(() => { if (C.peers.get(k) === p && pc.connectionState === 'disconnected') restartPeer(p); }, 5000);
        renderCall();
      };
      C.peers.set(k, p);
      return p;
    }
    function closePeer(k) {
      const p = C.peers.get(k); if (!p) return;
      C.peers.delete(k);
      clearTimeout(p.outT);
      try { p.pc.onicecandidate = null; p.pc.ontrack = null; p.pc.onconnectionstatechange = null; p.pc.close(); } catch (_) {}
    }
    function addCands(peer, list) { list.forEach(x => { peer.pc.addIceCandidate({ candidate: x.c, sdpMid: x.m, sdpMLineIndex: x.i }).catch(() => {}); }); }
    function drainIce(peer) { const key = peer.k + '|' + peer.sid, q = C.pendIce.get(key); if (q) { C.pendIce.delete(key); addCands(peer, q); } }
    async function callPeer(k) {
      const p = newPeer(k, true, uid()), pc = p.pc;
      try {
        pc.addTransceiver('audio', { direction: 'sendrecv' });
        pc.addTransceiver('video', { direction: 'sendrecv' });
        pushOne(p);
        await pc.setLocalDescription(await pc.createOffer());
        if (C.peers.get(k) !== p || !R) return;
        send('rtc', { to: k, kind: 'offer', sid: p.sid, sdp: pc.localDescription.sdp });
      } catch (e) { console.warn('[StudyT Group] rtc offer', e); if (C.peers.get(k) === p) closePeer(k); }
    }
    // Mạng chập chờn (đổi wifi ↔ 4G…): khởi động lại đường kết nối mà không phải gọi lại từ đầu
    async function restartPeer(p) {
      if (C.peers.get(p.k) !== p || !R) return;
      if (!p.offerer) return; // bên mời sẽ khởi động lại
      try {
        if (p.pc.restartIce) p.pc.restartIce();
        await p.pc.setLocalDescription(await p.pc.createOffer({ iceRestart: true }));
        if (C.peers.get(p.k) !== p) return;
        send('rtc', { to: p.k, kind: 'offer', sid: p.sid, sdp: p.pc.localDescription.sdp });
      } catch (e) { closePeer(p.k); setTimeout(syncPeers, 800); }
    }
    async function onRtc(p) {
      if (p.to !== R.me.k || !C.on) return;
      const sid = clip(p.sid, 40); if (!sid) return;
      if (p.kind === 'ice') {
        if (!Array.isArray(p.cands)) return;
        const list = p.cands.slice(0, 30).filter(x => x && typeof x.c === 'string' && x.c.length < 800).map(x => ({ c: x.c, m: x.m == null ? null : clip(x.m, 20), i: x.i == null ? null : +x.i }));
        const peer = C.peers.get(p.from);
        if (!peer || peer.sid !== sid || !peer.pc.remoteDescription) {
          const key = p.from + '|' + sid, q = C.pendIce.get(key) || [];
          q.push(...list); C.pendIce.set(key, q.slice(-120));
          if (C.pendIce.size > 40) C.pendIce.delete(C.pendIce.keys().next().value);
          return;
        }
        addCands(peer, list);
        return;
      }
      if (typeof p.sdp !== 'string' || p.sdp.length > 40000) return;
      if (p.kind === 'offer') {
        let peer = C.peers.get(p.from);
        const renego = !!(peer && peer.sid === sid && !peer.offerer);
        if (!renego) { closePeer(p.from); peer = newPeer(p.from, false, sid); }
        const pc = peer.pc;
        try {
          await pc.setRemoteDescription({ type: 'offer', sdp: p.sdp });
          if (!renego) { pc.getTransceivers().forEach(t => { try { t.direction = 'sendrecv'; } catch (_) {} }); pushOne(peer); }
          drainIce(peer);
          await pc.setLocalDescription(await pc.createAnswer());
          if (C.peers.get(p.from) !== peer || !R) return;
          send('rtc', { to: p.from, kind: 'answer', sid, sdp: pc.localDescription.sdp });
        } catch (e) { console.warn('[StudyT Group] rtc answer', e); if (C.peers.get(p.from) === peer) closePeer(p.from); }
        renderCall();
      } else if (p.kind === 'answer') {
        const peer = C.peers.get(p.from);
        if (!peer || !peer.offerer || peer.sid !== sid || peer.pc.signalingState !== 'have-local-offer') return;
        try { await peer.pc.setRemoteDescription({ type: 'answer', sdp: p.sdp }); drainIce(peer); }
        catch (e) { console.warn('[StudyT Group] rtc', e); closePeer(p.from); }
      }
    }
    function syncPeers() {
      if (!R) return;
      const want = new Set(C.on ? present().filter(m => m.call).map(m => m.k) : []);
      [...C.peers.keys()].forEach(k => { if (!want.has(k)) closePeer(k); });
      want.forEach(k => {
        const p = C.peers.get(k);
        if (!(R.me.k < k)) { // bên kia gửi lời mời; kết nối treo quá lâu thì bỏ để nhận lời mời mới
          if (p && !p.ok && now() - p.at > 40000) closePeer(k);
          return;
        }
        if (!p) callPeer(k);
        else if (!p.ok && now() - p.at > 25000) { C.fails.set(k, (C.fails.get(k) || 0) + 1); closePeer(k); callPeer(k); }
      });
      renderCall();
    }

    function dropAn(t) { if (t.an) { try { t.an.src.disconnect(); } catch (_) {} t.an = null; } }
    function makeTile(p) {
      const el = make('div', 'gr-tile' + (p.me ? ' me' : ''));
      // Hình và tiếng tách riêng: <video> luôn tắt tiếng, tiếng phát qua <audio> (ổn định hơn trên iPhone/Android)
      const v = make('video'); v.autoplay = true; v.playsInline = true; v.muted = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      const a = p.me ? null : make('audio');
      if (a) { a.autoplay = true; a.setAttribute('playsinline', ''); a.volume = 1; }
      const av = make('span', 'gr-tav', initials(p.name)); av.style.setProperty('--h', hue(p.k.split(':')[0]));
      const lab = make('span', 'gr-tname');
      const st = make('span', 'gr-tst');
      el.append(v, av, lab, st); if (a) el.append(a);
      return { k: p.k, el, v, a, av, lab, st, me: !!p.me, lvl: 0, an: null, vt: null, at: null };
    }
    function playEl(el, isAudio) {
      if (!el || !el.srcObject || !el.paused) return;
      el.play().catch(() => { if (isAudio && !C.needTap) { C.needTap = true; renderCallBar(); } });
    }
    function updateTile(t, p) {
      const peer = C.peers.get(p.k);
      const vt = t.me ? C.video : (peer ? peer.video : null);
      if (t.vt !== vt) { t.vt = vt; t.v.srcObject = vt ? new MediaStream([vt]) : null; }
      if (t.a) {
        const at = peer ? peer.audio : null;
        if (t.at !== at) { t.at = at; t.a.srcObject = at ? new MediaStream([at]) : null; }
        playEl(t.a, true);
      }
      playEl(t.v, false);
      t.el.classList.toggle('cam', !!p.cam);
      t.el.classList.toggle('muted', !p.mic);
      const state = t.me ? 'connected' : peer ? peer.pc.connectionState : 'new';
      t.el.dataset.conn = state;
      const lab = (p.me ? 'Bạn' : p.name) + (p.mic ? '' : ' 🔇');
      if (t.lab.textContent !== lab) t.lab.textContent = lab;
      const blocked = !t.me && (C.fails.get(p.k) || 0) >= 2 && !hasTurn;
      const st = t.me || state === 'connected' ? '' : blocked ? 'Mạng chặn kết nối trực tiếp' : state === 'disconnected' ? 'Mất kết nối, đang nối lại…' : 'Đang kết nối…';
      if (t.st.textContent !== st) t.st.textContent = st;
      // phân tích âm lượng để sáng viền người đang nói
      const at = t.me ? (C.mic ? C.audio : null) : (peer && p.mic ? peer.audio : null) || null;
      if ((t.an ? t.an.track : null) !== at) {
        dropAn(t);
        if (at && C.ac) {
          try {
            const src = C.ac.createMediaStreamSource(new MediaStream([at])), an = C.ac.createAnalyser();
            an.fftSize = 512; src.connect(an);
            t.an = { src, an, track: at, buf: new Uint8Array(an.fftSize) };
          } catch (_) { t.an = null; }
        }
      }
    }
    function speaking() {
      C.tiles.forEach(t => {
        let on = false;
        if (t.an) {
          t.an.an.getByteTimeDomainData(t.an.buf);
          let s = 0; for (let i = 0; i < t.an.buf.length; i++) { const d = (t.an.buf[i] - 128) / 128; s += d * d; }
          t.lvl = t.lvl * .6 + Math.sqrt(s / t.an.buf.length) * .4;
          on = t.lvl > .035;
        } else t.lvl = 0;
        if (t.el.classList.contains('talk') !== on) t.el.classList.toggle('talk', on);
      });
    }
    function callPeople() {
      const out = [];
      if (C.on) out.push({ k: R.me.k, name: R.me.name, me: true, mic: C.mic, cam: C.cam });
      present().filter(m => m.call).forEach(m => out.push({ k: m.k, name: m.name, mic: !!m.mic, cam: !!m.cam }));
      return out;
    }
    const ICO = {
      mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M19 11a7 7 0 0 1-14 0M12 18v3"/>',
      micOff: '<path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.8-1"/><path d="M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 10.6 6M12 18v3M3 3l18 18"/>',
      cam: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3z"/>',
      camOff: '<path d="M16 16v.5a2.5 2.5 0 0 1-2.5 2.5H5.5A2.5 2.5 0 0 1 3 16.5v-8A2.5 2.5 0 0 1 5.5 6H6M10 6h3.5A2.5 2.5 0 0 1 16 8.5V10l5-3v10l-2-1.2"/><path d="M3 3l18 18"/>',
      hang: '<path d="M3 15.5c5-4.7 13-4.7 18 0l-2.4 2.4-3.2-1.7v-2.6a12 12 0 0 0-6.8 0v2.6l-3.2 1.7z"/>',
      ear: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
      rec: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/>',
      copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>'
    };
    const svg = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>';
    function ibtn(icon, label, fn, cls) { const b = make('button', 'gr-ibtn' + (cls ? ' ' + cls : '')); b.type = 'button'; b.innerHTML = svg(icon); b.title = label; b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
    /* ---- ghi lại cuộc trò chuyện: trộn tiếng mọi người trong cuộc gọi thành 1 file âm thanh + biên bản chat ---- */
    const REC = { mr: null };
    function recTracks() { const out = []; if (C.mic && C.audio) out.push(C.audio); C.peers.forEach(p => { if (p.audio) out.push(p.audio); }); return out; }
    function recMix() { if (!REC.mr || !REC.ac) return; recTracks().forEach(t => { if (REC.seen.has(t.id) || t.readyState !== 'live') return; try { REC.ac.createMediaStreamSource(new MediaStream([t])).connect(REC.dest); REC.seen.add(t.id); } catch (_) {} }); }
    const recFmt = ms => { const t = Math.floor(ms / 1000); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
    function paintRec() { if (!ui || !ui.recBtn) return; const on = !!REC.mr; ui.recBtn.classList.toggle('on', on); ui.recBtn.classList.toggle('gr-rec-on', on); ui.recBtn.querySelector('small').textContent = on ? recFmt(Date.now() - REC.t0) : 'Ghi lại'; ui.recBtn.setAttribute('aria-pressed', String(on)); ui.recBtn.title = on ? 'Dừng ghi và tải file về' : 'Ghi lại cuộc trò chuyện'; if (ui.recBadge) ui.recBadge.hidden = !on; }
    async function toggleRec() {
      if (REC.mr) { stopRec(); return; }
      if (!window.MediaRecorder) { toast('Trình duyệt này chưa hỗ trợ ghi lại.', 'warn'); return; }
      if (!C.on) { await joinCall(true); if (!C.on) return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) { toast('Trình duyệt này chưa hỗ trợ ghi lại.', 'warn'); return; }
      const ac = new A(); const dest = ac.createMediaStreamDestination(); try { ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(dest); o.start(); } catch (_) {}
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
      let mr; try { mr = new MediaRecorder(dest.stream, mime ? { mimeType: mime } : undefined); } catch (e) { ac.close(); toast('Không bắt đầu ghi được: ' + e.message, 'warn'); return; }
      Object.assign(REC, { mr, ac, dest, seen: new Set(), chunks: [], t0: Date.now(), room: R.name, code: R.code, chat0: R.chat.length, mime: mr.mimeType || mime || 'audio/webm' });
      mr.ondataavailable = e => { if (e.data && e.data.size) REC.chunks.push(e.data); };
      mr.onstop = () => {
        const stamp = new Date(REC.t0), tag = stamp.getFullYear() + '-' + String(stamp.getMonth() + 1).padStart(2, '0') + '-' + String(stamp.getDate()).padStart(2, '0') + '_' + String(stamp.getHours()).padStart(2, '0') + 'h' + String(stamp.getMinutes()).padStart(2, '0');
        const base = 'StudyT-' + (REC.room || 'phong').replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40) + '-' + tag;
        const ext = /mp4/.test(REC.mime) ? 'm4a' : /ogg/.test(REC.mime) ? 'ogg' : 'webm';
        const dl = (blob, name) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
        if (REC.chunks.length) dl(new Blob(REC.chunks, { type: REC.mime }), base + '.' + ext); else toast('Không thu được âm thanh nào. Hãy cho phép micro rồi thử lại.', 'warn');
        if (REC.lines && REC.lines.length) dl(new Blob(['Biên bản trò chuyện · ' + REC.room + ' (mã ' + REC.code + ')\n' + stamp.toLocaleString('vi-VN') + ' · thời lượng ' + recFmt(REC.dur) + '\n\n' + REC.lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }), base + '.txt');
        try { REC.ac.close(); } catch (_) {}
        Object.assign(REC, { mr: null, ac: null, dest: null, chunks: [] }); paintRec();
      };
      mr.start(1000); recMix(); paintRec();
      sendChat('🔴 Mình bắt đầu ghi lại cuộc trò chuyện này.');
      toast('Đang ghi lại. Bấm nút ghi lần nữa để dừng và tải file về.', 'ok');
    }
    function stopRec(quiet) {
      if (!REC.mr) return; REC.dur = Date.now() - REC.t0;
      REC.lines = R ? R.chat.slice(REC.chat0).map(m => { const d = new Date(m.at); return '[' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '] ' + (m.sys ? '· ' : (m.name || 'Bạn') + ': ') + m.text; }) : [];
      if (!quiet && R) sendChat('⏹ Mình đã dừng ghi (' + recFmt(REC.dur) + ').');
      try { REC.mr.state !== 'inactive' ? REC.mr.stop() : REC.mr.onstop(); } catch (_) {}
    }
    setInterval(() => { if (REC.mr) { recMix(); paintRec(); } }, 1000);
    function renderCallBar() {
      if (!ui || !ui.callBar || !R) return;
      const bar = ui.callBar; bar.replaceChildren();
      const others = present().filter(m => m.call).length;
      const micOn = C.on && C.mic, camOn = C.on && C.cam;
      const mic = ibtn(micOn ? 'mic' : 'micOff', micOn ? 'Tắt micro' : (C.on ? 'Bật micro' : (others ? 'Vào cuộc gọi và bật micro' : 'Bật micro (bắt đầu gọi)')), () => C.on ? toggleMic() : joinCall(true), micOn ? 'is-on' : 'is-off');
      mic.setAttribute('aria-pressed', String(micOn));
      const cam = ibtn(camOn ? 'cam' : 'camOff', camOn ? 'Tắt camera' : 'Bật camera', async () => { if (!C.on) { await joinCall(true); if (C.on && !C.cam) toggleCam(); } else toggleCam(); }, camOn ? 'is-on' : 'is-off');
      cam.setAttribute('aria-pressed', String(camOn));
      bar.append(mic, cam);
      if (!C.on) { if (others) bar.append(ibtn('ear', 'Chỉ nghe (không bật micro)', () => joinCall(false), 'is-plain')); return; }
      if (C.needTap) bar.append(btn('🔊 Bấm để nghe mọi người', () => { C.needTap = false; ensureAC(); C.tiles.forEach(t => { if (t.a) t.a.play().catch(() => {}); t.v.play().catch(() => {}); }); renderCallBar(); }, 'primary'));
      bar.append(ibtn('hang', 'Rời cuộc gọi', () => endCall(), 'is-hang'));
    }
    function renderCall() {
      if (!ui || !ui.call || !R) return;
      const people = callPeople();
      const n = people.length;
      ui.callInfo.textContent = n ? n + ' người trong cuộc gọi' : 'Chưa ai bật micro hay camera';
      ui.call.classList.toggle('live', C.on);
      ui.call.dataset.n = String(Math.min(n, 9));
      const keep = new Set(people.map(p => p.k));
      C.tiles.forEach((t, k) => { if (!keep.has(k)) { dropAn(t); t.el.remove(); C.tiles.delete(k); } });
      people.forEach(p => {
        let t = C.tiles.get(p.k);
        if (!t) { t = makeTile(p); C.tiles.set(p.k, t); }
        if (t.el.parentNode !== ui.callGrid) ui.callGrid.append(t.el);
        updateTile(t, p);
      });
      ui.callGrid.hidden = !n; drawGallery(); recMix();
      const blocked = C.on && !hasTurn && [...C.fails.values()].some(x => x >= 2);
      ui.callNote.hidden = !blocked;
      ui.callNote.classList.toggle('warn', blocked);
      ui.callNote.textContent = blocked ? 'Không nối được âm thanh: mạng của bạn hoặc người kia (4G, wifi trường/công ty) chặn kết nối trực tiếp. Hãy thử cùng một wifi khác, hoặc nhờ quản trị viên bật máy chủ chuyển tiếp TURN (hướng dẫn trong CHANGELOG v74).'
        : C.on ? 'Đang chờ bạn học khác tham gia cuộc gọi…'
        : n ? 'Mọi người đang nói chuyện. Tham gia để nghe và nói cùng.' : 'Bật micro để nói chuyện, bật camera để nhìn thấy nhau. Âm thanh và hình ảnh đi thẳng giữa các máy, không lưu lại ở đâu.';
      renderCallBar();
    }

    /* ================= kết thúc phòng ================= */
    function endRoom() {
      if (!R || !isHost()) return;
      if (!confirm('Kết thúc phòng "' + R.name + '" cho tất cả mọi người?\nMọi người sẽ được đưa ra khỏi phòng và cuộc gọi.')) return;
      const n = R.name;
      send('end', { roomName: R.name });
      remember({ endedAt: new Date().toISOString() });
      leave(true); render();
      toast('Đã kết thúc phòng "' + n + '"', 'ok');
    }

    /* ================= Đố nhanh ================= */
    function buildQuiz(src) {
      const d = D();
      let pool = src === 'mistakes'
        ? (d.mistakes || []).filter(m => !m.fixedAt && m.q && m.right).map(m => ({ q: m.q, a: m.right }))
        : (d.cards || []).filter(c => c.q && c.a).map(c => ({ q: c.q, a: c.a }));
      pool = pool.filter(x => String(x.a).length <= 140);
      const answers = [...new Set(pool.map(x => String(x.a).trim()))];
      if (pool.length < 4 || answers.length < 4) return null;
      return shuffle(pool).slice(0, 5).map(x => {
        const wrong = shuffle(answers.filter(a => a !== String(x.a).trim())).slice(0, 3);
        const opts = shuffle([String(x.a).trim(), ...wrong]);
        return { q: clip(x.q, 300), opts: opts.map(o => clip(o, 140)), ans: opts.indexOf(String(x.a).trim()) };
      });
    }
    function quizWire() { const z = R.quiz; if (!z) return null; return { id: z.id, qs: z.qs, i: z.i, phase: z.phase, remain: z.phase === 'ask' ? Math.max(0, z.endsAt - now()) : 0, answers: z.answers, host: z.host, src: z.src }; }
    function applyQuiz(w) {
      if (!w || typeof w !== 'object' || !Array.isArray(w.qs)) { if (w === null && R.quiz) { R.quiz = null; renderQuiz(); } return; }
      const qs = w.qs.slice(0, 10).map(q => ({ q: clip(q.q, 300), opts: (Array.isArray(q.opts) ? q.opts : []).slice(0, 4).map(o => clip(o, 140)), ans: Math.max(0, Math.min(3, +q.ans || 0)) }));
      const prev = R.quiz && R.quiz.id === w.id ? R.quiz : null;
      R.quiz = {
        id: clip(w.id, 40), qs, i: Math.max(0, Math.min(qs.length - 1, +w.i || 0)), phase: ['ask', 'reveal', 'done'].includes(w.phase) ? w.phase : 'ask',
        endsAt: now() + Math.max(0, +w.remain || 0), answers: (prev && prev.answers) || {}, host: clip(w.host, 40), src: w.src, revealAt: now(), mine: prev ? prev.mine : {}
      };
      if (w.answers && typeof w.answers === 'object') Object.entries(w.answers).slice(0, 60).forEach(([k, v]) => { if (v && typeof v === 'object') R.quiz.answers[clip(k, 80)] = sanitizeAns(v, R.quiz.answers[k]); });
      if (R.quiz.phase === 'reveal') recordMine();
      renderQuiz();
    }
    const sanitizeAns = (v, old) => { const o = Object.assign({}, old || {}); Object.entries(v).slice(0, 12).forEach(([i, a]) => { if (a && typeof a === 'object') o[+i] = { idx: +a.idx, ms: Math.max(0, Math.min(Q_MS, +a.ms || Q_MS)), name: clip(a.name, 40) }; }); return o; };
    function startQuiz(src) {
      const qs = buildQuiz(src);
      if (!qs) { toast(src === 'mistakes' ? 'Cần ít nhất 4 lỗi chưa sửa (có đáp án) để tạo câu đố.' : 'Cần ít nhất 4 thẻ nhớ có đáp án khác nhau để tạo câu đố.', 'warn'); return; }
      R.quiz = { id: uid(), qs, i: 0, phase: 'ask', endsAt: now() + Q_MS, answers: {}, host: R.me.name, src, revealAt: 0, mine: {} };
      send('quiz', { quiz: quizWire() }); sysMsg('Bắt đầu Đố nhanh ' + qs.length + ' câu!'); renderQuiz();
    }
    function quizAnswer(k, name, qid, idx, ms) {
      const z = R.quiz; if (!z || typeof qid !== 'string') return;
      const [id, i] = qid.split(':'); if (id !== z.id || +i !== z.i || z.phase !== 'ask') return;
      const a = z.answers[k] || (z.answers[k] = {});
      if (a[z.i]) return;
      a[z.i] = { idx: Math.max(-1, Math.min(3, +idx)), ms: Math.max(0, Math.min(Q_MS, +ms || Q_MS)), name: clip(name, 40) };
      renderQuiz();
    }
    function myAnswer(idx) {
      const z = R.quiz; if (!z || z.phase !== 'ask') return;
      const a = z.answers[R.me.k] || (z.answers[R.me.k] = {}); if (a[z.i]) return;
      const ms = Math.max(0, Math.min(Q_MS, Q_MS - (z.endsAt - now())));
      a[z.i] = { idx, ms, name: R.me.name };
      send('ans', { qid: z.id + ':' + z.i, idx, ms });
      renderQuiz();
    }
    function quizTick() {
      const z = R.quiz;
      if (z.phase === 'ask') {
        const people = everyone().map(p => p.k);
        const all = people.every(k => z.answers[k] && z.answers[k][z.i]);
        if (now() >= z.endsAt || all) { z.phase = 'reveal'; z.revealAt = now(); recordMine(); send('quiz', { quiz: quizWire() }); renderQuiz(); }
      } else if (z.phase === 'reveal' && now() - z.revealAt > REVEAL_MS) {
        if (z.i + 1 < z.qs.length) { z.i++; z.phase = 'ask'; z.endsAt = now() + Q_MS; }
        else { z.phase = 'done'; sysMsg('Kết thúc Đố nhanh – xem bảng điểm nhé.'); }
        send('quiz', { quiz: quizWire() }); renderQuiz();
      }
    }
    function recordMine() {
      const z = R.quiz; if (!z || z.mine[z.i]) return; z.mine[z.i] = true;
      const q = z.qs[z.i], a = (z.answers[R.me.k] || {})[z.i];
      try {
        const M = window.StudyTMistake; if (!M) return;
        if (!a || a.idx !== q.ans) { M.record({ q: q.q, wrong: a && a.idx >= 0 ? q.opts[a.idx] : '', right: q.opts[q.ans], subject: R.subject || '', src: 'group', cause: a ? '' : 'forget' }); save(); }
        else if (M.correct) { M.correct(q.q); save(); }
      } catch (e) { console.warn('[StudyT Group] mistake', e); }
    }
    function scores() {
      const z = R.quiz, out = {};
      everyone().forEach(p => { out[p.k] = { name: p.me ? p.name + ' (bạn)' : p.name, pts: 0, right: 0 }; });
      Object.entries(z.answers).forEach(([k, a]) => {
        Object.entries(a).forEach(([i, v]) => {
          i = +i; if (i > z.i || (i === z.i && z.phase === 'ask')) return;
          const o = out[k] || (out[k] = { name: (k === R.me.k ? R.me.name + ' (bạn)' : v.name || 'Bạn học'), pts: 0, right: 0 });
          if (z.qs[i] && v.idx === z.qs[i].ans) { o.right++; o.pts += 500 + Math.round(500 * (1 - v.ms / Q_MS)); }
        });
      });
      return Object.entries(out).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.pts - a.pts);
    }

    /* ================= giao diện ================= */
    function setBadge() {
      const b = tabBtn(); const x = b && b.querySelector('.stn-badge'); if (!x) return;
      const n = R ? present().length + 1 : 0;
      x.hidden = !R; x.textContent = n; x.classList.toggle('gr-live', !!R);
      if (b) b.title = R ? 'Đang ở phòng ' + R.name + ' · ' + n + ' người' : '';
    }
    function render() { if (R) renderRoom(); else renderLobby(); setBadge(); }
    function renderAll() { if (!ui) return render(); renderHead(); renderCall(); renderTimer(); renderMembers(); renderGoals(); renderQuiz(); renderChat(); setBadge(); }

    function roomForms(onDone) {
      // tạo phòng
      const cf = make('form', 'gr-create');
      const nm = E.field('Tên phòng', 'input', 'Ví dụ: Ôn Giải tích – nhóm 3'); nm.input.maxLength = 60;
      const subj = E.field('Mình sẽ học', 'input', 'Môn hoặc chủ đề (không bắt buộc)'); subj.input.maxLength = 60;
      cf.append(nm.wrap, subj.wrap, make('p', 'stpro-muted gr-nolimit', '♾ Không giới hạn thời gian. Phòng mở đến khi mọi người rời đi hoặc bạn (chủ phòng) bấm “Kết thúc phòng”.'));
      const go = btn('Tạo phòng', null, 'primary'); go.type = 'submit'; cf.append(go);
      cf.addEventListener('submit', e => {
        e.preventDefault(); onDone();
        const code = newCode();
        const name = nm.input.value.trim() || 'Phòng của ' + myName().split(' ').slice(-1)[0];
        join(code, { create: true, name });
        if (R) { R.subject = subj.input.value.trim(); remember({ subject: R.subject }); renderMembers(); }
      });
      // vào phòng
      const jf = make('form', 'gr-join');
      const code = E.field('Mã phòng (6 ký tự)', 'input', 'K7M2QX');
      code.input.maxLength = 8; code.input.autocomplete = 'off'; code.input.spellcheck = false; code.input.classList.add('gr-codein');
      code.input.addEventListener('input', () => { const p = code.input.selectionStart; code.input.value = cleanCode(code.input.value); code.input.setSelectionRange(p, p); });
      jf.append(code.wrap);
      const jb = btn('Vào phòng', null, 'primary'); jb.type = 'submit'; jf.append(jb);
      jf.append(make('p', 'stpro-muted gr-note', 'Ai có mã đều vào được phòng. Tin nhắn chỉ gửi thẳng giữa các thành viên đang trong phòng và lưu trên máy của từng người.'));
      jf.addEventListener('submit', e => { e.preventDefault(); if (cleanCode(code.input.value).length !== 6) { toast('Mã phòng gồm 6 ký tự, ví dụ: K7M2QX', 'warn'); code.input.focus(); return; } onDone(); join(code.input.value); });
      return { cf, jf, nm, code };
    }
    function openRoomDialog(mode = 'create') {
      document.querySelector('.gr-dlg')?.remove();
      const prev = document.activeElement;
      const dlg = make('div', 'gr-dlg'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Tạo hoặc vào phòng học nhóm');
      const box = make('div', 'gr-dlg-box');
      const head = make('div', 'gr-dlg-head'); head.append(make('h3', '', 'Học nhóm'));
      const x = make('button', 'gr-dlg-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); head.append(x);
      const tabs = make('div', 'gr-dlg-tabs'); tabs.setAttribute('role', 'tablist');
      const close = () => { dlg.remove(); document.removeEventListener('keydown', onKey, true); if (prev && prev.focus && prev.isConnected) prev.focus(); };
      const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
      document.addEventListener('keydown', onKey, true);
      const f = roomForms(close);
      const tC = make('button', '', '＋ Tạo phòng mới'), tJ = make('button', '', '→ Vào phòng bằng mã');
      [tC, tJ].forEach(b => { b.type = 'button'; b.setAttribute('role', 'tab'); tabs.append(b); });
      const show = m => { const c = m === 'create'; tC.classList.toggle('on', c); tJ.classList.toggle('on', !c); tC.setAttribute('aria-selected', String(c)); tJ.setAttribute('aria-selected', String(!c)); f.cf.hidden = !c; f.jf.hidden = c; (c ? f.nm : f.code).input.focus(); };
      tC.addEventListener('click', () => show('create')); tJ.addEventListener('click', () => show('join'));
      x.addEventListener('click', close); dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
      box.append(head, tabs, f.cf, f.jf); dlg.append(box); document.body.append(dlg);
      show(mode);
    }
    function dropStage() { document.querySelectorAll('.gr-stage').forEach(x => x.remove()); document.body.classList.remove('gr-in-room'); }

    function renderLobby() {
      ui = null; dropStage();
      pane.replaceChildren();
      const hero = make('section', 'gr-hero');
      const hl = make('div', 'gr-hero-l');
      hl.append(make('p', 'stn-eyebrow', 'Học cùng nhau'), make('h3', '', 'Phòng học nhóm'),
        make('p', 'stn-lead', 'Bấm + để tạo phòng hoặc nhập mã. Gửi mã cho bạn bè là học cùng nhau ngay.'));
      hl.append(make('p', 'gr-pitch', 'Nói chuyện, nhìn thấy nhau và cùng tập trung, như ngồi chung một bàn học.'));
      const art = make('div', 'gr-hero-art'); art.setAttribute('aria-hidden', 'true');
      ['MA', 'TL', 'HN', 'QP'].forEach((n, i) => { const a = make('span', 'gr-av gr-av-' + i, n); art.append(a); });
      const live = make('b', 'gr-hero-clock gr-live-badge'); live.append(make('i'), document.createTextNode('LIVE')); art.append(live);
      const plus = make('button', 'gr-plus'); plus.type = 'button'; plus.setAttribute('aria-label', 'Tạo phòng hoặc vào phòng bằng mã'); plus.title = 'Tạo phòng / vào phòng';
      plus.append(make('span', 'gr-plus-i', '+'), make('b', '', 'Phòng'));
      plus.addEventListener('click', () => openRoomDialog('create'));
      hero.append(hl, art, plus);
      pane.append(hero);
      const quick = make('div', 'gr-quick');
      quick.append(btn('＋ Tạo phòng mới', () => openRoomDialog('create'), 'primary'), btn('→ Vào phòng bằng mã', () => openRoomDialog('join')));
      pane.append(quick);

      // phòng gần đây
      const list = groups();
      const rc = make('section', 'stpro-card');
      rc.append(make('h3', '', 'Phòng gần đây'));
      if (!list.length) rc.append(make('div', 'stpro-empty', 'Chưa vào phòng nào. Bấm + để tạo phòng và rủ bạn cùng học nhé.'));
      else {
        const ul = make('div', 'gr-recent');
        list.slice(0, 8).forEach(g => {
          const row = make('div', 'gr-rrow');
          const info = make('div', 'gr-rinfo');
          info.append(make('b', '', g.name || 'Phòng ' + g.code), make('small', '', 'Mã ' + g.code + ' · ' + (g.minutes || 0) + ' phút đã học · ' + new Date(g.lastAt || g.createdAt).toLocaleDateString('vi-VN') + (g.endedAt ? ' · đã kết thúc' : '')));
          row.append(make('span', 'gr-rcode', g.code), info, g.endedAt ? btn('Mở lại', () => join(g.code, { name: g.name, create: true })) : btn('Vào lại', () => join(g.code, { name: g.name })),
            btn('Xoá', () => { D().groups = groups().filter(x => x.code !== g.code); try { localStorage.removeItem(chatKey(g.code)); } catch (_) {} save(); renderLobby(); }, 'ghost'));
          ul.append(row);
        });
        rc.append(ul);
      }
      const totalMin = list.reduce((a, g) => a + (+g.minutes || 0), 0);
      if (totalMin) rc.append(make('p', 'stpro-muted', 'Tổng thời gian học nhóm: ' + totalMin + ' phút qua ' + list.reduce((a, g) => a + (+g.sessions || 0), 0) + ' phiên.'));
      pane.append(rc);
    }

    /* ---------- phòng toàn màn hình (kiểu Zoom) ---------- */
    /* ---------- bảng trắng dùng chung (studyt-board.js, tải khi có người mở) ---------- */
    let wbLoad = null;
    const needBoard = () => window.StudyTBoard ? Promise.resolve() : wbLoad || (wbLoad = new Promise((ok, no) => { const s = document.createElement('script'); s.src = './studyt-board.js?v=1'; s.onload = ok; s.onerror = () => { wbLoad = null; s.remove(); no(new Error('Chưa tải được bảng trắng. Kiểm tra mạng rồi thử lại.')); }; document.head.append(s); }));
    async function board() {
      const room = R; await needBoard(); if (!R || R !== room) return null; if (R.wb) return R.wb;
      R.wb = window.StudyTBoard.create({ me: R.me, key: 'studyt_group_board_' + R.code, isHost: () => !!isHost(), hostKey, toast, send: (t, b) => { if (R === room) send(t, b); }, notify: n => { if (!ui || !ui.boardBtn) return; const d = ui.boardBtn.querySelector('.gr-unread'); if (d.hidden) { d.hidden = false; toast((n || 'Có bạn') + ' đang viết trên bảng trắng'); } } });
      (R.wbq || []).forEach(R.wb.recv); R.wbq = null; return R.wb;
    }
    function boardMsg(p) { if (R.wb) { R.wb.recv(p); return; } if (p.a === 'ask' || p.a === 'full' || p.a === 'end') return; R.wbq = R.wbq || []; if (R.wbq.length < 2000) R.wbq.push(p); board().catch(() => {}); }
    async function toggleBoard() {
      if (!ui) return; const on = !ui.view.classList.contains('gr-on-board'); let w; try { w = await board(); } catch (e) { toast(e.message, 'warn'); return; } if (!w || !ui) return;
      ui.view.classList.toggle('gr-on-board', on); ui.boardBtn.classList.toggle('on', on); ui.boardBtn.setAttribute('aria-pressed', String(on)); ui.boardBtn.querySelector('.gr-unread').hidden = true;
      if (on) { ui.view.append(w.el); if (innerWidth <= 820) panel(null); } else w.el.remove(); w.show(on);
    }
    const PANELS = { chat: ['💬', 'Trò chuyện'], members: ['👥', 'Thành viên'], timer: ['⏱', 'Đồng hồ'], goals: ['🎯', 'Mục tiêu'], quiz: ['🏆', 'Đố nhanh'] };
    function panel(name) {
      if (!ui) return;
      if (name === ui.panelName) name = null;
      ui.panelName = name;
      Object.entries(ui.panels).forEach(([k, el]) => { el.hidden = k !== name; });
      ui.drawer.hidden = !name; ui.stage.classList.toggle('gr-has-panel', !!name);
      ui.drawerTitle.textContent = name ? PANELS[name][1] : '';
      Object.entries(ui.toolBtns).forEach(([k, b]) => { b.classList.toggle('on', k === name); b.setAttribute('aria-pressed', String(k === name)); });
      if (name === 'chat') { ui.seen = R ? R.chat.filter(m => !m.sys).length : 0; paintUnread(); setTimeout(() => ui && ui.chatInput && ui.chatInput.focus(), 30); }
    }
    function paintUnread() {
      if (!ui || !ui.toolBtns || !R) return;
      const n = R.chat.filter(m => !m.sys).length; if (ui.panelName === 'chat') ui.seen = n;
      const u = Math.max(0, n - (ui.seen || 0)), b = ui.toolBtns.chat.querySelector('.gr-unread');
      b.hidden = !u; b.textContent = u > 9 ? '9+' : String(u);
    }
    function drawGallery() {
      if (!ui || !ui.gallery || !R) return;
      const inCall = new Set(callPeople().map(p => p.k)), list = everyone().filter(p => !inCall.has(p.k));
      ui.view.dataset.mode = inCall.size ? 'call' : 'gallery';
      ui.gallery.replaceChildren();
      const ST = { focus: '🎯 Đang tập trung', break: '☕ Đang nghỉ', away: '💤 Rời màn hình', idle: '• Đang chờ' }, hk = hostKey();
      list.forEach(p => {
        const tile = make('div', 'gr-gtile st-' + p.status);
        const av = make('span', 'gr-gav', initials(p.name)); av.style.setProperty('--h', hue(p.k.split(':')[0]));
        const nm = make('b', '', p.name + (p.me ? ' (bạn)' : '') + (p.k === hk ? ' 👑' : ''));
        tile.append(av, nm, make('small', '', (ST[p.status] || ST.idle) + (p.subject ? ' · ' + p.subject : '')));
        ui.gallery.append(tile);
      });
      ui.gallery.dataset.n = String(Math.min(list.length, 9));
      if (ui.peopleBtn) { ui.peopleBtn.querySelector('b').textContent = String(everyone().length); ui.peopleBtn.title = everyone().length + ' người trong phòng · bấm để xem'; }
    }
    function renderRoom() {
      dropStage();
      pane.replaceChildren();
      const note = make('section', 'stpro-card gr-inroom');
      note.append(make('h3', '', 'Bạn đang ở phòng ' + R.name), make('p', 'stpro-muted', 'Phòng đang mở toàn màn hình. Bấm "Rời phòng" ở thanh dưới để quay lại đây.'));
      pane.append(note);
      ui = { panels: {}, toolBtns: {} };
      const stage = ui.stage = make('div', 'gr-stage'); stage.setAttribute('role', 'dialog'); stage.setAttribute('aria-label', 'Phòng học nhóm ' + R.name);
      // thanh trên
      const top = make('header', 'gr-top');
      ui.head = make('div', 'gr-top-l');
      ui.miniClock = make('button', 'gr-miniclock'); ui.miniClock.type = 'button'; ui.miniClock.title = 'Đồng hồ Pomodoro chung'; ui.miniClock.addEventListener('click', () => panel('timer'));
      ui.peopleBtn = make('button', 'gr-people'); ui.peopleBtn.type = 'button'; ui.peopleBtn.append(make('span', '', '👥'), make('b', '', '1')); ui.peopleBtn.addEventListener('click', () => panel('members'));
      const tr = make('div', 'gr-top-r'); tr.append(ui.miniClock, ui.peopleBtn);
      top.append(ui.head, tr);
      // vùng hình
      const view = ui.view = make('main', 'gr-view');
      const call = ui.call = make('section', 'gr-call');
      const ch = make('div', 'gr-mhead'); ui.callInfo = make('span', 'stpro-muted'); ch.append(ui.callInfo);
      ui.callGrid = make('div', 'gr-tiles'); ui.callNote = make('p', 'stpro-muted gr-cnote'); ui.callBar = make('div', 'gr-cbar');
      call.append(ch, ui.callGrid, ui.callNote);
      ui.gallery = make('div', 'gr-gallery');
      view.append(call, ui.gallery);
      // ngăn bên phải
      const drawer = ui.drawer = make('aside', 'gr-drawer'); drawer.hidden = true;
      const dh = make('div', 'gr-dhead'); ui.drawerTitle = make('h3', '', ''); const dx = make('button', 'gr-dx'); dx.innerHTML = svg('x'); dx.type = 'button'; dx.setAttribute('aria-label', 'Đóng ngăn'); dx.addEventListener('click', () => panel(null)); dh.append(ui.drawerTitle, dx);
      const chat = make('section', 'gr-chat');
      ui.chatList = make('div', 'gr-msgs'); ui.chatList.setAttribute('role', 'log'); ui.chatList.setAttribute('aria-live', 'polite');
      const cf = make('form', 'gr-chatform');
      const ci = ui.chatInput = make('input'); ci.placeholder = 'Nhắn cho cả phòng…'; ci.maxLength = 400; ci.setAttribute('aria-label', 'Tin nhắn');
      const cs = btn('Gửi', null, 'primary'); cs.type = 'submit'; cf.append(ci, cs);
      cf.addEventListener('submit', e => { e.preventDefault(); sendChat(ci.value); ci.value = ''; typingSent = 0; ci.focus(); });
      ci.addEventListener('input', () => { if (ci.value.trim() && now() - typingSent > 2500) { typingSent = now(); send('typing'); } });
      ui.typing = make('p', 'gr-typing'); ui.typing.setAttribute('aria-live', 'polite');
      chat.append(ui.chatList, ui.typing, cf);
      ui.members = make('section', 'gr-members'); ui.timerCard = make('section', 'gr-timer'); ui.goals = make('section', 'gr-goals'); ui.quiz = make('section', 'gr-quiz');
      ui.panels = { chat, members: ui.members, timer: ui.timerCard, goals: ui.goals, quiz: ui.quiz };
      const dbody = make('div', 'gr-dbody'); Object.values(ui.panels).forEach(p => { p.hidden = true; dbody.append(p); });
      drawer.append(dh, dbody);
      const body = make('div', 'gr-sbody'); body.append(view, drawer);
      // thanh công cụ
      const tool = make('footer', 'gr-tool');
      const mid = make('div', 'gr-tool-m');
      Object.entries(PANELS).forEach(([k, [ic, lb]]) => {
        const b = make('button', 'gr-tbtn'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.append(make('span', 'gr-ti', ic), make('small', '', lb)); if (k === 'chat') { const u = make('i', 'gr-unread'); u.hidden = true; b.append(u); }
        b.addEventListener('click', () => panel(k)); ui.toolBtns[k] = b; mid.append(b);
      });
      ui.boardBtn = make('button', 'gr-tbtn'); ui.boardBtn.type = 'button'; ui.boardBtn.setAttribute('aria-pressed', 'false'); { const u = make('i', 'gr-unread', '•'); u.hidden = true; ui.boardBtn.append(make('span', 'gr-ti', '✏️'), make('small', '', 'Bảng trắng'), u); } ui.boardBtn.addEventListener('click', toggleBoard); mid.append(ui.boardBtn);
      const rb = make('div', 'gr-react-wrap'); const rbtn = make('button', 'gr-tbtn'); rbtn.type = 'button'; rbtn.append(make('span', 'gr-ti', '😊'), make('small', '', 'Cảm xúc'));
      const rpop = make('div', 'gr-reacts'); rpop.hidden = true;
      REACTS.forEach(e => { const b = make('button', 'gr-react', e); b.type = 'button'; b.title = 'Thả ' + e; b.addEventListener('click', () => { send('react', { e }); floatReact(e, R.me.name); rpop.hidden = true; }); rpop.append(b); });
      rbtn.addEventListener('click', () => { rpop.hidden = !rpop.hidden; }); rb.append(rpop, rbtn); mid.append(rb);
      ui.recBtn = make('button', 'gr-tbtn gr-recbtn'); ui.recBtn.type = 'button'; ui.recBtn.innerHTML = '<span class="gr-ti">' + svg('rec') + '</span><small>Ghi lại</small>'; ui.recBtn.addEventListener('click', toggleRec); mid.append(ui.recBtn);
      const inv = make('button', 'gr-tbtn'); inv.type = 'button'; inv.append(make('span', 'gr-ti', '🔗'), make('small', '', 'Mời bạn')); inv.addEventListener('click', () => copy(location.origin + location.pathname + '?nhom=' + R.code, 'Đã chép link mời · mã ' + R.code)); mid.append(inv);
      const right = make('div', 'gr-tool-r');
      ui.endBtn = btn('Kết thúc phòng', endRoom, 'danger'); ui.endBtn.title = 'Kết thúc phòng cho tất cả mọi người';
      const out = btn('Rời phòng', () => leave(), 'danger'); out.classList.add('gr-leave');
      right.append(ui.endBtn, out);
      tool.append(ui.callBar, mid, right);
      stage.append(top, body, tool);
      document.body.append(stage); document.body.classList.add('gr-in-room');
      renderHead(); renderCall(); renderTimer(); renderMembers(); renderQuiz(); renderGoals(); renderChat(true);
      panel(innerWidth > 900 ? 'chat' : null);
      stage.querySelector('.gr-leave').focus({ preventScroll: true });
    }

    function renderHead() {
      if (!ui || !R) return;
      const h = ui.head; h.replaceChildren();
      const st = { online: ['on', 'Trực tuyến'], local: ['local', 'Chỉ trên máy này'], connecting: ['wait', 'Đang kết nối…'], reconnecting: ['wait', 'Đang kết nối lại…'] }[R.status] || ['wait', '…'];
      const pill = make('span', 'gr-conn gr-conn-' + st[0]); pill.append(make('i'), document.createTextNode(st[1]));
      if (st[0] === 'local') pill.title = 'Chưa kết nối được máy chủ thời gian thực (Supabase Realtime). Phòng chỉ hoạt động giữa các tab trên máy này.';
      ui.elapsed = make('span', 'gr-elapsed', 'Đã mở ' + hms(now() - R.openedAt)); ui.elapsed.title = 'Phòng không giới hạn thời gian';
      const name = make('div', 'gr-tname'); name.append(make('b', '', R.name), make('span', 'gr-tmeta')); name.lastChild.append(pill, ui.elapsed);
      const code = make('button', 'gr-code'); code.type = 'button'; code.title = 'Chép mã phòng';
      code.append(make('small', '', 'Mã phòng'), make('b', '', R.code)); const ci = make('span', 'gr-code-i'); ci.innerHTML = svg('copy'); code.append(ci);
      code.addEventListener('click', () => copy(R.code, 'Đã chép mã phòng'));
      ui.recBadge = make('span', 'gr-recbadge', 'REC'); ui.recBadge.hidden = !REC.mr;
      h.append(make('span', 'gr-live-dot', 'LIVE'), name, code, ui.recBadge);
      if (st[0] === 'local' && sbClient() && localStorage.getItem('studyt_group_local') !== '1') h.append(btn('Thử kết nối lại', () => { const c = R.code, n = R.name; leave(true); join(c, { name: n }); }));
      if (ui.endBtn) ui.endBtn.hidden = !isHost();
    }
    async function copy(text, ok) {
      try { await navigator.clipboard.writeText(text); toast(ok, 'ok'); }
      catch (_) { prompt('Sao chép nội dung này:', text); }
    }

    function renderTimer() {
      if (!ui || !R) return;
      const c = ui.timerCard, t = R.timer;
      [...c.children].forEach(x => { if (!x.classList.contains('gr-float')) x.remove(); });
      c.dataset.phase = t.phase; c.classList.toggle('running', t.running);
      const ring = ui.ring = make('div', 'gr-ring');
      const r = 88, len = 2 * Math.PI * r;
      ring.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="' + r + '"/><circle class="fg" cx="100" cy="100" r="' + r + '" stroke-dasharray="' + len + '"/></svg>';
      ui.ringLen = len;
      const mid = make('div', 'gr-ring-t');
      ui.clock = make('b', 'gr-clock', '');
      ui.phase = make('small', '', t.phase === 'focus' ? 'Tập trung · vòng ' + (t.round + 1) : t.phase === 'break' ? 'Nghỉ giải lao' : 'Sẵn sàng');
      mid.append(ui.clock, ui.phase); ring.append(mid);
      const info = make('div', 'gr-tinfo');
      const lines = { focus: t.running ? 'Cả phòng đang tập trung. Tắt thông báo và làm việc thôi!' : 'Đang tạm dừng.', break: t.running ? 'Đứng dậy, uống nước, thả lỏng vai.' : 'Đang tạm dừng giờ nghỉ.', idle: 'Khi mọi người sẵn sàng, ' + (canControl() ? 'bấm Bắt đầu.' : 'chủ phòng sẽ bấm Bắt đầu.') }[t.phase];
      info.append(make('h3', '', t.focusMin + ' phút học · ' + t.breakMin + ' phút nghỉ'), make('p', 'stpro-muted', lines));
      const row = make('div', 'stpro-row');
      if (canControl()) {
        if (t.phase === 'idle') row.append(btn('▶ Bắt đầu cùng nhau', () => { startPhase('focus', 0); sendChat('▶ Bắt đầu phiên tập trung ' + t.focusMin + ' phút, cố lên mọi người!'); }, 'primary'));
        else {
          row.append(t.running ? btn('Tạm dừng', pauseTimer) : btn('Tiếp tục', resumeTimer, 'primary'));
          row.append(btn(t.phase === 'focus' ? 'Chuyển sang nghỉ' : 'Học tiếp', () => t.phase === 'focus' ? startPhase('break', t.round + 1) : startPhase('focus')));
          row.append(btn('Đặt lại', resetTimer, 'ghost'));
        }
        if (!t.running) {
          const sel = make('select', 'gr-preset'); sel.setAttribute('aria-label', 'Nhịp Pomodoro');
          PRESETS.forEach(([f, b]) => { const o = new Option(f + '/' + b + ' phút', f + '/' + b); if (f === t.focusMin && b === t.breakMin) o.selected = true; sel.add(o); });
          if (![...sel.options].some(o => o.selected)) { const o = new Option(t.focusMin + '/' + t.breakMin + ' phút', t.focusMin + '/' + t.breakMin); o.selected = true; sel.add(o, 0); }
          sel.addEventListener('change', () => { const [f, b] = sel.value.split('/').map(Number); setTimer({ focusMin: f, breakMin: b, remain: t.phase === 'idle' ? 0 : t.remain }); });
          row.append(sel);
        }
      } else row.append(make('span', 'stpro-muted', '👑 Chủ phòng điều khiển đồng hồ'));
      info.append(row);
      if (isHost()) {
        const sh = make('label', 'gr-check'); const cb = make('input'); cb.type = 'checkbox'; cb.checked = R.shared;
        cb.addEventListener('change', () => { R.shared = cb.checked; send('cfg', { shared: R.shared, roomName: R.name }); renderTimer(); });
        sh.append(cb, document.createTextNode(' Cho mọi người cùng điều khiển đồng hồ'));
        info.append(sh);
      }
      c.prepend(ring, info);
      renderClock();
    }
    function renderClock() {
      if (!ui || !ui.clock) return;
      const t = R.timer, total = (t.phase === 'break' ? t.breakMin : t.focusMin) * 60000;
      const left = t.phase === 'idle' ? total : t.running ? t.endsAt - now() : t.remain;
      const txt = mmss(left);
      if (ui.clock.textContent !== txt) ui.clock.textContent = txt;
      const fg = ui.ring.querySelector('.fg');
      if (fg) fg.style.strokeDashoffset = String(ui.ringLen * (t.phase === 'idle' ? 0 : Math.max(0, Math.min(1, 1 - left / total))));
      if (ui.miniClock) { const m = (t.phase === 'break' ? '☕ ' : t.phase === 'focus' ? '🎯 ' : '⏱ ') + txt + (t.running || t.phase === 'idle' ? '' : ' ⏸'); if (ui.miniClock.textContent !== m) ui.miniClock.textContent = m; ui.miniClock.dataset.phase = t.phase; }
      if (!t.running) { if (document.title !== baseTitle) document.title = baseTitle; }
      else if (!document.hidden) document.title = txt + ' · ' + (t.phase === 'focus' ? 'Tập trung' : 'Nghỉ') + ' – ' + R.name;
    }

    function drawMembers() {
      if (!ui || !R) return;
      const c = ui.members; c.replaceChildren();
      const all = everyone().sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || a.joinedAt - b.joinedAt);
      const hk = hostKey();
      const h = make('div', 'gr-mhead');
      const focusing = all.filter(p => p.status === 'focus').length;
      h.append(make('h3', '', 'Thành viên · ' + all.length), make('span', 'stpro-muted', focusing ? focusing + ' người đang tập trung' : all.some(p => p.status === 'break') ? 'Đang nghỉ giải lao' : 'Chưa ai bấm giờ'));
      c.append(h);
      const grid = make('div', 'gr-mgrid');
      const ST = { focus: ['🎯', 'Đang tập trung'], break: ['☕', 'Đang nghỉ'], away: ['💤', 'Rời màn hình'], idle: ['•', 'Đang chờ'] };
      all.forEach(p => {
        const card = make('div', 'gr-member st-' + p.status + (p.me ? ' me' : ''));
        const av = make('span', 'gr-mav', initials(p.name)); av.style.setProperty('--h', hue(p.k.split(':')[0]));
        const info = make('div', 'gr-minfo');
        const nm = make('b', '', p.name + (p.me ? ' (bạn)' : '')); if (p.k === hk) { const cr = make('span', 'gr-crown', '👑'); cr.title = 'Chủ phòng'; nm.append(cr); }
        const s = ST[p.status] || ST.idle;
        const live = p.me ? (C.on ? { mic: C.mic, cam: C.cam } : null) : (p.call ? p : null);
        info.append(nm, make('small', 'gr-mst', s[0] + ' ' + s[1] + (p.subject ? ' · ' + p.subject : '') + (live ? ' · ' + (live.mic ? '🎙' : '🔇') + (live.cam ? '📷' : '') : '')));
        card.append(av, info, make('span', 'gr-mmin', (p.mins || 0) + '′'));
        card.title = (p.mins || 0) + ' phút đã học trong phòng lần này';
        grid.append(card);
      });
      c.append(grid);
      const sf = make('form', 'gr-subject');
      const si = make('input'); si.placeholder = 'Bạn đang học gì? (mọi người sẽ thấy)'; si.maxLength = 60; si.value = R.subject; si.setAttribute('aria-label', 'Môn đang học');
      const sb2 = btn('Cập nhật', null); sb2.type = 'submit';
      sf.append(si, sb2);
      sf.addEventListener('submit', e => { e.preventDefault(); R.subject = si.value.trim(); remember({ subject: R.subject }); heartbeat(); renderMembers(); toast('Đã cập nhật'); });
      if (!present().length) c.append(make('p', 'stpro-muted gr-alone', 'Chỉ có bạn trong phòng. Chép mã ' + R.code + ' hoặc link mời ở trên để rủ bạn học cùng.'));
      c.append(sf);
      // giữ chữ đang gõ: chỉ vẽ lại khi không đang nhập
    }
    // giữ chữ đang gõ ở ô "Bạn đang học gì": hoãn vẽ lại khi đang nhập
    let memberQueued = 0;
    function renderMembers() {
      if (!ui) return;
      const a = document.activeElement;
      if (a && ui.members.contains(a) && a.tagName === 'INPUT') { clearTimeout(memberQueued); memberQueued = setTimeout(renderMembers, 1500); return; }
      drawMembers(); drawGallery();
    }

    function renderGoals() {
      if (!ui || !R) return;
      const c = ui.goals;
      const a = document.activeElement; if (a && c.contains(a) && a.tagName === 'INPUT' && a.value) return;
      c.replaceChildren();
      const done = R.goals.filter(g => g.done).length;
      const h = make('div', 'gr-mhead'); h.append(make('h3', '', 'Mục tiêu chung'), make('span', 'stpro-muted', R.goals.length ? done + '/' + R.goals.length + ' xong' : ''));
      c.append(h);
      if (R.goals.length) { const bar = make('div', 'gr-gbar'); const f = make('i'); f.style.width = Math.round(done / R.goals.length * 100) + '%'; bar.append(f); c.append(bar); }
      const ul = make('div', 'gr-glist');
      R.goals.forEach(g => {
        const row = make('label', 'gr-goal' + (g.done ? ' done' : ''));
        const cb = make('input'); cb.type = 'checkbox'; cb.checked = g.done;
        cb.addEventListener('change', () => changeGoals(list => { const x = list.find(y => y.id === g.id); if (x) x.done = cb.checked; }));
        const del = make('button', 'gr-gdel', '×'); del.type = 'button'; del.setAttribute('aria-label', 'Xoá mục tiêu');
        del.addEventListener('click', e => { e.preventDefault(); changeGoals(list => { const i = list.findIndex(y => y.id === g.id); if (i >= 0) list.splice(i, 1); }); });
        row.append(cb, make('span', '', g.text), make('small', '', g.by), del);
        ul.append(row);
      });
      if (!R.goals.length) ul.append(make('p', 'stpro-muted', 'Đặt vài mục tiêu cho buổi học, ví dụ "Làm xong bài tập chương 3".'));
      c.append(ul);
      const f = make('form', 'gr-gadd'); const i = make('input'); i.placeholder = 'Thêm mục tiêu cho cả phòng…'; i.maxLength = 140; i.setAttribute('aria-label', 'Mục tiêu mới');
      const b = btn('Thêm', null); b.type = 'submit'; f.append(i, b);
      f.addEventListener('submit', e => { e.preventDefault(); const text = i.value.trim(); if (!text) return; if (R.goals.length >= 30) { toast('Tối đa 30 mục tiêu', 'warn'); return; } i.value = ''; changeGoals(list => list.push({ id: uid(), text: clip(text, 140), done: false, by: R.me.name.split(' ').slice(-1)[0] })); c.querySelector('.gr-gadd input')?.focus(); });
      c.append(f);
    }

    function renderChat(scroll) {
      if (!ui || !R) return;
      const box = ui.chatList, atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
      box.replaceChildren();
      if (!R.chat.length) box.append(make('p', 'stpro-muted gr-empty', 'Chưa có tin nhắn. Chào mọi người một câu nhé 👋'));
      let prev = null;
      R.chat.slice(-80).forEach(m => {
        if (m.sys) { box.append(make('p', 'gr-sys', m.text)); prev = null; return; }
        const mine = m.k === R.me.k;
        const row = make('div', 'gr-msg' + (mine ? ' mine' : ''));
        if (!prev || prev.k !== m.k || m.at - prev.at > 5 * 60000) row.append(make('small', 'gr-who', (mine ? 'Bạn' : m.name) + ' · ' + new Date(m.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })));
        row.append(make('span', 'gr-bubble', m.text));
        box.append(row); prev = m;
      });
      if (scroll || atEnd) box.scrollTop = box.scrollHeight;
      paintUnread();
    }

    function renderQuiz() {
      if (!ui || !R) return;
      const c = ui.quiz; c.replaceChildren();
      const z = R.quiz;
      const h = make('div', 'gr-mhead'); h.append(make('h3', '', '⚡ Đố nhanh'));
      c.append(h);
      if (!z) {
        c.append(make('p', 'stpro-muted', isHost() ? 'Tạo 5 câu trắc nghiệm từ thẻ nhớ hoặc Sổ lỗi sai của bạn. Mỗi câu 20 giây, trả lời đúng và nhanh được nhiều điểm. Câu ai trả lời sai sẽ tự vào Sổ lỗi sai của người đó.' : 'Chủ phòng có thể mở một lượt Đố nhanh 5 câu cho cả phòng. Câu bạn trả lời sai sẽ tự vào Sổ lỗi sai.'));
        if (isHost()) { const row = make('div', 'stpro-row'); row.append(btn('Đố từ thẻ nhớ', () => startQuiz('cards'), 'primary'), btn('Đố từ Sổ lỗi sai', () => startQuiz('mistakes'))); c.append(row); }
        return;
      }
      h.append(make('span', 'stpro-muted', z.phase === 'done' ? 'Kết thúc' : 'Câu ' + (z.i + 1) + '/' + z.qs.length));
      if (z.phase === 'done') {
        const sc = scores();
        const ol = make('ol', 'gr-board');
        sc.forEach((s, i) => { const li = make('li', i === 0 ? 'top' : ''); li.append(make('span', 'gr-medal', ['🥇', '🥈', '🥉'][i] || String(i + 1)), make('b', '', s.name), make('small', '', s.right + '/' + z.qs.length + ' đúng'), make('strong', '', s.pts + ' điểm')); ol.append(li); });
        c.append(ol);
        const mine = (z.answers[R.me.k] || {}), wrong = z.qs.filter((q, i) => !mine[i] || mine[i].idx !== q.ans).length;
        if (wrong) c.append(make('p', 'stpro-muted', wrong + ' câu bạn chưa đúng đã được ghi vào Sổ lỗi sai.'));
        const row = make('div', 'stpro-row');
        if (wrong) row.append(btn('Mở Sổ lỗi sai', () => E.switchTab('mistakes')));
        if (isHost()) row.append(btn('Lượt mới', () => { R.quiz = null; send('quiz', { quiz: null }); renderQuiz(); }, 'primary'));
        c.append(row);
        return;
      }
      const q = z.qs[z.i], mine = (z.answers[R.me.k] || {})[z.i];
      ui.qbar = make('div', 'gr-qbar'); ui.qfill = make('i'); ui.qbar.append(ui.qfill);
      c.append(ui.qbar, make('p', 'gr-qtext', q.q));
      const opts = make('div', 'gr-opts');
      q.opts.forEach((o, i) => {
        const b = make('button', 'gr-opt'); b.type = 'button';
        b.append(make('span', 'gr-optk', 'ABCD'[i]), make('span', '', o));
        if (mine) { b.disabled = true; if (mine.idx === i) b.classList.add('picked'); }
        if (z.phase === 'reveal') { b.disabled = true; if (i === q.ans) b.classList.add('right'); else if (mine && mine.idx === i) b.classList.add('wrong'); }
        b.addEventListener('click', () => myAnswer(i));
        opts.append(b);
      });
      c.append(opts);
      const n = Object.values(z.answers).filter(a => a[z.i]).length, total = everyone().length;
      c.append(make('p', 'stpro-muted gr-qstat', z.phase === 'reveal' ? (mine && mine.idx === q.ans ? '✅ Chính xác!' : '❌ Đáp án đúng: ' + q.opts[q.ans]) + ' · ' + n + '/' + total + ' người đã trả lời' : n + '/' + total + ' người đã trả lời'));
      if (z.phase === 'reveal') {
        const sc = scores().slice(0, 3);
        const mini = make('div', 'gr-mini'); sc.forEach((s, i) => mini.append(make('span', '', ['🥇', '🥈', '🥉'][i] + ' ' + s.name.replace(' (bạn)', '') + ' ' + s.pts)));
        c.append(mini);
      }
      renderQuizClock();
    }
    function renderQuizClock() {
      const z = R && R.quiz; if (!ui || !ui.qfill || !z) return;
      const pct = z.phase === 'ask' ? Math.max(0, Math.min(1, (z.endsAt - now()) / Q_MS)) : 0;
      ui.qfill.style.width = (pct * 100).toFixed(1) + '%';
      ui.qbar.classList.toggle('low', pct < .25);
    }

    /* ================= gắn vào ứng dụng ================= */
    window.StudyTGroup = {
      render, join: c => join(c), leave: () => leave(),
      get call() { return { on: C.on, mic: C.mic, cam: C.cam, peers: [...C.peers.values()].map(p => ({ k: p.k, offerer: p.offerer, state: p.pc.connectionState, signal: p.pc.signalingState, ice: p.pc.iceConnectionState })) }; },
      get room() { return R ? { code: R.code, name: R.name, members: everyone().length, host: isHost(), timer: Object.assign({}, R.timer), status: R.status } : null; }
    };
    // Học viên khác (cùng tài khoản) không được thấy phòng của người trước khi đăng xuất
    new MutationObserver(() => { if (!authed() && R) leave(true); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', () => { if (R) { if (!document.hidden) R.quietUntil = now() + HB_MS * 2; heartbeat(); if (!document.hidden) { renderAll(); } } });
    addEventListener('pagehide', () => { if (R) { endCall(true); send('bye'); } });
    // Link mời ?nhom=CODE hoặc tải lại trang khi đang ở phòng
    const params = new URLSearchParams(location.search);
    const invite = cleanCode(params.get('nhom'));
    let resume = ''; try { resume = sessionStorage.getItem(CUR_KEY) || ''; } catch (_) {}
    const autoJoin = invite.length === 6 ? invite : resume;
    if (invite) { params.delete('nhom'); history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); }
    if (autoJoin) {
      let n = 0;
      const wait = setInterval(() => {
        if (userReady()) { clearInterval(wait); join(autoJoin); if (invite) { try { P.open('group'); } catch (_) {} } }
        else if (++n > 240) clearInterval(wait);
      }, 500);
    }
    render();
    return true;
  }

  let tries = 0;
  const t = setInterval(() => { let ok = false; try { ok = boot(); } catch (e) { console.error('[StudyT Group]', e); ok = true; } if (ok || ++tries > 80) clearInterval(t); }, 250);
})();
