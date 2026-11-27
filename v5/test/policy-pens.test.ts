// D-0428 stage S5: the auto-player with the pens (a simple sensible player: keeps captives while a pen is free (D-0448), fills a Broker's Hall request
// (D-1094), trains toward a request at the Training Pit (Obedience first), breaks a captive into a thrall when a cell is free) and its BT-011
// switch HABITS.ignoreOptional (never the pens, never the forge). The pens also open from the Captive Yard's card and a captive's
// card (both UIs), and a captive's reveal makes the recruit AI call.
import { afterEach, describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, openBeds } from './unlock-helpers';
import { aiRequests, choices, freePens, newGame, step } from '../src/engine';
import { WARD_NODE, makeBuilding } from '../src/engine/base';
import { BROKER } from '../src/engine/contracts';
import { OBEDIENCE, PIT, YARD, newMaterial, newMerc, newTicket, skillXpTo } from '../src/engine/roster';
import { HABITS, autoPick, candidates, setIgnoreOptional } from '../src/cli/policy';
import { promptFor } from '../src/ai';
import { clone } from '../src/engine/util';
import type { CaptiveRequest, Command, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Prison';

/** A base on the base screen with the pens built and captives of these stars in them (every skill at BASE 1). */
function pensBase(stars: number[], seed = 11): { s: GameState; caps: Merc[] } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 14; s.gold = 30;
  s.base.buildings[YARD] = makeBuilding(YARD, 9);
  s.base.buildings.Prison ??= makeBuilding('Prison', 30); // D-1063: the pens are the Prison's
  s.base.buildings['Captive Market'] = makeBuilding('Captive Market', 31); // D-1068: captives sell once it stands
  // D-0466: a star above 1 is a Guaranteed skill lean at it (its best skill star at least that); a 1★ one keeps only plain 1½★ skills
  // (D-0464: a unit's star is its best skill star)
  const caps = stars.map(star => newMerc(s, { captive: true, leans: star > 1 ? [{ group: 'Skill', name: 'Smithing', star, strength: 'guaranteed' }] : [], dropLevel: 3 }));
  for (const [i, c] of caps.entries()) if (stars[i] === 1) for (const k of Object.values(c.skills)) if (k!.star > 1.5) k!.star = 1.5;
  s.roster.pens.push(...caps);
  return { s, caps };
}
/** The Training Pit with a Trainer (mercs[0], Intimidation 4) at work. */
function pit(s: GameState): void {
  s.base.buildings[PIT] = makeBuilding(PIT, 10);
  const t = s.roster.mercs[0]!;
  t.skills.Intimidation = { star: 3, level: 4, xp: 0 };
  t.level = 6; t.morale = 50; t.moraleLevel = 6;
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
}
/** The Broker's Hall with one captive request on its board, asking `skill` at `level` (Obedience to the same row). */
function buyer(s: GameState, skill: string, level: number): CaptiveRequest {
  s.base.buildings[BROKER] = makeBuilding(BROKER, 12);
  const askXp = skillXpTo(level) * 2;
  const r: CaptiveRequest = { id: 'br900', kind: 'captive', status: 'open', difficulty: 'easy', level, asks: [{ skill, level }], trait: null, askXp, budget: Math.round(askXp * 1.75), weeks: 2, until: s.week + 4, pay: { gold: 50, drops: [] }, client: 'a collector', text: 'a buyer' };
  s.broker = { level, requests: [r], lean: [], taken: { captive: 0, gold: 0 } };
  return r;
}
/** Play the auto-player's picks (the week stays: End week stops it) until `want` picks a command; the picked commands. */
function playUntil(s: GameState, want: (c: Command) => boolean, n = 120): { s: GameState; cmd: Command | null; picked: Command[] } {
  const picked: Command[] = [];
  for (let i = 0; i < n; i++) {
    const c = autoPick(s, choices(s));
    if (!c || c.cmd.t === 'endWeek') return { s, cmd: null, picked };
    picked.push(c.cmd);
    const r = step(s, c.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    s = r.state;
    if (want(c.cmd)) return { s, cmd: c.cmd, picked };
  }
  return { s, cmd: null, picked };
}

// D-1138: the stall sells goods only, so the tests of the auto-player buying a captive or Material ticket there are gone
afterEach(() => setIgnoreOptional(false));

describe('D-0428 S5: the auto-player with the pens', () => {
  it('keeps a weak captive while a pen is free (D-0448, E-0116: free pens hold stock for buyers and the Pit)', () => {
    const { s, caps } = pensBase([1, 3]);
    const r = playUntil(s, c => c.t === 'sell' && c.kind === 'captive');
    expect(r.cmd).toBeNull();
    expect(r.s.roster.pens.map(c => c.id)).toEqual(caps.map(c => c.id));
  });

  it('with HABITS.keepCaptiveStar 2 sells a weak captive no buyer wants and keeps the good one', () => {
    const was = HABITS.keepCaptiveStar;
    HABITS.keepCaptiveStar = 2;
    try {
      const { s, caps } = pensBase([1, 3]);
      const r = playUntil(s, c => c.t === 'sell' && c.kind === 'captive');
      expect(r.cmd).toMatchObject({ t: 'sell', kind: 'captive', id: caps[0]!.id });
      expect(r.s.roster.pens.map(c => c.id)).toEqual([caps[1]!.id]);
      expect(r.picked.some(c => c.t === 'sell' && c.id === caps[1]!.id)).toBe(false);
    } finally { HABITS.keepCaptiveStar = was; }
  });

  it('keeps a weak captive a Broker\'s Hall request wants, and fills the request with it', () => {
    const { s, caps } = pensBase([1]);
    buyer(s, 'Nature', 1);
    const r = playUntil(s, c => c.t === 'brokerFill' || c.t === 'sell');
    expect(r.cmd).toMatchObject({ t: 'brokerFill', request: 'br900', unit: caps[0]!.id });
    expect(r.s.roster.pens).toHaveLength(0);
    expect(r.s.broker!.taken.captive).toBe(1);
  });

  it('trains a captive toward a request at the Training Pit: Obedience first (it caps the asked skill)', () => {
    const { s, caps } = pensBase([2, 3], 14); // D-0556 re-rolled the starters: on seed 11 the Trainer is the one hand home and goes to the Work Yard
    pit(s);
    buyer(s, 'Nature', 3); // Nature: a common skill every captive holds
    const r = playUntil(s, c => c.t === 'lesson' && c.building === PIT);
    expect(r.cmd).toMatchObject({ t: 'lesson', building: PIT, skill: OBEDIENCE, target: 3 });
    expect(caps.map(c => c.id)).toContain((r.cmd as { student: string }).student);
  });

  it.skip('D-0857: buys the Interrogation Room once the pens hold captives, and seats a captive to break only with a free cell', () => {
    const { s, caps } = pensBase([1, 1]);
    s.gold = 400;
    s.stock.wood = 50;
    s.base.buildings.Library ??= makeBuilding('Library', 13); // Prestige (an upgrade holds it)
    s.base.prestige.held = 50;
    expect(candidates(s).some(c => c.kind === 'node' && c.building === YARD && c.node === WARD_NODE)).toBe(true);
    const y = s.base.buildings[YARD]!; y.nodes[WARD_NODE] = 1; y.jobs[0]!.slots = 1;
    const w = s.roster.mercs.find(m => !m.battle.length) ?? s.roster.mercs[0]!;
    w.battle = []; w.skills.Intimidation = { star: 3, level: 8, xp: 0 }; w.level = 10; w.morale = 1e9; w.moraleLevel = 10;
    const d = s.base.buildings.Dormitory!; // spare hands: the ration and food places take the starters first
    for (let i = 0; i < 4; i++) { const m = newMerc(s); s.roster.mercs.push(m); while (d.rooms.length <= s.roster.mercs.length) d.rooms.push({ variant: 0, occupant: null }); d.rooms.find(r => !r.occupant)!.occupant = m.id; }
    expect(playUntil(clone(s), c => c.t === 'ward').cmd).toBeNull(); // no Prison: no thrall
    s.base.buildings[QUARTERS] ??= makeBuilding(QUARTERS, 13);
    const r = playUntil(s, c => c.t === 'ward');
    expect(r.cmd).toMatchObject({ t: 'ward', order: 'break' });
    expect(caps.map(c => c.id)).toContain((r.cmd as { unit: string }).unit);
  });
});

describe('BT-011: HABITS.ignoreOptional (the player who ignores the pens and the forge)', () => {
  it('never wants the Captives group, the Training Pit or a thralls-only building; never forges; sells its Materials', () => {
    const s = newGame({ seed: 5 });
    s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 12; s.gold = 900;
    s.base.buildings.Library ??= makeBuilding('Library', 13);
    s.base.buildings.Forge = forgeBuilding(14);
    s.roster.mercs[0]!.skills.Smithing = { star: 3, level: 5, xp: 0 };
    s.roster.materials.push(newMaterial(s, 3, 6, 'Unidentified material ★★★: a strange find'));
    setIgnoreOptional(true);
    expect(HABITS.ignoreOptional).toBe(true);
    const banned = [QUARTERS, YARD, PIT, 'Torture Chamber', 'Colosseum'];
    expect(candidates(s).filter(c => banned.includes(c.building))).toEqual([]);
    const r = playUntil(s, () => false, 200);
    expect(r.picked.some(c => c.t === 'forgeDraft')).toBe(false);
    expect(r.picked.some(c => c.t === 'sell' && c.kind === 'material')).toBe(true);
    setIgnoreOptional(false);
    // the normal player puts that Material on the Forge (D-0802: made as the week ends)
    expect(playUntil(s, c => c.t === 'forgeDraft', 200).cmd).toMatchObject({ t: 'forgeDraft' });
  });

  it('a 10-week ignoring auto-run builds no pens, cells or Pit and forges nothing', () => {
    setIgnoreOptional(true);
    let s = newGame({ seed: 3 });
    for (let i = 0; i < 20000 && s.history.length < 10; i++) {
      const c = autoPick(s, choices(s))!;
      expect(c.cmd.t === 'forgeDraft' || c.cmd.t === 'ward' || (c.cmd.t === 'lesson' && c.cmd.building === PIT)).toBe(false);
      s = step(s, c.cmd).state;
    }
    expect(s.history.length).toBe(10);
    for (const b of [QUARTERS, YARD, PIT]) expect(s.base.buildings[b]).toBeUndefined();
  });

});

describe('D-0428 S5: the Pens door and the captive reveal call', () => {
  it('the pens open from the Prison\'s card and from a captive\'s card (D-1063)', () => {
    const { s, caps } = pensBase([2]);
    const card = clone(s); card.screen = { name: 'building', id: QUARTERS, from: 'base' };
    expect(choices(card).find(c => c.id === 'pens')?.cmd).toEqual({ t: 'open', screen: 'pens' });
    const m = clone(s); m.screen = { name: 'merc', id: caps[0]!.id, from: 'base' };
    const t = step(m, choices(m).find(c => c.id === 'pens')!.cmd).state;
    expect(t.screen.name).toBe('pens');
    const other = clone(s); other.screen = { name: 'building', id: 'Work Yard', from: 'base' };
    expect(choices(other).some(c => c.id === 'pens')).toBe(false);
  });

  it('meeting a captive Stranger makes one recruit call; its prompt renders; a reply names the kept captive (AI off: the fallback stands)', () => {
    let { s } = pensBase([]);
    s.screen = { name: 'unknowns', from: 'base' };
    s.roster.tickets.push(newTicket(s, 'captive', 2, 4, 'quest'));
    s = step(s, choices(s).find(c => c.cmd.t === 'reveal' && c.cmd.ticket !== 'all')!.cmd).state;
    const m = s.roster.met[0]!, reqs = aiRequests(s).filter(r => r.kind === 'recruit' && r.ref === m.id);
    expect(m.captive).toBe(true);
    expect(reqs).toHaveLength(1);
    const p = promptFor(reqs[0]!);
    expect(p.user).toMatch(/^A character's card: /);
    expect(p.user.length + p.system.length).toBeLessThan(3400); // D-0594: the recruit call writes nine fields, the greeting among them (ai.test.ts); D-0622: six Persona samples; E-0215 round 5: a Talks cue per archetype
    const fallback = m.name;
    s = step(s, choices(s).find(c => c.cmd.t === 'keep')!.cmd).state;
    expect(s.roster.pens.at(-1)!.name).toBe(fallback); // AI off: nothing answers, the engine's name stands
    const req = aiRequests(s).find(r => r.ref === m.id)!;
    const name = `${(req as { initial: string }).initial}ova`;
    const after = step(s, { t: 'aiText', id: req.id, out: { name, persona: 'Paranoid rogue with a soft heart', bio: 'A salt-marsh ferrywoman who knew every channel and every smuggler.' } } as Command).state;
    expect(after.roster.pens.at(-1)!.name).toBe(name);
    expect(after.roster.pens.at(-1)!.persona).toBe('Paranoid rogue with a soft heart');
  });
});
