/* กล่องอธิบายความยากของแต่ละช่วงวัย (หน้าแรก) — ไฟล์แยก ไม่แตะ home.js
   ตัวเลขมาจากค่าใน config.js และไฟล์เกม ถ้าแก้ค่าความยากให้มาแก้ตัวเลขที่นี่ด้วย */
(function () {
  var chips = document.getElementById('chips'), grid = document.getElementById('grid');
  if (!chips || !grid) return;
  var D = {
    g1: { who: 'เด็กเล็ก', sum: 'ง่ายและช้าที่สุด เน้นให้สนุกและไม่กดดัน พลาดได้หลายครั้ง',
      rows: [['Breathing','หายใจเข้า 3 วิ · ค้าง 1 วิ · ออก 3 วิ · 3 รอบ'],['Memory','จำได้ถึง 4 ตัว · พลาดได้ 3 ครั้ง · แสงช้า'],['Stroop','15 ข้อ · 3 สี · ตอบได้ 5 วินาที/ข้อ'],['Go/No-Go','60 ภาพ · ภาพอยู่ 1.6 วินาที'],['เกมปรับระดับเอง','ไปถึงระดับ 2 จาก 5 เท่านั้น · ปลา/ของ/โค้ดเคลื่อนช้าสุด']] },
    g2: { who: 'เด็กประถม', sum: 'ง่ายแต่เริ่มมีความท้าทาย ลำดับยาวขึ้นเล็กน้อย',
      rows: [['Breathing','เข้า 3 · ค้าง 1.5 · ออก 3 วินาที · 3 รอบ'],['Memory','จำได้ถึง 5 ตัว · พลาดได้ 2 ครั้ง'],['Stroop','20 ข้อ · 3 สี · 4 วินาที/ข้อ'],['Go/No-Go','80 ภาพ · ภาพอยู่ 1.4 วินาที'],['เกมปรับระดับเอง','ไปถึงระดับ 3 จาก 5']] },
    g3: { who: 'เด็กโต', sum: 'ปานกลาง เพิ่มสีใน Stroop และให้เวลาตอบสั้นลง',
      rows: [['Breathing','เข้า 4 · ค้าง 2 · ออก 4 วินาที · 4 รอบ'],['Memory','จำได้ถึง 6 ตัว · พลาดได้ 2 ครั้ง'],['Stroop','30 ข้อ · 4 สี · 3 วินาที/ข้อ'],['Go/No-Go','90 ภาพ · ภาพอยู่ 1.2 วินาที'],['เกมปรับระดับเอง','ไปถึงระดับ 4 จาก 5']] },
    g4: { who: 'วัยรุ่น', sum: 'ยากเต็มที่ เร็วและยาวเท่าผู้ใหญ่ พลาดได้แค่ครั้งเดียวใน Memory',
      rows: [['Breathing','เข้า 4 · ค้าง 2 · ออก 4 วินาที · 5 รอบ'],['Memory','จำได้ถึง 8 ตัว · พลาดได้ 1 ครั้ง · แสงเร็ว'],['Stroop','36 ข้อ · 4 สี · 2.5 วินาที/ข้อ'],['Go/No-Go','100 ภาพ · ภาพอยู่ 1 วินาที'],['เกมปรับระดับเอง','เริ่มที่ระดับ 2 · ขึ้นถึงระดับ 5 ได้']] },
    g5: { who: 'ผู้ใหญ่', sum: 'ยากเต็มที่ ตั้งค่าเท่าวัยรุ่น เหมาะกับคนที่อยากท้าทายตัวเอง',
      rows: [['Breathing','เข้า 4 · ค้าง 2 · ออก 4 วินาที · 5 รอบ'],['Memory','จำได้ถึง 8 ตัว · พลาดได้ 1 ครั้ง · แสงเร็ว'],['Stroop','36 ข้อ · 4 สี · 2.5 วินาที/ข้อ'],['Go/No-Go','100 ภาพ · ภาพอยู่ 1 วินาที'],['เกมปรับระดับเอง','เริ่มที่ระดับ 2 · ขึ้นถึงระดับ 5 ได้']] },
    g6: { who: 'ผู้สูงวัย', sum: 'ช้าลง ให้เวลาเยอะ จำนวนข้อน้อยลงเพื่อไม่ล้า เนื้อหายังไม่ง่ายเกินไป',
      rows: [['Breathing','เข้า 5 · ค้าง 2 · ออก 5 วินาที · 3 รอบ (จังหวะช้าลง)'],['Memory','จำได้ถึง 5 ตัว · พลาดได้ 2 ครั้ง · แสงช้า'],['Stroop','20 ข้อ · 4 สี · ตอบได้ 5 วินาที/ข้อ'],['Go/No-Go','75 ภาพ · ภาพอยู่ 1.6 วินาที'],['เกมปรับระดับเอง','ไปถึงระดับ 4 จาก 5 · ปลา/โค้ดเคลื่อนช้า · ดูของนานขึ้น']] }
  };
  var box = document.createElement('section');
  box.className = 'agenote';
  box.setAttribute('aria-live', 'polite');
  grid.parentNode.insertBefore(box, grid);

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function current() {
    var on = chips.querySelector('[aria-pressed="true"]');
    var i = on ? Array.prototype.indexOf.call(chips.children, on) : 4;
    return 'g' + (i + 1);
  }
  function render() {
    var id = current(), d = D[id];
    var label = (window.MeditGames && MeditGames.AGE_GROUPS.filter(function (g) { return g.id === id; })[0] || {}).label || '';
    var lv = ['', 'ง่ายมาก', 'ง่าย', 'ปานกลาง', 'ยาก', 'ยากสุด'];
    var stars = { g1: 1, g2: 2, g3: 3, g4: 5, g5: 5, g6: 3 }[id];
    box.innerHTML =
      '<div class="an-top"><span class="an-age">ความยากของช่วงวัย ' + esc(label) + ' · ' + esc(d.who) + '</span>' +
      '<span class="an-dots" aria-label="ระดับความยาก ' + lv[stars] + '">' +
      [1,2,3,4,5].map(function (n) { return '<i class="' + (n <= stars ? 'on' : '') + '"></i>'; }).join('') +
      '<em>' + lv[stars] + '</em></span></div>' +
      '<p class="an-sum">' + esc(d.sum) + '</p>' +
      '<details><summary>ดูรายละเอียดแต่ละเกม</summary><ul>' +
      d.rows.map(function (r) { return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') +
      '</ul><p class="an-foot">เกมที่ปรับระดับเอง: ตอบถูกติดกัน 2 รอบ ระดับจะสูงขึ้น ตอบผิดติดกัน 2 รอบ ระดับจะลดลง</p></details>';
  }
  chips.addEventListener('click', function () { setTimeout(render, 0); });
  render();
})();