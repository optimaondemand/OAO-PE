/* Film Room lab · Unit 1.12 Fitness Components */
(function () {
  var root = document.querySelector('.fclab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var names = {
    cardio: 'Cardiorespiratory endurance',
    strength: 'Muscular strength',
    endur: 'Muscular endurance',
    flex: 'Flexibility',
    comp: 'Body composition'
  };
  var about = {
    cardio: 'cardiorespiratory endurance is heart-and-lungs stamina — moving for minutes at a time',
    strength: 'muscular strength is ONE big maximum effort',
    endur: 'muscular endurance is muscles repeating or holding work for a long time',
    flex: 'flexibility is how far your joints can bend, stretch, and twist',
    comp: 'body composition is the healthy balance you build with food, water, and sleep habits'
  };

  var scenes = [
    { a: 'cardio', anim: { m: 'bob', amp: 9, rope: true },
      cap: 'Clip 1 · Maya has been jumping rope for three whole minutes without stopping, breathing hard but steady.',
      why: 'Minutes of nonstop jumping keeps her heart and lungs pumping oxygen the whole time — that’s <strong>cardiorespiratory endurance</strong>. Cardio = heart, respiratory = lungs.',
      clue: 'Clue: what’s working hardest after three minutes isn’t one muscle — it’s her heart and lungs.' },
    { a: 'strength', anim: { m: 'bob', amp: 4 },
      cap: 'Clip 2 · Deshawn lifts one 25-kilogram crate of gym gear — a single, maximum effort with good form.',
      why: 'ONE big push with as much force as his muscles can make is <strong>muscular strength</strong> — maximum power in a single effort, not repeats.',
      clue: 'Clue: count the efforts. It’s exactly one, and it’s as heavy as he can manage.' },
    { a: 'endur', anim: { m: 'shake', amp: 2.4 },
      cap: 'Clip 3 · Lena is holding a plank while the clock runs — 52 seconds in, and her muscles are starting to shake.',
      why: 'Her muscles aren’t making one big push — they’re <strong>keeping the work going</strong> second after second. Working muscles for a long time is <strong>muscular endurance</strong>.',
      clue: 'Clue: watch the clock, not the weight. The challenge here is how LONG the muscles can keep going.' },
    { a: 'flex', anim: { m: 'lean', px: 368, py: 300, deg: 13 },
      cap: 'Clip 4 · Theo sits with straight legs and slowly reaches for his toes, a little farther each breath.',
      why: 'Reaching farther means his joints and muscles are moving through a bigger range of motion — that’s <strong>flexibility</strong>. Flexible bodies move smoothly and get hurt less.',
      clue: 'Clue: nothing here is heavy or fast. Look at how far his body can bend.' },
    { a: 'comp', anim: { m: 'pulse', px: 490, py: 264 },
      cap: 'Clip 5 · After practice, Priya picks a plate of real food and a glass of water instead of a soda and chips.',
      why: 'Food, water, and daily habits build the healthy balance of muscle, bone, water, and fat inside you — <strong>body composition</strong>. It’s the one tool you train at the table, not the gym.',
      clue: 'Clue: this clip isn’t exercise at all — it’s a steady, healthy choice. Which tool is built by habits like this?' },
    { a: 'cardio', anim: { m: 'bob', amp: 5 },
      cap: 'Clip 6 · Marcus has been biking at a steady pace around the park loop for fifteen minutes.',
      why: 'Fifteen steady minutes of pedaling keeps his heart and lungs delivering oxygen nonstop — <strong>cardiorespiratory endurance</strong> again. Different activity, same tool.',
      clue: 'Clue: his legs move, but what has to keep up for fifteen whole minutes? Think engine, not muscle power.' }
  ];

  var idx = 0, solved = {}, pick = null, busy = false, raf = null;
  var cap = $('.fclab-cap'), lock = $('.fclab-lock'), next = $('.fclab-next'),
      fb = $('.fclab-fb'), score = $('.fclab-score'), done = $('.fclab-done'),
      clipnum = $('#fclab-clipnum'),
      ropeUp = $('#fclab-rope-up'), ropeDn = $('#fclab-rope-dn');
  var picks = root.querySelectorAll('.fclab-pick');

  function setPicksEnabled(on) {
    picks.forEach(function (b) { b.disabled = !on; });
  }
  function clearPicks() {
    pick = null;
    picks.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  }
  function show(i) {
    idx = i;
    for (var n = 1; n <= 6; n++) {
      var g = $('#fclab-s' + n);
      if (g) g.style.display = (n === i + 1) ? '' : 'none';
    }
    if (clipnum) clipnum.textContent = String(i + 1);
    cap.textContent = scenes[i].cap;
    fb.innerHTML = ''; fb.className = 'fclab-fb';
    clearPicks(); setPicksEnabled(true);
    lock.disabled = true; next.disabled = true;
  }

  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy || b.disabled) return;
      picks.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pick = b.dataset.c;
      lock.disabled = false;
    });
  });

  function animate(cfg, cb) {
    var el = $('#fclab-anim-' + (idx + 1));
    if (reduce || !el) { cb(); return; }
    var t0 = null, ms = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var q = (t - t0) / ms, s = Math.sin(q * Math.PI * 4);
      if (cfg.m === 'bob') {
        el.setAttribute('transform', 'translate(0 ' + (-Math.abs(s) * cfg.amp) + ')');
        if (cfg.rope && ropeUp && ropeDn) {
          var up = Math.sin(q * Math.PI * 8) > 0;
          ropeUp.setAttribute('opacity', up ? '1' : '0');
          ropeDn.setAttribute('opacity', up ? '0' : '1');
        }
      } else if (cfg.m === 'shake') {
        el.setAttribute('transform', 'translate(' + (Math.sin(q * Math.PI * 14) * cfg.amp) + ' 0)');
      } else if (cfg.m === 'lean') {
        el.setAttribute('transform', 'rotate(' + (Math.abs(s) * cfg.deg) + ' ' + cfg.px + ' ' + cfg.py + ')');
      } else if (cfg.m === 'pulse') {
        var k = 1 + Math.abs(s) * 0.07;
        el.setAttribute('transform', 'translate(' + (cfg.px * (1 - k)) + ' ' + (cfg.py * (1 - k)) + ') scale(' + k + ')');
      }
      if (q < 1) { raf = requestAnimationFrame(step); }
      else {
        el.setAttribute('transform', '');
        if (cfg.rope && ropeUp && ropeDn) { ropeUp.setAttribute('opacity', '0'); ropeDn.setAttribute('opacity', '1'); }
        cb();
      }
    }
    raf = requestAnimationFrame(step);
  }

  lock.addEventListener('click', function () {
    if (!pick || busy) return;
    busy = true; lock.disabled = true; setPicksEnabled(false);
    var sc = scenes[idx], good = pick === sc.a, chosen = pick;
    animate(sc.anim, function () {
      busy = false;
      if (good) {
        solved[idx] = true;
        fb.innerHTML = '🎬 <strong>Great call!</strong> ' + sc.why;
        fb.className = 'fclab-fb good';
        var n = Object.keys(solved).length;
        score.textContent = 'Clips called correctly: ' + n + ' of 6';
        if (n >= 6) { done.style.display = 'block'; next.disabled = true; }
        else { next.disabled = false; }
      } else {
        fb.innerHTML = '🧐 Not this one — <strong>' + names[chosen] + '</strong> doesn’t fit, because ' +
          about[chosen] + '. Watch the clip again. ' + sc.clue + ' Then make a new call.';
        fb.className = 'fclab-fb bad';
        clearPicks(); setPicksEnabled(true);
      }
    });
  });

  next.addEventListener('click', function () {
    if (busy) return;
    var j = (idx + 1) % 6, tries = 0;
    while (solved[j] && tries < 6) { j = (j + 1) % 6; tries++; }
    show(j);
  });

  $('.fclab-reset').addEventListener('click', function () {
    if (raf) cancelAnimationFrame(raf);
    busy = false; solved = {};
    score.textContent = 'Clips called correctly: 0 of 6';
    done.style.display = 'none';
    show(0);
  });

  show(0);
})();
