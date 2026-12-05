(function () {
  var M = (window.MeditGames = window.MeditGames || {});
  M.games = M.games || {};

  /* กติกา: ลูกแก้วโตขึ้นและค้าง = กดปุ่มค้างไว้ / ลูกแก้วเล็กลง = ปล่อยนิ้ว
     คะแนน = เปอร์เซ็นต์ของเวลาที่กดหรือปล่อยตรงกับลูกแก้ว (เต็ม 100) */
  M.games.breathing = {
    id: 'breathing',
    title: 'ฝึกหายใจ',
    pillar: 'EQ',
    blurb: 'หายใจตามลูกแก้ว',

    mount: function (stage, p, api) {
      stage.innerHTML =
        '<div class="orb-wrap"><div class="orb-ring"></div><div class="orb" id="orb"></div></div>' +
        '<p class="phase" id="phase"></p>' +
        '<p class="count" id="count"></p>' +
        '<p class="feedback" id="fb" aria-live="polite"></p>' +
        '<button class="btn btn-hold" id="hold" type="button"></button>';

      var orb = stage.querySelector('#orb');
      var phaseEl = stage.querySelector('#phase');
      var countEl = stage.querySelector('#count');
      var fb = stage.querySelector('#fb');
      var holdBtn = stage.querySelector('#hold');

      /* down = ช่วงนี้ต้องกดค้างไว้ */
      var phases = [
        { label: 'หายใจเข้า', dur: p.inhale, scale: 1,    down: true  },
        { label: 'ค้างไว้',    dur: p.hold,   scale: 1,    down: true  },
        { label: 'หายใจออก', dur: p.exhale, scale: 0.45, down: false }
      ];
      /* คะแนนหักค่าพื้นฐานออก: ถ้ากดค้างตลอดหรือไม่กดเลยจะได้ 0 คะแนน
         มีแต่การกดและปล่อยตรงจังหวะเท่านั้นที่ได้คะแนนสูง */
      var downT = p.inhale + p.hold, upT = p.exhale;
      var base = Math.max(downT, upT) / (downT + upT);
      function pct() {
        if (!total) return 0;
        var v = (match / total - base) / (1 - base);
        return Math.round(Math.max(0, Math.min(1, v)) * 100);
      }
      var readySec = p.ready != null ? p.ready : 3;
      var pressed = false, ready = true, idx = 0, round = 1, phaseEnd = 0;
      var total = 0, match = 0, totDown = 0, matDown = 0, totUp = 0, matUp = 0, timer = null, tick = null, stopped = false;

      function refresh() {
        if (ready) {
          holdBtn.textContent = 'กดค้างไว้เมื่อลูกแก้วโตขึ้น';
          fb.textContent = '';
          holdBtn.classList.remove('ok');
          return;
        }
        var ph = phases[idx];
        var ok = pressed === ph.down;
        holdBtn.textContent = ph.down ? 'กดค้างไว้' : 'ปล่อยนิ้ว';
        holdBtn.classList.toggle('ok', ok);
        fb.textContent = ok ? 'ถูกต้อง' : (ph.down ? 'กดค้างไว้นะ' : 'ปล่อยนิ้วได้เลย');
        fb.classList.toggle('good', ok);
      }

      function setPressed(v) {
        if (pressed === v) return;
        pressed = v;
        holdBtn.classList.toggle('pressed', v);
        refresh();
      }

      holdBtn.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        if (holdBtn.setPointerCapture) { try { holdBtn.setPointerCapture(ev.pointerId); } catch (e) {} }
        setPressed(true);
      });
      holdBtn.addEventListener('pointerup', function () { setPressed(false); });
      holdBtn.addEventListener('pointercancel', function () { setPressed(false); });

      function onKeyDown(ev) { if (ev.code === 'Space' && !ev.repeat) { ev.preventDefault(); setPressed(true); } }
      function onKeyUp(ev) { if (ev.code === 'Space') { ev.preventDefault(); setPressed(false); } }
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);

      function runReady(n) {
        if (stopped) return;
        if (n <= 0) { startPlay(); return; }
        phaseEl.textContent = 'เตรียมพร้อม';
        countEl.textContent = n;
        timer = setTimeout(function () { runReady(n - 1); }, 1000);
      }
      if (readySec <= 0) { startPlay(); } else { runReady(readySec); }

      function startPlay() {
        ready = false;
        api.hud({ round: 'รอบ 1 จาก ' + p.rounds, score: 0 });
        tick = setInterval(sample, 100);
        runPhase();
      }

      function sample() {
        var ph = phases[idx];
        total++;
        if (pressed === ph.down) match++;
        if (ph.down) { totDown++; if (pressed) matDown++; } else { totUp++; if (!pressed) matUp++; }
        countEl.textContent = Math.max(1, Math.ceil((phaseEnd - Date.now()) / 1000));
        api.hud({ score: pct() });
      }

      function runPhase() {
        if (stopped) return;
        var ph = phases[idx];
        phaseEl.textContent = ph.label;
        countEl.textContent = Math.ceil(ph.dur);
        orb.style.transition = 'transform ' + ph.dur + 's linear';
        orb.style.transform = 'scale(' + ph.scale + ')';
        phaseEnd = Date.now() + ph.dur * 1000;
        refresh();
        timer = setTimeout(nextPhase, ph.dur * 1000);
      }

      function nextPhase() {
        idx++;
        if (idx >= phases.length) {
          idx = 0;
          round++;
          if (round > p.rounds) { finish(); return; }
          api.hud({ round: 'รอบ ' + round + ' จาก ' + p.rounds });
        }
        runPhase();
      }

      function finish() {
        function pc(a, b) { return b ? Math.round(a / b * 100) : 0; }
        api.finish({
          score: pct(),
          maxScore: 100,
          extra: [
            'ครบ ' + p.rounds + ' รอบ · ตรงจังหวะรวม ' + pc(match, total) + '%',
            'ช่วงกดค้าง (หายใจเข้า-ค้างไว้) ตรง ' + pc(matDown, totDown) + '%',
            'ช่วงปล่อยนิ้ว (หายใจออก) ตรง ' + pc(matUp, totUp) + '%',
            'คะแนนหักค่าพื้นฐานออกแล้ว: กดค้างตลอดหรือไม่กดเลยจะได้ 0'
          ]
        });
      }

      api.hud({ round: 'เตรียมพร้อม', score: 0 });
      refresh();
      /* เริ่มจากลูกแก้วขนาดเล็กระหว่างนับถอยหลัง */
      return {
        stop: function () {
          stopped = true;
          clearTimeout(timer);
          clearInterval(tick);
          document.removeEventListener('keydown', onKeyDown);
          document.removeEventListener('keyup', onKeyUp);
        }
      };
    }
  };
})();