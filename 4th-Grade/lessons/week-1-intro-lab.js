/* Power-Up Planner lab · Week 1 · Why PE Matters */
(function () {
  var root = document.querySelector('.w1lab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Each activity: target body readings + an outcome ('up'/'flat'/'down') + a why tied to the lesson */
  var acts = {
    walk:  { bpm: 112, mood: 72, focus: 76, out: 'up',
      why: 'Walking counts! Any movement that makes your body work and use energy is physical activity. Your heart sped up, your lungs pulled in extra oxygen, and that extra blood flow means you walk into class with your brain already in gear.' },
    car:   { bpm: 74, mood: 48, focus: 42, out: 'flat',
      why: 'Riding in the car is resting mode — your heart just squeezes and relaxes about once every second, same as sitting on the couch. Nothing wrong with resting, but no movement means no endorphin boost and no extra blood flow to wake up your brain.' },
    jacks: { bpm: 152, mood: 80, focus: 80, out: 'up',
      why: 'Top gear before breakfast! Jumping is weight-bearing, so it signals your bones to grow denser — and your heart is a muscle, so hard work like this makes it stronger. The endorphins your brain releases can keep your mood lifted for hours.' },
    tag:   { bpm: 160, mood: 90, focus: 85, out: 'up',
      why: 'During hard play your heart can speed up to nearly double its resting rate, pushing extra oxygen to your working muscles — and your brain gets more blood flow too. That is why kids often focus better in class right after recess.' },
    bench: { bpm: 76, mood: 50, focus: 46, out: 'flat',
      why: 'Watching isn’t moving — your body stayed in resting mode, so the readings barely budged. Remember: PE isn’t only for star athletes. Every body needs movement, and the goal is just to move in ways that feel good to YOU.' },
    dance: { bpm: 142, mood: 88, focus: 80, out: 'up',
      why: 'Dancing totally counts — physical activity is any movement that uses energy, way more than just sports. Your brain released endorphins, natural mood boosters that can leave you feeling calmer and happier for hours afterward.' },
    tv:    { bpm: 70, mood: 42, focus: 34, out: 'down',
      why: 'After a long sit, your focus actually drifts DOWN — your heart is in its slowest gear and no fresh burst of blood flow is reaching your brain. Starting homework straight off the couch is the hard way to do it. Try a quick move break first!' },
    dog:   { bpm: 114, mood: 78, focus: 78, out: 'up',
      why: 'A walk before homework is a secret weapon: your heart shifts up a gear, your lungs grab extra oxygen, and the boost in blood flow makes it easier to pay attention when you sit down. Exercise also burns off the tension from a tough day.' },
    stretch: { bpm: 88, mood: 70, focus: 70, out: 'up',
      why: 'Gentle movement still counts! Even pro athletes like Simone Biles stretch or walk on rest days, because light movement keeps their minds sharp and their stress low. Your heart lifted a little, and so did your mood and focus.' }
  };
  var state = { bpm: 75, mood: 55, focus: 55 };
  var moment = null, act = null, pred = null, busy = false, tried = {}, momentsTried = {};

  var runBtn = $('.w1lab-run'), fb = $('.w1lab-fb'), done = $('.w1lab-done'),
      score = $('.w1lab-score'), resetBtn = $('.w1lab-reset'), emptyMsg = $('.w1lab-empty'),
      heart = $('#w1labHeart'), glow = $('#w1labGlow'), mouth = $('#w1labMouth'),
      needle = $('#w1labNeedle'), bpmTxt = $('#w1labBpm'),
      moodBar = $('#w1labMoodBar'), focusBar = $('#w1labFocusBar');

  var MOUTHS = {
    smile: 'M146 128 Q160 142 174 128',
    flat: 'M148 132 L172 132',
    frown: 'M146 136 Q160 126 174 136'
  };

  function render() {
    /* dial: 60–180 bpm maps to -80..+80 degrees */
    var a = -80 + (Math.max(60, Math.min(180, state.bpm)) - 60) / 120 * 160;
    needle.setAttribute('transform', 'rotate(' + a.toFixed(1) + ' 380 170)');
    bpmTxt.textContent = Math.round(state.bpm) + ' beats/min';
    moodBar.setAttribute('width', (state.mood / 100 * 240).toFixed(1));
    focusBar.setAttribute('width', (state.focus / 100 * 240).toFixed(1));
    glow.setAttribute('opacity', (0.08 + state.focus / 100 * 0.42).toFixed(2));
    mouth.setAttribute('d', state.mood > 62 ? MOUTHS.smile : state.mood >= 45 ? MOUTHS.flat : MOUTHS.frown);
  }

  /* continuous heartbeat pulse, speed follows current bpm */
  if (!reduce) {
    (function beat(t) {
      var period = 60000 / Math.max(50, state.bpm);
      var q = (t % period) / period;
      var s = 1 + 0.12 * Math.max(0, Math.sin(q * Math.PI * 2));
      heart.setAttribute('transform', 'translate(160 215) scale(' + s.toFixed(3) + ') translate(-160 -215)');
      requestAnimationFrame(beat);
    })(0);
  }

  function enableRun() { runBtn.disabled = !(moment && act && pred) || busy; }

  $$('.w1lab-m').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      $$('.w1lab-m').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      moment = b.getAttribute('data-m');
      act = null;
      $$('.w1lab-a').forEach(function (o) {
        o.setAttribute('aria-pressed', 'false');
        o.className = 'w1lab-a' + (o.getAttribute('data-m') === moment ? ' on' : '');
      });
      emptyMsg.style.display = 'none';
      enableRun();
    });
  });

  $$('.w1lab-a').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      $$('.w1lab-a').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      act = b.getAttribute('data-act');
      enableRun();
    });
  });

  $$('.w1lab-p').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      $$('.w1lab-p').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pred = b.getAttribute('data-p');
      enableRun();
    });
  });

  function finish(a) {
    var hit = pred === a.out;
    var predLine = hit
      ? '✅ <strong>Your prediction was right!</strong> '
      : '🤔 <strong>Not what you predicted</strong> — here’s why. ';
    fb.innerHTML = predLine + a.why;
    fb.className = 'w1lab-fb' + (hit ? ' good' : '');
    tried[act] = true; momentsTried[moment] = true;
    var n = Object.keys(tried).length;
    score.textContent = 'Choices tested: ' + n + ' of 9 · Moments visited: ' + Object.keys(momentsTried).length + ' of 3';
    if (n >= 5 && Object.keys(momentsTried).length >= 3) done.style.display = 'block';
    busy = false;
    enableRun();
  }

  runBtn.addEventListener('click', function () {
    if (!moment || !act || !pred || busy) return;
    busy = true; runBtn.disabled = true;
    var a = acts[act];
    var from = { bpm: state.bpm, mood: state.mood, focus: state.focus };
    if (reduce) { state.bpm = a.bpm; state.mood = a.mood; state.focus = a.focus; render(); finish(a); return; }
    var ms = 1100, t0 = null;
    (function step(t) {
      if (t0 === null) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      var e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; /* easeInOut */
      state.bpm = from.bpm + (a.bpm - from.bpm) * e;
      state.mood = from.mood + (a.mood - from.mood) * e;
      state.focus = from.focus + (a.focus - from.focus) * e;
      render();
      if (q < 1) requestAnimationFrame(step); else finish(a);
    })(performance.now());
  });

  resetBtn.addEventListener('click', function () {
    if (busy) return;
    tried = {}; momentsTried = {}; moment = null; act = null; pred = null;
    state.bpm = 75; state.mood = 55; state.focus = 55;
    $$('.w1lab-m, .w1lab-p').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    $$('.w1lab-a').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); o.className = 'w1lab-a'; });
    emptyMsg.style.display = '';
    fb.innerHTML = 'Pick a moment, an activity, and a prediction — then press RUN IT.';
    fb.className = 'w1lab-fb';
    score.textContent = 'Choices tested: 0 of 9 · Moments visited: 0 of 3';
    done.style.display = 'none';
    render();
    enableRun();
  });

  render();
  if (reduce) heart.setAttribute('transform', 'translate(160 215) scale(1) translate(-160 -215)');
})();
