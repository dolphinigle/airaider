// The quest system: docs/design/quests.md Build checklist (board, card, budget, War Room, run, checks, Inn, Market).
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, hardGame, openBeds, openHard } from './unlock-helpers';
import { attrTenths, choices, effLevel, newGame, P, skillAttr, step, worldView } from '../src/engine';
import type { Command, GameEvent, GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { applyBaseCommand, goodValue, makeBuilding, runHomeWork, treeOf } from '../src/engine/base';
import { ATTRS, GOODS, JOBS } from '../src/engine/data';
import { newMaterial, sellables } from '../src/engine/roster';
import { autoPick } from '../src/cli/policy';
import { fightShare, makeFoes } from '../src/engine/fight';
import { advanceRun, bankRun, checkChance, checker, goldMult, makeBoard, nextWeekQuest, questBudget, questGold, questTier, questValue, rewardText, startRun } from '../src/engine/quest';
import { renderScreen } from '../src/cli/screen';
import { checksNet } from '../src/engine/quest/board';
import { plainTicketValue } from '../src/engine/roster';
import { itemGold } from '../src/engine/inventory';


const ids = (s: GameState): string[] => choices(s).map(c => c.id);
const doId = (s: GameState, id: string): GameState => {
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} in ${ids(s).join(' ')}`).toBeTruthy();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const doCmd = (s: GameState, cmd: Command): GameState => step(s, cmd).state;
/** Many boards from one state, each from its own rng (a clone with a reseeded stream). */
function boards(s: GameState, n: number, setup: (x: GameState) => void = () => {}): Quest[][] {
  return Array.from({ length: n }, (_, i) => {
    const x = openHard(clone(s)); // D-0804: the hard quest on the board, as with the War Room's Hard quests upgrade
    x.rng = newGame({ seed: 1000 + i }).rng;
    setup(x);
    return makeBoard(x);
  });
}
/** A state with a run on `quest` (its board replaced by it) and the given squad. */
function withRun(s: GameState, quest: Quest, squad: string[]): GameState {
  const x = clone(s);
  x.quest.board = [quest];
  x.quest.plan = { quest: quest.id, squad };
  startRun(x, []);
  x.phase = 'run';
  x.screen = { name: 'run' };
  return x;
}
const levelUp = (s: GameState, level: number): void => { for (const m of s.roster.mercs) { m.level = level; for (const k of Object.values(m.skills)) if (k) k.level = level; m.moraleLevel = level; } };

describe('the board (quests.md "The board")', () => {
  it('1. offers three easy quests as built (D-0991: the medium and the hard with the War Room\'s upgrades, four cards from War Room tier 2), rerolled every week', () => {
    let s = newGame({ seed: 4 });
    const first = s.quest.board.map(q => q.id);
    expect(s.quest.board.map(q => q.difficulty)).toEqual(['easy', 'easy', 'easy']);
    s = doId(doId(openHard(s), 'skip'), 'end');
    s = doId(s, 'next');
    expect(s.quest.board.map(q => q.difficulty)).toEqual(['easy', 'medium', 'medium', 'hard']);
    expect(s.quest.board.map(q => q.id).some(id => first.includes(id))).toBe(false);
  });

  it('2. skipping is legal and then no merc is away', () => {
    let s = doId(newGame({ seed: 5 }), 'skip');
    expect(s.screen.name).toBe('base');
    expect(s.quest.plan).toEqual({ quest: null, squad: [] });
    s = doId(s, 'end');
    expect(s.phase).toBe('report');
    expect(s.quest.run).toBeNull();
    expect(s.report?.quest).toBeNull();
  });

  it.skip('levels are set from the world level (D-0521, D-0522: 5 + rungs / 5, clamped to the squad -1..+1 (E-0371: was -2); cards -1 / 0 / +1)', () => {
    const s = openHard(newGame({ seed: 6 })); // D-0804: the hard card on
    levelUp(s, 8);
    for (const u of s.roster.mercs) for (const x of ATTRS) u.attrs[x] += 100 - attrTenths(u, x); // D-0332: attributes at 10, so the squad fights at Lv 8
    const levels = (rungs: number): number[] => { s.base.prestige.rungs = rungs; return makeBoard(s).map(q => q.level); };
    expect(levels(0)).toEqual([6, 7, 8]);   // world 5, held at the squad - 1 (a strong squad on a poor base: a surer, poorer board)
    expect(levels(15)).toEqual([7, 8, 9]);  // world 8 inside the clamp
    expect(levels(20)).toEqual([8, 9, 10]); // world 9: the squad + 1, the top of the clamp (the easy card at the squad's level)
    expect(levels(40)).toEqual([8, 9, 10]); // world 13, held at the squad + 1
    s.base.prestige.rungs = 15;
    s.quest.board = makeBoard(s);
    expect(worldView(s)).toEqual({ threat: 8, full: 8, band: 8, risesIn: 3, line: 'Threat Lv 8 · your band Lv 8 · rises in 3 rungs' }); // 18 rungs: round(8.6) = 9
    s.base.prestige.rungs = 40;
    s.quest.board = makeBoard(s);
    expect(worldView(s)?.risesIn).toBeNull();
  });
});

/** D-0604: the foe HP a whole quest holds, mods and events left out (its enemy budget at its card's level). */
const questFoeHp = (q: Quest): number => { const x = { ...q, mods: [], foeMult: 1, foeExtra: 0 }; return x.nodes.reduce((a, n, i) => a + (n.kind === 'fight' ? makeFoes(x, i).reduce((b, f) => b + f.hp, 0) : 0), 0); };

describe('the quest card (quests.md "The quest card")', () => {
  it('3 + 6. every card holds its full data with the AI off, a line of fights and checks ending in the boss, no other node', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = newGame({ seed });
      expect(s.ai.requests.filter(r => r.kind === 'quest').length).toBe(3); // D-0991: three easy cards as built; stage 6: each card asks for its AI text; with the AI off nobody answers
      for (const q of s.quest.board) {
        expect(q.title && q.hook && q.bossName).toBeTruthy();
        expect(q.foeNames.length).toBeGreaterThanOrEqual(2);
        expect(q.foeNames.length).toBeLessThanOrEqual(3);
        expect([1, 2, 3]).toContain(q.size);
        expect(q.mods.length).toBeGreaterThanOrEqual(1);
        expect(q.mods).not.toContain('Boss');
        expect(q.mods.includes('Swarm') && q.mods.includes('Single target')).toBe(false);
        const len = P.quest.length[q.difficulty]!;
        expect(q.nodes.filter(n => n.kind === 'fight')).toHaveLength(len.fights);
        expect(q.nodes.filter(n => n.kind === 'check')).toHaveLength(len.checks);
        expect(q.nodes.every(n => n.kind === 'fight' || n.kind === 'check')).toBe(true);
        const last = q.nodes.at(-1)!;
        expect(last.kind === 'fight' && last.boss).toBe(true);
        expect(q.nodes.filter(n => n.kind === 'fight' && n.boss)).toHaveLength(1);
        for (const n of q.nodes) if (n.kind === 'check') expect(n.skill).toBeTruthy();
        if (q.family !== 'Unknown') expect(q.weak && q.resist).toBeTruthy();
        if (q.nodes.some(n => n.drop)) expect(last.drop).not.toBeNull(); // the boss's node always holds one
      }
    }
  });

  it('D-0644: a hard quest has three fights, an easy one two, and a larger enemy budget, shared over its fights, the boss the larger share', () => {
    const qs = boards(newGame({ seed: 2 }), 10).flat();
    const fights = (q: Quest) => q.nodes.filter(n => n.kind === 'fight');
    const easy = qs.find(q => q.difficulty === 'easy')!, hard = qs.find(q => q.difficulty === 'hard')!;
    expect(fights(hard).length).toBe(3); // D-0644: three fights only on hard
    expect(fights(easy).length).toBe(2);
    expect(questFoeHp(hard)).toBeGreaterThan(questFoeHp(easy)); // the whole quest holds more foe (the card's level in: easy sits a level under, hard one over)
    for (const q of [easy, hard]) { // the fights' shares sum to the budget; each fight's foe HP and damage scale with its share
      const fs = fights(q);
      expect(fs.reduce((a, n) => a + fightShare(q, n.kind === 'fight' && n.boss), 0)).toBeCloseTo(P.quest.enemyBudget[q.difficulty]!, 9);
      expect(fightShare(q, true)).toBeCloseTo(P.quest.bossShare * fightShare(q, false), 9);
    }
    expect(fightShare(hard, false)).toBeGreaterThan(0.95 * fightShare(easy, false)); // D-0792 (E-0350): hard 2.75 over three fights: a normal fight takes about an easy one's share (0.86), at a card two levels higher
    const same = { ...hard, level: easy.level, size: easy.size, mods: [], foeMult: 1, foeExtra: 0 }; // the same plain fight on each
    const at = (q: Quest) => q.nodes.findIndex(n => n.kind === 'fight' && !n.boss);
    const hp = (q: Quest) => makeFoes(q, at(q)).reduce((a, f) => a + f.hp, 0); // a normal fight's foe HP (its total, whatever the foe count)
    expect(hp(same)).toBeGreaterThan(0.95 * hp({ ...easy, mods: [], foeMult: 1, foeExtra: 0 })); // D-0792: at the same level a hard normal fight is about an easy one (1% under at 2.75)
  });

  it('battle mods set the foe count (Swarm 5, Single target 1, else 2–4)', () => {
    for (const b of boards(newGame({ seed: 2 }), 40)) for (const q of b) for (const n of q.nodes) if (n.kind === 'fight') {
      if (q.mods.includes('Swarm')) expect(n.foes).toBe(P.fight.swarmFoes);
      else if (q.mods.includes('Single target')) expect(n.foes).toBe(1);
      else { expect(n.foes).toBeGreaterThanOrEqual(2); expect(n.foes).toBeLessThanOrEqual(4); }
    }
  });
});

describe('the value budget (quests.md "The value budget")', () => {
  it('4. drops plus gold add up to the budget; a material counts at its home value x the discount (D-1088), Unknowns at their value x their kind\'s', () => {
    let goods = 0;
    for (const level of [1, 5, 10, 16]) {
      const s = newGame({ seed: level });
      levelUp(s, level);
      for (const b of boards(s, 40)) for (const q of b) {
        expect(questValue(q)).toBe(q.budget);
        for (const n of q.nodes) {
          if (n.kind === 'fight') expect(n.gold).toBeGreaterThanOrEqual(0);
          if (n.drop?.kind === 'goods') { goods++; expect(n.drop.value).toBe(Math.round(n.drop.qty * goodValue(n.drop.good) * P.base.wpToGold * P.quest.discount.goods)); }
        }
      }
    }
    expect(goods).toBeGreaterThan(0);
  });

  it('5. a harder quest has a larger budget and a larger enemy budget; only hard has three fights (D-0644)', () => {
    for (const level of [1, 3, 9, 15, 20]) {
      const s = openHard(newGame({ seed: 9 })); // D-0804: the hard card on
      levelUp(s, level);
      const b = makeBoard(s), [e, m, h] = (['easy', 'medium', 'hard'] as const).map(d => b.find(q => q.difficulty === d));
      expect(e!.budget).toBeLessThan(m!.budget);
      expect(m!.budget).toBeLessThan(h!.budget);
      const fights = (q: Quest) => q.nodes.filter(n => n.kind === 'fight').length;
      expect([fights(e!), fights(m!), fights(h!)]).toEqual([2, 2, 3]); // D-0644: medium two fights, three reserved for hard
      expect(questFoeHp(e!)).toBeLessThan(questFoeHp(m!)); // the whole quest's foe HP, its card level in (D-0604)
      expect(questFoeHp(m!)).toBeLessThan(questFoeHp(h!));
      expect(questBudget(s, h!.size, 'nightmare', h!.wp)).toBeGreaterThan(questBudget(s, h!.size, 'hard', h!.wp)); // D-0804: the nightmare the richest, at hard's level
    }
    expect(P.quest.enemyBudget.nightmare!).toBeGreaterThan(P.quest.enemyBudget.easy!); // E-0370: the nightmare's threat is its elite mod (D-0982), its budget under hard's
  });
});

describe('the War Room (quests.md "The War Room")', () => {
  const t2 = (s: GameState): GameState => { const x = clone(s); x.base.buildings['War Room']!.tier = 2; return x; };
  /** D-0428: captive Unknowns are dealt only once the pens (the Prison, D-1063) stand. */
  const pens = (s: GameState): GameState => { s.base.buildings.Prison = makeBuilding('Prison', 20); return s; };

  it('7. targeting set this week changes only next week\'s board, where one quest carries the wanted drop inside its budget', () => {
    let s = t2(newGame({ seed: 11 }));
    const board = JSON.stringify(s.quest.board);
    s = doId(s, 'skip');
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'open' && c.cmd.id === 'War Room')!.cmd);
    s = doCmd(s, { t: 'target', kind: 'goods', on: true });
    s = doCmd(s, { t: 'targetGood', good: 'wood' });
    expect(s.quest.target).toEqual({ kinds: ['goods'], good: 'wood' });
    expect(JSON.stringify(s.quest.board)).toBe(board);
    const x = clone(s);
    nextWeekQuest(x, []);
    const hit = x.quest.board.filter(q => q.targeted);
    expect(hit).toHaveLength(1);
    expect(hit[0]!.nodes.some(n => n.drop?.kind === 'goods' && n.drop.good === 'wood')).toBe(true);
    expect(questValue(hit[0]!)).toBe(hit[0]!.budget);
  });

  it('7b. a wanted Unknown kind lands on one quest every board it fits (a plain one within a card\'s value less its checks and consumable), inside its budget', () => {
    let landed = 0;
    for (const b of boards(t2(pens(newGame({ seed: 12 }))), 30, x => { x.quest.target = { kinds: ['captive'], good: null }; })) {
      const hit = b.filter(q => q.targeted);
      const fits = b.some(q => q.stands == null && Math.round(plainTicketValue('captive', q.level) * P.quest.discount.captive) <= q.budget - checksNet(q) - (q.itemDrop ? Math.min(Math.round(itemGold(q.itemDrop) * P.quest.discount.item), Math.max(0, q.budget - checksNet(q))) : 0));
      expect(hit).toHaveLength(fits ? 1 : 0);
      if (!fits) continue;
      landed++;
      expect(hit[0]!.nodes.some(n => n.drop?.kind === 'ticket' && n.drop.ticket.kind === 'captive')).toBe(true);
      for (const q of b) expect(questValue(q)).toBe(q.budget);
    }
    expect(landed).toBeGreaterThan(0);
  });

  it('targeting needs War Room T2: no target choices at T1, and a T1 board ignores the setting', () => {
    let s = newGame({ seed: 13 });
    s = doId(s, 'skip');
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'open' && c.cmd.id === 'War Room')!.cmd);
    expect(ids(s).filter(i => i.startsWith('tg'))).toEqual([]);
    s.quest.target = { kinds: ['captive'], good: 'wood' };
    expect(makeBoard(clone(s)).some(q => q.targeted)).toBe(false);
    expect(ids(t2(s)).filter(i => i.startsWith('tg')).length).toBe(3); // gold, recruit, goods (+ captive once the pens stand, D-0428; + material once a Smithy stands, D-0427)
    expect(ids(t2(pens(s))).filter(i => i.startsWith('tg')).length).toBe(4);
  });

  it('7c. a wanted good lands on one quest whenever one unit fits a card (whole units, the designer 2026-11-20), inside its budget, no fight gold below 0', () => {
    for (const level of [1, 6, 14]) {
      const s = t2(newGame({ seed: 16 }));
      levelUp(s, level);
      for (const good of Object.keys(GOODS)) {
        const [b] = boards(s, 1, x => { x.quest.target = { kinds: ['goods'], good }; });
        const hit = b!.filter(q => q.targeted), unit = goodValue(good) * P.base.wpToGold * P.quest.discount.goods; // D-1088
        const fits = b!.some(q => q.stands == null && unit <= q.budget - checksNet(q) - (q.itemDrop ? Math.min(Math.round(itemGold(q.itemDrop) * P.quest.discount.item), Math.max(0, q.budget - checksNet(q))) : 0));
        expect(hit, good).toHaveLength(fits ? 1 : 0);
        if (!fits) continue;
        const d = hit[0]!.nodes.find(n => n.drop?.kind === 'goods' && n.drop.good === good)!.drop!;
        expect(d.kind === 'goods' && Number.isInteger(d.qty) && d.qty >= 1).toBe(true); // whole units, at least one
        expect(d.value).toBeLessThanOrEqual(Math.max(hit[0]!.budget / 2 + 0.5, Math.round(goodValue(good) * P.base.wpToGold))); // the slots' half, or one unit
        for (const q of b!) {
          expect(questValue(q)).toBe(q.budget);
          for (const n of q.nodes) if (n.kind === 'fight') expect(n.gold).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('8. ticked kinds tilt the kind of the other drops, never the exact item or its roll', () => {
    const s = t2(pens(newGame({ seed: 14 })));
    levelUp(s, 10);
    const captives = (bs: Quest[][]) => bs.flat().flatMap(q => q.nodes.flatMap(n => (n.drop?.kind === 'ticket' && n.drop.ticket.kind === 'captive' ? [n.drop.ticket] : [])));
    const plain = captives(boards(s, 60));
    const tilted = captives(boards(s, 60, x => { x.quest.target = { kinds: ['captive'], good: null }; }));
    expect(tilted.length).toBeGreaterThan(plain.length);
    expect(new Set(tilted.map(t => t.star)).size).toBeGreaterThan(1); // the star is still rolled
    expect(new Set(tilted.map(t => t.text)).size).toBeGreaterThan(1);
  });

  it('9. the War Room\'s Effectiveness never changes the quest count (D-0804: its two upgrades do); it raises every budget by its share (D-1019)', () => {
    const s = newGame({ seed: 15 });
    levelUp(s, 6);
    const mean = (out: number): number => {
      const bs = boards(s, 150, x => { x.base.wp['War Room'] = { base: 1, eff: out, wp: out, work: 0, parts: [] }; });
      for (const b of bs) expect(b).toHaveLength(4); // Hard quests: easy, medium, medium, hard
      return bs.flat().reduce((a, q) => a + q.budget, 0) / (bs.length * 4);
    };
    expect(mean(1.6) / mean(1)).toBeCloseTo(1.6, 1);
  });
});

describe('a run (quests.md "A run")', () => {
  const setup = (seed: number) => {
    const s = hardGame(seed);
    const q = s.quest.board.find(q => q.difficulty === 'hard')!; // hard: the longest line
    return { s, q, x: withRun(s, q, s.roster.mercs.slice(0, q.size).map(m => m.id)) };
  };

  it('10. plays every node in order with no input; no Retreat is offered (D-0730)', () => {
    const { x } = setup(21);
    let s = x;
    const seen: number[] = [];
    while (s.quest.run && !s.quest.run.result && s.phase === 'run') {
      expect(ids(s)).not.toContain('retreat');
      const r = step(s, { t: 'go' });
      seen.push(...r.events.flatMap(e => (e.t === 'node' ? [e.index] : [])));
      s = r.state;
    }
    expect(seen).toEqual(seen.map((_, i) => i));
    const all = step(x, { t: 'goAll' });
    expect(all.events.filter(e => e.t === 'node').map(e => (e as { index: number }).index)).toEqual(seen);
    expect(all.state.phase).toBe('reward'); // the run resolves the week on its own
  });

  it('11. a check names one skill and the merc with the highest effective level in it takes it', () => {
    const s = newGame({ seed: 22 });
    const [a, b, c] = s.roster.mercs;
    a!.skills.Lore = undefined; b!.skills.Lore = { star: 2, level: 1, xp: 0 }; c!.skills.Lore = undefined;
    expect(checker([a!, b!, c!], 'Lore')?.id).toBe(b!.id);
    const q = clone(s.quest.board[0]!);
    q.size = 3;
    q.nodes = [{ kind: 'check', skill: 'Lore', pass: { kind: 'grow', amount: 5 }, fail: { kind: 'shrink', amount: 5 }, drop: null }, ...q.nodes];
    const x = withRun(s, q, [a!.id, b!.id, c!.id]);
    const ev: GameEvent[] = [];
    advanceRun(x, ev);
    const chk = ev.find(e => e.t === 'check');
    expect(chk && chk.t === 'check' && chk.unit).toBe(b!.id);
    expect(x.quest.run!.skillUse[b!.id]).toContain('Lore');
  });

  it('D-0324: check odds ignore the stars; the skill\'s attribute counts (D-0325 level); trained to the quest level with a good attribute passes often, no skill rarely', () => {
    const s = newGame({ seed: 26 });
    const m = s.roster.mercs[0]!, a = skillAttr('Lore');
    for (const L of [3, 8, 14]) {
      m.level = L; m.moraleLevel = 20;
      for (const k of Object.keys(m.attrs) as (keyof typeof m.attrs)[]) m.attrs[k] = 100;
      m.traits = []; m.injuries = [];
      m.skills.Lore = { star: 3, level: L, xp: 0 };
      const three = checkChance(m, 'Lore', L);
      m.skills.Lore = { star: 1, level: L, xp: 0 };
      expect(checkChance(m, 'Lore', L)).toBeCloseTo(three); // stars do not count
      m.attrs[a] = 120; // D-0346: +10% skill level at two points above 10
      expect(effLevel(m, 'Lore')).toBeCloseTo(L * 1.1 * (1 + 2 * P.roster.intSkill)); // Lore is INT's: D-0334's 1% a point on top
      const good = checkChance(m, 'Lore', L);
      expect(good).toBeGreaterThan(three);
      expect(good).toBeGreaterThanOrEqual(0.65);
      m.attrs[a] = 80;
      expect(checkChance(m, 'Lore', L)).toBeLessThan(three); // below 10 lowers it the same way
      m.skills.Lore = undefined;
      expect(checkChance(m, 'Lore', L)).toBeLessThanOrEqual(0.1);
    }
  });

  it('12. a check\'s outcome is only grow, shrink or fail; it touches no HP or later fight', () => {
    const s = newGame({ seed: 23 });
    const m = s.roster.mercs[0]!;
    for (const kind of ['grow', 'shrink', 'fail'] as const) {
      const q = clone(s.quest.board[1]!);
      const out = { kind, amount: kind === 'fail' ? 0 : 7 };
      q.nodes = [{ kind: 'check', skill: 'Athletics', pass: out, fail: out, drop: null }, ...q.nodes];
      const x = withRun(s, q, [m.id]);
      const before = clone(x.quest.run!);
      advanceRun(x, []);
      const run = x.quest.run!;
      expect(run.hp).toEqual(before.hp);
      expect(run.injuries).toEqual({});
      const goldOnLine = (r: typeof run) => r.banked.gold + r.quest.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.gold : 0), 0);
      if (kind === 'grow') { expect(run.banked.gold).toBe(7); expect(run.result).toBeNull(); }
      if (kind === 'shrink') { expect(goldOnLine(run)).toBe(goldOnLine(before) - 7); expect(run.result).toBeNull(); }
      if (kind === 'fail') expect(run.result).toBe('failed');
      // nothing else on the later nodes changed but their gold
      expect(run.quest.nodes.map(n => ({ ...n, gold: 0 }))).toEqual(before.quest.nodes.map(n => ({ ...n, gold: 0 })));
    }
  });

  it('13. a run that ends early (a wipe) keeps every drop on passed nodes plus the gold for each fight cleared', () => {
    const s = hardGame(24);
    const q = clone(s.quest.board.find(q => q.difficulty === 'hard')!);
    const m = s.roster.mercs[0]!;
    const drop = s.quest.board.flatMap(b => b.nodes).find(n => n.drop)!.drop!;
    // two fights, the first holding a drop, then the rest
    q.nodes[0] = { kind: 'fight', foes: 2, boss: false, gold: 11, drop };
    q.mods = []; q.level = 1; // E-0371: a fight the squad wins (the harsher mods can take this one)
    const x = withRun(s, q, [m.id]);
    advanceRun(x, []);
    const run = x.quest.run!;
    run.result = 'wipe'; // the squad goes down at the next node
    expect(run.banked.gold).toBe(11);
    expect(drop.kind === 'ticket' ? run.banked.tickets.map(t => t.id) : Object.keys(run.banked.goods)).toEqual(drop.kind === 'ticket' ? [drop.ticket.id] : [drop.good]);
    const gold0 = x.gold;
    bankRun(x, []);
    expect(x.gold - gold0).toBe(run.paid);
    expect(run.paid).toBe(Math.round(11 * goldMult([x.roster.mercs[0]!]))); // CHA and trait factor on top (D-0298)
  });

  it('squad CHA and Greedy/Temperate adjust the paid gold on top of the budget (D-0298)', () => {
    const s = newGame({ seed: 25 });
    const q = clone(s.quest.board[0]!);
    const m = s.roster.mercs[0]!;
    m.attrs.CHA = 150;
    m.traits = m.traits.filter(t => t.kind !== 'personality' && t.kind !== 'mood').concat({ kind: 'personality', name: 'Greedy' }); // no other gold trait, no mood on CHA
    const x = withRun(s, q, [m.id]);
    x.quest.run!.banked.gold = 100;
    x.quest.run!.result = 'wipe';
    const g = x.gold;
    bankRun(x, []);
    expect(x.gold - g).toBe(Math.round(100 * (1 + 5 * P.quest.chaGold + (P.quest.traitGold.Greedy ?? 0))));
  });

  it('a card is half gold; its drop slots are dealt by P.quest.slotKinds (by tier): one named material in whole units, one Unknown, or gold; its total is its value', () => {
    const SK = P.quest.slotKinds.map(x => ({ ...x }));
    const tier = (q: Quest): number => questTier(q.level);
    try {
      const s = openHard(newGame({ seed: 21 }));
      levelUp(s, 10);
      const deal = (w: { material: number; unknown: number; gold: number }): Quest[] => { P.quest.slotKinds = SK.map(() => ({ ...w })); return boards(s, 20).flat(); };
      const allMat = deal({ material: 1, unknown: 0, gold: 0 });
      // most cards carry their materials (a hard card's consumable can take the value one unit needs)
      expect(allMat.filter(q => q.nodes.some(n => n.drop)).length / allMat.length).toBeGreaterThan(0.8);
      for (const q of allMat) {
        expect(questValue(q)).toBe(q.budget);
        const ds = q.nodes.flatMap(n => (n.drop ? [n.drop] : []));
        for (const d of ds) {
          expect(d.kind).toBe('goods');
          if (d.kind !== 'goods') continue;
          expect(P.base.costMaterials[tier(q) - 1]).toContain(d.good); // a build material of the quest's tier
          expect(Number.isInteger(d.qty) && d.qty >= 1).toBe(true);    // whole units, at least 1
          expect(d.value).toBe(Math.round(d.qty * goodValue(d.good) * P.base.wpToGold * P.quest.discount.goods)); // at its home value x the discount (D-1088)
        }
      }
      for (const q of deal({ material: 0, unknown: 1, gold: 0 })) {
        expect(questValue(q)).toBe(q.budget);
        const ds = q.nodes.flatMap(n => (n.drop ? [n.drop] : []));
        for (const d of ds) expect(d.kind).toBe('ticket');
        expect(ds.reduce((a, d) => a + d.value, 0)).toBeLessThanOrEqual(q.budget / 2); // a rolled Unknown stays inside the slots' half
      }
      for (const q of deal({ material: 0, unknown: 0, gold: 1 })) {
        expect(q.nodes.some(n => n.drop)).toBe(false);
        expect(questValue(q)).toBe(q.budget); // all gold: the fights carry the whole value
      }
      // the placeholder weights: every kind is dealt, the gold half holds on a card whose slots stay inside it
      const mixed = deal(SK[tier(s.quest.board[0]!) - 1]!), kinds = new Set(mixed.flatMap(q => q.nodes.flatMap(n => (n.drop ? [n.drop.kind] : []))));
      expect([...kinds].sort()).toEqual(['goods', 'ticket']);
      expect(mixed.some(q => !q.nodes.some(n => n.drop))).toBe(true);
      for (const q of mixed) expect(questValue(q)).toBe(q.budget);
    } finally { P.quest.slotKinds = SK; }
  });

  it('the reward paid is the card\'s: a full win its gold × the squad\'s CHA and every slot as dealt; the text UI lists it', () => {
    const s = openHard(newGame({ seed: 25 }));
    levelUp(s, 10);
    s.quest.board = makeBoard(s);
    const q = s.quest.board.find(x => x.nodes.some(n => n.drop?.kind === 'goods'))!, m = s.roster.mercs[0]!;
    m.attrs.CHA = 150; // CHA 15 and Greedy: a factor above 1 on the gold
    m.traits = m.traits.filter(t => t.kind !== 'personality' && t.kind !== 'mood').concat({ kind: 'personality', name: 'Greedy' });
    const cha = goldMult([m]);
    expect(cha).toBeGreaterThan(1);
    const x = withRun(s, q, [m.id]), run = x.quest.run!;
    const drops = q.nodes.flatMap(n => (n.drop ? [n.drop] : []));
    run.banked = { gold: q.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.gold : 0), 0), goods: {}, tickets: [] };
    for (const d of drops) if (d.kind === 'goods') run.banked.goods[d.good] = (run.banked.goods[d.good] ?? 0) + d.qty; else run.banked.tickets.push(d.ticket);
    run.result = 'win';
    const g0 = x.gold, st0 = { ...x.stock }, t0 = x.roster.tickets.length;
    bankRun(x, []);
    expect(x.gold - g0).toBe(Math.round(run.banked.gold * (q.goldMult ?? 1) * cha));
    expect(Math.abs(x.gold - g0 - questGold(q) * cha)).toBeLessThanOrEqual(1); // the card's gold × CHA (rounding)
    for (const d of drops) if (d.kind === 'goods') expect((x.stock[d.good] ?? 0) - (st0[d.good] ?? 0)).toBeCloseTo(drops.filter(e => e.kind === 'goods' && e.good === d.good).reduce((a, e) => a + (e.kind === 'goods' ? e.qty : 0), 0));
    expect(x.roster.tickets.length - t0).toBe(drops.filter(d => d.kind === 'ticket').length);
    expect(run.payout).toEqual({ cha, omens: q.goldMult ?? 1 });
    // the board lists each card's reward as dealt; the Reward screen the gold paid
    const text = renderScreen(s, choices(s));
    for (const b of s.quest.board) expect(text).toContain(`REWARD on a win: ${rewardText(b)}`);
    expect(rewardText(q)).toMatch(new RegExp(`^${questGold(q)} gold( \\+ (\\d+ [a-z ]+|a \\d(\\.5)?★ [a-z]+ Unknown))+$`));
    x.phase = 'reward'; x.screen = { name: 'reward' };
    expect(renderScreen(x, [])).toContain(`${x.gold - g0} gold paid (${run.banked.gold} banked × ${cha.toFixed(2)} CHA and traits)`);
  });

  it('War Room targeting forces its slot: ticked goods a material of the quest\'s tier on one card; the other cards\' slots lean to it', () => {
    const s = openHard(newGame({ seed: 26 }));
    s.base.buildings['War Room']!.tier = 2;
    levelUp(s, 10);
    const SK = P.quest.slotKinds.map(x => ({ ...x }));
    P.quest.slotKinds = SK.map(() => ({ material: 0, unknown: 0, gold: 1 })); // no material but the targeted one
    try {
      for (const b of boards(s, 10, x => { x.quest.target = { kinds: ['goods'], good: null }; })) {
        const hit = b.filter(q => q.targeted);
        expect(hit).toHaveLength(1);
        const ds = hit[0]!.nodes.flatMap(n => (n.drop ? [n.drop] : []));
        expect(ds).toHaveLength(1);
        expect(ds[0]!.kind === 'goods' && P.base.costMaterials[questTier(hit[0]!.level) - 1]!.includes(ds[0]!.good)).toBe(true);
        for (const q of b) { expect(questValue(q)).toBe(q.budget); if (q !== hit[0]) expect(q.nodes.some(n => n.drop)).toBe(false); }
      }
    } finally { P.quest.slotKinds = SK; }
    // the lean: ticked goods deals more material slots on the other cards
    const mats = (bs: Quest[][]): number => bs.flat().filter(q => !q.targeted).flatMap(q => q.nodes.filter(n => n.drop?.kind === 'goods')).length;
    expect(mats(boards(s, 40, x => { x.quest.target = { kinds: ['goods'], good: null }; }))).toBeGreaterThan(mats(boards(s, 40)));
  });
});

describe('the Inn and the Market (quests.md "The Inn", "The Market")', () => {
  it('22. a staffed Inn yields one recruit Stranger at week\'s end, an unstaffed one none, whatever the output', () => {
    const s = newGame({ seed: 31 });
    s.base.buildings.Inn = makeBuilding('Inn', 3);
    for (const [out, n] of [[0, 0], [1, 1], [2.5, 1]] as const) {
      const x = clone(s);
      x.base.output.Inn = out;
      const before = x.roster.tickets.length;
      nextWeekQuest(x, []);
      expect(x.roster.tickets.length - before).toBe(n);
      if (n) expect(x.roster.tickets.at(-1)!.kind).toBe('recruit');
    }
  });

  it('23. no home Job makes captive or material Unknowns: over played weeks they come only from quests (and the Market)', () => {
    let s = newGame({ seed: 34 });
    s.base.output.Inn = 1;
    for (let guard = 0; s.week < 9 && guard < 3000; guard++) {
      const c = autoPick(s, choices(s));
      if (!c) break;
      s = step(s, c.cmd).state;
    }
    expect(s.week).toBe(9);
    for (const t of s.roster.tickets) if (t.kind !== 'recruit') expect(['quest', 'market']).toContain(t.from);
    expect(s.roster.tickets.filter(t => t.from === 'inn').every(t => t.kind === 'recruit')).toBe(true);
  });

  it('28. the full stall needs a Trader at work (D-0329: the small stock does not); selling works without one', () => {
    let s = newGame({ seed: 32 });
    s.roster.tickets.push({ id: 't999', kind: 'material', star: 1, level: 1, leans: [], text: 'Unidentified material ★: a worn trinket', from: 'quest', week: 1 });
    s.quest.market = [{ id: 'wz', kind: 'goods', ticket: null, good: 'wood', qty: 5, price: 10, sold: false, needsTrader: true, premium: false, small: null }];
    s = doCmd(doId(s, 'skip'), { t: 'open', screen: 'market' });
    expect(ids(s)).toContain('sell999');
    expect(ids(s).some(i => /^w\d/.test(i))).toBe(false); // no Market, no Trader
    const g = s.gold;
    s = doId(s, 'sell999');
    expect(s.gold).toBeGreaterThan(g);
    expect(s.roster.tickets.some(t => t.id === 't999')).toBe(false);
  });

  it('27, 30. goods, mercs and recruit Strangers never sell; an identified Material does (D-0427)', () => {
    const s = newGame({ seed: 35 });
    const mat = newMaterial(s, 2, 3, 'y');
    s.roster.materials.push(mat);
    s.stock.wood = 50;
    const ids = sellables(s).map(x => x.id);
    expect(ids).toContain(mat.id);
    for (const x of s.roster.mercs) expect(ids).not.toContain(x.id);
    expect(ids).not.toContain('wood');
    expect(sellables(s).every(x => ['relic', 'thrall', 'material', 'ticket'].includes(x.kind))).toBe(true);
  });

  it('17. only a Patient (2 slots at most) loses injuries, the oldest first; an injured merc at another Job keeps them', () => {
    const s = newGame({ seed: 36 });
    s.base.buildings.Infirmary = bedsInfirmary(9);
    expect(JOBS.Infirmary![1]).toMatchObject({ kind: 'patient', max: 2 });
    expect(JSON.stringify(treeOf('Infirmary')).match(/slot1"/g)).toHaveLength(1); // 1 slot + one copy node
    const [, pat, other] = s.roster.mercs; // no Doctor: a Patient heals a share of an injury a week alone (Open details)
    const inj = (name: string, week: number) => ({ name, attr: 'CON' as const, week });
    pat!.injuries = [inj('Old Wound', 1), inj('New Wound', 2)];
    other!.injuries = [inj('Limp', 1)];
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'assign', unit: pat!.id, building: 'Infirmary', job: 1 }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    let first: string | null = null;
    for (let w = 0; w < 30 && pat!.injuries.length; w++) {
      const before = pat!.injuries.map(i => i.name), out: GameEvent[] = [];
      runHomeWork(s, [], out);
      if (!first && pat!.injuries.length < before.length) first = before.find(n => !pat!.injuries.some(i => i.name === n))!;
    }
    expect(first).toBe('Old Wound');
    expect(pat!.injuries).toEqual([]);
    expect(other!.injuries.map(i => i.name)).toEqual(['Limp']);
  });

  it('a won quest banks its gold, goods and Unknowns at week\'s end (auto-play smoke)', () => {
    let s = newGame({ seed: 33 });
    s = doId(doId(doId(doId(s, 'q1'), 'fill'), 'ok'), 'end');
    s = doId(s, 'goall');
    expect(s.phase).toBe('reward');
    const run = s.quest.run!;
    expect(run.result).not.toBeNull();
    expect(run.paid).not.toBeNull();
  });
});
