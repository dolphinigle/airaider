// D-1244 (D-1103 point 1056): thralls lose Obedience; Obedience caps no skill on anyone and is the ask of every captive request; the
// Training Pit teaches thralls' (and captives') held skills like the Training Ground, its Trainer seat any-hand; captives and thralls never
// learn Intimidation at the Pit, though a skill XP item still raises it; Control shows on the top bar once the company holds a thrall.
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { canWork, controlView, lessonStatus, learnable, makeBuilding, teachable } from '../src/engine/base';
import { BROKER, captiveWants, requestMatches, requestNear, requestShort } from '../src/engine/contracts';
import { saleMatches } from '../src/engine/contracts';
import { giveItem, itemKey, itemTargets } from '../src/engine/inventory';
import { OBEDIENCE, PIT, newMerc, skillCap, skillXpTo, trainedLevel } from '../src/engine/roster';
import { header } from '../src/cli/screen';
import { JOBS } from '../src/engine/data';
import { resolveWeek } from '../src/engine/week';
import { clone, idNum } from '../src/engine/util';
import type { CaptiveOffer, CaptiveRequest, Choice, GameEvent, GameState, Item, Merc } from '../src/engine/types';

const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error(`no such choice among ${choices(s).map(x => x.id).join(' ')}`); return c; };
const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const week = (s: GameState): { s: GameState; ev: GameEvent[] } => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, [], ev); c.phase = 'plan'; return { s: c, ev }; };

/** The pens (the Prison) and the Training Pit with a Trainer (mercs[0]) holding no Intimidation but Cooking 6; a thrall and a captive, each with Cooking 1. */
function base(seed = 5): { s: GameState; t: Merc; th: Merc; c: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' };
  s.base.buildings.Prison = makeBuilding('Prison');
  s.base.buildings[PIT] = makeBuilding(PIT);
  const t = s.roster.mercs[0]!;
  delete t.skills.Intimidation;
  t.skills.Cooking = { star: 3, level: 6, xp: 0 };
  t.morale = 1e9; t.moraleLevel = 10;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
  const th = newMerc(s, { thrall: true });
  th.skills.Cooking = { star: 3, level: 1, xp: 0 }; th.morale = 1e9; th.moraleLevel = 10;
  s.roster.thralls.push(th);
  s.base.buildings.Prison!.rooms[0]!.occupant = th.id;
  const c = newMerc(s, { captive: true, dropLevel: 3 });
  c.skills.Cooking = { star: 3, level: 1, xp: 0 };
  s.roster.pens.push(c);
  return { s, t, th, c };
}

describe('D-1244: no Obedience on mercs or thralls, and it caps nothing', () => {
  it('a new game\'s units hold no Obedience; a fresh captive holds Obedience Lv 1; a new thrall none', () => {
    const s = newGame({ seed: 3 });
    for (const m of [...s.roster.mercs, ...s.roster.thralls]) expect(m.obedience).toBeUndefined();
    expect(newMerc(s, { thrall: true }).obedience).toBeUndefined();
    expect(newMerc(s, { captive: true }).obedience).toMatchObject({ level: 1 });
  });

  it('a thrall\'s skills are held by Terror alone; an old save\'s leftover Obedience on a thrall is ignored (no cap, no lesson)', () => {
    const { th } = base();
    th.obedience = { star: 2, level: 1, xp: 0 }; // an old save's leftover
    th.skills.Cooking = { star: 3, level: 5, xp: 0 };
    expect(trainedLevel(th, 'Cooking')).toBe(5);
    expect(skillCap(th, 'Cooking')).toBeGreaterThan(1);
    expect(learnable(th, PIT)).not.toContain(OBEDIENCE);
  });

  it('a captive\'s Obedience caps none of its skills', () => {
    const { c } = base();
    c.skills.Cooking = { star: 3, level: 7, xp: 0 };
    expect(c.obedience!.level).toBe(1);
    expect(trainedLevel(c, 'Cooking')).toBe(7);
    expect(skillCap(c, 'Cooking')).toBe(P.roster.topLevel); // point 1319
  });
});

