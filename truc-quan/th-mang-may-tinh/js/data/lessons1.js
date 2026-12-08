/* NetLab – Dữ liệu bài giảng HỌC PHẦN 1: HOẠCH ĐỊNH ĐỊA CHỈ IP
   src: 'doc' = nội dung lấy từ tài liệu Bài 1; 'ext' = kiến thức mở rộng; 'mix' = cả hai */
window.NL = window.NL || {};
(function (NL) {
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const code = s => `<div class="code"><button class="copy">Sao chép</button>${e(s)}</div>`;
  const cmd = id => `<div data-w="cmd" data-id="${id}"></div>`;
  const dg = (k, cap) => `<div data-w="diagram" data-k="${k}" data-cap="${cap || ''}"></div>`;
  NL.h = { e, code, cmd, dg };

  /* ---------------- SƠ ĐỒ ---------------- */
  NL.diagrams = {
    lanwan: { title: 'LAN, WAN và Internet', w: 760, h: 300, zones: [{ x: 10, y: 20, w: 250, h: 260, t: 'LAN Hà Nội' }, { x: 500, y: 20, w: 250, h: 260, t: 'LAN TP.HCM' }],
      nodes: [{ id: 'S1', t: 'switch', x: 135, y: 160, label: 'Switch' }, { id: 'P1', t: 'pc', x: 60, y: 230, label: 'PC' }, { id: 'P2', t: 'laptop', x: 210, y: 232, label: 'Laptop' }, { id: 'R1', t: 'router', x: 135, y: 80, label: 'Router HN' },
        { id: 'NET', t: 'cloud', x: 380, y: 70, label: 'Internet / WAN' }, { id: 'R2', t: 'router', x: 625, y: 80, label: 'Router HCM' }, { id: 'S2', t: 'switch', x: 625, y: 160, label: 'Switch' }, { id: 'P3', t: 'pc', x: 560, y: 230, label: 'PC' }, { id: 'SV', t: 'server', x: 690, y: 228, label: 'Server' }],
      links: [{ a: 'R1', b: 'S1' }, { a: 'S1', b: 'P1' }, { a: 'S1', b: 'P2' }, { a: 'R1', b: 'NET', k: 'serial' }, { a: 'NET', b: 'R2', k: 'serial' }, { a: 'R2', b: 'S2' }, { a: 'S2', b: 'P3' }, { a: 'S2', b: 'SV' }] },
    clientserver: { title: 'Client – Server', w: 560, h: 150, nodes: [{ id: 'C', t: 'pc', x: 80, y: 60, label: 'Client', sub: 'gửi yêu cầu' }, { id: 'S', t: 'switch', x: 280, y: 60, label: 'Switch' }, { id: 'V', t: 'server', x: 470, y: 56, label: 'Server', sub: 'trả lời / cung cấp dịch vụ' }], links: [{ a: 'C', b: 'S' }, { a: 'S', b: 'V' }] },
    b1bt2: { title: 'Bài tập mẫu 2 – PC nối trực tiếp Server', w: 520, h: 140, nodes: [{ id: 'PC0', t: 'pc', x: 90, y: 55, label: 'PC-PT' }, { id: 'SV0', t: 'server', x: 420, y: 52, label: 'Server-PT' }], links: [{ a: 'PC0', b: 'SV0', k: 'cross', la: 'Fa0', lb: 'Fa0', mid: 'Copper Cross-Over' }] },
    b1bt3: { title: 'Bài tập mẫu 3 – 2 Router, 4 Switch, 4 PC', w: 820, h: 330,
      nodes: [{ id: 'R1', t: 'router', x: 270, y: 60, label: 'R1' }, { id: 'R2', t: 'router', x: 550, y: 60, label: 'R2' }, { id: 'S1', t: 'switch', x: 150, y: 170, label: 'S1' }, { id: 'S2', t: 'switch', x: 330, y: 170, label: 'S2' }, { id: 'S3', t: 'switch', x: 490, y: 170, label: 'S3' }, { id: 'S4', t: 'switch', x: 670, y: 170, label: 'S4' },
        { id: 'PC1', t: 'pc', x: 150, y: 260, label: 'PC1', sub: '192.168.10.10/24' }, { id: 'PC2', t: 'pc', x: 330, y: 260, label: 'PC2', sub: '192.168.11.10/24' }, { id: 'PC3', t: 'pc', x: 490, y: 260, label: 'PC3', sub: '10.1.1.10/24' }, { id: 'PC4', t: 'pc', x: 670, y: 260, label: 'PC4', sub: '10.1.2.10/24' }],
      links: [{ a: 'R1', b: 'R2', k: 'serial', la: 'S0/1/0 .225 DCE', lb: 'S0/1/0 .226', mid: '209.165.200.224/30', fa: .32, fb: .32 }, { a: 'R1', b: 'S1', la: 'G0/0/0 .1', fa: .45 }, { a: 'R1', b: 'S2', la: 'G0/0/1 .1', fa: .45 }, { a: 'R2', b: 'S3', la: 'G0/0/0 .1', fa: .45 }, { a: 'R2', b: 'S4', la: 'G0/0/1 .1', fa: .45 }, { a: 'S1', b: 'PC1' }, { a: 'S2', b: 'PC2' }, { a: 'S3', b: 'PC3' }, { a: 'S4', b: 'PC4' }],
      notes: [{ x: 60, y: 120, t: '192.168.10.0/24', a: 'start' }, { x: 300, y: 125, t: '192.168.11.0/24', a: 'start' }, { x: 430, y: 125, t: '10.1.1.0/24', a: 'start' }, { x: 640, y: 120, t: '10.1.2.0/24', a: 'start' }] },
    b1bt4: { title: 'Bài tập mẫu 4 – Dual-Stack', w: 860, h: 360,
      nodes: [{ id: 'R1', t: 'router', x: 430, y: 70, label: 'RTR-1', sub: 'G0/0/0: 192.168.1.1 · 2001:db8:4::1' }, { id: 'R2', t: 'router', x: 190, y: 160, label: 'RTR-2' }, { id: 'R3', t: 'router', x: 670, y: 160, label: 'RTR-3' }, { id: 'CS', t: 'server', x: 430, y: 290, label: 'Corporate Server', sub: '203.0.113.100 · 2001:db8:acad::100' },
        { id: 'A', t: 'pc', x: 50, y: 270, label: 'PC-1 / Laptop A', sub: 'IPv4 10.10.1.0/24' }, { id: 'B', t: 'pc', x: 230, y: 285, label: 'PC-2 / PC-3', sub: 'IPv6 2001:db8:1::/64' }, { id: 'C', t: 'pc', x: 630, y: 285, label: 'PC-4 / Server 1', sub: 'IPv4 10.10.5.0/24' }, { id: 'D', t: 'laptop', x: 800, y: 270, label: 'Laptop B / C', sub: 'IPv6 2001:db8:5::/64' }],
      links: [{ a: 'R1', b: 'R2', k: 'serial', la: 'S0/1/0', lb: 'S0/1/0', mid: '10.10.2.0/30 · 2001:db8:2::/126' }, { a: 'R1', b: 'R3', k: 'serial', la: 'S0/1/1', lb: 'S0/1/0', mid: '10.10.3.0/30 · 2001:db8:3::/126' }, { a: 'R2', b: 'A', lb: '', la: 'G0/0/0' }, { a: 'R2', b: 'B', la: 'G0/0/1' }, { a: 'R3', b: 'C', la: 'G0/0/0' }, { a: 'R3', b: 'D', la: 'G0/0/1' }],
      notes: [{ x: 430, y: 235, t: '(Tài liệu không nêu Corporate Server nối vào đâu)', c: 'var(--warn)' }] },
    b1vd1: { title: 'Bài vận dụng 1 – HQ, BRANCH1, BRANCH2 (sơ đồ tái dựng từ bảng của đề)', w: 840, h: 330,
      nodes: [{ id: 'HQ', t: 'router', x: 420, y: 70, label: 'HQ' }, { id: 'B1', t: 'router', x: 190, y: 170, label: 'BRANCH1' }, { id: 'B2', t: 'router', x: 650, y: 170, label: 'BRANCH2' }, { id: 'PC1', t: 'pc', x: 420, y: 180, label: 'PC1', sub: 'HQ LAN · 20 host' },
        { id: 'PC2', t: 'pc', x: 80, y: 270, label: 'PC2', sub: 'B1 Fa0/0 · 10 host' }, { id: 'PC3', t: 'pc', x: 280, y: 270, label: 'PC3', sub: 'B1 Fa0/1 · 20+X' }, { id: 'PC4', t: 'pc', x: 560, y: 270, label: 'PC4', sub: 'B2 Fa0/0 · 30+X' }, { id: 'PC5', t: 'pc', x: 760, y: 270, label: 'PC5', sub: 'B2 Fa0/1 · 40+X' }],
      links: [{ a: 'HQ', b: 'B1', k: 'serial', la: 'S0/0/0', lb: 'S0/0/0', mid: 'Subnet 5 (2 host)' }, { a: 'HQ', b: 'B2', k: 'serial', la: 'S0/0/1', lb: 'S0/0/1', mid: 'Subnet 6 (2 host)' }, { a: 'HQ', b: 'PC1', la: 'Fa0/1', fa: .5 }, { a: 'B1', b: 'PC2', la: 'Fa0/0' }, { a: 'B1', b: 'PC3', la: 'Fa0/1' }, { a: 'B2', b: 'PC4', la: 'Fa0/0' }, { a: 'B2', b: 'PC5', la: 'Fa0/1' }] },
    b1vd2: { title: 'Bài vận dụng 2 – Mạng doanh nghiệp (tái dựng từ bảng của đề)', w: 860, h: 330,
      nodes: [{ id: 'R1', t: 'router', x: 330, y: 70, label: 'R1' }, { id: 'R2', t: 'router', x: 640, y: 70, label: 'R2' }, { id: 'S1', t: 'switch', x: 160, y: 170, label: 'S1', sub: 'LAN3 /26' }, { id: 'S2', t: 'switch', x: 420, y: 170, label: 'S2', sub: 'LAN2 /20' }, { id: 'S3', t: 'switch', x: 720, y: 170, label: 'S3', sub: 'LAN1 /27' },
        { id: 'P', t: 'pc', x: 60, y: 270, label: 'PC0, PC1, Laptop0', sub: 'DHCP client' }, { id: 'SV', t: 'server', x: 250, y: 266, label: 'Web/DNS + DHCP' }],
      links: [{ a: 'R1', b: 'R2', k: 'serial', la: 'S0/1/0', lb: 'S0/1/0', mid: 'WAN /30' }, { a: 'R1', b: 'S1', la: 'G0/0/0' }, { a: 'R1', b: 'S2', la: 'G0/0/1' }, { a: 'R2', b: 'S3', la: 'G0/0/0' }, { a: 'S1', b: 'P' }, { a: 'S1', b: 'SV' }] },
    route: { title: 'Định tuyến tĩnh giữa R1 và R2', w: 820, h: 210,
      nodes: [{ id: 'L1', t: 'pc', x: 70, y: 60, label: 'LAN 192.168.10.0/24' }, { id: 'L2', t: 'pc', x: 70, y: 160, label: 'LAN 192.168.11.0/24' }, { id: 'R1', t: 'router', x: 270, y: 110, label: 'R1' }, { id: 'R2', t: 'router', x: 550, y: 110, label: 'R2' }, { id: 'L3', t: 'pc', x: 750, y: 60, label: 'LAN 10.1.1.0/24' }, { id: 'L4', t: 'pc', x: 750, y: 160, label: 'LAN 10.1.2.0/24' }],
      links: [{ a: 'L1', b: 'R1', lb: 'G0/0/0' }, { a: 'L2', b: 'R1', lb: 'G0/0/1' }, { a: 'R1', b: 'R2', k: 'serial', la: '.225', lb: '.226', mid: '209.165.200.224/30' }, { a: 'R2', b: 'L3', la: 'G0/0/0' }, { a: 'R2', b: 'L4', la: 'G0/0/1' }] },
    b2bt1: { title: 'Bài 2 – Bài tập mẫu 1', w: 640, h: 200, nodes: [{ id: 'PCA', t: 'pc', x: 70, y: 70, label: 'PC-A', sub: '192.168.1.10/24' }, { id: 'S1', t: 'switch', x: 320, y: 70, label: 'S1 (2960-24TT)', sub: 'VLAN 1: 192.168.1.2/24' }, { id: 'R1', t: 'router', x: 560, y: 70, label: 'R1', sub: 'G0/0/1: 192.168.1.1' }, { id: 'LP', t: 'laptop', x: 320, y: 168, label: 'Laptop (Console)' }],
      links: [{ a: 'PCA', b: 'S1', lb: 'F0/6' }, { a: 'S1', b: 'R1', la: 'F0/5', lb: 'G0/0/1' }, { a: 'LP', b: 'S1', k: 'console', la: 'RS-232', lb: 'Console' }] },
    b2bt2: { title: 'Bài 2 – Bài tập mẫu 2', w: 700, h: 170, nodes: [{ id: 'PC', t: 'pc', x: 60, y: 70, label: 'PC' }, { id: 'S1', t: 'switch', x: 230, y: 70, label: 'S1' }, { id: 'R1', t: 'router', x: 420, y: 70, label: 'R1', sub: 'G0/0/1: 192.168.1.1/24' }, { id: 'ISP', t: 'router', x: 630, y: 70, label: 'ISP' }],
      links: [{ a: 'PC', b: 'S1' }, { a: 'S1', b: 'R1', lb: 'G0/0/1' }, { a: 'R1', b: 'ISP', k: 'serial', la: 'S0/0/0 FEC0:78:0:1::1/64', lb: 'S0/0/0 ::2/64', fa: .35, fb: .3 }] },
    b2vd1: { title: 'Indigor – sơ đồ MINH HOẠ (tài liệu văn bản không kèm hình)', w: 820, h: 300,
      nodes: [{ id: 'NET', t: 'cloud', x: 410, y: 40, label: 'Internet' }, { id: 'R', t: 'router', x: 410, y: 130, label: 'Router 4331' }, { id: 'SS', t: 'switch', x: 150, y: 220, label: 'SW Server' }, { id: 'S1', t: 'switch', x: 410, y: 230, label: 'SW Tầng 1' }, { id: 'S2', t: 'switch', x: 670, y: 220, label: 'SW Tầng 2' }],
      links: [{ a: 'NET', b: 'R', k: 'serial', mid: 'kết nối Internet' }, { a: 'R', b: 'SS' }, { a: 'R', b: 'S1' }, { a: 'R', b: 'S2' }],
      notes: [{ x: 410, y: 292, t: 'Các mạng của đề: 192.168.1.0/24 … 192.168.5.0/24 – việc gán mạng nào cho nhánh nào do sơ đồ của giảng viên quy định', c: 'var(--warn)' }] },
    b2vd2: { title: 'Bài 2 – Vận dụng 2: Ranet', w: 700, h: 200, nodes: [{ id: 'PC', t: 'pc', x: 70, y: 70, label: 'Ranet PC', sub: '192.168.0.200/26' }, { id: 'RA', t: 'router', x: 350, y: 70, label: 'Ranet A (1841)' }, { id: 'RB', t: 'router', x: 630, y: 70, label: 'Ranet B', sub: '10.0.0.2/30' }, { id: 'CT', t: 'laptop', x: 350, y: 165, label: 'Console Terminal' }],
      links: [{ a: 'PC', b: 'RA', lb: 'Fa0/1 .254/26', fb: .35 }, { a: 'RA', b: 'RB', la: 'Fa0/0 10.0.0.1/30', fa: .4 }, { a: 'CT', b: 'RA', k: 'console' }] },
    b2vd3: { title: 'Bài 2 – Vận dụng 3: S1 và S2', w: 700, h: 170, nodes: [{ id: 'PA', t: 'pc', x: 60, y: 70, label: 'PC-A', sub: '192.168.1.10/24' }, { id: 'S1', t: 'switch', x: 260, y: 70, label: 'S1', sub: 'VLAN1 192.168.1.1' }, { id: 'S2', t: 'switch', x: 450, y: 70, label: 'S2', sub: 'VLAN1 192.168.1.2' }, { id: 'PB', t: 'pc', x: 640, y: 70, label: 'PC-B', sub: '192.168.1.11/24' }],
      links: [{ a: 'PA', b: 'S1', lb: 'F0/6' }, { a: 'S1', b: 'S2', la: 'F0/1', lb: 'F0/1' }, { a: 'S2', b: 'PB', la: 'F0/18' }] },
    ap: { title: 'Mạng có Access Point (minh hoạ mở rộng)', w: 700, h: 190, nodes: [{ id: 'R', t: 'router', x: 80, y: 70, label: 'Router', sub: '192.168.1.1' }, { id: 'S', t: 'switch', x: 260, y: 70, label: 'Switch' }, { id: 'AP', t: 'ap', x: 440, y: 70, label: 'Access Point', sub: 'SSID: Lab-WiFi · WPA2' }, { id: 'L1', t: 'laptop', x: 620, y: 40, label: 'Laptop' }, { id: 'L2', t: 'laptop', x: 620, y: 140, label: 'Điện thoại/Laptop' }],
      links: [{ a: 'R', b: 'S' }, { a: 'S', b: 'AP' }, { a: 'AP', b: 'L1', k: 'wifi' }, { a: 'AP', b: 'L2', k: 'wifi' }] }
  };

  /* ================== HỌC PHẦN 1 ================== */
  NL.modules = NL.modules || [];
  NL.modules.push({
    id: 'm1', no: 1, short: 'Học phần 1', title: 'Học phần 1 – Hoạch định địa chỉ IP',
    desc: 'Từ khái niệm mạng, IPv4, nhị phân, subnetting, VLSM, IPv6, DHCP đến sử dụng Cisco Packet Tracer – bám sát tài liệu Bài 1.',
    chapters: [
      /* ---------- CHƯƠNG 1 ---------- */
      { id: 'm1-c1', no: 1, title: 'Kiến thức mạng máy tính căn bản', mins: 35,
        goals: ['Hiểu mạng máy tính, LAN, WAN, Internet bằng ví dụ đời thường', 'Phân biệt Router, Switch, Hub, Access Point, Modem, NIC', 'Hiểu Interface (cổng) và cách đọc tên cổng G0/0/1, F0/6, S0/1/0', 'Hiểu Gateway và giao thức là gì'],
        quiz: ['c1-1', 'c1-2', 'c1-3', 'c1-4', 'c1-5'],
        related: { ex: ['b1-bt2'] },
        sections: [
          { h: 'Vì sao học chương này?', src: 'ext', html: `<p>Hai tài liệu của môn (Bài 1, Bài 2) dùng rất nhiều từ như <i>Router, Switch, Interface, Gateway, Subnet</i> mà không giải thích lại. Chương này là "bảng chữ cái" để bạn đọc hiểu mọi đề thực hành. Toàn bộ chương là <b>kiến thức nền mở rộng</b>.</p>` },
          { h: 'Mạng máy tính là gì?', src: 'ext', html: `<p><b>Mạng máy tính</b> (computer network) là tập hợp các thiết bị (máy tính, điện thoại, máy in, server…) được nối với nhau bằng dây cáp hoặc sóng không dây để <b>trao đổi dữ liệu</b> và <b>dùng chung tài nguyên</b> (máy in, file, Internet).</p>
            <div class="callout"><b>Ví dụ đời thường</b>Mạng giống hệ thống bưu điện: mỗi nhà có một <b>địa chỉ</b> (địa chỉ IP), thư (dữ liệu) được chia thành từng <b>gói</b>, các <b>bưu cục</b> (router) đọc địa chỉ để chuyển tiếp, còn <b>người đưa thư trong khu phố</b> (switch) giao tận cửa từng nhà trong cùng khu.</div>` },
          { h: 'LAN, WAN và Internet', src: 'ext', html: `${dg('lanwan', 'Hai mạng LAN ở hai thành phố nối với nhau qua WAN/Internet')}
            <div class="tw"><table class="stack"><thead><tr><th>Loại</th><th>Tên đầy đủ</th><th>Phạm vi</th><th>Ví dụ trong bài lab</th></tr></thead><tbody>
            <tr><td><b>LAN</b></td><td>Local Area Network – mạng cục bộ</td><td>Một phòng, một tầng, một toà nhà</td><td>Mỗi "phòng" 60 máy trong Bài tập mẫu 1; mạng 192.168.10.0/24 của R1</td></tr>
            <tr><td><b>WAN</b></td><td>Wide Area Network – mạng diện rộng</td><td>Nối các LAN ở xa (chi nhánh, thành phố)</td><td>Đường Serial R1–R2 (209.165.200.224/30); WAN HQ–BRANCH1</td></tr>
            <tr><td><b>Internet</b></td><td>Mạng của các mạng</td><td>Toàn cầu</td><td>"Kết nối Internet" của công ty Indigor (Bài 2)</td></tr></tbody></table></div>` },
          { h: 'Client và Server', src: 'ext', html: `${dg('clientserver')}<p><b>Client</b> (máy khách) là máy <i>gửi yêu cầu</i>; <b>Server</b> (máy chủ) là máy <i>cung cấp dịch vụ</i> và trả lời. Một máy là client hay server tuỳ vai trò, không tuỳ phần cứng.</p>
            <ul><li>Trong Bài tập mẫu 5 (tài liệu): <b>MiniLessons</b> (Windows Server 2016) là <b>DHCP Server</b>; máy Windows 10 <b>OKTOT</b> là <b>DHCP Client</b>.</li><li>Trong Bài vận dụng 2: <b>Web and DNS server</b>, <b>DHCP Server</b> phục vụ PC0, PC1, Laptop0.</li></ul>` },
          { h: 'Các thiết bị mạng', src: 'ext', html: `<div class="tw"><table class="stack"><thead><tr><th>Thiết bị</th><th>Làm gì?</th><th>Hiểu như</th><th>Xuất hiện trong tài liệu</th></tr></thead><tbody>
            <tr><td><b>Router</b> (bộ định tuyến)</td><td>Nối <b>các mạng khác nhau</b> lại, chọn đường đi cho gói tin dựa vào <b>địa chỉ IP</b>. Mỗi cổng router thuộc một mạng riêng.</td><td>Bưu cục chuyển thư giữa các thành phố</td><td>R1, R2, ISP, RTR-1/2/3, HQ, BRANCH, Ranet A (Cisco 4331, 1841)</td></tr>
            <tr><td><b>Switch</b> (bộ chuyển mạch)</td><td>Nối nhiều máy <b>trong cùng một mạng LAN</b>; chuyển dữ liệu đúng tới cổng của máy nhận dựa vào <b>địa chỉ MAC</b>.</td><td>Người đưa thư trong một khu phố</td><td>S1–S4, Cisco Catalyst 2960</td></tr>
            <tr><td><b>Hub</b></td><td>Thiết bị cũ: nhận dữ liệu ở một cổng rồi <b>phát ra tất cả các cổng</b>, không phân biệt máy nhận → chậm, dễ xung đột.</td><td>Cái loa phát thanh của xóm</td><td>Không dùng trong bài lab; chỉ cần nhận biết</td></tr>
            <tr><td><b>Access Point (AP)</b></td><td>Phát sóng Wi-Fi để thiết bị không dây vào được mạng LAN có dây.</td><td>"Cổng" nối mạng không dây với mạng dây</td><td>Mục tiêu "Cấu hình Access Point" (Bài 2)</td></tr>
            <tr><td><b>Modem</b></td><td>Chuyển đổi tín hiệu của nhà mạng (cáp quang/ADSL) thành tín hiệu số Ethernet và ngược lại.</td><td>Phiên dịch giữa đường dây nhà mạng và mạng nhà bạn</td><td>Thiết bị đầu cuối của ISP – kiến thức nền</td></tr>
            <tr><td><b>NIC</b> (card mạng)</td><td>Bộ phận trong máy tính để cắm cáp/nhận Wi-Fi. Mỗi NIC có một địa chỉ MAC.</td><td>Hòm thư của mỗi nhà</td><td>Cột "Interface = NIC" của PC trong mọi bảng IP</td></tr></tbody></table></div>` },
          { h: 'Interface (cổng) là gì? Đọc tên cổng thế nào?', src: 'mix', html: `<p><b>Interface</b> là một <b>cổng giao tiếp</b> của thiết bị, nơi cắm dây và nơi gán địa chỉ IP. Trên router, <b>mỗi interface nối với một mạng khác nhau</b> và cần một IP của mạng đó.</p>
            <div class="tw"><table><thead><tr><th>Tên trong tài liệu</th><th>Tên đầy đủ</th><th>Loại</th><th>Ý nghĩa các con số</th></tr></thead><tbody>
            <tr><td><code>G0/0/1</code></td><td>GigabitEthernet0/0/1</td><td>Ethernet 1 Gbps (cáp đồng/quang)</td><td>slot 0 / subslot 0 / cổng 1 (router 4331)</td></tr>
            <tr><td><code>G0/0</code></td><td>GigabitEthernet0/0</td><td>Ethernet 1 Gbps</td><td>slot 0 / cổng 0 (router đời 1941/2911) – vì vậy tài liệu ghi "G0/0 (hoặc G0/0/0)"</td></tr>
            <tr><td><code>Fa0/1</code>, <code>F0/6</code></td><td>FastEthernet0/1</td><td>Ethernet 100 Mbps</td><td>Router 1841, cổng switch 2960</td></tr>
            <tr><td><code>S0/1/0</code></td><td>Serial0/1/0</td><td>Cổng Serial – nối WAN giữa 2 router</td><td>slot 0 / khe module 1 / cổng 0. Đầu <b>DCE</b> cấp xung nhịp (clock rate)</td></tr>
            <tr><td><code>VLAN 1</code></td><td>interface Vlan1</td><td>Cổng ẢO (SVI) của switch</td><td>Nơi đặt IP quản trị cho switch lớp 2</td></tr></tbody></table></div>
            <div class="callout"><b>Mẹo:</b> Trong Packet Tracer bật <i>Options › Preferences › Always Show Port Labels</i> để thấy tên cổng ngay trên sơ đồ.</div>` },
          { h: 'Gateway là gì?', src: 'mix', html: `<p><b>Default Gateway</b> (cổng mặc định) là <b>địa chỉ IP của cổng router</b> nằm trong cùng mạng với máy tính. Khi máy tính muốn gửi dữ liệu ra <b>mạng khác</b>, nó gửi cho gateway, router sẽ chuyển tiếp giúp.</p>
            <p>Ví dụ trong Bài tập mẫu 3 (tài liệu): <code>PC1 = 192.168.10.10/24</code>, gateway <code>192.168.10.1</code> = IP cổng <code>G0/0/0</code> của <b>R1</b>.</p>
            <div class="callout warn"><b>Quy tắc vàng</b>Gateway phải <b>cùng mạng</b> với IP của máy. PC 192.168.10.10/24 mà đặt gateway 192.168.11.1 → không ra được mạng ngoài.</div>` },
          { h: 'Giao thức mạng là gì?', src: 'ext', html: `<p><b>Giao thức</b> (protocol) là <b>bộ quy tắc</b> để các thiết bị hiểu nhau – giống như hai người phải nói cùng một ngôn ngữ.</p>
            <ul><li><b>IP</b> (Internet Protocol): đánh địa chỉ và chuyển gói tin giữa các mạng. Có 2 phiên bản: IPv4 (Chương 2–4) và IPv6 (Chương 5).</li><li><b>ICMP</b>: dùng cho lệnh <code>ping</code>, <code>traceroute</code> để kiểm tra kết nối.</li><li><b>DHCP</b>: tự động cấp IP cho máy (Chương 6).</li><li><b>ARP</b>: tìm địa chỉ MAC từ địa chỉ IP (vì thế ping đầu tiên trên router thường mất 1 gói ".!!!!").</li><li><b>Telnet/SSH</b>: điều khiển thiết bị từ xa qua mạng (line vty – Học phần 2).</li><li><b>DNS</b>: đổi tên miền thành IP (Preferred DNS 8.8.8.8 trong bài DHCP).</li></ul>` },
          { h: 'Phân biệt Router và Switch', src: 'ext', html: `<div class="tw"><table class="stack"><thead><tr><th>Tiêu chí</th><th>Router</th><th>Switch (2960)</th></tr></thead><tbody>
            <tr><td>Nối</td><td>Các <b>mạng khác nhau</b></td><td>Các máy <b>trong cùng mạng</b></td></tr><tr><td>Dựa vào</td><td>Địa chỉ IP (lớp 3)</td><td>Địa chỉ MAC (lớp 2)</td></tr>
            <tr><td>Mỗi cổng có IP?</td><td>Có – mỗi cổng một mạng</td><td>Không – chỉ 1 IP quản trị trên <code>interface vlan 1</code></td></tr>
            <tr><td>Cổng mặc định khi mới bật</td><td><b>Tắt</b> (shutdown) → phải <code>no shutdown</code></td><td>Cổng vật lý <b>bật sẵn</b>; riêng Vlan1 tắt</td></tr>
            <tr><td>Cần cấu hình định tuyến?</td><td>Có (ip route) để tới mạng không nối trực tiếp</td><td>Không; chỉ cần <code>ip default-gateway</code> để quản trị từ xa</td></tr></tbody></table></div>` }
        ] },

      /* ---------- CHƯƠNG 2 ---------- */
      { id: 'm1-c2', no: 2, title: 'Địa chỉ IPv4', mins: 50,
        goals: ['Hiểu cấu trúc 32 bit – 4 octet của IPv4', 'Đổi thành thạo nhị phân ↔ thập phân', 'Hiểu Network ID, Host ID, Subnet Mask, Broadcast, Default Gateway', 'Phân loại lớp A, B, C, D và nhận biết IP Private theo RFC 1918'],
        quiz: ['c2-1', 'c2-2', 'c2-3', 'c2-4', 'c2-5', 'c2-6'],
        related: { tools: ['ipv4', 'binary', 'mask'] },
        sections: [
          { h: 'IPv4 là gì?', src: 'mix', html: `<p><b>Địa chỉ IPv4</b> là "số nhà" của một cổng mạng. Mỗi interface (NIC của PC, cổng router, Vlan1 của switch) cần một IPv4 duy nhất trong mạng để gửi/nhận dữ liệu.</p><p>Ví dụ từ tài liệu: <code>192.168.10.10</code> (PC1), <code>209.165.200.225</code> (R1 S0/1/0), <code>10.1.1.1</code> (R2 G0/0/0).</p>` },
          { h: 'Cấu trúc 32 bit và 4 octet', src: 'ext', html: `<p>IPv4 dài <b>32 bit</b>, chia thành <b>4 nhóm 8 bit</b> gọi là <b>octet</b>, viết dạng thập phân cách nhau bởi dấu chấm (dotted decimal). Mỗi octet có giá trị <b>0 – 255</b> (vì 8 bit biểu diễn được 2⁸ = 256 giá trị).</p>
            ${code('   192     .   168    .    1     .   130\n11000000 . 10101000 . 00000001 . 10000010\n<-octet 1-> <-octet 2-> <-octet 3-> <-octet 4->')}` },
          { h: 'Đổi nhị phân ↔ thập phân', src: 'ext', html: `<p>Mỗi vị trí trong 8 bit có một <b>trọng số</b>: <code>128 64 32 16 8 4 2 1</code>. </p>
            <h4>Nhị phân → thập phân</h4><p>Cộng trọng số của các bit bằng 1. Ví dụ <code>11000000</code> = 128 + 64 = <b>192</b>; <code>10000010</code> = 128 + 2 = <b>130</b>.</p>
            <h4>Thập phân → nhị phân (phương pháp trừ dần)</h4><ol class="steps"><li>Lấy số cần đổi, so với 128: nếu ≥ 128 thì ghi <b>1</b> và trừ 128; nếu nhỏ hơn ghi <b>0</b>.</li><li>Lặp lại với 64, 32, 16, 8, 4, 2, 1.</li><li>Ví dụ 168: 168−128=40 (1) · 40&lt;64 (0) · 40−32=8 (1) · 8&lt;16 (0) · 8−8=0 (1) · 0 (0) (0) (0) → <code>10101000</code>.</li></ol>
            <div data-w="bin" data-v="168"></div>
            <div class="callout"><b>Phải thuộc lòng</b> 9 giá trị octet của subnet mask: 0, 128, 192, 224, 240, 248, 252, 254, 255 (tương ứng 0 đến 8 bit 1 liên tiếp).</div>` },
          { h: 'Network ID và Host ID', src: 'doc', html: `<p>Một địa chỉ IP gồm 2 phần (theo mục 2.1 của tài liệu):</p><ul><li><b>Network_id</b> – phần MẠNG: các máy cùng mạng có phần này giống nhau.</li><li><b>Host_id</b> – phần MÁY: phân biệt từng máy trong mạng.</li></ul>
            <div class="tw"><table><thead><tr><th>Lớp</th><th>Network_id</th><th>Host_id</th></tr></thead><tbody><tr><td><b>A</b></td><td>Byte 1</td><td>Byte 2, 3, 4</td></tr><tr><td><b>B</b></td><td>Byte 1, 2</td><td>Byte 3, 4</td></tr><tr><td><b>C</b></td><td>Byte 1, 2, 3</td><td>Byte 4</td></tr><tr><td><b>D</b></td><td colspan="2">Dùng cho Multicast (Byte 1 – Byte 4)</td></tr></tbody></table></div>
            <p class="small muted mt">Bảng trích đúng mục 2.1 – Bài 1.</p>` },
          { h: 'Subnet Mask', src: 'ext', html: `<p><b>Subnet mask</b> cho biết <b>bao nhiêu bit đầu</b> của địa chỉ là phần mạng. Mask gồm các bit <b>1 liên tục</b> (phần mạng) rồi các bit <b>0</b> (phần host).</p>
            ${code('255.255.255.0   = 11111111.11111111.11111111.00000000  = /24 (24 bit 1)\n255.255.255.192 = 11111111.11111111.11111111.11000000  = /26\n255.255.255.252 = 11111111.11111111.11111111.11111100  = /30')}
            <p>Cách viết <code>/24</code> gọi là <b>prefix</b> (CIDR). Trên PC và router Cisco, lệnh <code>ip address</code> dùng dạng đầy đủ <code>255.255.255.0</code>; dạng /24 dùng khi ghi chép, tính toán và với IPv6.</p>
            <p><b>Tìm Network ID</b>: thực hiện phép <b>AND</b> từng bit giữa IP và mask (1 AND 1 = 1, các trường hợp khác = 0).</p>` },
          { h: 'Broadcast và Default Gateway', src: 'mix', html: `<ul><li><b>Network ID</b>: phần host <b>toàn bit 0</b> – địa chỉ đầu tiên, đại diện cho cả mạng, không gán cho máy.</li><li><b>Broadcast</b>: phần host <b>toàn bit 1</b> – địa chỉ cuối cùng; gửi tới địa chỉ này thì mọi máy trong mạng đều nhận. Không gán cho máy.</li><li><b>Dải host dùng được</b>: từ Network + 1 đến Broadcast − 1.</li><li><b>Default Gateway</b>: IP cổng router trong cùng mạng (xem Chương 1).</li></ul>
            <p>Ví dụ mạng <code>192.168.10.0/24</code> của tài liệu: Network ID <code>192.168.10.0</code>, Broadcast <code>192.168.10.255</code>, host dùng được <code>.1 – .254</code>; R1 G0/0/0 lấy <code>.1</code>, PC1 lấy <code>.10</code>.</p>` },
          { h: 'Các lớp A, B, C, D (và E)', src: 'mix', html: `<div class="tw"><table class="stack"><thead><tr><th>Lớp</th><th>Octet đầu</th><th>Bit đầu</th><th>Mask mặc định</th><th>Dùng cho</th></tr></thead><tbody>
            <tr><td><b>A</b></td><td>1 – 126</td><td>0</td><td>255.0.0.0 (/8)</td><td>Mạng rất lớn</td></tr><tr><td><b>B</b></td><td>128 – 191</td><td>10</td><td>255.255.0.0 (/16)</td><td>Mạng vừa</td></tr><tr><td><b>C</b></td><td>192 – 223</td><td>110</td><td>255.255.255.0 (/24)</td><td>Mạng nhỏ</td></tr><tr><td><b>D</b></td><td>224 – 239</td><td>1110</td><td>—</td><td>Multicast (tài liệu)</td></tr><tr><td><b>E</b></td><td>240 – 255</td><td>1111</td><td>—</td><td>Dự phòng (mở rộng)</td></tr></tbody></table></div>
            <p class="small muted mt">127.x.x.x dành cho loopback (127.0.0.1). Ngày nay mạng dùng CIDR (prefix tuỳ ý) nên "lớp" chủ yếu giúp nhận biết mask mặc định.</p>` },
          { h: 'IP Private và IP Public – RFC 1918', src: 'doc', html: `<p><b>IP Private</b> (riêng) chỉ dùng trong mạng nội bộ, không đi thẳng ra Internet (phải qua NAT). <b>IP Public</b> (công cộng) là duy nhất toàn cầu. Bảng sau trích đúng tài liệu:</p>
            <div class="tw"><table><thead><tr><th>Lớp</th><th>Số lượng mạng</th><th>Nhóm địa chỉ</th></tr></thead><tbody><tr><td><b>A</b></td><td>1</td><td>Từ <code>10.0.0.0</code> đến <code>10.255.255.255</code></td></tr><tr><td><b>B</b></td><td>16</td><td>Từ <code>172.16.0.0</code> đến <code>172.31.255.255</code></td></tr><tr><td><b>C</b></td><td>256</td><td>Từ <code>192.168.0.0</code> đến <code>192.168.255.255</code></td></tr></tbody></table></div>
            <p class="mt">Áp dụng: các LAN trong tài liệu đều dùng IP private (192.168.x.x, 10.x.x.x, 172.16.x.x). Địa chỉ <code>209.165.200.x</code>, <code>203.0.113.x</code>, <code>198.51.100.x</code> đóng vai IP <i>public</i> trong lab (thực tế 203.0.113.0/24 và 198.51.100.0/24 là dải dành cho tài liệu/ví dụ – RFC 5737).</p>` },
          { h: 'Công cụ: phân tích một địa chỉ IP', src: 'ext', html: `<p>Nhập bất kỳ IP và prefix/mask. Hệ thống tô màu phần mạng/host và giải thích. Thử: <code>192.168.0.200 /26</code> (Ranet PC), <code>172.16.1.25 /20</code> (bài quán cafe).</p><div data-w="ipa"></div>` }
        ] },

      /* ---------- CHƯƠNG 3 ---------- */
      { id: 'm1-c3', no: 3, title: 'Subnetting – Chia mạng con', mins: 70,
        goals: ['Hiểu subnetting là gì và vì sao phải chia mạng', 'Tính được số bit mượn, số subnet, số host, mask mới, bước nhảy', 'Lập bảng Network ID – IP đầu – IP cuối – Broadcast', 'Tự giải bài 192.168.1.0/24 chia 4 mạng × 60 máy như tài liệu'],
        quiz: ['c3-1', 'c3-2', 'c3-3', 'c3-4', 'c3-5', 'c3-6'],
        related: { ex: ['b1-bt1'], tools: ['subnet', 'mask'] },
        sections: [
          { h: 'Subnetting là gì? Vì sao phải chia mạng?', src: 'doc', html: `<p>Tài liệu (mục 2.1): <i>"Phân mạng con là kỹ thuật mượn một số bit đầu trong phần Host_id mặc định để đặt làm định danh cho các mạng con (Network_id mới). Phần bit Host_id mặc định còn lại trở thành Host_id mới."</i></p>
            <p><b>Vì sao?</b> Bài tập mẫu 1 nêu rõ: công ty có 4 phòng, cần <b>"chia tách mạng độc lập để bảo mật và dễ quản trị"</b>. Thêm lợi ích (mở rộng): giảm broadcast làm chậm mạng, tiết kiệm địa chỉ, dễ khoanh vùng sự cố.</p>` },
          { h: 'Mượn bit – bit Network và bit Host', src: 'mix', html: `${code('Mạng gốc /24:  NNNNNNNN.NNNNNNNN.NNNNNNNN.HHHHHHHH   (8 bit host)\nMượn 2 bit:    NNNNNNNN.NNNNNNNN.NNNNNNNN.SSHHHHHH   (S = bit subnet, còn 6 bit host)\n               → prefix mới = /26')}
            <ul><li><b>n</b> = số bit mượn (bit subnet). Mượn càng nhiều → càng nhiều subnet nhưng mỗi subnet càng ít host.</li><li><b>m</b> = số bit host còn lại.</li></ul>` },
          { h: 'Các công thức', src: 'doc', html: `<div class="tw"><table><thead><tr><th>Cần tính</th><th>Công thức</th><th>Ví dụ tài liệu</th></tr></thead><tbody>
            <tr><td>Số subnet</td><td><code>2ⁿ</code> (n = bit mượn)</td><td>n = 2 → 2² = 4 subnet</td></tr><tr><td>Số bit host còn lại</td><td><code>m = (số bit host ban đầu) − n</code></td><td>m = 8 − 2 = 6</td></tr>
            <tr><td>Số host/subnet</td><td><code>2ᵐ − 2</code> (trừ Network và Broadcast)</td><td>2⁶ − 2 = 62</td></tr><tr><td>Prefix mới</td><td><code>prefix cũ + n</code></td><td>/24 + 2 = /26</td></tr>
            <tr><td>Bước nhảy</td><td><code>256 − (octet mask "thú vị")</code> = <code>2ᵐ</code></td><td>256 − 192 = 64</td></tr></tbody></table></div>
            <div class="callout"><b>Chọn n thế nào?</b> Theo số mạng: n nhỏ nhất sao cho 2ⁿ ≥ số mạng cần. Theo số host: m nhỏ nhất sao cho 2ᵐ − 2 ≥ số host; rồi n = bit host ban đầu − m. Luôn kiểm tra CẢ HAI điều kiện.</div>` },
          { h: 'Mask mới, bước nhảy, Network ID, Broadcast, IP đầu/cuối', src: 'ext', html: `<ol class="steps"><li><b>Mask mới</b>: viết prefix mới thành bit 1 rồi đổi sang thập phân. /26 → octet cuối <code>11000000</code> = 192 → <code>255.255.255.192</code>.</li>
            <li><b>Octet "thú vị"</b>: octet đầu tiên của mask không phải 255 (ở /26 là octet 4). Bước nhảy tính ở octet này.</li>
            <li><b>Network ID</b> các subnet: bắt đầu từ Network gốc, cộng dần bước nhảy: 0, 64, 128, 192.</li>
            <li><b>Broadcast</b> = Network ID của subnet <i>kế tiếp</i> − 1 (subnet cuối: .255).</li>
            <li><b>IP đầu</b> = Network + 1; <b>IP cuối</b> = Broadcast − 1.</li></ol><div data-w="masktable" data-from="24" data-to="30"></div>` },
          { h: 'Ví dụ bắt buộc: 192.168.1.0/24 chia 4 mạng, mỗi mạng tối đa 60 máy', src: 'doc', html: `<p>Đây là <b>Bài tập mẫu 1</b> của tài liệu. Bấm "Bước tiếp" để đi qua 8 bước.</p><div data-w="subnetwalk"></div>` },
          { h: 'Tự luyện: điền bảng subnet', src: 'ext', html: `<p>Đề đầu tiên là đúng đề tài liệu. Bấm "Đề mới" để có đề tương tự. Hệ thống chấm từng ô, gợi ý theo bậc và hiện đáp án khi bạn cần.</p><div data-w="subnetex"></div>` },
          { h: 'Mẹo làm bài kiểm tra', src: 'ext', html: `<ul><li>Viết sẵn dãy <code>128 64 32 16 8 4 2 1</code> và bảng 2ⁿ (2, 4, 8, 16, 32, 64, 128, 256) ra nháp.</li><li>Kiểm tra nhanh: Broadcast subnet cuối phải bằng broadcast của mạng gốc (ví dụ .255).</li><li>Lỗi hay gặp: quên trừ 2 khi tính host; lấy 2ⁿ − 2 cho số subnet (sai – số subnet là 2ⁿ); nhầm bước nhảy với số host.</li></ul>` }
        ] },

      /* ---------- CHƯƠNG 4 ---------- */
      { id: 'm1-c4', no: 4, title: 'VLSM – Chia mạng con không đều', mins: 70,
        goals: ['Phân biệt VLSM và FLSM', 'Chọn prefix vừa đủ cho từng mạng theo số host', 'Cấp phát lần lượt, căn biên, tránh chồng lấn', 'Giải bài VLSM theo ngày sinh X của tài liệu và nhận biết điểm bất thường của đề'],
        quiz: ['c4-1', 'c4-2', 'c4-3', 'c4-4', 'c4-5'],
        related: { ex: ['b1-vd1', 'b1-vd2'], tools: ['vlsm'] },
        sections: [
          { h: 'VLSM là gì? Khác gì FLSM?', src: 'ext', html: `<p><b>FLSM</b> (Fixed Length Subnet Mask) chia mọi subnet <b>bằng nhau</b> (Chương 3). <b>VLSM</b> (Variable Length Subnet Mask) cho mỗi mạng một <b>mask khác nhau, vừa đủ</b> số host cần.</p>
            <p>Ví dụ: một LAN cần 60 host, một đường WAN chỉ cần 2 host. FLSM phải cấp mỗi mạng /26 (62 host) → đường WAN lãng phí 60 địa chỉ. VLSM cấp LAN /26 và WAN /30 (2 host).</p>` },
          { h: 'Quy trình VLSM 5 bước', src: 'ext', html: `<ol class="steps"><li><b>Liệt kê</b> các mạng và số host cần (kể cả đường WAN: 2 host).</li><li><b>Sắp xếp</b> từ nhiều host đến ít host (lớn → nhỏ).</li><li><b>Chọn prefix</b>: m nhỏ nhất để 2ᵐ − 2 ≥ số host → prefix = 32 − m, khối = 2ᵐ địa chỉ.</li><li><b>Cấp phát</b> lần lượt từ đầu dải. Subnet sau bắt đầu ngay sau broadcast của subnet trước – và Network ID phải <b>chia hết cho khối</b> của chính nó (căn biên).</li><li><b>Tính</b> Network, mask, IP đầu, IP cuối, Broadcast; <b>kiểm tra</b> không chồng lấn, không vượt mạng gốc.</li></ol>
            <div class="tw"><table><thead><tr><th>Số host cần</th><th>m</th><th>Khối</th><th>Prefix</th><th>Mask</th></tr></thead><tbody>${[[2, 2], [6, 3], [14, 4], [30, 5], [62, 6], [126, 7]].map(([h, m]) => `<tr><td>≤ ${h}</td><td>${m}</td><td>${Math.pow(2, m)}</td><td>/${32 - m}</td><td><code>255.255.255.${256 - Math.pow(2, m)}</code></td></tr>`).join('')}</tbody></table></div>` },
          { h: 'Vì sao sắp xếp lớn → nhỏ? Căn biên là gì?', src: 'ext', html: `<p>Một subnet /26 (khối 64) chỉ được bắt đầu ở .0, .64, .128, .192. Nếu đặt một mạng nhỏ /28 ở .128 trước, mạng /26 tiếp theo không thể bắt đầu ở .144 mà phải nhảy tới .192 → <b>bỏ phí</b> .144–.191. Cấp mạng lớn trước giúp mọi khối nối tiếp nhau khít, không lãng phí.</p>
            <div class="callout warn"><b>Không được</b> để subnet sau bắt đầu ở địa chỉ không chia hết cho khối của nó – khi đó "Network ID" bạn ghi thực chất không phải Network ID, router sẽ báo lỗi.</div>` },
          { h: 'Bài tập VLSM của tài liệu – 192.168.X.0/24', src: 'doc', html: `<p><b>Đề (Bài tập vận dụng 1):</b> dùng <code>192.168.X.0/24</code> (X là ngày sinh). Thứ tự gán subnet theo đề:</p>
            <div class="tw"><table><thead><tr><th>Subnet</th><th>Mạng</th><th>Số host</th></tr></thead><tbody><tr><td>1</td><td>BRANCH2 (Fa0/1)</td><td>40 + X</td></tr><tr><td>2</td><td>BRANCH2 (Fa0/0)</td><td>30 + X</td></tr><tr><td>3</td><td>BRANCH1 (Fa0/0)</td><td>10</td></tr><tr><td>4</td><td>BRANCH1 (Fa0/1)</td><td>20 + X</td></tr><tr><td>5</td><td>WAN HQ – BRANCH1</td><td>2</td></tr><tr><td>6</td><td>WAN HQ – BRANCH2</td><td>2</td></tr><tr><td>7</td><td>HQ (Fa0/1)</td><td>20</td></tr></tbody></table></div>
            ${dg('b1vd1')}
            <div class="callout bad"><b>Điểm bất thường của tài liệu (đã kiểm chứng bằng tính toán)</b><ul><li>X từ 1 đến 10: cấp theo đúng thứ tự đề → <b>vừa đủ</b> (có khoảng trống do căn biên).</li><li>X từ 11 đến 22: theo thứ tự đề thì <b>tràn</b> (Subnet 4 thành /26 phải nhảy tới .192, không còn chỗ cho subnet 5–7); theo chuẩn lớn → nhỏ thì <b>vừa đủ</b>.</li><li>X từ 23 đến 31: BRANCH2 Fa0/1 cần ≥ 63 host → khối 128; tổng cần 312 &gt; 256 → <b>không thể giải</b> trong một /24.</li></ul>Website giữ nguyên đề, hiển thị cả hai cách và nói rõ trường hợp nào không giải được. Hãy hỏi giảng viên cách xử lý được chấp nhận.</div>
            <div data-w="vlsmdoc" data-x="5"></div>` },
          { h: 'Bài vận dụng 2 – quy hoạch IP doanh nghiệp', src: 'doc', html: `<p>Đề cho sẵn các mạng (x = 2 số cuối MSSV): <b>LAN1</b> <code>172.16.x.0/27</code>, <b>LAN2</b> <code>10.x.0.0/20</code>, <b>LAN3</b> <code>10.10.x.0/26</code>, <b>WAN</b> <code>192.168.x.0/30</code>. Đối chiếu prefix trong bảng thiết bị để biết cổng nào thuộc mạng nào:</p>
            <ul><li>R1 G0/0/0 <code>y.y.y.1 /26</code> → LAN3; R1 G0/0/1 <code>/20</code> → LAN2; R1/R2 S0/1/0 <code>/30</code> → WAN; R2 G0/0/0 <code>/27</code> → LAN1.</li><li>Server <code>y.y.y.4 /26</code>, DHCP Server <code>y.y.y.2 /26</code>, gateway <code>y.y.y.1</code> → cùng LAN3 với PC0, PC1, Laptop0 (DHCP client).</li></ul><p>Xem lời giải đầy đủ với x tuỳ chọn trong <a href="#ex-b1-vd2">thư viện bài tập</a>.</p>` }
        ] },

      /* ---------- CHƯƠNG 5 ---------- */
      { id: 'm1-c5', no: 5, title: 'Địa chỉ IPv6', mins: 55,
        goals: ['Hiểu cấu trúc 128 bit, cách viết và rút gọn IPv6', 'Phân biệt Unicast, Multicast, Anycast và các loại Unicast trong tài liệu', 'Hiểu prefix length, link-local làm gateway', 'Đọc hiểu bảng IPv6 của Bài tập mẫu 4 (Dual-Stack)'],
        quiz: ['c5-1', 'c5-2', 'c5-3', 'c5-4', 'c5-5'],
        related: { ex: ['b1-bt4'], tools: ['ipv6'], labs: ['b1-ds'] },
        sections: [
          { h: 'IPv6 là gì? Vì sao cần?', src: 'ext', html: `<p>IPv4 chỉ có khoảng 4,3 tỷ địa chỉ (2³²) – đã cạn. <b>IPv6</b> dài <b>128 bit</b>, có 2¹²⁸ địa chỉ (khoảng 3,4 × 10³⁸). Hiện IPv4 và IPv6 chạy song song – gọi là <b>Dual-Stack</b> (Bài tập mẫu 4: "kết hợp giữa mạng IPv4 cũ và mạng IPv6 mới").</p>` },
          { h: 'Cách viết: 8 nhóm hex', src: 'ext', html: `<p>128 bit chia thành <b>8 nhóm × 16 bit</b>; mỗi nhóm viết bằng <b>4 chữ số hex</b> (0–9, a–f), cách nhau bởi dấu <code>:</code>.</p>${code('2001:0db8:0000:0000:0000:0000:0000:0001\n└──┘ mỗi nhóm = 16 bit = 4 chữ số hex')}` },
          { h: 'Rút gọn địa chỉ – 2 quy tắc', src: 'ext', html: `<ol class="steps"><li><b>Bỏ số 0 đứng đầu</b> mỗi nhóm: <code>0db8 → db8</code>, <code>0000 → 0</code>, <code>0010 → 10</code> (không bỏ số 0 ở cuối!).</li><li><b>Thay MỘT dãy nhóm 0 liên tiếp</b> (dài nhất, ≥ 2 nhóm) bằng <code>::</code>. Chỉ dùng <code>::</code> một lần.</li></ol>${code('2001:0db8:0000:0000:0000:0000:0000:0001\n→ 2001:db8:0:0:0:0:0:1     (quy tắc 1)\n→ 2001:db8::1               (quy tắc 2)')}<div data-w="v6quiz"></div>` },
          { h: 'Ba loại địa chỉ IPv6 (theo tài liệu)', src: 'doc', html: `<div class="tw"><table class="stack"><thead><tr><th>Loại</th><th>Định nghĩa (tài liệu)</th><th>Các dải trong tài liệu</th></tr></thead><tbody>
            <tr><td><b>Unicast</b></td><td>Định danh một giao diện đơn lẻ</td><td>Unspecified <code>::/128</code>; Loopback <code>::1/128</code>; Link-Local <code>FE80::/64</code>; Global Unicast <code>2000::/3</code>; Unique-Local <code>FC00::/7</code>; Compatibility <code>::FFFF:w.x.y.z</code>, <code>::w.x.y.z</code>, <code>2002:W.X.Y.Z::/16</code></td></tr>
            <tr><td><b>Multicast</b></td><td>Định danh một nhóm các giao diện</td><td><code>FF00::/8</code>, <code>FF3x::/12</code>, <code>FF02::1:FF00:0/104</code></td></tr>
            <tr><td><b>Anycast</b></td><td>Định danh một tập hợp giao diện, gói tin được gửi đến giao diện gần nhất</td><td>Dùng chung không gian Unicast</td></tr></tbody></table></div>
            <div class="callout warn"><b>Ghi chú về tài liệu</b>Tài liệu ghi Link-Local là <code>FE80::/64</code>. Theo chuẩn RFC 4291, khối link-local là <code>FE80::/10</code>; trên thực tế mọi link-local đều dùng <code>FE80::/64</code> nên ghi /64 không sai khi cấu hình. Về Anycast: theo RFC 4291 địa chỉ anycast được lấy từ không gian unicast nên không có định dạng riêng – không thể nhìn một địa chỉ mà biết nó là anycast. Chi tiết ở trang Ghi chú về tài liệu.</div>` },
          { h: 'Giải thích từng loại Unicast', src: 'ext', html: `<ul><li><b>Global Unicast</b> (2000::/3): tương đương IP public; ví dụ trong lab dùng <code>2001:db8::/32</code> – dải dành riêng cho tài liệu, ví dụ.</li><li><b>Link-Local</b> (FE80::): chỉ dùng trong một đoạn mạng; mọi interface IPv6 tự có. Router thường đặt tay <code>FE80::1</code> để PC dùng làm gateway cho dễ nhớ.</li><li><b>Unique-Local</b> (FC00::/7): tương đương IP private.</li><li><b>Loopback</b> <code>::1</code> = 127.0.0.1; <b>Unspecified</b> <code>::</code> = 0.0.0.0.</li><li><b>FEC0::/10</b> (site-local) dùng trong Bài 2 mẫu 2 – <b>đã bị loại bỏ</b> từ 2004 (RFC 3879), Packet Tracer vẫn chấp nhận để luyện tập.</li></ul>` },
          { h: 'Prefix length và IPv6 Default Gateway', src: 'mix', html: `<p><b>Prefix length</b> (/64, /126…) giống prefix IPv4: số bit đầu là phần mạng. LAN IPv6 dùng chuẩn <code>/64</code>. Đường nối 2 router trong tài liệu dùng <code>/126</code> (chỉ 4 địa chỉ – tương tự /30 của IPv4).</p>
            <p><b>Default Gateway IPv6</b> của PC trong tài liệu là <code>fe80::1</code> – chính là địa chỉ link-local mà router được đặt bằng lệnh <code>ipv6 address FE80::1 link-local</code>. Dùng link-local làm gateway là cách làm phổ biến vì không đổi khi đổi prefix global.</p>
            <p>Router phải bật <code>ipv6 unicast-routing</code> thì mới <b>chuyển tiếp</b> gói IPv6 giữa các mạng.</p>` },
          { h: 'Giải thích các địa chỉ trong Bài tập mẫu 4', src: 'doc', html: `${dg('b1bt4')}<div class="tw"><table class="stack"><thead><tr><th>Địa chỉ (tài liệu)</th><th>Giải thích</th></tr></thead><tbody>
            <tr><td><code>2001:db8:4::1/64</code> (RTR-1 G0/0/0)</td><td>Global unicast, mạng 2001:db8:4::/64, router lấy host ::1</td></tr>
            <tr><td><code>2001:db8:2::1/126</code> &amp; <code>::2/126</code></td><td>Đường RTR-2 ↔ RTR-1. /126 có 4 địa chỉ ::0–::3; dùng ::1 và ::2</td></tr>
            <tr><td><code>2001:db8:3::1/126</code> &amp; <code>::2/126</code></td><td>Đường RTR-1 ↔ RTR-3</td></tr>
            <tr><td><code>2001:db8:1::10/64</code>, gateway <code>fe80::1</code></td><td>PC-2 trong mạng 2001:db8:1::/64 sau RTR-2 G0/0/1 (link-local FE80::1)</td></tr>
            <tr><td><code>2001:db8:acad::100/64</code></td><td>Corporate Server – dual-stack, có cả 203.0.113.100</td></tr></tbody></table></div>
            <p class="mt">RTR-2 G0/0/0 chỉ có IPv4, G0/0/1 chỉ có IPv6 → mạng của PC-1/Laptop A là IPv4-only, mạng PC-2/PC-3 là IPv6-only. Làm thử trong <a href="#lab-b1-ds">Lab Dual-Stack</a>.</p>` },
          { h: 'Công cụ kiểm tra địa chỉ IPv6', src: 'ext', html: `<div data-w="v6"></div>` }
        ] },

      /* ---------- CHƯƠNG 6 ---------- */
      { id: 'm1-c6', no: 6, title: 'DHCP – Cấp phát địa chỉ IP động', mins: 50,
        goals: ['Hiểu DHCP Server/Client, IP tĩnh và IP động', 'Hiểu Scope, Excluded Address, Gateway, DNS, Lease, quy trình DORA', 'Làm được bài DHCP trên Windows Server 2016 theo tài liệu', 'Dùng ipconfig /release, /renew, /all để kiểm tra'],
        quiz: ['c6-1', 'c6-2', 'c6-3', 'c6-4', 'c6-5'],
        related: { ex: ['b1-bt5', 'b1-vd3'], tools: ['dhcp'] },
        sections: [
          { h: 'DHCP là gì? IP tĩnh và IP động', src: 'ext', html: `<p><b>DHCP</b> (Dynamic Host Configuration Protocol) tự động cấp cho máy: IP, subnet mask, default gateway, DNS. </p><ul><li><b>IP tĩnh (Static)</b>: nhập tay. Dùng cho router, server, máy in – những thiết bị cần địa chỉ cố định.</li><li><b>IP động (Dynamic/DHCP)</b>: máy tự xin. Dùng cho PC, laptop, điện thoại của người dùng – đông, hay thay đổi.</li></ul><p><b>DHCP Server</b> là máy cấp phát; <b>DHCP Client</b> là máy xin IP ("Obtain an IP address automatically").</p>` },
          { h: 'Các khái niệm: Scope, Excluded, Gateway, DNS, Lease', src: 'mix', html: `<div class="tw"><table class="stack"><thead><tr><th>Khái niệm</th><th>Ý nghĩa</th><th>Giá trị trong Bài tập mẫu 5</th></tr></thead><tbody>
            <tr><td><b>Scope</b></td><td>Dải IP server được phép cấp</td><td><code>192.168.1.1 – 192.168.1.60</code>, /24 (tên Scope ví dụ: VungIP)</td></tr>
            <tr><td><b>Excluded</b></td><td>Các IP trong scope KHÔNG được cấp (dành đặt tĩnh)</td><td><code>192.168.1.1 – 192.168.1.10</code> (server dùng .1)</td></tr>
            <tr><td><b>Default Gateway</b> (Option 003 Router)</td><td>Phát kèm cho client</td><td><code>192.168.1.254</code></td></tr>
            <tr><td><b>Preferred DNS</b> (Option 006)</td><td>Máy chủ phân giải tên miền</td><td><code>8.8.8.8</code></td></tr>
            <tr><td><b>Lease</b> (thời hạn thuê)</td><td>IP chỉ được "cho mượn" một thời gian; hết hạn client phải gia hạn</td><td>Mặc định Windows Server: 8 ngày (mở rộng)</td></tr></tbody></table></div>
            <p class="mt">Kết quả: dải cấp 60 địa chỉ − 10 loại trừ = <b>50</b> IP cho client; máy đầu tiên nhận <b>192.168.1.11</b> – đúng như tài liệu.</p>` },
          { h: 'Quy trình cấp phát DORA', src: 'ext', html: `<div data-w="dora"></div>` },
          { h: 'Cấu hình DHCP trên Windows Server 2016 (theo tài liệu)', src: 'doc', html: `<ol class="steps">
            <li><b>Đặt tên &amp; IP tĩnh cho server:</b> Computer name <code>MiniLessons</code>; IP <code>192.168.1.1</code>, mask <code>255.255.255.0</code>, gateway <code>192.168.1.254</code>, DNS <code>8.8.8.8</code>. <i>(Server DHCP luôn phải dùng IP tĩnh.)</i></li>
            <li><b>Cài Role DHCP:</b> Server Manager → Manage → Add Roles and Features → chọn <b>DHCP Server</b> → Install → <b>Complete DHCP configuration</b> → Commit.</li>
            <li><b>Tạo Scope:</b> Tools → DHCP → chuột phải <b>IPv4</b> → <b>New Scope</b> → đặt tên (ví dụ <code>VungIP</code>) → Start <code>192.168.1.1</code>, End <code>192.168.1.60</code>, Length <code>24</code>.</li>
            <li><b>Add Exclusions and Delay:</b> loại trừ <code>192.168.1.1</code> → <code>192.168.1.10</code>.</li>
            <li>Hoàn tất wizard; chuột phải Scope → <b>Activate</b>; cấu hình <b>Scope Options</b>: Router (gateway) <code>192.168.1.254</code>, DNS <code>8.8.8.8</code>.</li>
            <li><b>Trên client Windows 10 (OKTOT):</b> card mạng → IPv4 → <b>Obtain an IP address automatically</b>.</li></ol>` },
          { h: 'Các lệnh ipconfig', src: 'doc', html: `<div class="tw"><table><thead><tr><th>Lệnh</th><th>Tác dụng</th><th>Kết quả mong đợi</th></tr></thead><tbody>
            <tr><td><code>ipconfig /release</code></td><td>Trả lại IP đang thuê</td><td>IP về 0.0.0.0</td></tr><tr><td><code>ipconfig /renew</code></td><td>Xin IP mới (chạy DORA)</td><td>Nhận 192.168.1.11</td></tr><tr><td><code>ipconfig /all</code></td><td>Xem đầy đủ: IP, mask, gateway, DNS, DHCP Server, thời hạn lease, MAC</td><td>DHCP Enabled: Yes; DHCP Server: 192.168.1.1</td></tr></tbody></table></div>
            <div class="callout warn"><b>Nếu nhận IP 169.254.x.x</b>Đó là APIPA – client KHÔNG liên lạc được DHCP server (scope chưa Activate, sai mạng, firewall, dây…). Xem phần Chẩn đoán sự cố.</div>` },
          { h: 'Bài quán cafe (vận dụng 3) và DHCP trên Packet Tracer', src: 'mix', html: `<p><b>Đề:</b> cấp <code>172.16.1.1/20 – 172.16.1.254/20</code> (mask <code>255.255.240.0</code>), loại trừ <code>172.16.1.1 – 172.16.1.10</code>, gateway <code>172.16.1.1</code> (card mạng Firewall), DNS <code>8.8.8.8</code>.</p>
            <p>Lưu ý: với /20 thì Network ID là <code>172.16.0.0</code> (không phải 172.16.1.0) – dải 172.16.1.x nằm trong mạng 172.16.0.0 – 172.16.15.255. Gateway .1 nằm trong dải loại trừ → đúng.</p>
            <p><b>Trên Packet Tracer</b> (mở rộng): Server-PT → tab <b>Services</b> → <b>DHCP</b> → Service On → nhập Default Gateway, DNS Server, Start IP Address, Subnet Mask, Maximum Number of Users → <b>Add/Save</b>. Packet Tracer không có ô "Excluded" như Windows: muốn loại trừ .1–.10 thì đặt Start IP = <code>.11</code> và giảm Maximum Number of Users tương ứng.</p><a class="btn soft sm" href="#tool-dhcp">Mở công cụ DHCP Range</a>` }
        ] },

      /* ---------- CHƯƠNG 7 ---------- */
      { id: 'm1-c7', no: 7, title: 'Cisco Packet Tracer từ con số 0', mins: 60,
        goals: ['Nhận biết 8 khu vực giao diện Packet Tracer theo tài liệu', 'Kéo thả thiết bị, chọn đúng loại cáp, nối dây', 'Cấu hình IP cho PC, Router (tab Config và CLI), Switch', 'Lưu file và kiểm tra kết nối bằng ping / Simple PDU / Simulation'],
        quiz: ['c7-1', 'c7-2', 'c7-3', 'c7-4', 'c7-5'],
        related: { ex: ['b1-bt2', 'b1-bt3'] },
        sections: [
          { h: 'Packet Tracer là gì? Mở phần mềm', src: 'ext', html: `<p><b>Cisco Packet Tracer</b> là phần mềm mô phỏng mạng miễn phí của Cisco (tải qua Cisco Networking Academy – skillsforall.com/netacad.com, cần tài khoản). Bạn vẽ sơ đồ, cấu hình router/switch bằng dòng lệnh như thật và kiểm tra kết nối.</p><ol class="steps"><li>Cài đặt, mở Packet Tracer, đăng nhập tài khoản NetAcad (hoặc Guest nếu phiên bản cho phép).</li><li>Mặc định mở một file trống ở chế độ <b>Logical</b> + <b>Realtime</b>.</li></ol>` },
          { h: 'Giao diện – 8 khu vực (theo tài liệu)', src: 'doc', html: `<p>Bấm vào từng vùng đánh số. Đây là hình minh hoạ bố cục, không phải ảnh chụp màn hình.</p><div data-w="pt"></div>` },
          { h: 'Device-Type và Device-Specific Selection Box', src: 'mix', html: `<p>Ở góc trái dưới (Network Component Box): hàng trên là <b>Device-Type Selection Box</b> – chọn NHÓM (Network Devices → Routers/Switches/Wireless Devices; End Devices; Connections…). Hàng dưới/bên phải là <b>Device-Specific Selection Box</b> – chọn MẪU cụ thể: <code>4331</code>, <code>1841</code>, <code>2960</code>, <code>PC-PT</code>, <code>Server-PT</code>, <code>Laptop-PT</code>…</p>` },
          { h: 'Connections – chọn đúng loại cáp', src: 'mix', html: `<div class="tw"><table class="stack"><thead><tr><th>Cáp trong Packet Tracer</th><th>Dùng khi</th><th>Ví dụ trong tài liệu</th></tr></thead><tbody>
            <tr><td><b>Automatically Choose Connection Type</b> (tia sét vàng)</td><td>Để phần mềm tự chọn – nhanh nhưng không giúp bạn học</td><td>Bài tập mẫu 2 cho phép dùng</td></tr>
            <tr><td><b>Console</b> (xanh nhạt)</td><td>Cổng RS-232 của PC → cổng Console của router/switch</td><td>Laptop → S1 (Bài 2 mẫu 1)</td></tr>
            <tr><td><b>Copper Straight-Through</b></td><td>Thiết bị KHÁC loại: PC–Switch, Switch–Router</td><td>PC-A–S1, S1–R1</td></tr>
            <tr><td><b>Copper Cross-Over</b></td><td>Thiết bị CÙNG loại: PC–PC, PC–Server, Switch–Switch, Router–Router (Ethernet), PC–Router</td><td>PC-PT–Server-PT (Bài tập mẫu 2)</td></tr>
            <tr><td><b>Serial DCE / Serial DTE</b> (tia đỏ)</td><td>Cổng Serial giữa 2 router. Đầu click trước là DCE (có đồng hồ)</td><td>R1 S0/1/0 (DCE) – R2</td></tr></tbody></table></div>
            <div class="callout"><b>Router 4331 chưa có cổng Serial</b>Click router → tab <b>Physical</b> → <b>tắt nguồn</b> → kéo module <code>NIM-2T</code> vào khe trống → bật nguồn lại. Router 1841 dùng module <code>WIC-2T</code>.</div>` },
          { h: 'Realtime và Simulation', src: 'mix', html: `<ul><li><b>Realtime</b>: mạng chạy như thật, gói tin đi tức thì.</li><li><b>Simulation</b>: bấm Play/Capture để xem từng gói (ICMP, ARP, DHCP) đi qua từng thiết bị. Click vào phong bì để xem nội dung từng lớp. Rất tốt để hiểu DORA, ARP.</li></ul>` },
          { h: 'Kéo thả thiết bị và nối dây (Bài tập mẫu 2)', src: 'doc', html: `${dg('b1bt2')}<ol class="steps"><li>Chọn <b>End Devices</b> → kéo <code>PC-PT</code> và <code>Server-PT</code> ra Workspace.</li><li>Chọn <b>Connections</b> (biểu tượng tia sét).</li><li>Chọn <b>Copper Cross-Over</b> (hoặc Automatically Choose Connection Type).</li><li>Click PC → chọn <code>FastEthernet0</code> → click Server → chọn <code>FastEthernet0</code>.</li><li>Chấm ở hai đầu dây chuyển <b>xanh lá</b> = link lên; <b>đỏ</b> = chưa thông (sai cáp hoặc cổng tắt); cam = đang khởi tạo (switch).</li></ol>` },
          { h: 'Cấu hình PC', src: 'doc', html: `<p>Click PC → tab <b>Desktop</b> → <b>IP Configuration</b> → chọn <b>Static</b> → nhập IPv4 Address, Subnet Mask, Default Gateway (Bài tập mẫu 3). Với IPv6: phần IPv6 Configuration bên dưới. Thử ngay với bảng của tài liệu:</p><div data-w="pcconf"></div>` },
          { h: 'Cấu hình Router: tab Config và tab CLI', src: 'doc', html: `<p><b>Cách 1 – tab Config</b> (tài liệu Bài tập mẫu 3): Click Router → <b>Config</b> → chọn Interface (<code>GigabitEthernet0/0/0</code>, <code>GigabitEthernet0/0/1</code>, <code>Serial0/1/0</code>) → nhập IPv4 Address, Subnet Mask, chọn <b>Clock Rate</b> nếu là đầu DCE → tick <b>Port Status: On</b>.</p>
            <p><b>Cách 2 – tab CLI</b> (dùng trong bài kiểm tra): gõ lệnh. Tab Config thực chất cũng sinh ra lệnh – xem ô "Equivalent IOS Commands" ở dưới.</p>${code('Router>enable\nRouter#configure terminal\nRouter(config)#interface g0/0/0\nRouter(config-if)#ip address 192.168.10.1 255.255.255.0\nRouter(config-if)#no shutdown')}
            <p>Luyện ngay trong <a href="#lab-b1-ip">Lab: Đặt IPv4 cho R1, R2</a>.</p>` },
          { h: 'Cấu hình Switch, lưu file, kiểm tra kết nối', src: 'mix', html: `<ul><li><b>Switch 2960</b>: tab CLI → các lệnh ở Học phần 2, Chương 4 (hostname, mật khẩu, <code>interface vlan 1</code>…).</li>
            <li><b>Lưu file</b>: File → Save (Ctrl+S), file đuôi <code>.pkt</code>. Lưu ý: lưu file .pkt KHÁC lưu cấu hình thiết bị – vẫn phải <code>copy running-config startup-config</code> trên từng thiết bị (nếu đề yêu cầu).</li>
            <li><b>Kiểm tra kết nối</b>: PC → Desktop → <b>Command Prompt</b> → <code>ping 192.168.10.1</code>; hoặc dùng <b>Add Simple PDU</b> (phong bì) click nguồn rồi click đích, xem cột Last Status = Successful trong User Created Packet Window.</li></ul>` }
        ] }
    ]
  });
})(window.NL);
