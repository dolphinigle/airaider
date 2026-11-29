// D-0857, D-0859: the Captive Yard's Warden breaks a captive into a thrall (Intimidation) or wins it over into a merc
// (Negotiation): Resistance from the Forge's need table by star (x1.5 to win over), weeks = 1 + 6.25 x (1 - share) (D-0902), refused under
// a share of 0.2; the pair locks while it runs and an unlock resets the progress; converting needs a free cell or room; a thrall
// goes back to the pens for free.
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { WARD_NODE, makeBuilding } from '../src/engine/base';
import {
  YARD, findCaptive, isLocked, lockText, newMerc, resistance, sellables, unitStar, wage, wardForecast, wardLines, wardOf, wardWeeks, wardenOf,
} from '../src/engine/roster';
import { resolveWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import { HABITS, autoPick } from '../src/cli/policy';
import { clone, idNum } from '../src/engine/util';
import type { Choice, Command, GameEvent, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Prison';
const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error(`no such choice among ${choices(s).map(x => x.id).join(' ')}`); return c; };
const play = (s: GameState, c: Choice | Command): GameState => { const r = step(s, 'cmd' in c ? c.cmd : c); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const on = (s: GameState, name: GameState['screen']['name'], id?: string): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, ...(id ? { id } : {}), from: 'base' }; return x; };
const week = (s: GameState, away: string[] = []): { s: GameState; ev: GameEvent[] } => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, away, ev); return { s: c, ev }; };

/** A base with the Captive Yard and its Interrogation Room bought, Prison with free cells, a Warden (mercs[0]) at
 *  Intimidation and Negotiation `lv` in the place, and one captive of `star` in the pens. */
function yard(star = 2, lv = 6, seed = 5): { s: GameState; w: Merc; c: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' }; s.gold = 500;
  const y = makeBuilding(YARD, 9);
  y.nodes[WARD_NODE] = 1; y.jobs[0]!.slots = 1;
  s.base.buildings[YARD] = y;
  s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 14);
  const w = s.roster.mercs[0]!;
  w.skills.Intimidation = { star: 3, level: lv, xp: 0 };
  w.skills.Negotiation = { star: 3, level: lv, xp: 0 };
  w.level = 10; w.morale = 1e9; w.moraleLevel = 10;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== w.id);
  y.jobs[0]!.workers = [w.id];
  const c = newMerc(s, { captive: true, leans: star > 1 ? [{ group: 'Skill', name: 'Smithing', star, strength: 'guaranteed' }] : [], dropLevel: 3 });
  for (const k of Object.values(c.skills)) if (k!.star > star) k!.star = star;
  s.roster.pens.push(c);
  return { s, w, c };
}
const seat = (s: GameState, c: Merc, order: 'break' | 'win'): Choice => pick(s, x => x.cmd.t === 'ward' && x.cmd.unit === c.id && x.cmd.order === order);

describe('D-0857 point 4: the weeks a share takes', () => {
  it('share 1 (or more) takes 1 week; 0.2 takes 6 (D-0902); under 0.2 is refused; linear between', () => {
    expect(wardWeeks(1)).toBe(1);
    expect(wardWeeks(1.7)).toBe(1);
    expect(wardWeeks(0.2)).toBeCloseTo(6, 9);
    expect(wardWeeks(0.8)).toBeCloseTo(2.25, 9);
    expect(wardWeeks(0.19)).toBeNull();
    expect(P.captives).toMatchObject({ slope: 6.25, minShare: 0.2, winOverMult: 1.5 });
  });
  it('Resistance is P.captives.resistance (the old Forge need) by the captive\'s star, x winOverMult to win over; the refusal names the work needed', () => {
    const { s, w, c } = yard(5, 1);
    expect(unitStar(c)).toBe(5);
    expect(resistance(c, 'break')).toBe(P.captives.resistance[4]);
    expect(resistance(c, 'win')).toBeCloseTo(P.captives.resistance[4]! * 1.5, 1);
    const f = wardForecast(s, c, 'win', w);
    expect(f.left).toBeNull();
    expect(f.refused).toBe(`too strong for this worker: needs work ${Math.round(resistance(c, 'win') * 0.2 * 10) / 10}`);
    expect(choices(s).some(x => x.cmd.t === 'ward' && x.cmd.unit === c.id && x.cmd.order === 'win')).toBe(false);
    expect(renderScreen(s, choices(s))).toContain(f.refused);
  });
});

