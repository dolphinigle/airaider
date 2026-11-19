// D-0464, D-0466, D-0467 (roster/tickets.ts): one ticket system for Strangers, captives and Materials. A ticket is its leans
// (group, name, optional star, strength); the engine rolls them first; a starred lean that applies is a floor on the one fixed
// curve; a unit ticket's star is computed from its leans (a label); a unit's star is its best skill star, display only; a
// Material keeps an inherent star and the pull ladder, its Type leans price the forge's Type by strength.
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, openBeds } from './unlock-helpers';
import { P, choices, newGame, step } from '../src/engine';
import {
  dealMaterialLeans, dealUnitLeans, forgePreview, leanText, levelStarCap, newMaterial, newMerc, newTicket, rollCurve, rollLeans, starCurve,
  ticketValue, typeCost, unitStar, unitTicketStar, unknownValue,
} from '../src/engine/roster';
import { claimRungs, makeBuilding, rungAt, rungFor } from '../src/engine/base';
import { autoPick } from '../src/cli/policy';
import { renderScreen } from '../src/cli/screen';
import { recruitRequest } from '../src/engine/text';
import { seedRng } from '../src/engine/rng';
import { clone } from '../src/engine/util';
import type { GameState, Lean, LeanResult, Merc } from '../src/engine/types';
import { BATTLE_SKILLS, type SkillName } from '../src/engine/data';

const G = (name: string, star?: number): Lean => ({ group: 'Skill', name, ...(star != null ? { star } : {}), strength: 'guaranteed' });
const plan = (s: GameState, name: GameState['screen']['name']): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, from: 'base' }; return x; };

describe('D-0464 item 1, D-0466 item 3: the one fixed curve and the floor', () => {
  it('a Guaranteed 4★ lean rolls 4★ 64%, 4½★ 26%, 5★ 10% at q 0.4 (stars below removed, the rest renormalized)', () => {
    expect(P.tickets.curveQ).toBe(0.4);
    const c = starCurve(4);
    expect(c.map(x => x[0])).toEqual([4, 4.5, 5]);
    expect(c[0]![1]).toBeCloseTo(1 / 1.56, 6); // 64.1%
    expect(c[1]![1]).toBeCloseTo(0.4 / 1.56, 6); // 25.6%
    expect(c[2]![1]).toBeCloseTo(0.16 / 1.56, 6); // 10.3%
    expect(Math.round(c[0]![1] * 100)).toBe(64); expect(Math.round(c[1]![1] * 100)).toBe(26); expect(Math.round(c[2]![1] * 100)).toBe(10);
    // rolled: 20,000 draws land within a point of the odds, never below the floor
    const r = seedRng(7), n = 20000, got: Record<number, number> = {};
    for (let i = 0; i < n; i++) { const x = rollCurve(r, 4); got[x] = (got[x] ?? 0) + 1; }
    expect(Object.keys(got).map(Number).sort()).toEqual([4, 4.5, 5]);
    for (const [x, p] of c) expect(Math.abs(got[x]! / n - p)).toBeLessThan(0.01);
  });
  it('with no floor the curve is q^steps over 1½★ to 5★; a cap piles the stars above onto it; a floor above the cap is the cap', () => {
    const c = starCurve();
    expect(c.map(x => x[0])).toEqual([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]);
    for (let i = 1; i < c.length; i++) expect(c[i]![1] / c[i - 1]![1]).toBeCloseTo(0.4, 9);
    const capped = starCurve(1, 2.5, 1);
    expect(capped.map(x => x[0])).toEqual([1, 1.5, 2, 2.5]);
    expect(capped.reduce((a, x) => a + x[1], 0)).toBeCloseTo(1, 9);
    expect(starCurve(4, 3, 1)).toEqual([[3, 1]]);
  });
  it('a unit\'s skill lean that applies is held at its floor or above, with its natural tail (never pinned at the floor)', () => {
    const s = newGame({ seed: 4 }), at: number[] = [];
    for (let i = 0; i < 1500; i++) at.push(newMerc(s, { leans: [G('Doctor', 4)] }).skills.Doctor!.star);
    expect(Math.min(...at)).toBe(4);
    const share = (x: number): number => at.filter(v => v === x).length / at.length;
    expect(Math.abs(share(4) - 0.641)).toBeLessThan(0.04);
    expect(Math.abs(share(4.5) - 0.256)).toBeLessThan(0.04);
    expect(Math.abs(share(5) - 0.103)).toBeLessThan(0.03);
  });
});

