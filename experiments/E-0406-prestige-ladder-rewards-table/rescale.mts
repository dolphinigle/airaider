// E-0406, D-1103 point 1278 (the designer: "the reward table should just be re-scaled. the goal is there is it? for example, the "raise
// skill star" should coincide with tier changes"): P.prestige.ladder.rewards re-placed on today's ladder by the same rules, in one run:
//  1. rungs-155.json: every rung of P.prestige.ladder.rungs with its landing level (the level the paper reaches the week its Prestige held
//     reaches the rung's price: derive.mjs D.prestige.rungPay, D.reach; a rung the paper never reaches lands at Lv 21) and its value
//     (SHARE x the key table's Company WP at that level x WP_TO_GOLD, at least 20 gold: rewards.mts's rule, the share kept at 0.876%);
//  2. rewards.mts's placement: the raises at the star caps' cusps (R87: an X★ raise on the first consumable rung at the level the (X−½)★
//     cap is reached, P.roster.levelStarCap; best skill at the cusp, Raise any skill a level later, the 2★ only as Raise any skill at the
//     cusp), the 12 rare copies each on the first free consumable rung at or after its level (the proposal's levels, all at or after
//     P.loot.itemLevel), 18 potions two a star from the level the weekly quest first deals that star (D-1112), the rest Skill XP, Skill XP,
//     gold in turn (the XP forms specific, random, generic; each its star nearest the rung's value; gold the value);
//  3. D-1237: the gold rungs become orbs, every fifth an exalt, at the star of the last best-skill raise before it (2★ before the first);
//  4. D-1103 points 1149 and 1152 (xpboxes.mts): the specific and random Skill XP rungs become 'box:<star>:<worth>' (worth the item
//     replaced, star by the landing level: derive.mjs lo.rungStar); any-skill Skill XP stays itself.
// D-1103 point 1358: the raises and rares go on the MAIN rungs (each +1 manpower) as extras, at most two a rung; the rest on the sub rungs.
// A rule that cannot be met (two things want one rung) takes the next free consumable rung; the script prints each such move.
// Run from v5: npx tsx ../experiments/E-0406-prestige-ladder-rewards-table/rescale.mts [--write] [--rungs rungs.json]
//   --write: replace the rewards array in v5/src/engine/params.ts. --rungs <file>: place on an old rungs file instead (rungs.json: the check
//   that these rules give back the table written on the 318-rung ladder), the box stars then by its levels.
import { readFileSync, writeFileSync } from 'node:fs';
import { loadContent } from '../../tools/balance/content.mjs';
import { derive, quest, weeklyDiff, dealtStar } from '../../tools/balance/derive.mjs';
import { T } from '../../tools/balance/tunables.mjs';
import { itemValue, itemStars, parseItem } from '../../v5/src/engine/loot/table';
import { P } from '../../v5/src/engine/params';
import type { Item } from '../../v5/src/engine/types';

const SHARE = 0.00876; // E-0406's share of the company's week (fitted in November to the drawn ladder's total; kept)
const here = (f: string) => new URL(`./${f}`, import.meta.url);
const arg = (k: string) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]!; };
const Lad = P.prestige.ladder;
// D-1103 point 1358: a main rung (each +1 manpower; rung 0 the first) pays a prize and, where placed, a big extra (a raise or a rare copy);
// the sub rungs between pay the consumables
const isMain = (k: number) => k === Lad.recruitRung /* D-1103 point 1362: the first recruit's own rung, a prize */ || (Lad.rungs[k]?.[1] ?? 0) > 0;
const D: any = derive(loadContent({ fresh: true }));
const starAt = (L: number) => [1, 6, 11, 16, 21].filter(x => L >= x).length; // derive.mjs lo.rungStar's rule (the tier rows)

