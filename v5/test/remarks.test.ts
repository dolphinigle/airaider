// D-1103 point 1216 (E-0475): squad mercs speak up when the quest suits them (or works against them). The engine finds each squad merc's
// matches (a check it is very likely to pass, the faction's weird mod it answers, the squad picker's matchup chips), deals one or two with
// the quest's odd terms by hash (no s.rng draw), and the run call shows a merc's remark with lines from its archetype's pool.
import { describe, expect, it } from 'vitest';
import { aiRequests, newGame, step, type GameState, type RunReq } from '../src/engine';
import { attackType, fightMerc, matchups } from '../src/engine/fight';
import { maxHp } from '../src/engine/roster';
import { attackSkill } from '../src/engine/roster/index';
import { ARCHETYPES } from '../src/engine/roster/archetypes';
import { checkOdds } from '../src/engine/quest/dialogue';
import { checker } from '../src/engine/quest/run';
import { dealRemarks, squadMatches } from '../src/engine/text/remarks';
import { callGroups, promptFor } from '../src/ai';
import { aiWords } from '../src/ai/prompts/common';
import { findMerc } from '../src/engine/util';
import type { Merc } from '../src/engine/types';
import pool from '../src/engine/data/remarks.json';
import { forCmd } from './board';
import { hardGame } from './unlock-helpers';

function depart(seed: number, qi: number): GameState {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const q = s.quest.board[qi]!;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  return s;
}
const POOL = pool as Record<string, { sure: string[]; worried: string[] }>;

describe('D-1103 point 1216: the squad matches', () => {
  it('finds a check its best goer is very likely to pass, the weird mod it answers, and each matchup chip (weak, resist, counter mods)', () => {
    let checks = 0;
    for (let seed = 1; seed <= 8; seed++) for (const qi of [0, 1, 2]) {
      const s = depart(seed, qi), run = s.quest.run!, mercs = run.squad.map(id => findMerc(s, id)!), got = squadMatches(s, run);
      for (const n of run.quest.nodes) if (n.kind === 'check' && checkOdds(s, run, n.skill) === 'very likely') {
        checks++;
        expect(got).toContainEqual(expect.objectContaining({ id: checker(mercs, n.skill)!.id, sure: true, about: expect.stringContaining(`needs ${n.skill}`) }));
      }
      // a quest made to suit the first merc's damage and fighting skill, and to shrug off the second's
      const [a, b] = mercs as [Merc, Merc | undefined];
      const q = { ...run.quest, weak: attackType(a), resist: b && attackType(b) !== attackType(a) ? attackType(b) : null, mods: ['Thorns' as const], faction: { id: 'x', envoy: 'x', favour: {}, weird: { kind: 'skill' as const, skill: attackSkill(a) } } };
      const m2 = squadMatches(s, { ...run, quest: q }), first = (m: Merc): string => m.name.split(' ')[0]!;
      expect(m2).toContainEqual({ id: a.id, sure: true, about: expect.stringMatching(new RegExp(`weak to ${first(a)}'s`)) });
      expect(m2).toContainEqual({ id: a.id, sure: true, about: expect.stringMatching(/^it is a weird quest: the client wants the fighting done with /) });
      if (q.resist) expect(m2).toContainEqual({ id: b!.id, sure: false, about: expect.stringMatching(new RegExp(`shrug off ${first(b!)}'s`)) });
      for (const m of mercs) {
        const thorns = matchups(fightMerc(s, m, maxHp(m)), q).find(c => c.trait === 'Thorns')!;
        expect(m2.filter(x => x.id === m.id && /strikes them with blades or arrows/.test(x.about)).map(x => x.sure)).toEqual([thorns.good]);
      }
      for (const x of m2) expect(x.about).not.toMatch(/\d|%|damage|x[\d.]/); // plain words: no stat words (E-0468 cold read)
    }
    expect(checks).toBeGreaterThan(0);
  });
});

