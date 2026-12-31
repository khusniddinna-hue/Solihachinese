import { randomUUID } from "node:crypto";
import { HttpError } from "@/lib/auth";
import { db } from "@/lib/db";
import { extension, fileProblem, fileType, MAX_FILES } from "@/lib/files";
import { lessonFiles } from "@/lib/lessons";
import { adminRoute, intParam, required } from "@/lib/route";
import { deleteFiles, uploadedSize, uploadUrl } from "@/lib/storage";

// 1-qadam: tekshiradi va yuklash manzilini beradi. Faylni brauzer shu manzilga o‘zi yuboradi.
export const POST = adminRoute(async ({ req, params }) => {
  const id = intParam(params.id);
  const b = await req.json();
  const name = required(b.name, "Fayl nomi", 200);
  const problem = fileProblem(name, intParam(b.size));
  if (problem) throw new HttpError(400, problem);
  const [lesson] = await db()<{ n: number }[]>`select (select count(*)::int from lesson_files where lesson_id = l.id) as n from lessons l where id = ${id}`;
  if (!lesson) throw new HttpError(404, "Dars topilmadi.");
  if (lesson.n >= MAX_FILES) throw new HttpError(400, `Bitta darsga ko‘pi bilan ${MAX_FILES} ta fayl qo‘shish mumkin.`);
  // Kalit faqat lotin harflarida: brauzerda ochilgan PDF sarlavhasida va manzilda ko‘rinadi
  const slug = name.replace(/\.\w+$/, "").replace(/[‘’'`]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "fayl";
  const key = `lessons/${id}/${randomUUID()}/${slug}.${extension(name)}`;
  const url = await uploadUrl(key);
  if (!url) throw new HttpError(400, "Fayl saqlash joyi (Supabase) sozlanmagan.");
  return { key, url, type: fileType(name) };
});

// 2-qadam: fayl haqiqatan yetib kelganini tekshirib, darsga qo‘shadi.
export const PUT = adminRoute(async ({ req, params }) => {
  const id = intParam(params.id);
  const b = await req.json();
  const name = required(b.name, "Fayl nomi", 200);
  const key = String(b.key);
  if (!new RegExp(`^lessons/${id}/[0-9a-f-]{36}/[A-Za-z0-9-]+\\.\\w+$`).test(key) || extension(key) !== extension(name)) throw new HttpError(400, "Noto‘g‘ri so‘rov.");
  const size = await uploadedSize(key);
  if (size === null) throw new HttpError(400, "Fayl yetib kelmadi. Qayta urining.");
  const problem = fileProblem(name, size);
  if (problem) { await deleteFiles([key]); throw new HttpError(400, problem); }
  await db()`insert into lesson_files (lesson_id, key, name, type, size) values (${id}, ${key}, ${name}, ${fileType(name)!}, ${size}) on conflict (key) do nothing`;
  return lessonFiles(id);
});
