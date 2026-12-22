// D-1215, D-1216 (docs/design/unit-redraw.md sections 2-3): the text UI's unit art: `edit`, `regen` (a stub regenerate: no OpenAI or
// image call) and `art <unit> new|old`, and the merc card's Body, Archetype, Lore, Look and Art lines.
import { describe, expect, it, vi } from 'vitest';
import { newGame } from '../src/engine';
import { artKey, artTable, newMerc } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';
import type { ArtSet, GameState, Merc, UnitLook } from '../src/engine/types';
import { artCmd, editCmd, regenCmd, unitArg, type ArtTools } from '../src/cli/unitart';
import type { RegenOpts } from '../server/unitart';
import { renderScreen, textChoices } from '../src/cli/screen';
import { artInput, thrallTrade } from '../src/unitart/input';
import { isBattleSkill, type SkillName } from '../src/engine/data';
import { renderWrite } from '../src/unitart/write';
import { dealSuggestions } from '../src/unitart/deal';

// The thrall here has no shared set, whatever sets are installed in public/img (the drawing runs keep adding them).
vi.mock('../src/cli/shared-art', async real => { const r = await real<typeof import('../src/cli/shared-art')>(); return { ...r, localSetBase: (m: Merc) => (m.thrall ? null : r.localSetBase(m)) }; });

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
const stub = (calls: unknown[] = [], opts: RegenOpts[] = []): (() => Promise<ArtTools>) => async () => ({
  key: 'sk-test', missing: [],
  regenerate: async (input, o) => {
    calls.push(input); opts.push(o);
    o.onStep?.(1, 11, 'Choosing ideas'); o.onStep?.(3, 11, 'Drawing splash and faces'); o.onStep?.(11, 11, 'Saving');
    // D-1103 point 1242: as the server does, a look part with no sprites to keep (no own sheet, no shared set) comes back splash-only
    const splashOnly = o.part === 'look' && !o.current && !o.set;
    return { look: LOOK, art: splashOnly ? { ...ART, splashOnly: true } : ART, run: '/tmp/gen/m1-abc', part: o.part ?? 'look', readSource: 'haiku' };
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
    expect(o.text).toContain('  Image generation instructions: Lost a bet to a goat.'); // D-1103 point 1039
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
    o = run(out => editCmd(s, ['m1', 'colour', 'red'], out)); expect(o.text).toContain('! edit <unit> name|ability|height|archetype|lore');
  });
});

