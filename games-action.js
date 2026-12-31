/* ألعاب الحركة: ساحة كاملة وزر واحد لكل لاعب (اللاعب 1 أسفل، اللاعب 2 أعلى) */
window.ActionGames = function (H) {
  'use strict';
  const { rnd, SFX, sprite, field, court, tr, holdText, runners } = H;
  const TH = Gfx.themes;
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
  // الشخصية كاملة فوق حلقة بلون فريقها
  function player(c, p, i, r, R, moving, dt) {
    c.save(); c.translate(p.x, p.y); if (i) c.rotate(Math.PI);
    shadow(c, 0, r * .25, r);
    c.beginPath(); c.ellipse(0, r * .3, r, r * .72, 0, 0, TAU); c.fillStyle = COL[i]; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(0, r * .3, r * .66, r * .46, 0, 0, TAU); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    const vx = (i ? -1 : 1) * p.vx;
    if (moving) p.flip = vx < 0;
    R.draw(c, 0, r * .55, r * 3.3, !!p.flip, moving, dt);
    c.restore();
  }
  const byDepth = (P) => [0, 1].sort((a, b) => P[a].y - P[b].y);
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
  // th: العالم، size: حجم الحلبة، drag: الانزلاق، posts: أعمدة نسبة للحلبة، sq: مربعة، shrink: تضيق، move: تتحرك، hole: حفرة، wind
  const SUMO = [
    { th: 0 }, { th: 2, drag: .5 }, { th: 7, shrink: 1 }, { th: 1, sq: 1 }, { th: 9, move: 1 }, { th: 5, posts: [[.45, 0], [-.45, 0]] }, { th: 3, wind: 1 }, { th: 8, posts: [[0, 0]] },
    { th: 6, hole: .2 }, { th: 12, size: .8 }, { th: 10, posts: [[0, .5], [0, -.5], [.5, 0], [-.5, 0]], size: 1.05 }, { th: 11, shrink: 1, sq: 1 }, { th: 13, drag: .35, size: 1.05 }, { th: 14, move: 1, sq: 1 }, { th: 4, hole: .16, posts: [[.6, 0], [-.6, 0]] }
  ];
  function sumo(g) {
    const M = SUMO[g.map || 0], A = TH[M.th];
    const f = field(g), { c, W, H: Hh } = f, ring0 = Math.min(W * .45, Hh * .33) * (M.size || 1), r = ring0 * .17;
    const B = buttons(g, holdText), R = runners(), bg = Gfx.ground(M.th, W, Hh);
    let P, busy, ring, cx, cy, time = 0;
    const reset = () => { busy = false; time = 0; ring = ring0; cx = W / 2; cy = Hh / 2; P = [body(cx, cy + ring * .6, -Math.PI / 2), body(cx, cy - ring * .6, Math.PI / 2)]; };
    reset();
    const posts = () => (M.posts || []).map(([x, y]) => ({ x: cx + x * ring, y: cy + y * ring, r: ring * .1 }));
    const outOf = (p) => (M.sq ? Math.max(Math.abs(p.x - cx), Math.abs(p.y - cy)) > ring * .92 : Math.hypot(p.x - cx, p.y - cy) > ring) || (M.hole && Math.hypot(p.x - cx, p.y - cy) < ring * M.hole);
    g.loop((dt) => {
      if (dt && !busy) {
        time += dt;
        if (M.shrink) ring = ring0 * Math.max(.6, 1 - Math.max(0, time - 4) * .025);
        if (M.move) { const nx = W / 2 + Math.sin(time * .9) * W * .08, dx = nx - cx; cx = nx; P.forEach((p) => { p.x += dx; }); }
        P.forEach((p, i) => {
          drive(p, B.held[i], dt, ring0 * 5.2, 3.6);
          if (M.drag) { const back = Math.pow(.12, -dt * M.drag); p.vx *= back; p.vy *= back; }
          if (M.wind) p.x += Math.sin(time * 1.3) * ring0 * .12 * dt;
          posts().forEach((q) => { const d = Math.hypot(p.x - q.x, p.y - q.y) || 1; if (d >= r + q.r) return; const nx = (p.x - q.x) / d, ny = (p.y - q.y) / d, v = p.vx * nx + p.vy * ny; p.x = q.x + nx * (r + q.r); p.y = q.y + ny * (r + q.r); if (v < 0) { p.vx -= 2 * v * nx; p.vy -= 2 * v * ny; SFX.hit(); } });
        });
        bump(P[0], P[1], r * 2, 1, 1, 1.15);
        const out = P.map(outOf);
        if (out[0] || out[1]) { busy = true; if (out[0] && out[1]) g.later(reset, 800); else g.point(out[0] ? 1 : 0, reset); }
      }
      c.drawImage(bg, 0, 0, W, Hh);
      const shape = (rad, dy) => { c.beginPath(); if (M.sq) c.roundRect(cx - rad * .92, cy - rad * .92 + dy, rad * 1.84, rad * 1.84, 18); else c.arc(cx, cy + dy, rad, 0, TAU); };
      const fill = (rad, dy, col) => { shape(rad, dy); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); };
      fill(ring + 14, 12, Gfx.shade(A.accent, -.45)); fill(ring + 14, 0, A.accent); fill(ring, 0, Gfx.shade(A.g, .45));
      c.save(); shape(ring, 0); c.clip(); c.globalAlpha = .28; c.drawImage(bg, 0, 0, W, Hh); c.globalAlpha = 1; c.restore();
      c.strokeStyle = 'rgba(27,18,51,.28)'; c.lineWidth = 6; shape(ring * .44, 0); c.stroke();
      if (M.hole) { disc(c, cx, cy, ring * M.hole, '#1b1233', 5); disc(c, cx, cy + 5, ring * M.hole * .7, '#000', 0); }
      posts().forEach((q) => Gfx.post(c, q.x, q.y, q.r, A));
      byDepth(P).forEach((i) => { const p = P[i]; if (!B.held[i]) arrow(c, p.x, p.y, p.a, r + 8, r * 1.3, '#fff'); player(c, p, i, r, R[i], B.held[i] && !busy, dt); });
    });
  }

  // ---------- كرة القدم ----------
  // لكل ملعب عالمه واحتكاكه وعوائقه. العوائق [x, y, نصف قطر] نسباً من العرض والارتفاع
  const PM = (th, o) => Object.assign({ th, drag: .5, grip: 1, goal: .46, bumps: [] }, o);
  const PITCHES = [
    PM(0), PM(3, { drag: .2, grip: .85, goal: .5, bumps: [[.2, .5, .065], [.8, .5, .065]] }), PM(2, { drag: .88, grip: .6, goal: .42 }),
    PM(6, { goal: .4, bumps: [[.3, .34, .05], [.7, .66, .05], [.7, .34, .05], [.3, .66, .05]] }), PM(12, { drag: .55, grip: 1.15, goal: .56, bumps: [[.5, .5, .09]] }),
    PM(13, { drag: .1, grip: .8, goal: .6 }), PM(9, { drag: .8, grip: .75, bumps: [[.5, .36, .06], [.5, .64, .06]] }), PM(10, { balls: 2 }),
    PM(1, { wind: 1 }), PM(7, { move: 1, goal: .42 }), PM(8, { goal: .66, bumps: [[.36, .12, .045], [.64, .12, .045], [.36, .88, .045], [.64, .88, .045]] }),
    PM(5, { bumps: [[.12, .5, .07], [.31, .5, .07], [.69, .5, .07], [.88, .5, .07]] }), PM(4, { move: 2, goal: .5 }), PM(11, { wind: 1, balls: 2, goal: .4 }), PM(14, { drag: .7, grip: 1.25, move: 1, bumps: [[.2, .3, .05], [.8, .7, .05]] })
  ];
  function soccer(g) {
    const P0 = PITCHES[g.map || 0];
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .082, br = r * .62, goal = W * P0.goal, m = 16;
    const B = buttons(g, holdText), R = runners(), A = TH[P0.th], bg = Gfx.ground(P0.th, W, Hh);
    let time = 0, spin = 0;
    const bumps = P0.bumps.map(([x, y, rr]) => [W * x, Hh * y, W * rr]);
    let P, ball, extra, busy, still = 0;
    const moving = () => (P0.move ? (P0.move === 2 ? [-1, 1] : [1]).map((k) => [W / 2 + Math.sin(time * 1.1) * k * W * .3, Hh * (P0.move === 2 ? .5 + k * .14 : .5), W * .07]) : []);
    const reset = () => { busy = false; still = 0; P = [body(W / 2, Hh * .78, -Math.PI / 2), body(W / 2, Hh * .22, Math.PI / 2)]; const mid = bumps.some((b) => b[0] === W / 2 && b[1] === Hh / 2) || P0.move === 1; ball = body(W / 2 + (rnd(2) ? 3 : -3), Hh / 2 + (mid ? Hh * .12 * (rnd(2) ? 1 : -1) : 0)); extra = P0.balls === 2 ? body(W * .3, Hh / 2) : null; };
    reset();
    const wall = (p, rad, open) => {
      if (p.x < m + rad) { p.x = m + rad; p.vx = Math.abs(p.vx) * .8; }
      if (p.x > W - m - rad) { p.x = W - m - rad; p.vx = -Math.abs(p.vx) * .8; }
      if (open && Math.abs(p.x - W / 2) < goal / 2) return;
      if (p.y < m + rad) { p.y = m + rad; p.vy = Math.abs(p.vy) * .8; }
      if (p.y > Hh - m - rad) { p.y = Hh - m - rad; p.vy = -Math.abs(p.vy) * .8; }
    };
    const rock = (p, rad) => bumps.concat(moving()).forEach(([x, y, rr]) => {
      const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
      if (d >= rr + rad) return;
      const nx = dx / d, ny = dy / d, v = p.vx * nx + p.vy * ny;
      p.x = x + nx * (rr + rad); p.y = y + ny * (rr + rad);
      if (v < 0) { p.vx -= 1.9 * v * nx; p.vy -= 1.9 * v * ny; SFX.hit(); }
    });
    g.loop((dt) => {
      if (dt && !busy) {
        time += dt; spin += Math.hypot(ball.vx, ball.vy) * dt / br * .4;
        const h = dt / 3;
        for (let s = 0; s < 3; s++) {
          P.forEach((p, i) => {
            drive(p, B.held[i], h, W * 2.4 * P0.grip, 3.4);
            if (P0.grip < .8) { const back = Math.pow(3, h); p.vx *= back; p.vy *= back; }   // انزلاق
            wall(p, r); rock(p, r);
          });
          [ball, extra].forEach((o) => {
            if (!o) return;
            const drag = Math.pow(P0.drag, h); o.vx *= drag; o.vy *= drag;
            if (P0.wind) o.vx += Math.sin(time * .8) * W * .35 * h;
            o.x += o.vx * h; o.y += o.vy * h;
            P.forEach((p) => bump(p, o, r + br, 3, 1, .9));
            rock(o, br); wall(o, br, true);
          });
          if (extra) bump(ball, extra, br * 2, 1, 1, .9);
          bump(P[0], P[1], r * 2, 1, 1, .8);
        }
        // الكرة المحشورة في ركن تُدفع نحو الوسط
        const corner = (ball.x < m + br * 3 || ball.x > W - m - br * 3) && (ball.y < m + br * 3 || ball.y > Hh - m - br * 3);
        still = corner ? still + dt : 0;
        if (still > 1) { still = 0; ball.vx = (W / 2 - ball.x) * 1.6; ball.vy = (Hh / 2 - ball.y) * .9; }
        const inGoal = [ball, extra].find((o) => o && (o.y < m - br || o.y > Hh - m + br));
        if (inGoal) { busy = true; g.point(inGoal.y < Hh / 2 ? 0 : 1, reset); }
      }
      c.drawImage(bg, 0, 0, W, Hh);
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.strokeRect(m, m, W - 2 * m, Hh - 2 * m);
      c.beginPath(); c.moveTo(m, Hh / 2); c.lineTo(W - m, Hh / 2); c.stroke(); c.beginPath(); c.arc(W / 2, Hh / 2, W * .17, 0, TAU); c.stroke();
      [0, 1].forEach((i) => {
        const y = i ? Hh - m - 2 : 0, gx = (W - goal) / 2;
        box(c, gx, y, goal, m + 2, 5, COL[i ? 0 : 1]);
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let x = gx + 10; x < gx + goal; x += 12) { c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y + m); c.stroke(); }
        [gx, gx + goal].forEach((x) => disc(c, x, i ? Hh - m : m, 7, '#fff'));
      });
      bumps.concat(moving()).forEach(([x, y, rr]) => Gfx.post(c, x, y, rr, A));
      byDepth(P).forEach((i) => { const p = P[i]; if (!B.held[i]) arrow(c, p.x, p.y, p.a, r + 8, r * 1.3, '#ffd23f'); player(c, p, i, r, R[i], B.held[i] && !busy, dt); });
      [ball, extra].forEach((o) => { if (o) Gfx.ball(c, o.x, o.y, br, spin); });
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
    { th: 1, half: [[.28, .3, 2], [.5, .27, 2], [.72, .3, 2], [.5, .5, 9], [.39, .5, 2], [.1, .5, 9]] },
    { th: 2, half: [[.2, .28, 9], [.31, .28, 2], [.8, .4, 9], [.69, .4, 2], [.44, .5, 2], [.56, .5, 2]] },
    { th: 4, half: [[.22, .34, 9], [.33, .34, 9], [.22, .42, 9], [.78, .34, 9], [.67, .34, 9], [.78, .42, 9], [.5, .46, 2], [.5, .54, 2]] },
    { th: 5, half: [[.12, .36, 2], [.23, .36, 2], [.34, .36, 2], [.66, .36, 2], [.77, .36, 2], [.88, .36, 2], [.5, .5, 9], [.5, .28, 2]] },
    { th: 9, half: [[.35, .4, 9], [.65, .4, 9], [.35, .5, 2], [.65, .5, 2], [.14, .24, 2], [.86, .24, 2]] },
    { th: 14, half: [[.28, .25, 9], [.72, .25, 9], [.39, .25, 2], [.61, .25, 2], [.28, .33, 2], [.72, .33, 2], [.08, .46, 9], [.19, .46, 2], [.92, .46, 9], [.81, .46, 2], [.5, .5, 9]] },
    { th: 6, half: [[.5, .42, 9]] },
    { th: 0, half: [[.15,.32,9],[.26,.32,9],[.85,.32,9],[.74,.32,9],[.5,.4,2]] },
    { th: 3, half: [[.5,.22,9],[.5,.3,9],[.5,.38,2],[.18,.5,2],[.82,.5,2]] },
    { th: 7, half: [[.1,.3,2],[.21,.33,2],[.32,.36,2],[.43,.39,2],[.54,.42,2],[.9,.5,9]] },
    { th: 8, half: [[.3,.38,9],[.4,.38,2],[.6,.38,2],[.7,.38,9],[.3,.46,2],[.7,.46,2]] },
    { th: 11, half: [[.2,.22,2],[.4,.22,2],[.6,.22,2],[.8,.22,2],[.1,.4,2],[.3,.4,9],[.5,.4,2],[.7,.4,9],[.9,.4,2]] },
    { th: 12, half: [[.5,.3,9],[.39,.38,9],[.61,.38,9],[.28,.46,9],[.72,.46,9]] },
    { th: 13, half: [[.08,.36,9],[.19,.36,9],[.3,.36,2],[.7,.5,2],[.81,.5,9],[.92,.5,9]] },
    { th: 10, half: [[.25,.27,2],[.75,.27,2],[.25,.45,2],[.75,.45,2],[.5,.36,9],[.5,.5,9]] }
  ];
  function tanks(g) {
    const A = ARENAS[g.map || 0], TA = TH[A.th];
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .062, B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    const s = r * 1.5, bg = Gfx.ground(A.th, W, Hh), CRATE = ['#8a5a3b', '#d9a066'];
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
            if (w.hp < 9 && --w.hp <= 0) { walls.splice(walls.indexOf(w), 1); burst(fx, q.x, q.y, CRATE, 14, 150); }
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
      c.drawImage(bg, -10, -10, W + 20, Hh + 20);
      walls.forEach((w) => {
        Gfx.block(c, w.x, w.y - 3, s, s + 2, w.hp > 8 ? TA.wall : 'wood', 7);
        if (w.hp > 8) return;
        c.strokeStyle = INK; c.lineWidth = 3; c.beginPath();
        c.moveTo(w.x + 6, w.y + 3); c.lineTo(w.x + s - 6, w.y + s - 11); c.moveTo(w.x + s - 6, w.y + 3); c.lineTo(w.x + 6, w.y + s - 11);
        if (w.hp === 1) { c.moveTo(w.x + s * .5, w.y - 3); c.lineTo(w.x + s * .3, w.y + s * .4); c.lineTo(w.x + s * .62, w.y + s * .75); }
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
  // كل حلبة منحنى مغلق: n يربّع الشكل و waves تضيف انبعاجات، أو pts نقاط حرة. boost دفعة، oil زيت، grip التماسك
  const TK = (ar, fr, en, th, o) => Object.assign({ name: [ar, fr, en], th, n: 2.5, waves: [], boost: [], oil: [], grip: 1, w: .115 }, o);
  const TRACKS = [
    TK('البيضوية', 'Ovale', 'Oval', 10, { n: 3.4, boost: [.3] }),
    TK('الشاطئ', 'Plage', 'Beach', 3, { waves: [[1, .2, 0]] }),
    TK('الساعة الرملية', 'Sablier', 'Hourglass', 1, { n: 2.6, waves: [[2, -.22, 0]] }),
    TK('المثلث الجليدي', 'Triangle gelé', 'Frozen triangle', 2, { n: 2, waves: [[3, .14, .5]], grip: .6 }),
    TK('شوارع المدينة', 'Centre-ville', 'Downtown', 4, { n: 6, oil: [.4, .72] }),
    TK('أدغال متعرجة', 'Jungle sinueuse', 'Jungle snake', 5, { n: 2.8, waves: [[5, .08, 0]], w: .1 }),
    TK('ماسة الليل', 'Diamant', 'Night diamond', 6, { n: 1.45, boost: [.12, .62] }),
    TK('نجمة البركان', 'Étoile de lave', 'Lava star', 7, { n: 2.2, waves: [[4, .14, 0]], w: .1 }),
    TK('بيضة الحلوى', 'Œuf sucré', 'Candy egg', 8, { n: 2.3, waves: [[1, .14, 1.571], [3, .05, 0]], boost: [.5] }),
    TK('المجرة', 'Galaxie', 'Galaxy', 9, { n: 2.6, waves: [[2, .12, 1.2], [3, .1, 0]], boost: [.2, .7], grip: .8, w: .1 }),
    TK('زاوية القاعة', 'Le coude', 'Elbow', 12, { pts: [[0, 0], [.5, 0], [.55, .45], [1, .52], [1, 1], [0, 1]], w: .1 }),
    TK('حدوة الحصان', 'Fer à cheval', 'Horseshoe', 13, { pts: [[0, 0], [.28, 0], [.34, .34], [.5, .44], [.66, .34], [.72, 0], [1, 0], [1, .6], [.82, .93], [.5, 1], [.18, .93], [0, .6]], w: .085 }),
    TK('القلب المظلم', 'Cœur hanté', 'Haunted heart', 11, { pts: [[.5, .2], [.72, 0], [.97, .08], [1, .34], [.78, .68], [.5, 1], [.22, .68], [0, .34], [.03, .08], [.28, 0]], w: .1, oil: [.45] }),
    TK('مضمار المصنع', 'L’usine', 'Factory', 14, { pts: [[0, 0], [1, 0], [1, .28], [.7, .4], [.7, .6], [1, .72], [1, 1], [0, 1], [0, .72], [.3, .6], [.3, .4], [0, .28]], w: .08, boost: [.05, .55] }),
    TK('المرج الكبير', 'Grand prix', 'Grand prix', 0, { pts: [[0, .08], [.3, 0], [.45, .2], [.7, 0], [1, .12], [.82, .4], [1, .66], [.92, 1], [.55, .84], [.2, 1], [0, .76], [.16, .48]], w: .085, oil: [.3], boost: [.75] })
  ];
  // نقاط الحلبة داخل المستطيل، مع المماس والانحناء
  function buildTrack(T, W, Hh, road) {
    const N = 480, pts = [];
    const sup = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / T.n);
    for (let k = 0; k < N; k++) {
      if (T.pts) {   // منحنى ناعم يمر بالنقاط
        const P = T.pts, M = P.length, u = k / N * M, a = Math.floor(u), t = u - a, q = (d) => P[(a + d + M) % M];
        const cr = (j) => .5 * (2 * q(0)[j] + (q(1)[j] - q(-1)[j]) * t + (2 * q(-1)[j] - 5 * q(0)[j] + 4 * q(1)[j] - q(2)[j]) * t * t + (3 * q(0)[j] - q(-1)[j] - 3 * q(1)[j] + q(2)[j]) * t * t * t);
        pts.push({ x: cr(0), y: cr(1) });
      } else {
        const t = -k / N * TAU, rr = 1 + T.waves.reduce((s, [m, a, p]) => s + a * Math.cos(m * t + p), 0);
        pts.push({ x: sup(Math.cos(t)) * rr, y: sup(Math.sin(t)) * rr });
      }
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
    const T = TRACKS[g.map || 0], TA = TH[T.th];
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    const road = Math.min(W * T.w, 50), bg = Gfx.ground(T.th, W, Hh), tr_ = buildTrack(T, W, Hh, road), L = tr_.len;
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
          const at = (car_.d % L) / L, on = (list) => list.some((v) => Math.abs(at - v) < .02);
          car_.boost = on(T.boost) ? .7 : Math.max(0, (car_.boost || 0) - dt);
          const slick = on(T.oil);
          const top = L * (car_.boost > 0 ? .55 : .42), safe = L * (slick ? .14 : .25) * (.5 + T.grip * .5);
          car_.v = clamp(car_.v + (car_.boost > 0 ? L * .7 : B.held[i] ? L * .3 : -L * .45 * T.grip) * dt, 0, top);
          car_.d += car_.v * dt;
          if (car_.v > safe * .85 && Math.random() < .5) burst(fx, p.x - Math.cos(p.ang) * road * .5, p.y - Math.sin(p.ang) * road * .5, ['rgba(255,255,255,.75)'], 1, 30);
          if ((tr_.at(car_.d, 0).turn || slick) && car_.v > safe && car_.boost <= 0) { car_.spin = 1.1; car_.v = 0; SFX.bad(); burst(fx, p.x, p.y, ['#ddd', '#ff9a3d'], 16, 130); }
          const lap = Math.floor(car_.d / L);
          if (lap > car_.lap && !g.over) { car_.lap = lap; g.point(i); }
        });
      }
      c.drawImage(bg, 0, 0, W, Hh);
      c.lineJoin = 'round'; c.lineCap = 'round';
      const N = tr_.pts.length;
      loop(0, N); c.closePath();
      c.lineWidth = road * 2 + 16; c.strokeStyle = INK; c.stroke();
      c.lineWidth = road * 2 + 10; c.strokeStyle = '#fffaf2'; c.stroke();
      // حافة ملوّنة عند المنعطفات: هنا تترك الزر
      c.lineCap = 'butt';
      for (let k = 0; k < N;) { if (!tr_.pts[k].turn) { k++; continue; } let j = k; while (j < N && tr_.pts[j].turn) j++; loop(k, j); c.setLineDash([10, 10]); c.lineWidth = road * 2 + 10; c.strokeStyle = TA.accent === '#fffaf2' ? '#ff5263' : TA.accent; c.stroke(); c.setLineDash([]); k = j; }
      loop(0, N); c.closePath(); c.lineWidth = road * 2 - 2; c.strokeStyle = T.grip < .7 ? '#8fb6d8' : '#5d5880'; c.stroke();
      c.lineWidth = road; c.strokeStyle = 'rgba(255,255,255,.05)'; c.stroke();
      for (let k = 0; k < N; k += 2) { const p = tr_.pts[k], o = ((k * 37) % 100 / 100 - .5) * road * 1.7; c.fillStyle = k % 4 ? 'rgba(255,255,255,.2)' : 'rgba(20,10,50,.25)'; c.fillRect(p.x - Math.sin(p.ang) * o, p.y + Math.cos(p.ang) * o, 2.2, 2.2); }
      c.setLineDash([14, 14]); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.setLineDash([]);
      const s0 = tr_.at(0, 0);
      c.save(); c.translate(s0.x, s0.y); c.rotate(s0.ang);
      const n = 8, cell = road * 2 / n;
      for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(-7, -road + k * cell, 7, cell); c.fillStyle = k % 2 ? '#fff' : INK; c.fillRect(0, -road + k * cell, 7, cell); }
      c.restore();
      T.boost.forEach((v) => { const p = tr_.at(v * L, 0); c.save(); c.translate(p.x, p.y); c.rotate(p.ang); [-12, 2, 16].forEach((x) => { c.beginPath(); c.moveTo(x - 6, -road * .7); c.lineTo(x + 6, 0); c.lineTo(x - 6, road * .7); c.lineWidth = 6; c.strokeStyle = '#ffd23f'; c.stroke(); }); c.restore(); });
      T.oil.forEach((v) => { const p = tr_.at(v * L, 0); [[0, 0, .55], [9, 8, .32], [-10, -7, .28]].forEach(([x, y, k]) => disc(c, p.x + x, p.y + y, road * k, '#1b1233', 0)); disc(c, p.x - 5, p.y - 5, road * .12, 'rgba(160,140,255,.7)', 0); });
      cars.forEach((car_, i) => {
        const p = tr_.at(car_.d, off[i]), w = road * .96, h = road * .58;
        c.save(); c.translate(p.x, p.y); c.rotate(p.ang + (car_.spin > 0 ? car_.spin * 14 : 0));
        c.fillStyle = 'rgba(12,6,32,.3)'; c.beginPath(); c.ellipse(3, 6, w * .6, h * .65, 0, 0, TAU); c.fill();
        if (car_.boost > 0) disc(c, -w * .75, 0, h * .25, '#ff9a3d', 2);
        Gfx.car(c, kinds[i], w, h, COL[i]);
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
    { name: ['الفوضى', 'Le chaos', 'Chaos'], walls: [[.08, .62, .24, .022], [.55, .7, .26, .022]], posts: [[.46, .6], [.74, .57], [.24, .73]] },
    { name: [], walls: [[0, .58, .3, .022], [.7, .58, .3, .022], [.3, .7, .4, .022]] },
    { name: [], walls: [[.48, .56, .04, .16]], sand: [[.08, .6, .3, .08], [.62, .6, .3, .08]] },
    { name: [], walls: [], posts: [[.2, .57], [.4, .57], [.6, .57], [.8, .57], [.3, .68], [.5, .68], [.7, .68]] },
    { name: [], walls: [[.18, .62, .22, .022], [.6, .62, .22, .022], [.39, .72, .22, .022]], posts: [[.5, .57]] },
    { name: [], walls: [[0, .7, .4, .022], [.2, .6, .4, .022], [.55, .7, .045, .08]] },
    { name: [], walls: [[.25, .66, .5, .022]], posts: [[.15, .57], [.85, .57]], sand: [[.3, .54, .4, .09]] }
  ];
  const HOLES = [0, 1, 2, 3, 12, 5, 4, 7, 13, 8, 9, 14, 6, 11, 10];
    function golf(g) {
    const C_ = COURSES[g.map || 0], TG = HOLES[g.map || 0], A = TH[TG];
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), r = Math.min(W, Hh) * .028, hole = r * 1.9, m = 14;
    const bg = Gfx.ground(TG, W, Hh, true);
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
      c.drawImage(bg, 0, 0, W, Hh);
      sand.forEach((q) => { box(c, q.x, q.y, q.w, q.h, 24, '#f4d58d'); c.fillStyle = 'rgba(160,110,40,.35)'; for (let k = 0; k < 40; k++) c.fillRect(q.x + 8 + (k * 37) % (q.w - 16), q.y + 8 + (k * 23) % (q.h - 16), 3, 3); });
      c.lineWidth = m * 2; c.strokeStyle = Gfx.shade(A.accent, -.35); c.strokeRect(0, 0, W, Hh); c.lineWidth = 3.5; c.strokeStyle = INK; c.strokeRect(m, m, W - 2 * m, Hh - 2 * m);
      walls.forEach((w) => Gfx.block(c, w.x, w.y, w.w, w.h + 4, A.wall, 6));
      posts.forEach((q) => Gfx.post(c, q.x, q.y, q.r, A));
      disc(c, cup.x, cup.y, hole + 5, 'rgba(255,255,255,.5)', 0);
      disc(c, cup.x, cup.y, hole, '#1b1233');
      balls.forEach((b, i) => {
        if (still(b) && !busy) arrow(c, b.x, b.y, b.a, r + 7, 24 + b.power * 60, b.power > .8 ? '#ff4d5e' : b.power > 0 ? '#ffd23f' : '#fff');
        shadow(c, b.x, b.y, r); disc(c, b.x, b.y, r + 2, COL[i]); disc(c, b.x, b.y, r * .6, '#fff', 0);
      });
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(cup.x, cup.y); c.lineTo(cup.x, cup.y - 36); c.stroke();
      c.beginPath(); c.moveTo(cup.x, cup.y - 36); c.lineTo(cup.x + 24, cup.y - 28); c.lineTo(cup.x, cup.y - 20); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.stroke();
    });
  }

  const G = (id, goal, start, name, help) => ({ id, goal, start, name, help, layout: 'split' });
  const list = [
    G('sumo', 3, sumo, ['سومو', 'Sumo', 'Sumo'], ['اضغط لتندفع في اتجاه السهم وادفع خصمك خارج الحلبة.', 'Maintiens pour foncer dans le sens de la flèche et pousse l’autre dehors.', 'Hold to charge where your arrow points and push the other out.']),
    G('soccer', 3, soccer, ['كرة القدم', 'Football', 'Soccer'], ['اضغط لتجري في اتجاه السهم وسجّل في مرمى خصمك.', 'Maintiens pour courir et marque dans le but adverse.', 'Hold to run and score in the other goal.']),
    G('tanks', 3, tanks, ['الدبابات', 'Chars', 'Tanks'], ['لمسة تطلق النار، والضغط المستمر يقدّم دبابتك.', 'Touche pour tirer, maintiens pour avancer.', 'Tap to fire, hold to drive.']),
    G('race', 3, race, ['سباق السيارات', 'Course', 'Car race'], ['اضغط للتسريع واترك قبل المنعطف. ثلاث لفات للفوز.', 'Accélère, lâche avant le virage. 3 tours.', 'Hold to speed up, let go before bends. 3 laps.']),
    G('golf', 3, golf, ['الغولف', 'Mini-golf', 'Mini golf'], ['اضغط لتشحن الضربة حين يشير السهم للحفرة ثم اترك.', 'Maintiens pour charger quand la flèche vise le trou, puis lâche.', 'Hold to charge when the arrow points at the hole, then let go.'])
  ];
  const by = (id) => list.find((d) => d.id === id);
  by('sumo').maps = SUMO.map((p) => TH[p.th].name);
  by('soccer').maps = PITCHES.map((p) => TH[p.th].name);
  by('tanks').maps = ARENAS.map((p) => TH[p.th].name);
  by('race').themes = TRACKS.map((p) => p.th);
  by('sumo').themes = SUMO.map((p) => p.th);
  by('soccer').themes = PITCHES.map((p) => p.th);
  by('tanks').themes = ARENAS.map((p) => p.th);
  by('golf').themes = HOLES;
  by('race').maps = TRACKS.map((p) => p.name);
  by('race').cars = Gfx.cars.map((k) => k.name);
  by('golf').maps = HOLES.map((t) => TH[t].name);
  list.buttons = buttons;
  return list;
};
