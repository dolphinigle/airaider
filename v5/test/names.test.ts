// D-1186 (E-0418 names-spec.md; D-1103 points 729-763): the engine deals every name; the AI is handed them and writes none; epithets are quiet.
import { describe, expect, it } from 'vitest';
import HUMAN_NAMES from '../src/engine/data/names/human.json';
import GEN from '../src/engine/data/names/generators.json';
import { aiRequests, newGame } from '../src/engine/index';
import { newMerc } from '../src/engine/roster';
import { recruitRequest } from '../src/engine/text';
import { promptFor } from '../src/ai/index';
import { dealName, factionPerson, familyNameOf, givenOf, strandsOf } from '../src/engine/names';
import { MADE_RACES, makeFamily, makeGiven, readsWrong, voiceOk } from '../src/engine/names/generate';
import { EPITHETS, epithetWeek } from '../src/engine/names/epithets';
import { joinKin } from '../src/engine/relations/kin';
import { remember } from '../src/engine/chronicle';
import { FACTIONS } from '../src/engine/data/factions';
import { P } from '../src/engine/params';
import { seedRng } from '../src/engine/rng';
import type { GameState, Lean, Merc } from '../src/engine/types';

const H = HUMAN_NAMES as Record<string, string[]>;
const raceLean = (race: string, gender?: string): Lean[] => [
  { group: 'Trait', kind: 'race', name: race, strength: 'guaranteed' },
  ...(gender ? [{ group: 'Trait', kind: 'gender', name: gender, strength: 'guaranteed' } as Lean] : []),
];
const genderOf = (m: Merc): string => m.traits.find(t => t.kind === 'gender')!.name;
const HUMAN_WORD: Record<string, string> = { northerner: 'northern', westerner: 'western', easterner: 'eastern', southerner: 'southern' };

