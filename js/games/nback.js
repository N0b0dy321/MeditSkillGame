(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     n = ย้อนกลับกี่ขั้น, grid = ขนาดตาราง (grid x grid), trials = จำนวนครั้งที่ไฟติดทั้งหมด,
     stepMs = เวลาที่ไฟติดต่อครั้ง (มิลลิวินาที), matchRate = สัดส่วนครั้งที่ตรงกับ n ขั้นก่อน */
  M.DIFFICULTY.nback = {
    g1: { n: 1, grid: 2, trials: 12, stepMs: 4000, matchRate: 0.35 },
    g2: { n: 1, grid: 3, trials: 16, stepMs: 3500, matchRate: 0.33 },
    g3: { n: 1, grid: 3, trials: 20, stepMs: 3000, matchRate: 0.33 },
    g4: { n: 2, grid: 3, trials: 22, stepMs: 3000, matchRate: 0.3 },
    g5: { n: 2, grid: 3, trials: 26, stepMs: 2600, matchRate: 0.3 },
    g6: { n: 1, grid: 3, trials: 14, stepMs: 4200, matchRate: 0.33 }
  };

  M.GUIDES.nback = {
    steps: [
      { title: 'ดูช่องที่สว่าง',      text: 'ในตาราง จะมีช่องสว่างขึ้นทีละช่อง ดูให้จำว่าช่องไหน' },
      { title: 'เทียบกับ {n} ครั้งก่อน', text: 'ถามตัวเองว่า "ช่องนี้ ตรงกับช่องที่สว่างเมื่อ {n} ครั้งก่อนไหม" ถ้าตรงกด "ตรง" ถ้าไม่ตรงกด "ไม่ตรง"' },
      { title: 'ช่วงแรกยังไม่ต้องตอบ', text: '{n} ครั้งแรกยังไม่มีอะไรให้เทียบ ให้จำไว้เฉยๆ' },
      { title: 'เก็บคะแนน',            text: 'มีทั้งหมด {trials} ครั้ง ตอบถูกครั้งละ 1 คะแนน ถ้าไม่ได้กดทัน นับว่าตอบไม่ถูก' }
    ],
    hint: 'ช่องนี้ ตรงกับ {n} ครั้งก่อนไหม',
    tip: 'ลองท่องในใจต่อเนื่อง เช่น "บนซ้าย... ล่างขวา... บนซ้าย" จะเห็นว่าตรงกันตอนไหน'
  };

  function rnd(k) { return Math.floor(Math.random() * k); }

  M.games.nback = {
    id: 'nback',
    title: 'จำย้อนหลัง',
    pillar: 'EF',
    blurb: 'ดูช่องที่สว่าง แล้วบอกว่าตรงกับเมื่อ n ครั้งก่อนไหม',

    mount: function (stage, p, api) {
      var cells = p.grid * p.grid;
      stage.innerHTML =
        '<div class="nbq" id="q"></div>' +
        '<div class="nbgrid g' + p.grid + '" id="grid" role="img" aria-label="ตารางช่อง"></div>' +
        '<div class="nbbtns"><button type="button" class="btn nb-yes" id="yes">ตรง</button><button type="button" class="btn nb-no" id="no">ไม่ตรง</button></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';
      var q = stage.querySelector('#q'), grid = stage.querySelector('#grid'), fb = stage.querySelector('#fb');
      var yes = stage.querySelector('#yes'), no = stage.querySelector('#no');
      for (var i = 0; i < cells; i++) { var d = document.createElement('div'); d.className = 'nbcell'; d.setAttribute('data-c', i); grid.appendChild(d); }
      var cellEls = grid.children;

      /* สร้างลำดับล่วงหน้า: ครั้งที่ index>=n มีโอกาสตรงตาม matchRate */
      var seq = [], isMatch = [];
      for (var t = 0; t < p.trials; t++) {
        if (t >= p.n && Math.random() < p.matchRate) { seq.push(seq[t - p.n]); isMatch.push(true); }
        else {
          var c;
          do { c = rnd(cells); } while (t >= p.n && c === seq[t - p.n]);
          seq.push(c); isMatch.push(false);
        }
      }

      var t = -1, correct = 0, scored = 0, stopped = false, timers = [], answered = true, canAnswer = false;
      var hit = 0, miss = 0, fa = 0, cr = 0, late = 0;

      function later(fn, ms) { var x = setTimeout(fn, ms); timers.push(x); }
      function setBtns(on) { yes.disabled = no.disabled = !on; }
      q.innerHTML = 'ตรงกับเมื่อ <b>' + p.n + '</b> ครั้งก่อนไหม';

      function step() {
        if (stopped) return;
        t++;
        if (t >= p.trials) return finish();
        Array.prototype.forEach.call(cellEls, function (c) { c.classList.remove('lit'); c.innerHTML = ''; });
        var el = cellEls[seq[t]];
        el.classList.add('lit');
        el.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,14 61,38 88,41 68,59 74,86 50,72 26,86 32,59 12,41 39,38" fill="#fff" stroke="#1d2540" stroke-width="4" stroke-linejoin="round"/></svg>';
        fb.textContent = '';
        api.hud({ round: 'ครั้งที่ ' + (t + 1) + ' จาก ' + p.trials, score: correct });
        if (t < p.n) {
          answered = true; canAnswer = false; setBtns(false);
          fb.textContent = 'จำช่องนี้ไว้';
        } else {
          answered = false; canAnswer = true; setBtns(true);
        }
        later(function () {
          if (canAnswer && !answered) { late++; if (isMatch[t]) miss++; else { /* ไม่ได้กด ถือว่าไม่ถูก */ } answered = true; canAnswer = false; setBtns(false); fb.textContent = 'ไม่ทัน'; scored++; }
          later(function () { /* พักสั้นๆ ให้เห็นว่าช่องดับก่อนครั้งต่อไป */
            Array.prototype.forEach.call(cellEls, function (c) { c.classList.remove('lit'); c.innerHTML = ''; });
            later(step, 350);
          }, 450);
        }, p.stepMs);
      }

      function answer(sayMatch) {
        if (!canAnswer || answered || stopped) return;
        answered = true; canAnswer = false; setBtns(false); scored++;
        var truth = isMatch[t], ok = sayMatch === truth;
        if (ok) { correct++; if (truth) hit++; else cr++; } else { if (truth) miss++; else fa++; }
        fb.textContent = ok ? 'ถูกต้อง' : (truth ? 'จริงๆ แล้วตรง' : 'จริงๆ แล้วไม่ตรง');
        api.hud({ score: correct });
      }
      yes.onclick = function () { answer(true); };
      no.onclick = function () { answer(false); };
      setBtns(false);

      function finish() {
        var maxScore = p.trials - p.n;
        var matches = hit + miss - 0;
        var extra = [
          'ตอบถูก ' + correct + ' จาก ' + maxScore + ' ครั้ง (' + Math.round(correct / maxScore * 100) + '%)',
          'บอกว่า "ตรง" ถูก ' + hit + ' ครั้ง จากครั้งที่ตรงจริง ' + (hit + miss) + ' ครั้ง',
          'บอกว่า "ตรง" ผิด ' + fa + ' ครั้ง'
        ];
        if (late) extra.push('ไม่ทันกด ' + late + ' ครั้ง');
        api.finish({ score: correct, maxScore: maxScore, extra: extra });
      }

      api.hud({ round: 'ครั้งที่ 1 จาก ' + p.trials, score: 0 });
      later(step, 500);

      M.games.nback._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: canAnswer && !answered ? 'ask' : 'wait', t: t, match: isMatch[t], n: p.n, cells: cells, seq: seq.slice() };
      };
      return { stop: function () { stopped = true; timers.forEach(clearTimeout); } };
    }
  };
})();