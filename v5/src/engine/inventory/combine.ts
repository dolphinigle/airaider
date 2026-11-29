// engine/inventory/combine.ts: the Warehouse's combinator (D-0968, D-0972; the Inventory System artifact "Relic combining", approved).
// A tier-3 Warehouse upgrade with two places of its own (apart from any relic slot). The player puts two loose relics on them; as
// the week resolves (step 3c) they combine into one new relic and both are used up, for gold in proportion to the
// two relics' average sale value. At most one a week. The new relic takes the Type of one of the two at random, its value rolled
// between the two relics' values (D-1097 point 7; uniform, Claude's), 2-4 qualities from the two relics' pool (D-1178: no traits,
// no Craftsmanship). Its dice are its own stream (the seed and the week), so the foresee copy and the real week combine the same
// relic; its AI name is asked at the End week click (preload.md).

import { P } from '../params';
import { int, pick, seedRng, shuffle } from '../rng';
import type { Choice, GameEvent, GameState, InventoryCommand, Quality, Relic } from '../types';
import { err, hash, idNum, newId, tally } from '../util';
import { activeNodes } from '../base/rules';
import { marketPrice, valueText } from '../roster';
import { relicName, relicRequest, relicSubtype } from '../text';

/** D-0968: the combinator's node in the Warehouse's tree (its ledger card's tier-3 special). */
export const COMBINE_NODE = 'special:Combinator';
/** The combinator works: the Warehouse stands and its Combinator is bought and lit. */
export const combinatorOpen = (s: GameState): boolean => {
  const b = s.base.buildings[P.inventory.building];
  return !!b && (activeNodes(s, b)[COMBINE_NODE] ?? 0) > 0;
};
/** D-0972: the combine's gold: P.inventory.combineGold x the two relics' average sale value (relics.md section 5: the Market's price). */
export const combineCost = (a: Relic, b: Relic): number => Math.round(P.inventory.combineGold * (marketPrice(a) + marketPrice(b)) / 2);

/** The relics on the combinator that are still loose and held (a relic placed or sold since leaves it). */
function onIt(s: GameState): Relic[] {
  return (s.inv?.combine ?? []).map(id => s.roster.relics.find(x => x.id === id)).filter((x): x is Relic => !!x && !x.slot);
}
export interface CombineView { open: boolean; relics: Relic[]; cost: number | null; why: string | null }
/** The combinator as both UIs show it: its relics, the gold it will take and why it won't combine this week. */
export function combineView(s: GameState): CombineView {
  const relics = onIt(s), open = combinatorOpen(s), cost = relics.length === 2 ? combineCost(relics[0]!, relics[1]!) : null;
  const why = !open ? 'buy the Combinator (a tier-3 Warehouse upgrade)' : relics.length < 2 ? `put ${2 - relics.length} more loose relic${relics.length === 1 ? '' : 's'} on it` : s.gold < cost! ? `needs ${cost} gold, ${s.gold} held` : null;
  return { open, relics, cost, why };
}

/** The Warehouse card's combinator choices: a loose relic on (wc<relic id number>), one on it off (wcx<relic id number>). */
export function combineChoices(s: GameState): Choice[] {
  if (!combinatorOpen(s)) return [];
  const on = onIt(s), out: Choice[] = [];
  for (const x of on) out.push({ id: `wcx${idNum(x.id)}`, label: `Take ${x.name} off the combinator`, group: 'combine', cmd: { t: 'combine', relic: x.id, on: false } });
  if (on.length < 2) for (const x of s.roster.relics.filter(r => !r.slot && !on.includes(r))) out.push({ id: `wc${idNum(x.id)}`, label: `Put ${x.name} (${x.type}, ${valueText(x)}) on the combinator`, group: 'combine', cmd: { t: 'combine', relic: x.id, on: true } });
  return out;
}

