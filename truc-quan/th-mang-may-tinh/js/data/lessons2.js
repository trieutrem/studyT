/* NetLab – Dữ liệu bài giảng HỌC PHẦN 2: THI CÔNG MẠNG */
(function (NL) {
  const { code, cmd, dg } = NL.h;
  NL.modules.push({
    id: 'm2', no: 2, short: 'Học phần 2', title: 'Học phần 2 – Thi công mạng',
    desc: 'Quy trình thi công, bấm cáp, các chế độ Cisco CLI, cấu hình Switch, Router, định tuyến tĩnh, Access Point – bám sát tài liệu Bài 2.',
    chapters: [
      /* ---------- CHƯƠNG 1 ---------- */
      { id: 'm2-c1', no: 1, title: 'Tổng quan thi công mạng', mins: 30,
        goals: ['Hiểu thi công mạng là gì và quy trình các bước', 'Đọc được sơ đồ mạng và bảng địa chỉ của đề', 'Phân tích yêu cầu khách hàng, chọn và bố trí thiết bị'],
        quiz: ['m2c1-1', 'm2c1-2', 'm2c1-3'],
        related: { ex: ['b2-vd1'] },
        sections: [
          { h: 'Thi công mạng là gì?', src: 'mix', html: `<p><b>Thi công mạng</b> là biến bản thiết kế thành hệ thống chạy thật: lắp đặt thiết bị, đi và bấm cáp, đấu nối, cấu hình, kiểm thử và bàn giao. Mục tiêu Bài 2 (tài liệu): <i>bấm cáp mạng; cấu hình Router, Switch, Access Point và các thiết bị khác; thi công theo sơ đồ mạng.</i></p>` },
          { h: 'Quy trình thi công 7 bước', src: 'ext', html: `<ol class="steps"><li><b>Khảo sát & phân tích yêu cầu</b>: bao nhiêu phòng/tầng, bao nhiêu máy, dịch vụ cần (Internet, server, Wi-Fi), yêu cầu bảo mật.</li><li><b>Thiết kế</b>: vẽ sơ đồ, quy hoạch IP (Học phần 1), chọn thiết bị.</li><li><b>Chuẩn bị</b>: thiết bị, cáp, đầu RJ45, kìm, máy test; ghi nhãn.</li><li><b>Lắp đặt & đấu nối</b>: gắn thiết bị vào tủ rack, đi dây, bấm đầu, nối theo sơ đồ.</li><li><b>Cấu hình</b>: hostname, mật khẩu, IP, định tuyến, DHCP, Wi-Fi.</li><li><b>Kiểm thử</b>: test cáp, <code>show ip interface brief</code>, <code>ping</code>, <code>traceroute</code>, truy cập dịch vụ.</li><li><b>Lưu cấu hình & bàn giao</b>: <code>copy running-config startup-config</code>, tài liệu sơ đồ, bảng IP, mật khẩu.</li></ol>` },
          { h: 'Đọc sơ đồ mạng', src: 'ext', html: `${dg('b2bt1', 'Sơ đồ Bài 2 – Bài tập mẫu 1')}<ul><li><b>Biểu tượng</b>: hình trụ = router; hộp chữ nhật có mũi tên = switch; màn hình = PC; nét đứt = console.</li><li><b>Nhãn ở đầu dây</b> = tên cổng của thiết bị gần đó (F0/6 là cổng của S1 nối PC-A).</li><li><b>Địa chỉ cạnh thiết bị</b> = IP gán cho cổng/NIC đó; ghi /24 = mask 255.255.255.0.</li><li><b>Đọc kèm bảng địa chỉ</b>: Device – Interface – IP – Mask – Gateway. Mỗi dòng là một lệnh <code>ip address</code> hoặc một ô IP Configuration.</li></ul>` },
          { h: 'Phân tích yêu cầu – ví dụ công ty Indigor', src: 'doc', html: `<p>Đề (Bài 2 – Vận dụng 1): dùng <b>Cisco Router 4331</b> và <b>Cisco Switch Catalyst 2960</b>, kết nối các phân mạng <code>192.168.1.0/24</code> đến <code>192.168.5.0/24</code>, gồm <b>SW Server, SW Tầng 1, SW Tầng 2</b> và <b>kết nối Internet</b>. Yêu cầu 9 việc: đặt tên, banner, mật khẩu (privilege, console, vty), <code>logging synchronous</code>, mã hoá mật khẩu, IP + description cho router và switch, định tuyến tĩnh cho mọi máy thông nhau và ra Internet, lưu cấu hình.</p>${dg('b2vd1')}
            <div class="callout warn"><b>Tài liệu dạng văn bản không kèm sơ đồ chi tiết</b>Không nêu mạng nào gắn với cổng nào, có bao nhiêu router. Website không tự bịa thông số: phần bài tập đưa ra <i>khung lời giải</i> và chỉ rõ chỗ cần lấy từ sơ đồ của giảng viên.</div>` },
          { h: 'Chọn thiết bị và bố trí', src: 'mix', html: `<div class="tw"><table class="stack"><thead><tr><th>Thiết bị</th><th>Vai trò</th><th>Đặt ở đâu</th></tr></thead><tbody>
            <tr><td>Router ISR 4331 (tài liệu)</td><td>Gateway các LAN, kết nối Internet, định tuyến</td><td>Tủ rack trung tâm, gần đường vào của nhà mạng</td></tr>
            <tr><td>Switch Catalyst 2960 (tài liệu)</td><td>Nối máy trong từng LAN (server, tầng 1, tầng 2)</td><td>Tủ mạng mỗi tầng / phòng server</td></tr>
            <tr><td>Access Point</td><td>Phát Wi-Fi</td><td>Trần/tường, giữa khu vực cần phủ sóng, nối về switch</td></tr></tbody></table></div>` },
          { h: 'Kết nối và kiểm tra hệ thống', src: 'ext', html: `<p>Đấu nối đúng theo sơ đồ (đúng cổng, đúng loại cáp), sau đó kiểm tra từ dưới lên: <b>đèn link → interface up/up → IP đúng → ping gateway → ping mạng khác → ping Internet</b>. Phần Chẩn đoán sự cố luyện chi tiết quy trình này.</p>` }
        ] },

      /* ---------- CHƯƠNG 2 ---------- */
      { id: 'm2-c2', no: 2, title: 'Bấm cáp mạng', mins: 40,
        goals: ['Nhận biết cáp UTP, đầu RJ45, kìm bấm, máy test', 'Thuộc thứ tự 8 màu dây chuẩn T568A và T568B', 'Phân biệt cáp thẳng, cáp chéo và khi nào dùng', 'Biết quy trình bấm và kiểm tra cáp'],
        quiz: ['m2c2-1', 'm2c2-2', 'm2c2-3', 'm2c2-4'],
        sections: [
          { h: 'Ghi chú nguồn', src: 'mix', html: `<p>Tài liệu Bài 2 ghi mục tiêu <b>"Bấm cáp mạng"</b> nhưng không có hướng dẫn chi tiết. Toàn bộ nội dung chương là <b>kiến thức mở rộng</b> theo chuẩn TIA/EIA-568 (tài liệu tham khảo của môn có ISO/IEC 11801 – chuẩn cáp cấu trúc).</p>` },
          { h: 'Cáp UTP, đầu RJ45 và dụng cụ', src: 'ext', html: `<ul><li><b>Cáp UTP</b> (Unshielded Twisted Pair): 8 sợi đồng xoắn thành 4 cặp (cam, xanh lá, xanh dương, nâu), không có lớp chống nhiễu. Loại phổ biến: Cat5e, Cat6.</li><li><b>Đầu RJ45</b>: đầu nhựa trong 8 chân. Cầm đầu RJ45 <b>lẫy gài quay xuống, chân đồng hướng lên và quay về phía mình</b> – chân 1 ở bên TRÁI.</li><li><b>Kìm bấm mạng</b>: có lưỡi tuốt vỏ, lưỡi cắt và khuôn bấm RJ45.</li><li><b>Máy test cáp</b>: 2 phần (chính và phụ), đèn chạy lần lượt 1→8 hai bên để kiểm tra từng sợi.</li></ul>` },
          { h: 'Chuẩn T568A và T568B', src: 'ext', html: `<div data-w="wire"></div>` },
          { h: 'Cáp thẳng và cáp chéo', src: 'ext', html: `<div class="tw"><table class="stack"><thead><tr><th>Loại</th><th>Cách bấm</th><th>Dùng khi</th></tr></thead><tbody>
            <tr><td><b>Cáp thẳng</b> (Straight-through)</td><td>Hai đầu cùng chuẩn (B–B hoặc A–A)</td><td>Thiết bị KHÁC loại: PC–Switch, Switch–Router, AP–Switch</td></tr>
            <tr><td><b>Cáp chéo</b> (Cross-over)</td><td>Một đầu T568A, một đầu T568B</td><td>Thiết bị CÙNG loại: PC–PC, Switch–Switch, Router–Router, PC–Router, PC–Server (Bài 1 mẫu 2)</td></tr></tbody></table></div>
            <p class="small muted mt">Thiết bị hiện đại có Auto-MDIX tự đảo chân nên cáp thẳng thường vẫn chạy – nhưng bài kiểm tra vẫn chấm theo quy tắc trên.</p>` },
          { h: 'Quy trình bấm cáp 6 bước', src: 'ext', html: `<ol class="steps"><li><b>Tuốt vỏ</b> khoảng 2–3 cm bằng lưỡi tuốt, không làm đứt lõi.</li><li><b>Tách và vuốt thẳng</b> 4 cặp dây, gỡ xoắn.</li><li><b>Sắp dây</b> theo đúng thứ tự chuẩn (T568B: trắng cam, cam, trắng xanh lá, xanh dương, trắng xanh dương, xanh lá, trắng nâu, nâu).</li><li><b>Cắt bằng</b> đầu dây, còn khoảng 1,2–1,5 cm để vỏ cáp vào được trong đầu RJ45.</li><li><b>Luồn dây</b> vào RJ45 (lẫy xuống), đẩy sát tận đỉnh – nhìn đầu thấy 8 lõi đồng chạm đỉnh; vỏ cáp nằm dưới chốt kẹp.</li><li><b>Bấm</b> dứt khoát bằng kìm cho các chân đồng cắm xuyên vào lõi.</li></ol>` },
          { h: 'Kiểm tra cáp sau khi bấm', src: 'ext', html: `<ul><li>Cắm 2 đầu vào máy test: cáp thẳng → đèn hai bên sáng cùng số 1-1, 2-2… 8-8. Cáp chéo → 1-3, 2-6, 3-1, 6-2, các chân khác giống nhau.</li><li>Đèn không sáng = sợi đứt/chưa ăn chân; sáng sai số = sắp sai màu → cắt bỏ đầu, bấm lại.</li></ul>` },
          { h: 'Bài kiểm tra: sắp xếp thứ tự màu dây', src: 'ext', html: `<div data-w="wirequiz"></div>` }
        ] },

      /* ---------- CHƯƠNG 3 ---------- */
      { id: 'm2-c3', no: 3, title: 'Cisco CLI – Các chế độ cấu hình', mins: 45,
        goals: ['Nhận biết chế độ qua dấu nhắc Router>, Router#, Router(config)#…', 'Chuyển đổi và thoát giữa các chế độ', 'Kết nối console đúng thông số', 'Dùng các phím tắt: ?, Tab, viết tắt lệnh, mũi tên lên'],
        quiz: ['m2c3-1', 'm2c3-2', 'm2c3-3', 'm2c3-4', 'm2c3-5'],
        related: { labs: ['free'] },
        sections: [
          { h: 'Kết nối Console', src: 'doc', html: `${dg('b2bt1')}<p>Dùng <b>cáp Console</b> nối cổng <b>RS-232</b> của laptop với cổng <b>Console</b> của thiết bị. Mở <b>Terminal</b> (Packet Tracer: PC → Desktop → Terminal; thực tế: PuTTY/Tera Term) với thông số chuẩn:</p>
            <div class="tw"><table><tbody><tr><th>Bits Per Second</th><td>9600</td></tr><tr><th>Data Bits</th><td>8</td></tr><tr><th>Parity</th><td>None</td></tr><tr><th>Stop Bits</th><td>1</td></tr><tr><th>Flow Control</th><td>None</td></tr></tbody></table></div>` },
          { h: 'Các chế độ cấu hình (theo tài liệu)', src: 'doc', html: `<div class="tw"><table class="stack"><thead><tr><th>Mode</th><th>Cách thức truy nhập</th><th>Dấu nhắc</th><th>Cách thức thoát</th></tr></thead><tbody>
            <tr><td><b>User EXEC</b></td><td>Login</td><td><code>Router&gt;</code></td><td><code>logout</code> / <code>exit</code></td></tr>
            <tr><td><b>Privileged EXEC</b></td><td>Từ User EXEC gõ <code>enable</code></td><td><code>Router#</code></td><td><code>disable</code> (về User EXEC)</td></tr>
            <tr><td><b>Global configuration</b></td><td>Từ Privileged EXEC gõ <code>configure terminal</code></td><td><code>Router(config)#</code></td><td><code>exit</code>, <code>end</code> hoặc <code>Ctrl + Z</code></td></tr>
            <tr><td><b>Interface configuration</b></td><td>Từ Global config gõ <code>interface &lt;tên_cổng&gt;</code></td><td><code>Router(config-if)#</code></td><td><code>exit</code> (về Global) hoặc <code>Ctrl + Z</code></td></tr>
            <tr><td><b>Subinterface configuration</b></td><td>Từ Interface config gõ <code>interface &lt;tên_cổng.số&gt;</code></td><td><code>Router(config-subif)#</code></td><td><code>exit</code> (về Global) hoặc <code>Ctrl + Z</code></td></tr>
            <tr><td><b>ROM monitor</b></td><td>Nhấn <code>Break</code> trong 60s khi khởi động lại</td><td><code>&gt;</code> (mục 2.3 ghi <code>rommon&gt;</code>)</td><td><code>continue</code></td></tr></tbody></table></div>
            <p class="small muted mt">Bảng trích tài liệu. Ngoài ra có <b>Line configuration</b> <code>Router(config-line)#</code> (vào bằng <code>line console 0</code> / <code>line vty 0 4</code>) – tài liệu nhắc ở mục 2.3.</p>` },
          { h: 'Sơ đồ chuyển chế độ', src: 'mix', html: `<div data-w="modes"></div><div class="callout"><b>exit và end khác nhau</b><code>exit</code> lùi về chế độ <i>ngay trên</i> (config-if → config). <code>end</code> hoặc <code>Ctrl+Z</code> về thẳng <code>Router#</code> từ bất kỳ chế độ cấu hình nào.</div>` },
          { h: 'Mẹo gõ lệnh nhanh', src: 'ext', html: `<ul><li><b>?</b> – liệt kê lệnh dùng được ở chế độ hiện tại; <code>show ?</code> – các tham số tiếp theo.</li><li><b>Viết tắt</b>: chỉ cần đủ ký tự để không nhầm: <code>en</code> = enable, <code>conf t</code> = configure terminal, <code>int g0/0/1</code>, <code>no shut</code>, <code>sh ip int br</code>, <code>copy run start</code>.</li><li><b>Tab</b> – tự hoàn thành từ khoá. <b>↑ / ↓</b> – gọi lại lệnh cũ.</li><li><b>do</b> – chạy lệnh EXEC ngay trong chế độ cấu hình: <code>do show ip interface brief</code>.</li><li>Gõ sai lệnh ở Router&gt; hoặc Router# thì IOS tưởng là tên máy và tra DNS ("Translating…") – <code>no ip domain-lookup</code> tắt việc này.</li></ul>` },
          { h: 'Luyện gõ lệnh trên terminal mô phỏng', src: 'ext', html: `<p>Mở <a href="#lab-free">Lab tự do</a> và thử: <code>enable</code> → <code>configure terminal</code> → <code>interface g0/0/1</code> → <code>exit</code> → <code>end</code> → <code>disable</code>. Quan sát dấu nhắc thay đổi. Cố tình gõ <code>hostname R1</code> ở <code>Router#</code> để xem hệ thống giải thích lỗi sai chế độ.</p>` }
        ] },

      /* ---------- CHƯƠNG 4 ---------- */
      { id: 'm2-c4', no: 4, title: 'Cấu hình Cisco Switch', mins: 60,
        goals: ['Cấu hình hostname, banner, mật khẩu console/vty/enable, mã hoá', 'Đặt IP quản trị trên interface vlan 1 và default gateway', 'Cấu hình history size, exec-timeout, logging synchronous', 'Lưu cấu hình; làm được bài S1 và S1–S2 của tài liệu'],
        quiz: ['m2c4-1', 'm2c4-2', 'm2c4-3', 'm2c4-4', 'm2c4-5', 'm2c4-6'],
        related: { labs: ['b2-sw', 'b2-s1s2'], ex: ['b2-bt1', 'b2-vd3'] },
        sections: [
          { h: 'Thứ tự cấu hình chuẩn', src: 'doc', html: `<p>Bài tập mẫu 1 (tài liệu) – Switch <code>2960-24TT</code>, 9 yêu cầu: hostname <code>S1</code>, banner, console password <code>Cisc0console@</code>, vty password <code>Cisc0VTY@</code>, enable password <code>Cisc0@HuIT</code>, enable secret <code>Cisc0@HuIT@</code>, mã hoá mật khẩu, IP <code>192.168.1.2/24</code>, lưu NVRAM.</p>${dg('b2bt1')}` },
          { h: 'Bước 1 – enable và configure terminal', src: 'doc', html: cmd('enable') + cmd('conft') + cmd('showrun') },
          { h: 'Bước 2 – hostname và banner motd', src: 'doc', html: cmd('hostname') + cmd('banner') },
          { h: 'Bước 3 – mật khẩu console và vty', src: 'doc', html: cmd('linecon') + cmd('linevty') + cmd('password') + cmd('login') },
          { h: 'Bước 4 – enable password, enable secret, mã hoá', src: 'doc', html: cmd('enpass') + cmd('ensecret') + cmd('spe') },
          { h: 'Bước 5 – IP quản trị: interface vlan 1, ip default-gateway', src: 'doc', html: cmd('intvlan') + cmd('ipaddr') + cmd('noshut') + cmd('defgw') },
          { h: 'Bước 6 – tuỳ chỉnh line: logging synchronous, history size, exec-timeout', src: 'doc', html: cmd('logsync') + cmd('hist') + cmd('exectimeout') },
          { h: 'Bước 7 – lưu cấu hình', src: 'doc', html: cmd('copyrs') + `<p>Toàn bộ chuỗi lệnh của Bài tập mẫu 1:</p>` + code('Switch> enable\nSwitch# configure terminal\nSwitch(config)# hostname S1\nS1(config)# banner motd "Day la Switch S1. Chuc ban mot phien lam viec hieu qua!"\nS1(config)# line console 0\nS1(config-line)# password Cisc0console@\nS1(config-line)# login\nS1(config-line)# exit\nS1(config)# line vty 0 4\nS1(config-line)# password Cisc0VTY@\nS1(config-line)# login\nS1(config-line)# exit\nS1(config)# enable password Cisc0@HuIT\nS1(config)# enable secret Cisc0@HuIT@\nS1(config)# service password-encryption\nS1(config)# interface vlan 1\nS1(config-if)# ip address 192.168.1.2 255.255.255.0\nS1(config-if)# no shutdown\nS1(config-if)# exit\nS1(config)# exit\nS1# copy running-config startup-config') + `<div class="row"><a class="btn" href="#lab-b2-sw">Làm Lab S1</a><a class="btn ghost" href="#lab-b2-s1s2">Làm Lab S1 & S2</a></div>` },
          { h: 'Kiểm tra sau cấu hình', src: 'ext', html: `<ul><li><code>show running-config</code>: thấy hostname, mật khẩu đã mã hoá (<code>password 7 …</code>, <code>enable secret 5 …</code>).</li><li><code>show ip interface brief</code>: <code>Vlan1  192.168.1.2  YES manual up up</code>.</li><li>Thoát hẳn (<code>exit</code>) rồi vào lại: thấy banner, bị hỏi mật khẩu console; <code>enable</code> hỏi mật khẩu – phải nhập <b>enable secret</b>.</li><li>Từ PC-A: <code>ping 192.168.1.2</code>, <code>telnet 192.168.1.2</code> (hỏi mật khẩu vty).</li></ul>` }
        ] },

      /* ---------- CHƯƠNG 5 ---------- */
      { id: 'm2-c5', no: 5, title: 'Cấu hình Cisco Router', mins: 65,
        goals: ['Hiểu router từ con số 0: cổng, interface, vì sao phải no shutdown', 'Cấu hình IPv4, IPv6, description cho GigabitEthernet và Serial', 'Bật ipv6 unicast-routing, đặt clock rate đầu DCE', 'Làm được bài R1–ISP và RanetA của tài liệu'],
        quiz: ['m2c5-1', 'm2c5-2', 'm2c5-3', 'm2c5-4', 'm2c5-5', 'm2c5-6'],
        related: { labs: ['b2-r1', 'b2-ranet', 'b1-ip', 'b1-ds'], ex: ['b2-bt2', 'b2-vd2'] },
        sections: [
          { h: 'Router từ con số 0 – 10 câu hỏi', src: 'ext', html: `<ol class="steps">
            <li><b>Router là gì?</b> Thiết bị nối các mạng IP khác nhau và chọn đường cho gói tin.</li>
            <li><b>Dùng để làm gì?</b> Làm gateway cho các LAN, nối chi nhánh qua WAN, nối công ty ra Internet.</li>
            <li><b>Khác switch thế nào?</b> Router: mỗi cổng một mạng, dựa vào IP. Switch: nối máy trong cùng mạng, dựa vào MAC.</li>
            <li><b>Router có những cổng nào?</b> GigabitEthernet/FastEthernet (LAN), Serial (WAN), Console (cấu hình), AUX.</li>
            <li><b>Interface là gì?</b> Cổng logic trên đó gán IP – ví dụ <code>GigabitEthernet0/0/1</code>.</li>
            <li><b>IP được gán vào router thế nào?</b> Vào cổng bằng <code>interface g0/0/1</code> rồi <code>ip address IP MASK</code>. IP này thường là gateway của LAN đó.</li>
            <li><b>Vì sao phải no shutdown?</b> Cổng router <b>mặc định bị tắt</b> (administratively down). Không bật thì IP có cũng vô dụng.</li>
            <li><b>Cấu hình trên Packet Tracer:</b> tab CLI (gõ lệnh) hoặc tab Config (điền form, tick Port Status On).</li>
            <li><b>Kiểm tra:</b> <code>show ip interface brief</code> (up/up, đúng IP), <code>show running-config</code>, <code>ping</code>.</li>
            <li><b>Tự làm:</b> <a href="#lab-b1-ip">Lab đặt IPv4 cho R1, R2</a>, rồi <a href="#lab-b2-ranet">Lab RanetA</a>.</li></ol>` },
          { h: 'Tham số cơ bản và bảo mật (giống switch)', src: 'doc', html: `<p>Bài tập mẫu 2 (tài liệu): hostname <code>R1</code>, banner, console <code>Cisc0console@</code>, vty <code>Cisc0VTY@</code>, enable password <code>Cisc0@HuIT</code>, enable secret <code>Cisc0@HuIT@</code>, <code>service password-encryption</code> – các lệnh y hệt chương 4.</p><div class="callout warn"><b>Ghi chú tài liệu</b>Dòng đầu yêu cầu ghi "S1" nhưng phần hướng dẫn đặt <code>R1</code> – tài liệu đã tự chú thích là ghi nhầm. Website dùng <b>R1</b>.</div>` },
          { h: 'Cấu hình interface: IPv4, description, no shutdown', src: 'doc', html: cmd('int') + cmd('ipaddr') + cmd('desc') + cmd('noshut') + code('R1(config)# interface GigabitEthernet0/0/1\nR1(config-if)# ip address 192.168.1.1 255.255.255.0\nR1(config-if)# description R1-S1\nR1(config-if)# no shutdown') },
          { h: 'IPv6 và ipv6 unicast-routing', src: 'doc', html: cmd('v6route') + cmd('ipv6addr') + cmd('ipv6ll') + code('R1(config)# ipv6 unicast-routing\nR1(config)# interface Serial0/0/0\nR1(config-if)# ipv6 address FEC0:78:0:1::1/64\nR1(config-if)# ipv6 address FE80::1 link-local\nR1(config-if)# no shutdown\n\nISP(config)# ipv6 unicast-routing\nISP(config)# interface Serial0/0/0\nISP(config-if)# ipv6 address FEC0:78:0:1::2/64\nISP(config-if)# no shutdown') },
          { h: 'Cổng Serial và clock rate', src: 'mix', html: cmd('clock') + `<p>Đầu <b>DCE</b> của cáp serial cung cấp xung nhịp. Trong Bài 1 mẫu 3, <code>R1 S0/1/0</code> là DCE. Xem ai là DCE: <code>show controllers serial 0/1/0</code> (thiết bị thật) hoặc biểu tượng đồng hồ trên dây trong Packet Tracer.</p>` },
          { h: 'Bài RanetA (vận dụng 2)', src: 'doc', html: `${dg('b2vd2')}${code('Router> enable\nRouter# configure terminal\nRouter(config)# hostname RanetA\nRanetA(config)# enable secret Raneten@blepass1\nRanetA(config)# line console 0\nRanetA(config-line)# password SinhVienT0t\nRanetA(config-line)# login\nRanetA(config-line)# exit\nRanetA(config)# line vty 0 4\nRanetA(config-line)# password r@nettelnetPass2\nRanetA(config-line)# login\nRanetA(config-line)# exit\nRanetA(config)# interface FastEthernet0/0\nRanetA(config-if)# ip address 10.0.0.1 255.255.255.252\nRanetA(config-if)# no shutdown\nRanetA(config-if)# interface FastEthernet0/1\nRanetA(config-if)# ip address 192.168.0.254 255.255.255.192\nRanetA(config-if)# no shutdown\nRanetA(config-if)# end\nRanetA# ping 10.0.0.2')}<p>Kiểm tra theo đề: từ RanetA <code>ping 10.0.0.2</code>; từ Ranet PC (gateway <code>192.168.0.254</code>) <code>telnet 192.168.0.254</code>, nhập mật khẩu telnet.</p>` },
          { h: 'Lưu cấu hình và kiểm tra', src: 'doc', html: cmd('copyrs') + cmd('shipintbr') + `<div class="row"><a class="btn" href="#lab-b2-r1">Lab R1 + ISP</a><a class="btn ghost" href="#lab-b2-ranet">Lab RanetA</a><a class="btn ghost" href="#lab-b1-ds">Lab Dual-Stack</a></div>` }
        ] },

      /* ---------- CHƯƠNG 6 ---------- */
      { id: 'm2-c6', no: 6, title: 'Định tuyến tĩnh (Static Routing)', mins: 55,
        goals: ['Hiểu routing, static route, default route, next-hop, destination network', 'Viết đúng lệnh ip route và ip route 0.0.0.0 0.0.0.0', 'Đọc bảng định tuyến show ip route', 'Kiểm tra bằng ping, traceroute và hiểu vì sao cần tuyến chiều về'],
        quiz: ['m2c6-1', 'm2c6-2', 'm2c6-3', 'm2c6-4', 'm2c6-5'],
        related: { labs: ['b1-route'] },
        sections: [
          { h: 'Routing là gì? Vì sao cần định tuyến?', src: 'ext', html: `<p><b>Routing</b> (định tuyến) là việc router quyết định gửi gói tin ra cổng nào để tới mạng đích. Router <b>tự biết</b> các mạng nối trực tiếp (connected – ký hiệu C). Mạng ở <b>xa</b> (sau router khác) thì router không biết – phải được "chỉ đường".</p><p>Tài liệu Bài 2 (Indigor) yêu cầu: <i>"Cấu hình định tuyến tĩnh (ip route) cho phép tất cả các máy thông mạng với nhau và truy cập được Internet."</i></p>${dg('route')}` },
          { h: 'Static route, Destination, Mask, Next-hop', src: 'ext', html: `<ul><li><b>Static route</b> (tuyến tĩnh): người quản trị gõ tay đường đi. Ưu: đơn giản, an toàn. Nhược: mạng thay đổi phải sửa tay.</li><li><b>Destination network</b>: Network ID của mạng đích (không phải IP của máy).</li><li><b>Subnet mask</b>: mask của mạng đích.</li><li><b>Next-hop</b>: IP cổng của <b>router láng giềng</b> mà gói sẽ được gửi tới (bước nhảy kế tiếp). Hoặc dùng <b>exit interface</b> (cổng ra của chính router).</li><li><b>Default route</b> <code>0.0.0.0 0.0.0.0</code>: "mọi đích chưa biết" – thường trỏ ra Internet/ISP. Còn gọi là gateway of last resort.</li></ul>` },
          { h: 'Cấu trúc lệnh ip route', src: 'ext', html: cmd('iproute') + code('! R1 tới 2 LAN của R2\nR1(config)# ip route 10.1.1.0 255.255.255.0 209.165.200.226\nR1(config)# ip route 10.1.2.0 255.255.255.0 209.165.200.226\n! R2: một default route về R1 là đủ\nR2(config)# ip route 0.0.0.0 0.0.0.0 209.165.200.225') },
          { h: 'Cách xác định đường đi', src: 'ext', html: `<ol class="steps"><li>Liệt kê mọi mạng trong sơ đồ.</li><li>Với MỖI router: gạch các mạng nó nối trực tiếp → các mạng còn lại cần tuyến tĩnh.</li><li>Với mỗi mạng cần tuyến: tìm router láng giềng gần nhất trên đường tới mạng đó → next-hop = IP cổng của láng giềng trên đoạn nối chung.</li><li>Router "cụt" (chỉ có một lối ra) → dùng một default route cho gọn.</li><li><b>Đừng quên chiều về!</b> Gói ping đi được nhưng gói trả lời cũng cần tuyến ngược lại.</li></ol>` },
          { h: 'Đọc bảng định tuyến – show ip route', src: 'ext', html: cmd('shiproute') + code('Gateway of last resort is 209.165.200.225 to network 0.0.0.0\n\nS*   0.0.0.0/0 [1/0] via 209.165.200.225\nC    10.1.1.0/24 is directly connected, GigabitEthernet0/0/0\nL    10.1.1.1/32 is directly connected, GigabitEthernet0/0/0\nC    209.165.200.224/30 is directly connected, Serial0/1/0') + `<ul><li><b>C</b> connected, <b>L</b> local (IP của chính cổng), <b>S</b> static, <b>S*</b> default static.</li><li><code>[1/0]</code> = [administrative distance / metric]. Static có AD = 1.</li><li>Cổng đang down thì tuyến C của nó biến mất – và static route dùng next-hop qua cổng đó cũng biến mất.</li></ul>` },
          { h: 'Kiểm tra: ping và traceroute', src: 'ext', html: cmd('ping') + cmd('traceroute') + `<h4>Luyện viết lệnh</h4><div data-w="routeq"></div><a class="btn mt" href="#lab-b1-route">Lab định tuyến tĩnh R1–R2</a>` }
        ] },

      /* ---------- CHƯƠNG 7 ---------- */
      { id: 'm2-c7', no: 7, title: 'Access Point và thiết bị khác', mins: 30,
        goals: ['Hiểu Access Point, SSID, bảo mật không dây WPA2', 'Biết cách nối AP vào mạng, đặt IP và kết nối thiết bị không dây trên Packet Tracer', 'Kiểm tra kết nối không dây'],
        quiz: ['m2c7-1', 'm2c7-2', 'm2c7-3'],
        sections: [
          { h: 'Ghi chú nguồn', src: 'ext', html: `<div class="callout warn"><b>Toàn bộ chương là kiến thức mở rộng</b>Tài liệu Bài 2 có mục tiêu "Cấu hình Access Point" và "Cấu hình các thiết bị khác" nhưng <b>không đưa thông số</b> (SSID, mật khẩu, IP). Các giá trị dưới đây (ví dụ SSID <code>Lab-WiFi</code>) là ví dụ minh hoạ, không phải đề bài.</div>` },
          { h: 'Access Point là gì? Cách kết nối', src: 'ext', html: `${dg('ap')}<p><b>Access Point (AP)</b> phát sóng Wi-Fi, nối thiết bị không dây vào mạng LAN có dây. AP nối về <b>switch</b> bằng cáp thẳng; các thiết bị không dây nhận IP từ DHCP (thường là router) như máy có dây.</p>` },
          { h: 'SSID và bảo mật WPA2', src: 'ext', html: `<ul><li><b>SSID</b> (Service Set Identifier): tên mạng Wi-Fi hiển thị khi dò sóng.</li><li><b>Wireless Security</b>: Open (không mật khẩu – không nên), WEP (cũ, dễ bẻ), <b>WPA2-PSK</b> (mã hoá AES, mật khẩu chung ≥ 8 ký tự – mức tối thiểu nên dùng), WPA3 (mới hơn).</li></ul>` },
          { h: 'Cấu hình trên Packet Tracer (AccessPoint-PT)', src: 'ext', html: `<ol class="steps"><li>Network Devices → Wireless Devices → kéo <code>AccessPoint-PT</code>; nối Port 0 về switch bằng Copper Straight-Through.</li><li>Click AP → <b>Config</b> → <b>Port 1</b>: đặt <b>SSID</b>, chọn Authentication <b>WPA2-PSK</b>, nhập PSK Pass Phrase, Encryption AES.</li><li>Laptop: tab Physical → tắt nguồn → bỏ module mạng dây, lắp <code>WPC300N</code> (wireless) → bật nguồn.</li><li>Laptop → Desktop → <b>PC Wireless</b> → Connect → chọn SSID → nhập mật khẩu (hoặc Config → Wireless0 điền SSID/WPA2).</li><li>Desktop → IP Configuration: chọn DHCP (nếu có DHCP) hoặc Static với IP cùng mạng LAN và gateway là router.</li></ol>` },
          { h: 'Đặt IP và kiểm tra', src: 'ext', html: `<ul><li>Một số AP/router không dây (WRT300N) có giao diện web (Desktop → Web Browser → 192.168.0.1) để đặt IP quản trị, DHCP, SSID.</li><li>Kiểm tra: biểu tượng sóng nối giữa laptop và AP; <code>ipconfig</code> có IP đúng mạng; <code>ping</code> gateway và máy có dây.</li><li>Lỗi hay gặp: sai SSID/mật khẩu (phân biệt hoa thường), sai kiểu bảo mật giữa AP và client, laptop chưa thay card không dây.</li></ul>` }
        ] }
    ]
  });
})(window.NL);
