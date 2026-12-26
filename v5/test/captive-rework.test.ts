// The captive rework (D-1094 to D-1096, D-1099 point 5; FT-109's Broker's Hall, design/captives.md "The rework"): the skill XP table, the
// level as the top skill, two Trainers on one trainee, the captive price by star, the Hall's queue and side quests, and the Inn's and the
// Captive Market's tickets by rarity.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { buildingWp, makeBuilding, runHomeWork } from '../src/engine/base';
import { learnable } from '../src/engine/base/training';
import { BROKER, BROKER_SECOND, askCap, brokerBonus, brokerPlaces, dealBroker, dealRequest, hallWeek, notTraining, queueLines, queueThisWeek, queueWeeks, requestPay, trainQueue } from '../src/engine/contracts';
import { PIT, buildingTicketOdds, ticketIr, captivePrice, fullyTrained, gainSkillXp, meanTicketStar, newMerc, sellables, skillXpNeed, skillXpTo, starPrice, trainLeft, trainNeed, unitStar, weeklyXp } from '../src/engine/roster';
import { JOBS, RESEARCH_NODES, type SkillName } from '../src/engine/data';
import { CAPTIVE_MARKET, goodValue } from '../src/engine/base/tree';
import { mendSave } from '../src/engine/text/ai';
import { resolveWeek } from '../src/engine/week';
import { clone, idNum } from '../src/engine/util';
import type { CaptiveRequest, Choice, GameEvent, GameState, Merc } from '../src/engine/types';

const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };

describe('the skill XP table (D-1094 point 30, D-1096 point 43; captives.md section 1)', () => {
  it('XP to reach a level = w(L) x 10 x (WP(L) - WP(1)): Lv 6 57, Lv 11 240, Lv 16 604; from the Lv 20 soft cap each bar 3x (D-1103 point 1319: Lv 21 1,279 + 3 x 205 = 1,894); each bar the step between', () => {
    expect([6, 11, 16, 20, 21].map(skillXpTo)).toEqual([57, 240, 604, 1279, 1894]); // D-1103 points 1348-1355 (the paper re-derived, applied): was 620 / 1288 / 1870
    expect([20, 21, 22].map(skillXpNeed)).toEqual([3, 9, 27].map(k => k * skillXpNeed(19))); // 100, 300, 900, 2700
    expect(skillXpTo(1)).toBe(0);
    for (let L = 2; L <= 20; L++) expect(skillXpNeed(L)).toBeGreaterThanOrEqual(skillXpNeed(L - 1)); // point 2734: no bar is shorter than the one before (Lv 10 -> 11 was 143, 11 -> 12 52)
    for (let L = 1; L < 30; L++) expect(skillXpNeed(L)).toBe(skillXpTo(L + 1) - skillXpTo(L));
    expect(Number.isFinite(skillXpNeed(P.roster.maxLevel))).toBe(true); // point 1319: Lv 21 is no top
    expect(skillXpNeed(P.roster.topLevel)).toBe(Infinity); // only the code's ceiling
    expect(P.training.xpPerWp).toBe(10); // r: 1 skill XP = 1 gold at 10 gold a WP
  });
});

describe('the level is the top skill (D-1094 point 33)', () => {
  it('a skill that passes every other raises the level, with a levelUp event; one below the top changes nothing', () => {
    const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
    m.morale = 1e9; m.moraleLevel = 21;
    m.skills.Mining = { star: 5, level: 1, xp: 0 };
    const ev: GameEvent[] = [];
    gainSkillXp(m, 'Mining', skillXpTo(4), ev);
    expect(m.skills.Mining!.level).toBe(4);
    expect(m.level).toBe(4);
    expect(ev.filter(e => e.t === 'levelUp').map(e => (e as { level: number }).level)).toEqual([4]);
    const ev2: GameEvent[] = [];
    gainSkillXp(m, 'Nature', skillXpTo(3), ev2);
    expect(m.level).toBe(4);
    expect(ev2.some(e => e.t === 'levelUp')).toBe(false);
  });
});

