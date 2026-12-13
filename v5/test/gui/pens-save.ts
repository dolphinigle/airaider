// Writes a game with the Prison (the pens, D-1063) holding three captives, the Training Pit with a Trainer at work, Captive
// Quarters with a free cell (D-1244: a captive becomes a thrall or a merc in its own Pit lesson), the Broker's Hall with a request a captive fills now (D-1094), a met captive Stranger
// and gold, for test/gui/pens.mjs and CLI checks (D-0428): `npx tsx test/gui/pens-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { BROKER, dealBroker, requestMatches } from '../../src/engine/contracts';
import { PIT, YARD, newMerc, skillXpTo } from '../../src/engine/roster';
import type { CaptiveRequest, Merc } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 14; s.gold = 400;
const [trainer] = s.roster.mercs as [Merc];
s.base.buildings[YARD] = makeBuilding(YARD);
s.base.buildings.Prison ??= makeBuilding('Prison'); // D-1063: the pens are the Prison's
s.base.buildings[PIT] = makeBuilding(PIT);
trainer.skills.Intimidation = { star: 3, level: 4, xp: 0 };
for (const m of s.roster.mercs.slice(1)) m.skills.Intimidation = { star: 2, level: 2, xp: 0 }; // D-1103 point 1514: other Trainers to pick
trainer.level = 6; trainer.morale = 60; trainer.moraleLevel = 6;
s.base.buildings[PIT]!.jobs[0]!.workers = [trainer.id];
s.base.output[PIT] = 2;
if (!s.base.buildings['Prison']) s.base.buildings['Prison'] = makeBuilding('Prison');
s.base.buildings[BROKER] = makeBuilding(BROKER);
s.base.buildings['Captive Market'] = makeBuilding('Captive Market'); // D-1068: captives sell once the Captive Market stands
for (const [star, level] of [[1, 3], [2, 4], [3, 6]] as const) s.roster.pens.push(newMerc(s, { captive: true, leans: (star > 1 ? [{ group: 'Skill' as const, name: 'Smithing', star, strength: 'guaranteed' as const }] : []), dropLevel: level }));
// as if trained at the Pit already: a skill above BASE 1 (and the Obedience every request asks at its level, D-1244), so a request on it can be filled now
const [, two, three] = s.roster.pens as [Merc, Merc, Merc];
two.skills.Nature = { ...two.skills.Nature!, level: 2, xp: 0 };
three.skills.Mining = { ...three.skills.Mining!, level: 3, xp: 0 }; three.obedience = { ...three.obedience!, level: 3 };
two.obedience = { ...two.obedience!, level: 2 };
s.roster.met.push(newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Smithing', star: 2, strength: 'guaranteed' }], dropLevel: 4 }));
// the Hall's dealt board, plus one request the Mining captive fills now (hand-made, so the GUI's fill step is sure)
dealBroker(s, []);
const askXp = 2 * skillXpTo(3);
const r: CaptiveRequest = { id: 'br990', kind: 'captive', status: 'open', difficulty: 'easy', level: 3, asks: [{ skill: 'Mining', level: 3 }], trait: null, askXp, budget: Math.round(askXp * 1.75), weeks: 2, until: s.week + 4, pay: { gold: Math.round(askXp * 0.875), drops: [] }, client: 'a guild factor', text: 'a guild factor wants a captive with Mining 3.' };
s.broker!.requests.unshift(r);
if (!requestMatches(s, r).length) console.warn('the hand-made request is not fillable');
// the hold (D-1200): the buildings made here take a dug slot each, left to right on floor -1 (with its stair)
let col = 0;
for (const n of Object.keys(s.base.buildings)) if (!Object.values(s.base.hold.slots).includes(n)) s.base.hold.slots[`${col++},-1`] = n;
if (col) s.base.hold.stairs['-1'] = 0.5;
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(s.broker!.requests.map(x => x.text).join('\n'));
