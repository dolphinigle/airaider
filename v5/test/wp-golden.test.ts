// E-0161: the WP refactor's golden check (D-0498). Replays the auto-player on seeds 1-6 for 60 weeks and compares every week's start,
// end and done snapshot hash with test/wp-golden.json (made by wp-golden-gen.ts from the tree before the refactor). Where the golden
// holds full values (weeks 1, 2, 5, 10, 20, 40, 60) a mismatch prints the differing paths. Regenerated in step B (E-0162, D-0500), for the Contracts board dealt without a Broker (D-0508, D-0509) for the Food/Drink fed share without the per-merc rationing (D-0510, E-0164) , for a War Room star that makes a card richer only (D-0518, E-0172) for the world level (D-0521, D-0522, E-0177) for tuning round 2's wage slope and Morale Lv 10-13 (D-0526, E-0183) for an out-of-stock item leaving the basket (D-0531, E-0192) and for an unmet basic need's Morale penalty (D-0546, E-0194) and for production tiles (D-0549, E-0200: Base WP is the work the tiles take; the worker slot price compounds; then D-0552's skill gates by good, after an exact no-gate proof: the first change is a gated tile skipped, its work moving on) and for D-0554, D-0555 (E-0201: 2 tiles when built and the tile and slot prices by budget; the first change is a Farm capped at its 2 tiles or a slot copy no longer bought at the dearer price) and for D-0589 (E-0214: a relic slot asks one Type, so the deal draws one fewer number a slot; the first change on every seed is week 1 done, the starters after the first and the board dealt from the shifted s.rng) and for D-0603's key events (the first change on seeds 2-6 is the week The Inn Opens fires, its end snapshot: the two free recruits hired; seed 1 never builds the Inn in 60 weeks and is unchanged; Market Day's stall moves no figure; D-0605's met timer never fires for the auto-player). and for D-0604 and D-0606 (E-0217: quests of 3 / 2 / 2 fights on an enemy budget, a squad of two's foes 1.06, no Prestige for an upgrade owned, buildingPerTier 14.5, the auto-player's Prestige-research habit; the first change on every seed is week 1 start, the Prestige sources losing their `upgrades` key, then week 1 done, the gold of the week-1 quest on its new line) and for D-0632 (Skill Star-up switched off: with P.starUp.on true the replay matched the old golden on every snapshot; the first change on every seed is the End week snapshot of the auto-player's first star-up week, seed 1 week 54, 2 week 33, 3 week 44, 4 week 49, 5 week 50, 6 week 38: gold and wood kept, on seed 2 also a Captive Quarters step and Prestige entries it then did not buy) and for D-0631 (2026-11-15), improvised attacks from the class pools at half effectiveness, with an auto-player fix: the first change is a fight of a squad holding a merc with no combat skill (seed 2 week 6 done, 4 week 7 done, 5 week 7 end after week 6's, 1 week 14 end after week 13's) or a squad pick that changed with that merc's odds (seed 6 week 27: main sent the unskilled m21); seed 3's first change (week 21 end) is the auto-player fix alone: with an entry Disabled, a Prestige research the free Prestige covers is read from every candidate, not the scored list (seed 1 looped Disable / Enable at week 48 for 600 picks once fights moved). The intended change (the Prestige And for D-0633, D-0634, D-0635 (2026-11-15) and the auto-player's Prestige fixed point: Spirit joins the damage types, so the Unknown pair shuffle and the Melee/Ranged conversion pool draw from six (the essence rename and the Element names moved nothing: with the five-type list the replay matched the old golden on every snapshot). First changes from the type list: seed 1 week 1 done (gold 105 -> 124, the week-1 quest), 3 week 1 done, 4 week 1 done, 5 week 1 done, 2 week 4 done; seed 6 then looped Disable / Enable at week 46 for 600 picks. The policy fix (prestigeAct: Prestige is freed only when the entries that may go cover the purchase, an entry is switched at most once a plan, `PrestigeEntry.week` now also set on disable, and while Prestige freed this plan is unspent the purchase is read from every candidate) alone, on the five-type list, changes seeds 1, 2, 4, 5, 6 (first: 1 week 12 end, 2 week 36 end, 4 week 44 end, 5 week 52 end, 6 week 30 end; seed 3 unchanged): no re-enable is saved for in the week a dip switched the entry off, and an old switched-off entry no longer carries a chain of further disables for every Prestige research (seed 6 week 30 had switched off 18 rooms, cells and buildings for four Prestige researches in one week). And for E-0220 (2026-11-15), the balance pass: P.quest.enemyBudget.hard 2.5 -> 2.4 (first changes: seed 1 week 5 end, 2 week 5 done, 3 week 5 done, 4 week 1 done, 5 week 14 done, 6 week 1 done: each seed's first hard quest played, or the first week the auto-player picks differently because the hard card's odds rose; no seed stuck). And for E-0240 (2026-11-15; D-0644, D-0660): the Contracts Office by tier, no seed for a tier-1 yield, quests 2 / 2 / 3 fights at enemy budget 1.9 / 2.3 / 2.8, the auto-player upgrading an unstaffed office (first changes: week 1 done on every seed, the week-1 quest's gold and the opening's wood; no seed stuck). E-0230 (2026-11-15; D-0639, D-0643, D-0650): a tier step +5% Effectiveness (was +15%), a running toggle +25% (was +8%), the Morale research ramp 5 + 1 (was 4 + 3), the auto-player buying, feeding and switching toggles (first changes: week 2 end on every seed, the Mess Hall's research at ◆5 instead of 4; no seed stuck). And for E-0241 (2026-11-15; D-0661): the auto-player moves a hand to a merc need building (exempt from the no-hands cut) (first changes: week 2 end on every seed, a Tavern or Bathhouse in place of another research or build; no seed stuck).
// unstaffed base value, D-0490) is the only reason to regenerate: `npx tsx test/wp-golden-gen.ts --write`, with a decision saying why.
// Subset while working: WP_GOLDEN_SEEDS=1,2 npx vitest run test/wp-golden.test.ts (the full check takes ~4 min).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { P } from '../src/engine';
import { KINDS, hashOf, playGolden, type Kind, type SeedGolden, type Snap } from './wp-golden-gen';

