// Writes a game for test/gui/moment.mjs (D-1147, the moment's scene): `npx tsx test/gui/moment-save.ts <path>` auto-plays seed 7 to
// the first planning week (week 6 or later) whose paper has a moment of the week between two mercs still in the company, preferring
// one that also prints a solo moment and a headline with a merc's comment (D-1155; else the best by week 40); then a bandits' threat
// card due in 4 weeks is put on the board (the paper's 12-week strip, D-1147 point 618, shows its deadline beside the seasons' turns
// and the rumours). Planning, on the Base screen. AI off: the line is the template.
import { writeFileSync } from 'node:fs';
import { aheadLine, choices, newGame, paperView, step } from '../../src/engine';
import { makeThreatQuest } from '../../src/engine/quest/board';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 7 }), guard = 0, best: { s: typeof s; score: number } | null = null;
const here = (id: string): boolean => s.roster.mercs.some(m => m.id === id);
while (guard++ < 80000) {
  if (s.week >= 6 && s.phase === 'plan' && s.screen.name === 'base') {
    const v = paperView(s);
    if (v.moment && v.moment.ids.length === 2 && v.moment.ids.every(here)) {
      // D-1155: a headline with a merc's comment (its sprite and bubble) counts beside the solo moment
      const score = Number(v.news.some(n => n.id.startsWith('solo.') && (n.people ?? []).every(here))) + Number(v.front.some(f => f.comment && here(f.comment.unit)));
      if (score === 2) break;
      if (!best || score > best.score) best = { s: structuredClone(s), score };
    }
    if (s.week >= 40 && best) { s = best.s; break; }
  }
  s = step(s, autoPick(s, choices(s))!.cmd).state;
}
s.quest.board.push(makeThreatQuest(s, { kind: 'raid', due: s.week + 4 }));
const v = paperView(s);
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`week ${s.week} ${s.screen.name} ${s.phase}; moment: ${v.moment?.names.join(' and ')} (${v.moment?.good ? 'good' : 'bad'}): ${v.moment?.line}`);
console.log(aheadLine(s));
console.log(`headline comments: ${v.front.filter(f => f.comment).map(f => `${f.comment!.name}: ${f.comment!.line}`).join(' | ') || 'none'}`);
console.log(`solo: ${v.news.filter(n => n.id.startsWith('solo.')).map(n => `${n.title}: ${n.line}`).join(' | ') || 'none'}`);
