/* StudyT Pig 3D (v77) — heo StudyT đội mũ tốt nghiệp, 3D xoay 360°, sống trong một khu vườn nhỏ ở trang đăng nhập.
   Heo tự đi dạo, tìm táo / cà rốt để ăn, nhảy cẫng lên khi vui (bấm vào heo để heo nhảy), vẫy tai, ngoáy đuôi, chớp mắt.
   Dựng thủ tục bằng three.js (tải từ CDN khi trang đã hiện). Không tải được WebGL thì giữ nguyên ảnh heo cũ. */
(() => {
  'use strict';
  if (window.StudyTPig3D) return;
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

  function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

  /* ---------------- HEO ---------------- */
  function buildPig(T) {
    const root = new T.Group();          // vị trí trên mặt đất + hướng nhìn
    const hop = new T.Group(); root.add(hop);     // nhảy lên / co giãn
    const body = new T.Group(); hop.add(body);    // nghiêng người khi ăn, lắc lư khi đi
    const skinTex = canvasTex(T, 256, 256, (g, w, h) => { const gr = g.createRadialGradient(w * .45, h * .35, 10, w / 2, h / 2, w * .7); gr.addColorStop(0, '#ffc4cc'); gr.addColorStop(1, '#f28c9c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    const skin = new T.MeshPhysicalMaterial({ map: skinTex, color: 0xffffff, roughness: .55, sheen: .6, sheenColor: new T.Color(0xffd6de), sheenRoughness: .5, clearcoat: .15 });
    const skinDark = new T.MeshPhysicalMaterial({ color: 0xee7f92, roughness: .5, sheen: .4, sheenColor: new T.Color(0xffc0cc) });
    const belly = new T.MeshPhysicalMaterial({ color: 0xffe0e2, roughness: .6, sheen: .5, sheenColor: new T.Color(0xffffff) });
    const black = new T.MeshPhysicalMaterial({ color: 0x15151c, roughness: .35, clearcoat: .6 });
    const eyeM = new T.MeshPhysicalMaterial({ color: 0x14143a, roughness: .08, clearcoat: 1 });
    const white = new T.MeshBasicMaterial({ color: 0xffffff });
    const gold = new T.MeshStandardMaterial({ color: 0xf2b822, roughness: .35, metalness: .4 });
    const mesh = (geo, mat, parent = body) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

    // thân hình quả trứng
    const prof = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = -Math.PI / 2 + t * Math.PI; const r = Math.cos(a) * (1 + .08 * Math.sin(a + .4)); prof.push(new T.Vector2(Math.max(.001, r), Math.sin(a) * 1.08)); }
    const trunk = mesh(new T.LatheGeometry(prof, 64), skin); trunk.scale.set(1, 1, .92); trunk.position.y = 1.1;
    const tummy = mesh(new T.SphereGeometry(.72, 48, 32), belly); tummy.scale.set(1, .82, .42); tummy.position.set(0, .78, .62);
    // mõm + lỗ mũi
    const snoutG = new T.CylinderGeometry(.33, .36, .3, 40, 1); snoutG.rotateX(Math.PI / 2);
    const snout = mesh(snoutG, skinDark); snout.position.set(0, 1.18, .96);
    const cap = mesh(new T.SphereGeometry(.335, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), skinDark); cap.rotation.x = Math.PI / 2; cap.scale.set(1, .25, 1); cap.position.set(0, 1.18, 1.11);
    const nostrils = [-1, 1].map(s => { const n = mesh(new T.SphereGeometry(.07, 20, 14), black); n.scale.set(.75, 1.25, .35); n.position.set(s * .12, 1.19, 1.19); return n; });
    // mắt có đốm sáng + mí để chớp mắt
    const eyes = [-1, 1].map(s => {
      const g = new T.Group(); g.position.set(s * .3, 1.55, .83); g.rotation.y = s * .32; body.add(g);
      const e = mesh(new T.SphereGeometry(.085, 24, 18), eyeM, g); e.scale.set(.85, 1.35, .6);
      const hl = new T.Mesh(new T.SphereGeometry(.022, 10, 8), white); hl.position.set(.025, .055, .045); g.add(hl);
      return g;
    });
    // tai nhọn
    const ears = [-1, 1].map(s => {
      const pivot = new T.Group(); pivot.position.set(s * .55, 1.95, .05); pivot.rotation.set(-.15, 0, -s * .55); body.add(pivot);
      const eg = new T.ConeGeometry(.26, .52, 32, 1); eg.translate(0, .24, 0);
      const ear = mesh(eg, skin, pivot); ear.scale.set(1, 1, .45);
      const ig = new T.ConeGeometry(.16, .36, 24, 1); ig.translate(0, .2, 0);
      const inner = mesh(ig, skinDark, pivot); inner.scale.set(1, 1, .3); inner.position.z = .06;
      return pivot;
    });
    // tay dang ngang
    const arms = [-1, 1].map(s => {
      const pivot = new T.Group(); pivot.position.set(s * .9, 1.0, .05); body.add(pivot);
      const ag = new T.CapsuleGeometry(.17, .42, 8, 20); ag.rotateZ(Math.PI / 2); ag.translate(s * .3, 0, 0);
      const arm = mesh(ag, skin, pivot); arm.scale.set(1, 1, .9);
      const hand = mesh(new T.CylinderGeometry(.2, .2, .06, 24), skinDark, pivot); hand.rotation.z = Math.PI / 2; hand.position.x = s * .62;
      return pivot;
    });
    // chân
    const legs = [-1, 1].map(s => {
      const pivot = new T.Group(); pivot.position.set(s * .38, .3, .05); body.add(pivot);
      const lg = new T.CapsuleGeometry(.2, .16, 8, 20); lg.translate(0, -.14, 0);
      mesh(lg, skin, pivot);
      const hoof = mesh(new T.CylinderGeometry(.19, .21, .1, 24), skinDark, pivot); hoof.position.y = -.3;
      return pivot;
    });
    // đuôi xoắn
    const tailPts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * Math.PI * 3.2; tailPts.push(new T.Vector3(Math.cos(a) * .09 * (1 - t * .3), Math.sin(a) * .09 * (1 - t * .3), -t * .32)); }
    const tail = new T.Group(); tail.position.set(0, .95, -.86); body.add(tail);
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tailPts), 60, .035, 10), skin, tail);
    // mũ tốt nghiệp
    const hat = new T.Group(); hat.position.set(0, 2.08, -.02); hat.rotation.set(-.12, 0, .06); body.add(hat);
    mesh(new T.CylinderGeometry(.5, .58, .3, 40), black, hat).position.y = .02;
    const board = mesh(new T.BoxGeometry(1.42, .07, 1.42), black, hat); board.position.y = .2; board.rotation.y = Math.PI / 4;
    mesh(new T.CylinderGeometry(.07, .07, .05, 16), gold, hat).position.y = .26;
    const tassel = new T.Group(); tassel.position.set(.0, .25, 0); hat.add(tassel);
    const cord = mesh(new T.CylinderGeometry(.015, .015, .95, 6), gold, tassel); cord.rotation.z = Math.PI / 2; cord.position.x = .47; cord.rotation.y = 0;
    const hang = new T.Group(); hang.position.set(.95, 0, 0); tassel.add(hang);
    const str = mesh(new T.CylinderGeometry(.015, .015, .45, 6), gold, hang); str.position.y = -.22;
    const tuft = mesh(new T.CylinderGeometry(.05, .085, .28, 16), gold, hang); tuft.position.y = -.55;
    body.position.y = 0;
    return { root, hop, body, ears, arms, legs, tail, eyes, hang, nostrils, snout };
  }

  /* ---------------- KHU VƯỜN ---------------- */
  function buildGarden(T, scene, rand) {
    const g = new T.Group(); scene.add(g);
    const R = 4.6;
    const grassTex = canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = '#5fae46'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 90 + Math.random() * 90; c.fillStyle = `rgba(${40 + Math.random() * 50},${v + 40},${30 + Math.random() * 30},.35)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 4); } });
    grassTex.wrapS = grassTex.wrapT = T.RepeatWrapping; grassTex.repeat.set(3, 3);
    const top = new T.Mesh(new T.CircleGeometry(R, 96), new T.MeshStandardMaterial({ map: grassTex, roughness: .95 })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; g.add(top);
    const soilTex = canvasTex(T, 512, 128, (c, w, h) => { c.fillStyle = '#7a5236'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${60 + Math.random() * 60},${40 + Math.random() * 30},${25 + Math.random() * 20},.6)`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 7); c.fill(); } c.fillStyle = '#4f9a3a'; c.fillRect(0, 0, w, 10); });
    soilTex.wrapS = T.RepeatWrapping; soilTex.repeat.set(4, 1);
    const side = new T.Mesh(new T.CylinderGeometry(R, R * .9, .7, 96, 1, true), new T.MeshStandardMaterial({ map: soilTex, roughness: 1 })); side.position.y = -.35; g.add(side);
    const under = new T.Mesh(new T.ConeGeometry(R * .9, 1.6, 64, 1, true), new T.MeshStandardMaterial({ color: 0x5b3d2a, roughness: 1, flatShading: true })); under.rotation.x = Math.PI; under.position.y = -1.5; g.add(under);
    // cỏ
    const blade = new T.PlaneGeometry(.05, .3, 1, 3); blade.translate(0, .15, 0);
    { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / .3)); p.setZ(i, (y / .3) ** 2 * .06); } blade.computeVertexNormals(); }
    const gm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide });
    const N = 1800, grass = new T.InstancedMesh(blade, gm, N), m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), col = new T.Color();
    for (let i = 0; i < N; i++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (R - .1); if (d < 1.2 && rand() < .7) { i--; continue; } p.set(Math.cos(a) * d, 0, Math.sin(a) * d); q.setFromEuler(new T.Euler((rand() - .5) * .4, rand() * 6.28, (rand() - .5) * .4)); const k = .6 + rand() * .8; s.set(k, k, k); m.compose(p, q, s); grass.setMatrixAt(i, m); col.setHSL(.27 + rand() * .06, .55, .3 + rand() * .15); grass.setColorAt(i, col); }
    grass.receiveShadow = true; g.add(grass);
    // hàng rào gỗ phía sau
    const wood = new T.MeshStandardMaterial({ color: 0xd9b48a, roughness: .85 });
    const fence = new T.Group(); g.add(fence);
    for (let i = 0; i <= 16; i++) { const a = Math.PI * .95 + i / 16 * Math.PI * 1.1, r = R - .25; const post = new T.Mesh(new T.BoxGeometry(.14, .8, .08), wood); post.position.set(Math.cos(a) * r, .4, Math.sin(a) * r); post.rotation.y = -a; post.castShadow = true; fence.add(post); const tip = new T.Mesh(new T.ConeGeometry(.1, .14, 4), wood); tip.position.set(post.position.x, .87, post.position.z); tip.rotation.y = -a + Math.PI / 4; fence.add(tip); }
    for (const y of [.25, .58]) { const rg = new T.TorusGeometry(R - .29, .03, 6, 80, Math.PI * 1.1); rg.rotateZ(Math.PI * .95); const rail = new T.Mesh(rg, wood); rail.rotation.x = Math.PI / 2; rail.position.y = y; rail.castShadow = true; fence.add(rail); }
    // cây ăn quả
    const bark = new T.MeshStandardMaterial({ color: 0x7a5236, roughness: .9 });
    const leafM = new T.MeshStandardMaterial({ color: 0x4f9e3f, roughness: .7, flatShading: true });
    const appleM = new T.MeshPhysicalMaterial({ color: 0xe23b3b, roughness: .3, clearcoat: .6 });
    const tree = (x, z, h, sc) => {
      const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(sc); g.add(t);
      const tr = new T.Mesh(new T.CylinderGeometry(.14, .22, h, 12), bark); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
      for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.IcosahedronGeometry(.55 + rand() * .3, 1), leafM); b.position.set((rand() - .5) * .9, h + (rand() - .2) * .6, (rand() - .5) * .9); b.castShadow = true; t.add(b); if (i < 5) { const ap = new T.Mesh(new T.SphereGeometry(.09, 14, 10), appleM); ap.position.copy(b.position).add(new T.Vector3((rand() - .5) * .6, -.35, .45)); t.add(ap); } }
      return t;
    };
    tree(-2.9, -1.9, 1.5, 1); tree(3.1, -1.6, 1.2, .85);
    // bụi hoa
    const flowerCols = [0xff7aa8, 0xffd23f, 0xffffff, 0xb48cff, 0xff8a4c];
    const bush = (x, z, sc) => { const b = new T.Group(); b.position.set(x, 0, z); b.scale.setScalar(sc); g.add(b); for (let i = 0; i < 4; i++) { const s2 = new T.Mesh(new T.IcosahedronGeometry(.32, 1), leafM); s2.position.set((rand() - .5) * .5, .25 + rand() * .15, (rand() - .5) * .5); s2.castShadow = true; b.add(s2); } for (let i = 0; i < 9; i++) { const f = new T.Mesh(new T.SphereGeometry(.06, 8, 6), new T.MeshStandardMaterial({ color: flowerCols[(i + Math.floor(x * 3)) % 5], roughness: .5 })); const a = rand() * 6.28; f.position.set(Math.cos(a) * .4, .35 + rand() * .25, Math.sin(a) * .4); b.add(f); } };
    bush(-3.6, .9, 1); bush(3.7, .6, .9); bush(-1.6, -3.4, .8); bush(1.4, -3.6, .9); bush(.3, 3.7, .7);
    // hoa rải trên cỏ
    const fl = new T.InstancedMesh(new T.SphereGeometry(.05, 8, 6), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }), 90);
    for (let i = 0; i < 90; i++) { const a = rand() * 6.28, d = 1.6 + rand() * (R - 1.9); m.makeTranslation(Math.cos(a) * d, .14 + rand() * .08, Math.sin(a) * d); fl.setMatrixAt(i, m); fl.setColorAt(i, col.setHex(flowerCols[i % 5])); }
    g.add(fl);
    // luống cà rốt
    const patch = new T.Mesh(new T.BoxGeometry(1.8, .12, .7), new T.MeshStandardMaterial({ color: 0x6b4428, roughness: 1 })); patch.position.set(2.3, .05, 1.9); patch.rotation.y = -.6; patch.receiveShadow = true; g.add(patch);
    const leafTop = new T.MeshStandardMaterial({ color: 0x3f9a35, roughness: .7 });
    for (let i = 0; i < 5; i++) { const t = (i - 2) * .32; const x = 2.3 + Math.cos(-.6) * t, z = 1.9 - Math.sin(-.6) * t; for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.ConeGeometry(.04, .3, 5), leafTop); l.position.set(x + (k - 1) * .05, .26, z); l.rotation.z = (k - 1) * .4; g.add(l); } }
    return { R };
  }
  function makeFood(T, kind) {
    const f = new T.Group();
    if (kind === 'apple') {
      const a = new T.Mesh(new T.SphereGeometry(.17, 24, 18), new T.MeshPhysicalMaterial({ color: 0xe0313a, roughness: .28, clearcoat: .7 })); a.scale.y = .9; a.position.y = .16; a.castShadow = true; f.add(a);
      const st = new T.Mesh(new T.CylinderGeometry(.012, .015, .1, 6), new T.MeshStandardMaterial({ color: 0x5a3b22 })); st.position.y = .34; f.add(st);
      const lf = new T.Mesh(new T.SphereGeometry(.05, 10, 6), new T.MeshStandardMaterial({ color: 0x4caf3a })); lf.scale.set(1.6, .3, .8); lf.position.set(.06, .36, 0); f.add(lf);
    } else {
      const c = new T.Mesh(new T.ConeGeometry(.09, .5, 16), new T.MeshStandardMaterial({ color: 0xf07c1e, roughness: .5 })); c.rotation.z = Math.PI / 2; c.position.y = .09; c.castShadow = true; f.add(c);
      for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.ConeGeometry(.03, .22, 5), new T.MeshStandardMaterial({ color: 0x3f9a35 })); l.rotation.z = Math.PI / 2 + (k - 1) * .4; l.position.set(-.32, .1 + (k - 1) * .04, 0); f.add(l); }
    }
    return f;
  }

  /* ---------------- DỰNG CẢNH ---------------- */
  async function mount(host) {
    const T = await loadThree();
    const canvas = document.createElement('canvas'); canvas.className = 'stpig-canvas'; canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Heo StudyT 3D đội mũ tốt nghiệp đang chơi trong vườn. Kéo để xoay 360°, bấm vào heo để heo nhảy.');
    host.append(canvas);
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100);
    scene.add(new T.HemisphereLight(0xe8f4ff, 0x5a7a3a, 1.1));
    const sun = new T.DirectionalLight(0xfff0d8, 2.6); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun);
    const rim = new T.DirectionalLight(0xbcd8ff, 1.1); rim.position.set(-6, 4, -5); scene.add(rim);
    const rand = rng(2077);
    const garden = buildGarden(T, scene, rand);
    const pig = buildPig(T); scene.add(pig.root);
    // phấn hoa / đom đóm lấp lánh
    const pn = 50, pp = new Float32Array(pn * 3); for (let i = 0; i < pn; i++) pp.set([(rand() - .5) * 9, .4 + rand() * 3.5, (rand() - .5) * 9], i * 3);
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
    const spr = canvasTex(T, 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(.35, 'rgba(255,240,170,.55)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    scene.add(new T.Points(pg, new T.PointsMaterial({ size: .14, map: spr, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
    // đồ ăn
    const foods = [];
    const spot = () => { for (let k = 0; k < 30; k++) { const a = rand() * 6.28, d = 1.4 + rand() * 2.3; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -2.6 && Math.abs(x) < 3.5) continue; if (Math.hypot(x - 2.3, z - 1.9) < 1.1) continue; return [x, z]; } return [1.5, 1.5]; };
    for (let i = 0; i < 3; i++) { const f = makeFood(T, i % 2 ? 'carrot' : 'apple'); const [x, z] = spot(); f.position.set(x, 0, z); f.rotation.y = rand() * 6.28; scene.add(f); foods.push({ g: f, left: 1, back: 0 }); }

    // điều khiển: kéo để xoay 360°, tự xoay chậm khi rảnh
    let yaw = .3, pitch = .28, dist = 13.5, vy = 0, lastInput = -9;
    const ptr = { id: null, x: 0, y: 0, moved: 0 };
    canvas.addEventListener('pointerdown', e => { ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grab'); lastInput = now(); });
    canvas.addEventListener('pointermove', e => { if (ptr.id !== e.pointerId) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved += Math.abs(dx) + Math.abs(dy); vy = -dx * .009; yaw += vy; pitch = clamp(pitch + dy * .005, .05, .9); lastInput = now(); });
    const up = e => { if (ptr.id !== e.pointerId) return; ptr.id = null; canvas.classList.remove('grab'); if (ptr.moved < 6) poke(e); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { ptr.id = null; canvas.classList.remove('grab'); });
    canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { yaw -= .2; lastInput = now(); } else if (e.key === 'ArrowRight') { yaw += .2; lastInput = now(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startJump(3); } });
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    function poke(e) { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); if (ray.intersectObject(pig.root, true).length) startJump(2 + Math.floor(Math.random() * 2)); }

    // hành vi của heo
    const st = { mode: 'idle', until: 2.5, target: null, food: null, jumps: 0, jt: 0, yaw: 0, blink: 3, earT: 0, happy: 0 };
    const pos = new T.Vector3(0, 0, .3); pig.root.position.copy(pos);
    function startJump(n) { if (st.mode === 'eat' && st.food) st.food.busy = false; st.mode = 'jump'; st.jumps = n; st.jt = 0; }
    function pickNext(t) {
      if (reduced()) { st.mode = 'idle'; st.until = t + 6; return; }
      const r = Math.random(), ready = foods.filter(f => f.left > .05 && !f.back);
      if (r < .5 && ready.length) { const f = ready[Math.floor(Math.random() * ready.length)]; st.mode = 'walk'; st.food = f; st.target = f.g.position.clone(); }
      else if (r < .72) { st.mode = 'jump'; st.jumps = 2 + Math.floor(Math.random() * 2); st.jt = 0; }
      else { const [x, z] = spot(); st.mode = 'walk'; st.food = null; st.target = new T.Vector3(x * .8, 0, z * .8); }
    }
    const t0 = performance.now(); const now = () => (performance.now() - t0) / 1000;
    let prev = now(), raf = 0, visible = true, running = true;
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; loop(); }, { threshold: .01 }); io.observe(canvas);
    const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }); ro.observe(host);
    function frame() {
      raf = 0; if (!running || !visible || document.hidden) return;
      const t = now(), dt = Math.min(.05, t - prev); prev = t;
      let bodyTilt = 0, sway = 0, bob = 0, armFlap = 0, legSwing = 0, squash = 1, hopY = 0;
      if (st.mode === 'idle') {
        bob = Math.sin(t * 2.2) * .02; armFlap = Math.sin(t * 1.4) * .08;
        if (t > st.until) pickNext(t);
      } else if (st.mode === 'walk') {
        const to = st.target.clone().sub(pos); to.y = 0; const d = to.length();
        const wantYaw = Math.atan2(to.x, to.z); st.yaw += angDiff(st.yaw, wantYaw) * Math.min(1, dt * 5);
        const stopAt = st.food ? .78 : .1;
        if (d > stopAt) { const sp = 1.05 * dt; pos.x += Math.sin(st.yaw) * sp; pos.z += Math.cos(st.yaw) * sp; const k = Math.hypot(pos.x, pos.z); if (k > garden.R - 1) { pos.x *= (garden.R - 1) / k; pos.z *= (garden.R - 1) / k; } }
        else if (st.food) { st.mode = 'eat'; st.until = t + 3.2; st.food.busy = true; }
        else { st.mode = 'idle'; st.until = t + 1.5 + Math.random() * 2; }
        const ph = t * 9; legSwing = Math.sin(ph) * .55; sway = Math.sin(ph) * .07; bob = Math.abs(Math.sin(ph)) * .07; armFlap = Math.sin(ph) * .25;
      } else if (st.mode === 'eat') {
        const f = st.food, k = 1 - (st.until - t) / 3.2;
        st.yaw += angDiff(st.yaw, Math.atan2(f.g.position.x - pos.x, f.g.position.z - pos.z)) * Math.min(1, dt * 6);
        bodyTilt = .42 + Math.max(0, Math.sin(t * 13)) * .08; armFlap = -.25;
        f.left = Math.max(0, 1 - k); f.g.scale.setScalar(Math.max(.001, f.left));
        if (t > st.until) { f.left = 0; f.g.visible = false; f.back = t + 6 + Math.random() * 4; f.busy = false; st.food = null; st.happy = t + 1.2; st.mode = 'jump'; st.jumps = 2; st.jt = 0; }
      } else if (st.mode === 'jump') {
        st.jt += dt; const per = .62, u = st.jt / per;
        if (u >= 1) { st.jumps--; st.jt = 0; if (st.jumps <= 0) { st.mode = 'idle'; st.until = t + 1.2 + Math.random() * 2; } }
        const v = clamp(u);
        if (v < .18) squash = 1 - Math.sin(v / .18 * Math.PI) * .16;                     // nhún
        else { const a = (v - .18) / .82; hopY = Math.sin(a * Math.PI) * .95; squash = 1 + Math.sin(a * Math.PI) * .08; armFlap = Math.sin(a * Math.PI) * 1.1; legSwing = -Math.sin(a * Math.PI) * .4; }
        st.yaw += dt * .9;
      }
      // đồ ăn mọc lại
      foods.forEach(f => { if (f.back && t > f.back) { const [x, z] = spot(); f.g.position.set(x, 0, z); f.g.visible = true; f.back = 0; f.left = 1; } if (!f.back && f.left > 0 && f.g.visible && !f.busy && f.g.scale.x < 1) f.g.scale.setScalar(Math.min(1, f.g.scale.x + dt * 2)); });
      pig.root.position.copy(pos); pig.root.rotation.y = st.yaw;
      pig.hop.position.y = hopY + bob; pig.hop.scale.set(1 + (1 - squash) * .6, squash, 1 + (1 - squash) * .6);
      pig.body.rotation.set(bodyTilt, 0, sway);
      pig.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (armFlap * .6) + (st.mode === 'eat' ? s * .5 : 0); a.rotation.x = st.mode === 'walk' ? (i ? 1 : -1) * Math.sin(t * 9) * .3 : 0; });
      pig.legs.forEach((l, i) => { l.rotation.x = (i ? 1 : -1) * legSwing; });
      // tai vẫy, đuôi ngoáy, chớp mắt, tua mũ đung đưa
      const flick = Math.max(0, Math.sin(t * 1.7)) ** 18;
      pig.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = -s * (.55 + flick * .35 + (st.mode === 'jump' ? .25 : 0)); e.rotation.x = -.15 - Math.sin(t * 9) * (st.mode === 'walk' ? .08 : 0); });
      pig.tail.rotation.z = t * (st.mode === 'idle' ? 3 : 8);
      if (t > st.blink) st.blink = t + 2.2 + Math.random() * 3;
      const bl = st.blink - t < .14 ? .12 : 1; pig.eyes.forEach(e => { e.scale.y = lerp(e.scale.y, bl, .6); });
      pig.nostrils.forEach(n => { n.scale.y = 1.25 * (1 + (st.mode === 'eat' ? Math.sin(t * 13) * .12 : Math.sin(t * 2) * .04)); });
      pig.hang.rotation.z = Math.sin(t * 2.1) * .12 - (hopY > .1 ? .5 : 0) + sway * 2; pig.hang.rotation.x = Math.cos(t * 1.7) * .08;
      // máy quay
      if (t - lastInput > 3 && !reduced()) yaw += dt * .1;
      if (ptr.id === null) { yaw += vy; vy *= .9; }
      const ty = .95, R = dist * (cam.aspect < 1.25 ? 1 + (1.25 - cam.aspect) * 1.1 : cam.aspect > 1.6 ? .9 : 1);
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * R, ty + Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R);
      cam.lookAt(0, ty, 0);
      renderer.render(scene, cam);
      loop();
    }
    const loop = () => { if (!raf && running && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    document.addEventListener('visibilitychange', () => { prev = now(); loop(); });
    renderer.render(scene, cam); loop();
    return {
      pause() { running = false; cancelAnimationFrame(raf); raf = 0; },
      resume() { if (!running) { running = true; prev = now(); loop(); } },
      jump: () => startJump(3),
      face() { yaw = st.yaw; lastInput = now(); },
      dispose() { running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); renderer.dispose(); canvas.remove(); }
    };
  }

  /* ---------------- gắn vào trang đăng nhập ---------------- */
  let ctrl = null, busy = false;
  function guestShown() { const g = document.getElementById('stux-guest'); return g && g.offsetParent !== null && !document.body.classList.contains('authed'); }
  async function attach() {
    const vis = document.querySelector('#stux-guest .stux-guest-visual');
    if (!vis || busy || ctrl) return;
    busy = true;
    const host = document.createElement('div'); host.className = 'stpig-host'; vis.append(host);
    try {
      ctrl = await mount(host);
      vis.classList.add('stpig-on');
      window.StudyTPig3D.ctrl = ctrl;
    } catch (e) { console.warn('[StudyT Pig3D]', e); host.remove(); }
    busy = false;
  }
  function tick() {
    if (guestShown()) { if (!ctrl) attach(); else ctrl.resume(); }
    else if (ctrl) ctrl.pause();
  }
  window.StudyTPig3D = { attach };
  const start = () => { tick(); setInterval(tick, 1500); };
  if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300));
})();
