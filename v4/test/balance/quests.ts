// Quest bench: a fresh skirmish squad (generateSquad, full HP) plays a quest's fight line with no HP back, the decent-player policy in
// every fight (fightPick) and between fights (shouldRetreat). Checks are left out (their fails add −20% HP, +15 stress or +1★ a third
// of the time each), so this is a slightly kind measure of the quest's fights. A ??? node is a fight half the time (D-0059).
//   npx tsx test/balance/quests.ts [--n 60] [--levels 8,10] [--set k=v,...]
import './set';
import { choices, newGame, step } from '../../src/engine/index';
import { fightPick, shouldRetreat } from '../../src/cli/policy';
import { seedRng, chance } from '../../src/engine/rng';
import { questLine } from '../../src/engine/campaign/board';
import { ROLES } from '../../src/engine/data/foes';
import { healsTarget } from '../../src/engine/data/abilities';
import type { FightKind, GameState, Unit } from '../../src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1]! : d; };
const N = Number(arg('n', '60'));
const NO_RETREAT = process.argv.includes('--noretreat');
const HEALER = process.argv.includes('--healer'); // re-roll the squad until a merc has an ally heal equipped (designer: assume each squad has healing)
const hasHealer = (sq: Unit[]): boolean => sq.some(u => u.abilities.some(a => u.equipped.includes(a.id) && healsTarget(a) && a.target.side === 'ally')); // fight every node to the end: wins vs wipes, no between-fight retreat
if (process.argv.includes('--olddmg')) for (const d of Object.values(ROLES)) if (d.dmgOld != null) d.dmg = d.dmgOld; // the role damage before D-0246
/** the quest's fights at its level (D-0245): fight → hallway, room, boss; ??? a hallway half the time; checks left out */
const fightsOf = (len: string, L: number, r: ReturnType<typeof seedRng>): (FightKind | 'rest')[] =>
  questLine(len as 'Short', L).flatMap(k => (k === 'fight' ? ['hallway'] : k === 'room' ? ['room'] : k === 'boss' ? ['boss'] : k === 'rest' ? ['rest'] : k === '???' && chance(r, 0.5) ? ['hallway'] : [])) as (FightKind | 'rest')[];
const LV = arg('levels', ''); // --levels 8,10: every length at these levels instead of the default plan
const PLAN: [string, 3 | 4, number[]][] = LV ? (['Short', 'Medium', 'Marathon'] as const).map(l => [l, l === 'Short' ? 3 : 4, LV.split(',').map(Number)] as [string, 3 | 4, number[]])
  : [['Short', 3, [1, 3]], ['Short', 4, [5, 8]], ['Medium', 4, [3, 5, 8]], ['Marathon', 4, [3, 5, 8]]];

export function runQuest(len: string, size: 3 | 4, L: number, seed: number): { outcome: string; deaths: number; dd: number; rounds: Record<string, number[]> } {
  const r = seedRng(seed * 31 + 7);
  const line = fightsOf(len, L, r);
  let s: GameState = newGame({ seed, mode: 'skirmish', level: L, size, kind: line[0] as FightKind });
  for (let k = 1; HEALER && k < 60 && !hasHealer(s.skirmish!.squad); k++) s = newGame({ seed: seed + 100000 * k, mode: 'skirmish', level: L, size, kind: line[0] as FightKind });
  let deaths = 0, dd = 0;
  const rounds: Record<string, number[]> = {};
  for (let j = 0; j < line.length; j++) {
    if (line[j] === 'rest') { for (const u of s.skirmish!.squad) if (!u.dead) { u.hp = u.maxHp; u.deathsDoor = false; } continue; } // D-0249 healing point
    if (j > 0) {
      const goers = s.skirmish!.squad.filter((u: Unit) => !u.dead);
      if (!NO_RETREAT && shouldRetreat(goers, line[j] as FightKind)) return { outcome: 'retreat', deaths, dd, rounds };
      s = step(s, { t: 'newFight', kind: line[j] as FightKind }).state;
    }
    let guard = 0;
    while (s.screen === 'fight' && !s.fight!.result && ++guard < 3000) {
      const res = step(s, fightPick(s, choices(s).filter(c => !NO_RETREAT || c.cmd.t !== 'retreat'))!.cmd);
      for (const e of res.events) { if (e.t === 'deathsDoor') dd++; if (e.t === 'death' && s.fight!.units[e.unit]?.side === 'merc') deaths++; }
      s = res.state;
    }
    (rounds[line[j]!] ??= []).push(s.fight!.round);
    const res = s.fight!.result;
    if (res !== 'win') return { outcome: Object.values(s.fight!.units).some(u => u.side === 'merc' && !u.dead) ? 'retreat' : 'wipe', deaths, dd, rounds };
  }
  return { outcome: 'win', deaths, dd, rounds };
}

if (process.argv[1]?.endsWith('quests.ts')) {
  const t0 = Date.now();
  console.log('| quest | level | n | win | retreat | wipe | deaths / quest | DD / quest |');
  console.log('|---|---|---|---|---|---|---|---|');
  const tot: Record<string, string[]> = {}, rnd: Record<string, number[]> = {};
  for (const [len, size, levels] of PLAN) for (const L of levels) {
    const out: string[] = []; let d = 0, dd = 0;
    for (let i = 0; i < N; i++) {
      const q = runQuest(len, size, L, 5000 + 100 * L + i);
      out.push(q.outcome); d += q.deaths; dd += q.dd;
      for (const [k, v] of Object.entries(q.rounds)) { (rnd[k] ??= []).push(...v); (rnd[`${k} L${L}`] ??= []).push(...v); }
    }
    (tot[len] ??= []).push(...out);
    const pc = (o: string): string => `${Math.round((100 * out.filter(x => x === o).length) / N)}%`;
    console.log(`| ${len} | ${L} | ${N} | ${pc('win')} | ${pc('retreat')} | ${pc('wipe')} | ${(d / N).toFixed(2)} | ${(dd / N).toFixed(2)} |`);
  }
  for (const [len, out] of Object.entries(tot)) console.log(`${len}: win ${Math.round((100 * out.filter(x => x === 'win').length) / out.length)}%`);
  const mean = (a: number[]): string => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(`rounds per fight: ${Object.entries(rnd).filter(([k]) => !k.includes(' ')).map(([k, v]) => `${k} ${mean(v)}`).join(', ')}`);
  console.log(`by squad level: ${Object.entries(rnd).filter(([k]) => k.includes(' ')).sort().map(([k, v]) => `${k} ${mean(v)} (n ${v.length})`).join(', ')}`);
  console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
