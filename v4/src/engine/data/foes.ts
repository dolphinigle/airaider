// Foes: roles, families, foe-only skills, the D-0206 mod list, kits, the bestiary, the pack builder and the boss frame.
// Port of E-0012 sim/enemies.mjs (round 3 defaults), statuses through E-0017 migration.md "## Foes" (D-0204), numbers per
// docs/design/enemies.md (D-0115 → D-0178, D-0116 → D-0206, D-0117, D-0118, D-0119 → D-0174).
//
// Data shapes the fight engine reads:
//  - A foe is a plain Unit (types.ts). Build-time effects are already in its numbers: maxHp (star, Hulking), speed (role + level +
//    family + Hasted), resist (family Defense + Armored/Spellproof, Stubborn, Immovable, Undead's Stun), actions (boss 2), crit (Deadly).
//  - Run-time effects come from names: `unit.mods` ('Brutal+' = plus tier, plus rule names 'Loaded Gun' / 'Crew') and `unit.family`,
//    resolved by unitHooks() in hooks.ts (FOE_MODS[].hooks / plusHooks, FAMILIES[].hooks). Fight-start hooks (Shielded, Elusive,
//    Bracing, Sealed, Primed, Echoing) are applied by the engine when the fight starts, not here.
//  - Foe abilities: `hit.dmg` is the flat damage per target (level and star scaled, area split applied); `hit.power` stays for pricing.
//    Effects carry flat numbers: stack `flat` (35% of the foe's hit, D-0204 F38), heal/shield/hurt `flat`, state riposte/frostguard
//    `potency` = flat damage / flat Chilled potency. Bad tokens land at P.foeCardChance (the default) minus resistance.
//  - `ai` (FoeAi) holds E-0012 policy hints; the 'Fallback|Flail' ability is used only when nothing else works (ai.fallback).

import type { Ability, Condition, DamageType, Effect, FoeAi, Rank, Resistances, Role, TokenKind, Unit } from '../types';
import { P } from '../params';
import { chance, float, pick, seedRng, shuffle, weighted, type RngState } from '../rng';
import { BASE_ABILITIES, SKILL_ABILITIES, isDamaging, isLimited } from './abilities';
import type { BossRule, UnitHooks } from './hooks';
import { expectedMercHp } from './hp';

// ============================================================ constants (E-0012 K; candidates for params.ts if tuned)

export const FOE_K = {
  stressSingle: P.stressFoeSingle, stressAll: P.stressFoeAll,   // foe stress attack sizes (D-0150)
  // boss escort, Big Shot and crew numbers: params.ts (bossEscort, bossUlt, crew*)
  fallbackPower: 0.35,  // the any-rank Flail fallback (E-0012)
  slack: 0.09,          // a pack may overshoot its budget by this share (E-0012 composePack)
  minFill: 0.8,         // a free pack spends at least this share of its budget, else the fullest try wins (E-0012)
  rosterSize: 6,        // designs per family (enemies.md: a fixed core of about 6)
  dealerExtra: 0.25,    // the kit dealer adds an extra card with chance 1/star + this (E-0012 r3)
  modPrice: 1.18,       // expected threat × of one mod before mods are dealt (E-0012 K.modPrice; P.stars[].threat bakes it in)
};

// ============================================================ the level math (D-0115 → D-0178)

/** Measured by E-0012 (`node enemies.mjs table`, 300 mercs per level): M = a merc's expected best hit (its merc-HP column left with D-0213). */
export const LEVEL_TABLE: { M: number }[] = [
  { M: 4.96 }, { M: 5.29 }, { M: 6.70 }, { M: 8.01 }, { M: 9.09 }, { M: 10.35 },
  { M: 11.32 }, { M: 12.53 }, { M: 13.95 }, { M: 15.00 }, { M: 15.78 }, { M: 16.31 },
];
const lv = (L: number) => LEVEL_TABLE[Math.max(1, Math.min(12, Math.round(L))) - 1]!;
/** Foe standard hit: 0.22 × the merc HP of the foe's level at its expected CON, so hits-to-down holds as both sides climb (D-0217). */
export const foeHit = (L: number): number => P.foeHitShare * expectedMercHp(Math.max(1, L));
/** Foe standard HP: 2.6 × the merc's expected best hit, +1.5% a level on top. */
export const foeHp = (L: number): number => P.foeHpK * lv(L).M * (1 + P.foeHpSlope * (L - 1));
export const foeSpeedAt = (L: number, base: number): number => base + P.speedPerLv * (L - 1);
const r1 = (x: number) => Math.round(x * 10) / 10;
const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ============================================================ foe-only skills (E-0012 FOE_SKILLS, migration.md "Foe skills")
// Written like merc cards: hit.power = share of the foe's hit; toFoeAbility() turns them into flat numbers.

const R = (...r: number[]) => r as Rank[];
const fs = (skill: string, name: string, from: Rank[], target: Ability['target'], o: Partial<Ability> = {}): Ability =>
  ({ id: `${skill}|${name}`, name, skill, star: 1, from, target, effects: [], ...o });
const hit = (power: number, type: DamageType = 'Physical'): Ability['hit'] => ({ power, type });
const foeT = (ranks?: Rank[], area?: 'all'): Ability['target'] => ({ side: 'foe', ...(ranks ? { ranks } : {}), ...(area ? { area } : {}) });
const tk = (token: TokenKind, copies?: number): Effect => ({ k: 'token', token, copies: copies ?? P.defaultCopies[token] });
const strs = (n: number): Effect => ({ k: 'stress', n });
const marked: Condition = { k: 'targetHas', status: 'marked' };

const FOE_SKILL_LIST: Ability[] = [
  // Horror
  fs('Horror', 'Dread Whisper', R(2, 3, 4), foeT(), { hit: hit(0.2), effects: [strs(FOE_K.stressSingle)] }),
  fs('Horror', 'Wail', R(3, 4), foeT(undefined, 'all'), { effects: [strs(FOE_K.stressAll)], cost: { cd: 2 } }),
  fs('Horror', 'Gaze of Doubt', R(2, 3, 4), foeT(), { hit: hit(0.4), effects: [tk('cursed', 2)] }),
  fs('Horror', 'Haunting Touch', R(1, 2), foeT(R(1, 2)), { hit: hit(0.6), effects: [strs(Math.round(FOE_K.stressSingle * 0.5))] }),
  // Swarm
  fs('Swarm', 'Nibble', R(1, 2, 3, 4), foeT(R(1, 2)), { hit: hit(0.8) }),
  fs('Swarm', 'Swarm Bite', R(1, 2, 3), foeT(R(1, 2, 3)), { hit: hit(0.6), effects: [{ k: 'stack', stack: 'bleed', share: r3(P.dotShare * P.lightStack) }] }),
  fs('Swarm', 'Skitter Strike', R(1, 2, 3), foeT(R(1, 2)), { hit: hit(0.7), effects: [{ k: 'step', dir: 'either', n: 1 }] }),
  // Venom
  fs('Venom', 'Venom Bite', R(1, 2), foeT(R(1, 2)), { hit: hit(0.6), effects: [{ k: 'stack', stack: 'poison' }] }),
  fs('Venom', 'Spit Venom', R(2, 3, 4), foeT(), { hit: hit(0.5), effects: [{ k: 'stack', stack: 'poison' }] }),
  fs('Venom', 'Numbing Sting', R(1, 2, 3), foeT(R(1, 2)), { hit: hit(0.5), effects: [tk('slow', 2)] }),
  fs('Venom', 'Blight Cloud', R(3, 4), foeT(undefined, 'all'), { hit: hit(0.25), effects: [{ k: 'stack', stack: 'poison', share: r3(P.dotShare * P.lightStack) }], cost: { cd: 2 } }),
  // Undeath
  fs('Undeath', 'Grave Slash', R(1, 2), foeT(R(1, 2)), { hit: hit(1.0) }),
  fs('Undeath', 'Rattling Sweep', R(1, 2), foeT(R(1, 2), 'all'), { hit: hit(0.55) }),
  fs('Undeath', 'Bone Bash', R(1), foeT(R(1)), { hit: hit(0.6), effects: [tk('stun', 1)], cost: { cd: 3 } }),
  fs('Undeath', 'Bone Shield', R(1, 2), { side: 'self' }, { effects: [{ k: 'shield', power: 0.8 }], cost: { cd: 2 } }),
  fs('Undeath', 'Guard the Fallen', R(1, 2), { side: 'ally', other: true }, { effects: [{ k: 'state', state: 'guarded', turns: 2 }] }),
  fs('Undeath', 'Unholy Mend', R(2, 3, 4), { side: 'ally' }, { effects: [{ k: 'heal', power: 1.0 }], cost: { cd: 1 } }),
  fs('Undeath', 'Death Knell', R(2, 3, 4), foeT(), { hit: hit(0.6), effects: [strs(Math.round(FOE_K.stressSingle * 0.5)), tk('grievous', 1)] }), // D-0207: Grievous, an answer to healing
  // Brute
  fs('Brute', 'Slam', R(1, 2), foeT(R(1, 2)), { hit: hit(1.3) }),
  fs('Brute', 'Sweep', R(1, 2), foeT(R(1, 2), 'all'), { hit: hit(0.6) }),
  fs('Brute', 'Bellow', R(1, 2), foeT(undefined, 'all'), { effects: [strs(FOE_K.stressAll), tk('slow', 2)], cost: { cd: 3 } }),
  fs('Brute', 'Stomp', R(1, 2), foeT(R(1)), { hit: hit(0.7), effects: [tk('stun', 1)], cost: { cd: 3 } }),
  // Summoning
  fs('Summoning', 'Call Fodder', R(2, 3, 4), { side: 'self' }, { effects: [{ k: 'summon', role: 'Fodder', n: 1 }], cost: { cd: 3 } }),
  fs('Summoning', 'Hex Bolt', R(2, 3, 4), foeT(), { hit: hit(0.6, 'Chaos') }),
  // Hunt: the Marked payoff (a visible setup → payoff pair)
  fs('Hunt', 'Prey Strike', R(1, 2, 3), foeT(R(1, 2, 3)), { hit: { power: 1.0, type: 'Physical', mods: [{ k: 'moreVs', cond: marked, more: 0.8 }] } }),
  fs('Hunt', 'Prey Shot', R(3, 4), foeT(), { hit: { power: 0.8, type: 'Physical', mods: [{ k: 'moreVs', cond: marked, more: 0.8 }] } }),
];
export const FOE_SKILLS: Record<string, Ability> = Object.fromEntries(FOE_SKILL_LIST.map(a => [a.id, a]));
const FOE_SKILL_IDS: Record<string, string[]> = {};
for (const a of FOE_SKILL_LIST) (FOE_SKILL_IDS[a.skill] ??= []).push(a.id);

