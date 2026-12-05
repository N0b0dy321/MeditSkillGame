(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};

  /* สี/คำเหมือนเกม Stroop ในเว็บจริง (Stroop.tsx) เพื่อให้ย้ายเป็น .tsx ได้ง่าย
     ตอบ "สีของตัวอักษร" ไม่ใช่ความหมายของคำ
     ความยากปรับอัตโนมัติ 5 ระดับ: ตอบถูกติดกัน 3 ข้อ = ขึ้นระดับ, ตอบผิดติดกัน 2 ข้อ = ลดระดับ
     ยิ่งสูง คำกับสีของตัวอักษรยิ่งไม่ตรงกันบ่อย และเวลาต่อข้อสั้นลง */
  var ALL_COLORS = [
    { name: 'แดง',     hex: '#d23b2b' },
    { name: 'น้ำเงิน', hex: '#2550d9' },
    { name: 'เขียว',   hex: '#1f8a3b' },
    { name: 'ส้ม',     hex: '#e07000' }
  ];
  var P_INCONGRUENT = [0.3, 0.5, 0.7, 0.85, 1];   /* โอกาสที่คำไม่ตรงกับสีตัวอักษร */
  var TIME_FACTOR   = [1, 0.9, 0.8, 0.7, 0.6];    /* คูณกับเวลาต่อข้อพื้นฐาน */

  M.games.stroop = {
    id: 'stroop',
    title: 'ตัวอักษรสีอะไร',
    pillar: 'EF',
    blurb: 'ตอบสีของตัวอักษร ไม่ใช่คำที่อ่านได้',

    mount: function (stage, p, api) {
      var colors = ALL_COLORS.slice(0, p.colors);
      var pause = p.pause != null ? p.pause : 450;

      var btns = '';
      colors.forEach(function (c, i) {
        btns += '<button class="btn btn-choice" type="button" data-i="' + i + '">' +
          '<span class="sw" style="background:' + c.hex + '" aria-hidden="true"></span>' + c.name + '</button>';
      });
      stage.innerHTML =
        '<div class="timebar" aria-hidden="true"><i id="bar"></i></div>' +
        '<div class="wordcard"><span class="word" id="word"></span></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>' +
        '<div class="choices">' + btns + '</div>';

      var bar = stage.querySelector('#bar');
      var wordEl = stage.querySelector('#word');
      var fb = stage.querySelector('#fb');

      var level = 0, streak = 0, wrongStreak = 0, maxLevel = 0;
      var n = 0, correct = 0, rts = [], locked = true, cur = null, shownAt = 0;
      var timers = [], stopped = false;
      var deadline = 0, limitMs = 0, raf = 0, hiddenAt = 0;

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

      function rnd(k) { return Math.floor(Math.random() * k); }

      /* จับเวลาต่อข้อด้วยนาฬิกาเดียว (performance.now) ทั้งแถบเวลาและการหมดเวลาอ่านจากค่าเดียวกัน
         ไม่ใช้ setTimeout คู่กับ CSS transition เพราะสองตัวนี้เดินไม่พร้อมกัน ทำให้แถบกับเวลาจริงเพี้ยน */
      function startTimer(limit) {
        limitMs = limit;
        deadline = performance.now() + limit;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(tick);
      }
      function stopTimer() { cancelAnimationFrame(raf); }
      function tick() {
        if (stopped || locked) return;
        var left = deadline - performance.now();
        bar.style.transform = 'scaleX(' + Math.max(0, left / limitMs) + ')';
        if (left <= 0) { answer(null); return; }
        raf = requestAnimationFrame(tick);
      }

      /* สลับแท็บหรือย่อหน้าต่าง: หยุดนับเวลา กลับมาแล้วเดินต่อจากเดิม ไม่ให้เสียคะแนนโดยไม่ตั้งใจ */
      function onVis() {
        if (document.hidden) { hiddenAt = performance.now(); stopTimer(); return; }
        if (!hiddenAt) return;
        var gap = performance.now() - hiddenAt;
        hiddenAt = 0;
        if (!locked && !stopped) { deadline += gap; shownAt += gap; stopTimer(); raf = requestAnimationFrame(tick); }
      }

      function next() {
        if (stopped) return;
        n++;
        api.hud({ round: 'ข้อ ' + n + ' จาก ' + p.trials, score: correct });
        var ink = rnd(colors.length);
        var word = ink;
        if (Math.random() < P_INCONGRUENT[level] && colors.length > 1) {
          while (word === ink) word = rnd(colors.length);
        }
        cur = { word: word, ink: ink };
        wordEl.textContent = colors[word].name;
        wordEl.style.color = colors[ink].hex;
        fb.textContent = '';
        fb.classList.remove('good');

        var limit = p.baseSec * 1000 * TIME_FACTOR[level];
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(1)';
        locked = false;
        shownAt = performance.now();
        startTimer(limit);
      }

      function answer(i) {
        if (locked || stopped) return;
        locked = true;
        stopTimer();
        var rt = Math.round(performance.now() - shownAt);
        var ok = i === cur.ink;
        if (ok) {
          correct++;
          rts.push(rt);
          wrongStreak = 0;
          streak++;
          if (streak >= 3 && level < (p.maxLevel != null ? p.maxLevel : 4)) { level++; streak = 0; if (level > maxLevel) maxLevel = level; }
          fb.textContent = 'ถูกต้อง';
          fb.classList.add('good');
        } else {
          streak = 0;
          wrongStreak++;
          if (wrongStreak >= 2 && level > 0) { level--; wrongStreak = 0; }
          fb.textContent = i === null ? 'หมดเวลา · คำตอบคือ ' + colors[cur.ink].name
                                      : 'ไม่ถูก · คำตอบคือ ' + colors[cur.ink].name;
        }
        api.hud({ score: correct });
        later(function () { if (n >= p.trials) finish(); else next(); }, pause);
      }

      function finish() {
        var avg = rts.length ? Math.round(rts.reduce(function (a, b) { return a + b; }, 0) / rts.length) : 0;
        api.finish({
          score: correct,
          maxScore: p.trials,
          extra: [
            'ตอบถูก ' + correct + ' จาก ' + p.trials + ' ข้อ (' + Math.round(correct / p.trials * 100) + '%)',
            (rts.length ? 'ความไวเฉลี่ย ' + avg + ' มิลลิวินาที' : 'ยังไม่มีข้อที่ตอบถูก จึงไม่มีค่าความไว'),
            'ระดับความยากสูงสุด ' + (maxLevel + 1) + ' จาก 5'
          ]
        });
      }

      stage.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest('button[data-i]');
        if (b) answer(Number(b.getAttribute('data-i')));
      });

      api.hud({ round: 'ข้อ 1 จาก ' + p.trials, score: 0 });
      document.addEventListener('visibilitychange', onVis);
      later(next, 400);

      return {
        stop: function () {
          stopped = true;
          timers.forEach(clearTimeout);
          stopTimer();
          document.removeEventListener('visibilitychange', onVis);
        }
      };
    }
  };
})();