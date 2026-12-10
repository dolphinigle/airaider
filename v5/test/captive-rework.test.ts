// The captive rework (D-1094 to D-1096, D-1099 point 5; design/captives.md sections 1 to 5): the skill XP table, the level as the top skill,
// two Trainers on one trainee, the captive price, the Broker's Hall's requests, and the Inn's and the Captive Market's tickets by rarity.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { rowPay } from '../src/engine/params';
import { buildingEff, buildingWp, makeBuilding, runHomeWork } from '../src/engine/base';
import { BROKER, askLevels, askWeeks, askXpOf, askedLevel, brokerDiffs, dealBroker, lowerLevel, requestBudget, requestMatches, requestPay, sliderTop } from '../src/engine/contracts';
import { OBEDIENCE, PIT, buildingTicketOdds, ticketIr, captivePrice, gainSkillXp, marketSale, meanTicketStar, newMerc, skillXpNeed, skillXpTo, unitStar, weeklyXp } from '../src/engine/roster';
import { clone, idNum } from '../src/engine/util';
import type { CaptiveRequest, Choice, GameEvent, GameState, Merc } from '../src/engine/types';

const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };

describe('the skill XP table (D-1094 point 30, D-1096 point 43; captives.md section 1)', () => {
  it('XP to reach a level = w(L) x 10 x (WP(L) - WP(1)): Lv 6 36, Lv 11 240, Lv 16 604; from the Lv 20 soft cap each bar 3x (D-1103 point 1319: Lv 21 1,279 + 3 x 205 = 1,894); each bar the step between', () => {
    expect([6, 11, 16, 20, 21].map(skillXpTo)).toEqual([36, 240, 604, 1279, 1894]); // D-1103 points 1348-1355 (the paper re-derived, applied): was 620 / 1288 / 1870
    expect([20, 21, 22].map(skillXpNeed)).toEqual([3, 9, 27].map(k => k * skillXpNeed(19))); // 100, 300, 900, 2700
    expect(skillXpTo(1)).toBe(0);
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

describe('one trainee, two Trainers (D-1096 point 40)', () => {
  it('at the Pit a second Trainer (the tier-3 upgrade) teaches the same trainee another skill; both lessons run and their XP adds', () => {
    const { s, t, c } = pitBase();
    const b = s.base.buildings[PIT]!;
    b.nodes.t2 = 1; b.nodes.t3 = 1; b.tier = 3; b.nodes.slot0 = 1;
    const u = s.roster.mercs[1]!;
    u.skills.Cooking = { star: 4, level: 6, xp: 0 }; u.morale = 1e9; u.moraleLevel = 21;
    for (const x of Object.values(s.base.buildings)) for (const j of x.jobs) j.workers = j.workers.filter(id => id !== u.id);
    b.jobs[0]!.workers = [t.id, u.id];
    c.obedience!.level = 3;
    s.base.lessons = [{ building: PIT, student: c.id, trainer: t.id, skill: OBEDIENCE, target: 8 }, { building: PIT, student: c.id, trainer: u.id, skill: 'Cooking', target: 6 }];
    const lines = runHomeWork(clone(s), [], []).filter(l => l.note === 'lesson');
    expect(lines.map(l => l.skill).sort()).toEqual(['Cooking', OBEDIENCE].sort());
    const before = { ob: c.obedience!.xp + skillXpTo(c.obedience!.level), ck: c.skills.Cooking!.xp + skillXpTo(c.skills.Cooking!.level) };
    weeklyXp(s, lines, false, []);
    expect(c.obedience!.xp + skillXpTo(c.obedience!.level)).toBeGreaterThan(before.ob);
    expect(c.skills.Cooking!.xp + skillXpTo(c.skills.Cooking!.level)).toBeGreaterThan(before.ck);
    // D-1244: Obedience caps no skill (it is every captive request's ask)
  });

  it('a lesson for a second trainee replaces the first one\'s (one trainee at a time)', () => {
    const { s, t, c } = pitBase();
    const d = newMerc(s, { captive: true }); s.roster.pens.push(d);
    s.base.lessons = [{ building: PIT, student: c.id, trainer: t.id, skill: OBEDIENCE, target: 8 }];
    let x: GameState = { ...s, screen: { name: 'pens', id: d.id, from: 'base' } };
    x = play(x, choices(x).find(ch => ch.cmd.t === 'lesson' && ch.cmd.student === d.id)!);
    expect(x.base.lessons!.map(l => l.student)).toEqual([d.id]);
  });
});

describe('the captive price (D-1094 points 11, 13, 32 (4))', () => {
  it('a fresh captive is worth 10 + 22.5 x (star - 1) gold (1★ 10, 5★ 100); the Market pays half', () => {
    const s = newGame({ seed: 9 });
    for (const star of [1.5, 2, 3, 4, 5]) {
      const c = newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Cooking', star, strength: 'guaranteed' }] });
      expect(captivePrice(c)).toBe(Math.round(10 + 22.5 * (unitStar(c) - 1)));
      expect(marketSale(c)).toBe(Math.round(captivePrice(c) * 0.5));
    }
  });
});

/** A base with the Broker's Hall, the pens, a merc at Lv `top` and the slider at `level`. */
function hall(top = 11, level = 11, seed = 5): GameState {
  const { s } = pitBase(seed);
  s.base.buildings[BROKER] = makeBuilding(BROKER);
  const m = s.roster.mercs[2]!; m.skills.Nature = { ...m.skills.Nature!, level: top }; m.level = top;
  s.broker = { level, requests: [], lean: [], taken: { captive: 0, gold: 0 } };
  s.week = 10;
  return s;
}

describe('the Broker\'s Hall (D-1094 points 25 to 35; captives.md section 4)', () => {
  it('starts with two easy requests at the slider\'s level, priced and timed by the ask', () => {
    const s = hall();
    expect(brokerDiffs(s)).toEqual(['easy', 'easy']);
    expect(sliderTop(s)).toBe(11);
    expect(askedLevel(s)).toBe(11);
    dealBroker(s, []);
    const rs = s.broker!.requests as CaptiveRequest[];
    expect(rs.map(r => [r.difficulty, r.level, r.asks.length])).toEqual([['easy', 11, 1], ['easy', 11, 1]]);
    for (const r of rs) {
      expect(r.asks[0]!.level).toBe(11);
      expect(r.asks[0]!.skill).not.toBe('Intimidation');
      expect(r.askXp).toBe(480); // Obedience to 11 and the skill to 11: 240 + 240
      expect(r.budget).toBe(Math.round(480 * 1.75 * P.broker.scale[0]! * rowPay(11, buildingEff(s, BROKER)))); // D-1173: the route's factor (no Hard Requests yet: T2's); D-1103 point 1014: rowPay at the asked level
      expect(r.weeks).toBeCloseTo(6); // w(11) = 3 a lesson, back to back: the Pit's second Trainer opens at T3 (Lv 12; D-1103 point 1271)
      expect(Math.abs(r.until - (s.week + Math.ceil(6 * 1.75) - 1))).toBeLessThanOrEqual(1); // D-1103 point 1172: ±1 week
      expect(r.pay.gold + r.pay.drops.reduce((a, d) => a + d.value, 0)).toBeGreaterThan(0);
    }
    expect(requestBudget({ ...s, base: { ...s.base, wp: {} } } as GameState, 'easy', 480)).toBeGreaterThanOrEqual(Math.round(840 * P.broker.scale[0]!)); // 840 at no Effectiveness, x the route's factor (D-1173)
    expect(Math.round(askXpOf(11, askLevels('easy', 11)) * P.broker.mult.easy!)).toBe(840);
  });

  it('the difficulties stack (medium + 2/3 L, nightmare L, L, 2/3 L) and weeks are their lessons\' (one Trainer below T3: the second place opens at Lv 12, D-1103 point 1271)', () => {
    expect(askLevels('medium', 9)).toEqual([9, lowerLevel(9)]);
    expect(lowerLevel(9)).toBe(6);
    expect(askLevels('hard', 9)).toEqual([9, 6]);
    expect(askLevels('nightmare', 9)).toEqual([9, 9, 6]);
    expect(askWeeks(6, [6])).toBeCloseTo(2 * (1 + 5 / 20)); // back to back: 2.5 weeks
    expect(askWeeks(21, [21])).toBeCloseTo(4);
    expect(askWeeks(11, [11])).toBeCloseTo(2 * 3); // Lv 11 is T2: back to back, 3 weeks a lesson
    expect(askWeeks(12, [12])).toBeCloseTo(3.1); // T3: side by side
  });

  it('a captive holding the ask fills it: pays the stamped gold, the loot and the rest of its price in gold; it leaves for good', () => {
    const s = hall(), c = s.roster.pens[0]!;
    c.skills.Cooking = { ...c.skills.Cooking!, level: 11, xp: 0 }; c.obedience = { ...c.obedience!, level: 11 };
    const r: CaptiveRequest = { id: 'br1', kind: 'captive', status: 'open', difficulty: 'easy', level: 11, asks: [{ skill: 'Cooking', level: 11 }], trait: null, askXp: 480, budget: 840, weeks: 3, until: 15, pay: { gold: 420, drops: [] }, client: 'a guild factor', text: 'x' };
    s.broker!.requests = [r];
    expect(requestMatches(s, r).map(x => x.id)).toEqual([c.id]);
    const p = requestPay(r, c);
    expect(p.rest).toBe(captivePrice(c) - 480);
    expect(p.total).toBe(840 + captivePrice(c) - 480);
    const at: GameState = { ...s, screen: { name: 'contracts', from: 'base' } };
    const ch = choices(at).find(x => x.id === `hf1u${idNum(c.id)}`)!;
    expect(ch.cmd).toEqual({ t: 'brokerFill', request: 'br1', unit: c.id });
    const g = at.gold, after = play(at, ch);
    expect(after.gold).toBe(g + 420 + p.rest);
    expect(after.roster.pens.some(x => x.id === c.id)).toBe(false);
    expect(after.broker!.requests[0]!.status).toBe('done');
    expect(after.broker!.taken.captive).toBe(1);
    expect(p.total).toBeGreaterThan(2 * marketSale(c)); // the request pays well above the Market's half
  });

  it('a reroll costs 10 gold and a new request takes its place next week; the slider sets the next requests\' level', () => {
    let s: GameState = { ...hall(), screen: { name: 'contracts', from: 'base' } };
    s.gold = 100;
    dealBroker(s, []);
    const first = s.broker!.requests[0]!;
    s = play(s, choices(s).find(x => x.id === 'hr1')!);
    expect(s.gold).toBe(100 - P.broker.reroll);
    expect(s.broker!.requests[0]!.status).toBe('rerolled');
    const levels = choices(s).filter(x => x.cmd.t === 'brokerLevel').map(x => (x.cmd as { level: number }).level);
    expect(levels).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10]); // P.broker.minLevel to the best merc's Lv 11, the current one left out
    s = play(s, choices(s).find(x => x.id === 'hl5')!);
    expect(s.broker!.level).toBe(5);
    s.week++;
    dealBroker(s, []);
    const rs = s.broker!.requests;
    expect(rs).toHaveLength(2);
    expect(rs.some(r => r.id === first.id)).toBe(false);
    expect(rs.filter(r => r.level === 5)).toHaveLength(1); // the new one at the slider's level; the other stands as dealt
  });
});

describe('the Inn\'s and the Captive Market\'s ticket by rarity (D-1095, D-1099 point 5)', () => {
  it('the star odds come from the loot odds with Effectiveness as the increased rarity, the row\'s own cells (recruit, captive)', () => {
    for (const kind of ['recruit', 'captive'] as const) {
      const o = buildingTicketOdds(kind, 0);
      expect(o.reduce((a, [, p]) => a + p, 0)).toBeCloseTo(1, 9);
      expect(o[0]![0]).toBe(1);
      expect(meanTicketStar(kind, 1)).toBeGreaterThan(meanTicketStar(kind, 0));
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
