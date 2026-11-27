// engine/roster: mercs, thralls (D-0428: the shipped captives), relics, Materials and the forge (forge.ts, D-0427), tickets (Unknowns), reveals,
// level-ups, wages, XP. Design: docs/design/mercs.md (merc card, thralls, relics), quests.md (tickets, the reveal, sale values), forge.md.
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (roster, merc, unknowns, and the reveals on reward), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//
// One picker for every reveal (D-0304): the engine rolls the numbers (the ticket's leans first, D-0466; counts; stars on the one
// fixed curve, a lean that applies a floor, D-0464; a Material's on its level's cap), adds one wild pick, deals about 2 × the
// rest, and picks from the deal. With the AI off the engine's own pick from the deal stands. A unit's star is a readout of its
// best skill star, display and flavor only (D-0464 item 2): no rule reads it (unitStar).

import { P, levelRow, workW } from '../params';
import { chance, float, int, pick, seedRng, shuffle, weighted, type RngState } from '../rng';
import {
  ABILITY_MODS, ALL_SKILLS, BATTLE_ITEMS, ATTRS, BACKGROUNDS, BACKGROUND_STYLES, BATTLE_SKILLS, BODY_AXES, COMMON_SKILLS, ELEMENTS, FIGHT_STYLES, GENDERS, styleFits, GOODS, JOBS, LEDGER,
  ELEMENT_STYLE, MAGIC_OTHER_STYLES, MAGIC_TYPES, MARKS, MOODS, PASSIVE_MODS, PERSONALITY_PAIRS, RACE_ATTRS, RACE_STYLES, RELIC_SKILLS, RELIC_TYPES, SKILL_MIN_STAR, STYLES, TRAIT_ATTRS,
  ATTR_NAME, CLASS_ABILITIES, FOE_ABILITIES, SKILL_ATTR, WORK_SKILLS, isBattleSkill, isWorkSkill, raceLabel, typeLabel, type Attr, type BattleSkill, type DamageType, type Race, type RelicType, type SkillName,
  type WorkSkill,
} from '../data';
import type {
  AbilityMod, BattleSkillState, Choice, GameEvent, GameState, GoneCard, Lean, Merc, Relic, RosterCommand, RosterState, SkillXpWhy, Strength, Ticket, TicketKind, Trait, Want, Ware, WorkLine, WornEffect,
} from '../types';
import { allUnits, clamp, err, findUnit, hash, idNum, newId, round1, signedTenths, tally, tenths } from '../util';
import { modFits } from '../fight/abilities';
import { applyForgeCommand, drawKind, forgeChoices, forgeNotice, forgeOpen, marketPrice, materialSummary, newMaterial, qualityText, traitText } from './forge';
import { effStar, outsideValue, valueBonus, valueStar } from './value';
import { backstoryLine, fallbackName, materialRequest, recruitRequest, starText, styleDeal, ticketLine } from '../text';
import { STAR_NUM, STRENGTH_WORD, pickRace, dealMaterialLeans, dealUnitLeans, leanResultsText, minStar, promiseLean, rollCurve, rollLeans, starWorth, ticketFlavor, ticketShown, ticketValue, unitTicketStar } from './tickets';

export * from './forge';
export * from './captives';
export * from './ward';
export * from './injury';
export * from './hunger';
export * from './finds';
export * from './tickets';
export * from './pull';
export * from './starup';
export * from './archetypes';
export * from './value';
import { fallbackPersona, unitArchetypes } from './archetypes';
import { applyStarUp, starUpChoices } from './starup';
import { pushFind, rareReveal } from './finds';
import { injuryFee, injuryLabel, injuryStarText, injuryTenths, landInjury } from './injury';
import { marketMult } from '../calendar';
import { RARITY, lootTable, tierOdds } from '../loot/table';
import { applyWardCommand, isLocked, wardChoices, wardOf } from './ward';
import { rollOrientation } from '../relations';
import { PENS, YARD, captivePrice, freePens, penCap as penCapOf, pensFull, pensOpen } from './captives';
import { FACTION } from '../data/factions';
import { CAPTIVE_MARKET, EXACT_NODE, KIN_NODE, SHARP_NODE, FORGE, NEED_OF, activeNodes, activeSlots, buildingEff, buildingWp, buildingOutput, evictUnit, dropLessons, freeRooms, goodValue, houseUnit, joinBlock, manpowerWarn, needItems, ownGoods, placeTier, slotName, stallGold } from '../base';

export function newRoster(): RosterState {
  return { mercs: [], thralls: [], pens: [], tickets: [], met: [], relics: [], materials: [], fallen: [] };
}

// ------------------------------------------------------------ reading a merc

/**
 * D-0457: an attribute as it reads now, in whole tenths (a 10 is 100): rolled + race and trait shifts + injuries (D-0298, D-0305)
 * + its room's (cell's) relic's Attribute quality (D-1022), every part stored in tenths. `relic: false` leaves the relic out (the card's
 * "CON 11.3 (11.8 with the relic)").
 */
export function attrTenths(m: Merc, a: Attr, relic = true): number {
  let v = m.attrs[a];
  for (const t of m.traits) v += (t.kind === 'race' ? RACE_ATTRS[t.name as Race]?.[a] : TRAIT_ATTRS[t.name]?.[a]) ?? 0;
  // D-1112: −1 a star of each injury on it, never pushing it under the attribute floor (5.0)
  const hurt = m.injuries.reduce((x, i) => x + (i.attr === a ? injuryTenths(i) : 0), 0);
  if (hurt) v = Math.max(Math.min(v, P.roster.attrRange[0]), v + hurt);
  // D-1109 (Foe Archetypes 5b, points 109, 120): a passive mod on its attack, +1 to its attribute (10 tenths)
  for (const x of attackOf(m)?.mods ?? []) if (PASSIVE_MODS[x.mod as keyof typeof PASSIVE_MODS] === a) v += 10;
  return v + (relic ? m.worn?.attrs[a] ?? 0 : 0);
}
/**
 * D-0457: an attribute's distance from 10 in points (113 tenths → 1.3), derived transiently for the formulas that read it (the
 * skill factor 1 + 5% × (attribute − 10), the 1% a point effects); never saved.
 */
export const attrFrom10 = (m: Merc, a: Attr): number => (attrTenths(m, a) - 100) / 10;
/** D-0457: an attribute for the screens, one decimal: "11.3", or "11.3 (11.8 with the relic)" when its room's relic moves it. */
export function attrText(m: Merc, a: Attr): string {
  const own = attrTenths(m, a, false), all = attrTenths(m, a);
  return all !== own ? `${tenths(own)} (${tenths(all)} with the relic)` : tenths(own);
}
export const hasTrait = (m: Merc, name: string): boolean => m.traits.some(t => t.name === name);
/** D-0298, D-0320: an attribute's minor effect, linear in its distance from 10 (1% a point, sketch; D-0457: unrounded). */
export const attrBonus = (m: Merc, a: Attr): number => P.roster.attrEffect * attrFrom10(m, a);
/** An attribute's effect for the screens' tips, as fractions read from the rules' own params: `own`, its small effect (CON HP,
 * D-0298; INT non-battle skills, D-0334; CHA quest gold, D-0298; STR and DEX none since D-0556 cut their fight-wide bonuses), and
 * `skills`, its pair skills' factor (D-0346: a skill works at × (1 + 5% a point from 10)). */
export function attrEffects(m: Merc, a: Attr): { own: number; skills: number } {
  const d = attrFrom10(m, a), F = P.fight;
  const per: Record<Attr, number> = { STR: 0, DEX: 0, CON: F.attrHp, INT: P.roster.intSkill, CHA: P.quest.chaGold };
  return { own: per[a] * d, skills: P.roster.skillAttr * d };
}

/** D-0298: soft star cap on the trained level: 4 a star plus 1, floor 5; 5★ none. */
export function starCap(star: number): number {
  const c = P.roster.starCap;
  return star >= 5 ? P.roster.maxLevel : Math.max(c.floor, Math.round(c.perStar * star + c.plus));
}

/** The trained part after its caps: Morale's (Terror's) level (D-0298) and, on a captive or a thrall, its Obedience (D-1096 point 48: a cap on the effective level too). */
export function trainedLevel(m: Merc, skill: SkillName): number {
  const sk = m.skills[skill];
  return sk ? Math.min(sk.level, m.captive ? obedienceCap(m) : Math.min(supported(m), obedienceCap(m))) : 0;
}

/**
 * Effective skill level = the trained level after its caps (D-0298), plus its room's (cell's) relic's Skill quality on a skill the
 * unit holds (D-1022, was the equipped relic's; after the caps). 0 if not held.
 */
export function skillLevel(m: Merc, skill: SkillName): number {
  const t = trainedLevel(m, skill);
  return t ? t + wornBonus(m, skill) : 0;
}
/** D-1022: what its room's (cell's) relic adds to a skill's level (0: no relic there, or a skill the unit does not hold); D-0457: stored in tenths, read as levels. */
export const wornBonus = (m: Merc, skill: SkillName): number => (trainedLevel(m, skill) ? (m.worn?.skills[skill] ?? 0) / 10 : 0);

/** The attribute a skill reads: D-0298's pairs for work skills, D-0332's for battle skills. Every skill has one. */
export const skillAttr = (skill: SkillName): Attr => SKILL_ATTR[skill];
/** The designer 2026-11-20: a skill names the attribute it is based on, in both UIs: "based on CHA (Charisma)". */
export const skillAttrText = (skill: SkillName): string => `based on ${SKILL_ATTR[skill]} (${ATTR_NAME[SKILL_ATTR[skill]]})`;

/**
 * D-0346 (D-0325, D-0324 for checks, D-0332 for battle skills): the level a skill works or fights at, everywhere it is used (home
 * work, Job output, checks, an ability's level, Power, the board's fight level): effective skill level × (1 + 5% a point
 * of its attribute from 10), points below 10 lowering it the same way. Every use goes through here. (STR/DEX/CON keep
 * their small fight-wide effects on top, D-0298, D-0332; INT's is a non-battle skill × (1 + 1% a point from 10), D-0334.)
 */
export function effLevel(m: Merc, skill: SkillName): number {
  return attrLevel(m, skill) * intFactor(m, skill);
}
/** D-0325's part alone: the effective skill level × its attribute factor (what an ability fights at, D-0332). */
const attrLevel = (m: Merc, skill: SkillName): number => Math.max(0, skillLevel(m, skill) * (1 + P.roster.skillAttr * attrFrom10(m, skillAttr(skill))));
/** D-0334: INT's small effect: a non-battle skill works at × (1 + 1% a point of INT from 10); battle skills 1. */
const intFactor = (m: Merc, skill: SkillName): number => (isBattleSkill(skill) ? 1 : 1 + P.roster.intSkill * attrFrom10(m, 'INT'));

/**
 * D-0332: the level a merc fights at with a skill: its level × its attribute factor, floor 1 (its class skill, else its best
 * skill, D-0556 item 1). D-0334's INT effect is for home work and checks, so a best skill fights without it (Claude's reading).
 */
export const abilityLevel = (m: Merc, skill: SkillName): number => Math.max(1, attrLevel(m, skill));

/** The attributes that move a skill's working level, for the screens: "CON 12"; a non-battle skill adds INT's 1% (D-0334): "STR 12, INT 11". */
export function levelWhy(m: Merc, skill: SkillName): string {
  const a = skillAttr(skill), int = a !== 'INT' && intFactor(m, skill) !== 1 ? `, INT ${tenths(attrTenths(m, 'INT'))}` : '', w = m.worn?.skills[skill] ?? 0;
  return `${a} ${tenths(attrTenths(m, a))}${int}${w && trainedLevel(m, skill) ? `, relic +${tenths(w)}` : ''}`;
}

/** D-0325, for the screens: "5" or "5 (5.5 with CON 12)", the effective level and, when the attribute moves it, the level it works at. */
export function effLevelText(m: Merc, skill: SkillName): string {
  const lv = round1(trainedLevel(m, skill)), eff = round1(effLevel(m, skill));
  return eff !== lv ? `${lv} (${eff} with ${levelWhy(m, skill)})` : `${lv}`;
}

/** D-0390: the level a unit works and fights at: its real level, held down to what Morale (Terror) supports (the real level and the wage stay). */
export const workingLevel = (m: Merc): number => Math.min(m.level, supported(m));

/** HP from the working level (D-0390) and CON (R91: P.fight.wpHp × base WP at it; CON +1% a point from 10). */
export function maxHp(m: Merc): number {
  return Math.round(P.fight.wpHp * workW(workingLevel(m)) * (1 + P.fight.attrHp * attrFrom10(m, 'CON'))); // E-0387 section 1 (R91): 50 × base WP
}

/** Weekly wage = round(2 × W(level)) (balance.md; D-0291: rises with level), Temperate −20% / Greedy +20% (D-0298). Thralls draw none (mercs.md Open details). */
export function wage(m: Merc): number {
  if (m.thrall || m.captive) return 0; // D-0428: a captive draws none
  const t = m.traits.reduce((a, x) => a + (P.roster.traitWage[x.name] ?? 0), 0);
  // balance.md: 2 × W(level), rising a little a level as quest pay does (P.roster.wagePerLevel), so wages keep up with quest gold
  return Math.round(P.roster.wagePerW * workW(m.level) * (1 + P.roster.wagePerLevel * (m.level - 1)) * (1 + t));
}

/**
 * D-0390, D-0840: THE level a unit's Morale (a thrall's Terror) supports now: what its score supports (`own`: the stored
 * moraleLevel, or the score's own level), less the levels the manpower overage takes (m.over, kept by base's syncOver), floor Lv 1.
 * Every reader of "the level Morale supports" (the skill cap, the working level, the XP bar, the screens) goes through here.
 */
export const supported = (m: Merc, own: number = m.moraleLevel): number => Math.max(1, own - overLost(m));
/** D-0840: the levels the manpower overage takes off this unit now (0 within the limit; a captive none). */
export const overLost = (m: Merc): number => (m.captive ? 0 : (m.over ?? 0));
/** D-0298, D-0840: the Morale (Terror) Lv `level` needs now: the table's figure, as many levels up as the overage takes (Infinity past the table). */
export const moraleNeed = (m: Merc, level: number): number => levelTable(m)[level + overLost(m)] ?? Infinity;
/** D-1060: a thrall's Terror reads its own table (derived from a thrall's upkeep, as Morale's is from a merc's); a merc's Morale P.morale.forLevel. */
export const levelTable = (m: Pick<Merc, 'thrall'>): number[] => (m.thrall ? P.morale.terrorForLevel ?? P.morale.forLevel : P.morale.forLevel);
/** D-0390: the highest level a unit's Morale (a thrall's Terror) supports now, from its score, through `supported`. */
export function supportLevel(m: Merc): number {
  let lv = 1;
  const t = levelTable(m);
  for (let L = 2; L < t.length; L++) if (m.morale >= t[L]!) lv = L; else break;
  return supported(m, lv);
}

// ------------------------------------------------------------ the skill XP table and the unit's level (D-1094, D-1096; captives.md sections 1, 2)

/** D-1096 point 21: the captive-only skill, trained at the Training Pit by a Trainer on Intimidation (Lesson.skill names it). */
export const OBEDIENCE = 'Obedience';
export type TrainSkill = SkillName | typeof OBEDIENCE;
/** D-1096 point 22: the skill a Trainer works and is capped at when it teaches `skill`: Intimidation for Obedience, else the skill itself. */
export const teacherSkill = (skill: string): SkillName => (skill === OBEDIENCE ? 'Intimidation' : skill as SkillName);
/** A unit's state in a trained skill: its skill, or its Obedience. */
export const skillStateOf = (m: Pick<Merc, 'skills' | 'obedience'>, skill: string): Merc['skills'][SkillName] =>
  (skill === OBEDIENCE ? m.obedience : m.skills[skill as SkillName]);
/** D-1096 point 48: Obedience's cap on a captive's or a thrall's other skills (Infinity on a merc). */
export const obedienceCap = (m: Pick<Merc, 'obedience'>): number => m.obedience?.level ?? Infinity;