/** A base with the Prison (the pens), the Training Pit (mercs[0] its Trainer, Intimidation 8) and a captive in the pens. */
function pitBase(seed = 5): { s: GameState; t: Merc; c: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' };
  s.base.buildings.Prison = makeBuilding('Prison');
  s.base.buildings[PIT] = makeBuilding(PIT);
  const t = s.roster.mercs[0]!;
  t.skills.Intimidation = { star: 4, level: 8, xp: 0 }; t.morale = 1e9; t.moraleLevel = 21;
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
  const c = newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Cooking', star: 3, strength: 'guaranteed' }] });
  s.roster.pens.push(c);
  return { s, t, c };
}
/** A thrall at the Pit (FT-109: the Pit teaches thralls; a captive learns nothing there). */
function thrallOf(s: GameState, skill: SkillName, star: number): Merc {
  const m = newMerc(s, { leans: [{ group: 'Skill', name: skill, star, strength: 'guaranteed' }] });
  m.thrall = true; m.morale = 1e9; m.moraleLevel = 21;
  s.roster.thralls.push(m);
  return m;
}

describe('one trainee, two Trainers (D-1096 point 40)', () => {
  it('at the Pit a second Trainer (the tier-3 upgrade) teaches the same thrall another skill; both lessons run and their XP adds', () => {
    const { s, t } = pitBase();
    const b = s.base.buildings[PIT]!, th = thrallOf(s, 'Cooking', 3);
    th.skills.Nature = { star: 3, level: 1, xp: 0 };
    b.nodes.t2 = 1; b.nodes.t3 = 1; b.tier = 3; b.nodes.slot0 = 1;
    const u = s.roster.mercs[1]!;
    u.skills.Cooking = { star: 4, level: 6, xp: 0 }; u.morale = 1e9; u.moraleLevel = 21;
    t.skills.Nature = { star: 4, level: 8, xp: 0 };
    for (const x of Object.values(s.base.buildings)) for (const j of x.jobs) j.workers = j.workers.filter(id => id !== u.id);
    b.jobs[0]!.workers = [t.id, u.id];
    s.base.lessons = [{ building: PIT, student: th.id, trainer: t.id, skill: 'Nature', target: 8 }, { building: PIT, student: th.id, trainer: u.id, skill: 'Cooking', target: 6 }];
    const lines = runHomeWork(clone(s), [], []).filter(l => l.note === 'lesson');
    expect(lines.map(l => l.skill).sort()).toEqual(['Cooking', 'Nature']);
    const before = { na: th.skills.Nature!.xp + skillXpTo(th.skills.Nature!.level), ck: th.skills.Cooking!.xp + skillXpTo(th.skills.Cooking!.level) };
    weeklyXp(s, lines, false, []);
    expect(th.skills.Nature!.xp + skillXpTo(th.skills.Nature!.level)).toBeGreaterThan(before.na);
    expect(th.skills.Cooking!.xp + skillXpTo(th.skills.Cooking!.level)).toBeGreaterThan(before.ck);
  });

  it('FT-109 (D-1103 point 1661): a captive learns nothing at the Pit; its conversions are still offered', () => {
    const { s, c } = pitBase();
    expect(learnable(c, PIT)).toEqual([]);
    const x: GameState = { ...s, screen: { name: 'pens', id: c.id, from: 'base' } };
    const cs = choices(x).filter(ch => ch.cmd.t === 'lesson' && ch.cmd.student === c.id);
    expect(cs.length).toBeGreaterThan(0);
    expect(cs.every(ch => !!(ch.cmd as { convert?: string }).convert)).toBe(true);
  });
});

describe('the captive price (FT-109, D-1103 points 1672, 1680; captives.md "The rework" items 1, 2)', () => {
  it('a captive\'s price is its star\'s alone (5 / 10 / 20 / 50 / 100 / 400 / 1,000 / 4,000 / 10,000 gold); its training needs the price / 10 WP', () => {
    const s = newGame({ seed: 9 });
    expect([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map(starPrice)).toEqual([5, 15, 50, 120, 300, 750, 2000, 5000, 15000]); // D-1103 point 1830
    for (const star of [1.5, 2, 3, 4, 5]) {
      const c = newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Cooking', star, strength: 'guaranteed' }] });
      expect(captivePrice(c)).toBe(starPrice(unitStar(c)));
      expect(trainNeed(c)).toBe(captivePrice(c) / 10);
      c.skills.Cooking!.level = 9; // skill levels no longer count
      expect(captivePrice(c)).toBe(starPrice(unitStar(c)));
      expect(c.obedience).toBe(0);
      expect(fullyTrained(c)).toBe(false);
    }
  });
  it('only a fully trained captive sells, at its whole price, once the Captive Market stands', () => {
    const { s, c } = pitBase();
    expect(sellables(s).some(x => x.id === c.id)).toBe(false);
    s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET);
    expect(sellables(s).some(x => x.id === c.id)).toBe(false); // not trained
    c.obedience = trainNeed(c);
    expect(sellables(s).find(x => x.id === c.id)?.price).toBe(captivePrice(c));
  });
});