describe('D-0466 item 2: strengths', () => {
  it('Guaranteed always applies, Probably about 75%, Maybe about 40% (P.tickets.strength)', () => {
    expect(P.tickets.strength).toEqual({ guaranteed: 1, nearSure: 0.99, veryLikely: 0.95, likely: 0.8, probably: 0.75, maybe: 0.4 }); // D-0946, D-1068: Likely, Very likely and Near sure given only
    const r = seedRng(11), n = 8000, hit = { guaranteed: 0, nearSure: 0, veryLikely: 0, likely: 0, probably: 0, maybe: 0 };
    for (let i = 0; i < n; i++) for (const l of rollLeans(r, (['guaranteed', 'probably', 'maybe'] as const).map(strength => ({ group: 'Trait', kind: 'gender', name: 'man', strength })))) if (l.hit) hit[l.strength]++;
    expect(hit.guaranteed).toBe(n);
    expect(Math.abs(hit.probably / n - 0.75)).toBeLessThan(0.02);
    expect(Math.abs(hit.maybe / n - 0.4)).toBeLessThan(0.02);
  });
  it('a lean that misses does not apply; one that applies sets its trait (race, gender, body)', () => {
    const s = newGame({ seed: 6 });
    for (let i = 0; i < 200; i++) {
      const leans: Lean[] = [{ group: 'Trait', kind: 'race', name: 'wolfkin', strength: 'maybe' }, { group: 'Trait', kind: 'gender', name: 'woman', strength: 'guaranteed' }, { group: 'Trait', kind: 'body', name: 'Strong', strength: 'probably' }];
      const m = newMerc(s, { leans }), res = m.leans!;
      expect(res.map(l => l.name)).toEqual(leans.map(l => l.name));
      expect(m.traits.find(t => t.kind === 'gender')!.name).toBe('woman');
      if (res[0]!.hit) expect(m.traits.find(t => t.kind === 'race')!.name).toBe('wolfkin');
      if (res[2]!.hit) expect(m.traits.some(t => t.kind === 'body' && t.name === 'Strong')).toBe(true);
      expect(m.traits.filter(t => t.kind === 'body' && (t.name === 'Strong' || t.name === 'Weak')).length).toBeLessThanOrEqual(1);
    }
  });
});

