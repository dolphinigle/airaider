// E-0468: the after-fight fact lines with the dealt moment (point 1155), over many seeds: how often a fight has one, of which kind, samples.
// Run from v5: npx tsx ../experiments/E-0468-*/probe-facts.mts [seeds]
import { newGame, step, type GameEvent, type GameState } from '../../v5/src/engine';
import { advanceRun } from '../../v5/src/engine/quest';
import { factWords } from '../../v5/src/engine/quest/foresee';
import { stockAfter } from '../../v5/src/engine/quest/dialogue';
import { forCmd } from '../../v5/test/board';
import { hardGame } from '../../v5/test/unlock-helpers';

function depart(seed: number, qi: number, size: 1 | 2 | 3, up: number): GameState | null {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const q = s.quest.board[qi]; if (!q) return null;
  q.size = size; q.level += up;
  for (const n of q.nodes) if (n.kind === 'fight') delete n.line;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  return s.quest.run ? s : null;
}
const N = Number(process.argv[2] ?? 20), kinds: Record<string, number> = {}; let fights = 0, withM = 0; const lines: string[] = [];
for (let seed = 1; seed <= N; seed++) for (const [qi, size, up] of [[0, 2, 0], [1, 3, 2], [2, 3, 4], [0, 3, 6]] as const) {
  const s = depart(seed, qi, size, up); if (!s) continue;
  const ev: GameEvent[] = []; while (s.quest.run && !s.quest.run.result) advanceRun(s, ev);
  const run = s.quest.run!;
  for (const f of run.facts ?? []) if (f.kind === 'fight') {
    fights++; if (f.moment) { withM++; kinds[f.moment.kind] = (kinds[f.moment.kind] ?? 0) + 1; }
    if (f.moment && lines.length < 30) lines.push(`${factWords(s, f, run.quest.bossName)}\n    stock: ${stockAfter(s, run, f).map(l => `${l.speaker}: ${l.text}`).join(' / ')}`);
  }
}
console.log({ fights, withMoment: `${withM} (${Math.round(100 * withM / fights)}%)`, kinds });
console.log(lines.join('\n'));
