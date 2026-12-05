/* Englishverse v87 — Khu vườn học tập trong Tổng quan: cây lớn dần theo XP, thời gian học, bài học, nhiệm vụ và thành tích. Hoa mọc theo số ngày học, bụi cây theo thành tích. */
(function () {
  'use strict';
  const EV = window.EV; if (!EV || !EV.views || !EV.views.home) return; const { h, html, toast } = EV; const S = () => EV.S(); const D = EV.D;
  const STAGES = [[0, 'Hạt giống', '🌰'], [30, 'Nảy mầm', '🌱'], [100, 'Cây non', '🌿'], [250, 'Cây nhỏ', '🪴'], [500, 'Cây xanh', '🌳'], [900, 'Cây lớn', '🌳'], [1500, 'Ra hoa', '🌸'], [2500, 'Kết trái', '🍊'], [4000, 'Cổ thụ', '🌲']];
  const sumObj = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  function stats() {
    const s = S(); const time = s.time || {}; const mins = Math.round(Object.values(time).reduce((a, d) => a + sumObj(d), 0) / 60);
    const days = Object.keys(time).filter(k => sumObj(time[k]) >= 60).sort(); const todayK = EV.today(); const todayMin = Math.round(sumObj(time[todayK]) / 60);
    const lessons = Object.keys(s.lessons || {}).length, ach = Object.keys(s.ach || {}).filter(k => s.ach[k]).length;
    const qDone = Object.keys((s.quests || {}).done || {}).length; const life = Object.keys(((s.life || {}).done) || {}).length;
    const pts = (s.xp || 0) + mins * 3 + lessons * 20 + ach * 40 + life * 15;
    let st = 0; STAGES.forEach((x, i) => { if (pts >= x[0]) st = i; });
    return { s, mins, days, todayMin, lessons, ach, qDone, pts, st, life, streak: (s.streak || {}).cur || 0 };
  }
  EV.gardenStats = stats;
  /* số ngẫu nhiên có hạt giống để vườn giữ nguyên hình dạng giữa các lần mở */
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function tree(st, frac, thirsty) {
    const r = rng(7919); const depth = Math.min(8, 1 + st); const base = 22 + st * 11 + frac * 10; let br = '', lv = '', fl = '', fr = '';
    const leafC = thirsty ? ['#6b8f4e', '#7e9a55', '#5d7c45'] : ['#3ddc84', '#2fbf71', '#7bf1a8', '#22a861'];
    const grow = (x, y, ang, len, w, d) => {
      const x2 = x + Math.cos(ang) * len, y2 = y - Math.sin(ang) * len;
      br += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + ((x + x2) / 2 + (r() - .5) * len * .25).toFixed(1) + ' ' + ((y + y2) / 2).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke-width="' + w.toFixed(1) + '"/>';
      if (d >= depth || len < 6) { const n = st < 2 ? 2 : 4; for (let k = 0; k < n; k++) { const lx = x2 + (r() - .5) * 26, ly = y2 + (r() - .5) * 20; lv += '<ellipse cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" rx="' + (7 + st * .9).toFixed(1) + '" ry="' + (4.5 + st * .5).toFixed(1) + '" transform="rotate(' + Math.round(r() * 180) + ' ' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')" fill="' + leafC[k % leafC.length] + '"/>'; }
        if (st >= 6 && r() < .55) fl += '<g class="evg-bl" transform="translate(' + (x2 + (r() - .5) * 14).toFixed(1) + ' ' + (y2 + (r() - .5) * 14).toFixed(1) + ')"><circle r="5.5" fill="#ffb3d1"/><circle r="2.2" fill="#ffe27a"/></g>';
        if (st >= 7 && r() < .35) fr += '<circle cx="' + (x2 + (r() - .5) * 16).toFixed(1) + '" cy="' + (y2 + 8).toFixed(1) + '" r="6.5" fill="#ff9f2e" stroke="#c96a00" stroke-width="1"/>';
        return; }
      const spread = .38 + r() * .22; const kids = d < 2 ? 2 : (r() < .3 ? 3 : 2);
      for (let k = 0; k < kids; k++) { const a = ang + (kids === 2 ? (k ? -spread : spread) : (k - 1) * spread) + (r() - .5) * .2; grow(x2, y2, a, len * (.7 + r() * .12), w * .68, d + 1); }
    };
    if (st === 0) return '<g class="evg-tree"><ellipse cx="500" cy="352" rx="14" ry="9" fill="#8a5a2b"/><path d="M500 345 q4 -8 0 -12" stroke="#7bf1a8" stroke-width="2" fill="none" opacity="' + (frac > .3 ? 1 : 0) + '"/></g>';
    grow(500, 356, Math.PI / 2, base, 3 + st * 2.2, 1);
    return '<g class="evg-tree"><g class="evg-br" fill="none" stroke="#6b4423" stroke-linecap="round">' + br + '</g><g class="evg-lv">' + lv + '</g>' + fl + fr + '</g>';
  }
  function garden(g) {
    const r = rng(1234); const sky = '<defs><linearGradient id="evgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a10"/><stop offset=".7" stop-color="#0b1a1f"/><stop offset="1" stop-color="#10261f"/></linearGradient><radialGradient id="evgGlow" cx=".5" cy=".85" r=".55"><stop offset="0" stop-color="#3ddc84" stop-opacity=".22"/><stop offset="1" stop-color="#3ddc84" stop-opacity="0"/></radialGradient><linearGradient id="evgGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173a24"/><stop offset="1" stop-color="#07130b"/></linearGradient></defs>';
    let stars = ''; for (let i = 0; i < 110; i++) stars += '<circle class="evg-star" cx="' + Math.round(r() * 3000 - 1000) + '" cy="' + Math.round(r() * 200) + '" r="' + (r() * 1.4 + .3).toFixed(1) + '" style="animation-delay:' + (r() * 4).toFixed(1) + 's"/>';
    const thirsty = g.todayMin < 1 && g.days.length > 0; const frac = g.st < STAGES.length - 1 ? (g.pts - STAGES[g.st][0]) / (STAGES[g.st + 1][0] - STAGES[g.st][0]) : 1;
    let flowers = ''; const cols = ['#ff6fa5', '#ffd166', '#a78bfa', '#5ad1ff', '#ff8a5b', '#ffffff']; const nF = Math.min(48, g.days.length);
    for (let i = 0; i < nF; i++) { const side = i % 2 ? 1 : -1; const x = 500 + side * (90 + (i >> 1) * 17 + r() * 10); if (x < 20 || x > 980) continue; const y = 362 + r() * 34; const c = cols[i % cols.length]; const hgt = 14 + r() * 14; flowers += '<g class="evg-fl" style="animation-delay:' + (r() * 3).toFixed(1) + 's;transform-origin:' + x.toFixed(0) + 'px ' + y.toFixed(0) + 'px"><path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' v-' + hgt.toFixed(1) + '" stroke="#3a8f55" stroke-width="2"/><circle cx="' + x.toFixed(1) + '" cy="' + (y - hgt).toFixed(1) + '" r="5" fill="' + c + '"/><circle cx="' + x.toFixed(1) + '" cy="' + (y - hgt).toFixed(1) + '" r="2" fill="#fff6c2"/></g>'; }
    let bushes = ''; for (let i = 0; i < Math.min(10, g.ach); i++) { const x = i % 2 ? 140 + i * 20 : 860 - i * 20, y = 352; bushes += '<g><circle cx="' + x + '" cy="' + y + '" r="18" fill="#1f7a45"/><circle cx="' + (x + 14) + '" cy="' + (y + 4) + '" r="14" fill="#25915a"/><circle cx="' + (x - 12) + '" cy="' + (y + 5) + '" r="12" fill="#2aa868"/></g>'; }
    const pond = g.lessons >= 5 ? '<ellipse cx="790" cy="388" rx="80" ry="16" fill="#0e3a4f" stroke="#2bb3d9" stroke-opacity=".45"/><ellipse class="evg-rip" cx="790" cy="388" rx="20" ry="4" fill="none" stroke="#7fdfff" stroke-opacity=".6"/>' : '';
    const bf = g.qDone ? Array.from({ length: Math.min(5, g.qDone) }, (_, i) => '<g class="evg-bf" style="animation-delay:' + (i * 1.3) + 's"><text x="' + (380 + i * 60) + '" y="' + (200 + (i % 2) * 40) + '" font-size="20">🦋</text></g>').join('') : '';
    const ff = Array.from({ length: Math.min(24, 4 + g.streak * 2) }, () => '<circle class="evg-ff" cx="' + Math.round(80 + r() * 840) + '" cy="' + Math.round(200 + r() * 140) + '" r="2" style="animation-delay:' + (r() * 5).toFixed(1) + 's"/>').join('');
    const rain = g.todayMin >= 1 ? '' : '';
    return '<svg class="evg-svg' + (thirsty ? ' thirsty' : '') + '" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Khu vườn học tập: giai đoạn ' + STAGES[g.st][1] + ', ' + nF + ' bông hoa">' + sky + '<rect x="-1200" y="-200" width="3400" height="620" fill="url(#evgSky)"/>' + stars + '<circle cx="860" cy="70" r="26" fill="#f2f0d8" opacity=".85"/><circle cx="872" cy="62" r="24" fill="#08121a"/><rect width="1000" height="420" fill="url(#evgGlow)"/><path d="M-1200 356 Q-600 340 0 360 Q250 335 500 352 T1000 350 Q1600 340 2200 356 V420 H-1200Z" fill="url(#evgGround)"/>' + pond + bushes + tree(g.st, frac, thirsty) + flowers + bf + ff + rain + '</svg>';
  }
  function card() {
    const g = stats(); const s = g.s; s.garden = s.garden || { st: 0 }; const up = g.st > s.garden.st; s.garden.st = g.st; EV.save();
    const next = STAGES[g.st + 1]; const need = next ? next[0] - g.pts : 0; const pct = next ? Math.round((g.pts - STAGES[g.st][0]) / (next[0] - STAGES[g.st][0]) * 100) : 100;
    const c = h('section', 'evg-card' + (up ? ' up' : '')); c.setAttribute('aria-label', 'Khu vườn học tập');
    c.innerHTML = '<div class="evg-head"><div><small>KHU VƯỜN HỌC TẬP</small><h3>' + STAGES[g.st][2] + ' ' + STAGES[g.st][1] + ' <em>· giai đoạn ' + (g.st + 1) + '/' + STAGES.length + '</em></h3></div><div class="evg-pts"><b>' + g.pts + '</b><small>điểm sinh trưởng</small></div></div>' +
      '<div class="evg-scene">' + garden(g) + '</div>' +
      '<div class="evg-prog"><span><s style="width:' + pct + '%"></s></span><small>' + (next ? 'Còn <b>' + need + '</b> điểm để lên “' + next[1] + '”' : 'Cây đã thành cổ thụ. Tuyệt vời!') + '</small></div>' +
      '<div class="evg-facts">' + [['⏱️', g.mins + ' phút học', '+3/phút'], ['⭐', (s.xp || 0) + ' XP', '+1/XP'], ['🎓', g.lessons + ' bài học', '+20/bài'], ['🏆', g.ach + ' thành tích', '+40 & bụi cây'], ['🌸', g.days.length + ' ngày học', '+1 bông hoa/ngày'], ['🦋', g.qDone + ' nhiệm vụ hôm nay', 'bướm bay'], ['🏙️', g.life + ' cảnh Thực Anh', '+15/cảnh'], ['🐟', g.lessons >= 5 ? 'Đã có hồ nước' : 'Hồ nước: 5 bài học', '']].map(([i, t, k]) => '<div><i>' + i + '</i><b>' + t + '</b><small>' + k + '</small></div>').join('') + '</div>' +
      (g.todayMin < 1 && g.days.length ? '<p class="evg-warn">💧 Hôm nay vườn chưa được “tưới”. Học ít nhất 1 phút để cây tươi lại.</p>' : '');
    if (up) setTimeout(() => toast('🌱 Khu vườn lớn lên: ' + STAGES[g.st][1] + '!'), 400);
    return c;
  }
  const orig = EV.views.home.render;
  EV.views.home.render = function (host) { orig.call(this, host); [...host.children].forEach(x => { if (x.classList && x.classList.contains('ev-tiles')) x.remove(); }); try { const c = card(); const head = host.querySelector('.ev-phead, .ev-head, header, h2'); const anchor = head && head.parentNode === host ? head.nextSibling : host.firstChild ? host.firstChild.nextSibling : null; host.insertBefore(c, anchor); } catch (e) { console.warn('[garden]', e); } };
})();
