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
      mercs: input.mercs.map(m => ({ id: m.id, hp: sc.down.includes(m.id) ? 0 : Math.max(1, m.hp - 10), downed: sc.down.includes(m.id) })),
      skillUse: {},
    };
  },
}));

import { choices, maxHp, newGame, P, step } from '../src/engine';
import type { GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { advanceRun, checkPreview, startRun } from '../src/engine/quest';
import { SKILL_ATTR } from '../src/engine/data/content';

/** A run on a 3-fight, 0-check quest with the first two mercs. */
function run2(seed: number, nodes = 3): { s: GameState; a: string; b: string } {
  const s = newGame({ seed });
  const q: Quest = clone(s.quest.board[1]!);
  q.size = 2;
  q.nodes = Array.from({ length: nodes }, (_, i) => ({ kind: 'fight' as const, foes: 2, boss: i === nodes - 1, gold: 10, drop: null }));
  q.nodes[0]!.drop = s.quest.board.flatMap(x => x.nodes).find(n => n.drop)?.drop ?? null;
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
    expect(c.level).toMatch(/^\d+(\.\d)? \([\d.]+ with [A-Z]{3} \d+\.\d(, INT \d+\.\d)?\)$/); // D-0457: attributes with one decimal // D-0334: INT's 1% on a non-battle skill
  });

  it('15. a merc\'s 4th injury kills it, and it fights no more', () => {
    const { s, a } = run2(42);
    const m = s.roster.mercs.find(x => x.id === a)!;
    m.injuries = [{ name: 'x1', attr: 'STR', wp: 0, week: 1 }, { name: 'x2', attr: 'DEX', wp: 0, week: 1 }, { name: 'x3', attr: 'CON', wp: 0, week: 1 }];
    fight.script = [{ down: [a], won: true }, { down: [], won: true }];
    advanceRun(s, []);
    expect(s.roster.mercs.some(x => x.id === a)).toBe(false);
    expect(s.quest.run!.deaths).toEqual([a]);
    advanceRun(s, []);
    expect(fight.inputs[1]!.mercs.map(x => x.id)).not.toContain(a);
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

  it('a wipe ends the quest and keeps what was banked, like a Retreat', () => {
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