/** A kit card by id: a foe-only skill or a merc card as written (BASE_ABILITIES: no merc ally-heal rule). */
export function kitCard(id: string): Ability {
  const a = FOE_SKILLS[id] ?? BASE_ABILITIES[id];
  if (!a) throw new Error('no kit card ' + id);
  return JSON.parse(JSON.stringify(a)) as Ability;
}
const skillCards = (skill: string): Ability[] => (FOE_SKILL_IDS[skill] ?? SKILL_ABILITIES[skill] ?? []).map(kitCard);

// ============================================================ roles (E-0012 ROLES; HP weights and speeds per enemies.md via params)

export interface RoleDef {
  ranks: Rank[];
  size: 1 | 2;
  dmg: number;          // damage weight: the role's hit = foe hit × dmg (D-0246: a damage role's runs against its HP, ≈ 0.85 ÷ √HP weight, 0.5–1.4)
  dmgOld?: number;      // the weight E-0012 priced `t` at, where D-0246 moved it; threat scales with damage: roleThreat()
  t: number;            // 1★ threat at E-0012's old HP weight (hpOld); threat scales with HP: roleThreat()
  hpOld: number;
  setup?: 'marked';     // brings the Marked setup card
  payoff?: 'marked';    // brings the Marked payoff card
  healer?: boolean;     // at most one per pack
  horror?: boolean;     // stress dealer: at most one per pack
  pools: { human: string[]; monster: string[] };
  fixed: { human: string[]; monster: string[] };
}
const k = (skill: string, ...names: string[]) => names.map(n => `${skill}|${n}`);
export const ROLES: Record<Role, RoleDef> = {
  Bruiser: { ranks: R(1, 2), size: 1, dmg: 0.65, dmgOld: 1.0, t: 1.1, hpOld: 1.2, pools: { human: ['Two-handed', 'Single Weapon'], monster: ['Undeath', 'Swarm'] },
    fixed: { human: k('Two-handed', 'Heavy Strike', 'Cleave', 'Armor-Breaking Strike'), monster: k('Undeath', 'Grave Slash', 'Rattling Sweep') } },
  Guard: { ranks: R(1, 2), size: 1, dmg: 0.6, t: 1.0, hpOld: 1.6, pools: { human: ['Weapon and Shield', 'Defender'], monster: ['Undeath'] },
    fixed: { human: [...k('Weapon and Shield', 'Strike', 'Stunning Shield Bash', 'Brace'), ...k('Defender', 'Guard Ally')], monster: k('Undeath', 'Grave Slash', 'Guard the Fallen', 'Bone Bash', 'Bone Shield') } },
  Skirmisher: { ranks: R(1, 2, 3), size: 1, dmg: 1.1, dmgOld: 0.9, t: 0.73, hpOld: 0.6, pools: { human: ['Dual Wield', 'Throwing'], monster: ['Swarm', 'Venom'] },
    fixed: { human: [...k('Dual Wield', 'Bleeding Cut', 'Twin Strike'), ...k('Throwing', 'Throw')], monster: [...k('Swarm', 'Swarm Bite', 'Skitter Strike'), ...k('Venom', 'Venom Bite')] } },
  Striker: { ranks: R(3, 4), size: 1, dmg: 1.0, dmgOld: 1.1, t: 1.0, hpOld: 0.8, pools: { human: ['Shooting'], monster: ['Venom', 'Shooting'] },
    fixed: { human: k('Shooting', 'Aimed Shot', 'Back-Rank Shot', 'Close Shot'), monster: [...k('Venom', 'Spit Venom'), ...k('Shooting', 'Aimed Shot')] } },
  Caster: { ranks: R(3, 4), size: 1, dmg: 0.7, t: 0.9, hpOld: 0.8, pools: { human: ['Dark', 'Frost'], monster: ['Horror', 'Venom'] },
    fixed: { human: [...k('Dark', 'Bolt the Marked', 'Curse of Weakness', 'Curse of Exposure'), ...k('Frost', 'Ice Shard')], monster: [...k('Horror', 'Gaze of Doubt'), ...k('Venom', 'Blight Cloud', 'Spit Venom')] } },
  Horror: { ranks: R(2, 3, 4), size: 1, dmg: 0.5, t: 0.9, hpOld: 0.8, horror: true, pools: { human: ['Horror'], monster: ['Horror'] },
    fixed: { human: k('Horror', 'Dread Whisper', 'Wail', 'Gaze of Doubt'), monster: k('Horror', 'Dread Whisper', 'Wail', 'Gaze of Doubt') } },
  Marker: { ranks: R(2, 3), size: 1, dmg: 0.6, t: 0.8, hpOld: 0.8, setup: 'marked', pools: { human: ['Dirty Fighting', 'Throwing'], monster: ['Beast Blood'] },
    fixed: { human: [...k('Dirty Fighting', 'Marking Strike', 'Blinding Dust'), ...k('Throwing', 'Throw')], monster: k('Beast Blood', 'Mark Prey', 'Pounce') } },
  Payoff: { ranks: R(1, 2, 3), size: 1, dmg: 0.8, dmgOld: 0.9, t: 1.0, hpOld: 1.0, payoff: 'marked', pools: { human: ['Hunt', 'Executioner'], monster: ['Hunt', 'Beast Blood'] },
    fixed: { human: [...k('Hunt', 'Prey Strike'), ...k('Executioner', 'Finishing Blow', 'Strike the Frailest')], monster: [...k('Hunt', 'Prey Strike'), ...k('Beast Blood', 'Strike the Marked Prey', 'Claw')] } },
  Healer: { ranks: R(3, 4), size: 1, dmg: 0.4, t: 0.9, hpOld: 0.8, healer: true, pools: { human: ['Holy', 'Doctor'], monster: ['Undeath'] },
    fixed: { human: k('Holy', 'Heal Ally', 'Smite', 'Bless Ally'), monster: k('Undeath', 'Unholy Mend', 'Death Knell') } },
  Summoner: { ranks: R(3, 4), size: 1, dmg: 0.4, t: 1.0, hpOld: 0.9, pools: { human: ['Summoning'], monster: ['Summoning'] },
    fixed: { human: k('Summoning', 'Call Fodder', 'Hex Bolt'), monster: k('Summoning', 'Call Fodder', 'Hex Bolt') } },
  Fodder: { ranks: R(1, 2, 3, 4), size: 1, dmg: 1.2, dmgOld: 0.6, t: 0.5, hpOld: 0.5, pools: { human: ['Swarm'], monster: ['Swarm'] },
    fixed: { human: k('Swarm', 'Nibble'), monster: k('Swarm', 'Nibble') } },
  Brute: { ranks: R(1, 2), size: 2, dmg: 0.5, dmgOld: 1.4, t: 2.2, hpOld: 3.0, pools: { human: ['Brute'], monster: ['Brute'] },
    fixed: { human: k('Brute', 'Slam', 'Sweep', 'Bellow'), monster: k('Brute', 'Slam', 'Sweep', 'Bellow') } },
};
/** 1★ threat of a role (threat ∝ HP and ∝ damage, E-0012 roleT; D-0246 moved the damage of the damage roles). */
export const roleThreat = (r: Role): number => ROLES[r].t * (P.roleHp[r] / ROLES[r].hpOld) * Math.sqrt(ROLES[r].dmg / (ROLES[r].dmgOld ?? ROLES[r].dmg)); // √: linear under-priced walls (E-0020)
/** Pack-budget price of a role at a star (P.stars[].threat bakes in FOE_K.modPrice per expected mod). Fodder is always 1★. */
export const threatOf = (r: Role, star = 1): number => roleThreat(r) * P.stars[(r === 'Fodder' ? 1 : star) as 1 | 2 | 3 | 4 | 5].threat;
export const budgetFor = (mercs = 4): number => P.packBudget * (mercs / 4) ** 1.5;
export const ROLE_EMOJI: Record<Role, string> = {
  Fodder: '🐀', Skirmisher: '🗡', Striker: '🏹', Caster: '🔮', Horror: '👻', Marker: '🎯', Payoff: '🪓', Healer: '⚕', Summoner: '📯', Bruiser: '👊', Guard: '🛡', Brute: '🦍',
};
const PAIR: Partial<Record<Role, Role>> = { Marker: 'Payoff', Payoff: 'Marker' };
const ONE_PER_PACK: Role[] = ['Guard', 'Marker', 'Payoff', 'Summoner']; // enemies.md: at most one of each (plus healer, stress dealer, stunner)

