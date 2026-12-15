// D-1103 point 1579 (the designer: "i think you need to gate faction events behind embassy built"): a faction event fits only once the
// Embassy stands; the rest of the list is untouched.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { LIST_BY_ID, LIST_EVENTS, fitWhy } from '../src/engine/events/list/when';
import { factionEvent } from '../src/engine/events/list/when';
import { EMBASSY } from '../src/engine/factions';
import { makeBuilding } from '../src/engine/base';

describe('faction events wait for the Embassy (D-1103 point 1579)', () => {
  it('the Factions family, favour and relations reads, faction slots and favour gifts count; a plain event does not', () => {
    const n = LIST_EVENTS.filter(factionEvent).length;
    expect(n).toBeGreaterThan(150);
    expect(LIST_EVENTS.filter(e => e.fam === 'Factions').every(factionEvent)).toBe(true);
    for (const id of ['FA-076', 'GI-245', 'CO-149', 'FA-001', 'CO-141', 'FA-012']) expect(factionEvent(LIST_BY_ID[id]!)).toBe(true);
    expect(factionEvent(LIST_BY_ID['BU-001']!)).toBe(false); // Rain on Time
  });
  it('a faction event never fits without the Embassy', () => {
    const s = newGame({ seed: 5 });
    expect(s.base.buildings[EMBASSY]).toBeUndefined();
    expect(LIST_EVENTS.filter(factionEvent).some(e => fitWhy(s, e).binding)).toBe(false);
    s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
    expect(LIST_EVENTS.filter(factionEvent).some(e => fitWhy(s, e).binding)).toBe(true);
  });
});
