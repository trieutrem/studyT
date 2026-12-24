/* Englishverse v87 — Trung tâm 360°: vòng màn hình kính mờ bao quanh người xem, to, phủ kín hai bên. Kéo/vuốt/lăn chuột/phím mũi tên để xoay, bấm để vào. */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.D) return; const { h, html, toast } = EV; const S = () => EV.S(); const D = EV.D;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.stFx === 'low'; const lowQ = () => (window.EVPerf ? EVPerf.low() : matchMedia('(max-width: 800px)').matches || (navigator.hardwareConcurrency || 4) <= 2);
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } };
  const loadJs = (src, flag) => window[flag] ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được ' + src)); document.head.append(s); });
  const today = () => new Date().toISOString().slice(0, 10);
  const ITEMS = [
    { id: 'city', ic: '🌆', t: 'English City', c: '#36d9ff', sub: () => 'Thành phố 3D đi lại như game · $' + (EV.cityCash ? EV.cityCash() : 0) },
    { id: 'life', ic: '🏙️', t: 'Thực Anh', c: '#ffb84d', sub: () => { const l = (S().life || { done: {} }).done; const k = ['life-cafe', 'life-campus', 'life-market', 'life-interview'].filter(i => l[i] === today()).length; return 'Một ngày bằng tiếng Anh · ' + k + '/4 hôm nay'; } },
    { id: 'world', ic: '🌍', t: 'Thế giới 3D', c: '#36d9ff', sub: () => 'Đảo bay, bản đồ các vùng học' },
    { id: 'vocab', ic: '🌌', t: 'Vũ trụ từ vựng', c: '#c58bff', sub: () => { const n = (EV.ALLWORDS || D.VOCAB).length; return n + ' từ · 15 vũ trụ · Hình → Từ'; } },
    { id: 'speak', ic: '🗣️', t: 'Giao tiếp 360°', c: '#ff8a3d', sub: () => 'Phòng 3D, nhân vật trò chuyện' },
    { id: 'lessons', ic: '🎓', t: 'Khóa học', c: '#477bff', sub: () => 'Lộ trình từ Pre-A1' },
    { id: 'grammar', ic: '🧩', t: 'Ngữ pháp', c: '#7bd88f', sub: () => 'Sơ đồ trực quan, bài tập' },
    { id: 'listen', ic: '🎧', t: 'Nghe', c: '#4fd1ff', sub: () => 'Nghe chép, nghe hiểu' },
    { id: 'pron', ic: '🔬', t: 'Phát âm', c: '#ff8ac0', sub: () => 'Âm, cặp từ gần âm' },
    { id: 'read', ic: '📖', t: 'Đọc', c: '#f4e04d', sub: () => 'Bài đọc theo cấp độ' },
    { id: 'write', ic: '✍️', t: 'Viết', c: '#ff647c', sub: () => 'Viết và sửa câu' },
    { id: 'tutor', ic: '🤖', t: 'Gia sư AI', c: '#36d9ff', sub: () => 'Hỏi đáp, sửa lỗi, giải thích' },
    { id: 'plan', ic: '🗓️', t: 'Lộ trình', c: '#9365ff', sub: () => 'Việc cần làm hôm nay' },
    { id: 'quests', ic: '🏆', t: 'Nhiệm vụ', c: '#ffcf6a', sub: () => 'Thành tích, phần thưởng' },
    { id: 'stats', ic: '📊', t: 'Thống kê', c: '#24c995', sub: () => 'Tiến độ và thời gian học' }
  ];
  EV.HUB_ITEMS = ITEMS;
  const cnt = k => { const D2 = EV.D; return ({ listen: (D2.LISTEN || []).length + ' bài nghe', read: (D2.READ || []).length + ' bài đọc', write: Object.values(D2.WRITE || {}).reduce((a, b) => a + b.length, 0) + ' đề viết', speak: (D2.SCENARIOS || []).length + ' tình huống', lessons: (D2.LESSONS || []).length + ' bài học', vocab: (EV.ALLWORDS || D2.VOCAB).length + ' từ' })[k] || ''; };
  const prog = k => { const s = S(); try { if (k === 'life') { const l = (s.life || { done: {} }).done; return ['life-cafe', 'life-campus', 'life-market', 'life-interview'].filter(i => l[i] === today()).length / 4; } if (k === 'listen') return Object.keys(s.listenDone || {}).length / Math.max(1, D.LISTEN.length); if (k === 'read') return Object.keys(s.readDone || {}).length / Math.max(1, D.READ.length); if (k === 'lessons') return Object.keys(s.lessons || {}).length / Math.max(1, D.LESSONS.length); if (k === 'speak') return new Set((s.speaking || []).map(x => x.id)).size / Math.max(1, D.SCENARIOS.length); if (k === 'quests') { const q = s.quests || { done: {} }; return Object.keys(q.done || {}).length / Math.max(1, D.QUESTS.length); } } catch (_) {} return null; };
  EV.reg('hub', { render(host) {
    const st = S(); const lv = EV.levelOf(st.xp);
    const wrap = h('div', 'evh v87'); host.append(wrap); const bg = h('div', 'evh-bg'); wrap.append(bg);
    if (webgl()) loadJs('./studyt-english-room.js?v=9', 'EVRoom').then(() => window.EVRoom.mount(bg, { theme: 'hub', reduce: reduce(), lowQ: lowQ(), noDrag: true })).then(r => { if (!EV.root || !bg.isConnected) { r.dispose(); return; } EV.world = r; }).catch(() => bg.classList.add('nogl')); else bg.classList.add('nogl');
    const hud = h('div', 'evh-hud'); hud.innerHTML = '<small>CHÀO MỪNG TRỞ LẠI</small><b>' + st.avatar + ' Cấp ' + lv + '</b><span>' + st.xp + ' XP · chuỗi ' + st.streak.cur + ' ngày</span>'; wrap.append(hud);
    const quick = h('div', 'evh-quick'); [['home', '🌱 Tổng quan & vườn'], ['settings', '⚙️ Cài đặt']].forEach(([id, t]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => EV.go(id); quick.append(b); }); wrap.append(quick);
    const stage = h('div', 'evh-stage'); const ring = h('div', 'evh-ring'); stage.append(ring); wrap.append(stage);
    const N = ITEMS.length, step = 360 / N; let W = 360, R = 900, P = 900;
    const panels = ITEMS.map((it, i) => { const p = h('button', 'evh-p'); p.type = 'button'; p.style.setProperty('--c', it.c); const pr = prog(it.id), c = cnt(it.id);
      p.innerHTML = '<span class="evh-top"><em>' + String(i + 1).padStart(2, '0') + '</em>' + (c ? '<em>' + c + '</em>' : '') + '</span><i class="evh-ic" data-raw>' + it.ic + '</i><b>' + it.t + '</b><small>' + it.sub() + '</small>' + (pr !== null ? '<span class="evh-pb"><s style="width:' + Math.max(3, Math.round(pr * 100)) + '%"></s></span>' : '<span class="evh-pb ghost"></span>') + '<u>Vào →</u>';
      p.setAttribute('aria-label', it.t + ': ' + it.sub()); ring.append(p); return p; });
    /* Người xem đứng gần tâm vòng: mọi màn hình đều quay mặt về phía người xem, không còn bị lật mỏng ở hai bên */
    const layout = () => { const sw = stage.clientWidth || 1200, sh = stage.clientHeight || 600; const small = sw < 700;
      W = Math.round(Math.max(small ? 190 : 230, Math.min(small ? sw * .6 : 390, sw / (small ? 1.7 : 5), sh * .66)));
      const Hh = Math.round(Math.min(sh * .9, W * 1.3)); R = Math.round((W / 2) / Math.tan(Math.PI / N) * 1.04);
      P = Math.round(R * (small ? .9 : 1.02));
      panels.forEach((p, i) => { p.style.width = W + 'px'; p.style.height = Hh + 'px'; p.style.marginLeft = -W / 2 + 'px'; p.style.marginTop = -Hh / 2 + 'px'; p.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + (-R) + 'px)'; });
      stage.style.perspective = P + 'px'; };
    layout(); const ro = new ResizeObserver(layout); ro.observe(stage);
    let th = 0, target = 0, vel = 0, drag = null, moved = 0, sel = -1, opening = false; const wrap360 = a => ((a % 360) + 540) % 360 - 180;
    const label = h('div', 'evh-label'); const prev = h('button', 'evh-arr', '‹'), next = h('button', 'evh-arr', '›'); prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Mục trước'); next.setAttribute('aria-label', 'Mục sau');
    const dots = h('div', 'evh-dots'); ITEMS.forEach((it, i) => { const d = h('i'); d.title = it.t; d.onclick = () => rotateTo(i); dots.append(d); }); const bar = h('div', 'evh-bar'); bar.append(prev, label, next); wrap.append(bar, dots);
    const rotateTo = i => { const cur = Math.round(-target / step); let d = i - ((cur % N) + N) % N; if (d > N / 2) d -= N; if (d < -N / 2) d += N; target = -(cur + d) * step; }; prev.onclick = () => { target += step; }; next.onclick = () => { target -= step; };
    const open = i => { if (opening) return; opening = true; rotateTo(i); panels[i].classList.add('go'); wrap.classList.add('zoom'); setTimeout(() => { if (EV.root) EV.go(ITEMS[i].id); }, reduce() ? 0 : 560); };
    panels.forEach((p, i) => { p.onclick = e => { if (moved > 6) { e.preventDefault(); return; } const e2 = Math.abs(wrap360(i * step + th)); if (e2 > step * .6) { rotateTo(i); return; } open(i); }; });
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX }; moved = 0; vel = 0; });
    window.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; moved += Math.abs(dx); const d = dx * .16; th += d; target += d; vel = d; });
    const end = () => { if (!drag) return; drag = null; target = Math.round((target + vel * 7) / step) * step; }; window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', e => { e.preventDefault(); target += ((e.deltaY || e.deltaX) > 0 ? -1 : 1) * step * .5; clearTimeout(stage._w); stage._w = setTimeout(() => { target = Math.round(target / step) * step; }, 160); }, { passive: false });
    wrap.tabIndex = 0; wrap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); target += step; } else if (e.key === 'ArrowRight') { e.preventDefault(); target -= step; } else if ((e.key === 'Enter' || e.key === ' ') && e.target === wrap) { e.preventDefault(); open(sel); } });
    let t0 = performance.now(); const intro = reduce() ? 0 : 1; th = intro ? 120 : 0; let shown = null, shownR = 0;
    const frame = now => { if (!wrap.isConnected) { ro.disconnect(); window.removeEventListener('pointerup', end); return; } th += (target - th) * (reduce() ? 1 : (now - t0 < 1400 ? .05 : .11)); if (Math.abs(target - th) < .01) th = target; if (th === shown && R === shownR) { requestAnimationFrame(frame); return; } shown = th; shownR = R; ring.style.transform = 'translateZ(' + R + 'px) rotateY(' + th + 'deg)';
      const idx = ((Math.round(-th / step) % N) + N) % N; if (idx !== sel) { sel = idx; label.innerHTML = '<b>' + ITEMS[idx].ic + ' ' + ITEMS[idx].t + '</b><small>' + ITEMS[idx].sub() + '</small>'; [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx)); }
      panels.forEach((p, i) => { const e = Math.abs(wrap360(i * step + th)); const vis = e < 80; p.style.visibility = vis ? 'visible' : 'hidden'; if (vis) { p.style.opacity = Math.max(.25, 1 - Math.max(0, e - 40) / 45).toFixed(2); p.classList.toggle('on', i === idx); } });
      requestAnimationFrame(frame); }; requestAnimationFrame(frame);
    setTimeout(() => wrap.focus({ preventScroll: true }), 50);
  } });
})();
