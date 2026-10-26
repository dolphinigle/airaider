// Using an ability: costs, the action's tokens, coin flips, hits (dodge, Block, Shocked, guards), effects, the support rider,
// and what an attack triggers (Riposte, Frostguard, Vengeful, foe on-hit mods). Plus unit moves.

import { P } from '../params';
import * as R from '../rng';
import type { Ability, DamageType, Effect, EffectTo, HitSpec, StackKind, Targeting, Unit } from '../types';
import {
  BAD_STACKS, BAD_STATES, BAD_TOKENS, ELEMENT_STACK, STACK_TYPE, STATUS_WORD, active, alive, ceil, emit, getState, hasState, hasTok, lineUnits,
  onLine, order, other, plusHeld, rankOf, setOrder, tokPot, uniqueName, type Ctx,
} from './core';
import { H } from './hooks';
import { expectedMercHp } from '../data/hp';
import {
  NO_BUFFS, addShield, addStress, applyDamage, checkEnd, clearCorpse, coinsFor, coinsOf, cond, die, finish, flip, flipText, guardMult, headsChance, healUnit, offense,
  type Buffs, type Flip,
} from './damage';
import {
  addState, addTok, badKinds, cutPotency, defense, dropStacks, endState, isBad, pinned, pushStack, removeStatus, rollLand, spendTok, wardStops,
} from './statuses';
import { atRank, guardOf, randomTarget, targetSets, type TargetSet } from './targeting';

/** one action in progress */
interface Act {
  u: Unit;
  ab: Ability;            // as used (byRank applied, hit type resolved)
  card: Targeting;        // the target spec of the part being resolved (rider part: its own)
  ts: TargetSet;
  shown: boolean;
  b: Buffs;
  coins: number;          // the merc's coins for the card (D-0069); each number flips its own share of them (D-0255)
  p: number;              // the card's heads chance, for every flip it makes
  crit: boolean;          // a hit crit: every coin of every flip this action makes is heads (D-0092, D-0255)
  flip: Flip | null;      // the first hit flip (the carry-on swing reuses it)
  pre: Record<string, number>;  // per target: the hit before the cap and the target's Defense (foe stack potency basis)
  sc: Record<string, number>;   // per target: what scales a merc's hit-based stack after its flip, read at the first hit (splash share × offense, D-0255)
  took: Record<string, string>; // target → the guard that took it
  touched: Set<string>;   // targets attacked (first hit seen)
  gm: Record<string, number>;   // per target: Block / Vulnerable multiplier, read at the first hit
  missed: Set<string>;    // dodged / missed
  shockDone: Set<string>;
  dealt: number;
  kills: string[];
  spread: Record<string, { potency: number; count: number | null }[]>; // pre-hit stack snapshot of the main target
  selfGot: Set<string>;   // states this action gave its user (shared with the rider part)
  corpses?: string[];     // D-0281 clearCorpses: the targets that were corpses when the action began
  dir?: 1 | -1;           // the player's pick for a "step either" card (forward / back)
}

export interface UseOpts { shown?: boolean; free?: boolean; ally?: TargetSet | null; element?: DamageType; dir?: 1 | -1 }

/** a foe card's flat damage, else its power × the standard foe hit of its level (D-0217) */
export const foeHit = (u: Unit, hit?: HitSpec): number => hit?.dmg ?? (hit?.power ?? 1) * P.foeHitShare * expectedMercHp(u.level ?? 1);
const mainHitOf = (u: Unit): HitSpec | undefined => u.abilities.find(a => a.hit)?.hit;
const DMG_TYPES: DamageType[] = ['Fire', 'Frost', 'Lightning', 'Chaos'];

/** a merc card with no hit still flips coins when a number in it has coins (D-0255: each its own flip) */
export function needsFlip(effs: Effect[]): boolean {
  return effs.some(e =>
    ((e.k === 'heal' || e.k === 'shield' || e.k === 'hurt') && e.power != null) || (e.k === 'stack' && e.flat == null) || e.k === 'cashIn' ||
    (e.k === 'state' && e.state === 'frostguard') || (e.k === 'state' && e.state === 'guarded' && !!e.guardShield) ||
    (e.k === 'if' && (needsFlip(e.then) || needsFlip(e.else ?? []))) || (e.k === 'onKill' && needsFlip(e.then)) || (e.k === 'clearCorpses' && needsFlip(e.then ?? [])));
}

/** read the user's action tokens and spend one copy of each that applies (statuses.md: spent on use; D-0204 F44) */
function takeBuffs(c: Ctx, u: Unit, attack: boolean, flips: boolean): Buffs {
  const b: Buffs = { ...NO_BUFFS };
  const take = (k: Parameters<typeof tokPot>[1]): number => { const v = tokPot(u, k); if (hasTok(u, k)) spendTok(c, u, k); return v; };
  if (attack) {
    b.str = take('strength');
    b.weak = take('weak');
    b.keenPlus = plusHeld(u, 'keen');
    b.keen = take('keen');
  }
  if (flips) b.bless = take('blessed') - take('cursed');
  b.emp = take('empowered');
  b.ling = hasTok(u, 'lingering');
  if (b.ling) spendTok(c, u, 'lingering');
  return b;
}

// ------------------------------------------------------------ the action

