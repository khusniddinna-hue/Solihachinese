import { after } from "next/server";
import { MAX_QUESTION, tellTeachers } from "@/lib/asks";
import { HttpError, signFile } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertLesson } from "@/lib/lessons";
import { intParam, required, userRoute } from "@/lib/route";
import type { Ask } from "@/lib/types";

const MAX_WAITING = 5; // javobsiz savollar: o‘qituvchi xabarga ko‘milib ketmasin

/** O‘quvchining shu darsdagi savollari va o‘qituvchi hammaga ochgan savol-javoblar (ismisiz). */
export const GET = userRoute(async ({ user, params }) => {
  const id = intParam(params.id);
  await assertLesson(id, user);
  const rows = await db()`select id, question, answer, voice, answered_at, created_at, shared, seen, user_id = ${user.id} as mine
    from asks where lesson_id = ${id} and (user_id = ${user.id} or (shared and answered_at is not null)) order by id`;
  return rows.map((r) => ({ ...r, voice: r.voice && signFile(r.voice.key) })) as unknown as Ask[];
});

/** O‘quvchi javobni ekranda ko‘rdi. */
export const PUT = userRoute(async ({ user, params }) => {
  await db()`update asks set seen = true where user_id = ${user.id} and lesson_id = ${intParam(params.id)} and answered_at is not null`;
});

export const POST = userRoute(async ({ req, user, params }) => {
  const id = intParam(params.id);
  await assertLesson(id, user);
  const question = required((await req.json()).question, "Savol", MAX_QUESTION);
  const sql = db();
  const [row] = await sql`insert into asks (user_id, lesson_id, question) select ${user.id}, ${id}, ${question}
    where (select count(*) from asks where user_id = ${user.id} and answered_at is null) < ${MAX_WAITING} returning id`;
  if (!row) throw new HttpError(429, `${MAX_WAITING} ta savolingiz javob kutyapti. Avval ularning javobini kuting.`);
  after(() => tellTeachers(row.id, user.id));
});
