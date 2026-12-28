// engine/quest/board: the weekly board (easy and medium; the hard and a standing nightmare with the War Room's upgrades, D-0804), the value budget (D-1019) and its drops, and
// targeting. Design: docs/design/quests.md ("The board", "The quest card", "The value budget", "The War Room", Open details);
// numbers: balance.md "Quests".

import { P, levelValue, rowPay } from '../params';
import { chance, float, int, pick, shuffle, weighted } from '../rng';
import { BATTLE_MODS, DAMAGE_TYPES, ELITE_MODS, ENEMY_TYPE, ENEMY_TYPES, LOCATIONS, LOCATION_TYPES, LOCATION_TYPE_NAMES, WEATHER_LABEL, elementType, locationOf, type BattleMod, type Curio, type DamageType, type HazardKind, type HoldKind, type Location, locationAt, locationFoe, locationsFor, factionFoeType, type EnemyType, type SkillName } from '../data';
import type { CheckPrize, Difficulty, Drop, GameState, Merc, Quest, QuestNode, QuestPlace, QuestThreat, Run, TargetKind } from '../types';
import { HAZARD_WORD, prizeKind } from '../data/checks';
import { hash, hashPick, newId } from '../util';
import { questDeal, questFoes, questPlace, questText } from '../text';
import { QUEST_CARDS } from '../data/pools';
import { FACTION, embassyDeal, firstWorkDeal, envoyName, factionHook, factionLoot, factionOf, leanPick, openingDeals, otherSide, rollDeal, rollWeird, stampDeal, type DealPick } from '../factions';
import { edgeState, power } from '../fight';
import { dealLine, fightSlots } from '../fight/foes';
import { abilityLevel } from '../roster';
import { activeNodes, buildingEff, holdOrder, manpowerUsed, mpText, prestigeTierOf, tierAt, treeOf } from '../base';
import { conditionRegions, questRegion, questSky, questStamp } from '../events/read';
import { regionOfBiome } from '../events/data';
import { difficultyOdds, dropWords, loot } from '../loot';
import { goldChance, goldShare, levelTier } from '../loot/table';
import { checkChance } from './run';
import { arsenalE } from './items';

export const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'nightmare'];
/** D-0804: the War Room's two board upgrades (data: docs/production-chains.html, the War Room's card). */
export const HARD_NODE = 'special:Hard quests';
/** D-0991 (the Quest Rework's ladder): the War Room's upgrade that brings medium quests onto the board. */
export const MEDIUM_NODE = 'special:Medium quests';
export const NIGHTMARE_NODE = 'special:Nightmare quests';
const warRoomRuns = (s: GameState, id: string): boolean => { const b = s.base.buildings['War Room']; return !!b && (activeNodes(s, b)[id] ?? 0) > 0; };
/** D-0804: the weekly board holds the hard quest while the Hard quests upgrade is bought and running (D-0801 item 3). */
export const hardOpen = (s: GameState): boolean => warRoomRuns(s, HARD_NODE);
/** D-0991: the board holds medium quests while the Medium quests upgrade is bought and running. */
export const mediumOpen = (s: GameState): boolean => warRoomRuns(s, MEDIUM_NODE);
/**
 * D-0991, the War Room's ladder (designer 2026-11-20): the weekly cards by the War Room's tier and upgrades. Start: three easy.
 * Medium quests (a tier-2 upgrade, E-0383: D-1100 point 26's easy through T1): four weekly cards, two easy and two medium (from War Room tier 2 four cards either way);
 * Hard quests (tier 3): easy, medium, medium, hard; Nightmare quests (tier 4): easy, medium, hard, hard (the standing nightmare is the
 * fifth card, makeBoard). One easy card stays at every stage (the fallback for a company that fell behind).
 * D-1103 point 1244 (the designer: "make it so war room has an option for you to choose how many easy/med/hard quest you want to be dealt"):
 * each stage is a mix the player may pick on the War Room's card, any stage its upgrade opened (`s.quest.mix`, absent: the top one).
 * D-1103 point 1839 (the designer: "add more \"quest list\" shapes. in particualr, after you unlock medium quest, add EEEM too. same for
 * others, add \"intermeediary\" ones"): each upgrade opens an in-between mix too, one step below its full one: Medium EEEM, Hard EEMH
 * (the medium mix with one medium made hard), Nightmare EMMH + the nightmare (the hard mix with the nightmare added).
 */
export interface Mix { id: string; name: string; opens: Difficulty; top: Difficulty[]; nightmare: boolean }
export const MIXES: Mix[] = [
  { id: 'easy', name: 'Easy', opens: 'easy', top: [], nightmare: false },
  { id: 'light-medium', name: 'Light medium', opens: 'medium', top: ['medium'], nightmare: false },
  { id: 'medium', name: 'Medium', opens: 'medium', top: ['medium', 'medium'], nightmare: false },
  { id: 'light-hard', name: 'Light hard', opens: 'hard', top: ['medium', 'hard'], nightmare: false },
  { id: 'hard', name: 'Hard', opens: 'hard', top: ['medium', 'medium', 'hard'], nightmare: false },
  { id: 'light-nightmare', name: 'Light nightmare', opens: 'nightmare', top: ['medium', 'medium', 'hard'], nightmare: true },
  { id: 'nightmare', name: 'Nightmare', opens: 'nightmare', top: ['medium', 'hard', 'hard'], nightmare: true },
];
export const mixOf = (id: string): Mix => MIXES.find(m => m.id === id) ?? MIXES[0]!;
const MIX_NODE: Record<Difficulty, string | null> = { easy: null, medium: MEDIUM_NODE, hard: HARD_NODE, nightmare: NIGHTMARE_NODE };
/** Point 1244: a mix is open while its War Room upgrade is bought and running (the easy mix always). */
export const mixOpen = (s: GameState, id: string): boolean => { const node = MIX_NODE[mixOf(id).opens]; return !node || warRoomRuns(s, node); };
/** Point 1244: the top mix the War Room's upgrades open. */
export const topMix = (s: GameState): string => [...MIXES].reverse().find(m => mixOpen(s, m.id))!.id;
/** Point 1244: the mix next week's board is dealt: the player's pick while it is open, else the top open one. */
export function boardMix(s: GameState): string {
  const want = s.quest.mix;
  return want && MIXES.some(m => m.id === want) && mixOpen(s, want) ? want : topMix(s);
}
/** Point 1244: a mix's weekly cards, easy first (a nightmare mix adds the standing nightmare, makeBoard). Before War Room tier 2: three cards. */
export function mixCards(s: GameState, id: string): Difficulty[] {
  const tier = s.base.buildings['War Room']?.tier ?? 0, top = mixOf(id).top;
  const n = Math.max(tier >= 2 ? 4 : 3, top.length + 1);
  return [...Array<Difficulty>(n - top.length).fill('easy'), ...top];
}
/** Point 1244: a mix's cards in words ("2 easy, 2 medium"; a nightmare mix "+ the nightmare"). */
export function mixText(s: GameState, id: string): string {
  const cs = mixCards(s, id), n = (x: Difficulty): number => cs.filter(c => c === x).length;
  return (['easy', 'medium', 'hard'] as Difficulty[]).filter(x => n(x) > 0).map(x => `${n(x)} ${x}`).join(', ') + (mixOf(id).nightmare ? ' + the nightmare' : '');
}
/** Point 1244: the War Room's upgrade that opens a mix, in words. */
export const mixUpgrade = (id: string): string => { const d = mixOf(id).opens; return d === 'easy' ? '' : `${d.charAt(0).toUpperCase()}${d.slice(1)} Quests (War Room tier ${treeOf('War Room').find(x => x.id === MIX_NODE[d])?.tier ?? 1})`; };
export const weeklyDiffs = (s: GameState): Difficulty[] => mixCards(s, boardMix(s));
/** D-0804: a nightmare quest is dealt while the Nightmare quests upgrade is bought and running. */
export const nightmareOpen = (s: GameState): boolean => warRoomRuns(s, NIGHTMARE_NODE);
/** D-1099 point 17: the War Room's tier-4 Super lean upgrade: a ticked kind's row weighs P.loot.superLeanMult (8x, D-1103 point 1078) instead of P.loot.leanMult (4x, D-1103 point 1070). */
export const SUPER_LEAN_NODE = 'special:Super lean';
/** D-1103 point 1138: the War Room's tier-3 Strong lean: a ticked kind's row weighs P.loot.strongLeanMult (6x); the Super lean (T4) 8x over it. */
export const STRONG_LEAN_NODE = 'special:Strong lean';
/** D-1103 point 1138: the War Room's tier-3 Do not drop: one reward kind (never gold) drops at P.loot.offMult (x 0.2) of its chance. */
export const DO_NOT_DROP_NODE = 'special:Do not drop';
export const leanMult = (s: GameState): number => (warRoomRuns(s, SUPER_LEAN_NODE) ? P.loot.superLeanMult : warRoomRuns(s, STRONG_LEAN_NODE) ? P.loot.strongLeanMult : P.loot.leanMult);
/** The hard quest's shape (three fights, the Immune roll, the Long quest matchup): the hard and the nightmare (D-0804). */
export const longQuest = (d: Difficulty): boolean => d === 'hard' || d === 'nightmare';
/** D-0804: a standing nightmare's weeks left on the board, this one counted (1 = its last week); null for a weekly card. */
export const weeksLeft = (s: GameState, q: Quest): number | null => (q.stands == null ? null : Math.max(0, q.stands - s.week + 1));
/**
 * The War Room's targetable reward kinds (D-0305): each leans its own loot row. D-1103 point 1024 (the designer: "pls make so war room
 * targeting can also target relics" / "and captives"): relics too (was left out as a rare find, D-0426 item 4), and captives listed
 * before the pens stand (they drop once the pens do, D-0428).
 */
