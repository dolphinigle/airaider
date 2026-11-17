// E-0362 item 1: why thralls stand with no Thrall master. Plays one seed with the auto-player (AI off) and prints, each week a thrall,
// captive or Intimidation fact changes: thralls / pens, masters at work, Intimidation hands, the Torture Chamber and Interrogation Room
// built, the Inn's Wanted notice (bought, naming), manpower used / limit, the met recruits with Intimidation and what became of them.
//   cd v5 && npx tsx ../experiments/E-0362-*/masters-trace.ts --seed 1 --weeks 60 [--set HABITS.thralls=many]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, rungsPaid, canWork, mastersAtWork, manpowerUsed, manpowerLimit, freeRooms, innSeekOpen, TORTURE, unitStar } from '../../v5/src/engine/index';
import { JOBS } from '../../v5/src/engine/data';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState, Merc } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const seed = Number(arg('seed', '1')), last = Number(arg('weeks', '60'));
const tj = JOBS[TORTURE]![0]!;
let s: GameState = newGame({ seed }), guard = 0, prev = '';
const metSeen = new Map<string, string>();
const intim = (m: Merc): string => `${m.name.split(' ')[0]} ${(m.skills.Intimidation ?? 0).toFixed?.(1) ?? m.skills.Intimidation}`;
let winSeen = 0, winOpen = 0, lastWk = 0;
while (s.week <= last && guard++ < (last + 1) * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s));
  if (!c) break;
  if (c.cmd.t === 'hire' || c.cmd.t === 'pass' || c.cmd.t === 'keep' || c.cmd.t === 'sell') {
    const m = s.roster.met.find(x => x.id === (c.cmd as { unit?: string; id?: string }).unit || x.id === (c.cmd as { id?: string }).id);
    if (m && !m.captive && canWork(m, tj)) console.log(`  wk ${s.week} met ${m.name} ${unitStar(m)}★ Intim ${m.skills.Intimidation}: ${c.cmd.t} · mp ${manpowerUsed(s)}/${manpowerLimit(s).toFixed(1)} rooms ${s.base.buildings.Dormitory?.rooms.length ?? 0} mercs ${s.roster.mercs.length}`);
    if (m && !m.captive) metSeen.set(m.id, c.cmd.t);
  }
  s = step(s, c.cmd).state;
  if (s.phase !== 'plan' || s.screen.name !== 'base') continue;
  const b = s.base.buildings;
  const hands = s.roster.mercs.filter(m => canWork(m, tj));
  const masters = mastersAtWork(s);
  const recent = [...s.roster.mercs].sort((a, b) => b.joined - a.joined).slice(0, 3), bar = recent.reduce((a, x) => a + unitStar(x), 0) / Math.max(1, recent.length);
  const beat = s.roster.pens.filter(c => unitStar(c) > bar).length;
  const nw = s.week !== lastWk; lastWk = s.week;
  if (beat && nw) winSeen++;
  if (nw && beat && freeRooms(s) > 0 && manpowerUsed(s) + 1 <= manpowerLimit(s) + 1e-9) winOpen++;
  const line = `th ${s.roster.thralls.length} pens ${s.roster.pens.length} TC ${b[TORTURE] ? 'y' : '-'}${b[TORTURE] ? `(${b[TORTURE]!.jobs[0]?.slots ?? 0} pl)` : ''} masters ${masters} hands [${hands.map(intim).join(', ')}] Inn ${b.Inn ? (innSeekOpen(s) ? `notice:${b.Inn.seek ?? 'off'}` : 'no notice') : '-'} mp ${manpowerUsed(s)}/${manpowerLimit(s).toFixed(1)} mercs ${s.roster.mercs.length} rooms ${b.Dormitory?.rooms.length ?? 0} ward ${s.roster.ward ? `${s.roster.ward.order}` : '-'}`;
  if (line !== prev) { console.log(`wk ${s.week}: ${line} · rungs ${rungsPaid(s)} · win: a captive over the bar ${winSeen} weeks, with room and limit ${winOpen}`); prev = line; }
}
