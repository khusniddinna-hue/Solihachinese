import { after } from "next/server";
import { HttpError } from "@/lib/auth";
import { notify } from "@/lib/bot";
import { db } from "@/lib/db";
import { assertLesson } from "@/lib/lessons";
import { intParam, text, userRoute } from "@/lib/route";
import { deleteFiles, saveFile } from "@/lib/storage";
import { award } from "@/lib/xp";

export const POST = userRoute(async ({ req, user, params }) => {
  const id = intParam(params.id);
  const lesson = await assertLesson(id, user);
  if (!lesson.homework) throw new HttpError(400, "Bu darsda uyga vazifa yo‘q.");
  const sql = db();
  const [old] = await sql`select status, files from submissions where user_id = ${user.id} and lesson_id = ${id}`;
  if (old?.status === "accepted") throw new HttpError(400, "Bu vazifa allaqachon qabul qilingan.");

  const form = await req.formData();
  const note = text(form.get("note"), 3000);
  const uploads = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
  if (!note && !uploads.length) throw new HttpError(400, "Matn yozing yoki rasm/audio qo‘shing.");
  const files = await Promise.all(uploads.map((f) => saveFile(`homework/${user.id}`, f)));

  await sql`insert into submissions (user_id, lesson_id, note, files) values (${user.id}, ${id}, ${note}, ${sql.json(files)})
    on conflict (user_id, lesson_id) do update set note = excluded.note, files = excluded.files,
      status = 'pending', score = null, submitted_at = now()`;
  if (old) await deleteFiles(old.files.map((f: { key: string }) => f.key));
  after(async () => {
    const teachers = await sql<{ id: string; pending: number }[]>`select id::text, (select count(*)::int from submissions where status = 'pending') as pending
      from users where role = 'admin' and notify and not bot_blocked and id <> ${user.id}`;
    const name = `${user.first_name} ${user.last_name}`.trim();
    await Promise.all(teachers.map((t) => notify(t.id,
      `${name} "${lesson.title}" darsi vazifasini ${old ? "qayta topshirdi" : "topshirdi"}.\nTekshirish kutilmoqda: ${t.pending} ta.`,
      { button: "Vazifani tekshirish", go: "tekshirish" })));
  });
  return award(user.id, `homework:${id}`, 5);
});