/** an ability use with Echo (D-0204 F21) and the repeat coin mod; the repeat pays no costs */
/** one action; the fight's end waits until the whole action has resolved (working: the last kill doesn't cut an area hit short) */
export function perform(c: Ctx, u: Unit, ab: Ability, ts: TargetSet, o: UseOpts = {}): void {
  const held = c.holdEnd;
  c.holdEnd = true;
  try { performHeld(c, u, ab, ts, o); } finally { c.holdEnd = held; }
  if (!held) checkEnd(c);
}
function performHeld(c: Ctx, u: Unit, ab: Ability, ts: TargetSet, o: UseOpts): void {
  const echo = hasTok(u, 'echo');
  if (echo) spendTok(c, u, 'echo');
  useAbility(c, u, ab, ts, o);
  let repeats = echo ? 1 : 0;
  if (ab.coin?.repeatChance && R.chance(c.s.rng, ab.coin.repeatChance)) repeats++;
  for (let k = 0; k < repeats; k++) {
    if (!active(c.f, u) || c.f.result || !alive(c.f, 'foe').length || !alive(c.f, 'merc').length) return;
    const ok = ts.ids.every(id => { const x = c.f.units[id]!; return onLine(c.f, x) && (!x.dead || x.corpse); });
    const sets = targetSets(c, u, atRank(c, u, ab));
    const again = ok ? ts : sets[0];
    if (!again) return;
    emit(c, { t: 'info', text: `${u.name} acts again!` });
    useAbility(c, u, ab, again, { ...o, free: true });
  }
}

export function useAbility(c: Ctx, u: Unit, ab0: Ability, ts0: TargetSet, o: UseOpts = {}): void {
  let ab = atRank(c, u, ab0);
  const ts = randomTarget(c, u, ab) ?? ts0; // D-0281: a random card rolls its foe now
  const mainU = ts.main ? c.f.units[ts.main] : c.f.units[ts.ids[0]!];
  if (ab.hit && (ab.hit.type === 'bloodline' || ab.hit.type === 'anyElement')) {
    const type: DamageType = ab.hit.type === 'bloodline' ? (u.bloodline ?? 'Fire')
      : o.element ?? DMG_TYPES.reduce((a, b) => (mainU && defense(mainU, b) < defense(mainU, a) ? b : a)); // the player's pick; auto turns take the weakest Defense
    ab = { ...ab, hit: { ...ab.hit, type } };
  }
  if (!o.free) payCosts(c, u, ab0, ab);
  const nm = (id: string): string => (id === u.id ? 'self' : c.f.units[id]!.name);
  const names = ts.ids.map(nm).join(', ');
  const allyNames = ab.rider && o.ally && ab.rider.target.side !== 'self' ? ' + ' + o.ally.ids.map(nm).join(', ') : ''; // every target is named (playtest step 1)
  emit(c, { t: 'use', unit: u.id, ability: ab0.id, targets: [...ts.ids], shown: o.shown, text: `${u.name} uses ${ab.name}${o.shown ? ' (shown)' : ''}${ab.target.side === 'self' ? '' : ' → ' + names}${allyNames}${o.free ? ' (again)' : ''}.` });

  const attack = !!ab.hit;
  const flips = u.side === 'merc' && (attack || needsFlip(ab.effects));
  const b = takeBuffs(c, u, attack, flips);
  const act: Act = {
    u, ab, card: ab.target, ts, shown: !!o.shown, b, coins: coinsFor(u, ab), p: u.side === 'merc' ? headsChance(c, u, b.bless, ab, attack ? mainU : undefined) : 0, crit: false,
    flip: null, pre: {}, sc: {}, took: {}, touched: new Set(), gm: {}, missed: new Set(),
    shockDone: new Set(), dealt: 0, kills: [], spread: {}, selfGot: new Set(), ...(o.dir ? { dir: o.dir } : {}),
  };
  if (ab.effects.some(e => e.k === 'clearCorpses')) act.corpses = ts.ids.filter(id => c.f.units[id]!.corpse);
  for (const e of ab.effects) if (e.k === 'spread' && mainU) act.spread[e.stack] = mainU.stacks.filter(s => s.kind === e.stack).map(s => ({ potency: s.potency, count: s.count }));
  for (const e of ab.effects) if (e.k === 'step' && e.first) selfStep(c, u, e.dir, e.n ?? 1, o.dir);

  if (ab.hit) doHits(c, act); // a no-hit card's numbers each flip their own coins as they resolve (D-0255)
  applyEffects(c, act, ab.effects, null, defaultTo(ab.target));
  if (ab.rider && o.ally && active(c.f, u)) {
    const sub: Act = { ...act, card: ab.rider.target, ts: o.ally, took: {}, missed: new Set(), pre: {}, sc: {} };
    applyEffects(c, sub, ab.rider.effects, null, defaultTo(ab.rider.target));
  }
  if (attack) afterAttack(c, act);
}

const defaultTo = (t: Targeting): EffectTo => (t.side === 'self' ? 'self' : 'target');

function payCosts(c: Ctx, u: Unit, ab0: Ability, ab: Ability): void {
  const cost = ab.cost;
  if (cost?.cd && R.chance(c.s.rng, H(u).cdSkip ?? 0)) emit(c, { t: 'info', text: `${u.name}'s ${ab.name} skips its cooldown!` }); // Flexible kit mod
  else if (cost?.cd) u.cooldowns[ab0.id] = cost.cd + (u.cdRound === c.f.round ? 0 : 1); // ticks at the end of the user's last turn this round: cd N = N rounds out
  if (cost?.usesFight != null) u.uses[ab0.id] = (u.uses[ab0.id] ?? 0) + 1;
  if (cost?.usesQuest != null) (u.questUses ??= {})[ab0.id] = (u.questUses[ab0.id] ?? 0) + 1; // counted per quest; the quest layer resets it
  if (cost?.stress) addStress(c, u, cost.stress); // D-0072
  if (cost?.hpShare) {
    const loss = Math.min(u.hp - 1, ceil(cost.hpShare * u.maxHp));
    if (loss > 0) { u.hp -= loss; emit(c, { t: 'info', text: `${u.name} pays ${loss} HP.` }); }
  }
}

