import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { HttpError } from "./auth";

// Fayllarga faqat x-app-key bilan ruxsat beriladi (db/supabase.sql). SUPABASE_URL bo‘lmasa (kompyuterda sinash) fayllar .uploads/ ga yoziladi.
const BUCKET = "uploads";
const MATERIALS = "materials"; // darsga qo‘shilgan fayllar: hajmi katta, shuning uchun o‘qituvchi qurilmasidan to‘g‘ridan-to‘g‘ri Supabase’ga yuklanadi
const bucketOf = (key: string) => (key.startsWith("lessons/") ? MATERIALS : BUCKET);
const LOCAL = path.join(process.cwd(), ".uploads");
const MAX_BYTES = 4 * 1024 * 1024; // Vercel so‘rov hajmi cheklovi 4.5 MB
const EXT: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/mpeg": "mp3", "audio/aac": "aac", "audio/wav": "wav",
};

const supabase = () =>
  process.env.SUPABASE_URL
    ? { url: `${process.env.SUPABASE_URL}/storage/v1`, headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY!, "x-app-key": process.env.SUPABASE_FILES_KEY! } }
    : null;

export async function saveFile(folder: string, file: File) {
  const type = file.type.split(";")[0].toLowerCase();
  if (!EXT[type]) throw new HttpError(400, "Faqat rasm yoki audio yuborish mumkin.");
  if (file.size > MAX_BYTES) throw new HttpError(400, "Fayl juda katta (ko‘pi bilan 4 MB).");
  const key = `${folder}/${randomUUID()}.${EXT[type]}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/object/${BUCKET}/${key}`, {
      method: "POST", headers: { ...sb.headers, "Content-Type": type }, body: bytes,
    });
    if (!res.ok) throw new Error(`Storage ${res.status}: ${await res.text()}`);
  } else {
    await mkdir(path.dirname(path.join(LOCAL, key)), { recursive: true });
    await writeFile(path.join(LOCAL, key), bytes);
  }
  return { key, type };
}

/** Dars faylini yuklash uchun bir martalik manzil. Vercel orqali 4,5 MB dan katta fayl o‘tmaydi, shuning uchun fayl serverga kelmaydi. */
export async function uploadUrl(key: string) {
  const sb = supabase();
  if (!sb) return null;
  const res = await fetch(`${sb.url}/object/upload/sign/${MATERIALS}/${key}`, {
    method: "POST", headers: { ...sb.headers, "Content-Type": "application/json" }, body: "{}",
  });
  if (!res.ok) throw new Error(`Storage ${res.status}: ${await res.text()}`);
  return `${sb.url}${(await res.json()).url}`;
}

/** Yuklangan faylning haqiqiy hajmi. Fayl yetib kelmagan bo‘lsa, null. */
export async function uploadedSize(key: string): Promise<number | null> {
  const sb = supabase();
  if (!sb) return null;
  const res = await fetch(`${sb.url}/object/info/${MATERIALS}/${key}`, { headers: sb.headers });
  return res.ok ? Number((await res.json()).size) : null;
}

/** Ro‘yxatdagi hamma kalit bitta bucket’dan bo‘lsin. */
export async function deleteFiles(keys: string[]) {
  const sb = supabase();
  if (!sb || !keys.length) return;
  const res = await fetch(`${sb.url}/object/${bucketOf(keys[0])}`, {
    method: "DELETE", headers: { ...sb.headers, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: keys }),
  });
  if (!res.ok) console.error("Storage delete", res.status, await res.text());
}

/** Imzo allaqachon tekshirilgan fayl uchun javob. */
export async function fileResponse(key: string, download?: string | null) {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/object/sign/${bucketOf(key)}/${key}`, {
      method: "POST", headers: { ...sb.headers, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 3600 }),
    });
    if (!res.ok) return new Response("Topilmadi", { status: 404 });
    const { signedURL } = await res.json();
    // CORS: Telegram Web faylni brauzer kodi bilan yuklab oladi
    return new Response(null, { status: 302, headers: {
      Location: `${sb.url}${signedURL}${download ? `&download=${encodeURIComponent(download)}` : ""}`, "Access-Control-Allow-Origin": "*",
    } });
  }
  const type = Object.entries(EXT).find(([, e]) => key.endsWith(`.${e}`))?.[0] ?? "application/octet-stream";
  return new Response(new Uint8Array(await readFile(path.join(LOCAL, key))), { headers: { "Content-Type": type } });
}
