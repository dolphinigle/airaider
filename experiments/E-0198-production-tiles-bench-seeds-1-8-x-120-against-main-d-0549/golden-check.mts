// E-0198 (E-0194's): why the WP golden moves. Plays the golden seeds 1-6 x 60 with the auto-player on the old tree (OLD, main 165968e1)
// and this worktree's v5, compares the snapshots week by week (start, end, done) and prints for the first differing one: the differing
// paths, the new tree's production tile plans (D-0549) at that point, and the auto-player's picks that week in each tree.
// OLD=/path/to/old/v5 npx tsx golden-check.mts
import { resolve } from 'node:path';
const NEW = resolve(new URL('../../v5', import.meta.url).pathname), OLD = resolve(process.env.OLD!);
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
async function tree(root: string) {
  const e = await import(`${root}/src/engine/index.ts`), p = await import(`${root}/src/cli/policy.ts`), g = await import(`${root}/test/wp-golden-gen.ts`);
  return { ...e, autoPick: p.autoPick, snapshot: g.snapshot, SEEDS: g.SEEDS as number[], WEEKS: g.WEEKS as number };
}
const o = await tree(OLD), n = await tree(NEW);
function play(t: Any, seed: number) {
  let s = t.newGame({ seed }); const snaps: Record<string, string> = {}, full: Record<string, Any> = {}, unmet: Record<string, string> = {}, picks: Record<number, string[]> = {};
  let started = -1, guard = 0;
  const keep = (k: string) => { const x = t.snapshot(s); snaps[k] = JSON.stringify(x); full[k] = x; unmet[k] = Object.entries(s.base.wp ?? {}).filter(([, w]: Any) => w.tiles).map(([b, w]: Any) => `${b} raw ${w.tiles.raw.toFixed(2)} used ${w.tiles.used.toFixed(2)} [${w.tiles.tiles.map((r: Any) => `${r.good ?? '-'}:${r.state}${r.share ? ' ' + r.share.toFixed(2) : ''}`).join(', ')}]`).join('\n    ') || 'none'; };
  while (s.history.length < t.WEEKS && guard++ < 200000) {
    if (s.phase === 'plan' && s.week !== started) { keep(`${s.week} start`); started = s.week; }
    const c = t.autoPick(s, t.choices(s)); if (!c) break;
    const week = s.week, h = s.history.length;
    if (c.id === 'end') keep(`${week} end`);
    (picks[week] ??= []).push(c.label.slice(0, 60));
    s = t.step(s, c.cmd).state;
    if (s.history.length > h) keep(`${week} done`);
  }
  return { snaps, full, unmet, picks };
}
function diff(a: Any, b: Any, path = '', out: string[] = []): string[] {
  if (out.length >= 12) return out;
  const obj = (x: Any) => !!x && typeof x === 'object' && !Array.isArray(x);
  if (obj(a) && obj(b)) for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], path ? `${path}.${k}` : k, out);
  else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return out;
}
for (const seed of n.SEEDS) {
  const a = play(o, seed), b = play(n, seed);
  const key = Object.keys(a.snaps).find(k => a.snaps[k] !== b.snaps[k]);
  if (!key) { console.log(`seed ${seed}: identical over ${n.WEEKS} weeks`); continue; }
  const w = Number(key.split(' ')[0]);
  console.log(`seed ${seed}: first difference week ${key}\n  ${diff(a.full[key], b.full[key]).join('\n  ')}\n  new tiles (last week's plan):\n    ${b.unmet[key]}`);
  // the first week whose goods, gold, Prestige or Morale differ (a Base WP read as the work the tiles took is the expected first change)
  const strip = (x: Any) => JSON.parse(JSON.stringify(x, (k, v) => (k === 'output' ? undefined : v)));
  const key2 = Object.keys(a.full).find(k => JSON.stringify(strip(a.full[k])) !== JSON.stringify(strip(b.full[k])));
  if (key2) console.log(`  first difference beyond the output figure: week ${key2}\n    ${diff(strip(a.full[key2]), strip(b.full[key2])).join('\n    ')}\n  new tiles:\n    ${b.unmet[key2]}\n  picks week ${key2.split(' ')[0]}: old ${(a.picks[Number(key2.split(' ')[0])] ?? []).join(' | ')}\n    new ${(b.picks[Number(key2.split(' ')[0])] ?? []).join(' | ')}`);
  const pa = a.picks[w] ?? [], pb = b.picks[w] ?? [];
  if (JSON.stringify(pa) !== JSON.stringify(pb)) console.log(`  week ${w} picks: old ${pa.join(' | ')}\n               new ${pb.join(' | ')}`);
}
