"use client";
import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/client";
import { haptic, tg } from "@/lib/telegram";
import type { Lesson, Reward, Word } from "@/lib/types";
import { parsePhrase, voiceKey } from "@/lib/voice";
import Asks from "./Asks";
import { FileList } from "./Files";
import Homework from "./Homework";
import { Panda, Spark, Star, Trail } from "./art";
import { Icon } from "./icons";
import { PracticeTiles } from "./Practice";
import Strokes from "./Strokes";
import { FullscreenButton, Header, Loading, Mascot, Night, Segmented, Sheet, Sound, useAction, useApp } from "./ui";

type Part = "lesson" | "words" | "quiz" | "homework";

export default function LessonScreen({ id, initial = "lesson", onPart }: { id: number; initial?: Part | "ask"; onPart(p: Part): void }) {
  const { push, pop, toast, refresh } = useApp();
  const { data: l, error, reload } = useApi<Lesson>(`lessons/${id}`);
  const [part, setPart] = useState<Part>(initial === "ask" ? "lesson" : initial);
  const [focus] = useState(initial === "ask"); // onPart `initial` ni o‘zgartiradi, savollar esa keyinroq yuklanadi
  useEffect(() => onPart(part));
  const { busy, run } = useAction();
  if (!l) return <><Header title="" /><Loading error={error} retry={reload} /></>;

  const parts = ([["lesson", "Dars"], ["words", "So‘zlar"], ["quiz", "Test"], ["homework", "Vazifa"]] as [Part, string][])
    .filter(([p]) => p === "lesson" || (p === "homework" ? l.homework : l[p === "words" ? "words" : "questions"].length));
  const following = parts[parts.findIndex(([p]) => p === part) + 1];

  const finish = () => run(async () => {
    if (!l.viewed) {
      const r = await api<Reward>(`lessons/${id}/view`, { method: "POST" });
      haptic.success();
      if (r.xp) toast(`+${r.xp} ball`);
      await Promise.all([reload(), refresh()]);
    }
    if (following) { setPart(following[0]); window.scrollTo(0, 0); }
  });

  return (
    <>
      <header className="lesson-top">
        <Trail /><Panda /><Star x="17%" y="112px" size={18} /><Spark x="41%" y="122px" /><Spark x="90%" y="34px" size={20} />
        <div className="row"><button className="icon-btn round" aria-label="Orqaga" onClick={pop}><Icon name="back" /></button><FullscreenButton />
          <span className="bubble zh" aria-hidden>{l.hanzi || "字"}</span></div>
        <h1>{l.title}</h1>
        {(l.words.length > 0 || l.questions.length > 0) && <div className="facts num">
          {l.words.length > 0 && <span><Icon name="cards" size={20} />{l.words.length} ta so‘z</span>}
          {l.questions.length > 0 && <span><Icon name="check" size={20} />{l.questions.length} ta savol</span>}</div>}
      </header>
      <div className="lesson-body">
      {parts.length > 1 && <Segmented value={part} options={parts} onChange={setPart} />}

      {part === "lesson" && <div className={`split${l.words.length ? "" : " solo"}`}>
        <div className="split-main">
          {l.video_url && <Video url={l.video_url} title={l.title} />}
          {l.body ? <article className="card"><Prose text={l.body} voices={l.voices} /></article> : !l.video_url && !l.files.length && <p className="card muted">Bu darsning matni hali qo‘shilmagan.</p>}
          <FileList files={l.files} />
          <button className="btn" disabled={busy} onClick={finish}>
            {!l.viewed ? (following ? `Tushundim, ${following[1].toLowerCase()}ga o‘tish` : "Darsni tugatdim") : following ? `${following[1]}ga o‘tish` : "Dars ko‘rilgan"}
          </button>
          <Asks lesson={id} focus={focus} />
        </div>
        {l.words.length > 0 && <aside className="split-side desk"><h2>Dars so‘zlari</h2><WordList lesson={id} words={l.words} onPractice={() => push({ name: "deck", lesson: id })} /></aside>}
      </div>}

      {part === "words" && <WordList lesson={id} words={l.words} onPractice={() => push({ name: "deck", lesson: id })} />}

      {part === "quiz" && <section className="card col" style={{ alignItems: "center", textAlign: "center", padding: "32px 20px", gap: 16 }}>
        <Mascot glyph={l.completed ? "好" : "考"} />
        <h2>{l.questions.length} ta savol</h2>
        <p className="muted">{l.quiz_best === null ? "Darsni yakunlash uchun kamida 70% to‘g‘ri javob kerak." : l.quiz_best >= 70 ? `Eng yaxshi natijangiz: ${l.quiz_best}%.` : `Eng yaxshi natijangiz ${l.quiz_best}%. Yakunlash uchun 70% kerak.`}</p>
        {!l.viewed && <p className="muted small">Avval "Dars" bo‘limini oxirigacha o‘qib chiqing, shunda dars to‘liq yakunlanadi.</p>}
        <button className="btn" onClick={() => push({ name: "quiz", lesson: id })}>{l.quiz_best === null ? "Testni boshlash" : "Qayta yechish"}</button>
      </section>}

      {part === "homework" && <Homework lesson={l} onSent={() => { reload(); refresh(); }} />}
      </div>
    </>
  );
}

