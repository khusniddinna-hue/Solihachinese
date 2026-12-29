import { webhookSecret } from "@/lib/auth";
import { appUrl, telegram } from "@/lib/bot";
import { db } from "@/lib/db";
import { decide, nameOf } from "@/lib/entry";

type Callback = { id: string; from: { id: number; first_name: string }; data?: string; message?: { message_id: number; chat: { id: number } } };

/** O‘qituvchi chatdagi "Ruxsat berish" yoki "Rad etish" tugmasini bosdi. */
async function onChoice(q: Callback) {
  const [, choice, id] = q.data?.match(/^access:(ok|no):(\d{1,18})$/) ?? [];
  const answer = (text: string) => telegram("answerCallbackQuery", { callback_query_id: q.id, text });
  if (!id) return answer("Bu tugma eskirgan.");
  const [teacher] = await db()`select 1 from users where id = ${q.from.id} and role = 'admin'`;
  if (!teacher) return answer("Bu tugma faqat o‘qituvchi uchun.");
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
  }
  return Response.json({ ok: true });
}
