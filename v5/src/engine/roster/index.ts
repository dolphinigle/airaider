// engine/roster: mercs, thralls (D-0428: the shipped captives), relics, gear, tickets (Unknowns), reveals, level-ups, wages, XP. Design: docs/design/mercs.md
// (merc card, thralls, relics), quests.md (tickets, the reveal, gear, forging, sale values).
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (roster, merc, unknowns, and the reveals on reward), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//
// One picker for every reveal (D-0304): the engine rolls the numbers (star by the ladder, counts, stars tilted by the star and
// capped by the level), adds one wild pick, deals about 2 × the rest, and picks from the deal. With the AI off (stage 6 adds
// it) the engine's own pick from the deal stands.

import { P, levelRow, workW } from '../params';
import { chance, int, pick, shuffle, weighted, type RngState } from '../rng';
import {
  ABILITY_MODS, ALL_SKILLS, ATTRS, BACKGROUNDS, BATTLE_SKILLS, BODY_AXES, COMMON_SKILLS, DAMAGE_TYPES, ELEMENTS, GENDERS, GOODS, INJURIES, JOBS, LEDGER, MARKS, MOODS,
  PERSONALITY_PAIRS, RACES, RACE_ATTRS, RACE_STYLES, RELIC_SKILLS, RELIC_SUBTYPES, RELIC_TYPES, SKILL_ABILITIES, SKILL_MIN_STAR, STYLES, TRAIT_ATTRS,
  SKILL_ATTR, WEAK_IDS, WORK_SKILLS, ABILITIES, isBattleSkill, isWorkSkill, type Attr, type BattleSkill, type DamageType, type QualityGroup, type Race, type SkillName,
  type WorkSkill,
} from '../data';
import type {
  AbilityMod, BattleSkillState, Choice, GameEvent, GameState, Gear, Merc, Relic, RosterCommand, RosterState, Ticket, TicketKind, Trait, Want, Ware, WeakAbilityState, WorkLine,
} from '../types';
import { allUnits, err, findUnit, idNum, newId, round1, tally } from '../util';
import { backstoryLine, fallbackName, forgeRequest, gearName, materialRequest, recruitRequest, relicDeal, relicName, relicRequest, starText, styleDeal, ticketLine } from '../text';
import { NEED_OF, buildingOutput, evictUnit, freeCells, freeRooms, houseUnit, needItems, ownGoods } from '../base';

export function newRoster(): RosterState {
  return { mercs: [], thralls: [], tickets: [], met: [], relics: [], materials: [], fallen: [] };
}

// ------------------------------------------------------------ reading a merc

/** An attribute as it reads now: rolled + race and trait shifts + injuries (D-0298, D-0305). */
export function attr(m: Merc, a: Attr): number {
  let v = m.attrs[a];
  for (const t of m.traits) v += (t.kind === 'race' ? RACE_ATTRS[t.name as Race]?.[a] : TRAIT_ATTRS[t.name]?.[a]) ?? 0;
  for (const i of m.injuries) if (i.attr === a) v += P.roster.injuryAttr;
  return v;
}
export const hasTrait = (m: Merc, name: string): boolean => m.traits.some(t => t.name === name);
/** D-0298, D-0320: an attribute's minor effect, linear in its distance from 10 (1% a point, sketch). */
export const attrBonus = (m: Merc, a: Attr): number => P.roster.attrEffect * (attr(m, a) - 10);

/** D-0298: soft star cap on the trained level: 4 a star plus 1, floor 5; 5★ none. */
export function starCap(star: number): number {
  const c = P.roster.starCap;
  return star >= 5 ? P.roster.maxLevel : Math.max(c.floor, Math.round(c.perStar * star + c.plus));
}

/** The worn kit, if any (D-0304). */
export const wornKit = (m: Merc): Gear | undefined => m.gear.locker.find(g => g.id === m.gear.worn);

/** Gear decimals on a skill from the worn kit (D-0304): each mod adds star × P.gear.modPerStar. */
export function gearBonus(m: Merc, skill: SkillName): number {
  const kit = wornKit(m);
  return kit ? kit.mods.filter(x => x.skill === skill).reduce((a, x) => a + x.star * P.gear.modPerStar, 0) : 0;
}

/** The trained part after its caps: merc level (hard, D-0291) and Morale's (Terror's) level (D-0298). */
export function trainedLevel(m: Merc, skill: SkillName): number {
  const sk = m.skills[skill];
  return sk ? Math.min(sk.level, m.level, Math.max(1, m.moraleLevel)) : 0;
}

/**
 * Effective skill level = trained (capped) + gear decimals, unrounded (D-0298, D-0304). 0 if not held; a skill the merc does
 * not hold still gets its gear decimals (a mod may name any skill, D-0304).
 */
export function skillLevel(m: Merc, skill: SkillName): number {
  return trainedLevel(m, skill) + gearBonus(m, skill);
}

/** The attribute a skill reads: D-0298's pairs for work skills, D-0332's for battle skills. Every skill has one. */
export const skillAttr = (skill: SkillName): Attr => SKILL_ATTR[skill];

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
const attrLevel = (m: Merc, skill: SkillName): number => Math.max(0, skillLevel(m, skill) * (1 + P.roster.skillAttr * (attr(m, skillAttr(skill)) - 10)));
/** D-0334: INT's small effect: a non-battle skill works at × (1 + 1% a point of INT from 10); battle skills 1. */
const intFactor = (m: Merc, skill: SkillName): number => (isBattleSkill(skill) ? 1 : 1 + P.roster.intSkill * (attr(m, 'INT') - 10));

/**
 * D-0332 (D-0331 for weak abilities): the level an ability fights at: its skill's level × its attribute factor, floor 1.
 * D-0334's INT effect is for home work and checks, so a weak ability's base skill fights without it (Claude's reading).
 */
export const abilityLevel = (m: Merc, skill: SkillName): number => Math.max(1, attrLevel(m, skill));

/** The attributes that move a skill's working level, for the screens: "CON 12"; a non-battle skill adds INT's 1% (D-0334): "STR 12, INT 11". */
export function levelWhy(m: Merc, skill: SkillName): string {
  const a = skillAttr(skill), int = a !== 'INT' && intFactor(m, skill) !== 1 ? `, INT ${attr(m, 'INT')}` : '';
  return `${a} ${attr(m, a)}${int}`;
}

/** D-0325, for the screens: "5" or "5 (5.5 with CON 12)", the effective level and, when the attribute moves it, the level it works at. */
export function effLevelText(m: Merc, skill: SkillName): string {
  const lv = round1(skillLevel(m, skill)), eff = round1(effLevel(m, skill));
  return eff !== lv ? `${lv} (${eff} with ${levelWhy(m, skill)})` : `${lv}`;
}

/** D-0390: the level a unit works and fights at: its real level, held down to what Morale (Terror) supports (the real level and the wage stay). */
export const workingLevel = (m: Merc): number => Math.min(m.level, Math.max(1, m.moraleLevel));

/** HP from the working level (D-0390) and CON (balance.md: a bare merc's HP from the level table, 100 × 1.2^(L−1); CON +1% a point from 10). */
export function maxHp(m: Merc): number {
  return Math.round(levelRow(workingLevel(m)).mercHp * (1 + P.fight.attrHp * (attr(m, 'CON') - 10)));
}

/** Weekly wage = round(2 × W(level)) (balance.md; D-0291: rises with level), Temperate −20% / Greedy +20% (D-0298). Thralls draw none (mercs.md Open details). */
export function wage(m: Merc): number {
  if (m.thrall) return 0;
  const t = m.traits.reduce((a, x) => a + (P.roster.traitWage[x.name] ?? 0), 0);
  // balance.md: 2 × W(level), rising a little a level as quest pay does (P.roster.wagePerLevel), so wages keep up with quest gold
  return Math.round(P.roster.wagePerW * workW(m.level) * (1 + P.roster.wagePerLevel * (m.level - 1)) * (1 + t));
}

