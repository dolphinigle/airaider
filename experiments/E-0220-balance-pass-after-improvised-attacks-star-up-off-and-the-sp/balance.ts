// E-0217 (copied from E-0207): E-0207: the combat overhaul's one balance round (D-0561 items 6, 7, 15). Plain mercs built explicitly (no auto-play): human,
// attributes 10.0, no traits, no mods, merc level = skill level = L, class skill at 2★. Quests built explicitly: 3 fights
// (medium), the last a boss, HP carried, D-0324's heal after each won fight; the real runFight (quiet) with seeded rngs.
// Run from v5/: npx tsx ../experiments/E-0220-*/balance.ts [--runs 300] [--set fight.foeHpScale=0.8,...]
import { P } from '../../v5/src/engine/params';
import { newGame, fightMerc, maxHp, estimateFight } from '../../v5/src/engine/index';
import { fightShare, makeFoes, runFight } from '../../v5/src/engine/fight';
import { newMerc, rollBattleSkill } from '../../v5/src/engine/roster';
import { seedRng } from '../../v5/src/engine/rng';
import { MOVES, classMoves, type BattleMod, type BattleSkill, type DamageType } from '../../v5/src/engine/data';
import type { FightMerc, GameState, Merc, Quest } from '../../v5/src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
const RUNS = Number(arg('runs', '300'));
for (const kv of arg('set', '').split(',').filter(Boolean)) { // --set fight.foeHpScale=0.8
  const [path, v] = kv.split('='); const ks = path!.split('.'); let o: any = P;
  for (const k of ks.slice(0, -1)) o = o[k]; o[ks.at(-1)!] = JSON.parse(v!);
}
const s: GameState = newGame({ seed: 11 });
const rng = seedRng(99);

/** A plain merc: class (null: none) with a move, at level L, 2★ class skill, attributes 10.0, no traits or mods. */
function merc(cls: BattleSkill | null, move: string | null, L: number): Merc {
  const m = newMerc(s, { battle: 0 });
  m.level = L; m.moraleLevel = 20; m.injuries = []; m.worn = null;
  for (const a of Object.keys(m.attrs) as (keyof Merc['attrs'])[]) m.attrs[a] = 100;
  m.traits = [{ kind: 'race', name: 'human' }, { kind: 'gender', name: 'man' }, { kind: 'background', name: 'Cook' }];
  m.skills = { Nature: { star: 1, level: L, xp: 0 }, Athletics: { star: 1, level: L, xp: 0 }, Mining: { star: 2, level: L, xp: 0 } };
  if (cls) {
    m.skills[cls] = { star: 2, level: L, xp: 0 };
    const b = rollBattleSkill(rng, cls, 2);
    b.move = move ?? b.move; b.mods = []; b.name = b.move;
    m.battle = [b]; m.plainHit = '';
  }
  m.hp = maxHp(m);
  return m;
}
const pickMove = (cls: BattleSkill, k: number): string => { const ms = classMoves(cls); return ms[k % ms.length]!; };

// E-0217: a one-fight (parity) quest's foes at this per-fight scale (--scale; E-0207's medium 0.97 by default, so the parity
// tables read the same foes as E-0207's; --scale at a hard quest's normal fight share reads parity on the stronger D-0604 fights)
const SCALE = Number(arg('scale', '0.97'));
function quest(level: number, mods: BattleMod[], foes: number, weak: DamageType | null = null, resist: DamageType | null = null, one = false, difficulty: Quest['difficulty'] = 'medium'): Quest {
  const q0 = structuredClone(s.quest.board[0]!), fights = one ? 1 : P.quest.length[difficulty]!.fights;
  const q: Quest = { ...q0, id: `qb${level}${mods.join('')}`, level, star: 1, size: 3, difficulty, mods, weak, resist, immune: false, foeMult: 1, foeExtra: 0,
    nodes: Array.from({ length: fights }, (_, i) => ({ kind: 'fight', foes, boss: !one && i === fights - 1, gold: 0 })) as Quest['nodes'] };
  if (one) q.foeMult = SCALE / fightShare(q, false);
  return q;
}

