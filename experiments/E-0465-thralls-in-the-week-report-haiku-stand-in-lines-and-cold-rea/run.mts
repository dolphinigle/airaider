// E-0465: the week report's call with a thrall speaker (D-1103 points 1140, 1141), on Haiku (the game AI's stand-in, never OpenAI).
// Run from v5/: npx tsx ../experiments/E-0465-*/run.mts
// A new game (seed 6) resolves its first week; its last merc is made a thrall who levelled up, one run per disposition.
import { newGame, weekNotes } from '../../v5/src/engine/index';
import { reportRequest } from '../../v5/src/engine/text';
import { resolveWeek } from '../../v5/src/engine/week';
import { promptFor } from '../../v5/src/ai/index';
import { callClaude } from '../../v5/src/ai/claude';
import type { ReportReq } from '../../v5/src/engine/types';

for (const disposition of ['Defiant', 'Docile', 'Cheerful survivor', 'Captured noble']) {
  const s = newGame({ seed: 6 }), t = s.roster.mercs.pop()!;
  t.thrall = true; t.disposition = disposition;
  s.roster.thralls.push(t);
  resolveWeek(s, [], []);
  const r = s.report!;
  r.xp = { ...(r.xp ?? {}), [t.id]: { ...(r.xp?.[t.id] ?? { got: 0, after: 0, need: null, did: 'work' }), leveled: true } } as NonNullable<typeof r.xp>;
  r.notes = weekNotes(s, r, [], []);
  reportRequest(s);
  const req = s.ai.requests.find(x => x.kind === 'report') as ReportReq, p = promptFor(req);
  const i = req.speakers.findIndex(x => x.unit === t.id);
  const out = await callClaude(p, 'haiku');
  console.log(`--- ${disposition}\n${p.user.split('\n').filter(l => /^n\d+:/.test(l)).join('\n')}\n=> ${JSON.stringify(out)}\nthrall n${i + 1}`);
}