// ============================================================ families (enemies.md Damage types; E-0017 proposal §6; D-0204 F32)

export interface FamilyDef {
  name: string;
  kind: 'human' | 'monster';
  noun: string;                                  // design names: 'Bandit Brawler'
  roles: Role[];
  defense: Partial<Record<DamageType, number>>; // one weakness (−25%) and one resist (+25%), one 25% step (P.familyStep)
  resistAdd?: Partial<Resistances>;             // e.g. Undead Unfeeling: Stun +25%
  speed?: number;
  twist: string;
  hooks?: UnitHooks;
}
const step = P.familyStep;
export const FAMILIES: Record<string, FamilyDef> = {
  Bandits: { name: 'Bandits', kind: 'human', noun: 'Bandit', roles: ['Bruiser', 'Guard', 'Skirmisher', 'Striker', 'Marker', 'Payoff', 'Healer'],
    defense: { Physical: step, Lightning: -step }, twist: 'none (Mark/payoff pairs)' },
  Cult: { name: 'Cult', kind: 'human', noun: 'Cultist', roles: ['Bruiser', 'Caster', 'Horror', 'Healer', 'Marker', 'Payoff', 'Summoner', 'Fodder'],
    defense: { Chaos: step, Physical: -step }, twist: 'Whispers: its hits add 2 stress', hooks: { onHitStress: 2 } },
  Undead: { name: 'Undead', kind: 'monster', noun: 'Bone', roles: ['Bruiser', 'Guard', 'Striker', 'Horror', 'Healer', 'Summoner', 'Fodder', 'Brute'],
    defense: { Chaos: step, Fire: -step }, resistAdd: { stun: 0.25 }, twist: 'Unfeeling: Stun resistance +25%' },
  Beasts: { name: 'Beasts', kind: 'monster', noun: 'Feral', roles: ['Bruiser', 'Skirmisher', 'Marker', 'Payoff', 'Brute', 'Fodder', 'Striker'],
    defense: { Frost: step, Fire: -step }, speed: 1, twist: 'Blood frenzy: 25% more damage vs a Bleeding merc',
    hooks: { moreVs: [{ cond: { k: 'targetHas', status: 'bleed' }, more: 0.25 }] } },
  Constructs: { name: 'Constructs', kind: 'monster', noun: 'Iron', roles: ['Guard', 'Bruiser', 'Brute', 'Striker', 'Caster'],
    defense: { Physical: step, Lightning: -step }, speed: -1, twist: 'Plodding: speed −1' },
};
export const FAMILY_NAMES = Object.keys(FAMILIES);
/** Guest families a pack may borrow one unit from (E-0012 GUESTS). */
export const GUESTS: Record<string, string[]> = { Bandits: ['Cult', 'Beasts'], Cult: ['Undead', 'Bandits'], Undead: ['Cult', 'Constructs'], Beasts: ['Bandits', 'Undead'], Constructs: ['Undead', 'Cult'] };
const ROLE_NOUN: Record<Role, string> = { Bruiser: 'Brawler', Guard: 'Warden', Skirmisher: 'Cutter', Striker: 'Shooter', Caster: 'Hexer', Horror: 'Wailer', Marker: 'Spotter', Payoff: 'Hunter', Healer: 'Mender', Summoner: 'Caller', Fodder: 'Rabble', Brute: 'Hulk' };

// ============================================================ foe mods (D-0206 = docs/design/enemies.md "Stars and mods")

export type FoeModKind = 'damage' | 'onHit' | 'coins' | 'toughness' | 'start' | 'speed' | 'aura' | 'stress' | 'boss' | 'rule';
/** What a mod changes when the foe is built (already in the Unit's numbers). */
export interface FoeModBuild { hpMult?: number; defense?: Partial<Record<DamageType, number>>; debuff?: number; stun?: number; move?: number; speed?: number; actions?: number; crit?: number }
export interface FoeModDef {
  name: string;
  kind: FoeModKind;
  max1?: boolean;              // at most one mod of this kind per foe (enemies.md)
  hasPlus: boolean;            // has a + tier
  bossOnly?: boolean;
  aura?: boolean;              // needs its carrier in ranks 1-3
  dealt: boolean;              // false = a rule marker, never dealt
  price: [number, number];     // threat × [base, +] (E-0012 where the mod existed, else a working guess; NOTES.md)
  text: [string, string?];
  build?: FoeModBuild; plusBuild?: FoeModBuild;
  hooks?: UnitHooks; plusHooks?: UnitHooks;
}
const FM: FoeModDef[] = [];
const fm = (d: Omit<FoeModDef, 'dealt'> & { dealt?: boolean }) => FM.push({ dealt: true, ...d });
const ELEMENTAL: DamageType[] = ['Fire', 'Frost', 'Lightning', 'Chaos'];
const allOf = (types: DamageType[], v: number) => Object.fromEntries(types.map(t => [t, v])) as Partial<Record<DamageType, number>>;
// Damage (at most 1)
fm({ name: 'Brutal', kind: 'damage', max1: true, hasPlus: true, price: [1.29, 1.55], text: ['deals 25% more', 'deals 50% more'], hooks: { moreDamage: 0.25 }, plusHooks: { moreDamage: 0.5 } });
fm({ name: 'Enraged', kind: 'damage', max1: true, hasPlus: true, price: [1.2, 1.4], text: ['below half HP, deals 30% more', 'below half HP, deals 60% more'], hooks: { moreBelowHalf: 0.3 }, plusHooks: { moreBelowHalf: 0.6 } });
fm({ name: 'Deadly', kind: 'damage', max1: true, hasPlus: true, price: [1.12, 1.25], text: ['15% crit chance', '30% crit chance'], build: { crit: 0.15 }, plusBuild: { crit: 0.3 } });
// On hit
fm({ name: 'Hexing', kind: 'onHit', hasPlus: true, price: [1.1, 1.18], text: ['its hits give 1 Cursed', 'its hits give 1 Cursed+'],
  hooks: { onHitTokens: [{ token: 'cursed', copies: 1 }] }, plusHooks: { onHitTokens: [{ token: 'cursed', plus: true, copies: 1 }] } });
