// engine/roster: mercs, thralls (D-0428: the shipped captives), relics (relics.ts, D-1178), tickets (Unknowns), reveals,
// level-ups, wages, XP. Design: docs/design/mercs.md (merc card, thralls, relics), quests.md (tickets, the reveal, sale values), relics.md.
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (roster, merc, unknowns, and the reveals on reward), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//
// One picker for every reveal (D-0304): the engine rolls the numbers (the ticket's leans first, D-0466; counts; stars on the one
// fixed curve, a lean that applies a floor, D-0464), adds one wild pick, deals about 2 × the
// rest, and picks from the deal. With the AI off the engine's own pick from the deal stands. A unit's star is a readout of its
// best skill star, display and flavor only (D-0464 item 2): no rule reads it (unitStar).

import { editEpithet, recordSkillMilestone } from '../names/epithets';
import { P, levelRow, terrorTable, workW } from '../params';
import { chance, float, int, pick, seedRng, shuffle, weighted, type RngState } from '../rng';
import {
  ABILITY_MODS, ALL_SKILLS, BATTLE_ITEMS, ATTRS, BACKGROUNDS, BACKGROUND_STYLES, BATTLE_SKILLS, BODY_AXES, COMMON_SKILLS, ELEMENTS, FIGHT_STYLES, GENDERS, styleFits, GOODS, JOBS, LEDGER,
  ELEMENT_STYLE, MAGIC_OTHER_STYLES, MAGIC_TYPES, MARKS, MOODS, PASSIVE_MODS, PERSONALITY_PAIRS, RACE_ATTRS, RACE_STYLES, SKILL_MIN_STAR, STYLES, TRAIT_ATTRS,
  ATTR_NAME, CLASS_ABILITIES, FOE_ABILITIES, SKILL_ATTR, WORK_SKILLS, isBattleSkill, isWorkSkill, raceLabel, typeLabel, type Attr, type BattleSkill, type DamageType, type Race, type SkillName,
  type WorkSkill, quartersPool,
} from '../data';
import type {
  AbilityMod, BattleSkillState, Choice, GameEvent, GameState, GoneCard, Lean, Merc, Relic, RosterCommand, RosterState, Run, SkillXpWhy, Strength, Ticket, TicketKind, Trait, WorkLine, WornEffect,
} from '../types';
import { allUnits, clamp, clone, err, findUnit, hash, idNum, newId, round1, signedTenths, tally, tenths, earnGold } from '../util';
import { modFits } from '../fight/abilities';
import { drawKind, marketPrice, newRelic, relicLine } from './relics';
import { outsideValue, valueStar } from './value';
import { backstoryLine, becomingThrall, chatRequest, recruitRequest, starText, thrallRequest, ticketLine, ticketPrefix } from '../text';
import { dealName } from '../names';
import { STRENGTH_WORD, pickRace, dealUnitLeans, leanResultsText, minStar, promiseLean, rollCurve, rollLeans, starWorth, ticketFlavor, ticketShown, ticketValue, unitTicketStar } from './tickets';

export * from './relics';
export * from './captives';
export * from './convert';
export * from './injury';
export * from './hunger';
export * from './finds';
export * from './tickets';
export * from './pull';
export * from './starup';
export * from './archetypes';
export * from './value';
export * from './body';
import { ART_RACE, applyArtDrawn, applyArtKeep, applyBodyDeal, applyEdit, applyLookWritten, dropAiLines } from './body';
import { dispositionOf, fallbackPersona, unitArchetypes } from './archetypes';
import { applyStarUp, starUpChoices } from './starup';
import { pushFind, rareReveal } from './finds';
import { injuryFee, injuryLabel, injuryStarText, injuryTenths, landInjury, laidUp } from './injury';
import { marketMult } from '../calendar';
import { RARITY, lootTable, tierOdds } from '../loot/table';
import { applyToPens, toPensChoices } from './convert';
import { rollOrientation } from '../relations';
import { PENS, captivePrice, freePens, penCap as penCapOf, pensFull, pensOpen } from './captives';
import { FACTION } from '../data/factions';
import { staffOf, wpCtx } from '../base/wp'; // D-1103 point 1251: the Inn's tickets by worker
import { CAPTIVE_MARKET, jobOf, EXACT_NODE, KIN_NODE, SHARP_NODE, NEED_OF, activeNodes, activeSlots, buildingEff, buildingWp, buildingOutput, evictUnit, dropLessons, freeRooms, goodValue, houseUnit, joinBlock, manpowerWarn, needItems, ownGoods, placeTier, stallGold } from '../base';

export function newRoster(): RosterState {
  return { mercs: [], thralls: [], pens: [], tickets: [], met: [], relics: [], fallen: [] };
}

// ------------------------------------------------------------ reading a merc

/**
 * D-0457: an attribute as it reads now, in whole tenths (a 10 is 100): rolled + race and trait shifts + injuries (D-0298, D-0305)
 * + its held relic's attribute mod (D-1022, D-1237), every part stored in tenths. `relic: false` leaves the relic out (the card's
 * "CON 11.3 (11.8 with the relic)").
 */
