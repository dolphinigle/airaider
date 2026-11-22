// engine/fight/foes: the enemy generator (R100 with the derived fight length, D-1103 points 132-143; E-0387 build spec sections 3-5).
// paper.py `line` / `foe` / `build` / `derive` are the reference: deal the line (the lead in its strongest rank, then each rank by rank want ×
// the type's lean), weigh it (version × the mods' parts × a roll), spread the fight's budget by weight, then derive HP from the budget ÷ λ
// and damage from the plain line's threat (R89's sum) at k × λ, k and λ from the plain line's edge (fight/edge.ts) in the last fight.
// Every number reads P.foes / P.fight; the foes are dealt with the quest card (s.rng) and kept on its fight nodes.

import { P, workW } from '../params';
import { float, int, pick, type RngState } from '../rng';
import { ARCHETYPE, ARCHETYPES, ENEMY_TYPE, FOE_ABILITIES, typeSingular, type FoeAbility } from '../data';
import type { Difficulty, Foe, FoeStarMod, FoeVersion, Quest } from '../types';
import { last } from './edge';

/** R98: a starred mod's factor at ★ (half stars on the curve): f = 1.2 + 1.8 × ((★ − 1) ÷ 4)². */
export const starF = (star: number): number => P.foes.starCurve[0] + P.foes.starCurve[1] * ((star - 1) / 4) ** 2;

/** R93's balanced merc's combat Effectiveness at difficulty d and level L: relic and mods linear between the jump levels (clamped). */
export function effectiveness(d: Difficulty, L: number): number {
  const F = P.foes, xs = F.eLevels, x = Math.min(xs.at(-1)!, Math.max(xs[0]!, L));
  const at = (ys: number[]): number => { const j = Math.max(1, xs.findIndex(v => v >= x)); const a = xs[j - 1]!, b = xs[j]!; return ys[j - 1]! + ((ys[j]! - ys[j - 1]!) * (x - a)) / (b - a || 1); };
  return (1 + at(F.relic)) * (1 + F.modWorth * at(F.mods)) * (F.pack[d] ?? 1) - 1;
}
/** R93-R94: the balanced merc of a card: X its HP (wpHp × base WP), Y its damage a second (wpDps × base WP × (1 + E)). */
export const balancedMerc = (d: Difficulty, L: number): { X: number; Y: number } =>
  ({ X: P.fight.wpHp * workW(L), Y: P.fight.wpDps * workW(L) * (1 + effectiveness(d, L)) });

// ------------------------------------------------------------ the abilities' rules (Foe Archetypes section 5; the build spec section 3)

