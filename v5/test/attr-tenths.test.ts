// D-0457: attributes and relic bonuses are stored as whole tenths (a 10 is 100); the display divides once, at the edge.
import { describe, expect, it } from 'vitest';
import { attrFrom10, attrTenths, attrText, choices, effLevel, newGame, P, skillLevel, step, unitSummary } from '../src/engine';
import { roomEffect, roomSkillTenths, levelWhy, newMerc, rollAttr } from '../src/engine/roster';
import { float, seedRng, weighted } from '../src/engine/rng';
import { autoPick } from '../src/cli/policy';
import { renderScreen } from '../src/cli/screen';
import { openRooms } from './unlock-helpers';
import type { GameState, Merc, Relic } from '../src/engine/types';

const relic = (id: string, extra: Partial<Relic> = {}): Relic => ({
  id, name: `Relic ${id}`, type: 'Equipment', star: 2, value: 0, craftsmanship: 5, qualities: [], traits: [], slot: null, text: '', ...extra,
});
/** A merc with no trait or injury shifts, so its attribute reads as rolled. */
function plain(s: GameState): Merc {
  const m = s.roster.mercs[0]!;
  m.traits = m.traits.filter(t => t.kind === 'gender' || t.kind === 'background'); m.injuries = [];
  return m;
}

describe('D-0457: the attribute roll in tenths (D-0298\'s curve, smoothed)', () => {
  const r = seedRng(457), xs = Array.from({ length: 40000 }, () => rollAttr(r));
  const share = (f: (x: number) => boolean): number => xs.filter(f).length / xs.length;
  it('every roll is a whole number of tenths in 50..150', () => {
    for (const x of xs) { expect(Number.isInteger(x)).toBe(true); expect(x).toBeGreaterThanOrEqual(50); expect(x).toBeLessThanOrEqual(150); }
  });
  it('the mean and the tails stay D-0298\'s', () => {
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(Math.abs(mean - 100)).toBeLessThan(1.5); // 10.0 ± 0.15 (the 9.5..10.4 band sits half a tenth low)
    // D-0298: 7 or less 6.1%, 13 or more 6.1%, 10 itself 21.8%; each whole value's band keeps its share
    expect(share(x => x < 75)).toBeCloseTo(0.061, 2);
    expect(share(x => x >= 125)).toBeCloseTo(0.061, 2);
    expect(share(x => x >= 95 && x <= 104)).toBeCloseTo(0.218, 1);
  });
  it('a whole value spreads evenly over its ten tenths (no steps left)', () => {
    const band = xs.filter(x => x >= 95 && x <= 104);
    for (let t = 95; t <= 104; t++) expect(band.filter(x => x === t).length / band.length).toBeCloseTo(0.1, 1);
    expect(new Set(xs).size).toBeGreaterThan(90); // nearly every tenth from 5.0 to 15.0 shows up
  });
  it('is deterministic: the same seed rolls the same mercs, and one draw per attribute keeps the rng stream', () => {
    const a = newGame({ seed: 12 }), b = newGame({ seed: 12 });
    expect(a.roster.mercs.map(m => m.attrs)).toEqual(b.roster.mercs.map(m => m.attrs));
    // one draw: each roll moves the stream exactly as one float() does, and its whole part is the value D-0298's weighted pick
    // takes on that same draw (the pre-tenths roll), so the rest of the game sees the same stream (D-0465, E-0126)
    const r1 = seedRng(5), r2 = seedRng(5), old = seedRng(5);
    for (let i = 0; i < 2000; i++) {
      const x = rollAttr(r1);
      float(r2);
      expect(r1, `roll ${i}: one draw`).toEqual(r2);
      // the pre-tenths roll (cb2b706e): weighted(r, attrOdds, x => x[1])[0] over the whole values
      expect(Math.round(x / 10) * 10, `roll ${i}: the whole part`).toBe(weighted(old, P.roster.attrOdds, o => o[1])[0]);
    }
  });
  it('recruits and captives roll the same tenths', () => {
    const s = newGame({ seed: 3 });
    for (const m of [newMerc(s), newMerc(s, { captive: true }), newMerc(s, { thrall: true })]) for (const v of Object.values(m.attrs)) { expect(Number.isInteger(v)).toBe(true); expect(v).toBeGreaterThanOrEqual(50); expect(v).toBeLessThanOrEqual(150); }
  });
});

