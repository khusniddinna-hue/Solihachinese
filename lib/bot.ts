import { botToken, webhookSecret } from "./auth";
import { db } from "./db";

class TelegramError extends Error {
  constructor(method: string, public code: number, description: string, public retryAfter = 0) {
    super(`Telegram ${method}: ${description}`);
  }
}

// TELEGRAM_API faqat sinovda: soxta Telegram serveri.
const API = process.env.TELEGRAM_API ?? "https://api.telegram.org";

export async function telegram<T = unknown>(method: string, body: object = {}): Promise<T> {
  const res = await fetch(`${API}/bot${botToken()}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const data = await res.json();
  if (!data.ok) throw new TelegramError(method, data.error_code, data.description, data.parameters?.retry_after);
  return data.result;
}

/** Botga yuborilgan faylni yuklab oladi (Telegram 20 MB gacha beradi). */
export async function telegramFile(id: string) {
  const { file_path } = await telegram<{ file_path: string }>("getFile", { file_id: id });
  const res = await fetch(`${API}/file/bot${botToken()}/${file_path}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Telegram file: ${res.status}`);
  return res.blob();
}

export const appUrl = () =>
  process.env.APP_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

type Hook = { url: string; allowed_updates?: string[] };
export const hookUrl = () => `${appUrl()}/api/telegram`;
export const getHook = () => telegram<Hook>("getWebhookInfo");
export const setHook = () =>
  telegram("setWebhook", { url: hookUrl(), secret_token: webhookSecret(), allowed_updates: ["message", "callback_query"] });

/** Chatdagi tugmalar ishlaydimi. Bot oldinroq, tugmalarsiz ulangan bo‘lsa, ulanishni o‘zi yangilaydi. */
export async function choicesWork() {
  try {
    const hook = await getHook();
    if (!appUrl() || hook.url !== hookUrl()) return false;
    if (!hook.allowed_updates?.includes("callback_query")) await setHook();
    return true;
  } catch (e) {
    console.warn("webhook:", (e as Error).message);
    return false;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** `go`: tugma ilovaning qaysi sahifasini ochadi (components/App.tsx dagi startRoute). */
type Link = { button?: string; go?: string; choices?: { text: string; callback_data: string }[]; onSent?: (messageId: number) => PromiseLike<unknown> };
// `choices`: chatning o‘zida bosiladigan tugmalar, javobini app/api/telegram qabul qiladi.

/** Hech qachon xato bermaydi: o‘quvchi botni ochmagan yoki bloklagan bo‘lsa, unga boshqa ommaviy xabar yuborilmaydi. */
export async function notify(chatId: string, text: string, { button = "Ilovani ochish", go, choices, onSent }: Link = {}) {
  const url = appUrl() && `${appUrl()}/${go ? `?go=${go}` : ""}`;
  const keyboard = [...(choices ? [choices] : []), ...(url ? [[{ text: button, web_app: { url } }]] : [])];
  const send = () => telegram<{ message_id: number }>("sendMessage", {
    chat_id: chatId, text,
    ...(keyboard.length && { reply_markup: { inline_keyboard: keyboard } }),
  });
  try {
    const sent = await send().catch(async (e) => {
      if (!(e instanceof TelegramError) || e.code !== 429) throw e;
      await sleep(Math.min(e.retryAfter, 30) * 1000);
      return send();
    });
    await onSent?.(sent.message_id);
    return true;
  } catch (e) {
    console.warn("notify:", (e as Error).message);
    if (e instanceof TelegramError && (e.code === 403 || /chat not found/i.test(e.message)))
      await db()`update users set bot_blocked = true where id = ${chatId}`.catch(console.error);
    return false;
  }
}

/** Ko‘p odamga yuborish: Telegram soniyasiga 30 tagacha xabarga ruxsat beradi. `ref` bir odamga ikki marta yuborilmaydi. */
export async function broadcast(ref: string, list: ({ id: string; text: string } & Link)[]) {
  const sql = db();
  let sent = 0;
  for (let i = 0; i < list.length; i += 20) {
    const started = Date.now();
    const chunk = list.slice(i, i + 20);
    const claimed = await sql`insert into bot_log ${sql(chunk.map((m) => ({ user_id: m.id, ref })))} on conflict do nothing returning user_id::text`;
    const fresh = new Set(claimed.map((r) => r.user_id));
    const results = await Promise.all(chunk.filter((m) => fresh.has(m.id)).map((m) => notify(m.id, m.text, m)));
    sent += results.filter(Boolean).length;
    if (i + 20 < list.length) await sleep(Math.max(0, 1000 - (Date.now() - started)));
  }
  return sent;
}
