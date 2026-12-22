// D-1186 (E-0418 names-spec.md; D-1103 points 729-763): the engine deals every name; the AI is handed them and writes none; epithets are quiet.
import { describe, expect, it } from 'vitest';
import HUMAN_NAMES from '../src/engine/data/names/human.json';
import GEN from '../src/engine/data/names/generators.json';
import { aiRequests, newGame, step } from '../src/engine/index';
import { gainSkillXp, newMerc, skillXpNeed } from '../src/engine/roster';
import { recruitRequest, reportRequest } from '../src/engine/text';
import { promptFor } from '../src/ai/index';
import { dealName, factionPerson, familyNameOf, givenOf, strandsOf } from '../src/engine/names';
import { MADE_RACES, makeFamily, makeGiven, readsWrong, voiceOk } from '../src/engine/names/generate';
import { displayedEpithet, earnedEpithets, epithetWeek, withEpithet } from '../src/engine/names/epithets';
import { epithetCmd } from '../src/cli/unitart';
import { joinKin } from '../src/engine/relations/kin';
import { memoryText, remember } from '../src/engine/chronicle';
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
      recruitRequest(s, m);
      const req = aiRequests(s).find(r => r.kind === 'recruit' && r.ref === m.id)!;
      expect((req as { name: string }).name).toBe(m.name);
      const p = promptFor(req);
      expect(p.user.split('\n')[0]).toContain(m.name);
      expect(p.user).not.toMatch(/^name:/m);
      expect(p.user).not.toMatch(/starting with [A-Z][a-z]?\./);
      expect(Object.keys((p.schema as { properties: Record<string, unknown> }).properties)).not.toContain('name');
    }
  });
});

