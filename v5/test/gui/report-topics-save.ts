// Writes a game on the week report with several topic sections (D-1180), for test/gui/report-topics.mjs:
// `npx tsx test/gui/report-topics-save.ts <path>`. The auto-player plays seed 6 and keeps the report with the most sections by week 12.
import { writeFileSync } from 'node:fs';
import { choices, newGame, reportSections, sectionLines, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';
import { clone } from '../../src/engine/util';
import type { GameState } from '../../src/engine/types';

let s: GameState = newGame({ seed: 6 }), best: GameState | null = null, n = 0;
for (let i = 0; i < 4000 && s.week <= 12; i++) {
  if (s.phase === 'report' && s.screen.name === 'report' && s.report) {
    const xs = reportSections(s.report), has = (t: string): number => (xs.some(x => x.topic === t && x.key) ? 2 : 0); // a level-up and a skill-up weigh more
    const k = xs.length + has('level') + has('skill') + xs.reduce((a, x) => a + x.talk.length, 0) / 100;
    if (k > n) { n = k; best = clone(s); }
  }
  s = step(s, autoPick(s, choices(s))!.cmd).state;
}
if (!best) throw new Error('no report reached');
console.error(`week ${best.report!.week}: score ${n}`);
console.error(sectionLines(best, best.report!).join('\n'));
writeFileSync(process.argv[2]!, JSON.stringify(best));
