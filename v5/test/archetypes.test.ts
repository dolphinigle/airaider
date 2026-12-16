import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { PERSONALITY_PAIRS, GENDERS } from '../src/engine/data';
import { ARCHETYPES, ARCHETYPE_POOLS, dealArchetypes, fallbackPersona, unitArchetypes } from '../src/engine/roster';

/** every legal hand of one, two and three personality traits (one end of each pair at most) */
function hands(): string[][] {
  const out: string[][] = [];
  const go = (from: number, hand: string[]): void => {
    if (hand.length) out.push(hand);
    if (hand.length === 3) return;
    for (let i = from; i < PERSONALITY_PAIRS.length; i++) for (const t of PERSONALITY_PAIRS[i]!) go(i + 1, [...hand, t]);
  };
  go(0, []);
  return out;
}

describe('D-0619 the archetype deal', () => {
  const byName = new Map(ARCHETYPES.map(a => [a.name, a]));
  const base = (n: string) => ARCHETYPES.find(a => a.name === n || Object.values(a.words ?? {}).includes(n))!;

  it('every legal hand and gender, several seeds: six distinct, from the hand\'s pools, none clashing, no wrong-gender word, the same on a rerun', () => {
    const all = hands();
    expect(all.length).toBe(24 + 264 + 1760);
    for (const hand of all) for (const g of GENDERS) for (const seed of [1, 7, 2151]) {
      const key = `${seed}:m${hand.length}`, deal = dealArchetypes(key, hand, g);
      expect(deal).toHaveLength(6);
      expect(new Set(deal.map(d => d.name)).size).toBe(6);
      for (const d of deal) {
        const a = base(d.name);
        expect(a).toBeDefined();
        expect(a.clashes.some(c => hand.includes(c))).toBe(false);
        expect(a.gender === 'any' || a.gender === g).toBe(true);
        if (a.words) expect(d.name).toBe(a.words[g]);
        expect(hand).toContain(d.trait);
        expect(ARCHETYPE_POOLS[d.trait]).toContain(a.name);
        expect(d.what).toBe(a.what);
      }
      // evenly spread: 6 / 3+3 / 2+2+2 (pools are deep enough that no hand needs a top-up)
      for (const t of hand) expect(deal.filter(d => d.trait === t)).toHaveLength(6 / hand.length);
      expect(dealArchetypes(key, hand, g)).toEqual(deal);
    }
  });

  it('a gender that is neither gets only the any archetypes, by their neutral name; the deal varies by key', () => {
    const deal = dealArchetypes('3:m1', ['Kind', 'Diligent'], '');
    expect(deal).toHaveLength(6);
    for (const d of deal) expect(byName.get(d.name)?.gender).toBe('any');
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) seen.add(dealArchetypes(`${i}:m1`, ['Proud'], 'woman').map(d => d.name).join());
    expect(seen.size).toBeGreaterThan(20);
  });

  it('a rolled unit holds the first dealt archetype as its Persona with the AI off, and its request carries the six; no rng drawn', () => {
    const s = newGame({ seed: 7 }), rng = [...s.rng];
    for (const m of s.roster.mercs) {
      const deal = unitArchetypes(s.seed, m);
      expect(m.archetypes).toEqual([deal[0]!.name]);
      expect(m.persona).toBe(fallbackPersona(deal));
      expect(m.persona![0]).toBe(m.persona![0]!.toUpperCase());
      const req = s.ai.requests.find(r => r.kind === 'recruit' && r.ref === m.id);
      if (req?.kind === 'recruit') expect(req.archetypes.map(({ greet: _, remark: __, reply: ___, ...a }) => a)).toEqual(deal); // D-1103 point 1214: each with its dealt greeting; point 1281: and remark
    }
    unitArchetypes(s.seed, s.roster.mercs[0]!);
    expect(s.rng).toEqual(rng);
  });
});
