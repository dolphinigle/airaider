// The designer (2026-11-20): "all recruits always start at level 1" (D-1087 point 4, D-1096 point 48); a recruit's worth is the token star
// line (D-1094). The Level lesson (D-1093) is gone: training a skill is how a unit levels (D-1094 point 33).
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { innTicket, newTicket, plainTicketValue, restockMarket, ticketUnit, ticketValue } from '../src/engine/roster';
import { makeBoard } from '../src/engine/quest/board';
import { dealNow } from '../src/engine/events/director';
import { EVENTS } from '../src/engine/events/data';
import type { GameState, Ticket } from '../src/engine/types';
import { questDrops } from '../src/engine/quest/board';

const levelled = (seed: number): GameState => {
  const s = newGame({ seed });
  for (const m of s.roster.mercs) m.level = 9; // a late roster: the old drops, wares and prizes were made at its level
  return s;
};

describe('every recruit starts at Lv 1', () => {
  it('a recruit Unknown is Lv 1 from every source; a captive and a Material keep their level', () => {
    const s = levelled(3);
    for (const from of ['quest', 'market', 'prestige', 'inn', 'forge', 'captiveMarket'] as const) {
      expect(newTicket(s, 'recruit', 2, 9, from).level).toBe(1);
      expect(newTicket(s, 'captive', 2, 9, from).level).toBe(9);
      expect(newTicket(s, 'material', 2, 9, from).level).toBe(9);
    }
    expect(innTicket(s).level).toBe(1);
  });

  it('the Market, quest drops and events bring Lv 1 recruits', () => {
    const s = levelled(4);
    s.base.output.Market = 1;
    const got: Ticket[] = [];
    for (let i = 0; i < 300; i++) for (const w of restockMarket(s)) if (w.ticket) got.push(w.ticket);
    for (let i = 0; i < 40; i++) for (const q of makeBoard(s)) for (const d of questDrops(q)) if (d.kind === 'ticket') got.push(d.ticket);
    const free = EVENTS.find(e => e.id === 'free.material')!, rec = EVENTS.find(e => e.id === 'free.recruit')!; // D-1126: the free Unknown became the Material and captive gifts
    for (let i = 0; i < 40; i++) { dealNow(s, free, []); dealNow(s, rec, []); }
    got.push(...s.roster.tickets);
    const recruits = got.filter(t => t.kind === 'recruit');
    expect(recruits.length).toBeGreaterThan(20);
    expect(recruits.every(t => t.level === 1)).toBe(true);
  });

  it('the recruit a ticket reveals joins at Lv 1, its skills at their starting level, its drop level 1', () => {
    const s = levelled(5);
    const t = { ...newTicket(s, 'recruit', 2, 9, 'quest'), level: 9 }; // even a ticket that says Lv 9 (an old one)
    const m = ticketUnit(s, t);
    expect(m.level).toBe(1);
    expect(m.dropLevel).toBe(1);
    expect(Object.values(m.skills).every(k => k!.level === 1)).toBe(true);
  });
});

describe('a recruit\'s and a captive\'s worth: the star line (D-1094 points 9, 32 (4), 36d)', () => {
  it('a recruit or captive ticket is worth 10 + 22.5 x (star - 1) gold, whatever its level', () => {
    for (const star of [1, 1.5, 2, 2.5, 3, 4, 5]) {
      for (const level of [1, 7]) {
        expect(ticketValue({ kind: 'recruit', star, level, leans: [] })).toBe(Math.round(10 + 22.5 * (star - 1)));
        expect(ticketValue({ kind: 'captive', star, level, leans: [] })).toBe(Math.round(10 + 22.5 * (star - 1)));
      }
    }
    expect(plainTicketValue('recruit', 9)).toBe(10);
    expect(ticketValue({ kind: 'recruit', star: 5, level: 1, leans: [] })).toBe(100);
  });
});
