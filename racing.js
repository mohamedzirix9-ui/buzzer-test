/* سباق السيارات والقوارب: حلبات خاصة بكل لعبة، حواجز وقناطر، وسيارات بسرعات مختلفة */
(window.PartyExtra = window.PartyExtra || []).push(function (A) {
  'use strict';
  const { add, N, disc, rr, poly, ring, text, clamp, SFX, INK, COL, Maps, G } = A;
  const TAU = Math.PI * 2;
  const shade = (hex, k) => window.Gfx.shade(hex, k);
  const tk = window.PartyTracks, buildTrack = tk.buildTrack;

  // ---------- السيارات: [النوع، السرعة من 1 إلى 5] ----------
  const LOOK = { gt: 4, super: 5, f1: 5, proto: 5, rally: 3, neon: 4, bubble: 2, hover: 3, rocket: 5, wedge: 3, ufo: 3, muscle: 4, beetle: 2, mini: 2, classic: 2, vintage: 1, jeep: 2, buggy: 3, monster: 1, pickup: 2, truck: 1, limo: 2, taxi: 3, police: 4, ambulance: 3, fire: 2, kart: 3 };
  const speedOf = (id) => LOOK[window.Gfx.cars[id % window.Gfx.cars.length].type] || 3;
  // الفرق صغير حتى يبقى السباق متقارباً: البطيئة تتسارع وتنعطف أحسن
  const stats = (id) => { const s = speedOf(id); return { top: .9 + s * .04, acc: 3.6 - s * .3, turn: 6 - s * .35 }; };
  // [طول، عرض، عرض المقدمة، عرض المؤخرة، قطر العجلة، بروز العجلة، جناح]
  const SHAPE = {
    f1: [1.15, .36, .3, .8, .36, .34, 2], proto: [1.14, .82, .6, .9, .26, .02, 1], super: [1.08, .84, .42, .96, .28, .03, 1], gt: [1.05, .82, .68, .9, .28, .03, 0], muscle: [1.08, .86, .86, .92, .3, .04, 0], rally: [.98, .8, .72, .84, .34, .08, 1],
    neon: [1.08, .82, .2, .94, .24, 0, 0], bubble: [.84, .86, .85, .9, .26, .05, 0], hover: [.96, .68, .55, .85, 0, 0, 0], rocket: [1.16, .56, .06, .9, 0, 0, 2], wedge: [1.06, .88, .28, 1, .3, .04, 0], ufo: [.9, .92, .9, .9, 0, 0, 0],
    beetle: [.92, .8, .7, .84, .28, .06, 0], mini: [.82, .82, .82, .88, .28, .05, 0], classic: [1.08, .74, .6, .72, .28, .08, 0], vintage: [.96, .58, .7, .8, .32, .2, 0], jeep: [.9, .82, .9, .92, .38, .12, 0], buggy: [.9, .56, .5, .9, .42, .26, 1], monster: [.94, .66, .86, .9, .52, .32, 0],
    pickup: [1.1, .82, .84, .9, .32, .05, 0], truck: [1.22, .86, .84, 1, .3, .05, 0], limo: [1.4, .72, .76, .86, .26, .03, 0], taxi: [1.02, .8, .74, .86, .28, .03, 0], police: [1.04, .8, .72, .86, .28, .03, 0], ambulance: [1.1, .86, .82, 1, .3, .03, 0], fire: [1.26, .84, .86, 1, .3, .04, 0], kart: [.84, .5, .4, .8, .36, .24, 1]
  };
  function car(c, id, w, h, color) {
    const K = window.Gfx.cars[id % window.Gfx.cars.length], t = K.type, S = SHAPE[t] || SHAPE.gt;
    const L = w * S[0], Wd = h * S[1] * 1.04, fx = L / 2, bx = -L / 2, nose = Wd * S[2] / 2, tail = Wd * S[3] / 2, half = Wd / 2;
    c.save(); c.lineJoin = 'round';
    // العجلات
    if (S[4]) [[fx - L * .2, -1], [fx - L * .2, 1], [bx + L * .2, -1], [bx + L * .2, 1]].forEach(([px, s]) => { const wl = h * S[4] * 1.25, wh = h * .2 + h * S[4] * .15, y = s * (half + h * S[5] * .5) - wh / 2; rr(c, px - wl / 2, y, wl, wh, wh * .4, '#231c38', 1.8); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(px - wl * .3, y + wh * .35, wl * .6, wh * .18); if (S[5] > .15) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px, y + wh / 2); c.lineTo(px, s * half * .5); c.stroke(); } });
    if (t === 'hover') [[-.32, -1], [.28, -1], [-.32, 1], [.28, 1]].forEach(([a, s]) => { disc(c, L * a, s * half, h * .2, '#241844', 2); disc(c, L * a, s * half, h * .1, '#6fe9ff', 0); });
    if (t === 'rocket') { poly(c, [[bx, -h * .14], [bx - L * .3, 0], [bx, h * .14]], '#ffb03a', 0); poly(c, [[bx, -h * .07], [bx - L * .16, 0], [bx, h * .07]], '#fff3a8', 0); }
    const grad = c.createLinearGradient(0, -half, 0, half); grad.addColorStop(0, shade(color, -.38)); grad.addColorStop(.3, color); grad.addColorStop(.5, shade(color, .38)); grad.addColorStop(.7, color); grad.addColorStop(1, shade(color, -.38));
    const body = () => {
      c.beginPath();
      if (t === 'ufo') c.ellipse(0, 0, L / 2, half, 0, 0, TAU);
      else {
        c.moveTo(bx + L * .08, -tail);
        c.bezierCurveTo(bx + L * .3, -half * 1.08, bx + L * .36, -half * .84, 0, -half * .86);
        c.bezierCurveTo(fx - L * .3, -half * .9, fx - L * .18, -half * 1.02, fx - L * .07, -nose);
        c.bezierCurveTo(fx + L * .03, -nose * .7, fx + L * .03, nose * .7, fx - L * .07, nose);
        c.bezierCurveTo(fx - L * .18, half * 1.02, fx - L * .3, half * .9, 0, half * .86);
        c.bezierCurveTo(bx + L * .36, half * .84, bx + L * .3, half * 1.08, bx + L * .08, tail);
        c.quadraticCurveTo(bx - L * .02, 0, bx + L * .08, -tail);
      }
      c.closePath();
    };
    if (S[6] === 2 && t === 'f1') { rr(c, fx - L * .1, -h * .52, L * .1, h * 1.04, 2, shade(color, -.2), 1.8); }
    body(); c.fillStyle = grad; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
    // لمعة وخطوط
    c.save(); body(); c.clip();
    if (['gt', 'muscle', 'rally', 'super'].includes(t)) { c.fillStyle = '#fffaf2'; c.fillRect(bx, -h * .1, L, h * .06); c.fillRect(bx, h * .04, L, h * .06); }
    if (t === 'police') { c.fillStyle = '#fffaf2'; c.fillRect(-L * .18, -half, L * .34, Wd); }
    if (t === 'taxi') for (let k = 0; k < 10; k++) { c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(bx + L * .15 + k * L * .06, half * .55, L * .06, h * .1); }
    c.restore();
    const glass = (x0, x1, y) => { const g = c.createLinearGradient(x0, -y, x1, y); g.addColorStop(0, '#1d2a4a'); g.addColorStop(.6, '#5f86c0'); g.addColorStop(1, '#cfe8ff'); c.beginPath(); c.moveTo(x0, -y * .8); c.quadraticCurveTo((x0 + x1) / 2, -y * 1.05, x1, -y * .7); c.quadraticCurveTo(x1 + L * .05, 0, x1, y * .7); c.quadraticCurveTo((x0 + x1) / 2, y * 1.05, x0, y * .8); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); };
    if (t === 'f1' || t === 'kart' || t === 'buggy') { rr(c, -L * .14, -h * .16, L * .26, h * .32, h * .14, '#231c38', 1.5); }
    else if (t === 'truck' || t === 'fire' || t === 'ambulance') { rr(c, bx + L * .06, -half * .82, L * .6, Wd * .82, 4, t === 'truck' ? '#d9a066' : '#fffaf2', 1.8); glass(fx - L * .25, fx - L * .14, half * .7); if (t === 'fire') for (let x = bx + L * .1; x < L * .1; x += L * .09) { c.fillStyle = '#c9cfe0'; c.fillRect(x, -h * .14, 2.5, h * .28); } if (t === 'ambulance') { c.fillStyle = '#ff3b4f'; c.fillRect(bx + L * .22, -h * .06, L * .24, h * .12); c.fillRect(bx + L * .31, -h * .2, L * .06, h * .4); } }
    else if (t === 'pickup') { rr(c, bx + L * .09, -half * .68, L * .36, Wd * .68, 3, shade(color, -.45), 1.5); glass(L * .05, L * .2, half * .7); }
    else { glass(-L * .2, L * .16, half * .66); rr(c, -L * .19, -half * .5, L * .2, half, h * .12, shade(color, .08), 1.4); }
    if (S[6]) { const wy = t === 'f1' ? h * .5 : half * 1.04; rr(c, bx - L * .03, -wy, L * .11, wy * 2, 2, K.b === 'x' ? K.a : '#231c38', 1.8); }
    if (t !== 'f1' && t !== 'kart') [-1, 1].forEach((s) => { el(c, fx - L * .07, s * nose * .62, L * .035, h * .07, '#fff6c2'); el(c, bx + L * .05, s * tail * .6, L * .022, h * .08, '#ff3b4f'); });
    if (t === 'police' || t === 'ambulance') { rr(c, -L * .06, -h * .2, L * .09, h * .19, 2, '#ff3b4f', 1.2); rr(c, -L * .06, h * .01, L * .09, h * .19, 2, '#3b82ff', 1.2); }
    if (t === 'taxi') rr(c, -L * .07, -h * .11, L * .11, h * .22, 2, '#fffaf2', 1.5);
    c.restore();
  }
  function el(c, x, y, rx, ry, f) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); c.fillStyle = f; c.fill(); }
  window.Gfx.car = car;
  window.Gfx.speedOf = speedOf;

  // ---------- الحلبات ----------
  const geo = (k) => tk.TRACKS[k];
  const own = (o) => Object.assign({ n: 2.5, waves: [], w: .11, boost: [], oil: [] }, o);
  const T = (ar, shape, st) => Object.assign({ name: [ar, ar, ar], shape, boost: [], oil: [] }, st);
  const ASPHALT = '#4b475c';
  const CAR_TRACKS = [
    T('حلبة موناكو F1', geo(10), { ground: '#4e8f4a', g2: '#468543', floor: 'stripes', road: ASPHALT, edge: 'kerb', deco: 'stands', river: [.5], wall: 1 }),
    T('طريق الطين', geo(5), { ground: '#5f7d38', g2: '#546f31', floor: 'blots', road: '#8a5f38', edge: 'mud', deco: 'tree', col: '#3f7a34', mud: 1 }),
    T('حلبة العجلات الملونة', geo(2), { ground: '#69b84c', g2: '#5fae43', floor: 'checker', road: ASPHALT, edge: 'tyres', deco: 'tent', col: '#ff5263', wall: 1, boost: [.3] }),
    T('قناطر النهر', geo(0), { ground: '#74b34f', g2: '#68a645', floor: 'blots', road: ASPHALT, edge: 'fence', deco: 'tree', col: '#3f9a4d', river: [.34, .68], wall: 1 }),
    T('كثبان الصحراء', geo(9), { ground: '#e0ab62', g2: '#d19a52', floor: 'grain', road: '#b98650', edge: 'stones', deco: 'cactus', mud: 1, oil: [.6] }),
    T('أسوار القلعة', geo(4), { ground: '#6a8a55', g2: '#5f7d4b', floor: 'tiles', road: '#6d6878', edge: 'wall', deco: 'column', wall: 1 }),
    T('ليل المدينة', geo(6), { ground: '#1d2142', g2: '#262b55', floor: 'tiles', road: '#33314a', edge: 'neon', deco: 'building', col: '#3b3f7a', wall: 1, boost: [.15, .65] }),
    T('ممر الثلج', geo(3), { ground: '#e6f0f8', g2: '#d2e2f0', floor: 'blots', road: '#9dbfd8', edge: 'snowbank', deco: 'pine', grip: .55, wall: 1 }),
    T('حلبة البركان', geo(7), { ground: '#3a1820', g2: '#ff6a1a', floor: 'blots', road: '#4a4048', edge: 'stones', deco: 'rock', col: '#241218', river: [.5], lava: 1, wall: 1 }),
    T('قرية القش', geo(11), { ground: '#c7a45a', g2: '#b8954d', floor: 'stripes', road: '#9a7048', edge: 'hay', deco: 'house', wall: 1, mud: 1 }),
    T('حلبة مونزا F1', geo(14), { ground: '#3f8a48', g2: '#38803f', floor: 'checker', road: '#45414f', edge: 'kerb', deco: 'stands', boost: [.75], wall: 1 }),
    T('طريق الشاطئ', geo(1), { ground: '#efd08a', g2: '#e4c078', floor: 'grain', road: '#8f8a9c', edge: 'tyres', deco: 'umbrella', col: '#ff5263', sea: 1, wall: 1 }),
    T('وحل الغابة', geo(12), { ground: '#2f5c34', g2: '#28522e', floor: 'mud', road: '#6d4a2c', edge: 'logs', deco: 'pine', mud: 1, oil: [.45], river: [.6] }),
    T('ميناء الشاحنات', geo(13), { ground: '#7d8190', g2: '#70747f', floor: 'tiles', road: '#3f3c4e', edge: 'barrels', deco: 'crate', wall: 1, boost: [.05] }),
    T('سباق الحلوى', geo(8), { ground: '#ffc4de', g2: '#ffb0d1', floor: 'stripes', road: '#a06a8a', edge: 'candy', deco: 'lollipop', col: '#5fe0c8', wall: 1 })
  ];
  const W_ = (k, a, p) => [k, a, p];
  const BOAT_TRACKS = [
    T('البحيرة الاستوائية', own({ n: 2.3, waves: [W_(2, .1, .4)] }), { water: '#22a7c9', bank: '#f2d391', ground: '#1c8fb0', edge: 'buoys', deco: 'palm', isle: 1 }),
    T('نهر الأمازون', own({ n: 2.6, waves: [W_(3, .13, 1.1)] }), { water: '#5a8f6a', bank: '#3f7a34', ground: '#2f6a2c', edge: 'logs', deco: 'tree', col: '#24602a', bridge: [.25] }),
    T('قنوات البندقية', own({ n: 5.5, waves: [W_(4, .05, 0)] }), { water: '#3f8fb8', bank: '#c98a6a', ground: '#b9785a', edge: 'posts', deco: 'house', bridge: [.25, .75] }),
    T('بحر الجليد', own({ n: 2, waves: [W_(5, .07, .3)] }), { water: '#3a86b8', bank: '#e8f6ff', ground: '#d6ecfa', edge: 'ice', deco: 'pine', rocks: 1 }),
    T('ميناء الليل', own({ n: 3.6 }), { water: '#1d3a66', bank: '#6a5a4a', ground: '#262b48', edge: 'buoys', deco: 'lamp', bridge: [.5] }),
    T('نهر الحمم', own({ n: 2.4, waves: [W_(4, .11, .8)] }), { water: '#e2601f', bank: '#3a1c20', ground: '#2a1216', edge: 'stones', deco: 'rock', col: '#4a2a33' }),
    T('الشعاب المرجانية', own({ n: 2.2, waves: [W_(1, .16, 2), W_(4, .07, 0)] }), { water: '#27b7b0', bank: '#ffd9a8', ground: '#169aa0', edge: 'coral', deco: 'coral', col: '#ff6f91' }),
    T('مستنقع التماسيح', own({ pts: [[0, .1], [.4, 0], [.62, .22], [1, .1], [.9, .45], [1, .8], [.6, 1], [.42, .78], [0, .92], [.14, .5]], w: .095 }), { water: '#55703a', bank: '#7a6038', ground: '#4a5f2c', edge: 'logs', deco: 'bush', col: '#4a7030', gators: 1 }),
    T('خليج القراصنة', own({ pts: [[.5, 0], [1, .18], [.72, .5], [1, .82], [.5, 1], [0, .82], [.28, .5], [0, .18]], w: .085 }), { water: '#1f7fa8', bank: '#d9b46a', ground: '#12608a', edge: 'barrels', deco: 'palm', rocks: 1 }),
    T('سد الجبل', own({ pts: [[0, 0], [1, 0], [1, .36], [.55, .36], [.55, .64], [1, .64], [1, 1], [0, 1]], w: .09 }), { water: '#2f86c8', bank: '#8f8aa6', ground: '#5f7a58', edge: 'wall', deco: 'pine', bridge: [.12, .88] })
  ];

  // رسم الحلبة مرة واحدة على طبقة ثابتة
  function scenery(key, W, H, tr_, road, t, boat) {
    return Maps.canvas(['trk', boat, key, W, H].join(), W, H, (c) => {
      const R = Maps.seeded(11 + key * 53), P = tr_.pts;
      c.fillStyle = t.ground; c.fillRect(0, 0, W, H);
      if (!boat) Maps.FLOOR[t.floor](c, W, H, t.g2, R); else Maps.FLOOR.waves(c, W, H, 'rgba(255,255,255,.18)');
      if (t.sea) { c.fillStyle = '#2bb5d8'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .8); c.quadraticCurveTo(W * .3, H * .92, W * .55, H); c.fill(); }
      const far = (x, y, m) => P.every((q, k) => k % 6 || Math.hypot(q.x - x, q.y - y) > road + m);
      const path = () => { c.beginPath(); P.forEach((p, k) => (k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); };
      c.lineJoin = c.lineCap = 'round';
      // النهر تحت الطريق
      (t.river || []).forEach((v) => {
        const y = H * v, river = () => { c.beginPath(); c.moveTo(-10, y); for (let x = 0; x <= W + 10; x += 20) c.lineTo(x, y + Math.sin(x / 38) * 7); };
        river(); c.lineWidth = 50; c.strokeStyle = t.lava ? '#3a1c10' : '#d9c48a'; c.stroke(); river(); c.lineWidth = 40; c.strokeStyle = t.lava ? '#ff7a1a' : '#2f9fd6'; c.stroke(); river(); c.lineWidth = 8; c.setLineDash([14, 22]); c.strokeStyle = t.lava ? '#ffd23f' : 'rgba(255,255,255,.65)'; c.stroke(); c.setLineDash([]);
      });
      // الطريق
      if (boat) { path(); c.lineWidth = road * 2 + 24; c.strokeStyle = INK; c.stroke(); path(); c.lineWidth = road * 2 + 19; c.strokeStyle = t.bank; c.stroke(); path(); c.lineWidth = road * 2 + 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); path(); c.lineWidth = road * 2 - 3; c.strokeStyle = t.water; c.stroke(); path(); c.lineWidth = road; c.strokeStyle = 'rgba(0,20,60,.12)'; c.stroke(); c.save(); path(); c.lineWidth = road * 2 - 12; c.setLineDash([10, 34]); c.strokeStyle = 'rgba(255,255,255,.28)'; c.stroke(); c.restore(); }
      else {
        path(); c.lineWidth = road * 2 + 10; c.strokeStyle = INK; c.stroke();
        path(); c.lineWidth = road * 2 + 5; c.strokeStyle = t.edge === 'kerb' ? '#fffaf2' : shade(t.road, .3); c.stroke();
        if (t.edge === 'kerb') { path(); c.lineCap = 'butt'; c.setLineDash([11, 11]); c.strokeStyle = '#e23a45'; c.stroke(); c.setLineDash([]); c.lineCap = 'round'; }
        path(); c.lineWidth = road * 2 - 7; c.strokeStyle = t.road; c.stroke();
        for (let i = 0; i < 520; i++) { const p = tr_.at(R() * tr_.len, (R() - .5) * road * 1.7); el(c, p.x, p.y, 1 + R() * 1.4, 1 + R(), i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.18)'); }
        if (t.mud) { [-.4, .4].forEach((o) => { c.beginPath(); for (let s = 0, k = 0; s <= tr_.len; s += 8, k++) { const p = tr_.at(s, o * road); if (k) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); } c.lineWidth = 6; c.strokeStyle = 'rgba(40,20,5,.3)'; c.stroke(); }); for (let i = 0; i < 9; i++) { const p = tr_.at(R() * tr_.len, (R() - .5) * road); el(c, p.x, p.y, 7 + R() * 9, 5 + R() * 5, 'rgba(70,45,25,.75)'); el(c, p.x - 2, p.y - 2, 4, 2, 'rgba(255,255,255,.25)'); } }
        else { path(); c.setLineDash([13, 15]); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); c.setLineDash([]); }
        // القناطر حيث يعبر الطريق النهر
        (t.river || []).forEach((v) => {
          const y = H * v;
          P.forEach((p, k) => { if (Math.abs(p.y - y - Math.sin(p.x / 38) * 7) > 27) return; const q = P[(k + 3) % P.length], a = Math.atan2(q.y - p.y, q.x - p.x); c.save(); c.translate(p.x, p.y); c.rotate(a); c.fillStyle = k % 6 < 3 ? '#c08a52' : '#b07c46'; c.fillRect(-4, -road - 3, 9, road * 2 + 6); [-1, 1].forEach((s) => { c.fillStyle = '#6b4127'; c.fillRect(-4, s * (road + 2) - 3, 9, 6); c.fillStyle = '#e8d2a8'; if (k % 8 === 0) c.fillRect(-3, s * (road + 2) - 4, 5, 8); }); c.restore(); });
        });
        t.boost.forEach((v) => { const p = tr_.at(v * tr_.len, 0); c.save(); c.translate(p.x, p.y); c.rotate(p.ang); [-12, 2, 16].forEach((x) => { c.beginPath(); c.moveTo(x - 6, -road * .5); c.lineTo(x + 6, 0); c.lineTo(x - 6, road * .5); c.lineWidth = 5; c.strokeStyle = '#ffd23f'; c.stroke(); }); c.restore(); });
        t.oil.forEach((v) => { const p = tr_.at(v * tr_.len, 0); [[0, 0, .45], [8, 7, .28], [-9, -6, .24]].forEach(([x, y, k]) => disc(c, p.x + x, p.y + y, road * k, '#17112a', 0)); });
      }
      // الحواجز على الجانبين
      const step = { tyres: 13, posts: 22, buoys: 30, barrels: 24, hay: 24, stones: 16, wall: 15, logs: 19, coral: 30, ice: 22, snowbank: 13, fence: 14, candy: 17, neon: 13 }[t.edge];
      if (step) [-1, 1].forEach((side) => {
        for (let s = 0, k = 0; s < tr_.len; s += step, k++) {
          const p = tr_.at(s, side * (road + (boat ? 7 : 5)));
          if (!far(p.x, p.y, -3)) continue;
          if (!boat && (t.river || []).some((v) => Math.abs(p.y - H * v) < 30)) continue;
          c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
          const e = t.edge;
          if (e === 'tyres') { disc(c, 0, 0, 6.5, ['#ff4d5e', '#fffaf2', '#2f9bff', '#ffd23f'][k % 4], 1.8); disc(c, 0, 0, 2.6, INK, 0); }
          else if (e === 'posts') { rr(c, -3, -3, 7, 7, 2, '#6b4127', 1.5); if (k % 2) disc(c, 0, 0, 2.4, '#fffaf2', 0); }
          else if (e === 'buoys') { disc(c, 0, 0, 5.5, k % 2 ? '#ff4d5e' : '#ffd23f', 1.8); disc(c, -1.5, -1.5, 1.6, '#fff', 0); }
          else if (e === 'barrels') { disc(c, 0, 0, 7.5, k % 2 ? '#d6453c' : '#2f7fc0', 1.8); ring(c, 0, 0, 4, 'rgba(255,255,255,.6)', 1.5); }
          else if (e === 'hay') { rr(c, -10, -6, 20, 12, 4, '#e8bd4a', 1.8); rr(c, -2, -6, 3, 12, 1, '#a9771f', 0); }
          else if (e === 'stones') { el(c, 0, 0, 6 + (k % 3), 5 + (k % 2), k % 2 ? '#9a94b0' : '#b0abc4'); el(c, -2, -2, 2.4, 1.6, 'rgba(255,255,255,.4)'); }
          else if (e === 'wall') { rr(c, -7, -6, 14, 11, 2, k % 2 ? '#a7a2b8' : '#8f8aa3', 1.8); }
          else if (e === 'logs') { rr(c, -9, -4.5, 18, 9, 4.5, '#8a5636', 1.8); disc(c, 7, 0, 3, '#d9a066', 0); }
          else if (e === 'coral') { disc(c, 0, 0, 6, ['#ff6f91', '#ff9a5a', '#b58cff'][k % 3], 1.5); disc(c, 5, -3, 3.5, '#ffd23f', 1.2); }
          else if (e === 'ice') { poly(c, [[-9, 3], [-3, -7], [4, -4], [9, 4], [0, 7]], '#dff4ff'); }
          else if (e === 'snowbank') { disc(c, 0, 0, 7.5, '#fff', 0); disc(c, 0, 2, 5, '#dcecf8', 0); }
          else if (e === 'fence') { rr(c, -6, -2, 12, 4, 1, '#fffaf2', 1.2); rr(c, -2, -5, 4, 10, 1, '#d9a066', 1.2); }
          else if (e === 'candy') disc(c, 0, 0, 7, k % 2 ? '#ff5a9a' : '#5fe0c8', 1.8);
          else { el(c, 0, 0, 10, 7, k % 2 ? 'rgba(47,224,255,.3)' : 'rgba(255,90,170,.3)'); rr(c, -5, -2.5, 10, 5, 2, k % 2 ? '#2fe0ff' : '#ff5aaa', 1.2); }
          c.restore();
        }
      });
      // الزينة بعيداً عن الطريق
      let placed = 0;
      for (let i = 0; i < 260 && placed < 22; i++) {
        const x = R() * W, y = 20 + R() * (H - 22);
        if (!far(x, y, 24) || (t.river || []).some((v) => Math.abs(y - H * v) < 45)) continue;
        placed++;
        if (t.deco === 'stands') { if (placed % 3) Maps.decorate(c, placed % 2 ? 'tyres' : 'flag', x, y, .6, '#ff5263'); else { rr(c, x - 24, y - 26, 48, 28, 4, '#c9cfe0', 2); for (let j = 0; j < 21; j++) disc(c, x - 19 + (j % 7) * 6.3, y - 20 + Math.floor(j / 7) * 8, 2.6, ['#ff4d5e', '#2f9bff', '#ffd23f', '#fff', '#2fc765'][(j * 3 + placed) % 5], 0); } }
        else Maps.decorate(c, t.deco, x, y, .55 + R() * .3, t.col, placed);
      }
      if (t.isle) for (let i = 0, n = 0; i < 200 && n < 3; i++) { const x = R() * W, y = R() * H; if (!far(x, y, 40)) continue; n++; el(c, x, y, 30, 20, '#f2d391'); el(c, x, y - 2, 20, 12, '#4fb05a'); Maps.decorate(c, 'palm', x, y, .7); }
      if (t.rocks) for (let i = 0, n = 0; i < 200 && n < 10; i++) { const x = R() * W, y = R() * H; if (!far(x, y, 14)) continue; n++; window.Gfx.DECO.rock(c, x, y, .7, '#8f9ab0'); }
      if (t.gators) for (let i = 0, n = 0; i < 200 && n < 4; i++) { const x = R() * W, y = R() * H; if (!far(x, y, 22)) continue; n++; el(c, x, y, 18, 6, '#3f6a2a'); el(c, x + 18, y, 9, 4, '#4f8034'); disc(c, x + 14, y - 5, 2.4, '#ffd23f', 1); }
      // خط النهاية
      const s0 = tr_.at(0, 0); c.save(); c.translate(s0.x, s0.y); c.rotate(s0.ang);
      const cell = road * 2 / 8; for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(-7, -road + k * cell, 7, cell); c.fillStyle = k % 2 ? '#fff' : INK; c.fillRect(0, -road + k * cell, 7, cell); }
      c.restore();
    });
  }
  // قناطر فوق الماء يمر القارب من تحتها
  function arch(c, p, road, k) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang + Math.PI / 2);
    const L = road + 16, col = k % 2 ? '#a7a2b8' : '#b07c46';
    c.fillStyle = 'rgba(0,10,40,.3)'; c.fillRect(-L, -6, L * 2, 26);
    rr(c, -L, -13, L * 2, 24, 7, col, 2.5);
    for (let x = -L + 10; x < L - 6; x += 11) { c.fillStyle = 'rgba(27,18,51,.28)'; c.fillRect(x, -11, 2, 20); }
    [-15, 11].forEach((y) => rr(c, -L - 3, y, L * 2 + 6, 5, 2, shade(col, .35), 1.8));
    [-L - 4, L - 8].forEach((x) => rr(c, x, -18, 12, 34, 3, shade(col, -.2), 2));
    c.restore();
  }

  const carId = (id) => { try { const v = localStorage.getItem('games_car' + id); return v === null ? id * 3 : +v; } catch (e) { return id * 3; } };
  function racing(id, name, help, boat) {
    const list = boat ? BOAT_TRACKS : CAR_TRACKS;
    const maps = list.map((t) => t.name);
    const roadOf = (t, W) => Math.min(W * ((t.shape.w || .11) + .02), 54);
    add(id, name, help, {
      rounds: 1, cars: true, walls: false, open: true, bounce: .8, r: .029,
      scene: {
        names: maps, theme: () => ({ accent: '#ffd23f', g: '#456', wall: 'metal' }),
        bg: (k, W, H) => { const t = list[k], road = roadOf(t, W); return scenery(k, W, H, buildTrack(t.shape, W, H, road), road, t, boat); }
      },
      init(s) {
        const t = list[s.m];
        s.T = t; s.road = roadOf(t, s.W); s.track = buildTrack(t.shape, s.W, s.H, s.road); s.laps = 3;
        const L = s.track.len;
        s.P.forEach((p, k) => { const back = s.r * 3 * Math.floor(k / 2), q = s.track.at(-back, (k % 2 ? -1 : 1) * s.road * .45); Object.assign(p, { x: q.x, y: q.y, dir: q.ang, at: (L - back) % L, done: -back, spd: 0, lap: 0, car: carId(p.id), boostT: 0 }); });
      },
      move(s, p, dt) {
        const t = s.T, L = s.track.len, ix = p.in.x, iy = p.in.y, push = Math.min(1, Math.hypot(ix, iy)), st = boat ? { top: 1, acc: 2.4, turn: 3.4 } : stats(p.car);
        let best = 0, bd = 1e9;
        s.track.pts.forEach((q, k) => { let d = Math.abs(q.s - p.at); d = Math.min(d, L - d); if (d > L * .12) return; const dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (dd < bd) { bd = dd; best = k; } });
        const q = s.track.pts[best];
        let step = q.s - p.at; if (step > L / 2) step -= L; if (step < -L / 2) step += L;
        p.done += step; p.at = q.s;
        const dist_ = Math.sqrt(bd), off = dist_ > s.road, frac = q.s / L, near = (a) => (a || []).some((v) => Math.abs(frac - v) < .022);
        if (!boat && near(t.boost)) p.boostT = .8;
        p.boostT -= dt;
        const top = s.W * (boat ? .5 : .62) * st.top * (off ? .45 : 1) * (p.boostT > 0 ? 1.45 : 1) * (p.stun > 0 ? .3 : 1) * (t.mud ? .93 : 1);
        if (push > .15) { let turn = Math.atan2(iy, ix) - p.dir; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); p.dir += clamp(turn, -dt * st.turn, dt * st.turn); }
        p.spd += (top * push - p.spd) * (1 - Math.exp(-(push > .15 ? st.acc : 3.5) * dt));
        const grip = boat ? 2 : near(t.oil) ? .8 : t.grip ? 2.4 : t.mud ? 4.5 : 8, k = 1 - Math.exp(-grip * dt);
        p.vx += (Math.cos(p.dir) * p.spd - p.vx) * k; p.vy += (Math.sin(p.dir) * p.spd - p.vy) * k;
        p.x = clamp(p.x + p.vx * dt, s.r, s.W - s.r); p.y = clamp(p.y + p.vy * dt, s.r, s.H - s.r);
        // الحاجز يمنع الخروج ويرد المتسابق إلى الطريق
        if (boat || t.wall) {
          const m = s.road - s.r * .7, dx = p.x - q.x, dy = p.y - q.y, l = Math.hypot(dx, dy);
          if (l > m) { const ux = dx / l, uy = dy / l, v = p.vx * ux + p.vy * uy; p.x = q.x + ux * m; p.y = q.y + uy * m; if (v > 0) { p.vx -= 1.35 * v * ux; p.vy -= 1.35 * v * uy; p.spd *= 1 - Math.min(.3, v / s.W); if (v > s.W * .18) { SFX.hit(); s.burst(p.x + ux * s.r, p.y + uy * s.r, '#ffd23f', 5); } } }
        }
        if (p.spd > top * .45 && Math.random() < (boat ? .8 : t.mud || off ? .6 : .18)) s.fx.push({ x: p.x - Math.cos(p.dir) * s.r * 1.7, y: p.y - Math.sin(p.dir) * s.r * 1.7, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, col: boat ? 'rgba(255,255,255,.75)' : t.mud ? 'rgba(110,75,40,.7)' : off ? 'rgba(160,140,90,.6)' : 'rgba(255,255,255,.35)', t: boat ? .55 : .38 });
        const lap = Math.floor(p.done / L);
        if (lap > p.lap) { p.lap = lap; p.wins = 0; p.pts = lap; if (lap >= s.laps) return s.roundWin(p); s.say(p, (lap + 1) + '/' + s.laps, p.col); SFX.good(); }
      },
      draw(s, c) {
        s.P.forEach((p) => {
          const w = s.r * 3.6, h = s.r * 2.3;
          c.save(); c.translate(p.x, p.y); c.rotate(p.dir);
          c.fillStyle = 'rgba(12,6,32,.3)'; c.beginPath(); c.ellipse(3, 6, w * .58, h * .55, 0, 0, TAU); c.fill();
          if (p.boostT > 0) poly(c, [[-w * .55, -h * .2], [-w * 1.05, 0], [-w * .55, h * .2]], '#ff9a3d', 0);
          if (boat) {
            const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, shade(p.col, -.35)); g.addColorStop(.5, shade(p.col, .3)); g.addColorStop(1, shade(p.col, -.35));
            c.beginPath(); c.moveTo(-w * .55, -h * .42); c.quadraticCurveTo(w * .3, -h * .66, w * .72, 0); c.quadraticCurveTo(w * .3, h * .66, -w * .55, h * .42); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
            rr(c, -w * .38, -h * .26, w * .5, h * .52, 7, '#fffaf2', 1.8); rr(c, w * .08, -h * .2, w * .12, h * .4, 3, '#7fb8ea', 1.4); rr(c, -w * .72, -h * .18, w * .18, h * .36, 3, '#453a66', 2);
          } else car(c, p.car, w, h, p.col);
          c.restore();
          disc(c, p.x, p.y - s.r * .15, s.r * .6, '#fffaf2', 2); c.save(); c.beginPath(); c.arc(p.x, p.y - s.r * .15, s.r * .56, 0, TAU); c.clip(); p.R.draw(c, p.x, p.y + s.r * 1.25, s.r * 2.35, false, false, 0); c.restore();
        });
      },
      over(s, c) { (s.T.bridge || []).forEach((v, k) => arch(c, s.track.at(v * s.track.len, 0), s.road, k)); },
      ai(s, p) {
        const ahead = s.track.at(p.at + s.W * [.15, .19, .21][s.lvl], Math.sin(p.id * 2 + s.t * .5) * s.road * .28);
        return { x: p.x + (ahead.x - p.x) * 3, y: p.y + (ahead.y - p.y) * 3 };
      }
    });
    const d = G[G.length - 1];
    d.goal = 3;
    if (!boat) d.cars = window.Gfx.cars.map((k, i) => k.name.map((n, l) => n + ' · ' + ['السرعة', 'Vitesse', 'Speed'][l] + ' ' + speedOf(i) + '/5'));
  }
  racing('race', N('سباق السيارات', 'Course de voitures', 'Car race'), N('ثلاث لفات. احذر الحواجز والوحل، ولكل سيارة سرعتها.', '3 tours. Barrières et boue ; chaque voiture a sa vitesse.', '3 laps. Barriers and mud; every car has its own speed.'), false);
  racing('boats', N('سباق القوارب', 'Course de bateaux', 'Boat race'), N('ثلاث لفات على الماء تحت القناطر.', '3 tours sur l’eau, sous les ponts.', '3 laps on water, under the bridges.'), true);
});