type Row = { cls: string; k: number; at: number; week: number; lv: number; wp: number; val: string; prop: string };
let rows: Row[], boxStar: (k: number) => number;
const old = arg('--rungs');
if (old) {
  rows = JSON.parse(readFileSync(here(old), 'utf8'));
  boxStar = k => starAt(rows.find(r => r.k === k)!.lv);
} else {
  const end = D.reach[T.MAX_LEVEL - 1], lvAt = (t: number) => [...Array(T.MAX_LEVEL).keys()].map(i => i + 1).filter(L => D.reach[L - 1] <= t + 1e-9).at(-1)!;
  rows = Lad.rungs.map(([at], k) => {
    const week = Math.min(D.prestige.rungPay[k] ?? end, end), lv = lvAt(week), wp = D.rows[lv - 1].company;
    const prize = isMain(k);
    return { cls: prize ? 'r-prize' : 'r-filler', k, at, week: Math.round(week * 10) / 10, lv, wp: Math.round(wp * 10) / 10,
      val: prize ? 'prize' : String(Math.max(20, Math.round(SHARE * wp * T.WP_TO_GOLD))), prop: prize ? 'prize' : 'filler' };
  });
  const stars: number[] = D.loot.rungStar;
  boxStar = k => stars[k] ?? stars.at(-1)!;
}
const lvOf = (k: number) => rows.find(r => r.k === k)!.lv;
const cons = rows.filter(r => r.cls !== 'r-prize'), mains = rows.filter(r => r.cls === 'r-prize' && r.k !== Lad.recruitRung && (old || (D.prestige.rungPay[r.k] ?? Infinity) < D.reach[T.MAX_LEVEL - 1] - 1e-9)); // D-1103 point 1360: the big extras only on main rungs the table reaches (T5's beyond rungs pay their prize alone)
const key = (it: Item): string => ['item', it.kind, it.form, it.star].filter(x => x != null).join(':');
const out = new Map<number, string>(), why = new Map<number, string>(), moved: string[] = [];
// the first free consumable rung at or after level L (a taken one moves the thing on, reported)
// D-1103 point 1358: the big rewards on the main rungs: the first free main rung at or after level L; where every one from L is taken,
// the one from L with the fewest extras (a main rung may pay two)
const xtra = new Map<number, string[]>();
const place = (L: number, it: string, label: string): number => {
  const from = mains.filter(r => r.lv >= L);
  if (!from.length) throw new Error(`${label}: no main rung at Lv ${L} or later`);
  const r = from.find(r => !xtra.has(r.k)) ?? [...from].sort((a, b) => (xtra.get(a.k)?.length ?? 0) - (xtra.get(b.k)?.length ?? 0))[0]!;
  if (r !== from[0]) moved.push(`${label}: rung ${from[0]!.k} (Lv ${from[0]!.lv}) taken by ${why.get(from[0]!.k)}; on rung ${r.k} (Lv ${r.lv})${xtra.has(r.k) ? ' (its second)' : ''}`);
  xtra.set(r.k, [...(xtra.get(r.k) ?? []), it]); why.set(r.k, [why.get(r.k), label].filter(Boolean).join(' + ')); return r.k;
};

