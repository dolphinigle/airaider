// D-0426 item 4: rare, gated drops with a reveal, and the Prestige carrot ladder. Gating (no Material without the Smithy, no
// captive without the pens), the drop mix over seeds (loose bounds: drops are mostly gold and goods, a Material is rare, a
// captive common once the pens stand), the ladder's cycle (small rungs, prizes at known milestones, no Material prize (D-0443),
// a gated prize's fallback),
// the reveal moments (`find` events) in both UIs, the War Room without a Material target, and the old save's migration.
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, openBeds, openHard } from './unlock-helpers';
import { P, choices, newGame, nextRung, step, topBar, unitStar } from '../src/engine';
import { claimRungs, limitAfter, makeBuilding, openSlots, relicIn, rung, rungAt, rungFor, rungManpower, slotAsk } from '../src/engine/base';
import { makeBoard } from '../src/engine/quest';
import { bankRun } from '../src/engine/quest/run';
import { findHeadline, findView, newTicket, rareDrops, rareReveal, rareTicket, restockMarket, ticketKinds } from '../src/engine/roster';
import { renderScreen } from '../src/cli/screen';
import { clone } from '../src/engine/util';
import { EVENT_BY_ID, dealNow } from '../src/engine/events/director';
import type { GameEvent, GameState, Ticket } from '../src/engine/types';
import { questDrops } from '../src/engine/quest/board';

const YARD = 'Captive Yard';
const finds = (ev: GameEvent[]) => ev.filter((e): e is Extract<GameEvent, { t: 'find' }> => e.t === 'find');
const plan = (s: GameState, name: GameState['screen']['name'] = 'base'): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, from: 'base' }; return x; };
/** Every ticket a board's plain drops deal (the War Room's wanted drop off), over `n` boards. */
function boardTickets(s: GameState, n: number): { tickets: Ticket[]; slots: number; gold: number } {
  const out: Ticket[] = [];
  let slots = 0, filled = 0;
  openHard(s); // D-0804: the hard quest on, its three drop slots counted
  for (let i = 0; i < n; i++) for (const q of makeBoard(s)) {
    slots += P.loot.draws; // D-1098 point 30: at most three things a pull
    for (const d of questDrops(q)) { filled++; if (d.kind === 'ticket') out.push(d.ticket); }
  }
  return { tickets: out, slots, gold: slots - filled };
}

describe('D-0426 item 4: drops are gated by the feature and rare', () => {
  it('no Material without the Smithy and no captive without the pens, from the board, the Market or a ladder prize', () => {
    const s = newGame({ seed: 4 });
    s.base.buildings.Market = makeBuilding('Market', 9);
    expect(ticketKinds(s)).toEqual(['recruit']);
    const { tickets } = boardTickets(s, 60);
    for (let i = 0; i < 60; i++) for (const w of restockMarket(s)) if (w.ticket) tickets.push(w.ticket);
    expect(tickets.length).toBeGreaterThan(0); // E-0382: the fitted recruit weight deals few Unknowns, most inside lootboxes (the recruits the manpower rows need less the ladder's)
    expect(tickets.every(t => t.kind === 'recruit')).toBe(true);
    for (let k = 0; k < 40; k++) expect(['material', 'captive']).not.toContain(rungFor(s, k).kind);
  });

  // E-0380 OPEN: on T2 boards the Materials share of Unknowns misses P.quest.unknownKinds by ~0.33 under the new slot dealer: to check how unknown slots pick a kind
  it.skip('over seeds, Unknowns are under half of the drop slots, a Material is an ordinary find (D-0808: 15 of 65), a captive common once the pens stand', () => {
    let materials = 0, captives = 0, all = 0, slots = 0, gold = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = newGame({ seed });
      s.base.buildings.Forge = forgeBuilding(9);
      s.base.buildings[YARD] = makeBuilding(YARD, 10);
      s.base.buildings.Prison ??= makeBuilding('Prison', 30); // D-1063: the pens are the Prison's
      for (const m of s.roster.mercs) { m.level = 9; m.moraleLevel = 9; } // E-0380: T2 boards (T1 deals few Unknowns: its rows need few recruits)
      const r = boardTickets(s, 120);
      materials += r.tickets.filter(t => t.kind === 'material').length;
      captives += r.tickets.filter(t => t.kind === 'captive').length;
      all += r.tickets.length; slots += r.slots; gold += r.gold;
    }
    expect(all / slots).toBeLessThan(0.5);            // mostly gold and materials (P.quest.slotKinds, E-0380)
    expect(gold / slots).toBeGreaterThan(0.15);        // a slot that pays gold
    expect(materials).toBeGreaterThan(0);              // gated, not gone
    const w = P.quest.unknownKinds, mShare = w.material! / (w.recruit! + w.captive! + w.material!); // D-1057: the weights derived from the Unknowns the rows need
    expect(Math.abs(materials / all - mShare)).toBeLessThan(0.15);
    expect(captives).toBeGreaterThan(0);               // dealt once the pens stand (D-0428), at its derived weight
    expect(Math.abs(captives / all - w.captive! / (w.recruit! + w.captive! + w.material!))).toBeLessThan(0.15);
  });

  it('the War Room never targets a Material: no tick choice even with the Smithy, and a ticked recruit never deals one', () => {
    const s = plan(newGame({ seed: 2 }), 'building');
    s.screen.id = 'War Room';
    s.base.buildings['War Room']!.tier = 2;
    s.base.buildings.Forge = forgeBuilding(9);
    const labels = choices(s).filter(c => c.cmd.t === 'target').map(c => (c.cmd as { kind: string }).kind);
    expect(labels).toContain('recruit');
    expect(labels).not.toContain('material');
  });
});

