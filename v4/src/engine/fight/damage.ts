// Coins, the damage order, HP and shields, Death's Door and injuries, stress, deaths and corpses, fight end.

import { P } from '../params';
import * as R from '../rng';
import type { Ability, Condition, DamageType, HitSpec, Stat, Unit } from '../types';
import {
  BAD_STACKS, BAD_STATES, BAD_TOKENS, alive, attrValue, ceil, clamp, emit, hasState, hasTok, lineUnits, occupies, order, rankOf, setOrder, stackSum, stat, tokPot, type Ctx,
} from './core';
import { H } from './hooks';
import { SKILLS } from '../data/abilities';
import { badKinds, clearAll, defense, endState, hasStatus, setStressHook, spendTok, statusAmount } from './statuses';

// ------------------------------------------------------------ coins (D-0069, D-0074, D-0081, D-0155, D-0163)

const WEAPON_SKILLS = new Set(['twohanded', 'polearm', 'weaponandshield', 'dualwield', 'singleweapon', 'unarmed', 'shooting', 'throwing']);
const norm = (s: string): string => s.toLowerCase().replace(/[^a-z]/g, '');
export const isWeaponSkill = (skill: string): boolean => WEAPON_SKILLS.has(norm(skill));
export const isMagicSkill = (skill: string): boolean => /magic$/.test(norm(skill));

/** attribute (two: 80% of the stronger + 20% of the weaker, D-0277) + skill level, capped by the kit (equipment.md); not learned = its attrs at level 0; 'Generic' / unknown = STR at level 0 */
export function coinsFor(u: Unit, ab: Pick<Ability, 'skill'>): number {
  return coinParts(u, ab).n;
}
/** the parts of coinsFor, for ability details (D-0212): attrs and their attribute part, skill level, kit bonus, kit cap */
export function coinParts(u: Unit, ab: Pick<Ability, 'skill'>): { n: number; attrs: string[]; attr: number; level: number; bonus: number; cap: number | null; raw: number } {
  if (u.side !== 'merc') return { n: 0, attrs: [], attr: 0, level: 0, bonus: 0, cap: null, raw: 0 };
  const sk = u.skills?.[ab.skill];
  const attrs = sk?.attrs?.length ? sk.attrs : (SKILLS[ab.skill]?.attrs ?? (['STR'] as const)); // a skill not learned yet (a Lv 3 pick's card): its attrs at Lv 0
  const attr = attrValue(u, attrs as Stat[]);
  const level = sk?.level ?? 0, bonus = H(u).skillCoins?.[ab.skill] ?? 0; // Masterwork +2 to a skill (kit)
  const raw = Math.max(0, attr + level + bonus);
  const cap = kitCoinCap(u);
  return { n: cap != null ? Math.min(raw, cap) : raw, attrs: [...attrs], attr, level, bonus, cap, raw };
}
/** the worn kit's coin cap on battle flips, Masterwork's +2 max coins included (equipment.md); null with no kit level */
export function kitCoinCap(u: Unit): number | null {
  return u.kitLevel != null ? Math.floor(P.kitCoinBase + P.kitCoinPerLevel * u.kitLevel) + (H(u).kitCap ?? 0) : null;
}

/** what an action's held tokens do; read at the action's start and spent then (statuses.md "spent on use") */
export interface Buffs { str: number; weak: number; keen: number; keenPlus: boolean; bless: number; emp: number; ling: boolean }
export const NO_BUFFS: Buffs = { str: 0, weak: 0, keen: 0, keenPlus: false, bless: 0, emp: 0, ling: false };

/** heads chance of one coin: LUK, Blessed / Cursed, Ominous auras, Murky on the target, the card's coin mod; clamped */
export function headsChance(c: Ctx, u: Unit, bless: number, ab?: Pick<Ability, 'coin'>, target?: Unit): number {
  let p = P.headsBase + P.lukPerPoint * (stat(u, 'LUK') - 10) + bless + (ab?.coin?.heads ?? 0);
  if (u.side === 'merc') {
    p += H(u).heads ?? 0; // Lucky kit mod
    for (const x of alive(c.f, 'foe')) { const a = H(x).aura?.heads; if (a && occupies(c.f, x, P.auraRanks)) p += a; } // Ominous aura (D-0206)
    if (target?.side === 'foe') p += (H(target).headsAgainst ?? 0) + tokPot(target, 'cursed'); // Murky; D-0230: coins against a Cursed foe gain heads (adds with Blessed: 50 + 20 + 20 = 90%)
  }
  return clamp(p, P.headsClamp[0], P.headsClamp[1]);
}

