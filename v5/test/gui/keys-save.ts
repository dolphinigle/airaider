// Writes the games for test/gui/keys.mjs (D-0603 key events, D-0605 the met timer, D-0609 the splash zoom):
// `npx tsx test/gui/keys-save.ts <dir>` writes
//   <dir>/keys-inn.json: week 6's board, the Inn built last week: The Inn Opens in force (the popup, then the banner)
//   <dir>/keys-market.json: week 10's base, the Market built last week: Market Day's popup with its Go to the Market
//   <dir>/keys-met.json: the Unknowns screen with two met Strangers, one met this week (⏳ 2 wk), one on its last week
//   <dir>/keys-merc.json: the base with a merc card open (its splash zooms)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { newTicket } from '../../src/engine/roster';
import { resolveWeek, startNextWeek } from '../../src/engine/week';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });

const inn = newGame({ seed: 7 });
inn.week = 5;
inn.base.buildings.Library = makeBuilding('Library', 4);
inn.base.buildings.Inn = makeBuilding('Inn', 5);
resolveWeek(inn, [], []); inn.phase = 'report'; startNextWeek(inn, []);
console.log('inn week', inn.week, 'events', inn.events.active.map(a => a.id));
writeFileSync(join(dir, 'keys-inn.json'), JSON.stringify(inn));
const mk = newGame({ seed: 8 });
mk.week = 9;
mk.base.buildings.Market = makeBuilding('Market', 5);
resolveWeek(mk, [], []); mk.phase = 'report'; startNextWeek(mk, []); mk.screen = { name: 'base' }; // on the base, whose Market door is listed
writeFileSync(join(dir, 'keys-market.json'), JSON.stringify(mk));

let met = newGame({ seed: 7 });
met.week = 4; met.phase = 'plan'; met.screen = { name: 'unknowns' };
met.roster.tickets = [newTicket(met, 'recruit', 2, 1, 'inn'), newTicket(met, 'recruit', 1, 1, 'quest')];
met = step(met, { t: 'reveal', ticket: 'all' }).state;
met.roster.met[1]!.metWeek = met.week - 2; // its last week
console.log('met', met.roster.met.map(m => `${m.name} ${m.metWeek}`));
writeFileSync(join(dir, 'keys-met.json'), JSON.stringify(met));

const m = newGame({ seed: 7 });
m.phase = 'plan'; m.screen = { name: 'merc', id: m.roster.mercs[1]!.id, from: 'base' };
writeFileSync(join(dir, 'keys-merc.json'), JSON.stringify(m));
