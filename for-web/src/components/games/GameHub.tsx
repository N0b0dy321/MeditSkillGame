"use client";

import { useEffect, useRef, useState } from "react";
import { nowMs } from "@/lib/format";
import { dict } from "@/lib/i18n";
import { BreathCircle } from "@/components/BreathCircle";
import { useLocale } from "../LocaleProvider";
import { GameGuide } from "./GameGuide";
import { GoNoGo } from "./GoNoGo";
import { MemorySequence } from "./MemorySequence";
import { Stroop } from "./Stroop";
import { ReportContext, type GameRun } from "./ui";

const GAMES = [
  { id: "breath", name: "Breathing Bubble", age: "5+" },
  { id: "memory", name: "Memory Sequence", age: "5+" },
  { id: "gonogo", name: "Go/No-Go", age: "5+" },
  { id: "stroop", name: "Color-Word Stroop", age: "8+" },
] as const;

type Id = (typeof GAMES)[number]["id"];
type Info = { skill: string; how: string };

const T = dict({
  th: {
    games: {
      breath: { skill: "EQ · Art of Focus", how: "มองลูกบอล หายใจเข้าตอนขยาย หายใจออกตอนหด 4 วินาทีเท่ากัน" },
      memory: { skill: "IQ · EF ความจำใช้งาน", how: "ดูช่องสีที่กระพริบ แล้วกดตามลำดับ ลำดับจะยาวขึ้นทุกด่าน" },
      gonogo: { skill: "EF การยับยั้ง · AQ", how: "เห็นผลไม้ให้กดเร็ว ๆ เห็นระเบิดห้ามกด" },
      stroop: { skill: "EF ต้านสิ่งรบกวน", how: "ตอบสีของตัวอักษรที่เห็น ไม่ใช่คำที่อ่านได้" },
    } as Record<Id, Info>,
    years: "ปี",
    pick: "เลือกเกม",
    saving: "กำลังบันทึกคะแนน…",
    saveFail: "บันทึกคะแนนไม่สำเร็จ ลองใหม่อีกครั้ง",
    saved: "บันทึกแล้ว",
    done: "ฝึกเสร็จแล้ว บันทึกเลย",
    wait: "หายใจตามอย่างน้อย 2 รอบ…",
  },
  en: {
    games: {
      breath: { skill: "EQ · Art of Focus", how: "Watch the ball: breathe in as it grows, out as it shrinks, 4 seconds each" },
      memory: { skill: "IQ · EF working memory", how: "Watch the pads light up, then tap them in order. The sequence gets longer each level" },
      gonogo: { skill: "EF inhibition · AQ", how: "Tap fast when you see fruit. Don't tap the bomb" },
      stroop: { skill: "EF resisting distraction", how: "Answer the colour of the ink, not the word you read" },
    },
    years: "yrs",
    pick: "Choose a game",
    saving: "Saving score…",
    saveFail: "Couldn't save the score. Please try again",
    saved: "Saved",
    done: "Finished, save it",
    wait: "Follow at least 2 breaths…",
  },
  zh: {
    games: {
      breath: { skill: "EQ · Art of Focus", how: "看着圆球：变大时吸气，缩小时呼气，各 4 秒" },
      memory: { skill: "IQ · EF 工作记忆", how: "看色块闪烁，然后按顺序点击，每关序列都会变长" },
      gonogo: { skill: "EF 抑制力 · AQ", how: "看到水果快点，看到炸弹别点" },
      stroop: { skill: "EF 抗干扰", how: "回答字的颜色，而不是字的意思" },
    },
    years: "岁",
    pick: "选择游戏",
    saving: "正在保存分数…",
    saveFail: "分数保存失败，请重试",
    saved: "已保存",
    done: "练习完成，保存",
    wait: "跟着至少呼吸 2 次…",
  },
});

type Props = {
  /** Saves a finished round and returns a status line. Omit for the public demo. */
  onSave?: (run: GameRun) => Promise<string>;
  /** Shown instead of the game, e.g. when today's time limit is used up. */
  locked?: string | null;
};

export function GameHub({ onSave, locked }: Props) {
  const t = T[useLocale()];
  const [id, setId] = useState<Id>("memory");
  const [status, setStatus] = useState<string | null>(null);
  const game = GAMES.find((g) => g.id === id)!;

  function report(run: GameRun) {
    if (!onSave) return;
    setStatus(t.saving);
    onSave(run).then(setStatus, () => setStatus(t.saveFail));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div role="tablist" aria-label={t.pick} className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {GAMES.map((g) => (
          <button
            key={g.id}
            role="tab"
            aria-selected={g.id === id}
            onClick={() => {
              setId(g.id);
              setStatus(null);
            }}
            className={`min-w-[180px] cursor-pointer rounded-xl border p-4 text-left transition lg:min-w-0 ${g.id === id ? "border-brand bg-brand-tint" : "border-line bg-surface hover:border-brand"}`}
          >
            <b className="block font-display text-[1.0625rem] font-semibold">{g.name}</b>
            <span className="text-[0.8125rem] text-soft">{t.games[g.id].skill} · {g.age} {t.years}</span>
          </button>
        ))}
      </div>
      <section className="panel" aria-live="polite">
        <div>
          <h2 className="text-2xl font-semibold">{game.name}</h2>
          <p className="mt-1 text-soft">{t.games[id].how}</p>
        </div>
        <GameGuide id={id} saves={!!onSave} />
        {locked ? (
          <p className="rounded-xl bg-sun-tint px-4 py-6 text-center font-medium text-sun">{locked}</p>
        ) : (
          <ReportContext value={report}>
            {id === "breath" && <BreathCircle />}
            {id === "breath" && onSave && <BreathDone t={t} />}
            {id === "memory" && <MemorySequence />}
            {id === "gonogo" && <GoNoGo />}
            {id === "stroop" && <Stroop />}
          </ReportContext>
        )}
        {status && <p className="hint text-center" role="status">{status}</p>}
      </section>
    </div>
  );
}

/** Breathing has no win state: the child presses "done" after at least 2 breaths (16 s). */
function BreathDone({ t }: { t: { saved: string; done: string; wait: string } }) {
  const startedAt = useRef(0);
  const [ready, setReady] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    startedAt.current = nowMs();
    const timer = setTimeout(() => setReady(true), 16000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ReportContext.Consumer>
      {(report) => (
        <button
          className="btn-ghost justify-self-center"
          disabled={!ready || sent}
          onClick={() => {
            const sec = Math.round((nowMs() - startedAt.current) / 1000);
            setSent(true);
            report({ code: "breathing_bubble", level: 1, score: Math.floor(sec / 8), accuracy: null, reaction_ms: null, duration_s: sec });
          }}
        >
          {sent ? t.saved : ready ? t.done : t.wait}
        </button>
      )}
    </ReportContext.Consumer>
  );
}