/** D-1096 points 42, 43: a lesson's weeks w(L) (P.training.lessonWeeks): 1 + (L - 1) / 20 below Lv 11, then 3 + (L - 11) / 10. */
export function lessonWeeksAt(level: number): number {
  const w = P.training.lessonWeeks;
  return level < w.at ? w.low + w.lowPerLevel * (level - 1) : w.high + w.highPerLevel * (level - w.at);
}
/** The key table's Merc WP at a level (P.roster.mercWp, base x (1 + the row's Effectiveness)); the last row past the table. */
export const mercWpAt = (level: number): number => { const t = P.roster.mercWp; return t[Math.max(1, Math.min(t.length - 1, Math.round(level)))] ?? 1; };
/**
 * D-1094 point 30, D-1096 point 43 (captives.md section 1): the skill XP to reach level L from Lv 1, rounded: w(L) x r x (WP(L) - WP(1)),
 * r = P.training.xpPerWp. Lv 6 36, Lv 11 240, Lv 16 620, Lv 21 1,456. 1 skill XP = 1 gold (r = 10 XP a WP at 10 gold a WP).
 */
export const skillXpTo = (level: number): number => (level <= 1 ? 0 : Math.round(lessonWeeksAt(level) * P.training.xpPerWp * (mercWpAt(level) - mercWpAt(1))));
/** The XP a skill's bar takes from `level` to the next (Infinity at the top level). */
export const skillXpNeed = (level: number): number => (level >= P.roster.maxLevel ? Infinity : Math.max(1, skillXpTo(level + 1) - skillXpTo(level)));
/** The XP a skill state holds: its level's table XP plus its bar (a captive's price reads it, D-1094 point 11). */
export const heldXp = (sk: { level: number; xp: number } | undefined): number => (sk ? skillXpTo(sk.level) + sk.xp : 0);
/**
 * D-1094 point 30 (captives.md section 2): organic skill XP, a week of a Job at merc level L: the bar at L / the key table's weeks at L
 * (P.roster.levelWeeks), so a working merc reaches each level when the key table says. At the top level the last bar is read.
 */
export function organicXp(level: number): number {
  const L = Math.max(1, Math.min(P.roster.maxLevel - 1, Math.round(level))), wk = P.roster.levelWeeks;
  return skillXpNeed(L) / Math.max(1e-9, wk[Math.min(wk.length - 1, L)] ?? 1);
}
/** D-1094 point 36c: a quest's skill XP in weeks of organic XP: its multiplier over the easy one's (today's per-difficulty share of the bar). */
export const questWeeks = (difficulty: string): number => (P.quest.mult[difficulty] ?? P.quest.mult.easy!) / P.quest.mult.easy!;

/** D-1094 point 33: a unit's level is its highest skill level (Obedience is a cap, not counted); Lv 1 with none. */
export const topLevel = (m: Pick<Merc, 'skills'>): number => Math.max(1, ...Object.values(m.skills).map(k => k?.level ?? 1));
/** The skill that sets the level (the highest, then the fullest bar; ties by ALL_SKILLS order): its bar is the unit's XP bar. */
export function topSkillOf(m: Pick<Merc, 'skills'>): SkillName | null {
  let best: SkillName | null = null;
  for (const k of ALL_SKILLS) { const sk = m.skills[k]; if (!sk) continue; const b = best ? m.skills[best]! : null; if (!b || sk.level > b.level || (sk.level === b.level && sk.xp > b.xp)) best = k; }
  return best;
}
/**
 * D-1094 point 33: keep a unit's level at its top skill ("it levels up when a skill it has reaches a level no other skill has"). A rise is
 * a `levelUp` event (both UIs' level-up popup); HP follows the level (D-1094 point 35). Returns the levels gained.
 */
export function syncLevel(m: Merc, ev: GameEvent[]): number {
  const to = topLevel(m), from = m.level;
  if (to === from) return 0;
  m.level = to;
  m.hp = maxHp(m);
  if (to > from && !m.captive) ev.push({ t: 'levelUp', unit: m.id, level: to, text: `${m.name} reaches level ${to}.` });
  return to - from;
}

/** The unit's XP bar as the screens show it: its top skill's bar (D-1094 point 33: "put unit XP to be the max xp of all its skills"). */
export interface XpBar {
  xp: number;
  need: number | null;      // XP for the top skill's next level; null at the top level
  full: boolean;            // the bar is full: the one level of overflow is held, nothing more banks
  frozen: boolean;          // the top skill earned above what Morale supports: no XP accrues until support catches up
  blocked: boolean;         // support is what stops it: full and the next level's Morale is short, or frozen
  support: number;          // the level Morale (Terror) supports now
  needMorale: number | null; // the Morale (Terror) the next level needs
  why: string;              // a ready line for the screens: "" when nothing stops the bar
}
export function xpBar(m: Merc): XpBar {
  const k = topSkillOf(m), sk = k ? m.skills[k]! : { level: 1, xp: 0 }, maxed = sk.level >= P.roster.maxLevel, support = supportLevel(m);
  const need = maxed ? Infinity : skillXpNeed(sk.level), top = skillTop(m);
  const needMorale = maxed ? null : (Number.isFinite(moraleNeed(m, sk.level + 1)) ? moraleNeed(m, sk.level + 1) : null);
  const full = !maxed && sk.xp >= need - 1e-9, frozen = !maxed && sk.level > top;
  const blocked = !maxed && (frozen || (full && sk.level >= top));
  const stat = m.thrall ? 'Terror' : 'Morale', lost = overLost(m), over = lost ? ` (${lost} fewer: over the manpower limit)` : ''; // D-0840
  const capped = obedienceCap(m) <= sk.level && obedienceCap(m) <= support;
  const why = frozen ? `XP stops: ${stat} ${round1(m.morale)} supports Lv ${support}${over}, below Lv ${sk.level}`
    : blocked ? (capped ? `bar full and held: Obedience ${obedienceCap(m)} holds the skills at Lv ${obedienceCap(m)}` : needMorale == null ? `bar full and held: no ${stat} reaches Lv ${sk.level + 1} while over the manpower limit` : `bar full and held: Lv ${sk.level + 1} needs ${stat} ${needMorale}${lost ? ' while over the manpower limit' : ''}, has ${round1(m.morale)}`)
    : '';
  return { xp: sk.xp, need: maxed ? null : need, full, frozen, blocked, support, needMorale, why };
}
/**
 * D-0390, D-1094 point 33, D-1096 point 48: a skill's top level now: what Morale (Terror) supports and, on a captive or a thrall, its
 * Obedience. A captive has no Morale (only Obedience); Obedience itself is held only by its Trainer's Intimidation (the lesson's cap).
 */
const skillTop = (m: Merc, skill?: string): number => {
  const max = P.roster.maxLevel;
  if (skill === OBEDIENCE) return max;
  return m.captive ? Math.min(max, obedienceCap(m)) : Math.min(max, supportLevel(m), obedienceCap(m));
};
/**
 * D-0390: a skill's bar for the screens: held (full, waiting) or stopped (earned above support), with its level, the XP it holds
 * and the XP its next level takes (need null: not held, or at the top level), so a screen draws the bar without reading P.
 */
export function skillBar(m: Merc, skill: string): { full: boolean; frozen: boolean; level: number; xp: number; need: number | null } {
  const sk = skillStateOf(m, skill);
  if (!sk || sk.level >= P.roster.maxLevel) return { full: false, frozen: false, level: sk?.level ?? 0, xp: sk?.xp ?? 0, need: null };
  return { full: sk.xp >= skillXpNeed(sk.level) * P.roster.xpBank, frozen: sk.level > skillTop(m, skill), level: sk.level, xp: sk.xp, need: skillXpNeed(sk.level) };
}

// ------------------------------------------------------------ stars (one picker's numbers, D-0298, D-0299, D-0304)

/** D-0299, D-0304: the level cap on quality and mod stars (level ≤5 1★ … 20+ 5★). */
export function levelStarCap(level: number): number {
  return (P.roster.levelStarCap.find(([lv]) => level <= lv) ?? [0, 5])[1];
}

/**
 * D-0304, D-0466 item 8: the pull ladder, a Material's only (units have none): the reveal climbs its inherent star, stopping at
 * each step at its chance; never below it. Its leans do not change.
 */
export function climbStar(r: RngState, floor: number): number {
  let st = floor;
  while (st < 5) {
    const stop = P.roster.ladderStop.find(([x]) => x === st)?.[1] ?? 1;
    if (chance(r, stop)) break;
    st += 0.5;
  }
  return st;
}

// ------------------------------------------------------------ making mercs (mercs.md "Rolling a merc's skills", "Traits")

/** `leans`: the ticket's leans as given (D-0466); rolled first, at the reveal. */
export interface NewMercOpts {
  thrall?: boolean; captive?: boolean; leans?: readonly Lean[]; battle?: 0 | 1; ticket?: string | null; dropLevel?: number;
  id?: string; rng?: RngState; // D-0721 part 3: a ticket's recruit: its id and dice from the ticket (ticketUnit); else a new id and s.rng
  favour?: Favours;            // D-1137: a faction reward's unit: its traits and background lean the faction's favoured ones
}
/** D-1137: a faction's favoured traits and backgrounds (data/factions.ts), each weighing P.factions.leanWeight in a unit's trait and background picks. */
export interface Favours { traits: readonly string[]; backgrounds: readonly string[] }

/**
 * D-0464 item 2: a unit's star, its best skill star: a readout for display and flavor only. No rule, price, odds, cap or board
 * reads it; the mechanics read the skills themselves (the battle skill's own star for its mods, the skills' stars for the price,
 * the highest-star skill for the art).
 */
export const unitStar = (m: Pick<Merc, 'skills'>): number => Math.max(1, ...Object.values(m.skills).map(k => k?.star ?? 1));

function pickSome<T>(r: RngState, xs: readonly T[], n: number): T[] {
  const pool = xs.slice(), out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]!);
  return out;
}
/** pickSome with weights (no repeats): D-1137's leaned picks. */
function weightedSome<T>(r: RngState, xs: readonly T[], n: number, w: (x: T) => number): T[] {
  const pool = xs.slice(), out: T[] = [];
  while (out.length < n && pool.length) { const x = weighted(r, pool, w); out.push(x); pool.splice(pool.indexOf(x), 1); }
  return out;
}
/** D-1137: a pick that leans the favoured names x P.factions.leanWeight (a plain pick with no favours, so every other roll draws as before). */
const leanTo = <T extends string>(r: RngState, xs: readonly T[], fav: readonly string[] | undefined): T =>
  fav ? weighted(r, xs, x => (fav.includes(x) ? P.factions.leanWeight : 1)) : pick(r, xs);
/** The same over a subset: groups holding a favoured name weigh P.factions.leanWeight. */
const leanSome = <T extends readonly string[]>(r: RngState, xs: readonly T[], n: number, fav: readonly string[] | undefined): T[] =>
  fav ? weightedSome(r, xs, n, g => (g.some(x => fav.includes(x)) ? P.factions.leanWeight : 1)) : pickSome(r, xs, n);

/**
 * D-0298 step 5: deal up to n skills from the pool, plain random with the background's skills ×1.5 (mercs.md Open details),
 * holding no more minimum-star skills than there are rolled stars that meet them (`taken` already counts against that).
 */
function dealSkills(r: RngState, pool: readonly SkillName[], n: number, stars: number[], skew: readonly SkillName[], taken: SkillName[] = []): SkillName[] {
  const left = pool.slice(), out: SkillName[] = [];
  while (out.length < n && left.length) {
    const x = weighted(r, left, k => (skew.includes(k) ? P.roster.backgroundSkew : 1));
    left.splice(left.indexOf(x), 1);
    const held = [...taken, ...out];
    if ([2, 3].some(t => minStar(x) >= t && held.filter(k => minStar(k) >= t).length >= stars.filter(st => st >= t).length)) continue;
    out.push(x);
  }
  return out;
}

/** D-0561 item 3: deal up to n combat classes, each by its P.roster.classWeight (even) × the background's skew; no hold-back: handStars raises a pick to its minimum star. */
function dealClasses(r: RngState, n: number, skew: readonly SkillName[], taken: SkillName[]): BattleSkill[] {
  const left = BATTLE_SKILLS.filter(k => !taken.includes(k)), out: BattleSkill[] = [];
  while (out.length < n && left.length) {
    const x = weighted(r, left, k => (P.roster.classWeight[k] ?? 1) * (skew.includes(k) ? P.roster.backgroundSkew : 1));
    left.splice(left.indexOf(x), 1);
    out.push(x);
  }
  return out;
}

/** D-0298 step 6: the rolled stars go to the picks at random, swapped only where a minimum isn't met; one still short is raised to it. */
export function handStars(r: RngState, picks: SkillName[], stars: number[]): number[] {
  const st = shuffle(r, stars);
  for (let i = 0; i < picks.length; i++) {
    if (st[i]! >= minStar(picks[i]!)) continue;
    const j = picks.findIndex((p, k) => k !== i && st[k]! >= minStar(picks[i]!) && st[i]! >= minStar(p));
    if (j >= 0) [st[i], st[j]] = [st[j]!, st[i]!];
  }
  return picks.map((p, i) => Math.max(st[i]!, minStar(p)));
}

/**
 * D-0556 item 13, D-0561 items 4, 5; R102, D-1109: a combat skill's state. The ability: three dealt from the class's merc pool
 * (CLASS_ABILITIES, D-1103 point 166), the engine picks one (the AI's pick once its reply lands). The mods: the count from the skill
 * star's odds (combat.md Open details), dealt from Foe Archetypes 5b's pool, each where it fits every dealt ability (its "Dealt to", so
 * the AI's pick of any of the three keeps them true), an Element ('to X', Fire, Frost, Lightning or Dark) to Melee and Ranged only (a
 * Magic merc's element is dealt, D-0562; a Spirit hit is Spirit, D-0633), at most one Element; and one of the passive mods (+1 to an
 * attribute, one entry for the five, so at most one). A Magic merc is dealt two elements, the first standing until the fight call picks (D-0562). The style
 * (flavour): three dealt, the background's old skill's style first where it is one (D-0561 item 2), a Magic merc's its two elements'
 * own and one other; the engine's pick is the first.
 */
export function rollBattleSkill(r: RngState, skill: BattleSkill, star: number, background = '', race = ''): BattleSkillState {
  const abilities = pickSome(r, CLASS_ABILITIES[skill], P.roster.moveDeal), ability = pick(r, abilities);
  const elements: DamageType[] | undefined = skill === 'Magic' ? pickSome(r, MAGIC_TYPES, 2) : undefined; // D-0562: two dealt, the AI picks
  const type = elements?.[0];
  const odds = P.fight.modOdds[star] ?? P.fight.modOdds[Math.floor(star)] ?? [100];
  const count = weighted(r, odds.map((_, i) => i), i => odds[i]!);
  const convert = skill === 'Melee' || skill === 'Ranged';
  const pool: AbilityMod[] = [
    ...ABILITY_MODS.filter(x => abilities.every(id => modFits(x, id))).map(mod => ({ mod })),
    { mod: pick(r, Object.keys(PASSIVE_MODS) as (keyof typeof PASSIVE_MODS)[]) }, // the five passives one entry: a passive as likely as one ability mod (Claude's, D-1109)
    ...(convert ? MAGIC_TYPES.map(t => ({ mod: 'to' as const, type: t as DamageType })) : []),
  ];
  const mods: AbilityMod[] = [], mixed = shuffle(r, pool);
  const one = (m: AbilityMod): string => (m.mod === 'to' ? 'to' : m.mod in PASSIVE_MODS ? 'passive' : m.mod); // at most one Element, one passive
  for (const m of mixed) {
    if (mods.length >= count) break;
    if ((m.mod === 'to' || m.mod in PASSIVE_MODS) && mods.some(x => one(x) === one(m))) continue;
    mods.push(m);
  }
  // D-0294: the AI picks from an offer of about 2 × the count (the engine's picks and the next of the same shuffle: no extra draw)
  const offer = [...mods, ...mixed.filter(m => !mods.includes(m)).slice(0, mods.length)];
  const n = P.roster.styleDeal;
  let styles: string[];
  if (elements) styles = [...elements.map(e => ELEMENT_STYLE[e as keyof typeof ELEMENT_STYLE]!), ...pickSome(r, MAGIC_OTHER_STYLES, n - elements.length)]; // D-0562
  else {
    const fits = FIGHT_STYLES[skill].filter(x => styleFits(x, race)); // D-0580: Natural weapons for the beast races, Beast form for the others
    const hint = (BACKGROUND_STYLES[background] ?? []).filter(x => fits.includes(x)).slice(0, n);
    styles = [...hint, ...pickSome(r, fits.filter(x => !hint.includes(x)), n - hint.length)];
  }
  return { skill, ability, mods, name: FOE_ABILITIES[ability]!.name, ...(type ? { type } : {}), deal: { abilities, offer, take: mods.length, styles, ...(elements ? { elements } : {}) } };
}

