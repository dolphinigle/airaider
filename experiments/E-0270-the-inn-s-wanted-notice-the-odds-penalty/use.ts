// E-0270: how the auto-player uses the Wanted notice in real games: the week it is bought, the weeks a skill is named (by skill),
// the Inn's recruit tickets dealt open and while looking, the mercs at the end and their mean peak skill star.
// Run from v5/: npx tsx ../experiments/E-0270-*/use.ts [--from 1] [--seeds 3] [--weeks 120] [--set k=v]
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import { applySets } from '../../v5/src/cli/bench';
import type { GameState } from '../../v5/src/engine/types';
import { innSeek, innSeekOpen, unitStar } from '../../v5/src/engine/roster';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const from = Number(arg('from', '1')), seeds = Number(arg('seeds', '3')), weeks = Number(arg('weeks', '120'));
for (let seed = from; seed < from + seeds; seed++) {
  let s: GameState = newGame({ seed }), guard = 0, bought: number | null = null;
  const named: Record<string, number> = {};
  let innOpen = 0, innSeeking = 0;
  while (s.week <= weeks && guard++ < 200000) {
    const c = autoPick(s, choices(s));
    if (!c) break;
    const w = s.week, r = step(s, c.cmd);
    s = r.state;
    for (const e of r.events) if (e.t === 'info' && e.text.startsWith('The Inn')) { if (e.text.startsWith('The Inn (looking')) innSeeking++; else innOpen++; }
    if (bought == null && innSeekOpen(s)) bought = s.week;
    if (s.week !== w) { const k = innSeek(s); if (k) named[k] = (named[k] ?? 0) + 1; }
  }
  const hired = s.roster.mercs.length;
  console.log(`seed ${seed}: Wanted notice bought week ${bought ?? '-'} · skill named (weeks): ${Object.entries(named).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'} · Inn recruits open ${innOpen} / looking ${innSeeking} · mercs at the end ${hired}, mean star ${(s.roster.mercs.reduce((a, m) => a + unitStar(m), 0) / Math.max(1, hired)).toFixed(2)}`);
}
