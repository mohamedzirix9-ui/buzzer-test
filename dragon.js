/* طور «مغارة التنين»: رسم المغارة والتنين والأصوات على شاشة الجمهور، وواجهة هاتف الفريق */
(function () {
'use strict';
const W = 1280, H = 720;
let g = null;
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
const D = {
  ar: { name: '🐉 مغارة التنين', title: 'مغارة التنين', sub: 'اجمعوا الذهب واخرجوا قبل أن يستيقظ', q: 'تواصلون أم تهربون؟', trip: 'الرحلة', of: 'من', depth: 'العمق', gold: 'الغنيمة', noise: 'الضجيج', inside: 'داخل المغارة', outside: '☀ خارج المغارة', answer: 'الجواب', woke: 'استيقظ التنين!', safeAll: 'من هرب في الوقت المناسب نجا', allOut: 'خرج الجميع من المغارة', treasure: 'خزينة الكنوز', paused: '⏸ متوقف مؤقتاً', knock: 'طَرَق!', idle: 'دخل المغارة', think: 'يفكر…', locked: 'اختار 🔒', answered: 'أجاب ✓', go: 'يواصل! ⛏', flee: 'يهرب!', safe: 'في أمان ✓', win: 'صحيح ✓', wrong: 'خطأ: ضجيج', burn: 'احترق كيسه', wait: 'ينتظر',
    goBtn: '⛏️ أواصل إلى الأعماق', fleeBtn: '🏃 أهرب بالكيس', bag: 'الكيس', bank: 'الخزينة', next: 'الغنيمة التالية', chose: 'تم اختيارك، انتظر الباقين', outMsg: 'ذهبك في أمان. تفرّج على أصحابك…', back: 'تعود في الرحلة التالية', warn: 'الخطأ يوقظ التنين', sent: 'وصل جوابك', burned: '🔥 استيقظ التنين واحترق كيسك', survived: 'نجوت من التنين 😎', right: 'أصبت', bad: 'أخطأت فارتفع الضجيج', rank: 'ترتيبك', tap: 'انظر إلى الشاشة', see: 'السؤال على الشاشة', left: 'غادرت الصفحة', watch: 'أنت خارج هذه الرحلة' },
  fr: { name: '🐉 La grotte du dragon', title: 'La grotte du dragon', sub: 'Ramassez l’or et sortez avant son réveil', q: 'Continuer ou fuir ?', trip: 'Expédition', of: 'sur', depth: 'Niveau', gold: 'Butin', noise: 'Bruit', inside: 'Dans la grotte', outside: '☀ Dehors', answer: 'Réponse', woke: 'Le dragon se réveille !', safeAll: 'Ceux qui ont fui à temps sont saufs', allOut: 'Tout le monde est sorti', treasure: 'La salle des trésors', paused: '⏸ En pause', knock: 'CLANG !', idle: 'Entre', think: 'Réfléchit…', locked: 'A choisi 🔒', answered: 'A répondu ✓', go: 'Continue ⛏', flee: 'Fuit !', safe: 'Saufs ✓', win: 'Juste ✓', wrong: 'Faux : bruit', burn: 'Sac brûlé', wait: 'Attend',
    goBtn: '⛏️ Je continue', fleeBtn: '🏃 Je fuis avec mon sac', bag: 'Sac', bank: 'Coffre', next: 'Prochain butin', chose: 'Choix validé, attendez les autres', outMsg: 'Votre or est à l’abri. Observez les autres…', back: 'Retour à la prochaine expédition', warn: 'Une erreur réveille le dragon', sent: 'Réponse reçue', burned: '🔥 Le dragon a brûlé votre sac', survived: 'Vous avez échappé au dragon 😎', right: 'Juste', bad: 'Faux : le bruit monte', rank: 'Votre rang', tap: 'Regardez l’écran', see: 'Question sur l’écran', left: 'Page quittée', watch: 'Hors de cette expédition' },
  en: { name: '🐉 Dragon’s cave', title: 'Dragon’s cave', sub: 'Grab the gold and get out before it wakes', q: 'Go deeper or run?', trip: 'Trip', of: 'of', depth: 'Depth', gold: 'Loot', noise: 'Noise', inside: 'In the cave', outside: '☀ Outside', answer: 'Answer', woke: 'The dragon is awake!', safeAll: 'Those who ran in time are safe', allOut: 'Everyone got out', treasure: 'Treasure hall', paused: '⏸ Paused', knock: 'CLANG!', idle: 'Entered', think: 'Thinking…', locked: 'Chose 🔒', answered: 'Answered ✓', go: 'Going on ⛏', flee: 'Running!', safe: 'Safe ✓', win: 'Correct ✓', wrong: 'Wrong: noise', burn: 'Bag burned', wait: 'Waiting',
    goBtn: '⛏️ Go deeper', fleeBtn: '🏃 Run with the bag', bag: 'Bag', bank: 'Vault', next: 'Next loot', chose: 'Choice locked, wait for the others', outMsg: 'Your gold is safe. Watch the others…', back: 'You return next trip', warn: 'A wrong answer wakes the dragon', sent: 'Answer received', burned: '🔥 The dragon burned your bag', survived: 'You escaped the dragon 😎', right: 'Correct', bad: 'Wrong: noise is up', rank: 'Your rank', tap: 'Watch the screen', see: 'Question on screen', left: 'You left the page', watch: 'Out for this trip' }
};
const T = (k) => (D[C.lang] || D.ar)[k];
const vals = (o) => Object.values(o || {});
const clamp=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},back=x=>{x=clamp(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
// ---------- ألوان المغارة حسب مظهر الموقع ----------
// rh صخر المغارة (تدرج/تشبع/إضاءة)، dh جلد التنين، fh لون النار، ثم ألوان اللوحات والنصوص
const PAL = {
  sunset: { rh: 14, rs: 1.05, rl: 1.1, dh: 6, ds: 1, dl: 1, fh: 28, ac: '#ffc65a', card: '#fbe9cc', ink: '#2a1220', fr: '#c2502f' },
  oasis: { rh: 165, rs: .8, rl: 1, dh: 150, ds: .85, dl: 1, fh: 28, ac: '#ffd36b', card: '#e6f7ee', ink: '#06251f', fr: '#1f9d74' },
  kasbah: { rh: 24, rs: 1.15, rl: 1.15, dh: 16, ds: .95, dl: 1, fh: 32, ac: '#ffc47a', card: '#fbe6cb', ink: '#2b1208', fr: '#b85a22' },
  snow: { rh: 212, rs: .9, rl: 1.35, dh: 205, ds: .7, dl: 1.25, fh: 195, ac: '#9fe8ff', card: '#eef7ff', ink: '#0b1838', fr: '#4f8fd0' },
  forest: { rh: 115, rs: .7, rl: .95, dh: 88, ds: .8, dl: .95, fh: 40, ac: '#d8f06a', card: '#eef7df', ink: '#0c2113', fr: '#4f8a3a' },
  white: { rh: 215, rs: .55, rl: 1.2, dh: 225, ds: .75, dl: 1.05, fh: 28, ac: '#7fd8ff', card: '#f4f9ff', ink: '#07203c', fr: '#2f7fc4' },
  blue: { rh: 225, rs: 1.1, rl: 1.05, dh: 218, ds: .85, dl: 1.05, fh: 200, ac: '#7ff7ff', card: '#e8f1ff', ink: '#071738', fr: '#2f62c4' },
  mist: { rh: 180, rs: .4, rl: 1.2, dh: 176, ds: .5, dl: 1.05, fh: 170, ac: '#9ff5ea', card: '#eaf6f5', ink: '#102528', fr: '#4a8f8c' },
  light: { rh: 215, rs: .95, rl: .95, dh: 355, ds: .9, dl: 1.05, fh: 42, ac: '#ffd65a', card: '#f6f1e2', ink: '#0a1d33', fr: '#c8473c' },
  balloon: { rh: 262, rs: .8, rl: 1.05, dh: 330, ds: .75, dl: 1.05, fh: 22, ac: '#ffb3c9', card: '#fbeef4', ink: '#251a3d', fr: '#b85a92' },
  studio: { pro: 1, rh: 222, rs: 1, rl: .95, dh: 224, ds: .7, dl: 1.05, fh: 40, ac: '#e9bd66', card: '#f3f5fb', ink: '#0d1830', fr: '#c4943c' },
  graphite: { pro: 1, rh: 218, rs: .14, rl: 1.05, dh: 200, ds: .16, dl: 1, fh: 172, ac: '#52d6c3', card: '#eef1f4', ink: '#181b21', fr: '#2a9d94' },
  paper: { pro: 1, rh: 220, rs: .28, rl: 1.6, dh: 226, ds: .8, dl: 1.1, fh: 30, ac: '#ffd27a', card: '#ffffff', ink: '#14213d', fr: '#2a52d6' },
  emerald: { pro: 1, rh: 160, rs: .75, rl: 1, dh: 158, ds: .8, dl: .95, fh: 44, ac: '#d9bd78', card: '#fdfaf0', ink: '#0f3a30', fr: '#a88437' },
  bordeaux: { pro: 1, rh: 345, rs: .8, rl: .95, dh: 344, ds: .85, dl: 1, fh: 34, ac: '#f0c9a0', card: '#fbf1ec', ink: '#37101c', fr: '#8d1f3d' },
  midnight: { pro: 1, rh: 245, rs: 1, rl: 0.95, dh: 245, ds: 0.75, dl: 1.05, fh: 265, ac: '#b3b0ff', card: '#f2f2ff', ink: '#111133', fr: '#5650c8' },
  royal: { pro: 1, rh: 275, rs: 0.85, rl: 0.95, dh: 275, ds: 0.7, dl: 1, fh: 44, ac: '#e6c374', card: '#fbf5ff', ink: '#2a1442', fr: '#a87f2c' },
  ocean: { pro: 1, rh: 190, rs: 0.9, rl: 1, dh: 188, ds: 0.75, dl: 1, fh: 178, ac: '#5fdde8', card: '#eefdfe', ink: '#06343f', fr: '#1f8fa3' },
  cedar: { pro: 1, rh: 22, rs: 0.9, rl: 1, dh: 18, ds: 0.7, dl: 0.95, fh: 32, ac: '#eaa663', card: '#fbf0e6', ink: '#3a2418', fr: '#b0662a' },
  carbon: { pro: 1, rh: 40, rs: 0.08, rl: 1, dh: 40, ds: 0.12, dl: 0.85, fh: 42, ac: '#f6c21c', card: '#f5f5f2', ink: '#1b1c1f', fr: '#c99400' },
  sand: { pro: 1, rh: 36, rs: 0.7, rl: 1.3, dh: 32, ds: 0.65, dl: 1.05, fh: 34, ac: '#e8b86a', card: '#fffaf0', ink: '#4a3718', fr: '#9a6a1f' },
  sky: { pro: 1, rh: 205, rs: 0.55, rl: 1.45, dh: 204, ds: 0.75, dl: 1.15, fh: 30, ac: '#ffd27a', card: '#f4fbff', ink: '#0c3552', fr: '#0b7ec2' },
  slate: { pro: 1, rh: 215, rs: 0.12, rl: 1.35, dh: 18, ds: 0.8, dl: 1, fh: 28, ac: '#ffa766', card: '#ffffff', ink: '#1d232c', fr: '#d9560b' },
  lavender: { pro: 1, rh: 262, rs: 0.6, rl: 1.3, dh: 260, ds: 0.7, dl: 1.1, fh: 300, ac: '#d6c4ff', card: '#faf8ff', ink: '#36236b', fr: '#6a46c9' },
  olive: { pro: 1, rh: 75, rs: 0.6, rl: 1.15, dh: 70, ds: 0.65, dl: 1, fh: 40, ac: '#d6ee6a', card: '#fbfdec', ink: '#333f10', fr: '#5f7a12' }
};
let pal = PAL.sunset, palId = 'sunset', MODE = 'hud';
const usePal = (id) => { if (!PAL[id]) id = 'sunset'; if (id !== palId) { palId = id; pal = PAL[id]; tones.clear(); bg = null; } };
const tones = new Map();
function hsl(r, g2, b) { r /= 255; g2 /= 255; b /= 255; const M = Math.max(r, g2, b), m = Math.min(r, g2, b), d = M - m, l = (M + m) / 2; let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = M === r ? ((g2 - b) / d + 6) % 6 : M === g2 ? (b - r) / d + 2 : (r - g2) / d + 4; h *= 60; } return [h, s, l]; }
const HUD = () => ({ '#fbe9cc': pal.card, '#fbe9ccf2': pal.card + 'f2', '#fbe9ccf5': pal.card + 'f5', '#ffd54a': pal.ac, '#2a1220': pal.ink, '#c2502f': pal.fr });
// mode: hud للوحات (استبدال مباشر)، drg للتنين، rock للمغارة، fire للنار
function tone(col, mode) {
  if (typeof col !== 'string') return col;
  const key = mode + col; let out = tones.get(key); if (out !== undefined) return out;
  out = col;
  if (mode === 'hud') out = HUD()[col] || col;
  else {
    let c = null, a = 1, m;
    if ((m = /^#([0-9a-f]{3,8})$/i.exec(col))) { let x = m[1]; if (x.length < 6) x = x.split('').map((v) => v + v).join(''); c = [0, 2, 4].map((i) => parseInt(x.substr(i, 2), 16)); if (x.length === 8) a = parseInt(x.substr(6), 16) / 255; }
    else if ((m = /^rgba?\(([^)]+)\)$/.exec(col))) { const v = m[1].split(',').map(Number); c = v.slice(0, 3); if (v.length > 3) a = v[3]; }
    if (c) {
      let [h, s2, l] = hsl(c[0], c[1], c[2]); const rel = h > 180 ? h - 360 : h; let hit = true;
      if (mode === 'rock') { if (rel > -60 && rel < 40) { h = pal.rh + (rel - 0) * .3; s2 *= pal.rs; l *= pal.rl; } else hit = false; }
      else if (mode === 'drg') { if (rel > -35 && rel < 34 && s2 > .3) { h = pal.dh + (rel - 6) * .7; s2 *= pal.ds; l *= pal.dl; } else hit = false; }
      else if (mode === 'fire') { if (rel > -5 && rel < 70 && s2 > .4) h = pal.fh + (rel - 28) * .8; else hit = false; }
      if (hit) out = 'hsla(' + ((h % 360 + 360) % 360).toFixed(0) + ',' + (Math.min(1, s2) * 100).toFixed(0) + '%,' + (Math.min(.96, l) * 100).toFixed(0) + '%,' + a + ')';
    }
  }
  tones.set(key, out); return out;
}
const inMode = (mode, fn) => { const old = MODE; MODE = mode; try { return fn(); } finally { MODE = old; } };
const rnd=i=>{const x=Math.sin(i*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const pulse=(t,a,b,f=.25)=>Math.min(seg(t,a,a+f),1-seg(t,b-f,b));
function circ(x,y,r,c){g.fillStyle=tone(c,MODE);g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()}
function oval(x,y,a,b,c,rot=0){g.fillStyle=tone(c,MODE);g.beginPath();g.ellipse(x,y,a,b,rot,0,7);g.fill()}
function glow(x,y,r,c,a=1){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,tone(c,MODE==='hud'?'hud':'fire'));q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function rr(x,y,w,h,r,fill,stroke,lw=3){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=tone(fill,MODE);g.fill()}if(stroke){g.strokeStyle=tone(stroke,MODE);g.lineWidth=lw;g.stroke()}}
function text(s,x,y,size,col='#fbe9cc',o={}){g.save();g.font=`900 ${size}px "DejaVu Sans",sans-serif`;g.direction=C.lang==='ar'?'rtl':'ltr';g.textAlign=o.a||'center';g.textBaseline='middle';if(o.sh!==0){g.shadowColor='#000c';g.shadowBlur=8}g.fillStyle=tone(col,'hud');g.fillText(s,x,y,o.max);g.restore()}
function poly(pts,fill){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=tone(fill,MODE);g.fill()}

// ---------- المغارة (طبقات صخرية ثابتة) ----------
let bg=null;
function buildBg(){bg=document.createElement('canvas');bg.width=W;bg.height=H;const c=bg.getContext('2d');
 const P=(pts,f)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=tone(f,'rock');c.fill()};
 let q=c.createRadialGradient(520,330,30,600,360,800);[[0,'#5b2b2c'],[.4,'#321a26'],[1,'#0c0710']].forEach(([o,v])=>q.addColorStop(o,tone(v,'rock')));c.fillStyle=q;c.fillRect(0,0,W,H);
 // حلقات صخرية تعطي العمق: كل طبقة أقرب وأغمق
 [[250,170,'#3a1f2a','#4d2a33'],[360,250,'#2a1622','#3d2029'],[500,330,'#1c0f19','#2e1821'],[640,400,'#0f0910','#221219']].forEach(([rx,ry,col,hi],L)=>{
  const pts=[];for(let i=0;i<=46;i++){const a=i/46*6.283,j=1+(rnd(i+L*60)-.5)*.3+(i%2?.06:-.05);pts.push([560+Math.cos(a)*rx*1.25*j,330+Math.sin(a)*ry*1.05*j])}
  c.beginPath();c.rect(0,0,W,H);pts.slice().reverse().forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=tone(col,'rock');c.globalAlpha=L<3?.85:1;c.fill('evenodd');c.globalAlpha=1;
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];P([a,b,[(a[0]+b[0])/2+(rnd(i+L)-.5)*60,(a[1]+b[1])/2+(a[1]<330?-40:40)*rnd(i*3+L)]],hi)}});
 // هوابط وصواعد
 const spike=(x,y,w,h,f,f2)=>{P([[x-w,y],[x,y+h],[x+w,y]],f);P([[x-w*.15,y],[x,y+h],[x+w,y]],f2)};
 for(let i=0;i<30;i++){const x=rnd(i+9)*W,h=40+rnd(i+5)*110*(i%3?1:.5);spike(x,-4,12+rnd(i)*26,h,'#2b1822','#180d14')}
 // الأرض
 const fl=[[0,720]];for(let x=0;x<=W;x+=40)fl.push([x,520+Math.sin(x/130)*14+rnd(x)*14]);fl.push([W,720]);
 q=c.createLinearGradient(0,500,0,720);q.addColorStop(0,tone('#4a2a2c','rock'));q.addColorStop(1,tone('#140b10','rock'));P(fl,q);
 for(let i=0;i<160;i++){const x=rnd(i+70)*W,y=540+rnd(i+71)*170,s=3+rnd(i+72)*12;P([[x-s,y],[x-s*.3,y-s*.6],[x+s*.8,y-s*.3],[x+s,y+s*.2]],i%2?'#2b171d':'#5a3536')}
 for(let i=0;i<14;i++){const x=rnd(i+200)*W;spike(x,545+rnd(i)*25,10+rnd(i+1)*18,-(20+rnd(i+2)*55),'#3b222a','#21121a')}
 // بلورات وعظام
 [[60,470,'#38d6c9'],[860,200,'#8b6bff'],[120,250,'#38d6c9']].forEach(([x,y,col])=>{c.shadowColor=col;c.shadowBlur=24;for(let k=-2;k<=2;k++)P([[x+k*13-7,y],[x+k*19,y-45+Math.abs(k)*11],[x+k*13+7,y]],col);c.shadowBlur=0});
 c.strokeStyle='#d8cbb4';c.lineWidth=5;c.lineCap='round';[[600,690],[655,704],[420,700]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-22,y);c.lineTo(x+22,y-8);c.stroke()});
 c.fillStyle='#d8cbb4';c.beginPath();c.arc(575,688,14,0,7);c.fill();c.fillStyle='#21121a';[570,581].forEach(x=>{c.beginPath();c.arc(x,686,3.5,0,7);c.fill()});
}
function exitArch(){ // مخرج المغارة على اليمين
 g.save();g.beginPath();g.moveTo(1062,545);g.bezierCurveTo(1050,330,1090,190,1180,180);g.bezierCurveTo(1260,185,1290,330,1285,545);g.closePath();g.clip();
 const q=g.createLinearGradient(0,180,0,545);q.addColorStop(0,'#8fd3ff');q.addColorStop(.65,'#ffe7b0');q.addColorStop(.66,'#6fae4a');q.addColorStop(1,'#2f6b35');g.fillStyle=q;g.fillRect(1040,170,260,380);circ(1205,265,30,'#fff6c8');
 poly([[1060,425],[1130,330],[1180,400],[1230,340],[1290,420],[1290,430],[1060,430]],'#7d8fb5');g.restore();
 g.strokeStyle='#120a10';g.lineWidth=26;g.beginPath();g.moveTo(1062,545);g.bezierCurveTo(1050,330,1090,190,1180,180);g.bezierCurveTo(1260,185,1290,330,1285,545);g.stroke();
 glow(1160,400,260,'rgba(255,220,140,.35)');
}
function torch(x,y,t,i){inMode('fire',()=>drawTorch(x,y,t,i))}
function drawTorch(x,y,t,i){g.fillStyle='#4a2c18';g.fillRect(x-5,y,10,46);const f=Math.sin(t*13+i)*4+Math.sin(t*23+i*2)*3;glow(x,y-10,120+f*3,'rgba(255,130,40,.4)');
 [['#ff4d1a',17,42],['#ffa51f',11,30],['#fff0a0',6,16]].forEach(([c,w,h])=>{g.fillStyle=tone(c,'fire');g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w,y-h*.6,x+f*w/17,y-h-f);g.quadraticCurveTo(x+w,y-h*.6,x+w,y);g.quadraticCurveTo(x,y+9,x-w,y);g.fill()});
 for(let k=0;k<5;k++){const q=(t*.8+k/5+i)%1;circ(x+Math.sin(q*9+k)*12,y-20-q*90,2*(1-q),'#ffd27a')}}
