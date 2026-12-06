// Writes a game for the Embassy page (the designer: "embassy ui in general should be completely reworked so the benefits, tiers, decay,
// everything is noted"; Mock C, Embassy Floor): `npx tsx test/gui/embassy-save.ts <path>`: the auto-player's seed-7 game at week 22,
// the Embassy built on the hold with 4 tiles (Elven Woods ×2, Dragon Throne, Northern Jarldom) and envoys on them, favour at several
// steps (one in debt past −10, one under 10, one held at 10), a lane part filled and a saved reward; its building page open.
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { EMBASSY, favourKey } from '../../src/engine/factions';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 7 }), guard = 0;
while (!(s.week >= 22 && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 60000) s = step(s, autoPick(s, choices(s))!.cmd).state;
const b = (s.base.buildings[EMBASSY] ??= makeBuilding(EMBASSY));
const free = Object.entries(s.base.hold.slots).find(([, v]) => v === '')?.[0] ?? '4,1';
s.base.hold.slots[free] = EMBASSY;
b.tiles = [favourKey('woods'), favourKey('woods'), favourKey('throne'), favourKey('jarldom')];
b.tier = 2; b.nodes = { t2: 1, slot0: 3 }; b.jobs[0]!.slots = 4; // the Consulate, its four envoy places (half the nine factions)
const busy = new Set(Object.values(s.base.buildings).flatMap(x => x.jobs.flatMap(j => j.workers)));
const envoys = s.roster.mercs.filter(m => !busy.has(m.id)).concat(s.roster.mercs.filter(m => busy.has(m.id))).slice(0, 4);
for (const m of envoys) for (const x of Object.values(s.base.buildings)) for (const j of x.jobs) j.workers = j.workers.filter(w => w !== m.id);
b.jobs[0]!.workers = envoys.map(m => m.id);
s.factions ??= { lanes: {}, blueprints: [], searches: [] };
for (const [id, n] of Object.entries({ jarldom: 44.5, kingdom: 12, empire: 10, isles: 0, tribes: -12, bazaar: 23.4, woods: 171, throne: 78, horde: 31 })) s.stock[favourKey(id)] = n;
s.factions.lanes.woods = { value: { cur: { step: 160, need: 150, fill: 96, kind: 'pull' }, saved: [] }, free: { cur: { step: 80, need: 10.5, fill: 7, kind: 'unit', star: 3 }, saved: [] } };
s.factions.lanes.throne = { value: { cur: { step: 40, need: 72, fill: 20, kind: 'pull' }, saved: [] }, free: { cur: { step: 20, need: 10.5, fill: 3, kind: 'unit', star: 2.5 }, saved: [{ step: 80, need: 10.5, fill: 5, kind: 'unit', star: 3 }] } };
s.factions.lanes.jarldom = { value: { cur: { step: 40, need: 72, fill: 41, kind: 'pull' }, saved: [] }, free: { cur: { step: 20, need: 10.5, fill: 6, kind: 'unit', star: 2.5 }, saved: [] } };
s.factions.blueprints.push('race:elf');
s.factions.searches.push('elf');
s.screen = { name: 'building', id: EMBASSY, from: 'base' } as typeof s.screen;
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`week ${s.week}; Embassy at ${free}; envoys ${b.jobs[0]!.workers.length}/${b.jobs[0]!.slots}; tiles ${b.tiles.length}`);
