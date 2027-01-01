import { HttpError, requireAdmin, requireUser } from "./auth";
import { canEnter } from "./entry";
import { saveFile } from "./storage";
import type { User } from "./types";

type Ctx = { params: Promise<Record<string, string>> };
type Handler = (a: { req: Request; user: User; params: Record<string, string> }) => Promise<unknown>;

const wrap = (guard: (req: Request) => Promise<User>, fn: Handler) => async (req: Request, ctx: Ctx) => {
  try {
    const user = await guard(req);
    return Response.json((await fn({ req, user, params: await ctx.params })) ?? { ok: true });
  } catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Serverda xatolik. Birozdan keyin qayta urining." }, { status: 500 });
  }
};

async function requireEntry(req: Request) {
  const user = await requireUser(req);
  if (!canEnter(user)) throw new HttpError(403, "Ilovaga kirish uchun o‘qituvchi ruxsati kerak.");
  return user;
}

/** Kirish ruxsati bor o‘quvchi va o‘qituvchi uchun. Yangi yo‘llar shundan foydalansin. */
export const userRoute = (fn: Handler) => wrap(requireEntry, fn);
/** Ruxsati hali yo‘q odamga ham ochiq: faqat ruxsat so‘rash uchun. Dars ma’lumotini bermang. */
export const guestRoute = (fn: Handler) => wrap(requireUser, fn);
export const adminRoute = (fn: Handler) => wrap(requireAdmin, fn);

export function intParam(value: unknown) {
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw new HttpError(400, "Noto‘g‘ri so‘rov.");
  return n;
}
export const text = (value: unknown, max = 5000) => String(value ?? "").trim().slice(0, max);
/** Formadagi "voice" ovozini saqlaydi. Ovoz yo‘q bo‘lsa, null. */
export async function voiceOf(form: FormData, folder: string) {
  const file = form.get("voice");
  if (!(file instanceof File) || !file.size) return null;
  if (!file.type.startsWith("audio/")) throw new HttpError(400, "Audio topilmadi.");
  return saveFile(folder, file);
}
export function required(value: unknown, label: string, max = 500) {
  const t = text(value, max);
  if (!t) throw new HttpError(400, `${label} to‘ldirilmagan.`);
  return t;
}
