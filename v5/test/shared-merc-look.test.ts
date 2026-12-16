import { describe, expect, it, vi } from 'vitest';
import type { ArtUnit } from '../src/unitart/shared';
import { artKey } from '../src/engine/roster';
import { setBaseOf } from '../src/unitart/input';
import { installedLook, sharedLookId } from '../src/unitart/shared';
import { artBase, frameClass, mercFace, mercPlay, sheetCm, shownCm, spriteBase } from '../src/web/look';
import { mercSheetOf } from '../src/web/stage/assets';
import evenLooks from '../src/unitart/data/even-looks.json';
import installedMock from '../../v6/tools/merc-looks/installed.json';
import mapping from '../../v6/tools/merc-looks/mapping.json';
import styleMapping from '../../v6/tools/merc-looks/style-mapping.json';

vi.mock('../../v6/tools/merc-looks/installed.json', () => ({
  default: {
    'westerner-man/intimidation-6': {
      base: 'img/units/shared/westerner-man/intimidation-6', cm: 183, drawnCm: 183,
      canvas: 'v3', source: 'playtest:Coemgenus Otho',
    },
    'northerner-man/intimidation-3': {
      base: 'img/units/shared/northerner-man/intimidation-3', cm: 190,
      canvas: 'v3', source: 'E-0450:test',
    },
    'northerner-man/intimidation-5': {
      base: 'img/units/northerner-man/intimidation', cm: 191,
      canvas: 'stock', source: 'E-0354:test',
    },
    'northerner-man/intimidation-6': {
      base: 'img/units/shared/northerner-man/intimidation-6', cm: 189, drawnCm: 189,
      canvas: 'v3', source: 'E-0518:test',
    },
    'northerner-man/thrall-doctor-6': {
      base: 'img/units/shared/northerner-man/thrall-doctor-6',
      cm: 186,
      drawnCm: 186,
      canvas: 'v3',
      source: 'playtest:Solberg Andersson',
    },
    'wolfkin-man/two-handed-heavy-8': {
      base: 'img/units/shared/wolfkin-man/two-handed-heavy-8',
      cm: 192,
      drawnCm: 192,
      canvas: 'v3',
      source: 'playtest:Blidger Rowanpelt',
    },
    'wolfkin-man/two-handed-heavy-7': {
      base: 'img/units/shared/wolfkin-man/two-handed-heavy-7',
      cm: 192,
      drawnCm: 192,
      canvas: 'v3',
      source: 'playtest:Blidger Rowanpelt',
    },
    'wolfkin-man/ranged-6': {
      base: 'img/units/shared/wolfkin-man/ranged-6',
      cm: 192,
      drawnCm: 165,
      canvas: 'v3',
      source: 'E-0450:test',
    },
    'wolfkin-man/ranged-3': {
      base: 'img/units/shared/wolfkin-man/ranged-3',
      cm: 189,
      canvas: 'v3',
      source: 'E-0450:test',
    },
    'wolfkin-man/throwing-5': {
      base: 'img/units/shared/wolfkin-man/throwing-5',
      cm: 190,
      canvas: 'v3',
      source: 'E-0484:test',
    },
  },
}));

const unit: ArtUnit = {
  traits: [{ kind: 'race', name: 'wolfkin' }, { kind: 'gender', name: 'man' }],
  skills: { Ranged: { star: 5, level: 1, xp: 0 } },
  archetypes: ['trickster', 'gentle giant'],
  heightCm: 200,
};
const style = (name: string, skill?: 'Melee' | 'Ranged' | 'Magic' | 'Spirit') => ({ kind: 'style' as const, name, skill });
const thrower = { ...unit, traits: [...unit.traits, style('Throwing', 'Ranged')], archetypes: ['cynic'] }; // planned on the drawn ranged-6
const SHARED = 'img/units/shared/wolfkin-man/ranged-6';

