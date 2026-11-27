// Diagnose the auto-player: step a seeded game, print per week the company, gold, T1 stock/use, buys, work, leaves.
import { choices, newGame, step, baseLevel } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
const seed = Number(process.argv[2] ?? 2), weeks = Number(process.argv[3] ?? 25), verbose = process.argv[4] !== 'brief';
const T1 = ['vegetables', 'water', 'wood', 'clay', 'stone', 'linen', 'herbs', 'hides', 'meat', 'smokeleaf', 'flax'];
let s = newGame({ seed });
let acts: string[] = [];
const SKIP = new Set(['open', 'back', 'continue']);
while (s.history.length < weeks) {
  const c = autoPick(s, choices(s));
  if (!c) { console.log('STUCK', s.week, s.phase, s.screen.name); break; }
  const hist = s.history.length;
  if (!SKIP.has(c.cmd.t) && s.phase === 'plan' && c.cmd.t !== 'endWeek') acts.push(`${c.cmd.t}:${c.label.slice(0, 60)}`);
  s = step(s, c.cmd).state;
  if (s.history.length > hist) {
    const h = s.history.at(-1)!, r = s.report!;
    const lv = s.roster.mercs.map(m => m.level).join(',');
    console.log(`=== w${h.week} gold ${h.gold} mercs ${h.mercs} [${lv}] P ${h.prestigeHeld}/${h.prestigeInUse} res ${h.research} bld ${h.buildings} q ${h.quest ? h.quest.difficulty + h.quest.level + h.quest.outcome : '-'}`);
    const st = T1.map(g => `${g.slice(0, 4)} ${(s.stock[g] ?? 0).toFixed(1)}(-${(r.used[g] ?? 0).toFixed(1)}+${(r.made[g] ?? 0).toFixed(1)})`).join(' ');
    console.log('  stock', st);
    if (verbose) {
      console.log('  buys', acts.filter(a => !/^(assign|unassign|job|squad|pick|tick)/.test(a)).join(' | '));
      console.log('  work', r.work.map(w => `${w.unit.slice(0, 6)}@${w.building}/${w.job} ${w.wp.toFixed(1)}`).join('; '));
    }
    const ls = r.lines.filter(l => /left|leave|hungry|thirst/i.test(l));
    if (ls.length) console.log('  LEFT', ls.join(' | '));
    acts = [];
  }
}
