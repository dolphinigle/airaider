// Writes the games for test/gui/popups.mjs (D-0593 reward popups, D-0601 merc switcher): `npx tsx test/gui/popups-save.ts <dir>` writes
//   <dir>/popups-report.json: week 1's Base report with two rungs paid (a small gold one, then the 3★ relic prize) and two mercs
//     levelled at the week's end: three popups in a row
//   <dir>/popups-ticket.json: the same report with only rung 0 paid (the 3★ recruit Unknown prize) and one level-up
//   <dir>/popups-merc.json: the base with a merc card open (the switcher)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, rungAt, skillXpNeed, step } from '../../src/engine';
import { claimRungs, makeBuilding } from '../../src/engine/base';
import type { GameEvent, GameState } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
/** End week on a base whose first `ups` mercs work the Work Yard with their Athletics bar a hair short (they level, D-1094 point 33), then pay rungs `from`..`to` (claimRungs, as the week does). */
function report(ups: number, from: number, to: number): GameState {
  let s = newGame({ seed: 7 });
  s.phase = 'plan'; s.screen = { name: 'base' };
  s.base.buildings.Library = makeBuilding('Library', 4);
  s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50;
  for (const m of s.roster.mercs.slice(0, ups)) { for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== m.id); s.base.buildings['Work Yard']!.jobs[0]!.workers.push(m.id); m.skills.Athletics!.xp = skillXpNeed(m.skills.Athletics!.level) - 0.01; }
  s.events.active = [];
  s = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;
  const ev: GameEvent[] = [];
  s.base.prestige.held = Math.max(s.base.prestige.held, rungAt(to)); s.base.prestige.rungs = from;
  claimRungs(s, ev);
  s.report!.rungs = ev.flatMap(e => (e.t === 'prestige' && e.rung ? [e.rung] : []));
  s.report!.lines.push(...ev.flatMap(e => (e.t === 'prestige' && e.milestone ? [e.text] : [])));
  return s;
}
const a = report(2, 3, 4), b = report(1, 0, 0);
console.log('levelled', Object.values(a.report!.xp!).filter(x => x.leveled).length, 'rungs', a.report!.rungs!.map(r => r.at));
writeFileSync(join(dir, 'popups-report.json'), JSON.stringify(a));
writeFileSync(join(dir, 'popups-ticket.json'), JSON.stringify(b));
const m = newGame({ seed: 7 });
m.phase = 'plan'; m.screen = { name: 'merc', id: m.roster.mercs[1]!.id, from: 'base' };
writeFileSync(join(dir, 'popups-merc.json'), JSON.stringify(m));
console.log(join(dir, 'popups-report.json'), join(dir, 'popups-ticket.json'), join(dir, 'popups-merc.json'));
