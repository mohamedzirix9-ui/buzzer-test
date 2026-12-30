/* النصوص والأدوات المشتركة: [العربية, Français, English] */
(function () {
  'use strict';
  const D = {
    appName:['جرس المسابقات','Buzzer de quiz','Quiz buzzer'],
    tagline:['من الأسرع؟ هاتف لكل فريق','Qui est le plus rapide ? Un téléphone par équipe','Who is fastest? One phone per team'],
    iHost:['أنا الحَكَم','Je suis l’arbitre','I am the host'], iHostSub:['أنشئ غرفة وأدر المسابقة','Créez une salle et menez le quiz','Create a room and run the quiz'],
    joinTeam:['الانضمام كفريق','Rejoindre en équipe','Join as a team'], join:['دخول','Entrer','Join'], code:['رمز الغرفة','Code de la salle','Room code'],
    screen:['شاشة الجمهور','Écran du public','Audience screen'], screenSub:['للتلفاز أو الحاسوب','Pour TV ou ordinateur','For a TV or computer'],
    single:['متعدد الألعاب','Jeux à deux','Two-player games'], singleSub:['13 لعبة للاعبين على هاتف واحد','13 jeux à deux sur un téléphone','13 games for two on one phone'],
    needCode:['اكتب رمز الغرفة (6 أرقام)','Tapez le code (6 chiffres)','Enter the 6-digit code'],
    team:['الفريق','Équipe','Team'], teams:['الفرق','Équipes','Teams'], addTeam:['إضافة فريق','Ajouter une équipe','Add team'], remove:['حذف','Retirer','Remove'],
    room:['غرفة اللعب','Salle de jeu','Game room'], scan:['امسح الرمز للانضمام','Scannez pour rejoindre','Scan to join'], share:['مشاركة الرابط','Partager le lien','Share link'], copied:['نُسخ الرابط','Lien copié','Link copied'],
    openScreen:['رابط شاشة الجمهور','Lien de l’écran public','Audience screen link'], newRoom:['غرفة جديدة','Nouvelle salle','New room'],
    connected:['متصل','connecté','connected'], offline:['غير متصل','hors ligne','offline'], connecting:['جارٍ الاتصال…','Connexion…','Connecting…'],
    start:['ابدأ الجولة','Lancer la manche','Start round'], getReady:['استعد…','Prêt…','Get ready…'], go:['اضغط!','BUZZ !','BUZZ!'], cancel:['إلغاء الجولة','Annuler la manche','Cancel round'],
    correct:['صحيحة','Correct','Correct'], wrong:['خاطئة','Faux','Wrong'], pass:['نقل الدور','Passer','Pass'], undo:['تراجع','Annuler','Undo'],
    round:['جولة','Manche','Round'], tiebreak:['جولة فاصلة','Prolongation','Tie-breaker'], tieAdded:['تعادل! أضيفت جولة فاصلة','Égalité ! Manche en plus','Tie! Extra round added'],
    first:['أول من ضغط','Premier à buzzer','First to buzz'], steal:['فرصة سرقة النقطة','Vol de point','Steal chance'], passed:['نُقل الدور','Tour transféré','Turn passed'], random:['انتهى الوقت: اختيار عشوائي','Temps écoulé : tirage','Time up: random pick'],
    noAnswer:['لا إجابة','Sans réponse','No answer'], sec:['ثانية','s','s'], champion:['البطل','Champion','Champion'], draw:['تعادل','Égalité','Draw'],
    report:['صورة النتيجة','Image du résultat','Result image'], h_wbet:['ربح الرهان','Pari gagné','Bet won'], h_wlost:['خسر الرهان','Pari perdu','Bet lost'], newMatch:['مباراة جديدة','Nouvelle partie','New match'], fastest:['أسرع ضغطة','Buzz le plus rapide','Fastest buzz'], rounds:['الجولات','Manches','Rounds'],
    question:['السؤال','Question','Question'], answer:['الجواب','Réponse','Answer'], show:['أظهر','Voir','Show'], saved:['تم الحفظ','Enregistré','Saved'],
    modeBuzz:['سباق الجرس','Course au buzzer','Buzzer race'], modeChoice:['تحدي الاختيارات','Le défi des choix','Choice challenge'],
    sets:['مجموعاتي المحفوظة','Mes séries enregistrées','My saved sets'], setWord:['مجموعة','Série','Set'], save:['حفظ','Enregistrer','Save'], openSet:['فتح','Ouvrir','Open'], opened:['مفتوحة','Ouverte','Open now'],
    newSet:['➕ أسئلة جديدة','➕ Nouvelles questions','➕ New questions'], newSetSure:['تُحفظ الأسئلة الحالية وتبدأ قائمة فارغة ومباراة جديدة. متابعة؟','Les questions actuelles sont gardées ; liste vide et nouvelle partie. Continuer ?','Current questions are kept; you get an empty list and a new match. Continue?'],
    loadSure:['فتح هذه المجموعة يبدأ مباراة جديدة. متابعة؟','Ouvrir cette série démarre une nouvelle partie. Continuer ?','Opening this set starts a new match. Continue?'], delSure:['حذف نهائي للمجموعة:','Supprimer définitivement :','Delete permanently:'],
    endRound:['أنهِ الجولة أولاً','Terminez d’abord la manche','Finish the round first'], g_match:['المباراة','Partie','Match'], g_points:['النقاط','Points','Scoring'], g_anti:['منع الغش','Anti-triche','Anti-cheat'], antiBlur:['احتساب سحب الإشعارات مغادرةً','Compter la barre de notifications comme sortie','Count the notification shade as leaving'], antiBlurHelp:['أوقفه إن عوقبت الفرق ظلماً. تنبيه: عندها لا يُكشف مساعد عائم فوق الصفحة','À désactiver si des équipes sont pénalisées à tort. Un assistant flottant ne sera alors plus détecté','Turn off if teams are punished unfairly. A floating assistant will then go unnoticed'], allowNegHelp:['عند إيقافه لا يراهن فريق رصيده 0','Si désactivé, une équipe à 0 ne peut pas parier','When off, a team at 0 cannot bet'], newRoomSure:['يتغير رمز الغرفة وعلى كل الأجهزة الانضمام من جديد. متابعة؟','Le code change et tous les appareils devront rejoindre à nouveau. Continuer ?','The room code changes and every device must join again. Continue?'], endCave:['اخرج من مغارة التنين أولاً','Quittez d’abord la grotte','Leave the dragon’s cave first'], nothing:['اكتب سؤالاً أولاً','Écrivez d’abord une question','Write a question first'], saveFail:['تعذر الحفظ في هذا المتصفح','Enregistrement impossible','Could not save'],
    exportSets:['⬇️ نسخة احتياطية','⬇️ Sauvegarder','⬇️ Back up'], importSets:['⬆️ استرجاع','⬆️ Restaurer','⬆️ Restore'], badFile:['الملف غير صالح','Fichier non valide','Invalid file'],
    questions:['الأسئلة والأجوبة','Questions et réponses','Questions & answers'], editQ:['تعديل','Modifier','Edit'], done:['تم','Terminé','Done'],
    roundsCount:['عدد الجولات والأسئلة','Manches et questions','Rounds & questions'], qPh:['اكتب السؤال','Écrivez la question','Type the question'], aPh:['اكتب الجواب','Écrivez la réponse','Type the answer'], optPh:['الاختيار','Choix','Option'],
    markCorrect:['المس حروف الأجوبة الصحيحة (واحد أو أكثر)','Touchez les lettres des bonnes réponses (une ou plusieurs)','Tap the letters of the correct answers (one or more)'],
    noQForRound:['لا يوجد سؤال لهذه الجولة. اقرأه بصوتك أو أضفه.','Aucune question pour cette manche. Lisez-la ou ajoutez-la.','No question for this round. Read it aloud or add it.'],
    noQChoice:['أكمل سؤال هذه الجولة واختياراته أولاً.','Complétez d’abord la question et ses choix.','Fill in this round’s question and options first.'],
    needQ:['أكمل سؤال الجولة','Complétez la question de la manche','Complete the question for round'],
    answered:['أجاب','Réponses','Answered'], revealNow:['أظهر الجواب الآن','Montrer la réponse','Reveal now'], nobody:['لم يصب أحد','Personne n’a trouvé','Nobody got it'],
    youRight:['إجابة صحيحة!','Bonne réponse !','Correct!'], youWrong:['إجابة خاطئة','Mauvaise réponse','Wrong answer'], youNone:['لم تُجب','Pas de réponse','No answer'], picked:['تم اختيارك','Choix envoyé','Answer sent'],
    choiceSec:['مدة «تحدي الاختيارات» (ثانية)','Durée du défi des choix (s)','Choice challenge time (s)'], lobby:['امسحوا الرمز وانضموا','Scannez et rejoignez','Scan and join'],
    settings:['الإعدادات','Réglages','Settings'], history:['سجل الجولات','Historique','History'], empty:['لا توجد جولات بعد','Aucune manche','No rounds yet'],
    look:['اللغة والمظهر','Langue et thème','Language & theme'], timerRounds:['الوقت والجولات','Chrono et manches','Timer & rounds'], rules:['النقاط والقواعد','Points et règles','Points & rules'], soundScreen:['الصوت والشاشة','Son et écran','Sound & screen'],
    totalRounds:['عدد الجولات (0 = مفتوح)','Nombre de manches (0 = libre)','Total rounds (0 = open)'], timerOn:['مؤقت للضغط','Chrono pour buzzer','Buzz timer'], seconds:['مدته بالثواني','Durée (s)','Seconds'],
    autoTie:['جولة فاصلة عند التعادل','Prolongation si égalité','Tie-breaker on draw'], autoRandom:['اختيار عشوائي إذا لم يضغط أحد','Tirage si personne ne buzze','Random pick if nobody buzzes'],
    points:['نقاط الإجابة الصحيحة','Points par bonne réponse','Points per correct answer'], deduct:['خصم عند الخطأ','Pénalité si faux','Deduct on wrong'], penalty:['قيمة الخصم','Valeur de la pénalité','Penalty value'], allowNeg:['السماح بالنقاط السالبة','Scores négatifs permis','Allow negative scores'],
    stealOn:['سرقة النقطة بعد الخطأ','Vol de point après erreur','Steal after wrong answer'], stealSec:['مهلة السرقة (ثانية)','Temps pour voler (s)','Steal time (s)'],
    early:['عقوبة الاستعجال','Pénalité de faux départ','False-start penalty'], earlyHelp:['من يضغط قبل «اضغط!» يُحرم من الجولة','Buzzer avant le signal exclut de la manche','Buzzing before the signal locks you out'],
    reveal:['إظهار الجواب للجميع بعد الجولة','Montrer la réponse après la manche','Reveal answer after the round'],
    lastMult:['مضاعفة الجولة الأخيرة','Multiplicateur dernière manche','Last round multiplier'], multPen:['مضاعفة الخصم أيضاً','Multiplier aussi la pénalité','Multiply penalty too'],
    streakBonus:['مكافأة سلسلة الانتصارات (0 = بدون)','Bonus de série (0 = aucun)','Streak bonus (0 = off)'], streakFrom:['تبدأ من الفوز رقم','À partir de la victoire n°','Starting at win no.'],
    sound:['الأصوات','Sons','Sound'], volume:['مستوى الصوت','Volume','Volume'], awake:['إبقاء الشاشة مضاءة','Écran toujours allumé','Keep screen awake'],
    applause:['تصفيق','Bravo','Applause'], ding:['صح','Juste','Right'], buzzWrong:['خطأ','Faux','Wrong'], drum:['طبول','Tambour','Drums'],
    reset:['تصفير المباراة','Remettre à zéro','Reset match'], sure:['تصفير كل النقاط والسجل؟','Effacer scores et historique ?','Clear all scores and history?'],
    pickTeam:['اختر فريقك','Choisissez votre équipe','Pick your team'], busy:['محجوز','occupé','taken'], changeTeam:['تغيير الفريق','Changer d’équipe','Change team'],
    wait:['انتظر','Attendez','Wait'], waitSub:['بانتظار الحَكَم','En attente de l’arbitre','Waiting for the host'], dontPress:['لا تضغط بعد!','Pas encore !','Not yet!'], lockedOut:['أنت خارج هذه الجولة','Exclu de cette manche','Locked out this round'], sent:['تم الإرسال…','Envoyé…','Sent…'],
    youFirst:['أنت الأسرع!','Le plus rapide !','You were first!'], yourTurn:['دورك! أجب','À vous !','Your turn!'], isAnswering:['يجيب الآن','répond','is answering'],
    noHost:['هاتف التحكم غير متصل','Arbitre hors ligne','Host is offline'], tapSound:['المس الشاشة لتفعيل الصوت','Touchez pour activer le son','Tap to enable sound'],
    h_correct:['صحيحة','Correct','Correct'], h_wrong:['خاطئة','Faux','Wrong'], h_steal:['سرقة','Vol','Steal'], h_stealfail:['سرقة فاشلة','Vol raté','Failed steal'], h_early:['استعجال','Faux départ','False start'], h_zero:['لا إجابة','Sans réponse','No answer'], h_tie:['تعادل','Égalité','Draw'],
    antiCheat:['وضع منع الغش','Mode anti-triche','Anti-cheat mode'], antiHelp:['من يغادر الصفحة أثناء الجولة (ولو لفتح ذكاء اصطناعي) يُقصى منها','Quitter la page pendant la manche (même pour ouvrir une IA) exclut l’équipe','Leaving the page during a round (even to open an AI) locks the team out'],
    cheatPen:['نقاط تُخصم من المخالف','Points retirés au fautif','Points taken from the offender'], cheatPenHelp:['0 = إقصاء من الجولة فقط','0 = exclusion seule','0 = lock-out only'],
    susp:['نشاط غير عادي في فريق','Activité suspecte dans l’équipe','Unusual activity in team'], outRound:['خارج هذه الجولة','hors de cette manche','out for this round'],
    teamColor:['لون الفريق','Couleur de l’équipe','Team colour'],
    leftPage:['غادرتم الصفحة','Vous avez quitté la page','You left the page'], h_left:['غادر الصفحة','A quitté la page','Left the page'], seeScreen:['📺 السؤال في شاشة الجمهور','📺 Question sur l’écran public','📺 See the audience screen'],
    proThemes:["ثيمات احترافية", "Thèmes professionnels", "Professional themes"],
    siteThemes:["ثيمات الموقع", "Thèmes du site", "Site themes"],
    kind_a:["حيوانات", "Animaux", "Animals"],
    kind_m:["رجال", "Hommes", "Men"],
    kind_f:["نساء", "Femmes", "Women"],
    tab_hr:["الشعر", "Cheveux", "Hair"],
    tab_hc:["لون الشعر", "Couleur", "Hair colour"],
    tab_hj:["لون الحجاب", "Voile", "Veil colour"],
    tab_sk:["البشرة", "Peau", "Skin"],
    tab_ey:["العينين", "Yeux", "Eyes"],
    tab_bd:["اللحية", "Barbe", "Beard"],
    tab_er:["الأقراط", "Boucles", "Earrings"],
    tab_p:["الحركة", "Geste", "Action"],
    g_basic:["الأساسيات", "Essentiel", "Basics"],
    g_adv:["خيارات متقدمة", "Options avancées", "Advanced"],
    g_more:["أخرى", "Divers", "Other"],
    showQPhones:["إظهار الأسئلة على هواتف الفرق", "Questions sur les téléphones", "Show questions on team phones"],
    showQHelp:["في كل الأطوار. عند إيقافه يظهر السؤال في شاشة الجمهور فقط", "Dans tous les modes. Désactivé : écran public seulement", "In every mode. Off: audience screen only"],
    savedTeams:["فرقي المحفوظة", "Mes équipes", "My saved teams"],
    welcomeBack:["مرحباً بعودتكم", "Content de vous revoir", "Welcome back"],
    tab_pre:["شخصيات جاهزة", "Personnages", "Characters"],
    setupTitle:['جهزوا فريقكم','Préparez votre équipe','Set up your team'], teamName:['اسم الفريق','Nom de l’équipe','Team name'], ready:['جاهزون! ✓','Prêts ! ✓','Ready! ✓'], editTeam:['تعديل الاسم والشكل','Modifier nom et avatar','Edit name & avatar'],
    tab_a:['الحيوان','Animal','Pet'], tab_h:['القبعة','Chapeau','Hat'], tab_g:['النظارة','Lunettes','Glasses'], tab_c:['الملابس','Habits','Clothes'], tab_s:['الحذاء','Chaussures','Shoes'],
    toFirst:['أنتم في الصدارة!','Vous êtes en tête !','You are first!'], wentUp:['تقدمتم في الترتيب','Vous montez','You moved up'], wentDown:['تراجعتم في الترتيب','Vous descendez','You moved down'], matchStart:['بدأت المباراة!','C\'est parti !','Match on!'], goodLuck:['بالتوفيق 🍀','Bonne chance 🍀','Good luck 🍀'],
    wellDone:['أحسنتم!','Bravo !','Well done!'], hardLuck:['حظ أوفر','Pas de chance','Hard luck'], nextRound:['الجولة القادمة لكم','La prochaine est pour vous','The next one is yours'], ranking:['ترتيب الفرق','Classement','Ranking'], leads:['في الصدارة!','en tête !','in the lead!'],
    themes:['مظهر الموقع','Thème du site','Site theme'],
    th_classic:['أصلي','Original','Original'], th_neon:['نيون','Néon','Neon'], th_formal:['رسمي','Sobre','Formal'], th_gold:['ذهبي','Or','Gold']
  };
  const LANGS = ['ar', 'fr', 'en'];
  const C = { lang: 'ar', COLORS: ['#0284c7', '#e11d48', '#059669', '#7c3aed', '#ea580c', '#db2777', '#ca8a04', '#0891b2', '#4f46e5', '#65a30d'], TONES: ['classic', 'horn', 'chime', 'laser', 'whistle', 'metal'] };
  try { C.lang = localStorage.getItem('buzzer_lang') || 'ar'; } catch (e) {}

  C.$ = (id) => document.getElementById(id);
  C.t = (k) => (D[k] ? D[k][Math.max(0, LANGS.indexOf(C.lang))] : k);
  C.setLang = (l) => {
    C.lang = LANGS.indexOf(l) >= 0 ? l : 'ar';
    try { localStorage.setItem('buzzer_lang', C.lang); } catch (e) {}
    document.documentElement.lang = C.lang;
    document.documentElement.dir = C.lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = C.t(el.dataset.t); });
    document.title = C.t('appName');
  };
  C.el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  };
  const P = {
    edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>', bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 21h4"/>', gear:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>', qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 20h1"/>',
    undo:'<path d="M9 14 4 9l5-5M20 20v-7a4 4 0 0 0-4-4H4"/>', check:'<path d="m4 12 5 5L20 6"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', play:'<path d="M7 4v16l13-8z"/>',
    tv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>', phone:'<rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/>', users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6"/>',
    clap:'<path d="M8 13 5.500 9a1.400 1.400 0 0 1 2.400-1.400L11 12 7.500 6.500A1.400 1.400 0 0 1 10 5l4 6-2-3.500A1.400 1.400 0 0 1 14.400 6L18 12c2 4 1 7-2 9s-7 1-9-2l-3-4.500a1.400 1.400 0 0 1 2.300-1.500L8 15M18 3l-1 2M21 6l-2 1"/>',
    drum:'<ellipse cx="12" cy="11" rx="8" ry="3"/><path d="M4 11v6c0 1.700 3.600 3 8 3s8-1.300 8-3v-6M3 3l7 6M21 3l-7 6"/>', share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4M9 13l6 4"/>'
  };
  C.letters = () => (C.lang === 'ar' ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D']);
  C.icon = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>';
  C.icons = (root) => (root || document).querySelectorAll('[data-i]').forEach((el) => { el.insertAdjacentHTML('afterbegin', C.icon(el.dataset.i)); el.removeAttribute('data-i'); });

  // تنبيه منع الغش: يظهر في جهاز التحكم وشاشة الجمهور
  C.cheatBar = (el, names, pen) => {
    if (!el) return;
    el.hidden = !names.length;
    const text = names.length ? '🚨 ' + C.t('susp') + ' ' + names.join('، ') + ' · ' + C.t('outRound') + (pen ? ' (−' + pen + ')' : '') : '';
    if (el.textContent !== text) el.textContent = text;
  };
  C.toast = (msg) => {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const el = C.el('div', 'toast', msg);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  };
  C.url = (page, room) => new URL(page + '?room=' + room, location.href).href;
  // يحوّل عقدة teams القادمة من Firebase (قد تكون مصفوفة) إلى قائمة مرتبة
  C.teamList = (view) => Object.keys((view && view.teams) || {}).filter((k) => view.teams[k]).map((k) => Object.assign({ n: Number(k) }, view.teams[k]));

  let audio = null;
  C.audio = () => {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      Sounds.prepare(audio);
    } catch (e) {}
    return audio;
  };
  C.audioReady = () => !!audio && audio.state === 'running';
  C.listenSfx = (room) => {
    let last = '';
    Net.room(room, 'sfx').on('value', (s) => {
      const e = s.val();
      if (!e || e.id === last) return;
      last = e.id;
      const delay = e.at - Net.now();
      if (delay > -1500 && audio) Sounds.play(audio, e.name, 1, delay / 1000);
    }, Net.denied);
  };
  C.awake = () => { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(() => {}); };

  // ---------- تقرير المباراة كصورة ----------
  C.report = (data) => {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1350;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, '#1d2358'); bg.addColorStop(1, '#0a0e23');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    g.textAlign = 'center';
    g.direction = C.lang === 'ar' ? 'rtl' : 'ltr';
    const text = (s, y, size, color) => { g.font = '900 ' + size + 'px system-ui, Tahoma, Arial'; g.fillStyle = color; g.fillText(s, 540, y, 980); };
    const ranked = data.teams.slice().sort((a, b) => b.score - a.score);
    const tie = ranked.length > 1 && ranked[0].score === ranked[1].score;
    text(C.t('appName'), 110, 54, '#ffc83d');
    text('🏆', 290, 140, '#fff');
    text(tie ? C.t('draw') : C.t('champion'), 385, 44, '#a5aed0');
    text(tie ? ranked.filter((x) => x.score === ranked[0].score).map((x) => x.name).join(' · ') : ranked[0].name, 480, 82, '#fff');
    ranked.forEach((tm, i) => {
      const step = Math.min(100, 630 / ranked.length), bh = step * .84, y = 550 + i * step, base = y + bh * .68;
      g.fillStyle = tm.color; g.beginPath(); g.rect(90, y, 900, bh); g.fill();
      g.font = '900 ' + Math.min(42, bh * .6) + 'px system-ui, Tahoma, Arial'; g.fillStyle = '#fff';
      g.textAlign = 'left'; g.direction = 'ltr'; g.fillText((i + 1) + '.', 120, base); g.direction = C.lang === 'ar' ? 'rtl' : 'ltr';
      g.textAlign = 'center'; g.fillText(tm.name, 540, base, 580);
      g.textAlign = 'right'; g.direction = 'ltr'; g.fillText(String(tm.score), 960, base);
      g.textAlign = 'center'; g.direction = C.lang === 'ar' ? 'rtl' : 'ltr';
    });
    if (data.fastest && data.fastest.name) text(C.t('fastest') + ': ' + data.fastest.name + ' (' + data.fastest.time + ' ' + C.t('sec') + ')', 1220, 38, '#ffc83d');
    text(C.t('rounds') + ': ' + data.rounds, 1290, 34, '#a5aed0');
    return c;
  };
  C.shareReport = (data) => {
    C.report(data).toBlob((blob) => {
      const file = new File([blob], 'quiz-result.png', { type: 'image/png' });
      const download = () => {
        const a = C.el('a');
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
      };
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') download(); });
      } else download();
    });
  };
  window.C = C;
})();

