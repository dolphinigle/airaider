// Writes a game for test/gui/paper.mjs (D-1187, the gamified paper): `npx tsx test/gui/paper-save.ts <path> [seed] [fromWeek] [toWeek]`
// auto-plays the seed and keeps the planning week in the range whose paper is busiest (headlines with a comment count double, then the
// news, the conditions in force, the coming items, Abroad, the moment and the company's notices). Planning, on the Base screen; AI off
// (the comments are the templates). Prints the paper as the text UI does.
import { writeFileSync } from 'node:fs';
import { choices, newGame, paperLines, paperView, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const [path, seedA, fromA, toA] = process.argv.slice(2);
const seed = Number(seedA ?? 1), from = Number(fromA ?? 10), to = Number(toA ?? 40);
let s = newGame({ seed }), guard = 0, best: { s: typeof s; score: number } | null = null, seen = 0;
while (guard++ < 80000 && s.week <= to) {
  if (s.week >= from && s.week !== seen && s.phase === 'plan' && s.screen.name === 'board') {
    seen = s.week;
    const v = paperView(s);
    const score = 2 * v.front.filter(f => f.comment).length + v.front.length + v.news.length + v.thisWeek.length + v.coming.length + v.abroad.length + (v.moment ? 2 : 0) + v.company.length;
    if (!best || score > best.score) best = { s: structuredClone(s), score };
  }
  s = step(s, autoPick(s, choices(s))!.cmd).state;
}
s = best!.s;
writeFileSync(path!, JSON.stringify(s));
console.log(`seed ${seed} week ${s.week} (score ${best!.score}) ${s.screen.name} ${s.phase}`);
console.log(paperLines(s).join('\n'));
