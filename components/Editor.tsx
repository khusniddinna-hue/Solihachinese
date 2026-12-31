"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { cleanVoice } from "@/lib/speech";
import { haptic, supports, tg } from "@/lib/telegram";
import type { Lesson, LessonFile, Question, Word } from "@/lib/types";
import { FilesEditor, useUpload } from "./Files";
import { Icon } from "./icons";
import { videoSource } from "./Lesson";
import Recorder from "./Recorder";
import { Header, Loading, Segmented, Sheet, Sound, useAction, useApp } from "./ui";

let nextId = -1; // yangi yozuvlar saqlanguncha manfiy id oladi
const newWord = (w: Partial<Word> = {}): Word => ({ id: nextId--, hanzi: "", pinyin: "", translation: "", example: "", example_pinyin: "", example_translation: "", audio: null, ...w });
const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

function parseWords(text: string) {
  return text.split("\n").map((line) => line.split(/\s*[|\t;]\s*|\s+[-–—]\s+/).map((s) => s.trim())).filter((p) => p[0] && p.length >= 2)
    .map((p) => (p.length === 2 ? newWord({ hanzi: p[0], translation: p[1] })
      : newWord({ hanzi: p[0], pinyin: p[1], translation: p[2], example: p[3] ?? "", example_pinyin: p[4] ?? "", example_translation: p[5] ?? "" })));
}

function quizFromWords(words: Word[]): Question[] {
  const pool = words.filter((w) => w.hanzi && w.translation);
  return pool.map((w, i) => {
    const key = i % 2 ? "hanzi" : "translation";
    const others = shuffle([...new Set(pool.map((o) => o[key]))].filter((v) => v !== w[key])).slice(0, 3);
    const options = shuffle([w[key], ...others]);
    return { id: nextId--, prompt: i % 2 ? `"${w.translation}" xitoycha qanday?` : `${w.hanzi}${w.pinyin && ` (${w.pinyin})`} nimani anglatadi?`, options, answer: options.indexOf(w[key]), explanation: `${w.hanzi}${w.pinyin && ` (${w.pinyin})`}: ${w.translation}.` };
  });
}