/** D-0584: the fighting skill's style trait as dealt: the engine's pick (the deal's first), no weapon until the fight call names one. */
export const styleTrait = (b: BattleSkillState): Trait => ({ kind: 'style', name: b.deal!.styles[0]!, skill: b.skill });
/** D-0584, D-0585: a merc's fighting style trait (the first style trait; its skin is the exact weapon or school), none without a combat skill. */
export const styleOf = (m: Pick<Merc, 'traits'>): Trait | undefined => m.traits.find(t => t.kind === 'style');
/** D-0585: of a merc's combat skills in roll order, the one that fights: the higher star, a tie the first rolled. */
export const fightingSkill = (skills: Merc['skills'], order: readonly BattleSkill[]): BattleSkill | undefined =>
  order.reduce<BattleSkill | undefined>((a, k) => (a === undefined || (skills[k]?.star ?? 0) > (skills[a]?.star ?? 0) ? k : a), undefined);
/** D-0585: the second combat skill's style, final at the roll: its background's hint, else one of its class's (race rules, D-0580), never one the fighting style's deal holds. */
function secondStyle(r: RngState, skill: BattleSkill, race: string, background: string, not: readonly string[]): Trait {
  const fits = FIGHT_STYLES[skill].filter(x => styleFits(x, race) && !not.includes(x));
  return { kind: 'style', name: (BACKGROUND_STYLES[background] ?? []).find(x => fits.includes(x)) ?? pick(r, fits), skill };
}
/**
 * D-0584, D-0585: a merc's combat from its combat skills (roll order): the fighting skill's state (kept from `prev` where it is
 * the same class) and one style trait per combat skill, the fighting one's first (kept from `prev` where its class is kept).
 */
export function rollCombat(r: RngState, skills: Merc['skills'], order: readonly BattleSkill[], background: string, race: string, prev?: Pick<Merc, 'battle' | 'traits'>): { battle: BattleSkillState[]; styles: Trait[] } {
  const fight = fightingSkill(skills, order), second = order.find(k => k !== fight);
  if (!fight) return { battle: [], styles: [] };
  const b = prev?.battle.find(x => x.skill === fight) ?? rollBattleSkill(r, fight, skills[fight]!.star, background, race);
  const old = (k: BattleSkill): Trait | undefined => prev?.traits.find(t => t.kind === 'style' && t.skill === k);
  const first = old(fight) ?? styleTrait(b), deal = b.deal?.styles ?? [first.name], kept = second && old(second);
  const two = !second ? undefined : kept && !deal.includes(kept.name) ? { kind: 'style' as const, name: kept.name, skill: second } : secondStyle(r, second, race, background, deal);
  return { battle: [b], styles: two ? [first, two] : [first] };
}
/**
 * D-0631: the class an improvised attack fights as: the combat class whose attribute (SKILL_ATTR, D-0325, D-0332) the skill it
 * uses pairs with: STR Melee, DEX Ranged, INT Magic, CHA Spirit; CON, which no class pairs with, Melee (Claude's call).
 */
export const improvisedClass = (skill: SkillName): BattleSkill => BATTLE_SKILLS.find(b => SKILL_ATTR[b] === SKILL_ATTR[skill]) ?? 'Melee';
/**
 * D-0631: a merc with no combat skill's attack, dealt the way a fighter's is (rollBattleSkill: three abilities of the class's pool,
 * mods by the star of the skill it uses, two elements for Magic) from its best skill's class, on a local rng (the game's seed and
 * the merc's id: never s.rng); no style (its art and look stay its work skill's). Absent on a fighter.
 */
export function improvisedAttack(seed: number, m: Pick<Merc, 'id' | 'skills' | 'battle'>): BattleSkillState | undefined {
  if (m.battle.length) return undefined;
  const sk = bestSkill(m), b = rollBattleSkill(seedRng(hash(`${seed}:${m.id}:improvised`)), improvisedClass(sk), m.skills[sk]?.star ?? 1);
  return { ...b, deal: { ...b.deal!, styles: [] } };
}
/** D-0631: the attack a merc fights with: its combat skill's, else its improvised one. */
export const attackOf = (m: Pick<Merc, 'battle' | 'improvised'>): BattleSkillState | undefined => m.battle[0] ?? m.improvised;
/** A merc's fighting style in words, "Polearm (halberd)" ('' without one). */
export const styleText = (m: Pick<Merc, 'traits'>): string => { const t = styleOf(m); return t ? `${t.name}${t.skin ? ` (${t.skin})` : ''}` : ''; };

/**
 * D-0556 item 1 (D-0331's rule): the skill a merc with no combat skill fights with: its highest-star non-combat skill, ties to
 * the higher trained level, then ALL_SKILLS order (the sort is stable). Every merc holds the three common skills.
 */
export function bestSkill(m: Pick<Merc, 'skills'>): WorkSkill {
  const held = ALL_SKILLS.filter((k): k is WorkSkill => isWorkSkill(k) && !!m.skills[k]);
  return held.sort((a, b) => m.skills[b]!.star - m.skills[a]!.star || m.skills[b]!.level - m.skills[a]!.level)[0] ?? 'Athletics';
}

/**
 * D-0298 Traits: race, gender, background, 0–2 body (one per axis), a mark at 40%, 1–3 personality (never both ends), a mood.
 * D-0466: `body` holds the body leans that applied: each on its axis, the count at least theirs, the rest rolled.
 */
function rollTraits(r: RngState, race: Race, gender: string, background: string, body: readonly string[] = [], fav?: readonly string[]): Trait[] {
  const p = P.roster, traits: Trait[] = [{ kind: 'race', name: race }, { kind: 'gender', name: gender }, { kind: 'background', name: background }];
  for (const name of body) traits.push({ kind: 'body', name });
  const free = BODY_AXES.filter(a => !a.some(x => body.includes(x)));
  // D-1137: a faction reward's unit leans its favoured traits (fav): the axes, pairs and marks holding one, and that end of each
  for (const axis of leanSome(r, free, Math.max(0, weighted(r, [0, 1, 2], n => p.bodyCount[n]!) - body.length), fav)) {
    let name = leanTo(r, axis, fav);
    if (axis[0] === 'Handsome') { // Looks: four steps, Beautiful by gender (D-0298)
      const very = chance(r, p.veryLooksChance);
      name = name === 'Ugly' ? (very ? 'Very Ugly' : 'Ugly') : `${very ? 'Very ' : ''}${gender === 'woman' ? 'Beautiful' : 'Handsome'}`;
    }
    traits.push({ kind: 'body', name });
  }
  if (chance(r, p.markChance)) traits.push({ kind: 'mark', name: leanTo(r, MARKS, fav) });
  for (const pair of leanSome(r, PERSONALITY_PAIRS, weighted(r, [1, 2, 3], n => p.personalityCount[n - 1]!), fav)) traits.push({ kind: 'personality', name: leanTo(r, pair, fav) });
  if (chance(r, p.moodChance)) traits.push({ kind: 'mood', name: pick(r, MOODS) });
  return traits;
}

/** A random want of any group (the engine's own want on every slot, D-0299). */
/** One random quality want, never one already held (`held`): a group that still has a value left, then one of its values left; null when none is left. */
function randomWant(r: RngState, held: readonly Want[] = []): Want | null {
  // D-0427: no subtypes, and Type is the slot's gate (its ask), not a want; Attribute is a quality group. D-1096 point 7: a slot may
  // ask the Value quality (one group among the others, Claude's)
  const values = { Attribute: ATTRS, Skill: RELIC_SKILLS, Element: ELEMENTS, Style: STYLES, Value: ['Value'] } as Record<'Attribute' | 'Skill' | 'Element' | 'Style' | 'Value', readonly string[]>;
  const left = (g: keyof typeof values): string[] => values[g].filter(v => !held.some(w => w.group === g && w.value === v));
  const groups = (['Attribute', 'Skill', 'Element', 'Style', 'Value'] as const).filter(g => left(g).length);
  if (!groups.length) return null;
  const group = pick(r, groups);
  return { group, value: pick(r, left(group)) };
}

/**
 * D-0427 (forge.md rule 10), D-0431, D-0589: deal the one Type a relic slot asks for, from `r` (s.rng when the slot is made: a
 * building when built, a unit's room or cell slot when the unit is made): one Type of the kind's list (a list of one entry).
 */
export function dealAsk(r: RngState, kind: keyof typeof P.slots.askTypes): RelicType[] {
  return [pick(r, P.slots.askTypes[kind] as readonly RelicType[])];
}

/**
 * D-1022 (was the equipped relic's, D-0431), D-0457: what a room's (cell's) relic adds to its unit, in whole tenths: each Skill quality
 * raises that skill's working level P.slots.skillPerStarTenths a star (Combat: every non-magic battle skill; Magic: the five Magic
 * skills), each Attribute quality that attribute P.slots.attrPerStarTenths a star; no cap (D-1022).
 * Element and Style qualities add nothing here. A half star (1½★) rounds to the nearest tenth.
 */
/** The star table's share at a star (P.base.relicModByStar, linear between whole stars; under 1★ a part of it). */
const relicShare = (star: number): number => {
  const t = P.base.relicModByStar, x = Math.max(0, star), i = Math.min(t.length - 2, Math.max(0, Math.floor(x) - 1));
  return x <= 1 ? t[0]! * x : t[i]! + (t[i + 1]! - t[i]!) * (x - (i + 1));
};
/** D-1046, D-1048: a room relic's working levels for one WORK Skill quality of `star` on a merc at `level`: its building relic's Effectiveness at
 *  that star x the merc's base WP, in tenths. D-1059: a working level is P.base.wpPerLevel WP; D-1061: the working levels are then multiplied by
 *  the building's Effectiveness, so ÷ (1 + the row's target Effectiveness at the merc's level) makes its WP the building relic's at the same star. */
export const roomSkillTenths = (star: number, level: number): number => {
  const pct = relicShare(star), e = P.contracts.effTarget, L = Math.max(1, level), j = e.findIndex(([l]) => l >= L);
  const E = j < 0 ? e.at(-1)![1] : j === 0 ? e[0]![1] : e[j - 1]![1] + ((e[j]![1] - e[j - 1]![1]) * (L - e[j - 1]![0])) / (e[j]![0] - e[j - 1]![0]);
  return Math.round((10 * pct * (1 + P.base.wpPerLevel * (L - 1))) / (P.base.wpPerLevel * (1 + E)));
};
/** D-1062: a room relic's working levels for a Combat or Magic quality: no building Effectiveness multiplies a fight, so the star's share is
 *  read on the fight's own scale, the level table the combat-odds targets are tuned on (P.fight.table: a battle skill's working level
 *  multiplies its base damage by mercDps(L + 1) / mercDps(L), 1.2): +share of the merc's damage = ln(1 + share) / ln(that ratio) levels. */
export const roomCombatTenths = (star: number, level: number): number => {
  const t = P.fight.table, i = Math.min(t.length - 2, Math.max(0, Math.floor(level) - 1)), g = t[i + 1]!.mercDps / t[i]!.mercDps;
  return Math.round((10 * Math.log(1 + relicShare(star))) / Math.log(g));
};
export function roomEffect(relic: Relic, level = 1): WornEffect {
  // relics.md section 4: each quality at its effective stars (held to the Craftsmanship), the whole x Value's small bonus (D-1096 point 14)
  const out: WornEffect = { relic: relic.id, skills: {}, attrs: {} }, k = P.slots, vb = valueBonus(relic);
  for (const q of relic.qualities) {
    const star = effStar(q, relic.craftsmanship);
    if (q.group === 'Attribute' && (ATTRS as readonly string[]).includes(q.value)) {
      const a = q.value as Attr;
      out.attrs[a] = (out.attrs[a] ?? 0) + Math.round(star * k.attrPerStarTenths * vb);
    }
    if (q.group !== 'Skill') continue;
    const skills: readonly SkillName[] = q.value === 'Combat' ? BATTLE_SKILLS.filter(b => !isMagic(b)) : q.value === 'Magic' ? BATTLE_SKILLS.filter(isMagic)
      : isWorkSkill(q.value) ? [q.value] : [];
    // E-0387 section 1: a Combat or Magic quality is the room relic's Effectiveness on its classes' fight damage (its star's share, × Value's
    // bonus), no longer working levels (the level table's 1.2 a level is gone from the fight); a work skill's stays levels (D-1062: ÷ (1 + E))
    if (!isWorkSkill(q.value)) { const share = relicShare(star) * vb; for (const sk of skills) (out.fight ??= {})[sk as BattleSkill] = (out.fight?.[sk as BattleSkill] ?? 0) + share; continue; }
    const tenths = Math.round(roomSkillTenths(star, level) * vb);
    for (const sk of skills) out.skills[sk] = (out.skills[sk] ?? 0) + tenths;
  }
  return out;
}
const isMagic = (b: string): boolean => b === 'Magic' || b === 'Spirit'; // D-0561 item 12: the Magic umbrella covers Magic and Spirit
/** D-1022: a room's (cell's) relic's skill and attribute effect as a short line ("+0.8 Doctor, +1.0 STR"; "no Skill or Attribute quality"); with `m`, a skill it does not hold is marked. */
export function roomEffectText(relic: Relic, m?: Merc): string {
  const e = roomEffect(relic, m?.level ?? 1), q = relic.qualities.filter(x => x.group === 'Skill' && (x.value === 'Combat' || x.value === 'Magic')), vb = valueBonus(relic);
  const umbrella = new Set(q.map(x => x.value));
  const skills = Object.entries(e.skills).filter(([sk]) => !(umbrella.has('Combat') && isBattleSkill(sk) && !isMagic(sk)) && !(umbrella.has('Magic') && isMagic(sk)));
  const parts = [
    ...skills.map(([sk, v]) => `+${tenths(v!)} ${sk}${m && !m.skills[sk as SkillName] ? ' (not held)' : ''}`),
    ...q.map(x => `+${Math.round(relicShare(effStar(x, relic.craftsmanship)) * vb * 1000) / 10}% ${x.value === 'Combat' ? 'Melee and Ranged' : 'Magic and Spirit'} damage`),
    ...Object.entries(e.attrs).map(([a, v]) => `+${tenths(v!)} ${a}`),
  ];
  return parts.join(', ') || 'no Skill or Attribute quality';
}

/**
 * D-0298, D-0457: one attribute in whole tenths. The whole value comes from D-0298's bell curve (P.roster.attrOdds, in tenths) and
 * is spread evenly over its tenths (P.roster.attrSpread: a draw of 10 is 95 to 104), clamped to P.roster.attrRange (50 to 150).
 * One s.rng draw does both: where it falls in the curve picks the whole value, and where it falls inside that value's band picks
 * the tenth, so the stream (and every whole value a seed rolls) is the same as before the tenths.
 */
export function rollAttr(r: RngState): number {
  const p = P.roster, odds = p.attrOdds, total = odds.reduce((a, x) => a + x[1], 0), [lo, hi] = p.attrSpread, n = hi - lo + 1;
  let roll = float(r) * total;
  for (const [v, w] of odds) {
    if (roll < w) return clamp(v + lo + Math.min(n - 1, Math.floor((roll / w) * n)), p.attrRange[0], p.attrRange[1]);
    roll -= w;
  }
  return clamp(odds[odds.length - 1]![0] + hi, p.attrRange[0], p.attrRange[1]);
}

/** D-0299, D-0303: a room's (cell's) wants follow its unit: one Style (its race's about half the time), one quality, one random, all distinct. */
function rollWants(r: RngState, race: Race): Want[] {
  const style = chance(r, P.roster.wantRaceStyle) ? pick(r, RACE_STYLES[race]) : pick(r, STYLES);
  const quality: Want = chance(r, P.roster.wantSkillShare) ? { group: 'Skill', value: pick(r, RELIC_SKILLS) } : { group: 'Element', value: pick(r, ELEMENTS) };
  const wants: Want[] = [{ group: 'Style', value: style }, quality], third = randomWant(r, wants); // distinct: slotScore counts each want once
  return third ? [...wants, third] : wants;
}

