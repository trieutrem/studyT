/* Englishverse v89 — English City: thành phố mở 3D toàn tiếng Anh. Đi lại như game (WASD/cần điều khiển), vào địa điểm để học tình huống thật,
   trò chuyện với người đi đường (AI đóng vai), chạm đồ vật để học từ, ví tiền, nhiệm vụ ngày, điện thoại, ngày–đêm theo giờ thật, mở khu theo cấp,
   chợ đêm, sự kiện theo mùa và gặp người chơi khác (Supabase Realtime). */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.D) return; const D = EV.D; const { h, html, toast, speak, btn, save, award } = EV; const S = () => EV.S();
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const loadThree = () => (window.StudyTGrow && window.StudyTGrow.loadThree) ? window.StudyTGrow.loadThree() : import(THREE_URL);
  const lowQ = () => matchMedia('(max-width: 800px)').matches || (navigator.hardwareConcurrency || 4) <= 2;
  const touch = () => matchMedia('(pointer: coarse)').matches;
  const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const today = () => EV.today();
  const user = () => { try { return typeof me !== 'undefined' && me && me.id ? me : null; } catch (_) { return null; } };
  const client = () => { try { return typeof sb !== 'undefined' && sb ? sb : null; } catch (_) { return null; } };
  const level = () => EV.levelOf(S().xp);

  /* ---------------- trạng thái thành phố ---------------- */
  const C = () => { const s = S(); if (!s.city) s.city = {}; const c = s.city; c.bonus = c.bonus || 0; c.spent = c.spent || 0; c.owned = c.owned || []; c.outfit = c.outfit || { shirt: '#2f6fd6', pants: '#23262d', hat: '', glasses: false }; c.visited = c.visited || {}; c.words = c.words || []; c.q = c.q || { d: '', ids: [], prog: {}, done: {} }; c.msgs = c.msgs || { d: '', done: {} }; c.hunt = c.hunt || { best: 0, runs: 0 }; c.time = c.time || 'real'; return c; };
  const cash = () => Math.max(0, Math.floor((S().xp || 0) / 2) + C().bonus - C().spent);
  EV.cityCash = cash;

  /* ---------------- nhiệm vụ ngày ---------------- */
  const QPOOL = [
    { id: 'cafe', t: 'Vào Sunny Café và gọi đồ uống', k: 'visit:cafe', n: 1 },
    { id: 'talk3', t: 'Trò chuyện với 3 người trên phố', k: 'talk', n: 3 },
    { id: 'words6', t: 'Chạm 6 đồ vật để học từ', k: 'word', n: 6 },
    { id: 'hunt', t: 'Hoàn thành 1 lượt Săn từ', k: 'hunt', n: 1 },
    { id: 'places4', t: 'Ghé 4 địa điểm khác nhau', k: 'place', n: 4 },
    { id: 'buy', t: 'Mua một món (Style Shop hoặc đồ cho nhà)', k: 'buy', n: 1 },
    { id: 'msg2', t: 'Trả lời 2 tin nhắn trên điện thoại', k: 'msg', n: 2 },
    { id: 'police', t: 'Hỏi đường một cảnh sát', k: 'talk:police', n: 1 },
    { id: 'market', t: 'Đi siêu thị FreshMart', k: 'visit:market', n: 1 },
    { id: 'player', t: 'Chào một người chơi khác bằng tiếng Anh', k: 'greet', n: 1 }
  ];
  function quests() { const q = C().q; if (q.d !== today()) { const seed = today().split('-').join('') | 0; const pool = QPOOL.slice(); const pick = []; let r = seed; while (pick.length < 4 && pool.length) { r = (r * 9301 + 49297) % 233280; pick.push(pool.splice(r % pool.length, 1)[0].id); } q.d = today(); q.ids = pick; q.prog = {}; q.done = {}; save(); } return q.ids.map(id => QPOOL.find(x => x.id === id)).filter(Boolean); }
  function ev(kind) { const c = C(); quests(); const q = c.q; quests().forEach(x => { if (q.done[x.id]) return; const hit = x.k === kind || (x.k === 'place' && kind.startsWith('visit:')) || (x.k === 'talk' && kind.startsWith('talk')); if (!hit) return; q.prog[x.id] = (q.prog[x.id] || 0) + 1; if (q.prog[x.id] >= x.n) { q.done[x.id] = 1; c.bonus += 15; award('city', 'q-' + x.id, { xp: 20, type: 'city', ok: true }); toast('✅ Nhiệm vụ thành phố: ' + x.t + ' · +$15'); } }); save(); if (EV._cityHud) EV._cityHud(); }
  EV.cityEvent = ev;

  /* ---------------- dữ liệu địa điểm ---------------- */
  // [id, tên biển, icon, tâm khối x, tâm khối z, rộng, sâu, cao, hướng cửa (1 = +z, -1 = -z), lệch trong khối, màu, cấp mở, hành động, nghĩa]
  const P = [
    ['airport', 'CITY AIRPORT', '✈️', -45, -45, 18, 12, 9, 1, 0, '#8fa3b8', 5, { sc: 'airport' }, 'sân bay'],
    ['hotel', 'GRAND HOTEL', '🏨', -15, -45, 12, 10, 22, 1, -4.5, '#b49a7a', 0, { sc: 'hotel' }, 'khách sạn'],
    ['gym', 'POWER GYM', '🏋️', -15, -45, 7, 8, 7, 1, 6.5, '#5a5f66', 0, { sc: 'x-gym' }, 'phòng tập'],
    ['office', 'BRIGHT TECH', '💼', 15, -45, 12, 10, 30, 1, -4.5, '#6f8fae', 3, { life: 'life-interview' }, 'văn phòng'],
    ['bank', 'CITY BANK', '🏦', 45, -45, 12, 10, 16, 1, -4.5, '#c9c2b0', 3, { sc: 'x-bank' }, 'ngân hàng'],
    ['phone', 'TECH STORE', '📱', 45, -45, 7, 8, 7, 1, 6.5, '#3b4552', 0, { sc: 'x-phone' }, 'cửa hàng điện tử'],
    ['campus', 'CITY UNIVERSITY', '🎓', -45, -15, 14, 11, 14, 1, -3.5, '#9c5b45', 0, { life: 'life-campus' }, 'trường đại học'],
    ['debate', 'DEBATE HALL', '🎙️', -45, -15, 6, 8, 8, 1, 7.5, '#4a3f5c', 0, { view: 'debate' }, 'hội trường tranh biện'],
    ['cafe', 'SUNNY CAFÉ', '☕', -15, -15, 9, 8, 7, 1, -5.5, '#c98d55', 0, { life: 'life-cafe' }, 'quán cà phê'],
    ['restaurant', 'BELLA ITALIA', '🍝', -15, -15, 9, 8, 8, 1, 5, '#8c3b32', 0, { sc: 'restaurant' }, 'nhà hàng'],
    ['market', 'FRESHMART', '🛒', 15, -15, 14, 10, 8, 1, -3, '#3f8f5f', 0, { life: 'life-market' }, 'siêu thị'],
    ['ielts', 'IELTS TEST CENTRE', '📝', 45, -15, 12, 10, 12, 1, -4.5, '#33507a', 3, { view: 'ielts' }, 'trung tâm thi IELTS'],
    ['clinic', 'CITY CLINIC', '🩺', -45, 15, 12, 10, 10, -1, -4.5, '#d8dde2', 0, { sc: 'x-doctor' }, 'phòng khám'],
    ['cinema', 'STAR CINEMA', '🎬', 15, 15, 14, 11, 11, -1, -3, '#5b2a4a', 0, { sc: 'x-cinema' }, 'rạp chiếu phim'],
    ['library', 'PUBLIC LIBRARY', '📚', 45, 15, 9, 10, 10, -1, -6, '#7a6a52', 0, { sc: 'x-library' }, 'thư viện'],
    ['gallery', 'GRAMMAR GALLERY', '🖼️', 45, 15, 10, 10, 12, -1, 5, '#e8e2d4', 0, { view: 'gallery' }, 'bảo tàng ngữ pháp'],
    ['police', 'POLICE', '🚓', -45, 45, 10, 9, 9, -1, -5.5, '#2c3e66', 0, { npcRole: 'police' }, 'đồn cảnh sát'],
    ['escape', 'MYSTERY HOUSE', '🔐', -45, 45, 8, 8, 10, -1, 6, '#3a2f2a', 0, { view: 'escape' }, 'nhà bí ẩn'],
    ['studio', 'RADIO 98.5 FM', '📻', -15, 45, 12, 10, 14, -1, -4.5, '#2a2a33', 0, { view: 'studio' }, 'đài phát thanh'],
    ['style', 'STYLE SHOP', '👕', 15, 45, 12, 9, 8, -1, -4.5, '#c25a8a', 0, { fn: 'shop' }, 'cửa hàng quần áo'],
    ['home', 'MY HOME', '🏠', 45, 45, 11, 10, 8, -1, -4.5, '#c7a27a', 0, { fn: 'home' }, 'nhà của tôi']
  ].map(a => { const [id, name, ic, cx, cz, w, d, ht, face, off, col, lv, act, vi] = a; const z = cz + face * (11 - 2.2 - d / 2), x = cx + off; return { id, name, ic, x, z, w, d, ht, face, col, lv, act, vi, door: { x, z: z + face * (d / 2 + 1.3) } }; });
  EV.CITY_PLACES = P;

  /* ---------------- người đi đường ---------------- */
  const PEOPLE = [
    { id: 'emma', name: 'Emma', role: 'a friendly tourist from Canada who is lost and looking for Central Park', open: 'Excuse me! Do you know how to get to Central Park?', shirt: 0xd94f4f, hair: 0x8a5a2a, script: [['Excuse me! Do you know how to get to Central Park?', ['Yes! Go straight and turn left.', 'Sorry, I am not from here.']], ['Thank you so much! Is it far from here?', ['No, it is about five minutes on foot.', 'It is quite far. You can take a taxi.']], ['Great. Have a nice day!', ['You too! Enjoy the city.']]] },
    { id: 'raj', name: 'Raj', role: 'a university student who loves football and wants to practise English small talk', open: 'Hey! Nice weather today, right?', shirt: 0x3a7bd5, hair: 0x0a0a0a, skin: 0xb07a52, script: [['Hey! Nice weather today, right?', ['Yes, it is lovely!', 'Not really, it is a bit cold.']], ['What are you doing in the city today?', ['I am going to the café.', 'I am just walking around.']], ['Cool! See you around!', ['See you!']]] },
    { id: 'officer', name: 'Officer Brown', role: 'a helpful police officer who gives clear directions and safety advice', open: 'Good afternoon. Can I help you?', shirt: 0x1e2c4a, hat: 'police', hair: 0x2a1a10, police: true, script: [['Good afternoon. Can I help you?', ['Where is the bank, please?', 'How do I get to the library?']], ['Walk along this street and turn right at the traffic lights. You will see it on your left.', ['Thank you, officer!', 'Could you say that again, please?']], ['You are welcome. Stay safe!', ['Thanks. Goodbye!']]] },
    { id: 'mia', name: 'Mia', role: 'a street musician who plays guitar and talks about music', open: 'Hi there! Do you like music?', shirt: 0x8f5bd6, hair: 0xd9b26a, script: [['Hi there! Do you like music?', ['Yes, I love pop music.', 'I like rock music.']], ['Who is your favourite singer?', ['My favourite singer is Taylor Swift.', 'I do not have a favourite.']], ['Nice! Thanks for listening!', ['Thank you. You play really well!']]] },
    { id: 'tom', name: 'Mr. Tom', role: 'an elderly man feeding birds who likes telling stories about the old city', open: 'Good morning, young one. Beautiful day for a walk, isn\'t it?', shirt: 0x6b5a3a, hair: 0xcfcfcf, script: [['Good morning, young one. Beautiful day for a walk, isn\'t it?', ['Yes, it is. Good morning, sir!', 'It is. How are you today?']], ['This city has changed a lot in fifty years. Do you live here?', ['Yes, I live near the park.', 'No, I am visiting.']], ['Enjoy your day!', ['You too, sir!']]] },
    { id: 'lily', name: 'Lily', role: 'a busy office worker in a hurry who asks for the time and talks about work', open: 'Sorry, do you have the time? I think I\'m late!', shirt: 0xf0f0f0, hair: 0x3a2a1a, script: [['Sorry, do you have the time? I think I\'m late!', ['It is half past nine.', 'Sorry, I do not have a watch.']], ['Oh no, my meeting starts at nine thirty!', ['Good luck with your meeting!', 'Hurry up!']], ['Thanks, bye!', ['Bye!']]] },
    { id: 'sam', name: 'Sam', role: 'a food delivery rider looking for an address on Maple Street', open: 'Hi! Do you know where 25 Maple Street is?', shirt: 0xffa726, hair: 0x1a1008, skin: 0x8a5a3a, script: [['Hi! Do you know where 25 Maple Street is?', ['It is next to the cinema.', 'Sorry, I do not know.']], ['Thanks! The customer is waiting for their pizza.', ['Good luck!']]] },
    { id: 'ana', name: 'Ana', role: 'a tourist from Spain who wants restaurant recommendations', open: 'Hello! Can you recommend a good restaurant near here?', shirt: 0x26a69a, hair: 0x2a1a10, script: [['Hello! Can you recommend a good restaurant near here?', ['Try Bella Italia. The pasta is great.', 'Sunny Café has good sandwiches.']], ['Sounds perfect. Is it expensive?', ['No, it is quite cheap.', 'It is a little expensive.']], ['Thank you! Have a good day.', ['You are welcome!']]] },
    { id: 'kevin', name: 'Kevin', role: 'a jogger training for a marathon who talks about healthy habits', open: 'Phew! Hi! Do you like running?', shirt: 0x43a047, hair: 0x5a3a1a, script: [['Phew! Hi! Do you like running?', ['Yes, I run every morning.', 'Not really. I prefer swimming.']], ['I am training for a marathon next month!', ['Wow, good luck!', 'That is amazing!']], ['Thanks! Keep healthy!', ['You too!']]] },
    { id: 'grace', name: 'Grace', role: 'a librarian on her lunch break who recommends books', open: 'Hi! Are you looking for something to read?', shirt: 0x7b1fa2, hair: 0x1a1008, skin: 0x6b4426, script: [['Hi! Are you looking for something to read?', ['Yes, can you recommend a book?', 'Not now, thank you.']], ['Try "The Little Prince". It is short and beautiful.', ['Thanks, I will read it.']]] }
  ];
  const VENDOR = { id: 'vendor', name: 'Lee', role: 'a night market street food vendor selling noodles, skewers and bubble tea, prices in dollars', open: 'Hey! Hungry? Try my noodles, only three dollars!', shirt: 0xc62828, hair: 0x0a0a0a, script: [['Hey! Hungry? Try my noodles, only three dollars!', ['One bowl, please.', 'How much is the bubble tea?']], ['Here you go! Anything else?', ['No, that is all. Thank you!']]] };

  /* ---------------- từ vựng đồ vật ---------------- */
  const WORDS = { bench: 'ghế dài', tree: 'cây', 'street lamp': 'đèn đường', 'bus stop': 'trạm xe buýt', mailbox: 'hộp thư', fountain: 'đài phun nước', 'traffic light': 'đèn giao thông', car: 'ô tô', taxi: 'xe taxi', bus: 'xe buýt', bicycle: 'xe đạp', 'trash can': 'thùng rác', flower: 'bông hoa', 'fire hydrant': 'trụ cứu hỏa', umbrella: 'cái ô / dù', crosswalk: 'vạch qua đường', statue: 'bức tượng', bird: 'con chim', 'phone booth': 'bốt điện thoại', newsstand: 'sạp báo', 'parking meter': 'đồng hồ đỗ xe', sidewalk: 'vỉa hè', 'food stall': 'quầy đồ ăn', lantern: 'đèn lồng', 'christmas tree': 'cây thông Noel', pumpkin: 'quả bí ngô' };

  /* ---------------- hàng hóa ---------------- */
  const SHOP = [['cap', 'Baseball cap', 'mũ lưỡi trai', 20, '🧢'], ['beanie', 'Beanie', 'mũ len', 25, '🎿'], ['glasses', 'Sunglasses', 'kính râm', 30, '🕶️'], ['shirt-red', 'Red T-shirt', 'áo phông đỏ', 15, '🟥'], ['shirt-green', 'Green T-shirt', 'áo phông xanh lá', 15, '🟩'], ['shirt-white', 'White shirt', 'áo sơ mi trắng', 18, '⬜'], ['shirt-black', 'Black hoodie', 'áo hoodie đen', 28, '⬛'], ['jeans', 'Blue jeans', 'quần bò xanh', 22, '👖']];
  const FURN = [['sofa', 'Sofa', 'ghế sofa', 40, '🛋️'], ['plant', 'Plant', 'chậu cây', 15, '🪴'], ['tv', 'Television', 'ti vi', 60, '📺'], ['bookshelf', 'Bookshelf', 'kệ sách', 35, '📚'], ['lamp', 'Floor lamp', 'đèn cây', 20, '💡'], ['rug', 'Rug', 'tấm thảm', 25, '🟫'], ['painting', 'Painting', 'bức tranh', 30, '🖼️'], ['bed', 'Bed', 'cái giường', 50, '🛏️'], ['desk', 'Desk', 'bàn làm việc', 30, '🗄️'], ['guitar', 'Guitar', 'đàn ghi-ta', 45, '🎸']];

  /* ---------------- tin nhắn điện thoại ---------------- */
  const MSGS = [
    ['Mom', 'Hi sweetie! Can you buy some milk on your way home?', [['Sure, Mom! How many bottles?', 1], ['I buy milk yesterday.', 0], ['No problem. See you later!', 1]], 'Dùng “Sure” để đồng ý; “I buy … yesterday” sai thì, phải là “I bought”.'],
    ['Raj', 'Are you free this Saturday? Let\'s play football!', [['I\'d love to! What time?', 1], ['Yes, I am free on Saturday.', 1], ['I am play football.', 0]], '“I am play” sai; dùng “I play” hoặc “I am playing”.'],
    ['City Library', 'Your book "The Little Prince" is due tomorrow. Please return it on time.', [['Thanks for the reminder. I will return it tomorrow.', 1], ['Can I renew it for one more week?', 1], ['I not have the book.', 0]], 'Phủ định: “I don\'t have”, không phải “I not have”.'],
    ['Boss', 'Can you send me the report before 5 p.m.?', [['Of course. I will send it by 4.', 1], ['Yes, I sending it now.', 0], ['Sure, it is almost finished.', 1]], '“I sending” thiếu “am”: “I am sending it now.”'],
    ['Emma', 'Thanks for helping me yesterday! Do you want to have coffee?', [['That sounds great! When?', 1], ['You are welcome. I would love to.', 1], ['Yes, I want have coffee.', 0]], '“want” + to V: “I want to have coffee.”'],
    ['Delivery', 'Your parcel will arrive between 2 and 4 p.m. Will you be at home?', [['Yes, I will be at home.', 1], ['Could you leave it at the door, please?', 1], ['I am at home tomorrow yesterday.', 0]], 'Không dùng hai mốc thời gian mâu thuẫn trong một câu.'],
    ['Dentist', 'Reminder: you have an appointment on Monday at 10 a.m.', [['Thank you. I will be there.', 1], ['Can I change it to Tuesday?', 1], ['I am go to there.', 0]], '“I am go” sai; “I will go there.” (không có “to” trước there).']
  ];

  /* ================= CẢNH 3D ================= */
  EV.reg('city', { render(host) {
    const wrap = h('div', 'evc'); host.append(wrap);
    if (!webgl()) { wrap.append(html('div', 'evc-nogl', '<h3>Thiết bị không hỗ trợ 3D (WebGL)</h3><p>English City cần WebGL. Hãy thử trình duyệt Chrome/Edge mới hoặc bật tăng tốc phần cứng.</p>')); return; }
    const load = html('div', 'evc-load', '<b>🏙️ English City</b><span>Đang dựng thành phố…</span><i></i>'); wrap.append(load);
    loadThree().then(T => { if (!wrap.isConnected) return; load.remove(); build(T, wrap); }).catch(e => { load.innerHTML = '<b>Không tải được 3D</b><span>' + esc(e.message) + '</span>'; });
  } });

  function build(T, wrap) {
    const LQ = lowQ(); const own = []; const reg = o => { own.push(o); return o; };
    const renderer = new T.WebGLRenderer({ antialias: !LQ, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LQ ? 1 : 1.6)); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    if (!LQ) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    const cv = renderer.domElement; cv.className = 'evc-cv'; cv.setAttribute('aria-label', 'Thành phố 3D English City. Dùng W A S D hoặc mũi tên để đi, kéo chuột để xoay góc nhìn, phím E để vào địa điểm hoặc trò chuyện.'); cv.tabIndex = 0; wrap.append(cv);
    const scene = new T.Scene(); const camera = new T.PerspectiveCamera(60, 1, .1, 400);
    const M = (c, r, e, ei) => reg(new T.MeshStandardMaterial({ color: c, roughness: r == null ? .8 : r, metalness: .02, emissive: e || 0, emissiveIntensity: ei == null ? (e ? 1 : 0) : ei }));
    const box = (w, hh, d, m, x, y, z, par) => { const g = reg(new T.BoxGeometry(w, hh, d)); const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !LQ; o.receiveShadow = !LQ; (par || scene).add(o); return o; };
    const cyl = (r1, r2, hh, m, x, y, z, seg, par) => { const o = new T.Mesh(reg(new T.CylinderGeometry(r1, r2, hh, seg || 12)), m); o.position.set(x, y, z); o.castShadow = !LQ; (par || scene).add(o); return o; };
    const sph = (r, m, x, y, z, par, seg) => { const o = new T.Mesh(reg(new T.SphereGeometry(r, seg || 14, seg ? seg - 4 : 10)), m); o.position.set(x, y, z); o.castShadow = !LQ; (par || scene).add(o); return o; };
    const tex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = reg(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const clickable = []; const colliders = []; const solid = (x, z, w, d) => colliders.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    const word = (o, w) => { o.userData.word = w; o.traverse(k => { if (k.isMesh) { k.userData.word = w; clickable.push(k); } }); return o; };

    /* ---- ánh sáng & bầu trời ---- */
    const hemi = new T.HemisphereLight(0xcfe6ff, 0x3a3328, .9); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff1dc, 2.2); sun.position.set(40, 60, 25); scene.add(sun); scene.add(sun.target);
    if (!LQ) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 160; sun.shadow.bias = -.0004; }
    scene.fog = new T.Fog(0xbcd3e6, 60, 190);
    const skyGeo = reg(new T.SphereGeometry(300, 32, 16)); const skyMat = reg(new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { top: { value: new T.Color(0x4f8fd9) }, bot: { value: new T.Color(0xdbe9f5) } }, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 p;void main(){float k=clamp(normalize(p).y*1.6+.15,0.,1.);gl_FragColor=vec4(mix(bot,top,k),1.);}' })); const sky = new T.Mesh(skyGeo, skyMat); scene.add(sky);
    const starGeo = reg(new T.BufferGeometry()); { const a = []; for (let i = 0; i < 700; i++) { const t = Math.random() * 6.283, p = Math.random() * 1.3 + .15, r = 280; a.push(Math.cos(t) * Math.cos(p) * r, Math.sin(p) * r, Math.sin(t) * Math.cos(p) * r); } starGeo.setAttribute('position', new T.Float32BufferAttribute(a, 3)); }
    const stars = new T.Points(starGeo, reg(new T.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0 }))); scene.add(stars);

    /* ---- mặt đất, đường, vỉa hè ---- */
    const groundT = tex(256, 256, (g, w, hh) => { g.fillStyle = '#2d2f33'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 2600; i++) { const v = 38 + Math.random() * 18 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 3) + ')'; g.fillRect(Math.random() * w, Math.random() * hh, 2, 2); } }); groundT.wrapS = groundT.wrapT = T.RepeatWrapping; groundT.repeat.set(40, 40);
    const ground = new T.Mesh(reg(new T.PlaneGeometry(140, 140)), M(0xffffff, .95)); ground.material.map = groundT; ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const far = new T.Mesh(reg(new T.PlaneGeometry(600, 600)), M(0x3b4a3a, 1)); far.rotation.x = -Math.PI / 2; far.position.y = -.05; scene.add(far);
    const walkT = tex(128, 128, (g, w, hh) => { g.fillStyle = '#9a9790'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#7e7b75'; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, hh); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(0,0,0,' + Math.random() * .08 + ')'; g.fillRect(Math.random() * w, Math.random() * hh, 3, 3); } }); walkT.wrapS = walkT.wrapT = T.RepeatWrapping;
    const BLK = [-45, -15, 15, 45];
    BLK.forEach(cx => BLK.forEach(cz => { const t = walkT.clone(); t.needsUpdate = true; t.repeat.set(11, 11); reg(t); const m = M(0xffffff, .9); m.map = t; const s = box(22, .18, 22, m, cx, .09, cz); s.castShadow = false; }));
    const lineM = M(0xf2f2f2, .6), yelM = M(0xf2c230, .6);
    [-30, 0, 30].forEach(k => { for (let p = -60; p < 60; p += 4) { if ([-30, 0, 30].some(j => Math.abs(p + 1 - j) < 5)) continue; box(.15, .02, 2, yelM, k, .02, p + 1).castShadow = false; box(2, .02, .15, yelM, p + 1, .02, k).castShadow = false; } });
    [-30, 0, 30].forEach(x => [-30, 0, 30].forEach(z => { for (let i = -3; i <= 3; i++) { box(.5, .02, 2.4, lineM, x + i * .9, .021, z - 5.6).castShadow = false; box(.5, .02, 2.4, lineM, x + i * .9, .021, z + 5.6).castShadow = false; box(2.4, .02, .5, lineM, x - 5.6, .021, z + i * .9).castShadow = false; box(2.4, .02, .5, lineM, x + 5.6, .021, z + i * .9).castShadow = false; } }));
    { const cw = word(new T.Group(), 'crosswalk'); scene.add(cw); const hit = new T.Mesh(reg(new T.BoxGeometry(6, .05, 2.4)), reg(new T.MeshBasicMaterial({ visible: false }))); hit.position.set(0, .03, -5.6); cw.add(hit); word(cw, 'crosswalk'); }

    /* ---- nhà cửa ---- */
    const night = { v: 0 }; const winMats = []; const lampMats = []; const signMats = [];
    const facade = (col, floors, cols, shop) => { const lit = []; const map = tex(256, 512, (g, w, hh) => { g.fillStyle = col; g.fillRect(0, 0, w, hh); for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(' + (Math.random() > .5 ? '255,255,255' : '0,0,0') + ',' + Math.random() * .05 + ')'; g.fillRect(Math.random() * w, Math.random() * hh, 3, 3); } const fh = hh / floors, cwid = w / cols; for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const x = c * cwid + cwid * .18, y = f * fh + fh * .2, ww = cwid * .64, wh = fh * .55; if (shop && f === floors - 1) continue; g.fillStyle = '#1b2633'; g.fillRect(x, y, ww, wh); const gr = g.createLinearGradient(x, y, x + ww, y + wh); gr.addColorStop(0, 'rgba(160,200,235,.55)'); gr.addColorStop(1, 'rgba(40,60,80,.2)'); g.fillStyle = gr; g.fillRect(x, y, ww, wh); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 2, y + wh, ww + 4, 3); lit.push([x, y, ww, wh, Math.random() < .55]); } if (shop) { g.fillStyle = '#20262c'; g.fillRect(0, hh - fh, w, fh); g.fillStyle = 'rgba(150,200,230,.5)'; g.fillRect(w * .05, hh - fh * .85, w * .9, fh * .72); } });
      const em = tex(256, 512, (g, w, hh) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, hh); lit.forEach(([x, y, ww, wh, on]) => { if (on) { g.fillStyle = Math.random() < .3 ? '#ffd9a0' : '#ffe9c4'; g.fillRect(x, y, ww, wh); } }); if (shop) { const fh = hh / floors; g.fillStyle = '#ffe1b0'; g.fillRect(w * .05, hh - fh * .85, w * .9, fh * .72); } });
      const m = M(0xffffff, .85, 0xffffff, 0); m.map = map; m.emissiveMap = em; winMats.push(m); return m; };
    const signTex = (txt, ic, bg, fg) => tex(512, 128, (g, w, hh) => { g.fillStyle = bg; g.fillRect(0, 0, w, hh); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, hh - 12); g.font = '64px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textBaseline = 'middle'; g.fillText(ic, 22, hh / 2 + 4); g.fillStyle = fg; let fs = 56; g.font = '800 ' + fs + 'px "Be Vietnam Pro",Arial,sans-serif'; while (g.measureText(txt).width > w - 130 && fs > 24) { fs -= 2; g.font = '800 ' + fs + 'px "Be Vietnam Pro",Arial,sans-serif'; } g.fillText(txt, 110, hh / 2 + 2); });
    P.forEach(p => {
      const g = new T.Group(); g.position.set(p.x, 0, p.z); scene.add(g); const floors = Math.max(2, Math.round(p.ht / 3.4));
      const fm = facade(p.col, floors, Math.max(2, Math.round(p.w / 2.6)), true); const sideM = facade(p.col, floors, Math.max(2, Math.round(p.d / 2.6)), false); const roofM = M(0x3a3d42, .9);
      const body = new T.Mesh(reg(new T.BoxGeometry(p.w, p.ht, p.d)), [sideM, sideM, roofM, roofM, p.face > 0 ? fm : sideM, p.face < 0 ? fm : sideM]); body.position.y = p.ht / 2 + .18; body.castShadow = body.receiveShadow = !LQ; g.add(body);
      box(p.w + .3, .5, p.d + .3, M(0x2a2c30, .9), 0, p.ht + .43, 0, g); if (p.ht > 12) { box(2, 1.6, 2, M(0x55585e, .8), p.w / 4, p.ht + 1.3, 0, g); cyl(.6, .6, 1.4, M(0x777a80, .6), -p.w / 4, p.ht + 1.2, p.d / 5, 10, g); }
      const fz = p.face * (p.d / 2 + .02);
      const sm = M(0xffffff, .5, 0xffffff, .35); sm.map = signTex(p.name, p.ic, '#101418', '#ffffff'); sm.emissiveMap = sm.map; signMats.push(sm); const sign = new T.Mesh(reg(new T.PlaneGeometry(Math.min(p.w * .9, 8), Math.min(p.w * .9, 8) / 4)), sm); sign.position.set(0, 4.3, fz + p.face * .06); if (p.face < 0) sign.rotation.y = Math.PI; g.add(sign); word(sign, p.name.toLowerCase().replace('é', 'e'));
      const aw = box(Math.min(p.w * .7, 6), .12, 1.6, M(new T.Color(p.col).offsetHSL(0, .15, -.15), .7), 0, 3.25, fz + p.face * .8, g); aw.rotation.x = p.face * .25;
      box(1.8, 2.7, .12, M(0x14181c, .3, 0x335577, .15), 0, 1.53, fz + p.face * .03, g); box(2.1, .12, .2, M(0xb0b4b8, .4), 0, 2.95, fz + p.face * .05, g);
      const ring = new T.Mesh(reg(new T.RingGeometry(1.1, 1.35, 40)), reg(new T.MeshBasicMaterial({ color: p.lv > level() ? 0xff5a5a : 0x36d9ff, transparent: true, opacity: .55, side: T.DoubleSide }))); ring.rotation.x = -Math.PI / 2; ring.position.set(p.door.x, .21, p.door.z); scene.add(ring); p._ring = ring;
      if (p.lv > level()) { const lockM = M(0xffffff, .5, 0xffffff, .5); lockM.map = signTex('LEVEL ' + p.lv, '🔒', '#401010', '#ffb3b3'); lockM.emissiveMap = lockM.map; const lk = new T.Mesh(reg(new T.PlaneGeometry(3.2, .8)), lockM); lk.position.set(0, 5.4, fz + p.face * .07); if (p.face < 0) lk.rotation.y = Math.PI; g.add(lk); }
      solid(p.x, p.z, p.w + .4, p.d + .4);
    });
    // nhà phụ cho kín phố
    const FILL = [[-45, -45, 1, '#6a7380', 8, 4, 26], [15, -45, 1, '#58606b', 6, 7, 20], [-15, 15, 0], [15, 15, -1, '#7a5f52', 6, 6.5, 13], [-15, 45, -1, '#4f5a66', 7, 6, 18], [15, 45, -1, '#8a7d6a', 7, 6.5, 12], [45, 45, -1, '#a58f78', 7, 6, 9], [-45, 15, -1, '#5c6b78', 7, 6, 21], [45, -15, 1, '#5a6470', 7, 6.5, 24], [15, -15, 1, '#6a5a50', 6, 8, 10], [-45, -15, 1, '#6d5d52', 7, -8, 11]];
    FILL.forEach(([cx, cz, face, col, w, off, ht]) => { if (!face) return; const d = 8, x = cx + off, z = cz - face * (11 - 2.2 - d / 2); const m = facade(col, Math.round(ht / 3.4), 3, false); const b = new T.Mesh(reg(new T.BoxGeometry(w, ht, d)), m); b.position.set(x, ht / 2 + .18, z); b.castShadow = b.receiveShadow = !LQ; scene.add(b); solid(x, z, w + .4, d + .4); });
    // tòa tháp xa làm đường chân trời
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 95 + Math.random() * 30, ht = 25 + Math.random() * 55; const m = facade(['#56606c', '#6a7480', '#4c5560', '#7c8590'][i % 4], Math.round(ht / 4), 4, false); const b = new T.Mesh(reg(new T.BoxGeometry(10 + Math.random() * 8, ht, 10 + Math.random() * 8)), m); b.position.set(Math.cos(a) * r, ht / 2, Math.sin(a) * r); scene.add(b); }

    /* ---- công viên trung tâm (-15, 15) ---- */
    const grassT = tex(128, 128, (g, w, hh) => { g.fillStyle = '#3f7a3a'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 1600; i++) { g.fillStyle = 'rgba(' + (40 + Math.random() * 60 | 0) + ',' + (100 + Math.random() * 70 | 0) + ',' + (40 + Math.random() * 30 | 0) + ',.6)'; g.fillRect(Math.random() * w, Math.random() * hh, 1, 3); } }); grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(8, 8);
    const gm = M(0xffffff, 1); gm.map = grassT; box(20, .22, 20, gm, -15, .12, 15).castShadow = false;
    const pathM = M(0xcdbf9f, .95); box(20, .23, 2.2, pathM, -15, .13, 15).castShadow = false; box(2.2, .23, 20, pathM, -15, .13, 15).castShadow = false;
    const fount = new T.Group(); fount.position.set(-15, 0, 15); scene.add(fount); cyl(3, 3.2, .7, M(0xb8b2a6, .7), 0, .45, 0, 32, fount); const water = cyl(2.7, 2.7, .1, reg(new T.MeshStandardMaterial({ color: 0x4aa3d8, roughness: .1, metalness: .2, transparent: true, opacity: .85 })), 0, .78, 0, 32, fount); cyl(.35, .5, 1.8, M(0xb8b2a6, .7), 0, 1.4, 0, 16, fount); const jet = cyl(.08, .25, 1.4, reg(new T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .6, emissive: 0x3388bb, emissiveIntensity: .2 })), 0, 2.9, 0, 10, fount); word(fount, 'fountain'); solid(-15, 15, 6.6, 6.6);
    const statue = new T.Group(); statue.position.set(-20.5, 0, 20.5); scene.add(statue); box(1.4, 1.2, 1.4, M(0x8d8a84, .8), 0, .8, 0, statue); sph(.3, M(0x6f8f7a, .5), 0, 2.85, 0, statue); cyl(.28, .35, 1.3, M(0x6f8f7a, .5), 0, 2, 0, 10, statue); word(statue, 'statue'); solid(-20.5, 20.5, 1.6, 1.6);
    const tree = (x, z, s) => { const g = new T.Group(); g.position.set(x, 0, z); scene.add(g); s = s || 1; cyl(.16 * s, .24 * s, 2.4 * s, M(0x5a4030, .9), 0, 1.2 * s + .2, 0, 8, g); const lm = M([0x3f8f45, 0x4a9a4c, 0x367a3c][Math.random() * 3 | 0], .85); [[0, 3.2, 0, 1.5], [.7, 2.8, .3, 1.1], [-.6, 2.9, -.3, 1.1], [.1, 3.8, -.2, 1]].forEach(([a, b, c, r]) => { const o = new T.Mesh(reg(new T.IcosahedronGeometry(r * s, 1)), lm); o.position.set(a * s, b * s + .2, c * s); o.castShadow = !LQ; g.add(o); }); word(g, 'tree'); solid(x, z, .6, .6); return g; };
    [[-23, 8], [-23, 23], [-7, 8], [-7, 23], [-20, 11], [-10, 19], [-21.5, 12.5], [-8.5, 17.5]].forEach(([x, z]) => tree(x, z, .9 + Math.random() * .3));
    const bench = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .22, z); g.rotation.y = ry; scene.add(g); const wd = M(0x8a5a32, .8), ir = M(0x222428, .5); box(1.8, .08, .45, wd, 0, .45, 0, g); box(1.8, .4, .06, wd, 0, .75, -.2, g); [-.8, .8].forEach(k => box(.06, .45, .45, ir, k, .22, 0, g)); word(g, 'bench'); solid(x, z, 1.4, 1.4); };
    bench(-11, 12.5, 0); bench(-19, 17.5, Math.PI); bench(-12.5, 19, -Math.PI / 2); bench(-17.5, 11, Math.PI / 2);
    [[-21, 10], [-9, 21]].forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, .22, z); scene.add(g); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; cyl(.02, .02, .4, M(0x2f7a3a), Math.cos(a) * .4, .2, Math.sin(a) * .4, 4, g); sph(.11, M([0xff6fa5, 0xffd166, 0xffffff, 0xa78bfa][i % 4], .6), Math.cos(a) * .4, .45, Math.sin(a) * .4, g, 8); } word(g, 'flower'); });
    // cây dọc phố
    [-38, -22, 22, 38].forEach(k => [-38, -22, -8, 8, 22, 38].forEach(j => { if (Math.random() < .55) tree(k + (k > 0 ? -3.3 : 3.3) * 0, j, .75); }));

    /* ---- đồ vật đường phố ---- */
    const lamp = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); const pm = M(0x2b2e33, .5); cyl(.07, .1, 5, pm, 0, 2.5, 0, 8, g); box(.9, .08, .08, pm, .4, 4.95, 0, g); const bm = M(0xfff2cc, .3, 0xffd890, .05); lampMats.push(bm); const b = box(.45, .14, .3, bm, .8, 4.85, 0, g); b.castShadow = false; word(g, 'street lamp'); };
    [-26, 26, -4, 4, 34, -34].forEach(k => [-52, -40, -20, -8, 8, 20, 40, 52].forEach(j => { if (Math.abs(k) === 4 && Math.abs(j) < 10) return; if ((j * 7 + k * 3) % 3 === 0) lamp(k, j); }));
    const tlight = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); cyl(.08, .08, 3.6, M(0x222428, .5), 0, 1.8, 0, 8, g); box(.42, 1.1, .32, M(0x15171a, .6), 0, 3.6, 0, g); const ls = [0xff3030, 0xffb020, 0x20ff60].map((c, i) => { const m = M(0x222, .4, c, 0); const o = sph(.12, m, 0, 3.95 - i * .34, .17, g, 10); return m; }); g.userData.ls = ls; word(g, 'traffic light'); return g; };
    const TL = []; [-30, 0, 30].forEach(x => [-30, 0, 30].forEach(z => { TL.push(tlight(x + 4.6, z + 4.6, 0)); TL.push(tlight(x - 4.6, z - 4.6, Math.PI)); }));
    const mailbox = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); box(.5, .9, .45, M(0x1f4fb0, .5), 0, .65, 0, g); cyl(.25, .25, .5, M(0x1f4fb0, .5), 0, 1.1, 0, 12, g).rotation.z = Math.PI / 2; word(g, 'mailbox'); solid(x, z, .6, .6); };
    const trash = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); cyl(.28, .24, .85, M(0x2f6b3a, .6), 0, .43, 0, 12, g); cyl(.31, .31, .06, M(0x1f3f25, .5), 0, .88, 0, 12, g); word(g, 'trash can'); solid(x, z, .6, .6); };
    const hydrant = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); cyl(.15, .18, .6, M(0xd02a2a, .5), 0, .3, 0, 10, g); sph(.16, M(0xd02a2a, .5), 0, .62, 0, g, 10); cyl(.06, .06, .5, M(0xd02a2a, .5), 0, .38, 0, 8, g).rotation.z = Math.PI / 2; word(g, 'fire hydrant'); };
    const busStop = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); const fr = M(0x3a3d42, .5); [-1.4, 1.4].forEach(k => cyl(.05, .05, 2.4, fr, k, 1.2, -.5, 6, g)); box(3.2, .08, 1.3, fr, 0, 2.4, 0, g); const gl = reg(new T.MeshStandardMaterial({ color: 0x9fd0ff, transparent: true, opacity: .25, roughness: .1 })); box(3, 1.8, .04, gl, 0, 1.3, -.55, g); box(2.6, .08, .45, M(0x6a5a4a, .7), 0, .5, -.25, g); const sm = M(0xffffff, .5, 0xffffff, .3); sm.map = signTex('BUS STOP', '🚌', '#1d5bb8', '#ffffff'); sm.emissiveMap = sm.map; const s = new T.Mesh(reg(new T.PlaneGeometry(1.6, .4)), sm); s.position.set(0, 2.75, .05); g.add(s); word(g, 'bus stop'); };
    const booth = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); box(1, 2.4, 1, M(0xc21d1d, .5), 0, 1.2, 0, g); box(.8, 1.5, .02, reg(new T.MeshStandardMaterial({ color: 0x223344, transparent: true, opacity: .6 })), 0, 1.3, .51, g); word(g, 'phone booth'); solid(x, z, 1.2, 1.2); };
    const news = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); box(1.6, 1.4, 1, M(0x2e5a3a, .6), 0, .7, 0, g); box(1.9, .1, 1.3, M(0x1d3a25, .6), 0, 1.75, 0, g); box(1.4, .5, .05, M(0xe8e2d4, .9), 0, 1.15, .52, g); word(g, 'newsstand'); solid(x, z, 1.8, 1.4); };
    const meter = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); cyl(.04, .04, 1.1, M(0x555, .5), 0, .55, 0, 6, g); box(.22, .35, .18, M(0x777b80, .4), 0, 1.25, 0, g); word(g, 'parking meter'); };
    const bike = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); const tm = M(0x111111, .6), fm = M(0xe04a2a, .4); [-.5, .5].forEach(k => { const t = new T.Mesh(reg(new T.TorusGeometry(.32, .04, 8, 20)), tm); t.position.set(k, .36, 0); g.add(t); }); box(1, .05, .05, fm, 0, .55, 0, g).rotation.z = .2; box(.05, .5, .05, fm, -.15, .55, 0, g); box(.25, .05, .1, tm, -.15, .82, 0, g); word(g, 'bicycle'); };
    mailbox(-26.5, -8); mailbox(26.5, 8); mailbox(-3.5, -36); trash(-3.5, -20); trash(3.5, 22); trash(-26.5, 24); trash(26.5, -40); hydrant(3.5, -12); hydrant(-26.5, 38); hydrant(33.5, 26);
    busStop(-6, -24, Math.PI / 2); busStop(6, 24, -Math.PI / 2); booth(-33.5, -8); news(33.5, -24); meter(-26.5, -24); meter(26.5, 36); bike(-3.6, 38, 0); bike(-24, 8.5, Math.PI / 2);
    // ô dù trước café
    { const cf = P.find(p => p.id === 'cafe'); [[-3.4, 2.2], [3.4, 2.2]].forEach(([a, b]) => { const g = new T.Group(); g.position.set(cf.x + a, .18, cf.z + cf.face * (cf.d / 2 + b)); scene.add(g); cyl(.04, .04, 2.3, M(0xdddddd, .4), 0, 1.15, 0, 6, g); const u = new T.Mesh(reg(new T.ConeGeometry(1.3, .6, 10, 1, true)), M(0xd9534f, .7)); u.position.y = 2.4; u.material.side = T.DoubleSide; g.add(u); cyl(.45, .45, .05, M(0xffffff, .5), 0, .75, 0, 16, g); cyl(.05, .05, .75, M(0x333, .5), 0, .38, 0, 6, g); word(g, 'umbrella'); }); }

    /* ---- mùa lễ ---- */
    const mon = new Date().getMonth();
    if (mon === 11 || mon === 0) { const g = new T.Group(); g.position.set(-15, .2, 21.6); scene.add(g); solid(-15, 21.6, 2.4, 2.4); cyl(.2, .25, .8, M(0x5a4030), 0, .4, 0, 8, g); [[1.6, 1.2], [1.25, 2.1], [.9, 2.9], [.5, 3.6]].forEach(([r, y]) => { const o = new T.Mesh(reg(new T.ConeGeometry(r, 1.2, 12)), M(0x1f6b3a, .8)); o.position.y = y; o.castShadow = !LQ; g.add(o); }); const st = new T.Mesh(reg(new T.OctahedronGeometry(.28)), M(0xffd700, .3, 0xffcc00, 1)); st.position.y = 4.4; g.add(st); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .9 + (i / 26) * 2.8, r = 1.5 - (i / 26) * 1.1; const bm = M([0xff3b3b, 0xffd23b, 0x3bb3ff, 0xffffff][i % 4], .3, [0xff3b3b, 0xffd23b, 0x3bb3ff, 0xffffff][i % 4], .6); lampMats.push(bm); sph(.09, bm, Math.cos(a) * r, y, Math.sin(a) * r, g, 8); } word(g, 'christmas tree'); }
    if (mon === 9) [[-11, 9], [-19, 21], [-9, 17]].forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, .2, z); scene.add(g); const o = sph(.45, M(0xe86a1a, .7), 0, .38, 0, g); o.scale.y = .8; cyl(.05, .05, .2, M(0x3a5a20), 0, .82, 0, 6, g); word(g, 'pumpkin'); });

    /* ---- chợ đêm (hiện khi trời tối) ---- */
    const nm = new T.Group(); scene.add(nm); const stallPos = [[-24, 3.4], [-19, 3.4], [-11, 3.4], [-6, 3.4]];
    stallPos.forEach(([x, z], i) => { const g = new T.Group(); g.position.set(x, .18, z); nm.add(g); box(2.6, .9, 1.2, M(0x6a4a2a, .8), 0, .45, 0, g); const roof = box(3, .1, 1.8, M([0xc62828, 0x1565c0, 0x2e7d32, 0xf9a825][i], .7), 0, 2.4, 0, g); roof.rotation.x = -.12; [-1.3, 1.3].forEach(k => cyl(.04, .04, 2.3, M(0x333, .5), k, 1.15, .55, 6, g)); for (let k = 0; k < 5; k++) { const lm = M(0xff6a3a, .4, 0xff5a2a, .8); lampMats.push(lm); sph(.13, lm, -1.2 + k * .6, 2.15, .85, g, 8); } word(g, i % 2 ? 'lantern' : 'food stall'); });
    // bàn che chợ đêm: va chạm thêm khi hiện

    /* ---- nhân vật người ---- */
    const human = o => { const g = new T.Group(); const sk = M(o.skin || 0xd9a47e, .55), sh = M(o.shirt, .82), pa = M(o.pants || 0x23262d, .85), shoe = M(0x121212, .45), hr = M(o.hair || 0x1a1008, .9);
      const legs = [], arms = [];
      [-1, 1].forEach(s => { const L = new T.Group(); L.position.set(s * .11, .93, 0); g.add(L); const th = new T.Mesh(reg(new T.CapsuleGeometry(.085, .68, 4, 10)), pa); th.position.y = -.43; th.castShadow = !LQ; L.add(th); const f = new T.Mesh(reg(new T.BoxGeometry(.13, .08, .28)), shoe); f.position.set(0, -.88, .06); L.add(f); legs.push(L); });
      const torso = new T.Mesh(reg(new T.CapsuleGeometry(.2, .42, 4, 12)), sh); torso.position.y = 1.32; torso.scale.set(1.12, 1, .72); torso.castShadow = !LQ; g.add(torso);
      cyl(.055, .06, .12, sk, 0, 1.72, 0, 8, g); const head = sph(.135, sk, 0, 1.9, 0, g, 16); head.scale.set(.95, 1.1, 1);
      const hair = new T.Mesh(reg(new T.SphereGeometry(.145, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55)), hr); hair.position.set(0, 1.92, -.01); g.add(hair);
      [-1, 1].forEach(s => { sph(.018, M(0x111111, .3), s * .045, 1.92, .125, g, 6); });
      [-1, 1].forEach(s => { const A = new T.Group(); A.position.set(s * .27, 1.62, 0); g.add(A); const ar = new T.Mesh(reg(new T.CapsuleGeometry(.058, .5, 4, 8)), sh); ar.position.y = -.3; ar.castShadow = !LQ; A.add(ar); const hd = sph(.06, sk, 0, -.62, 0, A, 8); arms.push(A); });
      const acc = new T.Group(); g.add(acc);
      g.userData = { legs, arms, ph: Math.random() * 6, sh, pa, acc, head };
      return g; };
    const dress = (g, o) => { const u = g.userData; u.sh.color.set(o.shirt); u.pa.color.set(o.pants || '#23262d'); while (u.acc.children.length) u.acc.remove(u.acc.children[0]);
      if (o.hat === 'cap') { cyl(.15, .15, .1, M(0xc62828, .6), 0, 2.03, 0, 16, u.acc); box(.22, .02, .14, M(0xc62828, .6), 0, 1.99, .14, u.acc); }
      if (o.hat === 'beanie') { const b = sph(.152, M(0x37474f, .9), 0, 1.97, 0, u.acc, 14); b.scale.y = .85; }
      if (o.hat === 'police') { cyl(.16, .15, .12, M(0x101a33, .6), 0, 2.04, 0, 16, u.acc); box(.24, .02, .14, M(0x111111, .4), 0, 1.98, .14, u.acc); }
      if (o.glasses) { [-1, 1].forEach(s => { const t = new T.Mesh(reg(new T.TorusGeometry(.04, .01, 6, 14)), M(0x111111, .3)); t.position.set(s * .05, 1.92, .13); u.acc.add(t); }); } };
    const animate = (g, sp, dt) => { const u = g.userData; u.ph += dt * (3 + sp * 2.2); const a = Math.min(1, sp / 2) * .7; u.legs[0].rotation.x = Math.sin(u.ph) * a; u.legs[1].rotation.x = -Math.sin(u.ph) * a; u.arms[0].rotation.x = -Math.sin(u.ph) * a * .8; u.arms[1].rotation.x = Math.sin(u.ph) * a * .8; g.children[2] && (g.position.y = Math.abs(Math.sin(u.ph)) * .03 * Math.min(1, sp)); };
    const nameTag = (txt, col) => { const t = tex(256, 64, (g, w, hh) => { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect ? g.roundRect(4, 8, w - 8, hh - 16, 22) : g.rect(4, 8, w - 8, hh - 16); g.fill(); g.fillStyle = col || '#fff'; g.font = '700 28px "Be Vietnam Pro",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, hh / 2 + 1); }); const s = new T.Sprite(reg(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }))); s.scale.set(1.6, .4, 1); s.position.y = 2.35; s.renderOrder = 10; return s; };

    /* ---- người chơi ---- */
    const c = C(); const me0 = human({ shirt: c.outfit.shirt, pants: c.outfit.pants, hair: 0x1a1008 }); dress(me0, c.outfit); scene.add(me0);
    const spawn = c.spawn && typeof c.spawn.x === 'number' ? c.spawn : { x: -15, z: 4.5, ry: 0 }; me0.position.set(spawn.x, .18, spawn.z); me0.rotation.y = spawn.ry || 0; delete c.spawn;
    let yaw = (spawn.ry || 0) + Math.PI, pitch = .32, dist = 6.5, run = false; const keys = {}; const vel = new T.Vector3();

    /* ---- người đi đường đi theo vòng quanh khối nhà ---- */
    const loop = (cx, cz, r) => [[cx - r, cz - r], [cx + r, cz - r], [cx + r, cz + r], [cx - r, cz + r]];
    const routes = [loop(-15, -15, 12.6), loop(15, -15, 12.6), loop(-15, 15, 12.6), loop(15, 15, 12.6), loop(-45, -15, 12.6), loop(45, 15, 12.6), loop(-45, 45, 12.6), loop(15, 45, 12.6), loop(-15, 15, 8), loop(45, -45, 12.6)];
    const npcs = PEOPLE.slice(0, LQ ? 6 : 10).map((p, i) => { const g = human(p); dress(g, { shirt: '#' + new T.Color(p.shirt).getHexString(), pants: '#2a2d33', hat: p.hat || '' }); g.add(nameTag(p.name, p.police ? '#9fc4ff' : '#ffffff')); const r = routes[i % routes.length]; const k = i % 4; g.position.set(r[k][0], .18, r[k][1]); scene.add(g); return { p, g, r, k: (k + 1) % 4, talk: false, speed: 1.1 + Math.random() * .4 }; });
    // người đứng (đám đông nền) quanh quảng trường
    const crowd = []; for (let i = 0; i < (LQ ? 4 : 10); i++) { const a = i / 10 * 6.283; const g = human({ shirt: [0x5a6a7a, 0x8a4a4a, 0x4a7a5a, 0x7a6a3a, 0x3a4a7a][i % 5], hair: [0x1a1008, 0x3a2a1a, 0x0a0a0a, 0x8a6a3a][i % 4], skin: [0xd9a47e, 0xb07a52, 0xe8c4a0, 0x8a5a3a][i % 4] }); g.position.set(-15 + Math.cos(a) * 8.8, .2, 15 + Math.sin(a) * 8.8); g.rotation.y = -a - Math.PI / 2; scene.add(g); crowd.push(g); }
    const vendorG = human(VENDOR); dress(vendorG, { shirt: '#c62828' }); vendorG.add(nameTag(VENDOR.name + ' 🍜', '#ffcf7a')); vendorG.position.set(-11, .18, 2.2); vendorG.rotation.y = Math.PI; nm.add(vendorG);
    const birds = []; for (let i = 0; i < 6; i++) { const b = new T.Group(); const bm = M(0x6a6a70, .8); sph(.1, bm, 0, .12, 0, b, 8); sph(.06, bm, .09, .2, 0, b, 8); b.position.set(-12 + Math.random() * 6, .22, 11 + Math.random() * 3); scene.add(b); word(b, 'bird'); birds.push(b); }

    /* ---- xe cộ ---- */
    const carCols = [0xd32f2f, 0x1976d2, 0xf5f5f5, 0x212121, 0xfbc02d, 0x388e3c, 0x8e24aa, 0x9e9e9e];
    const mkCar = (col, kind) => { const g = new T.Group(); const bm = reg(new T.MeshStandardMaterial({ color: col, roughness: .35, metalness: .45 })); const L = kind === 'bus' ? 9 : 4.2, H = kind === 'bus' ? 2.6 : .8; box(L, H, kind === 'bus' ? 2.4 : 1.8, bm, 0, H / 2 + .45, 0, g); if (kind !== 'bus') { box(L * .55, .62, 1.62, reg(new T.MeshStandardMaterial({ color: 0x1a2430, roughness: .1, metalness: .6 })), -.2, 1.55, 0, g); } else { box(L * .96, .9, 2.42, reg(new T.MeshStandardMaterial({ color: 0x1a2430, roughness: .1, metalness: .6 })), 0, 2.2, 0, g); } if (kind === 'taxi') { const sm = M(0xffffff, .5, 0xffffff, .4); sm.map = signTex('TAXI', '🚕', '#222', '#ffd600'); sm.emissiveMap = sm.map; const s = new T.Mesh(reg(new T.BoxGeometry(.7, .22, .3)), sm); s.position.y = 1.98; g.add(s); }
      const wm = M(0x111111, .7); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const w = cyl(.36, .36, .26, wm, a * L * .33, .36, b * (kind === 'bus' ? 1.2 : .92), 14, g); w.rotation.x = Math.PI / 2; });
      [-1, 1].forEach(s => { const hm = M(0xffffff, .2, 0xfff2c0, .2); lampMats.push(hm); box(.05, .16, .3, hm, L / 2, .85, s * .6, g); const tm = M(0x550000, .3, 0xff2020, .4); box(.05, .14, .3, tm, -L / 2, .85, s * .6, g); }); scene.add(g); return g; };
    const cars = []; const lanes = [['x', 0, 1], ['x', 0, -1], ['x', -30, 1], ['x', 30, -1], ['z', 0, 1], ['z', 0, -1], ['z', -30, -1], ['z', 30, 1]];
    lanes.forEach((ln, i) => { const n = LQ ? 1 : 2; for (let k = 0; k < n; k++) { const kind = i === 0 && k === 0 ? 'bus' : (i + k) % 3 === 0 ? 'taxi' : 'car'; const g = mkCar(kind === 'taxi' ? 0xffc107 : kind === 'bus' ? 0x1565c0 : carCols[(i * 3 + k) % carCols.length], kind); word(g, kind); cars.push({ g, ax: ln[0], line: ln[1], dir: ln[2], t: -60 + k * 60 + i * 13, sp: kind === 'bus' ? 6 : 9 + Math.random() * 3, v: 0 }); } });

    /* ---- HUD ---- */
    const hud = h('div', 'evc-hud'); wrap.append(hud);
    const loc = h('div', 'evc-loc'); const money = h('div', 'evc-money'); const clock = h('div', 'evc-clock'); const tl = h('div', 'evc-tl'); tl.append(loc, clock, money); hud.append(tl);
    const mini = document.createElement('canvas'); mini.width = 180; mini.height = 180; mini.className = 'evc-mini'; mini.setAttribute('aria-hidden', 'true'); hud.append(mini);
    const prompt = h('button', 'evc-prompt'); prompt.type = 'button'; prompt.hidden = true; hud.append(prompt);
    const qbox = h('div', 'evc-quests'); hud.append(qbox);
    const tools = h('div', 'evc-tools'); hud.append(tools);
    const tb = (ic, t, fn) => { const b = h('button', 'evc-tool'); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><span>' + t + '</span>'; b.onclick = e => { e.stopPropagation(); fn(); }; tools.append(b); return b; };
    const toast2 = h('div', 'evc-word'); toast2.hidden = true; hud.append(toast2);
    const help = html('div', 'evc-help', touch() ? 'Kéo cần trái để đi · vuốt màn hình để xoay · chạm đồ vật để học từ' : '<b>W A S D</b> / mũi tên: đi · <b>Shift</b>: chạy · kéo chuột: xoay · lăn chuột: gần/xa · <b>E</b>: vào / trò chuyện · chạm đồ vật để học từ'); hud.append(help); setTimeout(() => help.classList.add('fade'), 9000);
    const paintHud = () => { money.innerHTML = '💵 <b>$' + cash() + '</b>'; const qs = quests(), q = C().q; qbox.innerHTML = '<h4>🎯 Nhiệm vụ hôm nay</h4>' + qs.map(x => '<div class="' + (q.done[x.id] ? 'ok' : '') + '"><span>' + (q.done[x.id] ? '✅' : '⬜') + ' ' + esc(x.t) + '</span><small>' + Math.min(x.n, q.prog[x.id] || 0) + '/' + x.n + '</small></div>').join(''); };
    EV._cityHud = paintHud; paintHud();
    const showWord = (w) => { const vi = WORDS[w] || (P.find(p => p.name.toLowerCase().replace('é', 'e') === w) || {}).vi || ''; speak(w); toast2.innerHTML = '<b>' + esc(w) + '</b><span>' + esc(vi) + '</span><small>🔊 đã đọc · đã lưu vào sổ từ</small>'; toast2.hidden = false; clearTimeout(toast2._t); toast2._t = setTimeout(() => { toast2.hidden = true; }, 3200); const cw = C().words; if (!cw.some(x => x.w === w)) { cw.unshift({ w, vi, at: Date.now() }); if (cw.length > 300) cw.pop(); } ev('word'); if (hunt.on) huntHit(w); save(); };

    /* ---- điều khiển ---- */
    const onKey = (e, v) => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys[k] = v; if (k !== 'shift') e.preventDefault(); } if (v && k === 'e' && !panelOpen()) { e.preventDefault(); interact(); } };
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && panelOpen()) { e.preventDefault(); closePanel(); } }); const kd = e => onKey(e, true), ku = e => onKey(e, false); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let drag = null; const ray = new T.Raycaster(); const mv = new T.Vector2();
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); yaw -= dx * .006; pitch = Math.max(.05, Math.min(1.2, pitch + dy * .004)); });
    cv.addEventListener('pointerup', e => { if (drag && drag.m < 6) { const r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, camera); const hit = ray.intersectObjects(clickable, false).find(x => x.distance < 40); if (hit && hit.object.userData.word) showWord(hit.object.userData.word); } drag = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(3, Math.min(14, dist + e.deltaY * .01)); }, { passive: false });
    // cần điều khiển cho màn hình cảm ứng
    const joy = h('div', 'evc-joy'); const nub = h('i'); joy.append(nub); if (touch()) hud.append(joy); let jv = { x: 0, y: 0 }, jid = null;
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (_) {} jmove(e); }); joy.addEventListener('pointermove', e => { if (jid === e.pointerId) jmove(e); }); const jend = () => { jid = null; jv = { x: 0, y: 0 }; nub.style.transform = ''; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
    function jmove(e) { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jv = { x, y }; nub.style.transform = 'translate(' + x * 34 + 'px,' + y * 34 + 'px)'; }

    /* ---- bảng hội thoại / bảng điều khiển ---- */
    const panel = h('div', 'evc-panel'); panel.hidden = true; wrap.append(panel); const panelOpen = () => !panel.hidden; let onClose = null;
    const closePanel = () => { panel.hidden = true; panel.innerHTML = ''; if (onClose) { const f = onClose; onClose = null; f(); } cv.focus({ preventScroll: true }); };
    const openPanel = (title, sub, cls) => { panel.innerHTML = ''; panel.className = 'evc-panel ' + (cls || ''); panel.hidden = false; const hd = h('div', 'evc-ph'); hd.innerHTML = '<div><b>' + title + '</b><small>' + (sub || '') + '</small></div>'; const x = h('button', 'evc-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.onclick = closePanel; hd.append(x); panel.append(hd); const body = h('div', 'evc-pb'); panel.append(body); return body; };

    /* trò chuyện với người đi đường: AI đóng vai, có kịch bản dự phòng */
    function talkTo(n, person) {
      const P0 = person || n.p; if (n) { n.talk = true; n.g.lookAt(me0.position.x, n.g.position.y, me0.position.z); } me0.lookAt((n ? n.g : vendorG).position.x, me0.position.y, (n ? n.g : vendorG).position.z);
      const body = openPanel('💬 ' + esc(P0.name), esc(P0.role.replace(/^an? /, '')), 'chat'); onClose = () => { if (n) n.talk = false; };
      const log = h('div', 'evc-log'); const sug = h('div', 'evc-sug'); const f = h('form', 'evc-in'); const inp = h('input'); inp.placeholder = 'Trả lời bằng tiếng Anh…'; inp.maxLength = 300; inp.autocomplete = 'off'; const mic = h('button', 'evc-mic', '🎤'); mic.type = 'button'; mic.title = 'Nói bằng micro'; const send = h('button', 'evc-send', 'Gửi'); send.type = 'submit'; f.append(inp, mic, send); body.append(log, sug, f);
      const hist = []; let step = 0, turns = 0; const lvName = D.LEVEL_NAMES[S().level || 0] || 'A1';
      const add = (who, t, tag) => { const m = h('div', 'evc-m ' + who); if (tag) m.append(h('em', '', tag)); m.append(h('span', '', t)); log.append(m); log.scrollTop = log.scrollHeight; return m; };
      const say = t => { add('npc', t); speak(t); hist.push({ who: 'npc', text: t }); };
      const suggest = arr => { sug.innerHTML = ''; (arr || []).forEach(s => { const b = h('button', '', s); b.type = 'button'; b.onclick = () => { inp.value = s; f.requestSubmit(); }; sug.append(b); }); };
      say(P0.open); suggest(P0.script[0][1]);
      mic.onclick = () => { mic.classList.add('rec'); const r = EV.listen(t => { mic.classList.remove('rec'); inp.value = t; f.requestSubmit(); }, m => { mic.classList.remove('rec'); toast(m, 'warn'); }); if (!r) mic.classList.remove('rec'); };
      f.onsubmit = async e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = ''; add('me', t); hist.push({ who: 'me', text: t }); turns++; if (turns === 1) { ev(P0.police ? 'talk:police' : 'talk'); if (P0.police) ev('talk'); } send.disabled = true; const w = add('npc wait', '…');
        let reply = null, tip = '';
        if (EV.askAI && user()) { try { const prompt = 'You are ' + P0.name + ', ' + P0.role + ', in a city called English City. A Vietnamese learner of English (level ' + lvName + ') is talking to you on the street. Stay in character. Reply with 1–2 short, natural spoken English sentences suitable for their level, and usually end with a question to keep the conversation going.\nAfter that, on a new line, if the learner\'s last message had a grammar or word mistake, write "Tip: " followed by a short correction and explanation in Vietnamese. If there was no mistake, do not write a Tip line.\n\nConversation so far:\n' + hist.slice(-10).map(x => (x.who === 'me' ? 'Learner: ' : P0.name + ': ') + x.text).join('\n') + '\n' + P0.name + ':'; const a = await EV.askAI(prompt); const lines = a.split('\n').map(x => x.trim()).filter(Boolean); const ti = lines.findIndex(l => /^tip\s*:/i.test(l)); if (ti >= 0) { tip = lines[ti].replace(/^tip\s*:\s*/i, ''); lines.splice(ti, 1); } reply = lines.join(' ').replace(new RegExp('^' + P0.name + ':\\s*'), ''); } catch (er) { reply = null; } }
        w.remove(); if (!panelOpen()) return;
        if (reply) { const m = add('npc', reply, 'AI'); speak(reply); hist.push({ who: 'npc', text: reply }); if (tip) add('tip', '💡 ' + tip); suggest([]); }
        else { step = Math.min(step + 1, P0.script.length - 1); const [line, opts] = P0.script[step]; say(line); suggest(opts); if (step === P0.script.length - 1) add('sys', 'Hết đoạn hội thoại mẫu. (Đăng nhập để trò chuyện tự do với AI.)'); }
        if (turns === 3) { C().bonus += 3; toast('+$3 vì trò chuyện bằng tiếng Anh'); paintHud(); }
        send.disabled = false; inp.focus(); save(); };
      setTimeout(() => inp.focus(), 50);
    }

    /* cửa hàng quần áo */
    function shop() {
      const body = openPanel('👕 STYLE SHOP', 'Mua đồ bằng tiền kiếm được khi học · số dư $' + cash(), 'shop'); const g = h('div', 'evc-grid'); body.append(html('p', 'evc-note', 'Shop assistant: <i>“Hi! Can I help you? Everything is in stock today.”</i>'), g);
      SHOP.forEach(([id, en, vi, price, ic]) => { const owned = C().owned.includes(id); const b = h('button', 'evc-item' + (owned ? ' own' : '')); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><b>' + en + '</b><small>' + vi + '</small><em>' + (owned ? 'Mặc vào' : '$' + price) + '</em>'; b.onclick = () => owned ? wear(id) : buy(id, en, price, () => { wear(id); shop(); }); g.append(b); });
      const reset = btn('Mặc đồ mặc định', () => { C().outfit = { shirt: '#2f6fd6', pants: '#23262d', hat: '', glasses: false }; dress(me0, C().outfit); save(); }); body.append(reset);
    }
    function wear(id) { const o = C().outfit; if (id === 'cap' || id === 'beanie') o.hat = o.hat === id ? '' : id; else if (id === 'glasses') o.glasses = !o.glasses; else if (id === 'jeans') o.pants = o.pants === '#2d4f8a' ? '#23262d' : '#2d4f8a'; else o.shirt = { 'shirt-red': '#c62828', 'shirt-green': '#2e7d32', 'shirt-white': '#f2f2f2', 'shirt-black': '#151515' }[id] || o.shirt; dress(me0, o); save(); toast('Đã thay đồ'); }
    /* mua hàng = một đoạn hội thoại thanh toán ngắn */
    function buy(id, en, price, done) {
      if (cash() < price) { toast('Bạn cần $' + price + ' (đang có $' + cash() + '). Học thêm để kiếm tiền nhé!', 'warn'); return; }
      const body = openPanel('🧾 Thanh toán', en + ' · $' + price, 'pay'); const steps = [['That will be ' + price + ' dollars. How would you like to pay?', [['By card, please.', 1], ['Cash, please.', 1], ['I would like pay card.', 0]], 'Nói “By card, please.” hoặc “Cash, please.”'], ['Would you like a bag?', [['No, thanks. I have one.', 1], ['Yes, please.', 1], ['Yes, I like.', 0]], 'Trả lời “Yes, please.” hoặc “No, thanks.”'], ['Here you are. Have a nice day!', [['Thank you! You too.', 1], ['Thanks, bye!', 1]], '']]; let i = 0;
      const run = () => { body.innerHTML = ''; const [q, opts, hint] = steps[i]; speak(q); body.append(html('div', 'evc-m npc', '<span>' + esc(q) + '</span>')); const r = h('div', 'evc-opts'); opts.forEach(([t, ok]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { if (!ok) { b.classList.add('bad'); toast('Chưa đúng: ' + hint, 'warn'); return; } speak(t); i++; if (i < steps.length) run(); else { C().spent += price; if (!C().owned.includes(id)) C().owned.push(id); ev('buy'); save(); paintHud(); toast('🛍️ Đã mua ' + en); closePanel(); done && done(); } }; r.append(b); }); body.append(r); };
      run();
    }

    /* nhà riêng: nội thất 3D nhỏ, đồ đã mua hiện trong phòng */
    function home() {
      const body = openPanel('🏠 MY HOME', 'Đồ đã mua sẽ xuất hiện trong nhà · số dư $' + cash(), 'home'); const g = h('div', 'evc-grid');
      const room = document.createElement('canvas'); room.className = 'evc-room'; room.width = 900; room.height = 420; body.append(room, g); drawRoom(room);
      FURN.forEach(([id, en, vi, price, ic]) => { const owned = C().owned.includes('f-' + id); const b = h('button', 'evc-item' + (owned ? ' own' : '')); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><b>' + en + '</b><small>' + vi + '</small><em>' + (owned ? '🔊 Nghe' : '$' + price) + '</em>'; b.onclick = () => owned ? speak(en) : buy('f-' + id, en, price, () => home()); g.append(b); });
    }
    function drawRoom(cvs) { const g = cvs.getContext('2d'), w = cvs.width, hh = cvs.height; const own = id => C().owned.includes('f-' + id);
      const wall = g.createLinearGradient(0, 0, 0, hh * .65); wall.addColorStop(0, '#3b2e26'); wall.addColorStop(1, '#4a3a2e'); g.fillStyle = wall; g.fillRect(0, 0, w, hh * .65); g.fillStyle = '#6b4a2e'; g.fillRect(0, hh * .65, w, hh * .35); for (let x = 0; x < w; x += 60) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, hh * .65, 2, hh * .35); }
      g.fillStyle = '#1d3550'; g.fillRect(w * .4, hh * .1, w * .2, hh * .3); g.strokeStyle = '#cfb79a'; g.lineWidth = 8; g.strokeRect(w * .4, hh * .1, w * .2, hh * .3); g.beginPath(); g.moveTo(w * .5, hh * .1); g.lineTo(w * .5, hh * .4); g.stroke(); const isN = night.v > .5; g.fillStyle = isN ? '#f5f0d0' : '#ffe680'; g.beginPath(); g.arc(w * .55, hh * .18, 14, 0, 6.3); g.fill();
      const e = (ic, x, y, s) => { g.font = s + 'px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.fillText(ic, x, y); };
      if (own('rug')) { g.fillStyle = '#8a3b3b'; g.beginPath(); g.ellipse(w * .5, hh * .84, w * .22, hh * .07, 0, 0, 6.3); g.fill(); }
      if (own('painting')) e('🖼️', w * .2, hh * .32, 90); if (own('bookshelf')) e('📚', w * .1, hh * .7, 120); if (own('sofa')) e('🛋️', w * .5, hh * .8, 150); if (own('tv')) e('📺', w * .8, hh * .62, 120); if (own('plant')) e('🪴', w * .93, hh * .82, 90); if (own('lamp')) e('💡', w * .3, hh * .55, 70); if (own('bed')) e('🛏️', w * .22, hh * .9, 130); if (own('desk')) e('🗄️', w * .7, hh * .86, 90); if (own('guitar')) e('🎸', w * .62, hh * .66, 80);
      if (!FURN.some(f => own(f[0]))) { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '600 22px "Be Vietnam Pro",Arial'; g.textAlign = 'center'; g.fillText('Căn phòng còn trống — mua đồ nội thất bên dưới', w / 2, hh * .55); } }

    /* điện thoại: tin nhắn, bản đồ, nhiệm vụ, sổ từ, ví */
    function phone(tab) {
      const body = openPanel('📱 Điện thoại', new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), 'phone'); const tabs = h('div', 'evc-tabs'); const area = h('div', 'evc-tarea'); body.append(tabs, area);
      const T2 = [['msg', '💬 Tin nhắn'], ['map', '🗺️ Bản đồ'], ['q', '🎯 Nhiệm vụ'], ['words', '📒 Từ đã nhặt'], ['wallet', '💵 Ví']];
      const show = k => { [...tabs.children].forEach(b => b.classList.toggle('on', b.dataset.k === k)); area.innerHTML = '';
        if (k === 'msg') { const m = C().msgs; if (m.d !== today()) { m.d = today(); m.done = {}; } const seed = +today().slice(-2); const list = [0, 1, 2].map(i => MSGS[(seed + i * 3) % MSGS.length]); list.forEach(([from, text, opts, why], i) => { const id = from + i; const c2 = h('div', 'evc-sms'); c2.innerHTML = '<b>' + esc(from) + '</b><p>' + esc(text) + '</p>'; if (m.done[id]) c2.append(html('small', 'ok', '✓ Đã trả lời')); else { const r = h('div', 'evc-opts'); opts.forEach(([t, ok]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { if (!ok) { b.classList.add('bad'); toast(why, 'warn'); return; } m.done[id] = 1; C().bonus += 2; ev('msg'); save(); paintHud(); toast('Đã gửi · +$2'); show('msg'); }; r.append(b); }); c2.append(r); } area.append(c2); }); }
        if (k === 'map') { const mc = document.createElement('canvas'); mc.width = 520; mc.height = 520; mc.className = 'evc-bigmap'; area.append(mc); drawMap(mc.getContext('2d'), 520, true); const l = h('div', 'evc-legend'); P.forEach(p => { const b = h('button', '', p.ic + ' ' + p.name + (p.lv > level() ? ' 🔒' + p.lv : '')); b.type = 'button'; b.onclick = () => { closePanel(); goTo(p); }; l.append(b); }); area.append(html('p', 'evc-note', 'Bấm tên địa điểm để tự đi tới đó.'), l); }
        if (k === 'q') { const q = C().q; quests().forEach(x => area.append(html('div', 'evc-qrow' + (q.done[x.id] ? ' ok' : ''), '<span>' + (q.done[x.id] ? '✅ ' : '⬜ ') + esc(x.t) + '</span><small>' + Math.min(x.n, q.prog[x.id] || 0) + '/' + x.n + ' · +$15 +20 XP</small>'))); area.append(html('p', 'evc-note', 'Nhiệm vụ đổi mỗi ngày. Khu mới mở theo cấp: Bright Tech, City Bank, IELTS Centre ở cấp 3; sân bay ở cấp 5.')); }
        if (k === 'words') { const w = C().words; if (!w.length) area.append(html('p', 'evc-note', 'Chưa có từ nào. Chạm vào đồ vật trong thành phố để nhặt từ.')); const g2 = h('div', 'evc-wgrid'); w.slice(0, 120).forEach(x => { const b = h('button', '', ''); b.type = 'button'; b.innerHTML = '<b>' + esc(x.w) + '</b><small>' + esc(x.vi) + '</small>'; b.onclick = () => speak(x.w); g2.append(b); }); area.append(g2); }
        if (k === 'wallet') { area.append(html('div', 'evc-wallet', '<b>$' + cash() + '</b><small>Số dư</small>'), html('p', 'evc-note', 'Tiền = ½ XP học được + thưởng nhiệm vụ/trò chuyện − đã tiêu. XP lấy từ hoạt động học thật nên không thể “cày” tiền mà không học.'), html('div', 'evc-qrow', '<span>Thưởng đã nhận</span><small>$' + C().bonus + '</small>'), html('div', 'evc-qrow', '<span>Đã tiêu</span><small>$' + C().spent + '</small>'), html('div', 'evc-qrow', '<span>Đồ đã mua</span><small>' + C().owned.length + '</small>')); }
      };
      T2.forEach(([k, t]) => { const b = h('button', '', t); b.type = 'button'; b.dataset.k = k; b.onclick = () => show(k); tabs.append(b); }); show(tab || 'msg');
    }

    /* tự đi tới địa điểm */
    let auto = null; const goTo = p => { if (p.lv > level()) { toast('🔒 ' + p.name + ' mở ở cấp ' + p.lv, 'warn'); } auto = { x: p.door.x, z: p.door.z }; toast('🧭 Đang đi tới ' + p.name); };

    /* săn từ */
    const hunt = { on: false, list: [], found: new Set(), end: 0 }; const huntBox = h('div', 'evc-hunt'); huntBox.hidden = true; hud.append(huntBox);
    const huntStart = () => { if (hunt.on) return; const pool = ['bench', 'tree', 'street lamp', 'bus stop', 'mailbox', 'fountain', 'traffic light', 'trash can', 'flower', 'fire hydrant', 'umbrella', 'statue', 'bicycle', 'phone booth', 'newsstand', 'parking meter', 'taxi', 'bird', 'crosswalk'].sort(() => Math.random() - .5); hunt.list = pool.slice(0, 6); hunt.found = new Set(); hunt.on = true; hunt.end = Date.now() + 150000; huntPaint(); toast('🔍 Săn từ: tìm và chạm 6 đồ vật trong 2 phút 30 giây!'); };
    const huntPaint = () => { huntBox.hidden = !hunt.on; if (!hunt.on) return; const s = Math.max(0, Math.round((hunt.end - Date.now()) / 1000)); huntBox.innerHTML = '<h4>🔍 Săn từ · ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '</h4>' + hunt.list.map(w => '<span class="' + (hunt.found.has(w) ? 'ok' : '') + '">' + (hunt.found.has(w) ? '✓ ' : '') + esc(w) + '</span>').join(''); };
    const huntHit = w => { if (!hunt.list.includes(w) || hunt.found.has(w)) return; hunt.found.add(w); C().bonus += 2; huntPaint(); if (hunt.found.size === hunt.list.length) { hunt.on = false; const t = Math.round((150000 - (hunt.end - Date.now())) / 1000); C().hunt.runs++; C().hunt.best = C().hunt.best ? Math.min(C().hunt.best, t) : t; C().bonus += 10; award('city', 'hunt-' + Date.now(), { xp: 25, type: 'city', ok: true }); ev('hunt'); toast('🏆 Hoàn thành Săn từ trong ' + t + ' giây! +$22'); huntPaint(); paintHud(); } };

    /* vào địa điểm */
    function enter(p) {
      if (p.lv > level()) { toast('🔒 ' + p.name + ' mở khi bạn đạt cấp ' + p.lv + ' (hiện cấp ' + level() + '). Học thêm để mở khu này!', 'warn'); return; }
      C().visited[p.id] = (C().visited[p.id] || 0) + 1; ev('visit:' + p.id); C().spawn = { x: p.door.x, z: p.door.z + p.face * 1.2, ry: p.face > 0 ? 0 : Math.PI }; save();
      const a = p.act; if (a.fn === 'shop') { C().spawn = null; shop(); return; } if (a.fn === 'home') { C().spawn = null; home(); return; } if (a.npcRole === 'police') { C().spawn = null; talkTo(null, PEOPLE.find(x => x.id === 'officer')); return; }
      const host = EV.main; const back = () => { const b = host.querySelector('button'); if (b && /←/.test(b.textContent)) { b.textContent = '← English City'; b.onclick = () => EV.go('city'); } };
      if (a.view) { EV.go(a.view); return; }
      if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; }
      if (a.life) { const sc = EV.LIFE && EV.LIFE.scenes.find(s => s.id === a.life); if (sc) { EV.lifeScene(host, sc); back(); return; } }
      if (a.sc) { const sc = D.SCENARIOS.find(s => s.id === a.sc); if (sc && EV.speakRoom) { EV.speakRoom(host, sc); back(); return; } }
      EV.go('city');
    }

    /* tương tác gần nhất */
    let near = null; function nearest() { const p = me0.position; let best = null, bd = 9; P.forEach(x => { const d = Math.hypot(p.x - x.door.x, p.z - x.door.z); if (d < 2.4 && d < bd) { bd = d; best = { kind: 'place', x }; } }); npcs.forEach(n => { const d = n.g.position.distanceTo(p); if (d < 2.6 && d < bd) { bd = d; best = { kind: 'npc', n }; } }); if (nm.visible) { const d = vendorG.getWorldPosition(new T.Vector3()).distanceTo(p); if (d < 2.8 && d < bd) { bd = d; best = { kind: 'vendor' }; } } others.forEach(o => { const d = o.g.position.distanceTo(p); if (d < 3 && d < bd) { bd = d; best = { kind: 'player', o }; } }); return best; }
    function interact() { if (!near) return; if (near.kind === 'place') enter(near.x); else if (near.kind === 'npc') talkTo(near.n); else if (near.kind === 'vendor') talkTo(null, VENDOR); else if (near.kind === 'player') mpChat(near.o); }
    prompt.onclick = () => interact();

    /* ---- nhiều người chơi: Supabase Realtime (presence + broadcast) ---- */
    const others = new Map(); let chan = null, lastSend = 0, lastChat = 0; const mpLog = h('div', 'evc-mplog'); mpLog.hidden = true; hud.append(mpLog);
    const mpAdd = (name, text) => { mpLog.hidden = false; const d = h('div'); d.innerHTML = '<b>' + esc(name) + ':</b> ' + esc(text); mpLog.append(d); while (mpLog.children.length > 6) mpLog.firstChild.remove(); clearTimeout(mpLog._t); mpLog._t = setTimeout(() => { mpLog.hidden = true; }, 12000); };
    const bubble = (g, text) => { const old = g.getObjectByName('bubble'); if (old) g.remove(old); const t = tex(512, 128, (x, w, hh) => { x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, w - 8, hh - 8, 30) : x.rect(4, 4, w - 8, hh - 8); x.fill(); x.fillStyle = '#111'; x.font = '600 30px "Be Vietnam Pro",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text.length > 34 ? text.slice(0, 33) + '…' : text, w / 2, hh / 2); }); const s = new T.Sprite(reg(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }))); s.name = 'bubble'; s.scale.set(3.2, .8, 1); s.position.y = 2.9; s.renderOrder = 11; g.add(s); setTimeout(() => { if (s.parent) s.parent.remove(s); }, 6000); };
    function mpStart() { const s = client(), u = user(); if (!s || !s.channel || !u) return; try {
      chan = s.channel('ev-city-v1', { config: { presence: { key: u.id }, broadcast: { self: false } } });
      chan.on('broadcast', { event: 'pos' }, ({ payload: m }) => { if (!m || m.id === u.id) return; let o = others.get(m.id); if (!o) { const g = human({ shirt: m.shirt || '#888', pants: m.pants || '#23262d' }); dress(g, { shirt: m.shirt || '#888', pants: m.pants, hat: m.hat, glasses: m.glasses }); g.add(nameTag('🟢 ' + String(m.name || 'Player').slice(0, 16), '#7bf1a8')); scene.add(g); o = { g, tx: m.x, tz: m.z, ry: m.ry, name: String(m.name || 'Player').slice(0, 20), seen: Date.now(), moving: 0 }; others.set(m.id, o); g.position.set(m.x, .18, m.z); } o.tx = m.x; o.tz = m.z; o.ry = m.ry; o.moving = m.mv; o.seen = Date.now(); });
      chan.on('broadcast', { event: 'chat' }, ({ payload: m }) => { if (!m || m.id === u.id) return; const o = others.get(m.id); const text = String(m.text || '').slice(0, 140); if (o) bubble(o.g, text); mpAdd(String(m.name || 'Player').slice(0, 20), text); });
      chan.on('presence', { event: 'leave' }, ({ key }) => { const o = others.get(key); if (o) { scene.remove(o.g); others.delete(key); } });
      chan.subscribe(st => { if (st === 'SUBSCRIBED') { chan.track({ name: String(u.name || 'Player').slice(0, 20), at: Date.now() }); } });
    } catch (e) { console.warn('[city mp]', e); chan = null; } }
    function mpSend(force) { if (!chan) return; const now = Date.now(); if (!force && now - lastSend < 180) return; lastSend = now; const o = C().outfit; chan.send({ type: 'broadcast', event: 'pos', payload: { id: user().id, name: String(user().name || 'Player').slice(0, 20), x: +me0.position.x.toFixed(2), z: +me0.position.z.toFixed(2), ry: +me0.rotation.y.toFixed(2), mv: moving ? 1 : 0, shirt: o.shirt, pants: o.pants, hat: o.hat, glasses: o.glasses } }); }
    function mpChat(o) { const body = openPanel('🟢 ' + esc(o ? o.name : 'Người chơi'), 'Nói chuyện bằng tiếng Anh với người chơi thật · tối đa 140 ký tự', 'chat'); const f = h('form', 'evc-in'); const inp = h('input'); inp.placeholder = 'Hello! Nice to meet you…'; inp.maxLength = 140; const s2 = h('button', 'evc-send', 'Gửi'); s2.type = 'submit'; f.append(inp, s2); const sug = h('div', 'evc-sug'); ['Hello! Nice to meet you.', 'Where are you going?', 'Let\'s go to the café together!', 'Have a nice day!'].forEach(t => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { inp.value = t; f.requestSubmit(); }; sug.append(b); }); body.append(html('p', 'evc-note', 'Tin nhắn hiện thành bong bóng trên đầu nhân vật của bạn cho mọi người gần đó. Hãy lịch sự nhé.'), sug, f);
      f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim().slice(0, 140); if (!t || !chan) { if (!chan) toast('Chưa kết nối máy chủ người chơi.', 'warn'); return; } if (Date.now() - lastChat < 2500) { toast('Chậm lại một chút nhé.', 'warn'); return; } lastChat = Date.now(); chan.send({ type: 'broadcast', event: 'chat', payload: { id: user().id, name: String(user().name || 'Player').slice(0, 20), text: t } }); bubble(me0, t); inp.value = ''; if (/\b(hi|hello|hey|good (morning|afternoon|evening)|nice to meet)/i.test(t) && o) ev('greet'); }; setTimeout(() => inp.focus(), 50); }
    mpStart();

    tb('📱', 'Điện thoại', () => phone()); tb('🔍', 'Săn từ', huntStart); tb('🗺️', 'Bản đồ', () => phone('map')); tb('💬', 'Chat', () => mpChat(null));
    const timeB = tb('🕒', 'Giờ thật', () => { const c2 = C(); c2.time = c2.time === 'real' ? 'day' : c2.time === 'day' ? 'night' : 'real'; timeB.querySelector('span').textContent = { real: 'Giờ thật', day: 'Ban ngày', night: 'Ban đêm' }[c2.time]; save(); }); timeB.querySelector('span').textContent = { real: 'Giờ thật', day: 'Ban ngày', night: 'Ban đêm' }[C().time];
    tb('⛶', 'Toàn màn hình', () => { const r = EV.root || wrap; if (document.fullscreenElement) document.exitFullscreen(); else if (r.requestFullscreen) r.requestFullscreen().catch(() => {}); });

    /* ---- bản đồ nhỏ ---- */
    const mctx = mini.getContext('2d');
    function drawMap(g, S2, big) { const sc = S2 / 130, cx = big ? 0 : me0.position.x, cz = big ? 0 : me0.position.z, zoom = big ? 1 : 1.6; const X = x => S2 / 2 + (x - cx) * sc * zoom, Z = z => S2 / 2 + (z - cz) * sc * zoom; g.clearRect(0, 0, S2, S2); g.fillStyle = 'rgba(10,14,18,.88)'; g.fillRect(0, 0, S2, S2); g.fillStyle = '#3a3d42'; [-30, 0, 30].forEach(k => { g.fillRect(X(k - 4), 0, 8 * sc * zoom, S2); g.fillRect(0, Z(k - 4), S2, 8 * sc * zoom); }); g.fillStyle = '#2f5a35'; g.fillRect(X(-25), Z(5), 20 * sc * zoom, 20 * sc * zoom);
      P.forEach(p => { g.fillStyle = p.lv > level() ? '#5a2a2a' : p.col; g.fillRect(X(p.x - p.w / 2), Z(p.z - p.d / 2), p.w * sc * zoom, p.d * sc * zoom); if (big || zoom > 1) { g.font = (big ? 16 : 12) + 'px "Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.fillText(p.ic, X(p.x), Z(p.z) + 5); } });
      npcs.forEach(n => { g.fillStyle = '#ffd166'; g.beginPath(); g.arc(X(n.g.position.x), Z(n.g.position.z), big ? 3 : 2.5, 0, 6.3); g.fill(); }); others.forEach(o => { g.fillStyle = '#7bf1a8'; g.beginPath(); g.arc(X(o.g.position.x), Z(o.g.position.z), 3.5, 0, 6.3); g.fill(); });
      g.save(); g.translate(X(me0.position.x), Z(me0.position.z)); g.rotate(-me0.rotation.y + Math.PI); g.fillStyle = '#36d9ff'; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.closePath(); g.fill(); g.restore(); if (auto) { g.strokeStyle = '#36d9ff'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(me0.position.x), Z(me0.position.z)); g.lineTo(X(auto.x), Z(auto.z)); g.stroke(); g.setLineDash([]); } }
    mini.onclick = () => phone('map');

    /* ---- vòng lặp ---- */
    const resize = () => { const w = wrap.clientWidth || 800, hh = wrap.clientHeight || 500; renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); }; const ro = new ResizeObserver(resize); ro.observe(wrap); resize();
    const camPos = new T.Vector3(), look = new T.Vector3(); let moving = false, last = performance.now(), raf = 0, tAcc = 0, hudT = 0;
    const blocked = (x, z) => { if (Math.abs(x) > 61 || Math.abs(z) > 61) return true; for (const b of colliders) if (x > b.x0 - .35 && x < b.x1 + .35 && z > b.z0 - .35 && z < b.z1 + .35) return true; return false; };
    const dayNight = () => { const mode = C().time; let hr; if (mode === 'day') hr = 13; else if (mode === 'night') hr = 22; else { const d = new Date(); hr = d.getHours() + d.getMinutes() / 60; }
      const sunUp = Math.sin((hr - 6) / 12 * Math.PI); const nv = Math.max(0, Math.min(1, (.15 - sunUp) / .35)); night.v = nv;
      if (nv > .5) { sun.intensity = .55; sun.color.setHex(0x9db4e0); } else { sun.intensity = Math.max(.25, sunUp) * 2.3; sun.color.setHSL(.09, .5, .6 + Math.max(0, sunUp) * .3); } hemi.intensity = .6 + (1 - nv) * .35; hemi.color.setHSL(.6, .4, .5 + (1 - nv) * .3);
      skyMat.uniforms.top.value.setRGB(...[.31, .56, .85].map((v, i) => v * (1 - nv) + [.02, .03, .08][i] * nv)); skyMat.uniforms.bot.value.setRGB(...[.86, .91, .96].map((v, i) => v * (1 - nv) + [.08, .09, .16][i] * nv)); if (hr > 16.5 && hr < 19 && mode === 'real') skyMat.uniforms.bot.value.lerp(new T.Color(0xff9a5a), .45);
      scene.fog.color.copy(skyMat.uniforms.bot.value); stars.material.opacity = nv; renderer.toneMappingExposure = 1.05 - nv * .2;
      winMats.forEach(m => { m.emissiveIntensity = .1 + nv * 1.1; }); lampMats.forEach(m => { m.emissiveIntensity = .2 + nv * 2.2; }); signMats.forEach(m => { m.emissiveIntensity = .3 + nv * .9; });
      nm.visible = hr >= 18 || hr < 4; clock.innerHTML = '🕒 <b>' + String(Math.floor(hr)).padStart(2, '0') + ':' + String(Math.floor((hr % 1) * 60)).padStart(2, '0') + '</b> ' + (nv > .5 ? '· ban đêm' + (nm.visible ? ' · chợ đêm mở' : '') : '· ban ngày'); };
    dayNight();
    const zone = () => { const p = me0.position; const nb = P.reduce((a, b) => Math.hypot(p.x - b.x, p.z - b.z) < Math.hypot(p.x - a.x, p.z - a.z) ? b : a); const st = Math.abs(p.z) < 4 ? 'Main Street' : Math.abs(p.x) < 4 ? 'Central Avenue' : Math.abs(p.z + 30) < 4 ? 'King Street' : Math.abs(p.z - 30) < 4 ? 'Maple Street' : Math.abs(p.x + 30) < 4 ? 'River Road' : Math.abs(p.x - 30) < 4 ? 'Park Lane' : (p.x > -25 && p.x < -5 && p.z > 5 && p.z < 25) ? 'Central Park' : 'near ' + nb.name; loc.innerHTML = '📍 <b>' + esc(st) + '</b>'; };
    function frame(now) {
      if (!cv.isConnected) { cleanup(); return; } raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; tAcc += dt;
      // di chuyển người chơi
      let ix = 0, iz = 0; if (!panelOpen()) { if (keys.w || keys.arrowup) iz += 1; if (keys.s || keys.arrowdown) iz -= 1; if (keys.a || keys.arrowleft) ix -= 1; if (keys.d || keys.arrowright) ix += 1; if (jv.x || jv.y) { ix += jv.x; iz -= jv.y; } }
      if (ix || iz) auto = null; let dirX = 0, dirZ = 0; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      if (ix || iz) { dirX = fx * iz + rx * ix; dirZ = fz * iz + rz * ix; } else if (auto) { dirX = auto.x - me0.position.x; dirZ = auto.z - me0.position.z; if (Math.hypot(dirX, dirZ) < .6) { auto = null; dirX = dirZ = 0; } }
      const l = Math.hypot(dirX, dirZ); const sp = (keys.shift || run || (Math.hypot(jv.x, jv.y) > .92) ? 6.2 : 3.4) * (auto ? 1.4 : 1); moving = l > .01;
      if (moving) { dirX /= l; dirZ /= l; const nx = me0.position.x + dirX * sp * dt, nz = me0.position.z + dirZ * sp * dt; if (!blocked(nx, me0.position.z)) me0.position.x = nx; else if (auto) auto = null; if (!blocked(me0.position.x, nz)) me0.position.z = nz; else if (auto) auto = null; const tr = Math.atan2(dirX, dirZ); let d = tr - me0.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me0.rotation.y += d * Math.min(1, dt * 12); }
      animate(me0, moving ? sp : 0, dt); me0.position.y = .18;
      // camera theo sau
      const tx = me0.position.x, tz = me0.position.z; if (moving && !drag && (ix || iz || auto)) { let d = (me0.rotation.y + Math.PI) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (iz > 0 || auto) yaw += d * Math.min(1, dt * 1.6); }
      camPos.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, 1.6 + Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist); camera.position.lerp(camPos, Math.min(1, dt * 8)); look.set(tx, 1.5, tz); camera.lookAt(look);
      sun.position.set(tx + 40, 60, tz + 25); sun.target.position.set(tx, 0, tz);
      // người đi đường
      npcs.forEach(n => { if (n.talk) { animate(n.g, 0, dt); return; } const [wx, wz] = n.r[n.k]; const dx = wx - n.g.position.x, dz = wz - n.g.position.z, d = Math.hypot(dx, dz); if (d < .3) { n.k = (n.k + 1) % n.r.length; return; } const blockedByMe = me0.position.distanceTo(n.g.position) < 1.1; const s = blockedByMe ? 0 : n.speed; n.g.position.x += dx / d * s * dt; n.g.position.z += dz / d * s * dt; const tr = Math.atan2(dx, dz); let dd = tr - n.g.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); n.g.rotation.y += dd * Math.min(1, dt * 6); animate(n.g, s, dt); n.g.position.y = .18; });
      crowd.forEach((g, i) => { g.userData.arms[i % 2].rotation.x = Math.sin(tAcc * 1.2 + i) * .15; });
      // xe chạy, dừng khi có người phía trước
      cars.forEach(c2 => { const ahead = c2.dir; let want = c2.sp; const px = c2.ax === 'x' ? c2.t : c2.line + c2.dir * 2.1, pz = c2.ax === 'x' ? c2.line + c2.dir * 2.1 : c2.t; const mx = me0.position.x - px, mz = me0.position.z - pz; const along = c2.ax === 'x' ? mx * ahead : mz * ahead, side = c2.ax === 'x' ? Math.abs(mz) : Math.abs(mx); if (along > 0 && along < 9 && side < 2.2) want = 0; cars.forEach(o => { if (o === c2 || o.ax !== c2.ax || o.line !== c2.line || o.dir !== c2.dir) return; const gap = (o.t - c2.t) * c2.dir; if (gap > 0 && gap < 8) want = Math.min(want, o.v * .8); }); c2.v += (want - c2.v) * Math.min(1, dt * 2.5); c2.t += c2.v * c2.dir * dt; if (c2.t > 66) c2.t = -66; if (c2.t < -66) c2.t = 66; if (c2.ax === 'x') { c2.g.position.set(c2.t, .18, c2.line + c2.dir * 2.1); c2.g.rotation.y = c2.dir > 0 ? 0 : Math.PI; } else { c2.g.position.set(c2.line + c2.dir * 2.1, .18, c2.t); c2.g.rotation.y = c2.dir > 0 ? -Math.PI / 2 : Math.PI / 2; } });
      // đèn giao thông
      const ph = Math.floor(tAcc / 4) % 3; TL.forEach((g, i) => g.userData.ls.forEach((m, k) => { m.emissiveIntensity = k === ((ph + (i % 2)) % 3) ? 2.2 : 0; }));
      // người chơi khác
      others.forEach((o, id) => { const dx = o.tx - o.g.position.x, dz = o.tz - o.g.position.z; o.g.position.x += dx * Math.min(1, dt * 8); o.g.position.z += dz * Math.min(1, dt * 8); o.g.rotation.y = o.ry; animate(o.g, o.moving ? 3 : 0, dt); o.g.position.y = .18; if (Date.now() - o.seen > 20000) { scene.remove(o.g); others.delete(id); } });
      // chim, nước
      birds.forEach((b, i) => { const d = b.position.distanceTo(me0.position); if (d < 2.2 && !b.userData.fly) b.userData.fly = 1; if (b.userData.fly) { b.position.y += dt * 3; b.position.x += dt * (i % 2 ? 2 : -2); if (b.position.y > 18) { b.userData.fly = 0; b.position.set(-12 + Math.random() * 6, .22, 11 + Math.random() * 3); } } else b.rotation.y = Math.sin(tAcc * 2 + i) * .8; });
      jet.scale.y = 1 + Math.sin(tAcc * 6) * .08; water.rotation.y += dt * .2;
      if (moving) mpSend(false); else if (now - lastSend > 3000) mpSend(true);
      // tương tác, HUD
      near = nearest(); if (near && !panelOpen()) { prompt.hidden = false; const lab = near.kind === 'place' ? (near.x.lv > level() ? '🔒 ' + near.x.name + ' · cấp ' + near.x.lv : near.x.ic + ' Vào ' + near.x.name) : near.kind === 'npc' ? '💬 Nói chuyện với ' + near.n.p.name : near.kind === 'vendor' ? '🍜 Mua đồ ăn ở chợ đêm' : '🟢 Chào ' + near.o.name; prompt.innerHTML = '<kbd>' + (touch() ? 'Chạm' : 'E') + '</kbd> ' + esc(lab); } else prompt.hidden = true;
      P.forEach(p => { p._ring.material.opacity = .35 + Math.sin(tAcc * 3) * .2; });
      hudT += dt; if (hudT > .25) { hudT = 0; drawMap(mctx, 180, false); zone(); if (hunt.on) { huntPaint(); if (Date.now() > hunt.end) { hunt.on = false; toast('⏰ Hết giờ Săn từ. Tìm được ' + hunt.found.size + '/' + hunt.list.length + '.', 'warn'); huntPaint(); } } }
      if (tAcc % 30 < dt) { dayNight(); paintHud(); }
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);
    function cleanup() { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); if (chan) { try { chan.untrack(); client().removeChannel(chan); } catch (_) {} chan = null; } EV._cityHud = null; }
    EV.world = { dispose() { cleanup(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); own.forEach(o => { try { o.dispose && o.dispose(); } catch (_) {} }); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {} } };
    setTimeout(() => cv.focus({ preventScroll: true }), 60);
  }
})();
