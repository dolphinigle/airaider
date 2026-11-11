// E-0175: the world level replay mock's input. Plays seeds with the auto-player (the bench's policy, AI off) and records each
// week's quest board: every card's level, star, budget and shown odds (the safe squad a player would send, boardOdds), the
// squad's fighting level (the board's base), Prestige rungs paid, the card taken and its outcome. For each world-level model it
// also plays out each card's odds at the level that model would give it (estimateQuest, the shown odds' play-out, with the same
// squad), so the mock can read engine odds next to the spec's linear 20-points-a-level shift. Read-only on the game: no engine change.
// npx tsx board-diag.ts --seeds 3 --from 1 --weeks 240 > raw/x.json
import { P, choices, estimateQuest, newGame, rungsPaid, step } from '../../v5/src/engine/index';
import type { GameState } from '../../v5/src/engine/types';
import { autoPick, bestSquad, boardOdds } from '../../v5/src/cli/policy';
import { writeFileSync } from 'node:fs';
import { MODELS, NEW_OFFSET, worldLevel } from './models.mjs';

const arg = (k: string, d: number): number => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const seeds = arg('--seeds', 1), from = arg('--from', 1), weeks = arg('--weeks', 120);
const out = process.argv[process.argv.indexOf('--out') + 1]!;
const MAXL = P.fight.table.length;

interface Card { diff: string; level: number; star: number; size: number; budget: number; win: number | null; downs: number | null; eng: Record<string, number> }
interface WeekRec { week: number; rungs: number; base: number; cards: Card[]; taken: string | null; outcome: string | null }

function record(s: GameState): Omit<WeekRec, 'taken' | 'outcome'> {
  const odds = boardOdds(s), rungs = rungsPaid(s);
  const med = s.quest.board.find(q => q.difficulty === 'medium')!;
  const base = med.level - (P.quest.levelOffset.medium ?? 0); // the board's base: the squad's fighting level (board.ts makeBoard)
  const cards = s.quest.board.map(q => {
    const o = odds[q.difficulty];
    const eng: Record<string, number> = {};
    const sq = bestSquad(s, q, false);
    if (sq) {
      const levels = new Set<number>([q.level]);
      for (const m of MODELS) levels.add(Math.min(MAXL, Math.max(1, worldLevel(m, rungs, s.week, base) + NEW_OFFSET[q.difficulty])));
      for (const L of levels) eng[L] = estimateQuest(s, { ...q, level: L }, sq.squad).win;
    }
    return { diff: q.difficulty, level: q.level, star: q.star, size: q.size, budget: q.budget, win: o ? o.win : null, downs: o ? o.downs : null, eng };
  });
  return { week: s.week, rungs, base, cards };
}

const runs: { seed: number; weeks: WeekRec[]; seconds: number }[] = [];
for (let seed = from; seed < from + seeds; seed++) {
  const t0 = performance.now();
  let s = newGame({ seed }), cur: WeekRec | null = null;
  const recs: WeekRec[] = [];
  while (s.history.length < weeks) {
    if (s.phase === 'plan' && s.quest.board.length && (!cur || cur.week !== s.week)) cur = { ...record(s), taken: null, outcome: null };
    const c = autoPick(s, choices(s));
    if (!c) { console.error(`seed ${seed}: no choice at week ${s.week}`); break; }
    const hist = s.history.length, before = s.phase;
    s = step(s, c.cmd).state;
    if (cur && before !== 'run' && s.phase === 'run' && s.quest.run) cur.taken = s.quest.run.quest.difficulty;
    if (s.history.length > hist) {
      const log = s.history.at(-1)!;
      if (cur && cur.week === log.week) { cur.outcome = log.quest?.outcome ?? null; if (!cur.taken && log.quest) cur.taken = log.quest.difficulty; recs.push(cur); }
      cur = null;
    }
  }
  runs.push({ seed, weeks: recs, seconds: (performance.now() - t0) / 1000 });
  console.error(`seed ${seed}: ${recs.length} weeks in ${Math.round((performance.now() - t0) / 1000)}s, gold ${s.gold}, rungs ${rungsPaid(s)}`);
}
writeFileSync(out, JSON.stringify(runs));
