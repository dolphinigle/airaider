// D-1103 points 1083, 1084: every text the splash is drawn from is a look edit (both UIs), each edit reaches the splash prompt (and the
// sheet's subject where it reads the same line); Look only (`regen <unit> lookonly`) puts a whole new look into the edits, no image.
import { describe, expect, it } from 'vitest';
import { newGame, step } from '../src/engine';
import type { ArtSet, GameState, LookEdits, LookKey, UnitLook } from '../src/engine/types';
import { artInput } from '../src/unitart/input';
import { LOOK_ROWS, applyLookEdits, colourText, lookText, parseColours } from '../src/unitart/edits';
import { splashPrompt } from '../src/unitart/prompts';
import type { ArtSpec } from '../src/unitart/build';
import { withEdits, type RegenOpts } from '../server/unitart';
import { regenCmd, editCmd, type ArtTools } from '../src/cli/unitart';
import { renderScreen, textChoices } from '../src/cli/screen';

/** A drawn spec, as a kept redraw stores it (the lines are made up; the prompt code reads only these fields). */
const SPEC: ArtSpec = {
  _sheet: { body: 'athletic', bulge: 'none', body_hair: 'no', look_family: 'duelist: road-worn' },
  name: 'Road-worn duelist', race: 'elf', gender: 'woman', skill: 'Fencing', furry: false,
  body: 'a lean athletic build, pale skin', face: 'a narrow elven face, pale skin, green eyes, long silver hair', details: 'a thin scar across the chin',
  clothes: 'a red sash coat over a white shirt, dark breeches, tall boots', gear: 'a curved sabre at the hip', colors: [['oxblood', '#6a1b1b'], ['brass', '#b5a642'], ['ash grey', '#8a8a8a']],
  persona: 'knight', personality: 'brave, proud; road-worn', expression: 'a cool, measuring look', height_cm: 176,
  faces: { neutral: 'a cool resting face', happy: 'a sly smile' },
  poses: { splash: 'standing tall on planted feet, the sabre drawn and lowered', idle: 'i', attack: 'a', hurt: 'h', victory: 'v', serious: 's', leisure: 'l',
    rest: { pose: 'r', a: 'ra', b: 'rb' }, work: { trade: 'Smithing', pose: 'w', a: 'wa', b: 'wb' } },
  _kit: [],
};
const LOOK: UnitLook = { seed: 1, look: { look: 'duelist: road-worn', clothes: SPEC.clothes, gear: SPEC.gear, colours: [{ name: 'oxblood', hex: '#6a1b1b', source: 1 }, { name: 'brass', hex: '#b5a642', source: 2 }, { name: 'ash grey', hex: '#8a8a8a', source: 'own' }] }, sources: {}, spec: SPEC as unknown as Record<string, unknown> };
const ART: ArtSet = { base: 'img/gen/m1-abc/u', drawnCm: 176, week: 0, checks: { ok: true, flags: [] }, costUsd: 0.02 };

/** The player's lines, one a field. */
const NEW: Record<LookKey, string> = {
  name: 'Grizzled harbour pilot', body: 'a wiry, weathered build, sun-browned skin', face: 'a long elven face, sun-browned skin, grey eyes, a cropped grey braid',
  expression: 'a wry half-smile', personality: 'calm, dry; old sea dog', details: 'a brass earring and rope-burned hands',
  clothes: 'a salt-stained blue pea coat over a linen shirt, canvas trousers, sea boots', gear: 'a coiled rope and a brass spyglass',
  colours: 'navy, brass and salt white', pose: 'standing on planted feet at a ship rail, one hand on the spyglass at the hip',
  vignette: 'a ship deck at dusk, a coiled hawser and a lantern on the rail', // D-1103 point 1401
  animal: 'grey seal', tail: 'a thick grey dragon tail',
  neutral: 'a patient, weathered resting face', happy: 'a broad gap-toothed laugh', serious: 'narrowed eyes against the wind', shocked: 'eyes wide, the braid flying up',
};

