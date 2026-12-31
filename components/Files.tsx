"use client";
import { useRef, useState } from "react";
import { api } from "@/lib/client";
import { extension, fileProblem, sizeText } from "@/lib/files";
import { haptic, supports, tg } from "@/lib/telegram";
import type { LessonFile } from "@/lib/types";
import { shrink } from "./Homework";
import { Icon } from "./icons";
import { useAction, useApp } from "./ui";

const full = (path: string) => `${location.origin}${path}`;
/** Brauzerning o‘zi ko‘rsata oladigan turlar. Qolganlari (Word, Excel...) asl nomi bilan yuklab olinadi. */
const viewable = (f: LessonFile) => /^(application\/pdf|image\/|text\/)/.test(f.type);
const open = (f: LessonFile) => tg()?.openLink(full(viewable(f) ? f.url : f.download));
const save = (f: LessonFile) => {
  if (supports("8.0")) tg()!.downloadFile({ url: full(f.download), file_name: f.name });
  else tg()?.openLink(full(f.download));
};

function Row({ file: f, children }: { file: LessonFile; children: React.ReactNode }) {
  return (
    <div className="item file">
      <button className="grow row" onClick={() => open(f)}>
        <span className="ext">{extension(f.name)}</span>
        <span className="grow"><h3>{f.name.replace(/\.\w+$/, "")}</h3><span className="muted small num">{sizeText(f.size)}</span></span>
      </button>
      {children}
    </div>
  );
}

/** O‘quvchi darsda ko‘radigan fayllar */
export function FileList({ files }: { files: LessonFile[] }) {
  if (!files.length) return null;
  return (
    <section className="col">
      <h2 className="part">Dars fayllari</h2>
      <div className="list">{files.map((f) => (
        <Row key={f.id} file={f}><button className="icon-btn" aria-label={`${f.name} faylini yuklab olish`} onClick={() => save(f)}><Icon name="save" size={22} /></button></Row>
      ))}</div>
      {files.filter((f) => f.type.startsWith("audio/")).map((f) => <audio key={f.id} controls preload="none" src={f.url} aria-label={f.name} />)}
    </section>
  );
}

/** Faylni to‘g‘ridan-to‘g‘ri saqlash joyiga yuboradi. fetch yuklash foizini bermaydi, shuning uchun XMLHttpRequest. */
const send = (url: string, type: string, file: File, onPercent: (n: number) => void) => new Promise<void>((done, fail) => {
  const x = new XMLHttpRequest();
  x.open("PUT", url);
  x.setRequestHeader("Content-Type", type);
  x.upload.onprogress = (e) => e.lengthComputable && onPercent(Math.round((e.loaded / e.total) * 100));
  x.onload = () => (x.status < 300 ? done() : fail(new Error("Faylni saqlab bo‘lmadi. Qayta urining.")));
  x.onerror = () => fail(new Error("Fayl yuklanmadi. Internetni tekshirib, qayta urining."));
  x.send(file);
});

export function useUpload(lesson: number, onChange: (files: LessonFile[]) => void) {
  const { toast } = useApp();
  const { busy, run } = useAction();
  const [now, setNow] = useState<{ name: string; percent: number } | null>(null);
  const add = (list: File[]) => run(async () => {
    try {
      for (let file of list) {
        // iPhone rasmi (HEIC) boshqa qurilmalarda ochilmaydi
        if (/^hei[cf]$/.test(extension(file.name))) file = new File([await shrink(file)], file.name.replace(/\.\w+$/, ".jpg"));
        const problem = fileProblem(file.name, file.size);
        if (problem) throw new Error(list.length > 1 ? `${file.name}: ${problem}` : problem);
        setNow({ name: file.name, percent: 0 });
        const { key, url, type } = await api<{ key: string; url: string; type: string }>(`admin/lessons/${lesson}/files`, { body: { name: file.name, size: file.size } });
        await send(url, type, file, (percent) => setNow({ name: file.name, percent }));
        onChange(await api<LessonFile[]>(`admin/lessons/${lesson}/files`, { method: "PUT", body: { key, name: file.name } }));
      }
      haptic.success(); toast(list.length > 1 ? `${list.length} ta fayl qo‘shildi` : "Fayl qo‘shildi");
    } finally { setNow(null); }
  });
  return { add, busy, now };
}

export function FilesEditor({ files, upload, onRemove }: { files: LessonFile[]; upload: ReturnType<typeof useUpload>; onRemove(f: LessonFile): void }) {
  const input = useRef<HTMLInputElement>(null);
  const { now, busy, add } = upload;
  return (
    <div className="field">Dars fayllari
      {files.length > 0 && <div className="list">{files.map((f) => (
        <Row key={f.id} file={f}><button className="icon-btn" aria-label={`${f.name} faylini o‘chirish`} onClick={() => onRemove(f)}><Icon name="trash" size={20} /></button></Row>
      ))}</div>}
      {now && <div className="card col" role="status"><span className="row"><span className="grow clip">{now.name}</span><span className="num">{now.percent}%</span></span><div className="meter"><i style={{ width: `${now.percent}%` }} /></div></div>}
      <button className="btn soft" disabled={busy} onClick={() => input.current?.click()}><Icon name="file" size={20} />{busy ? "Yuklanmoqda" : "Fayl qo‘shish"}</button>
      {/* accept yo‘q: Android’dagi Telegram ba’zi Word fayllarini tanlatmay qo‘yishi mumkin, turini fileProblem tekshiradi */}
      <input ref={input} type="file" multiple hidden aria-label="Dars fayli" onChange={(e) => { const list = [...(e.target.files ?? [])]; e.target.value = ""; if (list.length) add(list); }} />
      <small>PDF, Word, Excel, PowerPoint, rasm, audio yoki ZIP, har biri 50 MB gacha. Fayl darhol saqlanadi.</small>
    </div>
  );
}
