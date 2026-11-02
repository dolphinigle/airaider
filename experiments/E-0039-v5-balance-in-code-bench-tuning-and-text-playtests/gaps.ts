// E-0039 r5: where the far gaps sit in weeks 1–120 (`npx tsx gaps.ts <fromSeed> <seeds> [weeks]` from v5/): per 10-week
// window, the share of weeks with the gap ≥ 4, and the far goals with their wall.
import { playSeed } from '../../v5/src/cli/bench';
const [from = 1, n = 2, weeks = 120] = process.argv.slice(2).map(Number);
const far = new Map<string, number>(), byWin: number[][] = [];
for (let seed = from; seed < from + n; seed++) {
  const r = playSeed(seed, weeks);
  for (const w of r.weeks) {
    const i = Math.floor((w.week - 1) / 10);
    (byWin[i] ??= [0, 0])[1]!++;
    if (w.goal && w.goal.gap >= 4) {
      byWin[i]![0]!++;
      const k = `${w.goal.label.replace(/\d+/g, '#')} [${w.goal.wall}]`;
      far.set(k, (far.get(k) ?? 0) + 1);
    }
  }
}
console.log('far share by 10 weeks:', byWin.map((x, i) => `${i * 10 + 1}-${i * 10 + 10}: ${Math.round((100 * x[0]!) / x[1]!)}%`).join(' · '));
console.log([...far].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${v} ${k}`).join('\n'));
