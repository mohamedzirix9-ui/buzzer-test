/* طور «مغارة التنين»: منطق اللعبة على هاتف التحكم (المرجع الوحيد للذهب والضجيج) */
(function () {
  'use strict';
  const D = {
    ar: { setup: 'إعدادات مغارة التنين', trips: 'عدد الرحلات', mood: 'مزاج التنين', m0: 'نعسان', m1: 'عادي', m2: 'عصبي', tDecide: 'وقت القرار', tAnswer: 'وقت الجواب', order: 'ترتيب الأسئلة', src: 'مصدر الأسئلة', s0: 'أسئلة المغارة', s1: 'أسئلتي', gold: 'ذهب العمق', o0: 'بالترتيب', o1: 'عشوائية', enter: 'ادخلوا المغارة', back: 'رجوع', need: 'أضف أسئلة اختيارات أولاً (سؤالان على الأقل)', inCave: 'في المغارة', fled: 'خارجها', right: 'الجواب الصحيح', next: 'التالي', pause: 'إيقاف مؤقت', resume: 'متابعة', undo: 'تراجع عن آخر خطوة', finish: 'إنهاء اللعبة', sure: 'إنهاء لعبة المغارة الآن؟', again: 'لعبة جديدة', exit: 'خروج من المغارة', chose: 'اختاروا', answered: 'أجابوا', intro: 'الدخول…', wake: 'استيقظ التنين!', tripEnd: 'انتهت الرحلة', treasure: 'النتيجة النهائية', sec: 'ث' },
    fr: { setup: 'Réglages de la grotte', trips: 'Expéditions', mood: 'Humeur du dragon', m0: 'Endormi', m1: 'Normal', m2: 'Nerveux', tDecide: 'Temps de décision', tAnswer: 'Temps de réponse', order: 'Ordre', src: 'Questions', s0: 'De la grotte', s1: 'Les miennes', gold: 'Or', o0: 'Dans l’ordre', o1: 'Aléatoires', enter: 'Entrer dans la grotte', back: 'Retour', need: 'Ajoutez d’abord des questions à choix (au moins 2)', inCave: 'Dans la grotte', fled: 'Dehors', right: 'Bonne réponse', next: 'Suivant', pause: 'Pause', resume: 'Reprendre', undo: 'Annuler l’étape', finish: 'Terminer', sure: 'Terminer la partie maintenant ?', again: 'Nouvelle partie', exit: 'Quitter la grotte', chose: 'Ont choisi', answered: 'Ont répondu', intro: 'Entrée…', wake: 'Le dragon se réveille !', tripEnd: 'Fin de l’expédition', treasure: 'Résultat final', sec: 's' },
    en: { setup: 'Dragon’s cave settings', trips: 'Trips', mood: 'Dragon’s mood', m0: 'Sleepy', m1: 'Normal', m2: 'Nervous', tDecide: 'Decision time', tAnswer: 'Answer time', order: 'Order', src: 'Questions', s0: 'Cave pack', s1: 'Mine', gold: 'Gold', o0: 'In order', o1: 'Shuffled', enter: 'Enter the cave', back: 'Back', need: 'Add choice questions first (at least 2)', inCave: 'In the cave', fled: 'Outside', right: 'Correct answer', next: 'Next', pause: 'Pause', resume: 'Resume', undo: 'Undo last step', finish: 'Finish game', sure: 'Finish the cave game now?', again: 'New game', exit: 'Leave the cave', chose: 'Chose', answered: 'Answered', intro: 'Entering…', wake: 'The dragon woke!', tripEnd: 'Trip over', treasure: 'Final result', sec: 's' }
  };
  const T = (k) => (D[C.lang] || D.ar)[k];
  const MAXDEPTH = 8;
  const copy = (v) => JSON.parse(JSON.stringify(v));

  // api: {S(), teams(), save(), render(), room(), online(n), anti(), sfxQuiet(), toast(s), pool(), exit()}
  window.DragonHost = function (api) {
    let setup = false, refs = [], watching = '', undo = null, soon = null;
    const S = () => api.S(), G = () => S().dragon;
    const opts = () => (S().dragonOpts = Object.assign({ trips: 3, mood: 1, tDecide: 8, tAnswer: 20, order: 1, src: 0 }, S().dragonOpts));
    const ids = () => api.teams().map((_, i) => i + 1);
    const inside = () => ids().filter((n) => G().inside[n]);
    // المتصلون فقط ننتظرهم
    const allDone = (list) => { const on = list.filter(api.online); return on.length > 0 && on.every((n) => G().done[n]); };
    function stopWatch() { refs.forEach((r) => r.off()); refs = []; watching = ''; clearTimeout(soon); soon = null; }
    function commit() { api.save(); api.render(); }
    const key = () => G().id + '-' + G().seq;
    function step(phase, secs) {
      const g = G();
      stopWatch();
      g.phase = phase; g.seq += 1; g.done = {}; g.choices = {};
      g.startAt = Math.round(Net.now() + 600);
      g.endsAt = secs ? g.startAt + secs * 1000 : 0;
    }
    function watch() {
      const g = G();
      if (!g || g.paused || (g.phase !== 'decide' && g.phase !== 'ask') || watching === key() || !api.room()) return;
      stopWatch();
      watching = key();
      const k = watching, path = g.phase === 'decide' ? 'stakes' : 'answers';
      const ref = Net.room(api.room(), path + '/' + k);
      refs.push(ref);
      ref.on('value', (snap) => {
        if (!G() || key() !== k) return;
        const v = snap.val() || {};
        let added = false;
        inside().forEach((n) => {
          if (!v[n] || G().done[n]) return;
          const x = G().phase === 'decide' ? (Number(v[n].v) ? 1 : 0) : Number(v[n].c);
          G().done[n] = true; G().choices[n] = x; added = true;
        });
        if (!added) return;
        commit();
        if (allDone(inside()) && !soon) soon = setTimeout(() => { soon = null; advance(); }, 900);
      }, Net.denied);
      if (g.phase === 'ask' && api.anti()) {
        Net.room(api.room(), 'flags').remove().catch(Net.denied);
        const fl = Net.room(api.room(), 'flags/' + k);
        refs.push(fl);
        fl.on('value', (snap) => { const v = snap.val() || {}; if (!G() || key() !== k) return; let caught = false; inside().forEach((n) => { if (v[n] && !G().left[n]) { G().left[n] = true; api.cheat(n); caught = true; } }); if (caught) commit(); }, Net.denied);
      }
    }
    function start() {
      const o = opts(), pool = o.src === 0 && window.CaveBank ? CaveBank(C.lang) : api.pool();
      if (pool.length < 2) { api.toast(T('need')); return; }
      const order = pool.map((_, i) => i);
      if (o.order) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const bank = {}, bag = {};
      ids().forEach((n) => { bank[n] = 0; bag[n] = 0; });
      S().dragon = { id: 'd' + Date.now().toString(36), seq: 0, trip: 0, trips: o.trips, mood: o.mood, tDecide: o.tDecide, tAnswer: o.tAnswer, pool: copy(pool), order, qi: 0, bank, bag, inside: {}, done: {}, choices: {}, last: {}, left: {}, noise: 10, depth: 1, gold: 10, won: 0, paused: false };
      setup = false; undo = null;
      api.begin();
      newTrip(true);
    }
    function newTrip(first) {
      const g = G();
      g.trip += 1; g.depth = 1; g.gold = 10; g.noise = 10; g.burned = null; g.lost = null; g.last = {}; g.correct = null;
      const on = ids().filter(api.online), list = on.length ? on : ids();
      g.inside = {};
      list.forEach((n) => { g.inside[n] = true; g.bag[n] = 0; });
      // عتبة الاستيقاظ سرية وتختلف في كل رحلة
      g.threshold = 72 + Math.random() * 28;
      step('intro', first ? 6 : 4);
      commit();
    }
    function ask() {
      const g = G(), q = g.pool[g.order[g.qi % g.order.length]];
      g.qi += 1; g.q = q; g.correct = null; g.left = {}; g.wrongs = 0;
      api.cheatReset();
      step('ask', g.tAnswer);
      commit(); watch();
    }
    function decide() {
      const g = G();
      g.gold = Math.min(160, 10 * Math.pow(2, g.depth - 1));
      step('decide', g.tDecide);
      commit(); watch();
    }
    function resolveDecide() {
      const g = G();
      // من لم يختر يبقى في المغارة
      inside().forEach((n) => {
        if (g.choices[n] === 0) { g.bank[n] += g.bag[n]; g.bag[n] = 0; delete g.inside[n]; g.last[n] = 'flee'; } else g.last[n] = 'go';
      });
      if (!inside().length) tripEnd(); else ask();
    }
    function reveal() {
      const g = G(), list = inside();
      let wrongs = 0;
      list.forEach((n) => {
        const good = !g.left[n] && g.done[n] && g.q.c.includes(g.choices[n]);
        g.last[n] = good ? 'ok' : 'no';
        if (good) g.bag[n] += g.gold; else wrongs += 1;
      });
      const mul = [.75, 1, 1.3][g.mood];
      g.noise = Math.min(100, Math.round(g.noise + (6 + 30 * wrongs / Math.max(1, list.length)) * mul));
      g.wrongs = wrongs; g.won = g.gold;
      g.correct = g.q.c;
      step('reveal', 5);
      commit();
    }
    function afterReveal() {
      const g = G();
      // في المنطقة الحمراء قد يستيقظ في أي لحظة، وعند العتبة يستيقظ حتماً
      const mul = [.6, 1, 1.4][g.mood];
      if (g.noise >= g.threshold || (g.noise >= 70 && Math.random() < (g.noise - 65) / 140 * mul)) { wake(); return; }
      if (g.depth >= MAXDEPTH) { inside().forEach((n) => { g.bank[n] += g.bag[n]; g.bag[n] = 0; }); tripEnd(); return; }
      g.depth += 1;
      decide();
    }
    function wake() {
      const g = G();
      g.burned = {}; g.lost = {};
      inside().forEach((n) => { g.burned[n] = true; g.lost[n] = g.bag[n]; g.bag[n] = 0; });
      g.noise = 100;
      step('wake', 8);
      commit();
    }
    function tripEnd() {
      step('tripEnd', 5);
      commit();
    }
    function treasure() {
      const g = G();
      inside().forEach((n) => { if (!(g.burned && g.burned[n])) { g.bank[n] += g.bag[n]; g.bag[n] = 0; } });
      step('treasure', 0);
      commit();
    }
    // ينقل اللعبة خطوة واحدة (بانتهاء الوقت أو باكتمال الاختيارات أو بزر «التالي»)
    function advance() {
      const g = G();
      if (!g || g.phase === 'treasure' || g.paused) return;
      const before = copy(g);
      if (g.phase === 'intro') { undo = null; ask(); return; }
      if (g.phase === 'decide') { undo = before; resolveDecide(); }
      else if (g.phase === 'ask') { undo = before; reveal(); }
      else if (g.phase === 'reveal') afterReveal();
      else if (g.phase === 'wake') tripEnd();
      else if (g.phase === 'tripEnd') { undo = null; if (g.trip >= g.trips) treasure(); else newTrip(false); }
    }
    function pause(on) {
      const g = G();
      if (!g) return;
      if (on && !g.paused) { g.remain = g.endsAt ? Math.max(3000, g.endsAt - Net.now()) : 0; g.paused = true; stopWatch(); }
      else if (!on && g.paused) {
        g.paused = false;
        if (g.remain) { g.startAt = Math.round(Net.now() + 500); g.endsAt = g.startAt + g.remain; }
      }
      commit(); watch();
    }
    function takeBack() {
      if (!undo) return;
      const seq = G().seq;
      stopWatch();
      // رقم خطوة جديد حتى تُفتح أزرار الفرق من جديد
      S().dragon = Object.assign(copy(undo), { seq: seq + 1, done: {}, choices: {}, left: {}, paused: true });
      S().dragon.remain = (S().dragon.phase === 'ask' ? S().dragon.tAnswer : S().dragon.tDecide) * 1000;
      undo = null;
      commit();
    }
    function exit() { stopWatch(); S().dragon = null; setup = false; undo = null; api.exit(); }

    setInterval(() => {
      const g = G();
      if (!g || !window.Net || !Net.connected || !api.room()) return;
      if (!g.paused) watch();
      if (!g.paused && g.endsAt && Net.now() > g.endsAt + 700 && !soon) advance();
    }, 250);

    // ---------- لوحة التحكم ----------
    function panel(a, button, row) {
      const g = G(), el = C.el;
      if (!g) {
        const o = opts();
        const hero = el('div', 'dhead'); hero.innerHTML = '<span>' + window.MODEART.cave + '</span><b></b>'; hero.querySelector('b').textContent = T('setup').replace('🐉 ', ''); a.appendChild(hero);
        const seg = (label, k, values, names) => {
          a.appendChild(el('div', 'muted', label));
          const s = el('div', 'seg'); s.dataset.opt = k;
          values.forEach((v, i) => { const b = el('button', o[k] === v ? 'on' : '', names[i]); b.addEventListener('click', () => { o[k] = v; commit(); }); s.appendChild(b); });
          a.appendChild(s);
        };
        seg(T('src'), 'src', [0, 1], [T('s0'), T('s1')]);
        seg(T('trips'), 'trips', [1, 2, 3, 5], ['1', '2', '3', '5']);
        seg(T('mood'), 'mood', [0, 1, 2], [T('m0'), T('m1'), T('m2')]);
        seg(T('tDecide'), 'tDecide', [5, 8, 12], ['5', '8', '12'].map((x) => x + ' ' + T('sec')));
        seg(T('tAnswer'), 'tAnswer', [10, 20, 30], ['10', '20', '30'].map((x) => x + ' ' + T('sec')));
        seg(T('order'), 'order', [0, 1], [T('o0'), T('o1')]);
        const go = button('primary big', T('enter'), start, 'play'); go.id = 'dStart';
        a.append(go, button('', T('back'), () => { setup = false; api.exit(); }, 'x'));
        return;
      }
      const head = el('div', 'who', T(g.phase === 'decide' ? 'chose' : g.phase === 'ask' ? 'answered' : g.phase === 'reveal' ? 'right' : g.phase));
      head.id = 'who';
      const list = inside();
      if (g.phase === 'decide' || g.phase === 'ask') head.appendChild(el('small', '', Object.keys(g.done).length + ' / ' + list.length));
      a.appendChild(head);
      const face = (n, cls) => { const d = api.teams()[n - 1], x = el('div', 'dteam ' + cls); const p = el('i'); p.innerHTML = Fx.svg(d.av, 'idle', 48, n); const nm = el('span', '', d.name); nm.dir = 'auto'; x.append(p, nm); return x; };
      const coins = (v) => { const x = el('b', 'dcoin'); x.append(el('i'), document.createTextNode(String(v))); return x; };
      const info = el('div', 'dstats');
      [[Dragon.T('trip'), g.trip + '/' + g.trips], [Dragon.T('depth'), g.depth]].forEach(([k, v]) => { const x = el('div'); x.append(el('small', '', k), el('b', '', v)); info.appendChild(x); });
      const gx = el('div'); gx.append(el('small', '', T('gold')), coins(g.gold)); info.appendChild(gx);
      a.appendChild(info);
      const nz = el('div', 'dmeter'); const bar = el('i'); bar.style.width = g.noise + '%'; nz.append(bar, el('span', '', Dragon.T('noise') + ' ' + g.noise + '%')); a.appendChild(nz);
      if (g.phase !== 'treasure') {
        const tm = el('div', 'dteams');
        ids().forEach((n) => { const x = face(n, (g.inside[n] ? 'in' : 'out') + (g.done[n] && (g.phase === 'ask' || g.phase === 'decide') ? ' done' : '')); x.append(el('small', '', g.inside[n] ? T('inCave') : T('fled')), coins((g.bank[n] || 0) + (g.bag[n] || 0))); tm.appendChild(x); });
        a.appendChild(tm);
      }
      if ((g.phase === 'ask' || g.phase === 'reveal') && g.q) {
        const q = el('div', 'dquest'); const h = el('h3', '', g.q.q); h.dir = 'auto'; q.appendChild(h);
        const letters = C.letters();
        g.q.options.forEach((o, k) => { const x = el('div', 'o' + k + (g.q.c.includes(k) ? ' good' : '')); x.dir = 'auto'; x.textContent = (g.q.c.includes(k) ? '✓ ' : letters[k] + ' · ') + o; q.appendChild(x); });
        a.appendChild(q);
      }
      if (g.phase === 'treasure') {
        const rank = el('div', 'dteams rank');
        ids().slice().sort((x, y) => g.bank[y] - g.bank[x]).forEach((n, i) => { const x = face(n, 'r' + i); x.prepend(el('em', '', i + 1)); x.appendChild(coins(g.bank[n])); rank.appendChild(x); });
        a.appendChild(rank);
        const again = button('primary big', T('again'), () => { S().dragon = null; setup = true; commit(); }, 'play'); again.id = 'dAgain';
        const out = button('', T('exit'), exit, 'x'); out.id = 'dExit';
        a.append(again, out);
        return;
      }
      const nx = button('primary big', T('next'), () => { if (soon) { clearTimeout(soon); soon = null; } advance(); }, 'play'); nx.id = 'dNext'; nx.disabled = g.paused;
      const pz = button('', T(g.paused ? 'resume' : 'pause'), () => pause(!g.paused)); pz.id = 'dPause';
      const un = button('', T('undo'), takeBack); un.id = 'dUndo'; un.disabled = !undo;
      const fin = button('', T('finish'), () => { if (confirm(T('sure'))) { g.paused = false; treasure(); } }); fin.id = 'dFinish';
      a.append(nx, row(pz, un), fin);
    }
    function view() {
      const g = G();
      const ask = g.phase === 'ask' || g.phase === 'reveal';
      const done = {};
      Object.keys(g.done).forEach((n) => { done[n] = true; });
      return {
        question: ask && g.q ? g.q.q : '',
        options: ask && g.q ? g.q.options : null,
        correct: g.phase === 'reveal' ? g.correct : null,
        goId: g.id + '-' + g.seq,
        // قرار الفريق لا يُنشر قبل نهاية الوقت، فقط أنه اختار
        dragon: { id: g.id, seq: g.seq, phase: g.phase, trip: g.trip, trips: g.trips, depth: g.depth, gold: g.gold, won: g.won, noise: g.noise, startAt: g.startAt, endsAt: g.endsAt, paused: g.paused, inside: g.inside, bag: g.bag, bank: g.bank, done, last: g.last, burned: g.burned || null, lost: g.lost || null, wrongs: g.wrongs || 0 }
      };
    }
    return {
      T,
      active: () => !!G() || setup,
      open() { setup = true; commit(); },
      // بعد إعادة تحميل الصفحة تبقى اللعبة متوقفة حتى يضغط الحكم «متابعة»
      restore() { const g = G(); if (g && !g.paused && g.phase !== 'treasure') { g.paused = true; g.remain = 8000; } },
      reset() { stopWatch(); S().dragon = null; setup = false; undo = null; },
      panel,
      hold() { if (G() && G().phase !== 'treasure') pause(true); else stopWatch(); },
      view: () => (G() ? view() : null)
    };
  };
})();
