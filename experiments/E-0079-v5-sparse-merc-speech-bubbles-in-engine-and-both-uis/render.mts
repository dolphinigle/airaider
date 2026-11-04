import { mkdirSync, writeFileSync } from 'node:fs';
import { aiRequests, newGame } from '../../v5/src/engine';
import { startRun } from '../../v5/src/engine/quest';
import { promptFor } from '../../v5/src/ai';
import { sampleRequests } from '../../v5/src/cli/ai';
import type { AiRequest, RunReq } from '../../v5/src/engine/types';
const root = new URL('./prompts/', import.meta.url);
mkdirSync(root, { recursive: true });
const save = (name: string, r: AiRequest) => writeFileSync(new URL(`${name}.json`, root), JSON.stringify(promptFor(r), null, 2) + '\n');
const s = newGame({ seed: 179772 });
aiRequests(s).filter(r => r.kind === 'recruit').forEach((r, i) => save(`recruit-starter-${i}`, r));
for (const r of sampleRequests(179772).filter(r => r.kind === 'recruit')) save('recruit-reveal', r);
for (const count of [1, 3]) {
  const x = newGame({ seed: 179772 });
  x.quest.plan = { quest: x.quest.board[2]!.id, squad: x.roster.mercs.slice(0, count).map(m => m.id) };
  startRun(x, []);
  const req = aiRequests(x).find(r => r.kind === 'run') as RunReq;
  save(`run-${count === 1 ? 'solo' : 'party'}`, req);
  if (count === 3) { const terminal = structuredClone(req); for (const i of terminal.speaking ?? []) { const n = terminal.nodes[i]; if (n?.kind === 'check') n.endsQuest = true; } save('run-terminal', terminal); }
  if (count === 1) { const old = structuredClone(req); delete old.party; delete old.speaking; save('run-legacy', old); }
}
console.log('Rendered four recruit shapes, solo/party run and legacy queued run prompts.');
