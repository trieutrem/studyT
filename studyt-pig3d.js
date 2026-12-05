/* StudyT Farm 3D (v78) — khu vườn 3D xoay 360° với đàn heo (hoặc cừu) sống động.
   · Heo: heo đội mũ tốt nghiệp, heo tóc xoăn đeo kính cầm sách, heo con hồng / đốm / nâu / thắt nơ.
   · Cừu: cừu trắng, cừu kem, cừu đen, cừu con (giao diện sáng của thẻ StudyT Pro).
   · Con vật tự đi dạo, ăn táo / cà rốt (cừu gặm cỏ), nhảy cẫng lên; bấm vào con vật để nó nhảy và kêu (âm thanh tự tổng hợp).
   · Vườn: cỏ, lối đá, ao sen, chuồng gỗ, rơm, cây, cây hoa anh đào, luống tulip, nấm, đèn lồng (sáng ban đêm), mây (ban ngày).
   Trang đăng nhập, ô chào mừng và thẻ StudyT Pro ở trang chủ tự gắn khi hiện ra. Không có WebGL thì giữ ảnh cũ. */
(() => {
  'use strict';
  if (window.StudyTFarm) return;
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';

  /* ---------------- ÂM THANH (Web Audio) ---------------- */
  let AC = null, master = null, noiseB = null;
  function audio() {
    try {
      if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); master = AC.createGain(); master.gain.value = .55; master.connect(AC.destination); }
      if (AC.state === 'suspended') AC.resume();
      if (!noiseB) { noiseB = AC.createBuffer(1, Math.floor(AC.sampleRate * .4), AC.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      return AC;
    } catch (_) { return null; }
  }
  function env(g, t0, peak, dur, att = .012) { g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + att); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); }
  function boing(a, t0, p = 1) {
    const o = a.createOscillator(), g = a.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(240 * p, t0); o.frequency.exponentialRampToValueAtTime(720 * p, t0 + .16);
    env(g, t0, .16, .22); o.connect(g).connect(master); o.start(t0); o.stop(t0 + .24);
  }
  function oink(p = 1) {
    const a = audio(); if (!a) return; const t = a.currentTime + .01;
    for (let k = 0; k < 2; k++) {
      const t0 = t + k * .17;
      const o = a.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(230 * p, t0); o.frequency.exponentialRampToValueAtTime(125 * p, t0 + .13);
      const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 * p; f.Q.value = 2.6;
      const g = a.createGain(); env(g, t0, .5, .15);
      o.connect(f).connect(g).connect(master); o.start(t0); o.stop(t0 + .17);
      const n = a.createBufferSource(); n.buffer = noiseB; const nf = a.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 650 * p; nf.Q.value = 1.3;
      const ng = a.createGain(); env(ng, t0, .3, .12, .008); n.connect(nf).connect(ng).connect(master); n.start(t0); n.stop(t0 + .14);
    }
    boing(a, t + .38, p);
  }
  function baa(p = 1) {
    const a = audio(); if (!a) return; const t0 = a.currentTime + .01, dur = .62;
    const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(360 * p, t0); o.frequency.linearRampToValueAtTime(330 * p, t0 + dur);
    const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 7.5; lg.gain.value = 22 * p; lfo.connect(lg).connect(o.frequency);
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1150 * p; f.Q.value = 1.6;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(.42, t0 + .05); g.gain.setValueAtTime(.38, t0 + dur * .6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f).connect(lp).connect(g).connect(master); o.start(t0); lfo.start(t0); o.stop(t0 + dur + .02); lfo.stop(t0 + dur + .02);
    boing(a, t0 + dur + .05, p * 1.2);
  }

  function cluck(p = 1) {
    const a = audio(); if (!a) return; const t = a.currentTime + .01;
    for (let k = 0; k < 3; k++) { const t0 = t + k * .11; const o = a.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(620 * p, t0); o.frequency.exponentialRampToValueAtTime(380 * p, t0 + .07); const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 3; const g = a.createGain(); env(g, t0, .28, .09, .005); o.connect(f).connect(g).connect(master); o.start(t0); o.stop(t0 + .1); }
    boing(a, t + .4, p * 1.3);
  }
  function moo(p = 1) {
    const a = audio(); if (!a) return; const t0 = a.currentTime + .01, dur = 1.1;
    const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150 * p, t0); o.frequency.linearRampToValueAtTime(185 * p, t0 + .35); o.frequency.linearRampToValueAtTime(120 * p, t0 + dur);
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t0); f.frequency.linearRampToValueAtTime(900, t0 + .4); f.frequency.linearRampToValueAtTime(400, t0 + dur);
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(.55, t0 + .12); g.gain.setValueAtTime(.5, t0 + dur * .7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f).connect(g).connect(master); o.start(t0); o.stop(t0 + dur + .02); boing(a, t0 + dur, p);
  }
  function squeak(p = 1) {
    const a = audio(); if (!a) return; const t = a.currentTime + .01;
    for (let k = 0; k < 2; k++) { const t0 = t + k * .12, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1500 * p, t0); o.frequency.exponentialRampToValueAtTime(2300 * p, t0 + .06); env(g, t0, .2, .09, .005); o.connect(g).connect(master); o.start(t0); o.stop(t0 + .1); }
    boing(a, t + .3, p * 1.4);
  }

  /* ---------------- tiện ích hình học ---------------- */
  function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  // gộp nhiều hình (cùng vật liệu, màu theo đỉnh) thành một mesh
  function merge(T, list) {
    let n = 0, ni = 0; list.forEach(({ geo }) => { n += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = new Uint32Array(ni); let o = 0, oi = 0;
    const v = new T.Vector3(), nm = new T.Matrix3(), col = new T.Color();
    list.forEach(({ geo, m, c }) => {
      const p = geo.attributes.position, no = geo.attributes.normal; nm.getNormalMatrix(m); col.set(c == null ? 0xffffff : c);
      for (let i = 0; i < p.count; i++) { const j = (o + i) * 3; v.fromBufferAttribute(p, i).applyMatrix4(m); P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; v.fromBufferAttribute(no, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; C[j] = col.r; C[j + 1] = col.g; C[j + 2] = col.b; }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) I[oi + i] = geo.index.getX(i) + o; else for (let i = 0; i < p.count; i++) I[oi + i] = o + i;
      o += p.count; oi += geo.index ? geo.index.count : p.count;
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
    return g;
  }
  const M4 = (T, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));

  /* ---------------- HEO ---------------- */
  const PIG_TONES = { pink: ['#ffc6cf', '#f28c9c', 0xee7f92], light: ['#ffe0e6', '#f7aab8', 0xf393a6], brown: ['#e7b08a', '#b9774f', 0xa8663f], spotted: ['#ffd0d8', '#f4a0ae', 0xee8798] };
  function buildPig(T, o = {}) {
    const tone = PIG_TONES[o.tone] || PIG_TONES.pink;
    const root = new T.Group(), hop = new T.Group(), body = new T.Group(); root.add(hop); hop.add(body);
    const skinTex = canvasTex(T, 256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w * .45, h * .35, 10, w / 2, h / 2, w * .7); gr.addColorStop(0, tone[0]); gr.addColorStop(1, tone[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      if (o.tone === 'spotted') { g.fillStyle = '#6b3b2a'; [[60, 80, 34], [170, 60, 26], [200, 170, 40], [90, 190, 22]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r * 1.3, r, .4, 0, 7); g.fill(); }); }
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
    const skin = new T.MeshPhysicalMaterial({ map: skinTex, roughness: .55, sheen: .6, sheenColor: new T.Color(0xffe0e6), sheenRoughness: .5, clearcoat: .12 });
    const skinDark = new T.MeshPhysicalMaterial({ color: tone[2], roughness: .5, sheen: .4, sheenColor: new T.Color(0xffc0cc) });
    const belly = new T.MeshPhysicalMaterial({ color: o.tone === 'brown' ? 0xf3d2b8 : 0xffe2e5, roughness: .6, sheen: .5, sheenColor: new T.Color(0xffffff) });
    const black = new T.MeshPhysicalMaterial({ color: 0x15151c, roughness: .35, clearcoat: .6 });
    const eyeM = new T.MeshPhysicalMaterial({ color: 0x14143a, roughness: .06, clearcoat: 1 });
    const white = new T.MeshBasicMaterial({ color: 0xffffff });
    const denim = new T.MeshStandardMaterial({ color: 0x3f6fe0, roughness: .7 }), shirtM = new T.MeshStandardMaterial({ color: 0xffc83d, roughness: .6 });
    const scholar = o.style === 'scholar';
    const mesh = (geo, mat, parent = body) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    const prof = []; for (let i = 0; i <= 36; i++) { const a = -Math.PI / 2 + i / 36 * Math.PI; prof.push(new T.Vector2(Math.max(.001, Math.cos(a) * (1 + .08 * Math.sin(a + .4))), Math.sin(a) * 1.08)); }
    const trunk = mesh(new T.LatheGeometry(prof, 48), skin); trunk.scale.set(1, 1, .92); trunk.position.y = 1.1;
    if (!scholar) { const tum = mesh(new T.SphereGeometry(.72, 36, 24), belly); tum.scale.set(1, .82, .42); tum.position.set(0, .78, .62); }
    if (scholar) {
      // quần yếm xanh + áo vàng
      const pants = mesh(new T.LatheGeometry(prof.slice(0, 17).map(v => new T.Vector2(v.x * 1.03, v.y)), 48), denim); pants.scale.set(1, 1, .95); pants.position.y = 1.1;
      const bib = mesh(new T.BoxGeometry(.7, .55, .1), denim); bib.position.set(0, 1.25, .9); bib.rotation.x = -.12;
      const pocket = mesh(new T.BoxGeometry(.3, .18, .04), new T.MeshStandardMaterial({ color: 0x3561c9, roughness: .7 })); pocket.position.set(0, 1.22, .96); pocket.rotation.x = -.12;
      const collar = mesh(new T.TorusGeometry(.5, .08, 10, 40), shirtM); collar.rotation.x = Math.PI / 2; collar.position.y = 1.78; collar.scale.set(1.3, 1.1, 1);
      [-1, 1].forEach(s => { const st = mesh(new T.BoxGeometry(.12, .62, .06), denim); st.position.set(s * .3, 1.62, .78); st.rotation.set(-.45, 0, s * .1); const bt = mesh(new T.SphereGeometry(.055, 12, 8), new T.MeshStandardMaterial({ color: 0xffd257, metalness: .4, roughness: .3 })); bt.position.set(s * .3, 1.48, .97); });
    }
    const snoutG = new T.CylinderGeometry(.33, .36, .3, 36, 1); snoutG.rotateX(Math.PI / 2);
    mesh(snoutG, skinDark).position.set(0, 1.18, .96);
    const cap = mesh(new T.SphereGeometry(.335, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), skinDark); cap.rotation.x = Math.PI / 2; cap.scale.set(1, .25, 1); cap.position.set(0, 1.18, 1.11);
    const nostrils = [-1, 1].map(s => { const n = mesh(new T.SphereGeometry(.07, 16, 12), black); n.scale.set(.75, 1.25, .35); n.position.set(s * .12, 1.19, 1.19); return n; });
    const smileG = new T.TorusGeometry(.13, .018, 6, 20, Math.PI * .7); smileG.rotateZ(Math.PI + .15 * Math.PI);
    const smile = mesh(smileG, new T.MeshStandardMaterial({ color: 0xc2405a, roughness: .5 })); smile.position.set(0, .98, .97); smile.rotation.x = -.15;
    const eyes = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * .3, 1.55, .83); g.rotation.y = s * .32; body.add(g);
      const e = mesh(new T.SphereGeometry(.088, 20, 16), eyeM, g); e.scale.set(.85, 1.3, .6);
      const hl = new T.Mesh(new T.SphereGeometry(.024, 8, 6), white); hl.position.set(.025, .055, .045); g.add(hl);
      return g;
    });
    [-1, 1].forEach(s => { const bl = new T.Mesh(new T.SphereGeometry(.1, 16, 10), new T.MeshBasicMaterial({ color: 0xff7f9a, transparent: true, opacity: .45, depthWrite: false })); bl.scale.set(1, .6, .3); bl.position.set(s * .52, 1.3, .82); bl.rotation.y = s * .6; body.add(bl); });
    const ears = [-1, 1].map(s => {
      const pivot = new T.Group(); pivot.position.set(s * .55, 1.95, .05); pivot.rotation.set(-.15, 0, -s * .55); body.add(pivot);
      const eg = new T.ConeGeometry(.26, .52, 28, 1); eg.translate(0, .24, 0); mesh(eg, skin, pivot).scale.set(1, 1, .45);
      const ig = new T.ConeGeometry(.16, .36, 20, 1); ig.translate(0, .2, 0); const inner = mesh(ig, skinDark, pivot); inner.scale.set(1, 1, .3); inner.position.z = .06;
      return pivot;
    });
    if (o.bow) { const bowM = new T.MeshPhysicalMaterial({ color: 0xff4f8b, roughness: .35, clearcoat: .6 }); const bw = new T.Group(); bw.position.set(.42, 2.02, .25); bw.rotation.z = -.4; body.add(bw); [-1, 1].forEach(s => { const c = new T.Mesh(new T.ConeGeometry(.14, .26, 20), bowM); c.rotation.z = s * Math.PI / 2; c.position.x = s * .13; c.castShadow = true; bw.add(c); }); bw.add(new T.Mesh(new T.SphereGeometry(.07, 12, 8), bowM)); }
    const arms = [-1, 1].map(s => {
      const pivot = new T.Group(); pivot.position.set(s * .9, 1.0, .05); body.add(pivot);
      const ag = new T.CapsuleGeometry(.17, .42, 6, 16); ag.rotateZ(Math.PI / 2); ag.translate(s * .3, 0, 0);
      mesh(ag, scholar ? shirtM : skin, pivot).scale.set(1, 1, .9);
      const hand = mesh(new T.SphereGeometry(.17, 18, 12), skin, pivot); hand.position.x = s * .62; hand.scale.set(.6, 1, 1);
      return pivot;
    });
    const legs = [-1, 1].map(s => {
      const pivot = new T.Group(); pivot.position.set(s * .38, .3, .05); body.add(pivot);
      const lg = new T.CapsuleGeometry(.2, .16, 6, 16); lg.translate(0, -.14, 0); mesh(lg, scholar ? denim : skin, pivot);
      mesh(new T.CylinderGeometry(.19, .21, .1, 20), skinDark, pivot).position.y = -.3;
      return pivot;
    });
    const tailPts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * Math.PI * 3.2; tailPts.push(new T.Vector3(Math.cos(a) * .09 * (1 - t * .3), Math.sin(a) * .09 * (1 - t * .3), -t * .32)); }
    const tail = new T.Group(); tail.position.set(0, .95, -.86); body.add(tail);
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tailPts), 48, .035, 8), skin, tail);
    let hang = null;
    if (o.style === 'grad') {
      const gold = new T.MeshStandardMaterial({ color: 0xf2b822, roughness: .35, metalness: .4 });
      const hat = new T.Group(); hat.position.set(0, 2.08, -.02); hat.rotation.set(-.12, 0, .06); body.add(hat);
      mesh(new T.CylinderGeometry(.5, .58, .3, 36), black, hat).position.y = .02;
      const board = mesh(new T.BoxGeometry(1.42, .07, 1.42), black, hat); board.position.y = .2; board.rotation.y = Math.PI / 4;
      mesh(new T.CylinderGeometry(.07, .07, .05, 14), gold, hat).position.y = .26;
      const cord = mesh(new T.CylinderGeometry(.015, .015, .95, 6), gold, hat); cord.rotation.z = Math.PI / 2; cord.position.set(.47, .25, 0);
      hang = new T.Group(); hang.position.set(.95, .25, 0); hat.add(hang);
      mesh(new T.CylinderGeometry(.015, .015, .45, 6), gold, hang).position.y = -.22;
      mesh(new T.CylinderGeometry(.05, .085, .28, 14), gold, hang).position.y = -.55;
    }
    let book = null;
    if (scholar) {
      // tóc hồng xoăn như những nếp cuộn
      const r2 = rng(42), curls = [];
      for (let i = 0; i < 54; i++) { const a = r2() * Math.PI * 2, el = .12 + r2() * 1.1; const x = Math.cos(a) * Math.cos(el) * .74, z = Math.sin(a) * Math.cos(el) * .64 - .05, y = 1.86 + Math.sin(el) * .44; curls.push({ geo: new T.TorusGeometry(.11 + r2() * .05, .058, 8, 16), m: M4(T, x, y, z, r2() * 3, r2() * 3, r2() * 3), c: new T.Color(0xf6a9b9).offsetHSL(0, 0, (r2() - .5) * .08) }); }
      curls.push({ geo: new T.SphereGeometry(.74, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m: M4(T, 0, 1.86, -.05, 0, 0, 0, 1, .55, .86), c: 0xf4a2b4 });
      const hm = new T.Mesh(merge(T, curls), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .45, sheen: .7, sheenColor: new T.Color(0xffe4ea), clearcoat: .2 })); hm.castShadow = true; body.add(hm);
      // kính tròn xanh
      const glassM = new T.MeshPhysicalMaterial({ color: 0x2f80ed, roughness: .25, clearcoat: 1 });
      const lensM = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .14, roughness: 0, depthWrite: false });
      [-1, 1].forEach(s => { const r = mesh(new T.TorusGeometry(.2, .035, 10, 32), glassM); r.position.set(s * .3, 1.55, .93); r.rotation.y = s * .3; const lens = new T.Mesh(new T.CircleGeometry(.19, 28), lensM); lens.position.set(s * .3, 1.55, .935); lens.rotation.y = s * .3; body.add(lens); const arm = mesh(new T.CylinderGeometry(.02, .02, .5, 6), glassM); arm.rotation.x = Math.PI / 2; arm.position.set(s * .5, 1.57, .68); });
      const bridge = mesh(new T.CylinderGeometry(.025, .025, .2, 6), glassM); bridge.rotation.z = Math.PI / 2; bridge.position.set(0, 1.58, .99);
      // sách xanh ngọc mở trên tay
      book = new T.Group(); book.position.set(0, 1.0, 1.15); book.rotation.x = -.55; body.add(book);
      const coverM = new T.MeshStandardMaterial({ color: 0x1fb5a8, roughness: .5 }), pageM = new T.MeshStandardMaterial({ color: 0xfdfaf0, roughness: .8 });
      [-1, 1].forEach(s => { const half = new T.Group(); half.rotation.y = s * -.28; book.add(half); const c = mesh(new T.BoxGeometry(.52, .04, .66), coverM, half); c.position.x = s * .27; const pg = mesh(new T.BoxGeometry(.48, .06, .6), pageM, half); pg.position.set(s * .26, .05, 0); });
    }
    return { kind: 'pig', root, hop, body, ears, arms, legs, tail, eyes, hang, nostrils, book, earBase: .55 };
  }

  /* ---------------- CỪU ---------------- */
  function buildSheep(T, o = {}) {
    const wool = { white: 0xf7f4ee, cream: 0xf3e3c6, black: 0x3a3436, grey: 0xc9c5c2 }[o.tone || 'white'];
    const face = o.tone === 'black' ? 0x1c191a : 0x3b3535;
    const root = new T.Group(), hop = new T.Group(), body = new T.Group(); root.add(hop); hop.add(body);
    const woolM = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .95, sheen: 1, sheenColor: new T.Color(0xffffff), sheenRoughness: .8 });
    const faceM = new T.MeshPhysicalMaterial({ color: face, roughness: .6, sheen: .3 });
    const r2 = rng(o.seed || 7), puffs = [], base = new T.Color(wool);
    const puff = new T.IcosahedronGeometry(.33, 2);
    for (let i = 0; i < 42; i++) { const u = r2() * 2 - 1, a = r2() * Math.PI * 2, s = Math.sqrt(1 - u * u); const x = Math.cos(a) * s * .82, y = u * .62, z = Math.sin(a) * s * 1.0; if (y < -.45) continue; puffs.push({ geo: puff, m: M4(T, x, 1.05 + y, z - .05, 0, 0, 0, .8 + r2() * .45), c: base.clone().offsetHSL(0, 0, (r2() - .5) * .06) }); }
    puffs.push({ geo: new T.SphereGeometry(.9, 24, 16), m: M4(T, 0, 1.05, -.05, 0, 0, 0, .95, .78, 1.15), c: base });
    for (let i = 0; i < 7; i++) puffs.push({ geo: puff, m: M4(T, (r2() - .5) * .35, 1.74 + r2() * .12, .92 + (r2() - .5) * .2, 0, 0, 0, .45 + r2() * .15), c: base.clone().offsetHSL(0, 0, .02) });
    const w = new T.Mesh(merge(T, puffs), woolM); w.castShadow = true; w.receiveShadow = true; body.add(w);
    const head = new T.Mesh(new T.SphereGeometry(.4, 28, 20), faceM); head.scale.set(.78, .9, 1.1); head.position.set(0, 1.38, 1.02); head.castShadow = true; body.add(head);
    const muzzle = new T.Mesh(new T.SphereGeometry(.24, 20, 14), new T.MeshPhysicalMaterial({ color: o.tone === 'black' ? 0x2a2627 : 0x4a4242, roughness: .6 })); muzzle.position.set(0, 1.22, 1.32); muzzle.scale.set(1.05, .8, .8); body.add(muzzle);
    const nostrils = [-1, 1].map(s => { const n = new T.Mesh(new T.SphereGeometry(.035, 8, 6), new T.MeshBasicMaterial({ color: 0x111111 })); n.position.set(s * .08, 1.27, 1.5); body.add(n); return n; });
    const white = new T.MeshBasicMaterial({ color: 0xffffff }), eyeM = new T.MeshPhysicalMaterial({ color: 0x111111, roughness: .05, clearcoat: 1 });
    const eyes = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .24, 1.5, 1.22); g.rotation.y = s * .45; body.add(g); const sc = new T.Mesh(new T.SphereGeometry(.085, 16, 12), white); sc.scale.set(1, 1.1, .6); g.add(sc); const pu = new T.Mesh(new T.SphereGeometry(.05, 14, 10), eyeM); pu.position.z = .045; pu.scale.set(1, 1.15, .6); g.add(pu); const hl = new T.Mesh(new T.SphereGeometry(.016, 6, 5), white); hl.position.set(.015, .025, .07); g.add(hl); return g; });
    const ears = [-1, 1].map(s => { const pivot = new T.Group(); pivot.position.set(s * .33, 1.55, .98); pivot.rotation.set(0, 0, -s * .25); body.add(pivot); const e = new T.Mesh(new T.SphereGeometry(.2, 16, 10), faceM); e.scale.set(1.5, .45, .7); e.position.x = s * .22; e.castShadow = true; pivot.add(e); const inr = new T.Mesh(new T.SphereGeometry(.13, 12, 8), new T.MeshStandardMaterial({ color: 0xf2a6b3 })); inr.scale.set(1.4, .3, .5); inr.position.set(s * .24, .02, .05); pivot.add(inr); return pivot; });
    const legs = [[-.4, .45], [.4, .45], [-.4, -.5], [.4, -.5]].map(([x, z]) => { const pivot = new T.Group(); pivot.position.set(x, .55, z); body.add(pivot); const l = new T.Mesh(new T.CylinderGeometry(.1, .09, .5, 12), faceM); l.position.y = -.26; l.castShadow = true; pivot.add(l); const hf = new T.Mesh(new T.CylinderGeometry(.11, .12, .09, 12), new T.MeshStandardMaterial({ color: 0x151213 })); hf.position.y = -.5; pivot.add(hf); return pivot; });
    const tail = new T.Group(); tail.position.set(0, 1.2, -1.15); body.add(tail); tail.add(new T.Mesh(new T.IcosahedronGeometry(.2, 2), new T.MeshPhysicalMaterial({ color: wool, roughness: .95, sheen: 1 })));
    let hang = null;
    if (o.grad) {
      const black = new T.MeshPhysicalMaterial({ color: 0x15151c, roughness: .35 }), gold = new T.MeshStandardMaterial({ color: 0xf2b822, metalness: .4, roughness: .35 });
      const hat = new T.Group(); hat.position.set(0, 1.92, .95); hat.rotation.set(-.2, 0, .1); hat.scale.setScalar(.62); body.add(hat);
      hat.add(new T.Mesh(new T.CylinderGeometry(.5, .58, .3, 30), black)); const bd = new T.Mesh(new T.BoxGeometry(1.42, .07, 1.42), black); bd.position.y = .18; bd.rotation.y = Math.PI / 4; hat.add(bd);
      hang = new T.Group(); hang.position.set(.9, .2, 0); hat.add(hang); const tf = new T.Mesh(new T.CylinderGeometry(.05, .085, .3, 12), gold); tf.position.y = -.35; hang.add(tf);
    }
    if (o.bell) { const bell = new T.Mesh(new T.SphereGeometry(.11, 14, 10), new T.MeshStandardMaterial({ color: 0xf2b822, metalness: .6, roughness: .25 })); bell.position.set(0, 1.0, 1.08); body.add(bell); }
    return { kind: 'sheep', root, hop, body, ears, arms: [], legs, tail, eyes, hang, nostrils, head, earBase: .25 };
  }

  /* ---------------- GÀ / BÒ / THỎ (v79) ---------------- */
  function rig(T) { const root = new T.Group(), hop = new T.Group(), body = new T.Group(); root.add(hop); hop.add(body); return { root, hop, body }; }
  function eyePair(T, body, x, y, z, ry, r = .07) {
    const white = new T.MeshBasicMaterial({ color: 0xffffff }), eyeM = new T.MeshPhysicalMaterial({ color: 0x111111, roughness: .05, clearcoat: 1 });
    return [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * x, y, z); g.rotation.y = s * ry; body.add(g); const e = new T.Mesh(new T.SphereGeometry(r, 16, 12), eyeM); e.scale.set(.85, 1.15, .6); g.add(e); const hl = new T.Mesh(new T.SphereGeometry(r * .3, 8, 6), white); hl.position.set(r * .3, r * .45, r * .5); g.add(hl); return g; });
  }
  function buildChicken(T, o = {}) {
    const { root, hop, body } = rig(T);
    const feather = new T.MeshPhysicalMaterial({ color: o.tone === 'brown' ? 0xc8783c : o.tone === 'gold' ? 0xf2c45a : 0xfbf8f1, roughness: .8, sheen: .8, sheenColor: new T.Color(0xffffff) });
    const red = new T.MeshPhysicalMaterial({ color: 0xe8333a, roughness: .45, clearcoat: .3 }), orange = new T.MeshStandardMaterial({ color: 0xf5a524, roughness: .5 });
    const m = (g, mat, p = body) => { const x = new T.Mesh(g, mat); x.castShadow = true; p.add(x); return x; };
    const b = m(new T.SphereGeometry(.62, 28, 20), feather); b.scale.set(.9, .85, 1.1); b.position.y = 1.0;
    const neck = m(new T.SphereGeometry(.36, 22, 16), feather); neck.position.set(0, 1.5, .45);
    const head = m(new T.SphereGeometry(.3, 22, 16), feather); head.position.set(0, 1.82, .55);
    [[0, 2.12, .55, .11], [0, 2.1, .4, .09], [0, 2.08, .68, .08]].forEach(([x, y, z, r]) => m(new T.SphereGeometry(r, 12, 10), red).position.set(x, y, z));
    const beak = m(new T.ConeGeometry(.09, .22, 12), orange); beak.rotation.x = Math.PI / 2; beak.position.set(0, 1.8, .9);
    const wat = m(new T.SphereGeometry(.07, 10, 8), red); wat.scale.set(1, 1.5, .8); wat.position.set(0, 1.64, .82);
    const eyes = eyePair(T, body, .18, 1.88, .78, .5, .06);
    const tail = new T.Group(); tail.position.set(0, 1.25, -.6); body.add(tail);
    for (let i = -1; i <= 1; i++) { const f = m(new T.ConeGeometry(.12, .55, 10), feather, tail); f.position.set(i * .12, .25, -.05); f.rotation.set(-.6, 0, i * .35); }
    const arms = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .5, 1.12, 0); body.add(p); const w = m(new T.SphereGeometry(.34, 18, 12), feather, p); w.scale.set(.32, .75, 1.05); w.position.set(s * .06, -.1, -.05); return p; });
    const legs = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .22, .5, .05); body.add(p); const l = m(new T.CylinderGeometry(.04, .04, .48, 8), orange, p); l.position.y = -.24; [-.35, 0, .35].forEach(a => { const t = m(new T.CylinderGeometry(.025, .02, .2, 6), orange, p); t.rotation.x = Math.PI / 2; t.rotation.y = a; t.position.set(Math.sin(a) * .08, -.48, Math.cos(a) * .08); }); return p; });
    return { kind: 'chicken', root, hop, body, ears: [], arms, legs, tail, eyes, hang: null, nostrils: [], earBase: 0 };
  }
  function buildCow(T, o = {}) {
    const { root, hop, body } = rig(T);
    const tex = canvasTex(T, 256, 256, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = o.tone === 'brown' ? '#7a4a2a' : '#1d1b1c'; const r2 = rng(o.seed || 5); for (let i = 0; i < 9; i++) { c.beginPath(); const x = r2() * w, y = r2() * h, rr = 14 + r2() * 30; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, q = rr * (.7 + r2() * .5); k ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); } });
    const hide = new T.MeshStandardMaterial({ map: tex, roughness: .7 }), pink = new T.MeshStandardMaterial({ color: 0xf2a7b0, roughness: .5 }), dark = new T.MeshStandardMaterial({ color: 0x2a2526, roughness: .6 }), horn = new T.MeshStandardMaterial({ color: 0xf1e6cf, roughness: .4 });
    const m = (g, mat, p = body) => { const x = new T.Mesh(g, mat); x.castShadow = true; x.receiveShadow = true; p.add(x); return x; };
    const torso = m(new T.CapsuleGeometry(.62, 1.15, 10, 24), hide); torso.rotation.x = Math.PI / 2; torso.position.y = 1.35;
    const head = m(new T.SphereGeometry(.45, 24, 18), hide); head.scale.set(.9, .95, 1.15); head.position.set(0, 1.85, 1.2);
    const muz = m(new T.SphereGeometry(.34, 22, 16), pink); muz.scale.set(1.1, .78, .8); muz.position.set(0, 1.62, 1.58);
    const nostrils = [-1, 1].map(s => { const n = m(new T.SphereGeometry(.05, 8, 6), dark); n.position.set(s * .12, 1.66, 1.84); return n; });
    [-1, 1].forEach(s => { const h = m(new T.ConeGeometry(.06, .3, 10), horn); h.position.set(s * .27, 2.27, 1.1); h.rotation.z = -s * .6; });
    const eyes = eyePair(T, body, .28, 1.98, 1.5, .45, .07);
    const ears = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .4, 2.0, 1.05); body.add(p); const e = m(new T.SphereGeometry(.18, 14, 10), hide, p); e.scale.set(1.6, .5, .8); e.position.x = s * .2; return p; });
    const udder = m(new T.SphereGeometry(.26, 16, 12), pink); udder.position.set(0, .82, -.35);
    const bell = m(new T.CylinderGeometry(.08, .14, .2, 14), new T.MeshStandardMaterial({ color: 0xf2b822, metalness: .6, roughness: .25 })); bell.position.set(0, 1.42, 1.32);
    const legs = [[-.38, .7], [.38, .7], [-.38, -.7], [.38, -.7]].map(([x, z]) => { const p = new T.Group(); p.position.set(x, .9, z); body.add(p); const l = m(new T.CylinderGeometry(.13, .11, .82, 12), hide, p); l.position.y = -.42; const hf = m(new T.CylinderGeometry(.12, .13, .12, 12), dark, p); hf.position.y = -.84; return p; });
    const tail = new T.Group(); tail.position.set(0, 1.6, -1.2); body.add(tail); const tl = m(new T.CylinderGeometry(.03, .03, .8, 6), hide, tail); tl.position.y = -.4; const tuft = m(new T.SphereGeometry(.09, 10, 8), dark, tail); tuft.position.y = -.82;
    return { kind: 'cow', root, hop, body, ears, arms: [], legs, tail, eyes, hang: null, nostrils, earBase: .9 };
  }
  function buildRabbit(T, o = {}) {
    const { root, hop, body } = rig(T);
    const fur = new T.MeshPhysicalMaterial({ color: o.tone === 'brown' ? 0xb88a64 : o.tone === 'grey' ? 0xb9b6b4 : 0xfdfbf8, roughness: .85, sheen: 1, sheenColor: new T.Color(0xffffff) });
    const pink = new T.MeshStandardMaterial({ color: 0xf6a8b8, roughness: .5 });
    const m = (g, mat, p = body) => { const x = new T.Mesh(g, mat); x.castShadow = true; p.add(x); return x; };
    const b = m(new T.SphereGeometry(.6, 26, 20), fur); b.scale.set(.85, .85, 1.1); b.position.y = .75;
    const head = m(new T.SphereGeometry(.42, 24, 18), fur); head.position.set(0, 1.35, .55);
    [-1, 1].forEach(s => { const ch = m(new T.SphereGeometry(.2, 14, 10), fur); ch.position.set(s * .15, 1.22, .82); });
    const nose = m(new T.SphereGeometry(.06, 10, 8), pink); nose.position.set(0, 1.32, .96);
    const eyes = eyePair(T, body, .2, 1.45, .88, .5, .075);
    const ears = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .17, 1.68, .45); body.add(p); const e = m(new T.CapsuleGeometry(.1, .62, 6, 12), fur, p); e.position.y = .4; e.scale.z = .5; const inn = m(new T.CapsuleGeometry(.055, .5, 6, 10), pink, p); inn.position.set(0, .4, .04); inn.scale.z = .3; return p; });
    const legs = [[-.25, .4, .12], [.25, .4, .12], [-.32, -.35, .2], [.32, -.35, .2]].map(([x, z, r]) => { const p = new T.Group(); p.position.set(x, .35, z); body.add(p); const l = m(new T.SphereGeometry(r, 12, 10), fur, p); l.scale.set(.8, .9, 1.6); l.position.set(0, -.18, .08); return p; });
    const tail = new T.Group(); tail.position.set(0, .8, -.65); body.add(tail); m(new T.IcosahedronGeometry(.16, 2), fur, tail);
    return { kind: 'rabbit', root, hop, body, ears, arms: [], legs, tail, eyes, hang: null, nostrils: [nose], earBase: .1 };
  }

  /* ---------------- KHU VƯỜN ---------------- */
  function buildGarden(T, scene, rand, opt) {
    const g = new T.Group(); scene.add(g);
    const R = 5.4, obstacles = [], lights = [];
    const grassTex = canvasTex(T, 512, 512, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .55); gr.addColorStop(0, '#7cc95a'); gr.addColorStop(1, '#4d9a3c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 100 + Math.random() * 90; c.fillStyle = `rgba(${40 + Math.random() * 50},${v + 40},${30 + Math.random() * 30},.3)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 4); } });
    const top = new T.Mesh(new T.CircleGeometry(R, 96), new T.MeshStandardMaterial({ map: grassTex, roughness: .95 })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; g.add(top);
    const soilTex = canvasTex(T, 512, 128, (c, w, h) => { c.fillStyle = '#7a5236'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${60 + Math.random() * 60},${40 + Math.random() * 30},${25 + Math.random() * 20},.6)`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 7); c.fill(); } c.fillStyle = '#4f9a3a'; c.fillRect(0, 0, w, 12); });
    soilTex.wrapS = T.RepeatWrapping; soilTex.repeat.set(5, 1);
    const side = new T.Mesh(new T.CylinderGeometry(R, R * .9, .75, 96, 1, true), new T.MeshStandardMaterial({ map: soilTex, roughness: 1 })); side.position.y = -.375; g.add(side);
    const under = new T.Mesh(new T.ConeGeometry(R * .9, 1.9, 48, 3, true), new T.MeshStandardMaterial({ color: 0x5b3d2a, roughness: 1, flatShading: true }));
    { const p = under.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < .9) { const k = 1 + (rand() - .5) * .18; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } under.geometry.computeVertexNormals(); }
    under.rotation.x = Math.PI; under.position.y = -1.7; g.add(under);
    // ao sen
    const pond = { x: -2.15, z: 1.25, r: 1.15 }; obstacles.push({ x: pond.x, z: pond.z, r: pond.r + .35 });
    const bed = new T.Mesh(new T.CircleGeometry(pond.r + .05, 48), new T.MeshStandardMaterial({ color: 0x1d4a4f, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.set(pond.x, .006, pond.z); g.add(bed);
    const water = new T.Mesh(new T.CircleGeometry(pond.r, 64), new T.MeshPhysicalMaterial({ color: 0x3fb4c8, roughness: .04, metalness: .1, clearcoat: 1, transparent: true, opacity: .72, depthWrite: false })); water.rotation.x = -Math.PI / 2; water.position.set(pond.x, .035, pond.z); water.renderOrder = 2; g.add(water);
    const stones = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; stones.push({ geo: new T.DodecahedronGeometry(.11 + rand() * .06, 0), m: M4(T, pond.x + Math.cos(a) * (pond.r + .06), .03, pond.z + Math.sin(a) * (pond.r + .06), rand(), rand(), rand(), 1, .55, 1), c: new T.Color(0x9a948c).offsetHSL(0, 0, (rand() - .5) * .1) }); }
    // lối đá
    for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(.4, 2.2, t) + Math.sin(t * 5) * .35, z = lerp(4.6, -1.6, t); stones.push({ geo: new T.CylinderGeometry(.26, .28, .06, 10), m: M4(T, x, .02, z, 0, rand() * 3, 0, 1, 1, .8 + rand() * .3), c: new T.Color(0xc9c2b6).offsetHSL(0, 0, (rand() - .5) * .08) }); }
    const stoneMesh = new T.Mesh(merge(T, stones), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true })); stoneMesh.receiveShadow = true; stoneMesh.castShadow = true; g.add(stoneMesh);
    const padM = new T.MeshStandardMaterial({ color: 0x3f9a45, roughness: .5, side: T.DoubleSide });
    [[.35, .2, .3], [-.45, -.35, .22], [.2, -.55, .18]].forEach(([dx, dz, r], i) => { const p = new T.Mesh(new T.CircleGeometry(r, 28, i, Math.PI * 2 - .4), padM); p.rotation.x = -Math.PI / 2; p.position.set(pond.x + dx, .04, pond.z + dz); p.renderOrder = 3; g.add(p); });
    const lotusL = []; for (let i = 0; i < 10; i++) lotusL.push({ geo: new T.SphereGeometry(.09, 10, 8), m: M4(T, pond.x + .35 + Math.cos(i * .63) * .07, .1, pond.z + .2 + Math.sin(i * .63) * .07, i % 2 ? .6 : 1, i * .63, 0, .55, 1.4, .55), c: new T.Color().setHSL(.94, .75, i % 2 ? .82 : .72) });
    g.add(new T.Mesh(merge(T, lotusL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })));
    // chuồng gỗ đỏ + rơm
    const barn = new T.Group(); barn.position.set(2.75, 0, -2.55); barn.rotation.y = -.75; g.add(barn); obstacles.push({ x: 2.75, z: -2.55, r: 1.35 });
    const wallM = new T.MeshStandardMaterial({ color: 0xd2493f, roughness: .7 }), trimM = new T.MeshStandardMaterial({ color: 0xfaf3e6, roughness: .6 }), roofM = new T.MeshStandardMaterial({ color: 0x6b3a2c, roughness: .8 });
    const wall = new T.Mesh(new T.BoxGeometry(1.7, 1.1, 1.3), wallM); wall.position.y = .55; wall.castShadow = wall.receiveShadow = true; barn.add(wall);
    const rs = new T.Shape(); rs.moveTo(-1, 0); rs.lineTo(0, .75); rs.lineTo(1, 0); rs.lineTo(-1, 0);
    const roof = new T.Mesh(new T.ExtrudeGeometry(rs, { depth: 1.5, bevelEnabled: false }), roofM); roof.position.set(0, 1.08, -.75); roof.castShadow = true; barn.add(roof);
    const door = new T.Mesh(new T.BoxGeometry(.62, .78, .04), new T.MeshStandardMaterial({ color: 0xa8322c, roughness: .7 })); door.position.set(0, .4, .67); barn.add(door);
    [-1, 1].forEach(s => { const x = new T.Mesh(new T.BoxGeometry(.05, .95, .03), trimM); x.position.set(0, .4, .7); x.rotation.z = s * .66; barn.add(x); });
    const frame = new T.Mesh(new T.BoxGeometry(.72, .06, .05), trimM); frame.position.set(0, .82, .69); barn.add(frame);
    const winM = new T.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 0 }); const win = new T.Mesh(new T.CircleGeometry(.16, 24), winM); win.position.set(0, 1.36, .67); barn.add(win); lights.push({ mat: winM, k: 1.6 });
    const hayTex = canvasTex(T, 128, 64, (c, w, h) => { c.fillStyle = '#e8c35a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,110,30,.5)'; for (let i = 0; i < 60; i++) { c.beginPath(); const x = Math.random() * w; c.moveTo(x, 0); c.lineTo(x + (Math.random() - .5) * 10, h); c.stroke(); } });
    const hay = new T.Mesh(new T.CylinderGeometry(.42, .42, .7, 28), new T.MeshStandardMaterial({ map: hayTex, roughness: .9 })); hay.rotation.z = Math.PI / 2; hay.position.set(1.4, .42, -3.4); hay.castShadow = true; g.add(hay); obstacles.push({ x: 1.4, z: -3.4, r: .7 });
    // cây
    const trees = [];
    const tree = (x, z, h, col, sc = 1, blossom = false) => {
      obstacles.push({ x, z, r: .55 * sc });
      const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(sc); g.add(t);
      const tr = new T.Mesh(new T.CylinderGeometry(.13, .22, h, 10), new T.MeshStandardMaterial({ color: 0x7a5236, roughness: .9 })); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
      const parts = []; for (let i = 0; i < 8; i++) parts.push({ geo: new T.IcosahedronGeometry(.5 + rand() * .3, 1), m: M4(T, (rand() - .5) * 1.0, h + (rand() - .1) * .7, (rand() - .5) * 1.0), c: new T.Color(col).offsetHSL((rand() - .5) * .02, 0, (rand() - .5) * .1) });
      if (!blossom) for (let i = 0; i < 6; i++) { const a = rand() * 6.28; parts.push({ geo: new T.SphereGeometry(.09, 10, 8), m: M4(T, Math.cos(a) * .75, h - .1 + rand() * .6, Math.sin(a) * .75), c: 0xe23b3b }); }
      const can = new T.Mesh(merge(T, parts), new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, flatShading: true })); can.castShadow = true; t.add(can);
      trees.push({ t, ph: rand() * 6 }); return t;
    };
    tree(-3.6, -1.6, 1.4, 0x56a844, 1); tree(-1.2, -3.8, 1.6, 0x4a9a3d, 1.1); tree(3.9, .9, 1.2, 0x6ab64c, .9); tree(-4.1, 2.9, 1.0, 0x5aa646, .75);
    tree(.9, -4.0, 1.5, 0xffb3cf, 1.05, true);
    // cánh hoa anh đào rơi
    const petN = 40, petP = new Float32Array(petN * 3); for (let i = 0; i < petN; i++) { petP[i * 3] = .9 + (rand() - .5) * 2.5; petP[i * 3 + 1] = rand() * 2.8; petP[i * 3 + 2] = -4 + (rand() - .5) * 2.5; }
    const petG = new T.BufferGeometry(); petG.setAttribute('position', new T.BufferAttribute(petP, 3));
    const petTex = canvasTex(T, 32, 32, c => { c.fillStyle = '#ffc2d8'; c.beginPath(); c.ellipse(16, 16, 12, 7, .6, 0, 7); c.fill(); });
    g.add(new T.Points(petG, new T.PointsMaterial({ size: .12, map: petTex, transparent: true, depthWrite: false, alphaTest: .2 })));
    // luống tulip
    const tulipCols = [0xff5c8a, 0xffd23f, 0xff8a3d, 0xb48cff, 0xffffff, 0xff3b5c];
    const stemG = new T.CylinderGeometry(.012, .012, .32, 5); stemG.translate(0, .16, 0);
    const cupG = new T.CylinderGeometry(.075, .04, .13, 7, 1, false); cupG.translate(0, .37, 0);
    const TN = 150, stemsI = new T.InstancedMesh(stemG, new T.MeshStandardMaterial({ color: 0x3f9a35 }), TN), cupsI = new T.InstancedMesh(cupG, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .45 }), TN);
    const m = new T.Matrix4(), col = new T.Color(); let ti = 0;
    const placeOK = (x, z, pad = 0) => obstacles.every(o => Math.hypot(x - o.x, z - o.z) > o.r + pad);
    for (let k = 0; k < 1200 && ti < TN; k++) { const a = rand() * Math.PI * 2, d = R - .35 - rand() * .55; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (!placeOK(x, z, .1)) continue; if (z > 3.4 && Math.abs(x - .8) < .9) continue; m.compose(new T.Vector3(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler((rand() - .5) * .25, rand() * 6, (rand() - .5) * .25)), new T.Vector3(1, .8 + rand() * .5, 1)); stemsI.setMatrixAt(ti, m); cupsI.setMatrixAt(ti, m); cupsI.setColorAt(ti, col.setHex(tulipCols[Math.floor(rand() * tulipCols.length)])); ti++; }
    stemsI.count = cupsI.count = ti; cupsI.castShadow = true; g.add(stemsI, cupsI);
    // cỏ
    const blade = new T.PlaneGeometry(.05, .3, 1, 3); blade.translate(0, .15, 0);
    { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / .3)); p.setZ(i, (y / .3) ** 2 * .06); } blade.computeVertexNormals(); }
    const GN = opt.lite ? 1400 : 2400, grass = new T.InstancedMesh(blade, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide }), GN); let gi = 0;
    for (let k = 0; k < GN * 3 && gi < GN; k++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (R - .1); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (!placeOK(x, z, -.25)) continue; if (Math.hypot(x - pond.x, z - pond.z) < pond.r + .1) continue; m.compose(new T.Vector3(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler((rand() - .5) * .4, rand() * 6.28, (rand() - .5) * .4)), new T.Vector3(1, .6 + rand() * .9, 1).multiplyScalar(.7 + rand() * .5)); grass.setMatrixAt(gi, m); grass.setColorAt(gi, col.setHSL(.26 + rand() * .07, .55, .3 + rand() * .16)); gi++; }
    grass.count = gi; grass.receiveShadow = true; g.add(grass);
    // nấm đỏ chấm trắng
    const mushL = []; [[-3.3, .2], [-.4, -2.7], [3.3, 2.4], [-2.6, 3.6], [4.3, -1.2]].forEach(([x, z]) => { for (let k = 0; k < 2; k++) { const dx = k * .22, sc = 1 - k * .35; mushL.push({ geo: new T.CylinderGeometry(.05, .065, .2, 10), m: M4(T, x + dx, .1 * sc, z, 0, 0, 0, sc), c: 0xf7efe0 }); mushL.push({ geo: new T.SphereGeometry(.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m: M4(T, x + dx, .19 * sc, z, 0, 0, 0, sc, sc * .8, sc), c: 0xe8433a }); for (let d = 0; d < 4; d++) { const a = d * 1.6 + k; mushL.push({ geo: new T.SphereGeometry(.025, 6, 4), m: M4(T, x + dx + Math.cos(a) * .09 * sc, (.19 + .1) * sc, z + Math.sin(a) * .09 * sc, 0, 0, 0, sc), c: 0xffffff }); } } });
    const mush = new T.Mesh(merge(T, mushL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); mush.castShadow = true; g.add(mush);
    // hàng rào trắng
    const fenceL = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * .62 + i / 26 * Math.PI * .95, r = R - .18; fenceL.push({ geo: new T.BoxGeometry(.11, .62, .06), m: M4(T, Math.cos(a) * r, .31, Math.sin(a) * r, 0, -a, 0), c: 0xf7f3ea }); }
    const fence = new T.Mesh(merge(T, fenceL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); fence.castShadow = true; g.add(fence);
    for (const y of [.18, .46]) { const rg = new T.TorusGeometry(R - .2, .025, 5, 80, Math.PI * .95); rg.rotateZ(Math.PI * .62); const rail = new T.Mesh(rg, new T.MeshStandardMaterial({ color: 0xf7f3ea, roughness: .6 })); rail.rotation.x = Math.PI / 2; rail.position.y = y; g.add(rail); }
    // đèn lồng + dây đèn (sáng ban đêm)
    const glowTex = canvasTex(T, 64, 64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,180,1)'); gr.addColorStop(.3, 'rgba(255,200,110,.55)'); gr.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    const halos = [];
    const bulbM = new T.MeshStandardMaterial({ color: 0xfff2cc, emissive: 0xffc86b, emissiveIntensity: 0 }); lights.push({ mat: bulbM, k: 2.4 });
    const postM = new T.MeshStandardMaterial({ color: 0x2f3440, roughness: .5, metalness: .4 });
    const halo = (p, s) => { const h = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); h.position.copy(p); h.scale.setScalar(s); g.add(h); halos.push(h); };
    [[1.3, 3.6], [2.7, .4], [-.9, 1.9], [-3.4, -.4], [.3, -2.4]].forEach(([x, z]) => { const p = new T.Mesh(new T.CylinderGeometry(.035, .05, 1.1, 8), postM); p.position.set(x, .55, z); p.castShadow = true; g.add(p); const b = new T.Mesh(new T.SphereGeometry(.11, 14, 10), bulbM); b.position.set(x, 1.15, z); g.add(b); const cp = new T.Mesh(new T.ConeGeometry(.14, .1, 12), postM); cp.position.set(x, 1.28, z); g.add(cp); halo(b.position, 1.1); });
    const strA = new T.Vector3(-3.6, 1.9, -1.6), strB = new T.Vector3(-1.2, 2.2, -3.8);
    for (let i = 1; i < 12; i++) { const t = i / 12; const p = strA.clone().lerp(strB, t); p.y -= Math.sin(t * Math.PI) * .45; const b = new T.Mesh(new T.SphereGeometry(.045, 8, 6), bulbM); b.position.copy(p); g.add(b); halo(p, .45); }
    // v79: hướng dương + bướm bay (nông trại)
    const flutter = [];
    if (opt.crops) {
      const sfL = [];
      for (let i = 0; i < 14; i++) {
        const a = -.75 + i * .14, r = R - .55 - (i % 2) * .3, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!placeOK(x, z, .05)) continue;
        const h = .9 + rand() * .45, face = Math.atan2(x, z);
        sfL.push({ geo: new T.CylinderGeometry(.025, .035, h, 6), m: M4(T, x, h / 2, z), c: 0x4f9a35 });
        sfL.push({ geo: new T.SphereGeometry(.09, 8, 6), m: M4(T, x + .08, h * .55, z, 0, face, .6, 1, .35, 1), c: 0x5fae3f });
        const hm = M4(T, x, h, z, Math.PI / 2 - .35, face, 0);
        sfL.push({ geo: new T.CylinderGeometry(.11, .11, .05, 16), m: hm, c: 0x5a3416 });
        for (let k = 0; k < 12; k++) { const pa = k / 12 * Math.PI * 2; const pm = hm.clone().multiply(M4(T, Math.cos(pa) * .19, .01, Math.sin(pa) * .19, 0, -pa, 0, .09, .03, .2)); sfL.push({ geo: new T.SphereGeometry(1, 8, 6), m: pm, c: k % 2 ? 0xffc21a : 0xffd84a }); }
      }
      const sf = new T.Mesh(merge(T, sfL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); sf.castShadow = true; g.add(sf);
      // luống bắp cải
      const cab = []; for (let i = 0; i < 12; i++) { const x = -1.2 + (i % 6) * .38, z = 3.3 + Math.floor(i / 6) * .42; if (!placeOK(x, z, 0)) continue; cab.push({ geo: new T.IcosahedronGeometry(.17, 1), m: M4(T, x, .14, z, rand(), rand(), 0, 1, .8, 1), c: new T.Color(0x7fc24f).offsetHSL(0, 0, (rand() - .5) * .1) }); }
      if (cab.length) { const cm = new T.Mesh(merge(T, cab), new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, flatShading: true })); cm.castShadow = true; g.add(cm); }
      const wingG = new T.CircleGeometry(.09, 12); wingG.scale(1, 1.3, 1);
      [0xffa53d, 0x7ab8ff, 0xff7fb0, 0xfff07a, 0xb48cff].forEach((c, i) => {
        const b = new T.Group(); const wm = new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: .4, emissive: c, emissiveIntensity: .15 });
        const ws = [-1, 1].map(s => { const p = new T.Group(); b.add(p); const w = new T.Mesh(wingG, wm); w.position.x = s * .09; w.rotation.x = -Math.PI / 2; p.add(w); return p; });
        const bd = new T.Mesh(new T.CapsuleGeometry(.015, .1, 4, 6), new T.MeshStandardMaterial({ color: 0x222222 })); bd.rotation.x = Math.PI / 2; b.add(bd);
        g.add(b); flutter.push({ b, ws, ph: i * 1.3, r: 1.5 + i * .6, h: .7 + (i % 3) * .35 });
      });
    }
    // mây (ban ngày)
    const clouds = new T.Group(); g.add(clouds);
    const cloudM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    for (let k = 0; k < 3; k++) { const cl = []; for (let i = 0; i < 6; i++) cl.push({ geo: new T.IcosahedronGeometry(.45 + rand() * .3, 1), m: M4(T, (i - 2.5) * .45, (rand() - .5) * .25, (rand() - .5) * .4), c: 0xffffff }); const cm = new T.Mesh(merge(T, cl), cloudM); const a = k * 2.1; cm.userData.a = a; cm.userData.r = 5.5 + k * .3; cm.position.set(Math.cos(a) * cm.userData.r, 4.2 + k * .4, Math.sin(a) * cm.userData.r); clouds.add(cm); }
    // đom đóm (đêm) / phấn hoa (ngày)
    const fn = 60, fp = new Float32Array(fn * 3); for (let i = 0; i < fn; i++) { fp[i * 3] = (rand() - .5) * 10; fp[i * 3 + 1] = .3 + rand() * 3; fp[i * 3 + 2] = (rand() - .5) * 10; }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3));
    const flyM = new T.PointsMaterial({ size: .16, map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); g.add(new T.Points(fg, flyM));
    return {
      R, obstacles, pond,
      setNight(night) {
        lights.forEach(l => { l.mat.emissiveIntensity = night ? l.k : 0; });
        halos.forEach(h => { h.material.opacity = night ? .95 : 0; });
        clouds.visible = !night; flyM.opacity = night ? 1 : .45; flyM.size = night ? .18 : .1;
      },
      update(t, dt) {
        trees.forEach(tr => { tr.t.rotation.z = Math.sin(t * .8 + tr.ph) * .012; });
        const pp = petG.attributes.position; for (let i = 0; i < petN; i++) { let y = pp.getY(i) - dt * .25; if (y < .02) y = 2.6; pp.setY(i, y); pp.setX(i, pp.getX(i) + Math.sin(t + i) * dt * .15); } pp.needsUpdate = true;
        const f = fg.attributes.position; for (let i = 0; i < fn; i++) { f.setY(i, f.getY(i) + Math.sin(t * .8 + i) * .002); f.setX(i, f.getX(i) + Math.cos(t * .5 + i * 2) * .0015); } f.needsUpdate = true;
        flutter.forEach(f => { const a = t * .35 + f.ph; f.b.position.set(Math.cos(a) * f.r, f.h + Math.sin(t * 1.7 + f.ph) * .25, Math.sin(a * 1.3) * f.r * .8); f.b.rotation.y = -a + Math.PI; const fl = Math.sin(t * 22 + f.ph) * .9; f.ws[0].rotation.z = fl; f.ws[1].rotation.z = -fl; });
        clouds.children.forEach(c => { c.userData.a += dt * .02; c.position.x = Math.cos(c.userData.a) * c.userData.r; c.position.z = Math.sin(c.userData.a) * c.userData.r; });
      }
    };
  }
  function makeFood(T, kind) {
    const f = new T.Group();
    if (kind === 'apple') {
      const a = new T.Mesh(new T.SphereGeometry(.17, 20, 16), new T.MeshPhysicalMaterial({ color: 0xe0313a, roughness: .28, clearcoat: .7 })); a.scale.y = .9; a.position.y = .16; a.castShadow = true; f.add(a);
      const lf = new T.Mesh(new T.SphereGeometry(.05, 10, 6), new T.MeshStandardMaterial({ color: 0x4caf3a })); lf.scale.set(1.6, .3, .8); lf.position.set(.06, .34, 0); f.add(lf);
    } else {
      const c = new T.Mesh(new T.ConeGeometry(.09, .5, 14), new T.MeshStandardMaterial({ color: 0xf07c1e, roughness: .5 })); c.rotation.z = Math.PI / 2; c.position.y = .09; c.castShadow = true; f.add(c);
      for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.ConeGeometry(.03, .22, 5), new T.MeshStandardMaterial({ color: 0x3f9a35 })); l.rotation.z = Math.PI / 2 + (k - 1) * .4; l.position.set(-.32, .1 + (k - 1) * .04, 0); f.add(l); }
    }
    return f;
  }

  /* ---------------- DỰNG CẢNH ---------------- */
  const HERDS = {
    login: [{ style: 'grad', scale: 1 }, { tone: 'spotted', scale: .55 }, { tone: 'light', bow: true, scale: .5 }],
    hero: [{ style: 'scholar', scale: 1.05 }, { style: 'grad', scale: .9 }, { tone: 'spotted', scale: .55 }, { tone: 'brown', scale: .6 }, { tone: 'light', bow: true, scale: .5 }, { tone: 'pink', scale: .45 }],
    pig: [{ style: 'grad', scale: 1 }, { style: 'scholar', scale: .9 }, { tone: 'spotted', scale: .55 }, { tone: 'brown', scale: .55 }, { tone: 'light', bow: true, scale: .5 }],
    mix: [{ animal: 'pig', style: 'scholar', scale: 1 }, { animal: 'cow', scale: .95 }, { animal: 'sheep', tone: 'white', scale: .8 }, { animal: 'sheep', tone: 'black', scale: .55 }, { animal: 'chicken', scale: .5 }, { animal: 'chicken', tone: 'brown', scale: .45 }, { animal: 'chicken', tone: 'gold', scale: .4 }, { animal: 'rabbit', scale: .55 }, { animal: 'rabbit', tone: 'brown', scale: .5 }, { animal: 'pig', tone: 'spotted', scale: .55 }, { animal: 'pig', tone: 'light', bow: true, scale: .5 }],
    sheep: [{ tone: 'white', grad: true, scale: 1 }, { tone: 'cream', bell: true, scale: .9 }, { tone: 'black', scale: .85 }, { tone: 'white', scale: .55 }, { tone: 'grey', scale: .6 }, { tone: 'white', bell: true, scale: .5 }]
  };
  async function mount(host, opts = {}) {
    const T = await loadThree();
    const animal = opts.animal || 'pig';
    const canvas = document.createElement('canvas'); canvas.className = 'stfarm-canvas'; canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', (opts.preset === 'mix' ? 'Nông trại 3D có heo, bò, cừu, gà và thỏ' : animal === 'sheep' ? 'Khu vườn 3D có đàn cừu' : 'Khu vườn 3D có đàn heo StudyT') + '. Kéo để xoay 360°, bấm vào con vật để nó nhảy và kêu.');
    host.append(canvas);
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opts.lite ? 1.5 : 1.75));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 120);
    const hemi = new T.HemisphereLight(0xe8f4ff, 0x5a7a3a, 1.1); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, 2.6); sun.position.set(6, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(opts.lite ? 1024 : 2048, opts.lite ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 35 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun);
    const rim = new T.DirectionalLight(0xbcd8ff, 1.1); rim.position.set(-7, 5, -6); scene.add(rim);
    const glowL = new T.PointLight(0xffb45a, 0, 9, 1.6); glowL.position.set(0, 2.2, 0); scene.add(glowL);
    const rand = rng(opts.seed || 2078);
    const garden = buildGarden(T, scene, rand, opts);
    function applyTheme() {
      const night = opts.night != null ? opts.night : isDark();
      garden.setNight(night);
      hemi.color.set(night ? 0xdcdcff : 0xe8f4ff); hemi.groundColor.set(night ? 0x2c3a30 : 0x5a7a3a); hemi.intensity = night ? .95 : 1.15;
      sun.color.set(night ? 0xeef0ff : 0xfff0d8); sun.intensity = night ? 1.6 : 2.7;
      rim.color.set(night ? 0x9ab4ff : 0xbcd8ff); rim.intensity = night ? 1.2 : 1;
      glowL.intensity = night ? 9 : 0; renderer.toneMappingExposure = night ? 1.25 : 1.08;
      host.classList.toggle('stfarm-night', night); host.classList.toggle('stfarm-day', !night);
    }
    applyTheme();
    const themeObs = opts.night == null ? new MutationObserver(applyTheme) : null; if (themeObs) themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const t0 = performance.now(); const now = () => (performance.now() - t0) / 1000;
    // đàn con vật
    const herdDef = opts.herd || HERDS[opts.preset || animal] || HERDS.pig;
    const spot = (pad = .5) => { for (let k = 0; k < 60; k++) { const a = rand() * 6.28, d = .6 + rand() * (garden.R - 1.6); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (garden.obstacles.every(o => Math.hypot(x - o.x, z - o.z) > o.r + pad)) return [x, z]; } return [0, 0]; };
    const herd = herdDef.map((d, i) => {
      const kind = d.animal || animal, model = ({ sheep: buildSheep, chicken: buildChicken, cow: buildCow, rabbit: buildRabbit }[kind] || buildPig)(T, { ...d, seed: 11 + i * 7 });
      const size = (d.scale || 1) * .72; model.root.scale.setScalar(size);
      const [x, z] = i === 0 ? [0, .9] : spot(.6);
      scene.add(model.root);
      return { model, d, size, pos: new T.Vector3(x, 0, z), yaw: i === 0 ? .2 : rand() * 6.28, mode: 'idle', until: 1 + rand() * 3, target: null, food: null, jumps: 0, jt: 0, walkStart: 0, blink: 2 + rand() * 3, ph: rand() * 6 };
    });
    const foods = [];
    if (herdDef.some(d => (d.animal || animal) === 'pig')) for (let i = 0; i < 5; i++) { const f = makeFood(T, i % 2 ? 'carrot' : 'apple'); const [x, z] = spot(.4); f.position.set(x, 0, z); f.rotation.y = rand() * 6.28; scene.add(f); foods.push({ g: f, left: 1, back: 0, busy: false }); }

    // máy quay + thao tác
    let yaw = opts.yaw != null ? opts.yaw : .35, pitch = opts.pitch || .32, vy = 0, lastInput = -9, zoom = 1;
    const ptr = { id: null, x: 0, y: 0, moved: 0 };
    canvas.addEventListener('pointerdown', e => { ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = 0; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas.classList.add('grab'); lastInput = now(); audio(); });
    canvas.addEventListener('pointermove', e => { if (ptr.id !== e.pointerId) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved += Math.abs(dx) + Math.abs(dy); vy = -dx * .009; yaw += vy; pitch = clamp(pitch + dy * .005, .08, .95); lastInput = now(); });
    const up = e => { if (ptr.id !== e.pointerId) return; ptr.id = null; canvas.classList.remove('grab'); if (ptr.moved < 7) poke(e); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { ptr.id = null; canvas.classList.remove('grab'); });
    canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { yaw -= .2; lastInput = now(); } else if (e.key === 'ArrowRight') { yaw += .2; lastInput = now(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cheer(herd[Math.floor(Math.random() * herd.length)]); } });
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    function poke(e) {
      const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam);
      let best = null, bd = 1e9; herd.forEach(a => { const h = ray.intersectObject(a.model.root, true); if (h.length && h[0].distance < bd) { bd = h[0].distance; best = a; } });
      if (best) cheer(best);
    }
    function cheer(a) { if (a.food) a.food.busy = false; a.food = null; a.mode = 'jump'; a.jumps = 3; a.jt = 0; const p = 1.35 - a.size * .45; if (opts.sound !== false) ({ sheep: baa, chicken: cluck, cow: moo, rabbit: squeak }[a.model.kind] || oink)(p); loop(); }
    function pickNext(a, t) {
      if (reduced()) { a.mode = 'idle'; a.until = t + 8; return; }
      const r = Math.random(), ready = foods.filter(f => f.left > .05 && !f.back && !f.busy);
      if (a.model.kind === 'pig' && r < .4 && ready.length) { const f = ready[Math.floor(Math.random() * ready.length)]; f.busy = true; a.mode = 'walk'; a.food = f; a.target = f.g.position.clone(); a.walkStart = t; }
      else if (a.model.kind !== 'pig' && r < (a.model.kind === 'rabbit' ? .15 : .35)) { a.mode = 'graze'; a.until = t + 3 + Math.random() * 3; }
      else if (r < (a.model.kind === 'rabbit' ? .75 : a.model.kind === 'cow' ? .45 : .62)) { a.mode = 'jump'; a.jumps = 1 + Math.floor(Math.random() * 3); a.jt = 0; }
      else { const [x, z] = spot(.5); a.mode = 'walk'; a.food = null; a.target = new T.Vector3(x, 0, z); a.walkStart = t; }
    }
    let prev = now(), raf = 0, visible = true, running = true;
    const loop = () => { if (!raf && running && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; prev = now(); loop(); }, { threshold: .01 }); io.observe(canvas);
    let curTY = .9, curFW = 5.6;
    const ro = new ResizeObserver(() => { const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false); cam.aspect = W / H; const sh = typeof opts.shift === 'function' ? opts.shift(W, H) : (opts.shift || 0); if (sh) cam.setViewOffset(W, H, -W * sh, 0, W, H); else cam.clearViewOffset(); curTY = typeof opts.targetY === 'function' ? opts.targetY(W, H) : (opts.targetY != null ? opts.targetY : .9); curFW = typeof opts.frameW === 'function' ? opts.frameW(W, H) : (opts.frameW || 5.6); cam.updateProjectionMatrix(); }); ro.observe(host);
    const tmp = new T.Vector3();
    function stepAnimal(a, t, dt) {
      const mdl = a.model; let tilt = 0, sway = 0, bob = 0, arm = 0, leg = 0, squash = 1, hopY = 0, walking = false;
      if (a.mode === 'idle') { bob = Math.sin(t * 2.2 + a.ph) * .02; arm = Math.sin(t * 1.4 + a.ph) * .08; if (t > a.until) pickNext(a, t); }
      else if (a.mode === 'walk') {
        tmp.copy(a.target).sub(a.pos); tmp.y = 0; const dd = tmp.length();
        a.yaw += angDiff(a.yaw, Math.atan2(tmp.x, tmp.z)) * Math.min(1, dt * 5);
        const stopAt = a.food ? .55 + a.size * .4 : .12;
        if (dd > stopAt) { const sp = (.75 + a.size * .4) * dt; a.pos.x += Math.sin(a.yaw) * sp; a.pos.z += Math.cos(a.yaw) * sp; walking = true; }
        else if (a.food) { a.mode = 'eat'; a.until = t + 3; }
        else { a.mode = 'idle'; a.until = t + 1 + Math.random() * 2.5; }
        if (a.mode === 'walk' && t - a.walkStart > 12) { a.mode = 'idle'; a.until = t + 1; if (a.food) a.food.busy = false; a.food = null; }
        const ph = t * (11 - a.size * 3); leg = Math.sin(ph) * .55; sway = Math.sin(ph) * .07; bob = Math.abs(Math.sin(ph)) * .07; arm = Math.sin(ph) * .25;
      } else if (a.mode === 'eat') {
        const f = a.food, k = 1 - (a.until - t) / 3;
        a.yaw += angDiff(a.yaw, Math.atan2(f.g.position.x - a.pos.x, f.g.position.z - a.pos.z)) * Math.min(1, dt * 6);
        tilt = .42 + Math.max(0, Math.sin(t * 13)) * .08; arm = -.25;
        f.left = Math.max(0, 1 - k); f.g.scale.setScalar(Math.max(.001, f.left));
        if (t > a.until) { f.left = 0; f.g.visible = false; f.back = t + 5 + Math.random() * 5; f.busy = false; a.food = null; a.mode = 'jump'; a.jumps = 2; a.jt = 0; }
      } else if (a.mode === 'graze') {
        tilt = .38 + Math.max(0, Math.sin(t * 9 + a.ph)) * .06; if (t > a.until) { a.mode = 'idle'; a.until = t + 1 + Math.random() * 2; }
      } else if (a.mode === 'jump') {
        a.jt += dt; const per = .58 + a.size * .1, u = a.jt / per;
        if (u >= 1) { a.jumps--; a.jt = 0; if (a.jumps <= 0) { a.mode = 'idle'; a.until = t + 1 + Math.random() * 2.5; } }
        const v = clamp(u);
        if (v < .18) squash = 1 - Math.sin(v / .18 * Math.PI) * .16;
        else { const q = (v - .18) / .82; hopY = Math.sin(q * Math.PI) * (1.1 - a.size * .3); squash = 1 + Math.sin(q * Math.PI) * .08; arm = Math.sin(q * Math.PI) * 1.1; leg = -Math.sin(q * Math.PI) * .4; }
        a.yaw += dt * 1.1;
      }
      garden.obstacles.forEach(o => { const dx = a.pos.x - o.x, dz = a.pos.z - o.z, d = Math.hypot(dx, dz), need = o.r + a.size * .7; if (d < need && d > 1e-4) { a.pos.x = o.x + dx / d * need; a.pos.z = o.z + dz / d * need; } });
      herd.forEach(b => { if (b === a) return; const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz), need = (a.size + b.size) * .85; if (d < need && d > 1e-4) { const k = (need - d) * .5; a.pos.x += dx / d * k; a.pos.z += dz / d * k; } });
      const rr = Math.hypot(a.pos.x, a.pos.z), lim = garden.R - .9; if (rr > lim) { a.pos.x *= lim / rr; a.pos.z *= lim / rr; }
      mdl.root.position.copy(a.pos); mdl.root.rotation.y = a.yaw;
      mdl.hop.position.y = hopY + bob; mdl.hop.scale.set(1 + (1 - squash) * .6, squash, 1 + (1 - squash) * .6);
      mdl.body.rotation.set(tilt, 0, sway);
      const holding = mdl.book && a.mode !== 'jump';
      mdl.arms.forEach((p, i) => { const s = i ? 1 : -1; p.rotation.z = holding ? s * -.35 : s * (arm * .6) + (a.mode === 'eat' ? s * .5 : 0); p.rotation.x = walking && !holding ? (i ? 1 : -1) * Math.sin(t * 9) * .3 : 0; p.rotation.y = holding ? s * .9 : 0; });
      if (mdl.book) mdl.book.visible = true;
      if (mdl.legs.length === 4) mdl.legs.forEach((p, i) => { p.rotation.x = ((i === 0 || i === 3) ? 1 : -1) * leg * .8; });
      else mdl.legs.forEach((p, i) => { p.rotation.x = (i ? 1 : -1) * leg; });
      const flick = Math.max(0, Math.sin(t * 1.7 + a.ph)) ** 18;
      mdl.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = -s * ((mdl.earBase || 0) + flick * .35 + (a.mode === 'jump' ? .25 : 0)); });
      mdl.tail.rotation.z = mdl.kind === 'pig' ? t * (a.mode === 'idle' ? 3 : 8) : Math.sin(t * (mdl.kind === 'cow' ? 3 : 14)) * (mdl.kind === 'cow' ? .35 : .25);
      if (t > a.blink) a.blink = t + 2.2 + Math.random() * 3;
      const bl = a.blink - t < .14 ? .12 : 1; mdl.eyes.forEach(e => { e.scale.y = lerp(e.scale.y, bl, .6); });
      if (mdl.hang) { mdl.hang.rotation.z = Math.sin(t * 2.1) * .12 - (hopY > .1 ? .5 : 0) + sway * 2; mdl.hang.rotation.x = Math.cos(t * 1.7) * .08; }
      if (mdl.book) mdl.book.rotation.x = -.55 + Math.sin(t * 1.3) * .05;
    }
    function frame() {
      raf = 0; if (!running || !visible || document.hidden) return;
      const t = now(), dt = Math.min(.05, t - prev); prev = t;
      herd.forEach(a => stepAnimal(a, t, dt));
      foods.forEach(f => { if (f.back && t > f.back) { const [x, z] = spot(.4); f.g.position.set(x, 0, z); f.g.visible = true; f.back = 0; f.left = 1; f.g.scale.setScalar(.01); } if (!f.back && f.g.visible && !f.busy && f.g.scale.x < 1) f.g.scale.setScalar(Math.min(1, f.g.scale.x + dt * 2)); });
      garden.update(t, dt);
      if (t - lastInput > 3 && !reduced()) yaw += dt * (opts.spin || .08);
      if (ptr.id === null) { yaw += vy; vy *= .9; }
      // khung hình: vườn phủ kín chiều ngang của ô
      const tanV = Math.tan(cam.fov * Math.PI / 360), tanH = tanV * cam.aspect;
      const fw = curFW, fh = opts.frameH || 3.2;
      const dist = clamp(Math.min(fw / tanH, fh / tanV * 1.6), 5.5, 22) * zoom;
      const ty = curTY;
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
      cam.lookAt(0, ty, 0);
      renderer.render(scene, cam);
      loop();
    }
    const onVis = () => { prev = now(); loop(); }; document.addEventListener('visibilitychange', onVis);
    loop();
    return {
      animal,
      pause() { running = false; cancelAnimationFrame(raf); raf = 0; },
      resume() { if (!running) { running = true; prev = now(); loop(); } },
      cheer: (i = 0) => cheer(herd[i] || herd[0]),
      jump: () => cheer(herd[0]),
      face() { yaw = herd[0].yaw; lastInput = now(); },
      dispose() { running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); if (themeObs) themeObs.disconnect(); document.removeEventListener('visibilitychange', onVis); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); }
    };
  }

  /* ---------------- gắn vào trang ---------------- */
  const authed = () => document.body.classList.contains('authed');
  const slots = [
    { sel: '#stux-guest .stux-guest-visual', when: () => !authed(), opts: () => ({ preset: 'login', frameW: 5.8, seed: 2077 }), cls: 'stpig-on', hostCls: 'stpig-host' },
    { sel: '#stux-dashboard .stux-hero', when: authed, opts: () => ({ preset: 'hero', pitch: .46, frameW: 5.0, shift: w => w < 640 ? 0 : .17, lite: true, targetY: w => w < 640 ? 2.2 : 1.0, seed: 3301 }), cls: 'stfarm-on', hostCls: 'stfarm-host' },
    { sel: '#stux-dashboard .stux-banner', when: authed, opts: () => ({ animal: isDark() ? 'pig' : 'sheep', pitch: .44, frameW: w => w < 380 ? 5.4 : 6.6, shift: w => w < 380 ? 0 : -.22, lite: true, targetY: w => w < 380 ? -.2 : .9, seed: 4402 }), cls: 'stfarm-on', hostCls: 'stfarm-host', retheme: true }
  ];
  const live = new Map();
  const shown = el => el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  async function attach(slot, el) {
    const rec = { ctrl: null, busy: true, animal: null, host: null }; live.set(el, rec);
    const host = document.createElement('div'); host.className = slot.hostCls + ' stfarm-any'; host.setAttribute('aria-hidden', 'false'); el.prepend(host); rec.host = host;
    try { rec.ctrl = await mount(host, slot.opts()); rec.animal = rec.ctrl.animal; el.classList.add(slot.cls); if (slot.cls === 'stpig-on') window.StudyTPig3D.ctrl = rec.ctrl; }
    catch (e) { console.warn('[StudyT Farm]', e); host.remove(); rec.failed = true; }
    rec.busy = false;
  }
  function tick() {
    slots.forEach(slot => {
      document.querySelectorAll(slot.sel).forEach(el => {
        const rec = live.get(el), show = slot.when() && shown(el);
        if (!rec) { if (show) attach(slot, el); return; }
        if (rec.busy || rec.failed || !rec.ctrl) return;
        if (slot.retheme && rec.animal !== (isDark() ? 'pig' : 'sheep')) { rec.ctrl.dispose(); rec.host.remove(); live.delete(el); el.classList.remove(slot.cls); if (show) attach(slot, el); return; }
        if (show) rec.ctrl.resume(); else rec.ctrl.pause();
      });
    });
    live.forEach((rec, el) => { if (!el.isConnected) { if (rec.ctrl) rec.ctrl.dispose(); live.delete(el); } });
  }
  window.StudyTFarm = { mount, oink, baa, moo, cluck, squeak, tick };
  window.StudyTPig3D = { attach: tick, ctrl: null };
  const start = () => { tick(); setInterval(tick, 1200); new MutationObserver(() => setTimeout(tick, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); };
  if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300));
})();
