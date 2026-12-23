/* StudyT v95 — các cảnh nền vẽ bằng canvas 2D, chép từ Mech Solver AI:
   lưới đàn hồi (Sáng, Tối), đồi thông và tuyết (Tuyết), hình kỹ thuật tự vẽ (Bản vẽ), phấn viết dần (Bảng phấn), hoa đào hoa mai rơi (Tết). */
(function () {
  'use strict';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function mesh(g, W, H, mouse) {
    const C = W < 700 ? 24 : 44, R = 24;
    const z = new Float32Array(C * R), v = new Float32Array(C * R), px = new Float32Array(C * R), py = new Float32Array(C * R);
    const line = css('--st-mesh') || 'rgba(37,99,235,.2)', hot = css('--st-mesh-hot') || '#2563eb';
    let next = 1.5;
    const horizon = H * 0.12;
    const depth = r => 1 / (1 + (1 - r / (R - 1)) * 2.1);
    const far = depth(0);
    const push = (c0, r0, f) => {
      for (let r = Math.max(1, r0 - 3); r <= Math.min(R - 2, r0 + 3); r++)
        for (let c = Math.max(1, c0 - 3); c <= Math.min(C - 2, c0 + 3); c++) v[r * C + c] += f * Math.exp(-((c - c0) ** 2 + (r - r0) ** 2) / 3.2);
    };
    return (dt, still) => {
      if (!still) {
        next -= dt;
        if (next < 0) { next = 3 + Math.random() * 3; push(2 + Math.floor(Math.random() * (C - 4)), 6 + Math.floor(Math.random() * (R - 8)), 0.5); }
        if (mouse.x >= 0) {
          let best = 1e9, at = 0;
          for (let i = 0; i < z.length; i++) { const d = (px[i] - mouse.x) ** 2 + (py[i] - mouse.y) ** 2; if (d < best) { best = d; at = i; } }
          if (best < 3600) push(at % C, Math.floor(at / C), 0.085);
        }
        // Phương trình truyền sóng có nền đàn hồi và cản nhớt
        for (let n = 0; n < 2; n++) {
          for (let r = 1; r < R - 1; r++) for (let c = 1; c < C - 1; c++) {
            const i = r * C + c;
            v[i] += 0.11 * (z[i - 1] + z[i + 1] + z[i - C] + z[i + C] - 4 * z[i]) - 0.012 * z[i];
            v[i] *= 0.976;
          }
          for (let i = 0; i < z.length; i++) z[i] += v[i] * 0.5;
        }
      }
      for (let r = 0; r < R; r++) {
        const p = depth(r), y = horizon + (H * 1.06 - horizon) * ((p - far) / (1 - far));
        for (let c = 0; c < C; c++) { const i = r * C + c; px[i] = W / 2 + (c / (C - 1) - 0.5) * W * 1.9 * p; py[i] = y + z[i] * 46 * p; }
      }
      g.clearRect(0, 0, W, H);
      g.lineWidth = 1; g.strokeStyle = line;
      for (let r = 0; r < R; r++) {
        g.globalAlpha = 0.12 + 0.88 * (r / (R - 1));
        g.beginPath();
        for (let c = 0; c < C; c++) { const i = r * C + c; if (c) g.lineTo(px[i], py[i]); else g.moveTo(px[i], py[i]); }
        if (r < R - 1) for (let c = 0; c < C; c++) { const i = r * C + c; g.moveTo(px[i], py[i]); g.lineTo(px[i + C], py[i + C]); }
        g.stroke();
      }
      // Nút võng nhiều thì sáng lên, như bản đồ chuyển vị
      g.fillStyle = hot;
      for (let i = 0; i < z.length; i++) {
        const a = Math.min(1, Math.abs(z[i]) * 1.1);
        if (a < 0.12) continue;
        g.globalAlpha = a; g.beginPath(); g.arc(px[i], py[i], 1 + 1.6 * a, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    };
  }

  function snow(g, f, W, H, mouse) {
    const make = (n, r0, r1) => Array.from({ length: n }, () => { const k = Math.random(); return { x: Math.random() * W, y: Math.random() * H, r: r0 + (r1 - r0) * k, v: 24 + 52 * k, a: Math.random() * 7, w: 0.6 + Math.random() }; });
    const backs = make(Math.min(170, Math.round((W * H) / 8000)), 0.8, 2.8);
    const fronts = make(Math.min(26, Math.round(W / 55)), 2.4, 6.5);
    const hills = ['#123c28', '#1a5035', '#266844'];
    const lights = ['#ff4d5e', '#f2cc6b', '#fffaf0'];
    let t = 0, shift = 0;
    /** Cây thông ba tầng, tuyết đọng trên từng tầng, có đèn nhấp nháy */
    const pine = (x, y, h, body, seed) => {
      for (let k = 2; k >= 0; k--) {
        const top = y - h + k * h * 0.24, w = h * (0.17 + k * 0.09), low = top + h * 0.42;
        g.fillStyle = body; g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, low); g.lineTo(x - w, low); g.fill();
        g.fillStyle = 'rgba(255,250,240,.8)';
        g.beginPath(); g.moveTo(x, top); g.lineTo(x + w * 0.42, top + h * 0.176); g.lineTo(x + w * 0.12, top + h * 0.13); g.lineTo(x - w * 0.16, top + h * 0.19); g.lineTo(x - w * 0.42, top + h * 0.176); g.fill();
        g.fillStyle = lights[(seed + k) % 3];
        g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + seed + k * 2);
        g.beginPath(); g.arc(x + (k % 2 ? -1 : 1) * w * 0.45, low - h * 0.07, Math.max(1.2, h * 0.028), 0, 7); g.fill();
        g.globalAlpha = 1;
      }
    };
    const step = (list, dt) => {
      for (const s of list) {
        s.a += dt * s.w; s.x += (Math.sin(s.a) * 14 + mouse.vx * s.r * 7) * dt; s.y += s.v * dt;
        if (s.y > H + 8) { s.y = -8; s.x = Math.random() * W; }
        if (s.x > W + 8) s.x = -8; if (s.x < -8) s.x = W + 8;
      }
    };
    return (dt, still) => {
      t += dt;
      if (!still) { step(backs, dt); step(fronts, dt); }
      shift += ((mouse.x < 0 ? 0 : mouse.x / W - 0.5) - shift) * 0.05;
      g.clearRect(0, 0, W, H);
      hills.forEach((color, k) => {
        const base = H * (0.8 + k * 0.07), move = shift * -(18 + k * 26);
        const ground = x => { const u = (x + move) / (420 - k * 60) + k * 2.3; return base - Math.sin(u) * (26 - k * 5) - Math.sin(u * 2.3 + 1) * 9; };
        if (k) for (let n = 0; n * 210 < W + 420; n++) { const x = n * 210 + ((n * 97 + k * 61) % 130) - move; pine(x, ground(x) + 8, 52 + k * 26 + ((n * 53) % 30), k === 1 ? '#0f4a2c' : '#0b3a22', n + k); }
        g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, ground(x));
        g.lineTo(W, H); g.fill();
      });
      g.fillStyle = '#fff';
      for (const s of backs) { g.globalAlpha = 0.35 + s.r * 0.2; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      f.clearRect(0, 0, W, H);
      f.fillStyle = '#fffaf0';
      mouse.falls = mouse.falls.filter(c => c.t < 1);
      for (const c of mouse.falls) { c.t += dt; c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt; f.globalAlpha = 1 - c.t; f.beginPath(); f.arc(c.x, c.y, c.r, 0, 7); f.fill(); }
      f.strokeStyle = '#fff'; f.lineCap = 'round';
      for (const s of fronts) { // bông tuyết sáu cánh, mờ để không che chữ
        f.save(); f.translate(s.x, s.y); f.rotate(s.a * 0.5); f.globalAlpha = 0.5; f.lineWidth = Math.max(0.8, s.r * 0.2);
        f.beginPath();
        for (let k = 0; k < 6; k++) {
          const c = Math.cos((k * Math.PI) / 3), n = Math.sin((k * Math.PI) / 3);
          f.moveTo(0, 0); f.lineTo(c * s.r, n * s.r);
          for (const q of [-1, 1]) { const b = (k * Math.PI) / 3 + q * 0.75; f.moveTo(c * s.r * 0.55, n * s.r * 0.55); f.lineTo(c * s.r * 0.55 + Math.cos(b) * s.r * 0.35, n * s.r * 0.55 + Math.sin(b) * s.r * 0.35); }
        }
        f.stroke(); f.restore();
      }
      f.globalAlpha = 1;
    };
  }


  /* ---------- Bản vẽ: hình kỹ thuật tự vẽ dần bằng nét trắng, con trỏ có hai đường gióng kèm toạ độ ---------- */
  const arc = (cx, cy, r, a = 0, b = Math.PI * 2, ry = r) => Array.from({ length: 49 }, (_, i) => { const t = a + ((b - a) * i) / 48; return [cx + r * Math.cos(t), cy + ry * Math.sin(t)]; }).flat();
  const dim = (x0, x1, y) => [{ p: [x0, y - 7, x0, y + 7] }, { p: [x0, y, x1, y] }, { p: [x1, y - 7, x1, y + 7] }, { p: [x0 + 9, y - 3, x0, y, x0 + 9, y + 3] }, { p: [x1 - 9, y - 3, x1, y, x1 - 9, y + 3] }];
  const B_BEAM = [
    { p: [-190, -8, 190, -8, 190, 8, -190, 8, -190, -8], w: 1.6 }, { p: [-170, 8, -186, 36, -154, 36, -170, 8] }, { p: [150, 8, 134, 32, 166, 32, 150, 8] }, { p: arc(142, 37, 5) }, { p: arc(158, 37, 5) },
    { p: [-196, 36, -144, 36] }, { p: [126, 43, 174, 43] }, { p: [-20, -70, -20, -10] }, { p: [-26, -22, -20, -10, -14, -22] }, { p: [-215, 0, 215, 0], dash: true }, ...dim(-170, -20, 66), ...dim(-20, 150, 66)
  ];
  const B_SECTION = [
    { p: [-58, -86, 58, -86, 58, -66, 9, -66, 9, 66, 58, 66, 58, 86, -58, 86, -58, 66, -9, 66, -9, -66, -58, -66, -58, -86], w: 1.6 }, { p: [-86, 0, 86, 0], dash: true }, { p: [0, -112, 0, 112], dash: true },
    ...Array.from({ length: 7 }, (_, i) => ({ p: [-9, 56 - i * 18, 9, 38 - i * 18] })), ...dim(-58, 58, 118)
  ];
  const B_TUBE = [{ p: arc(0, 0, 78), w: 1.6 }, { p: arc(0, 0, 54), w: 1.6 }, { p: [-100, 0, 100, 0], dash: true }, { p: [0, -100, 0, 100], dash: true }, { p: arc(0, 0, 92, -2.5, -0.7) }, { p: [60, -66, 70, -59, 70, -72] }, { p: [0, 0, 55, 55] }, { p: [45, 51, 55, 55, 51, 45] }];
  const B_TRUSS = [{ p: [-180, 40, 180, 40], w: 1.6 }, { p: [-120, -40, 120, -40], w: 1.6 }, { p: [-180, 40, -120, -40, -60, 40, 0, -40, 60, 40, 120, -40, 180, 40], w: 1.6 }, ...[-180, -60, 60, 180].map(x => ({ p: arc(x, 40, 5) })), ...[-120, 0, 120].map(x => ({ p: arc(x, -40, 5) })), ...dim(-180, 180, 74)];
  const lineLen = l => { let s = 0; for (let i = 2; i < l.p.length; i += 2) s += Math.hypot(l.p[i] - l.p[i - 2], l.p[i + 1] - l.p[i - 1]); return s; };
  const B_TOTAL = new Map([B_BEAM, B_SECTION, B_TUBE, B_TRUSS].map(f => [f, f.reduce((s, l) => s + lineLen(l), 0)]));

  function blueprint(g, W, H, mouse) {
    const k = W < 700 ? 0.62 : 1, left = W >= 1024 ? 240 : 0;
    const spots = [
      { f: B_BEAM, x: left + (W - left) * 0.26, y: H * 0.8, d: 0 }, { f: B_SECTION, x: W - 130 * k, y: H * 0.42, d: 1.4 },
      { f: B_TUBE, x: left + 110 * k, y: H * 0.38, d: 2.6 }, { f: B_TRUSS, x: W - 230 * k, y: H * 0.86, d: 3.8 }
    ];
    let t = 0;
    return (dt, still) => {
      t += dt;
      g.clearRect(0, 0, W, H);
      g.strokeStyle = g.fillStyle = '#dcebff'; g.lineJoin = 'round';
      for (const s of spots) {
        // Vẽ trong 5 giây, giữ 12 giây, mờ đi rồi vẽ lại
        const u = (((t - s.d) % 19) + 19) % 19;
        const part = still ? 1 : t < s.d ? 0 : Math.min(1, u / 5);
        if (!part) continue;
        let rest = B_TOTAL.get(s.f) * part;
        g.save(); g.translate(s.x, s.y); g.scale(k, k);
        g.globalAlpha = 0.34 * (still || u < 17 ? 1 : (19 - u) / 2);
        for (const l of s.f) {
          if (rest <= 0) break;
          g.lineWidth = l.w || 0.9; g.setLineDash(l.dash ? [12, 4, 2, 4] : []);
          g.beginPath(); g.moveTo(l.p[0], l.p[1]);
          for (let i = 2; i < l.p.length && rest > 0; i += 2) {
            const x0 = l.p[i - 2], y0 = l.p[i - 1], x1 = l.p[i], y1 = l.p[i + 1];
            const d = Math.hypot(x1 - x0, y1 - y0) || 1e-6, q = Math.min(1, rest / d);
            g.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); rest -= d;
          }
          g.stroke();
        }
        g.restore();
      }
      g.setLineDash([]);
      if (still || mouse.x < 0) return;
      g.globalAlpha = 0.28; g.lineWidth = 1; g.setLineDash([12, 4, 2, 4]);
      g.beginPath(); g.moveTo(mouse.x, 0); g.lineTo(mouse.x, H); g.moveTo(0, mouse.y); g.lineTo(W, mouse.y); g.stroke();
      g.setLineDash([]); g.globalAlpha = 0.7; g.font = '500 11px "Be Vietnam Pro", system-ui, sans-serif';
      g.fillText(`${Math.round(mouse.x)}; ${Math.round(mouse.y)}`, mouse.x + 8, mouse.y - 8);
      g.globalAlpha = 1;
    };
  }

  /* ---------- Bảng phấn: vệt khăn lau, hình và công thức viết dần rồi phai, bụi phấn rơi, con trỏ để lại nét phấn ---------- */
  const WHITE = '#f4f3ea', YELLOW = '#ffe27a', PINK = '#ffb3c1', BLUE = '#a9d8ff';
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
  const curve = (f, n = 40) => Array.from({ length: n + 1 }, (_, i) => f(i / n)).flat();
  const seg = (x0, y0, x1, y1, n = 12) => curve(t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], n);
  const C_BEAM = [
    { p: seg(-170, 0, 170, 0, 26), w: 3 }, { p: [-150, 3, -164, 26, -136, 26, -150, 3] }, { p: [150, 3, 136, 26, 164, 26, 150, 3] },
    { p: seg(0, -58, 0, -5), c: PINK, w: 2.4 }, { p: [-7, -17, 0, -5, 7, -17], c: PINK, w: 2.4 }, { t: 'P', x: 10, y: -44, s: 24, c: PINK },
    { p: curve(t => [-150 + 300 * t, 62 + 58 * (1 - Math.abs(2 * t - 1))]), c: YELLOW, w: 2.4 }, { p: seg(-150, 62, 150, 62, 20) }, { t: 'M', x: 44, y: 116, s: 24, c: YELLOW }
  ];
  const C_MOHR = [
    { p: seg(-120, 0, 120, 0, 20) }, { p: seg(-60, -96, -60, 96, 16) }, { p: curve(t => [18 + 64 * Math.cos(6.4 * t), 64 * Math.sin(6.4 * t)]), c: BLUE, w: 2.6 },
    { p: seg(-20, 51, 56, -51), c: YELLOW }, { t: 'σ', x: 122, y: 8, s: 24 }, { t: 'τ', x: -56, y: -88, s: 24 }
  ];
  const C_SECTION = [{ p: [-46, -66, 46, -66, 46, -50, 7, -50, 7, 50, 46, 50, 46, 66, -46, 66, -46, 50, -7, 50, -7, -50, -46, -50, -46, -66], w: 2.6 }, { p: seg(-72, 0, 74, 0, 14), c: BLUE }, { t: 'x', x: 80, y: 6, s: 22, c: BLUE }];
  const C_F1 = [{ t: 'a² + b² = c²', x: -80, y: 0, s: 34, c: YELLOW }, { p: seg(-84, 14, 82, 11, 14), c: PINK }];
  const C_F2 = [{ t: 'Δ = b² − 4ac', x: -100, y: 0, s: 32 }];
  const C_F3 = [{ t: 'E = mc²', x: -60, y: 0, s: 32, c: BLUE }];
  const cost = i => { if ('t' in i) return i.t.length * i.s * 1.5; let s = 0; for (let k = 2; k < i.p.length; k += 2) s += Math.hypot(i.p[k] - i.p[k - 2], i.p[k + 1] - i.p[k - 1]); return s; };
  const C_TOTAL = new Map([C_BEAM, C_MOHR, C_SECTION, C_F1, C_F2, C_F3].map(f => [f, f.reduce((s, i) => s + cost(i), 0)]));

  /** Bảng vừa lau xong: các vệt khăn cong nhạt và bụi phấn bám */
  function smudges(W, H) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(W / 2)); c.height = Math.max(1, Math.round(H / 2));
    const g = c.getContext('2d'); if (!g) return c;
    g.scale(0.5, 0.5); g.lineCap = 'butt';
    for (let k = 0; k < 11; k++) {
      const x = (rnd(k) + 0.5) * W, y = (rnd(k + 40) + 0.5) * H, r = 160 + (rnd(k + 80) + 0.5) * 320, a = rnd(k + 120) * 2 - 1.5;
      for (let j = 0; j < 26; j++) {
        g.globalAlpha = 0.012 + 0.022 * (rnd(k * 31 + j) + 0.5); g.strokeStyle = WHITE; g.lineWidth = 2 + 3 * (rnd(k * 17 + j) + 0.5);
        g.beginPath(); g.arc(x, y, r + j * 4, a + rnd(k + j) * 0.12, a + 1.1 + rnd(k + j * 3) * 0.25); g.stroke();
      }
    }
    g.fillStyle = WHITE;
    for (let k = 0; k < (W * H) / 2600; k++) { g.globalAlpha = 0.05 + 0.09 * (rnd(k * 3) + 0.5); g.fillRect((rnd(k * 7 + 1) + 0.5) * W, (rnd(k * 11 + 2) + 0.5) * H, 2, 2); }
    return c;
  }

  function chalkboard(g, W, H, mouse) {
    const k = W < 700 ? 0.62 : 1, left = W >= 1024 ? 240 : 0, at = u => left + (W - left) * u;
    const spots = [
      { f: C_BEAM, x: at(0.24), y: H * 0.76, d: 0, r: -0.02 }, { f: C_F1, x: at(0.62), y: H * 0.9, d: 1.6, r: -0.03 }, { f: C_MOHR, x: W - 150 * k, y: H * 0.36, d: 2.6, r: 0.02 },
      { f: C_F2, x: at(0.5), y: H * 0.24, d: 4.2, r: 0.025 }, { f: C_SECTION, x: at(0) + 90 * k, y: H * 0.34, d: 5.4, r: 0.03 }, { f: C_F3, x: W - 150 * k, y: H * 0.72, d: 6.6, r: -0.025 }
    ];
    const back = smudges(W, H), dust = [], tail = [];
    let t = 0;
    /** Nét phấn: một nét chính và hai nét phụ lệch nhẹ, đứt quãng cho thấy mặt bảng */
    const stroke = (p, n, w, seed) => {
      for (const [dx, a, dash] of [[0, 1, []], [0.9, 0.5, [7, 3, 11, 5]], [-0.9, 0.4, [3, 5, 9, 4]]]) {
        g.globalAlpha *= a; g.setLineDash(dash); g.lineWidth = w * (a === 1 ? 0.75 : 0.6);
        g.beginPath();
        for (let i = 0; i < n; i++) { const x = p[2 * i] + rnd(seed + i) * 1.6 + dx, y = p[2 * i + 1] + rnd(seed + i + 500) * 1.6 + dx; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke(); g.globalAlpha /= a;
      }
      g.setLineDash([]);
    };
    return (dt, still) => {
      t += dt;
      g.clearRect(0, 0, W, H); g.globalAlpha = 1; g.drawImage(back, 0, 0, W, H); g.lineJoin = g.lineCap = 'round';
      for (const s of spots) {
        // Viết trong 6 giây, để 15 giây, phai đi rồi viết lại
        const u = (((t - s.d) % 24) + 24) % 24;
        const part = still ? 1 : t < s.d ? 0 : Math.min(1, u / 6);
        if (!part) continue;
        let rest = C_TOTAL.get(s.f) * part, tip = null;
        g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(k, k);
        g.globalAlpha = 0.36 * (still || u < 21 ? 1 : (24 - u) / 3);
        s.f.forEach((item, i) => {
          if (rest <= 0) return;
          const c = cost(item), q = Math.min(1, rest / c); rest -= c;
          g.strokeStyle = g.fillStyle = item.c || WHITE;
          if ('t' in item) {
            g.font = `400 ${item.s}px "Patrick Hand", "Be Vietnam Pro", sans-serif`;
            const w = g.measureText(item.t).width;
            g.save(); g.beginPath(); g.rect(item.x - 2, item.y - item.s, (w + 4) * q, item.s * 1.5); g.clip(); g.fillText(item.t, item.x, item.y); g.restore();
            if (q < 1) tip = [item.x + w * q, item.y - item.s * 0.3];
            return;
          }
          const n = Math.max(2, Math.ceil((item.p.length / 2) * q));
          stroke(item.p, n, item.w || 2, i * 97);
          if (q < 1) tip = [item.p[2 * n - 2], item.p[2 * n - 1]];
        });
        g.restore();
        if (tip && !still && dust.length < 90 && rnd(t * 991) > 0.1) dust.push({ x: s.x + tip[0] * k, y: s.y + tip[1] * k, vx: rnd(t * 77) * 16, vy: 8, r: 0.6 + (rnd(t * 33) + 0.5) * 1.1, t: 0 });
      }
      if (still) return;
      const end = tail[tail.length - 1];
      if (mouse.x >= 0 && (!end || Math.hypot(end.x - mouse.x, end.y - mouse.y) > 5)) {
        tail.push({ x: mouse.x, y: mouse.y, t });
        if (end && dust.length < 90) dust.push({ x: mouse.x, y: mouse.y, vx: rnd(t * 51) * 20, vy: 12, r: 0.8, t: 0 });
      }
      while (tail.length && t - tail[0].t > 0.9) tail.shift();
      g.strokeStyle = g.fillStyle = WHITE; g.lineWidth = 3;
      for (let i = 1; i < tail.length; i++) { g.globalAlpha = 0.3 * (1 - (t - tail[i].t) / 0.9); g.beginPath(); g.moveTo(tail[i - 1].x, tail[i - 1].y); g.lineTo(tail[i].x, tail[i].y); g.stroke(); }
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]; d.t += dt; d.vy += 26 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
        if (d.t > 2.4 || d.y > H) { dust.splice(i, 1); continue; }
        g.globalAlpha = 0.5 * (1 - d.t / 2.4); g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    };
  }

  /* ---------- Tết: cành đào, cành mai đung đưa ở góc, cánh hoa và bông hoa rơi xoay theo gió của con trỏ ---------- */
  const sprite = (n, paint) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); if (g) { g.translate(n / 2, n / 2); g.scale(n / 20, n / 20); paint(g); } return c; };
  const flower = (edge, core, dot) => sprite(64, g => {
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate((i * Math.PI * 2) / 5);
      const c = g.createRadialGradient(0, 0, 0, 0, -5, 6.5); c.addColorStop(0, core); c.addColorStop(1, edge); g.fillStyle = c;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-5.6, -3, -4.6, -9.4, -0.6, -9); g.lineTo(0, -8.2); g.lineTo(0.6, -9); g.bezierCurveTo(4.6, -9.4, 5.6, -3, 0, 0); g.fill();
      g.restore();
    }
    g.strokeStyle = g.fillStyle = dot; g.lineWidth = 0.35;
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 3.6, Math.sin(a) * 3.6, 0.55, 0, 7); g.fill(); }
  });
  const petal = (a, b) => sprite(40, g => { const c = g.createLinearGradient(0, -8, 0, 8); c.addColorStop(0, a); c.addColorStop(1, b); g.fillStyle = c; g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-8, 2, -6, -8, -0.8, -7.6); g.lineTo(0, -6.4); g.lineTo(0.8, -7.6); g.bezierCurveTo(6, -8, 8, 2, 0, 8); g.fill(); });
  /** Cành cây mọc từ góc trên trái của ảnh, vẽ một lần rồi dùng lại */
  const branch = (seed, blooms) => {
    const c = document.createElement('canvas'); c.width = 760; c.height = 620;
    const g = c.getContext('2d'); if (!g) return c;
    let n = seed; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    const spots = []; g.strokeStyle = '#6b3a26'; g.lineCap = 'round';
    const grow = (x, y, a, len, w) => {
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        a += (r() - 0.5) * 0.42;
        const x1 = x + (Math.cos(a) * len) / steps, y1 = y + (Math.sin(a) * len) / steps;
        g.lineWidth = Math.max(1.2, w * (1 - (i / steps) * 0.45)); g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
        x = x1; y = y1;
        if (w < 7 && r() < 0.62) spots.push([x + (r() - 0.5) * 14, y + (r() - 0.5) * 14, 24 + r() * 22]);
        if (w > 2.4 && i && r() < 0.7) grow(x, y, a + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.5), len * (0.45 + r() * 0.2), w * 0.52);
      }
      if (w > 2.4) grow(x, y, a, len * 0.62, w * 0.55); else spots.push([x, y, 22 + r() * 16]);
    };
    grow(0, 30, 0.42, 330, 13);
    for (const [x, y, s] of spots) { g.save(); g.translate(x, y); g.rotate(r() * 6); g.drawImage(blooms[Math.floor(r() * blooms.length)], -s / 2, -s / 2, s, s); g.restore(); }
    return c;
  };
  function tet(g, f, W, H, mouse) {
    const dao = flower('#f27a9b', '#ffd3de', '#a3123f'), mai = flower('#f4b71c', '#ffe88a', '#a85a08');
    const bits = [petal('#ffc2d1', '#f07c9c'), petal('#ffe27a', '#f0b020'), petal('#ffd0db', '#f594ad'), dao, mai];
    const make = (count, r0, r1) => Array.from({ length: count }, (_, i) => ({ s: bits[i % bits.length], x: Math.random() * W, y: Math.random() * H, r: r0 + Math.random() * (r1 - r0), v: 22 + Math.random() * 34, a: Math.random() * 6, w: 0.7 + Math.random(), turn: Math.random() * 6, spin: (Math.random() - 0.5) * 1.6 }));
    const area = Math.min(1, (W * H) / 1.3e6);
    const backs = make(Math.round(26 * area) + 8, 7, 12), fronts = make(Math.round(13 * area) + 5, 12, 19);
    const right = branch(11, [dao, dao, bits[0]]), low = branch(29, [mai, mai, bits[1]]);
    const k = W < 700 ? 0.42 : 0.72, left = W >= 1024 ? 236 : 0;
    let t = 0;
    const drop = (c, list, dt, alpha) => {
      c.globalAlpha = alpha;
      for (const p of list) {
        p.a += dt * p.w; p.turn += dt * p.spin; p.x += (Math.sin(p.a) * 24 + mouse.vx * p.r * 1.3) * dt; p.y += p.v * dt;
        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        if (p.x > W + 20) p.x = -20; if (p.x < -20) p.x = W + 20;
        c.save(); c.translate(p.x, p.y); c.rotate(p.turn); c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.a))); // cánh hoa lật khi rơi
        c.drawImage(p.s, -p.r / 2, -p.r / 2, p.r, p.r); c.restore();
      }
      c.globalAlpha = 1;
    };
    return (dt, still) => {
      t += still ? 0 : dt;
      g.clearRect(0, 0, W, H);
      const sway = Math.sin(t * 0.8) * 0.012 + mouse.vx * 0.0006;
      g.globalAlpha = 0.9;
      g.save(); g.translate(W, 56); g.scale(-k, k); g.rotate(sway); g.drawImage(right, 0, 0); g.restore();
      g.save(); g.translate(left, H); g.scale(k, -k); g.rotate(-sway); g.drawImage(low, 0, 0); g.restore();
      drop(g, backs, still ? 0 : dt, 0.75);
      if (!f) return;
      f.clearRect(0, 0, W, H);
      drop(f, fronts, still ? 0 : dt, 0.8);
    };
  }

  window.StudyTScenes = { mesh, snow, blueprint, chalkboard, tet };
})();
