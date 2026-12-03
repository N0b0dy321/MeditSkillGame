(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     trials = จำนวนโจทย์, startLevel/maxLevel = ระดับเริ่มต้น/สูงสุดของช่วงวัยนี้
     stepMs = ความเร็วที่หุ่นเดินตอนรันโปรแกรม (มาก = ช้า)
     ระดับปรับอัตโนมัติ: แก้ได้ติดกัน 2 โจทย์ = ขึ้นระดับ, แก้ไม่ได้ติดกัน 2 โจทย์ = ลงระดับ */
  M.DIFFICULTY.robot = {
    g1: { trials: 4, startLevel: 0, maxLevel: 1, stepMs: 700 },
    g2: { trials: 5, startLevel: 0, maxLevel: 2, stepMs: 600 },
    g3: { trials: 6, startLevel: 0, maxLevel: 3, stepMs: 500 },
    g4: { trials: 6, startLevel: 1, maxLevel: 4, stepMs: 450 },
    g5: { trials: 6, startLevel: 1, maxLevel: 4, stepMs: 450 },
    g6: { trials: 4, startLevel: 0, maxLevel: 3, stepMs: 700 }
  };

  M.GUIDES.robot = {
    steps: [
      { title: 'ดูทางไปดาว',      text: 'หุ่นยนต์อยู่ที่ช่องเริ่มต้น ดาวคือเป้าหมาย ช่องสีเทาเข้มเป็นกำแพง เดินผ่านไม่ได้' },
      { title: 'เขียนคำสั่ง',      text: 'แตะปุ่มลูกศรเพื่อเรียงคำสั่งเดิน แตะคำสั่งในแถวเพื่อลบออก' },
      { title: 'กดเริ่ม',          text: 'หุ่นจะเดินตามคำสั่งทีละขั้น ถ้าไม่ถึงดาว แก้คำสั่งแล้วลองใหม่ได้ โจทย์ละ 3 ครั้ง มีทั้งหมด {trials} โจทย์' },
      { title: 'ใช้ตัวคูณ (ระดับสูง)', text: 'ระดับที่มีตัวเลข ×2 ×3 เลือกตัวเลขก่อน แล้วแตะลูกศร หุ่นจะเดินทิศนั้นซ้ำตามจำนวน ช่วยให้ใช้คำสั่งน้อยลง' }
    ],
    hint: 'เรียงคำสั่งให้หุ่นเดินไปถึงดาว',
    tip: 'ลองไล่ในหัวทีละช่องก่อนกดเริ่ม · <a href="../references.html#robot">งานวิจัยของเกมนี้</a>'
  };

  /* ระดับ: size = ขนาดตาราง, segs = จำนวนช่วงทางตรง, maxRun = ความยาวทางตรงสูงสุด,
     walls = จำนวนกำแพง, coins = จำนวนเหรียญที่ต้องเก็บ, times = ใช้ตัวคูณได้ไหม, slack = คำสั่งเผื่อ */
  var LEVELS = [
    { size: 4, segs: 2, maxRun: 2, walls: 0, coins: 0, times: false, slack: 1 },
    { size: 5, segs: 3, maxRun: 2, walls: 2, coins: 0, times: false, slack: 1 },
    { size: 5, segs: 3, maxRun: 3, walls: 3, coins: 0, times: true,  slack: 1 },
    { size: 6, segs: 4, maxRun: 4, walls: 5, coins: 2, times: true,  slack: 1 },
    { size: 6, segs: 5, maxRun: 4, walls: 7, coins: 3, times: true,  slack: 0 }
  ];
  var DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  var ARROW = { U: '↑', D: '↓', L: '←', R: '→' };
  var NAME = { U: 'ขึ้น', D: 'ลง', L: 'ซ้าย', R: 'ขวา' };
  var TRIES = 3;

  function rnd(k) { return Math.floor(Math.random() * k); }
  function pick(a) { return a[rnd(a.length)]; }
  function key(x, y) { return x + ',' + y; }

  /* สร้างโจทย์: ทางเดินเป็นช่วงทางตรงสลับแนวนอน/แนวตั้ง ไม่ทับตัวเอง
     คืนค่า { size, start, goal, walls: [...], coins: [...], path: [cells], solution: [{d, t}], limit } */
  function makePuzzle(level) {
    var L = LEVELS[level], tries = 0;
    while (tries++ < 500) {
      var x = rnd(L.size), y = rnd(L.size);
      var cells = [{ x: x, y: y }], used = {}, solution = [], ok = true;
      used[key(x, y)] = 1;
      var horiz = Math.random() < 0.5;
      for (var s = 0; s < L.segs && ok; s++) {
        var opts = horiz ? ['L', 'R'] : ['U', 'D'];
        var dopts = [];
        opts.forEach(function (d) {          /* ทิศที่เดินได้อย่างน้อย 1 ช่อง */
          var nx = x + DIRS[d][0], ny = y + DIRS[d][1];
          if (nx >= 0 && ny >= 0 && nx < L.size && ny < L.size && !used[key(nx, ny)]) dopts.push(d);
        });
        if (!dopts.length) { ok = false; break; }
        var d = pick(dopts), run = 0, want = 1 + rnd(L.maxRun);
        while (run < want) {
          var nx2 = x + DIRS[d][0], ny2 = y + DIRS[d][1];
          if (nx2 < 0 || ny2 < 0 || nx2 >= L.size || ny2 >= L.size || used[key(nx2, ny2)]) break;
          x = nx2; y = ny2; used[key(x, y)] = 1; cells.push({ x: x, y: y }); run++;
        }
        if (run === 0) { ok = false; break; }
        solution.push({ d: d, t: run });
        horiz = !horiz;
      }
      if (!ok) continue;
      var steps = cells.length - 1;
      if (steps < 2) continue;
      /* กำแพงวางในช่องที่ไม่อยู่บนทางเดิน */
      var free = [];
      for (var yy = 0; yy < L.size; yy++) for (var xx = 0; xx < L.size; xx++) if (!used[key(xx, yy)]) free.push({ x: xx, y: yy });
      if (free.length < L.walls) continue;
      var walls = [];
      for (var w = 0; w < L.walls; w++) walls.push(free.splice(rnd(free.length), 1)[0]);
      /* เหรียญอยู่บนทางเดิน (ไม่ใช่จุดเริ่ม/จุดจบ) */
      var mids = cells.slice(1, cells.length - 1), coins = [];
      for (var c = 0; c < L.coins && mids.length; c++) coins.push(mids.splice(rnd(mids.length), 1)[0]);
      var blocks = L.times ? solution.length : steps;
      var sol = L.times ? solution : expand(solution);
      return {
        level: level, size: L.size, start: cells[0], goal: cells[cells.length - 1],
        walls: walls, coins: coins, path: cells, solution: sol, limit: blocks + L.slack, times: L.times
      };
    }
    return null;
  }

  function expand(solution) {
    var r = [];
    solution.forEach(function (sg) { for (var i = 0; i < sg.t; i++) r.push({ d: sg.d, t: 1 }); });
    return r;
  }

  /* รันโปรแกรมแบบไม่มีภาพ คืนค่ารายการช่องที่เดินผ่าน และผลลัพธ์ */
  function simulate(puz, prog) {
    var x = puz.start.x, y = puz.start.y, trail = [{ x: x, y: y }];
    var wall = {}, coin = {}, got = {}, collected = 0, i, t;
    puz.walls.forEach(function (w) { wall[key(w.x, w.y)] = 1; });
    puz.coins.forEach(function (c) { coin[key(c.x, c.y)] = 1; });
    for (i = 0; i < prog.length; i++) {
      for (t = 0; t < prog[i].t; t++) {
        var nx = x + DIRS[prog[i].d][0], ny = y + DIRS[prog[i].d][1];
        if (nx < 0 || ny < 0 || nx >= puz.size || ny >= puz.size || wall[key(nx, ny)]) {
          return { trail: trail, bumped: true, solved: false };
        }
        x = nx; y = ny; trail.push({ x: x, y: y });
        if (coin[key(x, y)] && !got[key(x, y)]) { got[key(x, y)] = 1; collected++; }
      }
    }
    var atGoal = x === puz.goal.x && y === puz.goal.y;
    return { trail: trail, bumped: false, solved: atGoal && collected === puz.coins.length, atGoal: atGoal, coinsMissed: puz.coins.length - collected };
  }

  var ROBOT_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="12" width="30" height="24" rx="6" fill="#4F8CFF"/><rect x="14" y="18" width="20" height="10" rx="3" fill="#0A0F2C"/><circle cx="20" cy="23" r="2.6" fill="#F6D743"/><circle cx="28" cy="23" r="2.6" fill="#F6D743"/><path d="M24 12V6M20 6h8" stroke="#F28A1E" stroke-width="3" stroke-linecap="round"/><rect x="15" y="34" width="6" height="6" rx="2" fill="#2E5BC0"/><rect x="27" y="34" width="6" height="6" rx="2" fill="#2E5BC0"/></svg>';
  var STAR_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l5.5 11.5 12.5 1.8-9 8.8 2.1 12.4L24 33.6 12.9 39.5 15 27.1 6 18.3l12.5-1.8z" fill="#F6B13C"/></svg>';
  var COIN_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="12" fill="#B07CFF" stroke="#8E5BE0" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="#E6D6FF"/></svg>';

  M.games.robot = {
    id: 'robot',
    title: 'เขียนโค้ดสั้นๆ',
    pillar: 'Creative',
    blurb: 'เรียงคำสั่งให้หุ่นยนต์เดินไปถึงดาว',
    makePuzzle: makePuzzle,
    simulate: simulate,
    levels: LEVELS,

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<p class="phase" id="msg"></p>' +
        '<div class="rgrid" id="grid" role="img" aria-label="ตารางหุ่นยนต์"></div>' +
        '<div class="prog" id="prog" aria-label="คำสั่งของคุณ"></div>' +
        '<div class="timesrow" id="timesrow" hidden><span>เดินซ้ำ</span><button class="tbtn" type="button" data-t="1" aria-pressed="true">×1</button><button class="tbtn" type="button" data-t="2" aria-pressed="false">×2</button><button class="tbtn" type="button" data-t="3" aria-pressed="false">×3</button><button class="tbtn" type="button" data-t="4" aria-pressed="false">×4</button></div>' +
        '<div class="palette" id="palette"><button class="dirbtn" type="button" data-d="U" aria-label="ขึ้น">↑</button><button class="dirbtn" type="button" data-d="D" aria-label="ลง">↓</button><button class="dirbtn" type="button" data-d="L" aria-label="ซ้าย">←</button><button class="dirbtn" type="button" data-d="R" aria-label="ขวา">→</button></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>' +
        '<div class="ractions"><button class="btn btn-ghost" type="button" id="clr">ล้างทั้งหมด</button><button class="btn" type="button" id="run">เริ่ม</button></div>';

      var msg = stage.querySelector('#msg'), grid = stage.querySelector('#grid'), progEl = stage.querySelector('#prog');
      var timesRow = stage.querySelector('#timesrow'), fb = stage.querySelector('#fb');
      var runBtn = stage.querySelector('#run'), clrBtn = stage.querySelector('#clr'), palette = stage.querySelector('#palette');

      var level = p.startLevel, maxReached = level, up = 0, down = 0;
      var n = 0, solved = 0, puz = null, prog = [], times = 1, attempts = 0;
      var phase = 'idle', timers = [], stopped = false, botEl = null, cellPx = 0, solvedAny = 0;

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

      function buildGrid() {
        grid.style.gridTemplateColumns = 'repeat(' + puz.size + ',1fr)';
        var wall = {}, coin = {};
        puz.walls.forEach(function (w) { wall[key(w.x, w.y)] = 1; });
        puz.coins.forEach(function (c) { coin[key(c.x, c.y)] = 1; });
        var h = '';
        for (var y = 0; y < puz.size; y++) for (var x = 0; x < puz.size; x++) {
          var k = key(x, y), inner = '';
          if (x === puz.goal.x && y === puz.goal.y) inner = STAR_SVG;
          else if (coin[k]) inner = COIN_SVG;
          h += '<div class="rcell' + (wall[k] ? ' wall' : '') + '" data-c="' + k + '">' + inner + '</div>';
        }
        grid.innerHTML = h;
        botEl = document.createElement('div');
        botEl.className = 'rbot';
        botEl.innerHTML = ROBOT_SVG;
        grid.appendChild(botEl);
        placeBot(puz.start.x, puz.start.y, true);
      }

      function placeBot(x, y, instant) {
        var first = grid.children[0];
        cellPx = first.offsetWidth;
        var gap = 4, pad = 8;
        botEl.style.width = cellPx + 'px';
        botEl.style.height = cellPx + 'px';
        if (instant) botEl.style.transition = 'none';
        botEl.style.transform = 'translate(' + (pad + x * (cellPx + gap)) + 'px,' + (pad + y * (cellPx + gap)) + 'px)';
        if (instant) { void botEl.offsetWidth; botEl.style.transition = ''; }
      }

      function renderProg(runIndex) {
        var h = '';
        prog.forEach(function (c, i) {
          h += '<button class="pchip' + (i === runIndex ? ' run' : '') + '" type="button" data-i="' + i + '" aria-label="' + NAME[c.d] + (c.t > 1 ? ' ' + c.t + ' ครั้ง' : '') + ' (แตะเพื่อลบ)">' + ARROW[c.d] + (c.t > 1 ? '×' + c.t : '') + '</button>';
        });
        progEl.innerHTML = h;
        runBtn.disabled = phase !== 'edit' || prog.length === 0;
        clrBtn.disabled = phase !== 'edit' || prog.length === 0;
        Array.prototype.forEach.call(palette.children, function (b) { b.disabled = phase !== 'edit' || prog.length >= puz.limit; });
      }

      function startPuzzle() {
        if (stopped) return;
        n++;
        api.hud({ round: 'โจทย์ ' + n + ' จาก ' + p.trials, score: solved });
        puz = makePuzzle(level);
        prog = []; times = 1; attempts = 0;
        timesRow.hidden = !puz.times;
        Array.prototype.forEach.call(timesRow.querySelectorAll('.tbtn'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === '1' ? 'true' : 'false'); });
        buildGrid();
        fb.textContent = '';
        fb.classList.remove('good');
        phase = 'edit';
        msg.textContent = 'ใช้คำสั่งได้ไม่เกิน ' + puz.limit + ' คำสั่ง';
        runBtn.textContent = 'เริ่ม';
        renderProg(-1);
      }

      function run() {
        if (phase !== 'edit' || !prog.length) return;
        phase = 'run';
        attempts++;
        renderProg(-1);
        var res = simulate(puz, prog);
        var idx = 0, ci = 0;
        placeBot(puz.start.x, puz.start.y, true);
        /* เล่นทีละช่อง และไฮไลต์คำสั่งที่กำลังทำ */
        var stepOf = [];
        prog.forEach(function (c, i) { for (var t = 0; t < c.t; t++) stepOf.push(i); });
        function tick() {
          if (stopped) return;
          ci++;
          if (ci < res.trail.length) {
            var cell = res.trail[ci];
            placeBot(cell.x, cell.y, false);
            renderProg(stepOf[ci - 1]);
            later(tick, p.stepMs);
          } else {
            later(function () { done(res); }, 250);
          }
        }
        later(tick, 250);
      }

      function done(res) {
        renderProg(-1);
        if (res.bumped) {
          botEl.classList.add('bump');
        }
        if (res.solved) {
          solved++;
          up++; down = 0;
          if (up >= 2 && level < p.maxLevel) { level++; up = 0; if (level > maxReached) maxReached = level; }
          fb.textContent = 'ถึงดาวแล้ว!';
          fb.classList.add('good');
          api.hud({ score: solved });
          phase = 'reveal';
          runBtn.disabled = false;
          runBtn.textContent = n >= p.trials ? 'ดูผล' : 'โจทย์ต่อไป';
          return;
        }
        var why = res.bumped ? 'หุ่นชนกำแพงหรือออกนอกตาราง' :
                  res.atGoal ? 'ถึงดาวแล้วแต่ยังเก็บเหรียญไม่ครบ ' + res.coinsMissed + ' เหรียญ' : 'หุ่นยังไม่ถึงดาว';
        if (attempts >= TRIES) {
          down++; up = 0;
          if (down >= 2 && level > 0) { level--; down = 0; }
          fb.textContent = why + ' ครบ ' + TRIES + ' ครั้งแล้ว ไปโจทย์ต่อไป';
          fb.classList.remove('good');
          phase = 'reveal';
          runBtn.disabled = false;
          runBtn.textContent = n >= p.trials ? 'ดูผล' : 'โจทย์ต่อไป';
        } else {
          fb.textContent = why + ' แก้คำสั่งแล้วลองใหม่ (เหลือ ' + (TRIES - attempts) + ' ครั้ง)';
          fb.classList.remove('good');
          phase = 'edit';
          placeBot(puz.start.x, puz.start.y, false);
          botEl.classList.remove('bump');
          renderProg(-1);
        }
      }

      function finish() {
        api.finish({
          score: solved,
          maxScore: p.trials,
          extra: [
            'แก้โจทย์ได้ ' + solved + ' จาก ' + p.trials + ' โจทย์',
            'ระดับสูงสุดที่ไปถึง ' + (maxReached + 1) + ' จาก 5'
          ]
        });
      }

      runBtn.addEventListener('click', function () {
        if (stopped) return;
        if (phase === 'edit') run();
        else if (phase === 'reveal') { if (n >= p.trials) finish(); else startPuzzle(); }
      });
      clrBtn.addEventListener('click', function () { if (phase === 'edit') { prog = []; renderProg(-1); } });
      palette.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest('button[data-d]');
        if (!b || phase !== 'edit' || prog.length >= puz.limit) return;
        prog.push({ d: b.getAttribute('data-d'), t: puz.times ? times : 1 });
        renderProg(-1);
      });
      progEl.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest('button[data-i]');
        if (!b || phase !== 'edit') return;
        prog.splice(Number(b.getAttribute('data-i')), 1);
        renderProg(-1);
      });
      timesRow.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest('.tbtn');
        if (!b) return;
        times = Number(b.getAttribute('data-t'));
        Array.prototype.forEach.call(timesRow.querySelectorAll('.tbtn'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });

      M.games.robot._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: phase, level: level, puz: puz, n: n };
      };

      api.hud({ round: 'โจทย์ 1 จาก ' + p.trials, score: 0 });
      later(startPuzzle, 300);
      return { stop: function () { stopped = true; timers.forEach(clearTimeout); } };
    }
  };
})();