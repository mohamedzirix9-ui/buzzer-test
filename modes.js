/* كرة القدم، الغولف، صيد الدجاج، الشبح، الزومبي، مطاردة الشرطة */
(window.PartyExtra = window.PartyExtra || []).push(function (A) {
  'use strict';
  const { add, N, tr, disc, rr, poly, ring, text, star, ART, SFX, rand, rnd, clamp, dist, nearest, put, others, touch, roam, INK, COL, Maps, G } = A;
  const TAU = Math.PI * 2;
  const el = (c, x, y, rx, ry, f, a) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a || 0, 0, TAU); c.fillStyle = f; c.fill(); };
  const line = (c, x1, y1, x2, y2, w, col) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };

  // ================= كرة القدم =================
  const P_ = (ar, o) => Object.assign({ name: [ar, ar, ar], grass: '#3f9f4a', stripe: '#48ad53', out: '#2b2350', lines: 'rgba(255,255,255,.9)', around: 'crowd', post: '#fff' }, o);
  const PITCHES = [
    P_('الملعب الكبير', {}),
    P_('ملعب الشاطئ', { grass: '#efd08a', stripe: '#eac87c', out: '#2bb5d8', around: 'beach', lines: 'rgba(255,255,255,.95)' }),
    P_('ملاعب البرازيل', { grass: '#c98a4f', stripe: '#c18146', out: '#3f8f52', around: 'favela', post: '#ffd23f' }),
    P_('كرة الشارع', { grass: '#5b5a68', stripe: '#565563', out: '#8a4a3c', around: 'street', lines: '#ffd23f' }),
    P_('ليلة النهائي', { grass: '#1f7a45', stripe: '#24874d', out: '#131031', around: 'night' }),
    P_('صالة الفوتسال', { grass: '#c98f52', stripe: '#c28649', out: '#2f4a7a', around: 'hall' }),
    P_('ملعب الثلج', { grass: '#e4f1fb', stripe: '#d8e9f7', out: '#5f7aa8', around: 'snow', lines: '#d6453c', post: '#d6453c' }),
    P_('سطح العمارة', { grass: '#3d8a72', stripe: '#398069', out: '#4a4c66', around: 'roof' }),
    P_('ملعب الوحل', { grass: '#6e7a34', stripe: '#66702f', out: '#4a3a24', around: 'mud' }),
    P_('ملعب الرمال الذهبية', { grass: '#d8a25a', stripe: '#d29a50', out: '#8a4f2c', around: 'desert' })
  ];
  const field = (W, H) => ({ x0: W * .075, x1: W * .925, y0: H * .065, y1: H * .935 });
  function crowd(c, x, y, w, h, R) {
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y, w, h);
    for (let j = y + 5; j < y + h - 2; j += 8) for (let i = x + 4; i < x + w - 2; i += 7.5) { disc(c, i + R() * 2, j, 2.8, ['#ff4d5e', '#2f9bff', '#ffd23f', '#fffaf2', '#2fc765', '#b58cff'][Math.floor(R() * 6)], 0); }
  }
  function goalNet(c, cx, y, gw, depth, dir, col) {
    const y2 = y + dir * depth, x = cx - gw / 2;
    c.fillStyle = 'rgba(20,14,45,.35)'; c.fillRect(x, Math.min(y, y2), gw, depth);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1;
    for (let i = 0; i <= gw; i += 8) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y2); c.stroke(); }
    for (let j = 0; j <= depth; j += 7) { c.beginPath(); c.moveTo(x, y + dir * j); c.lineTo(x + gw, y + dir * j); c.stroke(); }
    [[x, y, x, y2], [x, y2, x + gw, y2], [x + gw, y2, x + gw, y]].forEach(([a, b, d, e]) => { line(c, a, b, d, e, 7, INK); line(c, a, b, d, e, 4, col); });
    [x, x + gw].forEach((px) => { disc(c, px, y, 5, col, 2.5); });
  }
  const pitch = (k, W, H, goalW) => Maps.canvas(['pitch', k, W, H].join(), W, H, (c) => {
    const T = PITCHES[k], F = field(W, H), R = Maps.seeded(7 + k * 41), fw = F.x1 - F.x0, fh = F.y1 - F.y0, gw = goalW || W * .46;
    c.fillStyle = T.out; c.fillRect(0, 0, W, H);
    const a = T.around;
    if (a === 'crowd' || a === 'night' || a === 'hall') { crowd(c, 0, 0, F.x0 - 5, H, R); crowd(c, F.x1 + 5, 0, W - F.x1 - 5, H, R); }
    c.save(); c.beginPath(); c.rect(F.x0, F.y0, fw, fh); c.clip();
    c.fillStyle = T.grass; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i += 2) { c.fillStyle = T.stripe; if (a === 'hall') c.fillRect(F.x0 + i * fw / 12, F.y0, fw / 12, fh); else c.fillRect(F.x0, F.y0 + i * fh / 12, fw, fh / 12); }
    if (a === 'beach' || a === 'desert') Maps.FLOOR.grain(c, W, H, 'rgba(160,110,40,.35)', R);
    if (a === 'favela' || a === 'mud') Maps.FLOOR.mud(c, W, H, 'rgba(90,55,25,.25)', R);
    if (a === 'street') { Maps.FLOOR.grain(c, W, H, 'rgba(0,0,0,.25)', R); for (let i = 0; i < 7; i++) { const x = F.x0 + R() * fw, y = F.y0 + R() * fh; line(c, x, y, x + 20, y + 14, 1.5, 'rgba(0,0,0,.35)'); line(c, x + 20, y + 14, x + 26, y + 36, 1.5, 'rgba(0,0,0,.35)'); } }
    if (a === 'snow') Maps.FLOOR.blots(c, W, H, 'rgba(255,255,255,.7)', R);
    c.restore();
    // خطوط الملعب
    c.strokeStyle = T.lines; c.lineWidth = 3; c.strokeRect(F.x0, F.y0, fw, fh);
    line(c, F.x0, H / 2, F.x1, H / 2, 3, T.lines); ring(c, W / 2, H / 2, W * .15, T.lines, 3); disc(c, W / 2, H / 2, 4, T.lines, 0);
    [[F.y0, 1], [F.y1, -1]].forEach(([y, d]) => { c.strokeRect(W / 2 - gw * .72, d > 0 ? y : y - fh * .14, gw * 1.44, fh * .14); c.strokeRect(W / 2 - gw * .42, d > 0 ? y : y - fh * .055, gw * .84, fh * .055); disc(c, W / 2, y + d * fh * .1, 3, T.lines, 0); });
    [[F.x0, F.y0, 0], [F.x1, F.y0, 1], [F.x1, F.y1, 2], [F.x0, F.y1, 3]].forEach(([x, y, q]) => { c.beginPath(); c.arc(x, y, 10, q * Math.PI / 2, (q + 1) * Math.PI / 2); c.stroke(); });
    // ما حول الملعب
    const side = (fn, n) => { for (let i = 0; i < n; i++) { const y = H * (.08 + i * .9 / n) + 20; fn(i % 2 ? F.x0 * .5 : W - (W - F.x1) * .5, y + R() * 16, i); } };
    if (a === 'beach') { side((x, y, i) => Maps.decorate(c, i % 3 ? 'palm' : 'umbrella', x, y, .6, i % 2 ? '#ff5263' : '#2f9bff'), 10); }
    if (a === 'favela') { side((x, y, i) => Maps.decorate(c, 'house', x, y, .72, '', i), 14); for (let x = 20; x < W; x += 46) Maps.decorate(c, 'house', x, F.y0 - 6, .6, '', Math.round(x)); c.clearRect(W / 2 - gw / 2 - 6, 0, gw + 12, F.y0); c.fillStyle = T.out; c.fillRect(W / 2 - gw / 2 - 6, 0, gw + 12, F.y0); }
    if (a === 'street') { [[0, F.x0 - 6], [F.x1 + 6, W - F.x1 - 6]].forEach(([x, w]) => { c.save(); c.beginPath(); c.rect(x, 0, w, H); c.clip(); c.fillStyle = '#a4533f'; c.fillRect(x, 0, w, H); Maps.FLOOR.bricks(c, W, H, '#d9a08a'); ['#2fe0ff', '#ffd23f', '#ff5aaa', '#8fff6a'].forEach((col, i) => el(c, x + w / 2, H * (.2 + i * .22), w * .42, 22, col, .6)); c.restore(); line(c, x ? x : w, 0, x ? x : w, H, 3, INK); }); }
    if (a === 'night') [[14, 16], [W - 14, 16], [14, H - 16], [W - 14, H - 16]].forEach(([x, y]) => { el(c, x, y, 60, 60, 'rgba(255,250,200,.16)'); disc(c, x, y, 9, '#fffbe0', 2.5); });
    if (a === 'snow') side((x, y) => Maps.decorate(c, 'pine', x, y, .65), 12);
    if (a === 'roof') { side((x, y, i) => Maps.decorate(c, i % 3 ? 'building' : 'crate', x, y, .55, '#6a5cff'), 10); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let x = 0; x < W; x += 9) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 9, F.y0 - 4); c.moveTo(x, H); c.lineTo(x + 9, F.y1 + 4); c.stroke(); } }
    if (a === 'mud') side((x, y, i) => Maps.decorate(c, i % 2 ? 'tyres' : 'bush', x, y, .6, '#ffd23f'), 10);
    if (a === 'desert') side((x, y, i) => Maps.decorate(c, i % 3 ? 'cactus' : 'tent', x, y, .6, '#c9563f'), 10);
    if (a === 'hall') { for (let i = 0; i < 2; i++) rr(c, F.x0 - 4, i ? F.y1 + 4 : F.y0 - 8, fw + 8, 4, 2, '#ffd23f', 0); }
    // المرميان
    const depth = Math.min(F.y0 - 5, 34);
    goalNet(c, W / 2, F.y0, gw, depth, -1, T.post); goalNet(c, W / 2, F.y1, gw, depth, 1, T.post);
    [[F.y0 - depth - 3, COL[1]], [F.y1 + depth + 1, COL[0]]].forEach(([y, col]) => { c.fillStyle = col; c.fillRect(W / 2 - gw / 2, clamp(y, 0, H - 3), gw, 3); });
  });
  add('soccer', N('كرة القدم', 'Football', 'Soccer'), N('سجل في مرمى الخصم. الأزرق والأخضر يهاجمان للأعلى.', 'Marque dans le but adverse. Bleu et vert attaquent en haut.', 'Score in the rival goal. Blue and green attack up.'), {
    target: 3, act: N('سدّد', 'TIRE', 'KICK'), walls: false, open: true,
    scene: { names: PITCHES.map((p) => p.name), theme: () => ({ accent: '#ffd23f', g: '#3f9f4a', wall: 'metal' }), bg: (k, W, H) => pitch(k, W, H) },
    init(s) { s.F = field(s.W, s.H); s.goal = s.W * .46; s.ball = { x: s.W / 2, y: s.H / 2, vx: 0, vy: 0, a: 0 }; s.cheer = 0; },
    step(s, dt) {
      const b = s.ball, br = s.r * .8, F = s.F, drag = Math.pow(s.m === 8 ? .18 : s.m === 6 ? .8 : .45, dt);
      s.alive().forEach((p) => { p.x = clamp(p.x, F.x0, F.x1); p.y = clamp(p.y, F.y0, F.y1); });
      if (s.cheer > 0) { s.cheer -= dt; if (s.cheer <= 0) { Object.assign(b, { x: s.W / 2, y: s.H / 2, vx: 0, vy: 0 }); s.P.forEach((p) => { p.x = s.W * (p.id > 1 ? .7 : .3); p.y = s.H * (p.id % 2 ? .18 : .82); p.vx = p.vy = 0; }); } }
      b.vx *= drag; b.vy *= drag; b.x += b.vx * dt; b.y += b.vy * dt; b.a += Math.hypot(b.vx, b.vy) * dt / br * .4;
      if (s.cheer > 0) { b.x = clamp(b.x, s.W / 2 - s.goal / 2 + br, s.W / 2 + s.goal / 2 - br); b.y = b.y < s.H / 2 ? clamp(b.y, F.y0 - 24, F.y0) : clamp(b.y, F.y1, F.y1 + 24); return; }
      s.alive().forEach((p) => {
        const dx = b.x - p.x, dy = b.y - p.y, l = Math.hypot(dx, dy) || 1, kick = p.in.tap && l < s.r * 2.8;
        if (l < s.r + br || kick) { const nx = dx / l, ny = dy / l, v = Math.max(Math.hypot(p.vx, p.vy) * 1.25, s.W * .3) * (kick ? 2.7 : 1); b.vx = nx * v; b.vy = ny * v; if (l < s.r + br) { b.x = p.x + nx * (s.r + br); b.y = p.y + ny * (s.r + br); } SFX.hit(); }
      });
      const inGoal = Math.abs(b.x - s.W / 2) < s.goal / 2 - br * .4;
      if (b.x < F.x0 + br) { b.x = F.x0 + br; b.vx = Math.abs(b.vx) * .8; } if (b.x > F.x1 - br) { b.x = F.x1 - br; b.vx = -Math.abs(b.vx) * .8; }
      if (!inGoal) { if (b.y < F.y0 + br) { b.y = F.y0 + br; b.vy = Math.abs(b.vy) * .8; } if (b.y > F.y1 - br) { b.y = F.y1 - br; b.vy = -Math.abs(b.vy) * .8; } }
      if ((b.x < F.x0 + br * 2.5 || b.x > F.x1 - br * 2.5) && (b.y < F.y0 + br * 2.5 || b.y > F.y1 - br * 2.5)) { b.vx += (s.W / 2 - b.x) * dt * 3; b.vy += (s.H / 2 - b.y) * dt * 3; }
      if (b.y < F.y0 - br * .3 || b.y > F.y1 + br * .3) {
        const team = b.y < s.H / 2 ? 0 : 1, scorers = s.P.filter((p) => p.id % 2 === team), who = scorers.slice().sort((a, q) => dist(a, b) - dist(q, b))[0] || s.P[0];
        s.cheer = 1.6; b.vx *= .2; b.vy *= .2;
        s.say({ x: s.W / 2, y: s.H / 2 }, tr(N('هدف!', 'But !', 'Goal!')), who.col);
        for (let k = 0; k < 5; k++) s.burst(s.W * (.2 + k * .15), b.y, ['#ffd23f', '#fff', who.col][k % 3], 18);
        scorers.forEach((p) => { if (p !== who) p.pts++; }); s.add(who, 1);
      }
    },
    over(s, c) { window.Gfx.ball(c, s.ball.x, s.ball.y, s.r * .8, s.ball.a); if (s.cheer > 0) text(c, tr(N('هدف!', 'BUT !', 'GOAL!')), s.W / 2, s.H / 2, 52, '#ffd23f'); },
    ai(s, p) {
      const b = s.ball, gy = p.id % 2 ? s.H : 0, dx = b.x - s.W / 2, dy = b.y - gy, l = Math.hypot(dx, dy) || 1;
      if (p.id > 1 && s.P.length > 2 && Math.abs(b.y - (p.id % 2 ? 0 : s.H)) > s.H * .5) return { x: b.x, y: p.id % 2 ? s.H * .25 : s.H * .75 };
      const behind = { x: b.x + dx / l * s.r * 2, y: b.y + dy / l * s.r * 2 };
      const ready = (p.id % 2 ? p.y < b.y : p.y > b.y) && Math.abs(p.x - b.x) < s.r * 2.5;
      return ready ? { x: b.x, y: b.y, act: true } : behind;
    }
  });

  // ================= الغولف: ملاعب بعوائق ورمل وماء وطاحونة =================
  // rails: حواجز خشبية، sand رمل، water ماء، mill طاحونة تدور، pads مخدات ترد الكرة، slope منحدر
  const C_ = (ar, o) => Object.assign({ name: [ar, ar, ar], green: '#55b552', g2: '#5fc25b', out: '#24663a', rails: [], sand: [], water: [], pads: [], mill: null, slope: [], holes: [[.5, .16], [.24, .24], [.76, .22]] }, o);
  const COURSES = [
    C_('طاحونة الهواء', { mill: [.5, .36], rails: [[.08, .5, .3, .025], [.62, .5, .3, .025]], sand: [[.2, .66, .11], [.8, .34, .09]] }),
    C_('بحيرة الوسط', { water: [[.5, .46, .22, .09]], sand: [[.16, .28, .1], [.84, .66, .1]], pads: [[.14, .46], [.86, .46]], green: '#63b84a', g2: '#6cc453' }),
    C_('متاهة الخشب', { rails: [[0, .34, .66, .025], [.34, .52, .66, .025], [0, .68, .66, .025]], holes: [[.5, .15], [.2, .14], [.8, .14]], green: '#3f9f6a', g2: '#46aa73' }),
    C_('صحراء الرمال', { green: '#dcb36a', g2: '#e3bd76', out: '#a8713c', sand: [[.3, .4, .16], [.72, .52, .15], [.4, .68, .11]], rails: [[.4, .28, .2, .025]], pads: [[.75, .32]] }),
    C_('كرات المطاط', { pads: [[.3, .36], [.7, .36], [.5, .48], [.3, .62], [.7, .62]], green: '#5b5fc8', g2: '#656ad4', out: '#2a2466' }),
    C_('منحدر الجبل', { slope: [[.08, .34, .38, .26, 1, 0], [.54, .34, .38, .26, -1, 0]], water: [[.5, .3, .08, .05]], rails: [[.47, .42, .06, .18]] }),
    C_('جزيرة الثلج', { green: '#dcecf8', g2: '#e9f4fc', out: '#3a6f9a', water: [[.18, .45, .16, .08], [.82, .45, .16, .08]], mill: [.5, .5], holes: [[.5, .16], [.3, .2], [.7, .2]] }),
    C_('بركان الغولف', { green: '#6a4a52', g2: '#74525a', out: '#2a1218', water: [[.28, .42, .13, .06], [.72, .58, .13, .06]], mill: [.5, .34], lava: 1, pads: [[.18, .62], [.82, .36]] })
  ];
  const px = (s, a) => ({ x: s.W * a[0], y: s.H * a[1] });
  const golfBg = (k, W, H) => Maps.canvas(['golf', k, W, H].join(), W, H, (c) => {
    const C = COURSES[k], R = Maps.seeded(5 + k * 29);
    c.fillStyle = C.out; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) Maps.decorate(c, k === 3 ? 'cactus' : k === 6 ? 'pine' : k === 7 ? 'rock' : 'tree', i % 2 ? 8 + R() * 8 : W - 8 - R() * 8, (i / 26) * H + 20, .5 + R() * .2, k === 7 ? '#3a2026' : '#3f9a4d');
    const m = W * .065;
    rr(c, m - 6, 8, W - m * 2 + 12, H - 16, 40, '#b9793f', 3); rr(c, m, 14, W - m * 2, H - 28, 34, C.green, 2.5);
    c.save(); c.beginPath(); c.roundRect(m, 14, W - m * 2, H - 28, 34); c.clip();
    for (let y = 14; y < H; y += 60) { c.fillStyle = C.g2; c.fillRect(m, y, W, 30); }
    C.sand.forEach(([x, y, r]) => { el(c, x * W, y * H, r * W * 1.1, r * W * .85, '#c9a152'); el(c, x * W, y * H, r * W, r * W * .75, '#f1d592'); for (let i = 0; i < 30; i++) el(c, x * W + (R() - .5) * r * W * 1.4, y * H + (R() - .5) * r * W, 1.3, 1.3, 'rgba(150,110,40,.5)'); });
    C.water.forEach(([x, y, rx, ry]) => { el(c, x * W, y * H, rx * W + 5, ry * H + 5, '#d9c48a'); el(c, x * W, y * H, rx * W, ry * H, C.lava ? '#ff6a1a' : '#2f9fd6'); el(c, x * W - rx * W * .3, y * H - ry * H * .3, rx * W * .35, ry * H * .18, C.lava ? '#ffd23f' : 'rgba(255,255,255,.45)'); });
    C.slope.forEach(([x, y, w, h, dx]) => { c.fillStyle = 'rgba(20,60,20,.18)'; c.fillRect(x * W, y * H, w * W, h * H); for (let j = .15; j < 1; j += .25) for (let i = .2; i < 1; i += .3) { const X = (x + w * i) * W, Y = (y + h * j) * H; line(c, X - dx * 6, Y - 7, X + dx * 4, Y, 3, 'rgba(255,255,255,.5)'); line(c, X + dx * 4, Y, X - dx * 6, Y + 7, 3, 'rgba(255,255,255,.5)'); } });
    c.restore();
    // منطقة البداية
    [[.3, .9], [.7, .9], [.3, .1], [.7, .1]].slice(0, 2).forEach(([x, y]) => rr(c, x * W - 22, y * H - 16, 44, 32, 8, 'rgba(255,255,255,.18)', 0));
  });
  add('golf', N('الغولف', 'Mini-golf', 'Mini golf'), N('اسحب العصا إلى الخلف واترك. أول من يدخل الحفرة يأخذ النقطة.', 'Tire le joystick en arrière puis lâche. Premier dans le trou.', 'Pull back and release. First ball in the hole scores.'), {
    target: 3, ghostly: false, walls: false, open: true, bounce: .9,
    scene: { names: COURSES.map((p) => p.name), theme: () => ({ accent: '#ffd23f', g: '#55b552', wall: 'wood' }), bg: golfBg },
    rails(s) { const C = COURSES[s.m]; return C.rails.map(([x, y, w, h]) => ({ x: x * s.W + (x ? 0 : s.W * .065), y: y * s.H, w: w * s.W - (x && x + w < 1 ? 0 : s.W * .065), h: h * s.H })); },
    tee: (s, p) => ({ x: s.W * [.3, .5, .7, .42][p.id], y: s.H * [.9, .93, .9, .85][p.id] }),
    init(s) { s.C = COURSES[s.m]; s.walls = this.rails(s); s.hn = 0; s.win = 0; s.hole = px(s, s.C.holes[0]); s.P.forEach((p) => { Object.assign(p, this.tee(s, p)); p.last = { x: p.x, y: p.y }; p.wait = rand(.6, 1.5); p.shots = 0; }); },
    move(s, p, dt) {
      const C = s.C, still = Math.hypot(p.vx, p.vy) < 14, m = s.W * .065 + s.r;
      if (s.win > 0) return;
      if (still) {
        p.vx = p.vy = 0; p.last = { x: p.x, y: p.y };
        if (p.ai) {
          p.wait -= dt;
          if (p.wait <= 0) {
            // يجرب عدة زوايا ويختار التي لا يعترضها حاجز أو ماء
            const base = Math.atan2(s.hole.y - p.y, s.hole.x - p.x), d = dist(p, s.hole);
            const clear = (a, len) => { for (let t = s.r * 2; t < len; t += s.r) { const x = p.x + Math.cos(a) * t, y = p.y + Math.sin(a) * t; if (x < m || x > s.W - m || y < 20 || y > s.H - 20) return false; if (s.walls.some((w) => x > w.x - s.r && x < w.x + w.w + s.r && y > w.y - s.r && y < w.y + w.h + s.r)) return false; if (C.water.some(([wx, wy, rx, ry]) => ((x - wx * s.W) / (rx * s.W)) ** 2 + ((y - wy * s.H) / (ry * s.H)) ** 2 < 1.15)) return false; } return true; };
            let a = base, len = d;
            if (!clear(base, d)) { const found = [.3, -.3, .6, -.6, .95, -.95, 1.3, -1.3].map((o) => base + o).find((v) => clear(v, Math.min(d, s.H * .3))); if (found !== undefined) { a = found; len = s.H * .28; } }
            const err = [.28, .13, .04][s.lvl]; a += rand(-err, err);
            const v = Math.min(s.H * 1.35, len * 1.3 + s.H * .08) * rand(.92, 1.08); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.wait = [1.3, .9, .5][s.lvl] + rand(0, .6); p.shots++; SFX.hit();
          }
        } else if (p.in.rel) { const l = Math.hypot(p.in.rel.x, p.in.rel.y); if (l > .15) { p.vx = -p.in.rel.x * s.H * 1.35; p.vy = -p.in.rel.y * s.H * 1.35; p.shots++; SFX.hit(); } }
      }
      for (let k = 0; k < 4; k++) {
        p.x += p.vx * dt / 4; p.y += p.vy * dt / 4;
        if (p.x < m || p.x > s.W - m) { p.vx *= -.8; p.x = clamp(p.x, m, s.W - m); SFX.hit(); }
        if (p.y < 14 + s.r || p.y > s.H - 14 - s.r) { p.vy *= -.8; p.y = clamp(p.y, 14 + s.r, s.H - 14 - s.r); SFX.hit(); }
        s.wallHit(p, s.r * .75);
        C.pads.forEach((a) => { const q = px(s, a), l = dist(p, q), min = s.r * 2.2; if (l < min && l > 0) { const nx = (p.x - q.x) / l, ny = (p.y - q.y) / l, v = Math.max(s.H * .45, Math.hypot(p.vx, p.vy) * 1.05); p.x = q.x + nx * min; p.y = q.y + ny * min; p.vx = nx * v; p.vy = ny * v; SFX.hit(); s.burst(q.x, q.y, '#ff6fae', 6); } });
        if (C.mill) { const o = px(s, C.mill), a = s.time * 1.5, L = s.W * .19; [0, 1, 2, 3].forEach((i) => { const ux = Math.cos(a + i * Math.PI / 2), uy = Math.sin(a + i * Math.PI / 2), t = clamp((p.x - o.x) * ux + (p.y - o.y) * uy, 0, L), x = o.x + ux * t, y = o.y + uy * t, l = Math.hypot(p.x - x, p.y - y); if (l < s.r * 1.1) { const nx = (p.x - x) / (l || 1), ny = (p.y - y) / (l || 1); p.x = x + nx * s.r * 1.15; p.y = y + ny * s.r * 1.15; const v = p.vx * nx + p.vy * ny, push = t * 1.5; p.vx += nx * (Math.max(0, -v) * 1.7 + push * .8); p.vy += ny * (Math.max(0, -v) * 1.7 + push * .8); SFX.hit(); } }); }
      }
      const inSand = C.sand.some(([x, y, r]) => ((p.x - x * s.W) / (r * s.W)) ** 2 + ((p.y - y * s.H) / (r * s.W * .75)) ** 2 < 1);
      C.slope.forEach(([x, y, w, h, dx]) => { if (p.x > x * s.W && p.x < (x + w) * s.W && p.y > y * s.H && p.y < (y + h) * s.H) p.vx += dx * s.W * .55 * dt; });
      const drag = Math.pow(inSand ? .02 : .32, dt); p.vx *= drag; p.vy *= drag;
      if (C.water.some(([x, y, rx, ry]) => ((p.x - x * s.W) / (rx * s.W)) ** 2 + ((p.y - y * s.H) / (ry * s.H)) ** 2 < 1)) { s.burst(p.x, p.y, C.lava ? '#ff9a3d' : '#bfe8ff', 16); s.say(p, C.lava ? '!' : 'SPLASH', '#bfe8ff'); SFX.bad(); Object.assign(p, p.last, { vx: 0, vy: 0, wait: .9 }); }
      const d = dist(p, s.hole);
      if (d < s.r * 2.6 && d > 1) { p.vx += (s.hole.x - p.x) / d * s.W * .6 * dt; p.vy += (s.hole.y - p.y) / d * s.W * .6 * dt; }
      if (d < s.r * 1.25 && Math.hypot(p.vx, p.vy) < s.H * .75) {
        s.win = 1.6; s.winner = p; p.vx = p.vy = 0; p.x = s.hole.x; p.y = s.hole.y;
        for (let k = 0; k < 4; k++) s.burst(s.hole.x, s.hole.y, ['#ffd23f', '#fff', p.col][k % 3], 20);
        s.add(p, 1); SFX.good();
      }
    },
    step(s, dt) {
      if (s.win > 0) { s.win -= dt; if (s.win <= 0) { s.hn++; s.hole = px(s, s.C.holes[s.hn % s.C.holes.length]); s.P.forEach((p) => { Object.assign(p, this.tee(s, p), { vx: 0, vy: 0, wait: rand(.6, 1.4) }); p.last = { x: p.x, y: p.y }; }); } }
    },
    under(s, c) {
      const h = s.hole;
      disc(c, h.x, h.y, s.r * 2.1, 'rgba(255,255,255,.3)', 0); disc(c, h.x, h.y, s.r * 1.25, INK);
      s.C.pads.forEach((a) => { const q = px(s, a); disc(c, q.x, q.y + 3, s.r * 1.4, 'rgba(0,0,0,.3)', 0); disc(c, q.x, q.y, s.r * 1.35, '#ff6fae'); disc(c, q.x, q.y, s.r * .7, '#fff', 2); });
    },
    cars: false,
    draw(s, c) {
      const h = s.hole;
      if (s.C.mill) { const o = px(s, s.C.mill), a = s.time * 1.5, L = s.W * .19; [0, 1, 2, 3].forEach((i) => { c.save(); c.translate(o.x, o.y); c.rotate(a + i * Math.PI / 2); rr(c, 4, -s.r * .55, L - 4, s.r * 1.1, 5, i % 2 ? '#fffaf2' : '#e2483f', 2.5); c.restore(); }); disc(c, o.x, o.y, s.r * 1.2, '#b9793f'); disc(c, o.x, o.y, s.r * .4, '#ffd23f', 2); }
      if (!s.win) { rr(c, h.x - 2, h.y - 44, 4, 44, 1, '#fff', 2); poly(c, [[h.x + 2, h.y - 44], [h.x + 26, h.y - 36 + Math.sin(s.t * 5) * 2], [h.x + 2, h.y - 27]], '#ff4d5e'); }
    },
    over(s, c) {
      s.P.forEach((p) => {
        const still = Math.hypot(p.vx, p.vy) < 14;
        if (!p.ai && still && (p.in.x || p.in.y)) {
          const pow = Math.min(1, Math.hypot(p.in.x, p.in.y));
          let x = p.x, y = p.y, vx = -p.in.x * s.H * 1.35, vy = -p.in.y * s.H * 1.35;
          for (let i = 0; i < 9; i++) { for (let k = 0; k < 3; k++) { x += vx / 40; y += vy / 40; const d = Math.pow(.32, 1 / 40); vx *= d; vy *= d; } disc(c, x, y, Math.max(2, 5 - i * .35), p.col, 1.5); }
          rr(c, p.x - 22, p.y + s.r * 1.6, 44, 7, 3, '#fff', 2); rr(c, p.x - 20, p.y + s.r * 1.6 + 2, 40 * pow, 3, 1, pow > .75 ? '#ff4d5e' : '#2fc765', 0);
        }
        el(c, p.x + 2, p.y + s.r * .5, s.r * .8, s.r * .4, 'rgba(0,0,0,.25)');
        disc(c, p.x, p.y, s.r * .85, p.col, 2.5); disc(c, p.x - s.r * .25, p.y - s.r * .3, s.r * .25, 'rgba(255,255,255,.75)', 0);
        if (still && !s.win) { ring(c, p.x, p.y, s.r * 1.35 + Math.sin(s.t * 6) * 2, p.col, 2.5); p.R.draw(c, p.x - s.r * 2, p.y + s.r, s.r * 3, false, false, 0); }
      });
      if (s.win > 0) text(c, tr(N('في الحفرة!', 'Dans le trou !', 'In the hole!')), s.W / 2, s.H / 2, 36, s.winner.col);
    },
    ai: () => null
  });

  // ================= صيد الدجاج: كل لاعب وله مزرعته =================
  const homes = (s, p) => ({ x: s.W * [.17, .83, .83, .17][p.id], y: s.H * [.88, .12, .88, .12][p.id] });
  const hen = (s, gold) => ({ x: rand(s.W * .25, s.W * .75), y: rand(s.H * .3, s.H * .7), vx: 0, vy: 0, k: rnd(12), gold: gold === undefined ? Math.random() < .12 : gold });
  const drawHen = (s, c, x, y, d, gold) => { if (gold) disc(c, x, y, s.r * 1.4, 'rgba(255,210,63,.5)', 0); ART.chicken(c, x, y, s.r * .8, d); if (gold) star(c, x, y - s.r * 1.9, s.r * .4, '#ffd23f'); };
  add('chickens', N('صيد الدجاج', 'Les poules', 'Catch the chickens'), N('أمسك دجاجة واحدة وخذها إلى مزرعتك. الذهبية بنقطتين.', 'Attrape une poule et porte-la à ta ferme. Dorée = 2.', 'Catch one chicken and carry it to your farm. Gold is 2.'), {
    target: 6, walls: false,
    scene: Maps.scene(Maps.SETS.chickens),
    init(s) { s.items = [hen(s, false), hen(s, false), hen(s, false), hen(s, true), hen(s, false)]; s.P.forEach((p) => { p.hen = null; p.farm = []; p.boost = 1; }); },
    step(s, dt) {
      while (s.items.length < 5) s.items.push(hen(s));
      s.items.forEach((it) => {
        const o = nearest(it, s.alive().filter((p) => !p.hen));
        let ax = Math.cos(it.k + s.t * 1.3), ay = Math.sin(it.k * 2 + s.t);
        if (o && dist(it, o) < s.W * .24) { const l = dist(it, o) || 1; ax = (it.x - o.x) / l * 2.2 + Math.sin(s.t * 5 + it.k) * .8; ay = (it.y - o.y) / l * 2.2 + Math.cos(s.t * 5 + it.k) * .8; }
        const v = s.W * (it.gold ? .22 : .16);
        it.vx += (ax * v - it.vx) * dt * 3; it.vy += (ay * v - it.vy) * dt * 3; it.x = clamp(it.x + it.vx * dt, s.r * 2, s.W - s.r * 2); it.y = clamp(it.y + it.vy * dt, s.r * 2, s.H - s.r * 2);
      });
      s.alive().forEach((p) => {
        if (!p.hen) { if (p.stun > 0 || p.safe > 0) return; const k = s.items.findIndex((it) => touch(s, p, it, s.r * .6)); if (k >= 0) { p.hen = s.items.splice(k, 1)[0]; p.boost = .86; p.safe = .5; SFX.tap(); } return; }
        if (dist(p, homes(s, p)) < s.r * 3) { const n = p.hen.gold ? 2 : 1; p.farm.push({ gold: p.hen.gold, x: rand(-1.6, 1.6), y: rand(-1.2, 1.2) }); s.say(p, '+' + n, p.col); p.hen = null; p.boost = 1; SFX.good(); s.add(p, n); }
      });
    },
    onTouch(s, a, b) {
      [[a, b], [b, a]].forEach(([p, o]) => { if (p.hen && !o.hen && p.safe <= 0) { s.items.push(Object.assign(p.hen, { x: p.x, y: p.y, vx: (p.x - o.x) * 8, vy: (p.y - o.y) * 8 })); p.hen = null; p.boost = 1; p.safe = 1; s.stun(p, .5); SFX.bad(); } });
    },
    under(s, c) {
      s.P.forEach((p) => {
        const h = homes(s, p), w = s.r * 6.4, ht = s.r * 5.4, x = h.x - w / 2, y = h.y - ht / 2;
        rr(c, x, y, w, ht, 10, '#c9a46a', 2.5); for (let i = 0; i < 26; i++) line(c, x + 6 + (i * 37 % 100) / 100 * (w - 12), y + 8 + (i * 61 % 100) / 100 * (ht - 16), x + 12 + (i * 37 % 100) / 100 * (w - 12), y + 5 + (i * 61 % 100) / 100 * (ht - 16), 2, '#f0d27a');
        [y, y + ht].forEach((yy) => { rr(c, x, yy - 3, w, 5, 2, '#fffaf2', 1.5); for (let i = 0; i <= 6; i++) rr(c, x + i * (w - 5) / 6, yy - 8, 5, 14, 2, '#fffaf2', 1.5); });
        [x, x + w - 5].forEach((xx) => rr(c, xx, y, 5, ht, 2, '#fffaf2', 1.5));
        const up = p.id % 2, ry = up ? y + ht + 4 : y - 4, dir = up ? 1 : -1;
        poly(c, [[h.x - s.r * 2, ry], [h.x, ry + dir * s.r * 1.6], [h.x + s.r * 2, ry]], p.col);
        p.farm.slice(-8).forEach((f) => drawHen(s, c, h.x + f.x * s.r * 1.3, h.y + f.y * s.r * 1.3, f.x, f.gold));
      });
    },
    draw(s, c) { s.items.forEach((it) => { el(c, it.x, it.y + s.r * .8, s.r * .8, s.r * .3, 'rgba(0,0,0,.22)'); drawHen(s, c, it.x, it.y + Math.sin(s.t * 9 + it.k) * 2, it.vx, it.gold); }); },
    over(s, c) { s.alive().forEach((p) => { if (p.hen) drawHen(s, c, p.x, p.y - s.r * 3.4 + Math.sin(s.t * 14) * 2, p.vx, p.hen.gold); }); },
    ai(s, p) { if (p.hen) return homes(s, p); const prey = others(s, p).find((q) => q.hen && dist(q, p) < s.W * [.15, .3, .45][s.lvl]); return prey || nearest(p, s.items) || roam(s, p); }
  });

  // ================= الشبح والزومبي: من يُمسك يتحول ويصير صياداً =================
  function zombieBody(s, c, x, y, r, col, t, face) {
    const sw = Math.sin(t * 7) * r * .3, d = face < 0 ? -1 : 1;
    el(c, x, y + r * .9, r, r * .4, 'rgba(0,0,0,.3)');
    line(c, x - r * .35, y + r * .2, x - r * .45 + sw * .5, y + r * 1.05, r * .42, '#3f3558'); line(c, x + r * .35, y + r * .2, x + r * .45 - sw * .5, y + r * 1.05, r * .42, '#3f3558');
    rr(c, x - r * .7, y - r * .85, r * 1.4, r * 1.25, r * .3, col || '#6a6475', 2.5);
    poly(c, [[x - r * .7, y + r * .4], [x - r * .45, y + r * .05], [x - r * .2, y + r * .4], [x + r * .1, y + r * .1], [x + r * .4, y + r * .4]], '#8fbf5a', 1.5);
    [-1, 1].forEach((k) => { line(c, x + k * r * .6, y - r * .55, x + k * r * .6 + d * r * 1.05, y - r * .6 + k * sw * .3, r * .46, INK); line(c, x + k * r * .6, y - r * .55, x + k * r * .6 + d * r * 1.05, y - r * .6 + k * sw * .3, r * .3, '#9ccf62'); });
    disc(c, x + d * r * .1, y - r * 1.55, r * .82, '#9ccf62', 2.5);
    el(c, x - r * .3 + d * r * .1, y - r * 2.15, r * .42, r * .22, '#4a3a5a', -.4);
    disc(c, x - r * .22 + d * r * .25, y - r * 1.65, r * .24, '#fff', 1.5); disc(c, x + r * .34 + d * r * .25, y - r * 1.6, r * .16, '#fff', 1.5);
    disc(c, x - r * .2 + d * r * .3, y - r * 1.64, r * .08, '#c0202c', 0); disc(c, x + r * .35 + d * r * .29, y - r * 1.59, r * .06, '#c0202c', 0);
    rr(c, x - r * .3 + d * r * .2, y - r * 1.22, r * .65, r * .24, r * .08, '#3a1420', 1.5);
    [0, .25].forEach((k) => { c.fillStyle = '#fff'; c.fillRect(x - r * .18 + d * r * .2 + k * r, y - r * 1.22, r * .11, r * .1); });
    line(c, x - r * .55, y - r * 1.95, x - r * .15, y - r * 1.9, 1.8, '#3f5a2a'); [-.45, -.28].forEach((k) => line(c, x + k * r, y - r * 2.04, x + k * r, y - r * 1.83, 1.5, '#3f5a2a'));
  }
  function ghostBody(s, c, x, y, r, col, t) {
    c.globalAlpha = .9; ART.ghost(c, x, y - r + Math.sin(t * 5) * 3, r * 1.25, t); c.globalAlpha = 1;
    if (col) rr(c, x - r * .9, y - r * .35 + Math.sin(t * 5) * 3, r * 1.8, r * .42, r * .2, col, 2);
  }
  function infection(id, name, help, maps, body, tint, speed) {
    add(id, name, help, {
      rounds: 3, walls: true, ghostly: false, bounce: .2,
      scene: Maps.scene(maps),
      init(s) { s.ents = [{ x: s.W / 2, y: s.H / 2, vx: 0, vy: 0, wait: 2, face: 1 }]; s.P.forEach((p) => { p.z = false; p.boost = 1; p.caught = 0; }); },
      turn(s, p) { p.z = true; p.boost = .92; p.stun = 1; p.safe = 1; p.caught = s.time; SFX.bad(); s.burst(p.x, p.y, tint, 24); s.say(p, id === 'ghost' ? tr(N('صرت شبحاً', 'Fantôme !', 'Ghost!')) : tr(N('صرت زومبي', 'Zombie !', 'Zombie!')), tint); },
      step(s, dt) {
        const live = s.P.filter((p) => !p.z);
        s.ents.forEach((e) => {
          e.wait -= dt; const o = nearest(e, live);
          if (!o || e.wait > 0) return;
          const l = dist(e, o) || 1, v = s.W * (speed + s.time * .006);
          e.x += (o.x - e.x) / l * v * dt; e.y += (o.y - e.y) / l * v * dt; e.face = o.x - e.x;
        });
        if (s.time > 1.5) live.forEach((p) => { if (s.ents.some((e) => e.wait <= 0 && touch(s, p, e, s.r * .8)) || s.P.some((q) => q.z && q.stun <= 0 && dist(p, q) < s.r * 2.1)) this.turn(s, p); });
        const rest = s.P.filter((p) => !p.z);
        if (!rest.length) { const last = s.P.slice().sort((a, b) => b.caught - a.caught)[0]; s.roundWin(s.P.length > 1 ? last : undefined); }
        else if (s.time > 22) { rest.slice(1).forEach((p) => { p.wins++; }); s.roundWin(rest[0]); }
        s.left = Math.max(0, Math.ceil(22 - s.time));
      },
      skin(s, c, p) {
        if (!p.z) return false;
        if (id === 'ghost') ghostBody(s, c, p.x, p.y, s.r, p.col, s.t + p.id);
        else { el(c, p.x, p.y + s.r * .9, s.r * 1.2, s.r * .6, p.col); zombieBody(s, c, p.x, p.y, s.r, p.col, s.t + p.id, p.vx); }
        return true;
      },
      over(s, c) {
        s.ents.forEach((e) => { if (e.wait > 0) c.globalAlpha = .5; body(s, c, e.x, e.y, s.r * 1.15, null, s.t, e.face); c.globalAlpha = 1; });
        if (!s.busy) text(c, String(s.left === undefined ? 22 : s.left), s.W / 2, 22, 24);
      },
      ai(s, p) {
        if (p.z) return nearest(p, s.P.filter((q) => !q.z)) || roam(s, p);
        const a = s.t * .8 + p.id * 1.9;
        return { x: s.W / 2 + Math.cos(a) * s.W * .36, y: s.H / 2 + Math.sin(a) * s.H * .36 };
      },
      danger: (s, p) => (p.z ? [] : s.ents.concat(s.P.filter((q) => q.z)).map((e) => [e.x, e.y, s.r * 2.2]))
    });
  }
  infection('ghost', N('هجوم الشبح', 'Le fantôme', 'Ghost attack'), N('من يأكله الشبح يصير شبحاً ويطارد الباقين.', 'Mangé par le fantôme, tu deviens fantôme.', 'Eaten by the ghost, you become a ghost.'), Maps.SETS.ghost, ghostBody, '#e8efff', .23);
  infection('zombie', N('الزومبي', 'Zombies', 'Zombies'), N('من يعضه الزومبي يصير زومبي ويطارد أصحابه.', 'Mordu, tu deviens zombie.', 'Bitten, you become a zombie.'), Maps.SETS.zombie, zombieBody, '#8ef04a', .2);

  // ================= مطاردة الشرطة: مدينة واسعة، لكل لاعب سيارته =================
  const blocks = (xs, ys, bw, bh) => { const out = []; xs.forEach((x) => ys.forEach((y) => out.push([x - bw / 2, y - bh / 2, bw, bh]))); return out; };
  const CITY = (ar, o) => Object.assign({ name: [ar, ar, ar], ground: '#55556a', block: '#8a8fb0', roofs: ['#d9774a', '#5a8fd0', '#e0b050', '#7fb070', '#b07ac0'], deco: 'building', lines: '#ffd23f' }, o);
  const CITIES = [
    CITY('وسط المدينة', { blocks: blocks([.22, .5, .78], [.17, .39, .61, .83], .14, .1) }),
    CITY('الحي السكني', { ground: '#5a5a66', deco: 'house', block: '#6fae55', blocks: blocks([.27, .73], [.2, .5, .8], .22, .13) }),
    CITY('الميناء', { ground: '#6a6a74', deco: 'crate', block: '#8a6a48', roofs: ['#d6453c', '#2f7fc0', '#e0a030'], blocks: [[.12, .16, .3, .07], [.58, .16, .3, .07], [.34, .32, .32, .08], [.1, .46, .22, .08], [.68, .46, .22, .08], [.34, .6, .32, .08], [.12, .77, .3, .07], [.58, .77, .3, .07]] }),
    CITY('الحديقة العامة', { ground: '#6a6a78', deco: 'tree', block: '#5fa83f', roofs: ['#4f9a3a'], blocks: [[.3, .38, .4, .24], [.08, .14, .18, .1], [.74, .14, .18, .1], [.08, .76, .18, .1], [.74, .76, .18, .1]] }),
    CITY('بلدة الصحراء', { ground: '#c99a5c', lines: '#fff3c8', deco: 'cactus', block: '#b9813f', roofs: ['#a8462a', '#8a5a3a', '#d9a066'], blocks: [[.16, .2, .2, .1], [.62, .14, .22, .09], [.4, .38, .2, .12], [.12, .56, .2, .09], [.68, .52, .18, .12], [.24, .76, .24, .08], [.62, .78, .2, .09]] }),
    CITY('ليل النيون', { ground: '#23243f', lines: '#2fe0ff', block: '#2f2a5a', roofs: ['#ff5aaa', '#2fe0ff', '#8d6bff', '#ffd23f'], blocks: blocks([.3, .7], [.18, .4, .62, .84], .2, .09).concat([[.02, .47, .1, .06], [.88, .47, .1, .06]]) })
  ];
  const cityBg = (k, W, H) => Maps.canvas(['city', k, W, H].join(), W, H, (c) => {
    const C = CITIES[k], R = Maps.seeded(3 + k * 61);
    c.fillStyle = C.ground; c.fillRect(0, 0, W, H);
    Maps.FLOOR.grain(c, W, H, 'rgba(0,0,0,.2)', R);
    c.setLineDash([18, 16]); [.07, .36, .64, .93].forEach((x) => line(c, x * W, 0, x * W, H, 3.5, C.lines)); [.06, .28, .5, .72, .94].forEach((y) => line(c, 0, y * H, W, y * H, 3.5, C.lines)); c.setLineDash([]);
    [.28, .72].forEach((y) => [.07, .36, .64, .93].forEach((x) => { for (let i = -3; i <= 3; i++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x * W + i * 9 - 2.5, y * H - 34, 5, 16); } }));
    C.blocks.forEach(([x, y, w, h], i) => {
      const X = x * W, Y = y * H, bw = w * W, bh = h * H, col = C.roofs[i % C.roofs.length];
      rr(c, X - 9, Y - 9, bw + 18, bh + 18, 9, '#b9bccd', 2); rr(c, X + 9, Y + 12, bw, bh, 7, 'rgba(0,0,0,.35)', 0);
      if (C.deco === 'tree') { rr(c, X, Y, bw, bh, 12, C.block, 3); for (let t = 0; t < bw * bh / 1200; t++) Maps.decorate(c, 'tree', X + 16 + R() * (bw - 32), Y + 32 + R() * Math.max(1, bh - 36), .55, '#3f8a34'); }
      else { rr(c, X, Y, bw, bh, 7, col, 3); rr(c, X + 7, Y + 7, bw - 14, bh - 14, 4, window.Gfx.shade(col, .18), 2); for (let t = 0; t < 3; t++) { const rx = X + 12 + R() * Math.max(1, bw - 38), ry = Y + 10 + R() * Math.max(1, bh - 28); rr(c, rx, ry, 16, 12, 3, C.deco === 'house' ? '#a44a3f' : '#c9cfe0', 2); } if (C.deco === 'crate' || C.deco === 'cactus') Maps.decorate(c, C.deco, X + bw / 2, Y + bh - 4, .7); }
    });
    for (let i = 0; i < 14; i++) Maps.decorate(c, C.deco === 'tree' ? 'bush' : 'lamp', i % 2 ? 9 : W - 9, (i + .5) / 14 * H, .55, '#3f8a34');
  });
  const carId = (id) => { try { const v = localStorage.getItem('games_car' + id); return v === null ? id * 3 : +v; } catch (e) { return id * 3; } };
  function drive(s, o, ix, iy, top, turn, dt) {
    const push = Math.min(1, Math.hypot(ix, iy));
    if (push > .15) { let a = Math.atan2(iy, ix) - o.dir; a = Math.atan2(Math.sin(a), Math.cos(a)); o.dir += clamp(a, -dt * turn, dt * turn); }
    o.spd = (o.spd || 0) + (top * push - (o.spd || 0)) * (1 - Math.exp(-3 * dt));
    const k = 1 - Math.exp(-7 * dt); o.vx += (Math.cos(o.dir) * o.spd - o.vx) * k; o.vy += (Math.sin(o.dir) * o.spd - o.vy) * k;
    o.x += o.vx * dt; o.y += o.vy * dt;
    o.x = clamp(o.x, s.r * 1.5, s.W - s.r * 1.5); o.y = clamp(o.y, s.r * 1.5, s.H - s.r * 1.5);
    if (s.wallHit(o, s.r * 1.25)) o.spd *= Math.pow(.4, dt);
  }
  add('police', N('مطاردة الشرطة', 'La police', 'Police chase'), N('اهرب بسيارتك. كلما طال الهروب دخلت سيارة شرطة جديدة.', 'Fuis en voiture. Plus ça dure, plus la police arrive.', 'Drive away. The longer you last, the more police arrive.'), {
    rounds: 3, survive: true, cars: true, walls: false, zoom: 1.65, r: .04, bounce: 1.1,
    scene: { names: CITIES.map((c) => c.name), theme: () => ({ accent: '#ffd23f', g: '#55556a', wall: 'brick' }), bg: cityBg },
    init(s) { s.walls = CITIES[s.m].blocks.map(([x, y, w, h]) => ({ x: x * s.W, y: y * s.H, w: w * s.W, h: h * s.H })); s.cops = []; s.P.forEach((p, k) => { Object.assign(p, { x: s.W * [.07, .93, .93, .07][p.id], y: s.H * [.94, .06, .94, .06][p.id], dir: p.id % 2 ? Math.PI / 2 : -Math.PI / 2, spd: 0, car: carId(p.id) }); }); },
    move(s, p, dt) { const sp = window.Gfx.speedOf(p.car); drive(s, p, p.stun > 0 ? 0 : p.in.x, p.stun > 0 ? 0 : p.in.y, s.W * .27 * (.92 + sp * .03), 5.2 - sp * .2, dt); },
    step(s, dt) {
      const want = s.time > 22 ? 4 : s.time > 14 ? 3 : s.time > 8 ? 2 : s.time > 2 ? 1 : 0;
      if (s.cops.length < want) { const k = s.cops.length; s.cops.push({ x: s.W * [.5, .5, .07, .93][k], y: s.H * [.5, .06, .5, .5][k], vx: 0, vy: 0, dir: 0, spd: 0, side: k % 2 ? 1 : -1, stuck: 0 }); SFX.go(); s.say({ x: s.W / 2, y: s.H / 2 }, tr(N('شرطة!', 'Police !', 'Police!')), '#ff8a8a'); }
      s.cops.forEach((e, i) => {
        const list = s.alive().slice().sort((a, b) => dist(e, a) - dist(e, b)), o = list[i % 2 && list.length > 1 ? 1 : 0]; if (!o) return;
        let tx = o.x + o.vx * .3, ty = o.y + o.vy * .3;
        if (e.stuck > .5) { e.side = -e.side; e.stuck = -1; }
        let a = Math.atan2(ty - e.y, tx - e.x);
        const blocked = (ang) => { const x = e.x + Math.cos(ang) * s.r * 4, y = e.y + Math.sin(ang) * s.r * 4; return s.walls.some((w) => x > w.x - s.r && x < w.x + w.w + s.r && y > w.y - s.r && y < w.y + w.h + s.r); };
        if (blocked(a)) { const alt = [.6, 1.2, 1.8, 2.4].map((v) => a + v * e.side).concat([.6, 1.2, 1.8].map((v) => a - v * e.side)).find((v) => !blocked(v)); if (alt !== undefined) a = alt; }
        drive(s, e, Math.cos(a), Math.sin(a), s.W * (.215 + i * .008 + Math.min(.05, s.time * .0014)), 4.2, dt);
        e.stuck = Math.hypot(e.vx, e.vy) < s.W * .06 ? e.stuck + dt : Math.min(0, e.stuck + dt);
        s.alive().forEach((p) => { if (dist(p, e) < s.r * 2.5) { s.say(p, tr(N('قُبض عليك', 'Arrêté !', 'Busted!')), p.col); s.kill(p); e.stuck = -1.2; e.spd = 0; } });
      });
      for (let i = 0; i < s.cops.length; i++) for (let j = i + 1; j < s.cops.length; j++) { const a = s.cops[i], b = s.cops[j], l = dist(a, b) || 1; if (l < s.r * 3) { const n = (s.r * 3 - l) / 2, x = (b.x - a.x) / l, y = (b.y - a.y) / l; a.x -= x * n; a.y -= y * n; b.x += x * n; b.y += y * n; } }
    },
    draw(s, c) {
      const w = s.r * 4.2, h = s.r * 2.6;
      const put_ = (o, id, col) => { c.save(); c.translate(o.x, o.y); c.rotate(o.dir); el(c, 4, 7, w * .55, h * .5, 'rgba(0,0,0,.35)'); window.Gfx.car(c, id, w, h, col); c.restore(); };
      s.alive().forEach((p) => { ring(c, p.x, p.y, s.r * 2.5, p.col, 4); put_(p, p.car, p.col); disc(c, p.x, p.y, s.r * .75, '#fffaf2', 2); c.save(); c.beginPath(); c.arc(p.x, p.y, s.r * .72, 0, TAU); c.clip(); p.R.draw(c, p.x, p.y + s.r * 1.7, s.r * 3, false, false, 0); c.restore(); });
      s.cops.forEach((e) => { el(c, e.x, e.y, s.r * 3.6, s.r * 3.6, Math.floor(s.t * 5) % 2 ? 'rgba(255,40,70,.22)' : 'rgba(50,120,255,.22)'); put_(e, 27, '#2b2f55'); });
    },
    ai(s, p) {
      const e = nearest(p, s.cops);
      const spots = [[.07, .06], [.5, .06], [.93, .06], [.07, .5], [.93, .5], [.07, .94], [.5, .94], [.93, .94], [.36, .28], [.64, .72], [.36, .72], [.64, .28]].map(([x, y]) => ({ x: s.W * x, y: s.H * y }));
      if (!p.goal || dist(p, p.goal) < s.r * 5 || (e && dist(p, e) < s.W * .18 && dist(p.goal, e) < dist(p.goal, p))) p.goal = spots.filter((q) => dist(p, q) > s.W * .2 && dist(p, q) < s.W * .55 && (!e || dist(q, e) > dist(q, p)))[rnd(3)] || spots[rnd(spots.length)];
      return p.goal;
    },
    danger: (s) => s.cops.map((e) => [e.x + e.vx * .25, e.y + e.vy * .25, s.r * 3])
  });
});
