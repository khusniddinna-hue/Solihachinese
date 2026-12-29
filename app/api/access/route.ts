import { after } from "next/server";
import { choicesWork, notify } from "@/lib/bot";
import { db } from "@/lib/db";
import { nameOf } from "@/lib/entry";
import { guestRoute } from "@/lib/route";

/** Yangi odam kirishga ruxsat so‘raydi. So‘rov bir marta yuboriladi, rad etilgan odam qayta so‘ray olmaydi. */
export const POST = guestRoute(async ({ user }) => {
  const sql = db();
  const [asked] = await sql`update users set access = 'pending' where id = ${user.id} and role = 'student' and access = 'new' returning id`;
  if (!asked) return;
  after(async () => {
    const teachers = await sql<{ id: string }[]>`select id::text from users where role = 'admin' and notify and not bot_blocked`;
    if (!teachers.length) return;
    const choices = await choicesWork()
      ? [{ text: "✅ Ruxsat berish", callback_data: `access:ok:${user.id}` }, { text: "❌ Rad etish", callback_data: `access:no:${user.id}` }] : undefined;
    const text = `${nameOf(user)}${user.username ? ` (@${user.username})` : ""} ilovaga kirishga ruxsat so‘rayapti.`;
    await Promise.all(teachers.map((t) => notify(t.id, text, { button: "Boshqaruvda ochish", go: "ruxsat", choices })));
  });
});
