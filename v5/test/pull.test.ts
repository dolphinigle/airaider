// X2 (the E-0127 ticket puller the designer approved): the one icon registry, the lean tooltips and flavor line, the reveal event's
// card fields, the pull result (cards, summary, flip order), the careful reveal's steps, the Market's pull and the CLI's words.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import {
  leanChipText, leanTip, newTicket, promiseLean, pullCards, pullOrRevealText, pullOrder, pullSummary, revealSteps, starCurve, ticketFlavor,
} from '../src/engine/roster';
import { makeBuilding } from '../src/engine/base';
import { ICON_SETS, STRENGTH_GLYPH } from '../src/engine/data';
import { clone } from '../src/engine/util';
import type { GameState, Lean } from '../src/engine/types';

const plan = (s: GameState, name: GameState['screen']['name']): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, from: 'base' }; return x; };

describe('X2: the one icon registry', () => {
  it('every skill, race, gender, trait, Material Type, Element, Style and Attribute has a glyph', () => {
    for (const set of ICON_SETS) for (const n of set.names) expect(set.glyph(n), `${set.label}: ${n}`).not.toMatch(/^(❔|•)?$/);
  });
  it('a lean can name any of them, and no two names a lean can carry share a glyph', () => {
    const lean = ICON_SETS.filter(x => !['Personality', 'Mood'].includes(x.label)), seen = new Map<string, string>();
    for (const set of lean) for (const n of set.names) {
      const g = set.glyph(n);
      expect(seen.get(g), `${n} and ${seen.get(g)} share ${g}`).toBeUndefined();
      seen.set(g, n);
    }
  });
  it('the strength glyphs are three shapes', () => expect(new Set(Object.values(STRENGTH_GLYPH)).size).toBe(3));
});

describe('X2: lean words for both UIs (D-0467: the facts beside the flavor)', () => {
  const l: Lean = { group: 'Skill', name: 'Doctor', star: 4, strength: 'probably' };
  it('the CLI chip has the strength glyph, the words and the icon glyph; the tooltip the group, the floor and the chance', () => {
    expect(leanChipText(l)).toBe('◕ Probably 4★ Doctor 🩺');
    expect(leanTip(l)).toEqual(['Skill: Doctor, 4★ or better', 'Probably (75%)']);
    expect(leanTip({ ...l, hit: true, got: 4.5 })[2]).toBe('Hit: landed 4½★, above the floor');
    expect(leanTip({ ...l, hit: false })[2]).toBe('Missed');
    expect(leanTip({ group: 'Trait', kind: 'Type', name: 'Tool', strength: 'guaranteed', hit: true }, true)[0]).toBe('Material Type: Tool');
  });
  it('the flavor line is the words after the kind and star prefix', () => {
    expect(ticketFlavor({ text: 'Stranger (recruit) ★★: a scarred deserter' })).toBe('a scarred deserter');
  });
});

describe('X2: the pull result reads the engine\'s reveal (the state is already updated)', () => {
  const setup = (): GameState => {
    const s = plan(newGame({ seed: 21 }), 'unknowns');
    s.base.buildings.Smithy = makeBuilding('Smithy', 9);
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
    const rolled = cards.flatMap(c => c.promised.filter(l => c.kind !== 'material' || l.star != null));
    expect(sm.hit + sm.miss).toBe(rolled.length);
    expect(sm.hit).toBe(rolled.filter(l => l.hit).length);
    expect(sm.best).toBe(Math.max(...cards.map(c => c.got)));
    const order = pullOrder(cards);
    expect(order).toHaveLength(4);
    expect(cards[order.at(-1)!]!.got).toBe(sm.best);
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
    for (const n of [1, 2, 3, 4]) expect(text).toContain(`Ticket #${n}`);
    expect(text).toMatch(/Pull x4: best/);
  });
});

describe('X2: the Market pulls the Unknowns too', () => {
  it('two or more Unknowns: "Meet and identify all" on the Market; one: its own reveal; none: nothing', () => {
    let s = plan(newGame({ seed: 5 }), 'market');
    expect(choices(s).some(c => c.cmd.t === 'reveal')).toBe(false);
    s.roster.tickets.push(newTicket(s, 'recruit', 2, 1, 'market'));
    expect(choices(s).filter(c => c.cmd.t === 'reveal').map(c => c.cmd)).toEqual([{ t: 'reveal', ticket: s.roster.tickets[0]!.id }]);
    s.roster.tickets.push(newTicket(s, 'recruit', 3, 1, 'market'));
    const all = choices(s).find(c => c.id === 'rvall')!;
    expect(all.cmd).toEqual({ t: 'reveal', ticket: 'all' });
    s = step(s, all.cmd).state;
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
    expect(user).toContain('a common recruit (a person); a fine wolfkin recruit (a woman) known for Doctor (wounds and sickness), in this order');
  });
  it('the request splits a ticket\'s Guaranteed Trait leans (is) from its skill and quality leans (leans); Probably and Maybe ones stay chips only', async () => {
    const { questRequest } = await import('../src/engine/text');
    const s = plan(newGame({ seed: 8 }), 'board'), qu = s.quest.board[0]!;
    const node = qu.nodes.find(n => n.drop?.kind === 'ticket') ?? qu.nodes[0]!;
    node.drop = { kind: 'ticket', value: 0, ticket: newTicket(s, 'recruit', 1, 1, 'quest', [{ group: 'Skill', name: 'Doctor', star: 3, strength: 'guaranteed' }, { group: 'Trait', kind: 'race', name: 'wolfkin', strength: 'guaranteed' }, { group: 'Trait', kind: 'gender', name: 'man', strength: 'maybe' }]) };
    s.ai.requests = [];
    questRequest(s, qu);
    const r = s.ai.requests.find(x => x.kind === 'quest');
    if (r?.kind !== 'quest') throw new Error('no quest request');
    const d = r.drops.find(x => x.leans.length)!;
    expect(d).toMatchObject({ leans: ['Doctor'], is: ['wolfkin'] });
  });
});