fm({ name: 'Piercing', kind: 'onHit', hasPlus: false, price: [1.08, 1.08], text: ['its hits ignore Block and Dodge'], hooks: { piercing: true } });
fm({ name: 'Knocking', kind: 'onHit', hasPlus: false, price: [1.06, 1.06], text: ['its attacks push the target 1 rank back'], hooks: { knocking: true } });
// Coins (at most 1)
fm({ name: 'Murky', kind: 'coins', max1: true, hasPlus: true, price: [1.1, 1.2], text: ['mercs flip −10 points heads chance against it', '−20 points'], hooks: { headsAgainst: -0.1 }, plusHooks: { headsAgainst: -0.2 } });
// Toughness (a big body gets at most 1)
fm({ name: 'Hulking', kind: 'toughness', hasPlus: true, price: [1.25, 1.5], text: ['+25% HP', '+50% HP'], build: { hpMult: 1.25 }, plusBuild: { hpMult: 1.5 } });
fm({ name: 'Armored', kind: 'toughness', hasPlus: true, price: [1.14, 1.28], text: ['+25% Physical Defense', '+50% Physical Defense'], build: { defense: { Physical: 0.25 } }, plusBuild: { defense: { Physical: 0.5 } } });
fm({ name: 'Spellproof', kind: 'toughness', hasPlus: true, price: [1.16, 1.32], text: ['+25% Defense vs Fire, Frost, Lightning, Chaos', '+50%'], build: { defense: allOf(ELEMENTAL, 0.25) }, plusBuild: { defense: allOf(ELEMENTAL, 0.5) } });
fm({ name: 'Stubborn', kind: 'toughness', hasPlus: true, price: [1.0, 1.05], text: ['+25% Debuff and Stun resistance', '+50%'], build: { debuff: 0.25, stun: 0.25 }, plusBuild: { debuff: 0.5, stun: 0.5 } });
fm({ name: 'Unshakable', kind: 'toughness', hasPlus: false, price: [1.05, 1.05], text: ['can\'t be stunned'], hooks: { unstunnable: true } });
fm({ name: 'Immovable', kind: 'toughness', hasPlus: false, price: [1.02, 1.02], text: ['can\'t be moved'], build: { move: P.immovableMove } });
fm({ name: 'Riposting', kind: 'toughness', hasPlus: true, price: [1.32, 1.6], text: ['Riposte at 25% of its hit, once a round', '50%'], hooks: { riposteShare: 0.25 }, plusHooks: { riposteShare: 0.5 } });
// Starts the fight with
fm({ name: 'Shielded', kind: 'start', hasPlus: true, price: [1.15, 1.3], text: ['a shield of 25% of its HP', '50%'], hooks: { startShieldShare: 0.25 }, plusHooks: { startShieldShare: 0.5 } });
fm({ name: 'Elusive', kind: 'start', hasPlus: true, price: [1.05, 1.08], text: ['1 Dodge', '1 Dodge+'], hooks: { startTokens: [{ token: 'dodge', copies: 1 }] }, plusHooks: { startTokens: [{ token: 'dodge', plus: true, copies: 1 }] } });
fm({ name: 'Bracing', kind: 'start', hasPlus: true, price: [1.05, 1.08], text: ['1 Block', '1 Block+'], hooks: { startTokens: [{ token: 'block', copies: 1 }] }, plusHooks: { startTokens: [{ token: 'block', plus: true, copies: 1 }] } });
fm({ name: 'Sealed', kind: 'start', hasPlus: true, price: [1.03, 1.06], text: ['1 Ward', '2 Ward'], hooks: { startTokens: [{ token: 'ward', copies: 1 }] }, plusHooks: { startTokens: [{ token: 'ward', copies: 2 }] } });
fm({ name: 'Primed', kind: 'start', hasPlus: true, price: [1.06, 1.09], text: ['1 Strength', '1 Strength+'], hooks: { startTokens: [{ token: 'strength', copies: 1 }] }, plusHooks: { startTokens: [{ token: 'strength', plus: true, copies: 1 }] } });
// Speed and aura (at most 1 each; an aura needs ranks 1-3)
fm({ name: 'Hasted', kind: 'speed', max1: true, hasPlus: true, price: [1.27, 1.45], text: ['+2 speed', '+4 speed'], build: { speed: 2 }, plusBuild: { speed: 4 } });
fm({ name: 'Commander', kind: 'aura', max1: true, aura: true, hasPlus: true, price: [1.26, 1.5], text: ['other foes deal 15% more while it lives', '30%'], hooks: { aura: { more: 0.15 } }, plusHooks: { aura: { more: 0.3 } } });
fm({ name: 'Ominous', kind: 'aura', max1: true, aura: true, hasPlus: true, price: [1.12, 1.24], text: ['while it lives, mercs flip −5 points heads chance on everything', '−10'], hooks: { aura: { heads: -0.05 } }, plusHooks: { aura: { heads: -0.1 } } });
fm({ name: 'Dreadful', kind: 'stress', max1: true, hasPlus: true, price: [1.0, 1.05], text: ['its hits add 6 stress', '12 stress'], hooks: { onHitStress: 6 }, plusHooks: { onHitStress: 12 } });
// Bosses only
fm({ name: 'Relentless', kind: 'boss', bossOnly: true, hasPlus: false, price: [1.9, 1.9], text: ['two actions a round'], build: { actions: 2 } });
fm({ name: 'Echoing', kind: 'boss', bossOnly: true, hasPlus: true, price: [1.2, 1.4], text: ['starts the fight with 1 Echo', '2 Echo'], hooks: { startTokens: [{ token: 'echo', copies: 1 }] }, plusHooks: { startTokens: [{ token: 'echo', copies: 2 }] } });
// Rule markers (never dealt): the boss rule (D-0117) and its crew
fm({ name: 'Loaded Gun', kind: 'rule', dealt: false, hasPlus: false, price: [1, 1], text: ['the crew loads its gun; a loaded gun fires a shown Big Shot at every merc'] });
fm({ name: 'Crew', kind: 'rule', dealt: false, hasPlus: false, price: [1, 1], text: ['loads the boss\'s gun: kill it to delay the Big Shot'], hooks: { crew: true } });
export const FOE_MODS: Record<string, FoeModDef> = Object.fromEntries(FM.map(m => [m.name, m]));
export const splitMod = (name: string): { base: string; plus: boolean } => (name.endsWith('+') ? { base: name.slice(0, -1), plus: true } : { base: name, plus: false });
export const foeModPrice = (name: string): number => { const { base, plus } = splitMod(name), m = FOE_MODS[base]; return m ? m.price[plus ? 1 : 0] : 1; };

export interface DealOpts { star?: number; rank?: number; big?: boolean; boss?: boolean; family?: string; exclude?: string[] }
/** Can this mod join these (already dealt) mods? The enemies.md mod rules; blind to the squad. */
export function modAllowed(name: string, have: string[], o: DealOpts = {}): boolean {
  const m = FOE_MODS[name]; if (!m || !m.dealt) return false;
  const bases = have.map(h => splitMod(h).base), defs = bases.map(b => FOE_MODS[b]!).filter(Boolean);
  if (bases.includes(name) || o.exclude?.includes(name)) return false;
  if (m.bossOnly && !o.boss) return false;
  if (m.aura && (o.rank ?? 1) > 3) return false;
  if (m.max1 && defs.some(d => d.kind === m.kind)) return false;
  if (o.big && m.kind === 'toughness' && defs.some(d => d.kind === 'toughness')) return false;
  if ((name === 'Unshakable' && bases.includes('Stubborn')) || (name === 'Stubborn' && bases.includes('Unshakable'))) return false;
  const fam = o.family ? FAMILIES[o.family] : undefined;           // a mod never cancels its family's weakness (D-0116 → D-0206)
  if (fam && m.build?.defense && Object.keys(m.build.defense).some(t => (fam.defense[t as DamageType] ?? 0) < 0)) return false;
  return true;
}
/** Deal n mods blind (D-0116 → D-0206): uniform among allowed mods, about 1 in 3 at its + tier (P.modPlusShare). */
export function dealFoeMods(rng: RngState, n: number, o: DealOpts = {}): string[] {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const c = FM.filter(m => modAllowed(m.name, out, o));
    if (!c.length) break;
    const m = pick(rng, c);
    out.push(m.hasPlus && chance(rng, P.modPlusShare) ? m.name + '+' : m.name);
  }
  return out;
}

// ============================================================ foe abilities: merc-format cards → flat foe numbers

interface FoeNums { hit: number; heal: number; H: number }
/** How many standard hits an area card spreads over (E-0012 areaShares). */
export function areaShares(a: Ability): number {
  const t = a.target, ar = t.area ?? 'one', h = a.hit;
  if (ar === 'all') return Math.min(4, t.ranks?.length ?? 4);
  if (ar === 'pair') return 2;
  if (ar === 'arc') return 1 + 2 * (h?.splash ?? 0.5);
  if (ar === 'bounce') return 1 + (h?.splash ?? 0.6);
  if (ar === 'chain') return (h?.chain ?? [1, 0.5]).reduce((x, y) => x + y, 0);
  return 1;
}
/** A foe area attack deals at most P.foeAreaTotal standard hits in total (split evenly). */
export const areaFactor = (a: Ability): number => { const n = areaShares(a), p = a.hit?.power ?? 1; return n > 1 ? Math.min(1, P.foeAreaTotal / (p * n)) : 1; };

