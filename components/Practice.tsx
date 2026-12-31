"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { listenRound, shuffle, toneRound, type Choice } from "@/lib/drills";
import { usePractising } from "@/lib/listens";
import { speak, speakPinyin, hush } from "@/lib/speech";
import { haptic } from "@/lib/telegram";
import type { PracticeKind, PracticeWord, Reward } from "@/lib/types";
import { Icon } from "./icons";
import Speaking from "./Speaking";
import { Cheer, Empty, Header, Loading, Tian, useApp, useKeys } from "./ui";
import Writing from "./Writing";

const KINDS: Record<PracticeKind, { glyph: string; label: string }> = {
  tone: { glyph: "声", label: "Ohanglar" },
  listen: { glyph: "听", label: "Tinglab topish" },
  speak: { glyph: "说", label: "Talaffuz" },
  write: { glyph: "写", label: "Qo‘lda yozish" },
};

/** Mashq tugmalari. `chips`: bosh sahifada yonga suriladigan bitta qator. */
export function PracticeTiles({ lesson, chips }: { lesson?: number; chips?: boolean }) {
  const { push } = useApp();
  return (
    <div className={chips ? "chips" : "tiles"}>
      {(Object.keys(KINDS) as PracticeKind[]).map((kind) => (
        <button key={kind} onClick={() => push({ name: "practice", kind, lesson })}><Tian size={46}>{KINDS[kind].glyph}</Tian>{KINDS[kind].label}</button>
      ))}
    </div>
  );
}

type Round = { words: PracticeWord[]; choices: Choice[] };

function buildRound(kind: PracticeKind, words: PracticeWord[], pool: PracticeWord[], lesson?: number, only?: number): Round {
  if (kind === "tone") return { words: [], choices: toneRound(words) };
  if (kind === "listen") return { words: [], choices: listenRound(words, pool) };
  const list = words.filter((w) => /\p{Script=Han}/u.test(w.hanzi) && (!only || w.id === only));
  return { words: lesson ? list : shuffle(list).slice(0, 8), choices: [] };
}

export default function Practice({ kind, lesson, word }: { kind: PracticeKind; lesson?: number; word?: number }) {
  usePractising();
  const { pop, refresh, toast } = useApp();
  const [attempt, setAttempt] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ good: number; total: number } | null>(null);
  const [xp, setXp] = useState(0);
  const title = KINDS[kind].label;

  useEffect(() => {
    let alive = true;
    setError(""); setRound(null); setResult(null); setXp(0);
    api<{ words: PracticeWord[]; pool: PracticeWord[] }>(`practice${lesson ? `?lesson=${lesson}` : ""}`)
      .then((d) => alive && setRound(buildRound(kind, d.words, d.pool, lesson, word)))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; hush(); };
  }, [kind, lesson, word, attempt]);

  if (!round) return <><Header title={title} /><Loading error={error} retry={() => setAttempt(attempt + 1)} /></>;
  if (!round.words.length && !round.choices.length) return <><Header title={title} /><Empty glyph={KINDS[kind].glyph} title="So‘zlar yetarli emas" text="Darslarga so‘z qo‘shilgach, bu mashq ochiladi." /></>;

  const finish = (good: number, total: number) => {
    hush();
    window.scrollTo(0, 0);
    if (word) return pop(); // bitta so‘z mashqi: so‘zlar ro‘yxatiga qaytadi
    setResult({ good, total });
    if (good * 2 < total) return;
    haptic.success();
    api<Reward>("practice", { body: { kind } }).then((r) => { setXp(r.xp); return refresh(); }).catch((e) => toast(e.message));
  };

  if (result) {
    const passed = result.good * 2 >= result.total;
    const text = kind === "tone" || kind === "listen" ? `${result.total} tadan ${result.good} tasi to‘g‘ri`
      : kind === "speak" ? `${result.total} ta so‘zdan ${result.good} tasini aytdingiz` : `${result.total} ta so‘zdan ${result.good} tasini yozdingiz`;
    return (
      <><Header title={title} />
        <div className="result">
          <Cheer passed={passed} />
          <h1>{passed ? "Barakalla!" : "Yana bir urinib ko‘ring"}</h1>
          <p className="muted num">{text}{xp > 0 && `, +${xp} ball`}</p>
        </div>
        <button className="btn" onClick={() => setAttempt(attempt + 1)}>Yana mashq qilish</button>
        <button className="btn plain" onClick={pop}>Tayyor</button>
      </>
    );
  }
  if (kind === "speak") return <Speaking words={round.words} onDone={finish} />;
  if (kind === "write") return <Writing words={round.words} onDone={finish} />;
  return <Choices list={round.choices} onDone={finish} />;
}

