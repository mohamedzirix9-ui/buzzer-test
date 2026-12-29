/* حركات الأفاتار ومزاج الفريق: خوارزمية تختار الإحساس من وضع الفريق ثم حركة تناسبه */
(function () {
'use strict';
const sin = Math.sin, abs = Math.abs, PI = Math.PI, m1 = (x) => ((x % 1) + 1) % 1;

// حركات الجسم: كل واحدة تعطي [إزاحة س، إزاحة ص (بنسبة من الحجم)، دوران، عرض، طول، شفافية]
const BODY = {
  jump: (t) => { const j = abs(sin(t * 5)); return [0, -j * .24, 0, 1 + (j < .2 ? .08 : 0), 1 - (j < .2 ? .08 : 0)]; },
  rocket: (t) => { const k = m1(t / 1.8); return [sin(t * 30) * .01, k < .35 ? .04 : -sin((k - .35) / .65 * PI) * .55, 0, k < .35 ? 1.12 : .94, k < .35 ? .86 : 1.08]; },
  spin: (t) => [0, -abs(sin(t * 4)) * .1, t * 260, 1, 1],
  twirl: (t) => [0, 0, 0, Math.cos(t * 6), 1],
  flip: (t) => { const k = m1(t / 1.5), a = Math.min(1, k / .6); return [0, -sin(a * PI) * .35, a * 360, 1, 1]; },
  dance: (t) => [sin(t * 4) * .14, -abs(sin(t * 8)) * .08, sin(t * 4) * 12, 1, 1],
  sway: (t) => [sin(t * 2) * .05, 0, sin(t * 2) * 8, 1, 1],
  shuffle: (t) => [sin(t * 5) * .22, -abs(sin(t * 10)) * .04, -sin(t * 5) * 7, 1, 1],
  moonwalk: (t) => [(m1(t / 2.4) - .5) * .5, 0, -8 + sin(t * 8) * 2, 1, 1],
  march: (t) => [0, -abs(sin(t * 7)) * .08, sin(t * 7) * 6, 1, 1],
  stomp: (t) => { const k = m1(t * 1.8); return [k > .6 && k < .72 ? sin(t * 90) * .03 : 0, k < .6 ? -sin(k / .6 * PI) * .14 : 0, 0, k > .6 && k < .75 ? 1.12 : 1, k > .6 && k < .75 ? .88 : 1]; },
  shake: (t) => [sin(t * 34) * .035, 0, sin(t * 34) * 3, 1, 1],
  tremble: (t) => [sin(t * 55) * .014, sin(t * 47) * .008, 0, .97, 1],
  pace: (t) => [sin(t * 2.6) * .2, -abs(sin(t * 9)) * .02, sin(t * 2.6) * 3, 1, 1],
  squash: (t) => { const k = sin(t * 6) * .12; return [0, 0, 0, 1 + k, 1 - k]; },
  float: (t) => [sin(t * 1.3) * .05, -.1 - sin(t * 2.4) * .06, sin(t * 1.3) * 5, 1, 1],
  strut: (t) => [sin(t * 3) * .1, -abs(sin(t * 6)) * .05, sin(t * 3) * 5, 1.02, 1],
  lean: (t) => [0, 0, -10 + sin(t * 2) * 2, 1, 1],
  nod: (t) => [0, abs(sin(t * 4)) * .03, 0, 1, 1 - abs(sin(t * 4)) * .05],
  headbang: (t) => [0, abs(sin(t * 9)) * .06, sin(t * 9) * 10, 1, 1 - abs(sin(t * 9)) * .06],
  zoom: (t) => { const s = 1 + abs(sin(t * 3)) * .22; return [0, -(s - 1) * .5, 0, s, s]; },
  beat: (t) => { const k = m1(t * 1.6), s = 1 + (k < .12 ? .1 : k > .22 && k < .34 ? .07 : 0); return [0, 0, 0, s, s]; },
  swing: (t) => [sin(t * 3.4) * .1, abs(sin(t * 3.4)) * -.05, sin(t * 3.4) * 18, 1, 1],
  wiggle: (t) => [0, 0, sin(t * 14) * 7, 1 + sin(t * 14) * .04, 1],
  hop: (t) => [sin(t * 2.6) * .24, -abs(sin(t * 7.8)) * .16, 0, 1, 1],
  roll: (t) => [sin(t * 2.2) * .2, 0, sin(t * 2.2) * 26, .94, .94],
  peek: (t) => [0, .2 - Math.max(0, sin(t * 2.6)) * .2, 0, 1, 1],
  droop: (t) => [0, .03 + sin(t * 1.6) * .015, sin(t * 1.6) * 3, 1.02, .95],
  sink: (t) => { const k = Math.min(1, t / 1.2); return [0, k * .12, 0, 1 + k * .1, 1 - k * .14]; },
  melt: (t) => { const k = Math.min(1, t / 2); return [0, k * .2, sin(t * 2) * 3, 1 + k * .34, 1 - k * .34]; },
  fall: (t) => { const k = Math.min(1, t / .8); return [k * .03, k * k * .07, k * k * 34, 1, 1]; },
  freeze: (t) => [t < .25 ? sin(t * 120) * .05 : 0, 0, 0, t < .2 ? 1.1 : 1, t < .2 ? .9 : 1],
  recoil: (t) => { const k = Math.min(1, t / .4); return [-sin(k * PI) * .14, -sin(k * PI) * .12, -k * 9, 1, 1]; },
  dizzy: (t) => [sin(t * 3) * .12, 0, sin(t * 3 + 1.2) * 16, 1, 1],
  bow: (t) => { const k = abs(sin(t * 2)); return [0, k * .09, k * 6, 1 + k * .06, 1 - k * .2]; },
  kneel: () => [0, .14, -4, 1.06, .84],
  turnaway: (t) => [sin(t * 1.4) * .03, 0, 7, -1 + Math.max(0, sin(t * 1.2)) * .06, 1],
  pop: (t) => { const x = Math.min(1, t / .5), s = 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); return [0, -abs(sin(t * 4)) * .05, 0, s, s]; },
  zigzag: (t) => [(abs(m1(t / 1.2) * 4 - 2) - 1) * .2, -abs(sin(t * 10)) * .07, sin(t * 5) * 9, 1, 1],
  orbit: (t) => [Math.cos(t * 3.2) * .14, sin(t * 3.2) * .1 - .06, sin(t * 3.2) * 10, 1, 1],
  drumroll: (t) => [sin(t * 40) * .012, -abs(sin(t * 20)) * .03, sin(t * 20) * 3, 1 + sin(t * 20) * .025, 1],
  slide: (t) => { const k = Math.min(1, t / .7), e = 1 - Math.pow(1 - k, 3); return [(e - 1) * .6 + sin(t * 2) * .03, 0, (1 - e) * -18, 1, 1]; },
  rubber: (t) => { const k = sin(t * 9) * Math.exp(-m1(t / 1.6) * 2.4) * .26; return [0, -abs(k) * .35, 0, 1 + k, 1 - k]; },
  tiptoe: (t) => [sin(t * 1.7) * .17, -.02 - abs(sin(t * 8)) * .035, sin(t * 8) * 2, .96, 1.04],
  faint: (t) => { const k = Math.min(1, Math.max(0, t - .7) / .7); return [sin(t * 7) * .03 * (1 - k) - k * .06, k * k * .13, sin(t * 6) * 8 * (1 - k) - k * 42, 1, 1]; },
  lap: (t) => { const k = m1(t / 2.2), a = k * PI * 2; return [sin(a) * .3, -abs(sin(a * 4)) * .11, Math.cos(a) * 9, Math.cos(a) < -.6 ? -1 : 1, 1]; },
  shiver: (t) => [sin(t * 48) * .018, .05, sin(t * 48) * 2, 1.03, .9],
  heroic: (t) => { const k = Math.min(1, t / .6); return [0, -sin(k * PI) * .2 - abs(sin(t * 2)) * .03, 0, 1 + k * .1 + sin(t * 4) * .015, 1 + k * .1]; },
  charge: (t) => { const k = m1(t / 1.4); return [k < .5 ? -k * .2 : -.1 + sin((k - .5) * 2 * PI) * .3, k < .5 ? .02 : -.04, k < .5 ? -6 : 12, k < .5 ? 1.08 : 1, k < .5 ? .92 : 1]; }
};

// الأحاسيس: اسم، رمز، لون، وجه، ثم قائمة حركات [اسم الحركة، جسم، وضع اليدين، مؤثرات]
const EMO = {
  joy: ['فرحان', 'Joyeux', 'Happy', '😄', '#f59e0b', 'happy', ['jump up confetti', 'dance wave notes', 'spin up stars', 'hop clap hearts', 'pop cheer confetti', 'swing up balloons', 'twirl wave sparks', 'shuffle clap notes']],
  fired: ['متحمّس نار', 'En feu', 'On fire', '🔥', '#ef4444', 'determined', ['headbang flex fire', 'stomp up fire', 'rocket up fire', 'charge point bolt', 'jump flex bolt', 'zoom flex fire', 'march cheer fire']],
  proud: ['فخور', 'Fier', 'Proud', '👑', '#eab308', 'proud', ['rise hips crown', 'strut hips sparks', 'float up crown', 'bow wave fireworks', 'zoom hips trophy', 'strut wave stars', 'beat flex crown']],
  cool: ['بارد الأعصاب', 'Zen', 'Cool', '😎', '#0ea5e9', 'cool', ['lean hips ice', 'moonwalk down ice', 'strut point sparks', 'sway hips notes', 'nod down ice', 'moonwalk hips stars', 'lean point wind']],
  comeback: ['عاد بقوة', 'Remontada', 'Comeback', '🚀', '#8b5cf6', 'star', ['rocket up stars', 'flip up sparks', 'charge flex bolt', 'jump point fireworks', 'spin cheer stars', 'flip wave confetti']],
  relief: ['تنفّس الصعداء', 'Soulagé', 'Relieved', '😮‍💨', '#10b981', 'love', ['melt down hearts', 'squash clap hearts', 'float wave bubbles', 'bow clap sparks', 'sway up hearts', 'kneel up sparks']],
  nervous: ['متوتّر', 'Stressé', 'Nervous', '😬', '#a855f7', 'nervous', ['tremble cover sweat', 'pace down sweat', 'shake clap question', 'beat cover sweat', 'peek cover question', 'pace cover sweat', 'tremble clap bolt']],
  shock: ['مصدوم', 'Choqué', 'Shocked', '😱', '#6366f1', 'shock', ['freeze cover bolt', 'recoil up question', 'fall down stars', 'dizzy down stars', 'freeze up bolt', 'recoil cover sweat']],
  sad: ['حزين', 'Triste', 'Sad', '😢', '#3b82f6', 'sad', ['droop down rain', 'sink cover tears', 'sway down rain', 'turnaway down cloud', 'kneel cover tears', 'droop facepalm cloud', 'melt down rain']],
  angry: ['متعصّب', 'Énervé', 'Angry', '😤', '#dc2626', 'angry', ['stomp hips anger', 'shake up anger', 'headbang flex fire', 'turnaway hips anger', 'jump up anger', 'charge point anger', 'zoom hips fire']],
  despair: ['محبط', 'Découragé', 'Gutted', '🫠', '#64748b', 'cry', ['melt down tears', 'fall cover rain', 'sink facepalm cloud', 'kneel cover rain', 'roll down leaves', 'droop facepalm rain']],
  determined: ['لن يستسلم', 'Déterminé', 'Determined', '💪', '#f97316', 'determined', ['march flex sparks', 'nod flex flag', 'stomp point bolt', 'charge flex wind', 'zoom point flag', 'rise flex fire']],
  eager: ['متشوّق', 'Impatient', 'Eager', '🤩', '#ec4899', 'star', ['hop wave stars', 'pop wave sparks', 'jump cheer balloons', 'wiggle clap notes', 'peek wave question', 'rocket wave stars']],
  calm: ['هادئ', 'Calme', 'Calm', '😌', '#14b8a6', 'sleep', ['float down zzz', 'sway down leaves', 'nod hips bubbles', 'float hips bubbles', 'lean down zzz']],
  focus: ['مركّز', 'Concentré', 'Focused', '🧐', '#0891b2', 'determined', ['nod point question', 'beat hips sparks', 'pace hips question', 'march point wind', 'zoom clap bolt']],
  glory: ['أبطال!', 'Champions !', 'Champions!', '🏆', '#f59e0b', 'star', ['flip up fireworks', 'rocket cheer trophy', 'dance up confetti', 'spin up trophy', 'jump wave fireworks', 'twirl cheer crown', 'hop up balloons']],
  clutch: ['في آخر لحظة!', 'Sur le fil !', 'Clutch!', '⏱️', '#f43f5e', 'star', ['heroic flex bolt', 'lap cheer fireworks', 'rubber up confetti', 'zigzag point sparks', 'faint clap hearts']],
  underdog: ['مفاجأة المباراة', 'La surprise', 'Underdog', '🌟', '#22d3ee', 'star', ['heroic up stars', 'rubber cheer balloons', 'lap wave confetti', 'orbit flex sparks', 'zigzag up fireworks']],
  lightning: ['أسرع من البرق', 'Éclair', 'Lightning', '⚡', '#facc15', 'cool', ['zigzag point bolt', 'slide flex bolt', 'drumroll up bolt', 'orbit wave wind', 'heroic point bolt']],
  dominate: ['مسيطرون', 'Dominateurs', 'Dominating', '😏', '#c084fc', 'proud', ['slide hips crown', 'heroic hips fire', 'orbit point trophy', 'lap hips notes', 'tiptoe wave sparks']],
  steal: ['خطفوها!', 'Volé !', 'Stolen!', '🦊', '#fb923c', 'cool', ['tiptoe point sparks', 'slide wave stars', 'zigzag clap notes', 'rubber hips confetti', 'orbit cheer sparks']],
  panic: ['الضغط كبير', 'Panique', 'Panic', '🥵', '#f87171', 'shock', ['drumroll cover sweat', 'zigzag up sweat', 'orbit cover question', 'shiver cover bolt', 'faint down stars']],
  oops: ['زلّة المتصدّر', 'Faux pas', 'Slip-up', '🙈', '#fbbf24', 'nervous', ['rubber facepalm sweat', 'slide cover question', 'faint facepalm stars', 'shiver facepalm cloud', 'tiptoe cover sweat']],
  hope: ['الأمل رجع', 'L’espoir revient', 'Hope', '🌈', '#4ade80', 'determined', ['rubber flex sparks', 'heroic cheer stars', 'slide up hearts', 'drumroll flex fire', 'orbit point flag']],
  ready: ['على أعصابنا', 'Sous tension', 'On edge', '🫣', '#818cf8', 'nervous', ['drumroll clap sweat', 'tiptoe down question', 'shiver cover sweat', 'slide point bolt', 'zigzag clap flag']],
  caught: ['تحت المراقبة', 'Repérés', 'Caught', '🚨', '#ef4444', 'shock', ['shiver cover anger', 'faint cover stars', 'slide facepalm question', 'drumroll down sweat', 'tiptoe cover cloud']],
  sport: ['روح رياضية', 'Fair-play', 'Good sport', '👏', '#22c55e', 'happy', ['bow clap hearts', 'nod clap sparks', 'sway clap stars', 'hop wave hearts', 'kneel clap flag']]
};

// ---------- الخوارزمية ----------
// s: { score, before, rank, was, n, streak, losses, gap (بينه وبين المتصدر), lead (تقدمه على الثاني), late (أواخر المباراة) }
function mood(event, s) {
  const tense = s.late && (s.rank === 1 ? s.lead <= 1 : s.gap <= 1.5);
  const bottom = s.n > 2 ? s.rank === s.n : s.rank === 2 && s.gap >= 3;
  if (event === 'caught') return 'caught';
  if (event === 'idle' && s.late && (s.rank === 1 ? s.lead <= 1 : s.gap <= 1.5)) return 'ready';
  if (event === 'win' && s.stole) return 'steal';
  if (event === 'win' && s.late && s.rank === 1 && s.lead <= 1) return 'clutch';
  if (event === 'win' && s.was === s.n && s.rank < s.was && s.n > 2) return 'underdog';
  if (event === 'win' && s.fast && s.streak < 3) return 'lightning';
  if (event === 'win' && s.rank === 1 && s.lead >= 5) return 'dominate';
  if (event === 'win' && s.rank > 1 && s.gap <= 1 && s.streak >= 1 && s.was > 1) return 'hope';
  if (event === 'lose' && s.late && s.gap <= 1.5 && s.losses >= 2) return 'panic';
  if (event === 'lose' && s.rank === 1 && s.was === 1 && s.lead < 3) return 'oops';
  if (event === 'start') return s.n > 3 && s.i % 3 === 2 ? 'calm' : s.i % 2 ? 'focus' : 'eager';
  if (event === 'end') return s.rank === 1 ? 'glory' : s.gap <= 1 ? 'shock' : s.rank === 2 ? 'sport' : bottom && s.gap >= 4 ? 'despair' : s.i % 2 ? 'sport' : 'sad';
  if (event === 'win') {
    if (s.rank === 1 && s.was > 1) return s.was >= 3 ? 'comeback' : 'proud';
    if (s.streak >= 3) return 'fired';
    if (s.rank === 1 && s.lead >= 3) return 'cool';
    if (tense) return 'relief';
    if (bottom) return 'determined';
    return s.streak === 2 ? 'fired' : 'joy';
  }
  if (event === 'lose') {
    if (s.was === 1 && s.rank > 1) return 'shock';
    if (s.losses >= 3) return bottom && s.gap >= 4 ? 'despair' : 'angry';
    if (s.rank === 1 && s.lead >= 3) return 'cool';
    if (tense) return 'nervous';
    if (bottom && s.gap >= 4) return 'despair';
    if (s.losses === 2) return 'angry';
    if (bottom) return 'determined';
    return 'sad';
  }
  // لم يُجب: المزاج حسب الترتيب فقط
  if (s.rank < s.was) return s.rank === 1 ? 'proud' : 'joy';
  if (s.rank > s.was) return s.was === 1 ? 'shock' : 'nervous';
  if (tense) return 'nervous';
  return s.rank === 1 ? 'cool' : bottom ? 'determined' : 'focus';
}
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 2246822507); return (h ^ (h >>> 16)) >>> 0; };
// لا تتكرر نفس الحركة مرتين متتاليتين لنفس الفريق
const last = {};
function pick(emo, seed, key) {
  const n = EMO[emo][6].length;
  let i = hash(String(seed)) % n;
  if (key !== undefined) { if (last[key] === emo + i) i = (i + 1) % n; last[key] = emo + i; }
  return { e: emo, i };
}
const valid = (m) => !!m && Object.prototype.hasOwnProperty.call(EMO, m.e) && !!EMO[m.e][6][m.i];
const fallback = (e) => ({ e: e || 'joy', i: 0 });
const info = (m, lang) => { const x = EMO[m.e]; return { name: x[lang === 'fr' ? 1 : lang === 'en' ? 2 : 0], icon: x[3], color: x[4] }; };