export interface Flip { coins: number; heads: number; crit: boolean }
/** n coins at heads chance p; a merc crit turns every coin heads (D-0092, D-0203) */
export function flip(c: Ctx, n: number, p: number, crit: number, coin?: Ability['coin']): Flip {
  const r = c.s.rng;
  if (crit > 0 && R.chance(r, crit)) return { coins: n, heads: n, crit: true };
  const once = (): number => (coin?.gamble ? (R.chance(r, p) ? n : 0) : R.flipCoins(r, n, p));
  let h = once();
  if (coin?.reroll && n > 0 && h < n * P.badFlipShare) h = once();
  return { coins: n, heads: h, crit: false };
}
/** `what`: the number an extra flip is for (D-0255: "Ana flips ●●○ 2/3 for Bleed") */
export const flipText = (u: Unit, x: Flip, what?: string): string => `${u.name} flips ${'●'.repeat(x.heads)}${'○'.repeat(Math.max(0, x.coins - x.heads))} ${x.heads}/${x.coins}${what ? ' for ' + what : ''}${x.crit ? ' CRIT!' : ''}`;
/** D-0255: a number's own coins on a merc card: round(its power or share × the merc's coins), at least 1; each heads is 1 point */
export const coinsOf = (q: number, n: number): number => Math.max(1, Math.floor(q * n + 0.5 + 1e-9));

// ------------------------------------------------------------ conditions (types.ts Condition)

export function cond(c: Ctx, user: Unit, target: Unit | null, k: Condition): boolean {
  switch (k.k) {
    case 'targetHas': return !!target && hasStatus(target, k.status);
    case 'selfHas': return hasStatus(user, k.status);
    case 'targetHpBelow': return !!target && target.hp / target.maxHp < k.share;
    case 'selfHpBelow': return user.hp / user.maxHp < k.share;
    case 'selfHpFull': return user.hp >= user.maxHp;
    case 'targetShielded': return !!target && target.shield > 0;
    case 'targetIsBoss': return !!target?.boss;
    case 'round': return c.f.round <= k.max;
    case 'fromRank': return k.ranks.includes(rankOf(c.f, user) as 1);
    case 'allyHurt': return alive(c.f, user.side).some(x => x.hp / x.maxHp < k.share);
    case 'not': return !cond(c, user, target, k.cond);
  }
}

// ------------------------------------------------------------ the damage order (D-0203 → D-0205, quests.md Fights)

/** foe mod and aura multipliers, sharing a +60% cap (D-0116 → D-0206) */
export function modMore(c: Ctx, att: Unit): number {
  const h = H(att);
  let m = (1 + (h.moreDamage ?? 0)) * (att.hp / att.maxHp < P.enragedBelow ? 1 + (h.moreBelowHalf ?? 0) : 1);
  for (const x of alive(c.f, att.side)) { const a = H(x).aura?.more; if (x !== att && a && occupies(c.f, x, P.auraRanks)) m *= 1 + a; } // Commander
  return Math.min(m, 1 + P.modDamageCap);
}

/** the hit's own more-multipliers (HitMods) */
function hitModsMore(c: Ctx, att: Unit, hit: HitSpec | undefined, t: Unit): number {
  let m = 1;
  for (const x of hit?.mods ?? []) {
    switch (x.k) {
      case 'moreVs': if (cond(c, att, t, x.cond)) m *= 1 + x.more; break;
      case 'morePerBad': m *= 1 + x.more * badKinds(t).length; break;
      case 'execute': m *= 1 + x.upTo * (1 - t.hp / t.maxHp); break;
      case 'desperate': m *= 1 + x.upTo * (1 - att.hp / att.maxHp); break;
      case 'payback': m *= 1 + x.upTo * Math.min(1, (att.damageSinceTurn ?? 0) / att.maxHp); break;
      case 'perSelf': m *= 1 + x.more * statusAmount(att, x.status); break;
      default: break;
    }
  }
  return m;
}

