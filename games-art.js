/* رسومات «متعدد الألعاب»: كلها SVG أصلية بخط كرتوني سميك */
(function () {
  'use strict';
  const K = '#2a1a3e';   // لون الخط
  const S = (w, h, body, extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra || ''}>${body}</svg>`;
  const o = (sw) => `stroke="${K}" stroke-width="${sw || 4}" stroke-linejoin="round" stroke-linecap="round"`;
  const C_ = (x, y, r, f, sw) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o(sw)}/>`;
  const R = (x, y, w, h, r, f, sw, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o(sw)} ${t ? `transform="${t}"` : ''}/>`;
  const P = (d, f, sw) => `<path d="${d}" fill="${f}" ${o(sw)}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || K}" stroke-width="${w || 4}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shine = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(-35 ${x} ${y})"/>`;
  // عينان وفم: يعطيان الحياة لأي شيء
  const eyes = (x, y, k, mood) => {
    k = k || 1;
    const eye = (ex) => `<ellipse cx="${ex}" cy="${y}" rx="${6 * k}" ry="${7 * k}" fill="#fff" ${o(2.5 * k)}/><circle cx="${ex + 1}" cy="${y + 1}" r="${3.2 * k}" fill="${K}"/>`;
    const mouth = mood === 'o' ? `<circle cx="${x}" cy="${y + 15 * k}" r="${5 * k}" fill="${K}"/>` : P(`M${x - 9 * k} ${y + 11 * k}q${9 * k} ${12 * k} ${18 * k} 0z`, '#fff', 2.5 * k);
    return eye(x - 9 * k) + eye(x + 9 * k) + mouth;
  };
  const star = (x, y, r, f, sw) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }
    return P(d + 'Z', f, sw);
  };
  const scene = (c1, c2, ground, body) => {
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<path d="M100 70L${100 + 190 * Math.cos(i * .524)} ${70 + 190 * Math.sin(i * .524)}L${100 + 190 * Math.cos(i * .524 + .26)} ${70 + 190 * Math.sin(i * .524 + .26)}Z" fill="${c2}"/>`;
    return S(200, 140, `<rect width="200" height="140" fill="${c1}"/>${rays}${ground ? `<path d="M-5 112q60-20 110-4t100-8v45H-5z" fill="${ground}" ${o(3)}/>` : ''}${body}`, 'preserveAspectRatio="xMidYMid slice"');
  };

  // ---------- الفاكهة ----------
  const leaf = (x, y, r) => P(`M${x} ${y}q14-16 30-6q-10 18-30 6z`, '#5ec46b', 3.5).replace('<path', `<path transform="rotate(${r || 0} ${x} ${y})"`);
  const FRUIT = [
    S(100, 100, L('M50 26q0-12 8-18', K, 5) + leaf(55, 16) + P('M50 28C20 14 6 40 14 64s24 32 36 23c12 9 28 1 36-23s-6-50-36-36z', '#ff5263') + shine(30, 44, 6, 11) + eyes(50, 52)),
    S(100, 100, P('M16 30q4 46 44 56q22 4 30-10q-38 0-54-52q-6-10-20 6z', '#ffd23f') + P('M16 30l4-14l12 2l4 6', '#b98a2a', 3.5) + eyes(50, 62, .8)),
    S(100, 100, P('M8 40h84q-6 46-42 48Q14 86 8 40z', '#4fc267') + P('M17 40h66q-6 36-33 37q-27-1-33-37z', '#ff6b6b', 3) + eyes(50, 50, .9) + `<g fill="${K}"><ellipse cx="27" cy="48" rx="2" ry="3"/><ellipse cx="73" cy="48" rx="2" ry="3"/></g>`),
    S(100, 100, L('M50 24q2-14 14-16', K, 5) + leaf(52, 14, 20) + [[32, 40], [56, 36], [70, 52], [44, 58], [60, 70], [32, 62], [48, 80]].map(([x, y]) => C_(x, y, 14, '#9b6bff', 3.5)).join('') + eyes(50, 50, .8)),
    S(100, 100, C_(50, 56, 36, '#ff9a3d') + leaf(48, 20, -10) + L('M50 22v-9', K, 5) + shine(32, 42, 6, 11) + eyes(50, 52))
  ];

  // ---------- أيقونات الأزرار ----------
  const I = (body) => S(24, 24, body, 'fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="ic" aria-hidden="true"');
  const ICON = {
    back: I('<path d="M15 5l-7 7 7 7"/>'),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    pause: I('<path d="M8 5v14M16 5v14"/>'),
    sound: I('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9q2 3 0 6M19 6q4 6 0 12"/>'),
    mute: I('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6"/>'),
    left: I('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'),
    right: I('<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 000 10h3"/>'),
    edit: I('<path d="M4 20l4-1L20 7l-3-3L5 16z"/>')
  };

  // ---------- رسومات الواجهة ----------
  const trophy = () => S(100, 100,
    P('M28 18H14q0 26 22 30M72 18h14q0 26-22 30', 'none', 6) + P('M26 10h48v26q-2 26-24 28q-22-2-24-28z', '#ffd23f') + shine(37, 26, 4, 12) + R(44, 62, 12, 16, 2, '#e9a81f') + R(30, 76, 40, 14, 5, '#8a5a3b') + star(50, 33, 12, '#fff', 3));
  const light = (on) => S(80, 150, R(8, 4, 64, 142, 24, '#3d3357', 5) + [['#ff5263', 32], ['#ffd23f', 75], ['#3ddc75', 118]].map(([c, y], i) => C_(40, y, 18, on === i ? c : '#5d527a') + (on === i ? shine(33, y - 7, 4, 7) : '')).join(''));
  const xmark = S(100, 100, L('M24 24l52 52M76 24L24 76', K, 26) + L('M24 24l52 52M76 24L24 76', '#2f9bff', 16));
  const omark = S(100, 100, `<circle cx="50" cy="50" r="31" fill="none" stroke="${K}" stroke-width="26"/><circle cx="50" cy="50" r="31" fill="none" stroke="#ff4d5e" stroke-width="16"/>`);
  const cardback = S(100, 100, R(4, 4, 92, 92, 20, '#7b5cff', 6) + R(14, 14, 72, 72, 13, 'none', 3) + star(50, 51, 22, '#ffd23f'));

  // ---------- أغلفة الألعاب ----------
  const COVER = {
    sumo: () => scene('#f2b45c', '#f6c174', '#d98f3c', `<ellipse cx="100" cy="94" rx="80" ry="34" fill="#fff1d0" ${o(5)}/>` + C_(72, 70, 30, '#2f9bff') + eyes(72, 62) + C_(130, 70, 30, '#ff4d5e') + eyes(130, 62, 1, 'o') + L('M101 34v14M88 40l6 10M114 40l-6 10', '#fff', 5)),
    soccer: () => scene('#4cc05f', '#5bca6d', '#35a049', R(60, 8, 80, 30, 6, '#eef4ff', 5) + C_(100, 80, 32, '#fff', 5) + star(100, 80, 13, K, 2) + eyes(100, 62, .6) + C_(36, 96, 22, '#2f9bff') + eyes(36, 90, .8) + C_(166, 96, 22, '#ff4d5e') + eyes(166, 90, .8)),
    tanks: () => scene('#e3bd7c', '#e9c78c', '#c79a55', [[52, '#2f9bff', 0], [148, '#ff4d5e', 1]].map(([x, col, m]) => `<g transform="translate(${x} 80) scale(${m ? -1 : 1} 1)">${R(-38, 8, 70, 22, 11, '#4a3f66', 4) + R(-30, -14, 52, 28, 10, col, 4) + R(14, -8, 34, 11, 5, '#fff', 4) + eyes(-6, -6, .65)}</g>`).join('') + star(100, 46, 17, '#ffd23f', 3.5)),
    race: () => scene('#5ecb6b', '#6dd47a', null, `<rect x="22" y="14" width="156" height="112" rx="56" fill="none" stroke="${K}" stroke-width="34"/><rect x="22" y="14" width="156" height="112" rx="56" fill="none" stroke="#6d6789" stroke-width="28"/><rect x="22" y="14" width="156" height="112" rx="56" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12"/>` + R(52, 2, 50, 28, 11, '#2f9bff', 4) + R(98, 110, 50, 28, 11, '#ff4d5e', 4) + eyes(100, 62, 1.1)),
    golf: () => scene('#56c465', '#65cd73', '#3da64d', `<ellipse cx="134" cy="102" rx="24" ry="9" fill="#1d3a22" ${o(3.5)}/>` + L('M134 102V28', K, 6) + P('M134 28l44 15l-44 15z', '#ffd23f') + C_(62, 90, 24, '#fff') + eyes(62, 84, .8) + L('M22 116h70', '#fff', 4)),
    penalty: () => scene('#46b95a', '#55c468', '#35a049', R(30, 14, 140, 66, 6, '#eef4ff', 6) + L('M50 14v66M70 14v66M90 14v66M110 14v66M130 14v66M150 14v66M30 36h140M30 58h140', '#c4cfe6', 2) + C_(78, 66, 23, '#ff4d5e') + eyes(78, 60, .8, 'o') + L('M54 58l-18-10M102 58l18-10', K, 8) + C_(132, 108, 18, '#fff') + star(132, 108, 7, K, 1.5)),
    tug: () => scene('#8fd8ff', '#a9e2ff', '#69c95a', L('M20 80q80 22 160 0', K, 14) + L('M20 80q80 22 160 0', '#d9a066', 8) + C_(46, 80, 28, '#2f9bff') + eyes(46, 72) + C_(154, 80, 28, '#ff4d5e') + eyes(154, 72) + P('M100 92v30l18-8z', '#ff5263', 3)),
    chess: () => scene('#7b5cff', '#8a6dff', '#5a3fd0', [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => `<rect x="${28 + c * 24}" y="${44 + r * 22}" width="24" height="22" fill="${(r + c) % 2 ? '#b8875c' : '#fff1d0'}"/>`).join('')).join('') + `<rect x="28" y="44" width="144" height="88" rx="6" fill="none" ${o(5)}/>` + P('M46 112l4-22l-14-34l18 15l12-27l12 27l18-15l-14 34l4 22z', '#2f9bff', 5) + eyes(66, 84, .7) + P('M126 112l4-30q-20-10-14-26q9-14 24-4q15-10 24 4q6 16-14 26l4 30z', '#ff4d5e', 5) + R(134, 22, 12, 30, 3, '#ff4d5e', 4) + R(125, 30, 30, 11, 3, '#ff4d5e', 4) + eyes(140, 68, .7)),
    basket: () => scene('#e8a15a', '#efae6a', '#c97f38', R(52, 8, 96, 56, 8, '#eef4ff', 5) + R(78, 24, 44, 30, 3, 'none', 4) + L('M76 64l10 30h28l10-30M90 64l6 30M110 64l-6 30', '#fff', 3) + R(70, 56, 60, 10, 5, '#ff5263', 4) + C_(150, 100, 28, '#ff8a2a', 5) + L('M122 100h56M150 72v56', K, 3) + eyes(150, 90, .9)),
    darts: () => scene('#6a4bd6', '#7758e0', null, C_(100, 70, 58, '#3a2d5c', 6) + C_(100, 70, 48, '#fff1d0') + C_(100, 70, 33, '#ff4d5e') + C_(100, 70, 19, '#fff1d0') + C_(100, 70, 7, '#ffd23f') + L('M104 66l44-42', K, 8) + P('M144 20l20-6l-6 20l-10 2z', '#2f9bff', 4) + C_(36, 108, 19, '#3ddc75') + eyes(36, 103, .7)),
    moles: () => scene('#69c95a', '#77d268', null, `<ellipse cx="100" cy="112" rx="56" ry="18" fill="#5a3b2a" ${o(5)}/>` + P('M68 112V66a32 34 0 0 1 64 0v46q-32 12-64 0z', '#b0764a', 5) + eyes(100, 60) + `<ellipse cx="100" cy="90" rx="19" ry="12" fill="#ffd9b8" ${o(3)}/>` + C_(38, 46, 20, '#453a66') + L('M40 26q4-14 18-10', K, 4) + C_(60, 16, 6, '#ffd23f', 3) + R(142, 26, 34, 24, 6, '#d9a066', 4, 'rotate(30 159 38)') + L('M152 48l-20 34', K, 9)),
    snake: () => scene('#7ccf5a', '#89d768', null, L('M24 110h56V70h50V40', K, 30) + L('M24 110h56V70h50V40', '#2f9bff', 22) + C_(130, 38, 22, '#2f9bff', 5) + eyes(130, 32) + C_(52, 40, 16, '#ff5263', 4) + L('M54 24q4-10 12-10', K, 4) + C_(168, 102, 13, '#ff5263', 4)),
    math: () => scene('#4f8ff7', '#629cfa', '#2f6bd1', R(30, 22, 140, 86, 12, '#2f7d62', 7) + `<g fill="#fff" font-family="system-ui,sans-serif" font-weight="900" font-size="30" text-anchor="middle"><text x="100" y="60">7 × 8</text><text x="100" y="96" fill="#ffd23f">= ?</text></g>` + C_(170, 106, 21, '#ff4d5e') + eyes(170, 101, .8)),
    hockey: () => scene('#35c8e8', '#4bd0ec', null, R(14, 16, 172, 108, 26, '#eafcff', 6) + L('M100 18v104', '#ff8fa3', 5) + `<circle cx="100" cy="70" r="24" fill="none" stroke="#7fd6ee" stroke-width="5"/>` + C_(50, 70, 24, '#2f9bff') + eyes(50, 64, .8) + C_(150, 70, 24, '#ff4d5e') + eyes(150, 64, .8) + C_(100, 70, 11, '#ffd23f')),
    pong: () => scene('#ffa23f', '#ffae55', '#ee8422', R(26, 30, 56, 66, 28, '#ff5263', 5, 'rotate(-25 54 63)') + R(44, 88, 18, 36, 6, '#d9a066', 4, 'rotate(-25 53 106)') + R(118, 30, 56, 66, 28, '#4f8ff7', 5, 'rotate(25 146 63)') + R(138, 88, 18, 36, 6, '#d9a066', 4, 'rotate(25 147 106)') + C_(100, 44, 18, '#fff') + eyes(100, 39, .7, 'o')),
    xo: () => scene('#ffd23f', '#ffda5c', '#f0b21d', R(40, 14, 120, 110, 14, '#fffdf5', 6) + L('M80 22v94M120 22v94M48 51h104M48 88h104', K, 4) + L('M52 26l18 18M70 26L52 44', '#2f9bff', 8) + L('M91 62l18 18M109 62l-18 18', '#2f9bff', 8) + `<circle cx="138" cy="106" r="11" fill="none" stroke="#ff4d5e" stroke-width="8"/><circle cx="138" cy="34" r="11" fill="none" stroke="#ff4d5e" stroke-width="8"/>`),
    four: () => scene('#6a5cff', '#786cff', '#4a3ed0', R(34, 22, 132, 102, 16, '#3f7df0', 6) + [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => C_(55 + c * 30, 44 + r * 29, 11.5, r === 2 - c + 0 || (r === 2 && c === 0) ? '#ffd23f' : (r === 2 && c < 3) ? '#ff5263' : '#2a2f6e', 3)).join('')).join('') + C_(178, 34, 17, '#ff5263') + eyes(178, 29, .7)),
    memory: () => scene('#b45cf0', '#bd6ef3', '#933fce', R(34, 28, 60, 84, 12, '#7b5cff', 5, 'rotate(-10 64 70)') + star(64, 70, 18, '#ffd23f', 3.5) + R(108, 28, 60, 84, 12, '#fffaf2', 5, 'rotate(10 138 70)') + `<g transform="rotate(10 138 70)">${C_(138, 68, 22, '#ff9a3d')}${eyes(138, 62, .8)}</g>`),
    boxes: () => scene('#2fd08f', '#45d79c', '#1faa72', R(36, 14, 128, 112, 14, '#fffdf5', 6) + `<rect x="54" y="32" width="46" height="38" fill="#2f9bff"/><rect x="100" y="70" width="46" height="38" fill="#ff4d5e"/>` + L('M54 32h46v38H54zM100 70h46v38h-46zM100 32h46', K, 6) + [54, 100, 146].map((x) => [32, 70, 108].map((y) => C_(x, y, 7, '#ffd23f', 3)).join('')).join(''))
  };

  window.Art = { fruit: FRUIT, icon: ICON, trophy, light, xmark, omark, cardback, cover: (id) => COVER[id]() };
})();
