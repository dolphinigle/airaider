// E-0528 part B: the game's own prompts from real game states (8 seeds): a week report with a list event, a quest run's before call,
// a chat reply, a unit art look write. Writes raw/prompts.json: per kind and seed the rendered prompt and what the checks need.
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../../v5/src/engine';
import { autoPick } from '../../../v5/src/cli/policy';
import { callGroups, promptFor } from '../../../v5/src/ai';
import { chatRequest } from '../../../v5/src/engine/text/ai';
import { artInput } from '../../../v5/src/unitart/input';
import { dealSuggestions } from '../../../v5/src/unitart/deal';
import { renderWrite } from '../../../v5/src/unitart/write';
import type { AiRequest, GameState, ReportReq } from '../../../v5/src/engine/types';

const SAY = ['How are you holding up this week?', 'What do you think of the new recruits?', 'Tell me about where you grew up.', 'Are you happy with your work here?',
  'What should we spend the gold on?', 'Do you trust the Kingdom envoy?', 'What scares you most out there?', 'What would you do if you left the company?'];
const out: Record<string, unknown[]> = { report: [], run: [], chat: [], look: [] };
for (let seed = 1; seed <= 8; seed++) {
  let s: GameState = newGame({ seed: seed * 11 }), run: AiRequest[] | null = null, rep: ReportReq | null = null;
  for (let i = 0; i < 60000 && !(run && rep); i++) {
    s = step(s, autoPick(s, choices(s))!.cmd).state;
    if (!run) { const g = callGroups(s.ai.requests).find(g => g[0]!.kind === 'run' && !(g[0] as any).after); if (g) run = structuredClone(g); }
    if (!rep && s.phase === 'report') { const r = s.ai.requests.find((x): x is ReportReq => x.kind === 'report' && !!(x as ReportReq).event); if (r) rep = structuredClone(r); }
  }
  if (rep) out.report!.push({ seed, reqs: [rep], prompt: promptFor(rep) });
  if (run) out.run!.push({ seed, reqs: run, prompt: promptFor(run) });
  const ms = s.roster.mercs.filter(m => !m.avatar);
  const m = ms[seed % ms.length]!;
  m.chat = { lines: [{ by: 'you', text: SAY[seed - 1]!, week: s.week }] };
  chatRequest(s, m);
  const c = s.ai.requests.find(r => r.kind === 'chat' && r.ref === m.id);
  if (c) out.chat!.push({ seed, reqs: [c], prompt: promptFor(c) });
  const lm = ms[(seed + 3) % ms.length]!, input = artInput(lm), deal = dealSuggestions(input, seed);
  out.look!.push({ seed, input, deal, prompt: { name: 'art_write', ...renderWrite(input, deal), schema: { type: 'object' } } });
  console.log('seed', seed, 'week', s.week, 'report', !!rep, 'run', !!run, 'chat', !!c, 'look', lm.name);
}
writeFileSync(new URL('./raw/prompts.json', import.meta.url), JSON.stringify(out));
for (const [k, v] of Object.entries(out)) { const p = (v[0] as any)?.prompt; console.log(k, v.length, 'chars', p ? p.system.length + p.user.length : 0); }
