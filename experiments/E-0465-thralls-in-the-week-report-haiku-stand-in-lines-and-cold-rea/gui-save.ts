// E-0465: a save for gui.mjs: seed 7 auto-played to its first week report (week 3 or later); its last merc made a thrall before that
// End week (Docile), and a report line given to it as the AI would (D-1103 points 1140, 1141). Run from v5/: npx tsx ../<E-0465>/gui-save.ts <path>
import { writeFileSync } from 'node:fs';
import { choices, newGame, reportTalk, step } from '../../v5/src/engine';
import { autoPick } from '../../v5/src/cli/policy';

let s = newGame({ seed: 7 }), guard = 0, tid = '';
while (guard++ < 80000) {
  if (!tid && s.week >= 3 && s.phase === 'plan' && s.roster.mercs.length >= 3) {
    const t = s.roster.mercs.pop()!; t.thrall = true; t.disposition = 'Docile'; s.roster.thralls.push(t); tid = t.id;
  }
  if (tid && s.phase === 'report' && s.report) break;
  s = step(s, autoPick(s, choices(s))!.cmd).state;
}
const r = s.report!;
if (!(r.notes ?? []).some(n => n.unit === tid)) r.notes = [...(r.notes ?? []), { unit: tid, kind: 'work', why: 'worked at the Farm', rank: 10, line: 'Honest work.', topic: 'base' }];
r.bubbles = reportTalk(r).map(t => ({ unit: t.unit, line: t.unit === tid ? 'Yes, I worked the fields. As told.' : 'Fine by me.', about: t.why, face: 'neutral' }));
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`week ${s.week} ${s.phase}; thrall ${tid}; talk: ${reportTalk(r).map(t => `${t.unit}: ${t.line}`).join(' | ')}`);
