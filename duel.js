// VoltBuzz — المبارزة الأعظم
(() => {
  const C = window.Common, Fx = window.Fx, D = window.DuelData, { W: WEAPONS, M: MAPS, disc, poly, rr, line, gear, INK } = D;
  const TAU = Math.PI * 2, VW = 960, VH = 540, $ = (id) => document.getElementById(id);
  const L = { ar: 0, fr: 1, en: 2 }[(C && C.lang) || 'ar'] || 0, tr = (a) => a[L];
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (n) => Math.floor(Math.random() * n), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const COL = ['#2f9bff', '#ff4d5e', '#2fc765', '#ffb81f'];

  // ---------- الصوت ----------
  let ac = null, muted = localStorage.getItem('games_mute') === '1';
  function tone(f, d, type, vol, to) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime; o.type = type || 'square';
      o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
      g.gain.setValueAtTime(vol || .08, s); g.gain.exponentialRampToValueAtTime(.001, s + d);
      o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d);
    } catch (e) {}
  }
  const SFX = { hit: () => tone(190, .12, 'square', .09, 60), shot: () => tone(620, .09, 'triangle', .07, 240), boom: () => tone(110, .4, 'sawtooth', .14, 35), jump: () => tone(260, .1, 'sine', .06, 520), ko: () => tone(330, .5, 'sawtooth', .09, 70), win: () => { tone(520, .15, 'triangle', .1); setTimeout(() => tone(780, .3, 'triangle', .1), 150); }, tap: () => tone(440, .05, 'sine', .06) };

  // ---------- الإعدادات ----------
  const saved = load('games_av', []);
  const looks = [0, 1, 2, 3].map((i) => Fx.clean(saved[i] || { a: ['fox', 'panda', 'frog', 'owl'][i] }, i + 1));
  const cfg = Object.assign({ mode: 'duel', humans: 1, foes: 1, diff: 1, map: -1, weapon: [-1, -1] }, load('duel_cfg', {}));
  const MODES = [
    ['duel', ['مبارزة', 'Duel', 'Duel'], ['أول من يربح 3 جولات', 'Premier à 3 manches', 'First to 3 rounds']],
    ['survival', ['النجاة', 'Survie', 'Survival'], ['أمواج من الخصوم لا تنتهي', 'Des vagues sans fin', 'Endless waves']],
    ['boss', ['بطولة الزعماء', 'Tournoi des boss', 'Boss tournament'], ['خمسة زعماء، كل واحد أقوى', 'Cinq boss de plus en plus forts', 'Five tougher bosses']],
    ['ball', ['كرة السلاح', 'Football armé', 'Weapon football'], ['اضرب الكرة في المرمى، أول من يسجل 3', 'Premier à 3 buts', 'First to 3 goals']]
  ];

  const heads = new Map();
  function headImg(av) {
    const key = JSON.stringify(av); let im = heads.get(key);
    if (!im) { im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Fx.svg(av, 'idle', 200, 1)); heads.set(key, im); }
    return im;
  }
  function drawHead(c, av, x, y, r, col, angle) {
    const im = headImg(av);
    c.save(); c.translate(x, y); c.rotate(angle || 0); disc(c, 0, 0, r + 4, col, 2.5);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#fffaf2'; c.fillRect(-r, -r, r * 2, r * 2);
    if (im.complete && im.naturalWidth) { const w = im.naturalWidth, k = w / 212; c.drawImage(im, 26 * k, 16 * k, 160 * k, 160 * k, -r * 1.12, -r * 1.1, r * 2.24, r * 2.24); }
    c.restore();
  }
  const weaponIcon = (cv, i) => {
    cv.width = 150; cv.height = 90; const c = cv.getContext('2d'), w = WEAPONS[i];
    const span = w.len + 36, k = Math.min(1, 118 / span);
    c.translate(75, 45); c.rotate(-.35); c.scale(k, k); c.translate(-w.len / 2 + 6, 0); w.draw(c);
  };
  const mapThumb = (i) => {
    const cv = el('canvas'); cv.width = 240; cv.height = 135; const c = cv.getContext('2d'); c.scale(.25, .25);
    MAPS[i].bg(c); MAPS[i].plats.forEach((p) => plat(c, { x: p[0], y: p[1], w: p[2], kind: p[3] }, MAPS[i], 0));
    return cv;
  };
  function plat(c, p, m, t) {
    const h = p.kind === 'break' ? 16 : 28;
    rr(c, p.x, p.y, p.w, h, 8, p.kind === 'bounce' ? '#ff5aaa' : m.body, 3);
    rr(c, p.x, p.y, p.w, 10, 5, p.kind === 'bounce' ? '#ffd23f' : m.top, 2.5);
    if (p.kind === 'left' || p.kind === 'right') { const d = p.kind === 'right' ? 1 : -1; c.save(); c.beginPath(); c.rect(p.x + 4, p.y + 10, p.w - 8, h - 12); c.clip(); for (let x = -40; x < p.w + 40; x += 34) { const xx = p.x + x + ((t * 90 * d) % 34); poly(c, [[xx, p.y + 13], [xx + 9 * d, p.y + 19], [xx, p.y + 25]], '#ffd23f', 0); } c.restore(); }
    else if (h > 20) for (let x = p.x + 18; x < p.x + p.w - 10; x += 34) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, p.y + 14, 4, h - 19); }
  }

  // ---------- المباراة ----------
  let G = null;
  const pickWeapon = (i) => (i >= 0 && i < WEAPONS.length ? i : rnd(WEAPONS.length));
  function fighter(o) {
    return Object.assign({ x: 0, y: 0, vx: 0, vy: 0, dir: 1, ground: null, jumps: 0, upHeld: false, hp: 100, max: 100, scale: 1, a: -1, va: 0, prevTip: null, cool: 0, swing: 0, shot: .8, hurt: 0, flash: 0, tilt: 0, vt: 0, run: 0, burn: 0, slow: 0, drop: 0, out: false, dead: 0, wins: 0, ix: 0, iy: 0, think: 0, ai: false, team: 0, id: 0, inp: null }, o);
  }

  function start() {
    save('duel_cfg', cfg);
    const team = cfg.mode === 'survival' || cfg.mode === 'boss';
    G = { mode: cfg.mode, t: 0, time: 0, round: 0, wave: 0, boss: 0, kills: 0, goals: [0, 0], fighters: [], shots: [], parts: [], corpses: [], msg: null, over: false, paused: false, wait: 0, shake: 0 };
    const H = cfg.humans;
    for (let i = 0; i < H; i++) G.fighters.push(fighter({ id: i, col: COL[i], av: looks[i], team: team ? 0 : i, name: tr(['اللاعب ', 'Joueur ', 'Player ']) + (i + 1), inp: { x: 0, y: 0 }, pick: cfg.weapon[i] }));
    if (!team) {
      const foes = cfg.mode === 'ball' ? 2 - H : Math.max(cfg.foes, H === 1 ? 1 : 0);
      for (let k = 0; k < foes; k++) { const i = H + k; G.fighters.push(fighter({ id: i, col: COL[i], av: looks[i], team: i, ai: true, name: tr(['الذكاء ', 'IA ', 'AI ']) + (k + 1), pick: -1 })); }
    }
    $('menu').hidden = true; $('game').hidden = false;
    layout(); sticks();
    newRound();
    G.last = performance.now(); G.raf = requestAnimationFrame(frame);
    try { if (C && C.awake) C.awake(); } catch (e) {}
  }

  function newRound() {
    const m = cfg.map >= 0 ? cfg.map : (G.map == null ? rnd(MAPS.length) : (G.map + 1 + rnd(MAPS.length - 1)) % MAPS.length);
    G.map = m; const map = G.m = MAPS[m];
    G.plats = map.plats.map(([x, y, w, kind]) => ({ x, y, w, kind, x0: x, y0: y, vx: 0, crack: 0, gone: 0 }));
    if (G.mode === 'ball') G.plats.push({ x: 0, y: 505, w: 960, x0: 0, y0: 505, vx: 0, crack: 0, gone: 0 });
    G.bg = document.createElement('canvas'); G.bg.width = VW; G.bg.height = VH; map.bg(G.bg.getContext('2d'));
    G.shots = []; G.corpses = []; G.parts = []; G.time = 0; G.round++; G.lava = map.lava || 999; G.rockT = 3; G.wait = 0;
    G.fighters = G.fighters.filter((f) => !f.temp);
    G.fighters.forEach((f, k) => spawn(f, k));
    if (G.mode === 'ball') G.ball = { x: 480, y: 160, vx: rnd(2) ? 90 : -90, vy: 0, r: 22 };
    if (G.mode === 'survival') wave();
    else if (G.mode === 'boss') boss();
    else say(tr(['الجولة ', 'Manche ', 'Round ']) + G.round, 1.4);
    hud();
  }
  function spawn(f, k) {
    const solid = G.plats.filter((p) => p.kind !== 'break' && p.w > 100), xs = [.16, .84, .38, .62], x = VW * xs[k % 4];
    const p = solid.slice().sort((a, b) => Math.abs(a.x + a.w / 2 - x) - Math.abs(b.x + b.w / 2 - x))[0];
    Object.assign(f, { x: clamp(x, p.x + 24, p.x + p.w - 24), y: p.y - 2, vx: 0, vy: 0, hp: f.max, out: false, burn: 0, slow: 0, hurt: 0, tilt: 0, vt: 0, ground: null, prevTip: null, shot: .9 + k * .2, cool: 0 });
    f.dir = f.x < VW / 2 ? 1 : -1; f.a = f.dir > 0 ? -1 : Math.PI + 1; f.va = 0;
    f.w = pickWeapon(f.pick);
  }
  function enemy(o) {
    const f = fighter(Object.assign({ id: 2 + (G.fighters.length % 2), ai: true, team: 1, temp: true, av: Fx.clean({ a: Fx.parts.a[rnd(Fx.parts.a.length)] }, 1), col: ['#9b6fd6', '#ff7a1a', '#2fd0d0', '#ff5aaa'][rnd(4)], pick: -1, name: '' }, o));
    G.fighters.push(f); spawn(f, 1 + rnd(3)); f.y -= 60; return f;
  }
  function wave() {
    G.wave++; G.fighters.filter((f) => !f.temp && !f.out).forEach((f) => { f.hp = Math.min(f.max, f.hp + 30); });
    G.fighters = G.fighters.filter((f) => !f.temp || !f.out);
    const n = Math.min(3, 1 + Math.floor((G.wave - 1) / 2));
    for (let i = 0; i < n; i++) { const hp = 40 + G.wave * 6; enemy({ max: hp, hp, scale: .92 }); }
    say(tr(['الموجة ', 'Vague ', 'Wave ']) + G.wave, 1.5);
  }
  const BOSSES = [['العملاق', 'Le géant', 'The giant', 'hammer', 220, 1.35], ['سيد الكاتانا', 'Maître katana', 'Katana master', 'katana', 260, 1.25], ['ملك النار', 'Roi du feu', 'Fire king', 'fire', 320, 1.4], ['قائد القراصنة', 'Capitaine', 'The captain', 'rocket', 340, 1.35], ['زعيم الصاعقة', 'Seigneur volt', 'Volt lord', 'staff', 460, 1.6]];
  function boss() {
    const b = BOSSES[G.boss];
    G.fighters.filter((f) => !f.temp).forEach((f) => { f.out = false; f.hp = f.max; });
    const e = enemy({ max: b[4], hp: b[4], scale: b[5], boss: true, name: b[L] });
    e.w = WEAPONS.findIndex((w) => w.id === b[3]);
    say(b[L], 1.8);
  }
  const say = (s, t) => { G.msg = { s, t: t || 1.2 }; };
  const burst = (x, y, col, n, v) => { for (let i = 0; i < (n || 10); i++) { const a = Math.random() * TAU, s = (v || 260) * (.3 + Math.random()); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, col, t: .25 + Math.random() * .35, r: 2 + Math.random() * 4 }); } };

  // نقاط الجسم انطلاقاً من موضع القدمين
  function body(f) {
    const s = f.scale, c = Math.cos(f.tilt), n = Math.sin(f.tilt), hipY = f.y - 40 * s;
    const at = (dx, dy) => [f.x + (dx * c - dy * n) * s, hipY + (dx * n + dy * c) * s];
    return { hip: at(0, 0), neck: at(f.dir * 3, -34), head: at(f.dir * 5, -56), sh: at(f.dir * 2, -30), chest: at(0, -20), at };
  }
  const handOf = (f, b) => [b.sh[0] + Math.cos(f.a) * 26 * f.scale, b.sh[1] + Math.sin(f.a) * 26 * f.scale];

  function hurt(v, dmg, kx, ky, from, fx) {
    if (v.out || G.over) return;
    const w = WEAPONS[v.w];
    if (w.block && from && Math.sign(from.x - v.x) === v.dir) { dmg *= 1 - w.block; kx *= .5; burst(v.x + v.dir * 26, v.y - 60, '#fff', 6, 160); }
    if (from && from.ai) dmg *= [.55, .8, 1][cfg.diff];
    dmg *= .8;
    if (G.time > 40) dmg *= 1.6;
    if (G.mode !== 'ball') v.hp -= dmg; else v.hurt = .3;
    v.flash = .14; v.vx += kx; v.vy += ky; v.vt += clamp(kx / 90, -7, 7); v.ground = null; v.hurt = Math.max(v.hurt, Math.min(.35, Math.abs(kx) / 1800));
    if (fx === 'burn') v.burn = 2.4; if (fx === 'slow') v.slow = 2; if (fx === 'shock') { v.hurt = .4; burst(v.x, v.y - 60, '#8fe9ff', 14); }
    burst(v.x, v.y - 60 * v.scale, '#ffd23f', 8);
    G.parts.push({ x: v.x + (Math.random() - .5) * 30, y: v.y - 130 * v.scale, vx: 0, vy: -50, t: .7, txt: Math.max(1, Math.round(dmg)), col: '#fff' });
    G.shake = Math.min(9, dmg * .35); SFX.hit();
    if (v.hp <= 0) die(v, kx, ky);
  }
  // عند السقوط يتحول الجسم إلى دمية حرة
  function die(f, kx, ky) {
    if (f.out) return; f.out = true; f.hp = 0; SFX.ko(); G.shake = 10;
    const b = body(f), pts = [b.head, b.neck, b.hip, b.at(-14, 20), b.at(-20, 40), b.at(14, 20), b.at(20, 40), b.at(-22, -18), b.at(24, -18)].map(([x, y], i) => ({ x, y, px: x - ((kx || 0) + (Math.random() - .5) * 200) / 60, py: y - ((ky || -200) + (i < 2 ? -120 : 0)) / 60 }));
    const links = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [1, 7], [1, 8]].map(([a, c]) => [a, c, Math.hypot(pts[a].x - pts[c].x, pts[a].y - pts[c].y)]);
    G.corpses.push({ pts, links, av: f.av, col: f.col, s: f.scale });
    if (f.temp && f.team === 1) G.kills++;
  }

  function explode(x, y, dmg, owner) {
    SFX.boom(); G.shake = 12; burst(x, y, '#ff7a1a', 26, 420); burst(x, y, '#ffd23f', 14, 260);
    G.fighters.forEach((f) => { if (f.out) return; const dx = f.x - x, dy = f.y - 50 - y, d = Math.hypot(dx, dy); if (d < 110) { const k = 1 - d / 150; hurt(f, (f === owner ? .35 : 1) * dmg * k, (dx / (d || 1)) * 520 * k, -380 * k, null); } });
    if (G.ball) { const b = G.ball, dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d < 140) { b.vx += dx / (d || 1) * 600; b.vy += dy / (d || 1) * 600 - 150; } }
  }

  function shoot(f, w, target) {
    const b = body(f), h = handOf(f, b), speed = w.v;
    const tx = target[0] - h[0], ty = target[1] - h[1], time = Math.abs(tx) / speed;
    let a = Math.atan2(ty - .5 * w.grav * time * time, tx);
    a += (Math.random() - .5) * (f.ai ? [.4, .2, .08][cfg.diff] : .06);
    f.a = a; f.va = 0;
    const n = w.n || 1;
    for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * .14; G.shots.push({ x: h[0] + Math.cos(aa) * 30, y: h[1] + Math.sin(aa) * 30, vx: Math.cos(aa) * speed, vy: Math.sin(aa) * speed, type: w.shot, w, owner: f, t: 0, hit: new Set() }); }
    f.vx -= Math.cos(a) * (w.shot === 'rocket' ? 190 : 20); SFX.shot();
  }

  // ---------- الذكاء الاصطناعي ----------
  function think(f, dt) {
    f.think -= dt; if (f.think > 0) return;
    f.think = [.3, .17, .08][cfg.diff] * (.7 + Math.random() * .6);
    const w = WEAPONS[f.w], foes = G.fighters.filter((q) => !q.out && q.team !== f.team);
    let t = foes.sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
    if (G.ball) { const b = G.ball, goal = f.team === 0 ? VW : 0, side = goal ? -1 : 1; t = { x: b.x + side * 40, y: b.y + 40 }; }
    if (!t) { f.ix = f.iy = 0; return; }
    const dx = t.x - f.x, dy = t.y - f.y, want = w.kind === 'shot' ? 300 : w.len * .8 + 24;
    let ix = Math.abs(dx) > want + 20 ? Math.sign(dx) : Math.abs(dx) < want - 30 ? -Math.sign(dx) * .6 : 0, iy = 0;
    if (cfg.diff === 0 && Math.random() < .25) ix = 0;
    if (dy < -60 && f.ground && Math.random() < .8) iy = -1;
    if (dy > 110 && f.ground && f.ground.y < 440) iy = 1;
    const under = (x) => G.plats.some((p) => !p.gone && x > p.x - 6 && x < p.x + p.w + 6 && p.y >= f.y - 8 && p.y < G.lava);
    if (f.ground && ix && !under(f.x + ix * 46)) { if (dy < 130 && Math.abs(dx) > 90) iy = -1; else ix = 0; }
    if (!f.ground && !under(f.x)) {
      const p = G.plats.filter((q) => !q.gone && q.y > f.y - 90).sort((a, b) => Math.abs(a.x + a.w / 2 - f.x) - Math.abs(b.x + b.w / 2 - f.x))[0];
      if (p) ix = Math.sign(p.x + p.w / 2 - f.x); if (f.vy > 40) iy = -1;
    }
    f.ix = ix; f.iy = iy;
  }

  function move(f, dt) {
    const m = G.m, w = WEAPONS[f.w];
    let ix = f.ai ? f.ix : f.inp.x, iy = f.ai ? f.iy : f.inp.y;
    if (f.hurt > 0) { ix = 0; iy = 0; f.hurt -= dt; }
    const sp = (f.boss ? 210 : 270) * (f.slow > 0 ? .5 : 1) * (f.ai ? [.72, .86, 1][cfg.diff] : 1);
    const grip = f.ground ? (m.ice ? 2.2 : 12) : 3.5;
    f.vx += (ix * sp - f.vx) * (1 - Math.exp(-(Math.abs(ix) > .15 ? grip : grip * .7) * dt));
    const up = iy < -.55;
    if (up && !f.upHeld && (f.ground || f.jumps < 2)) { f.vy = -(f.ground ? 640 : 540) * (m.grav ? .8 : 1); f.jumps = f.ground ? 1 : 2; f.ground = null; SFX.jump(); }
    f.upHeld = f.ai ? false : up;
    if (iy > .75 && f.ground) { f.drop = .22; f.ground = null; }
    f.drop -= dt;
    let g = 1700 * (m.grav || 1); if (w.glide && f.vy > 0) g *= .45;
    f.vy = Math.min(900, f.vy + g * dt);
    if (m.wind) f.vx += Math.sin(G.t * .5) * m.wind * dt * 2.4;
    const py = f.y;
    f.x += f.vx * dt; f.y += f.vy * dt; f.ground = null;
    if (f.vy >= 0 && f.drop <= 0) for (const p of G.plats) {
      if (p.gone || f.x < p.x - 10 || f.x > p.x + p.w + 10 || py > p.y + 6 + Math.abs(p.vy || 0) * dt || f.y < p.y) continue;
      f.y = p.y; f.ground = p; f.jumps = 0;
      if (p.kind === 'bounce' && f.vy > 120) { f.vy = -Math.min(880, f.vy * .6 + 520); f.ground = null; SFX.jump(); break; }
      f.vy = 0; f.x += (p.vx || 0) * dt; if (p.kind === 'left') f.x -= 80 * dt; if (p.kind === 'right') f.x += 80 * dt; if (p.kind === 'break' && !p.crack) p.crack = .01;
      break;
    }
    if (f.x < 14) { f.x = 14; f.vx = Math.abs(f.vx) * .5; } if (f.x > VW - 14) { f.x = VW - 14; f.vx = -Math.abs(f.vx) * .5; }
    if (f.y < 90 * f.scale) { f.y = 90 * f.scale; f.vy = Math.abs(f.vy) * .3; }
    // ميلان الجسم
    f.vt += ((f.vx / 1400) - f.tilt) * 90 * dt; f.vt *= Math.exp(-7 * dt); f.tilt = clamp(f.tilt + f.vt * dt, -1.1, 1.1);
    f.run += Math.abs(f.vx) * dt / 26;

    // السلاح
    const foes = G.fighters.filter((q) => !q.out && q.team !== f.team), near = foes.sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
    const aimAt = G.ball && (!near || Math.random() < .5) ? [G.ball.x, G.ball.y] : near ? [near.x, near.y - 55 * near.scale] : null;
    const dist = aimAt ? Math.hypot(aimAt[0] - f.x, aimAt[1] - (f.y - 60)) : 1e9;
    if (Math.abs(ix) > .2) f.dir = Math.sign(ix); else if (aimAt) f.dir = aimAt[0] >= f.x ? 1 : -1;
    const steer = Math.hypot(ix, iy) > .35;
    if (w.kind === 'shot') {
      f.shot -= dt;
      if (f.shot <= 0 && aimAt && dist < 700 && f.hurt <= 0) { f.dir = aimAt[0] >= f.x ? 1 : -1; shoot(f, w, aimAt); f.shot = w.every * (f.ai ? [1.7, 1.25, 1][cfg.diff] : 1); }
      const to = aimAt ? Math.atan2(aimAt[1] - (f.y - 70), aimAt[0] - f.x) : (f.dir > 0 ? 0 : Math.PI);
      f.a += wrapA(to - f.a) * Math.min(1, dt * 8);
    } else if (w.spin) {
      f.a += f.dir * (dist < 170 || steer ? w.spin : w.spin * .45) * dt;
    } else {
      f.swing -= dt;
      let to = f.dir > 0 ? -1.05 : Math.PI + 1.05;
      if (steer) to = Math.atan2(iy, ix || f.dir * .25);
      if (dist < w.len + 70 && f.swing <= -(w.every || .42) * (f.ai ? [2, 1.3, 1][cfg.diff] : 1) && f.hurt <= 0) { f.swing = .2; f.va = f.dir * 19; }
      if (f.swing > 0) to = f.dir > 0 ? .9 : Math.PI - .9;
      f.va += wrapA(to - f.a) * w.k * dt; f.va *= Math.exp(-w.damp * dt); f.va = clamp(f.va, -26, 26); f.a += f.va * dt;
    }

    // الأخطار
    if (f.burn > 0) { f.burn -= dt; if (G.mode !== 'ball') f.hp -= 5 * dt; if (Math.random() < .3) burst(f.x, f.y - 50, '#ff7a1a', 1, 60); }
    if (f.slow > 0) f.slow -= dt;
    const lavaTop = m.water || G.lava;
    if (f.y > lavaTop) { if (G.mode !== 'ball') f.hp -= 22; f.vy = -820; f.y = lavaTop - 1; f.burn = m.water ? 0 : 1; f.flash = .15; burst(f.x, lavaTop, m.water ? '#8fd3ff' : '#ff7a1a', 16); SFX.hit(); }
    const harm = (dmg, kx, ky) => { if (f.cool > 0) return; f.cool = .6; hurt(f, dmg, kx, ky, null); };
    f.cool -= dt;
    (m.spikes || []).forEach(([x, y, w_]) => { if (f.x > x && f.x < x + w_ && f.y > y - 24) { harm(20, 0, -780); f.vy = -780; } });
    (m.gears || []).forEach(([x, y, r]) => { const dx = f.x - x, dy = f.y - 30 - y; if (Math.hypot(dx, dy) < r + 22) harm(16, Math.sign(dx || 1) * 320, -620); });
    if (m.zapper && zapOn()) { const [x, y, w_, h] = m.zapper; if (f.x > x && f.x < x + w_ && f.y > y && f.y - 90 < y + h) harm(14, f.x < x + w_ / 2 ? -420 : 420, -400); }
    if (m.laser && laserOn()) { if (m.laser.some((x) => Math.abs(f.x - x) < 16)) harm(13, f.dir * -380, -250); }
    if (f.y > VH + 130) die(f, 0, -400);
    else if (f.hp <= 0) die(f, f.vx, -200);
    if (f.out && G.mode === 'ball') respawnBall(f);
  }
  const zapOn = () => G.t % 4 > 2.6, laserOn = () => G.t % 5 > 3.4;
  function respawnBall(f) { setTimeout(() => { if (G && G.mode === 'ball' && f.out) { G.corpses = []; spawn(f, f.id); } }, 1200); }

  function melee(dt) {
    G.fighters.forEach((f) => {
      if (f.out) return;
      const w = WEAPONS[f.w]; if (w.kind !== 'melee') return;
      const b = body(f), h = handOf(f, b), reach = w.len * f.scale, tip = [h[0] + Math.cos(f.a) * reach, h[1] + Math.sin(f.a) * reach];
      const speed = f.prevTip ? Math.hypot(tip[0] - f.prevTip[0], tip[1] - f.prevTip[1]) / dt : 0; f.prevTip = tip;
      if (speed < 240) return;
      const pts = [.45, .7, .9, 1.05].map((k) => [h[0] + Math.cos(f.a) * reach * k, h[1] + Math.sin(f.a) * reach * k]);
      if (G.ball) { const ball = G.ball; if (!(ball.cool > 0) && pts.some(([x, y]) => Math.hypot(x - ball.x, y - ball.y) < ball.r + 10)) { const dx = ball.x - h[0], dy = ball.y - h[1], d = Math.hypot(dx, dy) || 1, p = clamp(speed, 300, 900) * (.5 + w.dmg / 40); ball.vx = dx / d * p + f.vx * .5; ball.vy = dy / d * p - 160; ball.cool = .2; SFX.hit(); } }
      G.fighters.forEach((v) => {
        if (v === f || v.out || v.team === f.team || v.flash > 0) return;
        const vb = body(v), zones = [[vb.head, 18], [vb.chest, 18], [vb.hip, 16]];
        if (!zones.some(([z, r]) => pts.some(([x, y]) => Math.hypot(x - z[0], y - z[1]) < (r + 7) * v.scale))) return;
        const power = clamp(speed / 900, .55, 1.35), side = Math.sign(v.x - f.x) || f.dir, kn = w.knock;
        hurt(v, w.dmg * power * (f.boss ? 1.15 : 1), side * 340 * kn * power, -250 * Math.abs(kn) * power, f, w.fx);
        v.flash = .28; f.va *= -.45;
      });
    });
  }

  function shots(dt) {
    G.shots = G.shots.filter((s) => {
      const w = s.w; s.t += dt;
      if (s.type === 'boom') { const o = s.owner; const back = s.t > .55; if (back) { const dx = o.x - s.x, dy = o.y - 60 - s.y, d = Math.hypot(dx, dy) || 1; s.vx += dx / d * 2600 * dt; s.vy += dy / d * 2600 * dt; s.vx *= .97; s.vy *= .97; if (d < 30 || s.t > 2.4) return false; } }
      s.vy += w.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.type === 'bomb') {
        const p = G.plats.find((q) => !q.gone && s.x > q.x && s.x < q.x + q.w && s.y > q.y - 10 && s.y < q.y + 20 && s.vy > 0);
        if (p) { s.y = p.y - 10; s.vy *= -.45; s.vx *= .6; }
        if (s.t > 1.3) { explode(s.x, s.y, w.dmg, s.owner); return false; }
      }
      if (s.type === 'rocket') { G.parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, col: '#c9d1e6', t: .25, r: 5 }); if (G.plats.some((q) => !q.gone && s.x > q.x && s.x < q.x + q.w && s.y > q.y && s.y < q.y + 26)) { explode(s.x, s.y, w.dmg, s.owner); return false; } }
      if (s.x < -60 || s.x > VW + 60 || s.y > VH + 40 || s.y < -250 || s.t > 3) return false;
      if (G.ball && Math.hypot(s.x - G.ball.x, s.y - G.ball.y) < G.ball.r + 8) { if (s.type === 'rocket' || s.type === 'bomb') explode(s.x, s.y, w.dmg, s.owner); else { G.ball.vx += s.vx * .45; G.ball.vy += s.vy * .45 - 80; } return s.type === 'boom'; }
      for (const v of G.fighters) {
        if (v.out || v.team === s.owner.team || s.hit.has(v)) continue;
        const b = body(v);
        if (![[b.head, 18], [b.chest, 20], [b.hip, 16]].some(([z, r]) => Math.hypot(s.x - z[0], s.y - z[1]) < r * v.scale + 6)) continue;
        s.hit.add(v);
        if (s.type === 'rocket' || s.type === 'bomb') { explode(s.x, s.y, w.dmg, s.owner); return false; }
        const dir = Math.sign(s.vx) || 1, vw = WEAPONS[v.w];
        if (vw.block && -dir === v.dir && Math.random() < vw.block) { s.vx *= -.8; s.owner = v; SFX.tap(); burst(s.x, s.y, '#fff', 8); return true; }
        hurt(v, w.dmg, dir * 170, -110, s.owner, w.fx);
        return s.type === 'boom';
      }
      return true;
    });
  }

  function ball(dt) {
    const b = G.ball; if (!b) return; b.cool -= dt;
    b.vy += 1100 * (G.m.grav || 1) * dt; const py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.exp(-.25 * dt);
    if (b.vy > 0) for (const p of G.plats) if (!p.gone && b.x > p.x && b.x < p.x + p.w && py + b.r <= p.y + 8 && b.y + b.r >= p.y) { b.y = p.y - b.r; b.vy *= -.72; if (Math.abs(b.vy) < 60) b.vy = 0; b.vx *= .995; break; }
    if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * .7; }
    G.fighters.forEach((f) => { if (f.out) return; const dx = b.x - f.x, dy = b.y - (f.y - 55), d = Math.hypot(dx, dy) || 1; if (d < b.r + 28) { b.x = f.x + dx / d * (b.r + 28); b.y = f.y - 55 + dy / d * (b.r + 28); b.vx = dx / d * 260 + f.vx * .9; b.vy = dy / d * 260 + f.vy * .3 - 90; } });
    b.vx = clamp(b.vx, -900, 900); b.vy = clamp(b.vy, -900, 900);
    const inGoal = b.y > 300 && b.y < 505;
    if (b.x < b.r || b.x > VW - b.r) {
      if (inGoal && !G.wait) { const team = b.x < VW / 2 ? 1 : 0; G.goals[team]++; say(tr(['هدف!', 'But !', 'Goal!']), 1.6); SFX.win(); burst(b.x, b.y, '#ffd23f', 30, 400); G.wait = 1.7; hud(); }
      b.x = clamp(b.x, b.r, VW - b.r); b.vx *= -.7;
    }
  }

  function world(dt) {
    const m = G.m;
    G.plats.forEach((p, i) => {
      const ox = p.x, oy = p.y;
      if (p.kind === 'move') { p.x = p.x0 + Math.sin(G.t * .9 + i * 2) * 90; }
      if (m.sway && p.w > 400) p.y = p.y0 + Math.sin(G.t * 1.1) * 12;
      p.vx = (p.x - ox) / dt; p.vy = (p.y - oy) / dt;
      if (p.crack) { p.crack += dt; if (p.crack > .8 && !p.gone) { p.gone = 1; burst(p.x + p.w / 2, p.y, m.body, 8, 120); } if (p.crack > 6) { p.crack = 0; p.gone = 0; } }
    });
    if (m.rise && G.time > 12) G.lava = Math.max(385, G.lava - 5 * dt);
    if (m.rocks) { G.rockT -= dt; if (G.rockT <= 0) { G.rockT = 2.2 + Math.random() * 2; G.parts.push({ rock: true, x: 40 + rnd(880), y: -30, vx: 0, vy: 0, t: 4, r: 15 + rnd(9), col: m.rocks }); } }
    G.parts = G.parts.filter((p) => {
      p.t -= dt; if (p.txt == null) p.vy += (p.rock ? 700 : 600) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.rock) { const f = G.fighters.find((q) => !q.out && Math.hypot(q.x - p.x, q.y - 80 - p.y) < p.r + 22); if (f) { hurt(f, 14, (f.x - p.x) * 6, 100, null); burst(p.x, p.y, p.col, 10); return false; } if (p.y > VH) return false; }
      return p.t > 0;
    });
    G.corpses.forEach((q) => {
      q.pts.forEach((p) => { const vx = (p.x - p.px) * .995, vy = (p.y - p.py); p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 1500 * (m.grav || 1) * dt * dt; for (const pl of G.plats) if (!pl.gone && p.x > pl.x && p.x < pl.x + pl.w && p.py <= pl.y + 4 && p.y > pl.y) { p.y = pl.y; p.px = p.x - vx * .6; } if (p.x < 6 || p.x > VW - 6) p.px = p.x + vx * .5; });
      for (let k = 0; k < 3; k++) q.links.forEach(([a, c, len]) => { const A = q.pts[a], B = q.pts[c], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, df = (d - len) / d / 2; A.x += dx * df; A.y += dy * df; B.x -= dx * df; B.y -= dy * df; });
    });
  }

  // ---------- نهاية الجولة ----------
  function rules() {
    if (G.over || G.wait) return;
    const alive = G.fighters.filter((f) => !f.out), us = alive.filter((f) => !f.temp);
    if (G.mode === 'duel') {
      const teams = new Set(alive.map((f) => f.team));
      const humansOut = cfg.humans === 1 && G.fighters[0].out;
      if (teams.size <= 1 || humansOut) {
        const win = alive.slice().sort((a, b) => b.hp - a.hp)[0];
        if (win) { win.wins++; say(win.name, 1.6); SFX.win(); } else say(tr(['تعادل', 'Égalité', 'Draw']), 1.4);
        G.wait = 2; G.winner = win; hud();
      }
    } else if (G.mode === 'survival' || G.mode === 'boss') {
      if (!us.length) end(false);
      else if (!alive.some((f) => f.team === 1)) { G.wait = 1.4; if (G.mode === 'boss') G.boss++; }
    }
  }
  function next() {
    if (G.mode === 'duel') { const w = G.fighters.find((f) => f.wins >= 3); return w ? end(true, w) : newRound(); }
    if (G.mode === 'ball') { const t = G.goals.findIndex((g) => g >= 3); if (t >= 0) return end(true, G.fighters[t]); G.corpses = []; G.shots = []; G.fighters.forEach((f, k) => spawn(f, k)); G.ball = { x: 480, y: 160, vx: rnd(2) ? 90 : -90, vy: 0, r: 22 }; return; }
    if (G.mode === 'boss') { if (G.boss >= BOSSES.length) return end(true); G.boss--; G.boss++; G.fighters = G.fighters.filter((f) => !f.temp); G.round--; newRound(); return; }
    G.corpses = []; G.fighters.forEach((f, k) => { if (!f.temp && f.out) { spawn(f, k); f.hp = 40; } }); wave(); hud();
  }
  function end(won, who) {
    G.over = true;
    let title, sub = '';
    if (G.mode === 'survival') { const best = Math.max(load('duel_best', 0), G.kills); save('duel_best', best); title = tr(['انتهت المعركة', 'Fin du combat', 'Battle over']); sub = tr(['الموجة ', 'Vague ', 'Wave ']) + G.wave + ' · ' + tr(['الضحايا ', 'Victoires ', 'Kills ']) + G.kills + ' · ' + tr(['الرقم القياسي ', 'Record ', 'Best ']) + best; }
    else if (G.mode === 'boss') { title = won ? tr(['أنت المبارز الأعظم!', 'Champion suprême !', 'Supreme champion!']) : tr(['هزمك الزعيم', 'Le boss a gagné', 'The boss won']); sub = tr(['الزعماء المهزومون ', 'Boss vaincus ', 'Bosses beaten ']) + G.boss + ' / ' + BOSSES.length; }
    else { title = who.name + ' ' + tr(['هو المبارز الأعظم', 'est le champion', 'is the champion']); sub = G.mode === 'ball' ? G.goals[0] + ' - ' + G.goals[1] : G.fighters.map((f) => f.wins).join(' - '); }
    if (won) SFX.win();
    setTimeout(() => G && sheet(title, sub, [[tr(['العب مجدداً', 'Rejouer', 'Play again']), () => { quit(); start(); }], [tr(['القائمة', 'Menu', 'Menu']), quit]]), 900);
  }

  // ---------- الرسم ----------
  function drawFighter(c, f) {
    const b = body(f), s = f.scale, w = WEAPONS[f.w], h = handOf(f, b), dark = 'rgba(0,0,0,.28)';
    const col = f.flash > .08 ? '#ffffff' : f.col;
    const swing = f.ground ? Math.sin(f.run) * clamp(Math.abs(f.vx) / 200, 0, 1) : .7;
    const leg = (side) => { const p = swing * side, knee = b.at(p * 14 + side * 7 + f.dir * 3, 19), foot = f.ground ? [f.x + (p * 24 + side * 13) * s, f.y - Math.max(0, Math.cos(f.run) * side) * 9 * clamp(Math.abs(f.vx) / 200, 0, 1) * s] : b.at(p * 16 + side * 12 - f.dir * 6, 36); line(c, [b.hip, knee, foot], col, 8.5 * s); if (side < 0) { c.beginPath(); c.moveTo(...b.hip); c.lineTo(...knee); c.lineTo(...foot); c.strokeStyle = dark; c.lineWidth = 8.5 * s; c.stroke(); } rr(c, foot[0] - 8 * s + f.dir * 3, foot[1] - 5 * s, 17 * s, 9 * s, 4, INK, 0); };
    if (f.ground) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(f.x, f.y + 2, 24 * s, 5 * s, 0, 0, TAU); c.fill(); }
    const off = b.at(-f.dir * (18 + Math.sin(f.run + 1) * 8), -4 - (f.ground ? 0 : 30)), elbow = b.at(-f.dir * 16, -18);
    line(c, [b.sh, elbow, off], col, 7.5 * s); disc(c, off[0], off[1], 5.5 * s, '#fffaf2', 2.5);
    leg(-1); line(c, [b.neck, b.hip], col, 12 * s); leg(1);
    c.save(); c.translate(h[0], h[1]); c.rotate(f.a); c.scale(s, Math.cos(f.a) < 0 ? -s : s); w.draw(c); c.restore();
    const mid = [(b.sh[0] + h[0]) / 2 + Math.sin(f.a) * 4, (b.sh[1] + h[1]) / 2 - Math.cos(f.a) * 4 + 4];
    line(c, [b.sh, mid, h], col, 7.5 * s); disc(c, h[0], h[1], 6 * s, '#fffaf2', 2.5);
    drawHead(c, f.av, b.head[0], b.head[1], 22 * s, col, f.tilt * .8);
    if (f.slow > 0) disc(c, b.head[0], b.head[1], 30 * s, 'rgba(150,230,255,.35)', 0);
    if (G.mode !== 'ball') {
      const bw = (f.boss ? 110 : 56), y = b.head[1] - 42 * s;
      rr(c, f.x - bw / 2, y, bw, 9, 4, 'rgba(10,8,30,.75)', 2); rr(c, f.x - bw / 2 + 1.5, y + 1.5, Math.max(0, (bw - 3) * f.hp / f.max), 6, 3, f.col, 0);
      c.font = '900 13px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 3.5; c.strokeStyle = INK; c.strokeText(Math.ceil(f.hp), f.x, y - 4); c.fillStyle = '#fff'; c.fillText(Math.ceil(f.hp), f.x, y - 4);
    }
  }
  function draw() {
    const c = G.c, m = G.m;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#05040f'; c.fillRect(0, 0, G.cw, G.ch);
    const k = Math.min(G.cw / VW, G.ch / VH), ox = (G.cw - VW * k) / 2, oy = (G.ch - VH * k) / 2, sh = G.shake;
    c.setTransform(k, 0, 0, k, ox + (Math.random() - .5) * sh * k, oy + (Math.random() - .5) * sh * k);
    c.save(); c.beginPath(); c.rect(0, 0, VW, VH); c.clip();
    c.drawImage(G.bg, 0, 0);
    (m.gears || []).forEach(([x, y, r]) => gear(c, x, y, r, '#c9d1e6', G.t * 2));
    (m.spikes || []).forEach(([x, y, w]) => { for (let i = 0; i < w; i += 22) poly(c, [[x + i, y + 30], [x + i + 11, y - 8], [x + i + 22, y + 30]], '#d9dee8'); });
    G.plats.forEach((p) => { if (p.gone) return; if (p.crack) { c.save(); c.translate((Math.random() - .5) * 3, 0); plat(c, p, m, G.t); c.restore(); } else plat(c, p, m, G.t); });
    if (m.zapper) { const [x, y, w, h] = m.zapper, on = zapOn(), warn = G.t % 4 > 2; for (let i = 0; i < 5; i++) { const xx = x + 10 + i * (w - 20) / 4; if (on) line(c, [[xx, y], [xx + 10 - rnd(20), y + h * .33], [xx - 10 + rnd(20), y + h * .66], [xx, y + h]], '#fff27a', 3); else if (warn) disc(c, xx, y + h, 4 + rnd(4), '#fff27a', 0); } }
    if (m.laser) m.laser.forEach((x) => { const on = laserOn(), warn = G.t % 5 > 2.7; rr(c, x - 16, 0, 32, 20, 5, '#453a66'); if (on) { c.fillStyle = 'rgba(255,60,120,.45)'; c.fillRect(x - 12, 20, 24, VH); c.fillStyle = '#fff'; c.fillRect(x - 3, 20, 6, VH); } else if (warn) { c.fillStyle = 'rgba(255,60,120,.5)'; c.fillRect(x - 1, 20, 2, VH); } });
    if (G.mode === 'ball') [0, 1].forEach((t) => { const x = t ? VW - 34 : 0; c.fillStyle = COL[t] + '44'; c.fillRect(x, 300, 34, 205); for (let y = 310; y < 500; y += 22) line(c, [[x, y], [x + 34, y]], '#fff', 1); rr(c, x, 292, 34, 12, 4, COL[t]); });
    G.corpses.forEach((q) => { const p = q.pts.map((a) => [a.x, a.y]); c.globalAlpha = .92; [[1, 7], [1, 8], [2, 3, 4], [2, 5, 6], [1, 2]].forEach((ids) => line(c, ids.map((i) => p[i]), q.col, 8 * q.s)); drawHead(c, q.av, p[0][0], p[0][1], 22 * q.s, q.col, Math.atan2(p[0][1] - p[1][1], p[0][0] - p[1][0]) + Math.PI / 2); c.globalAlpha = 1; });
    G.fighters.forEach((f) => { if (!f.out) drawFighter(c, f); });
    if (G.ball) { const b = G.ball; c.save(); c.translate(b.x, b.y); c.rotate(b.x / 24); disc(c, 0, 0, b.r, '#fff'); poly(c, [[0, -9], [9, -2], [5, 8], [-5, 8], [-9, -2]], INK, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; disc(c, Math.cos(a) * 17, Math.sin(a) * 17, 4, INK, 0); } c.restore(); }
    G.shots.forEach((s) => {
      c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx));
      if (s.type === 'arrow') { line(c, [[-22, 0], [8, 0]], '#d9a066', 2.5); poly(c, [[6, -6], [18, 0], [6, 6]], '#ff4d5e', 2); }
      else if (s.type === 'bolt') { rr(c, -14, -5, 28, 10, 5, '#8fe9ff', 2.5); }
      else if (s.type === 'star' || s.type === 'boom') { c.rotate(s.t * 18); c.translate(s.type === 'boom' ? -20 : -14, 0); s.w.draw(c); }
      else if (s.type === 'bomb') { c.rotate(s.t * 8); c.translate(-18, 0); s.w.draw(c); if (Math.floor(s.t * 10) % 2 && s.t > .7) disc(c, 18, 0, 15, 'rgba(255,60,60,.6)', 0); }
      else if (s.type === 'rocket') { rr(c, -18, -7, 30, 14, 5, '#c9d1e6'); poly(c, [[12, -7], [24, 0], [12, 7]], '#ff4d5e'); poly(c, [[-18, -5], [-30 - rnd(8), 0], [-18, 5]], '#ffd23f', 0); }
      else disc(c, 0, 0, 9, '#e8f8ff');
      c.restore();
    });
    const lava = m.water || (m.lava ? G.lava : 0);
    if (lava) { c.fillStyle = m.water ? 'rgba(31,127,181,.88)' : '#ff6a1a'; c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= VW + 20; x += 20) c.lineTo(x, lava + Math.sin(x * .03 + G.t * 2.4) * 7); c.lineTo(VW, VH); c.fill(); for (let i = 0; i < 12; i++) disc(c, (i * 83 + G.t * 20) % VW, lava + 20 + (i % 3) * 12, 5, m.water ? '#bfeaff' : '#ffd23f', 0); }
    G.parts.forEach((p) => { if (p.txt != null) { c.font = '900 22px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = INK; c.strokeText('-' + p.txt, p.x, p.y); c.fillStyle = '#ffd23f'; c.fillText('-' + p.txt, p.x, p.y); } else disc(c, p.x, p.y, p.r, p.col, p.rock ? 3 : 0); });
    if (G.msg) { c.font = '900 52px system-ui,sans-serif'; c.textAlign = 'center'; c.direction = L ? 'ltr' : 'rtl'; c.lineWidth = 10; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(G.msg.s, VW / 2, 150); c.fillStyle = '#ffd60a'; c.fillText(G.msg.s, VW / 2, 150); c.direction = 'ltr'; }
    c.restore();
  }
  function hud() {
    const box = $('score'); box.textContent = '';
    if (G.mode === 'duel') G.fighters.forEach((f) => { const b = el('b', '', f.wins); b.style.background = f.col; box.append(b); });
    else if (G.mode === 'ball') G.goals.forEach((g, i) => { const b = el('b', '', g); b.style.background = COL[i]; box.append(b); });
    else box.append(el('span', '', G.mode === 'boss' ? (Math.min(G.boss + 1, BOSSES.length)) + ' / ' + BOSSES.length : tr(['الموجة ', 'Vague ', 'Wave ']) + G.wave));
    box.append(el('small', '', tr(G.m.n)));
  }
  function step(dt) {
    G.t += dt; G.time += dt; G.shake *= Math.exp(-9 * dt);
    if (G.msg && (G.msg.t -= dt) <= 0) G.msg = null;
    world(dt);
    G.fighters.forEach((f) => { if (f.out) return; f.flash -= dt; if (f.ai) think(f, dt); move(f, dt); });
    // تدافع الأجسام
    const a = G.fighters.filter((f) => !f.out);
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j], dx = q.x - p.x; if (Math.abs(dx) < 34 && Math.abs(q.y - p.y) < 70) { const push = (34 - Math.abs(dx)) * 5 * (dx < 0 ? -1 : 1); p.vx -= push; q.vx += push; } }
    if (!G.over) { melee(dt); shots(dt); ball(dt); }
    rules();
    if (G.wait) { G.wait -= dt; if (G.wait <= 0) { G.wait = 0; next(); } }
  }
  function frame(now) {
    if (!G) return;
    let left = Math.min(.05, (now - G.last) / 1000); G.last = now;
    if (!G.paused) while (left > 0 && G) { const dt = Math.min(1 / 90, left); left -= dt; if (dt > .002) step(dt); }
    if (G) { draw(); G.raf = requestAnimationFrame(frame); }
  }

  // ---------- الشاشة والتحكم ----------
  let rotated = false;
  function layout() {
    const s = $('game'), w = innerWidth, h = innerHeight;
    rotated = h > w;
    s.style.width = (rotated ? h : w) + 'px'; s.style.height = (rotated ? w : h) + 'px';
    s.style.transform = rotated ? 'translateX(' + w + 'px) rotate(90deg)' : 'none';
    const cv = $('cv'), d = Math.min(2, devicePixelRatio || 1);
    cv.width = (rotated ? h : w) * d; cv.height = (rotated ? w : h) * d;
    if (G) { G.cw = cv.width; G.ch = cv.height; G.c = cv.getContext('2d'); }
  }
  const local = (e) => (rotated ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
  function sticks() {
    const box = $('sticks'); box.textContent = '';
    G.fighters.filter((f) => !f.ai).forEach((f, i) => {
      const zone = el('div', 'zone ' + (cfg.humans === 1 ? 'all' : i ? 'right' : 'left')), base = el('i'), knob = el('b'); base.append(knob); zone.append(base); box.append(zone);
      base.style.setProperty('--c', f.col);
      let pid = null, ox = 0, oy = 0;
      const R = 34;
      zone.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (pid !== null) return; pid = e.pointerId; try { zone.setPointerCapture(pid); } catch (x) {}
        [ox, oy] = local(e);
        const r = zone.getBoundingClientRect(); const [x0, y0] = rotated ? [r.top, innerWidth - r.right] : [r.left, r.top];
        base.style.left = (ox - x0) + 'px'; base.style.top = (oy - y0) + 'px';
      });
      zone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pid) return; const [x, y] = local(e); let dx = x - ox, dy = y - oy; const d = Math.hypot(dx, dy);
        if (d > R) { dx *= R / d; dy *= R / d; }
        f.inp.x = dx / R; f.inp.y = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
      });
      const up = (e) => { if (e.pointerId !== pid) return; pid = null; f.inp.x = f.inp.y = 0; knob.style.transform = ''; base.style.left = base.style.top = ''; };
      zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
    });
  }
  const keys = {};
  const MAPK = [['KeyA', 'KeyD', 'KeyW', 'KeyS'], ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']];
  function onKey(e, down) {
    if (!G) return; if (e.code === 'Escape' && down) return pause();
    const humans = G.fighters.filter((f) => !f.ai); let used = false; keys[e.code] = down;
    MAPK.forEach((k, i) => { if (!k.includes(e.code)) return; used = true; const f = humans[humans.length === 1 ? 0 : i]; if (!f) return; const set = humans.length === 1 ? MAPK : [k]; const held = (n) => set.some((s) => keys[s[n]]); f.inp.x = (held(1) ? 1 : 0) - (held(0) ? 1 : 0); f.inp.y = (held(3) ? 1 : 0) - (held(2) ? 1 : 0); });
    if (used) e.preventDefault();
  }
  addEventListener('keydown', (e) => onKey(e, true)); addEventListener('keyup', (e) => onKey(e, false));
  addEventListener('resize', () => { if (G) layout(); });

  function sheet(title, sub, buttons) {
    const v = $('over'); v.textContent = ''; v.hidden = false;
    const card = el('div', 'card'); card.append(el('h2', '', title)); if (sub) card.append(el('p', '', sub));
    buttons.forEach(([label, fn], i) => { const b = el('button', i ? '' : 'go', label); b.type = 'button'; b.addEventListener('click', () => { v.hidden = true; SFX.tap(); fn(); }); card.append(b); });
    v.append(card);
  }
  function pause() {
    if (!G || G.over || G.paused) return; G.paused = true;
    sheet(tr(['إيقاف مؤقت', 'Pause', 'Paused']), '', [[tr(['متابعة', 'Continuer', 'Resume']), () => { G.paused = false; }], [tr(['القائمة', 'Menu', 'Menu']), quit]]);
  }
  function quit() { if (G) cancelAnimationFrame(G.raf); G = null; $('over').hidden = true; $('game').hidden = true; $('menu').hidden = false; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- القائمة ----------
  function menu() {
    const box = $('opts'); box.textContent = '';
    const section = (title, cls) => { box.append(el('h2', '', title)); const d = el('div', cls); box.append(d); return d; };
    const btn = (parent, cls, on, fn) => { const b = el('button', cls + (on ? ' on' : '')); b.type = 'button'; b.addEventListener('click', () => { fn(); SFX.tap(); const y = scrollY; menu(); scrollTo(0, y); }); parent.append(b); return b; };
    const modes = section(tr(['الطور', 'Mode', 'Mode']), 'modes');
    MODES.forEach(([id, n, d]) => { const b = btn(modes, 'mode', cfg.mode === id, () => { cfg.mode = id; }); b.append(el('b', '', tr(n)), el('small', '', tr(d))); });
    const pl = section(tr(['اللاعبون', 'Joueurs', 'Players']), 'row');
    [1, 2].forEach((n) => { btn(pl, 'chip', cfg.humans === n, () => { cfg.humans = n; }).textContent = n === 1 ? tr(['لاعب واحد', '1 joueur', '1 player']) : tr(['لاعبان', '2 joueurs', '2 players']); });
    if (cfg.mode === 'duel') { const fo = section(tr(['خصوم الذكاء', 'Adversaires IA', 'AI opponents']), 'row'); (cfg.humans === 1 ? [1, 2, 3] : [0, 1, 2]).forEach((n) => { btn(fo, 'chip', Math.max(cfg.foes, cfg.humans === 1 ? 1 : 0) === n || (cfg.humans === 2 && cfg.foes > 2 && n === 2), () => { cfg.foes = n; }).textContent = n; }); if (cfg.humans === 2 && cfg.foes > 2) cfg.foes = 2; }
    const df = section(tr(['الصعوبة', 'Difficulté', 'Difficulty']), 'row');
    [['سهل', 'Facile', 'Easy'], ['متوسط', 'Moyen', 'Medium'], ['صعب', 'Difficile', 'Hard']].forEach((n, i) => { btn(df, 'chip', cfg.diff === i, () => { cfg.diff = i; }).textContent = tr(n); });
    const ch = section(tr(['الشخصيات', 'Personnages', 'Characters']), 'row chars');
    for (let i = 0; i < cfg.humans; i++) {
      const b = btn(ch, 'char', false, () => { const a = Fx.parts.a, k = a.indexOf(looks[i].a); looks[i] = Fx.clean({ a: a[(k + 1) % a.length] }, i + 1); save('games_av', looks); });
      b.style.setProperty('--c', COL[i]); const s = el('span'); s.innerHTML = Fx.svg(looks[i], 'idle', 80, 1); b.append(s, el('small', '', tr(['اضغط للتغيير', 'Toucher pour changer', 'Tap to change'])));
    }
    for (let i = 0; i < cfg.humans; i++) {
      const list = section(tr(['سلاح اللاعب ', 'Arme du joueur ', 'Weapon, player ']) + (i + 1), 'strip w' + i);
      [-1].concat(WEAPONS.map((w, k) => k)).forEach((k) => { const b = btn(list, 'weapon', cfg.weapon[i] === k, () => { cfg.weapon[i] = k; }); if (k < 0) b.append(el('i', '', '?'), el('small', '', tr(['عشوائي', 'Au hasard', 'Random']))); else { const cv = el('canvas'); weaponIcon(cv, k); b.append(cv, el('small', '', tr(WEAPONS[k].n))); } });
    }
    const maps = section(tr(['الخريطة', 'Carte', 'Map']), 'grid');
    [-1].concat(MAPS.map((m, k) => k)).forEach((k) => { const b = btn(maps, 'map', cfg.map === k, () => { cfg.map = k; }); if (k < 0) b.append(el('i', '', '?'), el('small', '', tr(['عشوائي', 'Au hasard', 'Random']))); else b.append(thumbs[k] || (thumbs[k] = mapThumb(k)), el('small', '', tr(MAPS[k].n))); });
    // إبقاء السلاح المختار ظاهراً
    box.querySelectorAll('.strip .on').forEach((b) => { const s = b.parentNode; s.scrollLeft = b.offsetLeft - s.clientWidth / 2 + b.clientWidth / 2; });
  }
  const thumbs = [];
  document.title = 'VoltBuzz - ' + tr(['المبارزة الأعظم', 'Le duel suprême', 'The supreme duel']);
  $('title').textContent = tr(['المبارزة الأعظم', 'Le duel suprême', 'The supreme duel']);
  $('go').textContent = tr(['ابدأ المعركة', 'Combattre', 'Fight']);
  $('how').textContent = tr(['عصا واحدة: حرّكها لتمشي، ارفعها لتقفز، اخفضها لتنزل. السلاح يضرب وحده عند الاقتراب.', 'Un seul joystick : bouger, sauter vers le haut, descendre vers le bas. L’arme frappe seule.', 'One joystick: move, push up to jump, down to drop. Your weapon attacks on its own.']);
  $('go').addEventListener('click', () => { SFX.tap(); start(); });
  $('pause').addEventListener('click', pause);
  $('mute').addEventListener('click', () => { muted = !muted; localStorage.setItem('games_mute', muted ? '1' : '0'); $('mute').classList.toggle('off', muted); });
  $('mute').classList.toggle('off', muted);
  looks.forEach(headImg);
  menu();
  window.Duel = { get state() { return G; }, cfg, start, quit, WEAPONS, MAPS };
})();
