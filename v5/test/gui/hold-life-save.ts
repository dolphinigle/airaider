// Writes the game test/gui/hold-life.mjs loads (the hold's life, WP6): `npx tsx test/gui/hold-life-save.ts <dir>` writes
// <dir>/hold-life.json and <dir>/hold-life.meta.json. Seed 7's opening: floor +1 framed over the Dormitory's and the Work Yard's lots,
// the Dormitory moved up to 0,1 and a Mess Hall built and moved up to 1,1 (both Morale rooms upstairs, so an idle merc lounges up the
// stair); one merc works the Work Yard (the walker: unassigned, it climbs the stair to its lounge), one reads in the Library (its
// Lore XP a hair under the next level: a level-up at End week; the Mess Hall serves unstaffed at its tier), the third farms (3,0). No quest this week.
// The meta names the walker, the reader and the walker's lounge.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { applyBaseCommand } from '../../src/engine/base';
import type { BaseCommand, GameEvent, GameState } from '../../src/engine/types';
import { lifeOf } from '../../src/web/hold/life';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.gold = 5000; s.base.prestige.held = 1e4; s.phase = 'plan';
for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'water', 'herbs', 'linen', 'leather', 'cloth', 'tools', 'vegetables', 'grain', 'meat', 'bread']) s.stock[g] = 1e4;
const run = (st: GameState, cmd: BaseCommand): void => {
  const ev: GameEvent[] = []; applyBaseCommand(st, cmd, ev);
  const bad = ev.filter(e => e.t === 'error').map(e => (e as { text: string }).text);
  if (bad.length) throw new Error(`${JSON.stringify(cmd)}: ${bad.join('; ')}`);
};
run(s, { t: 'openSlot', col: 0, floor: 1 }); run(s, { t: 'openSlot', col: 1, floor: 1 });
run(s, { t: 'move', from: '0,0', to: '0,1' });
run(s, { t: 'build', building: 'Library' }); run(s, { t: 'build', building: 'Mess Hall' }); // the Library first (Prestige opens the tree)
const mess = Object.entries(s.base.hold.slots).find(([, v]) => v === 'Mess Hall')![0];
run(s, { t: 'move', from: mess, to: '1,1' });
const [walker, farmer, reader] = s.roster.mercs;
const job = (b: string, unit: string): void => run(s, { t: 'assign', unit, building: b, job: 0 });
run(s, { t: 'build', building: 'Farm' }); // on the ground (3,0): its goods fly at End week once the Work Yard's worker has left
job('Work Yard', walker!.id); job('Library', reader!.id); job('Farm', farmer!.id);
s.screen = { name: 'base' };
s.events.active = [];

// the reader's Lore XP raised until this week's End week levels it (the step on a copy, as the hold's beats read it)
const levels = (st: GameState): string[] => { const end = choices(st).find(c => c.id === 'end')!; return step(st, end.cmd).events.flatMap(e => (e.t === 'levelUp' ? [e.unit] : [])); };
const ck = reader!.skills.Lore!;
for (let xp = 0; xp < 5000 && !levels(s).includes(reader!.id); xp += 5) ck.xp = xp;
if (!levels(s).includes(reader!.id)) throw new Error('no level-up for the reader');
// where the walker lounges once unassigned (this week's pick among the two Morale rooms upstairs)
const idle: GameState = JSON.parse(JSON.stringify(s));
run(idle, { t: 'unassign', unit: walker!.id });
const lounge = lifeOf(idle).find(b => b.id === walker!.id)!;
writeFileSync(join(dir, 'hold-life.json'), JSON.stringify(s));
writeFileSync(join(dir, 'hold-life.meta.json'), JSON.stringify({ walker: walker!.id, reader: reader!.id, lounge: lounge.room, cell: `${lounge.cell.col},${lounge.cell.floor}` }));
const rows = [1, 0].map(f => `${f}: ${[0, 1, 2, 3, 4].map(c => s.base.hold.slots[`${c},${f}`] ?? '·').map(x => x || 'open').join(' | ')}`);
console.log(join(dir, 'hold-life.json'), '\n' + rows.join('\n'), '\nstairs', JSON.stringify(s.base.hold.stairs), 'walker', walker!.id, '→', lounge.room, 'reader', reader!.id, 'xp', ck.xp);
console.log(lifeOf(s).map(b => `${b.id} ${b.room} ${b.pose}`).join(' · '));
