// E-0240: the Contracts Office under the auto-player: the week it is researched, built and each tier step bought, and what it paid.
// Run from v5/: npx tsx ../experiments/E-0240-*/office.ts [--from 1] [--seeds 3] [--weeks 120] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
for (const kv of arg('set', '').split(',').filter(Boolean)) {
  const [k, v] = kv.split('='); const path = k!.split('.'); let o: Record<string, unknown> = P as never;
  for (const p of path.slice(0, -1)) o = o[p] as Record<string, unknown>;
  o[path.at(-1)!] = JSON.parse(v!);
}
const from = Number(arg('from', '1')), seeds = Number(arg('seeds', '3')), weeks = Number(arg('weeks', '120'));
const OFFICE = 'Contracts Office';
for (let seed = from; seed < from + seeds; seed++) {
  let s: GameState = newGame({ seed }), guard = 0;
  const at: Record<string, number> = {}, gold: number[] = [0, 0, 0, 0, 0];
  while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
    const c = autoPick(s, choices(s));
    if (!c) break;
    s = step(s, c.cmd).state;
    const b = s.base.buildings[OFFICE];
    if (s.base.research.includes(OFFICE)) at.research ??= s.week;
    if (b) { at.build ??= s.week; for (let t = 2; t <= 4; t++) if (b.nodes[`t${t}`]) at[`T${t}`] ??= s.week; }
  }
  for (const h of s.history) { const c = (h as { contracts?: { gold?: number } }).contracts; const band = Math.min(4, Math.floor((h.week - 1) / 30)); gold[band]! += c?.gold ?? 0; }
  const t = s.history.reduce((a, h) => { const c = (h as { contracts?: Record<string, number> }).contracts ?? {}; for (const k of ['supply', 'loan', 'relic', 'captive']) a[k] = (a[k] ?? 0) + (c[k] ?? 0); return a; }, {} as Record<string, number>);
  console.log(`seed ${seed}: office ${JSON.stringify(at)} · taken ${JSON.stringify(t)} · office gold by 30-week band ${gold.slice(0, 4).join(' / ')} · gold at end ${s.gold}`);
}
