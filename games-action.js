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

  // شرر وانفجارات
  function burst(list, x, y, colors, n, sp) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random()); list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .4 + Math.random() * .3, r: 3 + Math.random() * 5, color: colors[k % colors.length] }); } }
  function bits(c, list, dt) {
    return list.filter((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) return false; disc(c, p.x, p.y, p.r * Math.min(1, p.t * 2.5), p.color, 0); return true; });
  }

  // ---------- معركة الدبابات ----------
  function tanks(g) {
    const f = field(g), { c, W, H: Hh } = f, r = Math.min(W, Hh) * .062, B = buttons(g, holdText), faces = [sprite(0), sprite(1)];
    const s = r * 1.5;
    let T, shots, busy, cool, fx = [], shake = 0, walls;
    const block = (x, y, hp) => ({ x: x - s / 2, y: y - s / 2, hp });
    const reset = () => {
      busy = false; shots = []; cool = [0, 0]; fx = [];
      T = [body(W / 2, Hh - r * 2, -Math.PI / 2), body(W / 2, r * 2, Math.PI / 2)];
      // صناديق خشبية تتكسر من ضربتين، وحجارة لا تتكسر. الخريطة متماثلة
      walls = [block(W * .5, Hh * .5, 9), block(W * .5 - s, Hh * .5, 2), block(W * .5 + s, Hh * .5, 2), block(W * .1, Hh * .5, 9), block(W * .9, Hh * .5, 9)];
      [[.28, .3], [.5, .27], [.72, .3]].forEach(([x, y]) => walls.push(block(W * x, Hh * y, 2), block(W * (1 - x), Hh * (1 - y), 2)));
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
            if (w.hp < 9 && --w.hp <= 0) { walls.splice(walls.indexOf(w), 1); burst(fx, q.x, q.y, ['#c98f55', '#8a5a3b'], 14, 150); }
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
      c.fillStyle = '#e5c07b'; c.fillRect(-10, -10, W + 20, Hh + 20);
      for (let y = 0; y * 48 < Hh; y++) for (let x = 0; x * 48 < W; x++) if ((x + y) % 2) { c.fillStyle = 'rgba(150,100,40,.1)'; c.fillRect(x * 48, y * 48, 48, 48); }
      c.fillStyle = '#5fae55'; for (let k = 0; k < 14; k++) { const x = (k * 173 + 30) % W, y = (k * 251 + 60) % Hh; [-7, 0, 7].forEach((d) => disc(c, x + d, y - (d ? 0 : 5), 6, '#6cc261', 0)); }
      walls.forEach((w) => {
        box(c, w.x, w.y + 5, s, s - 2, 7, w.hp > 8 ? '#5d5878' : '#8a5a3b');
        box(c, w.x, w.y - 2, s, s - 2, 7, w.hp > 8 ? '#a7a2c0' : '#d9a066');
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
  function race(g) {
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), cx = W / 2, cy = Hh / 2, faces = [sprite(0), sprite(1)];
    const road = Math.min(W * .135, 70), a0 = Math.min(W / 2 - road / 2 - 14, Hh * .36), a1 = a0 - road;
    const s = Math.max(0, Hh / 2 - a0 - road / 2 - 16);   // نصف طول المستقيم، مشترك بين المسارين
    const path = (a) => {
      const len = 4 * s + TAU * a;
      return { len, at(d) {
        d = ((d % len) + len) % len;
        if (d < s) return { x: cx + a, y: cy - d, ang: -Math.PI / 2, turn: false };
        d -= s;
        if (d < Math.PI * a) { const t = d / a; return { x: cx + a * Math.cos(t), y: cy - s - a * Math.sin(t), ang: -Math.PI / 2 - t, turn: true }; }
        d -= Math.PI * a;
        if (d < 2 * s) return { x: cx - a, y: cy - s + d, ang: Math.PI / 2, turn: false };
        d -= 2 * s;
        if (d < Math.PI * a) { const t = d / a; return { x: cx - a * Math.cos(t), y: cy + s + a * Math.sin(t), ang: Math.PI / 2 - t, turn: true }; }
        d -= Math.PI * a;
        return { x: cx + a, y: cy + s - d, ang: -Math.PI / 2, turn: false };
      } };
    };
    const lanes = [path(a0), path(a1)];
    const cars = [0, 1].map(() => ({ d: 0, v: 0, spin: 0, lap: 0 }));
    let wait = .5, fx = [];
    const oval = (a) => { c.beginPath(); c.roundRect(cx - a, cy - s - a, 2 * a, 2 * (s + a), a); };
    g.loop((dt) => {
      if (dt) {
        if (wait > 0) wait -= dt;
        else cars.forEach((car, i) => {
          const p = lanes[i].at(car.d);
          if (car.spin > 0) { car.spin -= dt; return; }
          const L = lanes[i], top = L.len * .5, safe = L.len * .3;
          car.v = clamp(car.v + (B.held[i] ? L.len * .34 : -L.len * .5) * dt, 0, top);
          car.d += car.v * dt;
          if (car.v > safe * .85 && Math.random() < .5) burst(fx, p.x - Math.cos(p.ang) * road * .5, p.y - Math.sin(p.ang) * road * .5, ['rgba(255,255,255,.75)'], 1, 30);
          if (L.at(car.d).turn && car.v > safe) { car.spin = 1.1; car.v = 0; SFX.bad(); burst(fx, p.x, p.y, ['#ddd', '#ff9a3d'], 16, 130); }
          const lap = Math.floor(car.d / L.len);
          if (lap > car.lap && !g.over) { car.lap = lap; g.point(i); }
        });
      }
      c.fillStyle = '#5ecb6b'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < Hh; y += 60) c.fillRect(0, y, W, 30);
      const mid = (a0 + a1) / 2;
      oval(mid); c.lineWidth = road * 2 + 22; c.strokeStyle = INK; c.stroke();
      c.lineWidth = road * 2 + 15; c.strokeStyle = '#fff'; c.stroke();
      c.setLineDash([16, 16]); c.strokeStyle = '#ff5263'; c.stroke(); c.setLineDash([]);
      c.lineWidth = road * 2; c.strokeStyle = '#6d6789'; c.stroke();
      c.setLineDash([14, 14]); c.lineWidth = 4; c.strokeStyle = '#ffd23f'; c.stroke(); c.setLineDash([]);
      // داخل الحلبة: بركة وأشجار
      const inR = a1 - road / 2 - 14;
      if (inR > 18) {
        c.beginPath(); c.ellipse(cx, cy + s * .35, inR * .62, inR * .45, 0, 0, TAU); c.fillStyle = '#6fd3f0'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
        [[-.35, -.75], [.4, -.6], [0, .95]].forEach(([x, y]) => { const X = cx + x * inR, Y = cy + y * (inR * .7 + s * .5); box(c, X - 4, Y, 8, 16, 3, '#8a5a3b'); disc(c, X, Y - 6, 16, '#2f9a4a'); disc(c, X - 4, Y - 11, 6, '#4cc05f', 0); });
      }
      const fx0 = cx + a1 - road / 2, fw = 2 * road / 8;
      for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? INK : '#fff'; c.fillRect(fx0 + k * fw, cy - 8, fw, 8); c.fillStyle = k % 2 ? '#fff' : INK; c.fillRect(fx0 + k * fw, cy, fw, 8); }
      cars.forEach((car, i) => {
        const p = lanes[i].at(car.d), w = road * .92, h = road * .6;
        c.save(); c.translate(p.x, p.y); c.rotate(p.ang + (car.spin > 0 ? car.spin * 14 : 0));
        [[-w * .36, -h * .66], [w * .16, -h * .66], [-w * .36, h * .34], [w * .16, h * .34]].forEach(([x, y]) => box(c, x, y, w * .24, h * .32, 3, INK));
        box(c, -w / 2, -h / 2, w, h, h * .4, COL[i]); box(c, w * .24, -h * .34, w * .14, h * .68, 4, '#d7f1ff');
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
    const f = field(g), { c, W, H: Hh } = f, B = buttons(g, holdText), r = Math.min(W, Hh) * .08, goal = W * .76;
    const faces = [sprite(0), sprite(1)];
    const top = Hh * .12, line = Hh * .36, spot = Hh * .76;   // العارضة، خط المرمى، نقطة الجزاء
    const word = { goal: tr(['هدف!', 'BUT !', 'GOAL!']), save: tr(['تصدّى!', 'Arrêt !', 'Saved!']), miss: tr(['خارج!', 'À côté !', 'Wide!']) };
    let shooter = g.first, s, fx = [];
    function labels() {
      B.nodes[shooter].textContent = tr(['سدّد', 'TIRE', 'SHOOT']); B.nodes[1 - shooter].textContent = tr(['ارتمِ', 'PLONGE', 'DIVE']);
    }
    function reset() { s = { aim: 0, dir: 1, keep: 0, kdir: 1, dive: null, shot: null, done: false, res: '', age: 0 }; labels(); }
    reset();
    const next = () => { shooter = 1 - shooter; reset(); };
    [0, 1].forEach((i) => B.onTap(i, () => {
      if (s.done) return;
      if (i === shooter) { if (!s.shot) { s.shot = { x: W / 2, y: spot, tx: W / 2 + s.aim * goal * .6, t: 0 }; SFX.hit(); } }
      else if (s.dive === null) s.dive = s.kdir;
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
    G('penalty', 3, penalty, ['ضربات الجزاء', 'Penalty', 'Penalty'], ['المسدد يلمس ليسدد، والحارس يلمس ليرتمي.', 'Le tireur touche pour tirer, le gardien pour plonger.', 'Shooter taps to shoot, keeper taps to dive.'])
  ];
  list[list.length - 1].turns = true;
  list.buttons = buttons;
  return list;
};