describe('D-1186: dealing a name', () => {
  it('a human race and gender pick the lists; one strand gives both the given and the family name', () => {
    const s = newGame({ seed: 11 });
    for (const race of Object.keys(HUMAN_WORD)) for (const g of ['man', 'woman']) for (let i = 0; i < 25; i++) {
      const m = newMerc(s, { leans: raceLean(race, g) }), kind = g === 'woman' ? 'women' : 'men';
      expect(strandsOf(race)).toContain(m.strand);
      expect(H[`${HUMAN_WORD[race]}-${m.strand}-${kind}`]).toContain(givenOf(m.name));
      expect(H[`${HUMAN_WORD[race]}-${m.strand}-family`]).toContain(familyNameOf(m.name));
    }
  });

  it('a strand is met in proportion to its list (Southern: the small Polynesian-style strand least)', () => {
    const s = newGame({ seed: 3 }), seen: Record<string, number> = {};
    for (let i = 0; i < 400; i++) { const d = dealName(s, `t${i}`, 'southerner', 'man'); seen[d.strand] = (seen[d.strand] ?? 0) + 1; }
    const size = (st: string): number => H[`southern-${st}-men`]!.length;
    const small = strandsOf('southerner').sort((a, b) => size(a) - size(b))[0]!, big = strandsOf('southerner').sort((a, b) => size(b) - size(a))[0]!;
    expect(seen[big]!).toBeGreaterThan(seen[small] ?? 0);
  });

  it('the five non-human races make their names at deal time, in the race voice, never a human list name', () => {
    const human = new Set(Object.entries(H).filter(([k]) => !k.endsWith('-family')).flatMap(([, l]) => l));
    expect(MADE_RACES.sort()).toEqual(['catfolk', 'dragonkin', 'elf', 'orc', 'wolfkin']);
    for (const race of MADE_RACES) for (const kind of ['men', 'women'] as const) {
      const r = seedRng(7), used = new Set<string>(), seeds = new Set((GEN as unknown as Record<string, Record<string, { seeds: string[]; own: string[] }>>)[race]![kind]!.seeds);
      for (let i = 0; i < 60; i++) {
        const n = makeGiven(r, race, kind, used);
        expect(used.has(n.toLowerCase())).toBe(false);
        used.add(n.toLowerCase());
        expect(n).toMatch(/^[A-Z][a-z]+$/);
        expect(readsWrong(n)).toBe(false);
        expect(human.has(n)).toBe(false);
        const own = (GEN as unknown as Record<string, Record<string, { own: string[] }>>)[race]![kind]!.own.includes(n), compound = race === 'elf' && n.length > 4 && /^(Sharp|Green|Fair|Quick|Soft|High|Deep|Clear|Keen|Sweet|Far|Wise|Swift|True|Free|Lithe|Silent|Wild|Gentle)/.test(n);
        if (!seeds.has(n) && !own && !compound) expect(voiceOk(race, kind, n)).toBe(true);
      }
    }
  });

  it('a non-human family name is a compound of its race (catfolk: a trade house), never one already dealt', () => {
    const g = GEN as unknown as Record<string, { family: { prefix?: string[]; suffix?: string[]; list?: string[] } }>;
    for (const race of MADE_RACES) {
      const r = seedRng(5), used = new Set<string>();
      for (let i = 0; i < 30; i++) {
        const n = makeFamily(r, race, used);
        expect(used.has(n.toLowerCase())).toBe(false);
        used.add(n.toLowerCase());
        const f = g[race]!.family;
        if (f.list) expect(f.list).toContain(n);
        else expect(f.prefix!.some(p => n.startsWith(p) && f.suffix!.includes(n.slice(p.length)))).toBe(true);
      }
    }
  });

  it('no given name comes back in a game, across many recruits of every race; a family name only once outside kin', () => {
    const s = newGame({ seed: 21 }), races = [...Object.keys(HUMAN_WORD), ...MADE_RACES];
    const ms = Array.from({ length: 450 }, (_, i) => newMerc(s, { leans: raceLean(races[i % races.length]!) }));
    const all = [...ms, ...s.roster.mercs];
    const givens = all.map(m => givenOf(m.name).toLowerCase()), families = all.map(m => familyNameOf(m.name)!.toLowerCase());
    expect(new Set(givens).size).toBe(givens.length);
    expect(new Set(families).size).toBe(families.length);
    for (const g of givens) expect(s.names!.given).toContain(g);
  });

  it('the same seed deals the same names (a save replays them); another seed others', () => {
    const a = newGame({ seed: 40 }), b = newGame({ seed: 40 }), c = newGame({ seed: 41 });
    expect(a.roster.mercs.map(m => m.name)).toEqual(b.roster.mercs.map(m => m.name));
    expect(a.names).toEqual(b.names);
    expect(c.roster.mercs.map(m => m.name)).not.toEqual(a.roster.mercs.map(m => m.name));
  });
});

describe('D-1186: kin share a family name; strangers never do', () => {
  it('a newcomer joining a family takes its name; its kin off-screen carry it too, each with a given name of their own', () => {
    const old = P.relations.kinChance;
    P.relations.kinChance = 1;
    try {
      const s = newGame({ seed: 9 });
      const anchor = newMerc(s, { leans: raceLean('northerner', 'man') });
      s.roster.mercs.push(anchor);
      let joined: Merc | null = null, by: string | null = null;
      for (let i = 0; i < 60 && !joined; i++) {
        const u = newMerc(s, { leans: raceLean('northerner') });
        const dealtFamily = familyNameOf(u.name);
        by = joinKin(s, u);
        if (!by) { expect(u.strand).not.toBe(anchor.strand); continue; } // kin are one people: no anchor of its strand, no kin
        joined = u;
        expect(familyNameOf(u.name)).not.toBe(dealtFamily);
      }
      expect(joined).not.toBeNull();
      const a = s.roster.mercs.find(m => m.id === by)!;
      expect(a.strand).toBe(joined!.strand);
      expect(familyNameOf(joined!.name)).toBe(familyNameOf(a.name));
      for (const p of Object.values(s.relations!.kin)) if (!p.unit) {
        expect(p.name!.split(' ')).toHaveLength(2);
        expect(H[`northern-${p.strand}-${p.gender === 'woman' ? 'women' : 'men'}`]).toContain(givenOf(p.name!));
      }
      const givens = [...s.roster.mercs, joined!].map(m => givenOf(m.name)).concat(Object.values(s.relations!.kin).filter(p => !p.unit).map(p => givenOf(p.name!)));
      expect(new Set(givens).size).toBe(givens.length);
    } finally { P.relations.kinChance = old; }
  });
});

