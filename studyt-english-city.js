/* Englishverse v90 — English City: thành phố mở 3D 300×300 m, 9 khu, ~45 địa điểm, nhân vật Nam/Nữ tự tạo, Word Lab kính, taxi.
   (v89) Thành phố mở 3D toàn tiếng Anh. Đi lại như game (WASD/cần điều khiển), vào địa điểm để học tình huống thật,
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
  const C = () => { const s = S(); if (!s.city) s.city = {}; const c = s.city; c.bonus = c.bonus || 0; c.spent = c.spent || 0; c.owned = c.owned || []; c.outfit = c.outfit || { shirt: '#2f6fd6', pants: '#23262d', hat: '', glasses: false }; c.visited = c.visited || {}; c.words = c.words || []; c.q = c.q || { d: '', ids: [], prog: {}, done: {} }; c.msgs = c.msgs || { d: '', done: {} }; c.hunt = c.hunt || { best: 0, runs: 0 }; c.time = c.time || 'real'; c.box = c.box || {}; return c; };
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
    { id: 'player', t: 'Chào một người chơi khác bằng tiếng Anh', k: 'greet', n: 1 },
    { id: 'lab', t: 'Ôn 5 thẻ ở Word Lab', k: 'lab', n: 5 },
    { id: 'taxi', t: 'Đi taxi và nói điểm đến bằng tiếng Anh', k: 'taxi', n: 1 },
    { id: 'outer', t: 'Ghé một địa điểm ngoài Downtown', k: 'outer', n: 1 }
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

  /* ---------------- v90: các khu mới quanh trung tâm (thành phố 300 × 300 m, 100 khối nhà) ---------------- */
  const AI = (name, role, open, a, b) => ({ ai: { id: 'ai-' + name.toLowerCase().replace(/\W+/g, ''), name, role, open, script: [[open, a], [b[0], b[1]], ['Thank you. Have a lovely day!', ['You too. Goodbye!']]] } });
  const OUTER = [
    ['wordlab', 'WORD LAB', '🧪', -15, -75, 12, 10, 12, 1, -4.5, '#3d5a80', 0, { fn: 'wordlab' }, 'phòng thí nghiệm từ vựng'],
    ['jobs', 'JOB CENTRE', '🧑‍💼', 45, -75, 12, 10, 14, 1, -4.5, '#6a7f92', 0, { sc: 'x-interview2' }, 'trung tâm việc làm'],
    ['conf', 'CONFERENCE CENTRE', '🏢', 15, -75, 14, 11, 26, 1, -3, '#5a7896', 3, { sc: 'x-meeting' }, 'trung tâm hội nghị'],
    ['post', 'POST OFFICE', '📮', -45, -75, 10, 9, 9, 1, -5, '#b33a3a', 0, AI('Mr. Patel', 'a polite post office clerk helping customers send parcels and buy stamps', 'Good morning! Are you sending a letter or a parcel today?', ['I would like to send this parcel to Vietnam.', 'How much is a stamp for a postcard?'], ['Sure. Please put it on the scale. It is two kilos.', ['How long will it take?', 'Can I send it by express?']]), 'bưu điện'],
    ['museum', 'HISTORY MUSEUM', '🏛️', -75, -75, 16, 12, 12, 1, -3, '#d6cbb3', 0, AI('Dr. Hughes', 'a museum guide who explains the history of English City with enthusiasm', 'Welcome to the History Museum! Would you like a guided tour?', ['Yes, please. What is the oldest thing here?', 'How much is the ticket?'], ['This clock is three hundred years old. It came from the old harbour.', ['Wow, that is amazing!', 'Can I take a photo?']]), 'bảo tàng lịch sử'],
    ['bakery', 'OLD MILL BAKERY', '🥐', -105, -75, 9, 8, 7, 1, -5, '#b8875a', 0, AI('Rosie', 'a cheerful baker selling fresh bread, croissants and cakes', 'Good morning! Everything is fresh from the oven. What would you like?', ['Two croissants, please.', 'What is your best cake?'], ['Here you are. That is four dollars and fifty cents.', ['Here you go. Keep the change.', 'Can I pay by card?']]), 'tiệm bánh'],
    ['barber', 'BARBER SHOP', '💈', -75, -105, 8, 8, 7, 1, -5, '#3d5a80', 0, AI('Tony', 'a chatty barber asking how the customer wants their hair cut', 'Hi there! Take a seat. How would you like your hair today?', ['Just a little shorter, please.', 'Can you cut it very short on the sides?'], ['No problem. Would you like me to wash it first?', ['Yes, please.', 'No, thank you.']]), 'tiệm cắt tóc'],
    ['bookshop', 'PAGE & QUILL BOOKS', '📖', -105, -105, 10, 8, 8, 1, -4.5, '#6b4f3a', 0, AI('Ms. Evans', 'a bookshop owner recommending English books for learners', 'Hello! Are you looking for anything in particular?', ['I want an easy English novel.', 'Do you have books about travel?'], ['Try this one. It is short and the story is exciting.', ['How much is it?', 'I will take it, thank you.']]), 'hiệu sách'],
    ['stadium', 'CITY STADIUM', '🏟️', 105, -105, 20, 18, 16, 1, 0, '#c4ccd4', 2, AI('Jake', 'a passionate football fan outside the stadium before a big match', 'Hey! Are you going to watch the match tonight?', ['Yes! Which team do you support?', 'I do not have a ticket yet.'], ['I support the City Lions! They are top of the league.', ['Who is their best player?', 'Let us watch it together!']]), 'sân vận động'],
    ['sport', 'SPORTS WORLD', '⚽', 75, -75, 11, 9, 8, 1, -4, '#2e7d32', 0, AI('Nina', 'a sports shop assistant helping customers choose running shoes', 'Hi! Looking for some new trainers?', ['Yes, I need running shoes, size forty-two.', 'Just looking, thanks.'], ['These are light and comfortable. Would you like to try them on?', ['Yes, please.', 'Do you have them in black?']]), 'cửa hàng thể thao'],
    ['school', 'CITY SCHOOL', '🏫', 75, -15, 14, 10, 11, 1, -4, '#a0522d', 0, { sc: 'intro' }, 'trường học'],
    ['lost', 'LOST & FOUND', '🧳', 75, 15, 10, 9, 8, -1, -5, '#5d6d7e', 0, { sc: 'x-lost' }, 'phòng đồ thất lạc'],
    ['tourist', 'TOURIST INFO', 'ℹ️', 75, 45, 9, 8, 6, -1, -5, '#2b8a8a', 0, { sc: 'direction' }, 'quầy thông tin du lịch'],
    ['ferry', 'FERRY TERMINAL', '⛴️', 105, 105, 16, 10, 8, 1, -3, '#4f7c9a', 4, AI('Captain Ray', 'a ferry ticket seller at the harbour selling tickets to Seagull Island', 'Hello! The next ferry to Seagull Island leaves at three o\'clock.', ['One return ticket, please.', 'How long is the trip?'], ['That is twelve dollars. The trip takes forty minutes.', ['Great, here you are.', 'Is there a café on the ferry?']]), 'bến phà'],
    ['icecream', 'ICE CREAM BAR', '🍦', 75, 105, 7, 6, 5, 1, 5, '#f7a1c4', 0, AI('Zoe', 'a friendly ice cream seller near the beach', 'Hi! Which flavour would you like? We have mango, chocolate and coconut.', ['Mango, please. One scoop.', 'Can I try the coconut?'], ['Cone or cup?', ['A cone, please.', 'A cup, please.']]), 'quầy kem'],
    ['neigh', 'MAPLE HOUSES', '🏡', 15, 75, 10, 9, 7, -1, -5, '#c9a27a', 0, { sc: 'x-neighbour' }, 'khu nhà Maple'],
    ['pharmacy', 'PHARMACY', '💊', -15, 75, 8, 8, 6, -1, -5, '#2e9d5b', 0, AI('Mr. Kim', 'a careful pharmacist asking about symptoms and giving simple advice', 'Hello. How can I help you today?', ['I have a headache and a sore throat.', 'Do you have something for a cold?'], ['How long have you felt like this?', ['Since yesterday.', 'For about three days.']]), 'hiệu thuốc'],
    ['zoo', 'CITY ZOO', '🦒', -105, 105, 10, 6, 6, -1, 0, '#6d8b3a', 0, AI('Keeper Sam', 'a zookeeper who loves animals and teaches animal facts', 'Welcome to the City Zoo! Which animal do you want to see first?', ['The elephants, please!', 'Where are the penguins?'], ['Elephants can drink two hundred litres of water a day!', ['Wow, that is a lot!', 'What do they eat?']]), 'sở thú'],
    ['hospital', 'CITY HOSPITAL', '🏥', -75, -15, 18, 12, 22, 1, -2, '#e8eef2', 0, AI('Nurse Ada', 'a hospital receptionist checking in patients and asking for details', 'Good afternoon. Do you have an appointment?', ['Yes, at two o\'clock with Doctor Lee.', 'No, but I feel very sick.'], ['Could I have your name and date of birth, please?', ['My name is …', 'Sure. I was born in 2008.']]), 'bệnh viện'],
    ['busst', 'BUS STATION', '🚌', -75, 15, 16, 10, 8, -1, -3, '#3a6ea5', 0, { sc: 'x-bus' }, 'bến xe buýt'],
    ['mall', 'CITY MALL · SERVICE', '🛍️', -105, -15, 18, 12, 14, 1, -2, '#a8a29e', 0, { sc: 'x-complain' }, 'trung tâm thương mại'],
    ['taxirank', 'TAXI RANK', '🚕', -105, 15, 8, 6, 4, -1, -5, '#f5c518', 0, { sc: 'x-taxi' }, 'bãi taxi'],
    ['corner', 'CORNER CAFÉ', '☕', -135, 15, 9, 8, 7, -1, -5, '#8d5b3c', 0, { sc: 'coffee' }, 'quán cà phê góc phố'],
    ['concert', 'CONCERT HALL', '🎻', 45, 75, 14, 11, 13, -1, -3, '#4a3b6b', 2, AI('Leo', 'a concert hall usher helping people find their seats and talking about tonight\'s show', 'Good evening! May I see your ticket, please?', ['Here it is. Where is seat C12?', 'Sorry, I left it at home.'], ['Row C is on the left. The show starts in ten minutes.', ['Thank you! Is there a break?', 'Where can I buy a drink?']]), 'nhà hát hòa nhạc']
  ].map(a => { const [id, name, ic, cx, cz, w, d, ht, face, off, col, lv, act, vi] = a; const z = cz + face * (11 - 2.2 - d / 2), x = cx + off; return { id, name, ic, x, z, w, d, ht, face, col, lv, act, vi, cx, cz, door: { x, z: z + face * (d / 2 + 1.3) } }; });
  P.push(...OUTER);

  /* ---------------- v90: ngoại hình người đi đường + người đi đường chung ---------------- */
  const LOOKS = { emma: { sex: 'f', hs: 'long', hc: '#6b4423', tc: '#d94f4f', top: 'jacket', bot: 'pants', bc: '#2d4f8a' }, raj: { sex: 'm', hs: 'short', hc: '#141010', skin: '#a8714d', tc: '#3a7bd5', top: 'hoodie' }, officer: { sex: 'm', hs: 'short', tc: '#1e2c4a', top: 'shirt', bc: '#1e2c4a', hat: 'police' }, mia: { sex: 'f', hs: 'pony', hc: '#c99a55', tc: '#8f5bd6', bot: 'skirt', bc: '#22252b' }, tom: { sex: 'm', old: true, hc: '#cfcfcf', tc: '#6b5a3a', top: 'jacket', bc: '#4a4a4a', glasses: 'glasses' }, lily: { sex: 'f', hs: 'bun', hc: '#3b2416', tc: '#f2f2f2', top: 'shirt', bot: 'skirt', bc: '#22252b' }, sam: { sex: 'm', hs: 'buzz', skin: '#6f4630', tc: '#ffa726', bot: 'shorts', bc: '#3a3d44' }, ana: { sex: 'f', hs: 'bob', hc: '#141010', tc: '#26a69a', bot: 'pants', bc: '#e8e2d4' }, kevin: { sex: 'm', hs: 'undercut', hc: '#6b4423', tc: '#43a047', bot: 'shorts', bc: '#1b1d22' }, grace: { sex: 'f', hs: 'long', skin: '#6f4630', hc: '#141010', tc: '#7b1fa2', top: 'tee', bot: 'pants', bc: '#22252b', glasses: 'glasses' }, vendor: { sex: 'm', hs: 'short', tc: '#c62828', top: 'tee', bc: '#3a3d44' } };
  const GENERIC = [['Ben', 'm', 'a student waiting for the bus who likes video games'], ['Chloe', 'f', 'a nurse finishing her night shift'], ['Omar', 'm', 'a taxi driver on a coffee break'], ['Hana', 'f', 'an exchange student from Japan who is new in the city'], ['Lucas', 'm', 'a chef from Bella Italia buying vegetables'], ['Sofia', 'f', 'a dog walker who loves animals'], ['Noah', 'm', 'a skateboarder going to the park'], ['Ella', 'f', 'a photographer taking pictures of the city'], ['Daniel', 'm', 'an office worker talking about his weekend plans'], ['Maya', 'f', 'a university student studying for exams'], ['Liam', 'm', 'a cyclist asking for the nearest bike shop'], ['Ava', 'f', 'a tourist from Australia visiting the beach']].map(([name, sex, role], i) => ({ id: 'g' + i, name, role, sex, open: ['Hi! How is your day going?', 'Hello! Do you live around here?', 'Hey! Lovely weather, isn\'t it?', 'Excuse me, do you know a good place to eat?'][i % 4], script: [[['Hi! How is your day going?', 'Hello! Do you live around here?', 'Hey! Lovely weather, isn\'t it?', 'Excuse me, do you know a good place to eat?'][i % 4], ['It is going well, thanks!', 'Not bad. And you?']], ['That is great. What are you doing today?', ['I am exploring the city.', 'I am going to the Word Lab to study.']], ['Have fun! See you around.', ['See you!']]] }));
  Object.assign(WORDS, { 'palm tree': 'cây cọ', sand: 'cát', wave: 'con sóng', boat: 'con thuyền', lighthouse: 'ngọn hải đăng', pier: 'cầu tàu', 'beach umbrella': 'ô che nắng bãi biển', elephant: 'con voi', giraffe: 'hươu cao cổ', penguin: 'chim cánh cụt', pond: 'cái ao', duck: 'con vịt', swing: 'cái xích đu', slide: 'cầu trượt', goal: 'khung thành', house: 'ngôi nhà', fence: 'hàng rào', garage: 'nhà để xe', skyscraper: 'tòa nhà chọc trời', tram: 'xe điện', hedge: 'hàng rào cây', 'post box': 'hòm thư' });
  SHOP.push(['glasses-clear', 'Glasses', 'kính cận', 20, '👓'], ['jacket', 'Denim jacket', 'áo khoác bò', 35, '🧥'], ['skirt', 'Pleated skirt', 'chân váy xếp ly', 24, '👗'], ['shorts', 'Shorts', 'quần short', 16, '🩳']);

  /* ================= CẢNH 3D ================= */
  const EXT = 150, ROADS = [-120, -90, -60, -30, 0, 30, 60, 90, 120], BLOCKS = [-135, -105, -75, -45, -15, 15, 45, 75, 105, 135];
  const DIST = (cx, cz) => { const ax = Math.abs(cx), az = Math.abs(cz); if (ax <= 45 && az <= 45) return 'down'; if (cz === 135 && cx >= -15) return 'beach'; if (cz < -45) return ax <= 45 ? 'biz' : cx < 0 ? 'old' : 'sport'; if (cz > 45) return ax <= 45 ? 'res' : cx < 0 ? 'green' : 'harbour'; return cx < 0 ? 'market' : 'uni'; };
  const DNAME = { down: 'Downtown', biz: 'Business District', old: 'Old Town', sport: 'Stadium Quarter', uni: 'University Quarter', harbour: 'Harbour', res: 'Maple Gardens', green: 'Green Park', market: 'West Market', beach: 'Sunset Beach' };
  const STREET = { x: { '-120': 'Forest Road', '-90': 'Old Mill Road', '-60': 'West Avenue', '-30': 'River Road', '0': 'Central Avenue', '30': 'Park Lane', '60': 'College Road', '90': 'Stadium Way', '120': 'Lighthouse Road' }, z: { '-120': 'Hill Road', '-90': 'Queen Street', '-60': 'North Road', '-30': 'King Street', '0': 'Main Street', '30': 'Maple Street', '60': 'Harbour Road', '90': 'Garden Street', '120': 'Seaside Avenue' } };

  EV.reg('city', { render(host) {
    const wrap = h('div', 'evc'); host.append(wrap);
    if (!webgl()) { wrap.append(html('div', 'evc-nogl', '<h3>Thiết bị không hỗ trợ 3D (WebGL)</h3><p>English City cần WebGL. Hãy thử Chrome/Edge mới hoặc bật tăng tốc phần cứng. Bạn vẫn có thể học từ ở Word Lab.</p>'), btn('🧪 Mở Word Lab', () => EV.go('wordlab'), 'primary')); return; }
    const load = html('div', 'evc-load', '<b>🏙️ English City</b><span>Đang dựng thành phố 9 khu…</span><i></i>'); wrap.append(load);
    Promise.all([loadThree(), window.EVAvatar ? 1 : new Promise((res, rej) => { const s = document.createElement('script'); s.src = './studyt-english-avatar.js?v=1'; s.onload = res; s.onerror = () => rej(new Error('Không tải được nhân vật')); document.head.append(s); })])
      .then(([T]) => { if (!wrap.isConnected) return; load.remove(); build(T, wrap); }).catch(e => { load.innerHTML = '<b>Không tải được 3D</b><span>' + esc(e.message) + '</span>'; });
  } });

  function build(T, wrap) {
    const LQ = lowQ(); const own = []; const reg = o => { own.push(o); return o; }; const AV = window.EVAvatar;
    const renderer = new T.WebGLRenderer({ antialias: !LQ, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LQ ? 1 : 1.5)); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    if (!LQ) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    const cv = renderer.domElement; cv.className = 'evc-cv'; cv.setAttribute('aria-label', 'Thành phố 3D English City. W A S D hoặc mũi tên để đi, kéo chuột để xoay, E để vào địa điểm hoặc trò chuyện.'); cv.tabIndex = 0; wrap.append(cv);
    const scene = new T.Scene(); const camera = new T.PerspectiveCamera(60, 1, .1, LQ ? 200 : 290);
    const M = (c, r, e, ei) => reg(new T.MeshStandardMaterial({ color: c, roughness: r == null ? .8 : r, metalness: .02, emissive: e || 0, emissiveIntensity: ei == null ? (e ? 1 : 0) : ei }));
    const box = (w, hh, d, m, x, y, z, par) => { const o = new T.Mesh(reg(new T.BoxGeometry(w, hh, d)), m); o.position.set(x, y, z); o.castShadow = !LQ; o.receiveShadow = !LQ; (par || scene).add(o); return o; };
    const cyl = (r1, r2, hh, m, x, y, z, seg, par) => { const o = new T.Mesh(reg(new T.CylinderGeometry(r1, r2, hh, seg || 12)), m); o.position.set(x, y, z); o.castShadow = !LQ; (par || scene).add(o); return o; };
    const sph = (r, m, x, y, z, par, seg) => { const o = new T.Mesh(reg(new T.SphereGeometry(r, seg || 14, seg ? seg - 4 : 10)), m); o.position.set(x, y, z); o.castShadow = !LQ; (par || scene).add(o); return o; };
    const tex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = reg(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const clickable = []; const colliders = []; const solid = (x, z, w, d, t) => colliders.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, t: t ? 1 : 0 });
    const word = (o, w) => { o.userData.word = w; o.traverse(k => { if (k.isMesh) { k.userData.word = w; clickable.push(k); } }); return o; };
    const inst = (geo, mat, pts, w, shadow) => { if (!pts.length) return null; const im = new T.InstancedMesh(reg(geo), mat, pts.length); const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); pts.forEach((p, i) => { e.set(0, p[4] || 0, 0); q.setFromEuler(e); m4.compose(new T.Vector3(p[0], p[1], p[2]), q, new T.Vector3(p[3] || 1, p[5] || p[3] || 1, p[6] || p[3] || 1)); im.setMatrixAt(i, m4); }); im.castShadow = !!shadow && !LQ; im.receiveShadow = !LQ; scene.add(im); if (w) { im.userData.word = w; clickable.push(im); } return im; };
    const rnd = (() => { let s = 20261208; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

    /* ---- ánh sáng & bầu trời ---- */
    const hemi = new T.HemisphereLight(0xcfe6ff, 0x3a3328, .9); scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff1dc, 2.2); sun.position.set(40, 60, 25); scene.add(sun); scene.add(sun.target);
    if (!LQ) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 160; sun.shadow.bias = -.0004; }
    scene.fog = new T.Fog(0xbcd3e6, 70, LQ ? 190 : 270);
    const skyMat = reg(new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color(0x4f8fd9) }, bot: { value: new T.Color(0xdbe9f5) } }, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 p;void main(){float k=clamp(normalize(p).y*1.6+.15,0.,1.);gl_FragColor=vec4(mix(bot,top,k),1.);}' }));
    const sky = new T.Mesh(reg(new T.SphereGeometry(280, 32, 16)), skyMat); scene.add(sky);
    const starGeo = reg(new T.BufferGeometry()); { const a = []; for (let i = 0; i < 700; i++) { const t = rnd() * 6.283, p = rnd() * 1.3 + .15, r = 260; a.push(Math.cos(t) * Math.cos(p) * r, Math.sin(p) * r, Math.sin(t) * Math.cos(p) * r); } starGeo.setAttribute('position', new T.Float32BufferAttribute(a, 3)); }
    const stars = new T.Points(starGeo, reg(new T.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }))); scene.add(stars);

    /* ---- mặt đất, đường, vỉa hè, vạch kẻ (instanced) ---- */
    const groundT = tex(256, 256, (g, w, hh) => { g.fillStyle = '#2d2f33'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 2600; i++) { const v = 38 + Math.random() * 18 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 3) + ')'; g.fillRect(Math.random() * w, Math.random() * hh, 2, 2); } }); groundT.wrapS = groundT.wrapT = T.RepeatWrapping; groundT.repeat.set(90, 90);
    const ground = new T.Mesh(reg(new T.PlaneGeometry(EXT * 2 + 10, EXT * 2 + 10)), M(0xffffff, .95)); ground.material.map = groundT; ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const far = new T.Mesh(reg(new T.PlaneGeometry(900, 900)), M(0x3b4a3a, 1)); far.rotation.x = -Math.PI / 2; far.position.y = -.05; scene.add(far);
    const walkT = tex(128, 128, (g, w, hh) => { g.fillStyle = '#9a9790'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#7e7b75'; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, hh); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(0,0,0,' + Math.random() * .08 + ')'; g.fillRect(Math.random() * w, Math.random() * hh, 3, 3); } }); walkT.wrapS = walkT.wrapT = T.RepeatWrapping; walkT.repeat.set(11, 11);
    const walkM = M(0xffffff, .9); walkM.map = walkT;
    const grassT = tex(128, 128, (g, w, hh) => { g.fillStyle = '#3f7a3a'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 1600; i++) { g.fillStyle = 'rgba(' + (40 + Math.random() * 60 | 0) + ',' + (100 + Math.random() * 70 | 0) + ',' + (40 + Math.random() * 30 | 0) + ',.6)'; g.fillRect(Math.random() * w, Math.random() * hh, 1, 3); } }); grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(8, 8);
    const grassM = M(0xffffff, 1); grassM.map = grassT; const sandM = M(0xe8d6a8, 1); const pathM = M(0xcdbf9f, .95);
    BLOCKS.forEach(cx => BLOCKS.forEach(cz => { const dd = DIST(cx, cz); const s = box(22, .18, 22, dd === 'beach' ? sandM : walkM, cx, .09, cz); s.castShadow = false; if (dd === 'green' || (dd === 'res' && (cx + cz) % 60 === 0)) { box(19, .2, 19, grassM, cx, .11, cz).castShadow = false; } }));
    { const dash = [], zeb = []; ROADS.forEach(k => { for (let p = -EXT; p < EXT; p += 4) { if (ROADS.some(j => Math.abs(p + 1 - j) < 5)) continue; dash.push([k, .02, p + 1, 1, 0, 1, 1], [p + 1, .02, k, 1, Math.PI / 2, 1, 1]); } });
      ROADS.forEach(x => ROADS.forEach(z => { for (let i = -3; i <= 3; i++) { zeb.push([x + i * .9, .021, z - 5.6, 1, 0], [x + i * .9, .021, z + 5.6, 1, 0], [x - 5.6, .021, z + i * .9, 1, Math.PI / 2], [x + 5.6, .021, z + i * .9, 1, Math.PI / 2]); } }));
      inst(new T.BoxGeometry(.15, .02, 2), M(0xf2c230, .6), dash); inst(new T.BoxGeometry(.5, .02, 2.4), M(0xf2f2f2, .6), zeb, 'crosswalk'); }

    /* ---- mặt tiền dùng chung (pool) cho nhà phụ — ít texture, nhiều nhà ---- */
    const night = { v: 0 }; const winMats = []; const lampMats = []; const signMats = [];
    const facade = (col, floors, cols, shop, glass) => { const lit = []; const map = tex(256, 512, (g, w, hh) => { g.fillStyle = col; g.fillRect(0, 0, w, hh); for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(' + (Math.random() > .5 ? '255,255,255' : '0,0,0') + ',' + Math.random() * .05 + ')'; g.fillRect(Math.random() * w, Math.random() * hh, 3, 3); } const fh = hh / floors, cwid = w / cols; for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const x = c * cwid + cwid * (glass ? .04 : .18), y = f * fh + fh * (glass ? .08 : .2), ww = cwid * (glass ? .92 : .64), wh = fh * (glass ? .8 : .55); if (shop && f === floors - 1) continue; g.fillStyle = '#1b2633'; g.fillRect(x, y, ww, wh); const gr = g.createLinearGradient(x, y, x + ww, y + wh); gr.addColorStop(0, glass ? 'rgba(170,210,240,.75)' : 'rgba(160,200,235,.55)'); gr.addColorStop(1, 'rgba(40,60,80,.2)'); g.fillStyle = gr; g.fillRect(x, y, ww, wh); if (!glass) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 2, y + wh, ww + 4, 3); } lit.push([x, y, ww, wh, Math.random() < .55]); } if (shop) { g.fillStyle = '#20262c'; g.fillRect(0, hh - fh, w, fh); g.fillStyle = 'rgba(150,200,230,.5)'; g.fillRect(w * .05, hh - fh * .85, w * .9, fh * .72); } });
      const em = tex(256, 512, (g, w, hh) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, hh); lit.forEach(([x, y, ww, wh, on]) => { if (on) { g.fillStyle = Math.random() < .3 ? '#ffd9a0' : '#ffe9c4'; g.fillRect(x, y, ww, wh); } }); if (shop) { const fh = hh / floors; g.fillStyle = '#ffe1b0'; g.fillRect(w * .05, hh - fh * .85, w * .9, fh * .72); } });
      const m = M(0xffffff, glass ? .35 : .85, 0xffffff, 0); if (glass) m.metalness = .25; m.map = map; m.emissiveMap = em; winMats.push(m); return m; };
    const STY = { biz: { cols: ['#5b6f86', '#6b8099', '#4a5a6c', '#7f93a8'], h: [26, 64], fl: 16, glass: true }, old: { cols: ['#8a4b38', '#9c5b45', '#7a5a42', '#b0785a'], h: [7, 13], fl: 4 }, sport: { cols: ['#5a6470', '#6d7781', '#4f5a66'], h: [8, 14], fl: 4 }, uni: { cols: ['#9c5b45', '#a8674e', '#8a4b38', '#b7a48a'], h: [10, 17], fl: 5 }, harbour: { cols: ['#6f8f9e', '#8aa1a8', '#5c7480', '#b5a58f'], h: [6, 10], fl: 3 }, market: { cols: ['#7a6a5a', '#6a7380', '#8a7d6a', '#5f6b75'], h: [8, 18], fl: 5 }, res: { cols: ['#e8dcc8', '#d9c3a5', '#c8d6e0', '#e3c9c9', '#cfe0c8'], h: [5, 7], fl: 2, house: true }, down: { cols: ['#6a7380', '#58606b', '#7a5f52', '#4f5a66'], h: [9, 26], fl: 6 } };
    const POOL = {}; Object.keys(STY).forEach(k => { const st = STY[k]; POOL[k] = st.cols.map(c => facade(c, st.fl, 4, false, st.glass)); });
    const roofM = M(0x3a3d42, .9); const unitBox = reg(new T.BoxGeometry(1, 1, 1));
    const signTex = (txt, ic, bg, fg) => tex(512, 128, (g, w, hh) => { g.fillStyle = bg; g.fillRect(0, 0, w, hh); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, hh - 12); g.font = '64px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textBaseline = 'middle'; g.fillText(ic, 22, hh / 2 + 4); g.fillStyle = fg; let fs = 56; g.font = '800 ' + fs + 'px "Be Vietnam Pro",Arial,sans-serif'; while (g.measureText(txt).width > w - 130 && fs > 22) { fs -= 2; g.font = '800 ' + fs + 'px "Be Vietnam Pro",Arial,sans-serif'; } g.fillText(txt, 110, hh / 2 + 2); });

    /* ---- địa điểm có biển (vào được) ---- */
    P.forEach(p => {
      const g = new T.Group(); g.position.set(p.x, 0, p.z); scene.add(g); const floors = Math.max(2, Math.round(p.ht / 3.4));
      if (p.id === 'stadium') { const st = cyl(p.w / 2, p.w / 2 + .8, p.ht, M(0xc4ccd4, .7), 0, p.ht / 2 + .18, 0, 40, g); st.material.side = T.DoubleSide; const field = new T.Mesh(reg(new T.CircleGeometry(p.w / 2 - .5, 40)), grassM); field.rotation.x = -Math.PI / 2; field.position.y = .3; g.add(field); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .78; cyl(.25, .3, p.ht + 8, M(0x9aa4ad, .5), Math.cos(a) * (p.w / 2 + 1), (p.ht + 8) / 2, Math.sin(a) * (p.w / 2 + 1), 8, g); const lm = M(0xffffff, .3, 0xfff6d8, .2); lampMats.push(lm); box(2.4, 1.2, .3, lm, Math.cos(a) * (p.w / 2 + 1), p.ht + 8, Math.sin(a) * (p.w / 2 + 1), g); } }
      else if (p.id === 'zoo') { const gm = M(0x6d8b3a, .8); [-3.5, 3.5].forEach(k => box(1.2, 5, 1.2, gm, k, 2.68, 0, g)); box(8.4, 1.3, 1, gm, 0, 5.4, 0, g); }
      else { const fm = facade(p.col, floors, Math.max(2, Math.round(p.w / 2.6)), true); const sideM = facade(p.col, floors, Math.max(2, Math.round(p.d / 2.6)), false);
        const body = new T.Mesh(reg(new T.BoxGeometry(p.w, p.ht, p.d)), [sideM, sideM, roofM, roofM, p.face > 0 ? fm : sideM, p.face < 0 ? fm : sideM]); body.position.y = p.ht / 2 + .18; body.castShadow = body.receiveShadow = !LQ; g.add(body);
        box(p.w + .3, .5, p.d + .3, M(0x2a2c30, .9), 0, p.ht + .43, 0, g); if (p.ht > 12) { box(2, 1.6, 2, M(0x55585e, .8), p.w / 4, p.ht + 1.3, 0, g); cyl(.6, .6, 1.4, M(0x777a80, .6), -p.w / 4, p.ht + 1.2, p.d / 5, 10, g); } }
      const fz = p.face * (p.d / 2 + .02);
      const sm = M(0xffffff, .5, 0xffffff, .35); sm.map = signTex(p.name, p.ic, '#101418', '#ffffff'); sm.emissiveMap = sm.map; signMats.push(sm); const sw = Math.min(p.w * .9, 8); const sign = new T.Mesh(reg(new T.PlaneGeometry(sw, sw / 4)), sm); sign.position.set(0, p.id === 'stadium' ? 6 : 4.3, fz + p.face * .06 + (p.id === 'zoo' ? p.face * -.5 : 0)); if (p.id === 'zoo') sign.position.y = 6.6; if (p.face < 0) sign.rotation.y = Math.PI; g.add(sign); word(sign, p.name.toLowerCase().replace('é', 'e'));
      if (p.id !== 'stadium' && p.id !== 'zoo') { const aw = box(Math.min(p.w * .7, 6), .12, 1.6, M(new T.Color(p.col).offsetHSL(0, .15, -.15), .7), 0, 3.25, fz + p.face * .8, g); aw.rotation.x = p.face * .25; box(1.8, 2.7, .12, M(0x14181c, .3, 0x335577, .15), 0, 1.53, fz + p.face * .03, g); box(2.1, .12, .2, M(0xb0b4b8, .4), 0, 2.95, fz + p.face * .05, g); }
      const ring = new T.Mesh(reg(new T.RingGeometry(1.1, 1.35, 40)), reg(new T.MeshBasicMaterial({ color: p.lv > level() ? 0xff5a5a : 0x36d9ff, transparent: true, opacity: .55, side: T.DoubleSide }))); ring.rotation.x = -Math.PI / 2; ring.position.set(p.door.x, .21, p.door.z); scene.add(ring); p._ring = ring;
      if (p.lv > level()) { const lockM = M(0xffffff, .5, 0xffffff, .5); lockM.map = signTex('LEVEL ' + p.lv, '🔒', '#401010', '#ffb3b3'); lockM.emissiveMap = lockM.map; const lk = new T.Mesh(reg(new T.PlaneGeometry(3.2, .8)), lockM); lk.position.set(0, (p.id === 'stadium' ? 7.4 : 5.4), fz + p.face * .07); if (p.face < 0) lk.rotation.y = Math.PI; g.add(lk); }
      if (p.id !== 'zoo') solid(p.x, p.z, p.w + .4, p.d + .4, 1); else { solid(p.x - 3.5, p.z, 1.4, 1.4); solid(p.x + 3.5, p.z, 1.4, 1.4); }
    });

    /* ---- nhà phụ theo khu: lấp kín mọi khối (trừ công viên, bãi biển) ---- */
    const taken = (cx, cz, face) => P.filter(p => Math.abs((p.cx != null ? p.cx : Math.round((p.x + 15) / 30) * 30 - 15) - cx) < 1 && Math.abs((p.cz != null ? p.cz : Math.round((p.z + 15) / 30) * 30 - 15) - cz) < 1 && p.face === face).map(p => [p.x - cx - p.w / 2 - .6, p.x - cx + p.w / 2 + .6]);
    const housePts = [], roofPts = [], housesM = POOL.res;
    BLOCKS.forEach(cx => BLOCKS.forEach(cz => {
      const dd = DIST(cx, cz); if (dd === 'green' || dd === 'beach') return; if (dd === 'down' && !(cx === -15 && cz === 15)) { /* downtown: lấp phía sau địa điểm */ }
      if (cx === -15 && cz === 15) return; // công viên trung tâm
      if (dd === 'res' && (cx + cz) % 60 === 0) return; // công viên nhỏ trong khu nhà
      if (dd === 'sport' && cx === 105 && cz === -105) return; // sân vận động chiếm cả khối
      const st = STY[dd] || STY.down;
      [-1, 1].forEach(face => {
        const busy = taken(cx, cz, face); let x = -8.5;
        while (x < 8) {
          const blk = busy.find(b => x < b[1] && x + 4 > b[0]); if (blk) { x = blk[1] + .4; continue; }
          let w = st.house ? 6.5 + rnd() * 2 : 5 + rnd() * 5; const nb = busy.filter(b => b[0] > x).sort((a, b) => a[0] - b[0])[0]; const lim = Math.min(8.5, nb ? nb[0] : 8.5); if (x + w > lim) w = lim - x; if (w < 3.6) { x = (nb ? nb[1] : 9) + .4; continue; }
          const d = st.house ? 7 : 7 + rnd() * 2.5, ht = st.h[0] + rnd() * (st.h[1] - st.h[0]) * (dd === 'down' ? .6 : 1); const bx = cx + x + w / 2, bz = cz + face * (11 - 2.2 - d / 2);
          if (dd === 'down' && P.some(p => Math.abs(p.x - bx) < (p.w + w) / 2 + .3 && Math.abs(p.z - bz) < (p.d + d) / 2 + .3)) { x += w + .6; continue; }
          const m = POOL[dd] ? POOL[dd][(rnd() * POOL[dd].length) | 0] : POOL.down[0];
          const b = new T.Mesh(unitBox, m); b.scale.set(w, ht, d); b.position.set(bx, ht / 2 + .18, bz); b.castShadow = b.receiveShadow = !LQ; scene.add(b); solid(bx, bz, w + .4, d + .4, 1);
          if (st.house) { roofPts.push([bx, ht + .18 + 1.3, bz, 1, Math.PI / 4, 1, 1, w, d]); word(b, 'house'); }
          else if (ht > 24) { word(b, 'skyscraper'); box(w * .5, 1.4, d * .4, M(0x55585e, .8), bx, ht + .9, bz); }
          x += w + .6;
        }
      });
    }));
    roofPts.forEach(p => { const r = new T.Mesh(reg(new T.ConeGeometry(Math.hypot(p[7], p[8]) / 2 + .3, 2.6, 4)), M(['#8a3b32', '#5a4a3a', '#3f4a5a'][(p[0] * 7 + p[2]) & 1 ? 0 : 1], .8)); r.rotation.y = Math.PI / 4; r.scale.set(p[7] / Math.hypot(p[7], p[8]) * 1.414, 1, p[8] / Math.hypot(p[7], p[8]) * 1.414); r.position.set(p[0], p[1], p[2]); r.castShadow = !LQ; scene.add(r); });
    // đường chân trời ngoài thành phố
    for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, r = 185 + rnd() * 40, ht = 30 + rnd() * 60; const m = POOL.biz[i % 4]; const b = new T.Mesh(unitBox, m); b.scale.set(12 + rnd() * 10, ht, 12 + rnd() * 10); b.position.set(Math.cos(a) * r, ht / 2, Math.sin(a) * r); if (Math.sin(a) * r > 160) continue; scene.add(b); }

    /* ---- cây (instanced) + công viên + biển ---- */
    const treePts = []; const inside = (x, z, m) => colliders.some(b => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m);
    const noTree = [[-75, 75, 7], [-70, 110, 3], [-80, 100, 3.5]];
    const tree = (x, z, s) => { treePts.push([x, z, s || 1]); solid(x, z, .6, .6); };
    [[-23, 8], [-23, 23], [-7, 8], [-7, 23], [-20, 11], [-10, 19], [-21.5, 12.5], [-8.5, 17.5]].forEach(([x, z]) => tree(x, z, .9 + rnd() * .3));
    ROADS.forEach(k => { for (let j = -EXT + 8; j < EXT - 4; j += 13) { if (ROADS.some(r => Math.abs(j - r) < 7)) continue; [k - 5.3, k + 5.3].forEach(x => { if (rnd() < .42 && Math.abs(x) < EXT - 2 && !inside(x, j, .6)) treePts.push([x, j, .7 + rnd() * .2]); }); } });
    BLOCKS.forEach(cx => BLOCKS.forEach(cz => { const dd = DIST(cx, cz); if (dd === 'green' || (dd === 'res' && (cx + cz) % 60 === 0)) { for (let i = 0; i < (LQ ? 7 : 13); i++) { const x = cx - 8 + rnd() * 16, z = cz - 8 + rnd() * 16; if (P.some(p => Math.abs(p.x - x) < p.w / 2 + 2 && Math.abs(p.z - z) < p.d / 2 + 3)) continue; if (Math.abs(x - cx) < 1.6 || Math.abs(z - cz) < 1.6 || (cx === -105 && cz === 105) || noTree.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || inside(x, z, .4)) continue; tree(x, z, .8 + rnd() * .5); } box(19, .21, 2, pathM, cx, .12, cz).castShadow = false; box(2, .21, 19, pathM, cx, .12, cz).castShadow = false; } }));
    // cây cọ ở bãi biển
    const palmPts = []; BLOCKS.filter(x => x >= -15).forEach(cx => { for (let i = 0; i < 4; i++) palmPts.push([cx - 8 + i * 5.3 + rnd(), 128 + rnd() * 3]); });
    { const trunkG = new T.CylinderGeometry(.16, .24, 2.4, 7), crownG = new T.IcosahedronGeometry(1.4, 1); const tp = treePts.map(([x, z, s]) => [x, 1.2 * s + .2, z, s]), cp = treePts.map(([x, z, s]) => [x, 3.3 * s + .2, z, s * 1.05, rnd() * 6, s * 1.15]);
      inst(trunkG, M(0x5a4030, .9), tp, 'tree', true); const crowns = inst(crownG, M(0x3f8f45, .85), cp, 'tree', true); if (crowns) { const cA = new T.Color(); cp.forEach((_, i) => { cA.setHSL(.29 + rnd() * .06, .45, .3 + rnd() * .08); crowns.setColorAt(i, cA); }); crowns.instanceColor.needsUpdate = true; }
      palmPts.forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); const t = cyl(.12, .2, 4.2, M(0x8a6a44, .9), 0, 2.1, 0, 7, g); t.rotation.z = .12; for (let i = 0; i < 6; i++) { const l = box(2.2, .05, .5, M(0x2f8a3a, .8), Math.cos(i) * 1, 4.2, Math.sin(i) * 1, g); l.rotation.y = -i; l.rotation.z = -.35; } word(g, 'palm tree'); solid(x, z, .5, .5); }); }
    // biển + cầu tàu + hải đăng
    const sea = new T.Mesh(reg(new T.PlaneGeometry(700, 260)), reg(new T.MeshStandardMaterial({ color: 0x2c7fb8, roughness: .15, metalness: .3, transparent: true, opacity: .92 }))); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .06, EXT + 132); scene.add(sea); word(sea, 'wave');
    box(EXT * 2, .1, 6, sandM, 0, .05, EXT).castShadow = false;
    const pier = new T.Group(); pier.position.set(105, 0, EXT + 10); scene.add(pier); box(3, .3, 22, M(0x8a6a44, .8), 0, .5, 0, pier); for (let i = -10; i <= 10; i += 4) [-1.3, 1.3].forEach(k => cyl(.12, .12, 1.4, M(0x5a4030, .9), k, 0, i, 6, pier)); word(pier, 'pier');
    const lh = new T.Group(); lh.position.set(135, 0, EXT + 18); scene.add(lh); cyl(1.6, 2.2, 14, M(0xf2f2f2, .6), 0, 7, 0, 20, lh); [3, 7, 11].forEach(y => cyl(1.75 - y * .03, 1.85 - y * .03, 1.3, M(0xd32f2f, .6), 0, y, 0, 20, lh)); const lhm = M(0xfff4c2, .3, 0xffe08a, .4); lampMats.push(lhm); cyl(1.2, 1.2, 1.6, lhm, 0, 14.8, 0, 16, lh); word(lh, 'lighthouse');
    const boats = []; for (let i = 0; i < 3; i++) { const b = new T.Group(); b.position.set(60 + i * 30, .1, EXT + 25 + i * 9); scene.add(b); const hull = box(4, .9, 1.6, M([0xf2f2f2, 0xd32f2f, 0x1565c0][i], .5), 0, .45, 0, b); cyl(.06, .06, 4, M(0x8a6a44), 0, 2.4, 0, 6, b); const sail = new T.Mesh(reg(new T.ConeGeometry(1.2, 3.4, 3)), M(0xfafafa, .7)); sail.position.set(.6, 2.6, 0); sail.scale.z = .1; b.add(sail); word(b, 'boat'); boats.push(b); }
    // ô bãi biển
    BLOCKS.filter(x => x >= -15).forEach((cx, i) => { const g = new T.Group(); g.position.set(cx + 3, .18, 140); scene.add(g); cyl(.04, .04, 2.3, M(0xffffff, .4), 0, 1.15, 0, 6, g); const u = new T.Mesh(reg(new T.ConeGeometry(1.5, .6, 12, 1, true)), M([0xff7043, 0x29b6f6, 0xffca28, 0xab47bc][i % 4], .7)); u.position.y = 2.4; u.material.side = T.DoubleSide; g.add(u); word(g, 'beach umbrella'); });
    // ao vịt + sân chơi ở Green Park, thú ở sở thú
    { const pond = new T.Mesh(reg(new T.CircleGeometry(5, 32)), reg(new T.MeshStandardMaterial({ color: 0x3a8fc4, roughness: .1, metalness: .2 }))); pond.rotation.x = -Math.PI / 2; pond.position.set(-75, .33, 75); scene.add(pond); word(pond, 'pond'); solid(-75, 75, 9, 9);
      for (let i = 0; i < 3; i++) { const d = new T.Group(); d.position.set(-77 + i * 2, .36, 74 + i); scene.add(d); sph(.22, M(0xffffff, .6), 0, .15, 0, d, 10); sph(.13, M(0x2e7d32, .5), .2, .35, 0, d, 8); word(d, 'duck'); }
      const pg = new T.Group(); pg.position.set(-70, .2, 110); scene.add(pg); const sw = M(0xe53935, .5); [-1.2, 1.2].forEach(k => cyl(.07, .07, 2.6, sw, k, 1.3, 0, 6, pg)); box(2.6, .1, .1, sw, 0, 2.6, 0, pg); box(.6, .06, .3, M(0x333, .6), 0, .7, 0, pg); word(pg, 'swing'); solid(-70, 110, 3, 1);
      const sl = new T.Group(); sl.position.set(-80, .2, 100); scene.add(sl); box(.8, 2, .8, M(0x1e88e5, .6), 0, 1, 0, sl); const ramp = box(.8, .08, 3, M(0xffca28, .5), 0, 1, 1.5, sl); ramp.rotation.x = .6; word(sl, 'slide'); solid(-80, 101, 1.2, 3.5);
      const zoo = P.find(p => p.id === 'zoo'); const zx = zoo.x, zz = zoo.z + 8; const fence = M(0x7a5a3a, .8); [[-8, 0, 16, .2], [8, 0, 16, .2]].forEach(([dx]) => box(.15, 1.2, 14, fence, zx + dx, .8, zz)); word(box(16, 1.2, .15, fence, zx, .8, zz + 7), 'fence'); solid(zx - 8, zz, .4, 14); solid(zx + 8, zz, .4, 14); solid(zx, zz + 7, 16, .4);
      const el = new T.Group(); el.position.set(zx - 4, .2, zz); scene.add(el); const em2 = M(0x8d8d8d, .9); const eb = sph(1, em2, 0, 1.5, 0, el, 14); eb.scale.set(1.4, 1, 1); sph(.6, em2, 1.4, 1.9, 0, el, 12); const trunk = cyl(.12, .2, 1.3, em2, 1.9, 1.2, 0, 8, el); trunk.rotation.z = .3; [[-.8, -.5], [-.8, .5], [.8, -.5], [.8, .5]].forEach(([a, b]) => cyl(.22, .22, 1, em2, a, .5, b, 8, el)); [-1, 1].forEach(s => { const ear = sph(.45, em2, 1.3, 2, s * .5, el, 10); ear.scale.set(.2, 1, 1); }); word(el, 'elephant'); solid(zx - 4, zz, 3, 2);
      const gi = new T.Group(); gi.position.set(zx + 4, .2, zz - 1); scene.add(gi); const gm = M(0xe0b050, .8); const gb = sph(.7, gm, 0, 1.8, 0, gi, 12); gb.scale.set(1.3, .8, .8); const neck = cyl(.15, .25, 2.2, gm, .7, 3, 0, 8, gi); neck.rotation.z = -.35; sph(.3, gm, 1.15, 4.1, 0, gi, 10); [[-.6, -.3], [-.6, .3], [.6, -.3], [.6, .3]].forEach(([a, b]) => cyl(.08, .08, 1.5, gm, a, .75, b, 6, gi)); word(gi, 'giraffe'); solid(zx + 4, zz - 1, 2.4, 1.6);
      for (let i = 0; i < 3; i++) { const pe = new T.Group(); pe.position.set(zx - 1 + i * .9, .2, zz + 4); scene.add(pe); const pb = sph(.3, M(0x111111, .6), 0, .45, 0, pe, 10); pb.scale.y = 1.4; const belly = sph(.24, M(0xffffff, .6), 0, .42, .1, pe, 10); belly.scale.y = 1.3; sph(.16, M(0x111111, .6), 0, .95, 0, pe, 8); const bk = new T.Mesh(reg(new T.ConeGeometry(.05, .14, 6)), M(0xffa000, .5)); bk.rotation.x = Math.PI / 2; bk.position.set(0, .93, .17); pe.add(bk); word(pe, 'penguin'); } }

    /* ---- công viên trung tâm (-15, 15) ---- */
    box(20, .22, 20, grassM, -15, .12, 15).castShadow = false; box(20, .23, 2.2, pathM, -15, .13, 15).castShadow = false; box(2.2, .23, 20, pathM, -15, .13, 15).castShadow = false;
    const fount = new T.Group(); fount.position.set(-15, 0, 15); scene.add(fount); cyl(3, 3.2, .7, M(0xb8b2a6, .7), 0, .45, 0, 32, fount); const water = cyl(2.7, 2.7, .1, reg(new T.MeshStandardMaterial({ color: 0x4aa3d8, roughness: .1, metalness: .2, transparent: true, opacity: .85 })), 0, .78, 0, 32, fount); cyl(.35, .5, 1.8, M(0xb8b2a6, .7), 0, 1.4, 0, 16, fount); const jet = cyl(.08, .25, 1.4, reg(new T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .6, emissive: 0x3388bb, emissiveIntensity: .2 })), 0, 2.9, 0, 10, fount); word(fount, 'fountain'); solid(-15, 15, 6.6, 6.6);
    const statue = new T.Group(); statue.position.set(-20.5, 0, 20.5); scene.add(statue); box(1.4, 1.2, 1.4, M(0x8d8a84, .8), 0, .8, 0, statue); sph(.3, M(0x6f8f7a, .5), 0, 2.85, 0, statue); cyl(.28, .35, 1.3, M(0x6f8f7a, .5), 0, 2, 0, 10, statue); word(statue, 'statue'); solid(-20.5, 20.5, 1.6, 1.6);
    const bench = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .22, z); g.rotation.y = ry; scene.add(g); const wd = M(0x8a5a32, .8), ir = M(0x222428, .5); box(1.8, .08, .45, wd, 0, .45, 0, g); box(1.8, .4, .06, wd, 0, .75, -.2, g); [-.8, .8].forEach(k => box(.06, .45, .45, ir, k, .22, 0, g)); word(g, 'bench'); solid(x, z, 1.4, 1.4); };
    bench(-11, 12.5, 0); bench(-19, 17.5, Math.PI); bench(-12.5, 19, -Math.PI / 2); bench(-17.5, 11, Math.PI / 2); bench(-72, 80, Math.PI); bench(-78, 70, 0); bench(15, 138, Math.PI);
    [[-21, 10], [-9, 21], [-80, 80], [-70, 70]].forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, .22, z); scene.add(g); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; cyl(.02, .02, .4, M(0x2f7a3a), Math.cos(a) * .4, .2, Math.sin(a) * .4, 4, g); sph(.11, M([0xff6fa5, 0xffd166, 0xffffff, 0xa78bfa][i % 4], .6), Math.cos(a) * .4, .45, Math.sin(a) * .4, g, 8); } word(g, 'flower'); });

    /* ---- đèn đường (instanced) + đồ vật đường phố ---- */
    { const pts = []; ROADS.forEach(k => { for (let j = -EXT + 10; j < EXT; j += 20) { if (ROADS.some(r => Math.abs(j - r) < 7)) continue; [[k + 4.4, j, 0], [j, k - 4.4, Math.PI / 2]].forEach(q => { if (!inside(q[0], q[1], .3)) pts.push(q); }); } });
      const poles = inst(new T.CylinderGeometry(.07, .1, 5, 6), M(0x2b2e33, .5), pts.map(p => [p[0], 2.68, p[1]]), 'street lamp');
      const bm = M(0xfff2cc, .3, 0xffd890, .05); lampMats.push(bm); inst(new T.BoxGeometry(.45, .14, .3), bm, pts.map(p => [p[0] - Math.cos(p[2]) * .8, 5.03, p[1] + Math.sin(p[2]) * .8, 1, p[2]]), 'street lamp'); }
    const tlight = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); cyl(.08, .08, 3.6, M(0x222428, .5), 0, 1.8, 0, 8, g); box(.42, 1.1, .32, M(0x15171a, .6), 0, 3.6, 0, g); const ls = [0xff3030, 0xffb020, 0x20ff60].map((c, i) => { const m = M(0x222, .4, c, 0); sph(.12, m, 0, 3.95 - i * .34, .17, g, 10); return m; }); g.userData.ls = ls; word(g, 'traffic light'); return g; };
    const TL = []; [-30, 0, 30].forEach(x => [-30, 0, 30].forEach(z => { TL.push(tlight(x + 4.6, z + 4.6, 0)); TL.push(tlight(x - 4.6, z - 4.6, Math.PI)); }));
    const mailbox = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); box(.5, .9, .45, M(0x1f4fb0, .5), 0, .65, 0, g); cyl(.25, .25, .5, M(0x1f4fb0, .5), 0, 1.1, 0, 12, g).rotation.z = Math.PI / 2; word(g, 'mailbox'); solid(x, z, .6, .6); };
    const trash = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); cyl(.28, .24, .85, M(0x2f6b3a, .6), 0, .43, 0, 12, g); cyl(.31, .31, .06, M(0x1f3f25, .5), 0, .88, 0, 12, g); word(g, 'trash can'); solid(x, z, .6, .6); };
    const hydrant = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); cyl(.15, .18, .6, M(0xd02a2a, .5), 0, .3, 0, 10, g); sph(.16, M(0xd02a2a, .5), 0, .62, 0, g, 10); word(g, 'fire hydrant'); };
    const busStop = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); const fr = M(0x3a3d42, .5); [-1.4, 1.4].forEach(k => cyl(.05, .05, 2.4, fr, k, 1.2, -.5, 6, g)); box(3.2, .08, 1.3, fr, 0, 2.4, 0, g); box(3, 1.8, .04, reg(new T.MeshStandardMaterial({ color: 0x9fd0ff, transparent: true, opacity: .25, roughness: .1 })), 0, 1.3, -.55, g); box(2.6, .08, .45, M(0x6a5a4a, .7), 0, .5, -.25, g); const sm = M(0xffffff, .5, 0xffffff, .3); sm.map = signTex('BUS STOP', '🚌', '#1d5bb8', '#ffffff'); sm.emissiveMap = sm.map; const s = new T.Mesh(reg(new T.PlaneGeometry(1.6, .4)), sm); s.position.set(0, 2.75, .05); g.add(s); word(g, 'bus stop'); };
    const booth = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); box(1, 2.4, 1, M(0xc21d1d, .5), 0, 1.2, 0, g); word(g, 'phone booth'); solid(x, z, 1.2, 1.2); };
    const news = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); box(1.6, 1.4, 1, M(0x2e5a3a, .6), 0, .7, 0, g); box(1.9, .1, 1.3, M(0x1d3a25, .6), 0, 1.75, 0, g); word(g, 'newsstand'); solid(x, z, 1.8, 1.4); };
    const meter = (x, z) => { const g = new T.Group(); g.position.set(x, .18, z); scene.add(g); cyl(.04, .04, 1.1, M(0x555, .5), 0, .55, 0, 6, g); box(.22, .35, .18, M(0x777b80, .4), 0, 1.25, 0, g); word(g, 'parking meter'); };
    const bike = (x, z, ry) => { const g = new T.Group(); g.position.set(x, .18, z); g.rotation.y = ry; scene.add(g); const tm = M(0x111111, .6), fm = M(0xe04a2a, .4); [-.5, .5].forEach(k => { const t = new T.Mesh(reg(new T.TorusGeometry(.32, .04, 8, 20)), tm); t.position.set(k, .36, 0); g.add(t); }); box(1, .05, .05, fm, 0, .55, 0, g).rotation.z = .2; box(.05, .5, .05, fm, -.15, .55, 0, g); word(g, 'bicycle'); };
    mailbox(-26.5, -8); mailbox(26.5, 8); mailbox(-3.5, -36); mailbox(55.5, 70); mailbox(-64.5, -70); trash(-3.5, -20); trash(3.5, 22); trash(-26.5, 24); trash(26.5, -40); trash(64.5, 40); trash(-55.5, 100); hydrant(3.5, -12); hydrant(-26.5, 38); hydrant(33.5, 26); hydrant(-63.5, -40);
    busStop(-6, -24, Math.PI / 2); busStop(6, 24, -Math.PI / 2); busStop(-65, 18, Math.PI / 2); busStop(65, -48, -Math.PI / 2); busStop(5, 104, -Math.PI / 2); booth(-33.5, -8); booth(-93.5, -80); news(33.5, -24); news(-26.5, -82); meter(-26.5, -24); meter(26.5, 36); bike(-3.6, 38, 0); bike(-24, 8.5, Math.PI / 2); bike(66.4, 8, 0);
    { const cf = P.find(p => p.id === 'cafe'); [[-3.4, 2.2], [3.4, 2.2]].forEach(([a, b]) => { const g = new T.Group(); g.position.set(cf.x + a, .18, cf.z + cf.face * (cf.d / 2 + b)); scene.add(g); cyl(.04, .04, 2.3, M(0xdddddd, .4), 0, 1.15, 0, 6, g); const u = new T.Mesh(reg(new T.ConeGeometry(1.3, .6, 10, 1, true)), M(0xd9534f, .7)); u.position.y = 2.4; u.material.side = T.DoubleSide; g.add(u); cyl(.45, .45, .05, M(0xffffff, .5), 0, .75, 0, 16, g); word(g, 'umbrella'); }); }
    // khung thành mini ở Stadium Quarter
    { const g = new T.Group(); g.position.set(75, .2, -105); scene.add(g); const wm = M(0xffffff, .4); [-2, 2].forEach(k => cyl(.07, .07, 2, wm, k, 1, 0, 6, g)); box(4.1, .1, .1, wm, 0, 2, 0, g); word(g, 'goal'); box(19, .21, 19, grassM, 75, .12, -105).castShadow = false; }

    /* ---- mùa lễ ---- */
    const mon = new Date().getMonth();
    if (mon === 11 || mon === 0) { const g = new T.Group(); g.position.set(-15, .2, 21.6); scene.add(g); solid(-15, 21.6, 2.4, 2.4); cyl(.2, .25, .8, M(0x5a4030), 0, .4, 0, 8, g); [[1.6, 1.2], [1.25, 2.1], [.9, 2.9], [.5, 3.6]].forEach(([r, y]) => { const o = new T.Mesh(reg(new T.ConeGeometry(r, 1.2, 12)), M(0x1f6b3a, .8)); o.position.y = y; o.castShadow = !LQ; g.add(o); }); const st = new T.Mesh(reg(new T.OctahedronGeometry(.28)), M(0xffd700, .3, 0xffcc00, 1)); st.position.y = 4.4; g.add(st); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .9 + (i / 26) * 2.8, r = 1.5 - (i / 26) * 1.1; const c = [0xff3b3b, 0xffd23b, 0x3bb3ff, 0xffffff][i % 4]; const bm = M(c, .3, c, .6); lampMats.push(bm); sph(.09, bm, Math.cos(a) * r, y, Math.sin(a) * r, g, 8); } word(g, 'christmas tree'); }
    if (mon === 9) [[-11, 9], [-19, 21], [-9, 17]].forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, .2, z); scene.add(g); const o = sph(.45, M(0xe86a1a, .7), 0, .38, 0, g); o.scale.y = .8; word(g, 'pumpkin'); });

    /* ---- chợ đêm ---- */
    const nm = new T.Group(); scene.add(nm);
    [[-24, 3.4], [-19, 3.4], [-11, 3.4], [-6, 3.4]].forEach(([x, z], i) => { const g = new T.Group(); g.position.set(x, .18, z); nm.add(g); box(2.6, .9, 1.2, M(0x6a4a2a, .8), 0, .45, 0, g); const roof = box(3, .1, 1.8, M([0xc62828, 0x1565c0, 0x2e7d32, 0xf9a825][i], .7), 0, 2.4, 0, g); roof.rotation.x = -.12; [-1.3, 1.3].forEach(k => cyl(.04, .04, 2.3, M(0x333, .5), k, 1.15, .55, 6, g)); for (let k = 0; k < 5; k++) { const lm = M(0xff6a3a, .4, 0xff5a2a, .8); lampMats.push(lm); sph(.13, lm, -1.2 + k * .6, 2.15, .85, g, 8); } word(g, i % 2 ? 'lantern' : 'food stall'); });

    /* ---- nhân vật ---- */
    const human = (look, detail) => AV.build(T, look, { reg, lowQ: LQ, detail });
    const animate = (g, sp, dt) => AV.animate(g, sp, dt);
    const nameTag = (txt, col) => { const t = tex(256, 64, (g, w, hh) => { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect ? g.roundRect(4, 8, w - 8, hh - 16, 22) : g.rect(4, 8, w - 8, hh - 16); g.fill(); g.fillStyle = col || '#fff'; g.font = '700 28px "Be Vietnam Pro",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, hh / 2 + 1); }); const s = new T.Sprite(reg(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }))); s.scale.set(1.6, .4, 1); s.position.y = 2.15; s.renderOrder = 10; s.name = 'tag'; return s; };
    const c = C(); if (!c.char) { const o = c.outfit || {}; c.char = { name: '', look: Object.assign(AV.def('m'), { tc: o.shirt || '#2f6fd6', bc: o.pants && o.pants !== '#23262d' ? o.pants : '#23324d', hat: o.hat || '', glasses: o.glasses ? 'sun' : '' }), made: false }; }
    const me0 = new T.Group(); scene.add(me0);
    const setLook = () => { if (me0.userData.model) me0.remove(me0.userData.model); const m = human(c.char.look, true); me0.add(m); me0.userData = Object.assign({}, m.userData, { model: m }); const old = me0.getObjectByName('tag'); if (old) me0.remove(old); if (c.char.name) me0.add(nameTag(c.char.name, '#9eeaff')); };
    setLook();
    const spawn = c.spawn && typeof c.spawn.x === 'number' ? c.spawn : { x: -15, z: 4.5, ry: 0 }; c.spawn0 = !!(c.spawn && typeof c.spawn.x === 'number'); me0.position.set(spawn.x, .18, spawn.z); me0.rotation.y = spawn.ry || 0; delete c.spawn; const spawnFromDoor = c.spawn0; delete c.spawn0;
    let yaw = spawnFromDoor ? (spawn.ry || 0) : (spawn.ry || 0) + Math.PI, pitch = .32, dist = 6.5, run = false; const keys = {};

    /* ---- người đi đường ---- */
    const loop = (cx, cz, r) => [[cx - r, cz - r], [cx + r, cz - r], [cx + r, cz + r], [cx - r, cz + r]];
    const routeBlocks = [[-15, -15], [15, -15], [-15, 15], [15, 15], [-45, -15], [45, 15], [-45, 45], [15, 45], [-15, -75], [75, -15], [-75, 15], [15, 75], [-75, -75], [105, 105], [-105, 75], [45, -75], [75, 45], [-45, 105], [105, -75], [-105, -15], [15, 105], [-75, 45]];
    const crew = PEOPLE.map(p => Object.assign({}, p, { look: LOOKS[p.id] })).concat(GENERIC.map((g, i) => Object.assign({}, g, { look: Object.assign(AV.def(g.sex), { skin: AV.SKINS[i % 5], hc: AV.HAIRC[(i * 3) % 6], hs: (g.sex === 'f' ? AV.HAIR_F : AV.HAIR_M)[i % 4][0], tc: AV.COLORS[(i * 7) % 10], top: AV.TOPS[i % 4][0], bot: g.sex === 'f' && i % 3 === 0 ? 'skirt' : i % 4 === 1 ? 'shorts' : 'pants', bc: ['#23324d', '#3a3d44', '#e8e2d4', '#5d4037'][i % 4] }) })));
    const npcs = crew.slice(0, LQ ? 8 : crew.length).map((p, i) => { const g = human(p.look, i < 10); g.add(nameTag(p.name, p.police ? '#9fc4ff' : '#ffffff')); const [bx, bz] = routeBlocks[i % routeBlocks.length]; const r = loop(bx, bz, 12.6); const k = i % 4; g.position.set(r[k][0], .18, r[k][1]); scene.add(g); return { p, g, r, k: (k + 1) % 4, talk: false, speed: 1.1 + rnd() * .4 }; });
    const crowd = []; for (let i = 0; i < (LQ ? 3 : 8); i++) { const a = i / 8 * 6.283 + .39; const sex = i % 2 ? 'f' : 'm'; const g = human(Object.assign(AV.def(sex), { skin: AV.SKINS[(i + 2) % 5], tc: AV.COLORS[(i * 3 + 1) % 10], hs: (sex === 'f' ? AV.HAIR_F : AV.HAIR_M)[(i >> 1) % 4][0], hc: AV.HAIRC[i % 6] }), false); g.position.set(-15 + Math.cos(a) * 8.8, .2, 15 + Math.sin(a) * 8.8); g.rotation.y = -a - Math.PI / 2; scene.add(g); crowd.push(g); }
    const vendorG = human(LOOKS.vendor, true); vendorG.add(nameTag(VENDOR.name + ' 🍜', '#ffcf7a')); vendorG.position.set(-11, .18, 2.2); vendorG.rotation.y = Math.PI; nm.add(vendorG);
    const birds = []; for (let i = 0; i < 6; i++) { const b = new T.Group(); const bm = M(0x6a6a70, .8); sph(.1, bm, 0, .12, 0, b, 8); sph(.06, bm, .09, .2, 0, b, 8); b.position.set(-12 + rnd() * 6, .22, 11 + rnd() * 3); scene.add(b); word(b, 'bird'); birds.push(b); }

    /* ---- xe cộ ---- */
    const carCols = [0xd32f2f, 0x1976d2, 0xf5f5f5, 0x212121, 0xfbc02d, 0x388e3c, 0x8e24aa, 0x9e9e9e];
    const glassCar = reg(new T.MeshStandardMaterial({ color: 0x1a2430, roughness: .1, metalness: .6 })), wheelM = M(0x111111, .7);
    const mkCar = (col, kind) => { const g = new T.Group(); const bm = reg(new T.MeshStandardMaterial({ color: col, roughness: .35, metalness: .45 })); const L = kind === 'bus' ? 9 : 4.2, H = kind === 'bus' ? 2.6 : .8; box(L, H, kind === 'bus' ? 2.4 : 1.8, bm, 0, H / 2 + .45, 0, g); if (kind !== 'bus') box(L * .55, .62, 1.62, glassCar, -.2, 1.55, 0, g); else box(L * .96, .9, 2.42, glassCar, 0, 2.2, 0, g); if (kind === 'taxi') { const sm = M(0xffffff, .5, 0xffffff, .4); sm.map = signTex('TAXI', '🚕', '#222', '#ffd600'); sm.emissiveMap = sm.map; const s = new T.Mesh(reg(new T.BoxGeometry(.7, .22, .3)), sm); s.position.y = 1.98; g.add(s); }
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const w = cyl(.36, .36, .26, wheelM, a * L * .33, .36, b * (kind === 'bus' ? 1.2 : .92), 12, g); w.rotation.x = Math.PI / 2; });
      [-1, 1].forEach(s => { const hm = M(0xffffff, .2, 0xfff2c0, .2); lampMats.push(hm); box(.05, .16, .3, hm, L / 2, .85, s * .6, g); }); scene.add(g); return g; };
    const cars = []; const lanes = []; ROADS.forEach((r, i) => { lanes.push(['x', r, i % 2 ? 1 : -1], ['z', r, i % 2 ? -1 : 1]); });
    lanes.forEach((ln, i) => { const n = LQ ? (i % 3 === 0 ? 1 : 0) : (Math.abs(ln[1]) <= 30 ? 2 : 1); for (let k = 0; k < n; k++) { const kind = i === 8 && k === 0 ? 'bus' : (i + k) % 3 === 0 ? 'taxi' : 'car'; const g = mkCar(kind === 'taxi' ? 0xffc107 : kind === 'bus' ? 0x1565c0 : carCols[(i * 3 + k) % carCols.length], kind); word(g, kind); cars.push({ g, ax: ln[0], line: ln[1], dir: ln[2], t: -EXT + (k * 130 + i * 37) % (EXT * 2), sp: kind === 'bus' ? 6 : 9 + rnd() * 3, v: 0 }); } });

    /* ---- HUD ---- */
    const hud = h('div', 'evc-hud'); wrap.append(hud);
    const loc = h('div', 'evc-loc'); const money = h('div', 'evc-money'); const clock = h('div', 'evc-clock'); const tl = h('div', 'evc-tl'); tl.append(loc, clock, money); hud.append(tl);
    const mini = document.createElement('canvas'); mini.width = 180; mini.height = 180; mini.className = 'evc-mini'; mini.setAttribute('aria-hidden', 'true'); hud.append(mini);
    const prompt = h('button', 'evc-prompt'); prompt.type = 'button'; prompt.hidden = true; hud.append(prompt);
    const qbox = h('div', 'evc-quests'); hud.append(qbox);
    const tools = h('div', 'evc-tools'); hud.append(tools);
    const tb = (ic, t, fn) => { const b = h('button', 'evc-tool'); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><span>' + t + '</span>'; b.onclick = e => { e.stopPropagation(); fn(); }; tools.append(b); return b; };
    const toast2 = h('div', 'evc-word'); toast2.hidden = true; hud.append(toast2);
    const help = html('div', 'evc-help', touch() ? 'Kéo cần trái để đi · vuốt màn hình để xoay · chạm đồ vật để học từ' : '<b>W A S D</b>: đi · <b>Shift</b>: chạy · kéo chuột: xoay · <b>E</b>: vào / trò chuyện · <b>T</b>: taxi · <b>M</b>: bản đồ · chạm đồ vật để học từ'); hud.append(help); setTimeout(() => help.classList.add('fade'), 9000);
    const fade = h('div', 'evc-fade'); wrap.append(fade);
    const paintHud = () => { money.innerHTML = '💵 <b>$' + cash() + '</b>'; const qs = quests(), q = C().q; qbox.innerHTML = '<h4>🎯 Nhiệm vụ hôm nay</h4>' + qs.map(x => '<div class="' + (q.done[x.id] ? 'ok' : '') + '"><span>' + (q.done[x.id] ? '✅' : '⬜') + ' ' + esc(x.t) + '</span><small>' + Math.min(x.n, q.prog[x.id] || 0) + '/' + x.n + '</small></div>').join(''); };
    EV._cityHud = paintHud; paintHud();
    const showWord = (w) => { const vi = WORDS[w] || (P.find(p => p.name.toLowerCase().replace('é', 'e') === w) || {}).vi || ''; speak(w); toast2.innerHTML = '<b>' + esc(w) + '</b><span>' + esc(vi) + '</span><small>🔊 đã đọc · đã lưu vào Word Lab</small>'; toast2.hidden = false; clearTimeout(toast2._t); toast2._t = setTimeout(() => { toast2.hidden = true; }, 3200); const cw = C().words; if (!cw.some(x => x.w === w)) { cw.unshift({ w, vi, at: Date.now() }); if (cw.length > 400) cw.pop(); } ev('word'); if (hunt.on) huntHit(w); save(); };

    /* ---- điều khiển ---- */
    let creating = false;
    const onKey = (e, v) => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (!wrap.isConnected) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys[k] = v; if (k !== 'shift') e.preventDefault(); } if (!v || panelOpen() || creating) return; if (k === 'e') { e.preventDefault(); interact(); } if (k === 't') { e.preventDefault(); taxi(); } if (k === 'm') { e.preventDefault(); phone('map'); } };
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && panelOpen()) { e.preventDefault(); closePanel(); } });
    const kd = e => onKey(e, true), ku = e => onKey(e, false); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let drag = null; const ray = new T.Raycaster(); const mv = new T.Vector2();
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); yaw -= dx * .006; pitch = Math.max(.05, Math.min(1.2, pitch + dy * .004)); if (creating) prevA -= dx * .01; });
    cv.addEventListener('pointerup', e => { if (drag && drag.m < 6 && !creating) { const r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, camera); const hit = ray.intersectObjects(clickable, false).find(x => x.distance < 45); if (hit && hit.object.userData.word) showWord(hit.object.userData.word); } drag = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(3, Math.min(16, dist + e.deltaY * .01)); }, { passive: false });
    const joy = h('div', 'evc-joy'); const nub = h('i'); joy.append(nub); if (touch()) hud.append(joy); let jv = { x: 0, y: 0 }, jid = null;
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (_) {} jmove(e); }); joy.addEventListener('pointermove', e => { if (jid === e.pointerId) jmove(e); }); const jend = () => { jid = null; jv = { x: 0, y: 0 }; nub.style.transform = ''; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
    function jmove(e) { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jv = { x, y }; nub.style.transform = 'translate(' + x * 34 + 'px,' + y * 34 + 'px)'; }

    /* ---- bảng kính ---- */
    const panel = h('div', 'evc-panel'); panel.hidden = true; wrap.append(panel); const panelOpen = () => !panel.hidden; let onClose = null;
    const closePanel = () => { panel.hidden = true; panel.innerHTML = ''; if (onClose) { const f = onClose; onClose = null; f(); } cv.focus({ preventScroll: true }); };
    const openPanel = (title, sub, cls) => { if (onClose) { const f = onClose; onClose = null; f(); } panel.innerHTML = ''; panel.className = 'evc-panel ' + (cls || ''); panel.hidden = false; const hd = h('div', 'evc-ph'); hd.innerHTML = '<div><b>' + title + '</b><small>' + (sub || '') + '</small></div>'; const x = h('button', 'evc-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.onclick = closePanel; hd.append(x); panel.append(hd); const body = h('div', 'evc-pb'); panel.append(body); return body; };

    /* ---- tạo nhân vật (lần đầu vào / sửa trong điện thoại) ---- */
    let prevA = 0;
    function creator(first) {
      creating = true; wrap.classList.add('creating'); if (first) { me0.position.set(-15, .18, 8.6); me0.rotation.y = 0; } resize(); const L = Object.assign({}, c.char.look); let name = c.char.name || (user() && (user().name || user().username) || '').split(' ').pop().slice(0, 16);
      const body = openPanel(first ? '👋 Tạo nhân vật của bạn' : '👤 Sửa nhân vật', 'Chọn giới tính, đặt tên và trang phục · có thể đổi lại bất cứ lúc nào', 'creator');
      onClose = () => { creating = false; wrap.classList.remove('creating'); resize(); if (first && !c.char.made) { c.char.made = true; save(); } };
      const apply = () => { c.char.look = Object.assign({}, L); setLook(); };
      const row = (label, opts, key, cur, render) => { const r = h('div', 'evc-crow'); r.append(h('label', '', label)); const g = h('div', 'evc-chips'); opts.forEach(([v, t]) => { const b = h('button', 'evc-chip' + (cur() === v ? ' on' : '')); b.type = 'button'; if (render) render(b, v, t); else b.textContent = t; b.onclick = () => { L[key] = v; if (key === 'sex') { L.hs = (v === 'f' ? AV.HAIR_F : AV.HAIR_M)[0][0]; if (v === 'm' && L.bot === 'skirt') L.bot = 'pants'; if (v === 'f' && !c.char.made) { L.bot = 'skirt'; L.tc = '#e8799b'; } } apply(); draw(); }; g.append(b); }); r.append(g); return r; };
      const sw = (b, v) => { b.classList.add('sw'); b.style.setProperty('--sw', v); b.setAttribute('aria-label', 'Màu ' + v); };
      function draw() {
        body.innerHTML = '';
        const sexR = h('div', 'evc-sex'); [['m', '👨', 'Nam'], ['f', '👩', 'Nữ']].forEach(([v, ic, t]) => { const b = h('button', 'evc-sexb' + (L.sex === v ? ' on' : '')); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><b>' + t + '</b>'; b.onclick = () => { L.sex = v; L.hs = (v === 'f' ? AV.HAIR_F : AV.HAIR_M)[0][0]; if (v === 'm' && L.bot === 'skirt') L.bot = 'pants'; if (v === 'f' && L.bot === 'pants' && !c.char.made) { L.bot = 'skirt'; L.tc = '#e8799b'; } apply(); draw(); }; sexR.append(b); }); body.append(sexR);
        const nm2 = h('div', 'evc-crow'); nm2.append(h('label', '', 'Tên nhân vật')); const inp = h('input', 'evc-name'); inp.maxLength = 16; inp.value = name; inp.placeholder = 'Ví dụ: Linh, Minh, Alex…'; inp.oninput = () => { name = inp.value.replace(/[<>]/g, '').slice(0, 16); }; nm2.append(inp); body.append(nm2);
        body.append(row('Màu da', AV.SKINS.map(v => [v, '']), 'skin', () => L.skin, sw));
        body.append(row('Kiểu tóc', L.sex === 'f' ? AV.HAIR_F : AV.HAIR_M, 'hs', () => L.hs));
        body.append(row('Màu tóc', AV.HAIRC.map(v => [v, '']), 'hc', () => L.hc, sw));
        body.append(row('Áo', AV.TOPS, 'top', () => L.top));
        body.append(row('Màu áo', AV.COLORS.map(v => [v, '']), 'tc', () => L.tc, sw));
        body.append(row('Phía dưới', L.sex === 'f' ? AV.BOTS : AV.BOTS.slice(0, 2), 'bot', () => L.bot));
        body.append(row('Màu quần / váy', ['#23324d', '#1b1d22', '#2d4f8a', '#e8e2d4', '#5d4037', '#4a5568', '#8e4ec6', '#c62828'].map(v => [v, '']), 'bc', () => L.bc, sw));
        body.append(row('Giày', ['#1b1d22', '#f2f2f2', '#8d5b3c', '#c62828', '#2f6fd6'].map(v => [v, '']), 'shoe', () => L.shoe, sw));
        const own = C().owned; const acc = [['', 'Không']].concat(own.includes('cap') ? [['cap', '🧢 Mũ lưỡi trai']] : [], own.includes('beanie') ? [['beanie', '🎿 Mũ len']] : []); if (acc.length > 1) body.append(row('Mũ (đã mua)', acc, 'hat', () => L.hat || ''));
        const gl = [['', 'Không']].concat(own.includes('glasses-clear') ? [['glasses', '👓 Kính cận']] : [], own.includes('glasses') ? [['sun', '🕶️ Kính râm']] : []); if (gl.length > 1) body.append(row('Kính (đã mua)', gl, 'glasses', () => L.glasses || ''));
        body.append(html('p', 'evc-note', 'Mua thêm mũ, kính, áo khoác ở <b>Style Shop</b> bằng tiền kiếm được khi học.'));
        const go = btn(first ? '🏙️ Vào thành phố' : '💾 Lưu nhân vật', () => { if (!name.trim()) { toast('Hãy đặt tên cho nhân vật nhé.', 'warn'); inp.focus(); return; } c.char.name = name.trim(); c.char.look = Object.assign({}, L); c.char.made = true; save(); setLook(); if (chan) mpSend(true); closePanel(); toast(first ? 'Welcome to English City, ' + c.char.name + '!' : 'Đã lưu nhân vật'); if (first) speak('Welcome to English City, ' + c.char.name + '!'); }, 'primary'); go.classList.add('evc-go'); body.append(go);
      }
      draw();
    }

    /* ---- trò chuyện: AI đóng vai, có kịch bản dự phòng ---- */
    function talkTo(n, person) {
      const P0 = person || n.p; if (n) { n.talk = true; n.g.lookAt(me0.position.x, n.g.position.y, me0.position.z); } const tgt = n ? n.g : vendorG; me0.lookAt(tgt.position.x, me0.position.y, tgt.position.z);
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
        if (EV.askAI && user()) { try { const pr = 'You are ' + P0.name + ', ' + P0.role + ', in a city called English City. A Vietnamese learner of English (level ' + lvName + ') called ' + (c.char.name || 'the learner') + ' is talking to you. Stay in character. Reply with 1–2 short, natural spoken English sentences suitable for their level, and usually end with a question to keep the conversation going.\nAfter that, on a new line, if the learner\'s last message had a grammar or word mistake, write "Tip: " followed by a short correction and explanation in Vietnamese. If there was no mistake, do not write a Tip line.\n\nConversation so far:\n' + hist.slice(-10).map(x => (x.who === 'me' ? 'Learner: ' : P0.name + ': ') + x.text).join('\n') + '\n' + P0.name + ':'; const a = await EV.askAI(pr); const lines = a.split('\n').map(x => x.trim()).filter(Boolean); const ti = lines.findIndex(l => /^tip\s*:/i.test(l)); if (ti >= 0) { tip = lines[ti].replace(/^tip\s*:\s*/i, ''); lines.splice(ti, 1); } reply = lines.join(' ').replace(new RegExp('^' + P0.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':\\s*'), ''); } catch (er) { reply = null; } }
        w.remove(); if (!panelOpen()) return;
        if (reply) { add('npc', reply, 'AI'); speak(reply); hist.push({ who: 'npc', text: reply }); if (tip) add('tip', '💡 ' + tip); suggest([]); }
        else { step = Math.min(step + 1, P0.script.length - 1); const [line, opts] = P0.script[step]; say(line); suggest(opts); if (step === P0.script.length - 1) add('sys', 'Hết đoạn hội thoại mẫu. (Đăng nhập để trò chuyện tự do với AI.)'); }
        if (turns === 3) { C().bonus += 3; toast('+$3 vì trò chuyện bằng tiếng Anh'); paintHud(); }
        send.disabled = false; inp.focus(); save(); };
      setTimeout(() => inp.focus(), 50);
    }

    /* ---- cửa hàng quần áo ---- */
    function shop() {
      const body = openPanel('👕 STYLE SHOP', 'Mua đồ bằng tiền kiếm được khi học · số dư $' + cash(), 'shop'); const g = h('div', 'evc-grid'); body.append(html('p', 'evc-note', 'Shop assistant: <i>“Hi! Can I help you? Everything is in stock today.”</i>'), g);
      SHOP.forEach(([id, en, vi, price, ic]) => { const owned = C().owned.includes(id); const b = h('button', 'evc-item' + (owned ? ' own' : '')); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><b>' + en + '</b><small>' + vi + '</small><em>' + (owned ? 'Mặc vào' : '$' + price) + '</em>'; b.onclick = () => owned ? wear(id) : buy(id, en, price, () => { wear(id); shop(); }); g.append(b); });
      body.append(btn('👤 Tạo lại / sửa nhân vật', () => creator(false)));
    }
    function wear(id) { const L = c.char.look; const tog = (k, v) => { L[k] = L[k] === v ? '' : v; };
      if (id === 'cap' || id === 'beanie') tog('hat', id); else if (id === 'glasses') tog('glasses', 'sun'); else if (id === 'glasses-clear') tog('glasses', 'glasses');
      else if (id === 'jeans') { L.bot = 'pants'; L.bc = '#2d4f8a'; } else if (id === 'skirt') { L.bot = 'skirt'; L.bc = '#c62828'; } else if (id === 'shorts') { L.bot = 'shorts'; L.bc = '#e8e2d4'; } else if (id === 'jacket') { L.top = 'jacket'; L.tc = '#3d5a80'; }
      else if (id === 'shirt-black') { L.top = 'hoodie'; L.tc = '#151515'; } else if (id === 'shirt-white') { L.top = 'shirt'; L.tc = '#f2f2f2'; } else { L.top = 'tee'; L.tc = { 'shirt-red': '#c62828', 'shirt-green': '#2e7d32' }[id] || L.tc; }
      setLook(); save(); if (chan) mpSend(true); toast('Đã thay đồ'); }
    function buy(id, en, price, done) {
      if (cash() < price) { toast('Bạn cần $' + price + ' (đang có $' + cash() + '). Học thêm để kiếm tiền nhé!', 'warn'); return; }
      const body = openPanel('🧾 Thanh toán', en + ' · $' + price, 'pay'); const steps = [['That will be ' + price + ' dollars. How would you like to pay?', [['By card, please.', 1], ['Cash, please.', 1], ['I would like pay card.', 0]], 'Nói “By card, please.” hoặc “Cash, please.”'], ['Would you like a bag?', [['No, thanks. I have one.', 1], ['Yes, please.', 1], ['Yes, I like.', 0]], 'Trả lời “Yes, please.” hoặc “No, thanks.”'], ['Here you are. Have a nice day!', [['Thank you! You too.', 1], ['Thanks, bye!', 1]], '']]; let i = 0;
      const run2 = () => { body.innerHTML = ''; const [q, opts, hint] = steps[i]; speak(q); body.append(html('div', 'evc-m npc', '<span>' + esc(q) + '</span>')); const r = h('div', 'evc-opts'); opts.forEach(([t, ok]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { if (!ok) { b.classList.add('bad'); toast('Chưa đúng: ' + hint, 'warn'); return; } speak(t); i++; if (i < steps.length) run2(); else { C().spent += price; if (!C().owned.includes(id)) C().owned.push(id); ev('buy'); save(); paintHud(); toast('🛍️ Đã mua ' + en); closePanel(); done && done(); } }; r.append(b); }); body.append(r); };
      run2();
    }

    /* ---- nhà riêng ---- */
    function home() {
      const body = openPanel('🏠 MY HOME', 'Đồ đã mua sẽ xuất hiện trong nhà · số dư $' + cash(), 'home'); const g = h('div', 'evc-grid');
      const room = document.createElement('canvas'); room.className = 'evc-room'; room.width = 900; room.height = 420; body.append(room, g); drawRoom(room);
      FURN.forEach(([id, en, vi, price, ic]) => { const owned = C().owned.includes('f-' + id); const b = h('button', 'evc-item' + (owned ? ' own' : '')); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i><b>' + en + '</b><small>' + vi + '</small><em>' + (owned ? '🔊 Nghe' : '$' + price) + '</em>'; b.onclick = () => owned ? speak(en) : buy('f-' + id, en, price, () => home()); g.append(b); });
    }
    function drawRoom(cvs) { const g = cvs.getContext('2d'), w = cvs.width, hh = cvs.height; const ow = id => C().owned.includes('f-' + id); const light = document.documentElement.dataset.theme !== 'dark';
      const wall = g.createLinearGradient(0, 0, 0, hh * .65); wall.addColorStop(0, light ? '#efe6da' : '#3b2e26'); wall.addColorStop(1, light ? '#e4d6c4' : '#4a3a2e'); g.fillStyle = wall; g.fillRect(0, 0, w, hh * .65); g.fillStyle = light ? '#b98b5e' : '#6b4a2e'; g.fillRect(0, hh * .65, w, hh * .35); for (let x = 0; x < w; x += 60) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, hh * .65, 2, hh * .35); }
      g.fillStyle = night.v > .5 ? '#1d3550' : '#9fd3ff'; g.fillRect(w * .4, hh * .1, w * .2, hh * .3); g.strokeStyle = '#cfb79a'; g.lineWidth = 8; g.strokeRect(w * .4, hh * .1, w * .2, hh * .3); g.beginPath(); g.moveTo(w * .5, hh * .1); g.lineTo(w * .5, hh * .4); g.stroke(); g.fillStyle = night.v > .5 ? '#f5f0d0' : '#ffe680'; g.beginPath(); g.arc(w * .55, hh * .18, 14, 0, 6.3); g.fill();
      const e = (ic, x, y, s) => { g.font = s + 'px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.fillText(ic, x, y); };
      if (ow('rug')) { g.fillStyle = '#8a3b3b'; g.beginPath(); g.ellipse(w * .5, hh * .84, w * .22, hh * .07, 0, 0, 6.3); g.fill(); }
      if (ow('painting')) e('🖼️', w * .2, hh * .32, 90); if (ow('bookshelf')) e('📚', w * .1, hh * .7, 120); if (ow('sofa')) e('🛋️', w * .5, hh * .8, 150); if (ow('tv')) e('📺', w * .8, hh * .62, 120); if (ow('plant')) e('🪴', w * .93, hh * .82, 90); if (ow('lamp')) e('💡', w * .3, hh * .55, 70); if (ow('bed')) e('🛏️', w * .22, hh * .9, 130); if (ow('desk')) e('🗄️', w * .7, hh * .86, 90); if (ow('guitar')) e('🎸', w * .62, hh * .66, 80);
      if (!FURN.some(f => ow(f[0]))) { g.fillStyle = light ? 'rgba(40,30,20,.65)' : 'rgba(255,255,255,.7)'; g.font = '600 22px "Be Vietnam Pro",Arial'; g.textAlign = 'center'; g.fillText('Căn phòng còn trống — mua đồ nội thất bên dưới', w / 2, hh * .55); } }

    /* ---- điện thoại ---- */
    function phone(tab) {
      const body = openPanel('📱 Điện thoại', new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + (c.char.name ? ' · ' + esc(c.char.name) : ''), 'phone'); const tabs = h('div', 'evc-tabs'); const area = h('div', 'evc-tarea'); body.append(tabs, area);
      const T2 = [['lab', '🃏 Thẻ từ'], ['msg', '💬 Tin nhắn'], ['map', '🗺️ Bản đồ'], ['q', '🎯 Nhiệm vụ'], ['wallet', '💵 Ví'], ['me', '👤 Nhân vật']];
      const show = k => { [...tabs.children].forEach(b => b.classList.toggle('on', b.dataset.k === k)); area.innerHTML = '';
        if (k === 'lab') { if (EV.wordLab) EV.wordLab(area, {}); else area.append(html('p', 'evc-note', 'Word Lab đang tải…')); }
        if (k === 'msg') { const m = C().msgs; if (m.d !== today()) { m.d = today(); m.done = {}; } const seed = +today().slice(-2); const list = [0, 1, 2].map(i => MSGS[(seed + i * 3) % MSGS.length]); list.forEach(([from, text, opts, why], i) => { const id = from + i; const c2 = h('div', 'evc-sms'); c2.innerHTML = '<b>' + esc(from) + '</b><p>' + esc(text) + '</p>'; if (m.done[id]) c2.append(html('small', 'ok', '✓ Đã trả lời')); else { const r = h('div', 'evc-opts'); opts.forEach(([t, ok]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { if (!ok) { b.classList.add('bad'); toast(why, 'warn'); return; } m.done[id] = 1; C().bonus += 2; ev('msg'); save(); paintHud(); toast('Đã gửi · +$2'); show('msg'); }; r.append(b); }); c2.append(r); } area.append(c2); }); }
        if (k === 'map') { const mc = document.createElement('canvas'); mc.width = 600; mc.height = 600; mc.className = 'evc-bigmap'; area.append(mc); drawMap(mc.getContext('2d'), 600, true); const l = h('div', 'evc-legend'); const groups = {}; P.forEach(p => { const d0 = DNAME[DIST(Math.round((p.x + 15) / 30) * 30 - 15, Math.round((p.z + 15) / 30) * 30 - 15)] || 'Downtown'; (groups[d0] = groups[d0] || []).push(p); }); Object.entries(groups).forEach(([d0, list]) => { l.append(h('h5', '', d0)); list.forEach(p => { const b = h('button', '', p.ic + ' ' + p.name + (p.lv > level() ? ' 🔒' + p.lv : '')); b.type = 'button'; b.onclick = () => { closePanel(); goTo(p); }; l.append(b); }); }); area.append(html('p', 'evc-note', 'Bấm tên địa điểm để tự đi bộ tới, hoặc bấm 🚕 Taxi để đi nhanh.'), l); }
        if (k === 'q') { const q = C().q; quests().forEach(x => area.append(html('div', 'evc-qrow' + (q.done[x.id] ? ' ok' : ''), '<span>' + (q.done[x.id] ? '✅ ' : '⬜ ') + esc(x.t) + '</span><small>' + Math.min(x.n, q.prog[x.id] || 0) + '/' + x.n + ' · +$15 +20 XP</small>'))); area.append(html('p', 'evc-note', 'Nhiệm vụ đổi mỗi ngày. Khu mở theo cấp: Stadium & Concert Hall cấp 2; Bright Tech, City Bank, IELTS, Conference Centre cấp 3; Ferry cấp 4; sân bay cấp 5.')); }
        if (k === 'wallet') { area.append(html('div', 'evc-wallet', '<b>$' + cash() + '</b><small>Số dư</small>'), html('p', 'evc-note', 'Tiền = ½ XP học được + thưởng nhiệm vụ/trò chuyện/Word Lab − đã tiêu. XP chỉ có khi học thật.'), html('div', 'evc-qrow', '<span>Thưởng đã nhận</span><small>$' + C().bonus + '</small>'), html('div', 'evc-qrow', '<span>Đã tiêu</span><small>$' + C().spent + '</small>'), html('div', 'evc-qrow', '<span>Đồ đã mua</span><small>' + C().owned.length + '</small>')); }
        if (k === 'me') { closePanel(); creator(false); }
      };
      T2.forEach(([k, t]) => { const b = h('button', '', t); b.type = 'button'; b.dataset.k = k; b.onclick = () => show(k); tabs.append(b); }); show(tab || 'lab');
    }

    /* ---- di chuyển nhanh: đi bộ tự động / taxi ---- */
    let auto = null; const goTo = p => { if (p.lv > level()) toast('🔒 ' + p.name + ' mở ở cấp ' + p.lv, 'warn'); auto = { x: p.door.x, z: p.door.z }; toast('🧭 Đang đi bộ tới ' + p.name); };
    const teleport = (x, z, ry) => { fade.classList.add('on'); setTimeout(() => { me0.position.set(x, .18, z); me0.rotation.y = ry || 0; yaw = (ry || 0) + Math.PI; camera.position.set(x + Math.sin(yaw) * dist, 4, z + Math.cos(yaw) * dist); auto = null; setTimeout(() => fade.classList.remove('on'), 350); }, 450); };
    function taxi() {
      const body = openPanel('🚕 Taxi', 'Nói với tài xế bạn muốn đi đâu · $5 mỗi chuyến · số dư $' + cash(), 'taxi'); const log = h('div', 'evc-log'); body.append(log); const say = (who, t) => { const m = h('div', 'evc-m ' + who); m.append(h('span', '', t)); log.append(m); if (who === 'npc') speak(t); };
      say('npc', 'Hi there! Where would you like to go?'); const pick = h('div', 'evc-legend'); body.append(pick);
      P.filter(p => p.lv <= level()).sort((a, b) => a.name.localeCompare(b.name)).forEach(p => { const b = h('button', '', p.ic + ' ' + p.name); b.type = 'button'; b.onclick = () => choose(p); pick.append(b); });
      function choose(p) { pick.remove(); if (cash() < 5) { say('npc', 'Sorry, the fare is five dollars. Maybe you can walk?'); return; } const good = 'To the ' + p.name.split(' · ')[0].replace(/\b(\w)(\w*)/g, (m, a, b2) => a + b2.toLowerCase()) + ', please.'; const opts = shuffle([[good, 1], ['I go ' + p.name.toLowerCase() + '.', 0], ['Please you drive ' + p.name.toLowerCase() + '.', 0]]); const r = h('div', 'evc-opts'); body.append(html('p', 'evc-note', 'Chọn câu nói đúng với tài xế:'), r);
        opts.forEach(([t, ok]) => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { if (!ok) { b.classList.add('bad'); toast('Mẫu câu: “To the …, please.”', 'warn'); return; } r.remove(); say('me', t); speak(t); setTimeout(() => { say('npc', 'No problem. Fasten your seat belt! … Here we are. That\'s five dollars.'); C().spent += 5; ev('taxi'); save(); paintHud(); setTimeout(() => { closePanel(); teleport(p.door.x, p.door.z + p.face * 2.4, p.face > 0 ? Math.PI : 0); toast('🚕 Đã tới ' + p.name + ' · −$5'); }, 1600); }, 600); }; r.append(b); }); }
    }
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    /* ---- săn từ ---- */
    const hunt = { on: false, list: [], found: new Set(), end: 0 }; const huntBox = h('div', 'evc-hunt'); huntBox.hidden = true; hud.append(huntBox);
    const huntStart = () => { if (hunt.on) return; const pool = ['bench', 'tree', 'street lamp', 'bus stop', 'mailbox', 'fountain', 'traffic light', 'trash can', 'flower', 'fire hydrant', 'umbrella', 'statue', 'bicycle', 'phone booth', 'newsstand', 'parking meter', 'taxi', 'bird', 'crosswalk', 'car', 'house'].sort(() => Math.random() - .5); hunt.list = pool.slice(0, 6); hunt.found = new Set(); hunt.on = true; hunt.end = Date.now() + 150000; huntPaint(); toast('🔍 Săn từ: tìm và chạm 6 đồ vật trong 2 phút 30 giây!'); };
    const huntPaint = () => { huntBox.hidden = !hunt.on; if (!hunt.on) return; const s = Math.max(0, Math.round((hunt.end - Date.now()) / 1000)); huntBox.innerHTML = '<h4>🔍 Săn từ · ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '</h4>' + hunt.list.map(w => '<span class="' + (hunt.found.has(w) ? 'ok' : '') + '">' + (hunt.found.has(w) ? '✓ ' : '') + esc(w) + '</span>').join(''); };
    const huntHit = w => { if (!hunt.list.includes(w) || hunt.found.has(w)) return; hunt.found.add(w); C().bonus += 2; huntPaint(); if (hunt.found.size === hunt.list.length) { hunt.on = false; const t = Math.round((150000 - (hunt.end - Date.now())) / 1000); C().hunt.runs++; C().hunt.best = C().hunt.best ? Math.min(C().hunt.best, t) : t; C().bonus += 10; award('city', 'hunt-' + Date.now(), { xp: 25, type: 'city', ok: true }); ev('hunt'); toast('🏆 Hoàn thành Săn từ trong ' + t + ' giây! +$22'); huntPaint(); paintHud(); } };

    /* ---- vào địa điểm ---- */
    function enter(p) {
      if (p.lv > level()) { toast('🔒 ' + p.name + ' mở khi bạn đạt cấp ' + p.lv + ' (hiện cấp ' + level() + '). Học thêm để mở khu này!', 'warn'); return; }
      C().visited[p.id] = (C().visited[p.id] || 0) + 1; ev('visit:' + p.id); if (p.cx != null) ev('outer'); C().spawn = { x: p.door.x, z: p.door.z + p.face * 1.2, ry: p.face > 0 ? 0 : Math.PI }; save();
      const a = p.act; if (a.fn || a.npcRole || a.ai) C().spawn = null;
      if (a.fn === 'shop') return shop(); if (a.fn === 'home') return home(); if (a.fn === 'wordlab') { const body = openPanel('🧪 WORD LAB', 'Thẻ từ kiểu kính · 5 cách học', 'lab'); if (EV.wordLab) EV.wordLab(body, {}); return; }
      if (a.npcRole === 'police') return talkTo(null, PEOPLE.find(x => x.id === 'officer'));
      if (a.ai) return talkTo(null, a.ai);
      const host = EV.main; const back = () => { const b = host.querySelector('button'); if (b && /←/.test(b.textContent)) { b.textContent = '← English City'; b.onclick = () => EV.go('city'); } };
      if (a.view) { EV.go(a.view); return; }
      if (EV.world) { try { EV.world.dispose(); } catch (_) {} EV.world = null; }
      if (a.life) { const sc = EV.LIFE && EV.LIFE.scenes.find(s => s.id === a.life); if (sc) { EV.lifeScene(host, sc); back(); return; } }
      if (a.sc) { const sc = D.SCENARIOS.find(s => s.id === a.sc); if (sc && EV.speakRoom) { EV.speakRoom(host, sc); back(); return; } }
      EV.go('city');
    }

    /* ---- tương tác gần nhất ---- */
    let near = null; const tmpV = new T.Vector3();
    function nearest() { const p = me0.position; let best = null, bd = 9; P.forEach(x => { if (Math.abs(p.x - x.door.x) > 4 || Math.abs(p.z - x.door.z) > 4) return; const d = Math.hypot(p.x - x.door.x, p.z - x.door.z); if (d < 2.4 && d < bd) { bd = d; best = { kind: 'place', x }; } }); npcs.forEach(n => { const d = n.g.position.distanceTo(p); if (d < 2.6 && d < bd) { bd = d; best = { kind: 'npc', n }; } }); if (nm.visible) { const d = vendorG.getWorldPosition(tmpV).distanceTo(p); if (d < 2.8 && d < bd) { bd = d; best = { kind: 'vendor' }; } } others.forEach(o => { const d = o.g.position.distanceTo(p); if (d < 3 && d < bd) { bd = d; best = { kind: 'player', o }; } }); return best; }
    function interact() { if (!near) return; if (near.kind === 'place') enter(near.x); else if (near.kind === 'npc') talkTo(near.n); else if (near.kind === 'vendor') talkTo(null, VENDOR); else if (near.kind === 'player') mpChat(near.o); }
    prompt.onclick = () => interact();

    /* ---- nhiều người chơi: Supabase Realtime ---- */
    const others = new Map(); let chan = null, lastSend = 0, lastChat = 0; const mpLog = h('div', 'evc-mplog'); mpLog.hidden = true; hud.append(mpLog);
    const mpAdd = (name, text) => { mpLog.hidden = false; const d = h('div'); d.innerHTML = '<b>' + esc(name) + ':</b> ' + esc(text); mpLog.append(d); while (mpLog.children.length > 6) mpLog.firstChild.remove(); clearTimeout(mpLog._t); mpLog._t = setTimeout(() => { mpLog.hidden = true; }, 12000); };
    const bubble = (g, text) => { const old = g.getObjectByName('bubble'); if (old) g.remove(old); const t = tex(512, 128, (x, w, hh) => { x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, w - 8, hh - 8, 30) : x.rect(4, 4, w - 8, hh - 8); x.fill(); x.fillStyle = '#111'; x.font = '600 30px "Be Vietnam Pro",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text.length > 34 ? text.slice(0, 33) + '…' : text, w / 2, hh / 2); }); const s = new T.Sprite(reg(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }))); s.name = 'bubble'; s.scale.set(3.2, .8, 1); s.position.y = 2.7; s.renderOrder = 11; g.add(s); setTimeout(() => { if (s.parent) s.parent.remove(s); }, 6000); };
    const safeLook = l => { const L = AV.def(l && l.sex === 'f' ? 'f' : 'm'); const col = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null; if (l) { ['skin', 'hc', 'tc', 'bc', 'shoe'].forEach(k => { if (col(l[k])) L[k] = l[k]; }); if ([...AV.HAIR_M, ...AV.HAIR_F].some(x => x[0] === l.hs)) L.hs = l.hs; if (AV.TOPS.some(x => x[0] === l.top)) L.top = l.top; if (AV.BOTS.some(x => x[0] === l.bot)) L.bot = l.bot; if (['', 'cap', 'beanie'].includes(l.hat)) L.hat = l.hat; if (['', 'sun', 'glasses'].includes(l.glasses)) L.glasses = l.glasses; } return L; };
    function mpStart() { const s = client(), u = user(); if (!s || !s.channel || !u) return; try {
      chan = s.channel('ev-city-v2', { config: { presence: { key: u.id }, broadcast: { self: false } } });
      chan.on('broadcast', { event: 'pos' }, ({ payload: m }) => { if (!m || m.id === u.id || typeof m.x !== 'number') return; let o = others.get(m.id); const key = JSON.stringify(m.look || {}); if (o && o.key !== key) { scene.remove(o.g); others.delete(m.id); o = null; } if (!o) { const nmx = String(m.name || 'Player').slice(0, 16); const g = human(safeLook(m.look), true); g.add(nameTag('🟢 ' + nmx, '#7bf1a8')); scene.add(g); o = { g, key, tx: m.x, tz: m.z, ry: m.ry, name: nmx, seen: Date.now(), moving: 0 }; others.set(m.id, o); g.position.set(m.x, .18, m.z); } o.tx = Math.max(-EXT, Math.min(EXT, m.x)); o.tz = Math.max(-EXT, Math.min(EXT + 4, m.z)); o.ry = +m.ry || 0; o.moving = m.mv; o.seen = Date.now(); });
      chan.on('broadcast', { event: 'chat' }, ({ payload: m }) => { if (!m || m.id === u.id) return; const o = others.get(m.id); const text = String(m.text || '').slice(0, 140); if (o) bubble(o.g, text); mpAdd(String(m.name || 'Player').slice(0, 16), text); });
      chan.on('presence', { event: 'leave' }, ({ key }) => { const o = others.get(key); if (o) { scene.remove(o.g); others.delete(key); } });
      chan.subscribe(st => { if (st === 'SUBSCRIBED') { chan.track({ name: (c.char.name || 'Player').slice(0, 16), at: Date.now() }); mpSend(true); } });
    } catch (e) { console.warn('[city mp]', e); chan = null; } }
    function mpSend(force) { if (!chan || !user()) return; const now = Date.now(); if (!force && now - lastSend < 180) return; lastSend = now; chan.send({ type: 'broadcast', event: 'pos', payload: { id: user().id, name: (c.char.name || 'Player').slice(0, 16), x: +me0.position.x.toFixed(2), z: +me0.position.z.toFixed(2), ry: +me0.rotation.y.toFixed(2), mv: moving ? 1 : 0, look: c.char.look } }); }
    function mpChat(o) { const body = openPanel('🟢 ' + esc(o ? o.name : 'Người chơi'), 'Nói chuyện bằng tiếng Anh với người chơi thật · tối đa 140 ký tự', 'chat'); const f = h('form', 'evc-in'); const inp = h('input'); inp.placeholder = 'Hello! Nice to meet you…'; inp.maxLength = 140; const s2 = h('button', 'evc-send', 'Gửi'); s2.type = 'submit'; f.append(inp, s2); const sug = h('div', 'evc-sug'); ['Hello! Nice to meet you.', 'Where are you going?', 'Let\'s go to the café together!', 'Have a nice day!'].forEach(t => { const b = h('button', '', t); b.type = 'button'; b.onclick = () => { inp.value = t; f.requestSubmit(); }; sug.append(b); }); body.append(html('p', 'evc-note', chan ? 'Tin nhắn hiện thành bong bóng trên đầu nhân vật của bạn cho mọi người gần đó. Hãy lịch sự nhé.' : 'Đăng nhập để gặp người chơi khác trong thành phố.'), sug, f);
      f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim().slice(0, 140); if (!t || !chan) { if (!chan) toast('Chưa kết nối máy chủ người chơi (cần đăng nhập).', 'warn'); return; } if (Date.now() - lastChat < 2500) { toast('Chậm lại một chút nhé.', 'warn'); return; } lastChat = Date.now(); chan.send({ type: 'broadcast', event: 'chat', payload: { id: user().id, name: (c.char.name || 'Player').slice(0, 16), text: t } }); bubble(me0, t); inp.value = ''; if (/\b(hi|hello|hey|good (morning|afternoon|evening)|nice to meet)/i.test(t) && o) ev('greet'); }; setTimeout(() => inp.focus(), 50); }
    mpStart();

    tb('📱', 'Điện thoại', () => phone()); tb('🧪', 'Word Lab', () => phone('lab')); tb('🚕', 'Taxi', () => taxi()); tb('🔍', 'Săn từ', huntStart); tb('🗺️', 'Bản đồ', () => phone('map')); tb('💬', 'Chat', () => mpChat(null));
    const timeB = tb('🕒', 'Giờ thật', () => { const c2 = C(); c2.time = c2.time === 'real' ? 'day' : c2.time === 'day' ? 'night' : 'real'; timeB.querySelector('span').textContent = { real: 'Giờ thật', day: 'Ban ngày', night: 'Ban đêm' }[c2.time]; save(); dayNight(); }); timeB.querySelector('span').textContent = { real: 'Giờ thật', day: 'Ban ngày', night: 'Ban đêm' }[C().time];
    const fsB = tb('⛶', 'Toàn màn hình', () => { const r = EV.root || wrap; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (r.requestFullscreen) r.requestFullscreen().catch(() => toast('Trình duyệt không cho phép toàn màn hình.', 'warn')); });
    const fsPaint = () => { fsB.querySelector('span').textContent = document.fullscreenElement ? 'Thu nhỏ' : 'Toàn màn hình'; }; document.addEventListener('fullscreenchange', fsPaint);

    /* ---- bản đồ ---- */
    const mctx = mini.getContext('2d');
    function drawMap(g, S2, big) { const span = big ? EXT * 2 + 10 : 90, sc = S2 / span, cx = big ? 0 : me0.position.x, cz = big ? 0 : me0.position.z; const X = x => S2 / 2 + (x - cx) * sc, Z = z => S2 / 2 + (z - cz) * sc; const light = document.documentElement.dataset.theme !== 'dark';
      g.clearRect(0, 0, S2, S2); g.fillStyle = light ? 'rgba(236,240,246,.95)' : 'rgba(10,14,18,.9)'; g.fillRect(0, 0, S2, S2);
      g.fillStyle = light ? '#cfe3f3' : '#16324a'; g.fillRect(0, Z(EXT + 4), S2, S2); g.fillStyle = light ? '#efe2bd' : '#4a4330'; g.fillRect(X(-27), Z(EXT - 22), (EXT + 27) * sc, 26 * sc);
      g.fillStyle = light ? '#c6ccd4' : '#3a3d42'; ROADS.forEach(k => { g.fillRect(X(k - 4), Z(-EXT), 8 * sc, EXT * 2 * sc); g.fillRect(X(-EXT), Z(k - 4), EXT * 2 * sc, 8 * sc); });
      BLOCKS.forEach(bx => BLOCKS.forEach(bz => { const dd = DIST(bx, bz); if (dd === 'green' || (bx === -15 && bz === 15) || (dd === 'res' && (bx + bz) % 60 === 0)) { g.fillStyle = light ? '#b7dbb0' : '#2f5a35'; g.fillRect(X(bx - 10), Z(bz - 10), 20 * sc, 20 * sc); } }));
      P.forEach(p => { g.fillStyle = p.lv > level() ? '#a04848' : p.col; g.fillRect(X(p.x - p.w / 2), Z(p.z - p.d / 2), p.w * sc, p.d * sc); if (big || sc > 1.5) { g.font = (big ? 15 : 13) + 'px "Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.fillText(p.ic, X(p.x), Z(p.z) + 5); } });
      if (big) { g.font = '700 11px "Be Vietnam Pro",Arial'; g.fillStyle = light ? 'rgba(15,23,42,.55)' : 'rgba(255,255,255,.55)'; g.textAlign = 'center'; [[-105, -125, 'OLD TOWN'], [0, -125, 'BUSINESS'], [105, -125, 'STADIUM'], [-105, -30, 'WEST MARKET'], [105, -30, 'UNIVERSITY'], [-105, 125, 'GREEN PARK'], [0, 95, 'MAPLE GARDENS'], [105, 95, 'HARBOUR'], [0, 0, 'DOWNTOWN']].forEach(([x, z, t]) => g.fillText(t, X(x), Z(z))); }
      npcs.forEach(n => { g.fillStyle = '#f5b301'; g.beginPath(); g.arc(X(n.g.position.x), Z(n.g.position.z), big ? 2.5 : 2.5, 0, 6.3); g.fill(); }); others.forEach(o => { g.fillStyle = '#22c55e'; g.beginPath(); g.arc(X(o.g.position.x), Z(o.g.position.z), 3.5, 0, 6.3); g.fill(); });
      g.save(); g.translate(X(me0.position.x), Z(me0.position.z)); g.rotate(-me0.rotation.y + Math.PI); g.fillStyle = '#0ea5e9'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore(); if (auto) { g.strokeStyle = '#0ea5e9'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(me0.position.x), Z(me0.position.z)); g.lineTo(X(auto.x), Z(auto.z)); g.stroke(); g.setLineDash([]); } }
    mini.onclick = () => phone('map');

    /* ---- vòng lặp ---- */
    const resize = () => { const w = wrap.clientWidth || 800, hh = wrap.clientHeight || 500; renderer.setSize(w, hh, false); camera.aspect = w / hh; if (creating && w > 820) camera.setViewOffset(w, hh, -Math.min(220, w * .2), 0, w, hh); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }; const ro = new ResizeObserver(resize); ro.observe(wrap); resize();
    const camPos = new T.Vector3(), look = new T.Vector3(); let moving = false, last = performance.now(), raf = 0, tAcc = 0, hudT = 0, dnT = 0;
    const blocked = (x, z) => { if (Math.abs(x) > EXT - 2 || z < -EXT + 2 || z > EXT + 3) return true; for (const b of colliders) if (x > b.x0 - .35 && x < b.x1 + .35 && z > b.z0 - .35 && z < b.z1 + .35) return true; return false; };
    function dayNight() { const mode = C().time; let hr; if (mode === 'day') hr = 13; else if (mode === 'night') hr = 22; else { const d = new Date(); hr = d.getHours() + d.getMinutes() / 60; }
      const sunUp = Math.sin((hr - 6) / 12 * Math.PI); const nv = Math.max(0, Math.min(1, (.15 - sunUp) / .35)); night.v = nv;
      if (nv > .5) { sun.intensity = .55; sun.color.setHex(0x9db4e0); } else { sun.intensity = Math.max(.25, sunUp) * 2.3; sun.color.setHSL(.09, .5, .6 + Math.max(0, sunUp) * .3); } hemi.intensity = .6 + (1 - nv) * .35;
      skyMat.uniforms.top.value.setRGB(...[.31, .56, .85].map((v, i) => v * (1 - nv) + [.02, .03, .08][i] * nv)); skyMat.uniforms.bot.value.setRGB(...[.86, .91, .96].map((v, i) => v * (1 - nv) + [.08, .09, .16][i] * nv)); if (hr > 16.5 && hr < 19 && mode === 'real') skyMat.uniforms.bot.value.lerp(new T.Color(0xff9a5a), .45);
      scene.fog.color.copy(skyMat.uniforms.bot.value); stars.material.opacity = nv; renderer.toneMappingExposure = 1.05 - nv * .2;
      winMats.forEach(m => { m.emissiveIntensity = .1 + nv * 1.1; }); lampMats.forEach(m => { m.emissiveIntensity = .2 + nv * 2.2; }); signMats.forEach(m => { m.emissiveIntensity = .3 + nv * .9; });
      nm.visible = hr >= 18 || hr < 4; clock.innerHTML = '🕒 <b>' + String(Math.floor(hr)).padStart(2, '0') + ':' + String(Math.floor((hr % 1) * 60)).padStart(2, '0') + '</b> ' + (nv > .5 ? '· ban đêm' + (nm.visible ? ' · chợ đêm mở' : '') : '· ban ngày'); }
    dayNight();
    const zone = () => { const p = me0.position; const bx = Math.round((p.x + 15) / 30) * 30 - 15, bz = Math.round((p.z + 15) / 30) * 30 - 15; const rx = ROADS.find(k => Math.abs(p.x - k) < 4), rz = ROADS.find(k => Math.abs(p.z - k) < 4); let st = rz != null ? STREET.z[rz] : rx != null ? STREET.x[rx] : (p.x > -25 && p.x < -5 && p.z > 5 && p.z < 25) ? 'Central Park' : p.z > EXT - 25 && p.x > -30 ? 'Sunset Beach' : ''; if (!st) { const nb = P.reduce((a, b) => Math.hypot(p.x - b.x, p.z - b.z) < Math.hypot(p.x - a.x, p.z - a.z) ? b : a); st = 'near ' + nb.name; } loc.innerHTML = '📍 <b>' + esc(st) + '</b><small>' + DNAME[DIST(Math.max(-135, Math.min(135, bx)), Math.max(-135, Math.min(135, bz)))] + '</small>'; };
    function frame(now) {
      if (!cv.isConnected) { cleanup(); return; } raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; tAcc += dt;
      let ix = 0, iz = 0; if (!panelOpen() && !creating) { if (keys.w || keys.arrowup) iz += 1; if (keys.s || keys.arrowdown) iz -= 1; if (keys.a || keys.arrowleft) ix -= 1; if (keys.d || keys.arrowright) ix += 1; if (jv.x || jv.y) { ix += jv.x; iz -= jv.y; } }
      if (ix || iz) auto = null; let dirX = 0, dirZ = 0; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      if (ix || iz) { dirX = fx * iz + rx * ix; dirZ = fz * iz + rz * ix; } else if (auto && !creating) { dirX = auto.x - me0.position.x; dirZ = auto.z - me0.position.z; if (Math.hypot(dirX, dirZ) < .6) { auto = null; dirX = dirZ = 0; } }
      const l = Math.hypot(dirX, dirZ); const sp = (keys.shift || run || (Math.hypot(jv.x, jv.y) > .92) ? 6.4 : 3.4) * (auto ? 1.8 : 1); moving = l > .01;
      if (moving) { dirX /= l; dirZ /= l; const nx = me0.position.x + dirX * sp * dt, nz = me0.position.z + dirZ * sp * dt; if (!blocked(nx, me0.position.z)) me0.position.x = nx; else if (auto) { if (!blocked(me0.position.x, me0.position.z + (auto.z > me0.position.z ? 1 : -1) * sp * dt)) me0.position.z += (auto.z > me0.position.z ? 1 : -1) * sp * dt; } if (!blocked(me0.position.x, nz)) me0.position.z = nz; else if (auto) { if (!blocked(me0.position.x + (auto.x > me0.position.x ? 1 : -1) * sp * dt, me0.position.z)) me0.position.x += (auto.x > me0.position.x ? 1 : -1) * sp * dt; } const tr = Math.atan2(dirX, dirZ); let d = tr - me0.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me0.rotation.y += d * Math.min(1, dt * 12); }
      animate(me0, moving ? sp : 0, dt);
      const tx = me0.position.x, tz = me0.position.z;
      if (creating) { if (!drag) prevA += dt * .25; camPos.set(tx + Math.sin(me0.rotation.y + prevA) * 2.7, 1.3, tz + Math.cos(me0.rotation.y + prevA) * 2.7); camera.position.lerp(camPos, Math.min(1, dt * 5)); look.set(tx, .95, tz); camera.lookAt(look); }
      else { if (moving && !drag && (ix || iz || auto)) { let d = (me0.rotation.y + Math.PI) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (iz > 0 || auto) yaw += d * Math.min(1, dt * 1.6); }
        camPos.set(tx + Math.sin(yaw) * Math.cos(pitch) * dist, 1.6 + Math.sin(pitch) * dist, tz + Math.cos(yaw) * Math.cos(pitch) * dist); { const vx = camPos.x - tx, vz = camPos.z - tz; for (let k = .12; k <= 1.001; k += .08) { const qx = tx + vx * k, qz = tz + vz * k; if (colliders.some(b => b.t && qx > b.x0 - .3 && qx < b.x1 + .3 && qz > b.z0 - .3 && qz < b.z1 + .3)) { const kk = Math.max(.12, k - .1); camPos.x = tx + vx * kk; camPos.z = tz + vz * kk; camPos.y = Math.max(camPos.y, 1.6 + (1 - kk) * 1.2); break; } } }
        camera.position.lerp(camPos, Math.min(1, dt * 8)); look.set(tx, 1.5, tz); camera.lookAt(look); }
      sun.position.set(tx + 40, 60, tz + 25); sun.target.position.set(tx, 0, tz); sky.position.set(tx, 0, tz);
      const far2 = LQ ? 55 * 55 : 85 * 85;
      npcs.forEach(n => { const dx0 = n.g.position.x - tx, dz0 = n.g.position.z - tz; n.g.visible = dx0 * dx0 + dz0 * dz0 < far2; if (n.talk) { animate(n.g, 0, dt); return; } const [wx, wz] = n.r[n.k]; const dx = wx - n.g.position.x, dz = wz - n.g.position.z, d = Math.hypot(dx, dz); if (d < .3) { n.k = (n.k + 1) % n.r.length; return; } const blockedByMe = me0.position.distanceTo(n.g.position) < 1.1; const s = blockedByMe ? 0 : n.speed; n.g.position.x += dx / d * s * dt; n.g.position.z += dz / d * s * dt; if (!n.g.visible) return; const tr = Math.atan2(dx, dz); let dd = tr - n.g.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); n.g.rotation.y += dd * Math.min(1, dt * 6); animate(n.g, s, dt); });
      crowd.forEach((g, i) => { g.userData.arms[i % 2].rotation.x = Math.sin(tAcc * 1.2 + i) * .15; });
      cars.forEach(c2 => { let want = c2.sp; const px = c2.ax === 'x' ? c2.t : c2.line + c2.dir * 2.1, pz = c2.ax === 'x' ? c2.line + c2.dir * 2.1 : c2.t; const mx = tx - px, mz = tz - pz; const along = c2.ax === 'x' ? mx * c2.dir : mz * c2.dir, side = c2.ax === 'x' ? Math.abs(mz) : Math.abs(mx); if (along > 0 && along < 9 && side < 2.2) want = 0; cars.forEach(o => { if (o === c2 || o.ax !== c2.ax || o.line !== c2.line || o.dir !== c2.dir) return; const gap = (o.t - c2.t) * c2.dir; if (gap > 0 && gap < 8) want = Math.min(want, o.v * .8); }); c2.v += (want - c2.v) * Math.min(1, dt * 2.5); c2.t += c2.v * c2.dir * dt; if (c2.t > EXT + 6) c2.t = -EXT - 6; if (c2.t < -EXT - 6) c2.t = EXT + 6; if (c2.ax === 'x') { c2.g.position.set(c2.t, .18, c2.line + c2.dir * 2.1); c2.g.rotation.y = c2.dir > 0 ? 0 : Math.PI; } else { c2.g.position.set(c2.line + c2.dir * 2.1, .18, c2.t); c2.g.rotation.y = c2.dir > 0 ? -Math.PI / 2 : Math.PI / 2; } const ex = c2.g.position.x - tx, ez = c2.g.position.z - tz; c2.g.visible = ex * ex + ez * ez < far2 * 1.4; });
      const ph = Math.floor(tAcc / 4) % 3; TL.forEach((g, i) => g.userData.ls.forEach((m, k) => { m.emissiveIntensity = k === ((ph + (i % 2)) % 3) ? 2.2 : 0; }));
      others.forEach((o, id) => { const dx = o.tx - o.g.position.x, dz = o.tz - o.g.position.z; o.g.position.x += dx * Math.min(1, dt * 8); o.g.position.z += dz * Math.min(1, dt * 8); o.g.rotation.y = o.ry; animate(o.g, o.moving ? 3 : 0, dt); if (Date.now() - o.seen > 20000) { scene.remove(o.g); others.delete(id); } });
      birds.forEach((b, i) => { const d = b.position.distanceTo(me0.position); if (d < 2.2 && !b.userData.fly) b.userData.fly = 1; if (b.userData.fly) { b.position.y += dt * 3; b.position.x += dt * (i % 2 ? 2 : -2); if (b.position.y > 18) { b.userData.fly = 0; b.position.set(-12 + Math.random() * 6, .22, 11 + Math.random() * 3); } } else b.rotation.y = Math.sin(tAcc * 2 + i) * .8; });
      boats.forEach((b, i) => { b.position.y = .1 + Math.sin(tAcc * 1.3 + i) * .12; b.rotation.z = Math.sin(tAcc * 1.1 + i) * .05; b.position.x += dt * .6 * (i % 2 ? 1 : -1); if (b.position.x > 160) b.position.x = 20; if (b.position.x < 20) b.position.x = 160; });
      jet.scale.y = 1 + Math.sin(tAcc * 6) * .08; water.rotation.y += dt * .2;
      if (moving) mpSend(false); else if (now - lastSend > 3000) mpSend(true);
      near = creating ? null : nearest(); if (near && !panelOpen()) { prompt.hidden = false; const lab = near.kind === 'place' ? (near.x.lv > level() ? '🔒 ' + near.x.name + ' · cấp ' + near.x.lv : near.x.ic + ' Vào ' + near.x.name) : near.kind === 'npc' ? '💬 Nói chuyện với ' + near.n.p.name : near.kind === 'vendor' ? '🍜 Mua đồ ăn ở chợ đêm' : '🟢 Chào ' + near.o.name; prompt.innerHTML = '<kbd>' + (touch() ? 'Chạm' : 'E') + '</kbd> ' + esc(lab); } else prompt.hidden = true;
      if ((tAcc * 4 | 0) !== ((tAcc - dt) * 4 | 0)) P.forEach(p => { if (Math.abs(p.x - tx) < 60 && Math.abs(p.z - tz) < 60) p._ring.material.opacity = .35 + Math.sin(tAcc * 3) * .2; });
      hudT += dt; if (hudT > .25) { hudT = 0; drawMap(mctx, 180, false); zone(); if (hunt.on) { huntPaint(); if (Date.now() > hunt.end) { hunt.on = false; toast('⏰ Hết giờ Săn từ. Tìm được ' + hunt.found.size + '/' + hunt.list.length + '.', 'warn'); huntPaint(); } } }
      dnT += dt; if (dnT > 30) { dnT = 0; dayNight(); paintHud(); }
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame); EV._cityDbg = { me0, camera, scene, renderer };
    function cleanup() { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('fullscreenchange', fsPaint); if (chan) { try { chan.untrack(); client().removeChannel(chan); } catch (_) {} chan = null; } EV._cityHud = null; }
    EV.world = { dispose() { cleanup(); own.forEach(o => { try { o.dispose && o.dispose(); } catch (_) {} }); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {} } };
    if (!c.char.made) setTimeout(() => creator(true), 120); else setTimeout(() => cv.focus({ preventScroll: true }), 60);
  }
})();
