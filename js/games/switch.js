(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     trials = จำนวนข้อ, runMin/runMax = กติกาเดิมอยู่ได้กี่ข้อก่อนสลับ (สุ่มในช่วงนี้),
     sec = เวลาต่อข้อ (0 = ไม่จับเวลา), banner = 'always' แสดงกติกาตลอด | 'brief' แสดงแค่ช่วงแรกหลังสลับ แล้วต้องจำเอง */
  M.DIFFICULTY.switch = {
    g1: { trials: 12, runMin: 4, runMax: 5, sec: 0, banner: 'always' },
    g2: { trials: 16, runMin: 4, runMax: 5, sec: 0, banner: 'always' },
    g3: { trials: 20, runMin: 3, runMax: 5, sec: 8, banner: 'always' },
    g4: { trials: 24, runMin: 3, runMax: 4, sec: 6, banner: 'brief' },
    g5: { trials: 24, runMin: 2, runMax: 4, sec: 5, banner: 'brief' },
    g6: { trials: 16, runMin: 4, runMax: 5, sec: 0, banner: 'always' }
  };

  M.GUIDES.switch = {
    steps: [
      { title: 'ดูกติกา',          text: 'ด้านบนจะบอกกติกา เช่น "จับคู่ตามสี" หรือ "จับคู่ตามรูปร่าง"' },
      { title: 'จับคู่การ์ด',      text: 'การ์ดตรงกลางต้องไปอยู่กับการ์ดด้านล่างใบใดใบหนึ่ง ให้กดการ์ดที่เหมือนกันตามกติกานั้น' },
      { title: 'กติกาจะเปลี่ยน',   text: 'ทุก ๆ {runMin}–{runMax} ข้อ กติกาจะสลับ (สี ↔ รูปร่าง) จะมีข้อความแจ้งก่อนเปลี่ยน ให้เปลี่ยนวิธีคิดตามทันที' },
      { title: 'เก็บคะแนน',       text: 'มีทั้งหมด {trials} ข้อ ตอบถูกข้อละ 1 คะแนน สีแต่ละสีมีลวดลายกำกับ (เรียบ ลาย จุด ตาราง) ช่วยให้แยกง่ายแม้แยกสีไม่ชัด' }
    ],
    hint: 'ดูกติกาก่อนกด · กติกาจะสลับเป็นช่วง ๆ',
    tip: 'ถ้ากดผิดบ่อยหลังกติกาเปลี่ยน ลองพูดกติกาในใจก่อนกด เช่น "ตอนนี้ดูรูปร่าง"'
  };

  var COLORS = [
    { name: 'ส้ม',    hex: '#F28A1E', pat: 'solid' },
    { name: 'น้ำเงิน', hex: '#4C7BFF', pat: 'stripe' },
    { name: 'เขียว',  hex: '#1F9D55', pat: 'dots' },
    { name: 'ม่วง',   hex: '#9B6BFF', pat: 'check' }
  ];
  var SHAPES = ['circle', 'square', 'tri', 'star'];
  var SHAPE_TH = { circle: 'วงกลม', square: 'สี่เหลี่ยม', tri: 'สามเหลี่ยม', star: 'ดาว' };
  var uid = 0;

  function rnd(k) { return Math.floor(Math.random() * k); }
  function pick(a) { return a[rnd(a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function shapePath(shape) {
    if (shape === 'circle') return '<circle cx="50" cy="50" r="32"/>';
    if (shape === 'square') return '<rect x="19" y="19" width="62" height="62" rx="5"/>';
    if (shape === 'tri') return '<polygon points="50,16 84,78 16,78"/>';
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 36;
      pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (52 + r * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '"/>';
  }

  /* การ์ด: รูปร่าง + สี + ลวดลาย (ลวดลายเป็นตัวบอกสีซ้ำอีกชั้น สำหรับผู้ที่แยกสีไม่ชัด) */
  function cardSvg(c, s) {
    var id = 'p' + (++uid), col = COLORS[c], fill;
    var defs = '';
    if (col.pat === 'solid') fill = col.hex;
    else {
      fill = 'url(#' + id + ')';
      if (col.pat === 'stripe') defs = '<pattern id="' + id + '" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="' + col.hex + '"/><rect width="4" height="10" fill="#FFFFFF" opacity=".75"/></pattern>';
      else if (col.pat === 'dots') defs = '<pattern id="' + id + '" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="' + col.hex + '"/><circle cx="6" cy="6" r="2.6" fill="#FFFFFF" opacity=".8"/></pattern>';
      else defs = '<pattern id="' + id + '" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="' + col.hex + '"/><rect width="7" height="7" fill="#FFFFFF" opacity=".7"/><rect x="7" y="7" width="7" height="7" fill="#FFFFFF" opacity=".7"/></pattern>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs>' + defs + '</defs><g fill="' + fill + '" stroke="#1d2540" stroke-width="3" stroke-linejoin="round">' + shapePath(SHAPES[s]) + '</g></svg>';
  }

  M.games.switch = {
    id: 'switch',
    title: 'สลับกติกา',
    pillar: 'EF',
    blurb: 'จับคู่การ์ดตามสีหรือรูปร่าง แล้วเปลี่ยนวิธีคิดเมื่อกติกาสลับ',

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<div class="sbanner" id="ban"></div>' +
        '<div class="starget" id="tgt" role="img" aria-label="การ์ดที่ต้องจับคู่"></div>' +
        '<div class="sbins" id="bins"></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';
      var ban = stage.querySelector('#ban'), tgt = stage.querySelector('#tgt'), bins = stage.querySelector('#bins'), fb = stage.querySelector('#fb');

      var n = 0, correct = 0, stopped = false, timers = [], tick = null, locked = true, left = 0, shownAt = 0;
      var rule = Math.random() < 0.5 ? 'color' : 'shape', runLeft = 0, firstOfRun = true, set = null, cur = null, log = [];

      function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); }
      function ruleText(r) { return r === 'color' ? 'จับคู่ตาม <b>สี</b>' : 'จับคู่ตาม <b>รูปร่าง</b>'; }
      function ruleIcon(r) {
        return r === 'color'
          ? '<span class="sico">' + [0, 1, 2].map(function (i) { return '<i style="background:' + COLORS[i].hex + '"></i>'; }).join('') + '</span>'
          : '<span class="sico sico-shapes">' + cardSvg(0, 0).replace(/url\(#[^)]*\)/g, '#8a93c4') + cardSvg(0, 1).replace(/url\(#[^)]*\)/g, '#8a93c4') + cardSvg(0, 2).replace(/url\(#[^)]*\)/g, '#8a93c4') + '</span>';
      }
      function showRule(full) {
        ban.className = 'sbanner' + (full ? '' : ' dim');
        ban.innerHTML = full ? ruleIcon(rule) + '<span>' + ruleText(rule) + '</span>' : '<span>จำกติกาไว้ให้ดี</span>';
      }

      function newBlock() {
        var cs = shuffle([0, 1, 2, 3]).slice(0, 2), ss = shuffle([0, 1, 2, 3]).slice(0, 2);
        set = { c: cs, s: ss };
        bins.innerHTML = '';
        for (var i = 0; i < 2; i++) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'sbin'; b.setAttribute('data-bin', i);
          b.setAttribute('aria-label', COLORS[cs[i]].name + ' ' + SHAPE_TH[SHAPES[ss[i]]]);
          b.innerHTML = cardSvg(cs[i], ss[i]);
          (function (k) { b.onclick = function () { answer(k); }; })(i);
          bins.appendChild(b);
        }
        runLeft = p.runMin + rnd(p.runMax - p.runMin + 1);
        firstOfRun = true;
      }

      function ask() {
        if (stopped) return;
        if (n >= p.trials) return finish();
        var changed = false;
        if (n === 0) { newBlock(); }
        else if (runLeft <= 0) { rule = rule === 'color' ? 'shape' : 'color'; newBlock(); changed = true; }
        var go = function () {
          if (stopped) return;
          n++; runLeft--;
          var flip = rnd(2);                    /* การ์ดกลางไขว้: สีตรงกับใบหนึ่ง รูปร่างตรงกับอีกใบ */
          cur = { c: set.c[flip], s: set.s[1 - flip] };
          cur.answer = rule === 'color' ? flip : 1 - flip;
          tgt.innerHTML = cardSvg(cur.c, cur.s);
          showRule(p.banner === 'always' || firstOfRun);
          if (p.banner === 'brief' && firstOfRun) later(function () { if (!locked && !stopped) showRule(false); }, 2000);
          cur.first = firstOfRun && n > 1; firstOfRun = false;
          fb.textContent = '';
          api.hud({ round: 'ข้อ ' + n + ' จาก ' + p.trials, score: correct });
          locked = false; shownAt = Date.now(); left = p.sec;
          clearInterval(tick);
          if (p.sec) {
            fb.textContent = 'เหลือ ' + left + ' วินาที';
            tick = setInterval(function () {
              if (locked) return;
              left--; fb.textContent = 'เหลือ ' + Math.max(0, left) + ' วินาที';
              if (left <= 0) answer(null);
            }, 1000);
          }
        };
        if (changed) {
          locked = true; tgt.innerHTML = ''; showRule(true);
          fb.textContent = 'กติกาเปลี่ยนแล้ว!';
          ban.classList.add('flash');
          later(go, 1600);
        } else go();
      }

      function answer(k) {
        if (locked || stopped) return;
        locked = true; clearInterval(tick);
        var ok = k === cur.answer, rt = Date.now() - shownAt;
        if (ok) correct++;
        log.push({ ok: ok, rt: rt, first: cur.first });
        var right = bins.querySelector('[data-bin="' + cur.answer + '"]');
        if (right) right.classList.add('right');
        if (!ok && k != null) bins.querySelector('[data-bin="' + k + '"]').classList.add('wrong');
        fb.textContent = ok ? 'ถูกต้อง' : (k == null ? 'หมดเวลา' : 'ไม่ใช่ ตอนนี้ต้อง' + (rule === 'color' ? 'ดูสี' : 'ดูรูปร่าง'));
        api.hud({ score: correct });
        later(function () {
          Array.prototype.forEach.call(bins.children, function (b) { b.classList.remove('right', 'wrong'); });
          ask();
        }, ok ? 600 : 1300);
      }

      function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y.rt; }, 0) / a.length : 0; }

      function finish() {
        clearInterval(tick);
        var sw = log.filter(function (l) { return l.first; }), swOk = sw.filter(function (l) { return l.ok; }).length;
        var okOther = log.filter(function (l) { return !l.first && l.ok; });
        var swOkRt = sw.filter(function (l) { return l.ok; });
        var extra = ['ตอบถูก ' + correct + ' จาก ' + p.trials + ' ข้อ (' + Math.round(correct / p.trials * 100) + '%)'];
        if (sw.length) extra.push('ข้อแรกหลังกติกาเปลี่ยน ตอบถูก ' + swOk + ' จาก ' + sw.length + ' ครั้ง');
        if (swOkRt.length && okOther.length) {
          var d = Math.round(avg(swOkRt) - avg(okOther));
          extra.push(d > 0 ? 'ตอนกติกาเปลี่ยน ช้าลงเฉลี่ย ' + (d / 1000).toFixed(1) + ' วินาที (เป็นเรื่องปกติ)' : 'ตอนกติกาเปลี่ยน ตอบได้เร็วเท่าปกติ');
        }
        api.finish({ score: correct, maxScore: p.trials, extra: extra });
      }

      api.hud({ round: 'ข้อ 1 จาก ' + p.trials, score: 0 });
      later(ask, 300);

      M.games.switch._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: locked ? 'wait' : 'ask', n: n, rule: rule, answer: cur && cur.answer };
      };
      return {
        stop: function () { stopped = true; timers.forEach(clearTimeout); clearInterval(tick); }
      };
    }
  };
})();