describe('D-1103 point 1216: the deal', () => {
  it('deals one or two remarks by hash (never two for one merc, one for a solo merc), the same each time, with no s.rng draw', () => {
    let two = 0, merc = 0, quest = 0;
    for (let seed = 1; seed <= 12; seed++) for (const qi of [0, 1, 2]) {
      const s = depart(seed, qi), run = s.quest.run!, rng = JSON.stringify(s.rng), d = dealRemarks(s, run);
      expect(JSON.stringify(s.rng)).toBe(rng);
      expect(dealRemarks(s, run)).toEqual(d);
      expect(d.length).toBeLessThanOrEqual(run.squad.length > 1 ? 2 : 1);
      if (squadMatches(s, run).length) expect(d.length).toBeGreaterThan(0);
      const ids = d.map(x => x.id ?? '');
      expect(new Set(ids).size).toBe(ids.length);
      if (d.length === 2) two++;
      for (const x of d) {
        if (!x.id) continue;
        merc++;
        expect(run.squad).toContain(x.id);
        // E-0475: three lines of the merc's archetype pool, in the remark's tone
        const tone = Object.values(POOL).find(p => x.like!.every(l => (x.sure ? p.sure : p.worried).includes(l)));
        expect(x.like).toHaveLength(3);
        expect(tone).toBeTruthy();
      }
      // the run call: the before request carries the deal; a merc's remark is its own line, for the intro
      // the quest's own odd term (the foes' elite mod) is one of the deal's candidates, said as a plain "Worth a remark" line
      if (dealRemarks(s, { ...run, quest: { ...run.quest, elite: 'Undying' } }).some(x => !x.id && /get back up/.test(x.about))) quest++;
      const r = aiRequests(s).find(y => y.kind === 'run' && !y.after) as RunReq;
      expect(r.remarks ?? []).toEqual(d);
      const user = promptFor(callGroups([r]).find(g => g[0]!.kind === 'run')!).user;
      for (const x of d.filter(y => y.id)) {
        const f = findMerc(s, x.id!)!.name.split(' ')[0];
        expect(user).toContain(aiWords(`${x.id} ${f}'s remark, for ${f} to say in the intro: ${x.about}. ${f} is ${x.sure ? 'glad of it' : 'uneasy about it'} and says it in their own words, in a tone like: "${x.like![0]}"`)); // the prompt as the model reads it (point 938)
      }
    }
    expect(merc).toBeGreaterThan(0);
    expect(two).toBeGreaterThan(0);
    expect(quest).toBeGreaterThan(0);
  });

  it('E-0475: every archetype has a written pool of sure and worried lines, each a short bubble with no digit', () => {
    for (const a of ARCHETYPES) {
      const p = POOL[a.name]!;
      expect(p.sure.length, a.name).toBeGreaterThanOrEqual(40);
      expect(p.worried.length, a.name).toBeGreaterThanOrEqual(40);
      for (const l of [...p.sure, ...p.worried]) { expect(l.split(' ').length).toBeLessThanOrEqual(8); expect(l).not.toMatch(/\d/); }
    }
  });
});

describe('D-1103 point 1311: faction quests trigger the mercs\' own comments', () => {
  it('a merc of the client\'s people, or of its foe in a running conflict, is the remark dealt first, and opens the stock intro', async () => {
    const { originOf, factionTie } = await import('../src/engine/factions/relations');
    const { stockIntro } = await import('../src/engine/quest/dialogue');
    let own = 0, rival = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const s = depart(seed, 0), run = s.quest.run!, m = findMerc(s, run.squad[0]!)!, o = originOf(s, m);
      if (!o) continue;
      // the client is the merc's own people
      const q1 = { ...run.quest, faction: { id: o.id, envoy: 'x', favour: {} } }, r1 = { ...run, quest: q1 };
      expect(factionTie(s, m, o.id)?.kind).toBe('own');
      expect(dealRemarks(s, r1)[0]).toMatchObject({ id: m.id, sure: true, about: expect.stringContaining('own people') });
      expect(dealRemarks(s, r1)[0]).not.toHaveProperty('tie');
      expect(stockIntro(s, r1)[0]!.speaker).toBe(m.id);
      own++;
      // a client at war with the merc's people
      const foe = ['jarldom', 'kingdom', 'woods', 'horde'].find(id => id !== o.id)!;
      s.factions = { lanes: {}, blueprints: [], relations: [{ id: 'r', a: foe, b: o.id, kind: 'military', stance: 'conflict', announced: 1, starts: 1, ends: 99 }] };
      const r2 = { ...run, quest: { ...run.quest, faction: { id: foe, envoy: 'x', favour: {} } } };
      expect(factionTie(s, m, foe)).toMatchObject({ kind: 'rival', shape: 'War' });
      expect(dealRemarks(s, r2)[0]).toMatchObject({ id: m.id, sure: false, about: expect.stringContaining('war with them') });
      expect(stockIntro(s, r2)[0]!.speaker).toBe(m.id);
      rival++;
    }
    expect(own).toBeGreaterThan(0);
    expect(rival).toBeGreaterThan(0);
  });
});