function coin(x,y,r,spin=0){oval(x,y,r*Math.max(.25,Math.abs(Math.cos(spin))),r,'#a86b00');oval(x,y-1.5,r*.82*Math.max(.25,Math.abs(Math.cos(spin))),r*.8,'#ffd54b')}
function hoard(t){for(let i=0;i<330;i++){const x=260+(rnd(i)-.5)*560*(1-rnd(i+1)*.3),h=Math.max(0,70*(1-((x-260)/290)**2)),y=580-rnd(i+2)*h;coin(x,y,7+rnd(i+3)*4,rnd(i+4)*1.2)}
 for(let i=0;i<12;i++){const x=40+rnd(i+500)*440,y=520+rnd(i+501)*50,a=Math.max(0,Math.sin(t*3+i*2));g.globalAlpha=a;glow(x,y,18,'#fff');g.globalAlpha=1}}
// ---------- التنين ----------
const path=(d,f,s,w)=>{const p=new Path2D(d);if(f){g.fillStyle=tone(f,MODE);g.fill(p)}if(s){g.strokeStyle=tone(s,MODE);g.lineWidth=w||3;g.lineJoin='round';g.stroke(p)}};
function wing(x,y,open,flip,flap,dark){g.save();g.translate(x,y);g.scale(flip,1);g.rotate(lerp(.55,-.18,open)+flap);const s=lerp(.55,1.18,open);g.scale(s,s);
 const tips=[[-250,-170],[-300,-60],[-265,40],[-170,100]];const el=[-90,-150];
 let d=`M0 0 L${el} L${tips[0]}`;for(let i=1;i<tips.length;i++){const a=tips[i-1],b=tips[i];d+=` Q${(a[0]+b[0])/2+75} ${(a[1]+b[1])/2+5} ${b}`}d+=' Q-60 60 30 60 Z';
 path(d,dark?'#2a060c':'#4a0c14','#7d1a20',3);tips.forEach(p=>path(`M${el} Q${(el[0]+p[0])/2} ${(el[1]+p[1])/2-18} ${p}`,null,'#1d0509',9));path(`M0 0 L${el}`,null,'#1d0509',20);path(`M${el[0]} ${el[1]} l-4 -42 l22 34z`,'#e8d5b0');g.restore()}