/** base × increased × more: everything on the attacker's side, before the cap */
export function offense(c: Ctx, att: Unit, ab: Pick<Ability, 'skill'> & Partial<Pick<Ability, 'cost' | 'target'>>, hit: HitSpec | undefined, t: Unit, base: number, b: Buffs, foeCrit: boolean): number {
  const h = H(att), lost = 1 - att.hp / att.maxHp;
  let inc = (h.incDamage ?? 0) + (lost <= 0 ? h.incDamageFullHp ?? 0 : 0) + (lost > 0.5 ? h.incDamageBelowHalf ?? 0 : 0) + (h.incDamageByHpLost ?? 0) * lost;
  // kit mods (equipment.md): by damage type, by cooldown, multi-target, conditions
  if (hit && h.incDamageType) inc += h.incDamageType[(hit.type === 'bloodline' ? att.bloodline : hit.type) as DamageType] ?? 0;
  if (hit && ab.target) {
    inc += ab.cost?.cd ? h.incCd ?? 0 : h.incZeroCd ?? 0;
    if (ab.target.area && ab.target.area !== 'one') inc += h.incMulti ?? 0;
  }
  for (const x of h.incVs ?? []) if (cond(c, att, t, x.cond)) inc += x.inc;
  if (att.side === 'merc') inc += P.strIncPerPoint * (stat(att, 'STR') - 10); // D-0081
  if (isWeaponSkill(ab.skill)) inc += h.incWeaponDamage ?? 0; // Broken Arm
  for (const x of hit?.mods ?? []) if (x.k === 'increased' && (!x.cond || cond(c, att, t, x.cond))) inc += x.inc;
  let more = (1 + b.str) * (1 - b.weak) * hitModsMore(c, att, hit, t) * modMore(c, att);
  for (const x of h.moreVs ?? []) if (cond(c, att, t, x.cond)) more *= 1 + x.more; // family twists
  if (att.deathsDoor) more *= 1 - P.ddDamageLess;
  if (foeCrit) more *= P.foeCritMult;
  return base * Math.max(0, 1 + inc) * more; // D-0082: increased add, more multiply
}

/** Block / Vulnerable on the target (Piercing ignores Block) */
export function guardMult(t: Unit, piercing: boolean): number {
  if (t.corpse) return 1;
  return (piercing ? 1 : 1 - tokPot(t, 'block')) * (1 + tokPot(t, 'vulnerable'));
}

/** pre (after more) → cap → Defense → Block/Vulnerable → − Chilled → + Shocked → round up */
export function finish(att: Unit | null, t: Unit, type: DamageType, pre: number, o: { shown: boolean; gmult: number; shock: boolean }): { dmg: number; shocked: number } {
  let d = pre;
  if (att?.side === 'foe' && t.side === 'merc') d = Math.min(d, (o.shown ? P.capShown : P.capHidden) * t.maxHp);
  d *= 1 - defense(t, type);
  d *= 1 - (H(t).lessDamageTaken ?? 0); // Hardened kit mod
  d *= o.gmult;
  if (att) d = Math.max(0, d - stackSum(att, 'chilled')); // D-0194
  let shocked = 0;
  if (d > 0 && o.shock) { shocked = stackSum(t, 'shocked'); d += shocked; } // D-0193: part of the hit
  return { dmg: ceil(d), shocked };
}

// ------------------------------------------------------------ HP, shields, Death's Door

export interface Dealt { dealt: number; toHp: number; killed: boolean }

export function applyDamage(c: Ctx, src: Unit | null, t: Unit, amount: number, o: { type: DamageType; direct: boolean; crit?: boolean; shocked?: number; dot?: boolean; label?: string; onDoor?: boolean }): Dealt {
  if (amount <= 0 || (t.dead && !t.corpse)) return { dealt: 0, toHp: 0, killed: false };
  const absorbed = Math.min(t.shield, amount);
  t.shield -= absorbed;
  const toHp = amount - absorbed;
  t.damageSinceTurn = (t.damageSinceTurn ?? 0) + amount;
  emit(c, {
    t: 'damage', unit: t.id, source: src?.id, amount, type: o.type, crit: !!o.crit, absorbed, shocked: o.shocked ?? 0, dot: o.dot,
    text: `${t.name} takes ${amount} ${o.type}${o.label ? ' ' + o.label : ''}${o.crit ? ' (CRIT)' : ''}${o.shocked ? ` (⚡+${o.shocked} Shocked)` : ''}${absorbed ? ` (${absorbed} on shield)` : ''} → ${t.corpse ? `corpse ${Math.max(0, t.hp - toHp)} HP` : `${Math.max(0, t.hp - toHp)}/${t.maxHp} HP`}.`,
  });
  if (t.corpse) {
    t.hp -= toHp;
    if (t.hp <= 0) clearCorpse(c, t);
    return { dealt: amount, toHp, killed: false };
  }
  const was = t.dead;
  if (t.side === 'merc') mercHpLoss(c, t, toHp, src, o.onDoor);
  else if (toHp > 0) { t.hp -= toHp; if (t.hp <= 0) die(c, t, src, o.direct); }
  return { dealt: amount, toHp, killed: !was && t.dead };
}

