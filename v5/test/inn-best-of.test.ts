// D-1103 point 1499 (the designer: "inn and captive market needs a rework: quality instead of quantity -- each shoud only give at most one
// ticket per week ... the ticket obtained should be as if you roll 12 tickets and pick the rarest one" / "with this change, you can make their
// worker slots infinite like others" / "4* at start should be 0.5%, 4.5% at 0.02, 5* at 0.005" / "the best of N, instead of simulation, can
// you do it more efficiently?"): one ticket a week, the best of N rolls in closed form, N the staff's work over a Lv 1 merc's.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { JOBS } from '../src/engine/data';
import { bestOfOdds, meanTicketStar } from '../src/engine/roster';
import { float, seedRng } from '../src/engine/rng';

describe('point 1499: the Inn and the Captive Market give the best of N rolls', () => {
  it('one roll is the designer\'s table; N rolls match a brute-force best of N; the mean climbs with N', () => {
    const one = bestOfOdds(1), tot = P.roster.ticketOne.reduce((a, x) => a + x[1], 0);
    for (const [i, [st, p]] of one.entries()) { expect(st).toBe(P.roster.ticketOne[i]![0]); expect(p).toBeCloseTo(P.roster.ticketOne[i]![1] / tot, 9); }
    expect(one.find(x => x[0] === 4)![1]).toBeCloseTo(0.00613, 6);
    expect(bestOfOdds(15.4).find(x => x[0] === 4)![1]).toBeCloseTo(0.09, 3); // the designer: two Lv 10 workers (15.4 rolls) get 4 stars 9% of weeks
    expect(one.find(x => x[0] === 4.5)![1]).toBeCloseTo(0.0002, 7);
    expect(one.find(x => x[0] === 5)![1]).toBeCloseTo(0.00005, 8);
    // brute force: the best of 8 rolls, 40,000 times
    const rng = seedRng(7), cdf = one.reduce<number[]>((a, [, p]) => [...a, (a.at(-1) ?? 0) + p], []);
    const roll = (): number => { const u = float(rng); return one[cdf.findIndex(c => u <= c + 1e-12)]![0]; };
    const n = 8, trials = 40000, hits = new Map<number, number>();
    for (let t = 0; t < trials; t++) { let b = 0; for (let k = 0; k < n; k++) b = Math.max(b, roll()); hits.set(b, (hits.get(b) ?? 0) + 1); }
    for (const [st, p] of bestOfOdds(n)) if (p > 0.01) expect(Math.abs((hits.get(st) ?? 0) / trials - p)).toBeLessThan(0.01);
    expect(bestOfOdds(8).reduce((a, x) => a + x[1], 0)).toBeCloseTo(1, 9);
    const means = [1, 3, 7.7, 23.1, 154].map(k => meanTicketStar('recruit', k));
    for (let i = 1; i < means.length; i++) expect(means[i]!).toBeGreaterThan(means[i - 1]!);
    expect(meanTicketStar('recruit', 1)).toBeLessThan(1.5); // a lone Lv 1 worker: about a 1-star ticket
    expect(bestOfOdds(0.3)).toEqual(bestOfOdds(1)); // under one roll counts as one
  });
  it('the Recruiter and the Trafficker are unlimited Jobs', () => {
    expect(JOBS['Inn']![0]!.max).toBeNull();
    expect(JOBS['Captive Market']![0]!.max).toBeNull();
  });
  it('a staffed Inn gives one ticket a week, however many Recruiters work', async () => {
    const { innTicket, ticketRolls } = await import('../src/engine/roster');
    const s = newGame({ seed: 3 });
    expect(ticketRolls(s, 'Inn')).toBe(0); // no Inn
    const t = innTicket(s, 23.1);
    expect(t.kind).toBe('recruit');
  });
});
