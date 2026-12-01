(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับงานของคนอื่นตอนรวม branch
     trials = จำนวนข้อ, startLevel = ระดับเริ่มต้น, maxLevel = ระดับสูงสุดที่ช่วงวัยนี้จะเจอ (0-4)
     ระดับปรับอัตโนมัติ: ตอบถูกติดกัน 2 ข้อ = ขึ้นระดับ, ตอบผิดติดกัน 2 ข้อ = ลดระดับ */
  M.DIFFICULTY.pattern = {
    g1: { trials: 8,  startLevel: 0, maxLevel: 1 },
    g2: { trials: 10, startLevel: 0, maxLevel: 2 },
    g3: { trials: 12, startLevel: 0, maxLevel: 3 },
    g4: { trials: 14, startLevel: 1, maxLevel: 4 },
    g5: { trials: 14, startLevel: 1, maxLevel: 4 },
    g6: { trials: 10, startLevel: 0, maxLevel: 3 }
  };

  M.GUIDES.pattern = {
    steps: [
      { title: 'ดูแถวภาพ',     text: 'ภาพในแถวเรียงตามกฎบางอย่าง ช่องสุดท้ายเป็นเครื่องหมาย "?"' },
      { title: 'หากฎ',          text: 'ดูว่าภาพเปลี่ยนไปอย่างไร เช่น สลับรูปร่าง สลับสี ขนาดเปลี่ยนไป หรือหมุนไปเรื่อยๆ' },
      { title: 'เลือกคำตอบ',   text: 'กดภาพที่ควรอยู่ในช่อง "?" ไม่จับเวลา คิดให้รอบคอบได้' },
      { title: 'ยากขึ้นเรื่อยๆ', text: 'ตอบถูกติดกัน กฎจะซับซ้อนขึ้นเอง ตอบถูกข้อละ 1 คะแนน มีทั้งหมด {trials} ข้อ' }
    ],
    hint: 'ดูกฎของภาพในแถว แล้วเลือกภาพที่มาต่อ',
    tip: 'ลองไล่ดูทีละอย่าง เช่น ดูแค่รูปร่างก่อน แล้วค่อยดูสี'
  };

  /* ---------- ภาพแต่ละชิ้นมี 4 คุณสมบัติ: รูปร่าง สี ขนาด การหมุน ---------- */
  var VALUES = {
    shape: ['circle', 'square', 'triangle', 'diamond'],
    color: ['#F28A1E', '#4F8CFF', '#F6D743', '#B07CFF'],   /* ส้ม น้ำเงิน เหลือง ม่วง (เลี่ยงคู่แดง-เขียว) */
    size:  ['s', 'm', 'l'],
    rot:   [0, 90, 180, 270]
  };
  var SCALE = { s: 0.55, m: 0.78, l: 1 };
  var SHAPE_TH = { circle: 'วงกลม', square: 'สี่เหลี่ยม', triangle: 'สามเหลี่ยม', diamond: 'ข้าวหลามตัด' };
  var COLOR_TH = { '#F28A1E': 'สีส้ม', '#4F8CFF': 'สีน้ำเงิน', '#F6D743': 'สีเหลือง', '#B07CFF': 'สีม่วง' };
  var SIZE_TH = { s: 'เล็ก', m: 'กลาง', l: 'ใหญ่' };
  var ROT_TH = { 0: 'หันขึ้น', 90: 'หันขวา', 180: 'หันลง', 270: 'หันซ้าย' };

  /* ระดับของกฎ: vary = จำนวนคุณสมบัติที่เปลี่ยน, periods = รอบการเปลี่ยนของแต่ละคุณสมบัติ,
     shown = จำนวนภาพที่เห็นในแถว, opts = จำนวนตัวเลือก
     0: สลับสองแบบ (A B A B ?)        1: วนสามแบบ (A B C A B ?)
     2: เปลี่ยนสองอย่างพร้อมกัน        3: สองอย่าง รอบ 2 กับรอบ 3
     4: หมุนครบรอบ + สลับสีหรือขนาด */
  var LEVELS = [
    { periods: [2],    pool: ['shape', 'color'],         shown: 4, opts: 3 },
    { periods: [3],    pool: ['shape', 'color', 'size'], shown: 5, opts: 3 },
    { periods: [2, 2], pool: ['shape', 'color', 'size'], shown: 5, opts: 4 },
    { periods: [2, 3], pool: ['shape', 'color', 'size'], shown: 6, opts: 4 },
    { periods: [4, 2], pool: ['rot'], pool2: ['color', 'size'], shown: 6, opts: 4 }
  ];

  function rnd(k) { return Math.floor(Math.random() * k); }
  function choose(arr) { return arr[rnd(arr.length)]; }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = rnd(i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function clone(it) { return { shape: it.shape, color: it.color, size: it.size, rot: it.rot }; }
  function key(it) { return it.shape + '|' + it.color + '|' + it.size + '|' + it.rot; }

  /* สร้างโจทย์ 1 ข้อ: แถวภาพ + คำตอบที่ถูก + ตัวเลือก (ตัวเลือกที่ผิดมีตัวที่ "ซ้ำภาพก่อนหน้า" ซึ่งเป็นกับดักที่พบบ่อย) */
  function makePuzzle(level) {
    var L = LEVELS[level];
    var attrs = level === 4 ? ['rot', choose(L.pool2)] : shuffle(L.pool.slice()).slice(0, L.periods.length);

    var base = { shape: choose(VALUES.shape), color: choose(VALUES.color), size: choose(VALUES.size), rot: 0 };
    if (attrs.indexOf('rot') > -1) base.shape = 'triangle';   /* ต้องเห็นทิศชัดเจนตอนหมุน */

    var vals = {}, offs = {};
    attrs.forEach(function (a, i) {
      vals[a] = shuffle(VALUES[a].slice()).slice(0, L.periods[i]);
      offs[a] = (level === 2 && i === 1) ? 1 : 0;              /* ระดับ 2: อีกอย่างสลับสวนกัน */
    });

    var items = [];
    for (var i = 0; i <= L.shown; i++) {
      var it = clone(base);
      attrs.forEach(function (a, j) { it[a] = vals[a][(i + offs[a]) % L.periods[j]]; });
      items.push(it);
    }
    var answer = items[L.shown];

    var cands = [items[L.shown - 1]];
    var mut = [];
    attrs.forEach(function (a) {
      VALUES[a].forEach(function (v) {
        if (v !== answer[a]) { var c = clone(answer); c[a] = v; mut.push(c); }
      });
    });
    cands = cands.concat(shuffle(mut));
    cands.push(items[L.shown - 2]);
    var herrings = [];
    ['shape', 'color', 'size'].forEach(function (a) {
      if (attrs.indexOf(a) > -1) return;
      VALUES[a].forEach(function (v) {
        if (v !== answer[a]) { var c = clone(answer); c[a] = v; herrings.push(c); }
      });
    });
    cands = cands.concat(shuffle(herrings));

    var seen = {}, opts = [answer];
    seen[key(answer)] = true;
    for (var k = 0; k < cands.length && opts.length < L.opts; k++) {
      var kk = key(cands[k]);
      if (!seen[kk]) { seen[kk] = true; opts.push(cands[k]); }
    }
    shuffle(opts);
    var correctIndex = 0;
    opts.forEach(function (o, idx) { if (key(o) === key(answer)) correctIndex = idx; });
    return { level: level, seq: items.slice(0, L.shown), answer: answer, options: opts, correctIndex: correctIndex };
  }

  /* ---------- วาดภาพ ---------- */
  function svg(it) {
    var R = 20 * SCALE[it.size], c = it.color, s;
    if (it.shape === 'circle') {
      s = '<circle cx="24" cy="24" r="' + R + '" fill="' + c + '"/>';
    } else if (it.shape === 'square') {
      s = '<rect x="' + (24 - R) + '" y="' + (24 - R) + '" width="' + (2 * R) + '" height="' + (2 * R) + '" rx="3" fill="' + c + '"/>';
    } else if (it.shape === 'triangle') {
      s = '<polygon points="24,' + (24 - R) + ' ' + (24 + R) + ',' + (24 + 0.8 * R) + ' ' + (24 - R) + ',' + (24 + 0.8 * R) +
          '" fill="' + c + '" transform="rotate(' + it.rot + ' 24 24)"/>';
    } else {
      s = '<polygon points="24,' + (24 - R) + ' ' + (24 + R) + ',24 24,' + (24 + R) + ' ' + (24 - R) + ',24" fill="' + c + '"/>';
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true">' + s + '</svg>';
  }

  function label(it) {
    return SHAPE_TH[it.shape] + ' ' + COLOR_TH[it.color] + ' ขนาด' + SIZE_TH[it.size] +
           (it.shape === 'triangle' ? ' ' + ROT_TH[it.rot] : '');
  }

  M.games.pattern = {
    id: 'pattern',
    title: 'หาภาพถัดไป',
    pillar: 'IQ',
    blurb: 'ดูกฎของแถวภาพ แล้วเลือกภาพที่มาต่อ',
    makePuzzle: makePuzzle,

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<p class="phase" id="msg">ภาพไหนมาต่อ?</p>' +
        '<div class="pseq" id="seq"></div>' +
        '<div class="popts" id="opts"></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';

      var seqEl = stage.querySelector('#seq');
      var optsEl = stage.querySelector('#opts');
      var fb = stage.querySelector('#fb');
      var pause = p.pause != null ? p.pause : 1100;

      var level = p.startLevel, maxReached = level, streak = 0, wrongStreak = 0;
      var n = 0, correct = 0, rts = [], locked = true, cur = null, shownAt = 0;
      var timers = [], stopped = false;

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

      function next() {
        if (stopped) return;
        n++;
        api.hud({ round: 'ข้อ ' + n + ' จาก ' + p.trials, score: correct });
        cur = M.games.pattern.makePuzzle(level);

        var h = '';
        cur.seq.forEach(function (it) { h += '<div class="ptile" role="img" aria-label="' + label(it) + '">' + svg(it) + '</div>'; });
        h += '<div class="ptile q" id="qtile" role="img" aria-label="ช่องที่ต้องเติม">?</div>';
        seqEl.innerHTML = h;

        var o = '';
        cur.options.forEach(function (it, i) {
          o += '<button class="popt" type="button" data-i="' + i + '" aria-label="' + label(it) + '">' + svg(it) + '</button>';
        });
        optsEl.innerHTML = o;

        fb.textContent = '';
        fb.classList.remove('good');
        locked = false;
        shownAt = performance.now();
      }

      function answer(i) {
        if (locked || stopped) return;
        locked = true;
        var rt = Math.round(performance.now() - shownAt);
        var ok = i === cur.correctIndex;
        var btns = optsEl.querySelectorAll('.popt');
        btns[cur.correctIndex].classList.add('right');
        var q = seqEl.querySelector('#qtile');
        q.className = 'ptile filled';
        q.innerHTML = svg(cur.answer);

        if (ok) {
          correct++;
          rts.push(rt);
          wrongStreak = 0;
          streak++;
          if (streak >= 2 && level < p.maxLevel) { level++; streak = 0; if (level > maxReached) maxReached = level; }
          fb.textContent = 'ถูกต้อง';
          fb.classList.add('good');
        } else {
          btns[i].classList.add('wrong');
          streak = 0;
          wrongStreak++;
          if (wrongStreak >= 2 && level > 0) { level--; wrongStreak = 0; }
          fb.textContent = 'ไม่ถูก ภาพที่ถูกคือภาพที่อยู่ในช่อง "?" แล้ว';
          fb.classList.remove('good');
        }
        api.hud({ score: correct });
        later(function () { if (n >= p.trials) finish(); else next(); }, pause);
      }

      function finish() {
        var avg = rts.length ? (rts.reduce(function (a, b) { return a + b; }, 0) / rts.length / 1000).toFixed(1) : null;
        api.finish({
          score: correct,
          maxScore: p.trials,
          extra: [
            'ตอบถูก ' + correct + ' จาก ' + p.trials + ' ข้อ (' + Math.round(correct / p.trials * 100) + '%)',
            avg ? 'เวลาตอบเฉลี่ย ' + avg + ' วินาที' : 'ยังไม่มีข้อที่ตอบถูก จึงไม่มีค่าเวลา',
            'ระดับสูงสุดที่ไปถึง ' + (maxReached + 1) + ' จาก 5'
          ]
        });
      }

      stage.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest('button[data-i]');
        if (b) answer(Number(b.getAttribute('data-i')));
      });

      api.hud({ round: 'ข้อ 1 จาก ' + p.trials, score: 0 });
      later(next, 300);

      return { stop: function () { stopped = true; timers.forEach(clearTimeout); } };
    }
  };
})();
