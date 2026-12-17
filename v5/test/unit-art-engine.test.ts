// D-1211, D-1212, D-1215, D-1216 (docs/design/unit-redraw.md sections 2 and 3): the art deal at recruit (body, height, bulge, fur, job),
// the Body type and the height's Tall and Short, the player's edits, and the regenerate's new art waiting for Keep new / Keep old.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { artTable, dealBody, newMerc, sizeTrait } from '../src/engine/roster';
import { BODY_TYPES, bodyWeights } from '../src/engine/roster/body';
import { seedRng } from '../src/engine/rng';
import type { ArtSet, EditField, GameState, Merc, UnitLook } from '../src/engine/types';
import { bodyTypesFor } from '../src/engine/roster';

const deals = (race: string, gender: string, n = 4000) => Array.from({ length: n }, (_, i) => dealBody(42, `m${i}`, race, gender)!);
const traitOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';
const units = (n: number, seed = 5): { s: GameState; ms: Merc[] } => {
  const s = newGame({ seed }), rng = seedRng(seed * 7 + 1);
  return { s, ms: Array.from({ length: n }, (_, i) => newMerc(s, { rng, id: `m${900 + i}`, thrall: i % 5 === 0 })) };
};

describe('D-1211, D-1216: the art deal at recruit', () => {
  it('is fixed per seed and id, and never draws from s.rng', () => {
    const s = newGame({ seed: 3 }), before = [...s.rng];
    expect(dealBody(s.seed, 'm7', 'orc', 'man')).toEqual(dealBody(s.seed, 'm7', 'orc', 'man'));
    expect(s.rng).toEqual(before);
    expect(new Set(deals('orc', 'man', 50).map(d => `${d.body}${d.heightCm}`)).size).toBeGreaterThan(5);
  });
  it('the body follows the table quota (within 3 points over 4,000 deals); the height is a row of that body; women never bulge', () => {
    for (const [race, gender] of [['orc', 'man'], ['catfolk', 'woman'], ['northerner', 'man']] as const) {
      const t = artTable(race, gender)!, ds = deals(race, gender), w = bodyWeights(t, gender), total = Object.values(w).reduce((a, x) => a + x, 0);
      for (const [b, n] of Object.entries(w)) expect(Math.abs(ds.filter(d => d.body === b).length / ds.length - n / total), `${race} ${gender} ${b}`).toBeLessThan(0.03);
      for (const d of ds) {
        const rows = t.heights.filter(h => h[1] === d.body);
        expect((rows.length ? rows : t.heights).some(h => h[0] === d.heightCm)).toBe(true);
      }
      if (gender === 'woman') expect(ds.some(d => d.bulge || d.fur)).toBe(false);
    }
  });
  it('D-1103 point 1342: every body type of the gender is dealt, one the table has no quota for rarely (slender and lean orc men)', () => {
    for (const race of ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc', 'catfolk', 'wolfkin', 'dragonkin']) for (const gender of ['man', 'woman']) {
      const t = artTable(race, gender); if (!t) continue;
      const got = new Set(deals(race, gender, 3000).map(d => d.body));
      for (const b of BODY_TYPES[gender]!) expect(got.has(b), `${race} ${gender} ${b}`).toBe(true);
    }
    const orc = deals('orc', 'man', 4000), slender = orc.filter(d => d.body === 'slender').length / orc.length;
    expect(slender).toBeGreaterThan(0.005); expect(slender).toBeLessThan(0.05);
    // point 1343 (the designer: "chubby should be rare"): no table has a chubby quota, so every race's men deal it at the floor, about 2%
    for (const race of ['northerner', 'orc', 'elf', 'wolfkin']) { const ds = deals(race, 'man', 4000), c = ds.filter(d => d.body === 'chubby').length / ds.length; expect(c, race).toBeGreaterThan(0.005); expect(c, race).toBeLessThan(0.04); }
    expect(deals('orc', 'woman', 2000).some(d => d.body === 'chubby')).toBe(false);
  });
  it('fur comes from the race: dragonkin men scales, wolfkin and catfolk men furry or ears, everyone else none', () => {
    expect(deals('dragonkin', 'man', 200).every(d => d.fur === 'scales')).toBe(true);
    expect(deals('wolfkin', 'man', 200).every(d => d.fur === 'furry')).toBe(true); // the wolfkin men's table is all furry
    const cat = deals('catfolk', 'man');
    expect(cat.every(d => d.fur === 'furry' || d.fur === 'ears')).toBe(true);
    expect(cat.filter(d => d.fur === 'ears').length).toBeGreaterThan(0);
    for (const race of ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc']) expect(deals(race, 'man', 200).some(d => d.fur), race).toBe(false);
  });
  it('D-0838: a large bulge only on bara, musclegut, bear, chubby (about a third; chubby point 1343) or hunk men (2 of the table\'s hunks)', () => {
    for (const race of ['northerner', 'orc', 'dragonkin', 'elf']) {
      const ds = deals(race, 'man'), t = artTable(race, 'man')!;
      expect(ds.filter(d => d.bulge).every(d => ['bara', 'musclegut', 'bear', 'chubby', 'hunk'].includes(d.body))).toBe(true);
      const big = ds.filter(d => ['bara', 'musclegut', 'bear', 'chubby'].includes(d.body));
      expect(Math.abs(big.filter(d => d.bulge).length / big.length - 1 / 3)).toBeLessThan(0.06);
      const hunks = ds.filter(d => d.body === 'hunk');
      expect(Math.abs(hunks.filter(d => d.bulge).length / hunks.length - Math.min(1, 2 / t.hunks))).toBeLessThan(0.06);
    }
  });
});

describe('D-1212: Body type, Tall and Short; Fat and Skinny gone', () => {
  it('newMerc stores body, height and job, adds the Body type, and Tall or Short only at the fifths', () => {
    const { ms } = units(150);
    for (const m of ms) {
      const t = artTable(traitOf(m, 'race'), traitOf(m, 'gender'))!;
      expect(m.body && m.heightCm && m.job).toBeTruthy();
      expect(m.heightCm!).toBeGreaterThanOrEqual(t.minCm);
      expect(m.heightCm!).toBeLessThanOrEqual(t.maxCm);
      expect(traitOf(m, 'build')).toBe(m.body!.charAt(0).toUpperCase() + m.body!.slice(1));
      const size = m.traits.filter(x => x.kind === 'body' && (x.name === 'Tall' || x.name === 'Short')).map(x => x.name);
      expect(size).toEqual(m.heightCm! >= t.tallCm ? ['Tall'] : m.heightCm! <= t.shortCm ? ['Short'] : []);
      expect(m.traits.some(x => x.name === 'Fat' || x.name === 'Skinny')).toBe(false);
    }
    expect(ms.some(m => m.traits.some(x => x.name === 'Tall'))).toBe(true);
    expect(ms.some(m => m.traits.some(x => x.name === 'Short'))).toBe(true);
  });
  it('sizeTrait reads the race and gender\'s cutoffs', () => {
    const t = artTable('elf', 'woman')!;
    expect(sizeTrait('elf', 'woman', t.tallCm)).toBe('Tall');
    expect(sizeTrait('elf', 'woman', t.shortCm)).toBe('Short');
    expect(sizeTrait('elf', 'woman', t.shortCm + 1)).toBe(t.shortCm + 1 >= t.tallCm ? 'Tall' : null);
  });
});

describe('D-1216: edits are stored as typed, no AI call', () => {
  const edit = (s: GameState, merc: string, field: EditField, value: string) => step(s, { t: 'edit', merc, field, value });
  it('name: trimmed, 1 to 24 letters', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[0]!;
    expect(edit(s, m.id, 'name', '  Brakka Stone ').state.roster.mercs[0]!.name).toBe('Brakka Stone');
    expect(edit(s, m.id, 'name', '   ').events.some(e => e.t === 'error')).toBe(true);
    expect(edit(s, m.id, 'name', 'x'.repeat(25)).events.some(e => e.t === 'error')).toBe(true);
    expect(edit(s, 'm999', 'name', 'Nobody').events.some(e => e.t === 'error')).toBe(true);
  });
  it('height: clamped to the table, Tall and Short follow it', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[1]!, t = artTable(traitOf(m, 'race'), traitOf(m, 'gender'))!;
    const tall = edit(s, m.id, 'height', '400').state.roster.mercs[1]!;
    expect(tall.heightCm).toBe(t.maxCm);
    expect(tall.traits.filter(x => x.name === 'Tall' || x.name === 'Short').map(x => x.name)).toEqual(['Tall']);
    const short = edit(s, m.id, 'height', '20').state.roster.mercs[1]!;
    expect(short.heightCm).toBe(t.minCm);
    expect(short.traits.filter(x => x.name === 'Tall' || x.name === 'Short').map(x => x.name)).toEqual(['Short']);
    const mid = edit(s, m.id, 'height', String(t.shortCm + 1)).state.roster.mercs[1]!;
    if (t.shortCm + 1 < t.tallCm) expect(mid.traits.some(x => x.name === 'Tall' || x.name === 'Short')).toBe(false);
    expect(edit(s, m.id, 'height', 'tall').events.some(e => e.t === 'error')).toBe(true);
  });
  it('archetype: one or two known names; persona and bio untouched', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[2]!;
    const after = edit(s, m.id, 'archetype', 'sweetheart, team mom/dad').state.roster.mercs[2]!;
    expect(after.archetypes).toEqual(['sweetheart', traitOf(m, 'gender') === 'woman' ? 'team mom' : 'team dad']);
    expect(after.persona).toBe(m.persona);
    expect(after.backstory).toBe(m.backstory);
    expect(edit(s, m.id, 'archetype', 'space pirate').events.some(e => e.t === 'error')).toBe(true);
    expect(edit(s, m.id, 'archetype', 'sweetheart, team dad, sweetheart').events.some(e => e.t === 'error')).toBe(true);
  });
  it('lore: trimmed, at most 1200 letters (D-1103 point 1396; was 600, point 1241; was 300); empty clears it; the bio holds 1200 too (point 1477, was 600)', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[0]!;
    const a = edit(s, m.id, 'lore', `  ${'a'.repeat(1300)} `).state;
    expect(a.roster.mercs[0]!.lore).toBe('a'.repeat(1200));
    expect(edit(s, m.id, 'bio', 'b'.repeat(1300)).state.roster.mercs[0]!.backstory).toBe('b'.repeat(1200));
    expect(edit(a, m.id, 'lore', '').state.roster.mercs[0]!.lore).toBeUndefined();
  });
  it('D-1103 point 1397: the splash pose line holds 1200 letters, every other look line 600', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[0]!;
    const a = edit(s, m.id, 'lookPose', 'p'.repeat(1300)).state, b = edit(a, m.id, 'lookClothes', 'c'.repeat(700)).state;
    expect(b.roster.mercs[0]!.lookEdits?.pose).toBe('p'.repeat(1200));
    expect(b.roster.mercs[0]!.lookEdits?.clothes).toBe('c'.repeat(600));
  });
  it('D-1103 point 1002: body type from its race and gender\'s list; the trait and the stored body follow', () => {
    const s = newGame({ seed: 9 }), m = s.roster.mercs[0]!, list = bodyTypesFor(m), other = list.find(b => b !== traitOf(m, 'build'))!;
    expect(list.length).toBeGreaterThan(1);
    const after = edit(s, m.id, 'body', other.toLowerCase()).state.roster.mercs[0]!;
    expect(after.traits.filter(t => t.kind === 'build').map(t => t.name)).toEqual([other]);
    expect(after.body).toBe(other.toLowerCase());
    expect(edit(s, m.id, 'body', 'Blob').events.some(e => e.t === 'error')).toBe(true);
  });
  it('D-1103 point 1002: background from the list (its old shown-as goes); its shown-as and the style\'s set and clear', () => {
    const s = newGame({ seed: 9 }), i = s.roster.mercs.findIndex(x => x.traits.some(t => t.kind === 'style'))!, m = s.roster.mercs[i]!;
    let a = edit(s, m.id, 'backgroundShown', 'Jester').state;
    expect(a.roster.mercs[i]!.traits.find(t => t.kind === 'background')!.skin).toBe('Jester');
    a = edit(a, m.id, 'background', 'sailor').state;
    expect(a.roster.mercs[i]!.traits.find(t => t.kind === 'background')).toEqual({ kind: 'background', name: 'Sailor' });
    expect(edit(a, m.id, 'background', 'Astronaut').events.some(e => e.t === 'error')).toBe(true);
    a = edit(a, m.id, 'styleShown', 'twin hooked swords').state;
    expect(a.roster.mercs[i]!.traits.find(t => t.kind === 'style')!.skin).toBe('twin hooked swords');
    expect(edit(a, m.id, 'styleShown', '').state.roster.mercs[i]!.traits.find(t => t.kind === 'style')!.skin).toBeUndefined();
    expect(edit(a, m.id, 'styleShown', 'x'.repeat(41)).events.some(e => e.t === 'error')).toBe(true);
  });
});

