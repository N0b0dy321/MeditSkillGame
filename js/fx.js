/* ลูกเล่นที่ต้องใช้ JS: ข้อความเปลี่ยนแล้วเด้ง, คะแนนนับขึ้น, ดอกไม้กระดาษเมื่อได้ 3 ดาว
   ไม่ยุ่งกับตรรกะเกม แค่คอยดูว่า DOM เปลี่ยนอะไร ปิดตัวเองถ้าผู้ใช้ตั้ง "ลดการเคลื่อนไหว" */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function restart(el, cls) {
    el.classList.remove('fx-in', 'fx-pop', 'fx-shake', 'fx-bump');
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function flash(el, cls) {
    if (!el) return;
    el.classList.remove('fx-flash-good', 'fx-flash-bad');
    void el.offsetWidth;
    el.classList.add(cls);
  }

  var last = new WeakMap();      /* element -> ข้อความล่าสุด */
  var BAD = /ผิด|ไม่ใช่|ชน|ยังไม่|พลาด|ไม่ถึง|หมดเวลา/;

  function textChanged(el) {
    var t = (el.textContent || '').trim();
    if (last.get(el) === t) return null;
    last.set(el, t);
    return t;
  }

  function countUp(el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3) return;
    var target = parseInt(node.nodeValue, 10);
    if (isNaN(target) || target <= 0) return;
    var t0 = performance.now(), dur = 700;
    function tick(now) {
      var k = Math.min((now - t0) / dur, 1);
      node.nodeValue = Math.round(target * (1 - Math.pow(1 - k, 3))) + ' ';
      if (k < 1) requestAnimationFrame(tick);
    }
    node.nodeValue = '0 ';
    requestAnimationFrame(tick);
  }

  function confetti(count) {
    var box = document.createElement('div');
    box.className = 'fx-confetti';
    box.setAttribute('aria-hidden', 'true');
    var colors = ['#F6B13C', '#F28A1E', '#4F8CFF', '#B07CFF', '#FFFFFF'];
    var h = '';
    for (var i = 0; i < count; i++) {
      h += '<i style="--x:' + (Math.random() * 100).toFixed(1) + 'vw;--dx:' + Math.round(Math.random() * 160 - 80) + 'px;' +
           '--r:' + Math.round(Math.random() * 900 - 450) + 'deg;--d:' + (2 + Math.random() * 1.6).toFixed(2) + 's;' +
           '--w:' + (Math.random() * 0.5).toFixed(2) + 's;--c:' + colors[i % colors.length] + '"></i>';
    }
    box.innerHTML = h;
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 4500);
  }

  function onResult(sb) {
    if (sb.getAttribute('data-fx')) return;
    sb.setAttribute('data-fx', '1');
    countUp(sb);
    var root = sb.closest('#game') || document;
    var stars = root.querySelectorAll('.star.on').length;
    if (stars >= 3) setTimeout(function () { confetti(46); }, 900);
    else if (stars === 2) setTimeout(function () { confetti(16); }, 800);
  }

  function handle(node) {
    var el = node && node.nodeType === 3 ? node.parentElement : node;
    if (!el || el.nodeType !== 1) return;
    var fb = el.closest && el.closest('.feedback');
    if (fb) {
      var t = textChanged(fb);
      if (t) {
        var good = fb.classList.contains('good'), bad = !good && BAD.test(t);
        restart(fb, good ? 'fx-pop' : (bad ? 'fx-shake' : 'fx-in'));
        if (good || bad) flash(fb.closest('.card') || fb.closest('#game'), good ? 'fx-flash-good' : 'fx-flash-bad');
      }
      return;
    }
    var ph = el.closest && el.closest('.phase');
    if (ph) { if (textChanged(ph)) restart(ph, 'fx-in'); return; }
    var hs = el.closest && el.closest('#hud-score');
    if (hs) { if (textChanged(hs)) restart(hs, 'fx-bump'); return; }
    var wd = el.closest && el.closest('.word');
    if (wd) { if (textChanged(wd)) restart(wd, 'fx-in'); return; }
  }

  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      handle(m.target);
      for (var i = 0; i < m.addedNodes.length; i++) {
        var n = m.addedNodes[i];
        if (n.nodeType !== 1) continue;
        var sb = n.matches && n.matches('.score-big') ? n : (n.querySelector ? n.querySelector('.score-big') : null);
        if (sb) onResult(sb);
      }
    });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
})();

