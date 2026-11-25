// E-0406 (D-1103 point 333): the ladder's consumable rungs as a fixed table (P.prestige.ladder.rewards), from the proposal's rungs
// (rungs.json: every rung's paper level and value, read from docs/design/prestige-ladder.artifact.html) and the designer's split:
// 18 healing potions (two of each star), the rest Skill XP and gold two to one; the raises and rares as proposed.
// Run from v5: npx tsx ../experiments/E-0406-prestige-ladder-rewards-table/rewards.mts  (prints the table and the totals)
import { readFileSync } from 'node:fs';
import { itemValue, itemStars } from '../../v5/src/engine/loot/table';
import { quest, weeklyDiff } from '../../tools/balance/derive.mjs';
import { T } from '../../tools/balance/tunables.mjs';
import { P } from '../../v5/src/engine/params';
import type { Item } from '../../v5/src/engine/types';

type Row = { cls: string; k: number; lv: number; val: string; prop: string };
const rows: Row[] = JSON.parse(readFileSync(new URL('./rungs.json', import.meta.url), 'utf8'));
const cons = rows.filter(r => r.cls !== 'r-prize');
const out = new Map<number, string>();
const key = (it: Item): string => ['item', it.kind, it.form, it.star].filter(x => x != null).join(':');

// the raises and rares as proposed (the cusp rule; the rares at or after their own level)
const NAMES: [RegExp, (m: RegExpMatchArray) => Item][] = [
  [/^Raise any skill (\d)(½?)★/, m => ({ kind: 'raise', form: 'generic', star: +m[1] + (m[2] ? 0.5 : 0) })],
  [/^Raise best skill (\d)(½?)★/, m => ({ kind: 'raise', form: 'best', star: +m[1] + (m[2] ? 0.5 : 0) })],
  [/^Attribute trade/, () => ({ kind: 'attrTrade' })],
  [/^Reroll an attack/, () => ({ kind: 'rerollAttack' })],
  [/^Annul a skill/, () => ({ kind: 'annul' })],
  [/^Add a (craft|martial) skill (\d)★/, m => ({ kind: 'addSkill', form: m[1] as Item['form'], star: +m[2] })],
];
for (const r of cons.filter(r => r.cls !== 'r-filler')) {
  const n = NAMES.map(([re, f]) => { const m = r.prop.match(re); return m ? f(m) : null; }).find(Boolean);
  if (!n) throw new Error(`rung ${r.k}: ${r.prop}`);
  out.set(r.k, key(n));
}
const filler = cons.filter(r => r.cls === 'r-filler');
const value = (r: Row): number => Number(r.val.replace(/,/g, ''));

// the potions: a star's two copies from the first level the weekly quest deals that star or more (its cap x its reward, D-1112),
// capped at the ladder's last level; the second copy midway (by filler rung) to the next star's first
const fee = P.roster.injuryFee, stars = fee.map((_, i) => 1 + i / 2), top = Math.max(...cons.filter(r => r.cls === "r-filler").map(r => r.lv).filter((L, _, a) => a.filter(x => x === L).length > 1)); // the last level with more than one filler rung (Lv 21 holds one)
const dealt = (L: number): number => { const d = weeklyDiff(L), cap = T.INJURY_CAP_SHARE * (1 - 1 / P.quest.mult[d]!) * quest(d, L).budget * T.WP_TO_GOLD; return fee.reduce((b, x, i) => (x <= cap ? 1 + i / 2 : b), 1); };
const levelOf = (x: number): number => { for (let L = 1; L <= 21; L++) if (dealt(L) >= x) return Math.min(L, top); return top; };
const firstAt = stars.map(x => filler.findIndex(r => r.lv >= levelOf(x)));
const used = new Set<number>();
const take = (i: number): number => { while (used.has(i)) i++; used.add(i); return i; };
stars.forEach((x, s) => {
  const a = take(firstAt[s]!), next = s + 1 < stars.length ? firstAt[s + 1]! : filler.length;
  const b = take(Math.max(a + 1, Math.floor((a + Math.max(a + 2, next)) / 2)));
  for (const i of [a, b]) out.set(filler[i]!.k, key({ kind: 'heal', star: x }));
});
// the rest: Skill XP, Skill XP, gold; the XP forms in turn; an XP item its form's star nearest the rung's value (by ratio)
const FORMS = ['specific', 'random', 'generic'] as const;
let j = 0, f = 0;
for (const [i, r] of filler.entries()) {
  if (used.has(i)) continue;
  if (j++ % 3 === 2) { out.set(r.k, `gold:${value(r)}`); continue; }
  const form = FORMS[f++ % 3]!, v = value(r);
  const best = itemStars('skillXp', form).map(st => ({ st, d: Math.abs(Math.log(itemValue({ kind: 'skillXp', form, star: st }) / v)) })).sort((a, b) => a.d - b.d)[0]!;
  out.set(r.k, key({ kind: 'skillXp', form, star: best.st }));
}
const table = [...out.entries()].sort((a, b) => a[0] - b[0]);
const parse = (x: string): Item | null => { const [a, kind, ...rest] = x.split(':'); if (a !== 'item') return null; const star = rest.find(v => /^\d/.test(v)), form = rest.find(v => !/^\d/.test(v)); return { kind, ...(form ? { form } : {}), ...(star ? { star: +star } : {}) } as Item; };
const worth = (x: string): number => { const it = parse(x); return it ? itemValue(it) : Number(x.split(':')[1]); };
const sum = (p: (x: string) => boolean): [number, number] => { const xs = table.filter(([, x]) => p(x)); return [xs.length, xs.reduce((a, [, x]) => a + worth(x), 0)]; };
console.error('potions', sum(x => x.startsWith('item:heal')), 'xp', sum(x => x.startsWith('item:skillXp')), 'gold', sum(x => x.startsWith('gold')),
  'raises', sum(x => x.startsWith('item:raise')), 'rares', sum(x => /attrTrade|rerollAttack|annul|addSkill/.test(x)), 'all', sum(() => true));
console.error('potions at', table.filter(([, x]) => x.startsWith('item:heal')).map(([k, x]) => `${k}(Lv ${rows.find(r => r.k === k)!.lv}) ${x.slice(10)}`).join(', '));
console.log(JSON.stringify(table));