/** a merc losing HP: 0 HP → Death's Door; a hit on it → an injury; with 3 injuries → death (D-0165 → D-0173, D-0203 → D-0205) */
export function mercHpLoss(c: Ctx, t: Unit, toHp: number, src: Unit | null, onDoor = false): void {
  if (toHp <= 0 || t.dead) return;
  if (t.deathsDoor) { injureOrKill(c, t, src); return; }
  if (toHp < t.hp) { t.hp -= toHp; return; }
  t.hp = 0;
  if (onDoor) { // back on the door within one tick group (Regen lifted it): one hit on it, not a new downing (no downed stress, D-0196)
    t.deathsDoor = true;
    emit(c, { t: 'deathsDoor', unit: t.id, text: `${t.name} is back at DEATH'S DOOR.` });
    injureOrKill(c, t, src);
    return;
  }
  if (hasTok(t, 'deathward')) { spendTok(c, t, 'deathward'); enterDoor(c, t, false); return; }
  if (t.injuries.length >= P.injuryCap) { die(c, t, src, true); return; }
  enterDoor(c, t, true);
}
function enterDoor(c: Ctx, t: Unit, injure: boolean): void {
  t.deathsDoor = true;
  emit(c, { t: 'deathsDoor', unit: t.id, text: `${t.name} is at DEATH'S DOOR!` });
  if (injure) addInjury(c, t);
  addStress(c, t, P.stressDowned);
  for (const x of alive(c.f, 'merc')) if (x !== t) addStress(c, x, P.stressAllyDowned);
}
export function injureOrKill(c: Ctx, t: Unit, src: Unit | null): void {
  if (t.injuries.length >= P.injuryCap) die(c, t, src, true);
  else addInjury(c, t);
}
export function addInjury(c: Ctx, t: Unit): void {
  const pool = P.injuries.filter(x => !t.injuries.includes(x));
  if (!pool.length) return;
  const inj = R.pick(c.s.rng, pool);
  const before = H(t).maxHpInc ?? 0;
  t.injuries.push(inj);
  const after = H(t).maxHpInc ?? 0;
  if (after !== before) { t.maxHp = Math.max(1, Math.round((t.maxHp * (1 + after)) / (1 + before))); t.hp = Math.min(t.hp, t.maxHp); } // Cracked Ribs
  emit(c, { t: 'injury', unit: t.id, injury: inj, count: t.injuries.length, text: `${t.name} suffers ${inj} (${t.injuries.length}/${P.injuryCap} injuries).` });
}

export function die(c: Ctx, u: Unit, src: Unit | null, direct: boolean): void {
  if (u.dead) return;
  u.dead = true; u.hp = 0; u.shield = 0; u.deathsDoor = false;
  emit(c, { t: 'death', unit: u.id, text: u.side === 'merc' ? `${u.name} dies!` : `${u.name} dies.` });
  for (const x of Object.values(c.f.units)) for (const s of [...x.states]) if (s.kind === 'guarded' && s.source === u.id) endState(c, x, 'guarded');
  if (u.side === 'foe' && direct) {
    // D-0171 → D-0174: the corpse holds the rank at 25% of max HP; a non-direct kill leaves none
    // the corpse keeps its bad statuses, its ailments ticking once a round (designer 2026-10-27, as Darkest Dungeon); its buffs go
    const keep = { tokens: u.tokens.filter(t => BAD_TOKENS.has(t.kind)), states: u.states.filter(s => BAD_STATES.has(s.kind)), stacks: u.stacks.filter(s => BAD_STACKS.has(s.kind)) };
    clearAll(u);
    Object.assign(u, keep);
    u.corpse = true;
    u.hp = Math.max(1, ceil(P.corpseHpShare * u.maxHp));
    u.resist = { ...u.resist, defense: { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 } };
    emit(c, { t: 'corpse', unit: u.id, gone: false, text: `${u.name}'s corpse holds rank ${rankOf(c.f, u)}.` });
  } else {
    clearAll(u);
    setOrder(c.f, u.side, order(c.f, u.side).filter(id => id !== u.id));
  }
  checkEnd(c);
}
export function clearCorpse(c: Ctx, u: Unit): void {
  u.corpse = false; u.hp = 0;
  clearAll(u);
  setOrder(c.f, u.side, order(c.f, u.side).filter(id => id !== u.id));
  emit(c, { t: 'corpse', unit: u.id, gone: true, text: `${u.name}'s corpse is cleared; the line closes up.` });
}