export const TARGET_KINDS: TargetKind[] = ['gold', 'recruit', 'captive', 'relic', 'goods'];
/** D-1103 point 1138: the kinds Do not drop may pick: every target kind but gold ("gold cannot be chosen"). */
export const OFF_KINDS: TargetKind[] = TARGET_KINDS.filter(k => k !== 'gold');
/** D-1103 point 1138 (was point 1116's skip at T2): the War Room's Do not drop kind as loot rows ([] with none, or before its tier-3 upgrade). */
export const doNotDropOpen = (s: GameState): boolean => warRoomRuns(s, DO_NOT_DROP_NODE);
export const offKinds = (s: GameState): string[] => (doNotDropOpen(s) && s.quest.target.off && s.quest.target.off !== 'gold' ? [s.quest.target.off] : []);

/**
 * The easy squad's size, 1 → 2 (D-0293), never above the roster. D-1103 point 925 (the designer: "switch to 2 mercs should only happen once
 * you have 5 manpower", "5 FILLED manpower", "its a one off switch, once turned on, doesnt go back even if later manpower decrease"): 2 once
 * the manpower in use (mercs + thralls at their share, manpowerUsed) reaches P.quest.squadManpower, kept on for good by s.quest.pair
 * (latchSquad, after every step). Was: 2 once the 2nd best fighter reached Lv 2 (P.quest.squadSize, D-1106).
 */
const pairNow = (s: GameState): boolean => !!s.quest.pair || manpowerUsed(s) >= P.quest.squadManpower - 1e-9;
export function squadSize(s: GameState): 1 | 2 {
  return Math.max(1, Math.min(pairNow(s) ? 2 : 1, s.roster.mercs.length)) as 1 | 2;
}
/** Point 924: the switch to 2 turns on for good the first step the manpower in use reaches the line (index.ts step). */
export function latchSquad(s: GameState): void { if (!s.quest.pair && pairNow(s)) s.quest.pair = true; }
/** D-1105 (the designer: "easy always 2", "merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests"): a card's squad is its
 *  difficulty's: easy the easy squad (squadSize: 2, 1 before the manpower step, point 925), medium and harder always 3 (replaces D-0940's upgrade). */
export const cardSize = (d: Difficulty, s: GameState): 1 | 2 | 3 => (d === 'easy' ? squadSize(s) : 3);
/** The squad the board's world level reads (D-0521): its largest card's, three once the War Room deals medium or harder cards. */
export const worldSquad = (s: GameState): 1 | 2 | 3 => (mediumOpen(s) || hardOpen(s) || nightmareOpen(s) ? 3 : squadSize(s));

/** The next squad-size step in words for both UIs: `line` follows "Next squad size: N", `short` labels the locked seat. */
export interface SquadStep { size: number; line: string; short: string }
/** Read helper (board): the easy squad's next step and how far the roster is from it, so the player sees the goal
 *  (E-0039 playtest r5: a step came with nothing on screen saying so). D-1105: none past 2 (the third seat is a medium+ card's). */
export function nextSquadStep(s: GameState): SquadStep | null {
  if (pairNow(s)) return null;
  const want = P.quest.squadManpower;
  return { size: 2, line: `once ${want} manpower is filled (now ${mpText(manpowerUsed(s))}; then for good)`, short: `${want} manpower opens this` };
}

/**
 * D-1019: a merc's WP on a quest of `level`: BASE WP at that level (P.base.wpBase + P.quest.wpPerLevel a level above 1) × (1 + the
 * War Room's Effectiveness: the War Room is the squad's building). A company that neglects the War Room earns quests at base WP.
 */
export const questWp = (s: GameState, level: number): number => (P.base.wpBase + P.quest.wpPerLevel * (level - 1)) * rowPay(level, buildingEff(s, 'War Room')); // D-1103 point 1014: the row's Effectiveness target x the War Room's own over the tier steps (no toggles)
/** D-1019: the difficulty's balanced pack in merc WP (P.quest.pack's tiers at P.quest.itemWp), before the Arsenal's discount: one item
 *  a merc of its squad (D-1104; D-1105: medium three T1). */
export const packWp = (difficulty: Difficulty): number =>
  (P.quest.pack[difficulty] ?? []).reduce((a, tier) => a + (P.quest.itemWp[tier - 1] ?? 0), 0);
/**
 * A quest's value budget in gold (D-0305, D-1019; balance-numbers.md "Quest reward budgets"): (mercs × a merc's WP + the balanced
 * pack's items ÷ the Arsenal's E) × the difficulty's multiplier, at the peg. `wp`: the merc's WP (questWp; a dealt card's own, Quest.wp).
 */
/**
 * D-1103 point 317 (the designer: "medium/hard quests that have hazard checks should reward more." / "or alternatively reduce when it
 * DOESNT hav eit"): a quest's reward follows its hazards' threat, the average quest of its difficulty unchanged. R101 prices a hazard at
 * h × a normal fight's budget (B = N × Y × T, R100), so in fight-length units a quest's threat is its fights' T + hazards × h × T_normal.
 * D-1103 point 1341 (the designer: "something wonky with hard quests? i have a hard quest with 5 nodes giving reward of 725 + 683 (relic).
 * meanwhile medium quest is 1425?"): only the hazards move the pay, the fights read at their mean over the difficulty's dealt counts. Point
 * 317's W counted the fights too (Claude's reading), so a two-fight hard paid x 0.81 and a two-hazard medium x 1.08: the same shape with
 * harder foes paid about the medium's, and the Arsenal's cut of the pack and the loot's roll put it under. Now the pay is
 * (F + hazards × h × T_normal) ÷ (F + the mean hazards × h × T_normal), F the fights' mean T; the fight count no longer moves it.
 */
export function hazardPay(d: Difficulty, _fights: number, hazards: number): number {
  const L = P.foes.length, h = P.quest.hazardH[d] ?? 0, [f0, f1] = P.foes.fights[d] ?? [1, 1], [c0, c1] = P.quest.checkCount[d] ?? [1, 1];
  if (!h || d === 'easy') return 1;
  let F = 0, n = 0, H = 0, m = 0;
  for (let f = f0; f <= f1; f++) { F += (f - 1) * L.normal! + L.boss!; n++; }
  for (let c = c0; c <= c1; c++) { H += Math.max(0, c - 1); m++; }
  F /= n; H /= m;
  return (F + hazards * h * L.normal!) / (F + H * h * L.normal!);
}

export function questBudget(s: GameState, size: number, difficulty: Difficulty, wp: number): number {
  return Math.round((size * wp + (packWp(difficulty) * wp) / arsenalE(s)) * (P.quest.mult[difficulty] ?? 1) * P.base.wpToGold);
}

