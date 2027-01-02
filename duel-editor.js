// محرر الخرائط: شبكة 16×9، تُحفظ على هذا الهاتف
(() => {
  const D = window.DuelData, { M, rr, poly, disc } = D, KEY = 'duel_map', C = window.Common;
  const L = { ar: 0, fr: 1, en: 2 }[(C && C.lang) || 'ar'] || 0, tr = (a) => a[L];
  const TOOLS = [['#', ['أرض', 'Sol', 'Ground']], ['b', ['أرض تنكسر', 'Fragile', 'Breakable']], ['w', ['ماء', 'Eau', 'Water']], ['l', ['حمم', 'Lave', 'Lava']], ['s', ['أشواك', 'Pics', 'Spikes']], ['o', ['منشار', 'Scie', 'Saw']], ['.', ['ممحاة', 'Gomme', 'Eraser']]];
  const blank = () => { const g = Array.from({ length: 144 }, () => '.'); for (let x = 1; x < 15; x++) if (x < 6 || x > 9) g[7 * 16 + x] = '#'; for (let x = 6; x < 10; x++) { g[5 * 16 + x] = '#'; g[8 * 16 + x] = 'l'; } return g.join(''); };
  const read = () => { try { const v = localStorage.getItem(KEY); return v && v.length === 144 ? v : ''; } catch (e) { return ''; } };
  function sky(c) { const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#20306a'); g.addColorStop(1, '#8a6ad0'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); for (let i = 0; i < 60; i++) disc(c, (i * 137) % 960, (i * 71) % 300, 1.5, '#fff', 0); }
  function build(str) {
    const plats = [], pools = [], spikes = [], saws = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) {
      const t = str[y * 16 + x], px = x * 60, py = y * 60;
      if (t === '#' || t === 'b') { const kind = t === 'b' ? 'break' : undefined, prev = plats[plats.length - 1]; if (prev && !kind && !prev[3] && prev[1] === py && prev[0] + prev[2] === px) prev[2] += 60; else plats.push([px, py, 60, kind]); }
      else if (t === 'w' || t === 'l') pools.push([px, py, 60, 60, t === 'w' ? 'water' : 'lava']);
      else if (t === 's') spikes.push([px, py + 30, 60]);
      else if (t === 'o') saws.push([px + 30, py + 30, 0]);
    }
    return plats.length ? { n: ['حلبتي', 'Ma carte', 'My map'], top: '#ffd23f', body: '#453a66', plats, pools, spikes, saws, bg: sky, custom: true } : null;
  }
  function register(str) {
    const m = build(str); if (!m) return false;
    const i = M.findIndex((x) => x.custom); if (i < 0) M.push(m); else M[i] = m;
    return true;
  }
  if (read()) register(read());

  function open(done) {
    let grid = (read() || blank()).split(''), tool = '#', down = false;
    const v = document.createElement('div'); v.id = 'editor';
    const title = document.createElement('h2'); title.textContent = tr(['اصنع حلبتك: اختر أداة ثم ارسم', 'Dessinez votre carte', 'Draw your map']);
    const bar = document.createElement('div'); bar.className = 'tools';
    const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540;
    const c = cv.getContext('2d');
    const draw = () => {
      sky(c);
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; for (let x = 0; x <= 960; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke(); } for (let y = 0; y <= 540; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }
      grid.forEach((t, i) => {
        const x = (i % 16) * 60, y = Math.floor(i / 16) * 60;
        if (t === '#' || t === 'b') { rr(c, x + 1, y, 58, t === 'b' ? 18 : 30, 5, t === 'b' ? '#c98a4a' : '#453a66', 3); rr(c, x + 1, y, 58, 9, 4, '#ffd23f', 2); }
        else if (t === 'w' || t === 'l') { c.fillStyle = t === 'w' ? '#1f7fb5' : '#ff6a1a'; c.fillRect(x, y + 12, 60, 48); }
        else if (t === 's') for (let k = 0; k < 3; k++) poly(c, [[x + k * 20, y + 60], [x + k * 20 + 10, y + 24], [x + k * 20 + 20, y + 60]], '#d9dee8', 2);
        else if (t === 'o') { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; disc(c, x + 30 + Math.cos(a) * 22, y + 30 + Math.sin(a) * 22, 6, '#d9dee8', 2); } disc(c, x + 30, y + 30, 20, '#aab3c9'); }
      });
    };
    TOOLS.forEach(([id, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = tr(n); b.className = id === tool ? 'on' : ''; b.addEventListener('click', () => { tool = id; bar.querySelectorAll('button').forEach((q) => q.classList.toggle('on', q === b)); }); bar.append(b); });
    const paint = (e) => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 16), y = Math.floor((e.clientY - r.top) / r.height * 9); if (x >= 0 && x < 16 && y >= 0 && y < 9) { grid[y * 16 + x] = tool; draw(); } };
    cv.addEventListener('pointerdown', (e) => { down = true; cv.setPointerCapture(e.pointerId); paint(e); });
    cv.addEventListener('pointermove', (e) => { if (down) paint(e); });
    cv.addEventListener('pointerup', () => { down = false; }); cv.addEventListener('pointercancel', () => { down = false; });
    const row = document.createElement('div'); row.className = 'tools';
    const button = (text, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', fn); row.append(b); };
    const msg = document.createElement('p');
    button(tr(['حفظ واللعب عليها', 'Enregistrer', 'Save']), 'go', () => { const s = grid.join(''); if (!register(s)) { msg.textContent = tr(['ارسم أرضاً أولاً', 'Dessinez un sol', 'Draw some ground first']); return; } try { localStorage.setItem(KEY, s); } catch (e) {} v.remove(); done(); });
    button(tr(['من جديد', 'Réinitialiser', 'Reset']), '', () => { grid = blank().split(''); draw(); });
    button(tr(['إغلاق', 'Fermer', 'Close']), '', () => v.remove());
    v.append(title, bar, cv, row, msg); document.body.append(v); draw();
  }
  window.DuelEditor = { open, build };
})();
