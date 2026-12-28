import { MARKS, markTone, parsePinyin } from "./speech";
import tones from "./tones.json";
import type { PracticeWord } from "./types";

export type Choice = {
  title: string; options: string[]; answer: number; note: string; pinyin: string;
  /** Bor bo‘lsa so‘z o‘zi aytiladi, bo‘lmasa bo‘g‘in yozuvi. */
  word?: PracticeWord;
  /** pinyin variantlarni javobdan keyin bosib eshitish mumkin */
  kind: "syllable" | "pinyin" | "hanzi" | "text";
};

const ROUND = 10;
const TONES = tones as Record<string, string>;
export const TONE_NOTES = ["baland va tekis", "pastdan yuqoriga ko‘tariladi", "avval pasayadi, keyin biroz ko‘tariladi", "yuqoridan pastga keskin tushadi"];
const COMMON = ["ma", "ba", "da", "shi", "yi", "wu", "mi", "fei", "tang", "yu", "hao", "li"];

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const hanCount = (s: string) => (s.match(/\p{Script=Han}/gu) ?? []).length;
const mix = (right: string, wrong: string[]) => { const options = shuffle([right, ...wrong]); return { options, answer: options.indexOf(right) }; };

/** Aytilishi: ikkita 3-ohang ketma-ket kelsa, birinchisi 2-ohangga aylanadi. */
const spoken = (list: number[]) => list.map((t, i) => (t === 3 && list[i + 1] === 3 ? 2 : t)).join("");

function toneWord(word: PracticeWord): Choice | null {
  const list = parsePinyin(word.pinyin);
  // 不 va 一 ohangi gapda o‘zgaradi, yozuvi esa har xil: bunday so‘z chalg‘itadi.
  if (list.length !== 2 || hanCount(word.hanzi) !== 2 || /[不一]/.test(word.hanzi)) return null;
  if (!word.audio && list.some((s) => s.tone < 5 && !TONES[s.name]?.includes(String(s.tone)))) return null;
  const real = list.map((s) => s.tone);
  const seen = new Set([spoken(real)]);
  const wrong: string[] = [];
  const any = (t: number) => (t === 5 ? [5] : [1, 2, 3, 4]);
  for (const pair of shuffle(any(real[0]).flatMap((a) => any(real[1]).map((b) => [a, b])))) {
    if (seen.has(spoken(pair)) || wrong.length === 3) continue;
    seen.add(spoken(pair));
    const marks = pair.filter((t) => t < 5);
    let i = 0;
    wrong.push([...word.pinyin.normalize("NFC")].map((c) => {
      const mark = MARKS[c.toLowerCase()];
      if (!mark) return c;
      const next = markTone(mark[0], marks[i++]);
      return c === c.toLowerCase() ? next : next.toUpperCase();
    }).join(""));
  }
  if (!wrong.length) return null;
  const rule = real[0] === 3 && real[1] === 3 ? " Ikkita 3-ohang yonma-yon kelgani uchun birinchisi 2-ohangdek aytiladi." : "";
  return { title: "So‘z qaysi ohanglarda aytildi?", ...mix(word.pinyin.normalize("NFC"), wrong), kind: "pinyin", word, pinyin: word.pinyin, note: `${word.hanzi} (${word.pinyin}): ${word.translation}.${rule}` };
}

export function toneRound(words: PracticeWord[]): Choice[] {
  const pairs = shuffle(words).map(toneWord).filter((c) => c !== null).slice(0, 4);
  const full = (n: string) => ["1", "2", "3", "4"].every((t) => TONES[n]?.includes(t));
  const own = shuffle([...new Set(words.flatMap((w) => parsePinyin(w.pinyin).map((s) => s.name)))].filter(full));
  const names = [...new Set([...own, ...shuffle(COMMON)])];
  const order = [...shuffle([1, 2, 3, 4]), ...shuffle([1, 2, 3, 4]), ...shuffle([1, 2, 3, 4])];
  const single = Array.from({ length: ROUND - pairs.length }, (_, i): Choice => {
    const options = [1, 2, 3, 4].map((t) => markTone(names[i], t));
    const tone = order[i];
    return { title: "Qaysi ohangni eshitdingiz?", options, answer: tone - 1, kind: "syllable", pinyin: options[tone - 1], note: `${tone}-ohang: ${TONE_NOTES[tone - 1]}.` };
  });
  return [...single, ...pairs];
}

const sound = (w: PracticeWord) => w.pinyin.normalize("NFC").toLowerCase().replace(/[^\p{L}]/gu, "");

export function listenRound(words: PracticeWord[], pool: PracticeWord[]): Choice[] {
  const all = [...words, ...pool];
  return shuffle(words).slice(0, ROUND).flatMap((word, i): Choice[] => {
    const field = i % 2 ? "translation" : "hanzi";
    // Bir xil eshitiladigan so‘zlar (他 va 她) variantlarda birga chiqmaydi.
    const wrong = [...new Set(shuffle(all).filter((w) => sound(w) !== sound(word) && w.hanzi !== word.hanzi && w.translation !== word.translation).map((w) => w[field]))].slice(0, 3);
    if (!wrong.length) return [];
    return [{ title: i % 2 ? "Eshitgan so‘zingiz nimani anglatadi?" : "Qaysi so‘zni eshitdingiz?", ...mix(word[field], wrong), kind: i % 2 ? "text" : "hanzi", word, pinyin: word.pinyin, note: `${word.hanzi} (${word.pinyin}): ${word.translation}.` }];
  });
}
