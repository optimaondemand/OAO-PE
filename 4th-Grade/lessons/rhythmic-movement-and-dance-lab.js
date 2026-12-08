/* Choreo Composer lab · Unit 1.14 · Rhythmic Movement & Dance */
(function () {
  var root = document.querySelector('.rmlab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  var MOVES = {
    step:  { emoji: '🦶', name: 'Step',  kind: 'neutral' },
    clap:  { emoji: '👏', name: 'Clap',  kind: 'sharp'   },
    jump:  { emoji: '⬆️', name: 'Jump',  kind: 'sharp'   },
    sway:  { emoji: '🌊', name: 'Sway',  kind: 'smooth'  },
    reach: { emoji: '🙌', name: 'Reach', kind: 'smooth'  }
  };
  var TEMPOS = { slow: 60, medium: 100, fast: 140 };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var slots = [null, null, null, null, null, null, null, null];
  var tempo = null, predict = null, busy = false;
  var plays = 0, temposUsed = {}, patternDone = false, doneShown = false;

  var slotEls = $$('.rmlab-slot'), beatEls = $$('.rmlab-beat');
  var play = $('.rmlab-play'), fb = $('.rmlab-fb'), done = $('.rmlab-done'), score = $('.rmlab-score');
  var dancer = $('#rmlabDancer'), armL = $('#rmlabArmL'), armR = $('#rmlabArmR'),
      shadow = $('#rmlabShadow'), countTx = $('#rmlabCount');

  function filled() { return slots.every(function (m) { return m !== null; }); }
  function gate() { play.disabled = !(filled() && tempo && predict && !busy); }
  function paintSlots() {
    slotEls.forEach(function (el, i) {
      var m = slots[i];
      el.classList.toggle('filled', !!m);
      el.querySelector('.m').textContent = m ? MOVES[m].emoji : '';
      el.setAttribute('aria-label', 'Count ' + (i + 1) + (m ? ': ' + MOVES[m].name + '. Tap to clear.' : ': empty'));
    });
    gate();
  }
  function paintScore() {
    var t = Object.keys(temposUsed).length;
    score.textContent = 'Routines performed: ' + plays + ' of 3 · Tempos tried: ' + t + ' of 2 · Repeating pattern: ' + (patternDone ? 'yes!' : 'not yet');
  }

  $$('.rmlab-mv').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      var i = slots.indexOf(null);
      if (i === -1) { fb.innerHTML = 'All 8 counts are full. Tap a count to clear it, or press PERFORM.'; return; }
      slots[i] = b.dataset.m;
      paintSlots();
    });
  });
  slotEls.forEach(function (el, i) {
    el.addEventListener('click', function () {
      if (busy) return;
      slots[i] = null;
      paintSlots();
    });
  });
  $$('.rmlab-tp').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      $$('.rmlab-tp').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      tempo = b.dataset.tempo;
      gate();
    });
  });
  $$('.rmlab-pr').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      $$('.rmlab-pr').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      predict = b.dataset.p;
      gate();
    });
  });
  $('.rmlab-clear').addEventListener('click', function () {
    if (busy) return;
    slots = [null, null, null, null, null, null, null, null];
    paintSlots();
    fb.innerHTML = 'Counts cleared. Build a new 8-count routine.';
    fb.className = 'rmlab-fb';
  });

  /* ---- dancer pose, one beat at a time ---- */
  function pose(move, beat, q) {
    /* q runs 0→1 inside the beat; s swells and settles */
    var s = Math.sin(Math.PI * q);
    var tx = 0, ty = 0, rot = 0, aL = 0, aR = 0, side = (beat % 2 === 0) ? 1 : -1;
    if (move === 'step')  { tx = 12 * s * side; ty = -5 * s; aL = -18 * s * side; aR = -18 * s * side; }
    if (move === 'clap')  { ty = -4 * s; aL = 42 * s; aR = -42 * s; }
    if (move === 'jump')  { ty = -44 * s; aL = -115 * s; aR = 115 * s; }
    if (move === 'sway')  { rot = 9 * s * side; aL = 14 * s * side; aR = 14 * s * side; }
    if (move === 'reach') { ty = -8 * s; aL = -150 * s; aR = 150 * s; }
    dancer.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') rotate(' + rot + ' 400 250)');
    armL.setAttribute('transform', 'rotate(' + aL + ' 380 184)');
    armR.setAttribute('transform', 'rotate(' + aR + ' 420 184)');
    shadow.setAttribute('opacity', 0.25 * (1 - 0.5 * (-ty / 44)));
  }
  function neutral() {
    dancer.setAttribute('transform', 'translate(0 0)');
    armL.setAttribute('transform', 'rotate(0 380 184)');
    armR.setAttribute('transform', 'rotate(0 420 184)');
    shadow.setAttribute('opacity', 0.25);
    countTx.textContent = '';
    beatEls.forEach(function (c) { c.setAttribute('fill-opacity', '0.25'); c.setAttribute('r', '11'); });
    slotEls.forEach(function (el) { el.classList.remove('playing'); });
  }
  function markBeat(b) {
    beatEls.forEach(function (c, i) {
      c.setAttribute('fill-opacity', i === b ? '1' : (i < b ? '0.55' : '0.25'));
      c.setAttribute('r', i === b ? '14' : '11');
    });
    slotEls.forEach(function (el, i) { el.classList.toggle('playing', i === b); });
    countTx.textContent = String(b + 1);
  }

  /* ---- judge the routine ---- */
  function patternOf() {
    var two = slots.every(function (m, i) { return m === slots[i % 2]; });
    if (two) return 'two';
    var four = slots.every(function (m, i) { return m === slots[i % 4]; });
    if (four) return 'four';
    return null;
  }
  function feelOf() {
    var sharp = 0, smooth = 0;
    slots.forEach(function (m) {
      if (MOVES[m].kind === 'sharp') sharp++;
      if (MOVES[m].kind === 'smooth') smooth++;
    });
    var tot = sharp - smooth + (tempo === 'fast' ? 3 : tempo === 'slow' ? -3 : 0);
    return { feel: tot >= 3 ? 'sharp' : tot <= -3 ? 'smooth' : 'mix', sharp: sharp, smooth: smooth };
  }
  var FEELWORD = { sharp: 'sharp and bouncy', smooth: 'smooth and flowing', mix: 'a mix of both' };

  function finish() {
    var r = feelOf(), pat = patternOf(), msg;
    var why = 'You used ' + r.sharp + ' sharp move' + (r.sharp === 1 ? '' : 's') + ' (jumps, claps) and ' +
              r.smooth + ' smooth move' + (r.smooth === 1 ? '' : 's') + ' (sways, reaches) at a <strong>' + tempo + ' tempo</strong>';
    if (tempo === 'fast') why += ' — and a fast tempo pulls everything sharper, because the beats come too quickly to flow.';
    else if (tempo === 'slow') why += ' — and a slow tempo smooths everything out, because each beat leaves room to stretch the move.';
    else why += ' — a medium tempo lets the moves themselves decide the feel.';
    if (predict === r.feel) {
      msg = '🎯 Called it! The routine came out <strong>' + FEELWORD[r.feel] + '</strong>, just like you predicted. ' + why +
            ' That\'s reading <strong>tempo</strong> like a choreographer.';
    } else {
      msg = '🔍 You predicted <em>' + FEELWORD[predict] + '</em>, but it danced out <strong>' + FEELWORD[r.feel] + '</strong>. ' + why +
            ' Remember: tempo is the <strong>speed of the beats</strong>, and it can change the whole feel of the same eight moves.';
    }
    if (pat === 'two') { patternDone = true; msg += ' ✨ Bonus: your routine is a <strong>2-count pattern</strong> repeated four times — a pattern repeated is choreography!'; }
    else if (pat === 'four') { patternDone = true; msg += ' ✨ Bonus: counts 5–8 repeat counts 1–4 exactly. That\'s a <strong>pattern</strong> — and a pattern repeated is choreography!'; }
    plays++;
    temposUsed[tempo] = true;
    paintScore();
    var isDone = plays >= 3 && Object.keys(temposUsed).length >= 2 && patternDone;
    if (!isDone) {
      if (!patternDone) msg += ' <em>Coach\'s challenge: build a routine where counts 5–8 repeat counts 1–4 exactly.</em>';
      else if (Object.keys(temposUsed).length < 2) msg += ' <em>Coach\'s challenge: perform the same routine at a different tempo and feel the difference.</em>';
    }
    fb.innerHTML = msg;
    fb.className = 'rmlab-fb' + (predict === r.feel ? ' hit' : '');
    if (isDone && !doneShown) { doneShown = true; done.style.display = 'block'; }
    neutral();
    busy = false;
    gate();
  }

  play.addEventListener('click', function () {
    if (busy || !filled() || !tempo || !predict) return;
    busy = true;
    gate();
    fb.innerHTML = 'Performing your 8 counts at a ' + tempo + ' tempo…';
    fb.className = 'rmlab-fb';
    if (reduce) { markBeat(7); finish(); return; }
    var beatMs = 60000 / TEMPOS[tempo], total = beatMs * 8, t0 = null, last = -1;
    (function step(t) {
      if (t0 === null) t0 = t;
      var el = t - t0;
      if (el >= total) { finish(); return; }
      var b = Math.min(7, Math.floor(el / beatMs));
      if (b !== last) { markBeat(b); last = b; }
      pose(slots[b], b, (el - b * beatMs) / beatMs);
      requestAnimationFrame(step);
    })(performance.now());
  });

  paintSlots();
  paintScore();
})();