/**
 * Build a merc (or thrall: the same generator, D-0299) at Lv 1 with every trained skill at 1 (mercs.md Open details).
 * D-0466 item 1: the ticket's leans roll first, each at its strength's chance. mercs.md "Rolling a merc's skills": 1 battle count
 * 0 / 1 / 2 (P.roster.battleCount; at least the battle-skill leans that applied); 2 starred count (D-0585: a slot each combat skill); the skill leans that
 * applied take their slots first (a slot is added where they outnumber them), each star on the one curve with the stars below the
 * lean removed (a floor, D-0466 item 3); 3 every other slot's star on the one fixed curve (D-0464 item 1); 4 one wild non-battle
 * skill; 5 the deal (2 × the rest, background ×1.5, minimum stars held back); 6 the engine picks the rest from the deal and hands
 * out the stars. A race, gender or body lean that applied sets that trait.
 */
export function newMerc(s: GameState, opts: NewMercOpts = {}): Merc {
  // D-0428: a captive is made as a thrall-to-be (its `c` id, its cell's slot Type), so the upgrade keeps it whole
  const held = !!(opts.thrall || opts.captive);
  const r = opts.rng ?? s.rng, p = P.roster, id = opts.id ?? newId(s, held ? 'c' : 'm');
  const leans = rollLeans(r, opts.leans ?? []), hit = leans.filter(l => l.hit);                             // D-0466: the leans first
  const trait = (k: string): string | undefined => hit.find(l => l.group === 'Trait' && l.kind === k)?.name;
  const attrs = Object.fromEntries(ATTRS.map(a => [a, rollAttr(r)])) as Record<Attr, number>;
  const race = (trait('race') as Race | undefined) ?? pickRace(r), gender = trait('gender') ?? pick(r, GENDERS), background = leanTo(r, Object.keys(BACKGROUNDS), opts.favour?.backgrounds); // D-1137
  const skew = BACKGROUNDS[background] ?? [];
  const lw = hit.filter(l => l.group === 'Skill' && isWorkSkill(l.name)).map(l => l.name as WorkSkill);
  const lb = hit.filter(l => l.group === 'Skill' && isBattleSkill(l.name)).map(l => l.name as BattleSkill).slice(0, 2); // D-0585: 0, 1 or 2 combat skills
  const leanFloor = (k: SkillName): number => Math.max(hit.find(l => l.group === 'Skill' && l.name === k)?.star ?? 1.5, minStar(k));

  const nBattle = Math.max(lb.length, opts.battle ?? weighted(r, [0, 1, 2] as const, n => p.battleCount[n]!)); // 1 (D-0585: 0, 1 or 2)
  const count = weighted(r, p.starredCount, x => x[1])[0];                                                   // 2
  const slots = Math.max(1, count - nBattle, lw.length), freeN = slots - lw.length;                         // non-battle slots, the leans' first (D-0585: a slot each combat skill)
  const restN = Math.max(0, freeN - 1);                                                                      // wild + combat slot
  const leanStars = [...lw, ...lb].map(k => rollCurve(r, leanFloor(k)));                                     // D-0466 item 3: a floor
  const workStars = Array.from({ length: freeN }, () => rollCurve(r));                                       // 3
  const battleStars = Array.from({ length: nBattle - lb.length }, () => rollCurve(r));
  const taken: SkillName[] = [...lw, ...lb];
  const wild = freeN ? pick(r, WORK_SKILLS.filter(k => !taken.includes(k))) : null;                         // 4
  const workDeal = dealSkills(r, WORK_SKILLS.filter(k => k !== wild && !taken.includes(k)), p.dealFactor * restN, workStars, skew, wild ? [wild] : []); // 5
  const battleDeal = dealClasses(r, p.dealFactor * (nBattle - lb.length), skew, taken);
  const work = [...(wild ? [wild] : []), ...pickSome(r, workDeal, restN)];                                   // 6
  const picked = pickSome(r, battleDeal, nBattle - lb.length) as BattleSkill[], battle = [...lb, ...picked];

  const skills: Merc['skills'] = {};
  for (const c of COMMON_SKILLS) skills[c] = { star: 1, level: 1, xp: 0 };                                    // D-0298: every merc, 1★
  [...lw, ...lb].forEach((k, i) => { skills[k] = { star: leanStars[i]!, level: 1, xp: 0 }; });
  handStars(r, work, workStars.slice(0, work.length)).forEach((st, i) => { skills[work[i]!] = { star: st, level: 1, xp: 0 }; });
  const pStars = handStars(r, picked, battleStars);
  picked.forEach((b, i) => { skills[b] = { star: pStars[i]!, level: 1, xp: 0 }; });
  const body = hit.filter(l => l.group === 'Trait' && l.kind === 'body').map(l => l.name);
  // the draws keep their order: abilities, then traits, then the room's wants
  const combat = rollCombat(r, skills, battle, background, race), battleStates = combat.battle, traits = rollTraits(r, race, gender, background, body, opts.favour?.traits), wants = rollWants(r, race);
  // D-0427: its room's (a thrall's cell's) slot Type, dealt last so the earlier draws keep their order (D-1022: no equipped slot)
  const roomAsk = dealAsk(r, held ? 'cell' : 'room');

  const m: Merc = {
    id, name: fallbackName(s, id, race, gender), thrall: !!opts.thrall, ...(opts.captive ? { captive: true } : {}), level: 1, hp: 0, attrs, skills, // D-1087 point 4, D-1096 point 48: every unit starts at Lv 1, every skill at Lv 1
    battle: battleStates, traits: [...traits, ...combat.styles], injuries: [],
    morale: 0, needs: {}, moraleLevel: 1, wants, roomAsk, persona: '', backstory: backstoryLine(s, id, background, race, held),
    joined: s.week, ticket: opts.ticket ?? null, dropLevel: opts.dropLevel ?? 1,
    orientation: rollOrientation(s.seed, id), // D-1123 (point 436): hashed at the real-life rates, so no s.rng draw moves
    // the result never claims a skill the unit lacks (a third battle lean on an old ticket finds no slot: no)
    ...(leans.length ? { leans: leans.map(l => (l.group !== 'Skill' ? l : skills[l.name as SkillName] ? { ...l, got: skills[l.name as SkillName]!.star } : { ...l, hit: false })) } : {}),
    // ui-ai.md: the deals stay on the merc, so the reveal call picks from them (engine/text/ai.ts); the room's Style deal is hashed.
    // D-0466: a lean's skill is outside the deal (a given fact), so the AI's picks never move it
    deal: {
      wild, work: workDeal, workN: work.length - (wild ? 1 : 0), battle: battleDeal as BattleSkill[], battleN: picked.length, workStars, battleStars,
      styles: [wants[0]!.value, ...styleDeal(`${s.seed}:${id}`, race, wants[0]!.value)], picked: { work: work.slice(wild ? 1 : 0), battle: [...picked] },
    },
  };
  if (opts.captive) m.obedience = { star: unitStar(m), level: 1, xp: 0 }; // D-1096 points 21, 48: a captive's Obedience starts at Lv 1 (Claude's: at the unit's star)
  const imp = improvisedAttack(s.seed, m); // D-0631: no combat skill: an improvised attack (hashed, no s.rng draw)
  if (imp) m.improvised = imp;
  // D-0619: the Persona with the AI off (and when the reply's is rejected): the first dealt archetype, hashed (no s.rng draw)
  const arch = unitArchetypes(s.seed, m)[0];
  if (arch) { m.persona = fallbackPersona([arch]); m.archetypes = [arch.name]; }
  m.hp = maxHp(m);
  if (held) { const k = artKey(m); if (k) m.art = k; } // D-0911: a held unit's image is fixed now and kept, also if it converts to a merc
  return m;
}

/**
 * D-0298, D-0309, D-0331, D-0464 item 6: the 3 starter mercs, rolled like recruits. The first is the founder (the player's
 * character): rolled with a Guaranteed 4★ battle skill lean (P.start.founderLean, a random battle skill), first in the roster,
 * and the only one sure to fight (two real battle skills); the others are plain recruits (no leans) and roll their battle count
 * like any recruit (D-0331 replaces D-0298's "2 of the 3 starters can fight").
 */
export function starters(s: GameState): Merc[] {
  const out: Merc[] = [];
  for (let i = 0; i < P.start.starters; i++) {
    const founder = i === 0, f = P.start.founderLean;
    const leans: Lean[] = founder ? [{ group: 'Skill', name: pick(s.rng, BATTLE_SKILLS.filter(k => P.start.founderClasses.includes(k) && minStar(k) <= f.star)), star: f.star, strength: f.strength }] : [];
    const m = newMerc(s, { leans, battle: founder ? 1 : undefined });
    m.joined = 1;
    out.push(m);
  }
  // loop.md Open details "Starting skills" (Claude's reading of D-0309): the opening's Jobs (the Mess Hall's Server, the Inn's
  // Recruiter) take specific skills; one no starter holds goes at its lowest star to a different starter each, the
  // non-fighter first, then the fighters from the last (the first fighter quests most, and a quester's Job idles)
  const order = [...out.filter(x => !x.battle.length), ...out.filter(x => x.battle.length).reverse()];
  (P.start.starterSkills as SkillName[]).forEach((k, i) => {
    if (out.slice(1).some(m => m.skills[k])) return; // BT-001: held by a starter who stays home (the founder quests most and its Job idles), else one is handed it
    order[i % order.length]!.skills[k] = { star: minStar(k), level: 1, xp: 0 };
  });
  return out;
}

// ------------------------------------------------------------ relics (mercs.md "Relics"; forging: forge.ts, D-0427)

/**
 * relics.md section 4 (D-1096 points 7, 25, 32): a wanted quality's effective stars on a relic: the best matching quality's stars held
 * to the Craftsmanship; the Value want reads the Value star (Value is apart from Craftsmanship, D-1096 point 34: not held, Claude's); a
 * want the relic lacks counts 0 (Claude's).
 */
export function wantStars(relic: Pick<Relic, 'qualities' | 'craftsmanship' | 'value'>, w: Want): number {
  if (w.group === 'Value') return valueStar(relic.value);
  return Math.max(0, ...relic.qualities.filter(q => q.group === w.group && q.value === w.value).map(q => effStar(q, relic.craftsmanship)));
}
/** relics.md section 4 (D-1096 point 32): a slot's score = the average effective stars of every quality the slot wants, plus its traits' slot points (Type is the slot's gate). Craftsmanship does not add itself. */
export function slotScore(relic: Relic, wants: Want[]): number {
  const avg = wants.length ? wants.reduce((a, w) => a + wantStars(relic, w), 0) / wants.length : 0;
  return avg + traitSlotOf(relic);
}
/** A relic against a slot's wants (D-0299): which wants it holds (slotScore's match), how many, of how many, and its slot score (the fit). */
export function slotFit(relic: Relic, wants: Want[]): { held: boolean[]; hits: number; of: number; score: number } {
  const held = wants.map(w => w.group === 'Value' || relic.qualities.some(q => q.group === w.group && q.value === w.value));
  return { held, hits: held.filter(Boolean).length, of: wants.length, score: slotScore(relic, wants) };
}
const traitSlotOf = (r: Relic): number => (r.traits ?? []).reduce((a, t) => a + (P.forge.traits[t]?.slot ?? 0), 0);

// ------------------------------------------------------------ tickets, values, sales (quests.md "Tickets", "The Market")

/**
 * Make an Unknown (D-0304, D-0466): a kind, its quality (the star the board, Inn, Market, drop or rung rolled: the lean budget),
 * a level, its leans dealt from s.rng, and its fallback flavor line (text's ticketLine, from the leans). A unit ticket's star is
 * computed from its leans (a label only); a Material's is the quality itself (inherent, its leans' budget). `leans`: given ones
 * on top of the dealt (a Prestige prize's promise); `deal` false: none dealt (a drop shrunk to fit its budget). The quest module calls it for drops, the Inn and the Market; whoever puts it
 * into s.roster.tickets counts tally 'unknown' (a node's or a ware's ticket is not gained until banked or bought).
 */
const isBattleLean = (l: Lean): boolean => l.group === 'Skill' && isBattleSkill(l.name);
export function newTicket(s: GameState, kind: TicketKind, quality: number, level: number, from: Ticket['from'], given: readonly Lean[] = [], deal: boolean | readonly Lean[] = true): Ticket {
  // `deal` an array: the leans already dealt (the Inn's Wanted notice reads them first, innTicket)
  const dealt = Array.isArray(deal) ? deal : !deal ? [] : kind === 'material' ? dealMaterialLeans(s.rng, quality, 5) : dealUnitLeans(s.rng, quality);
  // D-1068: the Kin notice's race and gender leans, given (they win a clash with a dealt one); none when nothing is ticked or out of its scope
  if (kind !== 'material') given = [...given, ...kinLeans(s, kind, from).filter(l => !given.some(g => g.kind === l.kind))];
  // a given lean (a premium's or prize's promise) wins a clash; a dealt combat-skill lean past the one a unit fights with
  // (newMerc applies at most one, D-0556) is dropped, so every lean on a ticket can apply (D-0466 item 2)
  let nb = given.filter(isBattleLean).length;
  const leans = [...given, ...dealt.filter(l => !given.some(g => g.name === l.name || (g.kind && g.kind === l.kind && l.kind !== 'body')) && (!isBattleLean(l) || nb++ < 1))];
  const star = kind === 'material' ? quality : unitTicketStar(leans), id = newId(s, 't');
  // the designer (2026-11-20: "all recruits always start at level 1"): a recruit Unknown is Lv 1 from every source (the Inn, a drop,
  // the Market, a prize, an event); the Training Ground's Level lesson raises a new merc. Captives and Materials keep the level asked
  const t: Ticket = { id, kind, star, level: kind === 'recruit' ? 1 : level, leans, from, week: s.week, text: ticketLine(s, { id, kind, star, leans }) };
  if (kind === 'material') t.value = outsideValue(level); // relics.md section 1 (Claude's): a Material ticket outside the loot; the loot sets its budget instead
  return t;
}

/**
 * D-0464 item 2 (Claude's reading): a unit's worth in R(1★)s, built from its skills' stars: 1 + P.tickets.skillWorth × Σ over its
 * starred skills of R(★)/R(1★) − 1 (replacing R(its star)). Its thrall, captive and buyer prices read it.
 */
export const unitWorth = (m: Pick<Merc, 'skills'>): number => 1 + P.tickets.skillWorth * Object.values(m.skills).reduce((a, k) => a + (k && k.star > 1 ? starWorth(k.star) : 0), 0);

/** D-1094 points 11, 32 (4) (captives.md section 1, section 7 "a thrall's sale"): a thrall's price is a captive's (its star's worth + the XP its skills hold). */
export const thrallPrice = (c: Merc): number => captivePrice(c);
/** D-1094 point 13: what the Captive Market pays for a captive or a thrall: P.captives.marketCut (1/2) of its price, so requests are the main profit. */
export const marketSale = (c: Merc): number => Math.round(captivePrice(c) * P.captives.marketCut);

export type SellKind = 'relic' | 'thrall' | 'captive' | 'material' | 'ticket';
export interface Sellable { kind: SellKind; id: string; name: string; price: number }

/**
 * Everything that sells now, at its price (D-0301, D-0304, D-0427, loop.md checklist 17; balance.md "Sell floor"): relics (at their
 * Material's floor, Heirloom x1.5), kept thralls (by level), captives in the pens and met captive Strangers (by best BASE skill, D-0428), identified Materials,
 * and captive and material Unknowns at their floor. Recruit Strangers, mercs and goods never sell. The quest's Market lists these (sell<n>).
 */