function doHits(c: Ctx, act: Act): void {
  const { u, ab, b } = act, hit = ab.hit!;
  const mainU = c.f.units[act.ts.main ?? act.ts.ids[0]!];
  const sp = hit.mods?.find(m => m.k === 'whileStealth');
  const power = sp && sp.k === 'whileStealth' && hasState(u, 'stealth') ? sp.power : hit.power;
  const critAdd = (hit.mods ?? []).reduce((s, m) => s + (m.k === 'crit' ? m.add : 0), 0);
  if (u.side === 'merc' && mainU?.side === 'foe' && hasTok(mainU, 'cursed')) spendTok(c, mainU, 'cursed'); // D-0230: the Cursed foe's copy goes with the flip it helped
  for (let h = 0; h < (hit.hits ?? 1); h++) {
    let x: Flip;
    if (u.side === 'merc') { // D-0255: round(power × coins) coins, each heads 1 damage; after a crit, the card's later hits are all heads too
      const n = coinsOf(power, act.coins);
      x = act.crit ? { coins: n, heads: n, crit: true } : flip(c, n, act.p, b.keenPlus ? 1 : P.mercCrit + (H(u).crit ?? 0) + (u.hp < u.maxHp / 2 ? H(u).critBelowHalf ?? 0 : 0) + b.keen + critAdd, ab.coin); // D-0092: 5% per hit
      emit(c, { t: 'flip', unit: u.id, coins: x.coins, heads: x.heads, crit: x.crit, text: flipText(u, x) });
      if (x.crit) act.crit = true;
    } else {
      x = { coins: 0, heads: 0, crit: !act.shown && R.chance(c.s.rng, b.keenPlus ? 1 : (u.crit ?? P.foeCrit) + b.keen) }; // never on a shown hit (D-0203); Deadly is baked into crit
    }
    act.flip ??= x;
    act.ts.ids.forEach((id, i) => strike(c, act, c.f.units[id]!, act.ts.shares[i] ?? 1, x));
  }
  const carry = ab.effects.find(e => e.k === 'onKill' && e.carry);
  if (carry && act.kills.length && act.flip && active(c.f, u)) {
    const nx = targetSets(c, u, ab)[0];
    if (nx) { emit(c, { t: 'info', text: 'The swing carries on!' }); strike(c, act, c.f.units[nx.main ?? nx.ids[0]!]!, 1, act.flip); }
  }
}

function strike(c: Ctx, act: Act, t0: Unit, share: number, x: Flip): void {
  const { u, ab, b } = act, hit = ab.hit!;
  const single = (ab.target.area ?? 'one') === 'one';
  const t = single && t0.side !== u.side ? guardOf(c, t0, u) : t0;
  if (t !== t0 && !act.took[t0.id]) {
    act.took[t0.id] = t.id;
    emit(c, { t: 'info', text: `${t.name} guards ${t0.name}!` });
    const g = getState(t0, 'guarded');
    if (g?.guardShield) addShield(c, t, t, g.guardShield);
  }
  if (!onLine(c.f, t) || (t.dead && !t.corpse) || act.missed.has(t.id)) return;
  let gm = 1;
  if (!act.touched.has(t.id)) {
    act.touched.add(t.id);
    if (!t.corpse && t.side !== u.side) {
      const piercing = !!H(u).piercing; // D-0206: ignores Block and Dodge
      if (hasTok(t, 'dodge') && !piercing) {
        const dp = tokPot(t, 'dodge');
        spendTok(c, t, 'dodge');
        if (R.chance(c.s.rng, dp)) {
          act.missed.add(t.id);
          emit(c, { t: 'miss', unit: u.id, target: t.id, why: 'dodge', text: `${t.name} dodges!` });
          return;
        }
      }
      gm = guardMult(t, piercing);
      if (!piercing && hasTok(t, 'block')) spendTok(c, t, 'block');
      if (hasTok(t, 'vulnerable')) spendTok(c, t, 'vulnerable');
      act.gm[t.id] = gm;
    }
  } else gm = act.gm[t.id] ?? 1;
  const base = (u.side === 'merc' ? x.heads * P.hit : foeHit(u, hit)) * share * (1 + b.emp); // D-0255: the merc's flip already holds the power
  const pre = offense(c, u, ab, hit, t, base, b, u.side === 'foe' && x.crit);
  if (u.side === 'merc') act.sc[t.id] ??= share * offense(c, u, ab, hit, t, 1, b, false); // D-0255: what still scales a hit-based stack after its own flip
  const shock = !act.shockDone.has(t.id) && t.stacks.some(s => s.kind === 'shocked');
  const r = finish(u, t, hit.type as DamageType, pre, { shown: act.shown, gmult: gm, shock });
  act.pre[t.id] = (act.pre[t.id] ?? 0) + pre;
  const wasCorpse = t.corpse;
  const res = applyDamage(c, u, t, r.dmg, { type: hit.type as DamageType, direct: true, crit: x.crit, shocked: r.shocked });
  if (r.shocked) { act.shockDone.add(t.id); dropStacks(c, t, 'shocked', 'spent'); } // every instance is cashed by that hit (D-0195)
  act.dealt += res.dealt;
  if (res.dealt > 0 && t.side !== u.side) t.lastAttacker = u.id;
  if (res.dealt > 0 && u.side === 'foe' && x.crit && t.side === 'merc' && !t.dead) addStress(c, t, P.stressCritTaken);
  if (res.killed && !wasCorpse) act.kills.push(t.id);
}