describe('D-1215: the new art waits for Keep new / Keep old', () => {
  const look: UnitLook = { seed: 1, look: { look: 'a', clothes: 'b', gear: 'c', colours: [] }, sources: {}, spec: {} };
  const art = (base: string): ArtSet => ({ base, drawnCm: 180, week: 1, checks: { ok: true, flags: [] }, costUsd: 0.06 });
  const drawn = (): GameState => {
    const s0 = newGame({ seed: 4 }), id = s0.roster.mercs[0]!.id, s = step(s0, { t: 'artDrawn', merc: id, look, art: art('img/gen/x/u') }).state;
    return { ...s, screen: { name: 'merc', id, from: 'roster' } };
  };
  it('artDrawn sets artNew; the card lists the two keeps; a gone unit is ignored', () => {
    const s = drawn();
    expect(s.roster.mercs[0]!.artNew?.art.base).toBe('img/gen/x/u');
    expect(choices(s).filter(c => c.cmd.t === 'artKeep').map(c => c.label.replace(/: .*/, ''))).toEqual(['Keep new art', 'Keep old art']); // point 919: the label names the unit
    const gone = step(s, { t: 'artDrawn', merc: 'm999', look, art: art('y') });
    expect(gone.events.some(e => e.t === 'error')).toBe(false);
  });
  it('Keep new stores the look and the art; Keep old drops the new', () => {
    const s = drawn(), id = s.roster.mercs[0]!.id;
    const kept = step(s, { t: 'artKeep', merc: id, keep: 'new' }).state.roster.mercs[0]!;
    expect(kept.artSet?.base).toBe('img/gen/x/u');
    expect(kept.look).toEqual(look);
    expect(kept.artNew).toBeUndefined();
    const old = step(s, { t: 'artKeep', merc: id, keep: 'old' }).state.roster.mercs[0]!;
    expect(old.artSet).toBeUndefined();
    expect(old.artNew).toBeUndefined();
    expect(choices({ ...s, roster: { ...s.roster, mercs: [kept, ...s.roster.mercs.slice(1)] } }).some(c => c.cmd.t === 'artKeep')).toBe(false);
  });
  it('a captive in the pens: its card lists the keeps too', () => {
    const s0 = newGame({ seed: 4 }), c = newMerc(s0, { captive: true, rng: seedRng(11), id: 'c77' });
    s0.roster.pens = [...(s0.roster.pens ?? []), c];
    const s: GameState = { ...step(s0, { t: 'artDrawn', merc: c.id, look, art: art('img/gen/c/u') }).state, screen: { name: 'merc', id: c.id, from: 'pens' } };
    expect(choices(s).filter(x => x.cmd.t === 'artKeep').length).toBe(2);
    expect(step(s, { t: 'artKeep', merc: c.id, keep: 'new' }).state.roster.pens!.find(x => x.id === c.id)!.artSet?.base).toBe('img/gen/c/u');
  });
});