export function sellables(s: GameState): Sellable[] {
  const ro = s.roster, out: Sellable[] = [];
  // what a sale takes from the base is named (E-0039 playtest r3: a relic placed in the Garden read like a loose one)
  const where = (r: Relic): string => (!r.slot ? '' : ` (placed in ${slotName(s, r.slot)})`);
  for (const x of ro.relics) out.push({ kind: 'relic', id: x.id, name: `${x.name} ${starText(x.star)}${where(x)}`, price: marketPrice(x) }); // relics.md section 5: at the Market's half
  for (const c of ro.thralls) out.push({ kind: 'thrall', id: c.id, name: `${c.name} ${starText(unitStar(c))} (thrall)`, price: marketSale(c) }); // D-1094 point 13: at the Market's half
  const captives = captiveMarketOpen(s); // D-1068: captives sell once the Captive Market stands
  for (const c of (ro.pens ?? []).filter(x => captives && !isLocked(s, x.id))) out.push({ kind: 'captive', id: c.id, name: `${c.name} ${starText(unitStar(c))} (captive)`, price: marketSale(c) }); // D-0859: a locked captive does not sell; D-1094 point 13: half its price
  for (const c of ro.met.filter(m => captives && m.captive)) out.push({ kind: 'captive', id: c.id, name: `${c.name} ${starText(unitStar(c))} (met Stranger, a captive if kept)`, price: marketSale(c) });
  for (const g of ro.materials) out.push({ kind: 'material', id: g.id, name: `${g.name} ${starText(g.star)} (Material)`, price: marketPrice(g) });
  // D-1094 point 13 (Claude's): a captive Unknown sells as the captive it holds would, at the Market's half
  for (const t of ro.tickets) if (t.kind === 'material' || (t.kind === 'captive' && captives)) out.push({ kind: 'ticket', id: t.id, name: ticketShown(t), price: Math.round(ticketValue(t) * P.captives.marketCut) }); // relics.md section 5: a Material Unknown at the Market's half too
  return out;
}

/** Sell one thing for gold, any time, even in debt (D-0291, D-0301). A placed relic leaves its slot with it. False if it can't sell. */
export function sellThing(s: GameState, kind: SellKind, id: string, ev: GameEvent[]): boolean {
  const it = sellables(s).find(x => x.kind === kind && x.id === id);
  if (!it) return false;
  const ro = s.roster;
  if (kind === 'relic') ro.relics = ro.relics.filter(x => x.id !== id);
  if (kind === 'material') { ro.materials = ro.materials.filter(x => x.id !== id); if (ro.draft?.material === id) ro.draft = null; }
  if (kind === 'ticket') ro.tickets = ro.tickets.filter(x => x.id !== id);
  const gone = kind === 'thrall' ? ro.thralls.find(c => c.id === id) : kind === 'captive' ? ro.pens.find(c => c.id === id) : undefined; // D-1121: a met captive never joined: no card
  if (gone) ro.fallen.push(goneCard(s, gone, 'sold'));
  if (kind === 'thrall') {
    if (ro.thralls.some(c => c.id === id)) evictUnit(s, id);
    ro.thralls = ro.thralls.filter(c => c.id !== id);
  }
  if (kind === 'captive') { ro.pens = ro.pens.filter(c => c.id !== id); ro.met = ro.met.filter(c => c.id !== id); dropLessons(s, id); } // D-0428: nothing to evict (no Job, room or relic)
  s.gold += it.price;
  tally(s, 'sell');
  ev.push({ t: 'sell', kind, id, gold: it.price, text: `Sold ${it.name} for ${it.price} gold (gold ${s.gold}).` });
  return true;
}

/** A ticket quality from v4's rows (P.quest.innRows, balance.md "Tickets") at `steps` output steps above 1, clamped to the table; never 5★ (D-0466: the lean budget). */
function rowStar(s: GameState, steps: number, rows: number[][] = P.quest.innRows): number {
  const row = starRow(steps, rows);
  return weighted(s.rng, row.map((_, i) => 1 + 0.5 * i), x => row[(x - 1) * 2]!);
}
/**
 * D-0667 (the designer: "the inn chance should smooth when its between two tiers"): the odds row at `steps` (% for 1 / 1½ / 2 ...★),
 * clamped to the table; between two rows the odds are blended by the fraction, so every bit of work counts, not only a whole point.
 */
export function starRow(steps: number, rows: number[][] = P.quest.innRows): number[] {
  const last = rows.length - 1, x = Math.max(0, Math.min(last, steps)), i = Math.floor(x), f = x - i;
  const a = rows[i]!, b = rows[Math.min(last, i + 1)]!;
  const row = Array.from({ length: Math.max(a.length, b.length) }, (_, k) => (a[k] ?? 0) * (1 - f) + (b[k] ?? 0) * f);
  // D-0668 (the designer: "after 10 i think just add a rule for incrementing it"): past the Inn's last row every further point of work
  // repeats the table's last step (row 10 less row 9), never under zero, the row scaled back to 100. The Market's old table stops at its top.
  if (steps <= last || rows !== P.quest.innRows || last < 1) return row;
  const prev = rows[last - 1]!, grown = row.map((v, k) => Math.max(0, v + (steps - last) * (v - (prev[k] ?? 0)))), sum = grown.reduce((t, v) => t + v, 0);
  return sum > 0 ? grown.map(v => (v * 100) / sum) : row;
}

// ------------------------------------------------------------ the Inn's and the Captive Market's ticket (D-1095, D-1099 point 5)

/**
 * D-1095, D-1099 point 5 (the designer: "for inn and captive market, reuse loot rule. effectivenss counts as increased rarity"): the
 * star of a ticket a building gives: a rarity tier drawn from the loot odds (P.loot.base) at the building's Effectiveness as the
 * increased rarity, read on the loot table's row of that kind (recruit: 1★ Common+ .. 5★ Legendary+; captive: 1★ Uncommon .. 5★
 * Mythic). Claude's readings: no difficulty cap (Mythic++); a tier below the row's lowest cell gives its lowest star (1★), above its
 * top its top star. The odds as [star, chance] (the screens' key number reads their mean).
 */
export function buildingTicketOdds(kind: 'recruit' | 'captive', ir: number, given?: number[]): [number, number][] {
  const row = lootTable().find(r => r.row === kind), cells = row ? Object.keys(row.cells).map(Number).sort((a, b) => a - b) : [];
  const odds = given ?? tierOdds(RARITY.length - 1, Math.max(0, ir)), out = new Map<number, number>(); // D-1101 point 3: `given` odds (an event's)
  const starAt = (tier: number): number => {
    if (!cells.length) return 1;
    const c = tier < cells[0]! ? cells[0]! : tier > cells.at(-1)! ? cells.at(-1)! : cells.filter(x => x <= tier).at(-1)!;
    const o = row!.cells[c]![0];
    return o && 'star' in o ? o.star : 1;
  };
  odds.forEach((p, tier) => { if (p > 0) { const st = starAt(tier); out.set(st, (out.get(st) ?? 0) + p); } });
  return [...out.entries()].sort((a, b) => a[0] - b[0]);
}
/** The mean star of those odds (the Research screen's key number for the Inn and the Captive Market). */
export const meanTicketStar = (kind: 'recruit' | 'captive', ir: number): number => buildingTicketOdds(kind, ir).reduce((a, [st, p]) => a + st * p, 0);
/** D-1101 point 3: a ticket star drawn (one s.rng draw) at given rarity odds (an event's: its tier's top board difficulty). */
export const drawStarAtOdds = (s: GameState, kind: 'recruit' | 'captive', odds: number[]): number => weighted(s.rng, buildingTicketOdds(kind, 0, odds), x => x[1])[0];
/** A building's ticket star drawn (one s.rng draw) at its Effectiveness. */
export const drawTicketStar = (s: GameState, kind: 'recruit' | 'captive', ir: number): number => weighted(s.rng, buildingTicketOdds(kind, ir), x => x[1])[0];
/** D-1099 points 13 to 15: a building's ticket's increased rarity (0.5 = +50%) = P.roster.ticketIrPerWp x its staff's work before
 *  Effectiveness (the workers' W summed, the building's base WP) x its whole Effectiveness (D-1101 point 6: E, 1 at 100%; was its bonus E - 1,
 *  so an unimproved Inn gave +0%; the Prestige-short dimming in). */
export const ticketIr = (s: GameState, building: string): number => {
  if (!s.base.buildings[building]) return 0;
  const w = s.base.wp[building] ?? buildingWp(s, building);
  return P.roster.ticketIrPerWp * Math.max(0, w.wp); // the staff's base WP x the whole E, the Prestige-short dimming in (w.eff = E x its efficiency)
};

/** D-0669, D-0690: the Inn's tier-1 upgrade, the Wanted notice (the card's special; its node id in the Inn's tree); D-1068: the Captive Market's too. */
export const INN_SEEK_NODE = 'special:Wanted notice';
const runs = (s: GameState, building: string, id: string): boolean => { const b = s.base.buildings[building]; return !!b && (activeNodes(s, b)[id] ?? 0) > 0; };
/** A building's Wanted notice is bought and running (Prestige not dark): the Inn's, D-1068 the Captive Market's. */
export const seekOpen = (s: GameState, building: string): boolean => runs(s, building, INN_SEEK_NODE);
export const innSeekOpen = (s: GameState): boolean => seekOpen(s, 'Inn');
/** The skill a building's Wanted notice names this week, null while off (its upgrade not bought or dark, or nothing named). */
export const seekOf = (s: GameState, building: string): SkillName | null => (seekOpen(s, building) ? (s.base.buildings[building]!.seek as SkillName | undefined) ?? null : null);
export const innSeek = (s: GameState): SkillName | null => seekOf(s, 'Inn');
/** D-0939: the Wanted notice's lean on every Unknown its building brings, free: the named skill at P.quest.innSeekStrength from its lowest star up. */
export function seekLeans(s: GameState, building: string): Lean[] {
  const k = seekOf(s, building);
  return k ? [{ group: 'Skill', name: k, star: minStar(k), strength: P.quest.innSeekStrength }] : [];
}
export const innLeans = (s: GameState): Lean[] => seekLeans(s, 'Inn');

// D-1068 (the designer: "unlockable at T2 for ZERO prestige (its cosmetics). Allows you to tick / untick gender / races / inn only or
// all ... the lean value is 80% (if multiple races are selected, they are equally probable to be the lean). A T3 upgrade ... 80 or 95.
// a T4 upgrade ... 80, 95, or 99"): the Kin notices of the Inn (recruits) and the Captive Market (captives)
/** The buildings with a Kin notice, the Unknown kind each leans and the source of its own Unknowns. */
export const KIN_BUILDINGS: Record<string, { kind: TicketKind; from: Ticket['from']; noun: string }> = {
  Inn: { kind: 'recruit', from: 'inn', noun: 'recruit' },
  [CAPTIVE_MARKET]: { kind: 'captive', from: 'captiveMarket', noun: 'captive' },
};
/** The strengths a Kin notice offers: Likely (80%) with the Kin notice, Very likely (95%) with the Sharp notice, Near sure (99%) with the Exact notice. */
export const KIN_STRENGTHS: readonly [string, Strength][] = [[KIN_NODE, 'likely'], [SHARP_NODE, 'veryLikely'], [EXACT_NODE, 'nearSure']];
export const kinOpen = (s: GameState, building: string): boolean => !!KIN_BUILDINGS[building] && runs(s, building, KIN_NODE);
export const kinStrengths = (s: GameState, building: string): Strength[] => (kinOpen(s, building) ? KIN_STRENGTHS.filter(([id]) => runs(s, building, id)).map(([, k]) => k) : []);
/** The Kin notice's strength now: the one picked while its upgrade runs, else Likely. */
export const kinStrength = (s: GameState, building: string): Strength => {
  const k = s.base.buildings[building]?.kin?.strength ?? 'likely';
  return kinStrengths(s, building).includes(k) ? k : 'likely';
};
/** A building's Kin notice ticks (empty while it is not bought or dark). */
export const kinOf = (s: GameState, building: string): { races: string[]; genders: string[]; all: boolean } => {
  const k = kinOpen(s, building) ? s.base.buildings[building]!.kin : undefined;
  return { races: k?.races ?? [], genders: k?.genders ?? [], all: !!k?.all };
};
/**
 * D-1068: the Kin leans a new Unknown of `kind` from `from` carries: the building whose kind it is, its notice bought, and the Unknown in
 * its scope (its own, or every one of the kind with `all`): a ticked race at the notice's strength (several ticked: one of them, each
 * equally likely), and a ticked gender the same. Nothing ticked: no lean (and no draw).
 */
export function kinLeans(s: GameState, kind: TicketKind, from: Ticket['from']): Lean[] {
  const b = Object.keys(KIN_BUILDINGS).find(x => KIN_BUILDINGS[x]!.kind === kind);
  if (!b || !kinOpen(s, b)) return [];
  const k = kinOf(s, b), strength = kinStrength(s, b), one = (xs: string[]): string => (xs.length === 1 ? xs[0]! : pick(s.rng, xs));
  if (!k.all && from !== KIN_BUILDINGS[b]!.from) return [];
  return [
    ...(k.races.length ? [{ group: 'Trait', kind: 'race', name: one(k.races), strength } as Lean] : []),
    ...(k.genders.length ? [{ group: 'Trait', kind: 'gender', name: one(k.genders), strength } as Lean] : []),
  ];
}
/** D-0939: a gender as the notices name it ("women", "men"). */
export const gendersWord = (g: string): string => (g === 'woman' ? 'women' : g === 'man' ? 'men' : g);
/** D-1068: a Kin notice's ticks in words ("Wolfkin or Elf, women"; '' for nothing). */
export const kinWords = (s: GameState, building: string): string => {
  const k = kinOf(s, building);
  return [k.races.map(r => raceLabel(r)).join(' or '), k.genders.map(gendersWord).join(' or ')].filter(Boolean).join(', ');
};
/** D-0939, D-1068: what a building looks for, in words ("Doctor, Wolfkin, women"; '' for nothing): the week's report line. */
export const lookFor = (s: GameState, building: string): string => [seekOf(s, building), kinWords(s, building)].filter(Boolean).join(', ');
export const innLookFor = (s: GameState): string => lookFor(s, 'Inn');
/** D-0939: a notice lean's odds in words ("75% of the time (Probably)"). */
export const timesText = (k: Strength): string => `${Math.round((P.tickets.strength[k] ?? 0) * 100)}% of the time (${STRENGTH_WORD[k]})`;
/** D-0939, D-1068: one line a bought notice, what it looks for and its lean's odds (both UIs' Inn and Captive Market lines and How it adds up). */
export function looksLines(s: GameState, building: string): string[] {
  const q = P.quest, k = seekOf(s, building), out: string[] = [], kb = KIN_BUILDINGS[building];
  const noun = kb?.noun ?? 'recruit';
  if (seekOpen(s, building)) out.push(k ? `Wanted notice: looking for ${k}. A ${noun} has it ${timesText(q.innSeekStrength)}, at no cost to the odds.` : `Wanted notice: not looking for a skill. Name one and a ${noun} has it ${timesText(q.innSeekStrength)}, at no cost to the odds.`);
  if (kb && kinOpen(s, building)) {
    const w = kinWords(s, building), kin = kinOf(s, building), scope = kin.all ? `every ${noun} Unknown` : `${building === 'Inn' ? 'the Inn\'s recruits' : `the ${building}'s captives`} only`;
    out.push(w ? `Kin notice: looking for ${w}, on ${scope}. Each ticked kind is a lean ${timesText(kinStrength(s, building))}; several ticked, each as likely. Free.` : `Kin notice: nothing ticked. Tick races and genders and each ${noun} leans to them ${timesText(kinStrength(s, building))}, free.`);
  }
  return out;
}
export const innLooks = (s: GameState): string[] => looksLines(s, 'Inn');
/**
 * The Inn's recruit ticket (D-1095; D-0939): its star from the loot odds at the Inn's Effectiveness (buildingTicketOdds), one Guaranteed
 * lean at that star making it that star (as a loot ticket, Claude's), the notices' leans on top (the Kin notice's are newTicket's, D-1068).
 * Made at the End week click on the prepared week (D-0721), so its leans are fixed there.
 */
export function innTicket(s: GameState): Ticket {
  const star = drawTicketStar(s, 'recruit', ticketIr(s, 'Inn'));
  return newTicket(s, 'recruit', star, 1, 'inn', [...(star >= 1.5 ? [promiseLean(s.rng, star)] : []), ...innLeans(s)], false);
}
/** D-1068: the Captive Market stands: it opens selling captives. */
export const captiveMarketOpen = (s: GameState): boolean => !!s.base.buildings[CAPTIVE_MARKET];
/**
 * D-1095 (the designer: "captive market should just be same with Inn: no gold cost, and just give you a ticket each week"): a staffed
 * Captive Market's captive ticket, as the Inn's recruit (its Effectiveness the increased rarity), its Wanted notice's lean; only once the
 * pens stand (a captive needs a pen). The buy step is gone. null when it gives none.
 */