describe('D-1186: envoys and leaders', () => {
  it('each faction has one envoy and one leader for the game, of its race, dealt at a new game and the same each time', () => {
    const s = newGame({ seed: 13 });
    expect(Object.keys(s.names!.envoys!).sort()).toEqual(FACTIONS.map(f => f.id).sort());
    for (const f of FACTIONS) {
      const e = s.names!.envoys![f.id]!, l = s.names!.leaders![f.id]!;
      expect(factionPerson(s, f, 'envoy')).toEqual(e);
      expect(e.name).not.toBe(l.name);
      if (HUMAN_WORD[f.race]) expect(strandsOf(f.race)).toContain(e.strand); else expect(e.strand).toBe(f.race);
    }
    // every faction quest on the board is brought by that faction's one envoy
    for (const q of s.quest.board.filter(x => x.faction)) expect(q.faction!.envoy).toBe(givenOf(s.names!.envoys![q.faction!.id]!.name));
  });
});

describe('D-1186: the AI is handed names, never writes them', () => {
  it('the recruit call carries the dealt name whole and asks for none', () => {
    const s = newGame({ seed: 4 });
    for (const race of ['northerner', 'elf', 'orc']) {
      const m = newMerc(s, { leans: raceLean(race) });
      s.ai.requests = [];
      recruitRequest(s, m, false);
      const req = aiRequests(s).find(r => r.kind === 'recruit' && r.ref === m.id)!;
      expect((req as { name: string }).name).toBe(m.name);
      const p = promptFor(req);
      expect(p.user.split('\n')[0]).toContain(m.name);
      expect(p.user).not.toMatch(/^name:/m);
      expect(p.user).not.toMatch(/starting with [A-Z][a-z]?\./);
      expect(Object.keys((p.schema as { properties: Record<string, unknown> }).properties)).not.toContain('name');
    }
  });

  it('the quest card hands the envoy its dealt name and asks for none', () => {
    const s = newGame({ seed: 13 });
    const q = s.quest.board.find(x => x.faction);
    if (!q) return; // this seed's board has no faction quest: the faction test above covers the envoy
    const req = aiRequests(s).find(r => r.kind === 'quest' && r.ref === q.id)!, p = promptFor(req);
    expect(p.user).toContain(q.faction!.envoy);
    expect(Object.keys((p.schema as { properties: Record<string, unknown> }).properties)).not.toContain('envoy');
  });
});

