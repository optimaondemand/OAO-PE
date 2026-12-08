/* Game Moment Lab · Unit 1.11 · Sportsmanship & Respect */
(function () {
  var root = document.querySelector('.smlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FB = [
    { best: '🏀 <strong>Champion call.</strong> That breath was <strong>self-control</strong> — choosing your reaction instead of letting the moment choose for you. Every time you do it, you strengthen your prefrontal cortex. And look at the team: calm spreads, and calm players play safer.',
      mid:  '😐 No yelling — but your face and body are still talking. A game-long glare steals your focus and keeps the team tense. Self-control isn’t just staying quiet; it’s actually letting the call go.',
      bad:  '🌩️ The whole bench tightened up. Arguing doesn’t change a call — it spreads frustration, and frustrated players rush, bump, and get hurt more often. Remember the body benefit: calm players play safer.' },
    { best: '💪 <strong>Champion call.</strong> Lifting up a teammate on a tough day is cheering teammates at its best. Now he knows a mistake won’t cost him your respect — so he’ll keep trying, and teammates who trust each other make the whole team stronger.',
      mid:  '😐 You didn’t pile on — good. But silence can feel like blame when someone’s staring at the floor. A tough day is exactly when a teammate needs lifting, and six words from you would do it.',
      bad:  '📉 He heard it — and so did everyone else. A teammate who gets groaned at stops asking for the ball, and a player who’s afraid to try makes the team weaker, not stronger.' },
    { best: '🤝 <strong>Champion call.</strong> That’s <strong>empathy</strong> — understanding how the other team feels, like Mo Farah turning back for his rival. Respect is for opponents too, and including the teammate who hasn’t scored makes it a win for everybody.',
      mid:  '😐 Playing hard is fine — but a champion <em>notices</em>. Pretending not to see the other team’s faces skips the empathy part. When you’re way ahead is exactly when sportsmanship shows most.',
      bad:  '😬 Winning big doesn’t excuse rubbing it in. Showing off isn’t celebrating — it drains the fun for everyone, and nobody wants a rematch with a team that dances on them. A good sport is the same person winning or losing.' },
    { best: '🏆 <strong>Champion call.</strong> "Good game" after a <em>loss</em> is the hardest, most remembered version of it — and picking up the gear is the quiet respect nobody cheers for but every coach notices. People, rules, and equipment: you just respected all three.',
      mid:  '😐 The handshake counts — but respect is also the quiet choices. Someone has to care for that equipment, and "someone else will do it" is how gear gets wrecked before next class.',
      bad:  '🧨 That cone didn’t lose the game. Respect means treating equipment with care — your class needs it again tomorrow. And skipping the handshake tells everyone the loss changed who you are.' }
  ];
  var DELTA = { best: 15, mid: -6, bad: -20 };

  var moments = root.querySelectorAll('.smlab-moment');
  var track = $('.smlab-track'), fb = $('.smlab-fb'),
      again = $('.smlab-again'), next = $('.smlab-next'),
      resetB = $('.smlab-reset'), done = $('.smlab-done');
  var fill = $('#smlabFill'), pct = $('#smlabPct'), status = $('#smlabStatus');
  var ballG = $('#smlabBallG2'), kids = [];
  [1, 2, 3].forEach(function (i) {
    kids.push({
      g: $('#smlabKid' + i),
      h: $('#smlabK' + i + 'h'), n: $('#smlabK' + i + 'n'), s: $('#smlabK' + i + 's')
    });
  });

  var cur = 0, found = 0, energy = 60, shown = 60, busy = false, raf = null, bounceRaf = null;

  function moodOf(e) { return e >= 60 ? 'h' : e >= 40 ? 'n' : 's'; }
  function paintGauge(v) {
    var h = Math.max(6, 182 * v / 100);
    fill.setAttribute('height', h);
    fill.setAttribute('y', 304 - h);
    fill.setAttribute('fill', v >= 60 ? '#76C043' : v >= 40 ? '#F78F1E' : '#c0392b');
    pct.textContent = Math.round(v);
  }
  function paintTeam() {
    var m = moodOf(energy);
    kids.forEach(function (k, idx) {
      k.h.setAttribute('opacity', m === 'h' ? '1' : '0');
      k.n.setAttribute('opacity', m === 'n' ? '1' : '0');
      k.s.setAttribute('opacity', m === 's' ? '1' : '0');
      k.g.setAttribute('transform', m === 's' ? 'translate(0,' + (5 + idx) + ')' : 'translate(0,0)');
    });
    status.textContent = m === 'h' ? 'GAME ON' : m === 'n' ? 'GAME TENSE' : 'GAME STALLS';
    status.setAttribute('fill', m === 'h' ? '#76C043' : m === 'n' ? '#F78F1E' : '#e66a5a');
  }
  function animGauge(to, cb) {
    if (raf) cancelAnimationFrame(raf);
    if (reduce) { shown = to; paintGauge(to); if (cb) cb(); return; }
    var from = shown, t0 = null, ms = 700;
    (function step(t) {
      if (!t0) t0 = t;
      var q = Math.min((t - t0) / ms, 1), e = 1 - (1 - q) * (1 - q);
      shown = from + (to - from) * e;
      paintGauge(shown);
      if (q < 1) raf = requestAnimationFrame(step); else { raf = null; if (cb) cb(); }
    })(performance.now());
  }
  function bounceBall() {
    if (reduce) return;
    if (bounceRaf) cancelAnimationFrame(bounceRaf);
    var t0 = null, ms = 900;
    (function step(t) {
      if (!t0) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      var y = -34 * Math.abs(Math.sin(Math.PI * 2 * q)) * (1 - q);
      ballG.setAttribute('transform', 'translate(0,' + y + ')');
      if (q < 1) bounceRaf = requestAnimationFrame(step);
      else { ballG.setAttribute('transform', 'translate(0,0)'); bounceRaf = null; }
    })(performance.now());
  }
  function trackTxt() {
    track.textContent = 'Moment ' + (cur + 1) + ' of 4 · Champion calls found: ' + found;
  }

  moments.forEach(function (m) {
    m.querySelectorAll('.smlab-calls button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy || +m.dataset.m !== cur) return;
        busy = true;
        m.querySelectorAll('.smlab-calls button').forEach(function (o) {
          o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
          o.disabled = true;
        });
        var kind = b.dataset.kind;
        energy = Math.max(5, Math.min(100, energy + DELTA[kind]));
        animGauge(energy, function () {
          paintTeam();
          if (kind === 'best') bounceBall();
          fb.innerHTML = FB[cur][kind];
          fb.className = 'smlab-fb ' + (kind === 'best' ? 'good' : 'bad');
          if (kind === 'best') {
            found += 1;
            if (cur < 3) next.classList.add('on');
            else { done.classList.add('on'); resetB.classList.add('on'); }
          } else {
            again.classList.add('on');
          }
          trackTxt();
          busy = false;
        });
      });
    });
  });

  function openMoment(i) {
    moments.forEach(function (m) { m.classList.toggle('on', +m.dataset.m === i); });
    moments[i].querySelectorAll('.smlab-calls button').forEach(function (o) {
      o.disabled = false; o.setAttribute('aria-pressed', 'false');
    });
    next.classList.remove('on'); again.classList.remove('on');
    trackTxt();
  }

  again.addEventListener('click', function () {
    if (busy) return;
    fb.innerHTML = 'Same moment, fresh chance. The team’s energy stays where you left it — find the call that brings it back up.';
    fb.className = 'smlab-fb';
    openMoment(cur);
  });
  next.addEventListener('click', function () {
    if (busy || cur >= 3) return;
    cur += 1;
    fb.innerHTML = 'New moment. Predict first: what will your choice do to the team’s energy?';
    fb.className = 'smlab-fb';
    openMoment(cur);
  });
  resetB.addEventListener('click', function () {
    if (busy) return;
    cur = 0; found = 0; energy = 60;
    done.classList.remove('on'); resetB.classList.remove('on');
    fb.innerHTML = 'Read the moment, then make your call. Predict first: what will your choice do to the team’s energy?';
    fb.className = 'smlab-fb';
    animGauge(energy, paintTeam);
    openMoment(0);
  });

  paintGauge(shown);
  paintTeam();
})();
