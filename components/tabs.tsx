"use client";
import { useState } from "react";
import { api, useApi } from "@/lib/client";
import { supports, tg } from "@/lib/telegram";
import { savedTheme, saveTheme } from "@/lib/theme";
import type { LessonCard, SubmissionStatus } from "@/lib/types";
import { Certificates, Invite, Subscription } from "./Extras";
import { Corner, Cup, Lantern, Loop, Panda, PandaFace, Spark, Star, Trail } from "./art";
import { Icon } from "./icons";
import { PracticeTiles } from "./Practice";
import { Avatar, Count, dayText, Dot, Empty, FullscreenButton, homeworkTag, Loading, Night, Segmented, Stat, Tian, useAction, useApp } from "./ui";

const DAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export function HomeTab() {
  const { home, push, setTab } = useApp();
  const lessons = home.units.flatMap((u) => u.lessons);
  const open = lessons.filter((l) => l.published);
  const current = open.find((l) => !l.completed);
  const left = home.paid && home.user.role !== "admin" && home.user.paid_until ? (new Date(home.user.paid_until).getTime() - Date.now()) / 864e5 : Infinity;
  return (
    <>
      <header className="hello">
        <span className="phone"><Avatar user={home.user} size={56} /></span>
        <div className="grow"><h1 className="clip">Salom, {home.user.first_name}!</h1>
          <p className="muted num phone"><Icon name="flame" size={18} solid />{home.user.streak} kun ketma-ket</p></div>
        <span className="pill num desk"><Icon name="flame" size={20} solid />{home.user.streak} kun ketma-ket</span>
        <span className="pill num star" aria-label={`${home.user.xp} ball`}><Icon name="star" size={20} solid /><Count id="xp" value={home.user.xp} /></span>
        <FullscreenButton />
      </header>

      <div className="home-main">
        <section className="hero"><div className="hero-card">
          <Trail /><Lantern />
          <div className="hero-art" aria-hidden><Star x="-6%" y="20%" /><Spark x="8%" y="-6%" /><Spark x="84%" y="-4%" /><Panda /><span className="zh glyph">你</span><span className="zh glyph two">人</span></div>
          <div className="hero-text">
            <h2>{current ? current.title : open.length ? "Barcha darslar tugadi" : "Darslar tayyorlanmoqda"}</h2>
            <p>{current ? <><span className="phone">{lessonFacts(current)}</span><span className="desk">{current.summary || lessonFacts(current)}</span></>
              : open.length ? "Yangi dars chiqquncha so‘zlarni takrorlab turing." : "Tez orada birinchi dars shu yerda paydo bo‘ladi."}</p>
          </div>
          {current && <button className="go" onClick={() => push({ name: "lesson", id: current.id })}>{current.locked ? "Ochish" : current.viewed ? "Davom etish" : "Boshlash"}<i><Icon name="arrow" size={20} /></i></button>}
        </div></section>
        <PracticeTiles chips />
        {home.units.map((u) => (
          <section className="col" key={u.id}>
            <div className="unit-head"><h2 className="grow">{u.title}</h2>
              {u.group && <span className="tag gold">{u.group}</span>}
              <span className="muted num">{u.lessons.filter((l) => l.completed).length}/{u.lessons.length}</span></div>
            <div className="list cards">{u.lessons.map((l) => <LessonRow key={l.id} lesson={l} current={l === current} onClick={() => push({ name: "lesson", id: l.id })} />)}</div>
          </section>
        ))}
        {home.user.role === "admin" && <button className="btn soft phone" onClick={() => push({ name: "admin" })}><Icon name="settings" size={20} />Boshqaruv sahifasi</button>}
        {!home.units.length && <button className="btn soft" onClick={() => setTab("profile")}>Profilni ko‘rish</button>}
      </div>

      <div className="home-side">
        <div className="pair">
          <Stat icon="cards" label="Takrorlash" value={home.due} tone="gold" onClick={() => (home.due ? push({ name: "deck" }) : setTab("words"))} />
          <Stat icon="book" label="Darslar" value={`${open.filter((l) => l.completed).length}/${open.length}`} tone="jade" />
        </div>
        {home.answers.length > 0 && (
          <button className="card row" onClick={() => push({ name: "lesson", id: home.answers[0].lesson_id, tab: "ask" })}>
            <span className="tag jade"><Icon name="chat" size={20} /></span>
            <span className="grow"><h3>Savolingizga javob keldi</h3><span className="muted small">{home.answers[0].lesson}</span></span>
            <Icon name="next" size={20} />
          </button>
        )}
        {left <= 3 && (
          <button className="card row" onClick={() => push({ name: "pay" })}>
            <span className="tag gold"><Icon name="lock" size={20} /></span>
            <span className="grow"><h3>{left > 0 ? "Obunangiz tugayapti" : "Obunangiz tugadi"}</h3><span className="muted small">{dayText(home.user.paid_until!)}{left > 0 ? " gacha. Uzaytirib qo‘ying" : " da. Davom etish uchun uzaytiring"}</span></span>
            <Icon name="next" size={20} />
          </button>
        )}
        <div className="desk"><Week /></div>
        <button className="night cup desk" onClick={() => setTab("rank")}><Loop /><Cup /><span className="night-text"><b>Reyting</b><span>Shu hafta kim oldinda?</span></span><span className="ring"><Icon name="arrow" size={24} /></span></button>
      </div>
    </>
  );
}

