/* StudyT Real 3D (v98) — bộ dựng mô hình 3D chân thật dùng chung cho nông trại, phòng học, vòng đời và bạn đồng hành.
   - sdf():      thân liền khối (nối mượt các khối cơ bản thành một bề mặt), kèm trọng số xương để cử động không bị hở khớp
   - skin():     da, vải, đá… có lỗ chân lông, vân, loang màu theo toạ độ vật thể (không cần ảnh ngoài)
   - fur():      lông mao nhiều lớp;  feathers(): lông vũ xếp vảy;  foliage(): tán lá
   - env():      ánh sáng môi trường (trời, nắng, đất);  governor(): tự giảm chi tiết khi máy chậm */
(() => {
  'use strict';
  if (window.StudyTReal) return;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lowFx = () => document.documentElement.dataset.stFx === 'low';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  /* ---------- 1. BỀ MẶT LIỀN KHỐI ----------
     khối: {e:[x,y,z], r:[rx,ry,rz], rot:[x,y,z]}  elip
           {a:[x,y,z], b:[x,y,z], r:[r1,r2]}       ống thon hai đầu tròn
     thêm: k độ hoà vào thân, c màu (hex), b1 xương, f độ dài lông 0..1, sub khoét bỏ, m nhân đôi đối xứng qua trục x (b1:[trái,phải]) */
  function prep(T, parts) {
    const out = [], col = new T.Color();
    const push = (p, s, side) => {
      const q = { k: p.k == null ? .1 : p.k, sub: !!p.sub, bone: Array.isArray(p.b1) ? p.b1[side] : (p.b1 || 0), f: p.f == null ? 1 : p.f, paint: p.c != null || !p.sub, wk: p.wk };
      col.set(p.c == null ? 0xffffff : p.c); q.cr = col.r; q.cg = col.g; q.cb = col.b;
      if (p.e) {
        q.t = 0; q.x = p.e[0] * s; q.y = p.e[1]; q.z = p.e[2]; q.rx = p.r[0]; q.ry = p.r[1]; q.rz = p.r[2];
        if (p.rot) { const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(p.rot[0], p.rot[1] * s, p.rot[2] * s)).transpose().elements; q.m = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; }
        const R = Math.max(...p.r); q.lo = [q.x - R, q.y - R, q.z - R]; q.hi = [q.x + R, q.y + R, q.z + R];
      } else {
        q.t = 1; q.x = p.a[0] * s; q.y = p.a[1]; q.z = p.a[2]; q.dx = p.b[0] * s - q.x; q.dy = p.b[1] - q.y; q.dz = p.b[2] - q.z; q.l2 = q.dx * q.dx + q.dy * q.dy + q.dz * q.dz || 1e-9; q.r1 = p.r[0]; q.r2 = p.r[1];
        const R = Math.max(q.r1, q.r2); q.lo = [Math.min(q.x, q.x + q.dx) - R, Math.min(q.y, q.y + q.dy) - R, Math.min(q.z, q.z + q.dz) - R]; q.hi = [Math.max(q.x, q.x + q.dx) + R, Math.max(q.y, q.y + q.dy) + R, Math.max(q.z, q.z + q.dz) + R];
      }
      out.push(q);
    };
    parts.forEach(p => { push(p, 1, 1); if (p.m) push(p, -1, 0); });
    return out;
  }
  function one(q, x, y, z) {
    x -= q.x; y -= q.y; z -= q.z;
    if (q.t === 1) { let h = (x * q.dx + y * q.dy + z * q.dz) / q.l2; h = h < 0 ? 0 : h > 1 ? 1 : h; const a = x - q.dx * h, b = y - q.dy * h, c = z - q.dz * h; return Math.sqrt(a * a + b * b + c * c) - (q.r1 + (q.r2 - q.r1) * h); }
    if (q.m) { const m = q.m, a = m[0] * x + m[1] * y + m[2] * z, b = m[3] * x + m[4] * y + m[5] * z, c = m[6] * x + m[7] * y + m[8] * z; x = a; y = b; z = c; }
    const a = x / q.rx, b = y / q.ry, c = z / q.rz, k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-6) return -Math.min(q.rx, q.ry, q.rz);
    const d = a / q.rx, e = b / q.ry, f = c / q.rz; return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
  }
  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); x -= xi; y -= yi; z -= zi; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z);
    const h = (a, b, c) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), x), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), x), y), l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), x), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), x), y), z);
  }
  const cache = new Map();
  /* o: {res, bump:[biên độ, tần số] làm bề mặt lồi lõm, nb số xương, paint(x,y,z,nx,ny,nz,rgbf) tô thêm} */
  function sdf(T, key, parts, o = {}) {
    if (key && cache.has(key)) return cache.get(key);
    const Q = prep(T, typeof parts === 'function' ? parts() : parts), n = Q.length, bump = o.bump;
    let act = Q; // các khối đang xét (lọc theo từng ô để dựng nhanh)
    const field = (x, y, z) => {
      let d = 1e9;
      for (let i = 0, L = act.length; i < L; i++) {
        const q = act[i], di = one(q, x, y, z), k = q.k;
        if (q.sub) { const a = -di; const h = k > 0 ? Math.max(0, 1 - Math.abs(d - a) / k) : 0; d = Math.max(d, a) + h * h * k * .25; }
        else if (d > 1e8) d = di; else { const h = k > 0 ? Math.max(0, 1 - Math.abs(d - di) / k) : 0; d = Math.min(d, di) - h * h * k * .25; }
      }
      if (bump && d < bump[0] * 4 && d > -bump[0] * 4) d -= (vnoise(x * bump[1] + 50, y * bump[1] + 50, z * bump[1] + 50) - .4) * bump[0] * (bump[2] ? bump[2](x, y, z) : 1);
      return d;
    };
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; Q.forEach(q => { if (!q.sub) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q.lo[a]); hi[a] = Math.max(hi[a], q.hi[a]); } });
    const big = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), cell = big / (o.res || 56), pad = cell * 2 + (bump ? bump[0] : 0);
    const N = [0, 1, 2].map(a => { lo[a] -= pad; return Math.ceil((hi[a] + pad - lo[a]) / cell) + 2; }), [nx, ny, nz] = N, ny1 = nx * ny;
    const V = new Float32Array(nx * ny * nz), B = 4, far = cell * B * 2.1;
    const bxN = Math.ceil(nx / B), byN = Math.ceil(ny / B), lists = [], reach = cell * 2.5 + (bump ? bump[0] : 0);
    const near = (x, y, z) => { const e = cell * (B - 1); return Q.filter(q => { const g = reach + q.k, a = Math.max(q.lo[0] - x - e, x - q.hi[0]), b = Math.max(q.lo[1] - y - e, y - q.hi[1]), c = Math.max(q.lo[2] - z - e, z - q.hi[2]); return a < g && b < g && c < g; }); };
    for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
      const list = near(lo[0] + bx * cell, lo[1] + by * cell, lo[2] + bz * cell); act = list; lists[(bx / B) + (by / B) * bxN + (bz / B) * bxN * byN] = list;
      const c = list.length ? field(lo[0] + (bx + 1.5) * cell, lo[1] + (by + 1.5) * cell, lo[2] + (bz + 1.5) * cell) : 1e8, skip = Math.abs(c) > far;
      for (let z = bz; z < Math.min(nz, bz + B); z++) for (let y = by; y < Math.min(ny, by + B); y++) for (let x = bx; x < Math.min(nx, bx + B); x++) V[x + y * nx + z * ny1] = skip ? c : field(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
    }
    const id = new Int32Array(V.length).fill(-1), P = [], I = [];
    const co = [0, 1, nx, nx + 1, ny1, ny1 + 1, ny1 + nx, ny1 + nx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const b = x + y * nx + z * ny1; let mask = 0; for (let i = 0; i < 8; i++) if (V[b + co[i]] < 0) mask |= 1 << i;
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, c = 0;
      for (const [i, j] of E) { const vi = V[b + co[i]], vj = V[b + co[j]]; if ((vi < 0) === (vj < 0)) continue; const t = vi / (vi - vj); sx += (i & 1) + ((j & 1) - (i & 1)) * t; sy += (i >> 1 & 1) + ((j >> 1 & 1) - (i >> 1 & 1)) * t; sz += (i >> 2 & 1) + ((j >> 2 & 1) - (i >> 2 & 1)) * t; c++; }
      id[b] = P.length / 3; P.push(lo[0] + (x + sx / c) * cell, lo[1] + (y + sy / c) * cell, lo[2] + (z + sz / c) * cell);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const b = x + y * nx + z * ny1, s = V[b] < 0;
      if (s !== (V[b + 1] < 0)) quad(id[b - nx - ny1], id[b - ny1], id[b - nx], id[b], !s);
      if (s !== (V[b + nx] < 0)) quad(id[b - 1 - ny1], id[b - ny1], id[b - 1], id[b], s);
      if (s !== (V[b + ny1] < 0)) quad(id[b - 1 - nx], id[b - nx], id[b - 1], id[b], !s);
    }
    const vc = P.length / 3, Pf = new Float32Array(P), Nf = new Float32Array(vc * 3), Cf = new Float32Array(vc * 3), Ff = new Float32Array(vc), nb = o.nb || 0, SI = nb ? new Uint16Array(vc * 4) : null, SW = nb ? new Float32Array(vc * 4) : null, W = new Float32Array(Math.max(1, nb)), rgb = [1, 1, 1, 1], e = cell * .6;
    for (let v = 0; v < vc; v++) {
      let x = Pf[v * 3], y = Pf[v * 3 + 1], z = Pf[v * 3 + 2], gx, gy, gz; act = lists[Math.floor((x - lo[0]) / cell / B) + Math.floor((y - lo[1]) / cell / B) * bxN + Math.floor((z - lo[2]) / cell / B) * bxN * byN];
      for (let it = 0; it < 2; it++) { gx = field(x + e, y, z) - field(x - e, y, z); gy = field(x, y + e, z) - field(x, y - e, z); gz = field(x, y, z + e) - field(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (it === 0) { const d = clamp(field(x, y, z), -cell, cell) * .9; x -= gx * d; y -= gy * d; z -= gz * d; } }
      Pf[v * 3] = x; Pf[v * 3 + 1] = y; Pf[v * 3 + 2] = z; Nf[v * 3] = gx; Nf[v * 3 + 1] = gy; Nf[v * 3 + 2] = gz;
      let d = 1e9, r = 1, g = 1, b = 1, f = 1; if (nb) W.fill(0);
      for (let i = 0, L = act.length; i < L; i++) {
        const q = act[i], di = one(q, x, y, z), k = Math.max(q.k, 1e-4);
        if (q.sub) { if (q.paint) { const h = clamp(1 - Math.abs(di) / Math.max(k, cell)); r += (q.cr - r) * h; g += (q.cg - g) * h; b += (q.cb - b) * h; f += (q.f - f) * h; } continue; }
        const h = d > 1e8 ? 1 : clamp(.5 + .5 * (d - di) / k), hw = d > 1e8 ? 1 : clamp(.5 + .5 * (d - di) / (q.wk || k * 2)); d = d > 1e8 ? di : Math.min(d, di);
        r += (q.cr - r) * h; g += (q.cg - g) * h; b += (q.cb - b) * h; f += (q.f - f) * h;
        if (nb) { for (let j = 0; j < nb; j++) W[j] *= 1 - hw; W[q.bone] += hw; }
      }
      if (o.paint) { rgb[0] = r; rgb[1] = g; rgb[2] = b; rgb[3] = f; o.paint(x, y, z, gx, gy, gz, rgb); r = rgb[0]; g = rgb[1]; b = rgb[2]; f = rgb[3]; }
      Cf[v * 3] = r; Cf[v * 3 + 1] = g; Cf[v * 3 + 2] = b; Ff[v] = f;
      if (nb) { let tot = 0; for (let s = 0; s < 4; s++) { let bi = 0, bw = 0; for (let j = 0; j < nb; j++) if (W[j] > bw) { bw = W[j]; bi = j; } SI[v * 4 + s] = bi; SW[v * 4 + s] = bw; tot += bw; W[bi] = 0; } for (let s = 0; s < 4; s++) SW[v * 4 + s] /= tot || 1; }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(Pf, 3)); G.setAttribute('normal', new T.BufferAttribute(Nf, 3)); G.setAttribute('color', new T.BufferAttribute(Cf, 3)); G.setAttribute('aFur', new T.BufferAttribute(Ff, 1));
    if (nb) { G.setAttribute('skinIndex', new T.BufferAttribute(SI, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(SW, 4)); }
    G.setIndex(vc > 65535 ? new T.BufferAttribute(new Uint32Array(I), 1) : new T.BufferAttribute(new Uint16Array(I), 1)); G.computeBoundingSphere(); G.computeBoundingBox();
    if (key) cache.set(key, G); return G;
  }

  /* ---------- 2. VẬT LIỆU ---------- */
  /* nhiễu lấy từ một ảnh lặp 256×256 (đọc 3 mặt chiếu) nên nhẹ hơn nhiều so với tính trong shader */
  /* ---- lưới dựng sẵn: tải một lần, không phải tính lại trên máy người học ----
     3 gói: a (con vật), p (người, khoá bắt đầu bằng P), l (vòng đời, khoá bắt đầu bằng L). Số liệu lưu theo từng kênh, ghi chênh lệch với giá trị trước rồi nén gzip. */
  const PACKS = { a: 'studyt-models-a.bin?v=1', p: 'studyt-models-p.bin?v=3', l: 'studyt-models-l.bin?v=1' }, packOf = k => k[0] === 'P' ? 'p' : k[0] === 'L' ? 'l' : 'a';
  function pack(which) {
    const head = {}, out = []; let off = 0;
    const put = (n, wide, get) => { const o = off, lo = new Uint8Array(n), hi = wide ? new Uint8Array(n) : null; for (let i = 0; i < n; i++) { const v = get(i); lo[i] = v & 255; if (wide) hi[i] = v >> 8 & 255; } out.push(lo); off += n; if (wide) { out.push(hi); off += n; } return o; };
    const ch = (n, st, k, wide, val) => { let p = 0; return put(n, wide, i => { const v = val(i * st + k), d = v - p; p = v; return d; }); };
    cache.forEach((G, key) => {
      if (packOf(key) !== which) return; const g = G.attributes, n = g.position.count, b = G.boundingBox, lo = b.min.toArray(), sz = b.max.clone().sub(b.min).toArray().map(v => v || 1), ix = G.index.array, h = head[key] = { n, i: ix.length, lo: lo.map(v => +v.toFixed(5)), sz: sz.map(v => +v.toFixed(5)), o: off, s: g.skinIndex ? 1 : 0 };
      for (let k = 0; k < 3; k++) ch(n, 3, k, true, i => Math.round((g.position.array[i] - lo[k]) / sz[k] * 16383));
      for (let k = 0; k < 3; k++) ch(n, 3, k, false, i => Math.round(Math.sqrt(clamp(g.color.array[i] / 2)) * 255)); ch(n, 1, 0, false, i => Math.round(clamp(g.aFur.array[i] / 2) * 255));
      if (h.s) for (let k = 0; k < 4; k++) { ch(n, 4, k, false, i => g.skinWeight.array[i] < .002 ? 0 : g.skinIndex.array[i]); ch(n, 4, k, false, i => Math.round(g.skinWeight.array[i] * 255)); }
      for (let k = 0; k < 6; k++) ch(ix.length / 6, 6, k, true, i => ix[i]);
    });
    const j = new TextEncoder().encode(JSON.stringify(head)), res = new Uint8Array(4 + j.length + off); new DataView(res.buffer).setUint32(0, j.length, true); res.set(j, 4); let o = 4 + j.length; out.forEach(c => { res.set(c, o); o += c.length; }); return res;
  }
  function unpack(T, buf) {
    const hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), D = new Uint8Array(buf, 4 + hl);
    for (const key in head) {
      if (cache.has(key)) continue; const h = head[key], n = h.n; let o = h.o;
      const rd = (arr, cnt, st, k, wide, f) => { let v = 0; for (let i = 0; i < cnt; i++) { v = wide ? v + D[o + i] + (D[o + cnt + i] << 8) & 65535 : v + D[o + i] & 255; arr[i * st + k] = f ? f(v) : v; } o += wide ? cnt * 2 : cnt; };
      const P = new Float32Array(n * 3), C = new Float32Array(n * 3), F = new Float32Array(n), X = new Uint16Array(h.i), G = new T.BufferGeometry(), A = (a, k) => new T.BufferAttribute(a, k), c2 = v => v / 127.5, c3 = v => v * v / 32512.5;
      for (let k = 0; k < 3; k++) rd(P, n, 3, k, true, v => h.lo[k] + v / 16383 * h.sz[k]); for (let k = 0; k < 3; k++) rd(C, n, 3, k, false, c3); rd(F, n, 1, 0, false, c2);
      if (h.s) { const S = new Uint16Array(n * 4), W = new Float32Array(n * 4); for (let k = 0; k < 4; k++) { rd(S, n, 4, k, false); rd(W, n, 4, k, false); } for (let i = 0; i < n; i++) { const t = W[i * 4] + W[i * 4 + 1] + W[i * 4 + 2] + W[i * 4 + 3] || 1; for (let k = 0; k < 4; k++) W[i * 4 + k] /= t; } G.setAttribute('skinIndex', A(S, 4)); G.setAttribute('skinWeight', A(W, 4)); }
      for (let k = 0; k < 6; k++) rd(X, h.i / 6, 6, k, true);
      G.setAttribute('position', A(P, 3)); G.setAttribute('color', A(C, 3)); G.setAttribute('aFur', A(F, 1)); G.setIndex(A(X, 1)); G.computeVertexNormals(); G.computeBoundingSphere(); G.computeBoundingBox(); cache.set(key, G);
    }
  }
  // chờ tối đa 6 giây; tải hỏng thì các hàm tự dựng lưới tại chỗ
  const loading = {}, done = {};
  const fetchModels = w => loading[w] || (loading[w] = (async () => { try { if (typeof DecompressionStream === 'undefined' || window.__stNoModels) return null; const r = await fetch(PACKS[w]); if (!r.ok) return null; return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch (_) { return null; } })());
  async function load(T, which = 'a') { for (const w of which) fetchModels(w); for (const w of which) { if (done[w]) continue; const b = await Promise.race([fetchModels(w), new Promise(r => setTimeout(r, 6000, null))]); if (b && !done[w]) { done[w] = 1; try { unpack(T, b); } catch (e) { console.warn('[StudyT 3D] models', e); } } } }

  const NOISE = `
  float rH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  uniform sampler2D uNz;
  vec2 rS(vec2 u){u=u*256.+.5;vec2 f=fract(u);return (floor(u)+f*f*f*(f*(f*6.-15.)+10.)-.5)/256.;}
  float rF(vec3 p){p*=.035;return (texture2D(uNz,rS(p.xy)).r+texture2D(uNz,rS(p.yz+.37)).r+texture2D(uNz,rS(p.zx+.71)).r)*.3333;}
  float rL(vec3 p){p*=.0625;return (texture2D(uNz,p.xy+p.z*.31).g+texture2D(uNz,p.zy+.4+p.x*.27).g)*.5;}
  uniform vec4 uPatch;uniform vec3 uPatchC;
  vec3 rPatch(vec3 c,vec3 p){if(uPatch.x<=0.)return c;float n=rL(p*uPatch.x+uPatch.z);return mix(c,uPatchC,smoothstep(uPatch.y-.015,uPatch.y+.015,n));}
`;
  let nzT = null;
  function noiseTex(T) {
    if (nzT) return nzT; const N = 256, d = new Uint16Array(N * N * 4), hf = v => T.DataUtils.toHalfFloat(v), r = rng(77);
    const lay = (cells) => { const g = new Float32Array(cells * cells).map(() => r()), o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / N * cells, fy = y / N * cells, x0 = Math.floor(fx), y0 = Math.floor(fy); let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells; o[y * N + x] = (g[y0 * cells + x0] * (1 - u) + g[y0 * cells + x1] * u) * (1 - v) + (g[y1 * cells + x0] * (1 - u) + g[y1 * cells + x1] * u) * v; } return o; };
    const a = lay(28), b = lay(64), c = lay(128), e = lay(16), f = lay(48); for (let i = 0; i < N * N; i++) { d[i * 4] = hf(clamp(((a[i] * .55 + b[i] * .3 + c[i] * .15) - .5) * 1.5 + .5)); d[i * 4 + 1] = hf(e[i] * .82 + f[i] * .18); d[i * 4 + 3] = hf(1); }
    nzT = new T.DataTexture(d, N, N, T.RGBAFormat, T.HalfFloatType); nzT.wrapS = nzT.wrapT = T.RepeatWrapping; nzT.magFilter = T.LinearFilter; nzT.minFilter = T.LinearMipmapLinearFilter; nzT.generateMipmaps = true; nzT.needsUpdate = true; return nzT;
  }
  const patchU = (T, p) => ({ uNz: { value: noiseTex(T) }, uPatch: { value: new T.Vector4(p ? p.scale || 1.6 : 0, p ? p.thr || .55 : 1, p ? p.seed || 0 : 0, 0) }, uPatchC: { value: new T.Color(p ? p.color : 0) } });
  /* o: color, rough, bump (độ gồ), scale (cỡ vân), mott (loang màu), sss (màu ánh hắt mép da), weave (vải), patch, vc (màu theo đỉnh), extra (thuộc tính thêm của vật liệu) */
  function skin(T, o = {}) {
    const m = new T.MeshStandardMaterial({ color: o.color == null ? 0xffffff : o.color, roughness: o.rough == null ? .6 : o.rough, vertexColors: o.vc !== false, ...(o.extra || {}) });
    const U = { uBump: { value: o.bump == null ? .012 : o.bump }, uScale: { value: o.scale || 26 }, uMott: { value: o.mott == null ? .16 : o.mott }, uSss: { value: new T.Color(o.sss == null ? 0x000000 : o.sss) }, uWeave: { value: o.weave || 0 }, ...patchU(T, o.patch) };
    m.userData.u = U;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vRp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp=position;');
      s.fragmentShader = 'varying vec3 vRp;uniform float uBump,uScale,uMott,uWeave;uniform vec3 uSss;\n' + NOISE + `
        float rB(vec3 p){float h=rF(p*uScale);if(uWeave>0.)h=h*.35+rL(p*vec3(5.,3.,5.))*1.6;return h;}
        ` + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat rM=rF(vRp*uScale*.16+4.);diffuseColor.rgb*=1.+(rM-.5)*uMott*2.;diffuseColor.rgb=rPatch(diffuseColor.rgb,vRp);if(uWeave>0.){vec3 w=sin(vRp*uWeave);diffuseColor.rgb*=.93+.07*w.x*w.y*w.z;}')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(rM-.5)*.3,.04,1.);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {float fw=length(fwidth(vRp))*uScale;float fd=uBump*clamp(1.6-fw,0.,1.);if(fd>0.||uWeave>0.){if(uWeave>0.)fd=uBump*clamp(2.-length(fwidth(vRp))*8.,0.,1.);
          float h0=rB(vRp);vec2 dH=vec2(dFdx(h0),dFdy(h0))*fd;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1)*faceDirection;vec3 gr=sign(dt)*(dH.x*R1+dH.y*R2);normal=normalize(abs(dt)*normal-gr);}}`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);reflectedLight.directDiffuse+=uSss*fr*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.8);}');
    };
    m.customProgramCacheKey = () => 'strealskin'; return m;
  }
  /* lông mao: nhiều lớp vỏ mỏng, mỗi lớp cắt bớt sợi. o: len, den (mật độ), layers, color, comb:[x,y,z] hướng nằm, thick, curl, patch, tip (màu ngọn) */
  function fur(T, mesh, o = {}) {
    if (lowFx()) return null;
    const src = o.geo || mesh.geometry, g = new T.InstancedBufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); g.boundingSphere = src.boundingSphere; g.boundingBox = src.boundingBox;
    const layers = Math.max(4, Math.round((o.layers || 14) * (o.q || 1))); g.instanceCount = layers;
    const m = new T.MeshStandardMaterial({ color: o.color == null ? 0xffffff : o.color, roughness: o.rough == null ? .82 : o.rough, vertexColors: true });
    const U = { uN: { value: layers }, uLen: { value: o.len || .06 }, uDen: { value: o.den || 60 }, uThick: { value: o.thick || .55 }, uCurl: { value: o.curl || 0 }, uSparse: { value: o.sparse || 0 }, uComb: { value: new T.Vector3(...(o.comb || [0, -.5, -.9])) }, uTip: { value: new T.Color(o.tip == null ? 0xffffff : o.tip) }, uRoot: { value: o.root == null ? .5 : o.root }, ...patchU(T, o.patch) };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute float aFur;varying vec3 vRp;varying vec2 vHf;uniform float uN,uLen;uniform vec3 uComb;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        {float h=float(gl_InstanceID+1)/uN;vHf=vec2(h,aFur);vRp=position;vec3 cd=uComb-normal*dot(uComb,normal);transformed+=(normal*h*(1.-.3*h)+cd*h*h)*uLen*aFur;}`);
      s.fragmentShader = 'varying vec3 vRp;varying vec2 vHf;uniform float uDen,uThick,uCurl,uSparse,uRoot;uniform vec3 uTip;\n' + NOISE + s.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          if(vHf.y<.04)discard;vec3 q=vRp*uDen;if(uCurl>0.)q+=vec3(sin(vRp.y*uCurl+vHf.x*4.),cos(vRp.z*uCurl+vHf.x*4.),sin(vRp.x*uCurl-vHf.x*4.))*.9*vHf.x;
          vec3 ci=floor(q),cf=fract(q)-.5;float r1=rH(ci+.5),r2=rH(ci+17.3);vec3 jt=(vec3(r2,fract(r2*7.3),fract(r1*5.1))-.5)*.35;float hh=.45+.55*r1;
          if(r2<uSparse||vHf.x>hh||length(cf-jt)>uThick*(1.-vHf.x/hh*.85))discard;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb=rPatch(diffuseColor.rgb,vRp);diffuseColor.rgb*=mix(uRoot,1.08,vHf.x)*(.86+.28*r1)*mix(vec3(1.),uTip,vHf.x*vHf.x);`);
    };
    m.customProgramCacheKey = () => 'strealfur';
    const f = mesh.isSkinnedMesh ? new T.SkinnedMesh(g, m) : new T.Mesh(g, m);
    if (mesh.isSkinnedMesh) f.bind(mesh.skeleton, mesh.bindMatrix);
    f.position.copy(mesh.position); f.quaternion.copy(mesh.quaternion); f.scale.copy(mesh.scale);
    f.receiveShadow = true; f.frustumCulled = mesh.frustumCulled; f.raycast = () => {}; f.userData.fur = { layers, U, g }; setLayers(f, startLevel());
    (o.parent || mesh.parent).add(f); return f;
  }
  const setLayers = (f, lv) => { const d = f.userData.fur, n = lv <= 0 ? d.layers : lv === 1 ? Math.ceil(d.layers * .6) : lv === 2 ? Math.ceil(d.layers * .4) : 0; f.visible = n > 0; d.g.instanceCount = Math.max(1, n); d.U.uN.value = Math.max(1, n); };

  /* ---------- 3. SINH VẬT CÓ XƯƠNG ----------
     bones: [{p:[x,y,z], parent}] theo toạ độ dựng; trả về {mesh, bones} trong nhóm parent */
  function creature(T, parent, geo, mat, bones) {
    const B = bones.map(() => new T.Bone());
    bones.forEach((b, i) => { const pr = b.parent == null ? null : bones[b.parent]; B[i].position.set(b.p[0] - (pr ? pr.p[0] : 0), b.p[1] - (pr ? pr.p[1] : 0), b.p[2] - (pr ? pr.p[2] : 0)); (pr ? B[b.parent] : parent).add(B[i]); });
    const mesh = new T.SkinnedMesh(geo, mat); parent.add(mesh); parent.updateWorldMatrix(true, true);
    const inv = parent.matrixWorld.clone().invert(); // dựng xương theo hệ của nhóm cha, không phụ thuộc vị trí trong cảnh
    const sk = new T.Skeleton(B, B.map(b => new T.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert())); mesh.bind(sk, new T.Matrix4());
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    return { mesh, bones: B };
  }
  /* gắn đồ vật vào xương nhưng vẫn viết toạ độ theo thân */
  function hang(T, bone, spec) { const g = new T.Group(); g.position.set(-spec[0], -spec[1], -spec[2]); bone.add(g); return g; }

  /* ---------- 4. TAI, LÁ, LÔNG VŨ ---------- */
  /* tai: dải cong có bề dày. w(t) bề rộng theo chiều dài */
  function ear(T, o) {
    const nl = 14, nr = 14, P = [], C = [], F = [], I = [], c1 = new T.Color(o.out == null ? 0xffffff : o.out), c2 = new T.Color(o.inn == null ? 0xe9a0a0 : o.inn), L = o.len, W = o.w, th = o.th || .025, cup = o.cup == null ? .5 : o.cup, bend = o.bend || 0;
    for (let i = 0; i <= nl; i++) {
      const t = i / nl, w = (o.shape ? o.shape(t) : Math.sin(Math.pow(t, .62) * Math.PI) * .92 + (1 - t) * .3 * (1 - t)) * W, k = th * (1 - t * .75), a = bend * t, y = L * (bend ? Math.sin(a) / bend : t), z = L * (bend ? (1 - Math.cos(a)) / bend : 0);
      for (let j = 0; j < nr; j++) { const u = j / nr * Math.PI * 2, x = Math.cos(u) * Math.max(w, .004), d = Math.sin(u) * k - cup * (1 - (x / Math.max(w, .004)) ** 2) * w * (1 - t * .4); P.push(x, y - Math.sin(a) * d, z + Math.cos(a) * d); const inn = Math.sin(u) > .15 && Math.abs(Math.cos(u)) < .93; const c = inn ? c2 : c1; C.push(c.r, c.g, c.b); F.push(inn ? .15 : 1 - t * .3); }
    }
    for (let i = 0; i < nl; i++) for (let j = 0; j < nr; j++) { const a = i * nr + j, b = i * nr + (j + 1) % nr; I.push(a, b, a + nr, b, b + nr, a + nr); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aFur', new T.Float32BufferAttribute(F, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function tex(T, w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  const texC = {};
  function featherTex(T) {
    return texC.f || (texC.f = tex(T, 64, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#b4b4b4'); g.addColorStop(.45, '#e6e6e6'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, h); c.bezierCurveTo(-6, h * .7, 0, h * .12, w / 2, 2); c.bezierCurveTo(w, h * .12, w + 6, h * .7, w / 2, h); c.fill();
      c.globalCompositeOperation = 'source-atop'; c.lineWidth = 1; for (let i = 0; i < 46; i++) { const y = h - i * 2.9; c.strokeStyle = i % 2 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w * .2, y - 9, 0, y - 24); c.moveTo(w / 2, y); c.quadraticCurveTo(w * .8, y - 9, w, y - 24); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, h); c.lineTo(w / 2, 8); c.stroke();
    }));
  }
  /* phủ lông vũ lên bề mặt geo: n chiếc, len×wid, hướng nằm comb; color(x,y,z,rnd)->hex|null */
  function feathers(T, geo, o) {
    const r = rng(o.seed || 5), p = geo.attributes.position, nn = geo.attributes.normal, fr = geo.attributes.aFur, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, idx = geo.index, tri = idx.count / 3;
    const P = [], N = [], U = [], C = [], I = [], SI = [], SW = [], v = new T.Vector3(), n = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3(), q = new T.Vector3(), col = new T.Color(), comb = new T.Vector3(...(o.comb || [0, -.25, -1])).normalize();
    // cân theo diện tích tam giác
    const area = new Float32Array(tri); let sum = 0; const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3();
    for (let i = 0; i < tri; i++) { A.fromBufferAttribute(p, idx.getX(i * 3)); B.fromBufferAttribute(p, idx.getX(i * 3 + 1)).sub(A); D.fromBufferAttribute(p, idx.getX(i * 3 + 2)).sub(A); let w = B.cross(D).length(); if (o.size) w /= Math.pow(o.size(A.x, A.y, A.z), 1.7); sum += w; area[i] = sum; }
    for (let k = 0; k < o.n; k++) {
      let t = r() * sum, a = 0, b = tri - 1; while (a < b) { const m = a + b >> 1; if (area[m] < t) a = m + 1; else b = m; }
      const vi = idx.getX(a * 3 + Math.floor(r() * 3)); if (fr && fr.getX(vi) < .3) continue;
      v.fromBufferAttribute(p, vi); n.fromBufferAttribute(nn, vi); const c = o.color ? o.color(v.x, v.y, v.z, r()) : 0xffffff; if (c == null) continue; col.set(c).multiplyScalar(.88 + r() * .24);
      d.copy(comb).addScaledVector(n, -comb.dot(n)); if (d.lengthSq() < .02) d.set(0, -1, 0).addScaledVector(n, n.y); d.normalize(); d.x += (r() - .5) * .25; d.addScaledVector(n, .16 + r() * .12).normalize(); s.crossVectors(d, n).normalize();
      const sc = (.75 + r() * .5) * (o.size ? o.size(v.x, v.y, v.z) : 1), L = o.len * sc, W2 = o.wid * sc * .5, base = P.length / 3;
      for (let i = 0; i < 3; i++) for (const e of [-1, 1]) { const u = i / 2; q.copy(v).addScaledVector(n, .006 + .02 * o.len * k / o.n).addScaledVector(d, L * u - L * .25).addScaledVector(s, e * W2).addScaledVector(n, -u * u * L * .22); P.push(q.x, q.y, q.z); N.push(n.x + s.x * e * .35, n.y + s.y * e * .35, n.z + s.z * e * .35); U.push(e * .5 + .5, u); C.push(col.r, col.g, col.b); if (si) { for (let j = 0; j < 4; j++) { SI.push(si.array[vi * 4 + j]); SW.push(sw.array[vi * 4 + j]); } } }
      for (let i = 0; i < 2; i++) { const j = base + i * 2; I.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); if (si) { g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(SW, 4)); } g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  const featherMat = (T, o = {}) => new T.MeshStandardMaterial({ map: featherTex(T), alphaTest: .45, side: T.DoubleSide, vertexColors: true, roughness: .72, ...o });
  /* một chiếc lông dài (cánh, đuôi) nằm dọc trục -z */
  function quill(T, L, W, bend = .25) { const g = new T.PlaneGeometry(W, L, 2, 6); g.translate(0, L / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / L, x = p.getX(i); p.setXYZ(i, x, -(y * y) * bend * L - Math.abs(x) * .25, -y * L); } g.computeVertexNormals(); return g; }

  function leafTex(T, kind) {
    const k = 'l' + kind; if (texC[k]) return texC[k];
    return texC[k] = tex(T, 128, 128, (c, w, h) => {
      const r = rng(kind === 'blossom' ? 31 : kind === 'pine' ? 23 : 17); c.clearRect(0, 0, w, h);
      if (kind === 'pine') { c.lineWidth = 2; for (let i = 0; i < 220; i++) { const y = r() * h, sp = (y / h) * .48 * w, x = w / 2 + (r() - .5) * 8; const s = 150 + r() * 105; c.strokeStyle = `rgb(${s},${s},${s})`; c.beginPath(); c.moveTo(x, y * .92); c.lineTo(x + (r() < .5 ? -1 : 1) * sp * (.5 + r() * .5), y * .92 + 10 + r() * 10); c.stroke(); } return; }
      const n = kind === 'blossom' ? 24 : 34;
      for (let i = 0; i < n; i++) {
        const a = r() * 7, d = Math.sqrt(r()) * w * .38, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, s = 165 + r() * 90; c.save(); c.translate(x, y); c.rotate(r() * 7);
        if (kind === 'blossom') { for (let p = 0; p < 5; p++) { c.rotate(Math.PI * .4); c.fillStyle = `rgb(${s + 10},${s},${s})`; c.beginPath(); c.ellipse(0, -6, 4.6, 6.4, 0, 0, 7); c.fill(); } c.fillStyle = '#f7d24a'; c.beginPath(); c.arc(0, 0, 2, 0, 7); c.fill(); }
        else { const L = 11 + r() * 7; c.fillStyle = `rgb(${s},${s},${s})`; c.beginPath(); c.moveTo(0, -L); c.quadraticCurveTo(L * .62, -L * .1, 0, L); c.quadraticCurveTo(-L * .62, -L * .1, 0, -L); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -L); c.lineTo(0, L); c.stroke(); }
        c.restore();
      }
    });
  }
  /* lá sáng đều hai mặt, theo khối tán */
  function leafMat(T, m) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'strealleaf'; return m; }
  /* tán lá: blobs [{x,y,z,r,sy,c}], n cụm lá mỗi blob, size cỡ cụm */
  function foliage(T, blobs, o = {}) {
    const r = rng(o.seed || 3), P = [], N = [], U = [], C = [], I = [], col = new T.Color(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3();
    blobs.forEach(b => {
      const n = b.n || o.n || 40, sy = b.sy || 1;
      for (let i = 0; i < n; i++) {
        const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u), nx = Math.cos(a) * s, ny = u, nz = Math.sin(a) * s, d = b.r * (.62 + r() * .4), base = P.length / 3, sz = (b.s || o.size || .4) * (.75 + r() * .5);
        const cx = b.x + nx * d, cy = b.y + ny * d * sy, cz = b.z + nz * d; col.set(b.c).offsetHSL((r() - .5) * .03, 0, (r() - .5) * .08 + ny * .05); const ao = .62 + .38 * clamp((ny + 1) * .6 * (d / b.r));
        e.set(r() * 6.28, r() * 6.28, r() * 6.28); q.setFromEuler(e);
        if (o.up) { e.set((r() - .5) * .5, a, 0); q.setFromEuler(e); }
        for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.set(x * sz * .5, y * sz * .5, 0).applyQuaternion(q); P.push(cx + v.x, cy + v.y, cz + v.z); N.push(nx + v.x / sz * .5, ny * .8 + .35 + v.y / sz * .5, nz + v.z / sz * .5); U.push(x * .5 + .5, y * .5 + .5); C.push(col.r * ao, col.g * ao, col.b * ao); }
        I.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: leafTex(T, o.kind || 'leaf'), alphaTest: .4, side: T.DoubleSide, vertexColors: true, roughness: .75 })); m.castShadow = o.shadow !== false; m.receiveShadow = true; m.raycast = () => {};
leafMat(T, m.material); return m;
  }

  /* cây trồng dạng thẻ ảnh bắt chéo: items [{x,y,z,w,h,c}], kind wheat | lavender | corn */
  function cropTex(T, kind) {
    const k = 'c' + kind; if (texC[k]) return texC[k]; const r = rng(41);
    return texC[k] = tex(T, 128, 256, (c, w, h) => {
      const g = v => `rgb(${v},${v},${v})`;
      if (kind === 'corn') { c.lineWidth = 7; c.strokeStyle = g(170); c.beginPath(); c.moveTo(64, h); c.lineTo(64, 20); c.stroke(); for (let i = 0; i < 11; i++) { const y = h - 20 - i * 20, s = i % 2 ? 1 : -1, L = 58 - i * 2; c.fillStyle = g(150 + r() * 90); c.beginPath(); c.moveTo(64, y); c.quadraticCurveTo(64 + s * L * .5, y - 58, 64 + s * L, y - 14 + r() * 20); c.quadraticCurveTo(64 + s * L * .5, y - 42, 64, y + 9); c.fill(); } c.strokeStyle = g(235); c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(64, 24); c.lineTo(64 + (i - 3) * 7, 2); c.stroke(); } return; }
      if (kind === 'tulip') { c.fillStyle = '#4c6b3a'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(64, h); c.quadraticCurveTo(64 + q * 46, h * .72, 64 + q * 40, h * .42); c.quadraticCurveTo(64 + q * 14, h * .7, 64, h); c.fill(); } c.strokeStyle = '#4c6b3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(64, h); c.lineTo(64, 84); c.stroke(); [[-20, .22, 205], [20, -.22, 215], [0, 0, 255]].forEach(([dx, ro, v]) => { c.save(); c.translate(64 + dx, 52); c.rotate(ro); const g2 = c.createLinearGradient(0, -44, 0, 40); g2.addColorStop(0, g(v)); g2.addColorStop(1, g(v - 65)); c.fillStyle = g2; c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(26, -22, 27, 24, 0, 40); c.bezierCurveTo(-27, 24, -26, -22, 0, -46); c.fill(); c.restore(); }); return; }
      for (let i = 0; i < 15; i++) { const x = 12 + i * 7.4, t = 14 + r() * 40, b = x + (r() - .5) * 16; c.strokeStyle = g(kind === 'wheat' ? 170 + r() * 50 : 110 + r() * 40); c.lineWidth = 2.4; c.beginPath(); c.moveTo(b, h); c.quadraticCurveTo(b, h * .5, x, t + 40); c.stroke(); for (let q = 0; q < (kind === 'wheat' ? 11 : 16); q++) { c.fillStyle = g(195 + r() * 60); c.beginPath(); c.ellipse(x + (q % 2 ? 3.2 : -3.2), t + q * (kind === 'wheat' ? 5.5 : 5), 3.4, 5, q % 2 ? .5 : -.5, 0, 7); c.fill(); if (kind === 'wheat') { c.lineWidth = .9; c.strokeStyle = g(220); c.beginPath(); c.moveTo(x, t + q * 5); c.lineTo(x + (q % 2 ? 9 : -9), t + q * 5 - 14); c.stroke(); } } }
    });
  }
  function cards(T, items, kind) {
    const P = [], N = [], U = [], C = [], I = [], col = new T.Color(), r = rng(12);
    items.forEach(t => { const a0 = r() * 3; for (let k = 0; k < 2; k++) { const a = a0 + k * 1.57, dx = Math.cos(a) * t.w / 2, dz = Math.sin(a) * t.w / 2, b = P.length / 3; col.set(t.c); for (const [e, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(t.x + dx * e, t.y + y * t.h, t.z + dz * e); N.push(dx * e * .8, 1, dz * e * .8 + .3); U.push(e * .5 + .5, y); const s = y ? 1 : .42; C.push(col.r * s, col.g * s, col.b * s); } I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere();
    const m = new T.Mesh(g, leafMat(T, new T.MeshStandardMaterial({ map: cropTex(T, kind), alphaTest: .35, side: T.DoubleSide, vertexColors: true, roughness: .8 }))); m.raycast = () => {}; return m;
  }
  /* đá: khối tròn gồ ghề */
  const rocks = {};
  function rockGeo(T, seed = 1, detail = 3) {
    seed %= 12; const rk = seed + '_' + detail; if (rocks[rk]) return rocks[rk];
    const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = .8 + vnoise(v.x * 1.4 + seed * 7, v.y * 1.4, v.z * 1.4) * .42 + vnoise(v.x * 4 + seed * 3, v.y * 4, v.z * 4) * .1; v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
    // làm mượt pháp tuyến theo vị trí
    g.computeVertexNormals(); const n = g.attributes.normal, map = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); const a = map.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); map.set(k, a); } for (let i = 0; i < p.count; i++) { const a = map.get(p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } return rocks[rk] = g;
  }
  /* thân cây có rễ, cành */
  function trunk(T, H, seed = 1) {
    const h = 1.3, sd = seed % 5, r = rng(sd * 31 + 5), P = [{ a: [0, -.05, 0], b: [.03, h * .55, .02], r: [.17, .12], k: 0 }, { a: [.03, h * .55, .02], b: [-.02, h * 1.05, 0], r: [.12, .07], k: .06 }];
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(); P.push({ a: [Math.cos(a) * .08, .12, Math.sin(a) * .08], b: [Math.cos(a) * .32, -.04, Math.sin(a) * .32], r: [.08, .035], k: .08 }); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), y = h * (.62 + i * .06); P.push({ a: [0, y, 0], b: [Math.cos(a) * .55, y + .38, Math.sin(a) * .55], r: [.055, .022], k: .05 }); }
    const g = sdf(T, 'trunk' + sd, P, { res: 54, bump: [.022, 12] }), m = new T.Mesh(g, skin(T, { color: 0x6b5038, rough: .95, bump: .03, scale: 22, mott: .4 })); m.scale.y = H / h; return m;
  }
  /* mây: mỗi đám là một tấm ảnh mềm luôn quay về máy quay (3 dáng) */
  function cloudMat(T) {
    return [0, 1, 2].map(k => {
      const t = texC['cl' + k] || (texC['cl' + k] = tex(T, 256, 128, (c, w, h) => {
        const im = c.createImageData(w, h), r = rng(k * 13 + 5), B = Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return [u * .68, .42 - r() * .4 * (1 - u * u), .2 + (1 - u * u) * .22 + r() * .08]; });
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / w * 2 - 1) * 1.05, v = (y / h * 2 - 1) * .62, n = vnoise(x * .045, y * .045, k * 3) * .55 + vnoise(x * .11, y * .11, 5 + k) * .3 + vnoise(x * .25, y * .25, 9) * .15; let a = 0; for (const b of B) a = Math.max(a, 1 - Math.hypot(u - b[0], (v - b[1] * .6) * 1.15) / b[2]); a = clamp((a - (1 - n) * .42) * 3.2) * clamp((1 - Math.abs(y / h * 2 - 1)) * 6); const s = clamp(1.03 - Math.max(0, v + .1) * .55 + (n - .5) * .22), i = (y * w + x) * 4; im.data[i] = 250 * s; im.data[i + 1] = 252 * s; im.data[i + 2] = 255 * Math.min(1, s + .03); im.data[i + 3] = 255 * a * a * (3 - 2 * a); }
        c.putImageData(im, 0, 0);
      }));
      return new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: .92 });
    });
  }
  function cloud(T, mats, seed = 1, w = 4) { const s = new T.Sprite(mats[seed % 3]); s.scale.set(w * 1.25, w * .56, 1); s.raycast = () => {}; return s; }

  /* ---------- 5. MẮT ---------- */
  function eyeball(T, r, o = {}) {
    const key = 'e' + (o.iris || '') + (o.pupil || '') + (o.white || '') + (o.ir || ''), W = 128;
    const t = texC[key] || (texC[key] = tex(T, W, W, c => {
      const R = W * .5 * (o.ir || .8), rnd = rng(9); c.fillStyle = o.white || '#1a0f0a'; c.fillRect(0, 0, W, W);
      if (o.white) for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(190,80,70,.16)'; const a = rnd() * 7; c.beginPath(); c.moveTo(64 + Math.cos(a) * 63, 64 + Math.sin(a) * 63); c.lineTo(64 + Math.cos(a + .15) * (R + 5), 64 + Math.sin(a + .15) * (R + 5)); c.stroke(); }
      const g = c.createRadialGradient(64, 64, R * .2, 64, 64, R); g.addColorStop(0, o.iris2 || o.iris || '#5a3219'); g.addColorStop(.75, o.iris || '#4a2812'); g.addColorStop(1, '#0d0705'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, R, 0, 7); c.fill();
      for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, l = .55 + rnd() * .4; c.strokeStyle = i % 2 ? 'rgba(255,220,170,.16)' : 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(64 + Math.cos(a) * R * .4, 64 + Math.sin(a) * R * .4); c.lineTo(64 + Math.cos(a) * R * l, 64 + Math.sin(a) * R * l); c.stroke(); }
      c.fillStyle = '#020202'; c.beginPath(); if (o.pupil === 'bar') c.ellipse(64, 64, R * .62, R * .26, 0, 0, 7); else c.arc(64, 64, R * (o.pupil === 'big' ? .62 : .44), 0, 7); c.fill();
    }));
    const g = new T.SphereGeometry(r, 22, 16), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getZ(i) > 0 ? p.getX(i) / r * .5 + .5 : .02, p.getZ(i) > 0 ? p.getY(i) / r * .5 + .5 : .02);
    return new T.Mesh(g, new T.MeshPhysicalMaterial({ map: t, roughness: .18, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6 }));
  }

  /* ---------- 6. ÁNH SÁNG MÔI TRƯỜNG ---------- */
  function env(T, renderer, scene, o = {}) {
    try {
      const pm = new T.PMREMGenerator(renderer), es = new T.Scene(), G = o.ground || '.24,.26,.14';
      const mat = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){vec3 n=normalize(p);vec3 c=mix(vec3(${G}),mix(vec3(.86,.9,.95),vec3(.32,.52,.9),pow(clamp(n.y,0.,1.),.6)),smoothstep(-.06,.08,n.y));c+=vec3(1.,.9,.72)*pow(max(dot(n,normalize(vec3(.5,.72,.48))),0.),60.)*14.;c+=vec3(.75,.85,1.)*smoothstep(.82,.9,dot(n,normalize(vec3(-.8,.35,.5))))*1.6;gl_FragColor=vec4(c,1.);}` });
      es.add(new T.Mesh(new T.SphereGeometry(10, 48, 24), mat)); const rt = pm.fromScene(es, .02); scene.environment = rt.texture; scene.environmentIntensity = o.k == null ? .55 : o.k; pm.dispose(); mat.dispose(); return rt;
    } catch (_) { return null; }
  }

  /* ---------- xếp hàng dựng cảnh: mỗi lần một cảnh, khung đang hiện trên màn hình được dựng trước ---------- */
  const jobs = []; let working = false, poll = 0;
  const onPage = h => h.isConnected && h.getClientRects().length > 0;
  async function drain() {
    if (working) return; const i = jobs.findIndex(j => onPage(j.host));
    if (i < 0) { if (jobs.length && !poll) poll = setTimeout(() => { poll = 0; drain(); }, 300); return; }
    working = true; const j = jobs.splice(i, 1)[0]; await quiet(); try { j.ok(await j.fn()); } catch (e) { j.bad(e); } working = false; drain();
  }
  /* Chờ trang vẽ xong đã: card màn hình còn bận thì riêng lệnh tạo khung WebGL cũng chặn trang hơn một giây */
  const quiet = (max = 1500) => new Promise(done => {
    const t0 = performance.now(); let last = 0, ok = 0; const end = setTimeout(done, max + 400);
    const step = t => { ok = last && t - last < 40 ? ok + 1 : 0; last = t; if (ok >= 6 || performance.now() - t0 > max) { clearTimeout(end); done(); } else requestAnimationFrame(step); }; requestAnimationFrame(step);
  });
  const queue = (host, fn) => new Promise((ok, bad) => { jobs.push({ host, fn, ok, bad }); drain(); });
  const nap = () => new Promise(r => setTimeout(r, 0)); // nhường luồng chính cho trang giữa các bước dựng

  /* ---------- 7. NHỊP VẼ CHUNG (v106) ----------
     Mọi cảnh 3D xin khung hình qua frame() thay cho requestAnimationFrame:
       - mỗi nhịp chỉ vẽ một cảnh, tối đa 30 hình mỗi giây; cảnh đang kéo thì 60
       - đang cuộn, vừa bấm nút hay vừa đổi giao diện thì nhường máy cho trang
       - hai cảnh cùng hiện: cảnh to nhất hoặc đang rê chuột chạy trước, cảnh kia chạy chậm hoặc đứng yên
       - 60 giây không ai động vào trang thì nghỉ, rê chuột là chạy tiếp
     Mức chi tiết 0 đến 4 dùng chung cho cả trang, tự tăng khi trang không giữ được độ mượt. */
  const gfx = () => window.EVPerf ? EVPerf.mode() : 'auto';
  const LVK = 'st_real_lv2', WEAK = /vega|radeon\(tm\) graphics|radeon graphics|intel|iris|uhd|mali|adreno|powervr|apple gpu/i, NONE = /swiftshader|llvmpipe|basic render|software/i;
  let LV = -1, forced = '';
  const saved = () => { try { const v = JSON.parse(localStorage.getItem(LVK)); return v && Date.now() - v.t < 6048e5 ? clamp(v.lv, 0, 4) : -1; } catch (_) { return -1; } };
  const keep = () => { try { localStorage.setItem(LVK, JSON.stringify({ lv: LV, t: Date.now() })); } catch (_) {} };
  const startLevel = () => { const m = lowFx() || gfx() === 'low' ? 'low' : gfx() === 'high' ? 'high' : 'auto'; if (m !== forced) { forced = m; LV = m === 'low' ? 3 : m === 'high' ? 0 : saved(); } return Math.max(0, LV); };
  /* Lần đầu chạy: nhìn tên card màn hình để chọn mức, khỏi phải giật rồi mới hạ */
  const base = n => NONE.test(n) ? 4 : WEAK.test(n) || (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 0; let floor = 9;
  function guess(renderer) {
    const known = startLevel() > 0 || LV === 0; if (known && floor < 9) return;
    let n = ''; try { const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); n = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''); } catch (_) {}
    floor = base(n); if (known) return; LV = floor; keep(); tell();
  }
  /* data-st-weak: máy đồ họa yếu, thẻ kính thôi làm mờ nền (studyt-glass.css), hình động nghỉ sớm (studyt-boost.js) */
  const tell = () => { const r = document.documentElement, w = LV >= 1 && forced !== 'high'; if (r.hasAttribute('data-st-weak') !== w) { r.toggleAttribute('data-st-weak', w); r.toggleAttribute('data-lg-lite', w); } };
  const PR = [1, .9, .82, .74, .74], SH = [1, 2, 2, 3, 4], FPS = [30, 30, 30, 24, 24];

  const wait = new Map(), info = new WeakMap(); let fid = 0, tick = 0, timer = 0, prevT = 0, drew = 0, hot = null;
  let act = performance.now(), hold = 0, touched = -9e9, sum = 0, cnt = 0, bad = 0, calm = performance.now() + 9000, good = 0, tryAt = -1e9, locked = false;
  const st = c => { let x = info.get(c); if (!x) { x = { last: -9e9, due: true, seen: performance.now(), area: 1, at: -9e9, w: 0, h: 0 }; info.set(c, x); c.addEventListener('pointerenter', () => { hot = c; pump(); }); c.addEventListener('pointerleave', () => { if (hot === c) hot = null; }); } return x; };
  const area = (c, x, now) => { if (now - x.at > 700) { x.at = now; const r = c.getBoundingClientRect(); x.area = Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)) * Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)); } return x.area; };
  const grabbed = c => c.classList.contains('grab');
  function pump() { if (tick || !wait.size) return; clearTimeout(timer); timer = 0; tick = requestAnimationFrame(step); }
  function later(ms) { prevT = 0; if (!timer && !tick) timer = setTimeout(() => { timer = 0; pump(); }, ms); }
  function step(t) {
    tick = 0; if (!wait.size) { prevT = 0; return; }
    const now = performance.now(), lv = startLevel();
    if (prevT && now > calm) judge(t - prevT); prevT = t;
    let best = null, all = 0, awake = false; const idle = now - act > 6e4;
    for (const [id, j] of wait) { const x = st(j.c); j.x = x; j.a = area(j.c, x, now) * (j.c === hot ? 9 : 1) * (grabbed(j.c) ? 99 : 1); if (j.c.width !== x.w || j.c.height !== x.h) x.due = true; if (!best || j.a > best.a) best = j; j.id = id; all++; }
    let run = null, over = -1e9;
    for (const j of wait.values()) {
      const g = grabbed(j.c), main = j === best, x = j.x; let gap;
      if (x.due) gap = 0; else if (now < hold && !g) continue;
      else if (g) gap = 1000 / 62;
      else if (idle) { if (!j.c.dataset.keep) continue; gap = 100; }
      else if (now - x.seen < 1500) gap = 1000 / 30;
      else if (main) { if (lv >= 4 && hot !== j.c) continue; gap = 1000 / FPS[lv]; }
      else { if (lv >= 2) continue; gap = 1000 / 14; }
      awake = true; const o = now - x.last - gap + 3; if (o >= 0 && (x.due || o + (main ? 1 : 0) > over)) { over = x.due ? 9e9 : o; run = j; }
    }
    if (run) { wait.delete(run.id); const x = run.x; x.due = false; x.last = now; drew++; try { run.fn(t); } finally { x.w = run.c.width; x.h = run.c.height; } }
    if (awake) { if (!tick) tick = requestAnimationFrame(step); } else if (wait.size) later(now < hold ? hold - now + 4 : 400);
  }
  /* Trang chạy đủ mượt không: tính khoảng cách trung bình giữa hai khung hình khi có cảnh 3D đang chạy */
  function judge(ms) {
    if (window.__nojudge) return; if (working) { sum = cnt = drew = 0; calm = performance.now() + 9000; return; } // đang dựng cảnh khác, card màn hình còn bận biên dịch thì đo chưa đúng
    if (ms > 160 || ms < 2) return; sum += ms; if (++cnt < 50) return; const avg = sum / cnt, n = drew; sum = cnt = drew = 0;
    /* Đang mượt mà mức lại thấp hơn mức hợp với máy: thử nâng lại một bậc. Nâng xong mà giật thì hạ xuống và thôi không thử nữa */
    if (avg < 18.4) { bad = 0; if (forced === 'auto' && !locked && LV > floor && ++good >= 6) { good = 0; tryAt = performance.now(); shift(-1); } return; }
    good = 0; if (n < 8 || gfx() === 'high') return; // không vẽ gì thì chậm là do việc khác
    if (avg < 21.5) { bad = 0; return; } if (++bad < 3 && avg < 32) return; bad = 0;
    if (performance.now() - tryAt < 25e3) locked = true; if (LV < 4) shift(1);
  }
  function shift(by) { LV += by; if (forced === 'auto') keep(); tell(); calm = performance.now() + 900; for (const j of wait.values()) st(j.c).due = true; }
  const frame = (c, fn) => { const id = ++fid; st(c); wait.set(id, { c, fn }); pump(); return id; };
  const drop = id => { wait.delete(id); };
  /* Ô chứa đổi cỡ: chờ nó đứng yên rồi mới cấp lại khung vẽ, vẽ luôn trong cùng lượt nên không có lúc nào trống hình */
  function fit(host, canvas, apply) {
    let w = 0, h = 0, t = 0; canvas.style.objectFit = 'cover';
    const go = () => { t = 0; const W = host.clientWidth, H = host.clientHeight; if (!W || !H || (W === w && H === h)) return; w = W; h = H; apply(W, H); };
    const ro = new ResizeObserver(() => { if (!w) return go(); clearTimeout(t); t = setTimeout(go, 130); }); ro.observe(host); return ro;
  }
  const wake = c => { if (c) st(c).due = true; else for (const j of wait.values()) st(j.c).due = true; pump(); };
  const rest = ms => { hold = Math.max(hold, performance.now() + ms); };
  const near = e => e.target instanceof Element && !!e.target.closest('canvas');
  for (const ev of ['pointermove', 'pointerdown', 'wheel', 'touchmove', 'keydown']) addEventListener(ev, e => {
    const n = performance.now(), slept = n - act > 6e4; act = n; if (ev !== 'pointermove') touched = n;
    if (ev === 'pointerdown' && !near(e)) rest(260); if (slept) pump();
  }, { passive: true, capture: true });
  document.addEventListener('scroll', () => { const n = performance.now(); if (n - touched < 2500) rest(150); }, { passive: true, capture: true });
  addEventListener('click', e => { if (!near(e)) rest(360); }, { passive: true, capture: true });
  /* Đổi giao diện: vẽ lại đúng một khung với ánh sáng mới rồi nhường máy cho hiệu ứng chuyển */
  new MutationObserver(() => { wake(); rest(520); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-st-look'] });
  document.addEventListener('visibilitychange', () => { prevT = 0; act = performance.now(); if (!document.hidden) pump(); });

  /* Kính, lá hai mặt vẽ một lượt. Vẽ hai lượt thì three.js dựng lại vật liệu ở từng khung hình */
  const single = scene => {
    const own = new Map();
    scene.traverse(o => {
      for (const m of [].concat(o.material || [])) if (m.transparent && m.side === 2) m.forceSinglePass = true;
      /* Một vật liệu mà vừa lưới có xương vừa lưới thường cùng dùng thì three.js tra lại chương trình ở mỗi lần vẽ, nên tách làm hai */
      const m = o.material; if (!m || Array.isArray(m) || !o.isMesh) return; const k = [!!o.isSkinnedMesh, !!o.isInstancedMesh, !!o.instanceColor].join();
      if (!own.has(m)) { own.set(m, { [k]: m }); return; } const v = own.get(m); if (v[k]) { o.material = v[k]; return; }
      const u = m.userData; let c; m.userData = {}; try { c = m.clone(); } finally { m.userData = u; }
      c.userData = u; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; o.material = v[k] = c;
    });
  };
  /* Gọi gov.tick() ngay trước khi vẽ: đổi độ nét, số lớp lông, nhịp vẽ lại bóng theo mức chung */
  /* Mức chung đặt độ nét, số lớp lông, nhịp bóng cho từng cảnh */
  function governor(renderer, scene, dpr) {
    guess(renderer); let lv = -1, sh = 0; renderer.setPixelRatio(dpr * PR[startLevel()]); // đặt ngay từ đầu, khỏi cấp lại bộ nhớ khung hình
    const g = {
      get level() { return startLevel(); }, skip: () => false,
      tick() {
        const n = startLevel(); renderer.shadowMap.autoUpdate = false;
        if (n !== lv) { if (lv < 0) single(scene); lv = n; sh = 0; scene.traverse(o => { if (o.userData.fur) setLayers(o, lv); }); const p = dpr * PR[lv]; if (Math.abs(renderer.getPixelRatio() - p) > .001) renderer.setPixelRatio(p); }
        if (sh-- <= 0) { sh = SH[lv] - 1; renderer.shadowMap.needsUpdate = true; }
      }
    };
    return g;
  }
  const smooth = () => startLevel() < 3; // khử răng cưa chỉ bật khi máy đủ sức

  /* Nạp cảnh từng phần trước khi hiện: biên dịch ở luồng nền, rồi vẽ thử từng nhóm nhỏ vào một điểm ảnh.
     Trước đây khung hình đầu tiên làm hết việc này một lần nên trang đứng hình cả giây. */
  const sent = new WeakMap();
  /* Gửi vật liệu của những gì đã dựng cho card màn hình biên dịch dần, trong lúc trang dựng tiếp phần còn lại */
  async function prep(renderer, scene, cam, alive = () => true) {
    single(scene); let seen = sent.get(renderer); if (!seen) sent.set(renderer, seen = new Set()); const todo = [];
    scene.traverseVisible(o => { if (!o.isMesh && !o.isPoints && !o.isSprite && !o.isLine) return; const k = [].concat(o.material).map(m => m.uuid).join() + !!o.isInstancedMesh + !!o.isSkinnedMesh; if (!seen.has(k)) { seen.add(k); todo.push(o); } });
    let t = performance.now();
    for (const o of todo) { const kids = o.children; o.children = []; try { renderer.compile(o, cam, scene); } finally { o.children = kids; } if (performance.now() - t > 7) { await nap(); t = performance.now(); } if (!alive()) return; }
  }
  async function warm(T, renderer, scene, cam, alive = () => true) {
    single(scene); const things = []; scene.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isSprite || o.isLine) things.push(o); });
    try {
      await prep(renderer, scene, cam, alive); if (!alive()) return;
      if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, cam), new Promise(r => setTimeout(r, 6000))]);
    } catch (_) {}
    if (!alive()) return;
    const mask = things.map(o => o.layers.mask), cull = things.map(o => o.frustumCulled), auto = renderer.shadowMap.autoUpdate; things.forEach(o => { o.layers.mask = 1 << 30; o.frustumCulled = false; });
    renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1);
    try {
      for (let i = 0, n = 1; i < things.length && alive();) {
        const a = performance.now(); for (let k = i; k < i + n && k < things.length; k++) things[k].layers.mask = mask[k];
        renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
        for (let k = i; k < i + n && k < things.length; k++) things[k].layers.mask = 1 << 30;
        i += n; const d = performance.now() - a; n = d < 6 ? Math.min(16, n * 2) : d > 14 ? Math.max(1, n >> 1) : n; await nap();
      }
    } catch (_) {} finally { things.forEach((o, i) => { o.layers.mask = mask[i]; o.frustumCulled = cull[i]; }); renderer.setScissorTest(false); renderer.shadowMap.autoUpdate = auto; renderer.shadowMap.needsUpdate = true; }
  }

  window.StudyTReal = { sdf, skin, fur, creature, hang, ear, feathers, featherMat, quill, load, pack, fetchModels, queue, nap, leafMat, foliage, cards, rockGeo, trunk, cloud, cloudMat, eyeball, env, governor, frame, drop, wake, rest, idle: () => performance.now() - act > 6e4, smooth, warm, prep, fit, busy: () => working || jobs.length > 0, tex, vnoise, lowFx, rng };
})();
