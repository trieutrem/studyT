/* StudyT Grow — "bạn đồng hành" 3D ở mục Thành tích (v71).
   Năm lựa chọn (v76 thêm ếch, muỗi, bọ rùa), lớn lên theo XP của người học:
   · Cây: hạt giống → nảy mầm (hai lá mầm) → cây con → cây non → cây trưởng thành → cổ thụ nở hoa (mỗi huy hiệu = một chùm hoa).
   · Bướm: kén xanh ngọc → kén sẫm màu thấy cánh → phá kén → treo mình dang cánh → bay lượn (mỗi huy hiệu = một bướm nhỏ bay cùng).
   Dựng thủ tục bằng three.js (tải từ CDN khi mở mục), có gió, ánh sáng, đổ bóng; kéo để xoay 360°, cuộn/chụm để phóng to. */
(() => {
  'use strict';
  if (window.StudyTGrow) return;

  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  let threeP = null;
  const loadThree = force => !threeP && !force && window.StudyTNet && StudyTNet.save() ? Promise.reject(new Error('tiết kiệm dữ liệu')) : threeP || (threeP = import(THREE_URL).catch(e => { threeP = null; throw e; }));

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
    frog: [[0, 'Trứng ếch', 'Chùm trứng trong veo nổi trên mặt ao'], [.2, 'Nòng nọc', 'Nòng nọc quẫy đuôi bơi quanh ao'], [.42, 'Mọc chân', 'Chân sau rồi chân trước dần mọc ra'], [.64, 'Ếch con', 'Đuôi ngắn dần, lên ngồi trên lá súng'], [.85, 'Ếch trưởng thành', 'Mỗi cột mốc là một chú ếch nhỏ ngồi quanh ao']],
    mosquito: [[0, 'Bè trứng', 'Trứng xếp thành bè nổi trên mặt nước'], [.25, 'Lăng quăng', 'Ấu trùng treo mình dưới mặt nước để thở'], [.5, 'Cung quăng', 'Nhộng cong như dấu phẩy, nổi lững lờ'], [.7, 'Vũ hoá', 'Muỗi đứng trên mặt nước chờ cánh khô'], [.85, 'Bay vo ve', 'Mỗi cột mốc là một chú muỗi bay cùng']],
    ladybug: [[0, 'Trứng vàng', 'Chùm trứng nhỏ dựng đứng trên lá'], [.25, 'Ấu trùng', 'Ấu trùng gai đen đốm cam bò tìm mồi'], [.5, 'Nhộng', 'Nhộng bám chặt trên mặt lá'], [.65, 'Bọ rùa non', 'Cánh vàng nhạt, chấm đen hiện dần'], [.85, 'Bọ rùa bay', 'Mỗi cột mốc là một chú bọ rùa nhỏ bay cùng']],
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
    const RL = window.StudyTReal, g = new T.Group(); root.add(g);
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
    g.add(new T.Mesh(cone, RL ? RL.skin(T, { color: 0x4f3f33, rough: 1, bump: .05, scale: 9, mott: .6, vc: false, extra: { side: T.DoubleSide } }) : new T.MeshStandardMaterial({ color: 0x4a3a2e, roughness: 1, flatShading: true, side: T.DoubleSide })));
    // đá nhỏ
    const rockM = RL ? RL.skin(T, { color: 0x7d776e, rough: .92, bump: .03, scale: 40, mott: .5, vc: false }) : new T.MeshStandardMaterial({ color: 0x8a8580, roughness: .9, flatShading: true });
    for (let i = 0; i < 7; i++) { const rq = .06 + rand() * .09, r = new T.Mesh(RL ? RL.rockGeo(T, i, 3) : new T.DodecahedronGeometry(1, 0), rockM); r.scale.setScalar(rq); const a = rand() * Math.PI * 2, d = .7 + rand() * 1.3; r.position.set(Math.cos(a) * d, .02, Math.sin(a) * d); r.scale.y *= .55; r.rotation.set(rand(), rand(), rand()); r.castShadow = r.receiveShadow = true; g.add(r); }
    // cỏ (lay theo gió trong shader)
    const blade = new T.PlaneGeometry(.03, .17, 1, 4); blade.translate(0, .085, 0);
    const bp = blade.attributes.position; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i); bp.setX(i, bp.getX(i) * (1 - y / .17)); bp.setZ(i, (y / .17) * (y / .17) * .04); }
    blade.computeVertexNormals();
    const gm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide });
    addWind(gm, uniforms, { h: 5.9, a: .05 });
    const N = 2200, grass = new T.InstancedMesh(blade, gm, N), m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color(), keep = [];
    for (let i = 0; i < N; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (R - .06); if (d < .42) { i--; continue; }
      p.set(Math.cos(a) * d, 0, Math.sin(a) * d); q.setFromEuler(new T.Euler((rand() - .5) * .3, rand() * Math.PI, (rand() - .5) * .3)); const k = .55 + rand() * .9; s.set(k, k * (.7 + rand() * .7), k);
      m.compose(p, q, s); grass.setMatrixAt(i, m); keep.push([d, m.clone()]); col.setHSL(.205 + rand() * .075, .42 + rand() * .2, .17 + rand() * .15); grass.setColorAt(i, col);
    }
    grass.receiveShadow = true; g.add(grass);
    const zero = new T.Matrix4().makeScale(0, 0, 0);
    g.userData.clear = r => { keep.forEach(([d, mm], i) => grass.setMatrixAt(i, d < r ? zero : mm)); grass.instanceMatrix.needsUpdate = true; };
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
        const lg = leafGeo(T, .095, .155), list = [], n = depth === MAX ? 54 : 26;
        for (let i = 0; i < n; i++) {
          const f = .15 + rand() * .85, at = curve.getPointAt(f).add(new T.Vector3(rand() - .5, rand() - .5, rand() - .5).multiplyScalar(.08)), tan = curve.getTangentAt(f);
          const out = new T.Vector3(rand() - .5, rand() * .7 + .2, rand() - .5).addScaledVector(tan, .6).normalize();
          const q = new T.Quaternion().setFromUnitVectors(up, out).multiply(new T.Quaternion().setFromAxisAngle(up, rand() * 6.28));
          const sc = .75 + rand() * .55, m = new T.Matrix4().compose(at, q, new T.Vector3(sc, sc, sc));
          const c = new T.Color().setHSL(.2 + rand() * .07, .3 + rand() * .2, .4 + rand() * .22);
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

  /* ================= v76: ẾCH · MUỖI · BỌ RÙA ================= */
  const P3 = (T, a) => new T.Vector3(a[0], a[1], a[2]);
  // gộp nhiều ống (chân, ngón…) thành một mesh cho nhẹ
  function tubesMesh(T, list, mat) {
    const geos = list.map(([pts, r0, r1]) => ({ geo: taperTube(T, pts.map(p => P3(T, p)), r0, r1, 10, 6).geo, matrix: new T.Matrix4() }));
    const m = new T.Mesh(mergeGeos(T, geos), mat); m.castShadow = true; return m;
  }
  function spotTex(T, base, spot, n, seed) {
    return canvasTex(T, 256, 128, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed); g.fillStyle = spot;
      for (let i = 0; i < n; i++) { g.globalAlpha = .45 + r() * .5; g.beginPath(); g.ellipse(r() * w, r() * h * .75, 4 + r() * 10, 3 + r() * 7, r() * 3, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    });
  }
  // ao nước dùng chung (ếch, muỗi): lòng ao, mặt nước trong, đá viền, lau sậy, gợn sóng
  function buildPond(T, root, rand, R) {
    const g = new T.Group(); root.add(g);
    const bed = new T.Mesh(new T.CircleGeometry(R + .05, 64), new T.MeshStandardMaterial({ color: 0x1c2b24, roughness: 1 }));
    bed.rotation.x = -Math.PI / 2; bed.position.y = .004; bed.receiveShadow = true; g.add(bed);
    const waterM = new T.MeshPhysicalMaterial({ color: 0x2c7f8f, roughness: .05, metalness: .1, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .66, depthWrite: false });
    const water = new T.Mesh(new T.CircleGeometry(R, 72), waterM); water.rotation.x = -Math.PI / 2; water.position.y = .03; water.renderOrder = 2; water.receiveShadow = true; g.add(water);
    const RL = window.StudyTReal, rockM = RL ? RL.skin(T, { color: 0x7f796f, rough: .9, bump: .03, scale: 40, mott: .5, vc: false }) : new T.MeshStandardMaterial({ color: 0x8d877f, roughness: .9, flatShading: true });
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + rand() * .12; const rq = .07 + rand() * .07, r = new T.Mesh(RL ? RL.rockGeo(T, i % 7, 3) : new T.DodecahedronGeometry(1, 0), rockM); r.scale.setScalar(rq); r.position.set(Math.cos(a) * (R + .04), .02, Math.sin(a) * (R + .04)); r.scale.y *= .5 + rand() * .3; r.rotation.set(rand(), rand(), rand()); r.castShadow = r.receiveShadow = true; g.add(r); }
    const reedM = new T.MeshStandardMaterial({ color: 0x6f9a45, roughness: .7 }), headM = new T.MeshStandardMaterial({ color: 0x5a3b22, roughness: .9 });
    for (let i = 0; i < 10; i++) {
      const a = (i < 5 ? 2.3 : 5.2) + rand() * 1.1, d = R + .14 + rand() * .22, h = .65 + rand() * .65, x = Math.cos(a) * d, z = Math.sin(a) * d;
      const st = taperTube(T, [new T.Vector3(x, 0, z), new T.Vector3(x + (rand() - .5) * .08, h * .5, z + (rand() - .5) * .08), new T.Vector3(x + (rand() - .5) * .18, h, z + (rand() - .5) * .18)], .015, .006, 8, 5);
      const m = new T.Mesh(st.geo, reedM); m.castShadow = true; g.add(m);
      if (i % 2 === 0) { const hd = new T.Mesh(new T.CapsuleGeometry(.026, .13, 4, 8), headM); hd.position.copy(st.curve.getPointAt(.8)); hd.castShadow = true; g.add(hd); }
    }
    const rips = Array.from({ length: 4 }, (_, i) => { const m = new T.Mesh(new T.RingGeometry(.92, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .033; m.renderOrder = 3; g.add(m); return { m, ph: i / 4, c: -1 }; });
    return {
      y: .03, R,
      update(t, spots) {
        rips.forEach((r, i) => {
          const u = t * .32 + r.ph, cyc = Math.floor(u), k = u - cyc;
          if (cyc !== r.c) { r.c = cyc; const s = spots[i % Math.max(1, spots.length)] || [(rand() - .5) * R, (rand() - .5) * R]; let x = s[0], z = s[1]; const d = Math.hypot(x, z); if (d > R * .85) { x *= R * .85 / d; z *= R * .85 / d; } r.m.position.x = x; r.m.position.z = z; }
          const sc = .03 + k * .32; r.m.scale.set(sc, sc, sc); r.m.material.opacity = (1 - k) * .3;
        });
      }
    };
  }

  /* ---------------- ẾCH ---------------- */
  function buildFrogModel(T, tint, light) {
    const f = new T.Group(), body = new T.Group(); f.add(body);
    const skin = new T.MeshPhysicalMaterial({ map: spotTex(T, '#ffffff', '#24401a', 24, 5), color: tint || 0x5aa83c, roughness: .36, clearcoat: .8, clearcoatRoughness: .25 });
    const belly = new T.MeshStandardMaterial({ color: 0xeae4b8, roughness: .6 });
    const dark = new T.MeshStandardMaterial({ color: 0x0d0d0d, roughness: .25 });
    const S = (r, m, sc, p) => { const o = new T.Mesh(new T.SphereGeometry(r, light ? 18 : 28, light ? 12 : 20), m); o.scale.set(...sc); o.position.set(...p); o.castShadow = !light; body.add(o); return o; };
    const trunk = S(.2, skin, [1, .62, 1.22], [0, .15, -.02]); trunk.rotation.x = -.28;
    const tum = S(.185, belly, [.94, .5, 1.1], [0, .12, 0]); tum.rotation.x = -.28;
    const head = S(.16, skin, [1.12, .62, 1], [0, .22, .2]);
    const throat = S(.1, belly, [1.1, .55, .9], [0, .15, .25]);
    const eyes = [];
    [-1, 1].forEach(s => {
      eyes.push(S(.058, skin, [1, .9, 1], [s * .09, .29, .22]));
      eyes.push(S(.05, new T.MeshPhysicalMaterial({ color: 0xc99a1e, roughness: .1, clearcoat: 1 }), [1, 1, 1], [s * .1, .3, .245]));
      const pu = S(.028, dark, [1.4, .62, .55], [s * .118, .303, .284]); eyes.push(pu);
    });
    const mg = new T.TorusGeometry(.158, .0055, 6, 32, Math.PI * .9); mg.rotateZ(.05 * Math.PI);
    const mouth = new T.Mesh(mg, dark); mouth.rotation.x = Math.PI / 2; mouth.scale.set(1.1, 1, 1); mouth.position.set(0, .205, .2); body.add(mouth);
    const back = [], front = [];
    [-1, 1].forEach(s => {
      const hip = new T.Group(); hip.position.set(s * .14, .12, -.14); body.add(hip);
      const toes = [-.5, 0, .5].map(a => [[[s * .2, -.11, -.1], [s * (.22 + Math.sin(a) * .03), -.115, -.02], [s * (.25 + Math.sin(a) * .09), -.118, .07 + Math.cos(a) * .02]], .015, .008]);
      hip.add(tubesMesh(T, [[[[0, 0, 0], [s * .1, -.02, .1], [s * .17, -.05, .14]], .062, .045], [[[s * .17, -.05, .14], [s * .2, -.08, .02], [s * .2, -.11, -.1]], .043, .024], ...toes], skin));
      back.push(hip);
      const sh = new T.Group(); sh.position.set(s * .1, .12, .16); body.add(sh);
      sh.add(tubesMesh(T, [[[[0, 0, 0], [s * .06, -.06, .04], [s * .08, -.11, .08]], .032, .02], ...[-.5, 0, .5].map(a => [[[s * .08, -.11, .08], [s * (.09 + a * .05), -.117, .1], [s * (.1 + a * .07), -.118, .13 + Math.cos(a) * .015]], .011, .006])], skin));
      front.push(sh);
    });
    // đuôi nòng nọc: vây mỏng uốn lượn
    const tail = new T.Group(); tail.position.set(0, .14, -.2); body.add(tail);
    const fin = new T.PlaneGeometry(.62, .18, 16, 1); fin.translate(.31, 0, 0); fin.rotateY(Math.PI / 2);
    { const p = fin.attributes.position; for (let i = 0; i < p.count; i++) { const z = -p.getZ(i) / .62; p.setY(i, p.getY(i) * (1 - z * .55) * Math.sin(Math.min(1, (1 - z) * 4 + .2) * Math.PI / 2)); } }
    const finBase = Float32Array.from(fin.attributes.position.array);
    const finM = new T.MeshPhysicalMaterial({ color: 0x3b3426, roughness: .3, transparent: true, opacity: .82, side: T.DoubleSide, clearcoat: .6 });
    const finMesh = new T.Mesh(fin, finM); tail.add(finMesh);
    const green = new T.Color(tint || 0x5aa83c), brown = new T.Color(0x3a3527);
    let lastT = -1;
    return {
      group: f, skin,
      pose(o) {
        // o.tad: 0 = ếch, 1 = nòng nọc · o.lb/o.lf: chân sau/trước · o.tail · o.jump · o.breath · o.t
        const tad = o.tad || 0;
        skin.color.copy(green).lerp(brown, tad);
        trunk.scale.set(lerp(1, 1.1, tad), lerp(.62, .82, tad), lerp(1.22, 1.08, tad));
        head.scale.set(lerp(1.12, 1.18, tad), lerp(.62, .78, tad), 1);
        eyes.forEach(e => { e.visible = tad < .85; });
        mouth.visible = tad < .5;
        back.forEach(h => h.scale.setScalar(Math.max(.001, o.lb)));
        front.forEach(h => h.scale.setScalar(Math.max(.001, o.lf)));
        const j = o.jump || 0;
        back.forEach(h => { h.rotation.x = -j * 1.15; });
        front.forEach(h => { h.rotation.x = j * .7; });
        body.rotation.x = -j * .35;
        throat.scale.set(1.1, .55 * (1 + (o.breath || 0) * .55), .9 * (1 + (o.breath || 0) * .2));
        tail.visible = o.tail > .02; tail.scale.setScalar(Math.max(.001, o.tail));
        if (tail.visible && Math.abs(o.t - lastT) > .01) {
          lastT = o.t; const p = fin.attributes.position, amp = o.wiggle == null ? .06 : o.wiggle;
          for (let i = 0; i < p.count; i++) { const z = -finBase[i * 3 + 2]; p.setX(i, Math.sin(z * 11 - o.t * 13) * amp * z * 1.6); }
          p.needsUpdate = true;
        }
      }
    };
  }
  function buildFrogScene(T, root, uniforms, rand) {
    const pond = buildPond(T, root, rand, 1.25);
    const padM = new T.MeshStandardMaterial({ color: 0x3f8f3a, roughness: .55, side: T.DoubleSide });
    const pad = (x, z, r, rot) => { const m = new T.Mesh(new T.CircleGeometry(r, 40, rot, Math.PI * 2 - .35), padM); m.rotation.x = -Math.PI / 2; m.position.set(x, pond.y + .004, z); m.receiveShadow = true; m.renderOrder = 4; root.add(m); };
    pad(.15, .1, .42, .4); pad(-.62, -.45, .24, 2); pad(.72, -.55, .18, 4); pad(-.55, .66, .2, 1);
    const pet = leafGeo(T, .11, .2), list = [];
    for (let i = 0; i < 12; i++) { const q = new T.Quaternion().setFromEuler(new T.Euler(i % 2 ? .45 : .95, i / 12 * Math.PI * 2 + (i % 2) * .3, 0, 'YXZ')); list.push({ geo: pet, matrix: new T.Matrix4().compose(new T.Vector3(-.62, pond.y + .015, -.45), q, new T.Vector3(1, 1, 1)), color: new T.Color().setHSL(.94, .72, i % 2 ? .74 : .64) }); }
    const lotus = new T.Mesh(mergeGeos(T, list), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .5 })); lotus.castShadow = true; root.add(lotus);
    const core = new T.Mesh(new T.CylinderGeometry(.035, .03, .03, 16), new T.MeshStandardMaterial({ color: 0xf3c63b, roughness: .6 })); core.position.set(-.62, pond.y + .04, -.45); root.add(core);
    // trứng ếch: chùm hạt trong veo, nhân đen
    const eggs = new T.Group(); eggs.position.set(-.2, pond.y, .5); root.add(eggs);
    const eggM = new T.MeshPhysicalMaterial({ color: 0xe6f2ea, roughness: .05, transparent: true, opacity: .55, clearcoat: 1, depthWrite: false });
    const dotM = new T.MeshStandardMaterial({ color: 0x14110d, roughness: .5 });
    const eggGeo = new T.SphereGeometry(.032, 14, 10), dotGeo = new T.SphereGeometry(.011, 8, 6), eggList = [];
    for (let i = 0; i < 70; i++) { const a = rand() * 6.28, d = Math.sqrt(rand()) * .26; const e = new T.Mesh(eggGeo, eggM), dt = new T.Mesh(dotGeo, dotM); e.position.set(Math.cos(a) * d, (rand() - .5) * .03, Math.sin(a) * d * .7); dt.position.copy(e.position); e.renderOrder = 5; eggs.add(e, dt); eggList.push([e, dt]); }
    const frog = buildFrogModel(T); root.add(frog.group);
    const kids = [0x6cb84a, 0x8fbf3a, 0x4c9a5a, 0xa8b83a].flatMap((c, i) => [c, c, c]).map((c, i) => { const m = buildFrogModel(T, c, true); m.group.visible = false; root.add(m.group); const a = i * .53 + .4, r = 1.6 + (i % 3) * .17; m.group.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.group.lookAt(0, 0, 0); m.group.scale.setScalar(.42 + (i % 3) * .05); return { m, ph: i * 1.9 }; });
    const padTop = new T.Vector3(.15, pond.y + .006, .1);
    const hops = [padTop, new T.Vector3(1.62, 0, .45), padTop, new T.Vector3(-.5, 0, -1.58), padTop, new T.Vector3(-1.2, 0, 1.08)];
    const pos = new T.Vector3(), look = new T.Vector3();
    return {
      height: () => 1,
      update(g, t, extrasN) {
        const hatch = smooth((g - .17) / .06);
        eggs.visible = hatch < .99; eggM.opacity = .55 * (1 - hatch);
        eggList.forEach(([e, d], i) => { const k = clamp(hatch * 1.8 - (i % 7) * .1); e.scale.setScalar(1 - k * .5); d.visible = k < .4; });
        frog.group.visible = g >= .18;
        const tad = 1 - smooth((g - .4) / .28), sc = lerp(.42, 1, smooth((g - .2) / .62)) * .82;
        frog.group.scale.setScalar(sc);
        const o = { tad, lb: smooth((g - .42) / .1), lf: smooth((g - .52) / .1), tail: 1 - smooth((g - .6) / .22), t, breath: 0, jump: 0 };
        const spots = [[eggs.position.x, eggs.position.z]];
        if (g < .64) {
          const a = t * .42, r = .66 + Math.sin(t * .3) * .12;
          pos.set(Math.cos(a) * r, pond.y - .115 * sc, Math.sin(a) * r * .85); look.set(Math.cos(a + .08) * r, pos.y, Math.sin(a + .08) * r * .85);
          frog.group.position.copy(pos); frog.group.lookAt(look); o.wiggle = .07;
          spots.unshift([pos.x, pos.z], [pos.x * .9, pos.z * .9]);
        } else if (g < .86 || reduced()) {
          frog.group.position.copy(padTop); frog.group.rotation.set(0, Math.sin(t * .2) * .7 + .6, 0);
          o.breath = Math.max(0, Math.sin(t * 2.4)) ** 3; o.wiggle = .03;
        } else {
          const per = 6.5, i = Math.floor(t / per), u = (t % per) / per, a = hops[i % hops.length], b = hops[(i + 1) % hops.length];
          const s = smooth(u / .11);
          pos.copy(a).lerp(b, s); pos.y += Math.sin(Math.PI * s) * .38;
          frog.group.position.copy(pos);
          if (u < .11) { look.copy(b); look.y = pos.y; frog.group.lookAt(look); }
          o.jump = u < .11 ? Math.sin(Math.PI * s) : 0; o.breath = u > .2 ? Math.max(0, Math.sin(t * 2.4)) ** 3 : 0;
        }
        frog.pose(o);
        kids.forEach((k, i) => {
          const on = g >= .86 && i < extrasN; k.m.group.visible = on; if (!on) return;
          const hop = reduced() ? 0 : Math.max(0, Math.sin(t * 1.1 + k.ph)) ** 10;
          k.m.group.position.y = hop * .14;
          k.m.pose({ tad: 0, lb: 1, lf: 1, tail: 0, t, jump: hop, breath: Math.max(0, Math.sin(t * 2.2 + k.ph)) ** 3 });
        });
        pond.update(t, spots);
      },
      focus(g) { const m = smooth((g - .3) / .4), k = smooth((g - .84) / .1); return { y: lerp(lerp(.05, .14, m), .2, k), dist: lerp(lerp(2.3, 3.1, m), 5.8, k) }; }
    };
  }

  /* ---------------- MUỖI ---------------- */
  function buildMosquitoModel(T, tint, light) {
    const q = new T.Group();
    const dark = new T.MeshStandardMaterial({ color: tint || 0x221c19, roughness: .45 });
    const white = new T.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .5 });
    const seg = light ? 12 : 20;
    const thorax = new T.Mesh(new T.SphereGeometry(.07, seg, seg * .8), dark); thorax.scale.set(.9, 1, 1.25); thorax.castShadow = !light; q.add(thorax);
    [-1, 1].forEach(s => { const w = new T.Mesh(new T.SphereGeometry(.009, 8, 6), white); w.scale.set(1, .5, 4); w.position.set(s * .022, .066, .0); q.add(w); });
    const head = new T.Mesh(new T.SphereGeometry(.036, seg, seg * .8), dark); head.position.set(0, -.005, .095); q.add(head);
    const eyeM = new T.MeshPhysicalMaterial({ color: 0x2a0c0c, roughness: .15, clearcoat: 1 });
    [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.026, 12, 10), eyeM); e.position.set(s * .022, .002, .1); q.add(e); });
    const stripe = canvasTex(T, 16, 128, (g, w, h) => { g.fillStyle = '#1d1815'; g.fillRect(0, 0, w, h); g.fillStyle = '#ece8de'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 2, w, 4); });
    const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push(new T.Vector2(Math.sin(Math.PI * Math.pow(t, .7)) * .042 + .004, t * .36)); }
    const abd = new T.Mesh(new T.LatheGeometry(prof, 14), new T.MeshStandardMaterial({ map: stripe, roughness: .5 })); abd.rotation.x = -Math.PI / 2 - .14; abd.position.set(0, .005, -.065); abd.castShadow = !light; q.add(abd);
    const leg = [];
    [-1, 1].forEach(s => [0, 1, 2].forEach(i => {
      const z = .03 - i * .035;
      if (i < 2) leg.push([[[s * .03, -.04, z], [s * .15, .06, z + (i ? -.04 : .07)], [s * .3, -.22, z + (i ? -.16 : .2)]], .007, .003]);
      else leg.push([[[s * .03, -.04, z], [s * .12, .02, z - .12], [s * .2, .06, z - .4]], .007, .003]);
    }));
    leg.push([[[0, -.02, .12], [0, -.06, .22], [0, -.1, .33]], .006, .003]);           // vòi
    [-1, 1].forEach(s => leg.push([[[s * .01, .015, .125], [s * .04, .07, .2], [s * .07, .1, .27]], .004, .002])); // râu
    q.add(tubesMesh(T, leg, dark));
    [-1, 1].forEach(s => [0, 1].forEach(i => { const k = new T.Mesh(new T.SphereGeometry(.009, 6, 5), white); k.position.set(s * (i ? .15 : .15), .06, i ? -.045 : .1); q.add(k); }));
    const ws = new T.Shape(); ws.absellipse(0, .17, .045, .17, 0, Math.PI * 2);
    const wg = new T.ShapeGeometry(ws, 20); wg.rotateX(-Math.PI / 2);
    const wm = new T.MeshPhysicalMaterial({ color: 0xdfe8f0, transparent: true, opacity: .34, roughness: .2, iridescence: 1, iridescenceIOR: 1.35, side: T.DoubleSide, depthWrite: false });
    const wings = [-1, 1].map(s => { const flap = new T.Group(); flap.position.set(s * .03, .06, .03); const spread = new T.Group(); flap.add(spread); const m = new T.Mesh(wg, wm); spread.add(m); q.add(flap); return { flap, spread, s, m }; });
    return {
      group: q,
      pose(flap, open, size) { wings.forEach(w => { w.flap.rotation.z = w.s * flap; w.spread.rotation.y = w.s * -open; w.m.scale.setScalar(size == null ? 1 : size); }); }
    };
  }
  function buildMosquitoScene(T, root, uniforms, rand) {
    const pond = buildPond(T, root, rand, 1.2);
    const padM = new T.MeshStandardMaterial({ color: 0x4a8f3e, roughness: .6, side: T.DoubleSide });
    [[.75, -.5, .22, 1], [-.7, .55, .18, 3]].forEach(([x, z, r, rot]) => { const m = new T.Mesh(new T.CircleGeometry(r, 36, rot, Math.PI * 2 - .4), padM); m.rotation.x = -Math.PI / 2; m.position.set(x, pond.y + .004, z); m.renderOrder = 4; root.add(m); });
    // bè trứng
    const raft = new T.InstancedMesh(new T.CylinderGeometry(.009, .006, .05, 6), new T.MeshStandardMaterial({ color: 0x3a2d22, roughness: .6 }), 96);
    { const m = new T.Matrix4(); let n = 0; for (let x = -6; x <= 6; x++) for (let z = -4; z <= 4; z++) { if (n >= 96 || (x * x) / 40 + (z * z) / 17 > 1) continue; m.makeTranslation(x * .019, pond.y + .012, z * .019); raft.setMatrixAt(n++, m); } raft.count = n; }
    raft.position.set(.1, 0, .2); root.add(raft);
    // lăng quăng: thân đốt treo dưới mặt nước, ống thở chạm mặt nước
    const larva = new T.Group(); root.add(larva);
    const lm = new T.MeshPhysicalMaterial({ color: 0x8a7a5c, roughness: .5, transparent: true, opacity: .93, clearcoat: .4 });
    const lsegs = [];
    const lhead = new T.Mesh(new T.SphereGeometry(.03, 14, 10), lm); lhead.position.z = .06; larva.add(lhead);
    const lth = new T.Mesh(new T.SphereGeometry(.048, 16, 12), lm); lth.scale.set(1.1, .85, 1); larva.add(lth);
    for (let i = 0; i < 8; i++) { const s = new T.Mesh(new T.SphereGeometry(.03 - i * .0016, 12, 8), lm); s.scale.z = 1.25; s.position.z = -.07 - i * .042; larva.add(s); lsegs.push(s); }
    const siphon = new T.Mesh(new T.CylinderGeometry(.008, .012, .1, 8), lm); siphon.position.set(0, .04, -.4); siphon.rotation.x = .9; larva.add(siphon); lsegs.push(siphon);
    const brushM = new T.MeshStandardMaterial({ color: 0x9a8c74 });
    [-1, 1].forEach(s => { const b = new T.Mesh(new T.ConeGeometry(.012, .05, 6), brushM); b.position.set(s * .02, 0, .1); b.rotation.x = Math.PI / 2; larva.add(b); });
    larva.scale.setScalar(1.25);
    // cung quăng: hình dấu phẩy
    const pupa = new T.Group(); root.add(pupa);
    const pm = new T.MeshPhysicalMaterial({ color: 0x3b3027, roughness: .35, clearcoat: .7, transparent: true, opacity: 1 });
    const pball = new T.Mesh(new T.SphereGeometry(.075, 24, 18), pm); pball.scale.set(.9, 1, 1.05); pball.castShadow = true; pupa.add(pball);
    const curl = []; for (let i = 0; i <= 10; i++) { const a = -.2 - i / 10 * 3.6; curl.push(new T.Vector3(0, Math.sin(a) * .1 - .01, Math.cos(a) * .1 - .02 - i * .004)); }
    const pt = taperTube(T, curl, .04, .012, 24, 8); const ptail = new T.Mesh(pt.geo, pm); ptail.castShadow = true; pupa.add(ptail);
    [-1, 1].forEach(s => { const tr = new T.Mesh(new T.ConeGeometry(.012, .05, 8, 1, true), pm); tr.position.set(s * .03, .085, .02); tr.rotation.z = -s * .3; pupa.add(tr); });
    pupa.scale.setScalar(1.3);
    const mos = buildMosquitoModel(T); root.add(mos.group); mos.group.scale.setScalar(1.25);
    const swarm = Array.from({ length: 12 }, (_, i) => { const m = buildMosquitoModel(T, [0x221c19, 0x3a2a22, 0x2a2630][i % 3], true); m.group.scale.setScalar(.55 + (i % 3) * .08); m.group.visible = false; root.add(m.group); return { m, ph: i * 1.7 + rand() * 2, sp: .8 + rand() * .5 }; });
    const ap = new T.Vector3(.15, pond.y, .15), tmp = new T.Vector3(), nx = new T.Vector3();
    const flight = (t, ph, r, out) => out.set(Math.sin(t * .5 + ph) * 1.3 * r + Math.sin(t * 3.1 + ph) * .05, 1.05 + Math.sin(t * .9 + ph * 2) * .3 + Math.sin(t * 4.3 + ph) * .04, Math.sin(t * 1 + ph * 1.3) * .9 * r + Math.cos(t * 2.7 + ph) * .05);
    return {
      height: () => 1.4,
      update(g, t, extrasN) {
        const hatch = smooth((g - .22) / .05), toPupa = smooth((g - .48) / .04), emerge = smooth((g - .68) / .06), fly = smooth((g - .85) / .04);
        raft.visible = hatch < .98; raft.scale.setScalar(1 - hatch * .3);
        larva.visible = g >= .22 && toPupa < .5;
        if (larva.visible) {
          const wig = reduced() ? 0 : (Math.sin(t * .7) > .55 ? 1 : .18);
          const dive = Math.max(0, Math.sin(t * .45)) ** 6 * .25;
          larva.position.set(Math.sin(t * .2) * .3, pond.y - .015 - dive, Math.cos(t * .17) * .25);
          larva.rotation.set(.45 + dive, t * .1, 0);
          larva.scale.setScalar(lerp(1, 1.8, smooth((g - .22) / .25)));
          lsegs.forEach((s, i) => { s.position.x = Math.sin(t * 9 - i * .8) * .025 * wig * (i / 8); });
        }
        pupa.visible = toPupa >= .5 && g < .85 + .02;
        if (pupa.visible) {
          const bob = Math.sin(t * 1.2) * .006, tumble = reduced() ? 0 : Math.max(0, Math.sin(t * .35)) ** 12 * 2.4;
          pupa.position.set(ap.x, pond.y - .04 + bob, ap.z); pupa.rotation.set(tumble, t * .05, 0);
          pm.opacity = lerp(1, .45, emerge); pm.color.setRGB(lerp(.23, .72, emerge), lerp(.19, .7, emerge), lerp(.15, .6, emerge));
          if (emerge > 0) pupa.rotation.x = 0;
        }
        mos.group.visible = g >= .68;
        if (g < .85 || fly < .02) {
          tmp.copy(ap); tmp.y = pond.y + lerp(.05, .26, emerge); mos.group.position.copy(tmp); mos.group.rotation.set(0, .6 + Math.sin(t * .2) * .2, 0);
          mos.pose(.25 + Math.sin(t * 2) * .05 * emerge, .15, lerp(.35, 1, smooth((g - .72) / .1)));
        } else {
          flight(t, 0, 1, tmp); flight(t + .04, 0, 1, nx);
          if (fly < 1) tmp.lerp(new T.Vector3(ap.x, pond.y + .26, ap.z), 1 - fly);
          mos.group.position.copy(tmp); mos.group.lookAt(nx); mos.group.rotateX(-.25);
          mos.pose(reduced() ? .6 : .2 + Math.sin(t * 95) * .9, .9, 1);
        }
        swarm.forEach((e, i) => {
          const on = fly > .5 && i < extrasN; e.m.group.visible = on; if (!on) return;
          const tt = t * e.sp; flight(tt, e.ph, .7 + (i % 3) * .12, tmp); flight(tt + .04, e.ph, .7 + (i % 3) * .12, nx); tmp.y += (i % 4) * .1 - .05; nx.y += (i % 4) * .1 - .05;
          e.m.group.position.copy(tmp); e.m.group.lookAt(nx); e.m.pose(reduced() ? .6 : .2 + Math.sin(t * 90 + i) * .9, .9, 1);
        });
        const spots = [[ap.x, ap.z]]; if (larva.visible) spots.unshift([larva.position.x, larva.position.z]);
        pond.update(t, spots);
      },
      focus(g) { const m = smooth((g - .3) / .4), k = smooth((g - .84) / .1); return { y: lerp(lerp(.03, .12, m), 1.0, k), dist: lerp(lerp(1.8, 2.3, m), 5.2, k) }; }
    };
  }

  /* ---------------- BỌ RÙA ---------------- */
  function buildLadybugModel(T, tint, light) {
    const b = new T.Group();
    const black = new T.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .32 });
    const white = new T.MeshStandardMaterial({ color: 0xf2efe6, roughness: .5 });
    const shellM = new T.MeshPhysicalMaterial({ color: tint || 0xd8261a, roughness: .16, clearcoat: 1, clearcoatRoughness: .06 });
    const spotT = canvasTex(T, 256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#0b0b0b'; [[.5, .4, 20], [.27, .74, 17], [.75, .72, 16], [.06, .16, 18]].forEach(([u, v, r]) => { g.beginPath(); g.ellipse(u * w, v * h, r * 1.2, r, 0, 0, 7); g.fill(); }); });
    const spotM = new T.MeshStandardMaterial({ map: spotT, transparent: true, opacity: 1, roughness: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const seg = light ? 16 : 28;
    const under = new T.Mesh(new T.SphereGeometry(.13, seg, 12), black); under.scale.set(1, .35, 1.15); under.position.y = .05; under.castShadow = !light; b.add(under);
    const halves = [-1, 1].map(s => {
      const geo = new T.SphereGeometry(.16, seg, 12, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2);
      const pivot = new T.Group(); pivot.position.set(0, .1, .1); b.add(pivot);
      const holder = new T.Group(); holder.position.set(0, -.05, -.1); holder.scale.set(1, .72, 1.2); pivot.add(holder);
      const shell = new T.Mesh(geo, shellM); shell.castShadow = !light; holder.add(shell);
      const spots = new T.Mesh(geo, spotM); spots.scale.setScalar(1.004); spots.renderOrder = 6; holder.add(spots);
      return { pivot, s };
    });
    const pron = new T.Mesh(new T.SphereGeometry(.085, seg, 12), black); pron.scale.set(1.3, .62, .75); pron.position.set(0, .07, .17); b.add(pron);
    [-1, 1].forEach(s => { const w = new T.Mesh(new T.SphereGeometry(.03, 10, 8), white); w.scale.set(1, .55, .8); w.position.set(s * .078, .075, .19); b.add(w); });
    const head = new T.Mesh(new T.SphereGeometry(.05, seg, 10), black); head.scale.set(1.2, .72, .8); head.position.set(0, .05, .235); b.add(head);
    [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.011, 8, 6), white); e.position.set(s * .036, .062, .262); b.add(e); });
    const legs = [];
    [-1, 1].forEach(s => [.1, .02, -.07].forEach((z, i) => legs.push([[[s * .06, .04, z], [s * .14, .055, z + (1 - i) * .04], [s * .18, .004, z + (1 - i) * .08]], .011, .006])));
    [-1, 1].forEach(s => legs.push([[[s * .03, .06, .26], [s * .055, .085, .3], [s * .075, .08, .335]], .006, .009]));
    b.add(tubesMesh(T, legs, black));
    const ws = new T.Shape(); ws.absellipse(0, .17, .07, .17, 0, Math.PI * 2);
    const wg = new T.ShapeGeometry(ws, 20); wg.rotateX(-Math.PI / 2);
    const wm = new T.MeshPhysicalMaterial({ color: 0x8a6a4a, transparent: true, opacity: .45, roughness: .3, side: T.DoubleSide, depthWrite: false, iridescence: .6 });
    const wings = [-1, 1].map(s => { const flap = new T.Group(); flap.position.set(s * .04, .11, .06); const spread = new T.Group(); flap.add(spread); spread.add(new T.Mesh(wg, wm)); b.add(flap); return { flap, spread, s }; });
    const red = new T.Color(tint || 0xd8261a), pale = new T.Color(0xf0dc98);
    return {
      group: b,
      pose(open, flap, ripe) {
        halves.forEach(h => h.pivot.rotation.set(-.55 * open, h.s * .3 * open, h.s * .75 * open));
        wings.forEach(w => { w.flap.visible = open > .3; w.flap.rotation.z = w.s * flap; w.spread.rotation.y = w.s * -lerp(.1, 1.15, open); });
        shellM.color.copy(pale).lerp(red, ripe); spotM.opacity = smooth((ripe - .25) / .6);
      }
    };
  }
  function buildLadybugScene(T, root, uniforms, rand, mats) {
    // lá lớn nằm ngang làm "sân khấu"
    const L = 1.5, W = .55, Y0 = .85, Z0 = -.65;
    const arch = z => .04 * Math.sin(clamp((z - Z0) / L) * Math.PI) - .1 * Math.pow(clamp((z - Z0) / L), 2.2);
    const leafY = (x, z) => Y0 + arch(z) - 1.1 * x * x;
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(W * .95, L * .15, W * .75, L * .8, 0, L); sh.bezierCurveTo(-W * .75, L * .8, -W * .95, L * .15, 0, 0);
    const lg = new T.ShapeGeometry(sh, 28); lg.rotateX(Math.PI / 2);
    { const p = lg.attributes.position, uv = lg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + Z0; uv.setXY(i, x / W * .5 + .5, (z - Z0) / L); p.setXYZ(i, x, leafY(x, z), z); } lg.computeVertexNormals(); }
    const veinT = canvasTex(T, 256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#4f8a2e'); gr.addColorStop(.5, '#6aa63c'); gr.addColorStop(1, '#4f8a2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(210,240,160,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.lineWidth = 2.4; for (let i = 1; i < 9; i++) { const y = i * h / 9.5; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(w / 2, h - y); g.quadraticCurveTo(w / 2 + s * w * .2, h - y - 30, w / 2 + s * w * .45, h - y - 70); g.stroke(); }); } });
    const leaf = new T.Mesh(lg, new T.MeshStandardMaterial({ map: veinT, roughness: .6, side: T.DoubleSide })); leaf.castShadow = leaf.receiveShadow = true; root.add(leaf);
    const stem = taperTube(T, [new T.Vector3(.05, 0, -.95), new T.Vector3(.02, .45, -.85), new T.Vector3(0, Y0 - .03, Z0 - .02)], .035, .018, 16, 8);
    const sm = new T.Mesh(stem.geo, new T.MeshStandardMaterial({ color: 0x5d8c36, roughness: .7 })); sm.castShadow = true; root.add(sm);
    // vài lá phụ + cây thứ hai
    const lf = leafGeo(T, .5, .9), list = [];
    [[.25, 1.3], [.5, 3.6], [.7, 5.2]].forEach(([f, a]) => { const at = stem.curve.getPointAt(f); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a), .6, Math.sin(a)).normalize()); list.push({ geo: lf, matrix: new T.Matrix4().compose(at, q, new T.Vector3(.5, .5, .5)), color: new T.Color().setHSL(.27, .5, .4 + rand() * .08) }); });
    const st2 = taperTube(T, [new T.Vector3(1.1, 0, .6), new T.Vector3(1.05, .4, .55), new T.Vector3(1.15, .75, .5)], .025, .012, 10, 6); const s2 = new T.Mesh(st2.geo, sm.material); s2.castShadow = true; root.add(s2);
    for (let i = 0; i < 6; i++) { const at = st2.curve.getPointAt(.3 + i * .12); const a = i * 2.3; const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a), .55, Math.sin(a)).normalize()); list.push({ geo: lf, matrix: new T.Matrix4().compose(at, q, new T.Vector3(.4, .4, .4)), color: new T.Color().setHSL(.26, .48, .38 + rand() * .1) }); }
    const lm = new T.Mesh(mergeGeos(T, list), mats.leaf); lm.castShadow = true; root.add(lm);
    // rệp xanh trên thân (mồi của bọ rùa)
    const aphM = new T.MeshStandardMaterial({ color: 0x9bd35a, roughness: .5 });
    for (let i = 0; i < 9; i++) { const at = st2.curve.getPointAt(.35 + rand() * .55); const a = rand() * 6.28; const ap = new T.Mesh(new T.SphereGeometry(.016, 8, 6), aphM); ap.scale.z = 1.4; ap.position.set(at.x + Math.cos(a) * .026, at.y, at.z + Math.sin(a) * .026); root.add(ap); }
    const on = (x, z, out) => out.set(x, leafY(x, z), z);
    // trứng vàng dựng đứng
    const eggs = new T.Group(); root.add(eggs);
    const eggM = new T.MeshPhysicalMaterial({ color: 0xf6c83a, roughness: .25, clearcoat: .8 });
    for (let i = 0; i < 18; i++) { const a = rand() * 6.28, d = Math.sqrt(rand()) * .07, x = .05 + Math.cos(a) * d, z = .15 + Math.sin(a) * d; const e = new T.Mesh(new T.CapsuleGeometry(.012, .028, 4, 8), eggM); e.position.set(x, leafY(x, z) + .026, z); e.rotation.set((rand() - .5) * .2, 0, (rand() - .5) * .2); e.castShadow = true; eggs.add(e); }
    // ấu trùng: đốt đen xám, đốm cam, gai
    const larva = new T.Group(); root.add(larva);
    const lbm = new T.MeshStandardMaterial({ color: 0x23262e, roughness: .55 }), orm = new T.MeshStandardMaterial({ color: 0xf07a1a, roughness: .5 });
    const lsegs = [];
    for (let i = 0; i < 10; i++) { const r = i < 1 ? .028 : .04 - Math.abs(i - 3) * .0035; const s = new T.Mesh(new T.SphereGeometry(Math.max(.014, r), 12, 8), lbm); s.scale.set(1.2, .7, 1); s.position.set(0, .03, .2 - i * .045); s.castShadow = true; larva.add(s); lsegs.push(s);
      if (i === 3 || i === 6) [-1, 1].forEach(sd => { const o = new T.Mesh(new T.SphereGeometry(.013, 8, 6), orm); o.position.set(sd * .028, .02, 0); s.add(o); });
      if (i > 0 && i < 9) [-1, 1].forEach(sd => { const c = new T.Mesh(new T.ConeGeometry(.007, .025, 5), lbm); c.position.set(sd * .03, .02, 0); c.rotation.z = -sd * .8; s.add(c); }); }
    larva.add(tubesMesh(T, [-1, 1].flatMap(sd => [.15, .11, .07].map(z => [[[sd * .02, .02, z], [sd * .06, .03, z + .01], [sd * .075, 0, z + .02]], .006, .004])), lbm));
    // nhộng
    const pupa = new T.Group(); root.add(pupa);
    const pT = canvasTex(T, 128, 64, (g, w, h) => { g.fillStyle = '#e8862a'; g.fillRect(0, 0, w, h); g.fillStyle = '#20120a'; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse((i * 37) % w, 14 + (i % 3) * 14, 7, 4, 0, 0, 7); g.fill(); } });
    const pd = new T.Mesh(new T.SphereGeometry(.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ map: pT, roughness: .4, clearcoat: .5 })); pd.scale.set(1, .8, 1.35); pd.castShadow = true; pupa.add(pd);
    const bug = buildLadybugModel(T); root.add(bug.group);
    const tints = [0xd8261a, 0xe8501a, 0xc71f2d, 0xf0a020];
    const kids = Array.from({ length: 12 }, (_, i) => { const m = buildLadybugModel(T, tints[i % tints.length], true); m.group.scale.setScalar(.45 + (i % 3) * .05); m.group.visible = false; root.add(m.group); return { m, ph: i * 1.7 + rand() * 3, sp: .6 + rand() * .4 }; });
    const tmp = new T.Vector3(), nx = new T.Vector3(), tip = new T.Vector3(); on(0, .7, tip);
    const path = (t, r, out) => { const a = t * .55; return on(Math.sin(a) * .16 * r, .1 + Math.sin(a * 2) * .35 * r, out); };
    const flight = (t, ph, r, out) => out.set(Math.sin(t * .4 + ph) * 1.5 * r, 1.25 + Math.sin(t * .8 + ph * 2) * .35, Math.sin(t * .55 + ph * 1.3) * 1.2 * r);
    const face = (grp, p, n) => { grp.position.copy(p); grp.lookAt(n); };
    return {
      height: () => 1.2,
      update(g, t, extrasN) {
        const hatch = smooth((g - .22) / .05);
        eggs.visible = hatch < .98; eggs.scale.setScalar(1 - hatch * .4); eggs.position.y = -hatch * .02;
        larva.visible = g >= .23 && g < .5;
        if (larva.visible) {
          const sc = lerp(.35, 1, smooth((g - .23) / .22)); larva.scale.setScalar(sc);
          const tt = reduced() ? 0 : t * .5; path(tt, 1, tmp); path(tt + .05, 1, nx); tmp.y += .002; face(larva, tmp, nx);
          lsegs.forEach((s, i) => { s.position.y = .03 + Math.max(0, Math.sin(t * 5 - i * .7)) * .012; });
        }
        pupa.visible = g >= .5 && g < .66;
        if (pupa.visible) { on(.02, .2, tmp); pupa.position.copy(tmp); pupa.rotation.set(Math.max(0, Math.sin(t * .6)) ** 14 * -.35, .4, 0); }
        bug.group.visible = g >= .65;
        const ripe = smooth((g - .65) / .18), fly = smooth((g - .86) / .04);
        if (g < .86 || fly < .02 || reduced()) {
          const tt = t * .25; path(tt, .55, tmp); path(tt + .05, .55, nx); face(bug.group, tmp, nx);
          bug.pose(0, 0, ripe);
        } else {
          const cyc = (t % 24) / 24;
          if (cyc < .66) { flight(t, 0, 1, tmp); flight(t + .05, 0, 1, nx); if (cyc > .56) { const k = smooth((cyc - .56) / .1); tmp.lerp(tip, k); nx.lerp(on(0, .3, new T.Vector3()), k); } face(bug.group, tmp, nx); bug.pose(1, Math.sin(t * 40) * .9, 1); }
          else if (cyc < .94) { const k = smooth((cyc - .66) / .28); on(0, lerp(.7, .1, k), tmp); on(0, lerp(.7, .1, k) - .1, nx); face(bug.group, tmp, nx); bug.pose(0, 0, 1); }
          else { const k = smooth((cyc - .94) / .06); on(0, .1, tmp); tmp.lerp(flight(t, 0, 1, new T.Vector3()), k); flight(t + .05, 0, 1, nx); face(bug.group, tmp, nx); bug.pose(Math.min(1, k * 3), Math.sin(t * 40) * .9, 1); }
          if (fly < 1) { on(0, .1, nx); bug.group.position.lerp(nx, 1 - fly); }
        }
        kids.forEach((e, i) => {
          const onN = fly > .5 && i < extrasN; e.m.group.visible = onN; if (!onN) return;
          const tt = t * e.sp; flight(tt, e.ph, .85 + (i % 3) * .1, tmp); flight(tt + .05, e.ph, .85 + (i % 3) * .1, nx); tmp.y += (i % 4) * .12 - .15; nx.y += (i % 4) * .12 - .15;
          face(e.m.group, tmp, nx); e.m.pose(1, reduced() ? .6 : Math.sin(t * 38 + i) * .9, 1);
        });
      },
      focus(g) { const k = smooth((g - .84) / .1); return { y: lerp(Y0 - .05, 1.05, k), dist: lerp(lerp(1.7, 2.1, smooth((g - .3) / .4)), 5.4, k) }; }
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
    try { renderer = new T.WebGLRenderer({ canvas, antialias: window.StudyTReal ? StudyTReal.smooth() : true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { canvas.remove(); throw e; }
    const dpr = Math.min(devicePixelRatio || 1, 1.5), RL = window.StudyTReal; renderer.debug.checkShaderErrors = false; renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .05, 80);
    const hemi = new T.HemisphereLight(0xdff1ff, 0x3b2c1e, .9); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff1d6, 2.4); sun.position.set(4, 7, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 4.5, bottom: -2, near: .5, far: 20 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
    scene.add(sun);
    const rim = new T.DirectionalLight(0x9cc8ff, .9); rim.position.set(-5, 3, -4); scene.add(rim);
    // v92: phản chiếu môi trường (trời + mặt trời) cho vật liệu → da, lá, vỏ cánh trông thật hơn
    try { const pm = new T.PMREMGenerator(renderer), es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(10, 48, 24), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 n=normalize(p);vec3 c=mix(vec3(.3,.26,.2),vec3(.68,.82,1.),smoothstep(-.2,.6,n.y));c+=vec3(1.,.92,.78)*pow(max(dot(n,normalize(vec3(.5,.7,.35))),0.),36.)*7.;c+=vec3(.55,.75,1.)*pow(max(dot(n,normalize(vec3(-.6,.3,-.5))),0.),12.)*1.2;gl_FragColor=vec4(c,1.);}' }))); scene.environment = pm.fromScene(es, .02).texture; scene.environmentIntensity = .6; pm.dispose(); sun.shadow.radius = 4; } catch (_) {}
    const uniforms = { uTime: { value: 0 } };
    const world = new T.Group(); scene.add(world);
    const seed = opts.seed || 7;
    const island = buildIsland(T, world, uniforms, rng(seed * 13 + 1));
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
      island.userData.clear(k === 'frog' ? 1.36 : k === 'mosquito' ? 1.31 : 0);
      const B = { butterfly: buildButterflyScene, frog: buildFrogScene, mosquito: buildMosquitoScene, ladybug: buildLadybugScene }[k] || buildTree;
      sub = B(T, subRoot, uniforms, rng(seed * (B === buildTree ? 5 : 7) + (B === buildTree ? 11 : 3)), mats);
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
    let raf = 0, visible = true, running = true, prev = now(); const gov = RL && RL.governor(renderer, scene, dpr);
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: .01 }); io.observe(canvas);
    const ro = new ResizeObserver(() => { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }); ro.observe(container);
    function frame() {
      raf = 0; if (!running || !visible || document.hidden) return;
      const t = now(), dt = Math.min(.09, t - prev), beat = dt * 60; prev = t;
      uniforms.uTime.value = t;
      if (Math.abs(gTarget - gShown) > .0005) { gShown += (gTarget - gShown) * Math.min(1, dt * .9) + Math.sign(gTarget - gShown) * dt * .01; if (opts.onGrowth) opts.onGrowth(gShown); }
      sub.update(gShown, t, extrasN);
      if (t - lastInput > 3 && autoSpin) yaw += dt * .12;
      if (!ptrs.size) { yaw += vy * .9 * beat; vy *= .9 ** beat; pitch = clamp(pitch + vp * .9 * beat, -.05, 1.25); vp *= .85 ** beat; }
      const f = sub.focus(gShown), asp = cam.aspect < 1 ? 1 + (1 - cam.aspect) * .75 : 1; camT.y = lerp(camT.y, f.y, Math.min(1, dt * 3)); if (t - lastInput > 2.5) dist = lerp(dist, f.dist * asp, Math.min(1, dt * 2));
      target.set(0, camT.y, 0);
      cam.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
      cam.lookAt(target);
      const fp = fgeo.attributes.position; for (let i = 0; i < fireN; i++) { fp.setY(i, fp.getY(i) + Math.sin(t * .8 + i) * .0015); fp.setX(i, fp.getX(i) + Math.cos(t * .5 + i * 2) * .0012); }
      fp.needsUpdate = true;
      world.rotation.y = 0;
      if (gov) gov.tick(); renderer.render(scene, cam);
      loop();
    }
    const ask = RL ? RL.frame : (c, f) => requestAnimationFrame(f), drop = RL ? RL.drop : cancelAnimationFrame;
    const loop = () => { if (!raf && running && visible && !document.hidden) raf = ask(canvas, frame); };
    const onVis = () => { prev = now(); loop(); }; document.addEventListener('visibilitychange', onVis);
    loop();
    const api = {
      setGrowth(g, animate = true) { gTarget = clamp(g); if (!animate) { gShown = gTarget; const f = sub.focus(gShown); camT.y = f.y; dist = f.dist; } loop(); },
      setKind(k) { setKind(k); loop(); },
      setExtras(n) { extrasN = n; },
      setAutoSpin(on) { autoSpin = on; },
      get growth() { return gShown; },
      pause() { running = false; if (raf) drop(raf); raf = 0; },
      resume() { if (!running) { running = true; prev = now(); loop(); } },
      dispose() { running = false; drop(raf); io.disconnect(); ro.disconnect(); themeObs.disconnect(); document.removeEventListener('visibilitychange', onVis); renderer.dispose(); canvas.remove(); if (window.StudyTGrow.active === api) window.StudyTGrow.active = null; }
    };
    window.StudyTGrow.active = api; // để kiểm thử/gỡ lỗi từ console
    return api;
  }

  window.StudyTGrow = { mount, stageOf, STAGES, loadThree };
})();
