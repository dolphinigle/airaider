// engine/quest/items: battle items on the quest screen (D-0977, D-0978, D-0979, D-0990, D-0991, D-0993; the Quest Rework artifact).
// The Arsenal (a staffless building) unlocks them by its upgrades; on a medium or harder quest each merc going may pack one item
// it can carry. Battle items are not goods (D-0993): a packed item's upkeep, its tier's share of a merc's WP in its goods (D-1019), x 1/E of the
// Arsenal, comes out of the week's stock as the week resolves (base runHomeWork's first draw), and an item the stock cannot
// cover cannot be picked. Pure reads plus the packItem command; the fight effects are fight/sim.ts and quest/run.ts.

import { P } from '../params';
import { ARSENAL_FREE, BATTLE_ITEM, BATTLE_ITEMS, ELITE_TEXT, MOD_ANSWERS, itemGlyph, type BattleItemDef } from '../data';
import type { Choice, GameEvent, GameState, Merc, Quest } from '../types';
import { err, findUnit, squadLack } from '../util';
import { attackOf } from '../roster';
import { activeNodes, activeTier, goodValue } from '../base';
import { madeAt } from '../stock';

const EPS = 1e-9;

/** The Arsenal stands. */
export const arsenalOpen = (s: GameState): boolean => !!s.base.buildings[P.items.building];
/** D-0978: the Arsenal's effectiveness E: 1 + P.items.tierStep a tier step (a dark step counts as not reached); 1 without one. */
export function arsenalE(s: GameState): number {
  const b = s.base.buildings[P.items.building];
  return b ? 1 + P.items.tierStep * (activeTier(activeNodes(s, b)) - 1) : 1; // D-1179: no relic slot (was D-1069's)
}
/** The Arsenal upgrades bought (their special labels): each unlocks its item or group. */
function unlockedLabels(s: GameState): Set<string> {
  const b = s.base.buildings[P.items.building];
  if (!b) return new Set();
  const act = activeNodes(s, b);
  // D-1103 point 788: P.items.free's unlocks come with the building
  return new Set([...ARSENAL_FREE, ...Object.keys(act).filter(id => (act[id] ?? 0) > 0 && id.startsWith('special:')).map(id => id.slice('special:'.length))]);
}
/** D-0978: the battle items the Arsenal has unlocked, in catalogue order. */
export const unlockedItems = (s: GameState): BattleItemDef[] => { const on = unlockedLabels(s); return BATTLE_ITEMS.filter(x => on.has(x.unlock)); };
/** D-0991, D-1001: every quest has item slots now (P.items.easySlots: easy quests may carry items). */
export const itemSlots = (q: Pick<Quest, 'difficulty'>): boolean => q.difficulty !== 'easy' || P.items.easySlots;
/** The class a merc carries for (its fighting class); a merc with no combat skill carries anyone-items only (the artifact). */
export const carryClass = (m: Merc): string | null => (m.battle.length ? attackOf(m)?.skill ?? null : null);
export const canCarry = (m: Merc, d: BattleItemDef): boolean => d.who === 'any' || carryClass(m) === d.who;

/** A good's unit value in gold (D-0302: the WP to make it, at the peg). */
const unitGold = (good: string): number => goodValue(good) * P.base.wpToGold;
const up1 = (x: number): number => Math.ceil(x * 10 - EPS) / 10; // stock is decimal (D-0301); a cost rounds up to a tenth

/**
 * D-1019, D-1035 (balance-numbers.md "Quest reward budgets"): an item's upkeep on this quest, good -> units: its tier's share of a
 * merc's WP on the card (P.quest.itemWp x Quest.wp, the same number the budget's balanced pack is priced at) in its good's value,
 * a two-good T4 item half in each (D-0982 item 5), x 1/E of the Arsenal (D-0978).
 */
export function itemCost(s: GameState, q: Pick<Quest, 'wp'>, d: BattleItemDef): Record<string, number> {
  const e = arsenalE(s), each = ((P.quest.itemWp[d.tier - 1] ?? 0) * q.wp * P.base.wpToGold) / d.goods.length;
  return Object.fromEntries(d.goods.map(g => [g, Math.max(0.1, up1(each / unitGold(g) / e))]));
}
/** The goods a pack takes, summed (good -> units). */
export function packCost(s: GameState, q: Quest, items: Record<string, string> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of Object.values(items ?? {})) { const d = BATTLE_ITEM[id]; if (d) for (const [g, n] of Object.entries(itemCost(s, q, d))) out[g] = up1((out[g] ?? 0) + n); }
  return out;
}
/** The plan's pack and its upkeep while its squad is full (the projection's draw); null with no quest planned. */
export function planUpkeep(s: GameState): Record<string, number> | undefined {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  return q && !squadLack(s, q.size) && plan.items && Object.keys(plan.items).length ? packCost(s, q, plan.items) : undefined;
}
export const packText = (c: Record<string, number>): string => Object.entries(c).map(([g, n]) => `${n} ${g}`).join(' + ');

