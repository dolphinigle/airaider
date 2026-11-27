// X2 (the E-0127 ticket puller the designer approved): the one icon registry, the lean tooltips and flavor line, the reveal event's
// card fields, the pull result (cards, summary, flip order), the careful reveal's steps, the Market's pull and the CLI's words.
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, openBeds } from './unlock-helpers';
import { choices, newGame, step } from '../src/engine';
import {
  findView, leanChipText, leanTip, newTicket, ticketNo, unitIcons, whoText, promiseLean, pullCards, pullOrRevealText, pullOrder, pullSummary, revealSteps, starCurve, summaryLine, ticketFlavor,
} from '../src/engine/roster';
import { makeBuilding } from '../src/engine/base';
import {
  BACKGROUNDS, BATTLE_SKILLS, BODY_AXES, ELEMENTS, GENDERS, ICON_SETS, MARKS, MOODS, PERSONALITY_PAIRS, RACES, RELIC_TYPES, raceLabel, STRENGTH_GLYPH, STYLES, WORK_SKILLS,
} from '../src/engine/data';
import { LEAN_FLAVOR, PEOPLE, THINGS, starText } from '../src/engine/text';
import { clone } from '../src/engine/util';
import type { GameState, Lean } from '../src/engine/types';
import { renderScreen } from '../src/cli/screen';
import { metLines } from '../src/cli/screens/roster';

const plan = (s: GameState, name: GameState['screen']['name']): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, from: 'base' }; return x; };

describe('X2: the one icon registry', () => {
  it('every skill, race, gender, trait, Material Type, Element, Style and Attribute has a glyph', () => {
    for (const set of ICON_SETS) for (const n of set.names) expect(set.glyph(n), `${set.label}: ${n}`).not.toMatch(/^(❔|•)?$/);
  });
  it('a lean can name any of them, and no two names a lean can carry share a glyph', () => {
    const lean = ICON_SETS.filter(x => !['Personality', 'Mood'].includes(x.label)), seen = new Map<string, string>();
    for (const set of lean) for (const n of set.names) {
      const g = set.glyph(n);
      if (seen.get(g) === n) continue; // D-0561 item 12: the Magic class and the relics' Magic umbrella are one name, one glyph
      expect(seen.get(g), `${n} and ${seen.get(g)} share ${g}`).toBeUndefined();
      seen.set(g, n);
    }
  });
  it('the strength glyphs are six shapes (D-0946: Likely; D-1068: Very likely, Near sure)', () => expect(new Set(Object.values(STRENGTH_GLYPH)).size).toBe(6));
});

describe('X2: lean words for both UIs (D-0467: the facts beside the flavor)', () => {
  const l: Lean = { group: 'Skill', name: 'Doctor', star: 4, strength: 'probably' };
  it('the CLI chip has the strength glyph, the words and the icon glyph; the tooltip the group, the floor and the chance', () => {
    expect(leanChipText(l)).toBe('◕ Probably 4★ Doctor 🩺');
    expect(leanTip(l)).toEqual(['Skill: Doctor, 4★ or better', 'based on INT (Intelligence)', 'Probably (75%)']); // D-1102 point 3: a skill lean names its attribute
    expect(leanTip({ ...l, hit: true, got: 4.5 })[3]).toBe('Hit: landed 4½★, above the floor');
    expect(leanTip({ ...l, hit: false })[3]).toBe('Missed');
    expect(leanTip({ group: 'Trait', kind: 'Type', name: 'Metalwork', strength: 'guaranteed', hit: true }, true)[0]).toBe('Material Type: Metalwork'); // D-1136: the nine Types
  });
  it('the flavor line is the words after the kind and star prefix', () => {
    expect(ticketFlavor({ text: 'Stranger (recruit) ★★: a drifter' })).toBe('a drifter');
  });
});