/** A base with the Broker's Hall, the pens, the Captive Market and two more captives (1.5★ and 2★ beside the 3★). */
function hall(seed = 5): { s: GameState; c3: Merc; c15: Merc; c2: Merc } {
  const { s, c } = pitBase(seed);
  s.base.buildings[BROKER] = makeBuilding(BROKER);
  s.broker = { requests: [], first: [], taken: { captive: 0, gold: 0 } };
  const c15 = newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Nature', star: 1.5, strength: 'guaranteed' }] });
  const c2 = newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Athletics', star: 2, strength: 'guaranteed' }] });
  s.roster.pens.push(c15, c2);
  s.week = 10;
  return { s, c3: c, c15, c2 };
}
const weekOf = (s: GameState, wp: number): string[] => { s.base.output[BROKER] = wp; return hallWeek(s, []); };

describe('the Broker\'s Hall queue (FT-109, D-1103 point 1669; captives.md "The rework" items 3, 4)', () => {
  it('trains one captive at a time, greedily (the least work left first); work left over goes to the next in the same week', () => {
    const { s, c3, c15, c2 } = hall();
    const q = trainQueue(s);
    expect(q.map(c => c.id).sort()).toEqual([c15, c2, c3].map(c => c.id).sort());
    for (let i = 1; i < q.length; i++) expect(trainLeft(q[i]!)).toBeGreaterThanOrEqual(trainLeft(q[i - 1]!));
    const first = trainQueue(s)[0]!, second = trainQueue(s)[1]!;
    weekOf(s, trainNeed(first) + 0.5);
    expect(fullyTrained(first)).toBe(true);
    expect(second.obedience).toBeCloseTo(0.5);
    expect(trainQueue(s).map(c => c.id)).not.toContain(first.id);
  });
  it('a captive nearly done is not overtaken by a cheaper newcomer (D-1103 point 1896)', () => {
    const { s, c3, c15 } = hall();
    c3.obedience = trainNeed(c3) - 0.5; // the 3★ a sliver from done; the fresh 1.5★ needs more
    expect(trainLeft(c3)).toBeLessThan(trainLeft(c15));
    expect(captivePrice(c3)).toBeGreaterThan(captivePrice(c15));
    expect(trainQueue(s)[0]!.id).toBe(c3.id);
  });
  it('"do not train" skips a captive; put first goes ahead of the cheaper ones; the weeks are counted down the queue', () => {
    const { s, c3, c15 } = hall();
    s.screen = { name: 'pens', from: 'base' };
    let x = play(s, choices(s).find(ch => ch.id === `bm${idNum(c15.id)}h`)!);
    expect(x.roster.pens.find(c => c.id === c15.id)!.mark).toBe('hold');
    expect(trainQueue(x).some(c => c.id === c15.id)).toBe(false);
    x = play(x, choices(x).find(ch => ch.id === `bf${idNum(c3.id)}`)!);
    expect(trainQueue(x)[0]!.id).toBe(c3.id);
    const w = queueWeeks(x, 1);
    expect(w.get(c3.id)).toBe(Math.ceil(trainNeed(c3)));
  });
  it('a captive marked "train, then sell" sells at its whole price once trained, at the Captive Market', () => {
    const { s, c15 } = hall();
    c15.mark = 'sell';
    weekOf(s, 100);
    expect(s.roster.pens.some(c => c.id === c15.id)).toBe(true); // no Captive Market: it waits
    s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET);
    const g = s.gold;
    weekOf(s, 0);
    expect(s.roster.pens.some(c => c.id === c15.id)).toBe(false);
    expect(s.gold).toBe(g + captivePrice(c15));
  });
  it('its toggles raise the Handlers\' work, drawing their goods (D-1103 point 1823): Shackles +50% on chains worth 25% of the base work', () => {
    const { s } = hall(), b = s.base.buildings[BROKER]!, m = s.roster.mercs[0]!;
    m.skills.Intimidation = { star: 3, level: 5, xp: 0 }; m.injuries = [];
    for (const x of Object.values(s.base.buildings)) for (const j of x.jobs) j.workers = j.workers.filter(w => w !== m.id);
    b.jobs[0]!.workers = [m.id]; b.tier = 2; b.nodes.t2 = 1; b.nodes['toggle:Shackles'] = 1; b.toggles['toggle:Shackles'] = true;
    s.stock.chains = 0;
    const bare = buildingWp(s, BROKER);
    expect(bare.wp).toBeGreaterThan(0);
    s.stock.chains = 100;
    const on = buildingWp(s, BROKER);
    expect(on.eff - bare.eff).toBeCloseTo(0.5);
    const base = bare.wp / bare.eff;
    runHomeWork(s, [], []);
    expect(s.base.output[BROKER]).toBeCloseTo(on.wp);
    expect(100 - s.stock.chains!).toBeCloseTo((0.25 * base) / goodValue('chains'));
  });
  it('the Hall\'s Job is the Handler, on Intimidation, mercs only, up to three places (the designer, 2026-12-17); its research needs only the Prison (D-1103 point 1682)', () => {
    const j = JOBS[BROKER]![0]!;
    expect([j.name, j.skill, j.who, j.max]).toEqual(['Handler', 'Intimidation', 'merc', 3]);
    expect(RESEARCH_NODES[BROKER]!.parents).toEqual(['Prison']);
  });
});

