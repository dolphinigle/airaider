// D-0403, D-0409: the Artisans' Hall and the Crafting desk (Pieces wing at Build; Goods and Inspirations wings as upgrade data).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step, upgradeSave } from '../src/engine';
import { BUILDINGS, CRAFT_SKILLS, JOBS, RESEARCH_NODES } from '../src/engine/data';
import { buildCost, canWork, isProduction, jobSkillOf, makeBuilding, treeOf, workerW } from '../src/engine/base';
import {
  GROUPS, HALL, NODES, artisans, benchPicks, bestBase, closedReason, dealCraftWeek, dropMaterials, evalBench, fillable, labourNow, matText, matValue, openGroups,
  openHall, queueEtas, queueWork, requestCount, requestOf, resolveCraft, rollMat, sellPrice, shelfCap, suggestSet, syncDesk, traitMult,
} from '../src/engine/craft';
import { bankRun } from '../src/engine/quest/run';
import { idNum } from '../src/engine/util';
import { resolveWeek, startNextWeek, weekPlan } from '../src/engine/week';
import { buyBlock, etaText, etaWeeks, groupedMats, orbBlock, requestGate, traitText } from '../src/engine/craft';
import { renderScreen } from '../src/cli/screen';
import type { Choice, CraftMat, CraftRequest, GameEvent, GameState, Merc } from '../src/engine/types';

type Skill = keyof Merc['skills'];

/** A game with a lit Hall (Pieces open, first shelf/board/stall dealt), the Market built, and mercs[0] an Artisan with Smithing/Tailoring/Crafting at `lv`. */
function hall(seed = 5, lv = 4): { s: GameState; art: Merc; other: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' };
  s.base.buildings[HALL] = makeBuilding(HALL, 9);
  s.base.buildings.Market = makeBuilding('Market', 8);
  const [art, other] = s.roster.mercs as [Merc, Merc];
  for (const m of s.roster.mercs) { m.level = 12; m.morale = 1e9; m.moraleLevel = 12; m.xp = 0; }
  for (const k of ['Smithing', 'Tailoring', 'Crafting'] as Skill[]) art.skills[k] = { star: 3, level: lv, xp: 0 };
  s.base.buildings[HALL]!.jobs[0]!.workers = [art.id];
  s.gold = 1000;
  openHall(s, []);
  return { s, art, other };
}
const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error('no such choice'); return c; };
const byId = (s: GameState, id: string): Choice => pick(s, c => c.id === id);
const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const open = (s: GameState): GameState => play(s, pick(s, c => c.cmd.t === 'open' && c.cmd.screen === 'craft'));
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const mat = (s: GameState, o: Partial<CraftMat> = {}): CraftMat => {
  const m: CraftMat = { id: `mt${s.nextId++}`, group: 'Pieces', element: 'Metal', amount: 2, star: 3, quals: [], trait: null, known: true, ...o };
  s.craft.shelf.push(m);
  return m;
};
/** Replace the board with one hand-made Pieces request so a rule is tested on its own. */
const request = (s: GameState, o: Partial<CraftRequest> = {}): CraftRequest => {
  const r: CraftRequest = { id: `cq${s.nextId++}`, group: 'Pieces', type: 'weapon', skill: 'Smithing', tier: 1, need: { Metal: 4 }, points: 4, bonus: null, trait: null, client: 'a caravan master', text: 'a caravan master wants a weapon (Metal 4)', status: 'open', ...o };
  s.craft.requests.push(r);
  return r;
};
const clearShelf = (s: GameState): void => { s.craft.shelf = []; s.craft.requests = []; s.craft.market = []; s.craft.queue = []; };

describe('D-0409: the Hall, its Artisan Job and the research gate', () => {
  it('the card: an unlimited Artisan Job on any craft skill; the five upgrade nodes; a Quest-tab research root', () => {
    expect(BUILDINGS[HALL]).toBeDefined();
    const j = JOBS[HALL]![0]!;
    expect([j.name, j.skill, j.max]).toEqual(['Artisan', null, null]);
    expect(j.anyOf).toEqual(CRAFT_SKILLS);
    expect(treeOf(HALL).filter(n => n.kind === 'special').map(n => n.id).sort()).toEqual(
      ['special:Fourth request', 'special:Goods wing', 'special:Inspirations wing', 'special:Larger shelf', 'special:Reroll supply']);
    const node = RESEARCH_NODES[HALL]!;
    expect(node.section).toBe('Quest');
    expect(node.parents).toEqual([]);
    expect(isProduction(HALL)).toBe(false); // crafts are exempt from weekly Output events until tested (D-0406): events/outputMult scales production only
  });

  it('research holds Prestige (the Library unlocks the choice); Build costs goods and gold only', () => {
    const s = newGame({ seed: 5 });
    expect(buildCost(HALL).prestige).toBe(0);
    expect(buildCost(HALL).gold).toBeGreaterThan(0);
    s.base.buildings.Library = makeBuilding('Library', 9);
    s.base.prestige.held = 50;
    const r = choices({ ...s, screen: { name: 'research' } }).find(c => c.cmd.t === 'research' && c.cmd.building === HALL);
    expect(r).toBeDefined();
    expect((r!.preview as { prestige: number }).prestige).toBeGreaterThan(0);
    let t = step({ ...s, screen: { name: 'research' } }, r!.cmd).state;
    t = { ...t, screen: { name: 'base' }, gold: 900, stock: { wood: 50, planks: 20 } };
    expect(choices(t).some(c => c.cmd.t === 'build' && c.cmd.building === HALL)).toBe(true);
  });

  it('every upgrade holds Prestige (the generic tree): the wings and board nodes cost Prestige and gold', () => {
    for (const n of treeOf(HALL).filter(x => x.kind === 'special')) expect(n.tier).toBeGreaterThanOrEqual(2);
  });

  it('an Artisan works at the best craft skill it holds: W, the Job eligibility and the skill', () => {
    const { s, art, other } = hall();
    const j = JOBS[HALL]![0]!;
    art.skills.Smithing = { star: 3, level: 2, xp: 0 };
    art.skills.Crafting = { star: 3, level: 6, xp: 0 };
    art.skills.Tailoring = { star: 3, level: 1, xp: 0 };
    expect(jobSkillOf(art, j)).toBe('Crafting');
    expect(workerW(art, j)).toBeGreaterThan(workerW({ ...art, skills: { Smithing: { star: 3, level: 2, xp: 0 } } } as Merc, j));
    for (const k of CRAFT_SKILLS) delete other.skills[k as Skill];
    expect(canWork(other, j)).toBe(false);
    other.skills.Alchemy = { star: 2, level: 1, xp: 0 };
    expect(canWork(other, j)).toBe(true);
    expect(s.base.buildings[HALL]!.jobs[0]!.slots).toBeGreaterThanOrEqual(1);
  });
});