const golden = JSON.parse(readFileSync(new URL('./wp-golden.json', import.meta.url), 'utf8')) as { meta: { weeks: number }; seeds: Record<string, SeedGolden> };
// E-0162: WP_GOLDEN_STANDING=0 plays with the Prestige unstaffed base value off. Against the step-A golden (git e6ceaeba:v5/test/wp-golden.json) that
// replays the pre-refactor numbers byte for byte, which proves the standing base is the only change; against the current file it must fail.
if (process.env.WP_GOLDEN_STANDING != null) P.prestige.standingBase = Number(process.env.WP_GOLDEN_STANDING);
const only = process.env.WP_GOLDEN_SEEDS?.split(',').map(x => x.trim()).filter(Boolean);

/** Leaf paths where two snapshots differ: "buildings.Library.output: 4.7 -> 5.1". */
function diff(a: unknown, b: unknown, path = '', out: string[] = []): string[] {
  if (out.length >= 30) return out;
  const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
  if (isObj(a) && isObj(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], path ? `${path}.${k}` : k, out); }
  else if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) a.forEach((v, i) => diff(v, b[i], `${path}[${i}]`, out));
  else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return out;
}

describe('E-0161 golden: the WP refactor keeps today\'s numbers', () => {
  for (const seed of Object.keys(golden.seeds)) {
    if (only && !only.includes(seed)) continue;
    it(`seed ${seed}: ${golden.meta.weeks} weeks of output, eff, Prestige, Morale, needs, gold and stock match`, () => {
      const want = golden.seeds[seed]!;
      const { snaps, stuck } = playGolden(Number(seed), golden.meta.weeks);
      expect(stuck).toEqual(want.stuck);
      const bad: string[] = [];
      for (const [w, rec] of Object.entries(want.weeks)) {
        for (const k of KINDS as readonly Kind[]) {
          const got: Snap | undefined = snaps[Number(w)]?.[k];
          if (got && hashOf(got) === rec.hash[k]) continue;
          const full = rec.full?.[k];
          bad.push(`seed ${seed} week ${w} ${k}: ${!got ? 'missing' : full ? `differs\n    ${diff(full, got).join('\n    ')}` : 'hash differs (no full values kept for this week; npx tsx test/wp-golden-gen.ts --dump ' + seed + ' ' + w + ' ' + k + ' shows the new one)'}`);
          if (bad.length >= 12) break;
        }
        if (bad.length >= 12) break;
      }
      if (bad.length) throw new Error('golden differs:\n' + bad.join('\n'));
    }, 180_000);
  }
});