/**
 * The board's own squad of a card's size (quests.md Open details): mercs with a real battle skill first, then by Power, then
 * level. D-0331 gives every merc Power, but one with only weak abilities fights at half power on a work skill's level, so it
 * fills a seat only when fighters run short (as the auto-player's pickSquad sends it), and the board never rates it as a fighter.
 */
export const boardSquad = (s: GameState, size: number): Merc[] =>
  [...s.roster.mercs].sort((a, b) => Number(b.battle.length > 0) - Number(a.battle.length > 0) || power(s, b) - power(s, a) || b.level - a.level).slice(0, size);

/**
 * The check lean (quests.md Open details "Check skills", E-0039 r5, r7; D-1103 point 155, R101): among a node's skill options, a skill
 * the board's squad answers (passes at least P.quest.checkSquadMin), at random among them; else one someone on the roster answers (bring
 * a specialist, E-0043 r8b); else any of them. Within a step a skill the quest's other checks took goes last (Claude's: no repeats while
 * another fits). `best` is that squad's odds per skill.
 */
function checkLean(s: GameState, squad: Merc[], level: number, favoured?: readonly string[]): { best: (k: SkillName) => number; skill: (options: readonly SkillName[]) => SkillName; place: <T extends { skills: readonly SkillName[] }>(places: readonly T[]) => T } {
  const q = P.quest, used = new Set<SkillName>();
  const oddsOf = (ms: Merc[]) => (k: SkillName): number => Math.max(0, ...ms.map(m => checkChance(m, k, level)));
  const best = oddsOf(squad), anyone = oddsOf(s.roster.mercs);
  const step = (k: SkillName): number => (best(k) >= q.checkSquadMin ? 0 : anyone(k) >= q.checkSquadMin ? 1 : 2); // the lean's step: squad, roster, any
  const skill = (options: readonly SkillName[]): SkillName => {
    const top = Math.min(...options.map(step)), at = options.filter(k => step(k) === top);
    const fresh = at.filter(k => !used.has(k)), k = leanPick(s.rng, fresh.length ? fresh : at, favoured); // D-1124 (point 402): a faction's skills x5
    used.add(k);
    return k;
  };
  // the coordinator's audit (E-0043 r8b, "never a skill nobody holds"): of a prize's nodes, one at random among those holding a skill at
  // the lean's best step (a skill the squad answers, else one the roster answers), else any of them
  const place = <T extends { skills: readonly SkillName[] }>(places: readonly T[]): T => {
    const of = (x: T): number => Math.min(...x.skills.map(step)), top = Math.min(...places.map(of));
    return pick(s.rng, places.filter(x => of(x) === top));
  };
  return { best, skill, place };
}

/** The quest's LOCATION (D-1114, point 339): its place's; a hand-built quest without one falls back to its enemy type's own, then the first. */
export const questLocation = (q: Pick<Quest, 'place' | 'foeType'>): Location =>
  (q.place?.dir && locationAt(q.place.dir)) || (q.place && locationOf(q.place.locationType, locationFoe(q.foeType))) || LOCATIONS.find(l => l.enemy === locationFoe(q.foeType)) || LOCATIONS[0]!;

/**
 * D-1103 points 155, 247-249, 289 (D-1114): where a quest plays, dealt with the card. The location type by the enemy type's leanings (1-3,
 * weighted, the card's rng), then evenly one of that type's LOCATIONs the enemy type can be fought at (point 339: the one painted for it or
 * another that allows it, E-0404); ONE weather, evenly over the type's kinds with clear among them, and the starting
 * hour (0-23), both hashed from the card (presentation only, no rng). A quest event's weather wins (makeBoard, events questSky).
 */
function dealPlace(s: GameState, id: string, foe: string, used: Set<string> = new Set()): QuestPlace {
  const enemy = locationFoe(foe); // D-1218: a new type before its LOCATIONs are drawn is dealt to its stand-in's
  // D-1103 point 338 (the designer: "on a ny given weeks, no two same locations can appear as choices"): a LOCATION already on this
  // week's board is out; with none of the leaned types free, any free type of the enemy evenly (the card's rng)
  // drawn as before; only a type with no LOCATION left free is redrawn among the free leaned ones (the board's LOCATIONs by `dir`)
  const open = (t: string): Location[] => locationsFor(t, enemy).filter(l => !used.has(l.dir)), free = (t: string): boolean => open(t).length > 0;
  const lean = (t: string): number => LOCATION_TYPES[t]?.lean[enemy] ?? 0, freeLean = (t: string): number => (free(t) ? lean(t) : 0);
  let locationType = LOCATION_TYPE_NAMES.some(t => lean(t) > 0) ? weighted(s.rng, LOCATION_TYPE_NAMES, lean) : LOCATION_TYPE_NAMES[0]!;
  if (!free(locationType)) {
    const any = LOCATION_TYPE_NAMES.filter(free);
    if (LOCATION_TYPE_NAMES.some(t => freeLean(t) > 0)) locationType = weighted(s.rng, LOCATION_TYPE_NAMES, freeLean);
    else if (any.length) locationType = pick(s.rng, any);
  }
  const hosts = open(locationType), loc = hosts.length ? pick(s.rng, hosts) : locationOf(locationType, enemy);
  if (loc) used.add(loc.dir);
  const kinds = LOCATION_TYPES[locationType]?.weather ?? ['clear'];
  return { locationType, location: loc?.name ?? '', dir: loc?.dir ?? '', weather: hashPick(`${s.seed}:${id}:weather`, kinds), hour: hash(`${s.seed}:${id}:hour`) % 24 };
}

/**
 * D-1103 point 1012 (the designer: "events like sandstorm that cause a region reward to increase should guarantee a quest is from that
 * region"): each region a quest condition names this week (its danger or its boon) has a card of the week there. With none, the first of
 * this week's new cards whose enemy type can be fought at a free LOCATION of the region moves there (never the only card of another such
 * region); the LOCATION by a hash of the card (no rng draw), its weather re-dealt from the new type's kinds, its hour kept.
 */
function regionCards(s: GameState, fresh: Quest[], all: Quest[], used: Set<string>): void {
  const regions = conditionRegions(s);
  const sole = (q: Quest, r: string): boolean => questRegion(q) === r && all.filter(x => questRegion(x) === r).length === 1;
  for (const reg of regions) {
    if (all.some(q => q.place && questRegion(q) === reg)) continue;
    for (const q of fresh) {
      if (!q.place || regions.some(r => r !== reg && sole(q, r))) continue;
      const enemy = locationFoe(q.foeType);
      const hosts = LOCATION_TYPE_NAMES.flatMap(t => locationsFor(t, enemy)).filter(l => !used.has(l.dir) && regionOfBiome(l.biome) === reg);
      if (!hosts.length) continue;
      const l = hosts[hash(`${s.seed}:${q.id}:region:${reg}`) % hosts.length]!;
      used.delete(q.place.dir); used.add(l.dir);
      q.place = { ...q.place, locationType: l.type, location: l.name, dir: l.dir, weather: hashPick(`${s.seed}:${q.id}:weather`, LOCATION_TYPES[l.type]?.weather ?? ['clear']) };
      break;
    }
  }
}

/** D-1103 point 216 (R101, D-1114): a hazard's kind, dealt before its curio: a Gate on hard and nightmare at P.quest.checkFailChance, a Wound
 *  at P.quest.woundShare, else evenly over Healing, Injure, Strengthen and Weaken (Healing only with a fight before it to heal from). */
function dealHazard(s: GameState, d: Difficulty, healable: boolean, gate: boolean): HazardKind {
  const Q = P.quest, x = float(s.rng), g = gate && longQuest(d) ? Q.checkFailChance : 0;
  if (x < g) return 'gate';
  if (x < g + Q.woundShare) return 'wound';
  return pick(s.rng, (['healing', 'injure', 'strengthen', 'weaken'] as HazardKind[]).filter(k => k !== 'healing' || healable));
}

