import syllables from "./syllables.json";

const SYLLABLES = new Set(syllables);
const MARKS: Record<string, [string, number]> = {};
for (const [base, marked] of Object.entries({ a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", v: "ǖǘǚǜ" }))
  [...marked].forEach((c, i) => (MARKS[c] = [base, i + 1]));

type Syllable = { name: string; tone: number };

/** "nǐ hǎo" -> [{ni,3},{hao,3}]; ohang belgisi bo‘lmasa tone = 5 (neytral). */
export function parsePinyin(pinyin: string): Syllable[] {
  const out: Syllable[] = [];
  for (const chunk of pinyin.toLowerCase().normalize("NFC").split(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+/)) {
    const letters = [...chunk].map((c) => (MARKS[c] ? MARKS[c] : [c === "ü" ? "v" : c, 0])) as [string, number][];
    out.push(...(segment(letters) ?? []));
  }
  return out;
}

function segment(letters: [string, number][]): Syllable[] | null {
  if (!letters.length) return [];
  for (let n = Math.min(6, letters.length); n > 0; n--) {
    const part = letters.slice(0, n);
    const tones = part.filter(([, t]) => t);
    const name = part.map(([c]) => c).join("").replace("v", "uu"); // fayllarda ü = uu
    if (tones.length > 1 || !SYLLABLES.has(name)) continue;
    const next = letters[n]?.[0];
    // Qoida: unli bilan boshlangan bo‘g‘in oldida apostrof turadi, demak keyingi bo‘g‘in undosh bilan boshlanadi.
    if (next && "aeiouv".includes(next)) continue;
    const rest = segment(letters.slice(n));
    if (rest) return [{ name, tone: tones[0]?.[1] ?? 5 }, ...rest];
  }
  return null;
}

let ctx: AudioContext | null = null;
let current: { stop(): void }[] = [];
const buffers = new Map<string, Promise<AudioBuffer | null>>();

const load = (file: string) => {
  if (!buffers.has(file))
    buffers.set(file, fetch(`/pinyin/${file}.mp3`).then(async (r) => (r.ok ? ctx!.decodeAudioData(await r.arrayBuffer()) : null)).catch(() => null));
  return buffers.get(file)!;
};

async function loadSyllable({ name, tone }: Syllable) {
  const order = tone === 5 ? [4, 1, 3, 2] : [tone, 1, 4, 2, 3];
  for (const t of order) {
    const buffer = await load(`${name}${t}`);
    if (buffer) return buffer;
  }
  return null;
}

/** Yozuv boshi va oxiridagi sukunatni kesadi. */
function bounds(buffer: AudioBuffer) {
  const data = buffer.getChannelData(0);
  let a = 0, b = data.length - 1;
  while (a < b && Math.abs(data[a]) < 0.015) a++;
  while (b > a && Math.abs(data[b]) < 0.015) b--;
  return [a / buffer.sampleRate, b / buffer.sampleRate];
}

async function speakSyllables(pinyin: string) {
  const list = parsePinyin(pinyin);
  list.forEach((s, i) => { if (s.tone === 3 && list[i + 1]?.tone === 3) s.tone = 2; });
  ctx ??= new AudioContext();
  await ctx.resume();
  const loaded = await Promise.all(list.map(loadSyllable));
  let at = ctx.currentTime + 0.03;
  loaded.forEach((buffer, i) => {
    if (!buffer) return;
    const [from, to] = bounds(buffer);
    const neutral = list[i].tone === 5;
    const length = (to - from) * (neutral ? 0.55 : 1);
    const src = ctx!.createBufferSource(), gain = ctx!.createGain();
    src.buffer = buffer;
    gain.gain.setValueAtTime(neutral ? 0.6 : 1, at);
    gain.gain.setValueAtTime(neutral ? 0.6 : 1, at + length * 0.8);
    gain.gain.linearRampToValueAtTime(0, at + length);
    src.connect(gain).connect(ctx!.destination);
    src.start(at, from, length);
    current.push(src);
    at += length * 0.94;
  });
}

const chineseVoice = () =>
  typeof speechSynthesis === "undefined" ? undefined : speechSynthesis.getVoices().find((v) => /^(zh|cmn)[-_]?(CN|Hans)?/i.test(v.lang) && !/HK|TW/i.test(v.lang));

let player: HTMLAudioElement | null = null;

/** Yangrayotgan ovozni to‘xtatadi. */
export function hush() {
  player?.pause();
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  current.forEach((s) => { try { s.stop(); } catch {} });
  current = [];
}

/** Tartib: o‘qituvchi yozgan audio, telefonning xitoycha ovozi, bo‘g‘inma-bo‘g‘in yozuvlar. */
export function speak(word: { hanzi: string; pinyin: string; audio?: string | null }) {
  hush();
  if (word.audio) {
    player = new Audio(word.audio);
    player.play().catch(() => speakSyllables(word.pinyin));
    return;
  }
  const voice = chineseVoice();
  if (voice) {
    const u = new SpeechSynthesisUtterance(word.hanzi);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.8;
    speechSynthesis.speak(u);
    return;
  }
  speakSyllables(word.pinyin).catch(() => {});
}

const RATE = 24000;

/** Yozuvni WAV qiladi (Android’da yozilgani iPhone’da ham eshitiladi), chetidagi sukunatni kesadi, ovoz balandligini tenglashtiradi. */
export async function cleanVoice(file: File): Promise<File> {
  let buffer: AudioBuffer;
  try {
    ctx ??= new AudioContext();
    buffer = await ctx.decodeAudioData(await file.arrayBuffer());
  } catch { return file; }
  if (buffer.duration > 30) return file;
  const [a, b] = bounds(buffer);
  if (b - a < 0.05) throw new Error("Ovoz eshitilmadi. Mikrofonga yaqinroq gapirib, qayta yozing.");
  const from = Math.max(0, a - 0.08), length = Math.min(buffer.duration, b + 0.2) - from;
  const off = new OfflineAudioContext(1, Math.ceil(length * RATE), RATE);
  const src = off.createBufferSource();
  src.buffer = buffer;
  src.connect(off.destination);
  src.start(0, from, length);
  const data = (await off.startRendering()).getChannelData(0);
  const gain = Math.min(6, 0.9 / data.reduce((m, v) => Math.max(m, Math.abs(v)), 0.01));
  const view = new DataView(new ArrayBuffer(44 + data.length * 2));
  const ascii = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  ascii(0, "RIFF"); view.setUint32(4, 36 + data.length * 2, true); ascii(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  ascii(36, "data"); view.setUint32(40, data.length * 2, true);
  data.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v * gain)) * 32767, true));
  return new File([view], "ovoz.wav", { type: "audio/wav" });
}
