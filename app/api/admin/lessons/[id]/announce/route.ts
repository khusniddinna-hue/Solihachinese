import { after } from "next/server";
import { HttpError } from "@/lib/auth";
import { broadcast } from "@/lib/bot";
import { db } from "@/lib/db";
import { adminRoute, intParam } from "@/lib/route";

export const maxDuration = 300;

// Yangi dars haqida barcha o‘quvchilarga bir marta xabar yuboradi.
export const POST = adminRoute(async ({ params }) => {
  const id = intParam(params.id);
  const sql = db();
  const [lesson] = await sql`update lessons l set announced = true from units u
    where l.id = ${id} and u.id = l.unit_id and l.published and u.published and not l.announced returning l.title, l.summary`;
  if (!lesson) throw new HttpError(409, "Xabar allaqachon yuborilgan yoki dars o‘quvchilarga hali ko‘rinmaydi.");
  const students = await sql<{ id: string }[]>`select id::text from users where role = 'student' and notify and not bot_blocked`;
  const text = `Yangi dars ochildi: "${lesson.title}" 📖${lesson.summary && `\n\n${lesson.summary}`}`;
  after(() => broadcast(`lesson:${id}`, students.map((s) => ({ id: s.id, text, button: "Darsni ochish", go: `lesson-${id}` }))));
  return { count: students.length };
});