describe('D-1244: the Training Pit teaches like the Training Ground', () => {
  it('its Trainer seat is any-hand: a merc without Intimidation takes it and teaches the skills it is better at', () => {
    const { s, t, th } = base();
    expect(JOBS[PIT]![0]!.anyHand).toBe(true);
    expect(canWork(t, JOBS[PIT]![0]!)).toBe(true);
    expect(teachable(th, t, PIT)).toEqual(['Cooking']);
    const x = play(s, pick(s, ch => ch.id === `pn${idNum(th.id)}`));
    const ch = pick(x, ch => ch.cmd.t === 'lesson' && ch.cmd.student === th.id && ch.cmd.skill === 'Cooking' && ch.cmd.target === 6);
    expect(ch.id).toMatch(new RegExp(`^pp${idNum(th.id)}t${idNum(t.id)}k\\d+l6$`));
    const y = play(x, ch);
    expect(lessonStatus(y, y.base.lessons![0]!).teaching).toBe(true);
    const r = week(y); // the lesson's XP lands (Terror, short here with no Thrall master, then holds the level: the thrall's one cap)
    expect(r.ev.some(e => e.t === 'skillXp' && e.unit === th.id && e.skill === 'Cooking' && e.why === 'pit' && e.gained > 0)).toBe(true);
  });

  it('a thrall never learns Obedience or Intimidation at the Pit (the Trainer\'s Intimidation notwithstanding); a captive learns Obedience and its skills, never Intimidation', () => {
    const { t, th, c } = base();
    t.skills.Intimidation = { star: 3, level: 6, xp: 0 };
    th.skills.Intimidation = { star: 3, level: 1, xp: 0 };
    c.skills.Intimidation = { star: 3, level: 1, xp: 0 };
    expect(teachable(th, t, PIT)).toEqual(['Cooking']);
    expect(teachable(c, t, PIT)).toEqual([OBEDIENCE, 'Cooking']);
  });

  it('a captive takes skill lessons at the Pit too (the Broker\'s Hall route)', () => {
    const { s, t, c } = base();
    const x = play(s, pick(s, ch => ch.id === `pn${idNum(c.id)}`));
    expect(choices(x).some(ch => ch.cmd.t === 'lesson' && ch.cmd.student === c.id && ch.cmd.trainer === t.id && ch.cmd.skill === 'Cooking')).toBe(true);
  });
});

describe('D-1244: a skill XP item still raises a captive\'s and a thrall\'s Intimidation (the designer: "skil xp items*")', () => {
  it('its targets list both units\' Intimidation, and a use raises it', () => {
    for (const who of ['captive', 'thrall'] as const) {
      const b = base(), s = b.s, u = who === 'captive' ? b.c : b.th;
      u.skills.Intimidation = { star: 3, level: 1, xp: 0 };
      s.base.buildings[P.inventory.building] = makeBuilding(P.inventory.building);
      const it: Item = { kind: 'skillXp', form: 'specific', star: 3, skill: 'Intimidation' };
      giveItem(s, it);
      const key = itemKey(it), at = { ...s, screen: { name: 'inventory' as const, id: key, from: 'base' as const } };
      const tg = itemTargets(at, key).find(x => x.target.unit === u.id);
      expect(tg?.ok, `${who}: ${tg?.why}`).toBe(true);
      const c = choices(at).find(x => x.cmd.t === 'useItem' && (x.cmd as { unit?: string }).unit === u.id)!;
      const r = step(at, c.cmd);
      expect(r.events.some(e => e.t === 'error')).toBe(false);
      const after = [...r.state.roster.pens, ...r.state.roster.thralls].find(x => x.id === u.id)!;
      expect(after.skills.Intimidation!.level, who).toBeGreaterThan(1);
    }
  });
});

describe('D-1244: every captive request asks Obedience at its level ("just make every captive request require a certain level of obedience")', () => {
  it('the Broker\'s Hall: a captive with the skill but Obedience below the level does not fill it, is near, and its fill is refused with the reason', () => {
    const { s, c } = base();
    s.base.buildings[BROKER] = makeBuilding(BROKER);
    c.skills.Cooking = { star: 3, level: 3, xp: 0 };
    const r: CaptiveRequest = { id: 'br1', kind: 'captive', status: 'open', difficulty: 'easy', level: 3, asks: [{ skill: 'Cooking', level: 3 }], trait: null, askXp: 2 * skillXpTo(3), budget: 40, weeks: 2, until: s.week + 3, pay: { gold: 20, drops: [] }, client: 'a cook', text: '' };
    s.broker = { level: 3, requests: [r], lean: [], taken: { captive: 0, gold: 0 } };
    expect(requestShort(r, c)).toEqual(['Obedience 1 → 3']);
    expect(requestMatches(s, r)).toEqual([]);
    expect(requestNear(s, r).map(x => x.id)).toEqual([c.id]);
    const x = { ...clone(s), screen: { name: 'contracts' as const, from: 'base' as const } };
    expect(choices(x).some(ch => ch.cmd.t === 'brokerFill')).toBe(false);
    expect(step(x, { t: 'brokerFill', request: r.id, unit: c.id }).events.some(e => e.t === 'error')).toBe(true);
    expect(captiveWants(s, c)).toEqual([`train Obedience 1 → 3 by week ${r.until} for request 1 (${r.budget} gold and more)`]);
    c.obedience = { ...c.obedience!, level: 3 };
    expect(requestMatches(s, r).map(m => m.id)).toEqual([c.id]);
  });

  it('a faction\'s captive sale asks Obedience at its level too', () => {
    const { s, c } = base();
    c.skills.Cooking = { star: 3, level: 3, xp: 0 };
    const race = c.traits.find(t => t.kind === 'race')!.name;
    const o: CaptiveOffer = { id: 'o1', kind: 'captive', status: 'open', client: 'x', skill: 'Cooking', level: 3, trait: { kind: 'race', value: race, of: 'race' }, text: '' };
    expect(saleMatches(s, o)).toEqual([]);
    c.obedience = { ...c.obedience!, level: 3 };
    expect(saleMatches(s, o).map(m => m.id)).toEqual([c.id]);
  });
});

