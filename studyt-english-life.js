/* Englishverse v84 — English Life Simulation: một ngày sống trong thế giới nói tiếng Anh (bản đồ thành phố 3D, 4 hoạt động trong ngày, nhập vai với AI hoặc kịch bản). Nạp sau studyt-english-v83.js. */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.D) return; const D = EV.D; const { h, html, toast, speak, listen, award, progress, shuffle, norm, card, pageHead, btn, save } = EV; const S = () => EV.S();
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches; const lowQ = () => matchMedia('(max-width: 800px)').matches || (navigator.hardwareConcurrency || 4) <= 2;
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } };
  const loadJs = (src, flag) => window[flag] ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được ' + src)); document.head.append(s); });
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const today = () => new Date().toISOString().slice(0, 10);
  const L = () => { const s = S(); if (!s.life) s.life = { done: {}, total: 0, ai: true, days: {} }; return s.life; };
  const hasBackend = () => { try { return typeof sb !== 'undefined' && sb && sb.functions && typeof me !== 'undefined' && me && me.id; } catch (_) { return false; } };

  /* ============ KỊCH BẢN MỘT NGÀY ============ */
  // c: [[câu tốt 1, dịch], [câu tốt 2, dịch], [câu chưa hợp, dịch]]
  const b = (npc, vi, c, keys, task, hint) => ({ npc, vi, c, keys, task, hint });
  const SCENES = [
    { id: 'life-cafe', time: '07:45', icon: '☕', period: 'Buổi sáng', title: 'Gọi cappuccino ở quán cà phê', place: 'Moon Café', theme: 'cafe', who: 'Emma (nhân viên pha chế)', role: 'a friendly barista at Moon Café', goal: 'order a cappuccino, choose a size, say for here or to go, and pay', lv: 0, color: '#d9a066',
      beats: [
        b('Good morning! Welcome to Moon Café. What can I get you?', 'Chào buổi sáng! Chào mừng đến Moon Café. Bạn dùng gì ạ?', [['Can I have a cappuccino, please?', 'Cho mình một ly cappuccino nhé?'], ['I would like a cappuccino, please.', 'Mình muốn một ly cappuccino.'], ['I am fine, thank you.', 'Mình khỏe, cảm ơn.']], ['cappuccino', 'coffee', 'latte', 'tea'], 'Gọi một ly cappuccino', 'Dùng “Can I have …, please?” hoặc “I would like …”'),
        b('Sure! What size would you like? Small, medium or large?', 'Dạ được! Bạn muốn cỡ nào? Nhỏ, vừa hay lớn?', [['Medium, please.', 'Cỡ vừa nhé.'], ['A large one, please.', 'Cho mình một ly lớn.'], ['Yes, I like coffee.', 'Vâng, mình thích cà phê.']], ['small', 'medium', 'large', 'big'], 'Chọn cỡ ly', 'Nói “small / medium / large” kèm “please”.'),
        b('Is that for here or to go?', 'Bạn dùng tại chỗ hay mang đi?', [['For here, please.', 'Dùng tại chỗ nhé.'], ['To go, please.', 'Mang đi nhé.'], ['It is eight o’clock.', 'Tám giờ rồi.']], ['here', 'go', 'take'], 'Chọn dùng tại chỗ hay mang đi', '“For here” = tại chỗ, “to go” = mang đi.'),
        b('Would you like anything else? A croissant, maybe?', 'Bạn dùng thêm gì không? Một cái bánh sừng bò chẳng hạn?', [['No, thank you. That is all.', 'Không, cảm ơn. Vậy thôi.'], ['Yes, one croissant, please.', 'Có, cho mình một cái croissant.'], ['I am a student.', 'Mình là sinh viên.']], ['no', 'yes', 'croissant', 'thank', 'all'], 'Trả lời món gọi thêm', 'Từ chối lịch sự: “No, thank you.”'),
        b('That is four dollars fifty. Cash or card?', 'Tất cả là 4,5 đô. Bạn trả tiền mặt hay thẻ?', [['By card, please.', 'Mình trả bằng thẻ.'], ['Cash, please. Here you are.', 'Tiền mặt nhé. Của bạn đây.'], ['Where is the toilet?', 'Nhà vệ sinh ở đâu?']], ['card', 'cash', 'pay'], 'Chọn cách thanh toán', 'Nói “By card” hoặc “Cash”.'),
        b('Here is your cappuccino. Enjoy your day!', 'Cappuccino của bạn đây. Chúc một ngày tốt lành!', [['Thank you very much. You too!', 'Cảm ơn nhiều. Bạn cũng vậy nhé!'], ['Thanks! Have a nice day!', 'Cảm ơn! Chúc bạn ngày vui!'], ['I do not know.', 'Mình không biết.']], ['thank', 'you too', 'nice', 'bye', 'good'], 'Cảm ơn và chào tạm biệt', 'Cảm ơn rồi chúc lại: “You too!”')
      ] },
    { id: 'life-campus', time: '12:30', icon: '🎓', period: 'Buổi trưa', title: 'Trò chuyện với bạn ở đại học', place: 'Sân trường đại học', theme: 'campus', who: 'Mai (bạn cùng lớp)', role: 'Mai, a friendly university classmate', goal: 'greet a friend, talk about classes, and agree to have lunch together', lv: 0, color: '#ff6a5a',
      beats: [
        b('Hey! Long time no see. How are you?', 'Ê! Lâu quá không gặp. Bạn khỏe không?', [['I am great, thanks. And you?', 'Mình khỏe, cảm ơn. Còn bạn?'], ['Pretty good! How about you?', 'Khá tốt! Còn bạn thì sao?'], ['I am twenty years old.', 'Mình hai mươi tuổi.']], ['good', 'great', 'fine', 'well', 'thank', 'and you', 'how about'], 'Chào hỏi và hỏi lại bạn', 'Trả lời rồi hỏi lại: “And you?”'),
        b('I am good too! What class do you have this afternoon?', 'Mình cũng ổn! Chiều nay bạn có tiết gì?', [['I have English class at two o’clock.', 'Hai giờ mình có tiết tiếng Anh.'], ['I have a math class at two.', 'Hai giờ mình có tiết toán.'], ['I like the color green.', 'Mình thích màu xanh lá.']], ['class', 'have', 'english', 'math', 'at', 'lesson'], 'Nói về tiết học buổi chiều', 'Dùng “I have … class at …”'),
        b('Nice! Are you free for lunch? The canteen has noodles today.', 'Hay đó! Bạn rảnh ăn trưa không? Hôm nay căn tin có mì.', [['Yes, I am free. Let us go!', 'Có, mình rảnh. Đi thôi!'], ['Sure, I would love to.', 'Chắc chắn rồi, mình rất muốn.'], ['No, thank you, I am a teacher.', 'Không, cảm ơn, mình là giáo viên.']], ['yes', 'sure', 'free', 'love', 'go', 'ok'], 'Nhận lời đi ăn trưa', 'Đồng ý: “Sure!” hoặc “Yes, I am free.”'),
        b('What would you like to eat?', 'Bạn muốn ăn gì?', [['I would like some noodles, please.', 'Mình muốn ăn một ít mì.'], ['I would like chicken and rice.', 'Mình muốn cơm gà.'], ['I am from Vietnam.', 'Mình đến từ Việt Nam.']], ['noodle', 'rice', 'chicken', 'like', 'eat', 'bread'], 'Gọi món ăn trưa', 'Dùng “I would like …”'),
        b('Great! Let us meet at the library at six after class. Okay?', 'Tuyệt! Mình gặp ở thư viện lúc sáu giờ sau giờ học nhé. Được không?', [['Okay, see you at six.', 'Được, sáu giờ gặp nhé.'], ['Sounds good. See you later!', 'Nghe hay đó. Hẹn gặp lại!'], ['It is too hot.', 'Nóng quá.']], ['ok', 'see you', 'good', 'six', 'later', 'sound'], 'Hẹn gặp lại', 'Chốt hẹn: “See you at six.”')
      ] },
    { id: 'life-market', time: '16:00', icon: '🛒', period: 'Buổi chiều', title: 'Đi siêu thị: hỏi giá và thanh toán', place: 'Siêu thị FreshMart', theme: 'market', who: 'Tom (nhân viên siêu thị)', role: 'Tom, a polite supermarket assistant and cashier', goal: 'ask where the milk is, ask the price of apples, decide to buy, and pay', lv: 0, color: '#35e08a',
      beats: [
        b('Hello! Can I help you find something?', 'Xin chào! Tôi giúp bạn tìm gì không?', [['Yes, where is the milk, please?', 'Vâng, sữa ở đâu vậy?'], ['Excuse me, where can I find the milk?', 'Xin lỗi, tôi tìm sữa ở đâu?'], ['I am from Vietnam.', 'Tôi đến từ Việt Nam.']], ['where', 'milk', 'find'], 'Hỏi vị trí quầy sữa', 'Dùng “Where is …?”'),
        b('The milk is in the dairy aisle, on your left. Anything else?', 'Sữa ở dãy sữa bên trái bạn. Còn gì nữa không?', [['How much are these apples?', 'Những quả táo này giá bao nhiêu?'], ['How much is the bread?', 'Bánh mì giá bao nhiêu?'], ['Yes, I am happy.', 'Vâng, tôi vui.']], ['how much', 'price', 'apple', 'bread', 'cost'], 'Hỏi giá', 'Hỏi giá: “How much is / are …?”'),
        b('The apples are three dollars twenty a kilo.', 'Táo giá 3,2 đô một ký.', [['That is fine. I will take two kilos.', 'Được. Tôi lấy hai ký.'], ['Okay, I will take them, please.', 'Được, tôi lấy chúng.'], ['I do not like school.', 'Tôi không thích trường học.']], ['take', 'okay', 'fine', 'buy', 'two', 'one', 'ok'], 'Quyết định mua', 'Dùng “I will take …”'),
        b('Would you like a bag? It costs ten cents.', 'Bạn có lấy túi không? Giá mười xu.', [['No, thanks. I have my own bag.', 'Không, cảm ơn. Tôi có túi riêng.'], ['Yes, one bag, please.', 'Có, cho tôi một cái túi.'], ['It is Monday.', 'Hôm nay thứ Hai.']], ['bag', 'no', 'yes', 'thank'], 'Trả lời về túi đựng', 'Trả lời Yes/No rồi thêm ý.'),
        b('Your total is eleven dollars forty. How would you like to pay?', 'Tổng cộng là 11,4 đô. Bạn thanh toán thế nào?', [['By card, please.', 'Tôi trả bằng thẻ.'], ['I will pay in cash.', 'Tôi trả tiền mặt.'], ['I am a student.', 'Tôi là sinh viên.']], ['card', 'cash', 'pay'], 'Chọn cách thanh toán', 'Nói “By card” hoặc “In cash”.'),
        b('Here is your receipt. Thank you for shopping with us!', 'Hóa đơn của bạn đây. Cảm ơn bạn đã mua sắm!', [['Thank you. Have a nice day!', 'Cảm ơn. Chúc bạn ngày vui!'], ['Thanks! Goodbye.', 'Cảm ơn! Tạm biệt.'], ['I do not know.', 'Tôi không biết.']], ['thank', 'bye', 'nice', 'good'], 'Cảm ơn và chào', 'Kết thúc lịch sự: “Thank you. Goodbye!”')
      ] },
    { id: 'life-interview', time: '19:30', icon: '💼', period: 'Buổi tối', title: 'Phỏng vấn xin việc', place: 'Văn phòng công ty', theme: 'office', who: 'Ms. Hart (nhà tuyển dụng)', role: 'Ms. Hart, a professional but kind job interviewer', goal: 'introduce yourself, explain why you want the job, talk about teamwork, and ask a question', lv: 1, color: '#6aa8ff',
      beats: [
        b('Good evening. Please have a seat. Tell me about yourself.', 'Chào buổi tối. Mời ngồi. Hãy giới thiệu về bạn.', [['My name is Linh. I am a student.', 'Tên mình là Linh. Mình là sinh viên.'], ['I am Linh. I study English at university.', 'Mình là Linh. Mình học tiếng Anh ở đại học.'], ['I like pizza.', 'Mình thích pizza.']], ['i am', 'my name', 'student', 'work', 'study'], 'Giới thiệu bản thân', 'Nói tên và nghề: “My name is … I am …”'),
        b('Why do you want this job?', 'Vì sao bạn muốn công việc này?', [['I want to learn and work with people.', 'Mình muốn học hỏi và làm việc với mọi người.'], ['Because I like this company.', 'Vì mình thích công ty này.'], ['I am hungry.', 'Mình đói.']], ['want', 'learn', 'like', 'because', 'interest', 'job'], 'Nói lý do ứng tuyển', 'Dùng “I want to …” hoặc “because”.'),
        b('Can you work in a team?', 'Bạn làm việc nhóm được không?', [['Yes, I can. I enjoy working in a team.', 'Được. Mình thích làm việc nhóm.'], ['Yes, I can. I listen and help others.', 'Được. Mình biết lắng nghe và giúp đỡ.'], ['No, the weather is hot.', 'Không, trời nóng.']], ['yes', 'can', 'team', 'help', 'listen'], 'Nói về làm việc nhóm', 'Trả lời “Yes, I can.” rồi thêm một ý.'),
        b('What is your biggest strength?', 'Điểm mạnh lớn nhất của bạn là gì?', [['I am hard-working and I learn fast.', 'Mình chăm chỉ và học nhanh.'], ['I am patient and friendly.', 'Mình kiên nhẫn và thân thiện.'], ['I have a red bag.', 'Mình có cái túi đỏ.']], ['am', 'hard', 'learn', 'patient', 'friendly', 'strong', 'good at'], 'Nói điểm mạnh', 'Dùng “I am …” + tính từ.'),
        b('Do you have any questions for us?', 'Bạn có câu hỏi nào cho chúng tôi không?', [['When can I start? Thank you for your time.', 'Khi nào mình có thể bắt đầu? Cảm ơn thời gian của chị.'], ['What is the next step? Thank you.', 'Bước tiếp theo là gì? Cảm ơn.'], ['I do not know.', 'Mình không biết.']], ['when', 'what', 'how', 'thank', 'start', 'step'], 'Đặt câu hỏi và cảm ơn', 'Hỏi một câu rồi cảm ơn.')
      ] }
  ];
  const EXTRA_IDS = ['airport', 'hotel', 'restaurant', 'direction', 'school', 'foreign'];
  const EXTRA_POS = { airport: [0, -11], hotel: [11, -1], restaurant: [-11, 0], direction: [0, 11.5], school: [8.5, 8], foreign: [-8.5, -8.5] };
  EV.LIFE = { scenes: SCENES };

  /* ============ BẢN ĐỒ THÀNH PHỐ 3D ============ */
  async function cityMap(host, spots, onPick) {
    const T = await loadThree(); const own = []; const reg = x => { own.push(x); return x; };
    const canvas = document.createElement('canvas'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Bản đồ thành phố 3D. Kéo để xoay, bấm vào tòa nhà phát sáng để bắt đầu một hoạt động. Các hoạt động cũng có trong danh sách bên dưới.'); host.prepend(canvas);
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: !lowQ() }); } catch (e) { canvas.remove(); throw e; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowQ() ? 1 : 1.6)); renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene(); scene.background = new T.Color(0x000000); scene.fog = new T.Fog(0x000000, 32, 90);
    const cam = new T.PerspectiveCamera(48, 1, .1, 120);
    scene.add(new T.HemisphereLight(0xbfd0ff, 0x101010, 1.1)); const dl = new T.DirectionalLight(0xffe3b0, 1.1); dl.position.set(-8, 14, 6); scene.add(dl);
    const add = (geo, m, x, y, z) => { const me = new T.Mesh(reg(geo), m); me.position.set(x, y, z); scene.add(me); return me; };
    const mat = (c, e) => reg(new T.MeshStandardMaterial({ color: c, roughness: .85, metalness: .05, emissive: e || 0, emissiveIntensity: e ? 1 : 0 }));
    add(new T.CircleGeometry(40, 64), mat(0x0c0c0c), 0, 0, 0).rotation.x = -Math.PI / 2;
    const grid = new T.GridHelper(80, 80, 0x202020, 0x141414); grid.position.y = .01; scene.add(grid); own.push(grid.geometry, grid.material);
    // đường
    const road = mat(0x171717); [[0, 0, 70, 1.6], [0, 0, 1.6, 70]].forEach(([x, z, w, d]) => add(new T.BoxGeometry(w, .03, d), road, x, .02, z)); const ringR = add(new T.RingGeometry(8.6, 9.8, 64), road, 0, .025, 0); ringR.rotation.x = -Math.PI / 2;
    const dash = reg(new T.MeshBasicMaterial({ color: 0x3a3a3a })); for (let k = -20; k < 20; k += 2) { add(new T.BoxGeometry(.9, .03, .08), dash, k, .045, 0); add(new T.BoxGeometry(.08, .03, .9), dash, 0, .045, k); }
    // cửa sổ sáng
    const wc = document.createElement('canvas'); wc.width = wc.height = 64; const g = wc.getContext('2d'); g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 64, 64); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let y = 4; y < 64; y += 8) for (let x = 4; x < 64; x += 8) { g.fillStyle = rnd() < .3 ? (rnd() < .5 ? '#ffcf80' : '#9fd8ff') : '#161616'; g.fillRect(x, y, 4, 5); }
    const wt = reg(new T.CanvasTexture(wc)); wt.colorSpace = T.SRGBColorSpace; wt.wrapS = wt.wrapT = T.RepeatWrapping;
    const spotXZ = Object.values(spots).map(s => s.p); const near = (x, z) => spotXZ.some(([a, c]) => Math.hypot(a - x, c - z) < 3.4);
    const edge = reg(new T.LineBasicMaterial({ color: 0x2d2d2d })); let bn = 0;
    for (let k = 0; k < 520 && bn < 130; k++) { const x = (rnd() - .5) * 64, z = (rnd() - .5) * 64; if (Math.hypot(x, z) > 31 || near(x, z) || Math.abs(x) < 1.8 || Math.abs(z) < 1.8 || (Math.hypot(x, z) > 8.1 && Math.hypot(x, z) < 10.3)) continue; const w = 1.2 + rnd() * 1.6, d = 1.2 + rnd() * 1.6, hh = .8 + rnd() * rnd() * 5.2; const m = reg(new T.MeshStandardMaterial({ color: 0xb0b0b0, map: wt.clone(), roughness: .9 })); m.map.repeat.set(Math.max(1, Math.round(w)), Math.max(1, Math.round(hh * 1.2))); m.map.needsUpdate = true; own.push(m.map); const bld = add(new T.BoxGeometry(w, hh, d), m, x, hh / 2, z); const eg = new T.LineSegments(reg(new T.EdgesGeometry(bld.geometry)), edge); bld.add(eg); bn++; }
    // đường chân trời, cây, đèn đường: mọi hướng đều có chi tiết
    for (let k = 0; k < 46; k++) { const a = k / 46 * 6.2832, r = 36 + rnd() * 6, hh = 4 + rnd() * 12, w = 2 + rnd() * 3; const m = reg(new T.MeshStandardMaterial({ color: 0x909090, map: wt.clone(), roughness: .9 })); m.map.repeat.set(Math.max(1, Math.round(w)), Math.max(2, Math.round(hh * 1.1))); own.push(m.map); const sk = add(new T.BoxGeometry(w, hh, w), m, Math.cos(a) * r, hh / 2, Math.sin(a) * r); sk.add(new T.LineSegments(reg(new T.EdgesGeometry(sk.geometry)), edge)); }
    const leaf = mat(0x1d5a36), trunk = mat(0x2a1d14); for (let k = 0; k < 70; k++) { const a = rnd() * 6.2832, r = 4 + rnd() * 26; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (near(x, z) || Math.abs(x) < 1.6 || Math.abs(z) < 1.6 || (r > 8.1 && r < 10.3)) continue; add(new T.CylinderGeometry(.07, .1, .8, 6), trunk, x, .4, z); const cn = add(new T.ConeGeometry(.55, 1.5, 8), leaf, x, 1.5, z); cn.scale.setScalar(.8 + rnd() * .6); }
    const lampB = reg(new T.MeshBasicMaterial({ color: 0xffdf9a })), poleM = mat(0x222222); for (let k = -26; k <= 26; k += 4.4) { [[k, 1.2], [k, -1.2], [1.2, k], [-1.2, k]].forEach(([x, z], i) => { if (i % 2 && k % 8 > 4) return; add(new T.CylinderGeometry(.03, .04, 1.7, 5), poleM, x, .85, z); add(new T.SphereGeometry(.1, 8, 6), lampB, x, 1.75, z); }); }
    const tw = (txt, col, x, z, ry, y) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const q = c.getContext('2d'); q.fillStyle = '#050505'; q.fillRect(0, 0, 256, 96); q.strokeStyle = col; q.lineWidth = 6; q.strokeRect(5, 5, 246, 86); q.fillStyle = col; q.font = '800 44px system-ui,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 128, 50); const t = reg(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; const m = add(new T.PlaneGeometry(2.4, .9), reg(new T.MeshBasicMaterial({ map: t })), x, y, z); m.rotation.y = ry; };
    [['HOTEL', '#ffcf6a', 14, 3, 0, 3.2], ['BAKERY', '#ff8a3d', -14, -3, Math.PI / 2, 2.4], ['METRO', '#36d9ff', -3, 14, Math.PI, 3.6], ['CINEMA', '#ff647c', 3, -15, 0, 3], ['BOOKS', '#7bd88f', 16, 12, -.7, 2.6], ['PHARMACY', '#24c995', -16, 11, .8, 2.8], ['TAXI', '#f4e04d', 12, -12, 0, 2.2], ['PIZZA', '#ff6a5a', -12, -13, 0, 2.5]].forEach(a => tw(...a));
    // địa điểm
    const pick = []; const labels = []; const lbl = (txt, col, sub) => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const q = c.getContext('2d'); q.fillStyle = 'rgba(0,0,0,.82)'; q.strokeStyle = col; q.lineWidth = 5; const r = 26; q.beginPath(); q.moveTo(r, 4); q.arcTo(508, 4, 508, 156, r); q.arcTo(508, 156, 4, 156, r); q.arcTo(4, 156, 4, 4, r); q.arcTo(4, 4, 508, 4, r); q.fill(); q.stroke(); q.fillStyle = '#fff'; q.font = '800 46px system-ui,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 256, sub ? 62 : 80); if (sub) { q.fillStyle = col; q.font = '700 34px system-ui,sans-serif'; q.fillText(sub, 256, 116); } const t = reg(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(reg(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))); sp.scale.set(4.6, 1.44, 1); return sp; };
    Object.entries(spots).forEach(([id, s]) => { const col = new T.Color(s.color); const gp = new T.Group(); gp.position.set(s.p[0], 0, s.p[1]); scene.add(gp); gp.userData.id = id; const hh = s.main ? 3.4 : 2.4; const body = new T.Mesh(reg(new T.BoxGeometry(2.2, hh, 2.2)), reg(new T.MeshStandardMaterial({ color: 0x111111, emissive: col, emissiveIntensity: s.done ? .12 : .35, roughness: .6 }))); body.position.y = hh / 2; gp.add(body); const eg = new T.LineSegments(reg(new T.EdgesGeometry(body.geometry)), reg(new T.LineBasicMaterial({ color: col }))); body.add(eg); const pad = new T.Mesh(reg(new T.RingGeometry(1.9, 2.15, 48)), reg(new T.MeshBasicMaterial({ color: s.done ? 0x35e08a : col, side: T.DoubleSide }))); pad.rotation.x = -Math.PI / 2; pad.position.y = .06; gp.add(pad); const beam = new T.Mesh(reg(new T.CylinderGeometry(.06, .06, 6, 6)), reg(new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55 }))); beam.position.y = hh + 3; gp.add(beam); const sp = lbl(s.icon + ' ' + s.short, s.done ? '#35e08a' : s.color, s.sub); sp.position.y = hh + 1.2; gp.add(sp); labels.push(sp); body.userData.id = id; pick.push(body); gp.userData.pad = pad; gp.userData.beam = beam; gp.userData.body = body; s.gp = gp; });
    // xe và người đi bộ
    const cars = []; for (let k = 0; k < 7; k++) { const cg = new T.Group(); cg.add(new T.Mesh(reg(new T.BoxGeometry(.7, .25, .35)), mat(0x222222))); const hl = new T.Mesh(reg(new T.BoxGeometry(.06, .08, .28)), reg(new T.MeshBasicMaterial({ color: k % 2 ? 0xffe9b0 : 0xff5a4a }))); hl.position.set(.36, .02, 0); cg.add(hl); cg.position.y = .18; scene.add(cg); cars.push({ g: cg, a: k / 7 * 6.283, r: 9.2 + (k % 2) * .0, sp: (k % 2 ? 1 : -1) * (.08 + (k % 3) * .02) }); }
    const dots = []; for (let k = 0; k < 26; k++) { const dm = new T.Mesh(reg(new T.SphereGeometry(.07, 6, 5)), reg(new T.MeshBasicMaterial({ color: [0xffe2b0, 0x9fd8ff, 0xffa0a0][k % 3] }))); dm.position.y = .12; scene.add(dm); dots.push({ m: dm, ax: k % 2, o: (k * 1.7) % 40 - 20, v: (k % 3 + 1) * .25 * (k % 4 < 2 ? 1 : -1), off: ((k % 5) - 2) * .22 + (k % 2 ? .95 : -.95) }); }
    // camera quỹ đạo
    let az = .6, el = .78, dist = 30, drag = null, moved = 0, auto = !reduce(); const base = lowQ() ? 34 : 30; dist = base;
    const setCam = () => { cam.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, 1, 0); };
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; auto = false; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); az -= dx * .006; el = Math.max(.08, Math.min(1.4, el + dy * .005)); drag.x = e.clientX; drag.y = e.clientY; } else hover(e); });
    const ray = new T.Raycaster(), ndc = new T.Vector2(); const hit = e => { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); const hs = ray.intersectObjects(pick, false); return hs.length ? hs[0].object.userData.id : null; };
    let hov = null; const hover = e => { const id = hit(e); if (id !== hov) { hov = id; canvas.style.cursor = id ? 'pointer' : 'grab'; } };
    canvas.addEventListener('pointerup', e => { const was = drag; drag = null; if (was && moved < 6) { const id = hit(e); if (id) onPick(id); } });
    canvas.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(9, Math.min(62, dist + Math.sign(e.deltaY) * 2)); }, { passive: false });
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: () => az -= .12, ArrowRight: () => az += .12, ArrowUp: () => el = Math.min(1.4, el + .06), ArrowDown: () => el = Math.max(.08, el - .06) }[e.key]; if (k) { e.preventDefault(); k(); } }); canvas.tabIndex = 0;
    const ro = new ResizeObserver(() => { const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }); ro.observe(host);
    let raf = 0, alive = true, vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; loop(); }); io.observe(canvas);
    const loop = () => { if (!raf && alive && vis && !document.hidden) raf = requestAnimationFrame(frame); }; document.addEventListener('visibilitychange', loop);
    function frame() { raf = 0; if (!alive) return; const t = performance.now() / 1000; if (auto) az += .0017;
      cars.forEach(c => { c.a += c.sp * .016; c.g.position.x = Math.cos(c.a) * c.r; c.g.position.z = Math.sin(c.a) * c.r; c.g.rotation.y = -c.a + (c.sp > 0 ? -Math.PI / 2 : Math.PI / 2); });
      dots.forEach(d => { d.o += d.v * .016; if (d.o > 20) d.o = -20; if (d.o < -20) d.o = 20; if (d.ax) d.m.position.set(d.o, .12, d.off); else d.m.position.set(d.off, .12, d.o); });
      Object.values(spots).forEach(s => { const gp = s.gp; if (!gp) return; const p = 1 + Math.sin(t * 2 + gp.position.x) * .06; gp.userData.pad.scale.set(p, p, p); gp.userData.beam.material.opacity = .35 + Math.sin(t * 2.4 + gp.position.z) * .2; gp.userData.body.material.emissiveIntensity = (s.done ? .12 : .3) + (hov === gp.userData.id ? .35 : 0); });
      setCam(); renderer.render(scene, cam); loop(); }
    setCam(); loop();
    return { dispose() { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', loop); own.forEach(x => { try { if (x.map && x.map.dispose) x.map.dispose(); x.dispose(); } catch (_) {} }); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); canvas.remove(); } };
  }

  /* ============ MÀN HÌNH CHÍNH: MỘT NGÀY ============ */
  const dayDone = () => { const l = L(); return SCENES.filter(s => l.done[s.id] === today()).length; };
  EV.reg('life', { render(host) {
    const l = L(); const k = dayDone();
    host.append(pageHead('Thực Anh', 'English Life Simulation: bước vào thành phố nơi mọi việc trong ngày đều bằng tiếng Anh. Mỗi nơi là một bài học thật: gọi cà phê, trò chuyện ở trường, mua sắm, phỏng vấn.'));
    const top = h('div', 'evl-top'); const clock = h('div', 'evl-clock'); clock.innerHTML = '<b>Hôm nay ' + k + '/' + SCENES.length + '</b><span>hoạt động hoàn thành</span><i><u style="width:' + (k / SCENES.length * 100) + '%"></u></i>'; top.append(clock); host.append(top);
    const spots = {}; SCENES.forEach((s, i) => { spots[s.id] = { p: [[-6, -4], [6.2, -4.6], [5.6, 5.4], [-5.4, 5.6]][i], color: s.color, icon: s.icon, short: s.place.replace('Sân trường ', '').replace('Văn phòng công ty', 'Văn phòng'), sub: s.time, main: true, done: l.done[s.id] === today() }; });
    EXTRA_IDS.forEach(id => { const sc = D.SCENARIOS.find(x => x.id === id); if (sc) spots[id] = { p: EXTRA_POS[id], color: '#9a9a9a', icon: sc.icon, short: sc.place, sub: '', main: false, done: false }; });
    const wrap = h('div', 'evl-map'); host.append(wrap); const cap = h('div', 'evl-maphint', 'Kéo để xoay · cuộn để thu phóng · bấm tòa nhà phát sáng để vào'); wrap.append(cap);
    const openId = id => { const sc = SCENES.find(s => s.id === id); if (sc) EV.lifeScene(host, sc); else if (EV.speakRoom) EV.speakRoom(host, D.SCENARIOS.find(x => x.id === id)); };
    if (webgl()) cityMap(wrap, spots, openId).then(m => { if (!EV.root || !wrap.isConnected) { m.dispose(); return; } EV.world = m; }).catch(() => { wrap.classList.add('nogl'); });
    else wrap.classList.add('nogl');
    const tl = card('Lịch một ngày', 'Làm lần lượt từ sáng đến tối, hoặc chọn nơi bạn muốn. Hoàn thành cả 4 hoạt động trong ngày để nhận thưởng.'); const row = h('div', 'evl-slots');
    SCENES.forEach(sc => { const done = l.done[sc.id] === today(); const c = h('button', 'evl-slot' + (done ? ' done' : '')); c.type = 'button'; c.style.setProperty('--c', sc.color); c.innerHTML = '<em>' + sc.time + ' · ' + sc.period + '</em><b>' + sc.icon + ' ' + sc.title + '</b><small>' + sc.place + ' · ' + D.LEVEL_NAMES[sc.lv] + ' · ' + sc.beats.length + ' lượt</small><span>' + (done ? '✅ Xong hôm nay' : 'Bắt đầu →') + '</span>'; c.onclick = () => EV.lifeScene(host, sc); row.append(c); }); tl.append(row); host.append(tl);
    const ex = card('Khu khác của thành phố'); const eg = h('div', 'evl-slots small'); EXTRA_IDS.forEach(id => { const sc = D.SCENARIOS.find(x => x.id === id); if (!sc) return; const c = h('button', 'evl-slot'); c.type = 'button'; c.innerHTML = '<b>' + sc.icon + ' ' + sc.title + '</b><small>' + sc.place + ' · ' + D.LEVEL_NAMES[sc.lv] + '</small>'; c.onclick = () => openId(id); eg.append(c); }); ex.append(eg); host.append(ex);
    const ai = card('Nhân vật AI'); ai.append(html('p', 'ev-sub', hasBackend() ? 'Bạn đã đăng nhập: có thể bật <b>AI nhập vai</b> trong từng cảnh để nhân vật trả lời đúng điều bạn nói. Nếu AI chưa sẵn sàng, cảnh tự dùng kịch bản và ghi rõ “KỊCH BẢN”.' : 'Chưa đăng nhập nên nhân vật dùng kịch bản có sẵn (nhãn “KỊCH BẢN”). Đăng nhập và bật gia sư AI thật (xem mục Gia sư AI) để nhân vật trả lời tự do.')); host.append(ai);
  } });

  /* ============ CẢNH NHẬP VAI ============ */
  const parseAI = t => { const m = String(t).match(/NPC:\s*([\s\S]*?)(?:\n+\s*TIP:\s*([\s\S]*))?$/i); if (m) return { npc: m[1].trim().split('\n')[0], tip: (m[2] || '').trim() }; return { npc: String(t).trim().split('\n')[0], tip: '' }; };
  async function askAI(sc, hist, said, turn) {
    if (!hasBackend()) throw new Error('chưa đăng nhập');
    const lv = D.LEVEL_NAMES[S().level || 0] || 'Pre-A1';
    const prompt = 'You are role-playing as ' + sc.role + ' in a language-learning simulation. Learner level: ' + lv + '. Stay in character, use simple natural English suited to this level. Goal of the scene: the learner should ' + sc.goal + '.\nReply with EXACTLY two lines:\nNPC: <one or two short English sentences, in character, ending with a question or next step>\nTIP: <one short Vietnamese sentence: praise, or correct the learner\'s mistake with the corrected English>\nIf this is turn ' + (turn + 1) + ' of ' + sc.beats.length + ' and it is the last turn, close the conversation politely instead of asking a question.\n\nConversation so far:\n' + hist.slice(-8).map(m => (m.me ? 'Learner: ' : 'You: ') + m.t).join('\n') + '\nLearner: ' + said + '\nYou:';
    const { data, error } = await sb.functions.invoke('studyt-tutor', { body: { prompt } });
    if (error) { const c = error.context && error.context.status; throw new Error(c === 503 ? 'máy chủ chưa có GEMINI_API_KEY (503)' : c === 404 ? 'chưa triển khai hàm studyt-tutor (404)' : c === 429 ? 'quá tải (429)' : c === 401 ? 'hết phiên đăng nhập (401)' : 'lỗi máy chủ'); }
    const a = data && data.answer; if (!a || !String(a).trim()) throw new Error('AI trả về nội dung trống'); return parseAI(a);
  }
  EV.lifeScene = function (host, sc) {
    if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; }
    host.innerHTML = ''; host.append(btn('← Thành phố', () => EV.go('life')), pageHead(sc.icon + ' ' + sc.title, sc.time + ' · ' + sc.place + ' · nói chuyện với ' + sc.who));
    const wrap = h('div', 'evr'); host.append(wrap);
    let i = -1, okN = 0, miss = 0, slow = false, showVi = true, over = false, firstTry = true, aiOn = hasBackend() && L().ai !== false, busy = false; const fb = [], hist = [], tasksDone = new Set(), tips = [];
    const npcB = h('div', 'evr-npc'); const tx = h('div'); const line = h('span'); const vi = h('small'); const tag = h('em', 'evl-tag', ''); tx.append(tag, line, vi); const rep = h('button', '', '🔊'); rep.type = 'button'; rep.title = 'Nghe lại'; rep.setAttribute('aria-label', 'Nghe lại'); npcB.append(tx, rep);
    const hud = h('div', 'evl-hud'); hud.innerHTML = '<b>' + sc.time + '</b><span>' + sc.period + ' · ' + sc.place + '</span>';
    const tk = h('div', 'evl-tasks'); tk.append(h('h4', '', 'Nhiệm vụ')); const tl = sc.beats.map(be => { const li = h('div', 'evl-task', be.task); tk.append(li); return li; });
    const ch = h('div', 'evr-ch'); const fbl = h('div', 'evr-fb'); fbl.hidden = true; const bar = h('div', 'evr-bar'); const hint = h('div', 'evr-hint', 'Kéo để nhìn quanh 360°');
    wrap.append(npcB, hud, tk, ch, fbl, bar, hint);
    let r3 = null; const fall = () => { const f = h('div', 'ev-nowebgl'); f.textContent = sc.icon; f.style.fontSize = '120px'; f.style.opacity = '.25'; wrap.prepend(f); };
    if (webgl()) loadJs('./studyt-english-room.js?v=7', 'EVRoom').then(() => window.EVRoom.mount(wrap, { theme: sc.theme, reduce: reduce(), lowQ: lowQ() })).then(r => { if (!EV.root || over || !wrap.isConnected) { r.dispose(); return; } r3 = r; EV.world = r; r3.speaking(1500); }).catch(() => fall()); else fall();
    const cur = () => sc.beats[i]; const say = (en, vn, who) => { line.textContent = en; vi.textContent = showVi && vn ? vn : ''; tag.textContent = who || ''; speak(en, { slow }); if (r3) r3.speaking(en.length * (slow ? 110 : 70)); };
    let lastNpc = '', lastVi = ''; rep.onclick = () => { if (lastNpc) say(lastNpc, lastVi, tag.textContent); };
    const modeBtn = btn(aiOn ? '🤖 AI nhập vai: bật' : '📜 Kịch bản', function () { if (!hasBackend()) { toast('Hãy đăng nhập StudyT để bật AI nhập vai. Đang dùng kịch bản.', 'warn'); return; } aiOn = !aiOn; L().ai = aiOn; save(); this.textContent = aiOn ? '🤖 AI nhập vai: bật' : '📜 Kịch bản'; toast(aiOn ? 'AI nhập vai bật: nhân vật trả lời theo điều bạn nói.' : 'Dùng kịch bản có sẵn.'); });
    bar.append(btn('⟲ Nhìn nhân vật', () => r3 && r3.lookFront()), btn('↻ Nhìn quanh', () => r3 && r3.lookAround()), modeBtn, btn('🐢 Chậm: tắt', function () { slow = !slow; this.textContent = '🐢 Chậm: ' + (slow ? 'bật' : 'tắt'); }), btn('Dịch: bật', function () { showVi = !showVi; this.textContent = 'Dịch: ' + (showVi ? 'bật' : 'tắt'); vi.textContent = showVi ? lastVi : ''; }), btn('Kết thúc', () => finish()));
    const flash = (t, cls) => { fbl.hidden = false; fbl.className = 'evr-fb ' + cls; fbl.textContent = t; };
    const form = h('form', 'ev-fill evr-in'); const inp = h('input'); const PH = 'Hoặc tự nói/gõ bằng tiếng Anh…'; inp.placeholder = PH; inp.autocomplete = 'off'; inp.maxLength = 200; const send = h('button', 'ev-btn primary', 'Gửi'); send.type = 'submit';
    const mic = btn('🎤', () => { mic.classList.add('rec'); inp.placeholder = 'Đang nghe…'; const rr = listen(t => { inp.value = t; mic.classList.remove('rec'); inp.placeholder = PH; form.requestSubmit(); }, m => { mic.classList.remove('rec'); inp.placeholder = PH; toast(m, 'warn'); }); if (!rr) mic.classList.remove('rec'); }); mic.title = 'Nói bằng micro'; mic.setAttribute('aria-label', 'Nói bằng micro');
    const hb = btn('💡 Gợi ý', () => { const s = cur(); if (s) flash(s.hint + ' — ví dụ: “' + s.c[0][0] + '”', 'bad'); }); form.append(inp, mic, send, hb); host.append(form);
    const tick = k => { if (tl[k]) tl[k].classList.add('ok'); tasksDone.add(k); };
    const matchTasks = said => { const low = norm(said); sc.beats.forEach((be, k) => { if (!tasksDone.has(k) && be.keys.some(w => low.includes(norm(w)))) tick(k); }); };
    function choices() { const s = cur(); ch.innerHTML = ''; ch.append(h('h4', '', 'Cách bạn có thể nói:')); shuffle(s.c.map((c, k) => ({ t: c[0], vi: c[1], good: k < 2 }))).forEach(o => { const bt = h('button'); bt.type = 'button'; bt.title = o.vi; const ic = h('i', '', '🔊'); ic.onclick = e => { e.stopPropagation(); speak(o.t, { slow }); }; bt.append(ic, h('span', '', o.t)); bt.onclick = () => { if (bt.disabled || busy) return; if (o.good) { bt.classList.add('ok'); [...ch.querySelectorAll('button')].forEach(x => x.disabled = true); learner(o.t, true); } else { bt.classList.add('no'); bt.disabled = true; firstTry = false; flash('Chưa hợp với tình huống. ' + s.hint, 'bad'); } }; ch.append(bt); }); }
    function npcSays(en, vn, who) { lastNpc = en; lastVi = vn || ''; hist.push({ me: false, t: en }); say(en, vn, who); }
    async function learner(said, picked) {
      if (over || busy || i < 0) return; busy = true; const s = cur(); hist.push({ me: true, t: said }); speak(said, { slow }); if (r3) r3.nod();
      const ok = picked || (aiOn && i > 0 ? norm(said).split(' ').filter(Boolean).length >= 2 : s.keys.some(w => norm(said).includes(norm(w)))); matchTasks(said); if (ok) tick(i);
      [...ch.querySelectorAll('button')].forEach(x => x.disabled = true); inp.value = '';
      let reply = null, who = 'KỊCH BẢN';
      if (aiOn) { flash('Nhân vật đang suy nghĩ…', 'bad'); try { const r = await askAI(sc, hist, said, i); reply = r; who = 'AI'; if (r.tip) tips.push(r.tip); } catch (e) { aiOn = false; modeBtn.textContent = '📜 Kịch bản'; toast('AI nhập vai chưa phản hồi: ' + e.message + '. Chuyển sang kịch bản.', 'warn'); } }
      if (over || !EV.root) { busy = false; return; }
      if (!ok && !aiOn && !picked && miss < 1) { miss++; firstTry = false; busy = false; flash('Nhân vật chưa hiểu. ' + s.hint + ' — ví dụ: “' + s.c[0][0] + '”', 'bad'); npcSays('Sorry, could you say that again?', 'Xin lỗi, bạn nói lại được không?', 'KỊCH BẢN'); choices(); return; }
      if (ok && firstTry) okN++; fb.push({ ok: ok && firstTry, said, model: s.c[0][0] }); miss = 0;
      flash(reply && reply.tip ? '💬 ' + reply.tip : ok ? '✓ Tốt! Cách nói tự nhiên: “' + s.c[0][0] + '”' : 'Gợi ý: “' + s.c[0][0] + '”. ' + s.hint, ok ? 'good' : 'bad');
      busy = false; setTimeout(() => next(reply, who), reply ? 900 : 1300);
    }
    function next(reply, who) {
      if (over) return; i++; firstTry = true; if (i >= sc.beats.length) { if (reply && reply.npc) npcSays(reply.npc, '', who); setTimeout(finish, reply ? 2200 : 300); return; }
      const be = cur(); fbl.hidden = true;
      if (reply && reply.npc) npcSays(reply.npc, '', who); else npcSays(be.npc, be.vi, i === 0 ? 'KỊCH BẢN' : who || 'KỊCH BẢN');
      if (i === 0 && aiOn) tag.textContent = 'AI sẽ trả lời tiếp';
      if (aiOn && reply) { ch.innerHTML = ''; ch.append(h('h4', '', 'Trả lời nhân vật bằng lời của bạn (gõ hoặc bấm 🎤)')); } else choices(); inp.focus({ preventScroll: true });
    }
    form.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (!t || i < 0 || over || i >= sc.beats.length) return; learner(t, false); };
    function finish() {
      if (over) return; over = true; if (!EV.root) return; ch.hidden = form.hidden = true; fbl.hidden = true; const n = sc.beats.length, pct = Math.round(okN / n * 100), got = tasksDone.size;
      const r = card('Kết quả: ' + sc.title, 'Bạn hoàn thành ' + got + '/' + n + ' nhiệm vụ · đúng ngay lần đầu ' + okN + '/' + n + ' lượt (' + pct + '%).'); r.append(html('p', 'ev-sub', 'Đánh giá dựa trên từ khóa và câu mẫu của tình huống' + (tips.length ? ', kèm nhận xét từ AI' : '') + '. Ứng dụng không chấm phát âm.'));
      fb.forEach((x, k) => r.append(html('div', 'ev-wi', '<b>Lượt ' + (k + 1) + ': ' + (x.ok ? '✓' : '✗') + '</b><span>Bạn: “' + String(x.said).replace(/</g, '&lt;') + '” · Câu mẫu: “' + x.model + '”</span>')));
      if (tips.length) { const t = h('div', 'evl-tips'); t.append(h('h4', '', 'Nhận xét từ AI')); tips.forEach(x => t.append(h('p', '', x))); r.append(t); }
      const l = L(); if (fb.length >= 2) { l.done[sc.id] = today(); l.total = (l.total || 0) + 1; S().speaking.push({ id: sc.id, at: Date.now(), ok: okN, n }); award('speak', sc.id, { type: 'speak', sk: 'speak', ok: pct >= 50, n: pct }); progress('speak', 1, sc.id); const k = dayDone(); if (k >= SCENES.length) { const g = award('life', 'day-' + today(), { xp: 60, type: 'life' }); toast('🌇 Bạn đã sống trọn một ngày bằng tiếng Anh!' + (g ? ' +' + g + ' XP' : ''), 'xp'); } save(); }
      const nextSc = SCENES.find(x => l.done[x.id] !== today());
      r.append(btn('Chơi lại', () => { if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; } EV.lifeScene(host, sc); }, 'primary'), nextSc ? btn('Hoạt động tiếp theo: ' + nextSc.icon + ' ' + nextSc.time, () => EV.lifeScene(host, nextSc)) : btn('🌇 Hoàn thành ngày — về thành phố', () => EV.go('life')), btn('Về thành phố', () => EV.go('life'))); host.append(r); r.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(() => next(null, 'KỊCH BẢN'), 700);
  };
})();
