// Step 2: the quest loop (campaign mode) and the step-1 playtest fixes.
import { describe, expect, it } from 'vitest';
import { choices, clone, newGame, step } from '../src/engine/index';
import { P } from '../src/engine/params';
import { seedRng } from '../src/engine/rng';
import type { Campaign, Command, GameState, Quest } from '../src/engine/types';
import { boardLengths, deedFits, lengthXp, makeQuest, newBoard, questLine, questValue, ticketValue } from '../src/engine/campaign/board';
import { actsFront, beneath, levelUpPicks, checkNeed, levelUp, levelsReady, passChance, questXp, xpMult, xpToNext } from '../src/engine/campaign/career';
import { afterQuestFight, depart, enterNode } from '../src/engine/campaign/run';
import { fightChoices, fightStep } from '../src/engine/fight';
import { applyDamage } from '../src/engine/fight/damage';
import { useAbility } from '../src/engine/fight/resolve';
import { abilityOptions } from '../src/engine/fight/choices';
import { advance, tickStacks } from '../src/engine/fight/turns';
import { foe, foeAb, merc, setup, strikeAb } from './fixtures/units';

const C = P.camp;
const camp = (s: GameState): Campaign => s.campaign!;
const fresh = (seed: number): GameState => newGame({ seed, mode: 'campaign' });
const doCmd = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const pickId = (s: GameState, id: string): GameState => {
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} in ${choices(s).map(x => x.id).join(',')}`).toBeTruthy();
  return doCmd(s, c!.cmd);
};

describe('campaign start (base.md Start)', () => {
  it('3 Lv 1 starters, one 4★, the others 1★–2★, at least two act from rank 1 or 2; 100 gold; a board of 3', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const k = camp(fresh(seed));
      expect(k.roster).toHaveLength(3);
      expect(k.roster.every(u => u.level === 1 && u.career)).toBe(true);
      expect(k.roster.filter(u => u.star === 4)).toHaveLength(1);
      expect(k.roster.filter(u => u.star !== 4).every(u => (u.star ?? 0) >= 1 && (u.star ?? 0) <= 2)).toBe(true);
      expect(k.roster.filter(actsFront).length).toBeGreaterThanOrEqual(2);
      expect(k.gold).toBe(100);
      expect(k.board).toHaveLength(3);
      expect(new Set(k.roster.map(u => u.name)).size).toBe(3);
    }
  });
  it('the state is plain JSON', () => {
    const s = fresh(3);
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});

describe('the board (quests.md, D-0122)', () => {
  const quests = (tier: number, levels: number[], n = 60): Quest[] => {
    const s = fresh(9), k = camp(s);
    k.tier = tier;
    k.roster.forEach((u, i) => { u.level = levels[i % levels.length]!; });
    const out: Quest[] = [];
    for (let i = 0; i < n; i++) out.push(...newBoard(s.rng, k));
    return out;
  };
  it('levels are the roster top / median / bottom', () => {
    const s = fresh(4), k = camp(s);
    k.roster[0]!.level = 5; k.roster[1]!.level = 2; k.roster[2]!.level = 3;
    expect(newBoard(s.rng, k).map(q => q.level)).toEqual([5, 3, 2]);
  });
  it('Tier I: squads of 3, Short only, at most 2★, expiry 1-3 weeks', () => {
    for (const q of quests(1, [1, 3, 6])) {
      expect(q.size).toBe(3);
      expect(q.length).toBe('Short');
      expect(q.star).toBeLessThanOrEqual(2);
      expect(q.expires - 1).toBeGreaterThanOrEqual(0);
      expect(q.expires).toBeLessThanOrEqual(3);
    }
  });
  it('squads of 4: Shorts until IV, then at most one Short (two Mediums from IV, D-0271), a Marathon from VII (D-0260); III: 3★ appears, never 4★', () => {
    const qs = quests(3, [1, 2, 6], 80);
    expect(qs.every(q => q.size === 4)).toBe(true);
    for (let i = 0; i < qs.length; i += 3) if (!qs.slice(i, i + 3).some(q => q.deed)) expect(qs.slice(i, i + 3).map(q => q.length)).toEqual(['Short', 'Short', 'Short']);
    expect(boardLengths(seedRng(1), 4, 4).sort()).toEqual(['Medium', 'Medium', 'Short']);
    expect(boardLengths(seedRng(1), 4, 7).sort()).toEqual(['Marathon', 'Medium', 'Short']);
    expect(boardLengths(seedRng(1), 3, 9)).toEqual(['Short', 'Short', 'Short']);
    expect(qs.some(q => q.star === 3)).toBe(true);
    expect(qs.every(q => q.star <= 3)).toBe(true);
  });
  it('every board offers at least one ticket (D-0271); from IV at most one Short', () => {
    for (let seed = 1; seed <= 60; seed++) for (const tier of [1, 3, 4, 6, 8]) {
      const s = fresh(seed), k = camp(s);
      k.tier = tier; k.week = 2; k.deedWeek = 2;
      const b = newBoard(s.rng, k);
      expect(b.some(q => q.tickets.length > 0)).toBe(true);
      for (const q of b) if (q.deed) expect(deedFits(tier + 1, q)).toBe(true); // the ticket re-deal never leaves a false deed tag
      if (tier >= 4) expect(b.filter(q => q.length === 'Short').length).toBeLessThanOrEqual(1);
    }
  });
  it('node lines follow the length and grow with the level (D-0245); ??? is a fight or a check, hidden', () => {
    expect(questLine('Short', 3)).toEqual(['fight', 'check', 'fight']);
    expect(questLine('Short', 4).filter(k => k !== 'check')).toEqual(['fight', 'fight', 'fight']);
    expect(questLine('Short', 7).at(-1)).toBe('boss');
    expect(questLine('Medium', 1)).toEqual(['fight', 'check', 'fight', '???', 'room']);
    for (const len of ['Short', 'Medium', 'Marathon'] as const) expect(questLine(len, 10).length).toBeGreaterThan(questLine(len, 1).length);
    expect(lengthXp('Marathon', 1)).toBeGreaterThan(lengthXp('Medium', 1));
    expect(lengthXp('Short', 5)).toBe(1);
    for (const q of quests(4, [3, 5, 7], 40)) {
      const line = questLine(q.length, q.level);
      expect(q.nodes.map((n, i) => (line[i] === '???' ? '???' : n.kind))).toEqual(line);
      q.nodes.forEach((n, i) => { if (line[i] === '???') { expect(n.hidden).toBe(true); expect(['fight', 'check']).toContain(n.kind); } else expect(n.hidden).toBe(false); });
      for (const n of q.nodes) if (n.kind === 'check') expect(n.check?.skill).toBeTruthy();
    }
  });
  it('the value budget: V = P(L) × star × length; tickets + gold = V; gold split evenly; a boss holds a ticket', () => {
    for (const q of quests(4, [1, 4, 8], 40)) {
      const V = questValue(q.level, q.star, q.length);
      expect(q.value).toBe(Math.round(V));
      const tv = q.tickets.reduce((s, t) => s + ticketValue(t), 0);
      expect(Math.abs(q.gold + tv - V)).toBeLessThanOrEqual(1);
      expect(q.nodes.reduce((s, n) => s + n.gold, 0)).toBe(q.gold);
      const g = q.nodes.map(n => n.gold);
      expect(Math.max(...g.slice(0, -1)) - Math.min(...g.slice(0, -1))).toBe(0);
      q.tickets.forEach((_, k) => expect(q.nodes.filter(n => n.ticket === k)).toHaveLength(1));
      if (q.length === 'Marathon') { expect(q.nodes[q.nodes.length - 1]!.kind).toBe('boss'); expect(q.nodes[q.nodes.length - 1]!.ticket).not.toBeUndefined(); }
      if (q.tickets.length > 1 || q.tickets.some(t => t.star > 1)) expect(tv).toBeLessThanOrEqual(C.ticketCap * V + 1e-9);
      for (const t of q.tickets) expect(Object.keys(t.facts).length).toBeGreaterThan(0); // D-0160: facts rolled now
    }
  });
  it('a check with a reveal outcome always has a later ??? to reveal', () => {
    for (const q of quests(4, [4, 6], 60)) q.nodes.forEach((n, i) => {
      if (n.check?.pass === 'reveal') expect(q.nodes.slice(i + 1).some(x => x.hidden)).toBe(true);
    });
  });
  it('D-0276: a check can pay a 1★ recruit ticket at the quest\'s level, its facts rolled with the quest (D-0160)', () => {
    let n = 0, all = 0;
    for (const q of quests(4, [1, 4, 8], 40)) for (const x of q.nodes) if (x.check) {
      all++;
      if (x.check.pass !== 'ticket') { expect(x.check.ticket).toBeUndefined(); continue; }
      n++;
      const t = x.check.ticket!;
      expect([t.kind, t.star, t.level]).toEqual(['recruit', 1, q.level]);
      expect(t.facts.race).toBeTruthy();
      expect(t.value).toBe(Math.round(ticketValue(t)));
    }
    expect(n / all).toBeGreaterThan(0.25); // weight 2 against 1 for each other outcome
  });
  it('a deed quest shows up while the next deed is unmet, at least every 2 weeks (D-0134)', () => {
    const s = fresh(5), k = camp(s);
    k.tier = 3; k.week = 3; k.deedWeek = 0; // next: IV, win a 3★ quest (D-0260)
    const b = newBoard(s.rng, k);
    expect(b.some(q => q.deed && q.star >= 3)).toBe(true);
    expect(k.deedWeek).toBe(3);
    k.tier = 4; k.week = 5;
    const b5 = newBoard(s.rng, k);
    expect(b5.some(q => q.deed && q.length === 'Medium' && q.level >= 5)).toBe(true); // D-0260: no Marathon before VII
    expect(deedFits(5, { level: 5, star: 1, length: 'Marathon' })).toBe(true);
    expect(deedFits(5, { level: 4, star: 3, length: 'Marathon' })).toBe(false);
    expect(deedFits(7, { level: 7, star: 1, length: 'Marathon' })).toBe(false);
  });
});

describe('the week (base.md, D-0163)', () => {
  it('reserve replaces the reserve (the old one goes back on the board); unreserved quests expire; the reserve keeps until its expiry', () => {
    let s = fresh(6);
    const [a, b] = camp(s).board;
    a!.expires = b!.expires = camp(s).week + 1; // a quest expiring this week offers no reserve
    s = doCmd(s, { t: 'reserve', quest: a!.id });
    expect(camp(s).reserve?.id).toBe(a!.id);
    s = doCmd(s, { t: 'reserve', quest: b!.id });
    expect(camp(s).reserve?.id).toBe(b!.id);
    expect(camp(s).board.map(q => q.id)).toContain(a!.id); // back on the board, unreserved: still takeable this week (playtest fix)
    const exp = camp(s).reserve!.expires;
    s = pickId(s, 'skip');
    s = pickId(s, 'done');
    expect(camp(s).week).toBe(2);
    expect(camp(s).board.map(q => q.id)).not.toContain(a!.id);
    expect(camp(s).reserve?.id ?? null).toBe(exp >= 2 ? b!.id : null);
  });
  it('squad size is exact; a merc at 100 stress refuses quests; resting takes 8 stress', () => {
    let s = fresh(7);
    const k = camp(s);
    k.roster[0]!.stress = 100; k.roster[1]!.stress = 20;
    expect(choices(s).some(c => c.cmd.t === 'plan')).toBe(false); // only 2 able for a 3-merc quest
    k.roster[0]!.stress = 30;
    s = pickId(s, 'q1');
    expect(choices(s).some(c => c.id === 'go')).toBe(false);
    s = pickId(s, 'fill');
    expect(camp(s).plan!.squad).toHaveLength(3);
    s = pickId(s, 'back');
    s = pickId(s, 'skip');
    const st = camp(s).roster.map(u => u.stress);
    expect(st[0]).toBeLessThan(30); expect(st[1]).toBeLessThan(20);
    expect(30 - st[0]!).toBeGreaterThanOrEqual(6); expect(30 - st[0]!).toBeLessThanOrEqual(10); // −8, Quiet / Gregarious ±25%
  });
});

/** a state mid-quest: the quest's first node is a fight, departed with the first 3 mercs */
function departed(seed: number, length: Quest['length'] = 'Short'): GameState {
  const s = fresh(seed), k = camp(s);
  if (length !== 'Short') { k.tier = 3; k.roster.push(clone(k.roster[0]!)); k.roster[3]!.id = 'm4'; k.roster[3]!.name = 'Extra'; }
  const q = makeQuest(s.rng, k, { level: 1, star: 1, length });
  depart(s, k, q, k.roster.slice(0, q.size).map(u => u.id), []);
  return s;
}

describe('the quest runner (quests.md The quest line)', () => {
  it('departure: full HP, Death\'s Door cleared, quest uses reset, every fight pack built', () => {
    const s0 = fresh(8), k = camp(s0);
    k.roster[0]!.hp = 0; k.roster[0]!.deathsDoor = true; k.roster[0]!.questUses = { x: 1 };
    const q = makeQuest(s0.rng, k, { level: 1 });
    depart(s0, k, q, k.roster.map(u => u.id), []);
    expect(k.roster[0]!.hp).toBe(k.roster[0]!.maxHp);
    expect(k.roster[0]!.deathsDoor).toBe(false);
    expect(k.roster[0]!.questUses).toEqual({});
    expect(Object.keys(k.run!.packs).map(Number)).toEqual(q.nodes.map((n, i) => (n.kind === 'check' ? -1 : i)).filter(i => i >= 0));
  });
  it('nodes run in order; HP, stress and Death\'s Door carry into the next node (D-0173)', () => {
    const s = departed(11), k = camp(s), ev: never[] = [];
    enterNode(s, k, ev);
    expect(s.screen).toBe('fight');
    const f = s.fight!;
    const m = Object.values(f.units).find(u => u.side === 'merc')!;
    m.hp = 0; m.deathsDoor = true; m.stress = 37; // as if the fight left it so
    for (const u of Object.values(f.units)) if (u.side === 'foe') { u.dead = true; }
    f.result = 'win';
    afterQuestFight(s, k, ev);
    expect(s.screen).toBe('campaign');
    expect(k.run!.at).toBe(1);
    const r = k.roster.find(u => u.id === m.id)!;
    expect([r.hp, r.deathsDoor, r.stress]).toEqual([0, true, 37]);
    expect(k.run!.gold).toBeGreaterThan(0);
    const g = k.run!.gold;
    enterNode(s, k, ev); // the check node
    expect(k.run!.at).toBe(2);
    expect(k.run!.checked).toHaveLength(1);
    expect(k.run!.gold).toBeGreaterThanOrEqual(g);
  });
  it('??? is revealed on arrival', () => {
    for (let seed = 1; seed < 40; seed++) {
      const s = departed(seed, 'Medium'), k = camp(s), q = k.run!.quest;
      if (q.nodes[3]!.kind !== 'check') continue;
      k.run!.at = 3;
      enterNode(s, k, []);
      expect(k.run!.lines.some(l => l.includes('hidden node is a CHECK'))).toBe(true);
      return;
    }
    throw new Error('no Medium quest with a ??? check in 40 seeds');
  });
  it('retreat between nodes keeps the gold and tickets found, +20 stress, no merc XP (D-0160)', () => {
    const s = departed(12), k = camp(s);
    k.run!.gold = 17;
    const ids = k.run!.squad, before = ids.map(id => k.roster.find(u => u.id === id)!.stress);
    const s2 = doCmd(s, { t: 'retreat' }), k2 = camp(s2);
    expect(k2.phase).toBe('result');
    expect(k2.last!.outcome).toBe('retreat');
    expect(k2.last!.gold).toBe(17);
    expect(k2.gold).toBe(100 + 17);
    ids.forEach((id, i) => expect(k2.roster.find(u => u.id === id)!.stress).toBe(Math.min(100, before[i]! + 20)));
    expect(Object.keys(k2.last!.xp)).toHaveLength(0);
    expect(k2.roster.every(u => u.career!.xp === 0)).toBe(true);
    expect(k2.tickets.some(t => t.generic)).toBe(true); // the free ticket after the first quest (D-0176)
  });
  it('D-0276: a passed ticket check adds its ticket to the tickets found, with its line', () => {
    for (let seed = 1; seed < 200; seed++) {
      const s = departed(seed), k = camp(s), q = k.run!.quest, i = q.nodes.findIndex(x => x.check?.pass === 'ticket');
      if (i < 0) continue;
      k.run!.at = i;
      enterNode(s, k, []);
      if (!k.run || !k.run.lines.some(l => l.includes('🎟 a 1★ recruit ticket'))) continue;
      expect(k.run.tickets).toContain(q.nodes[i]!.check!.ticket);
      expect(k.run.lines).toContain(`   ${q.nodes[i]!.check!.ticket!.line}`);
      return;
    }
    throw new Error('no passed ticket check in 200 seeds');
  });
  it('a wipe pays 20% of the gold found', () => {
    const s = departed(13), k = camp(s);
    k.run!.gold = 50;
    enterNode(s, k, []);
    const f = s.fight!;
    for (const u of Object.values(f.units)) if (u.side === 'merc') { u.dead = true; u.hp = 0; }
    f.result = 'loss';
    afterQuestFight(s, k, []);
    expect(k.last!.outcome).toBe('wipe');
    expect(k.last!.gold).toBe(10);
    expect(k.last!.tickets.every(t => t.generic)).toBe(true); // found tickets are lost; the free first-quest ticket still comes (D-0176)
    expect(k.roster.filter(u => u.dead)).toHaveLength(3);
  });
  it('check math: T = 6 + ceil(L / 2) + (★ − 1) (D-0262); pass chance is the binomial tail', () => {
    expect(checkNeed(1, 1)).toBe(7);
    expect(checkNeed(4, 3)).toBe(10);
    expect(checkNeed(10, 5)).toBe(15);
    const brute = (n: number, p: number, t: number): number => {
      let s = 0; for (let mask = 0; mask < 1 << n; mask++) { let h = 0, pr = 1; for (let i = 0; i < n; i++) { const b = (mask >> i) & 1; h += b; pr *= b ? p : 1 - p; } if (h >= t) s += pr; }
      return s;
    };
    for (const [n, p, t] of [[10, 0.5, 5], [8, 0.45, 6], [12, 0.55, 3], [5, 0.5, 6]] as const) expect(passChance(n, p, t)).toBeCloseTo(brute(n, p, t), 9);
    expect(passChance(10, 0.5, 5)).toBeCloseTo(0.623, 3); // an untrained on-level merc passes about half the time (D-0163)
  });
  it('uses per quest count across the quest\'s fights', () => {
    const m = merc('m', { abilities: [strikeAb(1, { cost: { usesQuest: 1 } })] }), f = foe('f');
    const { c } = setup([m], [f]);
    useAbility(c, m, m.abilities[0]!, { main: 'f', ids: ['f'], shares: [1] });
    m.uses = {}; // a new fight resets per-fight uses only
    expect(abilityOptions(c, m)).toHaveLength(0);
  });
});

describe('XP (mercs.md Level and XP, D-0105, D-0163)', () => {
  it('quests at level and the above / below multipliers', () => {
    expect([1, 2, 3, 4, 8, 9, 10].map(xpToNext)).toEqual([100, 200, 400, 600, 4000, 8000, 16000]); // D-0267
    expect(xpMult(5, 5)).toBe(1); expect(xpMult(6, 5)).toBe(1.5); expect(xpMult(9, 5)).toBe(2);
    expect(xpMult(4, 5)).toBe(0.5); expect(xpMult(3, 5)).toBe(0.2); expect(xpMult(2, 5)).toBe(0); expect(xpMult(1, 5)).toBe(0); // D-0265
    expect(beneath(5, 2)).toEqual([25, 0.5]); expect(beneath(6, 2)).toEqual([50, 1]); expect(beneath(4, 2)).toEqual([0, 0]);
  });
  it('INT and Chaste raise XP; banked XP pays level ups and overflows', () => {
    const k = camp(fresh(14)), u = k.roster[0]!;
    u.stats!.INT = 14; u.mods = (u.mods ?? []).filter(t => t !== 'Chaste' && t !== 'Lustful');
    expect(questXp(u, 1)).toBe(112);
    u.career!.xp = 350;
    expect(levelsReady(u)).toBe(2); // 100 + 200
  });
  it('skill levels follow the merc: Lv 2 takes both battle skills to 2 and fills four abilities (D-0244)', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = fresh(seed), k = camp(s);
      for (const u of k.roster) {
        u.career!.xp += 100;
        levelUp(u);
        expect(Object.values(u.skills!).map(x => x.level)).toEqual([2, 2]);
        expect(Object.values(u.career!.checks)).toEqual([2, 2]);
        expect(u.abilities.length).toBeGreaterThanOrEqual(4);
      }
    }
  });
  it('the Lv 3 battle skill starts at 2 with two cards and lags 1; the Lv 5 check skill starts at 3 and lags 2 (D-0244)', () => {
    const s = fresh(3), k = camp(s), u = k.roster[0]!;
    const cards = () => u.abilities.length;
    for (let lv = 2; lv <= 10; lv++) {
      u.career!.xp += 100000;
      const picks = levelUpPicks(u), had = cards();
      levelUp(u, picks[0]);
      const [b1, b2, b3] = u.career!.info.battle.map(x => u.skills![x.name]!.level);
      expect([b1, b2]).toEqual([lv, lv]);
      if (lv >= 3) expect(b3).toBe(lv - 1);
      if (lv === 3) expect(cards() - had).toBe(2);
      const ch = u.career!.info.checks.map(x => u.career!.checks[x.name]);
      if (lv >= 5) expect(ch[2]).toBe(lv - 2);
      if (lv >= 4) expect(cards() - had).toBe(lv % 2 ? 1 : 2); // every odd level one card, every even level two
    }
  });
  it('a won quest gives merc XP; the level up is pressed by the player (free for now)', () => {
    let s = departed(15), k = camp(s);
    const ids = [...k.run!.squad];
    k.run!.at = k.run!.quest.nodes.length - 1;
    s = doCmd(s, { t: 'node' });
    for (let i = 0; i < 400 && s.screen === 'fight'; i++) {
      const cs = choices(s);
      s = doCmd(s, (cs.find(c => c.cmd.t === 'ability') ?? cs.find(c => c.cmd.t === 'begin') ?? cs.find(c => c.id === 'pass')!).cmd);
    }
    k = camp(s);
    expect(k.phase).toBe('result');
    if (k.last!.outcome === 'win') {
      for (const id of ids) { const u = k.roster.find(x => x.id === id)!; if (!u.dead) { expect(k.last!.xp[id]).toBeGreaterThan(0); } }
    }
  });
});

describe('step-1 playtest fixes', () => {
  it('a fresh boss crew replaces the backmost corpse when no rank is free', () => {
    let s = newGame({ seed: 21, kind: 'boss', size: 4, level: 2 });
    const f = s.fight!;
    const crew = f.lines.foe.filter((id, i, a) => a.indexOf(id) === i).map(id => f.units[id]!).filter(u => u.mods?.includes('Crew'));
    for (const u of crew) { u.dead = true; u.corpse = true; u.hp = 3; }
    for (let i = 0; i < 300 && !s.fight!.result && s.fight!.round < 4; i++) {
      const cs = choices(s);
      s = step(s, (cs.find(c => c.id === 'pass') ?? cs.find(c => c.cmd.t === 'begin') ?? cs[0]!).cmd).state;
    }
    if (s.fight!.result) return; // the squad fell first: nothing to see
    const live = Object.values(s.fight!.units).filter(u => u.side === 'foe' && !u.dead && !u.corpse && u.mods?.includes('Crew'));
    expect(live.length).toBeGreaterThan(0);
  });
  it('Regen lifting a merc off Death\'s Door, then ailments: one injury, no downed stress', () => {
    const m = merc('m', { hp: 0, deathsDoor: true, injuries: [P.injuries[0]!] }), ally = merc('a'), f = foe('f');
    const { c } = setup([m, ally], [f]);
    m.stacks = [{ kind: 'regen', potency: 2, count: 3, source: 'm' }, { kind: 'poison', potency: 5, count: 3, source: 'f' }];
    tickStacks(c, m);
    expect(m.deathsDoor).toBe(true);
    expect(m.injuries).toHaveLength(2);
    expect(ally.stress).toBe(0);
    expect(m.stress).toBe(0);
  });
  it('a "step either" card offers each direction as its own choice', () => {
    const card = strikeAb(1, { effects: [{ k: 'step', dir: 'either', n: 1 }] });
    const a = merc('a'), m = merc('m', { abilities: [card] }), b = merc('b'), f = foe('f');
    const { c } = setup([a, m, b], [f]);
    const dirs = abilityOptions(c, m).map(o => o.dir).sort();
    expect(dirs).toEqual([-1, 1]);
  });
  it('a merc\'s stacks tick at its turn start, with no pause (designer: no "Begin turn" button)', () => {
    const m = merc('m', { hp: 30, abilities: [strikeAb(1)] }), f = foe('f', { speed: 0 });
    const { s, c } = setup([m], [f]);
    m.stacks = [{ kind: 'poison', potency: 5, count: 3, source: 'f' }];
    s.fight!.round = 0;
    advance(c);
    expect(s.fight!.pendingStart).toBeUndefined();
    expect(m.hp).toBe(25); // the potency once, then count −1
    expect(m.stacks[0]!.count).toBe(2);
    expect(fightChoices(s).some(x => x.cmd.t === 'ability')).toBe(true);
  });
  it('a support card\'s use line names the ally it helps', () => {
    const sup = strikeAb(1, { id: 'Def|Shield Ally', name: 'Shield Ally', rider: { target: { side: 'ally', other: true }, effects: [{ k: 'shield', power: 1 }] } });
    const m = merc('m', { abilities: [sup] }), a = merc('a'), f = foe('f');
    const { c, ev } = setup([m, a], [f]);
    useAbility(c, m, sup, { main: 'f', ids: ['f'], shares: [1] }, { ally: { main: 'a', ids: ['a'], shares: [1] } });
    expect(ev.find(e => e.t === 'use')!.text).toContain('→ f + a');
    void applyDamage; void foeAb;
  });
});

describe('a campaign plays through choices only', () => {
  it('three weeks with the auto policy end cleanly', () => {
    for (const seed of [1, 2]) {
      let s = fresh(seed);
      for (let i = 0; i < 3000 && camp(s).week <= 3; i++) {
        const cs = choices(s);
        if (!cs.length) break;
        const pick = cs.find(c => c.cmd.t === 'levelUp') ?? cs.find(c => c.cmd.t === 'ability') ?? cs.find(c => c.cmd.t === 'begin')
          ?? ['go', 'fill', 'ok', 'done', 'q1', 'q2', 'q3', 'qR', 'skip'].map(id => cs.find(c => c.id === id)).find(Boolean)
          ?? cs.find(c => c.cmd.t === 'open' && c.cmd.place === 'Training Hall') ?? cs.find(c => c.id === 'back') ?? cs.find(c => c.id === 'pass')!; // D-0264: an owed level up blocks End week
        s = doCmd(s, pick.cmd);
      }
      expect(JSON.parse(JSON.stringify(s))).toEqual(s);
      expect(camp(s).history.length).toBeGreaterThan(0);
    }
  });
});
