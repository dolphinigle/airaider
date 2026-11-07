// E-0068, D-0403, D-0409: the auto-player values the Artisans' Hall (Job 6c): researches and builds it, staffs the Artisan Job with the
// best Pieces skill, buys Materials toward a request, fills requests with Suggest a set at a sensible margin, rerolls rarely, opens
// wings only when the desk is proven; and the gold-avenue profiles (BT-009) the bench switches with --profile.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { HALL, evalBench, labourNow, requestOf } from '../src/engine/craft';
import { openHall } from '../src/engine/craft';
import { makeBuilding } from '../src/engine/base';
import { PROFILES, HABITS, autoPick, candidates, craftAct, deskPlan, desiredJobs, setProfile } from '../src/cli/policy';
import { bench, playSeed } from '../src/cli/bench';
import type { CraftJob, CraftMat, CraftRequest, GameState, Merc, WeekLog } from '../src/engine/types';

type Skill = keyof Merc['skills'];

const OFFICE = 'Contracts Office';
const saved = { ...HABITS, avenue: { ...HABITS.avenue } };
afterEach(() => { Object.assign(HABITS, saved, { avenue: { ...saved.avenue } }); setProfile('spread'); });

/** A game with a lit Hall (Pieces open), the Market built, mercs[0] an Artisan with Smithing/Tailoring/Crafting at `lv` (BASE), the desk screen open and an empty desk. */
function desk(seed = 5, lv = 4): { s: GameState; art: Merc; other: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'craft', from: 'base' };
  s.base.buildings[HALL] = makeBuilding(HALL, 9);
  s.base.buildings.Market = makeBuilding('Market', 8);
  const [art, other] = s.roster.mercs as [Merc, Merc];
  for (const m of s.roster.mercs) { m.level = 12; m.morale = 1e9; m.moraleLevel = 12; m.xp = 0; }
  for (const k of ['Smithing', 'Tailoring', 'Crafting'] as Skill[]) art.skills[k] = { star: 3, level: lv, xp: 0 };
  s.base.buildings[HALL]!.jobs[0]!.workers = [art.id];
  s.gold = 1000;
  openHall(s, []);
  s.craft.shelf = []; s.craft.requests = []; s.craft.market = []; s.craft.queue = [];
  return { s, art, other };
}
const mat = (s: GameState, o: Partial<CraftMat> = {}, onShelf = true): CraftMat => {
  const m: CraftMat = { id: `mt${s.nextId++}`, group: 'Pieces', element: 'Metal', amount: 2, star: 3, quals: [], trait: null, known: true, ...o };
  if (onShelf) s.craft.shelf.push(m);
  return m;
};
const request = (s: GameState, o: Partial<CraftRequest> = {}): CraftRequest => {
  const r: CraftRequest = { id: `cq${s.nextId++}`, group: 'Pieces', type: 'weapon', skill: 'Smithing', tier: 1, need: { Metal: 4 }, points: 4, bonus: null, trait: null, client: 'a caravan master', text: 'a caravan master wants a weapon (Metal 4)', status: 'open', ...o };
  s.craft.requests.push(r);
  return r;
};
/** Let the auto-player's desk act until it has nothing to do; the command tags it used. */
function run(s0: GameState, max = 14): { s: GameState; cmds: string[] } {
  let s = s0;
  const cmds: string[] = [];
  for (let i = 0; i < max; i++) {
    const a = craftAct(s);
    if (!a) break;
    const r = step({ ...s, screen: { name: 'craft', from: 'base' } }, a.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    cmds.push(a.cmd.t);
    s = r.state;
  }
  return { s, cmds };
}
const logLine = (week: number, crafts: { crafts: number; gold: number; queued: number }): WeekLog =>
  ({ week, gold: 0, prestigeHeld: 0, prestigeInUse: 0, wages: 0, tally: {}, crafts }) as unknown as WeekLog;

describe('E-0068: the desk (identify, Suggest a set, craft)', () => {
  it('identifies unknown Materials first (a free click)', () => {
    const { s } = desk();
    mat(s, { known: false });
    expect(craftAct(s)?.cmd.t).toBe('craftIdentify');
  });

  it('selects the request, clicks Suggest a set and crafts: the Materials are spent, the request taken', () => {
    const { s } = desk();
    mat(s, { star: 4 }); mat(s, { star: 2 });
    const r = request(s);
    const out = run(s);
    expect(out.cmds).toEqual(['craftSelect', 'craftSuggest', 'craftMake']);
    expect(out.s.craft.queue).toHaveLength(1);
    expect(out.s.craft.queue[0]!.request).toBe(r.id);
    expect(requestOf(out.s, r.id)!.status).toBe('taken');
    expect(out.s.craft.shelf).toHaveLength(0);
  });

  it('crafts the request that pays most net gold per WP of labour first', () => {
    const { s } = desk();
    mat(s, { element: 'Metal', amount: 2, star: 5 }); mat(s, { element: 'Metal', amount: 2, star: 5 });
    mat(s, { element: 'Wood', amount: 1, star: 1 });
    const big = request(s, { need: { Metal: 4 }, points: 4 });
    request(s, { need: { Wood: 1 }, points: 1, type: 'furniture', skill: 'Crafting' });
    const f = deskPlan(s).fill!;
    expect(f.req.id).toBe(big.id);
    // and it is the larger v of the two
    const wood = evalBench(s, s.craft.requests[1]!, s.craft.shelf.filter(m => m.element === 'Wood'));
    expect(f.v).toBeGreaterThan((wood.pay - 5) / wood.labour);
  });

  it('makes no craft that does not clear the margin (pay against what its Materials would sell for)', () => {
    const { s } = desk();
    mat(s, { star: 4 }); mat(s, { star: 2 });
    request(s);
    expect(deskPlan(s).fill).not.toBeNull();
    HABITS.craftMargin = 100;
    expect(deskPlan(s).fill).toBeNull();
    expect(craftAct(s)).toBeNull();
    HABITS.craftMargin = saved.craftMargin;
    HABITS.craftMinNet = 10_000;
    expect(deskPlan(s).fill).toBeNull();
  });

  it('respects the tier gate: a Tier II request waits for an Artisan with BASE 4', () => {
    const { s, art } = desk(5, 1);
    mat(s, { star: 4 }); mat(s, { star: 2 });
    request(s, { tier: 2, need: { Metal: 4 } });
    expect(deskPlan(s).fill).toBeNull();
    for (const k of ['Smithing', 'Tailoring', 'Crafting'] as Skill[]) art.skills[k]!.level = 4;
    expect(deskPlan(s).fill).not.toBeNull();
  });

  it('makes no craft that the labour would deliver beyond HABITS.craftEtaWeeks', () => {
    const { s } = desk();
    mat(s, { star: 4 }); mat(s, { star: 2 });
    request(s);
    expect(deskPlan(s).fill).not.toBeNull();
    const lab = labourNow(s);
    const job = { id: 'cj1', group: 'Pieces', type: 'weapon', skill: 'Smithing', client: 'x', request: 'cq0', mats: [], craftsmanship: 3, bonusMet: false, pay: 1, labour: lab * (HABITS.craftEtaWeeks + 2), done: 0, week: 1, text: '' } as CraftJob;
    s.craft.queue.push(job);
    expect(deskPlan(s).fill).toBeNull();
  });
});

describe('E-0068: buying Materials at the Market', () => {
  it('buys the stall Material that lets the shelf fill a request, then crafts', () => {
    const { s } = desk();
    mat(s, { amount: 2, star: 3 });
    const want = mat(s, { amount: 2, star: 4 }, false);
    const junk = mat(s, { element: 'Bone', amount: 3, star: 1 }, false);
    s.craft.market = [{ mat: junk, price: 30 }, { mat: want, price: 30 }];
    request(s);
    const gold0 = s.gold;
    expect(deskPlan(s).buy?.mat.id).toBe(want.id);
    const out = run(s);
    expect(out.cmds[0]).toBe('craftBuy');
    expect(out.cmds.slice(1)).toEqual(['craftSelect', 'craftSuggest', 'craftMake']);
    expect(out.s.gold).toBe(gold0 - 30);
    expect(out.s.craft.queue).toHaveLength(1);
    expect(out.s.craft.market.map(o => o.mat.id)).toEqual([junk.id]);
  });

  it('buys two Materials for one request when neither alone fills it (the first now, the second next)', () => {
    const { s } = desk();
    const a = mat(s, { amount: 2, star: 4 }, false), b = mat(s, { amount: 2, star: 4 }, false);
    s.craft.market = [{ mat: a, price: 20 }, { mat: b, price: 20 }];
    request(s);
    const out = run(s);
    expect(out.cmds.filter(c => c === 'craftBuy')).toHaveLength(2);
    expect(out.s.craft.queue).toHaveLength(1);
    HABITS.craftBuyPairs = false;
    const t = desk().s;
    const a2 = mat(t, { amount: 2, star: 4 }, false), b2 = mat(t, { amount: 2, star: 4 }, false);
    t.craft.market = [{ mat: a2, price: 20 }, { mat: b2, price: 20 }];
    request(t);
    expect(deskPlan(t).buy).toBeNull();
  });

  it('does not buy without the Market, short of gold, or for a request that does not pay', () => {
    const { s } = desk();
    const want = mat(s, { amount: 4, star: 4 }, false);
    s.craft.market = [{ mat: want, price: 30 }];
    request(s, { need: { Metal: 4 } });
    expect(deskPlan(s).buy).not.toBeNull();
    s.gold = 20;
    expect(deskPlan(s).buy).toBeNull();
    s.gold = 1000;
    delete s.base.buildings.Market;
    expect(deskPlan(s).buy).toBeNull();
    s.base.buildings.Market = makeBuilding('Market', 8);
    s.craft.market = [{ mat: want, price: 5000 }];
    s.gold = 9000;
    expect(deskPlan(s).buy).toBeNull(); // pay against price: not worth it
  });

  it('with a full shelf it sells the least valuable Material the plan does not use, then buys', () => {
    const { s } = desk();
    const keep = mat(s, { amount: 2, star: 3 });
    const want = mat(s, { amount: 2, star: 4 }, false);
    for (let i = 0; i < P.craft.shelf - 2; i++) mat(s, { element: 'Bone', amount: 3, star: 1 + (i % 5) });
    const cheap = mat(s, { element: 'Hide', amount: 1, star: 1 });
    s.craft.market = [{ mat: want, price: 30 }];
    request(s);
    expect(s.craft.shelf).toHaveLength(P.craft.shelf);
    const a = craftAct(s)!;
    expect(a.cmd).toEqual({ t: 'craftSell', mat: cheap.id });
    const out = run(s);
    expect(out.cmds.slice(0, 2)).toEqual(['craftSell', 'craftBuy']);
    expect(out.s.craft.shelf.some(m => m.id === keep.id)).toBe(false); // used in the craft
    expect(out.s.craft.queue).toHaveLength(1);
  });
});

describe('E-0068: rerolls are rare', () => {
  const bonus = (s: GameState): { a: CraftMat; b: CraftMat; r: CraftRequest } => {
    const a = mat(s, { amount: 2, star: 3, quals: [{ q: 'Elven', star: 1 }] }), b = mat(s, { amount: 2, star: 3 });
    const r = request(s, { need: { Metal: 4 }, bonus: { q: 'Elven', min: 1.5 } });
    return { a, b, r };
  };
  it('rerolls the pick short of the bonus quality when the bonus is just out of reach and an orb is owned', () => {
    const { s } = desk();
    const { b } = bonus(s);
    s.craft.orbs = 1;
    // select, suggest, then the reroll of the Material that lacks the quality
    const out = run(s, 3);
    expect(out.cmds).toEqual(['craftSelect', 'craftSuggest', 'craftReroll']);
    expect(out.s.craft.orbs).toBe(0);
    expect(out.s.craft.shelf.find(m => m.id === b.id)).toBeDefined();
  });

  it('never rerolls without an orb, never buys one for a small bonus, and crafts as it is', () => {
    const { s } = desk();
    bonus(s);
    s.craft.orbs = 0;
    s.craft.orbsForSale = 2;
    const out = run(s);
    expect(out.cmds).toEqual(['craftSelect', 'craftSuggest', 'craftMake']);
    expect(out.s.craft.queue[0]!.bonusMet).toBe(false);
  });

  it('buys an orb only when the bonus is worth several orbs and gold is plentiful', () => {
    const { s } = desk();
    bonus(s);
    s.craft.orbs = 0;
    s.craft.orbsForSale = 2;
    HABITS.orbBuyWorth = 0.1;
    s.gold = 5000;
    const out = run(s, 4);
    expect(out.cmds.slice(2, 4)).toEqual(['craftOrb', 'craftReroll']);
  });

  it('does not reroll when the bonus is far out of reach', () => {
    const { s } = desk();
    mat(s, { amount: 2, star: 3 }); mat(s, { amount: 2, star: 3 });
    request(s, { need: { Metal: 4 }, bonus: { q: 'Elven', min: 3 } });
    s.craft.orbs = 3;
    expect(run(s).cmds).toEqual(['craftSelect', 'craftSuggest', 'craftMake']);
  });
});

describe('E-0068: staffing the Artisan Job', () => {
  it('places the unit with the best BASE Pieces skill, never a Cook, and nobody when no unit holds a wing skill', () => {
    const { s, art, other } = desk(5, 1);
    s.screen = { name: 'base' };
    s.base.buildings[HALL]!.jobs[0]!.workers = [];
    other.skills.Cooking = { star: 5, level: 9, xp: 0 };       // a strong Cook is no Artisan
    art.skills.Smithing = { star: 3, level: 3, xp: 0 };
    const [x] = s.roster.mercs.filter(m => m.id !== art.id && m.id !== other.id);
    x!.skills.Tailoring = { star: 3, level: 5, xp: 0 };         // the best Pieces hand
    mat(s, { star: 4 }); mat(s, { star: 2 });
    request(s); // craft work waits: the Artisan outranks the Work Yard
    const want = desiredJobs(s).want;
    expect(want.get(x!.id)).toBe(`${HALL}#0`);
    expect(want.get(other.id)).not.toBe(`${HALL}#0`);
    // nobody holds a Pieces skill: the slot stays empty
    for (const m of s.roster.mercs) for (const k of ['Smithing', 'Tailoring', 'Crafting'] as Skill[]) delete m.skills[k];
    const t = JSON.parse(JSON.stringify(s)) as GameState;
    expect([...desiredJobs(t).want.values()].includes(`${HALL}#0`)).toBe(false);
  });

  it('ranks the Artisan higher while craft work waits (a queued craft)', () => {
    const { s, art } = desk(5, 4);
    s.screen = { name: 'base' };
    s.base.buildings[HALL]!.jobs[0]!.workers = [];
    // the Artisan competes with other Jobs for the same hand: with work waiting it holds
    const a = JSON.parse(JSON.stringify(s)) as GameState;
    const quiet = desiredJobs(a).want.get(art.id);
    mat(s, { star: 4 }); mat(s, { star: 2 });
    request(s);
    const b = JSON.parse(JSON.stringify(s)) as GameState;
    expect(desiredJobs(b).want.get(art.id)).toBe(`${HALL}#0`);
    void quiet;
  });
});

describe('BT-009: the avenue profiles and the Hall as a goal', () => {
  /** A game that can afford the three gold avenues' research. */
  function rich(): GameState {
    const s = newGame({ seed: 3 });
    s.base.buildings.Library = makeBuilding('Library', 9);
    s.base.prestige.held = 400;
    s.gold = 3000;
    s.stock = { wood: 200, planks: 60, stone: 60 };
    HABITS.hallMercs = 1;
    for (const m of s.roster.mercs) { m.skills.Smithing = { star: 3, level: 2, xp: 0 }; m.skills.Negotiation = { star: 3, level: 2, xp: 0 }; }
    return s;
  }
  const researches = (s: GameState): string[] => candidates(s).filter(c => c.kind === 'research').map(c => c.building);
  const nodesOf = (s: GameState, b: string): string[] => candidates(s).filter(c => c.kind === 'node' && c.building === b).map(c => c.node!);

  it('has the four profiles; an unknown one throws', () => {
    expect(Object.keys(PROFILES).sort()).toEqual(['craft', 'quest', 'requests', 'spread']);
    expect(PROFILES.quest).toEqual({ warRoom: 1.25, office: 0, hall: 0 });
    expect(PROFILES.requests).toEqual({ warRoom: 0, office: 1.25, hall: 0 });
    expect(PROFILES.craft).toEqual({ warRoom: 0, office: 0, hall: 1.25 });
    expect(() => setProfile('nope')).toThrow(/unknown profile/);
    setProfile('craft');
    expect(HABITS.avenue).toEqual(PROFILES.craft);
    setProfile('spread');
    expect(HABITS.avenue.hall).toBe(PROFILES.spread!.hall);
  });

  it('researches the Hall (spread, craft) and not under quest or requests; an all-in avenue ranks higher', () => {
    const s = rich();
    expect(researches(s)).toContain(HALL);
    expect(researches(s)).toContain(OFFICE);
    const spread = candidates(s).find(c => c.kind === 'research' && c.building === HALL)!.score;
    setProfile('quest');
    expect(researches(rich())).not.toContain(HALL);
    expect(researches(rich())).not.toContain(OFFICE);
    setProfile('requests');
    expect(researches(rich())).not.toContain(HALL);
    expect(researches(rich())).toContain(OFFICE);
    setProfile('craft');
    const t = rich();
    expect(researches(t)).toContain(HALL);
    expect(researches(t)).not.toContain(OFFICE);
    expect(candidates(t).find(c => c.kind === 'research' && c.building === HALL)!.score).toBeGreaterThan(spread);
  });

  it('a building of an off avenue has none of its upgrades wanted; the on avenue does', () => {
    const mk = (): GameState => {
      const s = rich();
      for (const b of [HALL, OFFICE]) s.base.buildings[b] = makeBuilding(b, 9);
      s.craft.opened = true;
      return s;
    };
    setProfile('quest');
    let s = mk();
    expect(nodesOf(s, HALL)).toEqual([]);
    expect(nodesOf(s, OFFICE)).toEqual([]);
    expect(nodesOf(s, 'War Room').length).toBeGreaterThan(0);
    setProfile('requests');
    s = mk();
    expect(nodesOf(s, 'War Room')).toEqual([]);
    expect(nodesOf(s, OFFICE).length).toBeGreaterThan(0);
    setProfile('spread');
    s = mk();
    expect(nodesOf(s, 'War Room').length).toBeGreaterThan(0);
    expect(nodesOf(s, OFFICE).length).toBeGreaterThan(0);
  });

  it('wings and the fourth request are goals only once the desk is proven (crafts delivered, queue dry) and a unit holds the wing\'s skills', () => {
    setProfile('craft');
    const mk = (): GameState => {
      const s = rich();
      s.base.buildings[HALL] = makeBuilding(HALL, 9);
      s.base.buildings[HALL]!.nodes = { t2: 1 };
      s.craft.opened = true;
      for (const m of s.roster.mercs) m.skills.Alchemy = { star: 3, level: 2, xp: 0 };
      return s;
    };
    let s = mk();
    expect(nodesOf(s, HALL)).not.toContain('special:Goods wing');
    s.history = [logLine(1, { crafts: 1, gold: 60, queued: 0 }), logLine(2, { crafts: 1, gold: 60, queued: 0 })];
    s = mk(); s.history = [logLine(1, { crafts: 1, gold: 60, queued: 0 }), logLine(2, { crafts: 1, gold: 60, queued: 0 })];
    expect(nodesOf(s, HALL)).toContain('special:Goods wing');
    expect(nodesOf(s, HALL)).toContain('special:Fourth request');
    // a backlog (queue never dry) is not proof; no unit with the wing's skills is no reason either
    s = mk(); s.history = [logLine(1, { crafts: 1, gold: 60, queued: 2 }), logLine(2, { crafts: 1, gold: 60, queued: 2 })];
    expect(nodesOf(s, HALL)).not.toContain('special:Goods wing');
    s = mk(); s.history = [logLine(1, { crafts: 1, gold: 60, queued: 0 }), logLine(2, { crafts: 1, gold: 60, queued: 0 })];
    for (const m of s.roster.mercs) for (const k of ['Alchemy', 'Doctor', 'Cooking'] as Skill[]) delete m.skills[k];
    expect(nodesOf(s, HALL)).not.toContain('special:Goods wing');
  });

  it('wants another Artisan slot on a backlog (two weeks of crafts still queued) or while a wing skill has no lead Artisan; not otherwise', () => {
    setProfile('craft');
    const mk = (queued: number, split = false): GameState => {
      const s = rich();
      s.base.buildings[HALL] = makeBuilding(HALL, 9);
      s.base.buildings[HALL]!.nodes = { t2: 1 };
      s.base.buildings[HALL]!.jobs[0]!.workers = [s.roster.mercs[0]!.id]; // the one slot is filled
      s.craft.opened = true;
      s.history = [logLine(1, { crafts: 0, gold: 0, queued }), logLine(2, { crafts: 0, gold: 0, queued })];
      if (split) { // the best hand has Tailoring only; the rest hold Smithing: a skill the lead lacks
        const lead = s.roster.mercs[0]!;
        delete lead.skills.Smithing;
        lead.skills.Tailoring = { star: 3, level: 5, xp: 0 };
      }
      return s;
    };
    expect(nodesOf(mk(0), HALL)).not.toContain('slot0');            // dry queue, one skill held: one Artisan is enough
    expect(nodesOf(mk(3), HALL)).toContain('slot0');                 // a backlog
    expect(nodesOf(mk(0, true), HALL)).toContain('slot0');           // a skill the lead Artisan lacks
    const s = mk(3);
    for (const m of s.roster.mercs) for (const k of ['Smithing', 'Tailoring', 'Crafting'] as Skill[]) delete m.skills[k]; // nobody can fill the slot (the wanted staffing, never the Jobs as they stand): no second one yet
    expect(nodesOf(s, HALL)).not.toContain('slot0');
    HABITS.maxArtisans = 1;
    expect(nodesOf(mk(3), HALL)).not.toContain('slot0');
  });
});

describe('E-0068 / BT-009: the auto-player plays the Hall end to end', () => {
  it('researches and builds the Hall, staffs an Artisan and delivers crafts', () => {
    const blanket = P.prestige.perBuilding;
    P.prestige.perBuilding = 12; // D-0363: a standing base holds no Prestige in the game; this fixture is an established base whose held 300 stays backed
    let s = newGame({ seed: 3 });
    s.base.buildings.Library = makeBuilding('Library', 9);
    s.base.prestige.held = 300;
    s.gold = 1500;
    s.stock = { wood: 150, planks: 50, stone: 50 };
    s.base.buildings.Market = makeBuilding('Market', 8);
    HABITS.hallMercs = 1;
    for (const m of s.roster.mercs) for (const k of ['Smithing', 'Tailoring', 'Crafting'] as Skill[]) m.skills[k] = { star: 3, level: 3, xp: 0 };
    let guard = 0, builtAt = 0, staffed = false;
    while (s.week < 22 && guard++ < 15000) {
      const c = autoPick(s, choices(s));
      if (!c) break;
      const r = step(s, c.cmd);
      expect(r.events.filter(e => e.t === 'error')).toEqual([]);
      s = r.state;
      if (s.base.buildings[HALL] && !builtAt) builtAt = s.week;
      if (s.base.buildings[HALL]?.jobs[0]?.workers.length) staffed = true;
    }
    expect(s.week).toBeGreaterThanOrEqual(22);
    expect(s.base.research).toContain(HALL);
    expect(builtAt).toBeGreaterThan(0);
    expect(staffed).toBe(true);
    expect(s.history.reduce((a, h) => a + (h.crafts?.crafts ?? 0), 0)).toBeGreaterThan(0);
    P.prestige.perBuilding = blanket;
  });

  it('the bench profiles: quest never builds the Hall or the Office; craft builds the Hall; gold by avenue adds up', () => {
    setProfile('quest');
    const q = playSeed(2, 14);
    expect(q.final.base.buildings[HALL]).toBeUndefined();
    expect(q.final.base.buildings[OFFICE]).toBeUndefined();
    expect(q.weeks.reduce((a, w) => a + w.gold.quest, 0)).toBeGreaterThan(0);
    expect(q.weeks.reduce((a, w) => a + w.gold.craft + w.gold.requests, 0)).toBe(0);
    setProfile('craft');
    const c = playSeed(2, 24);
    expect(c.final.base.buildings[OFFICE]).toBeUndefined();
    expect(c.final.base.research).toContain(HALL);
    for (const w of c.weeks) {
      expect(w.gold.craft).toBe(w.log.crafts?.gold ?? 0);
      expect(w.gold.requests).toBe(0);
      expect(w.gold.quest).toBeGreaterThanOrEqual(0);
    }
  });

  it('the bench prints the profile and the gold by avenue', () => {
    const lines: string[] = [];
    const spy = vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => { lines.push(a.join(' ')); });
    try { bench(1, 6, undefined, 1, 'craft'); } finally { spy.mockRestore(); }
    const out = lines.join('\n');
    expect(out).toMatch(/profile craft \(warRoom 0, office 0, hall 1\.25\)/);
    expect(out).toMatch(/gold in a week by avenue: quest .* requests .* craft .* other .* home production/);
    expect(out).toMatch(/weeks\s+quest requests\s+craft\s+other\s+total/);
  });
});
