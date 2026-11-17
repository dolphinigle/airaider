// E-0363 item 2: is every Morale (and dread) tier reached, and when? Plays one seed with the auto-player (AI off); for each need and
// dread, per tier 2-4: the first week a good of that tier's items was drawn by its building and the weeks drawn (to each checkpoint),
// and the building's tier; plus salt made, the Workshop's / Kitchen's tier and the thralls at each checkpoint.
//   cd v5 && npx tsx ../experiments/E-0363-*/tiers-sum.ts --seed 1 --weeks 60,120 [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, rungsPaid } from '../../v5/src/engine/index';
import { LEDGER, NEED_BUILDING } from '../../v5/src/engine/data';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '60,120').split(',').map(Number), seed = Number(arg('seed', '1')), last = Math.max(...at);
const rows = { ...LEDGER.needs, ...LEDGER.dreads } as Record<string, { tier: number; goods: string[] }[]>;
const B = NEED_BUILDING as Record<string, string>;
const first: Record<string, number> = {}, weeks: Record<string, number> = {};
let s: GameState = newGame({ seed }), guard = 0, seenWeek = 0, salt = 0;
while (seenWeek < last && guard++ < (last + 1) * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s));
  if (!c) break;
  s = step(s, c.cmd).state;
  if (s.phase !== 'report' || s.week - 1 === seenWeek) continue;
  const wk = (seenWeek = s.week - 1);
  salt += s.base.flows.salt?.made ?? 0;
  for (const [need, rs] of Object.entries(rows)) for (const t of [2, 3, 4]) {
    const goods = new Set(rs.filter(r => r.tier === t).flatMap(r => r.goods));
    const drawn = (s.base.flowLines ?? []).some(l => l.who === B[need] && goods.has(l.good) && l.amount < -1e-6);
    const k = `${need}${t}`;
    if (drawn) { weeks[k] = (weeks[k] ?? 0) + 1; first[k] ??= wk; }
  }
  if (at.includes(wk)) {
    const line = Object.keys(rows).map(n => `${n} T${s.base.buildings[B[n]!]?.tier ?? '-'}: ${[2, 3, 4].map(t => `${t}:${first[`${n}${t}`] ? `wk${first[`${n}${t}`]}/${weeks[`${n}${t}`]}` : '-'}`).join(' ')}`);
    console.log(`seed ${seed} week ${wk}: rungs ${rungsPaid(s)} · thralls ${s.roster.thralls.length} · salt made ${salt.toFixed(1)} · Workshop T${s.base.buildings.Workshop?.tier ?? '-'} Kitchen T${s.base.buildings.Kitchen?.tier ?? '-'} Mine T${s.base.buildings.Mine?.tier ?? '-'} Pasture T${s.base.buildings.Pasture?.tier ?? '-'} Farm T${s.base.buildings.Farm?.tier ?? '-'}\n  ${line.join('\n  ')}`);
  }
}
