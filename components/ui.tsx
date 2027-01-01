"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { oggToWav, speak } from "@/lib/speech";
import { bigScreen, haptic, supports, tg } from "@/lib/telegram";
import type { Home, PracticeKind } from "@/lib/types";
import { Corner, Loop, Panda, PandaFace, Spark, Star } from "./art";
import { Icon, type IconName } from "./icons";

export type Route =
  | { name: "lesson"; id: number; tab?: "lesson" | "words" | "quiz" | "homework" | "ask" }
  | { name: "deck"; lesson?: number } | { name: "quiz"; lesson: number }
  | { name: "practice"; kind: PracticeKind; lesson?: number; word?: number }
  | { name: "admin"; tab?: "homework" | "lessons" | "students" | "groups" | "pay" | "bot" | "asks"; ask?: number } | { name: "mistakes" } | { name: "hard" } | { name: "edit"; lesson: number }
  | { name: "pay" } | { name: "group"; id: number } | { name: "student"; id: string }
  | { name: "voice"; lesson?: number | "all" };
export type Tab = "home" | "words" | "homework" | "rank" | "profile";

type AppState = {
  home: Home; refresh(): Promise<void>; push(r: Route): void; pop(): void; setTab(t: Tab): void;
  toast(text: string): void; guard(fn: (() => Promise<boolean>) | null): void;
};
export const AppContext = createContext<AppState>(null!);
export const useApp = () => useContext(AppContext);

/** Tugma bosilganda so‘rov yuboradi; xato bo‘lsa ko‘rsatadi, takroriy bosishni to‘sadi. */
export function useAction() {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try { await fn(); } catch (e) { haptic.error(); toast((e as Error).message); } finally { setBusy(false); }
  };
  return { busy, run };
}

/** Iyeroglif doirasi. `grid`: husnixat katagi (yozish mashqlari va kartochkalarda), `sealed`: tugagan darsning qizil muhri. */
export function Tian({ children, size = 58, sealed, grid }: { children: React.ReactNode; size?: number; sealed?: boolean; grid?: boolean }) {
  return <span className={`tian${sealed ? " sealed" : ""}${grid ? " grid" : ""}`} style={{ "--s": `${size}px` } as React.CSSProperties}><span>{children}</span></span>;
}

export function Squares({ text, max = 104 }: { text: string; max?: number }) {
  const chars = [...text];
  const size = Math.min(max, Math.floor(290 / Math.min(chars.length, 4)) - 6);
  return <div className="squares">{chars.map((c, i) => <Tian key={i} size={size} grid>{c}</Tian>)}</div>;
}

export function Sound({ word, size = 22 }: { word: { hanzi: string; pinyin: string; audio?: string | null }; size?: number }) {
  return (
    <button type="button" className="icon-btn" aria-label={`${word.pinyin} talaffuzini eshitish`} onClick={(e) => { e.stopPropagation(); speak(word); }}>
      <Icon name="sound" size={size} />
    </button>
  );
}

/** Kompyuter klaviaturasi. `on.current` true qaytarsa, tugmaning odatiy ishi bekor qilinadi. */
export function useKeys(on: React.RefObject<((key: string) => boolean) | null>) {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest?.("input, textarea, nav, header")) return;
      // Tab bilan tanlangan tugmada Probel va Enter o‘sha tugmani bosadi
      if ((e.key === " " || e.key === "Enter") && (e.target as HTMLElement).matches?.("button:focus-visible")) return;
      if (on.current?.(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [on]);
}

