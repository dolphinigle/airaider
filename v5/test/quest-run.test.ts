// The run's HP, injuries, deaths and wipes (quests.md checklist 14–16), with a scripted fight in place of engine/fight's sim.
import { describe, expect, it, vi } from 'vitest';
import type { FightInput, FightResult } from '../src/engine/types';

/** Each fight takes the next script entry: ids downed (0 HP) and whether the squad wins. */
const fight = vi.hoisted(() => ({ script: [] as { down: string[]; won: boolean }[], inputs: [] as FightInput[] }));
vi.mock('../src/engine/fight', async orig => ({
  ...(await orig<typeof import('../src/engine/fight')>()),
  runFight: (input: FightInput): FightResult => {
    fight.inputs.push(JSON.parse(JSON.stringify(input)));
    const sc = fight.script.shift() ?? { down: [], won: true };
    return {
      outcome: sc.won ? 'win' : 'wipe', won: sc.won, seconds: 30, events: [],
      mercs: input.mercs.map(m => ({ id: m.id, hp: sc.down.includes(m.id) ? 0 : Math.max(1, m.hp - 10), downed: sc.down.includes(m.id), dealt: 0, taken: 10, healed: 0 })),
      skillUse: {},
    };
  },
}));

import { choices, maxHp, newGame, P, step } from '../src/engine';
import type { GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { advanceRun, checkChance, checkPreview, checker, startRun } from '../src/engine/quest';
import { living } from '../src/engine/quest/run';
import { chance } from '../src/engine/rng';
import { checkSkillXp, dealtStar } from '../src/engine/roster';
import { renderScreen } from '../src/cli/screen';
import { SKILL_ATTR } from '../src/engine/data/content';

/** A run on a 3-fight, 0-check quest with the first two mercs. */
function run2(seed: number, nodes = 3): { s: GameState; a: string; b: string } {
  const s = newGame({ seed });
  const q: Quest = clone(s.quest.board[1]!);
  q.size = 2;
  q.nodes = Array.from({ length: nodes }, (_, i) => ({ kind: 'fight' as const, foes: 2, boss: i === nodes - 1, gold: 10 }));
  s.quest.board = [q];
  const [a, b] = s.roster.mercs.map(m => m.id);
  s.quest.plan = { quest: q.id, squad: [a!, b!] };
  startRun(s, []);
  s.phase = 'run';
  s.screen = { name: 'run' };
  fight.script = [];
  fight.inputs = [];
  return { s, a: a!, b: b! };
}

describe('injuries and HP in a run (quests.md "Injuries and healing")', () => {
  it('14. a merc at 0 HP leaves the fight, gains 1 injury, and starts the next fight at 1 HP; HP carries between fights', () => {
    const { s, a, b } = run2(41);
    fight.script = [{ down: [a], won: true }, { down: [], won: true }];
    advanceRun(s, []);
    expect(s.roster.mercs.find(m => m.id === a)!.injuries).toHaveLength(1);
    expect(s.quest.run!.injuries[a]).toHaveLength(1);
    advanceRun(s, []);
    const second = fight.inputs[1]!;
    const ma = s.roster.mercs.find(m => m.id === a)!, mb = s.roster.mercs.find(m => m.id === b)!; // + D-0324's heal after the fight
    expect(second.mercs.find(m => m.id === a)!.hp).toBeCloseTo(1 + Math.round(P.fight.healAfterFight * maxHp(ma)));
    expect(second.mercs.find(m => m.id === b)!.hp).toBeCloseTo(Math.min(maxHp(mb), fight.inputs[0]!.mercs.find(m => m.id === b)!.hp - 10 + Math.round(P.fight.healAfterFight * maxHp(mb))));
  });

  it('D-0324: after each won fight every merc in the squad heals a fixed share of max HP (the downed from 1 HP); injuries stay', () => {
    const { s, a, b } = run2(43);
    const ma = s.roster.mercs.find(m => m.id === a)!, mb = s.roster.mercs.find(m => m.id === b)!;
    fight.script = [{ down: [a], won: true }, { down: [], won: true }];
    advanceRun(s, []);
    const heal = (m: typeof ma): number => Math.round(P.fight.healAfterFight * maxHp(m)); // whole HP (E-0039 playtest r5)
    expect(s.quest.run!.hp[a]).toBeCloseTo(Math.min(maxHp(ma), 1 + heal(ma)));
    expect(s.quest.run!.hp[b]).toBeCloseTo(Math.min(maxHp(mb), fight.inputs[0]!.mercs.find(m => m.id === b)!.hp - 10 + heal(mb)));
    expect(ma.injuries).toHaveLength(1);
    advanceRun(s, []);
    expect(fight.inputs[1]!.mercs.find(m => m.id === a)!.hp).toBeCloseTo(Math.min(maxHp(ma), 1 + heal(ma)));
  });

  it('D-0324 smoke: the heal after a fight shows: a heal event per merc healed (GUI) and a run log line (both UIs)', () => {
    const { s, a } = run2(44);
    const ma = s.roster.mercs.find(m => m.id === a)!;
    fight.script = [{ down: [a], won: true }];
    const ev: import('../src/engine/types').GameEvent[] = [];
    advanceRun(s, ev);
    const heal = ev.find(e => e.t === 'heal' && e.unit === a);
    expect(heal && heal.t === 'heal' && heal.hp).toBe(s.quest.run!.hp[a]);
    expect(heal && heal.t === 'heal' && heal.amount).toBe(s.quest.run!.hp[a]! - 1);
    expect(s.quest.run!.log.some(l => l.includes(`Patched up after it: ${ma.name} +`))).toBe(true);
  });

  it('D-0324/D-0325 smoke: a check preview names the goer\'s skill with its attribute counted (both UIs show it by the odds)', () => {
    const s = newGame({ seed: 9 });
    const q: Quest = clone(s.quest.board.find(x => x.nodes.some(n => n.kind === 'check'))!);
    const m = s.roster.mercs[0]!, node = q.nodes.find(n => n.kind === 'check')!;
    if (node.kind !== 'check') throw new Error('no check');
    m.skills[node.skill] = { ...(m.skills[node.skill] ?? { star: 1, level: 1, xp: 0 }), level: 2 };
    m.attrs[SKILL_ATTR[node.skill as keyof typeof SKILL_ATTR]!] = 140;
    const c = checkPreview(s, q, [m.id]).find(x => x.skill === node.skill)!;
    expect(c.level).toMatch(/^Lv \d+(\.\d)? \(works at Lv [\d.]+ with [A-Z]{3} \d+\.\d(, INT \d+\.\d)?\)$/); // D-0457: attributes with one decimal // D-0334: INT's 1% on a non-battle skill
  });

  it('15. D-1112, D-1103 point 1422: a merc with three injuries goes down, takes no more (no star rises), and fights on', () => {
    const { s, a } = run2(42);
    const m = s.roster.mercs.find(x => x.id === a)!;
    m.injuries = [{ kind: 'arm' as const, star: 1, name: 'x1', attr: 'STR' as const, week: 1 }, { kind: 'leg' as const, star: 1, name: 'x2', attr: 'DEX' as const, week: 1 }, { kind: 'chest' as const, star: 1, name: 'x3', attr: 'CON' as const, week: 1 }];
    fight.script = [{ down: [a], won: true }, { down: [], won: true }];
    advanceRun(s, []);
    expect(s.roster.mercs.some(x => x.id === a)).toBe(true);
    expect(m.injuries).toHaveLength(3);
    expect(m.injuries.map(i => i.star)).toEqual([1, 1, 1]);
    advanceRun(s, []);
    expect(fight.inputs[1]!.mercs.map(x => x.id)).toContain(a);
  });

  it('16. after the quest every merc has full HP and keeps its injuries', () => {
    const { s, a, b } = run2(43);
    fight.script = [{ down: [a], won: true }, { down: [b], won: true }, { down: [], won: true }];
    const c = choices(s).find(x => x.id === 'goall')!;
    const r = step(s, c.cmd);
    expect(r.state.phase).toBe('reward');
    for (const m of r.state.roster.mercs) expect(m.hp).toBe(maxHp(m));
    expect(r.state.roster.mercs.find(m => m.id === a)!.injuries).toHaveLength(1);
    expect(r.state.roster.mercs.find(m => m.id === b)!.injuries).toHaveLength(1);
  });

  it('a wipe ends the quest and keeps what was banked', () => {
    const { s, a, b } = run2(44);
    fight.script = [{ down: [], won: true }, { down: [a, b], won: false }];
    advanceRun(s, []);
    expect(s.quest.run!.banked.gold).toBe(10);
    advanceRun(s, []);
    const run = s.quest.run!;
    expect(run.result).toBe('wipe');
    expect(run.banked.gold).toBe(10);
  });
});

describe('the run keeps each check as it resolved (the Reward screen\'s checks summary)', () => {
  /** run2 with a check in front: a hazard whose fail ends the quest (D-1103 point 154). */
  function withCheck(seed: number): ReturnType<typeof run2> {
    const r = run2(seed);
    r.s.quest.run!.quest.nodes.unshift({ kind: 'check', skill: 'Nature', place: 'Sucking bog', prize: null, ends: true });
    return r;
  }

  it('a check records node, skill, merc, odds and pass, from the same draw the run used; rng advances exactly as the check alone draws', () => {
    let seen = { pass: false, fail: false };
    for (let seed = 1; seed < 60 && !(seen.pass && seen.fail); seed++) {
      const { s } = withCheck(seed);
      const run = s.quest.run!, m = checker(living(s, run), 'Nature')!, p = checkChance(m, 'Nature', run.quest.level);
      const rng = [...s.rng] as typeof s.rng, expected = chance(rng, p); // the one draw the check makes
      const ev: import('../src/engine/types').GameEvent[] = [];
      advanceRun(s, ev);
      expect(s.rng).toEqual(rng); // the record adds no draw
      const c = run.checks!;
      expect(c).toHaveLength(1);
      // D-1114: a hand-built node that ends the quest reads as a Gate; the record names it and what it did
      expect(c[0]).toEqual({ node: 0, skill: 'Nature', unit: m.id, chance: p, pass: expected, ends: !expected, place: 'Sucking bog', hazard: 'gate', effect: expected ? 'the way is open' : 'the quest fails' });
      const e = ev.find(x => x.t === 'check');
      expect(e && e.t === 'check' && e.passed).toBe(expected);
      expect(run.result).toBe(expected ? null : 'failed');
      seen = { pass: seen.pass || expected, fail: seen.fail || !expected };
    }
    expect(seen).toEqual({ pass: true, fail: true });
  });

  it('point 1516: a check carries the skill XP it adds now (checkSkillXp); a second check in the same skill adds none', () => {
    const { s } = withCheck(3);
    const run = s.quest.run!, m = checker(living(s, run), 'Nature')!;
    if (!m.skills.Nature) m.skills.Nature = { star: 2, level: 2, xp: 0 };
    const want = checkSkillXp(m, run, 'Nature');
    expect(want).toBeGreaterThan(0);
    const ev: import('../src/engine/types').GameEvent[] = [];
    advanceRun(s, ev);
    const e = ev.find(x => x.t === 'check');
    expect(e && e.t === 'check' && e.xp).toBe(want);
    expect(checkSkillXp(m, run, 'Nature')).toBe(0); // used once: its share is counted
  });

  it('a replay of the same seed and commands gives the same run, checks included; the Reward screen prints the Checks line', () => {
    const play = () => {
      const { s } = withCheck(7);
      fight.script = [];
      return step(s, choices(s).find(x => x.id === 'goall')!.cmd).state;
    };
    const a = play(), b = play();
    expect(a.quest.run!.checks).toEqual(b.quest.run!.checks);
    expect(a.rng).toEqual(b.rng);
    expect(a.quest.run!.log).toEqual(b.quest.run!.log);
    const c = a.quest.run!.checks![0]!, name = a.roster.mercs.find(m => m.id === c.unit)!.name;
    expect(a.phase).toBe('reward');
    expect(renderScreen(a, choices(a))).toContain(`Checks: Sucking bog: 🌿 Nature ${name} ${Math.round(c.chance * 100)}% ${c.pass ? 'passed' : 'failed'}`);
  });

  it('an old save\'s run with no checks field still renders the Reward screen', () => {
    const { s } = run2(45);
    delete s.quest.run!.checks;
    fight.script = [];
    const r = step(s, choices(s).find(x => x.id === 'goall')!.cmd).state;
    expect(r.quest.run!.checks).toBeUndefined();
    expect(renderScreen(r, choices(r))).not.toContain('Checks:');
  });
});

describe('restClear: the rest-of-quest odds both run screens show (the fights left times the quest-ending checks ahead)', () => {
  /** run2 (3 fights) with a quest-ending check after each of the first two fights. */
  function gated(seed: number): ReturnType<typeof run2> {
    const r = run2(seed), nodes = r.s.quest.run!.quest.nodes;
    const ck = (skill: 'Nature') => ({ kind: 'check' as const, skill, place: 'Sucking bog', prize: null, ends: true });
    nodes.splice(2, 0, ck('Nature')); // fight, fight, check, fight
    nodes.splice(1, 0, ck('Nature')); // fight, check, fight, check, fight
    return r;
  }

  it('counts every quest-ending check after the next node, the next one apart; the CLI run line prints the same figure', async () => {
    const { restClear } = await import('../src/engine/quest');
    const { restOfRun } = await import('../src/engine/fight');
    const { FIGHT_EXTRAS } = await import('../src/cli/screens/fight');
    const { s } = gated(7);
    const run = s.quest.run!, pv = checkPreview(s, run.quest, run.squad);
    const both = pv.filter(c => c.failsQuest).reduce((p, c) => p * c.chance, 1);
    expect(pv).toHaveLength(2);
    expect(both).toBeLessThan(1);
    expect(both).toBeGreaterThan(0);
    const atFight = restClear(s);
    expect(atFight.check).toBeNull();
    expect(atFight.gate).toBeCloseTo(both);
    expect(atFight.clear).toBeCloseTo(restOfRun(s)!.win * both);
    const line = FIGHT_EXTRAS.run!(s).join('\n');
    expect(line).toContain(`clear the rest: ${Math.round(atFight.clear! * 100)}%`);
    expect(line).toContain(`the checks ahead that end it pass ${Math.round(both * 100)}%`);
    run.at = 1; // the next node is the first check: it reads apart, the gate is the second check only
    const atCheck = restClear(s);
    expect(atCheck.check).toEqual(pv[0]);
    expect(atCheck.gate).toBeCloseTo(pv[1]!.chance);
    expect(atCheck.clear).toBeCloseTo(restOfRun(s)!.win * pv[1]!.chance);
    expect(FIGHT_EXTRAS.run!(s).join('\n')).toContain(`then clear the rest: ${Math.round(atCheck.clear! * 100)}%`);
    run.at = 4; run.result = 'win';
    expect(restClear(s)).toEqual({ check: null, gate: 1, clear: null, rest: null });
  });
});
