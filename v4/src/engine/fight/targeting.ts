// Who an ability reaches (types.ts Targeting; E-0012 targetSets) and whether it can be used now.

import type { Ability, Targeting, Unit } from '../types';
import { P } from '../params';
import * as R from '../rng';
import { getState, hasState, lineUnits, occupies, other, rankOf, type Ctx } from './core';
import { cond } from './damage';

export interface TargetSet { main: string | null; ids: string[]; shares: number[] }
/** the id a command names for a set */
export const setKey = (ts: TargetSet): string => ts.main ?? ts.ids[0]!;

/** the ability as used from the unit's current rank (byRank patch) */
export function atRank(c: Ctx, u: Unit, ab: Ability): Ability {
  const p = ab.byRank?.[rankOf(c.f, u) as 1];
  return p ? { ...ab, ...p } : ab;
}

export function usable(c: Ctx, u: Unit, ab: Ability): boolean {
  if ((u.cooldowns[ab.id] ?? 0) > 0) return false;
  const used = u.uses[ab.id] ?? 0;
  if (ab.cost?.usesFight != null && used >= ab.cost.usesFight) return false;
  if (ab.cost?.usesQuest != null && (u.questUses?.[ab.id] ?? 0) >= ab.cost.usesQuest) return false;
  if (ab.cost?.hpShare && u.hp <= 1) return false;
  if (ab.cost?.only && !cond(c, u, null, ab.cost.only)) return false; // D-0281: only from Stealth, only while hurt
  if (ab.effects.length && ab.effects.every(e => e.k === 'summon' && !canSummon(c, u, e.role))) return false; // working: no wasted call
  return occupies(c.f, u, ab.from);
}

/** a summon has a template and a free rank on the summoner's line */
export function canSummon(c: Ctx, u: Unit, role: string): boolean {
  const tpl = c.f.templates?.[role];
  return !!tpl && c.f.lines[u.side].length + tpl.size <= 4;
}

const stealthReach = (u: Unit, ab: Pick<Ability, 'hit'>): boolean =>
  hasState(u, 'stealth') && !!ab.hit?.mods?.some(m => m.k === 'whileStealth' && m.reachAny);

/** Stealth units are skipped unless every candidate has it; Taunt forces taunters (statuses.md) */
function redirect(c: Unit[]): Unit[] {
  const vis = c.filter(x => !hasState(x, 'stealth'));
  if (vis.length) c = vis;
  const tt = c.filter(x => hasState(x, 'taunt'));
  return tt.length ? tt : c;
}

