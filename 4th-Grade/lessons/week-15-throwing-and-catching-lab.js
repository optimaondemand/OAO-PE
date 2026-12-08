/* Throw Tuner lab · Week 15 · Throwing & Catching */
(function () {
  var root = document.querySelector('.twlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var foot = null, follow = null, predict = null;
  var busy = false, caught = false, throws = 0, outcomesSeen = {};
  var fb = $('.tw-fb'), done = $('.tw-done'), score = $('.tw-score'),
      throwBtn = $('.tw-throw'), pow = $('#twPow'), powV = $('.tw-pow'),
      ball = $('#twBall'), shadow = $('#twShadow'), burst = $('#twBurst'),
      armsUp = $('#twArmsUp'), armsCatch = $('#twArmsCatch');

  var X0 = 168, Y0 = 168;            /* release point, by the thrower's hand */
  var CX = 648, CY = 186;            /* the catcher's hands */
  var GROUND = 300;

  function ready() { throwBtn.disabled = !(foot && follow && predict) || busy; }

  function wireGroup(sel, set) {
    root.querySelectorAll(sel).forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll(sel).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        set(b);
        ready();
      });
    });
  }
  wireGroup('.tw-opt[data-f]', function (b) { foot = b.dataset.f; });
  wireGroup('.tw-opt[data-fl]', function (b) { follow = b.dataset.fl; });
  wireGroup('.tw-p', function (b) { predict = b.dataset.p; });
  pow.addEventListener('input', function () { powV.textContent = pow.value; });

  function placeBall(x, y, r) {
    ball.setAttribute('cx', x); ball.setAttribute('cy', y);
    if (r) ball.setAttribute('r', r);
    shadow.setAttribute('cx', x);
    var h = (GROUND - y) / (GROUND - 60);
    shadow.setAttribute('opacity', Math.max(0.08, 0.28 * (1 - 0.7 * h)));
  }

  function resetBall() {
    placeBall(X0, Y0, 11);
    burst.style.opacity = 0;
    armsCatch.style.opacity = 0;
    armsUp.style.opacity = 1;
  }

  var names = { catch: 'right into the catcher’s hands', short: 'dropping short', long: 'sailing over their head', drift: 'drifting off to the side' };

  throwBtn.addEventListener('click', function () {
    if (busy || !foot || !follow || !predict) return;
    busy = true; throwBtn.disabled = true;
    var p = +pow.value;
    var under = p < 5, over = p > 7;

    /* which outcome do these settings earn? */
    var outcome, lx, ly, peak = 36 + p * 13, wobble = 0, shrink = false;
    if (foot === 'same') {
      outcome = 'drift'; lx = 560; ly = GROUND; wobble = 1; shrink = true; peak = 30 + p * 9;
    } else if (under) {
      outcome = 'short'; lx = 180 + p * 72; ly = GROUND;
    } else if (over) {
      outcome = 'long'; lx = 782; ly = GROUND; peak = 60 + p * 14;
    } else if (follow === 'stop') {
      outcome = 'dip'; lx = CX - 118; ly = GROUND; peak = 30;
    } else {
      outcome = 'catch'; lx = CX; ly = CY;
    }

    var right = predict === (outcome === 'dip' ? 'short' : outcome);
    throws += 1; outcomesSeen[outcome] = true;

    function fin() {
      var why;
      if (outcome === 'catch') {
        caught = true;
        armsUp.style.opacity = 0; armsCatch.style.opacity = 1; burst.style.opacity = 1;
        why = '🎯 Perfect catch! Opposite foot opened your hips, the follow-through aimed the ball past your target, and medium power (5–7) put it right where the catcher’s eyes could track it all the way in.';
      } else if (outcome === 'drift') {
        why = '🌀 It drifted off line! Stepping with the SAME foot as your throwing arm keeps your hips closed, so they can’t twist toward the target — and the hips are where most of your power and aim come from. Step with the opposite foot.';
      } else if (outcome === 'short') {
        why = '🐢 Too little power — it died before it got there. Your form chain was fine, but the catcher is about 20 steps away: give it medium power, around 5–7.';
      } else if (outcome === 'long') {
        why = '🚀 Too much power — it sailed over the catcher’s head! A strong arm isn’t the goal; control is handling the object the way you want. Around 5–7 reaches a partner 20 steps away.';
      } else {
        why = '🦎 It dipped short! You stopped your arm at the release instead of snapping through in a smooth arc. Follow through PAST your target — that finishes the chain of energy from your feet to your hand.';
      }
      var pre = right
        ? '<strong>Your prediction was right</strong> — you called ' + names[predict] + '. '
        : '<strong>Not what you predicted</strong> — you called ' + names[predict] + ', but watch what the body did. ';
      fb.innerHTML = pre + why;
      fb.className = 'tw-fb' + (outcome === 'catch' ? ' hit' : '');
      score.textContent = 'Throws: ' + throws + ' · Perfect catches: ' + (caught ? '1' : '0');
      if (caught && throws >= 4) done.style.display = 'block';
      setTimeout(function () {
        resetBall();
        busy = false; ready();
      }, reduce ? 80 : 1100);
    }

    function set(q) {
      var x = X0 + (lx - X0) * q;
      var y = Y0 - peak * Math.sin(Math.PI * q) + (ly - Y0) * q;
      if (wobble) y += 14 * Math.sin(5 * Math.PI * q) * q;
      var r = shrink ? 11 - 3 * q : 11;
      placeBall(x, y, r);
    }

    if (reduce) { set(1); fin(); return; }
    var t0 = null, ms = outcome === 'long' ? 950 : 820;
    (function step(t) {
      if (t0 === null) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      set(q);
      if (q < 1) requestAnimationFrame(step); else fin();
    })(performance.now());
  });

  $('.tw-reset').addEventListener('click', function () {
    foot = follow = predict = null; caught = false; throws = 0; outcomesSeen = {};
    root.querySelectorAll('.tw-opt, .tw-p').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    pow.value = 5; powV.textContent = '5';
    fb.innerHTML = 'Set your throw, make a prediction, then press THROW.';
    fb.className = 'tw-fb';
    score.textContent = 'Throws: 0 · Perfect catches: 0';
    done.style.display = 'none';
    resetBall();
    busy = false; ready();
  });

  resetBall();
  ready();
})();
