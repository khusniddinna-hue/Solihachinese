import { HttpError, signFile } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminRoute, required, text } from "@/lib/route";
import { deleteFiles, saveFile } from "@/lib/storage";
import type { VoiceItem, VoiceLesson, Word } from "@/lib/types";
import { phrasesOf, voiceKey } from "@/lib/voice";

// Ovoz yozish sahifasi uchun ro‘yxat: har darsning so‘zlari, matnidagi iboralar va misol gaplar. Takrorlangan gap bir marta chiqadi.
export const GET = adminRoute(async (): Promise<VoiceLesson[]> => {
  const sql = db();
  const [lessons, words, voices] = await Promise.all([
    sql`select l.id, l.title, l.hanzi, l.body from lessons l join units u on u.id = l.unit_id order by u.position, u.id, l.position, l.id`,
    sql<(Word & { lesson_id: number })[]>`select id, lesson_id, hanzi, pinyin, translation, example, example_pinyin, example_translation, audio from words order by position, id`,
    sql<{ key: string; audio: string }[]>`select key, audio from voices`,
  ]);
  const saved = new Map(voices.map((v) => [v.key, v.audio]));
  const seen = new Set<string>();
  const sentence = (kind: VoiceItem["kind"], hanzi: string, pinyin: string, translation: string): VoiceItem[] => {
    const key = voiceKey(hanzi, pinyin);
    if (!hanzi || seen.has(key)) return [];
    seen.add(key);
    const audio = saved.get(key);
    return [{ key, kind, hanzi, pinyin, translation, audio: audio ? signFile(audio) : null }];
  };
  return lessons.map((l) => {
    const own = words.filter((w) => w.lesson_id === l.id);
    return {
      id: l.id, title: l.title, hanzi: l.hanzi,
      items: [
        ...own.map((w): VoiceItem => ({ key: `word:${w.id}`, kind: "word", word: w.id, hanzi: w.hanzi, pinyin: w.pinyin, translation: w.translation, audio: w.audio && signFile(w.audio) })),
        ...own.flatMap((w) => sentence("example", w.example, w.example_pinyin, w.example_translation)),
        ...phrasesOf(l.body).flatMap((p) => sentence("phrase", p.hanzi, p.pinyin, p.translation)),
      ],
    };
  }).filter((l) => l.items.length);
});

export const POST = adminRoute(async ({ req }) => {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.type.startsWith("audio/")) throw new HttpError(400, "Audio topilmadi.");
  const key = voiceKey(required(form.get("hanzi"), "Matn"), text(form.get("pinyin"), 500));
  const sql = db();
  const [old] = await sql`select audio from voices where key = ${key}`;
  const { key: audio } = await saveFile("voices", file);
  await sql`insert into voices (key, audio) values (${key}, ${audio}) on conflict (key) do update set audio = excluded.audio, created_at = now()`;
  if (old) await deleteFiles([old.audio]);
  return { audio: signFile(audio) };
});

export const DELETE = adminRoute(async ({ req }) => {
  const b = await req.json();
  const [old] = await db()`delete from voices where key = ${voiceKey(text(b.hanzi), text(b.pinyin))} returning audio`;
  if (old) await deleteFiles([old.audio]);
});
