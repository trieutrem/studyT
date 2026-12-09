/* Englishverse v90 — nhân vật 3D Nam/Nữ dùng chung cho English City (người chơi, người đi đường, người chơi khác).
   Dựng từ hình khối mượt (lathe, capsule, sphere): thân thon theo giới tính, mặt có mắt/lông mày/mũi/miệng/tai,
   8 kiểu tóc, áo (phông, hoodie, sơ mi, khoác), quần dài/short/váy, giày, mũ, kính. Khớp gối/khuỷu cho dáng đi tự nhiên. */
(function () {
  'use strict';
  const SKINS = ['#f4d3b8', '#e6b896', '#d39a72', '#a8714d', '#6f4630'];
  const HAIRC = ['#141010', '#3b2416', '#6b4423', '#c99a55', '#8e3b22', '#9a9a9a'];
  const HAIR_M = [['short', 'Ngắn'], ['undercut', 'Undercut'], ['curly', 'Xoăn'], ['buzz', 'Cạo sát']];
  const HAIR_F = [['long', 'Dài'], ['pony', 'Đuôi ngựa'], ['bob', 'Bob'], ['bun', 'Búi']];
  const TOPS = [['tee', 'Áo phông'], ['hoodie', 'Hoodie'], ['shirt', 'Sơ mi'], ['jacket', 'Áo khoác']];
  const BOTS = [['pants', 'Quần dài'], ['shorts', 'Quần short'], ['skirt', 'Chân váy']];
  const COLORS = ['#2f6fd6', '#e5484d', '#2e9d5b', '#f2f2f2', '#1b1d22', '#f5a524', '#8e4ec6', '#e8799b', '#4a5568', '#c9a27a'];
  const def = sex => sex === 'f'
    ? { sex: 'f', skin: SKINS[1], hs: 'long', hc: HAIRC[1], top: 'tee', tc: '#e8799b', bot: 'skirt', bc: '#1b1d22', shoe: '#f2f2f2', hat: '', glasses: '' }
    : { sex: 'm', skin: SKINS[1], hs: 'short', hc: HAIRC[0], top: 'tee', tc: '#2f6fd6', bot: 'pants', bc: '#23324d', shoe: '#1b1d22', hat: '', glasses: '' };

  function build(T, look, opt) {
    opt = opt || {}; const L = Object.assign(def(look && look.sex), look || {}); const F = L.sex === 'f'; const detail = opt.detail !== false; const sh = !opt.lowQ;
    const reg = opt.reg || (x => x); const mats = {}; const phys = detail && sh; // v92: da/vải/tóc dùng vật liệu vật lý (ánh da, sợi vải) cho nhân vật gần
    const M = (c, r, extra) => { const k = c + '|' + r + '|' + (extra ? 1 : 0); if (!mats[k]) mats[k] = reg(new (phys ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)(Object.assign({ color: c, roughness: r == null ? .75 : r, metalness: 0 }, extra || {}))); return mats[k]; };
    const G = geo => reg(geo);
    const mesh = (geo, m, x, y, z, par) => { const o = new T.Mesh(G(geo), m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = sh; (par || root).add(o); return o; };
    const root = new T.Group(); const skin = M(L.skin, .58), top = M(L.tc, L.top === 'jacket' ? .55 : .85), bot = M(L.bc, .82), shoe = M(L.shoe, .45), hair = M(L.hc, .88);
    if (phys) { Object.assign(skin, { roughness: .52, sheen: .45, sheenRoughness: .45, specularIntensity: .4 }); skin.sheenColor = new T.Color('#ffb59c'); [top, bot].forEach(m => { m.sheen = .9; m.sheenRoughness = .75; m.sheenColor = new T.Color(m.color).lerp(new T.Color('#ffffff'), .35); }); Object.assign(hair, { roughness: .5, sheen: 1, sheenRoughness: .35 }); hair.sheenColor = new T.Color(hair.color).lerp(new T.Color('#ffffff'), .5); Object.assign(shoe, { clearcoat: .55, clearcoatRoughness: .3 }); }
    const hipY = F ? .88 : .92, shY = F ? 1.38 : 1.43, hipX = F ? .095 : .1, shX = F ? .175 : .205;
    /* chân: hông → đùi → gối → ống → giày */
    const legs = [], knees = [];
    [-1, 1].forEach(s => {
      const Lg = new T.Group(); Lg.position.set(s * hipX, hipY, 0); root.add(Lg);
      mesh(new T.CapsuleGeometry(F ? .078 : .085, .32, 4, 12), L.bot === 'skirt' ? skin : bot, 0, -.22, 0, Lg);
      const K = new T.Group(); K.position.y = -.45; Lg.add(K);
      mesh(new T.CapsuleGeometry(F ? .058 : .064, .3, 4, 10), L.bot === 'pants' ? bot : skin, 0, -.19, 0, K);
      const f = mesh(new T.CapsuleGeometry(.052, .14, 4, 10), shoe, 0, -.41, .045, K); f.rotation.x = Math.PI / 2; f.scale.set(1.05, 1, .75);
      legs.push(Lg); knees.push(K);
    });
    /* hông + thân (lathe theo giới tính) */
    const pel = mesh(new T.SphereGeometry(1, 18, 12), bot, 0, hipY + .03, 0); pel.scale.set(F ? .185 : .17, .12, .13);
    if (L.bot === 'skirt') { const sk = mesh(new T.CylinderGeometry(.16, F ? .29 : .26, .42, 20, 1, true), M(L.bc, .8, { side: T.DoubleSide }), 0, hipY - .15, 0); sk.scale.z = .8; }
    const prof = F ? [[.135, 0], [.122, .09], [.13, .18], [.158, .25], [.152, .32], [.16, .38], [.135, .44], [.06, .48]] : [[.15, 0], [.152, .09], [.162, .2], [.188, .32], [.2, .41], [.17, .47], [.07, .52]];
    const torso = mesh(new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), 22), top, 0, hipY + .03, 0); torso.scale.z = .7;
    const cap = mesh(new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), top, 0, hipY + .03 + prof[prof.length - 2][1], 0); cap.scale.set(prof[prof.length - 2][0], .07, prof[prof.length - 2][0] * .7);
    if (F) [-1, 1].forEach(s => mesh(new T.SphereGeometry(.062, 14, 10), top, s * .058, hipY + .03 + .255, .075));
    if (L.top === 'shirt') { [-1, 1].forEach(s => { const c = mesh(new T.BoxGeometry(.07, .03, .05), M('#ffffff', .7), s * .035, shY + .03, .06); c.rotation.z = s * .5; }); for (let i = 0; i < 4; i++) mesh(new T.SphereGeometry(.008, 6, 4), M('#e7e7e7', .4), 0, shY - .06 - i * .08, (F ? .11 : .12)); }
    if (L.top === 'jacket') mesh(new T.BoxGeometry(.09, .34, .02), M('#f2f2f2', .8), 0, shY - .2, F ? .1 : .118);
    if (L.top === 'hoodie') { const hd = mesh(new T.TorusGeometry(.085, .035, 8, 18), top, 0, shY + .05, -.06); hd.rotation.x = 1.2; [-1, 1].forEach(s => mesh(new T.CylinderGeometry(.005, .005, .14, 4), M('#f2f2f2', .6), s * .03, shY - .05, F ? .1 : .115)); }
    /* cổ + đầu */
    mesh(new T.CylinderGeometry(.045, .052, .12, 12), skin, 0, shY + .06, 0);
    const H = new T.Group(); H.position.set(0, shY + .2, 0); root.add(H);
    const head = mesh(new T.SphereGeometry(.11, 26, 20), skin, 0, 0, 0, H); head.scale.set(F ? .9 : .94, 1.1, F ? .97 : 1);
    if (detail) {
      [-1, 1].forEach(s => {
        mesh(new T.SphereGeometry(.024, 10, 8), skin, s * .1, -.005, 0, H).scale.set(.5, 1, .8);
        mesh(new T.SphereGeometry(.018, 12, 10), M('#fbfbfb', .25), s * .038, .015, .088, H).scale.set(1.2, .8, .6);
        mesh(new T.SphereGeometry(.0105, 10, 8), M('#2a1c14', .2), s * .038, .015, .1, H);
        const br = mesh(new T.BoxGeometry(.042, .008, .01), hair, s * .04, .048, .098, H); br.rotation.z = s * (F ? -.12 : -.05);
        if (F) mesh(new T.BoxGeometry(.03, .004, .008), M('#141010', .5), s * .04, .03, .101, H);
      });
      const n = mesh(new T.ConeGeometry(.015, .045, 8), M(new T.Color(L.skin).multiplyScalar(.93).getStyle(), .6), 0, -.012, .108, H); n.rotation.x = Math.PI / 2 + .25;
      mesh(new T.BoxGeometry(.04, .009, .008), M(F ? '#c25b6a' : '#a45a50', .5), 0, -.055, .1, H);
    }
    /* tóc */
    const capH = (r, th, ry, rx, y, z) => { const o = mesh(new T.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, th), hair, 0, y || .01, z || 0, H); o.scale.set(F ? .95 : .98, 1.08, 1.02); if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; return o; };
    const hs = L.old ? 'short' : L.hs;
    if (hs !== 'buzz') capH(.118, Math.PI * .5, 0, 0, .012); else capH(.114, Math.PI * .47, 0, 0, .01);
    if (['short', 'undercut', 'curly', 'long', 'pony', 'bun'].includes(hs)) capH(.117, Math.PI * .5, 0, -.75, 0, -.006);
    if (hs === 'undercut') { const t = mesh(new T.SphereGeometry(.085, 16, 10), hair, 0, .075, .01, H); t.scale.set(1, .55, 1.05); }
    if (hs === 'curly') for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; mesh(new T.SphereGeometry(.032, 8, 6), hair, Math.cos(a) * .085, .07 + (i % 2) * .02, Math.sin(a) * .075, H); }
    if (hs === 'long' || hs === 'bob') { const o = mesh(new T.SphereGeometry(.126, 24, 16, Math.PI / 2 + .24 * Math.PI, Math.PI * 2 - .48 * Math.PI, 0, Math.PI * (hs === 'bob' ? .72 : .78)), hair, 0, .012, -.004, H); o.scale.set(.98, 1.1, 1.04); }
    if (hs === 'long') { const b = mesh(new T.CapsuleGeometry(.095, .26, 4, 12), hair, 0, -.2, -.065, H); b.scale.set(1.05, 1, .45); [-1, 1].forEach(s => { const st = mesh(new T.CapsuleGeometry(.03, .2, 4, 8), hair, s * .095, -.13, .02, H); st.rotation.z = s * .08; }); }
    if (hs === 'pony') { const t = mesh(new T.CapsuleGeometry(.033, .24, 4, 8), hair, 0, -.08, -.15, H); t.rotation.x = .35; mesh(new T.TorusGeometry(.028, .01, 6, 12), M('#e5484d', .5), 0, .03, -.125, H).rotation.x = 1.2; }
    if (hs === 'bun') { mesh(new T.SphereGeometry(.05, 14, 10), hair, 0, .1, -.07, H); }
    /* tay: vai → bắp tay → khuỷu → cẳng tay → bàn tay */
    const arms = [], elbows = []; const longSl = L.top !== 'tee';
    [-1, 1].forEach(s => {
      const A = new T.Group(); A.position.set(s * shX, shY, 0); A.rotation.z = s * .07; root.add(A);
      mesh(new T.SphereGeometry(F ? .055 : .062, 12, 10), top, 0, 0, 0, A);
      mesh(new T.CapsuleGeometry(F ? .043 : .05, .2, 4, 10), top, 0, -.14, 0, A);
      const E = new T.Group(); E.position.y = -.28; E.rotation.x = -.18; A.add(E);
      mesh(new T.CapsuleGeometry(F ? .036 : .042, .19, 4, 10), longSl ? top : skin, 0, -.12, 0, E);
      const hd = mesh(new T.SphereGeometry(.045, 12, 10), skin, 0, -.27, .005, E); hd.scale.set(.75, 1.25, .55);
      arms.push(A); elbows.push(E);
    });
    /* mũ, kính */
    if (L.hat === 'cap') { const c = mesh(new T.SphereGeometry(.126, 22, 12, 0, Math.PI * 2, 0, Math.PI * .5), M(L.hatc || '#c62828', .6), 0, .025, 0, H); c.scale.set(.98, 1, 1.03); const b = mesh(new T.CylinderGeometry(.09, .09, .012, 20, 1, false, -Math.PI / 2, Math.PI), M(L.hatc || '#c62828', .6), 0, .03, .07, H); b.scale.z = 1.2; }
    if (L.hat === 'beanie') { const b = mesh(new T.SphereGeometry(.128, 22, 14, 0, Math.PI * 2, 0, Math.PI * .55), M('#37474f', .95), 0, .03, 0, H); b.scale.y = 1.12; mesh(new T.TorusGeometry(.117, .018, 8, 26), M('#37474f', .95), 0, -.012, 0, H).rotation.x = Math.PI / 2; }
    if (L.hat === 'police') { mesh(new T.CylinderGeometry(.13, .12, .08, 20), M('#101a33', .6), 0, .1, 0, H); mesh(new T.CylinderGeometry(.13, .13, .02, 20), M('#111111', .4), 0, .06, .02, H); mesh(new T.CircleGeometry(.02, 10), M('#e0b84a', .3), 0, .1, .131, H); }
    if (L.glasses) { const fr = M('#111111', .3); const lens = L.glasses === 'sun' ? M('#0b0b0d', .1, { metalness: .4 }) : null; [-1, 1].forEach(s => { const t = mesh(new T.TorusGeometry(.024, .004, 6, 16), fr, s * .038, .015, .108, H); if (lens) mesh(new T.CircleGeometry(.023, 16), lens, s * .038, .015, .109, H); }); mesh(new T.BoxGeometry(.028, .004, .004), fr, 0, .02, .11, H); }
    if (F) root.scale.setScalar(.96);
    root.userData = { legs, knees, arms, elbows, head: H, ph: Math.random() * 6, look: L };
    return root;
  }
  /* bước đi: đùi đánh, gối gập khi chân đưa ra sau, tay đánh ngược chiều, khuỷu gập nhẹ */
  function animate(g, sp, dt) { const u = g.userData; if (!u || !u.legs) return; u.ph += dt * (3.2 + sp * 2.1); const a = Math.min(1, sp / 2.2) * (sp > 4.5 ? .85 : .6), s = Math.sin(u.ph);
    u.legs[0].rotation.x = s * a; u.legs[1].rotation.x = -s * a; u.knees[0].rotation.x = Math.max(0, -Math.cos(u.ph)) * a * 1.3; u.knees[1].rotation.x = Math.max(0, Math.cos(u.ph)) * a * 1.3;
    u.arms[0].rotation.x = -s * a * .75; u.arms[1].rotation.x = s * a * .75; u.elbows[0].rotation.x = -.18 - Math.max(0, s) * a * .5; u.elbows[1].rotation.x = -.18 - Math.max(0, -s) * a * .5;
    if (u.head) u.head.rotation.y = sp < .1 ? Math.sin(u.ph * .15) * .18 : 0; }
  window.EVAvatar = { build, animate, def, SKINS, HAIRC, HAIR_M, HAIR_F, TOPS, BOTS, COLORS };
})();