export function targetSets(c: Ctx, u: Unit, ab: { target: Targeting; hit?: Ability['hit'] }): TargetSet[] {
  const t = ab.target, area = t.area ?? 'one';
  const one = (x: Unit): TargetSet => ({ main: x.id, ids: [x.id], shares: [1] });
  if (t.side === 'self') return [one(u)];
  const inR = (x: Unit): boolean => occupies(c.f, x, t.ranks);
  if (t.side === 'ally') {
    const L = lineUnits(c.f, u.side).filter(x => !x.dead);
    const i = L.indexOf(u);
    if (i < 0) return [];
    if (t.withBehind) return [{ main: u.id, ids: L[i + 1] ? [u.id, L[i + 1]!.id] : [u.id], shares: L[i + 1] ? [1, 1] : [1] }];
    let cand = t.adjacent ? [L[i - 1], L[i + 1]].filter((x): x is Unit => !!x) : L.filter(inR);
    if (t.other) cand = cand.filter(x => x !== u);
    if (!cand.length) return [];
    if (area === 'all') return [{ main: null, ids: cand.map(x => x.id), shares: cand.map(() => 1) }];
    if (area === 'pair') return pairs(L, cand);
    if (t.pick === 'lowestHp') cand = [cand.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a))];
    return cand.map(one);
  }
  const L = lineUnits(c.f, other(u.side));
  const reachAny = stealthReach(u, ab);
  let cand = L.filter(x => reachAny || inR(x));
  if (t.pick) cand = cand.filter(x => !x.corpse); // auto-picks never choose a corpse
  if (t.pick === 'marked') cand = L.filter(x => !x.corpse && hasState(x, 'marked'));
  if (t.pick === 'lastAttacker') { const x = u.lastAttacker ? c.f.units[u.lastAttacker] : undefined; cand = x && !x.dead && x.side !== u.side && L.includes(x) ? [x] : []; }
  if (!cand.length) return [];
  if (area === 'all') return [{ main: null, ids: cand.map(x => x.id), shares: cand.map(() => 1) }];
  if (area === 'pair') return pairs(L, cand);
  cand = redirect(cand);
  if (t.pick === 'lowestHp') cand = [cand.reduce((a, b) => (b.hp + b.shield < a.hp + a.shield ? b : a))];
  if (t.pick === 'random') return [one(cand[0]!)]; // D-0281: one choice; randomTarget rolls the foe when the card is used
  const splash = ab.hit?.splash;
  if (area === 'arc') return cand.map(x => {
    const i = L.indexOf(x), s: TargetSet = { main: x.id, ids: [x.id], shares: [1] };
    for (const y of [L[i - 1], L[i + 1]]) if (y) { s.ids.push(y.id); s.shares.push(splash ?? 0.5); }
    return s;
  });
  if (area === 'bounce') return cand.map(x => {
    const i = L.indexOf(x), y = L[i + 1] ?? L[i - 1], s: TargetSet = { main: x.id, ids: [x.id], shares: [1] };
    if (y) { s.ids.push(y.id); s.shares.push(splash ?? 0.6); }
    return s;
  });
  if (area === 'chain') return cand.map(x => {
    const i = L.indexOf(x), ch = ab.hit?.chain ?? [1, 0.5], s: TargetSet = { main: x.id, ids: [], shares: [] };
    for (let k = 0; k < ch.length && L[i + k]; k++) { s.ids.push(L[i + k]!.id); s.shares.push(ch[k]!); }
    return s;
  });
  return cand.map(one);
}

/** D-0281: a 'random' card's foe, rolled now among the foes it could reach (Stealth and Taunt redirect as for any single pick) */
export function randomTarget(c: Ctx, u: Unit, ab: { target: Targeting; hit?: Ability['hit'] }): TargetSet | null {
  if (ab.target.pick !== 'random') return null;
  const all = targetSets(c, u, { ...ab, target: { ...ab.target, pick: undefined } }).filter(ts => ts.ids.every(id => !c.f.units[id]!.corpse));
  return all.length ? R.pick(c.s.rng, all) : null;
}

function pairs(L: Unit[], cand: Unit[]): TargetSet[] {
  const out: TargetSet[] = [];
  for (let k = 0; k + 1 < L.length; k++) if (cand.includes(L[k]!) && cand.includes(L[k + 1]!)) out.push({ main: L[k]!.id, ids: [L[k]!.id, L[k + 1]!.id], shares: [1, 1] });
  return out;
}

/** the guard that takes a single-target attack meant for t (Guarded state; single-target hits only, working) */
export function guardOf(c: Ctx, t: Unit, att: Unit): Unit {
  const g = getState(t, 'guarded');
  if (!g?.source) return t;
  const x = c.f.units[g.source];
  return x && !x.dead && !x.corpse && x !== att && x.side === t.side ? x : t;
}

export const isAttack = (ab: Pick<Ability, 'hit' | 'target'>): boolean => !!ab.hit && ab.target.side === 'foe';
/** a support rider's attack joins only from the attack's own ranks (D-0121 → D-0173) */
export const attackReady = (c: Ctx, u: Unit, ab: Ability): boolean => !ab.rider?.atkFrom || occupies(c.f, u, ab.rider.atkFrom);
/** a rider card played as its support part alone (its attack can't be used from here, or reaches no foe) */
export function supportOnly(ab: Ability): Ability {
  const { hit: _h, rider, ...rest } = ab; void _h;
  return { ...rest, target: rider!.target, effects: rider!.effects };
}
export { P };
