/* Englishverse v84 — Vũ trụ từ vựng: bản đồ vũ trụ 3D (15 vũ trụ, hơn 660 từ), thiên hà từng vũ trụ, vật thể 3D xoay, sổ từ vựng, từ trong ngày và không gian "Hình → Từ" tràn màn hình. Nạp sau studyt-english-vocab-extra.js. */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.UNIVERSES) return; const D = EV.D; const { h, html, toast, speak, award, progress, shuffle, card, btn, save } = EV; const S = () => EV.S();
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.stFx === 'low'; const lowQ = () => (window.EVPerf ? EVPerf.low() : matchMedia('(max-width: 800px)').matches || (navigator.hardwareConcurrency || 4) <= 2);
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } };
  const loadJs = (src, flag) => window[flag] ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được ' + src)); document.head.append(s); });
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const X = () => { const s = S(); if (!s.xv) s.xv = { saved: [], srs: {}, seen: {} }; return s.xv; };
  const DAYMS = 86400000, BOX = [0, 1, 2, 4, 8, 16, 32];
  // vũ trụ "Nền tảng" lấy từ kho từ gốc
  const coreWords = D.VOCAB.map(v => ({ id: 'c-' + v.id, cid: v.id, pic: EV.pic ? EV.pic(v) : '🔤', w: v.w, ipa: v.ipa, pos: v.pos, vi: v.vi, ex: v.ex, exVi: v.exVi, syn: v.syn || null, ant: v.ant || null, col: v.col || null, topic: v.topic, uni: 'core' }));
  const UNI = [{ id: 'core', name: 'Nền tảng', icon: '⭐', color: '#36d9ff', room: 'school', spaceVi: 'Lớp học', words: coreWords }, ...EV.UNIVERSES];
  const ALL = UNI.reduce((a, u) => a.concat(u.words), []); const BYID = {}; ALL.forEach(w => { BYID[w.id] = w; });
  EV.ALLWORDS = ALL; EV.UNI = UNI;
  const isGeneric = w => !w.pic || w.pic === '🔤';
  const dueIds = () => { const x = X(), now = Date.now(); return Object.keys(x.srs).filter(id => BYID[id] && x.srs[id].due <= now); };
  const grade = (id, ok) => { const x = X(), c = x.srs[id] || { box: 0, due: 0 }; c.box = ok ? Math.min(6, c.box + 1) : 0; c.due = Date.now() + (BOX[c.box] || 0) * DAYMS * (ok ? 1 : 0) + (ok ? 0 : 60000); c.t = Date.now(); x.srs[id] = c; x.seen[id] = 1; save(); };
  const wotd = () => { const d = new Date(); const k = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); return ALL[k % ALL.length]; };

  /* ---------- vật thể 3D xoay (xếp lớp CSS) ---------- */
  function spinner(w, size) {
    const wrap = h('div', 'evx-obj'); const sp = h('div', 'evx-spin'); sp.style.setProperty('--s', (size || 120) + 'px'); const N = 11;
    for (let i = 0; i < N; i++) { const l = h('span', 'evx-l'); l.textContent = w.pic || '🔤'; l.style.transform = 'translateZ(' + ((i - (N - 1) / 2) * 3.2) + 'px)'; l.style.filter = 'brightness(' + (.45 + .55 * Math.abs(i - (N - 1) / 2) / ((N - 1) / 2)) + ')'; sp.append(l); }
    wrap.append(sp); let ang = 0, drag = null, auto = !reduce(); const paint = () => { sp.style.transform = 'rotateX(-14deg) rotateY(' + ang + 'deg)'; };
    wrap.addEventListener('pointerdown', e => { drag = e.clientX; auto = false; sp.style.animation = 'none'; try { wrap.setPointerCapture(e.pointerId); } catch (_) {} });
    wrap.addEventListener('pointermove', e => { if (drag == null) return; ang += (e.clientX - drag) * .8; drag = e.clientX; paint(); });
    wrap.addEventListener('pointerup', () => { drag = null; }); let raf = 0; const tick = () => { if (!wrap.isConnected) return; if (auto && drag == null) { ang += .6; paint(); } raf = requestAnimationFrame(tick); }; paint(); tick();
    return wrap;
  }

  /* ---------- chi tiết một từ ---------- */
  function detail(host, w) {
    host.innerHTML = ''; const x = X(); const c = h('div', 'ev-card evx-det'); const g = h('div', 'evx-g');
    g.append(spinner(w)); const r = h('div'); r.append(h('h2', '', w.w), html('p', 'ev-ipa', w.ipa + ' · ' + w.pos + ' · ' + w.topic), html('p', '', '<b>' + w.vi + '</b>'), html('p', '', '“' + w.ex + '”<br><small>' + (w.exVi || '') + '</small>'));
    const ex = []; if (w.syn && w.syn.length) ex.push('Đồng nghĩa: ' + w.syn.join(', ')); if (w.ant && w.ant.length) ex.push('Trái nghĩa: ' + w.ant.join(', ')); if (w.col && w.col.length) ex.push('Cụm hay đi cùng: ' + w.col.join(', ')); if (w.fam && w.fam.length) ex.push('Họ từ: ' + w.fam.join(', ')); if (ex.length) r.append(html('p', 'ev-sub', ex.join('<br>')));
    const row = h('div', 'ev-row'); const fav = btn(x.saved.includes(w.id) ? '★ Đã lưu' : '☆ Lưu từ', () => { const a = X().saved, i = a.indexOf(w.id); if (i < 0) a.push(w.id); else a.splice(i, 1); save(); fav.textContent = i < 0 ? '★ Đã lưu' : '☆ Lưu từ'; if (EV.xvPaintBook) EV.xvPaintBook(); });
    row.append(btn('🔊 Anh', () => speak(w.w, { accent: 'en-GB' })), btn('🔊 Mỹ', () => speak(w.w, { accent: 'en-US' })), btn('🔊 Ví dụ', () => speak(w.ex)), fav, btn('Kiểm tra trí nhớ', () => memTest(box, w), 'primary')); r.append(row); g.append(r); c.append(g); const box = h('div'); c.append(box); host.append(c);
    if (EV.review && w.cid != null && false) EV.review(w.cid, 3);
  }
  function memTest(box, w) {
    box.innerHTML = ''; const pool = ALL.filter(o => o.id !== w.id && o.pos === w.pos); const opts = shuffle([w, ...shuffle(pool).slice(0, 2)]); const q = h('div', 'evx-mt'); q.append(h('h4', '', '“' + w.w + '” nghĩa là gì?'));
    opts.forEach(o => { const b = h('button', 'ev-opt', o.vi); b.type = 'button'; b.onclick = () => { const ok = o.id === w.id; [...q.querySelectorAll('button')].forEach(z => { z.disabled = true; if (z.textContent === w.vi) z.classList.add('right'); }); if (!ok) b.classList.add('wrong'); grade(w.id, ok); if (w.cid != null && EV.review) EV.review(w.cid, ok ? 4 : 1); toast(ok ? 'Đúng rồi! Từ này sẽ được ôn lại sau vài ngày.' : 'Chưa đúng. Từ này sẽ quay lại sớm để ôn.', ok ? 'xp' : 'warn'); }; q.append(b); }); box.append(q);
  }

  /* ---------- bản đồ vũ trụ 3D ---------- */
  async function universeMap(host, onPick) {
    const T = await loadThree(); const own = []; const reg = x => { own.push(x); return x; };
    const canvas = document.createElement('canvas'); canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Bản đồ vũ trụ từ vựng 3D. Kéo để xoay, bấm vào một hành tinh để mở vũ trụ từ. Danh sách các vũ trụ cũng có bên dưới.'); host.prepend(canvas);
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: !lowQ() }); if (window.EVPerf) EVPerf.tune(renderer); } catch (e) { canvas.remove(); throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowQ() ? 1 : 1.6)); renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene(); scene.background = new T.Color(0x000000); const cam = new T.PerspectiveCamera(52, 1, .1, 400);
    scene.add(new T.AmbientLight(0x404050, 1.2)); const sunL = new T.PointLight(0xffffff, 60, 80, 1.4); scene.add(sunL);
    // sao nền
    const sn = lowQ() ? 900 : 2200, sp = new Float32Array(sn * 3); for (let i = 0; i < sn; i++) { const r = 60 + Math.random() * 90, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1); sp[i * 3] = r * Math.sin(b) * Math.cos(a); sp[i * 3 + 1] = r * Math.cos(b); sp[i * 3 + 2] = r * Math.sin(b) * Math.sin(a); }
    const sg = reg(new T.BufferGeometry()); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); scene.add(new T.Points(sg, reg(new T.PointsMaterial({ color: 0xffffff, size: .35, sizeAttenuation: true, transparent: true, opacity: .8 }))));
    // mặt trời trung tâm
    const sun = new T.Mesh(reg(new T.SphereGeometry(1.5, 32, 24)), reg(new T.MeshBasicMaterial({ color: 0xfff1d0 }))); scene.add(sun); const halo = new T.Mesh(reg(new T.SphereGeometry(2.6, 32, 24)), reg(new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .13, depthWrite: false }))); scene.add(halo);
    const lbl = (txt, sub, col) => { const c = document.createElement('canvas'); c.width = 512; c.height = 150; const q = c.getContext('2d'); q.fillStyle = 'rgba(0,0,0,.78)'; q.strokeStyle = col; q.lineWidth = 5; const r = 26; q.beginPath(); q.moveTo(r, 4); q.arcTo(508, 4, 508, 146, r); q.arcTo(508, 146, 4, 146, r); q.arcTo(4, 146, 4, 4, r); q.arcTo(4, 4, 508, 4, r); q.fill(); q.stroke(); q.fillStyle = '#fff'; q.font = '800 46px system-ui,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 256, 58); q.fillStyle = col; q.font = '700 32px system-ui,sans-serif'; q.fillText(sub, 256, 108); const t = reg(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(reg(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))); s.scale.set(5.2, 1.52, 1); return s; };
    const planets = []; const pick = []; UNI.forEach((u, i) => { const col = new T.Color(u.color); const orbit = 7 + (i % 5) * 3.2 + Math.floor(i / 5) * 1.5, ph = i / UNI.length * 6.283 * 2.4, tilt = ((i % 3) - 1) * .18; const grp = new T.Group(); scene.add(grp); const pl = new T.Mesh(reg(new T.SphereGeometry(.85 + Math.min(.5, u.words.length / 120), 32, 24)), reg(new T.MeshStandardMaterial({ color: 0x111111, emissive: col, emissiveIntensity: .55, roughness: .6, metalness: .1 }))); pl.userData.id = u.id; grp.add(pl); pick.push(pl); const ring = new T.Mesh(reg(new T.TorusGeometry(1.5 + Math.min(.5, u.words.length / 120), .02, 6, 64)), reg(new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .7 }))); ring.rotation.x = Math.PI / 2.3; grp.add(ring);
      const n = u.words.length, mp = new Float32Array(n * 3), rr = 2.0 + Math.min(.6, n / 100); for (let k = 0; k < n; k++) { const a = k * 2.399, y = 1 - 2 * (k + .5) / n, q = Math.sqrt(1 - y * y); mp[k * 3] = Math.cos(a) * q * rr; mp[k * 3 + 1] = y * rr * .55; mp[k * 3 + 2] = Math.sin(a) * q * rr; }
      const mg = reg(new T.BufferGeometry()); mg.setAttribute('position', new T.BufferAttribute(mp, 3)); const moons = new T.Points(mg, reg(new T.PointsMaterial({ color: col, size: .11, transparent: true, opacity: .95 }))); grp.add(moons);
      const lb = lbl(u.icon + ' ' + u.name, u.words.length + ' từ', u.color); lb.position.y = 2.7; grp.add(lb); planets.push({ u, grp, pl, ring, moons, orbit, ph, tilt, sp: .035 / (1 + orbit * .12) }); });
    let az = .4, el = .6, dist = 34, drag = null, moved = 0, auto = !reduce(); dist = lowQ() ? 44 : 36; let hov = null;
    const setCam = () => { cam.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, 0, 0); sunL.position.set(0, 0, 0); };
    const ray = new T.Raycaster(), ndc = new T.Vector2(); const hit = e => { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); const hs = ray.intersectObjects(pick, false); return hs.length ? hs[0].object.userData.id : null; };
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; auto = false; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); az -= dx * .006; el = Math.max(-1.2, Math.min(1.4, el + dy * .005)); drag.x = e.clientX; drag.y = e.clientY; } else { const id = hit(e); if (id !== hov) { hov = id; canvas.style.cursor = id ? 'pointer' : 'grab'; } } });
    canvas.addEventListener('pointerup', e => { const was = drag; drag = null; if (was && moved < 6) { const id = hit(e); if (id) onPick(id); } });
    canvas.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(14, Math.min(70, dist + Math.sign(e.deltaY) * 2.5)); }, { passive: false });
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: () => az -= .12, ArrowRight: () => az += .12, ArrowUp: () => el = Math.min(1.4, el + .06), ArrowDown: () => el = Math.max(-1.2, el - .06) }[e.key]; if (k) { e.preventDefault(); k(); } });
    const ro = new ResizeObserver(() => { const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }); ro.observe(host);
    let raf = 0, alive = true, vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; loop(); }); io.observe(canvas);
    const loop = () => { if (!raf && alive && vis && !document.hidden) raf = requestAnimationFrame(frame); }; document.addEventListener('visibilitychange', loop);
    function frame() { raf = 0; if (!alive) return; const t = performance.now() / 1000; if (auto) az += .0014; halo.scale.setScalar(1 + Math.sin(t * 1.4) * .05);
      planets.forEach(p => { const a = p.ph + t * p.sp * 3; p.grp.position.set(Math.cos(a) * p.orbit, Math.sin(a * .7 + p.ph) * p.tilt * p.orbit, Math.sin(a) * p.orbit); p.moons.rotation.y = t * .25; p.ring.rotation.z = t * .2; const s = hov === p.u.id ? 1.18 : 1; p.pl.scale.setScalar(s); p.pl.material.emissiveIntensity = hov === p.u.id ? .95 : .55; });
      setCam(); renderer.render(scene, cam); loop(); }
    setCam(); loop();
    return { dispose() { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', loop); own.forEach(x => { try { if (x.map && x.map.dispose) x.map.dispose(); x.dispose(); } catch (_) {} }); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); } };
  }

  /* ---------- thiên hà từng vũ trụ (CSS 3D) ---------- */
  function galaxy(area, u, back) {
    if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; }
    area.innerHTML = ''; const head = h('div', 'evx-bar'); head.append(btn('← Tất cả vũ trụ', back), h('b', '', u.icon + ' ' + u.name + ' · ' + u.words.length + ' từ'), btn('🎯 Học trong không gian “' + u.spaceVi + '”', () => space(area, u, back, true), 'primary')); area.append(head);
    const box = h('div', 'evg'); box.style.setProperty('--gc', u.color); box.append(h('div', 'evg-stars'), h('div', 'evg-core')); const sph = h('div', 'evg-sph'); box.append(sph, h('div', 'evg-tip', 'Kéo để xoay · bấm thẻ để xem từ')); area.append(box); const det = h('div', 'evx-detwrap'); area.append(det);
    const words = u.words, n = words.length; const R = () => Math.min(box.clientWidth * .5, box.clientHeight * 1.1) * .62; let rad = R(); let moved = 0;
    const place = () => { rad = R(); [...sph.children].forEach((el, i) => { const y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), ph = i * 2.399963; const x = Math.cos(ph) * rr, z = Math.sin(ph) * rr; el.style.transform = 'rotateY(' + Math.atan2(x, z) + 'rad) rotateX(' + (-Math.asin(y)) + 'rad) translateZ(' + rad + 'px)'; }); };
    words.forEach(v => { const b = h('button', 'evg-c'); b.type = 'button'; b.style.setProperty('--c', u.color); b.innerHTML = '<span>' + (v.pic || '🔤') + '</span><b>' + v.w + '</b>'; b.setAttribute('aria-label', v.w + ': ' + v.vi); b.onclick = () => { if (moved > 6) return; speak(v.w); detail(det, v); det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }; sph.append(b); });
    place(); const ro = new ResizeObserver(place); ro.observe(box);
    let rx = -.25, ry = 0, drag = null, vx = reduce() ? 0 : .003; const paint = () => { sph.style.transform = 'rotateX(' + rx + 'rad) rotateY(' + ry + 'rad)'; };
    box.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; }); box.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); ry += dx * .006; rx = Math.max(-1.2, Math.min(1.2, rx - dy * .005)); paint(); });
    const end = () => { drag = null; setTimeout(() => { moved = 0; }, 0); }; box.addEventListener('pointerup', end); box.addEventListener('pointerleave', end);
    const tick = () => { if (!box.isConnected) { ro.disconnect(); return; } if (!drag && vx) { ry += vx; paint(); } requestAnimationFrame(tick); }; paint(); tick();
    detail(det, words[0]); area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- không gian "Hình → Từ" tràn màn hình ---------- */
  function space(area, u, back, fromGalaxy) {
    if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; }
    area.innerHTML = ''; const top = h('div', 'evx-bar'); top.append(btn(fromGalaxy ? '← Thiên hà ' + u.name : '← Tất cả vũ trụ', () => fromGalaxy ? galaxy(area, u, back) : back()), h('b', '', '🎯 Hình → Từ'), h('span', 'evx-sub', 'Chọn không gian học:')); const chips = h('div', 'evx-chips'); UNI.forEach(o => { const b = h('button', 'evx-chip' + (o.id === u.id ? ' on' : ''), o.icon + ' ' + o.spaceVi); b.type = 'button'; b.style.setProperty('--c', o.color); b.onclick = () => space(area, o, back, fromGalaxy); chips.append(b); }); area.append(top, chips);
    const st = h('div', 'evs evp'); area.append(st); const ui = h('div', 'evp-ui'); st.append(ui);
    if (webgl()) loadJs('./studyt-english-room.js?v=9', 'EVRoom').then(() => window.EVRoom.mount(st, { theme: u.room, reduce: reduce(), lowQ: lowQ(), npc: false, autoSpin: true })).then(r => { if (!EV.root || !st.isConnected) { r.dispose(); return; } EV.world = r; }).catch(() => { st.classList.add('nogl'); });
    else st.classList.add('nogl');
    const pool = u.words.filter(w => !isGeneric(w)); const rounds = shuffle(pool.slice()).slice(0, 10); let i = 0, okN = 0, locked = false; const wrong = [];
    const render = () => {
      ui.innerHTML = ''; if (i >= rounds.length) { const f = h('div', 'evp-glass evp-end'); f.append(h('h3', '', 'Hoàn thành không gian “' + u.spaceVi + '”'), h('p', '', 'Bạn chọn đúng ' + okN + '/' + rounds.length + ' hình.'));
        if (wrong.length) { const wl = h('div', 'evp-wl'); wrong.forEach(w => wl.append(html('span', '', w.pic + ' <b>' + w.w + '</b> · ' + w.vi))); f.append(h('p', 'ev-sub', 'Các từ cần ôn thêm:'), wl); }
        f.append(btn('Chơi lại', () => space(area, u, back, fromGalaxy), 'primary'), btn('Không gian khác', () => space(area, UNI[(UNI.indexOf(u) + 1) % UNI.length], back, fromGalaxy)), btn('Xem thiên hà', () => galaxy(area, u, back))); ui.append(f);
        award('vocab', 'xv-' + u.id, { type: 'vocab', sk: 'vocab', ok: okN >= 6, n: Math.round(okN / rounds.length * 100) }); progress('vocab', rounds.length, u.id); return; }
      const w = rounds[i]; const opts = shuffle([w, ...shuffle(pool.filter(o => o.pic !== w.pic && o.id !== w.id)).slice(0, 2)]); locked = false;
      const t = h('div', 'evp-glass evp-top'); t.innerHTML = '<div class="evp-prog"><i style="width:' + (i / rounds.length * 100) + '%"></i></div><small>● TỪ MỚI · ' + (i + 1) + '/' + rounds.length + '</small><b>Chọn hình đúng</b>';
      const q = h('div', 'evp-glass evp-q'); const sb = h('button', 'evp-snd', '🔊'); sb.type = 'button'; sb.setAttribute('aria-label', 'Nghe từ'); sb.onclick = () => speak(w.w); q.append(sb, html('div', '', '<small>' + w.ipa + '</small><strong>' + w.w + '</strong>'));
      const pn = h('div', 'evp-glass evp-opts'); const cont = btn('Tiếp tục', () => { i++; render(); }, 'primary'); cont.disabled = true; cont.classList.add('evp-go');
      opts.forEach(o => { const b = h('button', 'evp-opt'); b.type = 'button'; b.innerHTML = '<span>' + o.pic + '</span><small></small>'; b.onclick = () => { if (locked) return; locked = true; const ok = o.id === w.id; [...pn.querySelectorAll('.evp-opt')].forEach((z, k) => { const oo = opts[k]; z.classList.add(oo.id === w.id ? 'ok' : (z === b ? 'no' : 'dim')); z.querySelector('small').textContent = oo.vi; }); if (ok) okN++; else wrong.push(w); grade(w.id, ok); speak(w.w); cont.disabled = false; cont.focus({ preventScroll: true }); }; pn.append(b); }); pn.append(cont);
      ui.append(t, q, pn);
    };
    render(); area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- màn hình chính của Vũ trụ từ vựng ---------- */
  EV.galaxy = function (area) {
    area.innerHTML = ''; const x = X(); const wd = wotd();
    const root = h('div', 'evx-root'); area.append(root);
    const showMap = () => {
      if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; } root.innerHTML = '';
      const hd = h('div', 'evx-bar'); hd.append(h('b', '', '🌌 Vũ trụ từ vựng · ' + UNI.length + ' vũ trụ · ' + ALL.length + ' từ'), html('span', 'evx-sub', 'Kéo để xoay · bấm hành tinh để vào')); root.append(hd);
      const mp = h('div', 'evs evm'); root.append(mp); const bk = () => showMap(); const openU = id => { const u = UNI.find(z => z.id === id); if (u) galaxy(root, u, bk); };
      if (webgl()) universeMap(mp, openU).then(m => { if (!EV.root || !mp.isConnected) { m.dispose(); return; } EV.world = m; }).catch(() => mp.classList.add('nogl')); else mp.classList.add('nogl');
      // từ trong ngày
      const wc = card('Từ trong ngày', 'Mỗi ngày một từ mới, học bằng hình, âm thanh và ví dụ.'); const wb = h('div', 'evx-wotd'); wb.append(spinner(wd, 90)); const wr = h('div'); wr.append(h('h3', '', wd.w), html('p', 'ev-ipa', wd.ipa + ' · ' + wd.pos), html('p', '', '<b>' + wd.vi + '</b> — “' + wd.ex + '”')); wr.append(btn('🔊 Nghe', () => speak(wd.w)), btn('☆ Lưu vào sổ', () => { if (!X().saved.includes(wd.id)) { X().saved.push(wd.id); save(); toast('Đã lưu vào sổ từ vựng ✓'); book(); } })); wb.append(wr); wc.append(wb); root.append(wc);
      // danh sách vũ trụ
      const uc = card('Chọn vũ trụ để học', 'Mỗi vũ trụ có một thiên hà từ riêng và một không gian 3D tương ứng để học bằng hình.'); const g = h('div', 'evx-ugrid'); UNI.forEach(u => { const seen = u.words.filter(w => X().seen[w.id]).length; const b = h('button', 'evx-uc'); b.type = 'button'; b.style.setProperty('--c', u.color); b.innerHTML = '<span>' + u.icon + '</span><b>' + u.name + '</b><small>' + u.words.length + ' từ · ' + u.spaceVi + '</small><i><u style="width:' + Math.round(seen / u.words.length * 100) + '%"></u></i>'; b.onclick = () => galaxy(root, u, bk); g.append(b); }); uc.append(g); root.append(uc);
      // tìm từ
      const sc = card('Tìm trong toàn bộ vũ trụ'); const f = h('form', 'ev-fill'); const inp = h('input'); inp.placeholder = 'Gõ từ tiếng Anh hoặc nghĩa tiếng Việt…'; f.append(inp); const res = h('div', 'ev-tags evx-res'); const det = h('div'); const doSearch = () => { const q = inp.value.trim().toLowerCase(); res.innerHTML = ''; if (q.length < 2) return; ALL.filter(w => w.w.toLowerCase().includes(q) || w.vi.toLowerCase().includes(q)).slice(0, 40).forEach(w => { const t = h('button', 'ev-tag'); t.type = 'button'; t.innerHTML = (w.pic || '') + ' <b>' + w.w + '</b> · ' + w.vi; t.onclick = () => { detail(det, w); speak(w.w); }; res.append(t); }); }; inp.oninput = doSearch; f.onsubmit = e => { e.preventDefault(); doSearch(); }; sc.append(f, res, det); root.append(sc);
      // sổ từ vựng
      const bc = card('Sổ từ vựng của bạn'); const bk2 = h('div'); bc.append(bk2); root.append(bc);
      const book = EV.xvPaintBook = () => { bk2.innerHTML = ''; const sv = X().saved.map(id => BYID[id]).filter(Boolean); const due = dueIds(); bk2.append(html('p', 'ev-sub', 'Đã lưu ' + sv.length + ' từ · cần ôn hôm nay: <b>' + due.length + '</b>. Từ trả lời sai sẽ quay lại sớm; từ đúng được ôn lại sau 1, 2, 4, 8… ngày (lặp lại ngắt quãng).')); if (due.length) bk2.append(btn('Ôn ' + Math.min(5, due.length) + ' từ đến hạn', () => reviewDue(bk2, due.slice(0, 5)), 'primary')); const tags = h('div', 'ev-tags'); sv.forEach(w => { const t = h('button', 'ev-tag'); t.type = 'button'; t.innerHTML = (w.pic || '') + ' <b>' + w.w + '</b> · ' + w.vi + ' ×'; t.title = 'Bấm để bỏ khỏi sổ'; t.onclick = () => { const a = X().saved; a.splice(a.indexOf(w.id), 1); save(); book(); }; tags.append(t); }); bk2.append(tags); }; book();
    };
    showMap(); area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  function reviewDue(box, ids) {
    let i = 0; const next = () => { box.innerHTML = ''; if (i >= ids.length) { box.append(html('p', '', '✅ Xong lượt ôn hôm nay.')); if (EV.xvPaintBook) EV.xvPaintBook(); return; } const w = BYID[ids[i]]; const pool = ALL.filter(o => o.id !== w.id && o.pos === w.pos); const opts = shuffle([w, ...shuffle(pool).slice(0, 2)]); box.append(h('h4', '', 'Ôn ' + (i + 1) + '/' + ids.length + ': “' + w.w + '” nghĩa là gì?'), html('p', 'ev-ipa', w.ipa)); speak(w.w); opts.forEach(o => { const b = h('button', 'ev-opt', o.vi); b.type = 'button'; b.onclick = () => { const ok = o.id === w.id; grade(w.id, ok); toast(ok ? 'Đúng!' : 'Chưa đúng: ' + w.vi, ok ? 'xp' : 'warn'); i++; next(); }; box.append(b); }); }; next();
  }
  // đổi chữ ô vào Vũ trụ trong mục Từ vựng
  { const vr = EV.views.vocab && EV.views.vocab.render; if (vr) EV.views.vocab.render = function (host) { vr.call(this, host); const t = host.querySelector('.ev-tile.wide'); if (t) t.innerHTML = '<span>🌌</span><b>Vũ trụ từ vựng</b><small>' + UNI.length + ' vũ trụ · ' + ALL.length + ' từ · vật thể 3D xoay · không gian Hình → Từ</small>'; }; }
})();