const lessonFacts = (l: LessonCard) => [l.words && `${l.words} ta so‘z`, l.questions && `${l.questions} ta savol`].filter(Boolean).join(", ");

/** Shu haftadagi ballar ustunlari */
function Week() {
  const { home: { week, user } } = useApp();
  const today = (new Date(Date.now() + 5 * 3600e3).getUTCDay() + 6) % 7;
  const max = Math.max(...week, 1);
  return (
    <section className="week">
      <Corner /><span className="week-icon"><svg width="26" height="26" viewBox="0 0 26 26" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden><path d="M6 21v-8M13 21V5M20 21V10" /></svg></span>
      <h2>Shu hafta</h2>
      <div className="week-total num"><span><b>{week.reduce((a, b) => a + b, 0)}</b> ball</span><span><b>{user.streak}</b> kun ketma-ket</span></div>
      <div className="bars num">
        {DAYS.map((d, i) => (
          <div key={d} className={i === today ? "today" : ""}>
            {week[i] ? <i style={{ height: `${Math.max(32, (week[i] / max) * 100)}%` }}><b>{week[i]}</b></i> : <i className="none" />}{d}
          </div>
        ))}
      </div>
    </section>
  );
}

function LessonRow({ lesson: l, current, onClick }: { lesson: LessonCard; current: boolean; onClick(): void }) {
  return (
    <button className="item" onClick={onClick}>
      <Tian sealed={l.completed}>{l.hanzi || "字"}</Tian>
      <span className="grow">
        <h3>{l.title}</h3>
        <span className="muted small">
          {l.locked ? "Obuna bilan ochiladi" : !l.published ? "Qoralama, faqat sizga ko‘rinadi" : l.completed ? (l.quiz_best === null ? "Tugatildi" : `Tugatildi, test ${l.quiz_best}%`)
            : l.viewed && l.questions ? "Testni yechish qoldi" : lessonFacts(l)}
        </span>
      </span>
      <Dot icon={l.locked ? "lock" : l.completed ? "check" : "arrow"} tone={l.completed && !l.locked ? "jade" : current ? "red" : ""} />
    </button>
  );
}

export function WordsTab() {
  const { home, push } = useApp();
  const lessons = home.units.flatMap((u) => u.lessons).filter((l) => l.words > 0 && l.published);
  return (
    <>
      <h1>So‘zlar</h1>
      {home.due > 0
        ? <Night title={`${home.due} ta so‘z kutmoqda`} text="Bilgan so‘zlaringiz kamroq, qiynalganlaringiz ko‘proq so‘raladi." onClick={() => push({ name: "deck" })} />
        : <section className="card row"><PandaFace size={76} /><div className="grow"><h2>Bugungi takrorlash tugadi</h2>
          <p className="muted small">Yangi dars o‘tsangiz, uning so‘zlari shu yerga qo‘shiladi.</p></div></section>}
      {home.mistakes > 0 && (
        <button className="card row" onClick={() => push({ name: "mistakes" })}>
          <span className="tag red"><Icon name="retry" size={20} /></span>
          <span className="grow"><h3>Xatolarim</h3><span className="muted small num">Testlarda adashgan {home.mistakes} ta savolingizni qayta yeching</span></span>
          <Icon name="next" size={20} />
        </button>
      )}
      <h2 className="part">Mashqlar</h2>
      <PracticeTiles />
      <h2 className="part">Darslar bo‘yicha</h2>
      <div className="list cards">
        {lessons.map((l) => (
          <button key={l.id} className="item" onClick={() => push({ name: "deck", lesson: l.id })}>
            <Tian>{l.hanzi || "字"}</Tian>
            <span className="grow"><h3>{l.title}</h3><span className="muted small">{l.words} ta so‘z</span></span>
            <Dot icon={l.locked ? "lock" : "arrow"} />
          </button>
        ))}
      </div>
    </>
  );
}