export function attrTenths(m: Merc, a: Attr, relic = true): number {
  let v = m.attrs[a];
  for (const t of m.traits) v += (t.kind === 'race' ? RACE_ATTRS[t.name as Race]?.[a] : TRAIT_ATTRS[t.name]?.[a]) ?? 0;
  // D-1112, D-1103 point 1414: −1 a half star of each injury on it (−2 a star), never pushing it under the attribute floor (5.0)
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

/** D-0298: soft star cap on the trained level: 2 a star plus 10 (1★ 12 ... 4½★ 19; D-1103 point 1596, was 4 a star plus 1); 5★ none. */
export function starCap(star: number): number {
  const c = P.roster.starCap;
  return star >= 5 ? P.roster.topLevel : Math.max(c.floor, Math.round(c.perStar * star + c.plus)); // point 1319: 5★ has no star cap (the soft cap past Lv 20 is its brake)
}

/** The trained part after its caps: Morale's (Terror's) level (D-0298); a captive has none (it never works; D-1244: Obedience caps no skill). */
export function trainedLevel(m: Merc, skill: SkillName): number {
  const sk = m.skills[skill];
  return sk ? (m.captive ? sk.level : Math.min(sk.level, supported(m))) : 0;
}

/**
 * Effective skill level = the trained level after its caps (D-0298), plus its held relic's skill mod on a skill the unit holds
 * (D-1022, D-1237; after the caps). 0 if not held.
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

/** D-0325, for the screens: "Lv 5" or "Lv 5 (works at Lv 5.5 with CON 12)", the trained level and, when the attribute moves it, the level
 *  it works at. D-1143: "Lv" on both, so the level never reads as the work (WP) it makes beside it. */
export function effLevelText(m: Merc, skill: SkillName): string {
  const lv = round1(trainedLevel(m, skill)), eff = round1(effLevel(m, skill));
  return eff !== lv ? `Lv ${lv} (works at Lv ${eff} with ${levelWhy(m, skill)})` : `Lv ${lv}`;
}

/** D-1103 point 1034: a skill's level as base + bonus, both UIs ("4 + 1.5"): base the trained level (after Morale), bonus what the
 *  attributes (over or under 10) and the relic add (`eff` − base; `eff`: the level it works at, an ability's level for a fighting skill). */
export function skillSplit(m: Merc, skill: SkillName, eff: number = effLevel(m, skill)): { base: number; bonus: number; text: string } {
  const base = m.captive ? (m.skills[skill]?.level ?? 0) : trainedLevel(m, skill), bonus = round1(eff - base);
  return { base, bonus, text: `${round1(base)}${Math.abs(bonus) >= 0.05 ? ` ${bonus > 0 ? '+' : '−'} ${round1(Math.abs(bonus))}` : ''}` };
}

/** D-0390: the level a unit works and fights at: its real level, held down to what Morale (Terror) supports (the real level and the wage stay). */
export const workingLevel = (m: Merc): number => Math.min(m.level, supported(m));

/** HP from the working level (D-0390) and CON (R91: P.fight.wpHp × base WP at it; CON +1% a point from 10). */
export function maxHp(m: Merc): number {
  return Math.round(P.fight.wpHp * workW(workingLevel(m)) * (1 + P.fight.attrHp * attrFrom10(m, 'CON')) * (1 + (m.worn?.hp ?? 0))); // E-0387 section 1 (R91): 50 × base WP; D-1237: × its relic's HP mod
}

/** D-1103 points 904, 907, 911: the player's own merc (the AVATAR trait, the founder): no wage, +2 Morale (P.morale.traitMorale), never dismissed, never leaves over Food or Drink. */
export const isAvatar = (m: Pick<Merc, 'traits'>): boolean => m.traits.some(t => t.kind === 'avatar');
/** D-1103 point 914: the avatar's title ("Captain"), '' with no avatar on the roster; what the company calls its leader. */
export const avatarTitle = (s: Pick<GameState, 'roster'>): string => s.roster.mercs.find(isAvatar)?.title ?? '';

/** Weekly wage = round(2 × W(level)) (balance.md; D-0291: rises with level), Temperate −20% / Greedy +20% (D-0298). Thralls draw none (mercs.md Open details). */
export function wage(m: Merc): number {
  if (m.thrall || m.captive || isAvatar(m)) return 0; // D-1103 point 904: the avatar draws no wage // D-0428: a captive draws none
  const t = m.traits.reduce((a, x) => a + (P.roster.traitWage[x.name] ?? 0), 0);
  // balance.md: 2 × W(level), rising a little a level as quest pay does (P.roster.wagePerLevel), so wages keep up with quest gold
  return Math.round(P.roster.wagePerW * workW(m.level) * (1 + P.roster.wagePerLevel * (m.level - 1)) * (1 + t));
}

/**
 * D-0390: THE level a unit's Morale (a thrall's Terror) supports now: what its score supports (`own`: the stored moraleLevel, or the
 * score's own level), floor Lv 1 (D-1103 point 1031: the manpower overage no longer takes levels; it idles units instead).
 * Every reader of "the level Morale supports" (the skill cap, the working level, the XP bar, the screens) goes through here.
 */
export const supported = (m: Merc, own: number = m.moraleLevel): number => Math.max(1, own);
/** D-0298: the Morale (Terror) Lv `level` needs now: the table's figure (Infinity past the table). */
export const moraleNeed = (m: Merc, level: number): number => { const t = levelTable(m); return level >= P.roster.topLevel ? Infinity : t[Math.min(level, t.length - 1)] ?? Infinity; }; // point 1319: past the table, its last row
/** D-1060: a thrall's Terror reads its own table (derived from a thrall's upkeep, as Morale's is from a merc's); a merc's Morale P.morale.forLevel. */
export const levelTable = (m: Pick<Merc, 'thrall'>): number[] => (m.thrall ? terrorTable() : P.morale.forLevel); // D-1103 point 1328: on Morale's scale
/** D-0390: the highest level a unit's Morale (a thrall's Terror) supports now, from its score, through `supported`. */
export function supportLevel(m: Merc): number {
  let lv = 1;
  const t = levelTable(m);
  for (let L = 2; L < t.length; L++) if (m.morale >= t[L]!) lv = L; else break;
  if (lv === t.length - 1) lv = P.roster.topLevel; // point 1319: the table's last row supports every level past it
  return supported(m, lv);
}

// ------------------------------------------------------------ the skill XP table and the unit's level (D-1094, D-1096; captives.md sections 1, 2)

/** D-1096 point 21: the captive-only skill, trained at the Training Pit by a Trainer on Intimidation (Lesson.skill names it). D-1244: it caps
 *  no skill; every captive request asks it at the request's level (contracts/broker.ts, the faction sale), and a thrall has none. */
export const OBEDIENCE = 'Obedience';
export type TrainSkill = SkillName | typeof OBEDIENCE;
/** D-1096 point 22: the skill a Trainer works and is capped at when it teaches `skill`: Intimidation for Obedience, else the skill itself. */
export const teacherSkill = (skill: string): SkillName => (skill === OBEDIENCE ? 'Intimidation' : skill as SkillName);
/**
 * D-1244 (D-1103 point 1056): the skill a Pit Trainer works converting a captive: Intimidation to make a thrall (held at any level; null
 * without it), Leadership to win one over (D-1103 point 1060, the designer: "yes win over should use leadership"; null without it; was its
 * best work skill). It gains its Job XP there.
 */
export function convertSkill(t: Pick<Merc, 'skills'>, to: 'thrall' | 'merc'): SkillName | null {
  const k: SkillName = to === 'thrall' ? 'Intimidation' : 'Leadership';
  return t.skills[k] ? k : null;
}
/** A unit's state in a trained skill: its skill, or a captive's Obedience (D-1244: a thrall has none; an old save's leftover is ignored). */
export const skillStateOf = (m: Pick<Merc, 'skills' | 'obedience' | 'captive'>, skill: string): Merc['skills'][SkillName] =>
  (skill === OBEDIENCE ? (m.captive ? m.obedience : undefined) : m.skills[skill as SkillName]);
/** D-1244: a captive's Obedience level (0 for a thrall or a merc): what a captive request asks at its level. */
export const obedienceOf = (m: Pick<Merc, 'obedience' | 'captive'>): number => (m.captive ? m.obedience?.level ?? 0 : 0);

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
const tableXpTo = (level: number): number => (level <= 1 ? 0 : Math.round(lessonWeeksAt(level) * P.training.xpPerWp * (mercWpAt(level) - mercWpAt(1))));
/** The table's XP to `level`; from the soft cap on (point 1319) the soft cap's plus every bar past it. */
export const skillXpTo = (level: number): number => {
  const soft = P.roster.softCap;
  if (level <= soft) return tableXpTo(level);
  let x = tableXpTo(soft);
  for (let l = soft; l < level; l++) x += skillXpNeed(l);
  return x;
};
/** The XP a skill's bar takes from `level` to the next: the table's step below the soft cap; from it on (D-1103 point 1319) the 19 -> 20
 *  bar x P.roster.pastSoftXp, x that again each level more (100, 300, 900, 2700); Infinity only at the code's ceiling (topLevel). */
export const skillXpNeed = (level: number): number => {
  const R = P.roster, soft = R.softCap;
  if (level >= R.topLevel) return Infinity;
  if (level < soft) return Math.max(1, tableXpTo(level + 1) - tableXpTo(level));
  return Math.max(1, tableXpTo(soft) - tableXpTo(soft - 1)) * R.pastSoftXp ** (level - soft + 1);
};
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
/** D-1103 point 1516 (the designer: "when doing skill checks, the XP gained should be shown/animated too (if any)"): the skill XP a check
 *  in `skill` adds now, read the way weeklyXp pays it (a won quest: questWeeks x organicXp at the skill's level, split over the distinct
 *  skills used so far, gainSkillXp's caps on a copy); 0 when the skill was already used on this run (its share is counted once) or can't
 *  gain. A later skill used splits the quest's XP again, so the Reward's block holds the final number. Display only: no rule reads it. */
export function checkSkillXp(m: Merc, run: Pick<Run, 'quest' | 'skillUse'>, skill: string): number {
  const was = (run.skillUse[m.id] ?? []).map(u => u.replace(/^fight:/, ''));
  if (was.includes(skill)) return 0;
  const n = new Set([...was, skill]).size, copy = clone(m), ev: GameEvent[] = [];
  gainSkillXp(copy, skill, questWeeks(run.quest.difficulty) * organicXp(m.skills[skill as SkillName]?.level ?? m.level) / n, ev, 'check', true);
  const e = ev.find(x => x.t === 'skillXp') as { gained?: number } | undefined;
  return Math.round(e?.gained ?? 0);
}
export const questWeeks = (difficulty: string): number => (P.quest.mult[difficulty] ?? P.quest.mult.easy!) / P.quest.mult.easy!;

/** D-1103 point 1319: a supported level in words: "Lv 12", or "every level" once Morale (Terror) is past the table's last row. */
export const levelWords = (lv: number): string => (lv >= P.roster.topLevel ? 'every level' : `Lv ${lv}`);
/** D-1094 point 33: a unit's level is its highest skill level (Obedience not counted); Lv 1 with none. */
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
  const k = topSkillOf(m), sk = k ? m.skills[k]! : { level: 1, xp: 0 }, maxed = sk.level >= P.roster.topLevel, support = supportLevel(m);
  const need = maxed ? Infinity : skillXpNeed(sk.level), top = skillTop(m);
  const needMorale = maxed ? null : (Number.isFinite(moraleNeed(m, sk.level + 1)) ? moraleNeed(m, sk.level + 1) : null);
  const full = !maxed && sk.xp >= need - 1e-9, frozen = !maxed && sk.level > top;
  const blocked = !maxed && (frozen || (full && sk.level >= top));
  const stat = m.thrall ? 'Terror' : 'Morale';
  const why = frozen ? `XP stops: ${stat} ${round1(m.morale)} supports Lv ${support}, below Lv ${sk.level}`
    : blocked ? `bar full and held: Lv ${sk.level + 1} needs ${stat} ${needMorale ?? '-'}, has ${round1(m.morale)}`
    : '';
  return { xp: sk.xp, need: maxed ? null : need, full, frozen, blocked, support, needMorale, why };
}
/**
 * D-0390, D-1094 point 33: a skill's top level now: what Morale (Terror) supports. A captive has no Morale and no cap (D-1244: its
 * Obedience caps nothing); its lessons are held by the Trainer's level and its star's soft cap slows it.
 */
const skillTop = (m: Merc, skill?: string): number => {
  const max = P.roster.topLevel; // point 1319: no top but the code's ceiling
  return skill === OBEDIENCE || m.captive ? max : Math.min(max, supportLevel(m));
};
/**
 * D-0390: a skill's bar for the screens: held (full, waiting) or stopped (earned above support), with its level, the XP it holds
 * and the XP its next level takes (need null: not held, or at the top level), so a screen draws the bar without reading P.
 */
export function skillBar(m: Merc, skill: string): { full: boolean; frozen: boolean; level: number; xp: number; need: number | null } {
  const sk = skillStateOf(m, skill);
  if (!sk || sk.level >= P.roster.topLevel) return { full: false, frozen: false, level: sk?.level ?? 0, xp: sk?.xp ?? 0, need: null };
  return { full: sk.xp >= skillXpNeed(sk.level) * P.roster.xpBank, frozen: sk.level > skillTop(m, skill), level: sk.level, xp: sk.xp, need: skillXpNeed(sk.level) };
}

// ------------------------------------------------------------ stars (one picker's numbers, D-0298, D-0299, D-0304)

/** D-0299, D-0304: the level cap on quality and mod stars (level ≤5 1★ … 20+ 5★). */
export function levelStarCap(level: number): number {
  return (P.roster.levelStarCap.find(([lv]) => level <= lv) ?? [0, 5])[1];
}

