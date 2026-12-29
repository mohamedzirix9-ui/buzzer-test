/* المراهنة الأخيرة وورقة المراجعة: واجهات مشتركة بين الحكم والفرق وشاشة الجمهور */
(function () {
  'use strict';
  const D = {
    ar: { mine: 'رهانكم', broke: 'رصيدكم 0: لا رهان لكم هذه المرة، لكن يمكنكم الإجابة', wager: '🎲 المراهنة', wTitle: '🎲 سؤال المراهنة', topic: 'موضوع السؤال (يظهر للفرق قبل الرهان)', stakes: 'الفرق تختار رهانها سراً', ready: 'راهن', showQ: 'اعرض السؤال', cancel: 'إلغاء', yours: 'رصيدك', bet: 'كم تراهن؟', none: 'لا شيء', quarter: 'الربع', half: 'النصف', all: 'الكل', lock: 'ثبّت الرهان', locked: '🔒 ثُبّت رهانك', win: 'إن أصبت', lose: 'إن أخطأت', write: 'اكتب جواب فريقك', send: 'أرسل الجواب', sent: '✓ وصل جوابك', answered: 'أجاب', stop: 'أنهِ الوقت', judge: 'صحّح الأجوبة', announce: 'أعلن النتيجة', noAns: 'لم يجب', right: 'الجواب', left: 'غادر الصفحة', results: 'نتيجة المراهنة', oral: 'اكتبوا الجواب في هواتفكم', secs: 'ثانية',
      review: '📝 ورقة المراجعة', myReview: '📝 راجع أجوبتك', close: 'إغلاق', allQ: 'كل الأسئلة', missed: 'الأخطاء فقط', success: 'نسبة النجاح', got: 'أصاب', of: 'من', nobody: 'لم يُصب أحد', solved: 'أجاب', oralQ: 'سؤال شفوي', share: '📤 أرسلها صورة', copy: '📋 انسخ النص', copied: 'نُسخ ✓', replay: '🔁 أعد لعب الأخطاء', replayed: 'مباراة جديدة بالأسئلة التي أخطأتم فيها', noMissed: 'لا توجد أخطاء لإعادتها 👏', toTv: '📺 اعرضها على الشاشة', offTv: '📺 أخفها من الشاشة', empty: 'لم تُلعب أي جولة بعد', hardest: 'الأصعب أولاً', teamsT: 'الفرق', you: 'فريقك', setName: 'أسئلة المراجعة', all_ok:'أصاب الجميع', some_ok:'أصاب البعض', qs:'الأسئلة', ansL:'الجواب', ranking:'ترتيب الفرق', page:'صفحة', youOk:'أجبت صحيحاً', youNo:'أخطأت', hard: 'أسئلة صعبة' },
    fr: { mine: 'Votre mise', broke: 'Score à 0 : pas de pari cette fois, mais vous pouvez répondre', wager: '🎲 Pari', wTitle: '🎲 Question pari', topic: 'Thème (visible avant le pari)', stakes: 'Les équipes misent en secret', ready: 'Ont misé', showQ: 'Afficher la question', cancel: 'Annuler', yours: 'Votre score', bet: 'Votre mise ?', none: 'Rien', quarter: 'Quart', half: 'Moitié', all: 'Tout', lock: 'Valider la mise', locked: '🔒 Mise validée', win: 'Si juste', lose: 'Si faux', write: 'Écrivez la réponse', send: 'Envoyer', sent: '✓ Réponse reçue', answered: 'Ont répondu', stop: 'Fin du temps', judge: 'Corriger', announce: 'Annoncer', noAns: 'Pas de réponse', right: 'Réponse', left: 'A quitté la page', results: 'Résultat du pari', oral: 'Écrivez la réponse sur vos téléphones', secs: 's',
      review: '📝 Fiche de révision', myReview: '📝 Mes réponses', close: 'Fermer', allQ: 'Toutes', missed: 'Les erreurs', success: 'Réussite', got: 'Réussi par', of: 'sur', nobody: 'Personne', solved: 'Trouvé par', oralQ: 'Question orale', share: '📤 Partager en image', copy: '📋 Copier le texte', copied: 'Copié ✓', replay: '🔁 Rejouer les erreurs', replayed: 'Nouvelle partie avec les questions ratées', noMissed: 'Aucune erreur 👏', toTv: '📺 Afficher sur l’écran', offTv: '📺 Masquer', empty: 'Aucune manche jouée', hardest: 'Les plus dures d’abord', teamsT: 'Équipes', you: 'Vous', setName: 'Révision', all_ok:'Tous justes', some_ok:'Certains justes', qs:'Questions', ansL:'Réponse', ranking:'Classement', page:'Page', youOk:'Juste', youNo:'Faux', hard: 'Questions difficiles' },
    en: { mine: 'Your bet', broke: 'Score is 0: no bet this time, but you can still answer', wager: '🎲 Wager', wTitle: '🎲 Wager question', topic: 'Topic (shown before betting)', stakes: 'Teams bet in secret', ready: 'Bets in', showQ: 'Show question', cancel: 'Cancel', yours: 'Your score', bet: 'Your stake?', none: 'Nothing', quarter: 'Quarter', half: 'Half', all: 'All in', lock: 'Lock stake', locked: '🔒 Stake locked', win: 'If right', lose: 'If wrong', write: 'Type your team’s answer', send: 'Send', sent: '✓ Answer received', answered: 'Answered', stop: 'End time', judge: 'Mark answers', announce: 'Announce', noAns: 'No answer', right: 'Answer', left: 'Left the page', results: 'Wager results', oral: 'Type your answer on your phone', secs: 's',
      review: '📝 Review sheet', myReview: '📝 Review my answers', close: 'Close', allQ: 'All', missed: 'Mistakes', success: 'Success', got: 'Solved by', of: 'of', nobody: 'Nobody got it', solved: 'Solved by', oralQ: 'Oral question', share: '📤 Share as image', copy: '📋 Copy text', copied: 'Copied ✓', replay: '🔁 Replay mistakes', replayed: 'New match with the missed questions', noMissed: 'No mistakes 👏', toTv: '📺 Show on screen', offTv: '📺 Hide from screen', empty: 'No rounds played yet', hardest: 'Hardest first', teamsT: 'Teams', you: 'You', setName: 'Review', all_ok:'All correct', some_ok:'Some correct', qs:'Questions', ansL:'Answer', ranking:'Ranking', page:'Page', youOk:'Correct', youNo:'Wrong', hard: 'Hard questions' }
  };
  const T = (k) => (D[C.lang] || D.ar)[k];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const list = (v) => Object.values(v || {});
  const num = (v) => Math.round(v * 100) / 100;

  const css = document.createElement('style');
  css.textContent = `
.xbox{display:flex;flex-direction:column;gap:10px;text-align:center;color:var(--text)}
.xc{background:var(--card);border-radius:18px;padding:12px;font-weight:800;border:2px solid var(--line)}
.xbig{font-size:2.8rem;font-weight:900;line-height:1.1;direction:ltr}
.xrow{display:flex;gap:8px}.xrow>*{flex:1;min-width:0}
.xbtn{border-radius:16px;padding:13px 8px;font-weight:900;background:var(--card);color:var(--title);border:2px solid var(--line)}
.xbtn.on{outline:3px solid var(--accent)}.xbtn.go{background:var(--prim);color:var(--primtx);border-color:transparent;font-size:1.1rem}.xbtn:disabled{opacity:.45}
.xin{width:100%;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--text);padding:13px;font:inherit;font-weight:800;text-align:center;user-select:text;-webkit-user-select:text}
.xmuted{color:var(--muted);font-size:.85rem;font-weight:700}
.xchips{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.xchips span{border-radius:99px;padding:3px 10px;font-size:.8rem;font-weight:800;color:#fff;background:#64748b}
.xchips .ok{background:#087f5b}.xchips .no{background:#c02a44}.xchips .none{background:#6b7280}
.rstats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rstats>div{background:var(--card);border-radius:16px;padding:10px 4px;font-weight:800;font-size:.75rem}.rstats b{display:block;font-size:1.7rem;line-height:1.2;direction:ltr}
.rrank{background:var(--card);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:9px;font-weight:800;text-align:start}
.rteam{display:grid;grid-template-columns:2em minmax(0,7em) 1fr auto;gap:8px;align-items:center}.rteam .nm{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.rteam .rbar{height:.7em;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden;display:block}.rteam .rbar i{display:block;height:100%;border-radius:99px}.rteam .rsc{direction:ltr}
.rlist{display:flex;flex-direction:column;gap:12px}
.xitem{background:var(--card);border-radius:18px;padding:12px;text-align:start;font-weight:800;display:flex;flex-direction:column;gap:9px}
.rhead{display:flex;justify-content:space-between;align-items:center;gap:8px}
.rnum{min-width:2.1em;height:2.1em;border-radius:50%;background:var(--prim);color:var(--primtx);display:grid;place-items:center;font-weight:900}
.rtag{border-radius:99px;padding:.25em .9em;font-size:.8em;color:#fff;background:#c02a44}.rtag.all{background:#087f5b}.rtag.some{background:#9a5b00}
.rq{font-size:1.12rem;line-height:1.5;overflow-wrap:anywhere}
.rans{background:#d8f5e7;color:#06492f;border-radius:12px;padding:8px 12px;overflow-wrap:anywhere}.rans small{font-size:.75em;opacity:.85;margin-inline-end:.5em}
.xitem .xchips{justify-content:flex-start}
#xsheet{position:fixed;inset:0;z-index:70;background:var(--bg);overflow-y:auto;padding:14px;overscroll-behavior:contain}
#xsheet>.xbox{max-width:620px;margin:0 auto;padding-bottom:30px}
body:has(#xsheet) #aiFab,body.wagering #aiFab{display:none!important}
.xjudge{display:flex;flex-direction:column;gap:8px;max-height:40vh;overflow-y:auto}.xjudge .btn{flex-shrink:0}
#wg{position:relative;z-index:6;width:min(100%,150vmin);font-size:2.6vmin}
#wg .xchips span{font-size:2.6vmin;padding:.7vmin 2.2vmin}
#wg.res{background:var(--card);padding:1.6vmin;border-radius:3vmin;font-weight:900}#wg.res .xc{background:none;border:0;padding:0 0 1vmin}
#xtv{position:fixed;inset:0;z-index:60;background:var(--bg);overflow:hidden;padding:2.5vmin;display:flex;flex-direction:column;gap:1.8vmin;font-size:2.4vmin;font-weight:800;color:var(--text);text-align:center}
#xtv .ttl{background:var(--card);border-radius:2.5vmin;padding:1.2vmin;font-size:1.35em;font-weight:900}
#xtv .teams{display:flex;flex-wrap:wrap;gap:1.2vmin;justify-content:center}
#xtv .teams div{background:var(--card);border-radius:2vmin;border-bottom:.9vmin solid;padding:.6vmin 2.2vmin}#xtv .teams b{margin:0 .7vmin;display:inline-block;font-size:1.3em;direction:ltr;unicode-bidi:isolate}
#xtv .area{flex:1;min-height:0;overflow:hidden}
#xtv .rlist{display:grid;grid-template-columns:1fr 1fr;gap:1.8vmin;align-items:start;transform-origin:top center}
#xtv .xitem{font-size:1em;padding:1.6vmin;gap:1.1vmin;border-radius:2.5vmin}#xtv .rq{font-size:1.25em}#xtv .rans{padding:.8vmin 1.6vmin;border-radius:1.5vmin}
#xtv .xchips span{font-size:.85em;padding:.3vmin 1.4vmin}
@media (orientation:portrait){#xtv .rlist{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  // ---------- ورقة المراجعة ----------
  const count = (r, v) => list(r.res).filter((x) => x === v).length;
  // سؤال «صعب»: أصاب أقل من النصف في الاختيارات، أو لم يُصب أحد في سباق الجرس
  const missed = (r) => (r.kind === 'choice' || r.wager ? count(r, 'ok') * 2 < Object.keys(r.res || {}).filter((n) => r.res[n]).length : !count(r, 'ok'));
  const teamScore = (review, n) => review.filter((r) => r.res && r.res[n] === 'ok').length;
  const summary = (r, teams) => {
    const names = teams.filter((d) => r.res && r.res[d.n] === 'ok').map((d) => d.name);
    return names.length ? T('solved') + ': ' + names.join(' · ') : T('nobody');
  };
  const dirEl = (tag, cls, text) => { const e = el(tag, cls, text); e.dir = 'auto'; return e; };
  // بطاقة سؤال: رقم وحكم، ثم السؤال، ثم الجواب، ثم من أصاب ومن أخطأ
  function card(r, teams, me) {
    const it = el('div', 'xitem');
    const played = teams.filter((d) => r.res && r.res[d.n]);
    const oks = count(r, 'ok');
    const state = me ? (r.res[me] === 'ok' ? 'all' : '') : !oks ? '' : oks === played.length ? 'all' : 'some';
    const tag = me ? T(r.res[me] === 'ok' ? 'youOk' : r.res[me] === 'no' ? 'youNo' : 'noAns') : T(!oks ? 'nobody' : state === 'all' ? 'all_ok' : 'some_ok');
    const head = el('div', 'rhead');
    head.append(el('span', 'rnum', String(r.r)), el('span', 'rtag ' + state, (r.wager ? '🎲 ' : '') + tag));
    it.append(head, dirEl('div', 'rq', r.q || T('oralQ')));
    if (r.a) { const a = el('div', 'rans'); a.append(el('small', '', T('ansL') + ':'), dirEl('span', '', r.a)); it.appendChild(a); }
    if (!me) {
      // مع كثرة الفرق نعرض المصيبين وحدهم حتى تبقى البطاقة واضحة
      const chips = el('div', 'xchips');
      (played.length > 5 ? played.filter((d) => r.res[d.n] === 'ok') : played).forEach((d) => chips.appendChild(el('span', r.res[d.n], (r.res[d.n] === 'ok' ? '✓ ' : r.res[d.n] === 'no' ? '✗ ' : '– ') + d.name)));
      if (chips.childNodes.length) it.appendChild(chips);
    }
    return it;
  }
  const ranked = (review, teams) => teams.slice().sort((a, b) => teamScore(review, b.n) - teamScore(review, a.n));
  function reviewNode(review, teams, o) {
    const box = el('div', 'xbox');
    if (!review.length) { box.appendChild(el('div', 'xc', T('empty'))); return box; }
    const me = o.me;
    const wrongOnes = review.filter((r) => (me ? r.res[me] !== 'ok' : missed(r)));
    const some = me ? review.length - wrongOnes.length : review.filter((r) => count(r, 'ok')).length;
    const stats = el('div', 'rstats');
    [['qs', review.length], ['success', Math.round(100 * some / review.length) + '%'], [me ? 'missed' : 'hard', wrongOnes.length]].forEach(([k, v]) => { const d = el('div'); d.append(el('b', '', String(v)), el('span', '', T(k))); stats.appendChild(d); });
    box.appendChild(stats);
    if (!me) {
      const rank = el('div', 'rrank');
      rank.appendChild(el('div', '', T('ranking')));
      let place = 0, prev = null;
      ranked(review, teams).forEach((d, i) => {
        const n = teamScore(review, d.n);
        if (n !== prev) { place = i; prev = n; }
        const row = el('div', 'rteam'), bar = el('span', 'rbar'), fill = el('i');
        fill.style.width = (100 * n / review.length) + '%'; fill.style.background = d.color; bar.appendChild(fill);
        row.append(el('span', '', (n && ['🥇', '🥈', '🥉'][place]) || String(place + 1)), dirEl('span', 'nm', d.name), bar, el('span', 'rsc', n + '/' + review.length));
        rank.appendChild(row);
      });
      box.appendChild(rank);
    }
    let shown = o.only ? wrongOnes : review.slice();
    if (o.only && !me) shown.sort((a, b) => count(a, 'ok') - count(b, 'ok'));
    const items = el('div', 'rlist');
    shown.forEach((r) => items.appendChild(card(r, teams, me)));
    if (!shown.length) items.appendChild(el('div', 'xc', T('noMissed')));
    box.appendChild(items);
    return box;
  }
  function reviewText(review, teams) {
    return T('review') + '\n\n' + review.map((r) => r.r + '. ' + (r.q || T('oralQ')) + (r.a ? '\n✅ ' + r.a : '') + '\n' + summary(r, teams)).join('\n\n');
  }
  function shareImage(review, teams) {
    const W = 1080, c = document.createElement('canvas'), g = c.getContext('2d');
    const font = (s) => { g.font = '800 ' + s + 'px system-ui, Tahoma, Arial'; };
    const wrap = (text, size) => {
      font(size); const out = []; let line = '';
      String(text).split(/\s+/).forEach((w) => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 160 && line) { out.push(line); line = w; } else line = t; });
      if (line) out.push(line); return out.slice(0, 4);
    };
    const blocks = review.map((r) => ({ r, lines: wrap(r.r + '. ' + (r.q || T('oralQ')), 36).map((t) => [t, 36, '#3b1526']).concat(r.a ? wrap('✓ ' + r.a, 32).map((t) => [t, 32, '#0b7a55']) : [], wrap(summary(r, teams), 28).map((t) => [t, 28, '#7a5566'])) }));
    const H = 190 + blocks.reduce((a, b) => a + b.lines.length * 48 + 52, 0);
    c.width = W; c.height = Math.min(H, 16000);
    g.fillStyle = '#3d1530'; g.fillRect(0, 0, W, c.height);
    g.direction = C.lang === 'ar' ? 'rtl' : 'ltr'; g.textAlign = 'center';
    font(52); g.fillStyle = '#ffd28a'; g.fillText(T('review').replace('📝 ', ''), W / 2, 100, W - 80);
    let y = 160;
    blocks.forEach(({ r, lines }) => {
      const h = lines.length * 48 + 30;
      g.fillStyle = '#fff6ec'; g.fillRect(40, y, W - 80, h);
      g.fillStyle = missed(r) ? '#d6334c' : '#0e9f6e'; g.fillRect(C.lang === 'ar' ? W - 56 : 40, y, 16, h);
      g.textAlign = 'center';
      lines.forEach(([t, s, col], i) => { font(s); g.fillStyle = col; g.fillText(t, W / 2, y + 50 + i * 48, W - 140); });
      y += h + 22;
    });
    c.toBlob((blob) => {
      const file = new File([blob], 'review.png', { type: 'image/png' });
      const down = () => { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); };
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') down(); });
      else down();
    });
  }
  let sheet = null;
  function closeSheet() { if (sheet) sheet.remove(); sheet = null; }
  // o: {me, host: {tv(), isTv(), replay()}}
  function openReview(review, teams, o) {
    let only = false;
    closeSheet();
    sheet = el('div'); sheet.id = 'xsheet';
    const draw = () => {
      sheet.textContent = '';
      const box = el('div', 'xbox');
      const top = el('div', 'xrow');
      top.append(el('div', 'xc', T(o.me ? 'myReview' : 'review')), btn('xbtn', '✕ ' + T('close'), closeSheet));
      const tabs = el('div', 'xrow');
      tabs.append(btn('xbtn' + (only ? '' : ' on'), T('allQ'), () => { only = false; draw(); }), btn('xbtn' + (only ? ' on' : ''), T('missed'), () => { only = true; draw(); }));
      box.append(top, tabs, reviewNode(review, teams, { only, me: o.me }));
      if (review.length && o.host) {
        const a = el('div', 'xrow'), b = el('div', 'xrow');
        a.append(btn('xbtn', T('share'), () => shareImage(review, teams)), btn('xbtn', T('copy'), () => { if (navigator.clipboard) navigator.clipboard.writeText(reviewText(review, teams)).then(() => C.toast(T('copied'))); }));
        b.append(btn('xbtn', T(o.host.isTv() ? 'offTv' : 'toTv'), () => { o.host.tv(); draw(); }), btn('xbtn go', T('replay'), () => o.host.replay(review.filter(missed))));
        box.append(a, b);
      }
      sheet.appendChild(box);
    };
    draw();
    document.body.appendChild(sheet);
  }
  let tvKey = '', tvTimer = 0;
  function tvReview(view, teams) {
    let node = document.getElementById('xtv');
    const review = view && view.showReview ? list(view.review) : null;
    if (!review) { if (node) node.remove(); clearInterval(tvTimer); tvKey = ''; return; }
    const key = JSON.stringify([review, C.lang, teams.map((d) => [d.name, d.color]), innerWidth, innerHeight]);
    if (node && key === tvKey) return;
    tvKey = key;
    clearInterval(tvTimer);
    if (!node) { node = el('div'); node.id = 'xtv'; document.body.appendChild(node); }
    node.textContent = '';
    const title = el('div', 'ttl', T('review'));
    const top = el('div', 'teams');
    ranked(review, teams).forEach((d) => { const c = el('div'); c.style.borderBottomColor = d.color; c.append(dirEl('span', '', d.name), el('b', '', teamScore(review, d.n) + '/' + review.length)); top.appendChild(c); });
    const area = el('div', 'area'), items = el('div', 'rlist');
    node.append(title, top, area);
    area.appendChild(items);
    // الأصعب أولاً، وكل صفحة تحمل 4 أسئلة
    const order = review.slice().sort((a, b) => count(a, 'ok') - count(b, 'ok') || a.r - b.r);
    const per = 4, pages = Math.ceil(order.length / per);
    let page = 0;
    const draw = () => {
      items.textContent = '';
      items.style.transform = '';
      order.slice(page * per, page * per + per).forEach((r) => items.appendChild(card(r, teams)));
      title.textContent = T('review') + (pages > 1 ? ' — ' + T('page') + ' ' + (page + 1) + ' ' + T('of') + ' ' + pages : '');
      const k = Math.min(1, area.clientHeight / items.offsetHeight);
      if (k < 1) items.style.transform = 'scale(' + k + ')';
    };
    draw();
    if (pages > 1) tvTimer = setInterval(() => { page = (page + 1) % pages; draw(); }, 10000);
  }

  // ---------- المراهنة: هاتف الفريق ----------
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  let pKey = '', pick = 0, pickFor = '', typed = '';
  function playerWager(box, view, team, room) {
    const w = view && view.phase === 'wager' && view.wager;
    box.hidden = !w;
    if (!w) { pKey = ''; return false; }
    const me = view.teams && view.teams[team];
    const max = Number(w.max && w.max[team]) || 0;
    const sKey = 'stake-' + room + '-' + w.id, aKey = 'wans-' + room + '-' + w.id;
    const stake = mem(sKey), ans = mem(aKey);
    if (pickFor !== w.id) { pickFor = w.id; pick = Math.floor(max / 2); typed = ''; }
    const key = [w.id, w.stage, stake, ans, pick, max, C.lang].join('#');
    if (key === pKey) return true;
    pKey = key;
    box.textContent = '';
    box.appendChild(el('div', 'xc', T('wTitle') + (w.topic ? ': ' + w.topic : '')));
    if (w.stage === 'stake') {
      if (max <= 0) { const no = el('div', 'xc', T('broke')); no.id = 'broke'; box.appendChild(no); }
      else if (stake !== null) box.append(el('div', 'xc', T('locked')), el('div', 'xc xbig', String(stake)));
      else {
        box.append(el('div', 'xmuted', T('yours') + ': ' + (me ? me.score : 0) + ' · ' + T('bet')), el('div', 'xc xbig', String(pick)));
        const quick = el('div', 'xrow');
        [['none', 0], ['quarter', Math.floor(max / 4)], ['half', Math.floor(max / 2)], ['all', max]].forEach(([k, v]) => quick.appendChild(btn('xbtn' + (pick === v ? ' on' : ''), T(k), () => { pick = v; playerWager(box, view, team, room); })));
        const step = el('div', 'xrow');
        step.dir = 'ltr';
        step.append(btn('xbtn', '−1', () => { pick = Math.max(0, num(pick - 1)); playerWager(box, view, team, room); }), btn('xbtn', '+1', () => { pick = Math.min(max, num(pick + 1)); playerWager(box, view, team, room); }));
        const go = btn('xbtn go', T('lock'), () => { mem(sKey, pick); Net.room(room, 'stakes/' + w.id + '/' + team).set({ v: pick }).catch(Net.denied); playerWager(box, view, team, room); });
        go.id = 'lockBtn';
        box.append(quick, step, go, el('div', 'xc', T('win') + ': \u200E+' + pick + ' · ' + T('lose') + ': \u200E−' + pick));
      }
      return true;
    }
    const send = (value) => { mem(aKey, value); Net.room(room, 'answers/' + w.id + '/' + team).set(typeof value === 'number' ? { c: value, r: 0 } : { t: value, r: 0 }).catch(Net.denied); playerWager(box, view, team, room); };
    box.appendChild(el('div', 'xmuted', T('mine') + ': ' + (stake === null ? 0 : stake)));
    if (w.stage !== 'question') { box.appendChild(el('div', 'xc', ans === null ? T('noAns') : T('sent'))); return true; }
    if (view.question) { if (!view.showQ) box.appendChild(el('div', 'xc', C.t('seeScreen'))); }
    if (view.question && view.showQ) { const q = el('div', 'xc', view.question); q.dir = 'auto'; box.appendChild(q); }
    if (ans !== null) box.appendChild(el('div', 'xc', T('sent')));
    else if (view.options) {
      const letters = C.letters();
      view.options.forEach((o, k) => { const b = btn('xbtn', letters[k] + (view.showQ ? ' · ' + o : ''), () => send(k)); b.dataset.k = k; box.appendChild(b); });
    } else {
      const i = el('input', 'xin'); i.maxLength = 80; i.dir = 'auto'; i.placeholder = T('write'); i.value = typed; i.id = 'wInput';
      i.addEventListener('input', () => { typed = i.value; });
      const go = btn('xbtn go', T('send'), () => { if (typed.trim()) send(typed.trim().slice(0, 80)); });
      go.id = 'wSend';
      box.append(i, go);
    }
    return true;
  }

  // ---------- المراهنة: شاشة الجمهور ----------
  let sKeyTv = '';
  function screenWager(box, view, teams) {
    const w = view && view.phase === 'wager' && view.wager;
    const res = view && view.phase !== 'wager' && view.wagerResult;
    box.hidden = !(w && w.stage !== 'question') && !res;
    box.classList.toggle('res', !!res);
    if (box.hidden) { sKeyTv = ''; return; }
    const key = JSON.stringify([w, res, C.lang, teams.map((d) => d.name)]);
    if (key === sKeyTv) return;
    sKeyTv = key;
    box.textContent = '';
    if (w) {
      box.appendChild(el('div', 'xc', T('wTitle') + (w.topic ? ': ' + w.topic : '')));
      if (w.stage !== 'question') box.appendChild(el('div', 'xc', T(w.stage === 'stake' ? 'stakes' : 'judge')));
      const row = el('div', 'xchips'); row.style.justifyContent = 'center';
      teams.forEach((d) => { const s = el('span', '', (w.done && w.done[d.n] ? '🔒 ' : '… ') + d.name); s.style.background = d.color; row.appendChild(s); });
      box.appendChild(row);
      return;
    }
    box.appendChild(el('div', 'xc', T('results')));
    const row = el('div', 'xchips'); row.style.justifyContent = 'center';
    list(res).forEach((x, i) => { const s = el('span', x.ok ? 'ok' : 'no', x.name + (x.stake ? ' \u200E' + (x.ok ? '+' : '−') + x.stake : ' · 0')); s.style.animation = 'pop .4s ' + (i * .5) + 's both'; row.appendChild(s); });
    box.appendChild(row);
  }

  window.Extra = { T, openReview, closeSheet, tvReview, playerWager, screenWager, missed };
})();
