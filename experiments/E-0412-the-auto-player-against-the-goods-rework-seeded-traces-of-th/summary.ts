// Per seed: at weeks 20/40/60 the mercs' mean level, mercs, gold; the weeks with no merc; leaves.
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick, HABITS } from '../../v5/src/cli/policy';
// SETH=materialSource=false,prestigeRevive=false,feedFirst=false replays the habits before D-1140
for (const kv of (process.env.SETH ?? '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); (HABITS as any)[k!] = v === 'true' ? true : v === 'false' ? false : Number(v); }
const seeds = (process.argv[2] ?? '1,2,3,4,5,6').split(',').map(Number), weeks = Number(process.argv[3] ?? 60);
for (const seed of seeds) {
  let s = newGame({ seed }); const t0 = Date.now();
  while (s.history.length < weeks) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
  const at = (w: number) => { const h = s.history.find(x => x.week === w); return h ? `Lv ${h.mercs ? (h.levelSum / h.mercs).toFixed(1) : '-'}/${h.levelMax} mor ${h.moraleLevelAvg.toFixed(1)} m${h.mercs} g${h.gold} buys ${h.research + h.buildings + h.upgrades}` : '?'; };
  const empty = s.history.filter(h => h.mercs === 0).map(h => h.week), left = s.history.reduce((a, h) => a + (h.tally.leave ?? 0), 0);
  const idle = s.history.filter(h => h.gold > 150).length;
  console.log(`seed ${seed}: w20 ${at(20)} | w40 ${at(40)} | w60 ${at(60)} | empty weeks ${empty.length ? `${empty[0]}-${empty.at(-1)} (${empty.length})` : 'none'} | left ${left} | weeks gold>150 ${idle} | ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
