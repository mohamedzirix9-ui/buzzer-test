/* ألعاب الساحة: من 1 إلى 4 لاعبين، عصا تحكم حرة، وذكاء اصطناعي بثلاث مستويات */
window.PartyGames = function (H) {
  'use strict';
  const { rnd, SFX, tr, el } = H;
  const INK = '#1b1233', TAU = Math.PI * 2, COL = ['#2f9bff', '#ff4d5e', '#2fc765', '#ffbe1f'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const nearest = (p, list) => list.reduce((m, o) => (!m || dist(p, o) < dist(p, m) ? o : m), null);
  const disc = (c, x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 3; c.strokeStyle = INK; c.stroke(); } };
  const rr = (c, x, y, w, h, r, fill, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.lineWidth = lw || 3; c.strokeStyle = INK; c.stroke(); } };
  const poly = (c, pts, fill, lw) => { c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } };
  const ring = (c, x, y, r, col, w) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.strokeStyle = col; c.lineWidth = w || 4; c.stroke(); };
  const text = (c, s, x, y, size, col) => { c.font = '900 ' + size + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size / 4; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col || '#fff'; c.fillText(s, x, y); };
  const star = (c, x, y, r, col, a) => poly(c, Array.from({ length: 10 }, (_, k) => { const q = (a || -Math.PI / 2) + k * Math.PI / 5, d = k % 2 ? r * .48 : r; return [x + Math.cos(q) * d, y + Math.sin(q) * d]; }), col, 2.5);

  // ---------- أشياء صغيرة ----------
  const ART = {
    coin: (c, x, y, r) => { disc(c, x, y, r, '#ffd23f'); ring(c, x, y, r * .6, '#c98a10', 2); },
    candy: (c, x, y, r, k) => { const col = ['#ff5a9a', '#5fe0c8', '#b58cff'][k % 3]; poly(c, [[x - r * 1.6, y - r * .7], [x - r * .6, y], [x - r * 1.6, y + r * .7]], col, 2); poly(c, [[x + r * 1.6, y - r * .7], [x + r * .6, y], [x + r * 1.6, y + r * .7]], col, 2); disc(c, x, y, r * .85, col); disc(c, x - r * .25, y - r * .3, r * .2, '#fff', 0); },
    pizza: (c, x, y, r) => { poly(c, [[x, y + r * 1.2], [x - r, y - r * .8], [x + r, y - r * .8]], '#ffd23f'); rr(c, x - r * 1.1, y - r * 1.15, r * 2.2, r * .5, 4, '#d98a3c', 2); disc(c, x - r * .3, y - r * .2, r * .22, '#d6453c', 0); disc(c, x + r * .3, y - r * .35, r * .2, '#d6453c', 0); disc(c, x, y + r * .4, r * .18, '#d6453c', 0); },
    chicken: (c, x, y, r, d) => { const s = d < 0 ? -1 : 1; disc(c, x, y, r, '#fff'); disc(c, x + s * r * .7, y - r * .75, r * .55, '#fff'); poly(c, [[x + s * r * 1.15, y - r * .85], [x + s * r * 1.6, y - r * .65], [x + s * r * 1.15, y - r * .5]], '#ff9a3d', 2); disc(c, x + s * r * .65, y - r * 1.35, r * .2, '#ff3b4f', 2); disc(c, x + s * r * .85, y - r * .85, r * .11, INK, 0); },
    mushroom: (c, x, y, r, bad) => { rr(c, x - r * .4, y - r * .1, r * .8, r, 4, '#fff1d0'); c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fillStyle = bad ? '#8d4fd6' : '#ff4d5e'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); [[-.45, -.35], [.35, -.55], [.5, -.18]].forEach(([a, b]) => disc(c, x + a * r, y + b * r, r * .16, bad ? '#b6ff6a' : '#fff', 0)); },
    bomb: (c, x, y, r) => { disc(c, x, y, r, '#453a66'); rr(c, x - r * .3, y - r * 1.3, r * .6, r * .4, 2, '#8f8aa6', 2); disc(c, x + r * .5, y - r * 1.5, r * .28, '#ffd23f', 2); disc(c, x - r * .35, y - r * .3, r * .2, 'rgba(255,255,255,.4)', 0); },
    bag: (c, x, y, r) => { poly(c, [[x - r * .4, y - r * .6], [x - r * .65, y - r * 1.15], [x, y - r * .9], [x + r * .65, y - r * 1.15], [x + r * .4, y - r * .6]], '#c98a4b', 2); disc(c, x, y, r, '#c98a4b'); text(c, '$', x, y + 1, r * 1.2, '#ffe58a'); },
    balloon: (c, x, y, r, k) => { c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + 6, y + r * 1.6, x - 2, y + r * 2.1); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(x, y, r * .9, r * 1.1, 0, 0, TAU); c.fillStyle = ['#ff4d5e', '#2f9bff', '#ffd23f', '#2fc765', '#b58cff'][k % 5]; c.fill(); c.lineWidth = 3; c.stroke(); disc(c, x - r * .35, y - r * .4, r * .2, 'rgba(255,255,255,.7)', 0); },
    ghost: (c, x, y, r, t) => { c.beginPath(); c.arc(x, y - r * .2, r, Math.PI, 0); for (let k = 0; k <= 6; k++) c.lineTo(x + r - k * r / 3, y + r * .8 + (k % 2 ? -1 : 1) * r * .18 * Math.sin(t * 8 + k)); c.closePath(); c.fillStyle = 'rgba(240,244,255,.95)'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); [-.35, .35].forEach((v) => disc(c, x + v * r, y - r * .3, r * .16, INK, 0)); c.beginPath(); c.ellipse(x, y + r * .15, r * .18, r * .24, 0, 0, TAU); c.fillStyle = INK; c.fill(); },
    dino: (c, x, y, r, d, t) => { const s = d < 0 ? -1 : 1, leg = Math.sin(t * 10) * r * .18; c.save(); c.translate(x, y); c.scale(s, 1); poly(c, [[-r * .6, 0], [-r * 1.7, -r * .5], [-r * .7, r * .45]], '#4cc05f'); [[-.3, leg], [.35, -leg]].forEach(([a, v]) => rr(c, a * r - r * .18, r * .4 + v, r * .36, r * .6, 6, '#3a9a4a')); c.beginPath(); c.ellipse(0, 0, r, r * .75, 0, 0, TAU); c.fillStyle = '#4cc05f'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); rr(c, r * .35, -r * 1.3, r * 1.2, r * .85, r * .3, '#4cc05f'); disc(c, r * .9, -r * 1.05, r * .16, '#fff', 2); disc(c, r * .95, -r * 1.05, r * .07, INK, 0); for (let k = 0; k < 4; k++) poly(c, [[r * (.85 + k * .17), -r * .55], [r * (.93 + k * .17), -r * .38], [r * (1.01 + k * .17), -r * .55]], '#fff', 1.5); for (let k = 0; k < 4; k++) poly(c, [[-r * .7 + k * r * .35, -r * .68], [-r * .55 + k * r * .35, -r * 1], [-r * .38 + k * r * .35, -r * .7]], '#ffd23f', 2); c.restore(); },
    zombieHat: (c, x, y, r) => { disc(c, x, y, r, 'rgba(120,230,90,.45)', 0); [-.35, .35].forEach((v) => disc(c, x + v * r, y - r * .1, r * .14, '#c8ff3a', 2)); },
    ufo: (c, x, y, r) => { disc(c, x, y - r * .3, r * .55, '#9fd8ff'); c.beginPath(); c.ellipse(x, y, r * 1.2, r * .5, 0, 0, TAU); c.fillStyle = '#c9cfe0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); [-.7, 0, .7].forEach((v) => disc(c, x + v * r, y + r * .12, r * .12, '#ffd23f', 1.5)); },
    saw: (c, x, y, r, a) => { poly(c, Array.from({ length: 20 }, (_, k) => { const q = a + k * TAU / 20, d = k % 2 ? r : r * .74; return [x + Math.cos(q) * d, y + Math.sin(q) * d]; }), '#d5dbeb'); disc(c, x, y, r * .25, '#6b7288'); },
    boulder: (c, x, y, r) => { disc(c, x, y, r, '#8f8aa6', 3.5); [[-.3, -.3, .22], [.35, .1, .16], [-.1, .45, .12]].forEach(([a, b, k]) => disc(c, x + a * r, y + b * r, r * k, '#6d6888', 0)); },
    key: (c, x, y, r, col) => { ring(c, x - r * .5, y, r * .55, INK, 8); ring(c, x - r * .5, y, r * .55, col, 4); rr(c, x, y - r * .18, r * 1.4, r * .36, 2, col, 2.5); rr(c, x + r, y, r * .22, r * .55, 1, col, 2); },
    scoop: (c, x, y, r, col) => { disc(c, x, y, r, col); disc(c, x - r * .3, y - r * .35, r * .22, 'rgba(255,255,255,.6)', 0); },
    fish: (c, x, y, r, col, d) => { const s = d < 0 ? -1 : 1; poly(c, [[x - s * r, y], [x - s * r * 1.8, y - r * .7], [x - s * r * 1.8, y + r * .7]], col, 2); c.beginPath(); c.ellipse(x, y, r * 1.2, r * .7, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); disc(c, x + s * r * .6, y - r * .15, r * .14, INK, 0); },
    chest: (c, x, y, r) => { rr(c, x - r, y - r * .5, r * 2, r * 1.3, 4, '#b9793f'); rr(c, x - r, y - r, r * 2, r * .7, 8, '#d9a066'); rr(c, x - r * .22, y - r * .45, r * .44, r * .55, 2, '#ffd23f', 2); },
    mic: (c, x, y, r) => { rr(c, x - r * .18, y, r * .36, r * 1.1, 3, '#453a66'); disc(c, x, y - r * .25, r * .6, '#c9cfe0'); ring(c, x, y - r * .25, r * .3, INK, 1.5); },
    grocery: (c, x, y, r, k) => { if (k % 3 === 0) { disc(c, x, y, r, '#ff4d5e'); rr(c, x - 2, y - r * 1.4, 4, r * .5, 1, '#2f9a4a', 1.5); } else if (k % 3 === 1) rr(c, x - r * .7, y - r, r * 1.4, r * 2, 5, '#2f9bff'); else { c.beginPath(); c.ellipse(x, y, r * 1.2, r * .6, -.5, 0, TAU); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } }
  };

  // ---------- عوائق الخرائط الخمس عشرة: [x, y, عرض, ارتفاع] نسباً ----------
  const LAYOUTS = [
    [], [[.2, .3, .12, .06], [.68, .64, .12, .06]], [[.44, .46, .12, .08]], [[.16, .2, .06, .2], [.78, .6, .06, .2]], [[.3, .3, .4, .03], [.3, .67, .4, .03]],
    [[.14, .48, .2, .04], [.66, .48, .2, .04]], [[.22, .22, .09, .05], [.69, .22, .09, .05], [.22, .73, .09, .05], [.69, .73, .09, .05]], [[.48, .18, .04, .18], [.48, .64, .04, .18]],
    [[.1, .34, .26, .03], [.64, .63, .26, .03]], [[.3, .46, .08, .08], [.62, .46, .08, .08]], [[.0, .48, .16, .04], [.84, .48, .16, .04], [.44, .28, .12, .05], [.44, .67, .12, .05]],
    [[.18, .6, .06, .16], [.76, .24, .06, .16], [.42, .47, .16, .05]], [[.34, .24, .32, .03], [.34, .73, .32, .03], [.1, .46, .06, .08], [.84, .46, .06, .08]],
    [[.24, .36, .1, .05], [.66, .59, .1, .05], [.66, .36, .1, .05], [.24, .59, .1, .05]], [[.46, .42, .08, .16], [.14, .16, .14, .04], [.72, .8, .14, .04]]
  ];

  // ---------- الحلبات ----------
  const TRACKS = window.PartyTracks.TRACKS, buildTrack = window.PartyTracks.buildTrack;

  // ================= المحرك =================
  function start(g, def, ctx) {
    const { arena, bar, slots, looks, diff } = ctx;
    const ids = [0, 1, 2, 3].filter((i) => slots[i] !== 'off');
    const humans = ids.filter((i) => slots[i] === 'h');
    const sides = [[0, 2], [1, 3]].map((pair) => pair.filter((i) => humans.includes(i)));
    arena.textContent = '';
    const strips = sides.map((list, side) => (list.length ? el('div', 'ctrls c' + side) : null));
    const mid = el('div', 'mid'), cv = el('canvas'); mid.append(cv);
    if (strips[1]) arena.append(strips[1]);
    arena.append(bar, mid);
    if (strips[0]) arena.append(strips[0]);

    // عصا التحكم: يبدأ المركز حيث تضع إصبعك، والاتجاه حر
    const input = ids.map(() => ({ x: 0, y: 0, held: false, tap: false, rel: null }));
    const byId = {}; ids.forEach((id, k) => { byId[id] = input[k]; });
    sides.forEach((list, side) => list.forEach((id) => {
      const box = el('div', 'seat' + (list.length > 1 && list.indexOf(id) === 1 ? ' far' : '')); box.style.setProperty('--c', COL[id]);
      const zone = el('div', 'stick'), base = el('i'), knob = el('b'); base.append(knob); zone.append(base); box.append(zone);
      const inp = byId[id]; let pid = null, ox = 0, oy = 0;
      const R = 36;
      const move = (e) => {
        if (e.pointerId !== pid) return;
        let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
        if (d > R) { dx *= R / d; dy *= R / d; }
        inp.x = dx / R; inp.y = dy / R;
        knob.style.transform = `translate(${side ? -dx : dx}px,${side ? -dy : dy}px)`;
      };
      const up = (e) => {
        if (e.pointerId !== pid) return;
        pid = null; inp.rel = { x: inp.x, y: inp.y }; inp.x = inp.y = 0; knob.style.transform = ''; base.style.left = base.style.top = '';
      };
      zone.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (pid !== null || g.paused || g.over) return;
        pid = e.pointerId; try { zone.setPointerCapture(pid); } catch (x) {}
        ox = e.clientX; oy = e.clientY;
        const r = zone.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        base.style.left = (side ? r.width - px : px) + 'px'; base.style.top = (side ? r.height - py : py) + 'px';
      });
      zone.addEventListener('pointermove', move); zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
      if (def.act) {
        const b = el('button', 'act', tr(def.act)); b.type = 'button'; box.append(b);
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.paused || g.over) return; try { b.setPointerCapture(e.pointerId); } catch (x) {} inp.held = true; inp.tap = true; b.classList.add('down'); });
        const off = () => { inp.held = false; b.classList.remove('down'); };
        b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
      }
      strips[side].append(box);
    }));

    const W = mid.clientWidth, Hh = mid.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * d; cv.height = Hh * d;
    const c = cv.getContext('2d'); c.scale(d, d);
    const sc = def.scene, m = (g.map || 0) % (sc ? sc.names.length : 15), th = def.themes[m], theme = sc ? sc.theme(m) : Gfx.themes[th];
    // zoom: عالم أوسع من الشاشة مع تصغير الرسم
    const Z = def.zoom || 1, SW = W * Z, SH = Hh * Z;
    const bg = sc ? sc.bg(m, SW, SH) : Gfx.ground(th, SW, SH, def.plain);
    const r = W * (def.r || .042);
    const walls = def.walls ? LAYOUTS[m % 15].map(([x, y, w, h]) => ({ x: x * SW, y: y * SH, w: w * SW, h: h * SH })) : [];
    c.scale(1 / Z, 1 / Z);

    const s = {
      g, W: SW, H: SH, c, m, th, theme, r, walls, t: 0, time: 0, items: [], shots: [], fx: [], speed: W * (def.speed || .55),
      Z,
      lvl: diff, P: [], busy: false, rand, dist, nearest, clamp
    };
    const spots = [[.3, .84], [.7, .16], [.7, .84], [.3, .16]];
    ids.forEach((id, k) => s.P.push({ id, col: COL[id], ai: slots[id] === 'ai', R: Gfx.runner(looks[id]), in: input[k], x: 0, y: 0, vx: 0, vy: 0, pts: 0, wins: 0 }));
    s.alive = () => s.P.filter((p) => !p.out);
    s.say = (p, str, col) => s.fx.push({ x: p.x, y: p.y - r * 2.6, str, col: col || '#fff', t: .9 });
    s.burst = (x, y, col, n) => { for (let k = 0; k < (n || 12); k++) { const a = Math.random() * TAU, v = rand(40, 190); s.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, t: rand(.3, .7) }); } };
    s.kill = (p) => { if (p.out || s.busy) return; p.out = true; SFX.bad(); s.burst(p.x, p.y, p.col, 22); };
    s.stun = (p, sec) => { if (p.stun > 0 || p.safe > 0) return false; p.stun = sec; p.safe = sec + 1; SFX.bad(); s.burst(p.x, p.y, '#fff', 8); return true; };
    s.add = (p, n) => { if (g.over || s.busy) return; p.pts = Math.max(0, p.pts + n); if (n > 0) SFX.tap(); paint(); if (def.target && p.pts >= def.target) finish(p); };
    s.roundWin = (p) => {
      if (s.busy || g.over) return;
      s.busy = true;
      if (p) { p.wins++; SFX.good(); s.say(p, '★', p.col); paint(); if (p.wins >= def.rounds) return finish(p); }
      g.later(reset, 1300);
    };
    function finish(p) { if (g.over) return; s.busy = true; ctx.finish(p.id, s.P.map((q) => ({ id: q.id, n: def.target || def.timed ? q.pts : q.wins }))); }
    function paint() {
      const sc = bar.querySelector('.score'); sc.innerHTML = ''; sc.classList.add('four');
      s.P.forEach((p) => { const b = el('b', '', def.target || def.timed ? p.pts : p.wins); b.style.background = p.col; sc.append(b); });
      sc.append(el('span', '', def.timed ? '⏱ ' + Math.max(0, Math.ceil(def.timed - s.time)) : '/ ' + (def.target || def.rounds)));
    }
    s.paint = paint;
    function reset() {
      s.busy = false; s.time = 0; s.items = []; s.shots = []; s.fx = [];
      s.P.forEach((p, k) => {
        const [x, y] = spots[p.id];
        Object.assign(p, { x: SW * x, y: SH * y, vx: 0, vy: 0, out: false, stun: 0, safe: 0, cool: 0, dir: y > .5 ? -Math.PI / 2 : Math.PI / 2, think: k * .05, want: null, flip: x > .5 });
        p.in.tap = false; p.in.rel = null;
      });
      if (def.init) def.init(s);
      paint();
    }

    // ---------- الذكاء الاصطناعي ----------
    function think(p, dt) {
      p.think -= dt;
      if (p.think <= 0) {
        p.think = [.42, .22, .09][diff] * rand(.8, 1.2);
        const noise = [W * .14, W * .06, W * .012][diff];
        const goal = def.ai ? def.ai(s, p) : null;
        p.want = goal ? { x: goal.x + rand(-noise, noise), y: goal.y + rand(-noise, noise), act: goal.act, stop: goal.stop, flee: goal.flee } : null;
        if (p.want && p.want.act && Math.random() < [.45, .75, 1][diff]) p.in.tap = true;
      }
      const w = p.want;
      let ax = 0, ay = 0;
      if (w && !w.stop) { const dx = w.x - p.x, dy = w.y - p.y, l = Math.hypot(dx, dy); if (l > 4) { const k = Math.min(1, l / (r * 1.6)); ax = dx / l * k; ay = dy / l * k; } }
      // الابتعاد عن الخطر
      if (def.danger) def.danger(s, p).forEach(([x, y, rr_]) => {
        const dx = p.x - x, dy = p.y - y, l = Math.hypot(dx, dy) || 1, reach = rr_ + r * [1.4, 2.4, 3.4][diff];
        if (l < reach) { const k = (1 - l / reach) * [1.6, 2.6, 3.6][diff]; ax += dx / l * k; ay += dy / l * k; }
      });
      // الالتفاف حول العوائق
      s.walls.forEach((o) => { const nx = clamp(p.x, o.x, o.x + o.w), ny = clamp(p.y, o.y, o.y + o.h), l = Math.hypot(p.x - nx, p.y - ny); if (l < r * 2 && l > 0) { ax += (p.x - nx) / l * .5 - (p.y - ny) / l * .5; ay += (p.y - ny) / l * .5 + (p.x - nx) / l * .5; } });
      const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; }
      const sp = [.72, .9, 1][diff];
      p.in.x = ax * sp; p.in.y = ay * sp; p.in.held = !!(w && w.act);
    }
    s.wallHit = (p, rad) => {
      let hit = false;
      s.walls.forEach((o) => {
        const nx = clamp(p.x, o.x, o.x + o.w), ny = clamp(p.y, o.y, o.y + o.h), dx = p.x - nx, dy = p.y - ny, l = Math.hypot(dx, dy);
        if (l >= rad) return;
        hit = true;
        const ux = l ? dx / l : 0, uy = l ? dy / l : (p.y < o.y + o.h / 2 ? -1 : 1), v = p.vx * ux + p.vy * uy;
        p.x = nx + ux * rad; p.y = ny + uy * rad;
        if (v < 0) { p.vx -= 1.6 * v * ux; p.vy -= 1.6 * v * uy; }
      });
      return hit;
    };
    // الحركة المشتركة لكل الألعاب
    function walk(p, dt) {
      const stunned = p.stun > 0;
      const ix = stunned ? 0 : p.in.x, iy = stunned ? 0 : p.in.y;
      if (Math.hypot(ix, iy) > .15) p.dir = Math.atan2(iy, ix);
      const k = 1 - Math.exp(-(def.grip || 10) * dt), sp = s.speed * (p.boost || 1);
      p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (!def.open) { p.x = clamp(p.x, r, SW - r); p.y = clamp(p.y, r, SH - r); }
      s.wallHit(p, r);
    }
    function collide() {
      const list = s.alive();
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, min = r * 1.9;
        if (l >= min) continue;
        const nx = dx / l, ny = dy / l, over = (min - l) / 2, push = def.bounce || .4;
        a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) { const j_ = -rel * (1 + push) / 2; a.vx -= j_ * nx; a.vy -= j_ * ny; b.vx += j_ * nx; b.vy += j_ * ny; if (def.onTouch) def.onTouch(s, a, b); if (push > 1) SFX.hit(); }
        else if (def.onTouch) def.onTouch(s, a, b);
      }
    }
    function drawPlayer(p, dt) {
      const moving = Math.hypot(p.vx, p.vy) > s.speed * .18 && !g.paused;
      if (Math.abs(p.vx) > 8) p.flip = p.vx < 0;
      c.fillStyle = 'rgba(12,6,32,.28)'; c.beginPath(); c.ellipse(p.x + 3, p.y + r * .55, r, r * .5, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(p.x, p.y + r * .4, r, r * .62, 0, 0, TAU); c.fillStyle = p.col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      ring(c, p.x, p.y + r * .4, 0, '#fff', 1);
      if (p.safe > 0 && p.stun <= 0 && Math.floor(s.t * 10) % 2) c.globalAlpha = .5;
      p.R.draw(c, p.x, p.y + r * .75, r * 3.7, p.flip, moving, dt);
      c.globalAlpha = 1;
      if (p.stun > 0) for (let k = 0; k < 3; k++) star(c, p.x + Math.cos(s.t * 7 + k * 2.1) * r, p.y - r * 2.4 + Math.sin(s.t * 7 + k * 2.1) * r * .3, r * .28, '#ffd23f');
    }

    reset();
    g.loop((dt) => {
      if (dt) {
        s.t += dt;
        if (!s.busy) {
          s.time += dt;
          s.P.forEach((p) => {
            p.stun -= dt; p.safe -= dt; p.cool -= dt;
            if (p.out) return;
            if (p.ai) think(p, dt);
          });
          if (def.pre) def.pre(s, dt);
          s.alive().forEach((p) => { if (def.move) def.move(s, p, dt); else walk(p, dt); });
          if (!def.ghostly) collide();
          if (def.step) def.step(s, dt);
          // حتى لا تطول الجولة بلا نهاية: بعد 30 ثانية تضيق دائرة، ومن خرج منها يخرج
          if (def.survive && s.time > 30) {
            const R = Math.hypot(SW, SH) / 2 * Math.max(0, 1 - (s.time - 30) / 20);
            const out = s.alive().filter((p) => Math.hypot(p.x - SW / 2, p.y - SH / 2) > R).sort((p, q) => Math.hypot(q.x - SW / 2, q.y - SH / 2) - Math.hypot(p.x - SW / 2, p.y - SH / 2));
            if (out.length && s.alive().length > 1) s.kill(out[0]);
          }
          s.P.forEach((p) => { p.in.tap = false; p.in.rel = null; });
          if (def.rounds && def.survive && s.alive().length <= (s.P.length > 1 ? 1 : 0)) s.roundWin(s.alive()[0]);
          if (def.timed) {
            if (Math.floor(s.time) !== s.sec) { s.sec = Math.floor(s.time); paint(); }
            if (s.time >= def.timed) { const best = s.P.slice().sort((a, b) => b.pts - a.pts); if (best.length > 1 && best[0].pts === best[1].pts) def.timed += 5; else finish(best[0]); }
          }
        }
        s.walk = walk;
      }
      c.drawImage(bg, 0, 0, SW, SH);
      if (def.under) def.under(s, c, dt);
      s.walls.forEach((o) => Gfx.block(c, o.x, o.y, o.w, o.h, theme.wall, 8));
      if (def.draw) def.draw(s, c, dt);
      if (!def.cars && def.id !== 'golf') s.alive().slice().sort((a, b) => a.y - b.y).forEach((p) => { if (!def.skin || !def.skin(s, c, p)) drawPlayer(p, dt); });
      if (def.over) def.over(s, c, dt);
      if (def.survive && s.time > 30 && !s.busy) { const R = Math.hypot(SW, SH) / 2 * Math.max(0, 1 - (s.time - 30) / 20); ring(c, SW / 2, SH / 2, R, INK, 11); ring(c, SW / 2, SH / 2, R, '#ff4d5e', 6); }
      s.fx = s.fx.filter((f) => {
        f.t -= dt;
        if (f.str) { text(c, f.str, f.x, f.y - (1 - f.t) * 20, 22, f.col); }
        else { f.x += f.vx * dt; f.y += f.vy * dt; disc(c, f.x, f.y, f.t * 7, f.col, 0); }
        return f.t > 0;
      });
      if (def.timed && def.timed - s.time < 5 && !s.busy) text(c, String(Math.max(0, Math.ceil(def.timed - s.time))), SW / 2, SH * .5, 70, 'rgba(255,255,255,.75)');
    });
    s.walk = walk;
  }

  // ================= الألعاب =================
  const G = [];
  let themeShift = 0;
  const add = (id, name, help, o) => {
    const def = Object.assign({ walls: true }, o);
    def.themes = def.themes || Array.from({ length: 15 }, (_, k) => k);
    const goal = def.target || def.rounds || def.timed;
    G.push({ id, name, help, goal, party: true, themes: def.themes, get scene() { return def.scene; }, set scene(v) { def.scene = v; }, maps: def.scene ? def.scene.names : def.themes.map((t) => Gfx.names[t]), def, start: (g, ctx) => start(g, def, ctx) });
    return G[G.length - 1];
  };
  const N = (ar, fr, en) => [ar, fr, en];
  const put = (s, o, pad) => { for (let k = 0; k < 30; k++) { o.x = rand(pad || s.r * 2, s.W - (pad || s.r * 2)); o.y = rand(s.H * .08, s.H * .92); if (!s.walls.some((w) => o.x > w.x - s.r * 1.5 && o.x < w.x + w.w + s.r * 1.5 && o.y > w.y - s.r * 1.5 && o.y < w.y + w.h + s.r * 1.5)) break; } return o; };
  const others = (s, p) => s.alive().filter((q) => q !== p);
  const touch = (s, p, o, rad) => !p.out && Math.hypot(p.x - o.x, p.y - o.y) < s.r + rad;
  const roam = (s, p) => { if (!p.roam || dist(p, p.roam) < s.r * 2 || Math.random() < .05) p.roam = put(s, {}); return p.roam; };
  const center = (s, p, spread) => ({ x: s.W / 2 + Math.cos(s.t * .7 + p.id * 1.7) * s.W * (spread || .28), y: s.H / 2 + Math.sin(s.t * .9 + p.id * 1.7) * s.H * (spread || .28) });

  // --- لعبة جمع: أشياء تظهر، وأول من يبلغ الهدف يفوز ---
  function collect(id, name, help, o) {
    add(id, name, help, Object.assign({
      target: 10, count: 5,
      init: (s) => { s.items = []; },
      step(s, dt) {
        while (s.items.length < o.count) s.items.push(put(s, { k: rnd(12), bad: o.bad && Math.random() < o.bad, born: s.time, vx: 0, vy: 0 }));
        if (o.update) o.update(s, dt);
        s.items = s.items.filter((it) => {
          const p = s.alive().find((q) => q.stun <= 0 && touch(s, q, it, s.r * .7));
          if (p) { if (it.bad) { s.stun(p, 1.1); s.add(p, -(o.penalty || 2)); s.say(p, '−' + (o.penalty || 2), '#ff8a8a'); } else { s.add(p, 1); s.say(p, '+1', p.col); } return false; }
          return !(o.life && s.time - it.born > o.life);
        });
      },
      draw(s, c) { s.items.forEach((it) => { const y = it.y + Math.sin(s.t * 4 + it.x) * 3; c.fillStyle = 'rgba(12,6,32,.22)'; c.beginPath(); c.ellipse(it.x, it.y + s.r * .7, s.r * .7, s.r * .28, 0, 0, TAU); c.fill(); o.art(s, c, it, y); }); },
      ai(s, p) { return nearest(p, s.items.filter((i) => !i.bad)) || center(s, p); },
      danger: (s) => s.items.filter((i) => i.bad).map((i) => [i.x, i.y, s.r])
    }, o));
  }

  // --- لعبة نجاة: أخطار متحركة، وآخر واقف يأخذ الجولة ---
  function survive(id, name, help, o) {
    add(id, name, help, Object.assign({ survive: true, rounds: 3, ai: (s, p) => center(s, p) }, o));
  }

  // يوزع اللاعبين داخل الحلبة الدائرية في أول الجولة
  const inRing = (s, R) => s.P.forEach((p) => { const a = [3, 7, 1, 5][p.id] * Math.PI / 4; p.x = s.W / 2 + Math.cos(a) * R * .6; p.y = s.H / 2 + Math.sin(a) * R * .6; p.flip = p.x > s.W / 2; });
  // 1. سومو
  survive('sumo', N('سومو', 'Sumo', 'Sumo'), N('ادفع خصومك خارج الحلبة. زر الاندفاع يعطيك دفعة قوية.', 'Pousse les autres hors du ring. Le bouton fait charger.', 'Push others out of the ring. The button dashes.'), {
    act: N('اندفع', 'FONCE', 'DASH'), walls: false, bounce: 1.5, grip: 4, speed: .5, open: true,
    init(s) { s.R = Math.min(s.W * .46, s.H * .38); inRing(s, s.R); },
    step(s) {
      if (s.m % 3 === 1) s.R = Math.min(s.W * .46, s.H * .38) * Math.max(.55, 1 - Math.max(0, s.time - 5) * .025);
      s.alive().forEach((p) => {
        if (p.in.tap && p.cool <= 0) { p.cool = 1.3; p.vx += Math.cos(p.dir) * s.W * 1.3; p.vy += Math.sin(p.dir) * s.W * 1.3; SFX.go(); s.burst(p.x, p.y, '#fff', 6); }
        if (s.m % 3 === 2) { const q = { x: s.W / 2, y: s.H / 2 }; if (dist(p, q) < s.r * 2) { const a = Math.atan2(p.y - q.y, p.x - q.x); p.vx = Math.cos(a) * s.W; p.vy = Math.sin(a) * s.W; SFX.hit(); } }
        if (Math.hypot(p.x - s.W / 2, p.y - s.H / 2) > s.R) s.kill(p);
      });
    },
    under(s, c) {
      const x = s.W / 2, y = s.H / 2, A = s.theme;
      disc(c, x, y + 12, s.R + 14, Gfx.shade(A.accent, -.45), 4); disc(c, x, y, s.R + 14, A.accent, 4); disc(c, x, y, s.R, Gfx.shade(A.g, .45), 4);
      ring(c, x, y, s.R * .45, 'rgba(27,18,51,.25)', 6);
      if (s.m % 3 === 2) Gfx.post(c, x, y, s.r, A);
    },
    ai(s, p) {
      const o = nearest(p, others(s, p)); if (!o) return null;
      const out = Math.hypot(p.x - s.W / 2, p.y - s.H / 2) / s.R;
      if (out > [.85, .72, .66][s.lvl]) return { x: s.W / 2, y: s.H / 2 };
      return { x: o.x, y: o.y, act: dist(p, o) < s.r * 5 && s.lvl > 0 };
    }
  });

  // 2. كرة القدم

  // 3. الدبابات
  survive('tanks', N('الدبابات', 'Chars', 'Tanks'), N('حرّك دبابتك وأطلق النار. القذيفة ترتد مرة واحدة.', 'Conduis et tire. L’obus rebondit une fois.', 'Drive and fire. Shells bounce once.'), {
    act: N('أطلق', 'FEU', 'FIRE'), cars: true, speed: .34,
    step(s, dt) {
      s.alive().forEach((p) => { if (p.in.tap && p.cool <= 0) { p.cool = .8; SFX.go(); s.shots.push({ x: p.x + Math.cos(p.dir) * s.r * 2, y: p.y + Math.sin(p.dir) * s.r * 2, vx: Math.cos(p.dir) * s.W, vy: Math.sin(p.dir) * s.W, life: 1.5, by: p, b: 1 }); } });
      s.shots = s.shots.filter((q) => {
        q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
        const wall = s.walls.find((o) => q.x > o.x && q.x < o.x + o.w && q.y > o.y && q.y < o.y + o.h);
        const bx = q.x < 4 || q.x > s.W - 4, by = q.y < 4 || q.y > s.H - 4;
        if (wall || bx || by) { if (q.b-- <= 0) { s.burst(q.x, q.y, '#ffd23f', 6); return false; } const side = wall ? Math.min(q.x - wall.x, wall.x + wall.w - q.x) < Math.min(q.y - wall.y, wall.y + wall.h - q.y) : bx; if (side) q.vx *= -1; else q.vy *= -1; q.x += q.vx * dt; q.y += q.vy * dt; SFX.hit(); }
        const hit = s.alive().find((p) => (p !== q.by || q.b < 1) && dist(p, q) < s.r * 1.2);
        if (hit) { s.kill(hit); return false; }
        return q.life > 0;
      });
    },
    draw(s, c) {
      s.alive().forEach((p) => {
        const r = s.r;
        c.save(); c.translate(p.x, p.y); c.rotate(p.dir);
        [-r * 1.25, r * .65].forEach((y) => { rr(c, -r * 1.35, y, r * 2.7, r * .6, 6, '#3b3157'); c.fillStyle = '#7b6fa3'; for (let k = 0; k < 5; k++) c.fillRect(-r * 1.15 + k * r * .54, y + 3, 4, r * .6 - 6); });
        rr(c, -r * 1.1, -r * .8, r * 2.2, r * 1.6, 10, p.col); rr(c, r * .5, -r * .2, r * 1.4, r * .4, 4, Gfx.shade(p.col, -.3)); rr(c, r * 1.75, -r * .3, r * .3, r * .6, 3, '#3b3157');
        c.restore();
        disc(c, p.x, p.y, r * .8, '#fffaf2'); c.save(); c.beginPath(); c.arc(p.x, p.y, r * .76, 0, TAU); c.clip(); p.R.draw(c, p.x, p.y + r * 1.9, r * 3.2, false, false, 0); c.restore();
      });
      s.shots.forEach((q) => { disc(c, q.x - q.vx * .02, q.y - q.vy * .02, 4, 'rgba(255,154,61,.7)', 0); disc(c, q.x, q.y, 6, '#ffd23f', 2.5); });
    },
    ai(s, p) {
      const o = nearest(p, others(s, p)); if (!o) return null;
      const aim = Math.abs(Math.atan2(Math.sin(Math.atan2(o.y - p.y, o.x - p.x) - p.dir), Math.cos(Math.atan2(o.y - p.y, o.x - p.x) - p.dir)));
      return dist(p, o) > s.W * .4 ? { x: o.x, y: o.y, act: aim < .25 } : { x: o.x, y: o.y, act: aim < .35 };
    },
    danger: (s, p) => s.shots.filter((q) => q.by !== p).map((q) => [q.x + q.vx * .15, q.y + q.vy * .15, s.r])
  });

  // 7. الثعبان و 8. الطائرات: خيوط تقتل من يلمسها
  function trails(id, name, help, o) {
    survive(id, name, help, Object.assign({
      ghostly: true, walls: true,
      init: (s) => s.P.forEach((p) => { p.tail = []; }),
      move(s, p, dt) {
        if (Math.hypot(p.in.x, p.in.y) > .2) { let t = Math.atan2(p.in.y, p.in.x) - p.dir; t = Math.atan2(Math.sin(t), Math.cos(t)); p.dir += clamp(t, -dt * o.turn, dt * o.turn); }
        p.vx = Math.cos(p.dir) * s.W * o.v; p.vy = Math.sin(p.dir) * s.W * o.v; p.x += p.vx * dt; p.y += p.vy * dt;
        const last = p.tail[p.tail.length - 1];
        if (!last || dist(last, p) > s.r * .7) p.tail.push({ x: p.x, y: p.y, t: s.time });
        while (p.tail.length && s.time - p.tail[0].t > o.life + s.time * o.grow) p.tail.shift();
        const out = p.x < s.r || p.x > s.W - s.r || p.y < s.r || p.y > s.H - s.r || s.walls.some((w) => p.x > w.x && p.x < w.x + w.w && p.y > w.y && p.y < w.y + w.h);
        const bit = s.time > .6 && s.P.some((q) => (q.tail || []).some((n) => (q !== p || s.time - n.t > .5) && dist(n, p) < s.r * .85));
        if (out || bit) s.kill(p);
      },
      under(s, c) {
        s.P.forEach((p) => {
          if (!p.tail || !p.tail.length) return;
          const path = () => { c.beginPath(); p.tail.forEach((n, k) => (k ? c.lineTo(n.x, n.y) : c.moveTo(n.x, n.y))); c.lineTo(p.x, p.y); };
          c.lineCap = c.lineJoin = 'round'; path(); c.lineWidth = s.r * 1.3; c.strokeStyle = INK; c.stroke(); path(); c.lineWidth = s.r * .9; c.strokeStyle = p.col; c.stroke();
        });
      },
      ai(s, p) {
        const bad = (x, y) => x < s.r * 2 || x > s.W - s.r * 2 || y < s.r * 2 || y > s.H - s.r * 2 || s.walls.some((w) => x > w.x - s.r && x < w.x + w.w + s.r && y > w.y - s.r && y < w.y + w.h + s.r) || s.P.some((q) => (q.tail || []).some((n) => (q !== p || s.time - n.t > .5) && Math.hypot(n.x - x, n.y - y) < s.r * 1.4));
        const reach = s.W * o.v * [.35, .55, .8][s.lvl];
        let best = null, score = -1;
        [0, -.5, .5, -1.1, 1.1, -1.8, 1.8].forEach((a, k) => {
          let n = 0; const dir = p.dir + a;
          for (let j = 1; j <= 6; j++) { if (bad(p.x + Math.cos(dir) * reach * j / 6, p.y + Math.sin(dir) * reach * j / 6)) break; n++; }
          const v = n + (6 - k) * .05;
          if (v > score) { score = v; best = dir; }
        });
        return { x: p.x + Math.cos(best) * 80, y: p.y + Math.sin(best) * 80 };
      }
    }, o));
  }
  trails('snake', N('الثعبان', 'Serpent', 'Snake'), N('لا تلمس أي خيط ولا الحواف.', 'Ne touche aucune traînée ni les bords.', 'Don’t touch any trail or the edges.'), { v: .3, turn: 4.2, life: 3, grow: .25, r: .032 });

  // 9. كرة السلة
  add('basket', N('كرة السلة', 'Basket', 'Basketball'), N('خذ الكرة واقترب من السلة ثم ارمِ. القريب أضمن.', 'Prends la balle, approche et tire.', 'Grab the ball, get close and shoot.'), {
    target: 5, act: N('ارمِ', 'TIRE', 'SHOOT'),
    init(s) { s.ball = { x: s.W / 2, y: s.H * .65, owner: null, fly: null }; },
    hoop: (s) => ({ x: s.W / 2 + Math.sin(s.t * (.5 + (s.m % 4) * .3)) * s.W * (s.m % 2 ? .3 : .08), y: s.H * .5 }),
    step(s, dt) {
      const b = s.ball, h = this.hoop(s);
      if (b.fly) {
        const f = b.fly; f.t += dt / .7;
        b.x = f.x + (f.tx - f.x) * f.t; b.y = f.y + (f.ty - f.y) * f.t;
        if (f.t >= 1) {
          b.fly = null;
          if (f.ok) { s.say(h, '+1', f.by.col); s.add(f.by, 1); SFX.good(); put(s, b); } else { SFX.bad(); b.x += rand(-60, 60); b.y += rand(-60, 60); b.x = clamp(b.x, 20, s.W - 20); b.y = clamp(b.y, 20, s.H - 20); }
        }
      } else if (b.owner) {
        const p = b.owner; b.x = p.x + Math.cos(p.dir) * s.r * 1.4; b.y = p.y + Math.sin(p.dir) * s.r * 1.4;
        const thief = others(s, p).find((q) => dist(q, p) < s.r * 2.1 && p.safe <= 0);
        if (thief) { b.owner = thief; thief.safe = .8; SFX.hit(); }
        else if (p.in.tap) { const d = dist(p, h), ok = Math.random() < clamp(1.15 - d / (s.H * .5), .08, .95); b.fly = { x: b.x, y: b.y, tx: h.x + (ok ? 0 : rand(-40, 40)), ty: h.y + (ok ? 0 : rand(-30, 30)), t: 0, ok, by: p }; b.owner = null; SFX.hit(); }
      } else { const p = s.alive().find((q) => touch(s, q, b, s.r)); if (p) { b.owner = p; p.safe = .5; } }
    },
    under(s, c) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.strokeRect(8, 8, s.W - 16, s.H - 16); ring(c, s.W / 2, s.H / 2, s.W * .3, 'rgba(255,255,255,.8)'); const h = this.hoop(s); disc(c, h.x, h.y, s.r * 2.1, '#ff7a1a', 4); disc(c, h.x, h.y, s.r * 1.6, '#fff8ea', 3); c.strokeStyle = 'rgba(27,18,51,.3)'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(h.x + k * s.r * .55, h.y - s.r * 1.4); c.lineTo(h.x + k * s.r * .55, h.y + s.r * 1.4); c.moveTo(h.x - s.r * 1.4, h.y + k * s.r * .55); c.lineTo(h.x + s.r * 1.4, h.y + k * s.r * .55); c.stroke(); } },
    over(s, c) { const b = s.ball, k = b.fly ? 1 + Math.sin(b.fly.t * Math.PI) * .8 : 1; disc(c, b.x, b.y, s.r * .8 * k, '#ff8a2a'); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - s.r * .8 * k, b.y); c.lineTo(b.x + s.r * .8 * k, b.y); c.moveTo(b.x, b.y - s.r * .8 * k); c.lineTo(b.x, b.y + s.r * .8 * k); c.stroke(); },
    ai(s, p) { const b = s.ball, h = this.hoop(s); if (b.owner === p) return { x: h.x, y: h.y, act: dist(p, h) < s.H * [.34, .24, .18][s.lvl] }; return b.owner ? b.owner : b; }
  });

  // 10. هجوم الشبح
  const chasers = (s, list, dt, v) => list.forEach((e) => {
    const o = nearest(e, s.alive()); if (!o) return;
    const dx = o.x - e.x, dy = o.y - e.y, l = Math.hypot(dx, dy) || 1, sp = v * (1 + s.time * .035);
    e.vx += (dx / l * sp - e.vx) * Math.min(1, dt * (e.turn || 1.6)); e.vy += (dy / l * sp - e.vy) * Math.min(1, dt * (e.turn || 1.6));
    e.x += e.vx * dt; e.y += e.vy * dt;
  });
  // 11. الديناصور
  survive('dino', N('الديناصور', 'Le dinosaure', 'The dinosaur'), N('الديناصور يندفع فجأة. ابتعد عن طريقه.', 'Le dinosaure charge. Écarte-toi.', 'The dinosaur charges. Get out of the way.'), {
    walls: false,
    init(s) { s.d = { x: s.W / 2, y: s.H / 2, vx: 0, vy: 0, wait: 1.5, run: 0 }; },
    step(s, dt) {
      const e = s.d;
      if (e.run > 0) { e.run -= dt; e.x = clamp(e.x + e.vx * dt, s.r * 3, s.W - s.r * 3); e.y = clamp(e.y + e.vy * dt, s.r * 3, s.H - s.r * 3); if (e.run <= 0) e.wait = Math.max(.35, 1.1 - s.time * .04); }
      else { e.wait -= dt; const o = nearest(e, s.alive()); if (o) { e.face = o.x - e.x; if (e.wait <= 0) { const l = dist(e, o) || 1, v = s.W * (1 + s.time * .03); e.vx = (o.x - e.x) / l * v; e.vy = (o.y - e.y) / l * v; e.run = .75; SFX.go(); } } }
      if (s.time > 1) s.alive().forEach((p) => { if (touch(s, p, e, s.r * 1.8)) s.kill(p); });
    },
    over(s, c) { const e = s.d; if (e.run <= 0 && e.wait < .4) text(c, '!', e.x, e.y - s.r * 5, 40, '#ff4d5e'); ART.dino(c, e.x, e.y, s.r * 2.2, e.face || e.vx, e.run > 0 ? s.t : 0); },
    danger: (s) => [[s.d.x, s.d.y, s.r * 3.4], [s.d.x + s.d.vx * .3, s.d.y + s.d.vy * .3, s.r * 2.6]]
  });
  // 12. مطاردة الشرطة
  // 13. الزومبي
  // 14. صيد الدجاج
  // 15. العملات
  collect('coins', N('خطف العملات', 'Les pièces', 'Coin grab'), N('اجمع 15 عملة. الاصطدام بالخصم يُسقط عملته.', 'Ramasse 15 pièces. Percute les autres.', 'Grab 15 coins. Bump rivals to make them drop one.'), {
    target: 15, count: 6, bounce: 1.4,
    onTouch(s, a, b) { const fast = Math.hypot(a.vx, a.vy) > Math.hypot(b.vx, b.vy) ? [a, b] : [b, a], v = fast[1]; if (v.safe <= 0 && v.pts > 0) { v.safe = 1; s.add(v, -1); s.items.push(put(s, { k: 0, born: s.time, vx: 0, vy: 0 })); } },
    art: (s, c, it, y) => ART.coin(c, it.x, y, s.r * .75)
  });
  // 16. الحلوى
  // 17. البيتزا
  // 18. سرقة البنك
  // 19. موجة الصدمة
  survive('shock', N('موجة الصدمة', 'Onde de choc', 'Shockwave'), N('مرّ من فتحة الموجة قبل أن تلمسك.', 'Passe par l’ouverture de l’onde.', 'Slip through the gap in each wave.'), {
    walls: false,
    init(s) { s.waves = []; s.next = 1; },
    step(s, dt) {
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(1.1, 2.2 - s.time * .04); s.waves.push({ R: s.r, a: rand(0, TAU), g: Math.max(.55, 1.15 - s.time * .02) }); SFX.go(); }
      s.waves.forEach((w) => { w.R += s.W * (.28 + s.time * .006) * dt; s.alive().forEach((p) => { const d = Math.hypot(p.x - s.W / 2, p.y - s.H / 2), a = Math.atan2(p.y - s.H / 2, p.x - s.W / 2); if (Math.abs(d - w.R) < s.r * .8 && Math.abs(Math.atan2(Math.sin(a - w.a), Math.cos(a - w.a))) > w.g) s.kill(p); }); });
      s.waves = s.waves.filter((w) => w.R < s.H);
    },
    draw(s, c) { s.waves.forEach((w) => { [[14, INK], [8, s.theme.accent]].forEach(([lw, col]) => { c.beginPath(); c.arc(s.W / 2, s.H / 2, w.R, w.a + w.g, w.a - w.g + TAU); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }); }); Gfx.post(c, s.W / 2, s.H / 2, s.r, s.theme); },
    ai(s, p) { const d = Math.hypot(p.x - s.W / 2, p.y - s.H / 2), w = s.waves.filter((v) => v.R < d + s.r).sort((a, b) => b.R - a.R)[0]; if (!w) return { x: s.W / 2 + Math.cos(p.id * 1.6) * s.W * .25, y: s.H / 2 + Math.sin(p.id * 1.6) * s.W * .25 }; const R = clamp(d, s.r * 4, s.W * .42); return { x: s.W / 2 + Math.cos(w.a) * R, y: s.H / 2 + Math.sin(w.a) * R }; }
  });
  // 20. الصخور الساقطة، 21. القنابل الفضائية (مناطق تحذير ثم سقوط)
  // 22. الفطر
  // 23. التسوق
  // 24. الميكروفون
  // 25. القنبلة المتنقلة
  survive('dynamite', N('الديناميت', 'La dynamite', 'Dynamite'), N('من معه القنبلة يلمس غيره ليتخلص منها قبل الانفجار.', 'Passe la dynamite avant l’explosion.', 'Tag someone to pass the bomb before it blows.'), {
    init(s) { s.has = s.P[rnd(s.P.length)]; s.fuse = rand(8, 12); },
    step(s, dt) {
      let h = s.has; if (h.out) { h = s.alive()[rnd(s.alive().length)]; s.has = h; s.fuse = rand(7, 10); if (!h) return; }
      h.boost = 1.12; others(s, h).forEach((q) => { q.boost = 1; });
      const t = others(s, h).find((q) => dist(q, h) < s.r * 2.1 && h.safe <= 0);
      if (t) { s.has = t; t.safe = .7; t.stun = .25; SFX.hit(); }
      s.fuse -= dt; if (s.fuse <= 0) { s.burst(s.has.x, s.has.y, '#ff9a3d', 50); s.kill(s.has); }
    },
    over(s, c) { const h = s.has; if (!h || h.out) return; ART.bomb(c, h.x, h.y - s.r * 3.4, s.r * (1 + (s.fuse < 3 ? Math.abs(Math.sin(s.t * 12)) * .3 : 0))); text(c, String(Math.ceil(s.fuse)), h.x, h.y - s.r * 3.4, 16); },
    ai(s, p) { return s.has === p ? nearest(p, others(s, p)) : center(s, p, .36); },
    danger: (s, p) => (s.has && s.has !== p ? [[s.has.x, s.has.y, s.r * 3]] : [])
  });
  // 26. الصواريخ
  survive('missiles', N('حرب الصواريخ', 'Les missiles', 'Missile battle'), N('الصواريخ تتبعك. اجعلها تصطدم بالعوائق أو بخصمك.', 'Les missiles te suivent. Fais-les percuter.', 'Missiles home in. Lead them into walls or rivals.'), {
    init(s) { s.ms = []; s.next = 1.2; },
    step(s, dt) {
      s.next -= dt; if (s.next <= 0 && s.alive().length) { s.next = Math.max(.8, 2 - s.time * .05); const o = s.alive()[rnd(s.alive().length)], x = rnd(2) ? 0 : s.W, y = rand(0, s.H), l = Math.hypot(o.x - x, o.y - y) || 1; s.ms.push({ x, y, vx: (o.x - x) / l * s.W * .4, vy: (o.y - y) / l * s.W * .4, to: o, life: 4 }); SFX.go(); }
      s.ms = s.ms.filter((q) => {
        q.life -= dt; const o = q.to.out ? nearest(q, s.alive()) : q.to; if (!o) return false;
        let a = Math.atan2(q.vy, q.vx), t = Math.atan2(o.y - q.y, o.x - q.x) - a; t = Math.atan2(Math.sin(t), Math.cos(t)); a += clamp(t, -dt * 1.8, dt * 1.8);
        const v = s.W * (.46 + s.time * .006); q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v; q.x += q.vx * dt; q.y += q.vy * dt;
        const p = s.alive().find((z) => dist(z, q) < s.r * 1.1);
        if (p || q.life <= 0 || s.walls.some((w) => q.x > w.x && q.x < w.x + w.w && q.y > w.y && q.y < w.y + w.h)) { if (p) s.kill(p); s.burst(q.x, q.y, '#ffd23f', 14); SFX.hit(); return false; }
        return true;
      });
    },
    over(s, c) { s.ms.forEach((q) => { c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.vy, q.vx)); Gfx.car(c, 11, s.r * 2.4, s.r * 1.4, '#c9cfe0'); c.restore(); }); },
    danger: (s) => s.ms.map((q) => [q.x + q.vx * .2, q.y + q.vy * .2, s.r * 1.6])
  });
  // 27. الصحن الطائر: شفرات دوارة
  // 28. المناشير (محارب النينجا)
  survive('ninja', N('النينجا والمناشير', 'Ninja et scies', 'Ninja saws'), N('المناشير تعبر الساحة. اقفز بزر القفز فوقها.', 'Les scies traversent. Saute avec le bouton.', 'Saws cross the arena. Jump over them.'), {
    act: N('اقفز', 'SAUTE', 'JUMP'), walls: false, ghostly: true,
    init(s) { s.saws = []; s.next = 1; },
    step(s, dt) {
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.4, 1.2 - s.time * .03); const h = rnd(2), d = rnd(2) ? 1 : -1; s.saws.push({ x: h ? (d > 0 ? -20 : s.W + 20) : rand(s.r, s.W - s.r), y: h ? rand(s.r, s.H - s.r) : (d > 0 ? -20 : s.H + 20), vx: h ? d * s.W * .45 : 0, vy: h ? 0 : d * s.W * .45 }); }
      s.saws = s.saws.filter((q) => { q.x += q.vx * dt; q.y += q.vy * dt; return q.x > -40 && q.x < s.W + 40 && q.y > -40 && q.y < s.H + 40; });
      s.alive().forEach((p) => { p.air = (p.air || 0) - dt; if (p.in.tap && p.air < -.25) { p.air = .55; SFX.go(); } p.safe = p.air > 0 ? .05 : 0; if (p.air <= 0 && s.saws.some((q) => touch(s, p, q, s.r * .7))) s.kill(p); });
    },
    under(s, c) { s.alive().forEach((p) => { if (p.air > 0) ring(c, p.x, p.y + s.r * .4, s.r * (1.3 + Math.sin(p.air / .55 * Math.PI) * .8), '#fff', 3); }); },
    over(s, c) { s.saws.forEach((q) => ART.saw(c, q.x, q.y, s.r * 1.3, s.t * 12)); },
    ai(s, p) { const near = s.saws.some((q) => Math.hypot(q.x + q.vx * .18 - p.x, q.y + q.vy * .18 - p.y) < s.r * 2.2); return Object.assign(center(s, p), { act: near }); },
    danger: (s) => s.saws.map((q) => [q.x + q.vx * .3, q.y + q.vy * .3, s.r])
  });
  // 29. المطرقة الدوارة (المصارعون)
  survive('gladiators', N('المصارعون', 'Gladiateurs', 'Gladiators'), N('اضرب لتدور كرتك الشائكة وأطح خصومك من المنصة.', 'Frappe avec ta masse et fais tomber les autres.', 'Swing your mace and knock rivals off.'), {
    act: N('اضرب', 'FRAPPE', 'SWING'), walls: false, open: true, grip: 6,
    init(s) { s.P.forEach((p) => { p.swing = 0; }); },
    box: (s) => ({ x: s.W * .06, y: s.H * .1, w: s.W * .88, h: s.H * .8 }),
    mace: (s, p) => { const a = p.dir + (p.swing > 0 ? (1 - p.swing / .45) * TAU : .9); const d = s.r * (p.swing > 0 ? 3.4 : 2); return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; },
    step(s, dt) {
      const B = this.box(s);
      s.alive().forEach((p) => {
        p.swing -= dt; if (p.in.tap && p.cool <= 0) { p.cool = .9; p.swing = .45; SFX.go(); }
        if (p.swing > 0) { const m = this.mace(s, p); others(s, p).forEach((q) => { if (q.safe <= 0 && touch(s, q, m, s.r * .9)) { const l = dist(p, q) || 1; q.vx = (q.x - p.x) / l * s.W * 1.8; q.vy = (q.y - p.y) / l * s.W * 1.8; q.safe = .5; q.stun = .35; SFX.hit(); } }); }
        if (p.x < B.x || p.x > B.x + B.w || p.y < B.y || p.y > B.y + B.h) s.kill(p);
      });
    },
    under(s, c) { const B = this.box(s); c.fillStyle = 'rgba(12,6,32,.5)'; c.fillRect(0, 0, s.W, s.H); rr(c, B.x, B.y + 12, B.w, B.h, 22, Gfx.shade(s.theme.accent, -.45), 4); rr(c, B.x, B.y, B.w, B.h, 22, Gfx.shade(s.theme.g, .25), 4); },
    over(s, c) { s.alive().forEach((p) => { const m = this.mace(s, p); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(m.x, m.y); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); star(c, m.x, m.y, s.r * .9, '#c9cfe0', s.t * 3); disc(c, m.x, m.y, s.r * .45, '#8f8aa6', 2); }); },
    ai(s, p) { const o = nearest(p, others(s, p)), B = this.box(s); if (!o) return null; if (p.x < B.x + 40 || p.x > B.x + B.w - 40 || p.y < B.y + 40 || p.y > B.y + B.h - 40) return { x: s.W / 2, y: s.H / 2 }; return { x: o.x, y: o.y, act: dist(p, o) < s.r * 4 }; }
  });
  // 30. ادفع الجميع: ذراع دوارة على منصة

  // --- ألعاب البلاطات ---
  const grid = (s, nx, ny) => { const w = s.W / nx, h = s.H / ny; return { nx, ny, w, h, at: (p) => clamp(Math.floor(p.y / h), 0, ny - 1) * nx + clamp(Math.floor(p.x / w), 0, nx - 1), mid: (k) => ({ x: (k % nx + .5) * w, y: (Math.floor(k / nx) + .5) * h }) }; };
  const tile = (c, G_, k, fill) => { const x = (k % G_.nx) * G_.w, y = Math.floor(k / G_.nx) * G_.h; rr(c, x + 3, y + 3, G_.w - 6, G_.h - 6, 12, fill, 3); };
  const TC = ['#ff4d5e', '#2f9bff', '#2fc765', '#ffd23f', '#b58cff'];
  // 31. ألوان الأرض
  survive('colors', N('اللون الصحيح', 'La bonne couleur', 'Colour switch'), N('قف على اللون المطلوب قبل اختفاء البقية.', 'Va sur la couleur demandée.', 'Stand on the called colour before the rest vanish.'), {
    walls: false,
    init(s) { s.G = grid(s, 4, 6); s.round = 0; this.next(s); },
    next(s) { s.tiles = Array.from({ length: 24 }, () => rnd(4)); s.want = s.tiles[rnd(24)]; s.round++; s.clock = Math.max(1.6, 3.6 - s.round * .22); s.gone = 0; },
    step(s, dt) { if (s.gone > 0) { s.gone -= dt; if (s.gone <= 0) this.next(s); return; } s.clock -= dt; if (s.clock <= 0) { s.gone = .9; s.alive().forEach((p) => { if (s.tiles[s.G.at(p)] !== s.want) s.kill(p); }); } },
    under(s, c) { c.fillStyle = 'rgba(12,6,32,.5)'; c.fillRect(0, 0, s.W, s.H); s.tiles.forEach((v, k) => { if (s.gone <= 0 || v === s.want) tile(c, s.G, k, TC[v]); }); },
    over(s, c) { if (s.gone <= 0) { disc(c, s.W / 2, s.H / 2, 34, TC[s.want], 5); text(c, String(Math.ceil(s.clock)), s.W / 2, s.H / 2, 30); } },
    ai(s, p) { const list = s.tiles.map((v, k) => (v === s.want ? s.G.mid(k) : null)).filter(Boolean); return nearest(p, list); }
  });
  // 32. البلاطات المختفية
  survive('blocks', N('البلاطات الهشة', 'Dalles fragiles', 'Fragile tiles'), N('كل بلاطة تمشي عليها تسقط بعد لحظة.', 'Chaque dalle touchée tombe.', 'Every tile you step on falls.'), {
    walls: false, ghostly: true,
    init(s) { s.G = grid(s, 6, 9); s.st = Array(54).fill(-1); },
    step(s, dt) { s.st = s.st.map((v) => (v > 0 ? Math.max(0, v - dt) : v)); if (s.time < 1) return; s.alive().forEach((p) => { const k = s.G.at(p); if (s.st[k] === 0) s.kill(p); else if (s.st[k] < 0) s.st[k] = Math.max(.35, .8 - s.time * .02); }); },
    under(s, c) { c.fillStyle = 'rgba(12,6,32,.65)'; c.fillRect(0, 0, s.W, s.H); s.st.forEach((v, k) => { if (v !== 0) tile(c, s.G, k, v < 0 ? Gfx.shade(s.theme.g, .25) : v < .3 ? '#ff6b6b' : '#ffd23f'); }); },
    ai(s, p) { const list = []; for (let k = 0; k < 54; k++) { if (s.st[k] >= 0) continue; const m = s.G.mid(k); if (dist(p, m) < s.G.w * 2.4) list.push(m); } return nearest(p, list) || center(s, p); }
  });
  // 33. ثلاثة في ثلاثة (الفشل الملحمي)
  // 34. تلوين الأرض
  add('paint', N('معركة الطلاء', 'Bataille de peinture', 'Paint battle'), N('لوّن أكبر مساحة خلال 30 ثانية.', 'Peins le plus de cases en 30 s.', 'Paint the most tiles in 30 seconds.'), {
    timed: 30, act: N('رشّ', 'JET', 'SPLASH'),
    init(s) { s.G = grid(s, 9, 13); s.own = Array(117).fill(null); },
    step(s) {
      s.alive().forEach((p) => { s.own[s.G.at(p)] = p; if (p.in.tap && p.cool <= 0) { p.cool = 4; SFX.go(); s.burst(p.x, p.y, p.col, 30); for (let k = 0; k < 117; k++) if (dist(p, s.G.mid(k)) < s.G.w * 2) s.own[k] = p; } });
      let changed = false; s.P.forEach((p) => { const n = s.own.filter((o) => o === p).length; if (n !== p.pts) { p.pts = n; changed = true; } }); if (changed) s.paint();
    },
    under(s, c) { s.own.forEach((p, k) => { if (p) { c.globalAlpha = .82; const x = (k % 9) * s.G.w, y = Math.floor(k / 9) * s.G.h; c.fillStyle = p.col; c.fillRect(x + 1, y + 1, s.G.w - 2, s.G.h - 2); c.globalAlpha = 1; } }); },
    ai(s, p) { if (!p.goal || s.own[s.G.at(p.goal)] === p || Math.random() < .1) { const list = []; for (let k = 0; k < 117; k++) if (s.own[k] !== p) list.push(s.G.mid(k)); p.goal = list.sort((a, b) => dist(p, a) - dist(p, b))[rnd(Math.min(8, list.length))]; } return p.goal && Object.assign({ act: p.cool <= 0 }, p.goal); }
  });
  // 35. حدود الألوان (الحلقات)
  // 36. كرات الثلج
  add('snow', N('حرب الثلج', 'Bataille de neige', 'Snow brawl'), N('امشِ لتكبر كرتك، ثم ارمها. الإصابة نقطة.', 'Marche pour grossir ta boule, puis lance.', 'Walk to grow your snowball, then throw it.'), {
    target: 5, act: N('ارمِ', 'LANCE', 'THROW'), themes: Array.from({ length: 15 }, (_, k) => [2, 2, 0, 14, 9][k % 5]),
    init(s) { s.P.forEach((p) => { p.ball = 0; }); },
    step(s, dt) {
      s.alive().forEach((p) => {
        p.ball = Math.min(1, p.ball + Math.hypot(p.vx, p.vy) * dt / (s.W * .9));
        if (p.in.tap && p.ball > .25 && p.stun <= 0) { s.shots.push({ x: p.x, y: p.y, vx: Math.cos(p.dir) * s.W * 1.05, vy: Math.sin(p.dir) * s.W * 1.05, r: s.r * (.4 + p.ball * .8), by: p }); p.ball = 0; SFX.go(); }
      });
      s.shots = s.shots.filter((q) => {
        q.x += q.vx * dt; q.y += q.vy * dt;
        const p = s.alive().find((z) => z !== q.by && z.safe <= 0 && dist(z, q) < s.r + q.r);
        if (p) { s.stun(p, .9); s.add(q.by, 1); s.say(p, '❄', '#bfe8ff'); return false; }
        if (s.walls.some((w) => q.x > w.x && q.x < w.x + w.w && q.y > w.y && q.y < w.y + w.h)) { s.burst(q.x, q.y, '#fff', 8); return false; }
        return q.x > -20 && q.x < s.W + 20 && q.y > -20 && q.y < s.H + 20;
      });
    },
    over(s, c) { s.alive().forEach((p) => { if (p.ball > .1) disc(c, p.x + Math.cos(p.dir) * s.r * 1.6, p.y + Math.sin(p.dir) * s.r * 1.6, s.r * (.25 + p.ball * .75), '#fff'); }); s.shots.forEach((q) => disc(c, q.x, q.y, q.r, '#fff')); },
    ai(s, p) { const o = nearest(p, others(s, p)); if (!o) return null; if (p.ball < .35) return roam(s, p); const a = Math.atan2(o.y - p.y, o.x - p.x) - p.dir; return { x: o.x, y: o.y, act: Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3 && dist(p, o) < s.W * .7 }; },
    danger: (s, p) => s.shots.filter((q) => q.by !== p).map((q) => [q.x + q.vx * .15, q.y + q.vy * .15, q.r])
  });
  // 37. رمي الفطائر
  // 38. جزيرة القراصنة
  survive('pirates', N('جزيرة القراصنة', 'L’île pirate', 'Pirate island'), N('المدافع الدوارة تقصف الجزيرة. انجُ.', 'Les canons tournants tirent. Survis.', 'Rotating cannons shell the island. Survive.'), {
    themes: Array.from({ length: 15 }, (_, k) => [3, 5, 1, 7, 12][k % 5]),
    guns: (s) => [[0, .25], [1, .5], [0, .75], [.5, 0], [.5, 1]].slice(0, 3 + (s.m % 3)).map(([x, y], k) => ({ x: s.W * x, y: s.H * y, a: Math.atan2(s.H / 2 - s.H * y, s.W / 2 - s.W * x) + Math.sin(s.time * .9 + k * 2) * .7 })),
    init(s) { s.next = 1.2; s.k = 0; },
    step(s, dt) {
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.3, .9 - s.time * .02); const list = this.guns(s), q = list[s.k++ % list.length]; s.shots.push({ x: q.x, y: q.y, vx: Math.cos(q.a) * s.W * .6, vy: Math.sin(q.a) * s.W * .6, t: 0 }); SFX.hit(); }
      s.shots = s.shots.filter((q) => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const p = s.alive().find((z) => dist(z, q) < s.r * 1.5); if (p) { s.kill(p); return false; } if (s.walls.some((w) => q.x > w.x && q.x < w.x + w.w && q.y > w.y && q.y < w.y + w.h)) return false; return q.t < 4; });
    },
    draw(s, c) { this.guns(s).forEach((q) => { c.save(); c.translate(q.x, q.y); c.rotate(q.a); rr(c, 0, -s.r * .6, s.r * 2.6, s.r * 1.2, 6, '#453a66'); c.restore(); disc(c, q.x, q.y, s.r * 1.3, '#8a5a3b'); }); s.shots.forEach((q) => disc(c, q.x, q.y, s.r * .7, '#2b2340', 2.5)); },
    danger: (s) => s.shots.map((q) => [q.x + q.vx * .25, q.y + q.vy * .25, s.r * 1.2])
  });
  // 39. المغناطيس
  add('magnets', N('المغناطيس', 'Les aimants', 'Magnets'), N('اضغط لتجذب الكرات إليك. تجنّب القنابل.', 'Maintiens pour attirer les billes. Évite les bombes.', 'Hold to pull balls in. Avoid bombs.'), {
    target: 15, act: N('اجذب', 'AIMANT', 'PULL'),
    init(s) { s.items = []; },
    step(s, dt) {
      while (s.items.length < 8) s.items.push(put(s, { gold: Math.random() < .25, bad: Math.random() < .2, vx: 0, vy: 0 }));
      s.items = s.items.filter((it) => {
        s.alive().forEach((p) => { if (p.in.held && p.stun <= 0) { const d = dist(p, it) || 1; if (d < s.W * .38) { it.vx += (p.x - it.x) / d * s.W * 1.6 * dt; it.vy += (p.y - it.y) / d * s.W * 1.6 * dt; } } });
        it.vx *= Math.pow(.2, dt); it.vy *= Math.pow(.2, dt); it.x = clamp(it.x + it.vx * dt, 10, s.W - 10); it.y = clamp(it.y + it.vy * dt, 10, s.H - 10);
        const p = s.alive().find((z) => z.stun <= 0 && touch(s, z, it, s.r * .5));
        if (!p) return true;
        if (it.bad) { s.stun(p, 1.2); s.add(p, -3); s.say(p, '−3', '#ff8a8a'); } else { const n = it.gold ? 2 : 1; s.add(p, n); s.say(p, '+' + n, p.col); }
        return false;
      });
    },
    under(s, c) { s.alive().forEach((p) => { if (p.in.held) { ring(c, p.x, p.y, s.r * 2 + (s.t * 60) % (s.r * 3), p.col, 3); ring(c, p.x, p.y, s.r * 2 + (s.t * 60 + s.r * 1.5) % (s.r * 3), p.col, 2); } }); },
    draw(s, c) { s.items.forEach((it) => (it.bad ? ART.bomb(c, it.x, it.y, s.r * .7) : disc(c, it.x, it.y, s.r * .6, it.gold ? '#ffd23f' : '#d5dbeb'))); },
    ai(s, p) { const o = nearest(p, s.items.filter((i) => !i.bad)); if (!o) return null; const risky = s.items.some((i) => i.bad && dist(p, i) < s.W * .25); return { x: o.x, y: o.y, act: !risky && dist(p, o) < s.W * .36 }; },
    danger: (s) => s.items.filter((i) => i.bad).map((i) => [i.x, i.y, s.r])
  });
  // 40. الآيس كريم
  add('icecream', N('برج المثلجات', 'La glace', 'Ice cream tower'), N('اجمع الكرات بالترتيب المكتوب فوق رأسك.', 'Ramasse les boules dans l’ordre affiché.', 'Collect scoops in the order shown above you.'), {
    target: 6,
    init(s) { s.items = []; s.P.forEach((p) => { p.next = rnd(4); }); },
    step(s, dt) {
      while (s.items.length < 8) { const have = [0, 1, 2, 3].find((k) => !s.items.some((i) => i.k === k)); s.items.push(put(s, { k: have === undefined ? rnd(4) : have, born: s.time })); }
      s.items = s.items.filter((it) => { const p = s.alive().find((z) => z.stun <= 0 && touch(s, z, it, s.r * .5)); if (!p) return s.time - it.born < 7; if (it.k === p.next) { s.add(p, 1); p.next = rnd(4); } else { s.stun(p, .7); s.say(p, '✗', '#ff8a8a'); } return false; });
    },
    draw(s, c) { s.items.forEach((it) => ART.scoop(c, it.x, it.y, s.r * .8, TC[it.k])); },
    over(s, c) { s.alive().forEach((p) => { const y = p.y - s.r * 3.6; rr(c, p.x - s.r * .8, y - s.r * .8, s.r * 1.6, s.r * 1.6, 7, '#fff', 2.5); ART.scoop(c, p.x, y, s.r * .55, TC[p.next]); for (let k = 0; k < p.pts; k++) disc(c, p.x + s.r * 1.3, p.y - k * s.r * .42, s.r * .28, TC[k % 4], 1.5); }); },
    ai(s, p) { return nearest(p, s.items.filter((i) => i.k === p.next)) || center(s, p); },
    danger: (s, p) => s.items.filter((i) => i.k !== p.next).map((i) => [i.x, i.y, s.r * .3])
  });
  // 41. البالونات
  // 42. الهروب من السجن
  add('prison', N('الهروب من السجن', 'L’évasion', 'Prison break'), N('خذ مفتاح لونك ثم اذهب إلى الباب.', 'Prends ta clé puis file à la porte.', 'Grab your colour key, then reach the door.'), {
    target: 3,
    door: (s) => ({ x: s.W / 2, y: s.H / 2 }),
    init(s) { s.items = s.P.map((p) => put(s, { p })); s.P.forEach((p) => { p.key = false; }); s.guard = [{ x: s.W * .1, y: s.H * .35, v: 1 }, { x: s.W * .9, y: s.H * .65, v: -1 }]; },
    step(s, dt) {
      s.guard.forEach((q) => { q.x += q.v * s.W * .28 * dt; if (q.x < s.r || q.x > s.W - s.r) { q.v *= -1; q.x = clamp(q.x, s.r, s.W - s.r); } });
      s.alive().forEach((p) => {
        const k = s.items.find((i) => i.p === p);
        if (k && touch(s, p, k, s.r)) { s.items.splice(s.items.indexOf(k), 1); p.key = true; SFX.good(); }
        if (s.guard.some((q) => touch(s, p, q, s.r)) && s.stun(p, 1)) { p.x = s.W * (p.id > 1 ? .7 : .3); p.y = s.H * (p.id % 2 ? .1 : .9); }
        if (p.key && dist(p, this.door(s)) < s.r * 1.8) { s.say(p, '+1', p.col); s.add(p, 1); p.key = false; s.items.push(put(s, { p })); SFX.good(); }
      });
    },
    under(s, c) { const d = this.door(s); rr(c, d.x - s.r * 1.6, d.y - s.r * 2.2, s.r * 3.2, s.r * 4, 14, '#453a66', 4); for (let k = -2; k <= 2; k++) rr(c, d.x + k * s.r * .6 - 2, d.y - s.r * 1.8, 4, s.r * 3.2, 1, '#c9cfe0', 1.5); },
    draw(s, c) { s.items.forEach((i) => ART.key(c, i.x, i.y, s.r, i.p.col)); },
    over(s, c) { s.guard.forEach((q) => { disc(c, q.x, q.y, s.r * 1.1, '#2f4fa8'); star(c, q.x, q.y, s.r * .6, '#ffd23f'); }); s.alive().forEach((p) => { if (p.key) ART.key(c, p.x, p.y - s.r * 3, s.r * .7, p.col); }); },
    ai(s, p) { return p.key ? this.door(s) : s.items.find((i) => i.p === p); },
    danger: (s) => s.guard.map((q) => [q.x + q.v * s.r * 2, q.y, s.r * 1.4])
  });
  // 43. الكنز في الظلام
  add('treasure', N('كنز الظلام', 'Trésor dans le noir', 'Treasure in the dark'), N('ضوؤك صغير. اعثر على 5 صناديق قبل غيرك.', 'Petite lumière. Trouve 5 coffres.', 'Small torch. Find 5 chests first.'), {
    target: 5,
    init(s) { s.items = [put(s, {}), put(s, {}), put(s, {})]; },
    step(s) { s.items = s.items.filter((it) => { const p = s.alive().find((z) => touch(s, z, it, s.r)); if (p) { s.say(p, '+1', p.col); s.add(p, 1); SFX.good(); return false; } return true; }); while (s.items.length < 3) s.items.push(put(s, {})); },
    draw(s, c) { s.items.forEach((i) => ART.chest(c, i.x, i.y, s.r)); },
    over(s, c) {
      if (!s.dark) { s.dark = document.createElement('canvas'); s.dark.width = s.W; s.dark.height = s.H; }
      const d = s.dark.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, s.W, s.H); d.fillStyle = 'rgba(8,4,28,.95)'; d.fillRect(0, 0, s.W, s.H); d.globalCompositeOperation = 'destination-out';
      const light = (x, y, R) => { const g = d.createRadialGradient(x, y, R * .45, x, y, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, R, 0, TAU); d.fill(); };
      s.alive().forEach((p) => light(p.x, p.y, s.W * .19)); s.items.forEach((i) => light(i.x, i.y, s.r * (1 + Math.max(0, Math.sin(s.t * 3 + i.x)) * 1.2)));
      c.drawImage(s.dark, 0, 0, s.W, s.H);
    },
    ai(s, p) { const see = s.items.filter((i) => dist(p, i) < s.W * [.25, .36, .5][s.lvl]); return nearest(p, see) || roam(s, p); }
  });
  // 44. صيد السمك
  add('fishing', N('صيد السمك', 'La pêche', 'Fishing'), N('قف فوق السمكة واضغط «اسحب». الذهبية بـ3.', 'Place-toi sur le poisson et tire. Doré = 3.', 'Hover over a fish and reel. Gold is 3.'), {
    target: 10, act: N('اسحب', 'PÊCHE', 'REEL'), walls: false, speed: .36, themes: Array(15).fill(3).map((v, k) => [3, 2, 6, 5, 11][k % 5]),
    init(s) { s.items = []; },
    step(s, dt) {
      while (s.items.length < 7) { const gold = Math.random() < .14; s.items.push({ x: rand(0, s.W), y: rand(s.H * .1, s.H * .9), vx: (rnd(2) ? 1 : -1) * s.W * rand(.08, .2) * (gold ? 1.8 : 1), gold, k: rnd(3) }); }
      s.items.forEach((f) => { f.x += f.vx * dt; if (f.x < 0 || f.x > s.W) { f.vx *= -1; f.x = clamp(f.x, 0, s.W); } });
      s.alive().forEach((p) => { if (p.in.tap && p.cool <= 0) { p.cool = .9; p.line = .35; const f = s.items.find((z) => dist(p, z) < s.r * 2); if (f) { s.items.splice(s.items.indexOf(f), 1); const n = f.gold ? 3 : 1; s.add(p, n); s.say(p, '+' + n, p.col); SFX.good(); } else SFX.bad(); } p.line = (p.line || 0) - dt; });
    },
    under(s, c) { c.fillStyle = 'rgba(30,140,200,.82)'; c.fillRect(0, 0, s.W, s.H); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2.5; for (let y = 20; y < s.H; y += 46) for (let x = ((y * 7 + s.t * 18) % 70) - 70; x < s.W; x += 70) { c.beginPath(); c.arc(x, y, 14, .4, 2.7); c.stroke(); } s.items.forEach((f) => ART.fish(c, f.x, f.y, s.r * .7, f.gold ? '#ffd23f' : ['#ff8a2a', '#5fe0c8', '#b58cff'][f.k], f.vx)); },
    over(s, c) { s.alive().forEach((p) => { if (p.line > 0) ring(c, p.x, p.y, s.r * 2, '#fff', 3); }); },
    ai(s, p) { const f = nearest(p, s.items); return f ? { x: f.x + f.vx * .2, y: f.y, act: dist(p, f) < s.r * 1.9 } : null; }
  });
  // 45. حقل الألغام
  add('minefield', N('حقل الألغام', 'Champ de mines', 'Minefield'), N('احفظ مواقع الألغام ثم اعبر إلى الطرف الآخر.', 'Mémorise les mines puis traverse.', 'Memorise the mines, then cross.'), {
    target: 3, walls: false, ghostly: true,
    goalY: (s, p) => (p.id % 2 ? s.H * .94 : s.H * .06),
    init(s) { this.lay(s); },
    lay(s) { s.items = []; const n = 14 + (s.m % 4) * 2; for (let k = 0; k < 200 && s.items.length < n; k++) { const q = { x: rand(s.r, s.W - s.r), y: rand(s.H * .22, s.H * .78) }; if (!s.items.some((o) => dist(o, q) < s.r * 4.2)) s.items.push(q); } s.show = 3; },
    step(s, dt) {
      s.show -= dt;
      s.alive().forEach((p) => {
        const m = s.items.find((q) => dist(p, q) < s.r * 1.3);
        if (m && s.time > .5) { s.burst(m.x, m.y, '#ff9a3d', 26); m.seen = 1.5; SFX.bad(); p.x = s.W * (p.id > 1 ? .7 : .3); p.y = s.H * (p.id % 2 ? .1 : .9); p.vx = p.vy = 0; p.stun = .7; }
        if (p.id % 2 ? p.y > s.H * .88 : p.y < s.H * .12) { s.say(p, '+1', p.col); s.add(p, 1); SFX.good(); p.x = s.W * (p.id > 1 ? .7 : .3); p.y = s.H * (p.id % 2 ? .1 : .9); this.lay(s); }
      });
      s.items.forEach((q) => { q.seen = (q.seen || 0) - dt; });
    },
    under(s, c) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 0, s.W, s.H * .12); c.fillRect(0, s.H * .88, s.W, s.H * .12); s.items.forEach((q) => { if (s.show > 0 || q.seen > 0) ART.bomb(c, q.x, q.y, s.r * .8); }); },
    over(s, c) { if (s.show > 0) text(c, String(Math.ceil(s.show)), s.W / 2, s.H / 2, 60); },
    ai(s, p) { return s.show > 0 ? { stop: true, x: p.x, y: p.y } : { x: p.x + Math.sin(s.t * 1.7 + p.id * 2) * s.r * 5, y: p.y + (p.id % 2 ? 1 : -1) * s.r * 5 }; },
    danger: (s, p) => s.items.filter((q, k) => s.lvl === 2 || (k + p.id) % (s.lvl ? 4 : 2)).map((q) => [q.x, q.y, s.r])
  });
  (window.PartyExtra || []).forEach((fn) => fn({ add, N, tr, disc, rr, poly, ring, text, star, ART, SFX, rand, rnd, clamp, dist, nearest, put, others, touch, roam, INK, COL, G, Maps: window.Maps }));
  // كل لعبة لها خرائطها
  G.forEach((d) => { const set = window.Maps.SETS[d.id]; if (set && !d.scene) { d.scene = window.Maps.scene(set); d.maps = d.scene.names; } });
  // ---------- أغلفة الألعاب: أرضية العالم ولاعبان وأداة اللعبة ----------
  const PROP = { sumo: 'ring', soccer: 'ball', tanks: 'bomb', race: 'car', boats: 'car', golf: 'flag', snake: 'trail', planes: 'trail', basket: 'hoop', ghost: 'ghost', dino: 'dino', police: 'saw', zombie: 'zombieHat', chickens: 'chicken', coins: 'coin', candy: 'candy', pizza: 'pizza', bank: 'bag', shock: 'wave', boulders: 'boulder', airraid: 'bomb', mushroom: 'mushroom', shopping: 'grocery', mic: 'mic', dynamite: 'bomb', missiles: 'bomb', ufo: 'ufo', ninja: 'star', gladiators: 'saw', pushall: 'boulder', colors: 'tiles', blocks: 'tiles', epicfail: 'boulder', paint: 'tiles', claim: 'trail', snow: 'snowball', pies: 'pie', pirates: 'chest', magnets: 'magnet', icecream: 'scoop', balloons: 'balloon', prison: 'key', treasure: 'chest', fishing: 'fish', minefield: 'bomb' };
  const covers = new Map();
  const pic = (i) => H.full(i);
  const wrap = (bg) => '<span class="cv" style="background-image:url(' + bg + ')">' + pic(0) + pic(1) + '</span>';
  // صورة المطاردة: طريق ليلي، سيارة هاربة ووراءها الشرطة
  function chaseCover() {
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 280; const c = cv.getContext('2d'); c.scale(2, 2);
    const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#0c1240'); g.addColorStop(1, '#5a2a78'); c.fillStyle = g; c.fillRect(0, 0, 200, 140);
    disc(c, 168, 22, 11, '#fff3c4', 0);
    [[0, 30, 44], [28, 22, 30], [48, 28, 56], [78, 24, 36], [100, 30, 48], [132, 20, 28], [150, 26, 42], [178, 24, 34]].forEach(([x, w, h], i) => { rr(c, x, 78 - h, w, h, 2, '#1a1a4a', 1.5); for (let y = 84 - h; y < 72; y += 10) for (let k = 5; k < w - 5; k += 9) { c.fillStyle = (k + y + i) % 3 ? '#ffd86b' : '#3a3a72'; c.fillRect(x + k, y, 4, 5); } });
    c.fillStyle = '#3d3d52'; c.fillRect(0, 78, 200, 62); c.fillStyle = '#6a6a86'; c.fillRect(0, 76, 200, 5);
    c.fillStyle = '#ffd23f'; for (let x = 6; x < 200; x += 34) c.fillRect(x, 108, 18, 4);
    const glow = (x, y, col) => { const r = c.createRadialGradient(x, y, 2, x, y, 40); r.addColorStop(0, col); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(x - 40, y - 40, 80, 80); };
    glow(40, 88, 'rgba(255,40,70,.75)'); glow(72, 88, 'rgba(40,120,255,.75)');
    const car = (x, y, a, id, w, h, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(3, h * .3, w * .55, h * .4, 0, 0, TAU); c.fill(); Gfx.car(c, id, w, h, col); c.restore(); };
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.lineCap = 'round'; [[104, 88, 22], [96, 98, 30], [108, 108, 16]].forEach(([x, y, n]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x - n, y); c.stroke(); });
    car(56, 110, .06, 26, 74, 44, '#2b2f55'); car(147, 97, -.09, 1, 80, 46, '#ff4d5e');
    return cv.toDataURL('image/jpeg', .9);
  }
  function coverArt(id, th) {
    const def = (G.find((d) => d.id === id) || {}).def;
    if (covers.has(id)) return id === 'police' ? '<span class="cv" style="background-image:url(' + covers.get(id) + ')"></span>' : wrap(covers.get(id));
    if (id === 'police') { covers.set(id, chaseCover()); return '<span class="cv" style="background-image:url(' + covers.get(id) + ')"></span>'; }
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 280;
    const c = cv.getContext('2d'); c.scale(2, 2);
    if (def && def.scene) c.drawImage(def.scene.bg(0, 420, 294), 0, 0, 200, 140); else c.drawImage(Gfx.ground(th, 200, 140), 0, 0, 200, 140);
    const k = PROP[id], x = 100, y = 62, mark = (px, col) => { c.beginPath(); c.ellipse(px, 114, 26, 12, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); };
    const guy = (px, i) => mark(px, COL[i]);
    if (id === 'race' || id === 'police') { c.save(); c.translate(70, 92); Gfx.car(c, id === 'boats' ? 7 : 0, 84, 46, COL[0]); c.restore(); c.save(); c.translate(140, 52); Gfx.car(c, id === 'boats' ? 9 : 3, 84, 46, COL[1]); c.restore(); }
    else {
      if (k === 'ring') { disc(c, 100, 92, 80, 'rgba(255,255,255,.35)', 5); }
      if (k === 'tiles') for (let i = 0; i < 12; i++) rr(c, 34 + (i % 4) * 34, 14 + Math.floor(i / 4) * 30, 30, 26, 6, COL[(i * 3 + id.length) % 4]);
      if (k === 'trail') [[0, [[40, 92], [40, 40], [96, 40], [96, 70]]], [1, [[160, 92], [160, 30], [124, 30]]]].forEach(([i, p]) => [[16, INK], [10, COL[i]]].forEach(([w, col]) => { c.beginPath(); p.forEach(([a, b], n) => (n ? c.lineTo(a, b) : c.moveTo(a, b))); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }));
      guy(46, 0); guy(154, 1, true);
      if (ART[k]) { if (k === 'ghost') ART.ghost(c, x, y, 30, 1); else if (k === 'dino') ART.dino(c, x, y + 6, 28, 1, 0); else if (k === 'saw') ART.saw(c, x, y, 30, .2); else if (k === 'candy' || k === 'balloon' || k === 'grocery') ART[k](c, x, y, 22, 0); else if (k === 'scoop') [['#8d5a3a', 34], ['#ff8fc0', 8], ['#fff1d0', -18]].forEach(([col, dy]) => ART.scoop(c, x, y + dy, 19, col)); else if (k === 'key') ART.key(c, x, y, 26, '#ffd23f'); else if (k === 'fish') ART.fish(c, x, y, 24, '#ff9a3d', 1); else if (k === 'chicken') ART.chicken(c, x, y, 22, 1); else if (k === 'mushroom') ART.mushroom(c, x, y, 28); else ART[k](c, x, y, 26); }
      else if (k === 'star') star(c, x, y, 34, '#d5dbeb', .3);
      else if (k === 'ball' || k === 'snowball') { disc(c, x, y + 14, 24, k === 'ball' ? '#fff' : '#e6f4ff'); if (k === 'ball') star(c, x, y + 14, 11, INK); }
      else if (k === 'ring') { star(c, x, 66, 26, '#ffd23f'); }
      else if (k === 'flag') { rr(c, 98, 22, 5, 86, 2, INK, 0); poly(c, [[103, 24], [138, 36], [103, 50]], '#ffd23f'); disc(c, 100, 112, 8, '#fff'); }
      else if (k === 'hoop') { rr(c, 68, 12, 64, 44, 6, '#eef4ff'); ring(c, 100, 56, 22, '#ff7a1a', 7); disc(c, 100, 84, 18, '#ff8a2a'); }
      else if (k === 'wave') [20, 38, 56].forEach((v) => ring(c, x, y + 14, v, '#ffd23f', 6));
      else if (k === 'pie') { disc(c, x, y, 30, '#d98a3c'); disc(c, x, y, 21, '#fff1d0'); disc(c, x, y - 4, 7, '#ff4d5e'); }
      else if (k === 'magnet') { [[14, INK, 30], [20, '#ff4d5e', 22]].forEach(() => 0); c.lineCap = 'butt'; [[26, INK], [19, '#ff4d5e']].forEach(([w, col]) => { c.beginPath(); c.arc(x, y + 6, 26, Math.PI, 0, true); c.lineTo(x + 26, y - 22); c.moveTo(x - 26, y + 6); c.lineTo(x - 26, y - 22); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }); }
    }
    // الشخصيتان فوق الصورة كصورتين حتى تظهرا فوراً وتتغيرا مع تعديل اللاعب
    const url = cv.toDataURL('image/jpeg', .85);
    covers.set(id, url); return wrap(url);
  }
  G.forEach((d) => { d.def.id = d.id; d.cover = () => coverArt(d.id, d.themes[0]); });
  return G;
};
