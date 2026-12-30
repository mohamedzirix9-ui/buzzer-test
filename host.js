/* منطق هاتف التحكم: هو المرجع الوحيد للنقاط والأدوار */
(function () {
  'use strict';
  const $ = C.$, t = C.t;
  const KEY = 'buzzer_host_v2';
  const num = (v) => Math.round(Number(v) * 1000) / 1000;
  const newTeam = (i) => ({ name: t('team') + ' ' + (i + 1), color: C.COLORS[i], score: 0, streak: 0, av: Fx.def(i + 1) });

  let S = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  const defaults = { lang: C.lang, theme: 'sunset', anti: true, antiBlur: true, cheatPen: 0, showQ: true, teams: null, total: 5, round: 1, ties: 0, timerOn: true, seconds: 15, autoTie: true, autoRandom: true, point: 1, deduct: false, penalty: 1, allowNeg: true, steal: true, stealSeconds: 5, early: true, reveal: true, lastMult: 1, multPen: false, streakBonus: 0, streakFrom: 3, sound: true, volume: 90, awake: true, mult: 1, history: [], questions: [], quiz: [], mode: 'buzz', review: [], choiceSeconds: 20, sets: [], setId: null, fastest: null, champion: null };
  if (!S) {
    S = Object.assign({}, defaults);
    // استرجاع أسماء وألوان الفرق من النسخة السابقة
    try {
      const old = JSON.parse(localStorage.getItem('buzzer_app_pro_v8') || 'null');
      if (old && old.teams) S.teams = [1, 2].map((n, i) => Object.assign(newTeam(i), { name: old.teams[n].name, color: old.teams[n].color }));
    } catch (e) {}
  }
  S = Object.assign({}, defaults, S);
  C.setLang(S.lang);
  // مظهر اختير من صفحة البداية
  try { const pick = localStorage.getItem('buzzer_theme_pick'); if (pick) { S.theme = pick; localStorage.removeItem('buzzer_theme_pick'); } } catch (e) {}
  if (!Theme.list.some((x) => x.id === S.theme)) S.theme = 'sunset';
  if (!S.teams || S.teams.length < 2) S.teams = [newTeam(0), newTeam(1)];

  // حالة الجولة (لا تُحفظ)
  let phase = S.dragon ? 'dragon' : S.champion ? 'champion' : 'idle';
  let goId = '', startAt = 0, endsAt = 0, turn = 'normal', turnTeam = 0, turnEndsAt = 0, elapsed = '';
  let locked = {}, buzzes = {}, queue = [], reveal = null, undo = null, showAnswer = false;
  let armTimer = null, decideTimer = null, refs = [];
  let picks = {}, live = null, allTimer = null, editMode = S.mode;
  let room = '', players = {}, lastView = '';
  let W = null, tvReview = false;
  // حركات الفوز والخسارة: تُنشر للأجهزة الأخرى بعد كل نتيجة
  let fx = null, before = {}, outs = {}, seen = {}, cheats = [];
  const scores = () => { const o = {}; S.teams.forEach((x, i) => { o[i + 1] = x.score; }); return o; };
  const full = (n) => ({ n, name: team(n).name, color: team(n).color, av: Fx.clean(team(n).av, n), score: team(n).score });
  const fxId = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  // وضع الفريق الآن: ترتيبه وفارقه وسلسلته، ومنه يُختار إحساسه وحركته
  function moodsFor(seed, event) {
    const rank = (o, n) => 1 + ids().filter((k) => o[k] > o[n]).length, now = scores(), out = {}, place = {};
    ids().forEach((n) => {
      const others = ids().filter((k) => k !== n).map((k) => now[k]), top = Math.max(now[n], ...others);
      let losses = 0;
      for (let i = S.history.length - 1; i >= 0; i--) { const h = S.history[i]; if (h.team !== team(n).name) continue; if (h.result === 'correct' || h.result === 'steal') break; losses++; }
      const mine = S.history.filter((h) => h.n === n && h.round === S.round).pop();
      const s = { stole: !!mine && mine.result === 'steal', fast: !!mine && Number(mine.time) > 0 && Number(mine.time) < 1.5, i: n - 1, n: S.teams.length, rank: rank(now, n), was: rank(Object.assign({}, now, before), n), streak: team(n).streak, losses, gap: num(top - now[n]), lead: num(now[n] - Math.max(...others)), late: S.total > 0 && S.round >= S.total * .6 };
      const e = event(n) || 'idle';
      out[n] = Moves.pick(Moves.mood(e, s), seed + ':' + n, n);
      // درجة التوتر من 0 إلى 3: أواخر المباراة، تقارب النقاط، تتابع الأخطاء
      out[n].k = (s.late ? 1 : 0) + (s.gap <= 1 || (s.rank === 1 && s.lead <= 1) ? 1 : 0) + (s.losses >= 2 ? 1 : 0);
      if ((e === 'win' || e === 'lose' || e === 'idle') && s.rank !== s.was && (s.rank === 1 || s.was === 1 || s.rank === S.teams.length || Math.abs(s.rank - s.was) > 1)) place[n] = { rank: s.rank, was: s.was, move: Moves.pick(s.rank < s.was ? (s.rank === 1 ? 'proud' : 'comeback') : (s.was === 1 ? 'shock' : 'determined'), seed + 'p' + n) };
    });
    return { moods: out, place };
  }
  function celebrate(winners, losers) {
    fx = { id: fxId(), winners, losers, before, pts: winners.length ? num(team(winners[0]).score - (before[winners[0]] || 0)) : 0 };
    Object.assign(fx, moodsFor(fx.id, (n) => (cheats.includes(n) ? 'caught' : winners.includes(n) ? 'win' : losers.includes(n) ? 'lose' : '')));
    if (winners.length || losers.length) Fx.play('banner', { winners: winners.map(full), losers: losers.map(full) }, { duration: 2.6, max: 1.3 });
  }
  // من يغادر صفحته أثناء الجولة يُحرم منها (وضع منع الغش)، وقد تُخصم منه نقاط
  function punish(n) {
    outs[n] = true; cheats.push(n);
    const d = team(n), had = d.score;
    let after = num(had - (S.cheatPen || 0));
    if (!S.allowNeg && after < 0) after = Math.min(0, had);
    d.score = after; d.streak = 0;
    log(n, 'left', num(after - had));
  }
  function onFlags(v) {
    if (!S.anti || (phase !== 'armed' && phase !== 'go' && phase !== 'answer')) return;
    let changed = false, turnLost = false;
    ids().forEach((n) => {
      if (!v[n] || outs[n]) return;
      changed = true;
      punish(n);
      locked[n] = true; delete picks[n];
      if (phase === 'answer' && turnTeam === n) turnLost = true;
    });
    if (!changed) return;
    sfx('wrong'); save();
    if (turnLost) {
      // صاحب الدور غادر: يمر الدور لغيره دون انتظار الحَكَم
      const free = eligible();
      if (!free.length) { celebrate([], cheats.slice()); finishRound(); }
      else give(queue.find((n) => !locked[n]) || free[0], 'pass');
    } else if (phase === 'answer') render();
    else if (isChoice()) { render(); checkAll(); } else if (!eligible().length) finishRound(); else { evaluate(); render(); }
  }

  // المجموعة المفتوحة تتحدث تلقائياً مع كل تعديل
  const snapshot = () => JSON.parse(JSON.stringify({ questions: S.questions, quiz: S.quiz, total: Math.max(0, S.total - S.ties) }));
  const save = () => {
    const cur = S.setId && S.sets.find((x) => x.id === S.setId);
    if (cur) Object.assign(cur, snapshot());
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { C.toast(t('saveFail')); }
  };
  const team = (n) => S.teams[n - 1];
  const ids = () => S.teams.map((_, i) => i + 1);
  const eligible = () => ids().filter((n) => !locked[n]);
  const isLast = () => S.total > 0 && S.round >= S.total;
  const mult = () => Math.max(S.mult, isLast() ? S.lastMult : 1);
  const isChoice = () => S.mode === 'choice';
  // السؤال مرتبط برقم الجولة: الجولة 1 ← السؤال 1
  // الأجوبة الصحيحة قائمة (النسخ القديمة كانت تحفظ رقماً واحداً)
  const rights = (x) => [].concat(x && x.c !== undefined && x.c !== null ? x.c : []).map(Number).filter((k) => k >= 0 && k < 4);
  const rightText = (x) => rights(x).map((k) => (x.o[k] || '').trim()).filter(Boolean).join(' · ');
  const question = () => { const x = (isChoice() ? S.quiz : S.questions)[S.round - 1]; return x && x.q && x.q.trim() ? x : null; };
  // سؤال اختيارات جاهز للعب: نص + جوابان على الأقل + جواب صحيح محدد
  function playable() {
    const x = S.quiz[S.round - 1];
    if (!x || !x.q || !x.q.trim() || !rightText(x)) return null;
    const kept = x.o.map((v, i) => ({ v: (v || '').trim(), i })).filter((o) => o.v);
    if (kept.length < 2) return null;
    return { q: x.q.trim(), options: kept.map((o) => o.v), c: kept.map((o, k) => (rights(x).includes(o.i) ? k : -1)).filter((k) => k >= 0) };
  }
  const roundLabel = () => (S.ties && isLast() ? t('tiebreak') : t('round') + ' ' + S.round + (S.total ? ' / ' + S.total : '')) + (mult() > 1 ? ' ×' + mult() : '');
  const pointsFor = (n) => num(S.point * mult() + (S.streakBonus > 0 && team(n).streak + 1 >= S.streakFrom ? S.streakBonus : 0));

  // ---------- الأصوات: تُجدول على نفس اللحظة في كل الأجهزة ----------
  function sfx(name) {
    if (!S.sound) return;
    let delay = 0;
    if (room && Net.connected) {
      delay = 0.4;
      Net.room(room, 'sfx').set({ id: Math.random().toString(36).slice(2, 9), name, at: Net.now() + 400 }).catch(() => {});
    }
    Sounds.play(C.audio(), name, S.volume / 100, delay);
  }

  // ---------- سير الجولة ----------
  function stopRound() {
    clearTimeout(armTimer); clearTimeout(decideTimer); clearTimeout(allTimer); allTimer = null;
    armTimer = decideTimer = null;
    refs.forEach((r) => r.off());
    refs = [];
    turnEndsAt = 0; endsAt = 0;
  }
  function takeUndo() {
    undo = JSON.stringify({ teams: S.teams, round: S.round, total: S.total, ties: S.ties, history: S.history, mult: S.mult, fastest: S.fastest, champion: S.champion, review: S.review });
  }
  function log(n, result, points, time) {
    S.history.push({ n, round: S.round, team: n ? team(n).name : '', color: n ? team(n).color : '', result, points: points || 0, time: time || '' });
    if (S.history.length > 300) S.history.shift();
  }

  // تسليح الأزرار: تأخير عشوائي حتى لا يمكن توقع الإشارة
  function arm(kind) {
    stopRound();
    turn = kind;
    turnTeam = 0;
    buzzes = {};
    phase = 'armed';
    goId = 'g' + Date.now().toString(36);
    const wait = 1500 + Math.random() * 1500;
    startAt = Math.round(Net.now() + wait);
    Net.room(room, 'buzz').remove().catch(Net.denied);
    Net.room(room, 'early').remove().catch(Net.denied);
    Net.room(room, 'flags').remove().catch(Net.denied);
    const id = goId;
    const watch = (path, fn) => {
      const ref = Net.room(room, path + '/' + id);
      refs.push(ref);
      ref.on('value', (s) => { if (id === goId) fn(s.val() || {}); }, Net.denied);
    };
    watch('buzz', (v) => { buzzes = v; evaluate(); });
    watch('early', onEarly);
    watch('flags', onFlags);
    armTimer = setTimeout(begin, wait);
    render();
  }
  function armChoice(data) {
    stopRound();
    turn = 'normal'; turnTeam = 0; picks = {}; live = data; buzzes = {};
    phase = 'armed';
    goId = 'g' + Date.now().toString(36);
    startAt = Math.round(Net.now() + 2500);
    Net.room(room, 'answers').remove().catch(Net.denied);
    const id = goId;
    const ref = Net.room(room, 'answers/' + id);
    refs.push(ref);
    ref.on('value', (s) => {
      if (id !== goId) return;
      const v = s.val() || {};
      let added = false;
      // أول اختيار فقط هو المعتمد
      ids().forEach((n) => { if (v[n] && !picks[n] && !locked[n]) { picks[n] = v[n]; added = true; } });
      if (added) { render(); checkAll(); }
    }, Net.denied);
    Net.room(room, 'flags').remove().catch(Net.denied);
    const fl = Net.room(room, 'flags/' + id);
    refs.push(fl);
    fl.on('value', (s) => { if (id === goId) onFlags(s.val() || {}); }, Net.denied);
    armTimer = setTimeout(begin, 2500);
    render();
  }
  function checkAll() {
    if (!isChoice() || phase !== 'go' || allTimer) return;
    const online = ids().filter((n) => players[n] && players[n].online);
    if (online.length && online.every((n) => picks[n] || locked[n])) allTimer = setTimeout(finishChoice, 700);
  }
  function finishChoice() {
    if (phase !== 'go' || !live) return;
    takeUndo();
    const chosen = {};
    let winners = 0;
    const wins = [], loses = [];
    ids().forEach((n) => {
      const p = locked[n] ? null : picks[n], d = team(n);
      if (!p || !(p.c >= 0 && p.c < live.options.length) || p.r > S.choiceSeconds + 1) { d.streak = 0; if (players[n] && players[n].online) loses.push(n); return; }
      chosen[n] = p.c;
      const r = Number(p.r).toFixed(2);
      if (live.c.includes(p.c)) {
        const pts = pointsFor(n);
        d.streak += 1; d.score = num(d.score + pts); winners += 1; wins.push(n);
        if (!S.fastest || Number(r) < Number(S.fastest.time)) S.fastest = { name: d.name, time: r };
        log(n, 'correct', pts, r);
      } else {
        let delta = 0;
        if (S.deduct) {
          const before = d.score;
          let after = num(before - S.penalty * (S.multPen ? mult() : 1));
          if (!S.allowNeg && after < 0) after = Math.min(0, before);
          d.score = after; delta = num(after - before);
        }
        d.streak = 0; loses.push(n);
        log(n, 'wrong', delta, r);
      }
    });
    if (!Object.keys(chosen).length) log(0, 'zero');
    sfx(winners ? 'correct' : 'wrong');
    celebrate(wins, loses);
    finishRound({ q: live.q, a: live.c.map((k) => live.options[k]).join(' · '), options: live.options, c: live.c, picks: chosen });
  }
  function begin() {
    phase = 'go';
    const dur = isChoice() ? S.choiceSeconds : turn === 'steal' ? S.stealSeconds : (S.timerOn ? S.seconds : 0);
    endsAt = dur ? startAt + dur * 1000 : 0;
    if (isChoice()) checkAll(); else evaluate();
    render();
  }
  function onEarly(v) {
    if (!S.early || (phase !== 'armed' && phase !== 'go')) return;
    let changed = false;
    ids().forEach((n) => {
      if (v[n] && !locked[n]) {
        locked[n] = true; changed = true;
        team(n).streak = 0;
        log(n, 'early');
        C.toast(team(n).name + ' · ' + t('h_early'));
      }
    });
    if (!changed) return;
    sfx('wrong');
    save();
    if (!eligible().length) finishRound(); else { evaluate(); render(); }
  }
  // بعد أول ضغطة ننتظر لحظة، ثم يفوز صاحب أقصر زمن استجابة
  function validBuzzes() {
    const dur = endsAt ? (endsAt - startAt) / 1000 : Infinity;
    return eligible().filter((n) => buzzes[n] && buzzes[n].r >= 0 && buzzes[n].r <= dur + 0.3).sort((a, b) => buzzes[a].r - buzzes[b].r);
  }
  function evaluate() {
    if (phase !== 'go' || decideTimer || !validBuzzes().length) return;
    decideTimer = setTimeout(() => {
      decideTimer = null;
      const order = validBuzzes();
      if (!order.length) return;
      const best = order[0];
      const r = buzzes[best].r.toFixed(2);
      if (!S.fastest || Number(r) < Number(S.fastest.time)) S.fastest = { name: team(best).name, time: r };
      queue = order.slice(1);
      give(best, turn, r);
      sfx(C.TONES[best - 1]);
    }, 700);
  }
  function give(n, kind, time) {
    stopRound();
    phase = 'answer';
    const id = goId, flags = Net.room(room, 'flags/' + id);
    refs.push(flags);
    flags.on('value', (s) => { if (id === goId && phase === 'answer') onFlags(s.val() || {}); }, Net.denied);
    turnTeam = n;
    turn = kind;
    elapsed = time || '';
    if (kind === 'steal') turnEndsAt = Math.round(Net.now() + S.stealSeconds * 1000);
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    save();
    render();
  }
  function timeUp() {
    if (isChoice()) { if (phase === 'go') { sfx('t_alarm'); finishChoice(); } return; }
    if (phase === 'answer' && turn === 'steal') { sfx(S.timerTone || 't_alarm'); wrong(); return; }
    sfx('t_alarm');
    const free = eligible();
    if (turn === 'normal' && S.autoRandom && free.length === ids().length) {
      give(free[Math.floor(Math.random() * free.length)], 'random');
      return;
    }
    takeUndo();
    log(0, 'zero');
    finishRound();
  }
  function correct() {
    if (phase !== 'answer') return;
    const n = turnTeam;
    takeUndo();
    const pts = pointsFor(n);
    ids().forEach((i) => { team(i).streak = i === n ? team(i).streak + 1 : 0; });
    team(n).score = num(team(n).score + pts);
    log(n, turn === 'normal' || turn === 'random' ? 'correct' : 'steal', pts, turn === 'normal' ? elapsed : '');
    sfx('correct');
    celebrate([n], []);
    finishRound();
  }
  function wrong() {
    if (phase !== 'answer') return;
    const n = turnTeam;
    takeUndo();
    let delta = 0;
    if (S.deduct && (turn === 'normal')) {
      const before = team(n).score;
      let after = num(before - S.penalty * (S.multPen ? mult() : 1));
      if (!S.allowNeg && after < 0) after = Math.min(0, before);
      team(n).score = after;
      delta = num(after - before);
    }
    team(n).streak = 0;
    log(n, turn === 'steal' ? 'stealfail' : 'wrong', delta, turn === 'normal' ? elapsed : '');
    locked[n] = true;
    sfx('wrong');
    const free = eligible();
    celebrate([], [n]);
    save();
    // فريقان: يذهب الدور مباشرة للآخر. أكثر: يتنافس الباقون على السرقة
    if (!S.steal || !free.length || (turn === 'steal' && S.teams.length === 2)) finishRound();
    else if (free.length === 1) give(free[0], 'steal');
    else arm('steal');
  }
  function pass() {
    if (phase !== 'answer') return;
    locked[turnTeam] = true;
    const free = eligible();
    if (!free.length) { takeUndo(); log(0, 'zero'); finishRound(); return; }
    let next = queue.find((n) => !locked[n]);
    if (!next) next = free.find((n) => n > turnTeam) || free[0];
    give(next, 'pass');
  }
  // سطر في ورقة المراجعة: السؤال وجوابه ونتيجة كل فريق
  function record(result, q) {
    const res = {};
    ids().forEach((n) => { res[n] = 'none'; });
    S.history.filter((h) => h.round === S.round && h.n).forEach((h) => {
      res[h.n] = h.result === 'correct' || h.result === 'steal' || h.result === 'wbet' ? 'ok' : 'no';
    });
    if (!q && !S.history.some((h) => h.round === S.round)) return;
    const choice = !!(result && result.options);
    S.review = (S.review || []).filter((x) => x.r !== S.round).concat({ r: S.round, kind: S.mode, wager: !!(result && result.wager), q: result && result.q ? result.q : q ? q.q : '', a: choice ? result.a : (q && q.a) || (result && result.a) || '', res });
  }
  function finishRound(result) {
    stopRound();
    const q = isChoice() && result ? null : question();
    record(result, q || (result ? { q: result.q, a: result.a } : null));
    reveal = result || (q ? { q: q.q, a: S.reveal ? q.a || '' : '' } : null);
    S.mult = 1;
    phase = 'idle';
    locked = {}; queue = []; turnTeam = 0; turn = 'normal'; showAnswer = false;
    if (isLast()) {
      const top = Math.max(...S.teams.map((x) => x.score));
      const leaders = ids().filter((n) => team(n).score === top);
      if (leaders.length > 1 && S.autoTie) {
        log(0, 'tie');
        S.total += 1; S.ties += 1; S.round += 1;
        C.toast(t('tieAdded'));
      } else {
        S.champion = { winners: leaders };
        phase = 'champion';
        if (!fx) fx = { id: fxId(), winners: [], losers: [], before: scores() };
        fx.end = moodsFor(fx.id + 'end', () => 'end').moods;
        setTimeout(() => sfx('applause'), 900);
      }
    } else S.round += 1;
    save();
    render();
  }
  let intro = null, introDone = false;
  function stopIntro() { clearTimeout(intro); intro = null; introDone = false; }
  function start() {
    if (phase !== 'idle' || intro) return;
    if (!room || !Net.connected) { C.toast(Net.error || t('connecting')); return; }
    const data = isChoice() ? playable() : null;
    if (isChoice() && !data) { C.toast(t('needQ') + ' ' + S.round); openEditor(S.round - 1); return; }
    C.audio();
    reveal = null; locked = {}; showAnswer = false; tvReview = false;
    fx = null; outs = {}; cheats = []; before = scores(); Fx.stop();
    // أول جولة: يقدّم كل فريق حركة البداية قبل السؤال
    if (!introDone && !S.history.length && S.round === 1) {
      introDone = true;
      fx = { id: fxId(), kind: 'start', winners: [], losers: [] };
      fx.moods = moodsFor(fx.id, () => 'start').moods;
      intro = setTimeout(() => { intro = null; start(); }, 4200);
      render();
      return;
    }
    if (data) armChoice(data); else arm('normal');
  }
  function cancelRound() {
    stopRound();
    phase = 'idle'; locked = {}; turnTeam = 0; turn = 'normal';
    render();
  }
  function doUndo() {
    if (!undo) return;
    const wasIdle = phase === 'idle' || phase === 'champion';
    if (!wasIdle) stopRound();
    Object.assign(S, JSON.parse(undo));
    cheats = []; outs = {}; stopIntro(); undo = null; reveal = null; fx = null; Fx.stop(); locked = {}; turnTeam = 0;
    phase = S.champion ? 'champion' : 'idle';
    save();
    render();
  }
  function resetMatch() {
    stopRound();
    takeUndo();
    S.teams.forEach((x) => { x.score = 0; x.streak = 0; });
    S.total = Math.max(0, S.total - S.ties);
    S.round = 1; S.ties = 0; S.history = []; S.review = []; S.mult = 1; S.fastest = null; S.champion = null;
    stopIntro(); cave.reset(); cheats = []; outs = {}; phase = 'idle'; locked = {}; reveal = null; fx = null; Fx.stop(); turnTeam = 0; W = null; tvReview = false;
    save();
    render();
  }

  // ---------- المراهنة: رهان سري ثم سؤال واحد للجميع ----------
  // مع منع النقاط السالبة لا يراهن الفريق بأكثر من رصيده، ورصيد 0 يعني لا رهان
  const maxStake = (n) => (S.allowNeg ? Math.max(Math.floor(team(n).score), Math.ceil(3 * S.point)) : Math.max(0, num(team(n).score)));
  function startWager() {
    if (phase !== 'idle' || intro) return;
    if (!room || !Net.connected) { C.toast(Net.error || t('connecting')); return; }
    const data = isChoice() ? playable() : question();
    if (!data) { C.toast(t('needQ') + ' ' + S.round); openEditor(S.round - 1); return; }
    C.audio(); stopRound(); Fx.stop(); fx = null; reveal = null; outs = {}; cheats = []; before = scores(); tvReview = false;
    phase = 'wager';
    W = { id: 'w' + Date.now().toString(36), stage: 'stake', data, topic: '', stakes: {}, answers: {}, ok: {} };
    ids().forEach((n) => { if (maxStake(n) <= 0) W.stakes[n] = 0; });
    goId = W.id;
    watchRoom('stakes/' + W.id, (v) => { if (W.stage === 'stake') { ids().forEach((n) => { if (v[n]) W.stakes[n] = Math.max(0, Math.min(maxStake(n), Number(v[n].v) || 0)); }); render(); } });
    render();
  }
  function watchRoom(path, fn) {
    const id = goId, ref = Net.room(room, path);
    refs.push(ref);
    ref.on('value', (s) => { if (W && W.id === id) fn(s.val() || {}); }, Net.denied);
  }
  function showWager() {
    if (!W || W.stage !== 'stake') return;
    stopRound();
    W.stage = 'question';
    startAt = Math.round(Net.now() + 1000);
    endsAt = startAt + Math.max(isChoice() ? S.choiceSeconds : 45, 5) * 1000;
    watchRoom('answers/' + W.id, (v) => {
      if (W.stage !== 'question') return;
      ids().forEach((n) => { if (v[n] && !W.answers[n]) W.answers[n] = v[n]; });
      render();
      const online = ids().filter((n) => players[n] && players[n].online);
      if (online.length && online.every((n) => W.answers[n] || outs[n])) closeWager();
    });
    watchRoom('flags/' + W.id, (v) => { if (!S.anti || W.stage !== 'question') return; let caught = false; ids().forEach((n) => { if (v[n] && !outs[n]) { punish(n); caught = true; } }); if (caught) { sfx('wrong'); save(); render(); } });
    sfx('t_alarm');
    render();
  }
  const plain = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, '');
  function closeWager() {
    if (!W || W.stage !== 'question') return;
    stopRound(); endsAt = 0;
    W.stage = 'judge';
    ids().forEach((n) => {
      const a = W.answers[n];
      W.ok[n] = !outs[n] && !!a && (isChoice() ? W.data.c.includes(a.c) : !!plain(W.data.a) && plain(a.t) === plain(W.data.a));
    });
    if (isChoice()) applyWager(); else render();
  }
  function applyWager() {
    if (!W || W.stage !== 'judge') return;
    takeUndo();
    const wins = [], loses = [], results = [], chosen = {};
    ids().forEach((n) => {
      const d = team(n), stake = W.stakes[n] || 0, good = !!W.ok[n];
      if (W.answers[n] && isChoice()) chosen[n] = W.answers[n].c;
      const had = d.score;
      let after = num(had + (good ? stake : -stake));
      if (!S.allowNeg && after < 0) after = Math.min(0, had);
      d.score = after;
      const lost = num(had - after);
      d.streak = good ? d.streak + 1 : 0;
      (good ? wins : loses).push(n);
      log(n, good ? 'wbet' : 'wlost', good ? stake : -lost);
      results.push({ name: d.name, stake: good ? stake : lost, ok: good });
    });
    const data = W.data;
    const result = isChoice()
      ? { q: data.q, a: data.c.map((k) => data.options[k]).join(' · '), options: data.options, c: data.c, picks: chosen }
      : { q: data.q, a: data.a || '' };
    result.wager = results;
    W = null; phase = 'idle';
    sfx(wins.length ? 'correct' : 'wrong');
    celebrate(wins, loses);
    finishRound(result);
  }
  function cancelWager() { W = null; cancelRound(); }

  // ---------- مغارة التنين ----------
  const cave = DragonHost({
    S: () => S,
    teams: () => S.teams,
    save: () => save(),
    render: () => render(),
    room: () => room,
    online: (n) => !!(players[n] && players[n].online),
    anti: () => S.anti,
    cheatReset: () => { outs = {}; cheats = []; },
    cheat: (n) => { if (!outs[n]) { punish(n); sfx('wrong'); save(); } },
    toast: (x) => C.toast(x),
    // كل أسئلة الاختيارات الجاهزة
    pool: () => S.quiz.map((x) => {
      if (!x || !x.q || !x.q.trim() || !rightText(x)) return null;
      const kept = x.o.map((v, i) => ({ v: (v || '').trim(), i })).filter((o) => o.v);
      return kept.length < 2 ? null : { q: x.q.trim(), options: kept.map((o) => o.v), c: kept.map((o, k) => (rights(x).includes(o.i) ? k : -1)).filter((k) => k >= 0) };
    }).filter(Boolean),
    begin: () => { stopRound(); stopIntro(); phase = 'dragon'; reveal = null; fx = null; tvReview = false; Fx.stop(); },
    exit: () => { phase = S.champion ? 'champion' : 'idle'; save(); render(); }
  });
  cave.restore();
  function openCave() {
    if (phase !== 'idle' && phase !== 'champion') return;
    if (!room || !Net.connected) { C.toast(Net.error || t('connecting')); return; }
    C.audio(); stopRound(); Fx.stop(); phase = 'dragon'; reveal = null; tvReview = false;
    cave.open();
  }
  function renderWager(a) {
    const E = Extra.T;
    const head = C.el('div', 'who', E('wTitle'));
    a.appendChild(head);
    const cancel = button('', E('cancel'), cancelWager, 'x');
    if (W.stage === 'stake') {
      const i = C.el('input', 'field'); i.id = 'wTopic'; i.placeholder = E('topic'); i.value = W.topic; i.maxLength = 60; i.dir = 'auto';
      i.addEventListener('change', () => { W.topic = i.value.trim(); publish(); });
      head.appendChild(C.el('small', '', E('ready') + ' ' + Object.keys(W.stakes).length + ' / ' + S.teams.length));
      const go = button('primary big', E('showQ'), () => { W.topic = i.value.trim(); showWager(); }, 'play'); go.id = 'wShow';
      a.append(i, go, cancel);
    } else if (W.stage === 'question') {
      head.appendChild(C.el('small', '', E('answered') + ' ' + Object.keys(W.answers).length + ' / ' + S.teams.length));
      const stop = button('primary big', E('stop'), closeWager, 'check'); stop.id = 'wStop';
      a.append(stop, cancel);
    } else {
      head.appendChild(C.el('small', '', E('right') + ': ' + (W.data.a || '—')));
      const box = C.el('div', 'xjudge');
      a.appendChild(box);
      ids().forEach((n) => {
        const ans = W.answers[n];
        const b = button(W.ok[n] ? 'ok' : 'bad', (W.ok[n] ? '✓ ' : '✗ ') + team(n).name + ' (' + (W.stakes[n] || 0) + '): ' + (outs[n] ? E('left') : ans ? ans.t : E('noAns')), () => { W.ok[n] = !W.ok[n]; render(); });
        b.dataset.judge = n;
        box.appendChild(b);
      });
      const go = button('primary big', E('announce'), applyWager, 'check'); go.id = 'wAnnounce';
      a.append(go, cancel);
    }
  }
  function openReview() {
    Extra.openReview(S.review || [], ids().map(full), { host: {
      isTv: () => tvReview,
      tv: () => { tvReview = !tvReview; publish(); },
      replay: (list) => {
        if (!list.length) { C.toast(Extra.T('noMissed')); return; }
        if (matchRunning()) return;
        const lines = list.map((x) => {
          const i = x.r - 1, from = x.kind === 'choice' ? S.quiz[i] : S.questions[i];
          return from && from.q ? { kind: x.kind, item: JSON.parse(JSON.stringify(from)) } : null;
        }).filter(Boolean);
        if (!lines.length) { C.toast(Extra.T('noMissed')); return; }
        if (!confirm(Extra.T('replayed') + ' (' + lines.length + ')?')) return;
        keepCurrent();
        const kind = lines[0].kind, items = lines.filter((x) => x.kind === kind).map((x) => x.item);
        const set = { id: newId(), name: Extra.T('setName') + ' ' + (S.sets.length + 1), questions: kind === 'buzz' ? items : [], quiz: kind === 'choice' ? items : [], total: items.length };
        S.sets.push(set);
        S.mode = kind;
        Extra.closeSheet();
        useSet(set);
        C.toast(Extra.T('replayed'));
      }
    } });
  }

  // المؤقت: مهلة قصيرة لضغطة ما زالت في الطريق
  setInterval(() => {
    if (!window.Net) return;
    if (phase === 'wager') {
      $('time').textContent = endsAt ? Math.max(0, Math.ceil((endsAt - Math.max(Net.now(), startAt)) / 1000)) : '';
      if (endsAt && Net.now() > endsAt + 900) closeWager();
      return;
    }
    const end = phase === 'go' ? endsAt : phase === 'answer' ? turnEndsAt : 0;
    const left = end ? Math.max(0, Math.ceil((end - Math.max(Net.now(), phase === 'go' ? startAt : 0)) / 1000)) : '';
    $('time').textContent = left;
    if (end && !decideTimer && Net.now() > end + (phase === 'go' ? 900 : 0)) {
      if (phase === 'go') endsAt = 0; else turnEndsAt = 0;
      timeUp();
    }
  }, 100);

  // ---------- العرض ----------
  function button(cls, text, fn, icon) {
    const b = C.el('button', 'btn ' + cls);
    if (icon) b.innerHTML = C.icon(icon);
    b.appendChild(C.el('span', '', text));
    b.addEventListener('click', fn);
    return b;
  }
  // النص بدون الرمز الذي في أوله
  const noEmoji = (s) => s.replace(/^[^\p{L}]+/u, '');
  function row(...kids) { const r = C.el('div', 'cols'); r.append(...kids); return r; }

  function renderActions() {
    const a = $('actions');
    a.textContent = '';
    document.body.classList.toggle('wagering', phase === 'wager');
    const undoBtn = button('small', t('undo'), doUndo, 'undo');
    undoBtn.id = 'undoBtn';
    undoBtn.disabled = !undo;
    if (phase === 'dragon') {
      cave.panel(a, button, row);
    } else if (phase === 'wager') {
      renderWager(a);
    } else if (phase === 'idle') {
      if (reveal && reveal.options) {
        const win = ids().filter((n) => reveal.c.includes(reveal.picks[n])).map((n) => team(n).name);
        const w = C.el('div', 'who', '✅ ' + reveal.a);
        w.appendChild(C.el('small', '', win.length ? win.join(' · ') : t('nobody')));
        a.appendChild(w);
      }
      const m = button('small', '×' + mult(), () => { S.mult = (S.mult % 3) + 1; save(); render(); });
      m.id = 'multBtn';
      const s = button('primary big', t('start'), start, 'play');
      s.id = 'startBtn';
      a.appendChild(row(m, s, undoBtn));
      const wg = button('small', noEmoji(Extra.T('wager')) + (isLast() ? ' +' : ''), startWager); wg.id = 'wagerBtn';
      const rv = button('small', noEmoji(Extra.T('review')), openReview); rv.id = 'reviewBtn';
      const extra = row(wg, rv); extra.classList.add('even'); a.appendChild(extra);
    } else if (isChoice() && phase === 'go') {
      const w = C.el('div', 'who', t('answered') + ' ' + Object.keys(picks).length + ' / ' + S.teams.length);
      w.id = 'who';
      const rv = button('primary big', t('revealNow'), finishChoice, 'check');
      rv.id = 'revealBtn';
      const c = button('', t('cancel'), cancelRound, 'x');
      c.id = 'cancelBtn';
      a.append(w, rv, c);
    } else if (phase === 'armed' || phase === 'go') {
      const w = C.el('div', 'who', phase === 'armed' ? t('getReady') : t('go'));
      if (turn === 'steal') w.appendChild(C.el('small', '', t('steal')));
      const c = button('', t('cancel'), cancelRound, 'x');
      c.id = 'cancelBtn';
      a.append(w, c);
    } else if (phase === 'answer') {
      const sub = turn === 'normal' ? t('first') + ' · ' + elapsed + ' ' + t('sec') : t(turn === 'steal' ? 'steal' : turn === 'pass' ? 'passed' : 'random');
      const w = C.el('div', 'who', team(turnTeam).name);
      w.id = 'who';
      w.appendChild(C.el('small', '', sub));
      const ok = button('ok big', t('correct') + ' (+' + pointsFor(turnTeam) + ')', correct, 'check');
      ok.id = 'okBtn';
      const no = button('bad big', t('wrong'), wrong, 'x');
      no.id = 'noBtn';
      const p = button('', t('pass'), pass);
      p.id = 'passBtn';
      a.append(w, row(ok, no), row(p, button('', t('cancel'), cancelRound), undoBtn));
    } else {
      const w = C.el('div', 'who', '🏆 ' + S.champion.winners.map((n) => team(n).name).join(' · '));
      w.appendChild(C.el('small', '', t('champion')));
      const rep = button('primary big', t('report'), () => C.shareReport({ teams: S.teams, fastest: S.fastest, rounds: S.round }), 'share');
      rep.id = 'reportBtn';
      const nm = button('', t('newMatch'), resetMatch);
      nm.id = 'newMatchBtn';
      const rv = button('', noEmoji(Extra.T('review')), openReview); rv.id = 'reviewBtn';
      a.append(w, rep, rv, row(nm, undoBtn));
    }
  }
  function renderQuestion() {
    const card = $('qCard');
    card.textContent = '';
    document.querySelectorAll('#modeSeg button[data-mode]').forEach((b) => {
      b.classList.toggle('on', b.dataset.mode === S.mode);
      b.disabled = phase !== 'idle';
    });
    $('dragonBtn').disabled = phase !== 'idle' && phase !== 'champion';
    $('caveName').textContent = Dragon.T('title');
    card.dataset.mode = S.mode;
    const head = C.el('div', 'head');
    head.appendChild(C.el('span', 'muted', t('question') + ' ' + S.round + (S.total ? ' / ' + S.total : '')));
    const edit = C.el('button', 'chip');
    edit.innerHTML = C.icon('edit');
    edit.appendChild(C.el('span', '', t('editQ')));
    edit.id = 'editBtn';
    edit.addEventListener('click', () => openEditor(S.round - 1));
    head.appendChild(edit);
    card.appendChild(head);
    const q = question();
    if (phase === 'champion') { card.hidden = true; return; }
    card.hidden = false;
    if (!q) { card.appendChild(C.el('p', 'muted', t(isChoice() ? 'noQChoice' : 'noQForRound'))); return; }
    const text = C.el('div', 'text', q.q);
    text.dir = 'auto';
    card.appendChild(text);
    const open = showAnswer || phase === 'answer';
    if (isChoice()) {
      // أربع بطاقات بألوان أزرار الفرق، فيُعرف الطور من أول نظرة
      const grid = C.el('div', 'tiles4'), letters = C.letters(), good = rights(q);
      (q.o || []).forEach((v, k) => {
        if (!String(v || '').trim()) return;
        const cell = C.el('div', 'tile4 o' + k + (open && good.includes(k) ? ' good' : open ? ' dim' : ''));
        const label = C.el('span', '', v); label.dir = 'auto';
        cell.append(C.el('b', '', letters[k]), label);
        grid.appendChild(cell);
      });
      card.appendChild(grid);
    }
    const hidden = '••••• (' + t('show') + ')';
    let body = hidden;
    if (open) body = isChoice() ? (rightText(q) || '—') : (q.a || '—');
    const ans = C.el('button', 'ans', t('answer') + ': ' + body);
    ans.addEventListener('click', () => { showAnswer = !showAnswer; renderQuestion(); });
    card.appendChild(ans);
  }

  // ---------- محرر الأسئلة: خانة لكل جولة ----------
  const slots = () => (S.total > 0 ? S.total : Math.max(5, (editMode === 'choice' ? S.quiz : S.questions).length + 1));
  const entry = (i) => {
    const list = editMode === 'choice' ? S.quiz : S.questions;
    if (!list[i]) list[i] = editMode === 'choice' ? { q: '', o: ['', '', '', ''], c: [] } : { q: '', a: '' };
    return list[i];
  };
  const ready = (x) => !!x && !!(x.q || '').trim() && (editMode === 'choice' ? !!rightText(x) && x.o.filter((v) => v.trim()).length > 1 : true);
  function input(tag, value, ph, onInput) {
    const e = C.el(tag, 'field');
    e.value = value; e.placeholder = ph; e.dir = 'auto';
    e.addEventListener('input', () => { onInput(e.value); save(); renderQuestion(); });
    return e;
  }
  function renderEditor() {
    document.querySelectorAll('#editSeg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === editMode));
    $('qList').dataset.mode = editMode;
    $('roundsVal').textContent = S.total || '∞';
    renderSets();
    const box = $('qList');
    box.textContent = '';
    const letters = C.letters();
    for (let i = 0; i < slots(); i++) {
      const list = editMode === 'choice' ? S.quiz : S.questions;
      const x = list[i] || (editMode === 'choice' ? { q: '', o: ['', '', '', ''], c: [] } : { q: '', a: '' });
      const card = C.el('section', 'card qedit');
      card.dataset.i = i;
      const h = C.el('h3', '', t('round') + ' ' + (i + 1));
      const mark = C.el('span', 'mark', ready(x) ? '✓' : '');
      h.appendChild(mark);
      card.appendChild(h);
      const refresh = () => { mark.textContent = ready(entry(i)) ? '✓' : ''; };
      const q = input('textarea', x.q, t('qPh'), (v) => { entry(i).q = v; refresh(); });
      q.rows = 2; q.classList.add('qin');
      card.appendChild(q);
      if (editMode === 'choice') {
        card.appendChild(C.el('p', 'muted', t('markCorrect')));
        x.o.forEach((val, k) => {
          const r = C.el('div', 'optrow');
          const pick = C.el('button', 'pick o' + k + (rights(x).includes(k) ? ' on' : ''), rights(x).includes(k) ? '✓' : letters[k]);
          pick.addEventListener('click', () => {
            // كل لمسة تضيف الجواب إلى الصحيحة أو تزيله
            const e = entry(i), list = rights(e), on = !list.includes(k);
            e.c = on ? list.concat(k).sort() : list.filter((m) => m !== k);
            save(); renderQuestion(); refresh();
            pick.classList.toggle('on', on); pick.textContent = on ? '✓' : letters[k];
          });
          r.append(pick, input('input', val, t('optPh') + ' ' + letters[k], (v) => { entry(i).o[k] = v; refresh(); }));
          card.appendChild(r);
        });
      } else card.appendChild(input('input', x.a, t('aPh'), (v) => { entry(i).a = v; refresh(); }));
      box.appendChild(card);
    }
  }
  // ---------- مجموعات الأسئلة المحفوظة ----------
  const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const hasContent = () => S.questions.concat(S.quiz).some((x) => x && (x.q || '').trim());
  const autoName = () => t('setWord') + ' ' + (S.sets.length + 1);
  const matchRunning = () => phase !== 'idle' && phase !== 'champion';
  // لا يضيع شيء: الأسئلة غير المحفوظة تُحفظ قبل فتح غيرها
  function keepCurrent() {
    if (S.setId || !hasContent()) { save(); return; }
    const set = Object.assign({ id: newId(), name: autoName() }, snapshot());
    S.sets.push(set); S.setId = set.id;
    save();
  }
  function useSet(set) {
    resetMatch();
    undo = null; showAnswer = false;
    const copy = JSON.parse(JSON.stringify(set || { questions: [], quiz: [], total: 5 }));
    S.questions = copy.questions; S.quiz = copy.quiz; S.total = copy.total;
    S.setId = set ? set.id : null;
    save(); render(); renderEditor();
  }
  function renderSets() {
    const cur = S.sets.find((x) => x.id === S.setId);
    $('setName').value = cur ? cur.name : '';
    $('setCount').textContent = '(' + S.sets.length + ')';
    const list = $('setList');
    list.textContent = '';
    S.sets.forEach((set) => {
      const r = C.el('div', 'setitem' + (set.id === S.setId ? ' on' : ''));
      const name = C.el('span', 'n', set.name);
      name.dir = 'auto';
      const count = set.questions.concat(set.quiz).filter((x) => x && (x.q || '').trim()).length;
      name.appendChild(C.el('small', 'muted', ' · ' + count + ' ' + t('question')));
      const open = C.el('button', 'chip', t(set.id === S.setId ? 'opened' : 'openSet'));
      open.disabled = set.id === S.setId;
      open.addEventListener('click', () => {
        if (matchRunning()) { C.toast(t('endRound')); return; }
        if (!confirm(t('loadSure'))) return;
        keepCurrent(); useSet(set);
      });
      const del = C.el('button', 'chip', '🗑');
      del.setAttribute('aria-label', t('remove'));
      del.addEventListener('click', () => {
        if (!confirm(t('delSure') + ' ' + set.name)) return;
        S.sets = S.sets.filter((x) => x.id !== set.id);
        if (S.setId === set.id) S.setId = null;
        save(); renderSets();
      });
      r.append(name, open, del);
      list.appendChild(r);
    });
  }
  function saveSet() {
    const typed = $('setName').value.trim();
    let cur = S.sets.find((x) => x.id === S.setId);
    if (!cur) {
      if (!hasContent()) { C.toast(t('nothing')); return; }
      cur = { id: newId(), name: typed || autoName() };
      S.sets.push(cur); S.setId = cur.id;
    } else if (typed) cur.name = typed;
    save(); renderSets();
    C.toast(t('saved') + ' · ' + cur.name);
  }
  function newSet() {
    if (matchRunning()) { C.toast(t('endRound')); return; }
    if (!confirm(t('newSetSure'))) return;
    keepCurrent(); useSet(null);
  }
  function exportSets() {
    keepCurrent(); renderSets();
    if (!S.sets.length) { C.toast(t('nothing')); return; }
    const a = C.el('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ sets: S.sets })], { type: 'application/json' }));
    a.download = 'quiz-questions.json';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function importSets(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const str = (v) => (typeof v === 'string' ? v : '');
        const sets = JSON.parse(reader.result).sets.map((x) => ({
          id: newId(), name: str(x.name) || autoName(),
          total: Math.max(0, Math.min(99, parseInt(x.total, 10) || 0)),
          questions: (x.questions || []).map((q) => (q ? { q: str(q.q), a: str(q.a) } : null)),
          quiz: (x.quiz || []).map((q) => (q ? { q: str(q.q), o: [0, 1, 2, 3].map((k) => str((q.o || [])[k])), c: rights(q) } : null))
        }));
        S.sets = S.sets.concat(sets);
        save(); renderSets();
        C.toast(t('saved') + ' · ' + sets.length);
      } catch (e) { C.toast(t('badFile')); }
    };
    reader.readAsText(file);
  }

  function openEditor(focus) {
    editMode = S.mode;
    renderEditor();
    $('qSheet').hidden = false;
    const el = $('qList').children[focus || 0];
    if (el) el.scrollIntoView({ block: 'start' });
  }
  function setRounds(n) {
    S.total = Math.max(0, Math.min(99, n));
    S.ties = 0;
    if (S.total && S.round > S.total && !S.champion) S.round = S.total;
    save(); render();
  }

  function renderBoard() {
    const b = $('board');
    b.textContent = '';
    ids().forEach((n) => {
      const d = team(n);
      const el = C.el('div', 'tm' + (turnTeam === n && phase === 'answer' ? ' turn' : locked[n] ? ' locked' : ''));
      el.style.borderTopColor = d.color;
      const name = C.el('div', 'name');
      name.append(C.el('i', 'dot' + (players[n] && players[n].online ? ' on' : '')), document.createTextNode(d.name + (d.streak > 1 ? ' 🔥' + d.streak : '')));
      const pic = C.el('div', 'av'); pic.innerHTML = Fx.svg(d.av, 'idle', 56, n);
      const adj = C.el('div', 'adj');
      [-0.5, 0.5].forEach((v) => {
        const x = C.el('button', '', (v > 0 ? '+' : '') + v);
        x.dataset.adj = n + ':' + v;
        x.addEventListener('click', () => {
          takeUndo();
          let next = num(d.score + v);
          if (!S.allowNeg && v < 0 && next < 0) next = Math.min(0, d.score);
          d.score = next;
          if (S.champion) {
            const top = Math.max(...S.teams.map((z) => z.score));
            S.champion.winners = ids().filter((i) => team(i).score === top);
          }
          save(); render();
        });
        adj.appendChild(x);
      });
      el.append(pic, name, C.el('div', 'score', d.score), adj);
      b.appendChild(el);
    });
  }
  function renderRoom() {
    const online = ids().filter((n) => players[n] && players[n].online).length;
    $('roomCodeTop').textContent = room || '……';
    $('roomCount').textContent = '👥 ' + online + '/' + S.teams.length;
    $('roomCode').textContent = room;
    const box = $('roomTeams');
    box.textContent = '';
    ids().forEach((n) => {
      const on = players[n] && players[n].online;
      const r = C.el('div', 'teamstat');
      const name = C.el('span');
      const pic = C.el('span', 'av mini'); pic.innerHTML = Fx.svg(team(n).av, 'idle', 34, n);
      name.append(pic, C.el('i', 'dot' + (on ? ' on' : '')), document.createTextNode(team(n).name));
      r.append(name, C.el('span', 'muted', t(on ? 'connected' : 'offline')));
      box.appendChild(r);
    });
    const warn = window.Net ? Net.error || (Net.connected ? '' : t('connecting')) : '';
    $('netWarn').hidden = !warn;
    $('netWarn').textContent = warn;
  }
  function publish() {
    if (!room || !Net.connected) return;
    const d = phase === 'dragon' ? cave.view() : null;
    const alert = cheats.length ? { teams: cheats.slice(), pen: S.cheatPen || 0 } : null;
    if (d) {
      const teams = {};
      ids().forEach((n) => { const x = team(n); teams[n] = { name: x.name, color: x.color, score: x.score, streak: x.streak, av: Fx.clean(x.av, n) }; });
      const v = Object.assign({ alert, lang: S.lang, theme: S.theme, phase: 'dragon', teams, showQ: S.showQ, anti: S.anti, antiBlur: S.antiBlur, quiet: !S.sound, played: S.round, mode: S.mode }, d);
      const json = JSON.stringify(v);
      if (json === lastView) return;
      lastView = json;
      Net.room(room, 'view').set(v).catch(() => { lastView = ''; Net.denied(); });
      return;
    }
    const q = phase === 'wager' ? W.data : isChoice() ? live : question();
    const asking = phase === 'wager' && W.stage === 'question';
    const open = phase === 'go' || phase === 'answer' || asking;
    const shown = !open && phase !== 'armed' && phase !== 'wager' && reveal;
    const answered = {};
    Object.keys(picks).forEach((n) => { answered[n] = true; });
    const teams = {};
    ids().forEach((n) => { const d = team(n); teams[n] = { name: d.name, color: d.color, score: d.score, streak: d.streak, av: Fx.clean(d.av, n) }; });
    const winners = {};
    if (S.champion) S.champion.winners.forEach((n) => { winners[n] = true; });
    const v = {
      alert,
      lang: S.lang, theme: S.theme, phase: phase === 'dragon' ? 'idle' : phase, goId, startAt, endsAt, turn, turnTeam, turnEndsAt, elapsed, early: S.early,
      locked, teams, winners, round: roundLabel(), played: S.round, fastest: S.fastest,
      // السؤال لا يُرسل إلا بعد إشارة الانطلاق، والجواب لا يُرسل إلا بعد الجولة
      mode: S.mode, showQ: S.showQ, anti: S.anti, antiBlur: S.antiBlur, quiet: !S.sound, fx,
      question: open ? (q ? q.q : '') : (reveal ? reveal.q : ''),
      answerText: shown ? reveal.a : '',
      // الخيارات تظهر مع الإشارة، والصحيح منها لا يُرسل إلا بعد الجولة
      options: isChoice() ? (phase === 'go' && live ? live.options : shown && reveal.options ? reveal.options : null) : null,
      correct: shown && reveal.options ? reveal.c : null,
      picks: shown && reveal.picks ? reveal.picks : null,
      answered: isChoice() && phase === 'go' ? answered : null,
      wagerResult: shown && reveal.wager ? reveal.wager : null,
      review: phase === 'champion' || tvReview ? S.review : null,
      showReview: tvReview
    };
    if (phase === 'wager') {
      const max = {}, done = {};
      ids().forEach((n) => { max[n] = maxStake(n); if (W.stage === 'stake' ? W.stakes[n] !== undefined : W.answers[n]) done[n] = true; });
      v.wager = { id: W.id, stage: W.stage, topic: W.topic, max, done };
      if (asking && isChoice()) v.options = W.data.options;
    }
    const json = JSON.stringify(v);
    if (json === lastView) return;
    lastView = json;
    Net.room(room, 'view').set(v).catch(() => { lastView = ''; Net.denied(); });
  }
  function render() {
    Theme.apply(S.theme);
    $('roundInfo').textContent = roundLabel();
    document.body.classList.toggle('caving', phase === 'dragon');
    renderQuestion();
    renderBoard();
    renderActions();
    C.cheatBar($('cheatBox'), cheats.map((n) => team(n).name), S.cheatPen);
    if (window.Net) { renderRoom(); publish(); }
  }

  // ---------- الإعدادات ----------
  let colorFor = 0;
  const PALETTE = ['#e11d48', '#dc2626', '#ea580c', '#d97706', '#a16207', '#65a30d', '#16a34a', '#059669', '#0d9488', '#0891b2', '#0284c7', '#2563eb', '#4f46e5', '#7c3aed', '#9333ea', '#c026d3', '#db2777', '#9f1239', '#78563f', '#475569'];
  function palette(n) {
    const box = C.el('div', 'palette');
    box.appendChild(C.el('b', '', t('teamColor') + ' · ' + team(n).name));
    PALETTE.forEach((v) => {
      const other = ids().find((i) => i !== n && team(i).color.toLowerCase() === v);
      const b = C.el('button', team(n).color.toLowerCase() === v ? 'on' : '', team(n).color.toLowerCase() === v ? '✓' : other ? String(other) : '');
      b.type = 'button'; b.dataset.c = v; b.style.setProperty('--sw', v); b.setAttribute('aria-label', v);
      // لون فريق آخر يبقى ظاهراً برقمه ولا يُختار، حتى لا يتشابه فريقان
      b.disabled = !!other;
      b.addEventListener('click', () => { team(n).color = v; colorFor = 0; save(); renderTeams(); render(); });
      box.appendChild(b);
    });
    return box;
  }
  function renderTeams() {
    const list = $('teamList');
    list.textContent = '';
    ids().forEach((n) => {
      const d = team(n);
      const r = C.el('div', 'teamrow');
      // زر لون بشكل المظهر نفسه بدل نافذة ألوان الهاتف
      const color = C.el('button', 'swatch' + (colorFor === n ? ' on' : '')); color.type = 'button'; color.dataset.color = n;
      color.style.setProperty('--sw', d.color);
      color.setAttribute('aria-label', t('teamColor') + ' · ' + d.name);
      color.setAttribute('aria-expanded', String(colorFor === n));
      color.addEventListener('click', () => { colorFor = colorFor === n ? 0 : n; renderTeams(); });
      const name = C.el('input', 'field'); name.value = d.name; name.maxLength = 22; name.dataset.team = n;
      name.addEventListener('input', () => { d.name = name.value.trim() || t('team') + ' ' + n; save(); render(); });
      // تعديل الحكم يصل إلى هاتف الفريق
      name.addEventListener('change', () => { if (room && seen[n] !== undefined) { seen[n] = d.name; Net.room(room, 'profiles/' + n + '/name').set(d.name).catch(Net.denied); } });
      const pic = C.el('span', 'av mini'); pic.innerHTML = Fx.svg(d.av, 'idle', 44, n);
      r.append(pic, color, name);
      // الحذف للأخير فقط حتى لا تتغير أرقام الهواتف المتصلة
      if (n === S.teams.length && n > 2) {
        const x = C.el('button', 'icon-btn'); x.innerHTML = C.icon('x'); x.setAttribute('aria-label', t('remove'));
        x.addEventListener('click', () => { if (phase === 'dragon') { C.toast(t('endCave')); return; } S.teams.pop(); cancelRound(); S.champion = null; phase = 'idle'; save(); renderTeams(); render(); });
        r.appendChild(x);
      }
      list.appendChild(r);
      if (colorFor === n) list.appendChild(palette(n));
    });
    $('addTeam').disabled = S.teams.length >= 10;
  }
  function fillSettings() {
    document.querySelectorAll('[data-k]').forEach((el) => {
      if (el.type === 'checkbox') el.checked = !!S[el.dataset.k]; else el.value = S[el.dataset.k];
    });
    document.querySelectorAll('#langSeg button').forEach((b) => b.classList.toggle('on', b.dataset.l === S.lang));
    const th = $('themeSeg');
    th.textContent = '';
    const k = Math.max(0, ['ar', 'fr', 'en'].indexOf(S.lang));
    [true, false].forEach((pro) => {
      th.appendChild(C.el('h4', 'thgroup', C.t(pro ? 'proThemes' : 'siteThemes')));
      Theme.list.filter((x) => x.pro === pro).forEach((item, i) => {
        const id = item.id;
        const b = C.el('button', S.theme === id ? 'on' : '', (i + 1) + '. ' + item.name[k]);
        b.dataset.th = id;
        b.addEventListener('click', () => { S.theme = id; save(); fillSettings(); render(); });
        th.appendChild(b);
      });
    });
    renderTeams();
    depend();
  }
  // الخيار التابع لخيار موقوف يظهر باهتاً ولا يُعدَّل
  function depend() {
    document.querySelectorAll('#setSheet [data-dep]').forEach((r) => {
      const on = !!S[r.dataset.dep];
      r.classList.toggle('off', !on);
      r.querySelector('input').disabled = !on;
    });
  }
  function openSettings() { fillSettings(); $('setSheet').hidden = false; }
  const LIMITS = { cheatPen: [0, 1000], total: [0, 99], choiceSeconds: [5, 180], seconds: [5, 180], point: [0.1, 1000], penalty: [0, 1000], stealSeconds: [3, 60], lastMult: [1, 3], streakBonus: [0, 100], streakFrom: [2, 20], volume: [0, 100] };
  document.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('change', () => {
    const k = el.dataset.k;
    if (el.type === 'checkbox') S[k] = el.checked;
    else {
      const v = parseFloat(el.value);
      S[k] = isNaN(v) ? defaults[k] : num(Math.max(LIMITS[k][0], Math.min(LIMITS[k][1], v)));
      el.value = S[k];
    }
    if (k === 'total') { setRounds(S.total); return; }
    save(); depend(); render();
  }));
  $('setSave').addEventListener('click', saveSet);
  $('setNew').addEventListener('click', newSet);
  $('setExport').addEventListener('click', exportSets);
  $('setImport').addEventListener('click', () => $('setFile').click());
  $('setFile').addEventListener('change', () => { if ($('setFile').files[0]) importSets($('setFile').files[0]); $('setFile').value = ''; });
  $('qBtn').addEventListener('click', () => openEditor(S.round - 1));
  $('roundsMinus').addEventListener('click', () => { setRounds((S.total || 2) - 1 || 1); renderEditor(); });
  $('roundsPlus').addEventListener('click', () => { setRounds((S.total || slots()) + 1); renderEditor(); });
  document.querySelectorAll('#editSeg button').forEach((b) => b.addEventListener('click', () => { editMode = b.dataset.mode; renderEditor(); }));
  document.querySelectorAll('#modeSeg button[data-mode]').forEach((b) => b.addEventListener('click', () => {
    if (phase !== 'idle') return;
    S.mode = b.dataset.mode; reveal = null; showAnswer = false;
    save(); render();
  }));
  $('dragonBtn').addEventListener('click', openCave);
  $('addTeam').addEventListener('click', () => { if (phase === 'dragon') { C.toast(t('endCave')); return; } if (S.teams.length < 10) { S.teams.push(newTeam(S.teams.length)); save(); renderTeams(); render(); } });
  document.querySelectorAll('#langSeg button').forEach((b) => b.addEventListener('click', () => {
    // الأسماء الافتراضية تتبع اللغة
    const defaultsNames = S.teams.map((x, i) => x.name === t('team') + ' ' + (i + 1));
    S.lang = b.dataset.l;
    C.setLang(S.lang);
    S.teams.forEach((x, i) => { if (defaultsNames[i]) x.name = t('team') + ' ' + (i + 1); });
    save(); fillSettings(); render();
  }));
  $('reset').addEventListener('click', () => { if (confirm(t('sure'))) { resetMatch(); $('setSheet').hidden = true; } });
  $('setBtn').addEventListener('click', openSettings);
  $('histBtn').addEventListener('click', () => {
    const list = $('histList');
    list.textContent = '';
    if (!S.history.length) list.appendChild(C.el('p', 'muted', t('empty')));
    S.history.slice().reverse().forEach((h) => {
      const r = C.el('div', 'hrow');
      if (h.color) r.style.borderInlineStartColor = h.color;
      const m = C.el('div', 'm', h.team || '—');
      m.appendChild(C.el('div', 'muted', t('h_' + h.result) + (h.time ? ' · ' + h.time + ' ' + t('sec') : '')));
      r.append(C.el('span', 'muted', '#' + h.round), m, C.el('b', '', (h.points > 0 ? '\u200E+' : h.points < 0 ? '\u200E' : '') + h.points));
      list.appendChild(r);
    });
    $('histSheet').hidden = false;
  });
  $('roomBtn').addEventListener('click', () => { $('roomSheet').hidden = false; });
  document.querySelectorAll('.sheet').forEach((s) => s.addEventListener('click', (e) => {
    if (e.target === s || e.target.closest('[data-close]')) s.hidden = true;
  }));
  document.querySelectorAll('[data-fx]').forEach((b) => b.addEventListener('click', () => { C.audio(); sfx(b.dataset.fx); }));
  const share = (page) => {
    const url = C.url(page, room);
    $('linkText').textContent = url;
    if (navigator.share) navigator.share({ url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => C.toast(t('copied'))).catch(() => {});
  };
  $('shareJoin').addEventListener('click', () => share('player.html'));
  $('shareScreen').addEventListener('click', () => share('screen.html'));
  document.addEventListener('pointerup', () => { if (S.awake) C.awake(); });

  // ---------- واجهة المساعد الذكي (جهاز التحكم فقط) ----------
  window.HostAPI = {
    mode: () => (!$('qSheet').hidden ? editMode : S.mode),
    lang: () => S.lang,
    busy: () => phase === 'armed' || phase === 'go' || phase === 'answer' || phase === 'wager' || phase === 'dragon',
    total: () => S.total,
    round: () => S.round,
    list: (kind) => JSON.parse(JSON.stringify(kind === 'choice' ? S.quiz : S.questions)),
    saved: () => S.sets.reduce((all, x) => all.concat(x.questions || [], x.quiz || []), []).filter(Boolean),
    state: () => JSON.stringify({ questions: S.questions, quiz: S.quiz, total: S.total }),
    restore(json) { Object.assign(S, JSON.parse(json)); save(); render(); if (!$('qSheet').hidden) renderEditor(); },
    edit(kind, rounds, focus) {
      const need = Math.max(...rounds) + 1;
      if (S.total && need > S.total) setRounds(need);
      // في العدد المفتوح نضيف خانات حتى تظهر كل الأسئلة
      const arr = kind === 'choice' ? S.quiz : S.questions;
      if (!S.total) for (let i = 0; i < need; i++) if (!arr[i]) arr[i] = kind === 'choice' ? { q: '', o: ['', '', '', ''], c: [] } : { q: '', a: '' };
      editMode = kind; renderEditor(); $('qSheet').hidden = false;
      const el = $('qList').children[focus];
      if (el) el.scrollIntoView({ block: 'start' });
      return (i) => $('qList').children[i];
    }
  };
  // ---------- الغرفة ----------
  function announce() {
    if (!room || !Net.connected) return;
    const ref = Net.room(room, 'host/online');
    ref.onDisconnect().set(false);
    ref.set(true).catch(Net.denied);
    lastView = '';
    publish();
  }
  function joinRoom(fresh) {
    if (room) { Net.room(room, 'host/online').off(); Net.room(room, 'players').off(); Net.room(room, 'profiles').off(); Net.room(room, 'host/online').set(false); }
    try { room = (!fresh && localStorage.getItem('buzzer_room')) || ''; } catch (e) {}
    if (!/^\d{6}$/.test(room)) room = String(100000 + Math.floor(Math.random() * 900000));
    try { localStorage.setItem('buzzer_room', room); } catch (e) {}
    const mine = room;
    lastView = ''; players = {}; seen = {};
    Net.room(room, 'profiles').on('value', (s) => {
      const all = s.val() || {};
      let changed = false;
      ids().forEach((n) => {
        const p = all[n];
        if (!p) return;
        const name = String(p.name || '').trim().slice(0, 22), av = Fx.clean(p.av, n);
        if (name && name !== seen[n]) { team(n).name = name; seen[n] = name; changed = true; }
        if (JSON.stringify(av) !== JSON.stringify(team(n).av)) { team(n).av = av; changed = true; }
      });
      if (!changed) return;
      save(); render();
      if (!$('setSheet').hidden && !$('teamList').contains(document.activeElement)) renderTeams();
    }, Net.denied);
    // رمز QR إضافي: غيابه لا يجب أن يقطع الاتصال بالفرق
    try { $('qr').innerHTML = QR.svg(C.url('player.html', room)); } catch (e) { $('qr').textContent = C.url('player.html', room); }
    Net.room(room, 'players').on('value', (s) => { players = s.val() || {}; renderRoom(); renderBoard(); checkAll(); }, Net.denied);
    Net.room(room, 'host/online').on('value', (s) => { if (mine === room && s.val() === false) announce(); });
    announce();
    render();
  }
  $('newRoom').addEventListener('click', () => {
    if (!confirm(t('newRoomSure'))) return;
    // البطل ولعبة المغارة لا يضيعان مع تغيير الغرفة
    if (phase === 'dragon') cave.hold();
    else if (phase !== 'champion') { W = null; cancelRound(); }
    joinRoom(true);
  });

  C.icons();
  render();
  Net.onStatus(renderRoom);
  Net.load(() => {
    if (!Net.init()) return;
    joinRoom(false);
    let was = false;
    Net.onStatus(() => {
      if (Net.connected && !was) announce();
      was = Net.connected;
      renderRoom();
    });
    $('roomSheet').hidden = false;
  });
})();
