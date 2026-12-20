// E-0468 (D-1103 points 1156-1158): what the quest's AI calls are handed, so the lines make literal sense: foes and bosses as their art
// draws them (FT-074), the stakes and finds in plain words, no stat topic on its own merc, a raid at the fort, a check's curio action.
import { describe, expect, it } from 'vitest';
import { aiRequests, newGame, step, type GameState, type RunReq } from '../src/engine';
import { BOSS_WORDS } from '../src/engine/text/atoms';
import { bossGender } from '../src/engine/text';
import { endTalk } from '../src/engine/quest/dialogue';
import { endWords, prizeWords } from '../src/engine/quest/foresee';
import { favourKey } from '../src/engine/factions/keys';
import { FACTIONS } from '../src/engine/data/factions';
import { callGroups, promptFor } from '../src/ai';
import { forCmd } from './board';
import { hardGame } from './unlock-helpers';

function depart(seed: number, qi: number): GameState {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const q = s.quest.board[qi]!;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  return s;
}

describe('FT-074 (point 1156): foes and bosses as their art draws them', () => {
  it("point 1187: the run call names the foes (as their art draws them) and the boss on a word that fits its gender, once, before the first fight", () => {
    let looked = 0, bossed = 0;
    for (let seed = 1; seed <= 12; seed++) for (const qi of [0, 2]) {
      const s = depart(seed, qi), r = aiRequests(s).find(x => x.kind === 'run' && !x.after) as RunReq | undefined, q = s.quest.run?.quest;
      if (!r?.naming || !q) continue;
      looked++;
      expect(r.naming.looks).toHaveLength(q.foeNames.length);
      expect(r.naming.looks.join(' ')).not.toMatch(/ of [A-Z]/);
      if (r.naming.bossWord) {
        bossed++;
        const g = bossGender(q), ok: readonly string[] = g ? [...BOSS_WORDS.any, ...BOSS_WORDS.person, ...BOSS_WORDS[g]] : BOSS_WORDS.any;
        expect(ok).toContain(r.naming.bossWord);
      }
      const p = promptFor(callGroups([r]).find(g => g[0]!.kind === 'run')!);
      expect(p.user).toContain('What to call the foes: f1 ');
      const names = r.naming.looks.map((_, i) => `Foe ${'ABCDEFGH'[i]}`);
      const y = step(s, { t: 'aiText', id: r.id, out: { names: { foes: Object.fromEntries(names.map((n, i) => [`f${i + 1}`, n])), ...(r.naming.bossWord ? { boss: 'Old Rot' } : {}) } } }).state;
      expect(y.quest.run!.quest.foeNames).toEqual(names);
      expect(y.quest.run!.named).toBe(true);
      if (r.naming.bossWord) expect(y.quest.run!.quest.bossName).toBe('Old Rot');
      expect(aiRequests(y).filter(x => x.kind === 'run' && !x.after && x.naming)).toHaveLength(0);
    }
    expect(looked).toBeGreaterThan(10);
    expect(bossed).toBeGreaterThan(0);
  });

  it('the run call: no "Elite" in a foe name, a gendered foe says so, each merc its gender', () => {
    let gendered = 0;
    for (let seed = 1; seed <= 6; seed++) for (const qi of [0, 2]) {
      const s = depart(seed, qi), g = callGroups(aiRequests(s)).find(x => x[0]!.kind === 'run');
      if (!g) continue;
      const p = promptFor(g), r = g[0] as RunReq;
      expect(p.user).not.toMatch(/\bElite\b/);
      for (const m of r.party) expect(p.user).toContain(`${m.name}, a ${m.gender}`);
      gendered += (p.user.match(/\((he|she)\)/g) ?? []).length;
    }
    expect(gendered).toBeGreaterThan(0);
  });
});

describe('E-0468 audit classes 4, 8, 9: plain stakes, no stat on its own merc', () => {
  it('a favour prize is the favour of its faction; a find twice is counted', () => {
    const f = FACTIONS[0]!;
    expect(prizeWords({ kind: 'drop', drop: { kind: 'goods', good: favourKey(f), qty: 3, value: 15, tier: 1 } } as never)).toBe(`the favour of ${f.name}`);
    const s = depart(3, 1), run = s.quest.run!;
    run.foreseen = { ...run.foreseen!, finds: ['a recruit', 'a recruit', 'Timber'] };
    expect(endWords(s, run)).toContain('two recruits, Timber');
  });

  it("the way home never gives a merc the most damage or the most hits as its own topic (a squadmate's to say)", () => {
    for (let seed = 1; seed <= 10; seed++) for (const qi of [0, 1, 2]) {
      const s = depart(seed, qi);
      if (!s.quest.run?.foreseen) continue;
      for (const [id, t] of Object.entries(endTalk(s, s.quest.run))) if (t.topic === 'top' || t.topic === 'tank') expect(t.about).not.toBe(id);
    }
  });
});

describe('point 1161: the offline check lines', () => {
  it("a check's thing after a sentence end starts with a capital", async () => {
    const { checkBefore } = await import('../src/engine/quest/dialogue');
    for (let i = 0; i < 200; i++) expect(checkBefore(`k${i}`, 'money belt on an oar', 'a long shot')).not.toMatch(/[.?!] [a-z]/);
  });
});

describe('D-1103 point 1176: a quick fight and the odd terms', () => {
  it('a won fight over by P.ai.quickFight seconds is a quick one (its fact and stock closer); the run call names a weird mod or battle mod as odd', async () => {
    const { factWords } = await import('../src/engine/quest/foresee');
    const { P } = await import('../src/engine');
    expect(P.ai.quickFight).toBeGreaterThan(0);
    let quick = 0, odd = 0;
    for (let seed = 1; seed <= 15; seed++) for (const qi of [0, 1, 2]) { // a quick fight is rare (about 1 seed in 7): the main-skill attribute tiebreak (2026-12-20) moved seed 1's away
      const s = depart(seed, qi), run = s.quest.run;
      if (!run?.foreseen) continue;
      for (const n of run.foreseen.nodes) if (n.quick) { quick++; expect(n.slow).toBeFalsy(); expect(factWords(s, n, run.quest.bossName)).toContain('a short fight'); }
      // D-1103 point 1216: the quest's odd terms and the squad's matches are one deal (remarks); a quest-level one keeps its line
      const r = aiRequests(s).find(x => x.kind === 'run' && !x.after) as RunReq | undefined, said = (r?.remarks ?? []).filter(x => !x.id);
      if (r?.remarks?.length) odd++;
      if (said.length) { for (const x of said) expect(promptFor(callGroups([r!]).find(g => g[0]!.kind === 'run')!).user).toContain(`Worth a remark: ${x.about}.`); }
      if (run.quest.faction?.weird || run.quest.elite) expect(r?.remarks?.length ?? 0).toBeGreaterThan(0);
    }
    expect(quick).toBeGreaterThan(0);
    expect(odd).toBeGreaterThan(0);
  });
});
