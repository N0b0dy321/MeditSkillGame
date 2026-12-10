window.MeditGames = window.MeditGames || {};

/* TODO: เปลี่ยนช่วงอายุให้ตรงกับ 6 กลุ่มวัยจริงของโปรเจกต์ (id ต้องตรงกับในฐานข้อมูล)
   ui: 'large' = ปุ่มและตัวอักษรใหญ่ขึ้น สำหรับเด็กเล็กและผู้สูงอายุ */
MeditGames.AGE_GROUPS = [
  { id: 'g1', label: '4–6 ปี',      ui: 'large'  },
  { id: 'g2', label: '7–9 ปี',      ui: 'large'  },
  { id: 'g3', label: '10–12 ปี',    ui: 'normal' },
  { id: 'g4', label: '13–17 ปี',    ui: 'normal' },
  { id: 'g5', label: '18–59 ปี',    ui: 'normal' },
  { id: 'g6', label: '60 ปีขึ้นไป', ui: 'large'  }
];

/* ค่าความยากของแต่ละเกม แยกตามช่วงวัย
   inhale/hold/exhale = วินาทีของแต่ละจังหวะ, rounds = จำนวนรอบ
   (ready = วินาทีนับถอยหลังก่อนเริ่ม ไม่ใส่ = 3) */
MeditGames.DIFFICULTY = {
  breathing: {
    g1: { inhale: 3, hold: 1,   exhale: 3, rounds: 3  },
    g2: { inhale: 3, hold: 1.5, exhale: 3, rounds: 3  },
    g3: { inhale: 4, hold: 2,   exhale: 4, rounds: 4  },
    g4: { inhale: 4, hold: 2,   exhale: 4, rounds: 5  },
    g5: { inhale: 4, hold: 2,   exhale: 4, rounds: 5  },
    g6: { inhale: 5, hold: 2,   exhale: 5, rounds: 3  }
  },
  /* memory: startLen = ความยาวลำดับแรก, target = ยาวเท่านี้แล้วจบเกม (คะแนนเต็ม),
     lives = จำนวนโอกาสที่กดผิดได้, litMs = เวลาที่ช่องสว่าง, stepMs = ระยะห่างระหว่างแต่ละช่อง (มิลลิวินาที) */
  memory: {
    g1: { startLen: 2, target: 4, lives: 3, litMs: 800, stepMs: 1100 },
    g2: { startLen: 2, target: 5, lives: 2, litMs: 700, stepMs: 1000 },
    g3: { startLen: 2, target: 6, lives: 2, litMs: 550, stepMs: 850  },
    g4: { startLen: 2, target: 8, lives: 2, litMs: 450, stepMs: 700  },
    g5: { startLen: 2, target: 8, lives: 2, litMs: 450, stepMs: 700  },
    g6: { startLen: 2, target: 5, lives: 2, litMs: 800, stepMs: 1200 }
  },
  /* stroop: trials = จำนวนข้อ, colors = จำนวนสี (3 หรือ 4),
     baseSec = เวลาต่อข้อที่ระดับง่ายสุด (ระดับสูงขึ้นจะสั้นลงเองอัตโนมัติ),
     maxLevel = ระดับสูงสุดที่ช่วงวัยนี้ไปถึงได้ (0–4 = ระดับ 1–5) */
  stroop: {
    g1: { trials: 15, colors: 3, baseSec: 5,   maxLevel: 1 },
    g2: { trials: 20, colors: 3, baseSec: 4,   maxLevel: 2 },
    g3: { trials: 30, colors: 4, baseSec: 3,   maxLevel: 3 },
    g4: { trials: 36, colors: 4, baseSec: 2.5, maxLevel: 4 },
    g5: { trials: 36, colors: 4, baseSec: 2.5, maxLevel: 4 },
    g6: { trials: 20, colors: 4, baseSec: 5,   maxLevel: 3 }
  },
  /* gonogo: trials = จำนวนภาพ, goRatio = สัดส่วนวงกลมส้ม (ที่เหลือเป็นระเบิด),
     showSec = เวลาที่ภาพโชว์ที่ระดับง่ายสุด (ระดับสูงขึ้นจะสั้นลงเองอัตโนมัติ), gapSec = ช่วงว่างระหว่างภาพ */
  gonogo: {
    g1: { trials: 60,  goRatio: 0.75, showSec: 1.6, gapSec: 0.9 },
    g2: { trials: 80,  goRatio: 0.75, showSec: 1.4, gapSec: 0.8 },
    g3: { trials: 90,  goRatio: 0.75, showSec: 1.2, gapSec: 0.7 },
    g4: { trials: 100, goRatio: 0.75, showSec: 1.0, gapSec: 0.6 },
    g5: { trials: 100, goRatio: 0.75, showSec: 1.0, gapSec: 0.6 },
    g6: { trials: 75,  goRatio: 0.75, showSec: 1.6, gapSec: 0.9 }
  }
};

