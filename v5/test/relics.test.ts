// D-1178 (docs/design/relics.md): relics drop finished. A relic Unknown reveals a relic at once: one of the six Types (its Type lean,
// else random), a subtype of that Type, 1-2 found qualities and one Skill quality, its ticket's star and whole value; no Craftsmanship, no
// traits. Relic Unknowns drop from week 1 (no Forge); Value's bonus; the price. (Was forge.test.ts: the Forge, Materials, Craftsmanship and
// traits are gone.) D-1179: no slot asks a Type and no slot score (a unit holds its relic: test/reliquary.test.ts).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { makeBoard } from '../src/engine/quest';
import {
  dealRelicLeans, drawKind, marketPrice, newRelic, newTicket, outsideValue, sellables, thingPrice, ticketKinds, ticketValue, valueBonus, valueRow, valueStar,
} from '../src/engine/roster';
import { FOUND_GROUPS, RELIC_SKILLS, RELIC_SUBTYPES, RELIC_TYPES } from '../src/engine/data';
import type { GameEvent, GameState, Lean } from '../src/engine/types';
import { easyReward, unitTicketValue } from '../src/engine/loot';
import { questDrops } from '../src/engine/quest/board';
import { relicPrompt } from '../src/ai/prompts/relic';

function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}

describe('D-1178: a relic ticket reveals into a finished relic', () => {
  const s0 = newGame({ seed: 3 });
  const rs = Array.from({ length: 300 }, (_, i) => { const star = 1 + (i % 9) * 0.5; return newRelic(s0, star, 10 * i, 'x', dealRelicLeans(s0.rng, star)); });
  it('one of the six Types, a subtype of that Type, 1-2 found qualities and one Skill quality; its star and value are the ticket\'s; no Craftsmanship or traits', () => {
    expect([...RELIC_TYPES]).toEqual(['Furniture', 'Clothing', 'Metalwork', 'Baubles', 'Literature', 'Artwork']);
    const types = new Set<string>(), groups = new Set<string>();
    rs.forEach((r, i) => {
      expect(RELIC_TYPES as readonly string[]).toContain(r.type); types.add(r.type);
      expect(RELIC_SUBTYPES[r.type]).toContain(r.subtype);
      const found = r.qualities.filter(q => q.group !== 'Skill'), skill = r.qualities.filter(q => q.group === 'Skill');
      expect(found.length).toBeGreaterThanOrEqual(1); expect(found.length).toBeLessThanOrEqual(2);
      expect(skill).toHaveLength(1);
      expect(RELIC_SKILLS).toContain(skill[0]!.value);
      expect(new Set(found.map(q => q.group)).size).toBe(found.length);
      for (const q of found) { expect(FOUND_GROUPS as readonly string[]).toContain(q.group); groups.add(q.group); }
      expect(r.star).toBe(1 + (i % 9) * 0.5);
      expect(r.value).toBe(10 * i); // D-1178: the ticket's whole value (no pick cut, no forge upgrades)
      expect('craftsmanship' in r).toBe(false);
      expect('traits' in r).toBe(false);
      // a Type lean that applied names its Type; a Skill lean that applied names its Skill quality
      const tl = (r.leans ?? []).filter(l => l.kind === 'Type' && l.hit);
      if (tl.length) expect(tl.map(l => l.name)).toContain(r.type);
      const sk = (r.leans ?? []).find(l => l.group === 'Skill' && l.hit);
      if (sk) expect(skill[0]!.value).toBe(sk.name);
    });
    expect([...types].sort()).toEqual([...RELIC_TYPES].sort()); // with no Type lean, random of the six
    expect([...groups].sort()).toEqual(['Attribute', 'Element', 'Style']);
  });
  it('a Guaranteed Type lean names the Type', () => {
    const s = newGame({ seed: 4 });
    for (const type of RELIC_TYPES) {
      const leans: Lean[] = [{ group: 'Trait', kind: 'Type', name: type, strength: 'guaranteed' }];
      expect(newRelic(s, 2, 50, 'x', leans).type).toBe(type);
    }
  });
  it('the reveal on Unknowns makes the relic, loose in the stock, with the ticket\'s line, star and value', () => {
    const s = newGame({ seed: 2 });
    s.screen = { name: 'unknowns', from: 'base' };
    const t = newTicket(s, 'relic', 2, 7, 'quest');
    expect(t.value).toBe(outsideValue(7)); // a ticket outside the loot: an easy quest's loot half at its level (Claude's)
    t.value = 321; // the loot sets its budget
    s.roster.tickets.push(t);
    const r = send(s, { t: 'reveal', ticket: t.id });
    const x = r.s.roster.relics.at(-1)!;
    expect(x).toMatchObject({ text: t.text, value: 321, star: 2, holder: null });
    expect(RELIC_SUBTYPES[x.type]).toContain(x.subtype);
    expect(r.ev.some(e => e.t === 'reveal' && e.kind === 'relic' && e.ref === x.id)).toBe(true);
    // its text call picks the subtype from its Type's list (the forge call's kind logic, D-1178)
    const req = r.s.ai.requests.find(q => q.id === `relic:${x.id}`)!;
    expect(req).toMatchObject({ kind: 'relic', kinds: RELIC_SUBTYPES[x.type].map(k => k.toLowerCase()) });
    expect(relicPrompt(req as never).schema).toMatchObject({ properties: { kind: { enum: RELIC_SUBTYPES[x.type].map(k => k.toLowerCase()) } } });
  });
});