/**
 * E-0398 page section 3 (D-1114): a share h of a normal fight converted to the boss fight's at equal cost, by the edge's closed form (R100
 * step 5, linear in the squad's state). At the plain line's state entering the boss (fight/edge.ts state), the squad's holding sum is
 * S = Σ (n − j + 1) × h_j; losing h × s of every merc's max HP (what h costs in a normal fight) takes it to S′; the boss fight whose budget is
 * × (1 + h′), or whose squad deals ÷ (1 + h′), asks the same of the squad when 1 + h′ = S ÷ S′. About × 0.2 at medium (h 0.5 → 0.10).
 */
export function bossShare(q: Pick<Quest, 'size' | 'nodes'>, h: number): number {
  const N = q.size, fights = q.nodes.filter(n => n.kind === 'fight').length, s = P.foes.fightShare;
  const sum = (xs: number[]): number => xs.reduce((a, x, j) => a + (xs.length - j) * x, 0);
  const st = edgeState(N, fights, s, P.fight.healAfterFight), S = sum(st), S2 = sum(st.map(x => x - h * s).filter(x => x > 1e-9));
  return S2 > 1e-9 ? S / S2 - 1 : h;
}

/**
 * D-1103 points 153-158, 206-217, 221 (R101; D-1114): the quest's checks once its reward is pulled, every one a curio of its LOCATION. The
 * first is the reward check: its prize's kind picks a curio holding it (several: one at random among those the lean answers best, checkLean's
 * place), the lean its skill from that curio's own. Each other check is a hazard: its kind dealt (dealHazard), a curio holding it (one the
 * quest has not used first), then the skill by the lean; a Gate the board's squad passes under P.quest.gateMinChance is dealt again as another
 * kind (the built guard, Claude's). Its h is the difficulty's, rolled ±P.quest.hazardRoll; a Strengthen or Weaken whose next fight is the
 * boss's is converted (bossShare). A boon puts its h on its fight's budget (Healing the fight before, Strengthen the next; QuestNode `extra`).
 */
function dealChecks(s: GameState, q: Quest, squad: Merc[], prize: CheckPrize): void {
  const r = s.rng, Q = P.quest, lean = checkLean(s, squad, q.level, factionOf(q.faction)?.skills), loc = questLocation(q), used = new Set<string>();
  // D-1103 point 1122: a quest whose weird mod needs a skill asks it at each check with P.factionDeals.weirdCheckLean (a curio holding it first)
  const need = q.faction?.weird?.kind === 'skill' ? q.faction.weird.skill : null;
  let want: string | null = null;
  const curio = (kind: HoldKind): Curio => {
    want = need && float(r) < P.factionDeals.weirdCheckLean ? need : null;
    const all = loc.curios.filter(c => c.holds.includes(kind)), fresh = all.filter(c => !used.has(c.slug)), pool = fresh.length ? fresh : all.length ? all : loc.curios;
    const fits = want ? pool.filter(c => c.skills.includes(want as never)) : [];
    const c = lean.place(fits.length ? fits : pool);
    used.add(c.slug);
    return c;
  };
  const skillOf = (c: Curio): typeof c.skills[number] => (want ? (want as typeof c.skills[number]) : lean.skill(c.skills));
  const before = (i: number): number[] => q.nodes.flatMap((n, k) => (n.kind === 'fight' && k < i ? [k] : [])); // the fights before node i
  const after = (i: number): number => q.nodes.findIndex((n, k) => k > i && n.kind === 'fight');
  let first = true;
  q.nodes.forEach((n, idx) => {
    if (n.kind !== 'check') return;
    if (first) {
      first = false;
      const c = curio(prize.kind === 'gold' ? 'gold' : prizeKind(prize.drop));
      Object.assign(n, { prize, place: c.name, curio: c.slug, skill: skillOf(c), ends: false });
      return;
    }
    const healable = before(idx).length > 0;
    let kind = dealHazard(s, q.difficulty, healable, true), c = curio(kind), skill = skillOf(c);
    if (kind === 'gate' && lean.best(skill) < Q.gateMinChance) { used.delete(c.slug); kind = dealHazard(s, q.difficulty, healable, false); c = curio(kind); skill = skillOf(c); }
    const base = Q.hazardH[q.difficulty] ?? 0, roll = base ? base + Q.hazardRoll * (2 * float(r) - 1) : 0, next = after(idx), nf = next >= 0 ? q.nodes[next] : undefined;
    const toBoss = (kind === 'strengthen' || kind === 'weaken') && nf?.kind === 'fight' && nf.boss;
    const h = kind === 'gate' || kind === 'wound' ? undefined : Math.round((toBoss ? bossShare(q, roll) : roll) * 1000) / 1000;
    Object.assign(n, { prize: null, place: c.name, curio: c.slug, skill, ends: kind === 'gate', hazard: kind, ...(h != null ? { h } : {}) });
    // a boon's extra budget on its fight (E-0398 page section 2): Healing the fight before it, Strengthen the next
    const at = kind === 'healing' ? before(idx).at(-1) : kind === 'strengthen' ? next : undefined, f = at != null && at >= 0 ? q.nodes[at] : undefined;
    if (f?.kind === 'fight' && h) f.extra = Math.round(((1 + (f.extra ?? 0)) * (1 + h) - 1) * 1000) / 1000;
  });
  if (q.deal) q.deal.skills = q.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : []));
}

/**
 * D-1103 points 221, 289 (D-1114): each node's room in the LOCATION, hashed from the card (presentation only, no rng), each room used once
 * while another fits: the boss room first (a room hosting the boss fight) for the last fight and the treasure after it; each check a room
 * hosting a curio of its curio's type; each other fight a room hosting fights.
 */
function dealRooms(s: GameState, q: Quest): void {
  const loc = questLocation(q), used = new Set<string>(), last = q.nodes.map(n => n.kind).lastIndexOf('fight');
  const room = (key: string, fits: (x: Location['rooms'][number]) => boolean): string => {
    const all = loc.rooms.filter(fits), fresh = all.filter(x => !used.has(x.slug)), pool = fresh.length ? fresh : all.length ? all : loc.rooms;
    const x = hashPick(`${s.seed}:${q.id}:room:${key}`, pool);
    used.add(x.slug);
    return x.slug;
  };
  const boss = room('boss', x => x.hosts.includes('boss'));
  q.nodes.forEach((n, i) => {
    if (n.kind !== 'check') return;
    const type = loc.curios.find(c => c.slug === n.curio)?.type;
    n.room = room(`${i}`, x => x.hosts.includes('curio') && (!type || x.curioTypes.includes(type)));
  });
  q.nodes.forEach((n, i) => {
    if (n.kind === 'treasure' || (n.kind === 'fight' && i === last)) n.room = boss;
    else if (n.kind === 'fight') n.room = room(`${i}`, x => x.hosts.includes('fight'));
  });
}

/** D-1114: the quest's place in words, both UIs and the AI's lines: "The robbers' woods (Wilderness), rain, from 14:00"; a raid fought at
 *  home (D-1103 point 887): "The hold (at home), rain outside, from 14:00". */
export const placeText = (q: Pick<Quest, 'place'>): string => atHome(q)
  ? `The hold (at home), ${weatherWord(q.place.weather)} outside, from ${String(q.place.hour).padStart(2, '0')}:00`
  : `${q.place.location || q.place.locationType} (${q.place.locationType}), ${weatherWord(q.place.weather)}, from ${String(q.place.hour).padStart(2, '0')}:00`;
/** D-1114: a weather kind in words, lower case ("cold snap"). */
export const weatherWord = (w: string): string => (WEATHER_LABEL[w] ?? w).toLowerCase();
/** D-1114: a node's room by name ('' when it has none); at home (D-1103 point 887) the room is the hold's building, by its name. */
export const roomName = (q: Pick<Quest, 'place' | 'foeType'>, slug: string | undefined): string =>
  (!slug ? '' : atHome(q) ? slug : questLocation(q).rooms.find(x => x.slug === slug)?.name ?? '');

/** D-1103 point 887: a raid on the base (a threat's raid or debt) is fought at home, in the hold's own rooms: no map pin, no route, no walk. */
export const atHome = (q: Pick<Quest, 'place'>): boolean => !!q.place?.home;
/** The quest's LOCATION as a place on the map and in the memories (its dir); none for a raid fought at home. */
export const questDir = (q: Partial<Pick<Quest, 'place'>>): string | undefined => (q.place?.dir && !q.place.home ? q.place.dir : undefined);
/** Both UIs' line for a raid fought at home where a quest names its map pin or its walk (the board, the reward, the report). */
export const HOME_LINE = 'At home: they attack the fort, and the squad fights them in the hold\'s own rooms (no walk out)';
export const HOME_BACK = 'Fought at home, in the hold: no walk back';

