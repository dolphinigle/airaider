// D-0428: captives are free stock in the pens (the Captives' Yard) that train one skill at the Training Pit, sell by their best
// BASE skill, fill a Contracts Office Captive buyer, or upgrade to a thrall for a free cell and a gold fee. Captive Unknowns only
// once the pens stand; no captive ever holds a Job; old saves load (a met captive Stranger becomes a captive).
import { describe, expect, it } from 'vitest';
import { choices, migrationNotes, needsCaptiveMigration, needsThrallRename, newGame, P, step, upgradeSave } from '../src/engine';
import { ALL_SKILLS, COMMON_SKILLS, GENDERS, JOBS, RACES, type SkillName } from '../src/engine/data';
import { canWork, claimRungs, makeBuilding, rung, rungFor } from '../src/engine/base';
import { captiveBuyerPrice, captiveDear, captiveMatches, captiveReach, dealBoard } from '../src/engine/contracts';
import {
  PIT, YARD, baseLevel, bestBase, captivePrice, drawKind, floorOf, lessonWeeks, newMerc, newTicket, penCap, pitOutput, restockMarket, sellables, ticketKinds, unknownValue,
} from '../src/engine/roster';
import { makeBoard } from '../src/engine/quest';
import { idleUnits, resolveWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import { clone, idNum } from '../src/engine/util';
import type { CaptiveOffer, Choice, GameEvent, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Captive Quarters', OFFICE = 'Contracts Office';
const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error('no such choice'); return c; };
const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const on = (s: GameState, name: GameState['screen']['name'], id?: string): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, ...(id ? { id } : {}), from: 'base' }; return x; };
const week = (s: GameState): { s: GameState; ev: GameEvent[] } => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, [], ev); return { s: c, ev }; };

/** A base with the Captives' Yard (the pens) built. */
function yard(seed = 5): GameState {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' };
  s.base.buildings[YARD] = makeBuilding(YARD, 9);
  return s;
}
/** A captive put straight into the pens (the reveal and keep path has its own test). */
function pen(s: GameState, star = 1, dropLevel = 3): Merc {
  const c = newMerc(s, { captive: true, star, dropLevel });
  s.roster.pens.push(c);
  return c;
}
/** The Training Pit with a Trainer (mercs[0], Intimidation 4) at work. */
function pit(s: GameState): Merc {
  s.base.buildings[PIT] = makeBuilding(PIT, 10);
  const t = s.roster.mercs[0]!;
  t.skills.Intimidation = { star: 3, level: 4, xp: 0 };
  t.level = 6; t.morale = 1e9; t.moraleLevel = 6;
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
  return t;
}

