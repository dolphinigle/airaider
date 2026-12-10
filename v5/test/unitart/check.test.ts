// D-1214: the spec check with structured slots, and check.py's fallbacks (no re-roll).
import { describe, expect, it } from 'vitest';
import { build, type ArtSpec } from '../../src/unitart/build';
import { checkSpec, fallbackLine, specCheck } from '../../src/unitart/check';
import type { Deal } from '../../src/unitart/deal';
import { e0429Input, json, stubAnswer } from './helpers';

const deal = json<Deal>('deals/firoz.json'), input = e0429Input('firoz', deal);
const good = (): ArtSpec => json<{ spec: ArtSpec }>('looks/firoz.json').spec;
const KNOWN = ['field', 'splash', 'idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'rest', 'work', 'face-neutral', 'face-happy', 'face-serious', 'face-shocked'];

describe('specCheck', () => {
  it('D-1103 point 1040: a line naming the carried item in the singular places it ("a Thrown Axe" for "Thrown Axes"); another item does not', () => {
    const sp = good(); sp._kit = ['Thrown Axes'];
    const all = (x: ArtSpec): string[] => specCheck(x).errors.filter(e => /does not place/.test(e.msg)).map(e => e.slot);
    for (const k of ['idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure'] as const) (sp.poses as Record<string, unknown>)[k] = `feet apart, he holds a Thrown Axe (${k})`;
    expect(all(sp)).not.toContain('attack');
    sp.poses.attack = 'feet apart, he hurls the Thrown Axes to the right';
    expect(all(sp)).not.toContain('attack');
    sp.poses.attack = 'feet apart, he swings a hammer to the right';
    expect(all(sp)).toContain('attack');
  });
  it('every error names a pose slot, a face or field (E-0429\'s Firoz look as Luna wrote it)', () => {
    const r = specCheck(good());
    for (const e of r.errors) expect(KNOWN).toContain(e.slot);
  });
  it('names the slot of each pose error, and field errors as field', () => {
    const sp = good();
    sp.poses.idle = 'arms raised high, the astrolabe held high above his head, grinning';
    sp.poses.victory = '';
    sp.gear = 'an astrolabe held high';
    sp.face = 'dark eyes';
    const r = specCheck(sp);
    expect(r.errors).toContainEqual({ slot: 'victory', msg: 'empty pose victory' });
    expect(r.errors.filter(e => e.slot === 'idle').map(e => e.msg)).toEqual(expect.arrayContaining([expect.stringMatching(/raised or shouldered/), 'idle: no feet or stance named']));
    expect(r.errors).toContainEqual({ slot: 'field', msg: 'gear holds a pose: "held high"' });
    expect(r.errors.some(e => e.slot === 'field' && /people/.test(e.msg))).toBe(true);
  });
  it('a tongue in more than one line fails every one after the first; a pose that takes clothes off fails that slot', () => {
    const sp = good();
    sp.poses.victory = `${sp.poses.victory}, tongue out`;
    sp.faces.happy = 'a grin, the tongue poking out';
    sp.poses.leisure = `${sp.poses.leisure}, he takes off his hat`;
    const r = specCheck(sp);
    expect(r.errors.filter(e => /tongue/.test(e.msg)).map(e => e.slot)).toEqual(['face-happy']);
    expect(r.errors).toContainEqual({ slot: 'leisure', msg: 'leisure: a pose changes the clothes' });
  });
});

describe('checkSpec fallbacks', () => {
  it('a failing pose takes its first idea with the carried noun put in', () => {
    const sp = good(); sp._kit = ['astrolabe']; sp.poses.serious = 'glaring, the astrolabe held high, feet apart'; // D-1103 point 1372: a rule broken (raised in a narrow cell) falls back
    const { spec, check } = checkSpec(sp, deal);
    expect(check.fallback).toContain('serious');
    const want = deal.poses.serious![0]!.line.replace(/\bthe (weapon|focus|tool|throwing weapon)\b/g, 'the astrolabe');
    expect(spec.poses.serious).toContain('astrolabe');
    expect(spec.poses.serious.startsWith(want.slice(0, 10).toLowerCase())).toBe(true);
    expect(check.errors_after.filter(e => e.slot === 'serious')).toEqual([]);
  });
  it('rest and work fall back split on A: / B:', () => {
    const fb = fallbackLine('rest', deal, ['astrolabe']) as { pose: string; a: string; b: string };
    const raw = deal.poses.rest![0]!.line;
    expect(raw).toMatch(/A:.*\/ B:/);
    expect(fb.pose).toMatch(/^[a-z]/);
    expect(fb.a.length).toBeGreaterThan(0);
    expect(fb.b).not.toMatch(/\.$/);
    const sp = good(); sp.poses.work = { trade: 'Artistry', pose: 'playing', a: '', b: '' };
    const r = checkSpec(sp, deal);
    expect(r.check.fallback).toContain('work');
    expect(r.spec.poses.work.trade).toBe('Artistry');
    expect(r.spec.poses.work.a).toBeTruthy();
  });
  it('a failing wind-up is left out (the template\'s own line), a failing face is left out (the default face)', () => {
    const sp = good(); sp._kit = ['astrolabe']; sp.poses.windup = 'drawing back, the astrolabe overhead, feet apart'; sp.faces.shocked = 'a grin, tongue out'; sp.faces.happy = 'tongue out, laughing';
    const { spec, check } = checkSpec(sp, deal);
    expect(spec.poses.windup).toBeUndefined();
    expect(check.fallback).toEqual(expect.arrayContaining(['windup', 'face-shocked']));
    expect(spec.faces.shocked).toBeUndefined();
    expect(spec.faces.happy).toBe('tongue out, laughing');
    expect(check.errors_after.filter(e => e.slot === 'windup')).toEqual([]);
  });
  it('the hurt fallback drops the idea\'s two-gender tears', () => {
    expect(fallbackLine('hurt', deal, [])).not.toContain(';');
  });
  it('field errors are recorded, not fixed', () => {
    const sp = good(); sp.face = 'dark eyes';
    const { spec, check } = checkSpec(sp, deal);
    expect(spec.face).toBe('dark eyes');
    expect(check.by_slot.field?.length).toBeGreaterThan(0);
    expect(check.fallback).not.toContain('field');
  });
  it('a stub answer for a fresh build checks clean on pose slots after the fallback', () => {
    const b = build(input, deal, stubAnswer(deal, { carried: ['astrolabe'] }));
    const { check } = checkSpec(b.spec, deal);
    expect(check.errors_after.filter(e => e.slot !== 'field' && !/no feet or stance|does not place the|word for word/.test(e.msg))).toEqual([]); // D-1103 point 1372: those only reported
  });
  it('D-1103 point 1372: a line that leaves out the feet or the kit\'s item is reported, never replaced', () => {
    const sp = good(); sp._kit = ['astrolabe']; sp.poses.serious = 'crawling on his knees, snarling';
    const { spec, check } = checkSpec(sp, deal);
    expect(check.fallback).not.toContain('serious');
    expect(spec.poses.serious).toBe('crawling on his knees, snarling');
    expect(check.errors_first.some(e => e.slot === 'serious')).toBe(true);
  });
});
