// E-0192: why the WP golden moves. Plays the golden seeds 1-6 x 60 with the auto-player on the old tree (OLD, main 48864147) and this
// worktree's v5, compares the snapshots week by week (start, end, done) and prints for the first differing one: the differing paths,
// the old tree's Food/Drink access picks that week and the week before (the habit D-0531 deletes), and the goods of each need's served
// items that are out at that week's End week while another consumed good of the need is in stock (the items D-0531 takes out).
// OLD=/path/to/old/v5 npx tsx golden-check.mts
import { resolve } from 'node:path';
const NEW = resolve(new URL('../../v5', import.meta.url).pathname), OLD = resolve(process.env.OLD!);
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
async function tree(root: string) {
  const e = await import(`${root}/src/engine/index.ts`), p = await import(`${root}/src/cli/policy.ts`), g = await import(`${root}/test/wp-golden-gen.ts`);
  return { ...e, autoPick: p.autoPick, snapshot: g.snapshot, SEEDS: g.SEEDS as number[], WEEKS: g.WEEKS as number };
}
const o = await tree(OLD), n = await tree(NEW);
const LEAVE = new Set<string>([...o.needItems('Food'), ...o.needItems('Drink')].flatMap((i: Any) => i.goods));
/** Snapshots and End-week states by week, plus each week's Food/Drink access picks. */
function play(t: Any, seed: number) {
  let s = t.newGame({ seed }); const snaps: Record<string, string> = {}, full: Record<string, Any> = {}, ends: Record<number, Any> = {}, picks: Record<number, string[]> = {};
  let started = -1, guard = 0;
  while (s.history.length < t.WEEKS && guard++ < 200000) {
    if (s.phase === 'plan' && s.week !== started) { const x = t.snapshot(s); snaps[`${s.week} start`] = JSON.stringify(x); full[`${s.week} start`] = x; started = s.week; }
    const c = t.autoPick(s, t.choices(s)); if (!c) break;
    const cmd = c.cmd as Any, week = s.week, h = s.history.length;
    if (cmd.t === 'access' && LEAVE.has(cmd.good)) (picks[week] ??= []).push(`${cmd.good}${cmd.on ? '+' : '-'}`);
    if (c.id === 'end') { const x = t.snapshot(s); snaps[`${week} end`] = JSON.stringify(x); full[`${week} end`] = x; ends[week] = s; }
    s = t.step(s, c.cmd).state;
    if (s.history.length > h) { const x = t.snapshot(s); snaps[`${week} done`] = JSON.stringify(x); full[`${week} done`] = x; }
  }
  return { snaps, full, ends, picks };
}
function diff(a: Any, b: Any, path = '', out: string[] = []): string[] {
  if (out.length >= 12) return out;
  const obj = (x: Any) => !!x && typeof x === 'object' && !Array.isArray(x);
  if (obj(a) && obj(b)) for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], path ? `${path}.${k}` : k, out);
  else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return out;
}
/** Goods out at End week while another consumed good of the same need is in stock (D-0531 takes their items out of the basket). */
function outItems(t: Any, s: Any): string[] {
  const res: string[] = [];
  for (const need of ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine', 'Entertainment']) {
    const goods: string[] = [...new Set<string>(t.servedItems(s, need).flatMap((i: Any) => i.goods))];
    const has = (g: string) => (s.stock[g] ?? 0) > 1e-9;
    if (!goods.some(g => t.isConsumed(g) && has(g))) continue;
    const out = goods.filter(g => !has(g));
    if (out.length) res.push(`${need}: ${out.join(', ')} out`);
  }
  return res;
}
for (const seed of n.SEEDS) {
  const a = play(o, seed), b = play(n, seed);
  const key = Object.keys(a.snaps).find(k => a.snaps[k] !== b.snaps[k]);
  if (!key) { console.log(`seed ${seed}: identical over ${n.WEEKS} weeks`); continue; }
  const w = Number(key.split(' ')[0]);
  console.log(`seed ${seed}: first difference week ${key}\n  ${diff(a.full[key], b.full[key]).join('\n  ')}`);
  console.log(`  old tree's Food/Drink access picks: week ${w - 1} ${a.picks[w - 1]?.join(' ') ?? 'none'} · week ${w} ${a.picks[w]?.join(' ') ?? 'none'}`);
  console.log(`  out items at End week ${w} (new tree): ${b.ends[w] ? outItems(n, b.ends[w]).join('; ') || 'none' : '-'}; week ${w - 1}: ${b.ends[w - 1] ? outItems(n, b.ends[w - 1]).join('; ') || 'none' : '-'}`);
}