describe('D-0428: the pens and the gate on captive Unknowns', () => {
  it('no pens: no captive Unknown is dealt (quest drops, the Market, a free Unknown), and a captive rung pays a recruit Unknown', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings.Market = makeBuilding('Market', 9);
    expect(ticketKinds(s)).not.toContain('captive');
    for (let i = 0; i < 40; i++) {
      expect(drawKind(s)).not.toBe('captive');
      for (const w of restockMarket(s)) if (w.ticket) expect(w.ticket.kind).not.toBe('captive');
      for (const q of makeBoard(s)) for (const n of q.nodes) if (n.drop?.kind === 'ticket') expect(n.drop.ticket.kind).not.toBe('captive');
    }
    const k = Array.from({ length: 12 }, (_, i) => i).find(i => rung(i).kind === 'captive')!;
    expect(rungFor(s, k)).toMatchObject({ kind: 'recruit', star: rung(k).star }); // D-0426 item 4: a prize keeps its star
    const t = clone(s);
    t.base.prestige.rungs = k; t.base.prestige.held = rung(k).at;
    claimRungs(t, []);
    expect(t.roster.tickets.at(-1)).toMatchObject({ kind: 'recruit', from: 'prestige' });
    const y = clone(t); y.base.buildings[YARD] = makeBuilding(YARD, 11);
    expect(rungFor(y, k).kind).toBe('captive');
  });

  it('pens: captive Unknowns are dealt; the cap is 4 at the Yard\'s tier 1, +4 a tier', () => {
    const s = yard(3);
    s.base.buildings.Market = makeBuilding('Market', 10);
    expect(ticketKinds(s)).toContain('captive');
    const kinds = new Set<string>();
    for (let i = 0; i < 30; i++) for (const w of restockMarket(s)) if (w.ticket) kinds.add(w.ticket.kind);
    expect(kinds.has('captive')).toBe(true);
    expect(penCap(s)).toBe(P.captives.pens);
    s.base.buildings[YARD]!.tier = 2;
    expect(penCap(s)).toBe(P.captives.pens + P.captives.pensPerTier);
    expect(penCap(newGame({ seed: 3 }))).toBe(0);
  });

  it('a met captive is kept into a free pen, sold or passed; full pens list no keep and say why', () => {
    let s = on(yard(), 'unknowns');
    s.roster.tickets.push(newTicket(s, 'captive', 1, 4, 'quest'));
    s = play(s, pick(s, c => c.cmd.t === 'reveal'));
    const m = s.roster.met[0]!;
    expect(m.captive).toBe(true);
    expect(m.thrall).toBe(false);
    expect(sellables(s).find(x => x.id === m.id)).toMatchObject({ kind: 'captive', price: captivePrice(m) });
    expect(choices(s).some(c => c.cmd.t === 'pass' && c.cmd.unit === m.id)).toBe(true);
    expect(choices(s).some(c => c.cmd.t === 'hire')).toBe(false);
    const full = clone(s);
    for (let i = 0; i < penCap(full); i++) pen(full);
    expect(choices(full).some(c => c.cmd.t === 'keep')).toBe(false);
    expect(choices(full).some(c => c.cmd.t === 'sell' && c.cmd.id === m.id)).toBe(true);
    expect(renderScreen(full, choices(full))).toMatch(/No free pen \(4\/4\)/);
    const k = play(s, pick(s, c => c.cmd.t === 'keep'));
    expect(k.roster.pens.map(x => x.id)).toEqual([m.id]);
    expect(k.roster.thralls).toHaveLength(0);
    expect(k.tally.keep).toBe(1);
  });

  it('a captive costs nothing and holds no Job: no wage, no idle flag, never in an assign choice; every Job refuses it (thrall-only ones too)', () => {
    const s = yard();
    const c = pen(s, 3);
    const gold = week(s).s.gold, without = clone(s);
    without.roster.pens = [];
    expect(gold).toBe(week(without).s.gold); // no wage, no upkeep
    expect(idleUnits(s)).not.toContain(c.id);
    for (const [b, jobs] of Object.entries(JOBS)) for (const j of jobs) expect(canWork(c, j), `${b}/${j.name}`).toBe(false);
    expect(JOBS.Colosseum!.find(j => j.name === 'Gladiator')!.who).toBe('thrall');
    expect(JOBS[PIT]!.find(j => j.name === 'Trainee')!.who).toBe('thrall');
    expect(JOBS['Torture Chamber']!.find(j => j.name === 'Thrall master')!.who).toBe('merc');
    s.base.buildings.Colosseum = makeBuilding('Colosseum', 12);
    pit(s);
    for (const sc of [on(s, 'jobs'), on(s, 'building', 'Colosseum'), on(s, 'building', PIT)]) {
      expect(choices(sc).filter(x => x.cmd.t === 'assign').some(x => (x.cmd as { unit: string }).unit === c.id)).toBe(false);
    }
  });
});

