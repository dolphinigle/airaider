// D-1209 (docs/design/unit-redraw.md section 4 step 1): the regenerate's suggestion deal, deal.py's rules on v5's rng.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newGame } from '../../src/engine';
import { newMerc } from '../../src/engine/roster';
import { dealSuggestions, workKey, type PoseArchetype } from '../../src/unitart/deal';
import POSES from '../../src/unitart/data/poses.json';
import { artInput, type ArtInput } from '../../src/unitart/input';
import { renderWrite } from '../../src/unitart/write';

const PA = POSES as unknown as Record<string, PoseArchetype[]> & { work: Record<string, PoseArchetype[]> };
const base: ArtInput = {
  id: 'm1', name: 'Test', race: 'orc', gender: 'man', background: 'Smith', weapon: 'longbow', styles: ['Bow'], battle: ['Ranged'],
  traits: ['Brave'], personality: ['Brave'], archetypes: ['sweetheart'], persona: 'Kind soul', bio: 'A smith.', workSkills: ['Smithing'],
  body: 'bara', heightCm: 190, job: 'Smithing',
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
      expect(Object.keys(d.poses).sort()).toEqual([...Object.keys(PA), 'splash'].sort());
      for (const [slot, ideas] of Object.entries(d.poses)) expect(ideas, slot).toHaveLength(3);
    }
  });
  it('the pose ideas fit the kit; work ideas are the trade\'s', () => {
    for (const seed of seeds.slice(0, 10)) {
      const d = dealSuggestions(base, seed);
      for (const [slot, ideas] of Object.entries(d.poses)) {
        if (slot === 'splash') continue; // inspirations, no pose of this slot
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

describe('D-1103 point 2034: what the splash, the faces and a thrall\'s look are dealt', () => {
  const many = Array.from({ length: 400 }, (_, i) => i * 31 + 7), th: ArtInput = { ...base, thrall: true, battle: [], styles: [], weapon: undefined, disposition: 'Defiant' };
  it('three splash inspirations of the gender, a merc\'s for a merc, never its own job\'s, about 50/40/10 over many units', () => {
    const kinds: Record<string, number> = {};
    for (const seed of many) for (const x of dealSuggestions(base, seed).poses.splash!) {
      kinds[x.name] = (kinds[x.name] ?? 0) + 1;
      expect(['smithing', 'bow']).not.toContain(x.id);
      expect(x.line).toMatch(/^He /);
    }
    const n = Object.values(kinds).reduce((a, b) => a + b, 0);
    expect(n).toBe(many.length * 3);
    for (const [k, share] of [['movement', 0.5], ['attitude', 0.4], ['quiet', 0.1]] as const) expect(Math.abs(kinds[k]! / n - share), k).toBeLessThan(0.05);
    expect(dealSuggestions(th, 3).poses.splash!.every(x => x.line.startsWith('He '))).toBe(true);
    expect(dealSuggestions({ ...th, gender: 'woman', body: 'curvy' }, 3).poses.splash!.every(x => x.line.startsWith('She '))).toBe(true);
  });
  it('two approved face sets, a wolf\'s ears and muzzle only for a furry man', () => {
    for (const seed of many.slice(0, 60)) {
      const f = dealSuggestions(base, seed).suggest.faces!;
      expect(f).toHaveLength(2);
      for (const set of f) { expect(set).toHaveLength(4); expect(set.join(' ')).not.toMatch(/\b(muzzle|ears?|fangs?|snout)\b/); }
    }
  });
  it('a thrall\'s clothes are rags or worn-out clothes, half and half, and its restraints are written ones of its weight', () => {
    let rags = 0;
    for (const seed of many) {
      const d = dealSuggestions(th, seed);
      if (d.worn === 'rags') rags++;
      expect(d.suggest.clothes).toHaveLength(4);
      expect(d.suggest.clothes.every(x => x.family === d.worn)).toBe(true);
      expect(d.suggest.restraints).toHaveLength(3); // Defiant: never none
      expect(d.suggest.gear.length).toBeGreaterThan(2);
    }
    expect(Math.abs(rags / many.length - 0.5)).toBeLessThan(0.08);
    expect(dealSuggestions(base, 4)).not.toHaveProperty('worn');
    expect(dealSuggestions(base, 4).suggest).not.toHaveProperty('restraints');
  });
  it('the pools name no elf ear by its length, and a merc is never offered a thrall\'s rags', () => {
    for (const race of ['elf', 'northerner', 'dragonkin']) for (const seed of many.slice(0, 60)) {
      const s = dealSuggestions({ ...base, race, ...(race === 'dragonkin' ? { fur: 'scales' as const } : {}) }, seed).suggest;
      for (const a of s.appearance) expect(a.face).not.toMatch(/\b(long|slender|very)[^,;]* ears?\b/i);
      for (const x of s.look) expect(x.from).not.toMatch(/\bthrall\b/i);
    }
  });
});

describe('the designer\'s hotfix 2026-12-21: the redraw reads the main skill (D-1103 point 1019)', () => {
  it('a thrall tied Magic and Animal Handling with Magic as its main is drawn as Magic, not the alphabetically first', () => {
    const s = newGame({ seed: 11 });
    const th = { ...newMerc(s, { id: 'th9' }), thrall: true as const };
    th.skills = { ...th.skills, Magic: { star: 3, level: 9, xp: 0 }, 'Animal Handling': { star: 3, level: 9, xp: 0 } } as typeof th.skills;
    th.main = 'Magic';
    expect(artInput(th).job).toBe('Magic');
    expect(artInput(th).main).toBe('Magic');
    th.main = 'Animal Handling';
    expect(artInput(th).job).toBe('Animal Handling');
  });
  it('a merc\'s work pose is its main skill when that is a work one, else its trade; the writer names the main skill', () => {
    const s = newGame({ seed: 11 });
    const m = newMerc(s, { id: 'm90' });
    m.skills = { ...m.skills, Smithing: { star: 3, level: 9, xp: 0 }, Mining: { star: 3, level: 9, xp: 0 } } as typeof m.skills;
    m.main = 'Smithing'; m.job = 'Mining';
    expect(artInput(m).job).toBe('Smithing');
    m.skills = { ...m.skills, Magic: { star: 4, level: 9, xp: 0 } } as typeof m.skills;
    m.main = 'Magic';
    const input = artInput(m);
    expect(input.job).toBe('Mining');
    expect(renderWrite(input, dealSuggestions(input, 1)).user).toMatch(/^Main skill: Magic\. The art centres on it/m);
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
