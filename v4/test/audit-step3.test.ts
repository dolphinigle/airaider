// Regression tests for the steps 2–3 audit and the playtest's open bugs (test/playtest-step2-3.md "left open").
import { describe, expect, it } from 'vitest';
import { choices, kitCoinCap, newGame, skillLabel, step } from '../src/engine/index';
import type { Campaign, Command, GameEvent, GameState, Unit } from '../src/engine/types';
import { depart, enterNode } from '../src/engine/campaign/run';
import { isDeed, makeQuest, newBoard, retagDeeds } from '../src/engine/campaign/board';
import { unitHooks } from '../src/engine/data/hooks';
import { addStress } from '../src/engine/fight/damage';
import { newFightState } from '../src/engine/fight/setup';
import { checkLines } from '../src/engine/text';
import { generateMerc } from '../src/engine/data/mercgen';
import { seedRng } from '../src/engine/rng';

const camp = (s: GameState): Campaign => s.campaign!;
const fresh = (seed: number): GameState => newGame({ seed, mode: 'campaign' });
const doCmd = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};

describe('Beneath me stress kills the last goer on arrival (audit: a check node threw on an empty squad)', () => {
  it('ends the quest as a wipe at a check node', () => {
    const s = fresh(3), k = camp(s), q = k.board.find(x => x.length === 'Short')!;
    q.level = 1;
    const squad = k.roster.slice(0, q.size).map(u => u.id);
    for (const u of k.roster) u.level = 5;
    depart(s, k, q, squad, []);
    for (const id of squad) { const u = k.roster.find(x => x.id === id)!; u.stress = 100; u.injuries = ['Broken Arm', 'Concussion', 'Twisted Ankle']; u.hp = 1; }
    k.run!.at = q.nodes.findIndex(n => n.kind === 'check');
    const ev: GameEvent[] = [];
    expect(() => enterNode(s, k, ev)).not.toThrow();
    expect(k.phase).toBe('result');
    expect(k.last!.outcome).toBe('wipe');
  });
});

describe('deed tags follow the next deed (audit: a reserve kept a stale deed flag after Prestige, D-0134)', () => {
  it('a Prestige purchase re-tags the reserve, and the new deed quest is forced on time', () => {
    const s = fresh(5), k = camp(s);
    k.tier = 3;
    const q = makeQuest(s.rng, k, { level: 3, star: 2, length: 'Medium' });
    expect(q.deed).toBe(true);
    k.reserve = q;
    k.tier = 4; k.week = 6; k.deedWeek = 1;
    retagDeeds(k);
    expect(k.reserve.deed).toBe(false);
    const board = newBoard(s.rng, k);
    expect(board.some(x => x.deed)).toBe(true);
  });
  it('the Prestige command re-tags', () => {
    const s = fresh(5), k = camp(s);
    k.tier = 3; k.phase = 'shop'; k.gold = 10000;
    k.history = [{ week: 1, level: 3, star: 2, length: 'Medium', outcome: 'win' }, ...Array.from({ length: 5 }, () => ({ week: 1, level: 1, star: 1, length: 'Short' as const, outcome: 'win' as const }))];
    k.reserve = makeQuest(s.rng, k, { level: 3, star: 2, length: 'Medium' });
    k.reserve.deed = true; // made before the IV deed was met
    const s2 = doCmd(doCmd(s, { t: 'open', place: 'Prestige' }), { t: 'prestige' });
    expect(camp(s2).tier).toBe(4);
    expect(camp(s2).reserve!.deed).toBe(isDeed(camp(s2), camp(s2).reserve!));
    expect(camp(s2).reserve!.deed).toBe(false);
  });
});

describe('more / less sources multiply (audit: they added up; D-0082)', () => {
  const merc = (s: GameState, mods: string[], kit: string): Unit => {
    const u = camp(s).roster[0]!;
    u.mods = mods;
    u.kit = { id: 'k', name: 'test kit', level: 1, star: 1, mods: [{ id: kit }], traits: [] };
    return u;
  };
  it('Gregarious + Fluffy at the Tavern: 25% more × 20% more', () => {
    const u = merc(fresh(7), ['Gregarious'], 'rest20');
    expect(unitHooks(u).tavernMore).toBeCloseTo(1.25 * 1.2 - 1, 9);
    expect(unitHooks(u).restMore).toBeCloseTo(0.75 * 1.2 - 1, 9);
  });
  it('Temperate + Serene: +20 stress → ceil(20 × 0.9 × 0.85) = 16', () => {
    const s = fresh(7), u = merc(s, ['Temperate'], 'stress15');
    u.stress = 0;
    addStress({ s, f: newFightState([u], []), ev: [], holdEnd: true }, u, 20);
    expect(u.stress).toBe(16);
  });
});

