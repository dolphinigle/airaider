// E-0470 lab (D-1103 point 1187): the run call names the foes. Haiku as the game-AI stand-in; departures on seeds 1-8, an easy and a hard
// card each. Prints each foe's look and the name the answer gave it (and the boss's), and the intro lines. Run from v5: npx tsx ../experiments/E-0470-*/lab.mts
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aiCommands, callGroups, promptFor } from '../../v5/src/ai';
import { nodeTransport } from '../../v5/src/ai/node';
import { aiRequests, newGame, step, type GameState, type RunReq } from '../../v5/src/engine';
import { forCmd } from '../../v5/test/board';
import { hardGame } from '../../v5/test/unlock-helpers';

const HERE = dirname(fileURLToPath(import.meta.url)), out: string[] = [], t = nodeTransport('haiku');
if (!('transport' in t)) throw new Error(t.missing);
function depart(seed: number, qi: number): GameState {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const q = s.quest.board[qi]!;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  return s;
}
const jobs = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(seed => [0, 2].map(qi => ({ seed, qi })));
await Promise.all([0, 1, 2].map(async w => {
  for (let i = w; i < jobs.length; i += 3) {
    const { seed, qi } = jobs[i]!, s = depart(seed, qi), g = callGroups(aiRequests(s)).find(x => x[0]!.kind === 'run');
    const r = g?.[0] as RunReq | undefined;
    if (!g || !r?.naming) { out.push(`seed ${seed} card ${qi}: no naming`); continue; }
    const cmds = await aiCommands(g, { provider: 'haiku', transport: t.transport }), c = cmds[0]!;
    let y = s;
    for (const cmd of cmds) y = step(y, cmd).state;
    const q0 = s.quest.run!.quest, q1 = y.quest.run!.quest;
    out.push([`## seed ${seed} card ${qi}: ${q0.title} (${q0.foeType}, ${q0.difficulty}) ${c.out ? 'ok' : 'FALLBACK'}`,
      ...r.naming.looks.map((l, k) => `- ${l} -> ${q1.foeNames[k]}${q1.foeNames[k] === q0.foeNames[k] ? ' (kept)' : ''}`),
      ...(r.naming.bossWord ? [`- boss on "${r.naming.bossWord}" -> ${q1.bossName}${q1.bossName === q0.bossName ? ' (kept)' : ''}`] : []),
      ...(y.quest.run!.intro ?? []).map(b => `  intro: ${b.text}`)].join('\n'));
    if (i === 0) writeFileSync(join(HERE, 'samples-run-prompt.txt'), `${promptFor(g).system}\n\n${promptFor(g).user}\n`);
  }
}));
writeFileSync(join(HERE, 'lab.md'), out.sort().join('\n\n') + '\n');
console.log(out.sort().join('\n\n'));
