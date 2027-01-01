import { freeLessons, hasAccess, type Settings } from "./access";
import { db } from "./db";
import type { User } from "./types";

/** Test yoki "Xatolarim" javoblarini yozadi. Birinchi javob o‘zgarmaydi, `open` esa oxirgisiga qarab: to‘g‘ri javob xatoni yopadi. */
export async function saveAnswers(userId: string, list: { id: number; answer: number; pick: number }[]) {
  if (!list.length) return;
  const sql = db();
  const rows = list.map((q) => ({ user_id: userId, question_id: q.id, first_answer: q.pick, first_right: q.pick === q.answer, open: q.pick !== q.answer }));
  await sql`insert into question_answers ${sql(rows)}
    on conflict (user_id, question_id) do update set open = excluded.open, answered_at = now()`;
}

/** Shu o‘quvchining tuzatilmagan xatosi (question_answers a, lessons l). Obunasiz yopiq darslarniki kirmaydi. */
export const isOpen = (user: User, settings: Settings) => {
  const sql = db();
  return sql`a.user_id = ${user.id} and a.open and ${hasAccess(user, settings) ? sql`true` : sql`l.id in (${freeLessons(settings)})`}`;
};
