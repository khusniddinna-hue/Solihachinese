"use client";
import { useEffect, useRef, useState } from "react";
import { api, useApi } from "@/lib/client";
import { haptic } from "@/lib/telegram";
import type { Ask } from "@/lib/types";
import { Playback, useAction, useApp } from "./ui";

/** Dars ostidagi savol-javob. `focus`: bot xabaridan yoki bosh sahifadagi eslatmadan kelgan bo‘lsa, shu yerga suriladi. */
export default function Asks({ lesson, focus }: { lesson: number; focus: boolean }) {
  const { home, toast, refresh } = useApp();
  const { busy, run } = useAction();
  const { data, reload } = useApi<Ask[]>(`lessons/${lesson}/asks`);
  const [text, setText] = useState("");
  const box = useRef<HTMLElement>(null);
  const ready = !!data, unseen = !!data?.some((a) => a.mine && a.answered_at && !a.seen);

  useEffect(() => { if (focus && ready) box.current?.scrollIntoView({ block: "start" }); }, [focus, ready]);
  // Javob ekranda ko‘ringandagina "ko‘rildi" deb belgilanadi: dars uzun, o‘quvchi pastga tushmagan bo‘lishi mumkin.
  useEffect(() => {
    if (!unseen || !box.current) return;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      api(`lessons/${lesson}/asks`, { method: "PUT" }).then(refresh).catch(() => {});
    });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [unseen, lesson, refresh]);

  if (!data) return null;
  const teacher = home.user.role === "admin";
  if (teacher && !data.length) return null;
  const mine = data.filter((a) => a.mine), others = data.filter((a) => !a.mine);
  const send = () => run(async () => {
    await api(`lessons/${lesson}/asks`, { body: { question: text } });
    haptic.success(); toast("Savolingiz o‘qituvchiga yuborildi"); setText("");
    await reload();
  });
  return (
    <section className="card col asks" ref={box}>
      <div><h2>{teacher ? "Savol va javoblar" : "O‘qituvchiga savol"}</h2>
        {!teacher && !mine.length && <p className="muted small">Darsda tushunmagan joyingizni so‘rang. Javob shu yerga keladi, bot ham xabar beradi.</p>}</div>
      {mine.map((a) => <One key={a.id} ask={a} />)}
      {!teacher && <>
        <textarea aria-label="Savolingiz" placeholder="Savolingizni yozing" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} />
        <button className="btn soft" disabled={busy || !text.trim()} onClick={send}>{busy ? "Yuborilmoqda" : "Savolni yuborish"}</button>
      </>}
      {others.length > 0 && !teacher && <h3>Boshqalar so‘ragan</h3>}
      {others.map((a) => <One key={a.id} ask={a} />)}
    </section>
  );
}

function One({ ask: a }: { ask: Ask }) {
  return (
    <div className="qa">
      <p className="q">{a.question}</p>
      {a.answered_at ? <div className="a"><b className="small">O‘qituvchi</b>{a.answer && <p>{a.answer}</p>}{a.voice && <Playback key={a.voice.split("?")[0]} src={a.voice} />}</div>
        : <span className="tag gold">Javob kutilmoqda</span>}
    </div>
  );
}