export const xpToNext = (m: Merc): number => P.roster.xpToNext[m.level] ?? Infinity;
/** D-0298, D-0299: the level-up click is legal when XP is full and Morale (a thrall's Terror) meets the next level's need. */
export const canLevelUp = (m: Merc): boolean => m.level < P.roster.maxLevel && m.xp >= xpToNext(m) && m.morale >= (P.morale.forLevel[m.level + 1] ?? Infinity);
/** D-0390: the highest level a unit's Morale (a thrall's Terror) supports now; the same comparison as the click's. */
export function supportLevel(m: Merc): number {
  let lv = 1;
  for (let L = 2; L < P.morale.forLevel.length; L++) if (m.morale >= P.morale.forLevel[L]!) lv = L; else break;
  return lv;
}
/** D-0390: the most XP the merc's bar holds: one full bar for the next level (P.roster.xpBank levels' worth). */
export const xpRoom = (m: Merc): number => xpToNext(m) * P.roster.xpBank;

/** D-0390: the merc's XP bar as the screens show it. */
export interface XpBar {
  xp: number;
  need: number | null;      // XP for the next level; null at the top level
  full: boolean;            // the bar is full: the one level of overflow is held, nothing more banks
  frozen: boolean;          // earned level above what Morale supports: no XP accrues until support catches up
  blocked: boolean;         // support is what stops it: full and the next level's Morale is short, or frozen
  support: number;          // the level Morale (Terror) supports now
  needMorale: number | null; // the Morale (Terror) the next level needs
  why: string;              // a ready line for the screens: "" when nothing stops the bar
}
export function xpBar(m: Merc): XpBar {
  const need = xpToNext(m), maxed = m.level >= P.roster.maxLevel, support = supportLevel(m);
  const needMorale = maxed ? null : (P.morale.forLevel[m.level + 1] ?? null);
  const full = !maxed && m.xp >= need, frozen = !maxed && m.level > support;
  const blocked = !maxed && (frozen || (full && !canLevelUp(m)));
  const stat = m.thrall ? 'Terror' : 'Morale';
  const why = frozen ? `XP stops: ${stat} ${round1(m.morale)} supports Lv ${support}, below Lv ${m.level}`
    : blocked ? `bar full and held: Lv ${m.level + 1} needs ${stat} ${needMorale}, has ${round1(m.morale)}`
    : full ? 'bar full: level up' : '';
  return { xp: m.xp, need: maxed ? null : need, full, frozen, blocked, support, needMorale, why };
}
/** D-0390: a skill's top level now: never above the merc's level (D-0291) or what Morale (Terror) supports. */
const skillTop = (m: Merc): number => Math.min(m.level, P.roster.maxLevel, supportLevel(m));
/** D-0390: a skill's bar for the screens: held (full, waiting) or stopped (earned above support). */
export function skillBar(m: Merc, skill: SkillName): { full: boolean; frozen: boolean } {
  const sk = m.skills[skill];
  if (!sk || sk.level >= P.roster.maxLevel) return { full: false, frozen: false };
  return { full: sk.xp >= skillXpNeed(sk.level) * P.roster.xpBank, frozen: sk.level > skillTop(m) };
}
const skillXpNeed = (level: number): number => P.roster.skillXpToNext[level] ?? Infinity;

// ------------------------------------------------------------ stars (one picker's numbers, D-0298, D-0299, D-0304)

/** D-0299, D-0304: the level cap on quality and mod stars (level ≤5 1★ … 20+ 5★). */
export function levelStarCap(level: number): number {
  return (P.roster.levelStarCap.find(([lv]) => level <= lv) ?? [0, 5])[1];
}

/**
 * D-0298: a star from `lo`..5★ in half steps, weight q^steps with q = 0.4 × 4^((tilt★ − 1)/4), so a higher merc (relic, kit)
 * star tilts it up; then capped at `cap` (a relic's or kit's level cap, D-0299, D-0304).
 */
export function rollStar(r: RngState, tilt: number, lo: number, cap = 5): number {
  const q = P.roster.starTiltQ.base * Math.pow(P.roster.starTiltQ.per, (tilt - 1) / 4);
  const stars: number[] = [];
  for (let x = lo; x <= 5; x += 0.5) stars.push(x);
  return Math.min(cap, weighted(r, stars, x => Math.pow(q, (x - lo) / 0.5)));
}

/** D-0304: the pull ladder: the reveal climbs from the floor star, stopping at each step at its chance; never below the floor. */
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

export interface NewMercOpts { thrall?: boolean; star?: number; battle?: 0 | 1 | 2; level?: number; ticket?: string | null; dropLevel?: number }

/** D-0298: the star a skill must be held at; a starred skill is 1½★ or more. */
const minStar = (skill: SkillName): number => Math.max(1.5, SKILL_MIN_STAR[skill] ?? 1.5);

function pickSome<T>(r: RngState, xs: readonly T[], n: number): T[] {
  const pool = xs.slice(), out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]!);
  return out;
}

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
 * D-0293, D-0294: a battle skill's one locked ability: the engine deals three from the skill's pool and picks one (the AI's
 * pick in stage 6); its mods: the count from the skill star's odds (combat.md Open details), a random pick from the mod
 * list and the conversions, at most one conversion and never to the ability's own type.
 */
export function rollBattleSkill(r: RngState, skill: BattleSkill, star: number): BattleSkillState {
  const def = SKILL_ABILITIES[skill]!;
  const dealt = pickSome(r, def.abilities, P.roster.abilityDeal), ab = pick(r, dealt);
  const odds = P.fight.modOdds[star] ?? P.fight.modOdds[Math.floor(star)] ?? [100];
  const count = weighted(r, odds.map((_, i) => i), i => odds[i]!);
  const own = def.damageType as DamageType;
  const pool: AbilityMod[] = [...ABILITY_MODS.map(mod => ({ mod })), ...DAMAGE_TYPES.filter(t => t !== own).map(type => ({ mod: 'to' as const, type }))];
  const mods: AbilityMod[] = [], mixed = shuffle(r, pool);
  for (const m of mixed) {
    if (mods.length >= count) break;
    if (m.mod === 'to' && mods.some(x => x.mod === 'to')) continue;
    mods.push(m);
  }
  // D-0294: the AI picks from an offer of about 2 × the count (the engine's picks and the next of the same shuffle: no extra draw)
  const offer = [...mods, ...mixed.filter(m => !mods.includes(m)).slice(0, mods.length)];
  return { skill, ability: ab.id, mods, name: ab.name, skin: null, deal: { abilities: dealt.map(a => a.id), offer, take: mods.length } };
}

/**
 * D-0331: the bases of a merc's n weak abilities: its highest-star non-battle skills, ties to the higher trained level, then
 * ALL_SKILLS order (the sort is stable). Every merc holds the three common skills, so two bases always exist.
 */
export function weakBases(m: Pick<Merc, 'skills'>, n: number): WorkSkill[] {
  const held = ALL_SKILLS.filter((k): k is WorkSkill => isWorkSkill(k) && !!m.skills[k]);
  return held.sort((a, b) => m.skills[b]!.star - m.skills[a]!.star || m.skills[b]!.level - m.skills[a]!.level).slice(0, n);
}

/**
 * D-0331: a merc's weak abilities, one per ability its battle skills leave short of P.roster.abilities (two): the engine
 * picks a different one of the five for each slot (the AI's pick once its reply lands), then deals each slot three: its own
 * pick and two more, never one another slot holds, so the AI is never shown a move it can't take. The first slot sits on
 * the top non-battle skill, the second on the next.
 */
export function rollWeak(r: RngState, m: Pick<Merc, 'skills' | 'battle'>): WeakAbilityState[] {
  const bases = weakBases(m, Math.max(0, P.roster.abilities - m.battle.length)), picks = pickSome(r, WEAK_IDS, bases.length);
  return bases.map((base, i) => {
    const ab = picks[i]!, deal = shuffle(r, [ab, ...pickSome(r, WEAK_IDS.filter(id => !picks.includes(id)), P.roster.abilityDeal - 1)]);
    return { base, ability: ab, name: ABILITIES[ab]!.name, deal };
  });
}

/** D-0331: seat the weak abilities on the merc's top non-battle skills as they stand now (a starter's opening skill, the AI's picks). */
export function rebaseWeak(m: Merc): void {
  const bases = weakBases(m, m.weak.length);
  m.weak.forEach((w, i) => { w.base = bases[i]!; });
}

