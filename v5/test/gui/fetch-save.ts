// Writes a game for test/gui/fetch.mjs (D-1103 point 1139): the Contracts Office (tier 3) with a dealt board, the Broker's Hall with its
// side quests (FT-109), the pens with captives (one fully trained fills the first side quest), enough stock to deliver a Supply, so the quest board shows fetch quests.
//   npx tsx test/gui/fetch-save.ts <path>
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { BROKER, OFFICE, dealBoard, dealBroker } from '../../src/engine/contracts';
import { PIT, newMerc, trainNeed } from '../../src/engine/roster';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 6; s.gold = 300;
const o = s.base.buildings[OFFICE] = makeBuilding(OFFICE);
for (const k of [2, 3]) o.nodes[`t${k}`] = 1;
o.tier = 3;
s.base.buildings.Prison = makeBuilding('Prison');
s.base.buildings[PIT] = makeBuilding(PIT);
s.base.buildings[BROKER] = makeBuilding(BROKER);
for (const m of s.roster.mercs) { m.level = 9; m.skills.Cooking = { star: 3, level: 3, xp: 0 }; }
s.broker = { requests: [], first: [], taken: { captive: 0, gold: 0 } };
for (const star of [2, 3]) s.roster.pens.push(newMerc(s, { captive: true, leans: [{ group: 'Skill' as const, name: 'Smithing', star, strength: 'guaranteed' as const }], dropLevel: 3 }));
s.stock = { wood: 60, planks: 30 };
dealBoard(s, []);
dealBroker(s, []);
// a second Supply (ready) and a harder side quest beside the dealt ones, so the strip shows every state
s.contracts.offers.push({ id: 'o9001', kind: 'supply', status: 'open', client: 'the miller of Ashford', text: 'the miller of Ashford wants 12 planks for 40 gold.', good: 'planks', qty: 12, price: 40, until: s.week + 1, pay: { gold: 20, drops: [] } });
s.broker.requests.push({ id: 'br9001', kind: 'captive', status: 'open', harder: true, skill: 'Smithing', star: 2, trait: { kind: 'gender', value: 'woman' }, bonus: 26, until: s.week + 4, client: 'a silk merchant', text: 'a silk merchant wants a fully trained captive with Smithing 2★, a woman.' });
// stock for every Supply but the first (one short, the rest ready to Deliver), and a fully trained captive that fills the first side quest
const sup = s.contracts.offers.filter(x => x.kind === 'supply');
sup.forEach((x, i) => { if (x.kind === 'supply') s.stock[x.good] = i === 0 ? Math.floor(x.qty / 2) : x.qty + 3; });
const r = s.broker.requests[0];
if (r) {
  const c = newMerc(s, { captive: true, leans: [{ group: 'Skill' as const, name: r.skill as 'Cooking', star: Math.max(2, r.star), strength: 'guaranteed' as const }], dropLevel: 3 });
  c.obedience = trainNeed(c);
  s.roster.pens.push(c);
}
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(s.contracts.offers.map(x => `${x.kind}: ${x.text}`).join('\n'));
console.log(s.broker.requests.map(x => `side quest: ${x.skill} ${x.star}★${x.trait ? `, ${x.trait.value}` : ''}`).join('\n'));