describe('rare personal epithets', () => {
  function company(): GameState {
    const s = newGame({ seed: 30 });
    for (const m of s.roster.mercs) {
      for (const skill of Object.values(m.skills)) if (skill) skill.star = 2;
      m.skills.Cooking = { level: 1, star: 2, xp: 0 };
    }
    return s;
  }

  function reportWithAward(s: GameState) {
    const award = epithetWeek(s)!;
    const lines = [award.line];
    s.report = { week: s.week, epithet: award.naming, company: lines, topics: { company: lines.map(text => ({ text, icon: '💬' })) } } as NonNullable<GameState['report']>;
    reportRequest(s);
    return aiRequests(s).find(r => r.kind === 'epithet')!; // D-1103 point 1889: its own call
  }

  it('remembers the first skill to cross each level, even before the first announcement', () => {
    const s = company(), m = s.roster.mercs[0]!;
    m.morale = 10000;
    // D-1103 point 1450 (the designer: "should gain an epithet after reaching level 20 not 10 instead"): skill level 10 earns nothing now
    m.skills.Doctor = { level: 10, star: 4, xp: 0 };
    s.week = m.joined + P.epithets.minWeeks;
    expect(epithetWeek(s)).toBeUndefined();
    m.skills.Cooking = { level: 19, star: 5, xp: 0 }; // 5★: no star cap in the way
    gainSkillXp(m, 'Cooking', skillXpNeed(19), []);
    expect(m.firstSkillAt?.[20]).toBe('Cooking');
    m.skills.Doctor = { level: 20, star: 4, xp: 0 }; // second to 20: the title is the first skill's
    expect(epithetWeek(s)?.line).toBe(`The company started calling ${m.name} ${earnedEpithets(m)[0]!.word}: reached Cooking level 20.`); // D-1103 point 1284: the pool's word at once
    expect(epithetWeek(s)).toBeUndefined();
    s.week++;
    expect(epithetWeek(s)?.line).toContain(`${P.epithets.stars}★ Cooking`); // its 5★, a title of its own the week after
    s.week++;
    expect(epithetWeek(s)).toBeUndefined(); // Doctor reached 20 second: no title
    expect(displayedEpithet(m)?.id).toBe('level-20');
  });

  it('starts with one five-star skill per week, credits distinct skills, and waits ten full years for service', () => {
    const s = company(), m = s.roster.mercs[0]!;
    m.skills.Cooking!.star = 5;
    m.skills.Doctor = { star: 5, level: 1, xp: 0 };
    s.roster.thralls.push(s.roster.mercs.pop()!);
    const veteran = s.roster.thralls[0]!;
    veteran.thrall = true;
    veteran.joined = 1;
    m.joined = 4;
    s.roster.mercs[1]!.joined = 4;
    s.week = m.joined + P.epithets.minWeeks;
    expect(epithetWeek(s)).toBeDefined();
    s.week++;
    expect(epithetWeek(s)).toBeDefined();
    expect(earnedEpithets(m).map(t => t.id)).toEqual(['star-Cooking', 'star-Doctor']);
    remember(s, { kind: 'quest_won', people: [{ id: veteran.id, role: 'who' }], about: { difficulty: 'hard' } });
    s.week = veteran.joined + P.epithets.serviceYears * P.calendar.yearWeeks - 1;
    expect(epithetWeek(s)).toBeUndefined();
    s.week++;
    expect(epithetWeek(s)?.line).toContain('served 20 years');
    expect(displayedEpithet(veteran)?.id).toBe('service');
  });

  it('an award takes the pool\'s word at once; the report call names it once in its place; the player switches titles but never renames one (D-1103 point 1284)', () => {
    let s = company();
    const m = s.roster.mercs[0]!;
    m.backstory = 'A sailmaker who sews wounds.';
    m.skills.Doctor = { star: 5, level: 20, xp: 0 }; // point 1450: the skill title at level 20
    s.week = 10;
    const request = reportWithAward(s);
    const pooled = earnedEpithets(s.roster.mercs[0]!)[0]!;
    expect(pooled.word).not.toBe('');
    expect(pooled.pooled).toBe(true);
    expect(promptFor(request).user).toContain(m.backstory);
    expect(promptFor(request).user).toContain('Doctor');
    s = step(s, { t: 'aiText', id: request.id, out: { title: 'Sailstitch' } }).state;
    expect(withEpithet(s.roster.mercs[0]!)).toBe(m.name.replace(/^(\S+)/, '$1 "Sailstitch"')); // D-1103 point 1003: First "Epithet" Last
    expect(earnedEpithets(s.roster.mercs[0]!)[0]!.pooled).toBeUndefined();
    expect(s.report?.topics?.company?.[0]?.text).toContain('Sailstitch');
    s = step(s, { t: 'aiText', id: request.id, out: { title: 'Twice Named' } }).state; // named once
    expect(displayedEpithet(s.roster.mercs[0]!)?.word).toBe('Sailstitch');
    s.week++;
    const late = reportWithAward(s);
    const second = earnedEpithets(s.roster.mercs[0]!)[1]!;
    expect(second.word).not.toBe('');
    expect(displayedEpithet(s.roster.mercs[0]!)?.word).toBe('Sailstitch'); // the first stays displayed
    const output: string[] = [];
    s = epithetCmd(s, ['m1', '2'], line => output.push(line));
    expect(output.join(' ')).toContain(`Epithet 2 [displayed]: ${second.word}`);
    s = step(JSON.parse(JSON.stringify(s)), { t: 'aiText', id: late.id, out: { title: 'Red Thread' } }).state;
    expect(displayedEpithet(s.roster.mercs[0]!)).toMatchObject({ word: 'Red Thread', why: `has ${P.epithets.stars}★ Doctor` }); // point 1450: the level-20 title (rarer) comes first now, the 5★ one second
    expect(memoryText(s, s.chronicle!.filter(e => e.kind === 'epithet')[1]!)).toContain('Red Thread');
    expect(step(s, { t: 'epithet', merc: m.id, milestone: 'service' }).events[0]?.t).toBe('error');
  });

  it('keeps an old title; an offline or rejected award keeps the pool\'s word', () => {
    let s = company();
    const m = s.roster.mercs[0]!;
    m.epithet = { word: 'Old Hand', why: 'won 25 quests', rarity: 2, week: 8 };
    m.skills.Cooking!.level = 20; // point 1450
    s.week = 12;
    const req = reportWithAward(s);
    const word = earnedEpithets(s.roster.mercs[0]!)[1]!.word;
    s = step(s, { t: 'aiText', id: req.id, out: { title: '<bad>' } }).state;
    expect(displayedEpithet(s.roster.mercs[0]!)?.word).toBe('Old Hand');
    expect(word).not.toBe('');
    expect(earnedEpithets(s.roster.mercs[0]!)[1]?.word).toBe(word);
  });

  it('credits a level-ten epithet earned under the earlier rules', () => {
    const s = company(), m = s.roster.mercs[0]!;
    m.epithet = { word: 'the Wall', why: 'Melee reached level 10', rarity: 6, week: 13 };
    m.skills.Melee = { level: 10, star: 4, xp: 0 };
    s.week = 14;
    expect(epithetWeek(s)).toBeUndefined();
    m.skills.Melee.level = 20;
    expect(epithetWeek(s)?.naming.milestone).toBe('level-20');
    expect(displayedEpithet(m)?.word).toBe('the Wall');
  });

  it('ends a normal week with one title attached to the report, even after the next board has been prepared', () => {
    let s = company();
    const m = s.roster.mercs[0]!;
    m.skills.Doctor = { star: 5, level: 1, xp: 0 };
    s.week = 10;
    s.screen = { name: 'board' };
    s = step(s, { t: 'skipQuest' }).state;
    s = step(s, { t: 'endWeek' }).state;
    const reports = s.ai.requests.filter(r => r.kind === 'epithet'); // D-1103 point 1889: its own call
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatchObject({ naming: { unit: m.id, milestone: 'star-Doctor' } });
    s = step(s, { t: 'aiText', id: reports[0]!.id, out: { title: 'Sailstitch' } }).state;
    expect(s.report?.company?.at(-1)).toContain('Sailstitch');
    expect(s.chronicle?.filter(e => e.kind === 'epithet')).toHaveLength(1);
  });

  it('the moment call names a merc\'s displayed epithet (D-1103 point 1284)', async () => {
    const moment = await import('../src/ai/prompts/moment');
    const p = moment.momentPrompt({ id: 'm', kind: 'moment', ref: '1', week: 1, good: true, place: 'around the fort', fallback: { line: '' },
      pair: [{ name: 'Bryn Holt', persona: '', traits: [], examples: [], tie: '', epithet: 'Two-Pots' }, { name: 'Ada Vell', persona: '', traits: [], examples: [], tie: '' }] } as never);
    expect(p.user).toContain('The company calls them Bryn Two-Pots.');
  });

  it('the run call carries the displayed epithet (D-1103 point 1284: every run, was a boss win only)', async () => {
    const run = await import('../src/ai/prompts/run');
    const p = run.runPrompt({ id: 'x', kind: 'run', ref: 'q', week: 1, title: 'T', hook: 'H.', foeType: 'Bandits', place: 'a ford', foes: ['Bandit'], boss: 'Big Bandit', nodes: [], speaking: [],
      party: [{ id: 'm1', name: 'Bryn Holt', persona: '', speech: '', traits: [], epithet: 'the Unbroken' }], fallback: {},
      after: { facts: [], end: 'won', alive: ['m1'], talk: {} } } as never);
    expect(p.user).toMatch(/The company calls them Bryn the Unbroken; another merc may call them that in one bubble, once in the whole reply\./);
  });
});
