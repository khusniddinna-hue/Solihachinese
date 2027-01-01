"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { api, useApi } from "@/lib/client";
import { bigScreen, haptic, supports, tg } from "@/lib/telegram";
import { applyTheme } from "@/lib/theme";
import type { Home, Locked } from "@/lib/types";
import Admin from "./Admin";
import { GroupScreen } from "./AdminGroups";
import { PandaFace } from "./art";
import Deck from "./Deck";
import Editor from "./Editor";
import Gate, { Welcome } from "./Gate";
import { Icon, type IconName } from "./icons";
import LessonScreen from "./Lesson";
import Mistakes, { HardQuestions } from "./Mistakes";
import Pay from "./Pay";
import Practice from "./Practice";
import Quiz from "./Quiz";
import Splash from "./Splash";
import StudentScreen from "./Student";
import { HomeTab, HomeworkTab, ProfileTab, RankTab, WordsTab } from "./tabs";
import Voice from "./Voice";
import { AppContext, FullscreenButton, Loading, type Route, type Tab } from "./ui";

const TABS: [Tab, IconName, string][] = [
  ["home", "book", "Darslar"], ["words", "cards", "So‘zlar"], ["homework", "pen", "Vazifalar"], ["rank", "trophy", "Reyting"], ["profile", "user", "Profil"],
];

/** Bot xabaridagi tugma ilovani kerakli sahifada ochadi: /?go=lesson-12 */
function startRoute(): Route[] {
  const [page, id] = (new URLSearchParams(window.location.search).get("go") ?? "").split("-");
  if (page === "takrorlash") return [{ name: "deck" }];
  if (page === "tekshirish") return [{ name: "admin", tab: "homework" }];
  if (page === "savollar") return [{ name: "admin", tab: "asks", ask: Number(id) || undefined }];
  if (page === "savol" && Number(id)) return [{ name: "lesson", id: Number(id), tab: "ask" }];
  if (page === "ruxsat") return [{ name: "admin", tab: "students" }];
  if (page === "tolov") return [{ name: "admin", tab: "pay" }];
  if (page === "obuna") return [{ name: "pay" }];
  if (page === "lesson" && Number(id)) return [{ name: "lesson", id: Number(id) }];
  if (page === "homework" && Number(id)) return [{ name: "lesson", id: Number(id), tab: "homework" }];
  return [];
}

export default function App() {
  return <><Splash /><Inside /></>;
}

function Inside() {
  const [inside, setInside] = useState<boolean | null>(null);
  useEffect(() => {
    const app = tg();
    setInside(!!app?.initData);
    if (!app) return;
    const theme = () => applyTheme();
    theme();
    app.onEvent("themeChanged", theme);
    app.ready();
    app.expand();
    // Eski yoki brauzerdagi Telegram rad etsa, ilova odatdagi oynada qolaveradi
    if (bigScreen() && supports("8.0") && !app.isFullscreen) app.requestFullscreen();
    if (supports("7.7")) app.disableVerticalSwipes();
    return () => app.offEvent("themeChanged", theme);
  }, []);

  // Sichqoncha effektlari (motion.css) faqat haqiqiy sichqoncha ishlatilganda yonadi
  useEffect(() => {
    const seen = (e: PointerEvent) => document.documentElement.toggleAttribute("data-mouse", e.pointerType === "mouse");
    window.addEventListener("pointermove", seen, { passive: true });
    window.addEventListener("pointerdown", seen, { passive: true });
    return () => { window.removeEventListener("pointermove", seen); window.removeEventListener("pointerdown", seen); };
  }, []);

  if (inside === null) return <main className="screen"><Loading /></main>;
  if (!inside) return (
    <Welcome glyph="你好"><h1>Soliha Chinese</h1>
      <p>Bu ilova Telegram ichida ishlaydi. Uni Telegramdagi bot orqali oching.</p></Welcome>
  );
  return <Shell />;
}