/**
 * D-1103 points 887-888 (the designer: "just random rooms of the player's hold"): a raid fought at home plays in the hold's built rooms,
 * picked at random, hashed from the card (presentation only, no rng): each room once while the hold has enough, then again; the treasure
 * in the last fight's room, as on a LOCATION (Claude's). A hold with no building leaves the nodes without a room.
 */
function homeRooms(s: GameState, q: Quest): void {
  const built = new Set(Object.values(s.base.hold.slots));
  const rooms = holdOrder(s).filter(n => built.has(n)).map(n => ({ n, h: hash(`${s.seed}:${q.id}:hold:${n}`) })).sort((a, b) => a.h - b.h || (a.n < b.n ? -1 : 1)).map(x => x.n);
  const boss = q.nodes[q.nodes.map(n => n.kind).lastIndexOf('fight')];
  let k = 0;
  for (const n of q.nodes) if (n.kind !== 'treasure') { if (rooms.length) n.room = rooms[k++ % rooms.length]!; else delete n.room; }
  for (const n of q.nodes) if (n.kind === 'treasure') { if (boss?.room) n.room = boss.room; else delete n.room; }
}
/** D-1114: a hand-built check node's hazard: its own, else a Gate when it ends the quest, else an Injure at h 1 (today's 15% of max HP). */
export const hazardOf = (n: Extract<QuestNode, { kind: 'check' }>): { kind: HazardKind; h: number } =>
  ({ kind: n.hazard ?? (n.ends ? 'gate' : 'injure'), h: n.h ?? 1 });

/** A merc's fighting strength at a (decimal) level: HP × damage a second from the level table (D-0297), so strength means map back to a level. */
const strengthAt = (level: number): number => levelValue(level, 'mercHp') * levelValue(level, 'mercDps');

/**
 * quests.md Open details: the level of the strongest squad of the card's size (by Power, then level; shown only, D-1103 point 1603), as the level whose
 * strength is the squad's mean strength (E-0039 r7: the plain mean of levels let a weak third fighter pull the board two
 * levels below the top two, and squad 3 made the game easy, playtest 5; foes are sized per member, so the board matches
 * the squad's total strength). A merc's fighting level is its best battle skill's ability level (trained, its
 * attribute factor in; D-0298, D-0332), else its level: merc levels also grow from home work, battle skills only from fights.
 */
export function squadLevel(s: GameState, size: number): number {
  const top = boardSquad(s, size);
  if (!top.length) return 1;
  const fightLevel = (m: Merc): number => (m.battle.length ? Math.max(...m.battle.map(b => abilityLevel(m, b.skill))) : m.level);
  const mean = top.reduce((a, m) => a + strengthAt(fightLevel(m)), 0) / top.length;
  let lo = 1, hi = P.fight.table.length;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (strengthAt(mid) < mean) lo = mid; else hi = mid; }
  return Math.round(lo);
}

/** D-1103 point 1603 (the designer: "prestige should be the difficulty cotrol"): the quests' level is the Prestige tier held now, whatever the
 *  squad fights at (was clamped to the squad's fighting level, D-0521). */
export const worldLevel = (s: GameState): number => Math.min(P.fight.table.length, prestigeTierOf(s));

/**
 * Read helper (the board's level line, both UIs; D-0521): the level the board's cards were made at, the board squad's fighting level now,
 * and the next tier's level and Prestige (null on the last open tier).
 */
export function worldView(s: GameState): { threat: number; band: number; next: { level: number; at: number } | null; line: string } | null {
  // D-0991: a board of three easy cards reads the level off an easy card (R88: every card at the world level)
  const med = s.quest.board.find(q => q.difficulty === 'medium') ?? s.quest.board.find(q => q.difficulty === 'hard') ?? s.quest.board.find(q => q.difficulty === 'easy');
  if (!med) return null;
  const threat = med.level, band = squadLevel(s, med.size), tier = prestigeTierOf(s), at = tierAt(tier + 1), next = at == null ? null : { level: tier + 1, at };
  return { threat, band, next, line: `Quests Lv ${threat} · your squad fights at Lv ${band}${next ? ` · Lv ${next.level} at ◆${next.at}` : ''}` };
}


/** D-0305: targeting is War Room T2. */
export const targetingOpen = (s: GameState): boolean => (s.base.buildings['War Room']?.tier ?? 0) >= 2;

/** The tier of a quest's level (P.quest.tierStart). */
export const questTier = levelTier;

/** D-1219: the enemy type a faction deal names: a military conflict's quest is fought against the other side's own forces (its faction type). */
function conflictFoe(d: DealPick | null): string | undefined {
  const e = d?.event, other = e?.stance === 'conflict' ? FACTION[otherSide(e, d!.faction.id)] : undefined;
  return other ? factionFoeType(other.race)?.name : undefined;
}

