(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     trials = จำนวนรอบ, startLevel/maxLevel = ระดับเริ่มต้น/สูงสุดของช่วงวัยนี้
     studyMul = ตัวคูณเวลาให้ดูห้อง (ตัวเลขมาก = ดูได้นานขึ้น)
     ระดับปรับอัตโนมัติ: จัดถูกทั้งห้องติดกัน 2 รอบ = ขึ้นระดับ, ถูกไม่ถึงครึ่งติดกัน 2 รอบ = ลงระดับ */
  M.DIFFICULTY.tidy = {
    g1: { trials: 5, startLevel: 0, maxLevel: 1, studyMul: 1.6 },
    g2: { trials: 6, startLevel: 0, maxLevel: 2, studyMul: 1.4 },
    g3: { trials: 6, startLevel: 0, maxLevel: 3, studyMul: 1.2 },
    g4: { trials: 7, startLevel: 1, maxLevel: 4, studyMul: 1 },
    g5: { trials: 7, startLevel: 1, maxLevel: 4, studyMul: 1 },
    g6: { trials: 5, startLevel: 0, maxLevel: 3, studyMul: 1.6 }
  };

  M.GUIDES.tidy = {
    steps: [
      { title: 'ดูห้องให้จำ',     text: 'ของแต่ละชิ้นวางอยู่ในช่องของชั้นวาง ดูให้จำว่าอะไรอยู่ช่องไหน กด "จำได้แล้ว" เมื่อพร้อม' },
      { title: 'ของถูกเก็บออก',   text: 'ชั้นจะว่างเปล่า ของทั้งหมดไปรออยู่ในถาดด้านล่าง' },
      { title: 'วางกลับที่เดิม',  text: 'แตะของในถาดก่อน แล้วแตะช่องที่คิดว่าเคยวางไว้ แตะของที่วางแล้วเพื่อหยิบกลับ' },
      { title: 'ตรวจคำตอบ',        text: 'วางครบแล้วกด "ตรวจคำตอบ" มีทั้งหมด {trials} รอบ ถูกทั้งห้องติดกัน ห้องจะใหญ่ขึ้น' }
    ],
    hint: 'จำว่าของแต่ละชิ้นอยู่ช่องไหน',
    tip: 'ลองจำเป็นคู่ เช่น "ถ้วยอยู่มุมซ้ายบน หนังสืออยู่ข้างๆ" · <a href="../references.html#tidy">งานวิจัยของเกมนี้</a>'
  };

  /* ระดับ: items = จำนวนของ, cols x rows = ขนาดชั้นวาง, study = เวลาดูห้องสูงสุด (มิลลิวินาที) */
  var LEVELS = [
    { items: 3, cols: 3, rows: 2, study: 7000 },
    { items: 4, cols: 3, rows: 2, study: 8000 },
    { items: 5, cols: 3, rows: 3, study: 9000 },
    { items: 6, cols: 4, rows: 3, study: 10000 },
    { items: 7, cols: 4, rows: 3, study: 11000 }
  ];
  var MIN_STUDY = 1500;   /* ดูอย่างน้อยเท่านี้ก่อนกด "จำได้แล้ว" ได้ */

  /* ไอคอน 8 แบบ รูปทรงและสีต่างกันชัด (ไม่ต้องแยกแดง-เขียว) */
  var ICONS = [
    { name: 'หนังสือ', svg: '<rect x="9" y="8" width="30" height="32" rx="3" fill="#4F8CFF"/><rect x="14" y="8" width="3" height="32" fill="#2E5BC0"/><rect x="21" y="16" width="13" height="3" fill="#fff"/><rect x="21" y="23" width="13" height="3" fill="#fff"/>' },
    { name: 'ถ้วย',    svg: '<path d="M10 14h24v14a12 12 0 0 1-24 0z" fill="#F28A1E"/><path d="M34 18h4a5 5 0 0 1 0 10h-4" fill="none" stroke="#F28A1E" stroke-width="4"/><rect x="12" y="38" width="20" height="3" rx="1.5" fill="#F6B13C"/>' },
    { name: 'ต้นไม้',  svg: '<path d="M14 30h20l-3 12H17z" fill="#B07CFF"/><path d="M24 30V16" stroke="#F6D743" stroke-width="3"/><ellipse cx="17" cy="16" rx="8" ry="5" fill="#F6D743" transform="rotate(-30 17 16)"/><ellipse cx="31" cy="12" rx="8" ry="5" fill="#F6D743" transform="rotate(30 31 12)"/>' },
    { name: 'นาฬิกา',  svg: '<circle cx="24" cy="24" r="16" fill="#fff" stroke="#4F8CFF" stroke-width="4"/><path d="M24 14v10l7 4" fill="none" stroke="#0A0F2C" stroke-width="3" stroke-linecap="round"/>' },
    { name: 'โคมไฟ',   svg: '<path d="M14 8h20l6 18H8z" fill="#F6D743"/><rect x="22" y="26" width="4" height="12" fill="#C9D0F0"/><rect x="14" y="38" width="20" height="4" rx="2" fill="#C9D0F0"/>' },
    { name: 'ลูกบอล',  svg: '<circle cx="24" cy="24" r="17" fill="#F28A1E"/><path d="M7 24h34M24 7c8 6 8 28 0 34M24 7c-8 6-8 28 0 34" fill="none" stroke="#0A0F2C" stroke-width="2"/>' },
    { name: 'ของขวัญ', svg: '<rect x="8" y="18" width="32" height="22" rx="2" fill="#B07CFF"/><rect x="6" y="12" width="36" height="8" rx="2" fill="#8E5BE0"/><rect x="21" y="12" width="6" height="28" fill="#F6D743"/>' },
    { name: 'ดาว',     svg: '<path d="M24 5l5.5 11.5 12.5 1.8-9 8.8 2.1 12.4L24 33.6 12.9 39.5 15 27.1 6 18.3l12.5-1.8z" fill="#F6B13C"/>' }
  ];
  function icon(i) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + ICONS[i].svg + '</svg>'; }

  function rnd(k) { return Math.floor(Math.random() * k); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function range(n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; }

  /* สร้างห้อง: เลือก slot ไม่ซ้ำให้ของแต่ละชิ้น คืนค่า { slotOf: [slot ของของชิ้นที่ k], icons: [ชนิดไอคอน] } */
  function makeRoom(level) {
    var L = LEVELS[level];
    var slots = shuffle(range(L.cols * L.rows)).slice(0, L.items);
    var icons = shuffle(range(ICONS.length)).slice(0, L.items);
    return { cols: L.cols, rows: L.rows, slotOf: slots, icons: icons };
  }

  M.games.tidy = {
    id: 'tidy',
    title: 'จัดของเข้าที่',
    pillar: 'MQ/EF',
    blurb: 'จำว่าของแต่ละชิ้นวางไว้ช่องไหน แล้ววางกลับให้ถูกที่',
    makeRoom: makeRoom,
    levels: LEVELS,

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<p class="phase" id="msg"></p>' +
        '<div class="shelf" id="shelf"></div>' +
        '<div class="tray" id="tray" aria-label="ถาดวางของ"></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>' +
        '<button class="btn" type="button" id="act"></button>';

      var msg = stage.querySelector('#msg'), shelf = stage.querySelector('#shelf');
      var tray = stage.querySelector('#tray'), fb = stage.querySelector('#fb'), act = stage.querySelector('#act');

      var level = p.startLevel, maxReached = level, up = 0, down = 0;
      var n = 0, got = 0, possible = 0;
      var room = null, placed = null, selected = -1;   /* placed[slot] = ชิ้นที่วางอยู่ หรือ -1 */
      var phase = 'idle', timers = [], stopped = false, rid = 0;   /* rid = เลขรอบ กันตัวจับเวลาของรอบก่อนมาตัดรอบนี้ */

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

      function buildShelf() {
        shelf.style.gridTemplateColumns = 'repeat(' + room.cols + ',1fr)';
        var h = '';
        for (var s = 0; s < room.cols * room.rows; s++) {
          h += '<button class="slot" type="button" data-s="' + s + '" aria-label="ช่องที่ ' + (s + 1) + '"></button>';
        }
        shelf.innerHTML = h;
      }

      function slotEl(s) { return shelf.children[s]; }

      function paint() {
        for (var s = 0; s < placed.length; s++) {
          var el = slotEl(s), k = placed[s];
          el.innerHTML = k >= 0 ? icon(room.icons[k]) : '';
          el.setAttribute('aria-label', 'ช่องที่ ' + (s + 1) + (k >= 0 ? ' มี' + ICONS[room.icons[k]].name : ' ว่าง'));
          el.classList.toggle('has', k >= 0);
        }
        var inTray = [];
        for (var k2 = 0; k2 < room.icons.length; k2++) if (placed.indexOf(k2) < 0) inTray.push(k2);
        tray.innerHTML = '';
        inTray.forEach(function (k3) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'titem' + (k3 === selected ? ' sel' : '');
          b.setAttribute('data-k', k3);
          b.setAttribute('aria-label', ICONS[room.icons[k3]].name + (k3 === selected ? ' (เลือกอยู่)' : ''));
          b.innerHTML = icon(room.icons[k3]);
          tray.appendChild(b);
        });
        if (phase === 'place') {
          act.disabled = placed.filter(function (x) { return x >= 0; }).length < room.icons.length;
        }
      }

      function startRound() {
        if (stopped) return;
        n++;
        rid++;
        var myRid = rid;
        api.hud({ round: 'รอบ ' + n + ' จาก ' + p.trials, score: got });
        room = makeRoom(level);
        placed = [];
        for (var s = 0; s < room.cols * room.rows; s++) placed.push(-1);
        room.slotOf.forEach(function (slot, k) { placed[slot] = k; });
        selected = -1;
        buildShelf();
        shelf.className = 'shelf';
        fb.textContent = '';
        fb.classList.remove('good');
        phase = 'study';
        msg.textContent = 'จำว่าของอยู่ช่องไหน';
        paint();
        act.textContent = 'จำได้แล้ว';
        act.disabled = true;
        act.style.display = '';
        var studyMs = Math.round(LEVELS[level].study * p.studyMul);
        later(function () { if (rid === myRid && phase === 'study') act.disabled = false; }, MIN_STUDY);
        later(function () { if (rid === myRid && phase === 'study') beginPlace(); }, studyMs);
      }

      function beginPlace() {
        phase = 'place';
        placed = placed.map(function () { return -1; });
        selected = -1;
        shelf.classList.add('place');
        msg.textContent = 'แตะของ แล้วแตะช่องที่เคยวาง';
        act.textContent = 'ตรวจคำตอบ';
        paint();
      }

      function check() {
        phase = 'reveal';
        shelf.classList.remove('place');
        var ok = 0, k = room.icons.length;
        for (var s = 0; s < placed.length; s++) {
          var el = slotEl(s);
          if (placed[s] >= 0) {
            var right = room.slotOf[placed[s]] === s;
            el.classList.add(right ? 'right' : 'wrong');
            if (right) ok++;
          }
        }
        room.slotOf.forEach(function (slot, kk) {      /* ช่องที่ควรมีของแต่ผู้เล่นวางพลาด */
          if (placed[slot] !== kk) {
            var se = slotEl(slot);
            se.classList.add('miss');
            se.insertAdjacentHTML('beforeend', '<span class="ghost" aria-hidden="true">' + icon(room.icons[kk]) + '</span>');
            se.setAttribute('aria-label', se.getAttribute('aria-label') + ' ที่ถูกต้องคือ' + ICONS[room.icons[kk]].name);
          }
        });
        got += ok; possible += k;
        var full = ok === k, poor = ok < k / 2;
        if (full) { up++; down = 0; if (up >= 2 && level < p.maxLevel) { level++; up = 0; if (level > maxReached) maxReached = level; } }
        else { up = 0; if (poor) { down++; if (down >= 2 && level > 0) { level--; down = 0; } } else { down = 0; } }
        fb.textContent = full ? 'ถูกทั้งห้อง!' : 'ถูก ' + ok + ' จาก ' + k + ' ชิ้น (กรอบเหลืองคือช่องที่ควรมีของ)';
        fb.classList.toggle('good', full);
        msg.textContent = '';
        api.hud({ score: got });
        act.disabled = false;
        act.textContent = n >= p.trials ? 'ดูผล' : 'รอบต่อไป';
      }

      function finish() {
        api.finish({
          score: got,
          maxScore: possible,
          extra: [
            'วางถูก ' + got + ' จาก ' + possible + ' ชิ้น (' + Math.round(got / Math.max(possible, 1) * 100) + '%)',
            'ระดับสูงสุดที่ไปถึง ' + (maxReached + 1) + ' จาก 5 (ของมากสุด ' + LEVELS[maxReached].items + ' ชิ้น)'
          ]
        });
      }

      act.addEventListener('click', function () {
        if (stopped) return;
        if (phase === 'study') beginPlace();
        else if (phase === 'place') check();
        else if (phase === 'reveal') { if (n >= p.trials) finish(); else startRound(); }
      });

      stage.addEventListener('click', function (ev) {
        if (phase !== 'place' || stopped) return;
        var t = ev.target && ev.target.closest && ev.target.closest('.titem');
        if (t) { var k = Number(t.getAttribute('data-k')); selected = selected === k ? -1 : k; paint(); return; }
        var sl = ev.target && ev.target.closest && ev.target.closest('.slot');
        if (!sl) return;
        var s = Number(sl.getAttribute('data-s'));
        if (placed[s] >= 0) { placed[s] = -1; selected = -1; paint(); return; }    /* แตะของที่วางแล้ว = หยิบกลับ */
        if (selected >= 0) { placed[s] = selected; selected = -1; paint(); }
      });

      M.games.tidy._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: phase, level: level, room: room, n: n };
      };

      api.hud({ round: 'รอบ 1 จาก ' + p.trials, score: 0 });
      later(startRound, 300);
      return { stop: function () { stopped = true; timers.forEach(clearTimeout); } };
    }
  };
})();