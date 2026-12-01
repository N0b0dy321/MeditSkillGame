(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};

  /* 4 ช่องสี เหมือนเกม Memory Sequence ในเว็บจริง (MemorySequence.tsx)
     เพิ่มรูปร่างกำกับแต่ละช่อง เพื่อให้คนที่แยกสีไม่ถนัดก็เล่นได้
     ความยากปรับอัตโนมัติ: ลำดับยาวขึ้น 1 ช่องทุกด่าน และแสงเร็วขึ้นเล็กน้อยตามความยาว (เร็วสุด 60% ของค่าเริ่มต้น) */
  var PADS = [
    { name: 'น้ำเงิน', base: '#2b3f9e', lit: '#7d93ff', glyph: '●' },
    { name: 'ส้ม',     base: '#c4570a', lit: '#ffb070', glyph: '▲' },
    { name: 'เหลือง',  base: '#b88a00', lit: '#ffd95a', glyph: '■' },
    { name: 'เขียว',   base: '#1f7a45', lit: '#6ee09c', glyph: '★' }
  ];

  M.games.memory = {
    id: 'memory',
    title: 'จำลำดับแสง',
    pillar: 'IQ/EF',
    blurb: 'ดูแสงแล้วกดตามลำดับ',

    mount: function (stage, p, api) {
      var padsHtml = '';
      PADS.forEach(function (pd, i) {
        padsHtml += '<button class="pad" type="button" data-i="' + i + '" aria-label="' + pd.name + '" disabled ' +
          'style="background:' + pd.base + '"><span aria-hidden="true">' + pd.glyph + '</span></button>';
      });
      stage.innerHTML =
        '<p class="phase" id="msg"></p>' +
        '<div class="pads" id="pads">' + padsHtml + '</div>' +
        '<div class="dots" id="dots" aria-hidden="true"></div>' +
        '<p class="lives" id="lives"></p>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>';

      var msg = stage.querySelector('#msg');
      var padEls = stage.querySelectorAll('.pad');
      var dotsEl = stage.querySelector('#dots');
      var livesEl = stage.querySelector('#lives');
      var fb = stage.querySelector('#fb');

      var seq = [], pos = 0, phase = 'show', span = 0;
      var lives = p.lives, used = 0, timers = [], stopped = false;

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function rnd() { return Math.floor(Math.random() * PADS.length); }

      function setEnabled(on) {
        for (var i = 0; i < padEls.length; i++) padEls[i].disabled = !on;
      }

      function light(i, on) {
        padEls[i].style.background = on ? PADS[i].lit : PADS[i].base;
        padEls[i].classList.toggle('lit', on);
      }

      function drawLives() {
        var s = '';
        for (var i = 0; i < p.lives; i++) s += i < lives ? '♥' : '♡';
        livesEl.textContent = 'โอกาส ' + s;
      }

      function drawDots() {
        var h = '';
        for (var i = 0; i < seq.length; i++) h += '<i' + (i < pos ? ' class="on"' : '') + '></i>';
        dotsEl.innerHTML = h;
      }

      /* เล่นลำดับให้ดู */
      function show() {
        if (stopped) return;
        phase = 'show';
        pos = 0;
        setEnabled(false);
        msg.textContent = 'ดูให้ดีนะ…';
        api.hud({ round: 'ลำดับยาว ' + seq.length + ' ช่อง · เป้าหมาย ' + p.target, score: span });
        drawDots();
        var f = Math.max(0.6, 1 - 0.06 * (seq.length - p.startLen));
        var lit = p.litMs * f, step = p.stepMs * f;
        seq.forEach(function (pad, i) {
          later(function () { light(pad, true); }, 700 + i * step);
          later(function () { light(pad, false); }, 700 + i * step + lit);
        });
        later(function () {
          phase = 'input';
          setEnabled(true);
          msg.textContent = 'ถึงตาเรา กดตามลำดับ';
          drawDots();
        }, 700 + seq.length * step);
      }

      function press(i) {
        if (phase !== 'input' || stopped) return;
        light(i, true);
        later(function () { light(i, false); }, 180);
        if (i !== seq[pos]) { wrong(); return; }
        pos++;
        drawDots();
        if (pos === seq.length) roundDone();
      }

      function roundDone() {
        phase = 'wait';
        setEnabled(false);
        span = seq.length;
        api.hud({ score: span });
        fb.textContent = 'ถูกต้อง';
        fb.classList.add('good');
        if (span >= p.target) { later(finish, 700); return; }
        later(function () { fb.textContent = ''; fb.classList.remove('good'); seq.push(rnd()); show(); }, 800);
      }

      function wrong() {
        phase = 'wait';
        setEnabled(false);
        lives--;
        used++;
        drawLives();
        fb.classList.remove('good');
        if (lives <= 0) {
          fb.textContent = 'ผิดแล้ว หมดโอกาส';
          later(finish, 1000);
        } else {
          fb.textContent = 'ผิดนะ ลองดูอีกครั้ง';
          later(function () { fb.textContent = ''; show(); }, 1100);
        }
      }

      function finish() {
        api.finish({
          score: span,
          maxScore: p.target,
          extra: [
            'จำได้ยาวสุด ' + span + ' ช่อง (เป้าหมาย ' + p.target + ' ช่อง)',
            'ใช้โอกาสไป ' + used + ' จาก ' + p.lives + ' ครั้ง'
          ]
        });
      }

      stage.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest('button[data-i]');
        if (b) press(Number(b.getAttribute('data-i')));
      });

      drawLives();
      for (var k = 0; k < p.startLen; k++) seq.push(rnd());
      show();

      return { stop: function () { stopped = true; timers.forEach(clearTimeout); } };
    }
  };
})();
