// Writes the games test/gui/goods.mjs loads (the left bar's Goods, designer feedback "goods i meant"): `npx tsx test/gui/goods-save.ts <dir>`
//   <dir>/goods-base.json: seed 7 played by the auto-player to week 31, then on the base: many goods in several groups, none short
//   <dir>/goods-short.json: played on to the base of a week where a good no ration row holds is used (a recipe input, a building's
//     upkeep), that good cut to half a week's use, so the engine marks it low and its group opens by itself; the good's name is printed
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, previewWeek, rationView, step, stockView } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 7 });
while (s.week < 31) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
while (s.screen.name !== 'base') { const skip = choices(s).find(c => c.id === 'skip') ?? choices(s).find(c => c.id === 'back'); if (!skip) break; s = step(s, skip.cmd).state; }
writeFileSync(join(dir, 'goods-base.json'), JSON.stringify(s));

// a good used this week (more than made) that no ration row holds (a recipe input, a building's upkeep): played on until one is
const usedGood = (x: typeof s) => { const rations = new Set(rationView(x).flatMap(r => r.goods)); return stockView(x, previewWeek(x)).goods.find(g => g.used > g.made + 0.05 && !rations.has(g.good)); }; // used more than made this week, so a cut stock runs low
let t = JSON.parse(JSON.stringify(s)) as typeof s;
while (t.week < 120 && !(t.phase === 'plan' && t.screen.name === 'base' && usedGood(t))) { const c = autoPick(t, choices(t)); if (!c) break; t = step(t, c.cmd).state; }
const used = usedGood(t);
if (used) t.stock[used.good] = Math.round(used.used * 0.5 * 10) / 10;
writeFileSync(join(dir, 'goods-short.json'), JSON.stringify(t));
console.log(JSON.stringify({ base: join(dir, 'goods-base.json'), short: join(dir, 'goods-short.json'), shortGood: used?.good ?? null }));
