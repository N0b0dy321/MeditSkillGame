(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     trials = จำนวนรอบ, startLevel = ระดับเริ่มต้น, maxLevel = ระดับสูงสุดที่ช่วงวัยนี้จะไปถึง
     speed = ตัวคูณความเร็วปลา (1 = ปกติ)
     ระดับปรับอัตโนมัติ: จับถูกติดกัน 2 รอบ = ขึ้นระดับ, ผิดติดกัน 2 รอบ = ลงระดับ */
  M.DIFFICULTY.fish = {
    g1: { trials: 5, startLevel: 0, maxLevel: 1, speed: 0.6 },
    g2: { trials: 6, startLevel: 0, maxLevel: 2, speed: 0.7 },
    g3: { trials: 8, startLevel: 0, maxLevel: 3, speed: 0.85 },
    g4: { trials: 8, startLevel: 1, maxLevel: 4, speed: 1 },
    g5: { trials: 8, startLevel: 1, maxLevel: 4, speed: 1 },
    g6: { trials: 6, startLevel: 0, maxLevel: 3, speed: 0.65 }
  };

  M.GUIDES.fish = {
    steps: [
      { title: 'ดูปลาที่เรืองแสง', text: 'ต้นรอบจะมีปลาตัวหนึ่งมีวงเรืองแสงล้อมอยู่ ให้จำว่าเป็นตัวไหน' },
      { title: 'มองตามให้ทัน',     text: 'วงจะหายไปและปลาทุกตัวเริ่มว่าย ให้มองตามปลาตัวนั้นไว้' },
      { title: 'แตะปลาตัวนั้น',    text: 'เมื่อปลาหยุดว่าย แตะปลาตัวที่คิดว่าใช่ มีทั้งหมด {trials} รอบ' },
      { title: 'ยากขึ้นเรื่อยๆ',    text: 'จับถูกติดกัน ปลาจะเยอะและเร็วขึ้นเอง จับพลาดติดกัน จะกลับมาง่ายลง' }
    ],
    hint: 'จำปลาตัวที่มีวง แล้วมองตามให้ทัน',
    tip: 'อย่าจ้องที่ปลาตัวเดียวแบบเกร็ง ลองกวาดตามช่วงที่ปลาผ่านกัน · <a href="../references.html#fish">งานวิจัยของเกมนี้</a>'
  };

  /* ระดับ: count = จำนวนปลา, vel = ความเร็ว (เปอร์เซ็นต์ของความกว้างบ่อต่อวินาที), track = วินาทีที่ปลาว่าย */
  var LEVELS = [
    { count: 3, vel: 16, track: 3.5 },
    { count: 4, vel: 20, track: 4 },
    { count: 5, vel: 24, track: 4.5 },
    { count: 6, vel: 28, track: 5 },
    { count: 7, vel: 34, track: 5.5 }
  ];
  var SHOW_MS = 2000;   /* เวลาที่ปลาตัวเป้าหมายมีวงเรืองแสง */

  /* หัวปลาอยู่ทางขวา (ทิศ 0 องศา = ว่ายไปทางขวา) */
  var FISH_SVG =
    '<svg viewBox="0 0 64 40" aria-hidden="true">' +
    '<path d="M20 20 L2 6 L2 34 Z" fill="#F28A1E"/>' +
    '<ellipse cx="38" cy="20" rx="24" ry="15" fill="#F6B13C"/>' +
    '<path d="M30 7 Q38 0 46 7" fill="none" stroke="#F28A1E" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="50" cy="16" r="3.2" fill="#0A0F2C"/></svg>';

  function rnd(k) { return Math.floor(Math.random() * k); }

  M.games.fish = {
    id: 'fish',
    title: 'มองตามปลาตัวจริง',
    pillar: 'EF',
    blurb: 'จำปลาตัวที่เรืองแสง แล้วมองตามให้ทันตอนที่ปลาว่ายสลับกัน',
    levels: LEVELS,

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<p class="phase" id="msg"></p>' +
        '<div class="pond" id="pond" role="img" aria-label="บ่อปลา"></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';

      var msg = stage.querySelector('#msg');
      var pond = stage.querySelector('#pond');
      var fb = stage.querySelector('#fb');
      var large = !!(stage.closest && stage.closest('.ui-large'));
      var FS = large ? 56 : 46;
      pond.style.setProperty('--fs', FS + 'px');

      var level = p.startLevel, maxReached = level, streak = 0, wrongStreak = 0;
      var n = 0, correct = 0;
      var fishes = [], target = 0;
      var phase = 'idle';              /* idle | show | track | pick | reveal */
      var timers = [], stopped = false, raf = 0;
      var phaseClock = 0, last = 0;    /* นาฬิกาเดียว นับเฉพาะตอนแท็บเปิดอยู่ */
      var W = 0, H = 0;

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function measure() { W = pond.clientWidth; H = pond.clientHeight; }

      function place(count) {
        pond.innerHTML = '';
        fishes = [];
        measure();
        var margin = FS * 0.7, tries, x, y, ok, i, j;
        for (i = 0; i < count; i++) {
          tries = 0;
          do {
            x = margin + Math.random() * (W - 2 * margin);
            y = margin + Math.random() * (H - 2 * margin);
            ok = true;
            for (j = 0; j < fishes.length; j++) {
              if (Math.hypot(fishes[j].x - x, fishes[j].y - y) < FS * 1.6) { ok = false; break; }
            }
            tries++;
          } while (!ok && tries < 60);
          var el = document.createElement('div');
          el.className = 'fish';
          el.innerHTML = '<span class="ring"></span><span class="body" style="display:block;width:100%;height:100%">' + FISH_SVG + '</span>';
          pond.appendChild(el);
          fishes.push({
            el: el, body: el.querySelector('.body'), x: x, y: y,
            th: Math.random() * Math.PI * 2, turn: 0, turnLeft: 0
          });
        }
        draw();
      }

      function draw() {
        fishes.forEach(function (f) {
          f.el.style.transform = 'translate(' + (f.x - FS / 2).toFixed(1) + 'px,' + (f.y - FS / 2).toFixed(1) + 'px)';
          var flip = Math.cos(f.th) < 0 ? ' scaleY(-1)' : '';
          f.body.style.transform = 'rotate(' + f.th.toFixed(3) + 'rad)' + flip;
        });
      }

      function step(dt) {
        var v = (LEVELS[level].vel / 100) * W * p.speed;
        var m = FS * 0.5;
        fishes.forEach(function (f) {
          f.turnLeft -= dt;
          if (f.turnLeft <= 0) { f.turn = (Math.random() * 2 - 1) * 1.6; f.turnLeft = 0.7 + Math.random() * 1.2; }
          f.th += f.turn * dt;
          f.x += Math.cos(f.th) * v * dt;
          f.y += Math.sin(f.th) * v * dt;
          if (f.x < m)     { f.x = m;     f.th = Math.PI - f.th; }
          if (f.x > W - m) { f.x = W - m; f.th = Math.PI - f.th; }
          if (f.y < m)     { f.y = m;     f.th = -f.th; }
          if (f.y > H - m) { f.y = H - m; f.th = -f.th; }
        });
      }

      function loop(now) {
        if (stopped) return;
        var dt = Math.min((now - last) / 1000, 0.05);   /* แท็บถูกซ่อน: ช่วงที่หายไปไม่นับ */
        last = now;
        if (phase === 'track') {
          measure();
          step(dt);
          draw();
          phaseClock += dt;
          if (phaseClock >= LEVELS[level].track) beginPick();
        }
        raf = requestAnimationFrame(loop);
      }

      function startRound() {
        if (stopped) return;
        n++;
        api.hud({ round: 'รอบ ' + n + ' จาก ' + p.trials, score: correct });
        var L = LEVELS[level];
        place(L.count);
        target = rnd(L.count);
        fb.textContent = '';
        fb.classList.remove('good');
        pond.classList.remove('pick');
        phase = 'show';
        msg.textContent = 'จำปลาตัวที่มีวง';
        fishes[target].el.classList.add('mark');
        later(function () {
          fishes[target].el.classList.remove('mark');
          msg.textContent = 'มองตามปลาตัวนั้น';
          phaseClock = 0;
          last = performance.now();
          phase = 'track';
        }, SHOW_MS);
      }

      function beginPick() {
        phase = 'pick';
        msg.textContent = 'ปลาตัวไหนคือตัวนั้น? แตะเลย';
        pond.classList.add('pick');
      }

      function answer(i) {
        phase = 'reveal';
        pond.classList.remove('pick');
        var ok = i === target;
        fishes[target].el.classList.add('right');
        if (ok) {
          correct++;
          wrongStreak = 0;
          streak++;
          if (streak >= 2 && level < p.maxLevel) { level++; streak = 0; if (level > maxReached) maxReached = level; }
          fb.textContent = 'ถูกต้อง';
          fb.classList.add('good');
        } else {
          fishes[i].el.classList.add('wrong');
          streak = 0;
          wrongStreak++;
          if (wrongStreak >= 2 && level > 0) { level--; wrongStreak = 0; }
          fb.textContent = 'ไม่ใช่ตัวนี้ ปลาตัวที่ถูกมีวงสีเขียว';
          fb.classList.remove('good');
        }
        api.hud({ score: correct });
        later(function () { if (n >= p.trials) finish(); else startRound(); }, 1500);
      }

      function finish() {
        api.finish({
          score: correct,
          maxScore: p.trials,
          extra: [
            'จับถูก ' + correct + ' จาก ' + p.trials + ' รอบ (' + Math.round(correct / p.trials * 100) + '%)',
            'ระดับสูงสุดที่ไปถึง ' + (maxReached + 1) + ' จาก 5 (ปลามากสุด ' + LEVELS[maxReached].count + ' ตัว)'
          ]
        });
      }

      pond.addEventListener('pointerdown', function (ev) {
        if (phase !== 'pick' || stopped) return;
        var r = pond.getBoundingClientRect();
        var x = (ev.clientX - r.left) * (W / r.width), y = (ev.clientY - r.top) * (H / r.height);
        var best = -1, bd = FS * 1.1;      /* ต้องแตะใกล้ตัวปลาในระยะที่กำหนด */
        fishes.forEach(function (f, i) {
          var d = Math.hypot(f.x - x, f.y - y);
          if (d < bd) { bd = d; best = i; }
        });
        if (best >= 0) answer(best);
      });

      api.hud({ round: 'รอบ 1 จาก ' + p.trials, score: 0 });
      last = performance.now();
      raf = requestAnimationFrame(loop);
      later(startRound, 400);

      M.games.fish._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: phase, target: target, level: level, fish: fishes.map(function (f) { return { x: f.x, y: f.y }; }) };
      };
      return {
        stop: function () { stopped = true; timers.forEach(clearTimeout); cancelAnimationFrame(raf); }
      };
    }
  };
})();