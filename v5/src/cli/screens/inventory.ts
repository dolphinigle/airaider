// The Inventory's text screens (D-0970, D-0976; text-UI parity): the consumables held, rarest first, and one stack's targets (the valid
// ones numbered, the others dimmed with the reason, each with its odds); the Warehouse card's decay and combinator lines. Reads only.

import type { GameState } from '../../engine/types';
import { P, combineCost, combineView, combinatorOpen, decayRate, goldDecay, inventoryLine, inventoryOpen, inventoryView, itemName, itemTargets, rarityWord, stackOf, starText, warehouseE } from '../../engine/index';
import type { Render } from './common';

const pct = (x: number): string => `${Math.round(x * 1000) / 10}%`;

/** `inv` (no stack open): every stack as a numbered tile line; `inv <n>` opens stack n: its targets (`use <n> on <k>` uses it on target k). */
export const INVENTORY: Render = s => {
  if (!inventoryOpen(s)) return [inventoryLine(s)];
  const rows = inventoryView(s), key = s.screen.id, it = key ? stackOf(s, key) : undefined;
  const list = rows.map((r, i) => `${String(i + 1).padStart(3)}. [${r.word}] ${r.name} ×${r.n}${r.key === key ? '  ◀ open' : ''} · worth ${r.gold} gold · ${r.targets ? `${r.targets} target${r.targets === 1 ? '' : 's'}` : 'no valid target now'}\n       ${r.text}`);
  if (!it) return [`${inventoryLine(s)} (rarest first; \`cli inv <n>\` opens one, \`cli use <n> on <k>\` uses it on its target k)`, ...(list.length ? list : ['  (empty: the Prestige ladder\'s small rungs pay consumables)'])];
  const n = rows.findIndex(r => r.key === key) + 1, ts = itemTargets(s, key!);
  return [
    `${inventoryLine(s)} · open: ${n}. ${itemName(it)} ×${it.n} [${rarityWord(it)}] · worth ${rows[n - 1]!.gold} gold`,
    `  ${rows[n - 1]!.text}`,
    ts.length ? '  Targets (lit: use it; dimmed: why not):' : '  Nothing to use it on now.',
    ...ts.map((t, k) => (t.ok ? `   ${String(k + 1).padStart(2)}. ${t.label}: ${t.odds}` : `    -  ${t.label}: ${t.why}`)),
    `  \`cli use ${n} on <k>\`, or the [iu<k>] choices below.`,
  ];
};

/** D-0968: the Warehouse card's own lines: its effectiveness on decay and the combinator. */
export function warehouseLines(s: GameState): string[] {
  if (!s.base.buildings[P.inventory.building]) return [];
  const e = warehouseE(s), cv = combineView(s);
  const out = [`  Effectiveness ${pct(e)}: every decay rate × 1/${Math.round(e * 100) / 100} (gold ${pct(P.base.decay.gold / e)}, goods ${pct(decayRate(s, 'wood'))}, perishable ${pct(P.base.decay.perishable / e)} a week; inflation ${goldDecay(s)} gold this week)`, `  ${inventoryLine(s)} (\`cli inv\`)`];
  if (!combinatorOpen(s)) out.push('  Combinator: a tier-3 upgrade (Research): two loose relics combine into one new relic as the week ends, for gold.');
  else out.push(`  Combinator: ${cv.relics.length ? cv.relics.map(x => `${x.name} (${x.type}, Craftsmanship ${starText(x.craftsmanship)})`).join(' + ') : 'empty'}${cv.relics.length === 2 ? ` → combines as the week ends for ${combineCost(cv.relics[0]!, cv.relics[1]!)} gold` : ''}${cv.why ? ` (${cv.why})` : ''}`);
  return out;
}