/** D-0298 Traits: race, gender, background, 0–2 body (one per axis), a mark at 40%, 1–3 personality (never both ends), a mood. */
function rollTraits(r: RngState, race: Race, gender: string, background: string): Trait[] {
  const p = P.roster, traits: Trait[] = [{ kind: 'race', name: race }, { kind: 'gender', name: gender }, { kind: 'background', name: background }];
  for (const axis of pickSome(r, BODY_AXES, weighted(r, [0, 1, 2], n => p.bodyCount[n]!))) {
    let name = pick(r, axis);
    if (axis[0] === 'Handsome') { // Looks: four steps, Beautiful by gender (D-0298)
      const very = chance(r, p.veryLooksChance);
      name = name === 'Ugly' ? (very ? 'Very Ugly' : 'Ugly') : `${very ? 'Very ' : ''}${gender === 'woman' ? 'Beautiful' : 'Handsome'}`;
    }
    traits.push({ kind: 'body', name });
  }
  if (chance(r, p.markChance)) traits.push({ kind: 'mark', name: pick(r, MARKS) });
  for (const pair of pickSome(r, PERSONALITY_PAIRS, weighted(r, [1, 2, 3], n => p.personalityCount[n - 1]!))) traits.push({ kind: 'personality', name: pick(r, pair) });
  if (chance(r, p.moodChance)) traits.push({ kind: 'mood', name: pick(r, MOODS) });
  return traits;
}

/** A random want of any group (the engine's own want on every slot, D-0299). */
function randomWant(r: RngState): Want {
  const group = pick(r, ['Type', 'Subtype', 'Skill', 'Element', 'Style'] as const);
  const value = group === 'Type' ? pick(r, RELIC_TYPES) : group === 'Subtype' ? pick(r, Object.values(RELIC_SUBTYPES).flat())
    : group === 'Skill' ? pick(r, RELIC_SKILLS) : group === 'Element' ? pick(r, ELEMENTS) : pick(r, STYLES);
  return { group, value };
}

/** D-0299, D-0303: a room's (cell's) wants follow its unit: one Style (its race's about half the time), one quality, one random. */
function rollWants(r: RngState, race: Race): Want[] {
  const style = chance(r, P.roster.wantRaceStyle) ? pick(r, RACE_STYLES[race]) : pick(r, STYLES);
  const quality: Want = chance(r, P.roster.wantSkillShare) ? { group: 'Skill', value: pick(r, RELIC_SKILLS) } : { group: 'Element', value: pick(r, ELEMENTS) };
  return [{ group: 'Style', value: style }, quality, randomWant(r)];
}

/**
 * Build a merc (or thrall: the same generator, D-0299) at Lv 1 with every trained skill at 1 (mercs.md Open details).
 * mercs.md "Rolling a merc's skills": 1 battle count 50/10/40; 2 starred count (battle skills share one slot); 3 each slot's
 * star tilted by the merc's star (each battle skill its own); 4 one wild non-battle skill; 5 the deal (2 × the rest, background
 * ×1.5, minimum stars held back); 6 the engine picks the rest from the deal and hands out the stars.
 */
export function newMerc(s: GameState, opts: NewMercOpts = {}): Merc {
  const r = s.rng, p = P.roster, id = newId(s, opts.thrall ? 'c' : 'm'), star = opts.star ?? 1;
  const attrs = Object.fromEntries(ATTRS.map(a => [a, weighted(r, p.attrOdds, x => x[1])[0]])) as Record<Attr, number>;
  const race = pick(r, RACES), gender = pick(r, GENDERS), background = pick(r, Object.keys(BACKGROUNDS));
  const skew = BACKGROUNDS[background] ?? [];

  const nBattle = opts.battle ?? weighted(r, [0, 1, 2] as const, n => p.battleCount[n]!);                    // 1
  const count = weighted(r, p.starredCount, x => x[1])[0];                                                   // 2
  const restN = Math.max(0, count - 1 - (nBattle ? 1 : 0));                                                  // wild + combat slot
  const workStars = Array.from({ length: restN + 1 }, () => rollStar(r, star, 1.5));                        // 3
  const battleStars = Array.from({ length: nBattle }, () => rollStar(r, star, 1.5));
  const wild = pick(r, WORK_SKILLS);                                                                         // 4
  const workDeal = dealSkills(r, WORK_SKILLS.filter(k => k !== wild), p.dealFactor * restN, workStars, skew, [wild]); // 5
  const battleDeal = dealSkills(r, BATTLE_SKILLS, p.dealFactor * nBattle, battleStars, skew);
  const work = [wild, ...pickSome(r, workDeal, restN)];                                                      // 6
  const battle = pickSome(r, battleDeal, nBattle) as BattleSkill[];

  const skills: Merc['skills'] = {};
  for (const c of COMMON_SKILLS) skills[c] = { star: 1, level: 1, xp: 0 };                                    // D-0298: every merc, 1★
  handStars(r, work, workStars.slice(0, work.length)).forEach((st, i) => { skills[work[i]!] = { star: st, level: 1, xp: 0 }; });
  const bStars = handStars(r, battle, battleStars);
  battle.forEach((b, i) => { skills[b] = { star: bStars[i]!, level: 1, xp: 0 }; });
  // the draws keep their order: abilities, then traits, then the room's wants
  const battleStates = battle.map((b, i) => rollBattleSkill(r, b, bStars[i]!)), traits = rollTraits(r, race, gender, background), wants = rollWants(r, race);
  const weak = rollWeak(r, { skills, battle: battleStates });                                               // D-0331: two abilities

  const m: Merc = {
    id, name: fallbackName(s, id), thrall: !!opts.thrall, star, level: opts.level ?? 1, xp: 0, hp: 0, attrs, skills,
    battle: battleStates, weak, traits, injuries: [], gear: { worn: null, locker: [] },
    morale: 0, needs: {}, moraleLevel: 1, wants, persona: '', backstory: backstoryLine(s, id, background, race, !!opts.thrall),
    joined: s.week, ticket: opts.ticket ?? null, dropLevel: opts.dropLevel ?? 1,
    // ui-ai.md: the deals stay on the merc, so the reveal call picks from them (engine/text/ai.ts); the room's Style deal is hashed
    deal: {
      wild, work: workDeal, workN: work.length - 1, battle: battleDeal as BattleSkill[], battleN: battle.length, workStars, battleStars,
      styles: [wants[0]!.value, ...styleDeal(`${s.seed}:${id}`, race, wants[0]!.value)], picked: { work: work.slice(1), battle: [...battle] },
    },
  };
  m.hp = maxHp(m);
  return m;
}

/**
 * D-0298, D-0309, D-0331: the 3 starter mercs, rolled like recruits. The first is the founder (the player's character): rolled
 * at P.start.founderStar (4★), first in the roster, and the only one sure to fight (two real battle skills);
 * the others roll their battle count like any recruit (D-0331 replaces D-0298's "2 of the 3 starters can fight").
 */