export default function Editor({ lesson }: { lesson: number }) {
  const { home, pop, refresh, toast, guard } = useApp();
  const { busy, run } = useAction();
  const [l, setL] = useState<Lesson | null>(null);
  const [error, setError] = useState("");
  const [part, setPart] = useState<"main" | "words" | "quiz">("main");
  const [dirty, setDirty] = useState(false);
  const [asking, setAsking] = useState<"leave" | "delete" | "announce" | null>(null);
  const [bulk, setBulk] = useState<string | null>(null);
  const [word, setWord] = useState<Word | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [removing, setRemoving] = useState<LessonFile | null>(null);
  const wasOpen = useRef<boolean | null>(null); // saqlangan holatda dars ochiqmidi
  const upload = useUpload(lesson, (files) => setL((x) => x && { ...x, files })); // bo‘lim almashsa ham yuklash davom etadi
  const load = () => { setError(""); return api<Lesson>(`lessons/${lesson}`).then((x) => { wasOpen.current ??= x.published; setL(x); }, (e) => setError(e.message)); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [lesson]);

  // Saqlanmagan o‘zgarish bilan chiqib ketishdan himoya (oynacha ochiq bo‘lsa, uni Sheet boshqaradi)
  const sheet = !!(asking || bulk !== null || word || question || removing);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  useEffect(() => {
    if (sheet) return;
    guard(async () => { if (dirtyRef.current) setAsking("leave"); return !dirtyRef.current; });
    return () => guard(null);
  }, [guard, sheet]);
  useEffect(() => {
    if (!dirty || !supports("6.2")) return;
    tg()!.enableClosingConfirmation();
    return () => tg()!.disableClosingConfirmation();
  }, [dirty]);

  if (!l) return <><Header title="Darsni tahrirlash" /><Loading error={error} retry={load} /></>;
  const set = (patch: Partial<Lesson>) => { setL({ ...l, ...patch }); setDirty(true); };
  const canAnnounce = l.published && !l.announced && !!home.units.find((u) => u.id === l.unit_id)?.published;
  const save = () => run(async () => {
    await api(`admin/lessons/${lesson}`, { method: "PUT", body: l });
    await Promise.all([load(), refresh()]);
    setDirty(false); haptic.success(); toast("Saqlandi");
    if (canAnnounce && !wasOpen.current) setAsking("announce");
    wasOpen.current = l.published;
  });
  const announce = () => run(async () => {
    const { count } = await api<{ count: number }>(`admin/lessons/${lesson}/announce`, { method: "POST" });
    setL((x) => x && { ...x, announced: true }); setAsking(null); haptic.success();
    toast(count ? `Xabar ${count} ta o‘quvchiga yuborilmoqda` : "Hozircha xabar oladigan o‘quvchi yo‘q");
  });
  const leave = () => { setDirty(false); dirtyRef.current = false; setAsking(null); setTimeout(pop); };
  const remove = () => run(async () => { await api(`admin/lessons/${lesson}`, { method: "DELETE" }); await refresh(); leave(); });
  const removeFile = () => run(async () => {
    const files = await api<LessonFile[]>(`admin/lessons/${lesson}/files/${removing!.id}`, { method: "DELETE" });
    setL((x) => x && { ...x, files }); setRemoving(null); toast("Fayl o‘chirildi");
  });
  const putWord = (w: Word) => { set({ words: l.words.some((x) => x.id === w.id) ? l.words.map((x) => (x.id === w.id ? w : x)) : [...l.words, w] }); setWord(null); };
  const putQuestion = (q: Question) => { set({ questions: l.questions.some((x) => x.id === q.id) ? l.questions.map((x) => (x.id === q.id ? q : x)) : [...l.questions, q] }); setQuestion(null); };
  const videoOk = !l.video_url || videoSource(l.video_url).kind !== "link";

  return (
    <>
      <Header title={l.title || "Nomsiz dars"} />
      <Segmented value={part} onChange={setPart} options={[["main", "Dars"], ["words", `So‘zlar (${l.words.length})`], ["quiz", `Test (${l.questions.length})`]]} />

      {part === "main" && <>
        <div className="card row"><span className="grow"><h3>O‘quvchilarga ko‘rinsin</h3><span className="muted small">{l.published ? "Dars hammaga ochiq" : "Qoralama, faqat o‘qituvchilar ko‘radi"}</span></span>
          <button className="switch" role="switch" aria-label="O‘quvchilarga ko‘rinsin" aria-checked={l.published} onClick={() => set({ published: !l.published })} /></div>
        {canAnnounce && !dirty && <div className="card row"><span className="grow"><h3>Yangi dars xabari</h3><span className="muted small">O‘quvchilarga hali yuborilmagan</span></span>
          <button className="btn soft s" onClick={() => setAsking("announce")}>Yuborish</button></div>}
        <div className="row" style={{ alignItems: "flex-start" }}>
          <label className="field grow">Dars nomi<input value={l.title} maxLength={120} onChange={(e) => set({ title: e.target.value })} /></label>
          <label className="field" style={{ width: 96 }}>Iyeroglif<input className="zh" value={l.hanzi} maxLength={2} onChange={(e) => set({ hanzi: e.target.value })} /></label>
        </div>
        <label className="field">Qisqa tavsif<input value={l.summary} maxLength={300} onChange={(e) => set({ summary: e.target.value })} /></label>
        <label className="field">Video havolasi<input type="url" inputMode="url" value={l.video_url} placeholder="https://youtu.be/..." onChange={(e) => set({ video_url: e.target.value.trim() })} />
          <small>{videoOk ? "YouTube’ga \"Unlisted\" (havola orqali) qilib yuklang va havolasini shu yerga qo‘ying." : "Bu havola ilova ichida ochilmaydi, tugma bo‘lib ko‘rinadi. YouTube havolasi qulayroq."}</small></label>
        <FilesEditor files={l.files} upload={upload} onRemove={setRemoving} />
        <label className="field">Dars matni<textarea rows={12} value={l.body} onChange={(e) => set({ body: e.target.value })} />
          <small>Sarlavha: ## Sarlavha. Ro‘yxat: - band. Qalin: **so‘z**. Misol: 你好 | nǐ hǎo | salom</small></label>
        <label className="field">Uyga vazifa<textarea value={l.homework} onChange={(e) => set({ homework: e.target.value })} /><small>Bo‘sh qoldirsangiz, darsda vazifa bo‘lmaydi.</small></label>
        <button className="btn soft" onClick={() => setAsking("delete")}><Icon name="trash" size={20} />Darsni o‘chirish</button>
      </>}

      {part === "words" && <>
        <div className="row"><button className="btn soft s grow" onClick={() => setWord(newWord())}><Icon name="plus" size={20} />So‘z qo‘shish</button>
          <button className="btn plain s grow" onClick={() => setBulk("")}>Ro‘yxat qo‘yish</button></div>
        {l.words.length > 0 && <div className="list">{l.words.map((w) => (
          <button className="item" key={w.id} onClick={() => setWord(w)}><span className="grow"><span className="zh" style={{ fontSize: 22 }}>{w.hanzi}</span> <span className="small" style={{ color: "var(--red-ink)" }}>{w.pinyin}</span><span className="muted small" style={{ display: "block" }}>{w.translation}</span></span>
            {w.audio && <span className="tag jade">Ovoz bor</span>}<Icon name="next" size={18} /></button>))}</div>}
      </>}

      {part === "quiz" && <>
        <div className="row"><button className="btn soft s grow" onClick={() => setQuestion({ id: nextId--, prompt: "", options: ["", "", "", ""], answer: 0, explanation: "" })}><Icon name="plus" size={20} />Savol qo‘shish</button>
          <button className="btn plain s grow" disabled={l.words.length < 4} onClick={() => { set({ questions: [...l.questions, ...quizFromWords(l.words)] }); toast(`${l.words.length} ta savol qo‘shildi`); }}>So‘zlardan yaratish</button></div>
        {l.words.length < 4 && <p className="muted small">So‘zlardan test yaratish uchun kamida 4 ta so‘z kerak.</p>}
        {l.questions.length > 0 && <div className="list">{l.questions.map((q, i) => (
          <button className="item" key={q.id} onClick={() => setQuestion(q)}><span className="muted num">{i + 1}</span><span className="grow"><h3>{q.prompt}</h3><span className="small" style={{ color: "var(--jade)" }}>{q.options[q.answer]}</span></span><Icon name="next" size={18} /></button>))}</div>}
      </>}

      <div className="foot"><button className="btn" disabled={busy || !dirty} onClick={save}>{busy ? "Saqlanmoqda" : dirty ? "Saqlash" : "Saqlangan"}</button></div>

      {asking === "announce" && <Sheet onClose={() => setAsking(null)}>
        <h2>O‘quvchilarga xabar yuborilsinmi?</h2>
        <p className="muted">Bot shu darsni ocha oladigan o‘quvchilarga "{l.title}" darsi ochilgani haqida yozadi. Xabar bir marta yuboriladi va uni qaytarib bo‘lmaydi.</p>
        <button className="btn" disabled={busy} onClick={announce}>Xabar yuborish</button>
        <button className="btn plain" onClick={() => setAsking(null)}>Hozir emas</button></Sheet>}

      {asking && asking !== "announce" && <Sheet onClose={() => setAsking(null)}>
        <h2>{asking === "leave" ? "O‘zgarishlar saqlanmadi" : "Dars butunlay o‘chirilsinmi?"}</h2>
        <p className="muted">{asking === "leave" ? "Chiqsangiz, kiritgan o‘zgarishlaringiz yo‘qoladi." : "Darsning so‘zlari, testlari, fayllari va o‘quvchilar topshirgan vazifalari ham o‘chadi. Buni qaytarib bo‘lmaydi."}</p>
        <button className="btn soft" disabled={busy} onClick={asking === "leave" ? leave : remove}>{asking === "leave" ? "Saqlamasdan chiqish" : "Ha, o‘chirish"}</button>
        <button className="btn plain" onClick={() => setAsking(null)}>{asking === "leave" ? "Tahrirlashda davom etish" : "Yo‘q, qolsin"}</button></Sheet>}

      {removing && <Sheet onClose={() => setRemoving(null)}>
        <h2>Fayl o‘chirilsinmi?</h2><p className="muted" style={{ overflowWrap: "anywhere" }}>"{removing.name}" darsdan butunlay o‘chadi. Buni qaytarib bo‘lmaydi.</p>
        <button className="btn soft" disabled={busy} onClick={removeFile}>Ha, o‘chirish</button>
        <button className="btn plain" onClick={() => setRemoving(null)}>Yo‘q, qolsin</button></Sheet>}

      {bulk !== null && <Sheet onClose={() => setBulk(null)}>
        <h2>So‘zlar ro‘yxati</h2><p className="muted small">Har bir so‘z alohida qatorda: iyeroglif | pinyin | tarjima. Excel’dan nusxalab qo‘ysangiz ham bo‘ladi.</p>
        <textarea autoFocus rows={8} aria-label="So‘zlar ro‘yxati" placeholder={"你好 | nǐ hǎo | salom\n谢谢 | xièxie | rahmat"} value={bulk} onChange={(e) => setBulk(e.target.value)} />
        <button className="btn" disabled={!parseWords(bulk).length} onClick={() => { set({ words: [...l.words, ...parseWords(bulk)] }); setBulk(null); }}>{parseWords(bulk).length} ta so‘zni qo‘shish</button></Sheet>}

      {word && <Sheet onClose={() => setWord(null)}><WordForm key={word.id} initial={word} onSave={putWord} exists={l.words.some((w) => w.id === word.id)}
        onAudio={(audio) => setL((x) => x && { ...x, words: x.words.map((w) => (w.id === word.id ? { ...w, audio } : w)) })}
        onRemove={() => { set({ words: l.words.filter((w) => w.id !== word.id) }); setWord(null); }} /></Sheet>}
      {question && <Sheet onClose={() => setQuestion(null)}><QuestionForm key={question.id} initial={question} onSave={putQuestion} exists={l.questions.some((q) => q.id === question.id)}
        onRemove={() => { set({ questions: l.questions.filter((q) => q.id !== question.id) }); setQuestion(null); }} /></Sheet>}
    </>
  );
}

