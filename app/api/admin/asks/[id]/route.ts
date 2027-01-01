import { answerAsk, MAX_ANSWER } from "@/lib/asks";
import { db } from "@/lib/db";
import { adminRoute, intParam, text, voiceOf } from "@/lib/route";
import { deleteFiles } from "@/lib/storage";

export const POST = adminRoute(async ({ req, user, params }) => {
  const id = intParam(params.id);
  const form = await req.formData();
  const answer = text(form.get("text"), MAX_ANSWER);
  const voice = await voiceOf(form, "answers");
  await answerAsk(id, user.id, { text: answer, voice, keepVoice: !!form.get("keep"), shared: !!form.get("shared") }, !!form.get("again"));
});

/** Javob kerak bo‘lmagan savolni (masalan "rahmat") ro‘yxatdan o‘chirish. */
export const DELETE = adminRoute(async ({ params }) => {
  const [old] = await db()`delete from asks where id = ${intParam(params.id)} returning voice`;
  if (old?.voice) await deleteFiles([old.voice.key]);
});