export function starters(s: GameState): Merc[] {
  const out: Merc[] = [];
  for (let i = 0; i < P.start.starters; i++) {
    const founder = i === 0;
    const m = newMerc(s, { star: founder ? P.start.founderStar : P.start.starterStar, battle: founder ? P.start.founderBattle : undefined });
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
  for (const m of out) rebaseWeak(m); // D-0331: an opening skill may now be a starter's top skill
  return out;
}

// ------------------------------------------------------------ relics and materials (mercs.md "Relics", quests.md "Gear")

/** D-0299: the one relic shape. Type, subtype (or none), Craftsmanship, 1–3 qualities at most one per group, one of them wild. */
export function newRelic(s: GameState, star: number, level: number, text: string): Relic {
  const r = s.rng, id = newId(s, 'r'), cap = levelStarCap(level);
  const type = pick(r, RELIC_TYPES), subs = RELIC_SUBTYPES[type];
  const subtype = subs.length && !chance(r, P.roster.relicNoSubtype) ? pick(r, subs) : null;
  const n = weighted(r, [1, 2, 3], k => P.roster.relicQualityCount[k - 1]!);
  // D-0299: Combat and Magic stand in for the battle skills (RELIC_SKILLS holds no battle skill); minimum stars don't apply
  const value = (g: QualityGroup): string => (g === 'Skill' ? pick(r, RELIC_SKILLS) : g === 'Element' ? pick(r, ELEMENTS) : pick(r, STYLES));
  const qualities = pickSome(r, ['Skill', 'Element', 'Style'] as QualityGroup[], n).map(group => ({ group, value: value(group), star: rollStar(r, star, 1, cap) }));
  // mercs.md: the level only caps quality stars; Craftsmanship is always there and star-rolled (Claude's reading: uncapped)
  const craftsmanship = rollStar(r, star, 1);
  const style = qualities.find(q => q.group === 'Style')?.value ?? null;
  return { id, name: relicName(s, id, type, subtype, style), type, subtype, star, level, craftsmanship, qualities, slot: null, text, deal: relicDeal(s, id, subtype, subs, qualities) };
}

/** D-0304: an identified material: a star, a level, 1+ skill mods from all skills, stars tilted by the star, capped by the level. */
export function newMaterial(s: GameState, star: number, level: number, text: string): Gear {
  const r = s.rng, id = newId(s, 'g'), cap = levelStarCap(level);
  const odds = P.gear.modCount[Math.floor(star)] ?? [[1, 100]];
  const n = weighted(r, odds, x => x[1])[0];
  const mods = pickSome(r, ALL_SKILLS, n).map(skill => ({ skill, star: rollStar(r, star, 1, cap) }));
  return { id, name: gearName(s, id, star), star, level, mods, forged: false, owner: null, flavor: text };
}

/** D-0300: a slot's score = Craftsmanship stars + every wanted quality's stars + P.roster.relicMatch per Type / subtype match. */
export function slotScore(relic: Relic, wants: Want[]): number {
  let score = relic.craftsmanship;
  for (const w of wants) {
    if (w.group === 'Type' && relic.type === w.value) score += P.roster.relicMatch;
    else if (w.group === 'Subtype' && relic.subtype === w.value) score += P.roster.relicMatch;
    else score += relic.qualities.filter(q => q.group === w.group && q.value === w.value).reduce((a, q) => a + q.star, 0);
  }
  return score;
}

/** D-0304: gear quality is the highest mod star on the piece (the Armory and Colosseum read it). */
export const gearQuality = (g: Gear): number => g.mods.reduce((a, x) => Math.max(a, x.star), 0);

// ------------------------------------------------------------ tickets, values, sales (quests.md "Tickets", "The Market")

/**
 * Make an Unknown (D-0304): a kind, a floor star, a level and its fallback text line (text's ticketLine). The quest module
 * calls it for drops, the Inn and the Market; whoever puts it into s.roster.tickets counts tally 'unknown' (a node's or a
 * ware's ticket is not gained until banked or bought).
 */
export function newTicket(s: GameState, kind: TicketKind, star: number, level: number, from: Ticket['from']): Ticket {
  const id = newId(s, 't');
  return { id, kind, star, level, from, week: s.week, text: ticketLine(s, { id, kind, star }) };
}

/** balance.md: Unknown value R(★, L) = 20 × 1.6 a half star above 1★ × (1 + 0.15(L − 1)) gold. */
export function unknownValue(star: number, level: number): number {
  const v = P.quest.unknownValue;
  return Math.round(v.base * Math.pow(v.perHalfStar, (star - 1) * 2) * (1 + v.perLevel * (Math.max(1, level) - 1)));
}

/** quests.md, balance.md: a ticket's value at its floor star (a captive ticket's × P.quest.thrallSell.mult); the budget and the Market price from it. */
export const ticketValue = (t: Pick<Ticket, 'kind' | 'star' | 'level'>): number =>
  Math.round(unknownValue(t.star, t.level) * (t.kind === 'captive' ? P.quest.thrallSell.mult : 1));

/** balance.md "Sell floor": a revealed thrall (kept, or met from a captive ticket) sells at P.quest.thrallSell.mult × R(its star, the Unknown's level) × (1 + 0.15(its level − 1)) (D-0428). */
export function thrallPrice(c: Merc): number {
  const k = P.quest.thrallSell;
  return Math.round(k.mult * unknownValue(c.star, c.dropLevel) * (1 + k.perLevel * (c.level - 1)));
}

export type SellKind = 'relic' | 'thrall' | 'material' | 'ticket';
export interface Sellable { kind: SellKind; id: string; name: string; price: number }

/**
 * Everything that sells now, at its price (D-0301, D-0304, loop.md checklist 17; balance.md "Sell floor"): relics, kept thralls and
 * met Strangers from captive tickets (at the thrall price), identified unforged materials, and captive, relic and material Unknowns at
 * their floor. Recruit Strangers, mercs, forged gear and goods never sell. The quest's Market lists these (sell<n>).
 */
export function sellables(s: GameState): Sellable[] {
  const ro = s.roster, out: Sellable[] = [];
  // what a sale takes from the base is named (E-0039 playtest r3: a relic placed in the Garden read like a loose one)
  const where = (r: Relic): string => (!r.slot ? '' : ` (placed in ${r.slot.kind === 'building' ? r.slot.building : `${r.slot.kind} ${r.slot.index + 1}`})`);
  for (const x of ro.relics) out.push({ kind: 'relic', id: x.id, name: `${x.name} ${starText(x.star)}${where(x)}`, price: unknownValue(x.star, x.level) });
  for (const c of ro.thralls) out.push({ kind: 'thrall', id: c.id, name: `${c.name} ${starText(c.star)} (thrall)`, price: thrallPrice(c) });
  for (const c of ro.met.filter(m => m.thrall)) out.push({ kind: 'thrall', id: c.id, name: `${c.name} ${starText(c.star)} (met Stranger, a thrall if kept)`, price: thrallPrice(c) });
  for (const g of ro.materials) out.push({ kind: 'material', id: g.id, name: `${g.name} ${starText(g.star)} (material)`, price: unknownValue(g.star, g.level) });
  for (const t of ro.tickets) if (t.kind !== 'recruit') out.push({ kind: 'ticket', id: t.id, name: t.text, price: ticketValue(t) });
  return out;
}

/** Sell one thing for gold, any time, even in debt (D-0291, D-0301). A placed relic leaves its slot with it. False if it can't sell. */
export function sellThing(s: GameState, kind: SellKind, id: string, ev: GameEvent[]): boolean {
  const it = sellables(s).find(x => x.kind === kind && x.id === id);
  if (!it) return false;
  const ro = s.roster;
  if (kind === 'relic') ro.relics = ro.relics.filter(x => x.id !== id);
  if (kind === 'material') ro.materials = ro.materials.filter(x => x.id !== id);
  if (kind === 'ticket') ro.tickets = ro.tickets.filter(x => x.id !== id);
  if (kind === 'thrall') {
    if (ro.thralls.some(c => c.id === id)) evictUnit(s, id);
    ro.thralls = ro.thralls.filter(c => c.id !== id);
    ro.met = ro.met.filter(c => c.id !== id);
  }
  s.gold += it.price;
  tally(s, 'sell');
  ev.push({ t: 'sell', kind, id, gold: it.price, text: `Sold ${it.name} for ${it.price} gold (gold ${s.gold}).` });
  return true;
}

/** A floor star from v4's rows (P.quest.innRows, balance.md "Tickets") at `steps` output steps above 1, clamped to the table; never a 5★ floor. */
function rowStar(s: GameState, steps: number): number {
  const rows = P.quest.innRows, row = rows[Math.max(0, Math.min(rows.length - 1, Math.floor(steps)))]!;
  return weighted(s.rng, row.map((_, i) => 1 + 0.5 * i), x => row[(x - 1) * 2]!);
}

/**
 * D-0300: the Inn's output (last week's E × its Recruiter's W: tiers, toggles, effectiveness nodes, a relic and the Recruiter's
 * Leadership, attribute counted by D-0325) raises the Strangers' floor star, one row a P.quest.innRowPerOutput above 1, as the
 * Market's Trader does. Was its tier and toggles alone, which left the Recruiter's skill and the effectiveness nodes out.
 */
export const innFloorStar = (s: GameState): number => rowStar(s, (buildingOutput(s, 'Inn') - 1) / P.quest.innRowPerOutput);

/** D-0300, D-0329: the full stall and its premium tickets need the Market's Trader in its Job; the small stock and selling never do. */
/** A Trader at work this week: one not away on the planned quest (an away worker's slot idles, as every Job's; playtest round 6). */
export const traderAtWork = (s: GameState): boolean => {
  const away = new Set(s.phase === 'plan' ? s.quest.plan.squad : []);
  return (s.base.buildings.Market?.jobs[0]?.workers ?? []).some(id => !away.has(id));
};

/** The Market Unknowns' floor-star row steps: one up per P.roster.marketRowPerOutput of Trader output above 1 (D-0300: quality, never price). */
const marketSteps = (s: GameState): number => Math.max(0, (buildingOutput(s, 'Market') - 1) / P.roster.marketRowPerOutput);

/**
 * The week's stall (D-0300, D-0305, D-0320, D-0329; balance.md "Market"): P.start.marketWares wares, P.roster.marketGoodsShare goods
 * bundles (goods of tier ≤ the base's highest tier + 1, most of them goods the base uses or builds with), the rest Unknowns of every kind at the roster's
 * median level, plus one plain 1★ recruit Stranger always (quests.md Open details), the standing goods, and P.roster.premiumPerTier
 * premium tickets a Market tier. Every price is P.quest.marketMarkup × value (premium: P.quest.premiumMarkup), so a bought Unknown
 * always costs more than it sells for (D-0300). The small stock (needsTrader false) is the 1★ recruit, the first
 * P.roster.marketSmallWares wares and the standing goods up to P.roster.marketSmallGoodTier at the smallest bundle (D-0329).
 */
export function restockMarket(s: GameState): Ware[] {
  const r = s.rng, q = P.quest, ro = P.roster, levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b);
  const level = levels.length ? levels[Math.floor(levels.length / 2)]! : 1, top = levels.at(-1) ?? 1;
  const topTier = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  const goods = Object.values(GOODS).filter(g => g.tier <= topTier + 1);
  // E-0039 round 2: the base's own goods fill most goods wares, so gold can buy the bulk it builds with (D-0308: the Market replaces day labor)
  const own = ownGoods(s), mine = goods.filter(g => own.has(g.name));
  const ware = (w: Pick<Ware, 'kind' | 'ticket' | 'good' | 'qty' | 'price'> & Partial<Ware>): Ware => ({ id: newId(s, 'w'), sold: false, needsTrader: true, premium: false, small: null, ...w });
  const ticketWare = (t: Ticket, needsTrader: boolean, markup = q.marketMarkup): Ware => ware({ kind: 'ticket', ticket: t, good: null, qty: 1, price: Math.round(markup * ticketValue(t)), needsTrader });
  const goodsPrice = (g: string, qty: number): number => Math.round(q.marketMarkup * qty * (P.base.goodValueWp[(GOODS[g]?.tier ?? 1) - 1] ?? 1) * P.base.wpToGold);
  const out: Ware[] = [ticketWare(newTicket(s, 'recruit', 1, 1, 'market'), false)];
  // quests.md Open details "Market stock" (Claude's reading, E-0039 r4, ruling e): the stall always stocks the tier-1 goods,
  // wood first, and the build materials up to its own tier, each a bundle that deepens with its tier, so gold always has a use
  // (r3: gold piled to 1,290 while every build waited on wood the stall never offered)
  const mt = s.base.buildings.Market?.tier ?? 1, qty = ro.marketStandingQty[Math.min(ro.marketStandingQty.length, mt) - 1]!, smallQty = ro.marketStandingQty[0]!;
  // E-0039 r5: from Market T2, also the goods of the built need buildings' items up to its tier, so gold buys Morale without a
  // production chain (playtest 4: gold piled from week 20 while tier-2 items waited on a Farm or a Workshop)
  const needGoods = Object.keys(s.base.buildings).filter(b => NEED_OF[b]).flatMap(b => needItems(NEED_OF[b]!)).filter(i => i.tier >= 2 && i.tier <= mt && mt >= ro.marketNeedFrom).flatMap(i => i.goods).filter(g => (GOODS[g]?.tier ?? 9) <= mt);
  const standing = [...new Set(['wood', ...Object.values(GOODS).filter(g => g.tier === 1).map(g => g.name), ...Object.entries(LEDGER.buildMaterials).filter(([, t]) => t <= mt).map(([g]) => g), ...needGoods])];
  // D-0329 ("SMALL amount of items"): without a Trader only the low-tier standing goods sell, in the smallest bundle; the Trader
  // opens the rest and the tier's bundle
  for (const g of standing) {
    const small = (GOODS[g]?.tier ?? 1) <= ro.marketSmallGoodTier;
    out.push(ware({ kind: 'goods', ticket: null, good: g, qty, price: goodsPrice(g, qty), needsTrader: !small, small: small && qty > smallQty ? { qty: smallQty, price: goodsPrice(g, smallQty) } : null }));
  }
  for (let i = 0; i < P.start.marketWares; i++) {
    const needsTrader = i >= ro.marketSmallWares; // D-0329: the first few of the week's wares are the small stock
    if (goods.length && chance(r, ro.marketGoodsShare)) {
      const g = pick(r, mine.length && chance(r, ro.marketOwnGoods) ? mine : goods);
      out.push(ware({ kind: 'goods', ticket: null, good: g.name, qty: ro.marketGoodsQty, price: goodsPrice(g.name, ro.marketGoodsQty), needsTrader }));
    } else {
      const kind = weighted(r, Object.keys(q.unknownKinds) as TicketKind[], k => q.unknownKinds[k]!);
      out.push(ticketWare(newTicket(s, kind, rowStar(s, marketSteps(s)), level, 'market'), needsTrader));
    }
  }
  // D-0329: premium tickets, the late gold sink: at the roster's top level, the floor-star row P.roster.premiumRows above the wares'
  // and P.roster.premiumStarUp on top, so a premium is always better than the same row's plain ware (never a 5★ floor)
  for (let i = 0; i < ro.premiumPerTier * mt; i++) {
    const kind = weighted(r, Object.keys(q.unknownKinds) as TicketKind[], k => q.unknownKinds[k]!);
    const star = Math.min(4.5, rowStar(s, marketSteps(s) + ro.premiumRows) + ro.premiumStarUp);
    out.push({ ...ticketWare(newTicket(s, kind, star, top, 'market'), true, q.premiumMarkup), premium: true });
  }
  return out;
}

