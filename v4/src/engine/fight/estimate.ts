// Damage, heal, shield and stack estimates (D-0212): min, max and the AVERAGE (the expected value of exactly what resolve.ts does).
// Computed analytically from the coin distribution (binomial over heads, Gamble, Consistent's re-flip, the crit that turns every coin
// heads); never draws from the game's rng. Per target (Defense, Block / Vulnerable, Chilled, Shocked, caps…) or plain (no target).
// D-0255: each number on a merc card flips its own round(power × coins) coins, each heads 1 point (numberCoins).

import { P } from '../params';
import type { Ability, DamageType, Effect, Estimate, FightState, GameState, HitSpec, StackKind, TokenKind, Unit } from '../types';
import { BAD_STACKS, ceil, clamp, hasState, hasTok, plusHeld, tokPot, toks, type Ctx } from './core';
import { H } from './hooks';
import { coinsFor, coinsOf, finish, guardMult, headsChance, healReceived, offense, type Buffs } from './damage';
import { foeHit, hitQ, stackBasis } from './resolve';
import { expectedMercHp } from '../data/hp';
import { SKILLS } from '../data/abilities';
import { cutPotency, defense } from './statuses';

const ELEMENTS: DamageType[] = ['Fire', 'Frost', 'Lightning', 'Chaos'];
const r1 = (x: number): number => Math.round(x * 10) / 10;

/** the held tokens an action would use, unspent (resolve.ts takeBuffs, without spending) */
export function peekBuffs(u: Unit, ab: Pick<Ability, 'hit'>): Buffs {
  const attack = !!ab.hit;
  return {
    str: attack ? tokPot(u, 'strength') : 0, weak: attack ? tokPot(u, 'weak') : 0, keen: attack ? tokPot(u, 'keen') : 0, keenPlus: attack && plusHeld(u, 'keen'),
    bless: tokPot(u, 'blessed') - tokPot(u, 'cursed'), emp: tokPot(u, 'empowered'), ling: hasTok(u, 'lingering'),
  };
}

// ------------------------------------------------------------ the units as the hit sees them (resolve.ts order)

/** the unit with one copy of each kind spent (statuses.ts spendTok: plus tier first; no events, no hangovers) */
function spent(u: Unit, kinds: TokenKind[]): Unit {
  let tokens = u.tokens;
  for (const k of kinds) {
    const t = toks({ ...u, tokens }, k)[0];
    if (t) tokens = tokens.flatMap(x => (x !== t ? [x] : x.copies > 1 ? [{ ...x, copies: x.copies - 1 }] : []));
  }
  return tokens === u.tokens ? u : { ...u, tokens };
}
/**
 * The attacker and target as resolve.ts has them when the hit's numbers are read: the action's costs paid (HP), its held tokens
 * spent (takeBuffs; their values are already in Buffs), and on the target the Block / Vulnerable / Dodge the first touch spends.
 * So hit mods and conditions that read statuses (Consume Curses' per-bad-status, "more vs Vulnerable") count what is still there.
 * `noShock`: the target after a hit has cashed its Shocked (later hits). Returns a Ctx whose units are those views (auras, identity).
 */
export function hitView(c: Ctx, u: Unit, ab: Pick<Ability, 'hit' | 'cost'>, t?: Unit, o: { noShock?: boolean; plain?: boolean } = {}): { c: Ctx; u: Unit; t?: Unit } {
  const attack = !!ab.hit;
  let uV = spent(u, [...(attack ? (['strength', 'weak', 'keen'] as const) : []), ...(u.side === 'merc' ? (['blessed', 'cursed'] as const) : []), 'empowered', 'lingering']);
  if (ab.cost?.hpShare) { const loss = Math.min(u.hp - 1, ceil(ab.cost.hpShare * u.maxHp)); if (loss > 0) uV = { ...uV, hp: u.hp - loss }; }
  let tV = t;
  if (t && t.id === u.id) tV = uV;
  else if (t && !o.plain && !t.corpse && t.side !== u.side) {
    tV = spent(t, [...(H(u).piercing ? [] : (['dodge', 'block'] as const)), 'vulnerable', ...(u.side === 'merc' && attack ? (['cursed'] as const) : [])]); // D-0230: a Cursed foe's copy goes with the flip
    if (o.noShock && tV.stacks.some(s => s.kind === 'shocked')) tV = { ...tV, stacks: tV.stacks.filter(s => s.kind !== 'shocked') };
  }
  if (uV === u && tV === t) return { c, u, t };
  const units = { ...c.f.units, [u.id]: uV, ...(tV && t ? { [t.id]: tV } : {}) };
  return { c: { ...c, f: { ...c.f, units } }, u: uV, t: tV };
}