// ------------------------------------------------------------ effects

function targetsFor(c: Ctx, act: Act, to: EffectTo, focus: Unit | null): Unit[] {
  const { u, ts } = act;
  const ok = (x: Unit | undefined): x is Unit => !!x && !x.dead && !x.corpse && onLine(c.f, x) && !act.missed.has(x.id);
  const viaGuard = (id: string): Unit => c.f.units[act.took[id] ?? id]!;
  switch (to) {
    case 'self': return active(c.f, u) ? [u] : [];
    case 'target': return focus ? [focus].filter(ok) : [...new Set(ts.ids.map(viaGuard))].filter(ok);
    case 'main': return focus ? [focus].filter(ok) : [viaGuard(ts.main ?? ts.ids[0]!)].filter(ok);
    case 'allies': return alive(c.f, u.side);
    case 'otherAllies': return alive(c.f, u.side).filter(x => x !== u);
    case 'mainNeighbours': {
      const m = c.f.units[ts.main ?? ts.ids[0]!]!, L = lineUnits(c.f, m.side), i = L.indexOf(m);
      return i < 0 ? [] : [L[i - 1], L[i + 1]].filter(ok);
    }
  }
}

/** D-0255: one number's own flip on a merc card: round(q × coins) coins at the card's heads chance and coin mods, all heads after a hit crit */
function ownFlip(c: Ctx, act: Act, q: number, what: string): number {
  const n = coinsOf(q, act.coins);
  const x: Flip = act.crit ? { coins: n, heads: n, crit: true } : flip(c, n, act.p, 0, act.ab.coin);
  emit(c, { t: 'flip', unit: act.u.id, coins: x.coins, heads: x.heads, crit: x.crit, for: what, text: flipText(act.u, x, what) });
  return x.heads;
}
/** an effect's flip, made once on first use (shared by all its targets, like the hit's) */
const lazyFlip = (c: Ctx, act: Act, q: number | undefined, what: string): (() => number) => {
  let h: number | undefined;
  return () => (h ??= act.u.side === 'merc' && q != null ? ownFlip(c, act, q, what) : 0);
};
/** `hd`: the effect's own heads (D-0255) */
function amountOf(act: Act, a: { power?: number; flat?: number; maxHpShare?: number }, t: Unit, hd: () => number): number {
  const { u, b } = act;
  let v = 0;
  if (a.power != null) v += u.side === 'merc' ? hd() * P.hit : a.power * P.foeHealUnit * u.maxHp;
  if (a.flat != null) v += a.flat;
  v *= 1 + b.emp;
  if (a.maxHpShare != null) v += a.maxHpShare * t.maxHp;
  return v;
}
/** merc heals and shields: at most 15% of the target's max HP, area half (D-0115 → D-0178) */
function healCap(act: Act, t: Unit, to: EffectTo | undefined): number {
  if (act.u.side !== 'merc') return Infinity;
  const area = act.card.area === 'all' || act.card.area === 'pair' || to === 'allies' || to === 'otherAllies';
  return P.healCap * t.maxHp * (area ? P.areaHealCapMult : 1);
}

