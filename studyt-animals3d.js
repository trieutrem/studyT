/* StudyT Animals 3D (v98) — heo, bò, cừu, gà, thỏ, vịt dựng theo giải phẫu thật (dùng studyt-real3d.js).
   Mỗi hàm trả về { root, hop, body, neck, ears, arms, legs, tail, eyes, hang… } để studyt-pig3d.js điều khiển.
   Thân, cổ, chân là một bề mặt liền có xương; mũi hướng +z, chân chạm y = 0. o.far = bản nhẹ cho con vật ở xa. */
(() => {
  'use strict';
  const R = window.StudyTReal; if (!R || window.StudyTAnimals) return;
  const rig = T => { const root = new T.Group(), hop = new T.Group(), body = new T.Group(); root.add(hop); hop.add(body); return { root, hop, body }; };
  const LEG = [[3, 4], [5, 6]]; // xương chân: [trái, phải] trước / sau
  const put = (g, p, r, s) => { g.position.set(p[0], p[1], p[2]); if (r) g.rotation.set(r[0], r[1], r[2]); if (s != null) typeof s === 'number' ? g.scale.setScalar(s) : g.scale.set(s[0], s[1], s[2]); return g; };
  const mesh = (T, geo, mat, parent, p, r, s) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; put(m, p || [0, 0, 0], r, s); parent.add(m); return m; };

  /* mắt có mí: nhóm chớp mắt bằng cách co scale.y */
  function eyes(T, head, x, y, z, ry, r, o = {}) {
    return [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * x, y, z); g.rotation.set(o.rx || 0, s * ry, 0); head.add(g); const e = R.eyeball(T, r, o); g.add(e); return g; });
  }
  function ears(T, head, geo, mat, p, rot, fur) {
    return [-1, 1].map(s => {
      const pv = new T.Group(); pv.position.set(s * p[0], p[1], p[2]); head.add(pv); // rotation.z do bộ điều khiển đặt
      const inner = new T.Group(); inner.rotation.set(rot[0], s * rot[1], 0); inner.scale.x = s; pv.add(inner);
      const m = mesh(T, geo, mat, inner); if (fur) R.fur(T, m, { ...fur, parent: inner }); return pv;
    });
  }
  function gradCap(T, head, p, sc, rot) {
    const cloth = R.skin(T, { color: 0x16161c, rough: .82, vc: false, bump: .004, scale: 14, weave: 160 }), gold = new T.MeshStandardMaterial({ color: 0xe0a92a, roughness: .5, metalness: .35 });
    const hat = put(new T.Group(), p, rot || [-.12, 0, .07], sc); head.add(hat);
    mesh(T, new T.CylinderGeometry(.5, .57, .3, 40), cloth, hat, [0, .02, 0]);
    mesh(T, new T.BoxGeometry(1.42, .05, 1.42, 6, 1, 6), cloth, hat, [0, .2, 0], [0, Math.PI / 4, 0]);
    mesh(T, new T.SphereGeometry(.06, 14, 10), cloth, hat, [0, .24, 0], null, [1, .5, 1]);
    const cd = new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, .25, 0), new T.Vector3(.45, .25, .05), new T.Vector3(.92, .24, 0)]), 16, .016, 6); mesh(T, cd, gold, hat);
    const hang = put(new T.Group(), [.95, .24, 0]); hat.add(hang); mesh(T, new T.CylinderGeometry(.016, .016, .42, 6), gold, hang, [0, -.2, 0]); mesh(T, new T.SphereGeometry(.045, 10, 8), gold, hang, [0, -.42, 0]);
    const threads = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; const c = new T.CylinderGeometry(.009, .009, .26, 4); c.translate(Math.cos(a) * .035, -.56, Math.sin(a) * .035); threads.push(c); } threads.forEach(g => mesh(T, g, gold, hang));
    return hang;
  }

  /* ================= HEO ================= */
  const PIG = { pink: { c: 0xe3a392, f: 0xf6ddd0 }, light: { c: 0xefc3b2, f: 0xfff0e6 }, brown: { c: 0x8d4b2c, f: 0xa5613a }, spotted: { c: 0xe6b3a2, f: 0xf3dccd, patch: { color: 0x2c211e, scale: 1.7, thr: .56, seed: 4 } } };
  const pigParts = () => [
    { e: [0, .98, -.1], r: [.56, .55, 1.0] }, { e: [0, 1.0, -.58], r: [.53, .53, .54], k: .4 }, { e: [0, .8, -.02], r: [.51, .42, .78], k: .3 }, { e: [0, 1.0, .46], r: [.53, .55, .56], k: .4 },
    { a: [0, 1.02, .6], b: [0, 1.06, .96], r: [.49, .41], k: .35, b1: 1, wk: .7 },
    { e: [0, 1.12, 1.12], r: [.34, .36, .34], k: .25, b1: 2, wk: .4 }, { e: [.17, .94, 1.1], r: [.2, .22, .28], k: .2, b1: [2, 2], m: 1 },
    { a: [0, 1.03, 1.3], b: [0, .96, 1.62], r: [.235, .172], k: .16, b1: 2 }, { e: [.12, .96, 1.38], r: [.1, .11, .2], k: .1, b1: [2, 2], m: 1 },
    { e: [0, .82, 1.36], r: [.14, .075, .27], k: .035, b1: 2, c: 0xffe6de, f: .6 },
    { e: [0, .965, 1.72], r: [.188, .16, .055], k: .05, b1: 2, c: 0xffc2bb, f: 0 },
    { e: [.068, .972, 1.79], r: [.033, .05, .06], k: .02, b1: [2, 2], m: 1, sub: 1, c: 0x5a2f2b, f: 0 },
    { e: [.19, 1.31, 1.24], r: [.1, .05, .1], k: .09, b1: [2, 2], m: 1 },
    { e: [.25, 1.2, 1.335], r: [.055, .04, .055], k: .05, b1: [2, 2], m: 1, sub: 1, c: 0xd99a90, f: 0 },
    // chân trước, chân sau
    { e: [.31, .82, .5], r: [.19, .36, .25], k: .16, b1: LEG[0], m: 1, wk: .3 }, { a: [.32, .6, .5], b: [.32, .3, .52], r: [.145, .095], k: .1, b1: LEG[0], m: 1, wk: .1 }, { a: [.32, .3, .52], b: [.32, .12, .5], r: [.09, .082], k: .06, b1: LEG[0], m: 1 },
    { e: [.31, .86, -.66], r: [.23, .4, .34], k: .18, b1: LEG[1], m: 1, wk: .3 }, { a: [.33, .58, -.66], b: [.33, .36, -.84], r: [.15, .092], k: .1, b1: LEG[1], m: 1, wk: .1 }, { a: [.33, .36, -.84], b: [.33, .12, -.78], r: [.09, .08], k: .05, b1: LEG[1], m: 1 },
    ...[[.32, .53], [.33, -.75]].flatMap(([x, z], i) => [-1, 1].map(q => ({ a: [x + q * .042, .1, z], b: [x + q * .045, .035, z + .05], r: [.052, .045], k: .02, b1: LEG[i], m: 1, c: 0x6d4d42, f: 0 })))
  ];
  const pigBones = [{ p: [0, 1, 0] }, { p: [0, 1.04, .66], parent: 0 }, { p: [0, 1.1, 1.0], parent: 1 }, { p: [-.32, .85, .5], parent: 0 }, { p: [.32, .85, .5], parent: 0 }, { p: [-.33, .88, -.68], parent: 0 }, { p: [.33, .88, -.68], parent: 0 }];
  function pig(T, o = {}) {
    const { root, hop, body } = rig(T), t = PIG[o.tone] || PIG.pink, sch = o.style === 'scholar', far = o.far, small = (o.scale || 1) < .7, q = o.lite ? .7 : 1;
    const col = sch ? 0xe0ab93 : t.c;
    const geo = R.sdf(T, 'pig' + (far ? 'f' : ''), pigParts, { res: far ? 30 : 58, nb: 7, paint: (x, y, z, nx, ny, nz, c) => { if (y < .75 && y > .15) c[2] *= .97; if (nx * nx > .5 && z > 1.0 && y < 1.15 && y > .9) c[1] *= .95; } });
    const mat = R.skin(T, { color: col, rough: .58, bump: .006, scale: 42, mott: .13, sss: 0x7a2a1c, patch: t.patch });
    const { mesh: m, bones: B } = R.creature(T, body, geo, mat, pigBones);
    if (!far && (sch || !(small || o.lite))) R.fur(T, m, sch ? { geo: R.sdf(T, 'pigs', pigParts, { res: 26, nb: 7, paint: (x, y, z, nx, ny, nz, c) => { c[3] *= z > 1.22 ? .22 : z > 1.0 ? .55 : 1; } }), q, len: .17, den: 26, layers: 13, thick: .62, curl: 13, color: 0xe4b48c, root: .55, comb: [0, -.8, -.5], tip: 0xfff0d8 } : { geo: R.sdf(T, 'pigl', pigParts, { res: 25, nb: 7 }), q, len: .055, den: 52, layers: 7, thick: .34, sparse: .55, color: t.f, root: .8, patch: t.patch && { ...t.patch, color: 0x1b1412 }, comb: [0, -.35, -1.1] });
    const head = R.hang(T, B[2], [0, 1.1, 1.0]);
    const eg = R.ear(T, { len: .44, w: .2, cup: .35, th: .022, bend: 1.15, out: 0xffffff, inn: 0xffc4bc, shape: t => Math.pow(Math.sin(Math.min(1, t * .78 + .24) * Math.PI), .7) * (1 - t * .12) });
    const er = ears(T, head, eg, mat, [.2, 1.4, 1.02], [.3, .5], far || sch || small || o.lite ? null : { len: .03, den: 60, layers: 5, thick: .35, sparse: .5, color: t.f, root: .8 });
    const ey = eyes(T, head, .247, 1.2, 1.312, .95, .054, { iris: '#4a2a18', iris2: '#7a4a28', ir: .86, white: '#2a1712' });
    if (sch) { // kính gọng tròn
      const gm = new T.MeshPhysicalMaterial({ color: 0x23262e, metalness: .7, roughness: .28, clearcoat: 1 }), lm = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: 0, depthWrite: false, envMapIntensity: 2.5 });
      [-1, 1].forEach(s => { const g = put(new T.Group(), [s * .215, 1.2, 1.44], [0, s * .5, 0]); head.add(g); mesh(T, new T.TorusGeometry(.115, .011, 10, 40), gm, g); const l = mesh(T, new T.CircleGeometry(.112, 32), lm, g); l.castShadow = false; const c = new T.TubeGeometry(new T.LineCurve3(new T.Vector3(s * .3, 1.215, 1.38), new T.Vector3(s * .37, 1.24, 1.02)), 2, .008, 6); mesh(T, c, gm, head); });
      mesh(T, new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.115, 1.215, 1.49), new T.Vector3(0, 1.27, 1.56), new T.Vector3(.115, 1.215, 1.49)), 10, .01, 6), gm, head);
    }
    if (o.bow) { const bm = R.skin(T, { color: 0xc72b5c, rough: .5, vc: false, bump: .003, weave: 180 }), b = put(new T.Group(), [.17, 1.47, 1.0], [.2, .2, -.5]); head.add(b); [-1, 1].forEach(s => mesh(T, R.sdf(T, 'bow' + s, [{ a: [s * .02, 0, 0], b: [s * .13, 0, 0], r: [.02, .055], k: 0 }, { e: [s * .15, 0, .05], r: [.05, .035, .05], k: .02, sub: 1 }], { res: 26 }), bm, b)); mesh(T, new T.SphereGeometry(.03, 14, 10), bm, b); }
    const tail = put(new T.Group(), [0, 1.18, -1.08]); body.add(tail); const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = u * Math.PI * 3.1; pts.push(new T.Vector3(Math.sin(a) * .06 * Math.min(1, u * 3), -.02 + Math.cos(a) * .06 * Math.min(1, u * 3), -u * .2)); }
    mesh(T, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .02, 8), R.skin(T, { color: col, vc: false, bump: .003, scale: 60 }), tail);
    const hang = o.style === 'grad' ? gradCap(T, head, [0, 1.5, 1.0], .44, [-.1, 0, .06]) : null;
    return { kind: 'pig', quad: true, root, hop, body, neck: B[1], head: B[2], ears: er, arms: [], legs: [B[3], B[4], B[5], B[6]], tail, eyes: ey, hang, nostrils: [], book: null, earBase: .5, len: 1.35 };
  }

  /* ================= BÒ ================= */
  const cowParts = () => [
    { e: [0, 1.52, -.05], r: [.47, .47, .98] }, { e: [0, 1.62, -.72], r: [.4, .37, .42], k: .35 }, { e: [.26, 1.78, -.78], r: [.1, .08, .14], k: .16, m: 1, b1: [0, 0] }, { e: [0, 1.33, .02], r: [.46, .44, .78], k: .25 }, { e: [0, 1.52, .55], r: [.4, .47, .44], k: .35 }, { e: [0, 1.88, .3], r: [.13, .1, .5], k: .25 },
    { a: [0, 1.62, .72], b: [0, 1.86, 1.2], r: [.34, .22], k: .25, b1: 1, wk: .6 }, { e: [0, 1.33, .92], r: [.06, .22, .26], k: .12, b1: 1 },
    { e: [0, 1.95, 1.36], r: [.2, .22, .25], k: .14, b1: 2, wk: .3 }, { a: [0, 1.92, 1.42], b: [0, 1.67, 1.86], r: [.17, .135], k: .14, b1: 2 }, { e: [.1, 1.84, 1.46], r: [.09, .13, .16], k: .1, m: 1, b1: [2, 2] },
    { e: [0, 1.63, 1.92], r: [.155, .12, .1], k: .06, b1: 2, c: 0xd9a49a, f: .1 }, { e: [0, 1.55, 1.84], r: [.11, .055, .13], k: .03, b1: 2, c: 0xe2b3a8, f: .3 },
    { e: [.08, 1.665, 2.0], r: [.034, .026, .05], k: .02, m: 1, b1: [2, 2], sub: 1, c: 0x4a2a26, f: 0 },
    { e: [.185, 2.0, 1.42], r: [.05, .05, .09], k: .07, m: 1, b1: [2, 2] }, { e: [.205, 1.955, 1.5], r: [.05, .042, .06], k: .04, m: 1, b1: [2, 2], sub: 1, c: 0x6a4a40, f: 0 },
    { e: [0, .98, -.38], r: [.23, .2, .26], k: .1, c: 0xe9b3a6, f: .15 }, ...[-1, 1].flatMap(q => [{ a: [.1, .84, -.38 + q * .1], b: [.105, .74, -.38 + q * .11], r: [.032, .024], k: .03, m: 1, b1: [0, 0], c: 0xdf9f93, f: 0 }]),
    { e: [.27, 1.32, .5], r: [.16, .38, .24], k: .14, m: 1, b1: LEG[0], wk: .3 }, { a: [.27, 1.05, .5], b: [.27, .62, .52], r: [.125, .082], k: .1, m: 1, b1: LEG[0], wk: .1 }, { a: [.27, .6, .52], b: [.27, .2, .5], r: [.078, .056], k: .05, m: 1, b1: LEG[0] },
    { e: [.27, 1.38, -.68], r: [.21, .46, .32], k: .16, m: 1, b1: LEG[1], wk: .3 }, { a: [.28, 1.05, -.72], b: [.28, .7, -.92], r: [.14, .078], k: .1, m: 1, b1: LEG[1], wk: .1 }, { a: [.28, .7, -.92], b: [.28, .2, -.86], r: [.076, .056], k: .05, m: 1, b1: LEG[1] },
    ...[[.27, .52], [.28, -.84]].flatMap(([x, z], i) => [{ e: [x, .19, z - .01], r: [.082, .07, .085], k: .04, m: 1, b1: LEG[i] }, ...[-1, 1].map(q => ({ a: [x + q * .04, .13, z + .01], b: [x + q * .046, .045, z + .06], r: [.052, .052], k: .015, m: 1, b1: LEG[i], c: 0x2b2320, f: 0 }))])
  ];
  const cowBones = [{ p: [0, 1.5, 0] }, { p: [0, 1.62, .74], parent: 0 }, { p: [0, 1.9, 1.24], parent: 1 }, { p: [-.27, 1.3, .5], parent: 0 }, { p: [.27, 1.3, .5], parent: 0 }, { p: [-.28, 1.35, -.7], parent: 0 }, { p: [.28, 1.35, -.7], parent: 0 }];
  function cow(T, o = {}) {
    const { root, hop, body } = rig(T), far = o.far, q = o.lite ? .6 : 1, brown = o.tone === 'brown', patch = brown ? null : { color: 0x17120f, scale: 1.75, thr: .54, seed: (o.seed || 5) % 17 };
    const col = brown ? 0x9a5a30 : 0xf1ece3, geo = R.sdf(T, 'cow' + (far ? 'f' : ''), cowParts, { res: far ? 32 : 64, nb: 7 });
    const mat = R.skin(T, { color: col, rough: .72, bump: .004, scale: 34, mott: .1, patch });
    const { mesh: m, bones: B } = R.creature(T, body, geo, mat, cowBones);
    if (!far) R.fur(T, m, { geo: R.sdf(T, 'cowl', cowParts, { res: 28, nb: 7 }), q, len: .028, den: 78, layers: 6, thick: .6, color: col, root: .72, patch, comb: [0, -.7, -.9] });
    const head = R.hang(T, B[2], [0, 1.9, 1.24]);
    const eg = R.ear(T, { len: .3, w: .1, cup: .7, th: .02, bend: .2, inn: 0xe0a99c }), earM = R.skin(T, { color: brown ? 0x8a4e2a : 0x1d1714, rough: .8 });
    const er = [-1, 1].map(s => { const pv = put(new T.Group(), [s * .18, 2.03, 1.27]); head.add(pv); const inr = put(new T.Group(), [0, 0, 0], [.2, s * .25, -s * 1.5]); pv.add(inr); const e = mesh(T, eg, earM, inr); if (!far && !o.lite) R.fur(T, e, { len: .05, den: 60, layers: 6, color: brown ? 0x8a4e2a : 0x2a211c, parent: inr }); return pv; });
    const hornM = R.skin(T, { color: 0xffffff, rough: .4, bump: .004, scale: 30, mott: .2 });
    [-1, 1].forEach(s => { const q = [[0, 0, 0], [.1, .03, .02], [.17, .1, .05], [.19, .2, .08]], P = []; for (let i = 0; i < 9; i++) { const c = new T.CatmullRomCurve3(q.map(p => new T.Vector3(p[0] * s, p[1], p[2]))), a = c.getPoint(i / 9), b = c.getPoint((i + 1) / 9), w = t => .044 * (1 - t * .8); P.push({ a: a.toArray(), b: b.toArray(), r: [w(i / 9), w((i + 1) / 9)], k: .012, c: i > 6 ? 0x4a3d33 : 0xddcdab }); } mesh(T, R.sdf(T, 'horn' + s, P, { res: 36 }), hornM, head, [s * .13, 2.1, 1.27]); });
    const ey = eyes(T, head, .193, 1.958, 1.475, 1.1, .05, { iris: '#2e1a10', iris2: '#4a2c18', ir: .9, white: '#1a0f0a', pupil: 'big' });
    const tail = put(new T.Group(), [0, 1.88, -1.06]); body.add(tail); mesh(T, new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, .04], [0, -.02, -.06], [0, -.3, -.12], [0, -.75, -.08]].map(p => new T.Vector3(...p))), 18, .026, 8), R.skin(T, { color: col, vc: false }), tail);
    const tf = mesh(T, R.sdf(T, 'tuft', [{ e: [0, 0, 0], r: [.045, .13, .045] }], { res: 16 }), R.skin(T, { color: brown ? 0x4a2a16 : 0x1d1714 }), tail, [0, -.86, -.08]); if (!far && !o.lite) R.fur(T, tf, { len: .1, den: 50, layers: 10, color: brown ? 0x4a2a16 : 0x2a211c, comb: [0, -1.4, 0] });
    return { kind: 'cow', quad: true, root, hop, body, neck: B[1], head: B[2], ears: er, arms: [], legs: [B[3], B[4], B[5], B[6]], tail, eyes: ey, hang: null, nostrils: [], earBase: .1, len: 1.5 };
  }

  /* ================= CỪU ================= */
  const lump = (x, y, z) => (y > .62 && z < 1.02 ? 1 : 0);
  const sheepParts = () => [
    { e: [0, 1.12, -.06], r: [.58, .5, .84] }, { e: [0, 1.18, -.5], r: [.52, .46, .42], k: .25 }, { e: [0, 1.17, .45], r: [.48, .47, .42], k: .25 },
    { a: [0, 1.3, .6], b: [0, 1.52, .88], r: [.32, .23], k: .2, b1: 1, wk: .5 }, { e: [0, 1.78, .94], r: [.17, .1, .15], k: .1, b1: 2 },
    { e: [0, 1.62, 1.05], r: [.165, .18, .2], k: .06, b1: 2, wk: .3, c: 0x777777, f: .1 }, { a: [0, 1.6, 1.12], b: [0, 1.42, 1.42], r: [.145, .092], k: .1, b1: 2, c: 0x777777, f: .1 }, { e: [0, 1.36, 1.36], r: [.065, .045, .12], k: .03, b1: 2, c: 0x808080, f: .1 },
    { e: [0, 1.42, 1.5], r: [.055, .04, .03], k: .03, b1: 2, c: 0x4a4040, f: 0 }, { e: [.028, 1.425, 1.535], r: [.016, .012, .022], k: .01, m: 1, b1: [2, 2], sub: 1, c: 0x181212, f: 0 },
    { e: [.15, 1.68, 1.12], r: [.04, .035, .07], k: .05, m: 1, b1: [2, 2], c: 0x777777, f: .1 }, { e: [.158, 1.632, 1.17], r: [.04, .034, .05], k: .03, m: 1, b1: [2, 2], sub: 1, c: 0x4a4444, f: 0 },
    { e: [.27, .86, .42], r: [.17, .26, .2], k: .12, m: 1, b1: LEG[0], wk: .3 }, { a: [.27, .62, .42], b: [.27, .12, .42], r: [.075, .052], k: .03, m: 1, b1: LEG[0], c: 0x777777, f: .1, wk: .1 },
    { e: [.28, .88, -.52], r: [.2, .3, .24], k: .12, m: 1, b1: LEG[1], wk: .3 }, { a: [.28, .62, -.54], b: [.28, .4, -.66], r: [.09, .062], k: .03, m: 1, b1: LEG[1], c: 0x777777, f: .1, wk: .1 }, { a: [.28, .4, -.66], b: [.28, .12, -.6], r: [.062, .05], k: .03, m: 1, b1: LEG[1], c: 0x777777, f: .1 },
    ...[[.27, .44], [.28, -.58]].flatMap(([x, z], i) => [-1, 1].map(q => ({ a: [x + q * .028, .09, z], b: [x + q * .03, .03, z + .035], r: [.036, .034], k: .01, m: 1, b1: LEG[i], c: 0x1c1816, f: 0 })))
  ];
  const sheepBones = [{ p: [0, 1.1, 0] }, { p: [0, 1.3, .58], parent: 0 }, { p: [0, 1.58, .94], parent: 1 }, { p: [-.27, .85, .42], parent: 0 }, { p: [.27, .85, .42], parent: 0 }, { p: [-.28, .88, -.54], parent: 0 }, { p: [.28, .88, -.54], parent: 0 }];
  function sheep(T, o = {}) {
    const { root, hop, body } = rig(T), far = o.far, q = (o.lite ? .75 : 1) * ((o.scale || 1) < .7 ? .75 : 1), w = { white: [0xefe8d9, 0x9a8f86], cream: [0xe6d2ae, 0xa07c5c], black: [0x3a322e, 0x4a423e], grey: [0xb3aca4, 0x6a625c] }[o.tone || 'white'] || [0xefe8d9, 0x9a8f86];
    const geo = R.sdf(T, 'sheep' + (far ? 'f' : ''), sheepParts, { res: far ? 30 : 58, nb: 7, bump: [.055, 7.5, lump] });
    const woolC = new T.Color(w[0]), faceC = new T.Color(w[1]);
    const mat = R.skin(T, { color: w[0], rough: .92, bump: .02, scale: 22, mott: .16 });
    if (o.tone !== 'black') mat.color.copy(woolC); else mat.color.copy(faceC).lerp(woolC, .5);
    const { mesh: m, bones: B } = R.creature(T, body, geo, mat, sheepBones);
    if (!far) R.fur(T, m, { geo: R.sdf(T, 'sheepl', sheepParts, { res: 27, nb: 7, bump: [.055, 7.5, lump] }), q, len: .1, den: 34, layers: 11, thick: .74, curl: 26, color: w[0], root: .5, comb: [0, -.35, 0], tip: 0xffffff });
    const head = R.hang(T, B[2], [0, 1.58, .94]), faceM = R.skin(T, { color: faceC.clone().multiplyScalar(.62), rough: .8, bump: .003 });
    const er = [-1, 1].map(s => { const pv = put(new T.Group(), [s * .13, 1.7, 1.0]); head.add(pv); const i = put(new T.Group(), [0, 0, 0], [.35, s * .2, -s * 1.65]); pv.add(i); mesh(T, R.ear(T, { len: .25, w: .075, cup: .7, th: .016, bend: .4, inn: 0xe0a8a0 }), faceM, i); return pv; });
    const ey = eyes(T, head, .148, 1.633, 1.155, 1.1, .036, { iris: '#a8792c', iris2: '#d0a04a', ir: .92, white: '#241612', pupil: 'bar' });
    const tail = put(new T.Group(), [0, 1.22, -.92]); body.add(tail); const tm = mesh(T, R.sdf(T, 'stail', [{ a: [0, 0, 0], b: [0, -.24, -.08], r: [.1, .07] }], { res: 20 }), R.skin(T, { color: w[0], rough: .95 }), tail); if (!far && !o.lite) R.fur(T, tm, { len: .08, den: 34, layers: 9, thick: .74, curl: 26, color: w[0], parent: tail });
    const hang = o.grad ? gradCap(T, head, [0, 1.93, .95], .36, [-.12, 0, .08]) : null;
    if (o.bell) { const nb = R.hang(T, B[1], [0, 1.3, .58]); mesh(T, new T.TorusGeometry(.27, .02, 8, 36), new T.MeshStandardMaterial({ color: 0x8c2f22, roughness: .6 }), nb, [0, 1.44, .82], [.62, 0, 0]); mesh(T, new T.SphereGeometry(.055, 18, 14), new T.MeshStandardMaterial({ color: 0xc8963a, metalness: .9, roughness: .28 }), nb, [0, 1.22, 1.02]); }
    return { kind: 'sheep', quad: true, root, hop, body, neck: B[1], head: B[2], ears: er, arms: [], legs: [B[3], B[4], B[5], B[6]], tail, eyes: ey, hang, nostrils: [], earBase: .1, len: 1.15 };
  }

  /* ================= THỎ ================= */
  const rabbitParts = () => [
    { e: [0, .5, -.12], r: [.36, .36, .5] }, { e: [0, .56, -.32], r: [.38, .38, .36], k: .2 }, { e: [0, .5, .2], r: [.27, .3, .3], k: .2 },
    { a: [0, .62, .3], b: [0, .82, .48], r: [.21, .17], k: .16, b1: 1, wk: .4 }, { e: [0, .92, .56], r: [.17, .175, .21], k: .1, b1: 2, wk: .25 }, { e: [0, .87, .74], r: [.105, .1, .12], k: .1, b1: 2 }, { e: [.045, .85, .81], r: [.055, .05, .055], k: .04, m: 1, b1: [2, 2] }, { e: [0, .81, .78], r: [.05, .035, .06], k: .03, b1: 2 },
    { e: [0, .892, .865], r: [.028, .018, .016], k: .012, b1: 2, c: 0xd98a86, f: 0 }, { e: [.143, .952, .655], r: [.05, .046, .05], k: .03, m: 1, b1: [2, 2], sub: 1, c: 0x6a4a40, f: .1 },
    { a: [.15, .4, .26], b: [.14, .08, .32], r: [.09, .055], k: .06, m: 1, b1: LEG[0], wk: .2 }, { a: [.14, .06, .3], b: [.14, .05, .42], r: [.05, .045], k: .04, m: 1, b1: LEG[0] },
    { e: [.26, .36, -.26], r: [.17, .28, .3], k: .1, m: 1, b1: LEG[1], wk: .25 }, { a: [.27, .07, -.3], b: [.27, .06, .12], r: [.062, .055], k: .05, m: 1, b1: LEG[1], wk: .1 }
  ];
  const rabbitBones = [{ p: [0, .5, 0] }, { p: [0, .64, .3], parent: 0 }, { p: [0, .84, .48], parent: 1 }, { p: [-.15, .4, .28], parent: 0 }, { p: [.15, .4, .28], parent: 0 }, { p: [-.26, .4, -.26], parent: 0 }, { p: [.26, .4, -.26], parent: 0 }];
  function rabbit(T, o = {}) {
    const { root, hop, body } = rig(T), far = o.far, q = o.lite ? .6 : 1, c = o.tone === 'brown' ? 0x94714e : o.tone === 'grey' ? 0x8f8b86 : 0xf3efe8, wild = o.tone === 'brown' || o.tone === 'grey';
    const inner = new T.Group(); inner.scale.setScalar(1.35); body.add(inner);
    const paint = (x, y, z, nx, ny, nz, q) => { if (!wild) return; const b = Math.max(0, Math.min(1, (-ny - .1) * 1.6)) + (z > .72 && y < .86 ? .5 : 0); for (let i = 0; i < 3; i++) q[i] = q[i] + (1.75 - q[i]) * Math.min(1, b) * .6; }, gk = f => R.sdf(T, 'rabbit' + (wild ? 'w' : '') + (f ? 'f' : ''), rabbitParts, { res: f ? 30 : 56, nb: 7, paint }), geo = gk(far);
    const mat = R.skin(T, { color: c, rough: .85, bump: .006, scale: 40 });
    const { mesh: m, bones: B } = R.creature(T, inner, geo, mat, rabbitBones);
    if (!far) R.fur(T, m, { geo: R.sdf(T, 'rabbitl' + (wild ? 'w' : ''), rabbitParts, { res: 24, nb: 7, paint }), q: q * .8, len: .075, den: 88, layers: 14, thick: .6, color: c, root: wild ? .42 : .7, tip: wild ? 0xfff0dc : 0xffffff, comb: [0, -.5, -1] });
    const head = R.hang(T, B[2], [0, .84, .48]);
    const eg = R.ear(T, { len: .46, w: .085, cup: .85, th: .016, bend: -.25, inn: 0xe8b2a8, shape: t => Math.pow(Math.sin(Math.min(1, t * .8 + .2) * Math.PI), .6) });
    const er = [-1, 1].map(s => { const pv = put(new T.Group(), [s * .07, 1.07, .5]); head.add(pv); const i = put(new T.Group(), [0, 0, 0], [-.28, -s * .5, 0]); pv.add(i); const e = mesh(T, eg, mat, i); if (!far && !o.lite) R.fur(T, e, { len: .025, den: 88, layers: 6, color: c, root: .7, parent: i, comb: [0, .8, 0] }); return pv; });
    const ey = eyes(T, head, .138, .952, .642, 1.15, .046, { iris: '#2c160c', iris2: '#4a2814', ir: .94, pupil: 'big' });
    if (!far) { const wm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 }); [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { const c = new T.QuadraticBezierCurve3(new T.Vector3(s * .07, .86 - i * .012, .82), new T.Vector3(s * .2, .88 - i * .02, .86), new T.Vector3(s * .3, .84 - i * .035, .8 - i * .02)); const w = new T.Mesh(new T.TubeGeometry(c, 6, .0012, 3), wm); w.raycast = () => {}; head.add(w); } }); }
    const tail = put(new T.Group(), [0, .6, -.66]); inner.add(tail); const tm = mesh(T, R.sdf(T, 'rtail', [{ e: [0, 0, 0], r: [.075, .08, .07] }], { res: 14 }), R.skin(T, { color: 0xf5f1ea }), tail); if (!far) R.fur(T, tm, { len: .06, den: 80, layers: 9, color: 0xffffff, root: .8, parent: tail });
    return { kind: 'rabbit', quad: true, root, hop, body, neck: B[1], head: B[2], ears: er, arms: [], legs: [B[3], B[4], B[5], B[6]], tail, eyes: ey, hang: null, nostrils: [], earBase: .14, len: .8 };
  }

  /* ================= GÀ, VỊT ================= */
  const birdBones = [{ p: [0, .8, 0] }, { p: [0, 1.0, .3], parent: 0 }, { p: [0, 1.5, .45], parent: 1 }];
  const henParts = () => [
    { e: [0, .86, -.02], r: [.34, .36, .52] }, { e: [0, 1.0, -.42], r: [.2, .22, .3], k: .22, rot: [-.5, 0, 0] }, { e: [0, .84, .24], r: [.3, .33, .3], k: .2 },
    { a: [0, 1.05, .3], b: [0, 1.46, .42], r: [.23, .115], k: .2, b1: 1, wk: .4 }, { e: [0, 1.56, .47], r: [.112, .12, .14], k: .08, b1: 2, wk: .2 },
    { e: [.082, 1.565, .53], r: [.028, .046, .055], k: .02, m: 1, b1: [2, 2], c: 0xb8241c, f: 0 }
  ];
  function birdLegs(T, body, x, y, z, h, mat, web) {
    return [-1, 1].map(s => {
      const p = put(new T.Group(), [s * x, y, z]); body.add(p);
      const parts = [{ a: [0, 0, 0], b: [0, -h * .3, -.02], r: [.055, .032], k: 0 }, { a: [0, -h * .3, -.02], b: [0, -h + .03, 0], r: [.026, .022], k: .02 }, { a: [0, -h + .025, 0], b: [0, -h + .02, -.09], r: [.018, .01], k: .015 }];
      [-.5, 0, .5].forEach(a => parts.push({ a: [0, -h + .025, 0], b: [Math.sin(a) * .15, -h + .018, Math.cos(a) * .17], r: [.02, .011], k: .015 })); if (web) parts.push({ e: [0, -h + .016, .08], r: [.075, .01, .08], k: .015 });
      mesh(T, R.sdf(T, 'bl' + h + (web || ''), parts, { res: 30 }), mat, p); return p;
    });
  }
  function chicken(T, o = {}) {
    const { root, hop, body } = rig(T), far = o.far, inner = new T.Group(); inner.scale.setScalar(1.15); body.add(inner);
    const P = { white: [0xf4efe4, 0xf4efe4, 0xe6dfd0, 0xffffff], brown: [0xa1522a, 0xc47a3a, 0x5a2a18, 0x1f2a24], gold: [0xcf9440, 0xe8b65c, 0x9a6228, 0x3a2a1a] }[o.tone] || [0xf4efe4, 0xf4efe4, 0xe6dfd0, 0xffffff];
    const geo = R.sdf(T, 'hen' + (far ? 'f' : ''), henParts, { res: far ? 22 : 40, nb: 3 }), mat = R.skin(T, { color: P[0], rough: .85, bump: .01, scale: 30 });
    const { mesh: m, bones: B } = R.creature(T, inner, geo, mat, birdBones);
    const fm = R.featherMat(T), n = far ? 260 : o.lite ? 1000 : 1400;
    const fg = R.featherC || (R.featherC = {}), fk = 'hen' + (o.tone || 'w') + n; fg[fk] = fg[fk] || R.feathers(T, geo, { n, len: .15, wid: .09, seed: 4, comb: [0, -.35, -1], size: (x, y, z) => y > 1.2 ? .5 : y > 1.0 && z > .2 ? .7 : 1, color: (x, y, z, r) => y > 1.05 && z > .15 ? P[1] : r < .18 ? P[2] : P[0] });
    const fe = new T.SkinnedMesh(fg[fk], fm); fe.bind(m.skeleton, m.bindMatrix); fe.castShadow = false; fe.receiveShadow = true; fe.frustumCulled = false; fe.raycast = () => {}; inner.add(fe);
    const head = R.hang(T, B[2], [0, 1.5, .45]), red = R.skin(T, { color: 0xc2261d, rough: .5, bump: .01, scale: 60, sss: 0x7a1408, vc: false }), horn = R.skin(T, { color: 0xd9a24a, rough: .4, bump: .003, vc: false }), legM = R.skin(T, { color: 0xd49a3c, rough: .6, bump: .02, scale: 70, vc: false });
    mesh(T, R.sdf(T, 'comb', [{ e: [0, 0, 0], r: [.022, .05, .13], k: 0 }, ...[-.1, -.045, .015, .07, .115].map((z, i) => ({ a: [0, .02, z], b: [0, [.1, .13, .14, .12, .08][i], z - .015], r: [.024, .01], k: .025 }))], { res: 40 }), red, head, [0, 1.68, .47], [-.1, 0, 0]);
    [-1, 1].forEach(s => mesh(T, R.sdf(T, 'watt', [{ e: [0, 0, 0], r: [.022, .07, .04] }], { res: 18 }), red, head, [s * .035, 1.42, .59], [.15, 0, s * .12]));
    mesh(T, R.sdf(T, 'beak', [{ a: [0, 0, 0], b: [0, -.025, .115], r: [.042, .008], k: 0 }, { a: [0, -.035, 0], b: [0, -.045, .085], r: [.028, .007], k: .006 }], { res: 34 }), horn, head, [0, 1.555, .585]);
    const ey = eyes(T, head, .1, 1.578, .54, 1.25, .024, { iris: '#c8661c', iris2: '#e89a3a', ir: .95, pupil: 'big' });
    const qg = R.quill(T, .5, .1, .15), qm = R.featherMat(T);
    const tail = put(new T.Group(), [0, 1.08, -.6]); inner.add(tail); for (let i = 0; i < 11; i++) { const s = i / 10 * 2 - 1, c = new T.Color(P[3]).lerp(new T.Color(P[0]), .15 + (i % 3) * .08), mm = qm.clone(); mm.color.copy(c); const q = mesh(T, qg, mm, tail, [s * .05, .02, 0], [.95 - Math.abs(s) * .25, s * .55, s * .9], .85 + (i % 2) * .2); q.material.vertexColors = false; }
    const wq = R.quill(T, .46, .1, .1), arms = [-1, 1].map(s => {
      const p = put(new T.Group(), [s * .3, 1.0, .16]); inner.add(p); const g = R.sdf(T, 'hw', [{ e: [0, -.07, -.18], r: [.05, .17, .3], rot: [-.25, 0, 0] }], { res: 26 }); mesh(T, g, mat, p);
      const k = 'hw' + (o.tone || 'w'); fg[k] = fg[k] || R.feathers(T, g, { n: 130, len: .16, wid: .09, seed: 8, color: (x, y, z, r) => r < .2 ? P[2] : P[0] }); const c = mesh(T, fg[k], fm, p); c.raycast = () => {};
      for (let i = 0; i < 6; i++) { const mm = qm.clone(); mm.vertexColors = false; mm.color.set(i % 2 ? P[2] : P[0]); mesh(T, wq, mm, p, [s * .045, .02 - i * .045, -.16], [.18 + i * .02, -s * .06, -s * 1.35], .82); } return p;
    });
    const legs = birdLegs(T, inner, .13, .56, .02, .56, legM);
    return { kind: 'chicken', root, hop, body, neck: B[1], head: B[2], ears: [], arms, legs, tail, eyes: ey, hang: null, nostrils: [], earBase: 0, len: .8, bird: true };
  }
  const duckParts = () => [{ e: [0, .16, 0], r: [.2, .17, .36] }, { e: [0, .24, -.3], r: [.1, .06, .16], k: .12, rot: [.5, 0, 0] }, { a: [0, .22, .22], b: [0, .46, .28], r: [.11, .07], k: .1, c: 0xeeeeee }, { e: [0, .52, .31], r: [.082, .08, .1], k: .05, c: 0xeeeeee }, { e: [0, .5, .43], r: [.045, .016, .075], k: .02, c: 0xe8a03a, f: 0 }];
  function duck(T, mallard) {
    const g = new T.Group(), geo = R.sdf(T, 'duck' + (mallard ? 'm' : ''), duckParts, { res: 44, paint: (x, y, z, nx, ny, nz, c) => { if (!mallard || c[3] < .5) return; const h = y > .36 && z > .15; const k = h ? [.05, .28, .14] : z > .16 ? [.36, .2, .12] : [.62, .58, .52]; for (let i = 0; i < 3; i++) c[i] = k[i]; } });
    mesh(T, geo, R.skin(T, { color: 0xffffff, rough: .7, bump: .01, scale: 40 }), g); const f = mesh(T, R.feathers(T, geo, { n: 200, len: .1, wid: .06, color: (x, y, z) => z > .14 && y > .3 ? null : mallard ? (z > .12 ? 0x6a4028 : 0xa09a90) : 0xffffff }), R.featherMat(T), g); f.castShadow = false;
    eyes(T, g, .068, .54, .345, 1.2, .014, { ir: .9 }); return g;
  }
  window.StudyTAnimals = { pig, cow, sheep, chicken, rabbit, duck, gradCap };
})();
