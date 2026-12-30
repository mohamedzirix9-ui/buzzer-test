/* متعدد الألعاب: لاعبان على هاتف واحد. اللاعب 1 أسفل الشاشة، اللاعب 2 أعلاها. */
(function () {
  'use strict';
  const L = Math.max(0, ['ar', 'fr', 'en'].indexOf(C.lang));
  const tr = (a) => a[L];
  const D = {
    title: ['متعدد الألعاب', 'Jeux à deux', 'Two-player games'],
    sub: ['لاعبان، هاتف واحد، وجهاً لوجه', 'Deux joueurs, un téléphone, face à face', 'Two players, one phone, face to face'],
    cup: ['الكأس', 'La coupe', 'The cup'],
    cupSub: ['ألعاب عشوائية، وأول من يفوز بثلاث يتوّج', 'Jeux au hasard, le premier à 3 victoires gagne', 'Random games, first to 3 wins'],
    ready: ['ابدأ', 'Commencer', 'Start'], again: ['مرة أخرى', 'Rejouer', 'Play again'], back: ['كل الألعاب', 'Tous les jeux', 'All games'],
    next: ['اللعبة التالية', 'Jeu suivant', 'Next game'], resume: ['متابعة', 'Reprendre', 'Resume'], paused: ['توقف مؤقت', 'Pause', 'Paused'],
    win: ['فزت!', 'Gagné !', 'You win!'], lose: ['خسرت', 'Perdu', 'You lose'], draw: ['تعادل', 'Égalité', 'Draw'], champ: ['بطل الكأس!', 'Champion !', 'Champion!'],
    first: ['أول من يصل إلى', 'Le premier à', 'First to'],
    pick: ['اختر لعبة', 'Choisis un jeu', 'Pick a game'], choose: ['اختر شخصيتك', 'Choisis ton personnage', 'Pick your character'],
    pl1: ['اللاعب 1', 'Joueur 1', 'Player 1'], pl2: ['اللاعب 2', 'Joueur 2', 'Player 2'], animals: ['حيوانات', 'Animaux', 'Animals'], men: ['رجال', 'Hommes', 'Men'], women: ['نساء', 'Femmes', 'Women'], pull: ['اسحب!', 'Tire !', 'Pull!'],
    turn: ['دورك', 'À toi', 'Your turn'], other: ['دور خصمك', 'À l’adversaire', 'Opponent’s turn'],
    wait: ['انتظر…', 'Attends…', 'Wait…'], tap: ['اضغط!', 'Tape !', 'Tap!'], early: ['ضغطت مبكراً', 'Trop tôt', 'Too early'], match: ['متطابقان!', 'Pareil !', 'Match!']
  };
  const t = (k) => tr(D[k]);
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- الأصوات ----------
  let ac = null, muted = false;
  try { muted = localStorage.getItem('games_mute') === '1'; } catch (e) {}
  function beep(f, d, type, delay) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + (delay || 0);
      o.type = type || 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.18, s); g.gain.exponentialRampToValueAtTime(.001, s + (d || .1));
      o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + (d || .1));
    } catch (e) {}
  }
  const SFX = { tap: () => beep(520, .05), good: () => { beep(660, .1); beep(990, .16, 'triangle', .09); }, bad: () => beep(150, .25, 'sawtooth'), go: () => beep(880, .2, 'square'), hit: () => beep(330, .05, 'square'), win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, .2, 'triangle', i * .12)) };

  // ---------- شخصيات اللاعبين ----------
  let looks = [Fx.clean({ a: 'fox' }, 1), Fx.clean({ a: 'panda' }, 2)];
  try { const v = JSON.parse(localStorage.getItem('games_av')); if (Array.isArray(v)) looks = [Fx.clean(v[0], 1), Fx.clean(v[1], 2)]; } catch (e) {}
  // الوجه فقط: نقص الرسم على الرأس
  const crop = (svg) => svg.replace(/viewBox="[^"]*"/, 'viewBox="14 -2 172 172"').replace(/ (width|height)="[^"]*"/g, '');
  const headSvg = (av, mood) => crop(Fx.svg(av, mood || 'idle', 200, 1));
  const face = (who, mood, cls) => { const n = el('div', 'av ' + (cls || '')); n.innerHTML = headSvg(looks[who], mood); return n; };
  const art = (svg, cls, tag) => { const n = el(tag || 'div', cls); n.innerHTML = svg; return n; };

  // ---------- محرك المباراة ----------
  const arena = $('arena');
  let G = null;      // اللعبة الجارية
  let cup = null;    // { wins:[0,0], last }

  function stop() {
    if (!G) return;
    G.dead = true;
    G.timers.forEach(clearTimeout); G.timers.clear();
    cancelAnimationFrame(G.raf);
    G = null;
    arena.textContent = '';
  }
  function open(game) {
    stop();
    arena.dataset.game = game.id;
    $('menu').hidden = true; $('play').hidden = false;
    const g = G = { def: game, score: [0, 0], timers: new Set(), raf: 0, paused: false, over: false, dead: false, queue: [] };
    // كل المؤقتات تتوقف مع الإيقاف المؤقت وتُمسح مع الخروج
    g.later = (fn, ms) => {
      const id = setTimeout(() => { g.timers.delete(id); if (g.dead) return; if (g.paused) g.queue.push(fn); else fn(); }, ms);
      g.timers.add(id); return id;
    };
    g.loop = (fn) => {
      let last = 0;
      const step = (now) => {
        if (g.dead) return;
        const dt = last ? Math.min(.034, (now - last) / 1000) : 0; last = now;
        fn(g.paused || g.over ? 0 : dt);
        g.raf = requestAnimationFrame(step);
      };
      g.raf = requestAnimationFrame(step);
    };
    g.point = (who, after) => {
      if (g.over) return;
      g.score[who]++; paintScore(); flash(who); SFX.good();
      if (g.score[who] >= game.goal) return g.finish(who);
      if (after) g.later(after, 900);
    };
    g.finish = (who) => { if (g.over) return; g.over = true; g.later(() => result(who), 700); };
    g.setScore = (a, b) => { g.score = [a, b]; paintScore(); };
    g.mute = () => muted;
    intro(g);
  }
  function quit() { stop(); cup = null; $('play').hidden = true; $('menu').hidden = false; }

  // اللوحة: منطقة اللاعب 2 ثم الشريط ثم منطقة اللاعب 1 (أو ساحة وسطى)
  function layout(kind) {
    arena.textContent = '';
    const z = [el('div', 'zone p1'), el('div', 'zone p2')];
    const bar = el('div', 'bar'), score = el('div', 'score');
    const exit = art(Art.icon.x, 'round', 'button'), pause = art(Art.icon.pause, 'round', 'button');
    exit.type = pause.type = 'button'; exit.setAttribute('aria-label', 'exit'); pause.setAttribute('aria-label', 'pause');
    exit.addEventListener('click', quit);
    pause.addEventListener('click', pauseMenu);
    bar.append(exit, score, pause);
    let mid = null;
    if (kind === 'split') arena.append(z[1], bar, z[0]);
    else {
      mid = el('div', 'mid');
      const cls = kind === 'ctl' ? 'ctl' : 'strip';
      z[0].classList.add(cls); z[1].classList.add(cls);
      arena.append(z[1], bar, mid, z[0]);
    }
    paintScore();
    return { z, mid, bar };
  }
  function paintScore() {
    const s = arena.querySelector('.score');
    if (!s || !G) return;
    s.innerHTML = '';
    s.append(el('b', '', G.score[1]), el('span', '', '/ ' + G.def.goal), el('b', '', G.score[0]));
  }
  function flash(who) {
    const p = el('div', 'pop'), a = el('div'), b = el('div');
    (who === 1 ? a : b).append(face(who, 'happy'));
    p.append(a, b); arena.append(p);
    setTimeout(() => p.remove(), 800);
  }
  // لوحة فوق الساحة: نسختان متقابلتان حتى يقرأها اللاعبان
  function veil(build) {
    const v = el('div', 'veil'); v.dir = L === 0 ? 'rtl' : 'ltr';
    [1, 0].forEach((who) => { const z = el('div', 'zone p' + (who + 1)); build(z, who); v.append(z); });
    arena.append(v);
    return v;
  }
  function button(label, cls, fn) { const b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function intro(g) {
    arena.textContent = '';
    const d = g.def;
    const v = veil((z) => {
      z.append(art(Art.cover(d.id), 'cover'), el('h2', '', tr(d.name)), el('p', '', tr(d.help)), el('p', '', t('first') + ' ' + d.goal),
        button(t('ready'), 'go', () => { v.remove(); SFX.go(); C.awake(); d.start(g, layout(d.layout)); }),
        button(t('back'), '', quit));
    });
  }
  function pauseMenu() {
    const g = G;
    if (!g || g.paused || g.over) return;
    g.paused = true;
    const v = veil((z) => z.append(el('h2', '', t('paused')), button(t('resume'), 'go', () => {
      v.remove(); g.paused = false;
      g.queue.splice(0).forEach((fn) => g.later(fn, 300));
    }), button(t('back'), '', quit)));
  }
  function result(who) {   // who: 0 أو 1، و -1 للتعادل
    const g = G;
    SFX.win();
    if (cup && who >= 0) cup.wins[who]++;
    const champ = cup && who >= 0 && cup.wins[who] >= 3;
    veil((z, me) => {
      const mine = who === me;
      if (champ && mine) z.append(art(Art.trophy(), 'cupico'));
      z.append(face(me, who < 0 ? 'idle' : mine ? 'happy' : 'sad', 'big2'),
        el('h2', '', who < 0 ? t('draw') : mine ? (champ ? t('champ') : t('win')) : t('lose')),
        el('p', '', cup ? t('cup') + ': ' + cup.wins[me] + ' – ' + cup.wins[1 - me] : g.score[me] + ' – ' + g.score[1 - me]));
      if (cup && !champ) z.append(button(t('next'), 'go', nextCup));
      else z.append(button(t('again'), 'go', () => { if (champ) { cup = { wins: [0, 0] }; nextCup(); } else open(g.def); }));
      z.append(button(t('back'), '', quit));
    });
  }
  function nextCup() {
    let d;
    do d = GAMES[rnd(GAMES.length)]; while (d.id === cup.last);
    cup.last = d.id;
    open(d);
  }

  // ---------- ألعاب المنطقتين ----------
  function pads(z) {
    return [0, 1].map((i) => { const b = el('button', 'pad'); b.type = 'button'; const m = el('div', 'msg'); z[i].append(m, b); return { b, m }; });
  }
  const press = (node, fn) => node.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(e); });

  function tug(g, ui) {
    const mid = el('div', 'mid'), rope = el('div', 'rope'), knot = el('i');
    mid.style.flex = '0 0 30%'; rope.append(knot); mid.append(rope);
    arena.querySelector('.bar').after(mid);
    const P = pads(ui.z);
    let pos = 0, busy = false;
    const draw = () => { knot.style.top = (50 + pos * 4.2) + '%'; };
    const reset = () => { pos = 0; busy = false; draw(); };
    P.forEach((p, i) => {
      p.b.append(face(i, 'idle'), el('span', '', t('pull')));
      press(p.b, () => {
        if (busy || g.paused || g.over) return;
        pos += i === 0 ? 1 : -1; SFX.tap(); draw();
        if (Math.abs(pos) >= 10) { busy = true; g.point(pos > 0 ? 0 : 1, reset); }
      });
    });
    reset();
  }

  function reflex(g, ui) {
    const P = pads(ui.z);
    let state = 'idle', round = 0;
    const paint = (cls, msg) => P.forEach((p) => { p.b.className = 'pad ' + cls; p.m.textContent = msg; p.b.innerHTML = Art.light(cls === 'live' ? 2 : 0); if (cls === 'live') p.b.append(el('span', '', t('tap'))); });
    function next() {
      const n = ++round; state = 'wait'; paint('wait', t('wait'));
      g.later(() => { if (n !== round || state !== 'wait') return; state = 'live'; paint('live', t('tap')); SFX.go(); }, 1500 + rnd(3000));
    }
    P.forEach((p, i) => press(p.b, () => {
      if (g.paused || g.over || (state !== 'wait' && state !== 'live')) return;
      const early = state === 'wait';
      state = 'done';
      if (early) { p.m.textContent = t('early'); SFX.bad(); g.point(1 - i, next); } else g.point(i, next);
    }));
    next();
  }

  // سؤال بثلاثة أجوبة لكل لاعب: الخطأ يقفلك حتى الجولة التالية
  function choiceGame(make) {
    return (g, ui) => {
      const P = [0, 1].map((i) => { const q = el('div', 'big'), o = el('div', 'opts'), m = el('div', 'msg'); ui.z[i].append(q, m, o); return { q, o, m }; });
      let done = false, locked = [false, false];
      function next() {
        const r = make(); done = false; locked = [false, false];
        P.forEach((p, i) => {
          p.q.textContent = r.q || ''; p.q.hidden = !r.q; p.q.style.color = r.color || ''; p.m.textContent = ''; p.o.textContent = '';
          if (!p.f) { p.f = face(i, 'idle'); ui.z[i].prepend(p.f); }
          shuffle(r.opts.slice()).forEach((opt) => {
            const b = opt.svg ? art(opt.svg, '', 'button') : el('button', '', opt.label); b.type = 'button';
            if (opt.bg) b.style.background = opt.bg;
            press(b, () => {
              if (done || locked[i] || g.paused || g.over) return;
              if (opt.ok) { done = true; g.point(i, next); return; }
              locked[i] = true; SFX.bad(); p.m.textContent = t('lose');
              p.o.querySelectorAll('button').forEach((x) => { x.disabled = true; });
              if (locked[0] && locked[1]) { done = true; g.later(next, 800); }
            });
            p.o.append(b);
          });
        });
      }
      next();
    };
  }
  const math = choiceGame(() => {
    const kind = rnd(3);
    let a = 2 + rnd(18), b = 2 + rnd(18), r, s;
    if (kind === 0) { r = a + b; s = '+'; } else if (kind === 1) { if (b > a) [a, b] = [b, a]; r = a - b; s = '−'; } else { a = 2 + rnd(8); b = 2 + rnd(8); r = a * b; s = '×'; }
    const set = new Set([r]);
    while (set.size < 3) { const w = r + (rnd(2) ? 1 : -1) * (1 + rnd(5)); if (w >= 0) set.add(w); }
    return { q: '\u200E' + a + ' ' + s + ' ' + b, opts: [...set].map((v) => ({ label: v, ok: v === r })) };
  });
  const INK = [['#ef4444', ['أحمر', 'Rouge', 'Red']], ['#3b82f6', ['أزرق', 'Bleu', 'Blue']], ['#22c55e', ['أخضر', 'Vert', 'Green']], ['#eab308', ['أصفر', 'Jaune', 'Yellow']]];
  // اضغط لون الحبر لا معنى الكلمة
  const colors = choiceGame(() => {
    const ink = rnd(4); let word = rnd(4); if (word === ink) word = (word + 1) % 4;
    const others = shuffle([0, 1, 2, 3].filter((k) => k !== ink && k !== word)).slice(0, 1);
    return { q: tr(INK[word][1]), color: INK[ink][0], opts: [ink, word, ...others].map((k) => ({ label: '', bg: INK[k][0], ok: k === ink })) };
  });
  // ثلاث شخصيات، واحدة منها تختلف في تفصيلة واحدة
  const odd = choiceGame(() => {
    const P_ = Fx.parts, pick = (l) => l[rnd(l.length)];
    const base = Fx.clean({ a: pick(['cat', 'dog', 'panda', 'fox', 'koala', 'frog', 'bear', 'penguin', 'rabbit', 'lion']), h: pick(['cap', 'crown', 'grad', 'beanie', 'wizard', 'party', 'none']), g: pick(['none', 'round', 'sun', 'star']), c: 'shirt' }, 1);
    const key = pick(['h', 'g', 'a']);
    const list = key === 'a' ? ['cat', 'dog', 'panda', 'fox', 'koala', 'frog', 'bear', 'penguin'] : key === 'h' ? ['cap', 'crown', 'grad', 'beanie', 'wizard', 'party', 'none'] : ['none', 'round', 'sun', 'star', 'heart'];
    const other = Object.assign({}, base); do other[key] = pick(list); while (other[key] === base[key] || !P_[key].includes(other[key]));
    return { q: '', opts: [{ svg: headSvg(base), ok: false }, { svg: headSvg(base), ok: false }, { svg: headSvg(other), ok: true }] };
  });

  function twins(g, ui) {
    const P = [0, 1].map((i) => { const c = el('div', 'fruit'), m = el('div', 'msg'), b = el('button', 'pad', t('match')); b.type = 'button'; ui.z[i].append(c, m, b); return { c, m, b }; });
    let same = false, busy = false, round = 0, last = [-1, -1];
    function deal() {
      const n = ++round; busy = false;
      let a = rnd(5), b = Math.random() < .3 ? a : rnd(5);
      if (a === last[0] && b === last[1]) b = (b + 1) % 5;
      last = [a, b]; same = a === b;
      [a, b].forEach((v, i) => { const n = P[i].c; n.innerHTML = Art.fruit[v]; });
      P.forEach((p) => { p.m.textContent = ''; p.b.disabled = false; });
      SFX.tap();
      g.later(() => { if (n === round && !busy) deal(); }, same ? 2200 : 1100);
    }
    P.forEach((p, i) => press(p.b, () => {
      if (busy || p.b.disabled || g.paused || g.over) return;
      if (same) { busy = true; round++; g.point(i, deal); } else { p.b.disabled = true; p.m.textContent = t('lose'); SFX.bad(); }
    }));
    deal();
  }

  // ---------- ألعاب اللوحة ----------
  function turns(ui) {
    const m = [0, 1].map((i) => { const n = el('div', 'msg'); ui.z[i].append(face(i, 'idle'), n); return n; });
    return (who) => m.forEach((n, i) => { n.textContent = i === who ? t('turn') : t('other'); ui.z[i].classList.toggle('turn', i === who); });
  }
  const fit = (mid, ratio) => Math.floor(Math.min(mid.clientWidth - 20, (mid.clientHeight - 16) * ratio));

  function xo(g, ui) {
    const say = turns(ui), grid = el('div', 'grid');
    grid.style.gridTemplateColumns = 'repeat(3,1fr)'; grid.style.width = fit(ui.mid, 1) + 'px';
    ui.mid.append(grid);
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let b, who, start = 0, busy;
    const cells = Array.from({ length: 9 }, (_, i) => {
      const c = el('button', 'cell'); c.type = 'button'; grid.append(c);
      press(c, () => {
        if (busy || b[i] !== null || g.paused || g.over) return;
        b[i] = who; c.innerHTML = who ? Art.omark : Art.xmark; c.classList.add(who ? 'b' : 'a'); SFX.tap();
        const line = LINES.find((l) => l.every((k) => b[k] === who));
        if (line) { busy = true; line.forEach((k) => cells[k].classList.add('win')); g.point(who, next); }
        else if (b.every((v) => v !== null)) { busy = true; g.later(next, 900); }
        else { who = 1 - who; say(who); }
      });
      return c;
    });
    function next() {
      b = Array(9).fill(null); busy = false; who = start; start = 1 - start; say(who);
      cells.forEach((c) => { c.textContent = ''; c.className = 'cell'; });
    }
    next();
  }

  function four(g, ui) {
    const say = turns(ui), grid = el('div', 'grid c4'), W = 7, H = 6;
    grid.style.gridTemplateColumns = 'repeat(7,1fr)'; grid.style.width = fit(ui.mid, 7 / 6) + 'px';
    ui.mid.append(grid);
    let b, who, start = 0, busy;
    const cells = Array.from({ length: W * H }, (_, i) => {
      const c = el('button', 'cell'); c.type = 'button'; grid.append(c);
      press(c, () => drop(i % W));
      return c;
    });
    function line(k) {
      const x = k % W, y = Math.floor(k / W);
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        const run = [k];
        [1, -1].forEach((s) => {
          for (let n = 1; n < 4; n++) {
            const X = x + dx * n * s, Y = y + dy * n * s;
            if (X < 0 || X >= W || Y < 0 || Y >= H || b[Y * W + X] !== who) break;
            run.push(Y * W + X);
          }
        });
        if (run.length >= 4) return run;
      }
      return null;
    }
    function drop(x) {
      if (busy || g.paused || g.over) return;
      let y = H - 1; while (y >= 0 && b[y * W + x] !== null) y--;
      if (y < 0) return;
      const k = y * W + x; b[k] = who; cells[k].classList.add(who ? 'b' : 'a'); SFX.hit();
      const l = line(k);
      if (l) { busy = true; l.forEach((n) => cells[n].classList.add('win')); g.point(who, next); }
      else if (b.every((v) => v !== null)) { busy = true; g.later(next, 900); }
      else { who = 1 - who; say(who); }
    }
    function next() { b = Array(W * H).fill(null); busy = false; who = start; start = 1 - start; say(who); cells.forEach((c) => { c.className = 'cell'; }); }
    next();
  }

  function memory(g, ui) {
    const say = turns(ui), grid = el('div', 'grid');
    grid.style.gridTemplateColumns = 'repeat(4,1fr)'; grid.style.width = fit(ui.mid, 4 / 5) + 'px';
    ui.mid.append(grid);
    const deck = shuffle(['lion', 'panda', 'fox', 'frog', 'octopus', 'owl', 'pig', 'koala', 'whale', 'chick'].flatMap((x) => [x, x]));
    let who = rnd(2), open = [], busy = false, left = 10;
    const pairs = [0, 0];
    say(who);
    deck.forEach((card) => {
      const c = art(Art.cardback, 'cell', 'button'); c.type = 'button'; grid.append(c);
      press(c, () => {
        if (busy || g.paused || g.over || open.some((o) => o.c === c) || c.dataset.done) return;
        c.innerHTML = headSvg(Fx.clean({ a: card, h: 'none', g: 'none' }, 1)); open.push({ c, card }); SFX.tap();
        if (open.length < 2) return;
        busy = true;
        const [a, b] = open;
        if (a.card === b.card) {
          g.later(() => {
            [a, b].forEach((o) => { o.c.dataset.done = 1; o.c.classList.add(who ? 'b' : 'a'); });
            pairs[who]++; left--; g.setScore(pairs[0], pairs[1]); SFX.good(); open = []; busy = false;
            if (!left || pairs[who] >= 6) g.finish(pairs[0] === pairs[1] ? -1 : pairs[0] > pairs[1] ? 0 : 1);
          }, 350);
        } else g.later(() => { a.c.innerHTML = b.c.innerHTML = Art.cardback; who = 1 - who; say(who); open = []; busy = false; }, 900);
      });
    });
  }

  function boxes(g, ui) {
    const say = turns(ui), board = el('div', 'dots'), N = 4;
    const size = fit(ui.mid, 1), gap = (size - 30) / N;
    board.style.width = board.style.height = size + 'px';
    ui.mid.append(board);
    let who = rnd(2), taken = 0;
    const score = [0, 0], edges = {}, sq = [];
    const at = (n) => 15 + n * gap;
    const put = (node, x, y, w, h) => { Object.assign(node.style, { left: x + 'px', top: y + 'px' }); if (w) { node.style.width = w + 'px'; node.style.height = h + 'px'; } board.append(node); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = el('em'); put(e, at(x) + 5, at(y) + 5, gap - 10, gap - 10); sq.push({ e, k: ['h' + x + ',' + y, 'h' + x + ',' + (y + 1), 'v' + x + ',' + y, 'v' + (x + 1) + ',' + y], done: false }); }
    function edge(key, cls, x, y, w, h) {
      const b = el('button', cls); b.type = 'button'; put(b, x, y, w, h);
      press(b, () => {
        if (edges[key] || g.paused || g.over) return;
        edges[key] = true; b.classList.add(who ? 'b' : 'a'); SFX.hit();
        let got = 0;
        sq.forEach((s) => { if (!s.done && s.k.every((k) => edges[k])) { s.done = true; s.e.className = who ? 'b' : 'a'; s.e.innerHTML = headSvg(looks[who], 'happy'); got++; } });
        if (got) {
          score[who] += got; taken += got; g.setScore(score[0], score[1]); SFX.good();
          if (taken === N * N || score[who] > N * N / 2) g.finish(score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1);
        } else { who = 1 - who; say(who); }
      });
    }
    for (let y = 0; y <= N; y++) for (let x = 0; x < N; x++) edge('h' + x + ',' + y, 'h', at(x), at(y) - 18, gap, 36);
    for (let y = 0; y < N; y++) for (let x = 0; x <= N; x++) edge('v' + x + ',' + y, 'v', at(x) - 18, at(y), 36, gap);
    for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) put(el('span'), at(x), at(y));
    say(who);
  }

  // ---------- ألعاب الساحة (رسم) ----------
  function field(g) {
    arena.querySelectorAll('.zone').forEach((z) => z.remove());
    const bar = arena.querySelector('.bar'), top = el('div', 'mid'), cv = el('canvas');
    bar.style.cssText = 'position:absolute;left:0;right:0;top:50%;margin-top:-27px;background:none;pointer-events:none';
    bar.querySelectorAll('button').forEach((b) => { b.style.pointerEvents = 'auto'; });
    bar.querySelector('.score').style.opacity = '.75';
    top.append(cv); arena.append(top, bar);
    const W = top.clientWidth, H = top.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d;
    const c = cv.getContext('2d'); c.scale(d, d);
    // كل إصبع يتحكم بمضرب النصف الذي بدأ فيه
    const fingers = new Map(), target = [null, null];
    const xy = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    cv.addEventListener('pointerdown', (e) => { const p = xy(e), who = p.y > H / 2 ? 0 : 1; fingers.set(e.pointerId, who); target[who] = p; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', (e) => { const who = fingers.get(e.pointerId); if (who != null) target[who] = xy(e); });
    ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, (e) => fingers.delete(e.pointerId)));
    return { c, W, H, target };
  }
  const col = (i) => (i ? '#ff8147' : '#22c3b0');
  function sprite(i) {
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(headSvg(looks[i]).replace('<svg ', '<svg width="200" height="200" '));
    return im;
  }
  const ink = '#2a1a3e';
  function disc(c, x, y, r, fill) { circle(c, x, y, r, fill); c.lineWidth = 3.5; c.strokeStyle = ink; c.stroke(); }
  function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
  function court(f) {
    const { c, W, H } = f;
    c.fillStyle = '#2d2a5e'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,129,71,.16)'; c.fillRect(0, 0, W, H / 2);
    c.fillStyle = 'rgba(34,195,176,.16)'; c.fillRect(0, H / 2, W, H / 2);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, H / 2 - 1, W, 2);
  }

  function pong(g) {
    const f = field(g), { c, W, H, target } = f, pw = W * .28, R = 11, faces = [sprite(0), sprite(1)];
    const pad = [{ x: W / 2, y: H - 40 }, { x: W / 2, y: 40 }];
    let ball = null, busy = false;
    function serve(to) {
      busy = false;
      ball = { x: W / 2, y: H / 2, vx: (Math.random() - .5) * W * .7, vy: (to ? -1 : 1) * H * .38, wait: .8 };
    }
    g.loop((dt) => {
      pad.forEach((p, i) => { if (target[i] && !g.paused) p.x = Math.max(pw / 2, Math.min(W - pw / 2, target[i].x)); });
      if (ball && dt) {
        if (ball.wait > 0) ball.wait -= dt;
        else {
          const py = ball.y;
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < R || ball.x > W - R) { ball.x = Math.max(R, Math.min(W - R, ball.x)); ball.vx *= -1; SFX.hit(); }
          pad.forEach((p, i) => {
            const edge = p.y + (i ? 7 + R : -7 - R), crossed = i ? py >= edge && ball.y <= edge && ball.vy < 0 : py <= edge && ball.y >= edge && ball.vy > 0;
            if (crossed && Math.abs(ball.x - p.x) <= pw / 2 + R) {
              ball.y = edge; ball.vy = -Math.sign(ball.vy) * Math.min(H * .95, Math.abs(ball.vy) * 1.07);
              ball.vx = (ball.x - p.x) / (pw / 2) * W * .75; SFX.hit();
            }
          });
          if (!busy && (ball.y < -R || ball.y > H + R)) {
            busy = true;
            const who = ball.y < 0 ? 0 : 1; ball = null;
            g.point(who, () => serve(1 - who));
          }
        }
      }
      court(f);
      pad.forEach((p, i) => { c.fillStyle = col(i); c.strokeStyle = ink; c.lineWidth = 3.5; c.beginPath(); c.roundRect(p.x - pw / 2, p.y - 9, pw, 18, 9); c.fill(); c.stroke(); });
      pad.forEach((p, i) => { if (faces[i].complete) c.drawImage(faces[i], p.x - 19, p.y - (i ? 36 : 2), 38, 38); });
      if (ball) disc(c, ball.x, ball.y, R, '#ffd23f');
    });
    serve(rnd(2));
  }

  function hockey(g) {
    const f = field(g), { c, W, H, target } = f, PR = Math.min(W, H) * .095, R = PR * .55, goal = W * .42, faces = [sprite(0), sprite(1)];
    const home = [{ x: W / 2, y: H * .84 }, { x: W / 2, y: H * .16 }];
    const m = home.map((p) => ({ x: p.x, y: p.y, vx: 0, vy: 0 }));
    let puck, busy;
    const serve = (to) => { busy = false; puck = { x: W / 2, y: H / 2 + (to ? -1 : 1) * H * .14, vx: 0, vy: 0 }; };
    g.loop((dt) => {
      if (dt) {
        m.forEach((p, i) => {
          const q = target[i];
          if (!q) return;
          const x = Math.max(PR, Math.min(W - PR, q.x)), y = i ? Math.max(PR, Math.min(H / 2 - PR, q.y)) : Math.max(H / 2 + PR, Math.min(H - PR, q.y));
          p.vx = (x - p.x) / dt; p.vy = (y - p.y) / dt; p.x = x; p.y = y;
        });
        if (puck) {
          const steps = 4, h = dt / steps;
          for (let s = 0; s < steps && puck; s++) {
            puck.x += puck.vx * h; puck.y += puck.vy * h;
            m.forEach((p) => {
              const dx = puck.x - p.x, dy = puck.y - p.y, d = Math.hypot(dx, dy) || 1, min = PR + R;
              if (d >= min) return;
              const nx = dx / d, ny = dy / d;
              puck.x = p.x + nx * min; puck.y = p.y + ny * min;
              const rel = (puck.vx - p.vx) * nx + (puck.vy - p.vy) * ny;
              if (rel < 0) { puck.vx -= 1.8 * rel * nx; puck.vy -= 1.8 * rel * ny; SFX.hit(); }
            });
            if (puck.x < R || puck.x > W - R) { puck.x = Math.max(R, Math.min(W - R, puck.x)); puck.vx *= -.92; }
            const inGoal = Math.abs(puck.x - W / 2) < goal / 2;
            if (!inGoal && (puck.y < R || puck.y > H - R)) { puck.y = Math.max(R, Math.min(H - R, puck.y)); puck.vy *= -.92; }
            const max = H * 1.6, v = Math.hypot(puck.vx, puck.vy);
            if (v > max) { puck.vx *= max / v; puck.vy *= max / v; }
            if (!busy && (puck.y < -R || puck.y > H + R)) {
              busy = true;
              const who = puck.y < 0 ? 0 : 1; puck = null;
              g.point(who, () => serve(1 - who));
            }
          }
          if (puck) { puck.vx *= .996; puck.vy *= .996; }
        }
      }
      court(f);
      c.fillStyle = '#000'; c.fillRect((W - goal) / 2, 0, goal, 8); c.fillRect((W - goal) / 2, H - 8, goal, 8);
      m.forEach((p, i) => { disc(c, p.x, p.y, PR, col(i)); disc(c, p.x, p.y, PR * .72, '#fffaf2'); if (faces[i].complete) c.drawImage(faces[i], p.x - PR * .68, p.y - PR * .68, PR * 1.36, PR * 1.36); });
      if (puck) disc(c, puck.x, puck.y, R, '#ffd23f');
    });
    serve(rnd(2));
  }

  // أثر الضوء: لا تصطدم بالجدار ولا بالأثر
  function trail(g, ui) {
    const P = [0, 1].map((i) => {
      const box = el('div', 'turnbtns'), a = art(Art.icon.left, '', 'button'), b = art(Art.icon.right, '', 'button'); a.type = b.type = 'button';
      box.append(a, b); ui.z[i].append(box); return [a, b];
    });
    const cv = el('canvas'); ui.mid.append(cv);
    const W = ui.mid.clientWidth, H = ui.mid.clientHeight, S = 10, nx = Math.floor(W / S), ny = Math.floor(H / S);
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let bikes, used, acc, wait, alive;
    function round() {
      used = new Set(); acc = 0; wait = 1.2; alive = true;
      bikes = [{ x: Math.floor(nx / 3), y: ny - 4, d: 0, turn: 0 }, { x: Math.floor(nx * 2 / 3), y: 3, d: 2, turn: 0 }];
      c.fillStyle = '#2d2a5e'; c.fillRect(0, 0, W, H);
      bikes.forEach(paint);
    }
    const paint = (b, i) => { used.add(b.x + ',' + b.y); c.fillStyle = col(i); c.fillRect(b.x * S + 1, b.y * S + 1, S - 2, S - 2); };
    P.forEach((btn, i) => btn.forEach((n, k) => press(n, () => { if (bikes && !g.paused) bikes[i].turn = k ? 1 : -1; })));
    g.loop((dt) => {
      if (!alive || !dt) return;
      if (wait > 0) { wait -= dt; return; }
      acc += dt;
      if (acc < .085) return;
      acc = 0;
      const next = bikes.map((b) => {
        b.d = (b.d + b.turn + 4) % 4; b.turn = 0;
        return { x: b.x + DIR[b.d][0], y: b.y + DIR[b.d][1] };
      });
      const clash = next[0].x === next[1].x && next[0].y === next[1].y;
      const dead = next.map((p) => clash || p.x < 0 || p.y < 0 || p.x >= nx || p.y >= ny || used.has(p.x + ',' + p.y));
      if (dead[0] || dead[1]) {
        alive = false; SFX.bad();
        if (dead[0] && dead[1]) g.later(round, 900); else g.point(dead[0] ? 1 : 0, round);
        return;
      }
      bikes.forEach((b, i) => { b.x = next[i].x; b.y = next[i].y; paint(b, i); });
    });
    round();
  }

  // ---------- القائمة ----------
  const GAMES = [
    { id: 'tug', goal: 3, layout: 'split', start: tug, name: ['شد الحبل', 'Tir à la corde', 'Tug of war'], help: ['اضغط بأسرع ما يمكن لتسحب العقدة نحوك.', 'Tape le plus vite possible pour tirer le nœud.', 'Tap as fast as you can to pull the knot to you.'] },
    { id: 'reflex', goal: 5, layout: 'split', start: reflex, name: ['الأسرع', 'Réflexe', 'Reflex'], help: ['انتظر اللون الأخضر ثم اضغط. من يستعجل يمنح النقطة لخصمه.', 'Attends le vert puis tape. Trop tôt : point pour l’autre.', 'Wait for green, then tap. Too early gives the point away.'] },
    { id: 'math', goal: 5, layout: 'split', start: math, name: ['الحساب السريع', 'Calcul rapide', 'Quick math'], help: ['أول جواب صحيح يأخذ النقطة. الخطأ يقفلك.', 'La première bonne réponse marque. Une erreur te bloque.', 'First right answer scores. A mistake locks you out.'] },
    { id: 'colors', goal: 5, layout: 'split', start: colors, name: ['فخ الألوان', 'Piège des couleurs', 'Colour trap'], help: ['اختر لون الحبر، لا ما تقوله الكلمة.', 'Choisis la couleur de l’encre, pas le mot.', 'Pick the ink colour, not what the word says.'] },
    { id: 'odd', goal: 5, layout: 'split', start: odd, name: ['المختلف', 'L’intrus', 'Odd one out'], help: ['اضغط الرمز الذي لا يشبه الآخرين.', 'Tape le symbole différent des autres.', 'Tap the symbol that is not like the others.'] },
    { id: 'twins', goal: 5, layout: 'split', start: twins, name: ['التوأم', 'Les jumeaux', 'Twins'], help: ['اضغط فقط حين تتطابق فاكهتك مع فاكهة خصمك.', 'Tape seulement quand les deux fruits sont pareils.', 'Tap only when both fruits are the same.'] },
    { id: 'hockey', goal: 5, layout: 'split', start: hockey, name: ['هوكي الطاولة', 'Air hockey', 'Air hockey'], help: ['حرّك مضربك بإصبعك وسجّل في مرمى خصمك.', 'Déplace ton palet et marque dans le but adverse.', 'Move your mallet and score in the other goal.'] },
    { id: 'pong', goal: 5, layout: 'split', start: pong, name: ['بينغ بونغ', 'Ping-pong', 'Ping pong'], help: ['حرّك مضربك يميناً ويساراً ولا تدع الكرة تمر.', 'Glisse ta raquette et ne laisse pas passer la balle.', 'Slide your paddle and don’t let the ball through.'] },
    { id: 'trail', goal: 3, layout: 'ctl', start: trail, name: ['أثر الضوء', 'Traînée', 'Light trail'], help: ['استدر يميناً أو يساراً ولا تصطدم بالجدار أو بأي أثر.', 'Tourne et évite les murs et les traînées.', 'Turn and avoid the walls and the trails.'] },
    { id: 'xo', goal: 3, layout: 'strip', start: xo, name: ['إكس أو', 'Morpion', 'Tic-tac-toe'], help: ['ثلاث علامات على خط واحد.', 'Aligne trois symboles.', 'Line up three marks.'] },
    { id: 'four', goal: 2, layout: 'strip', start: four, name: ['أربعة تصطف', 'Puissance 4', 'Four in a row'], help: ['أسقط أقراصك وصفّ أربعة.', 'Fais tomber tes jetons et alignes-en quatre.', 'Drop your discs and line up four.'] },
    { id: 'memory', goal: 6, layout: 'strip', start: memory, name: ['الذاكرة', 'Mémoire', 'Memory'], help: ['اقلب بطاقتين. من يجد زوجاً يلعب مرة أخرى.', 'Retourne deux cartes. Une paire : tu rejoues.', 'Flip two cards. A pair lets you play again.'] },
    { id: 'boxes', goal: 9, layout: 'strip', start: boxes, name: ['المربعات', 'Les carrés', 'Dots and boxes'], help: ['ارسم خطاً في كل دور. من يغلق مربعاً يأخذه ويلعب ثانية.', 'Trace un trait. Fermer un carré fait rejouer.', 'Draw a line. Closing a box wins it and another turn.'] }
  ];

  C.setLang(C.lang);
  Theme.apply(Theme.saved());
  document.title = t('title');
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t(n.dataset.t); });
  $('home').innerHTML = Art.icon.back;
  $('cup').querySelector('i').innerHTML = Art.trophy();
  const sheet = $('avSheet');
  sheet.querySelector('[data-close]').innerHTML = Art.icon.x;
  const paintMute = () => { $('mute').innerHTML = muted ? Art.icon.mute : Art.icon.sound; };
  $('mute').addEventListener('click', () => { muted = !muted; try { localStorage.setItem('games_mute', muted ? '1' : '0'); } catch (e) {} paintMute(); SFX.tap(); });
  paintMute();

  // بطاقتا اللاعبين، ولمس أي منهما يفتح اختيار الشخصية
  let editing = 0, kind = '';
  function versus() {
    const box = $('versus'); box.textContent = '';
    [0, 1].forEach((i) => {
      const b = el('button', 'prof ' + (i ? 'b' : 'a')); b.type = 'button'; b.dataset.p = i;
      b.append(art(headSvg(looks[i], 'happy'), 'face'), el('b', '', t(i ? 'pl2' : 'pl1')), art(Art.icon.edit, 'pen', 'span'));
      b.addEventListener('click', () => { editing = i; kind = looks[i].k || ''; grid(); sheet.hidden = false; SFX.tap(); });
      box.append(b);
      if (!i) box.append(el('span', 'vs', 'VS'));
    });
  }
  function grid() {
    const kinds = $('kinds'), list = $('avGrid'), cur = looks[editing];
    kinds.textContent = ''; list.textContent = '';
    [['', 'animals'], ['m', 'men'], ['f', 'women']].forEach(([k, name]) => {
      const b = el('button', k === kind ? 'on' : '', t(name)); b.type = 'button';
      b.addEventListener('click', () => { kind = k; grid(); });
      kinds.append(b);
    });
    const choices = kind ? Array.from({ length: 24 }, (_, n) => Fx.clean({ k: kind }, n + 1)) : Fx.parts.a.map((a, n) => Fx.clean({ a }, n + 1));
    choices.forEach((av) => {
      const on = kind ? JSON.stringify(av) === JSON.stringify(cur) : !cur.k && cur.a === av.a;
      const b = art(headSvg(av), on ? 'on' : '', 'button'); b.type = 'button';
      b.addEventListener('click', () => {
        looks[editing] = av; sheet.hidden = true; versus(); SFX.good();
        try { localStorage.setItem('games_av', JSON.stringify(looks)); } catch (e) {}
      });
      list.append(b);
    });
  }
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.hidden = true; });
  versus();
  GAMES.forEach((d) => {
    const b = el('button'); b.type = 'button'; b.dataset.id = d.id;
    b.append(art(Art.cover(d.id), '', 'i'), el('b', '', tr(d.name)));
    b.addEventListener('click', () => { cup = null; open(d); });
    $('list').append(b);
  });
  $('cup').addEventListener('click', () => { cup = { wins: [0, 0] }; nextCup(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMenu(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
})();
