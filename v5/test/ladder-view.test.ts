// The Ladder view (the designer, 2026-11-20: "need a dedicated ui for prestige tiers, so you can see what are the future tiers, past
// tiers youve unlocked", "and make it clear when you can get new manpower"): ladderView (both UIs), nextManpower, the text UI's
// `show ladder` and the manpower hints.
import { describe, expect, it } from 'vitest';
import { LADDER_AHEAD, MANPOWER_AHEAD, P, ladderView, limitLines, manpowerLimit, manpowerView, newGame, nextManpower, nextManpowerText, rungAt, rungFor, rungManpower, prestigeTierOf, standingAt, tierAt } from '../src/engine';
import { makeBoard, worldLevel } from '../src/engine/quest/board';
import { claimRungs, isMainRung, isRecruitRung } from '../src/engine/base';
import type { GameEvent, GameState } from '../src/engine/types';
import { header, renderScreen } from '../src/cli/screen';

const pay = (s: GameState): string[] => claimRungs(s, [] as GameEvent[]);
/** The first rung at or past k that adds manpower (the table, read directly). */
const firstManpower = (k: number): number => { while (rungManpower(k) <= 0 && k < P.prestige.ladder.rungs.length) k++; return k; };

/** The first rung k >= 1 whose next rung adds no manpower (D-1103 point 1052 spaced the first rungs' manpower: +1 each). */
const K = (() => { let k = 1; while (rungManpower(k + 1) !== 0 && k < 40) k++; return k; })();

describe('ladderView: every rung paid, Prestige held, the rungs ahead', () => {
  it('a new game: nothing paid, the first rung next, the rungs ahead to at least LADDER_AHEAD past it, the summary line', () => {
    const s = newGame({ seed: 1 }), v = ladderView(s);
    expect(v.paid).toBe(0);
    expect(v.rows[0]).toMatchObject({ index: 0, at: rungAt(0), state: 'next', week: null, left: rungAt(0), prize: isMainRung(0) || isRecruitRung(0) }); // D-1103 point 1365: rung 0 is a sub rung now
    expect(v.rows.slice(1).every(r => r.state === 'ahead')).toBe(true);
    expect(v.rows.length).toBeGreaterThanOrEqual(LADDER_AHEAD + 1);
    expect(v.rows.map(r => r.at)).toEqual(v.rows.map(r => rungAt(r.index)));
    const mp = nextManpower(s)!;
    expect(mp).toMatchObject({ index: firstManpower(0), at: rungAt(firstManpower(0)), adds: rungManpower(firstManpower(0)), limit: manpowerLimit(s, firstManpower(0) + 1) });
    // D-1101 point 1: the summary names the manpower steps after the next too (up to MANPOWER_AHEAD in all)
    expect(v.manpowerLater).toHaveLength(MANPOWER_AHEAD - 1);
    expect(v.manpowerLater.every((x, i) => x.at > (i ? v.manpowerLater[i - 1]!.at : mp.at) && x.limit > (i ? v.manpowerLater[i - 1]!.limit : mp.limit))).toBe(true);
    const later = v.manpowerLater.map(x => `${x.limit} at ◆${x.at}`).join(', ');
    expect(v.summary).toBe(`Prestige held ◆0 · next rung ◆${rungAt(0)} (${rungAt(0)} to go) · next manpower: +${mp.adds} at ◆${mp.at} (limit → ${mp.limit}), then ${later}`);
  });

  it('each rung carries the manpower it adds and the limit after it; a standing header where the standing changes', () => {
    const v = ladderView(newGame({ seed: 1 }));
    for (const r of v.rows) {
      expect(r.manpower).toBe(rungManpower(r.index));
      expect(r.limit).toBeCloseTo(P.prestige.manpower.base + Array.from({ length: r.index + 1 }, (_, k) => rungManpower(k)).reduce((a, b) => a + b, 0));
      expect(r.standing).toBe(standingAt(r.index + 1).index !== standingAt(r.index).index ? standingAt(r.index + 1).name : null);
    }
    expect(v.rows[P.prestige.ladder.recruitRung]!.standing).toBe(P.prestige.standings[2]![1]); // D-1103 point 1603: the first recruit's rung is tier 3's
  });

  it('paid rungs: ✓ with the week each paid and what it paid (the paid record), the next rung after them', () => {
    const s = newGame({ seed: 1 });
    s.week = 5;
    s.base.prestige.held = rungAt(3);
    const lines = pay(s).filter(l => !/, opened\.$/.test(l)); // E-0382: the box rungs (D-1099 point 4) pay on their own lines
    expect(lines).toHaveLength(4);
    const v = ladderView(s);
    expect(v.paid).toBe(4);
    for (let k = 0; k < 4; k++) {
      expect(v.rows[k]).toMatchObject({ state: 'paid', week: 5, left: 0 });
      expect(lines[k]).toContain(`Prestige ${rungAt(k)} reached: ${v.rows[k]!.reward}`);
    }
    expect(v.rows[4]).toMatchObject({ state: 'next', left: rungAt(4) - rungAt(3) });
    expect(v.rows.length).toBeGreaterThanOrEqual(4 + LADDER_AHEAD + 1);
    expect(v.manpower!.index).toBe(firstManpower(4));
    expect(v.standing).toBe(standingAt(4).name);
  });

  it('an older save with no paid record reads the week from the history and the reward from the ladder', () => {
    const s = newGame({ seed: 1 });
    s.base.prestige.held = rungAt(1);
    pay(s);
    delete s.base.prestige.paidLog;
    s.history = [{ week: 2, prestigeHeld: rungAt(0) - 1 }, { week: 3, prestigeHeld: rungAt(0) }, { week: 4, prestigeHeld: rungAt(1) }] as GameState['history'];
    const v = ladderView(s);
    expect(v.rows[0]).toMatchObject({ week: 3, reward: rungFor(s, 0).text });
    expect(v.rows[1]).toMatchObject({ week: 4 });
  });

  it('the rows reach the next rung that adds manpower even when it is more than LADDER_AHEAD rungs up', () => {
    // D-1103 point 1358: the rungs follow the manpower steps (2 or 3 sub rungs between), so no such gap is left today; the rule stands for a ladder that has one
    let k = 0;
    while (k < P.prestige.ladder.rungs.length && firstManpower(k) - k <= LADDER_AHEAD) k++;
    if (k >= P.prestige.ladder.rungs.length) return;
    const s = newGame({ seed: 1 });
    s.base.prestige.rungs = k;
    s.base.prestige.held = rungAt(k) - 1;
    const v = ladderView(s);
    expect(v.manpower!.index).toBe(firstManpower(k));
    expect(v.rows[v.rows.length - 1]!.index).toBe(firstManpower(k));
    expect(v.rows[v.rows.length - 1]!.manpower).toBeGreaterThan(0);
  });
});

