import { after } from "next/server";
import { HttpError } from "./auth";
import { appUrl, notify, telegram } from "./bot";
import { db } from "./db";
import { nameOf } from "./entry";
import { deleteFiles } from "./storage";

export const MAX_QUESTION = 1000, MAX_ANSWER = 2500; // ikkalasi bitta bot xabariga sig‘adi (4096 belgi)
type Voice = { key: string; type: string };
type Ask = { id: number; user_id: string; lesson_id: number; question: string; lesson: string; first_name: string; last_name: string; teacher: string | null; answer: string; voice: Voice | null; answered_by: string | null; answered_at: string | null; shared: boolean };

export async function findAsk(id: number) {
  const [ask] = await db()<Ask[]>`select a.id, a.user_id::text, a.lesson_id, a.question, a.answer, a.voice, a.answered_by::text, a.answered_at, a.shared,
      l.title as lesson, u.first_name, u.last_name, t.first_name as teacher
    from asks a join lessons l on l.id = a.lesson_id join users u on u.id = a.user_id left join users t on t.id = a.answered_by where a.id = ${id}`;
  return ask;
}

const head = (a: Ask) => `❓ ${nameOf(a)}, "${a.lesson}" darsi:\n\n${a.question}`;

/** Yangi savolni hamma o‘qituvchiga yuboradi. Xabar raqami saqlanadi: unga yozilgan javob shu savolga boradi. */
export async function tellTeachers(id: number, except: string) {
  const ask = await findAsk(id);
  if (!ask) return;
  const teachers = await db()<{ id: string }[]>`select id::text from users where role = 'admin' and notify and not bot_blocked and id <> ${except}`;
  await Promise.all(teachers.map((t) => notify(t.id, `${head(ask)}\n\nJavob berish uchun shu xabarga javob (reply) qilib matn yozing yoki ovoz yuboring.`, {
    button: "Ilovada ochish", go: `savollar-${id}`, choices: [{ text: "✍️ Javob yozish", callback_data: `ask:${id}` }],
    onSent: (message) => db()`insert into ask_posts (chat_id, message_id, ask_id) values (${t.id}, ${message}, ${id}) on conflict do nothing`,
  })));
  await closePosts(id); // xabar ketguncha ilovada javob berilgan bo‘lishi mumkin
}

/** O‘qituvchilar chatidagi savol xabarlarini "javob berilgan" holatiga o‘tkazadi. */
async function closePosts(id: number) {
  const [ask, posts] = await Promise.all([findAsk(id), db()`select chat_id::text, message_id::text from ask_posts where ask_id = ${id} and not prompt`]);
  if (!ask?.answered_at) return;
  const text = `${head(ask)}\n\n✅ ${ask.teacher ?? "O‘qituvchi"} javob berdi:\n${[ask.voice && "🎤 Ovozli javob", ask.answer].filter(Boolean).join("\n")}`;
  await Promise.all(posts.map((p) => telegram("editMessageText", {
    chat_id: p.chat_id, message_id: Number(p.message_id), text, reply_markup: { inline_keyboard: appUrl() ? [[{ text: "Ilovada ochish", web_app: { url: `${appUrl()}/?go=savollar-${id}` } }]] : [] },
  }).catch((e) => console.warn("closePosts:", e.message))));
}

type Reply = {
  text: string; voice: Voice | null; shared?: boolean;
  /** Oldingi ovoz qolsin (tahrirlashda). */ keepVoice?: boolean;
  /** Botda yozilgan ovozning Telegram’dagi raqami: o‘quvchiga ovozning o‘zi ham boradi. */ voiceId?: string;
};

/** Javobni saqlaydi va o‘quvchiga xabar beradi. Berilgan javob faqat `again` bilan (ilovada) almashtiriladi. */
export async function answerAsk(id: number, teacher: string, r: Reply, again = false) {
  const sql = db();
  const old = await findAsk(id);
  const voice = r.voice ?? (r.keepVoice ? old?.voice ?? null : null);
  const fail = async (status: number, message: string) => {
    if (r.voice) await deleteFiles([r.voice.key]);
    throw new HttpError(status, message);
  };
  if (!old) return fail(404, "Bu savol o‘chirilgan.");
  if (!r.text && !voice) return fail(400, "Javob yozing yoki ovoz yozib yuboring.");
  const changed = r.text !== old.answer || voice?.key !== old.voice?.key;
  const [saved] = await sql`update asks set answer = ${r.text}, voice = ${voice && sql.json(voice)}, shared = ${r.shared ?? old.shared},
      answered_by = ${teacher}, answered_at = coalesce(answered_at, now()), seen = seen and ${!changed}
    where id = ${id} and (answered_at is null or ${again}) returning id`;
  if (!saved) return fail(409, "Bu savolga allaqachon javob berilgan. Javobni ilovadagi Boshqaruv, Savol bo‘limida o‘zgartirish mumkin.");
  if (!changed) return;
  after(async () => {
    if (old.voice && old.voice.key !== voice?.key) await deleteFiles([old.voice.key]);
    const sent = await notify(old.user_id, `"${old.lesson}" darsidagi savolingizga ${old.answered_at ? "javob yangilandi" : "javob keldi"} 💬\n\nSavol: ${old.question}${r.text ? `\n\nJavob: ${r.text}` : ""}${
      voice ? `\n\n🎤 Ustoz ovozli javob berdi, uni ${r.voiceId ? "shu yerda yoki " : ""}ilovada eshiting.` : ""}`, { button: "Darsda ko‘rish", go: `savol-${old.lesson_id}` });
    if (sent && r.voiceId) await telegram("sendVoice", { chat_id: old.user_id, voice: r.voiceId }).catch((e) => console.warn("sendVoice:", e.message));
    await closePosts(id);
  });
}