function bez(p,u){const v=1-u;return [0,1].map(i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i])}
function head(hx,hy,rot,jaw,eye,t,rage){g.save();g.translate(hx,hy);g.rotate(rot);g.scale(1.12,1.12);
 // قرون
 path('M-20 -48C-70 -90 -130 -92 -178 -66C-132 -68 -92 -56 -58 -22Z','#cdb892','#4a3524',3);path('M12 -58C-12 -112 -60 -140 -118 -140C-76 -124 -48 -96 -30 -46Z','#efe0bd','#4a3524',3);
 path('M-50 -5l-58 6 44 16 -40 28 66 -12z','#5c0d14','#1d0509',3);
 // الفك السفلي
 g.save();g.translate(-18,22);g.rotate(jaw*.62);
 path('M-25 -4C30 10 90 8 150 4C146 26 120 38 76 42C30 46 -8 38 -28 18Z','#3b070d','#e2562b',3);
 for(let i=0;i<8;i++){const x=28+i*16;path(`M${x} 6l6 ${-18-(i%3)*6-(i==7?8:0)} 7 18z`,'#fff1d2')}
 if(jaw>.15)path('M0 12q50 -16 100 -2q18 4 30 -8q-6 24 -40 24q-50 6 -90 -14z','#a0182a');g.restore();
 // داخل الفم
 if(jaw>.1){path(`M-20 18L150 16L${130-jaw*10} ${24+jaw*78}L-18 30Z`,'rgba(60,0,8,.85)');if(rage>.5)glow(30,30+jaw*20,70*jaw,'#ff7a1a')}
 // الرأس العلوي
 path('M-60 -30C-40 -62 10 -72 46 -52C66 -40 92 -36 118 -34C140 -34 164 -22 166 -2C168 10 160 18 148 20C110 18 60 16 20 24C-20 34 -56 22 -66 4Z','#570b12','#e2562b',3);
 for(let i=0;i<9;i++){const x=22+i*15;path(`M${x} ${18-(i>6?1:0)}l6 ${16+(i%3===0?16:2)} 8 -17z`,'#fff1d2','#8a7356',1)}
 path('M46 -52l10 -26 10 30zM74 -40l12 -20 6 24zM-58 -30l-30 -28 10 40z','#cdb892');
 path('M80 -20q20 -8 36 2M94 -4q22 -6 40 4',null,'#2a0408',3);for(let i=0;i<14;i++)path(`M${-40+rnd(i)*80} ${-30+rnd(i+1)*40}q8 -8 16 0`,null,'#8c1a20',2.5);
 oval(138,-16,9,5,'#120103',-.3);
 // العين
 const ex=24,ey=-24;
 if(eye>.04){glow(ex,ey,40+rage*45,rage>.5?'rgba(255,60,0,.9)':'rgba(255,190,0,.8)');g.save();g.beginPath();g.moveTo(ex-24,ey+2);g.quadraticCurveTo(ex,ey-22*eye,ex+28,ey+4);g.quadraticCurveTo(ex,ey+14*eye,ex-24,ey+2);g.clip();circ(ex,ey,26,rage>.5?'#ff4a12':'#ffd21f');circ(ex+2,ey-2,11,rage>.5?'#ffd21f':'#fff3a0');oval(ex+3,ey,3.5,18,'#0a0000');g.restore();circ(ex+12,ey-7,2.5,'#fff')}
 else path(`M${ex-24} ${ey+2}q26 12 52 2`,null,'#120103',5);
 path(`M-14 ${-46+rage*4}C10 -52 34 -44 58 ${-34+rage*14}L52 ${-22+rage*12}C30 -38 8 -40 -16 ${-34}Z`,'#22040a');
 g.restore()}
