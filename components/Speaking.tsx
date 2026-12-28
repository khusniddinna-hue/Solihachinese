"use client";
import { useEffect, useRef, useState } from "react";
import { contour, type Contour } from "@/lib/pitch";
import { decodeAudio, playBuffer, referenceSamples, speak, hush } from "@/lib/speech";
import type { PracticeWord } from "@/lib/types";
import { Icon } from "./icons";
import Recorder from "./Recorder";
import { Header, Squares, useApp } from "./ui";

/** Talaffuz: so‘zni eshitish, aytish va namuna bilan solishtirish. Yozuv telefondan chiqmaydi. */
export default function Speaking({ words, onDone }: { words: PracticeWord[]; onDone(good: number, total: number): void }) {
  const { toast } = useApp();
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState<{ buffer: AudioBuffer; line: Contour } | null>(null);
  const [sample, setSample] = useState<Contour | null>(null);
  const spoken = useRef(new Set<number>());
  const word = words[index];
  const shown = useRef(word.id);
  shown.current = word.id;

  useEffect(() => {
    let alive = true;
    referenceSamples(word).then((s) => alive && setSample(s && contour(s))).catch(() => {});
    return () => { alive = false; };
  }, [word]);

  const recorded = async (file: File) => {
    const id = word.id;
    let buffer: AudioBuffer;
    try { buffer = await decodeAudio(await file.arrayBuffer()); } catch { return toast("Yozuvni o‘qib bo‘lmadi. Qayta yozib ko‘ring."); }
    if (shown.current !== id) return;
    const line = contour({ data: buffer.getChannelData(0), rate: buffer.sampleRate });
    if (!line) { setMine(null); return toast("Ovozingiz eshitilmadi. Mikrofonga yaqinroq gapiring."); }
    spoken.current.add(index);
    setMine({ buffer, line });
  };
  const next = () => {
    hush();
    if (index + 1 === words.length) return onDone(spoken.current.size, words.length);
    setMine(null); setSample(null);
    setIndex(index + 1);
    window.scrollTo(0, 0);
  };
  const compare = async () => { if (mine && await speak(word)) await playBuffer(mine.buffer); };

  return (
    <>
      <Header title={`${index + 1} / ${words.length}`} />
      <div className="meter"><i style={{ width: `${((index + (mine ? 1 : 0)) / words.length) * 100}%` }} /></div>
      <section className="card col" style={{ alignItems: "center", textAlign: "center" }}>
        <Squares text={word.hanzi} max={104} />
        <span className="pinyin">{word.pinyin}</span>
        <h2>{word.translation}</h2>
        <div className="wrap" style={{ justifyContent: "center" }}>
          <button className="btn soft s" onClick={() => speak(word)}><Icon name="sound" size={20} />{word.audio ? "Ustoz ovozi" : "Namuna"}</button>
          <div onClickCapture={hush}><Recorder key={word.id} limit={8} label={mine ? "Qayta aytish" : "Aytish"} onDone={recorded} /></div>
        </div>
      </section>
      {mine ? <section className="card col">
        <h2>Ohangingiz</h2>
        <Lines sample={sample} mine={mine.line} />
        <div className="wrap small muted"><span className="key ref"><i />namuna</span><span className="key mine"><i />siz</span></div>
        <p className="muted small">Chiziqlar shakli o‘xshasa, ohang to‘g‘ri chiqqan. Balandligi farq qilishi mumkin, har kimning ovozi har xil. Chiziq taxminiy, shuning uchun qulog‘ingiz bilan ham solishtiring.</p>
        <div className="row"><button className="btn soft" onClick={() => playBuffer(mine.buffer)}><Icon name="play" size={20} />O‘zim</button>
          <button className="btn soft" onClick={compare}><Icon name="sound" size={20} />Ketma-ket</button></div>
      </section> : <p className="muted small" style={{ textAlign: "center" }}>Avval namunani eshiting, keyin "Aytish"ni bosib so‘zni ayting va "To‘xtatish"ni bosing. Yozuv hech kimga yuborilmaydi.</p>}
      <button className={`btn${mine ? "" : " plain"}`} onClick={next}>{index + 1 === words.length ? "Tugatish" : mine ? "Keyingi so‘z" : "O‘tkazib yuborish"}</button>
    </>
  );
}

function Lines({ sample, mine }: { sample: Contour | null; mine: Contour }) {
  const range = Math.max(5, ...[...(sample ?? []), ...mine].map((p) => Math.abs(p.y ?? 0)));
  const path = (line: Contour) => line.map(({ x, y }, i) =>
    y === null ? "" : `${i && line[i - 1].y !== null ? "L" : "M"}${(10 + x * 300).toFixed(1)} ${(60 - (y / range) * 48).toFixed(1)}`).join("");
  return (
    <svg className="wave" viewBox="0 0 320 120" role="img" aria-label="Namuna va sizning ohangingiz chizig‘i">
      {sample && <path className="ref" d={path(sample)} />}
      <path className="mine" d={path(mine)} />
    </svg>
  );
}
