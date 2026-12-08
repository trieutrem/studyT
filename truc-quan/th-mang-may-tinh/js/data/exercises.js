/* NetLab – Thư viện bài tập (đầy đủ bài mẫu, vận dụng, làm thêm của 2 tài liệu) + Ghi chú bất thường của tài liệu */
(function (NL) {
  const { e, code } = NL.h;
  const D = NL.diagrams;
  const tbl = (head, rows) => `<div class="tw"><table class="stack"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${e(head[i])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const c = s => `<code>${e(s)}</code>`;
  const q = s => `<blockquote class="callout doc">${s}</blockquote>`;

  NL.exercises = [
    /* ======================= BÀI 1 – BÀI TẬP MẪU ======================= */
    {
      id: 'b1-bt1', mod: 1, kind: 'Bài tập mẫu 1', title: 'Hoạch định địa chỉ IP cho 4 phòng (192.168.1.0/24)', short: '4 phòng × tối đa 60 máy – chia mạng con đều (FLSM).', tool: 'subnet', lesson: 'm1-c3',
      original: q('Công ty hiện có 04 phòng, mỗi phòng tối đa 60 máy tính. Cần chia tách mạng độc lập để bảo mật và dễ quản trị. Sử dụng đường mạng <b>192.168.1.0/24</b> chia thành các mạng con đáp ứng yêu cầu.'),
      goal: 'Xác định số bit mượn, subnet mask mới, bước nhảy và dải IP của từng phòng.',
      knowledge: ['Cấu trúc IPv4 lớp C (Network_id 3 byte, Host_id 1 byte)', 'Công thức số subnet 2ⁿ và số host 2ᵐ − 2', 'Bước nhảy = 256 − octet mask', 'Network ID / Broadcast / dải IP'],
      diagram: '<p class="small muted">Tài liệu không kèm sơ đồ. Mô hình: 1 mạng 192.168.1.0/24 → 4 phòng độc lập.</p>',
      table: tbl(['Phòng', 'Network ID', 'Dải IP', 'Subnet mask'], [['Phòng 1', c('192.168.1.0/26'), c('192.168.1.1 → 192.168.1.62'), c('255.255.255.192')], ['Phòng 2', c('192.168.1.64/26'), c('192.168.1.65 → 192.168.1.126'), c('255.255.255.192')], ['Phòng 3', c('192.168.1.128/26'), c('192.168.1.129 → 192.168.1.190'), c('255.255.255.192')], ['Phòng 4', c('192.168.1.192/26'), c('192.168.1.193 → 192.168.1.254'), c('255.255.255.192')]]) + '<p class="small muted">Bảng trên là đáp án của tài liệu.</p>',
      devices: 'Giấy, bút (hoặc công cụ Subnet Calculator để kiểm tra lại).',
      steps: ['Xác định lớp mạng: 192.168.1.0/24 là lớp C, mask 255.255.255.0 → còn 8 bit host.', 'Cần 4 mạng con → tìm n nhỏ nhất với 2ⁿ ≥ 4 → <b>n = 2</b>.', 'Số bit host còn lại m = 8 − 2 = 6 → số host/subnet = 2⁶ − 2 = <b>62</b> ≥ 60 ✓.', 'Mask mới: /24 + 2 = <b>/26</b> = 255.255.255.<b>192</b> (11000000).', 'Bước nhảy = 256 − 192 = <b>64</b> → các Network ID: .0, .64, .128, .192.', 'Mỗi subnet: IP đầu = Network + 1, Broadcast = Network kế tiếp − 1, IP cuối = Broadcast − 1.'],
      commands: '<p class="small muted">Bài tính toán – không có câu lệnh. Kiểm tra lại bằng công cụ <a href="#tool-subnet">Subnet Calculator</a>.</p>',
      expected: '4 subnet /26, mỗi subnet 62 host dùng được, đúng bảng của tài liệu.',
      verify: ['Network ID phải chia hết cho 64 ở octet 4.', 'Broadcast của phòng trước + 1 = Network ID của phòng sau (63+1 = 64, 127+1 = 128…).', 'Không phòng nào vượt quá 192.168.1.255.'],
      errors: ['Dùng 2ⁿ − 2 cho số subnet → mượn 3 bit (sai).', 'Quên trừ 2 khi tính host.', 'Viết mask /26 thành 255.255.255.64 (nhầm bước nhảy với mask).', 'Lấy IP cuối là .63 (đó là broadcast).'],
      answer: 'n = 2, m = 6, mask /26 = 255.255.255.192, bước nhảy 64. Bảng 4 phòng như mục 5. Broadcast (tính thêm, tài liệu không ghi): .63, .127, .191, .255.'
    },
    {
      id: 'b1-bt2', mod: 1, kind: 'Bài tập mẫu 2', title: 'Làm quen Packet Tracer – PC nối trực tiếp Server', short: '8 khu vực giao diện + nối PC-PT với Server-PT.', lesson: 'm1-c7',
      original: q('Làm quen giao diện và thiết kế mạng đơn giản gồm 1 PC và 1 Server kết nối trực tiếp. Các khu vực chính: Menu Bar, Main Tool Bar, Common Tools Bar, Logical/Physical Workspace Bar, Workspace, Realtime/Simulation Bar, Network Component Box (Device-Type Selection Box và Device-Specific Selection Box), User Created Packet Window. Thao tác: chọn End Devices → kéo PC-PT và Server-PT ra Workspace → chọn Connections (tia sét) → dùng cáp chéo (Copper Cross-Over) hoặc tự động (Automatically Choose Connection Type) nối hai thiết bị.'),
      goal: 'Nhận biết 8 khu vực của Packet Tracer, đặt thiết bị và nối cáp đúng loại.',
      knowledge: ['Giao diện Packet Tracer', 'Cáp chéo nối 2 thiết bị cùng loại (PC–Server)'],
      diagram: D.b1bt2,
      table: '<p class="small muted">Tài liệu không yêu cầu đặt IP trong bài này. (Mở rộng: muốn ping thử, đặt PC 192.168.1.10/24 và Server 192.168.1.20/24 – đây là gợi ý của website.)</p>',
      devices: ['PC-PT', 'Server-PT', 'Cáp Copper Cross-Over'],
      steps: ['Mở Packet Tracer → File → New.', 'Ở Network Component Box (góc dưới trái) chọn <b>End Devices</b>.', 'Kéo <b>PC-PT</b> và <b>Server-PT</b> vào Workspace.', 'Chọn <b>Connections</b> (biểu tượng tia sét) → chọn <b>Copper Cross-Over</b> (hoặc Automatically Choose Connection Type).', 'Click PC → chọn FastEthernet0 → click Server → chọn FastEthernet0.', 'Quan sát đèn trên dây chuyển xanh.'],
      commands: '<p class="small muted">Thao tác bằng chuột – không có câu lệnh CLI.</p>',
      expected: 'Hai đầu dây có chấm xanh lá (link up).',
      verify: ['Di chuột lên dây để xem loại cáp.', '(Mở rộng) Đặt IP cùng mạng rồi ping từ PC → Server.'],
      errors: ['Dùng cáp Straight-Through → chấm đỏ (PT không tự sửa).', 'Dùng cáp Console nối cổng Ethernet.', 'Nhầm Device-Type Selection Box (hàng loại) với Device-Specific Selection Box (model cụ thể).'],
      answer: 'Cáp: Copper Cross-Over giữa FastEthernet0 của PC-PT và FastEthernet0 của Server-PT. Xem tương tác 8 khu vực trong bài giảng <a href="#m1-c7">Chương 7</a>.'
    },
    {
      id: 'b1-bt3', mod: 1, kind: 'Bài tập mẫu 3', title: 'Đặt địa chỉ IPv4 cho 2 Router – 4 Switch – 4 PC', short: 'Cấu hình IP tĩnh theo bảng quy hoạch, R1–R2 nối serial.', lab: 'b1-ip', lesson: 'm1-c7',
      original: q('Cấu hình IP tĩnh cho mô hình mạng gồm 2 Router (R1, R2), 4 Switch (S1 - S4) và 4 PC (PC1 - PC4).') + tbl(['Device', 'Interface', 'IP Address', 'Subnet Mask', 'Default Gateway'], [['R1', 'G0/0 (hoặc G0/0/0)', '192.168.10.1', '255.255.255.0', 'N/A'], ['', 'G0/1 (hoặc G0/0/1)', '192.168.11.1', '255.255.255.0', 'N/A'], ['', 'S0/1/0 (DCE)', '209.165.200.225', '255.255.255.252', 'N/A'], ['R2', 'G0/0 (hoặc G0/0/0)', '10.1.1.1', '255.255.255.0', 'N/A'], ['', 'G0/1 (hoặc G0/0/1)', '10.1.2.1', '255.255.255.0', 'N/A'], ['', 'S0/1/0', '209.165.200.226', '255.255.255.252', 'N/A'], ['PC1', 'NIC', '192.168.10.10', '255.255.255.0', '192.168.10.1'], ['PC2', 'NIC', '192.168.11.10', '255.255.255.0', '192.168.11.1'], ['PC3', 'NIC', '10.1.1.10', '255.255.255.0', '10.1.1.1'], ['PC4', 'NIC', '10.1.2.10', '255.255.255.0', '10.1.2.1']]),
      goal: 'Đặt IP tĩnh cho PC (Desktop › IP Configuration) và cho Router (tab Config hoặc CLI), bật cổng, đặt Clock Rate ở đầu DCE.',
      knowledge: ['Default Gateway = IP cổng router cùng mạng', 'Mạng /30 cho đường serial', 'Port Status On = no shutdown', 'DCE cần clock rate'],
      diagram: D.b1bt3,
      table: '<p>Dùng nguyên bảng ở mục 1 (đề gốc).</p>',
      devices: ['2 Router ISR 4331 (gắn module NIM-2T cho cổng Serial)', '4 Switch 2960', '4 PC', 'Cáp Straight-Through, cáp Serial DCE (đầu DCE ở R1)'],
      steps: ['Vẽ sơ đồ: R1 – S1 – PC1, R1 – S2 – PC2, R2 – S3 – PC3, R2 – S4 – PC4, R1 S0/1/0 ↔ R2 S0/1/0.', '<b>Trên PC:</b> click PC → Desktop → IP Configuration → Static → nhập IPv4, Subnet Mask, Default Gateway theo bảng.', '<b>Trên Router (tab Config):</b> chọn từng Interface → nhập IPv4 Address, Subnet Mask → tick <b>Port Status: On</b>.', 'Với Serial0/1/0 của R1 (DCE): chọn Clock Rate (ví dụ 2000000).', 'Kiểm tra từng PC ping được gateway của mình.'],
      commands: `! Cách CLI tương đương tab Config (mở rộng – tài liệu dùng tab Config)
R1> enable
R1# configure terminal
R1(config)# interface g0/0/0
R1(config-if)# ip address 192.168.10.1 255.255.255.0
R1(config-if)# no shutdown
R1(config-if)# interface g0/0/1
R1(config-if)# ip address 192.168.11.1 255.255.255.0
R1(config-if)# no shutdown
R1(config-if)# interface s0/1/0
R1(config-if)# ip address 209.165.200.225 255.255.255.252
R1(config-if)# clock rate 2000000
R1(config-if)# no shutdown
R1(config-if)# end

R2(config)# interface g0/0/0
R2(config-if)# ip address 10.1.1.1 255.255.255.0
R2(config-if)# no shutdown
R2(config-if)# interface g0/0/1
R2(config-if)# ip address 10.1.2.1 255.255.255.0
R2(config-if)# no shutdown
R2(config-if)# interface s0/1/0
R2(config-if)# ip address 209.165.200.226 255.255.255.252
R2(config-if)# no shutdown`,
      expected: ['show ip interface brief: các cổng có IP đúng, Status up / Protocol up.', 'PC1 ping 192.168.10.1 thành công; R1 ping 209.165.200.226 thành công.'],
      verify: ['Trên PC: ipconfig.', 'Trên Router: show ip interface brief.', 'Ping từ PC đến gateway của nó.', '(Mở rộng) PC1 ping PC3 chỉ thành công khi có định tuyến – xem lab <a href="#lab-b1-route">định tuyến tĩnh</a>.'],
      errors: ['Quên tick Port Status On / quên no shutdown → cổng administratively down.', 'Gateway của PC đặt nhầm sang IP cổng khác của router.', 'Đặt Clock Rate ở R2 (đầu DTE).', 'Gõ mask /30 thành 255.255.255.0 trên cổng serial.', 'Router 4331 không có cổng Serial vì chưa gắn NIM-2T.'],
      answer: 'Đúng bảng của đề. PC1 ping PC3 KHÔNG được nếu chưa cấu hình định tuyến – đây là điều bình thường (đề chỉ yêu cầu đặt IP).',
      flag: 'Đề ghi cổng "G0/0 (hoặc G0/0/0)": G0/0 là tên trên router 1941/2911, G0/0/0 là tên trên ISR 4331. Website dùng G0/0/0 trong lab.'
    },
    {
      id: 'b1-bt4', mod: 1, kind: 'Bài tập mẫu 4', title: 'Đặt địa chỉ IPv4 và IPv6 – mạng Dual-Stack', short: 'RTR-1, RTR-2, RTR-3 với IPv4 + IPv6 + link-local FE80::1.', lab: 'b1-ds', tool: 'ipv6', lesson: 'm1-c5', flag: 'Tài liệu dùng cùng link-local FE80::1 ở cả hai đầu các đường serial; Corporate Server không gắn vào router nào; đề không cấu hình định tuyến. Xem <a href="#notes">Ghi chú tài liệu</a>.',
      original: q('Triển khai mạng Dual-Stack kết hợp giữa mạng IPv4 cũ và mạng IPv6 mới.') + tbl(['Device', 'Interface', 'Address', 'Mask/Prefix', 'Default Gateway'], [['RTR-1', 'G0/0/0', '192.168.1.1<br>2001:db8:4::1', '255.255.255.0<br>/64', 'N/A'], ['', 'S0/1/0', '10.10.2.2<br>2001:db8:2::2', '255.255.255.252<br>/126', 'N/A'], ['', 'S0/1/1', '10.10.3.1<br>2001:db8:3::1', '255.255.255.252<br>/126', 'N/A'], ['RTR-2', 'G0/0/0', '10.10.1.1', '255.255.255.0', 'N/A'], ['', 'G0/0/1', '2001:db8:1::1', '/64', 'N/A'], ['', 'S0/1/0', '10.10.2.1<br>2001:db8:2::1', '255.255.255.252<br>/126', 'N/A'], ['RTR-3', 'G0/0/0', '10.10.5.1', '255.255.255.0', 'N/A'], ['', 'G0/0/1', '2001:db8:5::1', '/64', 'N/A'], ['', 'S0/1/0', '10.10.3.2<br>2001:db8:3::2', '255.255.255.252<br>/126', 'N/A'], ['PC-1', 'NIC', '10.10.1.10', '255.255.255.0', '10.10.1.1'], ['Laptop A', 'NIC', '10.10.1.20', '255.255.255.0', '10.10.1.1'], ['PC-2', 'NIC', '2001:db8:1::10', '/64', 'fe80::1'], ['PC-3', 'NIC', '2001:db8:1::20', '/64', 'fe80::1'], ['PC-4', 'NIC', '10.10.5.10', '255.255.255.0', '10.10.5.1'], ['Server 1', 'NIC', '10.10.5.20', '255.255.255.0', '10.10.5.1'], ['Laptop B', 'NIC', '2001:db8:5::10', '/64', 'fe80::1'], ['Laptop C', 'NIC', '2001:db8:5::20', '/64', 'fe80::1'], ['Corporate Server', 'NIC', '203.0.113.100<br>2001:db8:acad::100', '255.255.255.0<br>/64', '203.0.113.1<br>fe80::1']]),
      goal: 'Cấu hình đồng thời IPv4 và IPv6 trên router, bật định tuyến IPv6, đặt link-local làm gateway cho máy IPv6.',
      knowledge: ['Dual-Stack', 'ipv6 unicast-routing', 'ipv6 address …/64 và …/126', 'Link-local FE80::1 làm gateway'],
      diagram: D.b1bt4,
      table: '<p>Dùng nguyên bảng ở mục 1.</p>',
      devices: ['3 Router ISR 4331 + NIM-2T', 'Switch 2960', 'PC, Laptop, Server', 'Cáp Serial, Straight-Through'],
      steps: ['Vào Global Config, bật <code>ipv6 unicast-routing</code> trên cả 3 router.', 'Với mỗi cổng: <code>ip address</code> (nếu có IPv4), <code>ipv6 address</code> (nếu có IPv6), <code>ipv6 address FE80::1 link-local</code>, <code>no shutdown</code>.', 'Máy IPv4: đặt IP/mask/gateway trong IP Configuration.', 'Máy IPv6: chọn IPv6 Static, nhập địa chỉ /64 và IPv6 Gateway = fe80::1.', 'Kiểm tra: show ip interface brief, show ipv6 interface brief, ping gateway.'],
      commands: `RTR-2>enable
RTR-2#configure terminal
RTR-2(config)#ipv6 unicast-routing
RTR-2(config)#interface g0/0/0
RTR-2(config-if)#ip address 10.10.1.1 255.255.255.0
RTR-2(config-if)#no shutdown
RTR-2(config-if)#exit
RTR-2(config)#interface g0/0/1
RTR-2(config-if)#ipv6 address 2001:db8:1::1/64
RTR-2(config-if)#ipv6 address FE80::1 link-local
RTR-2(config-if)#no shutdown
RTR-2(config-if)#exit
RTR-2(config)#interface s0/1/0
RTR-2(config-if)#ip address 10.10.2.1 255.255.255.252
RTR-2(config-if)#ipv6 address 2001:db8:2::1/126
RTR-2(config-if)#ipv6 address FE80::1 link-local
RTR-2(config-if)#no shutdown
RTR-2(config-if)#exit

RTR-1>enable
RTR-1#configure terminal
RTR-1(config)#ipv6 unicast-routing
RTR-1(config)#interface g0/0/0
RTR-1(config-if)#ip address 192.168.1.1 255.255.255.0
RTR-1(config-if)#ipv6 address 2001:db8:4::1/64
RTR-1(config-if)#ipv6 address FE80::1 link-local
RTR-1(config-if)#no shutdown
RTR-1(config-if)#exit
RTR-1(config)#interface s0/1/0
RTR-1(config-if)#ip address 10.10.2.2 255.255.255.252
RTR-1(config-if)#ipv6 address 2001:db8:2::2/126
RTR-1(config-if)#ipv6 address FE80::1 link-local
RTR-1(config-if)#no shutdown
RTR-1(config-if)#exit
RTR-1(config)#interface s0/1/1
RTR-1(config-if)#ip address 10.10.3.1 255.255.255.252
RTR-1(config-if)#ipv6 address 2001:db8:3::1/126
RTR-1(config-if)#ipv6 address FE80::1 link-local
RTR-1(config-if)#no shutdown
RTR-1(config-if)#exit

RTR-3>enable
RTR-3#configure terminal
RTR-3(config)#ipv6 unicast-routing
RTR-3(config)#interface g0/0/0
RTR-3(config-if)#ip address 10.10.5.1 255.255.255.0
RTR-3(config-if)#no shutdown
RTR-3(config-if)#exit
RTR-3(config)#interface g0/0/1
RTR-3(config-if)#ipv6 address 2001:db8:5::1/64
RTR-3(config-if)#ipv6 address FE80::1 link-local
RTR-3(config-if)#no shutdown
RTR-3(config-if)#exit
RTR-3(config)#interface s0/1/0
RTR-3(config-if)#ip address 10.10.3.2 255.255.255.252
RTR-3(config-if)#ipv6 address 2001:db8:3::2/126
RTR-3(config-if)#ipv6 address FE80::1 link-local
RTR-3(config-if)#no shutdown
RTR-3(config-if)#exit`,
      expected: ['show ipv6 interface brief liệt kê FE80::1 và địa chỉ global trên mỗi cổng, trạng thái [up/up].', 'PC-2 ping fe80::1 và 2001:db8:1::1 thành công.'],
      verify: ['show ip interface brief', 'show ipv6 interface brief', 'Ping IPv4/IPv6 từ máy trạm tới gateway', 'Ping giữa RTR-1 và RTR-2 qua 10.10.2.1 / 2001:db8:2::1'],
      errors: ['Quên ipv6 unicast-routing → router không chuyển tiếp IPv6.', 'Quên từ khoá link-local → báo lỗi hoặc thành địa chỉ global.', 'Gõ prefix /126 thành /64 trên đường serial.', 'Đặt gateway IPv6 của PC là địa chỉ global thay vì fe80::1 (cũng chạy được nhưng khác đề).'],
      answer: 'Các lệnh ở mục 8 là đáp án của tài liệu. Ping giữa các mạng LAN khác router sẽ chưa thông vì đề không cấu hình định tuyến.'
    },
    {
      id: 'b1-bt5', mod: 1, kind: 'Bài tập mẫu 5', title: 'Cấp phát IP động bằng DHCP (Windows Server 2016)', short: 'Scope 192.168.1.1–60, loại trừ .1–.10, client nhận .11.', tool: 'dhcp', lesson: 'm1-c6',
      original: q('Dãy IP cấp phát: 192.168.1.1/24 - 192.168.1.60/24. Dãy IP loại trừ: 192.168.1.1/24 - 192.168.1.10/24. Default Gateway: 192.168.1.254. Preferred DNS Server: 8.8.8.8. Server Windows Server 2016 tên MiniLessons; client Windows 10 tên OKTOT nhận được IP 192.168.1.11.'),
      goal: 'Cài role DHCP, tạo Scope có dải loại trừ, kích hoạt và kiểm tra client nhận IP.',
      knowledge: ['DHCP DORA', 'Scope, Exclusion, Scope Options (Router 003, DNS 006)', 'ipconfig /release, /renew, /all'],
      diagram: '<p class="small muted">Server MiniLessons (192.168.1.1) và Client OKTOT cùng nối vào một switch, mạng 192.168.1.0/24, gateway 192.168.1.254.</p>',
      table: tbl(['Thiết bị', 'IP', 'Subnet mask', 'Gateway', 'DNS'], [['Server MiniLessons', '192.168.1.1 (tĩnh)', '255.255.255.0', '192.168.1.254', '8.8.8.8'], ['Client OKTOT', 'Tự động (nhận 192.168.1.11)', '255.255.255.0', '192.168.1.254', '8.8.8.8']]),
      devices: ['Máy Windows Server 2016 (MiniLessons)', 'Máy Windows 10 (OKTOT)', 'Switch'],
      steps: ['Đổi Computer name thành <b>MiniLessons</b>; đặt IP tĩnh 192.168.1.1/255.255.255.0, GW 192.168.1.254, DNS 8.8.8.8.', 'Server Manager → Manage → Add Roles and Features → chọn <b>DHCP Server</b> → Install → Complete DHCP configuration → Commit.', 'Tools → DHCP → chuột phải IPv4 → New Scope → tên <b>VungIP</b>.', 'Start 192.168.1.1, End 192.168.1.60, Length 24.', 'Add Exclusions: 192.168.1.1 → 192.168.1.10.', 'Hoàn tất wizard, cấu hình Scope Options (Router 192.168.1.254, DNS 8.8.8.8), chuột phải Scope → <b>Activate</b>.', 'Trên client OKTOT: chọn Obtain an IP address automatically; chạy ipconfig /release, ipconfig /renew, ipconfig /all.'],
      commands: 'C:\\> ipconfig /release\nC:\\> ipconfig /renew\nC:\\> ipconfig /all',
      expected: 'Client nhận IPv4 192.168.1.11, mask 255.255.255.0, gateway 192.168.1.254, DNS 8.8.8.8, DHCP Server 192.168.1.1.',
      verify: ['ipconfig /all hiển thị "DHCP Enabled: Yes" và "DHCP Server: 192.168.1.1".', 'Trên Server: DHCP → Scope → Address Leases thấy OKTOT.'],
      errors: ['Quên Activate scope → client nhận 169.254.x.x.', 'Quên dải loại trừ → client có thể nhận .1 trùng IP server.', 'Không khai báo Scope Options → client có IP nhưng không có gateway/DNS.', 'Server và client khác mạng/khác switch.'],
      answer: 'Số IP cấp được: 60 − 10 = 50 (192.168.1.11 → 192.168.1.60). Client đầu tiên nhận 192.168.1.11. Gateway 192.168.1.254 nằm ngoài scope – hợp lý vì là IP tĩnh của router.'
    },

    /* ======================= BÀI 1 – VẬN DỤNG ======================= */
    {
      id: 'b1-vd1', mod: 1, kind: 'Bài tập vận dụng 1', title: 'VLSM theo ngày sinh – 192.168.X.0/24', short: '3 router HQ/BRANCH1/BRANCH2, 7 subnet, X = ngày sinh.', tool: 'vlsm', lesson: 'm1-c4', flag: 'Với X từ 11 đến 22, cấp phát theo đúng thứ tự Subnet 1→7 của đề bị tràn (phải sắp lớn → nhỏ); với X ≥ 23 đề không giải được. Đề cũng không ghi PC nào thuộc mạng nào. Xem <a href="#notes">Ghi chú tài liệu</a>.',
      original: q('Sử dụng lớp mạng 192.168.X.0/24 (X là ngày sinh) chia mạng con cho mô hình gồm 3 Router (HQ, BRANCH1, BRANCH2) và 5 PC. Yêu cầu host: BRANCH1 Fa0/0: 10; BRANCH1 Fa0/1: 20+X; BRANCH2 Fa0/0: 30+X; BRANCH2 Fa0/1: 40+X; HQ Fa0/1: 20; WAN HQ-BRANCH1: 2; WAN HQ-BRANCH2: 2. Thứ tự gán: Subnet 1→BRANCH2 Fa0/1, 2→BRANCH2 Fa0/0, 3→BRANCH1 Fa0/0, 4→BRANCH1 Fa0/1, 5→WAN HQ-BRANCH1, 6→WAN HQ-BRANCH2, 7→HQ Fa0/1.'),
      goal: 'Chia VLSM, điền bảng quy hoạch cho 3 router và 5 PC.',
      knowledge: ['VLSM: chọn khối 2ᵐ vừa đủ host', 'Căn biên khối', 'Mạng /30 cho WAN'],
      diagram: D.b1vd1,
      table: '<p>Bảng cần điền gồm: HQ (Fa0/1, S0/0/0, S0/0/1), BRANCH1 (Fa0/0, Fa0/1, S0/0/0), BRANCH2 (Fa0/0, Fa0/1, S0/0/1), PC1–PC5. Nhập X ở mục 12 để website tính toàn bộ.</p>',
      devices: ['3 Router (cổng Fa0/x, S0/0/x → ví dụ 1841)', 'Switch, 5 PC', 'Cáp Serial cho 2 đường WAN'],
      steps: ['Thay X vào số host của từng mạng.', 'Với mỗi mạng tìm m nhỏ nhất để 2ᵐ − 2 ≥ số host → prefix = 32 − m.', 'Cộng tổng kích thước khối, kiểm tra ≤ 256.', 'Cấp phát lần lượt (thứ tự của đề, nếu tràn thì sắp lớn → nhỏ), mỗi subnet bắt đầu ở bội số kích thước khối.', 'Tính Network, Broadcast, IP đầu, IP cuối, mask.', 'Điền bảng: cổng router lấy IP đầu, PC lấy IP cuối (quy ước của website), gateway PC = IP cổng router.'],
      commands: '<p class="small muted">Bài tính toán. Sau khi có bảng, cấu hình trên Packet Tracer bằng lệnh <code>ip address</code> + <code>no shutdown</code> cho từng cổng.</p>',
      expected: '7 subnet không chồng lấn, nằm trong 192.168.X.0/24, mỗi subnet đủ host.',
      verify: ['Network ID chia hết cho kích thước khối.', 'Không subnet nào vượt .255.', 'Dùng công cụ <a href="#tool-vlsm">VLSM Calculator</a> để đối chiếu.'],
      errors: ['Chọn khối 32 cho 30+X host khi X > 0 (cần 64).', 'Không căn biên → Network ID sai.', 'Cấp phát cứng theo thứ tự đề khi bị tràn.', 'Đặt PC trùng IP router.'],
      answer: '<div data-w="vlsmdoc" data-x="5"></div>'
    },
    {
      id: 'b1-vd2', mod: 1, kind: 'Bài tập vận dụng 2', title: 'Đặt địa chỉ IP cho hệ thống mạng doanh nghiệp (x = 2 số cuối MSSV)', short: 'LAN1 /27, LAN2 /20, LAN3 /26, WAN /30 + IPv6.', tool: 'ipv4', lesson: 'm1-c4', flag: 'Bảng IPv6 của đề có chỗ mâu thuẫn (R1 S0/1/0 = 2001:db8:2::1 nhưng R2 S0/1/0 = 2001:db8:1::1; R2 G0/0/0 = 2001:db8:2::2 trùng mạng serial của R1), nhiều máy cùng link-local fe80::2, S1–S3 không có IP. Xem <a href="#notes">Ghi chú tài liệu</a>.',
      original: q('Sử dụng phương pháp VLSM quy hoạch IPv4 cho các mạng sau (x là 2 số cuối MSSV): LAN1: 172.16.x.0/27; LAN2: 10.x.0.0/20; LAN3: 10.10.x.0/26; WAN (R1 - R2): 192.168.x.0/30.') + tbl(['Device', 'Interface', 'IP Address / Prefix', 'Default Gateway'], [['R1', 'G0/0/0', 'y.y.y.1 /26<br>2001:db8:acad::1/64<br>fe80::1', 'N/A'], ['', 'G0/0/1', 'y.y.y.1 /20<br>2001:db8:acad:1::1/64<br>fe80::1', 'N/A'], ['', 'S0/1/0', 'y.y.y.1 /30<br>2001:db8:2::1/64<br>fe80::1', 'N/A'], ['R2 (đề ghi: S2)', 'S0/1/0', 'y.y.y.2 /30<br>2001:db8:1::1/64<br>fe80::2', 'N/A'], ['', 'G0/0/0', 'y.y.y.1 /27<br>2001:db8:2::2/64<br>fe80::2', 'N/A'], ['S1, S2, S3', 'VLAN 1', '(trống)', '(trống)'], ['PC0', 'NIC', 'DHCP Client<br>2001:db8:acad::2/64<br>fe80::2', 'fe80::1'], ['PC1', 'NIC', 'DHCP Client<br>2001:db8:acad::3/64<br>fe80::2', 'fe80::1'], ['Laptop0', 'NIC', 'DHCP Client<br>2001:db8:acad::4/64<br>fe80::2', 'fe80::1'], ['Web and DNS server', 'NIC', 'y.y.y.4 /26<br>2001:db8:acad::5/64<br>fe80::2', 'y.y.y.1 /26<br>fe80::1'], ['DHCP Server', 'NIC', 'y.y.y.2 /26<br>2001:db8:acad::6/64<br>fe80::2', 'y.y.y.1 /26<br>fe80::1']]),
      goal: 'Thay x, xác định "y.y.y" của từng cổng dựa vào prefix, hoàn thành bảng IPv4 + IPv6.',
      knowledge: ['Nhận diện mạng theo prefix (/26 → LAN3, /20 → LAN2, /27 → LAN1, /30 → WAN)', 'IP đầu tiên của mạng = Network + 1', 'IPv6 /64, link-local'],
      diagram: D.b1vd2,
      table: '<p>Ví dụ với <b>x = 25</b> (thay bằng MSSV của bạn):</p>' + tbl(['Thiết bị', 'Cổng', 'IPv4', 'Mạng'], [['R1', 'G0/0/0', '10.10.25.1/26', 'LAN3 10.10.25.0/26'], ['R1', 'G0/0/1', '10.25.0.1/20', 'LAN2 10.25.0.0/20'], ['R1', 'S0/1/0', '192.168.25.1/30', 'WAN 192.168.25.0/30'], ['R2', 'S0/1/0', '192.168.25.2/30', 'WAN'], ['R2', 'G0/0/0', '172.16.25.1/27', 'LAN1 172.16.25.0/27'], ['DHCP Server', 'NIC', '10.10.25.2/26, GW 10.10.25.1', 'LAN3'], ['Web and DNS server', 'NIC', '10.10.25.4/26, GW 10.10.25.1', 'LAN3'], ['PC0, PC1, Laptop0', 'NIC', 'Nhận DHCP trong 10.10.25.0/26', 'LAN3']]),
      devices: ['2 Router ISR 4331 + NIM-2T', '3 Switch 2960', 'PC0, PC1, Laptop0', 'Web and DNS server, DHCP Server'],
      steps: ['Thay x vào 4 mạng.', 'Đối chiếu prefix trong bảng để biết mỗi cổng thuộc mạng nào: /26 → LAN3, /20 → LAN2, /27 → LAN1, /30 → WAN.', '"y.y.y.1" = IP khả dụng đầu tiên của mạng đó; ".2", ".4" tương tự.', 'Cấu hình IPv4/IPv6 trên router như các bài trước.', 'Máy chủ đặt tĩnh; PC/Laptop nhận DHCP.'],
      commands: `! Ví dụ x = 25
R1(config)# ipv6 unicast-routing
R1(config)# interface g0/0/0
R1(config-if)# ip address 10.10.25.1 255.255.255.192
R1(config-if)# ipv6 address 2001:db8:acad::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown
R1(config-if)# interface g0/0/1
R1(config-if)# ip address 10.25.0.1 255.255.240.0
R1(config-if)# ipv6 address 2001:db8:acad:1::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown
R1(config-if)# interface s0/1/0
R1(config-if)# ip address 192.168.25.1 255.255.255.252
R1(config-if)# ipv6 address 2001:db8:2::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown`,
      expected: 'Mỗi cổng có IP đúng mạng, ping được thiết bị cùng mạng.',
      verify: ['show ip interface brief / show ipv6 interface brief', 'Ping R1 ↔ R2 qua WAN', 'Máy chủ ping gateway'],
      errors: ['Nhầm mạng của cổng (ví dụ đặt /27 cho G0/0/0 của R1).', 'Mask /20 viết thành 255.255.255.240 (đúng là 255.255.240.0).', 'Gõ x có số 0 đầu (10.05.0.0 – không hợp lệ cách viết).'],
      answer: 'Mask: /26 = 255.255.255.192; /20 = 255.255.240.0; /27 = 255.255.255.224; /30 = 255.255.255.252. Với x bất kỳ: R1 G0/0/0 = 10.10.x.1, R1 G0/0/1 = 10.x.0.1, R1 S0/1/0 = 192.168.x.1, R2 S0/1/0 = 192.168.x.2, R2 G0/0/0 = 172.16.x.1, DHCP Server = 10.10.x.2, Web/DNS = 10.10.x.4. Phần IPv6 giữ nguyên bảng của đề; chỗ mâu thuẫn được ghi riêng.'
    },
    {
      id: 'b1-vd3', mod: 1, kind: 'Bài tập vận dụng 3', title: 'DHCP cho quán cafe – 172.16.1.1/20', short: 'Scope 172.16.1.1–254 mask 255.255.240.0, loại trừ .1–.10.', tool: 'dhcp', lesson: 'm1-c6', flag: 'Network ID thật của 172.16.1.x/20 là 172.16.0.0 (không phải 172.16.1.0). Scope của đề vẫn hợp lệ vì nằm trong 172.16.0.0/20.',
      original: q('Dãy IP cấp phát: 172.16.1.1/20 - 172.16.1.254/20 (Subnet mask: 255.255.240.0). Dãy IP loại trừ: 172.16.1.1/20 - 172.16.1.10/20. Default Gateway: 172.16.1.1 (địa chỉ card mạng Firewall). Preferred DNS Server: 8.8.8.8. Điều chỉnh các máy Client khu vực quán Cafe nhận IP tự động.'),
      goal: 'Tạo scope DHCP đúng mask /20, loại trừ IP của Firewall, client nhận IP tự động.',
      knowledge: ['Mask /20 = 255.255.240.0', 'Exclusion', 'Scope Options'],
      diagram: '<p class="small muted">Firewall (172.16.1.1) – Switch – DHCP Server – các máy khách quán cafe.</p>',
      table: tbl(['Thông số', 'Giá trị'], [['Start IP', '172.16.1.1'], ['End IP', '172.16.1.254'], ['Length / Mask', '20 / 255.255.240.0'], ['Exclusion', '172.16.1.1 → 172.16.1.10'], ['Router (003)', '172.16.1.1'], ['DNS (006)', '8.8.8.8']]),
      devices: ['DHCP Server (Windows Server hoặc Server-PT)', 'Firewall/Router 172.16.1.1', 'Switch, máy client'],
      steps: ['Đặt IP tĩnh cho DHCP Server trong dải loại trừ (ví dụ 172.16.1.2/20 – gợi ý của website).', 'New Scope: Start 172.16.1.1, End 172.16.1.254, Length 20.', 'Exclusion 172.16.1.1 – 172.16.1.10.', 'Scope Options: Router 172.16.1.1, DNS 8.8.8.8 → Activate.', 'Client: Obtain an IP address automatically → ipconfig /renew.'],
      commands: 'C:\\> ipconfig /release\nC:\\> ipconfig /renew\nC:\\> ipconfig /all',
      expected: 'Client đầu tiên nhận 172.16.1.11 / 255.255.240.0, gateway 172.16.1.1, DNS 8.8.8.8.',
      verify: ['ipconfig /all', 'Ping 172.16.1.1 từ client'],
      errors: ['Chọn Length 24 thay vì 20.', 'Quên loại trừ → client nhận 172.16.1.1 trùng Firewall.', 'Server đặt IP ngoài mạng 172.16.0.0/20.'],
      answer: 'Số IP cấp được: 254 − 10 = 244 (172.16.1.11 → 172.16.1.254). Mạng 172.16.0.0/20 có dải 172.16.0.1 – 172.16.15.254, broadcast 172.16.15.255.'
    },

    /* ======================= BÀI 1 – LÀM THÊM ======================= */
    {
      id: 'b1-lt1', mod: 1, kind: 'Bài tập làm thêm 1', title: 'Xây dựng hệ thống mạng cho Cty HQ', short: 'HQ LAN 1/2, Branch LAN 1/2, Internet User, External Web Server.', tool: 'range', lesson: 'm1-c4', flag: 'Đề không cho mask của Internet User (198.51.100.218) và External Web Server (203.0.113.73), không cho mạng WAN HQ–Branch.',
      original: q('Sử dụng Cisco Packet Tracer vẽ lại mô hình mạng từ mạng gốc 192.168.1.0/24 và nhánh 192.168.2.0/24 (HQ LAN 1: 192.168.1.0/26, HQ LAN 2: 192.168.1.64/29, Branch LAN 1: 192.168.2.0/27, Branch LAN 2: 192.168.2.32/28, Internet User: 198.51.100.218, External Web Server: 203.0.113.73). Hoàn thiện bảng quy hoạch địa chỉ IP và cấu hình cho toàn bộ thiết bị (HQ, Branch, PC-1, PC-2, PC-3, Admin, Enterprise Web Server, Branch PC, Branch Server, Internet User, External Web Server).'),
      goal: 'Tính thông số 4 mạng LAN cho sẵn và lập bảng IP.',
      knowledge: ['Network/Broadcast/dải IP', 'Gateway'],
      diagram: '<p class="small muted">Tài liệu không kèm hình. Gợi ý: HQ router nối HQ LAN 1 và HQ LAN 2; Branch router nối Branch LAN 1 và 2; hai router nối nhau và nối Internet.</p>',
      table: tbl(['Mạng', 'Network', 'Mask', 'Dải IP', 'Broadcast'], [['HQ LAN 1', '192.168.1.0/26', '255.255.255.192', '.1 → .62', '192.168.1.63'], ['HQ LAN 2', '192.168.1.64/29', '255.255.255.248', '.65 → .70', '192.168.1.71'], ['Branch LAN 1', '192.168.2.0/27', '255.255.255.224', '.1 → .30', '192.168.2.31'], ['Branch LAN 2', '192.168.2.32/28', '255.255.255.240', '.33 → .46', '192.168.2.47']]),
      devices: ['Router HQ, Router Branch', 'Switch', 'PC-1, PC-2, PC-3, Admin, Enterprise Web Server, Branch PC, Branch Server, Internet User, External Web Server'],
      steps: ['Tính 4 mạng như bảng mục 5.', 'Gán cổng router = IP đầu mỗi LAN; máy chủ/PC lấy IP tiếp theo; gateway = IP router.', 'Chọn một quy ước cho mạng WAN và Internet (đề không cho) và ghi rõ trong bài làm.', 'Cấu hình trên Packet Tracer, kiểm tra ping.'],
      commands: '<p class="small muted">Dùng các lệnh ip address / no shutdown như Bài tập mẫu 3.</p>',
      expected: 'Mỗi máy ping được gateway của mình.',
      verify: ['Network ID là bội số kích thước khối (64, 8, 32, 16).', 'HQ LAN 2 chỉ có 6 host dùng được – đủ cho thiết bị nào?'],
      errors: ['Nhầm /29 có 8 host dùng được (thực tế 6).', 'Dùng .71 cho máy trong HQ LAN 2 (đó là broadcast).'],
      answer: 'Bảng ở mục 5. Ví dụ gán: HQ G0/0/0 = 192.168.1.1/26, HQ G0/0/1 = 192.168.1.65/29, Branch G0/0/0 = 192.168.2.1/27, Branch G0/0/1 = 192.168.2.33/28. Phân bổ máy cụ thể do đề không ghi – website không tự bịa.'
    },
    {
      id: 'b1-lt2', mod: 1, kind: 'Bài tập làm thêm 2', title: 'Triển khai DHCP cho LAN3 (10.10.x.0/26)', short: 'Dùng lại mô hình vận dụng 2, cấp IP động cho LAN3.', tool: 'dhcp', lesson: 'm1-c6',
      original: q('Sử dụng lại mô hình của Bài tập vận dụng 2, triển khai DHCP Server để cấp phát động IP cho vùng LAN3 (10.10.x.0/26).'),
      goal: 'Thiết kế scope DHCP cho mạng /26, tránh trùng IP tĩnh của router và máy chủ.',
      knowledge: ['/26 = 62 host', 'Exclusion cho IP tĩnh'],
      diagram: D.b1vd2,
      table: tbl(['Thông số (x = 25)', 'Gợi ý'], [['Mạng', '10.10.25.0/26 (255.255.255.192)'], ['Gateway (R1 G0/0/0)', '10.10.25.1'], ['DHCP Server', '10.10.25.2'], ['Web and DNS', '10.10.25.4'], ['Scope', '10.10.25.1 – 10.10.25.62, loại trừ .1 – .10 (gợi ý)'], ['DNS', '10.10.25.4 (Web and DNS server)']]),
      devices: ['DHCP Server (Server-PT, tab Services → DHCP)', 'PC0, PC1, Laptop0'],
      steps: ['Trên Server-PT: Services → DHCP → On.', 'Default Gateway = 10.10.x.1, DNS = 10.10.x.4, Start IP = 10.10.x.11, Subnet Mask 255.255.255.192, Maximum users 52.', 'Save. PC: Desktop → IP Configuration → DHCP.'],
      commands: '<p class="small muted">Thao tác trên giao diện Server-PT. Kiểm tra bằng ipconfig trên PC.</p>',
      expected: 'PC0, PC1, Laptop0 nhận IP trong 10.10.x.11 – 10.10.x.62.',
      verify: ['ipconfig trên PC', 'Ping 10.10.x.1'],
      errors: ['Maximum users vượt quá số IP còn lại → cấp IP ngoài mạng.', 'Start IP trùng .2 hoặc .4.'],
      answer: 'Dải loại trừ .1–.10 là gợi ý của website (đề không ghi). Điều quan trọng: không cấp trùng .1, .2, .4.'
    },
    {
      id: 'b1-lt3', mod: 1, kind: 'Bài tập làm thêm 3', title: 'Mô hình hoá mạng gia đình/công ty (Dual-Stack)', short: 'Tự thiết kế, cấu hình IPv4 + IPv6.', tool: 'ipv6', lesson: 'm1-c5',
      original: q('Thiết kế mô hình mạng cho gia đình hoặc công ty trên Cisco Packet Tracer, cấu hình Dual-Stack (IPv4 và IPv6) cho các máy tính và thiết bị mạng.'),
      goal: 'Tự thiết kế và áp dụng cách làm của Bài tập mẫu 4.',
      knowledge: ['Dual-Stack', 'ipv6 unicast-routing', 'Link-local làm gateway'],
      diagram: D.b1bt4,
      table: '<p class="small muted">Bài mở – không có bảng cố định. Gợi ý: LAN 192.168.1.0/24 + 2001:db8:1::/64, router 192.168.1.1 / 2001:db8:1::1 / fe80::1.</p>',
      devices: ['1 Router, 1 Switch, các PC/Laptop (tự chọn)'],
      steps: ['Vẽ sơ đồ.', 'Lập bảng IPv4 + IPv6.', 'Bật ipv6 unicast-routing, cấu hình cổng router.', 'Cấu hình máy trạm IPv4 + IPv6.', 'Ping kiểm tra.'],
      commands: 'Router(config)# ipv6 unicast-routing\nRouter(config)# interface g0/0/0\nRouter(config-if)# ip address 192.168.1.1 255.255.255.0\nRouter(config-if)# ipv6 address 2001:db8:1::1/64\nRouter(config-if)# ipv6 address fe80::1 link-local\nRouter(config-if)# no shutdown',
      expected: 'Máy trạm ping được gateway bằng cả IPv4 và IPv6.',
      verify: ['show ipv6 interface brief', 'ping từ PC'],
      errors: ['Quên ipv6 unicast-routing', 'Đặt gateway IPv6 sai'],
      answer: 'Bài mở; dùng lệnh mẫu ở mục 8 và đối chiếu Bài tập mẫu 4.'
    },
    {
      id: 'b1-lt4', mod: 1, kind: 'Bài tập làm thêm 4', title: 'DHCP Server cho phòng máy HUIT (IPv4 + IPv6)', short: 'Phòng máy tầng 2 tòa A, cấp đồng thời IPv4 và IPv6.', tool: 'dhcp', lesson: 'm1-c6',
      original: q('Vẽ mô hình mạng phòng máy tầng 2 tòa nhà A của HUIT trên Packet Tracer và triển khai DHCP Server cấp phát đồng thời địa chỉ IPv4 và IPv6 cho các máy trạm.'),
      goal: 'Thiết kế mạng phòng máy và cấp IP động cho cả IPv4 lẫn IPv6.',
      knowledge: ['DHCP IPv4', 'Cấp IPv6 tự động (SLAAC/DHCPv6 – kiến thức mở rộng)'],
      diagram: '<p class="small muted">Đề không cung cấp sơ đồ hay số máy cụ thể – tự khảo sát/giả định và ghi rõ.</p>',
      table: '<p class="small muted">Bài mở – tài liệu không cho số liệu.</p>',
      devices: ['Router, Switch, Server-PT (DHCP), các PC'],
      steps: ['Xác định số máy → chọn mạng IPv4 phù hợp (ví dụ /25 cho ≤ 126 máy).', 'Cấu hình DHCP IPv4 trên Server-PT.', '(Mở rộng) IPv6: bật ipv6 unicast-routing, đặt prefix /64 trên router để máy trạm tự cấu hình (SLAAC), hoặc cấu hình DHCPv6 pool trên router.', 'PC chọn DHCP (IPv4) và Automatic (IPv6).'],
      commands: '! Mở rộng – IPv6 tự động bằng SLAAC\nRouter(config)# ipv6 unicast-routing\nRouter(config)# interface g0/0/0\nRouter(config-if)# ipv6 address 2001:db8:a2::1/64\nRouter(config-if)# no shutdown',
      expected: 'Máy trạm nhận cả IPv4 và IPv6 tự động.',
      verify: ['ipconfig /all trên PC'],
      errors: ['Quên ipv6 unicast-routing → router không gửi Router Advertisement.'],
      answer: 'Bài mở. Phần IPv6 tự động là kiến thức mở rộng, không có trong tài liệu.'
    },

    /* ======================= BÀI 2 – MẪU ======================= */
    {
      id: 'b2-bt1', mod: 2, kind: 'Bài tập mẫu 1', title: 'Cấu hình cơ bản Switch 2960-24TT (S1)', short: 'Hostname, banner, mật khẩu, mã hoá, IP VLAN 1, lưu NVRAM.', lab: 'b2-sw', lesson: 'm2-c4',
      original: q('Cấu hình cơ bản trên Cisco Switch (2960-24TT): hostname, banner, các loại password và địa chỉ IP quản trị. PC-A 192.168.1.10/24 nối F0/6 của S1; S1 (VLAN 1) 192.168.1.2/24, F0/5 nối tới G0/0/1 (192.168.1.1) của R1.<br>1. Hostname S1 · 2. Banner "Đây là Switch S1. Chúc bạn một phiên làm việc hiệu quả!" · 3. Console: Cisc0console@ · 4. VTY: Cisc0VTY@ · 5. enable password Cisc0@HuIT · 6. enable secret Cisc0@HuIT@ · 7. Mã hoá tất cả password · 8. IP 192.168.1.2/24 · 9. Lưu vào NVRAM.'),
      goal: 'Thực hiện đủ 9 yêu cầu bằng CLI.',
      knowledge: ['Các chế độ CLI', 'line console / vty', 'enable password vs secret', 'interface vlan 1', 'copy running-config startup-config'],
      diagram: D.b2bt1,
      table: tbl(['Thiết bị', 'Cổng', 'IP', 'Mask'], [['PC-A', 'NIC (→ S1 F0/6)', '192.168.1.10', '255.255.255.0'], ['S1', 'VLAN 1', '192.168.1.2', '255.255.255.0'], ['R1', 'G0/0/1 (→ S1 F0/5)', '192.168.1.1', '255.255.255.0']]),
      devices: ['Switch 2960-24TT', 'Laptop + cáp Console (RS-232)', 'Terminal 9600-8-N-1, Flow Control None'],
      steps: ['Nối cáp Console, mở Terminal 9600 bps, 8 data bits, Parity None, Stop bits 1, Flow Control None.', 'enable → show running-config.', 'configure terminal → hostname S1 → banner motd.', 'line console 0 → password → login → exit; line vty 0 4 → password → login → exit.', 'enable password, enable secret, service password-encryption.', 'interface vlan 1 → ip address → no shutdown → exit → exit.', 'copy running-config startup-config → Enter.'],
      commands: `Switch> enable
Switch# show running-config
Switch# configure terminal
Switch(config)# hostname S1
S1(config)# banner motd "Day la Switch S1. Chuc ban mot phien lam viec hieu qua!"
S1(config)# line console 0
S1(config-line)# password Cisc0console@
S1(config-line)# login
S1(config-line)# exit
S1(config)# line vty 0 4
S1(config-line)# password Cisc0VTY@
S1(config-line)# login
S1(config-line)# exit
S1(config)# enable password Cisc0@HuIT
S1(config)# enable secret Cisc0@HuIT@
S1(config)# service password-encryption
S1(config)# interface vlan 1
S1(config-if)# ip address 192.168.1.2 255.255.255.0
S1(config-if)# no shutdown
S1(config-if)# exit
S1(config)# exit
S1# copy running-config startup-config
Destination filename [startup-config]? [Nhấn Enter]`,
      expected: ['Dấu nhắc đổi thành S1.', 'show running-config: password dạng "7 …", enable secret dạng "5 $1$…".', 'Vlan1 up với IP 192.168.1.2.', 'Thông báo [OK] khi lưu.'],
      verify: ['show running-config', 'show ip interface brief (Vlan1)', 'Thoát ra console → phải nhập Cisc0console@; gõ enable → phải nhập Cisc0@HuIT@', 'Từ PC-A ping 192.168.1.2'],
      errors: ['Gõ hostname ở Switch# (chưa vào config).', 'Quên login → console không hỏi mật khẩu.', 'Nhập enable bằng Cisc0@HuIT (sai – secret được ưu tiên).', 'Gõ nhầm số 0 thành chữ O trong Cisc0.', 'Quên no shutdown ở vlan 1.', 'Không lưu → mất cấu hình khi reload.'],
      answer: 'Chuỗi lệnh ở mục 8 (theo tài liệu). Banner gõ không dấu để tránh lỗi font trên IOS. Làm trực tiếp trong <a href="#lab-b2-sw">Lab S1</a>.'
    },
    {
      id: 'b2-bt2', mod: 2, kind: 'Bài tập mẫu 2', title: 'Cấu hình cơ bản Router R1 + IPv6 với ISP', short: 'Bảo mật R1, G0/0/1 + description, IPv6 FEC0 trên Serial0/0/0.', lab: 'b2-r1', lesson: 'm2-c5', flag: 'Đề ghi nhầm "S1" ở dòng đầu (tài liệu tự ghi chú, phần hướng dẫn đặt R1). Prefix FEC0::/10 (site-local) đã bị loại bỏ theo RFC 3879 – website giữ nguyên để đúng đề.',
      original: q('Cấu hình cơ bản trên Cisco Router: 1. Hostname R1 (đề ghi nhầm S1 ở dòng đầu) · 2. Banner "Đây là Router R1. Chúc bạn một phiên làm việc hiệu quả!" · 3. Console Cisc0console@ · 4. VTY Cisc0VTY@ · 5. enable password Cisc0@HuIT · 6. enable secret Cisc0@HuIT@ · 7. Mã hoá tất cả mật khẩu · 8. IPv4 192.168.1.1/24 + description R1-S1 cho G0/0/1 · 9. IPv6 FEC0:78:0:1::1/64 cho S0/0/0 của R1 · 10. IPv6 FEC0:78:0:1::2/64 cho S0/0/0 của ISP · 11. Lưu cấu hình.'),
      goal: 'Bảo mật router, cấu hình IPv4/IPv6 và kiểm tra kết nối với ISP.',
      knowledge: ['ipv6 unicast-routing', 'description', 'link-local'],
      diagram: D.b2bt2,
      table: tbl(['Thiết bị', 'Cổng', 'Địa chỉ'], [['R1', 'G0/0/1', '192.168.1.1/24 – description R1-S1'], ['R1', 'Serial0/0/0', 'FEC0:78:0:1::1/64, FE80::1 link-local'], ['ISP', 'Serial0/0/0', 'FEC0:78:0:1::2/64']]),
      devices: ['2 Router (R1, ISP) có cổng Serial0/0/0', 'Switch S1, PC', 'Cáp Serial'],
      steps: ['Cấu hình hostname, banner, mật khẩu như switch.', 'ipv6 unicast-routing.', 'G0/0/1: ip address, description, no shutdown.', 'Serial0/0/0: ipv6 address, link-local, no shutdown.', 'Trên ISP: ipv6 unicast-routing, Serial0/0/0 ipv6 address, no shutdown.', 'Lưu cấu hình.'],
      commands: `Router> enable
Router# configure terminal
Router(config)# hostname R1
R1(config)# banner motd "Day la Router R1. Chuc ban mot phien lam viec hieu qua!"
R1(config)# line console 0
R1(config-line)# password Cisc0console@
R1(config-line)# login
R1(config-line)# exit
R1(config)# line vty 0 4
R1(config-line)# password Cisc0VTY@
R1(config-line)# login
R1(config-line)# exit
R1(config)# enable password Cisc0@HuIT
R1(config)# enable secret Cisc0@HuIT@
R1(config)# service password-encryption
R1(config)# ipv6 unicast-routing
R1(config)# interface GigabitEthernet0/0/1
R1(config-if)# ip address 192.168.1.1 255.255.255.0
R1(config-if)# description R1-S1
R1(config-if)# no shutdown
R1(config-if)# exit
R1(config)# interface Serial0/0/0
R1(config-if)# ipv6 address FEC0:78:0:1::1/64
R1(config-if)# ipv6 address FE80::1 link-local
R1(config-if)# no shutdown
R1(config-if)# exit
R1(config)# exit

ISP> enable
ISP# configure terminal
ISP(config)# ipv6 unicast-routing
ISP(config)# interface Serial0/0/0
ISP(config-if)# ipv6 address FEC0:78:0:1::2/64
ISP(config-if)# no shutdown
ISP(config-if)# exit

R1# copy running-config startup-config`,
      expected: ['R1# ping FEC0:78:0:1::2 → !!!!!', 'show ipv6 interface brief: Serial0/0/0 [up/up].'],
      verify: ['show ip interface brief', 'show ipv6 interface brief', 'show running-config | include description', 'ping FEC0:78:0:1::2'],
      errors: ['Quên ipv6 unicast-routing.', 'Quên no shutdown trên ISP.', 'Đặt description ở Global Config.', 'Nhầm cổng Serial0/0/0 với Serial0/1/0 (tuỳ module).'],
      answer: 'Chuỗi lệnh mục 8 theo tài liệu. Thực hành trong <a href="#lab-b2-r1">Lab R1 + ISP</a>.'
    },

    /* ======================= BÀI 2 – VẬN DỤNG ======================= */
    {
      id: 'b2-vd1', mod: 2, kind: 'Bài tập vận dụng 1', title: 'Triển khai hạ tầng mạng cho công ty Indigor', short: 'Router 4331 + Switch 2960, 5 mạng 192.168.1–5.0/24, định tuyến tĩnh.', lab: 'free', lesson: 'm2-c6', flag: 'Tài liệu chỉ mô tả bằng chữ: không có sơ đồ, không ghi mạng nào nối cổng nào, không có mật khẩu cụ thể. Website đưa ra một PHƯƠNG ÁN MINH HOẠ và ghi rõ là giả định.',
      original: q('Thi công hệ thống mạng cho khách hàng sử dụng Cisco Router 4331 series và Cisco Switch Catalyst 2960 kết nối các phân mạng: 192.168.1.0/24, 192.168.2.0/24, 192.168.3.0/24, 192.168.4.0/24, 192.168.5.0/24 (gồm SW Server, SW Tầng 1, SW Tầng 2 và kết nối Internet). Yêu cầu: 1. Đặt tên thiết bị · 2. Banner login · 3. Mật khẩu privilege, console, vty · 4. logging synchronous trên console · 5. service password-encryption · 6. IP + description cổng Router · 7. IP + description cổng Switch · 8. ip route cho mọi máy thông nhau và ra Internet · 9. copy running-config startup-config.'),
      goal: 'Áp dụng toàn bộ kỹ năng: đặt tên, bảo mật, IP, mô tả, định tuyến tĩnh, lưu cấu hình.',
      knowledge: ['banner login', 'logging synchronous', 'description', 'ip route / default route', 'ip default-gateway trên switch'],
      diagram: D.b2vd1,
      table: '<p><b>Phương án minh hoạ (giả định của website):</b></p>' + tbl(['Mạng', 'Dùng cho', 'Gateway (router)'], [['192.168.1.0/24', 'SW Server', '192.168.1.1 – R-Indigor G0/0/0'], ['192.168.2.0/24', 'SW Tầng 1', '192.168.2.1 – R-Indigor G0/0/1'], ['192.168.3.0/24', 'SW Tầng 2', '192.168.3.1 – R-Indigor G0/0/2'], ['192.168.4.0/24', 'Mạng quản trị/dự phòng (giả định)', '—'], ['192.168.5.0/24', 'Kết nối Internet (router ISP)', 'R-Indigor S0/1/0 192.168.5.1, ISP 192.168.5.2']]),
      devices: ['Router ISR 4331 (+NIM-2T)', '3 Switch Catalyst 2960 (SW Server, SW Tầng 1, SW Tầng 2)', 'Máy chủ, PC', 'Router ISP mô phỏng Internet'],
      steps: ['Vẽ sơ đồ và chốt bảng IP (ghi rõ giả định).', 'Trên từng thiết bị: hostname, banner login, enable secret, line console (password, login, logging synchronous), line vty, service password-encryption.', 'Router: IP + description từng cổng, no shutdown.', 'Switch: interface vlan 1 IP + description, ip default-gateway.', 'Router: ip route 0.0.0.0 0.0.0.0 192.168.5.2 (ra Internet); ISP cần route về các mạng 192.168.1–4.0.', 'copy running-config startup-config trên mọi thiết bị.', 'Ping kiểm tra giữa các tầng và ra ISP.'],
      commands: `! Ví dụ trên router (phương án minh hoạ)
Router(config)# hostname R-Indigor
R-Indigor(config)# banner login "Chi danh cho nhan vien Indigor"
R-Indigor(config)# enable secret <mat-khau>
R-Indigor(config)# line console 0
R-Indigor(config-line)# password <mat-khau>
R-Indigor(config-line)# login
R-Indigor(config-line)# logging synchronous
R-Indigor(config-line)# exit
R-Indigor(config)# line vty 0 4
R-Indigor(config-line)# password <mat-khau>
R-Indigor(config-line)# login
R-Indigor(config-line)# exit
R-Indigor(config)# service password-encryption
R-Indigor(config)# interface g0/0/0
R-Indigor(config-if)# description Ket noi SW Server
R-Indigor(config-if)# ip address 192.168.1.1 255.255.255.0
R-Indigor(config-if)# no shutdown
R-Indigor(config-if)# exit
R-Indigor(config)# ip route 0.0.0.0 0.0.0.0 192.168.5.2
R-Indigor(config)# end
R-Indigor# copy running-config startup-config

! Ví dụ trên switch
Switch(config)# hostname SW-Tang1
SW-Tang1(config)# interface vlan 1
SW-Tang1(config-if)# description Quan tri SW Tang 1
SW-Tang1(config-if)# ip address 192.168.2.2 255.255.255.0
SW-Tang1(config-if)# no shutdown
SW-Tang1(config-if)# exit
SW-Tang1(config)# ip default-gateway 192.168.2.1`,
      expected: 'Máy ở mọi tầng ping được nhau và ping được ISP.',
      verify: ['show ip interface brief', 'show ip route (có S* 0.0.0.0/0)', 'ping chéo giữa các mạng', 'show running-config kiểm tra mật khẩu đã mã hoá'],
      errors: ['ISP không có route về mạng nội bộ → ping ra ngoài thất bại.', 'Switch thiếu ip default-gateway → không quản trị từ mạng khác.', 'Quên logging synchronous.', 'banner motd thay vì banner login (đề yêu cầu banner login).'],
      answer: 'Không có đáp án duy nhất vì đề không cho sơ đồ. Dùng phương án minh hoạ ở mục 5 và luyện các lệnh trong <a href="#lab-free">Lab tự do</a>.'
    },
    {
      id: 'b2-vd2', mod: 2, kind: 'Bài tập vận dụng 2', title: 'Cấu hình Router Ranet A (1841)', short: 'Hostname RanetA, 3 mật khẩu, Fa0/0 10.0.0.1/30, Fa0/1 192.168.0.254/26.', lab: 'b2-ranet', lesson: 'm2-c5',
      original: q('Lắp đặt mới Router 1841 (Ranet A) làm Gateway kết nối Ranet PC (192.168.0.200/26 qua cổng Fa0/1) và Router Ranet B (10.0.0.2/30 qua cổng Fa0/0). Cấu hình thông qua máy tính Console Terminal.<br>1. hostname RanetA · 2. enable secret Raneten@blepass1 · 3. console password SinhVienT0t · 4. telnet password r@nettelnetPass2 · 5. Fa0/0 = 10.0.0.1 / 255.255.255.252 · 6. Fa0/1 = 192.168.0.254 / 255.255.255.192 · 7. no shutdown Fa0/0 và Fa0/1.<br>Kiểm tra: từ Ranet A ping 10.0.0.2; từ Ranet PC (gateway 192.168.0.254) telnet 192.168.0.254 và đăng nhập bằng mật khẩu Telnet.'),
      goal: 'Cấu hình router làm gateway và kiểm tra bằng ping, telnet.',
      knowledge: ['Mask /30 và /26', 'line vty', 'Kiểm tra kết nối'],
      diagram: D.b2vd2,
      table: tbl(['Thiết bị', 'Cổng', 'IP', 'Mask', 'Gateway'], [['Ranet A', 'Fa0/0', '10.0.0.1', '255.255.255.252', 'N/A'], ['Ranet A', 'Fa0/1', '192.168.0.254', '255.255.255.192', 'N/A'], ['Ranet B', '—', '10.0.0.2', '255.255.255.252', 'N/A'], ['Ranet PC', 'NIC', '192.168.0.200', '255.255.255.192', '192.168.0.254']]),
      devices: ['Router 1841 (Ranet A), Router Ranet B', 'Ranet PC', 'Console Terminal + cáp console'],
      steps: ['enable → configure terminal → hostname RanetA.', 'enable secret Raneten@blepass1.', 'line console 0 → password SinhVienT0t → login.', 'line vty 0 4 → password r@nettelnetPass2 → login.', 'interface fa0/0 → ip address 10.0.0.1 255.255.255.252 → no shutdown.', 'interface fa0/1 → ip address 192.168.0.254 255.255.255.192 → no shutdown.', 'ping 10.0.0.2; từ PC telnet 192.168.0.254.'],
      commands: `Router> enable
Router# configure terminal
Router(config)# hostname RanetA
RanetA(config)# enable secret Raneten@blepass1
RanetA(config)# line console 0
RanetA(config-line)# password SinhVienT0t
RanetA(config-line)# login
RanetA(config-line)# exit
RanetA(config)# line vty 0 4
RanetA(config-line)# password r@nettelnetPass2
RanetA(config-line)# login
RanetA(config-line)# exit
RanetA(config)# interface fastethernet 0/0
RanetA(config-if)# ip address 10.0.0.1 255.255.255.252
RanetA(config-if)# no shutdown
RanetA(config-if)# exit
RanetA(config)# interface fastethernet 0/1
RanetA(config-if)# ip address 192.168.0.254 255.255.255.192
RanetA(config-if)# no shutdown
RanetA(config-if)# end
RanetA# ping 10.0.0.2`,
      expected: ['ping 10.0.0.2: Success rate ≥ 80% (gói đầu có thể mất do ARP).', 'Telnet từ PC hỏi Password và vào được RanetA>.'],
      verify: ['show ip interface brief', 'ping 10.0.0.2', 'Từ PC: ping 192.168.0.254, telnet 192.168.0.254'],
      errors: ['Gõ SinhVienTot (chữ o) thay vì SinhVienT0t (số 0).', 'Mask /26 gõ thành 255.255.255.0.', 'Quên no shutdown.', 'PC đặt gateway 192.168.0.1 (không thuộc mạng 192.168.0.192/26).'],
      answer: 'Chuỗi lệnh mục 8. Ranet PC 192.168.0.200 thuộc mạng 192.168.0.192/26 (dải .193 – .254), nên gateway .254 hợp lệ. Lưu cấu hình bằng copy running-config startup-config (đề không yêu cầu nhưng nên làm).'
    },
    {
      id: 'b2-vd3', mod: 2, kind: 'Bài tập vận dụng 3', title: 'Cấu hình Switch S1 và S2', short: 'Banner, enable secret, console/vty có history, timeout, logging synchronous.', lab: 'b2-s1s2', lesson: 'm2-c4', flag: 'Đề yêu cầu ip default-gateway 192.168.1.1, trùng IP VLAN 1 của chính S1. Website giữ nguyên đề; điều này không ảnh hưởng ping vì mọi máy cùng một mạng.',
      original: q('Cấu hình 2 Switch S1, S2 nối nhau qua F0/1, nối PC-A (F0/6 của S1) và PC-B (F0/18 của S2).') + tbl(['Device', 'Interface', 'IP Address', 'Subnet Mask'], [['S1', 'VLAN 1', '192.168.1.1', '255.255.255.0'], ['S2', 'VLAN 1', '192.168.1.2', '255.255.255.0'], ['PC-A', 'NIC', '192.168.1.10', '255.255.255.0'], ['PC-B', 'NIC', '192.168.1.11', '255.255.255.0']]) + q('1. Hostname S1, S2 · 2. Banner "Unauthorized access is forbidden" · 3. enable secret Cisc0@HuIT · 4. service password-encryption · 5. line console 0: login, password Cisc0console@, history size 15, exec-timeout 6 45, logging synchronous · 6. line vty 0 15: login, password Cisc0telnet@, history size 15, exec-timeout 8 20, logging synchronous · 7. IP theo bảng + ip default-gateway 192.168.1.1 · 8. Ping PC-A → PC-B.'),
      goal: 'Cấu hình bảo mật line chi tiết và IP quản trị cho 2 switch.',
      knowledge: ['history size', 'exec-timeout phút giây', 'logging synchronous', 'line vty 0 15'],
      diagram: D.b2vd3,
      table: '<p>Dùng bảng ở mục 1.</p>',
      devices: ['2 Switch 2960', 'PC-A, PC-B', 'Cáp Straight-Through (PC–Switch), cáp Cross-Over (Switch–Switch, hoặc để Auto-MDIX)'],
      steps: ['Trên S1: hostname, banner, enable secret, service password-encryption.', 'line console 0 với 5 tham số.', 'line vty 0 15 với 5 tham số.', 'interface vlan 1 → IP → no shutdown; ip default-gateway 192.168.1.1.', 'Lặp lại cho S2 (IP 192.168.1.2).', 'PC-A, PC-B đặt IP. Ping PC-A → PC-B.', 'Lưu cấu hình.'],
      commands: `Switch> enable
Switch# configure terminal
Switch(config)# hostname S1
S1(config)# banner motd "Unauthorized access is forbidden"
S1(config)# enable secret Cisc0@HuIT
S1(config)# service password-encryption
S1(config)# line console 0
S1(config-line)# login
S1(config-line)# password Cisc0console@
S1(config-line)# history size 15
S1(config-line)# exec-timeout 6 45
S1(config-line)# logging synchronous
S1(config-line)# exit
S1(config)# line vty 0 15
S1(config-line)# login
S1(config-line)# password Cisc0telnet@
S1(config-line)# history size 15
S1(config-line)# exec-timeout 8 20
S1(config-line)# logging synchronous
S1(config-line)# exit
S1(config)# interface vlan 1
S1(config-if)# ip address 192.168.1.1 255.255.255.0
S1(config-if)# no shutdown
S1(config-if)# exit
S1(config)# ip default-gateway 192.168.1.1
S1(config)# end
S1# copy running-config startup-config
! S2: giống hệt, thay hostname S2 và ip address 192.168.1.2 255.255.255.0`,
      expected: ['PC-A ping 192.168.1.11: Reply ×4.', 'show running-config: line con 0 có exec-timeout 6 45, history size 15, logging synchronous.'],
      verify: ['show running-config | section line', 'show ip interface brief', 'Ping PC-A → PC-B, PC-A → 192.168.1.1, 192.168.1.2'],
      errors: ['Dùng line vty 0 4 thay vì 0 15.', 'exec-timeout 6:45 (sai cú pháp – phải cách nhau bằng dấu cách).', 'Dùng mật khẩu Telnet Cisc0VTY@ của bài mẫu thay vì Cisc0telnet@.', 'Hai switch cùng IP.'],
      answer: 'Chuỗi lệnh mục 8. Làm trong <a href="#lab-b2-s1s2">Lab S1 & S2</a>.'
    }
  ];

  /* ======================= GHI CHÚ TÀI LIỆU ======================= */
  NL.anomalies = [
    { title: 'Bài VLSM theo ngày sinh: thứ tự gán subnet của đề có thể bị tràn', where: 'Bài 1 – Bài tập vận dụng 1', sev: 'cao', issue: 'Với X từ 11 đến 22, cấp phát theo đúng thứ tự Subnet 1 → 7 làm các subnet cuối không còn chỗ. Với X ≥ 23, tổng khối cần là 312 địa chỉ (> 256) nên không thể chia trong 192.168.X.0/24.', explain: 'Subnet 3 (khối 16) đặt trước Subnet 4 (khối 64) tạo khoảng trống căn biên. Quy tắc VLSM chuẩn là cấp phát từ mạng lớn tới mạng nhỏ. Khi X ≥ 23, BRANCH2 Fa0/1 cần 63+ host → khối 128, cộng các khối còn lại vượt 256.', handling: 'Công cụ và lời giải hiển thị cả 2 cách (thứ tự đề / lớn → nhỏ), tự cảnh báo khi tràn và khi đề không giải được. Không tự đổi đề.' },
    { title: 'Bài VLSM theo ngày sinh: không ghi PC nào thuộc mạng nào', where: 'Bài 1 – Bài tập vận dụng 1', sev: 'tb', issue: 'Bảng cần điền có PC1–PC5 và cổng serial nhưng đề không nói PC nối vào cổng nào, router nào lấy IP nào trên đường WAN.', explain: 'Thiếu sơ đồ trong bản văn bản.', handling: 'Website dùng quy ước ghi rõ: cổng router = IP khả dụng đầu, PC = IP khả dụng cuối, HQ lấy IP đầu trên WAN; PC1→HQ Fa0/1, PC2/PC3→BRANCH1 Fa0/0/Fa0/1, PC4/PC5→BRANCH2 Fa0/0/Fa0/1. Nếu giảng viên có sơ đồ khác, làm theo sơ đồ của giảng viên.' },
    { title: 'Bảng IPv6 của bài doanh nghiệp không nhất quán', where: 'Bài 1 – Bài tập vận dụng 2', sev: 'cao', issue: 'R1 S0/1/0 = 2001:db8:2::1/64 nhưng đầu bên kia R2 S0/1/0 = 2001:db8:1::1/64 (khác mạng). R2 G0/0/0 = 2001:db8:2::2/64 lại cùng mạng với cổng serial của R1.', explain: 'Hai đầu một đường nối phải cùng prefix IPv6; một mạng /64 không thể nằm ở 2 nơi khác nhau. Có thể đề bị đảo giá trị giữa 2 dòng của R2.', handling: 'Giữ nguyên số liệu đề trong đề gốc; khi làm bài hãy hỏi giảng viên. Phần IPv4 của bài không bị ảnh hưởng.' },
    { title: 'Nhiều máy cùng link-local fe80::2', where: 'Bài 1 – Bài tập vận dụng 2', sev: 'tb', issue: 'PC0, PC1, Laptop0, Web server, DHCP Server và R2 đều ghi fe80::2.', explain: 'Link-local chỉ cần duy nhất trên cùng một đường link. Các máy cùng LAN3 có cùng fe80::2 sẽ bị trùng (Duplicate Address Detection báo lỗi).', handling: 'Website nêu vấn đề; khuyên để máy trạm tự sinh link-local (mặc định) hoặc đặt khác nhau.' },
    { title: 'Nhãn "R2 (S2)" và Switch không có IP', where: 'Bài 1 – Bài tập vận dụng 2', sev: 'nho', issue: 'Dòng R2 ghi chú "S2"; S1, S2, S3 có dòng VLAN 1 nhưng để trống. Đề gọi là "VLSM" nhưng các prefix đã cho sẵn.', explain: 'Có thể là lỗi soạn thảo.', handling: 'Website gọi thiết bị là R2; bỏ trống IP switch (sinh viên tự chọn IP trong mạng tương ứng nếu được yêu cầu).' },
    { title: 'Bài Dual-Stack: link-local trùng ở hai đầu đường serial', where: 'Bài 1 – Bài tập mẫu 4', sev: 'nho', issue: 'Cả RTR-1, RTR-2, RTR-3 đều đặt FE80::1 trên cổng serial, nên hai đầu một đường serial cùng FE80::1.', explain: 'Trên thiết bị thật, IOS báo trùng địa chỉ (DAD) trên đường point-to-point. Packet Tracer thường vẫn cho phép.', handling: 'Giữ nguyên lệnh của tài liệu. Bộ mô phỏng không chặn; có ghi chú trong lab.' },
    { title: 'Bài Dual-Stack: Corporate Server không gắn router và không có định tuyến', where: 'Bài 1 – Bài tập mẫu 4', sev: 'tb', issue: 'Corporate Server 203.0.113.100 có gateway 203.0.113.1 nhưng không router nào có cổng 203.0.113.1. Đề cũng không cấu hình định tuyến.', explain: 'Do đó các máy ở RTR-2 không ping được máy ở RTR-3 – chỉ ping được tới gateway.', handling: 'Lab chỉ kiểm tra đúng những gì đề yêu cầu (địa chỉ và trạng thái cổng).' },
    { title: 'Bài quán cafe: Network ID thực tế', where: 'Bài 1 – Bài tập vận dụng 3', sev: 'nho', issue: 'Đề ghi 172.16.1.1/20 – 172.16.1.254/20. Network ID của mạng /20 chứa các IP này là 172.16.0.0, không phải 172.16.1.0.', explain: 'Mask /20 có bước nhảy 16 ở octet 3; 1 thuộc khối 0–15.', handling: 'Scope của đề vẫn hợp lệ; công cụ DHCP hiển thị đúng Network ID 172.16.0.0/20.' },
    { title: 'Default gateway của S1 trùng IP của chính S1', where: 'Bài 2 – Bài tập vận dụng 3', sev: 'tb', issue: 'S1 VLAN 1 = 192.168.1.1 và đề yêu cầu ip default-gateway 192.168.1.1.', explain: 'Gateway thường là IP router. Ở bài này không có router và mọi máy cùng mạng nên không ảnh hưởng ping.', handling: 'Lab giữ nguyên yêu cầu của đề.' },
    { title: 'Prefix FEC0::/10 đã bị loại bỏ', where: 'Bài 2 – Bài tập mẫu 2', sev: 'nho', issue: 'Đề dùng FEC0:78:0:1::1/64 (site-local).', explain: 'Site-local FEC0::/10 bị loại bỏ theo RFC 3879; hiện dùng Unique-Local FC00::/7. Packet Tracer vẫn chấp nhận.', handling: 'Giữ nguyên địa chỉ đề; ghi chú trong bài giảng.' },
    { title: 'Đề ghi nhầm S1 thay vì R1', where: 'Bài 2 – Bài tập mẫu 2', sev: 'nho', issue: 'Dòng đầu yêu cầu đặt hostname "S1" cho router.', explain: 'Tài liệu tự ghi chú; phần hướng dẫn đặt R1.', handling: 'Website dùng R1.' },
    { title: 'Indigor: không có sơ đồ và mapping cổng', where: 'Bài 2 – Bài tập vận dụng 1', sev: 'tb', issue: 'Chỉ có danh sách 5 mạng và các switch, không có sơ đồ, không ghi mật khẩu.', explain: 'Không thể có đáp án duy nhất.', handling: 'Website đưa phương án minh hoạ, ghi rõ là giả định.' },
    { title: 'Bài làm thêm 1: thiếu mask và mạng WAN', where: 'Bài 1 – Bài tập làm thêm 1', sev: 'nho', issue: 'Internet User 198.51.100.218 và External Web Server 203.0.113.73 không có mask; không có mạng nối HQ–Branch.', explain: 'Thiếu dữ liệu.', handling: 'Website chỉ tính 4 mạng LAN có đủ thông tin.' },
    { title: 'Link-local ghi FE80::/64', where: 'Bài 1 – mục 2.2', sev: 'nho', issue: 'Tài liệu ghi Link-Local FE80::/64.', explain: 'Dải link-local theo chuẩn là FE80::/10; trên thực tế các địa chỉ link-local dùng FE80::/64.', handling: 'Bài giảng giữ cách viết của tài liệu và giải thích thêm.' },
    { title: 'Dấu nhắc ROM Monitor', where: 'Bài 1 – mục 2.3', sev: 'nho', issue: 'Phần mô tả ghi rommon>, bảng ghi >.', explain: 'Tuỳ dòng router: dòng mới hiển thị rommon 1 >, dòng cũ hiển thị >.', handling: 'Cả hai đều đúng tuỳ thiết bị.' }
  ];
})(window.NL);
