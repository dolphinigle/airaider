// engine/quest/board: the weekly board (easy and medium; the hard and a standing nightmare with the War Room's upgrades, D-0804), the value budget (D-1019) and its drops, and
// targeting. Design: docs/design/quests.md ("The board", "The quest card", "The value budget", "The War Room", Open details);
// numbers: balance.md "Quests".

import { P, levelValue } from '../params';
import { chance, int, pick, shuffle, weighted } from '../rng';
import { BATTLE_MODS, DAMAGE_TYPES, ELITE_MODS, FAMILIES, FAMILY_TYPES, GOODS, STARRED_MODS, WORK_SKILLS, type BattleMod, type DamageType, type Family, type SkillName, type StarredMod } from '../data';
import type { CheckOutcome, Difficulty, Drop, GameState, Merc, Quest, QuestNode, Run, TargetKind, Ticket, TicketKind } from '../types';
import { newId } from '../util';
import { questDeal, questFoes, questRequest, questText } from '../text';
import { power } from '../fight';
import { abilityLevel, kindWeight, newTicket, plainTicketValue, ticketKinds, ticketValue } from '../roster';
import { activeNodes, buildingEff, goodValue, rungsPaid, treeOf } from '../base';
import { questStamp } from '../events/read';
import { dropItem, itemGold } from '../inventory';
import { checkChance } from './run';
import { arsenalE } from './items';

export const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'nightmare'];
/** D-0804: the War Room's two board upgrades (data: docs/production-chains.html, the War Room's card). */
export const HARD_NODE = 'special:Hard quests';
/** D-0991 (the Quest Rework's ladder): the War Room's upgrade that brings medium quests onto the board. */
export const MEDIUM_NODE = 'special:Medium quests';
export const NIGHTMARE_NODE = 'special:Nightmare quests';
/** D-0940: the War Room's upgrade that opens quests for three. */
export const SQUAD3_NODE = 'special:Squads of three';
const warRoomRuns = (s: GameState, id: string): boolean => { const b = s.base.buildings['War Room']; return !!b && (activeNodes(s, b)[id] ?? 0) > 0; };
/** D-0804: the weekly board holds the hard quest while the Hard quests upgrade is bought and running (D-0801 item 3). */
export const hardOpen = (s: GameState): boolean => warRoomRuns(s, HARD_NODE);
/** D-0991: the board holds medium quests while the Medium quests upgrade is bought and running. */
export const mediumOpen = (s: GameState): boolean => warRoomRuns(s, MEDIUM_NODE);
/**
 * D-0991, the War Room's ladder (designer 2026-11-20): the weekly cards by the War Room's tier and upgrades. Start: three easy.
 * Medium quests (tier 1): two easy and a medium. From War Room tier 2 the board holds four weekly cards: two easy and two medium;
 * Hard quests (tier 3): easy, medium, medium, hard; Nightmare quests (tier 4): easy, medium, hard, hard (the standing nightmare is the
 * fifth card, makeBoard). One easy card stays at every stage (the fallback for a company that fell behind).
 */
export function weeklyDiffs(s: GameState): Difficulty[] {
  const tier = s.base.buildings['War Room']?.tier ?? 0;
  const top: Difficulty[] = hardOpen(s) ? (nightmareOpen(s) ? ['medium', 'hard', 'hard'] : ['medium', 'medium', 'hard'])
    : mediumOpen(s) ? (tier >= 2 ? ['medium', 'medium'] : ['medium']) : [];
  const n = Math.max(tier >= 2 ? 4 : 3, top.length + 1);
  return [...Array<Difficulty>(n - top.length).fill('easy'), ...top];
}
/** D-0804: a nightmare quest is dealt while the Nightmare quests upgrade is bought and running. */
export const nightmareOpen = (s: GameState): boolean => warRoomRuns(s, NIGHTMARE_NODE);
/** D-0940: squads of three open while the Squads of three upgrade is bought and running. */
export const squad3Open = (s: GameState): boolean => warRoomRuns(s, SQUAD3_NODE);
/** The hard quest's shape (three fights, the Immune roll, the Long quest matchup): the hard and the nightmare (D-0804). */
export const longQuest = (d: Difficulty): boolean => d === 'hard' || d === 'nightmare';
/** D-0804: a standing nightmare's weeks left on the board, this one counted (1 = its last week); null for a weekly card. */
export const weeksLeft = (s: GameState, q: Quest): number | null => (q.stands == null ? null : Math.max(0, q.stands - s.week + 1));
/** A plain drop slot's kinds: gold, goods or an Unknown of a kind dealt now (roster's ticketKinds: D-0427 no relic, a Material only once the forge stands, D-0428 a captive only once the pens stand). */
export type DropKind = 'gold' | TicketKind | 'goods';
/**
 * The War Room's targetable reward kinds (D-0305). D-0426 item 4 (Claude's reading): a Material is a rare find, never ordered, so
 * it is not a target (a ticked Material guaranteed one a week); it drops only from the plain kind roll.
 */
