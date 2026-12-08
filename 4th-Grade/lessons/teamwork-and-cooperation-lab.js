/* Team Strategy Lab · Unit 1.10 · Teamwork & Cooperation */
(function () {
  var root = document.querySelector('.tslab');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var team = $('#tslTeam'), go = $('.tslab-go'), fb = $('.tslab-fb'),
      score = $('.tslab-score'), done = $('.tslab-done'), resetBtn = $('.tslab-reset');
  var stones = root.querySelectorAll('.tsl-stone');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var NAMES = { maya: 'Maya', theo: 'Theo', jo: 'Jo' };
  var BEST = { caller: 'maya', mats: 'theo', cheer: 'jo' };
  var ROLE_NAMES = { caller: 'Caller', mats: 'Stone Mover', cheer: 'Cheer Captain' };
  /* why-feedback when the wrong kid holds a role */
  var WHY = {
    caller: {
      theo: 'Theo called the steps, but his arms were busy and his calls came late — Maya’s loud, clear voice carries across the whole gym. That’s <strong>communication</strong>: the job goes to the clearest voice.',
      jo: 'Jo is still new and nervous, so the calls came out too quiet and the team missed a step. That’s not a talent problem — it’s a <strong>communication</strong> fit problem. Maya’s voice fits the Caller job.'
    },
    mats: {
      maya: 'Maya fought the heavy stones while her big voice went unused — they slipped twice. Theo’s steady arms fit the Stone Mover job.',
      jo: 'The stones were heavier than Jo expected and the line slowed way down. Theo’s strong, steady arms fit the Stone Mover job.'
    },
    cheer: {
      maya: 'Maya cheered great — but that buried the loudest voice in a job anyone could do. The best teams use <em>every</em> strength.',
      theo: 'Theo’s cheers were fine, but his strong arms sat unused. Jo has the best "you got this!" in class — <strong>encouragement</strong> is a real skill, and it was Jo’s.'
    }
  };
  var HUDDLE_FB = {
    listen: '👂 Great huddle — everyone spoke, then you decided. Remember the science: the best teams give everyone roughly equal speaking time.',
    fast: '🗣️ Letting one athlete decide skipped two voices — the plan had holes nobody got to point out. <strong>Listening</strong> means hearing teammates’ ideas before talking over them.',
    skip: '🏃 No huddle, no plan — nobody knew whose turn it was or which stone was next. Cooperation starts <em>before</em> the whistle, with communication.'
  };
  var dxByTotal = [30, 70, 180, 290, 400, 606];

  var huddle = null, roles = { caller: null, mats: null, cheer: null },
      pred = null, busy = false, attempts = 0, best = 0, perfect = false;

  function ready() {
    go.disabled = busy || !(huddle && pred && roles.caller && roles.mats && roles.cheer);
  }

  root.querySelectorAll('.tslab-h').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      root.querySelectorAll('.tslab-h').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      huddle = b.dataset.h; ready();
    });
  });
  root.querySelectorAll('.tslab-p').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      root.querySelectorAll('.tslab-p').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      pred = b.dataset.p; ready();
    });
  });
  root.querySelectorAll('.tslab-k').forEach(function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      var role = b.dataset.role, kid = b.dataset.kid;
      /* one kid, one role: unpick this kid everywhere else */
      root.querySelectorAll('.tslab-k').forEach(function (o) {
        if (o.dataset.role === role || o.dataset.kid === kid) o.setAttribute('aria-pressed', 'false');
      });
      Object.keys(roles).forEach(function (r) { if (roles[r] === kid) roles[r] = null; });
      b.setAttribute('aria-pressed', 'true');
      roles[role] = kid; ready();
    });
  });

  function setStones(n) {
    stones.forEach(function (s, i) { s.classList.toggle('on', i < n); });
  }
  function setTeam(dx, dy, rot) {
    team.setAttribute('transform', 'translate(' + dx + ',' + (dy || 0) + ')' + (rot ? ' rotate(' + rot + ' ' + (134 + dx) + ' 300)' : ''));
  }

  go.addEventListener('click', function () {
    if (busy || go.disabled) return;
    busy = true; ready();
    var hudPts = huddle === 'listen' ? 2 : huddle === 'fast' ? 1 : 0;
    var matches = 0;
    Object.keys(BEST).forEach(function (r) { if (roles[r] === BEST[r]) matches++; });
    var total = hudPts + matches;                 /* 0–5 stones reached */
    var madeIt = total === 5;
    var dx = dxByTotal[total];
    var ms = 700 + total * 300;

    function fin() {
      setStones(Math.min(total, 5));
      attempts++;
      if (total > best) best = total;
      if (madeIt) perfect = true;

      var parts = [];
      if (madeIt) {
        parts.push('🏁 <strong>All the way across — all 5 stones!</strong> Every role fit a real strength, and the huddle heard every voice.');
      } else if (total >= 3) {
        parts.push('😮 <strong>So close!</strong> The team reached stone ' + total + ' of 5, then stalled. Here’s why:');
      } else {
        parts.push('💧 <strong>Stuck early</strong> — only ' + (total === 0 ? 'the river’s edge' : 'stone ' + total) + '. Here’s why:');
      }
      parts.push(HUDDLE_FB[huddle]);
      Object.keys(BEST).forEach(function (r) {
        if (roles[r] !== BEST[r]) parts.push('❌ <strong>' + ROLE_NAMES[r] + ':</strong> ' + WHY[r][roles[r]]);
      });
      if (matches === 3) parts.push('✅ Every role matched a real strength — that’s "every member brings something different to the table."');
      var predRight = (pred === 'make') === madeIt;
      parts.push(predRight
        ? '🎯 Your prediction was right — you’re reading your team like a coach.'
        : '🤔 Your prediction missed — good coaches adjust. Use the feedback above and plan the next attempt.');
      if (madeIt && !(attempts >= 3)) parts.push('Can you explain WHY this setup worked? Try a different huddle or role mix and watch what changes.');

      fb.innerHTML = parts.join('<br/>');
      fb.className = 'tslab-fb' + (madeIt ? ' win' : '');
      score.textContent = 'Attempts: ' + attempts + ' · Best crossing: ' + best + ' of 5 stones';
      if (attempts >= 3 && perfect) done.style.display = 'block';

      setTimeout(function () {
        setTeam(0); setStones(0); busy = false; ready();
      }, reduce ? 80 : 1400);
    }

    if (reduce) { setTeam(dx); fin(); return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var q = Math.min((t - t0) / ms, 1);
      var e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;   /* ease in-out */
      var hop = -7 * Math.abs(Math.sin(Math.PI * Math.max(total, 1) * e));
      setTeam(dx * e, hop);
      if (q < 1) { requestAnimationFrame(step); return; }
      if (madeIt) { setTeam(dx, 0); fin(); return; }
      /* wobble: the team teeters where it stalled */
      var w0 = null, wms = 650;
      (function wob(t2) {
        if (!w0) w0 = t2;
        var p = Math.min((t2 - w0) / wms, 1);
        setTeam(dx, 0, 3.5 * Math.sin(p * Math.PI * 4) * (1 - p));
        if (p < 1) requestAnimationFrame(wob); else { setTeam(dx, 0); fin(); }
      })(performance.now());
    }
    requestAnimationFrame(step);
  });

  resetBtn.addEventListener('click', function () {
    if (busy) return;
    huddle = null; pred = null; roles = { caller: null, mats: null, cheer: null };
    attempts = 0; best = 0; perfect = false;
    root.querySelectorAll('.tslab-h,.tslab-p,.tslab-k').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    setTeam(0); setStones(0);
    fb.innerHTML = 'Fresh clipboard. Plan the huddle, hand out the roles, lock in a prediction — then run the attempt.';
    fb.className = 'tslab-fb';
    score.textContent = 'Attempts: 0 · Best crossing: 0 of 5 stones';
    done.style.display = 'none';
    ready();
  });
})();