// ---------- ملف ناقص في الرفع: نبيّنه بدل أن يتعطل الموقع في صمت ----------
addEventListener('error', (e) => {
  const s = e.target;
  if (!s || s.tagName !== 'SCRIPT' || !s.src || new URL(s.src, location.href).origin !== location.origin) return;
  const name = s.src.split('?')[0].split('/').pop();
  const bar = document.createElement('div');
  bar.className = 'missing'; bar.dir = 'auto';
  bar.textContent = ({ ar: 'ملف ناقص في الموقع: ', fr: 'Fichier manquant : ', en: 'Missing file: ' }[document.documentElement.lang] || 'Missing file: ') + name;
  (document.body || document.documentElement).appendChild(bar);
}, true);

// ---------- النوافذ السفلية: خط سحب، وقفل تمرير الخلفية ----------
(function () {
  const root = document.documentElement;
  const OPEN = '.sheet:not([hidden]), #ai:not([hidden]), #xsheet';
  const PANEL = '.sheet > div, #ai .box';
  const HEAD = '.grab, .sheet header, #ai .hd';

  function scan() {
    document.querySelectorAll(PANEL).forEach((p) => {
      if (p.querySelector(':scope > .grab')) return;
      const g = document.createElement('div');
      g.className = 'grab'; g.setAttribute('aria-hidden', 'true');
      g.appendChild(document.createElement('i'));
      p.prepend(g);
    });
    // النافذة المغلقة ترجع لحجمها العادي في المرة القادمة
    document.querySelectorAll('.sheet[hidden] > .tall, #ai[hidden] .tall').forEach((p) => p.classList.remove('tall'));
    root.classList.toggle('locked', !!document.querySelector(OPEN));
  }
  new MutationObserver(scan).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('DOMContentLoaded', scan);

  // السحب داخل النافذة لا يصل أبداً إلى الصفحة التي خلفها
  let tx = 0, ty = 0;
  document.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!root.classList.contains('locked') || e.touches.length > 1) return;
    const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
    tx += dx; ty += dy;
    const top = e.target.closest && e.target.closest(OPEN);
    if (!top) { if (e.cancelable) e.preventDefault(); return; }
    const sideways = Math.abs(dx) > Math.abs(dy);
    for (let n = e.target; n && n.nodeType === 1; n = n.parentNode) {
      const s = getComputedStyle(n);
      if (sideways) {
        if (n.tagName === 'INPUT' || (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth)) return;
      } else if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) {
        if (dy > 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return;
      }
      if (n === top) break;
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  // سحب الخط أو رأس النافذة: للأعلى تكبر، وللأسفل تصغر أو تُغلق
  let drag = null;
  document.addEventListener('pointerdown', (e) => {
    const head = e.target.closest && e.target.closest(HEAD);
    if (!head || e.target.closest('button, input, select, a') || e.button > 0) return;
    const panel = head.closest(PANEL);
    if (!panel) return;
    drag = { panel, y: e.clientY, t: e.timeStamp, h: panel.offsetHeight, d: 0, id: e.pointerId };
    panel.classList.add('dragging');
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.d = e.clientY - drag.y;
    const p = drag.panel;
    if (drag.d >= 0) { p.style.translate = '0 ' + drag.d + 'px'; p.style.height = ''; p.style.maxHeight = ''; }
    else if (!p.classList.contains('tall')) { p.style.translate = ''; p.style.height = p.style.maxHeight = Math.min(innerHeight, drag.h - drag.d) + 'px'; }
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { panel: p, d, h, t } = drag;
    const fast = Math.abs(d) / Math.max(1, e.timeStamp - t) > .6;
    drag = null;
    p.classList.remove('dragging');
    p.style.translate = p.style.height = p.style.maxHeight = '';
    if (e.type === 'pointercancel') return;
    if (d < -40) p.classList.add('tall');
    else if (p.classList.contains('tall') && d > 60 && d < h * .5) p.classList.remove('tall');
    else if (d > h * .25 || (fast && d > 50)) {
      const x = p.querySelector('[data-close]');
      if (x) x.click();
    }
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