describe('the Broker\'s Hall side quests (FT-109, D-1103 points 1669, 1672, 1684; captives.md "The rework" items 5 to 8)', () => {
  it('one place, a second by the Second Request; each asks a skill (never Intimidation) at a least star up to the tier\'s cap, stamped with S, standing 5 weeks ±1', () => {
    const { s } = hall();
    dealBroker(s, []);
    expect(s.broker!.requests).toHaveLength(1);
    const b = s.base.buildings[BROKER]!; b.nodes.t2 = 1; b.tier = 2; b.nodes[BROKER_SECOND] = 1;
    expect(brokerPlaces(s)).toBe(2);
    for (let i = 0; i < 200; i++) {
      const r = dealRequest(s);
      expect(r.skill).not.toBe('Intimidation');
      expect(r.star).toBeGreaterThanOrEqual(P.broker.minStar);
      expect(r.star).toBeLessThanOrEqual(askCap(s));
      expect(r.bonus).toBe(brokerBonus(s));
      expect(Math.abs(r.until - (s.week + P.contracts.weeks - 1))).toBeLessThanOrEqual(1);
      expect(!!r.trait).toBe(r.harder);
    }
  });
  it('a fully trained captive fitting the ask is handed over for its price x1.1 + S (x1.2 harder); it leaves for good', () => {
    const { s, c3 } = hall();
    const r: CaptiveRequest = { id: 'br1', kind: 'captive', status: 'open', harder: false, skill: 'Cooking', star: 2, trait: null, bonus: 26, until: 14, client: 'a guild factor', text: 'x' };
    s.broker!.requests = [r];
    s.screen = { name: 'broker', from: 'base' };
    expect(choices(s).some(x => x.id === `hf1u${idNum(c3.id)}`)).toBe(false); // not trained yet
    c3.obedience = trainNeed(c3);
    expect(requestPay(r, c3).total).toBe(Math.round(captivePrice(c3) * 1.1) + 26);
    expect(requestPay({ ...r, harder: true }, c3).total).toBe(Math.round(captivePrice(c3) * 1.2) + 26);
    const g = s.gold, after = play(s, choices(s).find(x => x.id === `hf1u${idNum(c3.id)}`)!);
    expect(after.gold).toBe(g + requestPay(r, c3).total);
    expect(after.roster.pens.some(x => x.id === c3.id)).toBe(false);
    expect(after.broker!.requests[0]!.status).toBe('done');
  });
  it('train and fulfill: the captive goes to the front of the queue and is handed over once trained', () => {
    const { s, c3 } = hall();
    const r: CaptiveRequest = { id: 'br1', kind: 'captive', status: 'open', harder: false, skill: 'Cooking', star: 2, trait: null, bonus: 26, until: 14, client: 'a guild factor', text: 'x' };
    s.broker!.requests = [r];
    s.screen = { name: 'board', from: 'base' };
    const aim = choices(s).find(x => x.id === `ha1u${idNum(c3.id)}`)!;
    expect(aim.cmd).toEqual({ t: 'brokerAim', request: 'br1', unit: c3.id });
    const x = play(s, aim);
    expect(trainQueue(x)[0]!.id).toBe(c3.id);
    const g = x.gold;
    weekOf(x, trainNeed(c3));
    expect(x.roster.pens.some(c => c.id === c3.id)).toBe(false);
    expect(x.gold).toBe(g + Math.round(captivePrice(c3) * 1.1) + 26);
  });
  it('a reroll costs the Contracts Office\'s 10 gold and a new side quest comes next week', () => {
    const { s } = hall();
    s.screen = { name: 'broker', from: 'base' }; s.gold = 100;
    dealBroker(s, []);
    const first = s.broker!.requests[0]!;
    const x = play(s, choices(s).find(c => c.id === 'hr1')!);
    expect(x.gold).toBe(100 - P.contracts.reroll);
    x.week++;
    dealBroker(x, []);
    expect(x.broker!.requests).toHaveLength(1);
    expect(x.broker!.requests[0]!.id).not.toBe(first.id);
  });
});