describe('D-0428: Training Pit lessons (skill XP only)', () => {
  it('a lesson turns the Trainer\'s WP into skill XP in the one chosen skill; no character XP, no level ceiling; traits, stars and skills stay', () => {
    let s = yard();
    pit(s);
    const c = pen(s, 2);
    c.skills.Cooking = { star: 4, level: 1, xp: 0 };
    s = on(s, 'pens');
    const out = pitOutput(s);
    expect(out).toBeGreaterThan(0);
    const ch = pick(s, x => x.cmd.t === 'pitLesson' && x.cmd.unit === c.id && x.cmd.skill === 'Cooking');
    expect(ch.id).toBe(`cpt${idNum(c.id)}k${ALL_SKILLS.indexOf('Cooking') + 1}`);
    expect(ch.preview).toMatchObject({ skill: 'Cooking', xp: Math.round(out * P.captives.xpPerWp) });
    s = play(s, ch);
    const before = clone(s.roster.pens[0]!);
    const r = week(s), after = r.s.roster.pens[0]!;
    expect(after.skills.Cooking!.level).toBeGreaterThan(1); // the captive's level (1) is no ceiling (a Lv 1 merc's skill stops at 1)
    expect(after.level).toBe(before.level);
    expect(after.xp).toBe(0);
    expect(after.traits).toEqual(before.traits);
    expect(after.star).toBe(before.star);
    expect(Object.keys(after.skills).sort()).toEqual(Object.keys(before.skills).sort());
    for (const k of Object.keys(before.skills) as SkillName[]) if (k !== 'Cooking') expect(after.skills[k]).toEqual(before.skills[k]);
    expect(r.s.report!.lines.some(l => /Training Pit: .* \(captive\) Cooking \+\d+ XP/.test(l))).toBe(true);
    // the star soft cap still cuts it: a 1★ skill trains to its cap 5 at the full rate, then slowly
    const slow = clone(s), sc = slow.roster.pens[0]!;
    sc.skills.Cooking = { star: 1, level: 5, xp: 0 };
    expect(week(slow).s.roster.pens[0]!.skills.Cooking!.level).toBe(5);
  });

  it('the Pit seats P.captives.pitSeats lessons; a lesson pauses with no Trainer at work; lessons are set from the Pit\'s card too', () => {
    let s = yard();
    const t = pit(s);
    const cs = [pen(s), pen(s), pen(s)];
    s = on(s, 'building', PIT);
    expect(choices(s).some(x => x.cmd.t === 'pitLesson')).toBe(true);
    for (const c of cs.slice(0, P.captives.pitSeats)) s = play(s, pick(s, x => x.cmd.t === 'pitLesson' && x.cmd.unit === c.id && x.cmd.skill === 'Nature'));
    expect(choices(s).some(x => x.cmd.t === 'pitLesson' && x.cmd.unit === cs[2]!.id)).toBe(false); // every seat taken
    s = play(s, pick(s, x => x.id === `cpx${idNum(cs[0]!.id)}`));
    expect(s.roster.pens[0]!.pitSkill).toBeUndefined();
    expect(choices(s).some(x => x.cmd.t === 'pitLesson' && x.cmd.unit === cs[2]!.id)).toBe(true);
    s.base.buildings[PIT]!.jobs[0]!.workers = s.base.buildings[PIT]!.jobs[0]!.workers.filter(id => id !== t.id);
    const r = week(s);
    expect(r.s.roster.pens[1]!.skills.Nature).toEqual(s.roster.pens[1]!.skills.Nature);
    expect(r.s.report!.lines.some(l => /no Trainer at work, 1 captive lesson paused/.test(l))).toBe(true);
  });
});

describe('D-0428: the captive price', () => {
  it('R x (1 + 0.15 x (best BASE skill - 1)); training raises it; the pens screen sells at it', () => {
    let s = yard();
    const c = pen(s, 2.5, 6);
    for (const k of Object.keys(c.skills) as SkillName[]) c.skills[k]!.level = 1;
    expect(captivePrice(c)).toBe(Math.round(P.captives.sell.mult * unknownValue(2.5, 6)));
    c.skills.Lore = { star: 3, level: 4, xp: 0 };
    expect(bestBase(c)).toBe(4);
    const price = Math.round(P.captives.sell.mult * unknownValue(2.5, 6) * (1 + P.captives.sell.perSkill * 3));
    expect(captivePrice(c)).toBe(price);
    s = on(s, 'pens');
    const sell = pick(s, x => x.cmd.t === 'sell' && x.cmd.id === c.id);
    expect(sell.id).toBe(`sell${idNum(c.id)}`);
    expect(choices(s).filter(x => x.cmd.t === 'sell').every(x => (x.cmd as { kind: string }).kind === 'captive')).toBe(true);
    const g = s.gold, t = play(s, sell);
    expect(t.gold).toBe(g + price);
    expect(t.roster.pens).toHaveLength(0);
  });
});

