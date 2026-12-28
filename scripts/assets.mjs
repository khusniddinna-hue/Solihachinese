// Talaffuz (mp3) va iyeroglif chiziqlari (stroke) fayllarini npm paketlaridan public/ ga tayyorlaydi.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const SHARDS = 512; // lib/strokes.ts bilan bir xil bo'lishi shart

if (!existsSync("public/pinyin/ma1.mp3")) {
  cpSync("node_modules/@hanzikite/pinyin-mp3/mp3", "public/pinyin", { recursive: true });
}
const syllables = [
  ...new Set(readdirSync("public/pinyin").filter((f) => f.endsWith(".mp3")).map((f) => f.replace(/\d\.mp3$/, ""))),
].sort();
writeFileSync("lib/syllables.json", JSON.stringify(syllables));
// Qaysi bo'g'inning qaysi ohangi yozilgan: {"ma":"1234"}. Ohang mashqi faqat bor yozuvlardan foydalanadi.
const tones = {};
for (const [, name, tone] of readdirSync("public/pinyin").sort().map((f) => f.match(/^(.+)(\d)\.mp3$/)).filter(Boolean)) tones[name] = (tones[name] ?? "") + tone;
writeFileSync("lib/tones.json", JSON.stringify(tones));

// Sertifikat rasmi uchun shriftlar (app/api/certificates/[code])
for (const set of ["latin", "latin-ext", "cyrillic"]) for (const weight of [400, 700])
  cpSync(`node_modules/@fontsource/onest/files/onest-${set}-${weight}-normal.woff`, `public/fonts/onest-${set}-${weight}.woff`);

if (!existsSync(`public/strokes/${SHARDS - 1}.json`)) {
  const dir = "node_modules/hanzi-writer-data";
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const file of readdirSync(dir)) {
    const char = file.replace(/\.json$/, "");
    if (!file.endsWith(".json") || [...char].length !== 1 || char.codePointAt(0) < 0x2e80) continue;
    shards[char.codePointAt(0) % SHARDS][char] = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
  }
  mkdirSync("public/strokes", { recursive: true });
  shards.forEach((s, i) => writeFileSync(`public/strokes/${i}.json`, JSON.stringify(s)));
}