describe('the Inn\'s and the Captive Market\'s ticket by rarity (D-1095, D-1099 point 5)', () => {
  it('the star odds come from the loot odds with Effectiveness as the increased rarity, the row\'s own cells (recruit, captive)', () => {
    for (const kind of ['recruit', 'captive'] as const) {
      const o = buildingTicketOdds(kind, 0);
      expect(o.reduce((a, [, p]) => a + p, 0)).toBeCloseTo(1, 9);
      expect(o[0]![0]).toBe(1);
      expect(meanTicketStar(kind, 2)).toBeGreaterThan(meanTicketStar(kind, 1)); // D-1103 point 1499: the best of more rolls
    }
    // D-1103 point 1115: the captive row sits where the recruit row does (both 1★ at Common+): the same star odds
    expect(buildingTicketOdds('captive', 0)[0]![1]).toBeCloseTo(buildingTicketOdds('recruit', 0)[0]![1], 9);
  });
  it('D-1099 points 13 to 15: the ticket\'s increased rarity = P.roster.ticketIrPerWp x the staff\'s base WP x the Effectiveness bonus', () => {
    const s = newGame({ seed: 5 });
    s.base.buildings.Inn = makeBuilding('Inn');
    delete s.base.wp.Inn;
    expect(ticketIr(s, 'Inn')).toBe(0); // nobody at work: no base WP
    const m = s.roster.mercs[0]!;
    s.base.buildings.Inn.jobs[0]!.workers = [m.id];
    expect(buildingWp(s, 'Inn').base).toBeGreaterThan(0); // a worker: its W is the base WP
    s.base.wp.Inn = { base: 4, eff: 1.5, wp: 6, work: 4, parts: [] }; // the week's numbers: staff work 4, Effectiveness 150%
    const ir = ticketIr(s, 'Inn');
    expect(ir).toBeCloseTo(P.roster.ticketIrPerWp * 4 * 1.5, 9); // D-1101 point 6: the whole Effectiveness (was its bonus, 0.5)
    s.base.wp.Inn = { base: 4, eff: 1, wp: 4, work: 4, parts: [] }; // at 100%: still rarer than none
    expect(ticketIr(s, 'Inn')).toBeCloseTo(P.roster.ticketIrPerWp * 4, 9);
    s.base.wp.Inn = { base: 4, eff: 0.5, wp: 2, work: 4, parts: [] }; // Prestige short: dimmed below 100%, the rarity with it
    expect(ticketIr(s, 'Inn')).toBeCloseTo(P.roster.ticketIrPerWp * 2, 9);
  });
});

describe('let a captive go (D-1103 point 1710)', () => {
  it('lg<n> on the pens and lg on its card set it free for good: no gold, its pen frees, its side quest aim and Train first cleared, a "released" card kept', () => {
    const { s, c2 } = hall();
    s.phase = 'plan';
    s.screen = { name: 'pens', from: 'base' };
    const c = choices(s).find(x => x.id === `lg${idNum(c2.id)}`)!;
    expect(c.cmd).toEqual({ t: 'letGo', unit: c2.id });
    expect(choices({ ...s, screen: { name: 'merc', id: c2.id, from: 'pens' } }).find(x => x.id === 'lg')?.cmd).toEqual(c.cmd);
    s.broker!.first = [c2.id];
    const r: CaptiveRequest = { id: 'br1', kind: 'captive', status: 'open', harder: false, skill: 'Athletics', star: 2, trait: null, bonus: 26, until: s.week + 4, client: 'x', text: 'x', unit: c2.id };
    s.broker!.requests = [r];
    const n = s.roster.pens.length, g = s.gold;
    const { state: after } = step(s, c.cmd);
    expect(after.gold).toBe(g);
    expect(after.roster.pens.length).toBe(n - 1);
    expect(after.roster.pens.some(x => x.id === c2.id)).toBe(false);
    expect(after.broker!.first).toEqual([]);
    expect(after.broker!.requests[0]!.unit).toBeUndefined();
    expect(after.roster.fallen.at(-1)).toMatchObject({ id: c2.id, cause: 'released', was: 'captive' });
  });
});

