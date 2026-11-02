// E-0039 round 4: the fight estimate against the sim, on real squads (collect.ts snapshots), at the board's level and shifted.
// Run from v5/: npx tsx ../experiments/E-0039-.../calib.ts <snap.jsonl> [runs=12] [shifts=0] [--quests]
// Prints, per battle-mod group, the sim ÷ estimate ratio of fight seconds and HP lost (fights at full HP), the fight win
// calibration (estimate bins → sim), and with --quests the quest win calibration by difficulty and squad size.
import { readFileSync } from 'node:fs';
import { P, estimateFight, estimateQuest, fightMerc, makeFoes, maxHp } from '../../v5/src/engine/index';
import { runFight } from '../../v5/src/engine/fight';
import { applySets } from '../../v5/src/cli/bench';
import { seedRng } from '../../v5/src/engine/rng';
import type { GameState, Merc, Quest } from '../../v5/src/engine/types';

const args = process.argv.slice(2);
const setAt = args.indexOf('--set');
if (setAt >= 0) { applySets(args[setAt + 1]); args.splice(setAt, 2); }
const file = args[0]!, runs = +(args[1] ?? 12), shifts = (args[2] ?? '0').split(',').map(Number), doQuests = args.includes('--quests');
const snaps = readFileSync(file, 'utf8').trim().split('\n').map(l => JSON.parse(l) as { seed: number; week: number; quests: { quest: Quest; squad: Merc[] }[] });

type Acc = { n: number; estS: number; simS: number; estL: number; simL: number; estW: number; simW: number };
const acc = new Map<string, Acc>();
const add = (k: string, e: { seconds: number; hpLost: number; win: number }, sS: number, sL: number, sW: number): void => {
  const a = acc.get(k) ?? { n: 0, estS: 0, simS: 0, estL: 0, simL: 0, estW: 0, simW: 0 };
  a.n++; a.estS += Math.min(180, e.seconds); a.simS += sS; a.estL += e.hpLost; a.simL += sL; a.estW += e.win; a.simW += sW;
  acc.set(k, a);
};
const fitRows: { mods: string[]; size: number; s: number; d: number; w: number }[] = [], ratios: [number, number][] = [];
const carried: [number, number][] = [], cbins = Array.from({ length: 10 }, () => ({ n: 0, est: 0, sim: 0 }));
const bins = Array.from({ length: 10 }, () => ({ n: 0, est: 0, sim: 0 }));
const qbins = new Map<string, { n: number; est: number; sim: number }[]>();
let rngSeed = 1;

