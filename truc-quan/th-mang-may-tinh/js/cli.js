/* NetLab – Bộ MÔ PHỎNG Cisco CLI phục vụ học tập.
   KHÔNG phải Cisco IOS thật, không thay thế Packet Tracer. Mô phỏng các lệnh thường dùng trong 2 bài thực hành. */
(function (root) {
  'use strict';
  const N = root.NetCalc || (typeof require !== 'undefined' ? require('./netcalc.js') : null);
  const C = {};

  /* ---------- Mẫu thiết bị ---------- */
  const fa24 = Array.from({ length: 24 }, (_, i) => 'FastEthernet0/' + (i + 1));
  C.models = {
    '4331': { type: 'router', label: 'Cisco ISR 4331', ver: 'Version 16.9.4', ifs: ['GigabitEthernet0/0/0', 'GigabitEthernet0/0/1', 'GigabitEthernet0/0/2', 'Serial0/1/0', 'Serial0/1/1'] },
    '4331s': { type: 'router', label: 'Cisco ISR 4331 (cổng Serial0/0/x theo sơ đồ Bài 2)', ver: 'Version 16.9.4', ifs: ['GigabitEthernet0/0/0', 'GigabitEthernet0/0/1', 'GigabitEthernet0/0/2', 'Serial0/0/0', 'Serial0/0/1'] },
    '1841': { type: 'router', label: 'Cisco 1841', ver: 'Version 12.4(15)T1', ifs: ['FastEthernet0/0', 'FastEthernet0/1', 'Serial0/0/0', 'Serial0/0/1'] },
    '2960': { type: 'switch', label: 'Cisco Catalyst 2960-24TT', ver: 'Version 15.0(2)SE4', ifs: [...fa24, 'GigabitEthernet0/1', 'GigabitEthernet0/2', 'Vlan1'] }
  };
  C.modeName = { user: 'User EXEC', priv: 'Privileged EXEC', config: 'Global Configuration', 'config-if': 'Interface Configuration', 'config-line': 'Line Configuration' };
  C.modeSuffix = { user: '>', priv: '#', config: '(config)#', 'config-if': '(config-if)#', 'config-line': '(config-line)#' };

  const lineDef = () => ({ pass: null, login: false, sync: false, hist: null, to: null });
  function freshCfg(model) {
    const m = C.models[model];
    const ifs = {};
    m.ifs.forEach(n => { ifs[n] = { ip: null, mask: null, v6: [], ll: null, desc: '', shut: m.type === 'router' || n === 'Vlan1', clock: null }; });
    return {
      hostname: m.type === 'router' ? 'Router' : 'Switch', banner: null, enPass: null, enSecret: null, encrypt: false,
      v6routing: false, defGw: null, domainLookup: true, routes: [], routes6: [], ifs,
      lines: { con: lineDef(), vty: Array.from({ length: 16 }, lineDef) }
    };
  }
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- Mật khẩu type 7 (thuật toán công khai) & type 5 minh hoạ ---------- */
  const XL = 'dsfd;kfoA,.iyewrkldJKDHSUBsgvca69834ncxv9873254k;fg87';
  C.type7 = function (p) {
    const seed = (p.length * 7) % 16;
    let o = String(seed).padStart(2, '0');
    for (let i = 0; i < p.length; i++) o += (p.charCodeAt(i) ^ XL.charCodeAt((seed + i) % XL.length)).toString(16).toUpperCase().padStart(2, '0');
    return o;
  };
  C.type5 = function (p) { // KHÔNG phải MD5 thật – chuỗi minh hoạ có định dạng giống
    let h = 2166136261;
    const abc = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let s = '';
    for (let k = 0; k < 22; k++) { for (let i = 0; i < p.length; i++) h = Math.imul(h ^ p.charCodeAt(i) ^ k, 16777619) >>> 0; s += abc[h % 64]; }
    return '$1$mERr$' + s;
  };

  /* ---------- Phân tích tên interface ---------- */
  C.parseIf = function (dev, text) {
    const t = text.replace(/\s+/g, '').toLowerCase();
    const m = t.match(/^([a-z-]+)([\d/.]+)$/);
    if (!m) return null;
    const w = m[1], num = m[2];
    const kinds = [['gigabitethernet', 'GigabitEthernet', 1], ['fastethernet', 'FastEthernet', 1], ['serial', 'Serial', 1], ['vlan', 'Vlan', 1], ['ethernet', 'Ethernet', 1]];
    let kind = null;
    for (const [full, nm] of kinds) if (full.startsWith(w)) { kind = nm; break; }
    if (w === 'e') kind = 'Ethernet';
    if (!kind) return null;
    const name = kind + num;
    return dev.cfg.ifs[name] ? name : { bad: name };
  };
  C.shortIf = n => n.replace('GigabitEthernet', 'Gig').replace('FastEthernet', 'Fa').replace('Serial', 'Se').replace('Vlan', 'Vlan');

  /* ---------- Thiết bị ---------- */
  C.Device = function (id, model, opts) {
    opts = opts || {};
    this.id = id; this.model = model; this.m = C.models[model]; this.type = this.m.type;
    this.cfg = freshCfg(model);
    if (opts.hostname) this.cfg.hostname = opts.hostname;
    this.startup = null; this.mode = 'user'; this.curIf = null; this.curLine = null;
    this.pending = null; this.history = []; this.arp = {}; this.dce = opts.dce || [];
    this.loggedIn = true; this.events = []; this.upPorts = opts.upPorts || [];
  };
  const D = C.Device.prototype;
  D.prompt = function () { return this.pending && this.pending.prompt !== undefined ? this.pending.prompt : this.cfg.hostname + C.modeSuffix[this.mode]; };
  D.isDirty = function () { return JSON.stringify(this.cfg) !== JSON.stringify(this.startup); };
  D.log = function (k, d) { this.events.push({ k, d, mode: this.mode }); };

  /* ---------- Bảng lệnh ---------- */
  // Mẫu: 'conf|igure' = phải gõ ít nhất "conf". Tham số: <w> 1 từ, <w?> tuỳ chọn, <if> tên cổng, <rest> phần còn lại của dòng.
  const S = [];
  const def = (modes, p, desc, fn) => S.push({ modes: modes.split(' '), p: p.split(' '), desc, fn });
  const EXEC = 'user priv', CFG = 'config config-if config-line';

  function cmdOutRun(dev, sub) { return C.exec(dev, sub, true); }

  // ===== EXEC =====
  def('user', 'en|able', 'Vào chế độ Privileged EXEC', (d) => {
    if (d.cfg.enSecret || d.cfg.enPass) { d.pending = { kind: 'enable', prompt: 'Password: ', mask: true, tries: 0 }; return ''; }
    d.mode = 'priv'; return '';
  });
  def('priv', 'disa|ble', 'Quay về User EXEC', d => { d.mode = 'user'; return ''; });
  def(EXEC, 'ex|it', 'Thoát phiên console', d => logout(d));
  def(EXEC, 'logo|ut', 'Thoát phiên console', d => logout(d));
  def('priv', 'conf|igure t|erminal', 'Vào Global Configuration', d => { d.mode = 'config'; return 'Enter configuration commands, one per line.  End with CNTL/Z.'; });
  def('priv', 'conf|igure', 'Vào Global Configuration (hỏi nguồn)', d => { d.pending = { kind: 'conf', prompt: 'Configuring from terminal, memory, or network [terminal]? ' }; return ''; });
  def(EXEC, 'sh|ow ip int|erface br|ief', 'Tóm tắt interface và IP', d => showIpIntBr(d));
  def(EXEC, 'sh|ow ipv6 int|erface br|ief', 'Tóm tắt interface IPv6', d => showV6IntBr(d));
  def(EXEC, 'sh|ow ip ro|ute', 'Bảng định tuyến IPv4', d => showIpRoute(d));
  def(EXEC, 'sh|ow ipv6 ro|ute', 'Bảng định tuyến IPv6', d => showV6Route(d));
  def('priv', 'sh|ow run|ning-config', 'Xem cấu hình đang chạy (RAM)', d => 'Building configuration...\n\n' + runText(d, d.cfg, true));
  def('priv', 'sh|ow star|tup-config', 'Xem cấu hình đã lưu (NVRAM)', d => d.startup ? 'Using ' + runText(d, d.startup).length + ' bytes\n' + runText(d, d.startup) : 'startup-config is not present');
  def(EXEC, 'sh|ow ver|sion', 'Thông tin thiết bị', d => `Cisco IOS Software, ${d.m.label}, ${d.m.ver} (MÔ PHỎNG HỌC TẬP – không phải IOS thật)\n${d.cfg.hostname} uptime is 1 hour, 5 minutes\nConfiguration register is 0x2102`);
  def(EXEC, 'sh|ow hist|ory', 'Các lệnh vừa gõ', d => d.history.slice(-(d.cfg.lines.con.hist || 10)).map(x => '  ' + x).join('\n'));
  def(EXEC, 'sh|ow vl|an br|ief', 'Danh sách VLAN (switch)', d => d.type !== 'switch' ? null : 'VLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------\n1    default                          active    Fa0/1, Fa0/2, Fa0/3, Fa0/4 ... Fa0/24, Gig0/1, Gig0/2');
  def(EXEC, 'pi|ng <w>', 'Kiểm tra kết nối', (d, a) => C.ping(d, a[0]));
  def(EXEC, 'tr|aceroute <w>', 'Dò đường đi', (d, a) => C.trace(d, a[0]));
  def('priv', 'cop|y run|ning-config star|tup-config', 'Lưu cấu hình vào NVRAM', d => { d.pending = { kind: 'copy', prompt: 'Destination filename [startup-config]? ' }; return ''; });
  def('priv', 'wr|ite mem|ory', 'Lưu cấu hình (cách viết cũ)', d => save(d));
  def('priv', 'wr|ite', 'Lưu cấu hình (cách viết cũ)', d => save(d));
  def('priv', 'era|se star|tup-config', 'Xoá cấu hình đã lưu', d => { d.pending = { kind: 'erase', prompt: 'Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]' }; return ''; });
  def('priv', 'rel|oad', 'Khởi động lại thiết bị', d => { d.pending = { kind: 'reload', prompt: (d.isDirty() ? 'System configuration has been modified. Save? [yes/no]: ' : 'Proceed with reload? [confirm]') , dirty: d.isDirty() }; return ''; });

  // ===== GLOBAL CONFIG =====
  def('config', 'hostn|ame <w>', 'Đặt tên thiết bị', (d, a) => { d.cfg.hostname = a[0]; return ''; });
  def('config', 'ban|ner motd <rest>', 'Thông điệp hiển thị khi đăng nhập', (d, a) => {
    const r = a[0]; const delim = r[0]; const end = r.indexOf(delim, 1);
    if (end < 0) { d.pending = { kind: 'banner', prompt: '', delim, buf: r.slice(1) }; return `Enter TEXT message.  End with the character '${delim}'.`; }
    d.cfg.banner = r.slice(1, end); return '';
  });
  def('config', 'no ban|ner motd', 'Xoá banner', d => { d.cfg.banner = null; return ''; });
  // banner login (bài Indigor): bộ mô phỏng lưu chung với banner motd để hiển thị khi đăng nhập
  def('config', 'ban|ner log|in <rest>', 'Banner hiển thị trước lời nhắc đăng nhập', (d, a) => {
    const r = a[0]; const delim = r[0]; const end = r.indexOf(delim, 1);
    if (end < 0) { d.pending = { kind: 'banner', prompt: '', delim, buf: r.slice(1) }; return `Enter TEXT message.  End with the character '${delim}'.`; }
    d.cfg.banner = r.slice(1, end); return '';
  });
  def('config', 'en|able sec|ret <rest>', 'Mật khẩu vào Privileged mode (mã hoá MD5)', (d, a) => { d.cfg.enSecret = a[0].replace(/^[05]\s+/, ''); return ''; });
  def('config', 'en|able pas|sword <rest>', 'Mật khẩu vào Privileged mode (dạng rõ)', (d, a) => {
    d.cfg.enPass = a[0].replace(/^[07]\s+/, '');
    if (d.cfg.enSecret && d.cfg.enSecret === d.cfg.enPass) return 'The enable password you have chosen is the same as your enable secret.\nThis is not recommended.  Re-enter the enable password.';
    return '';
  });
  def('config', 'no en|able sec|ret', 'Xoá enable secret', d => { d.cfg.enSecret = null; return ''; });
  def('config', 'no en|able pas|sword', 'Xoá enable password', d => { d.cfg.enPass = null; return ''; });
  def('config', 'serv|ice password-e|ncryption', 'Mã hoá mọi mật khẩu dạng rõ (type 7)', d => { d.cfg.encrypt = true; return ''; });
  def('config', 'no serv|ice password-e|ncryption', 'Tắt mã hoá mật khẩu', d => { d.cfg.encrypt = false; return ''; });
  def('config', 'int|erface <if>', 'Vào cấu hình một cổng', (d, a) => enterIf(d, a[0]));
  def('config', 'li|ne con|sole <w>', 'Cấu hình cổng console', (d, a) => { if (a[0] !== '0') return null; d.mode = 'config-line'; d.curLine = { con: true }; return ''; });
  def('config', 'li|ne vty <w> <w>', 'Cấu hình đường Telnet/SSH', (d, a) => {
    const f = +a[0], t = +a[1]; if (!(f >= 0 && t <= 15 && f <= t)) return '% Invalid input detected at \'^\' marker.';
    d.mode = 'config-line'; d.curLine = { vty: [f, t] }; return '';
  });
  def('config', 'li|ne vty <w>', 'Cấu hình một đường vty', (d, a) => { const f = +a[0]; if (!(f >= 0 && f <= 15)) return null; d.mode = 'config-line'; d.curLine = { vty: [f, f] }; return ''; });
  def('config', 'ip ro|ute <w> <w> <rest>', 'Thêm tuyến tĩnh', (d, a) => addRoute(d, a));
  def('config', 'no ip ro|ute <w> <w> <rest>', 'Xoá tuyến tĩnh', (d, a) => { const before = d.cfg.routes.length; d.cfg.routes = d.cfg.routes.filter(r => !(r.net === a[0] && r.mask === a[1] && (r.nh || r.ifc) === normHop(d, a[2]))); return before === d.cfg.routes.length ? '%No matching route to delete' : ''; });
  def('config', 'ipv6 uni|cast-routing', 'Bật định tuyến IPv6', d => { d.cfg.v6routing = true; return ''; });
  def('config', 'no ipv6 uni|cast-routing', 'Tắt định tuyến IPv6', d => { d.cfg.v6routing = false; return ''; });
  def('config', 'ipv6 ro|ute <w> <rest>', 'Thêm tuyến tĩnh IPv6', (d, a) => addRoute6(d, a));
  def('config', 'ip default-g|ateway <w>', 'Gateway cho switch lớp 2', (d, a) => {
    if (d.type !== 'switch') return null;
    if (N.parseIP(a[0]) === null) return '% Invalid input detected at \'^\' marker.';
    d.cfg.defGw = a[0]; return '';
  });
  def('config', 'no ip default-g|ateway', 'Xoá gateway của switch', d => { d.cfg.defGw = null; return ''; });
  def('config', 'no ip domain-l|ookup', 'Tắt tra cứu DNS khi gõ sai lệnh', d => { d.cfg.domainLookup = false; return ''; });
  def('config', 'ip domain-l|ookup', 'Bật tra cứu DNS', d => { d.cfg.domainLookup = true; return ''; });
  def('config', 'ex|it', 'Về Privileged EXEC', d => { d.mode = 'priv'; return ''; });
  def(CFG, 'end', 'Về thẳng Privileged EXEC', d => { leaveSub(d); d.mode = 'priv'; return ''; });
  def(CFG, 'do <rest>', 'Chạy lệnh EXEC ngay trong chế độ cấu hình', (d, a) => {
    const save = d.mode; d.mode = 'priv'; const r = C.exec(d, a[0], true); if (d.mode === 'priv') d.mode = save; return r.out;
  });

  // ===== INTERFACE =====
  def('config-if', 'ip add|ress <w> <w>', 'Gán địa chỉ IPv4 cho cổng', (d, a) => setIp(d, a[0], a[1]));
  def('config-if', 'ip add|ress dhcp', 'Xin IP từ DHCP', d => { return 'Lưu ý mô phỏng: lệnh hợp lệ trên IOS nhưng bài lab này không có DHCP server.'; });
  def('config-if', 'no ip add|ress', 'Xoá IPv4 của cổng', d => { const i = d.cfg.ifs[d.curIf]; i.ip = null; i.mask = null; return ''; });
  def('config-if', 'ipv6 add|ress <w> link-l|ocal', 'Đặt địa chỉ Link-Local', (d, a) => {
    const p = N.parse6(a[0]); if (!p || p.plen !== null) return '% Invalid input detected at \'^\' marker.';
    if (N.type6(p.g).t.indexOf('Link-Local') < 0) return '% Invalid link-local address';
    d.cfg.ifs[d.curIf].ll = N.compress6(p.g).toUpperCase(); return '';
  });
  def('config-if', 'ipv6 add|ress <w>', 'Gán địa chỉ IPv6/prefix', (d, a) => {
    const p = N.parse6(a[0]); if (!p) return '% Invalid input detected at \'^\' marker.';
    if (p.plen === null) return '% Incomplete command.';
    const s = N.compress6(p.g).toUpperCase() + '/' + p.plen; const i = d.cfg.ifs[d.curIf];
    if (!i.v6.includes(s)) i.v6.push(s); return '';
  });
  def('config-if', 'no ipv6 add|ress', 'Xoá IPv6', d => { const i = d.cfg.ifs[d.curIf]; i.v6 = []; i.ll = null; return ''; });
  def('config-if', 'ipv6 en|able', 'Bật IPv6 (tự tạo link-local)', d => { d.cfg.ifs[d.curIf].v6en = true; return ''; });
  def('config-if', 'desc|ription <rest>', 'Ghi chú mô tả cổng', (d, a) => { d.cfg.ifs[d.curIf].desc = a[0]; return ''; });
  def('config-if', 'no desc|ription', 'Xoá mô tả', d => { d.cfg.ifs[d.curIf].desc = ''; return ''; });
  def('config-if', 'sh|utdown', 'Tắt cổng', d => { const i = d.cfg.ifs[d.curIf]; if (!i.shut) { i.shut = true; return ifMsg(d, d.curIf, false); } return ''; });
  def('config-if', 'no sh|utdown', 'Bật cổng', d => { const i = d.cfg.ifs[d.curIf]; if (i.shut) { i.shut = false; return ifMsg(d, d.curIf, true); } return ''; });
  def('config-if', 'cl|ock rate <w>', 'Tốc độ xung nhịp (đầu DCE của cáp Serial)', (d, a) => {
    if (!/^Serial/.test(d.curIf)) return null;
    if (!d.dce.includes(d.curIf)) return 'This command applies only to DCE interfaces';
    const ok = ['1200', '2400', '4800', '9600', '19200', '38400', '56000', '64000', '72000', '125000', '128000', '148000', '250000', '500000', '800000', '1000000', '1300000', '2000000', '4000000'];
    if (!ok.includes(a[0])) return '% Invalid input detected at \'^\' marker.';
    d.cfg.ifs[d.curIf].clock = a[0]; return '';
  });
  def('config-if', 'int|erface <if>', 'Chuyển sang cổng khác', (d, a) => { leaveSub(d); return enterIf(d, a[0]); });
  def('config-if', 'ex|it', 'Về Global Configuration', d => { leaveSub(d); d.mode = 'config'; d.curIf = null; return ''; });
  def('config-if', 'sw|itchport mo|de acc|ess', 'Đặt cổng ở chế độ access', d => d.type === 'switch' && d.curIf !== 'Vlan1' ? '' : null);

  // ===== LINE =====
  def('config-line', 'pas|sword <rest>', 'Đặt mật khẩu cho line', (d, a) => { eachLine(d, l => { l.pass = a[0].replace(/^[07]\s+/, ''); }); return ''; });
  def('config-line', 'no pas|sword', 'Xoá mật khẩu line', d => { eachLine(d, l => { l.pass = null; }); return ''; });
  def('config-line', 'log|in', 'Yêu cầu nhập mật khẩu khi truy cập line', d => {
    let warn = false; eachLine(d, l => { l.login = true; if (!l.pass) warn = true; });
    return warn ? '% Login disabled on line, until \'password\' is set' : '';
  });
  def('config-line', 'no log|in', 'Bỏ yêu cầu mật khẩu', d => { eachLine(d, l => { l.login = false; }); return ''; });
  def('config-line', 'logg|ing s|ynchronous', 'Không để log chen ngang dòng lệnh đang gõ', d => { eachLine(d, l => { l.sync = true; }); return ''; });
  def('config-line', 'his|tory si|ze <w>', 'Số lệnh lưu trong lịch sử', (d, a) => { const n = +a[0]; if (!(n >= 0 && n <= 256)) return '% Invalid input detected at \'^\' marker.'; eachLine(d, l => { l.hist = n; }); return ''; });
  def('config-line', 'exec-t|imeout <w> <w?>', 'Thời gian tự thoát khi không thao tác (phút giây)', (d, a) => { const m = +a[0], s = a[1] === undefined ? 0 : +a[1]; if (!(m >= 0 && m <= 35791 && s >= 0 && s <= 2147483)) return '% Invalid input detected at \'^\' marker.'; eachLine(d, l => { l.to = m + ' ' + s; }); return ''; });
  def('config-line', 'tr|ansport in|put <rest>', 'Giao thức được phép truy cập vty', d => '');
  def('config-line', 'ex|it', 'Về Global Configuration', d => { leaveSub(d); d.mode = 'config'; d.curLine = null; return ''; });
  def('config-line', 'li|ne con|sole <w>', 'Chuyển sang line console', (d, a) => { leaveSub(d); d.curLine = { con: true }; return ''; });
  def('config-line', 'li|ne vty <w> <w>', 'Chuyển sang line vty', (d, a) => { leaveSub(d); d.curLine = { vty: [+a[0], +a[1]] }; return ''; });
  def('config-line', 'int|erface <if>', 'Chuyển sang interface', (d, a) => { leaveSub(d); d.curLine = null; return enterIf(d, a[0]); });

  C.specs = S;

  /* ---------- Hàm hỗ trợ lệnh ---------- */
  function eachLine(d, fn) {
    const L = d.curLine; if (!L) return;
    if (L.con) fn(d.cfg.lines.con); else for (let i = L.vty[0]; i <= L.vty[1]; i++) fn(d.cfg.lines.vty[i]);
  }
  function enterIf(d, txt) {
    const r = C.parseIf(d, txt);
    if (!r) return '% Invalid input detected at \'^\' marker.';
    if (r.bad) { d.lastCoach = `Thiết bị ${d.m.label} không có cổng "${r.bad}". Các cổng có trên thiết bị: ${listIfs(d)}.`; return '% Invalid input detected at \'^\' marker.'; }
    d.mode = 'config-if'; d.curIf = r; d.curLine = null;
    return '';
  }
  function listIfs(d) { return d.m.type === 'switch' ? 'FastEthernet0/1 – 0/24, GigabitEthernet0/1 – 0/2, Vlan1' : d.m.ifs.join(', '); }
  /* Huấn luyện viên: phát hiện lỗi hay gặp khi rời một chế độ con */
  function leaveSub(d) {
    if (d.mode === 'config-if' && d.curIf) {
      const i = d.cfg.ifs[d.curIf];
      if ((i.ip || i.v6.length) && i.shut) d.lastCoach = `Bạn đã đặt địa chỉ cho ${d.curIf} nhưng cổng vẫn đang TẮT (shutdown). Trên Router, mọi cổng mặc định bị tắt; trên Switch, interface Vlan1 cũng mặc định tắt. Hãy quay lại cổng đó và gõ "no shutdown".`;
    }
    if (d.mode === 'config-line' && d.curLine) {
      let miss = false; eachLine(d, l => { if (l.pass && !l.login) miss = true; });
      if (miss) d.lastCoach = 'Line này đã có password nhưng CHƯA có lệnh "login" → thiết bị sẽ không hỏi mật khẩu khi đăng nhập (với vty: Telnet báo "Password required, but none set" hoặc không kiểm tra). Gõ "login" trong line.';
    }
  }
  function ifMsg(d, n, up) {
    const linked = C.linkUp ? C.linkUp(d, n) : false;
    if (!up) return `%LINK-5-CHANGED: Interface ${n}, changed state to administratively down` + (linked ? `\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to down` : '');
    if (n === 'Vlan1') return `%LINK-5-CHANGED: Interface Vlan1, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface Vlan1, changed state to up`;
    return linked ? `%LINK-5-CHANGED: Interface ${n}, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to up` : `%LINK-5-CHANGED: Interface ${n}, changed state to down`;
  }
  function setIp(d, ip, mask) {
    if (d.type === 'switch' && d.curIf !== 'Vlan1') {
      d.lastCoach = 'Switch 2960 là switch LỚP 2: các cổng FastEthernet/GigabitEthernet không mang IP. IP quản trị của switch được đặt trên "interface vlan 1".';
      return '% Invalid input detected at \'^\' marker.';
    }
    const ipn = N.parseIP(ip), p = N.prefixFromMask(mask);
    if (ipn === null) return '% Invalid input detected at \'^\' marker.';
    if (N.parseIP(mask) === null) { d.lastCoach = `"${mask}" không phải subnet mask dạng thập phân. Cisco IOS không nhận dạng /24 trong lệnh ip address – phải gõ đầy đủ, ví dụ 255.255.255.0.`; return '% Invalid input detected at \'^\' marker.'; }
    if (p < 0 || p > 30) { d.lastCoach = `Subnet mask ${mask} không hợp lệ: mask phải là dãy bit 1 liên tục rồi đến bit 0 (vd 255.255.255.192), và không dùng /31, /32 cho cổng thông thường.`; return `% Inconsistent address and mask`; }
    const s = N.subnet(ipn, p);
    if (ipn === s.net || ipn === s.bc) { d.lastCoach = `${ip} là địa chỉ ${ipn === s.net ? 'NETWORK ID' : 'BROADCAST'} của mạng ${s.netS}/${p}, không gán được cho thiết bị. Dải dùng được: ${s.firstS} – ${s.lastS}.`; return `Bad mask /${p} for address ${ip}`; }
    for (const [n, o] of Object.entries(d.cfg.ifs)) {
      if (n === d.curIf || !o.ip) continue;
      const p2 = N.prefixFromMask(o.mask);
      const pmin = Math.min(p, p2);
      if (N.inNet(ipn, N.parseIP(o.ip), pmin)) { d.lastCoach = `Mạng của ${ip}/${p} trùng (chồng lấn) với mạng đã gán trên ${n} (${o.ip}/${p2}). Mỗi cổng của router phải thuộc một mạng KHÁC nhau. Kiểm tra lại bạn có đang đứng nhầm cổng không.`; return `% ${s.netS} overlaps with ${n}`; }
    }
    const i = d.cfg.ifs[d.curIf]; i.ip = ip; i.mask = mask; return '';
  }
  function normHop(d, t) {
    t = t.trim();
    if (N.parseIP(t) !== null) return t;
    const r = C.parseIf(d, t); return r && !r.bad ? r : null;
  }
  function addRoute(d, a) {
    const net = N.parseIP(a[0]), p = N.prefixFromMask(a[1]);
    if (net === null || p < 0) return '% Invalid input detected at \'^\' marker.';
    if (((net & N.maskInt(p)) >>> 0) !== net) { d.lastCoach = `Địa chỉ đích ${a[0]} không phải Network ID với mask ${a[1]} (Network ID đúng: ${N.ip((net & N.maskInt(p)) >>> 0)}). IOS sẽ báo lỗi – hãy dùng địa chỉ mạng.`; return '%Inconsistent address and mask'; }
    const hop = normHop(d, a[2].split(/\s+/)[0]);
    if (!hop) return '% Invalid input detected at \'^\' marker.';
    const isIp = N.parseIP(hop) !== null;
    const r = { net: a[0], mask: a[1], nh: isIp ? hop : null, ifc: isIp ? null : hop };
    if (!d.cfg.routes.some(x => x.net === r.net && x.mask === r.mask && x.nh === r.nh && x.ifc === r.ifc)) d.cfg.routes.push(r);
    if (isIp && Object.values(d.cfg.ifs).some(o => o.ip === hop)) d.lastCoach = `Next-hop ${hop} đang là IP của CHÍNH router này. Next-hop phải là IP cổng của router LÁNG GIỀNG (đầu bên kia đường nối).`;
    return '';
  }
  function addRoute6(d, a) {
    const p = N.parse6(a[0]); if (!p || p.plen === null) return '% Invalid input detected at \'^\' marker.';
    const hopT = a[1].split(/\s+/)[0];
    const h6 = N.parse6(hopT); let r;
    if (h6 && h6.plen === null) r = { pfx: N.compress6(p.g).toUpperCase() + '/' + p.plen, nh: N.compress6(h6.g).toUpperCase(), ifc: null };
    else { const i = C.parseIf(d, hopT); if (!i || i.bad) return '% Invalid input detected at \'^\' marker.'; r = { pfx: N.compress6(p.g).toUpperCase() + '/' + p.plen, nh: null, ifc: i }; }
    d.cfg.routes6.push(r); return '';
  }
  function save(d) { d.startup = clone(d.cfg); d.log('save'); return 'Building configuration...\n[OK]'; }
  function logout(d) {
    leaveSub(d); d.mode = 'user';
    d.pending = { kind: 'return', prompt: '' };
    return `\n${d.cfg.hostname} con0 is now available\n\n\n\n\n\nPress RETURN to get started.`;
  }

  /* ---------- Hiển thị ---------- */
  function pw(d, p, cfg) { return cfg.encrypt ? '7 ' + C.type7(p) : p; }
  function runText(d, cfg, live) {
    const L = [];
    L.push(`Current configuration : ${900 + JSON.stringify(cfg).length % 700} bytes`, '!', 'version ' + (d.type === 'switch' ? '15.0' : d.model === '1841' ? '12.4' : '16.9'));
    L.push('no service timestamps log datetime msec', 'no service timestamps debug datetime msec');
    L.push(cfg.encrypt ? 'service password-encryption' : 'no service password-encryption', '!', 'hostname ' + cfg.hostname, '!');
    if (cfg.enSecret) L.push('enable secret 5 ' + C.type5(cfg.enSecret));
    if (cfg.enPass) L.push('enable password ' + pw(d, cfg.enPass, cfg));
    if (cfg.enSecret || cfg.enPass) L.push('!');
    if (!cfg.domainLookup) L.push('no ip domain-lookup', '!');
    if (cfg.v6routing) L.push('ipv6 unicast-routing', '!');
    if (d.type === 'switch') L.push('spanning-tree mode pvst', '!');
    for (const [n, o] of Object.entries(cfg.ifs)) {
      L.push('interface ' + n);
      if (o.desc) L.push(' description ' + o.desc);
      if (d.type === 'router' || n === 'Vlan1') { if (o.ip) L.push(` ip address ${o.ip} ${o.mask}`); else L.push(' no ip address'); }
      if (o.ll) L.push(` ipv6 address ${o.ll} link-local`);
      o.v6.forEach(v => L.push(' ipv6 address ' + v));
      if (o.clock) L.push(' clock rate ' + o.clock);
      if (o.shut) L.push(' shutdown');
      L.push('!');
    }
    if (cfg.defGw) L.push('ip default-gateway ' + cfg.defGw, '!');
    if (d.type === 'router') L.push('ip classless');
    cfg.routes.forEach(r => L.push(`ip route ${r.net} ${r.mask} ${r.nh || r.ifc}`));
    cfg.routes6.forEach(r => L.push(`ipv6 route ${r.pfx} ${r.nh || r.ifc}`));
    L.push('!');
    if (cfg.banner !== null) L.push('banner motd ^C' + cfg.banner + '^C', '!');
    const lineBlock = (title, l) => { L.push(title); if (l.to) L.push(' exec-timeout ' + l.to); if (l.pass) L.push(' password ' + pw(d, l.pass, cfg)); if (l.sync) L.push(' logging synchronous'); if (l.hist !== null) L.push(' history size ' + l.hist); if (l.login) L.push(' login'); L.push('!'); };
    lineBlock('line con 0', cfg.lines.con);
    // gom nhóm vty có cùng cấu hình
    const v = cfg.lines.vty; let i = 0;
    while (i < 16) { let j = i; while (j + 1 < 16 && JSON.stringify(v[j + 1]) === JSON.stringify(v[i]) && !(j + 1 === 5 && i < 5)) j++; lineBlock(`line vty ${i} ${j}`, v[i]); i = j + 1; }
    L.push('end');
    return L.join('\n');
  }
  C.runText = runText;

  /* ---------- Topology & mô phỏng chuyển gói ---------- */
  // net: {devices:{id:Device}, pcs:{id:{ip,mask,gw,v6,v6gw}}, segs:[[ 'R1:Gig..', 'PC1' ]]}
  const hh = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) & 0xFFFF; return h || 1; };
  C.Net = function (devices, pcs, segs) { this.devices = devices; this.pcs = pcs; this.segs = segs; Object.values(devices).forEach(d => { d.net = this; }); };
  const NetP = C.Net.prototype;
  NetP.segOf = function (ref) { return this.segs.findIndex(s => s.includes(ref)); };
  C.linkUp = function (d, ifn) {
    const net = d.net; if (!net) return false;
    const ref = d.id + ':' + ifn; const si = net.segOf(ref);
    if (si < 0) return d.type === 'switch' && ifn === 'Vlan1';
    return net.segs[si].some(m => m !== ref && net.memberLink(m));
  };
  NetP.memberLink = function (m) {
    if (this.pcs[m]) return true;
    const [id, ifn] = m.split(':'); const d = this.devices[id];
    if (!d) return false;
    if (d.type === 'switch') return true;
    return !d.cfg.ifs[ifn].shut;
  };
  NetP.ifStatus = function (d, ifn) {
    const o = d.cfg.ifs[ifn];
    if (o.shut) return ['administratively down', 'down'];
    if (d.type === 'switch' && ifn !== 'Vlan1') return (d.upPorts || []).includes(ifn) ? ['up', 'up'] : ['down', 'down'];
    if (d.type === 'switch') return ['up', 'up'];
    return C.linkUp(d, ifn) ? ['up', 'up'] : ['down', 'down'];
  };
  /* Các địa chỉ L3 của một node */
  NetP.l3 = function (ref) {
    const out = [];
    if (this.pcs[ref]) {
      const p = this.pcs[ref]; const si = this.segOf(ref);
      if (p.ip && p.mask && N.prefixFromMask(p.mask) >= 0) out.push({ f: 4, a: N.addr(p.ip), plen: N.prefixFromMask(p.mask), seg: si, ifn: 'NIC', up: true });
      if (p.v6) { const q = N.parse6(p.v6); if (q) out.push({ f: 6, a: { f: 6, v: N.big6(q.g) }, plen: q.plen || 64, seg: si, ifn: 'NIC', up: true }); }
      out.push({ f: 6, a: N.addr(p.ll || 'fe80::' + hh(ref).toString(16)), plen: 64, seg: si, ifn: 'NIC', up: true, ll: true });
      return out;
    }
    const d = this.devices[ref]; if (!d) return out;
    for (const [n, o] of Object.entries(d.cfg.ifs)) {
      if (d.type === 'switch' && n !== 'Vlan1') continue;
      let si = this.segOf(d.id + ':' + n);
      const up = this.ifStatus(d, n)[1] === 'up';
      if (o.ip) out.push({ f: 4, a: N.addr(o.ip), plen: N.prefixFromMask(o.mask), seg: si, ifn: n, up });
      o.v6.forEach(v => { const q = N.parse6(v); out.push({ f: 6, a: { f: 6, v: N.big6(q.g) }, plen: q.plen, seg: si, ifn: n, up }); });
      if (o.ll || o.v6.length || o.v6en) out.push({ f: 6, a: N.addr(o.ll || ('fe80::2d0:ff:fe00:' + hh(d.id + n).toString(16))), plen: 64, seg: si, ifn: n, up, ll: true });
    }
    return out;
  };
  NetP.owner = function (addr) {
    for (const r of [...Object.keys(this.devices), ...Object.keys(this.pcs)]) {
      const x = this.l3(r).find(l => l.a.f === addr.f && l.a.v === addr.v);
      if (x) return { ref: r, l: x };
    }
    return null;
  };
  NetP.isRouter = function (ref) { const d = this.devices[ref]; return d && d.type === 'router'; };
  /* Định tuyến một gói từ node ref tới dst. Trả về {ok, hops, reason, src} */
  NetP.send = function (ref, dst, ttl, hops) {
    hops = hops || []; ttl = ttl === undefined ? 12 : ttl;
    const ls = this.l3(ref);
    if (ls.some(l => l.up && l.a.f === dst.f && l.a.v === dst.v)) return { ok: true, hops };
    if (ttl <= 0) return { ok: false, hops, reason: 'Vòng lặp định tuyến (TTL hết hạn).' };
    const name = this.devices[ref] ? this.devices[ref].cfg.hostname : ref;
    const isLL = dst.f === 6 && N.addrIn(dst, N.addr('fe80::'), 10);
    // 1) mạng kết nối trực tiếp
    let best = null;
    for (const l of ls) {
      if (!l.up || l.a.f !== dst.f || l.seg < 0) continue;
      if (isLL ? l.ll : (!l.ll && N.addrIn(dst, l.a, l.plen))) if (!best || l.plen > best.plen) best = { kind: 'C', l, plen: l.plen, nh: dst };
    }
    // 2) tuyến tĩnh / gateway
    const d = this.devices[ref];
    const cands = [];
    if (d && d.type === 'router') {
      if (dst.f === 4) d.cfg.routes.forEach(r => { const p = N.prefixFromMask(r.mask); if (N.addrIn(dst, N.addr(r.net), p)) cands.push({ plen: p, nh: r.nh ? N.addr(r.nh) : null, ifc: r.ifc, txt: `ip route ${r.net} ${r.mask} ${r.nh || r.ifc}` }); });
      else d.cfg.routes6.forEach(r => { const [pf, pl] = r.pfx.split('/'); if (N.addrIn(dst, N.addr(pf), +pl)) cands.push({ plen: +pl, nh: r.nh ? N.addr(r.nh) : null, ifc: r.ifc, txt: `ipv6 route ${r.pfx} ${r.nh || r.ifc}` }); });
    } else if (d && d.type === 'switch' && dst.f === 4 && d.cfg.defGw) cands.push({ plen: 0, nh: N.addr(d.cfg.defGw), txt: 'ip default-gateway ' + d.cfg.defGw });
    else if (this.pcs[ref]) {
      const p = this.pcs[ref];
      if (dst.f === 4 && p.gw && N.parseIP(p.gw) !== null) cands.push({ plen: 0, nh: N.addr(p.gw), txt: 'Default Gateway ' + p.gw });
      if (dst.f === 6 && p.v6gw && N.parse6(p.v6gw)) cands.push({ plen: 0, nh: N.addr(p.v6gw), txt: 'IPv6 Gateway ' + p.v6gw });
    }
    cands.sort((a, b) => b.plen - a.plen);
    if (cands[0] && (!best || cands[0].plen > best.plen)) {
      const c = cands[0];
      if (c.nh) {
        const isNhLL = c.nh.f === 6 && N.addrIn(c.nh, N.addr('fe80::'), 10);
        const out = ls.filter(l => l.up && l.seg >= 0 && l.a.f === c.nh.f && (isNhLL ? l.ll : !l.ll && N.addrIn(c.nh, l.a, l.plen))).sort((a, b) => b.plen - a.plen)[0];
        if (!out) {
          if (this.pcs[ref]) return { ok: false, hops, reason: `${ref}: Default Gateway ${this.fmt(c.nh)} KHÔNG cùng mạng với địa chỉ IP của máy (hoặc sai subnet mask) → máy không gửi được gói ra ngoài.` };
          return { ok: false, hops, reason: `${name}: next-hop ${this.fmt(c.nh)} (từ "${c.txt}") không thuộc mạng nào đang UP trên router → tuyến không dùng được.` };
        }
        best = { kind: 'S', l: out, nh: c.nh, txt: c.txt };
      } else {
        const ifn = c.ifc; const out = ls.find(l => l.ifn === ifn && l.up && l.a.f === dst.f);
        if (!out) return { ok: false, hops, reason: `${name}: cổng ra ${ifn} của tuyến tĩnh đang down hoặc chưa có địa chỉ.` };
        best = { kind: 'SI', l: out, nh: null, txt: c.txt };
      }
    }
    if (!best) {
      if (this.pcs[ref]) return { ok: false, hops, reason: `${ref}: đích ${this.fmt(dst)} khác mạng nhưng máy chưa có Default Gateway${dst.f === 6 ? ' IPv6' : ''}.` };
      if (d && d.type === 'switch') return { ok: false, hops, reason: `${name}: switch chưa có "ip default-gateway" (hoặc Vlan1 chưa có IP/đang shutdown) nên không trả lời được ra khác mạng.` };
      if (dst.f === 6 && d && !ls.some(l => l.f === 6 && l.up)) return { ok: false, hops, reason: `${name}: chưa có địa chỉ IPv6 nào đang hoạt động.` };
      return { ok: false, hops, reason: `${name}: không có tuyến tới ${this.fmt(dst)} trong bảng định tuyến (thiếu ip route / default route). Gói bị huỷ.` };
    }
    // 3) giao gói trên segment
    const seg = this.segs[best.l.seg];
    let next = null;
    for (const m of seg) {
      const r = this.pcs[m] ? m : m.split(':')[0];
      if (r === ref) continue;
      const ml = this.l3(r).filter(l => l.seg === best.l.seg && l.up);
      if (best.nh) { const x = ml.find(l => l.a.f === best.nh.f && l.a.v === best.nh.v); if (x) { next = { r, l: x }; break; } }
      else if (this.isRouter(r) && ml.some(l => l.f === dst.f)) { next = { r, l: ml.find(l => l.f === dst.f) }; break; }
    }
    if (!next) {
      const who = this.owner(best.nh || dst);
      let why = `${name}: không thiết bị nào trên đoạn mạng của cổng ${best.l.ifn} trả lời cho ${this.fmt(best.nh || dst)}`;
      if (who && who.l && !who.l.up) why += ` – cổng ${who.l.ifn} của ${this.label(who.ref)} đang DOWN (quên "no shutdown"?).`;
      else if (who) why += ` – địa chỉ này nằm ở ${this.label(who.ref)} nhưng không cùng đoạn mạng vật lý.`;
      else why += ' – không tồn tại thiết bị mang địa chỉ này (sai IP hoặc chưa cấu hình).';
      return { ok: false, hops, reason: why };
    }
    hops.push({ ref: next.r, addr: next.l.a });
    if (next.l.a.v === dst.v && next.l.a.f === dst.f) return { ok: true, hops };
    if (this.l3(next.r).some(l => l.up && l.a.f === dst.f && l.a.v === dst.v)) return { ok: true, hops };
    if (!this.isRouter(next.r)) return { ok: false, hops, reason: `${this.label(next.r)} không phải router nên không chuyển tiếp gói tới ${this.fmt(dst)}.` };
    if (dst.f === 6 && !this.devices[next.r].cfg.v6routing) return { ok: false, hops, reason: `${this.label(next.r)} chưa bật "ipv6 unicast-routing" nên không chuyển tiếp gói IPv6.` };
    return this.send(next.r, dst, ttl - 1, hops);
  };
  NetP.label = function (r) { return this.devices[r] ? this.devices[r].cfg.hostname : r; };
  NetP.fmt = a => a.f === 4 ? N.ip(Number(a.v)) : N.compress6(N.groups6(a.v)).toUpperCase();
  /* Ping đầy đủ: chiều đi + chiều về */
  NetP.ping = function (ref, dstTxt) {
    const dst = N.addr(dstTxt);
    if (!dst) return { ok: false, bad: true };
    const go = this.send(ref, dst);
    if (!go.ok) return { ok: false, reason: go.reason };
    // chọn địa chỉ nguồn = cổng ra
    const tgt = go.hops.length ? go.hops[go.hops.length - 1].ref : ref;
    if (tgt === ref) return { ok: true, hops: [] };
    const srcs = this.l3(ref).filter(l => l.up && l.a.f === dst.f && (!l.ll || (dst.f === 6 && N.addrIn(dst, N.addr('fe80::'), 10))));
    const firstHopSeg = (() => { const h = go.hops[0]; const x = this.l3(h.ref).find(l => l.a.v === h.addr.v); return x ? x.seg : -1; })();
    const src = srcs.find(l => l.seg === firstHopSeg) || srcs[0];
    if (!src) return { ok: false, reason: 'Thiết bị nguồn không có địa chỉ phù hợp.' };
    const back = this.send(tgt, src.a);
    if (!back.ok) return { ok: false, reason: 'Gói đã tới đích nhưng gói TRẢ LỜI không quay về được: ' + back.reason, oneway: true };
    return { ok: true, hops: go.hops };
  };

  C.ping = function (d, t) {
    if (!d.net) return 'Lưu ý: chế độ luyện tự do không có sơ đồ mạng – ping chỉ thành công tới IP của chính thiết bị.';
    const r = d.net.ping(d.id, t);
    if (r.bad) { return d.cfg.domainLookup ? `Translating "${t}"...domain server (255.255.255.255)\n% Unrecognized host or address, or protocol not running.` : '% Unrecognized host or address, or protocol not running.'; }
    const isV6 = t.includes(':');
    let o = `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t}, timeout is 2 seconds:\n`;
    if (r.ok) {
      const k = t; const first = !d.arp[k]; d.arp[k] = 1;
      o += (first && !isV6 && r.hops.length ? '.!!!!' : '!!!!!') + `\nSuccess rate is ${first && !isV6 && r.hops.length ? '80 percent (4/5)' : '100 percent (5/5)'}, round-trip min/avg/max = 0/1/4 ms`;
      d.lastCoach = first && !isV6 && r.hops.length ? 'Dấu "." đầu tiên là bình thường: gói đầu bị mất trong lúc thiết bị hỏi ARP để tìm địa chỉ MAC. Ping lại sẽ được !!!!!.' : null;
    } else { o += '.....\nSuccess rate is 0 percent (0/5)'; d.lastCoach = 'Vì sao ping thất bại (giải thích của bộ mô phỏng): ' + r.reason; }
    return o;
  };
  C.trace = function (d, t) {
    if (!d.net) return '% Không có sơ đồ mạng.';
    const dst = N.addr(t); if (!dst) return '% Unrecognized host or address, or protocol not running.';
    const r = d.net.send(d.id, dst);
    let o = `Type escape sequence to abort.\nTracing the route to ${t}\n\n`;
    (r.hops || []).forEach((h, i) => { o += `  ${i + 1}   ${d.net.fmt(h.addr)}   1 msec    0 msec    1 msec\n`; });
    if (!r.ok) { const n = (r.hops || []).length; for (let i = n + 1; i <= n + 3; i++) o += `  ${i}   *    *    *\n`; d.lastCoach = r.reason; }
    return o.trimEnd();
  };

  function showIpIntBr(d) {
    const rows = ['Interface              IP-Address      OK? Method Status                Protocol'];
    for (const [n, o] of Object.entries(d.cfg.ifs)) {
      if (d.type === 'switch' && n !== 'Vlan1' && !(d.upPorts || []).includes(n)) continue;
      const st = d.net ? d.net.ifStatus(d, n) : (o.shut ? ['administratively down', 'down'] : ['down', 'down']);
      rows.push(n.padEnd(23) + (o.ip || 'unassigned').padEnd(16) + 'YES ' + (o.ip ? 'manual' : 'unset ').padEnd(7) + st[0].padEnd(22) + st[1]);
    }
    if (d.type === 'switch') rows.push('(mô phỏng: chỉ liệt kê các cổng đang dùng của switch)');
    return rows.join('\n');
  }
  function showV6IntBr(d) {
    const rows = [];
    for (const [n, o] of Object.entries(d.cfg.ifs)) {
      if (d.type === 'switch' && n !== 'Vlan1') continue;
      const st = d.net ? d.net.ifStatus(d, n) : (o.shut ? ['administratively down', 'down'] : ['down', 'down']);
      rows.push(`${n.padEnd(23)}[${st[0]}/${st[1]}]`);
      if (!o.ll && !o.v6.length && !o.v6en) rows.push('    unassigned');
      else { rows.push('    ' + (o.ll || 'FE80::2D0:FFFF:FE' + (n.length * 7).toString(16).toUpperCase() + ' (tự sinh EUI-64)')); o.v6.forEach(v => rows.push('    ' + v.split('/')[0])); }
    }
    return rows.join('\n');
  }
  function showIpRoute(d) {
    if (d.type === 'switch') return 'Default gateway is ' + (d.cfg.defGw || 'not set') + '\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty';
    const o = ['Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP', '       D - EIGRP, O - OSPF, * - candidate default, U - per-user static route', ''];
    const def = d.cfg.routes.find(r => r.net === '0.0.0.0' && r.mask === '0.0.0.0');
    o.push('Gateway of last resort is ' + (def ? `${def.nh || '0.0.0.0'} to network 0.0.0.0` : 'not set'), '');
    const lines = [];
    for (const [n, x] of Object.entries(d.cfg.ifs)) {
      if (!x.ip) continue;
      const up = d.net ? d.net.ifStatus(d, n)[1] === 'up' : !x.shut;
      if (!up) continue;
      const p = N.prefixFromMask(x.mask); const s = N.subnet(N.parseIP(x.ip), p);
      lines.push([s.net, `C    ${s.netS}/${p} is directly connected, ${n}`]);
      lines.push([N.parseIP(x.ip), `L    ${x.ip}/32 is directly connected, ${n}`]);
    }
    d.cfg.routes.forEach(r => {
      const p = N.prefixFromMask(r.mask);
      const star = p === 0 ? '*' : ' ';
      lines.push([N.parseIP(r.net), `S${star}   ${r.net}/${p} ${r.nh ? '[1/0] via ' + r.nh : 'is directly connected, ' + r.ifc}`]);
    });
    lines.sort((a, b) => a[0] - b[0]);
    if (!lines.length) o.push('(bảng định tuyến trống – chưa có cổng nào UP có IP)');
    return o.concat(lines.map(x => x[1])).join('\n');
  }
  function showV6Route(d) {
    if (!d.cfg.v6routing && d.type === 'router') return '% IPv6 routing not enabled  (gợi ý: ipv6 unicast-routing)';
    const o = ['IPv6 Routing Table - default', 'Codes: C - Connected, L - Local, S - Static', ''];
    for (const [n, x] of Object.entries(d.cfg.ifs)) {
      const up = d.net ? d.net.ifStatus(d, n)[1] === 'up' : !x.shut; if (!up) continue;
      x.v6.forEach(v => { const i = N.info6(v); o.push(`C   ${i.netShort.toUpperCase()}/${i.plen} [0/0]\n     via ${n}, directly connected`); o.push(`L   ${v.split('/')[0]}/128 [0/0]\n     via ${n}, receive`); });
    }
    d.cfg.routes6.forEach(r => o.push(`S   ${r.pfx} [1/0]\n     via ${r.nh || r.ifc}`));
    o.push('L   FF00::/8 [0/0]\n     via Null0, receive');
    return o.join('\n');
  }

  /* ---------- Bộ phân tích lệnh ---------- */
  function tokenize(line) {
    const toks = []; const re = /\S+/g; let m;
    while ((m = re.exec(line))) toks.push({ t: m[0], i: m.index });
    return toks;
  }
  function lit(p) { const [a, b] = p.split('|'); return { full: (a + (b || '')).toLowerCase(), min: a.length }; }
  function matchSpec(spec, toks, line) {
    const args = []; let i = 0;
    for (let k = 0; k < spec.p.length; k++) {
      const p = spec.p[k];
      if (p === '<rest>') { if (i >= toks.length) return { ok: false, inc: true, at: i }; args.push(line.slice(toks[i].i).trim()); return { ok: true, args }; }
      if (p === '<if>') { if (i >= toks.length) return { ok: false, inc: true, at: i }; args.push(toks.slice(i).map(x => x.t).join('')); return { ok: true, args }; }
      if (p === '<w?>') { if (i < toks.length) { args.push(toks[i].t); i++; } continue; }
      if (p === '<w>') { if (i >= toks.length) return { ok: false, inc: true, at: i }; args.push(toks[i].t); i++; continue; }
      if (i >= toks.length) return { ok: false, inc: true, at: i };
      const L = lit(p); const t = toks[i].t.toLowerCase();
      if (!(L.full.startsWith(t) && (t.length >= L.min || t === L.full))) return { ok: false, at: i, partial: L.full.startsWith(t) };
      i++;
    }
    if (i < toks.length) return { ok: false, at: i, extra: true };
    return { ok: true, args };
  }
  function findIn(mode, toks, line) {
    let best = null;
    for (const s of S) {
      if (!s.modes.includes(mode)) continue;
      const r = matchSpec(s, toks, line);
      if (r.ok) return { spec: s, args: r.args };
      if (!best || r.at > best.r.at || (r.at === best.r.at && r.inc)) best = { spec: s, r };
    }
    return { fail: best };
  }

  /* Thực thi 1 dòng. Trả về {out, coach, prompt} */
  C.exec = function (d, line, nested) {
    d.lastCoach = null;
    let out = '';
    // Trạng thái chờ (Password:, [confirm], banner nhiều dòng…)
    if (d.pending && !nested) {
      const p = d.pending;
      if (p.kind === 'return') { d.pending = null; out = (d.cfg.banner ? d.cfg.banner + '\n' : ''); if (d.cfg.lines.con.login && d.cfg.lines.con.pass) { d.pending = { kind: 'conpass', prompt: 'Password: ', mask: true, tries: 0 }; out += '\nUser Access Verification\n'; } return { out }; }
      if (p.kind === 'conpass') {
        if (line === d.cfg.lines.con.pass) { d.pending = null; return { out: '' }; }
        p.tries++; if (p.tries >= 3) { d.pending = { kind: 'return', prompt: '' }; return { out: '% Bad passwords\n\nPress RETURN to get started.', coach: 'Sai mật khẩu console 3 lần. Mật khẩu console được đặt bằng "password" trong "line console 0".' }; }
        return { out: '' };
      }
      if (p.kind === 'enable') {
        const okp = d.cfg.enSecret ? line === d.cfg.enSecret : line === d.cfg.enPass;
        if (okp) { d.pending = null; d.mode = 'priv'; return { out: '' }; }
        p.tries++; if (p.tries >= 3) { d.pending = null; return { out: '% Bad secrets', coach: d.cfg.enSecret && d.cfg.enPass ? 'Khi có CẢ enable secret và enable password, IOS chỉ chấp nhận enable SECRET. Hãy nhập mật khẩu của enable secret.' : 'Sai mật khẩu enable 3 lần.' }; }
        return { out: '' };
      }
      if (p.kind === 'copy') { d.pending = null; if (line.trim() === '' || line.trim() === 'startup-config') return { out: save(d) }; return { out: '%Error opening ' + line.trim() + ' (Invalid argument)' }; }
      if (p.kind === 'conf') { d.pending = null; if (line.trim() === '' || 'terminal'.startsWith(line.trim().toLowerCase())) { d.mode = 'config'; return { out: 'Enter configuration commands, one per line.  End with CNTL/Z.' }; } return { out: '?Must be "terminal", "memory" or "network"' }; }
      if (p.kind === 'erase') { d.pending = null; if (line.trim() === '' || /^y/i.test(line)) { d.startup = null; return { out: '[OK]\nErase of nvram: complete' }; } return { out: '' }; }
      if (p.kind === 'reload') {
        if (p.dirty) { if (/^y/i.test(line)) save(d); else if (!/^n/i.test(line)) return { out: '% Please answer \'yes\' or \'no\'.' }; p.dirty = false; p.prompt = 'Proceed with reload? [confirm]'; return { out: '' }; }
        d.pending = null;
        d.cfg = d.startup ? clone(d.startup) : freshCfg(d.model);
        d.mode = 'user'; d.curIf = null; d.curLine = null; d.arp = {};
        d.pending = { kind: 'return', prompt: '' };
        return { out: 'System Bootstrap, Version 16.9 (MÔ PHỎNG)\n...\n' + (d.startup ? 'Đã nạp startup-config.' : 'Không có startup-config → thiết bị khởi động với cấu hình MẶC ĐỊNH (mọi thay đổi chưa lưu đã mất).') + '\n\nPress RETURN to get started.', coach: d.startup ? null : 'Thiết bị vừa khởi động lại mà chưa từng lưu cấu hình → mất hết. Luôn dùng "copy running-config startup-config" sau khi cấu hình xong.' };
      }
      if (p.kind === 'banner') {
        const e = line.indexOf(p.delim);
        if (e >= 0) { d.cfg.banner = (p.buf + (p.buf ? '\n' : '') + line.slice(0, e)); d.pending = null; } else p.buf += (p.buf ? '\n' : '') + line;
        return { out: '' };
      }
    }
    const raw = line.replace(/\t/g, ' ');
    if (!raw.trim()) return { out: '' };
    if (!nested) { d.history.push(raw.trim()); }
    if (raw.trim() === '?' || /\s\?$/.test(raw)) return { out: C.help(d) };
    const toks = tokenize(raw);
    const r = findIn(d.mode, toks, raw);
    if (r.spec) {
      const res = r.spec.fn(d, r.args);
      if (res === null) { out = invalid(raw, toks[0], d); d.lastCoach = d.lastCoach || 'Lệnh này không áp dụng cho loại thiết bị/cổng hiện tại.'; }
      else out = res;
      d.log('cmd', raw.trim());
      return { out, coach: d.lastCoach };
    }
    // không khớp: phân loại lỗi
    const f = r.fail;
    let coach = null;
    const other = Object.keys(C.modeName).filter(m => m !== d.mode && findIn(m, toks, raw).spec);
    if (other.length) {
      const m = other[0];
      const how = { user: 'thoát về bằng "end" rồi "disable"', priv: d.mode === 'user' ? 'gõ "enable"' : 'gõ "end" (hoặc dùng "do ' + raw.trim() + '")', config: d.mode === 'user' ? 'gõ "enable" rồi "configure terminal"' : d.mode === 'priv' ? 'gõ "configure terminal"' : 'gõ "exit" để về Global Config', 'config-if': 'vào cổng trước bằng "interface <tên cổng>"', 'config-line': 'vào line trước bằng "line console 0" hoặc "line vty 0 4"' }[m];
      coach = `SAI CHẾ ĐỘ: lệnh "${raw.trim()}" thuộc chế độ ${C.modeName[m]} (${d.cfg.hostname}${C.modeSuffix[m]}), nhưng bạn đang ở ${C.modeName[d.mode]} (${d.prompt()}). Cách sửa: ${how}.`;
      d.log('wrongmode', raw.trim());
    }
    if (f && f.r.inc) { out = '% Incomplete command.'; coach = coach || `Lệnh "${raw.trim()}" còn thiếu tham số. Gõ "?" để xem cú pháp.`; }
    else {
      const first = toks[0].t.toLowerCase();
      const cands = S.filter(s => s.modes.includes(d.mode)).map(s => lit(s.p[0]).full).filter((v, i, a) => v.startsWith(first) && a.indexOf(v) === i);
      if (cands.length > 1 && toks.length === 1 && !cands.includes(first)) out = `% Ambiguous command: "${raw.trim()}"`;
      else if ((d.mode === 'user' || d.mode === 'priv') && !cands.length && !other.length) {
        out = d.cfg.domainLookup ? `Translating "${toks[0].t}"...domain server (255.255.255.255)\n% Unknown command or computer name, or unable to find computer address` : `% Unknown command or computer name, or unable to find computer address`;
        coach = coach || `IOS không hiểu "${toks[0].t}" là lệnh nên coi nó là TÊN MÁY để telnet và đi tra DNS (mất vài giây). Kiểm tra chính tả. Mẹo: lệnh "no ip domain-lookup" tắt việc tra cứu này.`;
      } else out = invalid(raw, toks[f ? Math.min(f.r.at, toks.length - 1) : 0], d);
      if (!coach) coach = suggest(d, toks);
    }
    d.log('err', raw.trim());
    return { out, coach };
  };
  function invalid(raw, tok, d) {
    const pos = (tok ? tok.i : 0) + (d ? d.prompt().length : 0);
    return ' '.repeat(pos) + '^\n% Invalid input detected at \'^\' marker.';
  }
  function suggest(d, toks) {
    const t = toks.map(x => x.t.toLowerCase());
    const tips = {
      'ip address': 'Cú pháp đúng: ip address <IP> <SUBNET MASK đầy đủ>, ví dụ: ip address 192.168.1.1 255.255.255.0 (không dùng /24).',
      'no shut': 'Viết đúng: no shutdown (viết tắt: no shut).',
      'line': 'Cú pháp: line console 0  hoặc  line vty 0 4 / line vty 0 15.',
      'copy': 'Cú pháp: copy running-config startup-config (viết tắt: copy run start).',
      'banner': 'Cú pháp: banner motd #Nội dung#  — ký tự đầu và cuối phải giống nhau (#, " hoặc $…).',
      'enable': 'Cú pháp: enable secret <mật khẩu>  hoặc  enable password <mật khẩu> (trong Global Config).',
      'interface': 'Cú pháp: interface <loại><số>, ví dụ interface g0/0/1, interface fa0/1, interface s0/1/0, interface vlan 1.',
      'ip route': 'Cú pháp: ip route <mạng đích> <subnet mask> <next-hop IP | cổng ra>, ví dụ ip route 10.1.1.0 255.255.255.0 209.165.200.226.',
      'exec-timeout': 'Cú pháp: exec-timeout <phút> <giây>, ví dụ exec-timeout 6 45.'
    };
    const j = t.join(' ');
    for (const k of Object.keys(tips)) if (j.startsWith(k.split(' ')[0]) && (k.split(' ').length === 1 || j.startsWith(k))) return 'SAI CÚ PHÁP. ' + tips[k];
    return `Không nhận ra lệnh trong chế độ ${C.modeName[d.mode]}. Gõ "?" để xem danh sách lệnh dùng được ở chế độ này.`;
  }
  C.help = function (d) {
    const seen = new Set(); const rows = [];
    S.filter(s => s.modes.includes(d.mode)).forEach(s => {
      const k = s.p.map(x => x.startsWith('<') ? x : lit(x).full).join(' ');
      if (seen.has(k)) return; seen.add(k); rows.push('  ' + k.padEnd(42) + s.desc);
    });
    return `Lệnh dùng được ở chế độ ${C.modeName[d.mode]} (bộ mô phỏng):\n` + rows.join('\n');
  };
  /* Tab completion */
  C.complete = function (d, line) {
    const toks = tokenize(line); if (!toks.length) return line;
    const endsSpace = /\s$/.test(line); if (endsSpace) return line;
    const k = toks.length - 1; const cur = toks[k].t.toLowerCase();
    const opts = new Set();
    for (const s of S) {
      if (!s.modes.includes(d.mode) || s.p.length <= k) continue;
      let ok = true;
      for (let i = 0; i < k; i++) { const p = s.p[i]; if (p.startsWith('<')) continue; const L = lit(p); if (!L.full.startsWith(toks[i].t.toLowerCase())) { ok = false; break; } }
      if (!ok) continue;
      const p = s.p[k]; if (p.startsWith('<')) continue;
      const L = lit(p); if (L.full.startsWith(cur)) opts.add(L.full);
    }
    if (opts.size === 1) return line.slice(0, toks[k].i) + [...opts][0] + ' ';
    return line;
  };

  root.CiscoSim = C;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
