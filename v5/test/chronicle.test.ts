// D-1121: memories and the chronicle (design/memories.artifact.html; D-1103 points 336-338, 449, 464-466). Golden values on seed 7.
import { describe, expect, it } from 'vitest';
import { P, choices, chronicleView, memoriesOf, memoryRows, memoryText, newGame, remember, sharedMemories, step } from '../src/engine';
import { chronicleStep } from '../src/engine/chronicle';
import { sellThing } from '../src/engine/roster';
import type { Choice, GameEvent, GameState } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { renderScreen, textChoices } from '../src/cli/screen';

const go = (s: GameState, f: (c: Choice) => boolean): GameState => {
  const c = choices(s).find(f);
  if (!c) throw new Error(`no such choice in ${choices(s).map(x => x.id).join(' ')}`);
  const r = step(s, c.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
/** Seed 7, three weeks, each the first easy quest with the squad filled (the real engine and its fights); `atReward`: stop on the
 *  third week's Reward screen (its run still held). */
function threeWeeks(atReward = false): GameState {
  let s = newGame({ seed: 7 });
  for (let w = 0; w < 3; w++) {
    const q = s.quest.board.find(x => x.difficulty === 'easy')!;
    s = go(s, c => c.cmd.t === 'selectQuest' && c.cmd.quest === q.id);
    for (const t of ['fillSquad', 'confirmPlan', 'endWeek', 'goAll', ...(atReward && w === 2 ? [] : ['continue', 'continue'])]) s = go(s, c => c.cmd.t === t);
  }
  return s;
}
const texts = (s: GameState): string[] => (s.chronicle ?? []).map(e => `${e.week} ${e.kind} ${e.rarity}: ${memoryText(s, e)}`);
/** Run the post-step writer on a hand-made change: `change` edits a copy of `s` and returns the step's events. */
function after(s: GameState, change: (t: GameState) => GameEvent[]): GameState {
  const t = clone(s), ev = change(t);
  chronicleStep(s, t, ev);
  return t;
}

describe('D-1121 the chronicle: entries written as things happen', () => {
  it('a seeded game: the founders join, each quest is one entry, the first win is a Mythic first naming the whole company', () => {
    const s = threeWeeks();
    expect(texts(s)).toEqual([
      '1 joined 7: Ines Ashford joined the company: a 4½★ founder.',
      '1 joined 3: Koa Makoa joined the company: a 2½★ founder.', // D-1179: the RNG stream moved (no room wants): the second founder
      '1 joined 3: Sela Thorne joined the company: a 2½★ founder.',
      // D-1127 (point 492): each week's moment of the week is a memory, and a solo moment (news) writes its event memory
      // D-1136: the seed's board moved with the goods rework (the first quest's place)
      '1 moment 0: Ines said something that stung Koa around the fort.',
      '1 quest_won 0: Ines Ashford won the quest "Hunt in the dreaming god" at the dreaming god, on easy.',
      "1 first 10: The company's first quest won: Ines Ashford at the dreaming god.",
      '2 event 2: An Old Comrade: An old comrade from Orc Horde sends Sela Thorne word from home.',
      '2 moment 0: Ines said something that stung Koa around the fort.',
      '2 quest_won 0: Ines Ashford won the quest "Secure the primal wilds" at the primal wilds, on easy.',
      // D-1153 (D-1103 point 635): no random event before week 10, so week 3's scripted good event (Dry Logs) is gone
      '3 event 2: An Old Comrade: An old comrade from Orc Horde sends Ines Ashford word from home.',
      "3 moment 0: Koa and Sela got in each other's way around the fort.",
      '3 injured 0: Ines Ashford was hurt: Black Eye (1★) at the red-moon ballroom.',
      '3 quest_lost 0: Ines Ashford lost the quest "Secure the red-moon ballroom" at the red-moon ballroom, on easy.',
    ]);
    const first = s.chronicle![5]!;
    expect(first).toEqual({ week: 1, kind: 'first', people: [{ id: 'm1', role: 'who' }], all: ['m1', 'm2', 'm3'], place: 'otherworld/cultists', about: { ref: 'won', difficulty: 'easy' }, rarity: P.memories.firstTier.won });
    // no text is stored: the entry holds facts and the template writes the sentence
    expect(s.chronicle![4]).toEqual({ week: 1, kind: 'quest_won', people: [{ id: 'm1', role: 'who' }], place: 'otherworld/cultists', about: { ref: 'q4', name: 'Hunt in the dreaming god', difficulty: 'easy' }, rarity: 0 });
  });

  it("a merc's memories fold its Common entries by season; the chronicle shows Rare and up by season", () => {
    const s = threeWeeks();
    expect(memoryRows(s, 'm1').map(r => `${r.when} | ${r.text} | ${r.word} | ${r.n}`)).toEqual([
      'Y1 Spr | Ines Ashford joined the company: a 4½★ founder. | Epic+ | 1',
      'Y1 Spr | Ines said something that stung Koa around the fort. | Common | 1', // D-1127: the moments of the week (a moment never folds)
      'Y1 Spr | Won 2 quests. | Common | 2',
      "Y1 Spr | The company's first quest won: Ines Ashford at the dreaming god. | Mythic | 1",
      'Y1 Spr | Ines said something that stung Koa around the fort. | Common | 1',
      // D-1153 (point 635): week 3's Dry Logs gone (no random event before week 10)
      'Y1 Sum | An Old Comrade: An old comrade from Orc Horde sends Ines Ashford word from home. | Uncommon | 1', // D-1127: a solo moment
      'Y1 Sum | Ines Ashford was hurt: Black Eye (1★) at the red-moon ballroom. | Common | 1',
      'Y1 Sum | Ines Ashford lost the quest "Secure the red-moon ballroom" at the red-moon ballroom, on easy. | Common | 1',
    ]);
    // Koa Makoa never went: only its joining and, as one of the whole company, the first win and (D-1126) the week's event; D-1127: its moments of the week
    expect(memoryRows(s, 'm2').map(r => r.text)).toEqual(['Koa Makoa joined the company: a 2½★ founder.', 'Ines said something that stung Koa around the fort.', "The company's first quest won: Ines Ashford at the dreaming god.",
      'Ines said something that stung Koa around the fort.', "Koa and Sela got in each other's way around the fort."]);
    const v = chronicleView(s);
    expect(v.seasons.map(x => [x.when, x.rows.map(r => r.word)])).toEqual([['Y1 Spr', ['Epic+', 'Mythic']]]);
    expect([v.shown, v.total]).toEqual([2, 13]); // D-1127: the moments; D-1153 (point 635): week 3's event gone
  });

  it('folding names the others who were there, and a lone Common entry stays a sentence', () => {
    const s = newGame({ seed: 7 });
    s.chronicle = [];
    const won = (w: number, ids: string[]) => remember(s, { week: w, kind: 'quest_won', people: ids.map(id => ({ id, role: 'who' as const })), about: { name: `Q${w}`, difficulty: 'easy' } });
    won(1, ['m1', 'm2']);
    won(2, ['m1', 'm3']);
    remember(s, { week: 2, kind: 'injured', people: [{ id: 'm1', role: 'who' }], about: { ref: 'leg', name: 'Twisted Ankle', star: 1 } });
    won(3, ['m1', 'm2']);
    won(4, ['m1']);
    // game weeks 1-2 are Spring (week 1 is the year's week 2, P.calendar.startAt), 3-5 Summer
    expect(memoryRows(s, 'm1').map(r => `${r.when} | ${r.text} | ${r.n}`)).toEqual([
      'Y1 Spr | Won 2 quests, with Koa Makoa and Sela Thorne. | 2',
      'Y1 Spr | Ines Ashford was hurt: Twisted Ankle (1★). | 1',
      'Y1 Sum | Won 2 quests, with Koa Makoa. | 2',
    ]);
    expect(memoryRows(s, 'm3').map(r => r.text)).toEqual(['Ines Ashford and Sela Thorne won the quest "Q2", on easy.']);
  });
});

describe('D-1121 the filter by person (point 465: one long list, a merc\'s memories are a filter of it)', () => {
  it('a merc sees the entries naming it as who, with, or one of the whole company; two mercs share the entries naming both', () => {
    const s = newGame({ seed: 7 });
    // D-1123: the tie row words its notice by about.ref (the Relationships system's notice kind)
    remember(s, { kind: 'tie', people: [{ id: 'm1', role: 'who' }, { id: 'm2', role: 'who' }], about: { ref: 'friend' }, rarity: P.memories.tieTier.friends });
    remember(s, { kind: 'captured', people: [{ id: 'm9', role: 'who' }, { id: 'm3', role: 'with' }] });
    remember(s, { kind: 'moment', all: true, line: 'The company sang at the harvest fair.', rarity: 4 });
    expect(memoriesOf(s, 'm1').map(e => e.kind)).toEqual(['joined', 'tie', 'moment']);
    expect(memoriesOf(s, 'm3').map(e => e.kind)).toEqual(['joined', 'captured', 'moment']);
    expect(sharedMemories(s, 'm1', 'm2').map(e => memoryText(s, e))).toEqual(['Ines Ashford and Koa Makoa became friends.', 'The company sang at the harvest fair.']);
    expect(sharedMemories(s, 'm1', 'm3').map(e => e.kind)).toEqual(['moment']);
    expect(s.chronicle!.map(e => e.rarity)).toEqual([7, 3, 3, 2, 0, 4]); // D-1179: the second founder joined at 2½★ (was 2); tie: P.memories.tieTier; captured by its star (none given: 1★ Common)
  });
});

describe('D-1121 people who are gone keep a card', () => {
  it('a dismissed merc: its card (race, portrait, star, how, when), a left entry, the memorial, and its old entries still name it', () => {
    let s = threeWeeks();
    s = go(s, c => c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === 'm2');
    s = go(s, c => c.cmd.t === 'dismiss');
    expect(s.roster.fallen).toEqual([{ id: 'm2', name: 'Koa Makoa', week: 4, cause: 'dismissed', was: 'merc', race: s.roster.fallen[0]!.race, art: s.roster.fallen[0]!.art, star: 2.5, joined: 1 }]); // D-1179: was star 2
    expect(s.roster.fallen[0]!.race).toBeTruthy();
    expect(s.roster.fallen[0]!.art).toMatch(/\//);
    expect(texts(s).at(-1)).toBe('4 left 3: Koa Makoa left the company: dismissed.'); // D-1179: a 2½★ merc (was 2★, rarity 2)
    expect(memoryRows(s, 'm2').map(r => r.text)[0]).toBe('Koa Makoa joined the company: a 2½★ founder.');
    expect(chronicleView(s).memorial.map(c => `${c.name} ${c.was}: ${c.how}, ${c.when} (${c.weeks} weeks)`)).toEqual(['Koa Makoa merc: dismissed, Y1 Sum (3 weeks)']);
  });

  it('a sold thrall and a sold captive from the pens keep cards and get sold entries; a met captive never joined, so no card', () => {
    const s = newGame({ seed: 7 });
    const m3 = s.roster.mercs.pop()!;
    s.roster.thralls.push({ ...m3, thrall: true });
    const cap = { ...clone(m3), id: 'm90', name: 'Bera Vos', captive: true, thrall: false, joined: 1 };
    s.roster.pens.push(cap);
    s.base.buildings['Captive Market'] ??= clone(s.base.buildings['War Room']!); // sellables: captives sell once the Captive Market stands
    const t = after(s, x => { const ev: GameEvent[] = []; sellThing(x, 'thrall', 'm3', ev); sellThing(x, 'captive', 'm90', ev); return ev; });
    expect(t.roster.fallen.map(f => [f.id, f.cause, f.was])).toEqual([['m3', 'sold', 'thrall'], ['m90', 'sold', 'captive']]);
    expect(texts(t).slice(-2)).toEqual(['1 sold 3: Sela Thorne was sold.', '1 sold 3: Bera Vos was sold.']);
    const met = newGame({ seed: 7 });
    met.roster.met.push({ ...clone(cap), id: 'm91' });
    met.base.buildings['Captive Market'] ??= clone(met.base.buildings['War Room']!);
    const u = after(met, x => { const ev: GameEvent[] = []; sellThing(x, 'captive', 'm91', ev); return ev; });
    expect(u.roster.fallen).toEqual([]);
    expect(u.chronicle!.length).toBe(met.chronicle!.length);
  });
});

describe('D-1121 the writers read what changed and the events', () => {
  it('a wound on a quest (with its place), a wound healed and a skill star risen; thralls keep memories too', () => {
    const s = threeWeeks(true), run = s.quest.run!;
    s.phase = 'run';
    const t = after(s, x => {
      x.roster.mercs[0]!.injuries.push({ kind: 'arm', star: 2, name: 'Broken Arm', attr: 'STR', week: x.week });
      return [];
    });
    expect(texts(t).at(-1)).toBe(`3 injured 2: Ines Ashford was hurt: Broken Arm (2★) at the red-moon ballroom.`);
    expect(t.chronicle!.at(-1)!.place).toBe(run.quest.place.dir);
    t.phase = 'plan';
    const k = Object.keys(t.roster.mercs[1]!.skills)[0]!;
    const u = after(t, x => { x.roster.mercs[0]!.injuries = []; x.roster.mercs[1]!.skills[k as 'Melee']!.star = 3; return []; });
    expect(texts(u).slice(-2)).toEqual(['3 healed 2: Ines Ashford recovered from Broken Arm (2★).', `3 skill_star 4: Koa Makoa's ${k} reached 3★.`]);
    // a thrall keeps memories: the same writers read the thralls
    const th = clone(u);
    th.roster.thralls.push({ ...th.roster.mercs.pop()!, thrall: true });
    const v = after(th, x => { x.roster.thralls[0]!.injuries.push({ kind: 'face', star: 1, name: 'Black Eye', attr: 'CHA', week: x.week }); return []; });
    expect(memoriesOf(v, 'm3').at(-1)!.kind).toBe('injured');
  });

  it('a hard win: the quest (Rare), its boss one tier up (it reaches the chronicle) and the first hard win (Mythic+)', () => {
    const s = threeWeeks(true), run = s.quest.run!;
    run.quest.difficulty = 'hard';
    run.quest.bossName = 'the Lich Queen';
    const t = after(s, () => [{ t: 'questEnd', result: 'win', gold: 0, text: '' }]);
    expect(texts(t).slice(-3)).toEqual([
      '3 quest_won 4: Ines Ashford won the quest "Secure the red-moon ballroom" at the red-moon ballroom, on hard.',
      '3 boss_beaten 5: Ines Ashford beat the Lich Queen at the red-moon ballroom, on hard.',
      "3 first 11: The company's first hard quest won: Ines Ashford at the red-moon ballroom.",
    ]);
    // an easy boss stays out (one entry an easy quest); a second hard win is no first
    const u = after(t, () => [{ t: 'questEnd', result: 'win', gold: 0, text: '' }]);
    expect(u.chronicle!.length - t.chronicle!.length).toBe(2);
    run.quest.difficulty = 'easy';
    const e = after(s, () => [{ t: 'questEnd', result: 'retreat', gold: 0, text: '' }]);
    expect(texts(e).at(-1)).toBe('3 quest_lost 0: Ines Ashford lost the quest "Secure the red-moon ballroom" at the red-moon ballroom, on easy.');
  });

  it("a captive kept from a quest names that quest's squad and place; a hire names where the recruit came from", () => {
    const s = threeWeeks(true), q = s.chronicle!.find(e => e.week === 2 && e.kind === 'quest_won')!;
    const cap = { ...clone(s.roster.mercs[2]!), id: 'm90', name: 'Bera Vos', captive: true, origin: { from: 'quest' as const, week: 2 } };
    const t = after(s, x => { x.roster.pens.push(cap); return [{ t: 'keep', unit: 'm90', text: '' }]; });
    expect(texts(t).at(-1)).toBe('3 captured 3: Ines Ashford captured Bera Vos at the primal wilds.');
    expect(t.chronicle!.at(-1)!.place).toBe(q.place);
    const rec = { ...clone(s.roster.mercs[1]!), id: 'm91', name: 'Tomas Reed', origin: { from: 'inn' as const, week: 4 } };
    const u = after(s, x => { x.roster.mercs.push(rec); return [{ t: 'hire', unit: 'm91', text: '' }]; });
    expect(texts(u).at(-1)).toBe('3 joined 3: Tomas Reed joined the company: a 2½★ recruit from the Inn.'); // D-1179: a copy of the 2½★ second founder (was 2★)
  });
});

describe('D-1121 both screens in the text game', () => {
  it('the Chronicle opens from the board and lists the seasons and the memorial; a merc card ends with its Memories', () => {
    let s = threeWeeks();
    expect(textChoices(s).some(c => c.id === 'chronicle')).toBe(true);
    s = go(s, c => c.id === 'chronicle');
    const chron = renderScreen(s, textChoices(s));
    expect(chron).toContain("Chronicle: the company's story, Rare and up (2 of 13 entries");
    expect(chron).toContain("    The company's first quest won: Ines Ashford at the dreaming god. (Mythic)");
    expect(chron).toContain('Memorial (0):');
    s = go(s, c => c.cmd.t === 'back');
    s = go(s, c => c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === 'm1');
    const card = renderScreen(s, textChoices(s));
    expect(card).toContain('  Memories (9; the Common ones folded by season):'); // D-1127: its two moments of the week and a solo moment; D-1153 (point 635): week 3's event gone
    expect(card).toContain('    Y1 Spr  Won 2 quests. (Common)');
  });
});
