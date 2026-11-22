// engine/fight/edge: the plain line's wipe edge, exactly, event to event (no time step): the derived table of k and λ (D-1103 point
// 143; R100 with the derived fight length). A faithful port of E-0387's edge.py, the generator's reference on paper.
// N equal mercs at the state the quest's earlier fights leave (each normal fight deals `share` of the squad's max HP to the front, the
// survivors heal `heal`), Z equal foes: the damage a second each foe needs for the squad to fall exactly as its last foe does (k, in merc
// HP a fight length) and the fight's real length over T (λ). Computed on the plain line only, never on a dealt line; pure and memoized.
// edge.py found k by bisection; here k is its closed form (E-0387 audit), λ the same event walk.

/** One plain fight, event to event: mercs `h` (front first, HP in merc max HP) with damage `Y` a second each, Z foes of `F` HP dealing `d` a second each. */
function fight(h0: readonly number[], Y: number, Z: number, F: number, d: number): [number, number, number] {
  const h = [...h0], fh = Array<number>(Z).fill(F);
  let t = 0;
  while (h.length && fh.length) {
    const nm = h.length, nf = fh.length, tm = h[0]! / (d * nf), tf = fh[0]! / (Y * nm), dt = Math.min(tm, tf);
    t += dt;
    h[0]! -= d * nf * dt; fh[0]! -= Y * nm * dt;
    if (h[0]! <= 1e-12) h.shift();
    if (fh.length && fh[0]! <= 1e-12) fh.shift();
  }
  return [t, h.reduce((a, x) => a + x, 0), fh.length];
}

/** The squad's HP (shares of max HP, front first) entering the quest's last fight: each earlier fight deals `share` × N to the front, the survivors heal `heal`. */
export function state(N: number, fights: number, share: number, heal = 0.15): number[] {
  let h = Array<number>(N).fill(1);
  for (let f = 0; f < fights - 1; f++) {
    let dmg = share * N, i = 0;
    while (dmg > 1e-12 && i < h.length) { const take = Math.min(dmg, h[i]!); h[i]! -= take; dmg -= take; i++; }
    h = h.filter(x => x > 1e-12).map(x => Math.min(1, x + heal));
  }
  return h;
}

const MEMO = new Map<string, [number, number]>();
/**
 * The last fight's [k, λ]: the plain line's damage a second per foe at the wipe edge (k, in merc HP a fight length) and the fight's length
 * there over T (λ), for N mercs, Z foes, a quest of `fights` fights whose earlier ones deal `share`. k in closed form (the coordinator's
 * audit fix, E-0387; it reproduces edge.py's bisection): k = 2 × Σ_j (n − j + 1) × h_j ÷ (N × (Z + 1)), h_j the squad's HP shares front to
 * back at the fight's start, n the mercs alive; λ one event walk of the plain line at that k (its length ÷ T).
 */
export function last(N: number, Z: number, fights: number, share: number, heal = 0.15): [number, number] {
  const key = `${N}:${Z}:${fights}:${share}:${heal}`, hit = MEMO.get(key);
  if (hit) return hit;
  const h = state(N, fights, share, heal), n = h.length, T = 10, F = (N * T) / Z;
  const k = (2 * h.reduce((a, x, j) => a + (n - j) * x, 0)) / (N * (Z + 1)); // j from 0: (n − j) is the paper's (n − j + 1) with j from 1
  const [L] = fight(h, 1, Z, F, k / T);
  const out: [number, number] = [k, L / T];
  MEMO.set(key, out);
  return out;
}
