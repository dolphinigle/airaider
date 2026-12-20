// D-1137: the factions' leftovers. A trade event's relic requests and an intelligence event's captive sales come as one-off faction offers
// at the Contracts Office (D-1124's machinery: the envoy, the leans x5, the surplus S as a faction pull, the free favour on delivery); a
// faction reward's recruit or captive leans the faction's favoured traits and backgrounds (P.factions.leanWeight). Fixed seeds.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import type { CaptiveOffer, GameState, Relic, RelicOffer } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base';
import { seedRng } from '../src/engine/rng';
import { dealBoard, OFFICE } from '../src/engine/contracts';
import { EMBASSY, FACTION, favourKey } from '../src/engine/factions';
import { captivePrice, newMerc, newTicket, thingPrice, ticketUnit, trainNeed, PENS } from '../src/engine/roster';

function withEvent(kind: 'trade' | 'intelligence', seed = 5): GameState {
  const s = newGame({ seed });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  s.base.buildings[OFFICE] = makeBuilding(OFFICE);
  s.factions = { lanes: {}, blueprints: [] };
  for (const id of ['woods', 'horde']) s.stock[favourKey(id)] = 12;
  s.week = 10;
  s.factions.relations = [{ id: 'rel1', a: 'woods', b: 'horde', kind, stance: 'alliance', announced: 3, starts: 7, ends: 16 }];
  return s;
}
const relic = (id: string, type: Relic['type']): Relic => ({ id, name: `Relic ${id}`, type, star: 2, value: 10, mods: [], holder: null, text: '' });
/** Deal `weeks` boards on fixed dice; the event's offers of `kind`. */
function dealt<T>(s: GameState, kind: string, weeks: number): T[] {
  const out: T[] = [];
  for (let w = 0; w < weeks; w++) { s.rng = seedRng(300 + w); if (s.contracts) s.contracts.offers = []; /* D-1103 point 1120: offers stand; clear to deal a fresh board */ dealBoard(s, []); out.push(...(s.contracts.offers.filter(o => o.kind === kind) as T[])); }
  return out;
}

describe('D-1137: a relation event deals one-off relic requests and captive sales', () => {
  it('a trade event deals relic requests while a relic is held, asking one of the held relics\' Types (D-1237: Style is cut)', () => {
    const s = withEvent('trade');
    expect(dealt(s, 'relic', 20)).toEqual([]); // no relic held: Supply only, as before
    s.roster.relics.push(relic('r1', 'Metalwork'), relic('r2', 'Artwork'), relic('r3', 'Clothing'));
    const got = dealt<RelicOffer>(s, 'relic', 200);
    expect(got.length).toBeGreaterThan(10);
    expect(got.every(o => o.faction && ['woods', 'horde'].includes(o.faction.id) && o.faction.event === 'rel1' && o.pay)).toBe(true);
    expect(new Set(got.map(o => o.relicType))).toEqual(new Set(['Metalwork', 'Artwork', 'Clothing']));
    expect(got[0]!.text).toMatch(/wants an? \w+ relic, for good: the relic's worth in gold/);
  });
  it('an intelligence event deals captive sales while a captive sits in the pens (at any office tier), and the sale pays the captive\'s worth plus the pull', () => {
    const s = withEvent('intelligence');
    s.base.buildings[PENS] = makeBuilding(PENS);
    s.base.buildings[OFFICE]!.tier = 1; // a Supply-only office: the event's captive sale still comes (its own kind)
    const c = newMerc(s, { captive: true });
    c.obedience = trainNeed(c); // FT-109: a captive sale asks a fully trained captive
    s.roster.pens.push(c);
    const got = dealt<CaptiveOffer>(s, 'captive', 60);
    expect(got.length).toBeGreaterThan(3);
    expect(got.every(o => o.faction?.event === 'rel1' && c.traits.some(t => t.name === o.trait.value) && ((c.skills as Record<string, { level: number }>)[o.skill]?.level ?? 0) >= o.level)).toBe(true);
    // fill the last one: the captive leaves for good, its worth in gold plus the pull, the free favour on delivery
    const o = got.at(-1)!;
    s.contracts.offers = [o]; o.status = 'open';
    s.phase = 'plan'; s.screen = { name: 'contracts' };
    const ch = choices(s).find(x => x.cmd.t === 'offer' && x.cmd.offer === o.id)!;
    expect(ch.id).toMatch(/^cc1u\d+$/);
    const g0 = s.gold, price = captivePrice(c), fav0 = s.stock[favourKey(o.faction!.id)] ?? 0;
    const r = step(s, ch.cmd);
    expect(r.state.roster.pens.length).toBe(0);
    expect(r.state.gold).toBeGreaterThanOrEqual(g0 + price + (o.pay?.gold ?? 0));
    expect(r.state.stock[favourKey(o.faction!.id)]!).toBeGreaterThanOrEqual(fav0);
    expect(r.state.contracts.offers[0]!.status).toBe('done');
  });
  it('a relic request sells the relic for its price plus the pull', () => {
    const s = withEvent('trade');
    s.roster.relics.push(relic('r1', 'Artwork'));
    const o = dealt<RelicOffer>(s, 'relic', 60)[0]!;
    s.contracts.offers = [o];
    s.phase = 'plan'; s.screen = { name: 'contracts' };
    const ch = choices(s).find(x => x.cmd.t === 'offer' && x.cmd.offer === o.id)!;
    const g0 = s.gold, r = step(s, ch.cmd);
    expect(r.state.roster.relics.length).toBe(0);
    expect(r.state.gold).toBeGreaterThanOrEqual(g0 + thingPrice(s.roster.relics[0]!) + (o.pay?.gold ?? 0));
  });
});

describe('D-1137: a faction reward\'s unit leans the faction\'s traits and backgrounds', () => {
  it('woods recruits (Scholar, Shaman, Hunter; Sharp-eyed, Quiet) weigh them x5 (P.factions.leanWeight), plain ones do not', () => {
    const s = newGame({ seed: 3 }), f = FACTION.woods!;
    const share = (faction?: string): { bg: number; tr: number } => {
      let bg = 0, tr = 0;
      for (let i = 0; i < 400; i++) {
        const t = newTicket(s, 'recruit', 1, 1, 'faction', [], false);
        if (faction) t.faction = faction;
        const m = ticketUnit(s, t);
        if (m.traits.some(x => x.kind === 'background' && f.backgrounds.includes(x.name))) bg++;
        if (m.traits.some(x => f.traits.includes(x.name))) tr++;
      }
      return { bg: bg / 400, tr: tr / 400 };
    };
    const plain = share(), leaned = share('woods');
    expect(P.factions.leanWeight).toBe(5);
    expect(plain.bg).toBeLessThan(0.2);       // 3 of the 28 backgrounds: about 11%
    expect(leaned.bg).toBeGreaterThan(Math.max(0.2, 2 * plain.bg)); // 25-30% over seeds 3-6 (backgrounds are offered by the skills, D-1103 point 1628), was > 0.25 (seed 5 sat on it)
    expect(leaned.tr).toBeGreaterThan(plain.tr + 0.1);
  });
});
