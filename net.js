/* اتصال Firebase المشترك بين هاتف التحكم وهاتفي الفريقين */
(function () {
  'use strict';
  const Net = { connected: false, offset: 0, error: '' };
  const statusCbs = [];
  const MSG = {"ar": {"denied": "القواعد ترفض الاتصال: انشر محتوى database.rules.json في Realtime Database ← Rules.", "config": "لم تُضف إعدادات Firebase بعد: عدّل الملف firebase-config.js (مع السطر databaseURL).", "load": "تعذر تحميل Firebase. تأكد من الإنترنت ثم أعد فتح الصفحة.", "invalid": "إعدادات Firebase غير صحيحة: ", "slow": "لا يوجد اتصال بقاعدة البيانات. تحقق من الإنترنت ومن databaseURL."}, "fr": {"denied": "Accès refusé : publiez database.rules.json dans les règles de Realtime Database.", "config": "Configuration Firebase absente : complétez firebase-config.js (avec databaseURL).", "load": "Impossible de charger Firebase. Vérifiez Internet puis rouvrez la page.", "invalid": "Configuration Firebase invalide : ", "slow": "Pas de connexion à la base. Vérifiez Internet et databaseURL."}, "en": {"denied": "Access denied: publish database.rules.json in Realtime Database rules.", "config": "Firebase settings missing: edit firebase-config.js (include databaseURL).", "load": "Could not load Firebase. Check your internet and reopen the page.", "invalid": "Invalid Firebase settings: ", "slow": "No database connection. Check internet and databaseURL."}};
  const msg = (k) => {
    let l = 'ar';
    try { l = localStorage.getItem('buzzer_lang') || 'ar'; } catch (e) {}
    return (MSG[l] || MSG.ar)[k];
  };
  const emit = () => statusCbs.forEach((f) => f());

  Net.onStatus = (f) => { statusCbs.push(f); f(); };
  Net.now = () => Date.now() + Net.offset;
  Net.fail = (msg) => { Net.error = msg; emit(); };
  Net.denied = () => Net.fail(msg('denied'));

  Net.init = () => {
    const c = window.FIREBASE_CONFIG;
    if (!c || !c.databaseURL || c.databaseURL.indexOf('PASTE') >= 0) {
      Net.fail(msg('config'));
      return false;
    }
    if (!window.firebase || !window.firebase.database) {
      Net.fail(msg('load'));
      return false;
    }
    try {
      firebase.initializeApp(c);
      Net.db = firebase.database();
    } catch (e) {
      Net.fail(msg('invalid') + e.message);
      return false;
    }
    let slow = setTimeout(() => Net.fail(msg('slow')), 9000);
    Net.db.ref('.info/serverTimeOffset').on('value', (s) => { Net.offset = s.val() || 0; });
    Net.db.ref('.info/connected').on('value', (s) => {
      Net.connected = s.val() === true;
      if (Net.connected) { clearTimeout(slow); Net.error = ''; }
      emit();
    });
    return true;
  };

  // تحميل Firebase بعد ظهور الواجهة، حتى لا تنتظر الصفحة الشبكة فتبقى فارغة
  Net.load = (done) => {
    const base = 'https://www.gstatic.com/firebasejs/12.15.0/firebase-';
    const add = (name, next) => { const x = document.createElement('script'); x.src = base + name + '-compat.js'; x.onload = next; x.onerror = done; document.head.appendChild(x); };
    if (window.firebase && window.firebase.database) done();
    else add('app', () => add('database', done));
  };
  Net.room = (code, path) => Net.db.ref('rooms/' + code + (path ? '/' + path : ''));
  window.Net = Net;
})();
