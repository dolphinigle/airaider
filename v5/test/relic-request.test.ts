// relics.md section 6 (D-1096 points 8, 15, 17, 18, 36, 49, 53): the Broker's Hall's one relic request: its "looking for" menu, the
// difficulties stacking, the pay (the relic's whole price x the multiplier x (1 + the Hall's Effectiveness), the row's part stamped half
// gold half loot, the rest at the sale), standing until filled, a menu change bringing a new one next week; the Hall's research opening
// from the Training Pit or the Forge; the Prestige ladder's first relic prize; the auto-player filling it.
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { buildingEff, makeBuilding, researchOpen } from '../src/engine/base';
import { BROKER, dealBroker, relicDiffs, relicMatches, relicMenuOf, relicMultOf, relicNear, relicPay, relicRowPrice, newRelicRequest } from '../src/engine/contracts';
import { forgedValue, outsideValue, prizeRelic, thingPrice, valueRow, newMaterial } from '../src/engine/roster';
import { unitTicketValue } from '../src/engine/loot';
import type { GameEvent, GameState, Relic, RelicRequest } from '../src/engine/types';
import { forgeBuilding } from './unlock-helpers';

/** A base with the Forge and the Broker's Hall, on the requests screen. */
function hall(seed = 5): GameState {
  const s = newGame({ seed });
  s.base.buildings.Forge = forgeBuilding(39);
  s.base.buildings[BROKER] = makeBuilding(BROKER, 40);
  s.broker = { level: P.broker.minLevel, requests: [], lean: [], taken: { captive: 0, relic: 0, gold: 0 } };
  s.week = 10;
  s.screen = { name: 'contracts', from: 'base' };
  return s;
}
const R = (x: Partial<Relic>): Relic => ({ id: 'r900', name: 'Bench', type: 'Metalwork', star: 1, value: 0, craftsmanship: 2, qualities: [], traits: [], slot: null, text: '', ...x });
const ok = (s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
};