// ------------------------------------------------------------ the flip as a distribution (damage.ts flip)

/** one possible flip result and its probability; `crit` = a merc crit (all heads) or a foe crit (×foeCritMult) */
export interface Outcome { p: number; heads: number; crit: boolean }

/** n coins at heads chance p, Gamble (all or nothing), Consistent's one re-flip of a bad flip, then a crit chance that turns every coin heads */
export function flipOutcomes(n: number, p: number, crit: number, coin?: Ability['coin']): Outcome[] {
  let base: number[];
  if (n <= 0) base = [1];
  else if (coin?.gamble) { base = Array<number>(n + 1).fill(0); base[0] = 1 - p; base[n]! += p; }
  else {
    base = [1];
    for (let i = 0; i < n; i++) {
      const next = Array<number>(base.length + 1).fill(0);
      base.forEach((x, k) => { next[k]! += x * (1 - p); next[k + 1]! += x * p; });
      base = next;
    }
  }
  if (coin?.reroll && n > 0) { // re-flip once when under the bad-flip share: P'(h) = P(h)·[h good] + P(bad)·P(h)
    const thr = n * P.badFlipShare, bad = base.reduce((s, x, h) => s + (h < thr ? x : 0), 0);
    base = base.map((x, h) => (h >= thr ? x : 0) + bad * x);
  }
  const pc = clamp(crit, 0, 1);
  const out: Outcome[] = base.map((x, h) => ({ p: x * (1 - pc), heads: h, crit: false }));
  if (pc > 0) out.push({ p: pc, heads: n, crit: true });
  return out.filter(o => o.p > 1e-12);
}

/** a merc's crit chance on this hit (resolve.ts doHits) */
export function mercCritChance(u: Unit, hit: HitSpec | undefined, b: Buffs): number {
  const critAdd = (hit?.mods ?? []).reduce((s, m) => s + (m.k === 'crit' ? m.add : 0), 0);
  return clamp(b.keenPlus ? 1 : P.mercCrit + (H(u).crit ?? 0) + (u.hp < u.maxHp / 2 ? H(u).critBelowHalf ?? 0 : 0) + b.keen + critAdd, 0, 1);
}
/** a foe's crit chance (never on a shown hit, D-0203) */
export const foeCritChance = (u: Unit, b: Buffs, shown: boolean): number => (shown ? 0 : clamp(b.keenPlus ? 1 : (u.crit ?? P.foeCrit) + b.keen, 0, 1));

/** D-0255: the coins a number of power / share q flips on the unit's card (round(q × coins), at least 1); 0 for a foe. A skill not learned
 *  yet (a level-up pick's card) counts as it will start, Lv 1 (details.ts prep) */
export function numberCoins(u: Unit, ab: Pick<Ability, 'skill'>, q: number): number {
  if (u.side !== 'merc') return 0;
  const sk = SKILLS[ab.skill], v = !u.skills?.[ab.skill] && sk ? { ...u, skills: { ...u.skills, [ab.skill]: { level: 1, attrs: [...sk.attrs] } } } : u;
  return coinsOf(q, coinsFor(v, ab));
}

