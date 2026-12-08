/* NetLab – Ngân hàng câu hỏi. level: 1 nhận biết, 2 thông hiểu, 3 vận dụng. src: 'doc' bám trực tiếp tài liệu. */
(function (NL) {
  const mc = (id, level, topic, skill, src, q, opts, ans, exp, code) => ({ id, type: 'mc', level, topic, skill, src, q, opts, ans, exp, code });
  const tf = (id, level, topic, skill, src, q, ans, exp, code) => ({ id, type: 'tf', level, topic, skill, src, q, ans, exp, code });
  const fill = (id, level, topic, skill, src, q, ans, exp, ph) => ({ id, type: 'fill', level, topic, skill, src, q, ans, exp, ph });
  const ord = (id, level, topic, skill, src, q, items, exp) => ({ id, type: 'order', level, topic, skill, src, q, items, exp });

  NL.questions = [
    /* ===== HP1 – Chương 1 ===== */
    mc('c1-1', 1, 'm1-c1', 'thietbi', 'ext', 'Thiết bị nào dùng để nối <b>các mạng IP khác nhau</b> và chọn đường đi cho gói tin?', ['Switch', 'Router', 'Hub', 'NIC'], 1, 'Router làm việc với địa chỉ IP, mỗi cổng thuộc một mạng khác nhau. Switch chỉ nối máy trong cùng một mạng.'),
    mc('c1-2', 1, 'm1-c1', 'thietbi', 'ext', 'Trong bảng IP của tài liệu, cột Interface của PC ghi "NIC". NIC là gì?', ['Cổng serial của router', 'Card mạng của máy tính', 'Cổng ảo của switch', 'Một loại cáp'], 1, 'NIC (Network Interface Card) là card mạng – nơi cắm cáp và gán IP của PC.'),
    mc('c1-3', 2, 'm1-c1', 'thietbi', 'doc', 'PC1 có IP 192.168.10.10/24. Default Gateway đúng của PC1 theo Bài tập mẫu 3 là gì và vì sao?', ['192.168.10.1 – IP cổng G0/0/0 của R1, cùng mạng với PC1', '192.168.11.1 – cổng còn lại của R1', '209.165.200.225 – cổng serial của R1', '10.1.1.1 – cổng của R2'], 0, 'Gateway phải là IP cổng router nằm CÙNG mạng với PC (192.168.10.0/24) → 192.168.10.1.'),
    tf('c1-4', 1, 'm1-c1', 'thietbi', 'ext', 'Switch Catalyst 2960 cần một địa chỉ IP trên mỗi cổng FastEthernet thì mới chuyển được dữ liệu.', false, 'Sai. Switch lớp 2 chuyển dữ liệu theo MAC, cổng không cần IP. Chỉ đặt 1 IP quản trị trên interface vlan 1.'),
    mc('c1-5', 1, 'm1-c1', 'thietbi', 'ext', 'Tên cổng <code>S0/1/0</code> trong tài liệu là loại cổng gì?', ['GigabitEthernet', 'FastEthernet', 'Serial (nối WAN giữa 2 router)', 'Console'], 2, 'S = Serial. Dùng nối 2 router (ví dụ R1–R2, mạng 209.165.200.224/30).'),

    /* ===== Chương 2 ===== */
    mc('c2-1', 1, 'm1-c2', 'ipv4', 'ext', 'Địa chỉ IPv4 dài bao nhiêu bit?', ['16', '32', '64', '128'], 1, 'IPv4 = 32 bit = 4 octet × 8 bit. IPv6 mới là 128 bit.'),
    fill('c2-2', 2, 'm1-c2', 'binary', 'ext', 'Đổi số 192 sang nhị phân 8 bit.', ['11000000'], '192 = 128 + 64 → bật 2 bit đầu: 11000000.', 'xxxxxxxx'),
    fill('c2-3', 2, 'm1-c2', 'binary', 'ext', 'Đổi <code>11111100</code> sang thập phân.', ['252'], '128+64+32+16+8+4 = 252 (octet cuối của mask /30).', 'số thập phân'),
    mc('c2-4', 1, 'm1-c2', 'ipv4', 'doc', 'Theo RFC 1918 (tài liệu), địa chỉ nào là IP <b>Private</b>?', ['172.32.1.1', '172.20.5.1', '192.169.1.1', '11.0.0.1'], 1, 'Dải private lớp B là 172.16.0.0 – 172.31.255.255. 172.20.5.1 nằm trong đó; 172.32.x đã ra ngoài.'),
    mc('c2-5', 1, 'm1-c2', 'ipv4', 'doc', 'Theo tài liệu, địa chỉ lớp C có Network_id gồm những byte nào?', ['Byte 1', 'Byte 1, 2', 'Byte 1, 2, 3', 'Cả 4 byte'], 2, 'Lớp C: Network_id = Byte 1, 2, 3; Host_id = Byte 4 (mục 2.1).'),
    mc('c2-6', 2, 'm1-c2', 'ipv4', 'ext', 'Mạng 192.168.10.0/24 có địa chỉ Broadcast là?', ['192.168.10.0', '192.168.10.1', '192.168.10.254', '192.168.10.255'], 3, 'Broadcast: phần host (octet 4) toàn bit 1 = 255.'),
    mc('q-ip-1', 1, 'm1-c2', 'ipv4', 'doc', 'Tài liệu ghi lớp nào dùng cho Multicast?', ['Lớp A', 'Lớp B', 'Lớp C', 'Lớp D'], 3, 'Lớp D (224–239) dùng cho Multicast.'),
    mc('q-ip-2', 2, 'm1-c2', 'ipv4', 'ext', 'Địa chỉ nào KHÔNG gán được cho PC trong mạng 192.168.1.0/24?', ['192.168.1.1', '192.168.1.100', '192.168.1.254', '192.168.1.255'], 3, '192.168.1.255 là Broadcast.'),
    tf('q-ip-3', 2, 'm1-c2', 'ipv4', 'ext', 'Subnet mask 255.255.0.255 là hợp lệ.', false, 'Sai. Bit 1 của mask phải liên tục từ trái sang; 0.255 phía sau làm đứt dãy bit 1.'),

    /* ===== Chương 3 ===== */
    mc('c3-1', 2, 'm1-c3', 'subnet', 'doc', 'Chia 192.168.1.0/24 thành 4 subnet (Bài tập mẫu 1). Cần mượn bao nhiêu bit?', ['1', '2', '3', '4'], 1, '2ⁿ ≥ 4 → n = 2.'),
    mc('c3-2', 2, 'm1-c3', 'subnet', 'doc', 'Với n = 2 bit mượn từ /24, mỗi subnet có bao nhiêu host dùng được?', ['64', '62', '30', '126'], 1, 'm = 6 → 2⁶ − 2 = 62 (đủ cho 60 máy).'),
    fill('c3-3', 2, 'm1-c3', 'subnet', 'doc', 'Subnet mask mới của /26 viết dạng thập phân?', ['255.255.255.192'], '/26 → octet cuối 11000000 = 192.', '255.255.255.x'),
    fill('c3-4', 2, 'm1-c3', 'subnet', 'doc', 'Trong bài chia 192.168.1.0/24 thành 4 phòng, Network ID của <b>Phòng 3</b> là?', ['192.168.1.128', '192.168.1.128/26'], 'Bước nhảy 64: 0, 64, 128, 192 → Phòng 3 = 192.168.1.128.', 'x.x.x.x'),
    fill('c3-5', 2, 'm1-c3', 'subnet', 'ext', 'Broadcast của Phòng 2 (192.168.1.64/26) là?', ['192.168.1.127'], 'Network kế tiếp là .128 → broadcast = .127. Tài liệu không ghi broadcast – đây là phần tính thêm.', 'x.x.x.x'),
    tf('c3-6', 2, 'm1-c3', 'subnet', 'ext', 'Số subnet tạo ra khi mượn n bit là 2ⁿ − 2.', false, 'Sai. Số subnet = 2ⁿ. Chỉ số HOST mới trừ 2 (Network ID và Broadcast).'),
    mc('q-sn-1', 2, 'm1-c3', 'subnet', 'ext', 'Bước nhảy của mask 255.255.255.224 là?', ['16', '32', '64', '224'], 1, '256 − 224 = 32.'),
    mc('q-sn-2', 3, 'm1-c3', 'subnet', 'ext', 'Một công ty cần 6 phòng, mỗi phòng ≤ 25 máy, dùng 192.168.5.0/24. Mask nào phù hợp?', ['/25', '/26', '/27', '/28'], 2, '6 subnet → n = 3 (2³=8) → /27, mỗi subnet 30 host ≥ 25. /28 chỉ 14 host – thiếu.'),

    /* ===== Chương 4 ===== */
    mc('c4-1', 1, 'm1-c4', 'vlsm', 'ext', 'VLSM khác FLSM ở điểm nào?', ['VLSM chỉ dùng cho IPv6', 'VLSM cho mỗi subnet một mask khác nhau, vừa đủ số host', 'VLSM không cần tính broadcast', 'VLSM luôn chia đều'], 1, 'VLSM = Variable Length Subnet Mask.'),
    mc('c4-2', 2, 'm1-c4', 'vlsm', 'doc', 'Đường WAN HQ – BRANCH1 cần 2 host. Prefix phù hợp nhất?', ['/24', '/28', '/30', '/32'], 2, '/30: 2² − 2 = 2 host.'),
    mc('c4-3', 2, 'm1-c4', 'vlsm', 'doc', 'Với X = 5, BRANCH2 Fa0/1 cần 40 + X = 45 host. Prefix nhỏ nhất đủ dùng?', ['/27', '/26', '/25', '/28'], 1, '2⁵−2 = 30 < 45; 2⁶−2 = 62 ≥ 45 → m = 6 → /26.'),
    tf('c4-4', 2, 'm1-c4', 'vlsm', 'ext', 'Trong VLSM, một subnet /27 có thể bắt đầu ở 192.168.1.16.', false, 'Sai. /27 có khối 32 → Network ID phải là bội số của 32 (0, 32, 64…). .16 chỉ hợp lệ cho /28.'),
    mc('c4-5', 3, 'm1-c4', 'vlsm', 'doc', 'Vì sao với X = 15, cấp phát theo đúng thứ tự Subnet 1→7 của tài liệu bị tràn?', ['Vì 192.168.15.0 không phải IP private', 'Vì Subnet 3 (khối 16) đặt trước Subnet 4 (khối 64) tạo khoảng trống căn biên, hết chỗ cho subnet sau', 'Vì WAN cần /24', 'Vì HQ cần 128 host'], 1, 'Sau Subnet 3 ở .128–.143, Subnet 4 (/26) phải nhảy tới .192 → dùng hết dải, Subnet 5–7 không còn chỗ. Sắp lớn → nhỏ thì vừa đủ.'),

    /* ===== Chương 5 ===== */
    mc('c5-1', 1, 'm1-c5', 'ipv6', 'ext', 'IPv6 dài bao nhiêu bit?', ['32', '64', '96', '128'], 3, '128 bit = 8 nhóm × 16 bit.'),
    fill('c5-2', 2, 'm1-c5', 'ipv6', 'ext', 'Rút gọn tối đa: <code>2001:0db8:0000:0000:0000:0000:0000:0001</code>', ['2001:db8::1'], 'Bỏ số 0 đầu nhóm, thay dãy nhóm 0 dài nhất bằng ::.', 'dạng rút gọn'),
    mc('c5-3', 1, 'm1-c5', 'ipv6', 'doc', 'Theo tài liệu, địa chỉ Loopback của IPv6 là?', ['::/128', '::1/128', 'FE80::/64', 'FF00::/8'], 1, '::1 tương đương 127.0.0.1.'),
    mc('c5-4', 2, 'm1-c5', 'ipv6', 'doc', 'Trong Bài tập mẫu 4, PC-2 dùng gateway <code>fe80::1</code>. Đây là loại địa chỉ gì của router?', ['Global Unicast', 'Link-Local', 'Multicast', 'Unique-Local'], 1, 'Router đặt bằng lệnh ipv6 address FE80::1 link-local.'),
    tf('c5-5', 2, 'm1-c5', 'ipv6', 'ext', 'Địa chỉ 2001:db8::1::5 hợp lệ.', false, 'Sai – "::" chỉ được dùng một lần.'),
    mc('q-v6-1', 1, 'm1-c5', 'ipv6', 'doc', 'Dải Global Unicast theo tài liệu là?', ['FC00::/7', '2000::/3', 'FE80::/64', 'FF00::/8'], 1, '2000::/3.'),
    mc('q-v6-2', 2, 'm1-c5', 'ipv6', 'doc', 'Đường nối RTR-1 – RTR-2 dùng /126. Một mạng /126 có bao nhiêu địa chỉ?', ['2', '4', '64', '126'], 1, '2^(128−126) = 4 địa chỉ (tương tự /30 IPv4).'),

    /* ===== Chương 6 ===== */
    mc('c6-1', 1, 'm1-c6', 'dhcp', 'ext', 'DHCP dùng để làm gì?', ['Phân giải tên miền', 'Tự động cấp IP, mask, gateway, DNS cho máy', 'Mã hoá mật khẩu', 'Định tuyến giữa các mạng'], 1, 'Dynamic Host Configuration Protocol.'),
    mc('c6-2', 2, 'm1-c6', 'dhcp', 'doc', 'Bài tập mẫu 5: scope 192.168.1.1–60, loại trừ .1–.10. Client đầu tiên nhận IP nào?', ['192.168.1.1', '192.168.1.10', '192.168.1.11', '192.168.1.60'], 2, 'Bỏ qua dải loại trừ → .11 (tài liệu cũng ghi kết quả .11).'),
    fill('c6-3', 2, 'm1-c6', 'dhcp', 'doc', 'Cũng bài trên: DHCP cấp được tối đa bao nhiêu địa chỉ cho client?', ['50'], '60 − 10 = 50.', 'số'),
    mc('c6-4', 1, 'm1-c6', 'dhcp', 'ext', 'Thứ tự 4 gói tin của quá trình DHCP là?', ['Request – Offer – Discover – Ack', 'Discover – Offer – Request – Ack', 'Offer – Discover – Ack – Request', 'Discover – Request – Offer – Ack'], 1, 'DORA.'),
    mc('c6-5', 2, 'm1-c6', 'dhcp', 'ext', 'Client nhận IP 169.254.10.5. Điều đó cho biết gì?', ['DHCP cấp thành công', 'Client không liên lạc được DHCP server (APIPA)', 'Client đang dùng IPv6', 'Gateway sai'], 1, '169.254.x.x là APIPA.'),
    mc('q-dh-1', 2, 'm1-c6', 'dhcp', 'doc', 'Bài quán cafe dùng mask 255.255.240.0 (/20). Network ID của 172.16.1.25/20 là?', ['172.16.1.0', '172.16.0.0', '172.16.16.0', '172.16.1.255'], 1, 'Bước nhảy 16 ở octet 3; 1 nằm trong khối 0–15 → 172.16.0.0.'),
    ord('q-dh-2', 3, 'm1-c6', 'dhcp', 'doc', 'Sắp xếp các bước kiểm tra DHCP trên client theo tài liệu:', ['Chọn Obtain an IP address automatically', 'ipconfig /release', 'ipconfig /renew', 'ipconfig /all'], 'Chuyển sang nhận tự động, trả IP cũ, xin IP mới, rồi xem chi tiết.'),

    /* ===== Chương 7 ===== */
    mc('c7-1', 1, 'm1-c7', 'pt', 'doc', 'Khu vực nào của Packet Tracer dùng để chọn thiết bị và dây cáp?', ['Menu Bar', 'Network Component Box', 'Workspace', 'Realtime/Simulation Bar'], 1, 'Gồm Device-Type Selection Box và Device-Specific Selection Box.'),
    mc('c7-2', 1, 'm1-c7', 'pt', 'doc', 'Bài tập mẫu 2 nối trực tiếp PC-PT và Server-PT bằng cáp gì?', ['Straight-Through', 'Copper Cross-Over (hoặc tự động)', 'Console', 'Serial DCE'], 1, 'Hai thiết bị đầu cuối cùng loại → cáp chéo.'),
    mc('c7-3', 2, 'm1-c7', 'pt', 'doc', 'Trên tab Config của router, sau khi nhập IP cho cổng cần làm gì để cổng hoạt động?', ['Chọn Clock Rate', 'Tick Port Status: On', 'Lưu file .pkt', 'Bấm Simulation'], 1, 'Port Status On tương đương lệnh no shutdown.'),
    mc('c7-4', 1, 'm1-c7', 'pt', 'ext', 'Chế độ nào của Packet Tracer cho xem từng gói tin đi qua từng thiết bị?', ['Realtime', 'Simulation', 'Physical', 'Logical'], 1, 'Simulation.'),
    mc('c7-5', 2, 'm1-c7', 'pt', 'ext', 'Router 4331 trong Packet Tracer không thấy cổng Serial. Cần làm gì?', ['Đổi sang cáp chéo', 'Tắt nguồn router, gắn module NIM-2T, bật lại', 'Gõ no shutdown', 'Chuyển sang Simulation'], 1, 'Module NIM-2T cung cấp 2 cổng serial.'),
    mc('q-pt-1', 1, 'm1-c7', 'pt', 'ext', 'Để cấu hình IP cho PC trong Packet Tracer, vào đâu?', ['Tab Physical', 'Tab Desktop → IP Configuration', 'Tab CLI', 'Menu Options'], 1, 'Desktop → IP Configuration → Static.'),

    /* ===== HP2 – Chương 1 ===== */
    mc('m2c1-1', 1, 'm2-c1', 'thietbi', 'doc', 'Đề Indigor yêu cầu dùng thiết bị nào?', ['Router 1841 và Switch 3560', 'Router 4331 và Switch Catalyst 2960', 'Router 2911 và Hub', 'Chỉ Access Point'], 1, 'Theo Bài 2 – vận dụng 1.'),
    mc('m2c1-2', 2, 'm2-c1', 'thietbi', 'ext', 'Bước cuối cùng của quy trình thi công trước khi bàn giao là?', ['Bấm cáp', 'Lưu cấu hình và lập tài liệu bàn giao', 'Khảo sát', 'Chọn thiết bị'], 1, 'Lưu cấu hình (copy run start), bàn giao sơ đồ, bảng IP, mật khẩu.'),
    tf('m2c1-3', 2, 'm2-c1', 'thietbi', 'ext', 'Khi kiểm tra hệ thống nên đi từ lớp vật lý (đèn link) lên tới ping mạng khác.', true, 'Kiểm tra từ dưới lên giúp khoanh vùng lỗi nhanh.'),

    /* ===== Chương 2 bấm cáp ===== */
    mc('m2c2-1', 1, 'm2-c2', 'cap', 'ext', 'Chân số 1 của chuẩn T568B là màu gì?', ['Trắng xanh lá', 'Trắng cam', 'Cam', 'Xanh dương'], 1, 'T568B: trắng cam, cam, trắng xanh lá, xanh dương, trắng xanh dương, xanh lá, trắng nâu, nâu.'),
    mc('m2c2-2', 2, 'm2-c2', 'cap', 'ext', 'Nối Switch với Switch theo quy tắc truyền thống dùng cáp gì?', ['Cáp thẳng', 'Cáp chéo', 'Cáp console', 'Cáp serial'], 1, 'Cùng loại thiết bị → cáp chéo.'),
    mc('m2c2-3', 2, 'm2-c2', 'cap', 'ext', 'Một đầu bấm T568A, đầu kia T568B tạo thành cáp gì?', ['Cáp thẳng', 'Cáp chéo', 'Cáp console', 'Cáp lỗi'], 1, 'Cáp chéo.'),
    ord('m2c2-4', 3, 'm2-c2', 'cap', 'ext', 'Sắp xếp các bước bấm cáp:', ['Tuốt vỏ cáp', 'Tách và vuốt thẳng các cặp dây', 'Sắp dây theo chuẩn', 'Cắt bằng đầu dây', 'Luồn vào đầu RJ45', 'Bấm bằng kìm', 'Kiểm tra bằng máy test'], 'Đúng quy trình 6 bước + kiểm tra.'),

    /* ===== Chương 3 CLI ===== */
    mc('m2c3-1', 1, 'm2-c3', 'cli', 'doc', 'Dấu nhắc <code>Router#</code> cho biết bạn đang ở chế độ nào?', ['User EXEC', 'Privileged EXEC', 'Global Configuration', 'Interface Configuration'], 1, '# = Privileged EXEC.'),
    mc('m2c3-2', 1, 'm2-c3', 'cli', 'doc', 'Lệnh nào chuyển từ Privileged EXEC sang Global Configuration?', ['enable', 'configure terminal', 'interface', 'login'], 1, 'configure terminal (conf t).'),
    mc('m2c3-3', 2, 'm2-c3', 'cli', 'doc', 'Đang ở <code>R1(config-if)#</code>, muốn về thẳng <code>R1#</code> thì gõ?', ['exit', 'end (hoặc Ctrl+Z)', 'disable', 'logout'], 1, 'exit chỉ lùi về (config)#.'),
    mc('m2c3-4', 1, 'm2-c3', 'cli', 'doc', 'Thông số Terminal khi kết nối console theo tài liệu?', ['115200 bps, 8, Even, 1', '9600 bps, 8 data bits, Parity None, 1 stop bit, Flow control None', '9600 bps, 7, Odd, 2', '19200 bps, 8, None, 1'], 1, '9600-8-N-1, không flow control.'),
    mc('m2c3-5', 2, 'm2-c3', 'cli', 'doc', 'Theo tài liệu, ROM Monitor dùng cho việc gì?', ['Cấu hình IP', 'Khôi phục mật khẩu hoặc nạp lại IOS khi hệ điều hành lỗi', 'Xem bảng định tuyến', 'Cấu hình VLAN'], 1, 'Mục 2.3 – Bài 1.'),
    mc('q-cli-1', 1, 'm2-c3', 'cli', 'doc', 'Dấu nhắc <code>Router(config-line)#</code> xuất hiện sau lệnh nào?', ['interface g0/0', 'line console 0', 'enable', 'router ospf'], 1, 'Line configuration.'),
    mc('q-cli-2', 3, 'm2-c3', 'cli', 'ext', 'Phân tích lỗi: vì sao lệnh bị báo lỗi?', ['Thiếu mask', 'Đang ở Privileged EXEC, phải vào Global Config trước', 'Tên quá dài', 'Phải gõ chữ hoa'], 1, 'hostname là lệnh Global Configuration.', 'Switch# hostname S1\n         ^\n% Invalid input detected at \'^\' marker.'),

    /* ===== Chương 4 Switch ===== */
    mc('m2c4-1', 2, 'm2-c4', 'switch', 'doc', 'Trên switch 2960, IP quản trị 192.168.1.2/24 được đặt ở đâu?', ['interface FastEthernet0/1', 'interface vlan 1', 'line vty 0 4', 'Global Configuration'], 1, 'SVI Vlan1.'),
    mc('m2c4-2', 2, 'm2-c4', 'switch', 'doc', 'Có cả enable password Cisc0@HuIT và enable secret Cisc0@HuIT@. Gõ enable phải nhập mật khẩu nào?', ['Cisc0@HuIT', 'Cisc0@HuIT@', 'Cả hai đều được', 'Cisc0console@'], 1, 'enable secret được ưu tiên.'),
    fill('m2c4-3', 2, 'm2-c4', 'switch', 'doc', 'Lệnh đặt thời gian chờ 6 phút 45 giây cho line console (Bài 2 vận dụng 3)?', ['exec-timeout 6 45'], 'exec-timeout <phút> <giây>.', 'lệnh'),
    fill('m2c4-4', 2, 'm2-c4', 'switch', 'doc', 'Lệnh đặt default gateway 192.168.1.1 cho switch?', ['ip default-gateway 192.168.1.1'], 'Gõ ở Global Configuration của switch.', 'lệnh'),
    ord('m2c4-5', 3, 'm2-c4', 'switch', 'doc', 'Sắp xếp lệnh đặt mật khẩu console:', ['configure terminal', 'line console 0', 'password Cisc0console@', 'login', 'exit'], 'Vào Global → vào line → password → login → exit.'),
    tf('m2c4-6', 2, 'm2-c4', 'switch', 'doc', 'Lệnh service password-encryption mã hoá cả mật khẩu enable secret.', false, 'Sai – enable secret vốn đã được băm MD5 (type 5). service password-encryption mã hoá các mật khẩu dạng rõ (type 7).'),
    ord('q-sw-1', 3, 'm2-c4', 'switch', 'doc', 'Sắp xếp lệnh đặt IP quản trị cho S1:', ['configure terminal', 'interface vlan 1', 'ip address 192.168.1.2 255.255.255.0', 'no shutdown', 'end', 'copy running-config startup-config'], 'Đúng như Bài tập mẫu 1.'),
    fill('q-sw-2', 3, 'm2-c4', 'switch', 'doc', 'Lệnh vào cấu hình 16 đường Telnet của switch (Bài 2 vận dụng 3)?', ['line vty 0 15'], 'vty 0 đến 15.', 'lệnh'),
    mc('q-sw-3', 3, 'm2-c4', 'switch', 'ext', 'Phân tích cấu hình: Telnet vào switch không hỏi mật khẩu mà báo lỗi. Thiếu gì?', ['Thiếu password cho line vty', 'Thiếu banner', 'Thiếu hostname', 'Thiếu no shutdown'], 0, 'Có login nhưng không có password → "Password required, but none set".', 'line vty 0 4\n login\n!'),

    /* ===== Chương 5 Router ===== */
    mc('m2c5-1', 1, 'm2-c5', 'router', 'ext', 'Cổng của router Cisco khi mới bật ở trạng thái nào?', ['up/up', 'administratively down', 'down/up', 'err-disabled'], 1, 'Phải no shutdown.'),
    fill('m2c5-2', 2, 'm2-c5', 'router', 'doc', 'Lệnh đặt IP 10.0.0.1/30 cho cổng (RanetA Fa0/0)?', ['ip address 10.0.0.1 255.255.255.252'], 'Mask /30 = 255.255.255.252.', 'lệnh'),
    mc('m2c5-3', 2, 'm2-c5', 'router', 'doc', 'Lệnh nào bắt buộc để router chuyển tiếp gói IPv6?', ['ipv6 enable', 'ipv6 unicast-routing', 'ip routing', 'ipv6 address'], 1, 'ipv6 unicast-routing ở Global.'),
    mc('m2c5-4', 2, 'm2-c5', 'router', 'ext', 'Gõ <code>clock rate 64000</code> trên router và nhận "This command applies only to DCE interfaces". Vì sao?', ['Sai tốc độ', 'Đang ở đầu DTE của cáp serial', 'Chưa no shutdown', 'Router không có serial'], 1, 'Clock rate chỉ đặt ở đầu DCE.'),
    fill('m2c5-5', 2, 'm2-c5', 'router', 'doc', 'Lệnh thêm mô tả "R1-S1" cho cổng?', ['description R1-S1'], 'Trong Interface Configuration.', 'lệnh'),
    mc('m2c5-6', 3, 'm2-c5', 'router', 'doc', 'Ranet PC 192.168.0.200/26 dùng gateway nào?', ['192.168.0.1', '192.168.0.254', '10.0.0.1', '192.168.0.192'], 1, 'IP Fa0/1 của RanetA = 192.168.0.254/26 (cùng mạng 192.168.0.192/26).'),
    ord('q-rt-1', 3, 'm2-c5', 'router', 'doc', 'Sắp xếp lệnh cấu hình cổng G0/0/1 của R1:', ['enable', 'configure terminal', 'interface GigabitEthernet0/0/1', 'ip address 192.168.1.1 255.255.255.0', 'description R1-S1', 'no shutdown'], 'Theo Bài 2 mẫu 2.'),
    mc('q-rt-2', 3, 'm2-c5', 'router', 'ext', 'Phân tích output: vì sao PC không ping được gateway G0/0/1?', ['Sai IP', 'Cổng còn administratively down – quên no shutdown', 'Sai cáp', 'Thiếu ip route'], 1, 'Status administratively down.', 'Interface              IP-Address      OK? Method Status                Protocol\nGigabitEthernet0/0/1   192.168.1.1     YES manual administratively down down'),
    fill('q-rt-3', 3, 'm2-c5', 'router', 'doc', 'Lệnh đặt link-local FE80::1 cho cổng?', ['ipv6 address fe80::1 link-local'], 'Có từ khoá link-local.', 'lệnh'),

    /* ===== Chương 6 Routing ===== */
    mc('m2c6-1', 1, 'm2-c6', 'routing', 'ext', 'Default route được viết là?', ['ip route 255.255.255.255 0.0.0.0 …', 'ip route 0.0.0.0 0.0.0.0 <next-hop>', 'ip default-route', 'ip route default'], 1, '0.0.0.0/0.'),
    fill('m2c6-2', 3, 'm2-c6', 'routing', 'ext', 'Trên R1 (sơ đồ Bài 1 mẫu 3), viết lệnh tới mạng 10.1.1.0/24 qua R2 (209.165.200.226).', ['ip route 10.1.1.0 255.255.255.0 209.165.200.226'], 'Network ID + mask đầy đủ + IP cổng của R2.', 'ip route …'),
    mc('m2c6-3', 2, 'm2-c6', 'routing', 'ext', 'Ký hiệu <code>C</code> trong show ip route nghĩa là?', ['Mạng tĩnh', 'Mạng kết nối trực tiếp', 'Default route', 'Mạng bị lỗi'], 1, 'Connected.'),
    mc('m2c6-4', 3, 'm2-c6', 'routing', 'ext', 'R1 có route tới LAN của R2, nhưng PC1 vẫn không ping được PC3. Nguyên nhân hay gặp nhất?', ['R2 thiếu tuyến chiều về mạng của PC1', 'PC1 sai DNS', 'Switch chưa có hostname', 'Thiếu banner'], 0, 'Gói trả lời cần đường về.'),
    tf('m2c6-5', 2, 'm2-c6', 'routing', 'ext', 'Next-hop trong ip route là IP cổng của chính router đang cấu hình.', false, 'Sai – là IP cổng của router láng giềng.'),
    mc('q-rtg-1', 2, 'm2-c6', 'routing', 'ext', 'Administrative distance mặc định của static route?', ['0', '1', '90', '110'], 1, 'Static = 1, connected = 0.'),

    /* ===== Chương 7 AP ===== */
    mc('m2c7-1', 1, 'm2-c7', 'ap', 'ext', 'SSID là gì?', ['Mật khẩu Wi-Fi', 'Tên mạng không dây', 'Địa chỉ MAC của AP', 'Loại mã hoá'], 1, 'Service Set Identifier.'),
    mc('m2c7-2', 1, 'm2-c7', 'ap', 'ext', 'Chuẩn bảo mật nào nên dùng tối thiểu cho Wi-Fi?', ['Open', 'WEP', 'WPA2', 'Không cần'], 2, 'WPA2 (AES) trở lên.'),
    tf('m2c7-3', 2, 'm2-c7', 'ap', 'ext', 'Access Point nối về switch bằng cáp thẳng.', true, 'Thiết bị khác loại.'),

    /* ===== Đọc sơ đồ / tổng hợp ===== */
    mc('q-dg-1', 2, 'm1-c4', 'vlsm', 'doc', 'Bài vận dụng 2: cổng R1 G0/0/1 có prefix /20. Cổng này thuộc mạng nào của đề?', ['LAN1 172.16.x.0/27', 'LAN2 10.x.0.0/20', 'LAN3 10.10.x.0/26', 'WAN 192.168.x.0/30'], 1, 'Chỉ LAN2 dùng /20.'),
    mc('q-dg-2', 2, 'm1-c3', 'subnet', 'doc', 'Mạng WAN R1–R2 trong Bài tập mẫu 3 là 209.165.200.224/30. IP R2 S0/1/0 là?', ['209.165.200.224', '209.165.200.225', '209.165.200.226', '209.165.200.227'], 2, '.225 là R1, .226 là R2 (.224 network, .227 broadcast).'),
    mc('q-dg-3', 1, 'm2-c4', 'switch', 'doc', 'Trong Bài 2 mẫu 1, PC-A cắm vào cổng nào của S1?', ['F0/1', 'F0/5', 'F0/6', 'G0/1'], 2, 'PC-A → F0/6; F0/5 nối R1.'),
    mc('q-dg-4', 3, 'm2-c4', 'switch', 'doc', 'Bài 2 vận dụng 3: S1 có IP 192.168.1.1 và đề yêu cầu ip default-gateway 192.168.1.1. Nhận xét?', ['Hoàn toàn bình thường', 'Gateway trùng IP của chính S1 – điểm bất thường; không ảnh hưởng vì mọi máy cùng mạng', 'Sai mask', 'Phải dùng 192.168.1.254'], 1, 'Website đánh dấu điểm này trong Ghi chú tài liệu.'),
    mc('q-pc-1', 3, 'm1-c7', 'ipv4', 'doc', 'Cấu hình PC3 đúng theo Bài tập mẫu 3?', ['10.1.1.10 / 255.255.255.0 / 10.1.1.1', '10.1.1.10 / 255.0.0.0 / 10.1.2.1', '10.1.2.10 / 255.255.255.0 / 10.1.2.1', '10.1.1.1 / 255.255.255.0 / 10.1.1.10'], 0, 'Đúng bảng tài liệu.'),
    mc('q-pc-2', 3, 'm1-c6', 'dhcp', 'doc', 'Trên Server DHCP của tài liệu, vì sao loại trừ 192.168.1.1–.10?', ['Để giảm tốc độ', 'Vì server dùng IP tĩnh .1 và giữ các IP đầu cho thiết bị đặt tĩnh', 'Vì .1–.10 là broadcast', 'Vì Windows bắt buộc'], 1, 'Tránh cấp trùng IP đã đặt tĩnh.')
  ];

  /* ---------- Bộ sinh câu tính toán ngẫu nhiên ---------- */
  NL.genPool = {};
  let gid = 0;
  NL.genQuestion = function () {
    const N = window.NetCalc;
    const r = n => Math.floor(Math.random() * n);
    const p = [20, 22, 24, 25, 26, 27, 28, 29, 30][r(9)];
    const base = [`192.168.${r(250) + 1}`, `172.${16 + r(16)}`, `10.${r(250)}`][r(3)];
    const parts = base.split('.').map(Number); while (parts.length < 4) parts.push(r(256));
    const ip = N.parseIP(parts.join('.'));
    const s = N.subnet(ip, p);
    const kind = r(5);
    const id = 'gen-' + (++gid);
    const ips = N.ip(ip);
    let q;
    const chk = exp => v => v.trim().replace(/\/\d+$/, '') === exp;
    if (kind === 0) q = { q: `Tìm <b>Network ID</b> của <code>${ips}/${p}</code>.`, ans: [s.netS], check: chk(s.netS), exp: `Mask /${p} = ${s.maskS}, bước nhảy ${s.step} ở octet ${s.oi + 1} → bội số lớn nhất ≤ ${N.octets(ip)[s.oi]} là ${N.octets(s.net)[s.oi]} → ${s.netS}.` };
    else if (kind === 1) q = { q: `Tìm địa chỉ <b>Broadcast</b> của <code>${ips}/${p}</code>.`, ans: [s.bcS], check: chk(s.bcS), exp: `Network ${s.netS} + khối ${s.size} − 1 = ${s.bcS}.` };
    else if (kind === 2) q = { q: `Mạng /${p} có bao nhiêu host dùng được?`, ans: [String(s.usable)], check: v => v.trim().replace(/\./g, '') === String(s.usable), exp: `2^(32−${p}) − 2 = ${s.usable}.` };
    else if (kind === 3) q = { q: `Viết subnet mask của prefix <code>/${p}</code>.`, ans: [s.maskS], check: chk(s.maskS), exp: `${p} bit 1 → ${N.binIP(s.mask)} = ${s.maskS}.` };
    else q = { q: `Tìm <b>IP khả dụng cuối cùng</b> của mạng chứa <code>${ips}/${p}</code>.`, ans: [s.lastS], check: chk(s.lastS), exp: `Broadcast ${s.bcS} − 1 = ${s.lastS}.` };
    const out = { id, type: 'fill', level: 2, topic: 'm1-c3', skill: 'subnet', src: 'gen', ph: 'đáp án', ...q };
    NL.genPool[id] = out;
    return out;
  };
})(window.NL);