export const TARGET_KINDS: TargetKind[] = ['gold', 'recruit', 'captive', 'goods'];

/**
 * Squad size by the game's progress, 1 → 2 → 3 (D-0293), never above the roster. balance.md (E-0039 r4): size 2 once the 2nd best
 * fighter (merc level, battle skill held) reaches its row's level. D-0940: size 3 once the War Room's Squads of three upgrade runs
 * and the roster holds three fighters (no level asked).
 */
/** D-0984: an easy quest asks a squad of at most two, whatever the War Room's upgrades. */
export const cardSize = (d: Difficulty, size: 1 | 2 | 3): 1 | 2 | 3 => (d === 'easy' ? (Math.min(2, size) as 1 | 2) : size);
const fighterLevels = (s: GameState): number[] => s.roster.mercs.filter(m => m.battle.length).map(m => m.level).sort((a, b) => b - a);
export function squadSize(s: GameState): 1 | 2 | 3 {
  const lv = fighterLevels(s);
  let size = 1;
  for (const [level, n] of P.quest.squadSize) if ((lv[n - 1] ?? (n === 1 ? 1 : 0)) >= level) size = n;
  if (squad3Open(s) && lv.length >= 3) size = 3;
  return Math.max(1, Math.min(3, size, s.roster.mercs.length)) as 1 | 2 | 3;
}

/** The next squad-size step in words for both UIs: `line` follows "Next squad size: N", `short` labels the locked seat. */
export interface SquadStep { size: number; line: string; short: string }
/** Read helper (board): the next squad-size step and how far the roster is from it, so the player sees the goal
 *  (E-0039 playtest r5: a step came with nothing on screen saying so). D-0940: squad 3's step is the War Room's upgrade. */
export function nextSquadStep(s: GameState): SquadStep | null {
  const size = squadSize(s), lv = fighterLevels(s);
  const row = P.quest.squadSize.find(([, n]) => n > size);
  if (row) { const [level, n] = row; return { size: n, line: `once a ${n === 2 ? '2nd' : `${n}th`} fighter reaches Lv ${level} (now Lv ${lv[n - 1] ?? 0})`, short: `Lv ${level} fighter opens this` }; }
  if (size >= 3) return null;
  if (!squad3Open(s)) {
    const tier = treeOf('War Room').find(x => x.id === SQUAD3_NODE)?.tier ?? 2;
    return { size: 3, line: `with the War Room's Squads of Three upgrade (War Room tier ${tier})${lv.length < 3 ? ` and a 3rd fighter (you have ${lv.length})` : ''}`, short: 'Squads of Three opens this' };
  }
  return { size: 3, line: `once a 3rd fighter joins (you have ${lv.length})`, short: 'a 3rd fighter opens this' };
}

/**
 * D-1019: a merc's WP on a quest of `level`: BASE WP at that level (P.base.wpBase + P.quest.wpPerLevel a level above 1) × (1 + the
 * War Room's Effectiveness: the War Room is the squad's building). A company that neglects the War Room earns quests at base WP.
 */
