// E-0468: write full rendered prompts (system, user, schema) for the zero-context cold read. npx tsx <this> <outdir> <seed:qi>...
import { writeFileSync } from 'node:fs';
import { aiRequests, newGame, step, type GameState } from '../../../v5/src/engine';
import { callGroups, promptFor } from '../../../v5/src/ai';
import { forCmd } from '../../../v5/test/board';
import { hardGame } from '../../../v5/test/unlock-helpers';
const [out, ...picks] = process.argv.slice(2);
for (const pk of picks) {
  const [seed, qi] = pk.split(':').map(Number) as [number, number];
  let s: GameState = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const b = callGroups(aiRequests(s)).find(g => g[0]!.kind === 'quest');
  const q = s.quest.board[qi]!;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  const r = callGroups(aiRequests(s)).find(g => g[0]!.kind === 'run');
  const fmt = (p: ReturnType<typeof promptFor>): string => `SYSTEM:\n${p.system}\n\nUSER:\n${p.user}\n\nJSON SCHEMA:\n${JSON.stringify(p.schema)}\n`;
  if (b) writeFileSync(`${out}/board-${seed}.txt`, fmt(promptFor(b)));
  if (r) writeFileSync(`${out}/run-${seed}-${qi}.txt`, fmt(promptFor(r)));
}