describe('D-0467: the template flavor never carries a fact the chips lack', () => {
  // every name a unit or Material can turn out to have; a flavor word "names" one when it is that word, its plural or its root ("scars" for Scarred)
  const names = [
    ...WORK_SKILLS, ...BATTLE_SKILLS, ...RACES, ...GENDERS, ...BODY_AXES.flat(), 'Beautiful', 'Very Beautiful', 'Very Handsome', 'Very Ugly', ...MARKS,
    ...PERSONALITY_PAIRS.flat(), ...MOODS, ...Object.keys(BACKGROUNDS), ...RELIC_TYPES, ...ELEMENTS, ...STYLES,
  ];
  const forms = (name: string): string[] => name.toLowerCase().split(/[\s-]+/).filter(w => w.length >= 3 && !['and', 'very', 'magic', 'two'].includes(w))
    .flatMap(w => { const root = w.replace(/(.)\1ed$/, '$1'); return [w, `${w}s`, root, `${root}s`]; });
  const named = (text: string, own: string[] = []): string[] => {
    const words = new Set(text.toLowerCase().split(/[^a-z]+/)), skip = new Set(own.flatMap(forms));
    return names.filter(n => forms(n).some(f => !skip.has(f) && words.has(f)));
  };
  it('a ticket with no Guaranteed lean gets a plain noun', () => {
    for (const w of [...PEOPLE, ...THINGS]) expect(named(w), w).toEqual([]);
  });
  it('a lean\'s words name only that lean', () => {
    for (const table of LEAN_FLAVOR) for (const [k, w] of Object.entries(table)) expect(named(w, [k]), `${k}: ${w}`).toEqual([]);
  });
  it('the plain fallback lines say only what the ticket is', () => {
    const s = newGame({ seed: 3 });
    for (const kind of ['recruit', 'captive', 'material'] as const) for (let i = 0; i < 6; i++) {
      const t = newTicket(s, kind, 1, 1, 'inn');
      if (!t.leans.some(l => l.strength === 'guaranteed')) expect(named(ticketFlavor(t)), t.text).toEqual([]);
    }
  });
});

