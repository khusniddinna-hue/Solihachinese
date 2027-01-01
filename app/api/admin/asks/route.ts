import { signFile } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminRoute } from "@/lib/route";

export const GET = adminRoute(async ({ req }) => {
  const waiting = new URL(req.url).searchParams.get("status") !== "done";
  const sql = db();
  const rows = await sql`select a.id, a.lesson_id, a.question, a.answer, a.voice, a.answered_at, a.created_at, a.shared, l.title as lesson,
      u.first_name, u.last_name, u.username, u.photo_url
    from asks a join lessons l on l.id = a.lesson_id join users u on u.id = a.user_id
    where ${waiting ? sql`a.answered_at is null` : sql`a.answered_at is not null`}
    order by ${waiting ? sql`a.id` : sql`a.answered_at desc`} limit 50`;
  return rows.map((r) => ({ ...r, voice: r.voice && signFile(r.voice.key) }));
});
