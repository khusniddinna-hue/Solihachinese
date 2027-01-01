"use client";
import { useEffect, useRef, useState } from "react";
import { api, useApi } from "@/lib/client";
import { haptic } from "@/lib/telegram";
import type { Ask, User } from "@/lib/types";
import { Icon } from "./icons";
import { Avatar, dateText, Empty, Loading, Playback, Sheet, useAction, useApp } from "./ui";
import { VoiceNote } from "./VoiceNote";

type Row = Omit<Ask, "mine" | "seen"> & { lesson: string } & Pick<User, "first_name" | "last_name" | "username" | "photo_url">;

/** O‘quvchilar savollari. `first`: botdagi "Ilovada ochish" tugmasi bosilgan savol, u darhol ochiladi. */
export default function AdminAsks({ first, onChange }: { first?: number; onChange(): void }) {
  const [status, setStatus] = useState<"waiting" | "done">("waiting");
  const { data, error, reload } = useApi<Row[]>(`admin/asks?status=${status}`);
  const [open, setOpen] = useState<Row | null>(null);
  const wanted = useRef(first);
  useEffect(() => {
    if (!data || !wanted.current) return;
    const row = data.find((r) => r.id === wanted.current);
    if (row) setOpen(row);
    if (row || status === "done") wanted.current = undefined;
    else setStatus("done"); // javob berib bo‘lingan
  }, [data, status]);
  return (
    <>
      <div className="wrap">
        {(["waiting", "done"] as const).map((s) => <button key={s} className={`btn s ${status === s ? "soft" : "plain"}`} onClick={() => setStatus(s)}>{s === "waiting" ? "Kutayotganlar" : "Javob berilganlar"}</button>)}
      </div>
      {!data && <Loading error={error} retry={reload} />}
      {data && !data.length && <Empty glyph={status === "waiting" ? "好" : "问"} title={status === "waiting" ? "Javobsiz savol yo‘q" : "Hali savolga javob berilmagan"} text="O‘quvchi dars ostida savol bersa, shu yerda va botda ko‘rinadi." />}
      {!!data?.length && <div className="list cards">{data.map((r) => (
        <button className="item" key={r.id} onClick={() => setOpen(r)}>
          <Avatar user={r} /><span className="grow"><h3 className="clip">{r.question}</h3><span className="muted small">{r.first_name}, {r.lesson}, {dateText(r.created_at)}</span>
            {r.shared && <span className="wrap" style={{ marginTop: 6 }}><span className="tag jade">Hammaga ko‘rinadi</span></span>}</span>
          <Icon name="next" size={18} />
        </button>))}</div>}
      {open && <Sheet onClose={() => setOpen(null)}><Answer key={open.id} row={open} onDone={() => { setOpen(null); reload(); onChange(); }} /></Sheet>}
    </>
  );
}

function Answer({ row: r, onDone }: { row: Row; onDone(): void }) {
  const { toast } = useApp();
  const { busy, run } = useAction();
  const answered = !!r.answered_at;
  const [text, setText] = useState(r.answer);
  const [voice, setVoice] = useState<File | null>(null);
  const [keep, setKeep] = useState(!!r.voice);
  const [shared, setShared] = useState(r.shared);
  const [removing, setRemoving] = useState(false);
  const send = () => run(async () => {
    const form = new FormData();
    form.set("text", text);
    if (voice) form.set("voice", voice);
    for (const [name, on] of Object.entries({ shared, again: answered, keep: keep && !voice })) if (on) form.set(name, "1");
    await api(`admin/asks/${r.id}`, { body: form });
    haptic.success(); toast(answered ? "Saqlandi" : "Javob o‘quvchiga yuborildi"); onDone();
  });
  const remove = () => run(async () => { await api(`admin/asks/${r.id}`, { method: "DELETE" }); toast("Savol o‘chirildi"); onDone(); });
  return (
    <>
      <div className="row"><Avatar user={r} /><div className="grow"><h2 className="clip">{r.first_name} {r.last_name}</h2><p className="muted small">{r.lesson}</p></div></div>
      <p className="card said">{r.question}</p>
      <textarea aria-label="Javob" placeholder="Javobni yozing yoki ovozli yuboring" value={text} maxLength={2500} onChange={(e) => setText(e.target.value)} />
      {keep && !voice && r.voice ? <div className="row"><div className="grow"><Playback src={r.voice} /></div>
        <button className="icon-btn" aria-label="Ovozni olib tashlash" onClick={() => setKeep(false)}><Icon name="trash" size={20} /></button></div>
        : <VoiceNote file={voice} onChange={setVoice} />}
      <div className="row"><span className="grow"><h3>Hammaga ko‘rsatish</h3><span className="muted small">Savol va javob dars ostida chiqadi, o‘quvchining ismi yozilmaydi</span></span>
        <button className="switch" role="switch" aria-label="Hammaga ko‘rsatish" aria-checked={shared} onClick={() => setShared(!shared)} /></div>
      <button className="btn" disabled={busy || (!text.trim() && !voice && !keep)} onClick={send}>{busy ? "Yuborilmoqda" : answered ? "Saqlash" : "Javobni yuborish"}</button>
      <button className="btn plain" disabled={busy} onClick={() => (removing ? remove() : setRemoving(true))}>{removing ? "Ha, o‘chirilsin" : "Savolni o‘chirish"}</button>
    </>
  );
}
