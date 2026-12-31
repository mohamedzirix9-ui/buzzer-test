/* الشطرنج، كرة السلة، السهام، صيد الفئران، الثعبان */
window.ExtraGames = function (H) {
  'use strict';
  const { rnd, SFX, sprite, field, tr, el, art, face, press, turns, fit } = H;
  const INK = '#2a1a3e', COL = ['#2f9bff', '#ff4d5e'], TAU = Math.PI * 2;
  const disc = (c, x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 3.5; c.strokeStyle = INK; c.stroke(); } };
  const avatar = (c, img, x, y, r, i) => {
    disc(c, x, y, r, COL[i]); c.save(); c.translate(x, y); if (i) c.rotate(Math.PI);
    c.beginPath(); c.arc(0, 0, r - 3, 0, TAU); c.clip();
    if (img.complete && img.naturalWidth) c.drawImage(img, -r * .82, -r * .86, r * 1.64, r * 1.64);
    c.restore();
  };
  // نص يقرأه كل لاعب من جهته
  const says = (c, x, y, text, i, color, size) => {
    c.save(); c.translate(x, y); if (i) c.rotate(Math.PI);
    c.font = '900 ' + (size || 30) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = color; c.fillText(text, 0, 0); c.restore();
  };

  // ================= الشطرنج =================
  const PIECE = (() => {
    const base = '<path d="M24 86h52q5 0 5 5v3H19v-3q0-5 5-5z"/>';
    const b = {
      p: '<path d="M36 86q2-22 9-30q-9-5-9-15a14 14 0 1 1 28 0q0 10-9 15q7 8 9 30z"/>',
      r: '<path d="M30 86l5-42h-8V20h12v9h6v-9h10v9h6v-9h12v24h-8l5 42z"/>',
      n: '<path d="M30 86q0-20 18-32q-8 0-14 8q-12 2-14-10l22-26l4-14l9 11q24 8 22 36q-1 18-5 27z"/><circle cx="46" cy="32" r="3.5" fill="#2a1a3e" stroke="none"/>',
      b: '<path d="M33 86q4-12 11-18q-13-8-11-22q2-14 17-30q15 16 17 30q2 14-11 22q7 6 11 18z"/><circle cx="50" cy="11" r="6"/><path d="M50 32v20M41 41h18" fill="none"/>',
      q: '<path d="M29 86l5-24l-14-36l18 16l12-28l12 28l18-16l-14 36l5 24z"/><circle cx="20" cy="22" r="5.5"/><circle cx="50" cy="12" r="5.5"/><circle cx="80" cy="22" r="5.5"/>',
      k: '<path d="M44 6h12v9h9v11h-9v10h-12V26h-9V15h9z"/><path d="M31 86l3-18q-18-10-14-24q8-16 30-4q22-12 30 4q4 14-14 24l3 18z"/>'
    };
    const out = {};
    Object.keys(b).forEach((k) => { out[k] = (i) => `<svg viewBox="0 0 100 100" fill="${COL[i]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${b[k]}${base}</svg>`; });
    return out;
  })();

  // القواعد: اللاعب 0 يصعد (الصفوف تتناقص) واللاعب 1 ينزل
  const Rules = (() => {
    const on = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
    const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    const start = (first) => {
      const b = Array(64).fill(null), back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
      if (first === 1) back.reverse();
      back.forEach((t, x) => { b[x] = { t, o: 1 }; b[8 + x] = { t: 'p', o: 1 }; b[48 + x] = { t: 'p', o: 0 }; b[56 + x] = { t, o: 0 }; });
      return { b, turn: first, ep: -1, moved: {}, half: 0 };
    };
    function attacked(b, k, by) {
      const x = k % 8, y = k >> 3, is = (X, Y, types) => on(X, Y) && b[Y * 8 + X] && b[Y * 8 + X].o === by && types.includes(b[Y * 8 + X].t);
      const dir = by === 0 ? -1 : 1;
      if (is(x - 1, y - dir, 'p') || is(x + 1, y - dir, 'p')) return true;
      if (KN.some(([dx, dy]) => is(x + dx, y + dy, 'n'))) return true;
      if (ORTH.concat(DIAG).some(([dx, dy]) => is(x + dx, y + dy, 'k'))) return true;
      const ray = (dirs, types) => dirs.some(([dx, dy]) => {
        for (let n = 1; on(x + dx * n, y + dy * n); n++) { const p = b[(y + dy * n) * 8 + x + dx * n]; if (p) return p.o === by && types.includes(p.t); }
        return false;
      });
      return ray(ORTH, 'rq') || ray(DIAG, 'bq');
    }
    const inCheck = (b, o) => { const k = b.findIndex((p) => p && p.o === o && p.t === 'k'); return attacked(b, k, 1 - o); };
    function pseudo(s, k) {
      const b = s.b, p = b[k], x = k % 8, y = k >> 3, out = [];
      const add = (X, Y, extra) => { if (!on(X, Y)) return false; const q = b[Y * 8 + X]; if (q && q.o === p.o) return false; out.push(Object.assign({ from: k, to: Y * 8 + X }, extra)); return !q; };
      if (p.t === 'p') {
        const d = p.o === 0 ? -1 : 1, home = p.o === 0 ? 6 : 1;
        if (on(x, y + d) && !b[(y + d) * 8 + x]) { add(x, y + d); if (y === home && !b[(y + 2 * d) * 8 + x]) add(x, y + 2 * d, { double: (y + d) * 8 + x }); }
        [-1, 1].forEach((dx) => {
          if (!on(x + dx, y + d)) return;
          const to = (y + d) * 8 + x + dx;
          if (b[to] && b[to].o !== p.o) add(x + dx, y + d);
          else if (to === s.ep) add(x + dx, y + d, { take: y * 8 + x + dx });
        });
      } else if (p.t === 'n') KN.forEach(([dx, dy]) => add(x + dx, y + dy));
      else if (p.t === 'k') {
        ORTH.concat(DIAG).forEach(([dx, dy]) => add(x + dx, y + dy));
        // التبييت
        if (!s.moved[k] && y === (p.o === 0 ? 7 : 0) && !inCheck(b, p.o)) {
          [0, 7].forEach((rx) => {
            const r = y * 8 + rx, q = b[r];
            if (!q || q.t !== 'r' || q.o !== p.o || s.moved[r]) return;
            const step = rx < x ? -1 : 1;
            for (let X = x + step; X !== rx; X += step) if (b[y * 8 + X]) return;
            if (attacked(b, k + step, 1 - p.o) || attacked(b, k + 2 * step, 1 - p.o)) return;
            out.push({ from: k, to: k + 2 * step, rook: [r, k + step] });
          });
        }
      } else {
        const dirs = p.t === 'r' ? ORTH : p.t === 'b' ? DIAG : ORTH.concat(DIAG);
        dirs.forEach(([dx, dy]) => { for (let n = 1; add(x + dx * n, y + dy * n); n++); });
      }
      return out;
    }
    function apply(s, m, promo) {
      const b = s.b.slice(), p = b[m.from], capture = m.take != null ? b[m.take] : b[m.to];
      const moved = Object.assign({}, s.moved, { [m.from]: true, [m.to]: true });
      if (m.take != null) b[m.take] = null;
      b[m.to] = p; b[m.from] = null;
      if (m.rook) { b[m.rook[1]] = b[m.rook[0]]; b[m.rook[0]] = null; moved[m.rook[0]] = true; }
      if (p.t === 'p' && (m.to < 8 || m.to > 55)) b[m.to] = { t: promo || 'q', o: p.o };
      return { b, turn: 1 - s.turn, ep: m.double != null ? m.double : -1, moved, half: p.t === 'p' || capture ? 0 : s.half + 1, capture };
    }
    const legal = (s, k) => pseudo(s, k).filter((m) => !inCheck(apply(s, m).b, s.b[k].o));
    const any = (s) => s.b.some((p, k) => p && p.o === s.turn && legal(s, k).length);
    // لا يكفي للإماتة: ملكان وحدهما أو مع قطعة خفيفة واحدة
    const dead = (b) => { const rest = b.filter((p) => p && p.t !== 'k'); return !rest.length || (rest.length === 1 && 'nb'.includes(rest[0].t)); };
    return { start, apply, legal, any, inCheck, dead };
  })();

  function chess(g, ui) {
    const say = turns(ui), board = el('div', 'chess'), size = fit(ui.mid, 1);
    board.style.width = board.style.height = size + 'px';
    ui.mid.append(board);
    let s = Rules.start(g.first), sel = -1, moves = [], last = null, choosing = false;
    const seen = new Map();
    const lost = [0, 1].map((i) => { const n = el('div', 'taken'); ui.z[i].append(n); return n; });
    const cells = Array.from({ length: 64 }, (_, k) => {
      const c = el('button', 'sq ' + (((k % 8) + (k >> 3)) % 2 ? 'dark' : 'light')); c.type = 'button'; board.append(c);
      press(c, () => tap(k)); return c;
    });
    function draw() {
      const check = Rules.inCheck(s.b, s.turn);
      cells.forEach((c, k) => {
        const p = s.b[k];
        c.innerHTML = p ? PIECE[p.t](p.o) : '';
        if (p) c.firstChild.classList.add('pc' + p.o);
        c.classList.toggle('sel', k === sel);
        c.classList.toggle('last', !!last && (k === last.from || k === last.to));
        c.classList.toggle('to', moves.some((m) => m.to === k));
        c.classList.toggle('check', check && !!p && p.t === 'k' && p.o === s.turn);
      });
    }
    function tap(k) {
      if (g.paused || g.over || choosing) return;
      const m = moves.find((v) => v.to === k);
      if (m) {
        const p = s.b[m.from];
        if (p.t === 'p' && (m.to < 8 || m.to > 55)) return promote(m, p.o);
        return play(m);
      }
      const p = s.b[k];
      if (p && p.o === s.turn && k !== sel) { sel = k; moves = Rules.legal(s, k); SFX.tap(); } else { sel = -1; moves = []; }
      draw();
    }
    // الترقية: اللاعب يختار القطعة
    function promote(m, o) {
      choosing = true;
      const box = el('div', 'promo pc' + o);
      ['q', 'r', 'b', 'n'].forEach((t) => { const b = el('button'); b.type = 'button'; b.innerHTML = PIECE[t](o); press(b, () => { if (g.paused) return; box.remove(); choosing = false; play(m, t); }); box.append(b); });
      ui.mid.append(box);
    }
    function play(m, promo) {
      const n = Rules.apply(s, m, promo);
      if (n.capture) { const i = el('i'); i.innerHTML = PIECE[n.capture.t](n.capture.o); lost[s.turn].append(i); SFX.good(); } else SFX.hit();
      s = n; last = m; sel = -1; moves = [];
      draw(); cells[m.to].classList.add('landed'); setTimeout(() => cells[m.to].classList.remove('landed'), 300);
      const key = s.b.map((p) => (p ? p.t + p.o : '')).join(',') + s.turn + s.ep;
      seen.set(key, (seen.get(key) || 0) + 1);
      const check = Rules.inCheck(s.b, s.turn);
      if (!Rules.any(s)) {
        if (check) { note(tr(['كش مات!', 'Échec et mat !', 'Checkmate!'])); return g.point(1 - s.turn); }
        note(tr(['تعادل: لا حركة ممكنة', 'Pat : égalité', 'Stalemate'])); return g.finish(-1);
      }
      if (Rules.dead(s.b) || s.half >= 100 || seen.get(key) >= 3) { note(tr(['تعادل', 'Égalité', 'Draw'])); return g.finish(-1); }
      say(s.turn);
      if (check) { note(tr(['كش!', 'Échec !', 'Check!'])); SFX.bad(); }
    }
    function note(text) { ui.z.forEach((z) => { const n = z.querySelector('.msg'); n.textContent = text; }); }
    say(s.turn); draw();
  }

  // ================= كرة السلة =================
  // [العالم، السرعة، المدى، حجم السلة، تموج رأسي، ريح]
  const HOOPS = [[12, 1, .3, 1, 0, 0], [0, 1.3, .3, 1, 0, 0], [3, 1, .3, 1, 0, 1], [6, 1.7, .34, 1, 0, 0], [2, 1, .34, .85, 0, 0], [9, 1, .3, 1, .09, 0], [1, .8, .36, .8, 0, 0], [4, 1.5, .22, .9, 0, 0],
    [5, 1, .3, 1, .06, 1], [7, 2, .3, 1.1, 0, 0], [8, 1.2, .34, 1.15, .07, 0], [10, 1.4, .36, .9, 0, 0], [11, .9, .3, .9, .1, 1], [13, 1.6, .26, .95, .05, 0], [14, 1.9, .36, .85, 0, 0]];
  function basket(g) {
    const f = field(g), { c, W, H: Hh } = f, B = H.buttons(g, tr(['ارمِ', 'LANCE', 'SHOOT'])), faces = [sprite(0), sprite(1)];
    const M = HOOPS[g.map || 0], bg = Gfx.ground(M[0], W, Hh);
    const hoopR = W * .12 * M[3], R = W * .052, base = [Hh - 46, 46];
    let t = 0, balls = [null, null], notes = [null, null];
    const hoopX = () => W / 2 + Math.sin(t * 1.5 * M[1]) * W * M[2];
    const wind = () => M[5] * Math.sin(t * .7) * W * .12;
    const handX = (i) => W / 2 + Math.sin(t * (2.3) + i * Math.PI) * W * .34;
    [0, 1].forEach((i) => B.onTap(i, () => { if (!balls[i]) { balls[i] = { x: handX(i), t: 0 }; SFX.hit(); } }));
    g.loop((dt) => {
      t += dt;
      const hx = hoopX(), mid = Hh / 2 + Math.sin(t * 2.2) * Hh * M[4];
      balls.forEach((b, i) => {
        if (!b || !dt) return;
        b.t += dt / .75;
        if (b.t >= 1 && !b.done) {
          b.done = true;
          b.x += wind();
          const ok = Math.abs(b.x - hx) < hoopR * .72;
          notes[i] = { text: ok ? tr(['سلة!', 'Panier !', 'Score!']) : tr(['فاتتك', 'Raté', 'Miss']), ok, t: .9 };
          if (ok) g.point(i); else SFX.bad();
        }
        if (b.t >= 1.25) balls[i] = null;
      });
      c.drawImage(bg, 0, 0, W, Hh);
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, Hh - 20);
      c.beginPath(); c.moveTo(10, Hh / 2); c.lineTo(W - 10, Hh / 2); c.stroke(); c.beginPath(); c.arc(W / 2, Hh / 2, W * .24, 0, TAU); c.stroke();
      if (M[5]) says(c, W / 2, Hh / 2 - hoopR * 2.2, wind() > 0 ? '»»»' : '«««', 0, '#fff', 24);
      // السلة المتحركة
      disc(c, hx, mid, hoopR + 7, '#ff7a1a', 4); disc(c, hx, mid, hoopR - 3, '#fff8ea', 3);
      c.save(); c.beginPath(); c.arc(hx, mid, hoopR - 4, 0, TAU); c.clip(); c.strokeStyle = 'rgba(42,26,62,.3)'; c.lineWidth = 2;
      for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(hx + k * 16 - hoopR, mid - hoopR); c.lineTo(hx + k * 16 + hoopR, mid + hoopR); c.moveTo(hx + k * 16 + hoopR, mid - hoopR); c.lineTo(hx + k * 16 - hoopR, mid + hoopR); c.stroke(); }
      c.restore();
      [0, 1].forEach((i) => {
        const x = handX(i), y = base[i];
        avatar(c, faces[i], x, y, R * 1.55, i);
        const b = balls[i];
        let bx = x, by = y + (i ? R * 2.4 : -R * 2.4), br = R;
        if (b) { const k = Math.min(1, b.t); bx = b.x + (b.done ? 0 : wind() * k); by = (y + (i ? R * 2.4 : -R * 2.4)) * (1 - k) + mid * k; br = R * (1 + Math.sin(k * Math.PI) * .9); if (b.t > 1) br = R * (1 - (b.t - 1) * 2.4); }
        else { c.setLineDash([3, 12]); c.strokeStyle = COL[i]; c.lineWidth = 4; c.beginPath(); c.moveTo(x, by); c.lineTo(x, i ? mid - hoopR - 14 : mid + hoopR + 14); c.stroke(); c.setLineDash([]); }
        disc(c, bx, by, br, '#ff8a2a'); disc(c, bx - br * .35, by - br * .4, br * .22, 'rgba(255,255,255,.45)', 0);
        c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - br, by); c.lineTo(bx + br, by); c.moveTo(bx, by - br); c.lineTo(bx, by + br); c.stroke();
        const n = notes[i];
        if (n) { n.t -= dt; says(c, W / 2, i ? Hh * .27 : Hh * .73, n.text, i, n.ok ? '#ffd23f' : '#fff', 38); if (n.t <= 0) notes[i] = null; }
      });
    });
  }

  // ================= السهام =================
  // [العالم، سرعة أفقية، سرعة رأسية، حجم اللوحة، تأرجح اللوحة]
  const BOARDS = [[9, 2.1, 3.4, 1, 0], [12, 1.8, 3, 1, 0], [0, 2.6, 3.9, 1, 0], [6, 3, 2.2, 1, 0], [2, 1.6, 4.4, .9, 0], [3, 2.1, 3.4, 1, .1], [8, 2.4, 2.4, 1.1, 0], [1, 3.4, 3.4, 1, 0],
    [7, 2.1, 3.4, .85, 0], [5, 1.5, 2.6, .85, .14], [10, 2.8, 4.6, 1.05, 0], [11, 2, 3, 1, .18], [13, 3.2, 2.7, .95, 0], [14, 2.5, 3.6, .9, .1], [4, 3.6, 4.2, 1, 0]];
  function darts(g) {
    const f = field(g), { c, W, H: Hh } = f, B = H.buttons(g, tr(['ارمِ', 'LANCE', 'THROW'])), faces = [sprite(0), sprite(1)];
    const M = BOARDS[g.map || 0], bg = Gfx.ground(M[0], W, Hh);
    const R = Math.min(W * .34, Hh * .2) * M[3], cy = [Hh * .75, Hh * .25];
    const score = [0, 0], stuck = [[], []], cool = [0, 0], notes = [null, null];
    let t = rnd(10);
    const bx = () => W / 2 + Math.sin(t * 1.1) * W * M[4];
    const aim = (i) => ({ x: bx() + Math.sin(t * M[1] + i * 2) * R * .85, y: cy[i] + Math.sin(t * M[2] + i) * R * .85 });
    [0, 1].forEach((i) => B.onTap(i, () => {
      if (cool[i] > 0 || g.over) return;
      const p = aim(i), d = Math.hypot(p.x - bx(), p.y - cy[i]) / R;
      const pts = d < .14 ? 5 : d < .38 ? 3 : d < .66 ? 2 : d <= 1 ? 1 : 0;
      cool[i] = .7; stuck[i].push({ x: p.x - bx(), y: p.y }); if (stuck[i].length > 4) stuck[i].shift();
      score[i] += pts; g.setScore(score[0], score[1]);
      notes[i] = { text: pts ? '+' + pts : tr(['خارج', 'Raté', 'Miss']), t: .8 };
      if (pts) SFX.good(); else SFX.bad();
      if (score[i] >= 21) g.finish(i);
    }));
    g.loop((dt) => {
      t += dt;
      c.drawImage(bg, 0, 0, W, Hh);
      c.fillStyle = INK; c.fillRect(0, Hh / 2 - 3, W, 6);
      [0, 1].forEach((i) => {
        cool[i] -= dt;
        const y = cy[i];
        const X = bx();
        disc(c, X, y + 6, R + 12, 'rgba(30,15,50,.3)', 0); disc(c, X, y, R + 11, '#3a2d5c', 4);
        [[1, '#fff1d0'], [.66, COL[i]], [.38, '#fff1d0'], [.14, '#ffd23f']].forEach(([k, col]) => disc(c, X, y, R * k, col, 3));
        [['1', .82], ['2', .52], ['3', .26]].forEach(([n, k]) => says(c, X, y + (i ? R * k : -R * k), n, i, '#fff', 17));
        avatar(c, faces[i], 30, y + (i ? -R : R), 22, i);
        stuck[i].forEach((q) => { const p = { x: q.x + X, y: q.y }; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 14, p.y + (i ? -18 : 18)); c.stroke(); disc(c, p.x, p.y, 5.5, '#3ddc75', 2.5); disc(c, p.x + 15, p.y + (i ? -19 : 19), 7, COL[i], 2.5); });
        if (cool[i] <= 0) {
          const p = aim(i);
          c.strokeStyle = INK; c.lineWidth = 7; const cross = () => { c.beginPath(); c.arc(p.x, p.y, 13, 0, TAU); c.moveTo(p.x - 22, p.y); c.lineTo(p.x + 22, p.y); c.moveTo(p.x, p.y - 22); c.lineTo(p.x, p.y + 22); c.stroke(); };
          cross(); c.strokeStyle = '#3ddc75'; c.lineWidth = 3; cross();
        }
        const n = notes[i];
        if (n) { n.t -= dt; says(c, W - 46, y, n.text, i, '#ffd23f', 30); if (n.t <= 0) notes[i] = null; }
      });
    });
  }

  // ================= صيد الفئران =================
  const MOLE = '<svg viewBox="0 0 100 100"><path d="M18 100V54a32 34 0 0 1 64 0v46z" fill="#b0764a" stroke="#2a1a3e" stroke-width="5"/><circle cx="25" cy="30" r="10" fill="#b0764a" stroke="#2a1a3e" stroke-width="5"/><circle cx="75" cy="30" r="10" fill="#b0764a" stroke="#2a1a3e" stroke-width="5"/><circle cx="38" cy="46" r="6" fill="#2a1a3e"/><circle cx="62" cy="46" r="6" fill="#2a1a3e"/><circle cx="40" cy="44" r="2" fill="#fff"/><circle cx="64" cy="44" r="2" fill="#fff"/><ellipse cx="50" cy="66" rx="20" ry="15" fill="#ffd9b8" stroke="#2a1a3e" stroke-width="4"/><ellipse cx="50" cy="59" rx="8" ry="6" fill="#ff6b81" stroke="#2a1a3e" stroke-width="3"/><path d="M45 71v9h10v-9" fill="#fff" stroke="#2a1a3e" stroke-width="3"/></svg>';
  const BOMB = '<svg viewBox="0 0 100 100"><circle cx="50" cy="60" r="32" fill="#453a66" stroke="#2a1a3e" stroke-width="5"/><rect x="40" y="18" width="20" height="14" rx="3" fill="#8f8aa6" stroke="#2a1a3e" stroke-width="5"/><path d="M52 18q4-16 22-10" fill="none" stroke="#2a1a3e" stroke-width="5"/><circle cx="77" cy="9" r="8" fill="#ffd23f" stroke="#ff5263" stroke-width="4"/><circle cx="38" cy="48" r="7" fill="#fff" opacity=".45"/><path d="M36 58l10 6M64 58l-10 6M40 78q10-8 20 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  function moles(g, ui) {
    const score = [0, 0];
    const holes = [0, 1].map((i) => {
      const m = el('div', 'msg'), grid = el('div', 'holes'); ui.z[i].append(m, grid);
      return Array.from({ length: 9 }, () => {
        const b = el('button', 'hole'); b.type = 'button'; const pop = el('span'); b.append(pop); grid.append(b);
        press(b, () => {
          if (g.paused || g.over || !b.dataset.k) return;
          const bomb = b.dataset.k === 'bomb';
          delete b.dataset.k; b.classList.remove('up'); b.classList.add(bomb ? 'boom' : 'hit');
          setTimeout(() => b.classList.remove('boom', 'hit'), 320);
          score[i] = Math.max(0, score[i] + (bomb ? -3 : 1)); g.setScore(score[0], score[1]);
          m.textContent = bomb ? '−3' : '+1';
          if (bomb) SFX.bad(); else SFX.tap();
          if (score[i] >= 15) g.finish(i);
        });
        return { b, pop };
      });
    });
    // نفس الحفرة للاعبين معاً حتى تكون المنافسة عادلة
    function spawn() {
      if (g.over) return;
      const free = Array.from({ length: 9 }, (_, k) => k).filter((k) => holes.every((h) => !h[k].b.dataset.k));
      if (free.length) {
        const k = free[rnd(free.length)], kind = Math.random() < .2 ? 'bomb' : 'mole', stamp = String(Math.random());
        holes.forEach((h) => { const n = h[k]; n.pop.innerHTML = kind === 'bomb' ? BOMB : MOLE; n.b.dataset.k = kind; n.b.dataset.s = stamp; n.b.classList.add('up'); });
        g.later(() => holes.forEach((h) => { const n = h[k]; if (n.b.dataset.s !== stamp) return; delete n.b.dataset.k; n.b.classList.remove('up'); }), 950 + rnd(400));
      }
      g.later(spawn, 420 + rnd(330));
    }
    spawn();
  }

  // ================= الثعبان =================
  // [العالم، عوائق الثعبان: دالة تعطي خانات النصف، ثم تُعكس]
  const row = (x0, x1, y) => Array.from({ length: Math.max(0, x1 - x0 + 1) }, (_, k) => [x0 + k, y]);
  const col = (x, y0, y1) => Array.from({ length: Math.max(0, y1 - y0 + 1) }, (_, k) => [x, y0 + k]);
  const MAZES = [
    [0, () => []], [5, (w, h) => row(3, 6, h >> 1)], [1, (w, h) => col(w >> 1, (h >> 1) - 3, (h >> 1) + 3)], [2, (w, h) => [[3, 6], [4, 6], [3, 7], [w - 4, 6], [w - 5, 6], [w - 4, 7]]],
    [4, (w, h) => [...row(0, 4, h >> 1), ...row(w - 5, w - 1, h >> 1)]], [6, (w, h) => [...row(4, w - 5, (h >> 1) - 4)]], [7, (w, h) => [[w >> 1, h >> 1], [(w >> 1) - 1, h >> 1], [w >> 1, (h >> 1) - 1], [2, 5], [w - 3, 5]]], [8, (w, h) => [...col(3, (h >> 1) - 4, (h >> 1) - 1)]],
    [9, (w, h) => [2, 5, 8, 11, 14].flatMap((x) => [[x, h >> 1], [x, (h >> 1) - 5]])], [3, (w, h) => row(0, 7, (h >> 1) - 2)], [11, (w, h) => [...col(w >> 1, 1, 4), ...row(1, 4, h >> 1)]], [10, (w, h) => [...row(4, 7, (h >> 1) - 3), ...col(4, (h >> 1) - 2, h >> 1)]],
    [12, (w, h) => [...col(1, 4, 8), ...col(w - 2, 4, 8)]], [13, (w, h) => Array.from({ length: 6 }, (_, k) => [3 + k, (h >> 1) - 3 + k])], [14, (w, h) => [...row(5, w - 6, h >> 1), ...col(w >> 1, (h >> 1) - 3, h >> 1)]]
  ];
  function snake(g, ui) {
    const P = [0, 1].map((i) => {
      const box = el('div', 'turnbtns'), a = art(H.icon.left, '', 'button'), b = art(H.icon.right, '', 'button'); a.type = b.type = 'button';
      box.append(a, b); ui.z[i].append(box); return [a, b];
    });
    const cv = el('canvas'); ui.mid.append(cv);
    const W = ui.mid.clientWidth, Hh = ui.mid.clientHeight, S = Math.floor(W / 17), nx = Math.floor(W / S), ny = Math.floor(Hh / S);
    const d_ = Math.min(2, window.devicePixelRatio || 1), ox = (W - nx * S) / 2, oy = (Hh - ny * S) / 2;
    cv.width = W * d_; cv.height = Hh * d_;
    const c = cv.getContext('2d'); c.scale(d_, d_);
    const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let snakes, food, acc, wait, alive, eaten;
    const M = MAZES[g.map || 0], TA = Gfx.themes[M[0]], bg = Gfx.ground(M[0], W, Hh, true);
    // العوائق متناظرة، ويُترك الطريق أمام نقطتي الانطلاق خالياً
    const starts = [[Math.floor(nx / 3), ny - 5], [Math.floor(nx * 2 / 3), 4]];
    const free = (x, y) => Math.abs(x - starts[0][0]) <= 1 && y > starts[0][1] - 9 || Math.abs(x - starts[1][0]) <= 1 && y < starts[1][1] + 9;
    const rocks = [], seen = new Set();
    M[1](nx, ny).forEach(([x, y]) => [[x, y], [nx - 1 - x, ny - 1 - y]].forEach(([a, b]) => { if (a >= 0 && b >= 0 && a < nx && b < ny && !free(a, b) && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); rocks.push({ x: a, y: b }); } }));
    const taken = (x, y) => seen.has(x + ',' + y) || snakes.some((s) => s.body.some((p) => p.x === x && p.y === y)) || food.some((p) => p.x === x && p.y === y);
    function drop() { for (let k = 0; k < 200; k++) { const x = rnd(nx), y = 2 + rnd(ny - 4); if (!taken(x, y)) return food.push({ x, y }); } }
    function round() {
      alive = true; acc = 0; wait = 1.1; eaten = [0, 0]; food = [];
      const make = (x, y, d) => ({ d, turn: 0, grow: 0, body: [0, 1, 2].map((n) => ({ x, y: y - DIR[d][1] * n })) });
      snakes = [make(Math.floor(nx / 3), ny - 5, 0), make(Math.floor(nx * 2 / 3), 4, 2)];
      drop(); drop(); drop();
    }
    P.forEach((btn, i) => btn.forEach((n, k) => press(n, () => { if (!g.paused) snakes[i].turn = k ? 1 : -1; })));
    function step() {
      const next = snakes.map((s) => { s.d = (s.d + s.turn + 4) % 4; s.turn = 0; return { x: s.body[0].x + DIR[s.d][0], y: s.body[0].y + DIR[s.d][1] }; });
      const clash = next[0].x === next[1].x && next[0].y === next[1].y;
      const dead = next.map((p) => clash || seen.has(p.x + ',' + p.y) || p.x < 0 || p.y < 0 || p.x >= nx || p.y >= ny || snakes.some((s) => s.body.some((q, n) => q.x === p.x && q.y === p.y && (n < s.body.length - 1 || s.grow > 0))));
      if (dead[0] || dead[1]) {
        alive = false; SFX.bad();
        if (dead[0] && dead[1]) g.later(round, 1000); else g.point(dead[0] ? 1 : 0, round);
        return;
      }
      snakes.forEach((s, i) => {
        s.body.unshift(next[i]);
        const k = food.findIndex((f) => f.x === next[i].x && f.y === next[i].y);
        if (k >= 0) { food.splice(k, 1); s.grow += 2; eaten[i]++; SFX.tap(); drop(); }
        if (s.grow > 0) s.grow--; else s.body.pop();
      });
      // خمس تفاحات تكفي للفوز بالجولة
      const who = eaten.findIndex((n) => n >= 5);
      if (who >= 0) { alive = false; g.point(who, round); }
    }
    const at = (p) => [ox + p.x * S + S / 2, oy + p.y * S + S / 2];
    g.loop((dt) => {
      if (alive && dt) {
        if (wait > 0) wait -= dt;
        else { acc += dt; if (acc >= .15) { acc = 0; step(); } }
      }
      c.drawImage(bg, 0, 0, W, Hh);
      c.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if ((x + y) % 2) c.fillRect(ox + x * S, oy + y * S, S, S);
      rocks.forEach((r) => Gfx.block(c, ox + r.x * S + 1, oy + r.y * S, S - 2, S, TA.wall, 5));
      c.strokeStyle = INK; c.lineWidth = 3.5; c.strokeRect(ox + 1, oy + 1, nx * S - 2, ny * S - 2);
      food.forEach((f) => { const [x, y] = at(f); disc(c, x, y + 2, S * .38, '#ff5263', 3); disc(c, x - S * .1, y - S * .08, S * .09, '#fff', 0); c.fillStyle = '#2f9a4a'; c.beginPath(); c.ellipse(x + 4, y - S * .4, 6, 3, -.6, 0, TAU); c.fill(); });
      snakes.forEach((s, i) => {
        const line = (w, color) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); s.body.forEach((p, n) => { const [x, y] = at(p); n ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
        line(S * .9, INK); line(S * .9 - 7, COL[i]);
        s.body.forEach((p, n) => { if (n && n % 2 === 0) { const [x, y] = at(p); disc(c, x, y, S * .13, 'rgba(255,255,255,.55)', 0); } });
        const [x, y] = at(s.body[0]), dx = DIR[s.d][0], dy = DIR[s.d][1];
        disc(c, x, y, S * .55, COL[i]);
        [-1, 1].forEach((k) => { const ex = x + dx * S * .14 - dy * k * S * .24, ey = y + dy * S * .14 + dx * k * S * .24; disc(c, ex, ey, S * .18, '#fff', 2); disc(c, ex + dx * 2, ey + dy * 2, S * .09, INK, 0); });
        says(c, i ? 42 : W - 42, i ? 22 : Hh - 22, eaten[i] + ' / 5', i, '#fff', 18);
      });
    });
    round();
  }

  const G = (id, goal, start, layout, name, help, extra) => Object.assign({ id, goal, start, layout, name, help }, extra);
  const X_ = {
    chess: G('chess', 1, chess, 'strip', ['الشطرنج', 'Échecs', 'Chess'], ['المس قطعتك ثم المربع المضيء. من يُميت ملك خصمه يفوز.', 'Touche ta pièce puis une case allumée. Mets le roi mat.', 'Tap your piece, then a lit square. Checkmate the king.'], { turns: true }),
    basket: G('basket', 5, basket, 'split', ['كرة السلة', 'Basket', 'Basketball'], ['ارمِ حين يقابل خطك السلة المتحركة.', 'Lance quand ta ligne croise le panier.', 'Shoot when your line meets the moving hoop.']),
    darts: G('darts', 21, darts, 'split', ['السهام', 'Fléchettes', 'Darts'], ['ارمِ حين يكون المؤشر في الوسط. أول من يجمع 21 يفوز.', 'Lance quand la mire est au centre. Le premier à 21.', 'Throw when the sight is near the centre. First to 21.']),
    moles: G('moles', 15, moles, 'split', ['صيد الفئران', 'La taupe', 'Whack a mole'], ['اضرب الفأر، واحذر القنبلة: تنقصك 3.', 'Tape la taupe, évite la bombe : −3.', 'Hit the mole, avoid the bomb: −3.']),
    snake: G('snake', 3, snake, 'ctl', ['الثعبان', 'Serpent', 'Snake'], ['كُل 5 تفاحات أو اجعل خصمك يصطدم.', 'Mange 5 pommes ou fais percuter l’adversaire.', 'Eat 5 apples or make the other one crash.'])
  };
  [['basket', HOOPS], ['darts', BOARDS], ['snake', MAZES]].forEach(([id, list]) => { X_[id].themes = list.map((m) => m[0]); X_[id].maps = X_[id].themes.map((t) => Gfx.names[t]); });
  return X_;
};