function WordForm({ initial, exists, onSave, onRemove, onAudio }: { initial: Word; exists: boolean; onSave(w: Word): void; onRemove(): void; onAudio(url: string | null): void }) {
  const [w, setW] = useState(initial);
  const { toast } = useApp();
  const { busy, run } = useAction();
  const field = (key: keyof Word, label: string, zh = false) => (
    <label className="field">{label}<input className={zh ? "zh" : ""} value={w[key] as string} onChange={(e) => setW({ ...w, [key]: e.target.value })} /></label>
  );
  const upload = (file: File) => run(async () => {
    const form = new FormData();
    form.set("file", await cleanVoice(file));
    const { audio } = await api<{ audio: string }>(`admin/words/${w.id}/audio`, { body: form });
    setW((x) => ({ ...x, audio })); onAudio(audio); toast("Ovoz saqlandi");
  });
  const removeAudio = () => run(async () => { await api(`admin/words/${w.id}/audio`, { method: "DELETE" }); setW((x) => ({ ...x, audio: null })); onAudio(null); });
  return (
    <>
      <h2>{exists ? "So‘zni tahrirlash" : "Yangi so‘z"}</h2>
      <div className="row" style={{ alignItems: "flex-start" }}><div className="grow">{field("hanzi", "Iyeroglif", true)}</div><div className="grow">{field("pinyin", "Pinyin")}</div></div>
      {field("translation", "Tarjima")}{field("example", "Misol gap", true)}{field("example_pinyin", "Misol pinyini")}{field("example_translation", "Misol tarjimasi")}
      <div className="row"><span className="grow"><h3>Talaffuz</h3><span className="muted small">{w.id < 0 ? "Darsni saqlagach, o‘z ovozingizni yozishingiz mumkin." : w.audio ? "Sizning ovozingiz" : "Tayyor ovoz ishlatiladi"}</span></span>
        {w.pinyin && <Sound word={w} />}{w.audio && <button className="icon-btn" disabled={busy} aria-label="Ovozni o‘chirish" onClick={removeAudio}><Icon name="trash" size={20} /></button>}</div>
      {w.id > 0 && <Recorder label={w.audio ? "Qayta yozish" : "O‘z ovozimni yozish"} onDone={upload} disabled={busy} />}
      <button className="btn" disabled={!w.hanzi.trim() || !w.translation.trim()} onClick={() => onSave(w)}>Tayyor</button>
      {exists && <button className="btn soft" onClick={onRemove}>So‘zni olib tashlash</button>}
    </>
  );
}

