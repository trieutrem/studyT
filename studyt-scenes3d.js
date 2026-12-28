/* StudyT Scenes 3D (v79) — các cảnh 3D xoay 360° phủ kín ô ở không gian học tập:
   · Hôm nay: nông trại (heo, bò, cừu, gà, thỏ, hướng dương, bướm) + nút 🌱 xem vòng đời 3D của cây / bướm / ếch / muỗi / bọ rùa.
   · Học nhóm: một buổi học nhóm quanh bàn tròn, mọi người gõ máy, viết, giơ tay hỏi, giảng bài, vỗ tay, thả cảm xúc.
   · Tập trung: một bạn đeo băng "QUYẾT TÂM" đang học, đồng hồ 3D đếm ngược theo đúng đồng hồ của bạn.
   · Sổ lỗi sai: một bạn đang tẩy và sửa từng câu sai trên bài làm, dấu ✗ đỏ thành ✓ xanh.
   Mỗi ô có nút ẩn/hiện chữ ở góc trên bên trái; chữ nằm trên nền kính mờ. Kéo để xoay, bấm vào người để họ phản ứng.
   three.js tải từ CDN khi cần; không có WebGL thì giữ giao diện cũ. */
(() => {
  'use strict';
  if (window.StudyTScenes) return;
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
  function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { c }; return t; }
  function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext('2d'), c.width, c.height); tex.needsUpdate = true; }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const std = (T, color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...o });

  /* ================= NGƯỜI ================= */
  const SKINS = [0xf6d2b6, 0xeec4a2, 0xe2ac84, 0xc98d66, 0xf9dcc6];
  function buildPerson(T, o = {}) {
    if (window.StudyTPeople) return window.StudyTPeople.build(T, o);
    const skin = new T.MeshPhysicalMaterial({ color: o.skin || 0xf3cdb0, roughness: .55, sheen: .4, sheenColor: new T.Color(0xffe8dc) });
    const shirt = new T.MeshStandardMaterial({ color: o.shirt || 0x4f7cff, roughness: .75 });
    const pants = new T.MeshStandardMaterial({ color: o.pants || 0x2d3550, roughness: .8 });
    const hairM = new T.MeshPhysicalMaterial({ color: o.hair || 0x2a1d17, roughness: .5, sheen: .6, sheenColor: new T.Color(0x8a6a55) });
    const dark = new T.MeshStandardMaterial({ color: 0x1b1b22, roughness: .4 });
    const m = (g, mat, p) => { const x = new T.Mesh(g, mat); x.castShadow = true; x.receiveShadow = true; p.add(x); return x; };
    const root = new T.Group(), spine = new T.Group(); spine.position.y = .52; root.add(spine);
    const torso = m(new T.CapsuleGeometry(.2, .3, 8, 20), shirt, spine); torso.position.y = .3; torso.scale.set(1.18, 1, .78);
    if (o.collar) { const c = m(new T.TorusGeometry(.13, .03, 8, 24), std(T, o.collar), spine); c.rotation.x = Math.PI / 2; c.position.y = .62; }
    const neck = m(new T.CylinderGeometry(.065, .07, .12, 12), skin, spine); neck.position.y = .66;
    const head = new T.Group(); head.position.y = .74; spine.add(head);
    const skull = m(new T.SphereGeometry(.2, 28, 22), skin, head); skull.position.y = .17; skull.scale.set(.95, 1.05, .98);
    [-1, 1].forEach(s => { const e = m(new T.SphereGeometry(.045, 12, 10), skin, head); e.position.set(s * .19, .16, 0); e.scale.set(.5, 1, .8); });
    const nose = m(new T.SphereGeometry(.03, 10, 8), skin, head); nose.position.set(0, .14, .2);
    const white = new T.MeshBasicMaterial({ color: 0xffffff }), eyeM = new T.MeshPhysicalMaterial({ color: 0x241a16, roughness: .05, clearcoat: 1 });
    const eyes = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .072, .19, .175); head.add(g); const e = new T.Mesh(new T.SphereGeometry(.032, 14, 10), eyeM); e.scale.set(.85, 1.1, .5); g.add(e); const hl = new T.Mesh(new T.SphereGeometry(.009, 6, 5), white); hl.position.set(.01, .013, .015); g.add(hl); return g; });
    const brows = [-1, 1].map(s => { const b = m(new T.BoxGeometry(.06, .012, .015), hairM, head); b.position.set(s * .075, .245, .18); return b; });
    const mouth = m(new T.SphereGeometry(.035, 14, 10), std(T, 0x9b3b45, { roughness: .4 }), head); mouth.position.set(0, .085, .182); mouth.scale.set(1, .25, .4);
    [-1, 1].forEach(s => { const b = new T.Mesh(new T.SphereGeometry(.03, 10, 8), new T.MeshBasicMaterial({ color: 0xff8f9e, transparent: true, opacity: .35, depthWrite: false })); b.position.set(s * .12, .12, .16); b.scale.set(1, .6, .3); head.add(b); });
    // tóc
    const cap = m(new T.SphereGeometry(.215, 28, 16, 0, Math.PI * 2, 0, Math.PI * .55), hairM, head); cap.position.set(0, .19, -.01); cap.rotation.x = -.25; cap.scale.set(1, 1.02, 1.05);
    const fr = m(new T.SphereGeometry(.12, 16, 10), hairM, head); fr.position.set(.06, .31, .13); fr.scale.set(1.3, .45, .6); fr.rotation.z = -.3;
    if (o.hairStyle === 'long') { const b = m(new T.CapsuleGeometry(.17, .22, 6, 16), hairM, head); b.position.set(0, .06, -.08); b.scale.set(1.15, 1, .6); }
    if (o.hairStyle === 'bun') { const b = m(new T.SphereGeometry(.09, 14, 10), hairM, head); b.position.set(0, .36, -.12); }
    if (o.hairStyle === 'pony') { const b = m(new T.CapsuleGeometry(.05, .2, 6, 10), hairM, head); b.position.set(0, .12, -.24); b.rotation.x = .5; }
    if (o.glasses) { const gm = std(T, o.glasses, { metalness: .3, roughness: .3 }); [-1, 1].forEach(s => { const r = m(new T.TorusGeometry(.045, .008, 8, 20), gm, head); r.position.set(s * .072, .19, .2); }); const br = m(new T.CylinderGeometry(.006, .006, .05, 6), gm, head); br.rotation.z = Math.PI / 2; br.position.set(0, .195, .205); }
    let band = null;
    if (o.headband) {
      const tex = canvasTex(T, 512, 64, (g, w, h) => { g.fillStyle = '#e8262f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px system-ui,Segoe UI,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.headband, w * .75, h / 2 + 2); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(w * .5, h / 2, 14, 0, 7); g.fill(); });
      band = m(new T.CylinderGeometry(.212, .212, .055, 40, 1, true), new T.MeshStandardMaterial({ map: tex, roughness: .6, side: T.DoubleSide }), head); band.position.y = .25; band.rotation.y = Math.PI;
      [-1, 1].forEach(s => { const tl = m(new T.BoxGeometry(.04, .2, .01), std(T, 0xe8262f), head); tl.position.set(s * .04, .16, -.22); tl.rotation.set(.3, 0, s * .35); });
    }
    const arms = [-1, 1].map(s => {
      const sh = new T.Group(); sh.position.set(s * .27, .55, 0); spine.add(sh);
      const ua = m(new T.CapsuleGeometry(.062, .2, 6, 12), shirt, sh); ua.position.y = -.15;
      const el = new T.Group(); el.position.y = -.31; sh.add(el);
      const fa = m(new T.CapsuleGeometry(.052, .18, 6, 12), o.sleeve === 'short' ? skin : shirt, el); fa.position.y = -.13;
      const hand = new T.Group(); hand.position.y = -.28; el.add(hand);
      m(new T.SphereGeometry(.058, 14, 10), skin, hand).scale.set(.85, 1.1, .7);
      return { sh, el, hand, s, cur: { x: 0, z: 0, e: 0 } };
    });
    const legs = [-1, 1].map(s => {
      const th = new T.Group(); th.position.set(s * .11, .52, .02); th.rotation.x = -Math.PI / 2 + .05; root.add(th);
      m(new T.CapsuleGeometry(.085, .3, 6, 12), pants, th).position.y = -.2;
      const kn = new T.Group(); kn.position.y = -.42; kn.rotation.x = Math.PI / 2 - .05; th.add(kn);
      m(new T.CapsuleGeometry(.07, .3, 6, 12), pants, kn).position.y = -.2;
      const shoe = m(new T.BoxGeometry(.11, .07, .2), std(T, o.shoe || 0xf5f5f5, { roughness: .5 }), kn); shoe.position.set(0, -.44, .05);
      return th;
    });
    const p = { root, spine, head, eyes, brows, mouth, arms, legs, band, act: 'idle', until: 0, ph: Math.random() * 6, blink: 1 + Math.random() * 3, cur: { lean: 0, hx: 0, hy: 0, hop: 0 }, talk: 0, held: null };
    return p;
  }
  // tư thế mục tiêu cho từng hành động: [vai x, vai z, khuỷu] cho tay trái/phải, đầu, nghiêng người
  const POSES = {
    idle: { L: [-.55, .2, -1.1], R: [-.55, .2, -1.1], hx: .12, hy: 0, lean: .05 },
    type: { L: [-.72, .18, -1.05], R: [-.72, .18, -1.05], hx: .28, hy: 0, lean: .1 },
    write: { L: [-.5, .3, -1.25], R: [-.72, .12, -1.12], hx: .38, hy: .05, lean: .16 },
    read: { L: [-.95, .12, -1.35], R: [-.95, .12, -1.35], hx: .22, hy: 0, lean: .06 },
    raise: { L: [-.55, .2, -1.1], R: [-2.85, .15, -.25], hx: -.12, hy: 0, lean: -.02 },
    wave: { L: [-.55, .2, -1.1], R: [-2.3, .45, -.7], hx: -.05, hy: 0, lean: 0 },
    talk: { L: [-.6, .2, -1.1], R: [-.95, .3, -1.05], hx: -.05, hy: 0, lean: -.02 },
    think: { L: [-.6, .25, -1.25], R: [-1.15, .15, -2.35], hx: -.08, hy: .25, lean: .02 },
    stretch: { L: [-2.95, .2, -.05], R: [-2.95, .2, -.05], hx: -.25, hy: 0, lean: -.15 },
    clap: { L: [-1.0, .05, -.95], R: [-1.0, .05, -.95], hx: 0, hy: 0, lean: 0 },
    cheer: { L: [-.6, .3, -1.2], R: [-2.55, .2, -1.7], hx: -.15, hy: 0, lean: -.05 },
    nod: { L: [-.55, .2, -1.1], R: [-.55, .2, -1.1], hx: .1, hy: 0, lean: .05 },
    erase: { L: [-.5, .3, -1.25], R: [-.72, .12, -1.12], hx: .4, hy: .05, lean: .18 },
    look: { L: [-.55, .2, -1.1], R: [-.55, .2, -1.1], hx: .0, hy: .55, lean: 0 }
  };
  function animatePerson(p, t, dt) {
    const P = POSES[p.act] || POSES.idle, k = Math.min(1, dt * 7);
    p.arms.forEach(a => {
      const tg = a.s > 0 ? P.R : P.L; let x = tg[0], z = tg[1], e = tg[2];
      if (p.act === 'type') e += Math.sin(t * 15 + a.s * 1.7) * .07;
      if (p.act === 'write' && a.s > 0) { x += Math.sin(t * 6) * .05; z += Math.cos(t * 6) * .05; }
      if (p.act === 'erase' && a.s > 0) z += Math.sin(t * 13) * .16;
      if (p.act === 'wave' && a.s > 0) z += Math.sin(t * 9) * .35;
      if (p.act === 'talk' && a.s > 0) { z += Math.sin(t * 3) * .2; e += Math.sin(t * 4.2) * .2; }
      if (p.act === 'clap') z = -.05 + Math.max(0, Math.sin(t * 16)) * -.32 + .3;
      if (p.act === 'cheer' && a.s > 0) e += Math.sin(t * 10) * .35;
      if (p.act === 'read' && a.s > 0 && Math.sin(t * .9 + p.ph) > .96) z += .5;
      a.cur.x = lerp(a.cur.x, x, k); a.cur.z = lerp(a.cur.z, z, k); a.cur.e = lerp(a.cur.e, e, k);
      a.sh.rotation.set(a.cur.x, 0, a.s * a.cur.z); a.el.rotation.x = a.cur.e;
    });
    let hx = P.hx, hy = P.hy;
    if (p.act === 'nod' || p.act === 'talk') hx += Math.sin(t * (p.act === 'nod' ? 7 : 3.5)) * .1;
    if (p.act === 'idle') hy += Math.sin(t * .5 + p.ph) * .25;
    if (p.act === 'read') hy += Math.sin(t * .8 + p.ph) * .06;
    p.cur.hx = lerp(p.cur.hx, hx, k); p.cur.hy = lerp(p.cur.hy, hy, k); p.cur.lean = lerp(p.cur.lean, P.lean, k);
    p.head.rotation.set(p.cur.hx, p.cur.hy, Math.sin(t * .7 + p.ph) * .03);
    p.spine.rotation.x = p.cur.lean + Math.sin(t * 1.6 + p.ph) * .012;
    const hop = p.act === 'cheer' ? Math.abs(Math.sin(t * 10)) * .03 : 0; p.cur.hop = lerp(p.cur.hop, hop, .5); p.spine.position.y = .52 + p.cur.hop;
    // miệng, mắt, chân mày
    const open = p.act === 'talk' || p.talk > t ? .35 + Math.abs(Math.sin(t * 13)) * .55 : p.act === 'cheer' || p.act === 'stretch' ? .9 : .25;
    if (t > p.blink) p.blink = t + 2 + Math.random() * 3.5;
    if (p.real) { window.StudyTPeople.face(p, t, open, p.blink - t < .13, p.act === 'write' || p.act === 'erase' || p.act === 'cheer' || p.act === 'type' ? 1 : 0); return; }
    p.mouth.scale.y = lerp(p.mouth.scale.y, open, .4);
    const bl = p.blink - t < .12 ? .1 : 1; p.eyes.forEach(e => { e.scale.y = lerp(e.scale.y, bl, .6); });
    const det = p.act === 'write' || p.act === 'erase' || p.act === 'cheer' || p.act === 'type' ? 1 : 0;
    p.brows.forEach((b, i) => { b.rotation.z = lerp(b.rotation.z, (i ? 1 : -1) * det * -.35, .2); b.position.y = lerp(b.position.y, det ? .235 : .25, .2); });
  }

  /* ================= ĐỒ VẬT ================= */
  function platform(T, g, R, night, floorCol) {
    const tex = canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = floorCol || '#c89a6c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(${90 + Math.random() * 40},${55 + Math.random() * 30},${30 + Math.random() * 20},${.12 + Math.random() * .12})`; c.fillRect(0, i * 32, w, 31); c.fillStyle = 'rgba(60,35,20,.35)'; c.fillRect(0, i * 32 + 31, w, 1); c.fillRect((i * 97) % w, i * 32, 1, 32); } });
    const top = new T.Mesh(new T.CircleGeometry(R, 96), new T.MeshStandardMaterial({ map: tex, roughness: .7 })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; g.add(top);
    const side = new T.Mesh(new T.CylinderGeometry(R, R * .96, .3, 96, 1, true), std(T, 0x6b4a33, { roughness: .8 })); side.position.y = -.15; g.add(side);
    const rimM = new T.MeshStandardMaterial({ color: 0x8fb4ff, emissive: 0x5b8cff, emissiveIntensity: night ? 1.4 : .2 }); const rim = new T.Mesh(new T.TorusGeometry(R, .025, 8, 120), rimM); rim.rotation.x = Math.PI / 2; g.add(rim);
    return { rimM };
  }
  function rug(T, g, r, col) { const tex = canvasTex(T, 256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, col[0]); gr.addColorStop(.7, col[1]); gr.addColorStop(.72, col[2]); gr.addColorStop(.78, col[1]); gr.addColorStop(1, col[2]); c.fillStyle = gr; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); }); const m = new T.Mesh(new T.CircleGeometry(r, 64), new T.MeshStandardMaterial({ map: tex, roughness: .95, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.y = .005; m.receiveShadow = true; g.add(m); }
  function chair(T, g, x, z, ry, col = 0x3b4a6b) {
    const c = new T.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); const M = std(T, col, { roughness: .5 }), leg = std(T, 0x2a2a30, { metalness: .5, roughness: .3 });
    const seat = new T.Mesh(new T.BoxGeometry(.5, .07, .48), M); seat.position.y = .45; seat.castShadow = true; c.add(seat);
    const back = new T.Mesh(new T.BoxGeometry(.5, .5, .06), M); back.position.set(0, .73, -.24); back.rotation.x = -.08; back.castShadow = true; c.add(back);
    const post = new T.Mesh(new T.CylinderGeometry(.03, .03, .4, 8), leg); post.position.y = .22; c.add(post);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, f = new T.Mesh(new T.BoxGeometry(.04, .03, .28), leg); f.position.set(Math.sin(a) * .13, .03, Math.cos(a) * .13); f.rotation.y = a; c.add(f); }
    return c;
  }
  function desk(T, g, w, d, col = 0xe9dcc8) {
    const D = new T.Group(); g.add(D); const top = new T.Mesh(new T.BoxGeometry(w, .05, d), std(T, col, { roughness: .45 })); top.position.y = .78; top.castShadow = top.receiveShadow = true; D.add(top);
    const lm = std(T, 0x2b2d36, { metalness: .4, roughness: .35 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = new T.Mesh(new T.CylinderGeometry(.025, .025, .76, 8), lm); l.position.set(sx * (w / 2 - .06), .38, sz * (d / 2 - .06)); l.castShadow = true; D.add(l); });
    return D;
  }
  function laptop(T, g, x, z, ry, screenTex) {
    const L = new T.Group(); L.position.set(x, .805, z); L.rotation.y = ry; g.add(L); const body = std(T, 0xbfc4cf, { metalness: .6, roughness: .3 });
    const base = new T.Mesh(new T.BoxGeometry(.42, .02, .3), body); base.castShadow = true; L.add(base);
    const kb = new T.Mesh(new T.PlaneGeometry(.36, .14), std(T, 0x30333a)); kb.rotation.x = -Math.PI / 2; kb.position.set(0, .011, .02); L.add(kb);
    const lid = new T.Group(); lid.position.set(0, .01, -.15); lid.rotation.x = -.25; L.add(lid);
    const back = new T.Mesh(new T.BoxGeometry(.42, .28, .012), body); back.position.y = .14; back.castShadow = true; lid.add(back);
    const scr = new T.Mesh(new T.PlaneGeometry(.39, .25), new T.MeshBasicMaterial({ map: screenTex, toneMapped: false })); scr.position.set(0, .14, .007); lid.add(scr); const logo = new T.Mesh(new T.CircleGeometry(.03, 20), new T.MeshBasicMaterial({ color: 0xf4f6fb, toneMapped: false })); logo.position.set(0, .15, -.0075); logo.rotation.y = Math.PI; lid.add(logo);
    return L;
  }
  function screenTex(T, hue, title) { return canvasTex(T, 256, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `hsl(${hue},70%,22%)`); gr.addColorStop(1, `hsl(${hue + 40},70%,40%)`); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '700 16px system-ui,Arial'; c.fillText(title, 14, 26); for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .3})`; rrect(c, 14, 40 + i * 18, 60 + Math.random() * 160, 9, 4); c.fill(); } }); }
  function book(T, g, x, z, ry, col, open = true) {
    const B = new T.Group(); B.position.set(x, .805, z); B.rotation.y = ry; g.add(B); const cv = std(T, col), pg = std(T, 0xfbf7ec, { roughness: .9 });
    if (open) [-1, 1].forEach(s => { const h = new T.Group(); h.rotation.z = s * .08; B.add(h); const c = new T.Mesh(new T.BoxGeometry(.2, .012, .28), cv); c.position.x = s * .1; h.add(c); const p = new T.Mesh(new T.BoxGeometry(.19, .02, .26), pg); p.position.set(s * .098, .014, 0); p.castShadow = true; h.add(p); });
    else { const c = new T.Mesh(new T.BoxGeometry(.22, .05, .3), cv); c.position.y = .02; c.castShadow = true; B.add(c); const p = new T.Mesh(new T.BoxGeometry(.21, .04, .28), pg); p.position.set(.008, .02, 0); B.add(p); }
    return B;
  }
  function mug(T, g, x, z, col) { const M = new T.Group(); M.position.set(x, .805, z); g.add(M); const m = new T.Mesh(new T.CylinderGeometry(.045, .04, .1, 18), std(T, col, { roughness: .3 })); m.position.y = .05; m.castShadow = true; M.add(m); const h = new T.Mesh(new T.TorusGeometry(.03, .009, 6, 14), std(T, col)); h.position.set(.05, .05, 0); M.add(h); const tea = new T.Mesh(new T.CircleGeometry(.04, 16), std(T, 0x6b3f22)); tea.rotation.x = -Math.PI / 2; tea.position.y = .093; M.add(tea); return M; }
  function plant(T, g, x, z, s = 1) { const P = new T.Group(); P.position.set(x, 0, z); P.scale.setScalar(s); g.add(P); const pot = new T.Mesh(new T.CylinderGeometry(.2, .15, .35, 18), std(T, 0xe9e2d6, { roughness: .4 })); pot.position.y = .175; pot.castShadow = true; P.add(pot); const lm = std(T, 0x3f9a4a, { roughness: .5, side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.SphereGeometry(.16, 10, 8), lm); const a = i / 9 * Math.PI * 2; l.scale.set(.35, 1, .12); l.position.set(Math.cos(a) * .12, .55 + (i % 3) * .08, Math.sin(a) * .12); l.rotation.set(Math.sin(a) * .6, -a, Math.cos(a) * .6); l.castShadow = true; P.add(l); } return P; }
  function shelf(T, g, x, z, ry) {
    const S = new T.Group(); S.position.set(x, 0, z); S.rotation.y = ry; g.add(S); const wood = std(T, 0x7a5638, { roughness: .7 });
    [[0, .7, 0, .9, 1.4, .05, -.14], [-.43, .7, 0, .04, 1.4, .3], [.43, .7, 0, .04, 1.4, .3]].forEach(([px, py, pz, w, h, d, oz]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), wood); b.position.set(px, py, oz || pz); b.castShadow = true; S.add(b); });
    [.02, .48, .94, 1.38].forEach(y => { const b = new T.Mesh(new T.BoxGeometry(.86, .04, .3), wood); b.position.y = y; S.add(b); });
    const cols = [0xe25d5d, 0x4f7cff, 0xf2b84b, 0x3fb68b, 0x9b6bff, 0xff8a5c];
    [.04, .5, .96].forEach((y, r) => { let x0 = -.38; for (let i = 0; i < 9 && x0 < .36; i++) { const w = .05 + Math.random() * .04, h = .26 + Math.random() * .14; const b = new T.Mesh(new T.BoxGeometry(w, h, .2), std(T, cols[(i + r) % cols.length])); b.position.set(x0 + w / 2, y + .02 + h / 2, 0); b.rotation.z = Math.random() < .15 ? .2 : 0; b.castShadow = true; S.add(b); x0 += w + .008; } });
    return S;
  }
  function deskLamp(T, g, x, z, ry) {
    const L = new T.Group(); L.position.set(x, .805, z); L.rotation.y = ry; g.add(L); const mm = std(T, 0x2f3646, { metalness: .5, roughness: .3 });
    const base = new T.Mesh(new T.CylinderGeometry(.08, .09, .025, 18), mm); L.add(base);
    const a1 = new T.Mesh(new T.CylinderGeometry(.012, .012, .38, 8), mm); a1.position.set(0, .19, -.03); a1.rotation.x = -.15; L.add(a1);
    const a2 = new T.Mesh(new T.CylinderGeometry(.012, .012, .3, 8), mm); a2.position.set(0, .4, .08); a2.rotation.x = 1.0; L.add(a2);
    const shade = new T.Mesh(new T.ConeGeometry(.09, .13, 18, 1, true), new T.MeshStandardMaterial({ color: 0x2f3646, side: T.DoubleSide, metalness: .4 })); shade.position.set(0, .45, .22); shade.rotation.x = .5; L.add(shade);
    const bulbM = new T.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffd27a, emissiveIntensity: 1.5 }); const bulb = new T.Mesh(new T.SphereGeometry(.035, 12, 10), bulbM); bulb.position.set(0, .42, .24); L.add(bulb);
    const light = new T.PointLight(0xffc77a, 0, 3.2, 1.6); light.position.set(0, .36, .3); light.castShadow = false; L.add(light);
    return { L, light, bulbM };
  }
  // khung chữ dạng "bong bóng" và biểu tượng bay lên
  function textSprite(T, text, o = {}) {
    const fs = o.size || 44, pad = 22; const meas = document.createElement('canvas').getContext('2d'); meas.font = `700 ${fs}px system-ui,Segoe UI,Arial`;
    const w = Math.ceil(meas.measureText(text).width + pad * 2), h = fs + pad * 1.4 + (o.tail === false ? 0 : 16);
    const tex = canvasTex(T, w, h, (c) => { if (o.bg !== false) { c.fillStyle = o.bg || 'rgba(255,255,255,.96)'; rrect(c, 2, 2, w - 4, fs + pad * 1.4 - 4, 22); c.fill(); if (o.tail !== false) { c.beginPath(); c.moveTo(w / 2 - 12, fs + pad * 1.4 - 4); c.lineTo(w / 2, h - 2); c.lineTo(w / 2 + 12, fs + pad * 1.4 - 4); c.fill(); } } c.font = `700 ${fs}px system-ui,Segoe UI,Arial`; c.fillStyle = o.color || '#1f2433'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(text, w / 2, (fs + pad * 1.4) / 2); });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); const k = (o.scale || .0042); sp.scale.set(w * k, h * k, 1); sp.renderOrder = 10; return sp;
  }

  /* ================= CẢNH: HỌC NHÓM ================= */
  const NAMES = ['Minh', 'Lan', 'Huy', 'Vy', 'An', 'Thảo'];
  const TALK = ['Câu 3 làm sao nhỉ?', 'Để mình giải thích!', 'À hiểu rồi! 💡', 'Cố lên mọi người!', 'Xong chương 2 rồi ✅', 'Nghỉ 5 phút nha ☕', 'Công thức này hay quá', 'Ai cần tài liệu không?', 'Làm thêm 1 bài nữa!', 'Đúng rồi đó 👍'];
  function sceneMeeting(T, root, ctx) {
    const R = 3.6; const pf = platform(T, root, R, ctx.night, '#b98e66'); rug(T, root, 2.7, ['#334a7a', '#2a3a63', '#f2c45a']);
    const table = new T.Group(); root.add(table);
    const top = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, .06, 64), std(T, 0xf3ece1, { roughness: .35 })); top.position.y = .78; top.castShadow = top.receiveShadow = true; table.add(top);
    const edge = new T.Mesh(new T.TorusGeometry(1.25, .03, 8, 80), std(T, 0x9c7a58)); edge.rotation.x = Math.PI / 2; edge.position.y = .78; table.add(edge);
    const ped = new T.Mesh(new T.CylinderGeometry(.12, .4, .75, 24), std(T, 0x3a3f4d, { metalness: .4, roughness: .3 })); ped.position.y = .375; ped.castShadow = true; table.add(ped);
    const looks = [
      { shirt: 0x4f7cff, hair: 0x22170f, hairStyle: 'short', glasses: 0x1b1b22 }, { shirt: 0xff7aa2, hair: 0x3a2418, hairStyle: 'long', skin: SKINS[4] },
      { shirt: 0x2fbf8f, hair: 0x111111, hairStyle: 'short', skin: SKINS[2], sleeve: 'short' }, { shirt: 0xffc24b, hair: 0x5a3a22, hairStyle: 'bun', skin: SKINS[1] },
      { shirt: 0x9b6bff, hair: 0x1a1412, hairStyle: 'pony', skin: SKINS[0], glasses: 0xd04a4a }, { shirt: 0xf2f2f2, hair: 0x2a1d17, hairStyle: 'short', skin: SKINS[3], collar: 0x4f7cff }
    ];
    const people = looks.map((o, i) => {
      const a = i / looks.length * Math.PI * 2 + .3, x = Math.sin(a) * 1.85, z = Math.cos(a) * 1.85, ry = Math.atan2(-x, -z);
      chair(T, root, x, z, ry, [0x3b4a6b, 0x6b3b4a, 0x3b6b5a][i % 3]);
      const p = buildPerson(T, { ...o, lite: true }); p.root.position.set(x, 0, z); p.root.rotation.y = ry; root.add(p.root); p.name = NAMES[i];
      const px = Math.sin(a) * .95, pz = Math.cos(a) * .95;
      if (i % 3 === 0) laptop(T, root, px, pz, ry + Math.PI, screenTex(T, 210 + i * 30, ['Giải tích', 'Vật lý', 'Lập trình'][i % 3]));
      else if (i % 3 === 1) book(T, root, px, pz, ry + Math.PI, [0x1fb5a8, 0xe25d5d, 0x4f7cff][i % 3]);
      else { book(T, root, px, pz, ry + Math.PI, 0xf2b84b, true); }
      mug(T, root, Math.sin(a + .35) * .9, Math.cos(a + .35) * .9, [0xffffff, 0xff9fbe, 0x8fd3ff][i % 3]);
      p.act = pick(['type', 'write', 'read']); p.until = 1 + Math.random() * 4;
      return p;
    });
    // màn hình nổi giữa bàn: bài đang học chung + đồng hồ
    const boardTex = canvasTex(T, 640, 360, () => {});
    const board = new T.Group(); board.position.y = 2.25; root.add(board);
    const panel = new T.Mesh(new T.PlaneGeometry(1.6, .9), new T.MeshBasicMaterial({ map: boardTex, transparent: true, side: T.DoubleSide, toneMapped: false })); board.add(panel);
    const frame = new T.Mesh(new T.TorusGeometry(.95, .015, 6, 4), new T.MeshBasicMaterial({ color: 0x8fb4ff })); frame.rotation.z = Math.PI / 4; frame.scale.set(.86, .48, 1); board.add(frame);
    const beam = new T.Mesh(new T.CylinderGeometry(.02, .3, 1.3, 24, 1, true), new T.MeshBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false })); beam.position.y = 1.55; root.add(beam);
    let shownSec = -1, prog = .32;
    const drawBoard = (t) => redraw(boardTex, (c, w, h) => {
      c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(25,40,90,.92)'); gr.addColorStop(1, 'rgba(60,40,120,.92)'); c.fillStyle = gr; rrect(c, 0, 0, w, h, 28); c.fill();
      c.fillStyle = '#ff4d6d'; rrect(c, 28, 26, 96, 36, 18); c.fill(); c.fillStyle = '#fff'; c.font = '800 22px system-ui,Arial'; c.fillText('● LIVE', 40, 52);
      c.font = '800 40px system-ui,Arial'; c.fillText('Ôn thi Giải tích', 28, 120); c.font = '500 24px system-ui,Arial'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('Chương 3 · Tích phân · 6 người đang học', 28, 160);
      const s = Math.floor(t) % 3600, mm = String(Math.floor((1500 - s % 1500) / 60)).padStart(2, '0'), ss = String((1500 - s % 1500) % 60).padStart(2, '0');
      c.fillStyle = '#fff'; c.font = '900 92px system-ui,Arial'; c.fillText(mm + ':' + ss, 28, 270);
      c.fillStyle = 'rgba(255,255,255,.2)'; rrect(c, 28, 300, w - 56, 18, 9); c.fill(); c.fillStyle = '#5ee6a8'; rrect(c, 28, 300, (w - 56) * prog, 18, 9); c.fill();
      c.font = '600 22px system-ui,Arial'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('Mục tiêu chung ' + Math.round(prog * 100) + '%', w - 250, 270);
    });
    shelf(T, root, -2.7, -1.6, .95); plant(T, root, 2.75, -1.45, 1.1); plant(T, root, -2.9, 1.3, .9); shelf(T, root, 2.45, 1.95, -2.3);
    const lamps = [];
    [[2.9, .7], [-1.5, -2.9]].forEach(([x, z]) => { const p = new T.Mesh(new T.CylinderGeometry(.025, .04, 1.6, 8), std(T, 0x2f3646, { metalness: .5 })); p.position.set(x, .8, z); root.add(p); const bm = new T.MeshStandardMaterial({ color: 0xfff2cc, emissive: 0xffc86b, emissiveIntensity: 0 }); const b = new T.Mesh(new T.SphereGeometry(.16, 18, 12), bm); b.position.set(x, 1.68, z); root.add(b); const l = new T.PointLight(0xffc27a, 0, 4.5, 1.6); l.position.set(x, 1.6, z); root.add(l); lamps.push({ bm, l }); });
    const float = [];
    function say(p, text, dur = 2.6) { const sp = textSprite(T, text, { size: 40 }); root.add(sp); float.push({ sp, p, t0: ctx.now(), dur, kind: 'say' }); p.talk = ctx.now() + Math.min(dur, 2); }
    function emoji(p, e) { const sp = textSprite(T, e, { size: 64, bg: false, tail: false, scale: .005 }); root.add(sp); float.push({ sp, p, t0: ctx.now(), dur: 2.2, kind: 'emo', dx: (Math.random() - .5) * .4 }); }
    const wp = new T.Vector3();
    let nextBeat = 1.5;
    function beat(t) {
      const r = Math.random(), a = pick(people), b = pick(people.filter(x => x !== a));
      if (r < .22) { a.act = 'raise'; a.until = t + 3; say(a, pick(['Câu 3 làm sao nhỉ?', 'Cho mình hỏi chút!', 'Bài này khó quá 😅'])); setTimeout(() => { b.act = 'talk'; b.until = ctx.now() + 3.5; say(b, pick(['Để mình giải thích!', 'Dùng đổi biến là ra nè', 'Nhìn lên màn hình nhé'])); a.act = 'nod'; a.until = ctx.now() + 3.5; }, 1400); }
      else if (r < .34) { a.act = 'talk'; a.until = t + 3; say(a, pick(TALK)); people.filter(x => x !== a && Math.random() < .5).forEach(x => { x.act = 'nod'; x.until = t + 2.5; }); }
      else if (r < .42) { people.forEach(x => { x.act = 'clap'; x.until = t + 1.8 + Math.random() * .6; }); say(a, 'Xong mục tiêu! 🎉'); people.forEach((x, i) => setTimeout(() => emoji(x, pick(['🎉', '👏', '⭐', '❤️'])), i * 120)); prog = Math.min(1, prog + .12); if (prog >= 1) setTimeout(() => { prog = .1; }, 3000); }
      else if (r < .52) { a.act = 'wave'; a.until = t + 2; emoji(a, '👋'); }
      else if (r < .6) { a.act = 'stretch'; a.until = t + 2.2; }
      else if (r < .68) { a.act = 'think'; a.until = t + 3; emoji(a, '💭'); }
      else if (r < .74) { a.act = 'cheer'; a.until = t + 1.6; emoji(a, '💪'); }
      else { a.act = pick(['type', 'write', 'read']); a.until = t + 3 + Math.random() * 4; if (Math.random() < .4) emoji(a, pick(['👍', '💡', '✍️', '📚'])); }
      prog = Math.min(1, prog + .01);
    }
    return {
      R, targetY: 1.05, pickables: people.map(p => ({ obj: p.root, on: () => { p.act = 'wave'; p.until = ctx.now() + 2.2; say(p, 'Chào bạn! 👋 Mình là ' + p.name); ctx.blip(); } })),
      setNight(n) { pf.rimM.emissiveIntensity = n ? 1.4 : .2; lamps.forEach(x => { x.bm.emissiveIntensity = n ? 2.2 : 0; x.l.intensity = n ? 5 : 0; }); },
      update(t, dt, cam) {
        if (!reduced() && t > nextBeat) { nextBeat = t + 1.6 + Math.random() * 2.2; beat(t); }
        people.forEach(p => { if (t > p.until && !['type', 'write', 'read'].includes(p.act)) { p.act = pick(['type', 'write', 'read']); p.until = t + 3 + Math.random() * 5; } animatePerson(p, t, dt); });
        board.rotation.y = Math.atan2(cam.position.x, cam.position.z); board.position.y = 2.25 + Math.sin(t * 1.2) * .04;
        const sec = Math.floor(t); if (sec !== shownSec) { shownSec = sec; drawBoard(t); }
        for (let i = float.length - 1; i >= 0; i--) { const f = float[i], k = (t - f.t0) / f.dur; if (k >= 1) { root.remove(f.sp); f.sp.material.map.dispose(); f.sp.material.dispose(); float.splice(i, 1); continue; }
          f.p.head.getWorldPosition(wp); root.worldToLocal(wp);
          if (f.kind === 'say') { f.sp.position.set(wp.x, wp.y + .62 + k * .08, wp.z); f.sp.material.opacity = Math.min(1, k * 8, (1 - k) * 5); }
          else { f.sp.position.set(wp.x + f.dx * k, wp.y + .45 + k * 1.1, wp.z); f.sp.material.opacity = Math.min(1, (1 - k) * 3); } }
      }
    };
  }

  /* ================= CẢNH: TẬP TRUNG / SỬA LỖI ================= */
  function studyDesk(T, root, ctx, o) {
    const R = 2.9; const pf = platform(T, root, R, ctx.night, o.floor || '#c39a72'); rug(T, root, 2.0, o.rug || ['#5a3d7a', '#4a3266', '#ffcf5a']);
    desk(T, root, 1.6, .8, 0xeadfcd);
    chair(T, root, 0, -.72, 0, 0x2f3a5a);
    const p = buildPerson(T, o.look); p.root.position.set(0, 0, -.6); root.add(p.root);
    const lamp = deskLamp(T, root, -.6, -.12, .5);
    shelf(T, root, -1.9, -1.3, .75); plant(T, root, 1.95, -1.1, 1.0); plant(T, root, -2.1, 1.2, .7);
    // chồng sách + cốc
    const st = [0xe25d5d, 0x4f7cff, 0x3fb68b, 0xf2b84b]; st.forEach((c, i) => { const b = new T.Mesh(new T.BoxGeometry(.3 - i * .02, .05, .22), std(T, c)); b.position.set(.58, .83 + i * .05, -.18); b.rotation.y = (i % 2 - .5) * .2; b.castShadow = true; root.add(b); });
    mug(T, root, .45, .2, 0xffffff);
    // hơi nước bốc lên từ cốc
    const steamTex = canvasTex(T, 64, 64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    const steam = Array.from({ length: 6 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false })); s.scale.setScalar(.12); root.add(s); return { s, ph: i / 6 }; });
    return { R, pf, p, lamp, steam };
  }
  function sceneFocus(T, root, ctx) {
    const S = studyDesk(T, root, ctx, { look: { shirt: 0x2f5bd3, hair: 0x1d140f, hairStyle: 'short', headband: 'QUYẾT TÂM', skin: SKINS[1], collar: 0xffffff }, rug: ['#21406b', '#1b3457', '#ffcf5a'] });
    const p = S.p;
    book(T, root, 0, .1, 0, 0x1fb5a8, true);
    const pen = new T.Mesh(new T.CylinderGeometry(.008, .008, .16, 8), std(T, 0x2b59ff)); pen.rotation.set(Math.PI / 2 - .4, 0, .4); pen.position.set(0, -.02, .04); p.arms[1].hand.add(pen);
    laptop(T, root, -.38, .02, Math.atan2(.38, -.62), screenTex(T, 220, 'Đề cương ôn'));
    // đồng hồ 3D đếm ngược (đọc từ đồng hồ thật trên trang)
    const clockTex = canvasTex(T, 512, 256, () => {});
    const clock = new T.Group(); clock.position.set(0, 2.15, .1); clock.visible = false; root.add(clock); // đồng hồ chính là bảng kính trên trang, tránh hiện hai đồng hồ chồng nhau
    const face = new T.Mesh(new T.PlaneGeometry(1.3, .65), new T.MeshBasicMaterial({ map: clockTex, transparent: true, side: T.DoubleSide, toneMapped: false })); clock.add(face);
    const ringBg = new T.Mesh(new T.TorusGeometry(.55, .025, 8, 80), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .18 })); ringBg.scale.set(1.25, .62, 1); clock.add(ringBg);
    let ring = null, lastTxt = '', lastChange = -9, lastFrac = -1, cheerAt = 8;
    const readClock = () => { const c = document.querySelector('.stplus-clock'); const ph = document.querySelector('.stn-focuscard .stpro-pill'); return { txt: c ? c.textContent.trim() : '25:00', phase: ph && /NGHỈ/i.test(ph.textContent) ? 'break' : 'focus', full: (+((document.querySelector('.stn-focuscard input[type=number]') || {}).value) || 25) * 60 }; };
    function drawClock(st, running) { redraw(clockTex, (c, w, h) => { c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, st.phase === 'break' ? 'rgba(20,90,70,.9)' : 'rgba(30,50,120,.9)'); gr.addColorStop(1, st.phase === 'break' ? 'rgba(40,140,100,.9)' : 'rgba(70,60,170,.9)'); c.fillStyle = gr; rrect(c, 0, 0, w, h, 40); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 28px system-ui,Arial'; c.textAlign = 'center'; c.fillText((st.phase === 'break' ? '☕ NGHỈ NGƠI' : '🎯 TẬP TRUNG') + (running ? '' : ' · tạm dừng'), w / 2, 52); c.fillStyle = '#fff'; c.font = '900 124px system-ui,Arial'; c.fillText(st.txt, w / 2, 182); c.font = '700 24px system-ui,Arial'; c.fillStyle = '#ffd34d'; c.fillText('Quyết tâm! Học xong mới chơi 💪', w / 2, 230); }); }
    return {
      R: S.R, targetY: 1.15, pickables: [{ obj: p.root, on: () => { p.act = 'cheer'; p.until = ctx.now() + 1.8; ctx.blip(); } }],
      setNight(n) { S.pf.rimM.emissiveIntensity = n ? 1.4 : .2; S.lamp.light.intensity = n ? 4 : 1.2; S.lamp.bulbM.emissiveIntensity = n ? 2.4 : 1; },
      update(t, dt, cam) {
        const st = readClock(); if (st.txt !== lastTxt) { lastTxt = st.txt; lastChange = t; }
        const running = t - lastChange < 1.6;
        const [mm, ss] = st.txt.split(':').map(Number), left = (mm || 0) * 60 + (ss || 0), frac = st.phase === 'break' ? 1 : clamp(1 - left / Math.max(60, st.full));
        if (Math.abs(frac - lastFrac) > .004 || !ring) { lastFrac = frac; if (ring) { clock.remove(ring); ring.geometry.dispose(); } ring = new T.Mesh(new T.TorusGeometry(.55, .035, 8, 90, Math.max(.01, frac) * Math.PI * 2), new T.MeshBasicMaterial({ color: st.phase === 'break' ? 0x5ee6a8 : 0x7aa2ff })); ring.scale.set(1.25, .62, 1); ring.rotation.z = Math.PI / 2; clock.add(ring); }
        if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) drawClock(st, running);
        clock.rotation.y = Math.atan2(cam.position.x, cam.position.z); clock.position.y = 2.15 + Math.sin(t * 1.3) * .04;
        if (t > p.until) {
          if (!running) { p.act = pick(['read', 'idle', 'stretch', 'look']); p.until = t + 3 + Math.random() * 2; }
          else if (t > cheerAt) { p.act = 'cheer'; p.until = t + 1.6; cheerAt = t + 18 + Math.random() * 12; }
          else { p.act = pick(['write', 'write', 'write', 'read', 'type', 'think']); p.until = t + 3 + Math.random() * 4; }
        }
        animatePerson(p, t, dt);
        S.steam.forEach(s => { const k = (t * .35 + s.ph) % 1; s.s.position.set(.45 + Math.sin(k * 6 + s.ph * 9) * .03, .92 + k * .45, .2); s.s.material.opacity = Math.sin(k * Math.PI) * .7; s.s.scale.setScalar(.08 + k * .12); });
      }
    };
  }
  function sceneMistakes(T, root, ctx) {
    const S = studyDesk(T, root, ctx, { look: { shirt: 0xff6b6b, hair: 0x2a1a12, hairStyle: 'pony', skin: SKINS[0], glasses: 0x2b59ff, sleeve: 'short', grip: true }, rug: ['#6b2a3a', '#58222f', '#ffcf5a'], floor: '#b99470' });
    const p = S.p;
    const N = 6, rows = Array.from({ length: N }, (_, i) => i % 2 === 0 || i === 3 ? 'x' : 'ok');
    const paperTex = canvasTex(T, 512, 680, () => {});
    let fixing = -1, fixT = 0, fixedCount = 0, sparkle = 0;
    const drawPaper = () => redraw(paperTex, (c, w, h) => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#e25d5d'; c.fillRect(56, 0, 3, h);
      c.fillStyle = '#1f2433'; c.font = '800 34px system-ui,Arial'; c.fillText('BÀI KIỂM TRA', 80, 60); c.font = '600 22px system-ui,Arial'; c.fillStyle = '#667'; c.fillText('Họ tên: ........  Điểm: ' + (N - rows.filter(r => r === 'x').length) + '/' + N, 80, 96);
      rows.forEach((r, i) => { const y = 150 + i * 88; c.strokeStyle = '#d8dbe6'; c.lineWidth = 2; c.beginPath(); c.moveTo(70, y + 40); c.lineTo(w - 30, y + 40); c.stroke(); c.fillStyle = '#333'; c.font = '600 24px system-ui,Arial'; c.fillText('Câu ' + (i + 1) + ':  ' + ['∫ x² dx = ?', '2x + 3 = 11', 'sin² + cos² = ?', 'lim (1+1/n)ⁿ', "(x³)' = ?", 'log₂ 8 = ?'][i], 80, y + 26);
        if (r === 'x') { c.strokeStyle = '#e8262f'; c.lineWidth = 7; c.beginPath(); c.moveTo(w - 90, y); c.lineTo(w - 50, y + 36); c.moveTo(w - 50, y); c.lineTo(w - 90, y + 36); c.stroke(); }
        else if (r === 'fixing') { c.fillStyle = 'rgba(255,214,0,.35)'; c.fillRect(70, y - 6, w - 100, 48); c.strokeStyle = '#e8262f'; c.globalAlpha = .35; c.lineWidth = 7; c.beginPath(); c.moveTo(w - 90, y); c.lineTo(w - 50, y + 36); c.moveTo(w - 50, y); c.lineTo(w - 90, y + 36); c.stroke(); c.globalAlpha = 1; }
        else { c.strokeStyle = r === 'fixed' ? '#18a957' : '#4f7cff'; c.lineWidth = 7; c.beginPath(); c.moveTo(w - 95, y + 18); c.lineTo(w - 78, y + 34); c.lineTo(w - 45, y - 2); c.stroke(); if (r === 'fixed') { c.fillStyle = '#18a957'; c.font = '700 20px system-ui,Arial'; c.fillText('đã sửa', w - 190, y + 30); } } });
    });
    drawPaper();
    const paper = new T.Mesh(new T.PlaneGeometry(.5, .66), new T.MeshStandardMaterial({ map: paperTex, roughness: .9 })); paper.rotation.x = -Math.PI / 2; paper.rotation.z = .08; paper.position.set(0, .807, .12); paper.receiveShadow = true; root.add(paper);
    const pen = new T.Mesh(new T.CylinderGeometry(.008, .008, .16, 8), std(T, 0xe8262f)); pen.rotation.set(Math.PI / 2 - .4, 0, .4); pen.position.set(0, -.02, .04); p.arms[1].hand.add(pen);
    const eraser = new T.Mesh(new T.BoxGeometry(.06, .025, .035), std(T, 0xff9fbe)); eraser.position.set(0, -.04, .02); eraser.visible = false; p.arms[1].hand.add(eraser);
    // giấy vo tròn quanh bàn + thùng rác
    const ballM = std(T, 0xf4f1e8, { roughness: 1, flatShading: true }); for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.IcosahedronGeometry(.07, 0), ballM); const a = i * 1.1 + .4, r = 1.0 + (i % 3) * .3; b.position.set(Math.cos(a) * r, .06, Math.sin(a) * r + .2); b.rotation.set(i, i * 2, i); b.castShadow = true; root.add(b); }
    const bin = new T.Mesh(new T.CylinderGeometry(.16, .13, .34, 20, 1, true), std(T, 0x4f5a72, { side: T.DoubleSide })); bin.position.set(1.05, .17, .55); bin.castShadow = true; root.add(bin);
    // bảng nổi: Sai → Sửa → Đúng
    const bTex = canvasTex(T, 560, 220, () => {});
    const drawB = () => redraw(bTex, (c, w, h) => { c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(120,20,40,.9)'); gr.addColorStop(1, 'rgba(20,110,70,.9)'); c.fillStyle = gr; rrect(c, 0, 0, w, h, 34); c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 56px system-ui,Arial'; c.fillText('✗ Sai → ✎ Sửa → ✓ Đúng', w / 2, 92); c.font = '700 30px system-ui,Arial'; c.fillStyle = '#ffe27a'; c.fillText('Đã sửa ' + fixedCount + ' lỗi · không bỏ cuộc!', w / 2, 160); });
    drawB();
    const board = new T.Mesh(new T.PlaneGeometry(1.4, .55), new T.MeshBasicMaterial({ map: bTex, transparent: true, side: T.DoubleSide, toneMapped: false })); board.position.set(0, 2.15, .1); root.add(board);
    const pops = [];
    function pop(text, col) { const sp = textSprite(T, text, { size: 56, bg: false, tail: false, color: col, scale: .0055 }); root.add(sp); pops.push({ sp, t0: ctx.now() }); }
    return {
      R: S.R, targetY: 1.12, pickables: [{ obj: p.root, on: () => { p.act = 'cheer'; p.until = ctx.now() + 1.6; pop('Cố lên! 💪', '#ffd34d'); ctx.blip(); } }],
      setNight(n) { S.pf.rimM.emissiveIntensity = n ? 1.4 : .2; S.lamp.light.intensity = n ? 4 : 1.2; S.lamp.bulbM.emissiveIntensity = n ? 2.4 : 1; },
      update(t, dt, cam) {
        if (fixing < 0 && t > fixT) {
          const i = rows.indexOf('x');
          if (i < 0) { pop('🎉 Hoàn hảo 10 điểm!', '#5ee6a8'); p.act = 'cheer'; p.until = t + 2.2; rows.forEach((_, k) => { rows[k] = (k + Math.floor(t)) % 3 === 0 ? 'x' : 'ok'; }); fixT = t + 3.5; setTimeout(drawPaper, 2500); }
          else { fixing = i; rows[i] = 'fixing'; drawPaper(); p.act = 'erase'; p.until = t + 1.6; fixT = t + 1.6; eraser.visible = true; }
        } else if (fixing >= 0 && t > fixT && p.act === 'erase') { p.act = 'write'; p.until = t + 1.8; fixT = t + 1.8; eraser.visible = false; }
        else if (fixing >= 0 && t > fixT && p.act === 'write') { rows[fixing] = 'fixed'; fixing = -1; fixedCount++; drawPaper(); drawB(); pop('✓', '#18a957'); p.act = 'cheer'; p.until = t + 1.3; fixT = t + 2.6 + Math.random(); sparkle = t; }
        else if (fixing < 0 && t > p.until) { p.act = pick(['think', 'read', 'write']); p.until = t + 1.2; }
        animatePerson(p, t, dt);
        board.rotation.y = Math.atan2(cam.position.x, cam.position.z); board.position.y = 2.15 + Math.sin(t * 1.3) * .04;
        S.steam.forEach(s => { const k = (t * .35 + s.ph) % 1; s.s.position.set(.45 + Math.sin(k * 6 + s.ph * 9) * .03, .92 + k * .45, .2); s.s.material.opacity = Math.sin(k * Math.PI) * .7; s.s.scale.setScalar(.08 + k * .12); });
        for (let i = pops.length - 1; i >= 0; i--) { const q = pops[i], k = (t - q.t0) / 1.8; if (k >= 1) { root.remove(q.sp); q.sp.material.map.dispose(); pops.splice(i, 1); continue; } q.sp.position.set(0, 1.75 + k * .6, .2); q.sp.material.opacity = Math.min(1, (1 - k) * 3); }
      }
    };
  }
  const SCENES = { meeting: sceneMeeting, focus: sceneFocus, mistakes: sceneMistakes };

  /* ================= GẮN CẢNH ================= */
  let AC = null;
  function blip() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = AC || new C(); if (AC.state === 'suspended') AC.resume(); const t = AC.currentTime + .01; [523, 659, 784].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .07); g.gain.linearRampToValueAtTime(.12, t + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + i * .07 + .25); o.connect(g).connect(AC.destination); o.start(t + i * .07); o.stop(t + i * .07 + .3); }); } catch (_) {} }
  const mount = (host, opts) => window.StudyTReal ? window.StudyTReal.queue(host, () => build(host, opts)) : build(host, opts);
  async function build(host, opts = {}) {
    const T = await loadThree(); const RL = window.StudyTReal; if (RL) await RL.load(T, 'p');
    const canvas = document.createElement('canvas'); canvas.className = 'st3d-canvas'; canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', (opts.label || 'Cảnh 3D') + '. Kéo để xoay 360°, bấm vào người để họ phản ứng.');
    host.append(canvas);
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: RL ? RL.smooth() : true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); throw e; }
    const dpr = Math.min(devicePixelRatio || 1, 1.5); renderer.debug.checkShaderErrors = false; let oW = host.clientWidth, oH = host.clientHeight; if (RL) RL.governor(renderer, new T.Scene(), dpr); else renderer.setPixelRatio(dpr); if (oW && oH) renderer.setSize(oW, oH, false); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100), root = new T.Group(); scene.add(root);
    const hemi = new T.HemisphereLight(0xe8f0ff, 0x6a5a48, 1.1); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0dc, 2.4); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; scene.add(sun);
    const rim = new T.DirectionalLight(0xbcd0ff, 1.1); rim.position.set(-6, 4, -5); scene.add(rim);
    const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
    const ctx = { night: isDark(), now, blip };
    const S = (typeof opts.scene === 'function' ? opts.scene : SCENES[opts.scene])(T, root, ctx);
    const envRT = RL && RL.env(T, renderer, scene, { ground: '.3,.24,.2' }), gov = RL && RL.governor(renderer, scene, dpr);
    function applyTheme() { const n = isDark(); ctx.night = n; S.setNight(n); hemi.color.set(n ? 0xc9d2ff : 0xe8f0ff); hemi.groundColor.set(n ? 0x2a2238 : 0x6a5a48); hemi.intensity = (n ? .75 : 1.15) * (RL ? .5 : 1); if (RL) scene.environmentIntensity = n ? .28 : .5; sun.intensity = n ? 1.1 : 2.5; sun.color.set(n ? 0xdfe6ff : 0xfff0dc); rim.color.set(n ? 0x8aa8ff : 0xbcd0ff); renderer.toneMappingExposure = n ? 1.2 : 1.05; host.classList.toggle('st3d-night', n); host.classList.toggle('st3d-day', !n); }
    applyTheme(); const themeObs = new MutationObserver(applyTheme); themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    let yaw = opts.yaw != null ? opts.yaw : .5, pitch = opts.pitch || .32, vy = 0, lastInput = -9;
    const ptr = { id: null, x: 0, y: 0, moved: 0 };
    canvas.addEventListener('pointerdown', e => { ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = 0; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas.classList.add('grab'); lastInput = now(); });
    canvas.addEventListener('pointermove', e => { if (ptr.id !== e.pointerId) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved += Math.abs(dx) + Math.abs(dy); vy = -dx * .009; yaw += vy; pitch = clamp(pitch + dy * .005, .05, .9); lastInput = now(); });
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    canvas.addEventListener('pointerup', e => { if (ptr.id !== e.pointerId) return; ptr.id = null; canvas.classList.remove('grab'); if (ptr.moved >= 7) return; const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); let best = null, bd = 1e9; (S.pickables || []).forEach(pk => { const h = ray.intersectObject(pk.obj, true); if (h.length && h[0].distance < bd) { bd = h[0].distance; best = pk; } }); if (best) best.on(); });
    canvas.addEventListener('pointercancel', () => { ptr.id = null; canvas.classList.remove('grab'); });
    canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { yaw -= .2; lastInput = now(); } else if (e.key === 'ArrowRight') { yaw += .2; lastInput = now(); } else if ((e.key === 'Enter' || e.key === ' ') && S.pickables && S.pickables.length) { e.preventDefault(); pick(S.pickables).on(); } });
    let curShift = 0, curFW = 5, curLift = 0;
    const fitted = (W, H) => { if (!W || !H) return; const re = W !== oW || H !== oH; if (re) { oW = W; oH = H; renderer.setSize(W, H, false); } cam.aspect = W / H; curShift = typeof opts.shift === 'function' ? opts.shift(W, H) : (opts.shift || 0); curFW = typeof opts.frameW === 'function' ? opts.frameW(W, H) : (opts.frameW || 5); curLift = opts.lift ? opts.lift(W, H) : 0; if (curShift) cam.setViewOffset(W, H, -W * curShift, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); if (re && RL && raf) { RL.drop(raf); frame(); } };
    const ro = RL ? RL.fit(host, canvas, fitted) : new ResizeObserver(() => fitted(host.clientWidth, host.clientHeight)); if (!RL) ro.observe(host);
    let raf = 0, visible = true, running = true, prev = now(), shownYet = false, ready = false; canvas.style.cssText += ';opacity:0;transition:opacity .45s';
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; prev = now(); loop(); }, { threshold: .01 }); io.observe(canvas);
    function frame() {
      raf = 0; if (!running || !visible || document.hidden) return;
      const t = now(), dt = Math.min(.09, t - prev), beat = dt * 60; prev = t;
      if (opts.spin !== false && t - lastInput > 3 && !reduced()) yaw += dt * .07;
      if (ptr.id === null) { yaw += vy * beat; vy *= .9 ** beat; }
      const tanV = Math.tan(cam.fov * Math.PI / 360), tanH = tanV * cam.aspect, ty = (S.targetY || 1) + curLift;
      const dist = clamp(Math.min(curFW / tanH, 2.6 / tanV * 1.5), 4, 20);
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, ty, 0); if (S.cam) S.cam(cam, t, dt, yaw, pitch);
      S.update(t, dt, cam);
      if (gov) gov.tick();
      renderer.render(scene, cam); if (!shownYet) { shownYet = true; canvas.style.opacity = '1'; } loop();
    }
    const ask = RL ? RL.frame : (c, f) => requestAnimationFrame(f), drop = RL ? RL.drop : cancelAnimationFrame; if (opts.scene === 'focus') canvas.dataset.keep = '1'; // đồng hồ đếm ngược phải chạy cả khi không ai động vào máy
    const loop = () => { if (ready && !raf && running && visible && !document.hidden) raf = ask(canvas, frame); };
    const onVis = () => { prev = now(); loop(); }; document.addEventListener('visibilitychange', onVis);
    if (gov) { gov.tick(); await RL.warm(T, renderer, scene, cam, () => canvas.isConnected); }
    ready = true; prev = now(); loop();
    return {
      _x: { T, renderer, scene, cam, gov: gov || { level: 0 }, S },
      pause() { running = false; drop(raf); raf = 0; },
      resume() { if (!running) { running = true; prev = now(); loop(); } },
      dispose() { running = false; drop(raf); io.disconnect(); ro.disconnect(); themeObs.disconnect(); document.removeEventListener('visibilitychange', onVis); if (envRT) envRT.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); }
    };
  }

  /* ================= VÒNG ĐỜI (popup) ================= */
  const XSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  async function openLifecycle(startKind) {
    if (document.querySelector('.st3d-life')) return;
    const G = window.StudyTLife; if (!G) return; const LIFE = G.LIST; if (!G.STAGES[startKind]) startKind = 'chicken';
    const prevFocus = document.activeElement;
    const wrap = document.createElement('div'); wrap.className = 'st3d-life'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Vòng đời');
    wrap.innerHTML = '<div class="st3d-life-box"><div class="st3d-life-stage"><div class="st3d-life-loading">Đang dựng cảnh 3D…</div></div><div class="st3d-life-side"><div class="st3d-life-head"><div><p class="st3d-life-eyebrow">Vòng đời</p><h3 class="st3d-life-title"></h3></div><button type="button" class="st3d-life-x" aria-label="Đóng">' + XSVG + '</button></div><div class="st3d-life-kinds" role="radiogroup" aria-label="Chọn loài"></div><div class="st3d-life-now"><b></b><p></p></div><div class="st3d-life-bar"><button type="button" class="st3d-life-play" aria-label="Phát / tạm dừng">⏸</button><input type="range" min="0" max="1000" value="0" aria-label="Giai đoạn phát triển"></div><ol class="st3d-life-steps"></ol></div></div>';
    document.body.append(wrap); document.body.classList.add('st3d-modal-open');
    const $ = s => wrap.querySelector(s), stage = $('.st3d-life-stage'), range = $('input'), playB = $('.st3d-life-play');
    let kind = startKind || 'chicken', g = 0, playing = !reduced(), ctrl = null, raf = 0, last = performance.now();
    const close = () => { cancelAnimationFrame(raf); if (ctrl) ctrl.dispose(); wrap.remove(); document.body.classList.remove('st3d-modal-open'); document.removeEventListener('keydown', onKey, true); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    $('.st3d-life-x').addEventListener('click', close); wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    function paint() {
      const st = G.stageOf(kind, g), info = LIFE.find(x => x[0] === kind);
      $('.st3d-life-title').textContent = info[1] + ' ' + info[2];
      $('.st3d-life-now b').textContent = 'Giai đoạn ' + (st.i + 1) + ': ' + st.name; $('.st3d-life-now p').textContent = st.desc;
      range.value = String(Math.round(g * 1000));
      $('.st3d-life-steps').querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === st.i));
      playB.textContent = playing ? '⏸' : '▶'; playB.setAttribute('aria-pressed', String(playing));
    }
    function buildSteps() {
      const ol = $('.st3d-life-steps'); ol.replaceChildren();
      G.STAGES[kind].forEach(([at, name, desc]) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<b></b><small></small>'; b.querySelector('b').textContent = name; b.querySelector('small').textContent = desc; b.addEventListener('click', () => { playing = false; g = Math.min(1, at + .02); if (ctrl) ctrl.setGrowth(g); paint(); }); li.append(b); ol.append(li); });
    }
    const kinds = $('.st3d-life-kinds');
    LIFE.forEach(([k, ic, lb]) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = k; b.innerHTML = '<span></span><small></small>'; b.querySelector('span').textContent = ic; b.querySelector('small').textContent = lb; b.addEventListener('click', () => setKind(k)); kinds.append(b); });
    function setKind(k) { kind = k; g = 0; kinds.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-checked', String(b.dataset.k === k)); }); buildSteps(); if (ctrl) { ctrl.setKind(k); ctrl.setGrowth(0); } playing = !reduced(); paint(); }
    range.addEventListener('input', () => { playing = false; g = +range.value / 1000; if (ctrl) ctrl.setGrowth(g); paint(); });
    playB.addEventListener('click', () => { if (!playing && g >= .999) { g = 0; if (ctrl) ctrl.setGrowth(0); } playing = !playing; last = performance.now(); paint(); });
    setKind(kind);
    $('.st3d-life-x').focus();
    try {
      ctrl = await G.mount(stage, { kind, growth: g });
      stage.querySelector('.st3d-life-loading')?.remove();
      if (!wrap.isConnected) { ctrl.dispose(); return; }
    } catch (e) { stage.querySelector('.st3d-life-loading').textContent = 'Không dựng được cảnh 3D (cần mạng và WebGL).'; return; }
    const step = () => { raf = requestAnimationFrame(step); const n = performance.now(), dt = Math.min(.1, (n - last) / 1000); last = n; if (!playing) return; g = Math.min(1, g + dt / 30); ctrl.setGrowth(g); if (g >= 1) playing = false; paint(); };
    raf = requestAnimationFrame(step);
  }

  /* ================= ô nào gắn cảnh nào ================= */
  const SLOTS = [
    { key: 'today', sel: '.stn-hero:not(.mk-hero):not(.rm-hero)', text: ':scope > .stn-hero-l, :scope > .stn-ring', label: 'Nông trại 3D có heo, bò, cừu, gà, thỏ, hướng dương và bướm', farm: true, life: true },
    { key: 'group', sel: '.gr-hero', text: ':scope > .gr-hero-l', label: 'Buổi học nhóm 3D quanh bàn tròn', scene: 'meeting', shift: w => w < 640 ? 0 : .2, frameW: w => w < 640 ? 3.9 : 3.4 },
    { key: 'focus', sel: '.stn-focuscard', text: ':scope > h3, :scope > .stn-fc-wrap', label: 'Bạn học đeo băng Quyết tâm đang tập trung, đồng hồ 3D đếm ngược', scene: 'focus', shift: 0, frameW: w => w < 640 ? 2.8 : 3.4 },
    { key: 'mistakes', sel: '.stn-hero.mk-hero', text: ':scope > .stn-hero-l, :scope > .stn-ring', label: 'Bạn học đang sửa từng câu sai trên bài kiểm tra', scene: 'mistakes', shift: w => w < 640 ? 0 : .14, frameW: w => w < 640 ? 2.8 : 3.4 }
  ];
  const live = {};
  const shown = el => el && el.isConnected && (el.checkVisibility ? el.checkVisibility() : el.getClientRects().length > 0);
  /* v98: bỏ nút Ẩn/Hiện. Chữ thu thành thẻ nhỏ ở góc, rê chuột vào là mở đủ. */
  function fold(slot, el) {
    const peek = window.StudyTPeek; if (!peek) return;
    if (slot.key === 'focus') {
      const set = el.querySelector('.stn-fc-set'); if (!set || set.classList.contains('st-peek')) return;
      const b = document.createElement('b'); b.textContent = 'Cài đặt phiên'; set.prepend(b); peek(set, k => k === b, 'Cài đặt phiên tập trung'); return;
    }
    const p = el.querySelector(':scope > :is(.stn-hero-l, .gr-hero-l)'); if (p) peek(p, k => k.matches('h3, .stn-lead'), (p.querySelector('h3') || p).textContent);
  }
  function ensure(slot) {
    const el = document.querySelector(slot.sel);
    let rec = live[slot.key];
    if (!el) { if (rec && rec.ctrl) rec.ctrl.pause(); return; }
    if (!rec) {
      rec = live[slot.key] = { host: document.createElement('div'), ctrl: null, busy: false, failed: false };
      rec.host.className = 'st3d-host'; rec.host.dataset.slot = slot.key;
      if (slot.life) { rec.life = document.createElement('button'); rec.life.type = 'button'; rec.life.className = 'st3d-lifebtn'; rec.life.innerHTML = '<span aria-hidden="true">🌱</span><b>Vòng đời</b>'; rec.life.title = 'Xem vòng đời của gà, hướng dương, rùa biển, ong mật, chim cánh cụt'; rec.life.addEventListener('click', () => openLifecycle('chicken')); }
    }
    if (rec.failed) return;
    if (rec.el !== el || rec.host.parentElement !== el) {
      rec.el = el; el.prepend(rec.host); if (rec.life) el.append(rec.life);
      el.classList.add('st3d-card', 'st3d-' + slot.key, 'st3d-on'); fold(slot, el);
    }
    const vis = shown(el);
    if (!rec.ctrl && !rec.busy && vis) {
      rec.busy = true;
      const p = new Promise(r => setTimeout(r, 90)).then(() => slot.farm ? window.StudyTFarm && window.StudyTFarm.mount(rec.host, { preset: 'mix', crops: true, night: null, lite: true, seed: 7901, pitch: .4, frameW: w => w < 640 ? 5.2 : 7.2, shift: w => w < 640 ? 0 : .14, targetY: w => w < 640 ? 1.6 : 1.0 })
        : mount(rec.host, { scene: slot.scene, label: slot.label, shift: slot.shift, frameW: slot.frameW, lift: (w, h) => w < 640 && h > w * .9 ? .75 : 0 }));
      Promise.resolve(p).then(c => { if (!c) throw new Error('no engine'); rec.ctrl = c; rec.busy = false; if (rec.el) rec.el.classList.add('st3d-on'); })
        .catch(e => { console.warn('[StudyT 3D]', slot.key, e); rec.failed = true; rec.busy = false; rec.host.remove(); if (rec.life) rec.life.remove(); rec.el.classList.remove('st3d-card', 'st3d-on'); });
      return;
    }
    if (rec.ctrl) { if (vis) rec.ctrl.resume(); else rec.ctrl.pause(); }
  }
  let queued = 0;
  function tick() { queued = 0; if (!document.body.classList.contains('authed')) { Object.values(live).forEach(r => r.ctrl && r.ctrl.pause()); return; } SLOTS.forEach(s => { try { ensure(s); } catch (e) { console.warn('[StudyT 3D]', e); } }); }
  const soon = () => { if (!queued) queued = requestAnimationFrame(tick); };
  window.StudyTScenes = { mount, openLifecycle, tick, kit: { canvasTex, redraw, rrect, buildPerson, animatePerson, platform, rug, chair, desk, laptop, screenTex, book, mug, plant, shelf, deskLamp, textSprite, SKINS, std, clamp, lerp, rng, pick, reduced, isDark } };
  const start = () => { tick(); setInterval(tick, 900); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'complete') setTimeout(start, 400); else addEventListener('load', () => setTimeout(start, 400));
})();
