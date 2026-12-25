// D-1214: the spec check with structured slots, and check.py's fallbacks (no re-roll).
import { describe, expect, it } from 'vitest';
import { build, type ArtSpec } from '../../src/unitart/build';
import { checkSpec, specCheck } from '../../src/unitart/check';
import type { Deal } from '../../src/unitart/deal';
import { e0429Input, json, stubAnswer } from './helpers';

const deal = json<Deal>('deals/firoz.json'), input = e0429Input('firoz', deal);
const good = (): ArtSpec => json<{ spec: ArtSpec }>('looks/firoz.json').spec;
const KNOWN = ['field', 'splash', 'face-neutral', 'face-happy', 'face-serious', 'face-shocked'];

describe('specCheck', () => {
  it('every error names a pose slot, a face or field (E-0429\'s Firoz look as Luna wrote it)', () => {
    const r = specCheck(good());
    for (const e of r.errors) expect(KNOWN).toContain(e.slot);
  });
  it('names the splash and the field errors', () => {
    const sp = good();
    sp.poses.splash = '';
    sp.gear = 'an astrolabe held high';
    sp.face = 'dark eyes';
    const r = specCheck(sp);
    expect(r.errors).toContainEqual({ slot: 'splash', msg: 'empty pose splash' });
    expect(r.errors).toContainEqual({ slot: 'field', msg: 'gear holds a pose: "held high"' });
    expect(r.errors.some(e => e.slot === 'field' && /people/.test(e.msg))).toBe(true);
  });
  it('a tongue in more than one line fails every one after the first; a splash that takes clothes off fails', () => {
    const sp = good();
    sp.poses.splash = 'he takes off his hat, his tongue out, his face turned to the viewer';
    sp.faces.happy = 'a grin, the tongue poking out';
    const r = specCheck(sp);
    expect(r.errors.filter(e => /tongue/.test(e.msg)).map(e => e.slot)).toEqual(['face-happy']);
    expect(r.errors).toContainEqual({ slot: 'splash', msg: 'splash: a pose changes the clothes' });
  });
});

describe('checkSpec fallbacks', () => {
  it('a failing splash takes a plain standing line, a failing face is left out (the default face)', () => {
    const sp = good(); sp.poses.splash = ''; sp.faces.shocked = 'a grin, tongue out'; sp.faces.happy = 'tongue out, laughing';
    const { spec, check } = checkSpec(sp);
    expect(spec.poses.splash).toBeTruthy();
    expect(check.fallback).toEqual(expect.arrayContaining(['splash', 'face-shocked']));
    expect(spec.faces.shocked).toBeUndefined();
    expect(spec.faces.happy).toBe('tongue out, laughing');
  });
  it('field errors are recorded, not fixed', () => {
    const sp = good(); sp.face = 'dark eyes';
    const { spec, check } = checkSpec(sp);
    expect(spec.face).toBe('dark eyes');
    expect(check.by_slot.field?.length).toBeGreaterThan(0);
    expect(check.fallback).not.toContain('field');
  });
  it('a stub answer for a fresh build checks clean on pose slots after the fallback', () => {
    const b = build(input, deal, stubAnswer(deal, { carried: ['astrolabe'] }));
    const { check } = checkSpec(b.spec);
    expect(check.errors_after.filter(e => e.slot !== 'field' && !/no feet or stance|does not place the|word for word/.test(e.msg))).toEqual([]); // D-1103 point 1372: those only reported
  });
});
