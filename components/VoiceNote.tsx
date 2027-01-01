"use client";
import { useEffect, useState } from "react";
import { cleanVoice, VOICE_LIMIT } from "@/lib/speech";
import { Icon } from "./icons";
import Recorder from "./Recorder";
import { Playback, useAction } from "./ui";

/** O‘qituvchining ovozli javobi: yozish, eshitib ko‘rish, olib tashlash. 2 daqiqagacha, MP3 bo‘lib ketadi (iPhone’da ham eshitiladi). */
export function VoiceNote({ file, onChange, label = "Ovozli javob" }: { file: File | null; onChange(f: File | null): void; label?: string }) {
  const { busy, run } = useAction();
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => { setUrl(""); URL.revokeObjectURL(u); };
  }, [file]);
  if (!file) return <div><Recorder label={label} limit={VOICE_LIMIT} disabled={busy} onDone={(f) => run(async () => onChange(await cleanVoice(f)))} /></div>;
  return <div className="row">{url && <div className="grow"><Playback key={url} src={url} /></div>}
    <button type="button" className="icon-btn" aria-label="Ovozni olib tashlash" onClick={() => onChange(null)}><Icon name="trash" size={20} /></button></div>;
}
