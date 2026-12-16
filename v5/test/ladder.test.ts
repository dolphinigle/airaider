// D-0422 (D-0363, D-0366, D-0367; BT-001, BT-003, BT-005): the Prestige ladder, no Prestige for a standing base, the Scribe starter,
// the odds text and the squad-size threat.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, nextRung, oddsText, rung, rungFor, rungsPaid, step, topBar } from '../src/engine';
import { boxRung, claimRungs } from '../src/engine/base';
import { edgeLast, makeFoes } from '../src/engine/fight';
import type { GameEvent, GameState } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

const pay = (s: GameState): string[] => claimRungs(s, [] as GameEvent[]);

describe('D-0363: no Prestige for a standing base', () => {
  it('a new game holds none and lists no "Buildings standing" source', () => {
    for (const seed of [1, 2, 3]) {
      const s = newGame({ seed });
      expect(s.base.prestige.held).toBe(0);
      expect(s.base.prestige.sources.buildings).toBeUndefined();
    }
  });
  // D-1103 point 1378 (BT-027, the designer: "that "starting merc include lore skill" and "first building library" should only be for
  // tutorial. the general sneario dont have that"): no Lore is forced; the opening's Jobs' skills (Cooking, Leadership) still are
  it('the starters always include the opening Jobs\' skills (P.start.starterSkills) outside the founder; Lore is not forced', () => {
    expect(P.start.starterSkills).not.toContain('Lore');
    for (let seed = 1; seed <= 40; seed++) {
      const ms = newGame({ seed }).roster.mercs;
      for (const k of P.start.starterSkills) expect(ms.slice(1).some(m => m.skills[k as keyof typeof m.skills]), `seed ${seed} ${k}`).toBe(true);
    }
  });
});

describe('D-0367: the Prestige ladder', () => {
  it('rungs rise with held; the first is a 5★ recruit Unknown (D-1103 point 1537; 4★ since point 327), then consumables (D-0976) with a prize every fourth rung (D-0426 item 4)', () => {
    const ks = Array.from({ length: 30 }, (_, k) => rung(k));
    for (let k = 1; k < ks.length; k++) expect(ks[k]!.at).toBeGreaterThan(ks[k - 1]!.at);
    const R = P.prestige.ladder.recruitRung; // D-1103 points 1362-1365: the 4★ recruit has its own rung (weeks 3-4), with the first +1
    expect(ks[R]).toMatchObject({ at: P.prestige.ladder.rungs[R]![0], kind: 'recruit', star: P.prestige.ladder.firstStar, prize: true }); expect(P.prestige.ladder.firstStar).toBe(5); // the rungs are a table (P.prestige.ladder.rungs)
    expect(ks[0]!.at).toBeGreaterThan(P.prestige.buildingPerW); // E-0260: above a lone Library's starting Scribe (one point of work)
    expect(ks.slice(0, 11).map(r => r.kind)).toEqual(['item', 'box', 'recruit', 'item', 'relicUnknown', 'box', 'item', 'box', 'recruit', 'item', 'item']); // D-1103 point 1607: tier 5 starts on rung 8 with the recruit, its box on rung 7 // D-1103 points 1358-1365: the prizes on the main rungs (+1 manpower) and the recruit's, the consumables between // D-1103 point 1278: the table re-placed on the 155-rung ladder (rungs 1-3 potions, 5-6 lootboxes, 7 a reroll orb); // D-1103 point 1168; point 1149: the Skill XP rungs are lootboxes; D-1028: the first captive prize is a recruit; D-1139: the reward table re-placed on the re-applied ladder (R87); D-1237: rung 6's gold is a reroll orb
    expect(ks.map(r => r.at)).toEqual(P.prestige.ladder.rungs.slice(0, 30).map(r => r[0]));
  });

  it('a start holds below the first rung (the baseline never pays it) and the top bar names the goal', () => {
    const s = newGame({ seed: 1 });
    const goal = Math.min(rung(0).at, boxRung(0)!.at); // D-1101: the 1★ box rung sits at the first Prestige made, below rung 0
    expect(nextRung(s)).toMatchObject({ at: goal, left: goal });
    expect(rungsPaid(s)).toBe(0);
    expect(topBar(s).goal).toMatchObject({ at: goal });
    expect(pay(s)).toEqual([]);
  });

  it('crossing a rung pays it once: a ticket from "prestige", or a consumable (D-0976); a fall in held takes nothing back and re-crossing pays nothing', () => {
    const s = newGame({ seed: 1 }); s.events.tiersDone = 99; // D-1103 point 1604: a tier's first rung pays with its event; here at once
    // D-1103 points 1358-1365: rung 0 a consumable, rung 1 a lootbox, rung 2 the 4★ recruit's own rung
    const box = (xs: string[]): string[] => xs.filter(l => !/, opened\.$/.test(l)); // E-0382: the 1★ box rung (D-1099 point 4) at the first Prestige pays on its own line
    const want = rungFor(s, 0).item!;
    s.base.prestige.held = rung(0).at;
    expect(box(pay(s))).toHaveLength(1);
    expect(s.inv!.stacks.map(x => x.kind)).toContain(want.kind);
    expect(rungsPaid(s)).toBe(1);
    s.base.prestige.held = 10;
    expect(pay(s)).toEqual([]);
    const gold = s.gold;
    s.base.prestige.held = rung(0).at;
    expect(pay(s)).toEqual([]);
    expect(s.gold).toBe(gold);
    const R = P.prestige.ladder.recruitRung;
    s.base.prestige.held = rung(R).at;
    expect(box(pay(s))).toHaveLength(R);
    const t = s.roster.tickets.filter(x => x.from === 'prestige' && x.kind === 'recruit').at(-1)!;
    expect(t).toMatchObject({ kind: 'recruit', from: 'prestige' });
    expect(t.star).toBeGreaterThanOrEqual(3); // D-0466: computed from its leans; the rung's star is a Guaranteed lean
    expect(rungsPaid(s)).toBe(R + 1);
  });

  it('one big jump pays every rung it crosses, in order', () => {
    const s = newGame({ seed: 2 });
    s.base.prestige.held = rung(4).at; // E-0376 round 5: rungs a Prestige apart (26, 27), so held is rung 4's own
    const lines = pay(s).filter(l => !/, opened\.$/.test(l)); // E-0382: the box rungs (D-1099 point 4) pay on their own lines
    expect(lines).toHaveLength(5);
    expect(lines[0]).toContain(`Prestige ${rung(0).at} reached`);
    expect(lines[4]).toContain(`Prestige ${rung(4).at} reached`);
    expect(rungsPaid(s)).toBe(5);
  });

  it('an older save without the count pays nothing for the rungs its held already passed, silently', () => {
    const s = newGame({ seed: 3 });
    s.base.prestige.held = rung(5).at + 1;
    delete s.base.prestige.rungs; delete s.base.prestige.boxes; // neither count (D-1099 point 4: the box rungs' too)
    let k = 0; while (rung(k).at <= s.base.prestige.held) k++; // the rungs its held passed (two rungs may share a level, E-0380's table)
    expect(rungsPaid(s)).toBe(k);
    expect(pay(s)).toEqual([]);
    s.base.prestige.held = rung(k).at; // the next rung up (and a box rung below it, if one sits between: D-1099 point 4)
    expect(pay(s).filter(x => x.includes(`Prestige ${rung(k).at} reached`))).toHaveLength(1); // D-1103 point 1278: rung 6 is a lootbox itself now, so the rung's own line is counted
  });

  /* E-0376 (D-1045): pins the old opening's auto-player timing */ it.skip('a staffed Library alone never pays the first rung in week 1 (E-0260: its starting Scribe holds 31 to 32 against 33); the auto-player earns it with its own buys within 10 weeks', () => {
    let s = newGame({ seed: 1 });
    const lines: string[] = [];
    let guard = 0, afterWeek1 = -1;
    while (s.history.length < 10 && guard++ < 6000) {
      s = step(s, autoPick(s, choices(s))!.cmd).state;
      if (s.history.length === 1 && afterWeek1 < 0) afterWeek1 = rungsPaid(s);
      for (const l of s.report?.lines ?? []) if (/^Prestige \d+ reached/.test(l) && !lines.includes(l)) lines.push(l);
    }
    expect(afterWeek1).toBe(0);
    expect(lines[0]).toBe(`Prestige ${rung(0).at} reached: a 3★ recruit Unknown (see Unknowns). The manpower limit rises to ${P.prestige.manpower.base + P.prestige.ladder.rungs[0]![1]}.`);
    expect(rungsPaid(s)).toBeGreaterThanOrEqual(1);
  });
});