/**
 * What a ware sells for now (D-0300, D-0329), for both UIs and the buy: the full bundle with a Trader at work, a standing
 * good's small bundle without one; `why` names what stops the buy (null: it can be bought). Loop.md checklist 16: gold ≥ 0 and ≥ the price.
 */
export function wareOffer(s: GameState, w: Ware): { qty: number; price: number; why: string | null } {
  const trader = traderAtWork(s), o = !trader && w.small ? w.small : { qty: w.qty, price: w.price };
  const away = !trader && (s.base.buildings.Market?.jobs[0]?.workers.length ?? 0) > 0;
  const why = w.sold ? 'sold' : w.needsTrader && !trader ? (away ? 'needs the Trader (away on the quest)' : 'needs the Trader')
    : s.gold < 0 ? 'in debt' : s.gold < o.price ? 'not enough gold' : null;
  return { ...o, why };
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
  if (w.ticket) { s.roster.tickets.push(w.ticket); tally(s, 'unknown'); }
  if (w.good) s.stock[w.good] = (s.stock[w.good] ?? 0) + o.qty;
  tally(s, 'buy');
  ev.push({ t: 'market', text: `Bought ${w.ticket ? w.ticket.text : `${o.qty} ${w.good}`} for ${o.price} gold (gold ${s.gold}).` });
  return true;
}

// ------------------------------------------------------------ the reveal (D-0304: instant, one picker)