export function applyEffects(c: Ctx, act: Act, effs: Effect[], focus: Unit | null, defTo: EffectTo): void {
  const { u, ab } = act;
  for (const e of effs) {
    if (c.f.result) return;
    const to = (('to' in e && e.to) || defTo) as EffectTo;
    const each = (fn: (t: Unit) => void): void => { for (const t of targetsFor(c, act, to, focus)) fn(t); };
    switch (e.k) {
      case 'token': each(t => giveToken(c, act, t, e)); break;
      case 'state': each(t => giveState(c, act, t, e)); break;
      case 'stack': { const hd = lazyFlip(c, act, stackShare(act, e.stack, e), STATUS_WORD[e.stack]); each(t => giveStack(c, act, t, e.stack, e, hd)); break; }
      case 'elementStack': {
        const type = ab.hit?.type;
        if (type && type in ELEMENT_STACK) {
          const k = ELEMENT_STACK[type as DamageType], hd = lazyFlip(c, act, stackShare(act, k, e), STATUS_WORD[k]);
          each(t => giveStack(c, act, t, k, { share: e.share }, hd));
        }
        break;
      }
      case 'heal': { const hd = lazyFlip(c, act, e.power, 'heal'); each(t => {
        let a = amountOf(act, e, t, hd);
        if (e.triage) a *= 1 + e.triage * (1 - t.hp / t.maxHp);
        if (e.desperate) a *= 1 + e.desperate * (1 - u.hp / u.maxHp);
        a *= Math.max(0, 1 + (H(u).incHealGiven ?? 0));
        const r = healUnit(c, u, t, Math.min(a, healCap(act, t, e.to)));
        if (e.overflowShield && r.over > 0) addShield(c, u, t, r.over * e.overflowShield);
      }); break; }
      case 'shield': { const hd = lazyFlip(c, act, e.power, 'shield'); each(t => addShield(c, u, t, Math.min(amountOf(act, e, t, hd) * Math.max(0, 1 + (H(u).incShieldGiven ?? 0)), healCap(act, t, e.to)))); break; }
      case 'hurt': { const hd = lazyFlip(c, act, e.power, `${e.type} damage`); each(t => {
        const pre = offense(c, u, ab, undefined, t, amountOf(act, e, t, hd), NO_BUFFS, false);
        const r = finish(u, t, e.type, pre, { shown: act.shown, gmult: 1, shock: false });
        applyDamage(c, u, t, r.dmg, { type: e.type, direct: true });
      }); break; }
      case 'leechHit': if (act.dealt > 0) healUnit(c, u, u, act.dealt * e.share); break;
      case 'step': if (!e.first) selfStep(c, u, e.dir, e.n ?? 1, act.dir); break;
      case 'push': case 'pull': {
        const id0 = act.ts.main ?? act.ts.ids[0]!, m = c.f.units[act.took[id0] ?? id0]!; // D-0207: lands on the unit attacked, the guard if it took it
        if (!onLine(c.f, m) || (m.dead && !m.corpse) || act.missed.has(m.id) || m.side === u.side) break;
        if (!rollLand(c, u, m, { move: true }, 'move', e.chance, ab.coin?.land ?? 0)) break;
        shiftUnit(c, m, e.k === 'push' ? -e.n : e.n, true);
        break;
      }
      case 'allyStep': each(t => {
        if (t === u) return;
        const d = e.dir === 'either' ? act.dir ?? bestDir(c, t) : e.dir; // a merc card's direction is the player's pick
        if (shiftUnit(c, t, d * (e.n ?? 1), false)) applyEffects(c, act, (d > 0 ? e.onForward : e.onBack) ?? [], t, 'target'); // D-0281: n ranks
      }); break;
      case 'swapPair': {
        const [a, b2] = act.ts.ids.map(id => c.f.units[id]!);
        if (a && b2 && !pinned(a) && !pinned(b2)) swapUnits(c, a, b2);
        break;
      }
      case 'cleanse': each(t => {
        const bad = badKinds(t);
        const list = e.what === 'all' ? bad : e.what === 'one' ? bad.slice(0, 1) : e.what.filter(k => isBad(k));
        for (const k of list) removeStatus(c, t, k);
      }); break;
      case 'end': each(t => { for (const k of e.what) removeStatus(c, t, k); }); break;
      case 'burst': each(t => {
        const ins = t.stacks.filter(s => s.kind === e.stack);
        const tot = ins.reduce((a, s) => a + s.potency * (s.count ?? 1), 0);
        if (!ins.length) return;
        dropStacks(c, t, e.stack);
        if (e.stack === 'regen') healUnit(c, u, t, tot);
        else applyDamage(c, u, t, tot, { type: STACK_TYPE[e.stack] ?? 'Physical', direct: false, dot: true, label: `(all its ${e.stack})` });
      }); break;
      case 'cashIn': {
        let selfN = 0;
        each(t => {
          let n = 0;
          const kinds = e.what === 'bad' ? badKinds(t) : [e.what];
          for (const k of kinds) {
            if (e.per === 'kind') n += 1;
            else if (e.per === 'instance') n += t.stacks.filter(s => s.kind === k).length || (t.tokens.some(x => x.kind === k) || t.states.some(x => x.kind === k) ? 1 : 0);
            else n += t.tokens.filter(x => x.kind === k).reduce((a, x) => a + x.copies, 0) + t.stacks.filter(s => s.kind === k).length + (t.states.some(x => x.kind === k) ? 1 : 0);
            removeStatus(c, t, k);
          }
          if (!n) return;
          emit(c, { t: 'info', text: `${t.name} cashes in ${n}.` });
          if (e.gainTo === 'self') selfN += n;
          else gain(c, act, t, e, n);
        });
        if (selfN) gain(c, act, u, e, selfN);
        break;
      }
      case 'spread': {
        const snap = act.spread[e.stack] ?? [];
        if (!snap.length) break;
        for (const x of targetsFor(c, act, 'mainNeighbours', null)) {
          if (x.side !== u.side && BAD_STACKS.has(e.stack) && wardStops(c, x, e.stack)) continue;
          for (const s of snap) pushStack(c, x, e.stack, s.potency, s.count ?? 0, u.id);
        }
        break;
      }
      case 'if': {
        const ts = focus ? [focus] : defTo === 'self' ? [u] : targetsFor(c, act, 'target', null);
        for (const t of ts) applyEffects(c, act, cond(c, u, t, e.cond) ? e.then : e.else ?? [], t, defTo);
        break;
      }
      case 'onKill': if (act.kills.length) applyEffects(c, act, e.then, null, 'self'); break;
      case 'clearCorpses': { // D-0281: the corpses the hit touched are cleared (the hit may have cleared them already)
        const hit = (act.corpses ?? []).filter(id => act.touched.has(id) && !act.missed.has(id));
        for (const id of hit) { const x = c.f.units[id]!; if (x.corpse) clearCorpse(c, x); }
        if (hit.length && e.then?.length) applyEffects(c, act, e.then, null, 'self');
        break;
      }
      case 'executeBelow': each(t => {
        if (t.side === u.side || t.boss || t.hp / t.maxHp >= e.share) return;
        emit(c, { t: 'info', text: `${t.name} is executed!` });
        die(c, t, u, true);
        act.kills.push(t.id);
      }); break;
      case 'cooldowns': {
        const list = to === 'self' ? [u] : targetsFor(c, act, to, focus);
        for (const t of list) for (const k of Object.keys(t.cooldowns)) if (!(t === u && k === ab.id)) t.cooldowns[k] = Math.max(0, t.cooldowns[k]! + e.delta);
        emit(c, { t: 'info', text: `Cooldowns ${e.delta < 0 ? 'cut' : 'raised'} by ${Math.abs(e.delta)}.` });
        break;
      }
      case 'extraTurn': each(t => { // D-0281: the user acting again (to 'self') takes its extra turn once, right after this one
        if (t === u && c.f.queue[0] === u.id) return;
        c.f.queue.unshift(t.id);
        emit(c, { t: 'info', text: `${t.name} acts again next!` });
      }); break;
      case 'stress': each(t => addStress(c, t, e.n)); break;
      case 'summon': summon(c, u, e.role, e.n); break;
      case 'text': emit(c, { t: 'info', text: e.line }); break;
      default: {
        const never: never = e;
        void never;
      }
    }
  }
}