export function captiveMarketTicket(s: GameState): Ticket | null {
  if (buildingOutput(s, CAPTIVE_MARKET) <= 0 || !pensOpen(s)) return null;
  const star = drawTicketStar(s, 'captive', ticketIr(s, CAPTIVE_MARKET));
  return newTicket(s, 'captive', star, 1, 'captiveMarket', [...(star >= 1.5 ? [promiseLean(s.rng, star)] : []), ...seekLeans(s, CAPTIVE_MARKET)], false);
}
/** A star row's mean quality star (rowStar's draw read as its expectation, no rng): the Research screen's Inn and Market key number. */
export function rowMeanStar(steps: number, rows: number[][] = P.quest.innRows): number {
  const row = starRow(steps, rows);
  const w = row.reduce((a, x) => a + x, 0);
  return w > 0 ? row.reduce((a, x, i) => a + (1 + 0.5 * i) * x, 0) / w : 1;
}

/** D-1122 (D-1103 point 356): the Market has no Trader: with the Market built (or a Travelling Merchant's stall) every ware sells. */
export const stallOpen = (s: GameState): boolean => !!s.base.buildings.Market;

/** D-1122 (D-1103 point 356: no Effectiveness; "its upgrades raise the tiers of the items it offers"): the table and steps a Market
 *  Unknown's star is read from, by the Market's tier: tier 1 the old stall row (P.quest.marketNoTrader), each tier step above it a row
 *  of the Inn's table (D-0770's Trader rows, now read at the tier: tier 2 the first). Was the Trader's work (D-0770). */
export function marketTable(s: GameState): { steps: number; rows: number[][] } {
  const mt = s.base.buildings.Market?.tier ?? 1;
  return mt >= 2 ? { steps: mt - 2, rows: P.quest.innRows } : { steps: 0, rows: [P.quest.marketNoTrader] };
}

/**
 * The week's stall (D-0300, D-0305, D-0320, D-0795; balance.md "Market"; D-1122, D-1103 point 356: no Trader, no toggles, no
 * Effectiveness, no premium Unknowns): P.start.marketWares goods bundles (goods of tier <= the Market's tier + 1, most of them goods the base
 * uses or builds with) and the standing goods (the tier-1 goods, the build materials and the built need buildings' goods up to its tier,
 * in the tier's bundle). By chance one of the week's wares is instead a plain Unknown of any kind at the roster's median level:
 * P.roster.marketTicket.none at tier 1, .trader by tier from tier 2 (D-0811's staffed odds, now the tier's). A good's price is its
 * tier's P.quest.goodsMarkup x value (D-1025), an Unknown's P.quest.marketMarkup x value, so a bought Unknown always costs more than
 * it sells for (D-0300). Every ware sells to whoever looks (`needsTrader` false, `premium` false, `small` null).
 */
export function restockMarket(s: GameState): Ware[] {
  const r = s.rng, q = P.quest, ro = P.roster, levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b);
  const level = levels.length ? levels[Math.floor(levels.length / 2)]! : 1;
  const mt = s.base.buildings.Market?.tier ?? 1;
  const goods = Object.values(GOODS).filter(g => g.tier <= mt + 1); // D-1122 (point 356): the Market's own tier steps raise the goods' tiers, one tier ahead of it (was the base's top tier + 1)
  // E-0039 round 2: the base's own goods fill most goods wares, so gold can buy the bulk it builds with (D-0308: the Market replaces day labor)
  const own = ownGoods(s), mine = goods.filter(g => own.has(g.name));
  const ware = (w: Pick<Ware, 'kind' | 'ticket' | 'good' | 'qty' | 'price'> & Partial<Ware>): Ware => ({ id: newId(s, 'w'), sold: false, needsTrader: false, premium: false, small: null, ...w });
  const ticketWare = (t: Ticket, markup = q.marketMarkup): Ware => ware({ kind: 'ticket', ticket: t, good: null, qty: 1, price: Math.round(markup * ticketValue(t)) });
  // D-0426: food costs P.calendar.winterFoodMult times as much in a halt week (winter), the week the stall is stocked; D-0800: on goodValue, the one value
  const goodsPrice = (g: string, qty: number): number => Math.round(qty * stallGold(g) * marketMult(s, g)); // D-1025: the tier's markup
  const out: Ware[] = [];
  // quests.md Open details "Market stock" (Claude's reading, E-0039 r4, ruling e): the stall always stocks the tier-1 goods,
  // wood first, and the build materials up to its own tier, each a bundle that deepens with its tier, so gold always has a use
  const qty = ro.marketStandingQty[Math.min(ro.marketStandingQty.length, mt) - 1]!;
  // E-0039 r5: from Market T2, also the goods of the built need buildings' items up to its tier, so gold buys Morale without a
  // production chain (playtest 4: gold piled from week 20 while tier-2 items waited on a Farm or a Workshop)
  const needGoods = Object.keys(s.base.buildings).filter(b => NEED_OF[b]).flatMap(b => needItems(NEED_OF[b]!)).filter(i => i.tier >= 2 && i.tier <= mt && mt >= ro.marketNeedFrom).flatMap(i => i.goods).filter(g => (GOODS[g]?.tier ?? 9) <= mt);
  // E-0371 (the Quest Rework artifact section 4: "The Market sells goods, so gold can still pack a quest"): the goods of the battle items the
  // Arsenal has unlocked stand on the stall too, so a company that does not make them can buy a quest's pack at the markup
  const ars = s.base.buildings[P.items.building], arsAct = ars ? activeNodes(s, ars) : {};
  const itemGoods = BATTLE_ITEMS.filter(d => (arsAct[`special:${d.unlock}`] ?? 0) > 0).flatMap(d => d.goods);
  const standing = [...new Set(['wood', ...Object.values(GOODS).filter(g => g.tier === 1).map(g => g.name), ...Object.entries(LEDGER.buildMaterials).filter(([, t]) => t <= mt).map(([g]) => g), ...needGoods])];
  for (const g of standing) out.push(ware({ kind: 'goods', ticket: null, good: g, qty, price: goodsPrice(g, qty) }));
  // E-0371: an unlocked item's good not already standing: a pack's small bundle (P.roster.marketItemQty)
  for (const g of [...new Set(itemGoods)].filter(x => !standing.includes(x))) { standing.push(g); out.push(ware({ kind: 'goods', ticket: null, good: g, qty: ro.marketItemQty, price: goodsPrice(g, ro.marketItemQty) })); }
  // D-0795: at most one plain Unknown a week, by chance; it takes the last of the week's wares' places
  const ticketAt = chance(r, marketTicketChance(mt)) ? P.start.marketWares - 1 : -1;
  // E-0353 (D-0802): the week's wares are distinct goods, none already on the stall (the standing goods included); a repeat only
  // when fewer goods are eligible than wares (a tier-3 stall had sold "Water x5" three times)
  const onStall = new Set<string>(standing), fresh = (xs: typeof goods): typeof goods => xs.filter(g => !onStall.has(g.name));
  for (let i = 0; i < P.start.marketWares; i++) {
    if (i === ticketAt) {
      const kind = drawKind(s); // D-0427: no relic kind; a Material only once the forge is open
      const t = marketTable(s);
      out.push(ticketWare(newTicket(s, kind, rowStar(s, t.steps, t.rows), level, 'market')));
    } else if (goods.length) {
      const pool = mine.length && chance(r, ro.marketOwnGoods) ? (fresh(mine).length ? fresh(mine) : fresh(goods)) : fresh(goods);
      const g = pick(r, pool.length ? pool : goods);
      onStall.add(g.name);
      out.push(ware({ kind: 'goods', ticket: null, good: g.name, qty: ro.marketGoodsQty, price: goodsPrice(g.name, ro.marketGoodsQty) }));
    }
  }
  return out;
}
/** D-0795, D-0811, D-1122: the chance the week's plain Unknown turns up, by the Market's tier (P.roster.marketTicket: `none` at tier 1, `trader` for tiers 2 / 3 / 4). */
export const marketTicketChance = (tier: number): number => { const o = P.roster.marketTicket; return tier < 2 ? o.none : o.trader[Math.min(o.trader.length - 1, tier - 2)]!; };
/** D-0795, D-0811: the stall's line on how often an Unknown turns up, for both UIs (the numbers are P.roster.marketTicket's; with a state, this Market tier's chance). */
export const marketTicketText = (s?: GameState): string => {
  const o = P.roster.marketTicket, pc = (x: number): string => `${Math.round(x * 100)}%`, tier = s?.base.buildings.Market?.tier;
  const byTier = [o.none, ...o.trader].map((x, k) => `${pc(x)} at tier ${k + 1}`).join(', ');
  return `An Unknown turns up on the stall some weeks: ${byTier}${tier != null ? ` (this Market, tier ${tier}: ${pc(marketTicketChance(tier))})` : ''}; each tier step also raises its star and the tier of the goods sold. Anyone can buy one that shows.`;
};

/**
 * D-0797, D-0802: the Forge is built: P.roster.forgeMaterial Material Unknowns join the Unknowns, each dealt
 * as a plain Market ware is (the stall's star row, the roster's median level, its own leans), with a news line, then the forge's
 * notice (D-0798). Once a game (roster.forgeGift): a Forge built again gives nothing. Its dice are their own stream (seeded by the seed), so the
 * main stream draws nothing for it in the plan phase (preload.md); a Material reveals no unit (its AI call stays at the identify).
 */
export function openForge(s: GameState, ev: GameEvent[]): void {
  const main = s.rng, levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b), level = levels.length ? levels[Math.floor(levels.length / 2)]! : 1;
  const got: Ticket[] = [];
  if (s.roster.forgeGift) return; // once a game: a Forge built again gives nothing
  s.roster.forgeGift = true;
  s.rng = seedRng(hash(`${s.seed}:forgeMaterial`));
  try {
    for (let i = 0; i < P.roster.forgeMaterial; i++) {
      const t = marketTable(s), tk = newTicket(s, 'material', rowStar(s, t.steps, t.rows), level, 'forge');
      s.roster.tickets.push(tk);
      tally(s, 'unknown');
      got.push(tk);
      ev.push({ t: 'info', text: `A Material arrived with the Forge: ${ticketFlavor(tk)} (${STAR_NUM(tk.star)}): identify it on Unknowns.` });
    }
  } finally { s.rng = main; }
  ev.push(forgeNotice(s, got));
}

/**
 * What a ware sells for now (D-0300; D-1122: every ware sells, no Trader), for both UIs and the buy: `why` names what stops the buy
 * (null: it can be bought). Loop.md checklist 16: gold >= 0 and >= the price.
 */
export function wareOffer(s: GameState, w: Ware): { qty: number; price: number; why: string | null } {
  // a ware marked needsTrader (no stall deals one now) waits on the Market being built
  const why = w.sold ? 'sold' : w.needsTrader && !stallOpen(s) ? 'needs the Market' : s.gold < 0 ? 'in debt' : s.gold < w.price ? 'not enough gold' : null;
  return { qty: w.qty, price: w.price, why };
}
/** Buy one ware (D-0300, D-0329). An Unknown joins the Unknowns; goods the stock. */
export const canBuyWare = (s: GameState, w: Ware): boolean => wareOffer(s, w).why === null;
export function buyWare(s: GameState, wareId: string, ev: GameEvent[]): boolean {
  const w = s.quest.market.find(x => x.id === wareId);
  if (!w) return false;
  const o = wareOffer(s, w);
  if (o.why) return false;
  s.gold -= o.price;
  w.sold = true;
  if (w.ticket) { s.roster.tickets.push(w.ticket); tally(s, 'unknown'); prepareUnit(s, w.ticket); } // D-0721: rolled on the buy
  if (w.good) s.stock[w.good] = (s.stock[w.good] ?? 0) + o.qty;
  tally(s, 'buy');
  ev.push({ t: 'market', text: `Bought ${w.ticket ? ticketShown(w.ticket) : `${o.qty} ${w.good}`} for ${o.price} gold (gold ${s.gold}).` });
  return true;
}

// ------------------------------------------------------------ the reveal (D-0304: instant, one picker)

/**
 * D-0721 part 3: a unit ticket's recruit. Its dice are the ticket's own (a stream seeded by the game's seed and the ticket's id) and
 * its id the ticket's number, so it is the same recruit whenever it is rolled: when the ticket becomes the player's (prepareUnit) or,
 * failing that, at the reveal. s.rng never draws for it.
 */
export function ticketUnit(s: GameState, t: Ticket): Merc {
  // the designer (2026-11-20): a recruit joins at Lv 1 (its skills at their starting level), whatever the ticket's level
  const f = t.faction ? FACTION[t.faction] : undefined; // D-1137: a faction reward's unit leans the faction's favoured traits and backgrounds
  return newMerc(s, { captive: t.kind === 'captive', leans: t.leans ?? [], ticket: t.text, dropLevel: t.kind === 'recruit' ? 1 : t.level, id: `${t.kind === 'captive' ? 'c' : 'm'}${idNum(t.id) || t.id}`, rng: seedRng(hash(`${s.seed}:${t.id}:unit`)), ...(f ? { favour: { traits: f.traits, backgrounds: f.backgrounds } } : {}) });
}

/**
 * D-0720, D-0721 part 3: a unit ticket that is now the player's or sure to be (it joins the Unknowns: the Inn, an event, a Prestige
 * prize, a Market buy; or the squad departs carrying it as a drop): its recruit is rolled now and kept hidden by the ticket's id, and
 * its AI calls (the recruit, then its abilities) are asked now, so the reveal shows a finished recruit. A Material: nothing (its
 * call stays at the reveal). Once only per ticket.
 */
export function prepareUnit(s: GameState, t: Ticket): void {
  if (t.kind === 'material' || s.roster.hidden?.[t.id]) return;
  const m = ticketUnit(s, t);
  (s.roster.hidden ??= {})[t.id] = m;
  recruitRequest(s, m, false);
}

/** D-0721 part 3: the hidden recruits whose ticket is gone (revealed, sold, a drop never reached) leave with the week. */
export function pruneHidden(s: GameState): void {
  const h = s.roster.hidden;
  if (!h) return;
  const held = new Set(s.roster.tickets.map(t => t.id));
  for (const id of Object.keys(h)) if (!held.has(id)) delete h[id];
  if (!Object.keys(h).length) delete s.roster.hidden;
}

/**
 * Meet or Identify one Unknown: a recruit or a captive ticket's Stranger waits in roster.met; a material is identified into a
 * Material (D-0427). D-0466: the leans roll first and the result lists each as given with its roll; a Stranger has no ladder (its
 * star is read from its skills), a Material's inherent star climbs the ladder (D-0304, item 8).
 */
function reveal(s: GameState, t: Ticket, ev: GameEvent[], no: number): void {
  const ro = s.roster;
  ro.tickets = ro.tickets.filter(x => x.id !== t.id);
  let result: string, star: number;
  if (t.kind === 'recruit' || t.kind === 'captive') {
    // D-0721 part 3: the recruit rolled when the ticket became the player's (its AI calls asked then); none: rolled now, the same dice
    const ready = ro.hidden?.[t.id], m = ready ?? ticketUnit(s, t); // D-0428: a captive, kept into a pen
    if (ready) delete ro.hidden![t.id];
    if ([...allUnits(s), ...(ro.pens ?? []), ...ro.met].some(u => u.name === m.name)) m.name = fallbackName(s, m.id, m.traits.find(t => t.kind === 'race')?.name, m.traits.find(t => t.kind === 'gender')?.name); // rolled before a namesake joined
    m.origin = { from: t.from, week: t.week }; // D-1121: where it came from (the chronicle's joined and captured entries)
    m.metWeek = s.report?.week === s.week ? s.week + 1 : s.week; // D-0605: met after this week resolved (the Reward, the report): its wait starts next week
    ro.met.push(m);
    if (!ready) recruitRequest(s, m, false); // ui-ai.md: one reveal call per ticket (asked at the reveal: its facts frozen from now, D-0721)
    star = unitStar(m);
    result = `${m.name} ${starText(star)}: ${unitSummary(m)} · leans ${leanResultsText(m.leans)}`;
  } else {
    const g = newMaterial(s, t.star, t.value ?? outsideValue(t.level), t.text, t.leans ?? []);
    ro.materials.push(g);
    materialRequest(s, g);
    tally(s, 'identify');
    star = g.star;
    result = `${g.name} ${starText(star)} (${materialSummary(g)})${forgeOpen(s) ? '' : ' (forge it once the Forge stands)'}`;
  }
  const ref = t.kind === 'material' ? ro.materials.at(-1)!.id : ro.met.at(-1)!.id;
  ev.push({ t: 'reveal', ticket: t.id, kind: t.kind, result, text: `${t.kind === 'recruit' || t.kind === 'captive' ? 'Met' : 'Identified'} ${ticketShown(t)} → ${result}`, no, star: t.star, level: t.level, leans: t.leans ?? [], ref });
  // D-0426 item 4: a rare reveal (every Material, a high-star recruit or captive) gets its moment in both UIs
  if (rareReveal(t.kind, star)) pushFind(ev, 'reveal', t.kind, star, t.kind === 'material' ? ro.materials.at(-1)!.id : ro.met.at(-1)!.id, result);
}

