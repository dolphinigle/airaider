// D-0428, FT-109: captives are free stock in the pens that the Broker's Hall trains (test/captive-rework.test.ts); fully trained they sell at
// the Captive Market at their whole price or fill a side quest, or the Training Pit converts them (test/convert.test.ts). Captive Unknowns only
// once the pens stand; no captive ever holds a Job (a met captive Stranger becomes a captive).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { ALL_SKILLS, COMMON_SKILLS, GENDERS, JOBS, RACES, type SkillName } from '../src/engine/data';
import { canWork, claimRungs, housingCap, makeBuilding, rung, rungFor } from '../src/engine/base';
import { BROKER } from '../src/engine/contracts';
import { teachable } from '../src/engine/base';
import {
  PIT, YARD, unitStar, bestBase, captivePrice, drawKind, newMerc, newTicket, penCap, sellables, starPrice, ticketKinds, trainNeed,
} from '../src/engine/roster';
import { makeBoard } from '../src/engine/quest';
import { idleUnits, resolveWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import { clone, idNum } from '../src/engine/util';
import type { CaptiveRequest, Choice, GameEvent, GameState, Merc } from '../src/engine/types';
import { questDrops } from '../src/engine/quest/board';

const QUARTERS = 'Prison', OFFICE = 'Contracts Office';
const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error('no such choice'); return c; };
const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const on = (s: GameState, name: GameState['screen']['name'], id?: string): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, ...(id ? { id } : {}), from: 'base' }; return x; };
const text0 = (s: GameState): string => renderScreen(s, choices(s));
const week = (s: GameState): { s: GameState; ev: GameEvent[] } => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, [], ev); return { s: c, ev }; };

/** A base with the Captive Yard (the pens) built. */
function yard(seed = 5): GameState {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' };
  s.base.buildings[YARD] = makeBuilding(YARD);
  s.base.buildings.Prison ??= makeBuilding('Prison'); // D-1063: the pens are the Prison's
  s.base.buildings['Captive Market'] ??= makeBuilding('Captive Market'); // D-1068: captives sell, and Captive buyers come, once it stands
  return s;
}
/** A captive put straight into the pens (the reveal and keep path has its own test); `star` above 1: a Guaranteed Smithing lean at it (D-0466). */
function pen(s: GameState, star = 1, dropLevel = 3): Merc {
  const c = newMerc(s, { captive: true, leans: star > 1 ? [{ group: 'Skill', name: 'Smithing', star, strength: 'guaranteed' }] : [], dropLevel });
  s.roster.pens.push(c);
  return c;
}
/** The Training Pit with a Trainer (mercs[0], Intimidation 4) at work. */
function pit(s: GameState): Merc {
  s.base.buildings[PIT] = makeBuilding(PIT);
  const t = s.roster.mercs[0]!;
  t.skills.Intimidation = { star: 3, level: 4, xp: 0 };
  t.level = 6; t.morale = 1e9; t.moraleLevel = 6;
  return t;
}

