import { notify } from "./bot";
import { db } from "./db";
import type { Access, User } from "./types";

/** Ilovaga kira oladimi. O‘qituvchiga ruxsat kerak emas. */
export const canEnter = (user: User) => user.role === "admin" || user.access === "approved";

export const nameOf = (u: { first_name: string; last_name: string }) => `${u.first_name} ${u.last_name}`.trim() || "Ismsiz";

/**
 * O‘qituvchining qarori. `pendingOnly`: botdagi eski tugma keyin o‘zgargan qarorni almashtirib yubormasin.
 * `changed` false bo‘lsa, hech narsa o‘zgarmagan, `access` esa hozirgi holat.
 */
export async function decide(id: string, allow: boolean, pendingOnly = false) {
  const access: Access = allow ? "approved" : "denied";
  const sql = db();
  const [row] = await sql<{ first_name: string; last_name: string; before: Access }[]>`
    with old as (select id, access from users where id = ${id} for update)
    update users u set access = ${access} from old
    where u.id = old.id and u.role = 'student' and old.access <> ${access} ${pendingOnly ? sql`and old.access = 'pending'` : sql``}
    returning u.first_name, u.last_name, old.access as before`;
  if (!row) {
    const [now] = await sql<{ first_name: string; last_name: string; access: Access }[]>`select first_name, last_name, access from users where id = ${id}`;
    return now && { ...now, changed: false };
  }
  if (allow) await notify(id, "Sizga ilovaga kirish uchun ruxsat berildi ✅\n\nDarslarni boshlashingiz mumkin!", { button: "Darslarni boshlash" });
  else if (row.before === "pending") await notify(id, "Ilovaga kirish so‘rovingiz tasdiqlanmadi.\n\nSavolingiz bo‘lsa, o‘qituvchingizga yozing.");
  return { first_name: row.first_name, last_name: row.last_name, access, changed: true };
}
