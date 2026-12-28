import { freeLessons, getSettings, hasAccess, inGroup } from "@/lib/access";
import { HttpError, signFile } from "@/lib/auth";
import { db } from "@/lib/db";
import { assertLesson } from "@/lib/lessons";
import { intParam, userRoute } from "@/lib/route";
import { PRACTICE_KINDS, type PracticeWord, type Word } from "@/lib/types";
import { award, TODAY } from "@/lib/xp";

/** Mashq so‘zlari: bitta darsniki yoki o‘tilgan darslardan aralash. `pool` test variantlari uchun. */
export const GET = userRoute(async ({ req, user }) => {
  const param = new URL(req.url).searchParams.get("lesson");
  const lesson = param === null ? null : intParam(param);
  if (lesson !== null) await assertLesson(lesson, user);
  const sql = db();
  const settings = await getSettings();
  // Hali hech bir dars o‘tilmagan bo‘lsa, birinchi dars so‘zlari beriladi (u obunasiz ham ochiq bo‘lsa).
  const mixed = await sql<Word[]>`
    with open as (
      select l.id, p.viewed_at is not null as viewed, row_number() over (order by u.position, u.id, l.position, l.id) as n,
        ${hasAccess(user, settings) ? sql`true` : sql`l.id in (${freeLessons(settings)})`} as allowed
      from lessons l join units u on u.id = l.unit_id and u.published and ${inGroup(user)}
      left join lesson_progress p on p.lesson_id = l.id and p.user_id = ${user.id}
      where l.published and exists (select 1 from words w where w.lesson_id = l.id)
    )
    select w.id, w.hanzi, w.pinyin, w.translation, w.audio from words w join open o on o.id = w.lesson_id
    where o.viewed or (o.n = 1 and o.allowed and not exists (select 1 from open where viewed))
    order by random() limit 60`;
  const own = lesson === null ? mixed
    : await sql<Word[]>`select id, hanzi, pinyin, translation, audio from words where lesson_id = ${lesson} order by position, id`;
  const plain = ({ id, hanzi, pinyin, translation }: Word): PracticeWord => ({ id, hanzi, pinyin, translation, audio: null });
  return { words: own.map((w) => ({ ...plain(w), audio: w.audio && signFile(w.audio) })), pool: lesson === null ? [] : mixed.map(plain) };
});

// Har bir mashq turi uchun ball kuniga bir marta beriladi.
export const POST = userRoute(async ({ req, user }) => {
  const { kind } = await req.json();
  if (!PRACTICE_KINDS.includes(kind)) throw new HttpError(400, "Noto‘g‘ri so‘rov.");
  const [{ today }] = await db()`select ${TODAY()}::text as today`;
  return award(user.id, `practice:${kind}:${today}`, 5);
});