/** the outcomes of one hit's flip (each hit flips on its own, round(power × coins) coins, D-0255) */
export function hitOutcomes(c: Ctx, u: Unit, ab: Ability, b: Buffs, main?: Unit, shown = false): Outcome[] {
  if (u.side === 'merc') return flipOutcomes(numberCoins(u, ab, hitPower(u, ab.hit!)), headsChance(c, u, b.bless, ab, main), mercCritChance(hitView(c, u, ab).u, ab.hit, b), ab.coin); // crit after the HP cost
  const pc = foeCritChance(u, b, shown);
  return [{ p: 1 - pc, heads: 0, crit: false }, { p: pc, heads: 0, crit: true }].filter(o => o.p > 1e-12);
}
/**
 * The outcomes of one of the card's other numbers (a heal, shield, stack, …) of power / share q: its own flip of round(q × coins) at the
 * card's heads chance, all heads when any of the card's hits crits (resolve.ts ownFlip, D-0255); a no-hit card never crits. Foe: one flat outcome.
 */
export function numberOutcomes(c: Ctx, u: Unit, ab: Ability, b: Buffs, q: number | undefined, main?: Unit): Outcome[] {
  if (u.side !== 'merc' || q == null) return [{ p: 1, heads: 0, crit: false }];
  const pc = ab.hit ? 1 - (1 - mercCritChance(hitView(c, u, ab).u, ab.hit, b)) ** (ab.hit.hits ?? 1) : 0;
  return flipOutcomes(numberCoins(u, ab, q), headsChance(c, u, b.bless, ab, ab.hit ? main : undefined), pc, ab.coin);
}

/** min / max / average of one value per outcome */
export function distEst(outs: Outcome[], vals: number[]): Estimate {
  let min = Infinity, max = -Infinity, avg = 0;
  outs.forEach((o, i) => { const v = vals[i]!; min = Math.min(min, v); max = Math.max(max, v); avg += o.p * v; });
  return outs.length ? { min, max, avg: r1(avg) } : { min: 0, max: 0, avg: 0 };
}

// ------------------------------------------------------------ damage

/** the hit's type as it will resolve: bloodline, or anyElement = the weakest Defense of the main target (the best kit bonus with none) */
export function hitType(u: Unit, hit: HitSpec, main?: Unit): DamageType {
  if (hit.type === 'bloodline') return u.bloodline ?? 'Fire';
  if (hit.type !== 'anyElement') return hit.type;
  if (main) return ELEMENTS.reduce((a, x) => (defense(main, x) < defense(main, a) ? x : a));
  const inc = H(u).incDamageType ?? {};
  return ELEMENTS.reduce((a, x) => ((inc[x] ?? 0) > (inc[a] ?? 0) ? x : a));
}
/** the hit's power now (Stealth power): its share of the merc's coins (D-0255) */
export function hitPower(u: Unit, hit: HitSpec): number {
  const sp = hit.mods?.find(m => m.k === 'whileStealth');
  return sp && sp.k === 'whileStealth' && hasState(u, 'stealth') ? sp.power : hit.power;
}

export interface DmgOpts { share?: number; shown?: boolean; plain?: boolean; type?: DamageType }

/** the target between an action's hits: what the next hit reads (HP, shield, Shocked still held) and whether it is still there */
interface TgtState { hp: number; shield: number; shock: boolean; mode: 'live' | 'corpse' | 'gone'; door: boolean; inj: number; ward: boolean }
interface Path { p: number; sum: number; lo: number; hi: number; st: TgtState; cr: boolean } // cr: a merc hit already crit (later hits all heads, D-0258)

