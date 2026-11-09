// E-0148: every auto-player act with gold and the Drink/Food stock, weeks A..B of one seed. npx tsx acts.ts SEED A B
import { autoPick } from '../../v5/src/cli/policy';
import { choices, newGame, step } from '../../v5/src/engine/index';
const [seed, A, B] = process.argv.slice(2).map(Number) as [number, number, number];
let s = newGame({ seed });
while (s.history.length < B) {
  const c = autoPick(s, choices(s));
  if (!c) throw new Error('stuck');
  const r = step(s, c.cmd);
  if (s.week >= A && !['go', 'screen', 'back'].includes(c.cmd.t)) console.log(`wk ${s.week} ${s.phase} ${JSON.stringify(c.cmd)} gold ${s.gold}->${r.state.gold} water ${Math.round((r.state.stock.water ?? 0) * 10) / 10} veg ${Math.round((r.state.stock.vegetables ?? 0) * 10) / 10} mercs ${r.state.roster.mercs.length}`);
  s = r.state;
}
