/* متعدد الألعاب: لاعبان على هاتف واحد. اللاعب 1 أسفل الشاشة، اللاعب 2 أعلاها. */
(function () {
  'use strict';
  const L = Math.max(0, ['ar', 'fr', 'en'].indexOf(C.lang));
  const tr = (a) => a[L];
  const D = {
    title: ['متعدد الألعاب', 'Multijoueur', 'Party games'],
    sub: ['لاعبان، هاتف واحد، وجهاً لوجه', 'Deux joueurs, un téléphone, face à face', 'Two players, one phone, face to face'],
    cup: ['الكأس', 'La coupe', 'The cup'],
    cupSub: ['ألعاب عشوائية، وأول من يفوز بثلاث يتوّج', 'Jeux au hasard, le premier à 3 victoires gagne', 'Random games, first to 3 wins'],
    ready: ['ابدأ', 'Commencer', 'Start'], again: ['مرة أخرى', 'Rejouer', 'Play again'], back: ['كل الألعاب', 'Tous les jeux', 'All games'],
    next: ['اللعبة التالية', 'Jeu suivant', 'Next game'], resume: ['متابعة', 'Reprendre', 'Resume'], paused: ['توقف مؤقت', 'Pause', 'Paused'],
    win: ['فزت!', 'Gagné !', 'You win!'], lose: ['خسرت', 'Perdu', 'You lose'], draw: ['تعادل', 'Égalité', 'Draw'], champ: ['بطل الكأس!', 'Champion !', 'Champion!'],
    first: ['أول من يصل إلى', 'Le premier à', 'First to'],
    pick: ['اختر لعبة', 'Choisis un jeu', 'Pick a game'], choose: ['اختر شخصيتك', 'Choisis ton personnage', 'Pick your character'],
    ai: ['الذكاء', 'IA', 'AI'], level: ['الصعوبة', 'Difficulté', 'Difficulty'], d0: ['سهل', 'Facile', 'Easy'], d1: ['متوسط', 'Moyen', 'Medium'], d2: ['صعب', 'Difficile', 'Hard'], off: ['لا يلعب', 'Absent', 'Off'], human: ['إنسان', 'Humain', 'Human'], pl3: ['اللاعب 3', 'Joueur 3', 'Player 3'], pl4: ['اللاعب 4', 'Joueur 4', 'Player 4'], sec: ['ثانية', 'secondes', 'seconds'], winner: ['الفائز:', 'Gagnant :', 'Winner:'],
    pl1: ['اللاعب 1', 'Joueur 1', 'Player 1'], pl2: ['اللاعب 2', 'Joueur 2', 'Player 2'], animals: ['حيوانات', 'Animaux', 'Animals'], men: ['رجال', 'Hommes', 'Men'], edit: ['تعديل', 'Modifier', 'Edit'], women: ['نساء', 'Femmes', 'Women'], pull: ['اسحب!', 'Tire !', 'Pull!'], draw2: ['من يبدأ؟', 'Qui commence ?', 'Who starts?'], youStart: ['أنت تبدأ!', 'Tu commences !', 'You start!'], theyStart: ['خصمك يبدأ', 'L’autre commence', 'They start'],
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
  const DEF_AV = ['fox', 'panda', 'frog', 'owl'];
  let looks = DEF_AV.map((a, i) => Fx.clean({ a }, i + 1));
  try { const v = JSON.parse(localStorage.getItem('games_av')); if (Array.isArray(v)) looks = looks.map((d, i) => (v[i] ? Fx.clean(v[i], i + 1) : d)); } catch (e) {}
  // من يلعب في كل خانة: إنسان أو ذكاء اصطناعي أو لا أحد
  let slots = ['h', 'ai', 'off', 'off'], diff = 1;
  try { const v = JSON.parse(localStorage.getItem('games_slots')); if (Array.isArray(v) && v.length === 4) slots = v.map((x) => (['h', 'ai', 'off'].includes(x) ? x : 'off')); } catch (e) {}
  try { const v = localStorage.getItem('games_diff'); if (v !== null) diff = Math.max(0, Math.min(2, +v)); } catch (e) {}
  // الخانة الأولى تلعب دائماً، ولا مباراة بأقل من اثنين
  const playing = () => { const v = slots.slice(); if (v[0] === 'off') v[0] = 'h'; if (v.filter((x) => x !== 'off').length < 2) v[1] = 'ai'; return v; };
  const isBot = (i) => i === 1 && slots[1] === 'ai';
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
    arena.classList.remove('scened');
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
    if (game.party) introParty(g); else intro(g);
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
    (who === 1 ? a : b).append(face(who, 'idle'));
    p.append(a, b); arena.append(p);
    setTimeout(() => p.remove(), 800);
  }
  // لوحة فوق الساحة: نسختان متقابلتان حتى يقرأها اللاعبان
  function veil(build) {
    const v = el('div', 'veil'); v.dir = L === 0 ? 'rtl' : 'ltr';
    const solo = G && (G.def.party || isBot(1));
    if (solo) v.classList.add('solo');
    (solo ? [0] : [1, 0]).forEach((who) => { const z = el('div', 'zone p' + (who + 1)); build(z, who); v.append(z); });
    arena.append(v);
    return v;
  }
  function button(label, cls, fn) { const b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  const load = (k, def) => { try { const v = localStorage.getItem(k); return v === null ? def : +v; } catch (e) { return def; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  // زر اختيار يدور بين الخيارات: الملعب مشترك، والسيارة لكل لاعب
  const thumbs = new Map();
  function sceneThumb(d, k) { return d.scene.bg(k, 360, 480).toDataURL('image/jpeg', .8); }
  function mapThumb(th) {
    if (!thumbs.has('m' + th)) thumbs.set('m' + th, Gfx.ground(th, 130, 100).toDataURL());
    return thumbs.get('m' + th);
  }
  function carThumb(id, who) {
    const key = 'c' + id + '_' + who;
    if (!thumbs.has(key)) { const cv = document.createElement('canvas'); cv.width = 180; cv.height = 110; const c = cv.getContext('2d'); c.translate(90, 55); c.scale(2, 2); Gfx.car(c, id, 56, 30, col(who)); thumbs.set(key, cv.toDataURL()); }
    return thumbs.get(key);
  }
  // لوحة اختيار تملأ منطقة اللاعب دون تمرير
  function picker(zone, items, value, onPick) {
    const p = el('div', 'picker' + (items.length > 20 ? ' dense' : items.some((i) => i.map) ? ' maps' : ''));
    items.forEach((it) => {
      const b = el('button', it.v === value ? 'on' : ''); b.type = 'button';
      const pic = el('i'); if (it.img) pic.style.backgroundImage = 'url(' + it.img + ')'; else pic.textContent = '?';
      b.append(pic, el('span', '', it.label));
      b.addEventListener('click', () => { p.remove(); onPick(it.v); SFX.tap(); });
      p.append(b);
    });
    zone.append(p);
  }
  function chooser(cls, label, value, items, onPick) {
    const b = button('', 'opt ' + cls, () => picker(b.parentNode, items(), value(), onPick));
    b.paint = () => { const it = items().find((x) => x.v === value()); b.textContent = tr(label) + ': ' + (it ? it.label : ''); };
    b.paint(); return b;
  }
  const mapChoice = (d) => { const m = load('games_map2_' + d.id, -1); return m >= 0 && m < d.maps.length ? m : -1; };
  function choices(g, z, me) {
    const d = g.def, repaint = (sel) => arena.querySelectorAll(sel).forEach((n) => n.paint());
    if (d.maps) z.append(chooser('map', ['الخريطة', 'Carte', 'Map'], () => mapChoice(d),
      () => [{ v: -1, label: tr(['عشوائي', 'Au hasard', 'Random']) }].concat(d.maps.map((n, k) => ({ v: k, label: tr(n), map: true, img: d.scene && d.scene.bg ? sceneThumb(d, k) : mapThumb(d.themes[k]) }))),
      (v) => { save('games_map2_' + d.id, v); repaint('.opt.map'); }));
    const car = () => Math.max(0, load('games_car' + me, me)) % d.cars.length;
    if (d.cars) z.append(chooser('car', ['سيارتك', 'Voiture', 'Your car'], car, () => d.cars.map((n, k) => ({ v: k, label: tr(n), img: carThumb(k, me) })), (v) => { save('games_car' + me, v); repaint('.opt.car'); }));
  }
  // خريطة عشوائية لا تتكرر مرتين متتاليتين
  const lastMap = {};
  function pickMap(d) {
    const m = mapChoice(d);
    if (m >= 0) return m;
    let k; do k = rnd(d.maps.length); while (k === lastMap[d.id]);
    return (lastMap[d.id] = k);
  }
  // ألعاب اللوحة والأزرار: العالم المختار خلفيةً للساحة
  function scene(th) {
    arena.style.setProperty('--scene', 'url(' + Gfx.ground(th, arena.clientWidth, Math.round(arena.clientHeight / 2)).toDataURL() + ')');
    arena.classList.add('scened');
  }
  function intro(g) {
    arena.textContent = '';
    const d = g.def;
    const v = veil((z, me) => {
      z.append(art(Art.cover(d.id), 'cover'), el('h2', '', tr(d.name)), el('p', '', tr(d.help)), el('p', '', t('first') + ' ' + d.goal),
        button(t('ready'), 'go', () => { v.remove(); SFX.tap(); C.awake(); opening(g, () => d.start(g, layout(d.layout))); }),
        button(t('back'), '', quit));
      const extra = document.createDocumentFragment(); choices(g, extra, me); z.insertBefore(extra, z.querySelector('.btn.go'));
    });
    if (d.maps) v.classList.add('many');
  }
  // قبل اللعب: قرعة لمن يبدأ في ألعاب الأدوار، وعدّ تنازلي في غيرها
  function opening(g, go) {
    g.first = rnd(2);
    const d = g.def;
    if (d.maps) g.map = pickMap(d);
    if (d.scene === true) scene(d.themes[g.map]);
    if (d.cars) g.cars = [0, 1].map((i) => Math.max(0, load('games_car' + i, i)) % d.cars.length);
    const roll = !!g.def.turns;
    const v = veil((z, me) => z.append(face(me, 'idle', 'big2 mine'), el('h2', 'count', roll ? t('draw2') : '3'), face(1 - me, 'idle', 'big2 theirs')));
    v.classList.add('open', roll ? 'roll' : 'cd');
    const titles = v.querySelectorAll('.count');
    const say = (fn) => titles.forEach((n, k) => { n.textContent = fn(titles.length === 1 || k ? 0 : 1); n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick'); });
    const done = () => { v.remove(); SFX.go(); go(); };
    if (roll) {
      let n = 0; const steps = 12 + (g.first + 12) % 2;
      (function spin() {
        const lit = n % 2;
        v.querySelectorAll('.zone').forEach((z, k) => z.classList.toggle('lit', (k === 0 ? 1 : 0) === lit || isBot(1)));
        SFX.tap();
        if (n++ < steps) return g.later(spin, 70 + n * n * 1.6);
        v.querySelectorAll('.zone').forEach((z, k) => z.classList.toggle('lit', (k === 0 ? 1 : 0) === g.first));
        say((me) => t(me === g.first ? 'youStart' : 'theyStart')); SFX.good();
        g.later(done, 1300);
      })();
    } else {
      let n = 3; SFX.tap();
      (function tick() { g.later(() => { if (--n) { say(() => String(n)); SFX.tap(); tick(); } else done(); }, 600); })();
    }
  }
  // ستارة الدخول إلى الطور
  function welcome() {
    const w = el('div', 'welcome'); w.setAttribute('aria-hidden', 'true'); w.dir = L === 0 ? 'rtl' : 'ltr';
    w.append(el('i', 'half a'), el('i', 'half b'), face(0, 'idle', 'w1'), el('h2', '', t('title')), face(1, 'idle', 'w2'));
    document.body.append(w); $('menu').classList.add('enter');
    const end = () => w.remove();
    w.addEventListener('pointerdown', end); setTimeout(end, 1900);
    setTimeout(() => $('menu').classList.remove('enter'), 2600);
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
      z.append(face(me, 'idle', 'big2'),
        el('h2', '', who < 0 ? t('draw') : mine ? (champ ? t('champ') : t('win')) : t('lose')),
        el('p', '', cup ? t('cup') + ': ' + cup.wins[me] + ' – ' + cup.wins[1 - me] : g.score[me] + ' – ' + g.score[1 - me]));
      if (cup && !champ) z.append(button(t('next'), 'go', nextCup));
      else z.append(button(t('again'), 'go', () => { if (champ) { cup = newCup(); nextCup(); } else open(g.def); }));
      z.append(button(t('back'), '', quit));
    });
  }
  function nextCup() {
    const four = playing().filter((x) => x !== 'off').length > 2;
    const list = GAMES.filter((d) => (four ? d.party : d.id !== 'chess'));
    let d;
    do d = list[rnd(list.length)]; while (list.length > 1 && d.id === cup.last);
    cup.last = d.id;
    open(d);
  }

  // ---------- ألعاب الساحة: من لاعبين إلى أربعة ----------
  function introParty(g) {
    arena.textContent = '';
    const d = g.def, now = playing();
    const v = veil((z) => {
      const who = el('div', 'who');
      now.forEach((x, i) => { if (x === 'off') return; const b = el('div', 's' + i); b.append(art(headSvg(looks[i]), 'face'), el('small', '', x === 'ai' ? t('ai') : t('pl' + (i + 1)))); who.append(b); });
      z.append(art(d.cover(), 'cover', 'div'), el('h2', '', tr(d.name)), el('p', '', tr(d.help)),
        el('p', 'goal', d.def.timed ? d.def.timed + ' ' + t('sec') : t('first') + ' ' + d.goal), who);
      if (now.includes('ai')) z.append(el('p', '', t('level') + ': ' + t('d' + diff)));
      const repaint = (sel) => arena.querySelectorAll(sel).forEach((n) => n.paint());
      choices(g, z, 0);
      if (d.cars) now.forEach((x, i) => {
        if (x !== 'h' || !i) return;
        const car = () => Math.max(0, load('games_car' + i, i)) % d.cars.length;
        z.append(chooser('car c' + i, ['سيارة اللاعب ' + (i + 1), 'Voiture ' + (i + 1), 'Car ' + (i + 1)], car, () => d.cars.map((n, k) => ({ v: k, label: tr(n), img: carThumb(k, i) })), (v2) => { save('games_car' + i, v2); repaint('.opt.car.c' + i); }));
      });
      z.append(button(t('ready'), 'go', () => { v.remove(); SFX.tap(); C.awake(); countParty(g); }), button(t('back'), '', quit));
    });
    v.classList.add('many');
  }
  function countParty(g) {
    const d = g.def;
    g.map = pickMap(d);
    const v = veil((z) => z.append(el('h2', 'count', '3'), el('p', '', tr(d.help))));
    v.classList.add('open', 'cd');
    let n = 3; SFX.tap();
    const num = v.querySelector('.count');
    (function tick() {
      g.later(() => {
        if (--n) { num.textContent = n; SFX.tap(); return tick(); }
        v.remove(); SFX.go(); playParty(g);
      }, 600);
    })();
  }
  function playParty(g) {
    arena.textContent = '';
    const bar = el('div', 'bar'), score = el('div', 'score');
    const exit = art(Art.icon.x, 'round', 'button'), pause = art(Art.icon.pause, 'round', 'button');
    exit.type = pause.type = 'button'; exit.setAttribute('aria-label', 'exit'); pause.setAttribute('aria-label', 'pause');
    exit.addEventListener('click', quit); pause.addEventListener('click', pauseMenu);
    bar.append(exit, score, pause);
    g.def.start(g, { arena, bar, slots: playing(), looks, diff, finish: (who, list) => { if (g.over) return; g.over = true; g.later(() => ranking(who, list), 900); } });
  }
  const nameOf = (i, x) => (x === 'ai' ? t('ai') + ' ' + i : t('pl' + (i + 1)));
  function ranking(who, list) {
    const g = G, now = playing();
    SFX.win();
    if (cup) cup.wins[who]++;
    const champ = cup && cup.wins[who] >= 3;
    veil((z) => {
      if (champ) z.append(art(Art.trophy(), 'cupico'));
      z.append(el('h2', '', (champ ? t('champ') : t('winner')) + ' ' + nameOf(who, now[who])));
      const ul = el('div', 'rank');
      list.slice().sort((a, b) => (b.id === who) - (a.id === who) || b.n - a.n).forEach((q, k) => {
        const row = el('div', 's' + q.id);
        row.append(el('b', '', k + 1), art(headSvg(looks[q.id]), 'face'), el('span', '', nameOf(q.id, now[q.id])), el('strong', '', cup ? cup.wins[q.id] + ' / 3' : q.n));
        ul.append(row);
      });
      z.append(ul);
      if (cup && !champ) z.append(button(t('next'), 'go', nextCup));
      else z.append(button(t('again'), 'go', () => { if (champ) { cup = newCup(); nextCup(); } else open(g.def); }));
      z.append(button(t('back'), '', quit));
    });
  }
  const newCup = () => ({ wins: [0, 0, 0, 0] });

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
    if (isBot(1)) { lock(ui.z[1], true); botLoop(() => synth(P[1].b), [300, 190, 135]); }
  }

  // سؤال بثلاثة أجوبة لكل لاعب: الخطأ يقفلك حتى الجولة التالية
  function choiceGame(make) {
    return (g, ui) => {
      const P = [0, 1].map((i) => { const q = el('div', 'big'), o = el('div', 'opts'), m = el('div', 'msg'); ui.z[i].append(q, m, o); return { q, o, m }; });
      let done = false, locked = [false, false], round = 0;
      if (isBot(1)) lock(ui.z[1], true);
      function next() {
        const r = make(); done = false; locked = [false, false];
        P.forEach((p, i) => {
          p.q.textContent = r.q || ''; p.q.hidden = !r.q; p.q.style.color = r.color || ''; p.m.textContent = ''; p.o.textContent = '';
          if (!p.f) { p.f = face(i, 'idle'); ui.z[i].prepend(p.f); }
          shuffle(r.opts.slice()).forEach((opt) => {
            const b = opt.svg ? art(opt.svg, '', 'button') : el('button', '', opt.label); b.type = 'button';
            if (opt.bg) b.style.background = opt.bg;
            if (opt.ok) b.dataset.ok = 1;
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
        const mine = ++round;
        if (isBot(1)) g.later(() => {
          if (done || mine !== round) return;
          const all = [...P[1].o.children], good = Math.random() < [.6, .8, .95][diff];
          const b = all.find((x) => !!x.dataset.ok === good);
          if (b) synth(b);
        }, [4200, 2800, 1700][diff] * (.8 + Math.random() * .5));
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
  // ---------- ألعاب اللوحة ----------
  function turns(ui) {
    const m = [0, 1].map((i) => { const n = el('div', 'msg'); ui.z[i].append(face(i, 'idle'), n); return n; });
    return (who) => { if (isBot(1)) { const mid = arena.querySelector('.mid'); if (mid) lock(mid, who === 1); } m.forEach((n, i) => { n.textContent = i === who ? t('turn') : t('other'); ui.z[i].classList.toggle('turn', i === who); }); };
  }
  const fit = (mid, ratio) => Math.floor(Math.min(mid.clientWidth - 20, (mid.clientHeight - 16) * ratio));

  function xo(g, ui) {
    const say = turns(ui), grid = el('div', 'grid');
    grid.style.gridTemplateColumns = 'repeat(3,1fr)'; grid.style.width = fit(ui.mid, 1) + 'px';
    ui.mid.append(grid);
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let b, who, start = g.first, busy;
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
    if (isBot(1)) botLoop(() => {
      if (busy || who !== 1) return;
      const free = b.map((v, k) => (v === null ? k : -1)).filter((k) => k >= 0);
      const ends = (p) => free.find((k) => LINES.some((l) => l.includes(k) && l.every((j) => j === k || b[j] === p)));
      let k;
      if (Math.random() < [.3, .75, 1][diff]) k = ends(1) ?? ends(0) ?? (free.includes(4) ? 4 : undefined);
      synth(cells[k ?? free[rnd(free.length)]]);
    }, [900, 750, 600]);
  }

  function four(g, ui) {
    const say = turns(ui), grid = el('div', 'grid c4'), W = 7, H = 6;
    grid.style.gridTemplateColumns = 'repeat(7,1fr)'; grid.style.width = fit(ui.mid, 7 / 6) + 'px';
    ui.mid.append(grid);
    let b, who, start = g.first, busy;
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
    if (isBot(1)) botLoop(() => {
      if (busy || who !== 1) return;
      const low = (x) => { let y = H - 1; while (y >= 0 && b[y * W + x] !== null) y--; return y; };
      const open = [...Array(W).keys()].filter((x) => low(x) >= 0);
      const wins = (x, p) => { const k = low(x) * W + x, keep = who; b[k] = p; who = p; const r = !!line(k); who = keep; b[k] = null; return r; };
      // لا يضع قرصاً يمنح الخصم الفوز فوقه
      const safe = (x) => { const y = low(x); if (y < 1) return true; const k = y * W + x; b[k] = 1; const bad = wins(x, 0); b[k] = null; return !bad; };
      let x;
      if (Math.random() < [.4, .85, 1][diff]) x = open.find((v) => wins(v, 1)) ?? open.find((v) => wins(v, 0));
      if (x === undefined) {
        const good = diff ? open.filter(safe) : open, pool = good.length ? good : open;
        x = diff === 2 ? pool.slice().sort((p, q) => Math.abs(p - 3) - Math.abs(q - 3))[rnd(Math.min(2, pool.length))] : pool[rnd(pool.length)];
      }
      synth(cells[x]);
    }, [1000, 850, 700]);
  }

  function memory(g, ui) {
    const say = turns(ui), grid = el('div', 'grid');
    grid.style.gridTemplateColumns = 'repeat(4,1fr)'; grid.style.width = fit(ui.mid, 4 / 5) + 'px';
    ui.mid.append(grid);
    const deck = shuffle(['lion', 'panda', 'fox', 'frog', 'octopus', 'owl', 'pig', 'koala', 'whale', 'chick'].flatMap((x) => [x, x]));
    let who = g.first, open = [], busy = false, left = 10;
    const pairs = [0, 0], seen = new Map();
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
      c.addEventListener('pointerdown', () => { if (c.dataset.done === undefined && Math.random() < [.25, .55, .9][diff]) seen.set(c, card); });
    });
    if (isBot(1)) botLoop(() => {
      if (busy || who !== 1) return;
      const free = [...grid.children].filter((c) => !c.dataset.done && !open.some((o) => o.c === c));
      let pick;
      if (open.length) pick = free.find((c) => seen.get(c) === open[0].card);
      else pick = free.find((c) => seen.has(c) && free.some((d) => d !== c && seen.get(d) === seen.get(c)));
      synth(pick || free.filter((c) => !seen.has(c))[0] || free[rnd(free.length)]);
    }, [900, 800, 700]);
  }

  function boxes(g, ui) {
    const say = turns(ui), board = el('div', 'dots'), N = 4;
    const size = fit(ui.mid, 1), gap = (size - 30) / N;
    board.style.width = board.style.height = size + 'px';
    ui.mid.append(board);
    let who = g.first, taken = 0;
    const score = [0, 0], edges = {}, sq = [];
    const at = (n) => 15 + n * gap;
    const put = (node, x, y, w, h) => { Object.assign(node.style, { left: x + 'px', top: y + 'px' }); if (w) { node.style.width = w + 'px'; node.style.height = h + 'px'; } board.append(node); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = el('em'); put(e, at(x) + 5, at(y) + 5, gap - 10, gap - 10); sq.push({ e, k: ['h' + x + ',' + y, 'h' + x + ',' + (y + 1), 'v' + x + ',' + y, 'v' + (x + 1) + ',' + y], done: false }); }
    function edge(key, cls, x, y, w, h) {
      const b = el('button', cls); b.type = 'button'; b.dataset.k = key; put(b, x, y, w, h);
      press(b, () => {
        if (edges[key] || g.paused || g.over) return;
        edges[key] = true; b.classList.add(who ? 'b' : 'a'); SFX.hit();
        let got = 0;
        sq.forEach((s) => { if (!s.done && s.k.every((k) => edges[k])) { s.done = true; s.e.className = who ? 'b' : 'a'; s.e.innerHTML = headSvg(looks[who], 'idle'); got++; } });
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
    if (isBot(1)) botLoop(() => {
      if (who !== 1) return;
      const all = [...board.querySelectorAll('button')];
      const free = all.filter((b) => !edges[b.dataset.k]);
      const sides = (s) => s.k.filter((k) => edges[k]).length;
      const around = (b) => sq.filter((s) => !s.done && s.k.includes(b.dataset.k));
      let pick;
      if (Math.random() < [.5, .9, 1][diff]) pick = free.find((b) => around(b).some((s) => sides(s) === 3));
      if (!pick) { const safe = diff ? free.filter((b) => around(b).every((s) => sides(s) < 2)) : []; const pool = safe.length ? safe : free; pick = pool[rnd(pool.length)]; }
      if (pick) synth(pick);
    }, [800, 700, 600]);
  }

  // ---------- ألعاب الساحة (رسم) ----------
  // pads: شريط لزر كل لاعب فوق الملعب وتحته حتى لا يغطي شيء اللعب
  function field(g, pads) {
    // المضرب الآلي يتبع الكرة بسرعة محدودة حسب الصعوبة
    arena.querySelectorAll('.zone').forEach((z) => z.remove());
    const bar = arena.querySelector('.bar'), top = el('div', 'mid'), cv = el('canvas');
    top.append(cv);
    if (pads) arena.append(el('div', 'pstrip s2'), bar, top, el('div', 'pstrip s1'));
    else { bar.classList.add('side'); arena.append(top, bar); }
    const W = top.clientWidth, H = top.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d;
    const c = cv.getContext('2d'); c.scale(d, d);
    // كل إصبع يتحكم بمضرب النصف الذي بدأ فيه
    const fingers = new Map(), target = [null, null], taps = [null, null];
    const xy = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    cv.addEventListener('pointerdown', (e) => { const p = xy(e), who = p.y > H / 2 ? 0 : 1; if (isBot(who)) return; if (taps[who]) taps[who](); fingers.set(e.pointerId, who); target[who] = p; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', (e) => { const who = fingers.get(e.pointerId); if (who != null && !isBot(who)) target[who] = xy(e); });
    ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, (e) => fingers.delete(e.pointerId)));
    return { c, W, H, target, taps };
  }
  const col = (i) => (i ? '#ff4d5e' : '#2f9bff');
  // حركة متكررة للذكاء الاصطناعي: تنتظر زمناً يناسب الصعوبة ثم تلعب
  function botLoop(fn, times) {
    const g = G;
    (function tick() { g.later(() => { if (!g.over) fn(); if (!g.over) tick(); }, times[diff] * (.8 + Math.random() * .4)); })();
  }
  const synth = (node) => node.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  const lock = (node, on) => { node.style.pointerEvents = on ? 'none' : ''; };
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
    c.fillStyle = 'rgba(255,77,94,.2)'; c.fillRect(0, 0, W, H / 2);
    c.fillStyle = 'rgba(47,155,255,.2)'; c.fillRect(0, H / 2, W, H / 2);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, H / 2 - 1, W, 2);
  }

  // ---------- بينغ بونغ ----------
  // bumps: [x, y, نصف قطر] نسباً. move: حاجزان متحركان في الوسط
  const CT = (th, o) => Object.assign({ th, bumps: [] }, o);
  const COURTS = [
    CT(9, {}), CT(0, { net: true }), CT(6, { bumps: [[.25, .5, .055], [.75, .5, .055]] }), CT(3, { bumps: [[.5, .5, .09]] }),
    CT(12, { bumps: [[.2, .38, .045], [.8, .38, .045], [.2, .62, .045], [.8, .62, .045]] }), CT(8, { move: true }), CT(2, { fast: 1.3 }),
    CT(1, { bumps: [[.35, .42, .05], [.65, .58, .05]] }), CT(4, { move: true, bumps: [[.5, .5, .05]] }), CT(5, { bumps: [[.15, .5, .07], [.85, .5, .07]] }),
    CT(7, { fast: 1.2, bumps: [[.5, .5, .06]] }), CT(10, { net: true, fast: 1.15 }), CT(11, { bumps: [[.3, .5, .045], [.5, .5, .045], [.7, .5, .045]] }),
    CT(13, { bumps: [[.5, .36, .055], [.5, .64, .055]] }), CT(14, { move: true, fast: 1.1 })
  ];
  function pong(g) {
    const A = COURTS[g.map || 0], TA = Gfx.themes[A.th];
    const f = field(g), { c, W, H, target } = f, pw = W * .28, R = 11, faces = [sprite(0), sprite(1)];
    const pad = [{ x: W / 2, y: H - 40 }, { x: W / 2, y: 40 }];
    const bg = Gfx.ground(A.th, W, H), ballColor = TA.accent === '#fffaf2' ? '#ffd23f' : TA.accent;
    const bumps = A.bumps.map(([x, y, r]) => [W * x, H * y, W * r]);
    let ball = null, busy = false, t = 0;
    const blocks = () => (A.move ? [{ x: W / 2 + Math.sin(t) * W * .3, y: H * .4 }, { x: W / 2 - Math.sin(t) * W * .3, y: H * .6 }] : []);
    function serve(to) {
      busy = false;
      const off = A.bumps.length || A.move ? (to ? -1 : 1) * H * .2 : 0;
      ball = { x: W / 2, y: H / 2 - off, vx: (Math.random() - .5) * W * .7, vy: (to ? -1 : 1) * H * .36 * (A.fast || 1), wait: .8 };
    }
    g.loop((dt) => {
      t += dt * .9;
      if (isBot(1) && ball && dt) {
        const goalX = ball.vy < 0 ? ball.x + Math.sin(t * 3) * W * [.16, .08, .02][diff] : W / 2, max = W * [.42, .7, 1.3][diff] * dt;
        target[1] = { x: pad[1].x + Math.max(-max, Math.min(max, goalX - pad[1].x)), y: 40 };
      }
      pad.forEach((p, i) => { if (target[i] && !g.paused) p.x = Math.max(pw / 2, Math.min(W - pw / 2, target[i].x)); });
      if (ball && dt) {
        if (ball.wait > 0) ball.wait -= dt;
        else {
          const py = ball.y;
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < R || ball.x > W - R) { ball.x = Math.max(R, Math.min(W - R, ball.x)); ball.vx *= -1; SFX.hit(); }
          bumps.forEach(([x, y, r]) => {
            const dx = ball.x - x, dy = ball.y - y, d = Math.hypot(dx, dy) || 1;
            if (d >= r + R) return;
            const nx = dx / d, ny = dy / d, v = ball.vx * nx + ball.vy * ny;
            ball.x = x + nx * (r + R); ball.y = y + ny * (r + R);
            if (v < 0) { ball.vx -= 2 * v * nx; ball.vy -= 2 * v * ny; SFX.hit(); }
          });
          blocks().forEach((b) => {
            if (Math.abs(ball.x - b.x) < 42 + R && Math.abs(ball.y - b.y) < 9 + R) { const dir = py < b.y ? -1 : 1; ball.y = b.y + dir * (9 + R); ball.vy = dir * Math.abs(ball.vy); SFX.hit(); }
          });
          // لا تبقى الكرة تتحرك أفقياً إلى ما لا نهاية
          if (Math.abs(ball.vy) < H * .2) ball.vy = (ball.vy < 0 ? -1 : 1) * H * .2;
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
      c.drawImage(bg, 0, 0, W, H);
      c.fillStyle = 'rgba(20,10,50,.22)'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,77,94,.14)'; c.fillRect(0, 0, W, H / 2);
      c.fillStyle = 'rgba(47,155,255,.14)'; c.fillRect(0, H / 2, W, H / 2);
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12);
      if (A.net) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let x = 0; x < W; x += 14) c.fillRect(x, H / 2 - 7, 3, 14); }
      c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();
      bumps.forEach(([x, y, r]) => Gfx.post(c, x, y, r, TA));
      blocks().forEach((b) => Gfx.block(c, b.x - 42, b.y - 9, 84, 20, TA.wall, 6));
      pad.forEach((p, i) => { c.fillStyle = col(i); c.strokeStyle = ink; c.lineWidth = 3.5; c.beginPath(); c.roundRect(p.x - pw / 2, p.y - 9, pw, 18, 9); c.fill(); c.stroke(); });
      pad.forEach((p, i) => { if (faces[i].complete) c.drawImage(faces[i], p.x - 19, p.y - (i ? 36 : 2), 38, 38); });
      if (ball) { disc(c, ball.x, ball.y, R, ballColor); circle(c, ball.x - 3, ball.y - 4, R * .28, '#fff'); }
    });
    serve(rnd(2));
  }

  // ---------- هوكي الطاولة ----------
  const HT = (th, puck, mallet, goal, drag, bumps) => ({ th, puck, mallet, goal, drag, bumps });
  const TABLES = [
    HT(12, 'disc', 'ring', .46, .995), HT(6, 'hex', 'glow', .42, .997), HT(10, 'ball', 'ring', .5, .99, [[.5, .5, .07]]),
    HT(2, 'disc', 'star', .4, .999, [[.27, .5, .05], [.73, .5, .05]]), HT(9, 'star', 'gear', .52, .997), HT(13, 'cookie', 'gear', .44, .993, [[.5, .36, .045], [.5, .64, .045]]),
    HT(8, 'cookie', 'ring', .55, .996, [[.5, .5, .05]]), HT(0, 'ball', 'star', .48, .992), HT(7, 'hex', 'glow', .38, .998, [[.2, .35, .045], [.8, .65, .045]]),
    HT(3, 'disc', 'ring', .6, .99), HT(4, 'hex', 'gear', .45, .995, [[.3, .5, .05], [.5, .5, .05], [.7, .5, .05]]), HT(5, 'ball', 'star', .5, .991, [[.3, .32, .05], [.7, .68, .05]]),
    HT(11, 'star', 'glow', .42, .996), HT(1, 'disc', 'gear', .56, .994, [[.14, .5, .08], [.86, .5, .08]]), HT(14, 'hex', 'star', .36, .998)
  ];
  const poly = (c, x, y, r, n, a, inner) => { c.beginPath(); const m = inner ? n * 2 : n; for (let k = 0; k < m; k++) { const t = a + k * Math.PI * 2 / m, q = inner && k % 2 ? r * inner : r; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q); } c.closePath(); };
  function shape(c, kind, x, y, r, a) {
    const paint = (fill) => { c.fillStyle = fill; c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke(); };
    if (kind === 'hex') { poly(c, x, y, r * 1.12, 6, a); paint('#2fe0ff'); poly(c, x, y, r * .55, 6, a); paint('#fffaf2'); }
    else if (kind === 'star') { poly(c, x, y, r * 1.35, 5, a, .55); paint('#ffd23f'); }
    else if (kind === 'ball') { disc(c, x, y, r, '#fff'); for (let k = 0; k < 5; k++) circle(c, x + Math.cos(a + k * 1.257) * r * .62, y + Math.sin(a + k * 1.257) * r * .62, r * .17, ink); circle(c, x, y, r * .28, ink); }
    else if (kind === 'cookie') { disc(c, x, y, r, '#c98244'); for (let k = 0; k < 6; k++) circle(c, x + Math.cos(a + k * 1.05) * r * (k % 2 ? .6 : .3), y + Math.sin(a + k * 1.05) * r * (k % 2 ? .6 : .3), r * .14, '#4a2a18'); }
    else { disc(c, x, y, r, '#ff9a3d'); disc(c, x, y, r * .55, '#ffd23f'); }
  }
  function hockey(g) {
    const M_ = TABLES[g.map || 0], TA = Gfx.themes[M_.th], accent = TA.accent === '#fffaf2' ? '#ff8a2a' : TA.accent;
    const A = Object.assign({ rim: Gfx.shade(accent, -.2), ice: Gfx.shade(TA.g, .66), mid: accent, ring: Gfx.shade(accent, -.15) }, M_);
    const f = field(g), { c, W, H, target } = f, PR = Math.min(W, H) * .1, R = PR * .5, goal = W * A.goal, faces = [sprite(0), sprite(1)];
    const mx = 46, my = 24;   // حافة الطاولة
    const CR = R * 3.4;       // ركن مستدير واسع حتى ينزلق القرص ولا يعلق
    const bumps = (A.bumps || []).map(([x, y, r]) => [W * x, H * y, W * r]);
    const bg = Gfx.ground(M_.th, W, H);
    const home = [{ x: W / 2, y: H * .82 }, { x: W / 2, y: H * .18 }];
    const m = home.map((p) => ({ x: p.x, y: p.y, vx: 0, vy: 0 }));
    let puck, busy, tail = [], sparks = [], flashT = 0, scorer = 0, stuck = 0, spin = 0, mark = null;
    const serve = (to) => { busy = false; tail = []; stuck = 0; puck = { x: W / 2, y: H / 2 + (to ? -1 : 1) * H * .13, vx: 0, vy: 0 }; };
    const spark = (x, y, color) => { for (let k = 0; k < 7; k++) sparks.push({ x, y, vx: (Math.random() - .5) * 320, vy: (Math.random() - .5) * 320, t: .35, color }); };
    const rr = (x, y, w, h, r, fill, stroke, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
    const bounce = (cx, cy, limit, inside) => {
      const dx = puck.x - cx, dy = puck.y - cy, d = Math.hypot(dx, dy) || 1;
      if (inside ? d <= limit : d >= limit) return;
      const nx = (inside ? -dx : dx) / d, ny = (inside ? -dy : dy) / d, v = puck.vx * nx + puck.vy * ny;
      puck.x = cx + dx / d * limit; puck.y = cy + dy / d * limit;
      if (v < 0) { puck.vx -= 1.92 * v * nx; puck.vy -= 1.92 * v * ny; SFX.hit(); spark(puck.x, puck.y, '#fff'); }
    };
    // حدود الطاولة: الأركان المستديرة والجدران والعوائق
    function contain() {
      const left = mx + CR, right = W - mx - CR, top = my + CR, bottom = H - my - CR;
      if ((puck.x < left || puck.x > right) && (puck.y < top || puck.y > bottom)) bounce(puck.x < left ? left : right, puck.y < top ? top : bottom, CR - R, true);
      const inGoal = Math.abs(puck.x - W / 2) < goal / 2 - R * .4;
      if (puck.x < mx + R || puck.x > W - mx - R) { puck.x = Math.max(mx + R, Math.min(W - mx - R, puck.x)); puck.vx *= -.92; spark(puck.x, puck.y, '#fff'); }
      if (!inGoal && (puck.y < my + R || puck.y > H - my - R)) { puck.y = Math.max(my + R, Math.min(H - my - R, puck.y)); puck.vy *= -.92; spark(puck.x, puck.y, '#fff'); }
      bumps.forEach(([x, y, r]) => bounce(x, y, r + R, false));
    }
    g.loop((dt) => {
      if (dt) {
        flashT -= dt;
        if (isBot(1) && puck) {
          const p = m[1], mine = puck.y < H / 2 + R, behind = puck.y > p.y;
          const q = mine ? { x: puck.x + (behind ? 0 : (p.x < puck.x ? -1 : 1) * PR * 1.4), y: behind ? puck.y + (puck.y - p.y) : puck.y - PR * 2 } : { x: W / 2 + (puck.x - W / 2) * .6, y: H * .14 };
          const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, max = Math.min(l, H * [.32, .55, .95][diff] * dt);
          target[1] = { x: p.x + dx / l * max, y: p.y + dy / l * max };
        }
        m.forEach((p, i) => {
          const q = target[i];
          if (!q) return;
          const x = Math.max(mx + PR, Math.min(W - mx - PR, q.x)), y = i ? Math.max(my + PR, Math.min(H / 2 - PR, q.y)) : Math.max(H / 2 + PR, Math.min(H - my - PR, q.y));
          p.vx = (x - p.x) / dt; p.vy = (y - p.y) / dt; p.x = x; p.y = y;
        });
        if (puck) {
          const steps = 5, h = dt / steps;
          for (let s = 0; s < steps && puck; s++) {
            puck.x += puck.vx * h; puck.y += puck.vy * h;
            m.forEach((p, i) => {
              const dx = puck.x - p.x, dy = puck.y - p.y, d = Math.hypot(dx, dy) || 1, min = PR + R;
              if (d >= min) return;
              const nx = dx / d, ny = dy / d;
              puck.x = p.x + nx * min; puck.y = p.y + ny * min;
              const rel = (puck.vx - p.vx) * nx + (puck.vy - p.vy) * ny;
              if (rel < 0) { puck.vx -= 1.85 * rel * nx; puck.vy -= 1.85 * rel * ny; SFX.hit(); spark(puck.x - nx * R, puck.y - ny * R, col(i)); }
            });
            contain();
            const max = H * 1.55, v = Math.hypot(puck.vx, puck.vy);
            if (v > max) { puck.vx *= max / v; puck.vy *= max / v; }
            if (!busy && (puck.y < my - R || puck.y > H - my + R)) {
              busy = true; flashT = .8;
              const who = scorer = puck.y < H / 2 ? 0 : 1; spark(puck.x, who ? H - my : my, '#ffd23f'); puck = null;
              g.point(who, () => serve(1 - who));
            }
          }
          if (puck) {
            puck.vx *= A.drag; puck.vy *= A.drag; spin += Math.hypot(puck.vx, puck.vy) * dt * .03;
            tail.push({ x: puck.x, y: puck.y }); if (tail.length > 9) tail.shift();
            // إن بقي القرص في المكان نفسه قرب حافة أكثر من ثانية ونصف يعود نحو الوسط
            const edge = puck.x < mx + PR * 1.6 || puck.x > W - mx - PR * 1.6 || puck.y < my + PR * 1.6 || puck.y > H - my - PR * 1.6;
            if (!mark || Math.hypot(puck.x - mark.x, puck.y - mark.y) > PR) { mark = { x: puck.x, y: puck.y }; stuck = 0; }
            else if (edge) stuck += dt;
            if (stuck > 1.5) {
              const dx = W / 2 - puck.x, dy = H / 2 - puck.y, d = Math.hypot(dx, dy) || 1;
              puck.x += dx / d * PR; puck.y += dy / d * PR; puck.vx = dx / d * H * .45; puck.vy = dy / d * H * .45; stuck = 0; spark(puck.x, puck.y, '#ffd23f'); SFX.go();
            }
          }
        }
        sparks = sparks.filter((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; });
      }
      c.drawImage(bg, 0, 0, W, H);
      rr(mx - 14, my - 14, W - 2 * mx + 28, H - 2 * my + 28, CR + 12, A.rim, ink, 5);
      rr(mx, my, W - 2 * mx, H - 2 * my, CR, A.ice, ink, 4);
      c.fillStyle = 'rgba(255,77,94,.13)'; c.fillRect(mx + 3, my + CR * .5, W - 2 * mx - 6, H / 2 - my - CR * .5);
      c.fillStyle = 'rgba(47,155,255,.13)'; c.fillRect(mx + 3, H / 2, W - 2 * mx - 6, H / 2 - my - CR * .5);
      for (let x = mx + 26; x < W - mx - 10; x += 26) for (let y = my + 26; y < H - my - 10; y += 26) circle(c, x, y, 1.6, 'rgba(27,18,51,.13)');
      c.strokeStyle = A.mid; c.lineWidth = 5; c.beginPath(); c.moveTo(mx + 2, H / 2); c.lineTo(W - mx - 2, H / 2); c.stroke();
      c.strokeStyle = A.ring; c.beginPath(); c.arc(W / 2, H / 2, goal * .32, 0, 7); c.stroke();
      [0, 1].forEach((i) => {
        const y = i ? my : H - my;
        c.strokeStyle = col(i); c.lineWidth = 4; c.beginPath(); c.arc(W / 2, y, goal * .62, i ? 0 : Math.PI, i ? Math.PI : 0); c.stroke();
        rr(W / 2 - goal / 2, y - 15, goal, 30, 12, '#241844', col(i), 5);
      });
      bumps.forEach(([x, y, r]) => { disc(c, x, y, r, A.mid); disc(c, x, y, r * .55, A.rim); });
      tail.forEach((p, k) => { c.globalAlpha = k / 26; circle(c, p.x, p.y, R * (.4 + k / 16), A.ring); }); c.globalAlpha = 1;
      m.forEach((p, i) => {
        c.fillStyle = 'rgba(30,15,50,.25)'; c.beginPath(); c.ellipse(p.x + 5, p.y + 9, PR, PR * .9, 0, 0, 7); c.fill();
        const solid = () => { c.fillStyle = col(i); c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke(); };
        if (A.mallet === 'star') { poly(c, p.x, p.y, PR * 1.14, 10, 0, .84); solid(); }
        else if (A.mallet === 'gear') { poly(c, p.x, p.y, PR * 1.06, 8, Math.PI / 8); solid(); }
        else { if (A.mallet === 'glow') { c.save(); c.shadowColor = col(i); c.shadowBlur = 22; disc(c, p.x, p.y, PR, col(i)); c.restore(); } disc(c, p.x, p.y, PR, col(i)); }
        disc(c, p.x, p.y, PR * .76, '#fffaf2');
        c.save(); c.translate(p.x, p.y); if (i) c.rotate(Math.PI); c.beginPath(); c.arc(0, 0, PR * .72, 0, 7); c.clip();
        if (faces[i].complete && faces[i].naturalWidth) c.drawImage(faces[i], -PR * .7, -PR * .7, PR * 1.4, PR * 1.4);
        c.restore();
      });
      if (puck) shape(c, A.puck, puck.x, puck.y, R, spin);
      sparks.forEach((p) => circle(c, p.x, p.y, 3 + p.t * 6, p.color));
      if (flashT > 0) { c.globalAlpha = Math.min(.45, flashT); c.fillStyle = col(scorer); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    });
    serve(rnd(2));
  }

  // ---------- القائمة ----------
  const H = { rnd, SFX, sprite, field, court, tr, el, art, face, press, shuffle, turns, fit, headSvg, icon: Art.icon, full: (i) => Fx.svg(looks[i], 'idle', 200, 1, 'down').replace(/ (width|height)="[^"]*"/g, ''), isBot, botLoop, level: () => diff };
  const X = window.ExtraGames(H);
  const PARTY = window.PartyGames(H);
  const GAMES = [...PARTY.filter((d) => d.id === 'police'),
    X.chess,
    { id: 'math', goal: 5, layout: 'split', start: math, name: ['الحساب السريع', 'Calcul rapide', 'Quick math'], help: ['أول جواب صحيح يأخذ النقطة. الخطأ يقفلك.', 'La première bonne réponse marque. Une erreur te bloque.', 'First right answer scores. A mistake locks you out.'] },
    X.darts,
    X.moles,
    { id: 'hockey', goal: 5, layout: 'split', start: hockey, name: ['هوكي الطاولة', 'Air hockey', 'Air hockey'], help: ['حرّك مضربك بإصبعك وسجّل في مرمى خصمك.', 'Déplace ton palet et marque dans le but adverse.', 'Move your mallet and score in the other goal.'] },
    { id: 'pong', goal: 5, layout: 'split', start: pong, name: ['بينغ بونغ', 'Ping-pong', 'Ping pong'], help: ['حرّك مضربك يميناً ويساراً ولا تدع الكرة تمر.', 'Glisse ta raquette et ne laisse pas passer la balle.', 'Slide your paddle and don’t let the ball through.'] },
    { id: 'xo', turns: true, goal: 3, layout: 'strip', start: xo, name: ['إكس أو', 'Morpion', 'Tic-tac-toe'], help: ['ثلاث علامات على خط واحد.', 'Aligne trois symboles.', 'Line up three marks.'] },
    { id: 'four', turns: true, goal: 2, layout: 'strip', start: four, name: ['أربعة تصطف', 'Puissance 4', 'Four in a row'], help: ['أسقط أقراصك وصفّ أربعة.', 'Fais tomber tes jetons et alignes-en quatre.', 'Drop your discs and line up four.'] },
    { id: 'memory', turns: true, goal: 6, layout: 'strip', start: memory, name: ['الذاكرة', 'Mémoire', 'Memory'], help: ['اقلب بطاقتين. من يجد زوجاً يلعب مرة أخرى.', 'Retourne deux cartes. Une paire : tu rejoues.', 'Flip two cards. A pair lets you play again.'] },
    { id: 'boxes', turns: true, goal: 9, layout: 'strip', start: boxes, name: ['المربعات', 'Les carrés', 'Dots and boxes'], help: ['ارسم خطاً في كل دور. من يغلق مربعاً يأخذه ويلعب ثانية.', 'Trace un trait. Fermer un carré fait rejouer.', 'Draw a line. Closing a box wins it and another turn.'] }
  ];

  const useThemes = (d, list) => { d.themes = list; d.maps = list.map((t) => Gfx.names[t]); };
  useThemes(GAMES.find((d) => d.id === 'hockey'), TABLES.map((p) => p.th));
  useThemes(GAMES.find((d) => d.id === 'pong'), COURTS.map((p) => p.th));
  GAMES.forEach((d) => { if (!d.maps && d.id !== 'chess') { useThemes(d, Gfx.names.map((n, k) => k)); d.scene = true; } });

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
    [0, 1, 2, 3].forEach((i) => {
      const card = el('div', 'prof s' + i + (slots[i] === 'off' ? ' off' : ''));
      const b = el('button', 'who'); b.type = 'button';
      b.append(art(headSvg(looks[i]), 'face'), el('b', '', t('pl' + (i + 1))), art(Art.icon.edit, 'pen', 'span'));
      b.addEventListener('click', () => { editing = i; kind = looks[i].k || ''; grid(); sheet.hidden = false; SFX.tap(); });
      const mode = el('button', 'mode', t(slots[i] === 'h' ? 'human' : slots[i] === 'ai' ? 'ai' : 'off')); mode.type = 'button';
      mode.addEventListener('click', () => {
        const order = i ? ['h', 'ai', 'off'] : ['h', 'ai'];
        slots[i] = order[(order.indexOf(slots[i]) + 1) % order.length];
        save('games_slots', JSON.stringify(slots)); versus(); SFX.tap();
      });
      card.append(b, mode); box.append(card);
    });
    const lv = el('div', 'level'); lv.append(el('span', '', t('level')));
    [0, 1, 2].forEach((k) => { const b = el('button', k === diff ? 'on' : '', t('d' + k)); b.type = 'button'; b.addEventListener('click', () => { diff = k; save('games_diff', k); versus(); SFX.tap(); }); lv.append(b); });
    box.append(lv);
  }
  const wear = (av) => { looks[editing] = av; versus(); save('games_av', JSON.stringify(looks)); };
  // تعديل الشخصية قطعة قطعة
  const PART = { a: ['الحيوان', 'Animal', 'Animal'], hr: ['الشعر', 'Coiffure', 'Hair'], hc: ['لون الشعر', 'Couleur', 'Hair color'], hj: ['لون الحجاب', 'Voile', 'Veil color'], sk: ['البشرة', 'Peau', 'Skin'], ey: ['العينان', 'Yeux', 'Eyes'], bd: ['اللحية', 'Barbe', 'Beard'], er: ['الأقراط', 'Boucles', 'Earrings'], c: ['اللباس', 'Tenue', 'Outfit'], h: ['غطاء الرأس', 'Chapeau', 'Hat'], g: ['النظارات', 'Lunettes', 'Glasses'], s: ['الحذاء', 'Chaussures', 'Shoes'] };
  let part = 'h';
  function editor(list) {
    const cur = looks[editing], opts = Fx.partsFor(cur.k || ''), keys = Object.keys(PART).filter((k) => opts[k] && opts[k].length > 1);
    if (!keys.includes(part)) part = keys[0];
    const full = (av) => Fx.svg(av, 'idle', 200, 1, 'down').replace(/ (width|height)="[^"]*"/g, '');
    const me = art(full(cur), 'me'), chips = el('div', 'chips'), box = el('div', 'opts2');
    keys.forEach((k) => { const b = el('button', k === part ? 'on' : '', tr(PART[k])); b.type = 'button'; b.addEventListener('click', () => { part = k; grid(); SFX.tap(); }); chips.append(b); });
    opts[part].forEach((v) => {
      const av = Object.assign({}, cur, { [part]: v });
      const b = art(part === 'c' || part === 's' ? full(av) : headSvg(av), cur[part] === v ? 'on' : '', 'button'); b.type = 'button';
      b.addEventListener('click', () => { const y = box.scrollTop; wear(av); grid(); list.querySelector('.opts2').scrollTop = y; SFX.tap(); });
      box.append(b);
    });
    list.append(me, chips, box);
  }
  function grid() {
    const kinds = $('kinds'), list = $('avGrid'), cur = looks[editing];
    kinds.textContent = ''; list.textContent = '';
    [['', 'animals'], ['m', 'men'], ['f', 'women'], ['edit', 'edit']].forEach(([k, name]) => {
      const b = el('button', k === kind ? 'on' : '', t(name)); b.type = 'button';
      b.addEventListener('click', () => { kind = k; grid(); SFX.tap(); });
      kinds.append(b);
    });
    list.className = kind === 'edit' ? 'editing' : '';
    if (kind === 'edit') return editor(list);
    const choices = kind ? Array.from({ length: 24 }, (_, n) => Fx.clean({ k: kind }, n + 1)) : Fx.parts.a.map((a, n) => Fx.clean({ a }, n + 1));
    choices.forEach((av) => {
      const on = kind ? JSON.stringify(av) === JSON.stringify(cur) : !cur.k && cur.a === av.a;
      const b = art(headSvg(av), on ? 'on' : '', 'button'); b.type = 'button';
      b.addEventListener('click', () => {
        wear(av); sheet.hidden = true; SFX.good();
      });
      list.append(b);
    });
  }
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.hidden = true; });
  versus();
  // طور المبارزة الأعظم: صفحة مستقلة
  const duel = el('a', 'duelcard'); duel.href = 'duel.html';
  duel.append(art('', 'pic', 'i'), el('b', '', tr(['المبارزة الأعظم', 'Le duel suprême', 'The supreme duel'])), el('small', '', tr(['طور جديد: أسلحة، خرائط، زعماء', 'Nouveau : armes, cartes, boss', 'New: weapons, maps, bosses'])));
  $('list').before(duel);
  GAMES.forEach((d) => {
    const b = el('button'); b.type = 'button'; b.dataset.id = d.id;
    b.append(art(d.party ? d.cover() : Art.cover(d.id), '', 'i'), el('b', '', tr(d.name)));
    b.style.setProperty('--n', $('list').children.length);
    b.addEventListener('click', () => { cup = null; open(d); });
    $('list').append(b);
  });
  $('cup').addEventListener('click', () => { cup = newCup(); nextCup(); });
  welcome();
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMenu(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
})();