describe('D-0466 item 4: the ticket star, the budget and the value', () => {
  it('a unit ticket\'s star: the best starred lean\'s 1 + (★ − 1) × chance, + ½★ per further strong lean, rounded down to a half, 1★ to 5★', () => {
    expect(unitTicketStar([])).toBe(1);
    expect(unitTicketStar([G('Doctor', 4)])).toBe(4);
    expect(unitTicketStar([G('Doctor', 4), { group: 'Skill', name: 'Melee', star: 3, strength: 'probably' }])).toBe(4.5);
    expect(unitTicketStar([{ group: 'Skill', name: 'Doctor', star: 2, strength: 'maybe' }])).toBe(1); // 1.4
    expect(unitTicketStar([{ group: 'Skill', name: 'Doctor', star: 3, strength: 'probably' }])).toBe(2.5); // 2.5
    expect(unitTicketStar([G('Doctor', 5), G('Lore', 4), { group: 'Trait', kind: 'race', name: 'elf', strength: 'guaranteed' }])).toBe(5);
    expect(unitTicketStar([{ group: 'Trait', kind: 'race', name: 'elf', strength: 'guaranteed' }, { group: 'Trait', kind: 'gender', name: 'man', strength: 'maybe' }])).toBe(1.5);
  });
  it('a plain 1★ unit ticket has no leans (item 7); the budget grows with the quality; a Material\'s star is inherent', () => {
    const s = newGame({ seed: 9 });
    expect(dealUnitLeans(s.rng, 1)).toEqual([]);
    const mean = (q: number): number => { let n = 0; for (let i = 0; i < 400; i++) n += dealUnitLeans(s.rng, q).length; return n / 400; };
    const lo = mean(1.5), mid = mean(3), hi = mean(5);
    expect(lo).toBeLessThan(mid); expect(mid).toBeLessThan(hi);
    for (let i = 0; i < 100; i++) {
      const t = newTicket(s, 'material', 3, 8, 'quest');
      expect(t.star).toBe(3);
      for (const l of t.leans) if (l.star != null) expect(l.star).toBeLessThanOrEqual(levelStarCap(8));
      const u = newTicket(s, 'recruit', 3, 1, 'inn');
      expect(u.star).toBe(unitTicketStar(u.leans));
      expect(u.leans.filter(l => l.group === 'Skill' && ['Melee', 'Ranged', 'Magic', 'Spirit'].includes(l.name)).length).toBeLessThanOrEqual(1); // D-0556: one combat skill
      expect(new Set(u.leans.map(l => l.name)).size).toBe(u.leans.length);
    }
  });
  it.skip('a ticket\'s value is built from its leans: a plain one R(1★), a Guaranteed 3★ lean R(3★), a Probably one less, a Material from its inherent star', () => {
    const t = (leans: Lean[], kind: 'recruit' | 'material' = 'recruit', star = 1) => ticketValue({ kind, star, level: 4, leans });
    expect(t([])).toBe(unknownValue(1, 4));
    expect(t([G('Doctor', 3)])).toBe(unknownValue(3, 4));
    expect(t([{ group: 'Skill', name: 'Doctor', star: 3, strength: 'probably' }])).toBeLessThan(t([G('Doctor', 3)]));
    expect(t([G('Doctor', 3), G('Lore', 2)])).toBeGreaterThan(t([G('Doctor', 3)]));
    expect(t([], 'material', 3)).toBe(unknownValue(3, 4));
    expect(ticketValue({ kind: 'captive', star: 1, level: 4, leans: [] })).toBe(Math.round(unknownValue(1, 4) * P.captives.sell.mult));
  });
});

