(function () {
  var M = (window.MeditGames = window.MeditGames || {});

  /* GameShell: จัดการหน้าเริ่ม ตัวนับคะแนนด้านบน หน้าสรุป และการบันทึกคะแนน
     เกมแต่ละเกมมีแค่ mount(stage, params, api) ที่คืนค่า { stop() } */
  M.GameShell = function (root, game, group) {
    var running = null;
    var startedAt = 0;

    root.classList.toggle('ui-large', group.ui === 'large');

    function stop() {
      if (running && running.stop) running.stop();
      running = null;
    }

    function showStart() {
      stop();
      root.innerHTML =
        '<p class="kicker">เกมด้าน ' + game.pillar + ' · ' + group.label + '</p>' +
        '<h1 class="title">' + game.title + '</h1>' +
        '<p class="blurb">' + game.blurb + '</p>' +
        '<div class="actions"><button class="btn" id="go">เริ่มเล่น</button>' +
        (guide() ? '<button class="btn btn-ghost" id="how">วิธีเล่น</button>' : '') +
        '</div>';
      root.querySelector('#go').onclick = play;
      var how = root.querySelector('#how');
      if (how) how.onclick = showHowTo;
    }

    function guide() {
      return M.GUIDES && M.GUIDES[game.id];
    }

    function fill(text, params) {
      return text.replace(/\{(\w+)\}/g, function (m, k) {
        return params[k] != null ? params[k] : m;
      });
    }

    function showHowTo() {
      var g = guide();
      var params = M.DIFFICULTY[game.id][group.id];
      var h = { steps: g.steps.map(function (st) { return { title: st.title, text: fill(st.text, params) }; }), tip: g.tip };
      var items = '';
      h.steps.forEach(function (st) {
        items += '<li><b>' + st.title + '</b><span>' + st.text + '</span></li>';
      });
      root.innerHTML =
        '<h1 class="title">วิธีเล่น ' + game.title + '</h1>' +
        '<ol class="howto">' + items + '</ol>' +
        (h.tip ? '<p class="tip">' + h.tip + '</p>' : '') +
        '<div class="actions"><button class="btn" id="go">เริ่มเล่น</button>' +
        '<button class="btn btn-ghost" id="back">กลับ</button></div>';
      root.querySelector('#go').onclick = play;
      root.querySelector('#back').onclick = showStart;
    }

    function play() {
      var params = M.DIFFICULTY[game.id][group.id];
      root.innerHTML =
        '<div class="hud"><span id="hud-round"></span><span id="hud-score">คะแนน 0</span></div>' +
        '<div class="stage" id="stage"></div>';
      var stage = root.querySelector('#stage');
      startedAt = Date.now();
      running = game.mount(stage, params, {
        hud: function (h) {
          if (h.round != null) root.querySelector('#hud-round').textContent = h.round;
          if (h.score != null) root.querySelector('#hud-score').textContent = 'คะแนน ' + h.score;
        },
        finish: finish
      });
    }

    function finish(res) {
      stop();
      var duration = Math.round((Date.now() - startedAt) / 1000);
      var ratio = res.maxScore ? res.score / res.maxScore : 0;
      var stars = ratio >= 0.75 ? 3 : ratio >= 0.5 ? 2 : 1;
      var starHtml = '';
      for (var i = 1; i <= 3; i++) {
        starHtml += '<span class="star' + (i <= stars ? ' on' : '') + '" aria-hidden="true">★</span>';
      }
      root.innerHTML =
        '<p class="kicker">จบเกม</p>' +
        '<div class="score-big">' + res.score + ' <small>/ ' + res.maxScore + '</small></div>' +
        '<div class="stars" role="img" aria-label="ได้ ' + stars + ' ดาวจาก 3">' + starHtml + '</div>' +
        '<p class="save-note" id="note">กำลังบันทึกคะแนน…</p>' +
        '<div class="actions"><button class="btn" id="again">เล่นอีกครั้ง</button></div>';
      root.querySelector('#again').onclick = showStart;

      var note = root.querySelector('#note');
      M.saveScore({
        gameId: game.id,
        pillar: game.pillar,
        ageGroup: group.id,
        score: res.score,
        maxScore: res.maxScore,
        durationSec: duration
      }).then(function (r) {
        note.textContent = r && r.demo
          ? 'โหมดทดลอง: ยังไม่ได้ต่อฐานข้อมูล'
          : 'บันทึกคะแนนแล้ว';
      }).catch(function () {
        note.textContent = 'บันทึกคะแนนไม่สำเร็จ ลองเล่นอีกครั้ง';
      });
    }

    showStart();
    return { destroy: stop };
  };
})();