describe('D-0428: the Captive buyer (Contracts Office)', () => {
  const office = (s: GameState): void => {
    s.base.buildings[OFFICE] = makeBuilding(OFFICE, 13);
    const b = s.roster.mercs[1]!;
    b.skills.Negotiation = { star: 3, level: 3, xp: 0 };
    s.base.buildings[OFFICE]!.jobs[0]!.workers = [b.id];
    s.base.output[OFFICE] = 1.5;
  };

  it('never dealt before the pens; once they stand, every ask is one a captive can train toward, priced above its floor; with no Trainer, one a captive fills now', () => {
    const none = newGame({ seed: 8 });
    office(none);
    for (let i = 0; i < 60; i++) { none.week = i + 2; dealBoard(none, []); expect(none.contracts.offers.some(o => o.kind === 'captive')).toBe(false); }
    const s = yard(8);
    office(s);
    for (let i = 0; i < 3; i++) pen(s, 1 + i);
    const asks: CaptiveOffer[] = [];
    for (let i = 0; i < 120; i++) { s.week = i + 2; dealBoard(s, []); asks.push(...s.contracts.offers.filter((o): o is CaptiveOffer => o.kind === 'captive')); }
    expect(asks.length).toBeGreaterThan(10);
    const traits = new Set(s.roster.pens.flatMap(c => c.traits.map(t => t.name)));
    for (const o of asks) {
      const holder = s.roster.pens.find(c => c.skills[o.skill as SkillName]);
      expect((COMMON_SKILLS as readonly string[]).includes(o.skill) || !!holder, o.text).toBe(true); // a common skill (every captive holds it) or a held one
      expect(o.level).toBeGreaterThanOrEqual(1);
      expect(o.level).toBeLessThanOrEqual(P.roster.maxLevel);
      expect(o.until).toBe(o.text.match(/through week (\d+)/) ? Number(o.text.match(/through week (\d+)/)![1]) : NaN);
      // D-0435: no Pit here, so the ask is held to a BASE level a captive holds now (or a fresh captive's common skill, Lv 1)
      expect(((COMMON_SKILLS as readonly string[]).includes(o.skill) && o.level <= 1) || captiveMatches(s, o).length > 0, o.text).toBe(true);
      if (o.cond) expect(o.cond.kind === 'gender' ? (GENDERS as readonly string[]).includes(o.cond.value) : o.cond.kind === 'race' ? (RACES as readonly string[]).includes(o.cond.value) : traits.has(o.cond.value), o.text).toBe(true);
      // D-0428 item 6: every captive that fills it is paid above its own Market floor, and none that holds the ask is left out for it
      for (const c of captiveMatches(s, o)) expect(o.price, `${o.text} | ${c.name} floor ${captivePrice(c)}`).toBeGreaterThan(captivePrice(c));
      expect(captiveDear(s, o).map(c => c.name), o.text).toEqual([]);
    }
    expect(asks.some(o => o.cond)).toBe(true);
    const floor = floorOf(2, 4, 3);
    expect(floor).toBe(P.captives.sell.mult * unknownValue(2, 4) * (1 + P.captives.sell.perSkill * 2));
    expect(captiveBuyerPrice(floor, false, 1)).toBe(Math.round(floor * P.contracts.captiveMult));
    expect(captiveBuyerPrice(floor, true, 1)).toBeGreaterThan(captiveBuyerPrice(floor, false, 1));
  });

  it('D-0428 item 6: a buyer pays every captive that fills it above its own floor: a 2★ captive on a common skill, a trained best skill above the ask', () => {
    const s = yard(8);
    office(s);
    const a = pen(s, 2, 3), b = pen(s, 2, 3), c = pen(s, 2, 3);
    a.skills.Lore = { star: 3, level: 6, xp: 0 };
    let n = 0;
    for (let i = 0; i < 300; i++) {
      s.week = i + 2; s.contracts.offers = [];
      dealBoard(s, []);
      for (const o of s.contracts.offers.filter((x): x is CaptiveOffer => x.kind === 'captive')) {
        for (const x of captiveMatches(s, o)) { n++; expect(o.price, `${o.text} | ${x.name} floor ${captivePrice(x)}`).toBeGreaterThan(captivePrice(x)); }
        expect(captiveDear(s, o).map(x => x.name), o.text).toEqual([]);
      }
    }
    expect(n).toBeGreaterThan(20);
    expect([a, b, c].every(x => x.star === 2)).toBe(true);
    // a captive kept after the deal and worth more than the price is not a fill (it sells for more at the Market)
    const o: CaptiveOffer = { id: 'o951', kind: 'captive', status: 'open', client: 'a collector', text: 'a collector wants a captive.', skill: 'Lore', level: 1, cond: null, price: captivePrice(a), until: s.week };
    expect(captiveMatches(s, o).map(x => x.id)).not.toContain(a.id);
    expect(captiveDear(s, o).map(x => x.id)).toContain(a.id);
  });

  it('fill: the matching captives are listed (the rest can train toward it); it leaves for good and pays the fixed price', () => {
    let s = yard();
    office(s);
    const a = pen(s, 2), b = pen(s, 2);
    a.skills.Cooking = { star: 2, level: 3, xp: 0 };
    b.skills.Cooking = { star: 2, level: 1, xp: 0 };
    const race = a.traits.find(t => t.kind === 'race')!.name;
    const o: CaptiveOffer = { id: 'o950', kind: 'captive', status: 'open', client: 'a spice merchant', text: 'a spice merchant wants a cook.', skill: 'Cooking', level: 3, cond: { kind: 'race', value: race }, price: 140, until: s.week };
    s.contracts = { week: s.week, offers: [o], taken: { supply: 0, loan: 0, relic: 0, captive: 0, gold: 0 }, closed: '' };
    s = on(s, 'contracts');
    expect(captiveMatches(s, o).map(c => c.id)).toEqual([a.id]);
    const fill = choices(s).filter(c => c.cmd.t === 'offer');
    expect(fill.map(c => c.id)).toEqual([`cc1u${idNum(a.id)}`]);
    expect(fill[0]!.preview).toMatchObject({ gold: 140, floor: captivePrice(a), unit: a.id });
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Captive buyer: a spice merchant wants a cook\./);
    expect(text).toMatch(new RegExp(`fills it: ${a.name}`));
    const g = s.gold, t = play(s, fill[0]!);
    expect(t.gold).toBe(g + 140);
    expect(t.roster.pens.map(c => c.id)).toEqual([b.id]);
    expect(t.contracts.taken).toMatchObject({ captive: 1, gold: 140 });
    expect(week(t).s.history.at(-1)!.contracts).toMatchObject({ captive: 1 });
    expect(step(t, { t: 'offer', offer: o.id, unit: b.id }).events[0]!.t).toBe('error');
  });

  it('D-0436: standing Captive buyers hold an equal share of the board\'s places, so the other kinds keep their offers', () => {
    const s = yard(11);
    office(s);
    pit(s);
    for (let i = 0; i < 3; i++) pen(s, 1 + i);
    const weeks = 3000, n = P.contracts.offers;
    let captive = 0, other = 0;
    for (let i = 0; i < weeks; i++) {
      s.week = i + 2;
      dealBoard(s, []); // nobody fills or declines: every buyer stands its whole life
      expect(s.contracts.offers.length).toBe(n);
      for (const o of s.contracts.offers) o.kind === 'captive' ? captive++ : other++;
    }
    const share = captive / (weeks * n), kinds = Object.keys(P.contracts.kindWeights).length;
    expect(share).toBeGreaterThan(1 / kinds - 0.04);
    expect(share).toBeLessThan(1 / kinds + 0.04);
    expect(other / weeks).toBeGreaterThan(n * (1 - 1 / kinds) - 0.15); // about 2.25 Supply, Merc loan and Relic buyer offers a week
  });

  it('D-0435: a Captive buyer stands for captiveWeeks weeks (the rest of the board goes); with a Trainer the ask is one the Pit teaches in time, and a captive trained to it fills it', () => {
    let s = yard(4);
    office(s);
    pit(s);
    for (let i = 0; i < 3; i++) pen(s, 1 + i);
    const xp = Math.round(pitOutput(s) * P.captives.xpPerWp), W = P.contracts.captiveWeeks;
    expect(xp).toBeGreaterThan(0);
    // every ask is reachable in W - 1 weeks of lessons by a captive in the pens (or a fresh one, on a common skill)
    let target: CaptiveOffer | undefined;
    for (let i = 0; i < 200 && !target; i++) {
      s.week = 2 + i * W; s.contracts.offers = [];
      dealBoard(s, []);
      for (const o of s.contracts.offers.filter((x): x is CaptiveOffer => x.kind === 'captive')) {
        expect(o.until).toBe(s.week + W - 1);
        const fits = s.roster.pens.filter(c => c.skills[o.skill as SkillName] && (!o.cond || c.traits.some(t => t.name === o.cond!.value)));
        const fresh = (COMMON_SKILLS as readonly string[]).includes(o.skill) && o.level <= captiveReach(s, { ...s.roster.pens[0]!, skills: { [o.skill]: { star: 1, level: 1, xp: 0 } } } as Merc, o.skill as SkillName, o.level);
        expect(fresh || fits.some(c => { const w = lessonWeeks(c, o.skill as SkillName, o.level, xp); return w != null && w <= W - 1; }), o.text).toBe(true);
        if (!target && !captiveMatches(s, o).length && fits.length) target = o;
      }
    }
    expect(target, 'an ask above every captive\'s BASE level').toBeDefined();
    const o = target!, c = s.roster.pens.filter(x => x.skills[o.skill as SkillName] && (!o.cond || x.traits.some(t => t.name === o.cond!.value)))
      .sort((a, b) => (lessonWeeks(a, o.skill as SkillName, o.level, xp) ?? 99) - (lessonWeeks(b, o.skill as SkillName, o.level, xp) ?? 99))[0]!;
    s.contracts.offers = [o];
    s = on(s, 'pens');
    s = play(s, pick(s, x => x.cmd.t === 'pitLesson' && x.cmd.unit === c.id && x.cmd.skill === o.skill));
    // week by week: lessons pay at End week, the next week's board keeps the buyer (first, its own id) until the captive fills it
    let filled = false;
    for (let w = 0; w < W - 1 && !filled; w++) {
      const ev: GameEvent[] = [];
      resolveWeek(s, [], ev);
      s.week++;
      dealBoard(s, ev);
      expect(s.contracts.offers[0]).toMatchObject({ id: o.id, status: 'open', until: o.until });
      expect(s.contracts.offers.length).toBeLessThanOrEqual(P.contracts.offers + 2);
      s = on(s, 'contracts');
      const fill = choices(s).find(x => x.id === `cc1u${idNum(c.id)}`);
      if (fill) { const g = s.gold; s = play(s, fill); expect(s.gold).toBe(g + o.price); filled = true; }
    }
    expect(filled).toBe(true);
    expect(s.roster.pens.some(x => x.id === c.id)).toBe(false);
    // past its last week it goes: a fresh buyer dealt now leaves at the end of week until
    const t = clone(s);
    const late: CaptiveOffer = { ...o, id: 'o951', status: 'open', until: t.week };
    t.contracts.offers = [late];
    t.week++;
    dealBoard(t, []);
    expect(t.contracts.offers.some(x => x.id === 'o951')).toBe(false);
    const keep = clone(s);
    keep.contracts.offers = [{ ...late, until: keep.week + 1 }];
    keep.week++;
    keep.base.buildings[OFFICE]!.jobs[0]!.workers = []; // the office deals nothing this week: the standing buyer stays
    dealBoard(keep, []);
    expect(keep.contracts.offers.map(x => x.id)).toEqual(['o951']);
    expect(keep.contracts.closed).not.toBe('');
  });
});