describe('D-0466: every ticket\'s leans appear in the reveal as given (engine first, D-0467)', () => {
  it('recruits, captives and Materials: the met unit and the Material carry the ticket\'s leans in order with their rolls; the event names each', () => {
    let s = plan(newGame({ seed: 12 }), 'unknowns');
    s.base.buildings.Forge = forgeBuilding(9);
    const ts = [newTicket(s, 'recruit', 4, 1, 'inn'), newTicket(s, 'captive', 3.5, 3, 'quest'), newTicket(s, 'recruit', 5, 1, 'market'), newTicket(s, 'material', 4, 12, 'quest')];
    for (const t of ts) expect(t.leans.length).toBeGreaterThan(0);
    s.roster.tickets.push(...ts);
    const r = step(s, { t: 'reveal', ticket: 'all' });
    s = r.state;
    const reveals = r.events.filter(e => e.t === 'reveal');
    expect(reveals).toHaveLength(4);
    ts.forEach((t, i) => { for (const l of t.leans) expect(reveals[i]!.text).toContain(leanText(l)); });
    const units = s.roster.met;
    for (const [i, m] of units.entries()) {
      const t = ts.filter(x => x.kind !== 'material')[i]!;
      expect(m.leans!.map(({ hit: _h, got: _g, ...l }) => l)).toEqual(t.leans);
      for (const l of m.leans!) if (l.hit && l.group === 'Skill') expect(m.skills[l.name as SkillName]!.star).toBeGreaterThanOrEqual(l.star!);
    }
    const g = s.roster.materials[0]!;
    expect(g.leans.map(({ hit: _h, got: _g, ...l }) => l)).toEqual(ts[3]!.leans);
    expect(g.star).toBeGreaterThanOrEqual(ts[3]!.star); // the Material's ladder climbs its inherent star, never below
  });
  it('the CLI lists every Unknown\'s leans with their strengths next to the flavor line, and the met Stranger\'s leans with their rolls', () => {
    let s = plan(newGame({ seed: 13 }), 'unknowns');
    const t = newTicket(s, 'recruit', 1, 1, 'inn', [G('Doctor', 4), { group: 'Skill', name: 'Melee', star: 3, strength: 'probably' }, { group: 'Trait', kind: 'gender', name: 'man', strength: 'guaranteed' }, { group: 'Trait', kind: 'race', name: 'wolfkin', strength: 'guaranteed' }]);
    s.roster.tickets.push(t);
    const text = renderScreen(s, choices(s));
    expect(text).toContain('leans: ● Guaranteed 4★ Doctor 🩺 · ◕ Probably 3★ Melee ⚔️ · ● Guaranteed man ♂️ · ● Guaranteed Wolfkin 🐺'); // X2 (D-0821: a race lean by its game name): the strength glyph and the icon glyph beside the words
    expect(text).toContain(t.text);
    s = step(s, { t: 'reveal', ticket: t.id }).state;
    const after = renderScreen(s, choices(s)), m = s.roster.met[0]!;
    expect(after).toMatch(/Leans: ● Guaranteed 4★ Doctor 🩺: yes, (4|4½|5)★/);
    expect(after).toContain('Guaranteed Wolfkin 🐺: yes');
    expect(m.traits.find(x => x.kind === 'race')!.name).toBe('wolfkin');
  });
  it('a promised lean counts toward the cap: at most one combat-skill lean per ticket (D-0556), and every Guaranteed lean is held at the reveal', () => {
    const s = plan(newGame({ seed: 16 }), 'unknowns');
    const isB = (l: Lean): boolean => l.group === 'Skill' && (BATTLE_SKILLS as readonly string[]).includes(l.name);
    let x = s;
    for (let i = 0; i < 60; i++) {
      const t = newTicket(x, 'recruit', 4.5, 1, 'market', [i % 2 ? G('Melee', 4) : G('Doctor', 4)]);
      expect(t.leans.filter(isB).length).toBeLessThanOrEqual(1);
      x.roster.tickets.push(t);
    }
    const ts = [...x.roster.tickets];
    x = step(x, { t: 'reveal', ticket: 'all' }).state;
    expect(x.roster.met).toHaveLength(ts.length);
    for (const m of x.roster.met) {
      for (const l of m.leans ?? []) {
        if (l.strength === 'guaranteed') expect(l.hit).toBe(true);
        if (l.hit && l.group === 'Skill') expect(m.skills[l.name as SkillName]).toBeTruthy();
        if (l.hit && isB(l)) expect(m.battle.some(b => b.skill === l.name)).toBe(true);
      }
    }
  });
  it('the AI is given the leans that applied as facts: the reveal call\'s known skills and fighting styles, outside its deal', () => {
    const s = newGame({ seed: 14 });
    const m = newMerc(s, { leans: [G('Doctor', 3), G('Ranged', 3)] });
    s.roster.met.push(m);
    s.ai.requests = [];
    recruitRequest(s, m, false);
    const req = s.ai.requests.find(r => r.kind === 'recruit')!;
    if (req.kind !== 'recruit') throw new Error('no request');
    expect(req.known).toContain('Doctor');
    expect(req.fights).toEqual(['Ranged']);
    expect(req.work.deal).not.toContain('Doctor');
    expect(req.battle.deal).not.toContain('Ranged');
  });
});