const SHAPES = ["M4 7H36", "M4 23C16 21 27 14 36 4", "M4 11C10 26 19 27 24 21S32 12 36 9", "M4 4C15 8 27 16 36 25"];
const ToneShape = ({ tone }: { tone: number }) => (
  <svg width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d={SHAPES[tone]} /></svg>
);

function Choices({ list, onDone }: { list: Choice[]; onDone(good: number, total: number): void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const onKey = useRef<((key: string) => boolean) | null>(null);
  useKeys(onKey);
  const q = list[index];
  const done = picked !== null;
  const play = () => { if (q.word) speak(q.word); else speakPinyin(q.pinyin); };
  // iPhone birinchi ovozni faqat bosilganda chiqaradi: shuning uchun katta tugma ham bor.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(play, [index]);

  const choose = (i: number) => {
    if (done) { // javobdan keyin ohanglarni bosib solishtirish mumkin
      if (i === q.answer) play(); else speakPinyin(q.options[i]);
      return;
    }
    (i === q.answer ? haptic.success : haptic.error)();
    if (i === q.answer) setGood(good + 1);
    setPicked(i);
  };
  const next = () => {
    if (index + 1 === list.length) return onDone(good, list.length);
    window.scrollTo(0, 0);
    setPicked(null);
    setIndex(index + 1);
  };
  const audible = q.kind === "syllable" || q.kind === "pinyin";
  onKey.current = (key) => {
    if (key === " ") play();
    else if (key === "Enter" && done) next();
    else if (Number(key) - 1 in q.options && (!done || audible)) choose(Number(key) - 1);
    else return false;
    return true;
  };

  return (
    <>
      <Header title={`${index + 1} / ${list.length}`} />
      <div className="meter"><i style={{ width: `${((index + (done ? 1 : 0)) / list.length) * 100}%` }} /></div>
      <h1 style={{ marginTop: 12, textAlign: "center" }}>{q.title}</h1>
      <button className="listen" aria-label="Eshitish" onClick={play}><Icon name="sound" size={52} /></button>
      <div key={index} className={q.kind === "syllable" ? "tones" : "col"} style={{ gap: 10 }}>
        {q.options.map((o, i) => (
          <button key={i} disabled={done && !audible} onClick={() => choose(i)}
            className={`option${done && i === q.answer ? " right" : done && i === picked ? " wrong" : ""}${done && audible ? " heard" : ""}`}>
            <kbd className="desk">{i + 1}</kbd>
            <span className={`grow${q.kind === "hanzi" ? " zh" : ""}`} style={q.kind === "hanzi" ? { fontSize: 26 } : undefined}>{o}</span>
            {q.kind === "syllable" ? <ToneShape tone={i} /> : done && audible && <Icon name="sound" size={20} />}
          </button>
        ))}
      </div>
      {done && <div className="foot col">
        <p><b style={{ color: picked === q.answer ? "var(--jade)" : "var(--red-ink)" }}>{picked === q.answer ? "To‘g‘ri!" : "Noto‘g‘ri."}</b> {q.note}
          {audible && <span className="muted small" style={{ display: "block" }}>Variantlarni bosib, ohanglarni solishtiring.</span>}</p>
        <button className="btn" onClick={next}>{index + 1 === list.length ? "Natijani ko‘rish" : "Keyingisi"}</button>
      </div>}
    </>
  );
}