export function WordList({ lesson, words, onPractice }: { lesson: number; words: Word[]; onPractice(): void }) {
  const { push } = useApp();
  const [open, setOpen] = useState<Word | null>(null);
  return (
    <>
      <Night title="So‘zlarni yodlash" text="Kartochkalar bilan mashq qiling" onClick={onPractice} />
      <PracticeTiles lesson={lesson} />
      <div className="list words">
        {words.map((w) => (
          <div className="item" key={w.id}>
            <button className="grow row" onClick={() => setOpen(w)}>
              <span className="zh word">{w.hanzi}</span>
              <span className="grow"><h3>{w.pinyin}</h3><span className="muted small">{w.translation}</span></span>
            </button>
            <Sound word={w} />
          </div>
        ))}
      </div>
      {open && <Sheet onClose={() => setOpen(null)}><WordDetail word={open} />
        <div className="row">
          <button className="btn soft" onClick={() => push({ name: "practice", kind: "write", lesson, word: open.id })}><Icon name="pen" size={20} />Yozish</button>
          <button className="btn soft" onClick={() => push({ name: "practice", kind: "speak", lesson, word: open.id })}><Icon name="mic" size={20} />Aytish</button>
        </div>
        <button className="btn plain" onClick={() => setOpen(null)}>Yopish</button></Sheet>}
    </>
  );
}

function WordDetail({ word: w }: { word: Word }) {
  return (
    <div className="col" style={{ alignItems: "center", textAlign: "center" }}>
      <Strokes text={w.hanzi} />
      <div className="row"><span className="pinyin">{w.pinyin}</span><Sound word={w} /></div>
      <h2>{w.translation}</h2>
      {w.example && <div className="card row" style={{ width: "100%", textAlign: "left", paddingRight: 6 }}><Phrase zh={w.example} pinyin={w.example_pinyin} uz={w.example_translation} audio={w.example_audio} /></div>}
    </div>
  );
}

export function Phrase({ zh, pinyin, uz, audio }: { zh: string; pinyin: string; uz: string; audio?: string | null }) {
  return <><span className="grow"><span className="zh" style={{ fontSize: 21, lineHeight: 1.35 }}>{zh}</span>
    <span className="small" style={{ display: "block", color: "var(--red-ink)" }}>{pinyin}</span><span className="muted small">{uz}</span></span>
    {(pinyin || audio) && <Sound word={{ hanzi: zh, pinyin, audio }} />}</>;
}

/** Dars matni: "## sarlavha", "- ro‘yxat", "汉字 | pinyin | tarjima", **qalin**. */
export function Prose({ text, voices = {} }: { text: string; voices?: Record<string, string> }) {
  const bold = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));
  const out: React.ReactNode[] = [];
  let items: string[] = [];
  const flush = () => { if (items.length) out.push(<ul key={out.length}>{items.map((s, i) => <li key={i}>{bold(s)}</li>)}</ul>); items = []; };
  for (const line of text.split("\n").map((s) => s.trim())) {
    if (line.startsWith("- ")) { items.push(line.slice(2)); continue; }
    flush();
    if (!line) continue;
    const phrase = parsePhrase(line);
    if (line.startsWith("## ")) out.push(<h2 key={out.length}>{line.slice(3)}</h2>);
    else if (phrase) out.push(<div className="row phrase" key={out.length}><Phrase zh={phrase.hanzi} pinyin={phrase.pinyin} uz={phrase.translation} audio={voices[voiceKey(phrase.hanzi, phrase.pinyin)]} /></div>);
    else out.push(<p key={out.length}>{bold(line)}</p>);
  }
  flush();
  return <div className="prose">{out}</div>;
}

export function videoSource(url: string): { kind: "frame" | "file" | "link"; src: string } {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  if (yt) return { kind: "frame", src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&playsinline=1` };
  const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return { kind: "frame", src: `https://drive.google.com/file/d/${drive[1]}/preview` };
  return { kind: /\.(mp4|webm|mov)(\?|$)/i.test(url) ? "file" : "link", src: url };
}

function Video({ url, title }: { url: string; title: string }) {
  const v = videoSource(url);
  if (v.kind === "frame") return <iframe className="video" src={v.src} title={title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
  if (v.kind === "file") return <video className="video" src={v.src} controls playsInline preload="metadata" />;
  return <button className="btn soft" onClick={() => tg()?.openLink(v.src)}><Icon name="play" size={20} />Video darsni ochish</button>;
}