// the raises (R87): the (X−½)★ cap's last level is the cusp
const capLv = (s: number) => P.roster.levelStarCap.find(([, x]) => x === s)![0];
const raises: string[] = [];
for (const X of [2, 2.5, 3, 3.5, 4, 4.5, 5]) {
  const cusp = capLv(X - 0.5);
  if (X > 2) { const k = place(cusp, key({ kind: 'raise', form: 'best', star: X }), `Raise best skill ${X}★`); raises.push(`best ${X}★ rung ${k} (Lv ${lvOf(k)}; cusp Lv ${cusp})`); }
  const k = place(X === 2 ? cusp : cusp + 1, key({ kind: 'raise', form: 'generic', star: X }), `Raise any skill ${X}★`); raises.push(`any ${X}★ rung ${k} (Lv ${lvOf(k)}; cusp Lv ${cusp}${X === 2 ? '' : ' + 1'})`);
}
// the rare copies at the proposal's levels (each at or after its P.loot.itemLevel), in the order they sat on the ladder
const RARES: [Item, number][] = [
  [{ kind: 'attrTrade' }, 11], [{ kind: 'rerollAttack' }, 12], [{ kind: 'attrTrade' }, 14], [{ kind: 'rerollAttack' }, 15],
  [{ kind: 'annul' }, 16], [{ kind: 'addSkill', form: 'craft', star: 1 }, 16], [{ kind: 'addSkill', form: 'martial', star: 1 }, 17],
  [{ kind: 'attrTrade' }, 18], [{ kind: 'rerollAttack' }, 19], [{ kind: 'addSkill', form: 'craft', star: 3 }, 19],
  [{ kind: 'addSkill', form: 'martial', star: 3 }, 20], [{ kind: 'annul' }, 20],
];
const rares: string[] = [];
for (const [it, L] of RARES) {
  const own = P.loot.itemLevel[[it.kind, it.form].filter(Boolean).join(':')]!, lvl = own[it.star ?? Number(Object.keys(own)[0])]!;
  if (L < lvl) throw new Error(`${key(it)} at Lv ${L}, under its item level ${lvl}`);
  const k = place(L, key(it), key(it)); rares.push(`${key(it).slice(5)} rung ${k} (Lv ${lvOf(k)})`);
}
// the potions (rewards.mts): a star's two copies from the first level the weekly quest deals that star or more, capped at the last level
// with more than one filler rung; the second copy midway (by filler rung) to the next star's first
const filler = cons.filter(r => !out.has(r.k)), value = (r: Row): number => Number(r.val.replace(/,/g, ''));
const fee = P.roster.injuryFee, stars = fee.map((_, i) => 1 + i / 2);
const top = Math.max(...filler.map(r => r.lv).filter((L, _, a) => a.filter(x => x === L).length > 1));
const dealt = (L: number): number => { const d = weeklyDiff(L); return dealtStar(fee, d, quest(d, L).budget * T.WP_TO_GOLD); };
const levelOf = (x: number): number => { for (let L = 1; L <= T.MAX_LEVEL; L++) if (dealt(L) >= x) return Math.min(L, top); return top; };
const firstAt = stars.map(x => filler.findIndex(r => r.lv >= levelOf(x)));
const used = new Set<number>();
const take = (i: number, label: string): number => { const i0 = i; while (used.has(i)) i++; used.add(i);
  if (i > i0) moved.push(`${label}: rung ${filler[i0]!.k} (Lv ${filler[i0]!.lv}) taken by ${why.get(filler[i0]!.k)}; on rung ${filler[i]!.k} (Lv ${filler[i]!.lv})`); return i; };
stars.forEach((x, s) => {
  const a = take(firstAt[s]!, `potion ${x}★`), next = s + 1 < stars.length ? firstAt[s + 1]! : filler.length;
  const b = take(Math.max(a + 1, Math.floor((a + Math.max(a + 2, next)) / 2)), `potion ${x}★ (second)`);
  if (b >= filler.length) throw new Error(`potion ${x}★: past the ladder`);
  for (const i of [a, b]) { out.set(filler[i]!.k, key({ kind: 'heal', star: x })); why.set(filler[i]!.k, `potion ${x}★`); }
});
const potions = stars.map(x => `${x}★ Lv ${levelOf(x)} (dealt from Lv ${[...Array(T.MAX_LEVEL).keys()].map(i => i + 1).find(L => dealt(L) >= x) ?? '-'}): rungs ${[...out].filter(([, v]) => v === key({ kind: 'heal', star: x })).map(([k]) => `${k} (Lv ${lvOf(k)})`).join(', ')}`);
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
const placed = [...out.entries(), ...[...xtra.entries()].flatMap(([k, xs]) => xs.map(x => [k, x] as [number, string]))].sort((a, b) => a[0] - b[0]);
// D-1237: the gold rungs become orbs, every fifth an exalt, at the star of the last best-skill raise before it (2★ before the first)
let g = 0;
const table: [number, string][] = placed.map(([k, x]) => {
  if (x.startsWith('gold:')) {
    const b = placed.filter(([k2, y]) => k2 < k && y.startsWith('item:raise:best:')).at(-1), st = b ? Number(b[1].split(':').at(-1)) : P.relic.orbFrom;
    return [k, key({ kind: g++ % 5 === 4 ? 'exalt' : 'reroll', star: st })];
  }
  // D-1103 points 1149, 1152: named- and random-skill Skill XP are lootboxes worth the item, star by the landing level; any-skill stays
  if (x.startsWith('item:skillXp:') && !x.startsWith('item:skillXp:generic')) return [k, `box:${boxStar(k)}:${itemValue(parseItem(x)!)}`];
  return [k, x];
});

