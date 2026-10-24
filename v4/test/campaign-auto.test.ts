// The CLI 'auto --weeks' policy plays whole campaign weeks through choices: no errors, no stuck week (final check, steps 2-3).
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine/index';
import { campaignPick, newMem } from '../src/cli/policy';

describe('auto policy plays campaign weeks', () => {
  it('15 weeks on two seeds end cleanly, every week ends', () => {
    for (const seed of [7, 21]) {
      let s = newGame({ seed, mode: 'campaign' });
      const mem = newMem();
      let week = 1, picks = 0;
      while (s.campaign!.week <= 15) {
        const c = campaignPick(s, choices(s), mem);
        expect(c, `no choice at week ${s.campaign!.week} ${s.campaign!.phase}`).toBeTruthy();
        const r = step(s, c!.cmd);
        expect(r.events.filter(e => e.t === 'error')).toEqual([]);
        s = r.state;
        if (s.campaign!.week !== week) { week = s.campaign!.week; picks = 0; }
        expect(++picks, `week ${week} stuck`).toBeLessThan(3000);
      }
      expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    }
  }, 120000);
});