/** One quest's skeleton: level, enemy type, mods, the node line with each fight's foes (D-0305, D-0310, E-0387). Drops and gold come after (fillRewards). */
function makeQuest(s: GameState, difficulty: Difficulty, size: 1 | 2 | 3, baseLevel: number, squad: Merc[], used?: Set<string>, dealt: DealPick | null = null, o: { foe?: string } = {}): Quest {
  const r = s.rng, q = P.quest;
  const id = newId(s, 'q'), level = Math.max(difficulty === 'nightmare' ? q.nightmareMinLevel : 1, baseLevel); // R88 (D-1103 point 51): every card at the world level, no offset; point 3339: a nightmare never under Lv 20
  // E-0387 (D-1103 points 144-152, D-1218): the enemy type fixes Weak and Resist (Storm = Lightning, Dark = Chaos); the six neutral types have
  // none; Unknown keeps D-0310's deal of about 3 ordered pairs or none, of the six elements (D-1218: Spirit among them, amending point 144)
  // D-1103 point 338: an enemy type with no leaned LOCATION left free this week is not dealt (only then does the pick differ; a new type reads its stand-in's)
  const leanFree = (foe: string): boolean => { const e = locationFoe(foe); return LOCATION_TYPE_NAMES.some(t => (LOCATION_TYPES[t]?.lean[e] ?? 0) > 0 && locationsFor(t, e).some(l => !used?.has(l.dir))); };
  // D-1127: a threat card names its foes (the raid's bandits, the debtor's faction type). D-1219: a military conflict's quest names the other
  // side's faction type (the quest that lowers its favour); on every other card a faction type draws P.quest.factionFoeWeight of an ordinary
  // type's weight, and never on a card its own faction brings (Claude's). A named type is never redrawn.
  const named = o.foe ?? conflictFoe(dealt);
  const weight = (t: EnemyType): number => (!t.faction ? 1 : t.faction === dealt?.faction.race ? 0 : q.factionFoeWeight);
  let type = (named ? ENEMY_TYPE[named] : undefined) ?? weighted(r, ENEMY_TYPES, weight);
  if (!named && used?.size && !leanFree(type.name)) { const ok = ENEMY_TYPES.filter(t => weight(t) > 0 && leanFree(t.name)); if (ok.length) type = weighted(r, ok, weight); }
  let weak: DamageType | null, resist: DamageType | null;
  const pairs: ([DamageType, DamageType] | null)[] = [];
  if (type.name === 'Unknown') {
    pairs.push(null);
    for (let i = 0; i < q.unknownPairDeal; i++) { const [w, x] = shuffle(r, DAMAGE_TYPES); pairs.push([w!, x!]); }
    const p = pick(r, pairs);
    [weak, resist] = p ?? [null, null];
  } else [weak, resist] = [elementType(type.weak), elementType(type.resist)];
  const immune = false; // D-1000: no Immune roll; D-1185: Resist is a flat x0.5 (P.fight.typeResist), no star
  // R99 (Enemy Mods section 1): the T3 counter mods, from an even deal of about 4 (D-0310; the card call may pick another from the deal):
  // hard and nightmare one, easy and medium none (P.quest.modsPerQuest; the nightmare's T4 is quest.elite below)
  const n = q.modsPerQuest[difficulty] ?? 0, deal = n ? shuffle(r, [...BATTLE_MODS]).slice(0, q.modDeal) : [];
  const mods: BattleMod[] = deal.slice(0, n);
  // the line (D-0305): fights and checks in order, the last a boss fight; checks sit between fights (D-1103 point 158: their count rolled
  // here, shown on the card; dealChecks gives them their nodes once the reward is pulled), then the treasure node (point 153)
  // R88 (E-0387 section 4): fights easy 1, medium 2, hard 2 or 3 at random, nightmare 3 (P.foes.fights)
  const [f0, f1] = P.foes.fights[difficulty] ?? [1, 1], len = { fights: int(r, f0, f1) }, checks = int(r, ...(q.checkCount[difficulty] ?? [1, 1]));
  const gaps = Math.max(1, len.fights - 1), after = Array<number>(len.fights).fill(0); // checks after fight i (never after the boss)
  shuffle(r, Array.from({ length: gaps }, (_, i) => i)).forEach((g, k) => { if (k < checks) after[g]!++; });
  if (checks > gaps) after[gaps - 1]! += checks - gaps;
  const wp = questWp(s, level), budget = Math.round(questBudget(s, size, difficulty, wp) * hazardPay(difficulty, len.fights, Math.max(0, checks - 1))); // D-1103 point 317
  const nodes: QuestNode[] = [];
  const check = (): void => { nodes.push({ kind: 'check', skill: 'Athletics', place: '', prize: null, ends: false }); };
  // D-1102 point 7 (the designer: "for easy quests, just make it a skill check and boss battles"): a one-fight quest's checks come before its boss
  if (len.fights === 1) for (let k = 0; k < checks; k++) check();
  // E-0387 section 4: the leads: easy's one fight an elite's (no boss); medium+ the boss in the last fight, an elite in each normal fight on
  // hard and nightmare, in the first normal fight of P.foes.mediumElite of medium quests (Claude's, point 143)
  const medElite = difficulty === 'medium' && chance(r, P.foes.mediumElite);
  const slots = fightSlots(difficulty, len.fights, Array.from({ length: len.fights }, (_, j) => longQuest(difficulty) || (medElite && j === 0)));
  const foeRoll = P.foes.questRoll[0] + (P.foes.questRoll[1] - P.foes.questRoll[0]) * float(r); // R96: the quest's ±5% roll on its foes
  const deal0 = { difficulty, level, size, foeType: type.name, foeRoll };
  for (let i = 0; i < len.fights; i++) {
    const slot = slots[i]!, line = dealLine(r, deal0, nodes.length, slot, len.fights);
    nodes.push({ kind: 'fight', foes: line.length, boss: slot.lead === 'boss', ...(slot.lead === 'elite' ? { elite: true } : {}), gold: 0, line });
    for (let k = 0; i < len.fights - 1 && k < after[i]!; k++) check();
  }
  nodes.push({ kind: 'treasure', gold: 0, drops: [] });
  const quest: Quest = {
    id, difficulty, level, size, place: dealPlace(s, id, type.name, used), foeType: type.name, foeRoll, weak, resist, immune, mods, nodes, wp, budget,
    title: '', hook: '', foeNames: [], bossName: '', targeted: false,
  };
  if (difficulty === 'nightmare') quest.elite = pick(r, ELITE_MODS); // D-0981, D-0982: one elite mod, the nightmare's only
  if (dealt) quest.faction = stampDeal(s, dealt, id, budget, true); // D-1124: the faction, its envoy, a weird mod at P.factionDeals.weirdChance (point 1588: 30%), the free favour
  Object.assign(quest, questText(s, quest), questFoes(s, quest));
  const fac = factionOf(quest.faction);
  if (fac) quest.hook = factionHook(fac, quest.foeType, questPlace(s, quest)); // D-1124: the envoy's words (the template fallback; the AI writes its own)
  // ui-ai.md: the quest card call picks from these (engine/text/ai.ts); the check skills are the engine's (dealChecks, D-1103 point 155)
  quest.deal = questDeal(s, quest, deal, [], pairs);
  return quest;
}

/**
 * A card's reward (D-1097 points 13, 14: "quests hould decide it ... half of it to be gold, then the other half is given to the LOOT
 * engine"): half its value (the budget) is gold; the other half is a loot pull (engine/loot) at the difficulty's rarity cap and
 * increased rarity (D-1098 points 3, 13), the War Room's ticked kinds leaning their rows (D-1099 point 6). D-1103 points 153-156 (R101):
 * the pull's most valuable piece is the reward check's prize (none: P.quest.prizeGold of the budget in gold, off the gold); the gold
 * (the gold half and the pull's) is split evenly over the fights, the intermediate fights paying theirs as they are won (gold only,
 * point 154) and the last fight's share going with every other piece to the treasure node after it. The paid total is unchanged.
 */
function fillRewards(s: GameState, q: Quest, tilt: readonly string[], squad: Merc[], off: readonly string[] = []): void {
  // D-1127: a debtor's raid carries its faction for the weird mod only: it pays from the general table (no Favour row; the debt stays)
  // D-1100 (D-1099 point 16): the card pays its difficulty's share of the budget in gold (70 / 60 / 50 / 40%), the rest goes to the loot engine (its own gold on top)
  // D-1126 (point 478): a danger's "rewards +N%" raises the card's whole reward (its budget, both halves)
  // R96 (D-1103 point 83, the designer: "the variance should also vary the enemy strength, not just the rweard"; point 628: "dont we have
  // quest reward variance like 10%? how come the rewards are exactly the same at 18 gold?"): the quest's one roll (P.foes.questRoll,
  // ±5%) moves its reward with its foes; the mean is 1, so the table's expected pay is unchanged
  const budget = rewardBudget(q);
  const half = Math.round(budget * goldShare(q.difficulty)), odds = difficultyOdds(q.difficulty);
  // D-1124 (D-1103 point 398): a faction quest pulls from its faction's own table, with the Favour row (point 399)
  const pull = q.faction && !q.threat ? factionLoot(s, q.faction.id, budget - half, { difficulty: q.difficulty, level: q.level, deal: true, lean: tilt, leanMult: leanMult(s), from: 'quest', off })
    : loot(s, budget - half, { odds, gold: off.includes('gold') ? 0 : goldChance(q.difficulty), level: q.level, from: 'quest', difficulty: q.difficulty, lean: tilt, leanMult: leanMult(s), off: off.filter(k => k !== 'gold') }); // D-1100 point 28: its difficulty's Gold chance // D-1099 point 6: each ticked kind leans its own row
  q.targeted = tilt.length > 0;
  const drops = [...pull.drops];
  let left = Math.max(0, half + pull.gold), prize: CheckPrize | null = null;
  if (q.nodes.some(n => n.kind === 'check')) {
    // the prize: the most valuable piece worth at most P.quest.prizeCap of the budget (D-1103 point 212), else gold (point 154)
    const top = drops.filter(d => d.value <= budget * P.quest.prizeCap).reduce<Drop | null>((a, d) => (!a || d.value > a.value ? d : a), null);
    if (top) { drops.splice(drops.indexOf(top), 1); prize = { kind: 'drop', drop: top }; }
    else { const amount = Math.min(left, Math.round(budget * P.quest.prizeGold)); left -= amount; prize = { kind: 'gold', amount }; }
    dealChecks(s, q, squad, prize);
  }
  dealRooms(s, q);
  const fights = q.nodes.filter(n => n.kind === 'fight');
  const each = Math.floor(left / fights.length), last = left - each * (fights.length - 1);
  fights.forEach((n, i) => { if (n.kind === 'fight') n.gold = i === fights.length - 1 ? 0 : each; });
  const chest = q.nodes.find(n => n.kind === 'treasure');
  if (chest?.kind === 'treasure') { chest.gold = last; chest.drops = drops; }
  // D-1103 point 1236 (the designer: "source hint from tickets ... gives them a little background where they were found"): every Unknown
  // the quest pays, a lootbox's too, carries the quest's place for its recruit writer
  const where = questPlace(s, q), stamp = (d: Drop): void => { if (d.kind === 'ticket') d.ticket.where = where; else if (d.kind === 'box') d.box.contents.forEach(stamp); };
  pull.drops.forEach(stamp);
}