/** Kompyuter va planshetda ilova o‘zi to‘liq ekranda ochiladi (App.tsx), bu tugma kichik oynaga qaytaradi va aksincha. */
export function FullscreenButton() {
  const { toast } = useApp();
  const app = tg();
  const [full, setFull] = useState(!!app?.isFullscreen);
  const asked = useRef(false); // xabar faqat tugma bosilganda chiqadi, ilova o‘zi so‘raganda emas
  useEffect(() => {
    if (!app) return;
    const changed = () => { asked.current = false; setFull(!!app.isFullscreen); };
    const failed = (e?: { error?: string }) => { if (asked.current && e?.error !== "ALREADY_FULLSCREEN") toast("Bu Telegram to‘liq ekranni qo‘llamaydi."); asked.current = false; };
    app.onEvent("fullscreenChanged", changed);
    app.onEvent("fullscreenFailed", failed);
    return () => { app.offEvent("fullscreenChanged", changed); app.offEvent("fullscreenFailed", failed); };
  }, [app, toast]);
  if (!app || !bigScreen()) return null;
  const toggle = () => {
    if (!supports("8.0")) return toast("To‘liq ekran uchun Telegram’ni yangilang.");
    asked.current = !full;
    if (full) app.exitFullscreen(); else app.requestFullscreen();
  };
  const label = full ? "Kichik oynaga qaytish" : "To‘liq ekran";
  return <button className="icon-btn full-btn" aria-label={label} title={label} onClick={toggle}><Icon name={full ? "shrink" : "expand"} /></button>;
}

export function Header({ title, children }: { title: string; children?: React.ReactNode }) {
  const { pop } = useApp();
  return (
    <header className="head">
      <button className="icon-btn round" aria-label="Orqaga" onClick={pop}><Icon name="back" /></button>
      <h2 className="grow clip">{title}</h2>
      {children}
      <FullscreenButton />
    </header>
  );
}

/** Pandaning yuzi va iyeroglifli "gap" bulutchasi */
export function Mascot({ glyph }: { glyph: string }) {
  return <span className="mascot"><PandaFace size={120} /><span className="bubble zh">{glyph}</span></span>;
}

/** Mashq yoki test natijasi: o‘tsa muhr bosiladi, o‘tmasa 加油 (olg‘a) */
export function Cheer({ passed }: { passed: boolean }) {
  if (!passed) return <Mascot glyph="加油" />;
  return <span className="cheer"><Star x="2%" y="22%" size={26} /><Spark x="14%" y="58%" /><Spark x="84%" y="8%" size={20} /><Panda /><span className="stamp"><Tian size={92} sealed>好</Tian></span></span>;
}

const seen = new Map<string, number>();
/** Son oxirgi ko‘rsatilgan qiymatdan yangisigacha sanab chiqadi. `id`: shu sonning ilovadagi nomi. */
export function Count({ id, value }: { id: string; value: number }) {
  const [shown, setShown] = useState(() => seen.get(id) ?? 0);
  useEffect(() => {
    const from = seen.get(id) ?? 0;
    seen.set(id, value);
    if (from === value) return setShown(value);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, now - start) / 700);
      setShown(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [id, value]);
  return <span style={{ display: "inline-block", minWidth: `${String(value).length}ch` }}>{shown}</span>;
}

export type Tone = "gold" | "jade" | "red" | "gray";
/** Burchagi rangli kichik karta: belgi, nom va katta son */
export function Stat({ icon, label, value, tone, onClick }: { icon: IconName; label: string; value: React.ReactNode; tone: Tone; onClick?: () => void }) {
  const Box = onClick ? "button" : "div";
  return <Box className={`stat ${tone}`} onClick={onClick}><Corner /><Icon name={icon} size={26} /><span className="stat-label">{label}</span><b className={`num${String(value).length > 4 ? " long" : ""}`}>{typeof value === "number" ? <Count id={label} value={value} /> : value}</b></Box>;
}

/** Qatorning o‘ng tomonidagi doira tugmacha */
export const Dot = ({ icon = "arrow", tone = "" }: { icon?: IconName; tone?: "" | "red" | "jade" }) => <span className={`dot ${tone}`}><Icon name={icon} size={20} /></span>;

/** Qora karta: ustiga bosilsa mashq boshlanadi */
export function Night({ title, text, onClick }: { title: string; text: string; onClick(): void }) {
  return <button className="night" onClick={onClick}><Loop /><span className="night-text"><b>{title}</b><span>{text}</span></span><span className="ring"><Icon name="arrow" size={24} /></span></button>;
}

