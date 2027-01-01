/* خرائط خاصة لكل لعبة: كل لعبة لها عوالمها، ولا تشارك غيرها */
window.Maps = (function () {
  'use strict';
  const INK = '#1b1233', TAU = Math.PI * 2;
  const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const el = (c, x, y, rx, ry, f, a) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, TAU); c.fillStyle = f; c.fill(); };
  const rr = (c, x, y, w, h, r, f, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
  const line = (c, x1, y1, x2, y2, w, col) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };
  const ring = (c, x, y, r, w, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const disc = (c, x, y, r, f, lw) => { el(c, x, y, r, r, f); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };

  // ---------- أرضيات ----------
  const FLOOR = {
    flat() {},
    stripes(c, W, H, b) { for (let y = 0; y < H; y += 56) { c.fillStyle = b; c.fillRect(0, y, W, 28); } },
    columns(c, W, H, b) { for (let x = 0; x < W; x += 56) { c.fillStyle = b; c.fillRect(x, 0, 28, H); } },
    checker(c, W, H, b) { c.fillStyle = b; for (let y = 0; y < H; y += 40) for (let x = (y / 40 % 2) * 40; x < W; x += 80) c.fillRect(x, y, 40, 40); },
    planks(c, W, H, b, R) { for (let x = 0; x < W; x += 28) { if ((x / 28) % 2) { c.fillStyle = b; c.fillRect(x, 0, 28, H); } line(c, x, 0, x, H, 1.2, 'rgba(50,20,0,.35)'); for (let y = R() * 90; y < H; y += 100) line(c, x, y, x + 28, y, 1.2, 'rgba(50,20,0,.35)'); } },
    tiles(c, W, H, b) { for (let y = 0; y < H; y += 46) for (let x = 0; x < W; x += 46) rr(c, x + 2, y + 2, 42, 42, 5, b); },
    grain(c, W, H, b, R) { for (let i = 0; i < W * H / 220; i++) el(c, R() * W, R() * H, 1 + R() * 1.6, 1 + R(), R() < .5 ? b : 'rgba(255,255,255,.22)'); },
    blots(c, W, H, b, R) { for (let i = 0; i < 28; i++) el(c, R() * W, R() * H, 20 + R() * 60, 12 + R() * 30, b, R() * 3); },
    waves(c, W, H, b) { c.strokeStyle = b; c.lineWidth = 3; for (let y = 16; y < H; y += 34) for (let x = (y % 68) / 2 - 20; x < W; x += 56) { c.beginPath(); c.arc(x, y, 14, .45, 2.7); c.stroke(); } },
    dots(c, W, H, b) { for (let y = 16; y < H; y += 30) for (let x = (y % 60) / 2; x < W; x += 30) el(c, x, y, 3, 3, b); },
    stars(c, W, H, b, R) { for (let i = 0; i < W * H / 900; i++) el(c, R() * W, R() * H, .5 + R() * 1.5, .5 + R() * 1.5, b); },
    mud(c, W, H, b, R) { FLOOR.blots(c, W, H, b, R); for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H; line(c, x, y, x + 8 + R() * 16, y + R() * 8, 3, 'rgba(40,20,5,.35)'); } },
    bricks(c, W, H, b) { c.strokeStyle = b; c.lineWidth = 2; for (let y = 0, j = 0; y < H; y += 20, j++) { line(c, 0, y, W, y, 2, b); for (let x = (j % 2) * 22; x < W; x += 44) line(c, x, y, x, y + 20, 2, b); } }
  };

  // ---------- زينة إضافية (زيادة على ديكور Gfx) ----------
  const PROP = {
    umbrella(c, x, y, s, col) { line(c, x, y, x, y - 30 * s, 3, INK); for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x, y - 30 * s); c.arc(x, y - 30 * s, 19 * s, k * TAU / 6, (k + 1) * TAU / 6); c.closePath(); c.fillStyle = k % 2 ? '#fffaf2' : col; c.fill(); } ring(c, x, y - 30 * s, 19 * s, 2, INK); },
    house(c, x, y, s, col, k) { const cols = ['#ff7a59', '#ffd23f', '#43c59e', '#5aa9ff', '#ff6fae', '#b58cff']; const f = cols[(k || 0) % cols.length]; rr(c, x - 17 * s, y - 30 * s, 34 * s, 32 * s, 3, f, 2); c.beginPath(); c.moveTo(x - 20 * s, y - 29 * s); c.lineTo(x, y - 45 * s); c.lineTo(x + 20 * s, y - 29 * s); c.closePath(); c.fillStyle = '#a44a3f'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); rr(c, x - 11 * s, y - 22 * s, 9 * s, 9 * s, 1, '#fff3b0', 1.5); rr(c, x + 3 * s, y - 15 * s, 9 * s, 16 * s, 1, '#6b4127', 1.5); },
    crate(c, x, y, s) { rr(c, x - 12 * s, y - 22 * s, 24 * s, 24 * s, 3, '#c8904f', 2); line(c, x - 10 * s, y - 20 * s, x + 10 * s, y, 2.5, '#8a5a2b'); line(c, x + 10 * s, y - 20 * s, x - 10 * s, y, 2.5, '#8a5a2b'); },
    barrel(c, x, y, s, col) { rr(c, x - 10 * s, y - 25 * s, 20 * s, 27 * s, 7 * s, col || '#d6453c', 2); [-18, -6].forEach((d) => line(c, x - 9 * s, y + d * s, x + 9 * s, y + d * s, 3, '#e8ecf8')); },
    tyres(c, x, y, s, col) { [[-9, 0], [9, 0], [0, -11]].forEach(([a, b], k) => { disc(c, x + a * s, y + b * s, 10 * s, k ? col : '#fffaf2', 2); disc(c, x + a * s, y + b * s, 4 * s, INK); }); },
    bush(c, x, y, s, col) { [[-10, -6, 10], [9, -6, 11], [0, -13, 12]].forEach(([a, b, r]) => disc(c, x + a * s, y + b * s, r * s, col || '#3f9a4d', 2)); },
    crystal(c, x, y, s, col) { [[-8, 0, 9, 24], [6, 2, 8, 32], [15, 3, 5, 17]].forEach(([a, b, w, h]) => { c.beginPath(); c.moveTo(x + (a - w / 2) * s, y + b * s); c.lineTo(x + a * s, y + (b - h) * s); c.lineTo(x + (a + w / 2) * s, y + b * s); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }); },
    torch(c, x, y, s) { el(c, x, y - 26 * s, 22 * s, 22 * s, 'rgba(255,170,60,.22)'); line(c, x, y, x, y - 22 * s, 6, '#5b3a22'); el(c, x, y - 28 * s, 6 * s, 10 * s, '#ff9a3d'); el(c, x, y - 26 * s, 3 * s, 5 * s, '#ffe58a'); },
    column(c, x, y, s) { rr(c, x - 9 * s, y - 40 * s, 18 * s, 42 * s, 2, '#e9e2d0', 2); [-4, 1, 6].forEach((d) => line(c, x + (d - 1) * s, y - 36 * s, x + (d - 1) * s, y - 4 * s, 1.5, '#b9b09a')); rr(c, x - 13 * s, y - 46 * s, 26 * s, 7 * s, 2, '#d8cfb8', 2); },
    tent(c, x, y, s, col) { c.beginPath(); c.moveTo(x - 20 * s, y); c.lineTo(x, y - 32 * s); c.lineTo(x + 20 * s, y); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(x - 6 * s, y); c.lineTo(x, y - 16 * s); c.lineTo(x + 6 * s, y); c.fillStyle = INK; c.fill(); },
    hay(c, x, y, s) { rr(c, x - 15 * s, y - 18 * s, 30 * s, 20 * s, 7, '#e8bd4a', 2); [-7, 0, 7].forEach((d) => line(c, x + d * s, y - 15 * s, x + d * s, y - 1, 1.5, '#a9771f')); },
    coral(c, x, y, s, col) { line(c, x, y, x, y - 24 * s, 6 * s, col); line(c, x, y - 12 * s, x - 11 * s, y - 24 * s, 5 * s, col); line(c, x, y - 8 * s, x + 11 * s, y - 20 * s, 5 * s, col); }
  };

  // ---------- علامات على الأرض ----------
  const MARK = {
    ring: (c, W, H) => { ring(c, W / 2, H / 2, W * .3, 5, 'rgba(255,255,255,.35)'); ring(c, W / 2, H / 2, W * .12, 4, 'rgba(255,255,255,.3)'); },
    court: (c, W, H) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.strokeRect(12, 12, W - 24, H - 24); line(c, 12, H / 2, W - 12, H / 2, 3, 'rgba(255,255,255,.75)'); ring(c, W / 2, H / 2, W * .16, 3, 'rgba(255,255,255,.75)'); [12, H - 12].forEach((y, i) => { c.beginPath(); c.arc(W / 2, y, W * .32, i ? Math.PI : 0, i ? TAU : Math.PI); c.stroke(); }); },
    frame: (c, W, H) => { c.strokeStyle = 'rgba(255,214,120,.55)'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); c.lineWidth = 2; c.strokeRect(20, 20, W - 40, H - 40); },
    grid: (c, W, H) => { for (let x = 0; x <= W; x += W / 8) line(c, x, 0, x, H, 1.5, 'rgba(255,255,255,.12)'); for (let y = 0; y <= H; y += W / 8) line(c, 0, y, W, y, 1.5, 'rgba(255,255,255,.12)'); },
    path: (c, W, H) => { c.beginPath(); c.moveTo(W * .5, 0); c.bezierCurveTo(W * .15, H * .3, W * .85, H * .7, W * .5, H); c.lineWidth = W * .16; c.strokeStyle = 'rgba(255,240,200,.32)'; c.stroke(); },
    rays: (c, W, H) => { for (let k = 0; k < 16; k += 2) { c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, H, k * TAU / 16, (k + 1) * TAU / 16); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); } }
  };

  // خريطة = [الاسم العربي، الأرض، اللون الثاني، النقش، الجدار، اللون المميز، الزينة، لون الزينة، العلامة]
  const M = (ar, g, g2, floor, wall, accent, deco, col, mark) => ({ name: [ar, ar, ar], g, g2, floor, wall, accent, deco, col, mark });
  const SETS = {
    sumo: [M('دوجو ياباني', '#b98a52', '#a97a45', 'planks', 'wood', '#d6453c', 'torch'), M('حلبة المعبد', '#7d6a58', '#6f5d4d', 'tiles', 'stone', '#ffd23f', 'column'), M('قمة الثلج', '#dcefff', '#c3def7', 'blots', 'ice', '#4f8ff7', 'pine'), M('جزيرة الرمل', '#2b9fc4', '#7fd4e8', 'waves', 'wood', '#f2cf7a', 'palm'), M('فوهة البركان', '#3c1a22', '#5a2630', 'blots', 'stone', '#ff8a2a', 'rock', '#4a2a33')],
    tanks: [M('معسكر التدريب', '#8c9a58', '#7d8b4c', 'blots', '#7b6a48', '#d9b44a', 'tent', '#6f7c45'), M('الصحراء', '#d9b070', '#c99c5c', 'grain', 'sandstone', '#8a6a3a', 'barrel', '#7b6a48'), M('المدينة المهدمة', '#77757f', '#6a6872', 'tiles', 'brick', '#c9cfe0', 'crate'), M('الجبهة الثلجية', '#e3edf5', '#c9d8e6', 'blots', 'metal', '#5a7a9a', 'pine'), M('وحل المعركة', '#6e5236', '#5c432b', 'mud', 'wood', '#c98a4b', 'barrel', '#55603a')],
    snake: [M('رقعة النيون', '#10142e', '#1a2150', 'dots', 'metal', '#2fe0ff', 'crystal', '#2fe0ff'), M('عشب الثعابين', '#3f8a45', '#377a3d', 'checker', 'hedge', '#ffd23f', 'bush'), M('أطلال الصحراء', '#caa066', '#b98f57', 'tiles', 'sandstone', '#2aa89a', 'column'), M('كهف البلور', '#241a3c', '#33265a', 'blots', 'stone', '#b58cff', 'crystal', '#b58cff')],
    basket: [M('صالة الأبطال', '#c98a4a', '#bd7f41', 'planks', 'wood', '#ff7a1a', 'flag', '#ff5263', 'court'), M('ملعب الحي', '#4a6a8a', '#43607e', 'grain', 'metal', '#ffd23f', 'building', '#c4604a', 'court'), M('ملعب الشاطئ', '#eac884', '#d9b46c', 'grain', 'wood', '#2bb5d8', 'umbrella', '#ff5263', 'court'), M('الملعب الليلي', '#2a2150', '#33296a', 'grain', 'metal', '#2fe0ff', 'lamp', '', 'court')],
    ghost: [M('القصر المسكون', '#3a2540', '#432b4a', 'planks', 'wood', '#8fffb0', 'torch'), M('المقبرة', '#2f3552', '#3a4060', 'blots', 'stone', '#8fffb0', 'tomb'), M('الغابة المظلمة', '#1c3330', '#244039', 'blots', 'hedge', '#b9ffd0', 'pine'), M('ليلة القرع', '#3a2a3c', '#4a3446', 'mud', 'wood', '#ff8a2a', 'pumpkin'), M('السرداب', '#242030', '#322d42', 'bricks', 'stone', '#b58cff', 'column')],
    zombie: [M('شارع مهجور', '#4a4c55', '#55575f', 'grain', 'brick', '#c8ff3a', 'building', '#6a6672'), M('مقبرة الزومبي', '#3c4430', '#48523a', 'mud', 'stone', '#c8ff3a', 'tomb'), M('المختبر', '#9fb4b8', '#b3c7ca', 'tiles', 'metal', '#5fe06a', 'barrel', '#6fae3a'), M('المزرعة الملعونة', '#6a5636', '#5c4a2e', 'mud', 'wood', '#c8ff3a', 'hay'), M('محطة الوقود', '#55525e', '#48454f', 'tiles', 'metal', '#ff8a2a', 'barrel', '#d6453c')],
    dino: [M('وادي الديناصورات', '#7da045', '#6e9038', 'blots', 'stone', '#ffd23f', 'palm'), M('أرض البراكين', '#5c3a30', '#70463a', 'mud', 'stone', '#ff8a2a', 'rock', '#4a3140'), M('مستنقع', '#4a6a48', '#3e5a3e', 'blots', 'wood', '#b6ff6a', 'bush', '#5f8f3a'), M('كهف العظام', '#5a4a44', '#665550', 'grain', 'stone', '#f0e6d0', 'torch')],
    chickens: [M('مزرعة الحقل', '#7cbb4a', '#6fad3f', 'stripes', 'wood', '#d6453c', 'hay'), M('القرية', '#c9a46a', '#bb955c', 'grain', 'wood', '#3f9a4d', 'house'), M('بستان التفاح', '#6cb24a', '#61a542', 'checker', 'wood', '#ff5263', 'tree', '#3f9a4d'), M('مزرعة الشتاء', '#e6eef4', '#d3e0ea', 'blots', 'wood', '#d6453c', 'pine'), M('مزرعة الخريف', '#c9903f', '#bb8236', 'mud', 'wood', '#a8462a', 'tree', '#e2602f')],
    coins: [M('خزنة الذهب', '#4a3410', '#5a4016', 'tiles', 'metal', '#ffd23f', 'crate', '', 'frame'), M('منجم', '#5a4636', '#4c3a2c', 'mud', 'wood', '#ffb03a', 'torch'), M('جزيرة الكنز', '#e8c47a', '#d8b268', 'grain', 'wood', '#2bb5d8', 'palm'), M('قصر الملوك', '#7a2f45', '#8a3850', 'checker', 'sandstone', '#ffd23f', 'column', '', 'frame')],
    shock: [M('مفاعل', '#1d2440', '#2b3560', 'tiles', 'metal', '#2fe0ff', 'barrel', '#3b82ff', 'ring'), M('منصة الفضاء', '#1a1236', '#ffffff', 'stars', 'metal', '#ff8fa3', 'planet', '#5fe0c8', 'ring'), M('حجر الطاقة', '#3a3350', '#463e5e', 'bricks', 'stone', '#b58cff', 'crystal', '#b58cff', 'ring'), M('بحيرة ساكنة', '#1f6f86', '#8fd6e6', 'waves', 'wood', '#fffaf2', 'bush', '#2f8f6a', 'ring')],
    dynamite: [M('المنجم القديم', '#6a5040', '#5a4334', 'mud', 'wood', '#ffb03a', 'crate'), M('رصيف الميناء', '#8a6a48', '#7c5d3e', 'planks', 'wood', '#d6453c', 'barrel'), M('ورشة المصنع', '#6b7288', '#767d92', 'tiles', 'metal', '#ffd23f', 'gear', '#c9cfe0'), M('بلدة الغرب', '#d3a263', '#c39154', 'grain', 'wood', '#a8462a', 'cactus')],
    missiles: [M('قاعدة الإطلاق', '#5d6470', '#666d79', 'tiles', 'metal', '#ff5263', 'barrel', '#55603a', 'grid'), M('رادار ليلي', '#0f2a22', '#1c4a38', 'dots', 'metal', '#5fffa0', 'lamp', '', 'ring'), M('حاملة الطائرات', '#55606c', '#4b5560', 'stripes', 'metal', '#ffd23f', 'flag', '#ff5263', 'frame'), M('قمر مهجور', '#6a6880', '#5c5a72', 'blots', 'stone', '#ffd23f', 'rock')],
    ninja: [M('حديقة الخيزران', '#6f9a55', '#648e4b', 'columns', 'wood', '#d6453c', 'bush', '#5f9a3a'), M('سطح القلعة', '#3a3f5c', '#454b6c', 'bricks', 'stone', '#ff5263', 'torch'), M('معبد الغروب', '#b5604a', '#a9553f', 'planks', 'wood', '#ffd23f', 'column', '', 'rays'), M('ثلج الجبل', '#dfeaf5', '#c8d9ea', 'blots', 'ice', '#d6453c', 'pine')],
    gladiators: [M('الكولوسيوم', '#d9b677', '#c8a463', 'grain', 'sandstone', '#a8352f', 'column'), M('حلبة الحديد', '#55505c', '#48434f', 'tiles', 'metal', '#ff8a2a', 'torch'), M('ساحة الفايكنغ', '#6a7f8c', '#5c717e', 'planks', 'wood', '#fffaf2', 'flag', '#2f6fb0'), M('معبد الغابة', '#466a46', '#3c5c3c', 'bricks', 'stone', '#ffd23f', 'bush')],
    colors: [M('قاعة الرقص', '#1c1238', '#2a1c52', 'tiles', 'metal', '#ff6fae', 'lamp')],
    blocks: [M('الهاوية', '#120c28', '#ffffff', 'stars', 'stone', '#ffd23f', 'rock'), M('فوق الغيوم', '#6fb8ea', '#ffffff', 'blots', 'ice', '#ffd23f', 'bush', '#ffffff'), M('فوق الحمم', '#5a1a14', '#ff7a1a', 'blots', 'stone', '#ff8a2a', 'rock', '#3a2026')],
    paint: [M('ورشة الرسام', '#e9e4da', '#d8d1c3', 'planks', 'wood', '#ff5263', 'barrel', '#2f9bff'), M('جدار الشارع', '#a7a9b4', '#989aa6', 'bricks', 'brick', '#ffd23f', 'barrel', '#ff6fae'), M('ملعب أخضر', '#7ac257', '#6eb64c', 'checker', 'hedge', '#fffaf2', 'bush')],
    snow: [M('قرية الثلج', '#e4f1ff', '#cfe3f8', 'blots', 'ice', '#d6453c', 'house'), M('غابة الصنوبر', '#d6eaf6', '#c2dced', 'grain', 'ice', '#2f8f6a', 'pine'), M('البحيرة المتجمدة', '#a9d8f0', '#ffffff', 'waves', 'ice', '#4f8ff7', 'crystal', '#dff4ff'), M('ليلة الشمال', '#27406a', '#ffffff', 'stars', 'ice', '#8fffb0', 'pine')],
    pirates: [M('شاطئ القراصنة', '#e9c981', '#d6b066', 'grain', 'wood', '#2bb5d8', 'palm'), M('سطح السفينة', '#9a6a40', '#8a5c35', 'planks', 'wood', '#d6453c', 'barrel', '#6b4127'), M('ميناء ليلي', '#33466a', '#2b3c5c', 'planks', 'wood', '#ffd23f', 'torch'), M('جزيرة الجمجمة', '#b9a57a', '#a8946a', 'mud', 'stone', '#8a2f3a', 'tomb')],
    magnets: [M('مختبر العلوم', '#dfe6f2', '#ccd6e8', 'tiles', 'metal', '#ff5263', 'gear', '#8fa0c0', 'grid'), M('دارة إلكترونية', '#12553f', '#1c6a50', 'dots', 'metal', '#ffd23f', 'crystal', '#ffd23f', 'grid'), M('ساحة الخردة', '#7a6a60', '#6a5b52', 'mud', 'metal', '#ff8a2a', 'gear', '#b0795a')],
    icecream: [M('متجر المثلجات', '#ffd9e8', '#ffc4db', 'checker', 'candy', '#5fe0c8', 'lollipop', '#ff5a9a'), M('كورنيش البحر', '#f2d391', '#e4c07a', 'planks', 'wood', '#2bb5d8', 'umbrella', '#2f9bff'), M('مدينة الملاهي', '#7b5cd6', '#8a6be4', 'blots', 'candy', '#ffd23f', 'tent', '#ff5263', 'rays')],
    balloons: [M('سماء المهرجان', '#7fc8f8', '#ffffff', 'blots', 'candy', '#ff5263', 'tent', '#ffd23f')],
    prison: [M('فناء السجن', '#8a8f9c', '#7d828f', 'tiles', 'stone', '#ffd23f', 'lamp', '', 'grid'), M('الزنازين', '#5f5a6c', '#524e5f', 'bricks', 'metal', '#ff8a2a', 'torch'), M('قلعة الأسر', '#6a604e', '#5d5443', 'bricks', 'stone', '#d6453c', 'column')],
    treasure: [M('الكهف', '#6a5040', '#7a5e4a', 'mud', 'stone', '#ffd23f', 'crystal', '#5fe0c8'), M('هرم الفرعون', '#b99356', '#a98449', 'bricks', 'sandstone', '#2aa89a', 'column'), M('أعماق الغابة', '#2f5a3a', '#376844', 'blots', 'hedge', '#ffd23f', 'bush')],
    fishing: [M('بحيرة الصيد', '#2a8fc0', '#7fd4e8', 'waves', 'wood', '#ffd23f', 'bush'), M('شعاب مرجانية', '#1c7f9a', '#6fd0c8', 'waves', 'stone', '#ff8a8a', 'coral', '#ff7a8a'), M('ميناء الفجر', '#4a6fa8', '#b8c8ee', 'waves', 'wood', '#ffb03a', 'crate')],
    minefield: [M('أرض موحلة', '#7a6038', '#6a5230', 'mud', 'wood', '#d6453c', 'tent', '#6f7c45'), M('رمال', '#d6b476', '#c4a064', 'grain', 'sandstone', '#d6453c', 'cactus'), M('حقل الثلج', '#e3eef8', '#ccdcec', 'blots', 'ice', '#d6453c', 'pine')]
  };

  const cache = new Map();
  function canvas(key, W, H, draw) {
    if (cache.has(key)) return cache.get(key);
    const d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(W * d)); cv.height = Math.max(1, Math.round(H * d));
    const c = cv.getContext('2d'); c.scale(d, d); draw(c);
    if (cache.size > 30) cache.delete(cache.keys().next().value);
    cache.set(key, cv); return cv;
  }
  const decorate = (c, kind, x, y, s, col, k) => {
    if (PROP[kind]) PROP[kind](c, x, y, s, col || '#ff5263', k);
    else if (window.Gfx.DECO[kind]) window.Gfx.DECO[kind](c, x, y, s, col || (kind === 'tree' ? '#3f9a4d' : kind === 'building' ? '#6a5cff' : undefined), k);
  };
  function paint(m, W, H, seed) {
    return canvas([m.name[0], W, H].join(), W, H, (c) => {
      const R = seeded(31 + seed * 97);
      c.fillStyle = m.g; c.fillRect(0, 0, W, H);
      FLOOR[m.floor](c, W, H, m.g2, R);
      if (m.mark) MARK[m.mark](c, W, H);
      if (m.deco) [[.05, .1], [.95, .16], [.03, .3], [.97, .42], [.04, .58], [.96, .66], [.03, .8], [.97, .86], [.3, .995], [.72, .995]].forEach(([x, y], k) => decorate(c, m.deco, x * W + (R() - .5) * 8, y * H + (R() - .5) * 18, .6 + R() * .3, m.col, k));
      const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .72);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,35,.34)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    });
  }
  // تحول قائمة خرائط إلى «مشهد» تفهمه الألعاب
  const scene = (list) => ({ list, names: list.map((m) => m.name), bg: (k, W, H) => paint(list[k], W, H, k), theme: (k) => ({ accent: list[k].accent, g: list[k].g, wall: list[k].wall }) });

  return { SETS, scene, canvas, decorate, seeded, FLOOR, INK };
})();
