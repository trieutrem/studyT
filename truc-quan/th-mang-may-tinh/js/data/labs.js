/* NetLab – Các bài Lab CLI mô phỏng. Thông số giữ đúng tài liệu. */
(function (NL) {
  const D = NL.diagrams;
  const T = () => NL.labCheck; // app.js định nghĩa sau khi file này nạp → gọi lười
  const host = (d, n) => d.cfg.hostname === n || `Hostname hiện là "${d.cfg.hostname}", cần "${n}".`;
  const sec = (d, p) => d.cfg.enSecret === p || (d.cfg.enSecret ? `enable secret hiện là "${d.cfg.enSecret}", đề yêu cầu "${p}".` : 'Chưa có enable secret.');
  const enc = d => d.cfg.encrypt || 'Thiếu "service password-encryption".';
  const ban = (d, txt) => (d.cfg.banner && d.cfg.banner.toLowerCase().replace(/\s+/g, ' ').includes(txt.toLowerCase())) || (d.cfg.banner ? `Banner hiện là "${d.cfg.banner}" – chưa đúng nội dung đề.` : 'Chưa có banner (banner motd "…").');
  const ping = (L, from, to) => { const r = L.net.ping(from, to); return r.ok || `Ping ${from} → ${to} chưa thành công: ${r.reason || 'địa chỉ không hợp lệ'}`; };
  const pc = (L, id, ip, mask, gw) => { const p = L.pcs[id]; if (p.ip !== ip) return `${id}: IP đang là "${p.ip || 'trống'}", cần ${ip}.`; if (p.mask !== mask) return `${id}: Subnet Mask cần ${mask}.`; if (gw && p.gw !== gw) return `${id}: Default Gateway cần ${gw} (IP cổng router cùng mạng).`; return true; };
  const all = (...r) => { for (const x of r) if (x !== true) return x; return true; };
  const route = (d, net, mask) => d.cfg.routes.some(r => r.net === net && r.mask === mask) || `${d.cfg.hostname} chưa có tuyến tới ${net} ${mask}.`;

  NL.labs = [
    {
      id: 'b2-sw', title: 'Cấu hình cơ bản Switch S1', source: 'Bài 2 – Bài tập mẫu 1', src: 'doc', skill: 'switch',
      desc: 'Hostname, banner, mật khẩu console/vty/enable, mã hoá, IP VLAN 1, lưu NVRAM.',
      brief: '<p>Cấu hình Switch <b>2960-24TT</b> theo 9 yêu cầu: hostname <code>S1</code>; banner <i>"Đây là Switch S1. Chúc bạn một phiên làm việc hiệu quả!"</i> (gõ không dấu); console <code>Cisc0console@</code>; VTY <code>Cisc0VTY@</code>; enable password <code>Cisc0@HuIT</code>; enable secret <code>Cisc0@HuIT@</code>; mã hoá mọi mật khẩu; IP VLAN 1 <code>192.168.1.2/24</code>; lưu vào NVRAM.</p><p class="small muted">PC-A (192.168.1.10) và R1 (G0/0/1 = 192.168.1.1) đã được cấu hình sẵn để bạn kiểm tra ping.</p>',
      topo: D.b2bt1,
      guide: 'Thứ tự gợi ý: <code>enable</code> → <code>configure terminal</code> → hostname/banner → line console 0 → line vty 0 4 → enable password/secret → service password-encryption → interface vlan 1 → <code>end</code> → <code>copy running-config startup-config</code>. Lưu ý chữ <b>0</b> (số không) trong Cisc0.',
      devices: [{ id: 'S1', model: '2960', upPorts: ['FastEthernet0/5', 'FastEthernet0/6'] }, { id: 'R1', model: '4331', locked: true, preset: ['enable', 'conf t', 'hostname R1', 'int g0/0/1', 'ip address 192.168.1.1 255.255.255.0', 'no shut', 'end'] }],
      pcs: { 'PC-A': { ip: '192.168.1.10', mask: '255.255.255.0', gw: '192.168.1.1' } },
      segs: [['S1:Vlan1', 'PC-A', 'R1:GigabitEthernet0/0/1']],
      tasks: [
        { t: 'Hostname S1', check: L => host(L.d.S1, 'S1'), hint: 'Ở <code>Switch(config)#</code> gõ <code>hostname S1</code>.' },
        { t: 'Banner có nội dung "Day la Switch S1…"', check: L => ban(L.d.S1, 'switch s1'), hint: '<code>banner motd "Day la Switch S1. Chuc ban mot phien lam viec hieu qua!"</code>' },
        { t: 'Console: password Cisc0console@ + login', w: 2, check: L => T().line(L.d.S1.cfg.lines.con, 'Cisc0console@'), hint: '<code>line console 0</code> → <code>password Cisc0console@</code> → <code>login</code> → <code>exit</code>' },
        { t: 'VTY 0 4: password Cisc0VTY@ + login', w: 2, check: L => all(...[0, 1, 2, 3, 4].map(i => T().line(L.d.S1.cfg.lines.vty[i], 'Cisc0VTY@'))), hint: '<code>line vty 0 4</code> → <code>password Cisc0VTY@</code> → <code>login</code>' },
        { t: 'enable password Cisc0@HuIT', check: L => L.d.S1.cfg.enPass === 'Cisc0@HuIT' || 'Chưa có enable password Cisc0@HuIT.', hint: 'Ở Global Config: <code>enable password Cisc0@HuIT</code>' },
        { t: 'enable secret Cisc0@HuIT@', check: L => sec(L.d.S1, 'Cisc0@HuIT@'), hint: '<code>enable secret Cisc0@HuIT@</code> (có @ ở cuối)' },
        { t: 'Mã hoá tất cả password', check: L => enc(L.d.S1), hint: '<code>service password-encryption</code>' },
        { t: 'Vlan1: 192.168.1.2 255.255.255.0, đã no shutdown', w: 2, check: L => T().ifc(L.d.S1, 'Vlan1', '192.168.1.2', '255.255.255.0'), hint: '<code>interface vlan 1</code> → <code>ip address 192.168.1.2 255.255.255.0</code> → <code>no shutdown</code>' },
        { t: 'PC-A ping được S1 (192.168.1.2)', check: L => ping(L, 'PC-A', '192.168.1.2'), hint: 'Chọn tab PC-A, gõ <code>ping 192.168.1.2</code>. Nếu lỗi: kiểm tra IP và no shutdown của Vlan1.' },
        { t: 'Lưu cấu hình vào NVRAM', check: L => T().saved(L.d.S1), hint: 'Ở <code>S1#</code>: <code>copy running-config startup-config</code> rồi Enter.' }
      ],
      answer: { S1: ['enable', 'configure terminal', 'hostname S1', 'banner motd "Day la Switch S1. Chuc ban mot phien lam viec hieu qua!"', 'line console 0', 'password Cisc0console@', 'login', 'exit', 'line vty 0 4', 'password Cisc0VTY@', 'login', 'exit', 'enable password Cisc0@HuIT', 'enable secret Cisc0@HuIT@', 'service password-encryption', 'interface vlan 1', 'ip address 192.168.1.2 255.255.255.0', 'no shutdown', 'exit', 'exit', 'copy running-config startup-config', ''] }
    },
    {
      id: 'b2-r1', title: 'Cấu hình cơ bản Router R1 + IPv6 tới ISP', source: 'Bài 2 – Bài tập mẫu 2', src: 'doc', skill: 'router',
      desc: 'Bảo mật R1, G0/0/1 + description, IPv6 FEC0:78:0:1::/64 trên Serial0/0/0 của R1 và ISP.',
      brief: '<p>Trên <b>R1</b>: hostname <code>R1</code>, banner <i>"Đây là Router R1…"</i>, console <code>Cisc0console@</code>, VTY <code>Cisc0VTY@</code>, enable password <code>Cisc0@HuIT</code>, enable secret <code>Cisc0@HuIT@</code>, mã hoá mật khẩu, <code>ipv6 unicast-routing</code>; G0/0/1 = <code>192.168.1.1/24</code> + <code>description R1-S1</code>; Serial0/0/0 = <code>FEC0:78:0:1::1/64</code> + link-local <code>FE80::1</code>.</p><p>Trên <b>ISP</b> (đã đặt sẵn hostname): <code>ipv6 unicast-routing</code>, Serial0/0/0 = <code>FEC0:78:0:1::2/64</code>. Cuối cùng lưu cấu hình R1.</p>',
      topo: D.b2bt2,
      note: 'Prefix FEC0::/10 (site-local) đã bị loại bỏ trong chuẩn hiện hành nhưng được giữ nguyên theo tài liệu.',
      guide: 'Làm R1 trước (giống switch, cộng thêm phần interface). Sau đó chuyển tab <b>ISP</b>. Kiểm tra bằng <code>show ipv6 interface brief</code> và <code>ping FEC0:78:0:1::2</code> từ R1#.',
      devices: [{ id: 'R1', model: '4331s', dce: ['Serial0/0/0'] }, { id: 'ISP', model: '4331s', hostname: 'ISP' }],
      pcs: { PC: { ip: '192.168.1.10', mask: '255.255.255.0', gw: '192.168.1.1' } },
      segs: [['R1:GigabitEthernet0/0/1', 'PC'], ['R1:Serial0/0/0', 'ISP:Serial0/0/0']],
      tasks: [
        { t: 'R1: hostname R1 và banner "Day la Router R1…"', check: L => all(host(L.d.R1, 'R1'), ban(L.d.R1, 'router r1')), hint: '<code>hostname R1</code>, <code>banner motd "Day la Router R1. Chuc ban mot phien lam viec hieu qua!"</code>' },
        { t: 'R1: console Cisc0console@ + login', check: L => T().line(L.d.R1.cfg.lines.con, 'Cisc0console@'), hint: '<code>line console 0</code> → password → login' },
        { t: 'R1: VTY 0 4 Cisc0VTY@ + login', check: L => all(...[0, 1, 2, 3, 4].map(i => T().line(L.d.R1.cfg.lines.vty[i], 'Cisc0VTY@'))), hint: '<code>line vty 0 4</code> → password → login' },
        { t: 'R1: enable password Cisc0@HuIT, enable secret Cisc0@HuIT@, mã hoá', check: L => all(L.d.R1.cfg.enPass === 'Cisc0@HuIT' || 'Thiếu enable password Cisc0@HuIT.', sec(L.d.R1, 'Cisc0@HuIT@'), enc(L.d.R1)), hint: '3 lệnh ở Global Config.' },
        { t: 'R1: ipv6 unicast-routing', check: L => L.d.R1.cfg.v6routing || 'Chưa bật ipv6 unicast-routing.', hint: 'Ở <code>R1(config)#</code>.' },
        { t: 'R1 G0/0/1: 192.168.1.1/24, description R1-S1, no shutdown', w: 2, check: L => T().ifc(L.d.R1, 'GigabitEthernet0/0/1', '192.168.1.1', '255.255.255.0', { desc: 'R1-S1' }), hint: '<code>interface GigabitEthernet0/0/1</code> → ip address → <code>description R1-S1</code> → no shutdown' },
        { t: 'R1 Serial0/0/0: FEC0:78:0:1::1/64 + link-local FE80::1', w: 2, check: L => T().v6(L.d.R1, 'Serial0/0/0', 'FEC0:78:0:1::1/64', 'FE80::1'), hint: '<code>ipv6 address FEC0:78:0:1::1/64</code>, <code>ipv6 address FE80::1 link-local</code>, <code>no shutdown</code>' },
        { t: 'ISP: ipv6 unicast-routing và Serial0/0/0 = FEC0:78:0:1::2/64', w: 2, check: L => all(L.d.ISP.cfg.v6routing || 'ISP chưa bật ipv6 unicast-routing.', T().v6(L.d.ISP, 'Serial0/0/0', 'FEC0:78:0:1::2/64')), hint: 'Chuyển tab ISP: enable → conf t → ipv6 unicast-routing → interface Serial0/0/0 → ipv6 address … → no shutdown' },
        { t: 'R1 ping được FEC0:78:0:1::2', check: L => ping(L, 'R1', 'FEC0:78:0:1::2'), hint: 'Ở <code>R1#</code>: <code>ping FEC0:78:0:1::2</code>' },
        { t: 'PC ping được gateway 192.168.1.1', check: L => ping(L, 'PC', '192.168.1.1'), hint: 'Tab PC: <code>ping 192.168.1.1</code>' },
        { t: 'Lưu cấu hình R1', check: L => T().saved(L.d.R1), hint: '<code>copy running-config startup-config</code>' }
      ],
      answer: {
        R1: ['enable', 'configure terminal', 'hostname R1', 'banner motd "Day la Router R1. Chuc ban mot phien lam viec hieu qua!"', 'line console 0', 'password Cisc0console@', 'login', 'exit', 'line vty 0 4', 'password Cisc0VTY@', 'login', 'exit', 'enable password Cisc0@HuIT', 'enable secret Cisc0@HuIT@', 'service password-encryption', 'ipv6 unicast-routing', 'interface GigabitEthernet0/0/1', 'ip address 192.168.1.1 255.255.255.0', 'description R1-S1', 'no shutdown', 'exit', 'interface Serial0/0/0', 'ipv6 address FEC0:78:0:1::1/64', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit', 'exit', 'copy running-config startup-config', ''],
        ISP: ['enable', 'configure terminal', 'ipv6 unicast-routing', 'interface Serial0/0/0', 'ipv6 address FEC0:78:0:1::2/64', 'no shutdown', 'exit']
      }
    },
    {
      id: 'b2-ranet', title: 'Cấu hình Router Ranet A (1841)', source: 'Bài 2 – Bài tập vận dụng 2', src: 'doc', skill: 'router',
      desc: 'hostname RanetA, enable secret, console, telnet, Fa0/0 10.0.0.1/30, Fa0/1 192.168.0.254/26.',
      brief: '<p>Router <b>1841</b>: hostname <code>RanetA</code>; enable secret <code>Raneten@blepass1</code>; console password <code>SinhVienT0t</code>; telnet password <code>r@nettelnetPass2</code>; Fa0/0 = <code>10.0.0.1 255.255.255.252</code>; Fa0/1 = <code>192.168.0.254 255.255.255.192</code>; bật cả 2 cổng.</p><p>Kiểm tra: RanetA ping <code>10.0.0.2</code> (Ranet B đã cấu hình sẵn); Ranet PC (192.168.0.200/26, gateway 192.168.0.254) ping được gateway.</p>',
      topo: D.b2vd2,
      note: 'Bộ mô phỏng không hỗ trợ phiên telnet thật. Yêu cầu "telnet 192.168.0.254" được kiểm tra gián tiếp: line vty có đúng mật khẩu + login và PC tới được 192.168.0.254.',
      devices: [{ id: 'RanetA', model: '1841' }, { id: 'RanetB', model: '1841', locked: true, preset: ['enable', 'conf t', 'hostname RanetB', 'int fa0/0', 'ip address 10.0.0.2 255.255.255.252', 'no shut', 'end'] }],
      pcs: { RanetPC: { ip: '192.168.0.200', mask: '255.255.255.192', gw: '192.168.0.254' } },
      segs: [['RanetA:FastEthernet0/0', 'RanetB:FastEthernet0/0'], ['RanetA:FastEthernet0/1', 'RanetPC']],
      tasks: [
        { t: 'Hostname RanetA', check: L => host(L.d.RanetA, 'RanetA'), hint: '<code>hostname RanetA</code>' },
        { t: 'enable secret Raneten@blepass1', check: L => sec(L.d.RanetA, 'Raneten@blepass1') },
        { t: 'Console password SinhVienT0t + login', check: L => T().line(L.d.RanetA.cfg.lines.con, 'SinhVienT0t'), hint: 'Chữ T0t có <b>số 0</b>.' },
        { t: 'Telnet password r@nettelnetPass2 + login (line vty 0 4)', check: L => all(...[0, 1, 2, 3, 4].map(i => T().line(L.d.RanetA.cfg.lines.vty[i], 'r@nettelnetPass2'))), hint: '<code>line vty 0 4</code> → <code>password r@nettelnetPass2</code> → <code>login</code>' },
        { t: 'Fa0/0: 10.0.0.1 255.255.255.252, no shutdown', w: 2, check: L => T().ifc(L.d.RanetA, 'FastEthernet0/0', '10.0.0.1', '255.255.255.252'), hint: '<code>interface fastethernet 0/0</code>' },
        { t: 'Fa0/1: 192.168.0.254 255.255.255.192, no shutdown', w: 2, check: L => T().ifc(L.d.RanetA, 'FastEthernet0/1', '192.168.0.254', '255.255.255.192'), hint: '/26 = 255.255.255.192' },
        { t: 'RanetA ping 10.0.0.2 thành công', check: L => ping(L, 'RanetA', '10.0.0.2'), hint: 'Ở <code>RanetA#</code>: <code>ping 10.0.0.2</code>' },
        { t: 'Ranet PC tới được 192.168.0.254 (điều kiện để telnet)', check: L => ping(L, 'RanetPC', '192.168.0.254'), hint: 'Tab RanetPC: <code>ping 192.168.0.254</code>' }
      ],
      answer: { RanetA: ['enable', 'configure terminal', 'hostname RanetA', 'enable secret Raneten@blepass1', 'line console 0', 'password SinhVienT0t', 'login', 'exit', 'line vty 0 4', 'password r@nettelnetPass2', 'login', 'exit', 'interface fastethernet 0/0', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'exit', 'interface fastethernet 0/1', 'ip address 192.168.0.254 255.255.255.192', 'no shutdown', 'end', 'ping 10.0.0.2'] }
    },
    {
      id: 'b2-s1s2', title: 'Cấu hình Switch S1 và S2 (bảo mật line chi tiết)', source: 'Bài 2 – Bài tập vận dụng 3', src: 'doc', skill: 'switch',
      desc: 'Banner, enable secret, console/vty với history, exec-timeout, logging synchronous, IP + default gateway.',
      brief: '<p>Trên <b>S1</b> và <b>S2</b>: hostname đúng tên; banner <code>"Unauthorized access is forbidden"</code>; <code>enable secret Cisc0@HuIT</code>; <code>service password-encryption</code>.</p><p><b>line console 0</b>: login, password <code>Cisc0console@</code>, history size 15, exec-timeout 6 45, logging synchronous.<br><b>line vty 0 15</b>: login, password <code>Cisc0telnet@</code>, history size 15, exec-timeout 8 20, logging synchronous.</p><p>IP VLAN 1: S1 = <code>192.168.1.1/24</code>, S2 = <code>192.168.1.2/24</code>; <code>ip default-gateway 192.168.1.1</code>. Kiểm tra PC-A (192.168.1.10) ping PC-B (192.168.1.11).</p>',
      topo: D.b2vd3,
      note: 'Đề yêu cầu default gateway 192.168.1.1 trùng IP của S1 – giữ nguyên theo đề (xem Ghi chú tài liệu).',
      guide: 'Làm xong S1, bấm Kiểm tra, rồi dùng ↑ để gọi lại lệnh khi làm S2 (nhớ đổi hostname và IP).',
      devices: [{ id: 'S1', model: '2960', upPorts: ['FastEthernet0/1', 'FastEthernet0/6'] }, { id: 'S2', model: '2960', upPorts: ['FastEthernet0/1', 'FastEthernet0/18'] }],
      pcs: { 'PC-A': { ip: '192.168.1.10', mask: '255.255.255.0', gw: '' }, 'PC-B': { ip: '192.168.1.11', mask: '255.255.255.0', gw: '' } },
      segs: [['S1:Vlan1', 'S2:Vlan1', 'PC-A', 'PC-B']],
      tasks: [].concat(...['S1', 'S2'].map(s => [
        { t: `${s}: hostname, banner, enable secret, mã hoá`, check: L => all(host(L.d[s], s), ban(L.d[s], 'unauthorized access is forbidden'), sec(L.d[s], 'Cisc0@HuIT'), enc(L.d[s])), hint: 'hostname, <code>banner motd "Unauthorized access is forbidden"</code>, <code>enable secret Cisc0@HuIT</code>, <code>service password-encryption</code>' },
        { t: `${s}: line console 0 (Cisc0console@, login, history 15, exec-timeout 6 45, logging synchronous)`, w: 2, check: L => T().line(L.d[s].cfg.lines.con, 'Cisc0console@', { hist: 15, to: '6 45', sync: true }), hint: '5 lệnh trong <code>line console 0</code>.' },
        { t: `${s}: line vty 0 15 (Cisc0telnet@, login, history 15, exec-timeout 8 20, logging synchronous)`, w: 2, check: L => all(...Array.from({ length: 16 }, (_, i) => T().line(L.d[s].cfg.lines.vty[i], 'Cisc0telnet@', { hist: 15, to: '8 20', sync: true }))), hint: '<code>line vty 0 15</code> (không phải 0 4).' },
        { t: `${s}: Vlan1 ${s === 'S1' ? '192.168.1.1' : '192.168.1.2'}/24 + ip default-gateway 192.168.1.1`, w: 2, check: L => all(T().ifc(L.d[s], 'Vlan1', s === 'S1' ? '192.168.1.1' : '192.168.1.2', '255.255.255.0'), L.d[s].cfg.defGw === '192.168.1.1' || 'Thiếu "ip default-gateway 192.168.1.1".'), hint: '<code>interface vlan 1</code> → ip address → no shutdown → exit → <code>ip default-gateway 192.168.1.1</code>' }
      ])).concat([
        { t: 'PC-A ping PC-B (192.168.1.11)', check: L => ping(L, 'PC-A', '192.168.1.11') },
        { t: 'PC-A ping được S1 và S2', check: L => all(ping(L, 'PC-A', '192.168.1.1'), ping(L, 'PC-A', '192.168.1.2')), hint: 'Nếu PC ping PC được nhưng không ping được switch → Vlan1 thiếu IP hoặc còn shutdown.' },
        { t: 'Lưu cấu hình cả 2 switch', check: L => all(T().saved(L.d.S1), T().saved(L.d.S2)) }
      ]),
      answer: Object.fromEntries(['S1', 'S2'].map(s => [s, ['enable', 'configure terminal', 'hostname ' + s, 'banner motd "Unauthorized access is forbidden"', 'enable secret Cisc0@HuIT', 'service password-encryption', 'line console 0', 'login', 'password Cisc0console@', 'history size 15', 'exec-timeout 6 45', 'logging synchronous', 'exit', 'line vty 0 15', 'login', 'password Cisc0telnet@', 'history size 15', 'exec-timeout 8 20', 'logging synchronous', 'exit', 'interface vlan 1', `ip address 192.168.1.${s === 'S1' ? 1 : 2} 255.255.255.0`, 'no shutdown', 'exit', 'ip default-gateway 192.168.1.1', 'end', 'copy running-config startup-config', '']]))
    },
    {
      id: 'b1-ip', title: 'Đặt IPv4 cho 2 Router – 4 PC', source: 'Bài 1 – Bài tập mẫu 3', src: 'doc', skill: 'router',
      desc: 'Cấu hình IP 6 cổng router (có clock rate đầu DCE) và 4 PC theo bảng quy hoạch.',
      brief: '<p>Đặt IP theo bảng của tài liệu. Trên Packet Tracer bạn dùng tab Config; ở đây dùng lệnh CLI tương đương (<code>ip address</code> + <code>no shutdown</code> = nhập IP + tick Port Status On). R1 S0/1/0 là đầu <b>DCE</b> → cần <code>clock rate</code>. Với PC: chọn tab PC và nhập vào 3 ô IP Configuration.</p>',
      topo: D.b1bt3,
      devices: [{ id: 'R1', model: '4331', dce: ['Serial0/1/0'] }, { id: 'R2', model: '4331', hostname: 'R2' }],
      pcs: { PC1: { ip: '', mask: '', gw: '', editable: true }, PC2: { ip: '', mask: '', gw: '', editable: true }, PC3: { ip: '', mask: '', gw: '', editable: true }, PC4: { ip: '', mask: '', gw: '', editable: true } },
      segs: [['R1:GigabitEthernet0/0/0', 'PC1'], ['R1:GigabitEthernet0/0/1', 'PC2'], ['R2:GigabitEthernet0/0/0', 'PC3'], ['R2:GigabitEthernet0/0/1', 'PC4'], ['R1:Serial0/1/0', 'R2:Serial0/1/0']],
      tasks: [
        { t: 'R1: hostname R1', check: L => host(L.d.R1, 'R1') },
        { t: 'R1 G0/0/0 = 192.168.10.1/24', check: L => T().ifc(L.d.R1, 'GigabitEthernet0/0/0', '192.168.10.1', '255.255.255.0'), hint: '<code>interface g0/0/0</code> → <code>ip address 192.168.10.1 255.255.255.0</code> → <code>no shutdown</code>' },
        { t: 'R1 G0/0/1 = 192.168.11.1/24', check: L => T().ifc(L.d.R1, 'GigabitEthernet0/0/1', '192.168.11.1', '255.255.255.0') },
        { t: 'R1 S0/1/0 = 209.165.200.225/30 + clock rate (DCE)', w: 2, check: L => all(T().ifc(L.d.R1, 'Serial0/1/0', '209.165.200.225', '255.255.255.252'), L.d.R1.cfg.ifs['Serial0/1/0'].clock ? true : 'Thiếu "clock rate" trên đầu DCE (ví dụ clock rate 2000000).'), hint: 'Mask /30 = 255.255.255.252. Thêm <code>clock rate 2000000</code>.' },
        { t: 'R2 G0/0/0 = 10.1.1.1/24 và G0/0/1 = 10.1.2.1/24', w: 2, check: L => all(T().ifc(L.d.R2, 'GigabitEthernet0/0/0', '10.1.1.1', '255.255.255.0'), T().ifc(L.d.R2, 'GigabitEthernet0/0/1', '10.1.2.1', '255.255.255.0')) },
        { t: 'R2 S0/1/0 = 209.165.200.226/30', check: L => T().ifc(L.d.R2, 'Serial0/1/0', '209.165.200.226', '255.255.255.252') },
        { t: 'PC1–PC4 đúng IP, mask, gateway', w: 2, check: L => all(pc(L, 'PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1'), pc(L, 'PC2', '192.168.11.10', '255.255.255.0', '192.168.11.1'), pc(L, 'PC3', '10.1.1.10', '255.255.255.0', '10.1.1.1'), pc(L, 'PC4', '10.1.2.10', '255.255.255.0', '10.1.2.1')), hint: 'Gateway của mỗi PC = IP cổng router cùng mạng.' },
        { t: 'Mỗi PC ping được gateway của mình', check: L => all(ping(L, 'PC1', '192.168.10.1'), ping(L, 'PC2', '192.168.11.1'), ping(L, 'PC3', '10.1.1.1'), ping(L, 'PC4', '10.1.2.1')) },
        { t: 'R1 ping được R2 qua serial (209.165.200.226)', check: L => ping(L, 'R1', '209.165.200.226') }
      ],
      answer: {
        R1: ['enable', 'configure terminal', 'hostname R1', 'interface g0/0/0', 'ip address 192.168.10.1 255.255.255.0', 'no shutdown', 'interface g0/0/1', 'ip address 192.168.11.1 255.255.255.0', 'no shutdown', 'interface s0/1/0', 'ip address 209.165.200.225 255.255.255.252', 'clock rate 2000000', 'no shutdown', 'end'],
        R2: ['enable', 'configure terminal', 'interface g0/0/0', 'ip address 10.1.1.1 255.255.255.0', 'no shutdown', 'interface g0/0/1', 'ip address 10.1.2.1 255.255.255.0', 'no shutdown', 'interface s0/1/0', 'ip address 209.165.200.226 255.255.255.252', 'no shutdown', 'end'],
        'PC (nhập ở tab PC)': ['! PC1: 192.168.10.10 / 255.255.255.0 / 192.168.10.1', '! PC2: 192.168.11.10 / 255.255.255.0 / 192.168.11.1', '! PC3: 10.1.1.10 / 255.255.255.0 / 10.1.1.1', '! PC4: 10.1.2.10 / 255.255.255.0 / 10.1.2.1']
      }
    },
    {
      id: 'b1-ds', title: 'Dual-Stack IPv4/IPv6 – RTR-1, RTR-2, RTR-3', source: 'Bài 1 – Bài tập mẫu 4', src: 'doc', skill: 'ipv6',
      desc: 'Bật ipv6 unicast-routing, đặt IPv4 + IPv6 + link-local FE80::1 cho 3 router.',
      brief: '<p>Gõ lại các lệnh CLI của tài liệu cho 3 router. Các máy trạm đã cấu hình sẵn theo bảng: PC-1 (10.10.1.10, gw 10.10.1.1), PC-2 (2001:db8:1::10/64, gw fe80::1), PC-4 (10.10.5.10, gw 10.10.5.1), Laptop B (2001:db8:5::10/64, gw fe80::1).</p>',
      topo: D.b1bt4,
      note: 'Tài liệu dùng FE80::1 ở cả hai đầu đường serial và không cấu hình định tuyến: các LAN khác router sẽ không ping được nhau – đúng với đề. Lab chỉ chấm địa chỉ, trạng thái cổng và ping tới gateway/láng giềng.',
      devices: [{ id: 'RTR-1', model: '4331', hostname: 'RTR-1', dce: ['Serial0/1/0', 'Serial0/1/1'] }, { id: 'RTR-2', model: '4331', hostname: 'RTR-2' }, { id: 'RTR-3', model: '4331', hostname: 'RTR-3' }],
      pcs: { 'PC-1': { ip: '10.10.1.10', mask: '255.255.255.0', gw: '10.10.1.1' }, 'PC-2': { ip: '', mask: '', gw: '', v6: '2001:db8:1::10/64', v6gw: 'fe80::1' }, 'PC-4': { ip: '10.10.5.10', mask: '255.255.255.0', gw: '10.10.5.1' }, 'Laptop-B': { ip: '', mask: '', gw: '', v6: '2001:db8:5::10/64', v6gw: 'fe80::1' } },
      segs: [['RTR-2:GigabitEthernet0/0/0', 'PC-1'], ['RTR-2:GigabitEthernet0/0/1', 'PC-2'], ['RTR-3:GigabitEthernet0/0/0', 'PC-4'], ['RTR-3:GigabitEthernet0/0/1', 'Laptop-B'], ['RTR-2:Serial0/1/0', 'RTR-1:Serial0/1/0'], ['RTR-1:Serial0/1/1', 'RTR-3:Serial0/1/0'], ['RTR-1:GigabitEthernet0/0/0']],
      tasks: [
        { t: 'Cả 3 router bật ipv6 unicast-routing', check: L => all(...['RTR-1', 'RTR-2', 'RTR-3'].map(r => L.d[r].cfg.v6routing || r + ' chưa bật ipv6 unicast-routing.')) },
        { t: 'RTR-2 G0/0/0 = 10.10.1.1/24', check: L => T().ifc(L.d['RTR-2'], 'GigabitEthernet0/0/0', '10.10.1.1', '255.255.255.0') },
        { t: 'RTR-2 G0/0/1 = 2001:db8:1::1/64 + FE80::1', check: L => T().v6(L.d['RTR-2'], 'GigabitEthernet0/0/1', '2001:db8:1::1/64', 'FE80::1') },
        { t: 'RTR-2 S0/1/0 = 10.10.2.1/30 + 2001:db8:2::1/126 + FE80::1', w: 2, check: L => all(T().ifc(L.d['RTR-2'], 'Serial0/1/0', '10.10.2.1', '255.255.255.252'), T().v6(L.d['RTR-2'], 'Serial0/1/0', '2001:db8:2::1/126', 'FE80::1')) },
        { t: 'RTR-1 G0/0/0 = 192.168.1.1/24 + 2001:db8:4::1/64 + FE80::1', w: 2, check: L => all(T().ifc(L.d['RTR-1'], 'GigabitEthernet0/0/0', '192.168.1.1', '255.255.255.0', { allowShut: false }), T().v6(L.d['RTR-1'], 'GigabitEthernet0/0/0', '2001:db8:4::1/64', 'FE80::1')) },
        { t: 'RTR-1 S0/1/0 = 10.10.2.2/30 + 2001:db8:2::2/126 + FE80::1', w: 2, check: L => all(T().ifc(L.d['RTR-1'], 'Serial0/1/0', '10.10.2.2', '255.255.255.252'), T().v6(L.d['RTR-1'], 'Serial0/1/0', '2001:db8:2::2/126', 'FE80::1')) },
        { t: 'RTR-1 S0/1/1 = 10.10.3.1/30 + 2001:db8:3::1/126 + FE80::1', w: 2, check: L => all(T().ifc(L.d['RTR-1'], 'Serial0/1/1', '10.10.3.1', '255.255.255.252'), T().v6(L.d['RTR-1'], 'Serial0/1/1', '2001:db8:3::1/126', 'FE80::1')) },
        { t: 'RTR-3 G0/0/0 = 10.10.5.1/24, G0/0/1 = 2001:db8:5::1/64 + FE80::1', w: 2, check: L => all(T().ifc(L.d['RTR-3'], 'GigabitEthernet0/0/0', '10.10.5.1', '255.255.255.0'), T().v6(L.d['RTR-3'], 'GigabitEthernet0/0/1', '2001:db8:5::1/64', 'FE80::1')) },
        { t: 'RTR-3 S0/1/0 = 10.10.3.2/30 + 2001:db8:3::2/126 + FE80::1', w: 2, check: L => all(T().ifc(L.d['RTR-3'], 'Serial0/1/0', '10.10.3.2', '255.255.255.252'), T().v6(L.d['RTR-3'], 'Serial0/1/0', '2001:db8:3::2/126', 'FE80::1')) },
        { t: 'Máy trạm ping được gateway (PC-1, PC-2, PC-4, Laptop B)', check: L => all(ping(L, 'PC-1', '10.10.1.1'), ping(L, 'PC-2', '2001:db8:1::1'), ping(L, 'PC-4', '10.10.5.1'), ping(L, 'Laptop-B', '2001:db8:5::1')) },
        { t: 'RTR-1 ping RTR-2 (10.10.2.1 và 2001:db8:2::1) và RTR-3 (10.10.3.2)', check: L => all(ping(L, 'RTR-1', '10.10.2.1'), ping(L, 'RTR-1', '2001:db8:2::1'), ping(L, 'RTR-1', '10.10.3.2')) }
      ],
      answer: {
        'RTR-2': ['enable', 'configure terminal', 'ipv6 unicast-routing', 'interface g0/0/0', 'ip address 10.10.1.1 255.255.255.0', 'no shutdown', 'exit', 'interface g0/0/1', 'ipv6 address 2001:db8:1::1/64', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit', 'interface s0/1/0', 'ip address 10.10.2.1 255.255.255.252', 'ipv6 address 2001:db8:2::1/126', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit'],
        'RTR-1': ['enable', 'configure terminal', 'ipv6 unicast-routing', 'interface g0/0/0', 'ip address 192.168.1.1 255.255.255.0', 'ipv6 address 2001:db8:4::1/64', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit', 'interface s0/1/0', 'ip address 10.10.2.2 255.255.255.252', 'ipv6 address 2001:db8:2::2/126', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit', 'interface s0/1/1', 'ip address 10.10.3.1 255.255.255.252', 'ipv6 address 2001:db8:3::1/126', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit'],
        'RTR-3': ['enable', 'configure terminal', 'ipv6 unicast-routing', 'interface g0/0/0', 'ip address 10.10.5.1 255.255.255.0', 'no shutdown', 'exit', 'interface g0/0/1', 'ipv6 address 2001:db8:5::1/64', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit', 'interface s0/1/0', 'ip address 10.10.3.2 255.255.255.252', 'ipv6 address 2001:db8:3::2/126', 'ipv6 address FE80::1 link-local', 'no shutdown', 'exit']
      }
    },
    {
      id: 'b1-route', title: 'Định tuyến tĩnh R1 – R2 (cho 4 PC thông nhau)', source: 'Mở rộng từ Bài 1 mẫu 3 · Bài 2 vận dụng 1 (yêu cầu 8)', src: 'ext', skill: 'routing',
      desc: 'IP đã đặt sẵn theo Bài tập mẫu 3. Thêm ip route để PC1–PC4 ping được nhau.',
      brief: '<p>R1, R2 và 4 PC đã cấu hình IP đúng bảng Bài tập mẫu 3. Hiện PC1 chưa ping được PC3 vì mỗi router chỉ biết mạng nối trực tiếp. Hãy thêm <b>định tuyến tĩnh</b> trên cả 2 router (yêu cầu 8 của bài Indigor dùng kỹ năng này) và lưu cấu hình.</p>',
      topo: D.route,
      guide: 'Trên R1 cần đường tới 10.1.1.0/24 và 10.1.2.0/24 qua <code>209.165.200.226</code>. Trên R2 cần đường tới 192.168.10.0/24 và 192.168.11.0/24 qua <code>209.165.200.225</code>. Đừng quên chiều về! Kiểm tra bằng <code>show ip route</code> (dòng bắt đầu bằng S).',
      devices: [
        { id: 'R1', model: '4331', dce: ['Serial0/1/0'], preset: ['enable', 'conf t', 'hostname R1', 'int g0/0/0', 'ip address 192.168.10.1 255.255.255.0', 'no shut', 'int g0/0/1', 'ip address 192.168.11.1 255.255.255.0', 'no shut', 'int s0/1/0', 'ip address 209.165.200.225 255.255.255.252', 'clock rate 2000000', 'no shut', 'end'], presetSave: true },
        { id: 'R2', model: '4331', preset: ['enable', 'conf t', 'hostname R2', 'int g0/0/0', 'ip address 10.1.1.1 255.255.255.0', 'no shut', 'int g0/0/1', 'ip address 10.1.2.1 255.255.255.0', 'no shut', 'int s0/1/0', 'ip address 209.165.200.226 255.255.255.252', 'no shut', 'end'], presetSave: true }
      ],
      pcs: { PC1: { ip: '192.168.10.10', mask: '255.255.255.0', gw: '192.168.10.1' }, PC2: { ip: '192.168.11.10', mask: '255.255.255.0', gw: '192.168.11.1' }, PC3: { ip: '10.1.1.10', mask: '255.255.255.0', gw: '10.1.1.1' }, PC4: { ip: '10.1.2.10', mask: '255.255.255.0', gw: '10.1.2.1' } },
      segs: [['R1:GigabitEthernet0/0/0', 'PC1'], ['R1:GigabitEthernet0/0/1', 'PC2'], ['R2:GigabitEthernet0/0/0', 'PC3'], ['R2:GigabitEthernet0/0/1', 'PC4'], ['R1:Serial0/1/0', 'R2:Serial0/1/0']],
      tasks: [
        { t: 'R1 có tuyến tới 10.1.1.0/24 và 10.1.2.0/24', w: 2, check: L => all(route(L.d.R1, '10.1.1.0', '255.255.255.0'), route(L.d.R1, '10.1.2.0', '255.255.255.0')), hint: '<code>ip route 10.1.1.0 255.255.255.0 209.165.200.226</code> (tương tự cho 10.1.2.0)' },
        { t: 'R2 có tuyến tới 192.168.10.0/24 và 192.168.11.0/24', w: 2, check: L => all(route(L.d.R2, '192.168.10.0', '255.255.255.0'), route(L.d.R2, '192.168.11.0', '255.255.255.0')), hint: 'Trên R2, next-hop là 209.165.200.225.' },
        { t: 'PC1 ping được PC3 (10.1.1.10)', check: L => ping(L, 'PC1', '10.1.1.10') },
        { t: 'PC2 ping được PC4 (10.1.2.10)', check: L => ping(L, 'PC2', '10.1.2.10') },
        { t: 'Lưu cấu hình cả 2 router', check: L => all(T().saved(L.d.R1), T().saved(L.d.R2)) }
      ],
      answer: { R1: ['enable', 'configure terminal', 'ip route 10.1.1.0 255.255.255.0 209.165.200.226', 'ip route 10.1.2.0 255.255.255.0 209.165.200.226', 'end', 'copy running-config startup-config', ''], R2: ['enable', 'configure terminal', 'ip route 192.168.10.0 255.255.255.0 209.165.200.225', 'ip route 192.168.11.0 255.255.255.0 209.165.200.225', 'end', 'copy running-config startup-config', ''] }
    },
    {
      id: 'free', title: 'Lab tự do (sandbox)', source: 'Mở rộng – luyện tập tự do', src: 'ext', skill: 'cli',
      desc: 'Router 4331, Switch 2960 và PC để thử bất kỳ lệnh nào – dùng cho bài Indigor.',
      brief: '<p>Không có đề cố định. Dùng để thử lệnh, luyện chuỗi lệnh bài Indigor (đặt tên, banner, mật khẩu, logging synchronous, IP + description, ip route, lưu cấu hình). Router G0/0/0 nối Switch (Vlan1) và PC; Serial0/1/0 nối router ISP đã cấu hình sẵn <code>192.168.5.2/30</code> (phương án minh hoạ).</p>',
      topo: { w: 760, h: 180, nodes: [{ id: 'PC', t: 'pc', x: 70, y: 70, label: 'PC' }, { id: 'SW', t: 'switch', x: 250, y: 70, label: 'Switch' }, { id: 'R', t: 'router', x: 450, y: 70, label: 'Router' }, { id: 'I', t: 'cloud', x: 660, y: 70, label: 'ISP', sub: '192.168.5.2/30' }], links: [{ a: 'PC', b: 'SW', la: 'NIC', lb: 'Fa0/1' }, { a: 'SW', b: 'R', la: 'Fa0/24', lb: 'G0/0/0' }, { a: 'R', b: 'I', k: 'serial', la: 'S0/1/0' }] },
      devices: [{ id: 'Router', model: '4331', dce: ['Serial0/1/0'] }, { id: 'Switch', model: '2960', upPorts: ['FastEthernet0/1', 'FastEthernet0/24'] }, { id: 'ISP', model: '4331', locked: true, preset: ['enable', 'conf t', 'hostname ISP', 'int s0/1/0', 'ip address 192.168.5.2 255.255.255.252', 'no shut', 'exit', 'ip route 0.0.0.0 0.0.0.0 192.168.5.1', 'end'] }],
      pcs: { PC: { ip: '', mask: '', gw: '', editable: true } },
      segs: [['Router:GigabitEthernet0/0/0', 'Switch:Vlan1', 'PC'], ['Router:Serial0/1/0', 'ISP:Serial0/1/0']],
      tasks: [
        { t: 'Đổi hostname router (bất kỳ tên nào)', check: L => L.d.Router.cfg.hostname !== 'Router' || 'Hostname vẫn là mặc định "Router".' },
        { t: 'Bật logging synchronous trên line console của router', check: L => L.d.Router.cfg.lines.con.sync || 'Chưa có logging synchronous trong line console 0.' },
        { t: 'Router G0/0/0 có IP, có description và đang up', check: L => { const o = L.d.Router.cfg.ifs['GigabitEthernet0/0/0']; return (o.ip && o.desc && !o.shut) || 'G0/0/0 cần ip address, description và no shutdown.'; } },
        { t: 'Router S0/1/0 = 192.168.5.1/30', check: L => T().ifc(L.d.Router, 'Serial0/1/0', '192.168.5.1', '255.255.255.252') },
        { t: 'Default route ra ISP và PC ping được 192.168.5.2', check: L => all(L.d.Router.cfg.routes.some(r => r.net === '0.0.0.0') || 'Thiếu ip route 0.0.0.0 0.0.0.0 192.168.5.2', ping(L, 'PC', '192.168.5.2')), hint: 'Đặt IP cho PC cùng mạng G0/0/0 và gateway = IP G0/0/0.' }
      ],
      answer: { Router: ['enable', 'configure terminal', 'hostname R-Indigor', 'line console 0', 'logging synchronous', 'exit', 'interface g0/0/0', 'description Ket noi SW Tang 1', 'ip address 192.168.2.1 255.255.255.0', 'no shutdown', 'interface s0/1/0', 'description Ket noi Internet', 'ip address 192.168.5.1 255.255.255.252', 'clock rate 2000000', 'no shutdown', 'exit', 'ip route 0.0.0.0 0.0.0.0 192.168.5.2', 'end', 'copy running-config startup-config', ''], 'PC (tab PC)': ['! IP 192.168.2.10 / 255.255.255.0 / Gateway 192.168.2.1'] }
    }
  ];
})(window.NL);
