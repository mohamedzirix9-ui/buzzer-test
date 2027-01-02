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
  // موسيقى خفيفة تتكرر أثناء المعركة
  let beat = 0;
  setInterval(() => {
    if (!window.Duel || !window.Duel.state || window.Duel.state.paused || window.Duel.state.over || muted) return;
    const n = [110, 110, 165, 110, 131, 131, 196, 147][beat++ % 8]; tone(n, .16, 'triangle', .045);
    if (beat % 2) tone(60, .07, 'sine', .08, 35); if (beat % 16 > 11) tone(n * 4, .08, 'square', .012);
  }, 260);
  const SFX = { hit: () => tone(190, .12, 'square', .09, 60), shot: () => tone(620, .09, 'triangle', .07, 240), boom: () => tone(110, .4, 'sawtooth', .14, 35), jump: () => tone(260, .1, 'sine', .06, 520), ko: () => tone(330, .5, 'sawtooth', .09, 70), win: () => { tone(520, .15, 'triangle', .1); setTimeout(() => tone(780, .3, 'triangle', .1), 150); }, tap: () => tone(440, .05, 'sine', .06) };

  // ---------- الإعدادات ----------
  const saved = load('games_av', []);
  const looks = [0, 1, 2, 3].map((i) => Fx.clean(saved[i] || { a: ['fox', 'panda', 'frog', 'owl'][i] }, i + 1));
  const cfg = Object.assign({ mode: 'duel', humans: 1, foes: 1, diff: 1, level: 4, ko: true, grav: 1, style: [], map: -1, weapon: [-1, -1] }, load('duel_cfg', {}));
  const MODES = [
    ['duel', ['مبارزة', 'Duel', 'Duel'], ['أول من يربح 3 جولات', 'Premier à 3 manches', 'First to 3 rounds']],
    ['survival', ['النجاة', 'Survie', 'Survival'], ['أمواج من الخصوم لا تنتهي', 'Des vagues sans fin', 'Endless waves']],
    ['boss', ['بطولة الزعماء', 'Tournoi des boss', 'Boss tournament'], ['خمسة زعماء، كل واحد أقوى', 'Cinq boss de plus en plus forts', 'Five tougher bosses']],
    ['zombie', ['الزومبي', 'Zombies', 'Zombies'], ['اصمد أمام جحافل الزومبي', 'Survivez à la horde', 'Survive the horde']],
    ['ball', ['كرة السلاح', 'Football armé', 'Weapon football'], ['اضرب الكرة في المرمى، أول من يسجل 3', 'Premier à 3 buts', 'First to 3 goals']]
  ];

  const pick = (a, b, c) => (cfg.diff <= 1 ? a + (b - a) * cfg.diff : b + (c - b) * (cfg.diff - 1));
  const setLevel = () => { cfg.level = clamp(Math.round(cfg.level) || 4, 1, 9); cfg.diff = (cfg.level - 1) / 4; };
  const SWATCH = ['#2f9bff', '#ff4d5e', '#2fc765', '#ffb81f', '#9b6fd6', '#ff7a1a', '#2fd0d0', '#ff5aaa', '#2b2b35', '#f4f4f4'];
  const HATS = ['none', 'ninja', 'pirate', 'knight', 'crown', 'wizard', 'viking', 'cowboy', 'mask', 'halo'];
  const style = (i) => (cfg.style[i] = Object.assign({ col: SWATCH[i], hat: 'none', head: 'av' }, cfg.style[i]));
  function drawHat(c, hat, r) {
    if (hat === 'ninja') { rr(c, -r - 3, -r * .55, r * 2 + 6, r * .42, 3, '#d9363e', 2); poly(c, [[-r - 2, -r * .4], [-r - 15, -r * .8], [-r - 10, -r * .15]], '#d9363e', 2); }
    else if (hat === 'pirate') { poly(c, [[-r - 7, -r * .55], [0, -r * 1.85], [r + 7, -r * .55]], '#23232f', 2.5); disc(c, 0, -r, r * .22, '#fff', 0); }
    else if (hat === 'knight') { c.beginPath(); c.arc(0, -r * .15, r + 4, Math.PI, 0); c.closePath(); c.fillStyle = '#aab3c9'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); rr(c, -3, -r * 1.7, 6, r * .55, 2, '#ff4d5e', 2); rr(c, -r - 4, -r * .3, r * 2 + 8, r * .25, 2, '#8a93ab', 2); }
    else if (hat === 'crown') poly(c, [[-r, -r * .65], [-r, -r * 1.55], [-r * .5, -r * 1.1], [0, -r * 1.7], [r * .5, -r * 1.1], [r, -r * 1.55], [r, -r * .65]], '#ffd23f', 2.5);
    else if (hat === 'wizard') { poly(c, [[-r - 5, -r * .6], [2, -r * 2.5], [r + 5, -r * .6]], '#6a4fd6', 2.5); disc(c, 0, -r * 1.25, 3, '#ffd23f', 0); }
    else if (hat === 'viking') { c.beginPath(); c.arc(0, -r * .35, r + 2, Math.PI, 0); c.closePath(); c.fillStyle = '#8d93ad'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); [-1, 1].forEach((d) => poly(c, [[d * r, -r * .7], [d * r * 1.75, -r * 1.55], [d * r * .65, -r * 1.05]], '#fff3d6', 2)); }
    else if (hat === 'cowboy') { rr(c, -r - 9, -r * .8, r * 2 + 18, r * .28, 4, '#8a5636', 2); rr(c, -r * .65, -r * 1.55, r * 1.3, r * .8, 6, '#8a5636', 2); }
    else if (hat === 'mask') rr(c, -r, r * .15, r * 2, r * .65, 6, '#2b2347', 2);
    else if (hat === 'halo') { c.beginPath(); c.ellipse(0, -r * 1.55, r * .85, r * .25, 0, 0, TAU); c.lineWidth = 4; c.strokeStyle = '#ffd23f'; c.stroke(); }
  }
  // رأس المقاتل: شخصية الموقع أو رأس ستيكمان، مع قبعة
  function head(c, f, x, y, r, col, angle) {
    if (f.head === 'stick' || f.zombie) { c.save(); c.translate(x, y); c.rotate(angle || 0); disc(c, 0, 0, r + 1, col, 3); if (f.zombie) { disc(c, -r * .35, -2, 3, '#ff4d5e', 0); disc(c, r * .4, 0, 2, INK, 0); line(c, [[-r * .4, r * .5], [r * .4, r * .4]], INK, 1); } c.restore(); }
    else drawHead(c, f.av, x, y, r, col, angle);
    if (f.hat && f.hat !== 'none') { c.save(); c.translate(x, y); c.rotate(angle || 0); drawHat(c, f.hat, r); c.restore(); }
  }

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
    const h = p.kind === 'break' ? 18 : 32, n = p.kind === 'break' ? 1 : Math.max(1, Math.round(p.w / 150)), sw = p.w / n;
    for (let i = 0; i < n; i++) {
      const x = p.x + i * sw + (i ? 2 : 0), w = sw - (n > 1 ? 3 : 0);
      rr(c, x, p.y, w, h, 6, p.kind === 'bounce' ? '#ff5aaa' : m.body, 3);
      rr(c, x, p.y, w, 10, 5, p.kind === 'bounce' ? '#ffd23f' : m.top, 2.5);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 4, p.y + h - 8, w - 8, 5);
      if (h > 20) [x + 13, x + w - 13].forEach((bx) => disc(c, bx, p.y + 20, 3.5, '#d9dee8', 2));
    }
    if (p.kind === 'left' || p.kind === 'right') { const d = p.kind === 'right' ? 1 : -1; c.save(); c.beginPath(); c.rect(p.x + 24, p.y + 11, p.w - 48, h - 13); c.clip(); for (let x = -40; x < p.w + 40; x += 34) { const xx = p.x + x + ((t * 90 * d) % 34); poly(c, [[xx, p.y + 15], [xx + 9 * d, p.y + 21], [xx, p.y + 27]], '#ffd23f', 0); } c.restore(); }
  }

  // ---------- المباراة ----------
  let G = null;
  const pickWeapon = (i) => (i >= 0 && i < WEAPONS.length ? i : rnd(WEAPONS.length));
  function fighter(o) {
    return Object.assign({ x: 0, y: 0, vx: 0, vy: 0, dir: 1, ground: null, jumps: 0, upHeld: false, hp: 100, max: 100, scale: 1, a: -1, va: 0, prevTip: null, cool: 0, swing: 0, shot: .8, hurt: 0, flash: 0, tilt: 0, vt: 0, run: 0, burn: 0, slow: 0, drop: 0, out: false, dead: 0, wins: 0, ix: 0, iy: 0, think: 0, held: 0, last: 0, sp: 1, energy: 1, shield: false, whirl: 0, slam: false, rag: null, ai: false, team: 0, id: 0, inp: null }, o);
  }

  function start() {
    setLevel(); save('duel_cfg', cfg);
    const team = cfg.mode === 'survival' || cfg.mode === 'boss' || cfg.mode === 'zombie';
    G = { mode: cfg.mode, t: 0, time: 0, round: 0, wave: 0, boss: 0, kills: 0, goals: [0, 0], fighters: [], shots: [], parts: [], corpses: [], msg: null, over: false, paused: false, wait: 0, shake: 0 };
    const H = cfg.humans;
    for (let i = 0; i < H; i++) G.fighters.push(fighter({ id: i, col: style(i).col, hat: style(i).hat, head: style(i).head, av: looks[i], team: team ? 0 : i, name: tr(['اللاعب ', 'Joueur ', 'Player ']) + (i + 1), inp: { x: 0, y: 0 }, pick: cfg.weapon[i] }));
    if (!team) {
      const foes = cfg.mode === 'ball' ? 2 - H : Math.max(cfg.foes, H === 1 ? 1 : 0);
      for (let k = 0; k < foes; k++) { const i = H + k; G.fighters.push(fighter({ id: i, col: SWATCH.filter((c) => !G.fighters.some((q) => q.col === c))[k], hat: HATS[1 + rnd(HATS.length - 1)], av: looks[i], team: i, ai: true, name: tr(['الذكاء ', 'IA ', 'AI ']) + (k + 1), pick: -1 })); }
    }
    $('menu').hidden = true; $('game').hidden = false;
    layout(); sticks();
    newRound();
    G.last = performance.now(); G.raf = requestAnimationFrame(frame);
    try { if (C && C.awake) C.awake(); } catch (e) {}
  }

  function newRound() {
    const m = cfg.map >= 0 ? cfg.map : (G.map == null ? rnd(MAPS.length) : (G.map + 1 + rnd(MAPS.length - 1)) % MAPS.length);
    G.cam = null; G.map = m; const map = G.m = MAPS[m];
    G.plats = map.plats.map(([x, y, w, kind]) => ({ x, y, w, kind, x0: x, y0: y, vx: 0, crack: 0, gone: 0 }));
    if (G.mode === 'ball') G.plats.push({ x: 0, y: 505, w: 960, x0: 0, y0: 505, vx: 0, crack: 0, gone: 0 });
    G.bg = document.createElement('canvas'); G.bg.width = VW; G.bg.height = VH; map.bg(G.bg.getContext('2d'));
    G.shots = []; G.corpses = []; G.parts = []; G.rings = []; G.time = 0; G.round++; G.lava = map.lava || 999; G.rockT = 3; G.wait = 0;
    G.fighters = G.fighters.filter((f) => !f.temp);
    G.fighters.forEach((f, k) => spawn(f, k));
    if (G.mode === 'ball') G.ball = { x: 480, y: 160, vx: rnd(2) ? 90 : -90, vy: 0, r: 22 };
    if (G.mode === 'survival' || G.mode === 'zombie') wave();
    else if (G.mode === 'boss') boss();
    else say(tr(['الجولة ', 'Manche ', 'Round ']) + G.round, 1.4);
    hud();
  }
  function spawn(f, k) {
    const wide = G.plats.filter((p) => p.kind !== 'break' && p.w > 100), solid = wide.length ? wide : G.plats, xs = [.16, .84, .38, .62], x = VW * xs[k % 4];
    const p = solid.slice().sort((a, b) => Math.abs(a.x + a.w / 2 - x) - Math.abs(b.x + b.w / 2 - x))[0];
    Object.assign(f, { x: clamp(x, p.x + 24, p.x + p.w - 24), y: p.y - 2, vx: 0, vy: 0, hp: f.max, out: false, rag: null, held: 0, sp: 1, energy: 1, shield: false, whirl: 0, slam: false, burn: 0, slow: 0, hurt: 0, tilt: 0, vt: 0, ground: null, prevTip: null, shot: .9 + k * .2, cool: 0 });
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
    const z = G.mode === 'zombie', n = z ? Math.min(5, 1 + G.wave) : Math.min(3, 1 + Math.floor((G.wave - 1) / 2));
    for (let i = 0; i < n; i++) { const hp = z ? 22 + G.wave * 4 : 40 + G.wave * 6; const e = enemy({ max: hp, hp, scale: .92, zombie: z }); if (z) { e.col = '#79b857'; e.w = WEAPONS.findIndex((w) => w.id === 'claws'); e.y -= i * 70; } }
    say(tr(['الموجة ', 'Vague ', 'Wave ']) + G.wave, 1.5);
  }
  const BOSSES = [['العملاق', 'Le géant', 'The giant', 'hammer', 180, 1.35], ['سيد الكاتانا', 'Maître katana', 'Katana master', 'katana', 260, 1.25], ['ملك النار', 'Roi du feu', 'Fire king', 'fire', 320, 1.4], ['قائد القراصنة', 'Capitaine', 'The captain', 'rocket', 340, 1.35], ['زعيم الصاعقة', 'Seigneur volt', 'Volt lord', 'staff', 460, 1.6]];
  function boss() {
    const b = BOSSES[G.boss];
    G.fighters.filter((f) => !f.temp).forEach((f) => { f.out = false; f.hp = f.max; });
    const e = enemy({ max: b[4], hp: b[4], scale: b[5], boss: true, name: b[L] });
    e.w = WEAPONS.findIndex((w) => w.id === b[3]);
    say(b[L], 1.8);
  }
  const critical = (v) => G.parts.push({ x: v.x, y: v.y - 160 * v.scale, vx: 0, vy: -40, t: .7, label: tr(['في الرأس!', 'Tête !', 'Headshot!']), col: '#ff4d5e' });
  const say = (s, t) => { G.msg = { s, t: t || 1.2 }; };
  const burst = (x, y, col, n, v) => { for (let i = 0; i < (n || 10); i++) { const a = Math.random() * TAU, s = (v || 260) * (.3 + Math.random()); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, col, t: .25 + Math.random() * .35, r: 2 + Math.random() * 4 }); } };

  // جسم مرن: كل نقطة تلحق بوضعيتها بنابض، فيتمايل ويرتخي عند الضرب
  const BONES = [['neck', 'head', 19], ['neck', 'le', 17], ['le', 'lh', 17], ['neck', 're', 17], ['re', 'rh', 17], ['hip', 'lk', 23], ['lk', 'lf', 23], ['hip', 'rk', 23], ['rk', 'rf', 23]];
  function pose(f) {
    const s = f.scale, c = Math.cos(f.tilt), n = Math.sin(f.tilt), hx = f.x, hy = f.y - 45 * s;
    const at = (dx, dy) => [hx + (dx * c - dy * n) * s, hy + (dx * n + dy * c) * s];
    const d = f.dir, mv = clamp(Math.abs(f.vx) / 220, 0, 1), air = !f.ground, ph = f.run, a = f.a;
    const foot = (side) => air ? at(side * 17 - d * 10 * mv, 34 - (side > 0 ? 12 : 0)) : [f.x + (Math.sin(ph) * side * 24 * mv + side * 13 * (1 - mv * .6)) * s, f.y - Math.max(0, Math.cos(ph) * side) * 16 * mv * s];
    const knee = (side) => at(Math.sin(ph) * side * 13 * mv + side * 9 + d * 5, air ? 18 : 22);
    const sh = at(d * 3, -30), reach = f.swing > 0 ? 33 : 27;
    const rh = [sh[0] + Math.cos(a) * reach * s, sh[1] + Math.sin(a) * reach * s];
    return { hip: [hx, hy], neck: at(d * 3, -31), head: at(d * 5, -50), le: at(-d * 17, -20 - (air ? 12 : 0)), lh: at(-d * (24 + Math.sin(ph) * 10 * mv), air ? -30 : -6), re: [(sh[0] + rh[0]) / 2, (sh[1] + rh[1]) / 2 + 7 * s], rh, lk: knee(-1), lf: foot(-1), rk: knee(1), rf: foot(1) };
  }
  function ragdoll(f, dt) {
    const t = pose(f), s = f.scale, k = f.hurt > 0 ? 45 : 430, damp = Math.exp(-(f.hurt > 0 ? 3 : 24) * dt);
    if (!f.rag || Math.hypot(f.rag.hip.x - t.hip[0], f.rag.hip.y - t.hip[1]) > 200) { f.rag = {}; for (const n in t) f.rag[n] = { x: t[n][0], y: t[n][1], vx: 0, vy: 0 }; }
    const R = f.rag;
    R.hip.x = t.hip[0]; R.hip.y = t.hip[1];
    for (const n in t) {
      if (n === 'hip') continue;
      const p = R[n], q = t[n], stiff = n === 'rh' ? k * 2.4 : n === 'lf' || n === 'rf' ? k * 1.6 : k;
      p.vx = (p.vx + ((q[0] - p.x) * stiff + (f.hurt > 0 ? 0 : 0)) * dt) * damp; p.vy = (p.vy + ((q[1] - p.y) * stiff + (f.hurt > 0 ? 900 : 0)) * dt) * damp;
      // اتباع سرعة الجسم حتى لا يتخلف كثيراً
      p.x += (p.vx + f.vx * .85) * dt; p.y += (p.vy + (f.ground ? 0 : f.vy * .85)) * dt;
    }
    for (const [a, b, len] of BONES) { const A = R[a], B = R[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, max = len * s * 1.12; if (d > max) { B.x = A.x + dx / d * max; B.y = A.y + dy / d * max; } }
  }
  function body(f) {
    if (!f.rag) ragdoll(f, 1 / 90);
    const o = {}; for (const n in f.rag) o[n] = [f.rag[n].x, f.rag[n].y];
    o.chest = [(o.hip[0] + o.neck[0]) / 2, (o.hip[1] + o.neck[1]) / 2]; o.sh = o.neck;
    o.at = (dx, dy) => [o.hip[0] + dx * f.scale, o.hip[1] + dy * f.scale];
    return o;
  }
  const handOf = (f, b) => b.rh;

  function hurt(v, dmg, kx, ky, from, fx) {
    if (v.out || G.over) return;
    const w = WEAPONS[v.w];
    if (v.shield && from) { burst(v.x, v.y - 55 * v.scale, '#8fe9ff', 8, 200); v.energy = Math.max(0, v.energy - .25); v.vx += kx * .35; SFX.tap(); return; }
    if (w.block && from && Math.sign(from.x - v.x) === v.dir) { dmg *= 1 - w.block; kx *= .5; burst(v.x + v.dir * 26, v.y - 60, '#fff', 6, 160); }
    if (from && from.ai) dmg *= pick(.5, .8, 1.15);
    dmg *= .8;
    if (G.time > 40) dmg *= 1.6;
    if (G.mode !== 'ball') v.hp -= dmg; else v.hurt = .3;
    v.flash = .14; v.vx += kx; v.vy += ky; v.vt += clamp(kx / 55, -12, 12); v.ground = null; v.hurt = Math.max(v.hurt, Math.min(.5, (Math.abs(kx) + Math.abs(ky)) / 1700));
    if (fx === 'burn') v.burn = 2.4; if (fx === 'slow') v.slow = 2; if (fx === 'shock') { v.hurt = .4; burst(v.x, v.y - 60, '#8fe9ff', 14); }
    burst(v.x, v.y - 60 * v.scale, '#ffd23f', 8);
    G.parts.push({ x: v.x + (Math.random() - .5) * 30, y: v.y - 130 * v.scale, vx: 0, vy: -50, t: .7, txt: Math.max(1, Math.round(dmg)), col: '#fff' });
    G.shake = Math.min(9, dmg * .35); SFX.hit();
    if (v.hp <= 0) die(v, kx, ky);
  }
  // عند السقوط يتحول الجسم إلى دمية حرة
  function die(f, kx, ky) {
    if (f.out) return; f.out = true; f.hp = 0; SFX.ko(); G.shake = 10;
    const b = body(f), pts = [b.head, b.neck, b.hip, b.lk, b.lf, b.rk, b.rf, b.lh, b.rh].map(([x, y], i) => ({ x, y, px: x - ((kx || 0) + (Math.random() - .5) * 200) / 60, py: y - ((ky || -200) + (i < 2 ? -120 : 0)) / 60 }));
    const links = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [1, 7], [1, 8]].map(([a, c]) => [a, c, Math.hypot(pts[a].x - pts[c].x, pts[a].y - pts[c].y)]);
    G.corpses.push({ pts, links, av: f.av, col: f.col, s: f.scale, hat: f.hat, head: f.head, zombie: f.zombie });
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
    a += (Math.random() - .5) * (f.ai ? pick(.45, .2, .04) : .06);
    f.a = a; f.va = 0;
    const n = w.n || 1;
    for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * .14; G.shots.push({ x: h[0] + Math.cos(aa) * 30, y: h[1] + Math.sin(aa) * 30, vx: Math.cos(aa) * speed, vy: Math.sin(aa) * speed, type: w.shot, w, owner: f, t: 0, hit: new Set(), card: (f.deck = ((f.deck || 0) + 1) % 3) }); }
    f.vx -= Math.cos(a) * (w.shot === 'rocket' ? 190 : 20); SFX.shot();
  }

  // ---------- الضربة الخاصة: تنطلق عند إفلات العصا ----------
  const SPECIAL = { hammer: 'slam', club: 'slam', axe: 'throw', brush: 'draw', wheel: 'wheel', grapple: 'reel', wand: 'tornado', gloves: 'punch', portalgun: 'portal', anchor: 'slam', pickaxe: 'slam', guitar: 'sound', chair: 'slam', mace: 'slam', laptop: 'slam', chain: 'spin', scythe: 'spin', bat: 'spin', lollipop: 'spin', fish: 'spin', umbrella: 'spin', broom: 'spin', pan: 'spin', fire: 'wave', ice: 'wave', laser: 'wave', staff: 'wave' };
  function special(f, dir) {
    const w = WEAPONS[f.w];
    if (f.sp < 1 || f.out || f.hurt > 0) return;
    f.sp = 0;
    const cx = Math.cos(dir), cy = Math.sin(dir);
    if (Math.abs(cx) > .3) f.dir = Math.sign(cx);
    const shoot1 = (type, vx, vy, extra) => { const h = handOf(f, body(f)); G.shots.push(Object.assign({ x: h[0], y: h[1], vx, vy, type, w: Object.assign({}, w, { grav: 0 }), owner: f, t: 0, hit: new Set() }, extra)); };
    const foe = G.fighters.find((q) => !q.out && q.team !== f.team), own = SPECIAL[w.id];
    if (own === 'draw') { const x = clamp(f.x + cx * 110, 70, VW - 70), y = clamp(f.y - 10 + cy * 150, 140, 500); G.plats.push({ x: x - 70, y, w: 140, x0: x - 70, y0: y, vx: 0, crack: 0, gone: 0, temp: 6, owner: f }); burst(x, y, '#ff5aaa', 16, 160); SFX.jump(); return; }
    if (own === 'wheel') { f.wheel = 1.3; f.dir = Math.sign(cx) || f.dir; f.vy = -240; SFX.jump(); return; }
    if (own === 'portal') { if (foe) { burst(f.x, f.y - 50, '#38f0ff', 20, 200); f.x = clamp(foe.x - foe.dir * 70, 30, VW - 30); f.y = foe.y - 8; f.vx = f.vy = 0; f.rag = null; f.dir = foe.dir; burst(f.x, f.y - 50, '#ff9a3d', 20, 200); SFX.jump(); } return; }
    if (own === 'reel') { f.vx = cx * 760; f.vy = cy * 760 - 180; f.ground = null; shoot1('hook', cx * 900, cy * 900); SFX.shot(); return; }
    if (own === 'tornado') { shoot1('tornado', f.dir * 260, 0); SFX.shot(); return; }
    if (own === 'punch') { shoot1('fist', cx * 760, cy * 760); f.vx += cx * 260; SFX.boom(); return; }
    if (own === 'throw') { shoot1('boom', cx * 700, cy * 700 - 60); SFX.shot(); return; }
    if (own === 'sound') { G.rings.push({ x: f.x, y: f.y - 55, r: 20, t: .45 }); G.fighters.forEach((v) => { if (v !== f && !v.out && v.team !== f.team && Math.hypot(v.x - f.x, v.y - f.y) < 210) hurt(v, 12, Math.sign(v.x - f.x || 1) * 760, -430, null); }); SFX.boom(); return; }
    if (w.kind === 'shot') {
      const b = body(f), h = handOf(f, b), n = w.shot === 'rocket' || w.shot === 'bomb' ? 2 : w.shot === 'star' ? 6 : w.shot === 'boom' ? 2 : 3;
      const near = G.fighters.filter((q) => !q.out && q.team !== f.team)[0], base = near ? Math.atan2(near.y - 55 - h[1], near.x - h[0]) : dir;
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * .17; G.shots.push({ x: h[0] + Math.cos(a) * 30, y: h[1] + Math.sin(a) * 30, vx: Math.cos(a) * w.v, vy: Math.sin(a) * w.v - (w.grav ? 90 : 0), type: w.shot, w, owner: f, t: 0, hit: new Set(), card: i % 3, boomy: w.shot === 'arrow' }); }
      f.a = base; SFX.shot(); return;
    }
    const kind = SPECIAL[w.id] || 'lunge';
    if (kind === 'lunge') { f.vx = cx * 640; f.vy = cy * 520 - 130; f.swing = .25; f.a = dir - f.dir * 1.2; f.va = f.dir * 24; }
    else if (kind === 'slam') { f.vx = cx * 360; f.vy = -620; f.slam = true; f.a = -Math.PI / 2; f.va = 0; }
    else if (kind === 'spin') { f.whirl = .7; f.vx += cx * 260; f.vy = Math.min(f.vy, -220); }
    else { const b = body(f), h = handOf(f, b); G.shots.push({ x: h[0], y: h[1], vx: cx * 620, vy: cy * 620, type: 'wave', w: Object.assign({}, w, { grav: 0, dmg: 14 }), owner: f, t: 0, hit: new Set(), col: w.id === 'fire' ? '#ff7a1a' : w.id === 'ice' ? '#9fe6ff' : w.id === 'laser' ? '#ff4d8a' : '#ffd23f' }); f.va = f.dir * 20; }
    f.ground = null; burst(f.x, f.y - 50, '#fff', 8, 180); SFX.jump();
  }
  function shockwave(f) {
    const w = WEAPONS[f.w]; f.slam = false; G.shake = 11; SFX.boom();
    for (let i = -6; i <= 6; i++) G.parts.push({ x: f.x + i * 6, y: f.y - 4, vx: i * 55, vy: -40 - Math.random() * 90, col: '#fff', t: .35, r: 4 });
    G.fighters.forEach((v) => { if (v !== f && !v.out && v.team !== f.team && Math.abs(v.x - f.x) < 120 && Math.abs(v.y - f.y) < 60) hurt(v, w.dmg * .8, Math.sign(v.x - f.x || 1) * 420, -520, f, w.fx); });
  }

  // ---------- الذكاء الاصطناعي ----------
  function think(f, dt) {
    f.think -= dt; if (f.think > 0) return;
    f.think = pick(.36, .17, .06) * (.7 + Math.random() * .6);
    const w = WEAPONS[f.w], foes = G.fighters.filter((q) => !q.out && q.team !== f.team);
    let t = foes.sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
    if (G.ball) { const b = G.ball, goal = f.team === 0 ? VW : 0, side = goal ? -1 : 1; t = { x: b.x + side * 40, y: b.y + 40 }; }
    if (!t) { f.ix = f.iy = 0; return; }
    const dx = t.x - f.x, dy = t.y - f.y, want = w.kind === 'shot' ? 300 : w.len * .8 + 24;
    let ix = Math.abs(dx) > want + 20 ? Math.sign(dx) : Math.abs(dx) < want - 30 ? -Math.sign(dx) * .6 : 0, iy = 0;
    if (cfg.diff < .6 && Math.random() < .25) ix = 0;
    if (dy < -60 && f.ground && Math.random() < .8) iy = -1;
    if (dy > 110 && f.ground && f.ground.y < 440) iy = 1;
    const under = (x) => G.plats.some((p) => !p.gone && x > p.x - 6 && x < p.x + p.w + 6 && p.y >= f.y - 8 && p.y < G.lava);
    const land = (x) => G.plats.some((p) => !p.gone && x > p.x - 6 && x < p.x + p.w + 6 && p.y >= f.y - 130 && p.y < G.lava);
    if (f.ground && ix && !under(f.x + ix * 60)) { if (dy < 130 && Math.abs(dx) > 90 && [90, 150, 210, 270].some((d) => land(f.x + Math.sign(ix) * d))) iy = -1; else ix = 0; }
    // الصعود إلى منصة أعلى أمامه
    if (f.ground && ix && !under(f.x + ix * 60) && dy < -20 && land(f.x + Math.sign(ix) * 100)) { ix = Math.sign(dx || ix); iy = -1; }
    if (!f.ground && !under(f.x) && !(ix && [60, 120, 180].some((d) => under(f.x + Math.sign(ix) * d)))) {
      const p = G.plats.filter((q) => !q.gone && q.y > f.y - 90).sort((a, b) => Math.abs(a.x + a.w / 2 - f.x) - Math.abs(b.x + b.w / 2 - f.x))[0];
      if (p) ix = Math.sign(p.x + p.w / 2 - f.x); if (f.vy > 40) iy = -1;
    }
    if (f.ground && iy > 0) { f.drop = .22; f.ground = null; iy = 0; }
    f.ix = ix; f.iy = iy < 0 ? iy : 0;
    // الدرع أمام المقذوفات، والضربة الخاصة عند القرب
    G.shots.forEach((q) => { if (q.owner.team === f.team || Math.hypot(q.x - f.x, q.y - f.y + 50) > 130) return; q.seen = q.seen || new Set(); if (q.seen.has(f)) return; q.seen.add(f); if (Math.random() < .18 * cfg.diff) f.guard = .35; });
    if (f.sp >= 1 && Math.abs(dx) < (w.kind === 'shot' ? 500 : 190) && Math.random() < pick(.015, .06, .16) && (w.kind === 'shot' || under(f.x + Math.sign(dx) * 110))) special(f, Math.atan2(Math.min(0, dy), dx));
  }

  function move(f, dt) {
    const m = G.m, w = WEAPONS[f.w];
    let ix = f.ai ? f.ix : f.inp.x, iy = f.ai ? f.iy : f.inp.y;
    const mag = Math.hypot(ix, iy);
    if (!f.ai) {
      if (mag > .6) { f.held += dt; f.last = Math.atan2(iy, ix); }
      else if (mag < .2) { if (f.held > .16) special(f, f.last); f.held = 0; }
    }
    f.sp = Math.min(1, f.sp + dt / 2.4);
    f.guard = (f.guard || 0) - dt;
    const wantGuard = f.ai ? f.guard > 0 : iy > .7;
    f.shield = wantGuard && f.hurt <= 0 && f.energy > .05 && (f.shield || f.energy > .3);
    f.energy = clamp(f.energy + (f.shield ? -.45 : .28) * dt, 0, 1);
    if (f.hurt > 0) { ix = 0; iy = 0; f.hurt -= dt; }
    if (f.shield) { ix *= .35; }
    const sp = (f.boss ? 220 : 285) * (f.slow > 0 ? .5 : 1) * (f.ai ? pick(.66, .86, 1.04) : 1);
    const grip = f.ground ? (m.ice ? 2.2 : 11) : 4.5;
    f.vx += (ix * sp - f.vx) * (1 - Math.exp(-(Math.abs(ix) > .15 ? grip : f.ground ? grip * .7 : .7) * dt));
    const up = iy < -.55;
    // الإبقاء على العصا للأعلى يواصل القفز
    if (up && f.ground) { f.vy = -600 * (m.grav ? .8 : 1); f.jumps = 1; f.ground = null; SFX.jump(); }
    else if (up && !f.upHeld && f.jumps < 2) { f.vy = -520 * (m.grav ? .8 : 1); f.jumps = 2; SFX.jump(); }
    f.upHeld = up;
    f.drop -= dt;
    let g = 1300 * (m.grav || 1) * cfg.grav; if (w.glide && f.vy > 0) g *= .45;
    f.vy = Math.min(900, f.vy + g * dt);
    if (m.wind) f.vx += Math.sin(G.t * .5) * m.wind * dt * 1.2;
    if (f.wheel > 0) {
      f.wheel -= dt; f.vx = f.dir * 560; if (f.x < 30 || f.x > VW - 30) f.dir *= -1;
      G.fighters.forEach((v) => { if (v !== f && !v.out && v.team !== f.team && v.flash <= 0 && Math.hypot(v.x - f.x, v.y - f.y) < 60) { hurt(v, 22, f.dir * 620, -420, f); v.flash = .4; } });
    }
    const py = f.y;
    f.x += f.vx * dt; f.y += f.vy * dt; f.ground = null;
    if (f.vy >= 0 && f.drop <= 0) for (const p of G.plats) {
      if (p.gone || f.x < p.x - 10 || f.x > p.x + p.w + 10 || py > p.y + 6 + Math.abs(p.vy || 0) * dt || f.y < p.y) continue;
      f.y = p.y; f.ground = p; f.jumps = 0;
      if (p.kind === 'bounce' && f.vy > 120) { f.vy = -Math.min(880, f.vy * .6 + 520); f.ground = null; SFX.jump(); break; }
      if (f.slam) shockwave(f);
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
    f.whirl -= dt;
    if (f.whirl > 0) { f.a += f.dir * 26 * dt; f.va = f.dir * 20; }
    else if (f.slam) { f.a += wrapA((f.vy < 0 ? -Math.PI / 2 : Math.PI / 2) - f.a) * Math.min(1, dt * 14); }
    else if (w.kind === 'shot') {
      f.shot -= dt;
      if (f.shot <= 0 && aimAt && dist < 700 && f.hurt <= 0) { f.dir = aimAt[0] >= f.x ? 1 : -1; shoot(f, w, aimAt); f.shot = w.every * (f.ai ? pick(1.9, 1.25, .85) : 1); }
      const to = aimAt ? Math.atan2(aimAt[1] - (f.y - 70), aimAt[0] - f.x) : (f.dir > 0 ? 0 : Math.PI);
      f.a += wrapA(to - f.a) * Math.min(1, dt * 8);
    } else if (w.spin) {
      f.a += f.dir * (dist < 170 || steer ? w.spin : w.spin * .45) * dt;
    } else {
      f.swing -= dt;
      let to = f.dir > 0 ? -1.05 : Math.PI + 1.05;
      if (steer) to = Math.atan2(iy, ix || f.dir * .25);
      if (dist < w.len + 70 && f.swing <= -(w.every || .42) * (f.ai ? pick(2.4, 1.3, .85) : 1) && f.hurt <= 0) { f.swing = .2; f.va = f.dir * 19; }
      if (f.swing > 0) to = f.dir > 0 ? .9 : Math.PI - .9;
      f.va += wrapA(to - f.a) * w.k * dt; f.va *= Math.exp(-w.damp * dt); f.va = clamp(f.va, -26, 26); f.a += f.va * dt;
    }

    // الأخطار
    if (f.burn > 0) { f.burn -= dt; if (G.mode !== 'ball') f.hp -= 5 * dt; if (Math.random() < .3) burst(f.x, f.y - 50, '#ff7a1a', 1, 60); }
    if (f.slow > 0) f.slow -= dt;
    const lavaTop = m.water || G.lava;
    const pool = (m.pools || []).find(([x, y, w_, h]) => f.x > x && f.x < x + w_ && f.y > y + 18 && f.y < y + h + 40);
    if (G.mode !== 'ball' && cfg.ko && (f.y > lavaTop + 12 || pool)) { burst(f.x, pool ? pool[1] : lavaTop, (pool ? pool[4] === 'water' : m.water) ? '#8fd3ff' : '#ff7a1a', 30, 380); die(f, 0, 200); ragdoll(f, dt); return; }
    if (f.y > lavaTop || pool) { if (G.mode !== 'ball') f.hp -= 22; f.vy = -820; f.y = (pool ? pool[1] : lavaTop) - 1; f.burn = m.water ? 0 : 1; f.flash = .15; burst(f.x, lavaTop, m.water ? '#8fd3ff' : '#ff7a1a', 16); SFX.hit(); }
    const harm = (dmg, kx, ky) => { if (f.cool > 0) return; f.cool = .6; hurt(f, dmg, kx, ky, null); };
    f.cool -= dt;
    (m.spikes || []).forEach(([x, y, w_]) => { if (f.x > x && f.x < x + w_ && f.y > y - 24) { harm(20, 0, -780); f.vy = -780; } });
    (m.saws || []).forEach((sw, i) => { const x = sawX(sw, i), dx = f.x - x, dy = f.y - 40 - sw[1]; if (Math.hypot(dx, dy) < 44) harm(24, Math.sign(dx || 1) * 420, -480); });
    (m.gears || []).forEach(([x, y, r]) => { const dx = f.x - x, dy = f.y - 30 - y; if (Math.hypot(dx, dy) < r + 22) harm(16, Math.sign(dx || 1) * 320, -620); });
    if (m.zapper && zapOn()) { const [x, y, w_, h] = m.zapper; if (f.x > x && f.x < x + w_ && f.y > y && f.y - 90 < y + h) harm(14, f.x < x + w_ / 2 ? -420 : 420, -400); }
    if (m.laser && laserOn()) { if (m.laser.some((x) => Math.abs(f.x - x) < 16)) harm(13, f.dir * -380, -250); }
    if (f.y > VH + 130) die(f, 0, -400);
    else if (f.hp <= 0) die(f, f.vx, -200);
    if (f.out && G.mode === 'ball') respawnBall(f);
    if (!f.out) ragdoll(f, dt);
  }
  const sawX = (sw, i) => sw[0] + Math.sin(G.t * 1.6 + i * 2) * sw[2];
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
        // تصادم السلاحين: من يدوّر سلاحه يصد الضربة
        const vw = WEAPONS[v.w];
        if (vw.kind === 'melee' && (v.whirl > 0 || Math.abs(v.va) > 10)) {
          const vh = vb.rh, seg = [.4, .7, 1].map((k) => [vh[0] + Math.cos(v.a) * vw.len * k * v.scale, vh[1] + Math.sin(v.a) * vw.len * k * v.scale]);
          if (seg.some(([a, b_]) => pts.some(([x, y]) => Math.hypot(x - a, y - b_) < 15))) { burst(tip[0], tip[1], '#fff', 10, 220); SFX.tap(); f.va *= -.7; v.va *= -.6; f.vx -= Math.sign(v.x - f.x) * 160; v.flash = f.flash = .1; return; }
        }
        const hit = zones.find(([z, r]) => pts.some(([x, y]) => Math.hypot(x - z[0], y - z[1]) < (r + 7) * v.scale));
        if (!hit) return;
        const crit = hit === zones[0] ? 1.6 : 1;
        const power = clamp(speed / 900, .55, 1.35), side = Math.sign(v.x - f.x) || f.dir, kn = w.knock;
        if (crit > 1) critical(v);
        hurt(v, w.dmg * power * crit * (f.boss ? .65 : 1), side * 340 * kn * power, -250 * Math.abs(kn) * power, f, w.fx);
        v.flash = .28; f.va *= -.45;
      });
    });
  }

  function shots(dt) {
    G.shots = G.shots.filter((s) => {
      const w = s.w; s.t += dt;
      if (s.type === 'boom') { const o = s.owner; const back = s.t > .55; if (back) { const dx = o.x - s.x, dy = o.y - 60 - s.y, d = Math.hypot(dx, dy) || 1; s.vx += dx / d * 2600 * dt; s.vy += dy / d * 2600 * dt; s.vx *= .97; s.vy *= .97; if (d < 30 || s.t > 2.4) return false; } }
      if (s.type === 'orb' || s.type === 'tornado') { const q = G.fighters.find((v) => !v.out && v.team !== s.owner.team); if (q && s.type === 'orb') { const dx = q.x - s.x, dy = q.y - 55 - s.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 4); s.vx += (dx / d * 430 - s.vx) * k; s.vy += (dy / d * 430 - s.vy) * k; } }
      s.vy += w.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (G.plats.some((p) => p.temp && !p.gone && p !== s.from && s.owner !== p.owner && s.x > p.x && s.x < p.x + p.w && Math.abs(s.y - p.y - 8) < 16)) { burst(s.x, s.y, '#fff', 6); return false; }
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
        const reach = s.type === 'wave' ? 24 : 6;
        if (v.shield && s.type !== 'wave' && Math.hypot(s.x - b.chest[0], s.y - b.chest[1]) < 52 * v.scale) { s.vx *= -.9; s.vy *= -.4; s.owner = v; s.hit.clear(); SFX.tap(); burst(s.x, s.y, '#8fe9ff', 8); return true; }
        if (![[b.head, 18], [b.chest, 20], [b.hip, 16]].some(([z, r]) => Math.hypot(s.x - z[0], s.y - z[1]) < r * v.scale + reach)) continue;
        s.hit.add(v);
        if (s.type === 'rocket' || s.type === 'bomb') { explode(s.x, s.y, w.dmg, s.owner); return false; }
        const dir = Math.sign(s.vx) || 1, vw = WEAPONS[v.w];
        if (vw.kind === 'melee' && s.type !== 'wave' && s.type !== 'tornado' && (v.whirl > 0 || Math.abs(v.va) > 10)) { s.vx *= -.9; s.vy *= -.4; s.owner = v; s.hit.clear(); SFX.tap(); burst(s.x, s.y, '#fff', 8); return true; }
        if (vw.block && -dir === v.dir && Math.random() < vw.block) { s.vx *= -.8; s.owner = v; SFX.tap(); burst(s.x, s.y, '#fff', 8); return true; }
        const crit = s.type !== 'wave' && s.type !== 'tornado' && Math.hypot(s.x - b.head[0], s.y - b.head[1]) < 18 * v.scale ? 1.6 : 1;
        if (crit > 1) critical(v);
        if (s.boomy) { explode(s.x, s.y, w.dmg * 1.4, s.owner); return false; }
        if (s.type === 'hook') { const o = s.owner, d = Math.hypot(o.x - v.x, o.y - v.y) || 1; hurt(v, w.dmg, (o.x - v.x) / d * 720, (o.y - v.y) / d * 400 - 260, null); return false; }
        if (s.type === 'card') {
          if (s.card === 0) { explode(s.x, s.y, 20, s.owner); return false; }
          if (s.card === 2) { s.owner.hp = Math.min(s.owner.max, s.owner.hp + 9); burst(s.owner.x, s.owner.y - 60, '#7dff8a', 10, 120); }
          hurt(v, w.dmg, dir * 170, -110, s.owner, s.card === 1 ? 'slow' : null); return false;
        }
        if (s.type === 'tornado') { hurt(v, w.dmg, dir * 90, -900, s.owner); return true; }
        if (s.type === 'fist') { hurt(v, w.dmg * 2, dir * 900, -420, s.owner); return false; }
        hurt(v, w.dmg * crit, dir * 170, -110, s.owner, w.fx);
        return s.type === 'boom' || s.type === 'wave';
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
    G.plats = G.plats.filter((p) => !p.temp || (p.temp -= dt) > 0);
    G.rings = G.rings.filter((r) => { r.t -= dt; r.r += 520 * dt; return r.t > 0; });
    (m.cannons || []).forEach(([x, y, d], i) => { if (Math.floor((G.t + i * 1.4) / 3.2) !== Math.floor((G.t + i * 1.4 - dt) / 3.2)) { G.shots.push({ x: x + d * 34, y, vx: d * 430, vy: -120, type: 'bomb', w: { grav: 500, dmg: 22, draw: (c) => disc(c, 18, 0, 14, '#23232f') }, owner: { team: -9 }, t: .1, hit: new Set() }); SFX.shot(); } });
    if (m.rise && G.time > 12) G.lava = Math.max(442, G.lava - 4 * dt);
    if (m.rocks) { G.rockT -= dt; if (G.rockT <= 0) { G.rockT = 2.2 + Math.random() * 2; G.parts.push({ rock: true, x: 40 + rnd(880), y: -30, vx: 0, vy: 0, t: 4, r: 15 + rnd(9), col: m.rocks }); } }
    G.parts = G.parts.filter((p) => {
      p.t -= dt; if (p.txt == null && !p.label) p.vy += (p.rock ? 700 : 600) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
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
    } else if (G.mode === 'survival' || G.mode === 'boss' || G.mode === 'zombie') {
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
    if (G.mode === 'survival' || G.mode === 'zombie') { const best = Math.max(load('duel_best', 0), G.kills); save('duel_best', best); title = tr(['انتهت المعركة', 'Fin du combat', 'Battle over']); sub = tr(['الموجة ', 'Vague ', 'Wave ']) + G.wave + ' · ' + tr(['الضحايا ', 'Victoires ', 'Kills ']) + G.kills + ' · ' + tr(['الرقم القياسي ', 'Record ', 'Best ']) + best; }
    else if (G.mode === 'boss') { title = won ? tr(['أنت المبارز الأعظم!', 'Champion suprême !', 'Supreme champion!']) : tr(['هزمك الزعيم', 'Le boss a gagné', 'The boss won']); sub = tr(['الزعماء المهزومون ', 'Boss vaincus ', 'Bosses beaten ']) + G.boss + ' / ' + BOSSES.length; }
    else { title = who.name + ' ' + tr(['هو المبارز الأعظم', 'est le champion', 'is the champion']); sub = G.mode === 'ball' ? G.goals[0] + ' - ' + G.goals[1] : G.fighters.map((f) => f.wins).join(' - '); }
    if (won) SFX.win();
    setTimeout(() => G && sheet(title, sub, [[tr(['العب مجدداً', 'Rejouer', 'Play again']), () => { quit(); start(); }], [tr(['القائمة', 'Menu', 'Menu']), quit]]), 900);
  }

  // ---------- الرسم ----------
  function drawFighter(c, f) {
    const b = body(f), s = f.scale, w = WEAPONS[f.w], h = b.rh;
    if (f.wheel > 0) { c.save(); c.translate(f.x, f.y - 34 * s); c.rotate(G.t * 22 * f.dir); disc(c, 0, 0, 36 * s, '#2b2b35'); disc(c, 0, 0, 25 * s, f.col); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); line(c, [[0, 0], [24 * s, 0]], '#fff', 3); } c.restore(); head(c, f, f.x, f.y - 34 * s, 11 * s, f.col, 0); return; }
    const col = f.flash > .08 ? '#ffffff' : f.col;
    const limb = (pts, wd) => line(c, pts, col, wd * s);
    const back = (pts, wd) => { limb(pts, wd); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = wd * s; c.stroke(); };
    if (f.ground) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(f.x, f.y + 2, 24 * s, 5 * s, 0, 0, TAU); c.fill(); }
    back([b.neck, b.le, b.lh], 9); back([b.hip, b.lk, b.lf], 10.5);
    limb([b.neck, b.hip], 13); limb([b.hip, b.rk, b.rf], 10.5);
    if (f.whirl > 0 || Math.abs(f.va) > 12) { c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); const d = Math.sign(f.va || f.dir); c.arc(h[0], h[1], w.len * .8 * s, f.a - d * 1.4, f.a, d < 0); c.stroke(); }
    c.save(); c.translate(h[0], h[1]); c.rotate(f.a); c.scale(s, Math.cos(f.a) < 0 ? -s : s); w.draw(c); c.restore();
    limb([b.neck, b.re, h], 9);
    head(c, f, b.head[0], b.head[1], 16 * s, col, Math.atan2(b.head[1] - b.neck[1], b.head[0] - b.neck[0]) + Math.PI / 2);
    if (f.slow > 0) disc(c, b.head[0], b.head[1], 24 * s, 'rgba(150,230,255,.4)', 0);
    if (f.shield) { c.beginPath(); c.arc(b.chest[0], b.chest[1] - 6, 56 * s, 0, TAU); c.fillStyle = 'rgba(120,230,255,.22)'; c.fill(); c.strokeStyle = 'rgba(190,245,255,' + (.4 + f.energy * .6) + ')'; c.lineWidth = 4; c.stroke(); }
    if (G.mode !== 'ball') {
      const bw = (f.boss ? 110 : 48), y = b.head[1] - 33 * s;
      rr(c, f.x - bw / 2, y, bw, 8, 4, 'rgba(10,8,30,.75)', 2); rr(c, f.x - bw / 2 + 1.5, y + 1.5, Math.max(0, (bw - 3) * f.hp / f.max), 5, 2, f.col, 0);
      c.font = '900 13px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 3.5; c.strokeStyle = INK; c.strokeText(Math.ceil(f.hp), f.x, y - 4); c.fillStyle = '#fff'; c.fillText(Math.ceil(f.hp), f.x, y - 4);
    }
    if (!f.ai) { c.lineWidth = 3.5; c.strokeStyle = f.sp >= 1 ? '#ffd60a' : 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(f.x, f.y + 8, 20, 5, 0, 0, TAU * f.sp); c.stroke(); }
  }
  function draw() {
    const c = G.c, m = G.m;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#05040f'; c.fillRect(0, 0, G.cw, G.ch);
    const k = Math.min(G.cw / VW, G.ch / VH), ox = (G.cw - VW * k) / 2, oy = (G.ch - VH * k) / 2, sh = G.shake;
    c.setTransform(k, 0, 0, k, ox + (Math.random() - .5) * sh * k, oy + (Math.random() - .5) * sh * k);
    c.save(); c.beginPath(); c.rect(0, 0, VW, VH); c.clip();
    // الكاميرا تقترب حين يتقارب المقاتلون
    const live = G.fighters.filter((f) => !f.out && f.y < VH + 40);
    let z = 1.15, mx = VW / 2, my = VH / 2;
    if (live.length) {
      const xs = live.map((f) => f.x), ys = live.map((f) => f.y - 60); if (G.ball) { xs.push(G.ball.x); ys.push(G.ball.y); }
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      z = clamp(Math.min(VW / (x1 - x0 + 330), VH / (y1 - y0 + 260)), 1, G.mode === 'ball' ? 1.15 : 1.65); mx = (x0 + x1) / 2; my = (y0 + y1) / 2;
    }
    const cam = G.cam || (G.cam = { z, x: mx, y: my });
    cam.z += (z - cam.z) * .05; cam.x += (mx - cam.x) * .08; cam.y += (my - cam.y) * .08;
    const px = clamp(cam.x, VW / 2 / cam.z, VW - VW / 2 / cam.z), py = clamp(cam.y, VH / 2 / cam.z, VH - VH / 2 / cam.z);
    c.translate(VW / 2, VH / 2); c.scale(cam.z, cam.z); c.translate(-px, -py);
    c.drawImage(G.bg, 0, 0);
    (m.gears || []).forEach(([x, y, r]) => gear(c, x, y, r, '#c9d1e6', G.t * 2));
    (m.spikes || []).forEach(([x, y, w]) => { for (let i = 0; i < w; i += 22) poly(c, [[x + i, y + 30], [x + i + 11, y - 8], [x + i + 22, y + 30]], '#d9dee8'); });
    (m.pools || []).forEach(([x, y, w, h, kind]) => { c.fillStyle = kind === 'water' ? 'rgba(31,127,181,.9)' : '#ff6a1a'; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= w; i += 10) c.lineTo(x + i, y + 14 + Math.sin((x + i) * .08 + G.t * 3) * 4); c.lineTo(x + w, y + h); c.fill(); });
    (m.saws || []).forEach((sw, i) => { const x = sawX(sw, i); c.save(); c.translate(x, sw[1]); c.rotate(G.t * 12); for (let k = 0; k < 10; k++) { c.rotate(TAU / 10); poly(c, [[18, -8], [34, 0], [18, 8]], '#d9dee8', 2); } disc(c, 0, 0, 22, '#aab3c9'); disc(c, 0, 0, 6, '#453a66'); c.restore(); });
    (m.cannons || []).forEach(([x, y, d]) => { c.save(); c.translate(x, y); c.scale(d, 1); rr(c, -22, -17, 56, 34, 12, '#3c3760'); rr(c, 26, -20, 12, 40, 4, '#23232f'); disc(c, -8, 20, 13, '#8a5636'); c.restore(); });
    G.plats.forEach((p) => { if (p.temp) { rr(c, p.x, p.y, p.w, 18, 9, p.owner.col, 3); rr(c, p.x + 6, p.y + 4, p.w - 12, 4, 2, 'rgba(255,255,255,.7)', 0); return; } if (p.gone) return; if (p.crack) { c.save(); c.translate((Math.random() - .5) * 3, 0); plat(c, p, m, G.t); c.restore(); } else plat(c, p, m, G.t); });
    if (m.zapper) { const [x, y, w, h] = m.zapper, on = zapOn(), warn = G.t % 4 > 2; for (let i = 0; i < 5; i++) { const xx = x + 10 + i * (w - 20) / 4; if (on) line(c, [[xx, y], [xx + 10 - rnd(20), y + h * .33], [xx - 10 + rnd(20), y + h * .66], [xx, y + h]], '#fff27a', 3); else if (warn) disc(c, xx, y + h, 4 + rnd(4), '#fff27a', 0); } }
    if (m.laser) m.laser.forEach((x) => { const on = laserOn(), warn = G.t % 5 > 2.7; rr(c, x - 16, 0, 32, 20, 5, '#453a66'); if (on) { c.fillStyle = 'rgba(255,60,120,.45)'; c.fillRect(x - 12, 20, 24, VH); c.fillStyle = '#fff'; c.fillRect(x - 3, 20, 6, VH); } else if (warn) { c.fillStyle = 'rgba(255,60,120,.5)'; c.fillRect(x - 1, 20, 2, VH); } });
    if (G.mode === 'ball') [0, 1].forEach((t) => { const x = t ? VW - 34 : 0; c.fillStyle = COL[t] + '44'; c.fillRect(x, 300, 34, 205); for (let y = 310; y < 500; y += 22) line(c, [[x, y], [x + 34, y]], '#fff', 1); rr(c, x, 292, 34, 12, 4, COL[t]); });
    G.rings.forEach((r) => { c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.strokeStyle = 'rgba(255,255,255,' + r.t * 1.8 + ')'; c.lineWidth = 7; c.stroke(); });
    G.corpses.forEach((q) => { const p = q.pts.map((a) => [a.x, a.y]); c.globalAlpha = .92; [[1, 7], [1, 8], [2, 3, 4], [2, 5, 6], [1, 2]].forEach((ids) => line(c, ids.map((i) => p[i]), q.col, 8 * q.s)); head(c, q, p[0][0], p[0][1], 16 * q.s, q.col, Math.atan2(p[0][1] - p[1][1], p[0][0] - p[1][0]) + Math.PI / 2); c.globalAlpha = 1; });
    G.fighters.forEach((f) => { if (!f.out) drawFighter(c, f); });
    if (G.ball) { const b = G.ball; c.save(); c.translate(b.x, b.y); c.rotate(b.x / 24); disc(c, 0, 0, b.r, '#fff'); poly(c, [[0, -9], [9, -2], [5, 8], [-5, 8], [-9, -2]], INK, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; disc(c, Math.cos(a) * 17, Math.sin(a) * 17, 4, INK, 0); } c.restore(); }
    G.shots.forEach((s) => {
      c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx));
      if (s.type === 'arrow') { line(c, [[-22, 0], [8, 0]], '#d9a066', 2.5); poly(c, [[6, -6], [18, 0], [6, 6]], '#ff4d5e', 2); }
      else if (s.type === 'bolt') { rr(c, -14, -5, 28, 10, 5, '#8fe9ff', 2.5); }
      else if (s.type === 'star' || s.type === 'boom') { c.rotate(s.t * 18); c.translate(s.type === 'boom' ? -20 : -14, 0); s.w.draw(c); }
      else if (s.type === 'bomb') { c.rotate(s.t * 8); c.translate(-18, 0); s.w.draw(c); if (Math.floor(s.t * 10) % 2 && s.t > .7) disc(c, 18, 0, 15, 'rgba(255,60,60,.6)', 0); }
      else if (s.type === 'rocket') { rr(c, -18, -7, 30, 14, 5, '#c9d1e6'); poly(c, [[12, -7], [24, 0], [12, 7]], '#ff4d5e'); poly(c, [[-18, -5], [-30 - rnd(8), 0], [-18, 5]], '#ffd23f', 0); }
      else if (s.type === 'card') { c.rotate(s.t * 14); rr(c, -9, -13, 18, 26, 3, '#fff', 2); disc(c, 0, 0, 5, ['#ff4d5e', '#2f9bff', '#2fc765'][s.card], 0); }
      else if (s.type === 'hook') { c.setTransform(c.getTransform()); const o = s.owner.rag && s.owner.rag.rh; c.rotate(-Math.atan2(s.vy, s.vx)); if (o) line(c, [[0, 0], [o.x - s.x, o.y - s.y]], '#d9a066', 2); disc(c, 0, 0, 7, '#c9d1e6', 2.5); }
      else if (s.type === 'orb') { disc(c, 0, 0, 14, 'rgba(176,120,255,.45)', 0); disc(c, 0, 0, 8, '#c9a2ff', 2); }
      else if (s.type === 'tornado') { c.rotate(-Math.atan2(s.vy, s.vx)); c.strokeStyle = '#eaf6ff'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(Math.sin(G.t * 14 + i) * 5, 40 - i * 16, 10 + i * 5, 6, 0, 0, TAU); c.stroke(); } }
      else if (s.type === 'fist') { disc(c, 0, 0, 30, '#e8303f'); disc(c, -6, -20, 12, '#e8303f'); rr(c, -40, -12, 16, 24, 4, '#fff'); }
      else if (s.type === 'wave') { c.strokeStyle = s.col; c.lineWidth = 9; c.beginPath(); c.arc(-16, 0, 28, -1.1, 1.1); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }
      else disc(c, 0, 0, 9, '#e8f8ff');
      c.restore();
    });
    const lava = m.water || (m.lava ? G.lava : 0);
    if (lava) { c.fillStyle = m.water ? 'rgba(31,127,181,.88)' : '#ff6a1a'; c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= VW + 20; x += 20) c.lineTo(x, lava + Math.sin(x * .03 + G.t * 2.4) * 7); c.lineTo(VW, VH); c.fill(); for (let i = 0; i < 12; i++) disc(c, (i * 83 + G.t * 20) % VW, lava + 20 + (i % 3) * 12, 5, m.water ? '#bfeaff' : '#ffd23f', 0); }
    G.parts.forEach((p) => { if (p.label) { c.font = '900 20px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = INK; c.strokeText(p.label, p.x, p.y); c.fillStyle = p.col; c.fillText(p.label, p.x, p.y); } else if (p.txt != null) { c.font = '900 22px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = INK; c.strokeText('-' + p.txt, p.x, p.y); c.fillStyle = '#ffd23f'; c.fillText('-' + p.txt, p.x, p.y); } else disc(c, p.x, p.y, p.r, p.col, p.rock ? 3 : 0); });
    c.restore(); c.save();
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
    if (G) { draw(); G.fighters.forEach((f) => { if (f.stick) f.stick.classList.toggle('ready', f.sp >= 1); }); G.raf = requestAnimationFrame(frame); }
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
      base.style.setProperty('--c', f.col); f.stick = base;
      let pid = null, ox = 0, oy = 0;
      const R = 42;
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
    const df = section(tr(['مستوى الذكاء', 'Niveau de l’IA', 'AI level']), 'row levels');
    for (let n = 1; n <= 9; n++) btn(df, 'chip', cfg.level === n, () => { cfg.level = n; }).textContent = n;
    const opt = section(tr(['إعدادات المعركة', 'Réglages du combat', 'Battle settings']), 'row wrap');
    btn(opt, 'chip', cfg.ko, () => { cfg.ko = !cfg.ko; }).textContent = tr(['السقوط في الماء أو الحمم يقتل', 'Eau et lave mortelles', 'Water and lava kill']);
    [[1, ['جاذبية عادية', 'Gravité normale', 'Normal gravity']], [.6, ['خفيفة', 'Légère', 'Low']], [.32, ['فضائية', 'Spatiale', 'Space']]].forEach(([g, n]) => { btn(opt, 'chip', cfg.grav === g, () => { cfg.grav = g; }).textContent = tr(n); });
    const ch = section(tr(['الشخصيات', 'Personnages', 'Characters']), 'row chars');
    for (let i = 0; i < cfg.humans; i++) {
      const b = btn(ch, 'char', false, () => { const a = Fx.parts.a, k = a.indexOf(looks[i].a); looks[i] = Fx.clean({ a: a[(k + 1) % a.length] }, i + 1); save('games_av', looks); });
      b.style.setProperty('--c', COL[i]); const s = el('span'); s.innerHTML = Fx.svg(looks[i], 'idle', 80, 1); b.append(s, el('small', '', tr(['اضغط للتغيير', 'Toucher pour changer', 'Tap to change'])));
    }
    const HATN = { none: ['بلا', 'Aucun', 'None'], ninja: ['نينجا', 'Ninja', 'Ninja'], pirate: ['قرصان', 'Pirate', 'Pirate'], knight: ['فارس', 'Chevalier', 'Knight'], crown: ['تاج', 'Couronne', 'Crown'], wizard: ['ساحر', 'Magicien', 'Wizard'], viking: ['فايكنغ', 'Viking', 'Viking'], cowboy: ['راعي بقر', 'Cow-boy', 'Cowboy'], mask: ['قناع', 'Masque', 'Mask'], halo: ['هالة', 'Auréole', 'Halo'] };
    for (let i = 0; i < cfg.humans; i++) {
      const st = style(i);
      const cols = section(tr(['لون اللاعب ', 'Couleur du joueur ', 'Colour, player ']) + (i + 1), 'row wrap');
      SWATCH.forEach((col) => { const b = btn(cols, 'swatch', st.col === col, () => { st.col = col; }); b.style.background = col; b.setAttribute('aria-label', col); });
      const hats = section(tr(['الرأس والقبعة', 'Tête et chapeau', 'Head and hat']), 'strip');
      btn(hats, 'chip small', st.head === 'stick', () => { st.head = st.head === 'stick' ? 'av' : 'stick'; }).textContent = tr(['رأس ستيكمان', 'Tête stickman', 'Stickman head']);
      HATS.forEach((h) => { btn(hats, 'chip small', st.hat === h, () => { st.hat = h; }).textContent = tr(HATN[h]); });
    }
    for (let i = 0; i < cfg.humans; i++) {
      const list = section(tr(['سلاح اللاعب ', 'Arme du joueur ', 'Weapon, player ']) + (i + 1), 'strip w' + i);
      [-1].concat(WEAPONS.map((w, k) => k)).forEach((k) => { const b = btn(list, 'weapon', cfg.weapon[i] === k, () => { cfg.weapon[i] = k; }); if (k < 0) b.append(el('i', '', '?'), el('small', '', tr(['عشوائي', 'Au hasard', 'Random']))); else { const cv = el('canvas'); weaponIcon(cv, k); b.append(cv, el('small', '', tr(WEAPONS[k].n))); } });
    }
    const maps = section(tr(['الخريطة', 'Carte', 'Map']), 'grid');
    [-1].concat(MAPS.map((m, k) => k)).forEach((k) => { const b = btn(maps, 'map', cfg.map === k, () => { cfg.map = k; }); if (k < 0) b.append(el('i', '', '?'), el('small', '', tr(['عشوائي', 'Au hasard', 'Random']))); else b.append(thumbs[k] || (thumbs[k] = mapThumb(k)), el('small', '', tr(MAPS[k].n))); });
    const ed = el('button', 'chip wide', tr(['محرر الخرائط: اصنع حلبتك', 'Éditeur de cartes', 'Map editor'])); ed.type = 'button';
    ed.addEventListener('click', () => window.DuelEditor.open(() => { thumbs[MAPS.findIndex((m) => m.custom)] = null; cfg.map = MAPS.findIndex((m) => m.custom); menu(); }));
    box.append(ed);
    // إبقاء السلاح المختار ظاهراً
    box.querySelectorAll('.strip .on').forEach((b) => { const s = b.parentNode; s.scrollLeft = b.offsetLeft - s.clientWidth / 2 + b.clientWidth / 2; });
  }
  const thumbs = [];
  setLevel(); style(0); style(1);
  document.title = 'VoltBuzz - ' + tr(['المبارزة الأعظم', 'Le duel suprême', 'The supreme duel']);
  $('title').textContent = tr(['المبارزة الأعظم', 'Le duel suprême', 'The supreme duel']);
  $('go').textContent = tr(['ابدأ المعركة', 'Combattre', 'Fight']);
  $('how').textContent = tr(['عصا واحدة: حرّكها لتتحرك ويتبعها سلاحك. ارفعها للقفز، اخفضها للدرع، وأفلتها لتطلق ضربة سلاحك الخاصة.', 'Un joystick : bouger, haut pour sauter, bas pour le bouclier, relâcher pour l’attaque spéciale.', 'One joystick: move, up to jump, down for shield, release for your weapon’s special move.']);
  $('go').addEventListener('click', () => { SFX.tap(); start(); });
  $('pause').addEventListener('click', pause);
  $('mute').addEventListener('click', () => { muted = !muted; localStorage.setItem('games_mute', muted ? '1' : '0'); $('mute').classList.toggle('off', muted); });
  $('mute').classList.toggle('off', muted);
  looks.forEach(headImg);
  menu();
  window.Duel = { get state() { return G; }, sim(sec) { for (let i = 0; i < sec * 90 && G; i++) step(1 / 90); if (G) draw(); }, cfg, start, quit, WEAPONS, MAPS };
})();