function dragon(s,t){return inMode('drg',()=>drawDragon(s,t))}
function drawDragon(s,t){ // s: eye jaw lift open rage shake
 const br=Math.sin(t*(s.lift<.3?1.6:3.4)),sx=s.shake?Math.sin(t*71)*6*s.shake:0;
 g.save();g.translate(sx,0);
 oval(270,575,300,38,'rgba(0,0,0,.45)');
 wing(215,360,s.open,1,Math.sin(t*2.2)*.05*(1+s.open*3),true);
 // الذيل
 const tw=Math.sin(t*2)*14+(s.tail||0)*Math.sin(t*11)*30;
 g.lineCap='round';for(let i=0;i<34;i++){const u=i/33,p=bez([[150,500],[-60,450],[40,640+tw*.3],[430,575+tw]],u);circ(p[0],p[1],48*(1-u)+5,'#3f0910');if(i%3==0&&u<.85)path(`M${p[0]-9} ${p[1]-44*(1-u)}l9 ${-24*(1-u)-6} 10 ${24*(1-u)+6}z`,'#cdb892')}
 path('M430 575l44 -26 -8 28 14 22z','#cdb892');
 wing(195,385,s.open,1,Math.sin(t*2.2+.6)*.06*(1+s.open*3),false);
 // الجسم
 g.save();g.translate(220,480);g.scale(1+br*.012,1+br*.028);
 const q=g.createLinearGradient(0,-110,0,100);q.addColorStop(0,tone('#7a1219','drg'));q.addColorStop(1,tone('#2a050a','drg'));
 path('M-150 70C-170 -20 -80 -105 30 -100C130 -95 170 -20 150 50C135 100 -110 115 -150 70Z',q,'#e2562b',3);
 for(let r=0;r<4;r++)for(let i=0;i<9;i++){const x=-120+i*26+(r%2)*13,y=-62+r*30;path(`M${x} ${y}q13 16 26 0`,null,'rgba(0,0,0,.45)',3)}
 g.restore();
 // الرقبة
 const hx=lerp(410,372,s.lift)+Math.sin(t*1.3)*6*(1-s.lift*.5)+(s.lunge||0)*90,hy=lerp(532,258,s.lift)+br*5+(s.lunge||0)*30;
 const N=[[285,455],[lerp(350,470,s.lift),lerp(400,400,s.lift)],[lerp(330,230,s.lift),lerp(520,300,s.lift)],[hx-30,hy+4]];
 for(let i=0;i<=30;i++){const u=i/30,p=bez(N,u);circ(p[0],p[1],lerp(58,32,u)+2,'#e2562b')}
 for(let i=0;i<=30;i++){const u=i/30,p=bez(N,u),r=lerp(58,32,u);circ(p[0],p[1],r,'#570b12');if(i%3==1){const n=bez(N,Math.min(1,u+.03)),a=Math.atan2(n[1]-p[1],n[0]-p[0])-Math.PI/2;g.save();g.translate(p[0],p[1]);g.rotate(a);path(`M${r-8} -10L${r+24} -4L${r-8} 10Z`,'#cdb892');g.restore()}}
 for(let i=2;i<=28;i+=3){const u=i/30,p=bez(N,u);path(`M${p[0]+6} ${p[1]+lerp(34,16,u)}q14 8 28 -4`,null,'#c9762c',7)}
 if(s.charge)glow(lerp(285,hx,s.cpos||0),lerp(455,hy,s.cpos||0),90,'#ff8a1a',s.charge);
 // المخالب
 [[120,556],[318,562]].forEach(([x,y],k)=>{path(`M${x-34} ${y-46}C${x-10} ${y-60} ${x+36} ${y-40} ${x+40} ${y+4}L${x-30} ${y+8}Z`,'#4a0a11','#e2562b',3);for(let i=0;i<4;i++)path(`M${x-22+i*19} ${y}q18 2 17 24q-13 -13 -26 -10z`,'#efe0bd')});
 const rot=lerp(.04,-.06,s.lift)+(s.rot||0)+(s.shake?Math.sin(t*53)*.04*s.shake:0);
 head(hx,hy,rot,s.jaw,s.eye,t,s.rage);
 // دخان المنخرين
 const nx=hx+168*Math.cos(rot),ny=hy-16+168*Math.sin(rot);
 for(let k=0;k<6;k++){const u=(t*(s.lift<.3?.45:1.1)+k/6)%1;circ(nx+u*55+Math.sin(u*7+k)*8,ny-u*70,4+u*17,`rgba(200,190,200,${.3*(1-u)})`)}
 g.restore();return {mx:hx+120+sx,my:hy+30}}
function fire(x,y,tx,ty,k,t){if(k>0)inMode('fire',()=>drawFire(x,y,tx,ty,k,t))}
function drawFire(x,y,tx,ty,k,t){const dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy),ax=dx/L,ay=dy/L;g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<260;i++){const u=(t*1.9+rnd(i))%1;if(u>k*1.15)continue;const sp=(rnd(i+3)-.5)*u*250,d=u*L*1.1,px=x+ax*d-ay*sp,py=y+ay*d+ax*sp+Math.sin(u*14+i)*10,r=7+u*46*(.5+rnd(i+1));
  circ(px,py,r,u<.2?'rgba(255,245,170,.5)':u<.55?'rgba(255,140,20,.3)':'rgba(220,40,10,.2)')}
 g.restore();glow(x+dx*.6,y+dy*.6,450,'rgba(255,100,20,.5)',k)}

// ---------- الأصوات: تُولَّد لحظياً في المتصفح ----------
let ac = null, nbuf = null, mute = false;
function ctxReady() { if (mute || !C.audioReady()) return false; ac = C.audio(); if (!nbuf || nbuf.sampleRate !== ac.sampleRate) { nbuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return true; }
function env(node, at, dur, vol, attack) { const e = ac.createGain(); e.gain.setValueAtTime(.0001, at); e.gain.linearRampToValueAtTime(vol, at + Math.min(attack, dur / 2)); e.gain.exponentialRampToValueAtTime(.0001, at + dur); node.connect(e); e.connect(ac.destination); }
function osc(at, type, f0, f1, dur, vol, attack = .01) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur); env(o, at, dur, vol, attack); o.start(at); o.stop(at + dur + .05); }
function hiss(at, lo, hi, dur, vol, attack = .01) { const s = ac.createBufferSource(); s.buffer = nbuf; s.loop = true; const h = ac.createBiquadFilter(), l = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = lo; l.type = 'lowpass'; l.frequency.value = hi; s.connect(h); h.connect(l); env(l, at, dur, vol, attack); s.start(at, Math.random() * 2); s.stop(at + dur + .05); }
const SND = {
  enter: (a) => { [523, 659, 784, 1047].forEach((f, i) => osc(a + i * .12, 'triangle', f, f, .7, .18)); },
  drip: (a) => { osc(a, 'sine', 900, 1900, .09, .07); osc(a + .14, 'sine', 900, 1700, .07, .03); },
  snore: (a) => { hiss(a, 40, 260, 1.4, .5, .6); hiss(a + 1.6, 200, 900, 1.1, .08, .3); },
  think: (a) => { [520, 660, 780].forEach((f, i) => osc(a + i * .16, 'sine', f, f, .18, .1)); },
  tick: (a) => osc(a, 'square', 1200, 900, .06, .07),
  pick: (a) => { osc(a, 'sine', 1760, 1750, .35, .14); osc(a + .01, 'sine', 3520, 3500, .25, .08); hiss(a, 1500, 6000, .08, .2); },
  flee: (a) => { for (let i = 0; i < 9; i++) hiss(a + i * .15, 60, 500, .09, .4, .003); osc(a + .1, 'sine', 500, 1100, .35, .1); },
  coins: (a) => { for (let i = 0; i < 14; i++) osc(a + i * .06, 'sine', 2200 + Math.random() * 2200, 2400, .2, .07, .003); [523, 659, 784, 1047].forEach((f, i) => osc(a + i * .09, 'triangle', f, f, .45, .14)); },
  wrong: (a) => { osc(a, 'sawtooth', 180, 80, .6, .22); for (let i = 0; i < 6; i++) hiss(a + .05 + i * .07, 150, 1800, .12, .25, .002); },
  beat: (a) => { osc(a, 'sine', 70, 40, .22, .6); osc(a + .25, 'sine', 60, 36, .22, .4); },
  growl: (a) => { osc(a, 'sawtooth', 70, 48, 1.7, .25, .3); osc(a, 'sawtooth', 106, 66, 1.7, .12, .3); hiss(a, 50, 400, 1.7, .35, .3); },
  roar: (a) => { osc(a, 'sawtooth', 80, 190, .5, .4, .1); osc(a + .45, 'sawtooth', 190, 50, 2.1, .45, .02); osc(a + .45, 'square', 97, 33, 2.1, .2, .02); hiss(a, 80, 1600, 2.6, .55, .12); osc(a, 'sine', 40, 28, 2.4, .5, .05); },
  rocks: (a) => { for (let i = 0; i < 28; i++) hiss(a + Math.random() * 2.2, 60, 900, .2, .15 + Math.random() * .2, .002); },
  fire: (a) => { hiss(a, 60, 2200, 3.2, .7, .25); hiss(a, 500, 6000, .7, .3, .5); for (let i = 0; i < 70; i++) hiss(a + Math.random() * 3, 2000, 9000, .03, .25, .001); },
  sizzle: (a) => { hiss(a, 3000, 11000, 2, .14, .05); osc(a, 'sine', 700, 200, .8, .12); },
  safe: (a) => { [880, 1109, 1319, 1760].forEach((f, i) => osc(a + i * .1, 'sine', f, f, .7, .1)); },
  treasure: (a) => { let t = 0; while (t < 2.8) { hiss(a + t, 80, 1200, .08, .12 + .07 * t, .002); t += Math.max(.05, .13 - .03 * t); } [0, .2, .4, .6].forEach((dt, i) => [1, 1.26, 1.5].forEach((m) => osc(a + 3 + dt, 'sawtooth', (i === 3 ? 784 : 523) * m, (i === 3 ? 784 : 523) * m, i === 3 ? 1.4 : .18, .07, .02))); osc(a + 3, 'sine', 70, 40, .9, .5); hiss(a + 3, 1000, 8000, .6, .2, .002); }
};
const sound = (name, delay) => { if (ctxReady() && SND[name]) SND[name](ac.currentTime + (delay || 0) + .02); };

