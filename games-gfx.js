/* رسوميات متعدد الألعاب: 15 عالماً، خامات بخط كرتوني، شخصيات تجري، و30 سيارة */
window.Gfx = (function () {
  'use strict';
  const INK = '#1b1233', TAU = Math.PI * 2;
  const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // ---------- أدوات ----------
  const el = (c, x, y, rx, ry, f, a) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, TAU); c.fillStyle = f; c.fill(); };
  const ink = (c, lw) => { c.lineWidth = lw || 2.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); };
  const disc = (c, x, y, r, f, lw) => { el(c, x, y, r, r, f); if (lw !== 0) ink(c, lw); };
  const rr = (c, x, y, w, h, r, f, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (lw !== 0) ink(c, lw); };
  const poly = (c, pts, f, lw) => { c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (lw !== 0) ink(c, lw); };
  const line = (c, pts, w, col) => { c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };

  // ---------- عناصر الديكور ----------
  const DECO = {
    tree(c, x, y, s, col) { el(c, x + 5, y + 3, 18 * s, 7 * s, 'rgba(10,5,30,.28)'); rr(c, x - 4 * s, y - 14 * s, 8 * s, 17 * s, 3, '#8a5636', 2); [[0, -26, 17], [-12, -18, 12], [12, -19, 12], [0, -38, 12]].forEach(([a, b, r]) => disc(c, x + a * s, y + b * s, r * s, col, 2)); [[-4, -32], [8, -23], [-12, -20]].forEach(([a, b]) => el(c, x + a * s, y + b * s, 6 * s, 4 * s, shade(col, .28))); },
    pine(c, x, y, s) { el(c, x + 5, y + 3, 16 * s, 6 * s, 'rgba(10,5,30,.25)'); rr(c, x - 3 * s, y - 8 * s, 6 * s, 11 * s, 2, '#8a5636', 2); [[0, 18], [-12, 15], [-23, 11]].forEach(([dy, w]) => { poly(c, [[x - w * s, y + (dy - 6) * s], [x, y + (dy - 28) * s], [x + w * s, y + (dy - 6) * s]], '#2f8f6a', 2); line(c, [[x - w * .45 * s, y + (dy - 17) * s], [x, y + (dy - 27) * s], [x + w * .45 * s, y + (dy - 17) * s]], 4 * s, '#fff'); }); },
    cactus(c, x, y, s) { el(c, x + 6, y + 3, 14 * s, 5 * s, 'rgba(10,5,30,.25)'); const P = [[[x, y], [x, y - 34 * s]], [[x - 13 * s, y - 26 * s], [x - 13 * s, y - 14 * s], [x, y - 12 * s]], [[x + 12 * s, y - 30 * s], [x + 12 * s, y - 20 * s], [x, y - 18 * s]]]; P.forEach((p, k) => line(c, p, (k ? 7 : 10) * s + 4, INK)); P.forEach((p, k) => line(c, p, (k ? 7 : 10) * s, '#3fa862')); disc(c, x, y - 39 * s, 3.5 * s, '#ff6f91', 1.5); },
    palm(c, x, y, s) { el(c, x + 8, y + 3, 18 * s, 6 * s, 'rgba(10,5,30,.25)'); line(c, [[x, y], [x + 6 * s, y - 40 * s]], 8 * s + 4, INK); line(c, [[x, y], [x + 6 * s, y - 40 * s]], 8 * s, '#a8703c'); for (let k = 0; k < 6; k++) { const a = k * 1.05; c.beginPath(); c.ellipse(x + 6 * s + Math.cos(a) * 15 * s, y - 42 * s + Math.sin(a) * 9 * s, 17 * s, 5.5 * s, a * .6, 0, TAU); c.fillStyle = k % 2 ? '#2f9e55' : '#46c36c'; c.fill(); ink(c, 1.8); } disc(c, x + 6 * s, y - 41 * s, 4 * s, '#8a5636', 1.5); },
    building(c, x, y, s, col) { rr(c, x - 17 * s, y - 46 * s, 34 * s, 48 * s, 4, col, 2); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) rr(c, x + (i * 14 - 11) * s, y + (j * 10 - 40) * s, 8 * s, 6 * s, 1.5, (i + j) % 3 ? '#ffe58a' : '#7fd4ff', 1.2); },
    lamp(c, x, y, s) { el(c, x, y - 36 * s, 24 * s, 24 * s, 'rgba(255,230,140,.2)'); line(c, [[x, y], [x, y - 34 * s]], 6, INK); line(c, [[x, y], [x, y - 34 * s]], 2.5, '#8f8aa6'); disc(c, x, y - 38 * s, 7 * s, '#ffe58a', 2); },
    rock(c, x, y, s, col) { el(c, x + 5, y + 4, 15 * s, 7 * s, 'rgba(10,5,30,.25)'); poly(c, [[x - 15 * s, y], [x - 9 * s, y - 15 * s], [x + 3 * s, y - 19 * s], [x + 14 * s, y - 8 * s], [x + 12 * s, y + 3 * s], [x - 8 * s, y + 5 * s]], col || '#9a94b8'); el(c, x - 3 * s, y - 11 * s, 6 * s, 3 * s, 'rgba(255,255,255,.35)'); },
    lollipop(c, x, y, s, col) { line(c, [[x, y], [x, y - 26 * s]], 6, INK); line(c, [[x, y], [x, y - 26 * s]], 2.5, '#fff'); disc(c, x, y - 36 * s, 13 * s, col, 2); c.beginPath(); c.arc(x, y - 36 * s, 7 * s, 0, 4.6); c.lineWidth = 3 * s; c.strokeStyle = '#fff'; c.stroke(); },
    planet(c, x, y, s, col) { disc(c, x, y - 18 * s, 12 * s, col, 2); c.beginPath(); c.ellipse(x, y - 18 * s, 21 * s, 6 * s, -.35, 0, TAU); c.lineWidth = 3; c.strokeStyle = '#ffd23f'; c.stroke(); },
    flag(c, x, y, s, col) { line(c, [[x, y], [x, y - 34 * s]], 5, INK); poly(c, [[x, y - 34 * s], [x + 22 * s, y - 27 * s], [x, y - 20 * s]], col, 2); },
    tomb(c, x, y, s) { el(c, x + 4, y + 2, 13 * s, 5 * s, 'rgba(10,5,30,.35)'); c.beginPath(); c.moveTo(x - 11 * s, y); c.lineTo(x - 11 * s, y - 18 * s); c.arc(x, y - 18 * s, 11 * s, Math.PI, 0); c.lineTo(x + 11 * s, y); c.closePath(); c.fillStyle = '#a7a2c0'; c.fill(); ink(c, 2); line(c, [[x, y - 24 * s], [x, y - 10 * s]], 2.5, '#5d5878'); line(c, [[x - 6 * s, y - 19 * s], [x + 6 * s, y - 19 * s]], 2.5, '#5d5878'); },
    gear(c, x, y, s, col) { const y0 = y - 14 * s; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; disc(c, x + Math.cos(a) * 14 * s, y0 + Math.sin(a) * 14 * s, 4 * s, col, 1.5); } disc(c, x, y0, 13 * s, col, 2); disc(c, x, y0, 5 * s, INK, 0); },
    pumpkin(c, x, y, s) { el(c, x, y - 8 * s, 13 * s, 10 * s, '#ff8a2a'); ink(c, 2); line(c, [[x, y - 16 * s], [x, y]], 1.5, '#c85a10'); line(c, [[x, y - 18 * s], [x + 4 * s, y - 23 * s]], 3, '#3f8f32'); }
  };

  // ---------- العوالم الخمسة عشر ----------
  const T = (id, name, g, g2, pat, wall, accent, deco) => ({ id, name, g, g2, pat, wall, accent, deco });
  const themes = [
    T('grass', ['العشب', 'Prairie', 'Meadow'], '#6cc24a', '#5fb43f', 'checker', 'brick', '#ffd23f', ['tree', '#3f9a4d']),
    T('desert', ['الصحراء', 'Désert', 'Desert'], '#ecb466', '#e2a452', 'dunes', 'sandstone', '#d6453c', ['cactus']),
    T('snow', ['الثلج', 'Neige', 'Snow'], '#d9eeff', '#c4e0fb', 'patches', 'ice', '#4f8ff7', ['pine']),
    T('beach', ['الشاطئ', 'Plage', 'Beach'], '#f5d68c', '#efcb76', 'waves', 'wood', '#2bb5d8', ['palm']),
    T('city', ['المدينة', 'Ville', 'City'], '#8e90a8', '#83859e', 'tiles', 'brick', '#ffd23f', ['building', '#6a5cff']),
    T('jungle', ['الغابة', 'Jungle', 'Jungle'], '#3d9450', '#348546', 'patches', 'hedge', '#ffd23f', ['tree', '#1f6b33']),
    T('night', ['الليل', 'Nuit', 'Night'], '#27305e', '#222a54', 'tiles', 'stone', '#2fe0ff', ['lamp']),
    T('lava', ['البركان', 'Volcan', 'Volcano'], '#5c2a36', '#4f212d', 'cracks', 'stone', '#ff8a2a', ['rock', '#4a3140']),
    T('candy', ['الحلوى', 'Bonbons', 'Candy'], '#ffc4de', '#ffb3d3', 'stripes', 'candy', '#5fe0c8', ['lollipop', '#ff5a9a']),
    T('space', ['الفضاء', 'Espace', 'Space'], '#2a1c56', '#24174b', 'stars', 'metal', '#c9a7ff', ['planet', '#ff8fa3']),
    T('stadium', ['الملعب', 'Stade', 'Stadium'], '#3fae5a', '#37a150', 'bands', 'metal', '#ff8a1f', ['flag', '#ff5263']),
    T('grave', ['المقبرة', 'Cimetière', 'Graveyard'], '#4a4290', '#423a84', 'cracks', 'stone', '#8fffb0', ['tomb']),
    T('wood', ['القاعة', 'Gymnase', 'Gym'], '#d99a5b', '#cb8b4d', 'planks', 'wood', '#fffaf2', ['flag', '#4f8ff7']),
    T('autumn', ['الخريف', 'Automne', 'Autumn'], '#c9853f', '#bd7835', 'leaves', 'wood', '#ffd23f', ['tree', '#e2602f']),
    T('factory', ['المصنع', 'Usine', 'Factory'], '#6b7288', '#636a80', 'plates', 'metal', '#ffd23f', ['gear', '#c9cfe0'])
  ];
  const names = themes.map((t) => t.name);

  function pattern(c, t, W, H, R) {
    const n = W * H;
    if (t.pat === 'checker') for (let y = 0; y < H; y += 42) for (let x = (y / 42 % 2) * 42; x < W; x += 84) { c.fillStyle = t.g2; c.fillRect(x, y, 42, 42); }
    if (t.pat === 'bands') for (let y = 0; y < H; y += 72) { c.fillStyle = t.g2; c.fillRect(0, y, W, 36); }
    if (t.pat === 'planks') { for (let x = 0; x < W; x += 30) { c.fillStyle = (x / 30) % 2 ? t.g2 : t.g; c.fillRect(x, 0, 30, H); line(c, [[x, 0], [x, H]], 1.5, 'rgba(80,40,10,.4)'); for (let y = R() * 90; y < H; y += 110) line(c, [[x, y], [x + 30, y]], 1.5, 'rgba(80,40,10,.4)'); } }
    if (t.pat === 'tiles' || t.pat === 'plates') for (let y = 0; y < H; y += 48) for (let x = 0; x < W; x += 48) { rr(c, x + 2, y + 2, 44, 44, 5, (x + y) % 96 ? t.g2 : t.g, 0); if (t.pat === 'plates') [[8, 8], [40, 8], [8, 40], [40, 40]].forEach(([a, b]) => el(c, x + a, y + b, 2, 2, 'rgba(20,10,50,.45)')); }
    if (t.pat === 'stripes') for (let x = -H; x < W; x += 76) poly(c, [[x, 0], [x + 38, 0], [x + 38 + H, H], [x + H, H]], t.g2, 0);
    if (t.pat === 'patches' || t.pat === 'leaves') for (let i = 0; i < 22; i++) el(c, R() * W, R() * H, 25 + R() * 55, 14 + R() * 28, i % 2 ? t.g2 : 'rgba(255,255,255,.1)', R() * 3);
    if (t.pat === 'leaves') for (let i = 0; i < n / 1500; i++) el(c, R() * W, R() * H, 6, 3, ['#e2602f', '#ffb03a', '#a8462a'][i % 3], R() * 6);
    if (t.pat === 'dunes') for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H; c.beginPath(); c.arc(x, y + 30, 42, 4.1, 5.3); c.lineWidth = 4; c.strokeStyle = 'rgba(255,238,190,.6)'; c.stroke(); }
    if (t.pat === 'waves') for (let y = 20; y < H; y += 46) for (let x = (y % 92) / 2; x < W; x += 70) { c.beginPath(); c.arc(x, y, 16, .4, 2.7); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); }
    if (t.pat === 'cracks') for (let i = 0; i < 24; i++) { const x = R() * W, y = R() * H, p = [[x, y], [x + 12, y + 8], [x + 8, y + 19], [x + 22, y + 27]]; line(c, p, t.id === 'lava' ? 6 : 1.8, t.id === 'lava' ? 'rgba(255,110,30,.55)' : 'rgba(10,5,40,.5)'); if (t.id === 'lava') line(c, p, 2, '#ffd23f'); }
    if (t.pat === 'stars') for (let i = 0; i < n / 1400; i++) el(c, R() * W, R() * H, .6 + R() * 1.6, .6 + R() * 1.6, 'rgba(255,255,255,.75)');
    // حبيبات وأعشاب صغيرة
    for (let i = 0; i < n / 900; i++) el(c, R() * W, R() * H, 1 + R(), 1 + R(), i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(20,10,50,.14)');
    if (t.id === 'grass' || t.id === 'jungle' || t.id === 'stadium') for (let i = 0; i < n / 3800; i++) { const x = R() * W, y = R() * H; line(c, [[x - 5, y - 6], [x, y], [x, y - 9], [x, y], [x + 5, y - 6]], 2, 'rgba(25,100,35,.55)'); }
    if (t.id === 'grass') for (let i = 0; i < n / 11000; i++) { const x = R() * W, y = R() * H, col = ['#fff', '#ffd23f', '#ff7aa8'][i % 3]; for (let k = 0; k < 5; k++) el(c, x + Math.cos(k * 1.256) * 3.6, y + Math.sin(k * 1.256) * 3.6, 2.6, 2.6, col); el(c, x, y, 2.2, 2.2, '#ff9d00'); }
  }

  const cache = new Map();
  function ground(i, W, H, plain) {
    const key = [i, W, H, plain ? 1 : 0].join();
    if (cache.has(key)) return cache.get(key);
    const t = themes[i % themes.length], d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
    cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d);
    const c = cv.getContext('2d'), R = seeded(97 + i * 31); c.scale(d, d);
    c.fillStyle = t.g; c.fillRect(0, 0, W, H);
    pattern(c, t, W, H, R);
    if (!plain) {   // ديكور على الحواف فقط حتى يبقى وسط اللعب واضحاً
      const [kind, col] = t.deco, spots = [[.04, .14], [.96, .2], [.03, .34], [.97, .43], [.04, .62], [.96, .68], [.03, .84], [.97, .9], [.2, .99], [.8, .985], [.5, 1]];
      spots.forEach(([x, y], k) => { if (k % 5 === 4) return; DECO[kind](c, x * W + (R() - .5) * 8, y * H + (R() - .5) * 20, .68 + R() * .25, col); });
      if (t.id === 'autumn') DECO.pumpkin(c, W * .1, H * .93, 1);
    }
    const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .72);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,35,.3)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    cache.set(key, cv); return cv;
  }

  // ---------- الجدران ----------
  const WALL = { brick: '#d9774a', sandstone: '#d9a45a', ice: '#a9dcff', wood: '#b9793f', stone: '#8f8bb5', hedge: '#3f9a4d', candy: '#ff7fb2', metal: '#9aa3bd' };
  function block(c, x, y, w, h, style, r) {
    const base = WALL[style] || style, d = Math.min(8, h * .3), rad = Math.min(r || 7, w / 2, h / 2);
    rr(c, x + 5, y + 8, w, h, rad, 'rgba(12,6,32,.3)', 0);
    rr(c, x, y, w, h, rad, shade(base, -.32), 0);
    rr(c, x, y, w, h - d, rad, base, 0);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h - d, rad); c.clip();
    if (style === 'brick' || style === 'sandstone') for (let j = 0, yy = y; yy < y + h; j++, yy += 10) { line(c, [[x, yy], [x + w, yy]], 1.8, '#f6d3a8'); for (let xx = x + (j % 2) * 11; xx < x + w; xx += 22) line(c, [[xx, yy], [xx, yy + 10]], 1.8, '#f6d3a8'); }
    else if (style === 'ice') for (let xx = x - h; xx < x + w; xx += 24) line(c, [[xx, y + h], [xx + h, y]], 4, 'rgba(255,255,255,.65)');
    else if (style === 'wood') for (let yy = y + 8; yy < y + h; yy += 9) line(c, [[x, yy], [x + w, yy]], 1.5, 'rgba(70,35,10,.45)');
    else if (style === 'hedge') for (let k = 0; k < w * h / 70; k++) el(c, x + (k * 37 % 101) / 101 * w, y + (k * 53 % 97) / 97 * h, 4, 3, k % 2 ? '#62c06a' : '#2c7c3c', k);
    else if (style === 'candy') for (let xx = x - h; xx < x + w; xx += 18) line(c, [[xx, y + h], [xx + h, y]], 7, '#fff');
    else if (style === 'metal') [[5, 5], [w - 5, 5], [5, h - d - 5], [w - 5, h - d - 5]].forEach(([a, b]) => el(c, x + a, y + b, 2.2, 2.2, INK));
    else if (style === 'stone') { line(c, [[x + w * .2, y], [x + w * .4, y + h * .4], [x + w * .3, y + h]], 1.6, 'rgba(25,15,60,.6)'); for (let k = 0; k < 10; k++) el(c, x + (k * 37 % 97) / 97 * w, y + (k * 53 % 89) / 89 * h, 1.7, 1.7, k % 2 ? 'rgba(255,255,255,.35)' : 'rgba(20,10,50,.3)'); }
    rr(c, x + 3, y + 3, Math.max(2, w - 6), Math.max(2, (h - d) * .28), 3, 'rgba(255,255,255,.22)', 0);
    c.restore();
    rr(c, x, y, w, h, rad, null, 2.8);
    line(c, [[x + 2, y + h - d], [x + w - 2, y + h - d]], 1.8, 'rgba(27,18,51,.65)');
  }
  function post(c, x, y, r, t) {
    el(c, x + 4, y + 6, r, r * .8, 'rgba(12,6,32,.3)');
    disc(c, x, y, r, shade(t.accent, -.25), 3); disc(c, x, y - r * .14, r * .76, t.accent, 2); el(c, x - r * .25, y - r * .42, r * .3, r * .18, 'rgba(255,255,255,.65)');
  }
  function ball(c, x, y, r, a) {
    el(c, x + 3, y + r * .7, r, r * .5, 'rgba(12,6,32,.28)');
    disc(c, x, y, r, '#fff', 0);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    const penta = (px, py, pr, pa) => poly(c, [0, 1, 2, 3, 4].map((k) => [px + Math.cos(pa + k * 1.2566) * pr, py + Math.sin(pa + k * 1.2566) * pr]), INK, 0);
    penta(x, y, r * .36, a);
    for (let k = 0; k < 5; k++) { const q = a + k * 1.2566; line(c, [[x + Math.cos(q) * r * .36, y + Math.sin(q) * r * .36], [x + Math.cos(q) * r * .75, y + Math.sin(q) * r * .75]], 1.6, INK); penta(x + Math.cos(q) * r, y + Math.sin(q) * r, r * .3, q + Math.PI); }
    const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .2, x, y, r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(40,30,90,.38)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); ink(c, 2.8);
  }

  // ---------- الشخصية الكاملة وهي تجري ----------
  const FRAMES = 10;
  function runner(av) {
    const make = (pose, t) => { const im = new Image(); const s = Fx.svg(av, 'idle', 236, 1, pose, t).replace(/viewBox="[^"]*"/, 'viewBox="-18 -14 236 262"').replace(/ (width|height)="[^"]*"/g, '').replace('<svg ', '<svg width="236" height="262" '); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); return im; };
    const idle = make('down'), run = Array.from({ length: FRAMES }, (_, k) => make('run', k / FRAMES));
    let phase = Math.random();
    // (x, y) موضع القدمين
    return {
      draw(c, x, y, h, flip, moving, dt) {
        if (moving) phase = (phase + (dt || 0) * 2.6) % 1;
        const im = moving ? run[Math.floor(phase * FRAMES) % FRAMES] : idle, w = h * 236 / 262;
        if (!im.complete || !im.naturalWidth) return;
        const hop = moving ? Math.abs(Math.sin(phase * TAU)) * h * .05 : 0;
        c.save(); c.translate(x, y - hop); if (flip) c.scale(-1, 1); if (moving) c.rotate(.07);
        c.drawImage(im, -w / 2, -h * .93, w, h); c.restore();
      }
    };
  }

  // ---------- السيارات الثلاثون (متجهة نحو اليمين) ----------
  const CAR = (ar, fr, en, type, a, b) => ({ name: [ar, fr, en], type, a: a || '#fffaf2', b: b || INK });
  const cars = [
    CAR('رياضية', 'Sportive', 'Sports', 'gt'), CAR('سوبر', 'Super', 'Supercar', 'super'), CAR('خارقة', 'Hyper', 'Hypercar', 'super', '#ffd23f', 'x'),
    CAR('فورمولا 1', 'Formule 1', 'Formula 1', 'f1'), CAR('فورمولا ذهبية', 'F1 dorée', 'Gold F1', 'f1', '#ffd23f'), CAR('فورمولا ليلية', 'F1 noire', 'Night F1', 'f1', '#2b2340'),
    CAR('لومان', 'Endurance', 'Le Mans', 'proto'), CAR('رالي', 'Rallye', 'Rally', 'rally'),
    CAR('نيون المستقبل', 'Néon', 'Neon', 'neon', '#2fe0ff'), CAR('القبة الزجاجية', 'Bulle', 'Bubble', 'bubble'), CAR('الطائرة الأرضية', 'Aéroglisseur', 'Hover', 'hover', '#8d6bff'),
    CAR('صاروخية', 'Fusée', 'Rocket', 'rocket'), CAR('المدرعة الحادة', 'Blindée', 'Wedge', 'wedge', '#c9cfe0'), CAR('الصحن الطائر', 'Soucoupe', 'Saucer', 'ufo', '#8fffb0'),
    CAR('العضلية', 'Muscle', 'Muscle', 'muscle'), CAR('الخنفساء', 'Coccinelle', 'Beetle', 'beetle'), CAR('الصغيرة', 'Mini', 'Mini', 'mini'), CAR('الكلاسيكية', 'Rétro', 'Classic', 'classic'), CAR('العتيقة', 'Ancienne', 'Vintage', 'vintage', '#d9a066'),
    CAR('الجيب', 'Tout-terrain', 'Jeep', 'jeep'), CAR('عربة الرمال', 'Buggy', 'Buggy', 'buggy'), CAR('الوحش', 'Monstre', 'Monster', 'monster'), CAR('بيك أب', 'Pick-up', 'Pickup', 'pickup'), CAR('الشاحنة', 'Camion', 'Truck', 'truck'),
    CAR('الليموزين', 'Limousine', 'Limo', 'limo'), CAR('التاكسي', 'Taxi', 'Taxi', 'taxi', '#ffd23f'), CAR('الشرطة', 'Police', 'Police', 'police'), CAR('الإسعاف', 'Ambulance', 'Ambulance', 'ambulance'), CAR('الإطفاء', 'Pompiers', 'Fire truck', 'fire'), CAR('الكارتينغ', 'Karting', 'Go-kart', 'kart')
  ];
  function car(c, id, w, h, color) {
    const K = cars[id % cars.length], t = K.type, x = (v) => v * w, y = (v) => v * h;
    const box = (a, b, cw, ch, r, f) => rr(c, x(a), y(b), x(cw), y(ch), r, f, 2.2);
    const P = (pts, f) => poly(c, pts.map(([a, b]) => [x(a), y(b)]), f, 2.2);
    const wheels = (ww, wh, out, fx_, rx) => [[rx, -1], [fx_, -1], [rx, 1], [fx_, 1]].forEach(([px, s]) => { const top = s < 0 ? -.5 - out : .5 + out - wh; box(px - ww / 2, top, ww, wh, 3, '#2b2340'); line(c, [[x(px - ww * .25), y(top + wh / 2)], [x(px + ww * .25), y(top + wh / 2)]], 2, '#8f8aa6'); });
    const glass = (a, b, cw, ch, r) => { box(a, b, cw, ch, r || 5, '#9fd8ff'); line(c, [[x(a + cw * .3), y(b + ch * .15)], [x(a + cw * .65), y(b + ch * .4)]], 2, '#fff'); };
    const lights = (front, back) => [-.26, .26].forEach((v) => { box(front - .06, v - .08, .07, .16, 2, '#fff3a8'); box(back, v - .07, .05, .14, 1, '#ff3b4f'); });
    const body = (a, b, cw, ch, r) => { box(a, b, cw, ch, r, color); c.fillStyle = 'rgba(255,255,255,.24)'; c.fillRect(x(a + .08), y(b + .08), x(cw - .16), y(ch * .18)); };
    const stripes = () => [-.13, .05].forEach((v) => { c.fillStyle = K.a; c.fillRect(x(-.46), y(v), x(.94), y(.08)); });
    if (t === 'f1') { wheels(.24, .34, .2, .28, -.3); box(-.58, -.55, .14, 1.1, 3, K.a); box(.44, -.52, .12, 1.04, 3, K.a); P([[-.46, -.24], [.02, -.3], [.14, -.11], [.5, -.07], [.5, .07], [.14, .11], [.02, .3], [-.46, .24]], color); c.fillStyle = K.a; c.fillRect(x(-.4), y(-.04), x(.3), y(.08)); }
    else if (t === 'gt' || t === 'super') { wheels(.22, .3, .14, .28, -.28); if (t === 'gt') { body(-.5, -.48, 1, .96, h * .36); stripes(); glass(.04, -.32, .2, .64); box(-.5, -.52, .08, 1.04, 3, shade(color, -.3)); } else { P([[-.5, -.46], [-.1, -.5], [.12, -.38], [.52, -.2], [.52, .2], [.12, .38], [-.1, .5], [-.5, .46]], color); glass(-.08, -.26, .28, .52, 9); [-.36, .28].forEach((v) => box(-.42, v, .18, .08, 2, INK)); box(-.56, -.5, .1, 1, 2, K.b === 'x' ? K.a : INK); if (K.b === 'x') stripes(); } lights(.5, -.5); }
    else if (t === 'proto') { wheels(.2, .28, .08, .3, -.3); body(-.52, -.52, 1.04, 1.04, h * .25); box(-.12, -.22, .36, .44, h * .2, '#9fd8ff'); box(-.58, -.5, .1, 1, 2, K.a); c.fillStyle = K.a; c.fillRect(x(-.4), y(-.05), x(.28), y(.1)); [-.34, .34].forEach((v) => disc(c, x(.34), y(v), h * .09, '#fff3a8', 2)); }
    else if (t === 'rally') { wheels(.24, .34, .14, .28, -.28); body(-.5, -.46, 1, .92, 8); glass(.08, -.34, .16, .68); box(-.3, -.36, .36, .72, 5, K.a); [-.32, 0, .32].forEach((v) => disc(c, x(.46), y(v), h * .09, '#fff3a8', 2)); box(-.55, -.55, .1, 1.1, 2, INK); }
    else if (t === 'neon') { [-.62, .62].forEach((v) => el(c, 0, y(v), x(.52), y(.14), 'rgba(47,224,255,.55)')); P([[-.52, -.42], [.2, -.46], [.56, 0], [.2, .46], [-.52, .42]], '#241844'); P([[-.44, -.28], [.14, -.3], [.4, 0], [.14, .3], [-.44, .28]], color); line(c, [[x(-.4), 0], [x(.3), 0]], 3, K.a); glass(-.16, -.17, .2, .34, 7); }
    else if (t === 'bubble') { wheels(.2, .26, .14, .3, -.3); body(-.48, -.44, .96, .88, h * .44); disc(c, x(.02), 0, h * .4, 'rgba(159,216,255,.95)', 2.2); el(c, x(-.04), y(-.18), x(.07), y(.08), '#fff'); lights(.48, -.48); }
    else if (t === 'hover') { [[-.36, -.55], [.3, -.55], [-.36, .55], [.3, .55]].forEach(([a, b]) => { disc(c, x(a), y(b), h * .2, '#241844', 2.2); disc(c, x(a), y(b), h * .1, K.a, 0); }); body(-.46, -.34, .92, .68, h * .3); glass(.02, -.22, .24, .44, 9); box(-.56, -.14, .1, .28, 3, '#ff9a3d'); }
    else if (t === 'rocket') { P([[-.5, -.18], [-.86, 0], [-.5, .18]], '#ff9a3d'); P([[-.18, -.3], [-.54, -.74], [-.46, -.2]], K.a); P([[-.18, .3], [-.54, .74], [-.46, .2]], K.a); P([[-.5, -.36], [.2, -.36], [.62, 0], [.2, .36], [-.5, .36]], color); glass(.08, -.2, .18, .4, 8); }
    else if (t === 'wedge') { wheels(.24, .34, .14, .28, -.3); P([[-.52, -.48], [.2, -.5], [.54, -.28], [.54, .28], [.2, .5], [-.52, .48]], K.a); P([[-.44, -.34], [.04, -.36], [.26, 0], [.04, .36], [-.44, .34]], color); P([[.04, -.36], [.34, -.22], [.34, .22], [.04, .36], [.26, 0]], '#4a4468'); line(c, [[x(.52), y(-.24)], [x(.52), y(.24)]], 3, '#fff'); }
    else if (t === 'ufo') { el(c, 0, 0, x(.54), y(.78), shade(color, -.2)); ink(c, 2.2); el(c, 0, 0, x(.4), y(.56), color); ink(c, 2.2); for (let k = 0; k < 8; k++) disc(c, Math.cos(k * TAU / 8) * x(.46), Math.sin(k * TAU / 8) * y(.67), h * .06, k % 2 ? '#ffd23f' : K.a, 1.2); disc(c, 0, 0, h * .3, '#9fd8ff', 2.2); }
    else if (t === 'muscle') { wheels(.24, .34, .14, .3, -.3); body(-.52, -.48, 1.04, .96, 7); stripes(); glass(-.06, -.34, .18, .68, 3); box(.24, -.18, .18, .36, 3, '#2b2340'); lights(.52, -.52); }
    else if (t === 'beetle' || t === 'mini') { wheels(.22, .28, .12, .27, -.27); if (t === 'beetle') { [[-.27, -.5], [.27, -.5], [-.27, .5], [.27, .5]].forEach(([a, b]) => { el(c, x(a), y(b * .85), x(.17), y(.2), shade(color, -.2)); ink(c, 2.2); }); body(-.48, -.4, .98, .8, h * .4); el(c, x(-.04), 0, x(.24), y(.34), shade(color, .15)); ink(c, 2.2); glass(.12, -.24, .11, .48, 6); [-.2, .2].forEach((v) => disc(c, x(.44), y(v), h * .09, '#fff3a8', 2)); } else { body(-.4, -.48, .82, .96, 10); box(-.32, -.36, .46, .72, 6, K.a); glass(.15, -.36, .14, .72); lights(.42, -.4); } }
    else if (t === 'classic' || t === 'vintage') { wheels(.2, .28, t === 'vintage' ? .24 : .1, .32, -.32); if (t === 'classic') { body(-.52, -.44, 1.04, .88, h * .42); box(-.3, -.34, .42, .68, h * .2, K.a); box(.44, -.16, .1, .32, 3, '#c9cfe0'); lights(.5, -.52); } else { box(-.46, -.34, .5, .68, 5, K.a); body(.02, -.24, .44, .48, 8); box(-.4, -.26, .3, .52, 4, shade(color, -.3)); box(.44, -.2, .06, .4, 1, '#ffd23f'); [-.34, .34].forEach((v) => disc(c, x(.4), y(v), h * .1, '#fff3a8', 2)); } }
    else if (t === 'jeep' || t === 'buggy' || t === 'monster') { if (t === 'monster') wheels(.34, .5, .34, .3, -.3); else wheels(.28, .42, t === 'buggy' ? .28 : .16, .3, -.3); body(-.44, -.34, .88, .68, t === 'buggy' ? h * .3 : 6); if (t === 'jeep') { box(-.3, -.3, .3, .6, 3, '#4a3a2a'); glass(.06, -.28, .08, .56, 2); disc(c, x(-.5), 0, h * .18, '#2b2340', 2.2); } else { [-.2, .14].forEach((v) => line(c, [[x(v), y(-.34)], [x(v), y(.34)]], 3.5, INK)); line(c, [[x(-.2), y(-.3)], [x(.14), y(.3)]], 3, INK); } [-.2, .2].forEach((v) => box(.4, v - .08, .08, .16, 2, '#ffd23f')); }
    else if (t === 'pickup' || t === 'truck') { wheels(.22, .32, .12, .32, -.3); if (t === 'pickup') { body(-.52, -.46, 1.04, .92, 7); box(-.46, -.34, .42, .68, 2, shade(color, -.35)); glass(.14, -.34, .14, .68); } else { box(-.6, -.54, .76, 1.08, 4, '#d9a066'); [-.4, -.2, 0].forEach((v) => line(c, [[x(v), y(-.54)], [x(v), y(.54)]], 1.8, '#8a5636')); body(.18, -.48, .36, .96, 7); glass(.38, -.36, .1, .72, 3); } lights(.54, -.52); }
    else if (t === 'limo') { wheels(.16, .28, .1, .42, -.42); body(-.68, -.42, 1.36, .84, 9); [-.46, -.22, .02].forEach((v) => glass(v, -.28, .18, .56, 3)); glass(.32, -.3, .12, .6); lights(.68, -.68); }
    else if (t === 'taxi' || t === 'police') { wheels(.22, .3, .12, .29, -.29); box(-.5, -.46, 1, .92, h * .3, t === 'police' ? '#fffaf2' : K.a); box(-.14, -.46, .34, .92, 4, color); glass(.18, -.32, .14, .64); glass(-.3, -.3, .12, .6); if (t === 'police') { box(-.08, -.34, .1, .34, 2, '#ff3b4f'); box(-.08, 0, .1, .34, 2, '#3b82ff'); } else { box(-.08, -.17, .14, .34, 2, '#fffaf2'); for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(x(-.42 + k * .09), y(.3), x(.09), y(.09)); } } lights(.5, -.5); }
    else if (t === 'ambulance') { wheels(.22, .3, .12, .31, -.31); box(-.54, -.5, .76, 1, 6, '#fffaf2'); body(.2, -.44, .32, .88, 9); glass(.34, -.32, .11, .64, 3); c.fillStyle = '#ff3b4f'; c.fillRect(x(-.32), y(-.09), x(.34), y(.18)); c.fillRect(x(-.2), y(-.28), x(.1), y(.56)); box(.06, -.3, .08, .6, 2, '#3b82ff'); }
    else if (t === 'fire') { wheels(.22, .3, .12, .33, -.32); body(-.58, -.48, 1.14, .96, 5); glass(.36, -.34, .11, .68, 3); [-.18, .18].forEach((v) => line(c, [[x(-.54), y(v)], [x(.2), y(v)]], 3, '#e8ecf8')); for (let v = -.5; v < .2; v += .11) line(c, [[x(v), y(-.18)], [x(v), y(.18)]], 2.2, '#e8ecf8'); box(.22, -.36, .08, .72, 2, '#ffd23f'); }
    else { wheels(.26, .36, .12, .3, -.3); P([[-.34, -.2], [.18, -.22], [.46, -.08], [.46, .08], [.18, .22], [-.34, .2]], color); box(-.46, -.36, .12, .72, 3, INK); box(.38, -.38, .1, .76, 3, K.a); line(c, [[x(.12), y(-.2)], [x(.12), y(.2)]], 3, INK); }
  }

  return { INK, themes, names, ground, block, post, ball, runner, cars, car, shade, DECO };
})();
