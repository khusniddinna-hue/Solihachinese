import { supports, tg } from "./telegram";

/** auto: Telegram mavzusiga ergashadi. Tanlov shu qurilmada saqlanadi. */
export type Theme = "auto" | "light" | "dark";
const KEY = "theme";

export function savedTheme(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "auto";
  } catch { return "auto"; }
}

export function applyTheme(theme: Theme = savedTheme()) {
  const app = tg();
  const mode = theme === "auto" ? app?.colorScheme ?? "light" : theme;
  document.documentElement.dataset.theme = mode;
  if (!supports("6.1")) return;
  const bg = mode === "dark" ? "#171314" : "#f5f3f3";
  app!.setHeaderColor(bg);
  app!.setBackgroundColor(bg);
}

export function saveTheme(theme: Theme) {
  try { localStorage.setItem(KEY, theme); } catch { /* xotira yopiq bo‘lsa, tanlov ilova yopilguncha ishlaydi */ }
  applyTheme(theme);
}
