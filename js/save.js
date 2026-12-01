window.MeditGames = window.MeditGames || {};

/* ฟังก์ชันบันทึกคะแนนกลาง ทุกเกมเรียกตัวนี้ตัวเดียว
   ตอนนี้เป็นโหมดทดลอง (แค่ log ในคอนโซล) ยังไม่ต่อฐานข้อมูล

   ตอนต่อ Supabase ให้ตั้ง adapter ก่อนเกมเริ่ม เช่น
     MeditGames.adapter = async (row) => {
       const { error } = await supabase.from('game_scores').insert(row);
       if (error) throw error;
       return { ok: true };
     };
   (ชื่อตารางและคอลัมน์ให้ตกลงกับคนที่ 1 อีกที และต้องมี RLS ให้บันทึกได้เฉพาะของตัวเอง) */
MeditGames.saveScore = async function (p) {
  var row = {
    game_id: p.gameId,
    pillar: p.pillar,
    age_group: p.ageGroup,
    score: p.score,
    max_score: p.maxScore,
    duration_sec: p.durationSec,
    played_at: new Date().toISOString()
  };
  if (typeof MeditGames.adapter === 'function') {
    var r = await MeditGames.adapter(row);
    return r || { ok: true };
  }
  console.log('[MeditGames] demo save', row);
  return { ok: true, demo: true };
};
