(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};

  /* กติกา: ภาพ go = แตะ, ภาพระเบิด = ห้ามแตะ
     ปรับความยากอัตโนมัติ 5 ระดับ: ถูกติดกัน 5 ครั้ง = ขึ้นระดับ, พลาดติดกัน 2 ครั้ง = ลงระดับ
     ระดับยิ่งสูง ภาพโชว์ยิ่งสั้น
     คะแนน = (อัตราแตะโดน go − อัตราแตะโดนระเบิด) × 100 ทำให้แตะทุกภาพหรือไม่แตะเลยได้ 0 */
  var TIME_FACTOR = [1, 0.9, 0.8, 0.7, 0.6];

  M.games.gonogo = {
    id: 'gonogo',
    title: 'ยับยั้งชั่งใจ',
    pillar: 'EF/AQ',
    blurb: 'แตะเมื่อเห็นวงกลมส้ม หยุดมือเมื่อเห็นระเบิด',

    mount: function (stage, p, api) {
      var readySec = p.ready != null ? p.ready : 3;
      stage.innerHTML =
        '<p class="count" id="count"></p>' +
        '<div class="gng-field"><div class="stim" id="stim"></div></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>' +
        '<button class="btn btn-hold" id="tap" type="button">แตะเมื่อเห็นวงกลมส้ม</button>';

      var countEl = stage.querySelector('#count');
      var stim = stage.querySelector('#stim');
      var fb = stage.querySelector('#fb');
      var tapBtn = stage.querySelector('#tap');

      /* ลำดับภาพ: สุ่มตามสัดส่วน ภาพแรกเป็น go เสมอ และระเบิดไม่ติดกันเกิน 2 ภาพ */
      var nGo = Math.round(p.trials * p.goRatio), nNo = p.trials - nGo;
      var order = [];
      for (var i = 0; i < nGo; i++) order.push(true);
      for (i = 0; i < nNo; i++) order.push(false);
      for (var tries = 0; tries < 50; tries++) {
        for (i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = order[i]; order[i] = order[j]; order[j] = t;
        }
        var okSeq = order[0];
        for (i = 2; i < order.length && okSeq; i++) if (!order[i] && !order[i - 1] && !order[i - 2]) okSeq = false;
        if (okSeq) break;
      }

      var n = 0, hits = 0, misses = 0, fas = 0, rejects = 0, rts = [];
      var level = 0, maxLevel = 0, streak = 0, errStreak = 0;
      var live = false, isGo = false, shownAt = 0, responded = false;
      var timers = [], trialTimer = null, stopped = false;

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      /* คิดจากภาพที่เห็นไปแล้ว (จบเกมแล้ว = ทุกภาพ) */
      function score() {
        var seenGo = hits + misses, seenNo = fas + rejects;
        var hr = seenGo ? hits / seenGo : 0, far = seenNo ? fas / seenNo : 0;
        return Math.round(Math.max(0, hr - far) * 100);
      }
      function say(text, good) {
        fb.textContent = text;
        fb.classList.toggle('good', !!good);
      }
      function grade(ok) {
        if (ok) {
          errStreak = 0;
          streak++;
          if (streak >= 5 && level < 4) { level++; streak = 0; if (level > maxLevel) maxLevel = level; }
        } else {
          streak = 0;
          errStreak++;
          if (errStreak >= 2 && level > 0) { level--; errStreak = 0; }
        }
      }

      function runReady(k) {
        if (stopped) return;
        if (k <= 0) { countEl.textContent = ''; next(); return; }
        countEl.textContent = k;
        say('เตรียมพร้อม');
        later(function () { runReady(k - 1); }, 1000);
      }

      function next() {
        if (stopped) return;
        if (n >= p.trials) { finish(); return; }
        isGo = order[n];
        n++;
        api.hud({ round: 'ภาพ ' + n + ' จาก ' + p.trials + ' · ระดับ ' + (level + 1), score: score() });
        say('');
        stim.className = 'stim ' + (isGo ? 'go' : 'nogo');
        stim.textContent = isGo ? 'go' : '✕';
        stim.setAttribute('aria-label', isGo ? 'วงกลมส้ม แตะ' : 'ระเบิด ห้ามแตะ');
        void stim.offsetWidth;
        stim.classList.add('show');
        live = true;
        responded = false;
        shownAt = performance.now();
        trialTimer = setTimeout(endTrial, p.showSec * 1000 * TIME_FACTOR[level]);
      }

      function endTrial() {
        if (stopped || !live) return;
        live = false;
        clearTimeout(trialTimer);
        stim.classList.remove('show');
        if (!responded) {
          if (isGo) { misses++; grade(false); say('ช้าไป ลองแตะให้ไวขึ้น'); }
          else { rejects++; grade(true); say('เก่งมาก หยุดมือได้', true); }
        }
        api.hud({ score: score() });
        later(next, p.gapSec * 1000);
      }

      function tap() {
        if (stopped) return;
        tapBtn.classList.add('pressed');
        later(function () { tapBtn.classList.remove('pressed'); }, 120);
        if (!live || responded) return;
        responded = true;
        if (isGo) {
          hits++;
          rts.push(Math.round(performance.now() - shownAt));
          grade(true);
          say('ดีมาก', true);
        } else {
          fas++;
          grade(false);
          say('อุ๊ย ระเบิด ห้ามแตะนะ');
        }
        /* แตะแล้วจบภาพนั้นทันที ไม่ต้องรอจนหมดเวลา */
        endTrial();
      }

      tapBtn.addEventListener('pointerdown', function (ev) { ev.preventDefault(); tap(); });
      stim.addEventListener('pointerdown', function (ev) { ev.preventDefault(); tap(); });
      function onKey(ev) { if (ev.code === 'Space') { ev.preventDefault(); if (!ev.repeat) tap(); } }
      /* กัน Spacebar ไปกดปุ่มที่ค้าง focus อยู่ (เช่นปุ่มช่วงวัย) ตอนปล่อยปุ่ม */
      function onKeyUp(ev) { if (ev.code === 'Space') ev.preventDefault(); }
      document.addEventListener('keydown', onKey);
      document.addEventListener('keyup', onKeyUp);

      function finish() {
        var avg = rts.length ? Math.round(rts.reduce(function (a, b) { return a + b; }, 0) / rts.length) : 0;
        api.finish({
          score: score(),
          maxScore: 100,
          extra: [
            'แตะวงกลมส้มทัน ' + hits + ' จาก ' + nGo + ' ภาพ',
            'หยุดมือได้ตอนเจอระเบิด ' + rejects + ' จาก ' + nNo + ' ภาพ',
            rts.length ? 'ความไวเฉลี่ย ' + avg + ' มิลลิวินาที' : 'ยังไม่มีภาพที่แตะทัน',
            'ระดับความยากสูงสุด ' + (maxLevel + 1) + ' จาก 5'
          ]
        });
      }

      api.hud({ round: 'เตรียมพร้อม', score: 0 });
      if (readySec <= 0) next(); else runReady(readySec);
      return {
        stop: function () {
          stopped = true;
          timers.forEach(clearTimeout);
          clearTimeout(trialTimer);
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('keyup', onKeyUp);
        }
      };
    }
  };
})();