const deep = (fx: Effect[], f: (e: Effect) => Effect): Effect[] => fx.map(e0 => {
  let e = f(e0);
  if (e.k === 'if') e = { ...e, then: deep(e.then, f), ...(e.else ? { else: deep(e.else, f) } : {}) };
  if (e.k === 'onKill') e = { ...e, then: deep(e.then, f) };
  if ((e.k === 'token' || e.k === 'state') && e.then) e = { ...e, then: deep(e.then, f) };
  return e;
});
export const effectsDeep = (fx: Effect[]): Effect[] => { const out: Effect[] = []; deep(fx, e => { out.push(e); return e; }); return out; };
const stuns = (a: Ability) => effectsDeep(a.effects).some(e => e.k === 'token' && e.token === 'stun');
const taunts = (a: Ability) => effectsDeep(a.effects).some(e => e.k === 'state' && e.state === 'taunt');
const heals = (a: Ability) => a.effects.some(e => e.k === 'heal' || (e.k === 'stack' && e.stack === 'regen'));
const selfHeals = (a: Ability) => heals(a) && (a.target.side === 'self' || (a.target.side === 'ally' && !a.target.other));
const isPayoff = (a: Ability) => (a.hit?.mods ?? []).some(m => m.k === 'moreVs' && m.cond.k === 'targetHas' && m.cond.status === 'marked') || a.target.pick === 'marked';
const isSetup = (a: Ability) => effectsDeep(a.effects).some(e => e.k === 'state' && e.state === 'marked');
const needsFlip = (a: Ability) => effectsDeep(a.effects).some(e => e.k === 'cashIn' || e.k === 'elementStack') || a.hit?.type === 'bloodline' || a.hit?.type === 'anyElement';

export function toFoeAbility(a: Ability, n: FoeNums): Ability {
  const af = a.target.side === 'foe' && a.hit ? areaFactor(a) : 1, pw = (a.hit?.power ?? 1) * af;
  const o: Ability = { id: a.id, name: a.name, skill: a.skill, star: a.star, from: a.from, target: a.target, effects: [] };
  if (a.hit) o.hit = { ...a.hit, dmg: r1(a.hit.power * af * n.hit) };
  o.effects = deep(a.effects, e => {
    if (e.k === 'stack') {
      const { share, of, ...rest } = e;
      if (e.stack === 'regen') return { ...rest, flat: r1(P.foeRegen * n.H * (share ?? P.regenShare) / P.regenShare) };
      const def = e.stack === 'shocked' ? P.shockedShare : P.dotShare;
      return { ...rest, flat: r1(P.foeDotShare * n.hit * (of === 'flip100' ? 1 : pw) * (share ?? def) / def) }; // D-0204 F38
    }
    if ((e.k === 'heal' || e.k === 'shield' || e.k === 'hurt') && e.power != null) { const { power, ...rest } = e; return { ...rest, flat: r1(power * n.heal) }; }
    if (e.k === 'state' && e.state === 'riposte') return { ...e, potency: r1(P.foeRiposte * n.hit) };
    if (e.k === 'state' && e.state === 'frostguard') return { ...e, potency: r1(P.foeDotShare * n.hit) };
    return e;
  });
  if (a.cost) {
    const { stress: _s, usesQuest, ...c } = a.cost; void _s;          // D-0072's stress price is the merc's
    if (usesQuest != null) c.usesFight = Math.max(1, Math.ceil(usesQuest / 2));
    if (Object.keys(c).length) o.cost = c;
  }
  if (a.byRank) o.byRank = a.byRank;
  o.ai = foeAi(o);
  return o;
}

/** E-0012 policy hints: weighted pick among usable cards that pass `when`, target by `rule`. */
function foeAi(a: Ability): FoeAi {
  const hostile = a.target.side === 'foe', fx = a.effects;
  if (fx.some(e => e.k === 'summon')) return { weight: 3 };
  if (fx.some(e => e.k === 'heal') && a.target.side === 'ally') return { weight: 4, rule: 'lowestPct', when: { k: 'allyHurt', share: P.foeHealAt } };
  if (fx.some(e => e.k === 'state' && e.state === 'guarded')) return { weight: 2, rule: 'lowestPct' };
  if (hostile && isSetup(a) && !a.hit) return { weight: 4, rule: 'highestThreat', when: { k: 'not', cond: { k: 'targetHas', status: 'marked' } } };
  if (isPayoff(a)) return { weight: 3, rule: 'marked' };
  if (!hostile && fx.some(e => e.k === 'cleanse')) return { weight: 1.5, rule: 'lowestPct' };
  if (a.target.side === 'self' && taunts(a)) return { weight: 2, when: { k: 'not', cond: { k: 'selfHas', status: 'taunt' } } };
  if (a.target.side === 'self' && fx.some(e => e.k === 'heal' || e.k === 'shield')) return { weight: 1.2, when: { k: 'selfHpBelow', share: P.foeHealAt } };
  if (a.target.side === 'self' || a.target.side === 'ally') return { weight: 1.2 };
  if (hostile && !a.hit) return { weight: 1.5, rule: 'highestThreat' };
  return { weight: a.target.area === 'all' ? 2.5 : 3 };
}

/** Every foe: an any-rank weak fallback, used only when nothing else works from where it stands; it steps toward its ranks (E-0012). */
const flail = (n: FoeNums): Ability => ({ id: 'Fallback|Flail', name: 'Flail', skill: 'Fallback', star: 1, from: R(1, 2, 3, 4), target: { side: 'foe' },
  hit: { power: FOE_K.fallbackPower, dmg: r1(FOE_K.fallbackPower * n.hit), type: 'Physical' }, effects: [{ k: 'step', dir: 'either', n: 1 }], ai: { weight: 1, fallback: true } });

// ============================================================ kits (D-0118; E-0012 r3 dealer) and the bestiary (D-0119)

const usableAt = (a: Ability, slot: Rank[]) => a.from.some(q => slot.includes(q));
/** The main attack is sized to the role: one role hit (power × hits = 1) on a single-target card (E-0012 sizeMain). */
const sizeMain = (a: Ability): Ability => ((a.target.area ?? 'one') === 'one' && a.hit ? { ...a, hit: { ...a.hit, power: r3(1 / (a.hit.hits ?? 1)) } } : a);
/** A regular-size action (a boss's, D-0117 / D-0203 → D-0205): one standard hit single-target, an area at the full area total (P.foeAreaTotal). */
const sizeRegular = (a: Ability): Ability => {
  if (!a.hit || a.target.side !== 'foe') return a;
  if ((a.target.area ?? 'one') === 'one') return sizeMain(a);
  return { ...a, hit: { ...a.hit, power: r3(P.foeAreaTotal / (areaShares(a) * (a.hit.hits ?? 1))) } };
};

/** Deal a 2-3 card kit to the slot the foe stands in (D-0118): one main attack sized to the role, the role's job card, no heals on Bruisers, no self-heal Guard without a taunt. */
export function dealKit(rng: RngState, role: Role, kind: 'human' | 'monster', slot: Rank[], prefer?: Rank[]): Ability[] {
  const rd = ROLES[role], seen = new Set<string>();
  const pool = (rd.pools[kind] ?? rd.pools.human).flatMap(skillCards).filter(a => {
    if (seen.has(a.name)) return false; seen.add(a.name);
    return usableAt(a, slot) && a.target.pick !== 'lastAttacker' && !needsFlip(a) && !(role === 'Bruiser' && heals(a));
  });
  const wide = (a: Ability) => !prefer || prefer.every(q => usableAt(a, [q]));
  const pref = (xs: Ability[]) => (xs.some(wide) ? xs.filter(wide) : xs);
  const dm = pool.filter(a => isDamaging(a) && !stuns(a)), mains = pref(dm.filter(a => !isLimited(a))), single = pref(mains.filter(a => (a.target.area ?? 'one') === 'one'));
  const pay = rd.payoff ? dm.find(isPayoff) : undefined;
  const main0 = pay ?? (single.length ? pick(rng, single) : mains.length ? pick(rng, mains) : dm.length ? pick(rng, dm) : undefined);
  if (!main0) return [];
  const out: Ability[] = [sizeMain(main0)], has = (a: Ability) => out.some(x => x.name === a.name), n = 2 + (chance(rng, 0.5) ? 1 : 0);
  if (rd.setup) { const x = pool.find(a => isSetup(a) && !has(a)); if (x) out.push(x); }
  if (rd.healer) { const x = pool.find(a => a.effects.some(e => e.k === 'heal') && a.target.side !== 'self' && !has(a)); if (x) out.push(x); }
  if (role === 'Guard') { const x = shuffle(rng, pool).find(a => effectsDeep(a.effects).some(e => e.k === 'state' && e.state === 'guarded') || taunts(a)); if (x && !has(x)) out.push(x); }
  const okGuard = (a: Ability) => !(role === 'Guard' && selfHeals(a) && !out.some(taunts) && !taunts(a));
  for (const a of [...shuffle(rng, pool.filter(wide)), ...shuffle(rng, pool.filter(x => !wide(x)))]) {
    if (out.length >= n) break;
    if (!has(a) && okGuard(a) && chance(rng, 1 / (a.star ?? 1) + FOE_K.dealerExtra)) out.push(a);
  }
  for (const a of shuffle(rng, pool)) { if (out.length >= 2) break; if (!has(a) && okGuard(a)) out.push(a); }
  return role === 'Guard' && !out.some(taunts) ? out.filter(a => !selfHeals(a)) : out;
}

