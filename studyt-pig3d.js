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

  /* ---------------- CON VẬT ---------------- */
  /* v98: hình dáng, da, lông nằm ở studyt-animals3d.js (dựng bằng studyt-real3d.js) */
  const RL = window.StudyTReal, AN = window.StudyTAnimals || {};

  /* ---------------- KHU VƯỜN ---------------- */
  function buildGarden(T, scene, rand, opt) {
    const g = new T.Group(); scene.add(g);
    const R = 5.4, obstacles = [], lights = [];
    const grassTex = canvasTex(T, 512, 512, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .55); gr.addColorStop(0, '#6f9a48'); gr.addColorStop(1, '#4c7a33'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let k = 0; k < 24; k++) { const v = 100 + Math.random() * 90; c.fillStyle = `rgba(${60 + Math.random() * 70},${v + 10},${30 + Math.random() * 30},.3)`; c.beginPath(); for (let i = 0; i < 375; i++) c.rect(Math.random() * w, Math.random() * h, 2, 4); c.fill(); } });
    const top = new T.Mesh(new T.CircleGeometry(R, 96), new T.MeshStandardMaterial({ map: grassTex, roughness: .95 })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; g.add(top);
    const soilTex = canvasTex(T, 512, 128, (c, w, h) => { c.fillStyle = '#7a5236'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${60 + Math.random() * 60},${40 + Math.random() * 30},${25 + Math.random() * 20},.6)`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 7); c.fill(); } c.fillStyle = '#4f9a3a'; c.fillRect(0, 0, w, 12); });
    soilTex.wrapS = T.RepeatWrapping; soilTex.repeat.set(5, 1);
    const side = new T.Mesh(new T.CylinderGeometry(R, R * .9, .75, 96, 1, true), new T.MeshStandardMaterial({ map: soilTex, roughness: 1 })); side.position.y = -.375; g.add(side);
    const under = new T.Mesh(new T.ConeGeometry(R * .9, 1.9, 48, 3, true), RL.skin(T, { color: 0x5b4636, rough: 1, vc: false, bump: .05, scale: 6, mott: .5 }));
    { const p = under.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < .9) { const k = 1 + (rand() - .5) * .18; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } under.geometry.computeVertexNormals(); }
    under.rotation.x = Math.PI; under.position.y = -1.7; g.add(under);
    // ao sen
    const pond = { x: -2.15, z: 1.25, r: 1.15 }; obstacles.push({ x: pond.x, z: pond.z, r: pond.r + .35 });
    const bed = new T.Mesh(new T.CircleGeometry(pond.r + .05, 48), new T.MeshStandardMaterial({ color: 0x1d4a4f, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.set(pond.x, .006, pond.z); g.add(bed);
    const water = new T.Mesh(new T.CircleGeometry(pond.r, 64), new T.MeshPhysicalMaterial({ color: 0x3fb4c8, roughness: .04, metalness: .1, clearcoat: 1, transparent: true, opacity: .72, depthWrite: false })); water.rotation.x = -Math.PI / 2; water.position.set(pond.x, .035, pond.z); water.renderOrder = 2; g.add(water);
    const stones = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; stones.push({ geo: (rand(), RL.rockGeo(T, i % 5, 1)), m: M4(T, pond.x + Math.cos(a) * (pond.r + .06), .03, pond.z + Math.sin(a) * (pond.r + .06), rand() * .4, rand() * 6, 0, .15, .1, .13), c: new T.Color(0x8d867c).offsetHSL(0, 0, (rand() - .5) * .1) }); }
    // lối đá
    for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(.4, 2.2, t) + Math.sin(t * 5) * .35, z = lerp(4.6, -1.6, t); stones.push({ geo: RL.rockGeo(T, 9 + i, 3), m: M4(T, x, .0, z, 0, rand() * 3, 0, .32, .065, .26 + rand() * .08), c: new T.Color(0xc9c2b6).offsetHSL(0, 0, (rand() - .5) * .08) }); }
    const stoneMesh = new T.Mesh(merge(T, stones), RL.skin(T, { rough: .9, bump: .03, scale: 16, mott: .45 })); stoneMesh.receiveShadow = true; stoneMesh.castShadow = true; g.add(stoneMesh);
    const padM = new T.MeshStandardMaterial({ color: 0x3f9a45, roughness: .5, side: T.DoubleSide }), padL = [];
    [[.35, .2, .3], [-.45, -.35, .22], [.2, -.55, .18]].forEach(([dx, dz, r], i) => { padL.push({ geo: new T.CircleGeometry(r, 28, i, Math.PI * 2 - .4), m: M4(T, pond.x + dx, .04, pond.z + dz, -Math.PI / 2) }); }); { const p = new T.Mesh(merge(T, padL), padM); p.renderOrder = 3; g.add(p); }
    const lotusL = []; for (let i = 0; i < 10; i++) lotusL.push({ geo: new T.SphereGeometry(.09, 10, 8), m: M4(T, pond.x + .35 + Math.cos(i * .63) * .07, .1, pond.z + .2 + Math.sin(i * .63) * .07, i % 2 ? .6 : 1, i * .63, 0, .55, 1.4, .55), c: new T.Color().setHSL(.94, .75, i % 2 ? .82 : .72) });
    g.add(new T.Mesh(merge(T, lotusL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })));
    // chuồng gỗ đỏ + rơm
    const barn = new T.Group(); barn.position.set(2.75, 0, -2.55); barn.rotation.y = -.75; g.add(barn); obstacles.push({ x: 2.75, z: -2.55, r: 1.35 });
    const plank = (base, n) => canvasTex(T, 256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = i * w / n; c.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,220,190'},${Math.random() * .16})`; c.fillRect(x, 0, w / n, h); for (let k = 0; k < 16; k++) { c.strokeStyle = `rgba(20,5,0,${.05 + Math.random() * .12})`; c.lineWidth = .8; c.beginPath(); const gx = x + Math.random() * w / n; c.moveTo(gx, 0); c.bezierCurveTo(gx + 3, h * .3, gx - 3, h * .6, gx + 1, h); c.stroke(); } c.fillStyle = 'rgba(15,5,0,.6)'; c.fillRect(x, 0, 2, h); } });
    const wallM = new T.MeshStandardMaterial({ map: plank('#a5382c', 12), roughness: .85 }), trimM = new T.MeshStandardMaterial({ color: 0xfaf3e6, roughness: .6 }), roofM = RL.skin(T, { color: 0x57392c, rough: .92, vc: false, bump: .03, scale: 9, mott: .5 });
    const wall = new T.Mesh(new T.BoxGeometry(1.7, 1.1, 1.3), wallM); wall.position.y = .55; wall.castShadow = wall.receiveShadow = true; barn.add(wall);
    const rs = new T.Shape(); rs.moveTo(-1, 0); rs.lineTo(0, .75); rs.lineTo(1, 0); rs.lineTo(-1, 0);
    const roof = new T.Mesh(new T.ExtrudeGeometry(rs, { depth: 1.5, bevelEnabled: false }), roofM); roof.position.set(0, 1.08, -.75); roof.castShadow = true; barn.add(roof);
    const door = new T.Mesh(new T.BoxGeometry(.62, .78, .04), new T.MeshStandardMaterial({ map: plank('#7c2a22', 5), roughness: .85 })); door.position.set(0, .4, .67); barn.add(door);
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
      const tr = RL.trunk(T, h, trees.length + 2); tr.castShadow = tr.receiveShadow = true; t.add(tr);
      const blobs = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + rand(), d = i ? .3 + rand() * .42 : 0; blobs.push({ x: Math.cos(a) * d, y: h + .15 + (i % 3) * .3 + rand() * .15, z: Math.sin(a) * d, r: .42 + rand() * .16, sy: .85, c: new T.Color(col).offsetHSL((rand() - .5) * .02, 0, (rand() - .5) * .06) }); }
      t.add(RL.foliage(T, blobs, { n: opt.lite ? 34 : 46, size: .36, kind: blossom ? 'blossom' : 'leaf', seed: trees.length + 4 }));
      if (!blossom) { const fr = []; for (let i = 0; i < 8; i++) { const a = rand() * 6.28; fr.push({ geo: new T.SphereGeometry(.065, 14, 10), m: M4(T, Math.cos(a) * .82, h - .05 + rand() * .7, Math.sin(a) * .82), c: i % 3 ? 0xc22a22 : 0xd9642c }); } const fm = new T.Mesh(merge(T, fr), RL.skin(T, { rough: .32, bump: .002, mott: .3, scale: 30 })); fm.castShadow = true; t.add(fm); }
      trees.push({ t, ph: rand() * 6 }); return t;
    };
    tree(-3.6, -1.6, 1.4, 0x3f7a2a, 1); tree(-1.2, -3.8, 1.6, 0x38702a, 1.1); tree(3.9, .9, 1.2, 0x55892f, .9); tree(-4.1, 2.9, 1.0, 0x467f2e, .75);
    tree(.9, -4.0, 1.5, 0xf6b6cb, 1.05, true);
    // cánh hoa anh đào rơi
    const petN = 40, petP = new Float32Array(petN * 3); for (let i = 0; i < petN; i++) { petP[i * 3] = .9 + (rand() - .5) * 2.5; petP[i * 3 + 1] = rand() * 2.8; petP[i * 3 + 2] = -4 + (rand() - .5) * 2.5; }
    const petG = new T.BufferGeometry(); petG.setAttribute('position', new T.BufferAttribute(petP, 3));
    const petTex = canvasTex(T, 32, 32, c => { c.fillStyle = '#ffc2d8'; c.beginPath(); c.ellipse(16, 16, 12, 7, .6, 0, 7); c.fill(); });
    g.add(new T.Points(petG, new T.PointsMaterial({ size: .12, map: petTex, transparent: true, depthWrite: false, alphaTest: .2 })));
    // luống tulip
    const tulipCols = [0xff5c8a, 0xffd23f, 0xff8a3d, 0xb48cff, 0xffffff, 0xff3b5c];
    const stemG = new T.CylinderGeometry(.012, .012, .32, 5); stemG.translate(0, .16, 0);
    const cupL = []; for (let i = 0; i < 6; i++) { const a = i * 1.047, k = i % 2 ? .034 : .026; cupL.push({ geo: new T.SphereGeometry(1, 5, 4), m: M4(T, Math.cos(a) * k, .385, Math.sin(a) * k, 0, -a, i % 2 ? -.16 : -.06, .02, .075, .04), c: i % 2 ? 0xffffff : 0xd8d0d0 }); } const cupG = merge(T, cupL);
    const TN = 150, stemsI = new T.InstancedMesh(stemG, new T.MeshStandardMaterial({ color: 0x3f9a35 }), TN), cupsI = new T.InstancedMesh(cupG, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, vertexColors: true }), TN);
    const m = new T.Matrix4(), col = new T.Color(); let ti = 0;
    const placeOK = (x, z, pad = 0) => obstacles.every(o => Math.hypot(x - o.x, z - o.z) > o.r + pad);
    for (let k = 0; k < 1200 && ti < TN; k++) { const a = rand() * Math.PI * 2, d = R - .35 - rand() * .55; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (!placeOK(x, z, .1)) continue; if (z > 3.4 && Math.abs(x - .8) < .9) continue; m.compose(new T.Vector3(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler((rand() - .5) * .25, rand() * 6, (rand() - .5) * .25)), new T.Vector3(1, .8 + rand() * .5, 1)); stemsI.setMatrixAt(ti, m); cupsI.setMatrixAt(ti, m); cupsI.setColorAt(ti, col.setHex(tulipCols[Math.floor(rand() * tulipCols.length)])); ti++; }
    stemsI.count = cupsI.count = ti; cupsI.castShadow = true; g.add(stemsI, cupsI);
    // cỏ
    const blade = new T.PlaneGeometry(.032, .3, 1, 3); blade.translate(0, .15, 0);
    { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / .3)); p.setZ(i, (y / .3) ** 2 * .06); } blade.computeVertexNormals(); }
    const GN = opt.lite ? 3600 : 5200, grass = new T.InstancedMesh(blade, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide }), GN); let gi = 0;
    for (let k = 0; k < GN * 3 && gi < GN; k++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (R - .1); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (!placeOK(x, z, -.25)) continue; if (Math.hypot(x - pond.x, z - pond.z) < pond.r + .1) continue; m.compose(new T.Vector3(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler((rand() - .5) * .4, rand() * 6.28, (rand() - .5) * .4)), new T.Vector3(1, .6 + rand() * .9, 1).multiplyScalar(.7 + rand() * .5)); grass.setMatrixAt(gi, m); grass.setColorAt(gi, col.setHSL(.215 + rand() * .075, .42 + rand() * .16, .2 + rand() * .15)); gi++; }
    grass.count = gi; grass.receiveShadow = true; g.add(grass);
    // nấm đỏ chấm trắng
    const mushL = []; [[-3.3, .2], [-.4, -2.7], [3.3, 2.4], [-2.6, 3.6], [4.3, -1.2]].forEach(([x, z]) => { for (let k = 0; k < 2; k++) { const dx = k * .22, sc = 1 - k * .35; mushL.push({ geo: new T.CylinderGeometry(.05, .065, .2, 10), m: M4(T, x + dx, .1 * sc, z, 0, 0, 0, sc), c: 0xf7efe0 }); mushL.push({ geo: new T.SphereGeometry(.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m: M4(T, x + dx, .19 * sc, z, 0, 0, 0, sc, sc * .8, sc), c: 0xe8433a }); for (let d = 0; d < 4; d++) { const a = d * 1.6 + k; mushL.push({ geo: new T.SphereGeometry(.025, 6, 4), m: M4(T, x + dx + Math.cos(a) * .09 * sc, (.19 + .1) * sc, z + Math.sin(a) * .09 * sc, 0, 0, 0, sc), c: 0xffffff }); } } });
    const mush = new T.Mesh(merge(T, mushL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); mush.castShadow = true; g.add(mush);
    // hàng rào trắng
    const fenceL = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * .62 + i / 26 * Math.PI * .95, r = R - .18; fenceL.push({ geo: new T.BoxGeometry(.11, .62, .06), m: M4(T, Math.cos(a) * r, .31, Math.sin(a) * r, 0, -a, 0), c: 0xf7f3ea }); }
    for (const y of [.18, .46]) { const rg = new T.TorusGeometry(R - .2, .025, 5, 80, Math.PI * .95); rg.rotateZ(Math.PI * .62); fenceL.push({ geo: rg, m: M4(T, 0, y, 0, Math.PI / 2), c: 0xf7f3ea }); }
    const fence = new T.Mesh(merge(T, fenceL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); fence.castShadow = true; g.add(fence);
    // đèn lồng + dây đèn (sáng ban đêm)
    const glowTex = canvasTex(T, 64, 64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,180,1)'); gr.addColorStop(.3, 'rgba(255,200,110,.55)'); gr.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    const halos = [];
    const bulbM = new T.MeshStandardMaterial({ color: 0xfff2cc, emissive: 0xffc86b, emissiveIntensity: 0 }); lights.push({ mat: bulbM, k: 2.4 });
    const postM = new T.MeshStandardMaterial({ color: 0x2f3440, roughness: .5, metalness: .4 });
    /* v106: cột đèn, bóng đèn, quầng sáng gộp thành bốn lệnh vẽ thay cho 42 */
    const postL = [], bulbL = [], haloP = { 1.1: [], .45: [] }, lens = Math.tan((opt.world ? 42 : 32) * Math.PI / 360);
    [[1.3, 3.6], [2.7, .4], [-.9, 1.9], [-3.4, -.4], [.3, -2.4]].forEach(([x, z]) => { postL.push({ geo: new T.CylinderGeometry(.035, .05, 1.1, 8), m: M4(T, x, .55, z), c: 0xffffff }, { geo: new T.ConeGeometry(.14, .1, 12), m: M4(T, x, 1.28, z), c: 0xffffff }); bulbL.push({ geo: new T.SphereGeometry(.11, 14, 10), m: M4(T, x, 1.15, z) }); haloP[1.1].push(x, 1.15, z); });
    const strA = new T.Vector3(-3.6, 1.9, -1.6), strB = new T.Vector3(-1.2, 2.2, -3.8);
    for (let i = 1; i < 12; i++) { const t = i / 12, p = strA.clone().lerp(strB, t); p.y -= Math.sin(t * Math.PI) * .45; bulbL.push({ geo: new T.SphereGeometry(.045, 8, 6), m: M4(T, p.x, p.y, p.z) }); haloP[.45].push(p.x, p.y, p.z); }
    const posts = new T.Mesh(merge(T, postL), postM); posts.castShadow = true; g.add(posts, new T.Mesh(merge(T, bulbL), bulbM));
    [1.1, .45].forEach(s => { const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(haloP[s], 3)); const h = new T.Points(hg, new T.PointsMaterial({ size: s / lens, map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); h.raycast = () => {}; g.add(h); halos.push(h); });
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
      const cab = []; for (let i = 0; i < 12; i++) { const x = -1.2 + (i % 6) * .38, z = 3.3 + Math.floor(i / 6) * .42; if (!placeOK(x, z, 0)) continue; cab.push({ geo: RL.rockGeo(T, i, 2), m: M4(T, x, .14, z, rand(), rand(), 0, .17, .14, .17), c: new T.Color(0x6fa04a).offsetHSL(0, 0, (rand() - .5) * .1) }); }
      if (cab.length) { const cm = new T.Mesh(merge(T, cab), RL.skin(T, { rough: .7, bump: .04, scale: 9, mott: .5 })); cm.castShadow = true; g.add(cm); }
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
    const cloudM = RL.cloudMat(T);
    for (let k = 0; k < 3; k++) { const cm = RL.cloud(T, cloudM, k + 2, 3); const a = k * 2.1; cm.userData.a = a; cm.userData.r = 5.5 + k * .3; cm.position.set(Math.cos(a) * cm.userData.r, 4.2 + k * .4, Math.sin(a) * cm.userData.r); clouds.add(cm); }
    // đom đóm (đêm) / phấn hoa (ngày)
    const fn = 60, fp = new Float32Array(fn * 3); for (let i = 0; i < fn; i++) { fp[i * 3] = (rand() - .5) * 10; fp[i * 3 + 1] = .3 + rand() * 3; fp[i * 3 + 2] = (rand() - .5) * 10; }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3));
    const flyM = new T.PointsMaterial({ size: .16, map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); g.add(new T.Points(fg, flyM));
    return {
      R, obstacles, pond,
      setNight(night) {
        lights.forEach(l => { l.mat.emissiveIntensity = night ? l.k : 0; });
        halos.forEach(h => { h.material.opacity = night ? .95 : 0; h.visible = night; });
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
      const a = new T.Mesh(new T.SphereGeometry(.17, 20, 16), RL.skin(T, { color: 0xb8261f, rough: .3, bump: .001, mott: .35, scale: 20, vc: false })); a.scale.y = .9; a.position.y = .16; a.castShadow = true; f.add(a);
      const lf = new T.Mesh(new T.SphereGeometry(.05, 10, 6), new T.MeshStandardMaterial({ color: 0x4caf3a })); lf.scale.set(1.6, .3, .8); lf.position.set(.06, .34, 0); f.add(lf);
    } else {
      const c = new T.Mesh(new T.ConeGeometry(.09, .5, 14), new T.MeshStandardMaterial({ color: 0xf07c1e, roughness: .5 })); c.rotation.z = Math.PI / 2; c.position.y = .09; c.castShadow = true; f.add(c);
      for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.ConeGeometry(.03, .22, 5), new T.MeshStandardMaterial({ color: 0x3f9a35 })); l.rotation.z = Math.PI / 2 + (k - 1) * .4; l.position.set(-.32, .1 + (k - 1) * .04, 0); f.add(l); }
    }
    return f;
  }

  /* ---------------- v81 THẾ GIỚI NÔNG TRẠI phủ kín màn hình: trời, đồng ruộng, rừng, chuồng trại, đồi núi ---------------- */
  function buildWorld(T, scene, rand, builders) {
    const W = new T.Group(); scene.add(W);
    const ring = (r0, r1) => { const a = rand() * Math.PI * 2, d = r0 + rand() * (r1 - r0); return [Math.cos(a) * d, Math.sin(a) * d, a]; };
    // bầu trời: vòm gradient + mặt trời/trăng + sao
    const skyU = { top: { value: new T.Color(0x3d8bff) }, mid: { value: new T.Color(0xa9d6ff) }, bot: { value: new T.Color(0xeaf6ff) } };
    const sky = new T.Mesh(new T.SphereGeometry(220, 40, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
      vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.?mix(mid,top,pow(clamp(h*1.6,0.,1.),.7)):mix(mid,bot,clamp(-h*5.,0.,1.));gl_FragColor=vec4(c,1.);}' }));
    sky.renderOrder = -10; W.add(sky);
    const discTex = canvasTex(T, 128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.28, 'rgba(255,248,220,1)'); g.addColorStop(.42, 'rgba(255,230,160,.45)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
    const sunS = new T.Sprite(new T.SpriteMaterial({ map: discTex, fog: false, depthWrite: false, transparent: true })); sunS.scale.setScalar(46); sunS.position.set(70, 120, 90); W.add(sunS);
    const sn = 900, sp = new Float32Array(sn * 3); for (let i = 0; i < sn; i++) { const u = rand() * 2 - 1, a = rand() * Math.PI * 2, y = Math.abs(u) * .95 + .05, r = Math.sqrt(1 - y * y); sp[i * 3] = Math.cos(a) * r * 200; sp[i * 3 + 1] = y * 200; sp[i * 3 + 2] = Math.sin(a) * r * 200; }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const stars = new T.Points(sg, new T.PointsMaterial({ size: 1.6, color: 0xffffff, map: discTex, transparent: true, depthWrite: false, fog: false, sizeAttenuation: true })); W.add(stars);
    // mặt đất lớn (đồng cỏ) — đảo vườn chính nằm giữa, bằng mặt đất
    const fieldTex = canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = '#5f8b3e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const v = 110 + Math.random() * 80; c.fillStyle = `rgba(${60 + Math.random() * 70},${v},${30 + Math.random() * 30},.35)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 4); } });
    fieldTex.wrapS = fieldTex.wrapT = T.RepeatWrapping; fieldTex.repeat.set(26, 26);
    const ground = new T.Mesh(new T.CircleGeometry(200, 64), new T.MeshStandardMaterial({ map: fieldTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.012; ground.receiveShadow = true; W.add(ground);
    // lối đất quanh vườn + đường mòn ra 4 hướng
    const path = new T.Mesh(new T.RingGeometry(5.5, 6.6, 96), new T.MeshStandardMaterial({ color: 0xc9a46a, roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.y = -.004; W.add(path);
    const pathL = []; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; pathL.push({ geo: new T.PlaneGeometry(1.3, 34), m: M4(T, Math.cos(a) * 23, -.006, Math.sin(a) * 23, -Math.PI / 2, 0, -a + Math.PI / 2), c: 0xc9a46a }); }
    W.add(new T.Mesh(merge(T, pathL), new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
    // hàng rào gỗ quanh vườn
    const fence = []; const fr = 6.9, fn = 72;
    for (let i = 0; i < fn; i++) { const a = i / fn * Math.PI * 2; { const v = (((a - .4) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); if (Math.min(v, Math.PI / 2 - v) < .1) continue; } fence.push({ geo: new T.BoxGeometry(.09, .62, .09), m: M4(T, Math.cos(a) * fr, .31, Math.sin(a) * fr), c: 0xf2e6d0 }); const b = (i + .5) / fn * Math.PI * 2; [.24, .48].forEach(y => fence.push({ geo: new T.BoxGeometry(.05, .07, fr * Math.PI * 2 / fn), m: M4(T, Math.cos(b) * fr, y, Math.sin(b) * fr, 0, -b, 0), c: 0xf6ecdc })); }
    const fenceM = new T.Mesh(merge(T, fence), new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); fenceM.castShadow = true; W.add(fenceM);
    // ruộng: lúa mì, ngô, hướng dương, oải hương, bí ngô, dâu tây, cà chua, cải — chia theo cung tròn
    const pumpkinG = new T.SphereGeometry(.26, 20, 9); { const p = pumpkinG.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = .9 + .1 * Math.abs(Math.cos(a * 5)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } pumpkinG.computeVertexNormals(); }
    const crops = [
      { n: 'wheat', card: [.42, .85], c: [0xd8b25c, 0xc79c48], geo: () => null, y: .37, gap: .34 },
      { n: 'lavender', card: [.5, .62], c: [0x8a6fc4, 0xa184d8], geo: () => null, y: .3, gap: .42 },
      { n: 'corn', card: [.8, 1.7], c: [0x5c8f38, 0x6e9c40], geo: () => null, y: .75, gap: .5, cob: 0xf2c94c },
      { n: 'sunflower', c: [0x4f9a3a], geo: () => new T.CylinderGeometry(.03, .04, 1.4, 5), y: .7, gap: .55, head: true },
      { n: 'pumpkin', c: [0xf08a24, 0xe67518], geo: () => pumpkinG, y: .2, gap: .8, squash: .7 },
      { n: 'tulip', card: [.24, .46], c: [0xff4f6d, 0xffd23f, 0xff8fb7, 0xffffff, 0xff7a2f], geo: () => new T.SphereGeometry(.1, 10, 8), y: .32, gap: .3, stem: true },
      { n: 'cabbage', c: [0x8fcf5b, 0x7fc24f], geo: () => new T.IcosahedronGeometry(.22, 1), y: .16, gap: .55 },
      { n: 'strawberry', c: [0x3f8f35], geo: () => new T.SphereGeometry(.16, 7, 5), y: .1, gap: .4, berry: 0xe8283a }
    ];
    const soilL = [], cropL = [], cardL = {}, bush = [];
    const sectors = crops.length, r0 = 8.4, r1 = 19;
    crops.forEach((cp, s) => {
      const a0 = s / sectors * Math.PI * 2 + .08, a1 = (s + 1) / sectors * Math.PI * 2 - .08;
      for (let r = r0; r < r1; r += cp.gap * 1.7) {
        const steps = Math.floor((a1 - a0) * r / cp.gap);
        soilL.push({ geo: new T.RingGeometry(r - cp.gap * .45, r + cp.gap * .45, Math.max(6, steps), 1, a0, a1 - a0), m: M4(T, 0, .002, 0, -Math.PI / 2), c: s % 2 ? 0x7a5236 : 0x6b4630 });
        for (let i = 0; i < steps; i++) {
          const a = a0 + (i + .5) / steps * (a1 - a0), x = Math.cos(a) * r, z = -Math.sin(a) * r, j = .9 + rand() * .25, col = cp.c[Math.floor(rand() * cp.c.length)];
          if (cp.card) (cardL[cp.n] = cardL[cp.n] || []).push({ x, y: 0, z, w: cp.card[0] * j, h: cp.card[1] * j, c: col });
          else if (cp.n === 'cabbage' || cp.n === 'strawberry') bush.push({ x, y: .1, z, r: cp.n === 'cabbage' ? .2 : .16, sy: .7, n: 9, s: .22, c: cp.n === 'cabbage' ? 0x7fa858 : 0x3f7a30 });
          else cropL.push({ geo: cp.geo(), m: M4(T, x, cp.y * j, z, (rand() - .5) * .15, rand() * 6, (rand() - .5) * .15, j, cp.squash ? j * cp.squash : j, j), c: col });
          if (cp.cob && rand() < .3) cropL.push({ geo: new T.CapsuleGeometry(.05, .16, 2, 5), m: M4(T, x + .08, .9, z, .4, 0, .3), c: cp.cob });
          if (cp.head) { cropL.push({ geo: new T.CylinderGeometry(.2, .2, .06, 10), m: M4(T, x, 1.42, z, 1.1, 0, 0), c: 0xffc21a }); cropL.push({ geo: new T.CylinderGeometry(.1, .1, .08, 8), m: M4(T, x, 1.45, z + .02, 1.1, 0, 0), c: 0x5a3416 }); }
          if (cp.stem && !cp.card) cropL.push({ geo: new T.CylinderGeometry(.015, .015, .3, 4), m: M4(T, x, .14, z), c: 0x3f8f35 });
          if (cp.berry && rand() < .6) cropL.push({ geo: new T.SphereGeometry(.05, 6, 5), m: M4(T, x + .1, .06, z), c: cp.berry });
          if (cp.n === 'pumpkin') cropL.push({ geo: new T.CylinderGeometry(.02, .03, .1, 4), m: M4(T, x, .38 * j, z), c: 0x4f7a2a });
        }
      }
    });
    W.add(new T.Mesh(merge(T, soilL), RL.skin(T, { rough: 1, bump: .05, scale: 7, mott: .5, extra: { side: T.DoubleSide } })));
    const cropMesh = new T.Mesh(merge(T, cropL), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); W.add(cropMesh);
    for (const k in cardL) W.add(RL.cards(T, cardL[k], k)); if (bush.length) W.add(RL.foliage(T, bush, { shadow: false }));
    // chuồng trại đỏ + silo + cối xay gió + nhà kính + giếng
    const bld = [];
    const barnAt = (x, z, ry) => {
      const base = M4(T, x, 0, z, 0, ry, 0);
      const add = (geo, lx, ly, lz, c, rx = 0, rz = 0) => bld.push({ geo, m: base.clone().multiply(M4(T, lx, ly, lz, rx, 0, rz)), c });
      add(new T.BoxGeometry(4.2, 2.6, 3.2), 0, 1.3, 0, 0xc0392b);
      const roof = new T.CylinderGeometry(2.0, 2.0, 4.4, 3, 1); add(roof, 0, 3.05, 0, 0x5b2a20, 0, Math.PI / 2);
      add(new T.BoxGeometry(1.4, 1.8, .06), 0, .9, 1.62, 0xf6ecdc); add(new T.BoxGeometry(1.2, 1.6, .07), 0, .9, 1.63, 0x8e2a1f);
      add(new T.BoxGeometry(.8, .6, .06), 0, 2.15, 1.62, 0xf6ecdc); add(new T.BoxGeometry(.65, .45, .07), 0, 2.15, 1.63, 0xffd98a);
      add(new T.CylinderGeometry(.9, .9, 4.6, 16), 2.9, 2.3, -.4, 0xd9dde3); add(new T.SphereGeometry(.92, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 2.9, 4.6, -.4, 0x9aa4b0);
      for (let k = 0; k < 4; k++) add(new T.TorusGeometry(.91, .03, 4, 20), 2.9, .8 + k * 1.1, -.4, 0x9aa4b0, Math.PI / 2);
      add(new T.BoxGeometry(1, .5, .7), -2.6, .25, 1.6, 0xe8c45a); add(new T.BoxGeometry(.9, .45, .6), -2.6, .72, 1.6, 0xf0d070);
    };
    barnAt(-34, -16, .9); barnAt(36, 22, -2.3);
    const millBase = (x, z) => { bld.push({ geo: new T.CylinderGeometry(.7, 1.3, 6, 8), m: M4(T, x, 3, z), c: 0xf6ecdc }); bld.push({ geo: new T.ConeGeometry(1.05, 1.4, 8), m: M4(T, x, 6.7, z), c: 0x8e2a1f }); bld.push({ geo: new T.BoxGeometry(.5, .9, .05), m: M4(T, x, .45, z + 1.2), c: 0x6b4630 }); };
    const mills = [[24, -34], [-38, 28]].map(([x, z]) => { millBase(x, z); const hub = new T.Group(); hub.position.set(x, 5.6, z + 1.05); const bl = []; for (let k = 0; k < 4; k++) bl.push({ geo: new T.BoxGeometry(.5, 3.6, .05), m: M4(T, 0, 1.9, 0).premultiply(new T.Matrix4().makeRotationZ(k * Math.PI / 2)), c: 0xfdf7ec }); hub.add(new T.Mesh(merge(T, bl), new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }))); W.add(hub); return hub; });
    // nhà kính
    bld.push({ geo: new T.BoxGeometry(4, .3, 2.4), m: M4(T, 20, .15, -6, 0, .3, 0), c: 0xd9dde3 });
    const glass = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 4, 12, 1, false, 0, Math.PI), new T.MeshPhysicalMaterial({ color: 0xcfefff, roughness: .05, transmission: .6, transparent: true, opacity: .45, depthWrite: false })); glass.rotation.order = 'YXZ'; glass.rotation.set(0, .3 + Math.PI / 2, Math.PI / 2); glass.position.set(20, .3, -6); W.add(glass);
    // giếng nước
    bld.push({ geo: new T.CylinderGeometry(.6, .6, .7, 14), m: M4(T, -15.5, .35, 17), c: 0x9aa4b0 }); bld.push({ geo: new T.ConeGeometry(.95, .6, 4), m: M4(T, -15.5, 1.9, 17, 0, Math.PI / 4), c: 0x8e2a1f });
    [-.55, .55].forEach(o => bld.push({ geo: new T.BoxGeometry(.08, 1.4, .08), m: M4(T, -15.5 + o, 1.05, 17), c: 0x6b4630 }));
    const bldM = new T.Mesh(merge(T, bld), RL.skin(T, { rough: .85, bump: .03, scale: 5, mott: .3 })); W.add(bldM);
    // hồ lớn có vịt
    const lake = new T.Mesh(new T.CircleGeometry(4.2, 48), new T.MeshPhysicalMaterial({ color: 0x3fb4c8, roughness: .05, clearcoat: 1, transparent: true, opacity: .85 })); lake.scale.set(1.4, 1, 1); lake.rotation.x = -Math.PI / 2; lake.position.set(-14, .01, -22); W.add(lake);
    const ducks = []; for (let i = 0; i < 4; i++) { const d = AN.duck(T, i % 2 === 1); d.scale.setScalar(1.1); W.add(d); ducks.push({ d, ph: i * 1.6, r: 1.4 + i * .55 }); }
    // rừng cây xung quanh: thông, cây tròn, cây ăn quả, bụi hoa
    const trees = [], canL = [], canP = [], canB = [];
    const okTree = (x, z) => Math.hypot(x, z) > 33 && Math.hypot(x + 34, z + 16) > 6 && Math.hypot(x - 36, z - 22) > 6 && Math.hypot(x - 24, z + 34) > 3 && Math.hypot(x + 38, z - 28) > 3;
    for (let i = 0; i < 420; i++) {
      const [x, z] = ring(i < 60 ? 7.4 : 33, i < 60 ? 8.0 : 110); if (i >= 60 && !okTree(x, z)) continue;
      const s = i < 60 ? .45 + rand() * .2 : .8 + rand() * 1.1, kind = rand();
      const cc = h => new T.Color(h).offsetHSL((rand() - .5) * .03, 0, (rand() - .5) * .06);
      if (i < 60) { canL.push({ x, y: .3 * s, z, r: .55 * s, sy: .8, n: 12, s: .5 * s, c: cc(0x44762c) }); if (rand() < .6) canB.push({ x, y: .5 * s, z, r: .4 * s, n: 3, s: .22, c: [0xe86a86, 0xf0cf5a, 0xf6f2ec, 0xa88ad8][Math.floor(rand() * 4)] }); continue; }
      const big = Math.hypot(x, z) < 60; trees.push({ geo: new T.CylinderGeometry(.1 * s, .19 * s, 1.5 * s, 8), m: M4(T, x, .7 * s, z, 0, rand() * 6, (rand() - .5) * .08), c: cc(0x5e4a38) });
      if (kind < .4) { for (let k = 0; k < (big ? 5 : 3); k++) { const u = k / (big ? 5 : 3); canP.push({ x, y: (1.15 + u * 2.5) * s, z, r: (1.15 - u * .95) * s, sy: .45, n: Math.round((big ? 16 : 9) * (1 - u * .5)), s: (1.15 - u * .6) * s, c: cc(0x2b5a30) }); } }
      else { const hue = kind < .55 ? 0xe3a3b8 : kind < .65 ? 0xc98f34 : 0x46752c; for (let k = 0; k < (big ? 4 : 2); k++) (kind < .55 ? canB : canL).push({ x: x + (rand() - .5) * 1.1 * s, y: (1.75 + rand() * .75) * s, z: z + (rand() - .5) * 1.1 * s, r: (.72 + rand() * .3) * s, n: big ? 15 : 11, s: .8 * s, c: cc(hue) }); }
    }
    W.add(new T.Mesh(merge(T, trees), RL.skin(T, { rough: .95, bump: .05, scale: 8, mott: .5 })));
    W.add(RL.foliage(T, canL, { shadow: false }), RL.foliage(T, canP, { shadow: false, kind: 'pine', up: true }), RL.foliage(T, canB, { shadow: false, kind: 'blossom' }));
    // đồi núi xa
    const hillG = [0, 1, 2, 3].map(q => { const g = new T.SphereGeometry(1, 24, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .82 + RL.vnoise(x * 2 + q * 9, y * 2, z * 2) * .3 + RL.vnoise(x * 6, y * 6 + q, z * 6) * .1; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; });
    const mtG = [0, 1, 2].map(q => { const g = new T.ConeGeometry(1, 1, 36, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = .72 + RL.vnoise(Math.cos(a) * 2 + q * 5 + 9, y * 3 + 9, Math.sin(a) * 2 + 9) * .55; p.setXYZ(i, x * k, y + (RL.vnoise(x * 5 + 9, y * 5 + 9, z * 5 + q + 9) - .5) * .07, z * k); } g.computeVertexNormals(); return g; });
    const hills = []; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + rand() * .1, d = 105 + rand() * 50, s = 14 + rand() * 22; hills.push({ geo: hillG[i % 4], m: M4(T, Math.cos(a) * d, -s * .35, Math.sin(a) * d, 0, 0, 0, s * 1.7, s * (.55 + rand() * .45), s * 1.3), c: new T.Color(i % 3 ? 0x5f9e54 : 0x7cb06a).offsetHSL(0, 0, (rand() - .5) * .06) }); }
    for (let i = 0; i < 9; i++) { const a = i * .7 + rand() * .3, d = 172, w = 38 + rand() * 16, hh = 48 + rand() * 32; hills.push({ geo: mtG[i % 3], m: M4(T, Math.cos(a) * d, hh * .36, Math.sin(a) * d, 0, rand() * 6, 0, w, hh, w), c: 0x7f90a6 }); }
    const hillGeo = merge(T, hills); { const p = hillGeo.attributes.position, c = hillGeo.attributes.color; for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getZ(i)) > 118 && p.getY(i) > 31 + (RL.vnoise(p.getX(i) * .2, p.getY(i) * .2, p.getZ(i) * .2) - .5) * 14) c.setXYZ(i, .86, .9, .96); }
    const hillMesh = new T.Mesh(hillGeo, RL.skin(T, { rough: 1, bump: .5, scale: .55, mott: .35 })); hillMesh.raycast = () => {}; W.add(hillMesh);
    // mây khắp bầu trời, khinh khí cầu, đàn chim, diều
    const clouds = new T.Group(); W.add(clouds); const cloudM = RL.cloudMat(T);
    for (let k = 0; k < 22; k++) { const cm = RL.cloud(T, cloudM, k + 1, 13 + rand() * 9), a = rand() * 6.28, r = 60 + rand() * 80; cm.userData = { a, r, s: .003 + rand() * .006 }; cm.position.set(Math.cos(a) * r, 24 + rand() * 34, Math.sin(a) * r); clouds.add(cm); }
    const balloons = [[0xff5a5f, 0xffd23f], [0x4f7cff, 0xffffff], [0x22c55e, 0xffd23f], [0xb48cff, 0xff8fb7], [0xff7a2f, 0x2f5bd3]].map((cs, i) => {
      const g = new T.Group(); const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, y = t * 3.2; pts.push(new T.Vector2(Math.sin(Math.min(1, t * 1.15) * Math.PI * .92) * 1.5 * (t < .15 ? .35 + t * 4 : 1), y)); }
      const env = new T.Mesh((() => { const g = new T.LatheGeometry(pts, 48), p = g.attributes.position, C = new Float32Array(p.count * 3), c1 = new T.Color(cs[0]), c2 = new T.Color(cs[1]); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = .965 + .035 * Math.abs(Math.sin(a * 6)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); (Math.floor((a + 7) / .5236) % 2 ? c1 : c2).toArray(C, i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); return g; })(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); env.position.y = .6; g.add(env);
      const band = new T.Mesh(new T.TorusGeometry(1.48, .12, 6, 24), new T.MeshStandardMaterial({ color: cs[1], roughness: .6 })); band.rotation.x = Math.PI / 2; band.position.y = 2.2; g.add(band);
      const bk = new T.Mesh(new T.CylinderGeometry(.35, .3, .4, 8), new T.MeshStandardMaterial({ color: 0x8a5a2b })); bk.position.y = -.4; g.add(bk);
      W.add(g); return { g, a: i * 1.25, r: 22 + i * 9, h: 16 + (i % 3) * 7, s: .02 + i * .004 };
    });
    const birdG = new T.BufferGeometry(); birdG.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, -.5, .12, -.2, 0, 0, .15, 0, 0, 0, .5, .12, -.2, 0, 0, .15]), 3)); birdG.computeVertexNormals();
    const birdM = new T.MeshBasicMaterial({ color: 0x2b2b35, side: T.DoubleSide });
    const flocks = [0, 1, 2].map(f => { const g = new T.Group(); const bs = []; for (let i = 0; i < 7; i++) { const b = new T.Mesh(birdG, birdM); b.position.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * .9, (rand() - .5) * .4, -Math.ceil(i / 2) * .8); b.scale.setScalar(1.2); g.add(b); bs.push(b); } W.add(g); return { g, bs, a: f * 2.1, r: 18 + f * 10, h: 11 + f * 5, s: .07 - f * .012 }; });
    // đàn thú ở đồng cỏ ngoài: bò, cừu, gà, thỏ, heo
    const roam = [];
    const pasture = [['cow', 0xffffff, 1], ['cow', 0xffffff, .8], ['sheep', 'white', .9], ['sheep', 'cream', .8], ['sheep', 'black', .7], ['sheep', 'white', .6], ['chicken', 'white', .6], ['chicken', 'brown', .55], ['chicken', 'gold', .5], ['rabbit', 'white', .6], ['rabbit', 'brown', .55], ['pig', 'pink', .8], ['pig', 'spotted', .7], ['pig', 'brown', .65], ['cow', 0xffffff, .9], ['sheep', 'grey', .7]];
    pasture.forEach(([kind, tone, sc], i) => {
      const b = builders[kind]; if (!b) return; const m = b(T, { tone: typeof tone === 'string' ? tone : i % 3 === 1 && kind === 'cow' ? 'brown' : undefined, seed: 91 + i * 13, far: true }); m.root.scale.setScalar(sc * .8);
      let x = 22, z = 0; for (let k = 0; k < 40; k++) { [x, z] = ring(21, 31); if (Math.hypot(x + 14, z + 22) > 7) break; }
      m.root.position.set(x, 0, z); m.root.rotation.y = rand() * 6.28; W.add(m.root); roam.push({ m, home: [x, z], ph: rand() * 6, a: rand() * 6.28 });
    });
    const fog = scene.fog || (scene.fog = new T.Fog(0xcfe8ff, 60, 210));
    let isNight = false;
    return {
      setNight(night) {
        isNight = night;
        skyU.top.value.set(night ? 0x152466 : 0x2f7fff); skyU.mid.value.set(night ? 0x2c3d7e : 0xa9d6ff); skyU.bot.value.set(night ? 0x34457f : 0xeaf6ff);
        fog.color.set(night ? 0x2c3d7e : 0xcfe8ff); stars.visible = night;
        sunS.material.color.set(night ? 0xdfe6ff : 0xffffff); sunS.scale.setScalar(night ? 30 : 46); sunS.position.set(night ? -70 : 70, night ? 70 : 120, night ? -90 : 90);
        cloudM.forEach(m => m.color.set(night ? 0x8d98c0 : 0xffffff)); birdM.color.set(night ? 0x9aa3c8 : 0x2b2b35);
        ground.material.color.set(night ? 0x8fa0c0 : 0xffffff);
      },
      update(t, dt) {
        mills.forEach((h, i) => { h.rotation.z -= dt * (.6 + i * .2); });
        clouds.children.forEach(c => { c.userData.a += dt * c.userData.s; c.position.x = Math.cos(c.userData.a) * c.userData.r; c.position.z = Math.sin(c.userData.a) * c.userData.r; });
        balloons.forEach(b => { b.a += dt * b.s; b.g.position.set(Math.cos(b.a) * b.r, b.h + Math.sin(t * .4 + b.r) * 1.2, Math.sin(b.a) * b.r); b.g.rotation.y = -b.a; });
        flocks.forEach(f => { f.a += dt * f.s; f.g.position.set(Math.cos(f.a) * f.r, f.h + Math.sin(t * .6 + f.r) * .8, Math.sin(f.a) * f.r); f.g.rotation.y = -f.a + Math.PI; f.bs.forEach((b, i) => { b.rotation.z = Math.sin(t * 9 + i) * .45; }); });
        ducks.forEach(d => { const a = t * .25 + d.ph; d.d.position.set(-14 + Math.cos(a) * d.r * 1.3, .05 + Math.sin(t * 2 + d.ph) * .02, -22 + Math.sin(a) * d.r * .9); d.d.rotation.y = -a; });
        roam.forEach(r => { const mdl = r.m; r.a += dt * .12; mdl.root.position.x = r.home[0] + Math.cos(r.a + r.ph) * .9; mdl.root.position.z = r.home[1] + Math.sin(r.a + r.ph) * .9; mdl.root.rotation.y = -(r.a + r.ph) + Math.PI; const ph = t * 7 + r.ph; if (mdl.hop) mdl.hop.position.y = Math.abs(Math.sin(ph)) * .04; { const g = Math.max(0, Math.sin(t * .5 + r.ph)); if (mdl.neck) mdl.neck.rotation.x = g * .8; else if (mdl.body) mdl.body.rotation.x = g * .35; } if (mdl.legs) mdl.legs.forEach((p, i) => { p.rotation.x = ((i === 0 || i === 3) ? 1 : -1) * Math.sin(ph) * .4; }); if (mdl.tail) mdl.tail.rotation.z = Math.sin(t * 4 + r.ph) * .3; });
      }
    };
  }

  /* ---------------- DỰNG CẢNH ---------------- */
  const HERDS = {
    login: [{ style: 'grad', scale: 1 }, { tone: 'spotted', scale: .55 }, { tone: 'light', bow: true, scale: .5 }],
    hero: [{ style: 'scholar', scale: 1.05 }, { style: 'grad', scale: .9 }, { tone: 'spotted', scale: .55 }, { tone: 'brown', scale: .6 }, { tone: 'light', bow: true, scale: .5 }, { tone: 'pink', scale: .45 }],
    pig: [{ style: 'grad', scale: 1 }, { style: 'scholar', scale: .9 }, { tone: 'spotted', scale: .55 }, { tone: 'brown', scale: .55 }, { tone: 'light', bow: true, scale: .5 }],
    mix: [{ animal: 'pig', style: 'scholar', scale: 1 }, { animal: 'cow', scale: .95 }, { animal: 'sheep', tone: 'white', scale: .8 }, { animal: 'sheep', tone: 'black', scale: .55 }, { animal: 'chicken', scale: .5 }, { animal: 'chicken', tone: 'brown', scale: .45 }, { animal: 'chicken', tone: 'gold', scale: .4 }, { animal: 'rabbit', scale: .55 }, { animal: 'rabbit', tone: 'brown', scale: .5 }, { animal: 'pig', tone: 'spotted', scale: .55 }, { animal: 'pig', tone: 'light', bow: true, scale: .5 }],
    sheep: [{ tone: 'white', grad: true, scale: 1 }, { tone: 'cream', bell: true, scale: .9 }, { tone: 'black', scale: .85 }, { tone: 'white', scale: .55 }, { tone: 'grey', scale: .6 }, { tone: 'white', bell: true, scale: .5 }]
  };
  const mount = (host, opts) => RL.queue(host, () => build(host, opts));
  async function build(host, opts = {}) {
    const T = await loadThree(); await RL.load(T);
    const animal = opts.animal || 'pig';
    const canvas = document.createElement('canvas'); canvas.className = 'stfarm-canvas'; canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', (opts.preset === 'mix' ? 'Nông trại 3D có heo, bò, cừu, gà và thỏ' : animal === 'sheep' ? 'Khu vườn 3D có đàn cừu' : 'Khu vườn 3D có đàn heo StudyT') + '. Kéo để xoay 360°, bấm vào con vật để nó nhảy và kêu.');
    host.append(canvas);
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: RL.smooth(), alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); throw e; }
    renderer.debug.checkShaderErrors = false; // đọc nhật ký biên dịch bắt trang chờ card màn hình
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(opts.world ? 42 : 32, 1, .1, opts.world ? 480 : 120), gov = RL.governor(renderer, scene, Math.min(devicePixelRatio || 1, 1.5));
    let oW = host.clientWidth, oH = host.clientHeight; if (oW && oH) renderer.setSize(oW, oH, false); // đặt cỡ trước khi biên dịch, đổi cỡ lúc đang biên dịch là trang đứng
    const hemi = new T.HemisphereLight(0xe8f4ff, 0x5a7a3a, 1.1); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, 2.6); sun.position.set(6, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(opts.lite ? 1024 : 2048, opts.lite ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 35 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun);
    const rim = new T.DirectionalLight(0xbcd8ff, 1.1); rim.position.set(-7, 5, -6); scene.add(rim);
    const envRT = RL.env(T, renderer, scene, {});
    const glowL = new T.PointLight(0xffb45a, 0, 9, 1.6); glowL.position.set(0, 2.2, 0); scene.add(glowL);
    const rand = rng(opts.seed || 2078);
    if (opts.world) scene.fog = new T.Fog(0xcfe8ff, 60, 210); // có sương từ đầu thì vật liệu của khu vườn chỉ biên dịch một lần
    await RL.nap(); const garden = buildGarden(T, scene, rand, opts); await RL.nap(); await RL.prep(renderer, scene, cam);
    const world = opts.world ? buildWorld(T, scene, rng((opts.seed || 2078) + 99), AN) : null; if (world) { await RL.nap(); await RL.prep(renderer, scene, cam); }
    function applyTheme() {
      const night = opts.night != null ? opts.night : isDark();
      garden.setNight(night); if (world) world.setNight(night);
      hemi.color.set(night ? 0xdcdcff : 0xe8f4ff); hemi.groundColor.set(night ? 0x2c3a30 : 0x5a7a3a); hemi.intensity = night ? .6 : .5; scene.environmentIntensity = night ? .28 : .6;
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
    const herd = [];
    for (let i = 0; i < herdDef.length; i++) {
      const d = herdDef[i]; if (i) await RL.nap();
      const kind = d.animal || animal, model = (AN[kind] || AN.pig)(T, { ...d, seed: 11 + i * 7, lite: !!opts.world });
      const size = (d.scale || 1) * .72; model.root.scale.setScalar(size);
      const [x, z] = i === 0 ? [0, .9] : spot(.6);
      scene.add(model.root);
      herd.push({ model, d, size, pos: new T.Vector3(x, 0, z), yaw: i === 0 ? .2 : rand() * 6.28, mode: 'idle', until: 1 + rand() * 3, target: null, food: null, jumps: 0, jt: 0, walkStart: 0, blink: 2 + rand() * 3, ph: rand() * 6 });
    }
    const foods = [];
    if (herdDef.some(d => (d.animal || animal) === 'pig')) for (let i = 0; i < 5; i++) { const f = makeFood(T, i % 2 ? 'carrot' : 'apple'); const [x, z] = spot(.4); f.position.set(x, 0, z); f.rotation.y = rand() * 6.28; scene.add(f); foods.push({ g: f, left: 1, back: 0, busy: false }); }

    // máy quay + thao tác
    let yaw = opts.yaw != null ? opts.yaw : .35, pitch = opts.pitch || .32, vy = 0, lastInput = -9, zoom = 1;
    const ptr = { id: null, x: 0, y: 0, moved: 0 };
    canvas.addEventListener('pointerdown', e => { ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = 0; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas.classList.add('grab'); lastInput = now(); audio(); });
    canvas.addEventListener('pointermove', e => { if (ptr.id !== e.pointerId) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved += Math.abs(dx) + Math.abs(dy); vy = -dx * .009; yaw += vy; pitch = clamp(pitch + dy * .005, opts.world ? -.75 : .08, opts.world ? 1.42 : .95); lastInput = now(); });
    const up = e => { if (ptr.id !== e.pointerId) return; ptr.id = null; canvas.classList.remove('grab'); if (ptr.moved < 7) poke(e); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { ptr.id = null; canvas.classList.remove('grab'); });
    if (opts.world) canvas.addEventListener('wheel', e => { if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return; e.preventDefault(); zoom = clamp(zoom * (1 + Math.sign(e.deltaY) * .08), .55, 1.35); lastInput = now(); }, { passive: false });
    canvas.addEventListener('keydown', e => { if (opts.world && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); pitch = clamp(pitch + (e.key === 'ArrowUp' ? -.12 : .12), -.75, 1.42); lastInput = now(); return; } if (e.key === 'ArrowLeft') { yaw -= .2; lastInput = now(); } else if (e.key === 'ArrowRight') { yaw += .2; lastInput = now(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cheer(herd[Math.floor(Math.random() * herd.length)]); } });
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
    let prev = now(), raf = 0, visible = true, running = true, ready = false;
    const loop = () => { if (ready && !raf && running && visible && !document.hidden) raf = RL.frame(canvas, frame); };
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; prev = now(); loop(); }, { threshold: .01 }); io.observe(canvas);
    let curTY = .9, curFW = 5.6;
    const ro = RL.fit(host, canvas, (W, H) => { const re = W !== oW || H !== oH; if (re) { oW = W; oH = H; renderer.setSize(W, H, false); } cam.aspect = W / H; const sh = typeof opts.shift === 'function' ? opts.shift(W, H) : (opts.shift || 0); if (sh) cam.setViewOffset(W, H, -W * sh, 0, W, H); else cam.clearViewOffset(); curTY = typeof opts.targetY === 'function' ? opts.targetY(W, H) : (opts.targetY != null ? opts.targetY : .9); curFW = typeof opts.frameW === 'function' ? opts.frameW(W, H) : (opts.frameW || 5.6); cam.updateProjectionMatrix(); if (re && ready) { RL.wake(canvas); if (raf) { RL.drop(raf); frame(); } } });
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
      herd.forEach(b => { if (b === a) return; const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz), need = a.size * (a.model.len || .85) * .78 + b.size * (b.model.len || .85) * .78; if (d < need && d > 1e-4) { const k = (need - d) * .5; a.pos.x += dx / d * k; a.pos.z += dz / d * k; } });
      const rr = Math.hypot(a.pos.x, a.pos.z), lim = garden.R - .9; if (rr > lim) { a.pos.x *= lim / rr; a.pos.z *= lim / rr; }
      mdl.root.position.copy(a.pos); mdl.root.rotation.y = a.yaw;
      mdl.hop.position.y = hopY + bob; mdl.hop.scale.set(1 + (1 - squash) * .6, squash, 1 + (1 - squash) * .6);
      if (mdl.neck) { // cúi cổ khi ăn, quay đầu nhìn quanh, thở
        const look = a.mode === 'idle' ? Math.sin(t * .5 + a.ph) * .35 + Math.sin(t * .23 + a.ph * 2) * .2 : 0, br = Math.sin(t * 1.9 + a.ph);
        a.nx = lerp(a.nx || 0, tilt * (mdl.bird ? 2.6 : mdl.kind === 'cow' ? 2.1 : 1.5), .12); a.ny = lerp(a.ny || 0, look, .05);
        mdl.neck.rotation.set(a.nx + (walking ? Math.sin(t * 9) * .03 : 0), a.ny * .5, 0); mdl.head.rotation.set(-a.nx * .18, a.ny * .6, Math.sin(t * .4 + a.ph) * .05);
        mdl.body.rotation.set(tilt * (mdl.bird ? .9 : .12), 0, sway * .45); mdl.body.scale.set(1 + br * .008, 1 + br * .006, 1);
      } else mdl.body.rotation.set(tilt, 0, sway);
      const holding = mdl.book && a.mode !== 'jump';
      mdl.arms.forEach((p, i) => { const s = i ? 1 : -1; p.rotation.z = holding ? s * -.35 : s * (arm * .6) + (a.mode === 'eat' ? s * .5 : 0); p.rotation.x = walking && !holding ? (i ? 1 : -1) * Math.sin(t * 9) * .3 : 0; p.rotation.y = holding ? s * .9 : 0; });
      if (mdl.book) mdl.book.visible = true;
      if (mdl.legs.length === 4) mdl.legs.forEach((p, i) => { p.rotation.x = ((i === 0 || i === 3) ? 1 : -1) * leg * .62; });
      else mdl.legs.forEach((p, i) => { p.rotation.x = (i ? 1 : -1) * leg; });
      const flick = Math.max(0, Math.sin(t * 1.7 + a.ph)) ** 18;
      mdl.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = -s * ((mdl.earBase || 0) + flick * .35 + (a.mode === 'jump' ? .25 : 0)); });
      mdl.tail.rotation.z = mdl.kind === 'pig' ? Math.sin(t * (a.mode === 'idle' ? 5 : 11) + a.ph) * .5 : Math.sin(t * (mdl.kind === 'cow' ? 3 : 14)) * (mdl.kind === 'cow' ? .35 : .25);
      if (t > a.blink) a.blink = t + 2.2 + Math.random() * 3;
      const bl = a.blink - t < .14 ? .12 : 1; mdl.eyes.forEach(e => { e.scale.y = lerp(e.scale.y, bl, .6); });
      if (mdl.hang) { mdl.hang.rotation.z = Math.sin(t * 2.1) * .12 - (hopY > .1 ? .5 : 0) + sway * 2; mdl.hang.rotation.x = Math.cos(t * 1.7) * .08; }
      if (mdl.book) mdl.book.rotation.x = -.55 + Math.sin(t * 1.3) * .05;
    }
    function frame() {
      raf = 0; if (!running || !visible || document.hidden) return;
      const t = now(), dt = Math.min(.09, t - prev), beat = dt * 60; prev = t;
      herd.forEach(a => stepAnimal(a, t, dt));
      foods.forEach(f => { if (f.back && t > f.back) { const [x, z] = spot(.4); f.g.position.set(x, 0, z); f.g.visible = true; f.back = 0; f.left = 1; f.g.scale.setScalar(.01); } if (!f.back && f.g.visible && !f.busy && f.g.scale.x < 1) f.g.scale.setScalar(Math.min(1, f.g.scale.x + dt * 2)); });
      garden.update(t, dt); if (world) world.update(t, dt);
      if (t - lastInput > 3 && !reduced()) yaw += dt * (opts.spin || .08);
      if (ptr.id === null) { yaw += vy * beat; vy *= .9 ** beat; }
      // khung hình: vườn phủ kín chiều ngang của ô
      const tanV = Math.tan(cam.fov * Math.PI / 360), tanH = tanV * cam.aspect;
      const fw = curFW, fh = opts.frameH || 3.2;
      const dist = clamp(Math.min(fw / tanH, fh / tanV * 1.6), 5.5, 22) * zoom;
      const ty = curTY;
      if (world) {
        // nhìn lên trời: máy quay hạ sát mặt cỏ rồi ngửa lên; nhìn xuống: bay lên cao nhìn từ trên xuống
        const pe = Math.max(pitch, .03), up = Math.max(0, .03 - pitch);
        cam.position.set(Math.sin(yaw) * Math.cos(pe) * dist, Math.max(.35, ty + Math.sin(pe) * dist), Math.cos(yaw) * Math.cos(pe) * dist);
        cam.lookAt(0, ty + Math.tan(up * .55) * dist, 0);
      } else {
        cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
        cam.lookAt(0, ty, 0);
      }
      gov.tick(); renderer.render(scene, cam);
      loop();
    }
    const onVis = () => { prev = now(); loop(); }; document.addEventListener('visibilitychange', onVis);
    /* biên dịch vật liệu ở luồng nền rồi mới vẽ, trang không bị khựng */
    canvas.style.opacity = '0'; canvas.style.transition = 'opacity .5s';
    gov.tick();
    await RL.warm(T, renderer, scene, cam, () => canvas.isConnected); ready = true; prev = now(); loop(); canvas.style.opacity = '1';
    return {
      animal, _x: { T, renderer, scene, cam, gov, world },
      pause() { running = false; RL.drop(raf); raf = 0; },
      resume() { if (!running) { running = true; prev = now(); loop(); } },
      cheer: (i = 0) => cheer(herd[i] || herd[0]),
      jump: () => cheer(herd[0]),
      face() { yaw = herd[0].yaw; lastInput = now(); },
      dispose() { running = false; RL.drop(raf); io.disconnect(); ro.disconnect(); if (themeObs) themeObs.disconnect(); document.removeEventListener('visibilitychange', onVis); if (envRT) envRT.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); }
    };
  }

  /* ---------------- gắn vào trang ---------------- */
  const authed = () => document.body.classList.contains('authed');
  const booting = () => document.documentElement.classList.contains('st-boot');
  const slots = [
    { sel: '#stux-guest', when: () => !authed() && !booting(), opts: () => ({ preset: 'mix', world: true, crops: true, seed: 2077, pitch: .3, spin: .05, frameW: w => w < 700 ? 8 : 12, frameH: 5, shift: w => w < 700 ? 0 : .2, targetY: w => w < 700 ? 1.4 : 1.1 }), cls: 'stworld-on', hostCls: 'stworld-host' },
    { sel: '#stux-dashboard .stux-hero', when: authed, opts: () => ({ preset: 'hero', pitch: .5, frameW: 7.2, frameH: 4.4, shift: w => w < 640 ? 0 : .17, lite: true, targetY: w => w < 640 ? 2.2 : 1.0, seed: 3301 }), cls: 'stfarm-on', hostCls: 'stfarm-host' },
    { sel: '#stux-dashboard .stux-banner', when: authed, opts: () => ({ animal: isDark() ? 'pig' : 'sheep', pitch: .44, frameW: w => w < 380 ? 5.4 : 6.6, shift: w => w < 380 ? 0 : -.22, lite: true, targetY: w => w < 380 ? -.2 : .9, seed: 4402 }), cls: 'stfarm-on', hostCls: 'stfarm-host', retheme: true }
  ];
  const live = new Map();
  const shown = el => el && el.isConnected && (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
  const near = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight + 120 && r.bottom > -120; }; // cảnh nằm dưới màn hình thì cuộn tới mới dựng
  async function attach(slot, el) {
    const rec = { ctrl: null, busy: true, animal: null, host: null }; live.set(el, rec);
    const host = document.createElement('div'); host.className = slot.hostCls + ' stfarm-any'; host.setAttribute('aria-hidden', 'false'); el.prepend(host); rec.host = host;
    /* v98: bật khung 3D ngay (nền trời sẵn), cảnh hiện dần vào; ảnh heo chỉ dùng khi máy không dựng được 3D */
    el.classList.add(slot.cls);
    host.classList.add(isDark() ? 'stfarm-night' : 'stfarm-day');
    await new Promise(r => setTimeout(r, 40)); /* cho trang vẽ xong nền trời rồi mới dựng cảnh */
    try { rec.ctrl = await mount(host, slot.opts()); rec.animal = rec.ctrl.animal; if (slot.cls === 'stworld-on') { window.StudyTPig3D.ctrl = rec.ctrl; const hint = document.createElement('div'); hint.className = 'stux-world-hint'; hint.textContent = 'Kéo để xoay 360° · kéo lên để ngắm bầu trời, kéo xuống để nhìn toàn nông trại · bấm vào con vật'; el.append(hint); const off = () => { hint.style.opacity = '0'; setTimeout(() => hint.remove(), 700); }; host.addEventListener('pointerdown', off, { once: true }); setTimeout(off, 9000); } }
    catch (e) { console.warn('[StudyT Farm]', e); host.remove(); el.classList.remove(slot.cls); el.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); document.documentElement.classList.add('st-no3d'); rec.failed = true; }
    rec.busy = false;
  }
  function tick() {
    slots.forEach(slot => {
      document.querySelectorAll(slot.sel).forEach(el => {
        if (booting()) { if (authed() && slot.when()) el.classList.add(slot.cls); return; } /* đang mở lại trang: giữ sẵn bố cục, chưa dựng 3D */
        const rec = live.get(el), show = slot.when() && shown(el);
        if (!rec) { if (show && near(el)) attach(slot, el); return; }
        if (rec.busy || rec.failed || !rec.ctrl) return;
        if (slot.retheme && rec.animal !== (isDark() ? 'pig' : 'sheep')) { rec.ctrl.dispose(); rec.host.remove(); live.delete(el); el.classList.remove(slot.cls); if (show) attach(slot, el); return; }
        if (show) rec.ctrl.resume(); else rec.ctrl.pause();
      });
    });
    live.forEach((rec, el) => { if (!el.isConnected) { if (rec.ctrl) rec.ctrl.dispose(); live.delete(el); } });
  }
  window.StudyTFarm = { mount, oink, baa, moo, cluck, squeak, tick };
  window.StudyTPig3D = { attach: tick, ctrl: null };
  const start = () => { tick(); setInterval(tick, 1200); new MutationObserver(() => setTimeout(tick, 0)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] }); new MutationObserver(() => setTimeout(tick, 0)).observe(document.body, { attributes: true, attributeFilter: ['class'] }); };
  if (document.readyState === 'complete' || document.readyState === 'interactive' && document.getElementById('stux-guest')) start(); else document.addEventListener('DOMContentLoaded', start);
})();
