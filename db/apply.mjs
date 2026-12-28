// Bazani tayyorlaydi: jadvallar + (baza bo'sh bo'lsa) boshlang'ich darslar.
//   DATABASE_URL=postgres://...          npm run db   -> to'g'ridan-to'g'ri ulanadi
//   SUPABASE_PROJECT_REF=abc... npm run db            -> Supabase Management API orqali (kalitni proksi qo'shadi)
import { readFileSync } from "node:fs";
import { units } from "./content.mjs";

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const typo = (s) => s.replace(/([oOgG])'(?=\p{L})/gu, "$1‘").replace(/(\p{L})'(?=\p{L})/gu, "$1’");
const t = (s) => q(typo(s));

/** Har bir so'zdan bitta savol: navbat bilan "ma'nosi nima" va "qaysi iyeroglif". */
function wordQuestions(words, all) {
  return words.slice(0, 5).map((w, i) => {
    const col = i % 2 ? 0 : 2;
    const pool = [...words, ...all].filter((o, k, a) => o[0] !== w[0] && o[2] !== w[2] && a.findIndex((x) => x[col] === o[col]) === k);
    const others = [1, 3, 5].map((step) => pool[(i + step) % words.length] ?? pool[step]);
    const uniq = [...new Set(others)];
    for (const p of pool) if (uniq.length < 3 && !uniq.includes(p)) uniq.push(p);
    const answer = (i * 3 + words.length) % 4;
    const options = uniq.slice(0, 3).map((o) => o[col]);
    options.splice(answer, 0, w[col]);
    return [i % 2 ? `"${w[2]}" xitoycha qanday?` : `${w[0]} (${w[1]}) nimani anglatadi?`, options, answer, `${w[0]} (${w[1]}): ${w[2]}.`];
  });
}

function seedSql() {
  const all = units.flatMap((u) => u.lessons.flatMap((l) => l.words));
  const out = [];
  let lessonId = 0;
  units.forEach((u, ui) => {
    out.push(`insert into units (id, title, hanzi, position) values (${ui + 1}, ${t(u.title)}, ${q(u.hanzi)}, ${ui + 1});`);
    u.lessons.forEach((l, li) => {
      lessonId += 1;
      out.push(`insert into lessons (id, unit_id, title, hanzi, summary, body, homework, position) values (${lessonId}, ${ui + 1}, ${t(l.title)}, ${q(l.hanzi)}, ${t(l.summary)}, ${t(l.body)}, ${t(l.homework)}, ${li + 1});`);
      l.words.forEach((w, i) => out.push(`insert into words (lesson_id, hanzi, pinyin, translation, example, example_pinyin, example_translation, position) values (${lessonId}, ${q(w[0])}, ${q(w[1])}, ${t(w[2])}, ${q(w[3])}, ${q(w[4])}, ${t(w[5])}, ${i});`));
      [...l.questions, ...wordQuestions(l.words, all)].forEach(([prompt, options, answer, note], i) =>
        out.push(`insert into questions (lesson_id, prompt, options, answer, explanation, position) values (${lessonId}, ${t(prompt)}, ${q(JSON.stringify(options.map(typo)))}::jsonb, ${answer}, ${t(note.replaceAll("**", ""))}, ${i});`));
    });
  });
  for (const table of ["units", "lessons"]) out.push(`select setval(pg_get_serial_sequence('${table}', 'id'), (select max(id) from ${table}));`);
  return `begin;\n${out.join("\n")}\ncommit;`;
}

async function connect() {
  if (process.env.DATABASE_URL) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, onnotice: () => {} });
    return { run: (text) => sql.unsafe(text), end: () => sql.end() };
  }
  const ref = process.env.SUPABASE_PROJECT_REF;
  if (!ref) throw new Error("DATABASE_URL yoki SUPABASE_PROJECT_REF kerak");
  return {
    end: async () => {},
    run: async (query) => {
      const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: "POST", body: JSON.stringify({ query }),
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN ?? "proxy"}` },
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
      return res.json();
    },
  };
}

const conn = await connect();
await conn.run(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const [{ n }] = await conn.run("select count(*)::int as n from units");
if (n === 0) {
  await conn.run(seedSql());
  console.log("Jadvallar va boshlang'ich darslar tayyor.");
} else console.log("Jadvallar yangilandi. Darslar bor, ularga tegilmadi.");
await conn.end();