export function Avatar({ user, size = 44 }: { user: { first_name: string; photo_url: string | null }; size?: number }) {
  const [broken, setBroken] = useState(false);
  const style = { "--s": `${size}px` } as React.CSSProperties;
  return user.photo_url && !broken
    ? <img className="avatar" style={style} src={user.photo_url} alt="" onError={() => setBroken(true)} />
    : <span className="avatar" style={style}>{[...user.first_name][0] ?? "?"}</span>;
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [NoInfer<T>, string][]; onChange(v: NoInfer<T>): void }) {
  return (
    <div className="seg" role="tablist">
      {options.map(([v, label]) => (
        <button key={v} role="tab" aria-selected={v === value} onClick={() => { haptic.tap(); onChange(v); }}>{label}</button>
      ))}
    </div>
  );
}

export function Loading({ error, retry }: { error?: string; retry?: () => void }) {
  if (error) return (
    <div className="empty"><h2>Yuklab bo‘lmadi</h2><p>{error}</p>{retry && <button className="btn s" onClick={retry}>Qayta urinish</button>}</div>
  );
  return <><div className="skel" style={{ height: 120 }} /><div className="skel" style={{ height: 72 }} /><div className="skel" style={{ height: 220 }} /></>;
}

export function Empty({ glyph, title, text, children }: { glyph: string; title: string; text: string; children?: React.ReactNode }) {
  return <div className="empty"><Mascot glyph={glyph} /><h2>{title}</h2><p>{text}</p>{children}</div>;
}

export function Sheet({ onClose, children }: { onClose(): void; children: React.ReactNode }) {
  const { guard } = useApp();
  const close = useRef(onClose);
  close.current = onClose;
  // Telegram "orqaga" tugmasi avval oynachani yopadi
  useEffect(() => {
    guard(async () => { close.current(); return false; });
    return () => guard(null);
  }, [guard]);
  return <div className="sheet-bg" onClick={onClose}><div className="sheet" role="dialog" aria-modal onClick={(e) => e.stopPropagation()}>{children}</div></div>;
}

/** Yozilgan ovoz. Havola har yangilanishda yangi imzo bilan keladi: eshitib turganda uzilmasligi uchun birinchisi qoladi (`key` fayl manzili bo‘lsin). */
export function Playback({ src: first }: { src: string }) {
  const [src, setSrc] = useState(first);
  const [broken, setBroken] = useState(false);
  const made = useRef("");
  useEffect(() => () => { if (made.current) URL.revokeObjectURL(made.current); }, []);
  const failed = () => {
    if (made.current || !/\.ogg(\?|$)/.test(src)) return setBroken(true);
    oggToWav(src).then((url) => { made.current = url; setSrc(url); }, () => setBroken(true));
  };
  if (broken) return <p className="muted small">Ovoz ochilmadi. Ilovani yopib, qayta oching.</p>;
  return <audio controls preload="metadata" src={src} onError={failed} />;
}

export function Files({ files }: { files: { url: string; type: string }[] }) {
  const images = files.filter((f) => f.type.startsWith("image/"));
  return (
    <>
      {images.length > 0 && <div className="thumbs">{images.map((f) => <a key={f.url} href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt="Vazifa rasmi" /></a>)}</div>}
      {files.filter((f) => f.type.startsWith("audio/")).map((f) => <Playback key={f.url.split("?")[0]} src={f.url} />)}
    </>
  );
}

export const homeworkTag = {
  pending: <span className="tag gold">Tekshirilmoqda</span>,
  accepted: <span className="tag jade">Qabul qilindi</span>,
  revise: <span className="tag red">Tuzatish kerak</span>,
};

export const som = (n: number) => `${n.toLocaleString("ru-RU")} so‘m`;
export const dayText = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Tashkent" }).replaceAll("/", ".");
export const copy = (text: string) => navigator.clipboard.writeText(text).then(() => true, () => false);

export const dateText = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tashkent" }).replace("/", ".");
