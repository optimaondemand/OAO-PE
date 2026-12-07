/* Target Trainer lab · Week 17 · Power Meets Precision */
(function () {
  var root = document.querySelector('.pelab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var targets = [
    { id: 'cone', name: 'the cone', x: 300, band: [2, 4], hint: 'A close target wants a soft touch — power 2–4.' },
    { id: 'hoop', name: 'the hoop', x: 510, band: [5, 7], hint: 'A medium target wants medium power — 5–7.' },
    { id: 'goal', name: 'the goal', x: 720, band: [8, 10], hint: 'The far goal is the one time you bring big power — 8–10.' }
  ];
  var pick = null, hits = {}, busy = false, dir = 1, pos = 50, raf = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mk = $('.mk'), kick = $('.lab-kick'), fb = $('.lab-fb'), done = $('.lab-done'),
      score = $('.lab-score'), pow = $('#labPow'), powV = $('.lab-pow'),
      ball = $('#labBall'), shadow = $('#labShadow'), ring = $('#labRing');

  root.querySelectorAll('.lab-t').forEach(function (b) {
    b.addEventListener('click', function () {
      root.querySelectorAll('.lab-t').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pick = targets.filter(function (t) { return t.id === b.dataset.t; })[0];
      ring.setAttribute('cx', pick.x);
      ring.style.opacity = 1;
      kick.disabled = false;
    });
  });
  pow.addEventListener('input', function () { powV.textContent = pow.value; });

  function swing(t0) {
    function step(t) {
      if (!t0) t0 = t;
      pos += dir * 1.6; if (pos > 100 || pos < 0) { dir *= -1; pos = Math.max(0, Math.min(100, pos)); }
      mk.style.left = 'calc(' + pos + '% - 5px)';
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }
  if (!reduce) swing(); else { pos = 50; mk.style.left = 'calc(50% - 5px)'; }

  kick.addEventListener('click', function () {
    if (!pick || busy) return;
    busy = true; kick.disabled = true;
    var p = +pow.value;
    var offCenter = Math.abs(pos - 50) / 50;            /* 0 = perfect balance */
    var inBand = p >= pick.band[0] && p <= pick.band[1];
    var under = p < pick.band[0], over = p > pick.band[1];
    var dist = 120 + p * 64;                             /* landing x from power */
    var drift = offCenter * 110 * (Math.random() < 0.5 ? -1 : 1);
    var lx = Math.min(780, dist + (inBand ? drift * 0.4 : drift));
    var hit = inBand && offCenter < 0.35 && Math.abs(lx - pick.x) < 46;
    if (hit) lx = pick.x;

    var x0 = 150, y0 = 300, t0 = null, ms = 800, peak = 60 + p * 14;
    function set(q) {
      var x = x0 + (lx - x0) * q, y = y0 - peak * Math.sin(Math.PI * q);
      ball.setAttribute('cx', x); ball.setAttribute('cy', y);
      shadow.setAttribute('cx', x); shadow.setAttribute('opacity', 0.25 * (1 - 0.6 * Math.sin(Math.PI * q)));
    }
    function fin() {
      var msg;
      if (hit) {
        hits[pick.id] = true;
        msg = '🎯 HIT! Power ' + p + ' with a steady base — exactly what ' + pick.name + ' needed. That’s <strong>control</strong>: only as much power as you need.';
      } else if (over) {
        msg = '🚀 Too much power! The ball sailed past ' + pick.name + '. ' + pick.hint + ' Remember: a 100-mph kick that misses doesn’t score.';
      } else if (under) {
        msg = '🐢 Not enough power — it died before ' + pick.name + '. ' + pick.hint;
      } else {
        msg = '😬 Right power… wobbly <strong>balance</strong>! Your marker was off-center, so the kick drifted. Lock the marker in the green zone at the moment you kick.';
      }
      fb.innerHTML = msg; fb.className = 'lab-fb' + (hit ? ' hit' : '');
      var n = Object.keys(hits).length;
      score.textContent = 'Targets hit: ' + n + ' of 3';
      if (n >= 3) done.style.display = 'block';
      setTimeout(function () {
        ball.setAttribute('cx', 150); ball.setAttribute('cy', 300);
        shadow.setAttribute('cx', 150); shadow.setAttribute('opacity', 0.25);
        busy = false; kick.disabled = false;
      }, reduce ? 50 : 900);
    }
    if (reduce) { set(1); fin(); return; }
    (function step(t) {
      if (!t0) t0 = t; var q = Math.min((t - t0) / ms, 1); set(q);
      if (q < 1) requestAnimationFrame(step); else fin();
    })(performance.now());
  });
})();
