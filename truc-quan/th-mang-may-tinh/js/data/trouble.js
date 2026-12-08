/* NetLab – 12 tình huống chẩn đoán & xử lý sự cố (dựa trên sơ đồ của 2 tài liệu) */
(function (NL) {
  NL.trouble = [
    {
      id: 't1', title: 'PC không ping được Router (gateway)',
      situation: 'Bài 1 mẫu 3: PC1 (192.168.10.10/24, GW 192.168.10.1) ping 192.168.10.1 bị Request timed out.',
      symptom: 'Ping gateway thất bại 100%; trên Packet Tracer dây nối Router có chấm đỏ.',
      causes: ['Cổng G0/0/0 của R1 còn <b>administratively down</b> (quên no shutdown).', 'Đặt IP lên nhầm cổng (G0/0/1 thay vì G0/0/0).', 'PC sai IP/mask.', 'Sai loại cáp hoặc cắm nhầm cổng.'],
      cmds: [['show ip interface brief', 'Xem cột Status/Protocol của G0/0/0: <b>administratively down</b> = quên no shutdown; <b>down/down</b> = vấn đề cáp.'], ['show running-config interface g0/0/0', 'Có dòng <code>shutdown</code> không? IP có đúng không?'], ['ipconfig (trên PC)', 'IP/mask/gateway có đúng bảng không.']],
      fix: ['Vào <code>interface g0/0/0</code>.', 'Gõ <code>no shutdown</code>.', 'Nếu IP nằm nhầm cổng: <code>no ip address</code> ở cổng sai, đặt lại ở cổng đúng.'],
      verify: 'show ip interface brief thấy G0/0/0 up/up; PC1 ping 192.168.10.1 nhận Reply.',
      output: 'R1# show ip interface brief\nInterface              IP-Address      OK? Method Status                Protocol\nGigabitEthernet0/0/0   192.168.10.1    YES manual administratively down down\nGigabitEthernet0/0/1   192.168.11.1    YES manual up                    up\nSerial0/1/0            209.165.200.225 YES manual up                    up',
      quiz: { q: 'Nguyên nhân PC1 không ping được gateway là gì?', opts: ['G0/0/0 chưa được bật (thiếu no shutdown)', 'Sai địa chỉ IP trên G0/0/0', 'Thiếu ip route', 'Thiếu clock rate'], ans: 0, exp: 'Status "administratively down" nghĩa là cổng bị tắt bằng lệnh – chỉ cần no shutdown.' }, lab: 'b1-ip'
    },
    {
      id: 't2', title: 'Hai PC không ping được nhau',
      situation: 'Bài 2 vận dụng 3: PC-A (192.168.1.10) ping PC-B (192.168.1.11) thất bại, S1 và S2 đã cấu hình.',
      symptom: 'Request timed out; hai PC cùng mạng 192.168.1.0/24.',
      causes: ['PC-B đặt sai IP hoặc sai mask (khác mạng) – lỗi gõ nhầm số hay gặp nhất.', 'Cáp giữa S1–S2 (F0/1) chưa nối/sai cáp.', 'Tường lửa Windows chặn ICMP (máy thật).'],
      cmds: [['ipconfig (PC-A, PC-B)', 'So sánh IP và mask – phải cùng mạng.'], ['show interfaces status / show ip interface brief (switch)', 'F0/1, F0/6, F0/18 phải "connected"/up.'], ['ping từ PC-A tới S1, S2', 'Khoanh vùng lỗi nằm ở đoạn nào.']],
      fix: ['Sửa IP/mask của PC sai.', 'Nối lại cáp S1 F0/1 – S2 F0/1 (cáp chéo hoặc Auto).'],
      verify: 'PC-A ping 192.168.1.11 nhận 4 Reply.',
      output: 'PC-A> ipconfig\n   IPv4 Address. . . : 192.168.1.10\n   Subnet Mask . . . : 255.255.255.0\nPC-B> ipconfig\n   IPv4 Address. . . : 192.168.11.11\n   Subnet Mask . . . : 255.255.255.0',
      quiz: { q: 'Lỗi nằm ở đâu?', opts: ['PC-B gõ sai IP (192.168.11.11) nên khác mạng với PC-A', 'S1 thiếu default gateway', 'PC-A sai subnet mask', 'Thiếu enable secret'], ans: 0, exp: 'Đề yêu cầu PC-B = 192.168.1.11. IP 192.168.11.11/24 thuộc mạng 192.168.11.0 – khác mạng PC-A và không có router, nên không liên lạc được. Sửa lại IP PC-B.' }, lab: 'b2-s1s2'
    },
    {
      id: 't3', title: 'Router không ping được Router',
      situation: 'Bài 1 mẫu 3: R1 ping 209.165.200.226 (R2) thất bại qua đường serial.',
      symptom: 'Success rate is 0 percent (0/5).',
      causes: ['Đầu DCE (R1) chưa có clock rate.', 'Một trong hai cổng serial còn shutdown.', 'Sai mask /30 ở một đầu.', 'Router chưa gắn module NIM-2T hoặc nối nhầm cổng.'],
      cmds: [['show ip interface brief', 'Serial0/1/0 phải up/up ở cả hai router.'], ['show controllers serial 0/1/0', 'Xem đầu DCE/DTE và clock rate.'], ['show running-config interface s0/1/0', 'Kiểm tra IP, mask.']],
      fix: ['Trên R2: <code>interface s0/1/0</code> → <code>no shutdown</code>.', 'Trên R1 (DCE): <code>clock rate 2000000</code> nếu thiếu.'],
      verify: 'R1# ping 209.165.200.226 → !!!!!',
      output: 'R1# show ip interface brief\nSerial0/1/0   209.165.200.225 YES manual up    down\n\nR2# show ip interface brief\nSerial0/1/0   209.165.200.226 YES manual administratively down down',
      quiz: { q: 'Cần sửa ở đâu?', opts: ['Gõ no shutdown trên Serial0/1/0 của R2', 'Thêm clock rate trên R2', 'Đổi IP R1', 'Thêm ip route trên R1'], ans: 0, exp: 'R2 S0/1/0 đang administratively down → phía R1 thấy up/down (line protocol down).' }, lab: 'b1-ip'
    },
    {
      id: 't4', title: 'Interface bị administratively down',
      situation: 'Bài 2 mẫu 1: PC-A không ping được S1 (192.168.1.2) dù đã đặt IP cho vlan 1.',
      symptom: 'Ping 192.168.1.2 timeout; ping R1 192.168.1.1 thành công.',
      causes: ['Interface Vlan1 vẫn ở trạng thái shutdown (mặc định trên switch).'],
      cmds: [['show ip interface brief', 'Vlan1 administratively down.'], ['show running-config', 'interface Vlan1 có dòng "shutdown".']],
      fix: ['<code>interface vlan 1</code>', '<code>no shutdown</code>'],
      verify: 'Vlan1 up/up, PC-A ping 192.168.1.2 thành công.',
      output: 'S1# show ip interface brief\nFastEthernet0/5   unassigned   YES unset up                    up\nFastEthernet0/6   unassigned   YES unset up                    up\nVlan1             192.168.1.2  YES manual administratively down down',
      quiz: { q: 'Vì sao PC-A ping được R1 nhưng không ping được S1?', opts: ['Vlan1 của S1 còn shutdown', 'Cổng F0/6 hỏng', 'Sai cáp console', 'Thiếu enable password'], ans: 0, exp: 'Các cổng F0/x vẫn chuyển dữ liệu (nên tới được R1) nhưng IP quản trị trên Vlan1 chưa bật.' }, lab: 'b2-sw'
    },
    {
      id: 't5', title: 'Sai Default Gateway',
      situation: 'Bài 2 vận dụng 2: Ranet PC (192.168.0.200/26) ping được 192.168.0.254 nhưng không ping được 10.0.0.2.',
      symptom: 'Ping trong mạng OK, ra mạng khác thất bại.',
      causes: ['Default Gateway của PC sai (ví dụ 192.168.0.1 – không thuộc 192.168.0.192/26) hoặc để trống.', 'Ranet B thiếu tuyến về 192.168.0.192/26.'],
      cmds: [['ipconfig', 'Default Gateway phải là 192.168.0.254.'], ['tracert 10.0.0.2', 'Dừng ngay ở bước 1 → lỗi gateway.']],
      fix: ['Sửa Default Gateway của PC thành 192.168.0.254.', '(Nếu vẫn lỗi) Thêm route trên Ranet B về 192.168.0.192/26.'],
      verify: 'tracert đi qua 192.168.0.254.',
      output: 'C:\\> ipconfig\n   IPv4 Address. . . : 192.168.0.200\n   Subnet Mask . . . : 255.255.255.192\n   Default Gateway . : 192.168.0.1',
      quiz: { q: 'Lỗi là gì?', opts: ['Gateway 192.168.0.1 không cùng mạng 192.168.0.192/26', 'Mask sai', 'IP PC sai', 'RanetA thiếu enable secret'], ans: 0, exp: 'Mạng 192.168.0.192/26 có dải .193–.254; .1 nằm ngoài mạng → PC không gửi được gói ra ngoài.' }, lab: 'b2-ranet'
    },
    {
      id: 't6', title: 'Sai Subnet Mask trên router',
      situation: 'Ranet A: Fa0/1 đặt 192.168.0.254 255.255.255.0. Ranet PC (192.168.0.200/26) ping gateway được nhưng tài liệu yêu cầu /26.',
      symptom: 'Bảng định tuyến hiển thị 192.168.0.0/24 thay vì 192.168.0.192/26; chấm điểm sai.',
      causes: ['Gõ mask mặc định /24 thay vì 255.255.255.192.'],
      cmds: [['show ip interface brief', 'Không hiện mask – cần lệnh khác.'], ['show running-config interface fa0/1', 'Thấy ip address 192.168.0.254 255.255.255.0.'], ['show ip route', 'Dòng C 192.168.0.0/24.']],
      fix: ['<code>interface fa0/1</code>', '<code>ip address 192.168.0.254 255.255.255.192</code> (lệnh mới thay thế lệnh cũ)'],
      verify: 'show ip route có "C 192.168.0.192/26 is directly connected, FastEthernet0/1".',
      output: 'RanetA# show ip route\nC    10.0.0.0/30 is directly connected, FastEthernet0/0\nC    192.168.0.0/24 is directly connected, FastEthernet0/1',
      quiz: { q: 'Dòng nào cho thấy lỗi?', opts: ['C 192.168.0.0/24 – mask sai, đề yêu cầu /26', 'C 10.0.0.0/30 – sai mask', 'Thiếu default route', 'Không có lỗi'], ans: 0, exp: 'Fa0/1 phải là /26 (255.255.255.192).' }, lab: 'b2-ranet'
    },
    {
      id: 't7', title: 'Sai địa chỉ IP (trùng IP / nhầm cổng)',
      situation: 'Bài 1 mẫu 3: R1 báo "% 192.168.10.0 overlaps with GigabitEthernet0/0/0" khi đặt IP cho G0/0/1.',
      symptom: 'Lệnh ip address bị từ chối.',
      causes: ['Đặt cho G0/0/1 một IP thuộc cùng mạng với G0/0/0 (ví dụ 192.168.10.2 thay vì 192.168.11.1).'],
      cmds: [['show ip interface brief', 'Xem IP từng cổng.']],
      fix: ['<code>interface g0/0/1</code>', '<code>ip address 192.168.11.1 255.255.255.0</code>'],
      verify: 'Không còn thông báo overlap; mỗi cổng một mạng.',
      output: 'R1(config)# interface g0/0/1\nR1(config-if)# ip address 192.168.10.2 255.255.255.0\n% 192.168.10.0 overlaps with GigabitEthernet0/0/0',
      quiz: { q: 'Vì sao router từ chối?', opts: ['Hai cổng router không được nằm cùng một mạng', 'Thiếu no shutdown', 'Mask sai định dạng', 'Phải vào Global trước'], ans: 0, exp: 'Mỗi cổng router thuộc một mạng khác nhau. G0/0/1 phải là 192.168.11.1.' }, lab: 'b1-ip'
    },
    {
      id: 't8', title: 'DHCP không cấp IP',
      situation: 'Bài 1 mẫu 5: client OKTOT chạy ipconfig /renew nhưng nhận 169.254.23.7.',
      symptom: 'IP dạng 169.254.x.x (APIPA), không có gateway.',
      causes: ['Scope chưa Activate.', 'Dịch vụ DHCP chưa authorize/commit.', 'Server và client khác mạng hoặc khác switch.', 'Client vẫn đặt IP tĩnh.'],
      cmds: [['ipconfig /all', 'DHCP Enabled? IP 169.254 = không liên lạc được DHCP.'], ['DHCP console trên server', 'Scope có mũi tên đỏ (deactivated)?']],
      fix: ['Chuột phải Scope → Activate.', 'Kiểm tra server IP tĩnh 192.168.1.1/24.', 'Client: ipconfig /release → ipconfig /renew.'],
      verify: 'Client nhận 192.168.1.11.',
      output: 'C:\\> ipconfig /all\n   DHCP Enabled. . . . . . : Yes\n   Autoconfiguration IPv4 Address: 169.254.23.7(Preferred)\n   Subnet Mask . . . . . . : 255.255.0.0\n   Default Gateway . . . . :',
      quiz: { q: 'Địa chỉ 169.254.23.7 cho biết điều gì?', opts: ['Client không nhận được phản hồi từ DHCP server', 'DHCP cấp thành công', 'Client dùng IP tĩnh', 'Sai DNS'], ans: 0, exp: 'APIPA – Windows tự đặt khi không có DHCP. Kiểm tra scope đã Activate chưa.' }
    },
    {
      id: 't9', title: 'Telnet vào Switch không được',
      situation: 'Bài 2 mẫu 1: từ PC-A telnet 192.168.1.2 báo "Password required, but none set".',
      symptom: 'Kết nối bị đóng ngay.',
      causes: ['line vty có login nhưng chưa có password.', 'Vlan1 chưa có IP/chưa bật.', 'Chưa có enable password/secret → vào được nhưng không lên # được ("% No password set").'],
      cmds: [['show running-config | section line vty', 'Có "password" và "login" chưa.'], ['ping 192.168.1.2 từ PC', 'Đảm bảo tới được switch.']],
      fix: ['<code>line vty 0 4</code> → <code>password Cisc0VTY@</code> → <code>login</code>'],
      verify: 'telnet 192.168.1.2 hỏi Password, nhập Cisc0VTY@ vào được S1>.',
      output: 'C:\\> telnet 192.168.1.2\nTrying 192.168.1.2 ...Open\n\nPassword required, but none set\n\n[Connection to 192.168.1.2 closed by foreign host]',
      quiz: { q: 'Thiếu cấu hình nào?', opts: ['password trong line vty', 'banner motd', 'hostname', 'ip default-gateway'], ans: 0, exp: 'Có login nhưng chưa có password trên vty.' }, lab: 'b2-sw'
    },
    {
      id: 't10', title: 'Cấu hình mất sau khi khởi động lại',
      situation: 'Bài 2 mẫu 1: sau khi tắt/bật switch, hostname quay về "Switch" và mất IP.',
      symptom: 'Dấu nhắc Switch>, show running-config không có cấu hình đã làm.',
      causes: ['Chưa chạy copy running-config startup-config trước khi reload.'],
      cmds: [['show startup-config', '"startup-config is not present" = chưa từng lưu.']],
      fix: ['Cấu hình lại.', '<code>copy running-config startup-config</code> → Enter.'],
      verify: 'show startup-config hiển thị đủ cấu hình; reload vẫn giữ.',
      output: 'Switch# show startup-config\nstartup-config is not present',
      quiz: { q: 'Vì sao mất cấu hình?', opts: ['Chưa lưu running-config vào NVRAM', 'IOS lỗi', 'Thiếu service password-encryption', 'Cáp console lỏng'], ans: 0, exp: 'running-config nằm trong RAM – mất khi tắt nguồn.' }, lab: 'b2-sw'
    },
    {
      id: 't11', title: 'Ping IPv6 thất bại',
      situation: 'Bài 1 mẫu 4: PC-2 (2001:db8:1::10/64, gw fe80::1) ping 2001:db8:4::1 (RTR-1) thất bại; ping gateway OK.',
      symptom: 'Ping trong LAN IPv6 OK, ra mạng khác lỗi.',
      causes: ['Router trung gian chưa bật ipv6 unicast-routing.', 'Không có định tuyến IPv6 (đề không cấu hình).', 'Thiếu link-local FE80::1 trên cổng router.'],
      cmds: [['show running-config | include ipv6 unicast', 'Phải có ipv6 unicast-routing.'], ['show ipv6 route', 'Có mạng đích chưa.'], ['show ipv6 interface brief', 'FE80::1 và địa chỉ global, up/up.']],
      fix: ['<code>ipv6 unicast-routing</code> trên router.', '(Mở rộng) thêm <code>ipv6 route 2001:db8:4::/64 2001:db8:2::2</code> trên RTR-2 và tuyến về trên RTR-1.'],
      verify: 'ping thành công sau khi có đủ 2 chiều.',
      output: 'RTR-2# show ipv6 route\nC   2001:DB8:1::/64 [0/0] via GigabitEthernet0/0/1, directly connected\nC   2001:DB8:2::/126 [0/0] via Serial0/1/0, directly connected\nL   FF00::/8 [0/0] via Null0, receive',
      quiz: { q: 'Vì sao PC-2 không tới được 2001:db8:4::1?', opts: ['RTR-2 không có tuyến tới 2001:db8:4::/64', 'PC-2 sai gateway', 'Thiếu link-local trên PC', 'Sai mask IPv4'], ans: 0, exp: 'Bảng định tuyến IPv6 của RTR-2 chỉ có mạng kết nối trực tiếp.' }, lab: 'b1-ds'
    },
    {
      id: 't12', title: 'Static route không hoạt động',
      situation: 'Đã thêm route trên R1 nhưng PC1 vẫn không ping được PC3.',
      symptom: 'tracert từ PC1 đi tới 209.165.200.226 rồi timeout.',
      causes: ['R2 thiếu tuyến chiều về 192.168.10.0/24.', 'Next-hop gõ sai (IP của chính router).', 'Sai network/mask trong lệnh ip route.'],
      cmds: [['show ip route (R1 và R2)', 'Có dòng S cho mạng đích ở CẢ HAI chiều không.'], ['tracert 10.1.1.10', 'Gói tới R2 → lỗi ở chiều về.']],
      fix: ['Trên R2: <code>ip route 192.168.10.0 255.255.255.0 209.165.200.225</code>.'],
      verify: 'PC1 ping PC3 thành công.',
      output: 'R2# show ip route\nC    10.1.1.0/24 is directly connected, GigabitEthernet0/0/0\nC    10.1.2.0/24 is directly connected, GigabitEthernet0/0/1\nC    209.165.200.224/30 is directly connected, Serial0/1/0',
      quiz: { q: 'Thiếu gì?', opts: ['R2 thiếu tuyến về 192.168.10.0/24', 'R1 thiếu clock rate', 'PC3 sai gateway', 'R2 thiếu hostname'], ans: 0, exp: 'Gói đã tới PC3 nhưng gói trả lời không biết đường về.' }, lab: 'b1-route'
    }
  ];
})(window.NL);
