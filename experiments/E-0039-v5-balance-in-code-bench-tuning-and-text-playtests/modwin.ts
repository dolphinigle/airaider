// E-0039 r7: quest win by battle mod, on the sim (`npx tsx modwin.ts <snap.jsonl> [runs=8] [shift=0] [--set a.b=v]` from v5/,
// snapshots from collect.ts): each medium and hard board quest with the auto-player's squad, fights only (checks skipped), HP
// carried, D-0324's heal, downed back at 1, no retreat; the sim's win and the estimate's, by difficulty and by each mod it has.
import { readFileSync } from 'node:fs';
import { P, estimateQuest, fightMerc, makeFoes, maxHp } from '../../v5/src/engine/index';
import { runFight } from '../../v5/src/engine/fight';
import { applySets } from '../../v5/src/cli/bench';
import { seedRng } from '../../v5/src/engine/rng';
import type { GameState, Merc, Quest } from '../../v5/src/engine/types';
const args = process.argv.slice(2);
const at = args.indexOf('--set');
if (at >= 0) { applySets(args[at + 1]); args.splice(at, 2); }
const runs = +(args[1] ?? 8), shift = +(args[2] ?? 0);
const snaps = readFileSync(args[0]!, 'utf8').trim().split('\n').map(l => JSON.parse(l) as { quests: { quest: Quest; squad: Merc[] }[] });
const acc = new Map<string, { n: number; sim: number; est: number }>();
const add = (k: string, sim: number, est: number): void => { const a = acc.get(k) ?? { n: 0, sim: 0, est: 0 }; a.n++; a.sim += sim; a.est += est; acc.set(k, a); };
let seed = 1;
for (const snap of snaps) for (const { quest: q0, squad } of snap.quests) {
  if (q0.difficulty === 'easy' || !squad.length || squad.some(m => !m)) continue;
  const q: Quest = { ...q0, level: Math.max(1, q0.level + shift) }, s = { roster: { mercs: squad } } as unknown as GameState;
  const est = estimateQuest(s, q, squad.map(m => m.id)).win;
  let wins = 0;
  for (let k = 0; k < runs; k++) {
    const rng = seedRng(seed++), hp: Record<string, number> = Object.fromEntries(squad.map(m => [m.id, maxHp(m)]));
    let ok = true;
    for (let i = 0; i < q.nodes.length && ok; i++) {
      if (q.nodes[i]!.kind !== 'fight') continue;
      const r = runFight({ level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune, mercs: squad.map(m => fightMerc(s, m, hp[m.id]!)), foes: makeFoes(q, i) }, rng);
      for (const x of r.mercs) hp[x.id] = x.downed ? 1 : x.hp;
      if (r.won) for (const m of squad) hp[m.id] = Math.min(maxHp(m), hp[m.id]! + P.fight.healAfterFight * maxHp(m));
      ok = r.won;
    }
    if (ok) wins++;
  }
  const w = wins / runs;
  add(`${q.difficulty} all`, w, est);
  for (const m of q.mods) add(`${q.difficulty} ${m}`, w, est);
}
console.log(`shift ${shift}, ${runs} runs a quest · group: n, sim win, estimate`);
for (const [k, a] of [...acc].sort()) console.log(`${k.padEnd(26)} n ${String(a.n).padStart(4)}  sim ${(a.sim / a.n).toFixed(2)}  est ${(a.est / a.n).toFixed(2)}`);
