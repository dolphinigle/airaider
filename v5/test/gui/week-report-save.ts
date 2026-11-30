// Writes a game on a busy week report (D-1184, the gamified End-of-week screen), for test/gui/week-report.mjs:
// `npx tsx test/gui/week-report-save.ts <path> [seed] [firstWeek] [lastWeek]`. The auto-player plays the seed and keeps the report with the most
// going on by the last week: topic sections, a Prestige rung, level-ups, skill-ups, a hurt merc, thralls and the buildings at work.
import { writeFileSync } from 'node:fs';
import { choices, newGame, reportSections, sectionLines, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';
import { clone } from '../../src/engine/util';
import type { GameState } from '../../src/engine/types';

const seed = Number(process.argv[3] ?? 6), first = Number(process.argv[4] ?? 10), last = Number(process.argv[5] ?? 20);
let s: GameState = newGame({ seed }), best: GameState | null = null, n = 0;
for (let i = 0; i < 20000 && s.week <= last; i++) {
  if (s.phase === 'report' && s.screen.name === 'report' && s.report && s.report.week >= first) {
    const r = s.report, xs = reportSections(r);
    const lv = Object.values(r.xp ?? {}).filter(x => x.leveled).length, hurt = s.roster.mercs.some(m => m.injuries.some(j => j.week === r.week));
    const k = xs.length + 3 * (r.rungs?.length ? 1 : 0) + Math.min(lv, 3) + Math.min(r.skillUps?.length ?? 0, 3) + (hurt ? 2 : 0)
      + (s.roster.thralls.length ? 2 : 0) + new Set(r.work.map(w => w.building)).size / 4 + xs.reduce((a, x) => a + x.talk.length, 0) / 100;
    if (k > n) { n = k; best = clone(s); }
  }
  s = step(s, autoPick(s, choices(s))!.cmd).state;
}
if (!best) throw new Error('no report reached');
console.error(`seed ${seed} week ${best.report!.week}: score ${n.toFixed(2)}, thralls ${best.roster.thralls.length}, rungs ${best.report!.rungs?.length ?? 0}`);
console.error(sectionLines(best, best.report!).join('\n'));
writeFileSync(process.argv[2]!, JSON.stringify(best));
