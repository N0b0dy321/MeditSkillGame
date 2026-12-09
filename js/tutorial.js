/* สอนเล่นแบบมีภาพเคลื่อนไหว: เด้งขึ้นมาตอนเปิดเกมนั้นครั้งแรก กด "ข้าม" ได้ทุกเมื่อ
   - ข้อความแต่ละขั้นอ่านจาก js/guides.js (ตัวเลขตามช่วงวัยที่เลือก) แก้ที่ guides.js ที่เดียว
   - จำว่าเคยดูแล้วต่อเกมในเบราว์เซอร์ (localStorage) ปุ่ม "ดูวิธีเล่นแบบภาพเคลื่อนไหว" ใต้ปุ่มเริ่มเล่นเปิดดูซ้ำได้
   - ต่อท้าย URL ด้วย ?tutorial=1 เพื่อบังคับให้เด้งทุกครั้ง (ใช้ตอนสาธิต)
   - ไม่ต้องแก้ shell.js: ดักดูเมื่อหน้าเริ่มเกมโผล่ขึ้นมา
   - เพิ่มเกมใหม่: เพิ่มฉากภาพเคลื่อนไหวในตัวแปร SCENES ด้านล่าง (ไม่เพิ่มก็ได้ จะใช้ฉากทั่วไป) */
