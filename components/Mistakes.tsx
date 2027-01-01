"use client";
import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/client";
import { shuffle } from "@/lib/drills";
import { haptic } from "@/lib/telegram";
import type { HardQuestion, Mistake, Reward } from "@/lib/types";
import { QuestionCard } from "./Quiz";
import { Cheer, Empty, Header, Loading, useAction, useApp } from "./ui";

/** `order`: variantlar aralashtirilgan, o‘rni yodlab qolinmasin. Serverga asl raqami yuboriladi. */
type Item = Mistake & { order: number[] };
const mixed = (m: Mistake): Item => {
  const order = shuffle(m.options.map((_, i) => i));
  return { ...m, order, options: order.map((i) => m.options[i]), answer: order.indexOf(m.answer) };
};

/** "Xatolarim": testlarda adashilgan savollar. To‘g‘ri javob berilgani ro‘yxatdan chiqadi. */
export default function Mistakes() {
  const { pop, refresh, home, toast } = useApp();
  const { busy, run } = useAction();
  const [round, setRound] = useState(0);
  const [list, setList] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number>();
  const [fixed, setFixed] = useState(0);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    let alive = true;
    setError(""); setList(null); setIndex(0); setPicked(undefined); setFixed(0); setXp(0);
    api<Mistake[]>("mistakes").then((rows) => alive && setList(rows.map(mixed)), (e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [round]);

  if (!list) return <><Header title="Xatolarim" /><Loading error={error} retry={() => setRound(round + 1)} /></>;
  if (!list.length) return <><Header title="Xatolarim" /><Empty glyph="好" title="Tuzatilmagan xato yo‘q" text="Testda adashgan savollaringiz shu yerda yig‘iladi." /></>;

  const q = list[index];
  if (!q) {
    const all = fixed === list.length;
    return (
      <><Header title="Xatolarim" />
        <div className="result">
          <Cheer passed={all} />
          <h1>{all ? "Barakalla!" : "Yana ozgina qoldi"}</h1>
          <p className="muted num">{list.length} ta xatodan {fixed} tasini tuzatdingiz{xp > 0 && `, +${xp} ball`}</p>
        </div>
        {home.mistakes > 0 && <button className="btn" onClick={() => setRound(round + 1)}>Qolganlarini yechish</button>}
        <button className={`btn${home.mistakes > 0 ? " plain" : ""}`} onClick={pop}>Tayyor</button>
      </>
    );
  }
  // Javob saqlangach keyingisiga o‘tiladi: internet uzilsa, tuzatilgan xato yo‘qolib qolmasin.
  const pick = (i: number) => {
    const right = i === q.answer;
    (right ? haptic.success : haptic.error)();
    setPicked(i);
    if (right) setFixed(fixed + 1);
    run(async () => { const r = await api<Reward>("mistakes", { body: { question: q.id, pick: q.order[i] } }); setXp((x) => x + r.xp); });
  };
  const next = () => {
    if (busy) return toast("Javob saqlanmoqda");
    window.scrollTo(0, 0); setPicked(undefined); setIndex(index + 1);
    if (index + 1 === list.length) refresh();
  };
  return (
    <>
      <Header title={`${index + 1} / ${list.length}`} />
      <div className="meter"><i style={{ width: `${((index + (picked === undefined ? 0 : 1)) / list.length) * 100}%` }} /></div>
      <p className="muted small" style={{ marginTop: 8 }}>Dars: {q.lesson}</p>
      <QuestionCard key={q.id} question={q} picked={picked} onPick={pick} onNext={next} last={index + 1 === list.length} />
    </>
  );
}

/** O‘qituvchi uchun: qaysi savollarda ko‘p o‘quvchi adashgani. Birinchi urinish hisoblanadi. */
export function HardQuestions() {
  const { push } = useApp();
  const { data, error, reload } = useApi<HardQuestion[]>("admin/mistakes");
  if (!data) return <><Header title="Qiyin savollar" /><Loading error={error} retry={reload} /></>;
  return (
    <>
      <Header title="Qiyin savollar" />
      {!data.length ? <Empty glyph="问" title="Hozircha xato yo‘q" text="O‘quvchilar test yechgach, eng ko‘p adashilgan savollar shu yerda chiqadi." />
        : <p className="muted small">Har bir o‘quvchining birinchi javobi hisoblanadi. Eng ko‘p adashilganlari tepada.</p>}
      <div className="hard">{data.map((q) => (
        <section className="card col" key={q.id}>
          <div className="wrap" style={{ alignItems: "center" }}><span className="muted small" style={{ flex: "1 0 auto", maxWidth: "100%" }}>{q.lesson}</span><span className="tag red num">{q.total} tadan {q.wrong} tasi adashgan</span></div>
          <h3>{q.prompt}</h3>
          <div className="small">
            <p>To‘g‘ri javob: <b style={{ color: "var(--jade)" }}>{q.options[q.answer]}</b></p>
            {q.popular !== null && q.options[q.popular] && <p>Ko‘p tanlangan xato: <b style={{ color: "var(--red-ink)" }}>{q.options[q.popular]}</b></p>}
            <p className="muted num">Adashganlar: {q.names.slice(0, 5).join(", ")}{q.names.length > 5 && ` va yana ${q.names.length - 5} kishi`}</p>
          </div>
          <button className="btn soft s" onClick={() => push({ name: "edit", lesson: q.lesson_id })}>Darsni tahrirlash</button>
        </section>))}</div>
    </>
  );
}
