// E-0421 step 1: real weeks from seeded games, advanced by the auto-player with the AI off (the engine's own text stands).
// Every AI request the engine asks is kept by id, its last version before it left the queue. Writes raw/requests-<seed>.json:
// { seed, reqs: { [id]: { firstWeek, lastWeek, req } } }.
//   npx tsx experiments/E-0421-merged-ai-calls/capture.ts <seed> <weeks>
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aiRequests, choices, newGame, step } from '../../v5/src/engine/index';
import type { AiRequest } from '../../v5/src/engine/types';
import { autoPick } from '../../v5/src/cli/policy';
import { abilitiesRequest } from '../../v5/src/engine/text';
import { attackOf } from '../../v5/src/engine/roster';
import { allUnits, clone } from '../../v5/src/engine/util';
import type { GameState, Merc } from '../../v5/src/engine/types';

/** the unit a recruit request names, wherever it sits (roster, met, pens, hidden in a ticket) */
const unitIn = (x: GameState, id: string): Merc | undefined => allUnits(x).find(u => u.id === id) ?? x.roster.pens?.find(u => u.id === id) ?? x.roster.met.find(u => u.id === id) ?? Object.values(x.roster.hidden ?? {}).find(u => (u as Merc).id === id) as Merc | undefined;

const seed = Number(process.argv[2] ?? 1), weeks = Number(process.argv[3] ?? 30);
const here = dirname(fileURLToPath(import.meta.url));
let s = newGame({ seed });
const seen: Record<string, { firstWeek: number; lastWeek: number; req: AiRequest }> = {};
const take = (): void => {
  for (const r of aiRequests(s)) {
    const o = seen[r.id];
    seen[r.id] = { firstWeek: o?.firstWeek ?? s.week, lastWeek: s.week, req: JSON.parse(JSON.stringify(r)) as AiRequest };
    // the ability call comes only after a recruit reply lands (applyRecruit), so with the AI off it is asked here on a copy, on the
    // engine's own picks: the request the game would make had the recruit reply kept the engine's battle pick
    if (r.kind === 'recruit' && !o) {
      const x = clone(s), m = unitIn(x, r.ref), b = m && attackOf(m);
      if (m && b) { x.ai.requests = []; abilitiesRequest(x, m, b); for (const a of x.ai.requests) seen[a.id] = { firstWeek: s.week, lastWeek: s.week, req: JSON.parse(JSON.stringify(a)) as AiRequest }; }
    }
  }
};
take();
let steps = 0;
while (s.week <= weeks && steps < 200000) {
  const c = autoPick(s, choices(s));
  if (!c) break;
  s = step(s, c.cmd).state;
  take();
  steps++;
}
mkdirSync(resolve(here, 'raw'), { recursive: true });
writeFileSync(resolve(here, `raw/requests-${seed}.json`), JSON.stringify({ seed, reqs: seen }));
console.log(`seed ${seed}: week ${s.week}, ${steps} steps, ${Object.keys(seen).length} requests`);
