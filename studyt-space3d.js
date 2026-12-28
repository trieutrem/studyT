/* StudyT Space 3D (v80) — nền vũ trụ 3D toàn màn hình cho trang đăng nhập Đăng ký học phần.
   Người xem lơ lửng giữa không gian: kéo để nhìn quanh 360° (cả trên lẫn dưới), cuộn/chụm để phóng to.
   Bấm vào bất kỳ thiên thể nào (hành tinh, Mặt Trời, Mặt Trăng, tiểu hành tinh, sao chổi, thiên hà, tinh vân, ngôi sao, trạm ISS) để xem thông tin.
   Mọi hình ảnh đều dựng bằng code (không tải ảnh ngoài); three.js tải từ CDN. Không có WebGL thì giữ nền tối tĩnh. */
(() => {
  'use strict';
  if (window.StudyTSpace) return;
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = () => document.documentElement.lang === 'en';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // nhiễu giá trị 3D (để vẽ bề mặt hành tinh liền mạch trên khối cầu)
  const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const c = (a, b, d) => hash(xi + a, yi + b, zi + d);
    const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u), x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
    return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
  }
  const fbm = (x, y, z, o = 5) => { let s = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); n += a; a *= .5; f *= 2.03; } return s / n; };

  const INFO = {
    sun: { n: 'Mặt Trời', t: 'Ngôi sao · sao lùn vàng (G2V)', f: [['Đường kính', '1,39 triệu km (gấp 109 lần Trái Đất)'], ['Nhiệt độ bề mặt', '≈ 5.500 °C'], ['Tuổi', '≈ 4,6 tỷ năm'], ['Ánh sáng tới Trái Đất', '8 phút 20 giây']], d: 'Chiếm 99,86% khối lượng Hệ Mặt Trời. Năng lượng đến từ phản ứng tổng hợp hạt nhân hydro thành heli ở lõi.' },
    earth: { n: 'Trái Đất', t: 'Hành tinh đất đá · hành tinh thứ 3', f: [['Đường kính', '12.742 km'], ['Cách Mặt Trời', '≈ 150 triệu km (1 AU)'], ['Một ngày / một năm', '24 giờ / 365,25 ngày'], ['Vệ tinh', '1 (Mặt Trăng)']], d: 'Nơi duy nhất được biết có sự sống. 71% bề mặt là nước, bầu khí quyển chủ yếu là nitơ và oxy.' },
    moon: { n: 'Mặt Trăng', t: 'Vệ tinh tự nhiên của Trái Đất', f: [['Đường kính', '3.474 km'], ['Cách Trái Đất', '384.400 km'], ['Một vòng quỹ đạo', '27,3 ngày'], ['Trọng lực', '≈ 1/6 Trái Đất']], d: 'Luôn quay một mặt về phía Trái Đất. Các miệng hố là dấu vết va chạm của thiên thạch suốt hàng tỷ năm.' },
    mars: { n: 'Sao Hỏa', t: 'Hành tinh đất đá · hành tinh thứ 4', f: [['Đường kính', '6.779 km'], ['Cách Mặt Trời', '≈ 228 triệu km'], ['Một ngày', '24 giờ 37 phút'], ['Núi cao nhất', 'Olympus Mons ≈ 22 km']], d: 'Màu đỏ do bụi oxit sắt. Có chỏm băng ở hai cực và dấu vết lòng sông cổ.' },
    jupiter: { n: 'Sao Mộc', t: 'Hành tinh khí khổng lồ · lớn nhất Hệ Mặt Trời', f: [['Đường kính', '139.820 km'], ['Cách Mặt Trời', '≈ 778 triệu km'], ['Một ngày', '9 giờ 56 phút'], ['Vệ tinh đã biết', '95']], d: 'Vết Đỏ Lớn là một cơn bão khổng lồ rộng hơn cả Trái Đất, đã tồn tại hàng trăm năm.' },
    saturn: { n: 'Sao Thổ', t: 'Hành tinh khí khổng lồ có vành đai', f: [['Đường kính', '116.460 km'], ['Cách Mặt Trời', '≈ 1,43 tỷ km'], ['Vành đai', 'chủ yếu là băng và đá'], ['Vệ tinh đã biết', '146']], d: 'Mật độ trung bình nhỏ hơn nước. Vành đai rộng hơn 280.000 km nhưng chỉ dày khoảng 10 m–1 km.' },
    neptune: { n: 'Sao Hải Vương', t: 'Hành tinh băng khổng lồ · xa Mặt Trời nhất', f: [['Đường kính', '49.244 km'], ['Cách Mặt Trời', '≈ 4,5 tỷ km'], ['Một năm', '165 năm Trái Đất'], ['Gió mạnh nhất', '≈ 2.100 km/h']], d: 'Màu xanh do khí metan hấp thụ ánh sáng đỏ. Là hành tinh được tìm ra nhờ tính toán toán học trước khi quan sát.' },
    ceres: { n: 'Ceres', t: 'Hành tinh lùn · vành đai tiểu hành tinh', f: [['Đường kính', '≈ 940 km'], ['Vị trí', 'giữa Sao Hỏa và Sao Mộc'], ['Một năm', '4,6 năm Trái Đất']], d: 'Vật thể lớn nhất trong vành đai tiểu hành tinh; có thể có nước đá bên dưới bề mặt.' },
    vesta: { n: 'Vesta', t: 'Tiểu hành tinh lớn', f: [['Đường kính', '≈ 525 km'], ['Vị trí', 'vành đai tiểu hành tinh'], ['Đặc biệt', 'sáng nhất vành đai']], d: 'Đôi khi có thể nhìn thấy bằng mắt thường. Có một miệng hố khổng lồ ở cực nam.' },
    comet: { n: 'Sao chổi', t: 'Khối băng, bụi và đá', f: [['Lõi', 'vài km, như “quả cầu tuyết bẩn”'], ['Đuôi', 'dài tới hàng triệu km'], ['Ví dụ', 'Halley quay lại mỗi ≈ 76 năm']], d: 'Khi đến gần Mặt Trời, băng thăng hoa tạo đầu sao chổi và đuôi luôn hướng ra xa Mặt Trời.' },
    andromeda: { n: 'Thiên hà Tiên Nữ (M31)', t: 'Thiên hà xoắn ốc', f: [['Khoảng cách', '≈ 2,5 triệu năm ánh sáng'], ['Số sao', '≈ 1.000 tỷ'], ['Đường kính', '≈ 220.000 năm ánh sáng']], d: 'Thiên hà lớn gần Ngân Hà nhất. Hai thiên hà sẽ va chạm và hợp nhất sau khoảng 4,5 tỷ năm.' },
    orion: { n: 'Tinh vân Lạp Hộ (M42)', t: 'Tinh vân phát xạ · vườn ươm sao', f: [['Khoảng cách', '≈ 1.344 năm ánh sáng'], ['Bề rộng', '≈ 24 năm ánh sáng'], ['Chòm sao', 'Lạp Hộ (Orion)']], d: 'Một đám mây khí và bụi khổng lồ nơi hàng nghìn ngôi sao mới đang được sinh ra.' },
    iss: { n: 'Trạm Vũ trụ Quốc tế (ISS)', t: 'Trạm vũ trụ có người ở', f: [['Độ cao', '≈ 420 km'], ['Một vòng quanh Trái Đất', '≈ 92 phút'], ['Tốc độ', '≈ 28.000 km/h']], d: 'Phòng thí nghiệm bay quanh Trái Đất, có phi hành gia sống và làm việc liên tục từ năm 2000.' },
    blackhole: { n: 'Hố đen', t: 'Vùng không-thời gian mà ánh sáng không thoát ra được', f: [['Ranh giới', 'chân trời sự kiện'], ['Đĩa bồi tụ', 'khí nóng tới hàng triệu độ'], ['Ví dụ', 'Sagittarius A* ở tâm Ngân Hà']], d: 'Hình thành khi lõi của một ngôi sao rất lớn sụp đổ. Ánh sáng quanh nó bị bẻ cong thành vòng sáng.' }
  };
  const NAMED = [['Sirius', 'Sao Thiên Lang', 'sao sáng nhất bầu trời đêm', '8,6', 'A1V · trắng xanh', 0xcfe0ff, -.29, 1.77], ['Betelgeuse', 'Betelgeuse', 'sao siêu khổng lồ đỏ trong chòm Lạp Hộ', '548', 'M1 · đỏ', 0xffa070, .13, 1.55], ['Rigel', 'Rigel', 'sao siêu khổng lồ xanh trong chòm Lạp Hộ', '860', 'B8 · xanh trắng', 0xb8ccff, -.14, 1.37], ['Vega', 'Sao Chức Nữ (Vega)', 'một trong những sao sáng nhất mùa hè', '25', 'A0V · trắng', 0xe6eeff, .67, 4.87], ['Polaris', 'Sao Bắc Cực (Polaris)', 'gần như đứng yên ở hướng bắc, dùng để định hướng', '433', 'F7 · vàng trắng', 0xfff2d8, 1.56, .66], ['Antares', 'Antares', 'trái tim đỏ của chòm Thiên Yết (Bọ Cạp)', '550', 'M1 · đỏ', 0xff8a5a, -.46, 4.32], ['Arcturus', 'Arcturus', 'sao khổng lồ cam sáng nhất bắc bán cầu', '37', 'K1 · cam', 0xffcf8a, .33, 3.73], ['Aldebaran', 'Aldebaran', 'mắt đỏ của chòm Kim Ngưu', '65', 'K5 · cam đỏ', 0xffb27a, .29, 1.2], ['Canopus', 'Canopus', 'sao sáng thứ hai bầu trời đêm', '310', 'A9 · trắng', 0xf2f2ff, -.92, 1.68], ['Capella', 'Capella', 'hệ bốn sao sáng trong chòm Ngự Phu', '43', 'G3 · vàng', 0xfff0c0, .8, 1.38]];

  let state = null;
  async function start(host) {
    if (state) { state.resume(); return; }
    if (window.StudyTNet && StudyTNet.save()) return; let T; try { T = await import(THREE_URL); } catch (_) { return; }
    const RL = window.StudyTReal, ask = RL ? RL.frame : (c, f) => requestAnimationFrame(f), drop = RL ? RL.drop : cancelAnimationFrame;
    const canvas = document.createElement('canvas'); canvas.className = 'sp-canvas'; canvas.tabIndex = -1; canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: RL ? RL.smooth() : true, powerPreference: 'high-performance' }); } catch (_) { canvas.remove(); return; }
    const small = Math.min(innerWidth, innerHeight) < 700;
    renderer.debug.checkShaderErrors = false; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75)); if (!RL && window.EVPerf) EVPerf.tune(renderer); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    const scene = new T.Scene(); const cam = new T.PerspectiveCamera(62, innerWidth / innerHeight, .1, 3000); cam.rotation.order = 'YXZ';
    const r = rng(2026);
    const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, c); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    // ánh sao mềm dùng chung
    const glowTex = (inner, outer) => ctex(256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, inner); g.addColorStop(.18, inner.replace(/[\d.]+\)$/, '.55)')); g.addColorStop(.45, outer); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });

    /* ---- bầu trời: dải Ngân Hà + tinh vân mờ (ảnh bao quanh 360°) ---- */
    const sky = ctex(small ? 2048 : 4096, small ? 1024 : 2048, (c, W, H) => {
      const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#02030a'); bg.addColorStop(.5, '#050816'); bg.addColorStop(1, '#02030a'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      const band = x => H / 2 + Math.sin(x / W * Math.PI * 2) * H * .2;
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 1500; i++) { const x = r() * W, y = band(x) + (r() - .5) * H * .18 * (r() + .3), rad = (24 + r() * 110) * W / 4096; const g = c.createRadialGradient(x, y, 0, x, y, rad); const hue = r() < .7 ? [160 + r() * 60, 170 + r() * 50, 255] : [255, 190 + r() * 40, 150]; g.addColorStop(0, `rgba(${hue[0] | 0},${hue[1] | 0},${hue[2] | 0},${.06 + r() * .08})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      [[.18, .3, '255,80,140'], [.62, .7, '80,160,255'], [.83, .36, '255,120,60'], [.4, .78, '120,90,255']].forEach(([fx, fy, col]) => { for (let i = 0; i < 70; i++) { const x = fx * W + (r() - .5) * W * .08, y = fy * H + (r() - .5) * H * .1, rad = (30 + r() * 110) * W / 4096; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(${col},${.03 + r() * .04})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } });
      for (let i = 0; i < (small ? 26000 : 60000); i++) { const inBand = r() < .55, x = r() * W, y = inBand ? band(x) + (r() - .5) * H * .22 * r() : r() * H, a = r() * (inBand ? .9 : .7), s = r() < .985 ? 1 : 2; c.fillStyle = `rgba(${200 + r() * 55 | 0},${200 + r() * 55 | 0},255,${a})`; c.fillRect(x, y, s * W / 4096 * 1.4, s * W / 4096 * 1.4); }
      c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 500; i++) { const x = r() * W, y = band(x) + (r() - .5) * H * .05, rad = (8 + r() * 40) * W / 4096; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, 'rgba(2,2,8,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    });
    sky.colorSpace = T.SRGBColorSpace;
    const skyM = new T.Mesh(new T.SphereGeometry(1500, 64, 32), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, depthWrite: false })); skyM.rotation.set(.5, 0, .3); scene.add(skyM);

    /* ---- sao 3D lấp lánh (bấm được) ---- */
    const NS = small ? 3500 : 7000, sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 3), ss = new Float32Array(NS), sph = new Float32Array(NS);
    const starCol = [[.75, .82, 1], [1, 1, 1], [1, .95, .82], [1, .82, .62], [1, .66, .5]];
    for (let i = 0; i < NS; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, d = 900 + r() * 300, s = Math.sqrt(1 - u * u); sp.set([Math.cos(a) * s * d, u * d, Math.sin(a) * s * d], i * 3); const k = starCol[Math.floor(r() ** 1.6 * 5)]; sc.set(k, i * 3); ss[i] = r() < .96 ? 1.4 + r() * 2.4 : 4 + r() * 4; sph[i] = r() * 6.28; }
    const sGeo = new T.BufferGeometry(); sGeo.setAttribute('position', new T.BufferAttribute(sp, 3)); sGeo.setAttribute('color', new T.BufferAttribute(sc, 3)); sGeo.setAttribute('size', new T.BufferAttribute(ss, 1)); sGeo.setAttribute('phase', new T.BufferAttribute(sph, 1));
    const starMat = new T.ShaderMaterial({ uniforms: { time: { value: 0 }, pr: { value: renderer.getPixelRatio() } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute float size;attribute float phase;attribute vec3 color;uniform float time;uniform float pr;varying vec3 vC;varying float vT;void main(){vC=color;vT=.72+.28*sin(time*(1.2+fract(phase)*2.)+phase*9.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=size*pr*vT;}',
      fragmentShader: 'varying vec3 vC;varying float vT;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);float a=smoothstep(.5,.0,d);a=a*a;float cross=max(0.,1.-abs(p.x)*14.)*max(0.,1.-abs(p.y)*2.)+max(0.,1.-abs(p.y)*14.)*max(0.,1.-abs(p.x)*2.);gl_FragColor=vec4(vC*(a+cross*.25)*vT,a);}' });
    const stars = new T.Points(sGeo, starMat); scene.add(stars);

    /* ---- ánh sáng ---- */
    const sunPos = new T.Vector3(-420, 120, -300);
    scene.add(new T.AmbientLight(0x223355, .35));
    const sunL = new T.PointLight(0xfff1dc, 3.2, 0, 0); sunL.position.copy(sunPos); scene.add(sunL);

    /* ---- bề mặt hành tinh vẽ bằng nhiễu (chia nhỏ để không treo trang) ---- */
    const tick = () => new Promise(res => setTimeout(res, 0));
    async function planetTex(w, h, fn, alpha) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const img = g.createImageData(w, h); const d = img.data;
      for (let y = 0; y < h; y++) { const lat = (.5 - y / h) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
        for (let x = 0; x < w; x++) { const lon = x / w * Math.PI * 2; const px = cl * Math.cos(lon), py = sl, pz = cl * Math.sin(lon); const o = fn(px, py, pz, lat, lon); const i = (y * w + x) * 4; d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = alpha ? o[3] : 255; }
        if (y % 48 === 47) await tick(); }
      g.putImageData(img, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { t, g, c };
    }
    const pick = []; // {obj, key | fn}
    const groupAll = new T.Group(); scene.add(groupAll);
    const atmo = (color, power, scale) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(color) }, p: { value: power } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide,
      vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 c;uniform float p;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-max(0.,dot(vN,vV)),p);gl_FragColor=vec4(c*f*1.6,f);}' });

    // Mặt Trời
    const sunTex = await planetTex(512, 256, (x, y, z) => { const n = fbm(x * 6, y * 6, z * 6, 4), m = fbm(x * 20 + 3, y * 20, z * 20, 3); const v = .65 + n * .45 + m * .15; return [255, clamp(150 + v * 90, 0, 255), clamp(40 + v * 60, 0, 255)]; });
    const sun = new T.Mesh(new T.SphereGeometry(26, 48, 32), new T.MeshBasicMaterial({ map: sunTex.t, toneMapped: false, color: 0xffd9a0 })); sun.position.copy(sunPos); groupAll.add(sun); pick.push({ obj: sun, key: 'sun' });
    [[200, 'rgba(255,240,200,1)', 'rgba(255,150,60,.25)'], [520, 'rgba(255,200,140,.5)', 'rgba(255,120,40,.08)']].forEach(([s, a, b]) => { const g = new T.Sprite(new T.SpriteMaterial({ map: glowTex(a, b), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); g.scale.setScalar(s); g.position.copy(sunPos); groupAll.add(g); });

    // Trái Đất (lớn, bên dưới) + mây + khí quyển + ISS
    const earthG = new T.Group(); earthG.position.set(0, -62, -46); earthG.rotation.z = .41; groupAll.add(earthG);
    const eTex = await planetTex(small ? 1024 : 1536, small ? 512 : 768, (x, y, z, lat) => {
      const n = fbm(x * 2.1 + 9, y * 2.1, z * 2.1, 6), al = Math.abs(lat);
      if (al > 1.28 - n * .25) return [236, 242, 250];
      if (n > .53) { const h = (n - .53) * 5, dry = fbm(x * 5, y * 5 + 4, z * 5, 3); const desert = al < .55 && dry > .55; return desert ? [196 - h * 40, 164 - h * 40, 112 - h * 30] : [52 + h * 70 + dry * 30, 102 + h * 30 - dry * 10, 46 + h * 20]; }
      const sh = clamp((n - .44) * 9, 0, 1); return [10 + sh * 30, 40 + sh * 90, 92 + sh * 90];
    });
    const earth = new T.Mesh(new T.SphereGeometry(40, 96, 64), new T.MeshStandardMaterial({ map: eTex.t, roughness: .75, metalness: 0 })); earthG.add(earth); pick.push({ obj: earth, key: 'earth' });
    const cTex = await planetTex(1024, 512, (x, y, z) => { const n = fbm(x * 3.2 + 20, y * 4.5, z * 3.2, 6); const a = clamp((n - .5) * 3.2, 0, 1) * 255; return [255, 255, 255, a]; }, true);
    const clouds = new T.Mesh(new T.SphereGeometry(40.5, 96, 64), new T.MeshStandardMaterial({ map: cTex.t, transparent: true, depthWrite: false, roughness: 1 })); earthG.add(clouds);
    earthG.add(new T.Mesh(new T.SphereGeometry(42.4, 64, 48), atmo(0x4aa8ff, 3.2)));
    const iss = new T.Group(); const metal = new T.MeshStandardMaterial({ color: 0xd9dde4, metalness: .7, roughness: .35 }), panel = new T.MeshStandardMaterial({ color: 0x2a3e7a, metalness: .4, roughness: .25, emissive: 0x0a1430 });
    iss.add(new T.Mesh(new T.CylinderGeometry(.08, .08, 1.2, 10).rotateZ(Math.PI / 2), metal)); [-1, 1].forEach(s => { [-.25, .25].forEach(o => { const p = new T.Mesh(new T.BoxGeometry(.5, .015, .22), panel); p.position.set(s * .75, 0, o); iss.add(p); }); }); iss.add(new T.Mesh(new T.CylinderGeometry(.11, .11, .5, 10), metal));
    iss.scale.setScalar(1.4); groupAll.add(iss); pick.push({ obj: iss, key: 'iss', pad: 3 });

    // Mặt Trăng
    const mTex = await planetTex(512, 256, (x, y, z) => { const n = fbm(x * 4, y * 4, z * 4, 5), m = fbm(x * 14 + 7, y * 14, z * 14, 3); const v = 120 + n * 90 - (n < .45 ? 40 : 0) + m * 30; return [v, v, v * .98]; });
    (() => { const g = mTex.g, rr = rng(4); for (let i = 0; i < 140; i++) { const x = rr() * 512, y = 30 + rr() * 196, rad = 1 + rr() ** 3 * 14; g.strokeStyle = 'rgba(230,230,230,.35)'; g.lineWidth = 1; g.fillStyle = 'rgba(60,60,60,.35)'; g.beginPath(); g.ellipse(x, y, rad, rad, 0, 0, 7); g.fill(); g.stroke(); } mTex.t.needsUpdate = true; })();
    const moon = new T.Mesh(new T.SphereGeometry(7, 48, 32), new T.MeshStandardMaterial({ map: mTex.t, roughness: 1 })); moon.position.set(58, 16, -92); groupAll.add(moon); pick.push({ obj: moon, key: 'moon' });

    // Sao Hỏa
    const marsTex = await planetTex(512, 256, (x, y, z, lat) => { const n = fbm(x * 3, y * 3, z * 3, 5), m = fbm(x * 9 + 2, y * 9, z * 9, 3); if (Math.abs(lat) > 1.32) return [235, 225, 220]; const dk = n > .58 ? .65 : 1; return [(170 + m * 60) * dk, (78 + m * 30) * dk, (42 + m * 18) * dk]; });
    const mars = new T.Mesh(new T.SphereGeometry(6, 48, 32), new T.MeshStandardMaterial({ map: marsTex.t, roughness: .95 })); mars.position.set(150, 36, 170); groupAll.add(mars); pick.push({ obj: mars, key: 'mars' });
    mars.add(new T.Mesh(new T.SphereGeometry(6.35, 48, 32), atmo(0xff9a6a, 4)));

    // Sao Mộc
    const jTex = await planetTex(1024, 512, (x, y, z, lat, lon) => { const tw = fbm(x * 2.5, y * 2.5, z * 2.5, 5); const b = Math.sin(lat * 22 + tw * 3.2) * .5 + .5, b2 = Math.sin(lat * 7 + tw * 1.5) * .5 + .5; let c = [lerp(178, 238, b) * lerp(.85, 1, b2), lerp(126, 222, b) * lerp(.85, 1, b2), lerp(84, 190, b) * lerp(.8, 1, b2)]; const dx = (lon - 1.2), dy = (lat + .38) * 2.4, e = dx * dx + dy * dy; if (e < .05) { const k = 1 - e / .05; c = [lerp(c[0], 200, k), lerp(c[1], 92, k), lerp(c[2], 60, k)]; } return c; });
    const jup = new T.Mesh(new T.SphereGeometry(30, 64, 48), new T.MeshStandardMaterial({ map: jTex.t, roughness: .9 })); jup.position.set(-230, -20, 220); jup.rotation.z = .05; groupAll.add(jup); pick.push({ obj: jup, key: 'jupiter' });

    // Sao Thổ + vành đai
    const sTex = await planetTex(512, 256, (x, y, z, lat) => { const tw = fbm(x * 2, y * 2, z * 2, 4); const b = Math.sin(lat * 18 + tw * 2) * .5 + .5; return [lerp(196, 236, b), lerp(166, 214, b), lerp(110, 160, b)]; });
    const satG = new T.Group(); satG.position.set(260, 70, -90); satG.rotation.set(.45, 0, .35); groupAll.add(satG);
    const sat = new T.Mesh(new T.SphereGeometry(20, 64, 48), new T.MeshStandardMaterial({ map: sTex.t, roughness: .9 })); satG.add(sat); pick.push({ obj: sat, key: 'saturn' });
    const ringTex = ctex(1024, 8, (c, w, h) => { const rr = rng(8); for (let x = 0; x < w; x++) { const f = x / w; let a = (f < .05 ? 0 : f < .45 ? .55 : f < .5 ? .1 : f < .9 ? .85 : f < .93 ? .05 : .5) * (.7 + rr() * .3); const v = 180 + rr() * 60; c.fillStyle = `rgba(${v + 30 | 0},${v + 10 | 0},${v - 30 | 0},${a})`; c.fillRect(x, 0, 1, h); } });
    const ringG = new T.RingGeometry(25, 46, 128, 1); const pos = ringG.attributes.position, uv = ringG.attributes.uv; for (let i = 0; i < pos.count; i++) { const d = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (d - 25) / 21, .5); }
    const ring = new T.Mesh(ringG, new T.MeshStandardMaterial({ map: ringTex, transparent: true, side: T.DoubleSide, roughness: .9, depthWrite: false })); ring.rotation.x = -Math.PI / 2; satG.add(ring); pick.push({ obj: ring, key: 'saturn' });

    // Sao Hải Vương
    const nTex = await planetTex(512, 256, (x, y, z, lat) => { const tw = fbm(x * 3, y * 3, z * 3, 4); const b = Math.sin(lat * 10 + tw * 2) * .5 + .5; return [lerp(40, 90, b), lerp(90, 150, b), lerp(200, 245, b)]; });
    const nep = new T.Mesh(new T.SphereGeometry(11, 48, 32), new T.MeshStandardMaterial({ map: nTex.t, roughness: .8 })); nep.position.set(-90, 160, 260); groupAll.add(nep); pick.push({ obj: nep, key: 'neptune' });
    nep.add(new T.Mesh(new T.SphereGeometry(11.6, 48, 32), atmo(0x6aa8ff, 3)));

    // vành đai tiểu hành tinh bao quanh người xem
    const rockGeo = new T.IcosahedronGeometry(1, 2); { const p = rockGeo.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = .72 + fbm(v.x * 1.6 + 3, v.y * 1.6, v.z * 1.6, 3) * .6; p.setXYZ(i, v.x * k, v.y * k * .85, v.z * k); } rockGeo.computeVertexNormals(); }
    const rockM = new T.MeshStandardMaterial({ color: 0x8a8278, roughness: 1, flatShading: true });
    const NR = small ? 260 : 520, rocks = new T.InstancedMesh(rockGeo, rockM, NR), rockData = [];
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
    for (let i = 0; i < NR; i++) { const a = r() * Math.PI * 2, d = 110 + r() * 60, y = (r() - .5) * 14, s = .4 + r() ** 3 * 4.2; rockData.push({ a, d, y, s, sp: (r() * .5 + .5) * .004, rot: new T.Vector3(r(), r(), r()), km: Math.round(1 + s * s * 18 + r() * 40), id: 1000 + Math.floor(r() * 899000) }); rocks.setColorAt(i, col.setHSL(.07, .1 + r() * .12, .3 + r() * .25)); }
    const beltG = new T.Group(); beltG.rotation.set(.32, 0, -.18); beltG.add(rocks); groupAll.add(beltG); pick.push({ obj: rocks, fn: id => { const d = rockData[id]; return { n: (EN() ? 'Asteroid ' : 'Tiểu hành tinh ') + d.id, t: EN() ? 'Main-belt asteroid' : 'Tiểu hành tinh · vành đai chính', f: [['Đường kính ước tính', '≈ ' + d.km.toLocaleString('vi-VN') + ' km'], ['Thành phần', ['đá silicat', 'đá và sắt–niken', 'cacbon tối màu'][d.id % 3]], ['Một vòng quanh Mặt Trời', (3 + (d.id % 30) / 10).toFixed(1).replace('.', ',') + ' năm']], d: 'Một trong hàng triệu mảnh đá còn sót lại từ thời Hệ Mặt Trời mới hình thành, nằm giữa Sao Hỏa và Sao Mộc.' }; } });
    [['ceres', 7, 0x7d7b78, 2.9, 128], ['vesta', 5, 0xa49c8e, 3.5, 118]].forEach(([key, s, c, a, d]) => { const m = new T.Mesh(rockGeo, new T.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })); m.scale.setScalar(s); m.position.set(Math.cos(a) * d, 2, Math.sin(a) * d); beltG.add(m); pick.push({ obj: m, key }); m.userData.spin = true; });

    // sao chổi
    const comet = new T.Group(); comet.position.set(110, 70, -170); groupAll.add(comet);
    const nucleus = new T.Mesh(new T.IcosahedronGeometry(1.4, 2), new T.MeshStandardMaterial({ color: 0xbfd6e6, roughness: .7, emissive: 0x335566, emissiveIntensity: .6 })); comet.add(nucleus);
    const coma = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(210,240,255,1)', 'rgba(90,170,255,.2)'), blending: T.AdditiveBlending, transparent: true, depthWrite: false })); coma.scale.setScalar(16); comet.add(coma);
    const tailTex = ctex(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(190,230,255,.9)'); g.addColorStop(.3, 'rgba(120,190,255,.35)'); g.addColorStop(1, 'rgba(60,120,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, h); });
    const tail = new T.Mesh(new T.ConeGeometry(7, 90, 32, 1, true), new T.MeshBasicMaterial({ map: tailTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); tail.geometry.translate(0, -45, 0); tail.geometry.rotateX(Math.PI); comet.add(tail);
    const awayFromSun = new T.Vector3().subVectors(comet.position, sunPos).normalize(); tail.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), awayFromSun);
    pick.push({ obj: nucleus, key: 'comet', pad: 6 }); pick.push({ obj: tail, key: 'comet' });

    // thiên hà Tiên Nữ (đám mây điểm xoắn ốc)
    const NG = small ? 9000 : 18000, gp = new Float32Array(NG * 3), gc = new Float32Array(NG * 3), gs = new Float32Array(NG), gph = new Float32Array(NG);
    for (let i = 0; i < NG; i++) { const arm = i % 2, t = r() ** .7, ang = t * 9 + arm * Math.PI + (r() - .5) * .7 * (1 - t * .5), rad = t * 60 + r() * 4; const core = r() < .25; const R2 = core ? r() ** 2 * 12 : rad, A = core ? r() * 6.28 : ang; gp.set([Math.cos(A) * R2, (r() - .5) * (core ? 5 : 2), Math.sin(A) * R2], i * 3); const k = core ? [1, .88, .7] : (r() < .7 ? [.7, .8, 1] : [1, .7, .85]); gc.set(k, i * 3); gs[i] = 1 + r() * 2.2; gph[i] = r() * 6; }
    const gGeo = new T.BufferGeometry(); gGeo.setAttribute('position', new T.BufferAttribute(gp, 3)); gGeo.setAttribute('color', new T.BufferAttribute(gc, 3)); gGeo.setAttribute('size', new T.BufferAttribute(gs, 1)); gGeo.setAttribute('phase', new T.BufferAttribute(gph, 1));
    const gal = new T.Points(gGeo, starMat); const galG = new T.Group(); galG.position.set(-380, 260, -420); galG.add(gal); galG.lookAt(0, 0, 0); galG.rotateX(1.1); groupAll.add(galG);
    const galCore = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(255,235,200,1)', 'rgba(255,200,150,.15)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); galCore.scale.setScalar(70); galG.add(galCore);
    const galHit = new T.Mesh(new T.SphereGeometry(55, 12, 8), new T.MeshBasicMaterial({ visible: false })); galG.add(galHit); pick.push({ obj: galHit, key: 'andromeda' });

    // tinh vân Lạp Hộ
    const nebTex = ctex(512, 512, (c, w) => { const rr = rng(12); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 260; i++) { const a = rr() * 6.28, d = rr() ** 1.5 * 200, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d * .8, rad = 20 + rr() * 80; const g = c.createRadialGradient(x, y, 0, x, y, rad); const col = rr() < .5 ? '255,90,150' : rr() < .6 ? '90,170,255' : '255,180,120'; g.addColorStop(0, `rgba(${col},${.05 + rr() * .07})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(w / 2 + (rr() - .5) * 160, w / 2 + (rr() - .5) * 120, 2, 2); } });
    const neb = new T.Sprite(new T.SpriteMaterial({ map: nebTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); neb.scale.setScalar(260); neb.position.set(420, -140, 300); groupAll.add(neb); pick.push({ obj: neb, key: 'orion' });

    // hố đen + đĩa bồi tụ
    const bh = new T.Group(); bh.position.set(-300, -220, 120); bh.lookAt(0, 0, 0); groupAll.add(bh);
    const diskTex = ctex(512, 512, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, w * .12, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.08, 'rgba(255,250,220,1)'); g.addColorStop(.25, 'rgba(255,170,70,.9)'); g.addColorStop(.55, 'rgba(200,70,30,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); const rr = rng(2); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(0,0,0,${rr() * .5})`; c.lineWidth = 1 + rr() * 3; c.beginPath(); c.arc(w / 2, w / 2, w * (.16 + rr() * .32), rr() * 6, rr() * 6 + 1 + rr() * 2); c.stroke(); } });
    const disk = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ map: diskTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false })); disk.rotation.x = 1.25; bh.add(disk);
    const halo = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshBasicMaterial({ map: diskTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); bh.add(halo);
    const hole = new T.Mesh(new T.SphereGeometry(13, 32, 24), new T.MeshBasicMaterial({ color: 0x000000 })); bh.add(hole); pick.push({ obj: hole, key: 'blackhole', pad: 10 }); pick.push({ obj: disk, key: 'blackhole' });

    // các ngôi sao có tên
    const named = NAMED.map(([id, vi, about, ly, cls, c, dec, ra]) => { const d = 800, v = new T.Vector3(Math.cos(dec) * Math.cos(ra * 1.7), Math.sin(dec), Math.cos(dec) * Math.sin(ra * 1.7)).multiplyScalar(d); const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(255,255,255,1)', `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},.35)`), color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.scale.setScalar(26); s.position.copy(v); groupAll.add(s); pick.push({ obj: s, fn: () => ({ n: vi, t: (EN() ? 'Star · ' : 'Ngôi sao · ') + cls, f: [['Khoảng cách', '≈ ' + ly + ' năm ánh sáng'], ['Loại quang phổ', cls]], d: vi + ' là ' + about + '.' }) }); return s; });

    // sao băng
    const meteors = []; const metTex = ctex(256, 8, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    function spawnMeteor() { const m = new T.Mesh(new T.PlaneGeometry(40, .5), new T.MeshBasicMaterial({ map: metTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); const dir = new T.Vector3(r() - .5, r() * .6 - .1, r() - .5).normalize(); m.position.copy(dir.multiplyScalar(500)); m.lookAt(0, 0, 0); m.rotateZ(r() * 6.28); m.userData = { v: new T.Vector3(r() - .5, -r() * .6, r() - .5).normalize().multiplyScalar(9), life: 0 }; scene.add(m); meteors.push(m); }

    /* ---- điều khiển nhìn quanh ---- */
    const V = { yaw: .15, pitch: -.18, fov: 62 }, cur = { yaw: .15, pitch: -.18, fov: 62 };
    let lastInput = -99, focus = null;
    const ptrs = new Map(); let pinch0 = 0, fov0 = 62, moved = 0, vYaw = 0, vPitch = 0;
    const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
    const tip = document.createElement('div'); tip.className = 'sp-tip'; tip.hidden = true; host.append(tip);
    const ray = new T.Raycaster(); ray.params.Points.threshold = 6; const ndc = new T.Vector2();
    function hitAt(x, y) {
      ndc.set(x / innerWidth * 2 - 1, -y / innerHeight * 2 + 1); ray.setFromCamera(ndc, cam);
      let best = null, bd = 1e9;
      pick.forEach(p => { const hs = ray.intersectObject(p.obj, false); if (hs.length && hs[0].distance < bd) { bd = hs[0].distance; best = { p, h: hs[0] }; } });
      if (!best) { // nới rộng cho vật thể nhỏ (ISS, sao chổi, hố đen)
        pick.filter(p => p.pad).forEach(p => { const w = new T.Vector3(); p.obj.getWorldPosition(w); const dd = ray.ray.distanceToPoint(w); if (dd < p.pad && w.distanceTo(cam.position) < bd) { bd = w.distanceTo(cam.position); best = { p, h: { point: w } }; } });
      }
      if (best) return best;
      const hs = ray.intersectObject(stars, false); if (hs.length) return { star: hs[0].index, h: hs[0] };
      return null;
    }
    function infoFor(hit) {
      if (hit.star != null) { const i = hit.star, k = sc[i * 3 + 2] > .9 && sc[i * 3] < .9 ? 'B · xanh trắng' : sc[i * 3 + 1] < .75 ? 'M · đỏ' : sc[i * 3 + 1] < .9 ? 'K · cam' : sc[i * 3 + 2] < .9 ? 'G · vàng' : 'F · trắng'; const ly = Math.round(30 + (hash(i, 3, 7) ** 2) * 4000); return { n: 'HD ' + (10000 + i * 37 % 89999), t: (EN() ? 'Star · ' : 'Ngôi sao · lớp ') + k, f: [['Khoảng cách', '≈ ' + ly.toLocaleString('vi-VN') + ' năm ánh sáng'], ['Nhiệt độ bề mặt', '≈ ' + ({ B: 20000, F: 7000, G: 5600, K: 4500, M: 3200 }[k[0]]).toLocaleString('vi-VN') + ' K'], ['Độ sáng', ss[i] > 3 ? 'sáng, dễ thấy bằng mắt thường' : 'mờ, cần ống nhòm']], d: 'Một trong hàng trăm tỷ ngôi sao của dải Ngân Hà. Ánh sáng bạn thấy đã rời ngôi sao này từ ' + ly.toLocaleString('vi-VN') + ' năm trước.' }; }
      return hit.p.fn ? hit.p.fn(hit.h.instanceId) : INFO[hit.p.key];
    }
    const nameOf = hit => hit ? (hit.star != null ? 'Ngôi sao' : (hit.p.fn ? hit.p.fn(hit.h.instanceId).n : INFO[hit.p.key].n)) : '';
    // khung thông tin
    const card = document.createElement('aside'); card.className = 'sp-info'; card.hidden = true; card.setAttribute('aria-live', 'polite');
    card.innerHTML = '<button type="button" class="sp-x" aria-label="Đóng thông tin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><small class="sp-type"></small><h3></h3><dl></dl><p></p>';
    host.append(card); card.querySelector('.sp-x').addEventListener('click', () => { card.hidden = true; focus = null; });
    function show(info, point) {
      card.querySelector('.sp-type').textContent = info.t; card.querySelector('h3').textContent = info.n; const dl = card.querySelector('dl'); dl.replaceChildren();
      info.f.forEach(([a, b]) => { const w = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; w.append(dt, dd); dl.append(w); });
      card.querySelector('p').textContent = info.d; card.hidden = false; card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
      if (point) { const d = point.clone().sub(cam.position).normalize(); focus = { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(clamp(d.y, -1, 1)) }; }
    }
    const isUI = e => e.target !== canvas;
    addEventListener('pointerdown', e => { if (isUI(e) || !running) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; lastInput = now(); focus = null; canvas.classList.add('grab'); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); fov0 = V.fov; } });
    addEventListener('pointermove', e => {
      if (!running) return;
      const p = ptrs.get(e.pointerId);
      if (!p) { if (e.pointerType === 'mouse' && !isUI(e)) { const h = hitAt(e.clientX, e.clientY); canvas.style.cursor = h ? 'pointer' : ''; tip.hidden = !h; if (h) { tip.textContent = nameOf(h); tip.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 12}px)`; } } else tip.hidden = true; return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); lastInput = now();
      if (ptrs.size === 1) { const k = V.fov / 62 * .0042; vYaw = dx * k; vPitch = dy * k; V.yaw += vYaw; V.pitch = clamp(V.pitch + vPitch, -1.5, 1.5); }
      else if (ptrs.size === 2 && pinch0) { const [a, b] = [...ptrs.values()]; V.fov = clamp(fov0 * pinch0 / Math.hypot(a.x - b.x, a.y - b.y), 22, 88); }
    });
    const up = e => { const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId); if (!ptrs.size) canvas.classList.remove('grab'); pinch0 = 0;
      if (moved < 6 && e.type === 'pointerup') { const h = hitAt(e.clientX, e.clientY); if (h) show(infoFor(h), h.h.point ? h.h.point.clone() : null); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); V.fov = clamp(V.fov * Math.exp(e.deltaY * .001), 22, 88); lastInput = now(); }, { passive: false });
    addEventListener('keydown', e => { if (!running || e.target.closest && e.target.closest('input,textarea,select,button')) return; if (e.key === 'Escape') { card.hidden = true; focus = null; } });
    const onResize = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    addEventListener('resize', onResize); onResize();

    const gov = RL ? RL.governor(renderer, scene, renderer.getPixelRatio()) : null;
    let raf = 0, running = true, prev = now(), nextMet = 3;
    function frame() {
      raf = 0; if (!running || document.hidden) return;
      const t = now(), dt = Math.min(.09, t - prev), beat = dt * 60; prev = t;
      const idle = t - lastInput > 5 && !reduced();
      if (!ptrs.size) { V.yaw += vYaw; V.pitch = clamp(V.pitch + vPitch, -1.5, 1.5); vYaw *= .92 ** beat; vPitch *= .92 ** beat; }
      if (idle && !focus) { V.yaw += dt * .012; V.pitch = lerp(V.pitch, -.12 + Math.sin(t * .05) * .12, dt * .1); }
      if (focus) { let dy = focus.yaw - V.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); V.yaw += dy * Math.min(1, dt * 2.4); V.pitch += (clamp(focus.pitch, -1.5, 1.5) - V.pitch) * Math.min(1, dt * 2.4); if (Math.abs(dy) < .002) focus = null; }
      const f = Math.min(1, dt * 9); cur.yaw = lerp(cur.yaw, V.yaw, f); cur.pitch = lerp(cur.pitch, V.pitch, f); cur.fov = lerp(cur.fov, V.fov, Math.min(1, dt * 6));
      cam.rotation.set(cur.pitch, cur.yaw, 0); if (Math.abs(cam.fov - cur.fov) > .01) { cam.fov = cur.fov; cam.updateProjectionMatrix(); }
      starMat.uniforms.time.value = t;
      const spin = reduced() ? .2 : 1;
      earth.rotation.y += dt * .012 * spin; clouds.rotation.y += dt * .016 * spin; sun.rotation.y += dt * .01; jup.rotation.y += dt * .02 * spin; sat.rotation.y += dt * .018 * spin; mars.rotation.y += dt * .015; nep.rotation.y += dt * .012; moon.rotation.y += dt * .004;
      const ia = t * .05 * spin; iss.position.set(earthG.position.x + Math.cos(ia) * 47, earthG.position.y + Math.sin(ia) * 14 + 8, earthG.position.z + Math.sin(ia) * 47); iss.rotation.set(t * .2, ia, .3);
      rockData.forEach((d, i) => { d.a += d.sp * dt * spin; e.set(d.rot.x * t * .3, d.rot.y * t * .3, d.rot.z); q.setFromEuler(e); m4.compose(new T.Vector3(Math.cos(d.a) * d.d, d.y, Math.sin(d.a) * d.d), q, new T.Vector3(d.s, d.s, d.s)); rocks.setMatrixAt(i, m4); }); rocks.instanceMatrix.needsUpdate = true;
      beltG.children.forEach(m => { if (m.userData.spin) m.rotation.y += dt * .1; });
      gal.rotation.y += dt * .01; disk.rotation.z += dt * .25; halo.lookAt(cam.position); halo.material.opacity = .6 + Math.sin(t * 2) * .1;
      nucleus.rotation.y += dt * .3; coma.material.opacity = .85 + Math.sin(t * 3) * .1;
      named.forEach((s, i) => { s.material.opacity = .85 + Math.sin(t * 2.3 + i * 1.7) * .15; });
      if (!reduced() && t > nextMet) { spawnMeteor(); nextMet = t + 2.5 + r() * 6; }
      for (let i = meteors.length - 1; i >= 0; i--) { const m = meteors[i]; m.userData.life += dt; m.position.addScaledVector(m.userData.v, dt * 60); m.material.opacity = Math.sin(Math.min(1, m.userData.life / 1.2) * Math.PI); if (m.userData.life > 1.2) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); meteors.splice(i, 1); } }
      if (gov) gov.tick(); renderer.render(scene, cam); raf = ask(canvas, frame);
    }
    const onVis = () => { if (!document.hidden && running && !raf) { prev = now(); raf = ask(canvas, frame); } };
    document.addEventListener('visibilitychange', onVis);
    host.classList.add('sp-ready');
    raf = ask(canvas, frame);
    state = {
      pause() { running = false; drop(raf); raf = 0; card.hidden = true; tip.hidden = true; },
      resume() { if (!running) { running = true; prev = now(); raf = ask(canvas, frame); } }
    };
  }

  /* gắn vào trang đăng nhập: chỉ chạy khi form đăng nhập đang hiện */
  function boot() {
    const form = document.getElementById('portal-login'); if (!form) return;
    let host = document.querySelector('.sp-host'); if (!host) { host = document.createElement('div'); host.className = 'sp-host'; document.body.prepend(host); }
    const sync = () => { const on = !form.hidden; document.body.classList.toggle('portal-space', on); if (on) start(host); else if (state) state.pause(); };
    new MutationObserver(sync).observe(form, { attributes: true, attributeFilter: ['hidden'] }); sync();
  }
  window.StudyTSpace = { start };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