/** A fixed design of a family's roster: role, home slot, the ranks its whole kit works from, a kit dealt once, a fixed name. */
export interface FoeDesign { key: string; name: string; role: Role; family: string; home: Rank; ranks: Rank[]; kit: Ability[] }

const hashStr = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const BESTIARY = new Map<string, FoeDesign[]>(); // memo: deterministic per family, so caching keeps purity
/** The family's fixed core (enemies.md: about 6 named designs, never regenerated; covers rank 1 and rank 4). */
export function bestiary(family: string): FoeDesign[] {
  const hit0 = BESTIARY.get(family); if (hit0) return hit0;
  const fam = FAMILIES[family]; if (!fam) throw new Error('no family ' + family);
  const rng = seedRng(hashStr(family)), N = Math.min(FOE_K.rosterSize, fam.roles.length), roles: Role[] = [];
  for (const rn of shuffle(rng, fam.roles)) {
    if (roles.length >= N) break;
    if (roles.includes(rn)) continue;
    const p = PAIR[rn];
    if (p) { if (!fam.roles.includes(p) || roles.length + 2 > N) continue; roles.push(rn, p); } else roles.push(rn);
  }
  const seen: Partial<Record<Role, number>> = {};
  const design = (rn: Role, home0?: Rank): FoeDesign => {
    const rd = ROLES[rn], home = home0 ?? (rd.size > 1 ? rd.ranks[0]! : pick(rng, rd.ranks)), slot = Array.from({ length: rd.size }, (_, i) => (home + i) as Rank);
    const kit = dealKit(rng, rn, fam.kind, slot, rd.ranks);
    const ranks = rd.size > 1 ? rd.ranks : rd.ranks.filter(q => kit.every(a => usableAt(a, [q])));
    seen[rn] = (seen[rn] ?? 0) + 1;
    const name = `${fam.noun} ${ROLE_NOUN[rn]}${seen[rn]! > 1 ? ' ' + 'I'.repeat(seen[rn]!) : ''}`;
    return { key: name, name, role: rn, family, home, ranks: ranks.length ? ranks : [home], kit };
  };
  const out = roles.map(rn => design(rn));
  for (const q of [1, 4] as Rank[]) {
    if (out.some(d => d.ranks.includes(q))) continue;
    const c = fam.roles.filter(rn => ROLES[rn].ranks.includes(q) && !PAIR[rn]), other = q === 1 ? 4 : 1;
    let i = -1;
    for (let j = out.length - 1; j >= 0; j--) { const d = out[j]!; if (!PAIR[d.role] && !(d.ranks.includes(other as Rank) && out.filter(x => x.ranks.includes(other as Rank)).length === 1)) { i = j; break; } }
    if (c.length) { const rn = pick(rng, c), nd = design(rn, ROLES[rn].size > 1 ? undefined : q); if (i >= 0 && out.length >= N) out[i] = nd; else out.push(nd); }
  }
  BESTIARY.set(family, out);
  return out;
}

// ============================================================ building one foe Unit

export interface BuildOpts { id: string; star?: number; mods?: string[]; noStun?: boolean; rank?: number; rng?: RngState; guest?: boolean; boss?: boolean }

function resistFor(fam: FamilyDef, builds: FoeModBuild[]): Resistances {
  const defense = { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 } as Record<DamageType, number>;
  for (const [t, v] of Object.entries(fam.defense)) defense[t as DamageType] += v;
  const r: Resistances = { defense, dot: P.resistStart.dot, debuff: P.resistStart.debuff, stun: P.resistStart.stun + (fam.resistAdd?.stun ?? 0), move: P.resistStart.move };
  for (const b of builds) {
    for (const [t, v] of Object.entries(b.defense ?? {})) defense[t as DamageType] += v;
    r.debuff += b.debuff ?? 0; r.stun += b.stun ?? 0;
    if (b.move != null) r.move = Math.max(r.move, b.move);
  }
  for (const t of Object.keys(defense) as DamageType[]) defense[t] = Math.min(P.defenseCap, defense[t]);
  r.debuff = Math.min(P.debuffResistCap, r.debuff); r.stun = Math.min(P.stunResistCap, r.stun);
  return r;
}
const modBuilds = (mods: string[]): FoeModBuild[] => mods.map(n => { const { base, plus } = splitMod(n), m = FOE_MODS[base]; return (plus ? m?.plusBuild ?? m?.build : m?.build) ?? {}; });

/** One foe at level L from a design. Mods are dealt blind by star unless given; Fodder gets no stars or mods. */
export function buildFoe(L: number, d: FoeDesign, o: BuildOpts): Unit {
  const fam = FAMILIES[d.family]!, rd = ROLES[d.role], fodder = d.role === 'Fodder';
  const star = fodder ? 1 : Math.min(5, Math.max(1, o.star ?? 1)), st = P.stars[star as 1 | 2 | 3 | 4 | 5];
  const big = P.roleHp[d.role] >= 2 || !!o.boss;
  const mods = o.mods ?? (fodder || !o.rng ? [] : dealFoeMods(o.rng, st.mods, { star, rank: o.rank ?? d.home, big, boss: o.boss, family: d.family })); // Fodder is never dealt mods
  const builds = modBuilds(mods);
  const nums: FoeNums = { hit: foeHit(L) * rd.dmg * st.dmg, heal: P.foeHealUnit * foeHp(L) * st.dmg, H: foeHp(L) };
  let kit = d.kit;
  if (o.noStun) { const ns = kit.filter(a => !stuns(a)); if (ns.some(isDamaging)) kit = ns; }
  const hpMult = builds.reduce((m, b) => m * (b.hpMult ?? 1), 1);
  const maxHp = Math.max(1, Math.round(foeHp(L) * P.roleHp[d.role] * st.hp * hpMult));
  const crit = builds.reduce<number | undefined>((c, b) => (b.crit != null ? Math.max(c ?? 0, b.crit) : c), undefined);
  const actions = builds.reduce((a, b) => Math.max(a, b.actions ?? 1), 1);
  const u: Unit = {
    id: o.id, side: 'foe', name: d.name, emoji: ROLE_EMOJI[d.role], role: d.role, family: d.family, star, mods, size: rd.size, level: L,
    speed: r1(foeSpeedAt(L, P.roleSpeed[d.role]) + (fam.speed ?? 0) + builds.reduce((s, b) => s + (b.speed ?? 0), 0)),
    maxHp, hp: maxHp, shield: 0, stress: 0, injuries: [], resist: resistFor(fam, builds), stunBonus: 0,
    tokens: [], states: [], stacks: [], cooldowns: {}, uses: {}, abilities: [...kit.map(a => toFoeAbility(a, nums)), flail(nums)], equipped: [],
    deathsDoor: false, dead: false, corpse: false,
  };
  u.baseHp = r1(foeHp(L) * P.roleHp[d.role]); u.baseHit = r1(foeHit(L) * rd.dmg); // the 1★ body: mod effects are sized on it (enemies.md)
  if (crit != null) u.crit = crit;
  if (actions > 1) u.actions = actions;
  return u;
}
/** Threat of a built foe: role threat × star HP × star damage × Π mod prices (E-0012). */
export const foeThreat = (u: Unit): number => {
  const s = P.stars[(u.star ?? 1) as 1 | 2 | 3 | 4 | 5];
  return roleThreat(u.role!) * s.hp * s.dmg * (u.mods ?? []).reduce((p, m) => p * foeModPrice(m), 1);
};

// ============================================================ packs (D-0119 → D-0174; E-0012 composePack round 3)

export type FightKind = 'hallway' | 'room' | 'boss';
interface Entry { key: string; role: Role; family: string; ranks: Rank[]; size: 1 | 2; design: FoeDesign; guest: boolean }
interface Slot { e: Entry; star: number }