for (const snap of snaps) for (const { quest: q0, squad } of snap.quests) {
  if (!squad.length || squad.some(m => !m)) continue;
  for (const d of shifts) {
    const q: Quest = { ...q0, level: Math.max(1, q0.level + d) };
    const s = { roster: { mercs: squad } } as unknown as GameState;
    const full = (m: Merc): number => maxHp(m);
    // fights at full HP
    q.nodes.forEach((n, i) => {
      if (n.kind !== 'fight') return;
      const input = { level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune, mercs: squad.map(m => fightMerc(s, m, full(m))), foes: makeFoes(q, i) };
      const e = estimateFight(input);
      let sS = 0, sL = 0, sW = 0, sWonS = 0, sWonN = 0, sWonL = 0;
      for (let k = 0; k < runs; k++) {
        const r = runFight(input, seedRng(rngSeed++));
        sS += r.seconds; sW += r.won ? 1 : 0;
        const lost = r.mercs.reduce((a, x) => a + (input.mercs.find(m => m.id === x.id)!.hp - x.hp), 0);
        if (r.won) { sWonS += r.seconds; sWonN++; sWonL += lost; }
        sL += r.mercs.reduce((a, x) => a + (input.mercs.find(m => m.id === x.id)!.hp - x.hp), 0);
      }
      sS /= runs; sL /= runs; sW /= runs;
      const squadHp = input.mercs.reduce((a, m) => a + m.hp, 0);
      if (Number.isFinite(e.seconds) && e.seconds > 0 && sW >= 0.5 && sL > 0 && e.hpLost > 0 && e.hpLost < 0.95 * squadHp) {
        const wonS = sWonS / Math.max(1, sWonN);
        const wonL = sWonL / Math.max(1, sWonN);
        if (wonL > 0) fitRows.push({ mods: q.mods, size: squad.length, s: Math.log(wonS / e.seconds), d: Math.log(wonL / e.hpLost), w: e.hpLost });
      }
      ratios.push([e.ratio, sW]);
      const mods = q.mods.filter(m => m !== 'Boss');
      const key = (mods.length ? [...mods].sort().join('+') : 'none');
      add(key, e, sS, sL, sW);
      add(`size ${squad.length}`, e, sS, sL, sW);
      add(n.boss ? 'boss fight' : 'plain fight', e, sS, sL, sW);
      add('ALL', e, sS, sL, sW);
      const b = bins[Math.min(9, Math.floor(e.win * 10))]!; b.n++; b.est += e.win; b.sim += sW;
    });
    if (!doQuests) continue;
    // the whole quest, fights only (checks skipped), HP carried, downed back at 1, no retreat
    const eq = estimateQuest(s, q, squad.map(m => m.id));
    let wins = 0;
    for (let k = 0; k < runs; k++) {
      const rng = seedRng(rngSeed++), hp: Record<string, number> = Object.fromEntries(squad.map(m => [m.id, full(m)]));
      let ok = true;
      for (let i = 0; i < q.nodes.length && ok; i++) {
        if (q.nodes[i]!.kind !== 'fight') continue;
        const inp = { level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune, mercs: squad.map(m => fightMerc(s, m, hp[m.id]!)), foes: makeFoes(q, i) };
        const r = runFight(inp, rng);
        if (i > 0) { const e = estimateFight(inp); carried.push([e.ratio, r.won ? 1 : 0]); const cb = cbins[Math.min(9, Math.floor(e.win * 10))]!; cb.n++; cb.est += e.win; cb.sim += r.won ? 1 : 0; }
        for (const x of r.mercs) hp[x.id] = x.downed ? 1 : x.hp;
        if (r.won) for (const m of squad) hp[m.id] = Math.min(full(m), hp[m.id]! + P.fight.healAfterFight * full(m)); // D-0324 (round 6)
        ok = r.won;
      }
      if (ok) wins++;
    }
    const key = `${q.difficulty} d${d >= 0 ? '+' : ''}${d} size${squad.length}`;
    const k2 = `${q.difficulty} d${d >= 0 ? '+' : ''}${d} all`;
    const arr2 = qbins.get(k2) ?? Array.from({ length: 10 }, () => ({ n: 0, est: 0, sim: 0 }));
    const b2 = arr2[Math.min(9, Math.floor(eq.win * 10))]!; b2.n++; b2.est += eq.win; b2.sim += wins / runs;
    qbins.set(k2, arr2);
    const arr = qbins.get(key) ?? Array.from({ length: 10 }, () => ({ n: 0, est: 0, sim: 0 }));
    const b = arr[Math.min(9, Math.floor(eq.win * 10))]!; b.n++; b.est += eq.win; b.sim += wins / runs;
    qbins.set(key, arr);
  }
}

const f2 = (x: number): string => x.toFixed(2);
console.log('group                         n   estS   simS  S×   estHP   simHP  HP×   estW  simW');
for (const [k, a] of [...acc].sort((x, y) => y[1].n - x[1].n)) {
  console.log(`${k.padEnd(26)} ${String(a.n).padStart(5)} ${(a.estS / a.n).toFixed(1).padStart(6)} ${(a.simS / a.n).toFixed(1).padStart(6)} ${f2(a.simS / a.estS).padStart(4)} ${(a.estL / a.n).toFixed(0).padStart(7)} ${(a.simL / a.n).toFixed(0).padStart(7)} ${f2(a.simL / Math.max(1, a.estL)).padStart(4)}  ${f2(a.estW / a.n)}  ${f2(a.simW / a.n)}`);
}
console.log('\nfight win: estimate bin → sim');
bins.forEach((b, i) => b.n && console.log(`  ${i * 10}-${i * 10 + 9}%  n ${String(b.n).padStart(5)}  est ${f2(b.est / b.n)}  sim ${f2(b.sim / b.n)}`));
if (doQuests) {
  console.log('\nquest win (fights only): estimate bin → sim');
  for (const [k, arr] of [...qbins].sort()) {
    const tot = arr.reduce((a, b) => ({ n: a.n + b.n, est: a.est + b.est, sim: a.sim + b.sim }), { n: 0, est: 0, sim: 0 });
    console.log(`${k}: n ${tot.n} est ${f2(tot.est / tot.n)} sim ${f2(tot.sim / tot.n)} | ${arr.map((b, i) => (b.n ? `${i * 10}%:${f2(b.sim / b.n)}(${b.n})` : '')).filter(Boolean).join(' ')}`);
  }
}

