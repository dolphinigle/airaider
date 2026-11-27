// E-0411 (R87): re-place E-0406's ladder rungs on the re-applied ladder. Reads the paper (tools/balance) for every rung's Prestige, pay
// week, level and the level's company WP; keeps E-0406's rules: the cycle's prize rungs, the raises and rares at the levels the proposal
// set (the cusp rule; each rare at or after its own level), the rest filler valued 0.876% of the company's week x WP_TO_GOLD, at least 20.
// Writes experiments/E-0406-*/rungs.json (rewards.mts's input). Run from the repo root: node experiments/E-0411-*/rungs.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadContent, ROOT } from '../../tools/balance/content.mjs';
import { derive } from '../../tools/balance/derive.mjs';
import { T } from '../../tools/balance/tunables.mjs';

const dir = join(ROOT, 'experiments', readdirSync(join(ROOT, 'experiments')).find(d => d.startsWith('E-0406-')));
const file = join(dir, 'rungs.json'), old = JSON.parse(readFileSync(file, 'utf8'));
const C = loadContent(), D = derive(C), pr = D.prestige, cycle = C.P.prestige.ladder.cycle, end = D.reach[T.MAX_LEVEL - 1];
const SHARE = 0.00876; // E-0406's fitted share of the company's week (its README "Share")
const levelAt = w => { let L = 1; for (let i = 1; i < T.MAX_LEVEL; i++) if (D.reach[i] <= w + 1e-9) L = i + 1; return L; };
const rows = pr.rungs.map(([at], k) => {
  const week = pr.rungPay[k] ?? end, lv = levelAt(week), wp = D.rows[lv - 1].company;
  const prize = k === 0 || cycle[(k - 1) % cycle.length] === 'prize';
  return { cls: prize ? 'r-prize' : 'r-filler', k, at, week: Math.round(week * 10) / 10, lv, wp: Math.round(wp * 10) / 10, val: prize ? 'prize' : String(Math.max(20, Math.round(SHARE * wp * T.WP_TO_GOLD))), prop: prize ? 'prize' : 'filler' };
});
// the raises and rares, each on the first free consumable rung at or after its proposal level, in the proposal's order
for (const o of old.filter(r => r.cls === 'r-raise' || r.cls === 'r-rare')) {
  const r = rows.find(x => x.cls === 'r-filler' && x.lv >= o.lv);
  if (!r) throw new Error(`no rung at Lv ${o.lv} for ${o.prop}`);
  Object.assign(r, { cls: o.cls, prop: o.prop });
}
writeFileSync(file, `${JSON.stringify(rows)}\n`);
const n = c => rows.filter(r => r.cls === c).length;
console.log(`${rows.length} rungs: ${n('r-prize')} prizes, ${n('r-filler')} filler, ${n('r-raise')} raises, ${n('r-rare')} rares; raises at ${rows.filter(r => r.cls === 'r-raise').map(r => `${r.k} (Lv ${r.lv})`).join(', ')}`);
