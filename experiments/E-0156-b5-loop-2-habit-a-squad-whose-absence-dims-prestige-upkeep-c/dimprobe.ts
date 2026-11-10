// E-0156 follow-up: how often and how deep the squad's dim share is, week by week, under the arm HABITS_SET picks (awayDimCost 0 = control).
// npx tsx dimprobe.ts <fromSeed> <seeds> <weeks>
import { choices, newGame, step, prestigeFree } from '../../v5/src/engine/index';
import { HABITS, autoPick, chooseQuest, bestSquad } from '../../v5/src/cli/policy';
if (process.env.HABITS_SET) Object.assign(HABITS, JSON.parse(process.env.HABITS_SET));
const [from, n, weeks] = process.argv.slice(2).map(Number) as [number, number, number];
const rows: { seed: number; week: number; dim: number; alt: number; free: number; held: number }[] = [];
for (let seed = from; seed < from + n; seed++) {
  let s = newGame({ seed }); let lastWeek = 0;
  while (s.history.length < weeks) {
    if (s.phase === 'plan' && s.week !== lastWeek && s.quest.board.length && !s.quest.plan.quest) {
      lastWeek = s.week;
      const pick = chooseQuest(s);
      if (pick) {
        const q = s.quest.board.find(x => x.id === pick.quest)!;
        const save = HABITS.awayDimCost; HABITS.awayDimCost = 0; const alt = bestSquad(s, q, false); HABITS.awayDimCost = save;
        const cur = bestSquad(s, q, false);
        rows.push({ seed, week: s.week, dim: cur?.dim ?? 0, alt: alt?.dim ?? 0, free: prestigeFree(s), held: s.base.prestige.held });
      }
    }
    const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
  }
}
const bands = [[1, 12], [13, 40], [41, 80], [81, 120]];
for (const [a, b] of bands) {
  const x = rows.filter(r => r.week >= a! && r.week <= b!);
  const fired = x.filter(r => r.alt > 0), deep = x.filter(r => r.alt >= 0.25), changed = x.filter(r => r.alt > 0 && r.dim < r.alt);
  console.log(`wk ${a}-${b}: ${x.length} quest weeks · best-odds squad dims ${fired.length} (share median ${fired.length ? fired.map(r => r.alt).sort((p, q) => p - q)[Math.floor(fired.length / 2)]!.toFixed(2) : '-'}, >=0.25 ${deep.length}) · habit picks a lower-dim squad ${changed.length}`);
}
