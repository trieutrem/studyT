/* StudyT Grow — "bạn đồng hành" 3D ở mục Thành tích (v71).
   Hai lựa chọn, lớn lên theo XP của người học:
   · Cây: hạt giống → nảy mầm (hai lá mầm) → cây con → cây non → cây trưởng thành → cổ thụ nở hoa (mỗi huy hiệu = một chùm hoa).
   · Bướm: kén xanh ngọc → kén sẫm màu thấy cánh → phá kén → treo mình dang cánh → bay lượn (mỗi huy hiệu = một bướm nhỏ bay cùng).
   Dựng thủ tục bằng three.js (tải từ CDN khi mở mục), có gió, ánh sáng, đổ bóng; kéo để xoay 360°, cuộn/chụm để phóng to. */
(() => {
  'use strict';
  if (window.StudyTGrow) return;

  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  let threeP = null;
  const loadThree = () => threeP || (threeP = import(THREE_URL).catch(e => { threeP = null; throw e; }));

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = (seed >>> 0) || 0x9e3779b9; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); }
  const fbm = (x, y) => vnoise(x, y) * .5 + vnoise(x * 2.1, y * 2.1) * .27 + vnoise(x * 4.3, y * 4.3) * .15 + vnoise(x * 8.7, y * 8.7) * .08;

  const STAGES = {
    tree: [[0, 'Hạt giống', 'Gieo hạt bằng phiên học đầu tiên'], [.06, 'Nảy mầm', 'Hai lá mầm đầu tiên vươn khỏi đất'], [.16, 'Cây con', 'Thân non xanh, những cành đầu tiên'], [.35, 'Cây non', 'Tán lá bắt đầu xoè rộng'], [.6, 'Cây trưởng thành', 'Thân gỗ vững chãi, tán lá dày'], [.85, 'Cổ thụ nở hoa', 'Mỗi huy hiệu là một chùm hoa trên cây']],
    butterfly: [[0, 'Kén xanh ngọc', 'Bên trong kén, sâu đang biến đổi'], [.3, 'Kén sắp nở', 'Vỏ kén trong dần, lộ màu cánh'], [.5, 'Phá kén', 'Bướm chui ra khỏi kén'], [.62, 'Dang cánh', 'Treo mình bơm máu cho cánh dãn ra và khô'], [.85, 'Bay lượn', 'Mỗi huy hiệu là một bướm nhỏ bay cùng']]
  };
  const stageOf = (kind, g) => { const st = STAGES[kind]; let i = 0; st.forEach((s, k) => { if (g >= s[0]) i = k; }); return { i, name: st[i][1], desc: st[i][2], next: st[i + 1] ? st[i + 1][0] : null, nextName: st[i + 1] ? st[i + 1][1] : null }; };

  /* ---------------- kết cấu vẽ bằng canvas ---------------- */
  function canvasTex(T, w, h, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function barkTex(T, base = [92, 66, 44]) {
    return canvasTex(T, 256, 512, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = fbm(x / 18, y / 70), ridge = Math.abs(Math.sin((x / w) * Math.PI * 14 + fbm(x / 30, y / 40) * 6));
        const k = .55 + n * .6 - Math.pow(1 - ridge, 6) * .45;
        const i = (y * w + x) * 4; img.data[i] = base[0] * k; img.data[i + 1] = base[1] * k; img.data[i + 2] = base[2] * k; img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    });
  }
  function leafTex(T) {
    return canvasTex(T, 128, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const path = new Path2D(); path.moveTo(64, 252); path.bezierCurveTo(4, 200, 6, 70, 64, 4); path.bezierCurveTo(122, 70, 124, 200, 64, 252);
      const gr = g.createLinearGradient(0, 256, 128, 0); gr.addColorStop(0, '#2f6b2a'); gr.addColorStop(.55, '#4f9a3a'); gr.addColorStop(1, '#7cc05a');
      g.fillStyle = gr; g.fill(path);
      g.save(); g.clip(path);
      for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,255,255,' + (Math.random() * .05) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.strokeStyle = 'rgba(210,240,170,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 252); g.quadraticCurveTo(62, 130, 64, 10); g.stroke();
      g.lineWidth = 1.4; g.strokeStyle = 'rgba(200,235,160,.35)';
      for (let i = 0; i < 8; i++) { const y = 220 - i * 26; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(40, y - 18, 16 + i * 3, y - 34); g.moveTo(64, y); g.quadraticCurveTo(88, y - 18, 112 - i * 3, y - 34); g.stroke(); }
      g.restore();
      g.strokeStyle = 'rgba(25,60,20,.6)'; g.lineWidth = 2; g.stroke(path);
    });
  }
  function soilTex(T) {
    return canvasTex(T, 512, 128, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = fbm(x / 22, y / 9), strata = .85 + Math.sin(y / 7 + fbm(x / 40, y / 20) * 4) * .08;
        const k = (.5 + n * .7) * strata, i = (y * w + x) * 4;
        img.data[i] = 98 * k; img.data[i + 1] = 70 * k; img.data[i + 2] = 48 * k; img.data[i + 3] = 255;
        if (hash(x * .37, y * .91) > .996) { img.data[i] = img.data[i + 1] = img.data[i + 2] = 150; }
      }
      g.putImageData(img, 0, 0);
    });
  }
  function grassTopTex(T) {
    return canvasTex(T, 512, 512, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = fbm(x / 26, y / 26), d = fbm(x / 7 + 9, y / 7), i = (y * w + x) * 4;
        img.data[i] = (48 + n * 40) * (.8 + d * .3); img.data[i + 1] = (92 + n * 60) * (.8 + d * .3); img.data[i + 2] = (34 + n * 22); img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    });
  }

  /* ---------------- hình học ---------------- */
  function taperTube(T, pts, r0, r1, tub = 10, rad = 8) {
    const curve = new T.CatmullRomCurve3(pts);
    const geo = new T.TubeGeometry(curve, tub, 1, rad, false);
    const pos = geo.attributes.position, v = new T.Vector3(), c = new T.Vector3(), cen = new Float32Array(pos.count * 3);
    for (let i = 0; i <= tub; i++) {
      curve.getPointAt(i / tub, c);
      const r = lerp(r0, r1, Math.pow(i / tub, .85)) * (i === 0 ? 1.12 : 1);
      for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); cen.set([c.x, c.y, c.z], k * 3); }
    }
    geo.computeVertexNormals();
    geo.userData.cen = cen; geo.userData.full = Float32Array.from(pos.array);
    return { geo, curve };
  }
  function mergeGeos(T, list) {
    // list: [{geo, matrix, color}] → một BufferGeometry (position, normal, uv, color)
    let n = 0, idx = 0; list.forEach(({ geo }) => { n += geo.attributes.position.count; idx += geo.index ? geo.index.count : geo.attributes.position.count; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3), I = new Uint32Array(idx);
    let o = 0, oi = 0; const v = new T.Vector3(), nm = new T.Matrix3();
    list.forEach(({ geo, matrix, color }) => {
      const p = geo.attributes.position, no = geo.attributes.normal, uv = geo.attributes.uv; nm.getNormalMatrix(matrix);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(matrix); P.set([v.x, v.y, v.z], (o + i) * 3);
        v.fromBufferAttribute(no, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], (o + i) * 3);
        if (uv) U.set([uv.getX(i), uv.getY(i)], (o + i) * 2);
        C.set(color ? [color.r, color.g, color.b] : [1, 1, 1], (o + i) * 3);
      }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) I[oi + i] = geo.index.getX(i) + o; else for (let i = 0; i < p.count; i++) I[oi + i] = o + i;
      o += p.count; oi += geo.index ? geo.index.count : p.count;
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.setIndex(new T.BufferAttribute(I, 1));
    return g;
  }
  function leafGeo(T, w = 1, h = 1.6) {
    const g = new T.PlaneGeometry(w, h, 2, 4); g.translate(0, h / 2, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(x) * .32 - Math.sin(y / h * Math.PI) * .06 + (y / h) * (y / h) * .12); }
    g.computeVertexNormals(); return g;
  }
  function addWind(mat, uniforms, amount) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = uniforms.uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.);
        #else
          vec4 wp = modelMatrix * vec4(position,1.);
        #endif
        float hh = clamp(position.y * ${amount.h.toFixed(3)}, 0., 1.);
        transformed.x += sin(uTime * 1.7 + wp.x * 2.3 + wp.z * 1.1) * ${amount.a.toFixed(3)} * hh * hh;
        transformed.z += cos(uTime * 1.3 + wp.z * 1.9) * ${(amount.a * .6).toFixed(3)} * hh * hh;`);
    };
  }

  /* ---------------- đảo nổi (dùng chung) ---------------- */
  function buildIsland(T, root, uniforms, rand) {
    const g = new T.Group(); root.add(g);
    const R = 2.25;
    // mặt cỏ
    const top = new T.Mesh(new T.CircleGeometry(R, 72), new T.MeshStandardMaterial({ map: grassTopTex(T), roughness: .95 }));
    top.rotation.x = -Math.PI / 2; top.receiveShadow = true; g.add(top);
    // thành đất + đá phía dưới (gồ ghề)
    const side = new T.CylinderGeometry(R, R * .92, .42, 72, 3, true); side.translate(0, -.21, 0);
    const sp = side.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), y = sp.getY(i), a = Math.atan2(z, x); if (y < -.01) { const k = 1 + (fbm(a * 3 + 5, y * 4) - .5) * .12; sp.setX(i, x * k); sp.setZ(i, z * k); } }
    side.computeVertexNormals();
    const st = soilTex(T); st.wrapS = T.RepeatWrapping; st.repeat.set(3, 1);
    const sideM = new T.Mesh(side, new T.MeshStandardMaterial({ map: st, roughness: 1, side: T.DoubleSide })); sideM.castShadow = true; g.add(sideM);
    const cone = new T.ConeGeometry(R * .92, 1.5, 48, 10, true); cone.rotateX(Math.PI); cone.translate(0, -.42 - .75, 0);
    const cp = cone.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x); const k = 1 + (fbm(a * 2.5, y * 2.2) - .5) * .5; cp.setX(i, x * k); cp.setZ(i, z * k); cp.setY(i, y + (fbm(a * 4, 3) - .5) * .12); }
    cone.computeVertexNormals();
    g.add(new T.Mesh(cone, new T.MeshStandardMaterial({ color: 0x4a3a2e, roughness: 1, flatShading: true, side: T.DoubleSide })));
    // đá nhỏ
    const rockM = new T.MeshStandardMaterial({ color: 0x8a8580, roughness: .9, flatShading: true });
    for (let i = 0; i < 7; i++) { const r = new T.Mesh(new T.DodecahedronGeometry(.06 + rand() * .09, 0), rockM); const a = rand() * Math.PI * 2, d = .7 + rand() * 1.3; r.position.set(Math.cos(a) * d, .02, Math.sin(a) * d); r.scale.y = .55; r.rotation.set(rand(), rand(), rand()); r.castShadow = r.receiveShadow = true; g.add(r); }
    // cỏ (lay theo gió trong shader)
    const blade = new T.PlaneGeometry(.03, .17, 1, 4); blade.translate(0, .085, 0);
    const bp = blade.attributes.position; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i); bp.setX(i, bp.getX(i) * (1 - y / .17)); bp.setZ(i, (y / .17) * (y / .17) * .04); }
    blade.computeVertexNormals();
    const gm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide });
    addWind(gm, uniforms, { h: 5.9, a: .05 });
    const N = 1400, grass = new T.InstancedMesh(blade, gm, N), m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color();
    for (let i = 0; i < N; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (R - .06); if (d < .42) { i--; continue; }
      p.set(Math.cos(a) * d, 0, Math.sin(a) * d); q.setFromEuler(new T.Euler((rand() - .5) * .3, rand() * Math.PI, (rand() - .5) * .3)); const k = .55 + rand() * .9; s.set(k, k * (.7 + rand() * .7), k);
      m.compose(p, q, s); grass.setMatrixAt(i, m); col.setHSL(.24 + rand() * .07, .55 + rand() * .2, .26 + rand() * .16); grass.setColorAt(i, col);
    }
    grass.receiveShadow = true; g.add(grass);
    return g;
  }

  /* ---------------- CÂY ---------------- */
  function buildTree(T, root, uniforms, rand, mats) {
    const MAX = 4, branches = [];
    const up = new T.Vector3(0, 1, 0);
    function grow(parentGroup, parentOrigin, origin, dir, len, r, depth, tStart) {
      const pts = [], segs = depth === 0 ? 7 : 5; let p = new T.Vector3(0, 0, 0), d = dir.clone();
      pts.push(p.clone());
      for (let i = 1; i <= segs; i++) {
        const wob = new T.Vector3(rand() - .5, (rand() - .5) * .4, rand() - .5).multiplyScalar(depth === 0 ? .16 : .3);
        d.add(wob).addScaledVector(up, depth === 0 ? .06 : .1).normalize();
        p = p.clone().addScaledVector(d, len / segs); pts.push(p);
      }
      const r1 = depth >= MAX ? r * .25 : r * .55;
      const { geo, curve } = taperTube(T, pts, r, r1, depth === 0 ? 16 : 8, depth === 0 ? 12 : 7);
      const grp = new T.Group(); grp.position.copy(origin).sub(parentOrigin);
      const mesh = new T.Mesh(geo, mats.bark); mesh.castShadow = true; mesh.receiveShadow = depth === 0; grp.add(mesh);
      parentGroup.add(grp);
      const dur = [.42, .3, .24, .2, .16][depth];
      const b = { grp, mesh, curve, depth, tStart, tEnd: tStart + dur, phase: rand() * 6.28, r, len, tip: pts[pts.length - 1].clone(), leaves: null, flowers: [] };
      branches.push(b);
      if (depth < MAX) {
        const n = depth === 0 ? 5 : depth === 1 ? 3 : 2 + (rand() < .45 ? 1 : 0);
        let az = rand() * 6.28;
        for (let i = 0; i < n; i++) {
          const f = depth === 0 ? .38 + (i / n) * .55 + rand() * .05 : .4 + rand() * .55;
          const at = curve.getPointAt(f), tan = curve.getTangentAt(f);
          az += 2.39996 + (rand() - .5) * .5;
          const side = new T.Vector3(Math.cos(az), 0, Math.sin(az)); side.addScaledVector(tan, -side.dot(tan)).normalize();
          const ang = (depth === 0 ? .95 : .7) + (rand() - .5) * .3;
          const cd = tan.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).addScaledVector(up, .12).normalize();
          const rAt = lerp(r, r1, f);
          grow(grp, new T.Vector3(0, 0, 0), at, cd, len * (depth === 0 ? .7 : .76) * (.85 + rand() * .3) * (1 - f * .3), rAt * .72, depth + 1, lerp(b.tStart, b.tEnd, f * .85));
        }
      }
      if (depth >= MAX - 1) {
        // chùm lá trên cành ngọn
        const lg = leafGeo(T, .15, .24), list = [], n = depth === MAX ? 24 : 12;
        for (let i = 0; i < n; i++) {
          const f = .15 + rand() * .85, at = curve.getPointAt(f).add(new T.Vector3(rand() - .5, rand() - .5, rand() - .5).multiplyScalar(.08)), tan = curve.getTangentAt(f);
          const out = new T.Vector3(rand() - .5, rand() * .7 + .2, rand() - .5).addScaledVector(tan, .6).normalize();
          const q = new T.Quaternion().setFromUnitVectors(up, out).multiply(new T.Quaternion().setFromAxisAngle(up, rand() * 6.28));
          const sc = .75 + rand() * .55, m = new T.Matrix4().compose(at, q, new T.Vector3(sc, sc, sc));
          const c = new T.Color().setHSL(.25 + rand() * .06, .5 + rand() * .2, .42 + rand() * .2);
          list.push({ geo: lg, matrix: m, color: c });
        }
        const lm = new T.Mesh(mergeGeos(T, list), mats.leaf); lm.castShadow = true;
        grp.add(lm); b.leaves = lm;
      }
      return b;
    }
    const trunkGroup = new T.Group(); root.add(trunkGroup);
    const trunk = grow(trunkGroup, new T.Vector3(), new T.Vector3(0, 0, 0), new T.Vector3(.04, 1, .02).normalize(), 1.45, .14, 0, .03);
    // chuẩn hoá thời gian để cành cuối kết thúc trước 0.86
    const maxEnd = Math.max(...branches.map(b => b.tEnd)); const k = .86 / maxEnd;
    branches.forEach(b => { b.tStart *= k; b.tEnd *= k; });
    trunk.tStart = .03;

    // hạt + lá mầm
    const seed = new T.Mesh(new T.SphereGeometry(.07, 20, 14), new T.MeshStandardMaterial({ color: 0x7a5230, roughness: .6 }));
    seed.scale.set(1, .65, .7); seed.position.set(.02, .025, 0); seed.rotation.z = .4; seed.castShadow = true; root.add(seed);
    const mt = soilTex(T); mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(2, 2);
    const mound = new T.Mesh(new T.SphereGeometry(.24, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ map: mt, color: 0xffffff, roughness: 1 }));
    mound.receiveShadow = true;
    mound.scale.y = .28; root.add(mound);
    // cây mầm: thân mầm cong + hai lá mầm bầu dục, khum, bóng + đôi lá thật nhỏ ở giữa
    const coty = new T.Group(); root.add(coty);
    const hyp = taperTube(T, [new T.Vector3(0, 0, 0), new T.Vector3(.015, .05, .005), new T.Vector3(.005, .11, 0), new T.Vector3(0, .15, 0)], .014, .009, 12, 8);
    const hypM = new T.MeshPhysicalMaterial({ color: 0xa8d98a, roughness: .45, clearcoat: .3 });
    const hypMesh = new T.Mesh(hyp.geo, hypM); hypMesh.castShadow = true; coty.add(hypMesh);
    const cotGeo = new T.CircleGeometry(1, 28); { const p = cotGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * .55, y + 1, (x * x * .3 + (y + 1) * .05)); } cotGeo.computeVertexNormals(); }
    const cotM = new T.MeshPhysicalMaterial({ color: 0x74c556, roughness: .4, clearcoat: .5, clearcoatRoughness: .3, sheen: .4, sheenColor: new T.Color(0xd8ffc0), side: T.DoubleSide });
    const tipY = .15;
    [-1, 1].forEach(sg => { const lf = new T.Mesh(cotGeo, cotM); lf.scale.setScalar(.042); lf.position.set(0, tipY, 0); lf.rotation.set(0, sg > 0 ? 0 : Math.PI, -1.2); lf.castShadow = true; coty.add(lf); });
    const tl = leafGeo(T, .5, .9); [-1, 1].forEach(sg => { const lf = new T.Mesh(tl, mats.leaf); lf.scale.setScalar(.05); lf.position.set(0, tipY, 0); lf.rotation.set(sg * .35, Math.PI / 2, 0); coty.add(lf); });
    coty.userData.tl = coty.children.slice(-2);

    // hoa (mỗi huy hiệu một chùm) gắn ở ngọn cành nhỏ
    const tips = branches.filter(b => b.depth === MAX);
    const petal = new T.Shape(); petal.moveTo(0, 0); petal.bezierCurveTo(.05, .02, .06, .09, 0, .12); petal.bezierCurveTo(-.06, .09, -.05, .02, 0, 0);
    const pg = new T.ShapeGeometry(petal, 10), parts = [];
    for (let i = 0; i < 5; i++) { const m = new T.Matrix4().makeRotationZ(i * Math.PI * 2 / 5).premultiply(new T.Matrix4().makeRotationX(-.35)); parts.push({ geo: pg, matrix: m, color: new T.Color(1, .82 + (i % 2) * .08, .88) }); }
    const blossomGeo = mergeGeos(T, parts);
    const petalM = new T.MeshStandardMaterial({ vertexColors: true, color: 0xffb7c9, roughness: .5, side: T.DoubleSide, emissive: 0x3a0f18, emissiveIntensity: .25 });
    const centerM = new T.MeshStandardMaterial({ color: 0xffd34d, roughness: .4, emissive: 0x553300, emissiveIntensity: .3 });
    const flowerSlots = tips.map(b => { const fl = new T.Group(); const bl = new T.Mesh(blossomGeo, petalM); bl.rotation.x = -Math.PI / 2; const c = new T.Mesh(new T.SphereGeometry(.018, 10, 8), centerM); c.position.y = .01; fl.add(bl, c); fl.position.copy(b.tip).multiplyScalar(1.04); fl.rotation.set(rand() * .6, rand() * 6.28, rand() * .6); fl.scale.setScalar(.001); fl.visible = false; b.grp.add(fl); return fl; });
    for (let i = flowerSlots.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [flowerSlots[i], flowerSlots[j]] = [flowerSlots[j], flowerSlots[i]]; }

    // lá rơi
    const fallN = 10, fall = new T.InstancedMesh(leafGeo(T, .09, .14), mats.leafFall, fallN); fall.castShadow = false;
    const fallers = Array.from({ length: fallN }, () => ({ p: new T.Vector3(), v: rand() * 6, s: rand() * 6.28, life: rand() }));
    root.add(fall);

    const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3();
    // thân/cành dày lên chậm hơn chiều dài: cây non mảnh mai, cổ thụ thân to
    let lastTh = -1;
    function thicken(th) {
      if (Math.abs(th - lastTh) < .008) return; lastTh = th;
      branches.forEach(b => { const geo = b.mesh.geometry, p = geo.attributes.position.array, c = geo.userData.cen, f = geo.userData.full; for (let i = 0; i < p.length; i++) p[i] = c[i] + (f[i] - c[i]) * th; geo.attributes.position.needsUpdate = true; });
    }
    const treeH = g => 3.1 * smooth((g - .03) / .55) + .15;
    return {
      height: () => 2.4,
      update(g, t, extras) {
        thicken(lerp(.2, 1, smooth((g - .1) / .78)));
        branches.forEach(b => {
          const p = smooth((g - b.tStart) / (b.tEnd - b.tStart));
          b.grp.visible = p > 0.001;
          b.grp.scale.setScalar(Math.max(.001, p));
          const sway = (reduced() ? .3 : 1) * (.006 + b.depth * .012) * smooth((g - .2) / .4 + .3);
          b.grp.rotation.x = Math.sin(t * .9 + b.phase) * sway; b.grp.rotation.z = Math.cos(t * .7 + b.phase * 1.3) * sway;
          if (b.leaves) { const lp = smooth((g - b.tEnd + .06) / .12); b.leaves.visible = lp > .01; b.leaves.scale.setScalar(Math.max(.001, lp)); }
        });
        // thân non xanh → vỏ gỗ
        mats.bark.color.setRGB(lerp(.55, 1, smooth((g - .12) / .4)), lerp(.85, 1, smooth((g - .12) / .4)), lerp(.45, 1, smooth((g - .12) / .4)));
        const cp = smooth((g - .015) / .06) * (1 - smooth((g - .17) / .07));
        coty.visible = cp > .01; coty.scale.setScalar(Math.max(.001, cp) * 1.5);
        coty.rotation.z = Math.sin(t * .9) * .05; coty.rotation.y = Math.sin(t * .5) * .1;
        coty.userData.tl.forEach(x => x.scale.setScalar(.05 * smooth((g - .07) / .06) + .001));
        trunk.grp.children[0].visible = g > .12;
        seed.visible = g < .16; seed.scale.set(1, .65, .7).multiplyScalar(1 - smooth((g - .05) / .1) * .7);
        seed.rotation.z = .4 + smooth(g / .06) * .5;
        mound.scale.set(1, .28 * (1 - smooth((g - .3) / .3) * .6), 1);
        const nf = Math.min(flowerSlots.length, extras), fp = smooth((g - .8) / .1);
        flowerSlots.forEach((f, i) => { const on = i < nf && fp > .01; f.visible = on; if (on) f.scale.setScalar(fp * 2.8 * (1 + Math.sin(t * 2 + i) * .03)); });
        // lá rơi khi cây đã có tán
        const fallOn = g > .55 && !reduced();
        fall.visible = fallOn;
        if (fallOn) fallers.forEach((f, i) => {
          f.life += .0035; if (f.life > 1 || f.p.y < .02) { f.life = 0; const a = rand() * 6.28, d = rand() * 1.1; f.p.set(Math.cos(a) * d, 1.6 + rand() * .9 * g, Math.sin(a) * d); }
          f.p.y -= .006; f.p.x += Math.sin(t * 1.3 + f.s) * .004; f.p.z += Math.cos(t * 1.1 + f.s) * .004;
          tmpQ.setFromEuler(new T.Euler(t * 2 + f.s, t + f.s, Math.sin(t * 3 + f.s))); tmpS.setScalar(Math.sin(f.life * Math.PI) * 1.1);
          tmpM.compose(f.p, tmpQ, tmpS); fall.setMatrixAt(i, tmpM);
        });
        fall.instanceMatrix.needsUpdate = true;
      },
      focus(g) { const h = treeH(g); return { y: h * .52, dist: Math.max(.8, h * 1.85 + .3) }; }
    };
  }

  /* ---------------- BƯỚM ---------------- */
  function wingCanvas(T, shapePts, bounds, fore) {
    const [minx, miny, w, h] = bounds, S = 512;
    const toC = (x, y) => [(x - minx) / w * S, (1 - (y - miny) / h) * S];
    return canvasTex(T, S, S, (g) => {
      const path = new Path2D(); shapePts.forEach(([x, y], i) => { const [cx, cy] = toC(x, y); i ? path.lineTo(cx, cy) : path.moveTo(cx, cy); }); path.closePath();
      g.fillStyle = '#111'; g.fill(path);
      g.save(); g.clip(path);
      const [bx, by] = toC(0, 0);
      const gr = g.createRadialGradient(bx, by, 10, bx, by, S * .95); gr.addColorStop(0, '#7a2c04'); gr.addColorStop(.25, '#d9590b'); gr.addColorStop(.7, '#f28a1a'); gr.addColorStop(1, '#f6a536');
      g.fillStyle = gr; g.fill(path);
      // gân cánh đen toả từ gốc
      g.strokeStyle = '#120a05'; g.lineCap = 'round';
      const outer = shapePts.filter((_, i) => i % Math.ceil(shapePts.length / (fore ? 9 : 8)) === 0);
      outer.forEach(([x, y]) => { const [cx, cy] = toC(x, y); g.lineWidth = 7; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + cx) / 2 + 8, (by + cy) / 2 - 6, cx, cy); g.stroke(); });
      g.lineWidth = 5; g.beginPath();
      outer.forEach(([x, y], i) => { const [cx, cy] = toC(x * .62, y * .62); i ? g.lineTo(cx, cy) : g.moveTo(cx, cy); }); g.stroke();
      // viền đen dày + chấm trắng
      g.lineWidth = fore ? 64 : 56; g.strokeStyle = '#0d0907'; g.stroke(path);
      g.fillStyle = '#f4f1ea';
      shapePts.forEach(([x, y], i) => { if (i % 2) return; const [cx, cy] = toC(x * .965, y * .965); g.beginPath(); g.arc(cx, cy, 5.5, 0, 7); g.fill(); const [dx, dy] = toC(x * .92, y * .92); if (i % 4 === 0) { g.beginPath(); g.arc(dx, dy, 4, 0, 7); g.fill(); } });
      if (fore) { // đầu cánh đen với đốm cam/trắng
        const [ax, ay] = toC(.86, .36); g.fillStyle = '#0d0907'; g.beginPath(); g.ellipse(ax - 20, ay + 10, 120, 70, -.5, 0, 7); g.fill();
        [[.8, .3, '#f6a536', 9], [.74, .34, '#f6a536', 8], [.86, .27, '#f4f1ea', 7], [.68, .37, '#f4f1ea', 6], [.9, .22, '#f4f1ea', 6]].forEach(([x, y, c, r]) => { const [cx, cy] = toC(x, y); g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });
      }
      // ánh vảy
      for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(255,230,180,' + Math.random() * .06 + ')'; g.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
      g.restore();
    });
  }
  function makeWing(T, pts, fore) {
    const shape = new T.Shape(); pts.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
    const geo = new T.ShapeGeometry(shape, 1);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), minx = Math.min(...xs), miny = Math.min(...ys), w = Math.max(...xs) - minx, h = Math.max(...ys) - miny;
    const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - minx) / w, (pos.getY(i) - miny) / h);
    geo.rotateX(Math.PI / 2);
    // lưới mịn hơn để làm nhăn/cong cánh
    const tex = wingCanvas(T, pts, [minx, miny, w, h], fore);
    return { geo, tex, base: Float32Array.from(geo.attributes.position.array) };
  }
  function bezierPts(segs) { // segs: [[p0,c1,c2,p1], ...] → điểm
    const out = []; segs.forEach(([a, b, c, d]) => { for (let i = 0; i < 14; i++) { const t = i / 14, u = 1 - t; out.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } }); return out;
  }
  function buildButterflyModel(T, wingsData, tint) {
    const bf = new T.Group();
    const dark = new T.MeshStandardMaterial({ color: 0x15110e, roughness: .55 });
    // thân: bụng có đốt, ngực, đầu, mắt
    const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new T.Vector2(Math.sin(Math.PI * Math.pow(t, .8)) * .045 * (1 + .12 * Math.sin(t * 60)) + .002, t * .42)); }
    const abd = new T.Mesh(new T.LatheGeometry(prof, 14), dark); abd.rotation.x = -Math.PI / 2; abd.position.z = -.02; abd.scale.set(1, 1, 1); abd.castShadow = true;
    const ab = new T.Group(); ab.add(abd); ab.rotation.y = Math.PI; bf.add(ab);
    const thorax = new T.Mesh(new T.SphereGeometry(.058, 18, 14), dark); thorax.scale.set(1, .9, 1.5); thorax.position.z = .04; thorax.castShadow = true; bf.add(thorax);
    const dots = new T.MeshStandardMaterial({ color: 0xf1ede4, roughness: .6 });
    for (let i = 0; i < 6; i++) { const d = new T.Mesh(new T.SphereGeometry(.007, 6, 6), dots); d.position.set((i % 2 ? 1 : -1) * .03, .045, .0 + i * .018); bf.add(d); }
    const head = new T.Mesh(new T.SphereGeometry(.04, 16, 12), dark); head.position.z = .13; bf.add(head);
    const eyeM = new T.MeshPhysicalMaterial({ color: 0x1b1a18, roughness: .15, clearcoat: 1 });
    [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.022, 12, 10), eyeM); e.position.set(s * .028, .01, .145); bf.add(e); });
    // râu có đầu tù
    [-1, 1].forEach(s => {
      const c = new T.CatmullRomCurve3([new T.Vector3(s * .015, .025, .16), new T.Vector3(s * .06, .1, .28), new T.Vector3(s * .1, .13, .42)]);
      bf.add(new T.Mesh(new T.TubeGeometry(c, 12, .0045, 5), dark));
      const club = new T.Mesh(new T.SphereGeometry(.012, 8, 6), dark); club.scale.z = 1.8; club.position.copy(c.getPoint(1)); bf.add(club);
    });
    // chân (3 cặp)
    [-1, 1].forEach(s => [.06, .03, 0].forEach((z, i) => {
      const c = new T.CatmullRomCurve3([new T.Vector3(s * .03, -.03, z + .03), new T.Vector3(s * .09, -.06, z + .03 + (i - 1) * .03), new T.Vector3(s * .12, -.13, z + (i - 1) * .07)]);
      bf.add(new T.Mesh(new T.TubeGeometry(c, 8, .0035, 4), dark));
    }));
    // cánh
    const wings = {};
    const mk = (key, data, side) => {
      const geo = data.geo.clone();
      if (side < 0) { geo.scale(-1, 1, 1); }
      const m = new T.MeshStandardMaterial({ map: data.tex, roughness: .62, metalness: 0, side: T.DoubleSide, color: tint || 0xffffff });
      const mesh = new T.Mesh(geo, m); mesh.castShadow = true;
      const hinge = new T.Group(); hinge.position.set(side * .03, .02, key[0] === 'f' ? .06 : .0); hinge.add(mesh); bf.add(hinge);
      wings[key + (side > 0 ? 'R' : 'L')] = { hinge, mesh, base: data.base, side, hind: key === 'h' };
    };
    mk('f', wingsData.fore, 1); mk('f', wingsData.fore, -1); mk('h', wingsData.hind, 1); mk('h', wingsData.hind, -1);
    let lastExp = -1;
    return {
      group: bf, wings,
      pose(flap, hindLag, expand) {
        // expand < 1: cánh nhỏ, nhăn và rủ xuống (mới phá kén)
        Object.values(wings).forEach(w => {
          w.hinge.rotation.z = w.side * (w.hind ? flap - hindLag : flap);
          w.hinge.rotation.x = w.hind ? .1 : -.05;
        });
        if (Math.abs(expand - lastExp) > .004) {
          lastExp = expand;
          Object.values(wings).forEach(w => {
            const p = w.mesh.geometry.attributes.position, b = w.base;
            for (let i = 0; i < p.count; i++) {
              const x = b[i * 3], z = b[i * 3 + 2];
              const sc = lerp(.32, 1, expand), crumple = (1 - expand) * .05 * (Math.sin(x * 38) + Math.cos(z * 31));
              p.setXYZ(i, x * w.side * sc, crumple + Math.abs(x) * .04 * expand, z * lerp(.5, 1, expand));
            }
            p.needsUpdate = true; w.mesh.geometry.computeVertexNormals();
          });
        }
      }
    };
  }
  function buildButterflyScene(T, root, uniforms, rand, mats) {
    // cành khô uốn cong làm chỗ treo kén
    const twigPts = [new T.Vector3(-1.45, 0, -.35), new T.Vector3(-1.3, .9, -.3), new T.Vector3(-.9, 1.75, -.18), new T.Vector3(-.2, 2.12, -.05), new T.Vector3(.6, 2.15, .05), new T.Vector3(1.05, 2.02, .1)];
    const twig = taperTube(T, twigPts, .07, .018, 40, 9); const tw = new T.Mesh(twig.geo, mats.barkDry); tw.castShadow = true; root.add(tw);
    const side = taperTube(T, [twig.curve.getPointAt(.55), new T.Vector3(-.35, 2.4, -.35), new T.Vector3(-.15, 2.62, -.55)], .03, .01, 12, 6); const sm = new T.Mesh(side.geo, mats.barkDry); sm.castShadow = true; root.add(sm);
    // cây bông tai (lá to) + hoa để bướm đậu
    const perches = [];
    const plant = (x, z, h, rr) => {
      const stem = taperTube(T, [new T.Vector3(x, 0, z), new T.Vector3(x + (rr() - .5) * .1, h * .5, z + (rr() - .5) * .1), new T.Vector3(x + (rr() - .5) * .15, h, z)], .02, .012, 10, 6);
      const st = new T.Mesh(stem.geo, new T.MeshStandardMaterial({ color: 0x5f8f3c, roughness: .7 })); st.castShadow = true; root.add(st);
      const list = [], lg = leafGeo(T, .5, .9);
      for (let i = 0; i < 6; i++) { const f = .25 + i * .12, at = stem.curve.getPointAt(Math.min(.95, f)); const a = i * 2.4 + rr(); const out = new T.Vector3(Math.cos(a), .55, Math.sin(a)).normalize(); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), out); const m = new T.Matrix4().compose(at, q, new T.Vector3(.38, .38, .38)); list.push({ geo: lg, matrix: m, color: new T.Color().setHSL(.27, .45, .42 + rr() * .1) }); }
      const lm = new T.Mesh(mergeGeos(T, list), mats.leaf); lm.castShadow = true; root.add(lm);
      const top = stem.curve.getPointAt(1);
      const fm = new T.MeshStandardMaterial({ color: 0xff8fb6, roughness: .5, emissive: 0x401020, emissiveIntensity: .2 });
      const cluster = new T.Group(); cluster.position.copy(top);
      for (let i = 0; i < 22; i++) { const s = new T.Mesh(new T.SphereGeometry(.022, 8, 6), fm); const a = rr() * 6.28, d = rr() * .09; s.position.set(Math.cos(a) * d, .02 + rr() * .05 - d * .4, Math.sin(a) * d); cluster.add(s); }
      root.add(cluster);
      perches.push(top.clone().add(new T.Vector3(0, .1, 0)));
    };
    plant(-.95, .85, 1.05, rand); plant(1.15, -.7, .8, rand); plant(.7, 1.1, .65, rand);

    // kén treo dưới cành
    const H = twig.curve.getPointAt(.72).clone();
    const kenGroup = new T.Group(); kenGroup.position.copy(H); root.add(kenGroup);
    const silk = new T.Mesh(new T.CylinderGeometry(.006, .01, .06, 6), new T.MeshStandardMaterial({ color: 0x1a1a1a })); silk.position.y = -.03; kenGroup.add(silk);
    const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24; const r = Math.pow(Math.sin(Math.PI * Math.pow(t, .75)), .85) * .115 * (t < .12 ? t / .12 * .6 + .4 : 1); prof.push(new T.Vector2(Math.max(.004, r), -t * .44)); }
    const shellM = new T.MeshPhysicalMaterial({ color: 0x5cbf7a, roughness: .28, clearcoat: 1, clearcoatRoughness: .2, transparent: true, opacity: 1, side: T.DoubleSide, sheen: .5, sheenColor: new T.Color(0xc8ffd8) });
    const shell = new T.Mesh(new T.LatheGeometry(prof, 36), shellM); shell.position.y = -.06; shell.castShadow = true; kenGroup.add(shell);
    const goldM = new T.MeshStandardMaterial({ color: 0xffd25a, metalness: .9, roughness: .25, emissive: 0x3a2800, emissiveIntensity: .4 });
    const golds = new T.Group(); kenGroup.add(golds);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const d = new T.Mesh(new T.SphereGeometry(.008, 8, 6), goldM); d.position.set(Math.cos(a) * .108, -.06 - .14, Math.sin(a) * .108); golds.add(d); }
    [[0, -.36], [.05, -.42], [-.05, -.42], [0, -.47]].forEach(([x, y]) => { const d = new T.Mesh(new T.SphereGeometry(.009, 8, 6), goldM); d.position.set(x, y, .085 - Math.abs(x)); golds.add(d); });
    const innerTex = canvasTex(T, 256, 256, (g, w, h) => { g.fillStyle = '#1b0f06'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#e2730f' : '#1b0f06'; g.fillRect(0, 30 + i * 22, w, 14); } g.fillStyle = '#f4efe4'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * w, 200 + Math.random() * 50, 3, 0, 7); g.fill(); } });
    const inner = new T.Mesh(new T.LatheGeometry(prof.map(v => new T.Vector2(v.x * .86, v.y * .96)), 28), new T.MeshStandardMaterial({ map: innerTex, roughness: .6, transparent: true, opacity: 0 }));
    inner.position.y = -.07; kenGroup.add(inner);

    // bướm chính
    const fore = bezierPts([[[0, .05], [.25, .3], [.6, .46], [.95, .42]], [[.95, .42], [1.0, .28], [.9, .08], [.74, -.05]], [[.74, -.05], [.5, -.12], [.2, -.1], [.04, -.08]]]);
    const hind = bezierPts([[[.02, -.04], [.3, -.02], [.62, -.08], [.66, -.26]], [[.66, -.26], [.68, -.48], [.42, -.62], [.2, -.55]], [[.2, -.55], [.05, -.48], [-.02, -.26], [0, -.08]]]);
    const wingsData = { fore: makeWing(T, fore, true), hind: makeWing(T, hind, false) };
    const main = buildButterflyModel(T, wingsData); main.group.scale.setScalar(.42); root.add(main.group);
    const tints = [0xffffff, 0xffe08a, 0xffb0a0, 0xd8f0ff, 0xffd0f0];
    const extras = Array.from({ length: 12 }, (_, i) => { const m = buildButterflyModel(T, wingsData, tints[i % tints.length]); m.group.scale.setScalar(.2 + (i % 3) * .03); m.group.visible = false; root.add(m.group); return { m, ph: i * 1.7 + rand() * 3, sp: .7 + rand() * .5 }; });

    const pos = new T.Vector3(), nxt = new T.Vector3(), tmp = new T.Vector3();
    const flightAt = (t, ph, r) => tmp.set(Math.sin(t * .37 + ph) * 1.55 * r, 1.45 + Math.sin(t * .9 + ph * 2) * .4 + Math.sin(t * .23 + ph) * .25, Math.sin(t * .53 + ph * 1.3) * 1.3 * r).clone();
    const orientAlong = (grp, p, n, roll) => { grp.position.copy(p); grp.lookAt(n); grp.rotateZ(roll); };
    let perchIdx = 0;
    return {
      height: () => 2.4,
      update(g, t, extrasN) {
        const s2 = smooth((g - .3) / .2), crack = smooth((g - .5) / .04), emerge = smooth((g - .5) / .12), expand = smooth((g - .62) / .2), fly = smooth((g - .85) / .05);
        // kén: xanh ngọc → sẫm, trong dần → vỏ rỗng
        shellM.color.setRGB(lerp(.36, .16, s2), lerp(.75, .12, s2), lerp(.48, .08, s2));
        shellM.opacity = crack > 0 ? lerp(.55, .3, crack) : lerp(1, .55, s2);
        if (crack > 0) shellM.color.setRGB(.82, .86, .8);
        shellM.depthWrite = shellM.opacity > .9;
        inner.material.opacity = s2 * (1 - crack); inner.visible = inner.material.opacity > .01;
        golds.visible = crack < .5;
        kenGroup.rotation.z = Math.sin(t * .7) * .04 * (g < .5 ? 1 : .4) + (g < .5 && !reduced() ? Math.max(0, Math.sin(t * 2.2)) * Math.sin(t * 25) * .015 : 0);
        shell.scale.set(1, 1 + crack * .02, 1);
        // bướm
        main.group.visible = g >= .5;
        if (g < .85 || fly < .02) {
          // treo ngược dưới vỏ kén, đầu hướng lên, cánh khép rủ xuống
          const hangY = -.06 - .44 - .06;
          tmp.set(0, lerp(-.25, hangY, emerge), .03).applyEuler(kenGroup.rotation).add(H);
          main.group.position.copy(tmp);
          main.group.rotation.set(-Math.PI / 2, 0, kenGroup.rotation.z);
          const breathe = expand > .9 ? Math.max(0, Math.sin(t * .9)) * .5 : Math.sin(t * 1.3) * .05;
          main.pose(1.45 - breathe, 0, lerp(0, 1, expand) * (emerge > .9 ? 1 : .2 + emerge * .2));
        } else {
          // bay lượn, thỉnh thoảng đậu lên hoa
          const cyc = (t % 26) / 26; const perch = perches[perchIdx % perches.length];
          let p, n, flap, roll = 0;
          if (cyc < .72 || reduced()) {
            p = flightAt(t, 0, 1); n = flightAt(t + .05, 0, 1);
            if (cyc > .62) { const k = smooth((cyc - .62) / .1); p.lerp(perch, k); n.lerp(perch.clone().add(new T.Vector3(.1, 0, .1)), k); }
            flap = .55 + Math.sin(t * 22) * .75 * (Math.sin(t * .8) > -.6 ? 1 : .25); roll = Math.sin(t * .9) * .25;
          } else if (cyc < .9) {
            p = perch.clone(); n = perch.clone().add(new T.Vector3(Math.cos(perchIdx), 0, Math.sin(perchIdx)));
            flap = .9 + Math.sin(t * 1.4) * .55;
          } else {
            const k = smooth((cyc - .9) / .1); p = perch.clone().lerp(flightAt(t, 0, 1), k); n = flightAt(t + .05, 0, 1); flap = .55 + Math.sin(t * 24) * .8;
            if (cyc > .985) perchIdx++;
          }
          if (fly < 1) { const hang = tmp.set(0, -.06 - .44 - .06, .03).add(H).clone(); p.lerp(hang, 1 - fly); }
          orientAlong(main.group, p, n, roll);
          main.pose(flap, .18, 1);
        }
        // bướm nhỏ theo số huy hiệu
        extras.forEach((e, i) => {
          const on = fly > .5 && i < extrasN; e.m.group.visible = on; if (!on) return;
          const tt = t * e.sp; const p = flightAt(tt, e.ph, .8 + (i % 3) * .12), n = flightAt(tt + .05, e.ph, .8 + (i % 3) * .12);
          p.y += (i % 4) * .12 - .1; n.y += (i % 4) * .12 - .1;
          orientAlong(e.m.group, p, n, Math.sin(tt) * .3); e.m.pose(.5 + Math.sin(t * 26 + i) * .8, .2, 1);
        });
      },
      focus(g) { const k = smooth((g - .84) / .1); return { y: lerp(H.y - .42 - smooth((g - .5) / .3) * .25, 1.3, k), dist: lerp(lerp(1.7, 2.2, smooth((g - .5) / .3)), 6, k) }; }
    };
  }

  /* ---------------- dựng cảnh + điều khiển xoay 360° ---------------- */
  async function mount(container, opts = {}) {
    const T = await loadThree();
    const canvas = document.createElement('canvas');
    canvas.className = 'gw-canvas'; canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    container.append(canvas);
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { canvas.remove(); throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .05, 80);
    const hemi = new T.HemisphereLight(0xdff1ff, 0x3b2c1e, .9); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff1d6, 2.4); sun.position.set(4, 7, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 4.5, bottom: -2, near: .5, far: 20 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
    scene.add(sun);
    const rim = new T.DirectionalLight(0x9cc8ff, .9); rim.position.set(-5, 3, -4); scene.add(rim);
    const uniforms = { uTime: { value: 0 } };
    const world = new T.Group(); scene.add(world);
    const seed = opts.seed || 7;
    buildIsland(T, world, uniforms, rng(seed * 13 + 1));
    const mats = {
      bark: new T.MeshStandardMaterial({ map: barkTex(T), bumpMap: barkTex(T, [128, 128, 128]), bumpScale: 2.2, roughness: .92 }),
      barkDry: new T.MeshStandardMaterial({ map: barkTex(T, [88, 78, 70]), roughness: .95 }),
      leaf: new T.MeshStandardMaterial({ map: leafTex(T), alphaTest: .5, side: T.DoubleSide, vertexColors: true, roughness: .62 }),
      leafFall: new T.MeshStandardMaterial({ map: leafTex(T), alphaTest: .5, side: T.DoubleSide, color: 0xd9b25a, roughness: .7 })
    };
    mats.bark.map.wrapS = mats.bark.map.wrapT = T.RepeatWrapping; mats.bark.map.repeat.set(1, 3);
    // đom đóm / phấn hoa
    const fireN = 40, fpos = new Float32Array(fireN * 3), fr = rng(seed * 3 + 9);
    for (let i = 0; i < fireN; i++) fpos.set([(fr() - .5) * 4, .3 + fr() * 2.6, (fr() - .5) * 4], i * 3);
    const fgeo = new T.BufferGeometry(); fgeo.setAttribute('position', new T.BufferAttribute(fpos, 3));
    const spr = canvasTex(T, 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,200,1)'); gr.addColorStop(.3, 'rgba(255,220,120,.6)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const fireM = new T.PointsMaterial({ size: .09, map: spr, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .9 });
    const fire = new T.Points(fgeo, fireM); world.add(fire);

    let kind = null, sub = null, subRoot = null;
    function setKind(k) {
      if (k === kind) return; kind = k;
      if (subRoot) { world.remove(subRoot); subRoot.traverse(o => { o.geometry && o.geometry.dispose(); }); }
      subRoot = new T.Group(); world.add(subRoot);
      sub = k === 'butterfly' ? buildButterflyScene(T, subRoot, uniforms, rng(seed * 7 + 3), mats) : buildTree(T, subRoot, uniforms, rng(seed * 5 + 11), mats);
      const f = sub.focus(gShown); target.y = f.y; dist = f.dist;
    }
    function applyTheme() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      hemi.intensity = dark ? .8 : .95; sun.intensity = dark ? 2.2 : 2.5; sun.color.set(dark ? 0xcfdcff : 0xfff1d6);
      rim.intensity = dark ? 1.3 : .7; fireM.opacity = dark ? .95 : .35; fireM.size = dark ? .1 : .06;
      renderer.toneMappingExposure = dark ? 1.22 : 1.05;
    }
    applyTheme();
    const themeObs = new MutationObserver(applyTheme); themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // điều khiển: kéo xoay, cuộn/chụm phóng to, tự xoay khi rảnh
    let yaw = .6, pitch = .32, dist = 5, vy = 0, vp = 0, lastInput = -9, autoSpin = !reduced();
    const target = new T.Vector3(0, 1, 0), camT = { y: 1, dist: 5 };
    const ptrs = new Map(); let pinch0 = 0, dist0 = 0;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); lastInput = now(); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = dist; } canvas.classList.add('grab'); });
    canvas.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return; const [px, py] = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); lastInput = now();
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); dist = clamp(dist0 * pinch0 / Math.max(1, d), 2, 10); return; }
      vy = -(e.clientX - px) * .008; vp = (e.clientY - py) * .006; yaw += vy; pitch = clamp(pitch + vp, -.05, 1.25);
    });
    const up = e => { ptrs.delete(e.pointerId); canvas.classList.remove('grab'); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); dist = clamp(dist * Math.exp(e.deltaY * .0012), 2, 10); lastInput = now(); }, { passive: false });
    canvas.addEventListener('dblclick', () => { const f = sub.focus(gShown); dist = f.dist; pitch = .32; });
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (k) { e.preventDefault(); yaw += k[0]; pitch = clamp(pitch + k[1], -.05, 1.25); lastInput = now(); } if (e.key === '+' || e.key === '=') dist = clamp(dist * .9, 2, 10); if (e.key === '-') dist = clamp(dist * 1.1, 2, 10); });

    let gShown = clamp(opts.from != null ? opts.from : opts.growth || 0), gTarget = clamp(opts.growth || 0), extrasN = opts.extras || 0;
    setKind(opts.kind || 'tree');
    { const f0 = sub.focus(gShown); camT.y = f0.y; dist = f0.dist; }
    const t0 = performance.now(); const now = () => (performance.now() - t0) / 1000;
    let raf = 0, visible = true, running = true, prev = now();
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: .01 }); io.observe(canvas);
    const ro = new ResizeObserver(() => { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }); ro.observe(container);
    function frame() {
      raf = 0; if (!running || !visible || document.hidden) return;
      const t = now(), dt = Math.min(.05, t - prev); prev = t;
      uniforms.uTime.value = t;
      if (Math.abs(gTarget - gShown) > .0005) { gShown += (gTarget - gShown) * Math.min(1, dt * .9) + Math.sign(gTarget - gShown) * dt * .01; if (opts.onGrowth) opts.onGrowth(gShown); }
      sub.update(gShown, t, extrasN);
      if (t - lastInput > 3 && autoSpin) yaw += dt * .12;
      if (!ptrs.size) { yaw += vy * .9; vy *= .9; pitch = clamp(pitch + vp * .9, -.05, 1.25); vp *= .85; }
      const f = sub.focus(gShown); camT.y = lerp(camT.y, f.y, Math.min(1, dt * 3)); if (t - lastInput > 2.5) dist = lerp(dist, f.dist, Math.min(1, dt * 2));
      target.set(0, camT.y, 0);
      cam.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
      cam.lookAt(target);
      const fp = fgeo.attributes.position; for (let i = 0; i < fireN; i++) { fp.setY(i, fp.getY(i) + Math.sin(t * .8 + i) * .0015); fp.setX(i, fp.getX(i) + Math.cos(t * .5 + i * 2) * .0012); }
      fp.needsUpdate = true;
      world.rotation.y = 0;
      renderer.render(scene, cam);
      loop();
    }
    const loop = () => { if (!raf && running && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    const onVis = () => { prev = now(); loop(); }; document.addEventListener('visibilitychange', onVis);
    loop();
    const api = {
      setGrowth(g, animate = true) { gTarget = clamp(g); if (!animate) { gShown = gTarget; const f = sub.focus(gShown); camT.y = f.y; dist = f.dist; } loop(); },
      setKind(k) { setKind(k); loop(); },
      setExtras(n) { extrasN = n; },
      setAutoSpin(on) { autoSpin = on; },
      get growth() { return gShown; },
      pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
      resume() { if (!running) { running = true; prev = now(); loop(); } },
      dispose() { running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); themeObs.disconnect(); document.removeEventListener('visibilitychange', onVis); renderer.dispose(); canvas.remove(); if (window.StudyTGrow.active === api) window.StudyTGrow.active = null; }
    };
    window.StudyTGrow.active = api; // để kiểm thử/gỡ lỗi từ console
    return api;
  }

  window.StudyTGrow = { mount, stageOf, STAGES, loadThree };
})();
