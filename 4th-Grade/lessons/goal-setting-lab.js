/* Goal Builder Lab · Unit 1.16 · Goal Setting & Personal Fitness Plans */
(function () {
  var root = document.querySelector('.gslab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var X = [110, 260, 410, 560, 710];
  function Y(p) { return 340 - 2.8 * Math.max(0, Math.min(100, p)); }

  var path = $('#gslabPath'), hiker = $('#gslabHiker'), flag = $('#gslabFlag'),
      note = $('.gslab-note'), fb = $('.gslab-fb'), done = $('.gslab-done'),
      score = $('.gslab-score'), run = $('.gslab-run'),
      dots = [$('#gslabD1'), $('#gslabD2'), $('#gslabD3'), $('#gslabD4')];

  var pick = { goal: null, sched: null, help: null }, predict = null;
  var busy = false, runs = 0, tried = {}, winEver = false, raf = null;

  function ready() {
    var ok = pick.goal && pick.sched && pick.help && predict;
    run.disabled = !ok || busy;
  }

  root.querySelectorAll('.gslab-opt').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      root.querySelectorAll('.gslab-opt[data-slot="' + b.dataset.slot + '"]').forEach(function (o) {
        o.setAttribute('aria-pressed', 'false');
      });
      b.setAttribute('aria-pressed', 'true');
      pick[b.dataset.slot] = b.dataset.v;
      ready();
    });
  });
  root.querySelectorAll('.gslab-pr').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      root.querySelectorAll('.gslab-pr').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      predict = b.dataset.p;
      ready();
    });
  });

  /* Build the four-week story from the chosen parts. */
  function simulate(g, s, h) {
    var pts, notes, cat, why;
    if (g === 'vague') {
      pts = [8, 12, 6, 13, 9];
      notes = [
        'Week 1 · You did… something. But what are we counting?',
        'Week 2 · Still moving — toward what, exactly?',
        'Week 3 · No number to beat, so nothing to beat it with.',
        'Week 4 · The month is over. Did it work? Nobody can say.'
      ];
      cat = 'none';
      why = '🌫️ <strong>"Get better at PE"</strong> isn’t measurable — there’s nothing to count, time, or measure. You may have worked hard, but the trail just wanders, because without a clear target nobody can even SEE progress. That’s the Measurable check from Checkpoint 2.';
    } else if (g === 'fantasy') {
      pts = [0, 30, 14, 14, 19];
      notes = [
        'Week 1 · Huge push! Chasing 500 push-ups means going way too hard.',
        'Week 2 · Ouch — sore shoulders. Overdoing it caused an injury.',
        'Week 3 · Resting. An injured week is a zero week.',
        'Week 4 · Easing back in carefully. Most of the month is gone.'
      ];
      cat = 'none';
      why = '🤕 <strong>500 push-ups in a row</strong> fails the Doable and Safe checks. A goal that wild makes you overdo it, and an injury erases weeks of progress. A "just right" goal is hard but realistic — steady practice, not crazy stunts.';
    } else {
      var gains = s === 'habit' ? [24, 24, 24, 24] : s === 'burst' ? [18, 6, 18, 6] : [10, 2, 8, 4];
      var i;
      if (h === 'crew') { for (i = 0; i < 4; i++) gains[i] += 2; }
      else { gains[2] = Math.round(gains[2] * 0.5); gains[3] = Math.round(gains[3] * 0.25); }
      pts = [0];
      for (i = 0; i < 4; i++) pts.push(Math.min(100, pts[i] + gains[i]));
      var final = pts[4];
      cat = final >= 100 ? 'flag' : final >= 50 ? 'part' : 'none';
      notes = [
        s === 'habit' ? 'Week 1 · Short, steady practice — the habit starts.' : s === 'burst' ? 'Week 1 · One giant Saturday session. Big jump… then nothing all week.' : 'Week 1 · You felt like it twice. A little progress.',
        s === 'habit' ? 'Week 2 · Same routine, stronger core. Climbing.' : s === 'burst' ? 'Week 2 · Too sore from Saturday — barely moved this week.' : 'Week 2 · You mostly didn’t feel like it. Almost flat.',
        h === 'crew' ? 'Week 3 · The hard week — but your helper checks in, and the journal shows week 1’s number. You keep going.' : 'Week 3 · The hard week — nobody notices if you skip, and with nothing written down, you do.',
        h === 'crew' ? 'Week 4 · The journal proves you’re close. Final push!' : 'Week 4 · Motivation faded. It stayed "in your head" — and slipped out.'
      ];
      if (cat === 'flag') {
        why = '🏁 <strong>You reached the flag!</strong> This plan passes everything: a clear, measurable, doable goal; small practice repeated four days a week (habits beat bursts — same hour as one giant workout, but it keeps happening); and a helper plus a journal to pull you through week 3. That’s exactly the plan NASA-style: activity, frequency, helper, safety, track.';
      } else if (cat === 'part') {
        why = s === 'burst'
          ? '🚧 <strong>Partway.</strong> The goal was solid, but one giant session a week is a burst, not a habit — every big jump got eaten by a sore, empty week. Spread the same minutes across four days and this trail climbs every single week.'
          : '🚧 <strong>Partway.</strong> Good goal, good schedule — but with no helper and nothing written down, week 3 is where plans quietly die. Remember: writing goals down makes you about 40% more likely to reach them.';
      } else {
        why = s === 'whenever'
          ? '😬 <strong>Didn’t get far.</strong> "Whenever I feel like it" isn’t a frequency — it’s a wish. A plan says exactly how many days and minutes, because on tough days the plan decides, not your mood.'
          : '😬 <strong>Didn’t get far.</strong> The schedule leaked too much progress, and with no helper or journal, weeks 3 and 4 nearly flatlined. Fix the frequency and the tracking.';
      }
    }
    return { pts: pts, notes: notes, cat: cat, why: why, fog: g === 'vague' };
  }

  function setHiker(x, y) { hiker.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }

  function drawTo(pts, t) { /* t in [0,4] weeks */
    var seg = Math.min(3, Math.floor(t)), q = t - seg, d = 'M' + X[0] + ' ' + Y(pts[0]), i;
    for (i = 1; i <= seg; i++) d += ' L' + X[i] + ' ' + Y(pts[i]);
    var x = X[seg] + (X[seg + 1] - X[seg]) * q,
        y = Y(pts[seg]) + (Y(pts[seg + 1]) - Y(pts[seg])) * q;
    if (t > 0) d += ' L' + x + ' ' + y;
    path.setAttribute('d', d);
    setHiker(x, y);
    for (i = 0; i < 4; i++) {
      dots[i].setAttribute('cy', Y(pts[i + 1]));
      dots[i].setAttribute('r', 5);
      dots[i].style.opacity = t >= i + 1 ? 1 : 0;
    }
    return { x: x, y: y };
  }

  function finish(sim) {
    var guessed = predict === sim.cat;
    fb.innerHTML = (guessed ? '✅ <strong>You called it!</strong> ' : '🔮 Not what you predicted — here’s why. ') + sim.why;
    fb.className = 'gslab-fb' + (sim.cat === 'flag' ? ' win' : '');
    if (sim.cat === 'flag') { winEver = true; flag.classList.add('gslab-flag-won'); }
    var combos = Object.keys(tried).length;
    score.textContent = 'Runs: ' + runs + ' · Different plans tried: ' + combos + ' · Flag reached: ' + (winEver ? 'yes' : 'not yet');
    if (winEver && combos >= 3) done.style.display = 'block';
    busy = false; ready();
  }

  run.addEventListener('click', function () {
    if (busy || run.disabled) return;
    busy = true; run.disabled = true;
    if (raf) cancelAnimationFrame(raf);
    var sim = simulate(pick.goal, pick.sched, pick.help);
    runs++; tried[pick.goal + '|' + pick.sched + '|' + pick.help] = true;
    fb.innerHTML = 'The four weeks are playing out…'; fb.className = 'gslab-fb';
    path.setAttribute('stroke', sim.fog ? '#9aa3ab' : '#D96A4B');
    path.setAttribute('stroke-dasharray', sim.fog ? '6 7' : 'none');
    flag.classList.remove('gslab-flag-won');

    if (reduce) {
      drawTo(sim.pts, 4);
      note.textContent = sim.notes[3];
      finish(sim);
      return;
    }
    var ms = 4200, t0 = null, lastWk = 0;
    note.textContent = '';
    (function step(t) {
      if (!t0) t0 = t;
      var q = Math.min((t - t0) / ms, 1), wk = q * 4;
      drawTo(sim.pts, wk);
      var w = Math.min(4, Math.floor(wk + 0.0001));
      if (w > lastWk) { lastWk = w; note.textContent = sim.notes[w - 1]; }
      if (q < 1) raf = requestAnimationFrame(step);
      else { note.textContent = sim.notes[3]; finish(sim); }
    })(performance.now());
  });

  $('.gslab-reset').addEventListener('click', function () {
    if (busy) return;
    if (raf) cancelAnimationFrame(raf);
    pick = { goal: null, sched: null, help: null }; predict = null;
    root.querySelectorAll('.gslab-opt, .gslab-pr').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    path.setAttribute('d', 'M110 340');
    setHiker(X[0], Y(0));
    dots.forEach(function (d) { d.style.opacity = 0; });
    flag.classList.remove('gslab-flag-won');
    note.textContent = '';
    fb.innerHTML = 'Build a plan above, make your prediction, then run the four weeks.';
    fb.className = 'gslab-fb';
    ready();
  });

  setHiker(X[0], Y(0));
  ready();
})();