/**
 * Can `unit` pack `d` on the planned quest? D-0993: unlocked, a slot (not easy), its class, and the stock covering its upkeep with
 * the rest of the pack's (the other mercs' items) taken first. `why` says what stops it (greyed in both UIs).
 */
export function canPack(s: GameState, q: Quest, unit: string, d: BattleItemDef, items = s.quest.plan.items ?? {}): { ok: boolean; why: string; cost: Record<string, number>; short?: Record<string, number> } {
  const cost = itemCost(s, q, d), m = findUnit(s, unit);
  if (!itemSlots(q)) return { ok: false, why: 'this quest carries no items', cost };
  if (!unlockedItems(s).includes(d)) return { ok: false, why: arsenalOpen(s) ? `unlock it at the Arsenal (${d.unlock})` : 'build the Arsenal', cost };
  if (!m || !canCarry(m, d)) return { ok: false, why: `${d.who} mercs only`, cost };
  // D-1103 point 1072 (the designer: "map should not stack btw, only one map can be brought per quest")
  // D-1103 point 1583: the Climbing rope too ("not stackable with itself")
  const mapBy = d.effect === 'map' || d.effect === 'rope' ? Object.entries(items).find(([u, id]) => u !== unit && BATTLE_ITEM[id]?.effect === d.effect)?.[0] : undefined;
  if (mapBy) return { ok: false, why: `one ${d.name} a quest: ${findUnit(s, mapBy)?.name ?? 'another merc'} carries it`, cost };
  const others = packCost(s, q, Object.fromEntries(Object.entries(items).filter(([u]) => u !== unit)));
  const short = Object.entries(cost).filter(([g, n]) => (s.stock[g] ?? 0) - (others[g] ?? 0) < n - EPS);
  if (short.length) return { ok: false, short: Object.fromEntries(short.map(([g, n]) => [g, Math.ceil(n - Math.max(0, (s.stock[g] ?? 0) - (others[g] ?? 0)) - EPS)])), why: short.map(([g, n]) => `needs ${n} ${g}, you have ${Math.round(Math.max(0, (s.stock[g] ?? 0) - (others[g] ?? 0)) * 10) / 10}${madeAt(g) ? ` (from ${madeAt(g)})` : ''}`).join('; '), cost };
  return { ok: true, why: '', cost };
}

/**
 * R99 (Enemy Mods sections 4-6): what an item does for this card, as tags both UIs show (D-0467: data, not text). `counters`: the
 * card's counter mod its T3 item answers (MOD_ANSWERS), the nightmare's elite mod for its T4 item; `helps`: a long quest, a risky
 * check, a merc whose next down stacks on a held injury (D-1112).
 */
export interface ItemAnswers { counters: string[]; helps: string[] }
export function answers(s: GameState, q: Quest, d: BattleItemDef, unit?: string): ItemAnswers {
  const counters: string[] = [], helps: string[] = [], key = (k: string): boolean => k === d.id || k === d.effect;
  for (const mod of q.mods as string[]) {
    const a = MOD_ANSWERS[mod];
    if (!a) continue;
    if (a.counters.some(key)) counters.push(mod);
    else if (a.helps.some(key)) helps.push(mod);
  }
  if (d.effect === 'soften' && q.elite === d.elite) counters.push(q.elite!);
  const fights = q.nodes.filter(n => n.kind === 'fight').length, gate = q.nodes.some(n => n.kind === 'check' && n.ends);
  if ((d.effect === 'jack' || d.effect === 'draught') && fights >= 3) helps.push('long quest');
  if ((d.effect === 'map' || d.effect === 'rope') && gate) helps.push('risky check');
  if (d.effect === 'salts') { const m = unit ? findUnit(s, unit) : undefined; if (m && m.injuries.length === P.roster.maxInjuries - 1) helps.push('next down lays it up'); } // D-1103 point 1422
  return { counters, helps };
}

/** One row of a merc's item picker (both UIs): every item the Arsenal unlocked that it could carry, pickable or greyed with why. */
export interface ItemOption { id: string; k: number; name: string; tier: number; who: string; text: string; cost: Record<string, number>; costText: string; ok: boolean; why: string; counters: string[]; helps: string[]; picked: boolean; short: Record<string, number> } // short: the goods it lacks to pack, whole units (point 1315: the Market shortcut)
export function itemOptions(s: GameState, unit: string): ItemOption[] {
  const q = s.quest.board.find(x => x.id === s.quest.plan.quest), m = findUnit(s, unit);
  if (!q || !m || !itemSlots(q)) return [];
  const picked = s.quest.plan.items?.[unit];
  return unlockedItems(s).filter(d => canCarry(m, d)).map(d => {
    const p = canPack(s, q, unit, d);
    return { id: d.id, k: BATTLE_ITEMS.indexOf(d) + 1, name: d.name, tier: d.tier, who: d.who, text: d.text, cost: p.cost, costText: packText(p.cost), ok: p.ok || picked === d.id, why: picked === d.id ? '' : p.why, ...answers(s, q, d, unit), picked: picked === d.id, short: picked === d.id ? {} : p.short ?? {} };
  });
}

