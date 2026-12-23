/* StudyT People 3D (v98): người trong các cảnh học bài, tỉ lệ cơ thể thật.
   Mặt, tóc, tay, quần áo đều là lưới liền khối dựng bằng StudyTReal; khung khớp giữ nguyên như bản cũ
   để các tư thế gõ máy, viết, giơ tay, vỗ tay trong studyt-scenes3d.js dùng lại được. */
(() => {
  'use strict';
  const R = window.StudyTReal; if (!R || window.StudyTPeople) return;

  /* ---------- đầu ---------- */
  const headParts = f => [
    { e: [0, .168, -.014], r: [.0765, .09, .097], k: 0 },
    { e: [0, .112, .02], r: [f ? .058 : .061, .072, .064], k: .035 },
    { e: [0, .052, .056], r: [f ? .018 : .024, .017, .019], k: .034 },
    { a: [.05, .075, .0], b: [.018, .05, .045], r: [f ? .015 : .019, .014], k: .03, m: 1 },
    { e: [.037, .104, .052], r: [.023, .021, .02], k: .03, m: 1 },
    { a: [.012, .153, .077], b: [.048, .151, .06], r: [.0085, .007], k: .018, m: 1 },
    { e: [.0318, .1335, .0935], r: [.0215, .0145, .0185], k: .012, m: 1, sub: 1 },
    { a: [0, .143, .078], b: [0, .108, f ? .0985 : .101], r: [.0065, .0098], k: .014 },
    { e: [.0098, .1035, .0905], r: [.0072, .0062, .0085], k: .006, m: 1 },
    { e: [.006, .0975, .0965], r: [.0032, .003, .0042], k: .002, m: 1, sub: 1, c: 0x6a2a20 },
    { a: [-.0165, .0765, .0765], b: [.0165, .0765, .0765], r: [.0042, .0042], k: .009 },
    { e: [.0058, .0778, .0805], r: [.0112, .0038, .005], k: .006, m: 1 },
    { e: [0, .0697, .0786], r: [.0148, .0047, .0058], k: .008 },
    { a: [0, -.03, -.022], b: [0, .06, -.016], r: [.047, .044], k: .034 }
  ];
  const headPaint = (x, y, z, nx, ny, nz, c) => {
    const ax = Math.abs(x);
    // môi
    const u = ax / .0215, top = .0812 - ax * .16 - (ax < .004 ? (.004 - ax) * .35 : 0), bot = .0655 + ax * .3; if (u < 1 && z > .066) { const s = Math.min(1, Math.max(0, (top - y) / .0018)) * Math.min(1, Math.max(0, (y - bot) / .0022)) * Math.min(1, (1 - u) * 5); c[0] *= 1 - .1 * s; c[1] *= 1 - .4 * s; c[2] *= 1 - .36 * s; }
    // má, mũi, tai ửng nhẹ
    const g = (a, b, d, r) => Math.exp(-((ax - a) ** 2 + (y - b) ** 2 + (z - d) ** 2) / (r * r)); const b = Math.min(1, g(.042, .102, .07, .02) * .6 + g(0, .104, .108, .012) * .5); c[1] *= 1 - .16 * b; c[2] *= 1 - .15 * b;
    // quầng quanh mắt
    const e = g(.0315, .1345, .078, .016); c[0] *= 1 - .1 * e; c[1] *= 1 - .17 * e; c[2] *= 1 - .17 * e;
  };
  const earParts = [{ e: [0, 0, 0], r: [.006, .031, .0185], k: 0, rot: [-.18, 0, 0] }, { e: [.0045, .003, .002], r: [.005, .02, .011], sub: 1, k: .004, rot: [-.18, 0, 0], c: 0xd99a86 }, { e: [.001, -.024, .006], r: [.0055, .0085, .0075], k: .006 }, { e: [.003, -.004, .014], r: [.004, .006, .004], k: .004 }];

  /* ---------- tóc ---------- */
  const hairBase = [
    { e: [0, .181, -.02], r: [.0865, .0905, .1035], k: 0 }, { e: [0, .11, -.058], r: [.068, .062, .056], k: .03 },
    { e: [0, .112, .103], r: [.071, .088, .078], k: .014, sub: 1 }, { e: [.092, .098, .008], r: [.03, .036, .028], k: .012, m: 1, sub: 1 }
  ];
  const strand = (x, y, z) => .5 + .5 * Math.sin(Math.atan2(x, z + .02) * 38 + y * 14);
  const HAIR = {
    short: [...hairBase, { a: [-.02, .24, .02], b: [.054, .203, .072], r: [.026, .012], k: .02 }, { a: [-.01, .242, .03], b: [.018, .204, .086], r: [.026, .011], k: .018 }, { a: [-.02, .242, .03], b: [-.022, .207, .085], r: [.024, .01], k: .018 }, { a: [-.03, .24, .015], b: [-.057, .203, .066], r: [.024, .01], k: .018 }, { a: [.076, .19, .03], b: [.0745, .135, .027], r: [.012, .006], k: .014, m: 1 }, { a: [.03, .24, -.05], b: [.05, .225, -.09], r: [.022, .012], k: .02 }],
    long: [...hairBase, { a: [.01, .242, .03], b: [.066, .188, .064], r: [.02, .013], k: .02 }, { a: [.01, .242, .03], b: [-.066, .188, .064], r: [.02, .013], k: .02 }, { a: [.07, .19, .036], b: [.079, .08, .022], r: [.02, .024], k: .025, m: 1 }, { a: [.079, .08, .022], b: [.074, -.045, .03], r: [.024, .017], k: .03, m: 1 }, { a: [.074, -.045, .03], b: [.066, -.115, .045], r: [.017, .007], k: .02, m: 1 }, { a: [0, .15, -.075], b: [0, -.09, -.078], r: [.062, .044], k: .05 }, { a: [.05, .13, -.055], b: [.055, -.1, -.05], r: [.05, .03], k: .05, m: 1 }],
    bun: [...hairBase, { a: [.0, .244, .03], b: [.064, .196, .066], r: [.016, .01], k: .018, m: 1 }, { e: [0, .272, -.072], r: [.043, .037, .041], k: .008 }, { a: [.076, .185, .034], b: [.078, .09, .03], r: [.007, .003], k: .01, m: 1 }],
    pony: [...hairBase, { a: [-.012, .242, .025], b: [.058, .197, .07], r: [.022, .011], k: .018 }, { a: [-.012, .242, .025], b: [-.058, .197, .07], r: [.022, .011], k: .018 }, { a: [0, .242, .03], b: [.004, .207, .087], r: [.02, .009], k: .016 }, { e: [0, .206, -.122], r: [.02, .02, .018], k: .012 }, { a: [0, .206, -.13], b: [0, .13, -.168], r: [.022, .034], k: .014 }, { a: [0, .13, -.168], b: [0, -.03, -.15], r: [.034, .01], k: .02 }]
  };

  /* ---------- thân, tay, chân ---------- */
  const torsoParts = [
    { e: [0, .0, .004], r: [.158, .105, .118], k: 0 }, { e: [0, .17, .004], r: [.138, .16, .1], k: .08 }, { e: [0, .37, .004], r: [.158, .15, .108], k: .08 },
    { a: [0, .535, -.012], b: [.15, .508, -.008], r: [.062, .05], k: .06, m: 1 }, { a: [0, .55, -.012], b: [0, .59, -.01], r: [.074, .064], k: .04 }, { e: [0, .652, -.004], r: [.062, .06, .062], k: .008, sub: 1 }
  ];
  const upper = [{ a: [0, .0, 0], b: [0, -.14, 0], r: [.049, .05], k: 0 }, { a: [0, -.14, 0], b: [0, -.31, 0], r: [.05, .044], k: .02 }];
  const upperShort = [{ a: [0, .0, 0], b: [0, -.17, 0], r: [.05, .058], k: 0 }, { a: [0, -.2, 0], b: [0, -.26, 0], r: [.053, .055], k: .008, sub: 1 }];
  const armSkin = [{ a: [0, -.05, 0], b: [0, -.31, 0], r: [.043, .036], k: 0 }];
  const fore = [{ a: [0, 0, 0], b: [0, -.09, .002], r: [.047, .045], k: 0 }, { a: [0, -.09, .002], b: [0, -.245, 0], r: [.045, .034], k: .02 }, { a: [0, -.24, 0], b: [0, -.262, 0], r: [.036, .035], k: .004 }];
  const foreSkin = [{ a: [0, 0, 0], b: [0, -.08, .003], r: [.037, .04], k: 0 }, { a: [0, -.08, .003], b: [0, -.285, 0], r: [.04, .024], k: .02 }];
  const handParts = (s, grip) => {
    const c = grip ? 1 : 0, P = [{ a: [0, .03, 0], b: [0, -.015, 0], r: [.0235, .0235], k: 0 }, { e: [0, -.043, 0], r: [.036, .042, .0145], k: .02 }, { a: [-s * .018, -.02, -.002], b: [-s * .041, -.052, -.012 - c * .012], r: [.013, .01], k: .012 }, { a: [-s * .041, -.052, -.012 - c * .012], b: [-s * (.044 - c * .022), -.082, -.02 - c * .012], r: [.0098, .0076], k: .003 }];
    [-.0265, -.0088, .0088, .0265].forEach((x, i) => { const L = [.88, 1, .95, .78][s > 0 ? i : 3 - i], y0 = -.074 - (1 - Math.abs(x) / .04) * .006, m = [x * 1.12, y0 - .03 * L * (1 - c * .25), -.007 - c * .013], e = [x * 1.1, y0 - (.053 - c * .037) * L, -.025 - c * .013]; P.push({ a: [x, y0, 0], b: m, r: [.0092, .0084], k: .006 }, { a: m, b: e, r: [.0082, .0068], k: .002, c: 0xfff0ec }); });
    return P;
  };
  const thigh = [{ a: [0, .02, 0], b: [0, -.2, .004], r: [.086, .076], k: 0 }, { a: [0, -.2, .004], b: [0, -.42, 0], r: [.076, .062], k: .03 }];
  const shin = [{ a: [0, 0, 0], b: [0, -.16, -.008], r: [.061, .057], k: 0 }, { a: [0, -.16, -.008], b: [0, -.375, 0], r: [.057, .05], k: .03 }, { e: [0, -.44, 0], r: [.043, .04, .043], k: .006, sub: 1 }];
  const shoe = [{ e: [0, -.437, .0], r: [.039, .045, .05], k: 0 }, { a: [0, -.448, .02], b: [0, -.458, .098], r: [.04, .032], k: .025 }, { a: [0, -.36, -.004], b: [0, -.41, -.002], r: [.036, .038], k: .015 }, { e: [0, -.35, -.002], r: [.031, .04, .031], k: .004, sub: 1 }, { a: [-.05, -.497, -.06], b: [-.05, -.497, .15], r: [.0165, .0165], k: .002, sub: 1 }, { a: [.05, -.497, -.06], b: [.05, -.497, .15], r: [.0165, .0165], k: .002, sub: 1 }];
  const sole = [{ a: [-.012, -.476, -.028], b: [-.014, -.476, .1], r: [.0145, .0145], k: 0 }, { a: [.012, -.476, -.028], b: [.014, -.476, .1], r: [.0145, .0145], k: .02 }, { a: [-.02, -.476, .02], b: [.02, -.476, .02], r: [.0145, .0145], k: .02 }, { e: [0, -.476, .1], r: [.034, .0145, .03], k: .015 }, { e: [0, -.476, -.018], r: [.03, .0145, .028], k: .015 }];

  function build(T, o = {}) {
    const fem = o.hairStyle && o.hairStyle !== 'short', skinC = o.skin || 0xf3cdb0;
    const sc = new T.Color(skinC); sc.r *= .9; sc.g *= .72; sc.b *= .62; const skinM = R.skin(T, { color: sc, rough: .5, bump: .0007, scale: 420, mott: .12, sss: 0x5a1d10 });
    const cloth = (color, w = 520, b = .0035) => R.skin(T, { color, rough: .88, bump: b, scale: 70, mott: .2, weave: w, vc: false });
    const shirt = cloth(o.shirt || 0x4f7cff), pants = cloth(o.pants || 0x2d3550, 640, .003), hairC = o.hair || 0x2a1d17;
    const hairM = R.skin(T, { color: hairC, rough: .42, bump: .004, scale: 180, mott: .3, vc: false, extra: { envMapIntensity: .8 } });
    const add = (g, mat, p, pos) => { const x = new T.Mesh(g, mat); x.castShadow = x.receiveShadow = true; if (pos) x.position.set(...pos); p.add(x); return x; };
    const lt = o.lite ? .64 : 1, geo = (k, parts, res, extra) => R.sdf(T, 'P' + k + (lt < 1 && res > 32 ? 'l' : ''), parts, { res: res > 32 ? Math.round(Math.max(26, res * lt)) : res, ...extra });
    const wr = [.007, 17, (x, y, z) => .9 + Math.sin(y * 40) * .4]; // nếp vải
    const root = new T.Group(), spine = new T.Group(); spine.position.y = .52; root.add(spine);
    add(geo('hip', [{ e: [0, 0, 0], r: [.15, .1, .115], k: 0 }, { e: [.075, -.01, .05], r: [.085, .085, .1], k: .05, m: 1 }], 30, { bump: wr }), pants, root, [0, .52, 0]);
    add(geo('torso', torsoParts, 52, { bump: wr }), shirt, spine);
    const rib = add(new T.TorusGeometry(.0635, .0075, 8, 36), o.collar ? cloth(o.collar) : shirt, spine, [0, .6, -.008]); rib.rotation.x = Math.PI / 2 - .12; rib.scale.set(1, 1, 1.5);
    if (o.collar) [-1, 1].forEach(s => { const c = add(geo('lapel', [{ e: [0, 0, 0], r: [.034, .006, .017], k: 0 }], 22), rib.material, spine, [s * .036, .59, .058]); c.rotation.set(.9, s * .5, -s * .35); });
    add(geo('neck', [{ a: [0, .53, -.016], b: [0, .66, -.01], r: [.062, .056], k: 0 }, { a: [.0, .585, -.02], b: [.066, .55, -.02], r: [.034, .024], k: .04, m: 1 }], 26), skinM, spine);

    const head = new T.Group(); head.position.y = .74; spine.add(head);
    const H = new T.Group(); H.position.set(0, -.112, .012); H.scale.setScalar(1.24); head.add(H);
    add(geo(fem ? 'headf' : 'head', headParts(fem), 68, { paint: headPaint }), skinM, H);
    const eg = geo('ear', earParts, 30); [-1, 1].forEach(s => { const e = add(eg, skinM, H, [s * .0755, .121, -.006]); e.rotation.set(0, -s * .38, 0); e.scale.x = s; if (s < 0) e.material = skinM; });
    // mắt có mí khép mở
    const lidM = R.skin(T, { color: sc, rough: .55, bump: .0004, mott: .06, vc: false, extra: { side: T.DoubleSide } }); lidM.color.multiplyScalar(.86); const lash = new T.MeshStandardMaterial({ color: 0x17100c, roughness: .8 }), er = .0158;
    const eyes = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * .0318, .1335, .0655); H.add(g);
      const b = R.eyeball(T, er, { white: '#efe7e1', iris: o.iris || '#4a2a16', iris2: '#7a4a28', ir: .6 }); g.add(b); g.userData.ball = b;
      const lg = new T.SphereGeometry(er * 1.075, 22, 10, 0, Math.PI * 2, 0, Math.PI * .5), up = new T.Group(), dn = new T.Group(); g.add(up, dn);
      const u = new T.Mesh(lg, lidM); u.castShadow = false; up.add(u); const l = new T.Mesh(lg, lidM); l.rotation.x = Math.PI; dn.add(l);
      const la = new T.Mesh(new T.TorusGeometry(er * 1.085, fem ? .0014 : .0009, 5, 24, Math.PI), lash); la.rotation.x = Math.PI / 2; up.add(la);
      up.rotation.x = -.5; dn.rotation.x = .56; g.userData.up = up; g.userData.dn = dn; return g;
    });
    const brows = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .0325, .1595, .0822); H.add(b); const x = new T.Mesh(geo('brow', [{ a: [-.017, -.002, .001], b: [.003, .0022, -.001], r: [.0027, .0026], k: 0 }, { a: [.003, .0022, -.001], b: [.021, -.0022, -.0125], r: [.0026, .001], k: .002 }], 30, { bump: [.0006, 700] }), hairM); x.scale.x = s; x.material = hairM; b.add(x); b.userData.y = .1595; return b; });
    const mouth = new T.Mesh(new T.SphereGeometry(1, 18, 10), new T.MeshStandardMaterial({ color: 0x4a1518, roughness: .5 })); mouth.position.set(0, .0737, .0795); H.add(mouth); mouth.userData.r = [.0135, .0062, .0072]; mouth.scale.set(.0135, .0012, .0072);
    // tóc: khối tóc cộng sợi
    const st = HAIR[o.hairStyle] ? o.hairStyle : 'short', hm = add(geo('h' + st, HAIR[st], 52, { bump: [.0042, 26, strand] }), hairM, H);
    if (!o.lite) R.fur(T, hm, { len: .0065, den: 760, layers: 6, thick: .72, color: hairC, root: .55, tip: 0xffe9d8, comb: [0, -1.6, .05], rough: .5 });
    if (st === 'pony' || st === 'bun') { const tie = add(new T.TorusGeometry(st === 'bun' ? .03 : .018, .005, 8, 20), cloth(o.shirt || 0x4f7cff), H, st === 'bun' ? [0, .25, -.066] : [0, .206, -.134]); tie.rotation.x = st === 'bun' ? 1.2 : .3; }
    if (o.glasses) {
      const gm = new T.MeshPhysicalMaterial({ color: o.glasses, metalness: .35, roughness: .22, clearcoat: .8 }), gl = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: .02, envMapIntensity: 2, depthWrite: false });
      [-1, 1].forEach(s => { const r = add(new T.TorusGeometry(.0215, .0017, 8, 36), gm, H, [s * .033, .1325, .0905]); r.scale.y = .88; const g = new T.Mesh(new T.CircleGeometry(.0212, 28), gl); g.scale.y = .88; g.position.copy(r.position); H.add(g); const t = add(new T.CylinderGeometry(.0014, .0014, .096, 6), gm, H, [s * .0675, .136, .046]); t.rotation.set(Math.PI / 2 - .04, 0, -s * .2); });
      const br = add(new T.TorusGeometry(.0125, .0015, 6, 14, Math.PI), gm, H, [0, .133, .0935]); br.scale.y = .45;
    }
    let band = null;
    if (o.headband) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#c81e26'; g.fillRect(0, 0, 1024, 96); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(Math.random() * 1024, 0, 1, 96); } g.fillStyle = '#fff'; g.font = '800 58px "Be Vietnam Pro",system-ui,Segoe UI,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.headband, 512, 52);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      band = add(new T.CylinderGeometry(1, 1, 1, 64, 1, true), new T.MeshStandardMaterial({ map: t, roughness: .85, side: T.DoubleSide }), H, [0, .1945, -.012]); band.scale.set(.1005, .031, .1195); band.rotation.set(-.1, Math.PI, 0);
      const red = cloth(0xc81e26); add(geo('knot', [{ e: [0, 0, 0], r: [.018, .012, .01], k: 0 }], 16), red, H, [0, .184, -.13]); [-1, 1].forEach(s => { const g2 = new T.PlaneGeometry(.028, .13, 2, 10), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const v = .065 - p.getY(i); p.setXYZ(i, p.getX(i) * (.7 + v * 3) + s * v * .28, -v, -Math.sin(v * 22) * .008 - v * .16); } g2.computeVertexNormals(); const x = add(g2, new T.MeshStandardMaterial({ color: 0xc81e26, roughness: .85, side: T.DoubleSide }), H, [s * .008, .182, -.133]); x.castShadow = false; });
    }
    const short = o.sleeve === 'short';
    const arms = [-1, 1].map(s => {
      const sh = new T.Group(); sh.position.set(s * .186, .508, -.006); spine.add(sh);
      if (short) { add(geo('uarmS', upperShort, 34, { bump: wr }), shirt, sh); add(geo('uarmK', armSkin, 30), skinM, sh); } else add(geo('uarm', upper, 36, { bump: wr }), shirt, sh);
      const el = new T.Group(); el.position.y = -.31; sh.add(el); add(short ? geo('farmK', foreSkin, 34) : geo('farm', fore, 38, { bump: wr }), short ? skinM : shirt, el);
      const hand = new T.Group(); hand.position.y = -.28; el.add(hand); const gp = o.grip && s > 0; add(geo('hand' + (s > 0 ? 'R' : 'L') + (gp ? 'g' : ''), handParts(s, gp), 46), skinM, hand);
      return { sh, el, hand, s, cur: { x: 0, z: 0, e: 0 } };
    });
    const shoeM = R.skin(T, { color: o.shoe || 0xe9e6e0, rough: .6, bump: .0015, scale: 120, mott: .1, vc: false }), soleM = R.skin(T, { color: 0xf4f2ee, rough: .75, bump: .001, vc: false }), lace = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9 });
    const legs = [-1, 1].map(s => {
      const th = new T.Group(); th.position.set(s * .092, .52, .02); th.rotation.x = -Math.PI / 2 + .05; root.add(th); add(geo('thigh', thigh, 38, { bump: wr }), pants, th);
      const kn = new T.Group(); kn.position.y = -.42; kn.rotation.x = Math.PI / 2 - .05; th.add(kn); add(geo('shin', shin, 38, { bump: wr }), pants, kn); add(geo('shoe', shoe, 42), shoeM, kn); add(geo('sole', sole, 34), soleM, kn);
      if (!o.lite) for (let i = 0; i < 4; i++) { const l = new T.Mesh(new T.CapsuleGeometry(.0022, .03, 3, 6), lace); l.rotation.z = Math.PI / 2; l.position.set(0, -.411 - i * .0045, .038 + i * .0135); kn.add(l); }
      return th;
    });
    return { root, spine, head, eyes, brows, mouth, arms, legs, band, real: true, act: 'idle', until: 0, ph: Math.random() * 6, blink: 1 + Math.random() * 3, lid: 1, open: .25, cur: { lean: 0, hx: 0, hy: 0, hop: 0 }, talk: 0, held: null };
  }
  /* nét mặt: gọi mỗi khung từ animatePerson */
  function face(p, t, open, blink, det) {
    p.open += (open - p.open) * .4; p.lid += ((blink ? 0 : 1) - p.lid) * .55; const r = p.mouth.userData.r, w = Math.max(0, p.open - .25);
    p.mouth.scale.set(r[0] * (1 - w * .18), .001 + r[1] * w, r[2]);
    const gx = Math.sin(t * .6 + p.ph) * .16 + (Math.sin(t * .23 + p.ph * 3) > .6 ? .22 : 0), gy = Math.sin(t * .41 + p.ph) * .06 + (p.cur.hx > .2 ? .14 : 0);
    p.eyes.forEach(e => { const u = e.userData; u.ball.rotation.set(gy, gx, 0); u.up.rotation.x = -.5 * p.lid + gy * .5 * p.lid + (1 - p.lid) * .3 + (det ? .08 : 0); u.dn.rotation.x = .56 * p.lid + (1 - p.lid) * .3; });
    p.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z += (s * det * -.16 - b.rotation.z) * .2; b.position.y += (b.userData.y + (det ? -.0022 : w > .4 ? .003 : 0) - b.position.y) * .2; });
  }
  window.StudyTPeople = { build, face };
})();
