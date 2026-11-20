// D-0818, D-0819: the four human peoples are races in their own right (Northerner, Westerner, Easterner, Southerner).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { aiRequests, newGame } from '../src/engine/index';
import { HUMAN_RACES, RACES, RACE_NAMES, RACE_STYLES, isHuman, raceForAi, raceFromAi, raceLabel, styleFits } from '../src/engine/data';
import { leanText } from '../src/engine/roster';
import { artKey, dealUnitLeans, newMerc, pickRace, whoText } from '../src/engine/roster';
import { PEOPLE_NAMES, recruitRequest } from '../src/engine/text';
import { promptFor } from '../src/ai/index';
import { seedRng } from '../src/engine/rng';
import type { Merc } from '../src/engine/types';

const raceOf = (m: Merc): string => m.traits.find(t => t.kind === 'race')!.name;
const many = (n: number, seed = 3): Merc[] => { const s = newGame({ seed }); return Array.from({ length: n }, () => newMerc(s)); };

describe('D-0818: the four human peoples', () => {
  it('"human" is no race value: no unit, lean or race pick holds it', () => {
    expect(RACES).not.toContain('human');
    const cs = newGame({ seed: 2 });
    for (const m of [...many(600), ...Array.from({ length: 200 }, () => newMerc(cs, { captive: true })), ...Array.from({ length: 100 }, () => newMerc(cs, { thrall: true }))]) {
      expect(RACES).toContain(raceOf(m));
      expect(m.traits.filter(t => t.kind === 'race')).toHaveLength(1);
    }
    for (let k = 0; k < 3000; k++) {
      expect(pickRace(seedRng(k))).not.toBe('human');
      for (const l of dealUnitLeans(seedRng(k), 5)) if (l.kind === 'race') expect(RACES).toContain(l.name);
    }
    // a nightmare request's free race ask (the Broker's Hall, D-1094 point 28): a fresh one from pickRace, else a held captive's own race trait
    const src = readFileSync(new URL('../src/engine/contracts/broker.ts', import.meta.url), 'utf8');
    expect(src).toContain("{ kind: 'race', value: pickRace(s.rng) }");
    expect(src).not.toMatch(/pick\(s\.rng, RACES\)/);
  });

  it('D-0826: every race equally common by P.roster.raceWeight, so humans are 4 in 9', () => {
    const n = 27000, counts: Record<string, number> = {};
    for (let k = 0; k < n; k++) { const r = pickRace(seedRng(k * 7 + 1)); counts[r] = (counts[r] ?? 0) + 1; }
    const humans = HUMAN_RACES.reduce((a, r) => a + (counts[r] ?? 0), 0);
    expect(humans / n).toBeGreaterThan(4 / 9 - 0.015);
    expect(humans / n).toBeLessThan(4 / 9 + 0.015);
    for (const r of RACES) { expect(counts[r]! / n, r).toBeGreaterThan(1 / 9 - 0.01); expect(counts[r]! / n, r).toBeLessThan(1 / 9 + 0.01); }
    // the roll itself: 1200 recruits, the four come up evenly among the humans
    const rolled = many(1200, 11).map(raceOf), hs = rolled.filter(isHuman);
    for (const r of HUMAN_RACES) expect(hs.filter(x => x === r).length / hs.length, r).toBeGreaterThan(0.17);
  });

  it('D-0821: one name table: the game name shown, the mask sent to the AI and mapped back; each human race has its own art key (E-0354)', () => {
    expect(HUMAN_RACES.map(raceLabel)).toEqual(['Northern human', 'Western human', 'Eastern human', 'Southern human']);
    expect(raceLabel('wolfkin')).toBe('Wolfkin');
    expect(raceForAi('easterner')).toBe('East Asian human');
    expect(raceForAi('elf')).toBe('elf');
    for (const r of RACES) { expect(raceFromAi(raceForAi(r)), r).toBe(r); expect(raceFromAi(RACE_NAMES[r].shown), r).toBe(r); }
    expect(raceFromAi('East asian human ')).toBe('easterner');
    expect(raceFromAi('human')).toBeNull();
    expect(leanText({ group: 'Trait', kind: 'race', name: 'northerner', strength: 'guaranteed' })).toBe('Guaranteed Northern human');
    const s = newGame({ seed: 5 }), m = newMerc(s, { leans: [{ group: 'Trait', kind: 'race', name: 'easterner', strength: 'guaranteed' }, { group: 'Skill', name: 'Cooking', star: 2, strength: 'guaranteed' }] });
    expect(raceOf(m)).toBe('easterner');
    expect(whoText(m)).toContain('Eastern human');
    expect(artKey(m)).toMatch(/^easterner-(man|woman)\//); // E-0354: each human race has its own sheets
    expect(styleFits('Beast form', 'southerner')).toBe(true);
    expect(styleFits('Natural weapons', 'northerner')).toBe(false);
  });

  it('one linked Style each: a room wants its people\'s Style, never another people\'s more often than any Style', () => {
    expect(HUMAN_RACES.map(r => RACE_STYLES[r])).toEqual([['Rustic'], ['Medieval'], ['Japanese'], ['Tropical']]);
    const s = newGame({ seed: 6 }), ms = Array.from({ length: 300 }, () => newMerc(s, { leans: [{ group: 'Trait', kind: 'race', name: 'northerner', strength: 'guaranteed' }] }));
    const style = (v: string): number => ms.filter(m => m.wants[0]!.value === v).length;
    expect(style('Rustic')).toBeGreaterThan(120); // about half plus its random share
    expect(style('Medieval')).toBeLessThan(50);
  });

  it('the stand-in name follows the people', () => {
    const s = newGame({ seed: 8 });
    for (let i = 0; i < 40; i++) {
      const m = newMerc(s, { leans: [{ group: 'Trait', kind: 'race', name: 'northerner', strength: 'guaranteed' }] }), w = m.traits.find(t => t.kind === 'gender')!.name;
      const [first, last] = m.name.split(' '), list = PEOPLE_NAMES.northerner!;
      expect(w === 'woman' ? list.women : list.men).toContain(first);
      expect(list.last).toContain(last);
    }
  });

  it('D-0821: the recruit and fight calls get the mask in the race word, never the game name; other races are bare', () => {
    const s = newGame({ seed: 4 });
    const card = (race: string): string => {
      const m = newMerc(s, { leans: [{ group: 'Trait', kind: 'race', name: race, strength: 'guaranteed' }] });
      s.ai.requests = [];
      recruitRequest(s, m, false);
      const req = aiRequests(s).find(r => r.kind === 'recruit' && r.ref === m.id)!;
      const user = promptFor(req).user;
      expect(user).not.toMatch(/northern human|western human|eastern human|southern human|northerner|westerner|easterner|southerner/i);
      expect(user).not.toMatch(/\b(afric\w*|arab|arabian|muslim|islamic)\b/i); // no real-world region for the southern, no religious cue (the Arabesque Style is no race cue)
      return user.split('\n').find(l => l.startsWith("A character's card"))!;
    };
    expect(card('easterner')).toMatch(/^A character's card: an East Asian human (man|woman), once/);
    expect(card('northerner')).toMatch(/^A character's card: a Nordic or Slavic human (man|woman), once/);
    expect(card('westerner')).toMatch(/^A character's card: a European or Greco-Roman human (man|woman), once/);
    expect(card('southerner')).toMatch(/^A character's card: a Persian or Polynesian human (man|woman), once/);
    expect(card('wolfkin')).toMatch(/^A character's card: a wolfkin (man|woman), once/);
    expect(Object.values(RACE_NAMES).map(x => `${x.shown} ${x.ai}`).join(' ')).not.toMatch(/\b(afric\w*|black)\b/i);
  });
});

describe('D-0825: the pinned recruit prompts carry each mask in place', () => {
  it('test/prompts/recruit*.txt hold the four masks, each ending in "human", and no game name', () => {
    const pin = (k: string): string => readFileSync(new URL(`./prompts/${k}.txt`, import.meta.url), 'utf8');
    expect(pin('recruit')).toContain("A character's card: a Nordic or Slavic human ");
    expect(pin('recruit-westerner')).toContain("A character's card: a European or Greco-Roman human ");
    expect(pin('recruit-easterner')).toContain("A character's card: an East Asian human ");
    expect(pin('recruit-southerner')).toContain("A character's card: a Persian or Polynesian human ");
    for (const r of HUMAN_RACES) expect(RACE_NAMES[r].ai).toMatch(/ human$/);
    for (const k of ['recruit', 'recruit-westerner', 'recruit-easterner', 'recruit-southerner']) expect(pin(k)).not.toMatch(/(northern|western|eastern|southern) human/i);
  });
});