/** Meet or Identify one Unknown: a recruit or a captive ticket's Stranger waits in roster.met; a relic goes to stock; a material is identified. */
function reveal(s: GameState, t: Ticket, ev: GameEvent[]): void {
  const ro = s.roster, star = climbStar(s.rng, t.star); // D-0304: the star climbs from the floor, never below
  ro.tickets = ro.tickets.filter(x => x.id !== t.id);
  let result: string;
  if (t.kind === 'recruit' || t.kind === 'captive') {
    const m = newMerc(s, { thrall: t.kind === 'captive', star, ticket: t.text, dropLevel: t.level });
    ro.met.push(m);
    recruitRequest(s, m, false); // ui-ai.md: one reveal call per ticket
    result = `${m.name} ${starText(star)}: ${unitSummary(m)}`;
  } else if (t.kind === 'relic') {
    const x = newRelic(s, star, t.level, t.text);
    ro.relics.push(x);
    relicRequest(s, x);
    tally(s, 'identify');
    result = `${x.name} ${starText(star)} (${relicSummary(x)})`;
  } else {
    const g = newMaterial(s, star, t.level, t.text);
    ro.materials.push(g);
    materialRequest(s, g);
    tally(s, 'identify');
    result = `${g.name} ${starText(star)} (${gearSummary(g)})`;
  }
  ev.push({ t: 'reveal', ticket: t.id, kind: t.kind, result, text: `${t.kind === 'recruit' || t.kind === 'captive' ? 'Met' : 'Identified'} ${t.text} → ${result}` });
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
const ART_RACE: Record<Race, string> = { human: 'human', elf: 'elf', wolfkin: 'wolfkin', catfolk: 'catkin', dragonkin: 'dragonkin', orc: 'orc' };
/** D-0327: the fixed-set sheet a merc or thrall shows, "<race>-<gender>/<skill slug>" ("orc-woman/two-handed"), from its top skill
 * that has art (ART_PENDING left out); null while its
 * race, gender or skills are not known (the GUI keeps the silhouette). The slug: lowercased, each run of non-alphanumerics a '-'. */
export function artKey(m: Pick<Merc, 'skills' | 'traits'>): string | null {
  const race = ART_RACE[m.traits.find(t => t.kind === 'race')?.name as Race], gender = m.traits.find(t => t.kind === 'gender')?.name, top = topSkill(m, ART_PENDING);
  if (!race || !gender || !top) return null;
  return `${race}-${gender}/${top.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

// ------------------------------------------------------------ short text summaries (labels and event lines)

export const unitSummary = (m: Merc): string => {
  const top = Object.entries(m.skills).filter(([, v]) => v!.star > 1).sort((a, b) => b[1]!.star - a[1]!.star).map(([k, v]) => `${k} ${starText(v!.star)}`);
  const bs = [...m.battle.map(b => `${b.name} (${b.skill})`), ...m.weak.map(w => `${w.name} (weak, ${w.base})`)].join(', ');
  // D-0325: an attribute scales every skill it pairs with (±5% a point from 10, D-0346), so the keep / hire choice shows them (E-0039 playtest r5)
  const at = ATTRS.map(a => `${a} ${attr(m, a)}`).join(' ');
  return `${m.thrall ? 'thrall' : 'recruit'}; ${bs || 'no ability'}; ${top.join(', ') || 'no starred skill'}; ${at}`;
};
export const relicSummary = (x: Relic): string =>
  `${x.type}${x.subtype ? '/' + x.subtype : ''}, L${x.level}, Craft ${starText(x.craftsmanship)}${x.qualities.map(q => `, ${q.group}: ${q.value} ${starText(q.star)}`).join('')}`;
export const gearSummary = (g: Gear): string => `L${g.level}${g.mods.map(x => `, +${round1(x.star * P.gear.modPerStar)} ${x.skill}`).join('')}`;

// ------------------------------------------------------------ forging (quests.md "Forging at the Smithy", D-0300, D-0304)

/** balance.md: forge cost = 30 × (1 + 0.15(L − 1)) × 1.3^(★ − 1) gold. */
export function forgeCost(g: Gear): number {
  const c = P.gear.forgeCost;
  return Math.round(c.base * (1 + c.perLevel * (g.level - 1)) * Math.pow(c.perStar, g.star - 1));
}
/** Forging is legal: the Smithy built (no worker), gold ≥ 0 and ≥ the cost (loop.md checklist 16), and a free locker place. */
export const canForge = (s: GameState, g: Gear, m: Merc): boolean =>
  !!s.base.buildings.Smithy && s.gold >= 0 && s.gold >= forgeCost(g) && m.gear.locker.length < P.roster.lockerSize;

/** D-0304: the forge rolls exactly one outcome and never destroys the piece; 5★ is the hard cap, the +½★ may pass the level cap. */
function forge(s: GameState, g: Gear, m: Merc, ev: GameEvent[]): void {
  const r = s.rng, o = P.gear.forgeOdds, cost = forgeCost(g);
  s.gold -= cost;
  const outcome = weighted(r, ['asIs', 'addMod', 'up', 'down'] as const, k => o[k]);
  let note = 'as is';
  if (outcome === 'addMod') {
    const skill = pick(r, ALL_SKILLS.filter(k => !g.mods.some(x => x.skill === k)));
    g.mods.push({ skill, star: rollStar(r, g.star, 1, levelStarCap(g.level)) });
    note = `+1 mod: ${skill}`;
  } else if (outcome === 'up' || outcome === 'down') {
    const can = g.mods.filter(x => (outcome === 'up' ? x.star < 5 : x.star > 1));
    if (can.length) {
      const x = pick(r, can);
      x.star = outcome === 'up' ? Math.min(5, x.star + 0.5) : Math.max(1, x.star - 0.5);
      note = `${x.skill} ${outcome === 'up' ? '+' : '−'}½★`;
    }
  }
  s.roster.materials = s.roster.materials.filter(x => x.id !== g.id);
  g.forged = true; g.owner = m.id; // D-0304: bound to its merc, never sells
  m.gear.locker.push(g);
  if (!m.gear.worn) m.gear.worn = g.id;
  tally(s, 'forge');
  forgeRequest(s, m, g, note);
  ev.push({ t: 'forge', unit: m.id, gear: g.id, outcome, text: `Forged ${g.name} for ${m.name} (${cost} gold): ${note}. ${gearSummary(g)}.` });
}

// ------------------------------------------------------------ levels and XP

/** D-0298: the click. The bar holds at most one bar (D-0390), so little is left over; skills at the old level that wait on it level now. */
function levelUp(s: GameState, m: Merc, ev: GameEvent[]): void {
  m.xp -= xpToNext(m);
  m.level++;
  m.hp = maxHp(m); // between quests HP is always max (D-0305)
  tally(s, 'levelUp');
  ev.push({ t: 'levelUp', unit: m.id, level: m.level, text: `${m.name} reaches level ${m.level}.` });
  for (const k of Object.keys(m.skills) as SkillName[]) settleSkill(m, k, ev);
}

/**
 * Train a skill from its XP: never past the merc's level (hard, D-0291) or what Morale supports (D-0390). A skill at its top banks
 * one level's XP and waits (D-0298, D-0390); one earned above support (support fell) keeps its level and XP and gains nothing.
 */
function settleSkill(m: Merc, skill: SkillName, ev: GameEvent[]): void {
  const sk = m.skills[skill];
  if (!sk) return;
  const top = skillTop(m);
  while (sk.level < top && sk.xp >= skillXpNeed(sk.level)) {
    sk.xp -= skillXpNeed(sk.level);
    sk.level++;
    ev.push({ t: 'skillUp', unit: m.id, skill, level: sk.level, text: `${m.name}'s ${skill} reaches ${sk.level}.` });
  }
  if (sk.level === top) sk.xp = Math.min(sk.xp, skillXpNeed(sk.level) * P.roster.xpBank);
}

/** D-0298: the share of XP a level takes: full below the star cap, cut for the 1st, 2nd, 3rd+ level past it. */
const skillRate = (star: number, lv: number): number => { const cuts = P.roster.pastCapXp, past = lv - starCap(star); return past >= 0 ? cuts[Math.min(past, cuts.length - 1)]! : 1; };