describe('D-1103 point 1317: a merc in the wrong place in the line says so', () => {
  it('a Ranged merc at the front, or a Melee one at the back, is a worried match; the right place is none', async () => {
    const { placeBonus } = await import('../src/engine/fight');
    let seen = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const s = depart(seed, 2), run = s.quest.run!;
      if (run.squad.length < 2) continue;
      for (let i = 0; i < run.squad.length; i++) {
        const order = [run.squad[i]!, ...run.squad.filter((_, j) => j !== i)], m = findMerc(s, order[0]!)!;
        const got = squadMatches(s, { ...run, squad: order }).filter(x => x.id === m.id && /of the line/.test(x.about));
        if (placeBonus(m, 0) < 0) { expect(got).toEqual([expect.objectContaining({ sure: false, about: expect.stringContaining('at the front of the line') })]); seen++; }
        else expect(got).toEqual([]);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('D-1103 point 1329: the injury odds as a start-of-quest comment', () => {
  it("bands the board's injury odds (over 20 / 50 / 90%) into the quest's odd terms; none at 20% or under", async () => {
    const { riskTier, RISK_AT } = await import('../src/engine/quest/dialogue');
    const { questOdd } = await import('../src/engine/text/remarks');
    const seen = new Set<number>();
    for (let seed = 1; seed <= 6; seed++) for (const qi of [0, 1, 2]) {
      const s = depart(seed, qi), run = s.quest.run!;
      for (const level of [run.quest.level, run.quest.level + 12]) {
        const q = { ...run.quest, level }, { tier, hurt } = riskTier(s, { ...run, quest: q });
        seen.add(tier);
        expect(tier).toBe(RISK_AT.filter(x => hurt > x).length);
        const said = questOdd(s, q, run.squad, run.items).filter(x => x.startsWith('the odds say'));
        expect(said).toHaveLength(tier ? 1 : 0);
        if (tier) expect(said[0]).toContain(`over ${Math.round(RISK_AT[tier - 1]! * 100)}% of runs`);
      }
    }
    expect(seen.has(3)).toBe(true); // a quest far over the squad's level: someone almost surely goes down
  });
});

describe('D-1103 point 1330: a quest taking a side in a conflict gets the mercs\' comment', () => {
  it('a client at war with another faction: a war remark dealt first for any squad, and the stock intro opens on it', async () => {
    const { originOf, questWar } = await import('../src/engine/factions/relations');
    const { FACTIONS } = await import('../src/engine/data/factions');
    const { stockIntro } = await import('../src/engine/quest/dialogue');
    let n = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = depart(seed, 0), run = s.quest.run!;
      const mine = new Set(run.squad.map(id => originOf(s, findMerc(s, id)!)?.id));
      const [client, foe] = FACTIONS.map(f => f.id).filter(id => !mine.has(id));
      if (!client || !foe) continue;
      s.factions = { lanes: {}, blueprints: [], relations: [{ id: 'r', a: client, b: foe, kind: 'military', stance: 'conflict', announced: 1, starts: 1, ends: 99 }] };
      const r = { ...run, quest: { ...run.quest, faction: { id: client, envoy: 'x', event: 'r', favour: { [client]: 3, [foe]: -2 } } } };
      expect(questWar(s, r.quest.faction)).toMatchObject({ client: { id: client }, foe: { id: foe }, shape: 'War' });
      expect(dealRemarks(s, r)[0]!.about).toMatch(/side in their war with the /);
      const open = stockIntro(s, r)[0]!;
      expect(run.squad).toContain(open.speaker);
      expect(open.text).not.toMatch(/[{}]/);
      // a plain faction quest (no foe in its favour) has neither
      const plain = { ...run, quest: { ...run.quest, faction: { id: client, envoy: 'x', favour: { [client]: 3 } } } };
      expect(questWar(s, plain.quest.faction)).toBeNull();
      expect(dealRemarks(s, plain).some(x => x.about.includes('side in their'))).toBe(false);
      n++;
    }
    expect(n).toBeGreaterThan(0);
  });
});

// D-1103 point 1470 (the designer: "merc should comment when doing modded quests from events, eg blood moon, the +25% enemies from region mods")
describe('point 1470: a quest condition on the card is a remark, dealt first', () => {
  it('Blood Moon, a region danger and a boon in plain words, no numbers; the deal puts it first', async () => {
    const { condOdd } = await import('../src/engine/text/remarks');
    expect(condOdd({ conds: ['Blood Moon'] })).toEqual(['word is the Blood Moon has come: the foes are stronger, and the spoils are richer']);
    expect(condOdd({ conds: ['Blizzard'] })[0]).toBe('word is the Blizzard has come to the north: the foes are stronger, and the spoils are richer');
    expect(condOdd({ conds: ['Thaw Roads'] })[0]).toBe('word is the Thaw Roads have come to the north: the client pays more gold');
    expect(condOdd({ conds: ['Dread Fog'] })[0]).toMatch(/worn thin.*richer/);
    expect(condOdd({ conds: ['Shaft Collapse', 'nope'] })).toEqual([]);
    for (const seed of [1, 2, 3]) {
      const s = depart(seed, 0), run = s.quest.run!;
      const got = dealRemarks(s, { ...run, quest: { ...run.quest, conds: ['Blood Moon'] } });
      expect(got[0]!.about).toMatch(/^word is the Blood Moon/);
      expect(got[0]).not.toHaveProperty('cond');
      expect(got.every(r => !/\d/.test(r.about) || !r.about.startsWith('word is the'))).toBe(true);
    }
  });
});