/** a hit of `amt` landing (damage.ts applyDamage → mercHpLoss / die → corpse); the injury roll itself doesn't change the numbers */
function land(t: Unit, st: TgtState, amt: number): TgtState {
  if (amt <= 0) return st;
  const absorbed = Math.min(st.shield, amt), toHp = amt - absorbed, n = { ...st, shield: st.shield - absorbed };
  if (st.mode === 'corpse') { n.hp -= toHp; if (n.hp <= 0) n.mode = 'gone'; return n; }
  if (t.side === 'merc') {
    if (toHp <= 0) return n;
    if (st.door) { if (st.inj >= P.injuryCap) n.mode = 'gone'; else n.inj++; return n; }
    if (toHp < st.hp) { n.hp -= toHp; return n; }
    n.hp = 0; n.door = true;
    if (st.ward) n.ward = false;
    else if (st.inj >= P.injuryCap) n.mode = 'gone';
    else n.inj++;
    return n;
  }
  if (toHp > 0) { n.hp -= toHp; if (n.hp <= 0) { n.mode = 'corpse'; n.hp = Math.max(1, ceil(P.corpseHpShare * t.maxHp)); n.shield = 0; n.shock = false; } } // a direct kill leaves a corpse (D-0171 → D-0174)
  return n;
}

/**
 * The whole action's damage on one target, all hits summed (each hit: base → offense → cap → Defense → Block/Vulnerable → − Chilled →
 * + Shocked on the first hit that lands > 0 → round up). Exact over every flip sequence, hit by hit, with the target as each hit finds
 * it: lower HP (execute, "below half"), its shield gone, its Shocked cashed, a fallen foe's corpse (no Defense, no statuses; a cleared
 * corpse takes nothing more), a merc on Death's Door. `plain`: no target (no modifiers, never falls). Shield absorbed is damage dealt;
 * a Dodge is not counted (the preview notes it).
 */
export function damageEstimate(c: Ctx, u: Unit, ab: Ability, t: Unit, outs: Outcome[], b: Buffs, o: DmgOpts = {}): Estimate & { pre: number } {
  const hit = ab.hit!, hits = hit.hits ?? 1, share = o.share ?? 1;
  const type = o.type ?? hitType(u, hit, t);
  const h2 = { ...hit, type };
  const foeSide = !t.corpse && t.side !== u.side && !o.plain;
  const gm = foeSide ? guardMult(t, !!H(u).piercing) : 1; // read at the first touch, kept for the action's later hits (resolve.ts act.gm)
  const v0 = hitView(c, u, ab, t, { plain: o.plain });
  const RES_CORPSE: Unit['resist'] = { ...t.resist, defense: { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 } };
  const viewOf = (st: TgtState): { c: Ctx; t: Unit } => {
    const base = v0.t!;
    if (o.plain || (st.mode === 'live' && st.hp === t.hp && st.shield === t.shield && st.shock === base.stacks.some(x => x.kind === 'shocked') && st.door === t.deathsDoor)) return { c: v0.c, t: base };
    const tv: Unit = st.mode === 'corpse'
      ? { ...base, hp: st.hp, shield: 0, corpse: true, tokens: [], states: [], stacks: [], resist: RES_CORPSE, deathsDoor: false }
      : { ...base, hp: st.hp, shield: st.shield, deathsDoor: st.door, stacks: st.shock ? base.stacks : base.stacks.filter(x => x.kind !== 'shocked') };
    return { c: base.id === u.id ? v0.c : { ...v0.c, f: { ...v0.c.f, units: { ...v0.c.f.units, [t.id]: tv } } }, t: tv };
  };
  const memo = new Map<string, { dmg: number; shocked: number; pre: number }[]>();
  const hitOn = (st: TgtState): { dmg: number; shocked: number; pre: number }[] => {
    const key = `${st.mode}|${st.hp}|${st.shield}|${st.shock}|${st.door}`;
    let r = memo.get(key);
    if (!r) {
      const v = viewOf(st);
      r = outs.map(x => {
        const base = (u.side === 'merc' ? x.heads * P.hit : foeHit(u, hit)) * share * (1 + b.emp); // D-0255: the flip already holds the power
        const pre = offense(v.c, v0.u, ab, h2, v.t, base, b, u.side === 'foe' && x.crit);
        return { ...finish(v0.u, v.t, type, pre, { shown: !!o.shown, gmult: gm, shock: st.shock }), pre };
      });
      memo.set(key, r);
    }
    return r;
  };
  const ci = u.side === 'merc' ? outs.findIndex(x => x.crit) : -1; // D-0255/D-0258: after a merc crit, the card's later hits are all heads
  const st0: TgtState = { hp: t.hp, shield: t.shield, shock: !o.plain && v0.t!.stacks.some(x => x.kind === 'shocked'), mode: t.corpse ? 'corpse' : 'live', door: t.deathsDoor, inj: t.injuries.length, ward: hasTok(t, 'deathward') };
  let paths: Path[] = [{ p: 1, sum: 0, lo: 0, hi: 0, st: st0, cr: false }];
  let preAvg = 0;
  for (let k = 0; k < hits; k++) {
    const next = new Map<string, Path>();
    for (const q of paths) {
      if (q.st.mode === 'gone') { const key = 'gone'; const m = next.get(key); if (m) { m.p += q.p; m.sum += q.sum; m.lo = Math.min(m.lo, q.lo); m.hi = Math.max(m.hi, q.hi); } else next.set(key, { ...q }); continue; }
      const r = hitOn(q.st);
      (q.cr ? [ci] : outs.map((_, i) => i)).forEach(i => {
        const x = outs[i]!, xp = q.cr ? 1 : x.p, cr = q.cr || i === ci;
        const { dmg, shocked } = r[i]!;
        if (k === 0) preAvg += x.p * r[i]!.pre;
        let st = o.plain ? q.st : land(t, q.st, dmg);
        if (shocked && st.shock) st = { ...st, shock: false }; // every instance is cashed by that hit (D-0195)
        const key = `${st.mode}|${st.hp}|${st.shield}|${st.shock}|${st.door}|${st.inj}|${st.ward}|${cr}`;
        const p = q.p * xp, m = next.get(key);
        if (m) { m.p += p; m.sum += q.sum * xp + p * dmg; m.lo = Math.min(m.lo, q.lo + dmg); m.hi = Math.max(m.hi, q.hi + dmg); }
        else next.set(key, { p, sum: q.sum * xp + p * dmg, lo: q.lo + dmg, hi: q.hi + dmg, st, cr });
      });
    }
    paths = [...next.values()];
  }
  if (!outs.length) return { min: 0, max: 0, avg: 0, pre: 0 };
  return { min: Math.min(...paths.map(q => q.lo)), max: Math.max(...paths.map(q => q.hi)), avg: r1(paths.reduce((a, q) => a + q.sum, 0)), pre: preAvg * hits };
}