describe('D-0464 item 2: a unit\'s star is a readout of its skills, never an input', () => {
  it('the star is the best skill star; changing a skill changes it', () => {
    const s = newGame({ seed: 15 }), m = newMerc(s);
    expect(unitStar(m)).toBe(Math.max(...Object.values(m.skills).map(k => k!.star)));
    m.skills.Lore = { star: 5, level: 1, xp: 0 };
    expect(unitStar(m)).toBe(5);
  });
  it('a stale star field on every unit changes nothing: 6 weeks of the auto-player play out the same', () => {
    const run = (perturb: boolean): GameState => {
      let s = newGame({ seed: 16 });
      const poke = (x: GameState): void => { if (perturb) for (const u of [...x.roster.mercs, ...x.roster.met, ...x.roster.pens, ...x.roster.thralls]) (u as Merc & { star?: number }).star = 5; };
      for (let i = 0; i < 3000 && s.week <= 6; i++) {
        poke(s);
        const c = autoPick(s, choices(s));
        if (!c) break;
        s = step(s, c.cmd).state;
      }
      return s;
    };
    const strip = (s: GameState): unknown => JSON.parse(JSON.stringify(s, (k, v) => (k === 'star' && v === 5 ? undefined : v)));
    const a = run(false), b = run(true);
    expect(b.week).toBe(a.week);
    expect(strip(b)).toEqual(strip(a));
  });
});

describe('D-0466 items 5, 8: Materials', () => {
  it('a Type lean prices the forge\'s Type by strength: Guaranteed free, Probably cheap, Maybe dearer, none the full half star', () => {
    const lean = (strength: 'guaranteed' | 'probably' | 'maybe'): LeanResult => ({ group: 'Trait', kind: 'Type', name: 'Tool', strength, hit: true });
    const g = { leans: [lean('probably')] };
    expect(typeCost({ leans: [lean('guaranteed')] }, 'Tool')).toBe(0);
    expect(typeCost(g, 'Tool')).toBeCloseTo(P.forge.offType * 0.25, 9);
    expect(typeCost({ leans: [lean('maybe')] }, 'Tool')).toBeCloseTo(P.forge.offType * 0.6, 9);
    expect(typeCost(g, 'Decor')).toBe(P.forge.offType);
    // the forge preview: the Type's cost line and the expected Craftsmanship follow the strength
    const s = newGame({ seed: 17 });
    s.base.buildings.Forge = forgeBuilding(9); s.gold = 5000;
    const mat = newMaterial(s, 3, 9, 'x', [{ group: 'Trait', kind: 'Type', name: 'Tool', strength: 'probably' }]);
    s.roster.materials.push(mat);
    for (const m of s.roster.mercs) for (const k of ['Smithing', 'Crafting', 'Artistry', 'Tailoring', 'Lore', 'Cooking', 'Alchemy', 'Doctor'] as SkillName[]) m.skills[k] = { star: 3, level: 9, xp: 0 };
    const at = (type: 'Tool' | 'Decor'): number => forgePreview(s, { material: mat.id, type, skill: null, stars: 1 }, 99)!.expected; // D-0802: the Forge's work meets the need
    expect(at('Tool')).toBeCloseTo(mat.star - P.forge.offType * 0.25, 9); // from the Material's own base star (its reveal may climb the 3)
    expect(at('Decor')).toBeCloseTo(mat.star - P.forge.offType, 9);
    expect(forgePreview(s, { material: mat.id, type: 'Tool', skill: null, stars: 1 })!.lines[0]!.label).toContain('Probably Type lean');
  });
  it('a found-quality lean that applies is a found quality at its floor or above, capped by the level; the Material ladder climbs only the base star', () => {
    const s = newGame({ seed: 18 });
    let climbed = 0;
    for (let i = 0; i < 300; i++) {
      const g = newMaterial(s, 2, 20, 'x', [{ group: 'Element', name: 'Fire', star: 3, strength: 'guaranteed' }, { group: 'Trait', kind: 'Type', name: 'Tool', strength: 'maybe' }]);
      expect(g.qualities.find(q => q.group === 'Element')!.value).toBe('Fire');
      expect(g.qualities.find(q => q.group === 'Element')!.star).toBeGreaterThanOrEqual(3);
      expect(g.leans[1]).toMatchObject({ name: 'Tool', strength: 'maybe' }); // kept for the forge, unchanged
      if (g.star > 2) climbed++;
      expect(g.star).toBeGreaterThanOrEqual(2);
    }
    expect(climbed).toBeGreaterThan(50);
    const low = newMaterial(s, 2, 3, 'x', [{ group: 'Style', name: 'Tribal', star: 4, strength: 'guaranteed' }]);
    expect(low.qualities.find(q => q.group === 'Style')!.star).toBe(levelStarCap(3));
  });
  it('a Material ticket\'s leans come from its inherent star\'s budget: at most two of each group', () => {
    const r = seedRng(19);
    for (let i = 0; i < 300; i++) {
      const ls = dealMaterialLeans(r, 1 + (i % 9) * 0.5, 3);
      expect(ls.filter(l => l.kind === 'Type').length).toBeLessThanOrEqual(2);
      expect(ls.filter(l => l.group === 'Skill').length).toBeLessThanOrEqual(2);
      expect(ls.filter(l => l.star != null).length).toBeLessThanOrEqual(2);
      for (const l of ls.filter(x => x.group === 'Skill')) expect(l.star).toBeUndefined();
    }
  });
});

