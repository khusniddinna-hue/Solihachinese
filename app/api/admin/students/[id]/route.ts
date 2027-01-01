import { HttpError } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminRoute, intParam, required } from "@/lib/route";
import type { Activity, ActivityPeriod, Word } from "@/lib/types";
import { phrasesOf, voiceKey } from "@/lib/voice";
import { TODAY } from "@/lib/xp";

/** O‘quvchining faolligi: ovoz eshitgani, dars qilgan kunlari va har bir dars bo‘yicha natijasi. */
export const GET = adminRoute(async ({ params }): Promise<Activity> => {
  const id = intParam(params.id);
  const sql = db();
  const [user] = await sql`select id::text, first_name, last_name, username, photo_url, last_seen, group_id from users where id = ${id}`;
  if (!user) throw new HttpError(404, "O‘quvchi topilmadi.");
  const period = (since: ReturnType<typeof sql>) => sql<ActivityPeriod[]>`
    select coalesce(sum(count), 0)::int as listens, count(distinct key)::int as texts,
      coalesce(sum(count) filter (where teacher), 0)::int as teacher, coalesce(sum(count) filter (where practice), 0)::int as practice,
      (select count(*)::int from study_days where user_id = ${id} and ${since}) as days
    from listens where user_id = ${id} and ${since}`;
  const [[today], [week], [all], days, [{ since }], heard, voices, lessons, words, mistakes] = await Promise.all([
    period(sql`day = ${TODAY()}`), period(sql`day > ${TODAY()} - 7`), period(sql`true`),
    sql<Activity["days"]>`
      select d::date::text as day, exists (select 1 from study_days s where s.user_id = ${id} and s.day = d::date) as studied,
        (select coalesce(sum(count), 0)::int from listens l where l.user_id = ${id} and l.day = d::date) as listens
      from generate_series(${TODAY()} - 6, ${TODAY()}, interval '1 day') d order by d`,
    sql`select min(day)::text as since from listens`,
    sql<{ key: string; n: number }[]>`select key, sum(count)::int as n from listens where user_id = ${id} group by key`,
    sql<{ key: string }[]>`select key from voices`,
    sql`select l.id, l.title, l.hanzi, l.body, p.viewed_at is not null as viewed, p.completed_at is not null as completed, p.quiz_best,
        exists (select 1 from questions q where q.lesson_id = l.id) as has_quiz,
        coalesce(gh.homework, l.homework) <> '' as has_homework, s.status as homework_status, s.score
      from lessons l join units u on u.id = l.unit_id
      left join lesson_progress p on p.lesson_id = l.id and p.user_id = ${id}
      left join submissions s on s.lesson_id = l.id and s.user_id = ${id}
      left join group_homework gh on gh.lesson_id = l.id and gh.group_id = ${user.group_id}::int
      where l.published and u.published and (u.group_id is null or u.group_id = ${user.group_id}::int)
      order by u.position, u.id, l.position, l.id`,
    sql<(Word & { lesson_id: number })[]>`select lesson_id, hanzi, pinyin, example, example_pinyin from words`,
    sql<Activity["mistakes"]>`select q.id, q.prompt, q.options, q.answer, q.explanation, l.id as lesson_id, l.title as lesson
      from question_answers r join questions q on q.id = r.question_id join lessons l on l.id = q.lesson_id
      where r.user_id = ${id} and r.open order by r.answered_at desc`,
  ]);
  const counts = new Map(heard.map((h) => [h.key, h.n])), recorded = new Set(voices.map((v) => v.key));
  const byLesson = Map.groupBy(words, (w) => w.lesson_id);
  return {
    user: user as unknown as Activity["user"], today, week, all, days: [...days], since, mistakes: [...mistakes],
    lessons: lessons.map(({ body, ...l }) => {
      const own = byLesson.get(l.id) ?? [];
      // Pinyini bor yoki o‘qituvchi yozgan gapda ovoz tugmasi chiqadi (Phrase, components/Lesson.tsx); so‘zda doim.
      const sentences = [...own.filter((w) => w.example).map((w) => [w.example, w.example_pinyin]), ...phrasesOf(body).map((p) => [p.hanzi, p.pinyin])];
      const keys = [...new Set([
        ...own.map((w) => voiceKey(w.hanzi, w.pinyin)),
        ...sentences.filter(([hanzi, pinyin]) => pinyin || recorded.has(voiceKey(hanzi, pinyin))).map(([hanzi, pinyin]) => voiceKey(hanzi, pinyin)),
      ])];
      return { ...l, texts: keys.length, heard: keys.filter((k) => counts.has(k)).length, listens: keys.reduce((n, k) => n + (counts.get(k) ?? 0), 0) };
    }) as Activity["lessons"],
  };
});

export const PATCH = adminRoute(async ({ req, user, params }) => {
  if (params.id === user.id) throw new HttpError(400, "O‘z huquqingizni o‘zgartira olmaysiz.");
  const role = (await req.json()).role === "admin" ? "admin" : "student";
  await db()`update users set role = ${role}, access = 'approved' where id = ${required(params.id, "Id")}`;
});
