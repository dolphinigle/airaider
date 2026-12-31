// What v5 thinks quests are worth, for every difficulty, level, size and number of hazards, and how much smaller a hazard is before the last fight. Quests' tests must come to the same (V5QuestsTests).
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx quests.mts > ../../../packages/simulation/Quests.Tests/v5-quests.json
const eng = `${process.env.V5}/src/engine`;
const { hazardPay, packWp, bossShare } = await import(`${eng}/quest/board.ts`);
const { P, rowPay } = await import(`${eng}/params.ts`);

const shares: [string, number, number, number][] = [['easy', 1, 1, 0], ['easy', 2, 1, 0], ['medium', 3, 2, 0], ['medium', 3, 2, 1], ['hard', 3, 2, 1], ['hard', 3, 3, 2], ['nightmare', 3, 3, 1], ['nightmare', 3, 3, 2]];
const worths = shares.flatMap(([difficulty, size, fights, hazards]) => [1, 4, 10, 16, 21].flatMap(level => [1, 4].map(tier => {
  const steps = P.base.tierStepMod * (tier - 1), wp = (P.base.wpBase + P.quest.wpPerLevel * (level - 1)) * rowPay(level, steps);
  // Not rounded on the way, as v5 does: ours is rounded once, at the end.
  return { difficulty, size, hazards, level, tier, gold: (size * wp + packWp(difficulty) * wp) * P.quest.mult[difficulty] * P.base.wpToGold * hazardPay(difficulty, fights, hazards) };
})));
const fight = (n: number) => Array.from({ length: n }, () => ({ kind: 'fight' }));
const smaller = [1, 2, 3].flatMap(size => [2, 3].flatMap(fights => [0.4, 0.5, 0.75, 1.1].map(h => ({ size, fights, h, becomes: bossShare({ size, nodes: fight(fights) }, h) }))));
console.log(JSON.stringify({ worths, smaller }));
