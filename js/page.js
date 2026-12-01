(function () {
  var M = window.MeditGames;
  var id = document.body.getAttribute('data-game');
  var game = M.games[id];
  var gameEl = document.getElementById('game');
  var chipsEl = document.getElementById('chips');
  var back = document.getElementById('back');

  var ageId = new URLSearchParams(location.search).get('age');
  if (!M.AGE_GROUPS.some(function (g) { return g.id === ageId; })) ageId = 'g5';

  var shell = null;

  function homeUrl() { return '../index.html?age=' + ageId; }

  function mount() {
    if (shell) shell.destroy();
    var group = M.AGE_GROUPS.filter(function (g) { return g.id === ageId; })[0];
    back.href = homeUrl();
    shell = M.GameShell(gameEl, game, group);
  }

  M.goHome = function () { location.href = homeUrl(); };   /* ปุ่ม "หน้าแรก" ในหน้าสรุปผล */

  M.AGE_GROUPS.forEach(function (g) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = g.label;
    b.setAttribute('aria-pressed', g.id === ageId ? 'true' : 'false');
    b.onclick = function () {
      ageId = g.id;
      Array.prototype.forEach.call(chipsEl.children, function (c) { c.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      try { history.replaceState(null, '', '?age=' + ageId); } catch (e) { /* เปิดจากไฟล์ (file://) เบราว์เซอร์ไม่ให้แก้ URL ข้ามได้ ไม่เป็นไร */ }
      mount();
    };
    chipsEl.appendChild(b);
  });

  mount();
})();