interface Tally { runs: number; wins: number; fights: number; secN: number[]; secB: number[]; clockN: number; clockB: number; taken: number; healed: number; nB: number; nN: number }
/** Play `RUNS` quests with squads from `make(k)`: HP carried, the downed back at 1 HP, the heal after each won fight. */
function play(make: (k: number) => Merc[], q: Quest): Tally {
  const t: Tally = { runs: 0, wins: 0, fights: 0, secN: [], secB: [], clockN: 0, clockB: 0, taken: 0, healed: 0, nB: 0, nN: 0 };
  for (let k = 0; k < RUNS; k++) {
    const ms = make(k), hp: Record<string, number> = Object.fromEntries(ms.map(m => [m.id, maxHp(m)]));
    const r0 = seedRng(1000 + k);
    let won = true;
    for (let i = 0; i < q.nodes.length && won; i++) {
      const foes = makeFoes(q, i), boss = foes.some(f => f.boss);
      const r = runFight({ level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune, mercs: ms.map(m => fightMerc(s, m, hp[m.id]!)), foes }, r0, { quiet: true });
      t.fights++;
      (boss ? t.secB : t.secN).push(r.seconds);
      if (boss) { t.nB++; if (r.seconds > P.fight.clockBoss) t.clockB++; } else { t.nN++; if (r.seconds > P.fight.clockAt) t.clockN++; }
      for (const x of r.mercs) { t.taken += x.taken; t.healed += x.healed; hp[x.id] = x.downed ? 1 : x.hp; }
      if (!r.won) won = false;
      else for (const m of ms) hp[m.id] = Math.min(maxHp(m), hp[m.id]! + Math.round(P.fight.healAfterFight * maxHp(m)));
    }
    t.runs++; t.wins += won ? 1 : 0;
  }
  return t;
}
const pc = (x: number): string => `${Math.round(x * 100)}%`.padStart(4);
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const row = (name: string, t: Tally): string =>
  `${name.padEnd(26)} win ${pc(t.wins / t.runs)} · normal ${mean(t.secN).toFixed(1).padStart(5)}s · boss ${mean(t.secB).toFixed(1).padStart(5)}s · clock ${pc(t.clockN / Math.max(1, t.nN))} / boss ${pc(t.clockB / Math.max(1, t.nB))} · healed ÷ taken ${pc(t.healed / Math.max(1, t.taken))}`;

