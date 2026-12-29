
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
    if (s.week >= 12 && s.week % 12 === 0) for (const q of s.quest.board) {
      const ms = s.roster.mercs.filter(m => !resting(s, m.id)).map(m => m.id);
      if (ms.length < q.size) continue;
      for (let k = 0; k < 2; k++) {
        const sq = [...ms].sort(() => rnd() - 0.5).slice(0, q.size);
        X.full = false; X.mean = true; let lo = Math.log(0.05), hi = Math.log(20);
        for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; X.foeK = Math.exp(mid); estimateQuest(s, q, sq, 1); if (X.score > 0) lo = mid; else hi = mid; }
        const lk = (lo + hi) / 2; X.mean = false; X.full = true; if (Math.abs(lk) > 2.7) { X.foeK = 1; X.full = false; continue; }
        const res: string[] = [];
        for (const o of [-0.4, -0.2, -0.1, 0, 0.1, 0.2, 0.4]) { X.foeK = Math.exp(lk - o); const tr = estimateQuest(s, q, sq, 120).sims!; res.push((tr.won / tr.of).toFixed(3)); }
        X.foeK = 1; X.full = false; nq++;
        appendFileSync(out, [seed, s.week, q.difficulty, q.size, q.nodes.filter(n => n.kind === 'fight').length, ...res].join(' ') + '\n');
      }
    }
  }
  const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
}
console.log('seed', seed, 'week', s.week, 'n', nq);