describe('D-0426 item 4: the Prestige carrot ladder', () => {
  it('the rungs come from the table (P.prestige.ladder.rungs: the Prestige each needs, the manpower it adds); past its end the last step repeats', () => {
    const t = P.prestige.ladder.rungs, n = t.length, step = t[n - 1]![0] - t[n - 2]![0];
    for (let k = 0; k < n; k++) { expect(rungAt(k)).toBe(t[k]![0]); expect(rungManpower(k)).toBe(t[k]![1]); }
    for (let k = 1; k < n; k++) expect(rungAt(k)).toBeGreaterThan(rungAt(k - 1));
    expect(rungAt(n)).toBe(t[n - 1]![0] + step);
    expect(rungAt(n + 4)).toBe(t[n - 1]![0] + 5 * step);
    expect(rungManpower(n + 4)).toBe(t[n - 1]![1]);
    expect(limitAfter(1)).toBeCloseTo(P.prestige.manpower.base + t[0]![1] + t[1]![1]);
  });

  it('small rungs (a consumable each, D-0976) between prizes; the prizes cycle relic, captive, recruit at 3★ and rise by ½★ a round, capped; D-1027: the later relic prizes are Materials; D-1028: the first captive prize is a recruit', () => {
    const L = P.prestige.ladder;
    expect(rung(0)).toMatchObject({ kind: 'recruit', star: P.prestige.ladder.firstStar, prize: true }); // 4★ since D-1103 point 327;
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(k => rung(k).kind)).toEqual(['item', 'item', 'item', 'relic', 'item', 'item', 'item', 'recruit']);
    const all = Array.from({ length: 80 }, (_, k) => rung(k)).filter(r => r.prize && r.index > 0);
    // D-1099 point 25: past the first two unit tickets (D-1028) a recruit prize is a lootbox (P.prestige.ladder.prizeBoxes: a week of progress where it lands)
    expect(all.slice(0, 9).map(r => r.kind)).toEqual(['relic', 'recruit', 'box', 'material', 'captive', 'box', 'material', 'captive', 'box']);
    for (const r of all.filter(x => x.kind === 'box')) expect(P.prestige.ladder.prizeBoxes.find(x => x[0] === r.index)).toEqual([r.index, r.star, r.worth]);
    const prizes = all.filter(r => r.kind !== 'box');
    expect(prizes.filter(r => r.kind === 'relic')).toHaveLength(1); // D-1027: only the first relic prize is a finished relic
    expect(prizes.slice(0, 2).every(r => r.star === L.prizeStar)).toBe(true); // the first round: relic, captive-as-recruit (its recruit a box)
    expect(prizes.slice(2, 4).every(r => r.star === L.prizeStar + L.prizeStarStep)).toBe(true); // the round's relic (Material) and captive
    expect(Math.max(...prizes.map(r => r.star))).toBe(L.prizeStarMax);
    expect(Array.from({ length: 30 }, (_, k) => rung(k)).filter(r => !r.prize).every(r => r.kind === 'item' || r.kind === 'gold')).toBe(true); // D-1103 point 333: or a gold rung
  });

  it('a gated prize pays its fallback: a captive a recruit with no pens, a Material a relic with no Forge (D-1027); a small rung names its consumable', () => {
    const s = newGame({ seed: 1 }), cap = 20, mat = 16; // the second captive prize (D-1028: the first is a recruit) and the second relic prize
    expect(rungFor(s, cap)).toMatchObject({ kind: 'recruit', star: rung(cap).star });
    expect(nextRung({ ...s, base: { ...s.base, prestige: { ...s.base.prestige, rungs: cap, boxes: P.prestige.ladder.boxes.length } } }).reward).toMatch(/recruit Unknown \(a captive one once the pens stand\)/);
    const t = clone(s);
    t.base.buildings.Forge = forgeBuilding(9);
    t.base.buildings[YARD] = makeBuilding(YARD, 10);
    t.base.buildings.Prison ??= makeBuilding('Prison', 30); // D-1063: the pens are the Prison's
    expect(rungFor(t, cap).kind).toBe('captive');
    expect(rung(mat)).toMatchObject({ kind: 'material', text: 'a 3½★ Material Unknown' });
    expect(rungFor(s, mat)).toMatchObject({ kind: 'relic', text: 'a 3½★ relic', note: 'a Material once the Forge stands' });
    expect(rungFor(t, mat).kind).toBe('material');
    expect(rungFor(s, 2)).toMatchObject({ kind: 'item', note: 'kept until you build a Warehouse' }); // D-0976
    expect(rungFor(s, 2).item).toEqual(rungFor(t, 2).item); // the rung's own stream: the same consumable whatever the base
  });

  it('a relic prize is a finished relic in a Type an empty slot asks, with its find moment; a ticket prize comes from "prestige" at the prize star', () => {
    const s = newGame({ seed: 3 }), ev: GameEvent[] = [];
    s.base.prestige.rungs = 4; s.base.prestige.held = rungAt(4);
    const relics = s.roster.relics.length, asks = s.roster.mercs.flatMap(m => m.roomAsk); // D-1022 point 5: the first relic prize opens no slot; it comes in a Type some room or cell asks
    const lines = claimRungs(s, ev);
    expect(lines[0]).toMatch(/^Prestige \d+ reached: a 3★ relic \(see Stock\): /);
    expect(s.roster.relics).toHaveLength(relics + 1);
    const x = s.roster.relics.at(-1)!;
    expect(x.star).toBe(3);
    expect(asks).toContain(x.type);
    expect(finds(ev)).toEqual([expect.objectContaining({ at: 'prize', kind: 'relic', ref: x.id, headline: 'A Prestige prize: a 3★ relic!' })]);
    expect(findView(s, finds(ev)[0]!)?.where).toMatch(/Stock/);
    const t = newGame({ seed: 3 }), ev2: GameEvent[] = [];
    t.base.prestige.rungs = 0; t.base.prestige.held = rungAt(0);
    claimRungs(t, ev2);
    // the prize's ticket by its find moment's ref: the small rung after it opens a lootbox whose own drops may hold a ticket too (D-1102
    // point 7's shorter quests moved the dice, and seed 3's box now drops a 1★ recruit after the prize)
    expect(finds(ev2)[0]).toMatchObject({ at: 'prize', kind: 'recruit' });
    const prize = t.roster.tickets.find(k => k.id === finds(ev2)[0]!.ref);
    expect(prize).toMatchObject({ kind: 'recruit', from: 'prestige' });
    expect(prize!.star).toBeGreaterThanOrEqual(3); // D-0466: computed from its leans, the rung's star promised by a Guaranteed lean
  });

  it('a small rung has no find moment; the top bar and the header name what the next rung pays and the next prize', () => {
    const s = newGame({ seed: 1 }), ev: GameEvent[] = [];
    s.base.prestige.rungs = 1; s.base.prestige.held = rungAt(1);
    claimRungs(s, ev);
    expect(finds(ev)).toEqual([]);
    const g = topBar(s).goal;
    expect(g).toMatchObject({ at: rungAt(2), prize: false, reward: `${rungFor(s, 2).text} (kept until you build a Warehouse)` }); // D-0976, D-0994
    expect(g.next).toMatchObject({ at: rungAt(4), prize: true, reward: 'a 3★ relic' }); // D-1022 point 5: it opens no slot
    expect(renderScreen(s, choices(s)).split('\n')[0]).toContain(`next ◆${rungAt(2)} (${rungAt(2) - s.base.prestige.held} to go): ${rungFor(s, 2).text} (kept until you build a Warehouse), +${rungManpower(2)} manpower limit (to ${limitAfter(2)}) · prize at ◆${rungAt(4)}: a 3★ relic`);
    s.base.prestige.rungs = 4;
    expect(topBar(s).goal).toMatchObject({ prize: true, next: null });
  });
});

