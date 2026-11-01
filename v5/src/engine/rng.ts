// Seeded RNG (sfc32). Its whole state is 4 uint32s kept in GameState.rng, so a save replays exactly.
// Every helper takes the state object and advances it in place: call only on a state step() already cloned.

export type RngState = [number, number, number, number];

export function seedRng(seed: number): RngState {
  // splitmix32 spreads a small seed over the 4 words
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
  const r: RngState = [next(), next(), next(), next()];
  for (let i = 0; i < 12; i++) nextU32(r);
  return r;
}

function nextU32(r: RngState): number {
  let [a, b, c, d] = r;
  const t = (((a + b) >>> 0) + d) >>> 0;
  d = (d + 1) >>> 0;
  a = b ^ (b >>> 9);
  b = (c + (c << 3)) >>> 0;
  c = ((c << 21) | (c >>> 11)) >>> 0;
  c = (c + t) >>> 0;
  r[0] = a >>> 0; r[1] = b >>> 0; r[2] = c; r[3] = d;
  return t;
}

/** [0, 1) */
export const float = (r: RngState): number => nextU32(r) / 4294967296;
/** integer in [lo, hi] inclusive */
export const int = (r: RngState, lo: number, hi: number): number => lo + Math.floor(float(r) * (hi - lo + 1));
/** true with probability p */
export const chance = (r: RngState, p: number): boolean => (p >= 1 ? true : p <= 0 ? false : float(r) < p);
export function pick<T>(r: RngState, xs: readonly T[]): T {
  if (!xs.length) throw new Error('pick from empty list');
  return xs[Math.floor(float(r) * xs.length)]!;
}
/** a shuffled copy (Fisher-Yates) */
export function shuffle<T>(r: RngState, xs: readonly T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(float(r) * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
/** pick by weight; items with weight <= 0 are never picked */
export function weighted<T>(r: RngState, items: readonly T[], weight: (x: T) => number): T {
  let total = 0;
  for (const x of items) total += Math.max(0, weight(x));
  if (total <= 0) throw new Error('weighted pick with no positive weight');
  let roll = float(r) * total;
  for (const x of items) { roll -= Math.max(0, weight(x)); if (roll < 0) return x; }
  return items[items.length - 1]!;
}
/** n coin flips at heads chance p: the number of heads */
export function flipCoins(r: RngState, n: number, p: number): number {
  let h = 0;
  for (let i = 0; i < n; i++) if (float(r) < p) h++;
  return h;
}