describe('D-0428: the pens and the gate on captive Unknowns', () => {
  it('no pens: no captive Unknown is dealt (quest drops, the Market, a free Unknown), and a captive rung pays a recruit Unknown', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings.Market = makeBuilding('Market');
    expect(ticketKinds(s)).not.toContain('captive');
    for (let i = 0; i < 40; i++) {
      expect(drawKind(s)).not.toBe('captive');
      // D-1138: the Market sells goods only (no Unknowns), so it deals no captive either
      for (const q of makeBoard(s)) for (const d of questDrops(q)) if (d.kind === 'ticket') expect(d.ticket.kind).not.toBe('captive');
    }
    const k = Array.from({ length: 24 }, (_, i) => i).find(i => rung(i).kind === 'captive')!; // D-1028: the first captive prize is a recruit, so the second
    expect(rungFor(s, k)).toMatchObject({ kind: 'recruit', star: rung(k).star }); // D-0426 item 4: a prize keeps its star
    const t = clone(s);
    t.base.prestige.rungs = k; t.base.prestige.held = rung(k).at; t.events.tiersDone = 99; // point 1604: paid at once
    claimRungs(t, []);
    // D-1178: a ladder box's contents may hold a relic Unknown (relic tickets deal from week 1), so the prize is the last non-relic one
    expect(t.roster.tickets.filter(x => x.kind !== 'relic').at(-1)).toMatchObject({ kind: 'recruit', from: 'prestige' });
    const y = clone(t); y.base.buildings.Prison = makeBuilding('Prison'); // D-1063: the pens are the Prison's
    expect(rungFor(y, k).kind).toBe('captive');
  });

  it('pens: captive Unknowns are dealt; the cap is 4 at the Prison\'s tier 1, +4 a tier (D-1063)', () => {
    const s = yard(3);
    s.base.buildings.Market = makeBuilding('Market');
    expect(ticketKinds(s)).toContain('captive');
    const kinds = new Set<string>();
    for (let i = 0; i < 600; i++) kinds.add(drawKind(s)); // D-1138: the stall sells no Unknowns now; a free Unknown's kind draw deals the captive
    expect(kinds.has('captive')).toBe(true);
    expect(penCap(s)).toBe(P.captives.pens);
    s.base.buildings.Prison!.tier = 2;
    expect(penCap(s)).toBe(P.captives.pens); // D-1103 point 1238: the tier adds no pens, another Prison does
    expect(penCap(newGame({ seed: 3 }))).toBe(0);
  });

  it('a met captive is kept into a free pen or let go, never sold (D-1103 point 1684); full pens list no keep and say why', () => {
    let s = on(yard(), 'unknowns');
    s.roster.tickets.push(newTicket(s, 'captive', 1, 4, 'quest'));
    s = play(s, pick(s, c => c.cmd.t === 'reveal'));
    const m = s.roster.met[0]!;
    expect(m.captive).toBe(true);
    expect(m.thrall).toBe(false);
    expect(sellables(s).some(x => x.id === m.id)).toBe(false);
    expect(choices(s).some(c => c.cmd.t === 'pass' && c.cmd.unit === m.id)).toBe(true);
    expect(choices(s).some(c => c.cmd.t === 'sell' && c.cmd.id === m.id)).toBe(false);
    expect(choices(s).some(c => c.cmd.t === 'hire')).toBe(false);
    const full = clone(s);
    for (let i = 0; i < penCap(full); i++) pen(full);
    expect(choices(full).some(c => c.cmd.t === 'keep')).toBe(false);
    expect(choices(full).some(c => c.cmd.t === 'pass' && c.cmd.unit === m.id)).toBe(true);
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
    expect(JOBS[PIT]!.map(j => j.name)).toEqual(['Trainer']); // D-1096 point 22: no Trainee Job
    expect(JOBS['Torture Chamber']!.find(j => j.name === 'Thrall master')!.who).toBe('merc');
    s.base.buildings.Colosseum = makeBuilding('Colosseum');
    pit(s);
    for (const sc of [on(s, 'jobs'), on(s, 'building', 'Colosseum'), on(s, 'building', PIT)]) {
      expect(choices(sc).filter(x => x.cmd.t === 'assign').some(x => (x.cmd as { unit: string }).unit === c.id)).toBe(false);
    }
  });
});

describe('the Training Pit trains no captive (FT-109, D-1103 point 1661)', () => {
  it('a captive learns nothing at the Pit, Obedience included: it is the Broker\'s Hall\'s work; its conversions stay', () => {
    const s = yard(), t = pit(s), c = pen(s, 2);
    c.skills.Cooking = { star: 3, level: 1, xp: 0 };
    t.skills.Cooking = { star: 3, level: 5, xp: 0 };
    expect(c.obedience).toBe(0);
    expect(teachable(c, t, PIT)).toEqual([]);
    const x = on(s, 'pens', c.id);
    expect(choices(x).some(ch => ch.cmd.t === 'lesson' && ch.cmd.student === c.id && !(ch.cmd as { convert?: string }).convert)).toBe(false);
    expect(choices(x).some(ch => ch.id === `pp${idNum(c.id)}t${idNum(t.id)}th`)).toBe(true);
  });
});

describe('the captive price (FT-109; captives.md "The rework" items 1, 2, 5)', () => {
  it('its star\'s price alone; fully trained it sells whole from the pens at the Captive Market', () => {
    let s = yard();
    const c = pen(s, 2.5, 6);
    expect(captivePrice(c)).toBe(starPrice(unitStar(c)));
    c.skills.Smithing = { ...c.skills.Smithing!, level: 7, xp: 3 };
    expect(captivePrice(c)).toBe(starPrice(unitStar(c))); // levels and XP count nothing
    expect(bestBase(c)).toBe(7);
    s = on(s, 'pens');
    expect(choices(s).some(x => x.cmd.t === 'sell' && x.cmd.id === c.id)).toBe(false); // not trained
    s.roster.pens[0]!.obedience = trainNeed(c);
    const sell = pick(s, x => x.cmd.t === 'sell' && x.cmd.id === c.id);
    expect(sell.id).toBe(`sell${idNum(c.id)}`);
    const g = s.gold, t = play(s, sell);
    expect(t.gold).toBe(g + captivePrice(c));
    expect(t.roster.pens).toHaveLength(0);
  });
});

