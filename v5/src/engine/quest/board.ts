// engine/quest/board: the weekly board of three quests, the value budget and its drops, War Room board quality and
// targeting. Design: docs/design/quests.md ("The board", "The quest card", "The value budget", "The War Room", Open details);
// numbers: balance.md "Quests".

import { P, workW } from '../params';
import { chance, int, pick, shuffle, weighted } from '../rng';
import { BATTLE_MODS, DAMAGE_TYPES, FAMILIES, FAMILY_TYPES, GOODS, WORK_SKILLS, type BattleMod, type DamageType, type Family } from '../data';
import type { CheckOutcome, Difficulty, Drop, GameState, Quest, QuestNode, TicketKind } from '../types';
import { newId } from '../util';
import { questDeal, questFoes, questRequest, questText } from '../text';
import { power } from '../fight';
import { newTicket, skillLevel, ticketValue } from '../roster';
import { buildingOutput, goodValue, ownGoods } from '../base';

export const DIFFS: Difficulty[] = ['easy', 'medium', 'hard'];
export const TICKET_KINDS: TicketKind[] = ['recruit', 'captive', 'relic', 'material'];
export type TargetKind = 'gold' | TicketKind | 'goods';
export const TARGET_KINDS: TargetKind[] = ['gold', ...TICKET_KINDS, 'goods'];

/** Squad size by the game's progress, 1 → 2 → 3 (D-0293; balance.md: off the best fighter's level), never above the roster. */
export function squadSize(s: GameState): 1 | 2 | 3 {
  const best = s.roster.mercs.filter(m => m.battle.length).reduce((a, m) => Math.max(a, m.level), 1);
  let size = 1;
  for (const [level, n] of P.quest.squadSize) if (best >= level) size = n;
  return Math.max(1, Math.min(3, size, s.roster.mercs.length)) as 1 | 2 | 3;
}

/**
 * A quest's value budget in gold (D-0305; balance.md "Quests"): size × difficulty × W(min(L, 15)) × (1 + 0.04(L − 1)) ×
 * (1 + 0.15(★ − 1)) WP, at the peg. A quest pays 2.5–5 weeks of its squad's bare home work.
 */
export function questBudget(size: number, difficulty: Difficulty, level: number, star: number): number {
  const q = P.quest;
  const wp = size * (q.budgetDifficulty[difficulty] ?? 1) * workW(Math.min(level, q.budgetLevelCap)) * (1 + q.budgetPerLevel * (level - 1)) * (1 + q.budgetPerStar * (star - 1));
  return Math.round(wp * P.base.wpToGold);
}

/**
 * quests.md Open details: the mean fighting level of the strongest squad of the card's size (by Power, then level). A merc's
 * fighting level is its best battle skill's effective level (trained, gear decimals in; D-0298, D-0304), else its level:
 * merc levels also grow from home work, battle skills only from fights, so the foes follow what the squad fights with.
 */
export function squadLevel(s: GameState, size: number): number {
  const top = [...s.roster.mercs].sort((a, b) => power(s, b) - power(s, a) || b.level - a.level).slice(0, size);
  const fightLevel = (m: (typeof top)[number]): number => (m.battle.length ? Math.max(1, ...m.battle.map(b => skillLevel(m, b.skill))) : m.level);
  return top.length ? Math.round(top.reduce((a, m) => a + fightLevel(m), 0) / top.length) : 1;
}

/**
 * Board quality (D-0300, D-0305; quests.md Open details "Board quality via the star"; balance.md): a quest is 1★; War Room
 * effectiveness above 1, in tier steps, gives P.quest.warRoomStarPerTier odds a step of 2★, and the same odds again of 3★.
 */
