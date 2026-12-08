/* NetLab – Trợ giảng.
   - Nếu trang được cấp quyền "sample" (hỏi Claude) → dùng Claude thật, ghi rõ trên giao diện.
   - Nếu không → trợ giảng THEO NỘI DUNG (luật + dữ liệu của website), ghi rõ KHÔNG phải AI. */
(function () {
  const NL = window.NL;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
  const strip = h => String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(td|th)>/gi, ' | ').replace(/<\/tr>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();

  /* ---------- Kiến thức theo chủ đề (trợ giảng theo nội dung) ---------- */
  const TOPICS = [
    { k: ['router tu con so 0', 'router tu so 0', 'cau hinh router', 'bat dau router', 'router co ban'], t: 'Cấu hình Router từ con số 0 – 10 bước', h: `<ol>
      <li><b>Kết nối:</b> cáp Console từ PC tới cổng Console; Terminal 9600 bps, 8 data bits, Parity None, 1 stop bit, Flow Control None.</li>
      <li><b>Vào Privileged EXEC:</b> <code>Router&gt; enable</code> → dấu nhắc <code>Router#</code>.</li>
      <li><b>Vào Global Config:</b> <code>configure terminal</code> → <code>Router(config)#</code>.</li>
      <li><b>Đặt tên:</b> <code>hostname R1</code>.</li>
      <li><b>Banner:</b> <code>banner motd "Day la Router R1..."</code>.</li>
      <li><b>Mật khẩu console:</b> <code>line console 0</code> → <code>password Cisc0console@</code> → <code>login</code> → <code>exit</code>.</li>
      <li><b>Mật khẩu Telnet:</b> <code>line vty 0 4</code> → <code>password Cisc0VTY@</code> → <code>login</code> → <code>exit</code>.</li>
      <li><b>Mật khẩu enable + mã hoá:</b> <code>enable secret Cisc0@HuIT@</code>, <code>service password-encryption</code>.</li>
      <li><b>Cổng:</b> <code>interface g0/0/1</code> → <code>ip address 192.168.1.1 255.255.255.0</code> → <code>description R1-S1</code> → <code>no shutdown</code> → <code>exit</code>.</li>
      <li><b>Kiểm tra & lưu:</b> <code>end</code> → <code>show ip interface brief</code> → <code>copy running-config startup-config</code>.</li></ol>
      <p>Mật khẩu/IP ở trên lấy từ Bài 2 – Bài tập mẫu 2. Luyện ngay trong <a href="#lab-b2-r1">Lab R1</a>.</p>` },
    { k: ['switch tu con so 0', 'cau hinh switch', 'switch co ban'], t: 'Cấu hình Switch cơ bản', h: `<p>Giống router, khác ở chỗ IP quản trị đặt trên <code>interface vlan 1</code> và cần <code>ip default-gateway</code>:</p><ol><li><code>enable</code> → <code>configure terminal</code> → <code>hostname S1</code></li><li>Banner, line console 0, line vty 0 4, enable password/secret, service password-encryption</li><li><code>interface vlan 1</code> → <code>ip address 192.168.1.2 255.255.255.0</code> → <code>no shutdown</code></li><li><code>ip default-gateway 192.168.1.1</code> (nếu có router)</li><li><code>end</code> → <code>copy running-config startup-config</code></li></ol><p>Luyện: <a href="#lab-b2-sw">Lab S1</a>.</p>` },
    { k: ['che do', 'mode', 'dau nhac', 'prompt', 'user exec', 'privileged', 'global config'], t: 'Các chế độ CLI', h: `<ul><li><code>Router&gt;</code> User EXEC – chỉ xem, ping. Vào: đăng nhập. Ra: <code>exit</code>.</li><li><code>Router#</code> Privileged EXEC – <code>enable</code>. Về: <code>disable</code>.</li><li><code>Router(config)#</code> Global – <code>configure terminal</code>. Ra: <code>exit</code>/<code>end</code>/Ctrl+Z.</li><li><code>Router(config-if)#</code> Interface – <code>interface &lt;cổng&gt;</code>.</li><li><code>Router(config-line)#</code> Line – <code>line console 0</code> / <code>line vty 0 4</code>.</li></ul><p><b>Mẹo:</b> lệnh <code>show</code> chỉ chạy ở <code>#</code>; nếu đang ở (config) thì thêm <code>do</code>: <code>do show ip interface brief</code>.</p>` },
    { k: ['subnet', 'chia mang', 'muon bit', 'buoc nhay', 'flsm'], t: 'Chia mạng con (subnetting) – 5 bước', h: `<ol><li>Cần bao nhiêu mạng? Tìm n nhỏ nhất với 2ⁿ ≥ số mạng.</li><li>Bit host còn lại m = (32 − prefix cũ) − n. Kiểm tra 2ᵐ − 2 ≥ số máy.</li><li>Prefix mới = prefix cũ + n → đổi ra mask.</li><li>Bước nhảy = 256 − octet "đang chia" của mask.</li><li>Liệt kê Network ID: 0, bước, 2×bước…; Broadcast = Network kế tiếp − 1.</li></ol><p>Ví dụ tài liệu: 192.168.1.0/24 chia 4 phòng → n=2, m=6, /26, bước 64. Gõ <b>"cho bài tập"</b> để luyện.</p>` },
    { k: ['vlsm'], t: 'VLSM', h: `<ol><li>Sắp các mạng theo số host <b>giảm dần</b>.</li><li>Mỗi mạng: m nhỏ nhất với 2ᵐ − 2 ≥ host → khối 2ᵐ, prefix 32 − m.</li><li>Cấp phát lần lượt; mỗi mạng bắt đầu ở bội số kích thước khối của nó.</li><li>WAN 2 host → /30.</li></ol><p>Bài theo ngày sinh của tài liệu có điểm bất thường về thứ tự – xem <a href="#ex-b1-vd1">bài tập</a> và <a href="#notes">ghi chú</a>.</p>` },
    { k: ['ipv6', 'link-local', 'link local', 'rut gon'], t: 'IPv6 nhanh', h: `<ul><li>128 bit, 8 nhóm hex. Rút gọn: bỏ số 0 đầu mỗi nhóm; thay một dãy nhóm 0 liên tiếp dài nhất bằng <code>::</code> (chỉ 1 lần).</li><li>Bật định tuyến: <code>ipv6 unicast-routing</code>.</li><li>Đặt địa chỉ: <code>ipv6 address 2001:db8:1::1/64</code>; link-local: <code>ipv6 address FE80::1 link-local</code>.</li><li>PC dùng gateway <code>fe80::1</code> (Bài 1 mẫu 4).</li></ul>` },
    { k: ['dhcp', 'cap phat', 'scope', '169.254', 'apipa'], t: 'DHCP', h: `<ul><li>DORA: Discover → Offer → Request → Ack.</li><li>Bài mẫu 5: scope 192.168.1.1–60, loại trừ .1–.10 → cấp 50 IP, client đầu nhận <b>192.168.1.11</b>.</li><li>Nhận 169.254.x.x = không liên lạc được DHCP → kiểm tra scope đã Activate chưa.</li><li>Client: <code>ipconfig /release</code>, <code>ipconfig /renew</code>, <code>ipconfig /all</code>.</li></ul><p>Công cụ: <a href="#tool-dhcp">DHCP Range Calculator</a>.</p>` },
    { k: ['gateway', 'default gateway', 'cong mac dinh'], t: 'Default Gateway', h: '<p>Gateway của PC = <b>IP cổng router nằm cùng mạng với PC</b>. Ví dụ Bài 1 mẫu 3: PC1 192.168.10.10/24 → gateway 192.168.10.1 (R1 G0/0/0). Sai gateway thì PC vẫn ping được máy cùng mạng nhưng không ra được mạng khác.</p>' },
    { k: ['khong ping', 'ping khong', 'timed out', 'loi ping', 'su co'], t: 'Quy trình xử lý khi ping thất bại', h: `<ol><li>Ping chính mình / gateway → khoanh vùng.</li><li><code>show ip interface brief</code>: <i>administratively down</i> → <code>no shutdown</code>; <i>down/down</i> → cáp.</li><li>Kiểm tra IP + mask hai đầu cùng mạng.</li><li>Kiểm tra gateway của PC.</li><li>Khác mạng qua nhiều router: <code>show ip route</code> – đủ tuyến cả <b>chiều đi và chiều về</b>?</li></ol><p>Luyện: <a href="#trouble">Chẩn đoán sự cố</a>.</p>` },
    { k: ['cap', 'bam cap', 't568', 'cheo', 'thang'], t: 'Bấm cáp', h: '<p>T568B: trắng cam, cam, trắng xanh lá, xanh dương, trắng xanh dương, xanh lá, trắng nâu, nâu. Hai đầu cùng chuẩn = cáp thẳng (khác loại thiết bị); một đầu A một đầu B = cáp chéo (cùng loại thiết bị). Xem <a href="#m2-c2">Chương 2 – Học phần 2</a>.</p>' },
    { k: ['luu', 'save', 'copy run', 'nvram', 'mat cau hinh'], t: 'Lưu cấu hình', h: '<p><code>copy running-config startup-config</code> ở chế độ <code>#</code>, nhấn Enter khi hỏi tên file. running-config nằm trong RAM (mất khi tắt máy); startup-config nằm trong NVRAM.</p>' },
    { k: ['mat khau', 'password', 'secret', 'enable secret'], t: 'Các loại mật khẩu', h: '<ul><li><code>line console 0</code> + <code>password</code> + <code>login</code>: bảo vệ cổng console.</li><li><code>line vty 0 4</code>: bảo vệ Telnet.</li><li><code>enable password</code>: dạng rõ; <code>enable secret</code>: băm MD5, được ưu tiên khi có cả hai.</li><li><code>service password-encryption</code>: mã hoá (type 7) các mật khẩu dạng rõ.</li></ul><p><b>Thiếu "login"</b> thì mật khẩu line không được hỏi.</p>' },
    { k: ['route', 'dinh tuyen', 'ip route', 'static'], t: 'Định tuyến tĩnh', h: '<p>Cú pháp: <code>ip route &lt;mạng đích&gt; &lt;mask&gt; &lt;next-hop&gt;</code>. Next-hop là IP cổng của <b>router láng giềng</b>. Default route: <code>ip route 0.0.0.0 0.0.0.0 &lt;next-hop&gt;</code>. Luôn cấu hình đủ chiều về. Lab: <a href="#lab-b1-route">Định tuyến R1–R2</a>.</p>' }
  ];

  /* ---------- Trạng thái ---------- */
  let ai = null; // hàm sample nếu có
  let aiState = 'checking';
  const hist = []; // {role, content} cho AI
  let practice = null; // bài đang luyện {q, tries, hintLv}
  let hintOnly = true;
  let ctrl = null;

  function docContext() {
    const ex = (NL.exercises || []).map(e => `### ${e.mod === 1 ? 'Bài 1' : 'Bài 2'} – ${e.kind}: ${e.title}\n${strip(e.original)}`).join('\n\n');
    const an = (NL.anomalies || []).map(a => `- ${a.where}: ${strip(a.issue)}`).join('\n');
    return `TÀI LIỆU THỰC HÀNH (trích nguyên thông số):\n${ex}\n\nCÁC ĐIỂM BẤT THƯỜNG ĐÃ GHI NHẬN TRONG TÀI LIỆU:\n${an}`;
  }
  function instructions() {
    return `Bạn là trợ giảng môn Thực hành Mạng máy tính cho sinh viên Việt Nam MẤT GỐC. Trả lời bằng tiếng Việt, dễ hiểu, từng bước, ngắn gọn.
Quy tắc:
1. Bám sát tài liệu bên dưới, giữ nguyên mọi IP, subnet mask, hostname, mật khẩu, tên thiết bị. Không bịa nội dung bài thực hành. Khi nói kiến thức ngoài tài liệu, ghi "(mở rộng)".
2. Khi giải thích một lệnh Cisco, dùng đủ 8 mục: Câu lệnh; Ý nghĩa; Dùng khi nào; Chế độ cấu hình (dấu nhắc); Cách nhập; Kết quả mong đợi; Lỗi thường gặp; Cách khắc phục.
3. ${hintOnly ? 'CHẾ ĐỘ GỢI Ý ĐANG BẬT: khi sinh viên hỏi đáp án bài tập/bài thi, KHÔNG đưa đáp án cuối cùng; chỉ đưa gợi ý tăng dần (câu hỏi dẫn dắt, công thức, bước tiếp theo) và yêu cầu sinh viên tự làm rồi gửi lại để bạn kiểm tra.' : 'Sinh viên đã tắt chế độ chỉ gợi ý: có thể đưa lời giải đầy đủ, nhưng vẫn giải thích từng bước.'}
4. Nếu tài liệu mâu thuẫn, nói rõ chỗ mâu thuẫn thay vì tự sửa.
5. Không dùng HTML. Có thể dùng **đậm**, \`mã\` và khối \`\`\` cho lệnh.

${docContext()}`;
  }

  /* ---------- Hiển thị ---------- */
  function md(s) {
    let h = esc(s);
    h = h.replace(/```(?:\w+)?\n?([\s\S]*?)```/g, (_, c) => `<div class="code">${c.replace(/\n$/, '')}</div>`);
    h = h.replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/^#{1,4} (.+)$/gm, '<h4>$1</h4>');
    return h.split(/(<div class="code">[\s\S]*?<\/div>)/).map(p => p.startsWith('<div class="code">') ? p : p.replace(/\n/g, '<br>')).join('');
  }
  let box;
  function push(who, html) {
    const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; box.appendChild(d); box.scrollTop = box.scrollHeight; return d;
  }

  /* ---------- Trợ giảng theo nội dung ---------- */
  function findCmd(t) {
    const n = norm(t).replace(/^(lenh|giai thich|y nghia( cua)?|cach dung|la gi|\?)\s*/g, '').replace(/\s*(la gi|nghia la gi|dung de lam gi|\?)$/g, '').trim();
    if (!n) return null;
    const cs = NL.cmds || [];
    return cs.find(c => norm(c.cmd) === n) || cs.find(c => n.length >= 3 && norm(c.cmd).startsWith(n)) || cs.find(c => n.length >= 4 && n.includes(norm(c.cmd).split(' <')[0]) && norm(c.cmd).split(' <')[0].length >= 4);
  }
  function newPractice() {
    const q = NL.genQuestion();
    practice = { q, tries: 0, hintLv: 0 };
    push('ai', `<b>Bài luyện (tạo ngẫu nhiên):</b> ${q.q}<br><span class="small muted">Gõ câu trả lời của bạn. Gõ <b>gợi ý</b> để nhận gợi ý tăng dần, <b>đáp án</b> để xem lời giải, <b>bài khác</b> để đổi bài.</span>`);
  }
  function hintFor(p) {
    const q = p.q; p.hintLv++;
    const H = [
      'Bước 1: đổi prefix ra subnet mask và xác định octet đang bị "cắt" (octet có giá trị khác 0 và 255).',
      'Bước 2: bước nhảy = 256 − giá trị octet đó của mask. Network ID là bội số lớn nhất của bước nhảy mà ≤ octet tương ứng của IP.',
      'Bước 3: Broadcast = Network ID + kích thước khối − 1; IP đầu = Network + 1; IP cuối = Broadcast − 1. Số host = 2^(32 − prefix) − 2.'
    ];
    if (p.hintLv <= 3) return `<b>Gợi ý ${p.hintLv}/3:</b> ${H[p.hintLv - 1]}`;
    return '<b>Đã hết gợi ý.</b> Hãy thử trả lời, hoặc gõ <b>đáp án</b>.';
  }
  function ruleReply(text) {
    const n = norm(text);
    if (practice) {
      if (/^(goi y|hint|giup)/.test(n)) return push('ai', hintFor(practice));
      if (/^(dap an|loi giai|xem dap an)/.test(n)) { const q = practice.q; practice = null; NL.recordQ(q, false); return push('ai', `<b>Đáp án:</b> <code>${esc(q.ans[0])}</code><br>${q.exp}<br><span class="small muted">Gõ <b>cho bài tập</b> để làm bài mới.</span>`); }
      if (/^(bai khac|doi bai|bo qua)/.test(n)) return newPractice();
      if (/^[\d./\s]+$/.test(text.trim())) {
        const q = practice.q; practice.tries++;
        const ok = q.check(text);
        if (ok) { NL.recordQ(q, practice.tries === 1); practice = null; push('ai', `<b>Chính xác!</b> ${q.exp}`); return newPractice(); }
        return push('ai', practice.tries >= 2 && practice.hintLv === 0 ? `Chưa đúng (lần ${practice.tries}). ${hintFor(practice)}` : `Chưa đúng (lần ${practice.tries}). Kiểm tra lại phép tính, hoặc gõ <b>gợi ý</b>.`);
      }
    }
    if (/(cho|tao|ra)\s*(1\s*)?(bai|cau)\s*(tap|hoi|luyen)?|luyen tap|bai tap subnet|kiem tra toi/.test(n)) return newPractice();
    const c = findCmd(text);
    if (c) return push('ai', `Giải thích lệnh theo 8 mục:${NL.cmdCard(c)}`);
    const tp = TOPICS.map(t => ({ t, s: t.k.filter(k => n.includes(k)).reduce((a, k) => a + k.length, 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s)[0];
    if (tp) return push('ai', `<h4>${tp.t.t}</h4>${tp.t.h}`);
    // tra cứu IP nhanh: "192.168.1.130/26"
    const m = text.match(/(\d{1,3}(?:\.\d{1,3}){3})\s*\/\s*(\d{1,2})/);
    if (m && window.NetCalc) {
      const N = window.NetCalc; const ip = N.parseIP(m[1]); const p = +m[2];
      if (ip !== null && p >= 0 && p <= 32) {
        if (hintOnly) return push('ai', `Bạn đang ở <b>chế độ chỉ gợi ý</b> nên mình không tính sẵn. Hãy tự làm theo 3 bước: đổi /${p} ra mask → tìm bước nhảy → bội số gần nhất ≤ IP. Gửi kết quả để mình kiểm tra, hoặc tắt chế độ gợi ý / dùng <a href="#tool-ipv4">IPv4 Calculator</a>.`);
        const s = N.subnet(ip, p);
        return push('ai', `<b>${esc(m[1])}/${p}</b>: mask ${s.maskS}, Network ${s.netS}, Broadcast ${s.bcS}, dải ${s.firstS} – ${s.lastS}, ${s.usable} host dùng được.`);
      }
    }
    const g = (NL.glossary || []).find(x => n.includes(norm(x.t)) && norm(x.t).length >= 3);
    if (g) return push('ai', `<b>${esc(g.t)}</b> – ${esc(g.vi)}: ${esc(g.d)}`);
    push('ai', `Mình chưa tìm thấy nội dung phù hợp trong dữ liệu của website. Hãy thử: tên một lệnh (ví dụ <code>no shutdown</code>), một chủ đề (subnet, VLSM, IPv6, DHCP, gateway, mật khẩu, định tuyến), <b>router từ con số 0</b>, hoặc <b>cho bài tập</b>. Bạn cũng có thể tìm ở <a href="#dict">Từ điển lệnh</a>.`);
  }

  /* ---------- Claude ---------- */
  async function aiReply(text) {
    hist.push({ role: 'user', content: text });
    const msgs = hist.slice(-12).map((m, i) => ({ role: m.role, content: m.content }));
    if (msgs[0].role !== 'user') msgs.shift();
    msgs[0] = { role: 'user', content: instructions() + '\n\n---\nCÂU HỎI CỦA SINH VIÊN:\n' + msgs[0].content };
    const d = push('ai', '<span class="muted">Đang suy nghĩ…</span>');
    ctrl = new AbortController();
    setBusy(true);
    try {
      const r = await ai(msgs, { cache: false, signal: ctrl.signal, onText: ({ text: t }) => { d.innerHTML = md(t); box.scrollTop = box.scrollHeight; } });
      d.innerHTML = md(r.text) + (r.truncated ? '<p class="small muted">(Câu trả lời bị cắt bớt do quá dài.)</p>' : '');
      hist.push({ role: 'assistant', content: r.text });
    } catch (e) {
      hist.pop();
      if (e && e.code === 'not_granted') { aiState = 'off'; ai = null; renderBadge(); d.innerHTML = 'Claude không được cấp quyền trên trang này. Đã chuyển sang <b>trợ giảng theo nội dung</b>.'; ruleReply(text); }
      else if (e && e.code === 'rate_limited') d.innerHTML = 'Hệ thống đang bận (giới hạn tần suất). Vui lòng đợi một chút rồi hỏi lại.';
      else if (e && e.name === 'AbortError') d.innerHTML = (d.innerHTML || '') + '<p class="small muted">(Đã dừng.)</p>';
      else d.innerHTML = 'Không gọi được Claude lúc này. ' + esc((e && e.message) || '') + ' – thử lại, hoặc dùng các nút gợi ý nhanh.';
    } finally { setBusy(false); ctrl = null; }
  }

  let ui = {};
  function setBusy(b) { if (!ui.send) return; ui.send.textContent = b ? 'Dừng' : 'Gửi'; ui.busy = b; }
  function renderBadge() {
    if (!ui.badge) return;
    ui.badge.innerHTML = aiState === 'on' ? '<span class="tag ok">Đang dùng Claude (AI thật)</span>' : aiState === 'checking' ? '<span class="tag">Đang kiểm tra kết nối AI…</span>' : '<span class="tag warn">Trợ giảng theo nội dung – KHÔNG phải AI</span>';
    ui.note.innerHTML = aiState === 'on' ? 'Câu trả lời do Claude tạo, dựa trên nội dung 2 tài liệu. AI có thể sai – đối chiếu với bài giảng và tài liệu.' : 'Trang này không kết nối được AI, nên trợ giảng trả lời bằng nội dung có sẵn của website: giải thích lệnh (8 mục), chủ đề, bài luyện subnet với gợi ý tăng dần. Hãy dùng các từ khoá hoặc nút gợi ý.';
  }
  function send(text) {
    text = (text || '').trim(); if (!text) return;
    push('me', esc(text));
    if (aiState === 'on' && ai && !(practice && /^[\d./\s]+$|^(goi y|dap an|bai khac)/.test(norm(text)))) aiReply(text);
    else ruleReply(text);
  }

  function render(view) {
    view.innerHTML = `<div class="row between"><h1 style="margin:0">Trợ giảng</h1><div id="tbadge"></div></div>
      <p class="small muted" id="tnote"></p>
      <div class="row"><label class="row small" style="gap:6px;cursor:pointer"><input type="checkbox" id="thint" ${hintOnly ? 'checked' : ''}> Chế độ chỉ gợi ý (không đưa đáp án ngay – dùng khi luyện tập)</label><button class="btn ghost sm" id="tclear">Xoá hội thoại</button></div>
      <div class="chips" id="tchips">${['Router từ con số 0', 'Các chế độ CLI', 'Giải thích lệnh no shutdown', 'Giải thích lệnh enable secret', 'Cho bài tập subnet', 'VLSM làm thế nào?', 'Vì sao ping không được?', 'DHCP', 'Default Gateway là gì?'].map(c => `<button class="chip">${esc(c)}</button>`).join('')}</div>
      <div class="card chat"><div class="msgs" id="tmsgs" aria-live="polite"></div>
      <div class="composer"><textarea class="in" id="tin2" placeholder="Hỏi bất cứ điều gì về 2 bài thực hành… (Enter để gửi, Shift+Enter xuống dòng)" aria-label="Câu hỏi"></textarea><button class="btn" id="tsend">Gửi</button></div></div>`;
    box = view.querySelector('#tmsgs');
    ui = { badge: view.querySelector('#tbadge'), note: view.querySelector('#tnote'), send: view.querySelector('#tsend'), busy: false };
    renderBadge();
    push('ai', 'Chào bạn! Mình giúp bạn học từ con số 0: giải thích lệnh Cisco theo 8 mục, hướng dẫn từng bước, ra bài luyện subnet và gợi ý khi bạn bí. Bắt đầu bằng một nút bên trên, hoặc gõ câu hỏi.');
    const tin = view.querySelector('#tin2');
    ui.send.onclick = () => { if (ui.busy && ctrl) { ctrl.abort(); return; } send(tin.value); tin.value = ''; tin.focus(); };
    tin.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ui.send.click(); } });
    view.querySelectorAll('#tchips .chip').forEach(b => b.onclick = () => send(b.textContent));
    view.querySelector('#thint').onchange = e => { hintOnly = e.target.checked; push('ai', hintOnly ? 'Đã bật <b>chế độ chỉ gợi ý</b>.' : 'Đã tắt chế độ chỉ gợi ý – có thể xem lời giải đầy đủ.'); };
    view.querySelector('#tclear').onclick = () => { hist.length = 0; practice = null; box.innerHTML = ''; push('ai', 'Đã xoá hội thoại. Bạn muốn học gì tiếp?'); };
    if (aiState !== 'on') detect();
  }
  let detecting = false;
  async function detect() {
    if (detecting) return; detecting = true;
    try {
      if (window.claude && typeof window.claude.use === 'function') { const s = await window.claude.use('sample'); if (s) { ai = s; aiState = 'on'; } else aiState = 'off'; }
      else aiState = 'off';
    } catch (e) { aiState = 'off'; }
    detecting = false; renderBadge();
  }
  // Kiểm tra ngay khi nạp để trang trợ giảng hiển thị đúng trạng thái
  if (window.claude && typeof window.claude.use === 'function') detect(); else aiState = 'off';
  window.Tutor = { render };
})();