describe('BT-003: the odds read as sims, and a small squad meets stronger foes', () => {
  it('oddsText: an unbroken streak is shown as the sims it came from, a mixed result as a percentage with its sample', () => {
    expect(oddsText({ win: 0.98, sims: { won: 24, of: 24 } })).toBe('24 of 24 sims won');
    expect(oddsText({ win: 0.02, sims: { won: 0, of: 24 } })).toBe('0 of 24 sims won');
    expect(oddsText({ win: 0.5, sims: { won: 32, of: 64 } })).toBe('50% (32 of 64 sims)');
    expect(oddsText({ win: 0.71 })).toBe('71%');
  });
  it('E-0387 (R100): a squad of 3 meets the same dealt line with 3x the budget, ÷ its own λ (the plain line\'s edge)', () => {
    const s = newGame({ seed: 1 }), q = { ...s.quest.board[0]!, level: 5, size: 1 as const, difficulty: 'medium' as const, mods: [], foeRoll: 1 };
    q.nodes = [{ kind: 'fight', foes: 2, boss: true, gold: 0 }];
    const one = makeFoes(q, 0), three = makeFoes({ ...q, size: 3 as const }, 0), sum = (fs: typeof one) => fs.reduce((a, f) => a + f.hp, 0);
    expect(three.map(f => f.arch)).toEqual(one.map(f => f.arch)); // the line is dealt before the budget
    const lam = (n: number) => edgeLast(n, one.length, 1, P.foes.fightShare, P.fight.healAfterFight)[1];
    expect(sum(three) / sum(one)).toBeCloseTo((3 * lam(1)) / lam(3), 1);
  });

  it('the board pays for risk: the multiplier 2.15 / 2.45 / 2.75 / 3.05 by difficulty (D-1019, the one quest table; D-1169: x1.22 for the reward check at 30%)', () => {
    expect(P.quest.mult).toEqual({ easy: 2.15, medium: 2.45, hard: 2.75, nightmare: 3.05 });
  });
});
