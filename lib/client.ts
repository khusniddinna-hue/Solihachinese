"use client";
import { useCallback, useEffect, useState } from "react";
import { tg } from "./telegram";
import type { Home, Locked } from "./types";

/** So‘rov serverga yetib bormadi. */
export class Offline extends Error {}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown; keepalive?: boolean } = {}): Promise<T> {
  const form = init.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, {
      keepalive: init.keepalive,
      method: init.method ?? (init.body === undefined ? "GET" : "POST"),
      headers: { Authorization: `tma ${tg()?.initData ?? ""}`, ...(init.body !== undefined && !form && { "Content-Type": "application/json" }) },
      body: form ? (init.body as FormData) : init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new Offline("Internet aloqasi yo‘q. Ulanishni tekshirib, qayta urining.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? "Xatolik yuz berdi. Qayta urining.");
  return data as T;
}

const cache = new Map<string, unknown>();

/** Bosh sahifaning oxirgi javobi qurilmada ham saqlanadi: keyingi ochilishda server kutilmay, darhol chiqadi.
 *  Kalitida foydalanuvchi raqami bor: bitta qurilmadagi ikki Telegram hisobi bir-birinikini ko‘rmaydi. */
const homeKey = () => `home:v1:${tg()?.initDataUnsafe?.user?.id ?? ""}`;
function recall(path: string) {
  if (path !== "home" || cache.has(path) || !tg()?.initDataUnsafe?.user?.id) return cache.get(path);
  try {
    const saved = JSON.parse(localStorage.getItem(homeKey()) ?? "null");
    if (saved?.user && saved.units) cache.set(path, saved);
  } catch { /* xotira yopiq yoki buzilgan: odatdagidek serverdan olinadi */ }
  return cache.get(path);
}
function remember(path: string, data: unknown) {
  cache.set(path, data);
  if (path !== "home" || !tg()?.initDataUnsafe?.user?.id) return;
  try {
    // Ruxsati yo‘q yoki olingan odamda saqlangan darslar o‘chiriladi
    if ("locked" in (data as Home | Locked)) localStorage.removeItem(homeKey());
    else localStorage.setItem(homeKey(), JSON.stringify(data));
  } catch { /* joy yo‘q yoki xotira yopiq */ }
}

/** Eski javobni darhol ko‘rsatadi, orqa fonda yangilaydi. */
export function useApi<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>(() => ({ path, data: recall(path) as T }));
  const reload = useCallback(async () => {
    try {
      const data = await api<T>(path);
      remember(path, data);
      setState({ path, data });
    } catch (e) {
      setState((s) => ({ path, data: s.path === path ? s.data : undefined, error: (e as Error).message }));
    }
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  const fresh = state.path === path;
  return { data: fresh ? state.data : (cache.get(path) as T | undefined), error: fresh ? state.error : undefined, reload };
}