/** What an ability does beside its damage part: its effect, read with the ability's second part's %/s. */
export type FoeFx = 'knock' | 'weak' | 'mark' | 'block' | 'brace' | 'spikes' | 'selfheal' | 'heal' | 'ward' | 'rally' | 'inspire' | 'empower' | 'dot';
/** reach: who its damage part hits (the front merc; the front and the next, the second part's %/s; the front two; every merc); fxAll: its effect on every merc; speed: slow (× slowCd) or quick (× quickCd); scale: Berserk (its own HP lost) or Execute (the target's). */
export interface FoeRule { reach: 'front' | 'cleave' | 'two' | 'all'; fx?: FoeFx; fxAll?: boolean; speed?: 'slow' | 'quick'; scale?: 'own' | 'target' }
export const FOE_RULES: Record<string, FoeRule> = {
  attack: { reach: 'front' }, heavy: { reach: 'front', speed: 'slow' }, quick: { reach: 'front', speed: 'quick' },
  cleave: { reach: 'cleave' }, slowcleave: { reach: 'cleave', speed: 'slow' }, double: { reach: 'two' },
  area: { reach: 'all' }, slowarea: { reach: 'all', speed: 'slow' },
  stun: { reach: 'front', fx: 'knock' }, areastun: { reach: 'all', fx: 'knock', fxAll: true },
  weaken: { reach: 'front', fx: 'weak' }, areaweak: { reach: 'all', fx: 'weak', fxAll: true }, mark: { reach: 'front', fx: 'mark' },
  guard: { reach: 'front', fx: 'block' }, wall: { reach: 'front', fx: 'block' }, brace: { reach: 'front', fx: 'brace' }, spikes: { reach: 'front', fx: 'spikes' },
  selfheal: { reach: 'front', fx: 'selfheal' }, heal: { reach: 'front', fx: 'heal' }, ward: { reach: 'front', fx: 'ward' }, rally: { reach: 'front', fx: 'rally' },
  inspire: { reach: 'front', fx: 'inspire' }, empower: { reach: 'front', fx: 'empower' },
  dot: { reach: 'front', fx: 'dot' }, puredot: { reach: 'front', fx: 'dot' }, slowpuredot: { reach: 'front', fx: 'dot', speed: 'slow' }, areadot: { reach: 'all', fx: 'dot', fxAll: true },
  execute: { reach: 'front', scale: 'target' }, berserk: { reach: 'front', scale: 'own' },
};
/** A foe's ability (absent on a hand-built foe: a plain Attack). */
export const foeAbility = (f: Pick<Foe, 'ability'>): FoeAbility => FOE_ABILITIES[f.ability ?? 'attack'] ?? FOE_ABILITIES.attack!;
export const foeRule = (f: Pick<Foe, 'ability'>): FoeRule => FOE_RULES[f.ability ?? 'attack'] ?? FOE_RULES.attack!;
/** An ability's two parts as shares: [the damage part's (the archetype's own where the page gives one), the second part's]. */
export function foeParts(f: Pick<Foe, 'ability' | 'arch'>): [number, number] {
  const a = foeAbility(f), p0 = (f.arch ? a.byArch?.[f.arch] : undefined) ?? a.parts[0]?.pct ?? Object.values(a.byArch ?? {})[0] ?? 100;
  return [p0 / 100, (a.parts[1]?.pct ?? 0) / 100];
}
/** The ability's cooldown: the normal one, × slowCd for Heavy and the Slow variants, × quickCd for Quick Attack. */
const abilityCd = (id: string): number => P.foes.cooldown * (FOE_RULES[id]?.speed === 'slow' ? P.foes.slowCd : FOE_RULES[id]?.speed === 'quick' ? P.foes.quickCd : 1);

// ------------------------------------------------------------ dealing a fight's line (R100 step 1)

const STARRED: FoeStarMod['mod'][] = ['Tough', 'Resistant', 'Strong', 'Fast', 'Poisonous'];
/** A weighted pick; the weights need not sum to 1. */
function pickW<T>(rng: RngState, xs: readonly T[], w: (x: T) => number): T {
  const tot = xs.reduce((a, x) => a + w(x), 0);
  let r = float(rng) * tot;
  for (const x of xs) { r -= w(x); if (r < 0) return x; }
  return xs[xs.length - 1]!;
}
/** Enemy Mods section 2: a star in half steps between the difficulty's ends, rolled per mod. */
const rstar = (rng: RngState, [lo, hi]: [number, number]): number => lo + 0.5 * int(rng, 0, Math.round((hi - lo) * 2));