/** cash-in: per status removed, heal / shield power; a merc flips round(power × n × coins) for the total (D-0255) */
function gain(c: Ctx, act: Act, t: Unit, e: { heal?: number; shield?: number }, n: number): void {
  const merc = act.u.side === 'merc', emp = merc ? 1 + act.b.emp : 1, foeUnit = P.foeHealUnit * act.u.maxHp;
  const amt = (q: number, what: string): number => (merc ? ownFlip(c, act, q * n, what) * P.hit * emp : foeUnit * q * n);
  if (e.heal) healUnit(c, act.u, t, Math.min(amt(e.heal, 'heal'), healCap(act, t, undefined)));
  if (e.shield) addShield(c, act.u, t, Math.min(amt(e.shield, 'shield'), healCap(act, t, undefined)));
}

type TokenEff = Extract<Effect, { k: 'token' }>;
type StateEff = Extract<Effect, { k: 'state' }>;

function giveToken(c: Ctx, act: Act, t: Unit, e: TokenEff): void {
  const { u } = act;
  if (t.side !== u.side && BAD_TOKENS.has(e.token)) {
    if (e.token === 'stun' && H(t).unstunnable) { emit(c, { t: 'status', unit: t.id, status: 'stun', change: 'resisted', text: `${t.name} can't be stunned.` }); return; }
    if (!rollLand(c, u, t, { token: e.token }, e.token, e.chance, act.ab.coin?.land ?? 0)) return;
  }
  let n = e.copies ?? P.defaultCopies[e.token] ?? 1;
  if (e.copiesPerThirdHpLost) n += Math.floor(3 * (1 - u.hp / u.maxHp));
  if (act.b.ling) n++; // D-0204 F21
  const got = addTok(c, t, e.token, !!e.plus, n, e.then);
  if (got && e.token === 'stun' && t.intents?.length) { // D-0117: a landed stun cancels the shown big move
    const big = t.intents.filter(i => i.big);
    if (big.length) { t.intents = t.intents.filter(i => !i.big); t.stunCancelled = true; emit(c, { t: 'info', text: `${t.name}'s big move is interrupted!` }); }
  }
}

function giveState(c: Ctx, act: Act, t: Unit, e: StateEff): void {
  const { u } = act;
  if (t.side !== u.side && BAD_STATES.has(e.state)) {
    if (!rollLand(c, u, t, { state: e.state }, e.state, e.chance, act.ab.coin?.land ?? 0)) return;
    if (wardStops(c, t, e.state)) return;
  }
  const turns = (e.turns ?? P.defaultTurns[e.state] ?? 1) + (act.b.ling ? 1 : 0);
  let potency = e.potency;
  if (e.state === 'riposte') potency ??= u.side === 'merc' ? (turns <= 1 ? P.riposte1 : P.riposte2) : P.foeRiposte; // D-0204 F12
  if (e.state === 'leech') potency ??= P.leechShare;
  if (e.state === 'riposte' && u.side === 'foe') potency = e.potency ?? P.foeRiposte * foeHit(u, mainHitOf(u)); // foe cards: a flat number
  // D-0255: a merc's Frostguard potency and guard shield are their own flips at cast (round(share × coins) coins), potency at least 1
  if (e.state === 'frostguard') potency = u.side === 'merc' ? Math.max(1, ownFlip(c, act, e.potency ?? P.dotShare, 'Frostguard')) * P.hit : e.potency ?? ceil(P.foeDotShare * foeHit(u, mainHitOf(u)));
  const guardShield = e.guardShield ? (u.side === 'merc' ? ownFlip(c, act, e.guardShield, 'guard shield') * P.hit : e.guardShield * P.foeHealUnit * u.maxHp) : undefined;
  addState(c, t, e.state, turns, {
    potency, source: u.id, survive: e.survive, then: e.then,
    ...(guardShield ? { guardShield } : {}), ...(e.state === 'riposte' && u.side === 'merc' ? { coins: act.coins } : {}),
  });
  if (t === u) act.selfGot.add(e.state);
  if (e.state === 'taunt' || e.state === 'stealth') retarget(c, other(t.side));
}

/** shown intents follow Taunt and Stealth the moment they land, so what is shown is what will happen (working) */
function retarget(c: Ctx, side: 'merc' | 'foe'): void {
  for (const x of alive(c.f, side)) for (const it of x.intents ?? []) {
    const ab = x.abilities.find(a => a.id === it.ability);
    if (!ab) continue;
    const sets = targetSets(c, x, atRank(c, x, ab));
    if (!sets.length || sets.some(ts => (ts.main ?? ts.ids[0]) === it.target)) continue;
    const to = sets[0]!.main ?? sets[0]!.ids[0]!;
    emit(c, { t: 'info', text: `${x.name} turns ${ab.name} on ${c.f.units[to]!.name}.` });
    it.target = to;
  }
}