// ------------------------------------------------------------ art (D-0327)

/** The unit's highest-star skill, battle and work alike; ties go to the skill listed first in ALL_SKILLS (D-0327). `skip`: skills left out. */
export function topSkill(m: Pick<Merc, 'skills'>, skip?: ReadonlySet<SkillName>): SkillName | null {
  let best: SkillName | null = null;
  for (const k of ALL_SKILLS) { const v = m.skills[k]; if (v && !skip?.has(k) && (!best || v.star > m.skills[best]!.star)) best = k; }
  return best;
}
/** Skills whose art row is not made yet: the sheet falls back to the unit's next-highest skill. Empty since Berserk's 12 sheets landed (E-0041). */
export const ART_PENDING: ReadonlySet<SkillName> = new Set<SkillName>();
/** D-0818, E-0354: each of the four human races has its own sheets. */
const ART_RACE: Record<Race, string> = { northerner: 'northerner', westerner: 'westerner', easterner: 'easterner', southerner: 'southerner', elf: 'elf', wolfkin: 'wolfkin', catfolk: 'catkin', dragonkin: 'dragonkin', orc: 'orc' };
/**
 * D-0561 item 13, D-0576: a combat skill's art slug is its fight style's row key in the E-0208 unit art table (E-0213 cut it); Unorthodox has
 * one row per class, and the Spirit class's Nature is "spirit-nature" (the work skill Nature keeps "nature").
 */
const STYLE_ART: Record<string, string> = {
  'Two-handed heavy': 'two-handed-heavy', 'Two-handed graceful': 'two-handed-graceful', Polearm: 'polearm', 'Weapon and shield': 'weapon-and-shield',
  'Dual wield': 'dual-wield', 'Single weapon': 'single-weapon', Unarmed: 'unarmed', 'Natural weapons': 'natural-weapons', 'Beast form': 'beast-form',
  Bow: 'bow', Crossbow: 'crossbow', Throwing: 'throwing', Firearm: 'firearm',
  Fire: 'fire-magic', Frost: 'frost-magic', Lightning: 'lightning-magic', Dark: 'dark-magic', Elemental: 'elemental-magic', Blood: 'blood-magic',
  Fae: 'fae', Holy: 'holy', Nature: 'spirit-nature', Faith: 'faith', Draconic: 'draconic', 'Animal companion': 'animal-companion',
};
const CLASS_ART: Record<string, string> = { Melee: 'single-weapon', Ranged: 'bow', Spirit: 'holy', Fire: 'fire-magic', Frost: 'frost-magic', Lightning: 'lightning-magic', Chaos: 'dark-magic' };
/** D-0580: Natural weapons and Beast form are one table row each, dealt by race; a merc holding the other race group's style shows its own. */
const styleArt = (style: string | undefined, cls: string, race: string): string | undefined =>
  style === 'Unorthodox' ? `unorthodox-${cls.toLowerCase()}`
    : style === 'Natural weapons' || style === 'Beast form' ? (['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc'].includes(race) ? 'beast-form' : 'natural-weapons')
      : STYLE_ART[style ?? ''];
const slug = (x: string): string => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** D-0327: the fixed-set sheet a merc or thrall shows, "<race>-<gender>/<skill slug>" ("orc-woman/two-handed"), from its top skill
 * that has art (ART_PENDING left out); a combat skill's by its style trait (D-0561 item 13, D-0584); null while its race, gender or skills are
 * not known (the GUI keeps the silhouette). */
export function artKey(m: Pick<Merc, 'skills' | 'traits'> & { battle?: Merc['battle'], art?: string, thrall?: boolean, captive?: boolean }): string | null {
  if (m.art) return m.art; // D-0911: a held unit's art is fixed when it is made
  const race = ART_RACE[m.traits.find(t => t.kind === 'race')?.name as Race], gender = m.traits.find(t => t.kind === 'gender')?.name, top = topSkill(m, ART_PENDING);
  if (!race || !gender || !top) return null;
  // D-0861: a captive or thrall shows the thrall set, one sheet per race, gender and top skill, a combat skill by its class only
  if (m.thrall || m.captive) return `${race}-${gender}/thrall-${isBattleSkill(top) ? (m.battle?.[0]?.skill ?? top).toLowerCase() : slug(top)}`;
  const b = isBattleSkill(top) ? m.battle?.[0] : undefined, cls = b?.skill ?? top; // D-0585: a second combat skill never picks the art: the fighting one does
  const art = isBattleSkill(top) ? styleArt(styleOf(m)?.name, cls, race) ?? CLASS_ART[cls === 'Magic' ? b?.type ?? 'Fire' : cls] ?? 'single-weapon' : slug(top);
  return `${race}-${gender}/${art}`;
}

// ------------------------------------------------------------ short text summaries (labels and event lines)

/** A unit's attack in words: "Bone Splitter (Melee, Cleave)"; D-0631: an improvised one "Pick Jab (Melee, Cleave; improvised, Mining, −50%)". */
export function abilityText(m: Merc): string {
  const b = attackOf(m);
  return !b ? 'no attack' : `${b.name} (${b.skill}, ${FOE_ABILITIES[b.ability]?.name ?? b.ability}${m.battle.length ? '' : `; improvised, ${bestSkill(m)}, −${Math.round((1 - P.fight.improvised) * 100)}%`})`;
}
/** A unit's attributes in words: D-0325, an attribute scales every skill it pairs with (±5% a point from 10, D-0346), so the keep /
 * hire choice shows them (E-0039 playtest r5); D-0457: one decimal. */
export const attrsText = (m: Merc): string => ATTRS.map(a => `${a} ${tenths(attrTenths(m, a))}`).join(' ');
export const unitSummary = (m: Merc): string => {
  const top = Object.entries(m.skills).filter(([, v]) => v!.star > 1).sort((a, b) => b[1]!.star - a[1]!.star).map(([k, v]) => `${k} ${starText(v!.star)}`);
  return `${m.thrall ? 'thrall' : m.captive ? 'captive' : 'recruit'}; ${abilityText(m)}; ${top.join(', ') || 'no starred skill'}; ${attrsText(m)}`;
};
export const relicSummary = (x: Relic): string =>
  `${x.type}, Craft ${starText(x.craftsmanship)}, Value ${starText(valueStar(x.value))}${x.qualities.map(q => `, ${qualityText(q)}${effStar(q, x.craftsmanship) < q.star ? ` (works at ${starText(effStar(q, x.craftsmanship))})` : ''}`).join('')}${(x.traits ?? []).length ? `; ${x.traits.map(traitText).join(', ')}` : ''}`;

// ------------------------------------------------------------ skill XP (D-1094 point 33: the level follows the top skill)

/**
 * D-0390: a skill whose bar waited on support levels once Morale (Terror, Obedience) has caught up; a skill at its top keeps one
 * level's XP. Then the unit's level follows its top skill (syncLevel).
 */
export function settleSkills(m: Merc, ev: GameEvent[]): void {
  for (const k of [...(Object.keys(m.skills) as SkillName[]), ...(m.obedience ? [OBEDIENCE] : [])]) {
    const sk = skillStateOf(m, k);
    if (!sk) continue;
    const top = skillTop(m, k);
    while (sk.level < top && sk.xp >= skillXpNeed(sk.level)) {
      sk.xp -= skillXpNeed(sk.level);
      sk.level++;
      ev.push({ t: 'skillUp', unit: m.id, skill: k, level: sk.level, text: `${m.name}'s ${k} reaches ${sk.level}.` });
    }
    if (sk.level === top) sk.xp = Math.min(sk.xp, skillXpNeed(sk.level) * P.roster.xpBank);
  }
  syncLevel(m, ev);
}

/** D-0298: the share of XP a level takes: full below the star cap, cut for the 1st, 2nd, 3rd+ level past it. */
const skillRate = (star: number, lv: number): number => { const cuts = P.roster.pastCapXp, past = lv - starCap(star); return past >= 0 ? cuts[Math.min(past, cuts.length - 1)]! : 1; };

/** D-0405: a skill's BASE level, the permanent XP-earned level before attributes and caps (training goals and teaching read this). 0 if not held. */
export const baseLevel = (m: Merc, skill: string): number => skillStateOf(m, skill)?.level ?? 0;
/** D-0390, D-1096 point 48: the highest level a skill can be trained to now (what Morale or Terror supports, and Obedience), and why. */
export const skillCap = (m: Merc, skill?: string): number => skillTop(m, skill);
export function skillCapWhy(m: Merc, skill?: string): string {
  const top = skillTop(m, skill), stat = m.thrall ? 'Terror' : 'Morale';
  if (top >= P.roster.maxLevel) return `Lv ${P.roster.maxLevel} is the most`;
  return obedienceCap(m) <= top ? `Obedience ${obedienceCap(m)} holds it` : `${stat} ${round1(m.morale)} supports Lv ${top}`;
}
/** D-0405: the raw XP (before the star-cap cut) that takes a skill from where it stands to `goal`; 0 if it is there. */
export function skillXpToReach(m: Merc, skill: string, goal: number): number {
  const sk = skillStateOf(m, skill);
  if (!sk) return 0;
  let raw = 0;
  for (let lv = sk.level; lv < Math.min(goal, P.roster.maxLevel); lv++) raw += Math.max(0, skillXpNeed(lv) - (lv === sk.level ? sk.xp : 0)) / skillRate(sk.star, lv);
  return raw;
}
/**
 * D-0405: weeks of lessons at `xpPerWeek` (raw, before the star-cap cut) to take a skill to `goal`, by the same rules a week
 * plays (gainSkillXp: star cut, the unit's cap, one bar of overflow): null when it would never get there (capped);
 * P.training.previewWeeks + 1 when it takes longer than the preview counts.
 */
export function lessonWeeks(m: Merc, skill: string, goal: number, xpPerWeek: number): number | null {
  const sk0 = skillStateOf(m, skill);
  if (!sk0) return null;
  const c: Merc = skill === OBEDIENCE ? { ...m, obedience: { ...sk0 } } : { ...m, skills: { ...m.skills, [skill]: { ...sk0 } } }, sk = skillStateOf(c, skill)!;
  if (sk.level >= goal) return 0;
  for (let w = 1; w <= P.training.previewWeeks; w++) {
    const before = sk.level * 1e6 + sk.xp;
    gainSkillXp(c, skill, Math.min(xpPerWeek, skillXpToReach(c, skill, goal)), []);
    if (sk.level >= goal) return w;
    if (sk.level * 1e6 + sk.xp <= before + 1e-9) return null;
  }
  return P.training.previewWeeks + 1;
}

/**
 * Skill XP (D-0298, D-0308). Past the star cap it falls steeply: ×0.2 toward the first level past it, ×0.02 the next, then ×0.002
 * (D-0298 sketch), so a skill gets one, rarely two, levels past its star. D-0390: the bar holds one level's worth at the skill's top
 * and takes no more; a skill above what Morale (Terror, Obedience) supports gains nothing until support catches up. D-1094 point 33:
 * a skill that passes every other raises the unit's level (syncLevel). `skill` may be OBEDIENCE (a captive's or a thrall's).
 */
export function gainSkillXp(m: Merc, skill: string, amount: number, ev: GameEvent[], why?: SkillXpWhy): void {
  const sk = skillStateOf(m, skill);
  if (amount <= 0) return;
  // D-1020: a check taken in a skill the unit does not hold trains nothing; said, so the player sees why
  if (!sk) { ev.push({ t: 'skillXp', unit: m.id, skill, gained: 0, level: 0, xp: 0, need: null, ...(why ? { why } : {}), stop: 'not learned', text: `${m.name}'s ${skill} no XP: not learned.` }); return; }
  const top = skillTop(m, skill), max = P.roster.maxLevel;
  // D-1020: every gain is an event, the ones that come to nothing too, with the stop in the player's words
  let got = 0, slowed = false;
  const say = (stop?: string): void => {
    const need = sk.level >= max ? null : skillXpNeed(sk.level), bar = need == null ? `Lv ${sk.level}` : `Lv ${sk.level}, ${Math.round(sk.xp)}/${need}`;
    ev.push({ t: 'skillXp', unit: m.id, skill, gained: got, level: sk.level, xp: sk.xp, need, ...(why ? { why } : {}), ...(slowed ? { slowed } : {}), ...(stop ? { stop } : {}),
      text: `${m.name}'s ${skill} ${got > 0 ? `+${round1(got)} XP` : 'no XP'} (${bar})${slowed ? ', slowed past its ★ cap' : ''}${stop ? `: ${stop}` : ''}.` });
  };
  const stopWhy = (): string => (top >= max ? `Lv ${max} is the most` : obedienceCap(m) <= top && skill !== OBEDIENCE ? `Obedience ${obedienceCap(m)} holds it` : `${m.thrall ? 'Terror' : 'Morale'} supports Lv ${top}`);
  if (sk.level >= max) return say(`Lv ${max} is the most`);
  if (sk.level > top) return say(stopWhy()); // D-0390: earned above support: no XP accrues
  const rate = (lv: number): number => skillRate(sk.star, lv);
  // each level's XP is taken at that level's rate, so a carry never crosses the star cap at the full rate
  let raw = amount;
  while (raw > 0 && sk.level < top) {
    const c = rate(sk.level), need = skillXpNeed(sk.level) - sk.xp;
    if (c < 1) slowed = true;
    if (raw * c < need) { sk.xp += raw * c; got += raw * c; say(); syncLevel(m, ev); return; }
    raw -= need / c;
    got += need;
    sk.xp = 0;
    sk.level++;
    ev.push({ t: 'skillUp', unit: m.id, skill, level: sk.level, text: `${m.name}'s ${skill} reaches ${sk.level}.` });
  }
  if (raw > 0) {
    const was = sk.xp, room = skillXpNeed(sk.level) * P.roster.xpBank;
    if (rate(sk.level) < 1) slowed = true;
    sk.xp = Math.min(sk.xp + raw * rate(sk.level), room); // D-0390: at its top it holds one level's XP
    got += sk.xp - was;
    say(sk.xp >= room - 1e-9 ? `bar full, ${stopWhy()}` : undefined);
  } else say();
  syncLevel(m, ev);
}

// ------------------------------------------------------------ choices and commands

const unitNo = (s: GameState, m: Merc): string => (m.thrall ? `th${s.roster.thralls.indexOf(m) + 1}` : `${s.roster.mercs.indexOf(m) + 1}`);
const KIND_VERB: Record<TicketKind, string> = { recruit: 'Meet', captive: 'Meet', material: 'Identify' };

