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
      root.append(b); return b;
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
  function soccer(g) {
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .082, br = r * .62, goal = W * .46, m = 16;
    const B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    let P, ball, busy;
    const reset = () => { busy = false; P = [body(W / 2, Hh * .74, -Math.PI / 2), body(W / 2, Hh * .26, Math.PI / 2)]; ball = body(W / 2 + (rnd(2) ? 3 : -3), Hh / 2); };
    reset();
    const wall = (p, rad, open) => {
      if (p.x < m + rad) { p.x = m + rad; p.vx = Math.abs(p.vx) * .8; }
      if (p.x > W - m - rad) { p.x = W - m - rad; p.vx = -Math.abs(p.vx) * .8; }
      if (open && Math.abs(p.x - W / 2) < goal / 2) return;
      if (p.y < m + rad) { p.y = m + rad; p.vy = Math.abs(p.vy) * .8; }
      if (p.y > Hh - m - rad) { p.y = Hh - m - rad; p.vy = -Math.abs(p.vy) * .8; }
    };
    g.loop((dt) => {
      if (dt && !busy) {
        const h = dt / 3;
        for (let s = 0; s < 3; s++) {
          P.forEach((p, i) => { drive(p, B.held[i], h, W * 2.4, 3.4); wall(p, r); });
          const drag = Math.pow(.5, h); ball.vx *= drag; ball.vy *= drag; ball.x += ball.vx * h; ball.y += ball.vy * h;
          P.forEach((p) => bump(p, ball, r + br, 3, 1, .9));
          wall(ball, br, true);
          bump(P[0], P[1], r * 2, 1, 1, .8);
        }
        if (ball.y < m - br || ball.y > Hh - m + br) { busy = true; g.point(ball.y < Hh / 2 ? 0 : 1, reset); }
      }
      c.fillStyle = '#4cc05f'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.09)'; for (let y = 0; y < Hh; y += 80) c.fillRect(0, y, W, 40);
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(m, m, W - 2 * m, Hh - 2 * m);
      c.beginPath(); c.moveTo(m, Hh / 2); c.lineTo(W - m, Hh / 2); c.stroke(); c.beginPath(); c.arc(W / 2, Hh / 2, W * .17, 0, TAU); c.stroke();
      [0, Hh - m - 2].forEach((y, i) => box(c, (W - goal) / 2, y, goal, m + 2, 5, COL[i ? 0 : 1]));
      P.forEach((p, i) => { if (!B.held[i]) arrow(c, p.x, p.y, p.a, r + 6, r * 1.2, '#ffd23f'); hero(c, p, i, r, faces[i]); });
      shadow(c, ball.x, ball.y, br); disc(c, ball.x, ball.y, br, '#fff');
      for (let k = 0; k < 5; k++) disc(c, ball.x + Math.cos(k * 1.257) * br * .6, ball.y + Math.sin(k * 1.257) * br * .6, br * .17, INK, 0);
      disc(c, ball.x, ball.y, br * .28, INK, 0);
    });
  }

  // ---------- معركة الدبابات ----------
  function tanks(g) {
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .07, B = buttons(g, holdText);
    const rocks = [[W * .22, Hh * .5, r * 1.3], [W * .78, Hh * .5, r * 1.3], [W * .5, Hh * .35, r], [W * .5, Hh * .65, r]];
    let T, shots, busy, cool;
    const reset = () => { busy = false; shots = []; cool = [0, 0]; T = [body(W / 2, Hh * .84, -Math.PI / 2), body(W / 2, Hh * .16, Math.PI / 2)]; };
    reset();
    [0, 1].forEach((i) => B.onTap(i, () => {
      if (busy || cool[i] > 0) return;
      const t = T[i]; cool[i] = .7; SFX.go();
      shots.push({ x: t.x + Math.cos(t.a) * r * 1.6, y: t.y + Math.sin(t.a) * r * 1.6, vx: Math.cos(t.a) * W * 1.15, vy: Math.sin(t.a) * W * 1.15, life: 1.7, by: i });
    }));
    g.loop((dt) => {
      if (dt && !busy) {
        cool = cool.map((v) => v - dt);
        T.forEach((t, i) => {
          if (B.held[i]) { t.x += Math.cos(t.a) * W * .26 * dt; t.y += Math.sin(t.a) * W * .26 * dt; } else t.a += 2.4 * dt;
          t.x = clamp(t.x, r, W - r); t.y = clamp(t.y, r, Hh - r);
          rocks.forEach(([x, y, rr]) => { const d = Math.hypot(t.x - x, t.y - y) || 1; if (d < rr + r) { t.x = x + (t.x - x) / d * (rr + r); t.y = y + (t.y - y) / d * (rr + r); } });
        });
        shots = shots.filter((s) => {
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.x < 6 || s.x > W - 6) { s.vx *= -1; s.x = clamp(s.x, 6, W - 6); }
          if (s.y < 6 || s.y > Hh - 6) { s.vy *= -1; s.y = clamp(s.y, 6, Hh - 6); }
          if (rocks.some(([x, y, rr]) => Math.hypot(s.x - x, s.y - y) < rr)) return false;
          const hit = 1 - s.by;
          if (!busy && Math.hypot(s.x - T[hit].x, s.y - T[hit].y) < r + 6) { busy = true; SFX.bad(); T[hit].dead = true; g.point(s.by, reset); return false; }
          return s.life > 0;
        });
      }
      c.fillStyle = '#d9b06f'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(120,80,30,.16)'; for (let k = 0; k < 60; k++) c.fillRect((k * 97) % W, (k * 61) % Hh, 9, 5);
      rocks.forEach(([x, y, rr]) => { shadow(c, x, y, rr); disc(c, x, y, rr, '#8f8aa6'); disc(c, x - rr * .25, y - rr * .3, rr * .35, '#b7b3cb', 0); });
      T.forEach((t, i) => {
        shadow(c, t.x, t.y, r * 1.2);
        c.save(); c.translate(t.x, t.y); c.rotate(t.a);
        box(c, -r * 1.15, -r * 1.05, r * 2.3, r * .55, 5, '#4a3f66'); box(c, -r * 1.15, r * .5, r * 2.3, r * .55, 5, '#4a3f66');
        box(c, -r, -r * .7, r * 2, r * 1.4, 8, COL[i]); box(c, r * .2, -r * .2, r * 1.5, r * .4, 4, '#fff'); disc(c, 0, 0, r * .55, t.dead ? '#444' : COL[i]);
        c.restore();
      });
      shots.forEach((s) => disc(c, s.x, s.y, 6, '#ffd23f', 2.5));
    });
  }

  // ---------- سباق السيارات ----------
  function race(g) {
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), cx = W / 2, cy = Hh / 2;
    const rx = [W * .34, W * .22], ry = [Hh * .37, Hh * .29];
    // المسار بيضوي مستطيل: مستقيمان طويلان ومنعطفان
    const path = (i) => {
      const a = rx[i], s = ry[i] - a, len = 4 * s + TAU * a;
      return { len, at(d) {
        d = ((d % len) + len) % len;
        if (d < 2 * s) return { x: cx + a, y: cy + s - d, ang: -Math.PI / 2, turn: false };
        d -= 2 * s;
        if (d < Math.PI * a) { const t = d / a; return { x: cx + a * Math.cos(t), y: cy - s - a * Math.sin(t), ang: -Math.PI / 2 - t, turn: true }; }
        d -= Math.PI * a;
        if (d < 2 * s) return { x: cx - a, y: cy - s + d, ang: Math.PI / 2, turn: false };
        d -= 2 * s;
        const t = d / a; return { x: cx - a * Math.cos(t), y: cy + s + a * Math.sin(t), ang: Math.PI / 2 - t, turn: true };
      } };
    };
    const lanes = [path(0), path(1)];
    const cars = [0, 1].map(() => ({ d: 0, v: 0, spin: 0, lap: 0 }));
    let wait = 1.5;
    g.loop((dt) => {
      if (dt) {
        if (wait > 0) wait -= dt;
        else cars.forEach((car, i) => {
          if (car.spin > 0) { car.spin -= dt; return; }
          const L = lanes[i], top = L.len * .52, safe = L.len * .30;
          car.v = clamp(car.v + (B.held[i] ? L.len * .34 : -L.len * .5) * dt, 0, top);
          car.d += car.v * dt;
          // السرعة الزائدة في المنعطف تقلب السيارة
          if (L.at(car.d).turn && car.v > safe) { car.spin = 1.1; car.v = 0; SFX.bad(); }
          const lap = Math.floor(car.d / L.len);
          if (lap > car.lap && !g.over) { car.lap = lap; g.point(i); }
        });
      }
      c.fillStyle = '#5ecb6b'; c.fillRect(0, 0, W, Hh);
      for (let k = 0; k < 40; k++) disc(c, (k * 131) % W, (k * 89) % Hh, 4, 'rgba(30,110,50,.3)', 0);
      const trace = (i) => { c.beginPath(); for (let k = 0; k <= 160; k++) { const p = lanes[i].at(lanes[i].len * k / 160); k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } };
      const road = (rx[0] - rx[1]) * .92;
      [0, 1].forEach((i) => { trace(i); c.lineWidth = road + 8; c.strokeStyle = INK; c.stroke(); });
      [0, 1].forEach((i) => { trace(i); c.lineWidth = road; c.strokeStyle = '#6d6789'; c.stroke(); trace(i); c.setLineDash([12, 16]); c.lineWidth = 3; c.strokeStyle = COL[i]; c.stroke(); c.setLineDash([]); });
      for (let k = 0; k < 8; k++) { const x = cx + rx[1] - road / 2 + k * (rx[0] - rx[1] + road) / 8; c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(x, cy - 7, (rx[0] - rx[1] + road) / 8, 7); c.fillStyle = k % 2 ? '#fff' : INK; c.fillRect(x, cy, (rx[0] - rx[1] + road) / 8, 7); }
      cars.forEach((car, i) => {
        const p = lanes[i].at(car.d), w = road * .9, h = road * .55;
        c.save(); c.translate(p.x, p.y); c.rotate(p.ang + (car.spin > 0 ? car.spin * 14 : 0));
        [[-w * .32, -h * .65], [w * .2, -h * .65], [-w * .32, h * .35], [w * .2, h * .35]].forEach(([x, y]) => box(c, x, y, w * .22, h * .3, 3, INK));
        box(c, -w / 2, -h / 2, w, h, h * .35, COL[i]); box(c, -w * .05, -h * .32, w * .26, h * .64, 5, '#d7f1ff');
        c.restore();
      });
    });
  }

  // ---------- الغولف المصغر ----------
  function golf(g) {
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), r = Math.min(W, Hh) * .028, hole = r * 1.9, m = 14;
    let balls, walls, cup, busy;
    const start = (i) => Object.assign(body(W / 2, i ? Hh * .13 : Hh * .87, i ? Math.PI / 2 : -Math.PI / 2), { power: 0 });
    function reset() {
      busy = false; balls = [start(0), start(1)];
      cup = { x: W * (.28 + Math.random() * .44), y: Hh / 2 };
      // الحواجز متماثلة حتى لا يُظلم أحد
      const bw = W * (.26 + Math.random() * .14), off = W * (Math.random() - .5) * .35, h = 18;
      walls = [{ x: W / 2 - bw / 2 + off, y: Hh * .66, w: bw, h }, { x: W / 2 - bw / 2 - off, y: Hh * .34 - h, w: bw, h }];
    }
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
          }
          const drag = Math.pow(.28, dt); b.vx *= drag; b.vy *= drag;
          if (!busy && Math.hypot(b.x - cup.x, b.y - cup.y) < hole && Math.hypot(b.vx, b.vy) < Hh * .75) { busy = true; b.x = cup.x; b.y = cup.y; b.vx = b.vy = 0; g.point(i, reset); }
        });
        bump(balls[0], balls[1], r * 2, 1, 1, .9);
      }
      c.fillStyle = '#56c465'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < W; x += 56) c.fillRect(x, 0, 28, Hh);
      c.lineWidth = m * 2; c.strokeStyle = '#b97f4a'; c.strokeRect(0, 0, W, Hh); c.lineWidth = 3.5; c.strokeStyle = INK; c.strokeRect(m, m, W - 2 * m, Hh - 2 * m);
      walls.forEach((w) => box(c, w.x, w.y, w.w, w.h, 8, '#d9a066'));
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
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), r = Math.min(W, Hh) * .085, goal = W * .7, gy = Hh * .2;
    const faces = [sprite(0), sprite(1)];
    let shooter = rnd(2), s;
    function reset() { s = { aim: 0, dir: 1, keep: 0, kdir: 1, dive: null, shot: null, done: false, msg: 0 }; }
    reset();
    const next = () => { shooter = 1 - shooter; reset(); };
    [0, 1].forEach((i) => B.onTap(i, () => {
      if (s.done) return;
      if (i === shooter) { if (!s.shot) { s.shot = { x: W / 2, y: Hh * .72, tx: W / 2 + s.aim * goal * .62, t: 0 }; SFX.hit(); } }
      else if (s.dive === null) s.dive = s.kdir;
    }));
    g.loop((dt) => {
      if (dt && !s.done) {
        if (!s.shot) { s.aim += s.dir * dt * 1.5; if (Math.abs(s.aim) > 1) { s.aim = Math.sign(s.aim); s.dir *= -1; } }
        if (s.dive === null) { s.keep += s.kdir * dt * .9; if (Math.abs(s.keep) > .62) { s.keep = .62 * Math.sign(s.keep); s.kdir *= -1; } }
        else s.keep = clamp(s.keep + s.dive * dt * 2.3, -1, 1);
        const b = s.shot;
        if (b) {
          b.t += dt * 2.1;
          const k = Math.min(1, b.t), kx = W / 2 + s.keep * goal / 2;
          b.x = W / 2 + (b.tx - W / 2) * k; b.y = Hh * .72 + (gy + 34 - Hh * .72) * k;
          if (b.y < gy + r * 2.6 && Math.abs(b.x - kx) < r * 1.35) { s.done = true; SFX.bad(); g.later(next, 1300); }
          else if (k >= 1) {
            s.done = true;
            if (Math.abs(b.x - W / 2) < goal / 2) g.point(shooter, next); else { SFX.bad(); g.later(next, 1300); }
          }
        }
      }
      c.save();
      // الملعب يدور ليكون المرمى دائماً أمام المسدد
      if (shooter === 1) { c.translate(W, Hh); c.rotate(Math.PI); }
      c.fillStyle = '#4cc05f'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.09)'; for (let y = 0; y < Hh; y += 80) c.fillRect(0, y, W, 40);
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(W * .06, gy, W * .88, Hh * .34); c.beginPath(); c.arc(W / 2, Hh * .72, 7, 0, TAU); c.fillStyle = '#fff'; c.fill();
      box(c, (W - goal) / 2, gy - 34, goal, 38, 6, '#eef4ff');
      c.strokeStyle = 'rgba(42,26,62,.25)'; c.lineWidth = 1.5; for (let x = (W - goal) / 2 + 14; x < (W + goal) / 2; x += 16) { c.beginPath(); c.moveTo(x, gy - 34); c.lineTo(x, gy + 4); c.stroke(); }
      const keeper = { x: W / 2 + s.keep * goal / 2, y: gy + 30 }, kc = 1 - shooter;
      box(c, keeper.x - r * 1.35, keeper.y - 9, r * 2.7, 18, 9, COL[kc]);
      hero(c, keeper, kc, r * .9, faces[kc]);
      hero(c, { x: W / 2 - r * 1.5, y: Hh * .79 }, shooter, r, faces[shooter]);
      if (!s.shot) arrow(c, W / 2, Hh * .72, Math.atan2(gy - Hh * .72, s.aim * goal * .62), 22, Hh * .15, '#ffd23f');
      const b = s.shot || { x: W / 2, y: Hh * .72 };
      shadow(c, b.x, b.y, r * .55); disc(c, b.x, b.y, r * .55, '#fff'); disc(c, b.x, b.y, r * .2, INK, 0);
      c.restore();
    });
  }

  const G = (id, goal, start, name, help) => ({ id, goal, start, name, help, layout: 'split' });
  return [
    G('sumo', 3, sumo, ['سومو', 'Sumo', 'Sumo'], ['اضغط لتندفع في اتجاه السهم وادفع خصمك خارج الحلبة.', 'Maintiens pour foncer dans le sens de la flèche et pousse l’autre dehors.', 'Hold to charge where your arrow points and push the other out.']),
    G('soccer', 3, soccer, ['كرة القدم', 'Football', 'Soccer'], ['اضغط لتجري في اتجاه السهم وسجّل في مرمى خصمك.', 'Maintiens pour courir et marque dans le but adverse.', 'Hold to run and score in the other goal.']),
    G('tanks', 3, tanks, ['الدبابات', 'Chars', 'Tanks'], ['لمسة تطلق النار، والضغط المستمر يقدّم دبابتك.', 'Touche pour tirer, maintiens pour avancer.', 'Tap to fire, hold to drive.']),
    G('race', 3, race, ['سباق السيارات', 'Course', 'Car race'], ['اضغط للتسريع واترك قبل المنعطف. ثلاث لفات للفوز.', 'Accélère, lâche avant le virage. 3 tours.', 'Hold to speed up, let go before bends. 3 laps.']),
    G('golf', 3, golf, ['الغولف', 'Mini-golf', 'Mini golf'], ['اضغط لتشحن الضربة حين يشير السهم للحفرة ثم اترك.', 'Maintiens pour charger quand la flèche vise le trou, puis lâche.', 'Hold to charge when the arrow points at the hole, then let go.']),
    G('penalty', 3, penalty, ['ضربات الجزاء', 'Penalty', 'Penalty'], ['المسدد يلمس ليسدد، والحارس يلمس ليرتمي.', 'Le tireur touche pour tirer, le gardien pour plonger.', 'Shooter taps to shoot, keeper taps to dive.'])
  ];
};
