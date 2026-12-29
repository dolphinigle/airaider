
import { P, choices, estimateQuest, newGame, resting, step } from './src/engine/index';
import { X, clearOdds } from './src/engine/fight/index';
import { autoPick } from './src/cli/policy';
import { appendFileSync } from 'node:fs';
const seed = +process.argv[2]!, out = process.argv[3]!, budget = +process.argv[4]! * 1000, t0 = performance.now();
let s = newGame({ seed }), last = 0, r = seed * 7919; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
let tq = 0, tm = 0, tb = 0, nq = 0, fr = 0, fb = 0, secs = 0;
const TRUE = 400;
while (performance.now() - t0 < budget) {
  if (s.phase === 'plan' && !s.quest.plan.quest && s.week !== last) {
    last = s.week;
    if (s.week > 4 && s.week % 2 === 0) for (const q of s.quest.board) {
      const ms = s.roster.mercs.filter(m => !resting(s, m.id)).map(m => m.id);
      if (ms.length < q.size) continue;
      for (let k = 0; k < 2; k++) {
        const sq = [...ms].sort(() => rnd() - 0.5).slice(0, q.size);
        const inp = { mult: q.foeMult };
        clearOdds();
        X.mean = false; X.full = true; X.foeK = 1;
        const tr = estimateQuest(s, q, sq, TRUE).sims!;
        X.fights = 0; X.secs = 0; let a = performance.now(); const e64 = estimateQuest(s, q, sq, 64).sims!; tq += performance.now() - a; fr += X.fights; secs += X.secs;
        X.full = false; X.mean = true; X.fights = 0;
        a = performance.now(); estimateQuest(s, q, sq, 1); const sc = X.score; tm += performance.now() - a;
        a = performance.now(); let lo = Math.log(0.15), hi = Math.log(8);
        for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; X.foeK = Math.exp(mid); estimateQuest(s, q, sq, 1); if (X.score > 0) lo = mid; else hi = mid; }
        tb += performance.now() - a; fb += X.fights; X.foeK = 1; X.mean = false; nq++;
        appendFileSync(out, [seed, s.week, q.difficulty, q.size, tr.won / tr.of, e64.won / e64.of, sc.toFixed(3), ((lo + hi) / 2).toFixed(4)].join(' ') + '\n');
      }
    }
  }
  const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
}
console.log(`seed ${seed} week ${s.week} n ${nq} | 64 runs ${(tq / nq).toFixed(1)} ms (${(fr / nq).toFixed(0)} fights, ${(secs / fr).toFixed(0)} s long) | mean ${(tm / nq).toFixed(2)} ms | 7 steps ${(tb / nq).toFixed(2)} ms (${(fb / nq).toFixed(0)} fights)`);