/** Choices on the roster, merc, unknowns, reward, forge and pens screens (ids: rv hire keep pass dm; the Forge's fm fcl fty fsk fst, forge.ts; the pens' cpt cpx cup, captives.ts; the merc card's su<k>, starup.ts). */
export function rosterChoices(s: GameState): Choice[] {
  const out: Choice[] = [...forgeChoices(s), ...wardChoices(s), ...starUpChoices(s)], sc = s.screen.name, ro = s.roster, plan = s.phase === 'plan';
  if (plan && sc === 'merc') {
    const m = findUnit(s, s.screen.id ?? '');
    if (m) {
      out.push({ id: 'dm', label: `Dismiss ${m.name} for good`, group: 'dismiss', cmd: { t: 'dismiss', unit: m.id } });
    }
  }
  // D-0427, D-0802: the Forge's screen opens from its card (and from the base)
  if (plan && sc === 'building' && s.screen.id === FORGE && forgeOpen(s)) out.push({ id: 'forge', label: `Open the Forge (its Forger, the Material on it and its order; ${ro.materials.length} Material${ro.materials.length === 1 ? '' : 's'} held)`, group: 'open', cmd: { t: 'open', screen: 'forge' } });
  // D-0304: reveals and the hire / keep / pass that follow, on the Unknowns screen and on the Reward screen
  if ((plan && sc === 'unknowns') || (s.phase === 'reward' && sc === 'reward')) {
    // ids from the thing's own id, not its place: a chain (keep, then sell) must not slide onto the next item (E-0039 playtest r4)
    // D-1102 point 6 (the designer: "pls remove all buttons taht allow you to open unknowns from anywhere except the unknown screen"):
    // the reveal on the Unknowns screen only; the Reward screen keeps the met Strangers' hire / keep / let go
    if (plan && sc === 'unknowns') ro.tickets.forEach((t, i) => out.push({ id: `rv${idNum(t.id)}`, label: `${KIND_VERB[t.kind]}: #${i + 1} ${ticketShown(t)}`, group: 'reveal', cmd: { t: 'reveal', ticket: t.id }, preview: { kind: t.kind, star: t.star, level: t.level, leans: t.leans.length } }));
    if (plan && sc === 'unknowns' && ro.tickets.length > 1) out.push({ id: 'rvall', label: `Meet and identify all ${ro.tickets.length} Unknowns`, group: 'reveal', cmd: { t: 'reveal', ticket: 'all' } });
    // the designer, 2026-11-20 ("there should be a warning if you try to hire above your manpower limit"): the hire's label carries
    // manpowerWarn (D-0839: it still blocks nothing); the GUI asks before it sends
    const over = manpowerWarn(s, 'merc');
    ro.met.forEach(m => {
      const who = `${m.name} ${starText(unitStar(m))} (${unitSummary(m)})`, n = idNum(m.id);
      if (!m.captive && !joinBlock(s, 'merc')) out.push({ id: `hire${n}`, label: `Hire ${who}, wage ${wage(m)}${over ? ` — Warning: ${over}` : ''}`, group: 'met', cmd: { t: 'hire', unit: m.id }, preview: { wage: wage(m) } });
      // D-0428: a captive Stranger is kept into a free pen (free stock); full pens: sell one or pass (pensFull says so)
      if (m.captive && freePens(s) > 0) out.push({ id: `keep${n}`, label: `Keep ${who} in the pens (${s.roster.pens.length + 1}/${penCapOf(s)}; sells for ${captivePrice(m)}g)`, group: 'met', cmd: { t: 'keep', unit: m.id }, preview: { price: captivePrice(m), pens: s.roster.pens.length + 1 } });
      out.push({ id: `pass${n}`, label: `Let ${m.name} go`, group: 'met', cmd: { t: 'pass', unit: m.id } });
    });
    // D-0595 (designer: "a button that leads directly to buying new room (its a link, not buy from there)"): a Stranger waits with
    // no room (no pen): a link to where one is bought. Plan only: the Reward screen has no base to open
    if (plan && ro.met.some(m => !m.captive) && freeRooms(s) <= 0 && s.base.buildings.Dormitory) out.push({ id: 'toroom', label: 'Go to the Dormitory (buy a room there)', group: 'fix', cmd: { t: 'open', screen: 'dorm' } });
    if (plan && ro.met.some(m => m.captive) && freePens(s) <= 0 && s.base.buildings[PENS]) out.push({ id: 'topen', label: `Go to the ${PENS} (raise it for more pens)`, group: 'fix', cmd: { t: 'open', screen: 'cells' } });
  }
  // D-1102 point 6: the Market no longer reveals the Unknowns (was X2's multi-pull there); they open on the Unknowns screen
  return out;
}

/** Apply a RosterCommand (already checked against choices()). */
export function applyRosterCommand(s: GameState, cmd: RosterCommand, ev: GameEvent[]): void {
  const ro = s.roster;
  switch (cmd.t) {
    case 'dismiss': {
      if (!findUnit(s, cmd.unit)) return err(ev, 'No such unit.');
      return removeUnit(s, cmd.unit, 'dismissed', ev);
    }
    case 'reveal': {
      const ts = cmd.ticket === 'all' ? ro.tickets.slice() : ro.tickets.filter(t => t.id === cmd.ticket);
      if (!ts.length) return err(ev, 'No such Unknown.');
      const place = new Map(ro.tickets.map((t, i) => [t.id, i + 1])); // X2: each card's "Ticket #n", the list as it stood
      for (const t of ts) reveal(s, t, ev, place.get(t.id)!);
      return;
    }
    case 'keep': { // D-0428: a met captive Stranger into a free pen (no Job, room or upkeep)
      const m = ro.met.find(x => x.id === cmd.unit);
      if (!m || !m.captive) return err(ev, 'No such captive Stranger.');
      if (freePens(s) <= 0) return err(ev, pensFull(s));
      ro.met = ro.met.filter(x => x.id !== m.id);
      m.joined = s.week;
      ro.pens.push(m);
      tally(s, 'keep');
      ev.push({ t: 'keep', unit: m.id, text: `Kept ${m.name} in the pens (${ro.pens.length}/${penCapOf(s)}).` });
      return;
    }
    case 'hire': {
      const m = ro.met.find(x => x.id === cmd.unit);
      if (!m || m.captive) return err(ev, 'No such Stranger.');
      if (freeRooms(s) <= 0) return err(ev, 'No free Dormitory room.'); // D-0300
      const over = manpowerWarn(s, 'merc'); // D-0839: the overall manpower limit blocks nothing; the hire's line says what going over costs
      ro.met = ro.met.filter(x => x.id !== m.id);
      m.joined = s.week;
      ro.mercs.push(m);
      const out = houseUnit(s, m.id, false); // D-0427: a relic left in the room that the newcomer's slot does not take goes back to the stock
      tally(s, 'hire');
      ev.push({ t: 'hire', unit: m.id, text: `Hired ${m.name}.${out ? ` ${out} does not fit the room's slot and goes back to the stock.` : ''}${over ? ` ${over}` : ''}` }); // D-0327: its art is the fixed set's (artKey), no image call
      return;
    }
    case 'ward': case 'unward': case 'toPens': return applyWardCommand(s, cmd, ev); // D-0857, D-0859
    case 'pass': {
      const m = ro.met.find(x => x.id === cmd.unit);
      if (!m) return err(ev, 'No such Stranger.');
      ro.met = ro.met.filter(x => x.id !== m.id); // mercs.md Open details: passing leaves nothing
      ev.push({ t: 'pass', unit: m.id, text: `${m.name} goes on their way.` });
      return;
    }
    case 'forgeDraft': case 'forgeClear': return applyForgeCommand(s, cmd, ev);
    case 'starUp': return applyStarUp(s, cmd, ev); // D-0474
    default: err(ev, `roster: unknown command`);
  }
}

/** D-1121 (point 465): the small card a unit keeps when it goes (so the chronicle's ids resolve): name, race, portrait, star, how and when. */
export function goneCard(s: GameState, m: Merc, cause: GoneCard['cause']): GoneCard {
  return { id: m.id, name: m.name, week: s.week, cause, was: m.captive ? 'captive' : m.thrall ? 'thrall' : 'merc', race: m.traits.find(t => t.kind === 'race')?.name ?? '', art: artKey(m), star: unitStar(m), joined: m.joined };
}

/** A unit leaves for good (dismissal, or the Food or Drink leave from roster/hunger.ts, D-0426, D-0449, D-0291): out of its Job, room and the plan's squad. */
export function removeUnit(s: GameState, id: string, cause: 'dismissed' | 'hunger' | 'thirst', ev: GameEvent[]): void {
  const ro = s.roster, m = findUnit(s, id);
  if (!m) return;
  const ward = wardOf(s), lost = ward?.warden === id ? ro.pens.find(c => c.id === ward.captive) : undefined;
  evictUnit(s, id);
  ro.mercs = ro.mercs.filter(x => x.id !== id);
  ro.thralls = ro.thralls.filter(x => x.id !== id);
  s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== id);
  ro.fallen.push(goneCard(s, m, cause));
  tally(s, cause === 'dismissed' ? 'dismiss' : 'leave');
  ev.push(cause === 'hunger' ? { t: 'leave', unit: id, text: `${m.name} leaves for good: Food was short ${m.hunger ?? P.food.leaveAt} weeks in a row.` }
    : cause === 'thirst' ? { t: 'leave', unit: id, text: `${m.name} leaves for good: Drink was short ${m.thirst ?? P.food.leaveAt} weeks in a row.` }
    : { t: 'dismiss', unit: id, text: `${m.name} is dismissed and leaves for good.` });
  if (lost) { ro.ward = null; ev.push({ t: 'info', text: `The ${YARD}'s Captive place is unlocked: the work on ${lost.name} is lost.` }); } // D-0859: the Warden gone ends the pair
  if (s.screen.name === 'merc' && s.screen.id === id) s.screen = { name: s.screen.from ?? 'base' };
}

/**
 * D-1127 (D-1103 point 482): a captive or thrall whose escape attempt was not stopped is gone for good (the one event that can cost a
 * unit): out of the pens (its Warden's work with it) or out of its Job and room; its card kept. False when it is no longer held.
 */
export function escapeUnit(s: GameState, id: string, ev: GameEvent[]): boolean {
  const ro = s.roster, c = ro.pens.find(x => x.id === id), th = ro.thralls.find(x => x.id === id), m = c ?? th;
  if (!m) return false;
  ro.fallen.push(goneCard(s, m, 'escaped'));
  if (th) { evictUnit(s, id); ro.thralls = ro.thralls.filter(x => x.id !== id); s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== id); }
  if (c) { ro.pens = ro.pens.filter(x => x.id !== id); dropLessons(s, id); if (ro.ward?.captive === id) ro.ward = null; }
  ev.push({ t: 'leave', unit: id, text: `${m.name} escaped and is gone for good.` });
  return true;
}

// ------------------------------------------------------------ week hooks (called by engine/week in loop.md's order)

/**
 * Step 2: the squad comes home (D-0305): every merc's HP is full, injuries stay. D-1047: no Medicine draw on coming home (the herbs-heal
 * mechanic, D-0451's wound, is removed). Returns the report lines (none).
 */
export function homeComing(s: GameState, _away: string[], _ev: GameEvent[]): string[] {
  for (const m of allUnits(s)) m.hp = maxHp(m);
  return [];
}

/** Step 6: wages paid, even into debt (D-0291, D-0298); thralls draw none. */
export function payWages(s: GameState, ev: GameEvent[]): number {
  const total = s.roster.mercs.reduce((a, m) => a + wage(m), 0);
  s.gold -= total;
  if (total) ev.push({ t: 'wage', amount: total, gold: s.gold, text: `Wages: ${total} gold (gold ${s.gold}).` });
  return total;
}

/**
 * Step 7: skill XP from work, lessons and the quest (D-1094 points 30, 33, 36c; captives.md section 2). Character XP is gone: a unit's
 * level follows its top skill (gainSkillXp's syncLevel).
 * - Work: a week of a Job gives the skill it works (the Job's, or the line's: the Forger's Type, a Trainer's taught skill, the Warden's
 *   order) organicXp at the unit's level: the bar at that level / the key table's weeks there. Patients rest: none (Claude's reading).
 * - A lesson (the Training Ground's, the Training Pit's): P.training.xpPerWp a point of its Trainer's work, never past the lesson's goal
 *   (`w.target`, already held to the Trainer's level); the trainee may be a captive in the pens.
 * - Quest: each surviving goer questWeeks(difficulty) weeks of organic XP x the share of the line passed (all on a win), split evenly over
 *   the skills it used (fights and checks; Claude's: one that used none puts it on its attack's skill).
 * D-0390: the bar holds one full bar and takes no more; a skill above what Morale (Terror, Obedience) supports gains nothing.
 */
export function weeklyXp(s: GameState, work: WorkLine[], questRan: boolean, ev: GameEvent[]): void {
  const unitOf = (id: string): Merc | undefined => findUnit(s, id) ?? s.roster.pens?.find(c => c.id === id);
  for (const w of work) {
    const m = unitOf(w.unit);
    if (!m) continue;
    if (w.note === 'lesson') {
      if (w.skill && skillStateOf(m, w.skill)) gainSkillXp(m, w.skill, Math.min(P.training.xpPerWp * w.wp, skillXpToReach(m, w.skill, w.target ?? P.roster.maxLevel)), ev, m.captive || m.thrall ? 'pit' : 'lesson');
      continue;
    }
    const job = JOBS[w.building]?.find(j => j.name === w.job);
    if (job?.kind === 'patient' || job?.kind === 'trainee') continue;
    const k = (w.skill && m.skills[w.skill as SkillName] ? w.skill as SkillName : null) ?? job?.skill ?? null; // D-0802: the Forger's ordered Type's skill; a Trainer's taught one
    if (k) gainSkillXp(m, k, organicXp(m.level), ev, 'work');
  }
  const run = s.quest.run;
  if (questRan && run) {
    const q = run.quest, share = run.result === 'win' ? 1 : Math.min(1, run.at / Math.max(1, q.nodes.length));
    for (const id of run.squad) {
      const m = s.roster.mercs.find(x => x.id === id);
      if (!m) continue;
      const used = [...new Set((run.skillUse[id] ?? []).map(u => u.replace(/^fight:/, '')))] as SkillName[];
      const ks = used.length ? used : [attackOf(m)?.skill ?? bestSkill(m)];
      const xp = questWeeks(q.difficulty) * organicXp(m.level) * share / ks.length;
      for (const k of ks) gainSkillXp(m, k, xp, ev, isBattleSkill(k) || (run.skillUse[id] ?? []).includes(`fight:${k}`) ? 'fight' : 'check');
    }
  }
  // D-0390: a skill whose bar waited on support levels now that Morale has caught up
  for (const m of [...allUnits(s), ...(s.roster.pens ?? [])]) settleSkills(m, ev);
}

/**
 * D-1112: a merc reaches 0 HP in a fight and takes a down of `star` (the quest's dealtStar), rolled from s.rng (injury.ts landInjury: a
 * random kind; a held kind stacks a star above). No death (D-0305's 4th injury no longer kills). Returns the injury's label.
 */
export function injure(s: GameState, id: string, star: number, ev: GameEvent[]): string {
  const m = findUnit(s, id);
  if (!m) return '';
  const { injury: i, from } = landInjury(s.rng, m, star, s.week), label = injuryLabel(i), fee = injuryFee(i.star);
  const what = from == null ? `${label}` : `${i.name} ${injuryStarText(from)} → ${injuryStarText(i.star)}`;
  ev.push({ t: 'injury', unit: id, injury: label, text: `${m.name} is injured: ${what} (${i.attr} ${signedTenths(injuryTenths(i))}; treatment ${fee} gold; ${m.injuries.length}/${P.roster.maxInjuries}).` });
  return label;
}

/** D-0605: the weeks a met Stranger still waits after this one (0: it leaves at this week's end unless hired, kept or sold). */
export const metWeeksLeft = (s: GameState, m: Merc): number => (m.metWeek ?? s.week) + P.roster.metWeeks - 1 - s.week;
/** D-0605: the week whose end a met Stranger leaves at. */
export const metLastWeek = (s: GameState, m: Merc): number => s.week + metWeeksLeft(s, m);

/**
 * D-0605 (designer: "unhired recruits should have a timer"): resolveWeek's step for the met Strangers: one whose wait is up leaves
 * (removed as a pass, nothing else held), with the report line. An old save's met Stranger starts its wait now.
 */
export function metWeekEnd(s: GameState, ev: GameEvent[]): string[] {
  const lines: string[] = [], ro = s.roster;
  for (const m of ro.met) m.metWeek ??= s.week;
  for (const m of ro.met.filter(x => metWeeksLeft(s, x) <= 0)) {
    ro.met = ro.met.filter(x => x.id !== m.id);
    const line = `${m.name} LEFT: nobody ${m.captive ? 'kept' : 'hired'} them.`;
    ev.push({ t: 'pass', unit: m.id, text: line });
    lines.push(line);
  }
  return lines;
}

/** Start of a new week (step 8): XP and injuries carry; HP is full at the working level, which follows this week's Morale (D-0390), less a carried wound (D-0451). */
export function newWeekRoster(s: GameState): void { for (const m of allUnits(s)) m.hp = maxHp(m); }
