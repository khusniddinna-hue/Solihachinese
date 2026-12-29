"use client";
import HanziWriter from "hanzi-writer";
import { useEffect, useRef, useState } from "react";
import { haptic } from "@/lib/telegram";
import type { PracticeWord } from "@/lib/types";
import { Icon } from "./icons";
import { loadChar } from "./Strokes";
import { Header, Segmented, Sound, Tian } from "./ui";

/** Iyeroglifni barmoq (yoki sichqoncha) bilan chiziqma-chiziq yozish. */
export default function Writing({ words, onDone }: { words: PracticeWord[]; onDone(good: number, total: number): void }) {
  const [index, setIndex] = useState(0);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState<"guide" | "memory">("guide");
  const [mistakes, setMistakes] = useState(0);
  const [written, setWritten] = useState(0);
  const word = words[index];
  const chars = [...word.hanzi].filter((c) => /\p{Script=Han}/u.test(c));
  const complete = at === chars.length;

  const charDone = () => {
    haptic.success();
    if (at + 1 === chars.length) setWritten((n) => n + 1);
    setAt(at + 1);
  };
  const next = () => {
    if (index + 1 === words.length) return onDone(written, words.length);
    setIndex(index + 1); setAt(0); setMistakes(0);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <Header title={`${index + 1} / ${words.length}`} />
      <div className="meter"><i style={{ width: `${((index + at / chars.length) / words.length) * 100}%` }} /></div>
      <div className="row"><div className="grow"><h2>{word.translation}</h2><span className="pinyin">{word.pinyin}</span></div><Sound word={word} size={26} /></div>
      <Segmented value={mode} options={[["guide", "Namuna ustidan"], ["memory", "Yoddan"]]} onChange={setMode} />
      {complete
        ? <div className="result" style={{ flex: "none", minHeight: 300 }}>
            <div className="squares">{chars.map((c, i) => <Tian key={i} grid size={Math.min(120, Math.floor(300 / chars.length) - 8)}>{c}</Tian>)}</div>
            <h2 style={{ color: "var(--jade)" }}>{mistakes ? `Yozdingiz! Xato chiziqlar: ${mistakes} ta` : "Xatosiz yozdingiz!"}</h2>
          </div>
        : <>
            <Pad key={`${word.id}-${at}`} char={chars[at]} guide={mode === "guide"} onMistake={() => { haptic.error(); setMistakes((n) => n + 1); }} onDone={charDone} />
            {chars.length > 1 && <div className="squares">{chars.map((c, i) => <span key={i} className={`tian grid${i === at ? " on" : ""}`} style={{ "--s": "48px" } as React.CSSProperties}><span>{i < at || mode === "guide" ? c : ""}</span></span>)}</div>}
          </>}
      <button className={`btn${complete ? "" : " plain"}`} onClick={next}>{index + 1 === words.length ? "Tugatish" : complete ? "Keyingi so‘z" : "O‘tkazib yuborish"}</button>
    </>
  );
}

function Pad({ char, guide, onMistake, onDone }: { char: string; guide: boolean; onMistake(): void; onDone(): void }) {
  const box = useRef<HTMLSpanElement>(null);
  const writer = useRef<HanziWriter | null>(null);
  const events = useRef({ onMistake, onDone });
  events.current = { onMistake, onDone };
  const alive = useRef(true);
  const [size] = useState(() => Math.min(320, window.innerWidth - 40));
  const [state, setState] = useState<"loading" | "ready" | "showing" | "failed">("loading");
  const [tries, setTries] = useState(0);
  const outline = useRef(guide);
  outline.current = guide;

  const quiz = () => writer.current?.quiz({
    showHintAfterMisses: 2, leniency: 1.2,
    onMistake: () => events.current.onMistake(),
    onComplete: () => setTimeout(() => alive.current && events.current.onDone(), 700),
  });

  useEffect(() => {
    alive.current = true;
    let current = true;
    setState("loading");
    loadChar(char).then((data) => {
      if (!current || !box.current) return;
      const css = getComputedStyle(document.documentElement);
      const color = (n: string) => css.getPropertyValue(n).trim();
      box.current.replaceChildren();
      writer.current = HanziWriter.create(box.current, char, {
        width: size, height: size, padding: size * 0.06, showCharacter: false, showOutline: outline.current,
        strokeColor: color("--ink"), outlineColor: color("--line"), drawingColor: color("--red"), highlightColor: color("--red"),
        drawingWidth: 18, strokeAnimationSpeed: 1.2, delayBetweenStrokes: 200,
        charDataLoader: (_c, done) => done(data),
      });
      quiz();
      setState("ready");
    }).catch(() => current && setState("failed"));
    return () => { current = false; alive.current = false; writer.current?.cancelQuiz(); writer.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [char, size, tries]);
  useEffect(() => { writer.current?.[guide ? "showOutline" : "hideOutline"](); }, [guide]);

  const show = async () => {
    const w = writer.current;
    if (!w) return;
    setState("showing");
    w.cancelQuiz();
    await w.hideCharacter({ duration: 0 });
    await w.animateCharacter();
    await new Promise((r) => setTimeout(r, 500));
    if (writer.current !== w) return;
    await w.hideCharacter({ duration: 200 });
    if (writer.current !== w) return;
    quiz();
    setState("ready");
  };

  return (
    <>
      <span className="tian grid pad" style={{ "--s": `${size}px` } as React.CSSProperties}><span ref={box} /></span>
      {state === "failed"
        ? <button className="btn soft" onClick={() => setTries(tries + 1)}>Yuklab bo‘lmadi. Qayta urinish</button>
        : <button className="btn soft" disabled={state !== "ready"} onClick={show}><Icon name="eye" size={20} />Qanday yozilishini ko‘rsatish</button>}
    </>
  );
}