describe('D-0857: seating, progress and converting', () => {
  it('break: a forecast before the click; progress each worked week; converts into a cell as a thrall keeping skills, Obedience and traits (D-1096 point 33); its level its top skill', () => {
    let { s, w, c } = yard(2, 6);
    const ch = seat(s, c, 'break');
    expect(ch.id).toBe(`bk${idNum(c.id)}`);
    const f = wardForecast(s, c, 'break', w);
    expect(ch.label).toContain(`about ${f.left} week`);
    const before = clone(c);
    s = play(s, ch);
    expect(wardOf(s)).toMatchObject({ captive: c.id, warden: w.id, order: 'break', progress: 0 });
    let weeks = 0;
    while (findCaptive(s, c.id) && weeks < 20) { s = week(s).s; s.phase = 'plan'; weeks++; }
    expect(weeks).toBe(f.left);
    const t = s.roster.thralls.find(x => x.id === c.id)!;
    expect(t).toMatchObject({ name: before.name, thrall: true, level: Math.max(1, ...Object.values(before.skills).map(k => k!.level)), skills: before.skills, traits: before.traits, obedience: before.obedience });
    expect(t.captive).toBeUndefined();
    expect(s.base.buildings[QUARTERS]!.rooms.some(r => r.occupant === t.id)).toBe(true);
    expect(wardOf(s)).toBeNull();
    expect(wardenOf(s)?.id).toBe(w.id); // the Warden stays in its Job, unlocked
    expect(isLocked(s, w.id)).toBe(false);
    expect(s.tally.enthrall).toBe(1);
  });

  it.skip('win over makes a Lv 1 merc in a Dormitory room with a wage and a room slot Type', () => {
    let { s, c } = yard(1, 8);
    s = play(s, seat(s, c, 'win'));
    for (let i = 0; i < 20 && findCaptive(s, c.id); i++) { s = week(s).s; s.phase = 'plan'; }
    const m = s.roster.mercs.find(x => x.id === c.id)!;
    expect(m).toMatchObject({ thrall: false, level: 1 });
    expect(m.captive).toBeUndefined();
    expect(wage(m)).toBeGreaterThan(0);
    expect(P.slots.wantTypes.merc).toContain(m.relicType); // D-1179: a merc's wanted relic Type, dealt again on winning over
    expect(s.base.buildings.Dormitory!.rooms.some(r => r.occupant === m.id)).toBe(true);
    expect(s.tally.winOver).toBe(1);
  });

  it.skip('no free cell: the done captive waits in the place, still locked, progress kept full, and End week warns', () => {
    let { s, w, c } = yard(1, 10);
    const q = s.base.buildings[QUARTERS]!;
    q.rooms = q.rooms.map(r => ({ ...r, occupant: 'x' })); // every cell taken
    for (const r of q.rooms) { const t = newMerc(s, { thrall: true }); r.occupant = t.id; s.roster.thralls.push(t); }
    s = play(s, seat(s, c, 'break'));
    const r = week(s);
    s = r.s; s.phase = 'plan';
    expect(findCaptive(s, c.id)).toBeDefined();
    expect(wardOf(s)?.progress).toBe(1);
    expect(isLocked(s, w.id) && isLocked(s, c.id)).toBe(true);
    expect(r.ev.some(e => e.t === 'info' && /waits in the Captive place: no free cell/.test(e.text))).toBe(true);
    expect(renderScreen(on(s, 'weekplan'), choices(on(s, 'weekplan')))).toMatch(/waits in the Captive place: no free cell/);
    // a cell frees: it converts at the next End week
    s.roster.thralls.pop(); q.rooms[q.rooms.length - 1]!.occupant = null;
    s = week(s).s;
    expect(s.roster.thralls.some(t => t.id === c.id)).toBe(true);
  });
});