describe('an installed shared merc look', () => {
  it('selects an approved work look through the primary archetype alias', () => {
    const intimidator: ArtUnit = {
      traits: [{ kind: 'race', name: 'westerner' }, { kind: 'gender', name: 'man' }],
      skills: { Intimidation: { star: 5, level: 1, xp: 0 } }, archetypes: ['ruthless pragmatist'],
    };
    const base = 'img/units/shared/westerner-man/intimidation-6';
    expect(sharedLookId(intimidator)).toBe('westerner-man/intimidation-6');
    expect(artBase(intimidator)).toBe(base);
    expect(mercSheetOf(intimidator)).toMatchObject({ base, drawnCm: 183 });
    expect(setBaseOf(intimidator)).toBe(base);
    expect(setBaseOf(intimidator, () => false)).toBe('img/units/westerner-man/intimidation');
  });
  it('spreads an Intimidation look that is not drawn yet over the group\'s drawn ones, stock counted as one', () => {
    const intimidator: ArtUnit = {
      traits: [{ kind: 'race', name: 'northerner' }, { kind: 'gender', name: 'man' }],
      skills: { Intimidation: { star: 5, level: 1, xp: 0 } }, archetypes: ['old hand'],
    };
    const current = 'img/units/shared/northerner-man/intimidation-6', stock = 'img/units/northerner-man/intimidation';
    const third = 'img/units/shared/northerner-man/intimidation-3';
    expect(sharedLookId(intimidator)).toBe('northerner-man/intimidation-6');
    expect(artBase(intimidator)).toBe(current);
    expect(mercSheetOf(intimidator)).toMatchObject({ base: current, drawnCm: 189 });
    expect([third, stock]).toContain(setBaseOf(intimidator, base => base !== current));
    expect(setBaseOf(intimidator, () => false)).toBe(stock);
    const pending = { ...intimidator, archetypes: ['showman'] };
    expect(sharedLookId(pending)).toBe('northerner-man/intimidation-7');
    expect([current, third, stock]).toContain(artBase(pending));
    expect(setBaseOf(pending, () => false)).toBe(stock);
  });
  it('uses a disposition-matched approved thrall set and retains explicit private identities', () => {
    const base = 'img/units/shared/northerner-man/thrall-doctor-6';
    const doctor: ArtUnit = {
      traits: [{ kind: 'race', name: 'northerner' }, { kind: 'gender', name: 'man' }],
      skills: { Doctor: { star: 5, level: 1, xp: 0 } },
      archetypes: ['slacker', 'casanova'],
      disposition: 'Unruffled',
      thrall: true,
    };
    for (const held of [doctor, { ...doctor, disposition: 'Charmer' },
      { ...doctor, thrall: false, captive: true }, { ...doctor, art: 'northerner-man/thrall-doctor' }]) {
      expect(sharedLookId(held)).toBe('northerner-man/thrall-doctor-6');
      expect(artBase(held)).toBe(base);
      expect(mercFace(held, 'happy')).toBe(`${base}-face-happy.webp`);
      expect(mercSheetOf(held)).toMatchObject({ base, drawnCm: 186 });
      expect(setBaseOf(held)).toBe(base);
      expect(setBaseOf(held, () => false)).toBeNull();
      expect(installedLook(held, () => false)).toBeUndefined();
    }
    expect(artBase({ ...doctor, disposition: 'Devoted' })).toBe('img/units/northerner-man/thrall-doctor');
    expect(artBase({ ...doctor, art: 'northerner-man/thrall-cooking' })).toBe('img/units/northerner-man/thrall-cooking');
    expect(artBase({ ...doctor, artSet: { base: 'img/gen/solberg/u', drawnCm: 186, checks: { ok: true, flags: [] }, costUsd: 0, week: 4 } })).toBe('img/gen/solberg/u');
  });
  it('selects approved playtest art appended beyond the original six style options', () => {
    for (const [archetype, slot] of [['cool guy', 7], ['born leader', 7], ['reluctant hero', 8], ['genius', 8]] as const) {
      const base = `img/units/shared/wolfkin-man/two-handed-heavy-${slot}`;
      const captain: ArtUnit = { ...unit,
        skills: { Melee: { star: 5, level: 1, xp: 0 } },
        traits: [...unit.traits, style('Two-handed heavy', 'Melee')],
        archetypes: [archetype],
      };
      expect(sharedLookId(captain)).toBe(`wolfkin-man/two-handed-heavy-${slot}`);
      expect(artBase(captain)).toBe(base);
      expect(mercFace(captain, 'happy')).toBe(`${base}-face-happy.webp`);
      expect(mercSheetOf(captain)).toMatchObject({ base, drawnCm: 192 });
      expect(setBaseOf(captain, () => false)).toBe('img/units/wolfkin-man/two-handed-heavy');
    }
  });
  it('uses the canonical primary and one base for poses, faces, scale and effects', () => {
    expect(sharedLookId(thrower)).toBe('wolfkin-man/ranged-6');
    expect(artBase(thrower)).toBe(SHARED);
    expect(mercFace(thrower, 'happy')).toBe(`${SHARED}-face-happy.webp`);
    expect(mercPlay(thrower, 'walk')?.src).toEqual([`${SHARED}-walk.webp`, `${SHARED}-walk-b.webp`]);
    expect(frameClass(`${SHARED}-attack.webp`)).toBe('v3 wide');
    expect(sheetCm(thrower)).toBe(165);
    expect(shownCm({ ...thrower, heightCm: undefined })).toBe(192);
    expect(mercSheetOf(thrower)).toMatchObject({ base: SHARED, cm: 200, drawnCm: 165 });
    expect(setBaseOf(thrower)).toBe(SHARED);
  });
  it('uses its class stock art when no fighting style can be read', () => {
    expect(installedLook(unit)).toBeUndefined();
    expect(artBase(unit)).toBe('img/units/wolfkin-man/bow');
    expect(artBase({ ...unit, traits: [...unit.traits, style('Throwing', 'Melee')] })).toBe('img/units/wolfkin-man/bow');
  });
  it('prefers a newly installed concept and spreads over the group\'s drawn looks if its files are missing', () => {
    const blunt = { ...thrower, archetypes: ['blunt'] };
    const current = 'img/units/shared/wolfkin-man/throwing-5';
    expect(sharedLookId(blunt)).toBe('wolfkin-man/throwing-5');
    expect(artBase(blunt)).toBe(current);
    expect(['img/units/shared/wolfkin-man/ranged-3', SHARED]).toContain(setBaseOf(blunt, base => base !== current));
    expect(setBaseOf(blunt, () => false)).toBe('img/units/wolfkin-man/throwing');
    expect(sharedLookId({ ...thrower, archetypes: ['scary softie'] })).toMatch(/^wolfkin-man\//);
    expect(sharedLookId({ ...thrower, archetypes: ['brainwashed'] })).toBe(sharedLookId({ ...thrower, archetypes: ['stepford smiler'] })); // D-1103 point 1386
  });
  it('uses the tag of the actual fighting class ahead of earlier and untagged styles', () => {
    const spirit = {
      ...unit,
      skills: { ...unit.skills, Spirit: { star: 2, level: 1, xp: 0 } },
      battle: [{ skill: 'Spirit' as const, ability: 'cleave', mods: [], name: 'Test' }],
      traits: [...unit.traits, style('Throwing', 'Ranged'), style('Nature'), style('Faith', 'Spirit')],
      archetypes: ['cynic'],
    };
    expect(sharedLookId(spirit)).toMatch(/^wolfkin-man\/faith-\d$/);
    expect(artKey(spirit)).toBe('wolfkin-man/faith');
    expect(artBase(spirit)).toBe('img/units/wolfkin-man/faith');
    expect(mercSheetOf(spirit)?.base).toBe('img/units/wolfkin-man/faith');
    expect(setBaseOf(spirit)).toBe('img/units/wolfkin-man/faith');
    const nature = { ...spirit, traits: spirit.traits.slice(0, -1) };
    expect(artKey(nature)).toBe('wolfkin-man/spirit-nature');
    expect(artKey({ ...nature, main: 'Nature', skills: { ...nature.skills, Nature: { star: 1, level: 1, xp: 0 } } })).toBe('wolfkin-man/nature');
    expect(artKey({ ...spirit, traits: [...unit.traits, style('Unorthodox', 'Spirit')] })).toBe('wolfkin-man/unorthodox-spirit');
  });
  it('uses the catkin Natural weapons group for an older catfolk Beast form trait', () => {
    const claw: ArtUnit = { ...unit,
      skills: { Melee: { star: 5, level: 1, xp: 0 } },
      traits: [{ kind: 'race' as const, name: 'catfolk' }, unit.traits[1]!, style('Beast form', 'Melee')],
      archetypes: ['blunt'],
    };
    expect(sharedLookId(claw)).toMatch(/^catkin-man\/natural-weapons-\d$/);
    expect(artKey(claw)).toBe('catkin-man/natural-weapons');
  });
  it('keeps pinned, captive, thrall and custom art identities', () => {
    expect(artBase({ ...unit, art: 'wolfkin-man/crossbow' })).toBe('img/units/wolfkin-man/crossbow');
    expect(artBase({ ...unit, captive: true })).toBe('img/units/wolfkin-man/thrall-ranged');
    expect(artBase({ ...unit, thrall: true })).toBe('img/units/wolfkin-man/thrall-ranged');
    expect(artBase({ ...unit, artSet: { base: 'img/gen/kept/u', drawnCm: 185, checks: { ok: true, flags: [] }, costUsd: 0, week: 4 } })).toBe('img/gen/kept/u');
  });
  it('keeps a private splash and faces with the compatible shared sprites', () => {
    const base = 'img/gen/kept/u';
    const privateSplash: ArtUnit = { ...thrower, artSet: { base, splashOnly: true, drawnCm: 185, checks: { ok: true, flags: [] }, costUsd: 0, week: 4 } };
    expect(artBase(privateSplash)).toBe(base);
    expect(mercFace(privateSplash, 'happy')).toBe(`${base}-face-happy.webp`);
    expect(spriteBase(privateSplash)).toBe(SHARED);
    expect(mercSheetOf(privateSplash)?.base).toBe(SHARED);
  });
});

// D-1235 / D-1250 evened: each picture of a group covers floor(n/k) or ceil(n/k) of its n archetypes (scripts/even-looks.mjs).
const EVEN = evenLooks as unknown as { archetypes: string[]; work: Record<string, [number[], string]>; style: Record<string, string> };
const STYLES = styleMapping as unknown as { archetypes: string[]; tables: Record<string, Record<string, Record<string, [(string | null)[], string, string]>>> };
const spread = (digits: string, k: number): number[] => {
  const c = Array(k).fill(0);
  for (const d of digits) if (d !== '-') c[Number(d)]++;
  return c;
};
describe('the evened merc look plan', () => {
  it('has every group within one archetype of even', () => {
    let groups = 0;
    for (const [key, [ids, digits]] of Object.entries(EVEN.work)) {
      const c = spread(digits, ids.length);
      expect(Math.max(...c) - Math.min(...c), key).toBeLessThanOrEqual(1);
      groups++;
    }
    for (const [key, digits] of Object.entries(EVEN.style)) {
      const [table, cls, name] = key.split('/') as [string, string, string];
      const c = spread(digits, STYLES.tables[table]![cls]![name]![0].length);
      expect(Math.max(...c) - Math.min(...c), key).toBeLessThanOrEqual(1);
      groups++;
    }
    expect(groups).toBe(306 + 504);
  });
  it('keeps the archetypes the sources leave out of a group out', () => {
    const at = (n: string) => EVEN.archetypes.indexOf(n);
    for (const [key, digits] of Object.entries(EVEN.style)) {
      const [table, cls, name] = key.split('/') as [string, string, string];
      const [, source] = STYLES.tables[table]![cls]![name]!;
      STYLES.archetypes.forEach((n, i) => expect(digits[at(n)] === '-', `${key} ${n}`).toBe(source[i] === '-'));
    }
    for (const [key, [, digits]] of Object.entries(EVEN.work)) {
      const [table, skill] = key.split('/') as [string, string];
      const row = (mapping as Record<string, Record<string, Record<string, string>>>)[table]![skill]!;
      for (const n of Object.keys(row)) expect(digits[at(n)], `${key} ${n}`).not.toBe('-');
      expect(digits.split('').filter(d => d !== '-').length - Object.keys(row).length, key).toBeLessThanOrEqual(15); // the aliased ones
    }
  });
});

describe('a merc look that is not drawn yet', () => {
  const INSTALLED = installedMock as Record<string, { base: string; canvas: string }>;
  const group = 'wolfkin-man/ranged/Throwing', ids = STYLES.tables['wolfkin-man']!.ranged!.Throwing![0] as string[];
  const names = EVEN.archetypes.filter((_, i) => EVEN.style[group]![i] !== '-');
  const unitOf = (archetype: string): ArtUnit => ({ ...thrower, archetypes: [archetype] });
  const drawn = ids.filter(id => INSTALLED[id]).map(id => INSTALLED[id]!.base);
  it('always shows the archetype\'s own picture when it is drawn', () => {
    let own = 0;
    for (const n of names) {
      const planned = sharedLookId(unitOf(n))!;
      if (!INSTALLED[planned]) continue;
      expect(installedLook(unitOf(n))?.base, n).toBe(INSTALLED[planned]!.base);
      own++;
    }
    expect(own).toBeGreaterThan(40);
  });
  it('spreads over the drawn pictures of the same race, gender and style, never another', () => {
    const shown = new Map<string, number>();
    for (const n of names) {
      const base = installedLook(unitOf(n))?.base;
      expect(drawn, n).toContain(base);
      shown.set(base!, (shown.get(base!) ?? 0) + 1);
    }
    expect(shown.size).toBe(drawn.length);
    expect(Math.min(...shown.values())).toBeGreaterThan(names.length / drawn.length / 2);
    expect(installedLook(unitOf('sweetheart'), () => false)).toBeUndefined(); // nothing drawn: its stock art
  });
  it('gives the same picture again, and a newly drawn picture takes archetypes only from the spread', () => {
    const without = (base: string) => (b: string) => b !== base;
    const added = drawn[0]!;
    let moved = 0;
    for (const n of names) {
      const before = installedLook(unitOf(n), without(added))?.base, now = installedLook(unitOf(n))?.base;
      expect(installedLook(unitOf(n))?.base).toBe(now);
      if (before !== now) { expect(now, n).toBe(added); moved++; }
    }
    expect(moved).toBeGreaterThan(0);
  });
  it('counts a worker group\'s stock art as one of its pictures', () => {
    const seen = new Set<string | undefined>();
    for (const n of EVEN.archetypes) {
      const m: ArtUnit = { traits: [{ kind: 'race', name: 'westerner' }, { kind: 'gender', name: 'man' }], skills: { Intimidation: { star: 5, level: 1, xp: 0 } }, archetypes: [n] };
      const look = installedLook(m);
      expect(look === undefined || look.base.startsWith('img/units/shared/westerner-man/intimidation-'), n).toBe(true);
      seen.add(look?.base);
    }
    expect(seen.size).toBe(2); // the one drawn look and stock
  });
  it('leaves thralls alone', () => {
    const thrall = (archetype: string): ArtUnit => ({ ...unit, thrall: true, archetypes: [archetype] });
    expect(artBase(thrall('sweetheart'))).toBe(artBase(thrall('jerk')));
    expect(installedLook(thrall('sweetheart'), () => false)).toBeUndefined();
  });
});