type StackEff = { share?: number; of?: 'hit' | 'flip100' | 'heal100'; flat?: number; count?: number };
/** a hit's power on the card's flips, all its hits together (whileStealth counts): what a hit-based merc stack's coins scale with (D-0259) */
export const hitQ = (u: Unit, hit: HitSpec): number => {
  const sp = hit.mods?.find(m => m.k === 'whileStealth');
  return (sp && sp.k === 'whileStealth' && hasState(u, 'stealth') ? sp.power : hit.power) * (hit.hits ?? 1);
};
/** a stack's share: the merc's coins for it (D-0255; a hit-based one × the hit's power, D-0259) or the foe's share of its hit */
const stackShare = (act: Act, k: StackKind, e: StackEff): number | undefined => {
  if (e.flat != null) return undefined;
  const s = e.share ?? (k === 'shocked' ? P.shockedShare : k === 'regen' ? P.regenShare : act.u.side === 'foe' ? P.foeDotShare : P.dotShare);
  return act.u.side === 'merc' && act.ab.hit && stackBasis(act.ab, k, e) === 'hit' ? s * hitQ(act.u, act.ab.hit) : s;
};
/** what a stack is sized on: the card's hit, or a full flip (no-hit cards, Regen, `of`) */
export const stackBasis = (ab: Pick<Ability, 'hit'>, k: StackKind, e: { of?: string }): string => e.of ?? (k === 'regen' || !ab.hit ? 'flip100' : 'hit');
/** `hd`: a merc stack's own heads (D-0255) */
function giveStack(c: Ctx, act: Act, t: Unit, k: StackKind, e: StackEff, hd: () => number): void {
  const { u } = act;
  if (t.dead || t.corpse) return;
  let raw: number;
  if (e.flat != null) raw = e.flat;
  else if (u.side === 'merc') { // D-0255: heads of its own flip, at least 1 when it lands (replaces D-0178's 0 heads = none)
    raw = Math.max(1, hd()) * P.hit * (1 + act.b.emp);
    if (stackBasis(act.ab, k, e) === 'hit') raw *= act.sc[t.id] ?? 1; // a hit-based stack keeps the hit's splash share, Strength / Weak and damage mods (D-0255, D-0258)
  } else {
    const share = stackShare(act, k, e)!;
    if (stackBasis(act.ab, k, e) === 'hit') raw = share * (act.pre[t.id] ?? 0); // the foe's actual hit on that target (E-0017 rule 2)
    else raw = share * (k === 'regen' ? P.foeRegen * u.maxHp : foeHit(u, mainHitOf(u)));
  }
  if (raw <= 0) return;
  const potency = BAD_STACKS.has(k) ? cutPotency(t, k, raw) : ceil(raw);
  const count = (e.count ?? P.dotCount) + (act.b.ling ? 1 : 0);
  if (t.side !== u.side && BAD_STACKS.has(k) && wardStops(c, t, k)) return;
  pushStack(c, t, k, potency, count, u.id);
}

// ------------------------------------------------------------ after an attack

function afterAttack(c: Ctx, act: Act): void {
  const { u, ab } = act;
  if (u.stacks.some(s => s.kind === 'chilled')) { // D-0194: count −1 per damaging action
    for (const s of u.stacks) if (s.kind === 'chilled' && s.count != null) s.count--;
    const gone = u.stacks.filter(s => s.kind === 'chilled' && (s.count ?? 0) <= 0).length;
    u.stacks = u.stacks.filter(s => !(s.kind === 'chilled' && (s.count ?? 0) <= 0));
    if (gone) emit(c, { t: 'status', unit: u.id, status: 'chilled', change: 'spent', text: `${u.name}'s ❄ Chilled wears off.` });
  }
  // D-0204 F15: Stealth ends when its holder deals damage, but not on the action that gave it (a Stealth card's own rider hit)
  const keep = (act.kills.length > 0 && ab.effects.some(e => e.k === 'onKill' && e.keepStealth)) || act.selfGot.has('stealth');
  const st = getState(u, 'stealth');
  if (st && act.dealt > 0 && !keep) { if (st.survive && st.survive > 0) st.survive--; else endState(c, u, 'stealth'); } // D-0204 F15
  const leech = getState(u, 'leech');
  if (leech && act.dealt > 0) healUnit(c, u, u, act.dealt * (leech.potency ?? P.leechShare));
  for (const m of ab.hit?.mods ?? []) {
    if (m.k === 'perSelf' && m.end) removeStatus(c, u, m.status);
    if (m.k === 'morePerBad' && m.consume) for (const id of act.touched) { const t = c.f.units[id]!; if (!act.missed.has(id) && !t.dead) for (const k of badKinds(t)) removeStatus(c, t, k); }
  }
  for (const id of act.touched) {
    if (c.f.result) return;
    const t = c.f.units[id]!;
    if (act.missed.has(id) || t.corpse || t.dead || t.side === u.side) continue;
    if (u.side === 'foe') { // D-0206 on-hit mods
      const h = H(u);
      for (const ot of h.onHitTokens ?? []) giveToken(c, { ...act, b: { ...act.b, ling: false } }, t, { k: 'token', token: ot.token, plus: ot.plus, copies: ot.copies, chance: P.foeCardChance }); // Hexing
      if (h.onHitStress) addStress(c, t, h.onHitStress); // Dreadful
      if (h.knocking && onLine(c.f, t) && rollLand(c, u, t, { move: true }, 'move', P.foeCardChance)) shiftUnit(c, t, -1, true); // Knocking
    }
    if (t.dead || !active(c.f, u)) continue;
    if (hasState(t, 'vengeful')) addTok(c, t, 'strength', false, 1); // D-0204 F20
    const fg = getState(t, 'frostguard');
    if (fg?.potency && !wardStops2(c, u)) pushStack(c, u, 'chilled', cutPotency(u, 'chilled', fg.potency), P.dotCount, t.id); // D-0204 F19
    riposte(c, t, u);
  }
}
const wardStops2 = (c: Ctx, u: Unit): boolean => wardStops(c, u, 'chilled');