describe('D-1178: relic tickets drop from week 1, before any Forge', () => {
  it('the dealt kinds hold the relic from the start (no Forge exists); quest drops and the free Unknown deal relics', () => {
    const s = newGame({ seed: 5 });
    expect(s.base.buildings.Forge).toBeUndefined();
    expect(ticketKinds(s)).toEqual(['recruit', 'relic']); // D-0428: no captive before the pens
    let drops = 0;
    for (let i = 0; i < 60; i++) for (const q of makeBoard(s)) for (const d of questDrops(q)) if (d.kind === 'ticket' && d.ticket.kind === 'relic') drops++;
    expect(drops).toBeGreaterThan(0);
    const kinds = new Set<string>();
    for (let i = 0; i < 3000; i++) kinds.add(drawKind(s));
    expect(kinds.has('relic')).toBe(true);
    s.base.buildings.Prison = makeBuilding('Prison', 11); // D-0428, D-1063: the pens open captive Unknowns
    expect(ticketKinds(s)).toEqual(['recruit', 'captive', 'relic']);
  });
});

describe('relics.md: value and price', () => {
  it('the Value star: whole stars by the rows (P.relic.valueRows: the easy reward at Lv 1, 6, 11, 16; a nightmare quest\'s gold at Lv 21)', () => {
    const rows = P.relic.valueRows;
    expect(rows).toHaveLength(5);
    expect(rows.slice(0, 4)).toEqual([1, 6, 11, 16].map(easyReward));
    expect(valueStar(1)).toBe(1);
    expect(valueStar(0)).toBe(0); // D-1179: the Reliquary's relic, value 0, shows 0 Value stars
    for (let k = 2; k <= 5; k++) { expect(valueStar(rows[k - 1]!)).toBe(k); expect(valueStar(rows[k - 1]! - 1)).toBe(k - 1); expect(valueRow(k)).toBe(rows[k - 1]); }
  });
  it('the price: the star line + the value; the Market buys a relic or a relic Unknown at the half', () => {
    const s = newGame({ seed: 3 }), r = newRelic(s, 3, 400, 'x');
    expect(thingPrice(r)).toBe(unitTicketValue(3) + 400);
    expect(sellables(s).find(x => x.id === r.id)!.price).toBe(Math.round(thingPrice(r) * P.captives.marketCut));
    expect(marketPrice(r)).toBe(Math.round(thingPrice(r) * P.captives.marketCut));
    const t = newTicket(s, 'relic', 2, 5, 'quest');
    t.value = 200;
    expect(ticketValue(t)).toBe(unitTicketValue(2) + 200);
    s.roster.tickets.push(t);
    expect(sellables(s).find(x => x.id === t.id)!.price).toBe(Math.round(ticketValue(t) * P.captives.marketCut));
  });
  it('Value\'s bonus: the effect x (1 + 20% a Value star), x2 at 5★ (D-1103 point 766; 0 Value stars: none)', () => {
    expect(valueBonus({ value: 1 })).toBeCloseTo(1 + P.relic.valueBonus);
    expect(valueBonus({ value: 0 })).toBeCloseTo(1);
    expect(valueBonus({ value: valueRow(5) })).toBeCloseTo(2);
  });
});
