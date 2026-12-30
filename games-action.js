/* ألعاب الحركة: ساحة كاملة وزر واحد لكل لاعب (اللاعب 1 أسفل، اللاعب 2 أعلى) */
window.ActionGames = function (H) {
  'use strict';
  const { rnd, SFX, sprite, field, court, tr, holdText } = H;
  const INK = '#2a1a3e', COL = ['#2f9bff', '#ff4d5e'], TAU = Math.PI * 2;

  // ---------- أدوات رسم ----------
  const disc = (c, x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 3.5; c.strokeStyle = INK; c.stroke(); } };
  const box = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); };
  const shadow = (c, x, y, r) => { c.fillStyle = 'rgba(30,15,50,.22)'; c.beginPath(); c.ellipse(x + 4, y + 7, r, r * .8, 0, 0, TAU); c.fill(); };
  function arrow(c, x, y, a, from, len, color) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(from, -6); c.lineTo(from + len - 12, -6); c.lineTo(from + len - 12, -13); c.lineTo(from + len + 6, 0); c.lineTo(from + len - 12, 13); c.lineTo(from + len - 12, 6); c.lineTo(from, 6); c.closePath();
    c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore();
  }
  // الشخصية من الأعلى: جسم بلون اللاعب وعليه وجه شخصيته
  function hero(c, p, i, r, face) {
    shadow(c, p.x, p.y, r); disc(c, p.x, p.y, r, COL[i], 4);
    c.save(); c.translate(p.x, p.y); if (i) c.rotate(Math.PI);
    c.beginPath(); c.arc(0, 0, r - 2.5, 0, TAU); c.clip();
    if (face.complete && face.naturalWidth) c.drawImage(face, -r * .82, -r * .86, r * 1.64, r * 1.64);
    c.restore();
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // زر كبير في ركن كل لاعب، يعمل باللمس المتعدد
  function buttons(g, label) {
    const held = [false, false], taps = [null, null], releases = [null, null];
    const root = document.getElementById('arena');
    const nodes = [0, 1].map((i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fire f' + (i + 1); b.textContent = label;
      const up = () => { if (!held[i]) return; held[i] = false; b.classList.remove('down'); if (releases[i] && !g.paused && !g.over) releases[i](); };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.paused || g.over) return; try { b.setPointerCapture(e.pointerId); } catch (x) {} held[i] = true; b.classList.add('down'); SFX.tap(); if (taps[i]) taps[i](); });
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      (root.querySelector('.pstrip.s' + (i + 1)) || root).append(b); return b;
    });
    return { held, nodes, onTap: (i, fn) => { taps[i] = fn; }, onRelease: (i, fn) => { releases[i] = fn; } };
  }
  function body(x, y, a) { return { x, y, vx: 0, vy: 0, a: a || 0 }; }
  // تصادم دائرتين مع تبادل السرعة
  function bump(p, q, min, mp, mq, bounce) {
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
    if (d >= min) return false;
    const nx = dx / d, ny = dy / d, over = min - d, total = mp + mq;
    p.x -= nx * over * mq / total; p.y -= ny * over * mq / total; q.x += nx * over * mp / total; q.y += ny * over * mp / total;
    const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
    if (rel < 0) {
      const j = -(1 + bounce) * rel / (1 / mp + 1 / mq);
      p.vx -= j / mp * nx; p.vy -= j / mp * ny; q.vx += j / mq * nx; q.vy += j / mq * ny;
      SFX.hit();
    }
    return true;
  }
  // الحركة: من يضغط يندفع في اتجاه سهمه، ومن يترك يدور سهمه
  function drive(p, held, dt, power, spin) {
    if (held) { p.vx += Math.cos(p.a) * power * dt; p.vy += Math.sin(p.a) * power * dt; } else p.a += spin * dt;
    const drag = Math.pow(.12, dt); p.vx *= drag; p.vy *= drag;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }

  // ---------- سومو ----------
  function sumo(g) {
    const f = field(g), { c, W, H: Hh } = f, ring = Math.min(W * .46, Hh * .34), r = ring * .2, cx = W / 2, cy = Hh / 2;
    const B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    let P, busy;
    const reset = () => { busy = false; P = [body(cx, cy + ring * .55, -Math.PI / 2), body(cx, cy - ring * .55, Math.PI / 2)]; };
    reset();
    g.loop((dt) => {
      if (dt && !busy) {
        P.forEach((p, i) => drive(p, B.held[i], dt, ring * 5.2, 3.6));
        bump(P[0], P[1], r * 2, 1, 1, 1.15);
        const out = P.map((p) => Math.hypot(p.x - cx, p.y - cy) > ring);
        if (out[0] || out[1]) { busy = true; if (out[0] && out[1]) g.later(reset, 800); else g.point(out[0] ? 1 : 0, reset); }
      }
      c.fillStyle = '#f2c57c'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(160,100,40,.18)'; for (let y = 0; y < Hh; y += 34) c.fillRect(0, y, W, 15);
      disc(c, cx, cy + 9, ring + 12, '#8a5a3b', 4); disc(c, cx, cy, ring + 12, '#e9a85b', 4); disc(c, cx, cy, ring, '#fff1d0', 4);
      c.strokeStyle = 'rgba(42,26,62,.25)'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, ring * .42, 0, TAU); c.stroke();
      P.forEach((p, i) => { if (!B.held[i]) arrow(c, p.x, p.y, p.a, r + 6, r * 1.1, '#fff'); hero(c, p, i, r, faces[i]); });
    });
  }

  // ---------- كرة القدم ----------
  // لكل ملعب أرضية واحتكاك وعوائق تخصه. العوائق [x, y, نصف قطر] نسباً من العرض والارتفاع
  const PITCHES = [
    { name: ['العشب', 'Gazon', 'Grass'], bg: '#4cc05f', band: 'rgba(255,255,255,.09)', line: '#fff', drag: .5, grip: 1, goal: .46, bumps: [] },
    { name: ['الشاطئ', 'Plage', 'Beach'], bg: '#f4d58d', band: 'rgba(255,255,255,.22)', line: '#fff', drag: .2, grip: .85, goal: .5, bumps: [[.2, .5, .065], [.8, .5, .065]], deco: 'sea' },
    { name: ['الجليد', 'Glace', 'Ice'], bg: '#cfeefa', band: 'rgba(255,255,255,.5)', line: '#4f8ff7', drag: .88, grip: .6, goal: .42, bumps: [], deco: 'snow' },
    { name: ['الليل', 'Nuit', 'Night'], bg: '#1f3a63', band: 'rgba(255,255,255,.05)', line: '#7ff3ff', drag: .5, grip: 1, goal: .4, bumps: [[.3, .34, .05], [.7, .66, .05], [.7, .34, .05], [.3, .66, .05]], deco: 'stars' },
    { name: ['قاعة الخشب', 'Parquet', 'Indoor'], bg: '#d99a5b', band: 'rgba(120,60,20,.16)', line: '#fff', drag: .55, grip: 1.15, goal: .56, bumps: [[.5, .5, .09]], deco: 'planks' },
    { name: ['الوحل', 'Boue', 'Mud'], bg: '#9b7653', band: 'rgba(60,35,15,.18)', line: '#f3e2c7', drag: .1, grip: .8, goal: .6, bumps: [], deco: 'mud' },
    { name: ['الفضاء', 'Espace', 'Space'], bg: '#2a1f55', band: 'rgba(255,255,255,.04)', line: '#c9a7ff', drag: .8, grip: .75, goal: .46, bumps: [[.5, .36, .06], [.5, .64, .06]], deco: 'stars' }
  ];
  function scatter(c, W, Hh, color, n, r) { for (let k = 0; k < n; k++) disc(c, (k * 137 + 23) % W, (k * 211 + 41) % Hh, r * (1 + (k % 3) * .5), color, 0); }
  function soccer(g) {
    const P0 = PITCHES[g.map || 0];
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .082, br = r * .62, goal = W * P0.goal, m = 16;
    const B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    const bumps = P0.bumps.map(([x, y, rr]) => [W * x, Hh * y, W * rr]);
    let P, ball, busy, still = 0;
    const reset = () => { busy = false; still = 0; P = [body(W / 2, Hh * .78, -Math.PI / 2), body(W / 2, Hh * .22, Math.PI / 2)]; ball = body(W / 2 + (rnd(2) ? 3 : -3), Hh / 2 + (bumps.some((b) => b[0] === W / 2 && b[1] === Hh / 2) ? Hh * .1 * (rnd(2) ? 1 : -1) : 0)); };
    reset();
    const wall = (p, rad, open) => {
      if (p.x < m + rad) { p.x = m + rad; p.vx = Math.abs(p.vx) * .8; }
      if (p.x > W - m - rad) { p.x = W - m - rad; p.vx = -Math.abs(p.vx) * .8; }
      if (open && Math.abs(p.x - W / 2) < goal / 2) return;
      if (p.y < m + rad) { p.y = m + rad; p.vy = Math.abs(p.vy) * .8; }
      if (p.y > Hh - m - rad) { p.y = Hh - m - rad; p.vy = -Math.abs(p.vy) * .8; }
    };
    const rock = (p, rad) => bumps.forEach(([x, y, rr]) => {
      const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
      if (d >= rr + rad) return;
      const nx = dx / d, ny = dy / d, v = p.vx * nx + p.vy * ny;
      p.x = x + nx * (rr + rad); p.y = y + ny * (rr + rad);
      if (v < 0) { p.vx -= 1.9 * v * nx; p.vy -= 1.9 * v * ny; SFX.hit(); }
    });
    g.loop((dt) => {
      if (dt && !busy) {
        const h = dt / 3;
        for (let s = 0; s < 3; s++) {
          P.forEach((p, i) => {
            drive(p, B.held[i], h, W * 2.4 * P0.grip, 3.4);
            if (P0.grip < .8) { const back = Math.pow(3, h); p.vx *= back; p.vy *= back; }   // انزلاق
            wall(p, r); rock(p, r);
          });
          const drag = Math.pow(P0.drag, h); ball.vx *= drag; ball.vy *= drag; ball.x += ball.vx * h; ball.y += ball.vy * h;
          P.forEach((p) => bump(p, ball, r + br, 3, 1, .9));
          rock(ball, br); wall(ball, br, true);
          bump(P[0], P[1], r * 2, 1, 1, .8);
        }
        // الكرة المحشورة في ركن تُدفع نحو الوسط
        const corner = (ball.x < m + br * 3 || ball.x > W - m - br * 3) && (ball.y < m + br * 3 || ball.y > Hh - m - br * 3);
        still = corner ? still + dt : 0;
        if (still > 1) { still = 0; ball.vx = (W / 2 - ball.x) * 1.6; ball.vy = (Hh / 2 - ball.y) * .9; }
        if (ball.y < m - br || ball.y > Hh - m + br) { busy = true; g.point(ball.y < Hh / 2 ? 0 : 1, reset); }
      }
      c.fillStyle = P0.bg; c.fillRect(0, 0, W, Hh);
      c.fillStyle = P0.band;
      if (P0.deco === 'planks') for (let x = 0; x < W; x += 34) c.fillRect(x, 0, 16, Hh);
      else for (let y = 0; y < Hh; y += 80) c.fillRect(0, y, W, 40);
      if (P0.deco === 'snow') scatter(c, W, Hh, '#fff', 60, 2);
      if (P0.deco === 'stars') scatter(c, W, Hh, 'rgba(255,255,255,.6)', 70, 1);
      if (P0.deco === 'mud') scatter(c, W, Hh, 'rgba(70,40,18,.35)', 30, 9);
      if (P0.deco === 'sea') { c.fillStyle = '#5fd0ee'; [0, W - 12].forEach((x) => c.fillRect(x, 0, 12, Hh)); scatter(c, W, Hh, 'rgba(180,130,60,.3)', 60, 2); }
      c.strokeStyle = P0.line; c.lineWidth = 4; c.strokeRect(m, m, W - 2 * m, Hh - 2 * m);
      c.beginPath(); c.moveTo(m, Hh / 2); c.lineTo(W - m, Hh / 2); c.stroke(); c.beginPath(); c.arc(W / 2, Hh / 2, W * .17, 0, TAU); c.stroke();
      [0, Hh - m - 2].forEach((y, i) => box(c, (W - goal) / 2, y, goal, m + 2, 5, COL[i ? 0 : 1]));
      bumps.forEach(([x, y, rr]) => { shadow(c, x, y, rr); disc(c, x, y, rr, '#ffd23f'); disc(c, x, y, rr * .6, '#ff5263'); disc(c, x, y, rr * .22, '#fff', 0); });
      P.forEach((p, i) => { if (!B.held[i]) arrow(c, p.x, p.y, p.a, r + 6, r * 1.2, '#ffd23f'); hero(c, p, i, r, faces[i]); });
      shadow(c, ball.x, ball.y, br); disc(c, ball.x, ball.y, br, '#fff');
      for (let k = 0; k < 5; k++) disc(c, ball.x + Math.cos(k * 1.257) * br * .6, ball.y + Math.sin(k * 1.257) * br * .6, br * .17, INK, 0);
      disc(c, ball.x, ball.y, br * .28, INK, 0);
    });
  }

  // شرر وانفجارات
  function burst(list, x, y, colors, n, sp) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random()); list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .4 + Math.random() * .3, r: 3 + Math.random() * 5, color: colors[k % colors.length] }); } }
  function bits(c, list, dt) {
    return list.filter((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) return false; disc(c, p.x, p.y, p.r * Math.min(1, p.t * 2.5), p.color, 0); return true; });
  }

  // ---------- معركة الدبابات ----------
  // نصف الخريطة العلوي فقط: [x, y, قوة] والنصف السفلي انعكاسه. القوة 9 = حجر لا يتكسر، 2 = صندوق
  const ARENAS = [
    { name: ['الصحراء', 'Désert', 'Desert'], bg: '#e5c07b', tile: 'rgba(150,100,40,.1)', plant: '#6cc261', crate: ['#8a5a3b', '#d9a066'],
      half: [[.28, .3, 2], [.5, .27, 2], [.72, .3, 2], [.5, .5, 9], [.39, .5, 2], [.1, .5, 9]] },
    { name: ['الثلج', 'Neige', 'Snow'], bg: '#e8f6ff', tile: 'rgba(90,150,210,.12)', plant: '#8fd0e8', crate: ['#4f8fb8', '#a9e2ff'],
      half: [[.2, .28, 9], [.31, .28, 2], [.8, .4, 9], [.69, .4, 2], [.44, .5, 2], [.56, .5, 2]] },
    { name: ['المدينة', 'Ville', 'City'], bg: '#8b8fa3', tile: 'rgba(255,255,255,.1)', plant: '#b9bdd0', crate: ['#a44a3f', '#e2735f'],
      half: [[.22, .34, 9], [.33, .34, 9], [.22, .42, 9], [.78, .34, 9], [.67, .34, 9], [.78, .42, 9], [.5, .46, 2], [.5, .54, 2]] },
    { name: ['الغابة', 'Jungle', 'Jungle'], bg: '#6fbf5b', tile: 'rgba(20,80,20,.14)', plant: '#2f9a4a', crate: ['#6e4527', '#b07a46'],
      half: [[.12, .36, 2], [.23, .36, 2], [.34, .36, 2], [.66, .36, 2], [.77, .36, 2], [.88, .36, 2], [.5, .5, 9], [.5, .28, 2]] },
    { name: ['القمر', 'Lune', 'Moon'], bg: '#4a4468', tile: 'rgba(255,255,255,.05)', plant: '#7d75a3', crate: ['#3b6f8a', '#63c3d9'],
      half: [[.35, .4, 9], [.65, .4, 9], [.35, .5, 2], [.65, .5, 2], [.14, .24, 2], [.86, .24, 2]] },
    { name: ['القلعة', 'Forteresse', 'Fortress'], bg: '#cdb89a', tile: 'rgba(80,60,40,.14)', plant: '#8fa85a', crate: ['#5d5878', '#c9b27c'],
      half: [[.28, .25, 9], [.72, .25, 9], [.39, .25, 2], [.61, .25, 2], [.28, .33, 2], [.72, .33, 2], [.08, .46, 9], [.19, .46, 2], [.92, .46, 9], [.81, .46, 2], [.5, .5, 9]] },
    { name: ['المفتوحة', 'Terrain nu', 'Open field'], bg: '#f2a65a', tile: 'rgba(160,60,20,.12)', plant: '#d9773a', crate: ['#8a5a3b', '#d9a066'],
      half: [[.5, .42, 9]] }
  ];
  function tanks(g) {
    const A = ARENAS[g.map || 0];
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .062, B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    const s = r * 1.5;
    let T, shots, busy, cool, fx = [], shake = 0, walls;
    const block = (x, y, hp) => ({ x: x - s / 2, y: y - s / 2, hp });
    const reset = () => {
      busy = false; shots = []; cool = [0, 0]; fx = [];
      T = [body(W / 2, Hh - r * 2, -Math.PI / 2), body(W / 2, r * 2, Math.PI / 2)];
      walls = [];
      A.half.forEach(([x, y, hp]) => {
        walls.push(block(W * x, Hh * y, hp));
        if (Math.abs(x - .5) > .01 || Math.abs(y - .5) > .01) { const mx = 1 - x, my = 1 - y; if (!A.half.some((o) => Math.abs(o[0] - mx) < .01 && Math.abs(o[1] - my) < .01)) walls.push(block(W * mx, Hh * my, hp)); }
      });
    };
    reset();
    const inside = (w, x, y, pad) => x > w.x - pad && x < w.x + s + pad && y > w.y - pad && y < w.y + s + pad;
    [0, 1].forEach((i) => B.onTap(i, () => {
      if (busy || cool[i] > 0) return;
      const t = T[i], dx = Math.cos(t.a), dy = Math.sin(t.a); cool[i] = .65; SFX.go();
      shots.push({ x: t.x + dx * r * 1.6, y: t.y + dy * r * 1.6, vx: dx * W * 1.2, vy: dy * W * 1.2, life: 1.6, by: i });
      burst(fx, t.x + dx * r * 1.7, t.y + dy * r * 1.7, ['#ffd23f', '#fff'], 6, 60);
    }));
    g.loop((dt) => {
      if (dt) shake = Math.max(0, shake - dt);
      if (dt && !busy) {
        cool = cool.map((v) => v - dt);
        T.forEach((t, i) => {
          if (B.held[i]) { t.x += Math.cos(t.a) * W * .26 * dt; t.y += Math.sin(t.a) * W * .26 * dt; } else t.a += 2.4 * dt;
          t.x = clamp(t.x, r, W - r); t.y = clamp(t.y, r, Hh - r);
          walls.forEach((w) => {
            const nx = clamp(t.x, w.x, w.x + s), ny = clamp(t.y, w.y, w.y + s), d = Math.hypot(t.x - nx, t.y - ny);
            if (d < r && d > 0) { t.x = nx + (t.x - nx) / d * r; t.y = ny + (t.y - ny) / d * r; }
          });
        });
        shots = shots.filter((q) => {
          q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
          if (q.x < 6 || q.x > W - 6) { q.vx *= -1; q.x = clamp(q.x, 6, W - 6); }
          if (q.y < 6 || q.y > Hh - 6) { q.vy *= -1; q.y = clamp(q.y, 6, Hh - 6); }
          const w = walls.find((o) => inside(o, q.x, q.y, 5));
          if (w) {
            SFX.hit();
            if (w.hp < 9 && --w.hp <= 0) { walls.splice(walls.indexOf(w), 1); burst(fx, q.x, q.y, A.crate, 14, 150); }
            else burst(fx, q.x, q.y, ['#ffd23f', '#fff'], 6, 100);
            return false;
          }
          const hit = 1 - q.by;
          if (!busy && Math.hypot(q.x - T[hit].x, q.y - T[hit].y) < r + 6) {
            busy = true; SFX.bad(); T[hit].dead = true; shake = .45;
            burst(fx, T[hit].x, T[hit].y, ['#ff9a3d', '#ffd23f', '#5d527a'], 34, 210); g.point(q.by, reset); return false;
          }
          return q.life > 0;
        });
      }
      c.save();
      if (shake > 0) c.translate((Math.random() - .5) * 12, (Math.random() - .5) * 12);
      c.fillStyle = A.bg; c.fillRect(-10, -10, W + 20, Hh + 20);
      for (let y = 0; y * 48 < Hh; y++) for (let x = 0; x * 48 < W; x++) if ((x + y) % 2) { c.fillStyle = A.tile; c.fillRect(x * 48, y * 48, 48, 48); }
      for (let k = 0; k < 14; k++) { const x = (k * 173 + 30) % W, y = (k * 251 + 60) % Hh; [-7, 0, 7].forEach((d) => disc(c, x + d, y - (d ? 0 : 5), 6, A.plant, 0)); }
      walls.forEach((w) => {
        box(c, w.x, w.y + 5, s, s - 2, 7, w.hp > 8 ? '#5d5878' : A.crate[0]);
        box(c, w.x, w.y - 2, s, s - 2, 7, w.hp > 8 ? '#a7a2c0' : A.crate[1]);
        c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath();
        if (w.hp > 8) { c.moveTo(w.x + 6, w.y + s * .45); c.lineTo(w.x + s - 6, w.y + s * .45); }
        else { c.moveTo(w.x + 6, w.y + 4); c.lineTo(w.x + s - 6, w.y + s - 10); c.moveTo(w.x + s - 6, w.y + 4); c.lineTo(w.x + 6, w.y + s - 10); }
        if (w.hp === 1) { c.moveTo(w.x + s * .5, w.y - 2); c.lineTo(w.x + s * .35, w.y + s * .4); c.lineTo(w.x + s * .6, w.y + s * .7); }
        c.stroke();
      });
      T.forEach((t, i) => {
        shadow(c, t.x, t.y, r * 1.2);
        c.save(); c.translate(t.x, t.y); c.rotate(t.a);
        [-r * 1.1, r * .55].forEach((y) => { box(c, -r * 1.2, y, r * 2.4, r * .55, 6, '#4a3f66'); c.fillStyle = '#7b6fa3'; for (let k = 0; k < 5; k++) c.fillRect(-r + k * r * .48, y + 3, 4, r * .55 - 6); });
        box(c, -r, -r * .72, r * 2, r * 1.44, 10, t.dead ? '#555' : COL[i]); box(c, r * .5, -r * .18, r * 1.2, r * .36, 4, '#fff'); box(c, r * 1.55, -r * .26, r * .25, r * .52, 3, INK);
        c.rotate(Math.PI / 2);
        disc(c, 0, 0, r * .68, '#fffaf2');
        c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.clip();
        if (faces[i].complete && faces[i].naturalWidth) c.drawImage(faces[i], -r * .62, -r * .62, r * 1.24, r * 1.24);
        c.restore();
      });
      shots.forEach((q) => { disc(c, q.x - q.vx * .025, q.y - q.vy * .025, 4, 'rgba(255,154,61,.7)', 0); disc(c, q.x, q.y, 6.5, '#ffd23f', 2.5); });
      fx = bits(c, fx, dt);
      c.restore();
    });
  }

  // ---------- سباق السيارات ----------
  // كل حلبة منحنى مغلق: n يربّع الشكل، و k/a/p تضيف انبعاجات
  const TRACKS = [
    { name: ['البيضوية', 'Ovale', 'Oval'], n: 3.4, waves: [], th: 'grass' },
    { name: ['الفول', 'Haricot', 'Bean'], n: 2.6, waves: [[1, .2, 0]], th: 'beach' },
    { name: ['الساعة الرملية', 'Sablier', 'Hourglass'], n: 2.6, waves: [[2, -.22, 0]], th: 'desert' },
    { name: ['المثلث', 'Triangle', 'Triangle'], n: 2, waves: [[3, .14, .5]], th: 'snow' },
    { name: ['المربع', 'Carré', 'Square'], n: 6, waves: [], th: 'city' },
    { name: ['المتعرجة', 'Sinueuse', 'Wavy'], n: 2.8, waves: [[5, .08, 0]], th: 'jungle' },
    { name: ['الماسة', 'Diamant', 'Diamond'], n: 1.45, waves: [], th: 'night' },
    { name: ['النجمة', 'Étoile', 'Star'], n: 2.2, waves: [[4, .14, 0]], th: 'lava' },
    { name: ['البيضة', 'Œuf', 'Egg'], n: 2.3, waves: [[1, .14, 1.571], [3, .05, 0]], th: 'candy' },
    { name: ['الملتوية', 'Tordue', 'Twisted'], n: 2.6, waves: [[2, .12, 1.2], [3, .1, 0]], th: 'space' }
  ];
  const THEMES = {
    grass: { bg: '#5ecb6b', road: '#6d6789', kerb: '#ff5263', deco: ['#2f9a4a', '#4cc05f'] },
    beach: { bg: '#f4d58d', road: '#8d8399', kerb: '#2f9bff', deco: ['#1fa98a', '#5fd0ee'] },
    desert: { bg: '#e8b06a', road: '#7a6470', kerb: '#d6453c', deco: ['#4f9a55', '#c58a4a'] },
    snow: { bg: '#e8f6ff', road: '#7b86a8', kerb: '#4f8ff7', deco: ['#3d8f7a', '#ffffff'] },
    city: { bg: '#9a9db1', road: '#4d4a63', kerb: '#ffd23f', deco: ['#6a5cff', '#ff8a2a'] },
    jungle: { bg: '#3f9a4d', road: '#8a6a4f', kerb: '#ffd23f', deco: ['#1f6b33', '#7ccf5a'] },
    night: { bg: '#1c2450', road: '#3b3866', kerb: '#2fe0ff', deco: ['#ffd23f', '#8d6bff'] },
    lava: { bg: '#5a2330', road: '#4a3f52', kerb: '#ff8a2a', deco: ['#ff5a2a', '#ffd23f'] },
    candy: { bg: '#ffc2dd', road: '#8d5fb8', kerb: '#ffffff', deco: ['#ff5a9a', '#5fe0c8'] },
    space: { bg: '#24184a', road: '#5a4f8a', kerb: '#c9a7ff', deco: ['#ffffff', '#ff9ad5'] }
  };
  const CARS = [['رياضية', 'Sport', 'Sports'], ['فورمولا', 'Formule', 'Formula'], ['شاحنة', 'Camion', 'Truck'], ['عربة الرمال', 'Buggy', 'Buggy'], ['صاروخية', 'Fusée', 'Rocket'], ['كلاسيكية', 'Rétro', 'Classic']];
  // يرسم السيارة متجهة نحو اليمين بعرض w وارتفاع h
  function car(c, kind, w, h, color) {
    const wheels = (ww, wh, out) => [[-w * .34, -h / 2 - out], [w * .18, -h / 2 - out], [-w * .34, h / 2 + out - wh], [w * .18, h / 2 + out - wh]].forEach(([x, y]) => box(c, x, y, ww, wh, 3, INK));
    const tri = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); };
    if (kind === 1) { wheels(w * .26, h * .36, h * .2); box(c, -w * .56, -h * .55, w * .14, h * 1.1, 3, '#fffaf2'); box(c, w * .42, -h * .5, w * .13, h, 3, '#fffaf2'); box(c, -w * .45, -h * .24, w * .92, h * .48, h * .22, color); }
    else if (kind === 2) { wheels(w * .24, h * .34, h * .12); box(c, -w * .55, -h * .52, w * .7, h * 1.04, 4, '#d9a066'); box(c, -w * .4, -h * .3, w * .2, h * .6, 3, '#b07a46'); box(c, w * .14, -h * .48, w * .38, h * .96, 7, color); box(c, w * .38, -h * .36, w * .1, h * .72, 3, '#d7f1ff'); }
    else if (kind === 3) { wheels(w * .3, h * .46, h * .26); box(c, -w * .42, -h * .34, w * .86, h * .68, h * .2, color); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-w * .2, -h * .34, w * .34, h * .68); box(c, w * .4, -h * .28, w * .12, h * .14, 2, '#ffd23f'); box(c, w * .4, h * .14, w * .12, h * .14, 2, '#ffd23f'); }
    else if (kind === 4) { tri([[-w * .52, -h * .2], [-w * .82, 0], [-w * .52, h * .2]], '#ff9a3d'); tri([[-w * .2, -h * .3], [-w * .55, -h * .75], [-w * .5, -h * .2]], '#fffaf2'); tri([[-w * .2, h * .3], [-w * .55, h * .75], [-w * .5, h * .2]], '#fffaf2'); tri([[-w * .5, -h * .36], [w * .2, -h * .36], [w * .6, 0], [w * .2, h * .36], [-w * .5, h * .36]], color); box(c, w * .14, -h * .2, w * .16, h * .4, h * .18, '#d7f1ff'); }
    else if (kind === 5) { wheels(w * .2, h * .3, h * .08); box(c, -w / 2, -h * .42, w, h * .84, h * .42, color); box(c, -w * .28, -h * .34, w * .42, h * .68, h * .2, '#fffaf2'); box(c, w * .46, -h * .14, w * .09, h * .28, 3, '#ffd23f'); }
    else { wheels(w * .24, h * .32, h * .14); box(c, -w / 2, -h / 2, w, h, h * .4, color); box(c, w * .2, -h * .34, w * .16, h * .68, 4, '#d7f1ff'); box(c, -w * .5, -h * .5, w * .1, h, 3, INK); }
  }
  // نقاط الحلبة داخل المستطيل، مع المماس والانحناء
  function buildTrack(T, W, Hh, road) {
    const N = 480, pts = [];
    const sup = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / T.n);
    for (let k = 0; k < N; k++) {
      const t = -k / N * TAU, rr = 1 + T.waves.reduce((s, [m, a, p]) => s + a * Math.cos(m * t + p), 0);
      pts.push({ x: sup(Math.cos(t)) * rr, y: sup(Math.sin(t)) * rr });
    }
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = road + 14;
    pts.forEach((p) => { p.x = pad + (p.x - x0) / (x1 - x0) * (W - 2 * pad); p.y = pad + (p.y - y0) / (y1 - y0) * (Hh - 2 * pad); });
    let len = 0;
    pts.forEach((p, k) => { const q = pts[(k + 1) % N]; p.s = len; p.seg = Math.hypot(q.x - p.x, q.y - p.y); len += p.seg; p.ang = Math.atan2(q.y - p.y, q.x - p.x); });
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    pts.forEach((p, k) => { const a = pts[(k + N - 8) % N], b = pts[(k + 8) % N]; let arc = b.s - a.s; if (arc < 0) arc += len; p.curve = Math.abs(wrap(b.ang - a.ang)) / (arc || 1); });
    const sorted = pts.map((p) => p.curve).sort((a, b) => a - b), limit = Math.max(sorted[Math.floor(N * .62)], .0045);
    pts.forEach((p) => { p.turn = p.curve > limit; });
    // الموضع على المسار: المسافة على الوسط (مشتركة بين السيارتين) والإزاحة الجانبية
    const at = (d, off) => {
      d = ((d % len) + len) % len;
      let lo = 0, hi = N - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pts[mid].s <= d) lo = mid; else hi = mid - 1; }
      const p = pts[lo], q = pts[(lo + 1) % N], t = p.seg ? (d - p.s) / p.seg : 0, ang = p.ang + wrap(q.ang - p.ang) * t;
      return { x: p.x + (q.x - p.x) * t - Math.sin(ang) * off, y: p.y + (q.y - p.y) * t + Math.cos(ang) * off, ang, turn: p.turn };
    };
    return { pts, len, at };
  }
  function race(g) {
    const T = TRACKS[g.map || 0], TH = THEMES[T.th];
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    const road = Math.min(W * .12, 52), tr_ = buildTrack(T, W, Hh, road), L = tr_.len;
    const off = [road / 2, -road / 2], kinds = g.cars || [0, 1];
    const cars = [0, 1].map(() => ({ d: 0, v: 0, spin: 0, lap: 0 }));
    let wait = .5, fx = [];
    const loop = (from, to) => { c.beginPath(); const P = tr_.pts, N = P.length; for (let k = from; k <= to; k++) { const p = P[k % N]; k === from ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y); } };
    g.loop((dt) => {
      if (dt) {
        if (wait > 0) wait -= dt;
        else cars.forEach((car_, i) => {
          const p = tr_.at(car_.d, off[i]);
          if (car_.spin > 0) { car_.spin -= dt; return; }
          const top = L * .42, safe = L * .25;
          car_.v = clamp(car_.v + (B.held[i] ? L * .3 : -L * .45) * dt, 0, top);
          car_.d += car_.v * dt;
          if (car_.v > safe * .85 && Math.random() < .5) burst(fx, p.x - Math.cos(p.ang) * road * .5, p.y - Math.sin(p.ang) * road * .5, ['rgba(255,255,255,.75)'], 1, 30);
          if (tr_.at(car_.d, 0).turn && car_.v > safe) { car_.spin = 1.1; car_.v = 0; SFX.bad(); burst(fx, p.x, p.y, ['#ddd', '#ff9a3d'], 16, 130); }
          const lap = Math.floor(car_.d / L);
          if (lap > car_.lap && !g.over) { car_.lap = lap; g.point(i); }
        });
      }
      c.fillStyle = TH.bg; c.fillRect(0, 0, W, Hh);
      for (let k = 0; k < 34; k++) disc(c, (k * 149 + 17) % W, (k * 233 + 31) % Hh, 4 + (k % 3) * 2.5, TH.deco[k % 2], 0);
      c.lineJoin = 'round'; c.lineCap = 'round';
      const N = tr_.pts.length;
      loop(0, N); c.closePath();
      c.lineWidth = road * 2 + 16; c.strokeStyle = INK; c.stroke();
      c.lineWidth = road * 2 + 10; c.strokeStyle = '#fffaf2'; c.stroke();
      // حافة ملوّنة عند المنعطفات: هنا تترك الزر
      c.lineCap = 'butt';
      for (let k = 0; k < N;) { if (!tr_.pts[k].turn) { k++; continue; } let j = k; while (j < N && tr_.pts[j].turn) j++; loop(k, j); c.setLineDash([10, 10]); c.lineWidth = road * 2 + 10; c.strokeStyle = TH.kerb; c.stroke(); c.setLineDash([]); k = j; }
      loop(0, N); c.closePath(); c.lineWidth = road * 2 - 2; c.strokeStyle = TH.road; c.stroke();
      c.setLineDash([14, 14]); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.setLineDash([]);
      const s0 = tr_.at(0, 0);
      c.save(); c.translate(s0.x, s0.y); c.rotate(s0.ang);
      const n = 8, cell = road * 2 / n;
      for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(-7, -road + k * cell, 7, cell); c.fillStyle = k % 2 ? '#fff' : INK; c.fillRect(0, -road + k * cell, 7, cell); }
      c.restore();
      cars.forEach((car_, i) => {
        const p = tr_.at(car_.d, off[i]), w = road * .92, h = road * .58;
        c.save(); c.translate(p.x, p.y); c.rotate(p.ang + (car_.spin > 0 ? car_.spin * 14 : 0));
        car(c, kinds[i], w, h, COL[i]);
        c.rotate(Math.PI / 2);
        disc(c, 0, w * .06, h * .4, '#fffaf2', 2.5);
        c.beginPath(); c.arc(0, w * .06, h * .38, 0, TAU); c.clip();
        if (faces[i].complete && faces[i].naturalWidth) c.drawImage(faces[i], -h * .4, w * .06 - h * .4, h * .8, h * .8);
        c.restore();
      });
      fx = bits(c, fx, dt);
    });
  }

  // ---------- الغولف المصغر ----------
  // حواجز النصف السفلي [x, y, عرض, ارتفاع] نسباً، والنصف العلوي انعكاسها. posts دوائر، sand رمل يبطّئ
  const COURSES = [
    { name: ['الحاجز', 'La barrière', 'The wall'], walls: [[.34, .64, .32, .025]] },
    { name: ['البوابة', 'La porte', 'The gate'], walls: [[0, .66, .36, .025], [.64, .66, .36, .025]] },
    { name: ['المتاهة', 'Le zigzag', 'Zigzag'], walls: [[0, .7, .62, .025], [.38, .58, .62, .025]] },
    { name: ['الأعمدة', 'Les poteaux', 'Posts'], walls: [], posts: [[.5, .68], [.32, .62], [.68, .62], [.5, .56], [.14, .68], [.86, .68]] },
    { name: ['الرمال', 'Le sable', 'Sand trap'], walls: [[.42, .69, .16, .025]], sand: [[.1, .54, .34, .11], [.56, .54, .34, .11]] },
    { name: ['القمع', 'L’entonnoir', 'Funnel'], walls: [[0, .6, .2, .025], [.8, .6, .2, .025], [.16, .57, .2, .025], [.64, .57, .2, .025]], posts: [[.5, .66]] },
    { name: ['القلعة', 'Le fort', 'Fort'], walls: [[.32, .57, .36, .022], [.32, .57, .045, .07], [.635, .57, .045, .07]] },
    { name: ['الممر', 'Le couloir', 'Corridor'], walls: [[.3, .56, .04, .2], [.66, .56, .04, .2]], sand: [[.34, .6, .32, .06]] },
    { name: ['الفوضى', 'Le chaos', 'Chaos'], walls: [[.08, .62, .24, .022], [.55, .7, .26, .022]], posts: [[.46, .6], [.74, .57], [.24, .73]] }
  ];
  const GREENS = [['#56c465', '#b97f4a', '#d9a066'], ['#4bb3a0', '#8a5a9a', '#e0a0e8'], ['#6cbf4d', '#7b6f8f', '#b7b3cb'], ['#58b0e0', '#d88a3c', '#ffc46b']];
  function golf(g) {
    const C_ = COURSES[g.map || 0], G_ = GREENS[(g.map || 0) % GREENS.length];
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), r = Math.min(W, Hh) * .028, hole = r * 1.9, m = 14;
    const faces = null; void faces;
    let balls, busy;
    const cup = { x: W / 2, y: Hh / 2 };
    const both = (list, fn) => list.flatMap((v) => [fn(v, false), fn(v, true)]);
    const walls = both(C_.walls, ([x, y, w, h], flip) => ({ x: W * (flip ? 1 - x - w : x), y: Hh * (flip ? 1 - y - h : y), w: W * w, h: Math.max(14, Hh * h) }));
    const posts = both(C_.posts || [], ([x, y], flip) => ({ x: W * (flip ? 1 - x : x), y: Hh * (flip ? 1 - y : y), r: W * .032 }));
    const sand = both(C_.sand || [], ([x, y, w, h], flip) => ({ x: W * (flip ? 1 - x - w : x), y: Hh * (flip ? 1 - y - h : y), w: W * w, h: Hh * h }));
    const start = (i) => Object.assign(body(W / 2, i ? Hh * .11 : Hh * .89, i ? Math.PI / 2 : -Math.PI / 2), { power: 0 });
    function reset() { busy = false; balls = [start(0), start(1)]; }
    reset();
    const still = (b) => Math.hypot(b.vx, b.vy) < 8;
    [0, 1].forEach((i) => {
      B.onRelease(i, () => { const b = balls[i]; if (busy || !still(b) || !b.power) return; const v = Hh * (.35 + b.power * 1.25); b.vx = Math.cos(b.a) * v; b.vy = Math.sin(b.a) * v; b.power = 0; SFX.hit(); });
    });
    g.loop((dt) => {
      if (dt && !busy) {
        balls.forEach((b, i) => {
          if (still(b)) {
            b.vx = b.vy = 0;
            if (B.held[i]) b.power = Math.min(1, b.power + dt * .85); else b.a += 2 * dt;
          }
          const h = dt / 4;
          for (let s = 0; s < 4; s++) {
            const px = b.x, py = b.y;
            b.x += b.vx * h; b.y += b.vy * h;
            if (b.x < m + r || b.x > W - m - r) { b.vx *= -.8; b.x = clamp(b.x, m + r, W - m - r); SFX.hit(); }
            if (b.y < m + r || b.y > Hh - m - r) { b.vy *= -.8; b.y = clamp(b.y, m + r, Hh - m - r); SFX.hit(); }
            walls.forEach((w) => {
              if (b.x + r <= w.x || b.x - r >= w.x + w.w || b.y + r <= w.y || b.y - r >= w.y + w.h) return;
              if (py + r <= w.y || py - r >= w.y + w.h) { b.vy *= -.8; b.y = py; } else { b.vx *= -.8; b.x = px; }
              SFX.hit();
            });
            posts.forEach((q) => {
              const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 1;
              if (d >= q.r + r) return;
              const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny;
              b.x = q.x + nx * (q.r + r); b.y = q.y + ny * (q.r + r);
              if (v < 0) { b.vx -= 1.8 * v * nx; b.vy -= 1.8 * v * ny; SFX.hit(); }
            });
          }
          const slow = sand.some((q) => b.x > q.x && b.x < q.x + q.w && b.y > q.y && b.y < q.y + q.h);
          const drag = Math.pow(slow ? .04 : .28, dt); b.vx *= drag; b.vy *= drag;
          if (!busy && Math.hypot(b.x - cup.x, b.y - cup.y) < hole && Math.hypot(b.vx, b.vy) < Hh * .75) { busy = true; b.x = cup.x; b.y = cup.y; b.vx = b.vy = 0; g.point(i, reset); }
        });
        bump(balls[0], balls[1], r * 2, 1, 1, .9);
      }
      c.fillStyle = G_[0]; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < W; x += 56) c.fillRect(x, 0, 28, Hh);
      sand.forEach((q) => { box(c, q.x, q.y, q.w, q.h, 24, '#f4d58d'); c.fillStyle = 'rgba(160,110,40,.35)'; for (let k = 0; k < 24; k++) c.fillRect(q.x + 8 + (k * 37) % (q.w - 16), q.y + 8 + (k * 23) % (q.h - 16), 3, 3); });
      c.lineWidth = m * 2; c.strokeStyle = G_[1]; c.strokeRect(0, 0, W, Hh); c.lineWidth = 3.5; c.strokeStyle = INK; c.strokeRect(m, m, W - 2 * m, Hh - 2 * m);
      walls.forEach((w) => box(c, w.x, w.y, w.w, w.h, 7, G_[2]));
      posts.forEach((q) => { shadow(c, q.x, q.y, q.r); disc(c, q.x, q.y, q.r, G_[2]); disc(c, q.x, q.y, q.r * .45, '#fffaf2', 0); });
      disc(c, cup.x, cup.y, hole, '#1d3a22');
      balls.forEach((b, i) => {
        if (still(b) && !busy) arrow(c, b.x, b.y, b.a, r + 7, 24 + b.power * 60, b.power > .8 ? '#ff4d5e' : b.power > 0 ? '#ffd23f' : '#fff');
        shadow(c, b.x, b.y, r); disc(c, b.x, b.y, r + 2, COL[i]); disc(c, b.x, b.y, r * .6, '#fff', 0);
      });
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(cup.x, cup.y); c.lineTo(cup.x, cup.y - 36); c.stroke();
      c.beginPath(); c.moveTo(cup.x, cup.y - 36); c.lineTo(cup.x + 24, cup.y - 28); c.lineTo(cup.x, cup.y - 20); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.stroke();
    });
  }

  // ---------- ضربات الجزاء ----------
  function penalty(g) {
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), r = Math.min(W, Hh) * .08, goal = W * .76;
    const faces = [sprite(0), sprite(1)];
    const top = Hh * .12, line = Hh * .36, spot = Hh * .76;   // العارضة، خط المرمى، نقطة الجزاء
    const word = { goal: tr(['هدف!', 'BUT !', 'GOAL!']), save: tr(['تصدّى!', 'Arrêt !', 'Saved!']), miss: tr(['خارج!', 'À côté !', 'Wide!']) };
    let shooter = g.first, s, fx = [];
    // يسار الحارس (من جهته) هو دائماً الاتجاه +1 في إحداثيات الملعب
    const dives = [0, 1].map((i) => {
      const box_ = document.createElement('div'); box_.className = 'dives';
      [[1, '‹‹'], [-1, '››']].forEach(([dir, mark]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'fire'; b.textContent = mark; b.dataset.dir = dir; b.setAttribute('aria-label', dir > 0 ? 'left' : 'right');
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.paused || g.over || s.done || i === shooter || s.dive !== null) return; s.dive = dir; SFX.tap(); });
        box_.append(b);
      });
      B.nodes[i].parentNode.append(box_); return box_;
    });
    function labels() {
      B.nodes[shooter].textContent = tr(['سدّد', 'TIRE', 'SHOOT']);
      [0, 1].forEach((i) => { B.nodes[i].hidden = i !== shooter; dives[i].hidden = i === shooter; });
    }
    function reset() { s = { aim: 0, dir: 1, keep: 0, kdir: 1, dive: null, shot: null, done: false, res: '', age: 0 }; labels(); }
    reset();
    const next = () => { shooter = 1 - shooter; reset(); };
    [0, 1].forEach((i) => B.onTap(i, () => {
      if (s.done || i !== shooter || s.shot) return;
      s.shot = { x: W / 2, y: spot, tx: W / 2 + s.aim * goal * .6, t: 0 }; SFX.hit();
    }));
    g.loop((dt) => {
      if (dt && s.done) s.age += dt;
      if (dt && !s.done) {
        if (!s.shot) { s.aim += s.dir * dt * 1.5; if (Math.abs(s.aim) > 1) { s.aim = Math.sign(s.aim); s.dir *= -1; } }
        if (s.dive === null) { s.keep += s.kdir * dt * .9; if (Math.abs(s.keep) > .6) { s.keep = .6 * Math.sign(s.keep); s.kdir *= -1; } }
        else s.keep = clamp(s.keep + s.dive * dt * 2.3, -.92, .92);
        const b = s.shot;
        if (b) {
          b.t += dt * 2.1;
          const k = Math.min(1, b.t), kx = W / 2 + s.keep * goal / 2, end = line - 26;
          b.x = W / 2 + (b.tx - W / 2) * k; b.y = spot + (end - spot) * k;
          if (b.y < line + r * .6 && Math.abs(b.x - kx) < r * 1.45) { s.done = true; s.res = 'save'; SFX.bad(); g.later(next, 1500); }
          else if (k >= 1) {
            s.done = true;
            if (Math.abs(b.x - W / 2) < goal / 2 - 4) { s.res = 'goal'; burst(fx, b.x, b.y, ['#ffd23f', '#fff', COL[shooter]], 40, 220); g.point(shooter, next); }
            else { s.res = 'miss'; SFX.bad(); g.later(next, 1500); }
          }
        }
      }
      c.save();
      // الملعب يدور ليكون المرمى دائماً أمام المسدد
      if (shooter === 1) { c.translate(W, Hh); c.rotate(Math.PI); }
      c.fillStyle = '#4a3a8c'; c.fillRect(0, 0, W, top + 30);
      for (let row = 0; row < 4; row++) for (let x = (row % 2) * 9 + 6; x < W; x += 18) disc(c, x, 12 + row * 17 + (s.res === 'goal' ? Math.sin(s.age * 14 + x) * 4 : 0), 6.5, ['#ffd23f', '#ff5263', '#4f8ff7', '#3ddc75', '#fffaf2'][(x + row * 7) % 5], 1.5);
      c.fillStyle = '#4cc05f'; c.fillRect(0, top + 30, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.09)'; for (let y = top + 30; y < Hh; y += 70) c.fillRect(0, y, W, 35);
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, line); c.lineTo(W, line); c.stroke(); c.strokeRect(W * .08, line, W * .84, Hh * .24);
      disc(c, W / 2, spot, 7, '#fff', 0);
      const gx = (W - goal) / 2;
      c.fillStyle = 'rgba(30,15,50,.35)'; c.fillRect(gx, top, goal, line - top);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.beginPath();
      for (let x = gx + 16; x < gx + goal; x += 16) { c.moveTo(x, top); c.lineTo(x, line); }
      for (let y = top + 16; y < line; y += 16) { c.moveTo(gx, y); c.lineTo(gx + goal, y); }
      c.stroke();
      c.lineCap = 'butt'; [[INK, 14], ['#fff', 8]].forEach(([col_, w]) => { c.strokeStyle = col_; c.lineWidth = w; c.beginPath(); c.moveTo(gx, line); c.lineTo(gx, top); c.lineTo(gx + goal, top); c.lineTo(gx + goal, line); c.stroke(); });
      // الحارس: جسم وقفازان، ويميل عند الارتماء
      const kc = 1 - shooter, kx = W / 2 + s.keep * goal / 2;
      c.save(); c.translate(kx, line - r * .5); c.rotate((s.dive || 0) * Math.min(1, Math.abs(s.keep)) * .9);
      [-1, 1].forEach((d) => { c.strokeStyle = INK; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * r * .5, -r * .1); c.lineTo(d * r * 1.35, -r * .75); c.stroke(); c.strokeStyle = COL[kc]; c.lineWidth = 7; c.stroke(); disc(c, d * r * 1.45, -r * .85, r * .34, '#fffaf2'); });
      box(c, -r * .62, -r * .2, r * 1.24, r * 1.15, 10, COL[kc]);
      disc(c, 0, -r * .75, r * .72, '#fffaf2');
      c.beginPath(); c.arc(0, -r * .75, r * .66, 0, TAU); c.clip();
      if (faces[kc].complete && faces[kc].naturalWidth) c.drawImage(faces[kc], -r * .68, -r * 1.43, r * 1.36, r * 1.36);
      c.restore();
      const me = { x: W / 2 - r * 1.7, y: spot + r * 1.1 };
      shadow(c, me.x, me.y, r); disc(c, me.x, me.y, r, COL[shooter], 4);
      c.save(); c.beginPath(); c.arc(me.x, me.y, r - 3, 0, TAU); c.clip(); if (faces[shooter].complete && faces[shooter].naturalWidth) c.drawImage(faces[shooter], me.x - r * .82, me.y - r * .86, r * 1.64, r * 1.64); c.restore();
      if (!s.shot) arrow(c, W / 2, spot, Math.atan2(line - 26 - spot, s.aim * goal * .6), 24, Hh * .16, '#ffd23f');
      const b = s.shot || { x: W / 2, y: spot, t: 0 }, br = r * (.6 - Math.min(1, b.t || 0) * .18);
      shadow(c, b.x, b.y, br); disc(c, b.x, b.y, br, '#fff');
      const spin = (b.t || 0) * 9;
      for (let k = 0; k < 5; k++) disc(c, b.x + Math.cos(spin + k * 1.257) * br * .62, b.y + Math.sin(spin + k * 1.257) * br * .62, br * .17, INK, 0);
      disc(c, b.x, b.y, br * .26, INK, 0);
      fx = bits(c, fx, dt);
      if (s.res) {
        const k = Math.min(1, s.age * 5);
        c.translate(W / 2, Hh * .54); c.scale(k, k); c.font = '900 56px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
        c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = INK; c.strokeText(word[s.res], 0, 0); c.fillStyle = s.res === 'goal' ? '#ffd23f' : '#fff'; c.fillText(word[s.res], 0, 0);
      }
      c.restore();
    });
  }

  const G = (id, goal, start, name, help) => ({ id, goal, start, name, help, layout: 'split' });
  const list = [
    G('sumo', 3, sumo, ['سومو', 'Sumo', 'Sumo'], ['اضغط لتندفع في اتجاه السهم وادفع خصمك خارج الحلبة.', 'Maintiens pour foncer dans le sens de la flèche et pousse l’autre dehors.', 'Hold to charge where your arrow points and push the other out.']),
    G('soccer', 3, soccer, ['كرة القدم', 'Football', 'Soccer'], ['اضغط لتجري في اتجاه السهم وسجّل في مرمى خصمك.', 'Maintiens pour courir et marque dans le but adverse.', 'Hold to run and score in the other goal.']),
    G('tanks', 3, tanks, ['الدبابات', 'Chars', 'Tanks'], ['لمسة تطلق النار، والضغط المستمر يقدّم دبابتك.', 'Touche pour tirer, maintiens pour avancer.', 'Tap to fire, hold to drive.']),
    G('race', 3, race, ['سباق السيارات', 'Course', 'Car race'], ['اضغط للتسريع واترك قبل المنعطف. ثلاث لفات للفوز.', 'Accélère, lâche avant le virage. 3 tours.', 'Hold to speed up, let go before bends. 3 laps.']),
    G('golf', 3, golf, ['الغولف', 'Mini-golf', 'Mini golf'], ['اضغط لتشحن الضربة حين يشير السهم للحفرة ثم اترك.', 'Maintiens pour charger quand la flèche vise le trou, puis lâche.', 'Hold to charge when the arrow points at the hole, then let go.']),
    G('penalty', 3, penalty, ['ضربات الجزاء', 'Penalty', 'Penalty'], ['المسدد يلمس ليسدد، والحارس يختار جهة الارتماء.', 'Le tireur touche pour tirer, le gardien choisit son côté.', 'Shooter taps to shoot, keeper picks a side to dive.'])
  ];
  list[list.length - 1].turns = true;
  const by = (id) => list.find((d) => d.id === id);
  by('soccer').maps = PITCHES.map((p) => p.name);
  by('tanks').maps = ARENAS.map((p) => p.name);
  by('race').maps = TRACKS.map((p) => p.name);
  by('race').cars = CARS;
  by('golf').maps = COURSES.map((p) => p.name);
  list.buttons = buttons;
  return list;
};
