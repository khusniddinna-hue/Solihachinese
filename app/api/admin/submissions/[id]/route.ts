import { HttpError } from "@/lib/auth";
import { notify } from "@/lib/bot";
import { db } from "@/lib/db";
import { adminRoute, intParam, text, voiceOf } from "@/lib/route";
import { deleteFiles } from "@/lib/storage";

export const POST = adminRoute(async ({ req, params }) => {
  const form = await req.formData();
  const accepted = form.get("status") === "accepted";
  const score = accepted ? Math.min(10, Math.max(1, intParam(form.get("score")))) : null;
  const feedback = text(form.get("feedback"), 2000);
  const voice = await voiceOf(form, "feedback");
  if (!accepted && !feedback && !voice) throw new HttpError(400, "Nimani to‘g‘rilash kerakligini yozing yoki ovoz bilan ayting.");
  const sql = db();
  const id = intParam(params.id);
  const [old] = await sql`select voice from submissions where id = ${id}`;
  const [s] = await sql`update submissions s set status = ${accepted ? "accepted" : "revise"}, score = ${score},
      feedback = ${feedback}, voice = ${voice && sql.json(voice)}, reviewed_at = now()
    from lessons l where s.id = ${id} and l.id = s.lesson_id and s.status = 'pending'
    returning s.user_id::text, s.lesson_id, l.title`;
  if (!s) {
    if (voice) await deleteFiles([voice.key]);
    throw new HttpError(409, "Bu vazifa allaqachon tekshirilgan.");
  }
  if (old?.voice) await deleteFiles([old.voice.key]);
  // award() ishlatilmaydi: o‘qituvchi tekshirgani o‘quvchining kunlik ketma-ketligiga ta’sir qilmasin.
  if (score) {
    const added = await sql`insert into xp_log (user_id, ref, amount) values (${s.user_id}, ${`score:${s.lesson_id}`}, ${score * 2})
      on conflict do nothing returning amount`;
    if (added.length) await sql`update users set xp = xp + ${score * 2} where id = ${s.user_id}`;
  }
  const comment = [feedback, voice && "🎤 Ustoz ovozli javob qoldirdi, uni ilovada eshiting."].filter(Boolean).join("\n\n");
  await notify(s.user_id, accepted
    ? `"${s.title}" vazifangiz qabul qilindi: ${score}/10 ⭐️${comment ? `\n\n${comment}` : ""}`
    : `"${s.title}" vazifangizni biroz to‘g‘rilash kerak:\n\n${comment}`,
    { button: "Vazifani ochish", go: `homework-${s.lesson_id}` });
});
