/* Sweden Quiz - plain JavaScript, no libraries. */
(function () {
  'use strict';

  var QUESTIONS_PER_QUIZ = 25;
  var params = new URLSearchParams(location.search);
  // ?t=5 shortens the timer (for testing only). Default 20 seconds.
  var SECONDS = Math.max(1, Math.min(60, parseInt(params.get('t'), 10) || 20));
  var PAUSE_AFTER_ANSWER_MS = 1400;
  var STORE_SEEN = 'swedenQuiz.seen.v1';   // { questionId: timesShown }
  var STORE_STATS = 'swedenQuiz.stats.v1'; // { quizzes, best, last }

  var bank = [];
  var quiz = null;     // { items, index, score, answers }
  var timer = null;    // { start, raf, timeout }

  var $ = function (id) { return document.getElementById(id); };

  // ---------- storage ----------
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v || fallback; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
  }

  // ---------- helpers ----------
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function show(screenId) {
    ['screen-start', 'screen-quiz', 'screen-result'].forEach(function (id) {
      $(id).classList.toggle('active', id === screenId);
    });
    window.scrollTo(0, 0);
  }

  // Pick questions: never-seen first (random order), then least-seen.
  function pickQuestions(n) {
    var seen = load(STORE_SEEN, {});
    var groups = {};
    bank.forEach(function (q) {
      var c = seen[q.id] || 0;
      (groups[c] = groups[c] || []).push(q);
    });
    var counts = Object.keys(groups).map(Number).sort(function (a, b) { return a - b; });
    var picked = [];
    for (var i = 0; i < counts.length && picked.length < n; i++) {
      picked = picked.concat(shuffle(groups[counts[i]]).slice(0, n - picked.length));
    }
    return shuffle(picked);
  }

  function markSeen(id) {
    var seen = load(STORE_SEEN, {});
    seen[id] = (seen[id] || 0) + 1;
    save(STORE_SEEN, seen);
  }

  // ---------- start screen ----------
  function renderStats() {
    var seen = load(STORE_SEEN, {});
    var seenCount = bank.filter(function (q) { return seen[q.id]; }).length;
    var stats = load(STORE_STATS, { quizzes: 0, best: null, last: null });
    var html = bank.length + ' questions in the bank · ' + seenCount + ' seen so far';
    if (stats.quizzes) {
      html += '<br>Quizzes played: ' + stats.quizzes +
        ' · Best: ' + stats.best + ' / ' + QUESTIONS_PER_QUIZ +
        ' · Last: ' + stats.last + ' / ' + QUESTIONS_PER_QUIZ;
    }
    $('stats').innerHTML = html;
    $('btn-reset').hidden = !(seenCount || stats.quizzes);
  }

  // ---------- quiz flow ----------
  function startQuiz() {
    var items = pickQuestions(QUESTIONS_PER_QUIZ);
    quiz = { items: items, index: 0, score: 0, answers: [] };
    show('screen-quiz');
    showQuestion();
  }

  function showQuestion() {
    var q = quiz.items[quiz.index];
    markSeen(q.id);
    $('q-progress').textContent = (quiz.index + 1) + ' / ' + quiz.items.length;
    $('q-category').textContent = q.c;
    $('q-score').textContent = 'Score ' + quiz.score;
    $('q-text').textContent = q.q;
    $('feedback').textContent = '';
    $('feedback').className = 'feedback';

    var options = shuffle([q.a, q.w[0], q.w[1]]);
    var box = $('options');
    box.innerHTML = '';
    options.forEach(function (text) {
      var b = document.createElement('button');
      b.className = 'option';
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', function () { answer(text, b); });
      box.appendChild(b);
    });
    startTimer();
  }

  function startTimer() {
    stopTimer();
    var bar = $('timer-bar'), txt = $('timer-text');
    var start = performance.now();
    var total = SECONDS * 1000;
    timer = { start: start };
    bar.style.width = '100%';
    txt.textContent = SECONDS;
    function tick(now) {
      var left = Math.max(0, total - (now - start));
      bar.style.width = (left / total * 100) + '%';
      txt.textContent = Math.ceil(left / 1000);
      bar.classList.toggle('warn', left <= 10000 && left > 5000);
      bar.classList.toggle('danger', left <= 5000);
      txt.classList.toggle('danger', left <= 5000);
      if (left <= 0) { timeUp(); return; }
      timer.raf = requestAnimationFrame(tick);
    }
    timer.raf = requestAnimationFrame(tick);
    // Backup in case animation frames pause (e.g. screen off): based on wall time.
    timer.deadline = Date.now() + total;
    timer.interval = setInterval(function () {
      if (Date.now() >= timer.deadline) timeUp();
    }, 250);
  }

  function stopTimer() {
    if (!timer) return;
    cancelAnimationFrame(timer.raf);
    clearInterval(timer.interval);
    timer = null;
  }

  function lockOptions(chosenText) {
    var q = quiz.items[quiz.index];
    Array.prototype.forEach.call($('options').children, function (b) {
      b.disabled = true;
      if (b.textContent === q.a) b.classList.add('correct');
      else if (b.textContent === chosenText) b.classList.add('wrong');
      else b.classList.add('dim');
    });
  }

  function answer(text) {
    if (!timer) return; // already answered or timed out
    stopTimer();
    var q = quiz.items[quiz.index];
    var ok = text === q.a;
    if (ok) quiz.score++;
    quiz.answers.push({ q: q, chosen: text, ok: ok });
    lockOptions(text);
    var fb = $('feedback');
    fb.textContent = ok ? 'Correct! +1' : 'Wrong – 0 points';
    fb.className = 'feedback ' + (ok ? 'good' : 'bad');
    $('q-score').textContent = 'Score ' + quiz.score;
    setTimeout(next, PAUSE_AFTER_ANSWER_MS);
  }

  function timeUp() {
    if (!timer) return;
    stopTimer();
    $('timer-bar').style.width = '0%';
    $('timer-text').textContent = '0';
    var q = quiz.items[quiz.index];
    quiz.answers.push({ q: q, chosen: null, ok: false });
    lockOptions(null);
    var fb = $('feedback');
    fb.textContent = "Time's up – 0 points";
    fb.className = 'feedback bad';
    setTimeout(next, PAUSE_AFTER_ANSWER_MS);
  }

  function next() {
    if (!quiz) return;
    quiz.index++;
    if (quiz.index < quiz.items.length) showQuestion();
    else finish();
  }

  function finish() {
    var total = quiz.items.length;
    var s = quiz.score;
    var stats = load(STORE_STATS, { quizzes: 0, best: null, last: null });
    stats.quizzes++;
    stats.last = s;
    stats.best = stats.best === null ? s : Math.max(stats.best, s);
    save(STORE_STATS, stats);

    $('final-score').textContent = s + ' / ' + total;
    var pct = s / total;
    $('final-msg').textContent =
      pct === 1 ? 'Perfect! Lysande!' :
      pct >= 0.8 ? 'Excellent – you know Sweden well!' :
      pct >= 0.6 ? 'Good job! Bra jobbat!' :
      pct >= 0.4 ? 'Not bad – keep practising.' :
      'A good start. Try again!';

    var list = $('review-list');
    list.innerHTML = '';
    quiz.answers.forEach(function (a) {
      var li = document.createElement('li');
      var mark = document.createElement('span');
      mark.className = a.ok ? 'ok' : 'no';
      mark.textContent = a.ok ? '✓ ' : '✗ ';
      li.appendChild(mark);
      li.appendChild(document.createTextNode(a.q.q));
      var ans = document.createElement('div');
      ans.className = 'ans';
      ans.textContent = 'Answer: ' + a.q.a + (a.ok ? '' : (a.chosen ? ' · You chose: ' + a.chosen : ' · No answer'));
      li.appendChild(ans);
      list.appendChild(li);
    });
    quiz = null;
    show('screen-result');
  }

  function quit() {
    if (!confirm('Quit this quiz? Your score will not be saved.')) return;
    stopTimer();
    quiz = null;
    goHome();
  }

  function goHome() {
    renderStats();
    show('screen-start');
  }

  // ---------- init ----------
  $('btn-start').addEventListener('click', startQuiz);
  $('btn-again').addEventListener('click', startQuiz);
  $('btn-home').addEventListener('click', goHome);
  $('btn-quit').addEventListener('click', quit);
  $('btn-reset').addEventListener('click', function () {
    if (!confirm('Reset which questions you have seen and your scores?')) return;
    localStorage.removeItem(STORE_SEEN);
    localStorage.removeItem(STORE_STATS);
    renderStats();
  });

  fetch('questions.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      bank = data;
      $('btn-start').disabled = false;
      $('btn-start').textContent = 'Start quiz';
      renderStats();
    })
    .catch(function () {
      $('btn-start').textContent = 'Could not load questions';
    });

  // ---------- install button ----------
  // Chrome/Edge on Android fire "beforeinstallprompt" when the app can be installed.
  // Other browsers (e.g. Safari on iPhone) never do, so we show written steps instead.
  var installEvent = null;
  var isInstalled = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
  if (!isInstalled) $('install-help').hidden = false;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    installEvent = e;
    $('btn-install').hidden = false;
  });
  $('btn-install').addEventListener('click', function () {
    if (!installEvent) return;
    installEvent.prompt();
    installEvent.userChoice.then(function () {
      installEvent = null;
      $('btn-install').hidden = true;
    });
  });
  window.addEventListener('appinstalled', function () {
    $('btn-install').hidden = true;
    $('install-help').hidden = true;
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode unavailable */ });
  }
})();
