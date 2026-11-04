import { mkdirSync, writeFileSync } from 'node:fs';
import { newGame } from '../../v5/src/engine';
import { startRun } from '../../v5/src/engine/quest';
const root = new URL('./raw/', import.meta.url); mkdirSync(root, { recursive: true });
for (const count of [1, 3]) {
  const s = newGame({ seed: 179772 });
  s.quest.plan = { quest: s.quest.board[0]!.id, squad: s.roster.mercs.slice(0, count).map(m => m.id) };
  startRun(s, []); s.phase = 'run'; s.screen = { name: 'run' };
  const run = s.quest.run!, idx = run.quest.nodes.length - 1;
  run.at = idx; // presentation fixture starts at the final encounter, not a legal first-week party-size claim
  run.dialogue = { [idx]: { before: [{ speaker: run.squad.at(-1)!, text: "That's our last obstacle." }], win: [{ speaker: run.squad[0]!, text: 'Ouch!' }, ...(count > 1 ? [{ speaker: run.squad[1]!, text: "You'll live." }] : [])] } };
  writeFileSync(new URL(`run-${count}.json`, root), JSON.stringify(s));
}
console.log('Wrote AI-off presentation fixtures to ignored raw/.');