describe('D-0428: the upgrade to a thrall', () => {
  it('a free cell and the gold fee; keeps identity, stars, BASE skills with their XP, traits; Lv 1, 0 XP, a cell, Terror', () => {
    let s = yard();
    const c = pen(s, 3);
    c.skills.Cooking = { star: 3, level: 4, xp: 7 };
    c.pitSkill = 'Cooking';
    s.gold = 120;
    s = on(s, 'pens');
    expect(choices(s).some(x => x.cmd.t === 'enthrall')).toBe(false); // no Captive Quarters
    expect(renderScreen(s, choices(s))).toMatch(/build the Captive Quarters first/);
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 14);
    const poor = clone(s); poor.gold = P.captives.upgradeFee - 1;
    expect(choices(poor).some(x => x.cmd.t === 'enthrall')).toBe(false);
    const before = clone(s.roster.pens[0]!);
    const up = pick(s, x => x.cmd.t === 'enthrall');
    expect(up.id).toBe(`cup${idNum(c.id)}`);
    s = play(s, up);
    const t = s.roster.thralls[0]!;
    expect(s.roster.pens).toHaveLength(0);
    expect(t).toMatchObject({ id: before.id, name: before.name, star: before.star, thrall: true, level: 1, xp: 0 });
    expect(t.captive).toBeUndefined();
    expect(t.pitSkill).toBeUndefined();
    expect(t.skills).toEqual(before.skills);
    expect(t.traits).toEqual(before.traits);
    expect(t.roomAsk).toEqual(before.roomAsk);
    expect(s.base.buildings[QUARTERS]!.rooms.some(r => r.occupant === t.id)).toBe(true);
    expect(s.gold).toBe(120 - P.captives.upgradeFee);
    expect(s.tally.enthrall).toBe(1);
    // cells full: no upgrade
    const full = clone(s);
    full.base.buildings[QUARTERS]!.rooms = full.base.buildings[QUARTERS]!.rooms.slice(0, 1);
    pen(full);
    expect(choices(full).some(x => x.cmd.t === 'enthrall')).toBe(false);
  });
});