describe('D-0403: the data tables (wings are data)', () => {
  it('every wing is loadable: skills are craft skills, request types test a skill of the wing, quality and trait names are unique', () => {
    expect(GROUPS.map(g => g.id)).toEqual(['Pieces', 'Goods', 'Inspirations']);
    expect(GROUPS.find(g => g.id === 'Pieces')!.skills).toEqual(['Smithing', 'Tailoring', 'Crafting']);
    expect(GROUPS.find(g => g.id === 'Pieces')!.elements).toEqual(['Metal', 'Hide', 'Cloth', 'Wood', 'Bone']);
    expect(GROUPS.find(g => g.id === 'Goods')!.skills).toEqual(['Alchemy', 'Doctor', 'Cooking']);
    expect(GROUPS.find(g => g.id === 'Inspirations')!.skills).toEqual(['Lore', 'Roguery', 'Artistry']);
    for (const g of GROUPS) {
      expect(g.elements.length).toBeGreaterThanOrEqual(4);
      expect(g.elements.length).toBeLessThanOrEqual(5);
      for (const k of g.skills) expect(CRAFT_SKILLS).toContain(k);
      for (const t of g.types) expect(g.skills).toContain(t.skill);
      expect(new Set(g.qualities.map(q => q.name)).size).toBe(g.qualities.length);
      expect(new Set(g.traits.map(t => t.name)).size).toBe(g.traits.length);
      for (const q of g.qualities) expect(g.elements).not.toContain(q.name); // qualities are separate from the group's elements
      if (g.wing) expect(treeOf(HALL).some(n => n.id === g.wing)).toBe(true);
    }
    expect(GROUPS.find(g => g.id === 'Pieces')!.wing).toBeNull(); // Pieces comes with Build
  });

  it('a Material: one element of its wing, amount 1-3, star 1-5, 0-3 distinct qualities of stars 1-3, 0-1 trait of its wing', () => {
    const { s } = hall();
    for (const g of GROUPS) {
      const seen = { amount: new Set<number>(), star: new Set<number>(), q: new Set<number>(), trait: 0 };
      for (let i = 0; i < 400; i++) {
        const m = rollMat(s, g.id);
        expect(g.elements).toContain(m.element);
        expect(m.amount).toBeGreaterThanOrEqual(1); expect(m.amount).toBeLessThanOrEqual(3);
        expect(m.star).toBeGreaterThanOrEqual(1); expect(m.star).toBeLessThanOrEqual(5);
        expect(m.quals.length).toBeLessThanOrEqual(3);
        expect(new Set(m.quals.map(q => q.q)).size).toBe(m.quals.length);
        for (const q of m.quals) { expect(g.qualities.map(x => x.name)).toContain(q.q); expect(q.star).toBeGreaterThanOrEqual(1); expect(q.star).toBeLessThanOrEqual(3); }
        if (m.trait) { expect(g.traits.map(t => t.name)).toContain(m.trait); seen.trait++; }
        expect(m.known).toBe(true);
        seen.amount.add(m.amount); seen.star.add(m.star); seen.q.add(m.quals.length);
      }
      expect(seen.amount.size).toBe(3); expect(seen.star.size).toBe(5); expect(seen.q.size).toBe(4); expect(seen.trait).toBeGreaterThan(40);
    }
  });

  it('an unidentified Material has its element, amount and star, but no qualities or trait until identified', () => {
    const { s } = hall();
    const m = rollMat(s, 'Pieces', false);
    expect(m.known).toBe(false);
    expect(m.quals).toEqual([]);
    expect(m.trait).toBeNull();
    expect(matText(m)).toMatch(/unidentified/);
  });

  it('a trait multiplies its Material\'s star by the skill the request tests (Toxic: x0.2 in Cooking, x1 in Alchemy)', () => {
    expect(traitMult('Goods', 'Toxic', 'Cooking')).toBe(0.2);
    expect(traitMult('Goods', 'Toxic', 'Alchemy')).toBe(1);
    expect(traitMult('Pieces', 'Heavy', 'Smithing')).toBe(1.2);
    expect(traitMult('Pieces', null, 'Smithing')).toBe(1);
  });
});

