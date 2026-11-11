// E-0192: trace a hungry week. Plays SEED with the auto-player (ROOT, default this worktree's v5) and prints, for weeks WEEK-1..WEEK,
// the Food and Drink served goods with their stock at End week, last week's made and used, and the mercs Hungry/Thirsty after the week.
// SEED=1 WEEK=76 [ROOT=/path/to/v5] npx tsx trace.mts
import { resolve } from 'node:path';
const root = resolve(process.env.ROOT ?? new URL('../../v5', import.meta.url).pathname);
const { choices, newGame, step, servedItems } = await import(`${root}/src/engine/index.ts`);
const { autoPick } = await import(`${root}/src/cli/policy.ts`);
const seed = Number(process.env.SEED ?? 1), at = Number(process.env.WEEK ?? 76);
let s = newGame({ seed }), guard = 0;
const r1 = (x: number) => Math.round((x ?? 0) * 100) / 100;
while (s.history.length < at && guard++ < 300000) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.id === 'end' && s.week >= at - 1) {
    for (const need of ['Food', 'Drink']) {
      const goods = [...new Set(servedItems(s, need).flatMap((i: { goods: string[] }) => i.goods))] as string[];
      console.log(`wk ${s.week} ${need}: ${goods.map(g => `${g} ${r1(s.stock[g])} (made ${r1(s.base.flows[g]?.made)}, used ${r1(s.base.flows[g]?.used)})`).join(' · ')}`);
    }
    console.log(`  mercs ${s.roster.mercs.length}; End week: ${c.label.slice(0, 400)}`);
  }
  const h = s.history.length, res = step(s, c.cmd); s = res.state;
  if (s.history.length > h && s.week - 1 >= at - 1) {
    const hu = s.roster.mercs.filter((m: { hunger?: number; thirst?: number }) => (m.hunger ?? 0) > 0 || (m.thirst ?? 0) > 0);
    console.log(`  after wk ${s.history.length}: hungry ${hu.filter((m: { hunger?: number }) => m.hunger).length}, thirsty ${hu.filter((m: { thirst?: number }) => m.thirst).length}; events: ${(res.events ?? []).filter((e: { t: string }) => e.t === 'shortage').map((e: { text: string }) => e.text).join(' | ')}`);
  }
}
