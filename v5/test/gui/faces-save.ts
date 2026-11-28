// Writes a game for test/gui/faces.mjs (D-1159, D-1103 point 646): `npx tsx test/gui/faces-save.ts <path>` auto-plays seed 7 to the first
// week report (week 3 or later) with two or more talk lines from mercs still in the company, then lands a report reply as the AI would
// (its two first speakers' lines with the faces shocked and serious; a third speaker, if any, a line with no face: the rule's). AI off.
import { writeFileSync } from 'node:fs';
import { choices, newGame, reportTalk, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 7 }), guard = 0;
while (guard++ < 80000) {
  if (s.week >= 3 && s.phase === 'report' && s.report && reportTalk(s.report).filter(t => s.roster.mercs.some(m => m.id === t.unit)).length >= 2) break;
  s = step(s, autoPick(s, choices(s))!.cmd).state;
}
const talk = reportTalk(s.report!), FACES = ['shocked', 'serious'];
s.report!.bubbles = talk.map((t, i) => ({ unit: t.unit, line: ['Did that really happen?', 'We need to talk about this.', 'Fine by me.'][i] ?? 'Fine.', about: t.about, ...(FACES[i] ? { face: FACES[i] } : {}) }));
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`week ${s.week} ${s.phase}; talk: ${reportTalk(s.report!).map(t => `${t.unit} (${t.about}) ${t.face ?? '-'}: ${t.line}`).join(' | ')}`);
