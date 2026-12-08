/* Fuel Mix Lab · Week 11 · Nutrition: Fueling the Machine That Is You */
(function () {
  var root = document.querySelector('.fmxlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };

  var fuels = {
    candy: {
      icon: '🍫', name: 'the candy bar', correct: 'spike',
      curve: [[0, 20], [0.15, 95], [0.35, 30], [0.5, 15], [1, 12]],
      why: 'A candy bar is fast sugar with nothing to slow it down — a quick sugar spike, then a crash about 30 minutes later that leaves you tired and hungry again.'
    },
    applepb: {
      icon: '🍎', name: 'the apple with peanut butter', correct: 'steady',
      curve: [[0, 20], [0.2, 75], [0.85, 68], [1, 55]],
      why: 'The protein and fiber slow down how fast your body absorbs the sugar, so you get steady energy for two or three hours instead of a crash.'
    },
    sandwich: {
      icon: '🥪', name: 'the whole-grain sandwich with milk', correct: 'steady',
      curve: [[0, 20], [0.3, 70], [1, 64]],
      why: 'Grains are long-lasting fuel, protein builds and repairs muscle, and the milk adds calcium for strong bones — three food groups, three different jobs, one steady line.'
    },
    water: {
      icon: '💧', name: 'water on its own', correct: 'empty',
      curve: [[0, 25], [1, 16]],
      why: 'Water keeps every cell working — your brain is about 75% water — but hydration is not fuel. There is no energy in water, so the tank stays almost empty. Drink it WITH food, not instead of food.'
    }
  };
  var scenarios = {
    game: { label: 'GAME TIME', win: [0.08, 0.33], need: 'The game kicks off about 30 minutes after your snack and you need power the whole first half.' },
    test: { label: 'TEST TIME', win: [0.55, 0.8], need: 'The test starts about two hours after your snack — your brain needs steady fuel right then.' },
    dinner: { label: 'ALMOST DINNER', win: [0.75, 0.97], need: 'Dinner is three hours away — the question is whether your energy makes it to the end.' }
  };
  var MOUTH = {
    happy: 'M112 118 Q125 130 138 118',
    flat: 'M113 121 H137',
    droop: 'M112 126 Q125 116 138 126'
  };

  var sc = null, fuel = null, pred = null, busy = false, runs = 0, tested = {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var run = $('.fmx-run'), fb = $('.fmx-fb'), done = $('.fmx-done'), score = $('.fmx-score'),
      line = $('#fmxLine'), dot = $('#fmxDot'), tank = $('#fmxTankFill'), mouth = $('#fmxMouth'),
      glow = $('#fmxGlow'), snack = $('#fmxSnack'), win = $('#fmxWindow'), winLbl = $('#fmxWindowLbl');

  function pickGroup(selector, cb) {
    root.querySelectorAll(selector).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return;
        root.querySelectorAll(selector).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        cb(b);
        run.disabled = !(sc && fuel && pred);
      });
    });
  }
  pickGroup('.fmx-sc', function (b) {
    sc = b.dataset.sc;
    var w = scenarios[sc].win;
    var x0 = 330 + 440 * w[0], x1 = 330 + 440 * w[1];
    win.setAttribute('x', x0); win.setAttribute('width', x1 - x0); win.setAttribute('opacity', 0.12);
    winLbl.setAttribute('x', (x0 + x1) / 2); winLbl.textContent = scenarios[sc].label; winLbl.setAttribute('opacity', 1);
  });
  pickGroup('.fmx-f', function (b) {
    fuel = b.dataset.f;
    snack.textContent = fuels[fuel].icon;
  });
  pickGroup('.fmx-p', function (b) { pred = b.dataset.p; });

  function energyAt(curve, q) {
    var i;
    for (i = 1; i < curve.length; i++) {
      if (q <= curve[i][0]) {
        var a = curve[i - 1], b = curve[i];
        var t = (q - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return curve[curve.length - 1][1];
  }
  function toXY(q, e) { return [330 + 440 * q, 310 - 2.5 * e]; }

  function paint(q) {
    var e = energyAt(fuels[fuel].curve, q);
    var p = toXY(q, e);
    dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); dot.setAttribute('opacity', 1);
    var h = 2 * e; /* tank: 200px tall for energy 0–100 */
    var th = Math.max(6, Math.min(196, h));
    tank.setAttribute('height', th);
    tank.setAttribute('y', 280 - th);
    glow.setAttribute('opacity', 0.04 + e / 100 * 0.14);
    mouth.setAttribute('d', e > 60 ? MOUTH.happy : (e >= 30 ? MOUTH.flat : MOUTH.droop));
    return e;
  }

  function finish() {
    var f = fuels[fuel], s = scenarios[sc];
    /* average energy inside the scenario's window */
    var sum = 0, n = 20, i;
    for (i = 0; i < n; i++) sum += energyAt(f.curve, s.win[0] + (s.win[1] - s.win[0]) * i / (n - 1));
    var avg = sum / n;
    var outcome = avg >= 60
      ? '💪 When it mattered, your tank was FULL — look at the line inside the ' + s.label + ' band.'
      : (avg >= 30
        ? '😐 You made it, but the tank was only half full when it counted. Check where the line sits inside the ' + s.label + ' band.'
        : '🪫 Uh oh — inside the ' + s.label + ' band your tank was nearly empty. That heavy, foggy feeling? This is it.');
    var predMsg = pred === f.correct
      ? '🎯 Your prediction was right — the line did exactly what you said.'
      : '🔍 Not what you predicted — watch the line again. That surprise is how scientists learn.';
    fb.innerHTML = predMsg + ' ' + outcome + ' <strong>Why:</strong> ' + f.why + ' (' + s.need + ')';
    fb.className = 'fmx-fb' + (avg >= 60 ? ' good' : '');
    runs++; tested[fuel] = true;
    var nt = Object.keys(tested).length;
    score.textContent = 'Fuels tested: ' + nt + ' of 4 · Runs: ' + runs;
    if (nt >= 4 && runs >= 4) done.style.display = 'block';
    busy = false; run.disabled = false;
  }

  run.addEventListener('click', function () {
    if (busy || !(sc && fuel && pred)) return;
    busy = true; run.disabled = true;
    fb.textContent = 'Running the fuel…'; fb.className = 'fmx-fb';
    var pts = [], ms = 3200, t0 = null;
    function draw(q) {
      var e = energyAt(fuels[fuel].curve, q);
      var p = toXY(q, e);
      pts.push((pts.length ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1));
      line.setAttribute('d', pts.join(''));
      paint(q);
    }
    if (reduce) {
      var i, steps = 60;
      for (i = 0; i <= steps; i++) draw(i / steps);
      finish();
      return;
    }
    requestAnimationFrame(function step(t) {
      if (t0 === null) { t0 = t; }
      var q = Math.min((t - t0) / ms, 1);
      draw(q);
      if (q < 1) requestAnimationFrame(step); else finish();
    });
  });

  $('.fmx-reset').addEventListener('click', function () {
    if (busy) return;
    sc = fuel = pred = null; runs = 0; tested = {};
    root.querySelectorAll('.fmx-sc,.fmx-f,.fmx-p').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    run.disabled = true;
    line.setAttribute('d', ''); dot.setAttribute('opacity', 0);
    win.setAttribute('opacity', 0); winLbl.setAttribute('opacity', 0);
    tank.setAttribute('height', 34); tank.setAttribute('y', 246);
    glow.setAttribute('opacity', 0.08);
    mouth.setAttribute('d', MOUTH.flat);
    snack.textContent = '🍽️';
    fb.textContent = 'Pick a plan, a fuel, and a prediction — then run it.'; fb.className = 'fmx-fb';
    score.textContent = 'Fuels tested: 0 of 4 · Runs: 0';
    done.style.display = 'none';
  });
})();
