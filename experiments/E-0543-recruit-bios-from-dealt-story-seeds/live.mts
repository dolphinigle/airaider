// E-0543: the built recruit call as the game makes it, on engine-rolled units; prompts to raw/live.json (run.py answers them on Haiku). From v5: npx tsx <this> <out> <seed>
import { writeFileSync } from 'node:fs';
import { newGame } from '/home/irvan/airaider/4/v5/src/engine/index';
import { newMerc, promiseLean } from '/home/irvan/airaider/4/v5/src/engine/roster';
import { recruitRequest } from '/home/irvan/airaider/4/v5/src/engine/text/ai';
import { recruitPrompt } from '/home/irvan/airaider/4/v5/src/ai/prompts/recruit';
const s = newGame({ seed: Number(process.argv[3] ?? 91) }), out: unknown[] = [];
const O: [string, number, object][] = [['inn', 2, {}], ['inn', 3, {}], ['inn', 4.5, {}], ['quest', 3, { where: 'the flooded mill' }], ['event', 4, { where: 'Out of the Smoke', story: 'The mountain smoked for three days, and on the third a stranger walked out of it with a burnt cloak.' }], ['faction', 4, { faction: 'woods' }], ['inn', 5, {}], ['captiveMarket', 3, {}], ['captiveMarket', 4, {}], ['quest', 3, { where: 'the bandit camp' }]];
const add = (m: ReturnType<typeof newMerc>): void => { s.ai.requests = []; recruitRequest(s, m); const r = s.ai.requests[0] as never, p = recruitPrompt(r) as { system: string; user: string; schema: unknown };
  out.push({ req: r, name: m.name, skills: Object.entries(m.skills).map(([k, v]) => [k, v!.star]).filter(x => (x[1] as number) > 1), traits: m.traits.map(t => t.name), ...p }); };
s.roster.mercs.forEach(add);
O.forEach(([from, star, x], i) => { const captive = from === 'captiveMarket' || i === 9, m = newMerc(s, { captive, leans: [promiseLean(s.rng, star as never)] }); m.origin = { from, week: 3, ...x } as never; add(m); });
writeFileSync(process.argv[2]!, JSON.stringify(out, null, 1));