describe('X2: the pull result reads the engine\'s reveal (the state is already updated)', () => {
  const setup = (): GameState => {
    const s = plan(newGame({ seed: 21 }), 'unknowns');
    s.base.buildings.Forge = forgeBuilding(9);
    s.roster.tickets.push(newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'recruit', 4, 3, 'market', [promiseLean(s.rng, 4)]), newTicket(s, 'captive', 3, 2, 'quest'), newTicket(s, 'material', 2, 5, 'quest'));
    return s;
  };
  it('each reveal event carries its ticket number, star, level, leans and the id of what came out; a card per event', () => {
    const s = setup(), ts = s.roster.tickets.slice();
    const r = step(s, { t: 'reveal', ticket: 'all' });
    const ev = r.events.filter(e => e.t === 'reveal');
    ev.forEach((e, i) => expect(e).toMatchObject({ no: i + 1, star: ts[i]!.star, level: ts[i]!.level, leans: ts[i]!.leans }));
    const cards = pullCards(r.state, r.events);
    expect(cards.map(c => c.no)).toEqual([1, 2, 3, 4]);
    expect(cards[3]!.ref).toBe(r.state.roster.materials.at(-1)!.id);
    expect(cards[1]!.promised[0]).toMatchObject({ star: 4, strength: 'guaranteed', hit: true });
    expect(cards[1]!.got).toBeGreaterThanOrEqual(4); // a Guaranteed 4★ lean: the best skill star is at least 4
    expect(cards[1]!.skills[0]!.star).toBeGreaterThanOrEqual(4);
    expect(cards.every(c => c.found)).toBe(true);
  });
  it('the summary counts hits and misses of the rolled leans; the best card flips last', () => {
    const r = step(setup(), { t: 'reveal', ticket: 'all' }), cards = pullCards(r.state, r.events), sm = pullSummary(cards);
    // every lean is rolled (hit or missed) but a Material's Type; a Material's Skill lean has no star floor ("a Material for Cooking") and is
    // rolled too (the board's shorter quests, D-1102 point 7, moved seed 21's dice onto such a Material)
    const rolled = cards.flatMap(c => c.promised.filter(l => c.kind !== 'material' || l.kind !== 'Type'));
    expect(rolled.every(l => typeof l.hit === 'boolean')).toBe(true);
    expect(sm.hit + sm.miss).toBe(rolled.length);
    expect(sm.hit).toBe(rolled.filter(l => l.hit).length);
    const units = cards.filter(c => c.kind !== 'material'), mats = cards.filter(c => c.kind === 'material');
    expect(units.length && mats.length).toBeTruthy(); // a mixed pull: each fact on its own kind's side (D-0467)
    expect(sm.unit!.best).toBe(Math.max(...units.map(c => c.got)));
    expect(sm.material!.best).toBe(Math.max(...mats.map(c => c.got)));
    expect(cards.find(c => c.no === sm.unit!.bestNo)!.kind).not.toBe('material');
    expect(cards.find(c => c.no === sm.material!.bestNo)!.kind).toBe('material');
    const at3 = (xs: number[]): number => xs.filter(x => x >= 3).length;
    expect(sm.unit!.high[0]).toBe(at3(units.flatMap(c => c.skills.map(k => k.star))));
    expect(sm.material!.high[0]).toBe(at3(mats.flatMap(c => [...c.qualities.map(q => q.star), c.got])));
    const line = summaryLine(sm);
    expect(line).toContain(`best unit star ${starText(sm.unit!.best)} (Unknown #${sm.unit!.bestNo})`);
    expect(line).toContain(`best Material star ${starText(sm.material!.best)} (Unknown #${sm.material!.bestNo})`);
    expect(pullSummary(units).material).toBeNull();
    expect(summaryLine(pullSummary(units))).not.toContain('Craftsmanship');
    const order = pullOrder(cards);
    expect(order).toHaveLength(4);
    expect(cards[order.at(-1)!]!.got).toBe(Math.max(...cards.map(c => c.got)));
  });
  it('the careful reveal retells one ticket: its leans, each floor\'s odds and where it landed, the free rolls, the card', () => {
    const s = setup();
    const r = step(s, { t: 'reveal', ticket: s.roster.tickets[1]!.id });
    const [c] = pullCards(r.state, r.events);
    expect(c!.no).toBe(2);
    const steps = revealSteps(c!);
    expect(steps[0]!.k).toBe('start');
    expect(steps.at(-1)!.k).toBe('card');
    const floor = steps.find(x => x.k === 'floor');
    expect(floor && floor.k === 'floor' && floor.dist).toEqual(starCurve(Math.max(4, floor && floor.k === 'floor' ? floor.floor : 4)));
    if (floor?.k === 'floor') expect(floor.p).toBeCloseTo(floor.dist.find(([x]) => x === floor.got)![1]);
    expect(pullOrRevealText([c!])[0]).toBe('=== REVEAL ===');
  });
  it('a Material\'s ladder steps run from its base star to where it stopped', () => {
    const s = setup();
    const r = step(s, { t: 'reveal', ticket: s.roster.tickets[3]!.id });
    const [c] = pullCards(r.state, r.events);
    const ladder = revealSteps(c!).filter(x => x.k === 'ladder');
    expect(ladder.filter(x => x.k === 'ladder' && x.climbed).length).toBe((c!.got - c!.star) * 2);
    expect(c!.up).toBe(c!.got > c!.star);
  });
  it('several reveals print as the result screen in words (the CLI), each card with its ticket number', () => {
    const r = step(setup(), { t: 'reveal', ticket: 'all' }), text = pullOrRevealText(pullCards(r.state, r.events)).join('\n');
    expect(text).toMatch(/^=== PULL RESULT ===/);
    for (const n of [1, 2, 3, 4]) expect(text).toContain(`Unknown #${n}`);
    expect(text).toMatch(/Pull x4: best/);
  });
});

describe('D-1102 point 6: the Unknowns open on the Unknowns screen only', () => {
  it('the Market lists no reveal, however many wait; the Unknowns screen lists each and "all"', () => {
    let s = plan(newGame({ seed: 5 }), 'market');
    s.roster.tickets.push(newTicket(s, 'recruit', 2, 1, 'market'), newTicket(s, 'recruit', 3, 1, 'market'));
    expect(choices(s).some(c => c.cmd.t === 'reveal')).toBe(false);
    s = plan(s, 'unknowns');
    expect(choices(s).filter(c => c.cmd.t === 'reveal')).toHaveLength(3);
    s = step(s, choices(s).find(c => c.id === 'rvall')!.cmd).state;
    expect(s.roster.tickets).toHaveLength(0);
    expect(s.roster.met).toHaveLength(2);
  });
});

