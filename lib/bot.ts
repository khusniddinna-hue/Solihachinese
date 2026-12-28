import { botToken } from "./auth";

export async function telegram<T = unknown>(method: string, body: object = {}): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${botToken()}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description}`);
  return data.result;
}

export const appUrl = () =>
  process.env.APP_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

/** Xabar yuborish ixtiyoriy: o‘quvchi botni ochmagan bo‘lsa, Telegram rad etadi va bu xato emas. */
export async function notify(chatId: string, text: string) {
  const url = appUrl();
  try {
    await telegram("sendMessage", {
      chat_id: chatId, text,
      ...(url && { reply_markup: { inline_keyboard: [[{ text: "Ilovani ochish", web_app: { url } }]] } }),
    });
  } catch (e) {
    console.warn("notify:", (e as Error).message);
  }
}