describe('D-0428: old saves', () => {
  /** A save as stage S0 to S3 wrote it: no pens, a met captive Stranger waiting as a thrall-to-be, no captive count on the board. */
  function oldSave(): { raw: string; save: GameState } {
    const s = newGame({ seed: 9 });
    const m = newMerc(s, { thrall: true, star: 2, dropLevel: 3 });
    s.roster.met.push(m);
    s.roster.tickets.push(newTicket(s, 'captive', 1, 2, 'quest'));
    const o = JSON.parse(JSON.stringify(s)) as Record<string, any>;
    delete o.roster.pens;
    delete o.contracts.taken.captive;
    // S4's first build: a Captive buyer with no last week
    o.contracts.week = s.week;
    o.contracts.offers = [{ id: 'o960', kind: 'captive', status: 'open', client: 'a spice merchant', text: 'x', skill: 'Cooking', level: 2, cond: null, price: 90 }];
    const raw = JSON.stringify(o);
    return { raw, save: JSON.parse(raw) as GameState };
  }

  it('a met captive Stranger becomes a captive, the pens start empty, the board gains its count; notes say so; twice is a no-op', () => {
    const { raw, save } = oldSave();
    expect(needsCaptiveMigration(save)).toBe(true);
    expect(needsThrallRename(save)).toBe(false);
    expect(migrationNotes(raw, save).some(n => /Captives are pen stock now \(D-0428\): 1 met captive Stranger waits as a captive/.test(n))).toBe(true);
    const up = upgradeSave(save);
    expect(up.roster.pens).toEqual([]);
    expect(up.roster.met[0]).toMatchObject({ captive: true, thrall: false });
    expect(up.contracts.taken.captive).toBe(0);
    expect(up.contracts.offers[0]).toMatchObject({ id: 'o960', until: save.contracts.week }); // D-0435: it ends as it was dealt
    expect(needsCaptiveMigration(up)).toBe(false);
    expect(JSON.stringify(upgradeSave(up))).toBe(JSON.stringify(up));
    expect((save.roster as unknown as Record<string, unknown>).pens).toBeUndefined(); // the input is not mutated
    // no pens yet: it can be sold or let go, not kept; the old captive Unknown still reveals (a captive)
    let s = on(up, 'unknowns');
    expect(choices(s).some(c => c.cmd.t === 'keep')).toBe(false);
    expect(choices(s).some(c => c.cmd.t === 'sell' && c.cmd.id === up.roster.met[0]!.id)).toBe(true);
    s = play(s, pick(s, c => c.cmd.t === 'reveal' && c.cmd.ticket !== 'all'));
    expect(s.roster.met.every(m => m.captive)).toBe(true);
    s.base.buildings[YARD] = makeBuilding(YARD, 9);
    s = play(s, pick(s, c => c.cmd.t === 'keep'));
    expect(s.roster.pens).toHaveLength(1);
  });

  it('a save with captives in the pens is not taken for the shipped shape (its `captive` keys sit beside `thrall`)', () => {
    const s = yard();
    pen(s); pen(s);
    s.roster.met.push(newMerc(s, { captive: true }));
    expect(needsThrallRename(s)).toBe(false);
    expect(needsCaptiveMigration(s)).toBe(false);
    expect(upgradeSave(s)).toBe(s);
  });
});