(function () {
  var M = window.MeditGames;
  var gameId = document.body && document.body.getAttribute('data-game');
  var root = document.getElementById('game');
  if (!M || !gameId || !root) return;

  var KEY = 'meditskill.tut.v1.' + gameId;
  var force = /[?&]tutorial=1/.test(location.search);
  var memSeen = false;

  function seen() {
    if (memSeen) return true;
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function markSeen() {
    memSeen = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* ใช้ตัวแปรในหน้าแทน */ }
  }

  /* ---------- สไตล์ ---------- */
  var css =
    '.tut-back{position:fixed;inset:0;z-index:9999;background:rgba(5,8,26,.78);display:flex;align-items:center;justify-content:center;padding:16px;animation:tutfade .25s ease backwards}' +
    '.tut{width:min(440px,100%);max-height:100%;overflow:auto;background:#121A40;border:1px solid #2A3366;border-radius:22px;padding:18px 20px 20px;box-shadow:0 20px 60px rgba(0,0,0,.5);font-family:inherit;color:#fff;animation:tutpop .35s cubic-bezier(.2,.8,.2,1) backwards}' +
    '.tut-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}' +
    '.tut-count{color:#F6B13C;font-size:.9rem;font-weight:500}' +
    '.tut-skip{font:inherit;font-size:.9rem;color:#C9D0F0;background:transparent;border:1px solid #2A3366;border-radius:999px;padding:6px 16px;cursor:pointer}' +
    '.tut-skip:hover{background:#2A3366}' +
    '.tut-scene{position:relative;height:190px;border-radius:16px;background:#0A0F2C;border:1px solid #2A3366;overflow:hidden;margin-bottom:14px}' +
    '.tut-title{margin:0 0 4px;font-size:1.35rem;font-weight:600;color:#F6B13C;line-height:1.3}' +
    '.tut-text{margin:0;color:#E4E8FF;line-height:1.6;min-height:4.8em}' +
    '.tut-step{animation:tutstep .4s ease backwards}' +
    '.tut-dots{display:flex;gap:8px;justify-content:center;margin:14px 0}' +
    '.tut-dots i{width:9px;height:9px;border-radius:50%;background:#2A3366;transition:background .2s,transform .2s}' +
    '.tut-dots i.on{background:#F6B13C;transform:scale(1.3)}' +
    '.tut-nav{display:flex;gap:10px}' +
    '.tut-nav button{font:inherit;font-weight:500;cursor:pointer;border-radius:999px;padding:.65em 1.4em;border:none}' +
    '.tut-prev{background:transparent;border:1px solid #2A3366!important;color:#C9D0F0}' +
    '.tut-prev:disabled{opacity:.35;cursor:default}' +
    '.tut-next{flex:1;background:#D9680F;color:#fff}' +
    '.tut-next:hover{background:#F28A1E}' +
    '.tut-replay{margin-top:4px}' +
    '@keyframes tutfade{from{opacity:0}to{opacity:1}}' +
    '@keyframes tutpop{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}' +
    '@keyframes tutstep{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    /* ฉาก */
    '.sc{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:14px;font-size:.9rem;color:#C9D0F0;padding-bottom:26px}' +
    '.sc-cap{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:.85rem;color:#9AA3C7}' +
    /* memory */
    '.m-grid{display:grid;grid-template-columns:repeat(2,64px);gap:10px}' +
    '.m-t{width:64px;height:64px;border-radius:14px;opacity:.35;animation:mlit 7s infinite}' +
    '.m-t:nth-child(1){background:#F28A1E;animation-delay:0s}.m-t:nth-child(2){background:#4C7BFF;animation-delay:2.2s}' +
    '.m-t:nth-child(3){background:#37C48A;animation-delay:1.1s}.m-t:nth-child(4){background:#F6B13C;animation-delay:3.3s}' +
    '@keyframes mlit{0%,12%{opacity:1;transform:scale(1.1);box-shadow:0 0 22px currentColor}16%,100%{opacity:.35;transform:none;box-shadow:none}}' +
    /* stroop */
    '.s-word{font-size:3rem;font-weight:700;color:#4C7BFF;animation:tutstep .6s ease infinite alternate}' +
    '.s-btns{display:flex;gap:10px}.s-b{width:42px;height:42px;border-radius:12px}' +
    '.s-b:nth-child(1){background:#E5484D}.s-b:nth-child(2){background:#4C7BFF;animation:spulse 1.6s infinite}.s-b:nth-child(3){background:#37C48A}.s-b:nth-child(4){background:#F6B13C}' +
    '@keyframes spulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(76,123,255,.7)}50%{transform:scale(1.18);box-shadow:0 0 0 10px rgba(76,123,255,0)}}' +
    /* breathing */
    '.b-orb{width:110px;height:110px;border-radius:50%;background:#F28A1E;border:3px solid #FFB347;box-shadow:0 0 40px rgba(242,138,30,.5);animation:bgrow 9s ease-in-out infinite}' +
    '.b-pill{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);padding:6px 22px;border-radius:999px;border:2px solid #2A3366;font-size:.9rem;animation:bpress 9s infinite}' +
    '@keyframes bgrow{0%{transform:scale(.45)}33%,47%{transform:scale(1)}100%{transform:scale(.45)}}' +
    '@keyframes bpress{0%,47%{background:#D9680F;border-color:#D9680F;color:#fff}48%,100%{background:transparent;border-color:#2A3366;color:#9AA3C7}}' +
    /* pattern */
    '.p-row{display:flex;gap:12px;align-items:center}.p-c{width:46px;height:46px;display:grid;place-items:center}' +
    '.p-sq{width:34px;height:34px;background:#F28A1E;border-radius:6px}.p-tr{width:0;height:0;border-left:19px solid transparent;border-right:19px solid transparent;border-bottom:34px solid #4C7BFF}' +
    '.p-q{border:2px dashed #F6B13C;border-radius:10px;color:#F6B13C;font-size:1.5rem;font-weight:700;position:relative}' +
    '.p-q b{animation:pq 4s infinite}.p-q .p-tr{position:absolute;animation:pa 4s infinite}' +
    '@keyframes pq{0%,55%{opacity:1}65%,100%{opacity:0}}@keyframes pa{0%,55%{opacity:0;transform:scale(.5)}70%,100%{opacity:1;transform:scale(1)}}' +
    /* go/no-go */
    '.g-c{position:absolute;width:96px;height:96px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:1.3rem;color:#fff}' +
    '.g-go{background:#F28A1E;text-transform:lowercase;animation:ggo 5s infinite}.g-no{background:#1B2147;border:3px solid #5B6499;font-size:2rem;animation:gno 5s infinite}' +
    '@keyframes ggo{0%,40%{opacity:1;transform:scale(1)}46%,100%{opacity:0;transform:scale(.7)}}@keyframes gno{0%,50%{opacity:0;transform:scale(.7)}56%,94%{opacity:1;transform:scale(1)}100%{opacity:0}}' +
    '.g-tap{position:absolute;width:96px;height:96px;border-radius:50%;border:3px solid #fff;opacity:0;animation:gtap 5s infinite}' +
    '@keyframes gtap{0%,10%{opacity:0;transform:scale(1)}20%{opacity:.9;transform:scale(1)}40%{opacity:0;transform:scale(1.7)}100%{opacity:0}}' +
    /* fish */
    '.f-f{position:absolute;width:44px;height:28px}.f-f svg{width:100%;height:100%}' +
    '.f-1{animation:fa 6s ease-in-out infinite}.f-2{animation:fb 7s ease-in-out infinite}.f-3{animation:fc 5s ease-in-out infinite}' +
    '.f-ring{position:absolute;inset:-12px;border-radius:50%;border:3px solid #F6B13C;animation:fring 6s infinite}' +
    '@keyframes fring{0%,30%{opacity:1}40%,100%{opacity:0}}' +
    '@keyframes fa{0%{transform:translate(-90px,-30px)}50%{transform:translate(70px,20px)}100%{transform:translate(-90px,-30px)}}' +
    '@keyframes fb{0%{transform:translate(80px,-40px)}50%{transform:translate(-70px,30px)}100%{transform:translate(80px,-40px)}}' +
    '@keyframes fc{0%{transform:translate(0,45px)}50%{transform:translate(20px,-50px)}100%{transform:translate(0,45px)}}' +
    /* tidy */
    '.t-room{display:flex;gap:14px}.t-s{width:56px;height:56px;border-radius:12px;border:2px dashed #2A3366;display:grid;place-items:center}' +
    '.t-i{width:30px;height:30px;animation:tshow 7s infinite}' +
    '.t-s:nth-child(1) .t-i{background:#F28A1E;border-radius:50%}.t-s:nth-child(2) .t-i{background:#4C7BFF;border-radius:6px}.t-s:nth-child(3) .t-i{background:#37C48A;border-radius:6px 20px}' +
    '.t-s:nth-child(2){animation:tq 7s infinite}' +
    '@keyframes tshow{0%,35%{opacity:1}42%,72%{opacity:0}80%,100%{opacity:1}}@keyframes tq{0%,40%{border-color:#2A3366}50%,72%{border-color:#F6B13C;box-shadow:0 0 14px rgba(246,177,60,.6)}80%,100%{border-color:#2A3366;box-shadow:none}}' +
    /* robot */
    '.r-track{display:flex;gap:6px;position:relative}.r-c{width:44px;height:44px;border-radius:8px;background:#16214D;border:1px solid #2A3366;display:grid;place-items:center;color:#F6B13C;font-weight:700}' +
    '.r-bot{position:absolute;left:3px;top:3px;width:38px;height:38px;border-radius:10px;background:#F28A1E;animation:rmove 6s steps(1) infinite}' +
    '.r-bot::after{content:"";position:absolute;left:8px;top:12px;width:6px;height:6px;border-radius:50%;background:#0A0F2C;box-shadow:16px 0 #0A0F2C}' +
    '@keyframes rmove{0%{transform:translateX(0)}25%{transform:translateX(50px)}50%{transform:translateX(100px)}75%{transform:translateX(150px)}}' +
    '.r-cmds{display:flex;gap:8px;position:absolute;bottom:34px;left:0;right:0;justify-content:center}.r-cm{padding:4px 12px;border-radius:8px;background:#16214D;border:1px solid #2A3366;color:#C9D0F0;animation:rcm 6s infinite}' +
    '.r-cm:nth-child(2){animation-delay:1.5s}.r-cm:nth-child(3){animation-delay:3s}.r-cm:nth-child(4){animation-delay:4.5s}' +
    '@keyframes rcm{0%,24%{border-color:#F6B13C;color:#F6B13C}30%,100%{border-color:#2A3366;color:#C9D0F0}}' +
    /* ทั่วไป */
    '.sp-b{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:84px;padding:8px;border:2px solid #2A3366;border-radius:10px}.sp-i{width:22px;height:22px;border-radius:50%;background:#F28A1E}.sp-i.sq{border-radius:4px;background:#4C7BFF}.sp-i.d{background:#3DDC84;animation:spd 3s infinite}@keyframes spd{0%,40%{transform:scale(1)}60%,100%{transform:scale(.5)}}.sp-ring{outline:3px solid #3DDC84;outline-offset:3px;border-radius:50%}' +
    '.x-dot{width:70px;height:70px;border-radius:50%;background:#F28A1E;animation:spulse 1.8s infinite}' +
    '@media (prefers-reduced-motion: reduce){.tut-back,.tut,.tut-step,.sc *{animation:none!important}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var FISH = '<svg viewBox="0 0 64 40"><path d="M20 20 L2 6 L2 34 Z" fill="#F28A1E"/><ellipse cx="38" cy="20" rx="24" ry="15" fill="#F6B13C"/><circle cx="50" cy="16" r="3.2" fill="#0A0F2C"/></svg>';

  var SCENES = {
    memory: '<div class="m-grid"><div class="m-t"></div><div class="m-t"></div><div class="m-t"></div><div class="m-t"></div></div><div class="sc-cap">ช่องสีสว่างทีละช่อง จำลำดับไว้</div>',
    stroop: '<div style="display:flex;flex-direction:column;align-items:center;gap:14px"><div class="s-word">แดง</div><div class="s-btns"><div class="s-b"></div><div class="s-b"></div><div class="s-b"></div><div class="s-b"></div></div></div><div class="sc-cap">ตัวอักษรเป็นสีน้ำเงิน ต้องกดปุ่มสีน้ำเงิน</div>',
    breathing: '<div class="b-orb"></div><div class="b-pill">กดค้าง</div>',
    spot: '<div class="sp-b"><div class="sp-i"></div><div class="sp-i sq"></div><div class="sp-i sq"></div><div class="sp-i d" style="animation:none"></div></div><div class="sp-b"><div class="sp-i"></div><div class="sp-i sq"></div><div class="sp-i sq"></div><div class="sp-i d sp-ring"></div></div><div class="sc-cap">สองภาพต่างกันตรงไหน แตะตรงนั้น</div>',
    pattern: '<div class="p-row"><div class="p-c"><div class="p-sq"></div></div><div class="p-c"><div class="p-tr"></div></div><div class="p-c"><div class="p-sq"></div></div><div class="p-c"><div class="p-tr"></div></div><div class="p-c"><div class="p-sq"></div></div><div class="p-c p-q"><b>?</b><div class="p-tr"></div></div></div><div class="sc-cap">หาภาพที่มาต่อในลำดับ</div>',
    gonogo: '<div class="g-c g-go">go</div><div class="g-tap"></div><div class="g-c g-no">✕</div><div class="sc-cap">ส้ม go = แตะ · ระเบิด = ห้ามแตะ</div>',
    fish: '<div class="f-f f-1">' + FISH + '<span class="f-ring"></span></div><div class="f-f f-2">' + FISH + '</div><div class="f-f f-3">' + FISH + '</div><div class="sc-cap">จำปลาตัวที่มีวง แล้วมองตามให้ทัน</div>',
    tidy: '<div class="t-room"><div class="t-s"><div class="t-i"></div></div><div class="t-s"><div class="t-i"></div></div><div class="t-s"><div class="t-i"></div></div></div><div class="sc-cap">จำตำแหน่งของ แล้วนำกลับไปวางให้ถูกที่</div>',
    robot: '<div class="r-cmds"><span class="r-cm">→</span><span class="r-cm">→</span><span class="r-cm">→</span><span class="r-cm">→</span></div><div class="r-track"><div class="r-c"></div><div class="r-c"></div><div class="r-c"></div><div class="r-c"></div><div class="r-c">★</div><div class="r-bot"></div></div><div class="sc-cap">หุ่นยนต์เดินตามคำสั่งทีละช่อง</div>'
  };

  /* ---------- ข้อมูลขั้นตอน ---------- */
  function currentParams() {
    var chips = document.getElementById('chips');
    var idx = 4;
    if (chips) {
      Array.prototype.forEach.call(chips.children, function (c, i) { if (c.getAttribute('aria-pressed') === 'true') idx = i; });
    }
    var g = M.AGE_GROUPS && M.AGE_GROUPS[idx];
    return (g && M.DIFFICULTY && M.DIFFICULTY[gameId] && M.DIFFICULTY[gameId][g.id]) || {};
  }
  function fill(text, p) {
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return p[k] != null ? p[k] : m; });
  }
  function getSteps() {
    var g = M.GUIDES && M.GUIDES[gameId];
    if (!g || !g.steps || !g.steps.length) return null;
    var p = currentParams();
    return g.steps.map(function (s) { return { title: s.title, text: fill(s.text, p) }; });
  }

  /* ---------- หน้าต่างสอนเล่น ---------- */
  var open = false;

  function openTutorial(onStart) {
    var steps = getSteps();
    if (!steps || open) return;
    open = true;
    markSeen();
    var i = 0;
    var prevFocus = document.activeElement;

    var back = document.createElement('div');
    back.className = 'tut-back';
    back.innerHTML =
      '<div class="tut" role="dialog" aria-modal="true" aria-labelledby="tut-title">' +
      '<div class="tut-top"><span class="tut-count"></span><button type="button" class="tut-skip">ข้าม</button></div>' +
      '<div class="tut-scene" aria-hidden="true"><div class="sc">' + (SCENES[gameId] || '<div class="x-dot"></div>') + '</div></div>' +
      '<div class="tut-step"><h2 class="tut-title" id="tut-title"></h2><p class="tut-text"></p></div>' +
      '<div class="tut-dots"></div>' +
      '<div class="tut-nav"><button type="button" class="tut-prev">ย้อนกลับ</button><button type="button" class="tut-next">ถัดไป</button></div>' +
      '</div>';
    document.body.appendChild(back);

    var q = function (s) { return back.querySelector(s); };
    var dots = q('.tut-dots');
    steps.forEach(function () { dots.appendChild(document.createElement('i')); });

    function render() {
      q('.tut-count').textContent = 'ขั้นที่ ' + (i + 1) + ' จาก ' + steps.length;
      q('.tut-title').textContent = steps[i].title;
      q('.tut-text').textContent = steps[i].text;
      var box = q('.tut-step');
      box.classList.remove('tut-step'); void box.offsetWidth; box.classList.add('tut-step');
      Array.prototype.forEach.call(dots.children, function (d, k) { d.className = k === i ? 'on' : ''; });
      q('.tut-prev').disabled = i === 0;
      q('.tut-next').textContent = i === steps.length - 1 ? 'เข้าใจแล้ว เริ่มเล่น' : 'ถัดไป';
    }

    function close(start) {
      document.removeEventListener('keydown', onKey, true);
      back.remove();
      open = false;
      if (prevFocus && prevFocus.focus && document.contains(prevFocus)) { try { prevFocus.focus(); } catch (e) {} }
      if (start && onStart) onStart();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      else if (e.key === 'ArrowRight') { q('.tut-next').click(); }
      else if (e.key === 'ArrowLeft') { q('.tut-prev').click(); }
    }

    q('.tut-skip').onclick = function () { close(false); };
    q('.tut-prev').onclick = function () { if (i > 0) { i--; render(); } };
    q('.tut-next').onclick = function () {
      if (i < steps.length - 1) { i++; render(); } else close(true);
    };
    document.addEventListener('keydown', onKey, true);
    render();
    q('.tut-next').focus();
  }

  /* ---------- ดักหน้าเริ่มเกม ---------- */
  var handled = typeof WeakSet === 'function' ? new WeakSet() : null;

  function check() {
    var go = root.querySelector('#go');
    if (!go || (handled && handled.has(go))) return;
    if (handled) handled.add(go);
    var start = function () { go.click(); };

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-ghost tut-replay';
    btn.textContent = 'ดูวิธีเล่นแบบภาพเคลื่อนไหว';
    btn.onclick = function () { openTutorial(start); };
    go.parentNode.insertBefore(btn, go.nextSibling);

    if (force || !seen()) openTutorial(start);
  }

  new MutationObserver(check).observe(root, { childList: true });
  check();
})();