type HomeworkRow = { lesson_id: number; title: string; hanzi: string; homework: string; viewed: boolean; status: SubmissionStatus | null; score: number | null; feedback: string };

export function HomeworkTab() {
  const { push } = useApp();
  const { data, error, reload } = useApi<HomeworkRow[]>("homework");
  if (!data) return <><h1>Vazifalar</h1><Loading error={error} retry={reload} /></>;
  const order = { revise: 0, none: 1, pending: 2, accepted: 3 };
  const rows = data.filter((r) => r.viewed || r.status).sort((a, b) => order[a.status ?? "none"] - order[b.status ?? "none"]);
  return (
    <>
      <h1>Vazifalar</h1>
      {!rows.length && <Empty glyph="写" title="Hozircha vazifa yo‘q" text="Birinchi darsni tugating, uning vazifasi shu yerda chiqadi." />}
      {rows.length > 0 && <div className="list cards">
        {rows.map((r) => (
          <button key={r.lesson_id} className="item" onClick={() => push({ name: "lesson", id: r.lesson_id, tab: "homework" })}>
            <Tian sealed={r.status === "accepted"}>{r.hanzi || "字"}</Tian>
            <span className="grow">
              <h3>{r.title}</h3>
              <span className="muted small clip" style={{ display: "block" }}>{r.status === "revise" ? r.feedback || "O‘qituvchi ovozli javob qoldirdi" : r.homework}</span>
              <span className="wrap" style={{ marginTop: 6 }}>
                {r.status ? homeworkTag[r.status] : <span className="tag">Topshirilmagan</span>}
                {r.score !== null && <span className="tag jade num">{r.score}/10</span>}
              </span>
            </span>
            <Dot icon={r.status === "accepted" ? "check" : "arrow"} tone={r.status === "accepted" ? "jade" : r.status === "revise" ? "red" : ""} />
          </button>
        ))}
      </div>}
    </>
  );
}

export type RankRow = { place: number; xp: number; first_name: string; last_name: string; photo_url: string | null; me: boolean };

export function RankTab() {
  const { home } = useApp();
  const [period, setPeriod] = useState<"week" | "all">("week");
  const [scope, setScope] = useState<"group" | "all">(home.group && home.user.role !== "admin" ? "group" : "all");
  const { data, error, reload } = useApi<RankRow[]>(`leaderboard?period=${period}${scope === "group" ? "&group" : ""}`);
  const name = (r: RankRow) => `${r.first_name} ${r.last_name}`.trim();
  const me = data?.find((r) => r.me);
  return (
    <>
      <div className="home-main">
        <section className="banner"><Trail /><Cup /><Star x="54%" y="16%" /><Spark x="50%" y="66%" size={18} /><Star x="92%" y="70%" size={18} />
          <h1>Reyting</h1><p>{me ? `Siz ${me.place}-o‘rindasiz` : "Dars, test va so‘zlar uchun ball beriladi"}</p></section>
        <Segmented value={period} options={[["week", "Shu hafta"], ["all", "Umumiy"]]} onChange={setPeriod} />
        {home.group && home.user.role !== "admin" && <Segmented value={scope} options={[["group", home.group], ["all", "Hamma o‘quvchilar"]]} onChange={setScope} />}
        {!data && <Loading error={error} retry={reload} />}
        {data && !data.length && <Empty glyph="一" title="Birinchi o‘rin bo‘sh" text={period === "week" ? "Bu hafta hali hech kim ball to‘plamadi. Dars, test va so‘zlar uchun ball beriladi." : "Hali hech kim ball to‘plamadi."} />}
        {!!data?.length && <div className="ranks num">
          {data.map((r, i) => (
            <div key={i} className={r.me ? "me" : ""}>
              <Avatar user={r} size={54} />
              <span className="grow"><h3 className="clip">{name(r)}{r.me && " (siz)"}</h3><span className="small">{r.xp} ball</span></span>
              <b className={r.place <= 3 ? `top p${r.place}` : ""}>{r.place}</b>
            </div>
          ))}
        </div>}
        {home.user.role === "admin" && <p className="muted small">O‘qituvchilar reytingda ko‘rinmaydi.</p>}
      </div>
      <div className="home-side"><Week /></div>
    </>
  );
}