// ---------- شاشة الجمهور ----------
let cv = null, raf = 0, V = null, teams = [], prevPhase = '', t0 = 0, phaseAt = 0, last = 0, roomCode = '';
let st = {}, pose = { eye: 0, jaw: 0, lift: 0, open: 0, rage: 0 }, noiseShown = 0, lastIdle = 0, lastBeat = 0, lastTick = -1, wakeAt = 0, fired = {};
const IMG = {};
function img(d, mood) {
  const key = JSON.stringify(d.av) + d.n + mood;
  if (!IMG[key]) { IMG[key] = new Image(); IMG[key].src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Fx.svg(d.av, mood, 240, d.n)); }
  return IMG[key];
}
const clock = () => performance.now() / 1000;
// مواضع الفرق: داخل المغارة، أو عند المخرج
function spot(i, n, out) {
  if (n <= 4) return out ? { x: [1104, 1220, 1104, 1220][i], y: [538, 548, 418, 428][i], s: .8 } : { x: 652 + i * 118 + (4 - n) * 50, y: i % 2 ? 604 : 590, s: 1 };
  if (out) return { x: i % 2 ? 1222 : 1108, y: 614 - Math.floor(i / 2) * 108, s: .5 };
  const top = Math.ceil(n / 2), row = i < top ? 0 : 1, col = row ? i - top : i;
  return { x: 660 + col * (n > 8 ? 86 : 100) + row * 26, y: row ? 606 : 486, s: .6 };
}
function actor(d, x, y, state, k, t, sc) {
  const i = d.n, h = 132 * sc, w = h * .84; let dx = 0, dy = Math.sin(t * 3 + i) * 2, rot = 0, sx = 1, sy = 1, mood = 'idle', filter = 'none';
  if (state === 'go') { mood = 'happy'; const j = Math.abs(Math.sin(k * 7)) * (1 - seg(k, .9, 1.3)); dy -= j * 24 * sc; sy = 1 + j * .08; rot = -.06; }
  if (state === 'think') { rot = Math.sin(t * 4 + i) * .09; dx = Math.sin(t * 2.6 + i) * 7 * sc; }
  if (state === 'flee') { mood = 'sad'; const s = Math.sin(t * 22); dy -= Math.abs(s) * 14 * sc; rot = .22; sx = 1 + s * .05; }
  if (state === 'safe') { mood = 'happy'; dy -= Math.abs(Math.sin(t * 5 + i)) * 18 * sc; rot = Math.sin(t * 5) * .08; }
  if (state === 'win') { mood = 'happy'; const j = Math.abs(Math.sin(k * 8)) * (1 - seg(k, 1.6, 2.2)); dy -= j * 40 * sc; sx = 1 - j * .06; sy = 1 + j * .1; if (k < .7) sx *= Math.cos(k / .7 * 6.283); }
  if (state === 'wrong') { mood = 'sad'; dx = Math.sin(k * 40) * 10 * (1 - seg(k, 0, 1.2)); rot = -.2 * (1 - seg(k, 1, 2)); }
  if (state === 'burn') { mood = 'sad'; dx = Math.sin(t * 38 + i) * 7 * (1 - seg(k, 2, 3)); dy -= Math.abs(Math.sin(k * 9)) * 30 * (1 - seg(k, .3, 1.8)); filter = 'brightness(' + lerp(1, .35, seg(k, .2, 1)) + ') sepia(.6)'; }
  oval(x, y, w * .42, 9 * sc, 'rgba(0,0,0,.45)');
  if (state === 'go') { glow(x, y - h * .4, 95 * sc, 'rgba(255,150,30,.65)', .6 + .4 * Math.sin(t * 9)); for (let n = 0; n < 8; n++) { const u = (t * 1.6 + n / 8) % 1; circ(x + (rnd(n + i) - .5) * w, y - u * h, 3.5 * (1 - u), '#ffb02e'); } }
  if (state === 'flee') { for (let n = 0; n < 6; n++) { const u = (t * 3 + n / 6) % 1; circ(x - w * .4 - u * 60 * sc, y - 6 - rnd(n) * 20, (6 + u * 14) * sc, 'rgba(190,160,140,' + .45 * (1 - u) + ')'); } }
  g.save(); g.translate(x + dx, y + dy); g.rotate(rot); g.scale(sx, sy); g.filter = filter; const im = img(d, mood); if (im.complete && im.naturalWidth) g.drawImage(im, -w / 2, -h, w, h); g.filter = 'none'; g.restore();
  const top = y - h - 8 + dy;
  if (state === 'go') { const a = -1.1 + Math.abs(Math.sin(k * 9)) * 1.5 * (1 - seg(k, 1.1, 1.6)); g.save(); g.translate(x + w * .36, y - h * .38 + dy); g.rotate(a); g.scale(sc, sc); g.fillStyle = '#8a5a2b'; g.fillRect(-3, -44, 6, 52); path('M-26 -38q26 -20 52 0q-26 -8 -52 0z', '#dfe6ee', '#5b6470', 2); g.restore(); }
  if (state === 'think') { for (let n = 0; n < 3; n++) { const a = Math.max(0, Math.sin(t * 4 - n)); g.globalAlpha = .35 + a * .65; text('؟', x + (n * 24 - 24) * sc, top - 8 - a * 12, (22 + n * 5) * sc, '#ffd54a'); } g.globalAlpha = 1; }
  if (state === 'flee') { for (let n = 0; n < 4; n++) { const u = (t * 2 + n / 4) % 1; oval(x + (n % 2 ? 1 : -1) * (w * .3 + u * 22), top + 28 * sc + u * u * 40, 4, 7, '#8fd3ff'); } }
  if (state === 'win') { for (let n = 0; n < 20; n++) { const u = seg(k, n * .055, n * .055 + .55); if (u > 0 && u < 1) coin(x + (rnd(n + i) - .5) * 90 * sc * (1 - u), y - h - 110 + u * u * (h + 70), 8 * sc, t * 9 + n); } }
  if (state === 'wrong') { for (let n = 0; n < 4; n++) { const u = k * 1.4 - n * .22; if (u > 0 && u < 1) { g.strokeStyle = 'rgba(255,80,60,' + (1 - u) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - h * .5, (30 + u * 120) * sc, 0, 7); g.stroke(); } } text('✖', x, top - 8, 30 * sc + 6, '#ff5a47'); if (k < 1.4) text(T('knock'), x + 44 * sc, top + 8 - k * 24, 18 + 10 * sc, '#ffd0c8'); }
  if (state === 'burn') { const f = 1 - seg(k, 2.4, 3.6); if (f > 0) { for (let n = 0; n < 24; n++) { const u = (t * 1.8 + rnd(n + i * 9)) % 1; g.globalAlpha = f * (1 - u); circ(x + (rnd(n) - .5) * w * .8 + Math.sin(u * 9 + n) * 6, y - u * h * 1.25, 13 * sc * (1 - u) + 2, n % 3 ? '#ff6a13' : '#ffd54a'); } g.globalAlpha = 1; glow(x, y - h / 2, 110 * sc, '#ff5a10', f * .8); } for (let n = 0; n < 7; n++) { const u = (t * .7 + n / 7) % 1; circ(x + Math.sin(u * 6 + n) * 14, y - h * .8 - u * 90 * sc, (7 + u * 16) * sc, 'rgba(60,50,55,' + .55 * (1 - u) * seg(k, .6, 1.2) + ')'); } }
  if (state === 'safe') { rr(x - w * .28, y - h * .66 + dy, w * .25, h * .1, 6, '#15151c'); rr(x + w * .03, y - h * .66 + dy, w * .25, h * .1, 6, '#15151c'); for (let n = 0; n < 4; n++) { g.globalAlpha = Math.max(0, Math.sin(t * 6 + n * 1.7)); text('✦', x + (n % 2 ? 1 : -1) * w * .55, top + 20 + n * 22 * sc, 20 * sc, '#fff2a8'); } g.globalAlpha = 1; }
}
function plate(x, y, d, bag, tag, tc, small) {
  const w = small ? 92 : 116, h = small ? 42 : 52;
  rr(x - w / 2, y, w, h, 12, '#fbe9ccf2', d.color, 4);
  text(d.name, x, y + h * .3, small ? 13 : 16, '#2a1220', { sh: 0, max: w - 10 });
  text('🎒' + bag + ' · ' + tag, x, y + h * .73, small ? 11 : 13, tc || '#7a4a55', { sh: 0, max: w - 8 });
}
function wrap(s, size, max, lines) {
  g.font = '900 ' + size + 'px "DejaVu Sans",sans-serif';
  const out = []; let line = '';
  String(s).split(/\s+/).forEach((w) => { const n = line ? line + ' ' + w : w; if (g.measureText(n).width > max && line) { out.push(line); line = w; } else line = n; });
  if (line) out.push(line);
  if (out.length > lines) { out.length = lines; out[lines - 1] += '…'; }
  return out;
}
// ما يفعله كل فريق الآن
function teamState(d, G) {
  const n = d.n, inside = !!(G.inside && G.inside[n]), done = !!(G.done && G.done[n]), was = G.last && G.last[n];
  if (G.phase === 'wake') return G.burned && G.burned[n] ? 'burn' : 'safe';
  if (G.burned && G.burned[n] && G.phase === 'tripEnd') return 'burn';
  if (G.phase === 'tripEnd' || G.phase === 'treasure') return 'safe';
  if (!inside) return 'safe';
  if (G.phase === 'intro') return 'idle';
  if (G.phase === 'decide') return done ? 'locked' : 'think';
  if (G.phase === 'ask') return done ? 'answered' : was === 'go' ? 'go' : 'think';
  if (G.phase === 'reveal') return was === 'ok' ? 'win' : 'wrong';
  return 'idle';
}
function teamsDraw(G, t) {
  const n = teams.length;
  teams.forEach((d, i) => {
    let state = teamState(d, G);
    const out = !(G.inside && G.inside[d.n]) && !(G.burned && G.burned[d.n]);
    let r = st[d.n];
    if (!r) r = st[d.n] = { state, at: t, out, moved: t - 9 };
    if (r.out !== out) { r.out = out; r.moved = t; if (out) sound('flee', i * .08); }
    if (r.state !== state) {
      r.state = state; r.at = t;
      if (state === 'win' && !fired.coins) { fired.coins = 1; sound('coins'); }
      if (state === 'wrong' && !fired.wrong) { fired.wrong = 1; sound('wrong', .15); }
    }
    const from = spot(i, n, !r.out), to = spot(i, n, r.out), p = ease(seg(t - r.moved, 0, 1.7));
    let x = lerp(from.x, to.x, p), y = lerp(from.y, to.y, p), s = lerp(from.s, to.s, p);
    let show = state === 'locked' ? 'idle' : state === 'answered' ? 'go' : state;
    if (r.out && p < 1) show = 'flee';
    if (G.phase === 'intro') { const q = ease(seg(t - phaseAt, i * .15, 2 + i * .15)); x = lerp(1190, x, q); if (q < 1) y -= Math.abs(Math.sin(t * 14 + i)) * 10; }
    const k = show === 'go' && state === 'answered' ? 9 : t - r.at;
    actor(d, x, y, show, k, t, s);
    const tag = r.out && p < 1 ? T('flee') : state === 'locked' ? T('locked') : state === 'answered' ? T('answered') : T(state) || '';
    plate(x, y + 3, d, G.bag[d.n] || 0, r.out ? '🏦' + (G.bank[d.n] || 0) : tag, state === 'wrong' || state === 'burn' ? '#b3261e' : r.out ? '#12633f' : null, n > 4);
    if (state === 'win' && G.won) text('\u200E+' + G.won, x, y - 132 * s - 26 - seg(t - r.at, .3, 2) * 22, 18 + 14 * s, '#ffd54a');
  });
}
function track(G, t) {
  rr(16, 668, 1248, 46, 23, '#0d0710e8', '#6b4650', 2); rr(1000, 671, 261, 40, 20, '#2f7d4a');
  text(T('outside'), 1130, 691, 16, '#fff', { sh: 0, max: 250 }); text(T('inside'), 940, 691, 15, '#d9b9a8', { max: 115 });
  g.strokeStyle = '#8a5a50'; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 691); g.lineTo(800, 691); g.stroke(); g.setLineDash([]);
  const X = (d) => 770 - (d - 1) * 102;
  for (let d = 1; d <= 8; d++) { circ(X(d), 691, d === G.depth ? 15 : 12, d === G.depth ? '#ffd54a' : '#2a1620'); text(String(d), X(d), 692, 15, d === G.depth ? '#2a1220' : '#ffd54a', { sh: 0 }); }
  const inside = teams.filter((d) => G.inside && G.inside[d.n]), outs = teams.filter((d) => !(G.inside && G.inside[d.n]));
  const token = (d, x) => { g.save(); g.beginPath(); g.arc(x, 691, 15, 0, 7); g.fillStyle = '#fbe9cc'; g.fill(); g.clip(); const im = img(d, G.burned && G.burned[d.n] ? 'sad' : 'idle'); if (im.complete && im.naturalWidth) g.drawImage(im, x - 19, 672, 38, 45); g.restore(); g.strokeStyle = d.color; g.lineWidth = 3; g.beginPath(); g.arc(x, 691, 16, 0, 7); g.stroke(); };
  inside.forEach((d, i) => token(d, Math.max(40, X(G.depth) + (i - (inside.length - 1) / 2) * Math.min(30, 200 / inside.length))));
  outs.forEach((d, i) => token(d, 1022 + i * Math.min(30, 220 / outs.length)));
}
function hud(G, t) {
  const nz = noiseShown, red = nz > 70;
  rr(24, 120, 34, 230, 17, '#0009', '#fbe9cc', 3);
  const h = 222 * Math.min(100, nz) / 100, q = g.createLinearGradient(0, 346, 0, 124); q.addColorStop(0, '#ffd54a'); q.addColorStop(1, '#ff2a1f');
  g.save(); g.beginPath(); g.rect(28, 346 - h, 26, h); g.clip(); rr(28, 124, 26, 222, 13, q); g.restore();
  g.strokeStyle = '#ff3b30'; g.setLineDash([6, 5]); g.lineWidth = 3; g.beginPath(); g.moveTo(20, 191); g.lineTo(66, 191); g.stroke(); g.setLineDash([]);
  text(T('noise'), 44, 100, 18, '#fbe9cc', { max: 80 }); text(Math.round(nz) + '%', 44, 372, 20, red ? '#ff6a5a' : '#fbe9cc');
  if (red) glow(41, 200, 80, '#ff2000', .4 + .4 * Math.sin(t * 10));
  rr(1090, 16, 170, 40, 20, '#ffd54a'); text(T('trip') + ' ' + G.trip + ' ' + T('of') + ' ' + G.trips, 1175, 37, 17, '#2a1220', { sh: 0, max: 155 });
  text(T('depth') + ' ' + G.depth + ' · ' + T('gold') + ' ' + G.gold, 1175, 80, 17, '#ffd54a', { max: 190 });
}
function clockRing(G, x, y, t) {
  if (!G.endsAt || G.paused) return;
  const total = (G.endsAt - G.startAt) / 1000, left = Math.max(0, (G.endsAt - Math.max(Net.now(), G.startAt)) / 1000), sec = Math.ceil(left);
  circ(x, y, 34, '#0d0710'); g.strokeStyle = sec <= 3 ? '#ff5a47' : '#ffd54a'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 34, -1.57, -1.57 + 6.283 * clamp(left / total)); g.stroke(); text(String(sec), x, y + 2, 28);
  if (sec <= 3 && sec > 0 && sec !== lastTick) { lastTick = sec; sound('tick'); }
}
function banner(s, y, size, col, k) { g.save(); g.translate(640, y); const z = back(k); g.scale(z, z); text(s, 0, 0, size, col, { max: 1000 }); g.restore(); }
function panel(G, t) {
  const k = t - phaseAt;
  if (G.phase === 'intro') { banner(T('title'), 120, 70, '#ffd54a', seg(k, .1, .8)); text(T('sub'), 640, 182, 26, '#fbe9cc', { max: 900 }); }
  if (G.phase === 'decide') { banner(T('q'), 52, 40, '#fbe9cc', seg(k, 0, .5)); clockRing(G, 640, 126, t); }
  if (G.phase === 'ask' || G.phase === 'reveal') {
    const q = wrap(V.question || '', 28, 640, 3), bh = 26 + q.length * 36;
    rr(300, 12, 680, bh, 20, '#fbe9ccf5', '#c2502f', 4);
    q.forEach((l, i) => text(l, 640, 43 + i * 36, 28, '#2a1220', { sh: 0 }));
    const O = V.options || [], C4 = ['#c23b3b', '#2f658f', '#b37314', '#4d7d4a'], letters = C.letters(), right = V.correct ? vals(V.correct) : [];
    O.forEach((o, i) => { const x = i % 2 ? 300 : 644, y = 24 + bh + Math.floor(i / 2) * 56, p = back(seg(k, i * .12, .45 + i * .12)); if (G.phase === 'ask' && p <= 0) return; g.save(); g.translate(x + 168, y + 24); if (G.phase === 'ask') g.scale(p, p); g.globalAlpha = right.length && !right.includes(i) ? .25 : 1; rr(-168, -24, 336, 48, 13, C4[i], right.includes(i) ? '#fff' : null, 4); text((right.includes(i) ? '✓' : letters[i]) + '  ' + o, 0, 1, 21, '#fff', { max: 316 }); g.restore(); });
    if (G.phase === 'ask') clockRing(G, 1030, 140, t);
  }
  if (G.phase === 'wake') { if (k < 3.2) banner(T('woke'), 80, 72, '#ff6a2a', seg(k, .9, 1.3)); }
  if (G.phase === 'tripEnd') banner(G.burned && Object.keys(G.burned).length ? T('safeAll') : T('allOut'), 70, 36, '#fbe9cc', seg(k, 0, .5));
}
function ranking(G, t) {
  const k = t - phaseAt, n = teams.length;
  g.globalAlpha = seg(k, 0, .6); g.fillStyle = '#0d0710f5'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  for (let i = 0; i < 14; i++) { g.save(); g.translate(640, 330); g.rotate(i * 6.283 / 14 + t * .15); poly([[0, 0], [900, -60], [900, 60]], 'rgba(255,200,80,' + .05 * seg(k, 3, 4) + ')'); g.restore(); }
  text(T('treasure'), 640, 56, 46, '#ffd54a');
  const bank = teams.map((d) => G.bank[d.n] || 0), top = Math.max(1, ...bank);
  const order = (p) => { const c = bank.map((v, i) => v * p + (n - i) * .001); return [...c.keys()].sort((a, b) => c[b] - c[a]); };
  const col = Math.min(240, 1240 / n), sc = n > 6 ? .72 : 1.05;
  teams.forEach((d, i) => {
    let r = 0; for (let j = 0; j < 8; j++) r += order(ease(seg(k - j * .06, .8, 3.4))).indexOf(i); r /= 8;
    const x = 640 + (n - 1) * col / 2 - r * col, done = seg(k, 3.4, 4), rank = bank.filter((v) => v > bank[i]).length;
    const value = Math.round(bank[i] * ease(seg(k, .8, 3.4)));
    const base = (120 + (bank[i] / top) * 140) * seg(k, .2, .8) * lerp(.7, 1, done), y = H - 14 - base;
    rr(x - col / 2 + 6, y, col - 12, base + 10, 16, d.color);
    text(d.name, x, y + 24, n > 6 ? 15 : 22, '#fff', { max: col - 18 }); text(String(value), x, y + 58, n > 6 ? 22 : 32, '#fff'); if (done > 0) text(String(rank + 1), x, y + 96, 30, '#fff9');
    for (let c = 0; c < Math.min(50, value / 5); c++) coin(x + (rnd(c + i * 99) - .5) * (col - 40), y - 4 - rnd(c + i * 7) * 20, 8, rnd(c) * 2);
    actor(d, x, y - 12, done > 0 ? (rank < 3 && bank[i] > 0 ? 'safe' : 'idle') : 'idle', k, t, sc);
    if (rank === 0 && bank[i] > 0 && k > 3.9) { const q = back(seg(k, 3.9, 4.6)); g.save(); g.translate(x, y - 150 * sc - 20 - (1 - q) * 200); g.scale(sc, sc); poly([[-44, 0], [-52, -48], [-22, -24], [0, -60], [22, -24], [52, -48], [44, 0]], '#ffd54a'); circ(0, -60, 7, '#ff5a7a'); g.restore(); }
  });
  if (k > 4) for (let b = 0; b < 5; b++) { const u = (k - 4 - b * .35) % 1.7; if (u > 0 && u < 1.2) { const cx = 150 + rnd(b + 2) * 980, cy = 110 + rnd(b + 5) * 170, c = ['#ffd54a', '#ff5a7a', '#4fe0c0', '#7ab8ff', '#fff'][b]; for (let m = 0; m < 28; m++) { const a = m * .224, rad = ease(u / 1.2) * (90 + rnd(m) * 50); g.globalAlpha = 1 - u / 1.2; circ(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad + u * u * 40, 3.5, c); } g.globalAlpha = 1; } }
}
// حالة التنين المطلوبة حسب اللحظة، ثم ينتقل إليها بنعومة
function dragonPose(G, t, dt) {
  const k = t - phaseAt, nz = noiseShown;
  const to = { eye: 0, jaw: 0, lift: 0, open: 0, rage: 0 }, s = { shake: 0, charge: 0, tail: 0, rot: 0, lunge: 0, cpos: 0 };
  const cyc = t % 17;
  // حركات أثناء النوم: ذيل، تثاؤب، فتحة عين
  s.tail = cyc > 4 && cyc < 5.2 ? 1 : 0;
  if (nz < 50 && cyc > 9 && cyc < 11.2) { to.jaw = .55 * Math.sin((cyc - 9) / 2.2 * Math.PI); to.lift = .12; }
  if (nz >= 50) { to.eye = (t % 6) < 2.4 ? .75 : 0; to.lift = .08; }
  if (nz >= 70) { to.eye = 1; to.lift = .46; to.rage = .3; s.rot = Math.sin(t * 9) * .07 * (t % 5 < 1.4 ? 1 : 0); if (t % 7 < 1.3) { to.jaw = .35; s.shake = .35; } }
  if (nz >= 88) { to.lift = .65; to.open = .35; to.rage = .55; }
  // بعد الرحلة يعود إلى نومه
  if (G.phase === 'tripEnd') Object.assign(to, { eye: 0, jaw: 0, lift: 0, open: 0, rage: 0 }), s.shake = 0, s.rot = 0;
  if (G.phase === 'reveal' && G.wrongs && k < 1.6) { to.eye = Math.max(to.eye, .8); s.tail = 1; }
  if (G.phase === 'wake') {
    to.eye = 1; to.lift = 1; to.open = 1; to.rage = 1;
    if (k < 1) to.jaw = 0;
    else if (k < 3) { to.jaw = 1; s.shake = 1; }
    else if (k < 4) { to.jaw = .25; s.charge = seg(k, 3, 3.8); s.cpos = seg(k, 3.2, 4); s.rot = -.18; }
    else if (k < 7) { to.jaw = 1; s.lunge = .55 * ease(seg(k, 4, 4.5)); s.rot = .14 + Math.sin((k - 4) * 2.4) * .12; s.shake = .35; }
    if (k > 1 && !fired.roar) { fired.roar = 1; sound('roar'); sound('rocks', .15); }
    if (k > 4 && !fired.fire) { fired.fire = 1; sound('fire'); sound('sizzle', .7); }
  }
  const a = 1 - Math.exp(-dt * (G.phase === 'wake' ? 7 : 3));
  Object.keys(to).forEach((key) => { pose[key] = lerp(pose[key], to[key], a); });
  return Object.assign(s, pose);
}
function frame() {
  raf = requestAnimationFrame(frame);
  const t = clock();
  if (t - last < .032 || !V || !V.dragon) return;
  const dt = Math.min(.1, t - last); last = t;
  const G = V.dragon;
  noiseShown = lerp(noiseShown, G.noise, 1 - Math.exp(-dt * 2.5));
  const s = dragonPose(G, t, dt), k = t - phaseAt;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.save();
  const zoom = G.phase === 'intro' ? lerp(1.14, 1, ease(seg(k, 0, 4))) : 1;
  g.translate(640, 360); g.scale(zoom, zoom); g.translate(-640 + Math.sin(t * 63) * 9 * s.shake, -360 + Math.cos(t * 57) * 7 * s.shake);
  g.drawImage(bg, 0, 0); exitArch(); torch(95, 330, t, 1); torch(890, 300, t, 2); torch(1035, 360, t, 3);
  const scared = G.phase === 'wake' ? seg(k, .8, 3) : 0;
  for (let i = 0; i < 7; i++) { const x = (rnd(i) * 900 + t * (18 + i * 4) + scared * 900 * (i % 2 ? 1 : -1) + 13000) % 1300, y = 80 + rnd(i + 9) * 110 + Math.sin(t * 3 + i) * 14 - scared * 140, f = Math.sin(t * (12 + scared * 14) + i) * 8; path('M' + x + ' ' + y + 'q-10 ' + (-9 - f) + ' -22 ' + (-f) + 'q9 1 11 8q6 -5 11 -3q5 -2 11 3q2 -7 11 -8q-12 ' + (-9 + f) + ' -22 ' + f + 'z', '#07040a'); }
  for (let i = 0; i < 4; i++) { const u = (t * .7 + i * .31) % 1; oval([520, 700, 150, 930][i], 60 + u * u * 500, 2.5, 6, '#9fd8ffcc'); }
  hoard(t);
  const m = dragon(s, t);
  if (s.rage > .5) glow(380, 300, 520, 'rgba(255,30,0,.22)', s.rage);
  teamsDraw(G, t);
  if (G.phase === 'wake') {
    if (k > 4 && k < 7.2) fire(m.mx, m.my, lerp(560, 1040, ease(seg(k, 4.2, 6.2))), 590, seg(k, 4, 4.6) * (1 - seg(k, 6.5, 7.2)), t);
    if (k > 1 && k < 4.2) for (let i = 0; i < 34; i++) { const u = seg(k, 1 + rnd(i) * 1.8, 1.9 + rnd(i) * 1.8); if (u > 0 && u < 1) { const r = 6 + rnd(i + 2) * 17; g.save(); g.translate(rnd(i + 4) * W, -20 + u * u * (560 + rnd(i + 1) * 80)); g.rotate(u * 7 + i); poly([[-r, -r * .4], [-r * .2, -r], [r, -r * .3], [r * .6, r * .8], [-r * .7, r * .7]], '#6b4650'); g.restore(); } }
    if (k > 1 && k < 3.4) for (let i = 0; i < 5; i++) { const u = ((k - 1) * 1.3 + i / 5) % 1; g.strokeStyle = 'rgba(255,210,170,' + .45 * (1 - u) + ')'; g.lineWidth = 10 * (1 - u); g.beginPath(); g.arc(m.mx, m.my, u * 700, -.8, .9); g.stroke(); }
  }
  g.restore();
  const vg = g.createRadialGradient(640, 360, 330, 640, 360, 800); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (G.phase === 'treasure') ranking(G, t);
  else {
    if (G.phase !== 'intro') hud(G, t);
    panel(G, t); track(G, t);
    if (G.phase === 'wake' && k > .95 && k < 1.25) { g.fillStyle = 'rgba(255,120,40,' + .5 * (1 - seg(k, .95, 1.25)) + ')'; g.fillRect(0, 0, W, H); }
  }
  if (G.paused) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); text(T('paused'), 640, 360, 56, '#ffd54a'); }
  if (!C.audioReady() && !V.quiet) text('🔇 ' + C.t('tapSound'), 180, 40, 18, '#fbe9cc', { max: 320 });
  if (roomCode) text(roomCode, 180, G.phase === 'treasure' ? 80 : 68, 18, '#fbe9cc99');
  // أصوات الجو والتنين
  if (!G.paused && G.phase !== 'treasure' && G.phase !== 'wake') {
    if (noiseShown >= 70) { if (t - lastBeat > 1.25 - noiseShown / 250) { lastBeat = t; sound('beat'); } }
    if (t - lastIdle > 5.5) { lastIdle = t; sound(noiseShown < 50 ? 'snore' : 'drip'); if (noiseShown >= 70) sound('growl', .6); }
  }
}
function screen(view, list, code) {
  const on = !!(view && view.phase === 'dragon' && view.dragon);
  if (!on) { if (cv) { cv.remove(); cv = null; cancelAnimationFrame(raf); V = null; prevPhase = ''; } return false; }
  C.setLang(view.lang || C.lang);
  mute = !!view.quiet;
  if (!cv) {
    cv = document.createElement('canvas'); cv.id = 'dragonCv'; cv.width = W; cv.height = H;
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;object-fit:contain;background:#0c0710;z-index:80';
    document.body.appendChild(cv); g = cv.getContext('2d');
    if (!bg) buildBg();
    st = {}; raf = requestAnimationFrame(frame);
  }
  V = view; teams = list; roomCode = code; usePal(view.theme); if (!bg) buildBg();
  const G = view.dragon, key = G.id + G.phase + G.seq;
  if (key !== prevPhase) {
    const first = !prevPhase; prevPhase = key; phaseAt = clock() - (first ? 9 : 0); fired = {}; lastTick = -1;
    if (first) noiseShown = G.noise;
    if (G.phase === 'intro') { st = {}; if (!first) sound('enter'); }
    if (G.phase === 'decide') sound('think');
    if (G.phase === 'ask') { sound('think'); if (teams.some((d) => G.last && G.last[d.n] === 'go')) sound('pick', .5); }
    if (G.phase === 'reveal' && G.noise >= 70) sound('growl', 1);
    if (G.phase === 'tripEnd') sound('safe');
    if (G.phase === 'treasure') sound('treasure');
  }
  return true;
}

