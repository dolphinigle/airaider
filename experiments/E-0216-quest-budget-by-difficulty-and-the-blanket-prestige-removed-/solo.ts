// E-0216 (copied from E-0207): E-0207 follow-up: solo fights on the quests a new game offers (week-1 boards of seeds 1-40: levels 1-3, squad 1, their real
// battle mods, foe counts and boss nodes). Every Melee, Ranged and Magic move and the plain hit, at the founder's star (4½★, its
// mods rolled at that star) and a plain recruit's (1½★); merc level = the quest level; each fight from full HP.
// Run from v5/: npx tsx ../experiments/E-0216-*/solo.ts [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { newGame, fightMerc, maxHp } from '../../v5/src/engine/index';
import { makeFoes, runFight } from '../../v5/src/engine/fight';
import { newMerc, rollBattleSkill } from '../../v5/src/engine/roster';
import { seedRng } from '../../v5/src/engine/rng';
import { MOVES, classMoves, type BattleSkill } from '../../v5/src/engine/data';
import type { Merc, Quest } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
for (const kv of arg('set', '').split(',').filter(Boolean)) {
  const [path, v] = kv.split('='); const ks = path!.split('.'); let o: any = P;
  for (const k of ks.slice(0, -1)) o = o[k]; o[ks.at(-1)!] = JSON.parse(v!);
}
const s = newGame({ seed: 99 });
const quests: Quest[] = Array.from({ length: 40 }, (_, i) => newGame({ seed: i + 1 }).quest.board).flat().filter(q => q.size === 1 && q.level <= 3);

function merc(cls: BattleSkill | null, move: string, star: number, L: number, k: number): Merc {
  const m = newMerc(s, { battle: 0 });
  m.level = L; m.moraleLevel = 20; m.injuries = []; m.worn = null;
  for (const a of Object.keys(m.attrs) as (keyof Merc['attrs'])[]) m.attrs[a] = 100;
  m.traits = [{ kind: 'race', name: 'human' }, { kind: 'gender', name: 'man' }, { kind: 'background', name: 'Cook' }];
  m.skills = { Nature: { star: 1, level: L, xp: 0 }, Athletics: { star: 1, level: L, xp: 0 }, Mining: { star, level: L, xp: 0 } };
  if (cls) {
    m.skills[cls] = { star, level: L, xp: 0 };
    const b = rollBattleSkill(seedRng(1000 + k), cls, star);
    m.battle = [{ ...b, move, name: MOVES[move]!.name }]; m.plainHit = '';
  }
  m.hp = maxHp(m);
  return m;
}
const only = arg('only', '').split(',').filter(Boolean); // D-0582: --only guarded-strike,blast: just these moves
const rows: [BattleSkill | null, string][] = [...(['Melee', 'Ranged', 'Magic'] as BattleSkill[]).flatMap(c => classMoves(c).map(mv => [c, mv] as [BattleSkill, string])), [null, 'plain'] as [null, string]]
  .filter(([, mv]) => !only.length || only.includes(mv));
const pc = (x: number): string => `${Math.round(x * 100)}%`.padStart(4);
console.log(`solo fights on ${quests.length} week-1 quests (squad 1, L1-3), each fight from full HP`);
console.log('move                 star   fights  mean s  normal s  boss s  clock   won');
for (const [cls, move] of rows) for (const star of [4.5, 1.5]) {
  let n = 0, sec = 0, nN = 0, sN = 0, nB = 0, sB = 0, clock = 0, won = 0, k = 0;
  for (const q of quests) q.nodes.forEach((node, i) => {
    if (node.kind !== 'fight') return;
    const foes = makeFoes(q, i), boss = foes.some(f => f.boss);
    for (let rep = 0; rep < 3; rep++) {
      const m = merc(cls, move, star, q.level, k++);
      const r = runFight({ level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune, mercs: [fightMerc(s, m, maxHp(m))], foes }, seedRng(k), { quiet: true });
      n++; sec += r.seconds; won += r.won ? 1 : 0;
      if (boss) { nB++; sB += r.seconds; } else { nN++; sN += r.seconds; }
      if (r.seconds > (boss ? P.fight.clockBoss : P.fight.clockAt)) clock++;
    }
  });
  console.log(`${MOVES[move]!.name.padEnd(20)} ${String(star).padEnd(5)} ${String(n).padStart(6)}  ${(sec / n).toFixed(1).padStart(6)}  ${(sN / nN).toFixed(1).padStart(8)}  ${(sB / nB).toFixed(1).padStart(6)}  ${pc(clock / n)}  ${pc(won / n)}`);
}
