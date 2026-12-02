// D-1209, D-0837: the writer's answer to the stored look and spec (write.py build), and tidy.mjs's rules.
import { describe, expect, it } from 'vitest';
import { addBulge, build, buildPoses, pick, type ArtSpec } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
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
  it('puts the bulge phrase right after the lower garment (D-0837)', () => {
    const man = { ...input, bulge: true };
    const b = build(man, deal, stubAnswer(deal, { clothes: 'a red vest, brown leather trousers, tall boots' }));
    expect(b.spec.clothes).toBe(`a red vest, brown leather trousers ${BULGE}, tall boots`);
    expect(b.look.bulgeAnchored).toBe(true);
    expect(b.spec._sheet.bulge).toBe('large');
    expect(addBulge('a vest and loose shorts')).toEqual([`a vest and loose shorts ${BULGE}`, true]);
    expect(addBulge('a vest, a fundoshi; sandals')[0]).toBe(`a vest, a fundoshi ${BULGE}; sandals`);
    expect(addBulge('a long coat and boots.')).toEqual([`a long coat and boots, ${BULGE}`, false]);
    expect(build({ ...input, gender: 'woman', bulge: true }, deal, stubAnswer(deal)).look.bulgeAnchored).toBeUndefined();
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
