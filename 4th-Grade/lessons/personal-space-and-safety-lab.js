/* Space Planner lab · Unit 1.13 · Personal Space & Movement Safety */
(function () {
  var root = document.querySelector('.psafelab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return root.querySelectorAll(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LANE_Y = { t: 110, m: 200, b: 290 };
  var rounds = [
    { name: 'Warm-up stretch', scene: 'Two classmates are mid airplane-arms stretch in the middle of the gym, and loose balls are spilling from the cart near the bottom wall. You need to cross to the far side.',
      lanes: {
        t: { safe: true, why: 'The top lane is open the whole way — at any point you could spin with airplane arms and touch nobody. That’s a right-sized bubble.' },
        m: { safe: false, bx: 380, why: 'You ran straight through a stretcher’s airplane-arms bubble. Their arms ARE their personal space right now — Eyes Up would have spotted it.' },
        b: { safe: false, bx: 520, why: 'Loose balls on the floor are a tripping trap. Equipment on the ground is part of movement safety — go around it, and tell the teacher it’s loose.' } } },
    { name: 'Tag game in progress', scene: 'A pack of kids is chasing each other along the top of the gym, and near the bottom a classmate is kneeling to tie a shoe. Pick your route across.',
      lanes: {
        t: { safe: false, bx: 430, why: 'That’s running into a crowd — the classic unsafe move from Checkpoint 3. Ask the question: could this hurt someone? In a sprinting pack, yes.' },
        m: { safe: true, why: 'Smart. The middle was wide open — you read the room first. That’s Awareness: noticing where people are BEFORE you move, not during.' },
        b: { safe: false, bx: 300, why: 'A kneeling classmate can’t see you coming and can’t dodge. Sprinting an arm’s length from someone low to the ground breaks their bubble — and maybe their glasses.' } } },
    { name: 'Equipment stations', scene: 'Cones are lined up for a drill across the middle, and someone up top is swinging a jump rope around like a lasso. Choose the safe path.',
      lanes: {
        t: { safe: false, bx: 480, why: 'A rope swung like a lasso makes a GIANT danger bubble — remember, a jump rope is not a lasso. Steer wide and say something.' },
        m: { safe: false, bx: 300, why: 'You cut through the cone drill. Cones mark a Boundary — a limit that keeps an activity safe. Crossing it wrecks the drill and invites a collision.' },
        b: { safe: true, why: 'You respected the Boundary the cones marked AND stayed clear of the swinging rope. Reading equipment zones is reading personal space for objects.' } } },
    { name: '“Find a spot!”', scene: 'The teacher just called “find a spot!” Your friend waves you toward a packed corner at the bottom, and two kids are passing a ball back and forth across the middle.',
      lanes: {
        t: { safe: true, why: 'That’s Spread Out: when the teacher says “find a spot,” you head for open space, not toward a friend. Airplane-arms room the whole way.' },
        m: { safe: false, bx: 435, why: 'You crossed a passing lane — the ball travels through that space even when no player is standing in it. Eyes Up means tracking equipment paths, not just people.' },
        b: { safe: false, bx: 600, why: 'Four kids are already squeezed in that corner. Even careful friends bump elbows when bubbles overlap — crowded corners fail the airplane-arms test before you arrive.' } } }
  ];

  var ri = 0, lane = null, pred = null, busy = false, found = 0, doneAll = false;
  var runner = $('#pslRunner'), bump = $('#pslBump'), goBtn = $('.psl-go'),
      fb = $('.psl-fb'), score = $('.psl-score'), doneBox = $('.psl-done'),
      roundLbl = $('.psl-round'), sceneP = $('.psl-scene');
  var paths = { t: $('#pslPathT'), m: $('#pslPathM'), b: $('#pslPathB') };
  var groups = [$('#pslR1'), $('#pslR2'), $('#pslR3'), $('#pslR4')];

  function setRunner(x, y) { runner.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }

  function loadRound() {
    var r = rounds[ri];
    groups.forEach(function (g, i) { g.style.display = i === ri ? '' : 'none'; });
    roundLbl.textContent = 'Moment ' + (ri + 1) + ' of 4 · ' + r.name;
    sceneP.textContent = r.scene;
    clearPicks();
    setRunner(70, 200);
    fb.className = 'psl-fb';
    fb.innerHTML = 'Read the moment above, then plan: pick a lane, make your prediction, and press <strong>WALK IT</strong>.';
  }

  function clearPicks() {
    lane = null; pred = null;
    $$('.psl-lane').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    $$('.psl-pred').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    Object.keys(paths).forEach(function (k) { paths[k].style.opacity = 0.25; paths[k].setAttribute('stroke', '#ffffff'); });
    goBtn.disabled = true;
    bump.style.opacity = 0;
  }

  function maybeArm() { goBtn.disabled = !(lane && pred) || busy || doneAll; }

  $$('.psl-lane').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy || doneAll) return;
      $$('.psl-lane').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      lane = b.dataset.lane;
      Object.keys(paths).forEach(function (k) {
        paths[k].style.opacity = k === lane ? 1 : 0.25;
        paths[k].setAttribute('stroke', k === lane ? '#F78F1E' : '#ffffff');
      });
      setRunner(70, LANE_Y[lane]);
      maybeArm();
    });
  });

  $$('.psl-pred').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy || doneAll) return;
      $$('.psl-pred').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pred = b.dataset.p;
      maybeArm();
    });
  });

  goBtn.addEventListener('click', function () {
    if (!lane || !pred || busy || doneAll) return;
    busy = true; goBtn.disabled = true;
    var info = rounds[ri].lanes[lane];
    var y = LANE_Y[lane];
    var endX = info.safe ? 730 : info.bx - 48;
    var ms = 500 + (endX - 70) * 1.6;

    function finish() {
      var right = (pred === 'safe') === info.safe;
      var lead;
      if (info.safe) {
        lead = right ? '✅ Safe trip — and you called it. ' : '🤔 Safer than you predicted! ';
      } else {
        bump.setAttribute('cx', info.bx); bump.setAttribute('cy', y);
        bump.style.opacity = 1;
        lead = right ? '🚨 Too close — just like you predicted. ' : '🚨 Whistle! You predicted safe, but look again. ';
      }
      fb.innerHTML = lead + info.why;
      fb.className = 'psl-fb ' + (info.safe ? 'ok' : 'bad');
      if (info.safe) {
        found++;
        score.textContent = 'Safe routes found: ' + found + ' of 4';
        if (ri < 3) {
          ri++;
          setTimeout(function () { loadRound(); busy = false; }, reduce ? 400 : 2600);
          return;
        }
        doneAll = true;
        doneBox.style.display = 'block';
        busy = false;
        return;
      }
      setTimeout(function () {
        clearPicks();
        setRunner(70, 200);
        busy = false;
      }, reduce ? 300 : 1600);
    }

    if (reduce) { setRunner(endX, y); finish(); return; }
    var t0 = null;
    (function step(t) {
      if (!t0) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      var e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; /* easeInOut */
      setRunner(70 + (endX - 70) * e, y);
      if (q < 1) requestAnimationFrame(step); else finish();
    })(performance.now());
  });

  $('.psl-reset').addEventListener('click', function () {
    if (busy) return;
    ri = 0; found = 0; doneAll = false;
    doneBox.style.display = 'none';
    score.textContent = 'Safe routes found: 0 of 4';
    loadRound();
  });

  loadRound();
})();
