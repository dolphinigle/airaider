// D-1209, D-0837: the writer's answer to the stored look and spec (write.py build), and tidy.mjs's rules.
import { describe, expect, it } from 'vitest';
import { build, buildPoses, pick, type ArtSpec } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { BODY_LOOK, splashPrompt } from '../../src/unitart/prompts';
import { tidy } from '../../src/unitart/tidy';
import { BULGE, renderPoses, renderWrite, SHEET_SLOTS } from '../../src/unitart/write';
import { e0429Input, json, stubAnswer } from './helpers';

const deal = json<Deal>('deals/hedran.json'), input = e0429Input('hedran', deal);

describe('pick', () => {
  const opts = ['one', 'two', 'three'];
  it('a number or a digit string is that idea; other text is own; nothing is the first idea, missing', () => {
    expect(pick(2, opts)).toEqual(['two', 2]);
    expect(pick(' 3 ', opts)).toEqual(['three', 3]);
    expect(pick('a cloak of stars', opts)).toEqual(['a cloak of stars', 'own']);
    expect(pick(undefined, opts)).toEqual(['one', 'missing']);
    expect(pick(9, opts)).toEqual(['one', 'missing']);
    expect(pick(true, opts)).toEqual(['one', 'missing']);
    expect(pick('"a cloak of stars"', opts)).toEqual(['a cloak of stars', 'own']);
  });
});

describe('build', () => {
  it('takes the ideas by number, own text as given, and records where each came from', () => {
    const b = build(input, deal, stubAnswer(deal, { look: 'cold courtier: a poisoner who smiles', colours: [2, 'frost blue #a0c8f0', 99] }));
    expect(b.look.look.look).toBe('cold courtier: a poisoner who smiles');
    expect(b.sources.look).toBe('own');
    expect(b.look.look.clothes).toBe(deal.suggest.clothes[0]!.line);
    expect(b.look.look.colours).toEqual([
      { ...deal.suggest.colours[1], source: 2 }, { name: 'frost blue', hex: '#a0c8f0', source: 'own' }, { ...deal.suggest.colours[0], source: 'missing' }]);
    expect(b.spec.personality).toBe('lazy, cruel; a poisoner who smiles');
    expect(b.sources.idle).toBe(deal.poses.idle![0]!.name);
    expect(b.spec.poses.work.trade).toBe('Mining');
    expect(b.spec.furry).toBe('scales');
    expect(b.spec._sheet).toEqual({ body: input.body, bulge: 'none', body_hair: 'no', look_family: 'cold courtier: a poisoner who smiles' });
  });
  it('a missing answer field falls to the first idea; a pose answered as a bare string is own', () => {
    const a = stubAnswer(deal); delete a.gear; (a.poses as Record<string, unknown>).idle = 'standing tall, feet apart, staff upright, a lazy smile';
    const b = build(input, deal, a);
    expect([b.look.look.gear, b.sources.gear]).toEqual([deal.suggest.gear[0]!.line, 'missing']);
    expect(b.sources.idle).toBe('own');
  });
  it('D-1103 point 1093: a generated look carries no bulge phrase; the sheet reads none', () => {
    const b = build({ ...input, gender: 'man' }, deal, stubAnswer(deal, { clothes: 'a red vest, brown leather trousers, tall boots' }));
    expect(b.spec.clothes).toBe('a red vest, brown leather trousers, tall boots');
    expect(b.spec.clothes).not.toContain(BULGE);
    expect(b.spec._sheet.bulge).toBe('none');
    expect(renderWrite({ ...input, gender: 'man' }, deal).user).not.toMatch(/bulge|hanging over the front/i);
  });
  it('tidies every field for mid-sentence use: a lower-case leading article, no trailing full stop', () => {
    const b = build(input, deal, stubAnswer(deal, {
      body: 'A tall adult with a broad chest.', face: 'The pale face;', details: 'An earring.', expression: 'Dreamy amusement.',
      poses: { ...(stubAnswer(deal).poses as object), idle: { from: 1, line: 'Feet apart, staff upright.' } },
      faces: { neutral: { from: 'own', line: 'A thin smile.' } },
    }));
    expect([b.spec.body, b.spec.face, b.spec.details, b.spec.expression]).toEqual(['a tall adult with a broad chest', 'the pale face', 'an earring', 'dreamy amusement']);
    expect(b.spec.poses.idle).toBe('feet apart, staff upright');
    expect(b.spec.faces.neutral).toBe('a thin smile');
    expect(b.spec.poses.rest.a).not.toMatch(/[.]$/);
    const t = tidy({ poses: { idle: 'Feet apart.', rest: { pose: 'Sitting.', a: 'A sip.', b: 'Sighs.' } }, faces: { happy: 'Grin.' }, gear: 'The staff.' } as never) as any;
    expect([t.poses.idle, t.poses.rest.pose, t.poses.rest.a, t.faces.happy, t.gear]).toEqual(['feet apart', 'sitting', 'a sip', 'grin', 'the staff']);
  });
  it('keeps one carried noun and a low posture only', () => {
    const b = build(input, deal, stubAnswer(deal, { carried: ['staff', 'dagger'], posture: 'lying' }));
    expect(b.spec._kit).toEqual(['staff']);
    expect(b.spec.posture).toBeUndefined();
    expect(build(input, deal, stubAnswer(deal, { posture: 'kneeling' })).spec.posture).toBe('kneeling');
  });
});