// ------------------------------------------------------------ heals and shields (resolve.ts 'heal' / 'shield')

type HealEff = Extract<Effect, { k: 'heal' }>;
type ShieldEff = Extract<Effect, { k: 'shield' }>;

/** h: the heads of the amount's own flip (D-0255) */
const amount = (u: Unit, a: { power?: number; flat?: number; maxHpShare?: number }, h: number, emp: number, recv: Unit): number =>
  ((a.power != null ? (u.side === 'merc' ? h * P.hit : a.power * P.foeHealUnit * u.maxHp) : 0) + (a.flat ?? 0)) * (1 + emp) + (a.maxHpShare ?? 0) * recv.maxHp;

const isArea = (ab: Pick<Ability, 'target'>, to?: string): boolean => ab.target.area === 'all' || ab.target.area === 'pair' || to === 'allies' || to === 'otherAllies';
/** merc heals and shields: at most 15% of the receiver's max HP, area half (D-0115 → D-0178) */
export const healCapOf = (u: Unit, recv: Unit, area: boolean): number => (u.side === 'merc' ? P.healCap * recv.maxHp * (area ? P.areaHealCapMult : 1) : Infinity);

/** what a heal restores on recv; `outs`: its own flip (numberOutcomes with its power); `missing` false = the plain number, not cut to the HP it is missing */
export function healEstimate(u: Unit, ab: Ability, heal: HealEff, recv: Unit, outs: Outcome[], b: Buffs, missing = true, cardTarget: Pick<Ability, 'target'> = ab): Estimate {
  const capV = healCapOf(u, recv, isArea(cardTarget, heal.to));
  return distEst(outs, outs.map(x => {
    let a = amount(u, heal, x.heads, b.emp, recv);
    if (heal.triage) a *= 1 + heal.triage * (1 - recv.hp / recv.maxHp);
    if (heal.desperate) a *= 1 + heal.desperate * (1 - u.hp / u.maxHp);
    a *= Math.max(0, 1 + (H(u).incHealGiven ?? 0));
    if (a <= 0) return 0;
    const got = healReceived(recv, Math.min(a, capV));
    return missing ? Math.min(got, Math.max(0, recv.maxHp - recv.hp)) : got;
  }));
}
/** the shield a card gives recv (shields given → cap → shields received, rounded up); `outs`: its own flip */
export function shieldEstimate(u: Unit, ab: Ability, sh: ShieldEff, recv: Unit, outs: Outcome[], b: Buffs, cardTarget: Pick<Ability, 'target'> = ab): Estimate {
  const capV = healCapOf(u, recv, isArea(cardTarget, sh.to));
  return distEst(outs, outs.map(x => {
    const a = Math.min(amount(u, sh, x.heads, b.emp, recv) * Math.max(0, 1 + (H(u).incShieldGiven ?? 0)), capV);
    return a > 0 ? ceil(a * Math.max(0, 1 + (H(recv).incShieldReceived ?? 0))) : 0;
  }));
}