describe('D-1103 point 1603: the Prestige tier is the quests\' level', () => {
  it('every tier starts where its level lands, one a level; the board is made at the tier held, whatever the squad fights at, and falls with Prestige', () => {
    const T = P.prestige.standings;
    expect(T).toHaveLength(21);
    expect(T.length + P.prestige.lockedTiers.length).toBe(30);
    for (let i = 1; i < T.length; i++) expect(T[i]![0]).toBeGreaterThan(T[i - 1]![0]);
    const s = newGame({ seed: 1 });
    expect([prestigeTierOf(s), worldLevel(s)]).toEqual([1, 1]);
    s.base.prestige.held = tierAt(18)!;
    pay(s);
    expect([prestigeTierOf(s), worldLevel(s)]).toEqual([18, 18]); // Lv 1 starters: no clamp
    expect(makeBoard(s).map(q => q.level)).toEqual(makeBoard(s).map(() => 18));
    const v = ladderView(s);
    expect(v.nextTier).toMatchObject({ tier: 19, at: tierAt(19) });
    expect(v.rows.find(r => r.tier === 19)).toMatchObject({ at: tierAt(19), standing: T[18]![1] });
    expect(v.locked).toMatchObject({ from: 22, to: 30 });
    s.base.prestige.held = tierAt(10)!; s.base.prestige.homeHeld = undefined;
    expect(worldLevel(s)).toBe(10);
    expect(ladderView(s).tierText).toContain('Prestige fell from tier 18');
  });
});

describe('new manpower named wherever manpower shows', () => {
  it('manpowerView.next is the next rung that adds manpower (not merely the next rung); limitLines and the text header name it', () => {
    const s = newGame({ seed: 1 });
    s.base.prestige.held = rungAt(K);
    pay(s);                                             // rung K + 1 next: it adds none (D-1103 point 1052: the first rungs add +1 each)
    expect(rungManpower(K + 1)).toBe(0);
    const n = manpowerView(s).next!;
    expect(n.index).toBe(firstManpower(K + 1));
    expect(n.rungs).toBe(firstManpower(K + 1) - K);
    expect(n.left).toBe(rungAt(n.index) - rungAt(K));
    const text = nextManpowerText(n);
    expect(text).toBe(`next +${n.adds} at ◆${n.at} (limit → ${n.limit})`);
    expect(limitLines(s)[2]).toContain(`; ${text}`);
    expect(header(s)).toContain(`, ${text}`);
  });

  it('nextManpowerText is empty when no rung is left that adds any', () => {
    expect(nextManpowerText(null)).toBe('');
  });
});

describe('text UI: `show ladder` and the Prestige screen', () => {
  it('lists the rungs paid (✓, week), held, the next (▶) and the ones ahead, the manpower badges and the standings', () => {
    const s = newGame({ seed: 1 });
    s.week = 7;
    s.base.prestige.held = rungAt(K);
    pay(s);
    s.screen = { name: 'prestige' } as GameState['screen'];
    const v = ladderView(s), out = renderScreen(s, [], ['ladder']), mp = v.manpower!;
    expect(out).toContain(`The ladder (Prestige tier ${v.tier}: ${v.standing})`);
    expect(out).toContain(v.summary);
    expect(out).toContain(`👥 New manpower at ◆${mp.at}: +${mp.adds}, limit ${v.limit} → ${mp.limit}`);
    const R = P.prestige.ladder.recruitRung; // D-1103 point 1365: the first prize paid is the recruit's rung, with the first +1
    expect(out).toContain(`    ✓ ◆${rungAt(R)} 🎁 ${v.rows[R]!.reward} · 👥 +${rungManpower(R)} → limit ${v.rows[R]!.limit} · paid week 7`);
    expect(out).toContain(`  ● ◆${rungAt(K)} held now · 🏅 ${v.standing}`);
    expect(out).toContain(`    ▶ ◆${rungAt(K + 1)} ${v.rows[K + 1]!.reward} · ${rungAt(K + 1) - rungAt(K)} to go`);
    expect(out).toContain(`    · ◆${mp.at} ${v.rows[mp.index]!.prize ? '🎁 ' : ''}${v.rows[mp.index]!.reward} · 👥 +${mp.adds} → limit ${mp.limit} · ${mp.left} to go`);
    for (const r of v.rows.filter(x => x.standing)) expect(out).toContain(`  🏅 Tier ${r.tier}: ${r.standing} · quests Lv ${r.tier}`);
    expect(out).not.toContain('Prestige sources');      // `show ladder` prints the ladder alone
    expect(renderScreen(s, [])).toContain(v.summary);   // the whole Prestige screen carries it too
  });
});
