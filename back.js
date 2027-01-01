/* الفريق في الواجهة الرئيسية: نراقب الغرفة ونرجعه وحده حين يبدأ الحَكَم المباراة التالية */
(function () {
  'use strict';
  let back = null;
  try { back = JSON.parse(sessionStorage.getItem('buzzer_back') || 'null'); } catch (e) {}
  if (!back || String(back.room).length !== 6) return;
  const L = Math.max(0, ['ar', 'fr', 'en'].indexOf(C.lang));
  const tr = (a) => a[L];
  const url = 'player.html?room=' + encodeURIComponent(back.room) + '&team=' + encodeURIComponent(back.team);
  const box = document.createElement('div');
  box.id = 'backPill';
  box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:80;display:flex;align-items:center;gap:8px;max-width:520px;margin:0 auto;padding:8px 10px;border-radius:18px;border:3px solid #2a1a3e;background:#ffd23f;color:#2a1a3e;font-weight:900;box-shadow:0 5px 0 #2a1a3e';
  const text = document.createElement('span'); text.style.cssText = 'flex:1;font-size:.85rem';
  text.textContent = tr(['في انتظار المباراة التالية في الغرفة ', 'En attente du prochain match, salle ', 'Waiting for the next match in room ']) + back.room;
  const go = document.createElement('a'); go.href = url; go.textContent = tr(['رجوع', 'Retour', 'Back']);
  go.style.cssText = 'padding:6px 14px;border-radius:12px;background:#2a1a3e;color:#fff;text-decoration:none';
  const close = document.createElement('button'); close.type = 'button'; close.textContent = '✕'; close.setAttribute('aria-label', 'close');
  close.style.cssText = 'width:32px;height:32px;border-radius:10px;border:2px solid #2a1a3e;background:#fff;color:#2a1a3e;font-weight:900';
  close.addEventListener('click', () => { try { sessionStorage.removeItem('buzzer_back'); } catch (e) {} box.remove(); back = null; });
  box.append(text, go, close);
  document.body.appendChild(box);
  const load = (src) => new Promise((ok, no) => { if (document.querySelector('script[src="' + src + '"]')) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  load('firebase-config.js').then(() => load('net.js?v=28')).then(() => Net.load(() => {
    if (!Net.init()) return;
    Net.room(back.room, 'view').on('value', (s) => {
      const v = s.val();
      if (!back || !v) return;
      // انتهت المباراة: البطولة، أو ترتيب مغارة التنين
      const over = v.phase === 'champion' || (v.phase === 'dragon' && v.dragon && v.dragon.phase === 'treasure');
      if (!over) location.href = url;
    });
  })).catch(() => {});
})();