/** D-0982, R99: the quest card's elite mod line (red on the card): the mod, what it does, its T4 item, the class that carries it and what it does answered. */
export function eliteLine(q: Pick<Quest, 'elite'>): { mod: string; text: string; softener: string; who: string; answered: string } | null {
  if (!q.elite) return null;
  const d = BATTLE_ITEMS.find(x => x.elite === q.elite)!;
  return { mod: q.elite, text: ELITE_TEXT[q.elite], softener: d.name, who: d.who, answered: d.text };
}

/** The plan's items, kept to the squad and what still packs (a merc left, a good ran out): what departs (startRun). */
export function packAtDeparture(s: GameState, q: Quest, ev: GameEvent[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of s.quest.plan.squad) {
    const item = s.quest.plan.items?.[id], d = item ? BATTLE_ITEM[item] : undefined;
    if (!d) continue;
    if (canPack(s, q, id, d, out).ok) out[id] = item!;
    else ev.push({ t: 'info', text: `${findUnit(s, id)?.name ?? id} leaves the ${d.name} home: ${canPack(s, q, id, d, out).why}.` });
  }
  return out;
}

/** The picks the choices list on the board: a squad merc's pickable items (it<roster n>k<item k>) and its clear (it<n>x). */
export function itemChoices(s: GameState, q: Quest): Choice[] {
  const out: Choice[] = [];
  if (!itemSlots(q)) return out;
  const items = s.quest.plan.items ?? {};
  for (const id of s.quest.plan.squad) {
    const m = findUnit(s, id), n = s.roster.mercs.findIndex(x => x.id === id) + 1;
    if (!m) continue;
    for (const d of unlockedItems(s)) {
      if (items[id] === d.id || !canCarry(m, d)) continue;
      const p = canPack(s, q, id, d);
      if (p.ok) out.push({ id: `it${n}k${BATTLE_ITEMS.indexOf(d) + 1}`, label: `${m.name} packs ${d.name} (${packText(p.cost)}): ${d.text}`, group: 'items', cmd: { t: 'packItem', unit: id, item: d.id }, preview: { cost: p.cost } });
    }
    if (items[id]) out.push({ id: `it${n}x`, label: `${m.name} packs nothing (leave the ${BATTLE_ITEM[items[id]!]?.name ?? 'item'} home)`, group: 'items', cmd: { t: 'packItem', unit: id, item: null } });
  }
  return out;
}

/** The packItem command (already checked against the choices). */
export function applyPack(s: GameState, unit: string, item: string | null, ev: GameEvent[]): void {
  const plan = s.quest.plan, items = { ...(plan.items ?? {}) };
  if (item == null) delete items[unit];
  else {
    const q = s.quest.board.find(x => x.id === plan.quest), d = BATTLE_ITEM[item];
    if (!q || !d || !canPack(s, q, unit, d).ok) return err(ev, 'That item cannot be packed.');
    items[unit] = item;
  }
  plan.items = items;
}

/** Keep the plan's items to its squad and quest (a merc removed, an easy quest picked). */
export function trimPack(s: GameState): void {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  if (!plan.items) return;
  if (!q || !itemSlots(q)) { delete plan.items; return; }
  plan.items = Object.fromEntries(Object.entries(plan.items).filter(([u]) => plan.squad.includes(u)));
}

/** For the text UI and bench lines: "Kael: Fire Bomb (11 bombs)". */
export function packLines(s: GameState, q: Quest, items: Record<string, string> | undefined): string[] {
  return Object.entries(items ?? {}).map(([u, i]) => `${findUnit(s, u)?.name ?? u}: ${BATTLE_ITEM[i]?.name ?? i} (${packText(itemCost(s, q, BATTLE_ITEM[i]!))})`);
}

/**
 * D-1119: a battle item taking effect, in words, for both UIs (the quest player's log and item pop, the text UI's line): its glyph and
 * name, and what it did now. Display only. Read off a heal event's `cause` (draught, salts, the Bandages' `boost` on a patch-up), a
 * check event's `item` (the Map), a fight start's `passive` items, a bomb's opening throw.
 */
export const itemTag = (id: string): string => `${itemGlyph(id)} ${BATTLE_ITEM[id]?.name ?? id}`;
export function itemMoment(id: string, who = '', o: { amount?: number; boost?: number } = {}): string {
  const d = BATTLE_ITEM[id];
  if (!d) return '';
  const w = who ? `${who} ` : '';
  switch (d.effect) {
    case 'rope': return `${itemTag(id)}: +${Math.round(P.items.rope * 100)}% on this check`; // D-1103 point 1583
    case 'draught': return `${itemTag(id)}: ${w}+${o.amount ?? 0} HP`;
    case 'salts': return `${itemTag(id)}: ${w}stands back up, no injury`;
    case 'map': return `${itemTag(id)}: ${who ? `${who}'s level` : 'level'} +${Math.round(P.items.map * 100)}% on this check`;
    case 'bomb': return `${itemTag(id)}: ${w}throws it, every foe's skin breaks`;
    default: return `${itemTag(id)}${who ? ` (${who})` : ''}: ${d.text}`;
  }
}