type StackLike = { share?: number; flat?: number; of?: string };
/** a stack's share: merc coins for it (D-0255; a hit-based one × the hit's power, D-0259), or a foe's share of its hit (resolve.ts stackShare) */
export function stackShareOf(u: Unit, k: StackKind, e: StackLike, ab?: Pick<Ability, 'hit'>): number {
  const s = e.share ?? (k === 'shocked' ? P.shockedShare : k === 'regen' ? P.regenShare : u.side === 'foe' ? P.foeDotShare : P.dotShare);
  return u.side === 'merc' && ab?.hit && stackBasis(ab, k, e) === 'hit' ? s * hitQ(u, ab.hit) : s;
}
/**
 * A merc stack's potency (resolve.ts giveStack, D-0255): the heads of its own flip, at least 1, × Empowered, × the hit's offense on the
 * main target for a hit-based stack (Strength / Weak, damage mods, D-0258), then the target's resistance cut (a bad stack on a foe-side
 * target). null for a foe card or a flat stack (no flip).
 */
export function stackEstimate(c: Ctx, u: Unit, ab: Ability, b: Buffs, k: StackKind, e: StackLike, target?: Unit): (Estimate & { coins: number }) | null {
  if (u.side !== 'merc' || e.flat != null) return null;
  const q = stackShareOf(u, k, e, ab), outs = numberOutcomes(c, u, ab, b, q, target);
  const cut = target && BAD_STACKS.has(k) && target.side !== u.side;
  let sc = 1;
  if (ab.hit && stackBasis(ab, k, e) === 'hit') {
    const t = target ?? dummyUnit('foe', expectedMercHp(u.level ?? 1)), v = hitView(c, u, ab, t, { plain: !target });
    sc = offense(v.c, v.u, ab, { ...ab.hit, type: hitType(u, ab.hit, target) }, v.t!, 1, b, false);
  }
  return { ...distEst(outs, outs.map(x => { const raw = Math.max(1, x.heads) * P.hit * (1 + b.emp) * sc; return cut ? cutPotency(target, k, raw) : ceil(raw); })), coins: numberCoins(u, ab, q) };
}

export const findHeal = (effs: Effect[]): HealEff | undefined =>
  effs.find((e): e is HealEff => e.k === 'heal' && (e.power != null || e.flat != null || e.maxHpShare != null));
export const findShield = (effs: Effect[]): ShieldEff | undefined =>
  effs.find((e): e is ShieldEff => e.k === 'shield' && (e.power != null || e.flat != null || e.maxHpShare != null));

// ------------------------------------------------------------ the plain estimate (no target): buttons and out-of-fight sheets

