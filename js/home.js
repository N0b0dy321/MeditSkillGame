(function () {
  var M = window.MeditGames;
  var chipsEl = document.getElementById('chips');
  var grid = document.getElementById('grid');

  /* ช่วงวัยส่งต่อระหว่างหน้าด้วย ?age=g5 ใน URL */
  var ageId = new URLSearchParams(location.search).get('age');
  if (!M.AGE_GROUPS.some(function (g) { return g.id === ageId; })) ageId = 'g5';

  var ready = M.CATALOG.filter(function (c) { return c.page; });
  document.getElementById('hero-sub').textContent =
    'เลือกช่วงวัยของผู้เล่น แล้วเลือกเกมที่อยากเล่น · เล่นได้ ' + ready.length + ' จาก ' + M.CATALOG.length + ' เกม';

  var links = [];
  /* เกมทดลองเล่นฟรี (free: true) ขึ้นก่อน ที่เหลือคงลำดับเดิม */
  var ordered = M.CATALOG.filter(function (c) { return c.free; }).concat(M.CATALOG.filter(function (c) { return !c.free; }));
  ordered.forEach(function (c) {
    var ok = !!c.page;
    var el = document.createElement(ok ? 'a' : 'div');
    el.className = 'gcard' + (ok ? '' : ' soon');
    if (ok) { el.href = c.page + '?age=' + ageId; links.push({ el: el, page: c.page }); }
    else { el.setAttribute('aria-disabled', 'true'); }
    el.setAttribute('aria-label', c.name + ' ' + c.th + (ok ? '' : ' เร็วๆ นี้'));
    el.innerHTML =
      '<span class="pill">' + c.pillar + '</span>' +
      (c.free ? '<span class="free-badge">ทดลองเล่นฟรี</span>' : '') +
      '<svg class="gicon" viewBox="0 0 48 48" aria-hidden="true">' + c.icon + '</svg>' +
      '<span class="gname">' + c.name + '</span>' +
      '<span class="gth">' + c.th + '</span>' +
      '<span class="gact">' + (ok ? 'เล่นเลย →' : 'เร็วๆ นี้') + '</span>';
    grid.appendChild(el);
  });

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
      links.forEach(function (l) { l.el.href = l.page + '?age=' + ageId; });
      try { history.replaceState(null, '', '?age=' + ageId); } catch (e) { /* เปิดจากไฟล์ (file://) เบราว์เซอร์ไม่ให้แก้ URL ข้ามได้ ไม่เป็นไร */ }
    };
    chipsEl.appendChild(b);
  });
})();