describe('D-0428: the text UI', () => {
  it('the pens screen opens from the base once the Yard stands and lists each captive, its price, its lesson and the actions; ids are unique', () => {
    const none = on(newGame({ seed: 4 }), 'base');
    none.screen = { name: 'base' };
    expect(choices(none).some(c => c.id === 'pens')).toBe(false);
    let s = yard(4);
    pit(s);
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 14);
    s.gold = 200;
    const c = pen(s, 2);
    expect(choices(s).some(x => x.id === 'pens')).toBe(true);
    s = play(s, pick(s, x => x.id === 'pens'));
    const ids = choices(s).map(x => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of ['cpt', 'cup', 'sell']) expect(ids.some(i => i.startsWith(p))).toBe(true);
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Pens 1\/4/);
    expect(text).toContain(`${c.name}`);
    expect(text).toMatch(new RegExp(`sells ${captivePrice(c)}g`));
    expect(text).toMatch(/lesson seats/);
  });

  it('D-0438 text parity: the CLI pens screen shows the buyers (who fills, who could train toward), each captive\'s buyer, the cells, fee and gold, the waiting Strangers and pensFull; the roster names the captives held', () => {
    let s = yard(4);
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 14);
    s.gold = 200;
    const a = pen(s, 2), b = pen(s, 2), others = [pen(s), pen(s)];
    a.skills.Cooking = { star: 2, level: 3, xp: 0 };
    b.skills.Cooking = { star: 2, level: 1, xp: 0 };
    for (const c of others) delete c.skills.Cooking;
    const o: CaptiveOffer = { id: 'o952', kind: 'captive', status: 'open', client: 'a spice merchant', text: 'a spice merchant wants a cook.', skill: 'Cooking', level: 3, cond: null, price: 400, until: s.week + 3 };
    s.contracts = { week: s.week, offers: [o], taken: { supply: 0, loan: 0, relic: 0, captive: 0, gold: 0 }, closed: '' };
    s.roster.met.push(newMerc(s, { captive: true, star: 1, dropLevel: 3 }));
    s = on(s, 'pens');
    const text = renderScreen(s, choices(s));
    expect(text).toContain(`Upgrade: ${s.base.buildings[QUARTERS]!.rooms.filter(r => !r.occupant).length}`);
    expect(text).toMatch(new RegExp(`fee ${P.captives.upgradeFee} gold \\(gold 200\\)`));
    expect(text).toContain('1. a spice merchant wants a cook. Fills it: ' + a.name + '.');
    expect(text).toContain(`Captive buyer: fills offer 1 (a spice merchant, 400g)`);
    expect(text).toContain(`Captive buyer: train Cooking to 3 by week ${o.until} for offer 1 (400g)`);
    expect(text).toMatch(/1 captive Stranger waiting on Unknowns\./); // the pens are full (4/4)
    expect(text).toMatch(/No free pen \(4\/4\)/);
    // with no captive filling it, the buyer's line names who could train toward it
    const t = clone(s);
    t.roster.pens = t.roster.pens.filter(c => c.id !== a.id);
    expect(renderScreen(t, choices(t))).toContain(`Train toward it at the ${PIT} by week ${o.until}: ${b.name}.`);
    s.screen = { name: 'roster', from: 'base' };
    expect(renderScreen(s, choices(s))).toMatch(/4 captives in the pens/);
  });
});

