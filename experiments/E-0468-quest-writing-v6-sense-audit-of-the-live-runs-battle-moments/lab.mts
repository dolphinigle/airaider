// E-0468 lab: whole new games on the Haiku stand-in (never gpt-6-luna): each seed's recruits, board and abilities written, then one
// quest card departed (its squad filled) and its run call written. Logs every call (prompt + answer) to raw/<label>/calls.jsonl.
// Runs on whichever code it is pointed at, so "before" runs from a worktree of the old commit and "after" from the working folder:
//   cd <v5> && npx tsx <this> <label> <seeds> [firstSeed]
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newGame, step, type GameState } from '../../v5/src/engine';
import { settle, aiLog } from '../../v5/src/ai';
import { claudeTransport } from '../../v5/src/ai/claude';
import { forCmd } from '../../v5/test/board';
import { hardGame } from '../../v5/test/unlock-helpers';

const [label = 'x', n = '6', from = '1'] = process.argv.slice(2);
const out = resolve(dirname(fileURLToPath(import.meta.url)), 'raw', label);
mkdirSync(out, { recursive: true });
const opts = { transport: claudeTransport('haiku'), provider: 'haiku' as const, onCall: (r: unknown) => appendFileSync(`${out}/calls.jsonl`, `${JSON.stringify(r)}\n`) };

async function one(seed: number, qi: number): Promise<void> {
  let s: GameState = qi >= 2 ? hardGame(seed) : newGame({ seed });
  s = (await settle(s, opts)).state;               // recruits, abilities, the board
  const q = s.quest.board[qi];
  if (!q) return;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  if (!s.quest.run) return;
  await settle(s, opts);                            // the run call (before and after lines)
}
const jobs: Promise<void>[] = [];
for (let seed = Number(from); seed < Number(from) + Number(n); seed++) jobs.push(one(seed, seed % 3));
await Promise.all(jobs);
console.log(`${label}: ${aiLog.length} calls, ${aiLog.filter(r => r.status !== 'ok').length} not ok`);
