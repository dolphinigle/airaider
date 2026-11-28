// engine/fight/steps: hits land in steps (R100 step 5, E-0392). The paper (R89, R100's derived length, the edge table) reads damage as
// continuous; the sim lands it a hit a cooldown, so each side's damage over a life is the continuous damage shifted by its phase (the
// mercs' late first use, the foes' early one) and less the overkill at every kill but the last (the fight ends on it). The generator
// takes that expected waste out of the dealt line, so the stepped line plays the paper's: in place on the line's HP, and as a factor g
// on its damage. Every number is an expectation over the sim's own timing rules (sim.ts: ticks of P.fight.dt, a merc's first use at
// its cooldown × P.fight.opening rounded up to a tick, a foe's first act uniform in its cooldown × opening, mercs before foes in a
// tick, overkill not counted); nothing is fitted. The mercs are the balanced squad: all on the Attack at P.foes.cooldown.
// A port of E-0392 `steps.py` `correct`, the reference on paper.

import { P } from '../params';

const tick = (x: number): number => Math.ceil(x / P.fight.dt - 1e-9) * P.fight.dt;
/** A merc's seconds between uses in the sim: its cooldown rounded up to a tick (sim.ts restarts its timer at the tick it acts on; Quick's 1.834 s plays as 1.9 s). Display (D-1149). */
export const mercEvery = (cd: number): number => tick(cd);
/** The mercs' first use and its offset from half a cooldown (their late start against the paper's continuous damage). */
const mercFirst = (): number => tick(P.foes.cooldown * P.fight.opening);
export const mercOffset = (): number => mercFirst() - P.foes.cooldown / 2;
/** A foe's first timer (unrounded: the sim keeps `fo.next += cd` off the tick grid and fires each act at the first tick at or after it), at n even points of its draw. */
const taus = (cd: number, n = 600): number[] => Array.from({ length: n }, (_, i) => cd * P.fight.opening * (i + 0.5) / n);
/** The foe's k-th act: the first tick at or after tau + k × cd (E-0392 audit: exact for cooldowns off the 0.1 s grid, Quick's 1.834 s, Fast's). */
const act = (tau: number, k: number, cd: number): number => tick(tau + k * cd);
const mean = (xs: number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;

const LEAD = new Map<number, number>(), FALL = new Map<number, number>();
/** A foe of cooldown cd deals d × (its life + lead): its hits before it dies at a merc use (the mercs act first in a tick). */
export function foeLead(cd: number): number {
  const key = Math.round(cd * 1000), hit = LEAD.get(key);
  if (hit !== undefined) return hit;
  const c = P.foes.cooldown, o = mercFirst(), xs: number[] = [];
  for (const tau of taus(cd)) for (let j = 4; j < 16; j++) {
    const t = o + c * j;
    let k = 0; while (act(tau, k, cd) < t - 1e-9) k++; // its acts strictly before t (the mercs act first in a tick)
    xs.push(cd * k - t);
  }
  const v = mean(xs); LEAD.set(key, v); return v;
}
/** A merc felled by a foe of cooldown cd has dealt Y × (its fall − the mercs' offset − this): its uses up to the fall (it acts first in a tick). */
export function mercFallWaste(cd: number): number {
  const key = Math.round(cd * 1000), hit = FALL.get(key);
  if (hit !== undefined) return hit;
  const c = P.foes.cooldown, o = mercFirst(), off = mercOffset(), xs: number[] = [];
  for (const tau of taus(cd)) for (let k = 8; k < 20; k++) {
    const tf = act(tau, k, cd);
    xs.push(tf - off - c * Math.max(0, Math.floor((tf + 1e-9 - o) / c) + 1));
  }
  const v = mean(xs); FALL.set(key, v); return v;
}

/**
 * The step correction for one dealt line (E-0392; balance.md R100 step 5). `HP` the line's HP front first (changed in place), `d` each
 * foe's damage a second before the margin, `cds` their cooldowns, N the squad, X and Y the balanced merc's HP and damage a second, `hs`
 * the squad's HP shares entering the quest's last fight (edge.state), null in a normal fight. Returns g, the factor on the foes' damage.
 * - HP: each foe after the first − half a merc hit (the overkill on the one before it); front first − N × Y × the mercs' offset; at the
 *   wipe edge, back first − (n − 1) × Y × the merc fall waste (killer-weighted by damage), n the mercs alive.
 * - Damage: the foes' lead l = Σ d × foeLead(cd) lands on the front merc; at the wipe edge each fall but the last spills the overkill w
 *   (half the size-biased foe hit, Σ d² cd ÷ 2 Σ d) onto the merc behind it. A normal fight: the lead is part of its share D (s × N × X),
 *   g = D ÷ (D + l). The last fight: R100's closed-form edge k = 2 Σ_j (n − j + 1) h_j ÷ (N (Z + 1)) for the state with the lead and the
 *   overkill moved in; k is linear in the state, so g = 1 ÷ (1 − n ((n − 1) w ÷ 2 − l) ÷ (S × X)), S = Σ_j (n − j + 1) h_j.
 */
/** The HP the step correction takes off a line of foes (`timer`, `hit` each; R100 step 5): the overkill, the mercs' late start and, at the wipe edge, the fall waste. */
export function stepHp(foes: { hit: number; timer: number }[], N: number, n: number, Y: number, last: boolean): number {
  const d = foes.map(f => f.hit / f.timer), D = d.reduce((a, x) => a + x, 0);
  return ((foes.length - 1) * Y * P.foes.cooldown) / 2 + N * Y * mercOffset() + (last ? ((n - 1) * Y * d.reduce((a, x, i) => a + x * mercFallWaste(foes[i]!.timer), 0)) / D : 0);
}

export function steps(HP: number[], d: number[], cds: number[], N: number, X: number, Y: number, hs: number[] | null): number {
  const c = P.foes.cooldown, take = (amt: number, order: number[]): void => {
    for (const i of order) { const x = Math.min(amt, Math.max(0, HP[i]! - 1)); HP[i]! -= x; amt -= x; if (amt <= 1e-9) break; }
  };
  const idx = HP.map((_, i) => i), D = d.reduce((a, x) => a + x, 0);
  for (let i = 1; i < HP.length; i++) HP[i] = Math.max(1, HP[i]! - (Y * c) / 2);
  take(N * Y * mercOffset(), idx);
  const l = d.reduce((a, x, i) => a + x * foeLead(cds[i]!), 0);
  if (!hs) { const share = P.foes.fightShare * N * X; return share / (share + l); }
  const n = hs.length;
  take((n - 1) * Y * d.reduce((a, x, i) => a + x * mercFallWaste(cds[i]!), 0) / D, [...idx].reverse());
  const w = d.reduce((a, x, i) => a + x * x * cds[i]!, 0) / (2 * D), S = hs.reduce((a, h, j) => a + (n - j) * h, 0);
  return 1 / (1 - (n * (((n - 1) * w) / 2 - l)) / (S * X));
}