const RES0 = (): Unit['resist'] => ({ defense: { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 }, ...P.resistStart });
/** a neutral unit: full HP, no statuses, no Defense, no mods */
export function dummyUnit(side: Unit['side'], maxHp: number, id = '~dummy'): Unit {
  return {
    id, side, name: side === 'foe' ? 'a foe' : 'an ally', emoji: '', size: 1, level: 1, maxHp, hp: maxHp, shield: 0, stress: 0, injuries: [], resist: RES0(),
    stunBonus: 0, tokens: [], states: [], stacks: [], cooldowns: {}, uses: {}, abilities: [], equipped: [], deathsDoor: false, dead: false, corpse: false,
  };
}
/** a Ctx around the unit and a neutral foe when there is no fight (merc sheets, recruits, level-up reveals); never stepped */
export function standaloneCtx(u: Unit): Ctx {
  const foe = dummyUnit(u.side === 'merc' ? 'foe' : 'merc', expectedMercHp(u.level ?? 1), '~foe');
  const f: FightState = { round: 1, units: { [u.id]: u, [foe.id]: foe }, lines: { merc: [], foe: [] }, queue: [], acting: null, result: null, nextId: 1 };
  f.lines[u.side] = Array<string>(u.size).fill(u.id);
  f.lines[foe.side] = [foe.id];
  return { s: { fight: f } as unknown as GameState, f, ev: [] };
}

/** coins: the merc's coins for the card; hitCoins / healCoins / shieldCoins: what each number flips (D-0255) */
export interface PlainEstimate { dmg?: Estimate; heal?: Estimate; shield?: Estimate; hits: number; coins: number; hitCoins?: number; healCoins?: number; shieldCoins?: number; headsPct: number; critPct: number }

/** the ability's estimate with no target modifiers: the user's own side counts (stats, tokens, traits, kit, auras), the target's doesn't */
export function plainEstimate(c: Ctx, u: Unit, ab: Ability): PlainEstimate {
  const b = peekBuffs(u, ab);
  const coins = coinsFor(u, ab), headsPct = u.side === 'merc' ? headsChance(c, u, b.bless, ab) : 0;
  const out: PlainEstimate = { hits: ab.hit?.hits ?? 1, coins, headsPct, critPct: ab.hit ? (u.side === 'merc' ? mercCritChance(u, ab.hit, b) : foeCritChance(u, b, false)) : 0 };
  if (ab.hit) {
    const t = dummyUnit(u.side === 'merc' ? 'foe' : 'merc', expectedMercHp(u.level ?? 1));
    const { pre: _p, ...e } = damageEstimate(c, u, ab, t, hitOutcomes(c, u, ab, b), b, { plain: true, type: hitType(u, ab.hit) }); void _p;
    out.dmg = e;
    if (u.side === 'merc') out.hitCoins = numberCoins(u, ab, hitPower(u, ab.hit));
  }
  const effs = ab.effects.concat(ab.rider?.effects ?? []);
  const heal = findHeal(effs), sh = findShield(effs);
  const cardOf = (e: Effect): Pick<Ability, 'target'> => (ab.rider?.effects.includes(e) ? { target: ab.rider.target } : ab);
  const recvFor = (to?: string, card: Pick<Ability, 'target'> = ab): Unit => (to === 'self' || card.target.side === 'self' ? u : { ...dummyUnit(u.side, u.maxHp), id: '~ally' });
  if (heal) out.heal = healEstimate(u, ab, heal, recvFor(heal.to, cardOf(heal)), numberOutcomes(c, u, ab, b, heal.power), b, false, cardOf(heal));
  if (sh) out.shield = shieldEstimate(u, ab, sh, recvFor(sh.to, cardOf(sh)), numberOutcomes(c, u, ab, b, sh.power), b, cardOf(sh));
  if (u.side === 'merc' && heal?.power != null) out.healCoins = numberCoins(u, ab, heal.power);
  if (u.side === 'merc' && sh?.power != null) out.shieldCoins = numberCoins(u, ab, sh.power);
  return out;
}
