// Writes a game for test/gui/relic-menu.mjs (D-1236 to D-1238, the relic rework): the Reliquary built at tier 2, eight relics with one to
// three mods of every rarity band (a 1★ Common skill mod up to a 5★ Legendary+ HP mod), three of them held, a relic Unknown, and orb stacks
// (reroll 2★ / 3★ / 5★, exalt 4★); it opens on the Relic menu (`building`: on the Reliquary's card). `npx tsx test/gui/relic-menu-save.ts <path> [building]`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding, RELIQUARY } from '../../src/engine/base';
import { newRelic } from '../../src/engine/roster/relics';
import { giveItem } from '../../src/engine/inventory';
import type { RelicMod } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = process.argv[3] === 'building' ? { name: 'building', id: RELIQUARY, from: 'base' } : { name: 'relics' }; s.week = 20; s.gold = 400;
s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY);
const rq = s.base.buildings[RELIQUARY]!; rq.tier = 2; rq.nodes.t2 = 1;
const m = s.roster.mercs, skill = (i: number): string => Object.keys(m[i % m.length]!.skills)[0] ?? 'Melee';
const rows: [number, number, RelicMod[]][] = [
  [1, 90, [{ mod: `skill:${skill(0)}`, star: 1 }]],
  [2, 260, [{ mod: `skill:${skill(1)}`, star: 2 }, { mod: 'building:Smithy', star: 1.5 }]],
  [2.5, 420, [{ mod: 'morale', star: 2.5 }]],
  [3, 700, [{ mod: 'attr:STR', star: 3 }, { mod: `skill:${skill(2)}`, star: 2.5 }, { mod: 'building:Kitchen', star: 1 }]],
  [3.5, 900, [{ mod: `skill:${skill(3)}`, star: 3.5 }, { mod: 'attr:INT', star: 2 }]],
  [4, 1500, [{ mod: 'damage', star: 4 }, { mod: 'thrifty', star: 2 }]],
  [4.5, 2200, [{ mod: 'hp', star: 4.5 }, { mod: `skill:${skill(4)}`, star: 4 }, { mod: 'morale', star: 3 }]],
  [5, 4000, [{ mod: 'hp', star: 5 }]],
];
for (const [star, value, mods] of rows) { const r = newRelic(s, star, value, ''); r.mods = mods; }
const rs = s.roster.relics;
rs[1]!.holder = m[0]!.id; rs[1]!.given = 18;
rs[3]!.holder = m[1]!.id; rs[3]!.given = 20; // given this week: ⏳ next week
rs[6]!.holder = m[2]!.id; rs[6]!.given = 15;
s.roster.tickets.push({ id: `t${s.nextId++}`, kind: 'relic', star: 3, leans: [], text: 'A sealed case from the barrow', level: 12, week: 19, from: 'quest', value: 640 });
for (const [kind, star, n] of [['reroll', 2, 3], ['reroll', 3, 4], ['reroll', 5, 2], ['exalt', 4, 1]] as const) for (let i = 0; i < n; i++) giveItem(s, { kind, star });
writeFileSync(process.argv[2]!, JSON.stringify(s));
