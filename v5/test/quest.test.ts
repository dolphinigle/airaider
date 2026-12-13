// The quest system: docs/design/quests.md Build checklist (board, card, budget, War Room, run, checks, Inn, Market).
import { forCmd, forPick, toBoard } from './board';
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, hardGame, openBeds, openHard, openNightmare } from './unlock-helpers';
import { attrTenths, choices, effLevel, newGame, P, skillAttr, step, worldView } from '../src/engine';
import type { Command, GameEvent, GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { applyBaseCommand, goodValue, makeBuilding, runHomeWork, treeOf } from '../src/engine/base';
import { ATTRS, ENEMY_TYPE, GOODS, JOBS } from '../src/engine/data';
import { newInjury, newRelic, sellables } from '../src/engine/roster';
import { autoPick } from '../src/cli/policy';
import { makeFoes, questMaxHp } from '../src/engine/fight';
import { advanceRun, bankRun, checkChance, checker, goldMult, makeBoard, nextWeekQuest, questBudget, questGold, questTier, questValue, rewardBudget, rewardText, startRun } from '../src/engine/quest';
import { renderScreen } from '../src/cli/screen';
import { lineGold, questDrops } from '../src/engine/quest/board';
import { plainTicketValue } from '../src/engine/roster';
import { itemGold } from '../src/engine/inventory';


const ids = (s: GameState): string[] => choices(s).map(c => c.id);
const doId = (s: GameState, id: string): GameState => {
  s = forPick(s, x => x.id === id);
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} in ${ids(s).join(' ')}`).toBeTruthy();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const doCmd = (s: GameState, cmd: Command): GameState => step(forCmd(s, cmd), cmd).state;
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
      for (const q of s.quest.board) {
        expect(q.title && q.hook && q.bossName).toBeTruthy();
        // E-0387 section 5: one name a non-boss foe of the whole quest, in line order (the card call replaces them in order)
        expect(q.foeNames.length).toBe(q.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.line!.filter(f => !f.boss).length : 0), 0));
        expect([1, 2, 3]).toContain(q.size);
        expect(q.mods.length).toBe(P.quest.modsPerQuest[q.difficulty]); // R99: easy and medium plain, hard and nightmare one counter mod
        const [f0, f1] = P.foes.fights[q.difficulty]!, nf = q.nodes.filter(n => n.kind === 'fight').length;
        expect(nf).toBeGreaterThanOrEqual(f0); expect(nf).toBeLessThanOrEqual(f1); // R88
        const [lo, hi] = P.quest.checkCount[q.difficulty]!, cs = q.nodes.filter(n => n.kind === 'check').length; // D-1103 point 158
        expect(cs).toBeGreaterThanOrEqual(lo); expect(cs).toBeLessThanOrEqual(hi);
        expect(q.nodes.every(n => n.kind === 'fight' || n.kind === 'check' || n.kind === 'treasure')).toBe(true);
        const last = q.nodes.at(-2)!; // D-1103 point 153: the treasure follows the last fight
        expect(q.nodes.at(-1)!.kind).toBe('treasure');
        expect(last.kind).toBe('fight');
        // E-0387 section 4: easy's one fight is elite-led, no boss; medium and harder end in the boss fight
        expect(q.nodes.filter(n => n.kind === 'fight' && n.boss)).toHaveLength(q.difficulty === 'easy' ? 0 : 1);
        if (q.difficulty !== 'easy') expect(last.kind === 'fight' && last.boss).toBe(true);
        for (const n of q.nodes) if (n.kind === 'check') expect(n.skill).toBeTruthy();
        if (q.foeType !== 'Unknown') expect(!!(q.weak && q.resist)).toBe(!!ENEMY_TYPE[q.foeType]!.weak); // D-1218: the six neutral types have none
        // D-1103 point 154: the first check is the reward check (its prize), the rest hazards; no fight holds a piece
        q.nodes.filter(n => n.kind === 'check').forEach((n, i) => { if (n.kind === 'check') { expect(!!n.prize).toBe(i === 0); expect(n.place).toBeTruthy(); } });
      }
    }
  });

  it('R88 (E-0387 section 4): an easy quest is a check and its elite-led fight; medium two fights, hard two or three, the nightmare three, the last the boss\'s', () => {
    const shape = (q: Quest) => q.nodes.map(n => (n.kind === 'fight' ? (n.boss ? 'boss' : n.elite ? 'elite' : 'fight') : n.kind));
    const seen = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      const s = openNightmare(newGame({ seed })); // easy, medium, hard, hard and a fresh nightmare
      for (const q of makeBoard(s)) {
        seen.add(q.difficulty);
        const fights = q.nodes.filter(n => n.kind === 'fight').length;
        if (q.difficulty === 'easy') expect(shape(q)).toEqual(['check', 'elite', 'treasure']); // point 138: easy an elite in a 12 s fight, no boss; D-1103 point 153: the treasure after it
        else {
          expect(fights).toBeGreaterThanOrEqual({ medium: 2, hard: 2, nightmare: 3 }[q.difficulty]); // "hard = 2/3 (random), nightmare = 3"
          expect(fights).toBeLessThanOrEqual({ medium: 2, hard: 3, nightmare: 3 }[q.difficulty]);
          expect(shape(q).slice(-2)).toEqual(['boss', 'treasure']);
          if (q.difficulty !== 'medium') expect(shape(q).filter(x => x === 'fight')).toHaveLength(0); // point 143: an elite in every normal fight
        }
      }
    }
    expect([...seen].sort()).toEqual(['easy', 'hard', 'medium', 'nightmare']);
  });

  it('E-0387 (R100): a hard quest holds more foe than an easy one, its fights two or three, the easy one one', () => {
    const qs = boards(newGame({ seed: 2 }), 10).flat();
    const fights = (q: Quest) => q.nodes.filter(n => n.kind === 'fight');
    const easy = qs.find(q => q.difficulty === 'easy')!, hard = qs.find(q => q.difficulty === 'hard')!;
    expect([2, 3]).toContain(fights(hard).length);
    expect(fights(easy).length).toBe(1);
    expect(questFoeHp(hard)).toBeGreaterThan(questFoeHp(easy));
  });

  it('E-0387 section 4: no battle mod sets the foe count: P.foes.count in every fight (point 132; 1-3 since point 310)', () => {
    for (const b of boards(newGame({ seed: 2 }), 40)) for (const q of b) for (const n of q.nodes) if (n.kind === 'fight') {
      expect(n.foes).toBeGreaterThanOrEqual(P.foes.count[0]); expect(n.foes).toBeLessThanOrEqual(P.foes.count[1]); // 1-3 since D-1103 point 310
    }
  });
});

describe('the value budget (quests.md "The value budget")', () => {
  it('4. D-1097 point 14: half the budget is gold, half a loot pull: drops plus gold add up to the budget within the loot\'s ±10% a draw; goods at their home value x 0.8', () => {
    let goods = 0;
    for (const level of [1, 5, 10, 16]) {
      const s = newGame({ seed: level });
      levelUp(s, level);
      for (const b of boards(s, 40)) for (const q of b) {
        // the budget as paid, with the quest's ±5% roll (D-1103 point 628; D-1185's board draws reached a roll the dealt budget's drift missed)
        const B = rewardBudget(q), half = B - Math.round(B / 2), drift = half * (Math.pow(1 + P.loot.variance, P.loot.draws) - 1) + 2;
        expect(Math.abs(questValue(q) - B)).toBeLessThanOrEqual(drift);
        expect(questDrops(q).length).toBeLessThanOrEqual(P.loot.draws); // the third non-gold draw ends the pull
        for (const n of q.nodes) if (n.kind === 'fight') expect(n.gold).toBeGreaterThanOrEqual(0);
        for (const d of questDrops(q)) {
          if (d.kind === 'goods') { goods++; expect(d.value).toBe(Math.round(d.qty * goodValue(d.good) * P.base.wpToGold * 0.8)); }
          // the difficulty's top word caps the rarity (D-1100; Mythic's tiers end at 12); a recruit or captive ticket shows its own star's
          // rarity, rolled by the difficulty (D-1103 point 1504: easy up to 3 stars, Rare+), so it is capped by its star instead
          const unit = d.kind === 'ticket' && d.ticket.kind !== 'relic';
          if (unit) expect(d.ticket.star).toBeLessThanOrEqual(P.loot.unitTicket.rolls[q.difficulty]!.cap);
          else expect(d.tier).toBeLessThanOrEqual(2 * Math.max(...P.loot.odds[q.difficulty]!.map((x: number, i: number) => (x > 0 ? i : 0))) + 2);
        }
      }
    }
    expect(goods).toBeGreaterThan(0);
  });

  it('5. a harder quest has a larger budget and more foe (R93\'s pack, R100); easy one fight, medium two, hard two or three (R88)', () => {
    for (const level of [1, 3, 9, 15, 20]) {
      const s = openHard(newGame({ seed: 9 })); // D-0804: the hard card on
      levelUp(s, level);
      const b = makeBoard(s), [e, m, h] = (['easy', 'medium', 'hard'] as const).map(d => b.find(q => q.difficulty === d));
      expect(e!.budget).toBeLessThan(m!.budget);
      expect(m!.budget).toBeLessThan(h!.budget);
      const fights = (q: Quest) => q.nodes.filter(n => n.kind === 'fight').length;
      expect([fights(e!), fights(m!)]).toEqual([1, 2]); expect([2, 3]).toContain(fights(h!)); // R88: "hard = 2/3 (random)"
      // The whole quest's foe HP is not monotone in the difficulty since one foe a fight can be dealt (D-1103 point 310): R100 step 4 gives a
      // lone foe the budget ÷ a smaller λ (more HP, less damage, the same fight length), so the budget above is the measure that rises.
      expect(questFoeHp(e!)).toBeGreaterThan(0);
      expect(questBudget(s, h!.size, 'nightmare', h!.wp)).toBeGreaterThan(questBudget(s, h!.size, 'hard', h!.wp)); // D-0804: the nightmare the richest, at hard's level
    }
    expect(P.foes.pack.nightmare!).toBeGreaterThan(P.foes.pack.hard!); // R93: the balanced pack grows with the difficulty, so the foes do
  });
});

describe('the War Room (quests.md "The War Room")', () => {
  const t2 = (s: GameState): GameState => { const x = clone(s); x.base.buildings['War Room']!.tier = 2; return x; };
  /** D-0428: captive Unknowns are dealt only once the pens (the Prison, D-1063) stand. */
  const pens = (s: GameState): GameState => { s.base.buildings.Prison = makeBuilding('Prison'); return s; };

  it('7. targeting set this week changes only next week\'s board, whose quests lean their loot to the ticked kind (D-1099 point 6)', () => {
    let s = t2(newGame({ seed: 11 }));
    const board = JSON.stringify(s.quest.board);
    s = doId(s, 'skip');
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === 'War Room')!.cmd);
    s = doCmd(s, { t: 'target', kind: 'goods', on: true });
    expect(s.quest.target).toEqual({ kinds: ['goods'] });
    expect(JSON.stringify(s.quest.board)).toBe(board);
    const x = clone(s);
    nextWeekQuest(x, []);
    expect(x.quest.board.every(q => q.targeted)).toBe(true);
  });

  it('targeting needs War Room T2: no target choices at T1, and a T1 board ignores the setting', () => {
    let s = newGame({ seed: 13 });
    s = doId(s, 'skip');
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === 'War Room')!.cmd);
    expect(ids(s).filter(i => i.startsWith('tg'))).toEqual([]);
    s.quest.target = { kinds: ['captive'] };
    expect(makeBoard(clone(s)).some(q => q.targeted)).toBe(false);
    expect(ids(t2(s)).filter(i => i.startsWith('tg')).length).toBe(5); // D-1103 point 1024: gold, recruit, captive (listed before the pens), relic, goods
    expect(ids(t2(pens(s))).filter(i => i.startsWith('tg')).length).toBe(5);
  });

  it('8. a ticked kind multiplies its loot row\'s weight (P.loot.leanMult, D-1099 point 17): more of it, never the exact item or its roll', () => {
    const tw = P.loot.ticketWeights; P.loot.ticketWeights = { recruit: 0.5, captive: 0.3, relic: 0.2 }; // the fitted captive weight is tiny: read the lean on the designer's first weights
    const s = t2(pens(newGame({ seed: 14 })));
    levelUp(s, 10);
    const captives = (bs: Quest[][]) => bs.flat().flatMap(q => questDrops(q).flatMap(d => (d.kind === 'ticket' && d.ticket.kind === 'captive' ? [d.ticket] : [])));
    const plain = captives(boards(s, 60));
    const tilted = captives(boards(s, 60, x => { x.quest.target = { kinds: ['captive'] }; }));
    expect(tilted.length).toBeGreaterThan(plain.length);
    expect(new Set(tilted.map(t => t.star)).size).toBeGreaterThan(1); // the star is still rolled
    expect(new Set(tilted.map(t => t.text)).size).toBeGreaterThan(1);
    P.loot.ticketWeights = tw;
  });

  it('D-1103 point 1024: a ticked relic kind leans the relic row: more relic tickets', () => {
    const s = t2(newGame({ seed: 14 }));
    levelUp(s, 10);
    const relics = (bs: Quest[][]) => bs.flat().flatMap(q => questDrops(q).filter(d => d.kind === 'ticket' && d.ticket.kind === 'relic'));
    const plain = relics(boards(s, 60)), tilted = relics(boards(s, 60, x => { x.quest.target = { kinds: ['relic'] }; }));
    expect(tilted.length).toBeGreaterThan(plain.length);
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
    q.nodes = [{ kind: 'check', skill: 'Lore', place: 'Trapped hall', prize: null, ends: false }, ...q.nodes];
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

  it('12. D-1103 points 153-154 (R101): the reward check banks its prize on a pass and loses it on a fail, nothing else; a hazard\'s fail costs each merc 15% of its max HP, or ends the quest', () => {
    const s = newGame({ seed: 23 });
    const m = s.roster.mercs[0]!, clamp = P.quest.checkClamp;
    const prize = { kind: 'goods' as const, good: 'wood', qty: 7, value: 7, tier: 0 };
    type Ck = Extract<Quest['nodes'][number], { kind: 'check' }>;
    const cases: [Ck, boolean][] = [
      [{ kind: 'check', skill: 'Athletics', place: 'Stores', prize: { kind: 'drop', drop: prize }, ends: false }, true],
      [{ kind: 'check', skill: 'Athletics', place: 'Stores', prize: { kind: 'drop', drop: prize }, ends: false }, false],
      [{ kind: 'check', skill: 'Athletics', place: 'Strongbox', prize: { kind: 'gold', amount: 9 }, ends: false }, true],
      [{ kind: 'check', skill: 'Athletics', place: 'Rope bridge', prize: null, ends: false }, true],
      [{ kind: 'check', skill: 'Athletics', place: 'Rope bridge', prize: null, ends: false }, false],
      [{ kind: 'check', skill: 'Athletics', place: 'Rope bridge', prize: null, ends: true }, false],
    ];
    for (const [node, pass] of cases) {
      const q = clone(s.quest.board[1]!);
      q.nodes = [node, ...q.nodes];
      const x = withRun(s, q, [m.id]);
      const before = clone(x.quest.run!);
      P.quest.checkClamp = pass ? [1, 1] : [0, 0]; // the check's draw forced
      advanceRun(x, []);
      P.quest.checkClamp = clamp;
      const run = x.quest.run!, mx = questMaxHp(m);
      expect(run.injuries).toEqual({});
      expect(run.quest.nodes).toEqual(before.quest.nodes); // no later node changes
      if (node.prize) {
        expect(run.hp).toEqual(before.hp);
        expect(run.result).toBeNull();
        expect(run.banked.goods.wood ?? 0).toBe(pass && node.prize.kind === 'drop' ? 7 : 0);
        expect(run.banked.gold).toBe(pass && node.prize.kind === 'gold' ? 9 : 0);
      } else if (pass) { expect(run.hp).toEqual(before.hp); expect(run.result).toBeNull(); }
      else if (node.ends) expect(run.result).toBe('failed');
      else { expect(run.hp[m.id]).toBe(Math.max(1, before.hp[m.id]! - Math.round(P.foes.fightShare * mx))); expect(run.result).toBeNull(); }
    }
  });

  it('13. a run that ends early (a wipe) keeps a prize won and the gold for each fight cleared; the treasure past it is not reached', () => {
    const s = hardGame(24);
    const q = clone(s.quest.board.find(q => q.difficulty === 'hard')!);
    const m = s.roster.mercs[0]!, clamp = P.quest.checkClamp;
    const drop = s.quest.board.flatMap(questDrops).find(d => d.kind !== 'box') ?? { kind: 'goods' as const, good: 'wood', qty: 2, value: 2, tier: 1 }; // a box's gold comes home with the quest's (D-1136: this seed's board may hold none, then a goods drop)
    const rest = { kind: 'goods' as const, good: 'stone', qty: 3, value: 3, tier: 0 };
    // the reward check holding the piece, a fight, then the treasure
    q.nodes = [{ kind: 'check', skill: 'Athletics', place: 'Sunken chest', prize: { kind: 'drop', drop }, ends: false }, { kind: 'fight', foes: 2, boss: true, gold: 11 }, { kind: 'treasure', gold: 50, drops: [rest] }];
    q.mods = []; q.level = 1; q.size = 1; // E-0371: a fight the squad wins (the harsher mods can take this one); D-1105: a one-merc run's foes (a hard card asks 3)
    const x = withRun(s, q, [m.id]);
    P.quest.checkClamp = [1, 1];
    advanceRun(x, []);
    P.quest.checkClamp = clamp;
    advanceRun(x, []);
    const run = x.quest.run!;
    if (run.result === 'wipe') return; // a lost fight banks nothing from it
    run.result = 'wipe'; // the squad goes down before the treasure
    expect(run.banked.gold).toBe(11);
    expect(run.banked.goods.stone ?? 0).toBe(0);
    if (drop.kind === 'ticket') expect(run.banked.tickets.map(t => t.id)).toEqual([drop.ticket.id]);
    else if (drop.kind === 'goods') expect(run.banked.goods[drop.good]).toBe(drop.qty);
    else if (drop.kind === 'item') expect(run.banked.items).toEqual([drop.item]);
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

  it('the reward paid is the card\'s: a full win its gold × the squad\'s CHA and every slot as dealt; the text UI lists it', () => {
    const s = openHard(newGame({ seed: 25 }));
    levelUp(s, 10);
    let found: Quest | undefined;
    for (let k = 0; !found && k < 40; k++) { s.quest.board = makeBoard(s); found = s.quest.board.find(x => questDrops(x).some(d => d.kind === 'goods')); } // a board with a goods drop (D-1100 point 28's Gold tier deals fewer)
    const q = found!, m = s.roster.mercs[0]!;
    m.attrs.CHA = 150; // CHA 15 and Greedy: a factor above 1 on the gold
    m.traits = m.traits.filter(t => t.kind !== 'personality' && t.kind !== 'mood').concat({ kind: 'personality', name: 'Greedy' });
    const cha = goldMult([m]);
    expect(cha).toBeGreaterThan(1);
    const x = withRun(s, q, [m.id]), run = x.quest.run!;
    const drops = questDrops(q);
    run.banked = { gold: lineGold(q), goods: {}, tickets: [] };
    for (const d of drops) if (d.kind === 'goods') run.banked.goods[d.good] = (run.banked.goods[d.good] ?? 0) + d.qty; else if (d.kind === 'ticket') run.banked.tickets.push(d.ticket);
    run.result = 'win';
    const g0 = x.gold, st0 = { ...x.stock }, t0 = x.roster.tickets.length;
    bankRun(x, []);
    expect(x.gold - g0).toBe(Math.round(run.banked.gold * (q.goldMult ?? 1) * cha));
    expect(Math.abs(x.gold - g0 - questGold(q) * cha)).toBeLessThanOrEqual(1); // the card's gold × CHA (rounding)
    for (const d of drops) if (d.kind === 'goods') expect((x.stock[d.good] ?? 0) - (st0[d.good] ?? 0)).toBeCloseTo(drops.filter(e => e.kind === 'goods' && e.good === d.good).reduce((a, e) => a + (e.kind === 'goods' ? e.qty : 0), 0));
    expect(x.roster.tickets.length - t0).toBe(drops.filter(d => d.kind === 'ticket').length);
    expect(run.payout).toEqual({ cha, omens: q.goldMult ?? 1 });
    // the board lists each card's reward as dealt; the Reward screen the gold paid
    const text = renderScreen(toBoard(s), choices(toBoard(s)));
    for (const b of s.quest.board) expect(text).toContain(`REWARD on a win: ${rewardText(b)}`);
    expect(rewardText(q).startsWith(`${questGold(q)} gold + `)).toBe(true);
    x.phase = 'reward'; x.screen = { name: 'reward' };
    expect(renderScreen(x, [])).toContain(`${x.gold - g0} gold paid (${run.banked.gold} banked × ${cha.toFixed(2)} CHA and traits)`);
  });

});

describe('the Inn and the Market (quests.md "The Inn", "The Market")', () => {
  it('22. a staffed Inn yields one recruit Stranger at week\'s end, an unstaffed one none, whatever the output', () => {
    const s = newGame({ seed: 31 });
    s.base.buildings.Inn = makeBuilding('Inn');
    s.base.buildings.Inn.jobs[0]!.workers = [s.roster.mercs[0]!.id]; // D-1103 point 1251: one ticket a Recruiter at work
    for (const [out, n] of [[0, 0], [1, 1], [2.5, 1]] as const) {
      const x = clone(s);
      x.base.output.Inn = out;
      const before = x.roster.tickets.length;
      nextWeekQuest(x, []);
      expect(x.roster.tickets.length - before).toBe(n);
      if (n) expect(x.roster.tickets.at(-1)!.kind).toBe('recruit');
    }
  });

  it('23. no home Job makes captive or relic Unknowns: over played weeks they come only from quests (and the Market)', () => {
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

  it('28. a buy needs the Market built (D-1138: the stall is read from the state); the Market sells nothing, an Unknown sells on the Unknowns screen (D-1103 point 1282)', () => {
    let s = newGame({ seed: 32 });
    s.roster.tickets.push({ id: 't999', kind: 'relic', star: 1, level: 1, leans: [], text: 'Unidentified relic ★: a worn trinket', from: 'quest', week: 1 });
    s = doCmd(doId(s, 'skip'), { t: 'open', screen: 'market' });
    expect(ids(s)).not.toContain('sell999');
    expect(ids(s).some(i => /^w\d/.test(i))).toBe(false); // no Market
    s = doCmd(doId(s, 'back'), { t: 'open', screen: 'unknowns' });
    expect(ids(s)).toContain('sell999');
    const g = s.gold;
    s = doId(s, 'sell999');
    expect(s.gold).toBeGreaterThan(g);
    expect(s.roster.tickets.some(t => t.id === 't999')).toBe(false);
  });

  it('27, 30. goods, mercs and recruit Strangers never sell; a relic does (D-1178)', () => {
    const s = newGame({ seed: 35 });
    const mat = newRelic(s, 2, 3, 'y');
    s.stock.wood = 50;
    const ids = sellables(s).map(x => x.id);
    expect(ids).toContain(mat.id);
    for (const x of s.roster.mercs) expect(ids).not.toContain(x.id);
    expect(ids).not.toContain('wood');
    expect(sellables(s).every(x => ['relic', 'thrall', 'ticket'].includes(x.kind))).toBe(true);
  });

  it('17. only a Patient (2 slots at most) loses injuries, the worst first (D-1112); an injured merc at another Job keeps them', () => {
    const s = newGame({ seed: 36 });
    s.gold = 5000; // D-1112: fees by star
    s.base.buildings.Infirmary = bedsInfirmary();
    expect(JOBS.Infirmary![1]).toMatchObject({ kind: 'patient', max: 2 });
    expect(JSON.stringify(treeOf('Infirmary')).match(/slot1"/g)).toHaveLength(1); // 1 slot + one copy node
    const [, pat, other] = s.roster.mercs; // no Doctor: a Patient heals a share of an injury a week alone (Open details)
    pat!.injuries = [newInjury('chest', 1, 1), newInjury('face', 2, 2)];
    other!.injuries = [newInjury('leg', 1, 1)];
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'assign', unit: pat!.id, building: 'Infirmary', job: 1 }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    let first: string | null = null;
    for (let w = 0; w < 30 && pat!.injuries.length; w++) {
      const before = pat!.injuries.map(i => i.name), out: GameEvent[] = [];
      runHomeWork(s, [], out);
      if (!first && pat!.injuries.length < before.length) first = before.find(n => !pat!.injuries.some(i => i.name === n))!;
    }
    expect(first).toBe('Split Lip');
    expect(pat!.injuries).toEqual([]);
    expect(other!.injuries.map(i => i.name)).toEqual(['Twisted Ankle']);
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

describe('the reward follows the hazards (D-1103 point 317)', () => {
  it('pays a quest with more hazard threat more and one with less less, the mean of each difficulty unchanged; easy untouched', async () => {
    const { hazardPay } = await import('../src/engine/quest/board');
    for (const d of ['medium', 'hard', 'nightmare'] as const) {
      const [f0, f1] = P.foes.fights[d]!, [c0, c1] = P.quest.checkCount[d]!;
      let sum = 0, k = 0;
      for (let f = f0; f <= f1; f++) for (let c = c0; c <= c1; c++) { sum += hazardPay(d, f, c - 1); k++; }
      expect(sum / k).toBeCloseTo(1, 9); // the average quest pays as before
      expect(hazardPay(d, f0, c1 - 1)).toBeGreaterThan(hazardPay(d, f0, c0 - 1)); // a hazard more pays more
    }
    expect(hazardPay('medium', 2, 0)).toBeLessThan(1); // medium with no hazard pays less than before
    expect(hazardPay('easy', 1, 0)).toBe(1);
    // D-1103 point 1341: the fight count no longer moves the pay, and a hard card never pays under a medium one of its shape
    expect(hazardPay('hard', 2, 1)).toBeCloseTo(hazardPay('hard', 3, 1), 9);
    const { packWp } = await import('../src/engine/quest/board');
    const pay = (d: 'medium' | 'hard', n: number) => (3 + packWp(d)) * P.quest.mult[d]! * hazardPay(d, 2, n);
    expect(pay('hard', 1)).toBeGreaterThan(pay('medium', 1) * 1.15);
  });
});