it('the Broker’s Hall and Training Pit each link to their own upgrades from their separate screens', () => {
  for (const [screen, building] of [['broker', BROKER], ['pit', PIT]] as const) {
    const { s } = hall();
    const room = play(s, choices(s).find(c => c.id === screen)!);
    const tree = play(room, choices(room).find(c => c.id === 'research')!);
    expect(tree.screen).toMatchObject({ name: 'research', id: building });
  }
});

describe("the Broker's Hall page is the captives' main menu (the designer, 2026-12-17)", () => {
  it('lists the marks, Train first, Sell and open-card for the pens on the broker screen; this week\'s work down the queue; who is not training and why', () => {
    const { s, c15, c2 } = hall();
    s.phase = 'plan';
    s.screen = { name: 'broker', from: 'base' };
    const ids = choices(s).map(c => c.id);
    for (const c of [c15, c2]) expect(ids).toEqual(expect.arrayContaining([`bm${idNum(c.id)}s`, `bm${idNum(c.id)}h`, `bf${idNum(c.id)}`, `cpo${idNum(c.id)}`]));
    const q = trainQueue(s), need0 = trainNeed(q[0]!);
    const now = queueThisWeek(s, need0 + 0.5);
    expect(now.get(q[0]!.id)).toBeCloseTo(need0);
    expect(now.get(q[1]!.id)).toBeCloseTo(Math.min(0.5, trainNeed(q[1]!)));
    c2.mark = 'hold';
    expect(notTraining(s)).toEqual([{ c: c2, why: 'do not train' }]);
    expect(queueLines(s).some(l => l.startsWith('  Not training:') && l.includes(c2.name))).toBe(true);
    c15.obedience = trainNeed(c15);
    s.base.buildings[CAPTIVE_MARKET] ??= makeBuilding(CAPTIVE_MARKET);
    expect(choices(s).some(c => c.cmd.t === 'sell' && c.cmd.id === c15.id)).toBe(true);
  });
});

describe('captives in old saves and in the notices (the designer, 2026-12-18)', () => {
  it('an Obedience from before FT-109 (a skill), or the text the sums made of it, starts at 0 as the save loads; a number stays', () => {
    const { s, c15, c2 } = hall();
    Object.assign(c15, { obedience: { star: 2, level: 3, xp: 4 } }); c2.obedience = 1.5;
    const broken = { ...clone(c15), id: 'm901', obedience: '[object Object]NaN' } as unknown as Merc;
    s.roster.pens.push(broken);
    const g = mendSave(clone(s));
    expect(['m901', c15.id, c2.id].map(id => g.roster.pens.find(c => c.id === id)!.obedience)).toEqual([0, 0, 1.5]);
    for (const n of queueWeeks(g).values()) expect(n === null || Number.isFinite(n)).toBe(true);
  });

  it('"left the company" is for mercs and thralls: no captive in the week report or, let go, in the paper', () => {
    const { s, c2 } = hall();
    s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' };
    const notices = (g: GameState): number => JSON.stringify(g).split('left the company').length;
    const after = play(s, choices(s).find(x => x.id === `lg${idNum(c2.id)}`)!);
    expect(notices(after)).toBe(notices(s));
    const card = after.roster.fallen.at(-1)!;
    after.roster.fallen = (['captive', 'thrall', 'merc'] as const).map(was => ({ ...card, id: `x${was}`, name: `Gone ${was}`, was, cause: was === 'merc' ? 'dismissed' : 'escaped', week: after.week }));
    resolveWeek(after, [], []);
    expect((after.report!.topics!.company ?? []).filter(f => f.kind === 'left').map(f => f.short)).toEqual(['Gone thrall left', 'Gone merc left']);
  });
});