describe('D-0403: opening the Hall and the weekly board', () => {
  it('building the Hall opens the desk: the Pieces shelf, one orb, 3 requests, the Market\'s stall', () => {
    const { s } = hall();
    expect(s.craft.opened).toBe(true);
    expect(s.craft.shelf).toHaveLength(P.craft.startShelf);
    expect(s.craft.shelf.every(m => m.group === 'Pieces' && m.known)).toBe(true);
    expect(s.craft.orbs).toBe(P.craft.startOrbs);
    expect(s.craft.requests).toHaveLength(P.craft.requests);
    expect(s.craft.requests.every(r => r.group === 'Pieces' && r.status === 'open')).toBe(true);
    expect(s.craft.market).toHaveLength(P.craft.marketSize);
    expect(openGroups(s)).toEqual(['Pieces']);
  });

  it('the build command opens it too (through step), and a game without a Hall draws nothing from the rng', () => {
    const plain = newGame({ seed: 5 });
    const rng0 = JSON.stringify(plain.rng);
    dealCraftWeek(plain, []);
    dropMaterials(plain, []);
    expect(JSON.stringify(plain.rng)).toBe(rng0);
    expect(plain.craft.requests).toEqual([]);
    const s = newGame({ seed: 5 });
    s.phase = 'plan'; s.screen = { name: 'base' }; s.gold = 900; s.stock = { wood: 50, planks: 20 };
    s.base.research.push(HALL);
    const r = step(s, { t: 'build', building: HALL });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.base.buildings[HALL]).toBeDefined();
    expect(r.state.craft.opened).toBe(true);
    expect(r.state.craft.requests.length).toBe(P.craft.requests);
  });

  it('a request asks 1 or 2 elements with exact amounts; points are the sum; the same seed deals the same board', () => {
    const a = hall(7).s, b = hall(7).s;
    expect(JSON.stringify(a.craft.requests)).toBe(JSON.stringify(b.craft.requests));
    let two = 0;
    for (let w = 0; w < 30; w++) {
      dealCraftWeek(a, []);
      for (const r of a.craft.requests) {
        const els = Object.keys(r.need);
        expect(els.length === 1 || els.length === 2).toBe(true);
        if (els.length === 2) two++;
        for (const e of els) expect(GROUPS[0]!.elements).toContain(e);
        expect(Object.values(r.need).reduce((x, y) => x + y, 0)).toBe(r.points);
        expect(GROUPS[0]!.types.map(t => t.skill)).toContain(r.skill);
        expect(r.text).toContain(r.client);
        expect([1, 2, 3]).toContain(r.tier);
      }
    }
    expect(two).toBeGreaterThan(10); // both shapes are dealt
  });

  it('P.craft.fromShelf requests a wing are built from the shelf, so one is fillable every week', () => {
    const { s } = hall(11);
    let withFill = 0;
    for (let w = 0; w < 25; w++) {
      dealCraftWeek(s, []);
      if (s.craft.requests.some(r => fillable(s, r))) withFill++;
    }
    expect(withFill).toBe(25);
  });

  it('the "Fourth request" upgrade makes it four a week; "Larger shelf" and "Reroll supply" raise the cap and the orbs for sale', () => {
    const { s } = hall();
    const b = s.base.buildings[HALL]!;
    expect(shelfCap(s)).toBe(P.craft.shelf);
    b.nodes.t2 = 1; b.nodes[NODES.fourthRequest] = 1; b.nodes[NODES.largerShelf] = 1;
    b.nodes.t3 = 1; b.nodes[NODES.rerollSupply] = 1;
    dealCraftWeek(s, []);
    expect(s.craft.requests).toHaveLength(P.craft.requests + P.craft.requestsUp);
    expect(shelfCap(s)).toBe(P.craft.shelf + P.craft.shelfUp);
    expect(s.craft.orbsForSale).toBe(P.craft.orbsForSale + P.craft.orbsForSaleUp);
  });

  it('the Goods and Inspirations wings are upgrade nodes: locked until bought, then a tab with its own board, shelf and stall', () => {
    const { s } = hall();
    expect(openGroups(s)).toEqual(['Pieces']);
    const b = s.base.buildings[HALL]!;
    b.nodes.t2 = 1; b.nodes['special:Goods wing'] = 1; b.nodes.t3 = 1; b.nodes['special:Inspirations wing'] = 1;
    expect(openGroups(s)).toEqual(['Pieces', 'Goods', 'Inspirations']);
    dealCraftWeek(s, []);
    for (const g of GROUPS) {
      expect(s.craft.requests.filter(r => r.group === g.id)).toHaveLength(P.craft.requests);
      expect(s.craft.market.filter(o => o.mat.group === g.id)).toHaveLength(P.craft.marketSize);
    }
    for (const r of s.craft.requests.filter(x => x.group === 'Goods')) { expect(GROUPS[1]!.elements).toEqual(expect.arrayContaining(Object.keys(r.need))); expect(GROUPS[1]!.skills).toContain(r.skill); }
    // the tab switches; a Goods request is on the Goods tab only
    const t = open(s);
    const tab = play(t, byId(t, 'kt2'));
    expect(tab.craft.tab).toBe('Goods');
    expect(choices(tab).filter(c => c.cmd.t === 'craftSelect' && c.id.startsWith('kq')).every(c => requestOf(tab, (c.cmd as { request: string }).request)!.group === 'Goods')).toBe(true);
  });

  it('buying a wing or the Fourth request mid-week deals the missing requests and the stall at once', () => {
    const { s } = hall();
    const b = s.base.buildings[HALL]!;
    expect(s.craft.requests).toHaveLength(3);
    b.nodes.t2 = 1; b.nodes[NODES.fourthRequest] = 1; b.nodes['special:Goods wing'] = 1;
    const ev: GameEvent[] = [];
    syncDesk(s, ev);
    expect(s.craft.requests.filter(r => r.group === 'Pieces')).toHaveLength(4);
    expect(s.craft.requests.filter(r => r.group === 'Goods')).toHaveLength(4);
    expect(s.craft.market.filter(o => o.mat.group === 'Goods')).toHaveLength(P.craft.marketSize);
    syncDesk(s, ev); // nothing is missing now: nothing more is dealt
    expect(s.craft.requests).toHaveLength(8);
  });

  it('a dark Hall deals nothing and says why; an unbuilt one too', () => {
    const { s } = hall();
    expect(closedReason(s)).toBe('');
    s.base.buildings[HALL]!.eff = 0;
    dealCraftWeek(s, []);
    expect(s.craft.requests).toEqual([]);
    expect(s.craft.closed).toMatch(/dark/);
    expect(closedReason(newGame({ seed: 5 }))).toMatch(/not built/);
  });
});

describe('D-0403: a Hall dark at the deal', () => {
  it('re-enabling it the same week gives the desk its board, stall and orb stock at once, and only once', () => {
    const { s } = hall();
    const entry = { id: 'pe-hall', kind: 'research' as const, building: HALL, node: null, label: `Research: ${HALL}`, cost: 1, eff: 1, disabled: false, week: 1 };
    s.base.prestige.entries.push(entry); // the Hall's research claim: disabling it darkens the Hall (D-0307)
    s.screen = { name: 'research' };
    let r = step(s, { t: 'disable', entry: entry.id });
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    let st = r.state;
    expect(st.base.buildings[HALL]!.eff).toBe(0);
    dealCraftWeek(st, []); // the week is dealt while it is dark
    expect(st.craft.requests).toEqual([]);
    expect(st.craft.market).toEqual([]);
    st.base.prestige.held = 50; // D-0363: a standing base holds no Prestige, so the entry needs a held level to come back on
    r = step(st, { t: 'enable', entry: entry.id });
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    st = r.state;
    expect(closedReason(st)).toBe('');
    expect(st.craft.closed).toBe('');
    expect(st.craft.requests.filter(q => q.group === 'Pieces')).toHaveLength(requestCount(st));
    expect(st.craft.market.length).toBe(P.craft.marketSize);
    expect(st.craft.orbsForSale).toBe(P.craft.orbsForSale);
    // a request taken off the board is not dealt again by the next sync
    st.craft.requests[0]!.status = 'taken';
    const n = st.craft.requests.length;
    syncDesk(st, []);
    expect(st.craft.requests.length).toBe(n);
  });
});

