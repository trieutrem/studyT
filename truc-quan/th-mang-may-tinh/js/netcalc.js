/* NetLab – lõi tính toán mạng (IPv4, VLSM, IPv6, DHCP). Thuần logic, không phụ thuộc giao diện. */
(function (root) {
  'use strict';
  const N = {};

  /* ---------------- IPv4 cơ bản ---------------- */
  N.parseIP = function (s) {
    if (typeof s !== 'string') return null;
    s = s.trim();
    const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return null;
    const o = m.slice(1).map(Number);
    if (o.some(x => x > 255)) return null;
    return ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3];
  };
  N.ip = function (n) { n = n >>> 0; return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); };
  N.octets = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  N.maskInt = p => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
  N.mask = p => N.ip(N.maskInt(p));
  N.bin8 = o => o.toString(2).padStart(8, '0');
  N.binIP = n => N.octets(n).map(N.bin8).join('.');
  N.prefixFromMask = function (s) {
    const n = N.parseIP(s);
    if (n === null) return -1;
    const b = n.toString(2).padStart(32, '0');
    if (/01/.test(b)) return -1; // mask không liên tục
    return b.indexOf('0') === -1 ? 32 : b.indexOf('0');
  };
  /* Nhận "/26", "26", "255.255.255.192" */
  N.parsePrefix = function (s) {
    if (s === undefined || s === null) return -1;
    s = String(s).trim().replace(/^\//, '');
    if (/^\d{1,2}$/.test(s)) { const p = +s; return p <= 32 ? p : -1; }
    return N.prefixFromMask(s);
  };
  /* "192.168.1.0/24" hoặc "192.168.1.0 255.255.255.0" */
  N.parseCIDR = function (s) {
    s = (s || '').trim();
    let m = s.match(/^([\d.]+)\s*(?:\/\s*|\s+)([\d.]+)$/);
    if (!m) return null;
    const ip = N.parseIP(m[1]), p = N.parsePrefix(m[2]);
    if (ip === null || p < 0) return null;
    return { ip, prefix: p };
  };

  N.classOf = function (n) {
    const f = n >>> 24;
    if (f < 128) return { cls: 'A', def: 8, range: '1 – 126 (0 và 127 dành riêng)', bits: '0xxxxxxx' };
    if (f < 192) return { cls: 'B', def: 16, range: '128 – 191', bits: '10xxxxxx' };
    if (f < 224) return { cls: 'C', def: 24, range: '192 – 223', bits: '110xxxxx' };
    if (f < 240) return { cls: 'D', def: null, range: '224 – 239 (Multicast)', bits: '1110xxxx' };
    return { cls: 'E', def: null, range: '240 – 255 (Dự phòng/thử nghiệm)', bits: '1111xxxx' };
  };
  N.inNet = (n, net, p) => ((n & N.maskInt(p)) >>> 0) === ((net & N.maskInt(p)) >>> 0);
  N.special = function (n) {
    const t = [];
    if (N.inNet(n, N.parseIP('10.0.0.0'), 8)) t.push({ k: 'private', t: 'Private lớp A (RFC 1918: 10.0.0.0 – 10.255.255.255)' });
    if (N.inNet(n, N.parseIP('172.16.0.0'), 12)) t.push({ k: 'private', t: 'Private lớp B (RFC 1918: 172.16.0.0 – 172.31.255.255)' });
    if (N.inNet(n, N.parseIP('192.168.0.0'), 16)) t.push({ k: 'private', t: 'Private lớp C (RFC 1918: 192.168.0.0 – 192.168.255.255)' });
    if (N.inNet(n, N.parseIP('127.0.0.0'), 8)) t.push({ k: 'loop', t: 'Loopback (127.0.0.0/8) – địa chỉ máy tự gọi chính nó' });
    if (N.inNet(n, N.parseIP('169.254.0.0'), 16)) t.push({ k: 'apipa', t: 'APIPA/Link-local (169.254.0.0/16) – máy tự đặt khi KHÔNG xin được IP từ DHCP' });
    if (n === 0) t.push({ k: 'zero', t: '0.0.0.0 – "mọi địa chỉ"/chưa có địa chỉ, dùng trong default route' });
    if (n === 0xFFFFFFFF) t.push({ k: 'bcast', t: '255.255.255.255 – Limited broadcast' });
    if (N.inNet(n, N.parseIP('224.0.0.0'), 4)) t.push({ k: 'mcast', t: 'Multicast (lớp D)' });
    if (N.inNet(n, N.parseIP('203.0.113.0'), 24) || N.inNet(n, N.parseIP('198.51.100.0'), 24) || N.inNet(n, N.parseIP('192.0.2.0'), 24))
      t.push({ k: 'doc', t: 'Dải dành cho tài liệu/ví dụ (RFC 5737) – trong bài lab đóng vai địa chỉ Public' });
    return t;
  };
  N.isPrivate = n => N.special(n).some(x => x.k === 'private');

  N.subnet = function (ipn, p) {
    const m = N.maskInt(p);
    const net = (ipn & m) >>> 0;
    const size = Math.pow(2, 32 - p);
    const bc = (net + size - 1) >>> 0;
    const usable = p >= 31 ? (p === 31 ? 2 : 1) : size - 2;
    // octet "thú vị": octet đầu tiên mà mask không phải 255
    const oi = p === 0 ? 0 : (p % 8 === 0 ? p / 8 - 1 : Math.floor(p / 8));
    const maskOct = p === 0 ? 0 : N.octets(m)[oi];
    const step = 256 - maskOct;
    return {
      ip: ipn, prefix: p, mask: m, net, bc, size, usable,
      first: p >= 31 ? net : net + 1, last: p >= 31 ? bc : bc - 1,
      wildcard: (~m) >>> 0, oi, step,
      netS: N.ip(net), bcS: N.ip(bc), maskS: N.ip(m), firstS: N.ip(p >= 31 ? net : net + 1), lastS: N.ip(p >= 31 ? bc : bc - 1)
    };
  };

  /* Số bit host nhỏ nhất đủ chứa h host (trừ Network + Broadcast) */
  N.hostBits = function (h) { let b = 2; while (Math.pow(2, b) - 2 < h) b++; return b; };
  N.prefixForHosts = h => 32 - N.hostBits(h);
  N.subnetBits = function (k) { let b = 0; while (Math.pow(2, b) < k) b++; return b; };

  /* Chia đều (FLSM) */
  N.flsm = function (base, p, need) {
    // need: {subnets:k} hoặc {hosts:h}
    const out = { base: N.ip((base & N.maskInt(p)) >>> 0), p, steps: [] };
    let n;
    if (need.subnets) {
      n = N.subnetBits(need.subnets);
      out.steps.push(`Cần ${need.subnets} mạng con → tìm n nhỏ nhất sao cho 2^n ≥ ${need.subnets} → n = ${n} (2^${n} = ${Math.pow(2, n)}).`);
    } else {
      const hb = N.hostBits(need.hosts);
      n = 32 - p - hb;
      out.steps.push(`Cần ${need.hosts} host/mạng → tìm m nhỏ nhất sao cho 2^m − 2 ≥ ${need.hosts} → m = ${hb} (2^${hb} − 2 = ${Math.pow(2, hb) - 2}). Số bit mượn n = ${32 - p} − ${hb} = ${n}.`);
    }
    if (n < 0 || p + n > 30) { out.error = 'Không đủ bit để chia theo yêu cầu (prefix mới vượt /30).'; return out; }
    const np = p + n, m = 32 - np;
    out.n = n; out.m = m; out.newPrefix = np;
    out.hostsPer = Math.pow(2, m) - 2; out.count = Math.pow(2, n);
    const info = N.subnet(base, np);
    out.mask = info.maskS; out.step = info.step; out.oi = info.oi;
    out.steps.push(`Bit host còn lại m = ${32 - p} − ${n} = ${m} → số host dùng được = 2^${m} − 2 = ${out.hostsPer}.`);
    out.steps.push(`Prefix mới = /${p} + ${n} = /${np} → Subnet mask = ${info.maskS}.`);
    out.steps.push(`Bước nhảy (block size) = 256 − ${N.octets(info.mask)[info.oi]} = ${info.step} (tính ở octet thứ ${info.oi + 1}).`);
    out.list = [];
    const start = (base & N.maskInt(p)) >>> 0;
    const lim = Math.min(out.count, 1024);
    for (let i = 0; i < lim; i++) {
      const s = N.subnet((start + i * Math.pow(2, m)) >>> 0, np);
      out.list.push(s);
    }
    return out;
  };

  /* VLSM: order 'given' (giữ thứ tự) hoặc 'desc' (lớn → nhỏ). Có căn biên (alignment). */
  N.vlsm = function (base, p, reqs, order) {
    const start = (base & N.maskInt(p)) >>> 0;
    const end = start + Math.pow(2, 32 - p); // exclusive
    let list = reqs.map((r, i) => ({ ...r, idx: i }));
    if (order === 'desc') list = list.slice().sort((a, b) => b.hosts - a.hosts || a.idx - b.idx);
    let ptr = start;
    const res = { start, end, order, rows: [], gaps: [], overflow: false, total: 0 };
    for (const r of list) {
      const hb = N.hostBits(r.hosts);
      const size = Math.pow(2, hb);
      const pre = 32 - hb;
      res.total += size;
      const aligned = Math.ceil((ptr - start) / size) * size + start;
      if (res.overflow || aligned + size > end) {
        if (!res.overflow) res.failAt = aligned;
        res.overflow = true;
        res.rows.push({ ...r, hb, size, pre, fail: true, tryAt: aligned });
        continue;
      }
      if (aligned > ptr) res.gaps.push({ from: ptr, to: aligned - 1, before: r.name });
      const s = N.subnet(aligned, pre);
      res.rows.push({ ...r, hb, size, pre, s });
      ptr = aligned + size;
    }
    res.used = ptr - start;
    res.free = res.overflow ? 0 : end - ptr;
    return res;
  };

  /* Bài tập vận dụng 1 – Bài 1 (tài liệu): VLSM với X */
  N.docVLSM = function (X) {
    const reqs = [
      { key: 'S1', name: 'BRANCH2 Fa0/1', dev: 'BRANCH2', ifc: 'Fa0/1', hosts: 40 + X },
      { key: 'S2', name: 'BRANCH2 Fa0/0', dev: 'BRANCH2', ifc: 'Fa0/0', hosts: 30 + X },
      { key: 'S3', name: 'BRANCH1 Fa0/0', dev: 'BRANCH1', ifc: 'Fa0/0', hosts: 10 },
      { key: 'S4', name: 'BRANCH1 Fa0/1', dev: 'BRANCH1', ifc: 'Fa0/1', hosts: 20 + X },
      { key: 'S5', name: 'WAN HQ – BRANCH1', dev: 'WAN', ifc: '', hosts: 2 },
      { key: 'S6', name: 'WAN HQ – BRANCH2', dev: 'WAN', ifc: '', hosts: 2 },
      { key: 'S7', name: 'HQ Fa0/1', dev: 'HQ', ifc: 'Fa0/1', hosts: 20 }
    ];
    const base = N.parseIP(`192.168.${X}.0`);
    const given = N.vlsm(base, 24, reqs, 'given');
    const desc = N.vlsm(base, 24, reqs, 'desc');
    return { X, base, reqs, given, desc };
  };

  /* DHCP range */
  N.dhcp = function (o) {
    // o: {net, prefix, start, end, exStart, exEnd, gw, server}
    const r = { errors: [], warns: [], steps: [] };
    const s = N.subnet(o.net, o.prefix);
    r.s = s;
    if (((o.net & s.mask) >>> 0) !== o.net) r.warns.push(`Địa chỉ ${N.ip(o.net)} không phải Network ID của /${o.prefix}. Network ID đúng là ${s.netS}.`);
    const inside = x => x >= s.first && x <= s.last;
    [['Địa chỉ bắt đầu', o.start], ['Địa chỉ kết thúc', o.end]].forEach(([n, v]) => { if (!inside(v)) r.errors.push(`${n} ${N.ip(v)} nằm ngoài dải host hợp lệ ${s.firstS} – ${s.lastS}.`); });
    if (o.end < o.start) r.errors.push('Địa chỉ kết thúc nhỏ hơn địa chỉ bắt đầu.');
    const pool = o.end - o.start + 1;
    let ex = 0;
    if (o.exStart !== null && o.exEnd !== null) {
      if (o.exEnd < o.exStart) r.errors.push('Dải loại trừ: địa chỉ cuối nhỏ hơn địa chỉ đầu.');
      const a = Math.max(o.exStart, o.start), b = Math.min(o.exEnd, o.end);
      ex = b >= a ? b - a + 1 : 0;
      if (ex === 0) r.warns.push('Dải loại trừ không giao với dải cấp phát – không có tác dụng.');
    }
    r.pool = pool; r.ex = ex; r.avail = Math.max(0, pool - ex);
    // địa chỉ đầu tiên cấp cho client
    let f = o.start;
    while (f <= o.end && o.exStart !== null && f >= o.exStart && f <= o.exEnd) f++;
    if (o.server !== null && f === o.server) f++;
    r.firstLease = f <= o.end ? f : null;
    const isEx = x => o.exStart !== null && x >= o.exStart && x <= o.exEnd;
    const inPool = x => x >= o.start && x <= o.end;
    if (o.gw !== null) {
      if (!inside(o.gw)) r.errors.push(`Default Gateway ${N.ip(o.gw)} không cùng mạng ${s.netS}/${o.prefix} với client → client không ra khỏi mạng được.`);
      else if (inPool(o.gw) && !isEx(o.gw)) r.warns.push(`Gateway ${N.ip(o.gw)} nằm trong dải cấp phát nhưng KHÔNG bị loại trừ → có thể bị cấp trùng cho client (xung đột IP).`);
    }
    if (o.server !== null && inPool(o.server) && !isEx(o.server)) r.warns.push(`IP của DHCP Server ${N.ip(o.server)} nằm trong dải cấp phát nhưng không bị loại trừ → nguy cơ trùng IP.`);
    r.steps.push(`Mạng: ${s.netS}/${o.prefix} (mask ${s.maskS}), host hợp lệ ${s.firstS} – ${s.lastS} (${s.usable} host).`);
    r.steps.push(`Số địa chỉ trong dải cấp phát = ${N.ip(o.end)} − ${N.ip(o.start)} + 1 = ${pool}.`);
    r.steps.push(`Số địa chỉ bị loại trừ (phần giao với dải cấp phát) = ${ex}.`);
    r.steps.push(`Số địa chỉ thực sự cấp cho client = ${pool} − ${ex} = ${r.avail}.`);
    if (r.firstLease !== null) r.steps.push(`Client đầu tiên thường nhận địa chỉ trống nhỏ nhất không bị loại trừ: ${N.ip(r.firstLease)}.`);
    return r;
  };

  /* ---------------- IPv6 ---------------- */
  N.parse6 = function (s) {
    if (typeof s !== 'string') return null;
    s = s.trim().toLowerCase();
    let plen = null;
    const sl = s.split('/');
    if (sl.length > 2) return null;
    if (sl.length === 2) { if (!/^\d{1,3}$/.test(sl[1]) || +sl[1] > 128) return null; plen = +sl[1]; s = sl[0]; }
    let zone = null;
    if (s.includes('%')) { zone = s.split('%')[1]; s = s.split('%')[0]; }
    // IPv4 nhúng ở cuối
    let v4 = null;
    const m4 = s.match(/^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/);
    if (m4) { v4 = N.parseIP(m4[2]); if (v4 === null) return null; s = m4[1] + (v4 >>> 16).toString(16) + ':' + (v4 & 0xFFFF).toString(16); }
    if (!/^[0-9a-f:]+$/.test(s)) return null;
    const dc = s.split('::');
    if (dc.length > 2) return null;
    const part = x => (x === '' ? [] : x.split(':'));
    const a = part(dc[0]), b = dc.length === 2 ? part(dc[1]) : [];
    if ([...a, ...b].some(g => g === '' || g.length > 4)) return null;
    let groups;
    if (dc.length === 2) {
      const miss = 8 - a.length - b.length;
      if (miss < 1) return null;
      groups = [...a, ...Array(miss).fill('0'), ...b];
    } else groups = a;
    if (groups.length !== 8) return null;
    return { g: groups.map(x => parseInt(x, 16)), plen, zone };
  };
  N.big6 = g => g.reduce((acc, x) => (acc << 16n) + BigInt(x), 0n);
  N.groups6 = v => { const g = []; for (let i = 7; i >= 0; i--) g.push(Number((v >> BigInt(16 * i)) & 0xFFFFn)); return g; };
  N.expand6 = g => g.map(x => x.toString(16).padStart(4, '0')).join(':');
  N.compress6 = function (g) {
    let bs = -1, bl = 0;
    for (let i = 0; i < 8;) {
      if (g[i] === 0) { let j = i; while (j < 8 && g[j] === 0) j++; if (j - i > bl && j - i >= 2) { bs = i; bl = j - i; } i = j; } else i++;
    }
    const h = g.map(x => x.toString(16));
    if (bs < 0) return h.join(':');
    return h.slice(0, bs).join(':') + '::' + h.slice(bs + bl).join(':');
  };
  N.mask6 = p => (p === 0 ? 0n : ((1n << 128n) - 1n) ^ ((1n << BigInt(128 - p)) - 1n));
  N.type6 = function (g) {
    const v = N.big6(g);
    const inP = (pfx, p) => { const pp = N.parse6(pfx).g; return (v & N.mask6(p)) === (N.big6(pp) & N.mask6(p)); };
    if (v === 0n) return { t: 'Unspecified', d: '::/128 – "chưa có địa chỉ", tương tự 0.0.0.0 của IPv4. Không gán cho interface.', cat: 'Unicast' };
    if (v === 1n) return { t: 'Loopback', d: '::1/128 – máy tự gọi chính nó, tương tự 127.0.0.1.', cat: 'Unicast' };
    if (inP('ff02::1:ff00:0', 104)) return { t: 'Multicast – Solicited-node', d: 'FF02::1:FF00:0/104 – dùng trong NDP (thay ARP của IPv4).', cat: 'Multicast' };
    if (inP('ff00::', 8)) {
      const scope = g[0] & 0xF;
      const sc = { 1: 'interface-local', 2: 'link-local', 5: 'site-local', 8: 'organization-local', 14: 'global' }[scope] || 'khác';
      const ex = { 'ff02::1': 'Tất cả node trên link', 'ff02::2': 'Tất cả router trên link' }[N.compress6(g)];
      return { t: 'Multicast', d: `FF00::/8 – gửi tới một NHÓM interface. Phạm vi (scope) = ${scope.toString(16)} (${sc}).${ex ? ' ' + ex + '.' : ''}${inP('ff30::', 12) ? ' Thuộc FF3x::/12 (multicast dựa trên prefix/SSM).' : ''}`, cat: 'Multicast' };
    }
    if (inP('fe80::', 10)) return { t: 'Link-Local Unicast', d: 'FE80::/10 (thực tế dùng FE80::/64) – chỉ có giá trị trong một đoạn mạng (link), router không chuyển tiếp. Mọi interface IPv6 đều có. Thường dùng làm Default Gateway của PC.', cat: 'Unicast' };
    if (inP('fec0::', 10)) return { t: 'Site-Local (ĐÃ BỊ LOẠI BỎ)', d: 'FEC0::/10 – site-local, đã bị IETF loại bỏ từ RFC 3879 (2004), thay bằng Unique-Local FC00::/7. Packet Tracer vẫn chấp nhận nên tài liệu Bài 2 dùng để luyện tập.', cat: 'Unicast' };
    if (inP('fc00::', 7)) return { t: 'Unique-Local Unicast', d: 'FC00::/7 (thực tế FD00::/8) – tương tự IP private của IPv4, dùng nội bộ, không định tuyến ra Internet.', cat: 'Unicast' };
    if (inP('2001:db8::', 32)) return { t: 'Global Unicast – dải tài liệu', d: '2001:DB8::/32 nằm trong 2000::/3 nhưng được dành riêng cho TÀI LIỆU, VÍ DỤ, LAB (RFC 3849). Vì vậy các bài lab dùng nó.', cat: 'Unicast' };
    if (inP('2002::', 16)) return { t: 'Compatibility – 6to4', d: '2002:W.X.Y.Z::/16 – địa chỉ 6to4, nhúng IPv4 công cộng sau 2002.', cat: 'Unicast' };
    if (inP('2000::', 3)) return { t: 'Global Unicast', d: '2000::/3 – địa chỉ công cộng toàn cầu, định tuyến được trên Internet (giống IP Public của IPv4).', cat: 'Unicast' };
    if (inP('::ffff:0:0', 96)) return { t: 'Compatibility – IPv4-mapped', d: '::FFFF:w.x.y.z – biểu diễn một địa chỉ IPv4 dưới dạng IPv6.', cat: 'Unicast' };
    if (inP('::', 96)) return { t: 'Compatibility – IPv4-compatible', d: '::w.x.y.z – kiểu cũ (đã lỗi thời) nhúng IPv4 vào IPv6.', cat: 'Unicast' };
    return { t: 'Chưa phân loại / dải dự phòng', d: 'Không thuộc các nhóm được nêu trong tài liệu.', cat: '?' };
  };
  N.info6 = function (str, plenDefault) {
    const p = N.parse6(str);
    if (!p) return null;
    const plen = p.plen === null ? (plenDefault === undefined ? 64 : plenDefault) : p.plen;
    const v = N.big6(p.g);
    const m = N.mask6(plen);
    const net = v & m;
    const last = net | (((1n << 128n) - 1n) ^ m);
    return {
      g: p.g, plen, full: N.expand6(p.g), short: N.compress6(p.g), type: N.type6(p.g),
      netShort: N.compress6(N.groups6(net)), lastShort: N.compress6(N.groups6(last)),
      count: 1n << BigInt(128 - plen), iid: N.compress6(N.groups6(v & ~m & ((1n << 128n) - 1n)))
    };
  };
  /* Giải thích từng bước rút gọn */
  N.compressSteps = function (g) {
    const full = N.expand6(g);
    const noLead = g.map(x => x.toString(16)).join(':');
    return [
      `Dạng đầy đủ (8 nhóm × 4 hex): ${full}`,
      `Quy tắc 1 – bỏ số 0 đứng đầu mỗi nhóm: ${noLead}`,
      `Quy tắc 2 – thay MỘT dãy dài nhất gồm ≥ 2 nhóm 0 liên tiếp bằng "::" (chỉ được dùng 1 lần): ${N.compress6(g)}`
    ];
  };

  /* ---------------- Địa chỉ dạng BigInt dùng cho mô phỏng định tuyến ---------------- */
  N.addr = function (s) {
    if (N.parseIP(s) !== null) return { f: 4, v: BigInt(N.parseIP(s)) };
    const p = N.parse6(s);
    if (p) return { f: 6, v: N.big6(p.g) };
    return null;
  };
  N.addrIn = function (a, net, plen) {
    if (a.f !== net.f) return false;
    const bits = a.f === 4 ? 32 : 128;
    const m = plen === 0 ? 0n : (((1n << BigInt(bits)) - 1n) ^ ((1n << BigInt(bits - plen)) - 1n));
    return (a.v & m) === (net.v & m);
  };

  root.NetCalc = N;
  if (typeof module !== 'undefined') module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
