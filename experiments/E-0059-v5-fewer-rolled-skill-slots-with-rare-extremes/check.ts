// Offline distribution probe: real rolls, no AI and no starter coverage grants.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { newGame, P } from '../../v5/src/engine/index';
import { newMerc } from '../../v5/src/engine/roster/index';

const weights = P.roster.starredCount;
const totalWeight = weights.reduce((sum, [, w]) => sum + w, 0);
const meanSlots = weights.reduce((sum, [n, w]) => sum + n * w, 0) / totalWeight;
const battleWeight = P.roster.battleCount.reduce((sum, w) => sum + w, 0);
const pCombat = (P.roster.battleCount[1]! + P.roster.battleCount[2]!) / battleWeight;
const pTwo = P.roster.battleCount[2]! / battleWeight;
assert(Math.abs(meanSlots - 3.3831) < 1e-10);
const actualChances: Record<number, number> = {};
for (const [n, w] of weights) {
  actualChances[n] = (actualChances[n] ?? 0) + w / totalWeight * (1 - pTwo);
  actualChances[n + 1] = (actualChances[n + 1] ?? 0) + w / totalWeight * pTwo;
}
const slots: Record<number, number> = {}, actual: Record<number, number> = {};
const byStar: Record<number, { count: number; slots: number }> = {};
const s = newGame({ seed: 59001 });
const n = 100_000;
let sumSlots = 0, sumWork = 0, sumBattle = 0;
for (let i = 0; i < n; i++) {
  const star = 1 + (i % 9) * 0.5;
  const m = newMerc(s, { star, captive: i % 2 === 0 });
  const battle = m.battle.length;
  const rolled = Object.values(m.skills).filter(sk => sk!.star > 1).length;
  const work = rolled - battle;
  const count = work + Number(battle > 0);
  assert(count >= 2 && count <= 7);
  assert(rolled >= 2 && rolled <= 8);
  assert.equal(work, m.deal!.workStars.length);
  assert.equal(battle, m.deal!.battleStars.length);
  assert.equal((m.weak?.length ?? 0) + battle, 2);
  slots[count] = (slots[count] ?? 0) + 1;
  actual[rolled] = (actual[rolled] ?? 0) + 1;
  sumSlots += count; sumWork += work; sumBattle += battle;
  const group = byStar[star] ??= { count: 0, slots: 0 };
  group.count++; group.slots += count;
}
assert(Math.abs(sumSlots / n - meanSlots) < 0.01);
for (const [count, weight] of weights) assert(Math.abs((slots[count] ?? 0) / n - weight / totalWeight) < 0.005);
for (const group of Object.values(byStar)) assert(Math.abs(group.slots / group.count - meanSlots) < 0.03);
const results = {
  seed: s.seed, n, weights,
  exact: { meanSlots, meanWork: meanSlots - pCombat, meanBattle: pCombat + pTwo, meanActual: meanSlots + pTwo, actualChances },
  measured: { meanSlots: sumSlots / n, meanWork: sumWork / n, meanBattle: sumBattle / n, meanActual: (sumWork + sumBattle) / n, slots, actual, byStar },
};
mkdirSync(new URL('./samples/', import.meta.url), { recursive: true });
writeFileSync(new URL('./samples/distribution.json', import.meta.url), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results, null, 2));