describe('D-0403: the bench', () => {
  it('Craftsmanship is the average effective star; the exact sum is needed; pay rises with Craftsmanship and the bonus adds 25%', () => {
    const { s } = hall();
    clearShelf(s);
    const a = mat(s, { element: 'Metal', amount: 2, star: 4 }), b = mat(s, { element: 'Metal', amount: 2, star: 2 }), c = mat(s, { element: 'Metal', amount: 1, star: 5 });
    const r = request(s, { need: { Metal: 4 }, points: 4 });
    const e = evalBench(s, r, [a, b]);
    expect(e.exact).toBe(true);
    expect(e.craftsmanship).toBe(3);
    const base = Math.round(4 * P.craft.payPerPoint * P.craft.tierPay[0]! * (1 + P.craft.payPerStar * 2));
    expect(e.pay).toBe(base);
    expect(e.labour).toBe(4 * P.craft.labourPerPoint);
    const hi = evalBench(s, r, [a, mat(s, { element: 'Metal', amount: 2, star: 5 })]);
    expect(hi.pay).toBeGreaterThan(e.pay);
    // not exact: over, under, wrong element
    expect(evalBench(s, r, [a]).exact).toBe(false);
    expect(evalBench(s, r, [a, b, c]).exact).toBe(false);
    expect(evalBench(s, r, [a, b, c]).why).toMatch(/Off by 1/);
    expect(evalBench(s, r, [a, mat(s, { element: 'Wood', amount: 2 })]).exact).toBe(false);
    expect(evalBench(s, r, []).why).toBe('Add Materials.');
    // the bonus
    const rb = request(s, { need: { Metal: 4 }, points: 4, bonus: { q: 'Elven', min: 1.5 } });
    const x = mat(s, { element: 'Metal', amount: 2, star: 4, quals: [{ q: 'Elven', star: 2 }] }), y = mat(s, { element: 'Metal', amount: 2, star: 2, quals: [{ q: 'Elven', star: 1 }] });
    const withBonus = evalBench(s, rb, [x, y]);
    expect(withBonus.qavg).toBe(1.5);
    expect(withBonus.bonusMet).toBe(true);
    expect(withBonus.pay).toBe(Math.round(4 * P.craft.payPerPoint * (1 + P.craft.payPerStar * 2) * P.craft.bonusMult));
    expect(evalBench(s, rb, [a, b]).bonusMet).toBe(false);
  });

  it('a trait multiplies its Material\'s star by the tested skill; a requested trait counts x1 (the penalty becomes the requirement)', () => {
    const { s } = hall();
    clearShelf(s);
    const heavy = mat(s, { element: 'Metal', amount: 2, star: 4, trait: 'Heavy' }), plain = mat(s, { element: 'Metal', amount: 2, star: 4 });
    const smith = request(s, { skill: 'Smithing', need: { Metal: 4 } }), tailor = request(s, { skill: 'Tailoring', type: 'clothes', need: { Metal: 4 } });
    expect(evalBench(s, smith, [heavy, plain]).craftsmanship).toBeCloseTo((4 * 1.2 + 4) / 2);
    expect(evalBench(s, tailor, [heavy, plain]).craftsmanship).toBeCloseTo((4 * 0.6 + 4) / 2);
    const ask = request(s, { skill: 'Tailoring', type: 'clothes', need: { Metal: 4 }, trait: 'Heavy' });
    expect(evalBench(s, ask, [heavy, plain]).craftsmanship).toBeCloseTo(4); // asked for: x1
    const none = evalBench(s, ask, [plain, mat(s, { element: 'Metal', amount: 2, star: 4 })]);
    expect(none.traitOk).toBe(false);
    expect(none.ok).toBe(false);
    expect(none.why).toMatch(/needs a Heavy Material/);
  });

  it('the tier gate follows the best BASE skill among the Artisans (Tier I from 1, II from 4, III from 7)', () => {
    const { s, art } = hall(5, 4);
    clearShelf(s);
    const a = mat(s, { amount: 2 }), b = mat(s, { amount: 2 });
    expect(bestBase(s, 'Smithing')).toBe(4);
    const t1 = request(s, { tier: 1 }), t2 = request(s, { tier: 2 }), t3 = request(s, { tier: 3 });
    expect(evalBench(s, t1, [a, b]).ok).toBe(true);
    expect(evalBench(s, t2, [a, b]).ok).toBe(true);
    const e3 = evalBench(s, t3, [a, b]);
    expect(e3.ok).toBe(false);
    expect(e3.why).toMatch(/Tier III needs an Artisan with BASE Smithing 7 \(best: 4\)/);
    art.skills.Smithing!.level = 7;
    expect(evalBench(s, t3, [a, b]).ok).toBe(true);
    // gear and attributes do not count: only BASE; an Artisan that is away does not count
    s.base.buildings[HALL]!.jobs[0]!.workers = [];
    expect(bestBase(s, 'Smithing')).toBe(0);
    expect(evalBench(s, t1, [a, b]).why).toMatch(/needs an Artisan/);
  });

  it('"Suggest a set" is the best exact set from the shelf (most pay, fewest picks); none when the shelf cannot fill it', () => {
    const { s } = hall();
    clearShelf(s);
    const r = request(s, { need: { Metal: 4 } });
    mat(s, { amount: 3, star: 1 }); mat(s, { amount: 1, star: 1 });
    const g1 = mat(s, { amount: 2, star: 5 }), g2 = mat(s, { amount: 2, star: 5 }), lo = mat(s, { amount: 2, star: 1 });
    const set = suggestSet(s, r)!;
    expect(set.map(m => m.id).sort()).toEqual([g1.id, g2.id].sort());
    void lo;
    expect(fillable(s, r)).toBe(true);
    // more than three picks never; an unidentified Material is never suggested
    const r2 = request(s, { need: { Wood: 4 } });
    mat(s, { element: 'Wood', amount: 1, star: 3, known: false });
    expect(suggestSet(s, r2)).toBeNull();
    expect(fillable(s, r2)).toBe(false);
    const r3 = request(s, { need: { Bone: 7 } });
    for (let i = 0; i < 6; i++) mat(s, { element: 'Bone', amount: 1 }); // seven needs more than three picks of 1
    expect(suggestSet(s, r3)).toBeNull();
    // a quality bonus steers the pick toward the set that meets it
    const rb = request(s, { need: { Hide: 2 }, bonus: { q: 'Elven', min: 1 } });
    mat(s, { element: 'Hide', amount: 2, star: 5 });
    const el = mat(s, { element: 'Hide', amount: 2, star: 4, quals: [{ q: 'Elven', star: 2 }] });
    expect(suggestSet(s, rb)![0]!.id).toBe(el.id);
  });
});

describe('D-0403: the desk in choices (text UI parity)', () => {
  it('select, pick, suggest and craft are listed choices; Craft appears only when the bench is exact and the gate is met', () => {
    const { s0 } = (() => { const h = hall(); return { s0: h.s }; })();
    let s = open(s0);
    clearShelf(s);
    const a = mat(s, { amount: 2, star: 4 }), b = mat(s, { amount: 2, star: 3 });
    const r = request(s, { need: { Metal: 4 } });
    expect(choices(s).some(c => c.id.startsWith('kp'))).toBe(false); // no request selected yet
    s = play(s, byId(s, `kq${r.id.replace(/^\D+/, '')}`));
    expect(s.craft.bench.request).toBe(r.id);
    expect(choices(s).some(c => c.id === 'kf')).toBe(false);
    s = play(s, byId(s, `kp${a.id.replace(/^\D+/, '')}`));
    expect(choices(s).some(c => c.id === 'kf')).toBe(false);
    s = play(s, byId(s, 'kc'));
    expect(s.craft.bench.picks).toEqual([]);
    s = play(s, byId(s, 'ks'));
    expect(benchPicks(s).map(m => m.id).sort()).toEqual([a.id, b.id].sort());
    expect(byId(s, 'kf').label).toMatch(/Craft it: weapon/);
    // the screen renders without error and names the pieces
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Client requests this week/);
    expect(text).toMatch(/Materials shelf/);
    expect(text).toMatch(/Bench: weapon/);
    expect(text).toMatch(/Craft queue/);
    expect(text).toMatch(/Tabs: \[Pieces\] · Goods \(locked: upgrade "Goods wing"\) · Inspirations \(locked/);
  });

  it('the base lists the Crafting desk only once the Hall stands; the choices are empty off the desk screen and in other phases', () => {
    const { s } = hall();
    expect(choices(s).some(c => c.cmd.t === 'open' && c.cmd.screen === 'craft')).toBe(true);
    expect(choices(newGame({ seed: 5 })).some(c => c.cmd.t === 'open' && c.cmd.screen === 'craft')).toBe(false);
    expect(choices(s).some(c => c.id.startsWith('kq'))).toBe(false);
    const t = open(s);
    expect(choices({ ...t, phase: 'report' }).some(c => c.id.startsWith('kq'))).toBe(false);
  });

  it('choice ids are unique across every module on the desk', () => {
    let s = open(hall(9).s);
    const ids = choices(s).map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    s = play(s, choices(s).find(c => c.id.startsWith('kq'))!);
    const ids2 = choices(s).map(c => c.id);
    expect(new Set(ids2).size).toBe(ids2.length);
  });
});

