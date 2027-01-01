import { getSettings, inGroup } from "@/lib/access";
import { HttpError } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertLesson } from "@/lib/lessons";
import { isOpen, saveAnswers } from "@/lib/mistakes";
import { intParam, userRoute } from "@/lib/route";
import type { Mistake } from "@/lib/types";
import { award } from "@/lib/xp";

export const GET = userRoute(async ({ user }) => {
  const settings = await getSettings();
  return db()<Mistake[]>`select q.id, q.prompt, q.options, q.answer, q.explanation, l.id as lesson_id, l.title as lesson
    from question_answers a join questions q on q.id = a.question_id
    join lessons l on l.id = q.lesson_id and l.published join units u on u.id = l.unit_id and u.published and ${inGroup(user)}
    where ${isOpen(user, settings)} order by a.answered_at, q.id limit 15`;
});

// Bitta savolga javob. Ball testdagi bilan umumiy: savol uchun faqat birinchi to‘g‘ri javobda beriladi.
export const POST = userRoute(async ({ req, user }) => {
  const b = await req.json();
  const id = intParam(b.question), pick = intParam(b.pick);
  const [q] = await db()<{ answer: number; lesson_id: number; options: string[] }[]>`select q.answer, q.lesson_id, q.options from questions q
    join question_answers a on a.question_id = q.id and a.user_id = ${user.id} where q.id = ${id}`;
  if (!q || !(pick in q.options)) throw new HttpError(404, "O‘qituvchi bu savolni o‘zgartirgan. Keyingisiga o‘ting.");
  await assertLesson(q.lesson_id, user);
  await saveAnswers(user.id, [{ id, answer: q.answer, pick }]);
  return award(user.id, `question:${id}`, pick === q.answer ? 2 : 0);
});