/** One dealt foe before its numbers: archetype, version, ability, ability mods, starred mods, and its weight's parts (paper.py `foe`). */
interface Dealt { arch: string; ver: FoeVersion; ability: string; mods: string[]; starred: FoeStarMod[]; h: number; hm: number; dm: number; w: number }
function dealFoe(rng: RngState, arch: string, ver: FoeVersion, d: Difficulty): Dealt {
  const A = ARCHETYPE[arch]!, F = P.foes, ability = pick(rng, A.pool);
  // point 141: the ability-mod count on its version's row of the count table; never twice the same, Quick and Heavy not on Quick Attack (5b)
  const odds = P.fight.modOdds[F.modStar[ver] ?? 1] ?? [100], n = pickW(rng, odds.map((_, i) => i), i => odds[i]!);
  const pool = Object.keys(F.abilityMods).filter(m => !(ability === 'quick' && (m === 'Quick' || m === 'Heavy')));
  const mods: string[] = [];
  for (let i = 0; i < n && pool.length; i++) mods.push(pool.splice(int(rng, 0, pool.length - 1), 1)[0]!);
  // the build spec section 3: an elite carries one starred mod (easy's: Tough), a boss Tough and the rest of the quest's count; never one twice
  const S = F.starred[d] ?? { n: 1, stars: [1, 1] as [number, number] }, names: FoeStarMod['mod'][] = [];
  if (ver === 'elite') names.push(d === 'easy' ? 'Tough' : pick(rng, STARRED));
  if (ver === 'boss') { names.push('Tough'); const rest = STARRED.filter(x => x !== 'Tough'); for (let i = 1; i < S.n && rest.length; i++) names.push(rest.splice(int(rng, 0, rest.length - 1), 1)[0]!); }
  const starred = names.map(mod => ({ mod, star: rstar(rng, S.stars) }));
  // R100 step 2: weight = version × (HP share × HP mods + damage share × damage mods) × the roll
  let hm = 1, dm = (1 + F.modWorth) ** mods.length;
  for (const x of starred) { if (x.mod === 'Tough' || x.mod === 'Resistant') hm *= starF(x.star); else dm *= starF(x.star); }
  const steps = ver === 'boss' ? 2 : ver === 'elite' ? 1 : 0, h = A.hp;
  const w = (1 + steps * F.versionBonus) * (h * hm + (1 - h) * dm) * (F.roll[0] + (F.roll[1] - F.roll[0]) * float(rng));
  return { arch, ver, ability, mods, starred, h, hm, dm, w };
}
/** paper.py `line`: the lead first in its strongest rank (an archetype with an S rank inside the count, by the type's lean), then each empty rank front to back by rank want × lean. */
function dealRanks(rng: RngState, Z: number, d: Difficulty, lead: FoeVersion | null, type: string): Dealt[] {
  const lean = (a: string): number => ENEMY_TYPE[type]?.lean[a] ?? 1, ranks: (Dealt | null)[] = Array(Z).fill(null);
  if (lead) {
    const cands = ARCHETYPES.filter(a => [...a.ranks.slice(0, Z)].includes('S'));
    const a = pickW(rng, cands, x => lean(x.name));
    ranks[a.ranks.indexOf('S')] = dealFoe(rng, a.name, lead, d);
  }
  for (let i = 0; i < Z; i++) {
    if (ranks[i]) continue;
    const pool = ARCHETYPES.filter(a => (P.foes.rankWant[a.ranks[i] ?? '-'] ?? 0) > 0);
    ranks[i] = dealFoe(rng, pickW(rng, pool, a => (P.foes.rankWant[a.ranks[i] ?? '-'] ?? 0) * lean(a.name)).name, 'normal', d);
  }
  return ranks as Dealt[];
}

/** The fight's place in its quest: its lead (an elite, the boss, or none) and its length T (R90, point 138). */
export interface FightSlot { lead: FoeVersion | null; T: number; last: boolean }
/** The build spec section 4: the fights' leads and lengths: easy one elite-led fight of 12 s; medium+ the last the boss's (20 s), the others normal (10 s) with an elite where dealt. */
export function fightSlots(d: Difficulty, fights: number, elites: boolean[]): FightSlot[] {
  const L = P.foes.length;
  if (d === 'easy') return [{ lead: 'elite', T: L.easy!, last: true }];
  return Array.from({ length: fights }, (_, j) => (j === fights - 1 ? { lead: 'boss' as const, T: L.boss!, last: true } : { lead: elites[j] ? 'elite' as const : null, T: L.normal!, last: false }));
}

/**
 * One fight's foes (R100; paper.py `build` + `derive`): the budget B = N × Y × T (× easy's leeway, × the quest's roll) spread by weight into HP
 * and damage points; HP = (B ÷ λ) × its HP points ÷ the line's; damage a second = u × its damage points, u matching the plain line's threat
 * d_ref × B × (Z + 1) ÷ 2λ (R89's sum: each foe's damage × the HP at and in front of it), d_ref = k × X × λ ÷ T; k, λ the plain line's edge in
 * the last fight (× edgeMargin on its damage), else k = 2sN ÷ (Z + 1), λ = 1. The foe's mods then realise its damage-part factor, so its
 * base is the derived damage ÷ that factor (Potent, Strong, Heavy and Fast are folded into its hit and cooldown here; the rest the sim plays).
 */