/**
 * D-0304, D-0466 item 8: the pull ladder (no ticket climbs it since relics.md section 1): a star climbs, stopping at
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
export function rollCombat(r: RngState, skills: Merc['skills'], order: readonly BattleSkill[], background: string, race: string, prev?: Pick<Merc, 'battle' | 'traits'>, main?: SkillName | null): { battle: BattleSkillState[]; styles: Trait[] } {
  // D-1103 point 1019: with a main skill given, only a combat main skill fights (a work main skill's merc fights improvised with it)
  const fight = main === undefined ? fightingSkill(skills, order) : main && isBattleSkill(main) && order.includes(main) ? main : undefined, second = order.find(k => k !== fight);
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
export function improvisedAttack(seed: number, m: Pick<Merc, 'id' | 'skills' | 'battle' | 'main'>): BattleSkillState | undefined {
  if (m.battle.length) return undefined;
  const sk = improvisedSkill(m), b = rollBattleSkill(seedRng(hash(`${seed}:${m.id}:improvised`)), improvisedClass(sk), m.skills[sk]?.star ?? 1);
  return { ...b, deal: { ...b.deal!, styles: [] } };
}
/** D-0631: the attack a merc fights with: its combat skill's, else its improvised one. */
export const attackOf = (m: Pick<Merc, 'battle' | 'improvised'>): BattleSkillState | undefined => m.battle[0] ?? m.improvised;
/** A merc's fighting style in words, "Polearm (halberd)" ('' without one). */
export const styleText = (m: Pick<Merc, 'traits'>): string => { const t = styleOf(m); return t ? `${t.name}${t.skin ? ` (${t.skin})` : ''}` : ''; };

/** D-1103 point 1019 (the designer: "merc ability is based off their MAIN skill (the skill their image is based on)"): the main skill, fixed
 *  once its picks land (`main`); before it is set, the skill its art would show (its highest star, topSkill). */
export const mainSkill = (m: Pick<Merc, 'skills' | 'main'>): SkillName | null => (m.main && m.skills[m.main] ? m.main : topSkill(m, ART_PENDING));
/** D-1103 point 1019: the work skill an improvised attack is built on: the main skill (a work one), else the best work skill (bestSkill). */
export const improvisedSkill = (m: Pick<Merc, 'skills' | 'main'>): WorkSkill => { const k = mainSkill(m); return k && isWorkSkill(k) ? k : bestSkill(m); };
/** D-1103 point 1019: the skill a merc's attack is built on: its combat main skill, else the work skill its improvised attack uses. */
export const attackSkill = (m: Pick<Merc, 'skills' | 'main' | 'battle'>): SkillName => m.battle[0]?.skill ?? improvisedSkill(m);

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
  // D-0428: a captive is made as a thrall-to-be (its `c` id, a thrall's wanted relic Type), so the upgrade keeps it whole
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
  // the draws keep their order: abilities, then traits (D-1179: no room wants)
  const main = topSkill({ skills }, ART_PENDING, mainTieKey(s.seed, id)); // D-1103 points 1019, 1200 (a tie at the top star: one at random): the main skill, the art's (the AI's picks may move it before they land)
  const combat = rollCombat(r, skills, battle, background, race, undefined, main), battleStates = combat.battle, traits = rollTraits(r, race, gender, background, body, opts.favour?.traits);

  const dealt = dealName(s, id, race, gender); // D-1186: the engine deals the name (its own seeded stream, no s.rng draw)
  const m: Merc = {
    id, name: dealt.name, strand: dealt.strand, thrall: !!opts.thrall, ...(opts.captive ? { captive: true } : {}), level: 1, hp: 0, attrs, skills, ...(main ? { main } : {}), // D-1087 point 4, D-1096 point 48: every unit starts at Lv 1, every skill at Lv 1
    battle: battleStates, traits: [...traits, ...combat.styles], injuries: [],
    morale: 0, needs: {}, moraleLevel: 1, persona: '', backstory: backstoryLine(s, id, background, race, held),
    joined: s.week, ticket: opts.ticket ?? null, dropLevel: opts.dropLevel ?? 1,
    orientation: rollOrientation(s.seed, id), // D-1123 (point 436): hashed at the real-life rates, so no s.rng draw moves
    quarters: dealQuarters(s.seed, id), // D-1136: its own Quarters goods, hashed
    // the result never claims a skill the unit lacks (a third battle lean on an old ticket finds no slot: no)
    ...(leans.length ? { leans: leans.map(l => (l.group !== 'Skill' ? l : skills[l.name as SkillName] ? { ...l, got: skills[l.name as SkillName]!.star } : { ...l, hit: false })) } : {}),
    // ui-ai.md: the deals stay on the merc, so the reveal call picks from them (engine/text/ai.ts)
    // D-0466: a lean's skill is outside the deal (a given fact), so the AI's picks never move it
    deal: {
      wild, work: workDeal, workN: work.length - (wild ? 1 : 0), battle: battleDeal as BattleSkill[], battleN: picked.length, workStars, battleStars,
      picked: { work: work.slice(wild ? 1 : 0), battle: [...picked] },
    },
  };
  if (opts.captive) m.obedience = { star: unitStar(m), level: 1, xp: 0 }; // D-1096 point 21: a captive's Obedience starts at Lv 1 (Claude's: at the unit's star); D-1244: a request asks it
  const imp = improvisedAttack(s.seed, m); // D-0631: no combat skill: an improvised attack (hashed, no s.rng draw)
  if (imp) m.improvised = imp;
  // D-0619: the Persona with the AI off (and when the reply's is rejected): the first dealt archetype, hashed (no s.rng draw)
  const arch = unitArchetypes(s.seed, m)[0];
  if (arch) { m.persona = fallbackPersona([arch]); m.archetypes = [arch.name]; }
  applyBodyDeal(s.seed, m); // D-1211, D-1212: body, height, bulge, fur and the Body type, Tall, Short traits (hashed, no s.rng draw)
  m.job = bestSkill(m);     // D-1211: the work pose's trade (set again when the recruit call's work picks land)
  m.hp = maxHp(m);
  if (held) { const k = artKey(m); if (k) m.art = k; } // D-0911: a held unit's image is fixed now and kept, also if it converts to a merc
  return m;
}

/** D-1103 points 538-540, 594-595 (D-1136): a unit's own Quarters goods, `picks` a tier at T2-T4 from each tier's fixed pool, hashed from
 *  the seed and its id (no s.rng draw moves). D-1145: the AI-off path and the fallback; with the AI on the recruit call picks them (text/ai.ts quartersPicked). */
