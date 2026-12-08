/* Flexibility Tester lab · Week 9 · The Hidden Superpower */
(function () {
  var root = document.querySelector('.flexlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var warm = null, tech = null, predict = null, busy = false;
  var tried = {}, safeFound = false;
  var run = $('.flexlab-run'), fb = $('.flexlab-fb'), score = $('.flexlab-score'),
      done = $('.flexlab-done'), mfill = $('.flexlab-mfill'), mval = $('.flexlab-mval'),
      kid = $('#flexlabKid'), torso = $('#flexlabTorso'), ham = $('#flexlabHam'),
      warn = $('#flexlabWarn'), glow = $('#flexlabGlow');

  var HX = 330, HY = 206; /* hip pivot */

  function wire(sel, set) {
    root.querySelectorAll(sel).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return;
        root.querySelectorAll(sel).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        set(b);
        run.disabled = !(warm && tech && predict);
      });
    });
  }
  wire('.flexlab-w', function (b) { warm = b.dataset.w; });
  wire('.flexlab-t', function (b) { tech = b.dataset.t; });
  wire('.flexlab-p', function (b) { predict = b.dataset.p; });

  function setAngle(a) { torso.setAttribute('transform', 'rotate(' + a + ' ' + HX + ' ' + HY + ')'); }
  function setBob(dy) { kid.setAttribute('transform', 'translate(0 ' + dy + ')'); }
  function setHam(color, op) { ham.setAttribute('stroke', color); ham.setAttribute('opacity', op); }
  function setMeter(pct, bad) {
    mfill.style.width = pct + '%';
    mfill.className = 'flexlab-mfill' + (bad ? ' bad' : '');
    mval.textContent = bad ? 'unsafe!' : (pct < 40 ? 'Knees' : pct < 70 ? 'Shins' : 'Toes!') + ' · ' + pct + '%';
  }
  function ease(q) { return q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; }

  /* chained rAF phases; each phase = {ms, tick(q)}; reduced motion skips to each phase's end */
  function play(phases, onEnd) {
    var i = 0;
    function next() {
      if (i >= phases.length) { onEnd(); return; }
      var ph = phases[i++];
      if (reduce) { ph.tick(1); next(); return; }
      var t0 = null;
      (function step(t) {
        if (!t0) t0 = t;
        var q = Math.min((t - t0) / ph.ms, 1);
        ph.tick(q);
        if (q < 1) requestAnimationFrame(step); else next();
      })(performance.now());
    }
    next();
  }

  run.addEventListener('click', function () {
    if (busy || !(warm && tech && predict)) return;
    busy = true; run.disabled = true;
    warn.setAttribute('opacity', '0');
    fb.className = 'flexlab-fb'; fb.textContent = 'Watch the stretcher…';

    var isWarm = warm === 'warm';
    var safe = isWarm && tech === 'hold';
    var phases = [];

    /* phase 1 — warm-up jog bob (or a cold shiver) */
    if (isWarm) {
      phases.push({ ms: 900, tick: function (q) {
        setBob(-3 * Math.abs(Math.sin(q * Math.PI * 4)));
        glow.setAttribute('opacity', (0.55 * q).toFixed(2));
      }});
    } else {
      phases.push({ ms: 400, tick: function (q) {
        setBob(q < 1 ? 1.5 * Math.sin(q * Math.PI * 6) : 0);
        glow.setAttribute('opacity', '0');
      }});
    }

    var hamColor, hamText, finalA, pct, bad;
    if (safe) {
      hamColor = '#76C043'; finalA = 100; pct = 95; bad = false;
      phases.push({ ms: 1400, tick: function (q) {
        var a = 100 * ease(q);
        setAngle(a); setHam(hamColor, (a / 100).toFixed(2)); setBob(0);
      }});
    } else if (tech === 'hold') { /* cold + hold */
      hamColor = '#F78F1E'; finalA = 62; pct = 55; bad = false;
      phases.push({ ms: 1200, tick: function (q) {
        var a = 62 * ease(q);
        setAngle(a); setHam(hamColor, (0.9 * q).toFixed(2)); setBob(0);
      }});
    } else if (tech === 'bounce') {
      hamColor = '#d94b4b'; finalA = isWarm ? 68 : 58; pct = 30; bad = true;
      var base = finalA;
      phases.push({ ms: 800, tick: function (q) { setAngle(base * ease(q)); setHam(hamColor, (0.5 * q).toFixed(2)); setBob(0); } });
      phases.push({ ms: 1300, tick: function (q) {
        setAngle(base + 14 * Math.sin(q * Math.PI * 6));
        setHam(hamColor, (0.6 + 0.4 * Math.abs(Math.sin(q * Math.PI * 6))).toFixed(2));
        if (q > 0.4) warn.setAttribute('opacity', '1');
      }});
      phases.push({ ms: 500, tick: function (q) { setAngle(base - (base - 40) * ease(q)); } });
      finalA = 40;
    } else { /* push past the pain */
      hamColor = '#d94b4b'; finalA = 58; pct = 30; bad = true;
      phases.push({ ms: 1100, tick: function (q) { setAngle(116 * ease(q)); setHam(hamColor, q.toFixed(2)); setBob(0); } });
      phases.push({ ms: 400, tick: function (q) { warn.setAttribute('opacity', '1'); setAngle(116); } });
      phases.push({ ms: 700, tick: function (q) { setAngle(116 - 58 * ease(q)); setHam(hamColor, (1 - 0.4 * q).toFixed(2)); } });
    }

    play(phases, function () {
      setMeter(pct, bad);
      var guessedRight = (predict === (safe ? 'safe' : 'risky'));
      var pre = guessedRight ? '✅ Your prediction was right. ' : '🤔 Not what you predicted — here’s why. ';
      var msg;
      if (safe) {
        msg = pre + '🌟 <strong>Deep, safe stretch!</strong> Warm muscles are pliable, and a slow 15–30 second hold lets the muscle fibers gradually lengthen and relax. That’s how range of motion grows — joint by joint.';
      } else if (tech === 'hold') {
        msg = pre + '🥶 Good holding technique, but the muscle was <strong>cold</strong> — it only stretched partway, and cold muscles can get small tears. Remember the smart order: light movement first, <em>then</em> stretch.';
      } else if (tech === 'bounce') {
        msg = pre + '⚠️ <strong>Never bounce!</strong> Bouncing yanks the muscle fibers instead of letting them slowly lengthen and relax — that’s how small tears happen. Your stretcher stopped safely. Slow hold, slow breaths.';
      } else {
        msg = pre + '🛑 <strong>Too far!</strong> Pain is your body’s signal, not a challenge. Pushing past what feels good is how injuries start. Go only as far as feels good — flexibility still improves, no pain required.';
      }
      fb.innerHTML = msg;
      fb.className = 'flexlab-fb ' + (safe ? 'safe' : 'risky');

      tried[warm + '-' + tech] = true;
      if (safe) safeFound = true;
      var n = Object.keys(tried).length;
      score.textContent = 'Combos tested: ' + n + ' of 6 · Safe combo found: ' + (safeFound ? 'YES' : 'not yet');
      if (safeFound && n >= 3) done.style.display = 'block';

      setTimeout(function () {
        setAngle(0); setBob(0); setHam(hamColor, 0);
        warn.setAttribute('opacity', '0'); glow.setAttribute('opacity', '0');
        busy = false; run.disabled = false;
      }, reduce ? 60 : 1200);
    });
  });

  $('.flexlab-reset').addEventListener('click', function () {
    if (busy) return;
    tried = {}; safeFound = false; warm = tech = predict = null;
    root.querySelectorAll('.flexlab-opt').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    run.disabled = true; done.style.display = 'none';
    setAngle(0); setBob(0); setHam('#A53E97', 0);
    warn.setAttribute('opacity', '0'); glow.setAttribute('opacity', '0');
    setMeter(0, false); mval.textContent = '—';
    fb.className = 'flexlab-fb';
    fb.innerHTML = 'Build a stretch plan, predict the outcome, then press <strong>RUN THE STRETCH</strong>.';
    score.textContent = 'Combos tested: 0 of 6 · Safe combo found: not yet';
  });
})();