describe('D-0428: a captive\'s card opens from the pens (ui-ai.md Pens)', () => {
  it('each captive on pens lists cpo<id> opening screen merc; the CLI card shows its status and BASE skills, with no merc choices', () => {
    let s = yard();
    const c = pen(s, 2);
    s = on(s, 'pens');
    const open = choices(s).find(x => x.id === `cpo${idNum(c.id)}`)!;
    expect(open.cmd).toEqual({ t: 'open', screen: 'merc', id: c.id });
    s = play(s, open);
    expect(s.screen).toMatchObject({ name: 'merc', id: c.id });
    const ids = choices(s).map(x => x.id);
    expect(ids).toContain('back');
    expect(ids.some(id => id === 'lv' || id === 'dm' || id.startsWith('rel'))).toBe(false);
    const text = renderScreen(s, choices(s));
    expect(text).toContain(`${c.name} `);
    expect(text).toMatch(new RegExp(`Captive .* sells ${captivePrice(c)}g`));
    expect(text).toMatch(/Skills \(BASE levels\)/);
    const card = text.slice(text.indexOf(`${c.name} `), text.indexOf('\n\n', text.indexOf(`${c.name} `)));
    expect(card).toMatch(/Traits: /);
    expect(card).not.toMatch(/wage|Morale|Terror|Lv \d+ ·|XP \d/);
    expect(text).not.toContain('(gone)');
  });
});