/**
 * D-0804, D-0828: last week's nightmare, if it still stands this week: not sent (`last`, the run that just ended: a squad sent on it,
 * won or lost, clears it, so a nightmare is one try) and within its P.quest.nightmareWeeks. It stands even if the upgrade went dark,
 * until its clock ends; a new one needs the upgrade running.
 */
function standingNightmare(s: GameState, last: Run | null): Quest | null {
  const q = s.quest.board.find(x => x.difficulty === 'nightmare');
  return !q || (q.stands ?? 0) < s.week || last?.quest.id === q.id ? null : q;
}

/**
 * Roll the week's board (D-0305, D-0804): easy and medium, the hard with the War Room's Hard quests upgrade, at the world level
 * (D-1103 point 1603: the Prestige tier), the War Room's Effectiveness (the budget, D-1019) and the target as it
 * stands now. A standing nightmare (standingNightmare) is carried as it is, its facts and AI card untouched; with none and the
 * Nightmare quests upgrade running a new one is dealt at this week's world level (never eased, D-0750) and stands
 * P.quest.nightmareWeeks weeks. `last`: the run of the week that just ended (null on the first board, or with no quest sent).
 */
export function makeBoard(s: GameState, last: Run | null = null): Quest[] {
  const size = worldSquad(s), world = worldLevel(s), squad = boardSquad(s, 3);
  // D-1102 point 8 (the designer: "remove the \"level of quest go down by 1\" when you do nothing. you can control the level if too high by
  // reducing prestige enough."): the board is made at the world level; a week with no quest sent no longer eases it (was D-0750)
  const level = world;
  const two = boardSquad(s, squadSize(s));
  const standing = standingNightmare(s, last);
  // D-1127: the live threat cards stand to their deadline, one try: a squad sent on one, won or lost, ends it
  const threats = s.quest.board.filter(q => q.threat && (q.stands ?? 0) >= s.week && last?.quest.id !== q.id);
  // D-1103 point 338: no two cards of a week at one LOCATION (a standing nightmare's and a threat's place count)
  const used = new Set<string>([...(standing?.place ? [questLocation(standing).dir] : []), ...threats.filter(q => q.place && !atHome(q)).map(q => questLocation(q).dir)]); // D-1103 point 887: a raid at home holds no LOCATION
  // D-1124 (D-1103 point 402): each card first rolls faction-or-not (no draw while no faction deals work)
  const nm = mixOf(boardMix(s)).nightmare; // point 1244: a fresh nightmare comes with a nightmare mix only (a standing one stays)
  const diffs = weeklyDiffs(s), n = diffs.length + (!standing && nm ? 1 : 0);
  const opening = openingDeals(s, 'quest'); // D-1103 point 1333: a War starting this week deals one of this week's cards for sure
  const work = firstWorkDeal(s); // D-1103 point 1657
  if (work) opening.unshift(work);
  const first = embassyDeal(s); // D-1103 point 1410: the Embassy's first week deals a faction quest for sure (a War's opening one counts)
  if (first && !opening.length) opening.push(first);
  const weekly = diffs.map((d, i) => { const deal = opening[i] ?? rollDeal(s, 'quest', n); return makeQuest(s, d, cardSize(d, s), level, d === 'easy' ? two : squad, used, deal); }); // D-0991, D-1105
  const fresh = !standing && nm ? makeQuest(s, 'nightmare', cardSize('nightmare', s), world, squad, used, rollDeal(s, 'quest', n)) : null;
  if (fresh) fresh.stands = s.week + P.quest.nightmareWeeks - 1;
  const made = fresh ? [...weekly, fresh] : weekly;
  const tilt = targetingOpen(s) ? s.quest.target.kinds : [];
  regionCards(s, made, [...made, ...(standing ? [standing] : []), ...threats], used); // D-1103 point 1012: before the conditions stamp the cards
  // D-0406, D-1126: the quest conditions (all quests', and the card's region's by its LOCATION's biome), stamped on each card before its
  // rewards are filled, so the odds, the foes, the loot budget and the gold all read the same
  for (const q of made) Object.assign(q, questStamp(s, q));
  for (const q of made) fillRewards(s, q, tilt, q.difficulty === 'easy' ? two : squad, offKinds(s));
  for (const q of made) Object.assign(q.place, questSky(s, q)); // D-1103 point 248 (D-1114): a quest condition's weather wins over the deal (Dread Fog fog, Blood Moon night, a region's storm)
  // D-1103 point 1186 (the designer: "same for ordinary quests, nobody reads them. so just make a bunch of quest titles and texts and pick
  // randomly. so we skip the extra \"generate quest titles and flavor\" at end week." / "for normal quest should be per LOCATION"): no card
  // call; the card's title and shout from its LOCATION's written pool (E-0470), by hash; foe names come with the run call (point 1187)
  for (const q of made) cardText(s, q, [...made, ...(standing ? [standing] : []), ...threats]);
  return [...(standing ? [...weekly, standing] : made), ...threats];
}

/**
 * D-1103 point 1444 (the designer: "so i asked you whenever cold war / conflict breaks out, a related quest is guarnateed right? its
 * missing?"): a conflict's opening card, added to this week's board when its work can't be an office offer (a Trade or Cold war with the
 * Contracts Office unbuilt, dark, or dealing none of its kinds). A card of the week's first difficulty, made as makeBoard makes one.
 */
export function conflictCard(s: GameState, deal: DealPick): Quest {
  const board = s.quest.board, d = weeklyDiffs(s)[0] ?? 'medium', squad = boardSquad(s, d === 'easy' ? squadSize(s) : 3);
  const used = new Set(board.filter(q => q.place && !atHome(q)).map(q => questLocation(q).dir));
  const q = makeQuest(s, d, cardSize(d, s), worldLevel(s), squad, used, deal);
  regionCards(s, [q], [...board, q], used);
  Object.assign(q, questStamp(s, q));
  fillRewards(s, q, targetingOpen(s) ? s.quest.target.kinds : [], squad, offKinds(s));
  Object.assign(q.place, questSky(s, q));
  cardText(s, q, [...board, q]);
  board.push(q);
  return q;
}

/** D-1219 (FT-051): a debtor's raid is its faction's own forces (its faction type); Soldiers with no faction. */
const debtFoe = (t: QuestThreat): string => factionFoeType(FACTION[t.faction ?? '']?.race ?? '')?.name ?? 'Soldiers';
/**
 * D-1127 (D-1103 points 481-487; the Events page "Threats"): a threat card, an extra card on the board (never one of its places). Its
 * level comes from Prestige like every quest's: a raid (or a debtor's) at the board's top open difficulty, the nightmare aside, at the
 * world level (D-1103 point 501, D-1131: point 486's level above it dropped), paid as the time's ordinary quests ("about the same
 * rewards"); the escape attempt at that difficulty held to medium, at the world level too. A debtor's raid carries its faction for its weird mod, half
 * the time (P.factionDeals.weirdChance), and pays no favour. It stands to `t.due` (its deadline); the conditions stamp it as any card.
 */
/** D-1103 point 1186: a card's title and crier's shout, dealt by hash from its LOCATION's pool: one naming its kind of foe, else one naming
 *  none; a title another card of the board has is passed over. A raid at home keeps its own (no LOCATION); a faction's card its envoy's hook. */
export function cardText(s: GameState, q: Quest, board: readonly Quest[]): void {
  if (!q.place?.dir || atHome(q)) return;
  const pool = QUEST_CARDS[q.place.dir] ?? [], own = pool.filter(e => e.foe === q.foeType), xs = own.length ? own : pool.filter(e => e.foe === 'none');
  if (!xs.length) return;
  const at = hash(`${s.seed}:${q.id}:card`) % xs.length, taken = new Set(board.filter(o => o.id !== q.id).map(o => o.title));
  const e = xs.map((_, i) => xs[(at + i) % xs.length]!).find(x => !taken.has(x.title)) ?? xs[at]!;
  q.title = e.title;
  if (!q.faction) q.hook = e.hook; // a faction's card keeps its envoy's own words (questText, D-1124)
}

