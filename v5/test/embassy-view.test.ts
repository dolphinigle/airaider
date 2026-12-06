// The Embassy's page (the designer: "embassy shoudl also tell about the decays", "embassy ui in general should be completely reworked so
// the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor): embassyView, the one read both UIs draw. Its net is the
// week's own (gain first, then the decay of the step then held: factionWeek), its status and ladder say the right thing at each band,
// and the text UI's Embassy card prints the same facts.
import { describe, expect, it } from 'vitest';
import { P, choices } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { EMBASSY, FACTIONS, embassyView, factionWeek, favourKey, raceBlueprint } from '../src/engine/factions';
import { renderScreen } from '../src/cli/screen';

function withEmbassy(): GameState {
  const s = newGame({ seed: 5 });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  s.factions = { lanes: {}, blueprints: [], searches: [] };
  return s;
}
const row = (s: GameState, id: string, gain = 0) => embassyView(s, gain ? [{ good: favourKey(id), made: gain }] : []).rows.find(r => r.def.id === id)!;

describe('embassyView (the Embassy page)', () => {
  it("its net is the week's: the gain added, then the decay of the step favour then holds, never below 10", () => {
    for (const [fav, gain] of [[44.5, 2.2], [78, 2.2], [12, 0], [10.4, 0], [5, 3], [-12, 0], [-4, 6], [171, 50], [30, 15]] as const) {
      const s = withEmbassy(), k = favourKey('woods');
      s.stock[k] = fav;
      const r = row(s, 'woods', gain);
      s.stock[k] = fav + gain; factionWeek(s, []);
      expect(Math.round((r.favour + r.net) * 1000) / 1000).toBe(Math.round(s.stock[k]! * 1000) / 1000);
      expect(r.gain).toBe(gain);
    }
  });

  it('says each band in words: debt past −10, debt, under 10, rising, falling, held at 10', () => {
    const s = withEmbassy(), set = (id: string, n: number) => { s.stock[favourKey(id)] = n; };
    set('tribes', -12); set('empire', -3); set('isles', 4); set('kingdom', 10); set('jarldom', 44.5); set('woods', 30);
    expect(row(s, 'tribes').status).toMatch(/Debt Collectors may come/);
    expect(row(s, 'tribes').tone).toBe('bad');
    expect(row(s, 'tribes').rule).toMatch(/Debt has no decay/);
    expect(row(s, 'empire').status).toMatch(/In debt; Debt Collectors at −10/);
    expect(row(s, 'isles').status).toMatch(/No work from them until 10/);
    expect(row(s, 'isles', 3).status).toMatch(/Their work starts in 2 wk/);
    expect(row(s, 'kingdom').status).toMatch(/Held at 10/);
    expect(row(s, 'jarldom').status).toBe('Falls below 40 in 1 wk'); // 44.5 − 18.8
    expect(row(s, 'jarldom').why).toBe(`−${P.factions.decay[2]} decay, no envoys`);
    expect(row(s, 'woods', 8).status).toBe('Reaches 40 in 2 wk'); // 30 + 8 − 0.8 a week
    expect(row(s, 'woods', 8).net).toBeCloseTo(7.2);
    expect(row(s, 'woods', 15).status).toBe('Reaches 40 but cannot hold it: the decay there is 18.8 a week'); // 30 + 15 − 18.8
    expect(row(s, 'woods', 15).net).toBeCloseTo(-3.8);
    expect(row(s, 'jarldom').jobs).toMatch(/% of faction jobs/);
    expect(row(s, 'isles').jobs).toBe('No work under 10');
  });

  it('lays out the ladder: each step what it gives and its decay, where favour stands', () => {
    const s = withEmbassy();
    s.stock[favourKey('woods')] = 171;
    const r = row(s, 'woods');
    expect(r.steps.map(x => x.at)).toEqual(P.factions.ladder);
    expect(r.steps.map(x => x.decay)).toEqual(P.factions.decay);
    expect(r.steps.map(x => x.state)).toEqual(['reached', 'reached', 'reached', 'reached', 'here', 'next', 'locked', 'locked']);
    expect(r.steps[0]!.gives).toContain('Their quests and requests');
    expect(r.steps[2]!.gives).toContain('72 WP gift every ~8 wk (medium quest loot)');
    expect(r.steps[1]!.gives.join(' ')).toMatch(/2½★ elf unit every ~10½ wk.*First likely: Elf search blueprint/);
    expect(r.steps[7]!.gives.join(' ')).toMatch(/4★ elf unit.*Library T5 blueprint/);
    s.factions!.blueprints.push(raceBlueprint('elf'));
    expect(row(s, 'woods').steps[1]!.gives.join(' ')).not.toMatch(/search blueprint/);
    expect(r.gift.text).toBe('Gifts start at 40'); // no lane has run yet
    expect(r.from).toBe(160); expect(r.to).toBe(320);
  });

  it('the rules and danger lines are said once, and the gain sums the envoys', () => {
    const s = withEmbassy(), e = embassyView(s, [{ good: favourKey('woods'), made: 4 }, { good: favourKey('throne'), made: 2.5 }, { good: 'wood', made: 9 }]);
    expect(e.rows).toHaveLength(FACTIONS.length);
    expect(e.gain).toBe(6.5);
    expect(e.envoys).toBe(4);
    expect(e.rules.join(' ')).toMatch(/2 favour for each WP.*decay of the highest step.*never below 10/);
    expect(e.dangers.join(' ')).toMatch(/Under 10: they send no quests or requests.*Under 0: debt.*At −10 or lower: Debt Collectors may come/);
  });

  it("the text UI's Embassy card prints the same facts", () => {
    const s = withEmbassy();
    s.stock[favourKey('jarldom')] = 44.5;
    s.screen = { name: 'building', id: EMBASSY, from: 'base' } as GameState['screen'];
    const t = renderScreen(s, choices(s));
    expect(t).toMatch(/Northern Jarldom: favour 44\.5 · this week −18\.8 \(−18\.8 decay, no envoys\) · step 40 → next 80 · Falls below 40 in 1 wk/);
    expect(t).toMatch(/Ladder \(every faction/);
    expect(t).toMatch(/ {4}40: Their|72 WP gift every ~8 wk \(medium quest loot\); \+1 share of faction jobs · decay 18\.8 a week/);
    expect(t).toMatch(/Danger lines: Under 10/);
  });
});
