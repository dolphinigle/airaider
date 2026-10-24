// Passive unit effects the fight engine reads at run time: foe mods (D-0206), foe family twists (enemies.md), merc traits
// (mercs.md Traits) and injuries (quests.md). One resolver, unitHooks(unit), so the engine asks one place.
// Where the names live on a Unit: foe mods and the boss rule in `unit.mods` ('Brutal+' = plus tier), the family in `unit.family`,
// merc traits in `unit.mods` too (working: Unit has no trait slot; side decides the table), injuries in `unit.injuries`.
// Build-time effects (HP, Defense, resistances, speed, actions, crit chance) are already in the Unit's numbers and are NOT repeated here.
// Numbers: increased/reduced add up, more/less multiply (D-0082; merge() keeps that).

import type { Condition, DamageType, StackKind, Stats, TokenKind, Unit } from '../types';
import { FAMILIES, FOE_MODS, splitMod } from './foes';
import { TRAITS } from './traits';
import { INJURIES } from './injuries';
import { KIT_MODS } from './kitmods';

export interface StartToken { token: TokenKind; plus?: boolean; copies: number }

export interface UnitHooks {
  // --- fight start: the engine applies these once when a fight starts (they are not in the built Unit)
  startTokens?: StartToken[];
  startShieldShare?: number;        // a shield of share × max HP (foe Shielded, merc Zealous)
  startStacks?: { stack: StackKind; potencyShare: number; count: number }[]; // potency = ceil(share × max HP) (Deep Gash)
  startStress?: number;             // + stress at each fight start (Shaken)
  // --- damage dealt
  incDamage?: number;               // increased damage, always (traits)
  incDamageFullHp?: number;         // at full HP (Calm +20%, Wrathful −10%)
  incDamageBelowHalf?: number;      // below half HP (Calm −10%)
  incDamageByHpLost?: number;       // up to this, smoothly by own HP lost (Wrathful 30%)
  incWeaponDamage?: number;         // weapon-skill abilities only (Broken Arm −25%)
  moreDamage?: number;              // foe mods: deals X more (Brutal); all foe mod/aura multipliers share P.modDamageCap
  moreBelowHalf?: number;           // foe: below half HP deals X more (Enraged)
  moreVs?: { cond: Condition; more: number }[]; // family twist: X more when cond holds on the target (Beasts vs a Bleeding merc)
  // --- healing and shields
  incHealReceived?: number;
  incHealGiven?: number;
  incShieldReceived?: number;
  incShieldGiven?: number;
  // --- speed (mercs flip DEX coins; foe speed is already in Unit.speed)
  speedCoins?: number;
  speedCoinsRound1?: number;        // Patient −3 / Reckless +3 in round 1
  speedCoinsFromRound3?: number;    // Patient +1 / Reckless −1 from round 3 on
  // --- crits and coins
  crit?: number;                    // merc: + crit chance (Sharp-eyed, Lustful; Chaste / Zealous −3%)
  headsAgainst?: number;            // foe: mercs flip this many points heads chance against it (Murky: −0.1)
  // --- stress
  stressTakenInc?: number;          // increased stress taken (Fever +30%)
  stressTakenMore?: number;         // more / less stress taken, multiplied on its own (Temperate −10%, Greedy +10%, Serene kits −15%)
  // --- foe passives
  onHitTokens?: StartToken[];       // its hits give these (Hexing: Cursed), landing at P.foeCardChance − Debuff resistance
  onHitStress?: number;             // its hits add this stress (Dreadful, Cult)
  piercing?: boolean;               // its hits ignore Block and Dodge
  knocking?: boolean;               // its attacks push the target 1 rank (P.foeCardChance − Move resistance)
  riposteShare?: number;            // ↩ Riposte at this share of its main hit (abilities[0] dmg × hits), once a round
  unstunnable?: boolean;            // can't be stunned (Unshakable)
  aura?: { more?: number; heads?: number }; // while it lives in ranks 1-3: OTHER foes deal `more`; mercs flip `heads` points on everything (Commander, Ominous)
  crew?: boolean;                   // boss rule: this unit loads the boss's gun (the killable source in reach, D-0117)
  bossRule?: BossRule;
  // --- merc injuries (mercs' traits are applied to stats at generation)
  statDelta?: Partial<Stats>;       // the engine adds this to the merc's stats while the injury stands (Torn Muscle −3 STR)
  checkCoins?: number;              // check coins (Concussion −3); quest layer
  // --- campaign (quest layer)
  questGoldInc?: number;            // increased quest gold, summed over the squad (Greedy +10%, Temperate −10%, D-0163)
  xpInc?: number;                   // increased XP, merc and skills (Chaste +10%, Lustful −10%)
  restMore?: number;                // more / less stress removed by rest (Quiet +25%, Gregarious −25%)
  tavernMore?: number;              // ... at the Tavern (Gregarious +25%, Quiet −25%)
  maxHpInc?: number;                // increased max HP while it stands (Cracked Ribs −20%)
  // --- kit mods (equipment.md mod pool; the merc's worn kit)
  heads?: number;                   // + heads chance points on every coin (Lucky)
  incDamageType?: Partial<Record<DamageType, number>>; // increased damage of one type (Sharp, Fiery …)
  incZeroCd?: number;               // increased damage with 0-cooldown abilities
  incCd?: number;                   // ... with cooldown abilities
  incMulti?: number;                // ... with abilities that hit more than one foe
  incVs?: { cond: Condition; inc: number }[]; // increased damage when cond holds (debuffed foes, bosses, shielded, round 1)
  critBelowHalf?: number;           // + crit chance below 50% HP
  skillCoins?: Record<string, number>; // + coins on one skill (battle and check)
  kitCap?: number;                  // + to the kit's coin cap
  speedCoinsBelowHalf?: number;     // + speed coins below 50% HP
  cdSkip?: number;                  // chance an ability skips its cooldown
  startRandomGood?: number;         // this many random good tokens at fight start (D-0197)
  lessDamageTaken?: number;         // less direct damage taken
  resistAdd?: { debuff?: number; dot?: number; stun?: number }; // + resistances (Warded)
}

