"use client";
import HanziWriter, { type CharacterJson } from "hanzi-writer";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { Squares } from "./ui";

const SHARDS = 512; // scripts/assets.mjs bilan bir xil
export const loadChar = async (char: string): Promise<CharacterJson> => {
  const res = await fetch(`/strokes/${char.codePointAt(0)! % SHARDS}.json`);
  const data = (await res.json())[char];
  if (!data) throw new Error("yo‘q");
  return data;
};

/** Iyeroglifning yozilish tartibini chizib ko‘rsatadi. */
export default function Strokes({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const writers = useRef<HanziWriter[]>([]);
  const run = useRef(0);
  const [ready, setReady] = useState(false);
  const chars = [...text].filter((c) => /\p{Script=Han}/u.test(c));
  const size = Math.min(120, Math.floor(300 / chars.length) - 8);

  const play = useCallback(async () => {
    const id = ++run.current;
    writers.current.forEach((w) => w.hideCharacter({ duration: 0 }));
    for (const w of writers.current) { if (id !== run.current) return; await w.animateCharacter(); }
  }, []);

  useEffect(() => {
    let alive = true;
    const css = getComputedStyle(document.documentElement);
    const color = (n: string) => css.getPropertyValue(n).trim();
    Promise.all(chars.map(loadChar)).then((data) => {
      if (!alive || !box.current) return;
      setReady(true);
      requestAnimationFrame(() => {
        if (!alive || !box.current) return;
        writers.current = [...box.current.querySelectorAll<HTMLElement>("[data-char]")].map((el, i) => {
          el.replaceChildren();
          return HanziWriter.create(el, chars[i], {
            width: size, height: size, padding: size * 0.08, showCharacter: false, strokeAnimationSpeed: 1.4, delayBetweenStrokes: 160,
            strokeColor: color("--ink"), outlineColor: color("--line"), radicalColor: color("--red"),
            charDataLoader: (_c, done) => done(data[i]),
          });
        });
        play();
      });
    }).catch(() => {});
    return () => { alive = false; run.current++; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <div className="col" ref={box} style={{ alignItems: "center" }}>
      {ready ? <div className="squares">{chars.map((c, i) => <span key={i} className="tian grid" style={{ "--s": `${size}px` } as React.CSSProperties}><span data-char={c} /></span>)}</div> : <Squares text={text} max={120} />}
      {ready && <button className="btn soft s" onClick={play}><Icon name="pen" size={18} />Yozilishini ko‘rish</button>}
    </div>
  );
}
