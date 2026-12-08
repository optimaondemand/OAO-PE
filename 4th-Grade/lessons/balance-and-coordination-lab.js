/* Balance Challenge Lab · Unit 1.15 · Balance & Coordination */
(function () {
  var root = document.querySelector('.bclab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var pick = { stance: null, eyes: null, mode: null, pred: null };
  var tried = {}, right = 0, total = 0, busy = false;

  var tryBtn = $('.bclab-try'), fb = $('.bclab-fb'), done = $('.bclab-done'),
      score = $('.bclab-score'), kid = $('#bclabKid'),
      eyesOpen = $('#bclabEyesOpen'), eyesClosed = $('#bclabEyesClosed'),
      footDown = $('#bclabFootDown'), footUp = $('#bclabFootUp'),
      meterFill = $('#bclabMeterFill'), wobLines = $('#bclabWob'),
      mouth = $('#bclabMouth');

  var PIVOT_X = 400, PIVOT_Y = 352;

  function ready() { return pick.stance && pick.eyes && pick.mode && pick.pred; }

  function updateFigure() {
    if (eyesOpen && eyesClosed) {
      eyesOpen.style.display = (pick.eyes === 'closed') ? 'none' : '';
      eyesClosed.style.display = (pick.eyes === 'closed') ? '' : 'none';
    }
    if (footDown && footUp) {
      footUp.style.display = (pick.stance === 'one') ? '' : 'none';
      footDown.style.display = (pick.stance === 'one') ? 'none' : '';
    }
  }

  root.querySelectorAll('.bclab-opt').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      var g = b.dataset.g;
      root.querySelectorAll('.bclab-opt[data-g="' + g + '"]').forEach(function (o) {
        o.setAttribute('aria-pressed', 'false');
      });
      b.setAttribute('aria-pressed', 'true');
      pick[g] = b.dataset.v;
      updateFigure();
      tryBtn.disabled = !ready();
    });
  });

  function difficulty() {
    var d = 0;
    if (pick.stance === 'one') d += 2;
    if (pick.eyes === 'closed') d += 2;
    if (pick.mode === 'moving') d += 1;
    return d; /* 0–5 */
  }

  function explain(d, steady) {
    var parts = [];
    if (pick.stance === 'one') {
      parts.push('One foot means a tiny base of support, so your core has to work extra hard to be that steady pole');
    } else {
      parts.push('Two feet give you a wide, solid base, so your core barely has to fight');
    }
    if (pick.eyes === 'closed') {
      parts.push('with your eyes closed, one of your three balance systems is switched off — your inner ear and muscle sensors have to do all the work alone');
    } else {
      parts.push('with your eyes open, all three systems — eyes, inner ear, and muscle sensors — are on the job together');
    }
    if (pick.mode === 'moving') {
      parts.push('and walking the line is dynamic balance: staying steady while moving, which is harder than holding still');
    } else {
      parts.push('and holding still is static balance — your systems only have to fix small wobbles, not a moving body');
    }
    return parts.join('; ') + '.';
  }

  function run() {
    if (!ready() || busy) return;
    busy = true; tryBtn.disabled = true;
    var d = difficulty();
    var steady = d <= 1;
    var amp = steady ? 2.5 : (d <= 3 ? 8 : 14);
    meterFill.setAttribute('width', 24 + d * 22);
    meterFill.setAttribute('fill', steady ? '#76C043' : (d <= 3 ? '#F78F1E' : '#A53E97'));
    wobLines.style.opacity = steady ? 0 : 1;
    if (mouth) mouth.setAttribute('d', steady ? 'M392 198 Q 400 205 408 198' : 'M393 201 Q 400 196 407 201');

    function finish() {
      kid.setAttribute('transform', '');
      wobLines.style.opacity = 0;
      if (mouth) mouth.setAttribute('d', 'M392 198 Q 400 205 408 198');
      var key = pick.stance + '|' + pick.eyes + '|' + pick.mode;
      var isNew = !tried[key];
      tried[key] = true;
      total += 1;
      var predSteady = pick.pred === 'steady';
      var hit = predSteady === steady;
      if (hit) right += 1;
      var verdict = steady
        ? '🪨 <strong>Steady!</strong> '
        : (d <= 3 ? '🌊 <strong>Wobbly!</strong> ' : '🌪️ <strong>Super wobbly!</strong> ');
      var predLine = hit
        ? 'You predicted ' + pick.pred + ' — nailed it. '
        : 'You predicted ' + pick.pred + ', but your body had other plans. ';
      fb.innerHTML = verdict + predLine + 'Why: ' + explain(d, steady) +
        (isNew ? '' : ' <em>(You already tested this setup — change something and compare!)</em>');
      fb.className = 'bclab-fb' + (hit ? ' good' : '');
      var n = Object.keys(tried).length;
      score.textContent = 'Setups tested: ' + n + ' of 8 · Predictions right: ' + right + ' of ' + total;
      if (n >= 4) done.style.display = 'block';
      busy = false; tryBtn.disabled = false;
    }

    if (reduce) {
      var a0 = steady ? 1.5 : amp;
      kid.setAttribute('transform', 'rotate(' + a0 + ' ' + PIVOT_X + ' ' + PIVOT_Y + ')');
      setTimeout(finish, 350);
      return;
    }

    var ms = 2200, t0 = null;
    (function step(t) {
      if (t0 === null) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      var decay = steady ? (1 - q) : 1;
      var ang = amp * decay * Math.sin(q * Math.PI * (steady ? 4 : 6));
      if (d >= 4) ang += (Math.random() - 0.5) * 3;
      var dx = (pick.mode === 'moving') ? Math.sin(q * Math.PI) * 55 : 0;
      kid.setAttribute('transform',
        'translate(' + dx.toFixed(1) + ' 0) rotate(' + ang.toFixed(2) + ' ' + PIVOT_X + ' ' + PIVOT_Y + ')');
      if (q < 1) requestAnimationFrame(step); else finish();
    })(performance.now());
  }

  tryBtn.addEventListener('click', run);

  $('.bclab-reset').addEventListener('click', function () {
    if (busy) return;
    pick = { stance: null, eyes: null, mode: null, pred: null };
    tried = {}; right = 0; total = 0;
    root.querySelectorAll('.bclab-opt').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    tryBtn.disabled = true;
    fb.innerHTML = 'Pick a setup, make your prediction, then press TRY IT.';
    fb.className = 'bclab-fb';
    done.style.display = 'none';
    score.textContent = 'Setups tested: 0 of 8 · Predictions right: 0 of 0';
    kid.setAttribute('transform', '');
    meterFill.setAttribute('width', 24);
    meterFill.setAttribute('fill', '#76C043');
    wobLines.style.opacity = 0;
    updateFigure();
  });
})();