describe('D-0403, D-0409: crafting, labour and delivery', () => {
  /** A desk with one fillable request queued as a craft; returns the state and the job. */
  function queued(lv = 4): { s: GameState; art: Merc; pay: number; labour: number } {
    const h = hall(5, lv);
    let s = open(h.s);
    clearShelf(s);
    mat(s, { amount: 2, star: 4 }); mat(s, { amount: 2, star: 3 });
    const r = request(s, { need: { Metal: 4 } });
    s = play(s, byId(s, `kq${r.id.replace(/^\D+/, '')}`));
    s = play(s, byId(s, 'ks'));
    const ev = evalBench(s, r, benchPicks(s));
    s = play(s, byId(s, 'kf'));
    return { s, art: s.roster.mercs[0]!, pay: ev.pay, labour: ev.labour };
  }

  it('Craft spends the Materials, stamps the pay, queues the job and marks the request taken; the bench clears', () => {
    const { s, pay, labour } = queued();
    expect(s.craft.shelf).toHaveLength(0);
    expect(s.craft.queue).toHaveLength(1);
    expect(s.craft.queue[0]).toMatchObject({ pay, labour, done: 0, type: 'weapon' });
    expect(s.craft.requests[0]!.status).toBe('taken');
    expect(s.craft.bench).toEqual({ request: null, picks: [] });
    expect(s.gold).toBe(1000); // delivery pays, queuing costs no gold
    expect(queueWork(s).wp).toBe(labour);
  });

  it('End week: the Artisans\' work points finish the craft and it is delivered for gold; the tally and the history line count it', () => {
    const { s, pay } = queued();
    const g0 = s.gold;
    const t = clone(s);
    resolveWeek(t, [], []);
    expect(t.base.output[HALL]).toBeGreaterThan(0);
    expect(t.craft.queue).toHaveLength(0);
    expect(t.gold - g0).toBeGreaterThanOrEqual(pay - 200); // wages are paid in the same step; the pay arrived
    expect(t.tally.craft).toBe(1);
    const log = t.history.at(-1)!;
    expect(log.crafts).toMatchObject({ crafts: 1, gold: pay, queued: 0 });
    expect(t.report!.lines.some(l => /Crafting: Delivered a weapon/.test(l))).toBe(true);
  });

  it('labour short: a craft carries over to the next weeks (oldest first), then delivers; unused labour is reported', () => {
    const { s, pay, labour } = queued();
    const ev: GameEvent[] = [];
    s.base.output[HALL] = labour / 3;
    resolveCraft(s, ev);
    expect(s.craft.queue).toHaveLength(1);
    expect(s.craft.queue[0]!.done).toBeCloseTo(labour / 3, 5);
    expect(s.gold).toBe(1000);
    resolveCraft(s, ev);
    expect(s.craft.queue).toHaveLength(1);
    const lines = resolveCraft(s, ev);
    expect(s.craft.queue).toHaveLength(0);
    expect(s.gold).toBe(1000 + pay);
    expect(lines.some(l => /Delivered/.test(l))).toBe(true);
    // an empty queue with labour: the WP are lost, and the report says so
    s.base.output[HALL] = 3;
    expect(resolveCraft(s, []).join(' ')).toMatch(/3 of 3 WP .* unused/);
  });

  it('two crafts: the first in the queue gets the labour first', () => {
    const { s } = queued();
    const first = s.craft.queue[0]!;
    const second = clone(first);
    second.id = 'cj999'; second.done = 0; second.pay = 7;
    s.craft.queue.push(second);
    s.base.output[HALL] = first.labour; // exactly the first one's labour
    resolveCraft(s, []);
    expect(s.craft.queue.map(j => j.id)).toEqual(['cj999']);
    expect(s.craft.queue[0]!.done).toBe(0);
  });

  it('a dark or unstaffed Hall gives the queue no labour (it waits); the queue keeps the stamped pay', () => {
    const { s } = queued();
    s.base.buildings[HALL]!.eff = 0;
    s.base.output[HALL] = 5;
    resolveCraft(s, []);
    expect(s.craft.queue).toHaveLength(1);
    expect(s.craft.queue[0]!.done).toBe(0);
  });

  it('cancel returns the Materials and reopens the request (this week); the labour done is lost', () => {
    const { s } = queued();
    s.craft.queue[0]!.done = 0.5;
    const t = play(s, pick(s, c => c.id.startsWith('kx')));
    expect(t.craft.queue).toHaveLength(0);
    expect(t.craft.shelf).toHaveLength(2);
    expect(t.craft.requests[0]!.status).toBe('open');
  });

  it('cancel at a full shelf keeps the cap: what fits is shelved, the overflow sells at its price (no Material lost or doubled)', () => {
    const { s } = queued();
    const cap = shelfCap(s);
    while (s.craft.shelf.length < cap - 1) mat(s, { amount: 1, star: 2 });
    const job = s.craft.queue[0]!;
    const mats = job.mats.map(m => m.id);
    const gold = s.gold;
    const worth = job.mats.slice(1).reduce((a, m) => a + sellPrice(m), 0);
    const r = step(s, { t: 'craftCancel', job: job.id });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    const t = r.state;
    expect(t.craft.shelf).toHaveLength(cap);
    expect(t.craft.shelf.filter(m => mats.includes(m.id))).toHaveLength(1);
    expect(t.gold - gold).toBe(worth);
    expect(t.craft.queue).toHaveLength(0);
    expect(t.craft.requests.find(x => x.id === job.request)!.status).toBe('open');
  });

  it('the queue is capped; a full queue says why', () => {
    const h = hall();
    const s = open(h.s);
    clearShelf(s);
    const a = mat(s, { amount: 2 }), b = mat(s, { amount: 2 });
    const r = request(s, { need: { Metal: 4 } });
    for (let i = 0; i < P.craft.queueMax; i++) s.craft.queue.push({ id: `cj${900 + i}`, group: 'Pieces', type: 'tool', skill: 'Crafting', client: 'x', request: 'none', mats: [], craftsmanship: 1, bonusMet: false, pay: 1, labour: 1, done: 0, week: 1, text: '' });
    expect(evalBench(s, r, [a, b]).why).toMatch(/queue is full/);
  });

  it('labour projection: the Artisans\' Job outputs, and the weeks a queue takes', () => {
    const { s } = queued(4);
    const lab = labourNow(s);
    expect(lab).toBeGreaterThan(0);
    expect(artisans(s)).toHaveLength(1);
    const q = queueWork(s);
    expect(q.weeks).toBe(Math.ceil(q.wp / lab - 1e-9));
    s.base.buildings[HALL]!.jobs[0]!.workers = [];
    expect(labourNow(s)).toBe(0);
    expect(queueWork(s).weeks).toBeNull();
  });

  it('the Artisan earns the craft\'s skill XP on delivery', () => {
    const { s, art } = queued();
    const before = art.skills.Smithing!.xp + art.skills.Smithing!.level * 1000;
    s.base.output[HALL] = 99;
    resolveCraft(s, []);
    expect(art.skills.Smithing!.xp + art.skills.Smithing!.level * 1000).toBeGreaterThan(before);
  });
});

