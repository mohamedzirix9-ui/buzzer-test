/* الحلبات الخمس عشرة */
window.PartyTracks = (function () {
  'use strict';
  const TAU = Math.PI * 2;
  // كل حلبة منحنى مغلق: n يربّع الشكل، و k/a/p تضيف انبعاجات
  // كل حلبة منحنى مغلق: n يربّع الشكل و waves تضيف انبعاجات، أو pts نقاط حرة. boost دفعة، oil زيت، grip التماسك
  const TK = (ar, fr, en, th, o) => Object.assign({ name: [ar, fr, en], th, n: 2.5, waves: [], boost: [], oil: [], grip: 1, w: .115 }, o);
  const TRACKS = [
    TK('البيضوية', 'Ovale', 'Oval', 10, { n: 3.4, boost: [.3] }),
    TK('الشاطئ', 'Plage', 'Beach', 3, { waves: [[1, .2, 0]] }),
    TK('الساعة الرملية', 'Sablier', 'Hourglass', 1, { n: 2.6, waves: [[2, -.22, 0]] }),
    TK('المثلث الجليدي', 'Triangle gelé', 'Frozen triangle', 2, { n: 2, waves: [[3, .14, .5]], grip: .6 }),
    TK('شوارع المدينة', 'Centre-ville', 'Downtown', 4, { n: 6, oil: [.4, .72] }),
    TK('أدغال متعرجة', 'Jungle sinueuse', 'Jungle snake', 5, { n: 2.8, waves: [[5, .08, 0]], w: .1 }),
    TK('ماسة الليل', 'Diamant', 'Night diamond', 6, { n: 1.45, boost: [.12, .62] }),
    TK('نجمة البركان', 'Étoile de lave', 'Lava star', 7, { n: 2.2, waves: [[4, .14, 0]], w: .1 }),
    TK('بيضة الحلوى', 'Œuf sucré', 'Candy egg', 8, { n: 2.3, waves: [[1, .14, 1.571], [3, .05, 0]], boost: [.5] }),
    TK('المجرة', 'Galaxie', 'Galaxy', 9, { n: 2.6, waves: [[2, .12, 1.2], [3, .1, 0]], boost: [.2, .7], grip: .8, w: .1 }),
    TK('زاوية القاعة', 'Le coude', 'Elbow', 12, { pts: [[0, 0], [.5, 0], [.55, .45], [1, .52], [1, 1], [0, 1]], w: .1 }),
    TK('حدوة الحصان', 'Fer à cheval', 'Horseshoe', 13, { pts: [[0, 0], [.28, 0], [.34, .34], [.5, .44], [.66, .34], [.72, 0], [1, 0], [1, .6], [.82, .93], [.5, 1], [.18, .93], [0, .6]], w: .085 }),
    TK('القلب المظلم', 'Cœur hanté', 'Haunted heart', 11, { pts: [[.5, .2], [.72, 0], [.97, .08], [1, .34], [.78, .68], [.5, 1], [.22, .68], [0, .34], [.03, .08], [.28, 0]], w: .1, oil: [.45] }),
    TK('مضمار المصنع', 'L’usine', 'Factory', 14, { pts: [[0, 0], [1, 0], [1, .28], [.7, .4], [.7, .6], [1, .72], [1, 1], [0, 1], [0, .72], [.3, .6], [.3, .4], [0, .28]], w: .08, boost: [.05, .55] }),
    TK('المرج الكبير', 'Grand prix', 'Grand prix', 0, { pts: [[0, .08], [.3, 0], [.45, .2], [.7, 0], [1, .12], [.82, .4], [1, .66], [.92, 1], [.55, .84], [.2, 1], [0, .76], [.16, .48]], w: .085, oil: [.3], boost: [.75] })
  ];
  // نقاط الحلبة داخل المستطيل، مع المماس والانحناء
  function buildTrack(T, W, Hh, road) {
    const N = 480, pts = [];
    const sup = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / T.n);
    for (let k = 0; k < N; k++) {
      if (T.pts) {   // منحنى ناعم يمر بالنقاط
        const P = T.pts, M = P.length, u = k / N * M, a = Math.floor(u), t = u - a, q = (d) => P[(a + d + M) % M];
        const cr = (j) => .5 * (2 * q(0)[j] + (q(1)[j] - q(-1)[j]) * t + (2 * q(-1)[j] - 5 * q(0)[j] + 4 * q(1)[j] - q(2)[j]) * t * t + (3 * q(0)[j] - q(-1)[j] - 3 * q(1)[j] + q(2)[j]) * t * t * t);
        pts.push({ x: cr(0), y: cr(1) });
      } else {
        const t = -k / N * TAU, rr = 1 + T.waves.reduce((s, [m, a, p]) => s + a * Math.cos(m * t + p), 0);
        pts.push({ x: sup(Math.cos(t)) * rr, y: sup(Math.sin(t)) * rr });
      }
    }
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = road + 14;
    pts.forEach((p) => { p.x = pad + (p.x - x0) / (x1 - x0) * (W - 2 * pad); p.y = pad + (p.y - y0) / (y1 - y0) * (Hh - 2 * pad); });
    let len = 0;
    pts.forEach((p, k) => { const q = pts[(k + 1) % N]; p.s = len; p.seg = Math.hypot(q.x - p.x, q.y - p.y); len += p.seg; p.ang = Math.atan2(q.y - p.y, q.x - p.x); });
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    pts.forEach((p, k) => { const a = pts[(k + N - 8) % N], b = pts[(k + 8) % N]; let arc = b.s - a.s; if (arc < 0) arc += len; p.curve = Math.abs(wrap(b.ang - a.ang)) / (arc || 1); });
    const sorted = pts.map((p) => p.curve).sort((a, b) => a - b), limit = Math.max(sorted[Math.floor(N * .62)], .0045);
    pts.forEach((p) => { p.turn = p.curve > limit; });
    // الموضع على المسار: المسافة على الوسط (مشتركة بين السيارتين) والإزاحة الجانبية
    const at = (d, off) => {
      d = ((d % len) + len) % len;
      let lo = 0, hi = N - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pts[mid].s <= d) lo = mid; else hi = mid - 1; }
      const p = pts[lo], q = pts[(lo + 1) % N], t = p.seg ? (d - p.s) / p.seg : 0, ang = p.ang + wrap(q.ang - p.ang) * t;
      return { x: p.x + (q.x - p.x) * t - Math.sin(ang) * off, y: p.y + (q.y - p.y) * t + Math.cos(ang) * off, ang, turn: p.turn };
    };
    return { pts, len, at };
  }
  return { TRACKS, buildTrack };
})();