export function makeThreatQuest(s: GameState, t: QuestThreat): Quest {
  const world = worldLevel(s), top: Difficulty = hardOpen(s) ? 'hard' : mediumOpen(s) ? 'medium' : 'easy';
  // D-1103 point 1513 (the designer: "make 'raiders at the gate' at most medium difficulty"): the bandits' raid, as the escape, tops out at medium
  const d: Difficulty = (t.kind === 'escape' || t.kind === 'raid') && top === 'hard' ? 'medium' : top;
  const squad = d === 'easy' ? boardSquad(s, squadSize(s)) : boardSquad(s, 3);
  const used = new Set(s.quest.board.filter(q => q.place && !atHome(q)).map(q => questLocation(q).dir));
  const q = makeQuest(s, d, cardSize(d, s), world, squad, used, null, t.kind === 'raid' ? { foe: t.raiders ?? 'Bandits' } : t.kind === 'debt' ? { foe: debtFoe(t) } : {});
  q.threat = t;
  q.stands = t.due;
  const f = t.faction ? FACTION[t.faction] : undefined;
  if (f) q.faction = { id: f.id, envoy: envoyName(s, f), ...(float(s.rng) < P.factionDeals.weirdChance ? { weird: rollWeird(s.rng, f) } : {}), favour: {} };
  Object.assign(q, questStamp(s, q));
  fillRewards(s, q, targetingOpen(s) ? s.quest.target.kinds : [], squad, offKinds(s));
  Object.assign(q.place, questSky(s, q));
  // D-1103 points 887-888: a raid on the base (the bandits' or a debtor's) is fought at home, in the hold's rooms; the LOCATION dealt above
  // stays for its curios (the raiders' gear at the checks and the hoard), its weather and its region's conditions (Claude's), as dealt
  if (t.kind !== 'escape') { q.place.home = true; homeRooms(s, q); }
  return q;
}

/**
 * Read helper (both boards, D-0804): the board's places the War Room's upgrades open, while not on this week's board: the hard
 * quest and the nightmare, each with the upgrade that opens it in words (`next`: bought, it comes with next week's board).
 */
export interface LockedPlace { difficulty: 'medium' | 'hard' | 'nightmare'; title: string; line: string; next: boolean }
export function lockedPlaces(s: GameState): LockedPlace[] {
  const out: LockedPlace[] = [], on = (d: Difficulty): boolean => s.quest.board.some(q => q.difficulty === d);
  // D-1103 point 1244: an upgrade bought whose cards the picked mix leaves out: the War Room's card picks the mix
  const dealt = (d: Difficulty): boolean => d === 'nightmare' ? mixOf(boardMix(s)).nightmare : mixCards(s, boardMix(s)).includes(d);
  const left = (d: 'medium' | 'hard' | 'nightmare', title: string): LockedPlace =>
    ({ difficulty: d, title, line: `Not dealt: the War Room deals ${mixText(s, boardMix(s))} (pick the quests dealt on its card)`, next: false });
  const tierOf = (id: string): number => treeOf('War Room').find(x => x.id === id)?.tier ?? 1; // D-1006: the ladder's tiers, from the goods page
  if (!on('medium') && !on('hard')) out.push(mediumOpen(s) && !dealt('medium') ? left('medium', 'Medium quest') : mediumOpen(s)
    ? { difficulty: 'medium', title: 'Medium quest', line: "Medium Quests bought: a medium quest comes with next week's board", next: true }
    : { difficulty: 'medium', title: 'Medium quest', line: "Opens with the War Room's Medium Quests upgrade. Medium and harder quests pay more and take a squad of three; battle items (the Arsenal) ease them", next: false });
  if (!on('hard')) out.push(hardOpen(s) && !dealt('hard') ? left('hard', 'Hard quest') : hardOpen(s)
    ? { difficulty: 'hard', title: 'Hard quest', line: 'Hard Quests bought: a hard quest comes with next week\'s board', next: true }
    : { difficulty: 'hard', title: 'Hard quest', line: `Opens with the War Room's Hard Quests upgrade (War Room tier ${tierOf(HARD_NODE)})`, next: false });
  if (!on('nightmare')) out.push(nightmareOpen(s) && !dealt('nightmare') ? left('nightmare', 'Nightmare quest') : nightmareOpen(s)
    ? { difficulty: 'nightmare', title: 'Nightmare quest', line: "Nightmare Quests bought: a nightmare quest comes with next week's board", next: true }
    : { difficulty: 'nightmare', title: 'Nightmare quest', line: `Opens with the War Room's Nightmare Quests upgrade (War Room tier ${tierOf(NIGHTMARE_NODE)}). It is always Lv ${P.quest.nightmareMinLevel} or higher, stays up to ${P.quest.nightmareWeeks} weeks and is replaced once a squad is sent`, next: false });
  return out;
}

/** The reward's budget as paid (fillRewards): the card's budget × a danger's rewards +N% (D-1126) × the quest's one roll (R96, D-1103 point 628)
 *  × a faction quest's weird mod pay (D-1103 point 1588: P.factionDeals.weirdPay). */
export const rewardBudget = (q: Quest): number => Math.round(q.budget * (q.rewardMult ?? 1) * (q.foeRoll ?? 1) * (q.faction?.weird ? P.factionDeals.weirdPay : 1));
/** A quest's loot pieces in line order: the reward check's prize first, then the treasure's (both UIs' drop chips, the card call's lines). */
export const questDrops = (q: Quest): Drop[] =>
  q.nodes.flatMap(n => (n.kind === 'check' ? (n.prize?.kind === 'drop' ? [n.prize.drop] : []) : n.kind === 'treasure' ? n.drops : []));
/** A quest's gold for a full win, every check passed (before Favourable Omens and the squad's CHA): the fights', the treasure's and a gold prize. */
export const lineGold = (q: Quest): number =>
  q.nodes.reduce((a, n) => a + (n.kind === 'check' ? (n.prize?.kind === 'gold' ? n.prize.amount : 0) : n.gold), 0);
/** Sum of a quest's drop values and gold: its budget as generated, give or take the loot's ±10% a draw (D-1098 point 32). */
export const questValue = (q: Quest): number => questDrops(q).reduce((a, d) => a + d.value, 0) + lineGold(q);
/** A card's reward in words, both UIs: its gold for a full win (before the squad's CHA) and each drop as dealt: "80 gold + 10 wood + a 1★ recruit Unknown". */
export { dropWords } from '../loot';
export const rewardText = (q: Quest): string => [`${questGold(q)} gold`, ...questDrops(q).map(dropWords)].join(' + ');
export const questGold = (q: Quest): number => Math.round(lineGold(q) * (q.goldMult ?? 1)); // D-0406: Favourable Omens
/** A check's stake in words, both UIs (D-1103 point 154): the reward check's prize ("prize: a 2★ lootbox"), a hazard's kind and effect. */
export const checkStakeText = (n: Extract<QuestNode, { kind: 'check' }>): string =>
  n.prize ? `prize: ${n.prize.kind === 'gold' ? `${n.prize.amount} gold` : dropWords(n.prize.drop)} (a fail loses it)` : `hazard: ${hazardText(n)}`;
/** D-1114: a hazard's effect in words (points 210-217; h as applied): "Weaken: a fail leaves the squad −33% damage in the next fight". */
export function hazardText(n: Extract<QuestNode, { kind: 'check' }>): string {
  const { kind, h } = hazardOf(n), pc = (x: number): number => Math.round(x * 100), hp = pc(h * P.foes.fightShare), w = HAZARD_WORD[kind];
  switch (kind) {
    case 'gate': return `${w}: a fail ends the quest`;
    case 'wound': return `${w}: a fail injures the merc who tries`;
    case 'injure': return `${w}: a fail costs each merc ${hp}% of max HP`;
    case 'healing': return `${w}: a pass heals the squad ${hp}% of its max HP, the most hurt first (the fight before it has ${pc(h)}% more foe HP)`;
    case 'strengthen': return `${w}: a pass gives the squad +${pc(h)}% damage in the next fight (its foes have ${pc(h)}% more HP)`;
    case 'weaken': return `${w}: a fail leaves the squad −${pc(1 - 1 / (1 + h))}% damage in the next fight`;
  }
}