const CLASSES: BattleSkill[] = ['Melee', 'Ranged', 'Magic'];
const one = (c: BattleSkill, L: number) => (k: number) => [0, 1, 2].map(i => merc(c, pickMove(c, k + i), L));
const twoMS = (L: number) => (k: number) => [merc('Melee', pickMove('Melee', k), L), merc('Melee', pickMove('Melee', k + 1), L), merc('Spirit', pickMove('Spirit', k), L)];
const oneM2S = (L: number) => (k: number) => [merc('Melee', pickMove('Melee', k), L), merc('Spirit', pickMove('Spirit', k), L), merc('Spirit', pickMove('Spirit', k + 1), L)];
// D-0561 item 15: class parity on one plain three-foe fight (no boss) at equal level and stars, the foes some levels up so the wins spread
console.log('-- class parity: one plain 3-foe fight from full HP (D-0561 item 15: within 10 points; Spirit as the third of two Melee) --');
for (const [L, up] of [[5, Number(arg('up5', '4'))], [12, Number(arg('up12', '3'))]] as const) {
  const q = quest(L + up, [], 3, null, null, true);
  const cells = CLASSES.map(c => `${c} ${pc(play(one(c, L), q).wins / RUNS)}`);
  console.log(`  merc L${L}, foes L${L + up}: ${cells.join(' · ')} · 2 Melee + Spirit ${pc(play(twoMS(L), q).wins / RUNS)} · Melee + 2 Spirit ${pc(play(oneM2S(L), q).wins / RUNS)} · no skill ${pc(play(k => [0, 1, 2].map(() => merc(null, null, L)), q).wins / RUNS)}`);
  // D-0583: --place: the order of one squad (Melee in front of two Ranged, and the reverse), the place passive's effect
  if (process.argv.includes('--place')) {
    const mr = (k: number) => [merc('Melee', pickMove('Melee', k), L), merc('Ranged', pickMove('Ranged', k), L), merc('Ranged', pickMove('Ranged', k + 1), L)];
    console.log(`    order: Melee, Ranged, Ranged ${pc(play(mr, q).wins / RUNS)} · Ranged, Ranged, Melee ${pc(play(k => mr(k).reverse(), q).wins / RUNS)}`);
  }
}
// E-0220 (D-0631): --improv: the third slot of a squad of three: a fighter of each class, an improvised merc of each class and
// move (no combat skill: its 2★ work skill at level L, the move at P.fight.improvised), or nobody (two fighters on the size-3
// quest); the two in front are Melee and Ranged fighters. On a medium quest (2 fights, the last a boss) at the world level.
if (process.argv.includes('--improv')) {
  const improv = (cls: BattleSkill, mv: string, L: number, k: number): Merc => {
    const m = merc(null, null, L); const b = rollBattleSkill(seedRng(5000 + k), cls, 2);
    m.battle = []; m.improvised = { ...b, move: mv, mods: [], name: mv }; m.hp = maxHp(m); return m;
  };
  for (const [L, d] of [[5, 'medium'], [12, 'medium'], [12, 'hard']] as const) {
    const q = quest(L + (P.quest.levelOffset[d] ?? 0), [], 3, null, null, false, d);
    console.log(`\n=== --improv: ${d} quest, merc level ${L}, quest level ${q.level}: Melee + Ranged fighters + the third ===`);
    const front = (k: number): Merc[] => [merc('Melee', pickMove('Melee', k), L), merc('Ranged', pickMove('Ranged', k), L)];
    console.log(row('  nobody (2 of 3)', play(k => front(k), q)));
    for (const c of [...CLASSES, 'Spirit'] as BattleSkill[]) {
      console.log(row(`  ${c} fighter (any move)`, play(k => [...front(k), merc(c, pickMove(c, k + 2), L)], q)));
      for (const mv of classMoves(c)) {
        console.log(row(`    ${c} fighter ${MOVES[mv]!.name}`.slice(0, 26), play(k => [...front(k), merc(c, mv, L)], q)));
        console.log(row(`    improvised ${MOVES[mv]!.name}`.slice(0, 26), play(k => [...front(k), improv(c, mv, L, k)], q)));
      }
    }
  }
  process.exit(0);
}
// D-0582: --moves: each move alone in its class on the same fight, 3 of it (a Spirit move: as the third of two Melee)
if (process.argv.includes('--moves')) {
  console.log('-- each move: 3 of it on the plain fight (a Spirit move: 2 Melee + it) --');
  for (const [L, up] of [[5, Number(arg('up5', '4'))], [12, Number(arg('up12', '3'))]] as const) {
    const q = quest(L + up, [], 3, null, null, true);
    for (const c of [...CLASSES, 'Spirit'] as BattleSkill[]) {
      const cells = classMoves(c).map(mv => `${MOVES[mv]!.name} ${pc(play(c === 'Spirit'
        ? k => [merc('Melee', pickMove('Melee', k), L), merc('Melee', pickMove('Melee', k + 1), L), merc('Spirit', mv, L)]
        : () => [0, 1, 2].map(() => merc(c, mv, L)), q).wins / RUNS)}`);
      console.log(`  L${L} v L${L + up} ${c.padEnd(7)} ${cells.join(' · ')}`);
    }
  }
}
// each trait's class edge: the same fight with the trait
console.log("-- each trait: one fight, 3 of a class (the trait's own class should do visibly better) --");
{
  const L = 5, Q = L + Number(arg('up5', '4'));
  const traits: [string, Quest][] = [
    ['plain (3 foes)', quest(Q, [], 3, null, null, true)], ['Swarm (5 foes)', quest(Q, ['Swarm'], 5, null, null, true)], ['Single target (1 foe)', quest(Q, ['Single target'], 1, null, null, true)],
    ['Evasive', quest(Q, ['Evasive'], 3, null, null, true)], ['Thorns', quest(Q, ['Thorns'], 3, null, null, true)], ['Regenerating', quest(Q, ['Regenerating'], 3, null, null, true)],
    ['Weak Fire / Resist Physical', quest(Q, [], 3, 'Fire', 'Physical', true)],
  ];
  for (const [name, q] of traits) console.log(`  ${name.padEnd(28)} ${CLASSES.map(c => `${c} ${pc(play(one(c, L), q).wins / RUNS)}`).join(' · ')} · 2M+S ${pc(play(twoMS(L), q).wins / RUNS)}`);
}
// E-0217: fight length, the clock and healing on each difficulty's quest (D-0604: easy 3 fights, medium 2, hard 2, the last a boss),
// the world level at the squad's and one up, each card at its levelOffset
if (!process.argv.includes('--parity')) for (const [L, off] of [[5, 0], [5, 1], [12, 0], [12, 1]] as const) for (const d of ['easy', 'medium', 'hard'] as const) {
  const Q = L + off + (P.quest.levelOffset[d] ?? 0), plain = quest(Q, [], 3, null, null, false, d);
  console.log(`\n=== ${d} quests: merc level ${L}, quest level ${Q} (${P.quest.length[d]!.fights} fights, the last a boss) ===`);
  for (const c of CLASSES) console.log(row(`3 ${c}`, play(one(c, L), plain)));
  console.log(row('2 Melee + Spirit', play(twoMS(L), plain)));
  console.log(row('mixed (Melee, Ranged, Magic)', play(k => [merc('Melee', pickMove('Melee', k), L), merc('Ranged', pickMove('Ranged', k), L), merc('Magic', pickMove('Magic', k), L)], plain)));
  console.log(row('mixed + 1 Spirit (M,R,S)', play(k => [merc('Melee', pickMove('Melee', k), L), merc('Ranged', pickMove('Ranged', k), L), merc('Spirit', pickMove('Spirit', k), L)], plain)));
  console.log(row('Melee + 2 Spirit', play(k => [merc('Melee', pickMove('Melee', k), L), merc('Spirit', pickMove('Spirit', k), L), merc('Spirit', pickMove('Spirit', k + 1), L)], plain)));
}

