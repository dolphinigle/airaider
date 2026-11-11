// E-0193: why the WP golden moves. Plays the golden seeds 1-6 x 60 with the auto-player on the old tree (OLD, main 7aac1da9) and this
// worktree's v5, compares the snapshots week by week (start, end, done) and prints for the first differing one: the differing paths
// and the level-ups of that week and the week before in each tree (old: the click during planning; new: End week, D-0544).
// OLD=/path/to/old/v5 npx tsx golden-check.mts
import { resolve } from 'node:path';
const NEW = resolve(new URL('../../v5', import.meta.url).pathname), OLD = resolve(process.env.OLD!);
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
async function tree(root: string) {
  const e = await import(`${root}/src/engine/index.ts`), p = await import(`${root}/src/cli/policy.ts`), g = await import(`${root}/test/wp-golden-gen.ts`);
  return { ...e, autoPick: p.autoPick, snapshot: g.snapshot, SEEDS: g.SEEDS as number[], WEEKS: g.WEEKS as number };
}
const o = await tree(OLD), n = await tree(NEW);
/** Snapshots by week, and each week's level-ups (unit name → level) with when they happened. */
function play(t: Any, seed: number) {
  let s = t.newGame({ seed }); const snaps: Record<string, string> = {}, full: Record<string, Any> = {}, lv: Record<number, string[]> = {};
  let started = -1, guard = 0;
  while (s.history.length < t.WEEKS && guard++ < 200000) {
    if (s.phase === 'plan' && s.week !== started) { const x = t.snapshot(s); snaps[`${s.week} start`] = JSON.stringify(x); full[`${s.week} start`] = x; started = s.week; }
    const c = t.autoPick(s, t.choices(s)); if (!c) break;
    const week = s.week, h = s.history.length, phase = s.phase;
    if (c.id === 'end') { const x = t.snapshot(s); snaps[`${week} end`] = JSON.stringify(x); full[`${week} end`] = x; }
    const r = t.step(s, c.cmd); s = r.state;
    for (const e of r.events) if (e.t === 'levelUp') (lv[week] ??= []).push(`${e.text.replace(/ reaches level (\d+)\./, ' Lv $1')} (${phase === 'plan' ? 'click' : 'End week'})`);
    if (s.history.length > h) { const x = t.snapshot(s); snaps[`${week} done`] = JSON.stringify(x); full[`${week} done`] = x; }
  }
  return { snaps, full, lv };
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
  console.log(`seed ${seed}: first difference week ${key}\n  ${diff(a.full[key], b.full[key]).join('\n  ')}`);
  for (const x of [w - 1, w]) console.log(`  week ${x} level-ups: old ${a.lv[x]?.join(', ') ?? 'none'} · new ${b.lv[x]?.join(', ') ?? 'none'}`);
}
