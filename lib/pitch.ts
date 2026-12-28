/** Ovoz balandligi chizig‘i: x 0..1 (vaqt), y yarim tonlarda o‘rtachaga nisbatan; jarangsiz joyda y = null. */
export type Contour = { x: number; y: number | null }[];
export type Samples = { data: Float32Array; rate: number };

const HOP = 0.01, WINDOW = 0.04, LOW = 70, HIGH = 520;

const median = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

function decimate({ data, rate }: Samples): Samples {
  const step = Math.max(1, Math.floor(rate / 11000));
  const out = new Float32Array(Math.floor(data.length / step));
  for (let i = 0; i < out.length; i++) { let s = 0; for (let k = 0; k < step; k++) s += data[i * step + k]; out[i] = s / step; }
  return { data: out, rate: rate / step };
}

/** Bitta oynadagi asosiy chastota (normallashtirilgan avtokorrelyatsiya). */
function frequency(d: Float32Array, at: number, size: number, rate: number) {
  const min = Math.floor(rate / HIGH), max = Math.min(Math.ceil(rate / LOW), Math.floor(size * 0.7));
  const score = new Float32Array(max + 2);
  let best = 0;
  for (let lag = min; lag <= max + 1; lag++) {
    let cross = 0, power = 0;
    for (let i = at; i < at + size - lag; i++) { cross += d[i] * d[i + lag]; power += d[i] * d[i] + d[i + lag] * d[i + lag]; }
    score[lag] = power ? (2 * cross) / power : 0;
    if (lag <= max && score[lag] > best) best = score[lag];
  }
  if (best < 0.6) return null;
  for (let lag = min + 1; lag <= max; lag++) {
    const [a, b, c] = [score[lag - 1], score[lag], score[lag + 1]];
    if (b < best * 0.88 || b < a || b < c) continue;
    const bend = a - 2 * b + c;
    return rate / (lag + (bend ? (a - c) / (2 * bend) : 0));
  }
  return null;
}

/** Ovoz deyarli eshitilmasa null. */
export function contour(samples: Samples): Contour | null {
  const { data, rate } = decimate(samples);
  const size = Math.floor(WINDOW * rate), hop = Math.floor(HOP * rate);
  const loud: number[] = [];
  for (let at = 0; at + size <= data.length; at += hop) {
    let s = 0;
    for (let i = at; i < at + size; i++) s += data[i] * data[i];
    loud.push(Math.sqrt(s / size));
  }
  const peak = loud.reduce((a, b) => Math.max(a, b), 0);
  if (peak < 0.003) return null;
  const pitch = loud.map((l, i) => { const f = l > peak * 0.15 ? frequency(data, i * hop, size, rate) : null; return f && 12 * Math.log2(f); });
  // Bo‘g‘in ohangi uzluksiz bo‘ladi: qisqa bo‘laklar nafas, aks-sado yoki shovqin deb tashlanadi
  const parts: [number, number][] = [];
  for (let i = 0, start = 0; i <= pitch.length; i++) {
    const p = pitch[i] ?? null, before = i ? pitch[i - 1] : null;
    if (before !== null && (p === null || Math.abs(p - before) > 4)) parts.push([start, i]);
    if (p !== null && (before === null || Math.abs(p - before) > 4)) start = i;
  }
  const longest = Math.max(0, ...parts.map(([a, b]) => b - a));
  for (const [a, b] of parts) if (b - a < Math.max(5, longest * 0.3)) pitch.fill(null, a, b);
  const voiced = pitch.filter((p) => p !== null);
  if (voiced.length < 8) return null;
  const mid = median(voiced);
  const fixed = pitch.map((p) => p === null ? null : p - mid > 11 ? p - mid - 12 : p - mid < -11 ? p - mid + 12 : p - mid);
  const smooth = fixed.map((p, i) => p === null ? null : median(fixed.slice(Math.max(0, i - 2), i + 3).filter((v) => v !== null)));
  const from = smooth.findIndex((p) => p !== null), to = smooth.findLastIndex((p) => p !== null);
  return smooth.slice(from, to + 1).map((y, i) => ({ x: i / (to - from), y }));
}
