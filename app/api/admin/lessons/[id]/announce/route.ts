import { after } from "next/server";
import { freeLessons, getSettings } from "@/lib/access";
import { HttpError } from "@/lib/auth";
import { broadcast } from "@/lib/bot";
import { db } from "@/lib/db";
import { adminRoute, intParam } from "@/lib/route";

export const maxDuration = 300;

// Yangi dars haqida uni ocha oladigan o‘quvchilarga (o‘z guruhi, pullik rejimda obunasi bor) bir marta xabar yuboradi.
export const POST = adminRoute(async ({ params }) => {
  const id = intParam(params.id);
  const sql = db();
  const [lesson] = await sql`update lessons l set announced = true from units u
    where l.id = ${id} and u.id = l.unit_id and l.published and u.published and not l.announced returning l.title, l.summary, u.group_id`;
  if (!lesson) throw new HttpError(409, "Xabar allaqachon yuborilgan yoki dars o‘quvchilarga hali ko‘rinmaydi.");
  const settings = await getSettings();
  const students = await sql<{ id: string }[]>`select id::text from users where role = 'student' and access = 'approved' and notify and not bot_blocked
    ${lesson.group_id ? sql`and group_id = ${lesson.group_id}` : sql``}
    ${settings.paid ? sql`and (paid_until > now() or ${id} in (${freeLessons(settings)}))` : sql``}`;
  const text = `Yangi dars ochildi: "${lesson.title}" 📖${lesson.summary && `\n\n${lesson.summary}`}`;
  after(() => broadcast(`lesson:${id}`, students.map((s) => ({ id: s.id, text, button: "Darsni ochish", go: `lesson-${id}` }))));
  return { count: students.length };
});
