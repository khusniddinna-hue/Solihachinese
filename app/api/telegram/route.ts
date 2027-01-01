import { answerAsk, findAsk, MAX_ANSWER } from "@/lib/asks";
import { HttpError, webhookSecret } from "@/lib/auth";
import { appUrl, telegram, telegramFile } from "@/lib/bot";
import { db } from "@/lib/db";
import { decide, nameOf } from "@/lib/entry";
import { saveFile } from "@/lib/storage";

export const maxDuration = 60; // ovozli javobni Telegram’dan olib, omborga yozish

type Callback = { id: string; from: { id: number; first_name: string }; data?: string; message?: { message_id: number; chat: { id: number } } };

type Message = {
  message_id: number; chat: { id: number; type: string }; from: { id: number; first_name: string }; text?: string;
  voice?: { file_id: string; duration: number; file_size?: number }; reply_to_message?: { message_id: number };
};
const MAX_VOICE = 4 * 1024 * 1024; // lib/storage.ts dagi chegara
const isTeacher = async (id: number) => !!(await db()`select 1 from users where id = ${id} and role = 'admin'`).length;

/** "Javob yozish" bosildi: bot javob maydonini ochadigan xabar yuboradi, unga yozilgani savolning javobi bo‘ladi. */
async function onAskButton(q: Callback, id: number) {
  const answer = (text?: string) => telegram("answerCallbackQuery", { callback_query_id: q.id, text });
  if (!(await isTeacher(q.from.id))) return answer("Bu tugma faqat o‘qituvchi uchun.");
  const ask = await findAsk(id);
  if (!ask) return answer("Bu savol o‘chirilgan.");
  if (ask.answered_at) return answer("Bu savolga allaqachon javob berilgan.");
  await answer();
  const { message_id } = await telegram<{ message_id: number }>("sendMessage", {
    chat_id: q.from.id, text: `${nameOf(ask)}ga javobingizni matn yoki ovoz bilan yuboring.\n\n❓ ${ask.question}`,
    reply_markup: { force_reply: true, input_field_placeholder: "Javobingiz" },
  });
  await db()`insert into ask_posts (chat_id, message_id, ask_id, prompt) values (${q.from.id}, ${message_id}, ${id}, true) on conflict do nothing`;
}