// the analytic estimate against the sim (D-0561 item 10: recalibrated once): one fight from full HP, mixed classes, by squad
// size and battle mod; run with --set fight.estimateCal={} for the raw fit (the ratios are then P.fight.estimateCal's entries)
console.log('\n-- estimate against sim (one fight, full HP, mixed classes): [sim seconds ÷ estimate, sim foe damage a second ÷ estimate] --');
if (process.argv.includes('--fit')) {
  const pool: BattleSkill[] = ['Melee', 'Ranged', 'Magic', 'Spirit'];
  const fit = (size: number, mods: BattleMod[], foesN: number): [number, number] => {
    let sS = 0, eS = 0, sD = 0, eD = 0;
    for (let k = 0; k < 240; k++) {
      const L = [3, 6, 10, 14][k % 4]!, q = { ...quest(L + (k % 3) - 1, mods, foesN, null, null, true), size: size as 1 | 2 | 3 }, foes = makeFoes(q, 0);
      const ms = Array.from({ length: size }, (_, i) => { const c = pool[(k * 7 + i * 3) % 4]!; return merc(k % 5 === 0 && i === size - 1 ? null : c, pickMove(c, k + i), L); });
      const input = { level: q.level, star: 1, mods: q.mods, weak: null, resist: null, immune: false, mercs: ms.map(m => fightMerc(s, m, maxHp(m))) as FightMerc[], foes };
      const r = runFight(input, seedRng(k), { quiet: true }), e = estimateFight(input);
      if (!Number.isFinite(e.seconds) || e.seconds <= 0) continue;
      sS += r.seconds; eS += e.seconds; sD += r.mercs.reduce((a, x) => a + x.taken, 0) / r.seconds; eD += e.hpLost / e.seconds;
    }
    return [Math.round((sS / eS) * 100) / 100, Math.round((sD / eD) * 100) / 100];
  };
  for (const n of [1, 2, 3]) console.log(`  'squad ${n}': ${JSON.stringify(fit(n, [], 3))}`);
  for (const [m, f] of [['Swarm', 5], ['Single target', 1], ['Evasive', 3], ['Thorns', 3], ['Regenerating', 3]] as [BattleMod, number][]) {
    const base = fit(3, [], f === 5 ? 5 : f === 1 ? 1 : 3), w = fit(3, [m], f);
    console.log(`  '${m}': ${JSON.stringify([Math.round((w[0] / base[0]) * 100) / 100, Math.round((w[1] / base[1]) * 100) / 100])} (raw ${JSON.stringify(w)})`);
  }
}