// D-0857: the instant upgrade (a free cell and a gold fee) is gone; the Warden breaks a captive into a thrall: test/ward.test.ts

describe('D-0428: the text UI', () => {
  it('the pens screen opens from the base once the Yard stands and lists each captive, its price, its lesson and the actions; ids are unique', () => {
    const none = on(newGame({ seed: 4 }), 'base');
    none.screen = { name: 'base' };
    expect(choices(none).some(c => c.id === 'pens')).toBe(false);
    let s = yard(4);
    pit(s);
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
    s.gold = 200;
    const c = pen(s, 2);
    expect(choices(s).some(x => x.id === 'pens')).toBe(true);
    s = play(s, pick(s, x => x.id === 'pens'));
    const ids = choices(s).map(x => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.some(i => i.startsWith('pn'))).toBe(true); // FT-109: no sell before it is trained, no mark before the Broker's Hall
    expect(ids).toContain(`pp${idNum(c.id)}t${idNum(s.roster.mercs[0]!.id)}th`); // D-1244: the conversion is a Pit lesson of its own, no upgrade
    expect(text0({ ...s, screen: { name: 'pit', from: 'base' } })).toMatch(/Make a captive a thrall or a merc here/); // the Pit's own screen (2026-12-17)
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Pens 1\/4/);
    expect(text).toContain(`${c.name}`);
    expect(text).toMatch(new RegExp(`worth ${captivePrice(c)}g`));
    expect(text0({ ...s, screen: { name: "pit", from: "base" } })).toMatch(/Trainer places/); // the Pit's bench: its own screen (2026-12-17)
  });

  it('D-0438 text parity: the CLI pens screen shows the Broker\'s Hall\'s queue and what its side quests want of each captive, the waiting Strangers and pensFull; the roster names the captives held', () => {
    let s = yard(4);
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
    s.base.buildings[BROKER] = makeBuilding(BROKER);
    s.gold = 200;
    const a = pen(s, 2), b = pen(s, 2), others = [pen(s), pen(s)];
    a.skills.Cooking = { star: 2, level: 3, xp: 0 }; a.obedience = trainNeed(a); // FT-109: a side quest asks a fully trained captive
    b.skills.Cooking = { star: 2, level: 1, xp: 0 };
    for (const c of others) delete c.skills.Cooking;
    const r: CaptiveRequest = { id: 'br952', kind: 'captive', status: 'open', harder: false, skill: 'Cooking', star: 2, trait: null, bonus: 26, until: s.week + 3, client: 'a spice merchant', text: 'a spice merchant wants a cook.' };
    s.broker = { requests: [r], first: [], taken: { captive: 0, gold: 0 } };
    s.roster.met.push(newMerc(s, { captive: true, dropLevel: 3 }));
    s = on(s, 'pens');
    const text = renderScreen(s, choices(s));
    expect(text).toContain(`${a.name}: fills side quest 1 (a spice merchant, `);
    expect(text).toContain(`${b.name}: fits side quest 1 once trained (a spice merchant, `);
    expect(text).toMatch(/Broker's Hall: the Handlers' work/); // the queue
    expect(text).toMatch(/1 captive Stranger waiting on Unknowns\./); // the pens are full (4/4)
    expect(text).toMatch(/No free pen \(4\/4\)/);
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
    expect(text).toMatch(new RegExp(`Captive .* worth ${captivePrice(c)}g`));
    expect(text).toMatch(/Skills \(BASE levels\)/);
    const card = text.slice(text.indexOf(`${c.name} `), text.indexOf('\n\n', text.indexOf(`${c.name} `)));
    expect(card).toMatch(/Traits: /);
    expect(card).not.toMatch(/wage|Morale|Terror|XP \d/);
    expect(text).not.toContain('(gone)');
  });
});

describe('the read helpers both UIs show (housing cap)', () => {
  it('housingCap is the step\'s room or cell maximum (0 unbuilt)', () => {
    const s = yard();
    delete s.base.buildings[QUARTERS]; // yard() builds the Prison for its pens (D-1063)
    expect(housingCap(s, QUARTERS)).toBe(0);
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
    expect(housingCap(s, QUARTERS)).toBe(P.base.housing.beds * P.base.housing.band); // a built step-1 building: the step-1 band (D-1200)
    expect(housingCap(s, 'Dormitory')).toBe(P.base.housing.beds * P.base.housing.band);
    expect(housingCap(s, QUARTERS)).toBeGreaterThanOrEqual(s.base.buildings[QUARTERS]!.rooms.length);
  });
});