const entriesFor = (family: string, guest: string | null): Entry[] => {
  const of = (fn: string, g: boolean) => bestiary(fn).map(d => ({ key: d.key, role: d.role, family: fn, ranks: d.ranks, size: ROLES[d.role].size, design: d, guest: g }));
  return [...of(family, false), ...(guest ? of(guest, true).filter(e => !PAIR[e.role]) : [])];   // a guest lends single units, never half a pair
};
const meanRank = (e: Entry) => e.ranks.reduce((a, b) => a + b, 0) / e.ranks.length;
function placeOk(xs: Slot[]): boolean {
  let at = 1;
  for (const x of xs) { const span = Array.from({ length: x.e.size }, (_, i) => at + i); if (!span.some(q => x.e.ranks.includes(q as Rank))) return false; at += x.e.size; }
  return at <= 5;
}
/** A legal line order (front first): mean-rank order first, else any permutation (≤ 4 units). */
function placement(xs: Slot[], rng: RngState): Slot[] | null {
  const keyed = xs.map(x => ({ x, k: meanRank(x.e) + float(rng) * 1e-3 })).sort((a, b) => a.k - b.k).map(y => y.x);
  if (placeOk(keyed)) return keyed;
  const go = (a: Slot[], rest: Slot[]): Slot[] | null => {
    if (!rest.length) return placeOk(a) ? a : null;
    for (let i = 0; i < rest.length; i++) { const r = go([...a, rest[i]!], rest.filter((_, j) => j !== i)); if (r) return r; }
    return null;
  };
  return go([], keyed);
}
export const packSig = (family: string, xs: { e: { family: string; key: string }; star: number }[]): string =>
  family + ':' + xs.map(x => `${x.e.family === family ? '' : x.e.family + '/'}${x.e.key}${x.star > 1 ? '*' + x.star : ''}`).sort().join(',');
/** 'mix': higher stars more often at higher levels (E-0012 starOf). */
export function rollStar(rng: RngState, L: number): number {
  const x = float(rng), hi = Math.min(0.6, 0.05 * L);
  return x < 0.55 - hi / 2 ? 1 : x < 0.85 - hi / 3 ? 2 : x < 0.97 - hi / 6 ? 3 : x < 0.995 ? 4 : 5;
}

interface ComposeOpts { bodies: number | 'free'; fillRanks?: boolean; stars: number | 'mix'; L: number; avoid?: string[] }
/**
 * E-0012 composePack on enemies.md's order: the body count (hallway) or the 4 filled ranks (room) is picked first, then the budget is
 * matched to it (stars, then the closest total). A pick may overshoot the budget when the shape needs it (3-merc budgets are small).
 */
function composePack(entries: Entry[], budget: number, rng: RngState, o: ComposeOpts): Slot[] | null {
  const slack = FOE_K.slack * budget, N = o.bodies === 'free' ? 0 : o.bodies, fam = entries.find(e => !e.guest)!.family;
  const shaped = !!N || !!o.fillRanks, low = (N ? 0.9 : FOE_K.minFill) * budget;
  const cheapest = Math.min(...entries.filter(e => e.role !== 'Fodder').map(e => threatOf(e.role))), cheapAll = Math.min(...entries.map(e => threatOf(e.role)));
  const pairOK = entries.some(e => e.role === 'Marker' && !e.guest) && entries.some(e => e.role === 'Payoff' && !e.guest), pairT = threatOf('Marker') + threatOf('Payoff');
  let best: Slot[] | null = null, bestErr = Infinity;
  for (let tries = 0; tries < (shaped ? 150 : 80); tries++) {
    const xs: Slot[] = []; let left = budget, size = 0;
    const has = (r: Role) => xs.some(x => x.e.role === r), cnt = (p: (e: Entry) => boolean) => xs.filter(x => p(x.e)).length;
    const partner = (e: Entry) => { const p = PAIR[e.role]; return p && !has(p) ? p : undefined; };
    const can = (e: Entry): boolean => {
      const pr = partner(e), add = pr ? 2 : 1;
      if (size + e.size + (pr ? 1 : 0) > 4) return false;
      if (N && (xs.length + add > N || size + e.size + (pr ? 1 : 0) + (N - xs.length - add) > 4)) return false; // room left for the other bodies
      if (!shaped && threatOf(e.role) > left + slack) return false;
      const rd = ROLES[e.role];
      if (rd.healer && cnt(x => !!ROLES[x.role].healer)) return false;
      if (rd.horror && cnt(x => !!ROLES[x.role].horror)) return false;
      if (ONE_PER_PACK.includes(e.role) && has(e.role)) return false;
      if (e.guest && cnt(x => x.guest)) return false;
      if (e.role === 'Fodder' && !xs.length && cheapest <= left + slack) return false;
      if (pr && (!pairOK || (!shaped && pairT > left + slack))) return false;
      const probe = [...xs, { e, star: 1 }];
      if (pr) { const pe = entries.find(x => x.role === pr && !x.guest); if (!pe) return false; probe.push({ e: pe, star: 1 }); }
      return !!placement(probe, rng);
    };
    // a star must leave budget for the bodies / ranks still to fill at their cheapest
    const reserve = (e: Entry) => (shaped ? Math.max(0, (N ? N - xs.length - 1 : 4 - size - e.size)) * cheapAll : 0);
    const starFor = (e: Entry) => { if (e.role === 'Fodder') return 1; let s = typeof o.stars === 'number' ? o.stars : rollStar(rng, o.L); while (s > 1 && threatOf(e.role, s) > left + slack - reserve(e)) s--; return s; };
    const add = (e: Entry) => {
      const pr = partner(e), s = starFor(e);
      xs.push({ e, star: s }); left -= threatOf(e.role, s); size += e.size;
      if (pr) { const pe = pick(rng, entries.filter(x => x.role === pr && !x.guest)), s2 = starFor(pe); xs.push({ e: pe, star: s2 }); left -= threatOf(pe.role, s2); size += pe.size; }
    };
    const pw = (e: Entry) => (partner(e) ? 0.5 : 1);   // a Marker/Payoff pair is one pick
    // aim each pick at the budget left per body (hallway) or per rank (room) still to fill
    const units = (e: Entry) => (N ? (partner(e) ? 2 : 1) : e.size + (partner(e) ? 1 : 0));
    const cost = (e: Entry) => threatOf(e.role) + (partner(e) ? threatOf(PAIR[e.role]!) : 0);
    const aim = (e: Entry) => { const rest = N ? N - xs.length : 4 - size, per = Math.max(0, left) / Math.max(1, rest); return pw(e) / (0.25 + Math.abs(cost(e) / units(e) - per)); };
    for (let g = 0; g < 12 && (N ? xs.length < N : size < 4); g++) {
      const c = entries.filter(can); if (!c.length) break;
      add(weighted(rng, c, shaped ? aim : pw));
      if (!shaped && left <= 0.075 * budget) break;
    }
    if (!xs.length) break;
    const shapeOk = N ? xs.length === N : !o.fillRanks || size === 4;
    if (shaped && shapeOk) for (let g = 0; g < 40; g++) {   // stars close the gap
      const tot = xs.reduce((t, x) => t + threatOf(x.e.role, x.star), 0); if (tot >= 0.97 * budget) break;
      const up = xs.filter(x => x.e.role !== 'Fodder' && x.star < 5 && tot - threatOf(x.e.role, x.star) + threatOf(x.e.role, x.star + 1) <= budget + slack);
      if (!up.length) break;
      const lo = Math.min(...up.map(x => x.star)); pick(rng, up.filter(x => x.star === lo)).star++;
    }
    if (new Set(xs.map(x => x.e.role)).size < 2 && budget >= 2 && N !== 1) continue;
    const line = placement(xs, rng); if (!line) continue;
    if (o.avoid?.includes(packSig(fam, line))) continue;
    const tot = line.reduce((t, x) => t + threatOf(x.e.role, x.star), 0);
    // a line of the right shape always beats one without it; then the closest total (overshoot weighs 3×)
    const err = (shapeOk ? 0 : 1000 + 10 * (N ? N - xs.length : 4 - size)) + (tot > budget + slack ? 3 * (tot - budget) : Math.max(0, low - tot));
    if (err < bestErr) { best = line; bestErr = err; }
    if (err === 0) return line;
  }
  return best;
}

export interface Pack {
  family: string;
  guest: string | null;
  kind: FightKind;
  units: Unit[];            // front first
  slots: string[];          // rank order: a size-2 unit's id fills two slots (FightState.lines)
  budget: number;
  threat: number;
  sig: string;              // pack signature: pass the last two as `avoid` (never the same group as either of the last 2 fights)
  text: string;             // one line saying what the builder chose (enemies.md)
  templates?: Record<string, Unit>; // summon templates by role (FightState.templates)
}
export interface PackOpts {
  level: number;
  kind: FightKind;
  family?: string;          // default: random
  guest?: string | null;    // default: one of the family's GUESTS (a pack uses at most one guest unit)
  mercs?: number;           // squad size (budget × (k/4)^1.5), default 4
  stars?: number | 'mix';   // default 'mix' (by level)
  avoid?: string[];         // signatures of the last fights
  idPrefix?: string;        // unit ids: prefix + 1.. (default 'f')
  budgetMult?: number;      // quest star scaling (quests.md: about ×1.1 per star), default 1
}

