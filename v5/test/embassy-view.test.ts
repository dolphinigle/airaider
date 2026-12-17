// The Embassy's page (the designer: "embassy shoudl also tell about the decays", "embassy ui in general should be completely reworked so
// the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor): embassyView, the one read both UIs draw. Its net is the
// week's own (gain first, then the decay of the step then held: factionWeek), its status and ladder say the right thing at each band,
// and the text UI's Embassy card prints the same facts.
import { describe, expect, it } from 'vitest';
import { P, buildingFlows, choices, step } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { EMBASSY, FACTIONS, decayAt, embassyView, factionWeek, favourKey, raceBlueprint } from '../src/engine/factions';
import { renderScreen } from '../src/cli/screen';

function withEmbassy(): GameState {
  const s = newGame({ seed: 5 });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  s.factions = { lanes: {}, blueprints: [] };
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

  it('says each band in words: debt past −10, debt, under 10, rising, falling, steady at 10 (D-1103 point 1230: short, plain, whole numbers)', () => {
    const s = withEmbassy(), set = (id: string, n: number) => { s.stock[favourKey(id)] = n; };
    set('tribes', -12); set('empire', -3); set('isles', 4); set('kingdom', 10); set('jarldom', 44.5); set('woods', 30);
    expect(row(s, 'tribes').status).toBe('Debt Collectors may come');
    expect(row(s, 'tribes').tone).toBe('bad');
    expect(row(s, 'tribes').why).toBe('No envoys, no decay in debt');
    expect(row(s, 'empire').status).toBe('In debt');
    expect(row(s, 'empire', 2).status).toBe('In debt; out in 2 wk');
    expect(row(s, 'isles').status).toBe('No quests until 10');
    expect(row(s, 'isles', 3).status).toBe('Quests in 2 wk');
    expect(row(s, 'kingdom').status).toBe('Steady');
    expect(row(s, 'jarldom').status).toBe('Falls below 40 in 1 wk'); // 44.5 − 19.75 (D-1103 point 1239: the curve)
    expect(row(s, 'jarldom').why).toBe(`No envoys, −${Math.round(decayAt(44.5))} decay`);
    expect(row(s, 'jarldom', 2.2).why).toBe(`+2 from envoys, −${Math.round(decayAt(46.7))} decay`); // whole numbers
    expect(row(s, 'woods', 35).status).toBe('Reaches 40 in 1 wk'); // 30 + 35 − 23 (D-1103 point 1239: the curve at 65)
    expect(row(s, 'woods', 35).net).toBeCloseTo(35 - decayAt(65));
    expect(row(s, 'woods', 15).status).toBe("Can't hold 40 yet"); // 30 + 15 − 19.8
    expect(row(s, 'woods', 15).net).toBeCloseTo(15 - decayAt(45));
    expect(row(s, 'jarldom').jobs).toMatch(/% of faction quests and offers are theirs/);
    expect(row(s, 'isles').jobs).toBe('No quests from them under 10');
    for (const r of embassyView(s, []).rows) expect(`${r.status} ${r.why} ${r.jobs}`).not.toMatch(/WP|lane|weight|\d\.\d/);
  });

  it('lays out the ladder: each step what it gives and its decay, where favour stands', () => {
    const s = withEmbassy();
    s.stock[favourKey('woods')] = 171;
    const r = row(s, 'woods');
    expect(r.steps.map(x => x.at)).toEqual(P.factions.ladder);
    expect(r.steps.map(x => x.decay)).toEqual(P.factions.ladder.map(decayAt));
    expect(r.steps.map(x => x.state)).toEqual(['reached', 'reached', 'reached', 'reached', 'here', 'next', 'locked', 'locked']);
    const said = (i: number) => r.steps[i]!.gives.map(g => g.text).join(' · ');
    expect(said(0)).toBe('Their quests and requests');
    expect(said(2)).toBe('Gift: medium quest loot · More of their quests');
    expect(r.steps[2]!.gives[0]!.tip).toBe('A medium quest\'s loot, worth about 720 gold: about every 8 weeks here, sooner the more favour you hold.'); // D-1103 point 1239
    expect(r.steps.map(x => Math.round(x.gift))).toEqual([0, 0, 9, 12, 18, 24, 39, 46]); // the decay's worth less the unit share (D-1103 points 1348-1355: 160's decay 38, was 19 / 25)
    expect(said(1)).toMatch(/^2–3½★ (recruit|captive) · Blueprint: Elf search$/); // D-1103 points 1572, 1574, 1577: the rolled band (the best of 12 rolls)
    expect(r.steps[1]!.gives[0]!.tip).toMatch(/every 12 weeks/);
    expect(said(7)).toMatch(/4–4½★ (recruit|captive) · Blueprint: Library T5/);
    expect(r.steps.map(x => x.gives.map(g => `${g.text} ${g.tip}`).join(' ')).join(' ')).not.toMatch(/WP|lane|share/);
    s.factions!.blueprints.push(raceBlueprint('elf'));
    expect(row(s, 'woods').steps[1]!.gives.map(g => g.text).join(' ')).not.toMatch(/search/);
    expect(r.gift.text).toBe('Starts at 40'); // no lane has run yet; D-1103 point 1299: its first reward starts half full
    expect(r.from).toBe(160); expect(r.to).toBe(320);
  });

  it('the rules (a tip) and danger lines are said once, and the gain sums the envoys', () => {
    const s = withEmbassy(), e = embassyView(s, [{ good: favourKey('woods'), made: 4 }, { good: favourKey('throne'), made: 2.5 }, { good: 'wood', made: 9 }]);
    expect(e.rows).toHaveLength(FACTIONS.length);
    expect(e.gain).toBe(6.5);
    expect(e.envoys).toBe(4);
    expect(e.rules.join(' ')).toMatch(/2 for each ⚒ work.*decays, more the higher it stands.*gift fills by what that decay is worth/); // D-1103 point 1239
    expect(e.rules.join(' ')).not.toMatch(/WP|lane/);
    expect(e.dangers).toEqual(['Under 10: no quests', 'Under 0: debt, only envoys repay it', '−10: Debt Collectors may come']);
  });

  it("the text UI's Embassy card prints the same facts", () => {
    const s = withEmbassy();
    s.stock[favourKey('jarldom')] = 44.5;
    s.screen = { name: 'building', id: EMBASSY, from: 'base' } as GameState['screen'];
    const t = renderScreen(s, choices(s));
    expect(t).toMatch(/Northern Jarldom: favour 44 · this week −20 \(No envoys, −20 decay\) · step 40 → next 80 \(\+36\): \S+ (recruit|captive) · Falls below 40 in 1 wk/);
    expect(t).toMatch(/Steps \(every faction/);
    expect(t).toMatch(/ {6}10: Their quests and requests \(.*\) · No decay/); // D-1103 point 1231
    expect(t).toMatch(/ {6}40: Gift: medium quest loot \(.*worth about 720 gold.*\); More of their quests \(.*\) · Decay −19 a week, \+9 gift work a week/); // D-1103 point 1239
    expect(t).toMatch(/Danger: Under 10: no quests/);
    expect(t.split('\n').filter(l => /Favour|Steps|favour \d|Next gift|Blueprints|Danger|^ {6}\d/.test(l)).join('\n')).not.toMatch(/WP|lane|deal weight|\d\.\d/);
  });
});

it('D-1103 point 1644 (the designer: "thralls should be able to work in embassies"): a thrall takes an Envoy seat and makes favour', () => {
  const s = withEmbassy(), m = s.roster.mercs.pop()!;
  s.phase = 'plan'; s.roster.thralls.push({ ...m, thrall: true });
  s.screen = { name: 'building', id: EMBASSY }; s.base.buildings[EMBASSY]!.tiles = s.base.buildings[EMBASSY]!.tiles!.map(() => favourKey('woods'));
  const cs = choices(s).filter(c => c.cmd.t === 'assign' && c.cmd.unit === m.id);
  expect(cs.length).toBeGreaterThan(0);
  const at = step(s, cs[0]!.cmd).state, b = at.base.buildings[EMBASSY]!;
  expect(b.jobs.some(j => j.workers.includes(m.id))).toBe(true);
  expect(embassyView(at, buildingFlows(at, EMBASSY)).gain).toBeGreaterThan(0);
});
