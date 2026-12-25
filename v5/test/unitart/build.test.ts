// D-1209, D-0837: the writer's answer to the stored look and spec (write.py build), and tidy.mjs's rules.
import { describe, expect, it } from 'vitest';
import { build, pick } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { BODY_LOOK, splashPrompt } from '../../src/unitart/prompts';
import { tidy } from '../../src/unitart/tidy';
import { BULGE, renderWrite } from '../../src/unitart/write';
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
    expect(b.spec.furry).toBe('scales');
    expect(b.spec._sheet).toEqual({ body: input.body, bulge: 'none', body_hair: 'no', look_family: 'cold courtier: a poisoner who smiles' });
  });
  it('a missing answer field falls to the first idea', () => {
    const a = stubAnswer(deal); delete a.gear;
    const b = build(input, deal, a);
    expect([b.look.look.gear, b.sources.gear]).toEqual([deal.suggest.gear[0]!.line, 'missing']);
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
      faces: { neutral: { from: 'own', line: 'A thin smile.' } },
    }));
    expect([b.spec.body, b.spec.face, b.spec.details, b.spec.expression]).toEqual(['a tall adult with a broad chest', 'the pale face', 'an earring', 'dreamy amusement']);
    expect(b.spec.faces.neutral).toBe('a thin smile');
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
  const plain = (o: Record<string, unknown> = {}) => { const a = stubAnswer(deal, { body: undefined, skin: 'dark green scales, a paler belly.', kind: 'movement', splash: 'He hauls a cart of ore, grinning, his face turned to the viewer, eyes on the viewer.', faces: { neutral: 'flat stare', happy: 'toothy grin', serious: 'jaw set', shocked: 'eyes round' }, ...o }); return a; };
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

describe('D-1103 point 2455: a beast man\'s own animal and a dragonkin\'s own tail', () => {
  it('are asked for, kept, and drawn in the splash; nobody else is asked', () => {
    const cat = { ...input, race: 'catfolk', gender: 'man', fur: 'furry' as const }, dra = { ...input, race: 'dragonkin', gender: 'woman', fur: undefined }, human = { ...input, race: 'westerner', fur: undefined };
    expect(renderWrite(cat, deal).user).toContain('"animal":');
    expect(renderWrite(cat, deal).user).not.toContain('"tail":');
    expect(renderWrite(dra, deal).user).toContain('"tail":');
    expect(renderWrite(human, deal).user).not.toMatch(/"animal":|"tail":/);
    const c = build(cat, deal, stubAnswer(deal, { animal: 'White tiger' })).spec;
    expect(c.animal).toBe('white tiger');
    expect(splashPrompt(c)).toContain('a furry anthro white tiger');
    const d = build(dra, deal, stubAnswer(deal, { tail: 'A thick plum dragon tail covered in smooth scales.' })).spec;
    expect(splashPrompt(d)).toContain('human-skinned, with dragon horns and a thick plum dragon tail covered in smooth scales');
    const crocodile = build({ ...input, race: 'dragonkin', gender: 'man', fur: 'scales' }, deal, stubAnswer(deal, { animal: 'crocodile', tail: 'a long ridged green tail', face: 'a true crocodile head, green scales, no horns' })).spec, p = splashPrompt(crocodile);
    expect(p).toContain('a fully scaled anthro crocodile, a crocodile man');
    expect(p).toContain('a long ridged green tail');
    expect(p).not.toContain('two matching');
    const dragon = build({ ...input, race: 'dragonkin', gender: 'man', fur: 'scales' }, deal, stubAnswer(deal, { animal: 'dragon', face: 'black scales, smooth horns raked back, gold eyes' })).spec;
    expect(splashPrompt(dragon)).toContain('He has two matching horns, one on each side of his head.');
    expect(splashPrompt(dragon)).toContain('smooth dragon horns raked back');
  });
});