/** Riposte (state) or the Riposting mod (once a round): strikes back at every attack (statuses.md, D-0206) */
export function riposte(c: Ctx, h: Unit, att: Unit): void {
  if (h.dead || h.corpse || att.dead || !active(c.f, att) || hasTok(h, 'stun')) return;
  const st = getState(h, 'riposte');
  const share = H(h).riposteShare;
  const mod = !st && !!share && h.riposteRound !== c.f.round; // Riposting: once a round (D-0206)
  if (!st && !mod) return;
  if (mod) h.riposteRound = c.f.round;
  const pot = st ? st.potency ?? P.riposte1 : share!;
  let base: number;
  if (!st) { const mh = mainHitOf(h); base = pot * (h.baseHit ?? foeHit(h, mh) * (mh?.hits ?? 1)); } // Riposting: a share of its 1★ body's hit (enemies.md)
  else if (h.side === 'merc') {
    const x = flip(c, coinsOf(pot, st?.coins ?? coinsFor(h, { skill: 'Generic' })), headsChance(c, h, 0, undefined, att), 0); // D-0255: round(power × the stored coins)
    emit(c, { t: 'flip', unit: h.id, coins: x.coins, heads: x.heads, crit: false, for: 'Riposte', text: flipText(h, x, 'Riposte') });
    base = x.heads * P.hit;
  } else base = pot; // a foe's Riposte state is a flat number
  const pre = offense(c, h, { skill: 'Generic' }, undefined, att, base, NO_BUFFS, false);
  const shock = att.stacks.some(s => s.kind === 'shocked');
  const r = finish(h, att, 'Physical', pre, { shown: false, gmult: guardMult(att, false), shock });
  emit(c, { t: 'info', text: `${h.name} ripostes!` });
  applyDamage(c, h, att, r.dmg, { type: 'Physical', direct: true, shocked: r.shocked });
  if (r.shocked) dropStacks(c, att, 'shocked', 'spent');
}

// ------------------------------------------------------------ moves

export function swapUnits(c: Ctx, a: Unit, b: Unit): void {
  const ids = order(c.f, a.side), i = ids.indexOf(a.id), j = ids.indexOf(b.id);
  if (i < 0 || j < 0) return;
  [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  setOrder(c.f, a.side, ids);
  emit(c, { t: 'swap', a: a.id, b: b.id, text: `${a.name} and ${b.name} swap places.` });
}

/** move u by d ranks (d > 0 forward); a pinned neighbour (Grappled, Immovable) stops it. Returns ranks moved. */
export function shiftUnit(c: Ctx, u: Unit, d: number, forced: boolean): number {
  const ids = order(c.f, u.side), from = rankOf(c.f, u);
  let moved = 0;
  for (let k = 0; k < Math.abs(d); k++) {
    const i = ids.indexOf(u.id), j = d > 0 ? i - 1 : i + 1;
    if (j < 0 || j >= ids.length) break;
    if (pinned(c.f.units[ids[j]!]!)) break;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    moved++;
  }
  if (moved) {
    setOrder(c.f, u.side, ids);
    const to = rankOf(c.f, u);
    emit(c, { t: 'move', unit: u.id, from, to, forced, text: `${u.name} ${forced ? (d < 0 ? 'is pushed back' : 'is pulled forward') : d > 0 ? 'steps forward' : 'steps back'} to rank ${to}.` });
  }
  return moved;
}

/** how many of u's abilities work from rank r */
function fitAt(u: Unit, r: number): number {
  const list = u.side === 'merc' ? u.abilities.filter(a => u.equipped.includes(a.id)) : u.abilities;
  return list.filter(a => a.from.includes(r as 1)).length;
}
function bestDir(c: Ctx, u: Unit): 1 | -1 {
  const ids = order(c.f, u.side), i = ids.indexOf(u.id), r = rankOf(c.f, u);
  const fw = i > 0 ? fitAt(u, r - 1) : -1, bk = i < ids.length - 1 ? fitAt(u, r + u.size) : -1;
  return fw >= bk ? 1 : -1;
}
export function selfStep(c: Ctx, u: Unit, dir: 1 | -1 | 'either' | 'any', n: number, pick?: 1 | -1): void {
  if (dir === 'any') {
    const r = rankOf(c.f, u);
    let best = r, bv = fitAt(u, r);
    for (let x = 1; x <= Math.min(3, order(c.f, u.side).length); x++) if (fitAt(u, x) > bv) { bv = fitAt(u, x); best = x; }
    if (best !== r) shiftUnit(c, u, r - best, false);
    return;
  }
  shiftUnit(c, u, (dir === 'either' ? pick ?? bestDir(c, u) : dir) * n, false);
}

function summon(c: Ctx, u: Unit, role: string, n: number): void {
  const tpl = c.f.templates?.[role];
  if (!tpl) { emit(c, { t: 'info', text: `${u.name} calls for help, but none comes.` }); return; }
  for (let k = 0; k < n; k++) {
    const size = c.f.lines[u.side].length;
    if (size + tpl.size > 4) return;
    const id = `s${c.f.nextId++}`;
    const x: Unit = { ...JSON.parse(JSON.stringify(tpl)) as Unit, id, side: u.side };
    c.f.units[id] = x;
    uniqueName(c.f, x);
    setOrder(c.f, u.side, [...order(c.f, u.side), id]);
    emit(c, { t: 'summon', unit: id, text: `${x.name} joins the fight!` });
  }
}

export { other };
