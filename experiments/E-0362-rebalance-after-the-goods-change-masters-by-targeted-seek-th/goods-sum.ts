// E-0362: the goods build's per-game readouts the bench does not print. Plays one seed with the auto-player (AI off) and prints, at
// the weeks asked: hungry merc-weeks, Morale-walled share (mercs at the XP gate short of Morale, mean over weeks), Hygiene tier 2
// (weeks a tier-2 Hygiene good was drawn by the Bathhouse, the week the Mine stood), salt made / drawn, meat made by building and
// its value, goods decayed / made (WP), thralls, rungs paid, the recipe tiles painted (D-0871) and tiles skipped for inputs.
//   cd v5 && npx tsx ../experiments/E-0362-*/goods-sum.ts --seed 1 --weeks 60,120 [--set HABITS.thralls=many]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, goodValue, rungsPaid, xpToNext } from '../../v5/src/engine/index';
import { moraleNeed } from '../../v5/src/engine/index';
import { LEDGER } from '../../v5/src/engine/data';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '60').split(',').map(Number), seed = Number(arg('seed', '1')), last = Math.max(...at);
const H2 = new Set(LEDGER.needs.Hygiene!.filter(r => r.tier === 2).flatMap(r => r.goods));
let s: GameState = newGame({ seed }), guard = 0, seenWeek = 0;
const t = { hungry: 0, walled: 0, weeks: 0, h2: 0, mine: 0 as number, saltMade: 0, saltUsed: 0, meat: {} as Record<string, number>, decayed: 0, made: 0, keys: new Map<string, number>(), byB: {} as Record<string, number>, skipIn: 0, tilesRun: 0, short: new Map<string, number>() };
while (seenWeek < last && guard++ < (last + 1) * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s));
  if (!c) break;
  s = step(s, c.cmd).state;
  if (s.phase !== 'report' || s.week - 1 === seenWeek) continue;
  const wk = (seenWeek = s.week - 1);
  t.weeks++;
  t.hungry += s.roster.mercs.filter(m => (m.hunger ?? 0) > 0 || (m.thirst ?? 0) > 0).length;
  const walled = s.roster.mercs.filter(m => m.level < P.roster.maxLevel && m.xp >= xpToNext(m) && m.morale < moraleNeed(m, m.level + 1)).length;
  t.walled += walled / Math.max(1, s.roster.mercs.length);
  if ((s.base.flowLines ?? []).some(l => l.who === 'Bathhouse' && H2.has(l.good) && l.amount < -1e-6)) t.h2++;
  if (!t.mine && s.base.buildings.Mine) t.mine = wk;
  t.saltMade += s.base.flows.salt?.made ?? 0; t.saltUsed += s.base.flows.salt?.used ?? 0;
  for (const [b, m] of Object.entries(s.base.made)) if (m.meat) t.meat[b] = (t.meat[b] ?? 0) + m.meat;
  const d = s.report?.decay;
  t.decayed += Object.entries(d?.goods ?? {}).reduce((a, [g, n]) => a + n * goodValue(g), 0);
  t.made += Object.entries(s.base.flows).reduce((a, [g, f]) => a + f.made * goodValue(g), 0);
  for (const [b, m] of Object.entries(s.base.made)) t.byB[b] = (t.byB[b] ?? 0) + Object.entries(m).reduce((a, [g, n]) => a + n * goodValue(g), 0);
  for (const w of Object.values(s.base.wp)) for (const r of w.tiles?.tiles ?? []) {
    if (r.key?.includes('/')) t.keys.set(r.key, (t.keys.get(r.key) ?? 0) + 1);
    if (r.good) t.tilesRun++;
    if (r.why === 'input') { t.skipIn++; t.short.set(r.key!, (t.short.get(r.key!) ?? 0) + 1); }
  }
  if (at.includes(wk)) {
    const r1 = (x: number): string => (Math.round(x * 10) / 10).toString();
    console.log(`seed ${seed} week ${wk}: hungry merc-weeks ${t.hungry} · walled ${Math.round((100 * t.walled) / t.weeks)}% · Hygiene T2 drawn ${t.h2} wk (Mine from wk ${t.mine || '-'}) · salt made ${r1(t.saltMade)} / drawn ${r1(t.saltUsed)} · meat made ${Object.entries(t.meat).map(([b, n]) => `${b} ${r1(n)}`).join(', ') || '0'} (value ${r1(goodValue('meat'))} WP) · decayed/made ${Math.round(t.decayed)}/${Math.round(t.made)} WP = ${Math.round((100 * t.decayed) / Math.max(1, t.made))}% · thralls ${s.roster.thralls.length} · rungs ${rungsPaid(s)}`);
    console.log(`  recipe tiles (tile-weeks): ${[...t.keys].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}`);
    console.log(`  made WP by building: ${Object.entries(t.byB).sort((a, b) => b[1] - a[1]).map(([b, n]) => `${b} ${Math.round(n)}`).join(', ')}`);
    console.log(`  skipped for inputs: ${t.skipIn} of ${t.tilesRun} painted tile-weeks · most: ${[...t.short].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  }
}
