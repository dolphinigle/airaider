// Writes the games for test/gui/pull.mjs (X2, the E-0127 ticket puller): `npx tsx test/gui/pull-save.ts <dir>` writes
//   <dir>/pull-unknowns.json: week 30 on the base, a Smithy and a Market with its stall, six recruit Unknowns of rising quality
//     (from plain to a 4★ quality) and two material ones waiting: Unknowns, the Market's wares and a multi-pull reveal
//   <dir>/pull-one.json: the same base with one recruit Unknown (a Guaranteed 4★ lean): the careful single reveal
//   <dir>/pull-reward.json: the Reward screen of a won quest that brought home three Unknowns (the week's drops as one pull)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { newTicket, promiseLean, restockMarket } from '../../src/engine/roster';
import type { GameState } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const make = (): GameState => {
  const s = newGame({ seed: 11 });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 30; s.gold = 900;
  s.base.buildings.Library = makeBuilding('Library', 4);
  s.base.buildings.Smithy = makeBuilding('Smithy', 5);
  s.base.buildings.Market = makeBuilding('Market', 6);
  s.events.active = [];
  s.quest.market = restockMarket(s);
  return s;
};
const u = make();
for (const q of [1, 2, 2.5, 3, 3.5, 4]) u.roster.tickets.push(newTicket(u, 'recruit', q, 5, q > 3 ? 'market' : 'quest'));
u.roster.tickets.push(newTicket(u, 'material', 2, 5, 'quest'), newTicket(u, 'material', 3.5, 8, 'quest'));
writeFileSync(join(dir, 'pull-unknowns.json'), JSON.stringify(u));
const o = make();
o.roster.tickets.push(newTicket(o, 'recruit', 4, 5, 'market', [promiseLean(o.rng, 4)]));
writeFileSync(join(dir, 'pull-one.json'), JSON.stringify(o));
const r = make();
const q = r.quest.board[0]!;
r.phase = 'reward'; r.screen = { name: 'reward' };
const drops = [newTicket(r, 'recruit', 3, 5, 'quest'), newTicket(r, 'recruit', 2, 5, 'quest'), newTicket(r, 'material', 2.5, 5, 'quest')];
r.roster.tickets.push(...drops);
r.quest.run = {
  quest: q, squad: [r.roster.mercs[0]!.id], at: q.nodes.length, hp: { [r.roster.mercs[0]!.id]: 10 }, fightsWon: 3, injuries: {}, deaths: [], skillUse: {}, log: ['The squad won.'], result: 'win', paid: 40,
  banked: { gold: 40, goods: {}, tickets: drops },
};
writeFileSync(join(dir, 'pull-reward.json'), JSON.stringify(r));
console.log(join(dir, 'pull-unknowns.json'), join(dir, 'pull-one.json'), join(dir, 'pull-reward.json'));
