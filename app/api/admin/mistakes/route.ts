import { db } from "@/lib/db";
import { adminRoute } from "@/lib/route";
import type { HardQuestion } from "@/lib/types";

// Qiyin savollar. Har bir o‘quvchining faqat birinchi javobi hisoblanadi: qayta yechgani savol qiyinligini yashirmasin.
export const GET = adminRoute(async () => db()<HardQuestion[]>`
  select q.id, q.prompt, q.options, q.answer, q.explanation, l.id as lesson_id, l.title as lesson, count(*)::int as total,
    count(*) filter (where not a.first_right)::int as wrong,
    mode() within group (order by a.first_answer) filter (where not a.first_right) as popular,
    coalesce(array_agg(s.first_name order by a.answered_at desc) filter (where not a.first_right), '{}') as names
  from question_answers a join questions q on q.id = a.question_id join lessons l on l.id = q.lesson_id
  join users s on s.id = a.user_id and s.role = 'student' and s.access = 'approved'
  group by q.id, l.id having bool_or(not a.first_right)
  order by wrong desc, count(*), q.id limit 50`);