function Shell() {
  const { data: home, error, reload } = useApi<Home | Locked>("home");
  const [tab, setTabState] = useState<Tab>("home");
  const [stack, setStack] = useState<Route[]>(startRoute);
  const [message, setMessage] = useState("");
  const guardRef = useRef<(() => Promise<boolean>) | null>(null);
  const scroll = useRef<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const pop = useCallback(async () => {
    if (guardRef.current && !(await guardRef.current())) return;
    guardRef.current = null;
    setStack((s) => s.slice(0, -1));
    const y = scroll.current.pop() ?? 0;
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
  }, []);
  const actions = useMemo(() => ({
    pop, refresh: reload,
    push(r: Route) { scroll.current.push(window.scrollY); setStack((s) => [...s, r]); window.scrollTo(0, 0); },
    setTab(t: Tab) { haptic.tap(); setTabState(t); setStack([]); scroll.current = []; window.scrollTo(0, 0); },
    toast(text: string) { setMessage(text); clearTimeout(timer.current); timer.current = setTimeout(() => setMessage(""), 3200); },
    guard(fn: (() => Promise<boolean>) | null) { guardRef.current = fn; },
  }), [pop, reload]);

  // Ilova ochilgandagi birinchi sahifa animatsiyasiz, darhol chiqadi (app/motion.css: data-first). Boshqa sahifaga o‘tilgach, animatsiya qaytadi.
  const [first, setFirst] = useState(true);
  const opened = useRef(stack.at(-1));
  useLayoutEffect(() => { if (tab !== "home" || stack.at(-1) !== opened.current) setFirst(false); }, [tab, stack]);

  const starting = useRef(true);
  useEffect(() => {
    if (!supports("6.1")) return;
    const back = tg()!.BackButton;
    back.onClick(pop);
    return () => back.offClick(pop);
  }, [pop]);
  useEffect(() => {
    if (supports("6.1")) tg()!.BackButton[stack.length ? "show" : "hide"]();
    if (!stack.length && !starting.current) reload(); // ilova ochilganda useApi o‘zi so‘raydi
    starting.current = false;
  }, [stack.length, reload]);

  // Do‘st yoki guruh havolasi bilan kirgan bo‘lsa (?invite=KOD), bir marta serverga aytiladi.
  const ready = !!home;
  useEffect(() => {
    if (!ready) return;
    const code = new URLSearchParams(location.search).get("invite") ?? tg()?.initDataUnsafe?.start_param;
    if (!code || !/^[rg]\w{1,40}$/.test(code) || sessionStorage.getItem("invite") === code) return;
    sessionStorage.setItem("invite", code);
    api<{ message: string }>("invite", { body: { code } }).then((r) => { if (r.message) { actions.toast(r.message); reload(); } }, (e) => actions.toast(e.message));
  }, [ready, actions, reload]);

  if (!home) return <div className="shell"><main className="screen"><Loading error={error} retry={reload} /></main></div>;
  const toast = message && <div className="toast" role="status">{message}</div>;
  if ("locked" in home) return <><Gate state={home} reload={reload} toast={actions.toast} />{toast}</>;
  // Obunasiz yopiq dars o‘rniga to‘lov sahifasi ochiladi (bot xabaridagi tugma bilan kirganda ham).
  const isLocked = (r: Route) => {
    const id = r.name === "lesson" ? r.id : "lesson" in r ? r.lesson : undefined;
    return home.units.some((u) => u.lessons.some((l) => l.id === id && l.locked));
  };
  const top = stack.at(-1);
  const route: Route | undefined = top && isLocked(top) ? { name: "pay" } : top;
  const inAdmin = stack.some((r) => ["admin", "edit", "voice", "student", "hard"].includes(r.name));
  // Kompyuterda menyu ichki sahifalarda ham ko‘rinadi: saqlanmagan o‘zgarish bo‘lsa, avval so‘raladi.
  const leave = async (then: () => void) => {
    if (guardRef.current && !(await guardRef.current())) return;
    guardRef.current = null;
    then();
  };
  const pendingFixes = home.units.flatMap((u) => u.lessons).filter((l) => l.homework_status === "revise").length;

  return (
    <AppContext value={{ home, ...actions }}><div className="shell" data-first={first || undefined}>
      {route ? (
        <main className={`screen sub r-${route.name === "voice" && route.lesson ? "say" : route.name}`} key={stack.length + JSON.stringify({ ...route, tab: "" })}>
          {route.name === "lesson" && <LessonScreen id={route.id} initial={route.tab} onPart={(p) => { route.tab = p; /* mashqdan qaytganda shu bo‘lim ochiladi */ }} />}
          {route.name === "deck" && <Deck lesson={route.lesson} />}
          {route.name === "quiz" && <Quiz lesson={route.lesson} />}
          {route.name === "practice" && <Practice kind={route.kind} lesson={route.lesson} word={route.word} />}
          {route.name === "admin" && <Admin initial={route.tab} ask={route.ask} />}
          {route.name === "mistakes" && <Mistakes />}
          {route.name === "hard" && <HardQuestions />}
          {route.name === "group" && <GroupScreen id={route.id} />}
          {route.name === "student" && <StudentScreen id={route.id} />}
          {route.name === "pay" && <Pay />}
          {route.name === "voice" && <Voice pick={route.lesson} />}
          {route.name === "edit" && <Editor lesson={route.lesson} />}
        </main>
      ) : (
        <main className={`screen t-${tab}`}>
          {tab === "home" && <HomeTab />}
          {tab === "words" && <WordsTab />}
          {tab === "homework" && <HomeworkTab />}
          {tab === "rank" && <RankTab />}
          {tab === "profile" && <ProfileTab />}
        </main>
      )}
      <nav className={`tabs${route ? " sub" : ""}`}>
        <div className="brand desk" title="Soliha Chinese"><PandaFace size={56} /></div>
        <div className="tab-list">
          {TABS.map(([id, icon, label]) => {
            const count = id === "words" ? home.due : id === "homework" ? pendingFixes : 0;
            return (
              <button key={id} aria-current={tab === id && !inAdmin ? "page" : undefined} onClick={() => leave(() => actions.setTab(id))}>
                <Icon name={icon} />{label}{count > 0 && <span className="badge">{Math.min(count, 99)}</span>}
              </button>
            );
          })}
          {home.user.role === "admin" && <button className="desk" aria-current={inAdmin ? "page" : undefined}
            onClick={() => route?.name !== "admin" && leave(() => { setStack([{ name: "admin" }]); scroll.current = [0]; window.scrollTo(0, 0); })}><Icon name="settings" />Boshqaruv</button>}
        </div>
        <div className="side-foot desk"><FullscreenButton /></div>
      </nav>
      {toast}
    </div></AppContext>
  );
}
