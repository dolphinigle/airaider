// E-0350: where a good goes (D-0791's cheap goods): one seed auto-played, by 10-week block: the good made, used by who (the week's flow
// lines), the weeks it ended at zero. Run from v5/: npx tsx ../experiments/E-0350-*/herbs.ts --seed 2 [--good herbs] [--weeks 120]
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
const seed = Number(arg('seed', '2')), good = arg('good', 'herbs'), weeks = Number(arg('weeks', '120'));
let s: GameState = newGame({ seed }), guard = 0;
const blk: Record<number, { made: number; used: Record<string, number>; zero: number; stock: number }> = {};
while (s.history.length < weeks && guard++ < 200000) {
  const c = autoPick(s, choices(s)); if (!c) break;
  const before = s.history.length, r = step(s, c.cmd); s = r.state;
  if (s.history.length > before) {
    const w = s.history.length, b = (blk[Math.floor((w - 1) / 10)] ??= { made: 0, used: {}, zero: 0, stock: 0 });
    b.made += s.report?.made[good] ?? 0;
    for (const l of s.base.flowLines ?? []) if (l.good === good && l.amount < 0) b.used[`${l.who}: ${l.how.split(':')[0]}`] = (b.used[`${l.who}: ${l.how.split(':')[0]}`] ?? 0) - l.amount;
    if ((s.stock[good] ?? 0) < 0.05) b.zero++;
    b.stock = s.stock[good] ?? 0;
  }
}
for (const [k, b] of Object.entries(blk)) console.log(`wk ${Number(k) * 10 + 1}-${Number(k) * 10 + 10}: made ${b.made.toFixed(1)} · out ${b.zero} wk · stock at end ${b.stock.toFixed(1)} · used ${Object.entries(b.used).sort((x, y) => y[1] - x[1]).map(([w, n]) => `${w} ${n.toFixed(1)}`).join(' · ')}`);