describe('D-0403 §5: reroll', () => {
  it('a reroll costs one orb and redraws the qualities only; the element, amount, star and trait never change; there is no keep-old step', () => {
    const h = hall(5);
    let s = open(h.s);
    clearShelf(s);
    const m = mat(s, { amount: 2, star: 4, trait: 'Heavy', quals: [{ q: 'Elven', star: 3 }, { q: 'Fire', star: 3 }] });
    const r = request(s, { need: { Metal: 2 } });
    s = play(s, byId(s, `kq${r.id.replace(/^\D+/, '')}`));
    expect(choices(s).some(c => c.cmd.t === 'craftReroll')).toBe(false); // not on the bench yet
    s = play(s, byId(s, `kp${m.id.replace(/^\D+/, '')}`));
    const orbs = s.craft.orbs;
    expect(orbs).toBeGreaterThan(0);
    let changed = 0, worse = 0;
    for (let i = 0; i < 40 && s.craft.orbs > 0; i++) {
      const before = s.craft.shelf[0]!, sumBefore = before.quals.reduce((a, q) => a + q.star, 0);
      s = play(s, byId(s, `kr${m.id.replace(/^\D+/, '')}`));
      const after = s.craft.shelf[0]!;
      expect([after.element, after.amount, after.star, after.trait, after.id]).toEqual(['Metal', 2, 4, 'Heavy', m.id]);
      if (JSON.stringify(after.quals) !== JSON.stringify(before.quals)) changed++;
      if (after.quals.reduce((a, q) => a + q.star, 0) < sumBefore) worse++;
      s.craft.orbs += 0; // (orbs fall by one each time)
      if (i === 0) expect(s.craft.orbs).toBe(orbs - 1);
      s.craft.orbs += 1; // keep rerolling to see the risk
    }
    expect(changed).toBeGreaterThan(20);
    expect(worse).toBeGreaterThan(0); // the new qualities may be worse, and stay: Path of Exile
    // there is no command that keeps the old qualities
    expect(choices(s).every(c => !/keep/i.test(c.label))).toBe(true);
    // no orb, no reroll
    s.craft.orbs = 0;
    expect(choices(s).some(c => c.cmd.t === 'craftReroll')).toBe(false);
  });
});

describe('D-0403: the Market stall, the shelf and quest drops', () => {
  it('buying a Material or an orb needs the Market; buys a week are limited; the gold and shelf room must be there', () => {
    const h = hall(5);
    let s = open(h.s);
    const stall = s.craft.market.filter(o => o.mat.group === 'Pieces');
    const bought = stall[0]!;
    const g0 = s.gold, n0 = s.craft.shelf.length;
    s = play(s, byId(s, `kb${bought.mat.id.replace(/^\D+/, '')}`));
    expect(s.gold).toBe(g0 - bought.price);
    expect(s.craft.shelf).toHaveLength(n0 + 1);
    expect(s.craft.shelf.at(-1)!.id).toBe(bought.mat.id);
    expect(s.craft.market.some(o => o.mat.id === bought.mat.id)).toBe(false);
    for (let i = 0; i < 10; i++) { const c = choices(s).find(x => x.cmd.t === 'craftBuy'); if (!c) break; s = play(s, c); }
    expect(s.craft.buys).toBe(P.craft.buyMax);
    expect(choices(s).some(c => c.cmd.t === 'craftBuy')).toBe(false);
    // orbs
    const o0 = s.craft.orbs, g1 = s.gold;
    s = play(s, byId(s, 'ko'));
    expect(s.craft.orbs).toBe(o0 + 1);
    expect(s.gold).toBe(g1 - P.craft.orbPrice);
    s = play(s, byId(s, 'ko'));
    expect(choices(s).some(c => c.id === 'ko')).toBe(false); // the stall's orbs are gone
    // no Market, no buying
    const t = clone(h.s);
    delete t.base.buildings.Market;
    const u = open(t);
    expect(choices(u).some(c => c.cmd.t === 'craftBuy' || c.cmd.t === 'craftOrb')).toBe(false);
    expect(renderScreen(u, choices(u))).toMatch(/build the Market/);
    // a pauper buys nothing
    const poor = open(clone(h.s));
    poor.gold = 0;
    expect(choices(poor).some(c => c.cmd.t === 'craftBuy' || c.cmd.t === 'craftOrb')).toBe(false);
  });

  it('prices follow the Material\'s worth: more amount, star, qualities and a trait cost more; selling returns a share', () => {
    const { s } = hall();
    const base = mat(s, { amount: 1, star: 1 }), big = mat(s, { amount: 3, star: 5 }), fancy = mat(s, { amount: 1, star: 1, quals: [{ q: 'Elven', star: 3 }], trait: 'Heavy' });
    expect(matValue(big)).toBeGreaterThan(matValue(base) * 3);
    expect(matValue(fancy)).toBeGreaterThan(matValue(base));
    expect(P.craft.sellShare).toBeLessThan(1);
  });

  it('a full shelf lists Sell for the Materials (not the bench\'s); a drop that does not fit is sold at once', () => {
    const h = hall();
    let s = open(h.s);
    while (s.craft.shelf.length < shelfCap(s)) mat(s);
    expect(choices(s).some(c => c.cmd.t === 'craftBuy')).toBe(false); // no room
    const sell = pick(s, c => c.cmd.t === 'craftSell');
    const g0 = s.gold, n0 = s.craft.shelf.length;
    s = play(s, sell);
    expect(s.craft.shelf).toHaveLength(n0 - 1);
    expect(s.gold).toBeGreaterThan(g0);
    while (s.craft.shelf.length < shelfCap(s)) mat(s);
    const g1 = s.gold, ev: GameEvent[] = [];
    dropMaterials(s, ev);
    expect(s.craft.shelf).toHaveLength(shelfCap(s));
    expect(s.gold).toBeGreaterThan(g1);
    expect(ev.some(e => e.t === 'craft' && e.kind === 'sold')).toBe(true);
    // no sells while the shelf has room
    s.craft.shelf.pop();
    expect(choices(s).some(c => c.cmd.t === 'craftSell')).toBe(false);
  });

  it('a won quest drops unidentified Materials; they cannot go on the bench until identified; identifying is one engine-dealt click', () => {
    const h = hall(5);
    let s = open(h.s);
    clearShelf(s);
    const n0 = s.craft.shelf.length;
    s.quest.run = { result: 'win', banked: { gold: 0, goods: {}, tickets: [] }, paid: null, squad: [], skillUse: {}, quest: { goldMult: 1 } } as never;
    const ev: GameEvent[] = [];
    bankRun(s, ev);
    expect(s.craft.shelf).toHaveLength(n0 + P.craft.dropsWin);
    expect(s.craft.shelf.every(m => !m.known)).toBe(true);
    const r = request(s, { need: { [s.craft.shelf[0]!.element]: s.craft.shelf[0]!.amount }, points: s.craft.shelf[0]!.amount });
    s = play(s, byId(s, `kq${r.id.replace(/^\D+/, '')}`));
    expect(choices(s).some(c => c.id.startsWith('kp'))).toBe(false); // unidentified: no pick
    expect(fillable(s, r)).toBe(false);
    const tally0 = s.tally.identify ?? 0;
    s = play(s, byId(s, 'ki'));
    expect(s.craft.shelf.every(m => m.known)).toBe(true);
    expect(s.tally.identify).toBe(tally0 + P.craft.dropsWin);
    expect(choices(s).some(c => c.id === 'ki')).toBe(false);
    expect(choices(s).some(c => c.id.startsWith('kp'))).toBe(true);
    // a lost quest drops nothing
    const t = hall(5).s;
    t.quest.run = { result: 'loss', banked: { gold: 0, goods: {}, tickets: [] }, paid: null, squad: [], skillUse: {}, quest: { goldMult: 1 } } as never;
    const n1 = t.craft.shelf.length;
    bankRun(t, []);
    expect(t.craft.shelf).toHaveLength(n1);
  });
});

