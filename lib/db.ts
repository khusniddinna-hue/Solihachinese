import postgres from "postgres";

declare global {
  var __sql: ReturnType<typeof postgres> | undefined;
}

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL sozlanmagan");
  // prepare:false — Supabase’ning "transaction pooler" rejimi uchun shart.
  return postgres(url, { prepare: false, max: 5, idle_timeout: 20 });
}

export function db() {
  return (globalThis.__sql ??= connect());
}
