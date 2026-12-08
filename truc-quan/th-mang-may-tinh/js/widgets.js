/* NetLab – widget tương tác, sơ đồ mạng và bộ công cụ tính toán. */
(function () {
  'use strict';
  const N = window.NetCalc, NL = window.NL;
  const W = window.W = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const rec = (skill, ok) => NL.recordQ && NL.recordQ({ id: 'gen-w', skill }, ok);

  /* ================= SƠ ĐỒ MẠNG (SVG) ================= */
  const icon = {
    router: (x, y) => `<g transform="translate(${x} ${y})"><path d="M-26 -6v12a26 9 0 0 0 52 0v-12" fill="var(--pri)"/><ellipse cx="0" cy="-6" rx="26" ry="9" fill="#5b9bff" stroke="var(--pri)" stroke-width="1.5"/><path d="M-11 -8l6 3M11 -4l-6-3M-6 -2h-6M6 -10h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`,
    switch: (x, y) => `<g transform="translate(${x} ${y})"><rect x="-28" y="-13" width="56" height="26" rx="4" fill="#2f8f9d"/><rect x="-28" y="-13" width="56" height="9" rx="4" fill="#4fb6c4"/><path d="M-16 2h10l-3-3M-16 2l0 0M16 7H6l3 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
    pc: (x, y) => `<g transform="translate(${x} ${y})"><rect x="-18" y="-16" width="36" height="24" rx="3" fill="#33435f"/><rect x="-15" y="-13" width="30" height="18" fill="#8fc1ff"/><path d="M-4 8h8l2 7h-12z" fill="#33435f"/><rect x="-12" y="14" width="24" height="3" rx="1" fill="#33435f"/></g>`,
    laptop: (x, y) => `<g transform="translate(${x} ${y})"><rect x="-16" y="-14" width="32" height="20" rx="2" fill="#33435f"/><rect x="-13" y="-11" width="26" height="14" fill="#8fc1ff"/><path d="M-22 7h44l-4 6h-36z" fill="#33435f"/></g>`,
    server: (x, y) => `<g transform="translate(${x} ${y})"><rect x="-14" y="-20" width="28" height="40" rx="3" fill="#33435f"/><path d="M-9 -12h18M-9 -5h18M-9 2h18" stroke="#8fc1ff" stroke-width="2"/><circle cx="6" cy="12" r="2.5" fill="#3fcf95"/></g>`,
    cloud: (x, y) => `<g transform="translate(${x} ${y})"><path d="M-30 10a12 12 0 0 1 2-22 16 16 0 0 1 30-6 13 13 0 0 1 24 8 11 11 0 0 1-2 20z" fill="#dfe8f7" stroke="#8fa6c8" stroke-width="1.5"/></g>`,
    ap: (x, y) => `<g transform="translate(${x} ${y})"><rect x="-20" y="-4" width="40" height="14" rx="4" fill="#33435f"/><path d="M-10 -10a14 14 0 0 1 20 0M-6 -6a8 8 0 0 1 12 0" stroke="var(--pri)" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
  };
  W.diagram = function (sp) {
    if (!sp || typeof sp === 'string') return sp || '';
    const nodes = {}; sp.nodes.forEach(n => { nodes[n.id] = n; });
    const Wd = sp.w || Math.max(...sp.nodes.map(n => n.x)) + 90, H = sp.h || Math.max(...sp.nodes.map(n => n.y)) + 70;
    let g = '';
    (sp.zones || []).forEach(z => { g += `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="12" fill="${z.c || 'var(--pri-soft)'}" opacity=".55"/><text x="${z.x + 10}" y="${z.y + 18}" font-size="12" font-weight="700" fill="var(--pri-ink)">${esc(z.t)}</text>`; });
    (sp.links || []).forEach(l => {
      const a = nodes[l.a], b = nodes[l.b]; if (!a || !b) return;
      const col = l.k === 'serial' ? '#d1453b' : l.k === 'console' ? '#2aa1b3' : l.k === 'cross' ? '#8a5cd1' : 'var(--ink)';
      if (l.k === 'serial') {
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy * 9, py = ux * 9;
        g += `<polyline points="${a.x},${a.y} ${mx - ux * 10 + px},${my - uy * 10 + py} ${mx + ux * 10 - px},${my + uy * 10 - py} ${b.x},${b.y}" fill="none" stroke="${col}" stroke-width="2.4"/>`;
      } else g += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${col}" stroke-width="2.2" ${l.k === 'wifi' || l.k === 'console' ? 'stroke-dasharray="6 5"' : ''}/>`;
      const lab = (n, o, t, f) => { if (!t) return ''; const x = n.x + (o.x - n.x) * f, y = n.y + (o.y - n.y) * f; return `<text x="${x}" y="${y - 6}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" fill="var(--ink)" paint-order="stroke" stroke="var(--surface2)" stroke-width="4">${esc(t)}</text>`; };
      g += lab(a, b, l.la, l.fa || .3) + lab(b, a, l.lb, l.fb || .3);
      if (l.mid) g += `<text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 + 18}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" fill="var(--pri-ink)" paint-order="stroke" stroke="var(--surface2)" stroke-width="4">${esc(l.mid)}</text>`;
    });
    sp.nodes.forEach(n => {
      g += (icon[n.t] || icon.pc)(n.x, n.y);
      const ly = n.y + (n.t === 'server' ? 34 : n.t === 'cloud' ? 26 : 30);
      g += `<text x="${n.x}" y="${ly}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)" paint-order="stroke" stroke="var(--surface2)" stroke-width="4">${esc(n.label || n.id)}</text>`;
      (n.sub ? [].concat(n.sub) : []).forEach((s, i) => { g += `<text x="${n.x}" y="${ly + 15 + i * 14}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" fill="var(--muted)" paint-order="stroke" stroke="var(--surface2)" stroke-width="4">${esc(s)}</text>`; });
    });
    (sp.notes || []).forEach(t => { g += `<text x="${t.x}" y="${t.y}" font-size="12" text-anchor="${t.a || 'middle'}" fill="${t.c || 'var(--muted)'}" font-weight="${t.b ? 700 : 400}">${esc(t.t)}</text>`; });
    return `<svg viewBox="0 0 ${Wd} ${H}" role="img" aria-label="${esc(sp.title || 'Sơ đồ mạng')}">${g}</svg>`;
  };
  const legend = '<div class="xs muted" style="text-align:center;margin-top:6px">Đường đen: cáp Ethernet · Đường đỏ gấp khúc: cáp Serial (WAN) · Nét đứt xanh: cáp Console / không dây</div>';
  W.legend = legend;

  /* ================= GẮN WIDGET ================= */
  W.mount = function (root) {
    $$('[data-w]', root).forEach(el => {
      if (el.dataset.mounted) return; el.dataset.mounted = 1;
      const f = WG[el.dataset.w];
      if (f) { try { f(el); } catch (e) { el.innerHTML = '<div class="callout bad">Không tải được thành phần tương tác: ' + esc(e.message) + '</div>'; console.error(e); } }
    });
  };
  const WG = {};

  /* --- Thẻ giải thích lệnh (8 mục) --- */
  WG.cmd = el => { const c = (NL.cmds || []).find(x => x.id === el.dataset.id); el.innerHTML = c ? NL.cmdCard(c) : ''; };

  /* --- Sơ đồ nhúng --- */
  WG.diagram = el => { const sp = (NL.diagrams || {})[el.dataset.k]; el.innerHTML = `<figure class="fig">${W.diagram(sp)}${el.dataset.cap ? `<figcaption>${esc(el.dataset.cap)}</figcaption>` : ''}</figure>`; };

  /* --- Phân tích IPv4 --- */
  function ipaHtml(ipS, pS) {
    const ip = N.parseIP(ipS); const c = ip === null ? null : N.classOf(ip);
    let p = N.parsePrefix(pS);
    if (ip === null) return '<div class="callout bad">Địa chỉ IPv4 không hợp lệ: phải gồm 4 số (octet) từ 0 đến 255, cách nhau bởi dấu chấm. Ví dụ: 192.168.1.10</div>';
    if (pS.trim() === '' && c.def) p = c.def;
    if (p < 0) return '<div class="callout bad">Prefix/Subnet mask không hợp lệ. Nhập dạng /24 hoặc 255.255.255.0 (bit 1 phải liên tục).</div>';
    const s = N.subnet(ip, p);
    const bits = N.binIP(ip).replace(/\./g, '');
    let colored = '';
    for (let i = 0; i < 32; i++) { if (i && i % 8 === 0) colored += '.'; const cls = c.def && i < c.def ? 'n' : i < p ? (c.def ? 's' : 'n') : 'h'; colored += `<span class="${cls}">${bits[i]}</span>`; }
    const sp = N.special(ip);
    const role = ip === s.net ? 'Đây là <b>Network ID</b> (địa chỉ mạng) – không gán cho máy.' : ip === s.bc ? 'Đây là <b>Broadcast</b> – không gán cho máy.' : 'Đây là <b>địa chỉ host hợp lệ</b> – gán được cho PC/cổng router.';
    return `<div class="binrow">${colored}</div><div class="xs muted" style="margin:4px 0 10px"><span style="color:var(--pri)">■</span> bit mạng mặc định theo lớp · <span style="color:var(--warn)">■</span> bit mượn để chia subnet · <span style="color:var(--ok)">■</span> bit host</div>
    <div class="res"><div><small>Lớp</small><b>${c.cls}</b> <span class="xs muted">(octet đầu ${N.octets(ip)[0]} ∈ ${c.range})</span></div><div><small>Prefix / Mask</small><b>/${p} = ${s.maskS}</b></div><div><small>Network ID</small><b>${s.netS}</b></div><div><small>Broadcast</small><b>${s.bcS}</b></div><div><small>IP đầu – cuối</small><b>${s.firstS} – ${s.lastS}</b></div><div><small>Số host dùng được</small><b>${s.usable.toLocaleString('vi-VN')}</b></div><div><small>Mask mặc định của lớp</small><b>${c.def ? '/' + c.def + ' = ' + N.mask(c.def) : 'Không có (lớp ' + c.cls + ')'}</b></div><div><small>Loại địa chỉ</small><b style="font-family:inherit;font-size:14px">${sp.length ? sp.map(x => esc(x.t)).join('; ') : 'Public (công cộng)'}</b></div></div>
    <p class="small mt" style="margin-bottom:0">${role}</p>`;
  }
  WG.ipa = el => {
    el.innerHTML = `<div class="card flat"><div class="grid g2"><div><label class="f">Địa chỉ IPv4</label><input class="in mono" data-i value="${el.dataset.ip || '192.168.1.130'}"></div><div><label class="f">Prefix hoặc Subnet mask (để trống = mask mặc định của lớp)</label><input class="in mono" data-p value="${el.dataset.p || '/26'}"></div></div><div data-o class="mt"></div></div>`;
    const go = () => { $('[data-o]', el).innerHTML = ipaHtml($('[data-i]', el).value, $('[data-p]', el).value); };
    $$('input', el).forEach(i => i.oninput = go); go();
  };

  /* --- Đổi nhị phân bằng 8 công tắc bit --- */
  WG.bin = el => {
    let v = +(el.dataset.v || 192);
    el.innerHTML = `<div class="card flat"><p class="small muted" style="margin-top:0">Bấm vào từng ô để bật (1) / tắt (0) bit. Giá trị thập phân = tổng trọng số các bit đang bật.</p><div class="bits" data-b></div>
    <div class="row mt"><label class="f" style="margin:0">Thập phân</label><input class="in mono" style="width:110px" data-d type="number" min="0" max="255"><span class="mono" data-s></span></div>
    <div class="row mt"><button class="btn soft sm" data-q>Đố nhanh: đổi số ngẫu nhiên</button><span data-qr class="small"></span></div></div>`;
    const draw = () => {
      $('[data-b]', el).innerHTML = [128, 64, 32, 16, 8, 4, 2, 1].map(w => `<button class="${v & w ? 'on' : ''}" data-w="${w}"><b>${v & w ? 1 : 0}</b><small>${w}</small></button>`).join('');
      $('[data-d]', el).value = v;
      const on = [128, 64, 32, 16, 8, 4, 2, 1].filter(w => v & w);
      $('[data-s]', el).textContent = `${N.bin8(v)}₂ = ${on.length ? on.join(' + ') : '0'} = ${v}`;
      $$('[data-b] button', el).forEach(b => b.onclick = () => { v ^= +b.dataset.w; draw(); check(); });
    };
    let target = null;
    const check = () => { if (target === null) return; if (v === target.n) { $('[data-qr]', el).innerHTML = '<span style="color:var(--ok)"><b>Đúng rồi!</b></span>'; rec('binary', true); target = null; } };
    $('[data-d]', el).oninput = e => { const n = +e.target.value; if (n >= 0 && n <= 255) { v = n; draw(); } };
    $('[data-q]', el).onclick = () => { const n = [128, 192, 224, 240, 248, 252, 254, 255, 10, 172, 168, 100, 64, 127, 200, 37][Math.floor(Math.random() * 16)]; target = { n }; v = 0; draw(); $('[data-qr]', el).innerHTML = `Hãy bật các bit để được <b>${n}</b>`; };
    draw();
  };

  /* --- Bảng prefix ↔ mask --- */
  WG.masktable = el => {
    const rows = []; for (let p = +(el.dataset.from || 24); p <= +(el.dataset.to || 30); p++) { const s = N.subnet(0, p); rows.push(`<tr><td>/${p}</td><td class="mono">${N.mask(p)}</td><td class="mono">${N.binIP(N.maskInt(p)).split('.')[3]}</td><td class="num">${s.step}</td><td class="num">${Math.pow(2, 32 - p)}</td><td class="num">${s.usable}</td></tr>`); }
    el.innerHTML = `<div class="tw"><table><thead><tr><th>Prefix</th><th>Subnet mask</th><th>Octet cuối (nhị phân)</th><th class="num">Bước nhảy</th><th class="num">Tổng địa chỉ</th><th class="num">Host dùng được</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  };

  /* --- Đi từng bước ví dụ 192.168.1.0/24 chia 4 --- */
  WG.subnetwalk = el => {
    const st = [
      ['Bước 1: Xác định số mạng cần chia', 'Đề: công ty có <b>04 phòng</b>, mỗi phòng một mạng riêng → cần <b>4 subnet</b>. Mỗi subnet phải chứa được <b>60 máy</b>.'],
      ['Bước 2: Tính số bit cần mượn (n)', 'Tìm n nhỏ nhất sao cho <code>2ⁿ ≥ 4</code>. Thử: 2¹ = 2 (thiếu), 2² = 4 (đủ) → <b>n = 2</b>. Mạng lớp C <code>/24</code> có 8 bit host ở octet cuối; ta "mượn" 2 bit đầu của phần host làm bit subnet.'],
      ['Bước 3: Tính số bit host còn lại (m)', '<code>m = 8 − n = 8 − 2 = 6</code> bit host.'],
      ['Bước 4: Tính số host dùng được', '<code>2ᵐ − 2 = 2⁶ − 2 = 64 − 2 = 62</code> host/subnet. Trừ 2 vì địa chỉ đầu là <b>Network ID</b>, địa chỉ cuối là <b>Broadcast</b>. 62 ≥ 60 → <b>đáp ứng yêu cầu</b>.'],
      ['Bước 5: Xác định Subnet Mask mới', 'Prefix mới = <code>/24 + 2 = /26</code>. Octet cuối có 2 bit 1 đầu: <code>11000000₂ = 128 + 64 = 192</code> → mask <b>255.255.255.192</b>.'],
      ['Bước 6: Tính bước nhảy', '<code>Bước nhảy = 256 − 192 = 64</code> (hoặc = 2ᵐ = 2⁶ = 64). Các Network ID cách nhau 64 ở octet cuối: 0, 64, 128, 192.'],
      ['Bước 7: Lập bảng địa chỉ', '<div class="tw"><table><thead><tr><th>Phòng</th><th>Network ID</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>' + N.flsm(N.parseIP('192.168.1.0'), 24, { subnets: 4 }).list.map((s, i) => `<tr><td>Phòng ${i + 1}</td><td class="mono">${s.netS}/26</td><td class="mono">${s.firstS}</td><td class="mono">${s.lastS}</td><td class="mono">${s.bcS}</td></tr>`).join('') + '</tbody></table></div><p class="small muted mt">Cột Network ID, IP đầu, IP cuối trùng khớp tài liệu. Cột Broadcast tài liệu không ghi – được tính thêm: Broadcast = Network ID kế tiếp − 1.</p>'],
      ['Bước 8: Kiểm tra kết quả', '<ul><li>Số subnet tạo ra = 2² = 4 = số phòng ✔</li><li>Host mỗi subnet = 62 ≥ 60 ✔</li><li>Subnet cuối có Broadcast <code>192.168.1.255</code> = broadcast của mạng gốc /24 → dùng vừa khít, không tràn ✔</li><li>Không subnet nào chồng lên nhau (mỗi subnet bắt đầu đúng sau broadcast của subnet trước) ✔</li></ul>']
    ];
    let i = 0;
    el.innerHTML = `<div class="card flat"><div class="row between"><b data-t></b><span class="tag" data-n></span></div><div class="bar mt"><i data-bar></i></div><div data-c class="mt"></div><div class="row mt"><button class="btn ghost sm" data-p>← Bước trước</button><button class="btn sm" data-x>Bước tiếp →</button><button class="btn soft sm" data-a>Xem tất cả</button></div></div>`;
    const draw = (all) => {
      $('[data-t]', el).textContent = all ? 'Toàn bộ lời giải' : st[i][0]; $('[data-n]', el).textContent = all ? '8/8' : `${i + 1}/8`;
      $('[data-bar]', el).style.width = ((all ? 8 : i + 1) / 8 * 100) + '%';
      $('[data-c]', el).innerHTML = all ? st.map(s => `<h4 class="mt">${s[0]}</h4><div>${s[1]}</div>`).join('') : st[i][1];
    };
    $('[data-p]', el).onclick = () => { i = Math.max(0, i - 1); draw(); };
    $('[data-x]', el).onclick = () => { i = Math.min(7, i + 1); draw(); };
    $('[data-a]', el).onclick = () => draw(true);
    draw();
  };

  /* --- Luyện tập chia subnet (tự nhập) --- */
  WG.subnetex = el => {
    let cfg = { base: '192.168.1.0', p: 24, k: 4, doc: true };
    const newProb = () => { const k = [2, 4, 8][Math.floor(Math.random() * 3)]; const o = [10, 20, 30, 50, 100, 150, 200][Math.floor(Math.random() * 7)]; cfg = { base: Math.random() < .5 ? `192.168.${o}.0` : `172.16.${o}.0`, p: 24, k, doc: false }; draw(); };
    const draw = () => {
      const f = N.flsm(N.parseIP(cfg.base), cfg.p, { subnets: cfg.k });
      el.innerHTML = `<div class="card flat"><div class="row between"><div><b>Đề:</b> Chia mạng <code>${cfg.base}/${cfg.p}</code> thành <b>${cfg.k}</b> mạng con bằng nhau. Điền bảng.${cfg.doc ? ' <span class="tag doc">Đề của tài liệu</span>' : ''}</div><button class="btn ghost sm" data-new>Đề mới</button></div>
      <div class="grid g3 mt"><div><label class="f">Số bit mượn n</label><input class="in mono" data-k="n"></div><div><label class="f">Subnet mask mới</label><input class="in mono" data-k="mask" placeholder="255.255.255.x"></div><div><label class="f">Số host/subnet</label><input class="in mono" data-k="hosts"></div></div>
      <div class="tw mt"><table class="stack"><thead><tr><th>Subnet</th><th>Network ID</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>${f.list.map((s, i) => `<tr><td>${i + 1}</td>${['net', 'first', 'last', 'bc'].map(k => `<td><input class="in mono" data-r="${i}-${k}" style="min-width:128px"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="row mt"><button class="btn" data-chk>Chấm bài</button><button class="btn ghost" data-hint>Gợi ý</button><button class="btn ghost" data-sol>Xem đáp án</button></div><div data-fb class="mt"></div></div>`;
      let hintN = 0;
      $('[data-new]', el).onclick = newProb;
      $('[data-chk]', el).onclick = () => {
        let ok = 0, tot = 0; const errs = [];
        const t = (inp, exp, why) => { tot++; const good = inp.value.trim() === String(exp); inp.classList.toggle('good', good); inp.classList.toggle('badv', !good); if (good) ok++; else if (why && inp.value.trim()) errs.push(why); };
        t($('[data-k="n"]', el), f.n, `Số bit mượn: cần 2ⁿ ≥ ${cfg.k}.`);
        t($('[data-k="mask"]', el), f.mask, `Mask mới = /${f.newPrefix}: đổi ${f.n} bit 1 đầu của octet cuối sang thập phân.`);
        t($('[data-k="hosts"]', el), f.hostsPer, `Số host = 2^m − 2 với m = ${f.m}.`);
        f.list.forEach((s, i) => {
          t($(`[data-r="${i}-net"]`, el), s.netS, 'Network ID: cộng dần bước nhảy ' + f.step + ' từ subnet đầu.');
          t($(`[data-r="${i}-first"]`, el), s.firstS, 'IP đầu = Network ID + 1.');
          t($(`[data-r="${i}-last"]`, el), s.lastS, 'IP cuối = Broadcast − 1.');
          t($(`[data-r="${i}-bc"]`, el), s.bcS, 'Broadcast = Network ID của subnet kế tiếp − 1.');
        });
        rec('subnet', ok === tot);
        $('[data-fb]', el).innerHTML = `<div class="explain ${ok === tot ? 'ok' : 'bad'}"><b>${ok}/${tot} ô đúng.</b> ${ok === tot ? 'Xuất sắc!' : [...new Set(errs)].map(esc).join(' ') || 'Ô đỏ là ô sai hoặc còn trống.'}</div>`;
      };
      const hints = [`Bắt đầu: tìm n nhỏ nhất để 2ⁿ ≥ ${cfg.k}.`, `n = ${f.n} → prefix mới /${cfg.p}+${f.n} = /${f.newPrefix}. Octet cuối của mask có ${f.n} bit 1 ở đầu.`, `Bước nhảy = 256 − ${N.octets(N.maskInt(f.newPrefix))[3]} = ${f.step}. Network ID lần lượt: ${f.list.map(s => N.octets(s.net)[3]).join(', ')} (ở octet cuối).`];
      $('[data-hint]', el).onclick = () => { $('[data-fb]', el).innerHTML = `<div class="explain">Gợi ý ${Math.min(hintN + 1, hints.length)}/${hints.length}: ${hints[Math.min(hintN, hints.length - 1)]}</div>`; hintN++; };
      $('[data-sol]', el).onclick = () => { $('[data-fb]', el).innerHTML = `<div class="explain"><b>Đáp án:</b><br>${f.steps.map(esc).join('<br>')}<div class="tw mt"><table><thead><tr><th>#</th><th>Network ID</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>${f.list.map((s, i) => `<tr><td>${i + 1}</td><td class="mono">${s.netS}/${f.newPrefix}</td><td class="mono">${s.firstS}</td><td class="mono">${s.lastS}</td><td class="mono">${s.bcS}</td></tr>`).join('')}</tbody></table></div></div>`; };
    };
    draw();
  };

  /* --- Bài VLSM theo ngày sinh X (tài liệu) --- */
  W.vlsmDocHtml = function (X, order) {
    const d = N.docVLSM(X); const r = order === 'desc' ? d.desc : d.given;
    const row = (x) => x.fail ? `<tr><td>${esc(x.key)}</td><td>${esc(x.name)}</td><td class="num">${x.hosts}</td><td colspan="6" style="color:var(--bad)">KHÔNG ĐỦ CHỖ (cần khối ${x.size} địa chỉ /${x.pre})</td></tr>`
      : `<tr><td>${esc(x.key)}</td><td>${esc(x.name)}</td><td class="num">${x.hosts}</td><td class="mono">/${x.pre} (2^${x.hb}−2=${Math.pow(2, x.hb) - 2})</td><td class="mono">${x.s.netS}</td><td class="mono">${x.s.maskS}</td><td class="mono">${x.s.firstS}</td><td class="mono">${x.s.lastS}</td><td class="mono">${x.s.bcS}</td></tr>`;
    let html = `<div class="tw"><table><thead><tr><th>Subnet</th><th>Mạng</th><th class="num">Host cần</th><th>Prefix</th><th>Network ID</th><th>Mask</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>${r.rows.map(row).join('')}</tbody></table></div>`;
    html += `<p class="small mt">Tổng địa chỉ cần (tính theo khối 2^k): <b>${r.total}</b> / 256.${r.gaps.length ? ' Khoảng trống do căn biên khối: ' + r.gaps.map(g => `<code>${N.ip(g.from)}–${N.ip(g.to)}</code>`).join(', ') + '.' : ''}</p>`;
    if (!r.overflow && !r.rows.some(x => x.fail)) {
      const g = k => r.rows.find(x => x.key === k).s;
      const S1 = g('S1'), S2 = g('S2'), S3 = g('S3'), S4 = g('S4'), S5 = g('S5'), S6 = g('S6'), S7 = g('S7');
      const T = [['HQ', 'Fa0/1', S7.firstS, S7.maskS, 'N/A'], ['', 'S0/0/0', S5.firstS, S5.maskS, 'N/A'], ['', 'S0/0/1', S6.firstS, S6.maskS, 'N/A'], ['BRANCH1', 'Fa0/0', S3.firstS, S3.maskS, 'N/A'], ['', 'Fa0/1', S4.firstS, S4.maskS, 'N/A'], ['', 'S0/0/0', S5.lastS, S5.maskS, 'N/A'], ['BRANCH2', 'Fa0/0', S2.firstS, S2.maskS, 'N/A'], ['', 'Fa0/1', S1.firstS, S1.maskS, 'N/A'], ['', 'S0/0/1', S6.lastS, S6.maskS, 'N/A'],
        ['PC1', 'NIC', S7.lastS, S7.maskS, S7.firstS], ['PC2', 'NIC', S3.lastS, S3.maskS, S3.firstS], ['PC3', 'NIC', S4.lastS, S4.maskS, S4.firstS], ['PC4', 'NIC', S2.lastS, S2.maskS, S2.firstS], ['PC5', 'NIC', S1.lastS, S1.maskS, S1.firstS]];
      html += `<h4 class="mt">Bảng quy hoạch địa chỉ (điền vào bảng của đề)</h4><div class="callout warn small" style="margin-top:4px"><b>Quy ước của website (tài liệu dạng văn bản không ghi):</b> cổng router lấy IP khả dụng ĐẦU TIÊN, PC lấy IP khả dụng CUỐI CÙNG; trên mạng WAN, HQ lấy IP đầu. Gán PC: PC1→HQ Fa0/1, PC2→BRANCH1 Fa0/0, PC3→BRANCH1 Fa0/1, PC4→BRANCH2 Fa0/0, PC5→BRANCH2 Fa0/1. Nếu sơ đồ giảng viên phát khác, hãy giữ nguyên Network/Mask và đổi vị trí tương ứng.</div><div class="tw"><table><thead><tr><th>Device</th><th>Interface</th><th>IP Address</th><th>Subnet Mask</th><th>Default Gateway</th></tr></thead><tbody>${T.map(t => `<tr><td><b>${t[0]}</b></td><td class="mono">${t[1]}</td><td class="mono">${t[2]}</td><td class="mono">${t[3]}</td><td class="mono">${t[4]}</td></tr>`).join('')}</tbody></table></div>`;
    }
    return { html, d, r };
  };
  WG.vlsmdoc = el => {
    el.innerHTML = `<div class="card flat"><div class="row"><label class="f" style="margin:0" for="vx">X = ngày sinh của bạn (1–31)</label><input class="in mono" id="vx" type="number" min="1" max="31" value="${el.dataset.x || 5}" style="width:100px"><div class="seg" data-o><button class="on" data-v="given">Thứ tự tài liệu</button><button data-v="desc">Lớn → nhỏ (chuẩn VLSM)</button></div></div><div data-out class="mt"></div></div>`;
    let order = 'given';
    const go = () => {
      const X = Math.round(+$('#vx', el).value); const out = $('[data-out]', el);
      if (!(X >= 1 && X <= 31)) { out.innerHTML = '<div class="callout bad">X là ngày sinh nên phải từ 1 đến 31.</div>'; return; }
      const { html, d } = W.vlsmDocHtml(X, order);
      const sz = h => Math.pow(2, N.hostBits(h));
      let steps = `<details class="acc" open><summary>Lời giải từng bước (X = ${X})</summary><div><ol class="steps">
        <li><b>Thay X vào yêu cầu:</b> BRANCH2 Fa0/1 = 40+${X} = <b>${40 + X}</b> host; BRANCH2 Fa0/0 = 30+${X} = <b>${30 + X}</b>; BRANCH1 Fa0/0 = <b>10</b>; BRANCH1 Fa0/1 = 20+${X} = <b>${20 + X}</b>; HQ Fa0/1 = <b>20</b>; 2 đường WAN = <b>2</b> host mỗi đường. Mạng gốc: <code>192.168.${X}.0/24</code> (256 địa chỉ).</li>
        <li><b>Chọn kích thước khối cho từng mạng</b> – tìm m nhỏ nhất với 2ᵐ − 2 ≥ số host: ${d.reqs.map(r => `${r.name}: ${r.hosts} host → m = ${N.hostBits(r.hosts)} → khối ${sz(r.hosts)} → /${32 - N.hostBits(r.hosts)}`).join('; ')}.</li>
        <li><b>Kiểm tra tổng:</b> ${d.reqs.map(r => sz(r.hosts)).join(' + ')} = <b>${d.given.total}</b> ${d.given.total <= 256 ? '≤ 256 → về lý thuyết đủ chỗ.' : '> 256 → KHÔNG THỂ chia trong một mạng /24.'}</li>
        <li><b>Cấp phát</b> ${order === 'given' ? 'theo đúng thứ tự Subnet 1 → 7 của đề' : 'theo thứ tự host giảm dần (lớn trước)'}: mỗi subnet bắt đầu ở địa chỉ trống đầu tiên <i>chia hết cho kích thước khối của nó</i> (căn biên). Nếu địa chỉ trống chưa chia hết, phải nhảy tới bội số kế tiếp (tạo khoảng trống).</li>
        <li><b>Với mỗi subnet:</b> Network ID = địa chỉ bắt đầu; Broadcast = Network ID + khối − 1; IP đầu = Network + 1; IP cuối = Broadcast − 1; Mask suy từ prefix.</li>
        <li><b>Kiểm tra trùng lặp:</b> subnet sau phải bắt đầu SAU broadcast của subnet trước; không subnet nào vượt quá <code>192.168.${X}.255</code>.</li></ol></div></details>`;
      let warn = '';
      if (d.given.overflow && !d.desc.overflow) warn = `<div class="callout bad"><b>Điểm bất thường của đề với X = ${X}</b>Nếu cấp phát theo đúng thứ tự Subnet 1 → 7 của tài liệu thì bị tràn: Subnet 3 (BRANCH1 Fa0/0, khối 16) đặt trước Subnet 4 (khối ${sz(20 + X)}) làm phát sinh khoảng trống căn biên, nên các subnet cuối không còn chỗ. Cấp phát theo chuẩn VLSM (lớn → nhỏ) thì VỪA ĐỦ. Website không tự sửa đề: hãy hỏi giảng viên chấp nhận cách nào; bấm nút "Lớn → nhỏ" để xem lời giải thay thế.</div>`;
      if (d.desc.overflow) warn = `<div class="callout bad"><b>Đề không giải được với X = ${X}</b>Tổng các khối địa chỉ cần là ${d.given.total} &gt; 256 địa chỉ của một mạng /24 (do BRANCH2 Fa0/1 cần ${40 + X} host → khối 128). Với X từ 23 trở lên, bài này không thể chia trong 192.168.X.0/24 dù theo thứ tự nào. Website giữ nguyên đề và đánh dấu bất thường – hãy báo giảng viên (ví dụ xin dùng X theo quy ước khác).</div>`;
      if (!d.given.overflow && order === 'given') warn = `<div class="callout ok"><b>Với X = ${X}, thứ tự của tài liệu cấp phát được.</b>Lưu ý vẫn có khoảng trống do căn biên – điều này đúng quy tắc, không phải lỗi.</div>`;
      out.innerHTML = warn + html + steps;
    };
    $$('[data-o] button', el).forEach(b => b.onclick = () => { order = b.dataset.v; $$('[data-o] button', el).forEach(x => x.classList.toggle('on', x === b)); go(); });
    $('#vx', el).oninput = go; go();
  };

  /* --- IPv6 --- */
  function v6Html(s) {
    const i = N.info6(s);
    if (!i) return '<div class="callout bad">Địa chỉ IPv6 không hợp lệ. Nhớ: 8 nhóm hex (0–9, a–f), mỗi nhóm tối đa 4 ký tự, phân cách bằng ":"; "::" chỉ được xuất hiện MỘT lần.</div>';
    return `<div class="res"><div><small>Loại</small><b style="font-family:inherit">${esc(i.type.cat)} – ${esc(i.type.t)}</b></div><div><small>Dạng rút gọn</small><b>${i.short}/${i.plen}</b></div><div><small>Dạng đầy đủ</small><b>${i.full}</b></div><div><small>Prefix (phần mạng)</small><b>${i.netShort}/${i.plen}</b></div><div><small>Interface ID (phần host)</small><b>${i.iid}</b></div><div><small>Số địa chỉ trong prefix</small><b>${i.plen >= 64 ? i.count.toLocaleString('vi-VN') : '2^' + (128 - i.plen)}</b></div></div>
    <p class="small mt">${esc(i.type.d)}</p><div class="explain"><b>Cách rút gọn:</b><br>${N.compressSteps(i.g).map(esc).join('<br>')}</div>`;
  }
  W.v6Html = v6Html;
  WG.v6 = el => {
    el.innerHTML = `<div class="card flat"><label class="f">Địa chỉ IPv6 (có thể kèm /prefix)</label><input class="in mono" data-i value="${el.dataset.v || '2001:0db8:0001:0000:0000:0000:0000:0010/64'}"><div class="chips">${['2001:db8:acad::1/64', 'FE80::1', '::1', '::', 'FF02::1', 'FC00::1/7', 'FEC0:78:0:1::1/64', '2001:db8:2::1/126', '::FFFF:192.168.1.1'].map(x => `<button class="chip" data-x="${x}">${x}</button>`).join('')}</div><div data-o></div></div>`;
    const go = () => { $('[data-o]', el).innerHTML = v6Html($('[data-i]', el).value); };
    $('[data-i]', el).oninput = go; $$('[data-x]', el).forEach(b => b.onclick = () => { $('[data-i]', el).value = b.dataset.x; go(); }); go();
  };
  WG.v6quiz = el => {
    const items = [['2001:0db8:0000:0000:0000:0000:0000:0001', '2001:db8::1'], ['2001:0db8:acad:0001:0000:0000:0000:0001', '2001:db8:acad:1::1'], ['fe80:0000:0000:0000:0000:0000:0000:0001', 'fe80::1'], ['2001:0db8:0000:0001:0000:0000:0000:0010', '2001:db8:0:1::10'], ['2001:0db8:0002:0000:0000:0000:0000:0002', '2001:db8:2::2']];
    let k = Math.floor(Math.random() * items.length);
    const draw = () => { el.innerHTML = `<div class="card flat"><b>Rút gọn địa chỉ sau:</b><div class="code">${items[k][0]}</div><div class="row"><input class="in mono" data-i style="flex:1;min-width:220px" placeholder="dạng rút gọn"><button class="btn sm" data-c>Kiểm tra</button><button class="btn ghost sm" data-n>Câu khác</button></div><div data-f></div></div>`;
      $('[data-c]', el).onclick = () => { const v = $('[data-i]', el).value.trim().toLowerCase(); const p = N.parse6(v); const ok = p && N.compress6(p.g) === items[k][1] && v === items[k][1]; const same = p && N.compress6(p.g) === items[k][1]; rec('ipv6', ok); $('[data-f]', el).innerHTML = `<div class="explain ${ok ? 'ok' : 'bad'}">${ok ? '<b>Chính xác!</b>' : same ? `<b>Đúng giá trị nhưng chưa rút gọn tối đa.</b> Dạng chuẩn: <code>${items[k][1]}</code>` : `<b>Chưa đúng.</b> Đáp án: <code>${items[k][1]}</code>`}<br>${N.compressSteps(N.parse6(items[k][0]).g).map(esc).join('<br>')}</div>`; };
      $('[data-n]', el).onclick = () => { k = (k + 1) % items.length; draw(); }; };
    draw();
  };

  /* --- DHCP DORA --- */
  WG.dora = el => {
    const S = [
      ['Discover', 'Client → Broadcast', 'Máy client (OKTOT) vừa bật, chưa có IP. Nó gửi gói <b>DHCPDISCOVER</b> tới địa chỉ broadcast 255.255.255.255 (nguồn 0.0.0.0): "Có DHCP Server nào không?"'],
      ['Offer', 'Server → Client', 'DHCP Server (MiniLessons, 192.168.1.1) chọn một IP trống trong Scope, bỏ qua dải loại trừ 192.168.1.1–10 → đề nghị <b>192.168.1.11</b> kèm mask 255.255.255.0, gateway 192.168.1.254, DNS 8.8.8.8, thời hạn thuê (lease).'],
      ['Request', 'Client → Broadcast', 'Client gửi <b>DHCPREQUEST</b>: "Tôi xin nhận IP 192.168.1.11 của server 192.168.1.1". Gửi broadcast để các server khác (nếu có) biết đề nghị của họ không được chọn.'],
      ['Acknowledge', 'Server → Client', 'Server gửi <b>DHCPACK</b> xác nhận. Client bắt đầu dùng 192.168.1.11. Lệnh <code>ipconfig /all</code> sẽ thấy IP này, DHCP Server = 192.168.1.1, Lease Obtained/Expires.']
    ];
    let i = 0;
    el.innerHTML = `<div class="card flat"><svg viewBox="0 0 600 150" style="width:100%;max-width:640px;display:block;margin:0 auto" data-s></svg><div class="row between mt"><b data-t></b><span class="tag" data-n></span></div><p data-d class="small"></p><div class="row"><button class="btn ghost sm" data-p>← Trước</button><button class="btn sm" data-x>Tiếp →</button></div></div>`;
    const draw = () => {
      const toR = i % 2 === 0; const y = 40 + i * 22;
      $('[data-s]', el).innerHTML = `${icon.pc(70, 70)}<text x="70" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">Client OKTOT</text><text x="70" y="126" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="JetBrains Mono">${i === 3 ? '192.168.1.11' : '0.0.0.0'}</text>${icon.server(530, 66)}<text x="530" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">DHCP Server</text><text x="530" y="126" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="JetBrains Mono">192.168.1.1</text>
      ${S.map((s, k) => `<g opacity="${k <= i ? 1 : .15}"><line x1="${k % 2 === 0 ? 110 : 490}" x2="${k % 2 === 0 ? 490 : 110}" y1="${30 + k * 26}" y2="${30 + k * 26}" stroke="${k === i ? 'var(--pri)' : 'var(--muted)'}" stroke-width="2.4" marker-end="url(#ar${k})"/><defs><marker id="ar${k}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${k === i ? 'var(--pri)' : 'var(--muted)'}"/></marker></defs><text x="300" y="${24 + k * 26}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${k + 1}. DHCP${s[0].toUpperCase()}</text></g>`).join('')}`;
      $('[data-t]', el).textContent = `${i + 1}. ${S[i][0]} (${S[i][1]})`; $('[data-n]', el).textContent = 'D-O-R-A ' + (i + 1) + '/4'; $('[data-d]', el).innerHTML = S[i][2];
    };
    $('[data-p]', el).onclick = () => { i = Math.max(0, i - 1); draw(); }; $('[data-x]', el).onclick = () => { i = Math.min(3, i + 1); draw(); }; draw();
  };

  /* --- Bản đồ giao diện Packet Tracer --- */
  WG.pt = el => {
    const A = [
      [1, 'Menu Bar', 'Thanh menu: File (New, Open, Save, Save As…), Edit, Options (Preferences – ví dụ bật "Always Show Port Labels"), View, Tools, Extensions, Window, Help.', 0, 0, 760, 22],
      [2, 'Main Tool Bar', 'Nút thao tác nhanh: New, Open, Save, Print, Activity Wizard, Zoom in/out, Palette… Tương đương các lệnh trong menu.', 0, 22, 760, 26],
      [3, 'Common Tools Bar', 'Công cụ chung: Select (chọn/kéo), Inspect (soi bảng ARP/MAC/route), Delete (xoá), Resize Shape, Place Note (ghi chú), Draw, Add Simple PDU (gói ping nhanh), Add Complex PDU.', 712, 52, 48, 250],
      [4, 'Logical/Physical Workspace Bar', 'Chuyển giữa không gian Logical (sơ đồ logic – nơi làm bài) và Physical (bố trí tủ rack, toà nhà, thành phố).', 0, 50, 708, 22],
      [5, 'Workspace', 'Vùng vẽ sơ đồ: kéo thiết bị vào đây, nối dây, click thiết bị để mở cửa sổ cấu hình (tab Physical, Config, CLI, Desktop).', 0, 74, 708, 228],
      [6, 'Realtime/Simulation Bar', 'Góc phải dưới: Realtime = mạng chạy như thật; Simulation = chạy chậm từng gói tin để quan sát (Play, Capture/Forward, Event List).', 640, 306, 120, 30],
      [7, 'Network Component Box', 'Góc trái dưới: chọn thiết bị. Gồm Device-Type Selection Box (nhóm: Network Devices, End Devices, Components, Connections…) và Device-Specific Selection Box (mẫu cụ thể: 2960, 4331, PC-PT, Server-PT, các loại cáp…).', 0, 306, 380, 70],
      [8, 'User Created Packet Window', 'Bảng liệt kê các PDU (gói thử) bạn tạo bằng Add Simple PDU: nguồn, đích, kết quả Successful/Failed. Dùng để kiểm tra kết nối nhanh.', 384, 340, 376, 36]
    ];
    el.innerHTML = `<div class="card flat ptmap"><svg viewBox="0 0 760 380" style="width:100%;display:block">${A.map(a => `<g class="hot" data-a="${a[0]}"><rect x="${a[3] + 1}" y="${a[4] + 1}" width="${a[5] - 2}" height="${a[6] - 2}" rx="5" fill="var(--surface)" stroke="var(--line)"/><circle cx="${a[3] + 16}" cy="${a[4] + Math.min(a[6] / 2, 18)}" r="10" fill="var(--pri)"/><text x="${a[3] + 16}" y="${a[4] + Math.min(a[6] / 2, 18) + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${a[0]}</text>${a[5] > 90 && a[6] > 20 ? `<text x="${a[3] + 32}" y="${a[4] + Math.min(a[6] / 2, 18) + 4}" font-size="12" fill="var(--muted)">${a[1]}</text>` : ''}</g>`).join('')}
    <g transform="translate(250 170)" opacity=".85">${icon.router(0, 0)}${icon.switch(-120, 70)}${icon.pc(-180, 120)}${icon.server(120, 80)}<line x1="0" y1="10" x2="-110" y2="60" stroke="var(--ink)"/><line x1="-130" y1="80" x2="-175" y2="105" stroke="var(--ink)"/><line x1="18" y1="10" x2="110" y2="62" stroke="var(--ink)"/></g>
    ${[['Network Devices', 10], ['End Devices', 130], ['Connections', 250]].map(t => `<text x="${t[1] + 34}" y="352" font-size="11" fill="var(--ink)">${t[0]}</text>`).join('')}<text x="600" y="326" font-size="11" fill="var(--ink)">Realtime | Simulation</text></svg>
    <div data-d class="explain mt">Bấm vào từng vùng đánh số để xem giải thích.</div></div>`;
    $$('.hot', el).forEach(g => g.addEventListener('click', () => { const a = A.find(x => x[0] === +g.dataset.a); $$('.hot', el).forEach(x => x.classList.toggle('on', x === g)); $('[data-d]', el).innerHTML = `<b>${a[0]}. ${a[1]}</b><br>${a[2]}`; }));
  };

  /* --- Màu dây T568A/B --- */
  const WC = { 'trắng-cam': ['#fff', '#f08a24'], 'cam': ['#f08a24'], 'trắng-xanh lá': ['#fff', '#2f9e44'], 'xanh dương': ['#1c64d6'], 'trắng-xanh dương': ['#fff', '#1c64d6'], 'xanh lá': ['#2f9e44'], 'trắng-nâu': ['#fff', '#8b5a2b'], 'nâu': ['#8b5a2b'] };
  const T568 = { B: ['trắng-cam', 'cam', 'trắng-xanh lá', 'xanh dương', 'trắng-xanh dương', 'xanh lá', 'trắng-nâu', 'nâu'], A: ['trắng-xanh lá', 'xanh lá', 'trắng-cam', 'xanh dương', 'trắng-xanh dương', 'cam', 'trắng-nâu', 'nâu'] };
  W.T568 = T568;
  const sw = n => { const c = WC[n]; return c.length === 1 ? c[0] : `repeating-linear-gradient(45deg, ${c[0]} 0 6px, ${c[1]} 6px 11px)`; };
  WG.wire = el => {
    el.innerHTML = `<div class="grid g2">${['A', 'B'].map(s => `<div class="card flat"><b>Chuẩn T568${s}</b><div class="wire mt">${T568[s].map((n, i) => `<div class="w" style="cursor:default"><i style="background:${sw(n)}"></i>${i + 1}<br>${n}</div>`).join('')}</div></div>`).join('')}</div>
    <p class="small muted mt">Khác biệt duy nhất: cặp <b>cam</b> (chân 1-2 ở B) và cặp <b>xanh lá</b> (chân 1-2 ở A) đổi chỗ cho nhau (chân 1,2 ↔ 3,6). Chân 4-5 (xanh dương) và 7-8 (nâu) giống nhau.</p>`;
  };
  WG.wirequiz = el => {
    let std = 'B', picked = [], pool;
    const start = () => { pool = [...T568[std]].sort(() => Math.random() - .5); picked = []; draw(); };
    const draw = () => {
      el.innerHTML = `<div class="card flat"><div class="row between"><b>Sắp xếp 8 sợi theo chuẩn T568${std} (chân 1 → 8)</b><div class="seg">${['A', 'B'].map(s => `<button class="${s === std ? 'on' : ''}" data-s="${s}">T568${s}</button>`).join('')}</div></div>
      <p class="small muted">Bấm lần lượt các sợi theo đúng thứ tự từ chân 1. Bấm vào sợi đã chọn ở hàng trên để bỏ chọn.</p>
      <div class="wire" data-pk>${Array.from({ length: 8 }, (_, i) => picked[i] !== undefined ? `<button class="w" data-u="${i}"><i style="background:${sw(pool[picked[i]])}"></i>${i + 1}<br>${pool[picked[i]]}</button>` : `<div class="w" style="opacity:.5"><i style="background:var(--surface2)"></i>${i + 1}</div>`).join('')}</div>
      <div class="wire mt" data-pool>${pool.map((n, i) => picked.includes(i) ? '<div></div>' : `<button class="w" data-i="${i}"><i style="background:${sw(n)}"></i>${n}</button>`).join('')}</div>
      <div class="row mt"><button class="btn sm" data-c ${picked.length < 8 ? 'disabled' : ''}>Kiểm tra</button><button class="btn ghost sm" data-r>Làm lại</button></div><div data-f></div></div>`;
      $$('[data-s]', el).forEach(b => b.onclick = () => { std = b.dataset.s; start(); });
      $$('[data-i]', el).forEach(b => b.onclick = () => { picked.push(+b.dataset.i); draw(); });
      $$('[data-u]', el).forEach(b => b.onclick = () => { picked.splice(+b.dataset.u, 1); draw(); });
      $('[data-r]', el).onclick = start;
      $('[data-c]', el).onclick = () => {
        const seq = picked.map(i => pool[i]); const wrong = seq.map((n, i) => n === T568[std][i] ? null : i + 1).filter(Boolean);
        rec('cap', !wrong.length);
        $('[data-f]', el).innerHTML = `<div class="explain ${wrong.length ? 'bad' : 'ok'}">${wrong.length ? `<b>Sai ở chân: ${wrong.join(', ')}.</b> Thứ tự đúng T568${std}: ${T568[std].map((n, i) => `${i + 1}-${n}`).join(', ')}.` : '<b>Hoàn hảo!</b> Mẹo nhớ T568B: "Trắng cam – Cam – Trắng xanh lá – Xanh dương – Trắng xanh dương – Xanh lá – Trắng nâu – Nâu".'}</div>`;
      };
    };
    start();
  };

  /* --- Sơ đồ các chế độ CLI --- */
  WG.modes = el => {
    const M = [
      ['user', 'User EXEC', 'Router>', 'Chế độ đầu tiên khi truy cập. Chỉ xem cơ bản: show, ping.', 'Vào: đăng nhập console/telnet', 'Thoát: logout / exit'],
      ['priv', 'Privileged EXEC', 'Router#', 'Xem mọi thông tin (show running-config…), lưu cấu hình, quản lý file, IOS.', 'Vào: enable (từ User EXEC)', 'Thoát: disable (về User EXEC)'],
      ['config', 'Global Configuration', 'Router(config)#', 'Cấu hình toàn cục: hostname, mật khẩu, banner, ip route… Từ đây vào các chế độ con.', 'Vào: configure terminal (từ Privileged)', 'Thoát: exit, end hoặc Ctrl+Z (về Privileged)'],
      ['if', 'Interface Configuration', 'Router(config-if)#', 'Cấu hình một cổng: ip address, ipv6 address, description, no shutdown, clock rate.', 'Vào: interface <tên cổng> (từ Global)', 'Thoát: exit (về Global) · end/Ctrl+Z (về Privileged)'],
      ['line', 'Line Configuration', 'Router(config-line)#', 'Cấu hình đường truy cập: console, vty (Telnet/SSH): password, login, exec-timeout, logging synchronous.', 'Vào: line console 0 / line vty 0 4 (từ Global)', 'Thoát: exit (về Global) · end (về Privileged)'],
      ['rom', 'ROM Monitor', 'rommon>', 'Khôi phục mật khẩu, nạp lại IOS khi hệ điều hành lỗi.', 'Vào: nhấn Break trong 60 giây đầu khi khởi động lại (theo tài liệu)', 'Thoát: continue (theo tài liệu)']
    ];
    const pos = { user: [20, 20], priv: [20, 120], config: [20, 220], if: [330, 170], line: [330, 270], rom: [330, 40] };
    el.innerHTML = `<div class="card flat"><svg viewBox="0 0 600 330" style="width:100%;max-width:700px;display:block;margin:0 auto">
    <defs><marker id="mah" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--pri)"/></marker></defs>
    <path d="M110 70v46M250 120h0" stroke="var(--pri)" stroke-width="2" marker-end="url(#mah)"/><text x="118" y="98" font-size="12" font-family="JetBrains Mono" fill="var(--pri-ink)">enable</text>
    <path d="M110 170v46" stroke="var(--pri)" stroke-width="2" marker-end="url(#mah)"/><text x="118" y="198" font-size="12" font-family="JetBrains Mono" fill="var(--pri-ink)">configure terminal</text>
    <path d="M200 240 L326 200" stroke="var(--pri)" stroke-width="2" marker-end="url(#mah)"/><text x="232" y="206" font-size="12" font-family="JetBrains Mono" fill="var(--pri-ink)">interface g0/0/1</text>
    <path d="M200 255 L326 290" stroke="var(--pri)" stroke-width="2" marker-end="url(#mah)"/><text x="226" y="290" font-size="12" font-family="JetBrains Mono" fill="var(--pri-ink)">line vty 0 4</text>
    ${M.map(m => `<g class="hot" data-m="${m[0]}" style="cursor:pointer"><rect x="${pos[m[0]][0]}" y="${pos[m[0]][1]}" width="${m[0] === 'rom' ? 250 : 180}" height="50" rx="10" fill="var(--surface)" stroke="var(--pri)" stroke-width="1.5"/><text x="${pos[m[0]][0] + 12}" y="${pos[m[0]][1] + 21}" font-size="13" font-weight="700" fill="var(--ink)">${m[1]}</text><text x="${pos[m[0]][0] + 12}" y="${pos[m[0]][1] + 39}" font-size="12" font-family="JetBrains Mono" fill="var(--pri-ink)">${m[2]}</text></g>`).join('')}
    </svg><div data-d class="explain mt">Bấm vào một chế độ để xem chi tiết.</div></div>`;
    $$('.hot', el).forEach(g => g.addEventListener('click', () => { const m = M.find(x => x[0] === g.dataset.m); $$('.hot', el).forEach(x => x.classList.toggle('on', x === g)); $('[data-d]', el).innerHTML = `<b>${m[1]}</b> – dấu nhắc <code>${m[2]}</code><br>${m[3]}<br>${m[4]}<br>${m[5]}`; }));
  };

  /* --- Cấu hình IP cho PC (Bài tập 3 tài liệu) --- */
  WG.pcconf = el => {
    const PCS = { PC1: ['192.168.10.10', '255.255.255.0', '192.168.10.1', 'R1 G0/0/0'], PC2: ['192.168.11.10', '255.255.255.0', '192.168.11.1', 'R1 G0/0/1'], PC3: ['10.1.1.10', '255.255.255.0', '10.1.1.1', 'R2 G0/0/0'], PC4: ['10.1.2.10', '255.255.255.0', '10.1.2.1', 'R2 G0/0/1'] };
    let cur = 'PC1';
    const draw = () => {
      el.innerHTML = `<div class="card flat"><div class="row between"><b>Desktop › IP Configuration (mô phỏng)</b><div class="seg">${Object.keys(PCS).map(p => `<button class="${p === cur ? 'on' : ''}" data-p="${p}">${p}</button>`).join('')}</div></div><p class="small muted">Nhập cấu hình cho <b>${cur}</b> theo bảng quy hoạch của Bài tập 3 (tài liệu). ${cur} nối vào mạng của cổng <b>${PCS[cur][3]}</b>.</p>
      <div class="row small"><label><input type="radio" name="m${cur}" checked> Static</label><label><input type="radio" name="m${cur}" disabled> DHCP</label></div>
      <div class="grid g3 mt"><div><label class="f">IPv4 Address</label><input class="in mono" data-k="0"></div><div><label class="f">Subnet Mask</label><input class="in mono" data-k="1"></div><div><label class="f">Default Gateway</label><input class="in mono" data-k="2"></div></div><button class="btn sm mt" data-c>Kiểm tra cấu hình</button><div data-f></div></div>`;
      $$('[data-p]', el).forEach(b => b.onclick = () => { cur = b.dataset.p; draw(); });
      $('[data-c]', el).onclick = () => {
        const v = [0, 1, 2].map(k => $(`[data-k="${k}"]`, el).value.trim()); const e = PCS[cur]; const m = [];
        const ip = N.parseIP(v[0]), mk = N.prefixFromMask(v[1]), gw = N.parseIP(v[2]);
        if (ip === null) m.push('IPv4 Address không hợp lệ.'); else if (v[0] !== e[0]) m.push(`IP chưa đúng bảng (cần ${e[0]}).`);
        if (mk < 0) m.push('Subnet Mask không hợp lệ.'); else if (v[1] !== e[1]) m.push(`Mask chưa đúng (cần ${e[1]}).`);
        if (gw === null) m.push('Thiếu/sai Default Gateway – PC sẽ không ra được khỏi mạng của nó.');
        else if (ip !== null && mk >= 0 && !N.inNet(ip, gw, mk)) m.push(`Gateway ${v[2]} KHÔNG cùng mạng với IP ${v[0]}/${mk} → sai. Gateway phải là IP cổng router nối với mạng của PC (${e[3]}).`);
        else if (v[2] !== e[2]) m.push(`Gateway chưa đúng (cần ${e[2]} – IP của ${e[3]}).`);
        rec('ipv4', !m.length);
        $('[data-f]', el).innerHTML = `<div class="explain ${m.length ? 'bad' : 'ok'}">${m.length ? '<b>Cần sửa:</b><br>' + m.map(esc).join('<br>') : `<b>Đúng!</b> ${cur} sẽ ping được ${e[2]} khi cổng router đã cấu hình và no shutdown.`}</div>`;
      };
    };
    draw();
  };

  /* --- Luyện viết lệnh ip route --- */
  WG.routeq = el => {
    const Q = [
      { d: 'Trên <b>R1</b>: viết lệnh để R1 tới được mạng LAN <code>10.1.1.0/24</code> của R2. Next-hop là cổng Serial của R2.', net: '10.1.1.0', mask: '255.255.255.0', nh: ['209.165.200.226', 'Serial0/1/0'] },
      { d: 'Trên <b>R1</b>: tới mạng LAN <code>10.1.2.0/24</code> của R2.', net: '10.1.2.0', mask: '255.255.255.0', nh: ['209.165.200.226', 'Serial0/1/0'] },
      { d: 'Trên <b>R2</b>: tới mạng <code>192.168.10.0/24</code> của R1.', net: '192.168.10.0', mask: '255.255.255.0', nh: ['209.165.200.225', 'Serial0/1/0'] },
      { d: 'Trên <b>R2</b>: thay vì nhiều tuyến, viết MỘT default route trỏ về R1.', net: '0.0.0.0', mask: '0.0.0.0', nh: ['209.165.200.225', 'Serial0/1/0'] }
    ];
    el.innerHTML = `<div class="card flat">${Q.map((q, i) => `<div class="q"><div class="qt">${i + 1}. ${q.d}</div><div class="row"><input class="in mono" data-r="${i}" placeholder="ip route ..." style="flex:1;min-width:260px"><button class="btn sm" data-c="${i}">Kiểm tra</button></div><div data-f="${i}"></div></div>`).join('')}</div>`;
    $$('[data-c]', el).forEach(b => b.onclick = () => {
      const i = +b.dataset.c, q = Q[i], v = $(`[data-r="${i}"]`, el).value.trim().replace(/\s+/g, ' ');
      const m = v.match(/^ip route (\S+) (\S+) (\S+)$/i); let msg, ok = false;
      if (!m) msg = 'Sai cú pháp. Dạng đúng: <code>ip route &lt;mạng đích&gt; &lt;subnet mask&gt; &lt;next-hop IP hoặc cổng ra&gt;</code>.';
      else if (m[1] !== q.net) msg = `Mạng đích phải là Network ID <code>${q.net}</code> (không phải IP của máy).`;
      else if (m[2] !== q.mask) msg = `Subnet mask phải viết đầy đủ: <code>${q.mask}</code>.`;
      else { const hop = m[3]; const ifn = /^s/i.test(hop) ? 'Serial0/1/0' : hop; if (q.nh.includes(hop) || q.nh.includes(ifn)) { ok = true; msg = 'Chính xác! ' + (N.parseIP(hop) !== null ? 'Next-hop là IP cổng của router LÁNG GIỀNG.' : 'Dùng cổng ra cũng hợp lệ với đường Serial điểm-điểm.'); } else msg = `Next-hop sai. Next-hop phải là IP cổng của router bên kia đường nối (<code>${q.nh[0]}</code>), không phải IP của chính router đang cấu hình.`; }
      rec('routing', ok);
      $(`[data-f="${i}"]`, el).innerHTML = `<div class="explain ${ok ? 'ok' : 'bad'}">${msg}</div>`;
    });
  };

  /* ================= BỘ CÔNG CỤ ================= */
  const box = (o) => `<div class="grid g2 mt"><div class="card flat"><h4>Công thức</h4>${o.formula}</div><div class="card flat"><h4>Kết quả</h4>${o.result}</div></div>
  <div class="card flat mt"><h4>Cách tính bằng tay</h4><ol class="steps">${o.steps.map(s => `<li>${s}</li>`).join('')}</ol></div>
  <div class="grid g2 mt"><div class="card flat"><h4>Giải thích</h4>${o.why}</div><div class="card flat"><h4>Cách tự kiểm tra</h4>${o.verify}</div></div>`;
  const andSteps = (ip, p) => {
    const m = N.maskInt(p), net = (ip & m) >>> 0;
    return `<div class="code">  ${N.binIP(ip)}   (${N.ip(ip)})\nAND ${N.binIP(m)}   (${N.ip(m)})\n= ${N.binIP(net)}   (${N.ip(net)})</div>`;
  };
  const inp = (id, label, val, ph) => `<div class="fld"><label class="f" for="${id}">${label}</label><input class="in mono" id="${id}" value="${val}" placeholder="${ph || ''}" autocomplete="off" spellcheck="false"></div>`;
  const live = (host, ids, fn) => { const go = () => { try { $('[data-out]', host).innerHTML = fn(); } catch (e) { $('[data-out]', host).innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; } }; ids.forEach(i => { $('#' + i, host).addEventListener('input', go); }); go(); };
  const err = m => { throw new Error(m); };
  const needIP = (v, n) => { const x = N.parseIP(v); if (x === null) err(`${n} "${v}" không hợp lệ (cần 4 số 0–255, ví dụ 192.168.1.10).`); return x; };
  const needP = v => { const p = N.parsePrefix(v); if (p < 0) err(`Prefix/Mask "${v}" không hợp lệ (ví dụ /26 hoặc 255.255.255.192; bit 1 phải liên tục).`); return p; };

  W.tools = [
    { id: 'ipv4', name: 'IPv4 Calculator', desc: 'Phân tích toàn diện một địa chỉ IPv4: lớp, nhị phân, Network, Broadcast, dải host, private/public.', render(h) {
      h.innerHTML = `<div class="card"><div class="grid g2">${inp('a', 'Địa chỉ IPv4', '172.16.1.25')}${inp('b', 'Prefix hoặc Subnet mask', '/20')}</div><div data-out></div></div>`;
      live(h, ['a', 'b'], () => { const ip = needIP($('#a', h).value, 'IP'); const p = needP($('#b', h).value); const s = N.subnet(ip, p);
        return ipaHtml($('#a', h).value, $('#b', h).value) + box({ formula: '<p>Network = IP <b>AND</b> Mask<br>Broadcast = Network + 2<sup>(32−prefix)</sup> − 1<br>Host dùng được = 2<sup>(32−prefix)</sup> − 2</p>', result: `<p class="mono">${s.netS} – ${s.bcS}<br>Host: ${s.firstS} → ${s.lastS}</p>`,
          steps: [`Đổi IP và mask sang nhị phân, AND từng bit (1 AND 1 = 1, còn lại = 0):${andSteps(ip, p)}`, `Số bit host = 32 − ${p} = ${32 - p} → khối = 2^${32 - p} = ${s.size}.`, `Broadcast = Network + ${s.size} − 1 = ${s.bcS} (bật hết bit host thành 1).`, `IP đầu = Network + 1 = ${s.firstS}; IP cuối = Broadcast − 1 = ${s.lastS}.`],
          why: '<p>Mask cho biết bao nhiêu bit đầu là phần MẠNG. Mọi máy cùng mạng có phần mạng giống nhau; phần host khác nhau. Địa chỉ host toàn 0 là Network ID, toàn 1 là Broadcast.</p>', verify: `<p>Network ID phải là bội số của bước nhảy ${s.step} ở octet thứ ${s.oi + 1}. Broadcast + 1 phải là Network ID của mạng kế tiếp (${N.ip((s.bc + 1) >>> 0)}).</p>` }); });
    } },
    { id: 'subnet', name: 'Subnet Calculator (FLSM)', desc: 'Chia một mạng thành các subnet bằng nhau theo số mạng hoặc số host – kèm bảng địa chỉ.', render(h) {
      h.innerHTML = `<div class="card"><div class="grid g3">${inp('a', 'Mạng gốc (CIDR)', '192.168.1.0/24')}<div class="fld"><label class="f" for="k">Chia theo</label><select class="in" id="k"><option value="s">Số subnet cần</option><option value="h">Số host mỗi subnet</option></select></div>${inp('n', 'Giá trị', '4')}</div><div data-out></div></div>`;
      const go = () => { const c = N.parseCIDR($('#a', h).value); if (!c) err('Nhập mạng dạng 192.168.1.0/24'); const n = +$('#n', h).value; if (!(n >= 1)) err('Giá trị phải là số nguyên dương.');
        const f = N.flsm(c.ip, c.prefix, $('#k', h).value === 's' ? { subnets: n } : { hosts: n }); if (f.error) err(f.error);
        return box({ formula: '<p>Số subnet = 2<sup>n</sup> (n = bit mượn)<br>Số host/subnet = 2<sup>m</sup> − 2 (m = bit host còn lại)<br>Bước nhảy = 256 − giá trị octet mask "thú vị"</p>', result: `<p>Mượn <b>${f.n}</b> bit → <b>/${f.newPrefix}</b> (${f.mask})<br>${f.count} subnet × ${f.hostsPer} host<br>Bước nhảy ${f.step}</p>`, steps: f.steps.map(esc).concat([`Liệt kê Network ID: bắt đầu từ ${f.base}, cộng dần ${f.step} ở octet thứ ${f.oi + 1}.`]),
          why: '<p>Mượn bit host làm bit subnet: mỗi bit mượn nhân đôi số mạng nhưng chia đôi số host. Phải cân bằng: đủ số mạng VÀ đủ host cho mạng lớn nhất.</p>', verify: `<p>Subnet cuối có broadcast = ${N.ip((N.parseCIDR($('#a', h).value).ip & N.maskInt(c.prefix)) + Math.pow(2, 32 - c.prefix) - 1 >>> 0)} (broadcast của mạng gốc) nếu dùng hết các subnet.</p>` }) +
          `<div class="tw mt"><table class="stack"><thead><tr><th>#</th><th>Network ID</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>${f.list.slice(0, 256).map((s, i) => `<tr><td>${i + 1}</td><td class="mono">${s.netS}/${f.newPrefix}</td><td class="mono">${s.firstS}</td><td class="mono">${s.lastS}</td><td class="mono">${s.bcS}</td></tr>`).join('')}</tbody></table></div>${f.count > 256 ? '<p class="small muted">Chỉ hiển thị 256 subnet đầu.</p>' : ''}`; };
      const w = () => { try { $('[data-out]', h).innerHTML = go(); } catch (e) { $('[data-out]', h).innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; } };
      ['a', 'k', 'n'].forEach(i => $('#' + i, h).addEventListener('input', w)); w();
    } },
    { id: 'vlsm', name: 'VLSM Calculator', desc: 'Chia mạng theo nhu cầu host khác nhau. Có sẵn bài tập VLSM theo ngày sinh của tài liệu.', render(h) {
      h.innerHTML = `<div class="tabs"><button class="on" data-t="doc">Bài tập tài liệu (192.168.X.0/24)</button><button data-t="free">VLSM tuỳ chọn</button></div><div data-p></div>`;
      const doc = () => { $('[data-p]', h).innerHTML = '<div data-w="vlsmdoc"></div>'; W.mount(h); };
      const free = () => {
        $('[data-p]', h).innerHTML = `<div class="card"><div class="grid g2">${inp('a', 'Mạng gốc', '192.168.10.0/24')}<div class="fld"><label class="f" for="o">Thứ tự cấp phát</label><select class="in" id="o"><option value="desc">Lớn → nhỏ (chuẩn)</option><option value="given">Giữ thứ tự nhập</option></select></div></div><label class="f" for="r">Danh sách mạng (mỗi dòng: tên, số host)</label><textarea class="in mono" id="r" rows="6">LAN A, 50\nLAN B, 25\nLAN C, 10\nWAN 1, 2</textarea><div data-out class="mt"></div></div>`;
        const go = () => { const c = N.parseCIDR($('#a', h).value); if (!c) err('Nhập mạng dạng 192.168.10.0/24');
          const reqs = $('#r', h).value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)[,;\t ]+(\d+)$/); if (!m) err('Dòng không hợp lệ: "' + l + '" (dạng: tên, số host)'); return { name: m[1].trim(), hosts: +m[2] }; });
          if (!reqs.length) err('Chưa có mạng nào.');
          const r = N.vlsm(c.ip, c.prefix, reqs, $('#o', h).value);
          return box({ formula: '<p>Với mỗi mạng: tìm m nhỏ nhất sao cho 2<sup>m</sup> − 2 ≥ số host → prefix = 32 − m, khối = 2<sup>m</sup>.</p>', result: `<p>Tổng khối cần: <b>${r.total}</b> / ${Math.pow(2, 32 - c.prefix)} địa chỉ. ${r.overflow ? '<b style="color:var(--bad)">KHÔNG ĐỦ CHỖ.</b>' : 'Còn trống ' + r.free + ' địa chỉ ở cuối.'}</p>`,
            steps: ['Sắp xếp các mạng theo số host giảm dần (nếu chọn chuẩn) – mạng lớn cần khối lớn, đặt trước sẽ không bị lệch biên.', ...r.rows.map(x => `${esc(x.name)}: ${x.hosts} host → m = ${x.hb} (2^${x.hb}−2 = ${Math.pow(2, x.hb) - 2}) → /${x.pre}, khối ${x.size}${x.fail ? ' → <b style="color:var(--bad)">không còn chỗ</b>' : ` → ${x.s.netS} – ${x.s.bcS}`}.`), 'Subnet kế tiếp bắt đầu ngay sau broadcast của subnet trước (và phải chia hết cho kích thước khối của nó).'],
            why: '<p>VLSM (Variable Length Subnet Mask) cho mỗi mạng một mask khác nhau, vừa đủ số host → tiết kiệm địa chỉ hơn FLSM (chia đều). Đường WAN điểm-điểm chỉ cần 2 host → /30.</p>', verify: '<p>Kiểm tra từng subnet: Network ID chia hết cho kích thước khối; các dải không chồng nhau; broadcast cuối cùng không vượt quá broadcast của mạng gốc.</p>' }) +
            `<div class="tw mt"><table class="stack"><thead><tr><th>Mạng</th><th class="num">Host cần</th><th class="num">Host có</th><th>Network/Prefix</th><th>Mask</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th></tr></thead><tbody>${r.rows.map(x => x.fail ? `<tr><td>${esc(x.name)}</td><td class="num">${x.hosts}</td><td colspan="6" style="color:var(--bad)">Không đủ chỗ</td></tr>` : `<tr><td>${esc(x.name)}</td><td class="num">${x.hosts}</td><td class="num">${Math.pow(2, x.hb) - 2}</td><td class="mono">${x.s.netS}/${x.pre}</td><td class="mono">${x.s.maskS}</td><td class="mono">${x.s.firstS}</td><td class="mono">${x.s.lastS}</td><td class="mono">${x.s.bcS}</td></tr>`).join('')}</tbody></table></div>`; };
        const w = () => { try { $('[data-out]', h).innerHTML = go(); } catch (e) { $('[data-out]', h).innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; } };
        ['a', 'o', 'r'].forEach(i => $('#' + i, h).addEventListener('input', w)); w();
      };
      $$('.tabs button', h).forEach(b => b.onclick = () => { $$('.tabs button', h).forEach(x => x.classList.toggle('on', x === b)); b.dataset.t === 'doc' ? doc() : free(); });
      doc();
    } },
    { id: 'ipv6', name: 'IPv6 Calculator', desc: 'Kiểm tra, rút gọn, mở rộng và phân loại địa chỉ IPv6 theo các nhóm trong tài liệu.', render(h) {
      h.innerHTML = `<div class="card"><div data-w="v6"></div>` + box({ formula: '<p>IPv6 = 128 bit = 8 nhóm × 16 bit, viết hex.<br>Prefix /n: n bit đầu là phần mạng; 128 − n bit còn lại là Interface ID.</p>', result: '<p>Xem bảng kết quả phía trên.</p>', steps: ['Viết đủ 8 nhóm, mỗi nhóm 4 chữ hex (thêm số 0 bên trái nếu thiếu).', 'Bỏ các số 0 ĐỨNG ĐẦU trong mỗi nhóm (0db8 → db8, 0000 → 0).', 'Tìm dãy dài nhất ≥ 2 nhóm 0 liên tiếp, thay bằng "::" (chỉ một lần; nếu bằng nhau chọn dãy đầu).', 'Xác định loại theo các bit đầu: FE80::/10 link-local, 2000::/3 global, FC00::/7 unique-local, FF00::/8 multicast, ::1 loopback, :: unspecified.'], why: '<p>"::" thay cho các nhóm 0; nếu dùng hai lần thì không biết mỗi chỗ có bao nhiêu nhóm → không hợp lệ.</p>', verify: '<p>Đếm: số nhóm hiện có + số nhóm "::" thay thế phải = 8. Mở rộng lại dạng rút gọn phải ra đúng dạng đầy đủ ban đầu.</p>' }) + '<h3 class="mt">Luyện rút gọn</h3><div data-w="v6quiz"></div></div>'; W.mount(h);
    } },
    { id: 'binary', name: 'Binary Converter', desc: 'Đổi thập phân ↔ nhị phân cho từng octet và cả địa chỉ IP, có công tắc bit.', render(h) {
      h.innerHTML = `<div class="card"><div data-w="bin"></div><div class="grid g2 mt">${inp('a', 'Địa chỉ/mask thập phân → nhị phân', '192.168.1.130')}${inp('b', 'Nhị phân → thập phân (8 hoặc 32 bit, có thể có dấu chấm)', '11000000.10101000.00000001.10000010')}</div><div data-out></div></div>`; W.mount(h);
      live(h, ['a', 'b'], () => {
        const ip = N.parseIP($('#a', h).value); const b = $('#b', h).value.replace(/\s/g, '');
        let r2 = ''; if (b) { const parts = b.includes('.') ? b.split('.') : (b.length === 32 ? b.match(/.{8}/g) : [b]); if (parts.some(p => !/^[01]{1,8}$/.test(p))) r2 = '<span style="color:var(--bad)">Chuỗi nhị phân không hợp lệ (chỉ 0/1, tối đa 8 bit mỗi nhóm).</span>'; else r2 = parts.map(p => parseInt(p, 2)).join('.'); }
        return box({ formula: '<p>Trọng số 8 bit: 128 64 32 16 8 4 2 1.<br>Thập phân = tổng trọng số các bit 1.</p>', result: `<p class="mono">${ip === null ? '—' : N.binIP(ip)}<br>${r2 || '—'}</p>`,
          steps: ip === null ? ['Nhập địa chỉ hợp lệ.'] : N.octets(ip).map((o, i) => { let rem = o; const used = []; [128, 64, 32, 16, 8, 4, 2, 1].forEach(w => { if (rem >= w) { used.push(w); rem -= w; } }); return `Octet ${i + 1}: ${o} = ${used.length ? used.join(' + ') : '0'} → bật bit tương ứng → <code>${N.bin8(o)}</code>`; }),
          why: '<p>Phương pháp trừ dần: đi từ 128 xuống 1, nếu số còn lại ≥ trọng số thì ghi 1 và trừ đi, ngược lại ghi 0. Đây là cách làm nhanh nhất khi thi.</p>', verify: '<p>Cộng lại các trọng số của bit 1 phải ra đúng số ban đầu. Mỗi octet đúng 8 bit, giá trị 0–255.</p>' }); });
    } },
    { id: 'mask', name: 'Subnet Mask Converter', desc: 'Đổi qua lại Prefix ↔ Subnet mask ↔ Wildcard ↔ số host.', render(h) {
      h.innerHTML = `<div class="card">${inp('a', 'Nhập /prefix hoặc subnet mask', '255.255.255.224')}<div data-out></div><h3 class="mt">Bảng tra nhanh /24 – /30</h3><div data-w="masktable" data-from="16" data-to="30"></div></div>`; W.mount(h);
      live(h, ['a'], () => { const p = needP($('#a', h).value); const s = N.subnet(0, p);
        return box({ formula: '<p>Mask = <i>prefix</i> bit 1 liên tiếp + (32 − prefix) bit 0.<br>Wildcard = 255.255.255.255 − Mask.</p>', result: `<div class="res"><div><small>Prefix</small><b>/${p}</b></div><div><small>Mask</small><b>${N.mask(p)}</b></div><div><small>Wildcard</small><b>${N.ip(s.wildcard)}</b></div><div><small>Host dùng được</small><b>${s.usable}</b></div></div>`,
          steps: [`Viết ${p} bit 1 rồi ${32 - p} bit 0: <code>${N.binIP(N.maskInt(p))}</code>`, `Đổi từng octet sang thập phân: ${N.mask(p)}`, `Số host = 2^${32 - p} − 2 = ${s.usable}.`],
          why: '<p>Các giá trị hợp lệ của một octet mask chỉ có: 0, 128, 192, 224, 240, 248, 252, 254, 255. Nhớ bảng này giúp đổi nhanh trong 1 giây.</p>', verify: '<p>Nếu mask có bit 0 nằm giữa các bit 1 (ví dụ 255.255.0.255) thì mask KHÔNG hợp lệ.</p>' }); });
    } },
    { id: 'range', name: 'IP Range Finder', desc: 'Tìm dải IP khả dụng (IP đầu – IP cuối) của một mạng và kiểm tra một IP có thuộc dải không.', render(h) {
      h.innerHTML = `<div class="card"><div class="grid g2">${inp('a', 'Mạng (CIDR)', '192.168.1.64/26')}${inp('b', 'Kiểm tra IP này có thuộc mạng không (tuỳ chọn)', '192.168.1.130')}</div><div data-out></div></div>`;
      live(h, ['a', 'b'], () => { const c = N.parseCIDR($('#a', h).value); if (!c) err('Nhập mạng dạng 192.168.1.64/26'); const s = N.subnet(c.ip, c.prefix); const t = $('#b', h).value.trim() ? needIP($('#b', h).value, 'IP') : null;
        const inside = t !== null && N.inNet(t, s.net, c.prefix);
        return box({ formula: '<p>IP đầu = Network + 1<br>IP cuối = Broadcast − 1</p>', result: `<p class="mono">${s.firstS} → ${s.lastS}<br>(${s.usable} địa chỉ)</p>${t !== null ? `<p>${esc($('#b', h).value)} ${inside ? (t === s.net || t === s.bc ? '<b style="color:var(--warn)">thuộc mạng nhưng là ' + (t === s.net ? 'Network ID' : 'Broadcast') + ' – không gán được</b>' : '<b style="color:var(--ok)">THUỘC dải khả dụng</b>') : '<b style="color:var(--bad)">KHÔNG thuộc mạng này</b> (nó thuộc ' + N.subnet(t, c.prefix).netS + '/' + c.prefix + ')'}</p>` : ''}`,
          steps: [`Network ID = ${s.netS} (IP AND mask)`, `Khối = 2^${32 - c.prefix} = ${s.size} → Broadcast = ${s.netS} + ${s.size - 1} = ${s.bcS}`, `IP đầu = ${s.firstS}, IP cuối = ${s.lastS}`, ...(t !== null ? [`Kiểm tra ${N.ip(t)}: AND với mask được ${N.ip((t & N.maskInt(c.prefix)) >>> 0)} ${inside ? '= Network ID → cùng mạng' : '≠ ' + s.netS + ' → khác mạng'}.`] : [])],
          why: '<p>Hai máy chỉ nói chuyện trực tiếp (không qua router) khi cùng Network ID. Default Gateway của PC phải nằm trong dải này.</p>', verify: '<p>IP cuối + 1 = Broadcast; IP đầu − 1 = Network ID.</p>' }); });
    } },
    { id: 'broadcast', name: 'Broadcast Calculator', desc: 'Tính địa chỉ Broadcast của mạng chứa một IP – có minh hoạ bật bit host.', render(h) {
      h.innerHTML = `<div class="card"><div class="grid g2">${inp('a', 'Địa chỉ IP bất kỳ trong mạng', '10.10.5.77')}${inp('b', 'Prefix/Mask', '255.255.255.0')}</div><div data-out></div></div>`;
      live(h, ['a', 'b'], () => { const ip = needIP($('#a', h).value, 'IP'); const p = needP($('#b', h).value); const s = N.subnet(ip, p);
        return box({ formula: '<p>Broadcast = Network OR Wildcard<br>(giữ phần mạng, bật TẤT CẢ bit host thành 1)</p>', result: `<p class="mono" style="font-size:20px">${s.bcS}</p>`,
          steps: [`Network ID: ${andSteps(ip, p)}`, `Wildcard = NOT mask = ${N.ip(s.wildcard)} (${N.binIP(s.wildcard)})`, `Bật hết ${32 - p} bit host: <code>${N.binIP(s.bc)}</code> = ${s.bcS}`, `Cách nhanh: Broadcast = Network + bước nhảy − 1 = ${s.netS} + ${s.size} − 1.`],
          why: '<p>Gói gửi tới Broadcast sẽ được MỌI máy trong mạng nhận (ví dụ DHCP Discover, ARP). Vì vậy không gán địa chỉ này cho máy nào.</p>', verify: `<p>Broadcast + 1 = Network ID của mạng kế tiếp: ${N.ip((s.bc + 1) >>> 0)}.</p>` }); });
    } },
    { id: 'netid', name: 'Network ID Calculator', desc: 'Tìm Network ID bằng phép AND từng bit – cách làm chuẩn trong bài kiểm tra.', render(h) {
      h.innerHTML = `<div class="card"><div class="grid g2">${inp('a', 'Địa chỉ IP', '192.168.0.200')}${inp('b', 'Prefix/Mask', '/26')}</div><div data-out></div></div>`;
      live(h, ['a', 'b'], () => { const ip = needIP($('#a', h).value, 'IP'); const p = needP($('#b', h).value); const s = N.subnet(ip, p); const o = N.octets(ip)[s.oi];
        return box({ formula: '<p>Network ID = IP AND Subnet mask<br>Cách nhanh: ở octet "thú vị", lấy bội số lớn nhất của bước nhảy ≤ giá trị octet.</p>', result: `<p class="mono" style="font-size:20px">${s.netS}/${p}</p>`,
          steps: [`AND từng bit: ${andSteps(ip, p)}`, `Cách nhanh: bước nhảy = ${s.step} ở octet ${s.oi + 1}. Octet đó của IP = ${o}. Bội số lớn nhất của ${s.step} ≤ ${o} là ${Math.floor(o / s.step) * s.step}.`, `Octet trước giữ nguyên, octet sau về 0 → ${s.netS}.`],
          why: '<p>Router dùng Network ID để biết gói thuộc mạng nào (bảng định tuyến lưu Network ID, không lưu IP từng máy). Ví dụ Ranet PC 192.168.0.200/26 thuộc mạng 192.168.0.192/26 – cùng mạng với gateway 192.168.0.254.</p>', verify: '<p>Network ID phải chia hết cho bước nhảy; phần host (sau prefix) toàn bit 0.</p>' }); });
    } },
    { id: 'dhcp', name: 'DHCP Range Calculator', desc: 'Kiểm tra Scope DHCP: số IP cấp được, dải loại trừ, gateway, IP client nhận đầu tiên. Có sẵn số liệu 2 bài DHCP của tài liệu.', render(h) {
      h.innerHTML = `<div class="card"><div class="chips"><button class="chip" data-pre="1">Bài tập mẫu 5 (Windows Server)</button><button class="chip" data-pre="2">Bài vận dụng 3 (quán cafe)</button></div>
      <div class="grid g3">${inp('n', 'Mạng (CIDR)', '192.168.1.0/24')}${inp('s', 'IP bắt đầu cấp', '192.168.1.1')}${inp('e', 'IP kết thúc cấp', '192.168.1.60')}${inp('xs', 'Loại trừ từ', '192.168.1.1')}${inp('xe', 'Loại trừ đến', '192.168.1.10')}${inp('g', 'Default Gateway', '192.168.1.254')}${inp('sv', 'IP của DHCP Server (tuỳ chọn)', '192.168.1.1')}${inp('d', 'Preferred DNS', '8.8.8.8')}</div><div data-out></div></div>`;
      const P = { 1: ['192.168.1.0/24', '192.168.1.1', '192.168.1.60', '192.168.1.1', '192.168.1.10', '192.168.1.254', '192.168.1.1', '8.8.8.8'], 2: ['172.16.0.0/20', '172.16.1.1', '172.16.1.254', '172.16.1.1', '172.16.1.10', '172.16.1.1', '', '8.8.8.8'] };
      const ids = ['n', 's', 'e', 'xs', 'xe', 'g', 'sv', 'd'];
      $$('[data-pre]', h).forEach(b => b.onclick = () => { P[b.dataset.pre].forEach((v, i) => { $('#' + ids[i], h).value = v; }); $('#n', h).dispatchEvent(new Event('input')); });
      live(h, ids, () => { const c = N.parseCIDR($('#n', h).value); if (!c) err('Mạng dạng 192.168.1.0/24');
        const opt = id => $('#' + id, h).value.trim() ? needIP($('#' + id, h).value, id) : null;
        const r = N.dhcp({ net: c.ip, prefix: c.prefix, start: needIP($('#s', h).value, 'IP bắt đầu'), end: needIP($('#e', h).value, 'IP kết thúc'), exStart: opt('xs'), exEnd: opt('xe'), gw: opt('g'), server: opt('sv') });
        return box({ formula: '<p>Số IP cấp được = (Cuối − Đầu + 1) − Số IP bị loại trừ</p>', result: `<div class="res"><div><small>Cấp được cho client</small><b>${r.avail}</b></div><div><small>Client đầu tiên nhận</small><b>${r.firstLease !== null ? N.ip(r.firstLease) : '—'}</b></div><div><small>Mask phát cho client</small><b>${r.s.maskS}</b></div><div><small>DNS</small><b>${esc($('#d', h).value)}</b></div></div>${r.errors.map(x => `<div class="callout bad small">${esc(x)}</div>`).join('')}${r.warns.map(x => `<div class="callout warn small">${esc(x)}</div>`).join('')}`,
          steps: r.steps.map(esc), why: '<p>Dải loại trừ (Exclusion) giữ lại các IP đã/ sẽ đặt tĩnh cho server, router, máy in… để DHCP không cấp trùng. Default Gateway và DNS được phát kèm qua Scope Options (003 Router, 006 DNS Servers).</p>', verify: '<p>Trên client chạy <code>ipconfig /release</code>, <code>ipconfig /renew</code>, <code>ipconfig /all</code>: IP nhận được phải nằm trong dải cấp, KHÔNG thuộc dải loại trừ; Gateway/DNS đúng như cấu hình.</p>' }); });
    } }
  ];
})();
