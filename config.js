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
  }
};