export const questWp = (s: GameState, level: number): number => (P.base.wpBase + P.quest.wpPerLevel * (level - 1)) * (1 + buildingEff(s, 'War Room'));
/** D-1019: the difficulty's balanced pack in merc WP (P.quest.pack's tiers at P.quest.itemWp), before the Arsenal's discount. */
export const packWp = (difficulty: Difficulty): number => (P.quest.pack[difficulty] ?? []).reduce((a, tier) => a + (P.quest.itemWp[tier - 1] ?? 0), 0);
/**
 * A quest's value budget in gold (D-0305, D-1019; balance-numbers.md "Quest reward budgets"): (mercs × a merc's WP + the balanced
 * pack's items ÷ the Arsenal's E) × the difficulty's multiplier, at the peg. `wp`: the merc's WP (questWp; a dealt card's own, Quest.wp).
 */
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
 * quests.md Open details "Check skills" (Claude's reading, E-0039 r5, r7): the check-skill deal leads with up to
 * P.quest.checkSquadDeal skills the board's squad answers (passes at least checkSquadMin), drawn at random from all it answers
 * (r7: the top two by odds made nearly every check Nature or Athletics, playtest 5); the rest are skills someone on the roster
 * answers (bring a specialist), never a skill nobody holds (E-0043 r8b). `best` is that squad's odds per skill.
 */
function checkDeal(s: GameState, squad: Merc[], level: number): { squadPart: SkillName[]; rest: SkillName[]; best: (k: SkillName) => number } {
  const q = P.quest;
  const oddsOf = (ms: Merc[]) => (k: SkillName): number => Math.max(0, ...ms.map(m => checkChance(m, k, level)));
  const best = oddsOf(squad), anyone = oddsOf(s.roster.mercs);
  const ranked = shuffle(s.rng, WORK_SKILLS).sort((a, b) => best(b) - best(a)); // ties fall in random order
  const answered = ranked.filter(k => best(k) >= q.checkSquadMin);
  // a squad that answers fewer than two takes the roster's answers next (bring a specialist), then its own best odds
  const fallback = [...answered, ...ranked.filter(k => !answered.includes(k) && anyone(k) >= q.checkSquadMin), ...ranked.filter(k => !answered.includes(k))];
  const squadPart = shuffle(s.rng, answered.length >= 2 ? answered : [...new Set(fallback)].slice(0, 2)).slice(0, q.checkSquadDeal);
  // E-0043 r8b: the rest are only skills someone on the roster answers, so every check is one the player can answer by bringing
  // that merc (E-0042: the random fill named skills nobody held, 5% checks at 48–84 g each, a recurring tax); none: squad skills only
  const others = ranked.filter(k => !squadPart.includes(k));
  const rest = shuffle(s.rng, others.filter(k => anyone(k) >= q.checkSquadMin)).slice(0, Math.max(0, q.checkSkillDeal - squadPart.length));
  return { squadPart, rest, best };
}

/** A merc's fighting strength at a (decimal) level: HP × damage a second from the level table (D-0297), so strength means map back to a level. */
const strengthAt = (level: number): number => levelValue(level, 'mercHp') * levelValue(level, 'mercDps');

/**
 * quests.md Open details: the level of the strongest squad of the card's size (by Power, then level; D-0521: it only clamps the
 * world level, worldLevel), as the level whose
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

/** D-0507 item 1, D-0520, D-0521: the world level before the clamp, from the base's progress (Prestige rungs paid). */
export const worldFromRungs = (rungs: number): number => Math.round(P.quest.worldBase + P.quest.worldPerRung * rungs);

/**
 * D-0507 item 1, D-0520, D-0521 (quests.md "Quest level"): the board's world level: the base's progress (worldFromRungs), clamped to
 * the board squad's fighting level (squadLevel, used only here) less P.quest.worldClampDown and plus worldClampUp, and to the level table.
 */
export function worldLevel(s: GameState, size: number): number {
  const band = squadLevel(s, size), raw = worldFromRungs(rungsPaid(s));
  return Math.max(1, Math.min(P.fight.table.length, band + P.quest.worldClampUp, Math.max(band - P.quest.worldClampDown, raw)));
}

/**
 * Read helper (the board's threat line, both UIs; D-0521): the board's world level (its medium card's level as dealt), the board
 * squad's fighting level now, and the rungs until the world rises (projected from worldFromRungs; null while the clamp holds it).
 */
export function worldView(s: GameState): { threat: number; full: number; band: number; risesIn: number | null; line: string } | null {
  // D-0991: a board of three easy cards reads the threat off an easy card (its offset taken back)
  const med = s.quest.board.find(q => q.difficulty === 'medium') ?? s.quest.board.find(q => q.difficulty === 'hard') ?? s.quest.board.find(q => q.difficulty === 'easy');
  if (!med) return null;
  // `threat` the level the board's quests are made at; `full` the world level before D-0750's easing (they differ after skipped weeks)
  const threat = Math.max(1, med.level - (P.quest.levelOffset[med.difficulty] ?? 0)), full = threat + (med.eased ?? 0), rungs = rungsPaid(s), weeks = s.quest.skipped ?? 0;
  let risesIn: number | null = null;
  if (worldFromRungs(rungs) === full) { let n = 1; while (worldFromRungs(rungs + n) <= full && n < 100) n++; risesIn = n; }
  const band = squadLevel(s, med.size);
  const lv = med.eased ? `Threat Lv ${full}, eased to Lv ${threat}: no quest for ${weeks} week${weeks === 1 ? '' : 's'}` : `Threat Lv ${threat}`;
  const line = `${lv} · your band Lv ${band} · ${risesIn == null ? 'held to your band' : `rises in ${risesIn} rung${risesIn === 1 ? '' : 's'}`}`;
  return { threat, full, band, risesIn, line };
}

/** D-0750: with no quest sent this week, the level next week's board eases to (the world level now, one more level off; never below 1). */
export function easedNext(s: GameState): number {
  return Math.max(1, worldLevel(s, squadSize(s)) - (s.quest.skipped ?? 0) - 1);
}

/** D-0305: targeting is War Room T2. */
export const targetingOpen = (s: GameState): boolean => (s.base.buildings['War Room']?.tier ?? 0) >= 2;

/** quests.md Open details: goods drops (and the wanted good) come from goods of tier ≤ the base's highest tier + 1. */
export function dropGoods(s: GameState): string[] {
  const top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  return Object.values(GOODS).filter(g => g.tier <= top + 1).map(g => g.name);
}

/** A good's home value in gold (D-0302: value = the WP to make it, at the peg). */
const unitGold = (good: string): number => goodValue(good) * P.base.wpToGold;
/**
 * D-1088 (the designer: "when quest reward gives non gold, it should give it a "discount""): a drop in kind takes P.quest.discount x its
 * worth from the card's value (goods, a Material, a consumable 2/3; a recruit or captive 1/2), so a slot brings more than its gold would.
 */
const inKind = (kind: 'goods' | TicketKind | 'item'): number => P.quest.discount[kind] ?? 1;
/** A unit of a good as a material slot takes it from the card: its home value at the discount. */
const unitCost = (good: string): number => unitGold(good) * inKind('goods');
/** A ticket as an Unknown slot takes it from the card: its worth at its kind's discount. */
const ticketCost = (t: Ticket): number => Math.round(ticketValue(t) * inKind(t.kind));
const plainTicketCost = (kind: TicketKind, level: number): number => Math.round(plainTicketValue(kind, level) * inKind(kind));
/** The tier of a quest's level (P.quest.tierStart): its build materials (P.base.costMaterials) and its slot kinds' weights are that tier's. */
export const questTier = (level: number): number => P.quest.tierStart.filter(l => level >= l).length || 1;

/** A drop's quality star (balance.md; D-0466: its lean budget): 1★, +½★ at P.quest.dropHalfStar.base, another +½★ at its second. */
function dropStar(s: GameState): number {
  const d = P.quest.dropHalfStar;
  if (!chance(s.rng, d.base)) return 1;
  return chance(s.rng, d.second) ? 2 : 1.5;
}

/** An Unknown drop of `kind` (its value from its leans, D-0466), a plain one (no leans) if it overdraws `left`; null if even a plain one doesn't fit. */
function ticketDrop(s: GameState, kind: TicketKind, q: Quest, left: number): Drop | null {
  if (plainTicketCost(kind, q.level) > left) return null;
  let ticket = newTicket(s, kind, dropStar(s), q.level, 'quest');
  if (ticketCost(ticket) > left) ticket = newTicket(s, kind, 1, q.level, 'quest', [], false);
  return { kind: 'ticket', ticket, value: ticketCost(ticket) };
}

/**
 * A drop slot's kind (the designer, 2026-11-20: "reserve 50% for gold. then, other 50% you should vary ... and make 100% using gold"):
 * one named build material, one Unknown, or that slot in gold.
 */
export type SlotKind = 'material' | 'unknown' | 'gold';
/** A slot as dealt before it is sized: its kind; the War Room's wanted slot also names its good or its Unknown's kind. */
type SlotSpec = { kind: 'material'; good?: string } | { kind: 'unknown'; ticket?: TicketKind } | { kind: 'gold' };

/**
 * A material slot: one named good in whole units at its home value x the discount (unitCost, D-1088; no mixed box), the slot's worth rounded to whole
 * units, at least 1, more only while the slots' half (`half` left) holds them; null when one unit overdraws `whole` (the card's value
 * left after the drops dealt, so a fight's gold never goes below 0).
 */
function materialDrop(good: string, worth: number, half: number, whole: number): Drop | null {
  const per = unitCost(good);
  if (per > whole) return null;
  const qty = Math.max(1, Math.min(Math.floor(Math.max(0, half) / per), Math.round(worth / per), Math.floor(whole / per)));
  return { kind: 'goods', good, qty, value: Math.round(qty * per) };
}

/**
 * A slot's kind roll: P.quest.slotKinds by the tier of the quest's level, the War Room's ticked kinds leaning it (× P.quest.targetTilt):
 * goods leans the material, a recruit or captive the Unknown, gold the gold (D-0305: kind only, never the item).
 */
function slotKind(s: GameState, tilt: readonly string[], level: number): SlotKind {
  const w = P.quest.slotKinds[questTier(level) - 1] ?? { material: 0, unknown: 0, gold: 1 }, t = P.quest.targetTilt, ks = ticketKinds(s);
  const lean = (on: boolean): number => (on ? t : 1);
  return weighted(s.rng, ['material', 'unknown', 'gold'] as SlotKind[], k => (k === 'material' ? w.material * lean(tilt.includes('goods'))
    : k === 'unknown' ? (ks.length ? w.unknown * lean(ks.some(x => tilt.includes(x))) : 0) : w.gold * lean(tilt.includes('gold'))));
}
/** An Unknown slot's kind: by the kinds dealt now (P.quest.unknownKinds; captives with the pens, Materials with the forge), a ticked one × P.quest.targetTilt. */
const slotTicketKind = (s: GameState, tilt: readonly string[]): TicketKind => weighted(s.rng, ticketKinds(s), k => kindWeight(s, k) * (tilt.includes(k) ? P.quest.targetTilt : 1));

/** One quest's skeleton: level, family, mods, the node line (D-0305, D-0310). Drops and gold come after (fillRewards). */
function makeQuest(s: GameState, difficulty: Difficulty, size: 1 | 2 | 3, baseLevel: number, squad: Merc[]): Quest {
  const r = s.rng, q = P.quest;
  const id = newId(s, 'q'), level = Math.max(1, baseLevel + (q.levelOffset[difficulty] ?? 0));
  // D-0310: the family fixes Weak and Resist; Unknown takes a pair from a deal of about 3 or none (fallback: the engine's pick)
  const family = pick(r, FAMILIES) as Family;
  let weak: DamageType | null, resist: DamageType | null;
  const pairs: ([DamageType, DamageType] | null)[] = [];
  if (family === 'Unknown') {
    pairs.push(null);
    for (let i = 0; i < q.unknownPairDeal; i++) { const [w, x] = shuffle(r, DAMAGE_TYPES); pairs.push([w!, x!]); }
    const p = pick(r, pairs);
    [weak, resist] = p ?? [null, null];
  } else ({ weak, resist } = FAMILY_TYPES[family]);
  const immune = false; // D-1000: Immune folds into Resist's top stars (no Immune roll)
  // D-0295, D-0310: battle mods picked from a deal of about 4; the boss is in every last fight, so it is not dealt;
  // the pairs in P.quest.modApart never share a quest (Swarm / Single target set the foe count; r5: the stall pairs).
  const deal = shuffle(r, BATTLE_MODS.filter(m => m !== 'Boss')).slice(0, q.modDeal);
  const mods: BattleMod[] = [];
  const apart = (a: string, b: string): boolean => q.modApart.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (const m of deal) {
    if (mods.length >= (q.modsPerQuest[difficulty] ?? 1)) break;
    if (mods.some(x => apart(x, m))) continue;
    mods.push(m);
  }
  // the line (D-0305): fights and checks in order, the last a boss fight; checks sit between fights
  const len = q.length[difficulty]!, cd = checkDeal(s, squad, level), skills = [...cd.squadPart, ...cd.rest];
  let si = 0, ri = 0; // each check: a squad skill (checkSquadSkill), else one of the rest of the deal (quests.md Open details)
  const nextSkill = (): SkillName => (cd.rest.length && (si >= cd.squadPart.length || !chance(r, q.checkSquadSkill)) ? cd.rest[ri++ % cd.rest.length]! : cd.squadPart[si++ % cd.squadPart.length]!);
  const gaps = Math.max(1, len.fights - 1), after = Array<number>(len.fights).fill(0); // checks after fight i (never after the boss)
  shuffle(r, Array.from({ length: gaps }, (_, i) => i)).forEach((g, k) => { if (k < len.checks) after[g]!++; });
  if (len.checks > gaps) after[gaps - 1]! += len.checks - gaps;
  const wp = questWp(s, level), budget = questBudget(s, size, difficulty, wp);
  const nodes: QuestNode[] = [];
  for (let i = 0; i < len.fights; i++) {
    const foes = mods.includes('Swarm') ? P.fight.swarmFoes : mods.includes('Single target') ? 1 : int(r, q.foeCount[0]!, q.foeCount[1]!);
    nodes.push({ kind: 'fight', foes, boss: i === len.fights - 1, gold: 0, drop: null });
    for (let k = 0; i < len.fights - 1 && k < after[i]!; k++) {
      const amount = Math.round(budget * q.checkReward), skill = nextSkill();
      // E-0043 r8b: a failed check costs a fair stake, P.quest.checkStake of what a pass adds (E-0042: an even ±10% made every
      // unanswered check a third of a medium's gold)
      // quests.md Open details: pass grows the reward, fail shrinks it, or on medium and hard, rarely, fails the quest; r5: only
      // a check the board's squad passes at least gateMinChance (D-0305: a check that can fail the quest is answerable)
      const gate = difficulty !== 'easy' && chance(r, q.checkFailChance) && cd.best(skill) >= q.gateMinChance;
      const fail: CheckOutcome = gate ? { kind: 'fail', amount: 0 } : { kind: 'shrink', amount: Math.round(amount * q.checkStake) };
      nodes.push({ kind: 'check', skill, pass: { kind: 'grow', amount }, fail, drop: null });
    }
  }
  // D-1000: a star for every dealt starred mod (an AI swap from the deal keeps one) and the Resist, from the difficulty's list
  const starList = q.modStar[difficulty] ?? [1], stars: Partial<Record<StarredMod, number>> = {};
  for (const m of [...deal, 'Resist'] as string[]) if ((STARRED_MODS as readonly string[]).includes(m)) stars[m as StarredMod] = pick(r, starList);
  const quest: Quest = {
    id, difficulty, level, size, family, weak, resist, immune, mods, stars, nodes, wp, budget,
    title: '', hook: '', foeNames: [], bossName: '', targeted: false,
  };
  if (difficulty === 'nightmare') quest.elite = pick(r, ELITE_MODS); // D-0981, D-0982: one elite mod, the nightmare's only
  // D-0996: a hard quest drops a consumable about one time in four, a nightmare one in two (on a win, on top of the pay)
  if (chance(r, P.items.consumableDrop[difficulty] ?? 0)) quest.itemDrop = dropItem(r);
  Object.assign(quest, questText(s, quest), questFoes(s, quest));
  // ui-ai.md: the quest card call picks from these (engine/text/ai.ts); D-0721: the skills a quest-ending check may take, so a swap re-checks it
  quest.deal = questDeal(s, quest, deal, skills, pairs, skills.filter(k => cd.best(k) >= q.gateMinChance));
  return quest;
}

/**
 * A card's reward (the designer, 2026-11-20): half its value (the budget) is gold, always; the other half is its drop slots
 * (P.quest.drops by difficulty), each worth half ÷ slots and dealt one kind (slotKind): a material slot one named build material of
 * the quest's tier in whole units (materialDrop), an Unknown slot one Unknown (ticketDrop, by the kinds' weights), a gold slot gold.
 * A slot's worth its drop does not take is paid in gold, so the card's total is its value: the fights' gold is the budget less the
 * drops, the checks' expected net (D-1055) and a hard or nightmare win's consumable (D-1057), split evenly over the fights (quests.md
 * Open details "Gold on the line"). `wanted`: the War Room's slot, dealt first. Drops sit on nodes; the boss's node holds the first.
 */
function fillRewards(s: GameState, q: Quest, wanted: SlotSpec | null, tilt: readonly string[]): void {
  const n = P.quest.drops[q.difficulty] ?? 1, worth = q.budget / 2 / n, mats = P.base.costMaterials[questTier(q.level) - 1] ?? [];
  const drops: Drop[] = [];
  // the slots' half left (an Unknown dealt by the roll stays inside it, so the gold half holds) and the card's whole value left (a
  // material's one unit and the War Room's wanted slot may reach into it, as targeting always could; a fight's gold never below 0)
  let half = q.budget / 2, whole = Math.max(0, q.budget - checksNet(q) - itemIn(q));
  for (let i = 0; i < n; i++) {
    const want = i === 0 && wanted ? wanted : null, spec: SlotSpec = want ?? ({ kind: slotKind(s, tilt, q.level) } as SlotSpec);
    let d: Drop | null = null;
    if (spec.kind === 'material') {
      const fits = spec.good ? [spec.good] : mats.filter(g => unitCost(g) <= whole);
      if (fits.length) d = materialDrop(fits.length === 1 ? fits[0]! : pick(s.rng, fits), worth, half, whole);
    } else if (spec.kind === 'unknown') d = ticketDrop(s, spec.ticket ?? slotTicketKind(s, tilt), q, want ? whole : Math.min(half, whole));
    if (!d) continue; // a gold slot, or a drop that does not fit: its worth stays in the gold
    drops.push(d); half -= d.value; whole -= d.value;
    if (want) q.targeted = true;
  }
  const order = shuffle(s.rng, drops);
  const others = shuffle(s.rng, q.nodes.map((_, i) => i).slice(0, -1));
  order.forEach((d, i) => { q.nodes[i === 0 ? q.nodes.length - 1 : others[i - 1]!]!.drop = d; });
  const left = Math.max(0, q.budget - checksNet(q) - itemIn(q) - drops.reduce((a, d) => a + d.value, 0));
  const fights = q.nodes.filter(n => n.kind === 'fight');
  const each = Math.floor(left / fights.length);
  fights.forEach((n, i) => { if (n.kind === 'fight') n.gold = each + (i === fights.length - 1 ? left - each * fights.length : 0); });
}

/**
 * The War Room's wanted slot for next week (D-0305; the designer, 2026-11-20: targeting leans the dealt slots): the named good's material
 * slot (any good the base uses, dropGoods), else one slot of a ticked kind (a recruit or captive: that Unknown; goods: a material of the
 * quest's tier). It lands on one of the newly dealt quests at random among those it fits in (one unit, or a plain Unknown, within the
 * card's value; D-0804: never a standing nightmare). Null when targeting is closed or unset; ticked gold only leans the rolls.
 */
function wantedSlot(s: GameState, board: Quest[]): { quest: Quest; spec: SlotSpec } | null {
  const t = s.quest.target;
  if (!targetingOpen(s)) return null;
  let spec: SlotSpec | null = null;
  if (t.good && GOODS[t.good]) spec = { kind: 'material', good: t.good };
  else {
    const specs: SlotSpec[] = [...ticketKinds(s).filter(k => t.kinds.includes(k as TargetKind)).map(k => ({ kind: 'unknown' as const, ticket: k })), ...(t.kinds.includes('goods') ? [{ kind: 'material' as const }] : [])];
    if (specs.length) spec = pick(s.rng, specs);
  }
  if (!spec) return null;
  const sp = spec;
  const room = (q: Quest): number => q.budget - checksNet(q) - itemIn(q);
  const fits = board.filter(q => (sp.kind === 'unknown' ? plainTicketCost(sp.ticket!, q.level) <= room(q)
    : sp.kind === 'material' ? (sp.good ? [sp.good] : P.base.costMaterials[questTier(q.level) - 1] ?? []).some(g => unitCost(g) <= room(q)) : false));
  if (!fits.length) return null;
  return { quest: pick(s.rng, fits), spec: sp };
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
 * (D-0521: the base's Prestige rungs, clamped to the board squad's fighting level), the War Room's Effectiveness (the budget, D-1019) and the target as it
 * stands now. A standing nightmare (standingNightmare) is carried as it is, its facts and AI card untouched; with none and the
 * Nightmare quests upgrade running a new one is dealt at this week's world level (never eased, D-0750) and stands
 * P.quest.nightmareWeeks weeks. `last`: the run of the week that just ended (null on the first board, or with no quest sent).
 */
export function makeBoard(s: GameState, last: Run | null = null): Quest[] {
  const size = squadSize(s), world = worldLevel(s, size), squad = boardSquad(s, size);
  const level = Math.max(1, world - (s.quest.skipped ?? 0)); // D-0750: one level off a week with no quest sent, never below Lv 1
  const two = boardSquad(s, cardSize('easy', size));
  const weekly = weeklyDiffs(s).map(d => makeQuest(s, d, cardSize(d, size), level, d === 'easy' ? two : squad)); // D-0991, D-0984
  if (level < world) for (const q of weekly) q.eased = world - level;
  const standing = standingNightmare(s, last);
  const fresh = !standing && nightmareOpen(s) ? makeQuest(s, 'nightmare', size, world, squad) : null;
  if (fresh) fresh.stands = s.week + P.quest.nightmareWeeks - 1;
  const made = fresh ? [...weekly, fresh] : weekly;
  const wanted = wantedSlot(s, made);
  const tilt = targetingOpen(s) ? s.quest.target.kinds : [];
  for (const q of made) fillRewards(s, q, wanted?.quest === q ? wanted.spec : null, tilt);
  const stamp = questStamp(s); // D-0406: Quest Danger / Boon, stamped on each card so the odds, the foes and the gold all read the same
  for (const q of made) Object.assign(q, stamp);
  for (const q of made) questRequest(s, q); // ui-ai.md: one quest card call per new board quest (a standing nightmare keeps its card)
  return standing ? [...weekly, standing] : made;
}

/**
 * Read helper (both boards, D-0804): the board's places the War Room's upgrades open, while not on this week's board: the hard
 * quest and the nightmare, each with the upgrade that opens it in words (`next`: bought, it comes with next week's board).
 */
export interface LockedPlace { difficulty: 'medium' | 'hard' | 'nightmare'; title: string; line: string; next: boolean }
export function lockedPlaces(s: GameState): LockedPlace[] {
  const out: LockedPlace[] = [], on = (d: Difficulty): boolean => s.quest.board.some(q => q.difficulty === d);
  const tierOf = (id: string): number => treeOf('War Room').find(x => x.id === id)?.tier ?? 1; // D-1006: the ladder's tiers, from the goods page
  if (!on('medium') && !on('hard')) out.push(mediumOpen(s)
    ? { difficulty: 'medium', title: 'Medium quest', line: "Medium Quests bought: a medium quest comes with next week's board", next: true }
    : { difficulty: 'medium', title: 'Medium quest', line: "Opens with the War Room's Medium Quests upgrade. Medium and harder quests pay more; battle items (the Arsenal) ease them", next: false });
  if (!on('hard')) out.push(hardOpen(s)
    ? { difficulty: 'hard', title: 'Hard quest', line: 'Hard Quests bought: a hard quest comes with next week\'s board', next: true }
    : { difficulty: 'hard', title: 'Hard quest', line: `Opens with the War Room's Hard Quests upgrade (War Room tier ${tierOf(HARD_NODE)})`, next: false });
  if (!on('nightmare')) out.push(nightmareOpen(s)
    ? { difficulty: 'nightmare', title: 'Nightmare quest', line: "Nightmare Quests bought: a nightmare quest comes with next week's board", next: true }
    : { difficulty: 'nightmare', title: 'Nightmare quest', line: `Opens with the War Room's Nightmare Quests upgrade (War Room tier ${tierOf(NIGHTMARE_NODE)}). It stays up to ${P.quest.nightmareWeeks} weeks and is replaced once a squad is sent`, next: false });
  return out;
}

/** D-1055: a quest's checks at their expected net gold: a pass's gain at P.quest.checkAt (the odds at the quest's level) less a fail's stake. */
export const checksNet = (q: Quest): number =>
  Math.round(q.nodes.reduce((a, n) => a + (n.kind === 'check' ? n.pass.amount * P.quest.checkAt - (n.fail.kind === 'shrink' ? n.fail.amount : 0) * (1 - P.quest.checkAt) : 0), 0));
/** Sum of a quest's drop values, gold and its checks' expected net: equals its budget as generated (quests.md checklist 4; D-1055). */
export const questValue = (q: Quest): number =>
  q.nodes.reduce((a, n) => a + (n.drop?.value ?? 0) + (n.kind === 'fight' ? n.gold : 0), 0) + checksNet(q) + itemIn(q);
/** D-1057: the share of the budget a hard or nightmare win's consumable takes: its gold value at the discount (D-1088), at most what the checks leave. */
const itemIn = (q: Quest): number => (q.itemDrop ? Math.min(Math.round(itemGold(q.itemDrop) * inKind('item')), Math.max(0, q.budget - checksNet(q))) : 0);
/** A card's reward in words, both UIs: its gold for a full win (before the squad's CHA) and each drop as dealt: "80 gold + 10 wood + a recruit Unknown". */
export const dropWords = (d: Drop): string => (d.kind === 'goods' ? `${d.qty} ${d.good}` : `a ${d.ticket.star}★ ${d.ticket.kind} Unknown`);
export const rewardText = (q: Quest): string => [`${questGold(q)} gold`, ...q.nodes.flatMap(n => (n.drop ? [dropWords(n.drop)] : []))].join(' + ');
export const questGold = (q: Quest): number => Math.round(q.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.gold : 0), 0) * (q.goldMult ?? 1)); // D-0406: Favourable Omens
