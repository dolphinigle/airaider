import { describe, expect, it, vi } from 'vitest';
import type { ArtUnit } from '../src/unitart/shared';
import { installedLook, sharedLookId } from '../src/unitart/shared';
import { artBase, frameClass, mercFace, mercPlay, sheetCm, shownCm } from '../src/web/look';
import { mercSheetOf } from '../src/web/stage/assets';

vi.mock('../../v6/tools/merc-looks/installed.json', () => ({
  default: {
    'wolfkin-man/ranged-6': {
      base: 'img/units/shared/wolfkin-man/ranged-6',
      cm: 192,
      drawnCm: 165,
      canvas: 'v3',
      source: 'E-0450:test',
    },
  },
}));

const unit: ArtUnit = {
  traits: [{ kind: 'race', name: 'wolfkin' }, { kind: 'gender', name: 'man' }],
  skills: { Ranged: { star: 5, level: 1, xp: 0 } },
  archetypes: ['trickster', 'gentle giant'],
  heightCm: 200,
};
const SHARED = 'img/units/shared/wolfkin-man/ranged-6';

describe('an installed shared merc look', () => {
  it('uses the canonical primary and one base for poses, faces, scale and effects', () => {
    expect(sharedLookId(unit)).toBe('wolfkin-man/ranged-6');
    expect(artBase(unit)).toBe(SHARED);
    expect(mercFace(unit, 'happy')).toBe(`${SHARED}-face-happy.webp`);
    expect(mercPlay(unit, 'walk')?.src).toEqual([`${SHARED}-walk.webp`, `${SHARED}-walk-b.webp`]);
    expect(frameClass(`${SHARED}-attack.webp`)).toBe('v3 wide');
    expect(sheetCm(unit)).toBe(165);
    expect(shownCm({ ...unit, heightCm: undefined })).toBe(192);
    expect(mercSheetOf(unit)).toMatchObject({ base: SHARED, cm: 200, drawnCm: 165 });
  });
  it('keeps the old path when the primary has no installed look', () => {
    const other = { ...unit, archetypes: ['gentle giant', 'trickster'] };
    expect(installedLook(other)).toBeUndefined();
    expect(artBase(other)).toBe('img/units/wolfkin-man/bow');
    expect(artBase({ ...unit, archetypes: undefined })).toBe('img/units/wolfkin-man/bow');
  });
  it('picks a fighter look among the three drawn for its style by archetype (E-0473, D-1103 point 1206)', () => {
    const style = (name: string) => [...unit.traits, { kind: 'style' as const, name, skill: 'Ranged' as const }];
    expect(sharedLookId({ ...unit, traits: style('Throwing'), archetypes: ['cynic'] })).toBe('wolfkin-man/ranged-6');
    expect(sharedLookId({ ...unit, traits: style('Throwing'), archetypes: ['big brother'] })).toBe('wolfkin-man/throwing-3');
    expect(installedLook({ ...unit, traits: style('Throwing'), archetypes: ['big brother'] })).toBeUndefined(); // not drawn yet: the stock set
    const brawler = { ...unit, skills: { Melee: { star: 5, level: 1, xp: 0 } }, traits: [...unit.traits, { kind: 'style' as const, name: 'Beast form', skill: 'Melee' as const }] };
    expect(sharedLookId({ ...brawler, archetypes: ['blunt'] })).toBe('wolfkin-man/natural-weapons-3'); // a beast race's Beast form reads its Natural weapons row
  });
  it('keeps pinned, captive, thrall and custom art identities', () => {
    expect(artBase({ ...unit, art: 'wolfkin-man/crossbow' })).toBe('img/units/wolfkin-man/crossbow');
    expect(artBase({ ...unit, captive: true })).toBe('img/units/wolfkin-man/thrall-ranged');
    expect(artBase({ ...unit, thrall: true })).toBe('img/units/wolfkin-man/thrall-ranged');
    expect(artBase({ ...unit, artSet: { base: 'img/gen/kept/u', drawnCm: 185, checks: { ok: true, flags: [] }, costUsd: 0, week: 4 } })).toBe('img/gen/kept/u');
  });
});
