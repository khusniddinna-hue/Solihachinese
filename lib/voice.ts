// Dars matnidagi iboralar va misol gaplarning ovozi matnning o‘ziga bog‘lanadi: matn o‘zgarsa, eski ovoz ishlatilmaydi.
const letters = (s: string) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
export const voiceKey = (hanzi: string, pinyin: string) => `${letters(hanzi)}|${letters(pinyin)}`;

/** "汉字 | pinyin | tarjima" qatori; boshqa qatorlar uchun null. */
export function parsePhrase(line: string) {
  if (/^(- |## )/.test(line)) return null;
  const cells = line.split("|").map((s) => s.trim());
  return cells.length === 3 ? { hanzi: cells[0], pinyin: cells[1], translation: cells[2] } : null;
}

export const phrasesOf = (body: string) =>
  body.split("\n").map((s) => parsePhrase(s.trim())).filter((p) => p !== null && !!p.hanzi) as NonNullable<ReturnType<typeof parsePhrase>>[];