describe('D-1186: epithets, flavor only and quiet', () => {
  /** a starter's skills kept under level 10 (D-1103 point 947: the skill row's level; was 5 stars), so that row stays out of a test about another row */
  const no5 = (s: GameState): void => { for (const m of s.roster.mercs) for (const v of Object.values(m.skills)) if (v) v.level = Math.min(v.level, P.epithets.skillLevel - 1); };
  const healed = (s: GameState, id: string, n: number, week = 2): void => { for (let i = 0; i < n; i++) remember(s, { kind: 'healed', people: [{ id, role: 'who' }], about: { ref: 'cut', name: 'cut', star: 1 }, week }); };

  it('a feat earns its row word, said once as one report line, written in the chronicle; the reason is kept', () => {
    const s = newGame({ seed: 30 }), m = s.roster.mercs[0]!;
    no5(s);
    s.week = 2 + P.epithets.minWeeks; // past the first weeks, short of a year
    healed(s, m.id, P.epithets.healed);
    const lines = epithetWeek(s);
    expect(lines).toHaveLength(1);
    expect(['the Scarred', 'the Stubborn', 'the Unbroken']).toContain(m.epithet!.word);
    expect(lines[0]).toBe(`The company has started calling ${givenOf(m.name)} ${m.epithet!.word}.`);
    expect(m.epithet!.why).toMatch(/wounded and healed/);
    expect((s.chronicle ?? []).filter(e => e.kind === 'epithet')).toHaveLength(1);
    expect((s.chronicle ?? []).find(e => e.kind === 'epithet')!.rarity).toBeGreaterThanOrEqual(P.memories.chronicleFrom);
  });

  it('none in the first eight weeks; one a week across the company; one per unit for good; never shared by two living units', () => {
    const s = newGame({ seed: 31 }), [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    no5(s);
    s.week = 1 + P.epithets.minWeeks - 1;
    for (const u of [a, b, c]) healed(s, u.id, P.epithets.healed);
    expect(epithetWeek(s)).toEqual([]); // too soon
    s.week = 1 + P.epithets.minWeeks;
    expect(epithetWeek(s)).toHaveLength(1);
    expect([a, b, c].filter(u => u.epithet)).toHaveLength(1); // one a week: the others wait
    const first = [a, b, c].find(u => u.epithet)!, word = first.epithet!.word;
    s.week++; expect(epithetWeek(s)).toHaveLength(1);
    s.week++; expect(epithetWeek(s)).toHaveLength(1);
    const words = [a, b, c].map(u => u.epithet!.word);
    expect(new Set(words).size).toBe(3); // never shared (the row has three words)
    // a rarer feat later never replaces it
    s.week += P.calendar.yearWeeks; remember(s, { kind: 'first', people: [{ id: first.id, role: 'who' }], about: { ref: 'nightmare' }, rarity: 12 });
    expect(epithetWeek(s)).toEqual([]);
    expect(first.epithet!.word).toBe(word);
  });

  it('the rarest feat wins the week; a fourth unit waits when every word of its row is carried', () => {
    const s = newGame({ seed: 32 }), [a, b] = s.roster.mercs as [Merc, Merc];
    no5(s);
    s.week = 2 + P.epithets.minWeeks; // past the first weeks, short of a year
    healed(s, a.id, P.epithets.healed);
    remember(s, { kind: 'joined', people: [{ id: b.id, role: 'who' }], about: { ref: 'pens', star: 2 } }); // won over: Rare
    epithetWeek(s);
    expect(b.epithet?.rarity).toBe(4);
    expect(a.epithet).toBeUndefined();
    expect(EPITHETS.every(r => r.rarity >= 2 && r.rarity <= 8)).toBe(true);
  });

  it('D-1103 point 947: a skill\'s word at level 10 of that skill, not at 5 stars; three Hard wins, not one', () => {
    const s = newGame({ seed: 33 }), m = s.roster.mercs[0]!;
    no5(s);
    s.week = 2 + P.epithets.minWeeks;
    m.skills.Melee = { ...(m.skills.Melee ?? { level: 1, xp: 0 }), star: 5, level: P.epithets.skillLevel - 1 } as typeof m.skills.Melee;
    expect(epithetWeek(s)).toEqual([]); // 5 stars alone no longer names it
    m.skills.Melee!.level = P.epithets.skillLevel;
    epithetWeek(s);
    expect(m.epithet?.word).toBe('the Wall');
    expect(m.epithet?.why).toBe(`Melee reached level ${P.epithets.skillLevel}`);
    const t = newGame({ seed: 34 }), u = t.roster.mercs[0]!;
    no5(t);
    t.week = 2 + P.epithets.minWeeks;
    const hard = () => remember(t, { kind: 'quest_won', people: [{ id: u.id, role: 'who' }], about: { ref: 'q', name: 'Q', difficulty: 'hard' } });
    hard(); hard();
    epithetWeek(t);
    expect(u.epithet).toBeUndefined();
    hard();
    epithetWeek(t);
    expect(['the Bold', 'the Fearless', 'Giantkiller']).toContain(u.epithet?.word);
  });

  it('the AI hears an epithet only on a boss win, in the departure call', async () => {
    const run = await import('../src/ai/prompts/run');
    const p = run.runPrompt({ id: 'x', kind: 'run', ref: 'q', week: 1, title: 'T', hook: 'H.', foeType: 'Bandits', place: 'a ford', foes: ['Bandit'], boss: 'Big Bandit', nodes: [], speaking: [],
      party: [{ id: 'm1', name: 'Bryn Holt', persona: '', speech: '', traits: [], epithet: 'the Unbroken' }], fallback: {},
      after: { facts: [], end: 'won', alive: ['m1'], talk: {} } } as never);
    expect(p.user).toMatch(/The company calls them Bryn the Unbroken; another merc may call them that in one bubble, once in the whole reply\./);
  });
});