describe('D-0457: shifts, the relic and the formulas', () => {
  it('race, trait and injury shifts are whole tenths; the formulas read (tenths − 100) / 10', () => {
    const s = newGame({ seed: 4 }), m = plain(s);
    m.attrs.CON = 113;
    expect(attrTenths(m, 'CON')).toBe(113);
    expect(attrFrom10(m, 'CON')).toBeCloseTo(1.3, 9);
    m.traits.push({ kind: 'body', name: 'Tough' });
    expect(attrTenths(m, 'CON')).toBe(123);
    m.injuries.push({ kind: 'chest' as const, star: 2.5, name: 'Cracked Ribs', attr: 'CON' as const, week: 1 });
    expect(attrTenths(m, 'CON')).toBe(123 + 2.5 * P.roster.injuryAttrTenths);
    expect(P.roster.injuryAttrTenths).toBe(-10); // D-1112: −1 a star
  });
  it('an Attribute quality adds 0.5 a star (5 tenths), a Skill quality 0.4 a star (4), with no cap (D-1022)', () => {
    expect(P.slots.attrPerStarTenths).toBe(5); // D-1048: a Skill quality's tenths come from the relic star table (roomSkillTenths)
    const e = roomEffect(relic('r1', { qualities: [{ group: 'Attribute', value: 'DEX', star: 3 }, { group: 'Skill', value: 'Cooking', star: 3 }] }));
    // relics.md section 4: x Value's small bonus (a 1★ Value: x1.03)
    expect(e.attrs.DEX).toBe(15); expect(e.skills.Cooking).toBe(Math.round(roomSkillTenths(3, 1) * 1.03));
    expect(roomEffect(relic('r2', { qualities: [{ group: 'Attribute', value: 'DEX', star: 5 }] })).attrs.DEX).toBe(26);
    expect(roomEffect(relic('r4', { craftsmanship: 2, qualities: [{ group: 'Attribute', value: 'DEX', star: 5 }] })).attrs.DEX).toBe(10); // held to the Craftsmanship: works at 2★
    expect(roomEffect(relic('r3', { qualities: [{ group: 'Attribute', value: 'DEX', star: 1.5 }] })).attrs.DEX).toBe(8); // a half star rounds to a whole tenth
  });
  it('the skill factor reads the unrounded attribute: CON 11.3 works Athletics 5 at 5 × 1.065 × INT\'s 1', () => {
    const s = newGame({ seed: 4 }), m = plain(s);
    for (const a of ['STR', 'DEX', 'INT', 'CHA', 'CON'] as const) m.attrs[a] = 100;
    m.level = 8; m.moraleLevel = 20; m.skills.Athletics = { star: 1, level: 5, xp: 0 };
    m.attrs.CON = 113;
    expect(skillLevel(m, 'Athletics')).toBe(5);
    // 5 × (1 + 0.05 × 1.3) × (1 + 0.01 × 0): 5.325, not the rounded CON 11's 5.25
    expect(effLevel(m, 'Athletics')).toBeCloseTo(5 * 1.065 * 1, 9);
    expect(effLevel(m, 'Athletics')).not.toBeCloseTo(5 * 1.05, 3);
    expect(levelWhy(m, 'Athletics')).toBe('CON 11.3');
  });
});

describe('D-0457: one decimal at the edge', () => {
  function equipped(): { s: GameState; m: Merc } {
    // D-1022: the relic sits in the merc's room (the Dormitory's relic upgrade bought), where its qualities work on the merc
    const s = openRooms(newGame({ seed: 4 })), m = plain(s), r = relic('r9', { qualities: [{ group: 'Attribute', value: 'CON', star: 1 }], slot: { kind: 'room', index: s.base.buildings.Dormitory!.rooms.findIndex(x => x.occupant === m.id) } });
    for (const a of ['STR', 'DEX', 'INT', 'CHA', 'CON'] as const) m.attrs[a] = 100;
    m.attrs.CON = 113;
    s.roster.relics.push(r); m.worn = roomEffect(r);
    return { s, m };
  }
  it('the engine text: "11.3 (11.8 with the relic)", the summary one decimal', () => {
    const { m } = equipped();
    expect(attrText(m, 'CON')).toBe('11.3 (11.8 with the relic)');
    expect(attrText(m, 'STR')).toBe('10.0');
    expect(unitSummary(m)).toMatch(/STR 10\.0 DEX 10\.0 INT 10\.0 CHA 10\.0 CON 11\.8$/);
  });
  it('the CLI merc card prints the attributes with one decimal and the relic part', () => {
    const { s, m } = equipped();
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    const text = renderScreen(s, choices(s));
    expect(text).toContain('Attributes: STR 10.0 · DEX 10.0 · INT 10.0 · CHA 10.0 · CON 11.3 (11.8 with the relic)');
    expect(text).toContain('+0.5 CON');
  });
});

describe('D-0457: no float in a saved state\'s attribute fields', () => {
  it('a new game played a few weeks keeps every attribute, shift and relic bonus a whole number', () => {
    let s = newGame({ seed: 2 });
    for (let i = 0; i < 400 && s.week <= 4; i++) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
    const m = s.roster.mercs[0]!, r = relic('r77', { type: m.roomAsk[0]!, qualities: [{ group: 'Attribute', value: 'STR', star: 1.5 }, { group: 'Skill', value: 'Cooking', star: 2.5 }] });
    s.roster.relics.push(r); m.worn = roomEffect(r);
    const bad: string[] = [];
    const walk = (x: unknown, path: string, inAttr: boolean): void => {
      if (typeof x === 'number') { if (inAttr && !Number.isInteger(x)) bad.push(`${path}=${x}`); return; }
      if (!x || typeof x !== 'object') return;
      for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`, inAttr || k === 'attrs' || k === 'worn');
    };
    walk(JSON.parse(JSON.stringify(s)), 's', false);
    expect(bad).toEqual([]);
    for (const n of [...P.roster.attrOdds.map(x => x[0]), ...P.roster.attrSpread, ...P.roster.attrRange, P.roster.injuryAttrTenths]) expect(Number.isInteger(n)).toBe(true);
  });
});
