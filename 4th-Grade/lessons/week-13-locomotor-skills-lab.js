/* Movement Matcher lab · Week 13 · Locomotor Skills */
(function () {
  var root = document.querySelector('.mmlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MECH = {
    hop: 'take off and land on the SAME single foot',
    jump: 'push off with BOTH feet and land on BOTH feet',
    leap: 'push off ONE foot and land on the OTHER foot',
    gallop: 'keep the same lead foot the whole way while the back foot chases it',
    skip: 'do a step, then a hop, switching feet every time',
    slide: 'travel sideways, feet apart-then-together, never crossing'
  };
  var NAME = { hop: 'a HOP', jump: 'a JUMP', leap: 'a LEAP', gallop: 'a GALLOP', skip: 'a SKIP', slide: 'a SLIDE' };

  var ROUNDS = [
    { s: 'hop',    clue: 'Mo pushes off the RIGHT foot… and lands on that SAME right foot, again and again. The other foot never touches down.',
      why: 'One-foot takeoff, SAME-foot landing — that’s a hop. Only one foot ever works, so your balance system does overtime.' },
    { s: 'jump',   clue: 'Both of Mo’s feet push off the floor at the exact same moment, and both feet land together. Pure power.',
      why: 'Two-foot takeoff, two-foot landing — that’s a jump. Both legs push at once, which is why jumps give the most explosive power.' },
    { s: 'leap',   clue: 'There’s a puddle in the way! Mo pushes off ONE foot, stretches long through the air, and lands on the OTHER foot.',
      why: 'One-foot takeoff, OTHER-foot landing — that’s a leap. It’s basically a giant running step, which is why dancers and hurdlers love it.' },
    { s: 'gallop', clue: 'Mo faces forward. The same front foot leads the whole way, and the back foot chases it but NEVER passes it.',
      why: 'Same lead foot the whole time, back foot catching up — that’s a gallop. If the feet switched turns, it would be a skip instead.' },
    { s: 'skip',   clue: 'Listen for the rhythm: step, then a little hop. Step, then a little hop. And Mo switches feet every single time.',
      why: 'Step-hop, step-hop, switching feet — that’s a skip. It’s a hop and a step glued together, so it trains rhythm AND coordination at once.' },
    { s: 'slide',  clue: 'Mo is guarding a player in basketball: low knees, traveling SIDEWAYS, feet going apart-together, apart-together — never crossing.',
      why: 'Sideways travel with feet that never cross — that’s a slide. Staying low keeps you balanced, ready to change direction fast.' }
  ];

  var fig = $('#mmlFig'), body = $('#mmlBody'), shade = $('#mmlShade');
  var legF = $('#mmlLegF'), legB = $('#mmlLegB'), armF = $('#mmlArmF'), armB = $('#mmlArmB');
  var clue = $('.mml-clue-txt'), go = $('.mml-go'), nextBtn = $('.mml-next'),
      fb = $('.mml-fb'), score = $('.mml-score'), done = $('.mml-done');
  var picks = root.querySelectorAll('.mml-pick');

  var queue = [], matched = {}, cur = null, choice = null, busy = false, raf = null;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- figure posing ------------------------------------------------- */
  /* deg > 0 means the limb swings FORWARD (toward travel direction). */
  function rot(el, deg, x, y) { el.setAttribute('transform', 'rotate(' + (-deg) + ' ' + x + ' ' + y + ')'); }
  function pose(x, dy, lf, lb, af, ab) {
    fig.setAttribute('transform', 'translate(' + x + ' 340)');
    body.setAttribute('transform', 'translate(0 ' + dy + ')');
    rot(legF, lf, 3, -58); rot(legB, lb, -3, -58);
    rot(armF, af, 6, -96); rot(armB, ab, -6, -96);
    shade.setAttribute('cx', x);
    var air = Math.max(0, -dy) / 55;
    shade.setAttribute('rx', 30 - 12 * air);
    shade.setAttribute('opacity', 0.28 * (1 - 0.6 * air));
  }
  function rest(x) { pose(x, 0, 4, -4, 10, -10); }

  var MOVES = {
    hop: function (q) {
      var p = (q * 6) % 1, a = Math.sin(Math.PI * p);
      return { dy: -26 * a, lf: 6, lb: -72, af: 35 * a - 5, ab: -(35 * a - 5) };
    },
    jump: function (q) {
      var p = (q * 4) % 1, a = Math.sin(Math.PI * p);
      return { dy: -42 * a, lf: -10 * a, lb: -10 * a, af: 60 * a - 15, ab: 60 * a - 15 };
    },
    leap: function (q) {
      if (q < 0.2) { var p1 = q / 0.2, s1 = 24 * Math.sin(4 * Math.PI * p1);
        return { dy: -5 * Math.abs(Math.sin(4 * Math.PI * p1)), lf: s1, lb: -s1, af: -s1, ab: s1 }; }
      if (q < 0.8) { var f = (q - 0.2) / 0.6, a = Math.sin(Math.PI * f);
        return { dy: -55 * a, lf: 48 * a, lb: -48 * a, af: -35 * a, ab: 45 * a }; }
      var p2 = (q - 0.8) / 0.2, s2 = 20 * Math.sin(4 * Math.PI * p2);
      return { dy: -4 * Math.abs(Math.sin(4 * Math.PI * p2)), lf: s2, lb: -s2, af: -s2, ab: s2 };
    },
    gallop: function (q) {
      var p = (q * 6) % 1;
      return { dy: -15 * Math.sin(Math.PI * p), lf: 26, lb: -34 + 28 * p, af: 18, ab: -14 };
    },
    skip: function (q) {
      var c = Math.floor(q * 6), p = (q * 6) % 1, dy, sw;
      if (p < 0.4) { dy = -7 * Math.sin(Math.PI * p / 0.4); sw = 14; }
      else { var h = (p - 0.4) / 0.6; dy = -25 * Math.sin(Math.PI * h); sw = 10 + 26 * Math.sin(Math.PI * h); }
      var flip = (c % 2 === 0) ? 1 : -1;
      return { dy: dy, lf: sw * flip, lb: -sw * 0.7 * flip, af: -22 * flip, ab: 22 * flip };
    },
    slide: function (q) {
      var p = (q * 7) % 1, sp = 26 * Math.abs(Math.sin(Math.PI * p));
      return { dy: 8 + 2 * Math.sin(2 * Math.PI * p), lf: sp, lb: -sp, af: 32, ab: -32 };
    }
  };

  /* ---- rounds --------------------------------------------------------- */
  function startRound() {
    cur = queue.shift();
    choice = null;
    clue.textContent = cur.clue;
    picks.forEach(function (b) { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
    go.disabled = true;
    nextBtn.style.display = 'none';
    fb.className = 'mml-fb';
    fb.innerHTML = 'Read the clue, lock in your prediction, then watch Mo move.';
    rest(120);
  }

  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy || b.disabled) return;
      picks.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      choice = b.dataset.s;
      go.disabled = false;
    });
  });

  go.addEventListener('click', function () {
    if (!choice || busy || !cur) return;
    busy = true; go.disabled = true;
    picks.forEach(function (b) { b.disabled = true; });
    fb.className = 'mml-fb';
    fb.textContent = 'Watch the feet…';
    var move = MOVES[cur.s], dur = cur.s === 'leap' ? 2400 : 2800;
    if (reduce) {
      var m = move(0.5);
      pose(390, m.dy, m.lf, m.lb, m.af, m.ab);
      setTimeout(finish, 500);
      return;
    }
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var q = Math.min((t - t0) / dur, 1);
      var m = move(Math.min(q, 0.999));
      pose(120 + 540 * q, m.dy, m.lf, m.lb, m.af, m.ab);
      if (q < 1) raf = requestAnimationFrame(step); else { rest(660); finish(); }
    }
    raf = requestAnimationFrame(step);
  });

  function finish() {
    var right = choice === cur.s, msg;
    if (right) {
      matched[cur.s] = true;
      msg = '✅ Matched! That was ' + NAME[cur.s] + '. ' + cur.why;
    } else {
      msg = '👀 Close — you predicted ' + NAME[choice] + ', but to ' + choice + ' you’d ' +
            MECH[choice] + '. Mo did ' + NAME[cur.s] + ': ' + cur.why +
            ' This clue will come back — watch the feet next time.';
      queue.push(cur);
    }
    fb.innerHTML = msg;
    fb.className = 'mml-fb ' + (right ? 'hit' : 'miss');
    var n = Object.keys(matched).length;
    score.textContent = 'Moves matched: ' + n + ' of 6';
    busy = false;
    if (n >= 6) { done.style.display = 'block'; return; }
    nextBtn.style.display = 'inline-block';
  }

  nextBtn.addEventListener('click', function () { if (!busy && queue.length) startRound(); });

  $('.mml-reset').addEventListener('click', function () {
    if (busy) return;
    if (raf) cancelAnimationFrame(raf);
    queue = shuffle(ROUNDS.slice());
    matched = {};
    done.style.display = 'none';
    score.textContent = 'Moves matched: 0 of 6';
    startRound();
  });

  queue = shuffle(ROUNDS.slice());
  startRound();
})();
