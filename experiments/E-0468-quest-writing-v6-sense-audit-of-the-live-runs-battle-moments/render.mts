// E-0468: print the board prompt and one run prompt of a seed as the model sees them (no AI call). npx tsx <this> <seed> [quest index]
import { aiRequests, newGame, step, type GameState } from '../../v5/src/engine';
import { callGroups, promptFor } from '../../v5/src/ai';
import { forCmd } from '../../v5/test/board';
import { hardGame } from '../../v5/test/unlock-helpers';
const seed = Number(process.argv[2] ?? 5), qi = Number(process.argv[3] ?? 1);
let s: GameState = qi >= 2 ? hardGame(seed) : newGame({ seed });
const board = callGroups(aiRequests(s)).find(g => g[0]!.kind === 'quest');
if (board) { const p = promptFor(board); console.log('=== BOARD user\n' + p.user); }
const q = s.quest.board[qi]!;
for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
const run = callGroups(aiRequests(s)).find(g => g[0]!.kind === 'run');
if (run) { const p = promptFor(run); console.log('=== RUN system\n' + p.system + '\n=== RUN user\n' + p.user); }
