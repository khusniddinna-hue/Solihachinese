import { heard } from "./listens";
import syllables from "./syllables.json";

const SYLLABLES = new Set(syllables);
export const MARKS: Record<string, [string, number]> = {};
const MARKED: Record<string, string> = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", v: "ǖǘǚǜ" };
for (const [base, marked] of Object.entries(MARKED))
  [...marked].forEach((c, i) => (MARKS[c] = [base, i + 1]));

/** Bo‘g‘inga ohang belgisini qo‘yadi: ("hao", 3) -> "hǎo". Belgi a yoki e ustiga, "ou" da o ustiga, aks holda oxirgi unliga tushadi. */
export function markTone(name: string, tone: number) {
  const s = name.replace("uu", "v");
  const at = s.search(/[ae]/) >= 0 ? s.search(/[ae]/) : s.includes("ou") ? s.indexOf("o") : s.search(/[iouv][^iouv]*$/);
  return (s.slice(0, at) + MARKED[s[at]][tone - 1] + s.slice(at + 1)).replace("v", "ü");
}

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

type Clip = { buffer: AudioBuffer; at: number; from: number; length: number; volume: number };

/** So‘zning bo‘g‘in yozuvlari va har biri qachon boshlanishi. */
async function syllableClips(pinyin: string): Promise<Clip[]> {
  const list = parsePinyin(pinyin);
  list.forEach((s, i) => { if (s.tone === 3 && list[i + 1]?.tone === 3) s.tone = 2; });
  ctx ??= new AudioContext();
  const loaded = await Promise.all(list.map(loadSyllable));
  let at = 0;
  return loaded.flatMap((buffer, i) => {
    if (!buffer) return [];
    const [from, to] = bounds(buffer);
    const neutral = list[i].tone === 5;
    const clip = { buffer, at, from, length: (to - from) * (neutral ? 0.55 : 1), volume: neutral ? 0.6 : 1 };
    at += clip.length * 0.94;
    return [clip];
  });
}

// Har bir yangi ovoz avvalgisini to‘xtatadi: `run` o‘zgargan bo‘lsa, eskisi davom etmaydi.
let run = 0;
/** Yangrayotgan ovozni to‘xtatadi. */
export function hush() {
  player?.pause();
  current.forEach((s) => { try { s.stop(); } catch {} });
  current = [];
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  return ++run;
}

async function playClips(id: number, load: Promise<Clip[]>) {
  ctx ??= new AudioContext();
  await ctx.resume();
  const clips = await load;
  if (id !== run || !clips.length) return false;
  const start = ctx.currentTime + 0.03;
  await Promise.all(clips.map(({ buffer, at, from, length, volume }) => new Promise<void>((done) => {
    const src = ctx!.createBufferSource(), gain = ctx!.createGain();
    src.buffer = buffer;
    gain.gain.setValueAtTime(volume, start + at);
    gain.gain.setValueAtTime(volume, start + at + length * 0.8);
    gain.gain.linearRampToValueAtTime(0, start + at + length);
    src.connect(gain).connect(ctx!.destination);
    src.onended = () => done();
    src.start(start + at, from, length);
    current.push(src);
  })));
  return id === run;
}

/** Faqat bo‘g‘in yozuvlari bilan aytadi: ohang mashqida aniq ohang kerak. */
export const speakPinyin = (pinyin: string) => playClips(hush(), syllableClips(pinyin)).catch(() => false);

export async function decodeAudio(bytes: ArrayBuffer) {
  ctx ??= new AudioContext();
  return ctx.decodeAudioData(bytes);
}

/** O‘quvchi yozuvi ko‘pincha past chiqadi, shuning uchun balandligi tenglashtiriladi. */
export function playBuffer(buffer: AudioBuffer) {
  const peak = buffer.getChannelData(0).reduce((a, b) => Math.max(a, Math.abs(b)), 0);
  return playClips(hush(), Promise.resolve([{ buffer, at: 0, from: 0, length: buffer.duration, volume: Math.min(8, 0.9 / (peak || 1)) }])).catch(() => false);
}

