// E-0543 round 13: mercs the real engine rolls (newMerc, every skill the engine's own), their real recruit prompt. Run from v5: npx tsx <this> > raw/real.json
import { newGame } from '/home/irvan/airaider/4/v5/src/engine/index';
import { newMerc } from '/home/irvan/airaider/4/v5/src/engine/roster/index';
import { recruitRequest } from '/home/irvan/airaider/4/v5/src/engine/text/ai';
import { recruitPrompt } from '/home/irvan/airaider/4/v5/src/ai/prompts/recruit';
import { promiseLean } from '/home/irvan/airaider/4/v5/src/engine/roster/tickets';
const s = newGame({ seed: 77 }), out: unknown[] = [];
const O: [string, number, object][] = [['inn',2,{}],['inn',3,{}],['inn',4.5,{}],['quest',3,{where:'the flooded mill'}],['quest',4,{where:'the old salt mine'}],['event',4,{where:'Out of the Smoke',story:'The mountain smoked for three days, and on the third a stranger walked out of it with a burnt cloak.'}],['prestige',3.5,{}],['faction',4,{faction:'elves'}],['inn',5,{}],['inn',1.5,{}],['captiveMarket',3,{}],['captiveMarket',4,{}],['quest',3,{where:'the bandit camp'}],['inn',2.5,{}]];
O.forEach(([from, star, x], i) => {
  const captive = from === 'captiveMarket' || i === 12;
  const m = newMerc(s, { captive, leans: star >= 1.5 ? [promiseLean(s.rng, star as never)] : [] });
  m.origin = { from, week: 3, ...x } as never; m.ticket = null;
  s.ai.requests = []; recruitRequest(s, m, true);
  const r = s.ai.requests.find(q => q.kind === 'recruit') as never, p = recruitPrompt(r);
  out.push({ name: m.name, race: (r as any).race, gender: (r as any).gender, found: (r as any).found, held: captive, skills: Object.entries(m.skills).map(([k, v]) => [k, v!.star]).filter(x => (x[1] as number) > 1), traits: m.traits.filter(t => ['personality', 'body', 'mark', 'mood'].includes(t.kind)).map(t => t.name), oldBackground: m.traits.find(t => t.kind === 'background')!.name, system: p.system, user: p.user });
});
console.log(JSON.stringify(out, null, 1));
