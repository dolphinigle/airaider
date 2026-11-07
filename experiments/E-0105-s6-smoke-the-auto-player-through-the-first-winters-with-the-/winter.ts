// E-0105: the first winter (weeks 9 to 11) per seed: hungry merc-weeks, the longest hunger streak, the week Food starts counting, mercs gone. Run: cd v5 && npx tsx ../experiments/E-0105-s6-smoke-the-auto-player-through-the-first-winters-with-the-/winter.ts
import { choices, newGame, step, isHalt } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
for (const seed of [1, 2, 3, 4, 5, 6]) {
  let s = newGame({ seed }); let hungryWeeks = 0, maxStreak = 0, mercWeeks = 0;
  while (s.week <= 12) { const w = s.week; let g = 0; while (s.week === w && g++ < 3000) s = step(s, autoPick(s, choices(s))!.cmd).state;
    if (isHalt(s, w)) { const h = s.roster.mercs.filter(m => m.hunger).length; hungryWeeks += h; mercWeeks += s.roster.mercs.length; maxStreak = Math.max(maxStreak, ...s.roster.mercs.map(m => m.hunger ?? 0)); } }
  console.log(`seed ${seed}: first winter hungry merc-weeks ${hungryWeeks} of ${mercWeeks}, longest streak ${maxStreak}, Food counts from week ${s.base.fedSince ?? '-'}, left ${s.roster.fallen.filter(f => f.cause === 'hunger').length}`);
}