describe('the relic request (relics.md section 6)', () => {
  it('one request at the menu (the first Type, easy, Value 1★): its row\'s price x 1.25 x (1 + E), stamped half gold, half loot', () => {
    const s = hall();
    dealBroker(s, []);
    const r = s.broker!.relic!;
    expect(relicMenuOf(s)).toEqual({ type: 'Furniture', difficulty: 'easy', star: 1 });
    expect(r).toMatchObject({ status: 'open', type: 'Furniture', difficulty: 'easy', star: 1, qualities: [], trait: null });
    expect(r.rowPrice).toBe(unitTicketValue(1) + valueRow(1));
    expect(r.mult).toBeCloseTo(1.25 * (1 + buildingEff(s, BROKER)));
    expect(r.budget).toBe(Math.round(r.rowPrice * r.mult));
    expect(r.pay.gold).toBeGreaterThanOrEqual(Math.round(r.budget / 2));
    expect(P.broker.relicMult).toEqual({ easy: 1.25, medium: 1.5, hard: 2, nightmare: 2.5 });
    // it stands until filled: next week keeps it
    const id = r.id;
    s.week++;
    dealBroker(s, []);
    expect(s.broker!.relic!.id).toBe(id);
  });
  it('a matching relic fills it: the stamped pay and its price over the row at the same multiplier; it leaves for good, even from a slot', () => {
    const s = hall();
    dealBroker(s, []);
    const r = s.broker!.relic!;
    const x = R({ type: r.type, value: 500, star: 2, slot: { kind: 'building', building: 'War Room' } }), low = R({ id: 'r901', type: 'Artwork', value: 500 });
    s.roster.relics.push(x, low);
    expect(relicMatches(s, r).map(y => y.id)).toEqual([x.id]);
    const p = relicPay(r, x);
    expect(p.extra).toBe(Math.round((thingPrice(x) - r.rowPrice) * r.mult));
    expect(p.total).toBeCloseTo(thingPrice(x) * r.mult, -1); // the relic's whole price x the multiplier
    const c = choices(s).find(y => y.id === 'hy900')!;
    expect(c).toBeTruthy();
    const g0 = s.gold, t = ok(s, c.cmd).s;
    expect(t.gold).toBeGreaterThanOrEqual(g0 + p.gold);
    expect(t.roster.relics.map(y => y.id)).toEqual([low.id]);
    expect(t.broker!.relic!.status).toBe('done');
    expect(t.broker!.taken).toMatchObject({ relic: 1 });
    t.week++;
    dealBroker(t, []);
    expect(t.broker!.relic!.status).toBe('open'); // a filled one is replaced next week
  });
  it('the menu: Type, difficulty (unlocked by the Hall\'s ladder) and the Value star; a change brings a new request next week, free', () => {
    const s = hall();
    dealBroker(s, []);
    expect(relicDiffs(s)).toEqual(['easy']);
    const ids = choices(s).map(c => c.id);
    expect(ids.filter(i => i.startsWith('hyt'))).toHaveLength(8); // D-1136: the nine Types, less the menu's own
    expect(ids.filter(i => i.startsWith('hys'))).toHaveLength(4);
    expect(ids.some(i => i.startsWith('hyd'))).toBe(false);
    const g0 = s.gold, t = ok(ok(s, { t: 'relicMenu', type: 'Metalwork' }).s, { t: 'relicMenu', star: 3 }).s;
    expect(t.gold).toBe(g0);
    expect(relicMenuOf(t)).toEqual({ type: 'Metalwork', difficulty: 'easy', star: 3 });
    expect(t.broker!.relic!.type).toBe('Furniture'); // the standing one this week
    t.week++;
    dealBroker(t, []);
    expect(t.broker!.relic).toMatchObject({ type: 'Metalwork', star: 3, rowPrice: relicRowPrice(3) });
    // a relic under the asked Value does not fill it
    t.roster.relics.push(R({ type: 'Metalwork', value: valueRow(3) - 1 }), R({ id: 'r902', type: 'Metalwork', value: valueRow(3) }));
    expect(relicMatches(t, t.broker!.relic!).map(y => y.id)).toEqual(['r902']);
  });
  it('the difficulties stack: medium + a quality (from what is held), hard + a trait, nightmare + a second quality', () => {
    const s = hall();
    s.roster.relics.push(R({ qualities: [{ group: 'Style', value: 'Tribal', star: 2 }], traits: ['Sturdy'] }));
    const at = (difficulty: RelicRequest['difficulty']): RelicRequest => newRelicRequest(s, { type: 'Metalwork', difficulty, star: 1 });
    const m = at('medium'), h = at('hard'), n = at('nightmare');
    expect(m.qualities).toEqual([{ group: 'Style', value: 'Tribal' }]); expect(m.trait).toBeNull();
    expect(h.qualities).toHaveLength(1); expect(h.trait).toBe('Sturdy');
    expect(n.qualities).toHaveLength(2); expect(n.trait).toBe('Sturdy');
    expect(n.mult / m.mult).toBeCloseTo(2.5 / 1.5);
    expect(relicMatches(s, m).map(x => x.id)).toEqual(['r900']);
    expect(relicMatches(s, h).map(x => x.id)).toEqual(['r900']);
    // a held Material that would fill it once forged as the Type
    const g = newMaterial(s, 2, 100, 'x');
    g.qualities = [{ group: 'Style', value: 'Tribal', star: 1 }];
    s.roster.materials.push(g);
    expect(relicNear(s, m).map(x => x.id)).toEqual([g.id]);
    expect(forgedValue(g.value, 1)).toBe(90);
  });
  it('no request before the Forge stands; the Hall\'s research opens from the Training Pit or the Forge', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings[BROKER] = makeBuilding(BROKER, 40);
    dealBroker(s, []);
    expect(s.broker!.relic ?? null).toBeNull();
    const t = newGame({ seed: 3 });
    const open = (x: GameState): boolean => researchOpen(x).some(r => r.id === BROKER && r.ready);
    expect(open(t)).toBe(false);
    t.base.research.push('Forge');
    expect(open(t)).toBe(true);
    const u = newGame({ seed: 3 });
    u.base.research.push('Prison', 'Training Pit');
    expect(open(u)).toBe(true);
  });
  it('the requests screen text names the request, its pay and the menu (text-UI parity)', async () => {
    const { renderScreen } = await import('../src/cli/screen');
    const s = hall();
    dealBroker(s, []);
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Relic request \(one at a time; it stands until filled\): looking for a Furniture, easy, Value ★ or more/);
    expect(text).toMatch(/hyt<n> its Type/);
  });
  it('the auto-player fills the relic request with a loose relic that fills it', async () => {
    const { autoPick } = await import('../src/cli/policy');
    const s = hall();
    dealBroker(s, []);
    s.roster.relics.push(R({ type: s.broker!.relic!.type, value: 200 }));
    let t = s, sold = false;
    for (let i = 0; i < 400 && !sold; i++) {
      const c = autoPick(t, choices(t));
      if (!c || c.id === 'end') break;
      if (c.cmd.t === 'relicFill') { expect(c.cmd.relic).toBe('r900'); sold = true; }
      t = step(t, c.cmd).state;
    }
    expect(sold).toBe(true);
  });
});

describe('D-1027, relics.md section 1: the Prestige ladder\'s first relic prize', () => {
  it('is a finished relic: its value an outside Material\'s at the level, cut by its Type pick; its Craftsmanship the rung\'s star', () => {
    const s = newGame({ seed: 7 });
    const r = prizeRelic(s, 3, 11);
    expect(r.craftsmanship).toBe(3);
    expect(r.value).toBe(forgedValue(outsideValue(11), 1)); // the easy card's loot part at Lv 11 (D-1099 point 16)
    expect(r.qualities.some(q => q.group === 'Skill')).toBe(true);
  });
});