const worth = (x: string): number => { if (x.startsWith('box:') || x.startsWith('gold:')) return Number(x.split(':').at(-1)); return itemValue(parseItem(x)!); };
const tally = (t: [number, string][], p: (x: string) => boolean): string => { const xs = t.filter(([, x]) => p(x)); return `${xs.length} (${xs.reduce((a, [, x]) => a + worth(x), 0).toLocaleString('en')} g)`; };
const groups: [string, (x: string) => boolean][] = [['potions', x => x.startsWith('item:heal')], ['any-skill Skill XP', x => x.startsWith('item:skillXp')],
  ['boxes', x => x.startsWith('box:')], ['reroll orbs', x => x.startsWith('item:reroll:')], ['exalt orbs', x => x.startsWith('item:exalt:')],
  ['raises', x => x.startsWith('item:raise')], ['rares', x => /attrTrade|rerollAttack|annul|addSkill/.test(x)], ['all', () => true]];
const totals = (label: string, t: [number, string][]) => console.error(`${label}: ${groups.map(([n, p]) => `${n} ${tally(t, p)}`).join(', ')}`);
const consK = new Set(cons.map(r => r.k));
const today = (Lad.rewards as [number, string][]);
if (!old) {
  totals('today\'s table, all rows', today);
  totals(`today's table, the rows on the ${rows.length}-rung ladder`, today.filter(([k]) => consK.has(k)));
}
totals(`re-placed (${rows.length} rungs, ${cons.length} consumable)`, table);
console.error('raises:', raises.join('; '));
console.error('rares:', rares.join('; '));
console.error('potions:', potions.join('; '));
console.error('moved:', moved.length ? moved.join('; ') : 'none');
if (!old) console.error(`tiers start Lv ${T.TIER_START.join(', ')}; the Entrance's art steps at rungs ${D.prestige.entranceRungs.join(', ')}`);
for (const L of [...new Set([...T.TIER_START.slice(1).flatMap((L: number) => [L - 1, L]), T.MAX_LEVEL])]) { const rs = rows.filter(r => r.lv === L); console.error(`Lv ${L}: rungs ${rs[0]?.k}-${rs.at(-1)?.k}; first pays ${rs.slice(0, 4).map(r => `${r.k} ${table.find(([k]) => k === r.k)?.[1] ?? 'prize'}`).join(', ')}`); }
if (old) { const same = JSON.stringify(table) === JSON.stringify(today); console.error('same as params.ts:', same); if (!same) console.error('first difference:', table.find(([k, x], i) => today[i]?.[0] !== k || today[i]?.[1] !== x), today.find(([k, x], i) => table[i]?.[0] !== k || table[i]?.[1] !== x)); }
else writeFileSync(here('rungs-155.json'), JSON.stringify(rows.map(r => { const w = why.get(r.k); return { ...r, cls: !w || w.startsWith('potion') ? r.cls : w.startsWith('Raise') ? 'r-raise' : 'r-rare', prop: w ?? r.prop }; })));
console.log(JSON.stringify(table));
if (process.argv.includes('--write') && !old) {
  const file = new URL('../../v5/src/engine/params.ts', import.meta.url), src = readFileSync(file, 'utf8');
  const a = src.indexOf('      rewards: [\n'), b = src.indexOf('      ] as [number, string][],', a);
  if (a < 0 || b < 0 || src.indexOf('      rewards: [\n', a + 1) >= 0) throw new Error('the rewards array not found once');
  const lines: string[] = [];
  for (let i = 0; i < table.length; i += 6) lines.push('        ' + table.slice(i, i + 6).map(([k, x]) => `[${k}, '${x}']`).join(', ') + ',');
  writeFileSync(file, src.slice(0, a) + '      rewards: [\n' + lines.join('\n').replace(/,$/, ',') + '\n' + src.slice(b));
  console.error(`params.ts: ${table.length} rows written`);
}