/** what a heal of `amt` becomes on the receiver: Grievous (D-0207) and healing received (Bad Back, traits), rounded up */
export const healReceived = (t: Unit, amt: number): number =>
  ceil(amt * (hasTok(t, 'grievous') ? 1 - tokPot(t, 'grievous') : 1) * Math.max(0, 1 + (H(t).incHealReceived ?? 0)));

export function healUnit(c: Ctx, src: Unit | null, t: Unit, amt: number): { healed: number; over: number } {
  if (t.dead || t.corpse || amt <= 0) return { healed: 0, over: 0 };
  const a = healReceived(t, amt);
  if (hasTok(t, 'grievous')) spendTok(c, t, 'grievous');
  const h = Math.min(a, t.maxHp - t.hp);
  t.hp += h;
  emit(c, { t: 'heal', unit: t.id, source: src?.id, amount: h, text: `${t.name} heals ${h} → ${t.hp}/${t.maxHp} HP.` });
  if (t.deathsDoor && t.hp > 0) { t.deathsDoor = false; emit(c, { t: 'info', text: `${t.name} leaves Death's Door.` }); }
  return { healed: h, over: a - h };
}
export function addShield(c: Ctx, src: Unit | null, t: Unit, amt: number): number {
  if (t.dead || t.corpse || amt <= 0) return 0;
  const before = t.shield;
  t.shield = Math.min(t.maxHp, t.shield + ceil(amt * Math.max(0, 1 + (H(t).incShieldReceived ?? 0))));
  const got = t.shield - before;
  if (got) emit(c, { t: 'shield', unit: t.id, source: src?.id, amount: got, text: `${t.name} gains ${got} shield.` });
  return got;
}

// ------------------------------------------------------------ stress (D-0150, mercs.md Stress)

/** `ownQuestInc` false: Beneath me's own per-node stress, which its increased-stress part doesn't raise again (D-0105) */
export function addStress(c: Ctx, u: Unit, n: number, ownQuestInc = true): void {
  if (u.side !== 'merc' || u.dead || !n) return;
  if (n > 0) {
    if (hasState(u, 'steeled')) { emit(c, { t: 'info', text: `${u.name} is steeled against stress.` }); return; }
    const h = H(u);
    n = ceil(n * Math.max(0, 1 + (h.stressTakenInc ?? 0) + (ownQuestInc ? u.questStressInc ?? 0 : 0)) * Math.max(0, 1 + (h.stressTakenMore ?? 0))); // D-0082: Fever / Beneath me increased, Temperate / Greedy more
    const gain = Math.min(n, Math.max(0, P.stressMax - u.stress)), over = n - gain;
    if (gain) { u.stress += gain; emit(c, { t: 'stress', unit: u.id, amount: gain, total: u.stress, text: `${u.name} +${gain} stress (${u.stress}).` }); }
    // at 100, further stress hits HP: 1% of max HP per point (D-0150); not a hit, shields don't take it (working).
    // On Death's Door there is no HP left to lose, and only hits cause injuries (D-0165 → D-0173), so it does nothing there.
    if (over > 0 && !u.deathsDoor) {
      const loss = ceil(over * P.stressOverflowHp * u.maxHp);
      emit(c, { t: 'damage', unit: u.id, amount: loss, type: 'Physical', crit: false, absorbed: 0, shocked: 0, dot: true, text: `${u.name} breaks under the stress: −${loss} HP.` });
      mercHpLoss(c, u, loss, null);
    }
  } else {
    const was = u.stress;
    u.stress = Math.max(0, u.stress + n);
    if (u.stress !== was) emit(c, { t: 'stress', unit: u.id, amount: u.stress - was, total: u.stress, text: `${u.name} ${u.stress - was} stress (${u.stress}).` });
  }
}
setStressHook(addStress);

// ------------------------------------------------------------ fight end

export function checkEnd(c: Ctx): void {
  if (c.f.result || c.holdEnd) return;
  if (!alive(c.f, 'foe').length) endFight(c, 'win', 'Victory! The foes are beaten.');
  else if (!alive(c.f, 'merc').length) endFight(c, 'loss', 'The squad is wiped out.');
}
export function endFight(c: Ctx, result: 'win' | 'loss' | 'retreat', text: string): void {
  c.f.result = result;
  c.f.acting = null;
  c.f.queue = [];
  c.s.screen = 'fightEnd';
  for (const u of Object.values(c.f.units)) { u.tokens = []; u.states = []; u.stacks = []; u.shield = 0; u.intents = []; } // statuses.md: all clear at fight end
  emit(c, { t: 'fightEnd', result, text });
}

export { lineUnits };
