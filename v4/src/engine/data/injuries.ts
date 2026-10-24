// The 12 injuries (quests.md "Winning, retreating, losing", D-0131 → D-0173): traits with one effect, kept until the Infirmary treats them.
// Each is data the engine reads through unitHooks (hooks.ts). Count capped at P.injuryCap (Death's Door, D-0165 → D-0173).

import type { UnitHooks } from './hooks';

export interface InjuryDef { name: string; emoji: string; text: string; hooks: UnitHooks }

const inj = (name: string, emoji: string, text: string, hooks: UnitHooks): InjuryDef => ({ name, emoji, text, hooks });
export const INJURIES: Record<string, InjuryDef> = Object.fromEntries([
  inj('Broken Arm', '🦴', '25% reduced weapon damage', { incWeaponDamage: -0.25 }),
  inj('Cracked Ribs', '🩻', '20% reduced max HP', { maxHpInc: -0.2 }),
  inj('Twisted Ankle', '🦶', '−2 speed coins', { speedCoins: -2 }),
  inj('Concussion', '😵', '−3 check coins', { checkCoins: -3 }),
  inj('Deep Gash', '🩸', 'starts fights Bleeding', { startStacks: [{ stack: 'bleed', potencyShare: 0.05, count: 3 }] }), // working: ⌈5% max HP⌉ × 3
  inj('Torn Muscle', '💪', '−3 STR', { statDelta: { STR: -3 } }),
  inj('Sprained Wrist', '✋', '−3 DEX', { statDelta: { DEX: -3 } }),
  inj('Ringing Ears', '👂', '−3 INT', { statDelta: { INT: -3 } }),
  inj('Black Eye', '👁', '−2 LUK', { statDelta: { LUK: -2 } }),
  inj('Fever', '🤒', '30% increased stress taken', { stressTakenInc: 0.3 }),
  inj('Bad Back', '🪑', '25% reduced healing received', { incHealReceived: -0.25 }),
  inj('Shaken', '😨', '+10 stress at each fight start', { startStress: 10 }),
].map(i => [i.name, i]));

export const INJURY_NAMES = Object.keys(INJURIES);