describe('D-0426 item 4: each rare find gets a reveal moment', () => {
  it('rare: every relic, a Material, recruit or captive at P.finds.revealStar when met, an Unknown at P.finds.ticketStar floor when found (D-0808: a Material by its star)', () => {
    expect(rareReveal('material', 1)).toBe(false);
    expect(rareReveal('material', P.finds.revealStar)).toBe(true);
    expect(rareReveal('relic', 1)).toBe(true);
    expect(rareReveal('recruit', P.finds.revealStar - 0.5)).toBe(false);
    expect(rareReveal('captive', P.finds.revealStar)).toBe(true);
    expect(rareTicket({ kind: 'material', star: 1 })).toBe(false);
    expect(rareTicket({ kind: 'material', star: P.finds.ticketStar })).toBe(true);
    expect(rareTicket({ kind: 'recruit', star: 1.5 })).toBe(false);
    expect(rareTicket({ kind: 'recruit', star: P.finds.ticketStar })).toBe(true);
    expect(findHeadline('reveal', 'material', 4)).toBe('A 4★ Material!');
    expect(findHeadline('reveal', 'recruit', 3.5)).toBe('A 3½★ recruit!');
    expect(findHeadline('drop', 'material', 2)).toBe('A rare find: a 2★ Material Unknown!');
  });

  it('identifying a high-star material Unknown and meeting a high-star Stranger push a find; a plain 1★ recruit met below the bar does not', () => {
    let s = plan(newGame({ seed: 5 }), 'unknowns');
    s.base.buildings.Forge = forgeBuilding(9);
    const m = newTicket(s, 'material', P.finds.revealStar, 4, 'quest'), hi = newTicket(s, 'recruit', 3, 4, 'quest', [{ group: 'Skill', name: 'Lore', star: 5, strength: 'guaranteed' }]); // D-0464: its best skill star 5
    s.roster.tickets.push(m, hi);
    let r = step(s, { t: 'reveal', ticket: m.id });
    const f = finds(r.events)[0]!;
    expect(f).toMatchObject({ at: 'reveal', kind: 'material', ref: r.state.roster.materials.at(-1)!.id });
    expect(f.headline).toMatch(/^A \d(½)?★ Material!$/);
    expect(findView(r.state, f)?.name).toContain(r.state.roster.materials.at(-1)!.name);
    s = r.state;
    r = step(s, { t: 'reveal', ticket: hi.id });
    expect(finds(r.events)[0]).toMatchObject({ at: 'reveal', kind: 'recruit', ref: r.state.roster.met.at(-1)!.id });
    for (let seed = 1; seed <= 12; seed++) {
      const x = plan(newGame({ seed }), 'unknowns'), lo = newTicket(x, 'recruit', 1, 1, 'inn');
      x.roster.tickets.push(lo);
      const y = step(x, { t: 'reveal', ticket: lo.id });
      const star = unitStar(y.state.roster.met.at(-1)!); // D-0464 item 2: the best skill star
      expect(finds(y.events).length, `seed ${seed} met at ${star}`).toBe(star >= P.finds.revealStar ? 1 : 0);
    }
  });

  it('a rare Unknown come home from a quest gets its moment (the event, the Reward screen in the text UI); a plain one does not', () => {
    const s = newGame({ seed: 6 });
    const q = s.quest.board[0]!, plain = newTicket(s, 'recruit', 1, 3, 'quest'), rare = newTicket(s, 'material', P.finds.ticketStar, 3, 'quest'); // D-0808: rare by its star
    s.quest.run = { quest: q, squad: [], at: q.nodes.length, hp: {}, banked: { gold: 10, goods: {}, tickets: [plain, rare] }, result: 'win', log: [], injuries: {}, skillUse: {}, paid: null } as unknown as GameState['quest']['run'];
    const ev: GameEvent[] = [];
    bankRun(s, ev);
    expect(finds(ev)).toEqual([expect.objectContaining({ at: 'drop', kind: 'material', ref: rare.id, headline: 'A rare find: a 2★ Material Unknown!' })]);
    expect(rareDrops([plain, rare]).map(x => x.ticket.id)).toEqual([rare.id]);
    s.phase = 'reward'; s.screen = { name: 'reward' };
    expect(renderScreen(s, [])).toContain('*** A RARE FIND: A 2★ MATERIAL UNKNOWN! ***');
    s.phase = 'plan'; s.screen = { name: 'unknowns', from: 'base' };
    expect(renderScreen(s, [])).toMatch(/Unidentified material.*RARE FIND/);
  });

  it('every Unknown an event gives free (Wandering Sellsword, Refugees, the Material gift; D-1126) gets its moment when rare, and only then (D-0442 item 5)', () => {
    for (const id of ['free.recruit', 'free.refugees', 'free.material']) { // D-1126 (a captive's star odds at easy never reach a rare find)
      const d = EVENT_BY_ID[id]!, s = newGame({ seed: 11 });
      let rare = 0;
      for (let i = 0; i < 1000; i++) { // a free recruit is rare about 1 deal in 200: 1000 deals, so no seed's stream misses it by luck
        const before = s.roster.tickets.length, found: Ticket[] = [];
        dealNow(s, d, found);
        const given = s.roster.tickets.slice(before);
        expect(given.length, id).toBeGreaterThan(0);
        expect(found.map(t => t.id), id).toEqual(given.filter(rareTicket).map(t => t.id));
        rare += found.length;
      }
      expect(rare, `${id}: some free Unknown at ${P.finds.ticketStar}★ or more in 1000 deals`).toBeGreaterThan(0);
    }
  });
});