/**
 * The boss rule (D-0117: a killable source in reach; E-0012 'crew'). Each round start the boss adds `perCrew` load per living crew unit;
 * at `loadAt` it fires `ability` (shown: telegraphed for that round, capShown, never crits) and the load resets. Every `recallEvery` rounds,
 * with fewer than `maxCrew` crew alive, a fresh crew (a Fodder built like the first, mods ['Crew']) joins at the front if there is room.
 * A landed stun cancels the shown big move (D-0117). The countdown (rounds to the shot) is shown.
 */
export interface BossRule { kind: 'crew'; loadAt: number; perCrew: number; recallEvery: number; maxCrew: number; ability: string }

type Mergeable = Record<string, unknown>;
/** more / less hooks multiply source by source (D-0082): stored as the signed share, × (1 + v); `less` keys as × (1 − v) */
const MORE = new Set(['moreDamage', 'moreBelowHalf', 'stressTakenMore', 'restMore', 'tavernMore']);
const LESS = new Set(['lessDamageTaken']);
function merge(into: UnitHooks, h: UnitHooks | undefined): void {
  if (!h) return;
  const o = into as Mergeable;
  for (const [k, v] of Object.entries(h)) {
    if (v == null) continue;
    const cur = o[k];
    if (typeof v === 'number' && MORE.has(k)) o[k] = (1 + ((cur as number) ?? 0)) * (1 + v) - 1;
    else if (typeof v === 'number' && LESS.has(k)) o[k] = 1 - (1 - ((cur as number) ?? 0)) * (1 - v);
    else if (typeof v === 'number') o[k] = ((cur as number) ?? 0) + v;
    else if (typeof v === 'boolean') o[k] = (cur as boolean) || v;
    else if (Array.isArray(v)) o[k] = [...((cur as unknown[]) ?? []), ...v];
    else if (k === 'statDelta' || k === 'aura' || k === 'incDamageType' || k === 'skillCoins' || k === 'resistAdd') { const c = { ...((cur as Record<string, number>) ?? {}) }; for (const [kk, vv] of Object.entries(v as Record<string, number>)) c[kk] = (c[kk] ?? 0) + vv; o[k] = c; }
    else o[k] = v;
  }
}

/** Every passive hook on this unit right now. Pure: reads only the unit's names. */
export function unitHooks(u: Unit): UnitHooks {
  const out: UnitHooks = {};
  if (u.side === 'foe') {
    if (u.family) merge(out, FAMILIES[u.family]?.hooks);
    for (const name of u.mods ?? []) {
      const { base, plus } = splitMod(name), m = FOE_MODS[base];
      if (m) merge(out, plus ? m.plusHooks ?? m.hooks : m.hooks);
    }
  } else {
    for (const name of u.mods ?? []) merge(out, TRAITS[name]?.hooks);
    for (const m of u.kit?.mods ?? []) merge(out, m.skill ? { skillCoins: { [m.skill]: 2 } } : KIT_MODS[m.id]?.hooks); // the worn kit (equipment.md)
  }
  for (const name of u.injuries) merge(out, INJURIES[name]?.hooks);
  return out;
}