export function ProfileTab() {
  const { home: { user, units, group }, push, refresh } = useApp();
  const { busy, run } = useAction();
  const [theme, setTheme] = useState(savedTheme);
  const toggle = () => run(async () => {
    const notify = !user.notify;
    // Bot orqali emas, havola orqali kirganlarga bot yoza olishi uchun Telegram ruxsati kerak
    if (notify && supports("6.9")) await new Promise<void>((done) => tg()!.requestWriteAccess(() => done()));
    await api("me", { method: "PATCH", body: { notify } });
    await refresh();
  });
  const lessons = units.flatMap((u) => u.lessons).filter((l) => l.published);
  const done = lessons.filter((l) => l.completed);
  return (
    <>
      <div className="row"><Avatar user={user} size={68} />
        <div className="grow"><h1 className="clip">{`${user.first_name} ${user.last_name}`.trim()}</h1>
          {group && user.role !== "admin" && <span className="tag gold">{group}</span>}
          <p className="muted">{user.role === "admin" ? "O‘qituvchi" : user.username ? `@${user.username}` : "O‘quvchi"}</p></div></div>
      <Subscription />
      <div className="stats">
        <Stat icon="star" label="Jami ball" value={user.xp} tone="gold" />
        <Stat icon="book" label="Darslar" value={`${done.length}/${lessons.length}`} tone="jade" />
        <Stat icon="flame" label="Ketma-ket" value={user.streak} tone="red" />
        <Stat icon="trophy" label="Rekord kun" value={user.best_streak} tone="gray" />
      </div>
      <div className="duo">
        <section className="card col">
          <h2>Muhrlar</h2>
          {done.length ? <div className="wrap">{done.map((l) => <Tian key={l.id} sealed size={48}>{l.hanzi || "字"}</Tian>)}</div>
            : <p className="muted small">Har bir tugatilgan dars uchun qizil muhr olasiz. Birinchisini bugun oling.</p>}
        </section>
        <section className="card col small">
          <h2>Ball qanday to‘planadi?</h2>
          {[["Darsni ko‘rish", "10"], ["Testdagi har bir to‘g‘ri javob", "2"], ["So‘zni takrorlash", "1"], ["Mashqni tugatish (har turi kuniga bir marta)", "5"], ["Vazifa topshirish", "5"], ["Vazifa bahosi (10 gacha)", "2 barobar"], ["Taklif qilgan do‘stingiz birinchi darsini tugatsa", "50"]].map(([a, b]) =>
            <div className="row" key={a}><span className="grow">{a}</span><b className="num">{b}</b></div>)}
        </section>
      </div>
      <section className="card row"><span className="grow"><h3>Bot xabarlari</h3>
        <span className="muted small">{user.role === "admin" ? "Yangi odam ruxsat so‘rasa, vazifa topshirilsa yoki savol berilsa, xabar keladi" : "Yangi dars va so‘z takrorlash eslatmasi"}</span></span>
        <button className="switch" role="switch" aria-label="Bot xabarlari" aria-checked={user.notify} disabled={busy} onClick={toggle} /></section>
      <section className="card col"><div><h3>Ko‘rinish</h3>
        <span className="muted small">{theme === "auto" ? "Telegram mavzusiga qarab o‘zi almashadi" : theme === "dark" ? "Ilova doim tungi rejimda ochiladi" : "Ilova doim yorug‘ rejimda ochiladi"}</span></div>
        <Segmented value={theme} options={[["light", "Yorug‘"], ["dark", "Tungi"], ["auto", "Avtomatik"]]} onChange={(v) => { setTheme(v); saveTheme(v); }} /></section>
      <div className="duo"><Certificates /><Invite /></div>
      {user.role === "admin" && <button className="btn phone" onClick={() => push({ name: "admin" })}><Icon name="settings" size={20} />Boshqaruv sahifasi</button>}
    </>
  );
}
