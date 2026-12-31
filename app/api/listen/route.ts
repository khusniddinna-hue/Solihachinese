import { HttpError } from "@/lib/auth";
import { db } from "@/lib/db";
import { text, userRoute } from "@/lib/route";
import { voiceKey } from "@/lib/voice";
import { TODAY } from "@/lib/xp";

/** Oxirigacha yangragan ovozlar (lib/listens.ts). Ball bermaydi va ketma-ket kunga ta’sir qilmaydi. O‘qituvchining o‘zi eshitgani sanalmaydi. */
export const POST = userRoute(async ({ req, user }) => {
  const { items } = await req.json();
  if (!Array.isArray(items) || items.length > 100) throw new HttpError(400, "Noto‘g‘ri so‘rov.");
  if (user.role === "admin") return;
  const rows = items.map((i) => {
    const hanzi = text(i?.hanzi, 500), pinyin = text(i?.pinyin, 500);
    return { key: voiceKey(hanzi, pinyin), hanzi, pinyin, teacher: !!i?.teacher, practice: !!i?.practice, count: Math.min(100, Math.max(1, Math.trunc(Number(i?.count)) || 1)) };
  }).filter((r) => r.hanzi);
  if (!rows.length) return;
  const sql = db();
  await sql.begin(async (tx) => {
    // Faqat darslarda bor so‘z, misol va iboralar yoziladi.
    const added = await tx`
      insert into listens (user_id, day, key, teacher, practice, count)
      select ${user.id}, ${TODAY()}, key, teacher, practice, sum(count)
      from jsonb_to_recordset(${JSON.stringify(rows)}::text::jsonb) as r(key text, hanzi text, pinyin text, teacher boolean, practice boolean, count int)
      where exists (select 1 from words w where (trim(w.hanzi), trim(w.pinyin)) = (r.hanzi, r.pinyin) or (trim(w.example), trim(w.example_pinyin)) = (r.hanzi, r.pinyin))
        or exists (select 1 from lessons l where strpos(l.body, r.hanzi) > 0 and strpos(l.body, r.pinyin) > 0)
      group by key, teacher, practice
      on conflict (user_id, day, key, teacher, practice) do update set count = listens.count + excluded.count returning 1`;
    if (added.length) await tx`insert into study_days (user_id, day) values (${user.id}, ${TODAY()}) on conflict do nothing`;
  });
});
