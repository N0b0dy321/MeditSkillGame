(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     rounds = จำนวนภาพ, grid = จำนวนช่องต่อด้าน (grid x grid), diffs = จุดต่างต่อภาพ,
     sec = เวลาต่อภาพ (วินาที), misses = แตะผิดได้กี่ครั้งต่อภาพ,
     kinds = ชนิดความต่างที่ใช้: shape=เปลี่ยนรูปร่าง size=เปลี่ยนขนาด gone=หายไป color=เปลี่ยนสี
     (ทุกภาพมีความต่างที่ไม่ใช่สีล้วน เพื่อผู้ที่แยกสีไม่ชัด) */
  M.DIFFICULTY.spot = {
    g1: { rounds: 4, grid: 3, diffs: 2, sec: 60, misses: 4, kinds: ['gone', 'shape'] },
    g2: { rounds: 5, grid: 3, diffs: 3, sec: 60, misses: 4, kinds: ['gone', 'shape', 'size'] },
    g3: { rounds: 5, grid: 4, diffs: 4, sec: 60, misses: 3, kinds: ['gone', 'shape', 'size', 'color'] },
    g4: { rounds: 6, grid: 5, diffs: 5, sec: 55, misses: 3, kinds: ['gone', 'shape', 'size', 'color'] },
    g5: { rounds: 6, grid: 5, diffs: 5, sec: 50, misses: 3, kinds: ['gone', 'shape', 'size', 'color'] },
    g6: { rounds: 4, grid: 4, diffs: 3, sec: 75, misses: 4, kinds: ['gone', 'shape', 'size'] }
  };

  M.GUIDES.spot = {
    steps: [
      { title: 'ดูสองภาพ',      text: 'จะมีภาพสองภาพที่เกือบเหมือนกัน (ภาพซ้ายกับภาพขวา หรือบนกับล่าง)' },
      { title: 'หาจุดที่ต่าง',   text: 'แต่ละภาพมีจุดต่าง {diffs} จุด อาจเป็นของที่หายไป รูปร่างเปลี่ยน ขนาดเปลี่ยน หรือสีเปลี่ยน' },
      { title: 'แตะที่จุดต่าง',  text: 'แตะตรงจุดที่คิดว่าต่าง ภาพไหนก็ได้ ถ้าถูกจะขึ้นวงสีเขียว แตะผิดได้ {misses} ครั้งต่อภาพ' },
      { title: 'เก็บคะแนน',     text: 'มี {rounds} ภาพ ภาพละไม่เกิน {sec} วินาที หาเจอจุดละ 1 คะแนน' }
    ],
    hint: 'แตะจุดที่สองภาพต่างกัน',
    tip: 'ลองไล่ดูทีละแถวจากซ้ายไปขวา แทนการมองทั้งภาพพร้อมกัน'
  };

  var COLORS = ['#F28A1E', '#4C7BFF', '#3DDC84', '#E0B400', '#E85AA8', '#9B6BFF'];
  var SHAPES = ['circle', 'square', 'tri', 'diamond', 'star'];

  function rnd(k) { return Math.floor(Math.random() * k); }
  function pick(a) { return a[rnd(a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function shapeSvg(shape, cx, cy, r, fill) {
    cx = +cx; cy = +cy; r = +r;
    var f = 'fill="' + fill + '"';
    if (shape === 'circle') return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" ' + f + '/>';
    if (shape === 'square') return '<rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" rx="2" ' + f + '/>';
    if (shape === 'tri') return '<polygon points="' + cx + ',' + (cy - r) + ' ' + (cx + r) + ',' + (cy + r * 0.85) + ' ' + (cx - r) + ',' + (cy + r * 0.85) + '" ' + f + '/>';
    if (shape === 'diamond') return '<polygon points="' + cx + ',' + (cy - r * 1.15) + ' ' + (cx + r) + ',' + cy + ' ' + cx + ',' + (cy + r * 1.15) + ' ' + (cx - r) + ',' + cy + '" ' + f + '/>';
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r * 1.05;
      pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" ' + f + '/>';
  }

  M.games.spot = {
    id: 'spot',
    title: 'หาจุดต่าง',
    pillar: 'EF',
    blurb: 'ดูสองภาพที่เกือบเหมือนกัน แล้วแตะจุดที่ต่าง',

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<p class="phase" id="msg"></p>' +
        '<div class="spot-info"><span id="left"></span><span id="tm"></span></div>' +
        '<div class="spot-boards" id="boards"></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';
      var msg = stage.querySelector('#msg'), boards = stage.querySelector('#boards');
      var leftEl = stage.querySelector('#left'), tmEl = stage.querySelector('#tm'), fb = stage.querySelector('#fb');

      var N = p.grid * p.grid, R = 100 / p.grid;
      var round = 0, score = 0, stopped = false, timers = [], tick = null;
      var phase = 'idle', items = [], diffIdx = [], found = {}, missesLeft = 0, timeLeft = 0, doneRounds = [];
      var bad = 0;

      function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); }

      function makeItems() {
        var arr = [];
        for (var i = 0; i < N; i++) {
          var col = i % p.grid, row = Math.floor(i / p.grid);
          arr.push({
            cx: R * col + R / 2 + (Math.random() - 0.5) * R * 0.16,
            cy: R * row + R / 2 + (Math.random() - 0.5) * R * 0.16,
            shape: pick(SHAPES), color: pick(COLORS), size: 1, gone: false
          });
        }
        return arr;
      }

      function altered(it, kind) {
        var c = { cx: it.cx, cy: it.cy, shape: it.shape, color: it.color, size: it.size, gone: it.gone };
        if (kind === 'gone') c.gone = true;
        else if (kind === 'shape') c.shape = pick(SHAPES.filter(function (s) { return s !== it.shape; }));
        else if (kind === 'size') c.size = 0.55;
        else if (kind === 'color') c.color = pick(COLORS.filter(function (x) { return x !== it.color; }));
        return c;
      }

      function boardSvg(list, b) {
        var s = '<svg viewBox="0 0 100 100" role="img" aria-label="ภาพที่ ' + (b + 1) + '">';
        var rr = R * 0.34;
        list.forEach(function (it) {
          if (!it.gone) s += shapeSvg(it.shape, it.cx.toFixed(1), it.cy.toFixed(1), (rr * it.size).toFixed(1), it.color);
        });
        for (var i = 0; i < N; i++) {
          var col = i % p.grid, row = Math.floor(i / p.grid);
          s += '<rect class="cell" data-i="' + i + '" x="' + (R * col).toFixed(1) + '" y="' + (R * row).toFixed(1) +
               '" width="' + R.toFixed(1) + '" height="' + R.toFixed(1) + '"/>';
        }
        return s + '<g class="rings"></g></svg>';
      }

      function ring(i, cls) {
        var col = i % p.grid, row = Math.floor(i / p.grid);
        var html = '<circle class="ring ' + cls + '" cx="' + (R * col + R / 2) + '" cy="' + (R * row + R / 2) + '" r="' + (R * 0.46) + '"/>';
        Array.prototype.forEach.call(boards.querySelectorAll('.rings'), function (g) { g.insertAdjacentHTML('beforeend', html); });
      }

      function showLeft() { leftEl.textContent = 'เหลืออีก ' + (p.diffs - Object.keys(found).length) + ' จุด · แตะผิดได้อีก ' + missesLeft + ' ครั้ง'; }

      function startRound() {
        if (stopped) return;
        if (round >= p.rounds) return finish();
        round++;
        items = makeItems();
        var idx = shuffle(Array.apply(null, Array(N)).map(function (_, i) { return i; })).slice(0, p.diffs);
        diffIdx = idx.slice().sort(function (a, b) { return a - b; });
        var right = items.map(function (it) { return { cx: it.cx, cy: it.cy, shape: it.shape, color: it.color, size: it.size, gone: it.gone }; });
        /* ใช้ชนิดความต่างให้หลากหลาย: สลับลำดับ kinds แล้ววนใช้ */
        var kinds = shuffle(p.kinds.slice());
        idx.forEach(function (i, k) { right[i] = altered(items[i], kinds[k % kinds.length]); });
        found = {}; missesLeft = p.misses; timeLeft = p.sec; phase = 'play';
        boards.innerHTML =
          '<div class="spot-board" id="b0">' + boardSvg(items, 0) + '</div>' +
          '<div class="spot-board" id="b1">' + boardSvg(right, 1) + '</div>';
        msg.textContent = 'ภาพที่ ' + round + ' จาก ' + p.rounds + ' · แตะจุดที่ต่างกัน';
        fb.textContent = '';
        api.hud({ round: 'ภาพ ' + round + ' จาก ' + p.rounds, score: score });
        showLeft(); tmEl.textContent = '· ' + timeLeft + ' วินาที';
        clearInterval(tick);
        tick = setInterval(function () {
          if (phase !== 'play') return;
          timeLeft--; tmEl.textContent = '· ' + Math.max(0, timeLeft) + ' วินาที';
          if (timeLeft <= 0) endRound('หมดเวลา');
        }, 1000);
      }

      function endRound(why) {
        if (phase !== 'play') return;
        phase = 'reveal'; clearInterval(tick);
        diffIdx.forEach(function (i) { if (!found[i]) ring(i, 'miss'); });
        var n = Object.keys(found).length;
        doneRounds.push(n);
        fb.textContent = why + ' · เจอ ' + n + ' จาก ' + p.diffs + ' จุด';
        later(startRound, n === p.diffs ? 900 : 1800);
      }

      boards.addEventListener('pointerdown', function (ev) {
        if (phase !== 'play' || stopped) return;
        var t = ev.target;
        if (!t.classList || !t.classList.contains('cell')) return;
        var i = +t.getAttribute('data-i');
        if (found[i]) return;
        if (diffIdx.indexOf(i) >= 0) {
          found[i] = true; score++; ring(i, 'ok');
          api.hud({ score: score }); showLeft();
          if (Object.keys(found).length === p.diffs) endRound('เก่งมาก หาเจอครบ');
        } else {
          missesLeft--; bad++; ring(i, 'bad');
          var g = boards.querySelectorAll('.ring.bad'); /* วงแดงให้ค้างสั้นๆ */
          later(function () { Array.prototype.forEach.call(g, function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); }, 600);
          showLeft();
          if (missesLeft <= 0) endRound('แตะผิดครบแล้ว');
        }
      });

      function finish() {
        phase = 'done'; clearInterval(tick);
        var max = p.rounds * p.diffs, perfect = doneRounds.filter(function (n) { return n === p.diffs; }).length;
        api.finish({
          score: score,
          maxScore: max,
          extra: [
            'หาเจอ ' + score + ' จาก ' + max + ' จุด (' + Math.round(score / max * 100) + '%)',
            'หาเจอครบทั้งภาพ ' + perfect + ' จาก ' + p.rounds + ' ภาพ · แตะผิด ' + bad + ' ครั้ง'
          ]
        });
      }

      api.hud({ round: 'ภาพ 1 จาก ' + p.rounds, score: 0 });
      later(startRound, 300);

      M.games.spot._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: phase, round: round, diffs: diffIdx.slice(), found: Object.keys(found).map(Number), grid: p.grid, misses: missesLeft };
      };
      return {
        stop: function () { stopped = true; timers.forEach(clearTimeout); clearInterval(tick); }
      };
    }
  };
})();