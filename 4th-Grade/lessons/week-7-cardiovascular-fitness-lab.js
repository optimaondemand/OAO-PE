/* Heart Rate Zone Lab · Week 7 · Predict the zone, then feel the beat */
(function () {
  var root = document.querySelector('.hrlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };

  var zones = {
    rest: {
      name: 'Rest & Recover zone', label: 'REST & RECOVER',
      why: 'This is your heart’s home base. It never stops — it just cruises along, quietly delivering oxygen everywhere. Coming back down here after cardio is called <strong>recovery</strong>, and the fitter your heart gets, the faster it recovers.'
    },
    cardio: {
      name: 'Steady Cardio zone', label: 'STEADY CARDIO',
      why: 'This is THE zone that builds <strong>cardiovascular fitness</strong>. Your heart pumps up to 4–5 times its normal blood per minute, and the longer you can stay here, the more your <strong>endurance</strong> climbs.'
    },
    burst: {
      name: 'Full-Blast zone', label: 'FULL BLAST',
      why: 'Sprint territory! Your muscles demand oxygen faster than your heart can deliver it, so you can only stay here for short <strong>bursts</strong> — then you have to drop back into the cardio zone to keep going.'
    }
  };

  var acts = [
    { id: 'sit',    bpm: 82,  zone: 'rest',   name: 'sitting and reading',
      why: 'Your muscles are barely asking for oxygen, so your heart just keeps its calm, everyday beat.' },
    { id: 'stretch', bpm: 95, zone: 'rest',   name: 'slow stretching',
      why: 'Stretching moves your body gently, but it doesn’t keep your heart rate <em>elevated</em> — and that’s the test for cardio.' },
    { id: 'bike',   bpm: 130, zone: 'cardio', name: 'a bike ride around the block',
      why: 'Steady pedaling keeps your heart rate elevated minute after minute — that’s what <em>sustained</em> means.' },
    { id: 'dance',  bpm: 142, zone: 'cardio', name: 'dancing to a playlist',
      why: 'Dancing for more than a few minutes keeps your heart working the whole time. A 15-minute dance party is a real workout.' },
    { id: 'rope',   bpm: 155, zone: 'cardio', name: 'jumping rope',
      why: 'Constant jumping keeps the oxygen demand high — just 10 minutes of this equals a serious cardio session.' },
    { id: 'sprint', bpm: 186, zone: 'burst',  name: 'an all-out sprint in tag',
      why: 'A full sprint asks for more oxygen than your heart can deliver. You can’t hold this long — and that’s okay, it’s how tag works: sprint, rest, repeat.' }
  ];

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pickA = null, pickZ = null, busy = false;
  var tested = {}, right = 0, tries = 0;
  var bpmNow = 72, bpmTarget = 72, beatPhase = 0, lastT = null;

  var go = $('.hrlab-go'), fb = $('.hrlab-fb'), score = $('.hrlab-score'), done = $('.hrlab-done');
  var needle = $('#hrlabNeedle'), bpmText = $('#hrlabBpm'), zoneText = $('#hrlabZone'),
      heart = $('#hrlabHeartG'), ecg = $('#hrlabEcg');

  function zoneOf(bpm) { return bpm < 100 ? 'rest' : bpm < 170 ? 'cardio' : 'burst'; }
  function zoneColor(z) { return z === 'rest' ? '#55C8E8' : z === 'cardio' ? '#76C043' : '#F78F1E'; }

  function paint() {
    var deg = (Math.min(200, Math.max(60, bpmNow)) - 60) / 140 * 180;
    needle.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' 560 250)');
    bpmText.textContent = Math.round(bpmNow);
    var z = zoneOf(bpmNow);
    zoneText.textContent = zones[z].label;
    zoneText.setAttribute('fill', zoneColor(z));
  }

  function tick(t) {
    if (lastT === null) lastT = t;
    var dt = Math.min(100, t - lastT); lastT = t;
    /* ease bpm toward target */
    bpmNow += (bpmTarget - bpmNow) * Math.min(1, dt / 350);
    /* heartbeat: scale pulse at current bpm */
    beatPhase += dt * (bpmNow / 60000) * 2 * Math.PI;
    var s = 1 + 0.055 * Math.max(0, Math.sin(beatPhase));
    heart.setAttribute('transform', 'translate(190 175) scale(' + s.toFixed(3) + ') translate(-190 -175)');
    /* ecg crawl speeds up with bpm */
    var off = (parseFloat(ecg.getAttribute('stroke-dashoffset')) || 0) - dt * (bpmNow / 1400);
    ecg.setAttribute('stroke-dashoffset', off.toFixed(1));
    paint();
    requestAnimationFrame(tick);
  }
  if (!reduce) requestAnimationFrame(tick); else paint();

  function enableGo() { go.disabled = !(pickA && pickZ); }

  root.querySelectorAll('.hrlab-a').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      root.querySelectorAll('.hrlab-a').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pickA = acts.filter(function (a) { return a.id === b.dataset.act; })[0];
      enableGo();
    });
  });
  root.querySelectorAll('.hrlab-z').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      root.querySelectorAll('.hrlab-z').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pickZ = b.dataset.zone;
      enableGo();
    });
  });

  go.addEventListener('click', function () {
    if (!pickA || !pickZ || busy) return;
    busy = true; go.disabled = true;
    var a = pickA, guess = pickZ, real = a.zone, hit = guess === real;
    bpmTarget = a.bpm;
    if (reduce) { bpmNow = a.bpm; paint(); }
    tries++;
    if (!tested[a.id]) { tested[a.id] = true; if (hit) right++; }
    var el = root.querySelector('.hrlab-a[data-act="' + a.id + '"]');
    if (el) el.classList.add('tested');

    setTimeout(function () {
      var msg = (hit ? '🎯 <strong>You called it!</strong> ' : '👀 <strong>Not quite — watch the gauge.</strong> ')
        + 'During ' + a.name + ' your heart lands around <strong>' + a.bpm + ' beats per minute</strong> — the <strong>'
        + zones[real].name + '</strong>. ' + a.why + '<br>' + zones[real].why;
      fb.innerHTML = msg;
      fb.className = 'hrlab-fb ' + (hit ? 'yes' : 'no');
      var n = Object.keys(tested).length;
      score.textContent = 'Activities tested: ' + n + ' of 6 · First-try predictions right: ' + right;
      if (n >= 6) done.style.display = 'block';
      busy = false; enableGo();
    }, reduce ? 60 : 1300);
  });

  $('.hrlab-reset').addEventListener('click', function () {
    if (busy) return;
    pickA = null; pickZ = null; tested = {}; right = 0; tries = 0; bpmTarget = 72;
    if (reduce) { bpmNow = 72; paint(); }
    root.querySelectorAll('.hrlab-a,.hrlab-z').forEach(function (o) {
      o.setAttribute('aria-pressed', 'false'); o.classList.remove('tested');
    });
    go.disabled = true;
    fb.className = 'hrlab-fb';
    fb.innerHTML = 'Pick an activity, predict its zone, then press CHECK MY HEART.';
    score.textContent = 'Activities tested: 0 of 6 · First-try predictions right: 0';
    done.style.display = 'none';
  });
})();