export function dealQuarters(seed: number, id: string): Record<string, string[]> {
  const r = seedRng(hash(`${seed}:${id}:quarters`)), out: Record<string, string[]> = {};
  for (let t = 2; t <= 4; t++) out[t] = shuffle(r, [...quartersPool(t)]).slice(0, LEDGER.quarters.picks);
  return out;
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
    if (founder) { m.traits.unshift({ kind: 'avatar', name: 'Avatar' }); m.title = P.start.avatarTitle; } // D-1103 points 911, 914: the founder is the avatar, with its title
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

// ------------------------------------------------------------ tickets, values, sales (quests.md "Tickets", "The Market")

/**
 * Make an Unknown (D-0304, D-0466): a kind, its quality (the star the board, Inn, Market, drop or rung rolled: the lean budget),
 * a level, its leans dealt from s.rng, and its fallback flavor line (text's ticketLine, from the leans). A unit ticket's star is
 * computed from its leans (a label only); a relic ticket's is the quality itself (D-1237: no leans, its star and Value only). `leans`: given ones
 * on top of the dealt (a Prestige prize's promise); `deal` false: none dealt (a drop shrunk to fit its budget). The quest module calls it for drops, the Inn and the Market; whoever puts it
 * into s.roster.tickets counts tally 'unknown' (a node's or a ware's ticket is not gained until banked or bought).
 */
const isBattleLean = (l: Lean): boolean => l.group === 'Skill' && isBattleSkill(l.name);
export function newTicket(s: GameState, kind: TicketKind, quality: number, level: number, from: Ticket['from'], given: readonly Lean[] = [], deal: boolean | readonly Lean[] = true): Ticket {
  // `deal` an array: the leans already dealt (the Inn's Wanted notice reads them first, innTicket)
  const dealt = Array.isArray(deal) ? deal : !deal || kind === 'relic' ? [] : dealUnitLeans(s.rng, quality); // D-1237: a relic ticket has no leans
  // D-1068: the Kin notice's race and gender leans, given (they win a clash with a dealt one); none when nothing is ticked or out of its scope
  if (kind !== 'relic') given = [...given, ...kinLeans(s, kind, from).filter(l => !given.some(g => g.kind === l.kind))];
  // a given lean (a premium's or prize's promise) wins a clash; a dealt combat-skill lean past the one a unit fights with
  // (newMerc applies at most one, D-0556) is dropped, so every lean on a ticket can apply (D-0466 item 2)
  let nb = given.filter(isBattleLean).length;
  const leans = [...given, ...dealt.filter(l => !given.some(g => g.name === l.name || (g.kind && g.kind === l.kind && l.kind !== 'body')) && (!isBattleLean(l) || nb++ < 1))];
  const star = kind === 'relic' ? quality : unitTicketStar(leans), id = newId(s, 't');
  // the designer (2026-11-20: "all recruits always start at level 1"): a recruit Unknown is Lv 1 from every source (the Inn, a drop,
  // the Market, a prize, an event); the Training Ground's Level lesson raises a new merc. Captives and relics keep the level asked
  const t: Ticket = { id, kind, star, level: kind === 'recruit' ? 1 : level, leans, from, week: s.week, text: ticketLine(s, { id, kind, star, leans }) };
  if (kind === 'relic') t.value = outsideValue(level); // relics.md section 1 (Claude's): a relic ticket outside the loot; the loot sets its budget instead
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

export type SellKind = 'relic' | 'thrall' | 'captive' | 'ticket';
export interface Sellable { kind: SellKind; id: string; name: string; price: number }

/**
 * Everything that sells now, at its price (D-0301, D-0304, loop.md checklist 17; balance.md "Sell floor"): relics (at the Market's half),
 * kept thralls (by level), captives in the pens and met captive Strangers (by best BASE skill, D-0428), and captive and relic Unknowns. Recruit Strangers, mercs and goods never sell. The quest's Market lists these (sell<n>).
 */
export function sellables(s: GameState): Sellable[] {
  const ro = s.roster, out: Sellable[] = [];
  // what a sale takes from the base is named (E-0039 playtest r3: a relic placed in the Garden read like a loose one); D-1179: its holder
  const where = (r: Relic): string => { const u = r.holder ? allUnits(s).find(x => x.id === r.holder) : undefined; return u ? ` (held by ${u.name})` : ''; };
  for (const x of ro.relics) out.push({ kind: 'relic', id: x.id, name: `${x.name} ${starText(x.star)}${where(x)}`, price: marketPrice(x) }); // relics.md section 5: at the Market's half
  // D-1103 point 1234 (the designer: "remove the abilityt o sell thralls. only captives can be sold. trhalls have to be converted to captive
  // first"): no thrall sells; a thrall goes back to the pens (toPens, D-0857) and sells as a captive
  const captives = captiveMarketOpen(s); // D-1068: captives sell once the Captive Market stands
  for (const c of (ro.pens ?? []).filter(() => captives)) out.push({ kind: 'captive', id: c.id, name: `${c.name} ${starText(unitStar(c))} (captive)`, price: marketSale(c) }); // D-1094 point 13: half its price (D-1188: a captive in a conversion sells too; its lesson goes)
  for (const c of ro.met.filter(m => captives && m.captive)) out.push({ kind: 'captive', id: c.id, name: `${c.name} ${starText(unitStar(c))} (met Stranger, a captive if kept)`, price: marketSale(c) });
  // D-1094 point 13 (Claude's): a captive Unknown sells as the captive it holds would, at the Market's half
  for (const t of ro.tickets) if (t.kind === 'relic' || (t.kind === 'captive' && captives)) out.push({ kind: 'ticket', id: t.id, name: ticketShown(t), price: Math.round(ticketValue(t) * P.captives.marketCut) }); // relics.md section 5: a relic Unknown at the Market's half too
  return out;
}

/** Sell one thing for gold, any time, even in debt (D-0291, D-0301). D-1179: a held relic comes off its unit with it. False if it can't sell. */
export function sellThing(s: GameState, kind: SellKind, id: string, ev: GameEvent[]): boolean {
  const it = sellables(s).find(x => x.kind === kind && x.id === id);
  if (!it) return false;
  const ro = s.roster;
  if (kind === 'relic') ro.relics = ro.relics.filter(x => x.id !== id);
  if (kind === 'ticket') ro.tickets = ro.tickets.filter(x => x.id !== id);
  const gone = kind === 'thrall' ? ro.thralls.find(c => c.id === id) : kind === 'captive' ? ro.pens.find(c => c.id === id) : undefined; // D-1121: a met captive never joined: no card
  if (gone) ro.fallen.push(goneCard(s, gone, 'sold'));
  if (kind === 'thrall') {
    if (ro.thralls.some(c => c.id === id)) evictUnit(s, id);
    ro.thralls = ro.thralls.filter(c => c.id !== id);
  }
  if (kind === 'captive') { ro.pens = ro.pens.filter(c => c.id !== id); ro.met = ro.met.filter(c => c.id !== id); dropLessons(s, id); } // D-0428: nothing to evict (no Job, room or relic)
  earnGold(s, it.price);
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
export function buildingTicketOdds(kind: TicketKind, ir: number, given?: number[]): [number, number][] {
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
/** D-1103 point 1499: the best of n rolls of P.roster.ticketOne, as [star, chance] (closed form: P(best <= a star) = P(one roll <= it)^n;
 *  n under 1 counts as 1, so a lone Lv 1 worker gets one plain roll). No rng. */
export function bestOfOdds(n: number): [number, number][] {
  const one = P.roster.ticketOne, tot = one.reduce((a, x) => a + x[1], 0), k = Math.max(1, n);
  let cum = 0, prev = 0;
  return one.map(([st, p]) => { cum += p / tot; const at = Math.pow(Math.min(1, cum), k), q = at - prev; prev = at; return [st, q] as [number, number]; });
}
/** The mean star of a building's ticket at n rolls (the Research screen's key number for the Inn and the Captive Market). */
export const meanTicketStar = (_kind: TicketKind, n: number): number => bestOfOdds(n).reduce((a, [st, p]) => a + st * p, 0);
/** D-1101 point 3: a ticket star drawn (one s.rng draw) at given rarity odds (an event's: its tier's top board difficulty). */
export const drawStarAtOdds = (s: GameState, kind: 'recruit' | 'captive', odds: number[]): number => weighted(s.rng, buildingTicketOdds(kind, 0, odds), x => x[1])[0];
/** D-1103 point 1499: a building's ticket star, the best of n rolls (one s.rng draw on the closed-form odds). */
export const drawTicketStar = (s: GameState, _kind: TicketKind, n: number): number => weighted(s.rng, bestOfOdds(n), x => x[1])[0];
/** D-1099 points 13 to 15: a building's ticket's increased rarity (0.5 = +50%) = P.roster.ticketIrPerWp x its staff's work before
 *  Effectiveness (the workers' W summed, the building's base WP) x its whole Effectiveness (D-1101 point 6: E, 1 at 100%; was its bonus E - 1,
 *  so an unimproved Inn gave +0%; the Prestige-short dimming in). */
export const ticketIr = (s: GameState, building: string): number => {
  if (!s.base.buildings[building]) return 0;
  const w = s.base.wp[building] ?? buildingWp(s, building);
  return P.roster.ticketIrPerWp * Math.max(0, w.wp); // the staff's base WP x the whole E, the Prestige-short dimming in (w.eff = E x its efficiency)
};
/** D-1103 point 1499: a building's rolls this week: its staff's work (base WP x its whole Effectiveness, the Prestige-short dimming in) over a
 *  Lv 1 merc's WP; 0 with no building. Last week's resolved work, else the staff as planned. */
export const ticketRolls = (s: GameState, building: string): number => {
  if (!s.base.buildings[building]) return 0;
  const w = s.base.wp[building] ?? buildingWp(s, building);
  return Math.max(0, w.wp) / (P.roster.mercWp[1] ?? 1);
};
/**
 * D-1103 point 1251 (the designer: "inn should have a T3 upgrade that adds another worker slot -- it works in a special way: instead of
 * summing WP like any other places, each inn worker wp is calculated individually and each gives a recruit. same logic for captive market"):
 * the Inn's (the Captive Market's) tickets this week, one for each worker at work, each at the rarity its own work raises (its share of the
 * building's work: its power over the staff's, x the whole Effectiveness). Last week's resolved work (Wp.each), else the staff as planned.
 */
export const ticketIrs = (s: GameState, building: string): number[] => {
  const b = s.base.buildings[building];
  if (!b) return [];
  const w = s.base.wp[building] ?? buildingWp(s, building);
  const each = w.each ?? (() => { const st = staffOf(s, b, wpCtx(s)); return st.powers.map(p => (st.raw > 0 ? (w.wp * p) / st.raw : 0)); })();
  return each.filter(x => x > 0).map(x => P.roster.ticketIrPerWp * x);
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
/**
 * D-0939; D-1103 point 1325 (the designer: "the TICKET should be rolled first, then, if the ticket has guarantees, one of them is randomly
 * replaced with the target guarantee. if it doesnt have guarantee then you can roll one", and on an example: "the guaranteed 3* smithing is
 * replaced with 3* cooking at 75% chance (the lean chance of the building, higher if upgrades are bought)"): the Wanted notice on an Unknown
 * its building brings, free. `given` is the Unknown as rolled (its guaranteed promise, a prize's leans); one of its Guaranteed skill leans,
 * picked at random, becomes the Wanted skill at that star (its lowest star if higher) at the notice's strength (P.quest.innSeekStrength).
 * None Guaranteed: the Wanted skill is added from its lowest star. One already on the Wanted skill stays as it is.
 */
export function seekLeans(s: GameState, building: string, given: readonly Lean[] = []): Lean[] {
  const k = seekOf(s, building), out = [...given];
  if (!k || out.some(l => l.group === 'Skill' && l.name === k && l.strength === 'guaranteed')) return out;
  const sure = out.map((l, i) => (l.group === 'Skill' && l.strength === 'guaranteed' ? i : -1)).filter(i => i >= 0);
  const at = sure.length > 1 ? pick(s.rng, sure) : sure[0];
  const wanted = (star: number): Lean => ({ group: 'Skill', name: k, star: Math.max(star, minStar(k)), strength: P.quest.innSeekStrength });
  if (at == null) return [...out.filter(l => !(l.group === 'Skill' && l.name === k)), wanted(minStar(k))];
  out[at] = wanted(out[at]!.star ?? minStar(k));
  return out.filter((l, i) => i === at || !(l.group === 'Skill' && l.name === k));
}
export const innLeans = (s: GameState, given: readonly Lean[] = []): Lean[] => seekLeans(s, 'Inn', given);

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
  // D-1103 point 1325: the Wanted skill takes the place of the Unknown's guaranteed skill, at its star
  if (seekOpen(s, building)) out.push(k ? `Wanted notice: looking for ${k}. Each ${noun}'s guaranteed skill becomes ${k} at the same star, ${timesText(q.innSeekStrength)}; free.` : `Wanted notice: not looking for a skill. Name one and each ${noun}'s guaranteed skill becomes it at the same star, ${timesText(q.innSeekStrength)}; free.`);
  if (kb && kinOpen(s, building)) {
    const races = !!s.factions?.blueprints.some(b => b.startsWith('race:')), w = kinWords(s, building), kin = kinOf(s, building), scope = kin.all ? `every ${noun} Unknown` : `${building === 'Inn' ? 'the Inn\'s recruits' : `the ${building}'s captives`} only`;
    out.push(w ? `Kin notice: looking for ${w}, on ${scope}. Each ticked kind is a lean ${timesText(kinStrength(s, building))}; several ticked, each as likely. Free.` : `Kin notice: nothing ticked. Tick ${races ? 'races and genders' : 'genders'} and each ${noun} leans to them ${timesText(kinStrength(s, building))}, free.${races ? '' : ' A race joins once its faction sends its search blueprint (the Embassy).'}`);
  }
  return out;
}
export const innLooks = (s: GameState): string[] => looksLines(s, 'Inn');
/**
 * The Inn's recruit ticket (D-1095; D-0939): its star from the loot odds at the Inn's Effectiveness (buildingTicketOdds), one Guaranteed
 * lean at that star making it that star (as a loot ticket, Claude's), the notices' leans on top (the Kin notice's are newTicket's, D-1068).
 * Made at the End week click on the prepared week (D-0721), so its leans are fixed there.
 */
export function innTicket(s: GameState, n = ticketRolls(s, 'Inn')): Ticket { // point 1499: one a week, the best of its rolls
  const star = drawTicketStar(s, 'recruit', n);
  return newTicket(s, 'recruit', star, 1, 'inn', innLeans(s, star >= 1.5 ? [promiseLean(s.rng, star)] : []), false);
}
/** D-1068: the Captive Market stands: it opens selling captives. */
export const captiveMarketOpen = (s: GameState): boolean => !!s.base.buildings[CAPTIVE_MARKET];
/**
 * D-1095 (the designer: "captive market should just be same with Inn: no gold cost, and just give you a ticket each week"): a staffed
 * Captive Market's captive ticket, as the Inn's recruit (its Effectiveness the increased rarity), its Wanted notice's lean; only once the
 * pens stand (a captive needs a pen). The buy step is gone. null when it gives none.
 */
export function captiveMarketTicket(s: GameState, n = ticketRolls(s, CAPTIVE_MARKET)): Ticket | null {
  if (buildingOutput(s, CAPTIVE_MARKET) <= 0 || !pensOpen(s)) return null;
  const star = drawTicketStar(s, 'captive', n);
  return newTicket(s, 'captive', star, 1, 'captiveMarket', seekLeans(s, CAPTIVE_MARKET, star >= 1.5 ? [promiseLean(s.rng, star)] : []), false);
}
/** D-1103 point 1499: the Captive Market's ticket this week, at most one, the best of its rolls (none before the pens). */
export const captiveMarketTickets = (s: GameState): Ticket[] => { const t = pensOpen(s) ? captiveMarketTicket(s) : null; return t ? [t] : []; };
/** A star row's mean quality star (rowStar's draw read as its expectation, no rng): the Research screen's Inn and Market key number. */
export function rowMeanStar(steps: number, rows: number[][] = P.quest.innRows): number {
  const row = starRow(steps, rows);
  const w = row.reduce((a, x) => a + x, 0);
  return w > 0 ? row.reduce((a, x, i) => a + (1 + 0.5 * i) * x, 0) / w : 1;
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
  const m = newMerc(s, { captive: t.kind === 'captive', leans: t.leans ?? [], ticket: t.text, dropLevel: t.kind === 'recruit' ? 1 : t.level, id: `${t.kind === 'captive' ? 'c' : 'm'}${idNum(t.id) || t.id}`, rng: seedRng(hash(`${s.seed}:${t.id}:unit`)), ...(f ? { favour: { traits: f.traits, backgrounds: f.backgrounds } } : {}) });
  m.origin = ticketOrigin(t); // D-1103 point 1236: set before its recruit call, which reads where it was found
  return m;
}
/** D-1121, D-1103 point 1236: where a unit's Unknown came from: its source, week, and a quest's place or a faction's id. */
export const ticketOrigin = (t: Ticket): NonNullable<Merc['origin']> => ({ from: t.from, week: t.week, ...(t.where ? { where: t.where } : {}), ...(t.faction ? { faction: t.faction } : {}) });

/**
 * D-0720, D-0721 part 3: a unit ticket that is now the player's or sure to be (it joins the Unknowns: the Inn, an event, a Prestige
 * prize, a Market buy; or the squad departs carrying it as a drop): its recruit is rolled now and kept hidden by the ticket's id, and
 * its AI calls (the recruit, then its abilities) are asked now, so the reveal shows a finished recruit. A relic: nothing (its
 * call stays at the reveal). Once only per ticket.
 */
export function prepareUnit(s: GameState, t: Ticket): void {
  if (t.kind === 'relic' || s.roster.hidden?.[t.id]) return;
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
 * Meet or Identify one Unknown: a recruit or a captive ticket's Stranger waits in roster.met; a relic ticket is identified into a
 * finished relic, loose in the stock (D-1178). D-0466: the leans roll first and the result lists each as given with its roll.
 */
function reveal(s: GameState, t: Ticket, ev: GameEvent[], no: number): void {
  const ro = s.roster;
  ro.tickets = ro.tickets.filter(x => x.id !== t.id);
  let result: string, star: number;
  if (t.kind === 'recruit' || t.kind === 'captive') {
    // D-0721 part 3: the recruit rolled when the ticket became the player's (its AI calls asked then); none: rolled now, the same dice
    const ready = ro.hidden?.[t.id], m = ready ?? ticketUnit(s, t); // D-0428: a captive, kept into a pen
    if (ready) delete ro.hidden![t.id];
    m.origin = ticketOrigin(t); // D-1121: where it came from (the chronicle's joined and captured entries)
    m.metWeek = s.report?.week === s.week ? s.week + 1 : s.week; // D-0605: met after this week resolved (the Reward, the report): its wait starts next week
    ro.met.push(m);
    if (!ready) recruitRequest(s, m, false); // ui-ai.md: one reveal call per ticket (asked at the reveal: its facts frozen from now, D-0721)
    star = unitStar(m);
    result = `${m.name} ${starText(star)}: ${unitSummary(m)} · leans ${leanResultsText(m.leans)}`;
  } else {
    const g = newRelic(s, t.star, t.value ?? outsideValue(t.level), t.text); // D-1237: a relic ticket carries its star and Value only
    g.found = { week: s.week };
    tally(s, 'identify');
    star = g.star;
    result = `${g.name} ${relicLine(g)}`;
  }
  const ref = t.kind === 'relic' ? ro.relics.at(-1)!.id : ro.met.at(-1)!.id;
  ev.push({ t: 'reveal', ticket: t.id, kind: t.kind, result, text: `${t.kind === 'recruit' || t.kind === 'captive' ? 'Met' : 'Identified'} ${ticketShown(t)} → ${result}`, no, star: t.star, level: t.level, leans: t.leans ?? [], ref });
  // D-0426 item 4: a rare reveal (a high-star recruit, captive or relic) gets its moment in both UIs
  if (rareReveal(t.kind, star)) pushFind(ev, 'reveal', t.kind, star, ref, result);
}

// ------------------------------------------------------------ art (D-0327)

/** The unit's highest-star skill, battle and work alike; ties go to the skill listed first in ALL_SKILLS (D-0327). `skip`: skills left out. */
export function topSkill(m: Pick<Merc, 'skills'>, skip?: ReadonlySet<SkillName>, tieKey?: string): SkillName | null {
  const ks = ALL_SKILLS.filter(k => m.skills[k] && !skip?.has(k));
  if (!ks.length) return null;
  const top = Math.max(...ks.map(k => m.skills[k]!.star)), ties = ks.filter(k => m.skills[k]!.star === top);
  // D-1103 point 1200: skills tied at the top star: the main skill is one of them at random (hashed on tieKey, so no s.rng draw moves); without a key, the first
  return tieKey && ties.length > 1 ? ties[hash(tieKey) % ties.length]! : ties[0]!;
}
/** The key a unit's main-skill tie is dealt on (D-1103 point 1200). */
export const mainTieKey = (seed: number, id: string): string => `${seed}:${id}:main`;
/** Skills whose art row is not made yet: the sheet falls back to the unit's next-highest skill. Empty since Berserk's 12 sheets landed (E-0041). */
export const ART_PENDING: ReadonlySet<SkillName> = new Set<SkillName>();
/** D-0818, E-0354: each of the four human races has its own sheets. */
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
/** D-1250: art follows the fighting class when the unit's main skill is combat. Older style traits can lack a class tag. */
export function fightingArt(m: Pick<Merc, 'traits'> & Partial<Pick<Merc, 'battle'>>, top: SkillName | null) {
  if (!top || !isBattleSkill(top)) return undefined;
  const attack = m.battle?.[0];
  const skill = attack?.skill ?? top;
  const styles = m.traits.filter(t => t.kind === 'style' && FIGHT_STYLES[skill].includes(t.name));
  const style = styles.find(t => t.skill === skill) ?? styles.find(t => !t.skill);
  return { skill, style: style?.name, type: attack?.type };
}
/** D-0327: the fixed-set sheet a merc or thrall shows, "<race>-<gender>/<skill slug>" ("orc-woman/two-handed"), from its top skill
 * that has art (ART_PENDING left out); a combat skill's by its style trait (D-0561 item 13, D-0584); null while its race, gender or skills are
 * not known (the GUI keeps the silhouette). */
export function artKey(m: Pick<Merc, 'skills' | 'traits'> & { battle?: Merc['battle'], art?: string, thrall?: boolean, captive?: boolean, main?: SkillName }): string | null {
  if (m.art) return m.art; // D-0911: a held unit's art is fixed when it is made
  const race = ART_RACE[m.traits.find(t => t.kind === 'race')?.name as Race], gender = m.traits.find(t => t.kind === 'gender')?.name, top = mainSkill(m); // D-1103 point 1019
  if (!race || !gender || !top) return null;
  // D-0861: a captive or thrall shows the thrall set, one sheet per race, gender and top skill, a combat skill by its class only
  if (m.thrall || m.captive) return `${race}-${gender}/thrall-${isBattleSkill(top) ? (m.battle?.[0]?.skill ?? top).toLowerCase() : slug(top)}`;
  const fight = fightingArt(m, top);
  const art = fight
    ? styleArt(fight.style, fight.skill, race) ?? CLASS_ART[fight.skill === 'Magic' ? fight.type ?? 'Fire' : fight.skill] ?? 'single-weapon'
    : slug(top);
  return `${race}-${gender}/${art}`;
}

// ------------------------------------------------------------ short text summaries (labels and event lines)

/** A unit's attack in words: "Bone Splitter (Melee, Cleave)"; D-0631: an improvised one "Pick Jab (Melee, Cleave; improvised, Mining, −50%)". */
export function abilityText(m: Merc): string {
  const b = attackOf(m);
  return !b ? 'no attack' : `${b.name} (${b.skill}, ${FOE_ABILITIES[b.ability]?.name ?? b.ability}${m.battle.length ? '' : `; improvised, ${improvisedSkill(m)}, −${Math.round((1 - P.fight.improvised) * 100)}%`})`;
}
/** A unit's attributes in words: D-0325, an attribute scales every skill it pairs with (±5% a point from 10, D-0346), so the keep /
 * hire choice shows them (E-0039 playtest r5); D-0457: one decimal. */
export const attrsText = (m: Merc): string => ATTRS.map(a => `${a} ${tenths(attrTenths(m, a))}`).join(' ');
export const unitSummary = (m: Merc): string => {
  const top = Object.entries(m.skills).filter(([, v]) => v!.star > 1).sort((a, b) => b[1]!.star - a[1]!.star).map(([k, v]) => `${k} ${starText(v!.star)}`);
  return `${m.thrall ? 'thrall' : m.captive ? 'captive' : 'recruit'}; ${abilityText(m)}; ${top.join(', ') || 'no starred skill'}; ${attrsText(m)}`;
};
export const relicSummary = (x: Relic): string => `${x.type}${x.subtype ? ` (${x.subtype})` : ''}, ${relicLine(x)}`; // D-1237: its star, Value and mods

// ------------------------------------------------------------ skill XP (D-1094 point 33: the level follows the top skill)

/**
 * D-0390: a skill whose bar waited on support levels once Morale (Terror) has caught up; a skill at its top keeps one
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
      recordSkillMilestone(m, k, sk.level);
      ev.push({ t: 'skillUp', unit: m.id, skill: k, level: sk.level, text: `${m.name}'s ${k} reaches ${sk.level}.` });
    }
    if (sk.level === top) sk.xp = Math.min(sk.xp, skillXpNeed(sk.level) * P.roster.xpBank);
  }
  syncLevel(m, ev);
}

/** D-0298: the share of XP a level takes: full below the star cap, cut for the 1st, 2nd, 3rd+ level past it. */
const skillRate = (star: number, lv: number): number => { const c = P.roster.pastCapXp, past = lv - starCap(star); return past >= 0 ? c[Math.min(past, c.length - 1)]! : 1; }; // point 1597: 0.1, 0.03, 0.01, 0.003, then 0.001

/**
 * D-1158 (D-1103 point 644): a skill's level cap now: the lower of what Morale (Terror) lets it reach (skillTop) and its star's
 * soft cap (starCap; 5★ none). The designer: "also i said morale cap, should have been skill elve cap (the minimum b/w morale cap and soft cap)".
 */
export const skillLevelCap = (m: Merc, skill: string): number => { const sk = skillStateOf(m, skill); return sk ? Math.min(skillTop(m, skill), starCap(sk.star)) : 0; };
/** D-1158: the levels a skill sits under its level cap (0 at or past it). */
export const skillHeadroom = (m: Merc, skill: string): number => { const sk = skillStateOf(m, skill); return sk ? Math.max(0, skillLevelCap(m, skill) - sk.level) : 0; };
/**
 * D-1158: the Job and quest XP multiplier at `h` levels of headroom: x1 at h <= 1 (the key table's weeks at a level are the pace with the cap
 * one level above: "that should ONLy be true if the morale cap is like only 1 away"), then 1 + perLevel x (h - 1), at most max
 * (P.roster.xpHeadroom, Claude's numbers, kept under a lesson's week: "we still want training grounds etc to be useful, so dont overdo it").
 */
export const boostAt = (h: number): number => { const x = P.roster.xpHeadroom; return h <= 1 ? 1 : Math.min(x.max, 1 + x.perLevel * (h - 1)); };
/** D-1158: the boost a skill's Job and quest XP gets now (Obedience, trained by lessons only: none). */
export const skillXpBoost = (m: Merc, skill: string): number => (skill === OBEDIENCE ? 1 : boostAt(skillHeadroom(m, skill)));
/** D-1158, for the screens: "XP x2 (3 levels under its cap, Lv 6)" when the boost applies to the skill (the top skill by default), else "". */
export function xpBoostText(m: Merc, skill: string | null = topSkillOf(m)): string {
  const b = skill ? skillXpBoost(m, skill) : 1;
  return b > 1 && skill ? `XP x${round1(b)} (${skillHeadroom(m, skill)} levels under its cap, Lv ${skillLevelCap(m, skill)})` : '';
}

/** D-0405: a skill's BASE level, the permanent XP-earned level before attributes and caps (training goals and teaching read this). 0 if not held. */
export const baseLevel = (m: Merc, skill: string): number => skillStateOf(m, skill)?.level ?? 0;
/** D-0390: the highest level a skill can be trained to now (what Morale or Terror supports; a captive: the top level), and why. */
export const skillCap = (m: Merc, skill?: string): number => skillTop(m, skill);
export function skillCapWhy(m: Merc, skill?: string): string {
  const top = skillTop(m, skill), stat = m.thrall ? 'Terror' : 'Morale';
  if (top >= P.roster.topLevel) return `${stat} ${round1(m.morale)} supports every level`; // point 1319
  return `${stat} ${round1(m.morale)} supports Lv ${top}`;
}
/** D-0405: the raw XP (before the star-cap cut) that takes a skill from where it stands to `goal`; 0 if it is there. */
export function skillXpToReach(m: Merc, skill: string, goal: number): number {
  const sk = skillStateOf(m, skill);
  if (!sk) return 0;
  let raw = 0;
  for (let lv = sk.level; lv < Math.min(goal, P.roster.topLevel); lv++) raw += Math.max(0, skillXpNeed(lv) - (lv === sk.level ? sk.xp : 0)) / skillRate(sk.star, lv);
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
 * Skill XP (D-0298, D-0308). Past the star cap it falls: ×0.1 toward the first level past it, then ×0.03, ×0.01, ×0.003, and ×0.001
 * from the fifth on (D-1103 point 1597); the XP a level needs past Lv 20 (skillXpNeed) stacks on it. D-0390: the bar holds one level's worth at the skill's top
 * and takes no more; a skill above what Morale (Terror) supports gains nothing until support catches up. D-1094 point 33:
 * a skill that passes every other raises the unit's level (syncLevel). `skill` may be OBEDIENCE (a captive's, D-1244).
 */
export function gainSkillXp(m: Merc, skill: string, amount: number, ev: GameEvent[], why?: SkillXpWhy, boosted = false): void {
  const sk = skillStateOf(m, skill);
  if (amount <= 0) return;
  // D-1020: a check taken in a skill the unit does not hold trains nothing; said, so the player sees why
  if (!sk) { ev.push({ t: 'skillXp', unit: m.id, skill, gained: 0, level: 0, xp: 0, need: null, ...(why ? { why } : {}), stop: 'not learned', text: `${m.name}'s ${skill} no XP: not learned.` }); return; }
  const top = skillTop(m, skill), max = P.roster.topLevel;
  // D-1020: every gain is an event, the ones that come to nothing too, with the stop in the player's words
  let got = 0, slowed = false, fast = 1;
  const say = (stop?: string): void => {
    const need = sk.level >= max ? null : skillXpNeed(sk.level), bar = need == null ? `Lv ${sk.level}` : `Lv ${sk.level}, ${Math.round(sk.xp)}/${need}`;
    ev.push({ t: 'skillXp', unit: m.id, skill, gained: got, level: sk.level, xp: sk.xp, need, ...(why ? { why } : {}), ...(slowed ? { slowed } : {}), ...(stop ? { stop } : {}),
      text: `${m.name}'s ${skill} ${got > 0 ? `+${round1(got)} XP` : 'no XP'} (${bar})${fast > 1 && got > 0 ? `, x${round1(fast)} under its cap` : ''}${slowed ? ', slowed past its ★ cap' : ''}${stop ? `: ${stop}` : ''}.` });
  };
  const stopWhy = (): string => `${m.thrall ? 'Terror' : 'Morale'} supports ${levelWords(top)}`;
  if (sk.level >= max) return say('the highest level there is');
  if (sk.level > top) return say(stopWhy()); // D-0390: earned above support: no XP accrues
  // D-1158: a Job's or a quest's XP (`boosted`) goes at boostAt(the level cap - the level) on each level it fills, so a carry slows as it
  // nears the cap; a level past the star cap keeps its cut alone (h is 0 there)
  const cap = Math.min(top, starCap(sk.star)), rate = (lv: number): number => { const c = skillRate(sk.star, lv); return c < 1 ? c : boosted && skill !== OBEDIENCE ? boostAt(cap - lv) : 1; };
  // each level's XP is taken at that level's rate, so a carry never crosses the star cap at the full rate
  let raw = amount;
  while (raw > 0 && sk.level < top) {
    const c = rate(sk.level), need = skillXpNeed(sk.level) - sk.xp;
    if (c < 1) slowed = true;
    if (c > 1) fast = Math.max(fast, c);
    if (raw * c < need) { sk.xp += raw * c; got += raw * c; say(); syncLevel(m, ev); return; }
    raw -= need / c;
    got += need;
    sk.xp = 0;
    sk.level++;
    recordSkillMilestone(m, skill, sk.level);
    ev.push({ t: 'skillUp', unit: m.id, skill, level: sk.level, text: `${m.name}'s ${skill} reaches ${sk.level}.` });
  }
  if (raw > 0) {
    const was = sk.xp, room = skillXpNeed(sk.level) * P.roster.xpBank;
    if (rate(sk.level) < 1) slowed = true;
    if (rate(sk.level) > 1) fast = Math.max(fast, rate(sk.level));
    sk.xp = Math.min(sk.xp + raw * rate(sk.level), room); // D-0390: at its top it holds one level's XP
    got += sk.xp - was;
    say(sk.xp >= room - 1e-9 ? `bar full, ${stopWhy()}` : undefined);
  } else say();
  syncLevel(m, ev);
}

// ------------------------------------------------------------ choices and commands

const unitNo = (s: GameState, m: Merc): string => (m.thrall ? `th${s.roster.thralls.indexOf(m) + 1}` : `${s.roster.mercs.indexOf(m) + 1}`);
const KIND_VERB: Record<TicketKind, string> = { recruit: 'Meet', captive: 'Meet', relic: 'Identify' };

/** Choices on the roster, merc, unknowns, reward and pens screens (ids: rv hire keep pass dm; the pens' cpt cpx cup, captives.ts; the merc card's su<k>, starup.ts). */
export function rosterChoices(s: GameState): Choice[] {
  const out: Choice[] = [...toPensChoices(s), ...starUpChoices(s)], sc = s.screen.name, ro = s.roster, plan = s.phase === 'plan';
  if (plan && sc === 'merc') {
    const m = findUnit(s, s.screen.id ?? '');
    if (m && !isAvatar(m)) { // D-1103 point 904: the avatar is never dismissed
      out.push({ id: 'dm', label: `Dismiss ${m.name} for good`, group: 'dismiss', cmd: { t: 'dismiss', unit: m.id } });
    }
  }
  // D-1215: a finished regenerate waits beside the old art until the player keeps one (a captive's too). D-1103 point 919: on every
  // screen and phase, so the popup card (point 913) and a card opened mid-quest can keep it (the designer: "why the "keep new" and
  // "keep old" buttons greyed out?")
  for (const u of [...allUnits(s), ...s.roster.pens]) if (u.artNew) {
    out.push({ id: `artn-${u.id}`, label: `Keep new art: ${u.name}`, group: 'art', cmd: { t: 'artKeep', merc: u.id, keep: 'new' } });
    out.push({ id: `arto-${u.id}`, label: `Keep old art: ${u.name}`, group: 'art', cmd: { t: 'artKeep', merc: u.id, keep: 'old' } });
  }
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
      // D-1103 point 756 (the designer: "instead of let go for captives, have a "sell" option"): a captive that sells is sold, never let
      // go (the Unknowns screen lists its sale with every other; the Reward screen lists it here); Let go stays while nothing buys it
      const sale = m.captive ? sellables(s).find(x => x.kind === 'captive' && x.id === m.id) : undefined;
      if (sale && s.phase === 'reward') out.push({ id: `sell${n}`, label: `Sell ${sale.name} for ${sale.price} gold`, group: 'sell', cmd: { t: 'sell', kind: 'captive', id: m.id }, preview: { price: sale.price } });
      if (!sale) out.push({ id: `pass${n}`, label: `Let ${m.name} go`, group: 'met', cmd: { t: 'pass', unit: m.id } });
    });
    // D-0595 (designer: "a button that leads directly to buying new room (its a link, not buy from there)"): a Stranger waits with
    // no room (no pen): a link to where one is bought. Plan only: the Reward screen has no base to open
    if (plan && ro.met.some(m => !m.captive) && freeRooms(s) <= 0 && s.base.buildings.Dormitory) out.push({ id: 'toroom', label: 'Go to the Dormitory (buy a room there)', group: 'fix', cmd: { t: 'open', screen: 'dorm' } });
    if (plan && ro.met.some(m => m.captive) && freePens(s) <= 0 && s.base.buildings[PENS]) out.push({ id: 'topen', label: `Go to the ${PENS} (raise it for more pens)`, group: 'fix', cmd: { t: 'open', screen: 'cells' } });
  }
  // D-1102 point 6: the Market no longer reveals the Unknowns (was X2's multi-pull there); they open on the Unknowns screen
  return out;
}

/** A unit on the roster (merc, thrall) or in the pens (captive). */
const rosterUnit = (s: GameState, id: string): Merc | undefined => findUnit(s, id) ?? s.roster.pens.find(x => x.id === id);

/** Apply a RosterCommand (already checked against choices()). */
export function applyRosterCommand(s: GameState, cmd: RosterCommand, ev: GameEvent[]): void {
  const ro = s.roster;
  switch (cmd.t) {
    case 'dismiss': {
      const u = findUnit(s, cmd.unit);
      if (!u) return err(ev, 'No such unit.');
      if (isAvatar(u)) return err(ev, `${u.name} is your avatar and never leaves.`);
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
      if (freeRooms(s) <= 0) return err(ev, 'No free Dormitory bed.'); // D-0300
      const over = manpowerWarn(s, 'merc'); // D-0839: the overall manpower limit blocks nothing; the hire's line says what going over costs
      ro.met = ro.met.filter(x => x.id !== m.id);
      m.joined = s.week;
      ro.mercs.push(m);
      houseUnit(s, m.id, false);
      tally(s, 'hire');
      ev.push({ t: 'hire', unit: m.id, text: `Hired ${m.name}.${over ? ` ${over}` : ''}` }); // D-0327: its art is the fixed set's (artKey), no image call
      return;
    }
    case 'toPens': return applyToPens(s, cmd, ev); // D-0857 point 1
    case 'pass': {
      const m = ro.met.find(x => x.id === cmd.unit);
      if (!m) return err(ev, 'No such Stranger.');
      ro.met = ro.met.filter(x => x.id !== m.id); // mercs.md Open details: passing leaves nothing
      ev.push({ t: 'pass', unit: m.id, text: `${m.name} goes on their way.` });
      return;
    }
    case 'starUp': return applyStarUp(s, cmd, ev); // D-0474
    // D-1103 point 1446: the talk with a unit on the roster (a merc or a thrall; never the avatar, who is the player speaking)
    case 'chat': case 'chatSet': case 'chatClear': case 'chatEdit': case 'chatDelete': {
      const m = allUnits(s).find(u => u.id === cmd.unit);
      if (!m) return err(ev, 'No such unit.');
      if (isAvatar(m)) return err(ev, `${m.name} is you: talk with someone else.`);
      const c = (m.chat ??= { lines: [] });
      if (cmd.t === 'chatClear') { c.lines = []; c.rev = (c.rev ?? 0) + 1; s.ai.requests = s.ai.requests.filter(r => r.kind !== 'chat' || r.ref !== m.id); return; }
      // D-1103 point 1545 (the designer: "in the chat, allow to edit/delete previous chats"): any line, the player's or the unit's, rewritten
      // or taken out; the talk the next reply reads is the edited one, so a reply still being written for the old talk is dropped
      if (cmd.t === 'chatEdit' || cmd.t === 'chatDelete') {
        const l = c.lines[cmd.at];
        if (!l || !Number.isInteger(cmd.at)) return err(ev, 'No such line.');
        if (cmd.t === 'chatDelete') c.lines.splice(cmd.at, 1);
        else { const x = cmd.text.replace(/\s+/g, ' ').trim().slice(0, l.by === 'you' ? P.ai.chatChars : P.ai.chatReplyChars); if (!x) return err(ev, 'An empty line: delete it instead.'); l.text = x; }
        c.rev = (c.rev ?? 0) + 1;
        s.ai.requests = s.ai.requests.filter(r => r.kind !== 'chat' || r.ref !== m.id);
        return;
      }
      if (cmd.t === 'chatSet') {
        if (cmd.context !== undefined) { const x = cmd.context.trim().slice(0, 600); if (x) c.context = x; else delete c.context; }
        if (cmd.memory !== undefined && Number.isFinite(cmd.memory)) { const [lo, hi] = P.ai.chatMemoryRange; c.memory = Math.round(Math.min(hi, Math.max(lo, cmd.memory))); }
        return;
      }
      // D-1103 point 1456 (the designer: "the chat: allows to also write ACTIOn instead of dilaogue. e.g., \"touch his cheeks\""): a deed, stored between asterisks
      const said = cmd.text.replace(/\s+/g, ' ').trim().slice(0, P.ai.chatChars), bare = said.replace(/^\*+|\*+$/g, '').trim();
      const text = cmd.act && bare ? `*${bare}*` : said;
      s.ai.requests = s.ai.requests.filter(r => r.kind !== 'chat' || r.ref !== m.id); // a newer line asks afresh
      // D-1103 point 1453 (the designer: "in chat should allow to enter with blank text, meaning just ask the other character to continue
      // talking / doing action"): an empty line stores nothing and asks the unit to go on
      if (text) { c.lines.push({ by: 'you', text, week: s.week }); if (c.lines.length > P.ai.chatKeep) c.lines.splice(0, c.lines.length - P.ai.chatKeep); }
      chatRequest(s, m, !text);
      return;
    }
    // D-1216: edits on any unit on the roster or in the pens; D-1215: the regenerate's art and the player's keep
    case 'epithet': {
      const m = rosterUnit(s, cmd.merc);
      return m ? editEpithet(s, m, cmd, ev) : err(ev, 'No such unit.');
    }
    case 'edit': {
      const m = rosterUnit(s, cmd.merc);
      if (!m) return err(ev, 'No such unit.');
      const was = cmd.field === 'disposition' ? dispositionOf(m) : '';
      applyEdit(m, cmd.field, cmd.value, ev);
      // D-1103 point 1388: a new disposition drops the thrall's AI-written lines (its new pool speaks meanwhile; the player's edited lines stay) and asks for new ones
      if (was && dispositionOf(m) !== was) { dropAiLines(m); if (becomingThrall(s, m)) thrallRequest(s, m); else s.ai.requests = s.ai.requests.filter(r => r.kind !== 'thrall' || r.ref !== m.id); }
      return;
    }
    case 'artDrawn': return applyArtDrawn(rosterUnit(s, cmd.merc), cmd.look, cmd.art, ev);
    case 'artKeep': return applyArtKeep(rosterUnit(s, cmd.merc), cmd.keep, ev);
    case 'lookWritten': return applyLookWritten(rosterUnit(s, cmd.merc), cmd.edits, ev); // D-1103 point 1083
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
  evictUnit(s, id);
  ro.mercs = ro.mercs.filter(x => x.id !== id);
  ro.thralls = ro.thralls.filter(x => x.id !== id);
  s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== id);
  ro.fallen.push(goneCard(s, m, cause));
  tally(s, cause === 'dismissed' ? 'dismiss' : 'leave');
  ev.push(cause === 'hunger' ? { t: 'leave', unit: id, text: `${m.name} leaves for good: Food was short ${m.hunger ?? P.food.leaveAt} weeks in a row.` }
    : cause === 'thirst' ? { t: 'leave', unit: id, text: `${m.name} leaves for good: Drink was short ${m.thirst ?? P.food.leaveAt} weeks in a row.` }
    : { t: 'dismiss', unit: id, text: `${m.name} is dismissed and leaves for good.` });
  if (s.screen.name === 'merc' && s.screen.id === id) s.screen = { name: s.screen.from ?? 'base' };
}

/**
 * D-1127 (D-1103 point 482): a captive or thrall whose escape attempt was not stopped is gone for good (the one event that can cost a
 * unit): out of the pens (its lessons with it) or out of its Job and room; its card kept. False when it is no longer held.
 */
/** D-1103 point 1080: a captive or thrall breaks out (its escape card dealt): it leaves its lessons, its Job and the squad at once; while
 *  the card is up no choice or command touches it (engine index escapingIds); caught, it is back as it was, with no work set. */
export function breakOut(s: GameState, id: string): void {
  dropLessons(s, id);
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== id);
  s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== id);
}
export function escapeUnit(s: GameState, id: string, ev: GameEvent[]): boolean {
  const ro = s.roster, c = ro.pens.find(x => x.id === id), th = ro.thralls.find(x => x.id === id), m = c ?? th;
  if (!m) return false;
  ro.fallen.push(goneCard(s, m, 'escaped'));
  if (th) { evictUnit(s, id); ro.thralls = ro.thralls.filter(x => x.id !== id); s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== id); }
  if (c) { ro.pens = ro.pens.filter(x => x.id !== id); dropLessons(s, id); }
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
 * - Work: a week of a Job gives the skill it works (the Job's, or the line's: a Trainer's taught skill
 *   order) organicXp at the unit's level: the bar at that level / the key table's weeks there. Patients rest: none (Claude's reading).
 * - A lesson (the Training Ground's, the Training Pit's): P.training.xpPerWp a point of its Trainer's work, never past the lesson's goal
 *   (`w.target`, already held to the Trainer's level); the trainee may be a captive in the pens.
 * - Quest: each surviving goer questWeeks(difficulty) weeks of organic XP x the share of the line passed (all on a win), split evenly over
 *   the skills it used (fights and checks; Claude's: one that used none puts it on its attack's skill).
 * D-0390: the bar holds one full bar and takes no more; a skill above what Morale (Terror) supports gains nothing.
 * D-1158 (D-1103 point 644): Work and quest XP are read at the SKILL's own level (its bar over the key table's weeks there; was the
 * unit's level, so a low skill on a high merc crawled: the designer's Lv 1 Cooking at +0.4) and go at boostAt(its level cap - its level),
 * x1 with the cap one level up, faster below; lessons keep their
 * own rate (a Trainer's work, its goal and its preview, lessonWeeks; Claude's choice).
 */
export function weeklyXp(s: GameState, work: WorkLine[], questRan: boolean, ev: GameEvent[]): void {
  const unitOf = (id: string): Merc | undefined => findUnit(s, id) ?? s.roster.pens?.find(c => c.id === id);
  for (const w of work) {
    const m = unitOf(w.unit);
    if (!m) continue;
    if (w.note === 'convert') continue; // D-1244: a captive in its conversion learns nothing (its Trainer's line carries the Job XP)
    if (w.note === 'lesson') {
      if (w.skill && skillStateOf(m, w.skill)) gainSkillXp(m, w.skill, Math.min(P.training.xpPerWp * w.wp, skillXpToReach(m, w.skill, w.target ?? P.roster.topLevel)), ev, m.captive || m.thrall ? 'pit' : 'lesson');
      continue;
    }
    const job = JOBS[w.building]?.find(j => j.name === w.job);
    if (job?.kind === 'patient' || job?.kind === 'trainee') continue;
    const k = (w.skill && m.skills[w.skill as SkillName] ? w.skill as SkillName : null) ?? job?.skill ?? null; // a Trainer's taught one
    if (k) gainSkillXp(m, k, organicXp(m.skills[k]?.level ?? m.level), ev, 'work', true); // D-1158: the skill's own level, x its headroom
  }
  const run = s.quest.run;
  if (questRan && run) {
    const q = run.quest, share = run.result === 'win' ? 1 : Math.min(1, run.at / Math.max(1, q.nodes.length));
    for (const id of run.squad) {
      const m = unitOf(id); // D-1103 point 1373 (the designer: "thralls dont get combat xp?"): a thrall in the squad too (point 1247), was the mercs alone
      if (!m) continue;
      const used = [...new Set((run.skillUse[id] ?? []).map(u => u.replace(/^fight:/, '')))] as SkillName[];
      const ks = used.length ? used : [attackOf(m)?.skill ?? bestSkill(m)];
      // D-1158: each skill's share read at its own level (before any of the gains), x its headroom
      const xp = Object.fromEntries(ks.map(k => [k, questWeeks(q.difficulty) * organicXp(m.skills[k]?.level ?? m.level) * share / ks.length]));
      for (const k of ks) gainSkillXp(m, k, xp[k]!, ev, isBattleSkill(k) || (run.skillUse[id] ?? []).includes(`fight:${k}`) ? 'fight' : 'check', true);
    }
  }
  // D-0390: a skill whose bar waited on support levels now that Morale has caught up
  for (const m of [...allUnits(s), ...(s.roster.pens ?? [])]) settleSkills(m, ev);
}

/**
 * D-1103 point 1422: a unit just laid up (its third injury) leaves every Job but a Patient bed, its lessons and the planned squad; with a
 * free Patient bed in the Infirmary it takes it (it heals the worst injury first).
 */
function layUp(s: GameState, m: Merc): void {
  for (const b of Object.values(s.base.buildings)) b.jobs.forEach((j, k) => { if (JOBS[b.name]?.[k]?.kind !== 'patient') j.workers = j.workers.filter(w => w !== m.id); });
  dropLessons(s, m.id);
  s.quest.plan.squad = s.quest.plan.squad.filter(u => u !== m.id);
  const inf = s.base.buildings.Infirmary, k = (JOBS.Infirmary ?? []).findIndex(j => j.kind === 'patient');
  if (inf && k >= 0 && !jobOf(s, m.id)) {
    const slots = activeSlots(activeNodes(s, inf), k, 'Infirmary');
    if (inf.jobs[k] && inf.jobs[k]!.workers.length < slots) inf.jobs[k]!.workers.push(m.id);
  }
}

/**
 * D-1112: a merc reaches 0 HP in a fight and takes a down of `star` (the quest's dealtStar), rolled from s.rng (injury.ts landInjury: a
 * random kind; a held kind stacks to the lowest star worth both, point 1292). No death (D-0305's 4th injury no longer kills). Returns the injury's label.
 */
export function injure(s: GameState, id: string, star: number, ev: GameEvent[]): string {
  const m = findUnit(s, id);
  if (!m) return '';
  const got = landInjury(s.rng, m, star, s.week);
  if (!got) return ''; // D-1103 point 1422: laid up already, it takes no more
  const i = got.injury, label = injuryLabel(i), fee = injuryFee(i.star), up = laidUp(m);
  ev.push({ t: 'injury', unit: id, injury: label, text: `${m.name} is injured: ${label} (${i.attr} ${signedTenths(injuryTenths(i))}; treatment ${fee} gold; ${m.injuries.length}/${P.roster.maxInjuries})${up ? `: laid up, it works no Job until the Infirmary heals one` : ''}.` });
  if (up) layUp(s, m);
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
