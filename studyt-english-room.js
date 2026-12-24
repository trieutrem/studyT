/* Englishverse 360° — phòng hội thoại 3D (three.js, nạp theo yêu cầu). Đứng giữa phòng, kéo để nhìn quanh 360°. Nhân vật dựng từ hình khối đơn giản. */
(function () {
  'use strict';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const THEMES = {
    restaurant: { wall: 0x2b1119, floor: 0x3a2314, acc: 0xff8a3d, lamp: 0xffb070, sign: 'RESTAURANT' },
    cafe: { wall: 0x1d1510, floor: 0x2e2016, acc: 0xd9a066, lamp: 0xffd09a, sign: 'CAFÉ' },
    office: { wall: 0x14171b, floor: 0x1e2024, acc: 0x6aa8ff, lamp: 0xbcd8ff, sign: 'INTERVIEW' },
    airport: { wall: 0x0f1317, floor: 0x1a1d21, acc: 0x4fd1ff, lamp: 0xcdefff, sign: 'GATE 12' },
    hotel: { wall: 0x1c1712, floor: 0x2b2018, acc: 0xffc36a, lamp: 0xffd9a0, sign: 'RECEPTION' },
    school: { wall: 0x10161a, floor: 0x2a2118, acc: 0x7bd88f, lamp: 0xe6f5d0, sign: 'CLASSROOM' },
    street: { wall: 0x0b0e12, floor: 0x15171a, acc: 0xffb84d, lamp: 0xffdf9a, sign: 'STATION →' },
    park: { wall: 0x0a1210, floor: 0x14201a, acc: 0x5fd68a, lamp: 0xd8ffd0, sign: 'CITY PARK' },
    market: { wall: 0x14181c, floor: 0x24272a, acc: 0x35e08a, lamp: 0xf4f4ee, sign: 'SUPERMARKET' },
    hub: { wall: 0x000000, floor: 0x050507, acc: 0x36d9ff, lamp: 0xbfe8ff, sign: 'HUB' },
    home: { wall: 0x17120f, floor: 0x3a2c20, acc: 0xffb866, lamp: 0xffe4c4, sign: 'HOME' },
    campus: { wall: 0x14100e, floor: 0x1e1b19, acc: 0xff6a5a, lamp: 0xffe8d0, sign: 'CAMPUS' }
  };
  async function mount(host, o) {
    const T = await loadThree(); const LIGHT = document.documentElement.dataset.theme !== 'dark'; const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex(); let th = THEMES[o.theme] || THEMES.cafe; if (LIGHT) th = Object.assign({}, th, { wall: mix(th.wall, o.theme === 'hub' ? 0xe9eef6 : 0xf4efe6, .86), floor: mix(th.floor, o.theme === 'hub' ? 0xdfe6f0 : 0xcdb79a, .72) }); const own = [];
    const reg = x => { own.push(x); return x; };
    const canvas = document.createElement('canvas'); canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Phòng hội thoại 3D, kéo để nhìn quanh 360 độ. Bạn vẫn trả lời bằng ô nhập hoặc nút chọn.'); host.prepend(canvas);
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: !o.lowQ }); if (window.EVPerf) EVPerf.tune(renderer); } catch (e) { canvas.remove(); throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, o.lowQ ? 1 : 1.6)); renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene(); const BG = LIGHT ? 0xeef2f8 : 0x000000; scene.background = new T.Color(BG); scene.fog = new T.Fog(BG, 9, 22);
    const cam = new T.PerspectiveCamera(66, 1, .1, 60); cam.position.set(0, 1.6, 0);
    scene.add(new T.HemisphereLight(LIGHT ? 0xffffff : th.lamp, LIGHT ? 0xb9b2a6 : 0x1a1a1a, LIGHT ? 2.1 : 1.5));
    const mat = (c, e, r) => reg(new T.MeshStandardMaterial({ color: c, roughness: r == null ? .75 : r, metalness: .05, emissive: e == null ? 0 : e, emissiveIntensity: e == null ? 0 : 1 }));
    const add = (geo, m, x, y, z, par) => { const me = new T.Mesh(reg(geo), m); me.position.set(x, y, z); (par || scene).add(me); return me; };
    const ring = (a, d) => [Math.sin(a) * d, Math.cos(a) * -d]; // a=0 là phía trước (-z)
    // sàn, tường, trần
    add(new T.CircleGeometry(9, 48), mat(th.floor), 0, 0, 0).rotation.x = -Math.PI / 2;
    const wall = add(new T.CylinderGeometry(9, 9, 4.2, 48, 1, true), reg(new T.MeshStandardMaterial({ color: th.wall, side: T.BackSide, roughness: .9 })), 0, 2.1, 0);
    add(new T.CircleGeometry(9, 48), mat(LIGHT ? 0xfbfbfc : 0x070707), 0, 4.2, 0).rotation.x = Math.PI / 2;
    const ln = reg(new T.MeshBasicMaterial({ color: th.acc })); add(new T.TorusGeometry(8.95, .03, 6, 80), ln, 0, 3.6, 0).rotation.x = Math.PI / 2; add(new T.TorusGeometry(8.95, .03, 6, 80), ln, 0, .1, 0).rotation.x = Math.PI / 2;
    const lights = []; const pl = (x, y, z, i) => { const l = new T.PointLight(th.lamp, i * 2.2, 14, 1.3); l.position.set(x, y, z); scene.add(l); lights.push(l); };
    const textPlane = (txt, w, hgt, x, y, z, ry, col, bg) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * hgt / w); const g = c.getContext('2d'); g.fillStyle = bg || 'rgba(0,0,0,.85)'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = col || '#fff'; g.lineWidth = 6; g.strokeRect(6, 6, c.width - 12, c.height - 12); g.fillStyle = col || '#fff'; g.font = '700 ' + Math.round(c.height * .42) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, c.width / 2, c.height / 2 + 4); const t = reg(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; const m = add(new T.PlaneGeometry(w, hgt), reg(new T.MeshBasicMaterial({ map: t })), x, y, z); m.rotation.y = ry; return m; };
    const pend = (x, z) => { add(new T.CylinderGeometry(.01, .01, 1.2, 4), mat(0x222222), x, 3.6, z); add(new T.ConeGeometry(.28, .22, 14, 1, true), reg(new T.MeshStandardMaterial({ color: th.acc, emissive: th.acc, emissiveIntensity: .5, side: T.DoubleSide })), x, 2.95, z); add(new T.SphereGeometry(.07, 8, 6), reg(new T.MeshBasicMaterial({ color: 0xffffff })), x, 2.92, z); };
    const table = (x, z, rad) => { add(new T.CylinderGeometry(rad || .55, rad || .55, .06, 20), mat(0x23201d, null, .4), x, .75, z); add(new T.CylinderGeometry(.05, .08, .75, 8), mat(0x151515), x, .37, z); [0, 2.1, 4.2].slice(0, 2).forEach(a => { const cx = x + Math.sin(a) * .85, cz = z + Math.cos(a) * .85; add(new T.BoxGeometry(.42, .05, .42), mat(th.acc, null, .6), cx, .45, cz); add(new T.BoxGeometry(.42, .5, .05), mat(th.acc, null, .6), cx, .72, cz + (a ? .2 : -.2)); }); add(new T.SphereGeometry(.03, 8, 6), reg(new T.MeshBasicMaterial({ color: 0xffd9a0 })), x, .83, z); };
    const plant = (x, z) => { add(new T.CylinderGeometry(.22, .17, .4, 10), mat(0x2a1d14), x, .2, z); for (let k = 0; k < 5; k++) { const l = add(new T.SphereGeometry(.2, 8, 6), mat(0x1f7a46), x + (Math.random() - .5) * .3, .65 + k * .12, z + (Math.random() - .5) * .3); l.scale.set(1, 1.5, .6); l.rotation.z = (Math.random() - .5); } };
    const box = (w, hh, d, x, y, z, c, e) => add(new T.BoxGeometry(w, hh, d), mat(c, e), x, y, z);
    const windowAt = (a, c, w) => { const [x, z] = ring(a, 8.85); const m = add(new T.PlaneGeometry(w || 3, 1.8), reg(new T.MeshBasicMaterial({ color: c })), x, 2.1, z); m.lookAt(0, 2.1, 0); };
    const counter = (a, w) => { const [x, z] = ring(a, 6.2); const g = new T.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, 0); scene.add(g); add(new T.BoxGeometry(w, 1.05, .7), mat(0x1c1c1c), 0, .52, 0, g); add(new T.BoxGeometry(w + .1, .06, .8), mat(th.acc, th.acc, .3), 0, 1.07, 0, g).material.emissiveIntensity = .25; return g; };
    const person = (c, hair, skin, o2) => { o2 = o2 || {}; skin = skin || 0xd9a47e; const g = new T.Group(); const sk = mat(skin, null, .5), cl = mat(c, null, .78), pn = mat(o2.pants || (o2.skirt ? c : 0x1d2028), null, .85), sh = mat(0x101010, null, .45), hm = mat(hair, null, .85), lip = mat(0xa8484e, null, .5);
      const ud = { lids: [], legs: [] };
      // chân + giày
      [-1, 1].forEach(s => { const lg = new T.Group(); lg.position.set(s * .1, .92, 0); g.add(lg); add(new T.CapsuleGeometry(.078, .66, 4, 10), pn, 0, -.43, 0, lg); add(new T.BoxGeometry(.13, .075, .28), sh, 0, -.88, .06, lg); ud.legs.push(lg); });
      if (o2.skirt) add(new T.CylinderGeometry(.19, .3, .46, 16), pn, 0, .78, 0, g);
      // thân (tiện theo đường cong eo-ngực-vai)
      const prof = [[0.001, 0], [.15, 0], [.165, .1], [.18, .25], [.205, .4], [.215, .5], [.19, .58], [.1, .63], [.001, .64]].map(p => new T.Vector2(p[0], p[1])); const torso = add(new T.LatheGeometry(prof, 18), cl, 0, .9, 0, g); torso.scale.z = .62;
      if (o2.apron) { add(new T.BoxGeometry(.3, .55, .03), mat(0xf2f2ee, null, .9), 0, 1.07, .14, g); }
      if (o2.jacket) { [-1, 1].forEach(s => { const lp = add(new T.BoxGeometry(.07, .4, .03), mat(0x0e0e10, null, .7), s * .06, 1.3, .14, g); lp.rotation.z = s * .22; }); add(new T.BoxGeometry(.14, .42, .02), mat(0xf4f4f4, null, .8), 0, 1.3, .135, g); }
      add(new T.CylinderGeometry(.052, .06, .12, 12), sk, 0, 1.56, 0, g);
      if (o2.bow) add(new T.BoxGeometry(.13, .06, .03), mat(0xc81818), 0, 1.5, .1, g); if (o2.tie) add(new T.BoxGeometry(.045, .3, .02), mat(0x2a54c4), 0, 1.3, .145, g);
      if (o2.pack) add(new T.BoxGeometry(.3, .44, .15), mat(o2.pack, null, .8), 0, 1.15, -.18, g);
      // đầu
      const head = new T.Group(); head.position.set(0, 1.68, 0); g.add(head); const sph = (r, m, x, y, z, sx, sy, sz) => { const me = add(new T.SphereGeometry(r, 20, 16), m, x, y, z, head); me.scale.set(sx || 1, sy || 1, sz || 1); return me; };
      sph(.112, sk, 0, .02, 0, .92, 1.12, 1); sph(.075, sk, 0, -.055, .03, 1, .85, .95);
      if (!o2.simple) { [-1, 1].forEach(s => { sph(.022, sk, s * .104, 0, -.005, .5, 1.2, 1); sph(.0225, mat(0xf4f4f2, null, .3), s * .04, .018, .096, 1, 1, .55); sph(.0125, mat(o2.eye || 0x3a2418, null, .3), s * .04, .018, .113, 1, 1, .5); sph(.006, mat(0x050505), s * .04, .018, .121, 1, 1, .5); const lid = add(new T.BoxGeometry(.05, .03, .012), sk, s * .04, .04, .112, head); lid.scale.y = .001; ud.lids.push(lid); const br = add(new T.BoxGeometry(.05, .009, .012), hm, s * .04, .06, .108, head); br.rotation.z = s * -.08; }); add(new T.ConeGeometry(.014, .045, 10), sk, 0, -.005, .115, head).rotation.x = Math.PI / 2 * .92; }
      else [-1, 1].forEach(s => { sph(.012, mat(0x111111), s * .04, .018, .105, 1, 1, .5); });
      add(new T.BoxGeometry(.05, .006, .01), lip, 0, -.062, .108, head); const mouth = add(new T.BoxGeometry(.045, .01, .012), mat(0x3a0e12, null, .6), 0, -.07, .106, head); add(new T.BoxGeometry(.05, .008, .012), lip, 0, -.078, .108, head);
      // tóc
      const hs = o2.hair || (o2.long ? 'long' : 'short'); if (hs !== 'bald') { const cap = sph(.12, hm, 0, .045, -.012, .96, 1.1, 1.04); cap.geometry.dispose(); cap.geometry = reg(new T.SphereGeometry(.12, 20, 14, 0, 6.283, 0, hs === 'long' ? 1.7 : 1.45)); if (hs === 'long') { add(new T.CapsuleGeometry(.09, .22, 4, 10), hm, 0, -.1, -.065, head).scale.set(1.15, 1, .6); } if (hs === 'bun') sph(.045, hm, 0, .15, -.06); if (hs === 'short') add(new T.BoxGeometry(.2, .045, .05), hm, 0, .085, .08, head); }
      if (o2.glasses) { [-1, 1].forEach(s => { const r = add(new T.TorusGeometry(.03, .004, 6, 16), mat(0x111111), s * .04, .018, .122, head); }); add(new T.BoxGeometry(.03, .004, .004), mat(0x111111), 0, .02, .122, head); }
      // tay (vai - khuỷu - bàn tay)
      const arms = []; [-1, 1].forEach(s => { const sh0 = new T.Group(); sh0.position.set(s * .245, 1.46, 0); g.add(sh0); add(new T.SphereGeometry(.062, 12, 10), cl, 0, 0, 0, sh0); add(new T.CapsuleGeometry(.05, .24, 4, 10), cl, 0, -.17, 0, sh0); const el = new T.Group(); el.position.set(0, -.32, 0); sh0.add(el); add(new T.CapsuleGeometry(.043, .22, 4, 10), o2.sleeve ? cl : sk, 0, -.15, 0, el); add(new T.SphereGeometry(.05, 12, 10), sk, 0, -.31, 0, el).scale.set(.8, 1.1, .6); sh0.rotation.z = s * .1; el.rotation.x = -.12; arms.push({ sh: sh0, el, s }); });
      ud.head = head; ud.mouth = mouth; ud.body = torso; ud.arms = arms; g.userData = ud; return g; };

    const place = (g, a, d) => { const [x, z] = ring(a, d); g.position.set(x, 0, z); g.lookAt(0, 0, 0); scene.add(g); return g; };
    const extras = []; // nhân vật nền
    let hubRings = [], hubPts = null;
    const crowd = (n, dmin, dmax, seed, pack) => { const cols = [0x3a4a5a, 0x5a3a3a, 0x2e4a3a, 0x4a3a5a, 0x6a5a3a, 0x222a33, 0x7a3a4a], hairs = [0x1a1008, 0x2a1a10, 0x3a2a1a, 0x0a0a0a, 0x8a6a3a], skins = [0xd9a47e, 0xe8c4a0, 0xb98560, 0x8a5a3a]; for (let k = 0; k < n; k++) { const am = (((k * 2.399 + seed) % 6.283) + 6.283) % 6.283; if (am < .45 || am > 5.83) continue; const d = dmin + ((k * 37) % 10) / 10 * (dmax - dmin); const p = person(cols[k % 7], hairs[k % 5], skins[k % 4], { long: k % 3 === 0, simple: 1, sleeve: 1, pack: pack && k % 2 ? [0x8a2a2a, 0x2a4a8a, 0x2a2a2a][k % 3] : 0 }); place(p, am, d); p.scale.setScalar(.9 + ((k * 13) % 7) / 45); extras.push(p); } };
    // ---- chi tiết bao quanh 360° (mọi góc đều có đồ vật) ----
    const ambience = () => {
      const dk = new T.Color(th.wall).multiplyScalar(1.6).getHex(); const accB = reg(new T.MeshBasicMaterial({ color: th.acc })); const lampB = reg(new T.MeshBasicMaterial({ color: th.lamp }));
      for (let k = 0; k < 24; k++) { const [x, z] = ring(k / 24 * 6.2832, 8.8); box(.5, 4.2, .22, x, 2.1, z, dk).lookAt(0, 2.1, 0); }
      for (let k = 0; k < 12; k++) { const [x, z] = ring((k + .5) / 12 * 6.2832, 8.62); const sc = add(new T.BoxGeometry(.16, .3, .08), lampB, x, 2.5, z); sc.lookAt(0, 2.5, 0); const cn = add(new T.ConeGeometry(.2, .5, 12, 1, true), reg(new T.MeshBasicMaterial({ color: th.lamp, transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false })), x * .985, 2.1, z * .985); }
      for (let k = 0; k < 8; k++) { const b = add(new T.BoxGeometry(.28, .22, 17.6), mat(dk), 0, 4.02, 0); b.rotation.y = k / 8 * Math.PI; }
      [3.4, 6.1].forEach(r => { const rg = add(new T.TorusGeometry(r, .018, 6, 96), accB, 0, .02, 0); rg.rotation.x = Math.PI / 2; });
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.2832; const st = add(new T.BoxGeometry(.04, .01, 2.4), lampB, 0, .015, 0); const [x, z] = ring(a, 4.8); st.position.set(x, .015, z); st.rotation.y = -a; }
      // dải cửa sổ nhìn ra thành phố về đêm
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#05070d'); gr.addColorStop(1, '#2b1d33'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#f2ecd8'; g.beginPath(); g.arc(840, 50, 18, 0, 6.3); g.fill(); let sd = 11 + T0.length; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let x = 0; x < 1024; x += 8) { const hh = 40 + rn() * 130; const w = 18 + rn() * 28; g.fillStyle = '#0a0b10'; g.fillRect(x, 256 - hh, w, hh); for (let yy = 256 - hh + 6; yy < 250; yy += 9) for (let xx = x + 3; xx < x + w - 3; xx += 7) if (rn() < .35) { g.fillStyle = rn() < .6 ? '#ffcf80' : '#9fd8ff'; g.fillRect(xx, yy, 3, 4); } x += w - 8; }
      const ct = reg(new T.CanvasTexture(cv)); ct.colorSpace = T.SRGBColorSpace; const wm = reg(new T.MeshBasicMaterial({ map: ct, side: T.BackSide }));
      [[.55, .75], [2.15, .75], [3.75, .75], [5.35, .75]].forEach(([s0, l]) => { const wg = add(new T.CylinderGeometry(8.7, 8.7, 1.9, 20, 1, true, s0, l), wm, 0, 2.15, 0); wg.rotation.y = 0; });
      const WORDS = { restaurant: ['MENU', 'WINE', 'CHEF', 'FRESH'], cafe: ['COFFEE', 'LATTE', 'CAKE', 'TEA'], office: ['TEAM', 'GOALS', 'PLAN', 'IDEAS'], airport: ['FLIGHT', 'GATE', 'BAGGAGE', 'TAXI'], hotel: ['WELCOME', 'SPA', 'ROOM', 'DINNER'], school: ['LEARN', 'READ', 'WRITE', 'SPEAK'], street: ['TAXI', 'BUS', 'METRO', 'OPEN'], park: ['PICNIC', 'LAKE', 'SPORT', 'TREES'], market: ['SALE', 'FRESH', 'BAKERY', 'LOW PRICE'], campus: ['LIBRARY', 'LAB', 'CLUBS', 'EXAMS'], home: ['HOME', 'FAMILY', 'COZY', 'BOOKS'] }[T0] || ['HELLO'];
      const cols = ['#ff8a3d', '#36d9ff', '#ff647c', '#7bd88f', '#c58bff', '#ffcf6a'];
      for (let k = 0; k < 10; k++) { const a = .35 + k / 10 * 5.6; const am = ((a % 6.2832) + 6.2832) % 6.2832; const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 340; const q = c2.getContext('2d'); const g2 = q.createLinearGradient(0, 0, 256, 340); g2.addColorStop(0, '#101010'); g2.addColorStop(1, '#1d1d22'); q.fillStyle = g2; q.fillRect(0, 0, 256, 340); const col = cols[k % 6]; q.fillStyle = col; q.globalAlpha = .9; q.beginPath(); q.arc(128, 120, 62, 0, 6.3); q.fill(); q.globalAlpha = 1; q.fillStyle = '#0b0b0b'; q.fillRect(40, 200, 176, 6); q.fillStyle = '#fff'; q.font = '800 40px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText(WORDS[k % WORDS.length], 128, 270); q.fillStyle = col; q.fillRect(96, 290, 64, 5); const t2 = reg(new T.CanvasTexture(c2)); t2.colorSpace = T.SRGBColorSpace; const [x, z] = ring(am, 8.64); const pm = add(new T.PlaneGeometry(1.0, 1.33), reg(new T.MeshBasicMaterial({ map: t2 })), x, 1.95, z); pm.lookAt(0, 1.95, 0); add(new T.BoxGeometry(1.08, 1.41, .04), mat(0x0d0d0d), x * 1.004, 1.95, z * 1.004).lookAt(0, 1.95, 0); }
      for (let k = 0; k < 8; k++) { const [x, z] = ring(k / 8 * 6.2832 + .2, 8.1); plant(x, z); }
      for (let k = 0; k < 8; k++) { const [x, z] = ring(k / 8 * 6.2832 + .4, 5.2); const pc = add(new T.CylinderGeometry(.01, .01, 1.0, 4), mat(0x222222), x, 3.7, z); add(new T.SphereGeometry(.1, 10, 8), lampB, x, 3.15, z); }
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832 + .13; const [x, z] = ring(a, 7.9); box(.5, .9, .5, x, .45, z, dk).lookAt(0, .45, 0); box(.4, .03, .4, x, .92, z, th.acc, th.acc).lookAt(0, .92, 0); }
    };
    // ---- bố cục theo chủ đề ----
    const T0 = o.theme;
    if (T0 === 'restaurant' || T0 === 'cafe') {
      const n = T0 === 'cafe' ? 4 : 7; for (let k = 0; k < n; k++) { const a = (k + .6) / n * 6.283 + .5; const am = ((a % 6.283) + 6.283) % 6.283; if (am < .3 || am > 6.0) continue; const [x, z] = ring(a, 4.6 + (k % 2) * 1.3); table(x, z); if (k % 3 === 0) { const p = person([0x6a8f9d, 0x9d6a6a, 0x8a7ac0][k % 3], 0x2a1a10, 0xe0b090); place(p, a + .2, 4.6 + (k % 2) * 1.3 + .9).position.y = .0; p.scale.setScalar(.95); p.position.y = .02; extras.push(p); } pend(x, z); }
      pl(0, 3.2, -2, 18); pl(3, 3, 3, 8); pl(-3, 3, 3, 8);
      const c = counter(3.8, 4.2); [.3, .6, .9, 1.2, 1.5, 1.8].forEach((u, i) => add(new T.CylinderGeometry(.05, .06, .3 + (i % 3) * .05, 8), mat([0x1f8f4a, 0x8f5a1f, 0x1f4a8f][i % 3], 0x111111, .3), -1 + u, 1.3, -.1, c));
      textPlane(th.sign === 'CAFÉ' ? 'MENU: COFFEE · TEA · CAKE' : 'MENU', 2.6, .8, ...ring(-.8, 8.8).slice(0, 1), 2.2, ring(-.8, 8.8)[1], .8, '#ffd9a0');
    }
    if (T0 === 'office') {
      const d = box(2.2, .08, .9, 0, .75, -2.8, 0x2a2018); box(.08, .75, .8, -1, .37, -2.8, 0x111111); box(.08, .75, .8, 1, .37, -2.8, 0x111111); box(.5, .35, .04, .5, 1.0, -2.6, 0x0a0a0a, 0x1a2a4a); box(.25, .06, .2, -.6, .8, -2.9, 0xdddddd);
      [-1.3, 1.3].forEach(x => { for (let y = 0; y < 3; y++) box(1.1, .04, .35, x * 3.2, .6 + y * .6, 8.6 * 0 - 8, 0x1b1b1b); });
      for (let k = 0; k < 4; k++) { windowAt(1.2 + k * .8, 0x24456b, 2.6); } plant(3.2, -2.4); plant(-3.2, -2.4); pl(0, 3.4, -1, 14); pl(0, 3.4, 4, 6);
      const cl = box(.7, .7, .05, ...ring(.0, 8.8).slice(0, 1), 3, ring(0, 8.8)[1] + .1, 0x111111); textPlane('9 : 00 AM', 1.6, .5, 4, 2.6, -8.7, 0, '#6aa8ff');
    }
    if (T0 === 'airport') {
      for (let k = 0; k < 4; k++) { const [x, z] = ring(-.6 + k * .4, 5.5); const c = counter(-.6 + k * .4, 1.8); textPlane(String(k + 1), .5, .5, x, 2.6, z, -(-.6 + k * .4), '#4fd1ff'); }
      windowAt(2.0, 0x16384d, 6); windowAt(2.7, 0x16384d, 6); const jet = add(new T.CylinderGeometry(.35, .35, 3.4, 12), mat(0xdddddd), ...ring(2.35, 8.3).slice(0, 1), 1.6, ring(2.35, 8.3)[1]); jet.rotation.z = 1.55; textPlane('GATE 12 → BOARDING', 3.2, .7, ...ring(0, 8.8).slice(0, 1), 3.3, ring(0, 8.8)[1], 0, '#4fd1ff');
      for (let k = 0; k < 5; k++) { const [x, z] = ring(3.4 + k * .35, 4.5); box(.5, .7, .3, x, .35, z, [0x444, 0x8a2a2a, 0x2a4a8a][k % 3] || 0x444); }
      for (let k = 0; k < 6; k++) { const [x, z] = ring(k / 6 * 6.283 + .3, 7.6); add(new T.CylinderGeometry(.18, .18, 4.2, 10), mat(0x1e2226), x, 2.1, z); }
      pl(0, 3.6, -2, 20); pl(0, 3.6, 3, 10);
    }
    if (T0 === 'hotel') {
      const c = counter(0, 4.6); [-1.6, -.8, 0, .8, 1.6].forEach(x => add(new T.BoxGeometry(.18, .26, .04), mat(th.acc, th.acc), x, 2.0, .5 * 0 - .35, c)); c.children.forEach(m => 0);
      textPlane('RECEPTION', 2.4, .6, ...ring(0, 8.8).slice(0, 1), 3.0, ring(0, 8.8)[1], 0, '#ffc36a');
      for (let k = 0; k < 2; k++) { const [x, z] = ring(2 + k * 1.2, 5); box(2.2, .5, .9, x, .25, z, 0x3a2a24).lookAt(0, .25, 0); box(2.2, .6, .2, x, .65, z, 0x3a2a24).lookAt(0, .65, 0); }
      plant(3.4, -3.2); plant(-3.4, -3.2); for (let k = 0; k < 3; k++) pend(-2 + k * 2, -4); pl(0, 3.2, -2, 16); pl(0, 3.2, 3, 8); box(.5, 1.6, .5, 5, .8, -2, 0x1a1a1a);
    }
    if (T0 === 'school') {
      const [bx, bz] = ring(0, 8.7); textPlane('Hello! Welcome to class.', 4.6, 1.5, bx, 2.0, bz, 0, '#e8ffe8', '#0f2a1c');
      for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) { const [x, z] = [k * 1.5, 2.2 + r * 1.5]; box(.9, .05, .55, x, .72, z, 0x5b432a); box(.05, .72, .5, x - .4, .36, z, 0x111111); box(.05, .72, .5, x + .4, .36, z, 0x111111); box(.42, .05, .4, x, .42, z + .55, 0x7bd88f); }
      textPlane('10 : 15', 1.0, .5, ...ring(1.1, 8.8).slice(0, 1), 3, ring(1.1, 8.8)[1], -1.1, '#7bd88f'); plant(-4.4, -3); box(1.5, 2.0, .4, ...ring(-1.3, 8.4).slice(0, 1), 1.0, ring(-1.3, 8.4)[1], 0x2a1f16).lookAt(0, 1, 0);
      windowAt(1.8, 0x2a4a3a, 4); windowAt(2.6, 0x2a4a3a, 4); pl(0, 3.4, -1, 16); pl(0, 3.4, 4, 8); box(.6, .04, .4, 0, .78, -3.3, 0xeeeeee);
    }
    if (T0 === 'street' || T0 === 'park') {
      add(new T.PlaneGeometry(40, 3.4), mat(T0 === 'street' ? 0x0e0e0e : 0x1a2a1f), 0, .01, -3.5).rotation.x = -Math.PI / 2;
      if (T0 === 'street') { for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, d = 7.4 + (k % 3) * .5, hh = 3 + (k % 4) * 1.2; const [x, z] = ring(a, d); const b = box(1.9, hh, 1.9, x, hh / 2, z, [0x16181c, 0x1c1a17, 0x14181c][k % 3]); b.lookAt(0, hh / 2, 0); for (let r = 0; r < hh * 1.4; r++) { const w = add(new T.PlaneGeometry(.35, .3), reg(new T.MeshBasicMaterial({ color: (r + k) % 3 ? 0x2a2a2a : 0xffcf80 })), x, .6 + r * .65, z); w.lookAt(0, .6 + r * .65, 0); w.translateZ(.97); } } textPlane('STATION → turn left', 3.2, .7, ...ring(0.0, 8.7).slice(0, 1), 2.6, ring(0, 8.7)[1], 0, '#ffb84d'); }
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + .2; if (Math.abs(a - 6.283) < .5 || a < .5) continue; const [x, z] = ring(a, 5.5 + (k % 3) * 1.1); add(new T.CylinderGeometry(.1, .14, 1.4, 6), mat(0x4a3320), x, .7, z); const lf = add(new T.IcosahedronGeometry(.9, 0), mat(T0 === 'park' ? 0x1f8a4e : 0x16603a), x, 2.0, z); lf.scale.y = 1.1; }
      for (let k = 0; k < 4; k++) { const a = 1.2 + k * 1.4; const [x, z] = ring(a, 4); add(new T.CylinderGeometry(.04, .04, 3, 6), mat(0x222222), x, 1.5, z); add(new T.SphereGeometry(.14, 10, 8), reg(new T.MeshBasicMaterial({ color: 0xffdf9a })), x, 3, z); }
      if (T0 === 'park') { const [x, z] = ring(2.3, 4.2); box(1.6, .1, .5, x, .5, z, 0x5b3a22).lookAt(0, .5, 0); const pond = add(new T.CircleGeometry(1.6, 24), reg(new T.MeshStandardMaterial({ color: 0x0a2a3a, emissive: 0x06202c, roughness: .1 })), ...ring(-2.2, 4.6).slice(0, 1), .02, ring(-2.2, 4.6)[1]); pond.rotation.x = -Math.PI / 2; }
      pl(0, 3.2, -2, 16); pl(-3, 3, 2, 8); pl(3, 3, 2, 8);
    }
    if (T0 === 'market') {
      const shelf = (a, d, w, lbl) => { const [x, z] = ring(a, d); const g = new T.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, 0); scene.add(g); add(new T.BoxGeometry(w, 1.9, .5), mat(0x1b1d20), 0, .95, -.05, g); const pc = [0xe0463a, 0x35c070, 0xf0b53a, 0x3a8ae0, 0xd9d9d9, 0xc05ad0]; for (let r = 0; r < 4; r++) { for (let k = 0; k < Math.floor(w / .3); k++) { const hh = .22 + ((k * 7 + r * 3) % 4) * .04; add(new T.BoxGeometry(.2, hh, .16), mat(pc[(k + r * 2) % 6], null, .6), -w / 2 + .2 + k * .3, .3 + r * .45 + hh / 2 - .1, .17, g); } add(new T.BoxGeometry(w, .04, .5), mat(th.acc, th.acc), 0, .22 + r * .45, 0, g).material.emissiveIntensity = .15; } if (lbl) { const [sx, sz] = ring(a, d - .2); const tp = textPlane(lbl, 1.3, .42, sx, 2.5, sz, 0, '#35e08a'); tp.lookAt(0, 2.5, 0); } return g; };
      [['FRUIT', 1.0], ['DAIRY', 1.55], ['BAKERY', 2.1], ['DRINKS', 4.2], ['SNACKS', 4.75], ['RICE', 5.3]].forEach(([l, a], i) => shelf(a, 6.2 + (i % 2) * .6, 2.2, l));
      shelf(-1.0, 6.3, 2.2, 'FROZEN'); shelf(-1.55, 6.9, 2.2, 'VEGETABLES'); shelf(-2.1, 6.3, 2.2, 'MEAT');
      const fr = add(new T.BoxGeometry(2.4, 1.9, .3), reg(new T.MeshBasicMaterial({ color: 0xbfefff })), ...ring(3.0, 8.5).slice(0, 1), 1.0, ring(3.0, 8.5)[1]); fr.lookAt(0, 1.0, 0); fr.material.color.setHex(0x6fb4c8);
      // quầy thu ngân + băng chuyền
      box(2.8, 1.0, .8, 0, .5, -1.9, 0x1a1a1a); box(2.9, .05, .9, 0, 1.02, -1.9, 0x2a2e2c); box(2.9, .03, .03, 0, .98, -1.49, th.acc, th.acc); box(1.4, .04, .55, -.5, 1.07, -1.9, 0x0a0a0a); [-.9, -.5, -.1].forEach((x, i) => box(.2, .22, .16, x, 1.2, -1.9, [0xe0463a, 0xf0b53a, 0x3a8ae0][i], 0x111111));
      box(.4, .3, .3, .9, 1.2, -2.0, 0x222222, 0x103018); box(.34, .18, .02, .9, 1.28, -1.84, 0x0a0a0a, 0x1fa060);
      textPlane('CHECKOUT 1', 1.6, .45, 0, 2.9, -4.4, 0, '#35e08a'); textPlane('MILK $2.50 · APPLES $3.20 · BREAD $1.80', 3.6, .5, -4.2, 2.6, -7.6, 0, '#f0b53a');
      const cart = (x, z, ry) => { const gp = new T.Group(); gp.position.set(x, 0, z); gp.rotation.y = ry; scene.add(gp); add(new T.BoxGeometry(.7, .04, .5), mat(0x888888, null, .3), 0, .45, 0, gp); [-1, 1].forEach(s2 => add(new T.BoxGeometry(.02, .4, .5), mat(0x888888, null, .3), s2 * .35, .65, 0, gp)); add(new T.BoxGeometry(.7, .02, .02), mat(0x888888), 0, .86, -.25, gp); add(new T.BoxGeometry(.5, .3, .3), mat(0xf0b53a), 0, .62, 0, gp); };
      cart(-3.2, -1.2, .4); cart(3.4, 0.8, -.6); for (let k = 0; k < 5; k++) pend(-3.6 + k * 1.8, -4.8);
      crowd(7, 4.4, 6.0, 1.3); pl(0, 3.4, -1, 9); pl(0, 3.4, 4, 5); pl(-4, 3.4, -3, 4); pl(4, 3.4, -3, 4);
    }
    if (T0 === 'campus') {
      for (let k = 0; k < 5; k++) { const [x, z] = ring(.9 + k * .75, 8.85); const w = add(new T.CylinderGeometry(.55, .55, .08, 16, 1, false, 0, 3.15), reg(new T.MeshBasicMaterial({ color: 0x2a4a62, side: T.DoubleSide })), x, 2.75, z); w.lookAt(0, 2.75, 0); w.rotateX(Math.PI / 2); box(.6, 1.7, .05, x * .985, 1.5, z * .985, 0x2a4a62, 0x142634).lookAt(0, 1.5, 0); }
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; const [x, z] = ring(a, 8.8); const b = box(.6, 4, .3, x, 2.0, z, 0x3a1e1a); b.lookAt(0, 2.0, 0); }
      textPlane('WELCOME TO CAMPUS', 4.4, .9, ...ring(0.0, 8.7).slice(0, 1), 3.35, ring(0, 8.7)[1], 0, '#ff8a7a'); textPlane('ENGLISH CLUB · FRI 4 PM · ROOM 204', 3.4, .9, ...ring(-1.15, 8.7).slice(0, 1), 1.9, ring(-1.15, 8.7)[1], 1.15, '#ffe8d0');
      const bench = (a, d) => { const [x, z] = ring(a, d); const gp = new T.Group(); gp.position.set(x, 0, z); gp.lookAt(0, 0, 0); scene.add(gp); add(new T.BoxGeometry(1.6, .08, .45), mat(0x6a4426), 0, .5, 0, gp); add(new T.BoxGeometry(1.6, .5, .06), mat(0x6a4426), 0, .8, -.2, gp); [-.7, .7].forEach(s2 => add(new T.BoxGeometry(.06, .5, .4), mat(0x111111), s2, .25, 0, gp)); };
      bench(1.6, 5.2); bench(-1.7, 5.4); bench(2.6, 6); bench(-2.7, 6.2); table(-3.2, -.8, .6); table(3.2, -1.2, .6);
      for (let k = 0; k < 7; k++) { const [x, z] = ring(.7 + k * .85, 7.6); add(new T.CylinderGeometry(.12, .16, 4, 8), mat(0x2a1a16), x, 2, z); }
      pend(-2.4, -2.6); pend(2.4, -2.6); plant(-3.8, -3.2); plant(3.8, -3.2); crowd(11, 3.4, 6.8, 2.1, true); pl(0, 3.4, -1, 16); pl(0, 3.4, 4, 9); pl(-4, 3.2, -3, 7); pl(4, 3.2, -3, 7);
    }
    if (T0 === 'street') crowd(9, 4.0, 6.4, .7, true);
    if (T0 === 'airport') crowd(8, 3.6, 6.0, 3.3, true);
    if (T0 === 'park') crowd(5, 4.2, 6.6, 1.9, false);
    if (T0 === 'home') {
      const rug = add(new T.CircleGeometry(3.2, 40), reg(new T.MeshStandardMaterial({ color: 0x3a2a24, roughness: 1 })), 0, .015, -.5); rug.rotation.x = -Math.PI / 2; const rg2 = add(new T.RingGeometry(2.4, 2.6, 40), reg(new T.MeshBasicMaterial({ color: 0xffb866 })), 0, .02, -.5); rg2.rotation.x = -Math.PI / 2;
      const sofa = (a, d) => { const [x, z] = ring(a, d); const gp = new T.Group(); gp.position.set(x, 0, z); gp.lookAt(0, 0, 0); scene.add(gp); add(new T.BoxGeometry(2.3, .45, .95), mat(0x4a463f, null, .95), 0, .3, 0, gp); add(new T.BoxGeometry(2.3, .6, .22), mat(0x4a463f, null, .95), 0, .75, -.42, gp); [-1, 1].forEach(s => add(new T.BoxGeometry(.2, .35, .95), mat(0x3d3a34, null, .95), s * 1.15, .55, 0, gp)); [-.6, .6].forEach(s => add(new T.BoxGeometry(.5, .45, .14), mat([0xc8963a, 0x2f5f6a][s > 0 ? 0 : 1], null, .9), s, .72, -.25, gp)); };
      sofa(2.4, 4.6); sofa(-2.4, 4.6); sofa(3.14, 6.2);
      const [tx, tz] = [0, -.5]; add(new T.CylinderGeometry(.7, .7, .04, 24), mat(0x1b1b1b, null, .25), tx, .45, tz); [-1, 1].forEach(s => add(new T.CylinderGeometry(.03, .03, .45, 6), mat(0x888888, null, .3), s * .45, .22, tz)); add(new T.CylinderGeometry(.09, .07, .22, 12), mat(0xe8e0d0), 0, .58, -.5); for (let k = 0; k < 4; k++) add(new T.BoxGeometry(.3, .04, .22), mat([0xe0463a, 0x3a8ae0, 0xf0b53a, 0x35c070][k], null, .8), .25, .49 + k * .04, -.3);
      for (let k = 0; k < 3; k++) { const [x, z] = ring(-.85 + k * .85, 8.4); const gp = new T.Group(); gp.position.set(x, 0, z); gp.lookAt(0, 0, 0); scene.add(gp); add(new T.BoxGeometry(2.3, 3.1, .45), mat(0x1c1612), 0, 1.55, 0, gp); const bc = [0xe0463a, 0x3a8ae0, 0xf0b53a, 0x35c070, 0xd9d9d9, 0xc05ad0, 0x2a2a2a]; for (let r = 0; r < 5; r++) for (let q = 0; q < 9; q++) add(new T.BoxGeometry(.18, .38 + ((q * 5 + r) % 3) * .06, .26), mat(bc[(q + r * 3) % 7], null, .85), -1 + q * .25, .45 + r * .6, .06, gp); }
      [[4.6, 7.2], [-4.6, 7.2]].forEach(([a0, d0]) => { const [x, z] = ring(a0, d0); add(new T.CylinderGeometry(.02, .02, 1.9, 6), mat(0x222222), x, .95, z); add(new T.SphereGeometry(.28, 14, 12), reg(new T.MeshBasicMaterial({ color: 0xffe8c0 })), x, 2.0, z); });
      add(new T.SphereGeometry(.55, 20, 16), reg(new T.MeshBasicMaterial({ color: 0xfff1d8 })), 0, 3.2, -.5); add(new T.CylinderGeometry(.008, .008, 1.2, 4), mat(0x333333), 0, 3.8, -.5);
      plant(3.6, -3.8); plant(-3.6, -3.8); plant(5.8, 3.6); pl(0, 3.4, -1, 11); pl(0, 3.2, 4, 8); pl(-4, 3, 0, 6); pl(4, 3, 0, 6);
    }
    if (T0 === 'hub') {
      const glow = (r, c, tube) => { const t = add(new T.TorusGeometry(r, tube, 8, 96), reg(new T.MeshBasicMaterial({ color: c })), 0, .03, 0); t.rotation.x = Math.PI / 2; return t; };
      hubRings = [glow(1.25, 0x36d9ff, .03), glow(1.95, 0x9365ff, .022), glow(2.8, 0x36d9ff, .016), glow(4.0, 0x22485a, .012), glow(5.4, 0x2a1d4a, .01)];
      add(new T.CircleGeometry(1.2, 48), mat(0x06121a, 0x0a2a3a), 0, .02, 0).rotation.x = -Math.PI / 2;
      const n = o.lowQ ? 160 : 380, pa = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const r = 1 + Math.random() * 8, a = Math.random() * 6.283; pa[k * 3] = Math.cos(a) * r; pa[k * 3 + 1] = Math.random() * 5; pa[k * 3 + 2] = Math.sin(a) * r; }
      const pg = reg(new T.BufferGeometry()); pg.setAttribute('position', new T.BufferAttribute(pa, 3)); hubPts = new T.Points(pg, reg(new T.PointsMaterial({ color: 0x7fdcff, size: .05, transparent: true, opacity: .7 }))); scene.add(hubPts);
      pl(0, 3.4, 3, 12); pl(0, .6, 0, 9);
    } else ambience();
    // ---- nhân vật chính ----
    const cfg = { restaurant: [0x1a1f2b, 0x6a3a22, { bow: 1, long: 1, apron: 1, sleeve: 1 }], cafe: [0x5a3a22, 0x1a1008, { hair: 'bun', apron: 1 }], office: [0x23272e, 0x1a1a1a, { tie: 1, jacket: 1, glasses: 1, sleeve: 1 }], airport: [0x1f3a6b, 0xcfa24a, { long: 1 }], hotel: [0x5a1f2a, 0x2a1a12, { long: 1, bow: 1 }], school: [0x2f6f50, 0x2a1a10, { long: 1 }], street: [0x6a4a2a, 0x3a2a1a, { tie: 0 }], park: [0x2a5a8a, 0x8a5a2a, {}], market: [0x1f8f5a, 0x3a2a1a, { long: 1, apron: 1 }], campus: [0xc0455a, 0x0a0a0a, { long: 1, pack: 0x2a4a8a, sleeve: 1 }], home: [0x3a5a7a, 0x2a1a10, { hair: 'long', skirt: 1 }], hub: [0x16263c, 0x1a1008, { hair: 'short', pack: 0x36d9ff, sleeve: 1 }] }[T0] || [0x444444, 0x222222, {}];
    const npc = person(cfg[0], cfg[1], T0 === 'airport' ? 0xe8c4a0 : 0xd9a47e, cfg[2]); npc.position.set(0, 0, -2.7); npc.scale.setScalar(1.12); if (T0 === 'office') npc.position.z = -3.5; if (T0 === 'market') npc.position.z = -3.1; if (T0 === 'hub') { npc.position.set(0, 0, 0); npc.rotation.y = Math.PI; npc.scale.setScalar(1.0); } scene.add(npc); if (o.npc === false) npc.visible = false;
    const spot = new T.SpotLight(0xffffff, 28, 9, .55, .6, 1.2); spot.position.set(0, 3.8, -.5); spot.target = npc; scene.add(spot, spot.target); lights.push(spot);
    // ---- điều khiển camera 360° ----
    let autoSpin = !!o.autoSpin, yaw = 0, pitch = -.04, fov = 66, drag = null, speakUntil = 0, talkT = 0; const base = { yaw: 0, pitch: -.04 }; let goal = null; if (T0 === 'hub') { cam.position.set(0, 2.2, 6.2); pitch = -.1; base.pitch = -.1; cam.fov = 52; cam.updateProjectionMatrix(); }
    canvas.addEventListener('pointerdown', e => { if (o.noDrag) return; drag = { x: e.clientX, y: e.clientY }; goal = null; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', e => { if (!drag) return; yaw += (e.clientX - drag.x) * .0055; pitch = Math.max(-.7, Math.min(.6, pitch + (e.clientY - drag.y) * .0045)); drag.x = e.clientX; drag.y = e.clientY; });
    const up = () => { drag = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); fov = Math.max(38, Math.min(86, fov + Math.sign(e.deltaY) * 3)); cam.fov = fov; cam.updateProjectionMatrix(); }, { passive: false });
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: () => yaw -= .15, ArrowRight: () => yaw += .15, ArrowUp: () => pitch = Math.max(-.7, pitch - .06), ArrowDown: () => pitch = Math.min(.6, pitch + .06) }[e.key]; if (k) { e.preventDefault(); k(); } });
    const ro = new ResizeObserver(() => { const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }); ro.observe(host);
    let raf = 0, alive = true, visible = true; const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; loop(); }); io.observe(canvas);
    const loop = () => { if (!raf && alive && visible && !document.hidden) raf = requestAnimationFrame(frame); }; document.addEventListener('visibilitychange', loop);
    function frame() { raf = 0; if (!alive) return; const t = performance.now() / 1000;
      if (goal) { const u = Math.min(1, (performance.now() - goal.t0) / 700); const e = u * u * (3 - 2 * u); let dy = goal.y - goal.fy; dy = ((dy + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; yaw = goal.fy + dy * e; pitch = goal.fp + (goal.p - goal.fp) * e; if (u >= 1) goal = null; }
      cam.rotation.set(-pitch, -yaw, 0, 'YXZ');
      const ud = npc.userData, talking = performance.now() < speakUntil; if (autoSpin && !drag && !goal) yaw += .0022;
      if (!o.reduce) { ud.body.scale.y = 1 + Math.sin(t * 1.6) * .006; ud.head.rotation.y = Math.sin(t * .7) * .12 + (talking ? Math.sin(t * 2.3) * .06 : 0); ud.head.rotation.x = Math.sin(t * 1.1) * .03; extras.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * .5 + i) * .2; });
        ud.arms.forEach(a => { if (a.s > 0) { a.sh.rotation.x = talking ? -.5 + Math.sin(t * 3.4) * .22 : Math.sin(t * 1.2) * .03; a.el.rotation.x = talking ? -1.0 + Math.sin(t * 4.1) * .28 : -.12; a.sh.rotation.z = a.s * (talking ? .22 : .1); } else { a.sh.rotation.x = Math.sin(t * 1.1 + 1) * .03; } });
        const ph = t % 4.2, bl = ph < .15 ? Math.sin(ph / .15 * Math.PI) : 0; ud.lids.forEach(l => { l.scale.y = .001 + bl; l.position.y = .04 - bl * .022; }); }
      if (hubRings.length) { hubRings.forEach((r, i) => r.scale.setScalar(1 + Math.sin(t * 1.4 + i) * .025)); hubPts.rotation.y = t * .03; }
      ud.mouth.scale.y = talking ? 1 + Math.abs(Math.sin(t * 16)) * 4 : 1; ud.mouth.scale.x = talking ? 1 + Math.sin(t * 9) * .25 : 1;
      renderer.render(scene, cam); loop(); }
    loop();
    return {
      spin(v) { autoSpin = !!v; }, speaking(ms) { speakUntil = performance.now() + ms; }, nod() { if (o.reduce) return; const h0 = npc.userData.head; let i = 0; const s = setInterval(() => { i++; h0.rotation.x = Math.sin(i * .6) * .25; if (i > 10) { clearInterval(s); h0.rotation.x = 0; } }, 40); },
      lookFront() { goal = { t0: performance.now(), fy: yaw, fp: pitch, y: base.yaw, p: base.pitch }; },
      lookAround() { goal = { t0: performance.now(), fy: yaw, fp: pitch, y: yaw + Math.PI, p: 0 }; },
      dispose() { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', loop); own.forEach(x => { try { if (x.map && x.map.dispose) x.map.dispose(); x.dispose(); } catch (_) {} }); lights.forEach(l => l.dispose && l.dispose()); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); }
    };
  }
  window.EVRoom = { mount, themes: Object.keys(THEMES) };
})();
