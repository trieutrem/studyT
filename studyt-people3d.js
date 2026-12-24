/* StudyT People 3D (v99): người trong các cảnh học bài, kiểu nhân vật hoạt hình tự nhiên.
   Đầu tròn, mắt to có mí, mũi nhỏ, miệng cười mở được, tóc chia lọn có vân sợi. Khung khớp giữ nguyên như bản cũ
   để các tư thế gõ máy, viết, giơ tay, vỗ tay trong studyt-scenes3d.js dùng lại được. */
(() => {
  'use strict';
  const R = window.StudyTReal; if (!R || window.StudyTPeople) return;

  /* ---------- đầu ---------- */
  const EX = .0395, EY = .1465, EZ = .0615, ER = .0268, MY = .0885;
  const headParts = f => [
    { e: [0, .168, -.01], r: [.0985, .098, .1], k: 0 },
    { e: [0, .108, .016], r: [f ? .08 : .084, .068, .0755], k: .05 },
    { e: [0, .066, .046], r: [f ? .034 : .042, .024, .03], k: .05 },
    { e: [.046, .105, .054], r: [.028, .025, .0255], k: .035, m: 1 },
    { e: [EX, EY, .093], r: [.0258, .0236, .021], k: .012, m: 1, sub: 1 },
    { a: [0, .143, .085], b: [0, .1215, .0975], r: [.0045, .006], k: .02 },
    { e: [0, .1185, .0995], r: [.0092, .0074, .0092], k: .01 },
    { e: [.0072, .1168, .0945], r: [.0052, .0046, .0062], k: .008, m: 1 },
    { a: [-.012, MY - .0085, .083], b: [.012, MY - .0085, .083], r: [.0052, .0052], k: .014 },
    { e: [0, .058, -.014], r: [.037, .034, .037], k: .026 }
  ];
  const headPaint = (x, y, z, nx, ny, nz, c) => {
    const ax = Math.abs(x), g = (a, b, d, r) => Math.exp(-((ax - a) ** 2 + (y - b) ** 2 + (z - d) ** 2) / (r * r));
    // môi hồng nhẹ quanh đường cười
    const u = ax / .024, mid = MY - .002 + u * u * .008; if (u < 1.05 && z > .06) { const s = Math.exp(-(((y - mid + .0015) / .0052) ** 2)) * Math.min(1, (1.05 - u) * 4); c[1] *= 1 - .3 * s; c[2] *= 1 - .24 * s; }
    // má hồng, chóp mũi, vành tai
    const b = Math.min(1, g(.054, .108, .072, .021) * .95 + g(0, .117, .111, .011) * .45); c[1] *= 1 - .2 * b; c[2] *= 1 - .17 * b;
    const e = g(EX, EY, .08, .024); c[1] *= 1 - .06 * e; c[2] *= 1 - .05 * e;
  };
  const earParts = [{ e: [0, 0, 0], r: [.0065, .029, .0185], k: 0, rot: [-.18, 0, 0] }, { e: [.0052, .003, .002], r: [.005, .0185, .0105], sub: 1, k: .006, rot: [-.18, 0, 0], c: 0xe8a898 }, { e: [.001, -.022, .006], r: [.0058, .0088, .0078], k: .007 }];

  /* ---------- tóc: mũ tóc ôm sọ, khoét chỗ mặt, rồi thêm lọn mái, lọn bên, phần sau ---------- */
  const cap = (h = 0) => [
    { e: [0, .181 + h, -.018], r: [.1075, .1015, .1115], k: 0 }, { e: [0, .118, -.05], r: [.0895, .072, .073], k: .04 },
    { e: [0, .12, .115], r: [.0875, .098, .098], k: .018, sub: 1 }, { e: [.112, .098, .02], r: [.034, .036, .034], k: .014, m: 1, sub: 1 }
  ];
  const lock = (a, m, b, r) => [{ a: [a[0], a[1] - .016, a[2]], b: [m[0] * .98, m[1] - .007, m[2] - .002], r: [r[0] * .9, r[1] * .86], k: .03 }, { a: [m[0] * .98, m[1] - .007, m[2] - .002], b, r: [r[1] * .86, r[2] * .8], k: .013 }];
  const side = (z = .03) => [{ a: [.095, .195, z], b: [.0975, .137, z + .004], r: [.011, .0035], k: .02, m: 1 }];
  const HAIR = {
    short: [...cap(.004), ...side(.03),
      ...lock([-.03, .275, .01], [.03, .262, .075], [.074, .2, .077], [.028, .026, .008]), ...lock([-.03, .276, .015], [.004, .256, .09], [.04, .197, .1], [.027, .024, .007]),
      ...lock([-.035, .275, .015], [-.024, .252, .09], [.002, .2, .108], [.026, .022, .007]), ...lock([-.04, .272, .01], [-.055, .245, .074], [-.044, .2, .098], [.026, .021, .007]), ...lock([-.05, .265, .0], [-.082, .23, .05], [-.079, .192, .072], [.026, .02, .007]),
      { a: [.0, .284, -.03], b: [.026, .3, -.05], r: [.02, .004], k: .02 }],
    long: [...cap(.004),
      ...lock([.012, .278, .02], [-.052, .25, .078], [-.092, .186, .055], [.026, .024, .014]), ...lock([.012, .278, .02], [.06, .25, .074], [.093, .186, .053], [.024, .023, .014]), ...lock([.012, .278, .025], [-.018, .254, .092], [-.05, .206, .096], [.024, .021, .007]), ...lock([.012, .278, .025], [.034, .254, .09], [.058, .208, .092], [.02, .018, .006]),
      ...[[.096, .19, .045, .105, .1, .03, .019, .021], [.105, .1, .03, .1, .01, .036, .021, .021], [.1, .01, .036, .083, -.058, .058, .021, .009]].map(v => ({ a: v.slice(0, 3), b: v.slice(3, 6), r: v.slice(6), k: .02, m: 1 })),
      { a: [0, .16, -.07], b: [0, -.03, -.078], r: [.082, .066], k: .05 }, { a: [.05, .14, -.045], b: [.062, -.04, -.052], r: [.055, .043], k: .04, m: 1 }, { e: [0, -.115, -.06], r: [.17, .05, .09], k: .02, sub: 1 }],
    bun: [...cap(.004), ...side(.032),
      ...lock([0, .28, .02], [.05, .258, .076], [.092, .19, .062], [.026, .023, .008]), ...lock([0, .28, .02], [-.05, .258, .076], [-.092, .19, .062], [.026, .023, .008]), ...lock([-.004, .28, .025], [-.022, .256, .092], [-.046, .206, .1], [.024, .02, .006]), ...lock([.004, .28, .025], [.02, .256, .092], [.03, .206, .105], [.022, .018, .006]),
      { e: [0, .312, -.05], r: [.05, .045, .049], k: .006 }, { a: [.03, .315, -.02], b: [-.03, .33, -.045], r: [.016, .012], k: .012 }],
    pony: [...cap(.004), ...side(.032),
      ...lock([-.02, .278, .02], [.035, .26, .082], [.076, .2, .078], [.027, .025, .008]), ...lock([-.02, .278, .02], [.006, .256, .092], [.036, .2, .103], [.025, .022, .007]), ...lock([-.02, .278, .02], [-.034, .254, .086], [-.022, .203, .107], [.025, .021, .007]), ...lock([-.03, .274, .012], [-.07, .242, .062], [-.074, .196, .08], [.025, .021, .007]),
      { e: [0, .238, -.13], r: [.024, .024, .022], k: .014 }, { a: [0, .242, -.138], b: [0, .19, -.196], r: [.026, .042], k: .014 }, { a: [0, .19, -.196], b: [0, .06, -.2], r: [.042, .036], k: .03 }, { a: [0, .06, -.2], b: [.012, -.035, -.17], r: [.036, .006], k: .02 }]
  };
  /* Vân sợi chạy từ xoáy tóc toả xuống, tự mờ đi khi nhìn xa để không bị nhiễu */
  function hairMat(T, color) {
    const m = new T.MeshStandardMaterial({ color, roughness: .5, envMapIntensity: .85 });
    m.onBeforeCompile = s => {
      s.vertexShader = 'varying vec3 vHp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHp=position;');
      s.fragmentShader = `varying vec3 vHp;float hS;float h1(float x){return fract(sin(x*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
        float strand(vec3 p){vec2 q=vec2(p.x,p.z+.03);float a=atan(q.x,q.y)+sin(p.y*22.)*.02,c=length(fwidth(q))/max(length(q),.012);return mix(.5,n1(a*46.+7.),clamp(1.5-c*46.,0.,1.))*.45+mix(.5,n1(a*130.),clamp(1.4-c*130.,0.,1.))*.55;}\n` + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\nhS=strand(vHp);diffuseColor.rgb*=.8+.42*hS;diffuseColor.rgb+=vec3(.016,.01,.006)*smoothstep(.5,1.,hS);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor+=(.5-hS)*.22;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {vec2 dH=vec2(dFdx(hS),dFdy(hS))*.0016;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*R1+dH.y*R2));}`);
    };
    m.customProgramCacheKey = () => 'stphair'; return m;
  }

  /* ---------- miệng: lưới nhỏ bám mặt, khép là một nét cười, mở ra thấy răng và lưỡi ---------- */
  const MC = 14, MR = [0, .34, .34, .68, 1], faceZ = new WeakMap();
  function mouthMesh(T, headG) {
    let z = faceZ.get(headG);
    if (!z) { // độ cao mặt quanh miệng, đo một lần
      const ray = new T.Raycaster(), hm = new T.Mesh(headG, new T.MeshBasicMaterial()), N = 9, tb = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { ray.set(new T.Vector3((i / (N - 1)) * .032, MY - .034 + j / (N - 1) * .05, .3), new T.Vector3(0, 0, -1)); const h = ray.intersectObject(hm)[0]; tb.push(h ? h.point.z : .07); }
      z = (x, y) => { const fx = Math.min(N - 1.001, Math.abs(x) / .032 * (N - 1)), fy = Math.min(N - 1.001, Math.max(0, (y - MY + .034) / .05 * (N - 1))), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j; return (tb[j * N + i] * (1 - u) + tb[j * N + i + 1] * u) * (1 - v) + (tb[j * N + N + i] * (1 - u) + tb[j * N + N + i + 1] * u) * v; }; faceZ.set(headG, z);
    }
    const n = (MC + 1) * MR.length, g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 2 ? 1 : 0), 3));
    for (let r = 0; r < MR.length - 1; r++) for (let i = 0; i < MC; i++) { const a = r * (MC + 1) + i, b = a + MC + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(I);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide })); m.userData.z = z; m.frustumCulled = false; setMouth(m, 0); return m;
  }
  const INK = [.17, .03, .03], TOOTH = [.93, .9, .86], TONG = [.72, .18, .17];
  function setMouth(m, w) {
    if (m.userData.w != null && Math.abs(m.userData.w - w) < .004) return; m.userData.w = w;
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color, z = m.userData.z, W = .0252 * (1 - w * .2), t = Math.min(1, w * 4);
    MR.forEach((v, r) => { const col = r < 2 ? INK.map((q, k) => q + (TOOTH[k] - q) * t) : r === 4 ? INK.map((q, k) => q + (TONG[k] - q) * t) : INK; for (let i = 0; i <= MC; i++) { const u = i / MC * 2 - 1, a = 1 - u * u, x = u * W, yt = MY - .001 + u * u * .0092, y = yt - v * ((.0021 + w * .03) * Math.pow(a, .7) + .0001), k = r * (MC + 1) + i; p.setXYZ(k, x, y, z(x, y) + .0009 - (r > 1 && r < 4 ? 0 : 0)); c.setXYZ(k, col[0], col[1], col[2]); } });
    p.needsUpdate = c.needsUpdate = true;
  }

  /* ---------- thân, tay, chân ---------- */
  const torsoParts = [
    { e: [0, .0, .004], r: [.155, .1, .116], k: 0 }, { e: [0, .17, .004], r: [.139, .17, .102], k: .09 }, { e: [0, .37, .004], r: [.156, .15, .107], k: .09 },
    { a: [0, .52, -.012], b: [.176, .486, -.007], r: [.062, .053], k: .08, m: 1 }, { a: [0, .54, -.012], b: [0, .56, -.01], r: [.066, .056], k: .05 }, { e: [0, .612, .006], r: [.054, .054, .058], k: .008, sub: 1 }
  ];
  const upper = [{ a: [0, .0, 0], b: [0, -.14, 0], r: [.0495, .047], k: 0 }, { a: [0, -.14, 0], b: [0, -.31, 0], r: [.047, .041], k: .02 }];
  const upperShort = [{ a: [0, .0, 0], b: [0, -.17, 0], r: [.05, .058], k: 0 }, { a: [0, -.2, 0], b: [0, -.26, 0], r: [.053, .055], k: .008, sub: 1 }];
  const armSkin = [{ a: [0, -.05, 0], b: [0, -.31, 0], r: [.043, .036], k: 0 }];
  const fore = [{ a: [0, 0, 0], b: [0, -.09, .002], r: [.0415, .041], k: 0 }, { a: [0, -.09, .002], b: [0, -.245, 0], r: [.041, .032], k: .02 }, { a: [0, -.24, 0], b: [0, -.262, 0], r: [.036, .035], k: .004 }];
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

  const LU = -.68, LD = .6; // góc mở mí trên, mí dưới
  function build(T, o = {}) {
    const fem = o.hairStyle && o.hairStyle !== 'short', skinC = o.skin || 0xf3cdb0;
    const sc = new T.Color(skinC); sc.r *= .97; sc.g *= .77; sc.b *= .7; const skinM = R.skin(T, { color: sc, rough: .56, bump: 0, scale: 60, mott: .03, sss: 0x6a2416 });
    const browM = new T.MeshStandardMaterial({ color: new T.Color(o.hair || 0x2a1d17).multiplyScalar(.9), roughness: .8 });
    const cloth = (color, w = 520, b = .0035) => R.skin(T, { color, rough: .88, bump: b, scale: 70, mott: .2, weave: w, vc: false });
    const shirt = cloth(o.shirt || 0x4f7cff), pants = cloth(o.pants || 0x2d3550, 640, .003), hairC = o.hair || 0x2a1d17;
    const hairM = hairMat(T, hairC);
    const add = (g, mat, p, pos) => { const x = new T.Mesh(g, mat); x.castShadow = x.receiveShadow = true; if (pos) x.position.set(...pos); p.add(x); return x; };
    const lt = o.lite ? .64 : 1, geo = (k, parts, res, extra) => R.sdf(T, 'P' + k + (lt < 1 && res > 32 ? 'l' : ''), parts, { res: res > 32 ? Math.round(Math.max(26, res * lt)) : res, ...extra });
    const wr = [.0042, 17, (x, y, z) => .9 + Math.sin(y * 40) * .4]; // nếp vải
    const root = new T.Group(), spine = new T.Group(); spine.position.y = .52; root.add(spine);
    add(geo('hip', [{ e: [0, 0, 0], r: [.15, .1, .115], k: 0 }, { e: [.075, -.01, .05], r: [.085, .085, .1], k: .05, m: 1 }], 30, { bump: wr }), pants, root, [0, .52, 0]);
    add(geo('torso', torsoParts, 52, { bump: wr }), shirt, spine);
    const rib = add(new T.TorusGeometry(.0545, .0088, 10, 40), o.collar ? cloth(o.collar) : shirt, spine, [0, .588, -.003]); rib.rotation.x = Math.PI / 2 + .2; rib.scale.set(1, 1.03, 1.7);
    if (o.collar) { // ve áo sơ mi: hai miếng nhọn ôm quanh cổ
      const N = 8, g = new T.BufferGeometry(), P = [], I = [];
      for (let i = 0; i <= N; i++) { const t = i / N, a = .05 + t * 1.5, w = .034 * Math.sin(Math.min(1, t * 3.2) * Math.PI / 2) * (1 - t * .55) + (t < .35 ? .012 * Math.sin(t / .35 * Math.PI) : 0), y0 = .583 + t * .014; [[.0585, y0], [.0635, y0 + .004], [.0665 + w * .9, y0 - w * .8], [.0615 + w * .82, y0 - w * .84]].forEach(([q, y]) => P.push(Math.sin(a) * q, y, Math.cos(a) * q - .003)); }
      for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const A = i * 4 + k, B = i * 4 + (k + 1) % 4; I.push(A, A + 4, B, B, A + 4, B + 4); }
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
      const m = new T.MeshStandardMaterial({ color: o.collar, roughness: .85, side: T.DoubleSide }); [-1, 1].forEach(s => { add(g, m, spine).scale.x = s; });
    }
    add(geo('neck', [{ a: [0, .52, -.014], b: [0, .6, -.01], r: [.0475, .0445], k: 0 }, { a: [0, .6, -.01], b: [0, .684, -.002], r: [.0445, .0465], k: .02 }], 26), skinM, spine);

    const head = new T.Group(); head.position.y = .676; spine.add(head);
    const H = new T.Group(); H.position.set(0, -.073, .014); H.scale.setScalar(1.3); head.add(H);
    const headG = geo(fem ? 'headf' : 'head', headParts(fem), 64, { paint: headPaint }); add(headG, skinM, H);
    const eg = geo('ear', earParts, 30); [-1, 1].forEach(s => { const e = add(eg, skinM, H, [s * .0965, .134, -.004]); e.rotation.set(0, -s * .42, -s * .06); e.scale.set(s, 1, 1); });
    // mắt có mí khép mở, hai đốm sáng cho có hồn
    const lidM = R.skin(T, { color: sc, rough: .56, bump: 0, mott: .02, vc: false, extra: { side: T.DoubleSide } }); lidM.color.multiplyScalar(1.02); const lash = new T.MeshStandardMaterial({ color: 0x1c120d, roughness: .8 }), er = ER, spark = new T.MeshBasicMaterial({ color: 0xffffff });
    const eyes = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * EX, EY, EZ); g.rotation.y = s * .1; H.add(g);
      const b = R.eyeball(T, er, { white: '#fbf7f2', iris: o.iris || '#3f2212', iris2: '#8a5226', ir: .64, pupil: 'big' }); g.add(b); g.userData.ball = b;
      const k1 = new T.Mesh(new T.SphereGeometry(er * .125, 10, 8), spark), k2 = new T.Mesh(new T.SphereGeometry(er * .06, 8, 6), spark); k1.position.set(er * .24 - s * er * .1, er * .3, er * .945); k2.position.set(-er * .2 - s * er * .1, -er * .22, er * .97); k1.scale.z = k2.scale.z = .5; b.add(k1, k2);
      const lg = new T.SphereGeometry(er * 1.06, 28, 12, 0, Math.PI * 2, 0, Math.PI * .5), up = new T.Group(), dn = new T.Group(); g.add(up, dn);
      const u = new T.Mesh(lg, lidM); u.castShadow = false; up.add(u); const l = new T.Mesh(lg, lidM); l.rotation.x = Math.PI; dn.add(l);
      const la = new T.Mesh(new T.TorusGeometry(er * 1.068, fem ? .0021 : .0013, 6, 32, Math.PI), lash); la.rotation.x = Math.PI / 2; up.add(la);
      if (fem) [0, 1, 2].forEach(i => { const c = new T.Mesh(new T.ConeGeometry(.0013, .0085, 5), lash), a = .5 + i * .24; c.position.set(s * Math.cos(a) * er * 1.13, .0012, Math.sin(a) * er * 1.13); c.lookAt(c.position.x * 3, c.position.y + .02, c.position.z * 3); c.rotateX(Math.PI / 2); up.add(c); });
      up.rotation.x = LU; dn.rotation.x = LD; g.userData.up = up; g.userData.dn = dn; return g;
    });
    const brows = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .0415, .1855, .0868); H.add(b); const x = new T.Mesh(geo('brow', [{ a: [-.0165, .0012, .004], b: [.003, .0036, .0008], r: [.0026, .003], k: 0 }, { a: [.003, .0036, .0008], b: [.02, -.0032, -.0105], r: [.003, .0011], k: .003 }], 30), browM); x.scale.x = s; b.add(x); b.userData.y = .1855; return b; });
    const mouth = mouthMesh(T, headG); H.add(mouth);
    // tóc: khối tóc cộng sợi
    const st = HAIR[o.hairStyle] ? o.hairStyle : 'short', hm = add(geo('h' + st, HAIR[st], 62, {}), hairM, H);
    if (st === 'pony' || st === 'bun') { const tie = add(new T.TorusGeometry(st === 'bun' ? .036 : .0245, .0062, 8, 24), cloth(o.shirt || 0x4f7cff), H, st === 'bun' ? [0, .279, -.046] : [0, .242, -.136]); tie.rotation.x = st === 'bun' ? 1.45 : .75; }
    if (o.glasses) {
      const gm = new T.MeshPhysicalMaterial({ color: o.glasses, metalness: .35, roughness: .22, clearcoat: .8 }), gl = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: .02, envMapIntensity: 2, depthWrite: false });
      [-1, 1].forEach(s => { const r = add(new T.TorusGeometry(.0315, .0023, 8, 40), gm, H, [s * .0415, .1445, .1]); r.scale.y = .92; r.rotation.y = s * .16; const g = new T.Mesh(new T.CircleGeometry(.031, 32), gl); g.scale.y = .92; g.rotation.y = s * .16; g.position.copy(r.position); H.add(g); const A = new T.Vector3(s * .073, .147, .0935), B = new T.Vector3(s * .1035, .146, -.002), t = add(new T.CylinderGeometry(.0017, .0017, A.distanceTo(B), 6), gm, H, A.clone().add(B).multiplyScalar(.5).toArray()); t.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); });
      const br = add(new T.TorusGeometry(.0115, .002, 6, 14, Math.PI), gm, H, [0, .1465, .105]); br.scale.y = .45;
    }
    let band = null;
    if (o.headband) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#c81e26'; g.fillRect(0, 0, 1024, 96); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(Math.random() * 1024, 0, 1, 96); } g.fillStyle = '#fff'; g.font = '800 58px "Be Vietnam Pro",system-ui,Segoe UI,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.headband, 512, 52);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      band = add(new T.CylinderGeometry(1, 1, 1, 64, 1, true), new T.MeshStandardMaterial({ map: t, roughness: .85, side: T.DoubleSide }), H, [0, .226, -.004]); band.scale.set(.1125, .034, .126); band.rotation.set(-.1, Math.PI, 0);
      const red = cloth(0xc81e26); add(geo('knot', [{ e: [0, 0, 0], r: [.018, .012, .01], k: 0 }], 16), red, H, [0, .214, -.128]); [-1, 1].forEach(s => { const g2 = new T.PlaneGeometry(.028, .13, 2, 10), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const v = .065 - p.getY(i); p.setXYZ(i, p.getX(i) * (.7 + v * 3) + s * v * .28, -v, -Math.sin(v * 22) * .008 - v * .16); } g2.computeVertexNormals(); const x = add(g2, new T.MeshStandardMaterial({ color: 0xc81e26, roughness: .85, side: T.DoubleSide }), H, [s * .008, .212, -.131]); x.castShadow = false; });
    }
    const short = o.sleeve === 'short';
    const arms = [-1, 1].map(s => {
      const sh = new T.Group(); sh.position.set(s * .182, .498, -.006); spine.add(sh);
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
    p.open += (open - p.open) * .4; p.lid += ((blink ? 0 : 1) - p.lid) * .55; const w = Math.max(0, p.open - .25); setMouth(p.mouth, w);
    const gx = Math.sin(t * .6 + p.ph) * .16 + (Math.sin(t * .23 + p.ph * 3) > .6 ? .22 : 0), gy = Math.sin(t * .41 + p.ph) * .06 + (p.cur.hx > .2 ? .14 : 0);
    p.eyes.forEach(e => { const u = e.userData; u.ball.rotation.set(gy, gx, 0); u.up.rotation.x = LU * p.lid + gy * .5 * p.lid + (1 - p.lid) * .34 + (det ? .09 : 0); u.dn.rotation.x = (LD - w * .12) * p.lid + (1 - p.lid) * .34; });
    p.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z += (s * det * -.16 - b.rotation.z) * .2; b.position.y += (b.userData.y + (det ? -.0022 : w > .4 ? .003 : 0) - b.position.y) * .2; });
  }
  window.StudyTPeople = { build, face };
})();