export function applyCombine(s: GameState, cmd: Extract<InventoryCommand, { t: 'combine' }>, ev: GameEvent[]): void {
  if (s.phase !== 'plan' || !combinatorOpen(s)) return err(ev, 'The combinator is not open.');
  const v = (s.inv ??= { stacks: [], uses: 0, got: [] }), on = onIt(s).map(x => x.id), x = s.roster.relics.find(r => r.id === cmd.relic);
  if (!x) return err(ev, 'No such relic.');
  if (cmd.on) {
    if (x.slot || on.includes(x.id) || on.length >= 2) return err(ev, `${x.name} can't go on the combinator.`);
    v.combine = [...on, x.id];
  } else v.combine = on.filter(id => id !== x.id);
  ev.push({ t: 'info', text: cmd.on ? `${x.name} is on the combinator${v.combine.length === 2 ? ': the two combine as the week ends' : ''}.` : `${x.name} is off the combinator.` });
}

/** Step 3c': the week's combine, if two relics are on it and the gold covers it. Returns the report's lines; the event names the new relic. */
export function combineWeek(s: GameState, ev: GameEvent[]): string[] {
  const view = combineView(s);
  if (!view.open || view.relics.length < 2) return [];
  if (view.why) return [`The combinator: ${view.why}; nothing was combined.`];
  const [a, b] = view.relics as [Relic, Relic], cost = view.cost!, v = s.inv!;
  const r = seedRng(hash(`${s.seed}:combine:${s.week}`)); // its own stream: the copy and the real week combine alike
  const type = pick(r, [a.type, b.type]);
  // D-1097 point 7 ("the new relic's value is rolled from the two relics' values"): uniform between the two (Claude's)
  const vlo = Math.min(a.value, b.value), vhi = Math.max(a.value, b.value), value = Math.round(vlo + (vhi - vlo) * int(r, 0, 100) / 100);
  // the qualities' pool: both relics' (one of each group and value, the higher star kept), 2 to 4 of them drawn
  const pool = new Map<string, Quality>();
  for (const q of [...a.qualities, ...b.qualities]) { const k = `${q.group}:${q.value}`, was = pool.get(k); if (!was || q.star > was.star) pool.set(k, { ...q }); }
  const [qlo, qhi] = P.inventory.combineQualities;
  const qualities = shuffle(r, [...pool.values()]).slice(0, Math.min(pool.size, int(r, qlo, qhi)));
  const id = newId(s, 'r'), lead = qualities.find(q => q.group === 'Style')?.value ?? qualities.find(q => q.group === 'Element')?.value ?? null;
  const relic: Relic = {
    id, name: relicName(s, id, type, lead), type, subtype: relicSubtype(s, id, type), star: Math.floor((a.star + b.star)) / 2, value, qualities, slot: null,
    text: `Combined from ${a.name} and ${b.name}.`, found: { week: s.week },
  };
  const ahead = v.combineAhead;
  v.combineAhead = null;
  s.roster.relics = s.roster.relics.filter(x => x.id !== a.id && x.id !== b.id);
  s.roster.relics.push(relic);
  const asked = !!ahead && s.ai.requests.some(q => q.id === `relic:${ahead.relic}`);
  relicRequest(s, relic, `${a.name} and ${b.name}, combined`);
  if (ahead?.relic === relic.id) { // D-0720: the copy's relic, named at the End week click; an answer already in stays in
    relic.name = ahead.name; relic.text = ahead.text; if (ahead.subtype) relic.subtype = ahead.subtype;
    if (!asked) s.ai.requests = s.ai.requests.filter(q => q.id !== `relic:${relic.id}`);
  }
  s.gold -= cost;
  v.combine = [];
  tally(s, 'combine');
  const text = `The Warehouse combined ${a.name} and ${b.name} into ${relic.name}, a ${type} (${cost} gold): ${valueText(relic)}, ${qualities.length} qualit${qualities.length === 1 ? 'y' : 'ies'}.`;
  ev.push({ t: 'combined', relic: relic.id, from: [a.id, b.id], gold: cost, text });
  return [text];
}
