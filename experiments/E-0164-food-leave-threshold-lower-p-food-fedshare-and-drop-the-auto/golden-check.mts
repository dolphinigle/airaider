// E-0164: why the WP golden moves. For a tree (ROOT env, default this worktree's v5): plays the golden seeds 1-6 x 60 weeks with the
// auto-player and prints (a) every Food/Drink access pick (the un-tick micro D-0510 deletes) by week and (b) the weeks a merc carries a
// Hungry/Thirsty count after the week; with --cmp, (c) the first week and kind whose snapshot hash differs from v5/test/wp-golden.json.
// ROOT=/path/to/v5 [AT=seed,week] npx tsx golden-check.mts [--cmp]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(process.env.ROOT ?? new URL('../../v5', import.meta.url).pathname);
const { choices, newGame, step, FOOD_GOODS, needItems } = await import(`${root}/src/engine/index.ts`);
const { autoPick } = await import(`${root}/src/cli/policy.ts`);
const gen = await import(`${root}/test/wp-golden-gen.ts`);
const golden = process.argv.includes('--cmp') ? JSON.parse(readFileSync(resolve(new URL('../../v5/test/wp-golden.json', import.meta.url).pathname), 'utf8')) : null;
const DRINK = new Set<string>(needItems('Drink').flatMap((i: { goods: string[] }) => i.goods));
const AT = process.env.AT?.split(',').map(Number); // AT=seed,week: also list that seed's Food/Drink access picks in weeks week-1..week
for (const seed of gen.SEEDS) {
  if (AT && seed !== AT[0]) continue;
  let s = newGame({ seed }); const acc: string[] = [], hung: number[] = [];
  let guard = 0;
  while (s.history.length < gen.WEEKS && guard++ < 200000) {
    const c = autoPick(s, choices(s)); if (!c) break;
    const cmd = c.cmd as { t: string; good?: string; on?: boolean; unit?: string };
    if (cmd.t === 'access' && (FOOD_GOODS.has(cmd.good) || DRINK.has(cmd.good!))) acc.push(`${s.week}:${cmd.good}${cmd.on ? '+' : '-'}`);
    const h = s.history.length; s = step(s, c.cmd).state;
    if (s.history.length > h && s.roster.mercs.some((m: { hunger?: number; thirst?: number }) => m.hunger || m.thirst)) hung.push(s.history.length);
  }
  let first = '';
  if (golden) {
    const { snaps } = gen.playGolden(seed, gen.WEEKS), want = golden.seeds[String(seed)].weeks;
    for (const w of Object.keys(want).map(Number).sort((a, b) => a - b)) { const k = gen.KINDS.find((k: string) => !snaps[w]?.[k] || gen.hashOf(snaps[w][k]) !== want[w].hash[k]); if (k) { first = `${w} ${k}`; break; } }
  }
  const fa = acc[0]?.split(':')[0];
  if (AT) console.log(`seed ${seed} picks in weeks ${AT[1]! - 1}-${AT[1]}: ${acc.filter(a => +a.split(':')[0] >= AT[1]! - 1 && +a.split(':')[0] <= AT[1]!).join(' ') || 'none'}`);
  console.log(`seed ${seed}: first Food/Drink access pick wk ${fa ?? '-'} (${acc.length} picks: ${acc.slice(0, 8).join(' ')}) · weeks with a Hungry/Thirsty merc ${hung.length} (first ${hung[0] ?? '-'})${golden ? ` · first golden difference: wk ${first || 'none'}` : ''}`);
}