// log-linear fit: log(sim ÷ est) = base + Σ mod terms, for the fight length (won fights) and the foes' damage a second
const MODS = ['Swarm', 'Single target', 'Evasive', 'Thorns', 'Regenerating'];
function fit(key: 's' | 'd'): number[] {
  const k = MODS.length + 3, A = Array.from({ length: k }, () => Array(k).fill(0)), b = Array(k).fill(0);
  for (const r of fitRows) {
    const x = [r.size === 1 ? 1 : 0, r.size === 2 ? 1 : 0, r.size === 3 ? 1 : 0, ...MODS.map(m => (r.mods.includes(m as never) ? 1 : 0))];
    const w = key === 'd' ? r.w : 1; // HP: weighted by the HP at stake (≈ the ratio of sums the quest's HP carry needs)
    for (let i = 0; i < k; i++) { b[i] += w * x[i]! * r[key]; for (let j = 0; j < k; j++) A[i]![j] += w * x[i]! * x[j]!; }
  }
  for (let i = 0; i < k; i++) A[i]![i] += 1e-6;
  // Gaussian elimination
  for (let i = 0; i < k; i++) {
    let p = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r]![i]) > Math.abs(A[p]![i])) p = r;
    [A[i], A[p]] = [A[p]!, A[i]!]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = 0; r < k; r++) if (r !== i) { const f = A[r]![i] / A[i]![i]; for (let c = i; c < k; c++) A[r]![c] -= f * A[i]![c]; b[r] -= f * b[i]; }
  }
  return b.map((v, i) => Math.exp(v / A[i]![i]));
}
if (fitRows.length > 20) {
  const s = fit('s'), d = fit('d');
  console.log(`\nfit over ${fitRows.length} fights (multipliers on the current table): [seconds, foe dps] (HP lost in won runs: s × dps)`);
  ['squad 1', 'squad 2', 'squad 3', ...MODS].forEach((m, i) => console.log(`  ${m.padEnd(14)} [${f2(s[i]!)}, ${f2(d[i]! / s[i]!)}]`));
  for (const sz of [1, 2, 3]) {
    const rs = fitRows.filter(r => r.size === sz);
    if (rs.length) console.log(`  size ${sz}: n ${rs.length} mean log-resid s ${f2(Math.exp(rs.reduce((a, r) => a + r.s, 0) / rs.length))} d ${f2(Math.exp(rs.reduce((a, r) => a + r.d, 0) / rs.length))}`);
  }
}
// the win curve: 1 / (1 + (ratio ÷ mid)^−k), least squares on the sim's win rate
function curve(rows: [number, number][], label: string): void {
  let best = { mid: 0, k: 0, e: Infinity };
  for (let mid = 0.6; mid <= 3; mid += 0.02) for (let k = 1; k <= 10; k += 0.25) {
    const e = rows.reduce((a, [r, w]) => a + (1 / (1 + Math.pow(Math.max(1e-9, r / mid), -k)) - w) ** 2, 0);
    if (e < best.e) best = { mid, k, e };
  }
  console.log(`win curve fit (${label}, n ${rows.length}): mid ${f2(best.mid)} steep ${best.k} (rmse ${f2(Math.sqrt(best.e / Math.max(1, rows.length)))})`);
}
console.log('');
curve(ratios, 'fights at full HP');
if (carried.length) {
  curve(carried, 'later fights, HP carried');
  curve([...ratios, ...carried], 'both');
  console.log('later fights (HP carried): estimate bin → sim');
  cbins.forEach((b, i) => b.n && console.log(`  ${i * 10}-${i * 10 + 9}%  n ${String(b.n).padStart(5)}  est ${f2(b.est / b.n)}  sim ${f2(b.sim / b.n)}`));
}