describe('D-1103 point 1083: every splash input is a look edit', () => {
  it('the look rows cover every line the splash reads, with an edit field each', () => {
    expect(LOOK_ROWS.map(r => r.key)).toEqual(['name', 'body', 'animal', 'face', 'tail', 'expression', 'personality', 'details', 'clothes', 'gear', 'colours', 'pose', 'vignette', 'neutral', 'happy', 'serious', 'shocked']);
    expect(LOOK_ROWS.map(r => r.field)).toContain('lookColours');
    const t = lookText(SPEC);
    expect(t).toMatchObject({ name: SPEC.name, colours: 'oxblood, brass and ash grey', pose: SPEC.poses.splash, neutral: 'a cool resting face', happy: 'a sly smile' });
    expect(t.serious).toBe('a hard stare, the brows lowered, the jaw set'); // a face the spec lacks: the default the prompt draws
    // the colours line round-trips; a kept name keeps its hex
    expect(colourText(parseColours(t.colours!, SPEC.colors))).toBe(t.colours);
    expect(parseColours('navy, brass and salt white', SPEC.colors)).toEqual([['navy', ''], ['brass', '#b5a642'], ['salt white', '']]);
    expect(applyLookEdits(SPEC, {})).toBe(SPEC); // no edits: the same spec (the prompts stay byte-identical)
  });

  it('each field: edit → the unit\'s look edits → the art input → the splash prompt (and the sheet\'s subject); empty undoes one', () => {
    let s: GameState = newGame({ seed: 3 });
    const id = s.roster.mercs[0]!.id;
    for (const r of LOOK_ROWS) s = step(s, { t: 'edit', merc: id, field: r.field, value: NEW[r.key] }).state;
    expect(s.roster.mercs[0]!.lookEdits).toEqual(NEW);
    const edited = withEdits(LOOK, artInput(s.roster.mercs[0]!).edits), sp = edited.spec as unknown as ArtSpec;
    const before = splashPrompt(SPEC), p = splashPrompt(sp);
    for (const r of LOOK_ROWS.filter(x => x.key !== 'animal' && x.key !== 'tail')) { // those two: a beast's and a dragonkin's (build.test.ts)
      const want = r.key === 'name' ? NEW.name.toLowerCase() : NEW[r.key];
      expect(p, r.key).toContain(want);
      expect(before, r.key).not.toContain(want);
    }
    // point 2034: a new expression replaces the kept one inside the kept pose; new clothes drop what was said to cover the chest
    const said = { ...SPEC, _cover: 'clothes' as const, poses: { ...SPEC.poses, splash: 'she bows, a cool, measuring look, eyes on the viewer' } };
    expect(applyLookEdits(said, { expression: 'a wry half-smile' }).poses.splash).toBe('she bows, a wry half-smile, eyes on the viewer');
    expect(applyLookEdits(said, { clothes: 'a bare midriff' })._cover).toBeUndefined();
    expect(splashPrompt(SPEC)).not.toContain('Character:');
    // the stored look the pose writer reads follows too
    expect(edited.look).toMatchObject({ clothes: NEW.clothes, gear: NEW.gear });
    expect(edited.look.colours.map(c => c.name)).toEqual(['navy', 'brass', 'salt white']);
    s = step(s, { t: 'edit', merc: id, field: 'lookPose', value: '' }).state;
    expect(s.roster.mercs[0]!.lookEdits?.pose).toBeUndefined();
    expect(splashPrompt(withEdits(LOOK, s.roster.mercs[0]!.lookEdits).spec as unknown as ArtSpec)).toContain(SPEC.poses.splash);
  });

  it('the text UI card lists every line with its edit field; edit takes each', () => {
    let s: GameState = newGame({ seed: 3 });
    const m = s.roster.mercs[0]!;
    m.artSet = ART; m.look = LOOK;
    const lines: string[] = [];
    s = editCmd(s, ['m1', 'lookColours', 'navy,', 'brass', 'and', 'salt', 'white'], l => lines.push(l));
    const text = lines.join('\n');
    for (const r of LOOK_ROWS) if (r.key === 'animal' || r.key === 'tail') expect(text).not.toContain(`  ${r.label}: `); else expect(text, r.key).toMatch(new RegExp(`^ {2}${r.label}: .+$`, 'm')); // an elf has neither
    expect(text).toContain('  Colours: navy, brass and salt white (edited: the next splash redraw draws it)');
    expect(text).toContain('  Splash pose: standing tall on planted feet, the sabre drawn and lowered');
    expect(text).toContain('lookName|lookBody|lookAnimal|lookFace|lookTail|lookExpression|lookPersonality|lookDetails|lookClothes|lookGear|lookColours|lookPose|lookVignette|lookNeutral|lookHappy|lookSerious|lookShocked|poseIdle');
    expect(text).toContain('`regen m1 lookonly`');
  });

  it('Look only: `regen <unit> lookonly` asks for the lookonly part and its lines land as the look edits (the art stays, nothing waits)', async () => {
    let s: GameState = newGame({ seed: 3 });
    const m = s.roster.mercs[0]!;
    m.artSet = ART; m.look = LOOK;
    const opts: RegenOpts[] = [], out: string[] = [];
    const tools = async (): Promise<ArtTools> => ({ key: 'sk-test', missing: [], regenerate: async (_i, o) => {
      opts.push(o); o.onStep?.(1, 3, 'Choosing ideas'); o.onStep?.(2, 3, 'Writing the look'); o.onStep?.(3, 3, 'Saving');
      return { look: LOOK, edits: NEW as LookEdits, run: '/tmp/gen/m1-x', part: 'lookonly' };
    } });
    s = await regenCmd(s, ['m1', 'lookonly'], l => out.push(l), tools);
    expect(opts[0]).toMatchObject({ part: 'lookonly', current: { art: ART, look: LOOK } });
    const u = s.roster.mercs[0]!;
    expect(u.lookEdits).toEqual(NEW);
    expect(u.artNew).toBeUndefined();
    expect(u.artSet).toEqual(ART);
    const text = out.join('\n');
    expect(text).toContain('about a minute, on your Claude subscription');
    expect(text).toContain(`${u.name}'s new look is written: edit any line, then redraw the splash to draw it.`);
    expect(text).toContain(`  Clothes: ${NEW.clothes} (edited: the next splash redraw draws it)`);
    expect(text).toContain('`regen m1 splash`');
    // the GUI's delivery is the same command; an empty look is refused
    const r = step(s, { t: 'lookWritten', merc: u.id, edits: {} });
    expect(r.state.roster.mercs[0]!.lookEdits).toEqual(NEW);
    expect(renderScreen(s, textChoices(s))).toContain(`  Concept: ${NEW.name}`);
  });
});