// ---------- هاتف الفريق ----------
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const style = document.createElement('style');
style.textContent = `
#dragonBox{position:fixed;inset:0;z-index:75;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;text-align:center;font-weight:800;color:var(--dtx,#fbe9cc);background:radial-gradient(ellipse at 50% 55%,#5a2a2e 0,#2a1220 45%,#0d0710 100%)}
#dragonBox[hidden]{display:none}#dragonBox>*{flex-shrink:0;width:100%;max-width:460px;margin-inline:auto}
#dragonBox .bar{display:flex;align-items:center;gap:8px;background:var(--dcard,#fbe9cc);color:var(--dink,#2a1220);border-radius:16px;border-bottom:7px solid;padding:6px 10px;flex-wrap:nowrap;justify-content:flex-start}#dragonBox .bar span{flex:1;text-align:start;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#dragonBox .bar b{background:#2a122018;border-radius:99px;padding:5px 10px;direction:ltr}#dragonBox .bar svg{width:auto;height:46px;display:block}
.dcard{background:#ffffff17;border:2px solid #ffffff2a;border-radius:18px;padding:13px}.dcard big{display:block;font-size:44px;color:var(--dac,#ffd54a);line-height:1.3}.dcard.ok{background:#12633f}.dcard.burn{background:#7a1f16}.dcard.q{background:var(--dcard,#fbe9cc);color:var(--dink,#2a1220);font-size:1.2rem}
#dragonBox button{border:0;border-radius:18px;padding:19px;font:inherit;font-size:1.25rem;font-weight:900;color:#fff}#dragonBox button.go{background:var(--dac,#ffd54a);color:#3a2200}#dragonBox button.run{background:#ffffff1f;border:3px solid #fbe9cc}
#dragonBox button.o0{background:#c23b3b}#dragonBox button.o1{background:#2f658f}#dragonBox button.o2{background:#b37314}#dragonBox button.o3{background:#4d7d4a}
.dnoise{height:16px;border-radius:99px;border:3px solid #fbe9cc;background:#0008;overflow:hidden}.dnoise i{display:block;height:100%;background:linear-gradient(to left,#ffd54a,#ff5a1f)}
.dhero svg{height:150px;width:auto}.dhero.go{animation:dhop .5s 4}.dhero.flee{animation:drun .35s infinite}.dhero.win{animation:dspin .8s 2}.dhero.wrong{animation:dshake .15s 8}.dhero.burn{animation:dshake .1s 16;filter:brightness(.45) sepia(.7);transition:filter 1s}.dhero.safe{animation:dhop .9s infinite}.dhero.think{animation:dsway 1.2s ease-in-out infinite}
@keyframes dhop{50%{transform:translateY(-18px) scale(1.05)}}@keyframes drun{50%{transform:translate(6px,-10px) rotate(10deg)}}@keyframes dspin{50%{transform:translateY(-24px) rotateY(180deg)}100%{transform:rotateY(360deg)}}@keyframes dshake{50%{transform:translateX(10px)}}@keyframes dsway{50%{transform:rotate(7deg)}}`;
document.head.appendChild(style);
let pKey = '', sent = {}, fxKey = '';
const store = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
function player(box, view, team, room, list) {
  const on = !!(view && view.phase === 'dragon' && view.dragon && team);
  box.hidden = !on;
  if (!on) { pKey = ''; return false; }
  const G = view.dragon, me = list.find((d) => d.n === team);
  if (!me) return false;
  const inside = !!(G.inside && G.inside[team]), burned = !!(G.burned && G.burned[team]), was = G.last && G.last[team];
  const key0 = G.id + '-' + G.seq, mine = store('dg-' + room + key0 + team);
  const done = !!(G.done && G.done[team]) || mine !== null;
  const bag = G.bag[team] || 0, bank = G.bank[team] || 0;
  const key = JSON.stringify([G.phase, G.seq, done, mine, inside, bag, bank, G.noise, view.question, view.options, view.correct, C.lang, view.anti, view.showQ, G.paused, view.theme]);
  usePal(view.theme);
  box.style.setProperty('--dac', pal.ac); box.style.setProperty('--dcard', pal.card); box.style.setProperty('--dink', pal.ink);
  box.style.background = 'radial-gradient(ellipse at 50% 0%,' + tone('#5b2b2c', 'rock') + ',' + tone('#1c0f19', 'rock') + ' 55%,' + tone('#0c0710', 'rock') + ')';
  if (key === pKey) return true;
  pKey = key;
  box.textContent = '';
  const bar = el('div', 'bar'); bar.style.borderBottomColor = me.color;
  const pic = el('i'); pic.innerHTML = Fx.svg(me.av, 'idle', 40, team);
  bar.append(pic, el('span', '', me.name), el('b', '', '🎒 ' + bag), el('b', '', '🏦 ' + bank));
  box.appendChild(bar);
  const hero = (mood, state) => { const d = el('div', 'dhero ' + state); d.innerHTML = Fx.svg(me.av, mood, 130, team); box.appendChild(d); };
  const card = (cls, s, big) => { const d = el('div', 'dcard ' + cls, s); if (big !== undefined) d.appendChild(el('big', '', big)); box.appendChild(d); return d; };
  const noise = () => { const w = el('div'); w.appendChild(el('div', '', T('noise') + ' ' + G.noise + '%')); const n = el('div', 'dnoise'), i = el('i'); i.style.width = G.noise + '%'; n.appendChild(i); w.appendChild(n); box.appendChild(w); };
  const act = (cls, label, fn) => { const b = el('button', cls, label); b.type = 'button'; b.disabled = !!G.paused; b.addEventListener('click', fn); box.appendChild(b); return b; };
  const send = (path, value, choice) => { store('dg-' + room + key0 + team, choice); C.audio(); if (navigator.vibrate) navigator.vibrate(30); Net.room(room, path + '/' + key0 + '/' + team).set(value).catch(Net.denied); player(box, view, team, room, list); };
  const vib = (p) => { if (fxKey !== key0 + G.phase) { fxKey = key0 + G.phase; if (navigator.vibrate) navigator.vibrate(p); return true; } return false; };
  if (G.paused) card('', T('paused'));
  if (G.phase === 'intro') { hero('happy', 'safe'); card('', T('sub')); }
  else if (G.phase === 'decide') {
    if (!inside) { hero('happy', 'safe'); card('ok', T('outMsg'), bank); card('', T('back')); }
    else if (done) { hero(mine === 0 ? 'sad' : 'happy', mine === 0 ? 'flee' : 'go'); card('', T('chose')); noise(); }
    else {
      hero('idle', 'think'); card('', T('bag') + ' · ' + T('next') + ' ' + G.gold, bag); noise();
      const a = act('go', T('goBtn'), () => { sound('pick'); send('stakes', { v: 1 }, 1); }); a.id = 'dGo';
      const b = act('run', T('fleeBtn'), () => { sound('flee'); send('stakes', { v: 0 }, 0); }); b.id = 'dRun';
    }
  } else if (G.phase === 'ask') {
    if (!inside) { hero('happy', 'safe'); card('ok', T('outMsg'), bank); }
    else if (done) { hero('happy', 'go'); card('', T('sent')); }
    else {
      card('q', view.showQ ? view.question : T('see'));
      const letters = C.letters();
      (view.options || []).forEach((o, i) => { const b = act('o' + i, letters[i] + (view.showQ ? ' · ' + o : ''), () => send('answers', { c: i, r: 0 }, i)); b.dataset.k = i; });
      card('', T('warn'));
    }
  } else if (G.phase === 'reveal') {
    if (!inside) { hero('happy', 'safe'); card('ok', T('outMsg'), bank); }
    else if (was === 'ok') { hero('happy', 'win'); card('ok', T('right'), '\u200E+' + G.won); if (vib([60, 40, 120])) sound('coins'); }
    else { hero('sad', 'wrong'); card('burn', T('bad')); if (vib([250])) sound('wrong'); }
    noise();
  } else if (G.phase === 'wake' || G.phase === 'tripEnd') {
    if (burned) { hero('sad', 'burn'); card('burn', T('burned'), '\u200E−' + (G.lost && G.lost[team] || 0)); if (vib([200, 80, 200, 80, 500])) sound('sizzle'); }
    else { hero('happy', 'safe'); card('ok', G.burned ? T('survived') : T('allOut'), bank); }
  } else {
    const rank = 1 + list.filter((d) => (G.bank[d.n] || 0) > bank).length;
    hero(rank < 4 ? 'happy' : 'sad', rank < 4 ? 'safe' : 'think'); card('', T('treasure'), bank); card('', T('rank'), rank);
  }
  return true;
}
window.Dragon = { T, screen, player, sound };
})();