// ---------- المؤثرات حول الأفاتار (داخل مربع العرض w×h) ----------
const GLYPH = { stars: '⭐', hearts: '💖', notes: '🎵', sparks: '✨', question: '❓', trophy: '🏆', crown: '👑', balloons: '🎈', flag: '🚩', zzz: '💤', anger: '💢', bolt: '⚡', fire: '🔥', leaves: '🍂', wind: '💨', cloud: '☁️' };
const dot = (x, y, w, h, st) => `<div style="position:absolute;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;${st}"></div>`;
const em = (x, y, s, c, st) => `<div style="position:absolute;left:${(x - s / 2).toFixed(1)}px;top:${(y - s / 2).toFixed(1)}px;font-size:${s.toFixed(1)}px;line-height:1.1;${st || ''}">${c}</div>`;
const COL = ['#ffd166', '#ef476f', '#06d6a0', '#38bdf8', '#ff8fab', '#fff'];
function effects(kind, t, w, h) {
  let s = ''; const u = w / 200;
  const r = (i) => m1(sin(i * 91.7 + 13.1) * 43758.5);
  if (kind === 'confetti') for (let i = 0; i < 26; i++) s += dot(r(i) * w, m1(r(i + 40) + t * (.35 + r(i + 7) * .4)) * h, 6 * u, 10 * u, `background:${COL[i % 6]};transform:rotate(${t * 300 + i * 40}deg)`);
  else if (kind === 'rain' || kind === 'tears') for (let i = 0; i < (kind === 'rain' ? 22 : 10); i++) s += dot((kind === 'rain' ? r(i) : (i % 2 ? .36 : .62) + r(i) * .03) * w, (kind === 'rain' ? m1(r(i + 9) + t * .9) : .42 + m1(r(i + 9) + t * 1.2) * .5) * h, 4 * u, 13 * u, 'background:#7cc8ff;border-radius:6px');
  else if (kind === 'sweat') for (let i = 0; i < 6; i++) { const q = m1(t * .9 + i / 6); s += em(w * (i % 2 ? .82 : .18) + (i % 2 ? 1 : -1) * q * 18 * u, h * .18 + q * q * 70 * u, 20 * u, '💧', `opacity:${1 - q}`); }
  else if (kind === 'fireworks') for (let k = 0; k < 3; k++) { const q = m1(t * .7 + k / 3), cx = w * [.2, .8, .5][k], cy = h * [.2, .24, .08][k]; for (let i = 0; i < 12; i++) { const a = i * PI / 6; s += dot(cx + Math.cos(a) * q * 46 * u, cy + sin(a) * q * 46 * u + q * q * 14 * u, 7 * u, 7 * u, `background:${COL[(i + k * 2) % 6]};border-radius:50%;opacity:${1 - q}`); } }
  else if (kind === 'ice') for (let i = 0; i < 10; i++) s += em(r(i) * w, m1(r(i + 5) + t * .18) * h, (12 + r(i + 2) * 12) * u, '❄️', `transform:rotate(${t * 60 + i * 30}deg);opacity:.9`);
  else if (kind === 'bubbles') for (let i = 0; i < 12; i++) { const z = (10 + r(i + 3) * 18) * u; s += dot(r(i) * w, h - m1(r(i + 8) + t * .25) * h, z, z, 'border:2px solid rgba(255,255,255,.85);border-radius:50%;background:rgba(150,220,255,.25)'); }
  else if (GLYPH[kind]) {
    const g = GLYPH[kind], up = kind === 'hearts' || kind === 'notes' || kind === 'zzz' || kind === 'balloons' || kind === 'fire';
    if (kind === 'crown') return em(w / 2, h * .1 + sin(t * 4) * 5 * u, 46 * u, g, 'filter:drop-shadow(0 0 12px #ffd84d)') + effects('sparks', t, w, h);
    if (kind === 'trophy') return em(w * .84, h * .62 - abs(sin(t * 5)) * 14 * u, 46 * u, g) + effects('sparks', t, w, h);
    if (kind === 'flag') return em(w * .86, h * .5, 44 * u, g, `transform:rotate(${sin(t * 6) * 16}deg)`);
    for (let i = 0; i < 7; i++) {
      const q = m1(t * (up ? .45 : .7) + i / 7), x = w * (i % 2 ? .84 - r(i) * .12 : .06 + r(i) * .14);
      const y = up ? h * (.8 - q * .75) : kind === 'leaves' ? q * h : h * (.08 + r(i + 4) * .5);
      s += em(x + sin(t * 3 + i) * 6 * u, y, (15 + r(i + 1) * 13) * u, g, `opacity:${up || kind === 'leaves' ? 1 - q * q : .3 + .7 * abs(sin(t * 4 + i))}`);
    }
  }
  return s;
}