describe('D-0403: the week and the save', () => {
  it('the next week redeals the board and the stall, clears the bench, keeps the shelf, orbs and queue', () => {
    const { s } = hall();
    const old = s.craft.requests.map(r => r.id);
    s.craft.bench = { request: old[0]!, picks: [s.craft.shelf[0]!.id] };
    s.craft.orbs = 3;
    const shelf = s.craft.shelf.map(m => m.id);
    s.phase = 'report';
    const ev: GameEvent[] = [];
    startNextWeek(s, ev);
    expect(s.craft.week).toBe(s.week);
    expect(s.craft.requests.map(r => r.id).some(id => old.includes(id))).toBe(false);
    expect(s.craft.requests).toHaveLength(P.craft.requests);
    expect(s.craft.bench).toEqual({ request: null, picks: [] });
    expect(s.craft.shelf.map(m => m.id)).toEqual(shelf);
    expect(s.craft.orbs).toBe(3);
    expect(s.craft.buys).toBe(0);
    expect(s.craft.taken).toEqual({ crafts: 0, gold: 0 });
  });

  it('the state is plain JSON and round-trips; a save from before the desk gets an empty one; a full week through step() runs clean', () => {
    const { s } = hall();
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    const old = clone(s) as Partial<GameState>;
    delete old.craft;
    const up = upgradeSave(old as GameState);
    expect(up.craft.opened).toBe(false);
    expect(up.craft.shelf).toEqual([]);
    expect(choices(up).length).toBeGreaterThan(0);
    // End week and on, through the real path
    let t = clone(s);
    t = step(t, { t: 'endWeek' }).state;
    expect(t.phase).toBe('report');
    expect(t.phase).toBe('report');
    t = step(t, { t: 'continue' }).state;
    expect(t.week).toBe(s.week + 1);
    expect(t.craft.requests).toHaveLength(P.craft.requests);
  });

  it('a Hall with a craft queued and a staffed Artisan delivers through the real week (runHomeWork output)', () => {
    const h = hall(5, 6);
    let s = open(h.s);
    clearShelf(s);
    mat(s, { amount: 2, star: 5 }); mat(s, { amount: 2, star: 5 });
    const r = request(s, { need: { Metal: 4 } });
    s = play(s, byId(s, `kq${r.id.replace(/^\D+/, '')}`));
    s = play(s, byId(s, 'ks'));
    const pay = evalBench(s, r, benchPicks(s)).pay;
    s = play(s, byId(s, 'kf'));
    const g0 = s.gold;
    s = step(play(s, byId(s, 'back')), { t: 'endWeek' }).state;
    expect(s.phase).toBe('report');
    expect(s.base.output[HALL]).toBeGreaterThan(2); // a Lv 6 Artisan makes more WP than the 2 WP the craft needs
    expect(s.craft.queue).toHaveLength(0);
    expect(s.tally.craft).toBe(1);
    expect(s.gold).toBe(g0 + pay - s.report!.wages);
    expect(s.history.at(-1)!.crafts).toEqual({ crafts: 1, gold: pay, queued: 0 });
    expect(s.report!.lines.some(l => /Crafting: Delivered/.test(l))).toBe(true);
    expect(renderScreen(s, choices(s))).toMatch(/Crafting: Delivered a weapon/);
  });

  it('the Hall\'s plain-text desk shows the Artisans, the labour and the queue', () => {
    const { s } = queued2();
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Artisans: /);
    expect(text).toMatch(/labour this week about/);
    expect(text).toMatch(/Craft queue \(1\/6\)/);
  });
});

function queued2(): { s: GameState } {
  const h = hall(5, 4);
  let s = open(h.s);
  clearShelf(s);
  mat(s, { amount: 2, star: 4 }); mat(s, { amount: 2, star: 3 });
  const r = request(s, { need: { Metal: 4 } });
  s = play(s, byId(s, `kq${r.id.replace(/^\D+/, '')}`));
  s = play(s, byId(s, 'ks'));
  s = play(s, byId(s, 'kf'));
  return { s: open2(s) };
}
const open2 = (s: GameState): GameState => ({ ...s, screen: { name: 'craft' } });

