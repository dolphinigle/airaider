// Writes two games for test/gui/finds.mjs (D-0426 item 4): `npx tsx test/gui/finds-save.ts <dir>` writes
//   <dir>/finds-unknowns.json: week 12 on the base, a Smithy, the ladder's rung 1 paid (the next rung small: the top bar names it and
//     the next prize), a material Unknown and a recruit Unknown with a Guaranteed 4★ lean waiting (both rare): identifying the material opens its find card
//   <dir>/finds-reward.json: the Reward screen of a won quest that brought home a material Unknown and a plain recruit one
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { makeBuilding, rungAt } from '../../src/engine/base';
import { newTicket, promiseLean } from '../../src/engine/roster';
import type { GameState } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const make = (): GameState => {
  const s = newGame({ seed: 9 });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 12; s.gold = 300;
  s.base.buildings.Library = makeBuilding('Library', 4);
  s.base.buildings.Smithy = makeBuilding('Smithy', 5);
  s.base.prestige.rungs = 2; s.base.prestige.held = rungAt(1) + 2;
  s.events.active = [];
  return s;
};
const u = make();
// D-0466: a unit ticket's star is computed from its leans, so the rare recruit carries a Guaranteed 4★ skill lean (a rare ticket and a rare reveal, P.finds)
u.roster.tickets.push(newTicket(u, 'material', 2, 5, 'quest'), newTicket(u, 'recruit', 3, 5, 'quest', [promiseLean(u.rng, 4)]));
writeFileSync(join(dir, 'finds-unknowns.json'), JSON.stringify(u));
const r = make();
const q = r.quest.board[0]!;
r.phase = 'reward'; r.screen = { name: 'reward' };
r.quest.run = {
  quest: q, squad: [r.roster.mercs[0]!.id], at: q.nodes.length, hp: { [r.roster.mercs[0]!.id]: 10 }, fightsWon: 3, injuries: {}, deaths: [], skillUse: {}, log: ['The squad won.'], result: 'win', paid: 40,
  banked: { gold: 40, goods: {}, tickets: [newTicket(r, 'material', 1, 5, 'quest'), newTicket(r, 'recruit', 1, 5, 'quest')] },
};
writeFileSync(join(dir, 'finds-reward.json'), JSON.stringify(r));
console.log(join(dir, 'finds-unknowns.json'), join(dir, 'finds-reward.json'));
