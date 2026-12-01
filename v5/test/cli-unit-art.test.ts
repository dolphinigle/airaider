// D-1215, D-1216 (docs/design/unit-art.md sections 2-3): the text UI's unit art: `edit`, `regen` (a stub regenerate: no OpenAI or
// image call) and `art <unit> new|old`, and the merc card's Body, Archetype, Lore, Look and Art lines.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { artTable, newMerc } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';
import type { ArtSet, GameState, Merc, UnitLook } from '../src/engine/types';
import { artCmd, editCmd, regenCmd, unitArg, type ArtTools } from '../src/cli/unitart';
import { renderScreen, textChoices } from '../src/cli/screen';

const traitOf = (m: Merc, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';
const run = <T>(f: (out: (l: string) => void) => T): { r: T; text: string } => { const lines: string[] = []; const r = f(l => lines.push(l)); return { r, text: lines.join('\n') }; };
const runAsync = async <T>(f: (out: (l: string) => void) => Promise<T>): Promise<{ r: T; text: string }> => { const lines: string[] = []; const r = await f(l => lines.push(l)); return { r, text: lines.join('\n') }; };
const card = (s: GameState): string => renderScreen(s, textChoices(s));

const LOOK: UnitLook = {
  seed: 7, look: { look: 'road-worn duelist', clothes: 'a red sash coat', gear: 'a curved sabre', colours: [{ name: 'oxblood', hex: '#6a1b1b', source: 1 }, { name: 'brass', hex: '#b5a642', source: 2 }, { name: 'ash grey', hex: '#8a8a8a', source: 'own' }] },
  sources: {}, spec: {},
};
const ART: ArtSet = { base: 'img/gen/m1-abc/u', drawnCm: 181, week: 0, checks: { ok: false, flags: ['walk touches its left edge'] }, costUsd: 0.0612 };
/** A stub regenerate: the step lines, then a canned result (no OpenAI, no image, no python). */
const stub = (calls: unknown[] = []): (() => Promise<ArtTools>) => async () => ({
  key: 'sk-test', missing: [],
  regenerate: async (input, o) => {
    calls.push(input);
    o.onStep?.(1, 11, 'Choosing ideas'); o.onStep?.(3, 11, 'Drawing splash and faces'); o.onStep?.(11, 11, 'Saving');
    return { look: LOOK, art: ART, run: '/tmp/gen/m1-abc', readSource: 'haiku' };
  },
});

describe('D-1216: cli edit (name, height, archetype, lore; no AI)', () => {
  it('each edit lands and the merc card shows it', () => {
    let s = newGame({ seed: 7 });
    const m = s.roster.mercs[0]!;
    let o = run(out => editCmd(s, ['m1', 'name', 'Brenna', 'Holt'], out)); s = o.r;
    expect(s.roster.mercs[0]!.name).toBe('Brenna Holt');
    expect(s.screen).toMatchObject({ name: 'merc', id: m.id });
    expect(o.text).toContain('Renamed to Brenna Holt.');
    o = run(out => editCmd(s, ['Brenna Holt', 'lore', 'Lost', 'a', 'bet', 'to', 'a', 'goat.'], out)); s = o.r;
    expect(o.text).toContain('  Lore: Lost a bet to a goat.');
    o = run(out => editCmd(s, ['1', 'archetype', 'rogue'], out)); s = o.r;
    expect(s.roster.mercs[0]!.archetypes).toEqual(['rogue']);
    expect(o.text).toContain('  Archetype: Rogue');
    const t = artTable(traitOf(m, 'race'), traitOf(m, 'gender'))!;
    o = run(out => editCmd(s, ['m1', 'height', String(t.minCm + 1)], out)); s = o.r;
    expect(o.text).toContain(`${t.minCm + 1} cm (Short), their people stand ${t.minCm} to ${t.maxCm} cm`);
    expect(o.text).toMatch(/Body: [A-Z][a-z]+ · /);
  });
  it('a height edit flips Tall and Short at the table cutoffs and clamps to the range', () => {
    let s = newGame({ seed: 7 });
    const m = s.roster.mercs[0]!, t = artTable(traitOf(m, 'race'), traitOf(m, 'gender'))!;
    const size = (x: GameState) => x.roster.mercs[0]!.traits.filter(k => k.name === 'Tall' || k.name === 'Short').map(k => k.name);
    s = run(out => editCmd(s, ['m1', 'height', String(t.tallCm)], out)).r; expect(size(s)).toEqual(['Tall']);
    if (t.tallCm - 1 > t.shortCm) { s = run(out => editCmd(s, ['m1', 'height', String(t.tallCm - 1)], out)).r; expect(size(s)).toEqual([]); }
    s = run(out => editCmd(s, ['m1', 'height', String(t.shortCm)], out)).r; expect(size(s)).toEqual(['Short']);
    s = run(out => editCmd(s, ['m1', 'height', String(t.shortCm + 1)], out)).r; expect(size(s)).not.toContain('Short');
    s = run(out => editCmd(s, ['m1', 'height', '999'], out)).r; expect(s.roster.mercs[0]!.heightCm).toBe(t.maxCm);
    const o = run(out => editCmd(s, ['m1', 'height', '999'], out));
    expect(o.text).toContain(`${t.maxCm} cm (Tall)`);
  });
  it('refusals print in plain words and change nothing', () => {
    const s = newGame({ seed: 7 });
    let o = run(out => editCmd(s, ['m1', 'name', ''], out)); expect(o.text).toContain('! A name is 1 to 24 letters.'); expect(o.r.roster.mercs[0]!.name).toBe(s.roster.mercs[0]!.name);
    o = run(out => editCmd(s, ['m1', 'archetype', 'teapot'], out)); expect(o.text).toContain('! No such archetype: teapot.');
    o = run(out => editCmd(s, ['m9', 'name', 'X'], out)); expect(o.text).toContain('! No unit "m9"'); expect(o.r).toBe(s);
    o = run(out => editCmd(s, ['m1', 'colour', 'red'], out)); expect(o.text).toContain('! edit <unit> name|height|archetype|lore');
  });
});

describe('D-1215: cli regen and art new|old', () => {
  it('regen prints its steps; the new art waits; `art new` keeps it and the Art line changes', async () => {
    let s = newGame({ seed: 7 });
    const m = s.roster.mercs[0]!, calls: unknown[] = [];
    const before = card({ ...s, screen: { name: 'merc', id: m.id, from: 'roster' } });
    expect(before).toMatch(/ {2}Art: shared set \S+/);
    expect(before).toContain('Redraw art: `regen m1`');
    const o = await runAsync(out => regenCmd(s, ['m1'], out, stub(calls))); s = o.r;
    expect(calls).toHaveLength(1);
    expect(o.text).toContain(`Redrawing ${m.name}: about 2 minutes, about $0.06`);
    expect(o.text).toContain('[1/11] Choosing ideas');
    expect(o.text).toContain('[3/11] Drawing splash and faces');
    expect(o.text).toContain('[11/11] Saving');
    expect(o.text).toContain('New art: img/gen/m1-abc/u (folder /tmp/gen/m1-abc) · cost $0.061 · Haiku read the height');
    expect(o.text).toContain('Checks: walk touches its left edge');
    expect(o.text).toContain('Type `art m1 new` to keep it or `art m1 old` to keep the old art.');
    expect(o.text).toContain('New art waiting: img/gen/m1-abc/u (checks: walk touches its left edge). Keep it with `art m1 new`, or `art m1 old`');
    expect(o.text).toMatch(/Keep new art/); // the card lists the choices
    expect(s.roster.mercs[0]!.artNew?.art).toEqual({ ...ART, week: s.week });
    expect(s.roster.mercs[0]!.artSet).toBeUndefined();

    const k = run(out => artCmd(s, ['m1', 'new'], out)); s = k.r;
    const mm = s.roster.mercs[0]!;
    expect(mm.artNew).toBeUndefined();
    expect(mm.artSet?.base).toBe('img/gen/m1-abc/u');
    expect(k.text).toContain(`${m.name} keeps the new art.`);
    expect(k.text).toContain(`  Art: own art img/gen/m1-abc/u (drawn at 181 cm, shown at ${mm.heightCm} cm; drawn in week ${s.week})`);
    expect(k.text).toContain('  Checks: walk touches its left edge');
    expect(k.text).toContain('  Look: road-worn duelist; wears a red sash coat; carries a curved sabre; colours oxblood, brass, ash grey');
    expect(k.text).not.toContain('New art waiting');
  });
  it('`art old` clears the waiting art and keeps the old', async () => {
    let s = newGame({ seed: 7 });
    s = (await runAsync(out => regenCmd(s, ['1'], out, stub()))).r;
    const k = run(out => artCmd(s, ['m1', 'old'], out)); s = k.r;
    expect(s.roster.mercs[0]!.artNew).toBeUndefined();
    expect(s.roster.mercs[0]!.artSet).toBeUndefined();
    expect(s.roster.mercs[0]!.look).toBeUndefined();
    expect(k.text).toMatch(/ {2}Art: shared set /);
    expect(run(out => artCmd(s, ['m1', 'new'], out)).text).toContain('! No new art waits');
  });
  it('is refused for a thrall; is off without its tools; a failed run keeps nothing', async () => {
    const s = newGame({ seed: 7 });
    const th = newMerc(s, { rng: seedRng(99), id: 'm901', thrall: true });
    s.roster.thralls.push(th);
    expect(unitArg(s, 'th1')).toBe(th);
    let o = await runAsync(out => regenCmd(s, ['th1'], out, stub()));
    expect(o.text).toContain(`! ${th.name} is a thrall: only a merc's art can be redrawn`);
    expect(o.r).toBe(s);
    expect(card({ ...s, screen: { name: 'merc', id: th.id, from: 'roster' } })).not.toContain('regen th1');
    o = await runAsync(out => regenCmd(s, ['m1'], out, async () => ({ key: null, missing: ['no OpenAI key', 'no claude CLI'], regenerate: async () => { throw new Error('not called'); } })));
    expect(o.text).toBe('Art drawing is off: no OpenAI key, no claude CLI.');
    o = await runAsync(out => regenCmd(s, ['m1'], out, async () => ({ key: 'k', missing: [], regenerate: async () => { throw new Error('The splash and faces could not be drawn (500)'); } })));
    expect(o.text).toContain('! The redraw failed: The splash and faces could not be drawn (500). Nothing was kept; you can try again.');
    expect(o.r).toBe(s);
  });
});
