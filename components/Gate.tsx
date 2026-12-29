"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { haptic, supports, tg } from "@/lib/telegram";
import type { Locked } from "@/lib/types";
import { Tian } from "./ui";

/** Kirish ruxsati yo‘q odam darslar o‘rniga shu sahifani ko‘radi. */
export default function Gate({ state, reload, toast }: { state: Locked; reload(): Promise<void>; toast(text: string): void }) {
  const [busy, setBusy] = useState(false);
  const { locked } = state;
  // Ruxsat berilishi bilan darslar o‘zi ochiladi
  useEffect(() => {
    if (locked === "new") return;
    const check = () => { if (!document.hidden) reload(); };
    const t = setInterval(check, 20_000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", check); };
  }, [locked, reload]);
  const ask = async () => {
    setBusy(true);
    try {
      await api("access", { method: "POST" });
      haptic.success();
      // Javobni bot yoza olishi uchun Telegram ruxsati kerak (bot orqali kirganlarda u allaqachon bor)
      if (supports("6.9")) tg()!.requestWriteAccess();
      await reload();
    } catch (e) { haptic.error(); toast((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="empty">
      <Tian size={96} sealed={locked === "new"}>{locked === "new" ? "门" : locked === "pending" ? "等" : "关"}</Tian>
      {locked === "new" && <><h1>Salom, {state.first_name}!</h1>
        <p>Soliha Chinese darslari o‘qituvchi ruxsati bilan ochiladi. So‘rov yuboring, o‘qituvchi javob bergach darslar ochiladi.</p>
        <button className="btn" style={{ maxWidth: 320 }} disabled={busy} onClick={ask}>Ruxsat so‘rash</button></>}
      {locked === "pending" && <><h1>So‘rovingiz yuborildi</h1>
        <p>O‘qituvchi ruxsat berishi bilan darslar shu yerda ochiladi. Ilovani yopib tursangiz ham bo‘ladi.</p></>}
      {locked === "denied" && <><h1>Ilova siz uchun yopiq</h1>
        <p>O‘qituvchi kirishga ruxsat bermagan. Bu xato deb o‘ylasangiz, o‘qituvchingizga yozing.</p></>}
    </div>
  );
}
