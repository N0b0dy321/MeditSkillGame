(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};
  M.DIFFICULTY = M.DIFFICULTY || {};
  M.GUIDES = M.GUIDES || {};

  /* ความยากของเกมนี้อยู่ในไฟล์นี้ (ไม่ได้อยู่ใน config.js) เพื่อไม่ให้ชนกับไฟล์ที่คนอื่นแก้
     trials = จำนวนข้อ, emotions = อารมณ์ที่ใช้ (เรียงจากง่ายไปยาก), k = ความชัดของสีหน้า (1 = ชัดเต็มที่, น้อยลง = ละเอียดอ่อนขึ้น),
     sec = เวลาต่อข้อ (0 = ไม่จับเวลา), icons = โชว์หน้าเล็กๆ ในปุ่มตอบ (สำหรับเด็กที่ยังอ่านไม่คล่อง) */
  M.DIFFICULTY.emotion = {
    g1: { trials: 8,  emotions: ['happy', 'sad', 'angry'],                                  k: 1,    sec: 0,  icons: true },
    g2: { trials: 10, emotions: ['happy', 'sad', 'angry', 'surprised'],                     k: 1,    sec: 0,  icons: true },
    g3: { trials: 12, emotions: ['happy', 'sad', 'angry', 'surprised', 'scared'],           k: 0.9,  sec: 15, icons: false },
    g4: { trials: 12, emotions: ['happy', 'sad', 'angry', 'surprised', 'scared', 'tired'],  k: 0.75, sec: 10, icons: false },
    g5: { trials: 12, emotions: ['happy', 'sad', 'angry', 'surprised', 'scared', 'tired'],  k: 0.65, sec: 8,  icons: false },
    g6: { trials: 10, emotions: ['happy', 'sad', 'angry', 'surprised', 'scared'],           k: 0.9,  sec: 0,  icons: false }
  };

  M.GUIDES.emotion = {
    steps: [
      { title: 'ดูหน้า',         text: 'จะมีใบหน้าการ์ตูนโผล่ขึ้นมาทีละหน้า ดูที่คิ้ว ตา และปาก' },
      { title: 'เดาความรู้สึก', text: 'คนในภาพรู้สึกอย่างไร เช่น ดีใจ เสียใจ โกรธ ตกใจ กลัว หรือง่วง' },
      { title: 'กดคำตอบ',        text: 'กดปุ่มที่ตรงกับความรู้สึกของใบหน้านั้น มีทั้งหมด {trials} ข้อ ตอบถูกข้อละ 1 คะแนน' }
    ],
    hint: 'ดูคิ้ว ตา และปาก แล้วเลือกความรู้สึก',
    tip: 'ไม่มีถูกผิดแบบตายตัวสำหรับคนจริงๆ เกมนี้ใช้สีหน้าการ์ตูนที่ชัดเจน ลองสังเกตว่าคิ้วและปากเปลี่ยนไปอย่างไร'
  };

  var NAMES = { happy: 'ดีใจ', sad: 'เสียใจ', angry: 'โกรธ', surprised: 'ตกใจ', scared: 'กลัว', tired: 'ง่วง' };

  /* พารามิเตอร์ของใบหน้า: browIn/browOut = ปลายคิ้วด้านใน/นอกขยับขึ้น(-)ลง(+), eye = รัศมีตา, lid = เปลือกตาปิดกี่ส่วน,
     smile = ปากโค้งขึ้น(+)ลง(-), open = ปากเปิดสูงเท่าไร, tear/sweat = หยดน้ำตา/เหงื่อ */
  var NEUTRAL = { browY: 0, browIn: 0, browOut: 0, eye: 4.2, lid: 0, smile: 0, open: 0, tear: 0, sweat: 0 };
  var FACE = {
    happy:     { browY: -2, browIn: -1, browOut: -1, eye: 4,   lid: 0.25, smile: 11, open: 0,  tear: 0, sweat: 0 },
    sad:       { browY: 0,  browIn: -6, browOut: 3,  eye: 4,   lid: 0.2,  smile: -9, open: 0,  tear: 1, sweat: 0 },
    angry:     { browY: 1,  browIn: 6,  browOut: -3, eye: 3.4, lid: 0.2,  smile: -5, open: 0,  tear: 0, sweat: 0 },
    surprised: { browY: -8, browIn: -1, browOut: -1, eye: 6.2, lid: 0,    smile: 0,  open: 11, tear: 0, sweat: 0 },
    scared:    { browY: -6, browIn: -6, browOut: -1, eye: 5.4, lid: 0,    smile: -3, open: 7,  tear: 0, sweat: 1 },
    tired:     { browY: 1,  browIn: 0,  browOut: 2,  eye: 4.4, lid: 0.7,  smile: -1, open: 5,  tear: 0, sweat: 0 }
  };

  function lerp(a, b, k) { return a + (b - a) * k; }

  /* วาดหน้า (SVG string) ความชัด k ตั้งแต่ 0 (หน้าเฉย) ถึง 1 (เต็มที่) */
  function faceSvg(emo, k, size) {
    var t = FACE[emo], p = {};
    Object.keys(NEUTRAL).forEach(function (key) { p[key] = lerp(NEUTRAL[key], t[key], k); });
    var by = 33 + p.browY, s = '<svg viewBox="0 0 100 100" ' + (size ? 'width="' + size + '" height="' + size + '" ' : '') + 'aria-hidden="true">';
    s += '<circle cx="50" cy="50" r="44" fill="#F7C948" stroke="#7A5A00" stroke-width="3"/>';
    var dark = '#3B2A12';
    s += '<g stroke="' + dark + '" stroke-width="3.6" stroke-linecap="round" fill="none">';
    s += '<line x1="26" y1="' + (by + p.browOut).toFixed(1) + '" x2="42" y2="' + (by + p.browIn).toFixed(1) + '"/>';
    s += '<line x1="74" y1="' + (by + p.browOut).toFixed(1) + '" x2="58" y2="' + (by + p.browIn).toFixed(1) + '"/></g>';
    [36, 64].forEach(function (x) {
      var ry = Math.max(0.9, p.eye * (1 - p.lid));
      s += '<ellipse cx="' + x + '" cy="45" rx="' + p.eye.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="' + dark + '"/>';
    });
    if (p.open > 1.5) {
      s += '<ellipse cx="50" cy="69" rx="' + (6 + p.open * 0.35).toFixed(1) + '" ry="' + (p.open / 2).toFixed(1) + '" fill="' + dark + '"/>';
    } else {
      s += '<path d="M34 68 Q50 ' + (68 + p.smile * 2).toFixed(1) + ' 66 68" stroke="' + dark + '" stroke-width="3.6" stroke-linecap="round" fill="none"/>';
    }
    if (p.tear > 0.4) s += '<path d="M31 54 q-4 8 0 11 q4 -3 0 -11z" fill="#4C9BFF" stroke="#2A6BC4" stroke-width="1"/>';
    if (p.sweat > 0.4) s += '<path d="M82 28 q-5 9 0 12 q5 -3 0 -12z" fill="#4C9BFF" stroke="#2A6BC4" stroke-width="1"/>';
    return s + '</svg>';
  }

  function rnd(k) { return Math.floor(Math.random() * k); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  M.games.emotion = {
    id: 'emotion',
    title: 'อ่านอารมณ์',
    pillar: 'EQ',
    blurb: 'ดูสีหน้าการ์ตูน แล้วเดาว่าเขารู้สึกอย่างไร',
    faceSvg: faceSvg,

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<p class="phase" id="msg"></p>' +
        '<div class="efacebox" id="face" role="img" aria-label="ใบหน้า"></div>' +
        '<div class="eopts" id="opts"></div>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';
      var msg = stage.querySelector('#msg'), faceEl = stage.querySelector('#face'), optsEl = stage.querySelector('#opts'), fb = stage.querySelector('#fb');

      var n = 0, correct = 0, stopped = false, timers = [], tick = null, locked = true, cur = null, left = 0, shownAt = 0, rts = [];
      var startedAt = Date.now(), per = {};
      p.emotions.forEach(function (e) { per[e] = { ok: 0, all: 0 }; });
      var bag = [];

      function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); }

      function nextEmotion() {
        if (!bag.length) bag = shuffle(p.emotions.slice());
        var e = bag.pop();
        if (cur && e === cur.emo && bag.length) { var o = bag.pop(); bag.push(e); e = o; } /* ไม่ซ้ำติดกัน */
        return e;
      }

      function ask() {
        if (stopped) return;
        if (n >= p.trials) return finish();
        n++;
        cur = { emo: nextEmotion() };
        faceEl.innerHTML = faceSvg(cur.emo, p.k);
        faceEl.setAttribute('aria-label', 'ใบหน้า ข้อ ' + n);
        var order = shuffle(p.emotions.slice());
        optsEl.innerHTML = '';
        order.forEach(function (e) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'btn btn-ghost eopt'; b.setAttribute('data-emo', e);
          b.innerHTML = (p.icons ? '<span class="eico">' + faceSvg(e, 1, 34) + '</span>' : '') + '<span>' + NAMES[e] + '</span>';
          b.onclick = function () { answer(e, b); };
          optsEl.appendChild(b);
        });
        msg.textContent = 'ข้อ ' + n + ' จาก ' + p.trials + ' · เขารู้สึกอย่างไร';
        fb.textContent = '';
        api.hud({ round: 'ข้อ ' + n + ' จาก ' + p.trials, score: correct });
        locked = false; shownAt = Date.now(); left = p.sec;
        clearInterval(tick);
        if (p.sec) {
          fb.textContent = 'เหลือ ' + left + ' วินาที';
          tick = setInterval(function () {
            if (locked) return;
            left--; fb.textContent = 'เหลือ ' + Math.max(0, left) + ' วินาที';
            if (left <= 0) answer(null, null);
          }, 1000);
        }
      }

      function answer(e, btn) {
        if (locked || stopped) return;
        locked = true; clearInterval(tick);
        var ok = e === cur.emo;
        per[cur.emo].all++;
        if (ok) { correct++; per[cur.emo].ok++; rts.push(Date.now() - shownAt); }
        if (btn) btn.classList.add(ok ? 'right' : 'wrong');
        if (!ok) {
          var right = optsEl.querySelector('[data-emo="' + cur.emo + '"]');
          if (right) right.classList.add('right');
        }
        fb.textContent = ok ? 'ถูกต้อง' : (e ? 'คำตอบคือ “' + NAMES[cur.emo] + '”' : 'หมดเวลา คำตอบคือ “' + NAMES[cur.emo] + '”');
        api.hud({ score: correct });
        later(ask, ok ? 700 : 1500);
      }

      function finish() {
        clearInterval(tick);
        var avg = rts.length ? Math.round(rts.reduce(function (a, b) { return a + b; }, 0) / rts.length) : 0;
        var weak = p.emotions.filter(function (x) { return per[x].all && per[x].ok < per[x].all; }).map(function (x) { return NAMES[x]; });
        api.finish({
          score: correct,
          maxScore: p.trials,
          extra: [
            'ตอบถูก ' + correct + ' จาก ' + p.trials + ' ข้อ (' + Math.round(correct / p.trials * 100) + '%)',
            rts.length ? 'ตอบถูกใช้เวลาเฉลี่ย ' + (avg / 1000).toFixed(1) + ' วินาที' : 'ยังไม่มีข้อที่ตอบถูก',
            weak.length ? 'ลองสังเกตอารมณ์นี้เพิ่ม: ' + weak.join(', ') : 'อ่านอารมณ์ได้ถูกทุกแบบ'
          ]
        });
      }

      api.hud({ round: 'ข้อ 1 จาก ' + p.trials, score: 0 });
      later(ask, 300);

      M.games.emotion._state = function () {   /* ใช้ตอนทดสอบอัตโนมัติ */
        return { phase: locked ? 'wait' : 'ask', n: n, answer: cur && cur.emo, options: p.emotions.slice() };
      };
      return {
        stop: function () { stopped = true; timers.forEach(clearTimeout); clearInterval(tick); }
      };
    }
  };
})();