function QuestionForm({ initial, exists, onSave, onRemove }: { initial: Question; exists: boolean; onSave(q: Question): void; onRemove(): void }) {
  const [q, setQ] = useState(initial);
  return (
    <>
      <h2>{exists ? "Savolni tahrirlash" : "Yangi savol"}</h2>
      <label className="field">Savol<input value={q.prompt} onChange={(e) => setQ({ ...q, prompt: e.target.value })} /></label>
      <div className="field">Variantlar<small>To‘g‘ri javobning yonidagi belgini bosing.</small></div>
      {q.options.map((o, i) => (
        <div className="row" key={i} style={{ gap: 6 }}>
          <button className="icon-btn" role="radio" aria-checked={q.answer === i} aria-label={`${i + 1}-variant to‘g‘ri`} onClick={() => setQ({ ...q, answer: i })}
            style={q.answer === i ? { background: "var(--jade-soft)", color: "var(--jade)" } : { background: "var(--sunken)", color: "var(--muted)" }}><Icon name="check" size={20} /></button>
          <input aria-label={`${i + 1}-variant`} value={o} onChange={(e) => setQ({ ...q, options: q.options.map((x, k) => (k === i ? e.target.value : x)) })} />
        </div>
      ))}
      <label className="field">Izoh<input value={q.explanation} onChange={(e) => setQ({ ...q, explanation: e.target.value })} /><small>Javobdan keyin ko‘rinadi.</small></label>
      <button className="btn" disabled={!q.prompt.trim() || q.options.some((o) => !o.trim())} onClick={() => onSave(q)}>Tayyor</button>
      {exists && <button className="btn soft" onClick={onRemove}>Savolni olib tashlash</button>}
    </>
  );
}