describe('D-1215: cli regen and art new|old', () => {
  it('passes a selected Sunburst model and quality and rejects unknown picks before spending', async () => {
    const state = newGame({ seed: 7 }), opts: RegenOpts[] = [];
    await regenCmd(state, ['m1', 'look', '2.6', 'ultra'], () => {}, stub([], opts));
    expect(opts).toHaveLength(0);
    await regenCmd(state, ['m1', 'look', '2.6', 'high'], () => {}, stub([], opts));
    expect(opts[0]?.gen).toEqual({ provider: 'gpt', model: 'gpt-image-2.6-sunburst', quality: 'high' });
  });

  it('regen prints its steps; the new art waits; `art new` keeps it and the Art line changes', async () => {
    let s = newGame({ seed: 7 });
    const m = s.roster.mercs[0]!, calls: unknown[] = [];
    const before = card({ ...s, screen: { name: 'merc', id: m.id, from: 'roster' } });
    expect(before).toMatch(/ {2}Art: shared set \S+/);
    expect(before).toContain('Redraw: `regen m1 look` (look and splash, the shared sprites stay, about 1 minute, about $0.02), `regen m1 lookonly` (a new look into the lines above, no picture, about $0.002), `regen m1 sprites` (poses and sprites on the shared look, about 2 minutes, about $0.04), `regen m1 splash` (the splash from the written look, edits included, about 1 minute, about $0.02), `regen m1 poseonly` (new poses into the pose lines above, no picture, about $0.002) or `regen m1 sheet` (the sprites from the pose lines, edits included, about 2 minutes, about $0.04)'); // D-1103 points 1044, 1258
    const opts: RegenOpts[] = [];
    const o = await runAsync(out => regenCmd(s, ['m1', 'look'], out, stub(calls, opts))); s = o.r;
    expect(calls).toHaveLength(1);
    expect(opts[0]).toMatchObject({ part: 'look' });
    expect(opts[0]!.current).toBeUndefined();
    expect(o.text).toContain(`Redrawing ${m.name}'s look and splash (the sprites stay): about 1 minute, about $0.02`);
    expect(o.text).toContain('[1/11] Choosing ideas');
    expect(o.text).toContain('[3/11] Drawing splash and faces');
    expect(o.text).toContain('[11/11] Saving');
    expect(o.text).toContain('New art: img/gen/m1-abc/u (folder /tmp/gen/m1-abc) · cost $0.061 · the sprites are the current ones'); // point 927: the shared set's, copied in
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
    expect(k.text).toContain('Redraw: `regen m1 look` (look and splash, about 1 minute, about $0.02), `regen m1 lookonly` (a new look into the lines above, no picture, about $0.002), `regen m1 sprites` (poses and sprites, about 2 minutes, about $0.04), `regen m1 splash` (the splash from the written look, edits included, about 1 minute, about $0.02), `regen m1 poseonly` (new poses into the pose lines above, no picture, about $0.002) or `regen m1 sheet` (the sprites from the pose lines, edits included, about 2 minutes, about $0.04)'); // D-1103 points 1044, 1258
  });
  it('D-1103 point 915: the two parts: sprites on a kept look or the shared set (point 923); both pass the kept art and look; a part is required', async () => {
    let s = newGame({ seed: 7 });
    const setOpts: RegenOpts[] = [];
    let o = await runAsync(out => regenCmd(s, ['m1', 'sprites'], out, stub([], setOpts)));
    expect(o.text).toContain(`Redrawing ${s.roster.mercs[0]!.name}'s poses and sprites (the look and splash stay)`);
    expect(setOpts[0]).toMatchObject({ part: 'sprites', set: expect.stringMatching(/^img\/units\//) as string }); // its own set or one of the shared ones
    expect(setOpts[0]!.current).toBeUndefined();
    o = await runAsync(out => regenCmd(s, ['m1'], out, stub()));
    expect(o.text).toContain('! regen m1 look|lookonly|sprites|splash|poseonly|sheet: look redraws the look, splash and faces (keeping the sprites); lookonly writes a new look into the card\'s look lines, no picture (edit any line, then splash draws it); sprites redraws the poses and sprites');
    s = (await runAsync(out => regenCmd(s, ['m1', 'look'], out, stub()))).r;
    s = run(out => artCmd(s, ['m1', 'new'], out)).r;
    const opts: RegenOpts[] = [];
    o = await runAsync(out => regenCmd(s, ['m1', 'sprites'], out, stub([], opts)));
    expect(o.text).toContain(`Redrawing ${s.roster.mercs[0]!.name}'s poses and sprites (the look and splash stay): about 2 minutes, about $0.04`);
    expect(opts[0]).toMatchObject({ part: 'sprites', current: { art: { base: ART.base }, look: LOOK } });
    s = run(out => artCmd(o.r, ['m1', 'old'], out)).r;
    o = await runAsync(out => regenCmd(s, ['m1', 'look'], out, stub([], opts)));
    expect(o.text).toContain(`Redrawing ${s.roster.mercs[0]!.name}'s look and splash (the sprites stay): about 1 minute, about $0.02`);
    expect(o.text).toContain('the sprites are the current ones');
    expect(opts[1]).toMatchObject({ part: 'look', current: { art: { base: ART.base } } });
  });
  it('`art old` clears the waiting art and keeps the old', async () => {
    let s = newGame({ seed: 7 });
    s = (await runAsync(out => regenCmd(s, ['1', 'look'], out, stub()))).r;
    const k = run(out => artCmd(s, ['m1', 'old'], out)); s = k.r;
    expect(s.roster.mercs[0]!.artNew).toBeUndefined();
    expect(s.roster.mercs[0]!.artSet).toBeUndefined();
    expect(s.roster.mercs[0]!.look).toBeUndefined();
    expect(k.text).toMatch(/ {2}Art: shared set /);
    expect(run(out => artCmd(s, ['m1', 'new'], out)).text).toContain('! No new art waits');
  });
  it('runs for a thrall (D-1103 point 1055), drawn in the thrall look; is refused for a captive; is off without its tools; a failed run keeps nothing', async () => {
    const s = newGame({ seed: 7 });
    const th = newMerc(s, { rng: seedRng(99), id: 'm901', thrall: true });
    s.roster.thralls.push(th);
    expect(unitArg(s, 'th1')).toBe(th);
    expect(card({ ...s, screen: { name: 'merc', id: th.id, from: 'roster' } })).toContain('regen th1');
    const opts: RegenOpts[] = [];
    let o = await runAsync(out => regenCmd(s, ['th1', 'look'], out, stub([], opts)));
    expect(o.text).not.toContain('only a merc');
    // D-1103 point 1242: a first draw (a thrall has no shared set to keep) is the look and splash only; its sprites come after
    expect(opts[0]).toMatchObject({ part: 'look' });
    expect(opts[0]!.set).toBeUndefined();
    expect(o.text).toContain(`Redrawing ${th.name}'s look and splash (the sprites stay; \`regen th1 sprites\` draws its own after): about 1 minute, about $0.02`);
    expect(o.text).toContain('the splash and faces only: it shows the shared sprites until `regen th1 sprites`');
    expect(o.text).not.toContain('about $0.06');
    const kept = run(out => artCmd(o.r, ['th1', 'new'], out));
    expect(kept.r.roster.thralls[0]!.artSet?.splashOnly).toBe(true);
    expect(kept.text).toContain('splash and faces only: its own sprites are not drawn yet, it shows the shared ones until `regen th1 sprites`');
    const sp = await runAsync(out => regenCmd(kept.r, ['th1', 'sprites'], out, stub([], opts)));
    expect(opts[1]).toMatchObject({ part: 'sprites', current: { art: { splashOnly: true }, look: LOOK } });
    expect(sp.r.roster.thralls[0]!.artNew?.art.splashOnly).toBeUndefined();
    const inputs = artInput(th);
    expect(inputs.thrall).toBe(true);
    // D-1103 point 1518: a thrall's trade is its top skill, a combat one too (then it carries its weapon, a gladiator's work pose)
    expect(inputs.job).toBe(thrallTrade(th));
    expect(!!inputs.weapon).toBe(isBattleSkill(inputs.job) && !!th.battle[0]);
    for (const k of Object.keys(th.skills)) if (isBattleSkill(k)) delete th.skills[k as SkillName]; // the work-trade thrall from here on
    th.battle = [];
    const inputsW = artInput(th);
    expect(inputsW.weapon).toBeUndefined();
    const d = dealSuggestions(inputsW, 5), w = renderWrite(inputsW, d);
    // D-1103 point 1081: the trade's tool kit and gear, the undyed colours, a restraint weight; the thrall look in the writer
    expect(d.kit).toBe('tool');
    expect(d.restraint).toMatch(/^(none|light|middle|heavy)$/);
    expect(['rags', 'worn-out']).toContain(d.worn);
    if (d.worn === 'rags') expect(d.suggest.colours.map(c => c.name)).toContain('sackcloth'); // point 1746: worn-out clothes keep the table's colours, faded
    expect(w.user).toMatch(/^Design the art of this thrall\./m);
    expect(w.user).toMatch(/^A thrall: a captive kept to work/m);
    expect(w.user).toMatch(/^Restraints: (none|light|middle|heavy)/m);
    expect(w.user).not.toMatch(/^clothes \(the outfit, top to boots\):/m);
    expect(w.user).not.toMatch(/\bmerc\b(?!'s|s\b)/);
    const cap = newMerc(s, { rng: seedRng(98), id: 'cap902', captive: true }); s.roster.pens.push(cap);
    o = await runAsync(out => regenCmd(s, [cap.id, 'look'], out, stub()));
    expect(o.text).toContain(`! ${cap.name} is a captive`);
    o = await runAsync(out => regenCmd(s, ['m1', 'look'], out, async () => ({ key: null, missing: ['no OpenAI key', 'no claude CLI'], regenerate: async () => { throw new Error('not called'); } })));
    expect(o.text).toBe('Art drawing is off: no OpenAI key, no claude CLI.');
    o = await runAsync(out => regenCmd(s, ['m1', 'look'], out, async () => ({ key: 'k', missing: [], regenerate: async () => { throw new Error('The splash and faces could not be drawn (500)'); } })));
    expect(o.text).toContain('! The redraw failed: The splash and faces could not be drawn (500). Nothing was kept; you can try again.');
    expect(o.r).toBe(s);
  });
});