describe('D-0859: the lock and the unlock', () => {
  it('while locked the Warden takes no other Job, squad place, loan or lesson; the captive does not sell; nothing unassigns it', () => {
    let { s, w, c } = yard(2, 6);
    s = play(s, seat(s, c, 'break'));
    for (const name of ['base', 'jobs', 'board', 'pens'] as const) {
      const at = on(s, name);
      for (const x of choices(at)) {
        const cmd = x.cmd as { t: string; unit?: string; id?: string; student?: string };
        if (cmd.t === 'assign' || cmd.t === 'unassign' || cmd.t === 'squad' || cmd.t === 'lesson') expect(cmd.unit ?? cmd.student).not.toBe(w.id);
        if (cmd.t === 'sell') expect(cmd.id).not.toBe(c.id);
      }
    }
    expect(sellables(s).some(x => x.id === c.id)).toBe(false);
    expect(lockText(s, w.id)).toMatch(new RegExp(`^locked: breaking ${c.name}, 0 of \\d+ weeks$`));
    const roster = on(s, 'roster');
    expect(renderScreen(roster, choices(roster))).toContain(`LOCKED: breaking ${c.name}`);
  });

  it.skip('unlock (on either screen) warns with the weeks lost, frees both and resets the progress to 0', () => {
    let { s, w, c } = yard(3, 5);
    s = play(s, seat(s, c, 'break'));
    s = week(s).s; s.phase = 'plan';
    s = week(s).s; s.phase = 'plan';
    expect(wardOf(s)?.weeks).toBe(2);
    const y = on(s, 'building', YARD), ulk = pick(y, x => x.id === 'ulk');
    expect(ulk.label).toMatch(/^Unlock .*: loses 2 of \d+ weeks/);
    expect(pick(s, x => x.id === 'ulk').cmd).toEqual({ t: 'unward' });
    s = play(s, ulk);
    expect(wardOf(s)).toBeNull();
    expect(isLocked(s, w.id) || isLocked(s, c.id)).toBe(false);
    // re-seated, it starts over
    s = on(s, 'pens');
    s = play(s, seat(s, c, 'break'));
    expect(wardOf(s)).toMatchObject({ order: 'break', progress: 0, weeks: 0 });
  });

  it('the Warden cannot be seated while on the quest squad; a Warden dismissed (or dead) ends the pair and the progress', () => {
    let { s, w, c } = yard(3, 5);
    const away = clone(s);
    away.quest.plan.squad = [w.id];
    expect(choices(away).some(x => x.cmd.t === 'ward')).toBe(false);
    expect(wardLines(away).join(' ')).toMatch(/is in the quest squad/);
    s = play(s, seat(s, c, 'break'));
    s = week(s).s; s.phase = 'plan';
    s = on(s, 'merc', w.id);
    s = play(s, pick(s, x => x.id === 'dm'));
    expect(wardOf(s)).toBeNull();
    expect(findCaptive(s, c.id)).toBeDefined();
    expect(s.roster.ward).toBeNull();
  });
});

describe('D-0857 point 1: a thrall back to the pens', () => {
  it('free and at once with a free pen: a captive again, keeps skills, traits and its level (its top skill); its cell and cell relic freed', () => {
    let { s } = yard(2, 6);
    const t = newMerc(s, { thrall: true });
    t.level = Math.max(...Object.values(t.skills).map(k => k!.level));
    s.roster.thralls.push(t);
    const q = s.base.buildings[QUARTERS]!;
    q.rooms[0]!.occupant = t.id;
    s.roster.relics.push({ id: 'r1', name: 'Old Chain', type: 'Metalwork', star: 2, value: 0, qualities: [], holder: t.id, given: 0, text: '' });
    const skills = clone(t.skills), traits = clone(t.traits);
    const card = on(s, 'merc', t.id), b = pick(card, x => x.cmd.t === 'toPens');
    expect(b.id).toBe(`pb${idNum(t.id)}`);
    expect(pick(s, x => x.id === `pb${idNum(t.id)}`).cmd).toEqual({ t: 'toPens', unit: t.id });
    s = play(s, b);
    const c = findCaptive(s, t.id)!;
    expect(c).toMatchObject({ captive: true, thrall: false, level: t.level, skills, traits });
    expect(c.obedience).toMatchObject({ level: 1 }); // a thrall without one gains a fresh Obedience (D-1096: a captive's cap)
    expect(s.roster.thralls.some(x => x.id === t.id)).toBe(false);
    expect(s.base.buildings[QUARTERS]!.rooms[0]!.occupant).toBeNull();
    expect(s.roster.relics.find(r => r.id === 'r1')!.holder).toBeNull(); // D-1179: its relic back to the stock
    // full pens: not listed
    const full = clone(s);
    while (full.roster.pens.length < 4) full.roster.pens.push(newMerc(full, { captive: true }));
    full.roster.thralls.push(newMerc(full, { thrall: true }));
    expect(choices(full).some(x => x.cmd.t === 'toPens')).toBe(false);
  });
});

describe('D-0857: the auto-player', () => {
  it.skip('seats the captive it converts soon, and keeps the locked Warden at home through the week', () => {
    const { s, w, c } = yard(1, 8);
    s.screen = { name: 'base' };
    w.battle = []; // a home hand, not a fighter the quest needs (D-0857: the auto-player never locks one)
    let x = s, seated: Command | null = null;
    for (let i = 0; i < 150 && !seated; i++) {
      const ch = autoPick(x, choices(x));
      if (!ch || ch.cmd.t === 'endWeek') break;
      x = play(x, ch);
      if (ch.cmd.t === 'ward') seated = ch.cmd;
    }
    expect(seated).toMatchObject({ t: 'ward', unit: c.id });
    expect(wardOf(x)?.captive).toBe(c.id);
    expect(HABITS.wardWeeks).toBeGreaterThan(0);
    // the rest of the week never moves the Warden
    for (let i = 0; i < 150; i++) {
      const ch = autoPick(x, choices(x));
      if (!ch || ch.cmd.t === 'endWeek') break;
      x = play(x, ch);
    }
    expect(wardenOf(x)?.id).toBe(wardOf(x)?.warden);
    expect(x.quest.plan.squad).not.toContain(wardOf(x)!.warden);
    void w;
  });
});