/* ===== ชุดที่ 2: พื้นหลังมีชีวิต, การ์ดเอียงตามเมาส์, ปุ่มกระเพื่อม, เปลี่ยนหน้านุ่มๆ ===== */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* พื้นหลัง: แสง 3 ก้อน + ฟองลอยขึ้น (จำนวนน้อยลงบนจอเล็ก เพื่อไม่ให้เครื่องช้า) */
  function addBackground() {
    if (document.querySelector('.fx-bg') || !document.body) return;
    var bg = document.createElement('div');
    bg.className = 'fx-bg';
    bg.setAttribute('aria-hidden', 'true');
    var n = window.innerWidth < 600 ? 28 : 55, h = '<b></b><b></b><b></b><s></s><s></s>';
    for (var i = 0; i < n; i++) {
      h += '<i style="--x:' + (Math.random() * 100).toFixed(1) + '%;--y:' + (Math.random() * 100).toFixed(1) + '%;--s:' +
           (1 + Math.random() * 2.2).toFixed(1) + 'px;--d:' + (2.5 + Math.random() * 5).toFixed(1) + 's;--w:-' + (Math.random() * 8).toFixed(1) + 's"></i>';
    }
    bg.innerHTML = h;
    document.body.insertBefore(bg, document.body.firstChild);
  }
  if (document.body) addBackground(); else document.addEventListener('DOMContentLoaded', addBackground);

  /* การ์ดเกมเอียงและมีแสงตามเมาส์ (เฉพาะเมาส์ ไม่ใช้กับนิ้วสัมผัส) */
  document.addEventListener('pointermove', function (ev) {
    if (ev.pointerType !== 'mouse') return;
    var c = ev.target.closest && ev.target.closest('.gcard:not(.soon)');
    if (!c) return;
    var r = c.getBoundingClientRect();
    var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    c.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
    c.style.setProperty('--my', (y * 100).toFixed(0) + '%');
    c.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(1) + 'deg');
    c.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(1) + 'deg');
  });
  document.addEventListener('pointerout', function (ev) {
    var c = ev.target.closest && ev.target.closest('.gcard');
    if (c && !(ev.relatedTarget && c.contains(ev.relatedTarget))) {
      c.style.removeProperty('--rx'); c.style.removeProperty('--ry');
    }
  });

  /* ปุ่มกระเพื่อมตรงจุดที่กด */
  document.addEventListener('pointerdown', function (ev) {
    var b = ev.target.closest && ev.target.closest('.btn, .chip, .dirbtn, .pad');
    if (!b || b.disabled) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
    var s = document.createElement('span');
    s.className = 'fx-rip';
    s.style.width = s.style.height = d + 'px';
    s.style.left = (ev.clientX - r.left - d / 2) + 'px';
    s.style.top = (ev.clientY - r.top - d / 2) + 'px';
    b.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650);
  });

  /* เปลี่ยนหน้าแบบจางออกก่อน (เฉพาะลิงก์ภายในเว็บ) */
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
    var u; try { u = new URL(a.href); } catch (e) { return; }
    if (u.origin !== location.origin && location.protocol !== 'file:') return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    ev.preventDefault();
    document.body.classList.add('fx-leave');
    setTimeout(function () { location.href = a.href; }, 200);
  });
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted) document.body.classList.remove('fx-leave');
  });
})();

/* ส่วนต่างๆ ค่อยๆ เลื่อนขึ้นมาตอนเลื่อนหน้าไปถึง (หน้า "ที่มาและอ้างอิง") */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  function init() {
    var els = document.querySelectorAll('main.ref .study, main.ref .gtitle, main.ref .gskill, main.ref .rrow, main.ref .tldr p, main.ref h2, main.ref .ref-hint');
    if (!els.length) return;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el, i) {
      el.classList.add('fx-reveal');
      el.style.transitionDelay = ((i % 4) * 60) + 'ms';
      io.observe(el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* หน้าเกม: โหลดสอนเล่นแบบภาพเคลื่อนไหว (js/tutorial.js) */
(function () {
  var cs = document.currentScript;
  if (!document.body || !document.body.getAttribute('data-game')) return;
  var src = cs && cs.src ? cs.src.replace(/fx\.js.*$/, 'tutorial.js') : '';
  if (!src) return;
  var j = document.createElement('script');
  j.src = src;
  document.head.appendChild(j);
})();