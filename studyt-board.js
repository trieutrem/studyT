/* StudyT v103 — bảng trắng dùng chung trong phòng học nhóm. Nét vẽ đi qua kênh thời gian thực của phòng, không lưu lên máy chủ. */
(() => {
  'use strict';
  if (window.StudyTBoard) return;
  const W = 3200, H = 2000, MAX = 3000, TOMB = 4000, KINDS = 'plrot';
  const COLORS = [['Trắng / đen', '#f4f4f4', '#141414'], ['Vàng', '#ffd24a', '#a86a00'], ['Xanh lá', '#5fd38d', '#13804f'], ['Xanh dương', '#79a8ff', '#1d56d8'], ['Hồng', '#ff8fb3', '#c42560'], ['Cam', '#ff9b5e', '#bf4d0c']];
  const SIZES = [[7, 'Nét mảnh', 52], [15, 'Nét vừa', 80], [34, 'Nét đậm', 120]];
  const I = { p: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/>', l: '<path d="M5 19L19 5"/>', r: '<rect x="4" y="6" width="16" height="12" rx="1"/>', o: '<ellipse cx="12" cy="12" rx="9" ry="6.5"/>', t: '<path d="M5 6h14M12 6v13M9 19h6"/>', e: '<path d="M8 20l-5-5L14 4l6 6-10 10zM7 11l6 6M8 20h12"/>', undo: '<path d="M9 7H15a5 5 0 0 1 0 10H8M9 7l3-3M9 7l3 3"/>', redo: '<path d="M15 7H9a5 5 0 0 0 0 10h7M15 7l-3-3M15 7l-3 3"/>', bg: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>', save: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', del: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>' };
  const svg = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>';
  const el = (t, c) => { const x = document.createElement(t); if (c) x.className = c; return x; }, rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), cl = (v, a, b) => Math.max(a, Math.min(b, v));

  /** Bỏ bớt điểm thừa trên một nét (Douglas-Peucker, không đệ quy) */
  function thin(p, eps) {
    const n = p.length / 2; if (n < 4) return p; const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [[0, n - 1]];
    while (st.length) { const [a, b] = st.pop(), ax = p[a * 2], ay = p[a * 2 + 1], dx = p[b * 2] - ax, dy = p[b * 2 + 1] - ay, L = Math.hypot(dx, dy) || 1; let m = 0, k = 0; for (let i = a + 1; i < b; i++) { const qx = p[i * 2] - ax, qy = p[i * 2 + 1] - ay, d = L > 1 ? Math.abs(qx * dy - qy * dx) / L : Math.hypot(qx, qy); if (d > m) { m = d; k = i; } } if (m > eps) { keep[k] = 1; st.push([a, k], [k, b]); } }
    const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(p[i * 2], p[i * 2 + 1]); return o;
  }
  /** Tin từ người khác là dữ liệu lạ: kiểm từng trường trước khi vẽ */
  function clean(s, by) {
    if (!s || typeof s !== 'object' || typeof s.i !== 'string' || !/^[a-z0-9]{6,24}$/.test(s.i) || typeof s.k !== 'string' || s.k.length !== 1 || !KINDS.includes(s.k) || !Array.isArray(s.p)) return null;
    const p = s.p.slice(0, 4000).map(Number); if (p.length % 2) p.pop(); if (p.length < 2 || p.some(v => !Number.isFinite(v))) return null; if ('lro'.includes(s.k) && p.length < 4) return null;
    const o = { i: s.i, b: String(by || s.b || '').slice(0, 80), n: String(s.n || '').slice(0, 40), k: s.k, c: cl(s.c | 0, 0, COLORS.length - 1), w: cl(s.w | 0, 0, SIZES.length - 1), p: p.map((v, i) => Math.round(cl(v, 0, i % 2 ? H : W))) };
    if (s.k === 't') { o.s = String(s.s || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, '').slice(0, 300); if (!o.s.trim()) return null; } return o;
  }

  function create(o) {
    const S = new Map(), tomb = new Set(), live = new Map(), mine = [], redo = []; let tool = 'p', col = 0, size = 1, light = false, cur = null, z = 1, ox = 0, oy = 0, scale = 1, askAt = 0, saveT = 0, open = false, raf = 0, full = false; const answered = new Map();
    try { light = localStorage.getItem('studyt_board_light') === '1'; } catch (_) {}
    const root = el('section', 'wb'), bar = el('div', 'wb-bar'), wrap = el('div', 'wb-wrap'), base = el('canvas'), top = el('canvas', 'wb-top'); root.setAttribute('aria-label', 'Bảng trắng'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Công cụ vẽ'); top.setAttribute('role', 'img'); wrap.append(base, top); root.append(bar, wrap); const cb = base.getContext('2d'), ct = top.getContext('2d');
    const ink = c => COLORS[c][light ? 2 : 1], paper = () => light ? '#ffffff' : '#0d0d0d';

    /* ---------- vẽ ---------- */
    const at = (c, dpr) => c.setTransform(scale * z * dpr, 0, 0, scale * z * dpr, -ox * scale * z * dpr, -oy * scale * z * dpr);
    function draw(c, s) {
      const p = s.p, w = SIZES[s.w][0]; c.strokeStyle = c.fillStyle = ink(s.c); c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
      if (s.k === 't') { const f = SIZES[s.w][2]; c.font = '600 ' + f + 'px "Be Vietnam Pro","Segoe UI",sans-serif'; c.textBaseline = 'top'; s.s.split('\n').forEach((l, i) => c.fillText(l, p[0], p[1] + i * f * 1.3)); return; }
      c.beginPath();
      if (s.k === 'l') { c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); } else if (s.k === 'r') c.rect(Math.min(p[0], p[2]), Math.min(p[1], p[3]), Math.abs(p[2] - p[0]), Math.abs(p[3] - p[1])); else if (s.k === 'o') c.ellipse((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, Math.abs(p[2] - p[0]) / 2, Math.abs(p[3] - p[1]) / 2, 0, 0, 7);
      else if (p.length < 5) { c.arc(p[0], p[1], w / 2, 0, 7); c.fill(); if (p.length < 4) return; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); }
      else { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); c.lineTo(p[p.length - 2], p[p.length - 1]); } c.stroke();
    }
    function ground(c) { c.fillStyle = paper(); c.fillRect(0, 0, W, H); c.fillStyle = light ? '#d9dde4' : '#2b2b2b'; for (let x = 100; x < W; x += 100) for (let y = 100; y < H; y += 100) c.fillRect(x - 2, y - 2, 4, 4); }
    function paintAll() { if (!open) return; const d = base.width / (parseFloat(base.style.width) || 1); at(cb, d); ground(cb); S.forEach(s => draw(cb, s)); count(); paintTop(); }
    const paintOne = s => { if (!open) return; at(cb, base.width / parseFloat(base.style.width)); draw(cb, s); count(); };
    function paintTop() { if (raf || !open) return; raf = requestAnimationFrame(() => { raf = 0; ct.setTransform(1, 0, 0, 1, 0, 0); ct.clearRect(0, 0, top.width, top.height); at(ct, top.width / (parseFloat(top.style.width) || 1)); live.forEach(s => { draw(ct, s); const f = 13 / (scale * z), x = s.p[s.p.length - 2] + f, y = s.p[s.p.length - 1] - f * 2; ct.font = '600 ' + f + 'px "Be Vietnam Pro","Segoe UI",sans-serif'; ct.textBaseline = 'top'; ct.fillText(s.n, Math.min(x, W - ct.measureText(s.n).width - f), Math.max(0, y)); }); if (cur) draw(ct, cur); }); }
    function fit() { const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; const k = Math.min(w / W, h / H), cw = Math.floor(W * k), ch = Math.floor(H * k), d = Math.min(2, devicePixelRatio || 1); scale = cw / W; [base, top].forEach(c => { c.width = cw * d; c.height = ch * d; c.style.width = cw + 'px'; c.style.height = ch + 'px'; }); hold(); paintAll(); }
    const hold = () => { z = cl(z, 1, 5); ox = cl(ox, 0, W - W / z); oy = cl(oy, 0, H - H / z); };
    const zoom = (k, cx, cy) => { const a = cx == null ? ox + W / z / 2 : cx, b = cy == null ? oy + H / z / 2 : cy, fx = (a - ox) * z, fy = (b - oy) * z; z = cl(z * k, 1, 5); ox = a - fx / z; oy = b - fy / z; hold(); drop(); paintAll(); zl.textContent = Math.round(z * 100) + '%'; };
    const pos = e => { const r = top.getBoundingClientRect(); return [Math.round(cl((e.clientX - r.left) / r.width * W / z + ox, 0, W)), Math.round(cl((e.clientY - r.top) / r.height * H / z + oy, 0, H))]; };

    /* ---------- dữ liệu ---------- */
    const keep = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { sessionStorage.setItem(o.key, JSON.stringify({ s: [...S.values()], x: [...tomb].slice(-500) })); } catch (_) { try { sessionStorage.removeItem(o.key); } catch (_) {} } }, 800); };
    const put = s => { if (tomb.has(s.i) || S.has(s.i)) return false; if (S.size >= MAX) { if (!full) { full = true; o.toast('Bảng đã đầy. Xoá bớt nét cũ để vẽ tiếp.', 'warn'); } return false; } S.set(s.i, s); live.delete(s.i); keep(); return true; };
    const kill = ids => { ids.forEach(i => { S.delete(i); live.delete(i); tomb.add(i); }); while (tomb.size > TOMB) tomb.delete(tomb.values().next().value); full = false; keep(); paintAll(); };
    const add = s => { s.b = o.me.k; s.n = o.me.name; if (!put(s)) return; paintOne(s); o.send('wb', { a: 'add', s }); mine.push(s.i); };
    const remove = ids => { for (let i = 0; i < ids.length; i += 400) o.send('wb', { a: 'del', ids: ids.slice(i, i + 400) }); kill(ids); };
    function sendAll(to) { let part = [], n = 0; const fly = () => { if (part.length) o.send('wb', { a: 'full', to, s: part }); part = []; n = 0; }; const all = [...S.values()]; let i = 0; const step = () => { while (i < all.length) { const l = JSON.stringify(all[i]).length; if (n + l > 6e4 && part.length) { fly(); setTimeout(step, 120); return; } part.push(all[i++]); n += l; } fly(); o.send('wb', { a: 'end', to, x: [...tomb].slice(-500) }); }; step(); }
    /** Người mới vào xin nội dung: chủ phòng trả lời ngay, người khác chỉ trả lời khi chưa ai gửi */
    function answer(to) { if (!S.size && !tomb.size) return; const t = Date.now(); setTimeout(() => { if ((answered.get(to) || 0) >= t) return; sendAll(to); }, o.isHost() ? 0 : 1300 + Math.random() * 900); }
    function recv(p) {
      const from = p.from;
      if (p.a === 'add') { const s = clean(p.s, from); if (!s) return; s.n = String(p.name || '').slice(0, 40); live.delete(s.i); if (put(s)) { paintOne(s); note(p.name); } paintTop(); }
      else if (p.a === 'pts') { if (live.size > 40 && !live.has(p.i)) return; const s = clean({ ...p, k: 'p', b: from, n: p.name }, from); if (!s || S.has(s.i) || tomb.has(s.i)) return; const l = live.get(s.i); if (l && l.b === from) { if (l.p.length < 4000) l.p.push(...s.p); l.t = Date.now(); } else if (!l) { s.t = Date.now(); live.set(s.i, s); note(p.name); } paintTop(); }
      else if (p.a === 'del' && Array.isArray(p.ids)) { const h = from === o.hostKey(), ids = p.ids.slice(0, 500).filter(i => typeof i === 'string' && (S.has(i) || live.has(i)) && (h || (S.get(i) || live.get(i)).b === from)); if (ids.length) kill(ids); }
      else if (p.a === 'ask') answer(from);
      else if (p.a === 'full' || p.a === 'end') { answered.set(p.to, Date.now()); if (p.to !== o.me.k || Date.now() - askAt > 20000) return; if (Array.isArray(p.x)) { const ids = p.x.filter(i => typeof i === 'string').slice(0, 500); ids.forEach(i => { S.delete(i); tomb.add(i); }); } (Array.isArray(p.s) ? p.s : []).forEach(x => { const s = clean(x); if (s) put(s); }); paintAll(); if (S.size) note(p.name); }
    }
    const note = n => { if (!open) o.notify(String(n || '')); };
    const ask = () => { askAt = Date.now(); o.send('wb', { a: 'ask' }); };
    const sweep = setInterval(() => { let c = 0; live.forEach((s, i) => { if (Date.now() - s.t > 12000) { live.delete(i); c = 1; } }); if (c) paintTop(); }, 4000);

    /* ---------- bút, chuột, ngón tay ---------- */
    const pts = new Map(); let pinch = null, pen = false, sent = 0, sendT = 0, erased = null;
    const flush = () => { sendT = 0; if (!cur || cur.k !== 'p' || cur.p.length <= sent) return; o.send('wb', { a: 'pts', i: cur.i, c: cur.c, w: cur.w, p: cur.p.slice(sent) }); sent = cur.p.length; };
    const drop = () => { if (!cur) return; if (sent) o.send('wb', { a: 'del', ids: [cur.i] }); cur = null; paintTop(); };
    const near = (s, x, y, r) => { const p = s.p; if (s.k === 't') { const f = SIZES[s.w][2], ls = s.s.split('\n'); return x > p[0] - r && x < p[0] + Math.max(...ls.map(l => l.length)) * f * .58 + r && y > p[1] - r && y < p[1] + ls.length * f * 1.3 + r; } const seg = (a, b, c, d) => { const dx = c - a, dy = d - b, t = cl(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a - t * dx, y - b - t * dy) < r + SIZES[s.w][0] / 2; }; if (s.k === 'r') { const [a, b, c, d] = p; return seg(a, b, c, b) || seg(c, b, c, d) || seg(c, d, a, d) || seg(a, d, a, b); } if (s.k === 'o') { const rx = Math.abs(p[2] - p[0]) / 2 || 1, ry = Math.abs(p[3] - p[1]) / 2 || 1; return Math.abs(Math.hypot((x - (p[0] + p[2]) / 2) / rx, (y - (p[1] + p[3]) / 2) / ry) - 1) * Math.min(rx, ry) < r + SIZES[s.w][0]; } if (p.length < 4) return Math.hypot(x - p[0], y - p[1]) < r + SIZES[s.w][0]; for (let i = 0; i < p.length - 2; i += 2) if (seg(p[i], p[i + 1], p[i + 2], p[i + 3])) return true; return false; };
    const rub = (x, y) => { const r = 12 / (scale * z), hit = [...S.values()].filter(s => near(s, x, y, r)), ok = hit.filter(s => o.isHost() || s.b === o.me.k); if (ok.length) remove(ok.map(s => s.i)); else if (hit.length && !erased.told) { erased.told = true; o.toast('Nét này của ' + (hit[0].n || 'bạn khác') + '. Chỉ người vẽ hoặc chủ phòng xoá được.', 'warn'); } };
    top.addEventListener('pointerdown', e => {
      if (e.button) return; if (e.pointerType === 'pen') pen = true; if (pen && e.pointerType === 'touch') return; e.preventDefault(); try { top.setPointerCapture(e.pointerId); } catch (_) {} pts.set(e.pointerId, e);
      if (pts.size === 2) { drop(); erased = null; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; return; } if (pts.size > 2) return;
      const [x, y] = pos(e); if (tool === 'e') { erased = {}; rub(x, y); return; } if (tool === 't') { write(x, y); return; } sent = 0; cur = { i: rid(), k: tool, c: col, w: size, p: tool === 'p' ? [x, y] : [x, y, x, y] }; paintTop();
    });
    top.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (pinch) { if (pts.size < 2) return; const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x = (a.clientX + b.clientX) / 2, y = (a.clientY + b.clientY) / 2; ox -= (x - pinch.x) / (scale * z); oy -= (y - pinch.y) / (scale * z); const [px, py] = pos({ clientX: x, clientY: y }); const k = d / pinch.d; pinch = { d, x, y }; zoom(k, px, py); return; }
      if (erased) { rub(...pos(e)); return; } if (!cur) return;
      if (cur.k !== 'p') { const [x, y] = pos(e); cur.p[2] = x; cur.p[3] = y; if (e.shiftKey) { const dx = x - cur.p[0], dy = y - cur.p[1]; if (cur.k === 'l') { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, L = Math.hypot(dx, dy); cur.p[2] = Math.round(cur.p[0] + Math.cos(a) * L); cur.p[3] = Math.round(cur.p[1] + Math.sin(a) * L); } else { const m = Math.max(Math.abs(dx), Math.abs(dy)); cur.p[2] = cur.p[0] + (Math.sign(dx) || 1) * m; cur.p[3] = cur.p[1] + (Math.sign(dy) || 1) * m; } } }
      else { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach(v => { const [x, y] = pos(v), p = cur.p; if (p.length < 4000 && Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) > 3) p.push(x, y); }); if (!sendT) sendT = setTimeout(flush, 130); } paintTop();
    });
    const up = e => { if (!pts.delete(e.pointerId)) return; if (pinch) { if (!pts.size) pinch = null; return; } erased = null; if (!cur) return; clearTimeout(sendT); sendT = 0; const s = cur; if (e.type === 'pointercancel' || s.k !== 'p' && Math.hypot(s.p[2] - s.p[0], s.p[3] - s.p[1]) < 12) { drop(); return; } cur = null; if (s.k === 'p') s.p = thin(s.p, 1.6 / Math.sqrt(z)); redo.length = 0; add(s); paintTop(); };
    top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up);
    top.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, ...pos(e)); else if (z > 1) { ox += (e.shiftKey ? e.deltaY : e.deltaX) / (scale * z); oy += (e.shiftKey ? 0 : e.deltaY) / (scale * z); hold(); paintAll(); } }, { passive: false });
    function write(x, y) {
      wrap.querySelector('textarea')?.blur(); const t = el('textarea', 'wb-text'), f = SIZES[size][2] * scale * z, r = top.getBoundingClientRect(), q = wrap.getBoundingClientRect(), left = r.left - q.left + (x - ox) * scale * z, topY = r.top - q.top + (y - oy) * scale * z; t.maxLength = 300; t.rows = 1; t.setAttribute('aria-label', 'Chữ trên bảng'); Object.assign(t.style, { left: left + 'px', top: topY + 'px', fontSize: Math.max(12, f) + 'px', color: ink(col), width: Math.max(120, Math.min(q.width - left - 8, 420)) + 'px' }); let done = false; const c = col, w = size;
      const end = ok => { if (done) return; done = true; const s = t.value.replace(/\s+$/, ''); t.remove(); if (ok && s.trim()) { redo.length = 0; add({ i: rid(), k: 't', c, w, p: [x, y], s }); } }; t.oninput = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }; t.onblur = () => end(true); t.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); end(true); } else if (e.key === 'Escape') { e.preventDefault(); end(false); } }; wrap.append(t); setTimeout(() => t.focus(), 0);
    }

    /* ---------- thanh công cụ ---------- */
    const b = (ic, name, f, c) => { const x = el('button', 'wb-b ' + (c || '')); x.type = 'button'; x.title = name; x.setAttribute('aria-label', name); if (ic) x.innerHTML = svg(ic); x.onclick = f; return x; }, grp = (n, l) => { const g = el('div', 'wb-g'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', n); g.append(...l); return g; }, press = (l, k) => l.forEach((x, i) => x.setAttribute('aria-pressed', String(i === k)));
    const TL = [['p', 'Bút'], ['l', 'Đường thẳng'], ['r', 'Khung chữ nhật'], ['o', 'Hình bầu dục'], ['t', 'Chữ'], ['e', 'Tẩy nét']], tb = TL.map(([k, n], i) => b(k, n, () => { tool = k; press(tb, i); top.style.cursor = k === 't' ? 'text' : k === 'e' ? 'cell' : 'crosshair'; })), cols = COLORS.map(([n], i) => b('', n, () => { col = i; press(cols, i); if (tool === 'e') tb[0].click(); }, 'wb-c')), sz = SIZES.map(([, n], i) => { const x = b('', n, () => { size = i; press(sz, i); }, 'wb-s'); x.append(el('i')); return x; });
    const undo = () => { let i; while ((i = mine.pop()) && !S.has(i)); if (!i) { o.toast('Bạn không còn nét nào để hoàn tác.'); return; } redo.push(S.get(i)); remove([i]); }, again = () => { const s = redo.pop(); if (s) add({ ...s, i: rid() }); }, zl = el('span', 'wb-z'); zl.textContent = '100%';
    const paintBar = () => { cols.forEach((x, i) => x.style.setProperty('--c', ink(i))); root.classList.toggle('light', light); };
    const tone = () => { light = !light; try { localStorage.setItem('studyt_board_light', light ? '1' : '0'); } catch (_) {} paintBar(); paintAll(); }, wipe = () => { const h = o.isHost(), ids = [...S.values()].filter(s => h || s.b === o.me.k).map(s => s.i); if (!ids.length) { o.toast('Bảng không có nét nào của bạn.'); return; } if (confirm(h ? 'Xoá cả bảng của mọi người?' : 'Xoá mọi nét bạn đã vẽ?')) remove(ids); };
    const png = () => { const c = el('canvas'); c.width = 2400; c.height = 1500; const x = c.getContext('2d'); x.setTransform(.75, 0, 0, .75, 0, 0); ground(x); S.forEach(s => draw(x, s)); c.toBlob(bl => { if (!bl) return; const a = el('a'); a.href = URL.createObjectURL(bl); a.download = 'bang-trang-' + new Date().toISOString().slice(0, 10) + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); };
    bar.append(grp('Công cụ', tb), grp('Màu', cols), grp('Cỡ nét', sz), grp('Thao tác', [b('undo', 'Hoàn tác (Ctrl+Z)', undo), b('redo', 'Làm lại (Ctrl+Y)', again)]), grp('Phóng to', [b('minus', 'Thu nhỏ', () => zoom(1 / 1.4)), zl, b('plus', 'Phóng to', () => zoom(1.4))]), grp('Bảng', [b('bg', 'Đổi nền sáng, tối', tone), b('save', 'Lưu thành ảnh', png), b('del', 'Xoá bảng', wipe)])); press(tb, 0); press(cols, 0); press(sz, 1); paintBar();
    const count = () => top.setAttribute('aria-label', 'Bảng vẽ chung, đang có ' + S.size + ' nét'); count();
    const key = e => { if (!open || !root.isConnected || !(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === 'y' || k === 'z') { e.preventDefault(); again(); } }; document.addEventListener('keydown', key);
    const ro = new ResizeObserver(() => requestAnimationFrame(() => { if (open) fit(); })); ro.observe(wrap);
    try { const v = JSON.parse(sessionStorage.getItem(o.key) || 'null'); if (v) { (v.x || []).forEach(i => tomb.add(i)); (v.s || []).forEach(x => { const s = clean(x); if (s) { S.set(s.i, s); if (s.b === o.me.k) mine.push(s.i); } }); } } catch (_) {}
    ask();
    return { el: root, recv, answer, show(v) { open = v; if (v) { fit(); ask(); } else wrap.querySelector('textarea')?.blur(); }, get size() { return S.size; }, close() { clearInterval(sweep); clearTimeout(sendT); clearTimeout(saveT); ro.disconnect(); document.removeEventListener('keydown', key); root.remove(); } };
  }
  window.StudyTBoard = { create, clean, thin };
})();