function finish(L: number, family: string, guest: string | null, kind: FightKind, xs: Slot[], rng: RngState, budget: number, idPrefix: string): Pack {
  let stunner = 0, at = 1;
  const units: Unit[] = [], slots: string[] = [];
  xs.forEach((x, i) => {
    const u = buildFoe(L, x.e.design, { id: `${idPrefix}${i + 1}`, star: x.star, noStun: stunner >= 1, rank: at, rng, guest: x.e.guest });
    if (u.abilities.some(stuns)) stunner++;
    for (let s = 0; s < u.size; s++) slots.push(u.id);
    at += u.size; units.push(u);
  });
  const threat = units.reduce((t, u) => t + foeThreat(u), 0), sig = packSig(family, xs);
  const text = `${family}${guest && xs.some(x => x.e.guest) ? ' + guest ' + guest : ''} · ${kind} · budget ${budget.toFixed(2)} · ${units.length} bodies / ${slots.length} ranks · threat ${threat.toFixed(2)} (${Math.round(100 * threat / budget)}%) · ` +
    units.map(u => `${u.name}${(u.star ?? 1) > 1 ? ' ' + u.star + '★' : ''}${u.mods?.length ? ' [' + u.mods.join(', ') + ']' : ''}`).join(', ') + (stunner ? ` · stunner ${stunner}` : '');
  const templates = summonTemplates(L, units, idPrefix);
  return { family, guest, kind, units, slots, budget, threat, sig, text, ...(templates ? { templates } : {}) };
}

/** working: a summoner calls its own family's 1★ Fodder (the bestiary's, else a Rabble with the swarm card) at the pack's level */
function summonTemplates(L: number, units: Unit[], idPrefix: string): Record<string, Unit> | undefined {
  const caller = units.find(u => u.abilities.some(a => a.effects.some(e => e.k === 'summon')));
  if (!caller?.family) return undefined;
  const fam = FAMILIES[caller.family]!;
  const d = bestiary(caller.family).find(x => x.role === 'Fodder')
    ?? { key: 'Rabble', name: `${fam.noun} ${ROLE_NOUN.Fodder}`, role: 'Fodder' as Role, family: caller.family, home: 1 as Rank, ranks: R(1, 2, 3, 4), kit: ['Swarm|Nibble'].map(kitCard).map(sizeMain) };
  return { Fodder: buildFoe(L, d, { id: `${idPrefix}tpl` }) };
}

/** Build a regular pack (hallway: 3 bodies at 0.85 budget; room: 4 ranks filled at the full budget) or a boss fight. */
export function buildPack(rng: RngState, o: PackOpts): Pack {
  const L = Math.max(1, Math.round(o.level)), family = o.family ?? pick(rng, FAMILY_NAMES), idPrefix = o.idPrefix ?? 'f';
  if (o.kind === 'boss') return buildBoss(rng, { ...o, family, idPrefix });
  const guest = o.guest === undefined ? pick(rng, GUESTS[family] ?? []) ?? null : o.guest;
  const budget = budgetFor(o.mercs ?? 4) * (o.budgetMult ?? 1) * (o.kind === 'hallway' ? P.hallBudget : 1);
  const entries = entriesFor(family, guest);
  const xs = composePack(entries, budget, rng, { bodies: o.kind === 'hallway' ? 3 : 'free', fillRanks: o.kind === 'room', stars: o.stars ?? 'mix', L, avoid: o.avoid });
  if (xs) return finish(L, family, guest, o.kind, xs, rng, budget, idPrefix);
  // nothing fits: the family's cheapest single entry that works from rank 1, 1★ (D-0119: it stands where its kit works)
  const solo0 = entries.filter(e => !PAIR[e.role] && !e.guest), front = solo0.filter(e => e.ranks.includes(1));
  const e = (front.length ? front : solo0).reduce((a, b) => (threatOf(b.role) < threatOf(a.role) ? b : a));
  return finish(L, family, guest, o.kind, [{ e, star: 1 }], rng, budget, idPrefix);
}

// ============================================================ bosses (D-0117: a frame plus one rule)

const BOSS_NAME: Record<string, string> = { Bandits: 'Bandit Siege Master', Cult: 'Cult Siege Master', Undead: 'Bone Siege Master', Beasts: 'Feral Siege Master', Constructs: 'Iron Siege Master' };
export const BIG_SHOT_ID = 'Boss|Big Shot';

/**
 * The boss frame: a size-2 body with 1.5 packs of HP, two regular-size actions a round (both shown), 50% Stun resistance, no last stand;
 * plus the one rule, a killable source in reach (E-0012 'crew', the model rule): two crew in front load its gun (mods 'Loaded Gun' /
 * 'Crew', BossRule in hooks.ts). The crew are the escorts, paid from the one escort budget (their HP scaled to it).
 */
export function buildBoss(rng: RngState, o: PackOpts & { family: string; idPrefix: string }): Pack {
  const L = Math.max(1, Math.round(o.level)), fam = FAMILIES[o.family]!, sq = budgetFor(o.mercs ?? 4) / budgetFor(4), escort = P.bossEscort * sq * (o.budgetMult ?? 1);
  const baseRole: Role = fam.kind === 'human' ? 'Striker' : 'Caster';
  const nums: FoeNums = { hit: foeHit(L), heal: P.foeHealUnit * foeHp(L), H: foeHp(L) };   // D-0203 → D-0205 / D-0117: boss actions are regular-size hits
  const kit = ROLES[baseRole].fixed[fam.kind].map(kitCard).filter(a => !stuns(a))
    .map(a => toFoeAbility(sizeRegular({ ...a, from: a.from.some(r => r >= 3) ? a.from : R(1, 2, 3, 4) }), nums));
  const bigShot: Ability = { id: BIG_SHOT_ID, name: 'Big Shot', skill: 'Boss', star: 1, from: R(1, 2, 3, 4), target: { side: 'foe', area: 'all' },
    hit: { power: P.bossUlt, dmg: r1(P.bossUlt * nums.hit), type: 'Physical' }, effects: [], ai: { weight: 0, big: true } };  // fired only by the rule (shown, capShown, never crits)
  const resist = resistFor(fam, []);
  resist.stun = Math.max(resist.stun, P.bossStunResist);
  const hp = Math.max(1, Math.round(P.bossHpPacks * 4 * foeHp(L) * sq));
  const crewDesign: FoeDesign = { key: 'Crew', name: `${fam.noun} Crew`, role: 'Fodder', family: o.family, home: 1, ranks: R(1, 2, 3, 4), kit: ['Swarm|Nibble'].map(kitCard).map(sizeMain) };
  const crew = [1, 2].map(i => buildFoe(L, crewDesign, { id: `${o.idPrefix}${i}`, mods: ['Crew'] }));
  const k = escort / crew.reduce((s, c) => s + foeThreat(c), 0);
  for (const c of crew) { c.maxHp = Math.max(1, Math.round(c.maxHp * k)); c.hp = c.maxHp; }
  const boss: Unit = {
    id: `${o.idPrefix}3`, side: 'foe', name: BOSS_NAME[o.family] ?? 'Siege Master', emoji: '👑', role: baseRole, family: o.family, boss: true, star: 1, mods: ['Loaded Gun'],
    size: 2, level: L, speed: r1(foeSpeedAt(L, 4) + (fam.speed ?? 0)), actions: 2, maxHp: hp, hp, shield: 0, stress: 0, injuries: [], resist, stunBonus: 0,
    tokens: [], states: [], stacks: [], cooldowns: {}, uses: {}, abilities: [...kit, bigShot, flail(nums)], equipped: [], deathsDoor: false, dead: false, corpse: false,
  };
  const units = [...crew, boss], slots = [crew[0]!.id, crew[1]!.id, boss.id, boss.id];
  const text = `${o.family} · boss (Loaded Gun: crew load ${P.crewLoad}, Big Shot ${bigShot.hit!.dmg} on every merc) · ${boss.name} HP ${hp} · crew ${crew.map(c => c.maxHp).join('/')} HP · escort budget ${escort.toFixed(2)}`;
  return { family: o.family, guest: null, kind: 'boss', units, slots, budget: escort, threat: escort, sig: `${o.family}:boss`, text };
}
/** The boss rule's numbers (hooks.ts BossRule), for the boss unit carrying 'Loaded Gun'. */
export const BOSS_RULE: BossRule = { kind: 'crew', loadAt: P.crewLoad, perCrew: P.crewPerRound, recallEvery: P.crewRecall, maxCrew: P.crewMax, ability: BIG_SHOT_ID };
FOE_MODS['Loaded Gun']!.hooks = { bossRule: BOSS_RULE };