/** Solishtirish uchun namuna tovushi: o‘qituvchi yozuvi, bo‘lmasa bo‘g‘in yozuvlari. */
export async function referenceSamples(word: { pinyin: string; audio?: string | null }) {
  if (word.audio) {
    try {
      const res = await fetch(word.audio);
      if (res.ok) { const b = await decodeAudio(await res.arrayBuffer()); return { data: b.getChannelData(0), rate: b.sampleRate }; }
    } catch { /* telefon bu formatni o‘qiy olmadi */ }
  }
  const clips = await syllableClips(word.pinyin);
  if (!clips.length) return null;
  const rate = clips[0].buffer.sampleRate, last = clips.at(-1)!;
  const data = new Float32Array(Math.ceil((last.at + last.length) * rate));
  for (const c of clips) data.set(c.buffer.getChannelData(0).subarray(Math.floor(c.from * rate), Math.floor((c.from + c.length) * rate)).subarray(0, data.length - Math.floor(c.at * rate)), Math.floor(c.at * rate));
  return { data, rate };
}

const chineseVoice = () =>
  typeof speechSynthesis === "undefined" ? undefined : speechSynthesis.getVoices().find((v) => /^(zh|cmn)[-_]?(CN|Hans)?/i.test(v.lang) && !/HK|TW/i.test(v.lang));

let player: HTMLAudioElement | null = null;

const playFile = (url: string) => new Promise<boolean>((done) => {
  player = new Audio(url);
  player.onended = () => done(true);
  player.onerror = () => done(false);
  player.play().catch(() => done(false));
});

/** Haqiqatan yangrasa true (ruxsat berilmagan yoki xato bo‘lsa false). */
const playVoice = (text: string, voice: SpeechSynthesisVoice) => new Promise<boolean>((done) => {
  let started = false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = 0.8;
  u.onstart = () => { started = true; };
  u.onend = () => done(true);
  u.onerror = () => done(false);
  setTimeout(() => done(started), 2000 + text.length * 700); // ba’zi telefonlar tugaganini xabar qilmaydi
  speechSynthesis.speak(u);
});

/** Tartib: o‘qituvchi yozgan audio, telefonning xitoycha ovozi, bo‘g‘inma-bo‘g‘in yozuvlar. Oxirigacha aytilsa true. */
export async function speak(word: { hanzi: string; pinyin: string; audio?: string | null }) {
  const id = hush();
  const count = heard(word); // o‘quvchi faolligi hisobi: faqat oxirigacha yangragani
  if (word.audio) {
    if (await playFile(word.audio)) { if (id === run) count(true); return id === run; }
    if (id !== run) return false;
  }
  const voice = chineseVoice();
  if (voice) {
    if (await playVoice(word.hanzi, voice) && id === run) count(false);
    return id === run;
  }
  const played = await playClips(id, syllableClips(word.pinyin)).catch(() => false);
  if (played) count(false);
  return played;
}

/** Vercel 4,5 MB dan katta so‘rovni o‘tkazmaydi: uzun yozuvning sifati biroz pasayadi, shunda 2 daqiqa ham sig‘adi. */
const rateOf = (seconds: number) => (seconds > 30 ? 16000 : 24000);

/** Yozuvni WAV qiladi (Android’da yozilgani iPhone’da ham eshitiladi), chetidagi sukunatni kesadi, ovoz balandligini tenglashtiradi. */
export async function cleanVoice(file: File): Promise<File> {
  let buffer: AudioBuffer;
  try {
    ctx ??= new AudioContext();
    buffer = await ctx.decodeAudioData(await file.arrayBuffer());
  } catch { return file; }
  if (buffer.duration > 125) return file;
  const RATE = rateOf(buffer.duration);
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
  return new File([toWav(data, RATE, gain)], "ovoz.wav", { type: "audio/wav" });
}

function toWav(data: Float32Array, rate: number, gain = 1) {
  const view = new DataView(new ArrayBuffer(44 + data.length * 2));
  const ascii = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  ascii(0, "RIFF"); view.setUint32(4, 36 + data.length * 2, true); ascii(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  ascii(36, "data"); view.setUint32(40, data.length * 2, true);
  data.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v * gain)) * 32767, true));
  return view;
}

/** Telegram ovozli xabari (OGG) eski iPhone’larda ochilmaydi: shunda dastur uni o‘zi WAV qiladi. Kutubxona faqat kerak bo‘lganda yuklanadi. */
export async function oggToWav(src: string): Promise<string> {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`${res.status}`);
  const { OggOpusDecoder } = await import("ogg-opus-decoder");
  const decoder = new OggOpusDecoder();
  await decoder.ready;
  try {
    const { channelData, sampleRate } = await decoder.decodeFile(new Uint8Array(await res.arrayBuffer()));
    if (!channelData[0]?.length) throw new Error("bo‘sh");
    return URL.createObjectURL(new Blob([toWav(channelData[0], sampleRate)], { type: "audio/wav" }));
  } finally { decoder.free(); }
}
