/* Strength Circuit lab · Week 5 · Which muscles do the work? */
(function () {
  var root = document.querySelector('.mslab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  var MUSCLES = ['shoulders', 'chest', 'back', 'core', 'arms', 'legs'];
  var NAMES = { shoulders: 'shoulders', chest: 'chest', back: 'back', core: 'core', arms: 'arms', legs: 'legs' };
  var EX = {
    pushups: {
      name: 'push-ups', muscles: ['chest', 'shoulders', 'arms', 'core'],
      kind: 'That’s <strong>strength</strong> — one big push of force, over and over.',
      why: 'Pushing the floor away takes force from your chest, shoulders, and arms — and your core holds your body in one straight line the whole time.',
      cue: 'Form cue: keep your body straight like a board — no sagging hips.'
    },
    squats: {
      name: 'squats', muscles: ['legs', 'core'],
      kind: 'That’s <strong>strength</strong> — force to lift your own body weight.',
      why: 'Your leg and hip muscles make the force that pushes you up, and your core keeps you balanced on the way.',
      cue: 'Form cue: stand up and sit back down with no hands — just like your 10-squat challenge.'
    },
    plank: {
      name: 'a plank', muscles: ['core', 'shoulders', 'back'],
      kind: 'That’s <strong>endurance</strong> — how long a muscle can work before it gets tired.',
      why: 'A plank isn’t one big push — it’s a long, quiet hold. Your core, shoulders, and back all work together to keep you stable.',
      cue: 'Form cue: flat back, tight middle — don’t let your hips drop.'
    },
    bars: {
      name: 'the playground bars', muscles: ['arms', 'shoulders', 'back'],
      kind: 'That’s strength <em>and</em> endurance — force to grip and pull, endurance to keep hanging on.',
      why: 'Hanging and climbing make your arms, shoulders, and back do the lifting — that’s real upper-body training, no gym needed.',
      cue: 'Form cue: grip tight and keep your shoulders active — don’t just dangle.'
    },
    chores: {
      name: 'carrying groceries', muscles: ['arms', 'back', 'core'],
      kind: 'That’s <strong>endurance</strong> — carrying something heavy for a long time.',
      why: 'The bags hang from your arms, your back keeps you tall, and your core stops you from tipping sideways. Chores count as real strength training.',
      cue: 'Form cue: stand tall — good posture makes the carry safer and stronger.'
    }
  };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var exBtns = $$('.mslab-ex'), mBtns = $$('.mslab-m'),
      check = $('.mslab-check'), fb = $('.mslab-fb'), done = $('.mslab-done'),
      score = $('.mslab-score'), resetBtn = $('.mslab-reset');
  var zones = {};
  MUSCLES.forEach(function (m) { zones[m] = $('#msZ-' + m); });

  var exId = null, picked = {}, mastered = {}, busy = false, raf = null;

  function zoneClass(m, cls) {
    zones[m].setAttribute('class', 'mslab-zone' + (cls ? ' ' + cls : ''));
    zones[m].style.opacity = '';
  }
  function clearZones() { MUSCLES.forEach(function (m) { zoneClass(m, ''); }); }
  function pickedList() { return MUSCLES.filter(function (m) { return picked[m]; }); }
  function names(list) {
    var n = list.map(function (m) { return NAMES[m]; });
    if (n.length === 1) return n[0];
    return n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  function updateScore() {
    var n = Object.keys(mastered).length;
    score.textContent = 'Exercises mastered: ' + n + ' of 5';
    if (n >= 5) done.style.display = 'block';
  }
  function syncCheck() {
    check.disabled = !(exId && pickedList().length > 0) || busy;
  }

  exBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      exBtns.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      exId = b.dataset.ex;
      picked = {};
      mBtns.forEach(function (m) { m.disabled = false; m.setAttribute('aria-pressed', 'false'); });
      clearZones();
      fb.className = 'mslab-fb';
      fb.innerHTML = 'Now predict: tap every muscle group you think ' + EX[exId].name + (exId === 'plank' || exId === 'chores' ? ' makes' : ' make') + ' work — then press CHECK.';
      syncCheck();
    });
  });

  mBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!exId || busy) return;
      var m = b.dataset.m;
      picked[m] = !picked[m];
      b.setAttribute('aria-pressed', picked[m] ? 'true' : 'false');
      zoneClass(m, picked[m] ? 'pick' : '');
      syncCheck();
    });
  });

  check.addEventListener('click', function () {
    if (!exId || busy) return;
    busy = true; syncCheck();
    var ex = EX[exId];
    var guess = pickedList();
    var actual = ex.muscles;
    var missed = actual.filter(function (m) { return !picked[m]; });
    var extra = guess.filter(function (m) { return actual.indexOf(m) < 0; });
    var perfect = missed.length === 0 && extra.length === 0;

    /* paint the answer */
    MUSCLES.forEach(function (m) {
      if (actual.indexOf(m) >= 0) zoneClass(m, 'on');
      else if (picked[m]) zoneClass(m, 'miss');
      else zoneClass(m, '');
    });

    function finish() {
      var msg;
      if (perfect) {
        mastered[exId] = true;
        exBtns.forEach(function (b) { if (b.dataset.ex === exId) b.classList.add('msdone-ex'); });
        msg = '💪 Perfect prediction! ' + ex.why + ' ' + ex.kind + ' ' + ex.cue;
      } else if (missed.length && extra.length) {
        msg = '🧠 Partly right! You missed your ' + names(missed) + ', and your ' + names(extra) + ' mostly get a rest here. ' + ex.why + ' Fix your prediction and check again.';
      } else if (missed.length) {
        msg = '🔍 So close — you found ' + (actual.length - missed.length) + ' of ' + actual.length + ', but you missed your ' + names(missed) + '. ' + ex.why + ' Add the green muscles and check again.';
      } else {
        msg = '🤔 You got all the right ones — plus a few extras. Your ' + names(extra) + ' mostly get a rest during ' + ex.name + '. ' + ex.kind + ' Un-tap the extras and check again.';
      }
      fb.innerHTML = msg;
      fb.className = 'mslab-fb' + (perfect ? ' hit' : '');
      updateScore();
      busy = false; syncCheck();
    }

    if (reduce) { finish(); return; }
    /* pulse the working muscles for ~1.1s */
    var t0 = null, ms = 1100;
    (function step(t) {
      if (!t0) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      var o = 0.55 + 0.45 * Math.abs(Math.sin(q * Math.PI * 3));
      actual.forEach(function (m) { zones[m].style.opacity = o; });
      if (q < 1) raf = requestAnimationFrame(step);
      else { actual.forEach(function (m) { zones[m].style.opacity = ''; }); finish(); }
    })(performance.now());
  });

  resetBtn.addEventListener('click', function () {
    if (raf) cancelAnimationFrame(raf);
    busy = false; exId = null; picked = {}; mastered = {};
    exBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); b.classList.remove('msdone-ex'); });
    mBtns.forEach(function (b) { b.disabled = true; b.setAttribute('aria-pressed', 'false'); });
    clearZones();
    fb.className = 'mslab-fb';
    fb.innerHTML = 'Pick an exercise to start.';
    done.style.display = 'none';
    updateScore();
    syncCheck();
  });

  updateScore();
})();