describe('the kit coin cap shown is the one the fight uses (audit: Masterwork +2 ignored on the merc screen)', () => {
  it('kitCoinCap adds +2 max coins', () => {
    const u = camp(fresh(7)).roster[0]!;
    u.kitLevel = 3;
    u.kit = { id: 'k', name: 'test kit', level: 3, star: 1, mods: [{ id: 'cap2' }], traits: [] };
    expect(kitCoinCap(u)).toBe(19);
  });
});

describe('check fail lines match their outcome (playtest: "cuts a hand" on the +1★ outcome)', () => {
  it('the fail line carries its own cost, and every quest check uses its fail kind', () => {
    expect(checkLines('Thievery', 'harder').fail).not.toMatch(/hurt|hand|blood/);
    expect(checkLines('Thievery', 'hurt').fail).toMatch(/hurt/);
    const s = fresh(9), k = camp(s);
    for (let i = 0; i < 40; i++) {
      const q = makeQuest(s.rng, k, { level: 3 });
      for (const n of q.nodes) if (n.check) expect(n.check.failLine).toBe(checkLines(n.check.skill, n.check.fail).fail);
    }
  });
});

describe('the board (playtest: shifting numbers, a dead reserve choice, repeated titles)', () => {
  it('board numbers stay put after a reserve', () => {
    let s = fresh(11);
    const ids = camp(s).board.map(q => q.id);
    camp(s).board.forEach(q => { q.expires = camp(s).week + 1; });
    s = doCmd(s, { t: 'reserve', quest: ids[0]! });
    const take3 = choices(s).find(c => c.id === 'q3')!;
    expect(take3.cmd).toEqual({ t: 'plan', quest: ids[2] });
    expect(choices(s).some(c => c.id === 'q1')).toBe(false);
  });
  it('a quest expiring this week offers no reserve', () => {
    const s = fresh(11), k = camp(s);
    k.board[0]!.expires = k.week;
    k.board[1]!.expires = k.week + 1;
    const res = choices(s).filter(c => c.cmd.t === 'reserve').map(c => (c.cmd as { quest: number }).quest);
    expect(res).not.toContain(k.board[0]!.id);
    expect(res).toContain(k.board[1]!.id);
  });
  it('no place or title adjective twice on one board', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const b = camp(fresh(seed)).board;
      expect(new Set(b.map(q => q.place)).size).toBe(b.length);
      expect(new Set(b.map(q => q.text.title.split(' ')[1])).size).toBe(b.length);
    }
  });
});

describe('support cards are labelled with their own skill (playtest: "Taunt (Unarmed)")', () => {
  it('a rider card names its own skill and the skill it flips', () => {
    let found = false;
    for (let seed = 1; seed <= 200 && !found; seed++) {
      const u = generateMerc(seedRng(seed), { id: 'm1', level: 5 }).unit;
      const a = u.abilities.find(x => x.rider?.skill && x.rider.skill !== x.skill);
      if (!a) continue;
      found = true;
      expect(skillLabel(a)).toBe(`${a.rider!.skill}, flips ${a.skill}`);
    }
    expect(found).toBe(true);
  });
});

describe('the result and the check, for the GUI (GUI report gaps)', () => {
  it('a check node emits a structured check event; the result names the squad and the free ticket', () => {
    const s = fresh(3), k = camp(s), q = k.board.find(x => x.length === 'Short')!;
    const squad = k.roster.slice(0, q.size).map(u => u.id);
    depart(s, k, q, squad, []);
    k.run!.at = q.nodes.findIndex(n => n.kind === 'check');
    const ev: GameEvent[] = [];
    enterNode(s, k, ev);
    const ck = ev.find(e => e.t === 'check') as Extract<GameEvent, { t: 'check' }>;
    expect(ck).toBeTruthy();
    expect(squad).toContain(ck.unit);
    expect(ck.heads >= ck.need).toBe(ck.pass);
    let s2 = s;
    s2 = doCmd(s2, { t: 'retreat' });
    expect(camp(s2).last!.squad.sort()).toEqual([...squad].sort());
    expect(camp(s2).last!.tickets.some(t => t.generic)).toBe(true);
  });
});
