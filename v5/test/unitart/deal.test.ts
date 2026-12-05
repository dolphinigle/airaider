// D-1209 (docs/design/unit-art.md section 4 step 1): the regenerate's suggestion deal, deal.py's rules on v5's rng.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newGame } from '../../src/engine';
import { newMerc } from '../../src/engine/roster';
import { COVER, dealSuggestions, workKey, type PoseArchetype } from '../../src/unitart/deal';
import POSES from '../../src/unitart/data/poses.json';
import { artInput, type ArtInput } from '../../src/unitart/input';

const PA = POSES as unknown as Record<string, PoseArchetype[]> & { work: Record<string, PoseArchetype[]> };
const base: ArtInput = {
  id: 'm1', name: 'Test', race: 'orc', gender: 'man', background: 'Smith', weapon: 'longbow', styles: ['Bow'], battle: ['Ranged'],
  traits: ['Brave'], personality: ['Brave'], archetypes: ['sweetheart'], persona: 'Kind soul', bio: 'A smith.', workSkills: ['Smithing'],
  body: 'bara', heightCm: 190, bulge: true, job: 'Smithing',
};
const seeds = Array.from({ length: 40 }, (_, i) => 1000 + i * 7919);

describe('dealSuggestions', () => {
  it('D-1103 point 1008: three written looks from the table rows of the merc\'s own fur, its body type first', () => {
    const POOLS = JSON.parse(readFileSync(new URL('../../src/unitart/data/pools.json', import.meta.url), 'utf8')) as Record<string, { face: string; furry: string; body: string }[]>;
    const furOf = (t: string, face: string) => POOLS[t]!.find(x => x.face === face)!;
    for (const [race, fur, table, n0] of [['wolfkin', 'furry', 'wolfkin-man', 3], ['catfolk', 'ears', 'catkin-man', 2]] as const) {
      const w: ArtInput = { ...base, race, fur, body: 'bara' };
      let same = 0, n = 0;
      for (const seed of seeds) {
        const ap = dealSuggestions(w, seed).suggest.appearance;
        expect(ap).toHaveLength(n0); // catkin men: two ears rows in the table
        expect(new Set(ap.map(x => x.face)).size).toBe(n0);
        for (const x of ap) { const row = furOf(table, x.face); expect(row.furry).toBe(fur); expect(x.body.length).toBeGreaterThan(20); n++; if (row.body === w.body) same++; }
      }
      if (fur === 'furry') expect(same / n).toBe(1); // the table has three or more of its body type: only those
    }
    const human = dealSuggestions(base, 3).suggest.appearance; // an orc: the skin rows
    expect(human.every(x => furOf('orc-man', x.face).furry === 'none')).toBe(true);
  });
  it('is fixed per seed and changes with it', () => {
    expect(dealSuggestions(base, 5)).toEqual(dealSuggestions(base, 5));
    expect(dealSuggestions(base, 5)).not.toEqual(dealSuggestions(base, 6));
  });
  it('deals 4 looks, 4 outfits, 9 unique colours, 4 gear lines and 3 ideas a slot', () => {
    for (const seed of seeds.slice(0, 10)) {
      const d = dealSuggestions(base, seed);
      expect([d.suggest.look.length, d.suggest.clothes.length, d.suggest.gear.length]).toEqual([4, 4, 4]);
      expect(d.suggest.colours).toHaveLength(9);
      expect(new Set(d.suggest.colours.map(c => c.hex)).size).toBe(9);
      for (const c of d.suggest.colours) expect(c.hex).toMatch(/^#[0-9a-f]{6}$/);
      expect(Object.keys(d.poses).sort()).toEqual(Object.keys(PA).sort());
      for (const [slot, ideas] of Object.entries(d.poses)) expect(ideas, slot).toHaveLength(3);
    }
  });
  it('a large-bulge man never gets an outfit with a front flap, apron, kilt or robe (D-0838)', () => {
    for (const seed of seeds) for (const c of dealSuggestions(base, seed).suggest.clothes) expect(c.line).not.toMatch(COVER);
    const plain = seeds.flatMap(seed => dealSuggestions({ ...base, bulge: false }, seed).suggest.clothes);
    expect(plain.some(c => COVER.test(c.line))).toBe(true); // the filter is what keeps them out
  });
  it('the pose ideas fit the kit; work ideas are the trade\'s', () => {
    for (const seed of seeds.slice(0, 10)) {
      const d = dealSuggestions(base, seed);
      for (const [slot, ideas] of Object.entries(d.poses)) {
        if (slot === 'work') { for (const a of ideas) expect(PA.work.Smithing!.map(x => x.id)).toContain(a.id); continue; }
        for (const a of ideas) {
          const kits = PA[slot]!.find(x => x.id === a.id)!.kits ?? ['any'];
          expect(kits.includes('any') || kits.includes('bow'), `${slot} ${a.id} ${kits}`).toBe(true);
        }
      }
    }
    const handler = dealSuggestions({ ...base, job: 'Animal Handling', workSkills: ['Animal Handling'] }, 3);
    expect(workKey('Animal Handling')).toBe('Animal handling');
    for (const a of handler.poses.work!) expect(PA.work['Animal handling']!.map(x => x.id)).toContain(a.id);
  });
  it('a non-fighter has the tool kit and its trade\'s gear', () => {
    const d = dealSuggestions({ ...base, weapon: undefined, styles: [], battle: [] }, 9);
    expect(d.kit).toBe('tool');
    expect(d.suggest.gear).toHaveLength(4);
  });
  it('Beast form ideas only for the Beast form style', () => {
    const fist = { ...base, weapon: 'fists', styles: ['Unarmed'], battle: ['Melee'] };
    const beastly = (x: ArtInput) => seeds.flatMap(seed => Object.values(dealSuggestions(x, seed).poses).flat()).filter(a => /beast/i.test(a.id + a.name));
    expect(beastly(fist)).toEqual([]);
    expect(beastly({ ...fist, styles: ['Beast form'] }).length).toBeGreaterThan(0);
  });
  it('leans the looks toward the merc\'s temperaments', () => {
    const d = dealSuggestions(base, 1);
    expect(d.temperaments).toEqual(['Devoted']);
  });
  it('takes a fresh v5 merc whole (artInput)', () => {
    const s = newGame({ seed: 11 });
    for (let i = 0; i < 6; i++) {
      const m = newMerc(s, { id: `m${50 + i}` }), input = artInput(m);
      expect(input.workSkills[0]).toBe(input.job);
      expect(input.body).toBeTruthy();
      const d = dealSuggestions(input, i);
      expect(d.suggest.look).toHaveLength(4);
      expect(d.poses.work!.length).toBe(3);
    }
  });
});

describe('D-1103 point 1040: a thrown kit is dealt throws', () => {
  it('no whip or rope crack among the attack ideas of a thrown kit (its first idea is the check\'s fallback)', () => {
    const poses = POSES as unknown as Record<string, { id: string; line: string; kits?: string[] }[]>;
    const thrown = poses.attack!.filter(a => (a.kits ?? []).includes('thrown'));
    expect(thrown.length).toBeGreaterThan(0);
    for (const a of thrown) expect(a.line, a.id).not.toMatch(/\bwhip\b|\brope\b/);
  });
});
