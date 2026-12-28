import { HttpError, signFile } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminRoute, intParam } from "@/lib/route";
import { deleteFiles, saveFile } from "@/lib/storage";

export const POST = adminRoute(async ({ req, params }) => {
  const id = intParam(params.id);
  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || !file.type.startsWith("audio/")) throw new HttpError(400, "Audio topilmadi.");
  const [old] = await db()`select audio from words where id = ${id}`;
  if (!old) throw new HttpError(404, "So‘z topilmadi.");
  const { key } = await saveFile("words", file);
  await db()`update words set audio = ${key} where id = ${id}`;
  if (old.audio) await deleteFiles([old.audio]);
  return { audio: signFile(key) };
});

export const DELETE = adminRoute(async ({ params }) => {
  const id = intParam(params.id);
  const [old] = await db()`select audio from words where id = ${id}`;
  await db()`update words set audio = null where id = ${id}`;
  if (old?.audio) await deleteFiles([old.audio]);
});