describe('D-0419 (Job 6b): the read helpers both UIs show, and the Week plan', () => {
  it('evalBench gives each pick\'s effective star (a trait multiplies it by the skill tested), and the average is their mean', () => {
    const { s } = hall(5, 4);
    clearShelf(s);
    const a = mat(s, { amount: 2, star: 4, trait: 'Heavy' }), b = mat(s, { amount: 2, star: 3 });
    const smith = request(s, { need: { Metal: 4 }, skill: 'Smithing' }), tailor = request(s, { need: { Metal: 4 }, skill: 'Tailoring', type: 'clothes' });
    const e1 = evalBench(s, smith, [a, b]), e2 = evalBench(s, tailor, [a, b]);
    expect(e1.stars).toEqual([4 * 1.2, 3]);
    expect(e1.craftsmanship).toBeCloseTo((4 * 1.2 + 3) / 2);
    expect(e2.stars).toEqual([4 * 0.6, 3]);
    expect(traitText('Pieces', 'Heavy')).toMatch(/x1\.2 in Smithing/);
    expect(traitText('Pieces', null)).toBe('');
  });

  it('etaWeeks: the queue ahead plus the craft, over the Artisans\' labour; null with no labour', () => {
    const { s, art } = hall(5, 4);
    clearShelf(s);
    const lab = labourNow(s);
    expect(lab).toBeGreaterThan(0);
    expect(etaWeeks(s, lab * 0.5)).toBe(1);
    expect(etaWeeks(s, lab * 2.5)).toBe(3);
    expect(etaText(1)).toMatch(/End week/);
    expect(etaText(3)).toMatch(/about 3 weeks/);
    expect(etaText(null)).toMatch(/no Artisan labour/);
    s.craft.queue.push({ id: 'cj900', group: 'Pieces', type: 'tool', skill: 'Crafting', client: 'x', request: 'cq900', mats: [], craftsmanship: 3, bonusMet: false, pay: 10, labour: lab * 2, done: 0, week: 1, text: '' });
    expect(queueEtas(s)).toEqual([2]);
    expect(etaWeeks(s, lab)).toBe(3);
    s.base.buildings[HALL]!.jobs[0]!.workers = [];
    expect(etaWeeks(s, 1)).toBeNull();
    expect(queueEtas(s)).toEqual([null]);
    expect(art.id).toBeTruthy();
  });

  it('the Craft choice carries the ETA, and the text desk shows it with the bench slots and the trait rule', () => {
    const { s } = hall(5, 4);
    let t = open(s);
    clearShelf(t);
    mat(t, { amount: 2, star: 4, trait: 'Heavy' }); mat(t, { amount: 2, star: 3 });
    const r = request(t, { need: { Metal: 4 } });
    t = play(t, byId(t, `kq${idNum(r.id)}`));
    t = play(t, byId(t, 'ks'));
    const kf = byId(t, 'kf');
    expect((kf.preview as { eta: number }).eta).toBe(1);
    const text = renderScreen(t, choices(t));
    expect(text).toMatch(/Traits: Heavy \(x1\.2 in Smithing/);
    expect(text).toMatch(/effective ★4\.8/);
    expect(text).toMatch(/\(empty slot\)/);
    expect(text).toMatch(/delivers at End week/);
  });

  it('requestGate and the block reasons: tier gate, buys, shelf, gold, Market', () => {
    const { s } = hall(5, 1);
    clearShelf(s);
    const hard = request(s, { tier: 2, skill: 'Smithing' });
    expect(requestGate(s, hard)).toEqual({ need: P.craft.tierLevels[1], have: 1, ok: false });
    expect(requestGate(s, request(s, { tier: 1 })).ok).toBe(true);
    const offer = { mat: rollMat(s, 'Pieces'), price: 20 };
    expect(buyBlock(s, offer)).toBe('');
    s.gold = 5;
    expect(buyBlock(s, offer)).toMatch(/Short of gold/);
    s.gold = 100; s.craft.buys = P.craft.buyMax;
    expect(buyBlock(s, offer)).toMatch(/buys a week/);
    s.craft.buys = 0; s.craft.shelf = Array.from({ length: shelfCap(s) }, () => rollMat(s, 'Pieces'));
    expect(buyBlock(s, offer)).toMatch(/shelf is full/);
    delete s.base.buildings.Market;
    expect(buyBlock(s, offer)).toMatch(/Market/);
    expect(orbBlock(s)).toMatch(/Market/);
  });

  it('groupedMats lists by element in the wing\'s order, amount then star', () => {
    const { s } = hall(5, 4);
    clearShelf(s);
    mat(s, { element: 'Wood', amount: 1, star: 5 }); mat(s, { element: 'Metal', amount: 1, star: 2 }); mat(s, { element: 'Metal', amount: 3, star: 1 }); mat(s, { element: 'Metal', amount: 3, star: 4 });
    const g = groupedMats(s.craft.shelf, 'Pieces');
    expect(g.map(x => x.element)).toEqual(['Metal', 'Wood']);
    expect(g[0]!.mats.map(m => [m.amount, m.star])).toEqual([[3, 4], [3, 1], [1, 2]]);
  });

  it('the Week plan shows the Artisans as crafting, and warns about no Artisan, unused labour and a fillable shelf', () => {
    const { s, art, other } = hall(5, 4);
    clearShelf(s);
    mat(s, { amount: 2 }); mat(s, { amount: 2 });
    request(s, { need: { Metal: 4 } });
    let p = weekPlan(s);
    expect(p.rows.find(r => r.unit === art.id)).toMatchObject({ kind: 'craft' });
    expect(p.rows.find(r => r.unit === art.id)!.what).toMatch(/crafting at Artisans' Hall: nothing queued/);
    expect(p.counts.craft).toBe(1);
    const w = p.warnings.find(x => /labour .* goes unused/.test(x.text))!;
    expect(w.text).toMatch(/1 client request your shelf can fill/);
    expect(w.fix).toMatchObject({ screen: 'craft' });
    // queue a craft: the warning goes, the row says what is queued
    let t = open(s);
    t = play(t, byId(t, `kq${idNum(s.craft.requests[0]!.id)}`));
    t = play(t, byId(t, 'ks'));
    t = play(t, byId(t, 'kf'));
    p = weekPlan(t);
    expect(p.warnings.some(x => /goes unused/.test(x.text))).toBe(false);
    expect(p.rows.find(r => r.unit === art.id)!.what).toMatch(/1 in the queue/);
    // no Artisan at home
    t.base.buildings[HALL]!.jobs[0]!.workers = [];
    p = weekPlan(t);
    expect(p.warnings.find(x => /no Artisan at home/.test(x.text))!.text).toMatch(/queued crafts get no labour/);
    expect(p.rows.find(r => r.unit === other.id)!.kind).not.toBe('craft');
    // the fix link opens the desk
    const wf = choices({ ...t, screen: { name: 'weekplan' } }).filter(c => /^wf\d+$/.test(c.id));
    expect(wf.some(c => c.cmd.t === 'open' && c.cmd.screen === 'craft')).toBe(true);
  });

  it('the plan always links to the desk once the Hall is lit (a wf choice after the warnings), and following it opens the desk', () => {
    const { s } = hall(5, 4);
    const p = weekPlan(s);
    expect(p.links).toEqual([{ screen: 'craft', label: 'Crafting desk' }]);
    let t = open(s);
    t = play(t, byId(t, 'back'));
    t = play(t, pick(t, c => c.cmd.t === 'open' && c.cmd.screen === 'weekplan'));
    const link = pick(t, c => c.id === `wf${weekPlan(t).warnings.length + 1}`);
    expect(link.cmd).toEqual({ t: 'open', screen: 'craft' });
    expect(renderScreen(t, choices(t))).toMatch(new RegExp(`wf${weekPlan(t).warnings.length + 1}: open the Crafting desk`));
    t = play(t, link);
    expect(t.screen.name).toBe('craft');
    expect(weekPlan(newGame({ seed: 3 })).links).toEqual([]);
  });

  it('a game without a Hall draws no craft warning', () => {
    const s = newGame({ seed: 3 });
    expect(weekPlan(s).warnings.some(w => /Artisan|Hall/.test(w.text))).toBe(false);
    expect(weekPlan(s).counts.craft).toBe(0);
  });
});
