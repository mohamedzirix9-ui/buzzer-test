/* الشطرنج، كرة السلة، السهام، صيد الفئران، الثعبان */
window.ExtraGames = function (H) {
  'use strict';
  const { rnd, SFX, sprite, field, tr, el, art, face, press, turns, fit, isBot, botLoop, level } = H;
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
  // قطع بالشكل الكلاسيكي (Staunton): أبيض وأسود كما في تطبيقات الشطرنج
  const PIECE = (() => {
    const base = '<path d="M27 80h46l3 7H24z"/><path d="M21 87h58q3 0 3 3v4H18v-4q0-3 3-3z"/>';
    const b = {
      p: '<path d="M33 80q1-17 11-27h-7v-6h8q-9-5-9-15a14 14 0 1 1 28 0q0 10-9 15h8v6h-7q10 10 11 27z"/>',
      r: '<path d="M31 80l4-37l-9-8V15h11v8h8v-8h10v8h8v-8h11v20l-9 8l4 37z"/><path class="d" d="M35 43h30M33 71h34"/>',
      n: '<path d="M32 80q-2-18 17-31q-7 0-13 7q-5 6-12 3q-8-5-4-12l18-22l1-15l11 9q28 6 29 33q1 15-8 28z"/><circle class="e" cx="44" cy="32" r="3.5"/><path class="d" d="M55 21q17 10 15 34M22 51l7 2"/>',
      b: '<path d="M35 80q2-11 11-17h-9v-6h5q-11-8-9-21q3-13 17-23q14 10 17 23q2 13-9 21h5v6h-9q9 6 11 17z"/><circle cx="50" cy="10" r="5.5"/><path class="d" d="M56 24L45 40"/>',
      q: '<path d="M32 80l4-19h-4v-7h6L19 23l19 17l3-28l9 27l9-27l3 28l19-17l-19 31h6v7h-4l4 19z"/><circle cx="19" cy="20" r="5"/><circle cx="40" cy="11" r="5"/><circle cx="60" cy="11" r="5"/><circle cx="81" cy="20" r="5"/>',
      k: '<path d="M46 4h8v7h7v8h-7v9h-8v-9h-7v-8h7z"/><path d="M33 80l4-17q-17-9-17-22q0-12 13-13q11-1 17 9q6-10 17-9q13 1 13 13q0 13-17 22l4 17z"/><path class="d" d="M50 37v26M36 63h28"/>'
    };
    const out = {};
    Object.keys(b).forEach((k) => { out[k] = (white) => {
      const f = white ? '#f8f8f3' : '#4b4845', l = white ? '#3a3835' : '#151413', d = white ? '#3a3835' : '#e9e7e0';
      return `<svg viewBox="0 0 100 100" fill="${f}" stroke="${l}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${(b[k] + base).replace(/class="d"/g, `fill="none" stroke="${d}"`).replace(/class="e"/g, `fill="${d}" stroke="none"`)}</svg>`;
    }; });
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
    // من يبدأ يلعب بالأبيض
    const white = (o) => o === g.first;
    ui.z.forEach((z, i) => { z.classList.add(white(i) ? 'white' : 'black'); const n = el('span', 'side', tr(white(i) ? ['الأبيض', 'Blancs', 'White'] : ['الأسود', 'Noirs', 'Black'])); z.append(n); });
    board.style.width = board.style.height = size + 'px';
    if (!isBot(1)) board.classList.add('face'); // لاعبان متقابلان: قطع كل واحد باتجاهه
    ui.mid.append(board);
    let s = Rules.start(g.first), sel = -1, moves = [], last = null, choosing = false;
    const seen = new Map();
    const lost = [0, 1].map((i) => { const n = el('div', 'taken'); ui.z[i].append(n); return n; });
    const cells = Array.from({ length: 64 }, (_, k) => {
      const c = el('button', 'sq ' + (((k % 8) + (k >> 3)) % 2 ? 'dark' : 'light')); c.type = 'button'; board.append(c);
      if (k % 8 === 0) c.dataset.r = g.first ? (k >> 3) + 1 : 8 - (k >> 3); if (k > 55) c.dataset.f = (g.first ? 'hgfedcba' : 'abcdefgh')[k % 8];
      press(c, () => tap(k)); return c;
    });
    function draw() {
      const check = Rules.inCheck(s.b, s.turn);
      cells.forEach((c, k) => {
        const p = s.b[k];
        c.innerHTML = p ? PIECE[p.t](white(p.o)) : '';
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
      ['q', 'r', 'b', 'n'].forEach((t) => { const b = el('button'); b.type = 'button'; b.innerHTML = PIECE[t](white(o)); press(b, () => { if (g.paused) return; box.remove(); choosing = false; play(m, t); }); box.append(b); });
      ui.mid.append(box);
    }
    function play(m, promo) {
      const n = Rules.apply(s, m, promo);
      if (n.capture) { const i = el('i'); i.innerHTML = PIECE[n.capture.t](white(n.capture.o)); lost[s.turn].append(i); SFX.good(); } else SFX.hit();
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
    if (isBot(1)) botLoop(() => {
      if (s.turn !== 1 || choosing) return;
      const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
      const all = [];
      s.b.forEach((p, k) => { if (p && p.o === 1) Rules.legal(s, k).forEach((m) => all.push(m)); });
      if (!all.length) return;
      const scored = all.map((m) => {
        const n = Rules.apply(s, m);
        let v = (n.capture ? V[n.capture.t] * 10 : 0) + Math.random() * [30, 6, 1][level()];
        if (level()) {
          let worst = 0;
          n.b.forEach((p, k) => { if (p && p.o === 0) Rules.legal(n, k).forEach((r) => { const q = n.b[r.to]; if (q && V[q.t] > worst) worst = V[q.t]; }); });
          v -= worst * (level() === 2 ? 9 : 6);
          if (Rules.inCheck(n.b, 0)) v += Rules.any(n) ? 3 : 1000;
        }
        return { m, v };
      }).sort((a, b) => b.v - a.v);
      play(scored[0].m);
    }, [900, 800, 700]);
  }

  // ================= السهام =================
  // [العالم، سرعة أفقية، سرعة رأسية، حجم اللوحة، تأرجح اللوحة]
  const BOARDS = [[9, 2.1, 3.4, 1, 0], [12, 1.8, 3, 1, 0], [0, 2.6, 3.9, 1, 0], [6, 3, 2.2, 1, 0], [2, 1.6, 4.4, .9, 0], [3, 2.1, 3.4, 1, .1], [8, 2.4, 2.4, 1.1, 0], [1, 3.4, 3.4, 1, 0],
    [7, 2.1, 3.4, .85, 0], [5, 1.5, 2.6, .85, .14], [10, 2.8, 4.6, 1.05, 0], [11, 2, 3, 1, .18], [13, 3.2, 2.7, .95, 0], [14, 2.5, 3.6, .9, .1], [4, 3.6, 4.2, 1, 0]];
  function darts(g) {
    const f = field(g), { c, W, H: Hh } = f, faces = [sprite(0), sprite(1)];
    const M = BOARDS[g.map || 0], bg = Gfx.ground(M[0], W, Hh);
    const R = Math.min(W * .34, Hh * .2) * M[3], cy = [Hh * .75, Hh * .25];
    const score = [0, 0], stuck = [[], []], cool = [0, 0], notes = [null, null];
    let t = rnd(10);
    const bx = () => W / 2 + Math.sin(t * 1.1) * W * M[4];
    const aim = (i) => ({ x: bx() + Math.sin(t * M[1] + i * 2) * R * .85, y: cy[i] + Math.sin(t * M[2] + i) * R * .85 });
    const throwIt = [0, 1].map((i) => () => {
      if (cool[i] > 0 || g.over || g.paused) return;
      const p = aim(i), d = Math.hypot(p.x - bx(), p.y - cy[i]) / R;
      const pts = d < .14 ? 5 : d < .38 ? 3 : d < .66 ? 2 : d <= 1 ? 1 : 0;
      cool[i] = .7; stuck[i].push({ x: p.x - bx(), y: p.y }); if (stuck[i].length > 4) stuck[i].shift();
      score[i] += pts; g.setScore(score[0], score[1]);
      notes[i] = { text: pts ? '+' + pts : tr(['خارج', 'Raté', 'Miss']), t: .8 };
      if (pts) SFX.good(); else SFX.bad();
      if (score[i] >= 21) g.finish(i);
    });
    throwIt.forEach((fn, i) => { if (!isBot(i)) f.taps[i] = fn; });
    if (isBot(1)) botLoop(() => {
      // يرمي حين يقترب مؤشره من الوسط بقدر مهارته
      const need = [.95, .6, .34][level()];
      const wait = () => { const p = aim(1); if (g.over) return; if (Math.hypot(p.x - bx(), p.y - cy[1]) / R < need) throwIt[1](); else g.later(wait, 40); };
      wait();
    }, [2200, 1600, 1100]);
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
    if (isBot(1)) {
      ui.z[1].style.pointerEvents = 'none';
      botLoop(() => {
        const up = holes[1].filter((h) => h.b.dataset.k && (h.b.dataset.k !== 'bomb' || Math.random() < [.3, .12, .02][level()]));
        if (up.length) up[rnd(up.length)].b.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true }));
      }, [1000, 720, 500]);
    }
  }

  const G = (id, goal, start, layout, name, help, extra) => Object.assign({ id, goal, start, layout, name, help }, extra);
  const X_ = {
    chess: G('chess', 1, chess, 'strip', ['الشطرنج', 'Échecs', 'Chess'], ['المس قطعتك ثم المربع المضيء. من يُميت ملك خصمه يفوز.', 'Touche ta pièce puis une case allumée. Mets le roi mat.', 'Tap your piece, then a lit square. Checkmate the king.'], { turns: true }),
    darts: G('darts', 21, darts, 'split', ['السهام', 'Fléchettes', 'Darts'], ['المس نصفك حين يكون المؤشر في الوسط. أول من يجمع 21 يفوز.', 'Lance quand la mire est au centre. Le premier à 21.', 'Throw when the sight is near the centre. First to 21.']),
    moles: G('moles', 15, moles, 'split', ['صيد الفئران', 'La taupe', 'Whack a mole'], ['اضرب الفأر، واحذر القنبلة: تنقصك 3.', 'Tape la taupe, évite la bombe : −3.', 'Hit the mole, avoid the bomb: −3.'])
  };
  [['darts', BOARDS]].forEach(([id, list]) => { X_[id].themes = list.map((m) => m[0]); X_[id].maps = X_[id].themes.map((t) => Gfx.names[t]); });
  return X_;
};
