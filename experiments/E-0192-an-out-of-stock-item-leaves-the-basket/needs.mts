// E-0192: where late Morale goes. Plays SEED to WEEKS (comma list) on ROOT's v5 and prints at each End week: the mercs' mean score per
// need, each need building's tier and served goods with stock, and the buildings standing with tiers.
// ROOT=/path/to/v5 SEED=1 WEEKS=60,90,120 npx tsx needs.mts
const root = process.env.ROOT!;
const { choices, newGame, step, servedItems } = await import(`${root}/src/engine/index.ts`);
const { autoPick } = await import(`${root}/src/cli/policy.ts`);
const at = (process.env.WEEKS ?? '120').split(',').map(Number), last = Math.max(...at);
let s = newGame({ seed: Number(process.env.SEED ?? 1) }), g = 0;
const r1 = (x: number) => Math.round((x ?? 0) * 10) / 10;
while (s.history.length < last && g++ < 400000) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.id === 'end' && at.includes(s.week)) {
    const ms = s.roster.mercs, needs: Record<string, number> = {};
    for (const m of ms) for (const [k, v] of Object.entries(m.needs as Record<string, number>)) needs[k] = (needs[k] ?? 0) + v / ms.length;
    console.log(`wk ${s.week} mercs ${ms.length} Morale ${r1(ms.reduce((a: number, m: any) => a + m.morale, 0) / ms.length)} | ${Object.entries(needs).map(([k, v]) => `${k} ${r1(v)}`).join(' ')}`);
    for (const need of ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine', 'Entertainment']) {
      const goods = [...new Set(servedItems(s, need).flatMap((i: any) => i.goods))] as string[];
      console.log(`  ${need}: ${goods.map(x => `${x} ${r1(s.stock[x])}`).join(', ')}`);
    }
    console.log(`  bldg: ${Object.values(s.base.buildings).map((b: any) => `${b.name}${b.tier}`).join(' ')}`);
  }
  s = step(s, c.cmd).state;
}
