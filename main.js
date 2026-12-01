(function () {
  var M = window.MeditGames;
  var root = document.getElementById('game');
  var chipsEl = document.getElementById('chips');

  /* เพิ่มเกมใหม่: สร้างไฟล์ใน js/games/ แล้วเปลี่ยนตรงนี้ให้ชี้ไปที่เกมนั้น */
  var game = M.games.breathing;

  var shell = null;
  var currentId = 'g5';

  function mount() {
    if (shell) shell.destroy();
    var group = M.AGE_GROUPS.filter(function (g) { return g.id === currentId; })[0];
    shell = M.GameShell(root, game, group);
  }

  M.AGE_GROUPS.forEach(function (g) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = g.label;
    b.setAttribute('aria-pressed', g.id === currentId ? 'true' : 'false');
    b.onclick = function () {
      currentId = g.id;
      Array.prototype.forEach.call(chipsEl.children, function (c) { c.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      mount();
    };
    chipsEl.appendChild(b);
  });

  mount();
})();