export function dealLine(rng: RngState, q: Pick<Quest, 'difficulty' | 'level' | 'size' | 'foeRoll'> & { foeType?: string }, node: number, slot: FightSlot, fights: number): Foe[] {
  const F = P.foes, d = q.difficulty, N = q.size, Z = int(rng, F.count[0], F.count[1]), L = Math.max(1, q.level);
  const line = dealRanks(rng, Z, d, slot.lead, q.foeType ?? 'Unknown');
  const { X, Y } = balancedMerc(d, L);
  const leeway = d === 'easy' ? F.leeway[0] + (F.leeway[1] - F.leeway[0]) * float(rng) : 1;
  const B = N * Y * slot.T * leeway * (q.foeRoll ?? 1);
  // spread (paper.py build)
  const W = line.reduce((a, x) => a + x.w, 0);
  const pts = line.map(x => { const s = (B * x.w) / W, hp = x.h * x.hm, dp = (1 - x.h) * x.dm, HPp = (s * hp) / (hp + dp); return { HPp, Dp: s - HPp }; });
  // derive (paper.py derive)
  const [k, lam] = slot.last ? last(N, Z, fights, F.fightShare, P.fight.healAfterFight) : [(2 * F.fightShare * N) / (Z + 1), 1];
  const Ph = pts.reduce((a, p) => a + p.HPp, 0), HP = pts.map(p => ((B / lam) * p.HPp) / Ph);
  let C = 0, Sum = 0;
  pts.forEach((p, i) => { C += HP[i]!; Sum += p.Dp * C; });
  const dRef = (k * X * lam) / slot.T, target = (dRef * B * (Z + 1)) / (2 * lam), margin = slot.last ? F.edgeMargin : 1;
  return line.map((x, i) => {
    const dps = ((target / Sum) * pts[i]!.Dp * margin) / x.dm, M = F.abilityMods, has = (m: string): boolean => x.mods.includes(m);
    const f = (m: FoeStarMod['mod']): number => { const st = x.starred.find(y => y.mod === m); return st ? starF(st.star) : 1; };
    const cd = abilityCd(x.ability) * (has('Quick') ? M.Quick!.cd! : 1) * (has('Heavy') ? M.Heavy!.cd! : 1) / f('Fast');
    const hit = Math.max(1, Math.round(dps * abilityCd(x.ability) * (has('Potent') ? M.Potent!.hit! : 1) * (has('Heavy') ? M.Heavy!.hit! : 1) * f('Strong')));
    const res = f('Resistant'), hp = Math.max(1, Math.round(HP[i]! / res)), pois = x.starred.some(y => y.mod === 'Poisonous') ? F.poisonStar * (f('Poisonous') - 1) : 0;
    return {
      id: `f${node}-${i}`, name: '', hp, maxHp: hp, hit, timer: Math.round(cd * 1000) / 1000, boss: x.ver === 'boss',
      arch: x.arch, ver: x.ver, ability: x.ability, mods: x.mods, starred: x.starred,
      ...(res !== 1 ? { taken: 1 / res } : {}), ...(pois ? { poison: pois } : {}),
    };
  });
}

/** The build spec section 5 "Names": a dealt foe's own name, its type's singular + archetype ("Skeleton Guardian"); the card call's names replace them. */
export const defaultFoeName = (type: string, arch: string | undefined): string => `${typeSingular(type)} ${arch ?? 'Foe'}`;

/** A foe's line for both UIs: "Elite Skeleton Guardian (elite Guardian) · Shield Wall · Potent, Tough ★2½ · 120 HP · hits 14 every 2s". */
export function foeText(f: Foe): string {
  const st = (n: number): string => `★${Math.floor(n)}${n % 1 ? '½' : ''}`;
  const mods = [...(f.mods ?? []), ...(f.starred ?? []).map(x => `${x.mod} ${st(x.star)}`)];
  const what = f.arch ? ` (${f.ver ?? 'normal'} ${f.arch})` : f.boss ? ' (boss)' : '';
  return `${f.name}${what} · ${foeAbility(f).name}${mods.length ? ` · ${mods.join(', ')}` : ''} · ${f.hp} HP · hits ${f.hit} every ${Math.round(f.timer * 100) / 100}s`;
}