/** D-0405: a skill's BASE level, the permanent XP-earned level before gear, attributes and caps (training goals and teaching read this). 0 if not held. */
export const baseLevel = (m: Merc, skill: SkillName): number => m.skills[skill]?.level ?? 0;
/** D-0390: the highest level a skill can be trained to now (never above the merc's level or what Morale supports), and why. */
export const skillCap = (m: Merc): number => skillTop(m);
export function skillCapWhy(m: Merc): string {
  const top = skillTop(m), stat = m.thrall ? 'Terror' : 'Morale';
  return top >= m.level ? `the unit's level ${m.level}` : `${stat} ${round1(m.morale)} supports Lv ${top}`;
}
/** D-0405: the raw XP (before the star-cap cut) that takes a skill from where it stands to `goal`; 0 if it is there. */
export function skillXpToReach(m: Merc, skill: SkillName, goal: number): number {
  const sk = m.skills[skill];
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
export function lessonWeeks(m: Merc, skill: SkillName, goal: number, xpPerWeek: number): number | null {
  const sk0 = m.skills[skill];
  if (!sk0) return null;
  const c: Merc = { ...m, skills: { ...m.skills, [skill]: { ...sk0 } } }, sk = c.skills[skill]!;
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
 * Skill XP from use only (D-0298, D-0308). Past the star cap it falls steeply: ×0.2 toward the first level past it, ×0.02 the
 * next, then ×0.002 (D-0298 sketch), so a skill gets one, rarely two, levels past its star. D-0390: the bar holds one level's
 * worth at the skill's top and takes no more; a skill above what Morale supports gains nothing until support catches up.
 */
export function gainSkillXp(m: Merc, skill: SkillName, amount: number, ev: GameEvent[]): void {
  const sk = m.skills[skill];
  if (!sk || amount <= 0 || sk.level >= P.roster.maxLevel) return;
  const top = skillTop(m);
  if (sk.level > top) return; // D-0390: earned above support: no XP accrues
  const rate = (lv: number): number => skillRate(sk.star, lv);
  // each level's XP is taken at that level's rate, so a carry never crosses the star cap at the full rate
  let raw = amount;
  while (raw > 0 && sk.level < top) {
    const c = rate(sk.level), need = skillXpNeed(sk.level) - sk.xp;
    if (raw * c < need) { sk.xp += raw * c; return; }
    raw -= need / c;
    sk.xp = 0;
    sk.level++;
    ev.push({ t: 'skillUp', unit: m.id, skill, level: sk.level, text: `${m.name}'s ${skill} reaches ${sk.level}.` });
  }
  if (raw > 0) sk.xp = Math.min(sk.xp + raw * rate(sk.level), skillXpNeed(sk.level) * P.roster.xpBank); // D-0390: at its top it holds one level's XP
}

// ------------------------------------------------------------ choices and commands

const unitNo = (s: GameState, m: Merc): string => (m.thrall ? `th${s.roster.thralls.indexOf(m) + 1}` : `${s.roster.mercs.indexOf(m) + 1}`);
const KIND_VERB: Record<TicketKind, string> = { recruit: 'Meet', captive: 'Meet', relic: 'Identify', material: 'Identify' };

/** Choices on the roster, merc, unknowns and reward screens (ids: lv rv hire keep pass dm forge wear scrap). */
export function rosterChoices(s: GameState): Choice[] {
  const out: Choice[] = [], sc = s.screen.name, ro = s.roster, plan = s.phase === 'plan';
  // D-0298, D-0299: the level-up click, gated by Morale (Terror), on the board and the Roster (and the merc card below)
  if (plan && (sc === 'board' || sc === 'roster')) {
    for (const m of allUnits(s)) if (canLevelUp(m)) out.push({ id: `lv${unitNo(s, m)}`, label: `Level up ${m.name} to ${m.level + 1}`, group: 'level', cmd: { t: 'levelUp', unit: m.id } });
  }
  if (plan && sc === 'merc') {
    const m = findUnit(s, s.screen.id ?? '');
    if (m) {
      if (canLevelUp(m)) out.push({ id: 'lv', label: `Level up to ${m.level + 1}`, group: 'level', cmd: { t: 'levelUp', unit: m.id } });
      m.gear.locker.forEach(g => { // ids from the piece's own id: chains never slide (E-0039 playtest r4)
        if (g.id === m.gear.worn) return;
        out.push({ id: `wear${idNum(g.id)}`, label: `Wear ${g.name} (${gearSummary(g)})`, group: 'gear', cmd: { t: 'wear', unit: m.id, gear: g.id } });
        out.push({ id: `scrap${idNum(g.id)}`, label: `Scrap the spare ${g.name}`, group: 'gear', cmd: { t: 'scrap', unit: m.id, gear: g.id } });
      });
      ro.materials.forEach(g => {
        if (canForge(s, g, m)) out.push({ id: `forge${idNum(g.id)}`, label: `Forge ${g.name} ${starText(g.star)} (${gearSummary(g)}) onto ${m.name} (${forgeCost(g)} gold)`, group: 'gear', cmd: { t: 'forge', material: g.id, unit: m.id }, preview: { cost: forgeCost(g), odds: P.gear.forgeOdds } });
      });
      out.push({ id: 'dm', label: `Dismiss ${m.name} for good`, group: 'dismiss', cmd: { t: 'dismiss', unit: m.id } });
    }
  }
  // D-0304: reveals and the hire / keep / pass that follow, on the Unknowns screen and on the Reward screen
  if ((plan && sc === 'unknowns') || (s.phase === 'reward' && sc === 'reward')) {
    // ids from the thing's own id, not its place: a chain (keep, then sell) must not slide onto the next item (E-0039 playtest r4)
    ro.tickets.forEach(t => out.push({ id: `rv${idNum(t.id)}`, label: `${KIND_VERB[t.kind]}: ${t.text}`, group: 'reveal', cmd: { t: 'reveal', ticket: t.id }, preview: { kind: t.kind, star: t.star, level: t.level } }));
    if (ro.tickets.length > 1) out.push({ id: 'rvall', label: `Meet and identify all ${ro.tickets.length} Unknowns`, group: 'reveal', cmd: { t: 'reveal', ticket: 'all' } });
    ro.met.forEach(m => {
      const who = `${m.name} ${starText(m.star)} (${unitSummary(m)})`, n = idNum(m.id);
      if (!m.thrall && freeRooms(s) > 0) out.push({ id: `hire${n}`, label: `Hire ${who}, wage ${wage(m)}`, group: 'met', cmd: { t: 'hire', unit: m.id }, preview: { wage: wage(m) } });
      if (m.thrall && freeCells(s) > 0) out.push({ id: `keep${n}`, label: `Keep ${who} as a thrall`, group: 'met', cmd: { t: 'keep', unit: m.id } });
      out.push({ id: `pass${n}`, label: `Let ${m.name} go`, group: 'met', cmd: { t: 'pass', unit: m.id } });
    });
  }
  return out;
}

/** Apply a RosterCommand (already checked against choices()). */
export function applyRosterCommand(s: GameState, cmd: RosterCommand, ev: GameEvent[]): void {
  const ro = s.roster;
  switch (cmd.t) {
    case 'levelUp': {
      const m = findUnit(s, cmd.unit);
      if (!m || !canLevelUp(m)) return err(ev, 'That unit cannot level up now.');
      return levelUp(s, m, ev);
    }
    case 'dismiss': {
      if (!findUnit(s, cmd.unit)) return err(ev, 'No such unit.');
      return removeUnit(s, cmd.unit, 'dismissed', ev);
    }
    case 'reveal': {
      const ts = cmd.ticket === 'all' ? ro.tickets.slice() : ro.tickets.filter(t => t.id === cmd.ticket);
      if (!ts.length) return err(ev, 'No such Unknown.');
      for (const t of ts) reveal(s, t, ev);
      return;
    }
    case 'hire': case 'keep': {
      const m = ro.met.find(x => x.id === cmd.unit), thrall = cmd.t === 'keep';
      if (!m || m.thrall !== thrall) return err(ev, 'No such Stranger.');
      if ((thrall ? freeCells(s) : freeRooms(s)) <= 0) return err(ev, thrall ? 'No free cell.' : 'No free Dormitory room.'); // D-0300
      ro.met = ro.met.filter(x => x.id !== m.id);
      m.joined = s.week;
      (thrall ? ro.thralls : ro.mercs).push(m);
      houseUnit(s, m.id, thrall);
      tally(s, thrall ? 'keep' : 'hire');
      ev.push({ t: cmd.t, unit: m.id, text: `${thrall ? `Kept ${m.name} as a thrall` : `Hired ${m.name}`}.` }); // D-0327: its art is the fixed set's (artKey), no image call
      return;
    }
    case 'pass': {
      const m = ro.met.find(x => x.id === cmd.unit);
      if (!m) return err(ev, 'No such Stranger.');
      ro.met = ro.met.filter(x => x.id !== m.id); // mercs.md Open details: passing leaves nothing
      ev.push({ t: 'pass', unit: m.id, text: `${m.name} goes on their way.` });
      return;
    }
    case 'forge': {
      const m = findUnit(s, cmd.unit), g = ro.materials.find(x => x.id === cmd.material);
      if (!m || !g || !canForge(s, g, m)) return err(ev, 'Cannot forge that now.');
      return forge(s, g, m, ev);
    }
    case 'wear': {
      const m = findUnit(s, cmd.unit);
      if (!m || !m.gear.locker.some(g => g.id === cmd.gear)) return err(ev, 'No such kit.');
      m.gear.worn = cmd.gear;
      ev.push({ t: 'info', text: `${m.name} now wears ${m.gear.locker.find(g => g.id === cmd.gear)!.name}.` });
      return;
    }
    case 'scrap': {
      const m = findUnit(s, cmd.unit);
      if (!m || m.gear.worn === cmd.gear || !m.gear.locker.some(g => g.id === cmd.gear)) return err(ev, 'No such spare kit.');
      m.gear.locker = m.gear.locker.filter(g => g.id !== cmd.gear);
      ev.push({ t: 'info', text: `${m.name} scraps a spare kit.` });
      return;
    }
    default: err(ev, `roster: unknown command`);
  }
}

/** A unit leaves for good (death or dismissal, D-0291): out of its Job, room and the plan's squad; its forged gear goes with it. */
function removeUnit(s: GameState, id: string, cause: 'injury' | 'dismissed', ev: GameEvent[]): void {
  const ro = s.roster, m = findUnit(s, id);
  if (!m) return;
  evictUnit(s, id);
  ro.mercs = ro.mercs.filter(x => x.id !== id);
  ro.thralls = ro.thralls.filter(x => x.id !== id);
  s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== id);
  ro.fallen.push({ id, name: m.name, week: s.week, cause });
  tally(s, cause === 'injury' ? 'death' : 'dismiss');
  ev.push(cause === 'injury'
    ? { t: 'death', unit: id, text: `${m.name} dies of their wounds.` }
    : { t: 'dismiss', unit: id, text: `${m.name} is dismissed and leaves for good.` });
  if (s.screen.name === 'merc' && s.screen.id === id) s.screen = { name: s.screen.from ?? 'base' };
}

// ------------------------------------------------------------ week hooks (called by engine/week in loop.md's order)

/** Step 2: the squad comes home; every merc's HP is full, injuries stay (D-0305). */
export function homeComing(s: GameState, _ev: GameEvent[]): void {
  for (const m of allUnits(s)) m.hp = maxHp(m);
}

/** Step 6: wages paid, even into debt (D-0291, D-0298); thralls draw none. */
export function payWages(s: GameState, ev: GameEvent[]): number {
  const total = s.roster.mercs.reduce((a, m) => a + wage(m), 0);
  s.gold -= total;
  if (total) ev.push({ t: 'wage', amount: total, gold: s.gold, text: `Wages: ${total} gold (gold ${s.gold}).` });
  return total;
}

/**
 * Step 7: merc XP from the quest and from work, Trainee XP, skill XP from use (D-0291, D-0298, D-0300, D-0308).
 * Work: P.roster.workXp merc XP and P.roster.skillXpWork in the Job's skill. Trainee: P.roster.traineeXp × the line's wp (its
 * share of the training building's output; mercs.md Open details). Patients rest: no XP (Claude's reading).
 * Quest: each surviving goer P.roster.questXp[difficulty] × (1 + 0.1(L − 1)), the full amount on a win, else by the share of
 * nodes passed (Claude's reading); battle skills that fired and check skills taken gain skill XP. Merc XP does not read
 * INT (D-0334; INT raises non-battle skills instead). D-0390: the bar holds one full bar and takes no more; a unit whose Morale (Terror) supports less than its level gains no XP. Thralls: work and Trainee XP only (they never quest).
 */
export function weeklyXp(s: GameState, work: WorkLine[], questRan: boolean, ev: GameEvent[]): void {
  const p = P.roster, gain = new Map<string, number>();
  const add = (id: string, x: number): void => { gain.set(id, (gain.get(id) ?? 0) + x); };
  for (const w of work) {
    const m = findUnit(s, w.unit);
    if (!m) continue;
    // D-0405: a Training Ground lesson. The student's home Job idled; the skill takes P.training.xpPerWp per WP of the trainer's
    // output, but never past the lesson's goal (`w.target`, already held to the trainer's BASE level); merc XP as a week of work
    // would give (D-0389: students earn the character XP the bar permits).
    if (w.note === 'lesson' && w.skill && m.skills[w.skill as SkillName]) {
      const k = w.skill as SkillName;
      gainSkillXp(m, k, Math.min(P.training.xpPerWp * w.wp, skillXpToReach(m, k, w.target ?? P.roster.maxLevel)), ev);
      add(m.id, p.workXp * (1 + p.workXpPerLevel * (m.level - 1)));
      continue;
    }
    const job = JOBS[w.building]?.find(j => j.name === w.job);
    if (job?.kind === 'patient') continue;
    if (job?.kind === 'trainee') { // the Training Pit's thrall Trainees (the Training Ground has student places now, D-0405)
      add(m.id, p.traineeXp * w.wp);
      continue;
    }
    add(m.id, p.workXp * (1 + p.workXpPerLevel * (m.level - 1))); // balance.md: rises with level, as quest XP does (E-0039 r2)
    if (job?.skill) gainSkillXp(m, job.skill, p.skillXpWork, ev);
  }
  const run = s.quest.run;
  if (questRan && run) {
    const q = run.quest, share = run.result === 'win' ? 1 : Math.min(1, run.at / Math.max(1, q.nodes.length));
    const xp = (p.questXp[q.difficulty] ?? 0) * (1 + p.questXpPerLevel * (q.level - 1)) * share;
    for (const id of run.squad) if (s.roster.mercs.some(m => m.id === id)) add(id, xp);
    for (const [id, used] of Object.entries(run.skillUse)) {
      const m = s.roster.mercs.find(x => x.id === id);
      if (m) for (const u of used) {
        const k = u.replace(/^fight:/, '');
        gainSkillXp(m, k as SkillName, isBattleSkill(k) || k !== u ? p.skillXpFight : p.skillXpCheck, ev);
      }
    }
  }
  for (const [id, base] of gain) {
    const m = findUnit(s, id)!;
    if (m.level >= p.maxLevel) continue;
    const amount = Math.round(base); // D-0334: merc XP no longer reads INT
    if (amount <= 0) continue;
    // D-0390: the bar holds one full bar for the next level and takes no more; earned above support, it takes nothing
    const bar = xpBar(m), got = bar.frozen ? 0 : Math.max(0, Math.min(amount, xpRoom(m) - m.xp));
    m.xp += got;
    const fate = bar.frozen ? `: ${bar.why}` : canLevelUp(m) ? ': can level up' : m.xp >= xpToNext(m) ? `: ${xpBar(m).why}` : '';
    ev.push({ t: 'xp', unit: id, amount: got, text: `${m.name} +${got} XP (${m.xp}/${xpToNext(m)})${got < amount && !bar.frozen ? `, ${amount - got} over the full bar not kept` : ''}${fate}.` });
  }
  // D-0390: a skill whose bar waited on support levels now that Morale has caught up
  for (const m of allUnits(s)) for (const k of Object.keys(m.skills) as SkillName[]) settleSkill(m, k, ev);
}

/**
 * A merc reaches 0 HP in a fight: one injury trait (−4 to one attribute, D-0298, D-0305), rolled from s.rng among those it
 * doesn't hold. The 4th kills: killMerc runs and this returns true (combat.md Open details "Death timing").
 */
export function injure(s: GameState, id: string, ev: GameEvent[]): boolean {
  const m = findUnit(s, id);
  if (!m) return false;
  const name = pick(s.rng, Object.keys(INJURIES).filter(n => !m.injuries.some(i => i.name === n)));
  m.injuries.push({ name, attr: INJURIES[name]!, wp: 0, week: s.week });
  ev.push({ t: 'injury', unit: id, injury: name, text: `${m.name} is injured: ${name} (${INJURIES[name]} ${P.roster.injuryAttr}; ${m.injuries.length}/${P.roster.maxInjuries}).` });
  if (m.injuries.length > P.roster.maxInjuries) { killMerc(s, id, ev); return true; }
  return false;
}

/** A merc dies (4th injury, D-0305): it leaves for good (roster.fallen, cause 'injury'), freeing its Job slot and room; tally 'death'. */
export function killMerc(s: GameState, id: string, ev: GameEvent[]): void {
  removeUnit(s, id, 'injury', ev);
}

/** Start of a new week (step 8): XP, injuries and gear carry; HP is full at the working level, which follows this week's Morale (D-0390). */
export function newWeekRoster(s: GameState): void { for (const m of allUnits(s)) m.hp = maxHp(m); }
