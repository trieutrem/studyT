/* StudyT Life 3D (v80) — vòng đời 3D xoay 360° cho popup "Vòng đời" ở ô Hôm nay.
   Loài: gà, hướng dương, rùa biển, ong mật, chim cánh cụt hoàng đế (khác các loài ở trang Thành tích).
   Mỗi loài là một cảnh dựng bằng hình khối three.js; g = 0 → 1 là tiến trình lớn lên, các bộ phận biến hình liên tục. */
(() => {
  'use strict';
  if (window.StudyTLife) return;
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const band = (x, a, b, c, d) => ss(a, b, x) * (1 - ss(c, d, x));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  const LIST = [['chicken', '🐔', 'Gà'], ['sunflower', '🌻', 'Hướng dương'], ['turtle', '🐢', 'Rùa biển'], ['bee', '🐝', 'Ong mật'], ['penguin', '🐧', 'Chim cánh cụt']];
  const STAGES = {
    chicken: [[0, 'Trứng', 'Gà mái đẻ trứng vào ổ rơm ấm'], [.16, 'Phôi phát triển', 'Sau khoảng 2 ngày ấp, tim phôi bắt đầu đập'], [.34, 'Nở', 'Ngày thứ 21, gà con mổ vỏ chui ra'], [.5, 'Gà con', 'Lông tơ vàng, theo mẹ tập mổ thóc'], [.7, 'Gà giò', 'Lông vũ mọc dần, mào bắt đầu nhú'], [.86, 'Gà trưởng thành', 'Khoảng 5 tháng tuổi, gà mái bắt đầu đẻ trứng']],
    sunflower: [[0, 'Hạt', 'Hạt hướng dương sọc đen trắng được gieo xuống đất'], [.14, 'Nảy mầm', 'Rễ đâm xuống, hai lá mầm đội đất vươn lên'], [.3, 'Cây non', 'Thân lớn nhanh, lá thật mọc thành từng cặp'], [.5, 'Nụ hoa', 'Nụ xanh quay theo hướng mặt trời'], [.68, 'Nở hoa', 'Cánh vàng xoè ra, ong bay đến lấy mật'], [.86, 'Kết hạt', 'Cánh héo, đầu hoa cúi xuống, đầy hạt chín']],
    turtle: [[0, 'Đẻ trứng', 'Rùa mẹ đào hố trên cát, đẻ khoảng 100 trứng'], [.18, 'Ấp trong cát', 'Hơi ấm của cát ấp trứng khoảng 60 ngày'], [.36, 'Rùa con nở', 'Rùa con phá vỏ, cùng nhau ngoi lên mặt cát'], [.52, 'Ra biển', 'Rùa con bò thật nhanh về phía sóng'], [.7, 'Rùa non', 'Lớn lên ngoài đại dương rộng lớn'], [.86, 'Rùa trưởng thành', 'Sau 20–30 năm, quay về bãi biển nơi mình nở']],
    bee: [[0, 'Trứng', 'Ong chúa đẻ một trứng nhỏ dựng đứng trong ô sáp'], [.16, 'Ấu trùng', 'Ong thợ mớm sữa ong chúa, ấu trùng lớn rất nhanh'], [.38, 'Nhộng', 'Ô được vít nắp sáp, bên trong hình thành mắt, cánh, chân'], [.62, 'Ong non chui ra', 'Khoảng ngày 21, ong cắn nắp sáp chui ra'], [.78, 'Ong thợ', 'Bay đi hút mật, lấy phấn hoa nuôi cả tổ']],
    penguin: [[0, 'Trứng', 'Chim mẹ đẻ một trứng rồi trao cho chim bố'], [.14, 'Ấp trứng', 'Chim bố giữ trứng trên chân, dưới nếp da bụng suốt mùa đông'], [.34, 'Nở', 'Sau khoảng 65 ngày, chim non mổ vỏ chui ra'], [.48, 'Chim non lông tơ', 'Lông tơ xám, mặt trắng, đứng sát bố cho ấm'], [.68, 'Thay lông', 'Lông tơ rụng dần, lộ lớp lông chống nước'], [.84, 'Trưởng thành', 'Bơi lặn giỏi, sẵn sàng ra biển kiếm ăn']]
  };
  function stageOf(kind, g) { const s = STAGES[kind]; let i = 0; s.forEach((x, k) => { if (g >= x[0] - 1e-6) i = k; }); return { i, name: s[i][1], desc: s[i][2] }; }

  /* ---------- bộ công cụ dựng hình ---------- */
  function kit(T) {
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });
    const P = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .45, ...o });
    const add = (geo, mat, parent, p, s, r) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; if (p) m.position.set(p[0], p[1], p[2]); if (s != null) { if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(s[0], s[1], s[2]); } if (r) m.rotation.set(r[0], r[1], r[2]); parent.add(m); return m; };
    const G = (parent, p) => { const g = new T.Group(); if (p) g.position.set(p[0], p[1], p[2]); parent.add(g); return g; };
    const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } return t; };
    const sph = (r = 1, a = 24, b = 18) => new T.SphereGeometry(r, a, b);
    const vis = (o, s) => { o.visible = s > .003; o.scale.setScalar(Math.max(s, .0001)); };
    const noise = (base, dots, rep) => tex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = rng(7); for (let i = 0; i < 2600; i++) { c.fillStyle = dots[i % dots.length]; c.globalAlpha = .25 + r() * .5; c.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); } c.globalAlpha = 1; }, rep);
    function grass(parent, n, rIn, rOut, seed, skip) {
      const r = rng(seed), geo = new T.PlaneGeometry(.026, 1, 1, 4); geo.translate(0, .5, 0); { const p = geo.attributes.position, nn = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * y * .92)); p.setZ(i, y * y * .09); nn.setXYZ(i, 0, .94, .34); } }
      n = Math.round(n * 2.6);
      const mat = M(0xffffff, { roughness: .9, side: T.DoubleSide, envMapIntensity: .5 }), im = new T.InstancedMesh(geo, mat, n), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color(); let k = 0;
      for (let i = 0; i < n * 3 && k < n; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(lerp(rIn * rIn, rOut * rOut, r())); if (skip && skip(a, d)) continue;
        if (RL && !k) RL.leafMat(T, mat); const h = .05 + r() * .13; e.set((r() - .5) * .5, r() * 6, (r() - .5) * .5); q.setFromEuler(e);
        m4.compose(new T.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d), q, new T.Vector3(1, h, 1)); im.setMatrixAt(k, m4); im.setColorAt(k, col.setHSL(.215 + r() * .07, .5 + r() * .2, .07 + r() * .1)); k++;
      }
      im.count = k; im.receiveShadow = true; parent.add(im); return im;
    }
    return { M, P, add, G, tex, sph, vis, noise, grass };
  }

  /* ================= v98: SINH VẬT CHÂN THẬT (cần StudyTReal) ================= */
  const RL = window.StudyTReal, AN = window.StudyTAnimals;
  const put = (o, p, r, s) => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s != null) { if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(...s); } return o; };
  const shadowed = m => { m.castShadow = m.receiveShadow = true; return m; };
  const eyePair = (T, parent, x, y, z, yaw, r, o) => [-1, 1].forEach(s => { const e = RL.eyeball(T, r, o); put(e, [s * x, y, z], [0, s * yaw, 0]); parent.add(e); });

  /* gà con lông tơ */
  const chickParts = () => [{ e: [0, .33, -.01], r: [.215, .2, .25], k: 0 }, { a: [0, .42, .1], b: [0, .6, .16], r: [.15, .13], k: .08, b1: 1, wk: .16 }, { e: [0, .625, .165], r: [.145, .14, .15], k: .06, b1: 1, wk: .1 }, { e: [.2, .35, -.02], r: [.045, .1, .15], k: .03, m: 1, rot: [-.25, 0, 0] }, { e: [0, .42, -.24], r: [.07, .06, .08], k: .09 }, { e: [.075, .23, .02], r: [.07, .08, .075], k: .06, m: 1 }];
  function buildHenReal(T, k) {
    const root = new T.Group(), body = new T.Group(); root.add(body);
    // gà con
    const cg = new T.Group(); body.add(cg);
    const geo = RL.sdf(T, 'Lchick', chickParts, { res: 46, nb: 2 }), cm = RL.skin(T, { color: 0xf0c352, rough: .9, bump: .006, scale: 60 });
    const C = RL.creature(T, cg, geo, cm, [{ p: [0, .3, 0] }, { p: [0, .46, .11], parent: 0 }]);
    RL.fur(T, C.mesh, { len: .055, den: 95, layers: 12, thick: .62, color: 0xf6d06a, root: .62, tip: 0xfff3c4, comb: [0, -.7, -.6], curl: 14 });
    const ch = RL.hang(T, C.bones[1], [0, .46, .11]), horn = RL.skin(T, { color: 0xe0a77a, rough: .45, bump: .001, vc: false });
    ch.add(put(shadowed(new T.Mesh(RL.sdf(T, 'Lcbeak', [{ a: [0, 0, 0], b: [0, -.018, .075], r: [.034, .006], k: 0 }, { a: [0, -.022, 0], b: [0, -.03, .058], r: [.024, .006], k: .006 }], { res: 26 }), horn)), [0, .615, .29]));
    eyePair(T, ch, .112, .65, .235, 1.15, .025, { iris: '#1a0f0a', ir: .98, pupil: 'big' });
    const legM = RL.skin(T, { color: 0xe3a45c, rough: .6, bump: .008, scale: 90, vc: false }), lp = [{ a: [0, .03, 0], b: [0, -.05, -.01], r: [.03, .02], k: 0 }, { a: [0, -.05, -.01], b: [0, -.15, 0], r: [.014, .013], k: .01 }, { a: [0, -.152, 0], b: [0, -.155, -.05], r: [.011, .006], k: .01 }]; [-.5, 0, .5].forEach(a => lp.push({ a: [0, -.152, 0], b: [Math.sin(a) * .09, -.156, Math.cos(a) * .1], r: [.012, .007], k: .01 }));
    const cl = [-1, 1].map(s => { const l = put(new T.Group(), [s * .085, .165, .02]); cg.add(l); l.add(shadowed(new T.Mesh(RL.sdf(T, 'Lcleg', lp, { res: 34 }), legM))); return l; });
    // gà lớn
    const A = AN.chicken(T, { tone: 'brown', lite: true }), ag = put(new T.Group(), [0, 0, 0], null, .4); ag.add(A.root); body.add(ag);
    let mix = 1;
    return {
      root, body, legs: A.legs,
      setAge(a) { mix = ss(.44, .56, a); cg.visible = mix < .995; ag.visible = mix > .005; cg.scale.setScalar(Math.max(.001, lerp(1, 1.02, a) * (1 - mix * mix))); ag.scale.setScalar(Math.max(.001, .4 * lerp(.86, 1, ss(.5, 1, a)) * Math.sqrt(mix))); },
      anim(t, ph, walk) {
        const p = Math.pow(Math.max(0, Math.sin(t * 2.6 + ph)), 6), ly = Math.sin(t * .9 + ph) * .35 * (1 - p), st = Math.sin(t * 9 + ph) * .45 * walk;
        C.bones[1].rotation.set(p * .9, ly, 0); A.neck.rotation.x = p * 1.05; A.head.rotation.set(p * .35, ly, 0);
        [cl, A.legs].forEach(L => { L[0].rotation.x = st; L[1].rotation.x = -st; }); body.position.y = Math.abs(Math.sin(t * 9 + ph)) * .02 * walk;
        A.arms.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.max(0, Math.sin(t * 1.3 + ph * 2)) ** 12 * .7; });
      }
    };
  }

  /* chim cánh cụt hoàng đế */
  const penParts = chick => () => [
    { e: [0, .42, -.01], r: chick ? [.29, .38, .27] : [.262, .4, .235], k: 0 }, { e: [0, .7, .005], r: chick ? [.235, .24, .21] : [.215, .25, .19], k: .12 }, { e: [0, .2, .0], r: [.235, .17, .215], k: .12 },
    { a: [0, .82, .0], b: [0, 1.03, .025], r: chick ? [.17, .13] : [.145, .1], k: .12, b1: 1, wk: .3 }, { e: [0, 1.065, .04], r: chick ? [.135, .125, .14] : [.108, .1, .135], k: .06, b1: 1, wk: .2 },
    { a: [0, .1, -.17], b: [0, .02, -.29], r: [.075, .022], k: .06 }, { e: [.1, .07, .05], r: [.085, .07, .1], k: .06, m: 1 }
  ];
  const penPaint = (x, y, z, nx, ny, nz, c) => {
    const set = (r, g, b, w) => { c[0] += (r - c[0]) * w; c[1] += (g - c[1]) * w; c[2] += (b - c[2]) * w; };
    const back = [.028, .034, .046], a = Math.abs(Math.atan2(x, z + .06)), lim = lerp(1.32, .92, ss(.55, .9, y)); set(...back, 1);
    if (y < .97) { const w = 1 - ss(lim - .07, lim + .07, a); set(.86, .85, .8, w * ss(.0, .06, y)); const yw = w * ss(.66, .86, y); set(.95, .72, .28, yw * .75); set(...back, w * ss(.885, .93, y)); }
    // vệt cam hai bên cổ
    const ax = Math.abs(x), e = Math.hypot((ax - .115) / .06, (y - .985) / .075, (z + .005) / .06); set(1, .47, .06, 1 - ss(.75, 1.05, e)); const e2 = Math.hypot((ax - .12) / .05, (y - .9) / .07, (z - .035) / .06); set(.98, .74, .3, (1 - ss(.6, 1.1, e2)) * .9);
  };
  const penChickPaint = (x, y, z, nx, ny, nz, c) => {
    const m = (r, g, b, w) => { c[0] += (r - c[0]) * w; c[1] += (g - c[1]) * w; c[2] += (b - c[2]) * w; }; m(.36, .38, .42, 1); m(.62, .64, .67, (1 - ss(.8, 1.3, Math.abs(Math.atan2(x, z + .06)))) * (1 - ss(.75, .9, y)));
    if (y > .9) { m(.03, .032, .04, ss(.9, .97, y)); const ax = Math.abs(x), f = Math.hypot((ax - .075) / .085, (y - 1.05) / .085, (z - .1) / .11); m(.93, .93, .92, 1 - ss(.8, 1.02, f)); }
  };
  function buildPenguinReal(T, k) {
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const mk = chick => {
      const g = new T.Group(); body.add(g); const geo = RL.sdf(T, chick ? 'Lpchick' : 'Lpen', penParts(chick), { res: chick ? 50 : 60, nb: 2, paint: chick ? penChickPaint : penPaint });
      const c = RL.creature(T, g, geo, RL.skin(T, { color: 0xffffff, rough: chick ? .95 : .5, bump: .004, scale: 90, mott: .12 }), [{ p: [0, .4, 0] }, { p: [0, .88, .01], parent: 0 }]);
      RL.fur(T, c.mesh, chick ? { len: .055, den: 100, layers: 13, thick: .62, root: .6, curl: 12, comb: [0, -.8, -.2] } : { len: .011, den: 230, layers: 5, thick: .72, root: .75, rough: .5, comb: [0, -1.4, -.1] });
      const hd = RL.hang(T, c.bones[1], [0, .88, .01]), bk = RL.skin(T, { color: 0x15161a, rough: .32, bump: .001, vc: false }), or = RL.skin(T, { color: chick ? 0x2a2a2e : 0xe2743a, rough: .4, bump: .001, vc: false }), L = chick ? .06 : .15;
      hd.add(put(shadowed(new T.Mesh(RL.sdf(T, 'Lpbk' + (chick ? 'c' : ''), [{ a: [0, 0, 0], b: [0, .002, L * .6], r: [chick ? .026 : .024, .013], k: 0 }, { a: [0, .002, L * .6], b: [0, -.018, L], r: [.013, .006], k: .008 }], { res: 34 }), bk)), [0, 1.055, .155])); hd.add(put(shadowed(new T.Mesh(RL.sdf(T, 'Lpbo' + (chick ? 'c' : ''), [{ a: [0, 0, 0], b: [0, -.012, L * .86], r: [.016, .005], k: 0 }], { res: 26 }), or)), [0, 1.036, .155]));
      eyePair(T, hd, chick ? .098 : .083, 1.082, chick ? .125 : .115, .95, chick ? .017 : .0145, { iris: '#3a2210', ir: .92, pupil: 'big' });
      const fg = RL.sdf(T, 'Lpfl' + (chick ? 'c' : ''), [{ e: [0, -.03, 0], r: [.03, .06, .055], k: 0 }, { e: [.004, -.2, -.004], r: [.018, chick ? .15 : .225, .066], k: .04, rot: [.06, 0, 0] }], { res: 40, paint: (x, y, z, nx, ny, nz, c) => { const w = chick ? [.34, .36, .4] : nx < -.25 ? [.78, .77, .74] : [.03, .036, .05]; for (let i = 0; i < 3; i++) c[i] = w[i]; } });
      const flips = [-1, 1].map(s => { const f = put(new T.Group(), [s * (chick ? .245 : .222), .74, .005]); g.add(f); const m = shadowed(new T.Mesh(fg, RL.skin(T, { color: 0xffffff, rough: .6, bump: .004, scale: 110 }))); m.scale.x = s; f.add(m); f.userData.s = s; if (chick) RL.fur(T, m, { len: .03, den: 110, layers: 7, thick: .6, root: .6 }); return f; });
      const ftp = [{ a: [0, .05, -.03], b: [0, .03, .03], r: [.05, .045], k: 0 }]; [-.42, 0, .42].forEach(a => { ftp.push({ a: [Math.sin(a) * .03, .03, .03], b: [Math.sin(a) * .12, .017, .03 + Math.cos(a) * .115], r: [.032, .017], k: .025 }, { a: [Math.sin(a) * .13, .017, .04 + Math.cos(a) * .12], b: [Math.sin(a) * .145, .006, .04 + Math.cos(a) * .15], r: [.011, .003], k: .006, c: 0x555555 }); });
      [-1, 1].forEach(s => g.add(put(shadowed(new T.Mesh(RL.sdf(T, 'Lpft', ftp, { res: 38 }), RL.skin(T, { color: 0x24262b, rough: .75, bump: .012, scale: 90 }))), [s * .105, 0, .06], [0, s * .22, 0])));
      return { g, head: c.bones[1], flips };
    };
    const A = mk(false); let B = null, mix = 1; const head = new T.Object3D();
    return {
      root, body, head, flips: A.flips,
      setAge(a) { if (a < .8 && !B) B = mk(true); mix = ss(.52, .66, a); A.g.visible = mix > .005; if (B) B.g.visible = mix < .995; A.g.scale.setScalar(Math.max(.001, lerp(.86, 1, ss(.55, 1, a)) * Math.sqrt(mix))); if (B) B.g.scale.setScalar(Math.max(.001, .92 * (1 - mix * mix))); },
      anim(t, ph, walk) { body.rotation.z = Math.sin(t * (walk ? 6 : 1.4) + ph) * (walk ? .1 : .025); head.rotation.set(Math.sin(t * .5 + ph) * .08, Math.sin(t * .7 + ph) * .4, 0); [A, B].forEach(m => { if (!m) return; m.head.rotation.copy(head.rotation); m.flips.forEach(f => { f.rotation.z = f.userData.s * (.1 + Math.max(0, Math.sin(t * 1.1 + ph)) ** 10 * .7); f.rotation.x = .06; }); }); }
    };
  }

  /* rùa biển: mai chia tấm thật, da vân vảy */
  function shellReal(T) {
    const W = 512, C = []; [[0, .8, .17], [0, .42, .24], [0, 0, .25], [0, -.42, .24], [0, -.78, .15]].forEach(p => C.push([...p, 0])); [[.46, .5], [.55, .12], [.52, -.28], [.38, -.62]].forEach(([x, z]) => C.push([x, z, .3, 0], [-x, z, .3, 0])); for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * Math.PI * 2; C.push([Math.sin(a) * .95, Math.cos(a) * .95, .13, 1]); }
    const mk = bump => { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = x / W * 2 - 1, v = 1 - y / W * 2, wb = (RL.vnoise(u * 9 + 20, v * 9 + 20, 1) - .5) * .03; let d1 = 9, d2 = 9, ci = 0; for (let i = 0; i < C.length; i++) { const q = C[i], d = Math.hypot(u + wb - q[0], v + wb - q[1]) - q[2]; if (d < d1) { d2 = d1; d1 = d; ci = i; } else if (d < d2) d2 = d; } const seam = ss(.0, .035, d2 - d1), q = C[ci], an = Math.atan2(u - q[0], v - q[1] + .1), r = Math.hypot(u - q[0], v - q[1] + .1), ray = RL.vnoise(an * 5 + ci * 7 + 40, r * 3, ci) * .65 + RL.vnoise(an * 14 + ci * 3 + 90, r * 5, ci) * .35, i4 = (y * W + x) * 4; let o; if (bump) { const h = 255 * seam * (.7 + .3 * ss(.3, 0, r)) * (.86 + ray * .14); o = [h, h, h]; } else { const k = ss(.42, .62, ray), a = [52, 38, 20], b = [168, 118, 58]; o = a.map((m, j) => (m + (b[j] - m) * k) * (.35 + .65 * seam)); if (q[3]) o = o.map((m, j) => m * .75 + [120, 100, 60][j] * .25 * seam); } im.data[i4] = o[0]; im.data[i4 + 1] = o[1]; im.data[i4 + 2] = o[2]; im.data[i4 + 3] = 255; } g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); if (!bump) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const map = mk(false), bm = mk(true), g = new T.SphereGeometry(1, 64, 28, 0, Math.PI * 2, 0, Math.PI * .56), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), tz = z < 0 ? 1 - .28 * z * z : 1; uv.setXY(i, x * .5 + .5, z * .5 + .5); p.setXYZ(i, x * .31 * tz, Math.pow(Math.max(0, y), .85) * .15 + Math.min(0, y) * .09, z * .4 + (z < 0 ? -.02 * z * z : 0)); } g.computeVertexNormals();
    return { g, m: new T.MeshPhysicalMaterial({ map, bumpMap: bm, bumpScale: 3, roughness: .42, clearcoat: .35, clearcoatRoughness: .35 }) };
  }
  function buildTurtleReal(T, k, sT) {
    const root = new T.Group(), body = put(new T.Group(), [0, .12, 0]); root.add(body); const add = (g, m, p, ...a) => { const x = put(shadowed(new T.Mesh(g, m)), ...a); p.add(x); return x; };
    const skin = RL.skin(T, { color: 0xc9ba86, rough: .62, bump: .008, scale: 120, mott: .2, patch: { color: 0x413d28, scale: 74, thr: .4, seed: 3 } });
    add(sT.g, sT.m, body, [0, -.01, 0]);
    add(RL.sdf(T, 'Ltpl', [{ e: [0, -.045, .0], r: [.27, .062, .36], k: 0 }, { a: [0, -.03, .28], b: [0, -.01, .4], r: [.085, .062], k: .06 }, { a: [0, -.04, -.32], b: [0, -.05, -.45], r: [.04, .01], k: .05 }], { res: 44 }), RL.skin(T, { color: 0xd9c892, rough: .7, bump: .006, scale: 70 }), body);
    const headP = put(new T.Group(), [0, 0, .38]); body.add(headP);
    add(RL.sdf(T, 'Lthead', [{ a: [0, 0, -.06], b: [0, .02, .07], r: [.06, .06], k: 0 }, { e: [0, .035, .1], r: [.066, .058, .088], k: .05 }, { e: [0, .012, .165], r: [.04, .038, .042], k: .035 }, { e: [.05, .042, .128], r: [.018, .017, .022], k: .012, m: 1, sub: 1 }, { a: [-.03, .0, .19], b: [.03, .0, .19], r: [.003, .003], k: .004, sub: 1 }], { res: 50 }), skin, headP);
    eyePair(T, headP, .047, .042, .126, 1.05, .0165, { iris: '#241a10', ir: .96, pupil: 'big' });
    const fg = RL.sdf(T, 'Ltff', [{ e: [.1, 0, .0], r: [.15, .034, .075], k: 0 }, { e: [.31, 0, -.05], r: [.19, .019, .072], k: .06, rot: [0, .5, 0] }, { e: [.46, 0, -.17], r: [.13, .012, .045], k: .05, rot: [0, .9, 0] }], { res: 54 }), bg = RL.sdf(T, 'Ltbf', [{ e: [.05, 0, -.02], r: [.09, .026, .05], k: 0, rot: [0, .7, 0] }, { e: [.13, 0, -.1], r: [.085, .014, .058], k: .04, rot: [0, .95, 0] }], { res: 40 });
    const fl = [-1, 1].map(s => { const f = put(new T.Group(), [s * .2, -.015, .22]); body.add(f); add(fg, skin, f).scale.x = s; f.userData.s = s; return f; }), bk = [-1, 1].map(s => { const f = put(new T.Group(), [s * .17, -.02, -.28]); body.add(f); add(bg, skin, f).scale.x = s; f.userData.s = s; return f; });
    return { root, body, headP, anim(t, mode) { const sw = mode === 'swim', sp = sw ? 2.2 : 7; fl.forEach(f => { const s = f.userData.s, ph = sw ? 0 : s > 0 ? 0 : Math.PI; f.rotation.set(sw ? Math.cos(t * sp) * -.35 : 0, s * Math.sin(t * sp + ph) * (sw ? .22 : .5), s * Math.sin(t * sp + ph) * (sw ? .6 : .18)); }); bk.forEach(f => { f.rotation.y = Math.sin(t * sp + 1.5) * .25; }); headP.rotation.y = Math.sin(t * .8) * .15; headP.rotation.x = Math.sin(t * .6) * .06; body.rotation.z = mode === 'crawl' ? Math.sin(t * sp) * .05 : Math.sin(t * 1.2) * .04; body.position.y = .12 + (sw ? Math.sin(t * sp - 1) * .015 : 0); } };
  }

  /* ong mật */
  let wingT = null;
  function wingTex(T, k) {
    return wingT || (wingT = k.tex(256, 128, (c, w, h) => { c.fillStyle = 'rgba(226,214,190,.2)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(74,44,18,.95)'; const L = (p, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.stroke(); }; L([0, 66, 110, 16, 214, 26], 6); L([0, 66, 90, 34, 196, 40], 3); L([0, 68, 90, 62, 178, 74], 2.6); L([0, 70, 80, 96, 140, 108], 2.4); L([110, 30, 112, 50, 104, 64], 2.2); L([150, 26, 160, 44, 150, 68], 2.2); L([188, 28, 206, 46, 196, 72], 2); L([104, 64, 120, 90, 118, 104], 2); L([150, 68, 168, 92, 164, 104], 2); L([196, 72, 220, 84, 230, 88], 1.8); }));
  }
  function wingGeo(T, L, W) { const g = new T.PlaneGeometry(1, 1, 12, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i), w = W * Math.pow(Math.sin(Math.PI * Math.min(1, u * .86 + .1)), .62) * (.55 + u * .5); p.setXYZ(i, u * L, (v * v * -.004) + Math.sin(u * 3) * .004, -v * w * 1 - u * u * L * .16); } g.computeVertexNormals(); return g; }
  function buildBeeReal(T, k, stripeT, pale) {
    const root = new T.Group(), body = new T.Group(); root.add(body); const add = (g, m, p, ...a) => { const x = put(shadowed(new T.Mesh(g, m)), ...a); p.add(x); return x; };
    const fuzz = RL.skin(T, { color: pale ? 0xf0e8da : 0x4a3018, rough: .9, bump: .0008, scale: 700 }), headM = pale ? fuzz : RL.skin(T, { color: 0x1a1310, rough: .5, bump: .0008, scale: 700 });
    const eyeM = new T.MeshPhysicalMaterial({ color: pale ? 0xf3e9e2 : 0x120d0c, roughness: .28, clearcoat: .8 });
    const th = add(RL.sdf(T, 'Lbth', [{ e: [0, 0, 0], r: [.05, .048, .054], k: 0 }, { a: [0, -.004, -.05], b: [0, -.006, -.068], r: [.017, .013], k: .012 }], { res: 34 }), fuzz, body);
    const abP = [{ e: [0, -.012, -.125], r: [.05, .046, .078], k: 0 }, { a: [0, -.018, -.17], b: [0, -.03, -.212], r: [.03, .007], k: .03 }];
    const ab = add(RL.sdf(T, 'Lbab' + (pale ? 'p' : ''), abP, { res: 52, bump: [.0014, 1, () => 0], paint: (x, y, z, nx, ny, nz, c) => { const u = (-z - .055) / .15, s = Math.abs((u * 5.2) % 1 - .5) * 2; if (pale) { const d = .86 + .14 * ss(.1, .4, s); c[0] *= d; c[1] *= d * .98; c[2] *= d * .94; return; } const w = ss(.42, .6, s) * (1 - ss(.72, .86, u)); c[0] = lerp(.035, .72, w); c[1] = lerp(.022, .36, w); c[2] = lerp(.014, .07, w); c[3] = .35 + w * .65; } }), pale ? fuzz : RL.skin(T, { color: 0xffffff, rough: .42, bump: .0006, scale: 500, mott: .15 }), body);
    if (!pale) { RL.fur(T, th, { len: .017, den: 620, layers: 9, thick: .6, color: 0xb98a4a, root: .4, tip: 0xffe6b0, comb: [0, .1, -.5] }); RL.fur(T, ab, { len: .006, den: 700, layers: 4, thick: .5, color: 0xe8c890, root: .6, comb: [0, 0, -1.4] }); }
    const head = put(new T.Group(), [0, .004, .064]); body.add(head);
    const hm = add(RL.sdf(T, 'Lbhd', [{ e: [0, 0, 0], r: [.034, .036, .022], k: 0 }, { e: [0, -.026, .008], r: [.018, .018, .015], k: .014 }, { a: [.008, -.04, .012], b: [.003, -.056, .008], r: [.005, .003], k: .004, m: 1 }], { res: 34 }), headM, head); if (!pale) RL.fur(T, hm, { len: .006, den: 800, layers: 4, thick: .5, color: 0xc9a468, root: .5, sparse: .3 });
    [-1, 1].forEach(s => { add(new T.SphereGeometry(1, 20, 16), eyeM, head, [s * .0305, .006, .004], [0, 0, s * -.12], [.0105, .0245, .016]); const a = put(new T.Group(), [s * .009, .012, .021], [.5, 0, -s * .5]); head.add(a); add(new T.CylinderGeometry(.0017, .0019, .024, 6), headM, a, [0, .012, 0]); const b = put(new T.Group(), [0, .024, 0], [.95, 0, -s * .25]); a.add(b); add(new T.CapsuleGeometry(.0024, .03, 4, 8), headM, b, [0, .017, 0]); });
    const wingM = new T.MeshPhysicalMaterial({ map: wingTex(T, k), transparent: true, opacity: pale ? 0 : 1, roughness: .15, side: T.DoubleSide, depthWrite: false, iridescence: .7, envMapIntensity: 1.3 }), fw = wingGeo(T, .17, .062), hw = wingGeo(T, .115, .046);
    const wings = [-1, 1].map(s => { const p = put(new T.Group(), [s * .022, .036, .008]); body.add(p); [[fw, 0, .42], [hw, -.026, .75]].forEach(([g, z, ry]) => { const m = new T.Mesh(g, wingM); m.position.z = z; m.scale.x = s; m.rotation.y = s * ry; p.add(m); }); p.userData.s = s; return p; }); if (pale) wings.forEach(w => { w.visible = false; });
    const lg = (P, key) => RL.sdf(T, 'Lbl' + key, P, { res: 40 });
    [0, 1, 2].forEach(i => { const z = .026 - i * .024, sp = [.5, .05, -.6][i], P = [{ a: [0, 0, 0], b: [.026, -.012, sp * .012], r: [.0062, .0052], k: 0 }, { a: [.026, -.012, sp * .012], b: [.045, -.043, sp * .035], r: [.0046, i === 2 ? .0075 : .0042], k: .003 }, { a: [.045, -.043, sp * .035], b: [.05, -.066, sp * .05], r: [i === 2 ? .0058 : .0032, .0026], k: .003 }, { a: [.05, -.066, sp * .05], b: [.06, -.074, sp * .06], r: [.0024, .0014], k: .002 }]; if (i === 2 && !pale) P.push({ e: [.047, -.036, sp * .03], r: [.009, .013, .01], k: .003, c: 0xffc02a }); [-1, 1].forEach(s => { const m = add(lg(P, i + (pale ? 'p' : '')), i === 2 && !pale ? RL.skin(T, { color: 0xffffff, rough: .7, bump: .0006, scale: 700, vc: true }) : headM, body, [s * .024, -.03, z]); m.scale.x = s; if (i === 2 && !pale) m.material.color.set(0x4a3626); }); });
    return { root, body, wings, eyeM, fuzz, headM, abM: fuzz, anim(t, still) { wings.forEach(p => { const s = p.userData.s; p.rotation.set(0, still ? s * .75 : 0, s * (still ? .1 : (Math.sin(t * 70) * .6 + .25))); }); body.position.y = still ? 0 : Math.sin(t * 6) * .01; } };
  }

  /* ================= GÀ ================= */
  function buildHen(T, k) {
    if (RL && AN) return buildHenReal(T, k);
    const { M, P, add, G, sph } = k;
    const root = new T.Group(), body = G(root, [0, .34, 0]);
    const bodyM = M(0xb5562a, { roughness: .92 }), wingM = M(0x8f3f1c, { roughness: .92 }), red = P(0xd8231f, { roughness: .5, clearcoat: .3 }), yel = M(0xf2a116, { roughness: .5 }), dark = P(0x0d0d0d, { roughness: .2, clearcoat: 1 });
    const torso = add(sph(.3, 30, 22), bodyM, body, [0, 0, 0], [1, .86, 1.22]);
    add(sph(.22, 24, 18), bodyM, body, [0, .03, .2], [1, 1, .9]);
    const neck = G(body, [0, .16, .24]), head = G(neck, [0, .14, .04]);
    add(sph(.13, 24, 18), bodyM, head);
    add(new T.ConeGeometry(.035, .09, 12), yel, head, [0, -.01, .145], null, [Math.PI / 2, 0, 0]);
    const comb = G(head, [0, .11, .01]); [[-.045, 0], [0, .025], [.045, 0]].forEach(([z, y]) => add(sph(.042, 12, 10), red, comb, [0, y, z], [.45, 1, 1]));
    const wattle = add(sph(.03, 12, 10), red, head, [0, -.08, .1], [.8, 1.3, .8]);
    [-1, 1].forEach(s => add(sph(.022, 10, 8), dark, head, [s * .095, .03, .07]));
    const tail = G(body, [0, .1, -.3]); for (let i = 0; i < 5; i++) { const f = add(sph(.08, 14, 10), wingM, tail, [(i - 2) * .05, .1, -.02], [.25, 1.7, .6]); f.rotation.set(-.6, 0, (i - 2) * .25); }
    const wings = [-1, 1].map(s => { const w = G(body, [s * .27, .02, 0]); add(sph(.17, 18, 12), wingM, w, [0, 0, -.02], [.22, .62, 1.05]); return w; });
    const legs = [-1, 1].map(s => { const l = G(root, [s * .1, .24, 0]); add(new T.CylinderGeometry(.018, .016, .24, 8), yel, l, [0, -.12, 0]); for (let j = -1; j <= 1; j++) add(new T.BoxGeometry(.016, .012, .09), yel, l, [j * .025, -.235, .04], null, [0, j * .45, 0]); return l; });
    const cC = new T.Color(0xffd84a), hC = new T.Color(0xb5562a), wC = new T.Color(0xf4c43a), wH = new T.Color(0x8f3f1c);
    return {
      root, body, neck, head, wings, legs,
      setAge(a) {
        bodyM.color.copy(cC).lerp(hC, ss(.25, .85, a)); wingM.color.copy(wC).lerp(wH, ss(.25, .85, a));
        head.scale.setScalar(lerp(1.55, 1, ss(0, .8, a))); k.vis(comb, ss(.35, .9, a)); k.vis(wattle, ss(.4, .9, a)); k.vis(tail, ss(.3, .9, a));
        torso.scale.set(1, lerp(.95, .86, a), lerp(1.02, 1.22, a)); neck.position.y = lerp(.1, .16, a);
      },
      anim(t, ph, walk) {
        const p = Math.pow(Math.max(0, Math.sin(t * 2.6 + ph)), 6); neck.rotation.x = p * 1.0 - .05; head.rotation.y = Math.sin(t * .9 + ph) * .35 * (1 - p);
        legs[0].rotation.x = Math.sin(t * 9 + ph) * .45 * walk; legs[1].rotation.x = -Math.sin(t * 9 + ph) * .45 * walk; body.position.y = .34 + Math.abs(Math.sin(t * 9 + ph)) * .02 * walk;
        wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(t * 1.3 + ph * 2)) ** 12 * .6; });
      }
    };
  }
  function sceneChicken(T, root, k) {
    const { M, P, add, G, sph, vis, noise } = k;
    const ground = add(new T.CylinderGeometry(2.6, 2.75, .24, 72), M(0x4d7a2c, { map: noise('#4f7d2e', ['#3d6522', '#6a9a3a', '#5a4a2a'], 6), roughness: .95 }), root, [0, -.12, 0]);
    ground.castShadow = false;
    k.grass(root, 1600, .55, 2.55, 11);
    const nest = G(root, [0, 0, 0]);
    const straw = M(0xc9a25a, { roughness: 1, map: noise('#c9a25a', ['#a27a36', '#e2c27a', '#8a6326'], 2) });
    add(new T.TorusGeometry(.3, .11, 14, 40), straw, nest, [0, .07, 0], [1, 1, .55], [Math.PI / 2, 0, 0]);
    add(new T.CylinderGeometry(.3, .2, .06, 32), straw, nest, [0, .03, 0]);
    const r = rng(5); const stickG = new T.CylinderGeometry(.006, .006, .3, 4);
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = .22 + r() * .2; add(stickG, straw, nest, [Math.cos(a) * d, .06 + r() * .08, Math.sin(a) * d], null, [r() * 3, r() * 3, Math.PI / 2 + (r() - .5)]); }
    // trứng (2 nửa vỏ) + phôi
    const egg = G(root, [0, .2, 0]);
    const shellM = P(0xf1dcc0, { roughness: .35, clearcoat: .5, transparent: true });
    const bottom = add(new T.SphereGeometry(.13, 36, 24, 0, Math.PI * 2, Math.PI * .45, Math.PI * .55), shellM, egg, [0, 0, 0], [1, 1.3, 1]);
    const top = add(new T.SphereGeometry(.13, 36, 24, 0, Math.PI * 2, 0, Math.PI * .45), shellM, egg, [0, 0, 0], [1, 1.3, 1]);
    bottom.material.side = T.DoubleSide;
    const yolk = add(sph(.07, 20, 14), P(0xffb21e, { roughness: .3, transparent: true, opacity: .9 }), egg, [0, -.03, 0]);
    const emb = G(egg, [0, .01, 0]);
    const embM = P(0xe57a5c, { roughness: .4, sheen: .4 });
    add(sph(.05, 18, 14), embM, emb, [0, 0, 0], [1, .8, 1.2]); add(sph(.035, 16, 12), embM, emb, [0, .03, .05]); add(sph(.01, 8, 6), M(0x1a0d0d), emb, [.02, .04, .075]);
    const heart = add(sph(.012, 8, 6), M(0xff2a2a, { emissive: 0xff1a1a, emissiveIntensity: .8 }), emb, [0, -.005, .03]);
    // thóc
    const grainM = M(0xe8c15a); for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = .6 + r() * 1.3; add(sph(.014, 6, 5), grainM, root, [Math.cos(a) * d, .01, Math.sin(a) * d], [1, .6, 1.6], [0, r() * 3, 0]); }
    const mom = buildHen(T, k); mom.setAge(1); root.add(mom.root); mom.root.position.set(.85, 0, -.45); mom.root.rotation.y = -1.9; mom.root.scale.setScalar(1.05);
    const chick = buildHen(T, k); root.add(chick.root);
    return {
      view: g => ({ y: .35, d: 4.6 }),
      update(g, t) {
        shellM.opacity = 1 - .62 * band(g, .13, .2, .34, .38); shellM.depthWrite = shellM.opacity > .98;
        vis(yolk, (1 - ss(.36, .42, g)) * lerp(1, .45, ss(.16, .34, g)));
        vis(emb, ss(.13, .32, g) * (1 - ss(.38, .42, g)) * (1 + .06 * Math.sin(t * 9))); heart.scale.setScalar(1 + .5 * Math.max(0, Math.sin(t * 9)));
        emb.rotation.y = t * .3;
        const lift = ss(.37, .45, g); top.position.set(lift * .1, lift * .12, 0); top.rotation.z = -lift * 1.1;
        egg.scale.setScalar(Math.max(.0001, 1 - ss(.5, .57, g))); egg.visible = g < .57;
        egg.rotation.z = band(g, .33, .35, .4, .44) * Math.sin(t * 22) * .08;
        const appear = ss(.36, .44, g), age = ss(.5, .97, g), size = appear * lerp(.42, 1, age);
        chick.root.visible = appear > .01; chick.root.scale.setScalar(Math.max(size, .0001)); chick.setAge(age);
        const w = ss(.48, .58, g), ang = t * .32, rr = .95;
        chick.root.position.set(lerp(0, Math.cos(ang) * rr, w), lerp(.12 - .1 * appear, 0, w), lerp(0, Math.sin(ang) * rr, w));
        chick.root.rotation.y = w > .01 ? -ang : .6;
        chick.anim(t, 1.3, w * (g > .5 ? 1 : 0));
        mom.anim(t, 0, 0); mom.root.rotation.y = -1.9 + Math.sin(t * .4) * .3;
      }
    };
  }

  /* ================= HƯỚNG DƯƠNG ================= */
  function sceneSunflower(T, root, k) {
    const { M, P, add, G, sph, vis, tex, noise } = k;
    const gapC = .5, gapW = .23 * Math.PI;
    const soilT = noise('#5b3a22', ['#3e2615', '#7a5232', '#2a1a0f', '#8d6a45'], 4);
    const soil = add(new T.CylinderGeometry(2.4, 2.4, .7, 80, 1, false, gapC + gapW, Math.PI * 2 - gapW * 2), M(0x5b3a22, { map: soilT, roughness: 1 }), root, [0, -.35, 0]); soil.castShadow = false;
    const faceT = tex(512, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b4a2c'); gr.addColorStop(.12, '#5a3a22'); gr.addColorStop(1, '#2c1b10'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 520; i++) { c.fillStyle = ['#8a6a4a', '#3a2414', '#a08066', '#6b6b6b'][i % 4]; c.globalAlpha = .5; c.beginPath(); c.ellipse(r() * w, 10 + r() * (h - 10), 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#4b7a2a'; c.fillRect(0, 0, w, 7); });
    [gapC + gapW, gapC - gapW].forEach(a => { const pl = add(new T.PlaneGeometry(2.4, .7), M(0xffffff, { map: faceT, roughness: 1, side: T.DoubleSide }), root, [Math.sin(a) * 1.2, -.35, Math.cos(a) * 1.2]); pl.rotation.y = a - Math.PI / 2; pl.castShadow = false; });
    k.grass(root, 1300, .35, 2.35, 21, (a, d) => { const ang = Math.atan2(Math.cos(a) * d, Math.sin(a) * d); let df = Math.abs(((Math.atan2(Math.cos(a), Math.sin(a)) - gapC) + Math.PI * 3) % (Math.PI * 2) - Math.PI); return df < gapW + .05; });
    const dir = new T.Vector3(Math.sin(gapC), 0, Math.cos(gapC));
    const base = new T.Vector3().copy(dir).multiplyScalar(.12).setY(-.16);
    const seedT = tex(128, 64, (c, w, h) => { c.fillStyle = '#16130f'; c.fillRect(0, 0, w, h); c.fillStyle = '#e7e2d6'; for (let i = 0; i < 6; i++) c.fillRect(8 + i * 21, 0, 5 + (i % 2) * 3, h); });
    const seed = add(sph(.05, 20, 14), M(0xffffff, { map: seedT, roughness: .5 }), root, [base.x, base.y, base.z], [.5, .3, 1], [0, .4, 0]);
    // rễ
    const roots = G(root, [base.x, base.y, base.z]); const rootM = M(0xe9dcc0, { roughness: .8 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05, pts = []; for (let j = 0; j <= 6; j++) { const y = -j * .065; pts.push(new T.Vector3(Math.cos(a) * j * .02 * (1 + i % 2) + Math.sin(j * 1.7 + i) * .012, y, Math.sin(a) * j * .02 * (1 + i % 2))); } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .006 + (i === 0 ? .004 : 0), 5), rootM, roots); }
    // thân
    const stemG = new T.CylinderGeometry(.03, .045, 1, 14); stemG.translate(0, .5, 0);
    const stemGrp = G(root, [base.x, base.y, base.z]);
    const stemM = RL ? RL.skin(T, { color: 0x6d8f42, rough: .8, bump: .02, scale: 60, vc: false }) : M(0x5f9a35, { roughness: .7 }); const stem = add(stemG, stemM, stemGrp);
    const leafShape = new T.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(.08, .13, .3, .16, .44, 0); leafShape.bezierCurveTo(.3, -.16, .08, -.13, 0, 0);
    const leafG = new T.PlaneGeometry(1, 1, 16, 12); { const p = leafG.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, w = .185 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u * .985 + .008), .62)), .85) * (1 + .05 * Math.sin(u * 46)), av = Math.abs(v); p.setXYZ(i, u * .46 - av * (1 - u) * .05, av * .035 - u * u * .13 + Math.sin(u * 13 + v * 3) * .008 * av, -v * w); } leafG.computeVertexNormals(); }
    const leafT = tex(256, 256, (c, w, h) => { c.fillStyle = '#dfe8cf'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 1500; i++) { c.fillStyle = r() < .5 ? 'rgba(90,120,60,.18)' : 'rgba(255,255,230,.16)'; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); c.fill(); } c.strokeStyle = 'rgba(250,255,225,.95)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { c.lineWidth = 2.6; const x = 8 + i * 32; c.beginPath(); c.moveTo(x, h / 2); c.quadraticCurveTo(x + 40, h / 2 + s * 50, x + 84, h / 2 + s * 122); c.stroke(); } });
    const leafM = M(0x3f8f2f, { roughness: .62, side: T.DoubleSide, map: leafT }), veinM = M(0x8cc463);
    const mkLeaf = (parent, sc) => { const p = G(parent); const l = add(leafG, leafM, p); add(new T.CylinderGeometry(.006, .009, .1, 6), stemM, p, [.02, .0, 0], null, [0, 0, Math.PI / 2]); l.scale.setScalar(sc); return { p, l }; };
    const coty = [0, 1].map(i => { const L = mkLeaf(stemGrp, .38); L.p.rotation.y = i * Math.PI + .4; L.l.rotation.z = .25; return L; });
    const leaves = []; for (let i = 0; i < 8; i++) { const L = mkLeaf(stemGrp, .9 + (i < 4 ? .25 : -.1 * (i - 4))); L.p.rotation.y = i * 2.4 + .9; L.y = .42 + i * .22; L.at = .26 + i * .045; leaves.push(L); }
    // đầu hoa
    const head = G(stemGrp); const face = G(head);
    const discT = tex(512, 512, (c, w, h) => { c.fillStyle = '#3a210e'; c.fillRect(0, 0, w, h); const N = 1100; for (let i = 0; i < N; i++) { const a = i * 2.39996, rr = Math.sqrt(i / N) * 250; const k2 = i / N; c.fillStyle = k2 < .12 ? '#9a8a2c' : (i % 2 ? '#2a170a' : '#5a3818'); c.beginPath(); c.arc(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, 3.4 + k2 * 2.5, 0, 7); c.fill(); } });
    const discM = M(0xffffff, { map: discT, bumpMap: discT, bumpScale: 6, roughness: .9 });
    const disc = add(new T.CylinderGeometry(.2, .19, .06, 48), [M(0x2c3a14), discM, M(0x2c3a14)], face, [0, 0, .02], null, [Math.PI / 2, 0, 0]);
    const bractM = M(0x4f8a2b, { roughness: .7, side: T.DoubleSide });
    const bud = G(face); for (let i = 0; i < 14; i++) { const p = G(bud); p.rotation.z = i / 14 * Math.PI * 2; const b = add(sph(.05, 10, 8), bractM, p, [0, .12, -.02], [.35, 1, .2]); b.rotation.x = -.6; p.userData.b = b; }
    const budCore = add(sph(.12, 24, 18), M(0x4c8628, { roughness: .75 }), face, [0, 0, -.03], [1, 1, .6]);
    const petM = P(0xffc21a, { roughness: .55, side: T.DoubleSide, vertexColors: true });
    const petG = new T.PlaneGeometry(2, 2, 4, 10); { const p = petG.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const v = p.getY(i) * .5 + .5, x = p.getX(i), w = Math.pow(Math.sin(Math.PI * Math.min(1, .16 + v * .84)), .7); p.setX(i, x * w); p.setZ(i, x * x * 1.6 * w - v * v * 3 + Math.cos(x * 6) * .22); const s = .72 + .28 * v + (Math.abs(x) < .3 ? -.06 : 0); C.push(1 * (.9 + .1 * v), s, .75 * s); } petG.computeVertexNormals(); petG.setAttribute('color', new T.Float32BufferAttribute(C, 3)); } const petals = [];
    [[20, .19, 0], [18, .17, .17]].forEach(([n, rad, off], ring) => { for (let i = 0; i < n; i++) { const p = G(face, [0, 0, .03 - ring * .01]); p.rotation.z = (i + off * n) / n * Math.PI * 2; const piv = G(p, [0, rad, 0]); const m = add(petG, petM, piv, [0, .12, 0], [.042, .13, .01]); petals.push({ piv, m, ring, fall: rng(i * 13 + ring)() }); } });
    // ong nhỏ ghé hoa
    const bee = buildBee(T, k, beeStripe(T, k)); bee.root.scale.setScalar(.8); root.add(bee.root);
    const sun = new T.Vector3(2, 3, 1);
    let H = 0;
    return {
      view: g => ({ y: lerp(.0, .25 + H * .55, ss(.1, .7, g)), d: lerp(2.6, 3.8 + H * 1.2, ss(.1, .7, g)) }),
      update(g, t) {
        const fall = ss(0, .05, g); seed.position.y = lerp(.45, base.y, fall < 1 ? fall : 1); seed.position.y = g < .05 ? lerp(.5, .02, ss(0, .05, g)) : lerp(.02, base.y, ss(.05, .12, g));
        seed.rotation.z = g < .05 ? t * 3 : 0; vis(seed, 1 - ss(.2, .28, g)); seed.scale.set(.5 * seed.scale.x, .3 * seed.scale.y, seed.scale.z);
        roots.scale.set(lerp(.4, 1.5, ss(.08, .5, g)), Math.max(.0001, ss(.07, .4, g) * 1.6), lerp(.4, 1.5, ss(.08, .5, g))); roots.visible = g > .07;
        H = .32 * ss(.12, .24, g) + .9 * ss(.24, .5, g) + 1.05 * ss(.5, .72, g);
        stem.scale.set(lerp(.5, 1.5, ss(.2, .75, g)), Math.max(H, .0001), lerp(.5, 1.5, ss(.2, .75, g))); stem.visible = H > .005;
        const sway = Math.sin(t * .9) * .025 * ss(.2, .5, g); stemGrp.rotation.z = sway; stemGrp.rotation.x = Math.sin(t * .7 + 1) * .015;
        const cy = Math.min(H, .34); coty.forEach((L, i) => { L.p.position.y = cy; vis(L.p, ss(.15, .24, g) * (1 - .3 * ss(.86, 1, g))); L.l.rotation.z = lerp(1.2, .2, ss(.16, .26, g)); });
        leaves.forEach((L, i) => { const s = ss(L.at, L.at + .1, g) * (H > L.y ? 1 : 0); L.p.position.y = Math.min(L.y, H); vis(L.p, s); L.l.rotation.z = lerp(.9, .25, s) + Math.sin(t * 1.3 + i) * .03 + ss(.88, 1, g) * .3; leafM.color.setHex(0x55803a).lerp(new T.Color(0x7a7a2a), ss(.88, 1, g) * .7); });
        head.position.y = H; vis(head, ss(.44, .54, g));
        const open = ss(.62, .76, g), wilt = ss(.86, .97, g);
        vis(budCore, 1 - ss(.6, .66, g)); disc.visible = open > .02; disc.scale.setScalar(Math.max(.0001, lerp(.6, 1.15, open) + wilt * .1));
        bud.children.forEach((p, i) => { p.userData.b.rotation.x = lerp(-.4, 1.1, open); });
        petals.forEach(p => { const fallen = wilt > .3 + p.fall * .6; p.piv.rotation.x = lerp(1.35, -.08 + p.ring * .12, open) + wilt * .7; p.m.visible = open > .02 && !(fallen && p.fall > .45); p.m.scale.set(.042, .13 * lerp(.4, 1, open) * (1 - wilt * .35), .01); });
        petM.color.setHex(0xf7b21c).lerp(new T.Color(0x8a5a1c), wilt);
        discM.color.setHex(0xffffff).lerp(new T.Color(0x6a5a50), wilt * .6);
        // mặt hoa nhìn theo mặt trời, chín thì cúi
        face.rotation.x = lerp(-1.2, -.15, ss(.5, .7, g)) + wilt * 1.25; face.rotation.y = Math.sin(t * .2) * .35 * (1 - wilt);
        // ong
        const bv = band(g, .68, .72, .84, .88); bee.root.visible = bv > .02;
        if (bee.root.visible) { const a = t * 1.4; const hp = new T.Vector3(); face.getWorldPosition(hp); bee.root.position.set(hp.x + Math.cos(a) * .45, hp.y + .1 + Math.sin(t * 3) * .06, hp.z + Math.sin(a) * .45); bee.root.rotation.y = -a; bee.anim(t); bee.root.scale.setScalar(.8 * bv); }
      }
    };
  }

  /* ================= ONG (dùng chung) ================= */
  function beeStripe(T, k) { return k.tex(64, 256, (c, w, h) => { const r = rng(9); for (let y = 0; y < h; y++) { const b = Math.floor(y / (h / 7)); c.fillStyle = b === 0 || b === 6 ? '#1a1209' : (b % 2 ? '#f2b400' : '#1a1209'); c.fillRect(0, y, w, 1); } for (let i = 0; i < 700; i++) { c.fillStyle = r() > .5 ? 'rgba(255,230,140,.35)' : 'rgba(0,0,0,.25)'; c.fillRect(r() * w, r() * h, 1, 3); } }); }
  function buildBee(T, k, stripeT, pale) {
    if (RL) return buildBeeReal(T, k, stripeT, pale);
    const { M, P, add, G, sph } = k;
    const root = new T.Group(), body = G(root);
    const fuzz = M(pale ? 0xf5efe6 : 0x7a4f22, { roughness: 1 }), headM = M(pale ? 0xf3ece2 : 0x161210, { roughness: .6 });
    const abM = pale ? M(0xf6f0e6, { roughness: .7 }) : M(0xffffff, { map: stripeT, roughness: .75 });
    const eyeM = P(pale ? 0xf3e9e2 : 0x1a1414, { roughness: .2, clearcoat: 1 });
    add(sph(.052, 20, 16), fuzz, body, [0, 0, 0], [1, .95, 1.05]);
    const abG = sph(.06, 24, 18); abG.rotateX(Math.PI / 2);
    const ab = add(abG, abM, body, [0, -.01, -.105], [.95, .9, 1.5]); ab.rotation.x = -.15;
    add(new T.ConeGeometry(.008, .03, 6), headM, ab, [0, 0, -.07], null, [-Math.PI / 2, 0, 0]);
    const head = G(body, [0, .012, .07]); add(sph(.04, 18, 14), headM, head, [0, 0, 0], [1, .95, .8]);
    [-1, 1].forEach(s => { add(sph(.022, 12, 10), eyeM, head, [s * .03, .012, .012], [.55, 1, .8]); const a = add(new T.CylinderGeometry(.0025, .0025, .07, 4), headM, head, [s * .015, .05, .03], null, [.6, 0, s * -.35]); });
    const wingM = new T.MeshPhysicalMaterial({ color: 0xeaf4ff, transparent: true, opacity: pale ? 0 : .38, roughness: .1, side: T.DoubleSide, depthWrite: false, iridescence: .8 });
    const wg = new T.CircleGeometry(1, 24);
    const wings = []; [-1, 1].forEach(s => { [0, 1].forEach(j => { const p = G(body, [s * .03, .05, .01 - j * .025]); const w = add(wg, wingM, p, [s * .07, 0, -.03], [j ? .045 : .07, .03, 1]); w.rotation.set(-Math.PI / 2, 0, s * (j ? .5 : .3)); w.castShadow = false; p.userData.s = s; wings.push(p); }); });
    const legM = headM; for (let i = 0; i < 3; i++) [-1, 1].forEach(s => add(new T.CylinderGeometry(.004, .003, .08, 4), legM, body, [s * .04, -.045, .03 - i * .03], null, [.3 - i * .3, 0, s * .7]));
    return { root, body, wings, eyeM, fuzz, headM, abM, anim(t, still) { wings.forEach(p => { p.rotation.z = p.userData.s * (still ? .25 : (Math.sin(t * 70) * .55 + .25)); }); body.position.y = still ? 0 : Math.sin(t * 6) * .01; } };
  }
  function sceneBee(T, root, k) {
    const { M, P, add, G, sph, vis, noise } = k;
    add(new T.CylinderGeometry(2.3, 2.45, .14, 64), M(0x5a3b1e, { map: noise('#5a3b1e', ['#3e2812', '#6e4a26'], 3), roughness: .9 }), root, [0, -.07, 0]).castShadow = false;
    const R = .17, Hh = .32, W = Math.sqrt(3) * R;
    const cells = []; for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++) { const s = -q - r; if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) > 5) continue; const x = W * (q + r / 2), z = r * 1.5 * R; if (Math.hypot(x, z) > 2.05) continue; cells.push({ x, z, q, r }); }
    const waxT = noise('#e2a93a', ['#c98a22', '#f2c35a', '#b87a1c'], 2);
    const wallG = new T.CylinderGeometry(R, R, Hh, 6, 1, true); wallG.translate(0, Hh / 2, 0);
    const wallM = M(0xe8b13a, { roughness: .42, side: T.DoubleSide });
    const botG = new T.CircleGeometry(R * .98, 6); botG.rotateX(-Math.PI / 2); botG.rotateY(Math.PI / 6);
    const botM = M(0x9a5a12, { roughness: .5 });
    const walls = new T.InstancedMesh(wallG, wallM, cells.length), bots = new T.InstancedMesh(botG, botM, cells.length);
    const m4 = new T.Matrix4(), rr = rng(31), col = new T.Color();
    const honeyM = P(0xf29a0c, { roughness: .08, clearcoat: 1, emissive: 0x6a3000, emissiveIntensity: .35 }), capM = M(0xf3d58a, { roughness: .7, map: waxT });
    const discG = new T.CircleGeometry(R * .93, 6); discG.rotateX(-Math.PI / 2); discG.rotateY(Math.PI / 6);
    const capG = new T.SphereGeometry(R * .95, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2); capG.scale(1, .18, 1); capG.rotateY(Math.PI / 6);
    cells.forEach((c, i) => { const h = Math.hypot(c.x, c.z) > 1.75 ? .45 + rr() * .4 : 1; m4.makeScale(1, h, 1).setPosition(c.x, 0, c.z); walls.setMatrixAt(i, m4); bots.setMatrixAt(i, new T.Matrix4().setPosition(c.x, .01, c.z)); walls.setColorAt(i, col.setHSL(.1 + rr() * .02, .7, .52 + rr() * .1));
      if (c.q === 0 && c.r === 0) return; const u = rr(); if (h < 1) return;
      if (u < .3) add(discG, honeyM, root, [c.x, .1 + rr() * .14, c.z]).castShadow = false; else if (u < .42) add(capG, capM, root, [c.x, Hh, c.z]).castShadow = false; });
    walls.castShadow = false; walls.receiveShadow = false; bots.receiveShadow = true; root.add(walls, bots);
    const cell = G(root, [0, 0, 0]);
    const ring = add(new T.TorusGeometry(R * 1.02, .012, 8, 6), M(0x7fd3ff, { emissive: 0x3fb0ff, emissiveIntensity: 1.4 }), cell, [0, Hh + .005, 0], null, [Math.PI / 2, 0, Math.PI / 6]); ring.castShadow = false; ring.userData.pulse = true;
    const egg = add(new T.CapsuleGeometry(.013, .045, 6, 10), P(0xfffcf2, { roughness: .3, clearcoat: .6 }), cell, [0, .045, 0], null, [.12, 0, 0]);
    const jelly = add(new T.CircleGeometry(R * .9, 6).rotateX(-Math.PI / 2), P(0xfff8e8, { roughness: .1, clearcoat: 1, transparent: true, opacity: .85 }), cell, [0, .02, 0]);
    const larvaM = P(0xfbf2e2, { roughness: .35, clearcoat: .7, sheen: .6, sheenColor: new T.Color(0xffffff) });
    const larva = add(new T.TorusGeometry(.065, .03, 14, 30, Math.PI * 1.72), larvaM, cell, [0, .045, 0], null, [-Math.PI / 2, 0, 0]);
    const segRing = G(larva); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 1.72; add(new T.TorusGeometry(.031, .004, 6, 14), larvaM, segRing, [Math.cos(a) * .065, Math.sin(a) * .065, 0], null, [0, Math.PI / 2, a]); }
    const stripe = beeStripe(T, k);
    const pupa = buildBee(T, k, stripe, true); cell.add(pupa.root); pupa.root.rotation.x = -Math.PI / 2; pupa.root.position.set(0, .17, 0); pupa.root.scale.setScalar(1.15);
    const capMain = add(capG, P(0xf3d58a, { roughness: .6, transparent: true, opacity: .45, map: waxT, depthWrite: false }), cell, [0, Hh, 0]);
    const adult = buildBee(T, k, stripe); root.add(adult.root); adult.root.scale.setScalar(1.15);
    const nurses = [0, 1, 2].map(i => { const b = buildBee(T, k, stripe); root.add(b.root); b.root.scale.setScalar(1.1); b.ph = i * 2.1; return b; });
    // hoa cho ong thợ
    const flowers = G(root); const fPet = P(0xffffff, { roughness: .5, side: T.DoubleSide }), fMid = M(0xf2b01e);
    const fpos = [[1.7, .9], [-1.5, 1.2], [.3, -1.9]].map(([x, z], i) => { const f = G(flowers, [x, 0, z]); add(new T.CylinderGeometry(.012, .016, .55, 6), M(0x4f8a2b), f, [0, .275, 0]); const h = G(f, [0, .56, 0]); h.rotation.x = -.5; add(sph(.05, 14, 10), fMid, h, [0, 0, 0], [1, .5, 1]); for (let j = 0; j < 12; j++) { const p = G(h); p.rotation.y = j / 12 * Math.PI * 2; add(sph(1, 10, 8), fPet, p, [0, 0, .1], [.028, .006, .07]); } return new T.Vector3(x, .62, z); });
    return {
      pitch: 1.0, view: g => ({ y: .2, d: lerp(1.9, 4.4, ss(.62, .82, g)) }),
      update(g, t) {
        ring.material.emissiveIntensity = 1 + Math.sin(t * 3) * .6; ring.visible = g < .7;
        vis(egg, band(g, -.01, 0, .14, .18)); vis(jelly, band(g, .12, .18, .36, .4));
        const lv = band(g, .15, .2, .38, .42); vis(larva, lv * lerp(.45, 1.35, ss(.16, .36, g))); larva.rotation.z = t * .2; larva.position.y = .045 + ss(.16, .36, g) * .02;
        const pv = band(g, .38, .44, .6, .64); pupa.root.visible = pv > .02; pupa.root.scale.setScalar(Math.max(.0001, 1.15 * pv));
        const dev = ss(.42, .6, g); pupa.eyeM.color.setHex(0xf3e9e2).lerp(new T.Color(0x8a4a6a), ss(.42, .5, g)).lerp(new T.Color(0x1a1414), ss(.5, .6, g)); pupa.fuzz.color.setHex(0xf5efe6).lerp(new T.Color(0x9a8070), dev * .6);
        vis(capMain, ss(.36, .42, g) * (1 - ss(.6, .68, g)));
        const av = ss(.6, .64, g); adult.root.visible = av > .02;
        if (adult.root.visible) {
          const climb = ss(.62, .72, g), fly = ss(.74, .82, g);
          const cellPos = new T.Vector3(0, .17 + climb * .22, 0);
          const k2 = (t * .25) % 3, a = Math.floor(k2), f = k2 - a, from = fpos[a], to = fpos[(a + 1) % 3];
          const flyPos = new T.Vector3().lerpVectors(from, to, ss(0, 1, f)); flyPos.y += Math.sin(f * Math.PI) * .7 + Math.sin(t * 5) * .03;
          adult.root.position.lerpVectors(cellPos, flyPos, fly);
          const pitch = lerp(-Math.PI / 2 * (1 - climb), 0, fly); adult.root.rotation.set(pitch, fly > .5 ? Math.atan2(to.x - from.x, to.z - from.z) : 0, 0);
          adult.anim(t, fly < .3); adult.root.scale.setScalar(1.15 * av);
        }
        vis(flowers, ss(.72, .8, g));
        nurses.forEach((b, i) => { const a = t * .25 + b.ph, rad = .55 + i * .35; const feed = i === 0 && g > .16 && g < .38; const p = feed ? new T.Vector3(.27, .34, .2) : new T.Vector3(Math.cos(a) * rad, .34, Math.sin(a) * rad); b.root.position.lerp(p, .05); b.root.rotation.set(feed ? .6 : 0, feed ? -2.3 : -a, 0); b.anim(t + i, true); b.body.position.y = Math.abs(Math.sin(t * 8 + i)) * .006; });
      }
    };
  }

  /* ================= RÙA BIỂN ================= */
  function shellTex(T, k) {
    if (RL) return shellReal(T);
    return k.tex(512, 512, (c, w, h) => {
      c.fillStyle = '#3d2f14'; c.fillRect(0, 0, w, h);
      const cellsP = [[256, 256, 70], [256, 120, 62], [256, 392, 62], [140, 190, 66], [372, 190, 66], [140, 322, 66], [372, 322, 66], [256, 30, 50], [256, 482, 50]];
      for (let a = 0; a < 18; a++) { const an = a / 18 * Math.PI * 2; cellsP.push([256 + Math.cos(an) * 230, 256 + Math.sin(an) * 230, 40]); }
      cellsP.forEach(([x, y, r], i) => { const gr = c.createRadialGradient(x - r * .2, y - r * .2, 4, x, y, r); gr.addColorStop(0, '#c99a4a'); gr.addColorStop(.55, '#7a5a26'); gr.addColorStop(1, '#2d220e'); c.fillStyle = gr; c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + i; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = '#1e170a'; c.lineWidth = 5; c.stroke(); for (let s = 0; s < 6; s++) { c.strokeStyle = 'rgba(240,200,120,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * (.3 + s * .1), 0, 7); c.stroke(); } });
    });
  }
  function buildTurtle(T, k, sT) {
    if (RL) return buildTurtleReal(T, k, sT);
    const { M, P, add, G, sph } = k;
    const root = new T.Group(), body = G(root, [0, .12, 0]);
    const skin = M(0x7c8a4a, { roughness: .7, map: k.noise('#7c8a4a', ['#5a6a32', '#a0a866', '#4a5228'], 2) });
    const shell = add(new T.SphereGeometry(.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), P(0xffffff, { map: sT, roughness: .35, clearcoat: .5 }), body, [0, -.02, 0], [1, .5, 1.3]);
    add(new T.CylinderGeometry(.3, .28, .05, 40), M(0xd9c58a, { roughness: .8 }), body, [0, -.035, 0], [1, 1, 1.3]);
    const headP = G(body, [0, 0, .4]); add(sph(.09, 20, 14), skin, headP, [0, 0, .04], [.9, .8, 1.25]);
    [-1, 1].forEach(s => add(sph(.016, 10, 8), P(0x080808, { roughness: .1, clearcoat: 1 }), headP, [s * .06, .03, .1]));
    const fl = [-1, 1].map(s => { const f = G(body, [s * .24, -.01, .2]); add(sph(.1, 18, 12), skin, f, [s * .2, 0, -.04], [2.2, .18, .7], [0, s * .45, 0]); f.userData.s = s; return f; });
    const bk = [-1, 1].map(s => { const f = G(body, [s * .18, -.02, -.34]); add(sph(.07, 14, 10), skin, f, [s * .07, 0, -.04], [1.3, .18, .9]); f.userData.s = s; return f; });
    add(new T.ConeGeometry(.025, .08, 8), skin, body, [0, -.02, -.42], null, [-Math.PI / 2, 0, 0]);
    return { root, body, headP, anim(t, mode) { const sp = mode === 'swim' ? 2.6 : 7; fl.forEach(f => { f.rotation.z = f.userData.s * Math.sin(t * sp) * (mode === 'swim' ? .55 : .35); f.rotation.y = Math.sin(t * sp + (f.userData.s > 0 ? 0 : Math.PI)) * (mode === 'swim' ? .2 : .5); }); bk.forEach(f => { f.rotation.y = Math.sin(t * sp + 1.5) * .3; }); headP.rotation.y = Math.sin(t * .8) * .15; body.rotation.z = mode === 'crawl' ? Math.sin(t * sp) * .05 : Math.sin(t * 1.2) * .04; } };
  }
  function sceneTurtle(T, root, k) {
    const { M, P, add, G, sph, vis, noise } = k;
    const Rr = 2.7, X0 = .7;
    add(new T.CylinderGeometry(Rr, Rr + .1, .3, 80), M(0xe3c79a, { map: noise('#e3c79a', ['#c9aa78', '#f2dcb4', '#b8966a', '#ffffff'], 6), roughness: 1 }), root, [0, -.15, 0]).castShadow = false;
    const ac = Math.acos(X0 / Rr), sh = new T.Shape(); sh.moveTo(X0, -Math.sin(ac) * Rr); sh.absarc(0, 0, Rr, -ac, ac, false); sh.lineTo(X0, -Math.sin(ac) * Rr);
    const wGeo = new T.ShapeGeometry(sh, 48); wGeo.rotateX(-Math.PI / 2);
    const waterM = P(0x1aa3b8, { roughness: .08, metalness: .05, transparent: true, opacity: .78, clearcoat: 1 });
    const water = add(wGeo, waterM, root, [0, .03, 0]); water.castShadow = false;
    add(wGeo, M(0x8a7a58), root, [0, -.08, 0]).castShadow = false;
    const foamPts = []; for (let i = 0; i <= 30; i++) { const z = lerp(-Math.sin(ac) * Rr * .98, Math.sin(ac) * Rr * .98, i / 30); foamPts.push(new T.Vector3(X0, .04, z)); }
    const foam = add(new T.TubeGeometry(new T.CatmullRomCurve3(foamPts), 60, .025, 6), M(0xffffff, { transparent: true, opacity: .8, roughness: .3 }), root);
    // rong biển dưới nước + đá
    const weedM = M(0x3a6b3c, { roughness: .5, side: T.DoubleSide }); const rr = rng(41); const weeds = [];
    for (let i = 0; i < 14; i++) { const x = 1.2 + rr() * 1.2, z = (rr() - .5) * 3; if (Math.hypot(x, z) > Rr - .2) continue; const wd = add((() => { const h = .3 + rr() * .25, g = new T.PlaneGeometry(.06, h, 1, 8), p = g.attributes.position; g.translate(0, h / 2, 0); for (let q = 0; q < p.count; q++) { const v = p.getY(q) / h; p.setX(q, p.getX(q) * Math.sin(Math.PI * (.12 + v * .86)) + Math.sin(v * 7) * .02); p.setZ(q, Math.cos(v * 6) * .025); } g.computeVertexNormals(); return g; })(), weedM, root, [x, .04, z]); wd.userData.ph = rr() * 6; weeds.push(wd); }
    const rockM = RL ? RL.skin(T, { color: 0x6d6a63, rough: .9, bump: .02, scale: 40, mott: .5, vc: false }) : M(0x6d6a63, { roughness: .9, flatShading: true }); for (let i = 0; i < 6; i++) { const a = -1 + i * .4; const rs = .08 + rr() * .1; add(RL ? RL.rockGeo(T, i, 3) : new T.IcosahedronGeometry(1, 0), rockM, root, [X0 - .15 + rr() * .3, .03, Math.sin(a) * 1.6], [rs, rs * .6, rs], [rr(), rr(), rr()]); }
    const nestP = new T.Vector3(-1, 0, .25);
    add(new T.CircleGeometry(.3, 32).rotateX(-Math.PI / 2), M(0xb8996a, { roughness: 1 }), root, [nestP.x, .003, nestP.z]).castShadow = false;
    const eggM = P(0xf7f3ea, { roughness: .5 });
    const eggs = []; for (let i = 0; i < 8; i++) { const a = i * 2.1, d = i ? .1 + (i % 3) * .04 : 0; const e = add(sph(.06, 18, 14), eggM, root, [nestP.x + Math.cos(a) * d, .05 + (i > 5 ? .07 : 0), nestP.z + Math.sin(a) * d]); eggs.push(e); }
    const mound = add(sph(.36, 28, 16), M(0xd8bb8a, { roughness: 1, map: noise('#d8bb8a', ['#c4a476', '#e8d0a4'], 2) }), root, [nestP.x, 0, nestP.z], [1, .35, 1]);
    const sT = shellTex(T, k);
    const mom = buildTurtle(T, k, sT); root.add(mom.root); mom.root.scale.setScalar(1.15);
    const babies = eggs.slice(0, 6).map((e, i) => { const b = buildTurtle(T, k, sT); root.add(b.root); b.i = i; b.from = e.position.clone(); b.to = new T.Vector3(1.6 + (i % 3) * .2, 0, nestP.z + (i - 2.5) * .28); return b; });
    const big = buildTurtle(T, k, sT); root.add(big.root);
    return {
      view: g => ({ y: .1, d: lerp(5.2, 6.4, ss(.5, .7, g)) }),
      update(g, t) {
        waterM.color.setHSL(.52, .7, .38 + Math.sin(t * .8) * .02); foam.position.x = Math.sin(t * 1.2) * .06; foam.material.opacity = .55 + Math.sin(t * 1.2) * .25;
        weeds.forEach(w => { w.rotation.z = Math.sin(t * 1.5 + w.userData.ph) * .2; });
        // rùa mẹ đẻ rồi bò về biển
        const leave = ss(.1, .24, g); mom.root.visible = g < .26;
        const mp = new T.Vector3(lerp(nestP.x - .25, 2, leave), 0, lerp(nestP.z - .15, -.4, leave)); mom.root.position.copy(mp); mom.root.position.y = -clamp(mp.x - X0, 0, 1) * .15; mom.root.rotation.y = leave > .01 ? Math.PI / 2 - .2 : Math.PI / 2 + .3; mom.anim(t, leave > .01 && leave < .99 ? 'crawl' : 'dig');
        eggs.forEach((e, i) => { const lay = ss(i * .011, i * .011 + .02, g); const hatched = ss(.36 + i * .015, .4 + i * .015, g); e.visible = lay > .01; e.scale.set(Math.max(.001, lay), Math.max(.001, lay * (1 - hatched * .55)), Math.max(.001, lay)); });
        vis(mound, ss(.14, .22, g) * (1 - ss(.34, .4, g))); mound.scale.y *= .35;
        babies.forEach(b => { const app = ss(.37 + b.i * .015, .42 + b.i * .015, g), go = ss(.52 + b.i * .015, .66 + b.i * .015, g), gone = ss(.68, .72, g);
          b.root.visible = app > .01 && gone < .99; b.root.scale.setScalar(Math.max(.0001, .22 * app * (1 - gone)));
          const p = new T.Vector3().lerpVectors(b.from, b.to, go); p.z += Math.sin(go * 12 + b.i) * .04 * go; p.y = .04 * (1 - go) + (go > 0 ? -clamp(p.x - X0, 0, 1) * .1 : .03) ; b.root.position.copy(p);
          b.root.rotation.y = Math.atan2(b.to.x - b.from.x, b.to.z - b.from.z) + Math.sin(t * 7 + b.i) * .15; b.anim(t + b.i, p.x > X0 ? 'swim' : 'crawl'); });
        const bv = ss(.68, .74, g), size = lerp(.4, 1.2, ss(.7, .96, g)); big.root.visible = bv > .01;
        if (big.root.visible) { const a = t * .35; big.root.position.set(1.65 + Math.cos(a) * .45, -.02 + Math.sin(t * 1.3) * .02, Math.sin(a) * .7); big.root.rotation.y = -a + Math.PI; big.root.scale.setScalar(size * bv); big.anim(t, 'swim'); }
      }
    };
  }

  /* ================= CHIM CÁNH CỤT HOÀNG ĐẾ ================= */
  function buildPenguin(T, k) {
    if (RL) return buildPenguinReal(T, k);
    const { M, P, add, G, sph } = k;
    const root = new T.Group(), body = G(root);
    const backM = M(0x17181c, { roughness: .45 }), bellyM = M(0xf4f4f0, { roughness: .6 }), orange = M(0xf2a23a, { roughness: .5 }), chestM = M(0xf9e3a0, { roughness: .6 }), faceM = M(0xffffff, { roughness: .7 }), beakM = M(0x141414, { roughness: .3 });
    const torso = add(sph(.3, 34, 26), backM, body, [0, .48, -.02], [.95, 1.55, .85]);
    const belly = add(sph(.28, 32, 24), bellyM, body, [0, .45, .07], [.86, 1.42, .76]);
    const chest = add(sph(.2, 24, 18), chestM, body, [0, .78, .13], [.82, .55, .55]);
    const head = G(body, [0, .98, .02]); add(sph(.17, 28, 22), backM, head, [0, 0, 0], [1, .95, 1.05]);
    const face = add(sph(.15, 24, 18), faceM, head, [0, -.02, .05], [1, .82, .95]);
    const ears = [-1, 1].map(s => add(sph(.06, 14, 10), orange, head, [s * .125, -.05, .03], [.45, 1.25, .6]));
    const beak = G(head, [0, -.03, .14]); beak.rotation.x = .15;
    add(new T.ConeGeometry(.032, .2, 12), beakM, beak, [0, 0, .09], null, [Math.PI / 2, 0, 0]); const stripe = add(new T.ConeGeometry(.018, .1, 8), orange, beak, [0, -.018, .06], null, [Math.PI / 2, 0, 0]);
    [-1, 1].forEach(s => add(sph(.018, 10, 8), P(0x050505, { roughness: .1, clearcoat: 1 }), head, [s * .085, .03, .12]));
    const flips = [-1, 1].map(s => { const f = G(body, [s * .27, .72, 0]); add(sph(.12, 18, 14), backM, f, [s * .03, -.17, 0], [.22, 1.5, .6]); f.userData.s = s; return f; });
    [-1, 1].forEach(s => add(sph(.07, 14, 10), M(0x2a2a2a, { roughness: .7 }), body, [s * .1, .025, .12], [1, .3, 1.6]));
    const fluff = G(body); const fluffM = M(0x9a9ea6, { roughness: 1 }); const r = rng(77); for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, y = .25 + r() * .55; add(sph(.07, 10, 8), fluffM, fluff, [Math.cos(a) * .26, y, Math.sin(a) * .22], [1, .8, .7]); }
    const gC = new T.Color(0x7d8188), bC = new T.Color(0x17181c), gB = new T.Color(0xbfc3c8), wB = new T.Color(0xf4f4f0);
    return {
      root, body, head, flips,
      setAge(a) {
        backM.color.copy(gC).lerp(bC, ss(.45, .85, a)); bellyM.color.copy(gB).lerp(wB, ss(.4, .8, a)); chestM.color.copy(gB).lerp(new T.Color(0xf9e3a0), ss(.6, .9, a));
        k.vis(face, 1 - ss(.65, .85, a)); face.scale.set(Math.max(.0001, face.scale.x), face.scale.y * .82, face.scale.z * .95);
        ears.forEach(e => { k.vis(e, ss(.7, .9, a)); e.scale.x *= .45; e.scale.y *= 1.25; e.scale.z *= .6; }); k.vis(stripe, ss(.6, .9, a));
        head.scale.setScalar(lerp(1.35, 1, ss(0, .7, a))); beak.scale.setScalar(lerp(.45, 1, ss(.2, .9, a)));
        fluff.visible = a > .2 && a < .85; fluff.children.forEach((f, i) => f.scale.setScalar(Math.max(.0001, 1 - ss(.35 + i * .04, .55 + i * .04, a))));
        torso.scale.set(lerp(1.05, .95, a), lerp(1.3, 1.55, a), lerp(.95, .85, a));
      },
      anim(t, ph, walk) { body.rotation.z = Math.sin(t * (walk ? 6 : 1.4) + ph) * (walk ? .12 : .04); head.rotation.y = Math.sin(t * .7 + ph) * .4; head.rotation.x = Math.sin(t * .5 + ph) * .08; flips.forEach(f => { f.rotation.z = f.userData.s * (.12 + Math.max(0, Math.sin(t * 1.1 + ph)) ** 10 * .7); }); }
    };
  }
  function scenePenguin(T, root, k) {
    const { M, P, add, G, sph, vis, noise } = k;
    add(new T.CylinderGeometry(2.6, 2.8, .36, 80), M(0xe9f2fb, { map: noise('#eef5fc', ['#dbe8f5', '#ffffff', '#cfe0f0'], 5), roughness: .55 }), root, [0, -.18, 0]).castShadow = false;
    const iceM = P(0xbfe3f7, { roughness: .12, transparent: true, opacity: .86, flatShading: true, clearcoat: 1, envMapIntensity: 1.6 }); const r = rng(55);
    for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = 1.6 + r() * .8; const q = .15 + r() * .25; add(RL ? RL.rockGeo(T, i + 3, 1) : new T.IcosahedronGeometry(1, 0), iceM, root, [Math.cos(a) * d, .08, Math.sin(a) * d], [q, q * (.6 + r() * .9), q], [r(), r() * 3, r()]); }
    for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2, d = .9 + r() * 1.4; add(sph(.3, 20, 12), M(0xf4f8fc, { roughness: .8 }), root, [Math.cos(a) * d, -.05, Math.sin(a) * d], [1.3, .35, 1]).castShadow = false; }
    const N = 700, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 2.6; pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = r() * 3.2; pos[i * 3 + 2] = Math.sin(a) * d; }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const snow = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: .03, transparent: true, opacity: .85, depthWrite: false })); root.add(snow);
    const dad = buildPenguin(T, k); dad.setAge(1); root.add(dad.root); dad.root.position.set(-.15, 0, -.1); dad.root.rotation.y = .35;
    const fold = add(sph(.2, 24, 16), M(0xe6e2da, { roughness: .7 }), dad.body, [0, .2, .2], [1, .55, .75]);
    const eggG = G(root);
    const shellM = P(0xf3efe6, { roughness: .4, clearcoat: .4, side: T.DoubleSide });
    const eBot = add(new T.SphereGeometry(.075, 30, 20, 0, Math.PI * 2, Math.PI * .45, Math.PI * .55), shellM, eggG, [0, 0, 0], [1, 1.25, 1]);
    const eTop = add(new T.SphereGeometry(.075, 30, 20, 0, Math.PI * 2, 0, Math.PI * .45), shellM, eggG, [0, 0, 0], [1, 1.25, 1]);
    const chick = buildPenguin(T, k); root.add(chick.root);
    const feet = new T.Vector3(), front = new T.Vector3(.35, .09, .55);
    return {
      view: g => ({ y: .55, d: 4.8 }),
      update(g, t) {
        const p = snow.geometry.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) - .006; if (y < 0) y = 3.2; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * .0008); } p.needsUpdate = true;
        dad.anim(t, 0, 0); dad.head.rotation.x += band(g, .3, .36, .5, .56) * .5;
        feet.set(0, .1, .14); dad.body.localToWorld(feet);
        const roll = ss(.06, .15, g); eggG.position.lerpVectors(front, feet, roll); eggG.position.y += Math.sin(roll * Math.PI) * .05;
        eggG.rotation.x = roll * 6;
        vis(fold, ss(.14, .2, g) * (1 - ss(.34, .4, g) * .7) * (1 - ss(.5, .56, g))); fold.scale.set(fold.scale.x, fold.scale.y * .55, fold.scale.z * .75);
        const lift = ss(.38, .46, g); eTop.position.set(lift * .06, lift * .07, 0); eTop.rotation.z = -lift; eggG.rotation.z = band(g, .34, .36, .4, .44) * Math.sin(t * 20) * .1;
        eggG.scale.setScalar(Math.max(.0001, 1 - ss(.5, .56, g))); eggG.visible = g < .56;
        const app = ss(.38, .46, g), age = ss(.48, .97, g), size = app * lerp(.3, .95, age);
        chick.root.visible = app > .01; chick.root.scale.setScalar(Math.max(.0001, size)); chick.setAge(age);
        const w = ss(.48, .58, g), side = new T.Vector3(.75, 0, .45);
        const at = new T.Vector3(feet.x, feet.y - .06 * (1 - w), feet.z).lerp(side, w); at.x += Math.sin(t * .4) * .1 * ss(.6, .7, g); chick.root.position.copy(at);
        chick.root.rotation.y = .1 + Math.sin(t * .4) * .3; chick.anim(t, 1.7, g > .48 && g < .6 ? 1 : 0);
      }
    };
  }

  const BUILD = { chicken: sceneChicken, sunflower: sceneSunflower, turtle: sceneTurtle, bee: sceneBee, penguin: scenePenguin };

  /* ================= ĐỘNG CƠ ================= */
  async function mount(container, opts = {}) {
    const T = await loadThree(); if (RL) await RL.load(T, 'al'); const k = kit(T);
    const canvas = document.createElement('canvas'); canvas.className = 'stl-canvas'; canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Mô hình 3D vòng đời, kéo để xoay, cuộn để phóng to');
    container.append(canvas);
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: RL ? RL.smooth() : true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); throw e; }
    const dpr = Math.min(devicePixelRatio || 1, 1.5); renderer.debug.checkShaderErrors = false; renderer.setPixelRatio(dpr); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.background = k.tex(512, 512, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * .35, 10, w / 2, h * .5, w * .75); gr.addColorStop(0, '#2b2b2d'); gr.addColorStop(.6, '#141415'); gr.addColorStop(1, '#070707'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    scene.fog = new T.Fog(0x0b0b0c, 10, 24);
    const cam = new T.PerspectiveCamera(34, 1, .05, 80);
    const envRT = RL && RL.env(T, renderer, scene, { k: .6, ground: '.2,.18,.14' });
    scene.add(new T.HemisphereLight(0xf4f6ff, 0x2a2622, RL ? .55 : 1.05));
    const key = new T.DirectionalLight(0xfff1dc, 2.7); key.position.set(4, 7, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 25 }); key.shadow.bias = -.0004; key.shadow.normalBias = .02; scene.add(key);
    const rim = new T.DirectionalLight(0x9fb8ff, 1.3); rim.position.set(-5, 3, -4); scene.add(rim);
    const under = new T.PointLight(0xffd9a0, .6, 8); under.position.set(0, 2, 3); scene.add(under);
    const root = new T.Group(); scene.add(root);
    let S = null, g = clamp(opts.growth || 0); const D = { yaw: .55, pitch: .32, zoom: 1 };
    function clear() { root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); root.clear(); }
    function setKind(kind) { clear(); S = BUILD[kind] ? BUILD[kind](T, root, k) : BUILD.chicken(T, root, k); D.pitch = S.pitch || .32; if (RL) gov = RL.governor(renderer, scene, dpr); }
    let gov = null; setKind(opts.kind || 'chicken');
    // điều khiển
    const cur = { yaw: .55, pitch: D.pitch, zoom: 1, y: .4, d: 3.4 }; let lastInput = -9;
    const ptrs = new Map(); let pinch0 = 0, zoom0 = 1;
    const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
    canvas.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas.classList.add('grab'); lastInput = now(); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = D.zoom; } });
    canvas.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; lastInput = now();
      if (ptrs.size === 1) { D.yaw -= dx * .008; D.pitch = clamp(D.pitch + dy * .006, -.12, 1.4); } else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) D.zoom = clamp(zoom0 * pinch0 / d, .45, 2.2); } });
    const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size) canvas.classList.remove('grab'); pinch0 = 0; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); D.zoom = clamp(D.zoom * Math.exp(e.deltaY * .0012), .45, 2.2); lastInput = now(); }, { passive: false });
    canvas.addEventListener('dblclick', () => { D.yaw = .55; D.pitch = S.pitch || .32; D.zoom = 1; });
    canvas.addEventListener('keydown', e => { const m = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (m) { e.preventDefault(); D.yaw += m[0]; D.pitch = clamp(D.pitch + m[1], -.12, 1.4); lastInput = now(); } else if (e.key === '+' || e.key === '=') D.zoom = clamp(D.zoom * .9, .45, 2.2); else if (e.key === '-') D.zoom = clamp(D.zoom * 1.1, .45, 2.2); });
    const ro = new ResizeObserver(() => { const W = container.clientWidth, H = container.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }); ro.observe(container);
    let raf = 0, running = true, prev = now(); const ask = RL ? RL.frame : (c, f) => requestAnimationFrame(f), drop = RL ? RL.drop : cancelAnimationFrame;
    function frame() {
      raf = 0; if (!running) return;
      const t = now(), dt = Math.min(.09, t - prev); prev = t;
      if (t - lastInput > 4 && !reduced()) D.yaw += dt * .09;
      const v = S.view(g); const f = 1 - Math.pow(.001, dt);
      cur.yaw = lerp(cur.yaw, D.yaw, f * 1.6 > 1 ? 1 : f * 1.6); cur.pitch = lerp(cur.pitch, D.pitch, Math.min(1, f * 1.6)); cur.zoom = lerp(cur.zoom, D.zoom, Math.min(1, f)); cur.y = lerp(cur.y, v.y, Math.min(1, f * 1.2)); cur.d = lerp(cur.d, v.d, Math.min(1, f * 1.2));
      const portrait = cam.aspect < 1 ? 1 / cam.aspect * .75 : 1, dist = cur.d * cur.zoom * Math.max(1, portrait);
      cam.position.set(Math.sin(cur.yaw) * Math.cos(cur.pitch) * dist, cur.y + Math.sin(cur.pitch) * dist, Math.cos(cur.yaw) * Math.cos(cur.pitch) * dist); cam.lookAt(0, cur.y, 0);
      S.update(g, t, dt);
      if (gov) gov.tick(); renderer.render(scene, cam); if (!document.hidden) raf = ask(canvas, frame);
    }
    const onVis = () => { if (!document.hidden && running && !raf) { prev = now(); raf = ask(canvas, frame); } }; document.addEventListener('visibilitychange', onVis);
    raf = ask(canvas, frame);
    return {
      _x: { T, renderer, scene, cam, get gov() { return gov || { level: 0 }; } }, pause() { running = false; drop(raf); raf = 0; },
      setKind(kd) { setKind(kd); D.zoom = 1; },
      setGrowth(x) { g = clamp(x); },
      dispose() { running = false; drop(raf); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); clear(); if (envRT) envRT.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); }
    };
  }

  window.StudyTLife = { mount, stageOf, STAGES, LIST };
})();
