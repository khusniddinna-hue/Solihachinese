import { db } from "@/lib/db";
import { adminRoute, intParam, text } from "@/lib/route";

/** Dars vazifasini shu guruh uchun almashtiradi. Bo‘sh matn: umumiy vazifa qaytadi. */
export const PUT = adminRoute(async ({ req, params }) => {
  const id = intParam(params.id);
  const b = await req.json();
  const lesson = intParam(b.lesson), homework = text(b.homework, 3000);
  if (homework) await db()`insert into group_homework (group_id, lesson_id, homework) values (${id}, ${lesson}, ${homework})
    on conflict (group_id, lesson_id) do update set homework = excluded.homework`;
  else await db()`delete from group_homework where group_id = ${id} and lesson_id = ${lesson}`;
});
