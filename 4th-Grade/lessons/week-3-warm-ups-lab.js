/* Warm-Up Sequencer lab · Week 3 · Warm-Ups & Cool-Downs */
(function () {
  var root = document.querySelector('.wseqlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return root.querySelectorAll(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MV = {
    couch:   { name: 'Couch time',       lvl: 0, temp: -5, emo: '🛋️' },
    circles: { name: 'Arm circles',      lvl: 1, temp: 20, emo: '💪' },
    rolls:   { name: 'Shoulder rolls',   lvl: 1, temp: 20, emo: '🔄' },
    touch:   { name: 'Slow toe touches', lvl: 1, temp: 10, emo: '🦶', stretch: true },
    jog:     { name: 'Jog in place',     lvl: 2, temp: 30, emo: '🏃' },
    knees:   { name: 'High knees',       lvl: 3, temp: 35, emo: '🦘' }
  };
  var START_TEMP = 10, READY = 60, STRETCH_SAFE = 40, HARD_SAFE = 30;

  var plan = [null, null, null], prediction = null, busy = false;
  var plansRun = 0, gotReady = false, gotFail = false;

  var slots = $$('.wseq-slot'), moves = $$('.wseq-mv'), preds = $$('.wseq-pr'),
      run = $('.wseq-run'), fb = $('.wseq-fb'), done = $('.wseq-done'),
      score = $('.wseq-score'), reset = $('.wseq-reset');
  var therm = $('#wseqTherm'), tempTxt = $('#wseqTempTxt'),
      heart = $('#wseqHeart'), bpmTxt = $('#wseqBpm'),
      ath = $('#wseqAth'), burst = $('#wseqBurst'),
      snap = $('#wseqSnap'), shiver = $('#wseqShiver'),
      stepTxt = $('#wseqStep');

  /* ---------- plan building ---------- */
  function renderSlots() {
    slots.forEach(function (sl, i) {
      var k = plan[i];
      sl.textContent = k ? (MV[k].emo + ' ' + MV[k].name) : ('Step ' + (i + 1) + ' — tap a move');
      sl.classList.toggle('filled', !!k);
    });
    var full = plan.every(function (k) { return !!k; });
    preds.forEach(function (p) { p.disabled = !full; });
    run.disabled = !(full && prediction);
  }
  moves.forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      for (var i = 0; i < 3; i++) {
        if (!plan[i]) { plan[i] = b.dataset.mv; break; }
      }
      renderSlots();
    });
  });
  slots.forEach(function (sl, i) {
    sl.addEventListener('click', function () {
      if (busy) return;
      plan[i] = null;
      clearPrediction();
      renderSlots();
    });
  });
  function clearPrediction() {
    prediction = null;
    preds.forEach(function (p) { p.setAttribute('aria-pressed', 'false'); });
  }
  preds.forEach(function (p) {
    p.addEventListener('click', function () {
      if (busy || p.disabled) return;
      preds.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      p.setAttribute('aria-pressed', 'true');
      prediction = p.dataset.p;
      renderSlots();
    });
  });
  reset.addEventListener('click', function () {
    if (busy) return;
    plan = [null, null, null];
    clearPrediction();
    fb.innerHTML = 'Build a plan, make your prediction, then press RUN.';
    fb.className = 'wseq-fb';
    setGauges(START_TEMP, 70);
    burst.style.opacity = 0; snap.style.opacity = 0; shiver.style.opacity = 0;
    stepTxt.textContent = '';
    renderSlots();
  });

  /* ---------- simulation ---------- */
  function evaluate() {
    var t = START_TEMP, steps = [], risk = null;
    for (var i = 0; i < 3; i++) {
      var m = MV[plan[i]];
      if (m.stretch && t < STRETCH_SAFE) { risk = { kind: 'snap', i: i, m: m }; break; }
      if (m.lvl >= 3 && t < HARD_SAFE)   { risk = { kind: 'strain', i: i, m: m }; break; }
      t = Math.max(0, Math.min(100, t + m.temp));
      steps.push({ temp: t, bpm: 70 + m.lvl * 25, m: m });
    }
    var outcome = risk ? 'hurt' : (t >= READY ? 'ready' : 'cold');
    return { steps: steps, risk: risk, temp: t, outcome: outcome };
  }

  function tempColor(t) {
    return t < 30 ? '#55C8E8' : (t < READY ? '#F7C948' : '#F78F1E');
  }
  function setGauges(temp, bpm) {
    var h = Math.round(176 * temp / 100);
    therm.setAttribute('y', 258 - h);
    therm.setAttribute('height', Math.max(2, h));
    therm.setAttribute('fill', tempColor(temp));
    $('#wseqBulb').setAttribute('fill', tempColor(temp));
    tempTxt.textContent = Math.round(temp) + '°';
    bpmTxt.textContent = Math.round(bpm) + ' bpm';
  }
  setGauges(START_TEMP, 70);

  var pulseT0 = null, curBpm = 70;
  function pulse(t) {
    if (!pulseT0) pulseT0 = t;
    if (!reduce) {
      var s = 1 + 0.08 * Math.max(0, Math.sin((t - pulseT0) / 1000 * (curBpm / 60) * 2 * Math.PI));
      heart.setAttribute('transform', 'translate(702 150) scale(' + s.toFixed(3) + ') translate(-702 -150)');
    }
    requestAnimationFrame(pulse);
  }
  requestAnimationFrame(pulse);

  run.addEventListener('click', function () {
    if (busy || run.disabled) return;
    busy = true; run.disabled = true;
    burst.style.opacity = 0; snap.style.opacity = 0; shiver.style.opacity = 0;
    fb.innerHTML = ''; fb.className = 'wseq-fb';
    var r = evaluate();

    function finish() {
      plansRun++;
      if (r.outcome === 'ready') { gotReady = true; burst.style.opacity = 1; }
      else {
        gotFail = true;
        if (r.outcome === 'hurt') snap.style.opacity = 1; else shiver.style.opacity = 1;
      }
      var right = prediction === r.outcome;
      var head = right ? '🎯 You called it! ' : '🤔 Not what you predicted. ';
      var msg;
      if (r.outcome === 'ready') {
        msg = head + '✅ <strong>Ready to fly!</strong> Muscle temp reached ' + Math.round(r.temp) +
          '° — warm and loose. Your plan raised the heart rate step by step, like warming up a car engine. That is exactly how a smart warm-up works.';
      } else if (r.outcome === 'cold') {
        msg = head + '🥶 <strong>Still cold.</strong> The sprint starts, but the muscles only reached ' + Math.round(r.temp) +
          '° — stiff like a dry rubber band. Nothing in this plan got the heart pumping enough. Swap in more real movement, like jogging or high knees (after warming up first!).';
      } else if (r.risk.kind === 'snap') {
        msg = head + '💥 <strong>Ouch — pulled muscle!</strong> Step ' + (r.risk.i + 1) + ' (' + r.risk.m.name +
          ') stretched a <em>cold</em> muscle. Cold muscles snap like dry rubber bands. Warm up with easy movement first, THEN stretch.';
      } else {
        msg = head + '💥 <strong>Ouch — muscle strain!</strong> Step ' + (r.risk.i + 1) + ' (' + r.risk.m.name +
          ') is hard, fast work on muscles that were still cold. Warm up gradually — easy moves first, hard moves once you feel warm.';
      }
      fb.innerHTML = msg;
      fb.className = 'wseq-fb ' + (r.outcome === 'ready' ? 'win' : 'lose');
      score.textContent = 'Plans tested: ' + plansRun +
        (gotReady ? ' · found a safe plan ✓' : '') + (gotFail ? ' · saw what goes wrong ✓' : '');
      if (plansRun >= 3 && gotReady && gotFail) done.style.display = 'block';
      stepTxt.textContent = r.outcome === 'ready' ? 'SPRINT! 💨' : (r.outcome === 'cold' ? 'Risky sprint…' : 'Stop — that hurt!');
      clearPrediction();
      busy = false;
      renderSlots();
    }

    if (reduce) {
      setGauges(r.risk ? (r.steps.length ? r.steps[r.steps.length - 1].temp : START_TEMP) : r.temp,
        r.steps.length ? r.steps[r.steps.length - 1].bpm : 70);
      curBpm = r.steps.length ? r.steps[r.steps.length - 1].bpm : 70;
      finish();
      return;
    }

    /* animate each completed step, then the ending */
    var i = 0, prevTemp = START_TEMP, prevBpm = 70, MS = 1500;
    function nextStep() {
      if (i >= r.steps.length) {
        if (r.risk) { stepTxt.textContent = 'Step ' + (r.risk.i + 1) + ': ' + r.risk.m.name + '…'; setTimeout(finish, 600); }
        else finish();
        return;
      }
      var st = r.steps[i];
      stepTxt.textContent = 'Step ' + (i + 1) + ': ' + st.m.name;
      var t0 = null;
      function frame(t) {
        if (!t0) t0 = t;
        var q = Math.min((t - t0) / MS, 1);
        var e = q * (2 - q); /* ease-out */
        setGauges(prevTemp + (st.temp - prevTemp) * e, prevBpm + (st.bpm - prevBpm) * e);
        curBpm = prevBpm + (st.bpm - prevBpm) * e;
        ath.setAttribute('transform', 'translate(0 ' + (-Math.abs(Math.sin(q * Math.PI * (2 + st.m.lvl))) * (3 + st.m.lvl * 2)).toFixed(1) + ')');
        if (q < 1) requestAnimationFrame(frame);
        else {
          prevTemp = st.temp; prevBpm = st.bpm;
          ath.setAttribute('transform', 'translate(0 0)');
          i++; nextStep();
        }
      }
      requestAnimationFrame(frame);
    }
    nextStep();
  });

  renderSlots();
})();
