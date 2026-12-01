"use client";

import { dict } from "@/lib/i18n";
import { useLocale } from "../LocaleProvider";

export type GuideId = "breath" | "memory" | "gonogo" | "stroop";
type Guide = { steps: string[]; tip: string; save?: string };

const T = dict({
  th: {
    title: "วิธีเล่น",
    tip: "เคล็ดลับ",
    guides: {
      breath: {
        steps: [
          "มองลูกบอลตรงกลางหน้าจอ",
          "หายใจเข้าช้า ๆ ตอนลูกบอลขยาย นับ 1 ถึง 4",
          "หายใจออกช้า ๆ ตอนลูกบอลหด นับ 1 ถึง 4",
          "ทำต่อเนื่องอย่างน้อย 2 รอบ",
        ],
        save: "เมื่อปุ่ม “ฝึกเสร็จแล้ว บันทึกเลย” กดได้ (หลังผ่านไป 16 วินาที) ให้กดเพื่อบันทึกการฝึก",
        tip: "หายใจสบาย ๆ ไม่ต้องฝืน ถ้ารู้สึกเวียนหัวให้หายใจตามปกติแล้วพักก่อน",
      },
      memory: {
        steps: [
          "กด “เริ่มเล่น” แล้วดูช่องสีที่กระพริบทีละช่อง จำลำดับให้ได้",
          "เมื่อขึ้นว่า “ถึงตาเรา” ให้กดช่องสีตามลำดับเดิม",
          "ถ้ากดถูกทั้งหมด ลำดับจะยาวขึ้นอีก 1 ช่อง",
          "ถ้ากดผิด เกมจะจบ คะแนนคือลำดับที่ยาวที่สุดที่จำได้",
        ],
        tip: "ลองพูดชื่อสีในใจตามลำดับ จะจำง่ายขึ้น",
      },
      gonogo: {
        steps: [
          "กด “เริ่มเล่น” แล้วรอให้ผลไม้โผล่ขึ้นมาในวงกลม",
          "เห็นผลไม้ ให้กดวงกลมหรือกด Spacebar ให้เร็วที่สุด",
          "เห็นระเบิด ห้ามกด รอให้หายไปเอง",
          "เล่น 20 ครั้ง คะแนนคือจำนวนผลไม้ที่กดทัน หักด้วยจำนวนครั้งที่กดโดนระเบิด",
        ],
        tip: "ไม่ต้องรีบกดทุกอย่าง ดูให้ชัดก่อนว่าเป็นผลไม้หรือระเบิด",
      },
      stroop: {
        steps: [
          "กด “เริ่มเล่น” จะเห็นคำบอกสีหนึ่งคำ เช่น คำว่า “แดง”",
          "ดูที่ “สีของตัวอักษร” ไม่ใช่ความหมายของคำ",
          "กดปุ่มที่ตรงกับสีของตัวอักษร",
          "มีทั้งหมด 15 ข้อ คะแนนคือจำนวนข้อที่ตอบถูก",
        ],
        tip: "ถ้าคำว่า “แดง” เขียนด้วยสีน้ำเงิน ให้ตอบ “น้ำเงิน”",
      },
    } as Record<GuideId, Guide>,
  },
  en: {
    title: "How to play",
    tip: "Tip",
    guides: {
      breath: {
        steps: [
          "Watch the ball in the middle of the screen",
          "Breathe in slowly as the ball grows, counting 1 to 4",
          "Breathe out slowly as the ball shrinks, counting 1 to 4",
          "Keep going for at least 2 breaths",
        ],
        save: "When the “Finished, save it” button becomes active (after 16 seconds), press it to save your practice",
        tip: "Breathe comfortably and don't force it. If you feel dizzy, breathe normally and take a break",
      },
      memory: {
        steps: [
          "Press Start and watch the pads light up one by one. Remember the order",
          "When it says “Your turn”, tap the pads in the same order",
          "If you get them all right, the sequence grows by one pad",
          "One wrong tap ends the game. Your score is the longest sequence you remembered",
        ],
        tip: "Say the colour names in your head in order. It helps you remember",
      },
      gonogo: {
        steps: [
          "Press Start and wait for a picture to pop up in the circle",
          "See fruit? Tap the circle or press Space as fast as you can",
          "See a bomb? Don't tap. Let it disappear",
          "There are 20 rounds. Your score is the fruit you tapped in time, minus the bombs you tapped",
        ],
        tip: "No need to rush every tap. Make sure it's fruit before you tap",
      },
      stroop: {
        steps: [
          "Press Start and you'll see a colour word, such as “Red”",
          "Look at the colour of the ink, not what the word says",
          "Tap the button that matches the ink colour",
          "There are 15 questions. Your score is how many you answer correctly",
        ],
        tip: "If the word “Red” is written in blue ink, answer “Blue”",
      },
    },
  },
  zh: {
    title: "玩法说明",
    tip: "小贴士",
    guides: {
      breath: {
        steps: [
          "看着屏幕中间的圆球",
          "圆球变大时慢慢吸气，数 1 到 4",
          "圆球缩小时慢慢呼气，数 1 到 4",
          "至少连续做 2 次呼吸",
        ],
        save: "当“练习完成，保存”按钮可点击时（16 秒后），点击它保存本次练习",
        tip: "轻松呼吸，不要勉强。如果觉得头晕，请恢复正常呼吸并休息一下",
      },
      memory: {
        steps: [
          "点击“开始”，看色块一个个亮起，记住顺序",
          "出现“轮到你了”时，按相同顺序点击色块",
          "全部点对，序列会再多一格",
          "点错一次游戏结束，分数是你记住的最长序列",
        ],
        tip: "在心里按顺序念出颜色名称，更容易记住",
      },
      gonogo: {
        steps: [
          "点击“开始”，等圆圈里出现图案",
          "看到水果，用最快的速度点圆圈或按空格键",
          "看到炸弹不要点，等它自己消失",
          "共 20 次，分数是及时点中的水果数减去误点炸弹的次数",
        ],
        tip: "不用每次都急着点，先看清是水果还是炸弹",
      },
      stroop: {
        steps: [
          "点击“开始”，会看到一个颜色词，例如“红”",
          "看字的“颜色”，不要管字的意思",
          "点击与字的颜色一致的按钮",
          "共 15 题，分数是答对的题数",
        ],
        tip: "如果“红”字是用蓝色写的，就选“蓝”",
      },
    },
  },
});

/** Collapsible "how to play" card. `saves` is true inside the app, where the breathing game has a save button. */
export function GameGuide({ id, saves = false }: { id: GuideId; saves?: boolean }) {
  const t = T[useLocale()];
  const g = t.guides[id];
  const steps = saves && g.save ? [...g.steps, g.save] : g.steps;

  return (
    <details key={id} open className="rounded-xl border border-line bg-mute p-4">
      <summary className="cursor-pointer font-display text-lg font-semibold">{t.title}</summary>
      <ol className="mt-3 grid gap-2.5">
        {steps.map((s, i) => (
          <li key={s} className="flex items-start gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-brand-ink" aria-hidden="true">
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-lg bg-sun-tint px-3 py-2 text-[0.9375rem] text-sun">
        <b>{t.tip}:</b> {g.tip}
      </p>
    </details>
  );
}