export function starOdds(s: GameState): number {
  const steps = Math.max(0, buildingOutput(s, 'War Room') - 1) / P.base.tierStepMod;
  return Math.min(1, P.quest.warRoomStarPerTier * steps);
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
/** A goods bundle's budget value: its home value at the goods discount (D-0305: a quest pays 2× in goods). */
const goodsValue = (good: string, qty: number): number => Math.round(qty * unitGold(good) * P.quest.goodsDiscount);

/** A drop's floor star (balance.md): 1★, +½★ at 25% + 10% a quest star above 1, another +½★ at 5% a quest star. */
function dropStar(s: GameState, questStar: number): number {
  const d = P.quest.dropHalfStar;
  if (!chance(s.rng, d.base + d.perStar * (questStar - 1))) return 1;
  return chance(s.rng, d.second * questStar) ? 2 : 1.5;
}

/** An Unknown drop of `kind`, shrunk to 1★ if it overdraws `left`; null if even 1★ doesn't fit. */
function ticketDrop(s: GameState, kind: TicketKind, q: Quest, left: number): Drop | null {
  let star = dropStar(s, q.star);
  if (ticketValue({ kind, star, level: q.level }) > left) star = 1;
  if (ticketValue({ kind, star, level: q.level }) > left) return null;
  const ticket = newTicket(s, kind, star, q.level, 'quest');
  return { kind: 'ticket', ticket, value: ticketValue(ticket) };
}

/** A plain goods drop (balance.md): P.quest.goodsBudgetShare of the budget, counted at the discount; whole units; null if none fit. */
function goodsDrop(s: GameState, q: Quest, left: number, goods: string[]): Drop | null {
  const share = Math.min(left, P.quest.goodsBudgetShare * q.budget);
  const fits = goods.filter(g => Math.floor(share / (unitGold(g) * P.quest.goodsDiscount)) >= 1);
  if (!fits.length) return null;
  // E-0039 r2 (quests.md Open details "Goods drops"): most bundles are goods the base uses or builds with
  const own = ownGoods(s), mine = fits.filter(g => own.has(g));
  const good = pick(s.rng, mine.length && chance(s.rng, P.quest.ownGoodsDrop) ? mine : fits), qty = Math.floor(share / (unitGold(good) * P.quest.goodsDiscount));
  return { kind: 'goods', good, qty, value: goodsValue(good, qty) };
}

/**
 * The wanted goods bundle (quests.md Open details): the plain share, at least one unit while that stays within
 * P.quest.targetGoodsMax of the budget; past that a part unit (stock is decimal, D-0301).
 */
function wantedGoods(good: string, q: Quest): Drop {
  const per = unitGold(good) * P.quest.goodsDiscount, cap = P.quest.targetGoodsMax * q.budget;
  let qty = Math.max(1, Math.floor((P.quest.goodsBudgetShare * q.budget) / per));
  const step = P.quest.targetGoodsStep;
  if (qty * per > cap) qty = Math.max(step, Number((Math.floor(cap / per / step) * step).toFixed(6)));
  return { kind: 'goods', good, qty, value: goodsValue(good, qty) };
}

/** The kind roll for a plain drop (balance.md weights), tilted by the War Room's ticked kinds (D-0305: kind only, never the item). */
function dropKind(s: GameState, tilt: TargetKind[]): TargetKind {
  const q = P.quest, unknown = 1 - q.goodsDropShare, total = Object.values(q.unknownKinds).reduce((a, b) => a + b, 0);
  const base = (k: TargetKind): number =>
    k === 'gold' ? (tilt.includes('gold') ? q.targetGoldWeight : 0) : k === 'goods' ? q.goodsDropShare : (unknown * (q.unknownKinds[k] ?? 0)) / total;
  return weighted(s.rng, TARGET_KINDS, k => base(k) * (k !== 'gold' && tilt.includes(k) ? q.targetTilt : 1));
}

/** One quest's skeleton: level, star, family, mods, the node line (D-0305, D-0310). Drops and gold come after (fillRewards). */
function makeQuest(s: GameState, difficulty: Difficulty, size: 1 | 2 | 3, baseLevel: number, starP: number): Quest {
  const r = s.rng, q = P.quest;
  const id = newId(s, 'q'), level = Math.max(1, baseLevel + (q.levelOffset[difficulty] ?? 0));
  const star = 1 + (chance(r, starP) ? 1 + (chance(r, starP) ? 1 : 0) : 0);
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
  const immune = difficulty === 'hard' && resist !== null && chance(r, q.immuneChance); // D-0310: rare, hard quests
  // D-0295, D-0310: battle mods picked from a deal of about 4; the boss is in every last fight, so it is not dealt;
  // Swarm and Single target never share a quest (they set the foe count).
  const deal = shuffle(r, BATTLE_MODS.filter(m => m !== 'Boss')).slice(0, q.modDeal);
  const mods: BattleMod[] = [];
  for (const m of deal) {
    if (mods.length >= (q.modsPerQuest[difficulty] ?? 1)) break;
    if ((m === 'Swarm' && mods.includes('Single target')) || (m === 'Single target' && mods.includes('Swarm'))) continue;
    mods.push(m);
  }
  // the line (D-0305): fights and checks in order, the last a boss fight; checks sit between fights
  const len = q.length[difficulty]!, skills = shuffle(r, WORK_SKILLS).slice(0, q.checkSkillDeal);
  const gaps = Math.max(1, len.fights - 1), after = Array<number>(len.fights).fill(0); // checks after fight i (never after the boss)
  shuffle(r, Array.from({ length: gaps }, (_, i) => i)).forEach((g, k) => { if (k < len.checks) after[g]!++; });
  if (len.checks > gaps) after[gaps - 1]! += len.checks - gaps;
  const budget = questBudget(size, difficulty, level, star);
  const nodes: QuestNode[] = [];
  let checks = 0;
  for (let i = 0; i < len.fights; i++) {
    const foes = mods.includes('Swarm') ? P.fight.swarmFoes : mods.includes('Single target') ? 1 : int(r, q.foeCount[0]!, q.foeCount[1]!);
    nodes.push({ kind: 'fight', foes, boss: i === len.fights - 1, gold: 0, drop: null });
    for (let k = 0; i < len.fights - 1 && k < after[i]!; k++) {
      const amount = Math.round(budget * q.checkReward);
      // quests.md Open details: pass grows the reward, fail shrinks it, or on medium and hard, rarely, fails the quest
      const fail: CheckOutcome = difficulty !== 'easy' && chance(r, q.checkFailChance) ? { kind: 'fail', amount: 0 } : { kind: 'shrink', amount };
      nodes.push({ kind: 'check', skill: skills[checks++ % skills.length]!, pass: { kind: 'grow', amount }, fail, drop: null });
    }
  }
  const quest: Quest = {
    id, difficulty, level, star, size, family, weak, resist, immune, mods, nodes, budget,
    title: '', hook: '', foeNames: [], bossName: '', targeted: false,
  };
  Object.assign(quest, questText(s, quest), questFoes(s, quest));
  quest.deal = questDeal(s, quest, deal, skills, pairs); // ui-ai.md: the quest card call picks from these (engine/text/ai.ts)
  return quest;
}

/**
 * Roll the drops and pay the rest of the budget as gold (D-0305): drops first, their value out of the budget, the rest
 * split evenly over the fights (quests.md Open details "Gold on the line"). `wanted`: the War Room's targeted drop, rolled
 * first. Drops sit on nodes; the boss's node always holds one (quests.md Open details "Drop count").
 */
function fillRewards(s: GameState, q: Quest, wanted: Drop | null, tilt: TargetKind[]): void {
  const drops: Drop[] = [];
  let left = q.budget;
  if (wanted) { drops.push(wanted); left -= wanted.value; q.targeted = true; }
  const goods = dropGoods(s);
  for (let i = drops.length; i < (P.quest.drops[q.difficulty] ?? 1); i++) {
    const kind = dropKind(s, tilt);
    if (kind === 'gold') continue;
    let d = kind === 'goods' ? goodsDrop(s, q, left, goods) : ticketDrop(s, kind, q, left);
    if (!d && kind === 'goods') d = ticketDrop(s, pick(s.rng, TICKET_KINDS), q, left); // no good fits: an Unknown instead
    if (d) { drops.push(d); left -= d.value; }
  }
  const order = shuffle(s.rng, drops);
  const others = shuffle(s.rng, q.nodes.map((_, i) => i).slice(0, -1));
  order.forEach((d, i) => { q.nodes[i === 0 ? q.nodes.length - 1 : others[i - 1]!]!.drop = d; });
  const fights = q.nodes.filter(n => n.kind === 'fight');
  const each = Math.floor(left / fights.length);
  fights.forEach((n, i) => { if (n.kind === 'fight') n.gold = each + (i === fights.length - 1 ? left - each * fights.length : 0); });
}

/**
 * The War Room's wanted drop for next week (D-0305; quests.md Open details): the named good's bundle, else one Unknown of a
 * ticked kind. It lands on one of the three quests at random among those it fits in. Null when targeting is closed or unset.
 */
function wantedDrop(s: GameState, board: Quest[]): { quest: Quest; drop: Drop } | null {
  const t = s.quest.target;
  if (!targetingOpen(s)) return null;
  const kinds = TICKET_KINDS.filter(k => t.kinds.includes(k));
  if (t.good && GOODS[t.good]) {
    const good = t.good, fits = board.filter(q => wantedGoods(good, q).value <= q.budget);
    if (!fits.length) return null;
    const quest = pick(s.rng, fits);
    return { quest, drop: wantedGoods(good, quest) };
  }
  if (!kinds.length) return null;
  const kind = pick(s.rng, kinds);
  const fits = board.filter(q => ticketValue({ kind, star: 1, level: q.level }) <= q.budget);
  if (!fits.length) return null;
  const quest = pick(s.rng, fits), drop = ticketDrop(s, kind, quest, quest.budget)!;
  return { quest, drop };
}

/**
 * Roll the week's three quests: easy, medium, hard (D-0305), against the roster (quests.md Open details: level from the
 * strongest squad of the card's size), War Room output (the star) and the target as it stands now.
 */
export function makeBoard(s: GameState): Quest[] {
  const size = squadSize(s), level = squadLevel(s, size), starP = starOdds(s);
  const board = DIFFS.map(d => makeQuest(s, d, size, level, starP));
  const wanted = wantedDrop(s, board);
  const tilt = targetingOpen(s) ? s.quest.target.kinds : [];
  for (const q of board) fillRewards(s, q, wanted?.quest === q ? wanted.drop : null, tilt);
  for (const q of board) questRequest(s, q); // ui-ai.md: one quest card call per board quest
  return board;
}

/** Sum of a quest's drop values and gold: equals its budget as generated (quests.md checklist 4). */
export const questValue = (q: Quest): number =>
  q.nodes.reduce((a, n) => a + (n.drop?.value ?? 0) + (n.kind === 'fight' ? n.gold : 0), 0);
export const questGold = (q: Quest): number => q.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.gold : 0), 0);
