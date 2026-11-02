// E-0039 r7: where a build material goes (`npx tsx wood.ts <fromSeed> <seeds> [weeks] [good] [path=value,...]` from v5/):
// per 10-week window, the good's units made at home, bought at the Market, dropped by quests, spent on builds and upgrades,
// drawn by recipes and toggles, used by the needs, the stock at the window's end, and the weeks the auto-player's goal
// waited on it (made or bought); plus the gold at the window's end. Medians over seeds.
import { choices, newGame, step } from '../../v5/src/engine';
import { autoPick } from '../../v5/src/cli/policy';
import { applySets } from '../../v5/src/cli/bench';
const [from = 1, n = 2, weeks = 60] = process.argv.slice(2, 5).map(Number);
const good = process.argv[5] ?? 'wood';
applySets(process.argv[6]);
type Row = { made: number; bought: number; dropped: number; built: number; drawn: number; needs: number; stock: number; gold: number };
const rows: Row[][] = [];
for (let seed = from; seed < from + n; seed++) {
  let s = newGame({ seed }), cur: Row = { made: 0, bought: 0, dropped: 0, built: 0, drawn: 0, needs: 0, stock: 0, gold: 0 };
  const mine: Row[] = [];
  while (s.history.length < weeks) {
    const c = autoPick(s, choices(s)); if (!c) break;
    const before = s.stock[good] ?? 0, hist = s.history.length, scr = s.screen.name;
    const r = step(s, c.cmd); const after = r.state;
    if (after.history.length === hist) {
      const d = (after.stock[good] ?? 0) - before;
      if (d > 0) cur.bought += d; else if (d < 0) cur.built -= d;
    } else {
      const f = after.base.flows[good] ?? { made: 0, used: 0 };
      cur.made += f.made; cur.drawn += f.drawn ?? 0; cur.needs += f.used - (f.drawn ?? 0);
      cur.dropped += after.quest.run?.banked.goods?.[good] ?? 0;
      if (after.history.length % 10 === 0) { cur.stock = after.stock[good] ?? 0; cur.gold = after.gold; mine.push(cur); cur = { made: 0, bought: 0, dropped: 0, built: 0, drawn: 0, needs: 0, stock: 0, gold: 0 }; }
    }
    void scr; s = after;
  }
  rows.push(mine);
}
const med = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)]! : 0; };
console.log(`${good}, seeds ${from}-${from + n - 1}, medians per 10 weeks`);
console.log('weeks    made bought dropped built drawn needs stock gold');
for (let i = 0; i < Math.max(...rows.map(r => r.length)); i++) {
  const col = (k: keyof Row): string => med(rows.map(r => r[i]?.[k] ?? 0)).toFixed(0).padStart(k === 'gold' ? 5 : 6);
  console.log(`${String(i * 10 + 1).padStart(3)}-${String(i * 10 + 10).padEnd(4)}${col('made')}${col('bought')}${col('dropped')}${col('built')}${col('drawn')}${col('needs')}${col('stock')}${col('gold')}`);
}