describe('D-1244: Control on the top bar once there are thralls ("pls display control at the top bar once you start having thralls")', () => {
  it('the text UI\'s header shows Control against Defiance only with a thrall', () => {
    const s = newGame({ seed: 4 });
    expect(s.roster.thralls).toHaveLength(0);
    expect(header(s)).not.toContain('🔗');
    const { s: t } = base(4);
    const v = controlView(t);
    expect(header(t)).toContain(`🔗 ${v.text}`);
    if (v.share < 1) expect(header(t)).toContain('(SHORT)');
  });
});

describe('D-1103 point 1095: a thrall takes either Trainer seat and teaches all but Obedience', () => {
  it('a thrall Trainer at the Pit teaches a captive Cooking, never Obedience, and converts nobody', () => {
    const { s, th, c } = base();
    th.skills.Cooking = { star: 3, level: 6, xp: 0 }; th.skills.Intimidation = { star: 3, level: 6, xp: 0 }; th.skills.Leadership = { star: 3, level: 6, xp: 0 };
    s.base.buildings[PIT]!.jobs[0]!.workers = [th.id];
    expect(canWork(th, JOBS[PIT]![0]!)).toBe(true);
    s.screen = { name: 'pens', id: c.id, from: 'base' };
    expect(teachable(c, th, PIT)).toContain('Cooking');
    expect(teachable(c, th, PIT)).not.toContain(OBEDIENCE);
    const r = step(s, { t: 'lesson', building: PIT, student: c.id, trainer: th.id, skill: OBEDIENCE, target: 2 });
    expect(r.events.some(e => e.t === 'error')).toBe(true); // not a listed choice: refused
    const r2 = step(s, { t: 'lesson', building: PIT, student: c.id, trainer: th.id, skill: '', target: 0, convert: 'merc' });
    expect(r2.events.some(e => e.t === 'error')).toBe(true);
    expect(choices(s).some(x => x.cmd.t === 'lesson' && x.cmd.trainer === th.id && x.cmd.skill === 'Cooking')).toBe(true);
    expect(choices(s).some(x => x.cmd.t === 'lesson' && x.cmd.trainer === th.id && x.cmd.skill === OBEDIENCE)).toBe(false);
    expect(choices(s).some(x => x.cmd.t === 'lesson' && x.cmd.trainer === th.id && !!x.cmd.convert)).toBe(false);
  });
  it('a thrall Trainer at the Training Ground teaches a merc', () => {
    const { s, th } = base();
    s.base.buildings['Training Ground'] = makeBuilding('Training Ground');
    th.skills.Cooking = { star: 3, level: 6, xp: 0 };
    s.base.buildings['Training Ground']!.jobs[0]!.workers = [th.id];
    const m = s.roster.mercs[1]!;
    s.screen = { name: 'training', id: m.id, from: 'base' };
    m.skills.Cooking = { star: 3, level: 1, xp: 0 }; m.morale = 1e9; m.moraleLevel = 10;
    expect(teachable(m, th, 'Training Ground')).toContain('Cooking');
    const r = step(s, { t: 'lesson', building: 'Training Ground', student: m.id, trainer: th.id, skill: 'Cooking', target: 3 });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(lessonStatus(r.state, r.state.base.lessons.find(l => l.trainer === th.id)!).teaching).toBe(true);
  });
});