/** Javob berilgach chiqadigan "Hammaga ko‘rsatish" tugmasi. */
async function onShare(q: Callback, id: number) {
  const answer = (text: string) => telegram("answerCallbackQuery", { callback_query_id: q.id, text });
  if (!(await isTeacher(q.from.id))) return answer("Bu tugma faqat o‘qituvchi uchun.");
  const [row] = await db()`update asks set shared = true where id = ${id} and answered_at is not null returning id`;
  if (!row) return answer("Bu savol o‘chirilgan.");
  await answer("Hammaga ochildi");
  if (q.message) await telegram("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: "✅ Javob yuborildi.\n\nSavol va javob dars ostida hammaga ko‘rinadi, o‘quvchining ismi yozilmaydi." });
}

/** O‘qituvchining botga yozgan xabari: savol xabariga javob bo‘lsa, o‘quvchiga yetkaziladi. */
async function onTeacherMessage(m: Message) {
  const sql = db();
  const say = (text: string, buttons?: { text: string; callback_data: string }[]) => telegram("sendMessage", { chat_id: m.chat.id, text, ...(buttons && { reply_markup: { inline_keyboard: [buttons] } }), reply_parameters: { message_id: m.message_id, allow_sending_without_reply: true } });
  const [post] = m.reply_to_message ? await sql<{ ask_id: number }[]>`select ask_id from ask_posts where chat_id = ${m.chat.id} and message_id = ${m.reply_to_message.message_id}` : [];
  if (!post) {
    const [first] = await sql`select id, count(*) over ()::int as n from asks where answered_at is null order by id limit 1`;
    if (first) await say("Qaysi savolga javob berayotganingizni bilolmadim, shuning uchun bu xabar hech kimga yuborilmadi. Avval savol ostidagi \"Javob yozish\" tugmasini bosing, keyin yozing.",
      [{ text: first.n === 1 ? "✍️ Kutayotgan savol" : `✍️ Birinchi savol (${first.n} tadan)`, callback_data: `ask:${first.id}` }]);
    return;
  }
  const text = m.text?.trim() ?? "";
  if (!text && !m.voice) return say("Faqat matn yoki ovozli xabar yuborish mumkin. Javob yuborilmadi.");
  if (text.length > MAX_ANSWER) return say(`Javob juda uzun (ko‘pi bilan ${MAX_ANSWER} belgi). Qisqartirib, qayta yuboring.`);
  if ((m.voice?.file_size ?? 0) > MAX_VOICE) return say("Ovoz juda uzun. Qisqaroq qilib, qayta yuboring.");
  const ask = await findAsk(post.ask_id);
  if (ask?.answered_at) return say("Bu savolga allaqachon javob berilgan, shuning uchun yangisi yuborilmadi. Javobni ilovadagi Boshqaruv, Savol bo‘limida o‘zgartirish mumkin.");
  try {
    const voice = m.voice ? await saveFile("answers", new File([await telegramFile(m.voice.file_id)], "ovoz", { type: "audio/ogg" })) : null;
    await answerAsk(post.ask_id, String(m.from.id), { text, voice, voiceId: m.voice?.file_id });
    await say(`✅ Javobingiz ${nameOf(ask)}ga yuborildi.`, [{ text: "👥 Dars ostida hammaga ko‘rsatish", callback_data: `share:${post.ask_id}` }]);
  } catch (e) {
    if (!(e instanceof HttpError)) console.error(e);
    await say(e instanceof HttpError ? e.message : "Javob yuborilmadi. Birozdan keyin qayta urinib ko‘ring.");
  }
}

/** O‘qituvchi chatdagi "Ruxsat berish" yoki "Rad etish" tugmasini bosdi. */
async function onChoice(q: Callback) {
  const ask = q.data?.match(/^ask:(\d{1,9})$/)?.[1];
  if (ask) return onAskButton(q, Number(ask));
  const share = q.data?.match(/^share:(\d{1,9})$/)?.[1];
  if (share) return onShare(q, Number(share));
  const [, choice, id] = q.data?.match(/^access:(ok|no):(\d{1,18})$/) ?? [];
  const answer = (text: string) => telegram("answerCallbackQuery", { callback_query_id: q.id, text });
  if (!id) return answer("Bu tugma eskirgan.");
  if (!(await isTeacher(q.from.id))) return answer("Bu tugma faqat o‘qituvchi uchun.");
  const r = await decide(id, choice === "ok", true);
  if (!r) return answer("O‘quvchi topilmadi.");
  const state = r.access === "approved" ? "✅ Ruxsat berildi" : "❌ Ruxsat berilmadi";
  await answer(r.changed ? state : `Bu so‘rov avvalroq hal qilingan. ${state}`);
  if (q.message) await telegram("editMessageText", {
    chat_id: q.message.chat.id, message_id: q.message.message_id,
    text: `${nameOf(r)}\n${state}${r.changed ? ` (${q.from.first_name})` : ""}\n\nQarorni ilovadagi Boshqaruv, O‘quvchi bo‘limida o‘zgartirish mumkin.`,
  });
}

// Botga /start yozilganda salomlashadi va ilova tugmasini yuboradi.
export async function POST(req: Request) {
  if (req.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret()) return new Response(null, { status: 401 });
  const update = await req.json();
  if (update.callback_query) await onChoice(update.callback_query).catch((e) => console.error(e));
  const message = update.message;
  if (message?.chat?.type === "private" && message.text?.startsWith("/start")) {
    // t.me/bot?start=KOD havolasi (do‘st yoki guruh taklifi): kod ilova manziliga qo‘shib yuboriladi.
    const code = message.text.match(/^\/start ([rg]\w{1,40})$/)?.[1];
    try {
      await telegram("sendMessage", {
        chat_id: message.chat.id,
        text: `Salom, ${message.from.first_name}! 你好 👋\n\nXitoy tili darslari, so‘z kartochkalari va testlar shu yerda. Boshlash uchun tugmani bosing.`,
        reply_markup: { inline_keyboard: [[{ text: "Darslarni boshlash", web_app: { url: code ? `${appUrl()}/?invite=${code}` : appUrl() } }]] },
      });
    } catch (e) {
      console.error(e);
    }
  } else if (message?.chat?.type === "private" && (await isTeacher(message.from.id))) await onTeacherMessage(message).catch((e) => console.error(e));
  return Response.json({ ok: true });
}
