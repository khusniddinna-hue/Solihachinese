"use client";
import { useEffect, useRef, useState } from "react";
import { api, useApi } from "@/lib/client";
import { cleanVoice, hush, speak } from "@/lib/speech";
import { haptic } from "@/lib/telegram";
import type { VoiceItem, VoiceLesson } from "@/lib/types";
import { Icon } from "./icons";
import Recorder from "./Recorder";
import { Empty, Header, Loading, Tian, useAction, useApp } from "./ui";

const KIND = { word: "So‘z", example: "Misol gap", phrase: "Darsdagi ibora" };
const count = (items: VoiceItem[]) => items.filter((i) => i.audio).length;

/** O‘qituvchi so‘z, misol va iboralarni ketma-ket o‘z ovozida yozadi. */
export default function Voice({ pick }: { pick?: number | "all" }) {
  const { push } = useApp();
  const { data, error, reload } = useApi<VoiceLesson[]>("admin/voices");
  if (!data) return <><Header title="Ovoz yozish" /><Loading error={error} retry={reload} /></>;
  if (pick) return <Session items={pick === "all" ? data.flatMap((l) => l.items).filter((i) => !i.audio) : data.find((l) => l.id === pick)?.items ?? []} />;

  const all = data.flatMap((l) => l.items);
  const done = count(all);
  return (
    <>
      <Header title="Ovoz yozish" />
      {!all.length ? <Empty glyph="声" title="Yozadigan so‘z yo‘q" text="Avval darslarga so‘z qo‘shing." /> : <>
        <section className="card col">
          <div className="row"><Tian size={64} sealed={done === all.length}>声</Tian><div className="grow"><h2 className="num">{all.length} tadan {done} tasi yozilgan</h2>
            <p className="muted small">Yozilmaganlari uchun tayyor ovoz ishlatiladi. Istalgan payt to‘xtab, keyin davom ettirsangiz bo‘ladi.</p></div></div>
          <div className="meter"><i style={{ width: `${(done / all.length) * 100}%` }} /></div>
          {done < all.length && <button className="btn" onClick={() => push({ name: "voice", lesson: "all" })}><Icon name="mic" size={20} />{done ? "Davom etish" : "Boshlash"}</button>}
        </section>
        <h2 style={{ padding: "8px 4px 0" }}>Darslar bo‘yicha</h2>
        <div className="list cards">{data.map((l) => (
          <button className="item" key={l.id} onClick={() => push({ name: "voice", lesson: l.id })}>
            <Tian sealed={count(l.items) === l.items.length}>{l.hanzi || "字"}</Tian>
            <span className="grow"><h3>{l.title}</h3><span className="muted small num">{count(l.items)}/{l.items.length} yozilgan</span></span><Icon name="next" size={18} />
          </button>))}</div>
      </>}
    </>
  );
}

function Session({ items: initial }: { items: VoiceItem[] }) {
  const { pop, toast } = useApp();
  const { busy, run } = useAction();
  const [items, setItems] = useState(initial); // orqa fondagi yangilanish tartibni buzmasin
  const [at, setAt] = useState(() => Math.max(0, initial.findIndex((i) => !i.audio)));
  const [draft, setDraft] = useState<{ file: File; url: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (draft) URL.revokeObjectURL(draft.url); }, [draft]);
  useEffect(() => () => { hush(); }, [at]);

  const item = items[at];
  if (!item) return (
    <><Header title="Ovoz yozish" />
      <div className="result"><span className="stamp"><Tian size={120} sealed>好</Tian></span><h1>{items.length ? "Oxiriga yetdingiz" : "Hammasi yozilgan"}</h1>
        {items.length > 0 && <p className="muted num">{items.length} tadan {count(items)} tasi sizning ovozingizda.</p>}</div>
      <button className="btn" onClick={pop}>Tayyor</button></>
  );

  const go = (n: number) => { setDraft(null); setAt(n); };
  const setAudio = (audio: string | null) => setItems((all) => all.map((x) => (x.key === item.key ? { ...x, audio } : x)));
  const path = item.word ? `admin/words/${item.word}/audio` : "admin/voices";
  const take = (raw: File) => run(async () => {
    const file = await cleanVoice(raw);
    const url = URL.createObjectURL(file);
    setDraft({ file, url });
    speak({ ...item, audio: url });
  });
  const save = () => run(async () => {
    const form = new FormData();
    form.set("file", draft!.file);
    form.set("hanzi", item.hanzi);
    form.set("pinyin", item.pinyin);
    const { audio } = await api<{ audio: string }>(path, { body: form });
    setAudio(audio); haptic.success(); go(at + 1);
  });
  const remove = () => run(async () => {
    await api(path, { method: "DELETE", body: { hanzi: item.hanzi, pinyin: item.pinyin } });
    setAudio(null); toast("Ovoz o‘chirildi");
  });

  return (
    <>
      <Header title={`${at + 1} / ${items.length}`}>
        <button className="icon-btn" aria-label="Oldingisi" disabled={busy || !at} onClick={() => go(at - 1)}><Icon name="back" /></button>
        <button className="icon-btn" aria-label="Keyingisi" disabled={busy} onClick={() => go(at + 1)}><Icon name="next" /></button>
      </Header>
      <div className="meter"><i style={{ width: `${(count(items) / items.length) * 100}%` }} /></div>
      <section className="card say">
        <span className={`tag${item.audio && !draft ? " jade" : ""}`}>{KIND[item.kind]}{item.audio && !draft ? ", yozilgan" : ""}</span>
        <p className="zh" style={{ fontSize: [...item.hanzi].length > 6 ? 38 : 60 }}>{item.hanzi}</p>
        <p className="pinyin">{item.pinyin}</p>
        <p className="muted">{item.translation}</p>
        <button className="btn plain s" onClick={() => speak(draft ? { ...item, audio: draft.url } : item)}><Icon name="sound" size={20} />{draft ? "Yozganimni eshitish" : item.audio ? "Ovozimni eshitish" : "Tayyor ovozni eshitish"}</button>
      </section>
      {draft && <button className="btn" disabled={busy} onClick={save}><Icon name="check" size={20} />{busy ? "Saqlanmoqda" : "Saqlash va keyingisi"}</button>}
      <Recorder key={item.key} big={!draft} label={draft || item.audio ? "Qayta yozish" : "Yozishni boshlash"} onDone={take} disabled={busy} />
      <div className="row">
        <button className="btn plain s grow" disabled={busy} onClick={() => input.current?.click()}>Fayl tanlash</button>
        {item.audio && !draft && <button className="btn plain s grow" disabled={busy} onClick={remove}><Icon name="trash" size={20} />O‘chirish</button>}
      </div>
      <input ref={input} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) take(f); }} />
    </>
  );
}
