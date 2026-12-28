import { HttpError } from "./auth";
import { db } from "./db";
import type { User } from "./types";

export type Settings = {
  paid: boolean; free_lessons: number; card_number: string; card_holder: string; click: boolean; payme: boolean;
};

export async function getSettings() {
  const [row] = await db()<Settings[]>`select paid, free_lessons, card_number, card_holder, click, payme from settings where id = 1`;
  return row;
}

/** O‘qituvchi hamma guruhning bo‘limlarini ko‘radi, shuning uchun uning o‘z guruhi hisobga olinmaydi. */
export const groupOf = (user: User) => (user.role === "admin" ? null : user.group_id);

/** Bo‘lim (units u) shu foydalanuvchiga ko‘rinadimi: hammaga ochiq yoki o‘z guruhiniki. */
export const inGroup = (user: User) =>
  user.role === "admin" ? db()`true` : db()`(u.group_id is null or u.group_id = ${user.group_id}::int)`;

/** Pullik rejim o‘chiq bo‘lsa, hamma darslar ochiq. */
export const hasAccess = (user: User, s: Settings) =>
  user.role === "admin" || !s.paid || (!!user.paid_until && new Date(user.paid_until) > new Date());

/** Obunasiz ham ochiq turadigan darslar: umumiy bo‘limlardagi birinchi N ta dars. */
export const freeLessons = (s: Settings) => db()`
  select l.id from lessons l join units u on u.id = l.unit_id
  where l.published and u.published and u.group_id is null
  order by u.position, u.id, l.position, l.id limit ${s.free_lessons}`;

export async function assertAccess(lessonId: number, user: User) {
  const settings = await getSettings();
  if (hasAccess(user, settings)) return;
  const [free] = await db()`select 1 from (${freeLessons(settings)}) f where f.id = ${lessonId}`;
  if (!free) throw new HttpError(402, "Bu dars obuna bilan ochiladi. Bosh sahifadagi \"Obuna\" bo‘limiga kiring.");
}
