// E-0498: the thrall call (D-1103 point 1388) as the game asks it, on the Haiku stand-in (the claude CLI, never OpenAI), for three
// dispositions of one captive made a thrall; prints the checked reply beside the dealt examples. Run from v5:
//   npx tsx ../experiments/E-0498-*/lab.mts > ../experiments/E-0498-*/replies.json
import { newGame } from '../../v5/src/engine';
import { newMerc } from '../../v5/src/engine/roster';
import { thrallRequest } from '../../v5/src/engine/text';
import { checkReply } from '../../v5/src/engine/text/ai';
import { aiCommands, promptFor } from '../../v5/src/ai/index';
import { nodeTransport } from '../../v5/src/ai/node';
import type { ThrallReq } from '../../v5/src/engine/types';

const DISPOSITIONS = ['Defiant', 'Brainwashed', 'Broken will', 'Content in slavery', 'Menacing', 'Shy'];
const t = nodeTransport('haiku');
if ('missing' in t) throw new Error(t.missing);
const out: unknown[] = [];
await Promise.all(DISPOSITIONS.map(async (d, i) => {
  const s = newGame({ seed: 7 + i }), m = newMerc(s, { captive: true, dropLevel: 3 });
  Object.assign(m, { thrall: true, disposition: d });
  delete m.captive;
  s.ai.requests = [];
  thrallRequest(s, m);
  const req = s.ai.requests[0] as ThrallReq, [cmd] = await aiCommands([req], { transport: t.transport, provider: 'haiku' });
  const c = cmd!.out ? checkReply(req, cmd!.out) : null;
  out[i] = { disposition: d, chars: promptFor(req).system.length + promptFor(req).user.length, like: req.like, reply: cmd!.out, kept: c?.ok ?? null, bad: c?.bad ?? ['(no reply)'] };
}));
console.log(JSON.stringify(out, null, 1));