describe('X2: the quest card call gets each find\'s Guaranteed leans as given facts, what it is apart from what it is known for', () => {
  it('a race and a gender say what the find is; a skill what it is known for; finds apart by semicolons', async () => {
    const { promptFor } = await import('../src/ai/index');
    const { aiRequests } = await import('../src/engine/index');
    const s = newGame({ seed: 7 });
    const q = aiRequests(s).find(r => r.kind === 'quest')!;
    if (q.kind !== 'quest') throw new Error('no quest request');
    const user = promptFor({ ...q, drops: [{ kind: 'recruit', star: 'plain', leans: [], is: [] }, { kind: 'recruit', star: 'fine', leans: ['Doctor'], is: ['wolfkin', 'woman'] }] }).user;
    expect(user).toContain('in this order: a common recruit; a fine wolfkin recruit (a woman) known for Doctor (wounds and sickness). Each'); // D-0624: a gender after the kind
  });
  it('the request splits a ticket\'s Guaranteed Trait leans (is) from its skill and quality leans (leans); Probably and Maybe ones stay chips only', async () => {
    const { questRequest } = await import('../src/engine/text');
    const s = plan(newGame({ seed: 8 }), 'board'), qu = s.quest.board[0]!;
    const chest = qu.nodes.find(n => n.kind === 'treasure');
    if (chest?.kind !== 'treasure') throw new Error('no treasure node');
    chest.drops = [{ kind: 'ticket', value: 0, tier: 0, ticket: newTicket(s, 'recruit', 1, 1, 'quest', [{ group: 'Skill', name: 'Doctor', star: 3, strength: 'guaranteed' }, { group: 'Trait', kind: 'race', name: 'wolfkin', strength: 'guaranteed' }, { group: 'Trait', kind: 'gender', name: 'man', strength: 'maybe' }]) }];
    s.ai.requests = [];
    questRequest(s, qu);
    const r = s.ai.requests.find(x => x.kind === 'quest');
    if (r?.kind !== 'quest') throw new Error('no quest request');
    const d = r.drops.find(x => x.leans.length)!;
    expect(d).toMatchObject({ leans: ['Doctor'], is: ['wolfkin'] });
  });
});

describe('X2 review: the "Ticket #n" a pull card names is on every list it comes from, and who a met Stranger is shows in both UIs', () => {
  const setup = (name: GameState['screen']['name']): GameState => {
    const s = plan(newGame({ seed: 21 }), name);
    s.roster.tickets.push(newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'captive', 3, 2, 'quest'));
    return s;
  };
  it('each Unknown\'s place number: the reveal choices, the Market\'s waiting list (CLI), the find card', () => {
    const s = setup('unknowns'), [a, b] = s.roster.tickets;
    expect([ticketNo(s, a!.id), ticketNo(s, b!.id), ticketNo(s, 'gone')]).toEqual([1, 2, 0]);
    const rv = choices(s).filter(c => c.cmd.t === 'reveal' && c.id !== 'rvall');
    expect(rv.map(c => c.label.match(/#\d+/)?.[0])).toEqual(['#1', '#2']);
    expect(findView(s, { kind: 'captive', ref: b!.id })!.where).toBe('Unknowns #2: meet or identify it');
    const ms = setup('market'), market = renderScreen(ms, choices(ms));
    expect(market).toContain(`#1 ${a!.text}`);
    expect(market).toContain(`#2 ${b!.text}`);
  });
  it('a met Stranger\'s card, waiting, says who they are (the GUI\'s trait icons) in the CLI and the find card', () => {
    const r = step(setup('unknowns'), { t: 'reveal', ticket: 'all' }), s = r.state, m = s.roster.met[0]!;
    const who = whoText(m);
    expect(who).toBe(unitIcons(m).traits.map(t => `${t.icon} ${t.kind === 'race' ? raceLabel(t.name) : t.name}${t.lean ? ' (lean)' : ''}`).join(' · '));
    expect(who).toContain(raceLabel(m.traits.find(t => t.kind === 'race')!.name)); // D-0821: the race by its game name
    expect(metLines(s).join('\n')).toContain(`Who they are: ${who}`);
    expect(findView(s, { kind: 'recruit', ref: m.id })!.lines).toContain(`Who they are: ${who}`);
  });
});