// الأفاتار وهو يؤدي حركته: عنصر مقاسه size × size*1.19
function figure(m, t, av, n, size, opts) {
  // توتر الفريق يسرّع الحركة
  t *= 1 + Math.min(3, m.k || 0) * .12;
  const mv = EMO[m.e][6][m.i].split(' '), body = BODY[mv[0]] || BODY.pop, o = opts || {};
  // الحركة rise: يصعد من الأسفل ثم يطفو
  // البشر: حركة جسم أهدأ، ويدان خاصتان بهما
  const man = !!(av && av.k) && !!window.Human, act = man ? Human.ACT[m.e] : null;
  if (man) { const calm = { spin: 'sway', flip: 'jump', roll: 'sway', twirl: 'dance', melt: 'droop', turnaway: 'sway', fall: 'droop', headbang: 'nod', rocket: 'jump', faint: 'droop' }; if (calm[mv[0]]) { mv[0] = calm[mv[0]]; } mv[1] = act[m.i % act.length]; }
  const bf = man ? BODY[mv[0]] || BODY.pop : body;
  const b = mv[0] === 'rise' ? [0, Math.max(0, 1 - t / 1) * .5 - abs(sin(t * 3)) * .06, 0, 1, 1] : bf(t);
  const amp = (o.amp === undefined ? 1 : o.amp) * (man ? .6 : 1), h = size * 1.19;
  const tf = `translate(${(b[0] * size * amp).toFixed(1)}px,${(b[1] * size * amp).toFixed(1)}px) rotate(${(mv[0] === 'spin' || mv[0] === 'flip' || mv[0] === 'roll' ? b[2] : b[2] * amp).toFixed(1)}deg) scale(${b[3].toFixed(3)},${b[4].toFixed(3)})`;
  const aura = o.aura ? `<div style="position:absolute;left:0;top:${h * .1}px;width:${size}px;height:${size}px;border-radius:50%;background:radial-gradient(closest-side,${EMO[m.e][4]}aa,transparent)"></div>` : '';
  return aura + `<div style="position:absolute;left:0;top:0;width:${size}px;height:${h}px;transform:${tf};transform-origin:50% ${mv[0] === 'spin' || mv[0] === 'flip' || mv[0] === 'roll' ? 55 : 95}%">${Fx.svg(av, EMO[m.e][5], size, n, mv[1], t)}</div>`
    + (o.quiet ? '' : effects(mv[2], t, size, h));
}
const count = () => Object.values(EMO).reduce((a, x) => a + x[6].length, 0);
window.Moves = { EMO, BODY, mood, pick, valid, fallback, info, figure, count };
})();
