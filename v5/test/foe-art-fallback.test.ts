// D-1218: the 36 enemy types on the stage before their own sheets are cut (web/stage/assets.ts, web/look.ts): each shows a sheet that
// ships (its own, else its stand-in's, data/foes STAND_IN), and its hits show its own material (golems stone, the other new types flesh).
import { describe, expect, it } from 'vitest';
import { ARCHETYPES, ENEMY_TYPES, STAND_IN } from '../src/engine/data';
import { FOE_MATERIAL, foeArchSheet, foeBossImage, foeSheet, foeSlugOf, hasFoeSheet } from '../src/web/stage/assets';
import { foeTypeImg } from '../src/web/look';
import FOE_ART from '../src/web/foe-art.json';
import FOE_ARCH from '../src/web/foe-arch.json';

const typeSheets = new Set(Object.keys(FOE_ART).map(k => `img/units/foes/type/${k}`));
const archSheets = new Set(Object.keys(FOE_ARCH).map(k => `img/units/foes/arch/${k}`));

describe('D-1218: every enemy type shows a sheet that ships', () => {
  it('each of the 36 has a type sheet (its own or its stand-in\'s), and each type and archetype a sheet that exists', () => {
    expect(ENEMY_TYPES.length).toBe(36);
    for (const t of ENEMY_TYPES) {
      expect(hasFoeSheet(t.name), t.name).toBe(true);
      expect(typeSheets.has(foeSheet(t.name).base), t.name).toBe(true);
      expect(foeTypeImg(t.name, 'face')).toMatch(/^img\/units\/foes\/type\//);
      for (const a of ARCHETYPES) {
        const b = foeArchSheet(t.name, a.name).base;
        expect(typeSheets.has(b) || archSheets.has(b), `${t.name} ${a.name}: ${b}`).toBe(true);
      }
    }
    for (const [t, x] of Object.entries(STAND_IN)) expect(ENEMY_TYPES.some(e => e.name === x) && !STAND_IN[x], `${t} → ${x}`).toBe(true);
  });
  it('the material is the type\'s own, not its stand-in\'s: golems stone, zombies flesh (their stand-in, skeletons, bone)', () => {
    expect(FOE_MATERIAL[foeSlugOf('Golems')]).toBe('stone');
    expect(foeSheet('Golems').material).toBe('stone');
    expect(foeSheet('Zombies').material).toBe('flesh');
    expect(foeArchSheet('Zombies', 'Guardian').material).toBe('flesh');
    expect(foeSheet('Skeletons').material).toBe('bone');
  });
  it('uses the installed rank for battle and the installed boss splash for the intro', () => {
    const pref = 'img/units/foes/arch/';
    expect(foeArchSheet('Beasts', 'Alchemist', '', 'elite').base).toBe(pref + 'beasts--alchemist--elite');
    expect(foeArchSheet('Northern Jarldom', 'Guardian', '', 'boss').base).toBe(pref + 'northern-jarldom--guardian--boss');
    expect(foeBossImage('Northern Jarldom', 'Guardian')).toBe(pref + 'northern-jarldom--guardian--boss-splash.webp');
    const normal = foeArchSheet('Unknown', 'Guardian').base;
    expect(foeArchSheet('Unknown', 'Guardian', '', 'elite').base).toBe(normal);
    expect(foeBossImage('Unknown', 'Guardian')).toBe(normal + '-idle.webp');
  });
});