/* รายการเกมทั้ง 8 เกมสำหรับหน้าแรก (ตามสไลด์ The Digital Brain Gym)
   เกมที่ไม่มีค่า page จะขึ้นเป็น "เร็วๆ นี้"
   เพิ่มเกมใหม่: ทำไฟล์เกม + หน้าเกม (copy จาก games/stroop.html) แล้วใส่ page: 'ชื่อไฟล์.html' ตรงนี้ */
MeditGames.CATALOG = [
  { id: 'spot',      page: 'games/spot.html',      name: 'Spot the Difference', th: 'หาจุดต่าง',     pillar: 'EF', free: true,
    icon: '<rect x="4" y="10" width="18" height="28" rx="3"/><rect x="26" y="10" width="18" height="28" rx="3"/><circle cx="35" cy="24" r="4"/>' },
  { id: 'emotion',   page: 'games/emotion.html',   name: 'Emotion Reader',   th: 'อ่านอารมณ์',        pillar: 'EQ', free: true,
    icon: '<circle cx="24" cy="24" r="17"/><circle cx="18" cy="21" r="1.8" fill="currentColor"/><circle cx="30" cy="21" r="1.8" fill="currentColor"/><path d="M16 30q8 7 16 0"/>' },
  { id: 'switch',    page: 'games/switch.html',    name: 'Rule Switch',      th: 'สลับกติกา',         pillar: 'EF',
    icon: '<path d="M8 18h28l-6-6M40 30H12l6 6"/>' },
  { id: 'nback',     page: 'games/nback.html',     name: 'n-back',           th: 'จำย้อนหลัง',        pillar: 'EF',
    icon: '<rect x="6" y="6" width="14" height="14" rx="3"/><rect x="28" y="6" width="14" height="14" rx="3"/><rect x="6" y="28" width="14" height="14" rx="3" fill="currentColor"/><rect x="28" y="28" width="14" height="14" rx="3"/>' },
  { id: 'memory',    page: 'games/memory.html',    name: 'Memory Sequence',  th: 'จำลำดับแสง',        pillar: 'IQ/EF',
    icon: '<circle cx="15" cy="15" r="8"/><circle cx="33" cy="15" r="8"/><circle cx="15" cy="33" r="8"/><circle cx="33" cy="33" r="8"/>' },
  { id: 'gonogo',    page: 'games/gonogo.html',    name: 'Go/No-Go',         th: 'ยับยั้งชั่งใจ',     pillar: 'EF/AQ',
    icon: '<circle cx="14" cy="24" r="10"/><path d="M9 24l4 4 7-8"/><circle cx="34" cy="24" r="10"/><path d="M29 19l10 10M39 19l-10 10"/>' },
  { id: 'stroop',    page: 'games/stroop.html',    name: 'Color-Word Stroop', th: 'แยกแยะสีและคำ',    pillar: 'EF',
    icon: '<text x="24" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#2550d9" stroke="none">RED</text>' },
  { id: 'breathing', page: 'games/breathing.html', name: 'Breathing Bubble', th: 'คุมจังหวะหายใจ',    pillar: 'EQ',
    icon: '<circle cx="24" cy="24" r="5"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="18"/>' },
  { id: 'tidy',      page: 'games/tidy.html',      name: 'Tidy Room',        th: 'จัดของเข้าที่',      pillar: 'MQ/EF',
    icon: '<rect x="8" y="21" width="32" height="19" rx="3"/><path d="M8 21l6-9h20l6 9"/>' },
  { id: 'fish',      page: 'games/fish.html',      name: 'Focus Fish',       th: 'มองตามปลาตัวจริง',  pillar: 'EF',
    icon: '<ellipse cx="21" cy="24" rx="14" ry="9"/><path d="M35 24l9-9v18z"/><circle cx="14" cy="22" r="1.6" fill="currentColor"/>' },
  { id: 'pattern',   page: 'games/pattern.html',   name: 'Pattern Next',     th: 'หาภาพถัดไป',        pillar: 'IQ',
    icon: '<rect x="3" y="17" width="12" height="12"/><path d="M19 29l6-12 6 12z"/><circle cx="40" cy="23" r="6"/>' },
  { id: 'robot',     page: 'games/robot.html',     name: 'Code a Robot',     th: 'เขียนโค้ดสั้นๆ',    pillar: 'Creative',
    icon: '<rect x="10" y="15" width="28" height="22" rx="4"/><circle cx="19" cy="26" r="3"/><circle cx="29" cy="26" r="3"/><path d="M24 15V8M20 8h8"/>' }
];

/* โหลดลูกเล่น animation (css/fx.css + js/fx.js) ให้ทุกหน้าที่ใช้ config.js
   ถ้าอยากปิดลูกเล่น แค่ลบก้อนนี้ทิ้ง ที่เหลือไม่กระทบ */
(function () {
  var s = document.currentScript;
  if (!s || !s.src) return;
  var base = s.src.replace(/js\/config\.js.*$/, '');
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = base + 'css/fx.css';
  document.head.appendChild(l);
  var j = document.createElement('script');
  j.src = base + 'js/fx.js';
  j.defer = true;
  document.head.appendChild(j);
})();