describe('determinism and saves', () => {
  it('the same seed deals and reveals the same tickets', () => {
    const make = (): unknown => {
      const s = plan(newGame({ seed: 20 }), 'unknowns');
      s.roster.tickets.push(...[1.5, 3, 4.5].map(q => newTicket(s, 'recruit', q, 2, 'inn')));
      return step(s, { t: 'reveal', ticket: 'all' }).state;
    };
    expect(JSON.stringify(make())).toBe(JSON.stringify(make()));
  });
  it('no JSON floats in a played state\'s leans and tickets: stars in half steps, strengths as words', () => {
    let s = newGame({ seed: 21 });
    for (let i = 0; i < 2500 && s.week <= 10; i++) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
    s.roster.tickets.push(...[1.5, 3, 4.5].map(q => newTicket(s, 'captive', q, 5, 'market')), newTicket(s, 'material', 3.5, 12, 'quest'));
    const bad: string[] = [];
    const walk = (x: unknown, path: string, inLean: boolean): void => {
      if (typeof x === 'number') { if (inLean && !Number.isInteger(x * 2)) bad.push(`${path}=${x}`); return; }
      if (!x || typeof x !== 'object') return;
      for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`, inLean || k === 'leans' || (k === 'star' && path.includes('tickets')));
    };
    const json = JSON.parse(JSON.stringify(s));
    walk(json, 's', false);
    for (const t of json.roster.tickets) walk(t.star, 'ticket.star', true);
    expect(bad).toEqual([]);
    expect(JSON.stringify(json.roster.tickets)).toMatch(/"strength":"(guaranteed|probably|maybe)"/);
  });
});

describe('D-0464 item 6, D-0466: the starters and the Prestige prize', () => {
  it('a recruit prize promises the rung\'s star as a Guaranteed skill lean, so its computed star is at least the rung\'s', () => {
    const s = newGame({ seed: 22 });
    s.base.prestige.held = rungAt(0);
    claimRungs(s, []);
    const t = s.roster.tickets.at(-1)!, r = rungFor(s, 0);
    expect(t.from).toBe('prestige');
    expect(t.leans[0]).toMatchObject({ group: 'Skill', star: r.star, strength: 'guaranteed' });
    expect(t.star).toBeGreaterThanOrEqual(r.star);
  });
});