describe('D-1103 point 2034: the look, the splash and the faces in their own fields', () => {
  const plain = (o: Record<string, unknown> = {}) => { const a = stubAnswer(deal, { body: undefined, skin: 'dark green scales, a paler belly.', kind: 'movement', splash: 'He hauls a cart of ore, grinning, his face turned to the viewer, eyes on the viewer.', faces: { neutral: 'flat stare', happy: 'toothy grin', serious: 'jaw set', shocked: 'eyes round' }, ...o }); delete (a.poses as Record<string, unknown>).splash; return a; };
  it('the build in full from the dealt body type, the skin after it; only a big movement opens as an action shot', () => {
    const b = build(input, deal, plain()).spec;
    expect(b.body).toBe(`${BODY_LOOK.man[input.body]}, dark green scales, a paler belly`);
    expect(b.poses.splash).toBe('dynamic action shot: he hauls a cart of ore, grinning, his face turned to the viewer, eyes on the viewer'.replace(/^d/, b.poses.splash[0]!));
    expect(b.faces).toEqual({ neutral: 'flat stare', happy: 'toothy grin', serious: 'jaw set', shocked: 'eyes round' });
    for (const kind of ['attitude', 'quiet', undefined]) expect(build(input, deal, plain({ kind, splash: 'Dynamic action shot: he sits on a crate' })).spec.poses.splash).toBe('he sits on a crate');
    expect(build(input, deal, plain({ cover: 'armour' })).spec._cover).toBe('armour');
    expect(build(input, deal, plain({ cover: 'shown' })).spec).not.toHaveProperty('_cover');
  });
  it('a thrall\'s restraints close the clothes line for the sprites and stand on their own in the splash', () => {
    const th = { ...input, thrall: true as const }, d2 = { ...deal, restraint: 'middle' as const };
    const b = build(th, d2, plain({ clothes: 'grey rags to the knee.', restraints: 'Iron cuffs on both wrists.' }));
    expect(b.spec.clothes).toBe('grey rags to the knee, iron cuffs on both wrists');
    expect(b.look.look.clothes).toBe(b.spec.clothes);
    expect(splashPrompt(b.spec)).toContain('He wears grey rags to the knee.');
    expect(splashPrompt(b.spec)).toContain('Restraints: iron cuffs on both wrists.');
    expect(build(th, { ...deal, restraint: 'none' }, plain({ clothes: 'grey rags', restraints: 'none' })).spec.clothes).toBe('grey rags');
    expect(build(input, deal, plain({ clothes: 'a grey coat', restraints: 'iron cuffs' })).spec.clothes).toBe('a grey coat');
  });
  it('an elf\'s ears lose their length', () => {
    expect(build({ ...input, race: 'elf', fur: undefined }, deal, plain({ face: 'fair skin, long pointed ears, grey eyes' })).spec.face).toBe('fair skin, pointed ears, grey eyes');
  });
  it('a thrall is written as a slice of its life now, its restraints in it; a merc is not', () => {
    const u = renderWrite({ ...input, thrall: true as const }, { ...deal, restraint: 'heavy', worn: 'worn-out' }).user;
    for (const x of ["slice of his thrall life now", 'The old life, now over:', 'worn out: rugged', 'The restraints take part in the moment', '"restraints":', 'never posing for the keeper']) expect(u).toContain(x);
    expect(u).not.toMatch(/keepsake/);
    expect(renderWrite({ ...input, thrall: true as const }, { ...deal, restraint: 'light' }).user).not.toMatch(/pull taut|Chained wrists/);
    expect(renderWrite({ ...input, thrall: true as const }, { ...deal, restraint: 'none' }).user).not.toMatch(/restraints take part|"restraints":/);
    expect(renderWrite({ ...input, race: 'elf', fur: undefined }, deal).user).toContain('pointed ear tips peeking out of the hair');
  });
});

describe('D-1103 point 915: the pose write (Redraw poses and sprites)', () => {
  const cur = build(input, deal, stubAnswer(deal)).look;
  const sp = cur.spec as unknown as ArtSpec;
  const lk = { look: cur.look.look, clothes: cur.look.clothes, gear: cur.look.gear, body: sp.body };
  it('renderPoses asks for the sheet poses only, on the look as drawn', () => {
    const w = renderPoses(input, deal, lk);
    expect(w.system).toBe(renderWrite(input, deal).system);
    expect(w.user).toContain('THE LOOK (already drawn: every pose wears it as given)');
    expect(w.user).toContain(`Clothes: ${cur.look.clothes}`);
    for (const k of SHEET_SLOTS) expect(w.user).toContain(`\n${k} (`);
    expect(w.user).not.toMatch(/\nsplash \(|\nface-|SUGGESTIONS|"faces"|"look":|splash:/);
    expect(w.user).toContain('"poses": {');
  });
  it('buildPoses replaces the sheet poses and keeps the look, the splash pose and the faces', () => {
    const a = { poses: Object.fromEntries(SHEET_SLOTS.map(k => [k, { from: 'own', line: `A new ${k} pose, feet planted`, ...(k === 'rest' || k === 'work' ? { a: 'Frame a.', b: 'frame b' } : {}) }])) };
    const b = buildPoses(input, deal, a, cur);
    expect(b.spec.poses.idle).toBe('a new idle pose, feet planted');
    expect(b.spec.poses.rest).toEqual({ pose: 'a new rest pose, feet planted', a: 'frame a', b: 'frame b' });
    expect(b.spec.poses.work.trade).toBe(input.job);
    expect(b.spec.poses.splash).toBe(sp.poses.splash);
    expect(b.spec.faces).toEqual(sp.faces);
    expect(b.look.look).toEqual(cur.look);
    expect(b.look.sources.idle).toBe('own');
    expect(b.look.sources.splash).toBe(cur.sources.splash);
    expect(b.spec.clothes).toBe(sp.clothes);
  });
});
