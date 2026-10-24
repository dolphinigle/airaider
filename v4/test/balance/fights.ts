// Fight bench: a fresh skirmish squad (generateSquad) plays a chain of fights with no HP back (the Medium line: hallway, hallway,
// room; or a single kind), the decent-player fight policy (src/cli/policy.ts fightPick) on every turn. Usage:
//   npx tsx test/balance/fights.ts [--n 40] [--levels 1,3,5] [--size 4] [--chain hallway,hallway,room]
import './set';
import { choices, newGame, step } from '../../src/engine/index';
import { fightPick } from '../../src/cli/policy';
import type { FightKind, GameState } from '../../src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1]! : d; };
const N = Number(arg('n', '40')), LEVELS = arg('levels', '1,3,5').split(',').map(Number), SIZE = Number(arg('size', '4')) as 3 | 4;
const CHAIN = arg('chain', 'hallway,hallway,room').split(',') as FightKind[];

interface Row { rounds: number; result: string; hpLost: number; dd: number; deaths: number; foeFirst: boolean; stress: number }
const rows: Record<string, Row[]> = {};
const t0 = Date.now();
for (const L of LEVELS) for (let i = 0; i < N; i++) {
  let s: GameState = newGame({ seed: 1000 * L + i, mode: 'skirmish', level: L, size: SIZE, kind: CHAIN[0] });
  for (let j = 0; j < CHAIN.length; j++) {
    if (j > 0) {
      const r = step(s, { t: 'newFight', kind: CHAIN[j] });
      s = r.state;
    }
    const key = `L${L} #${j + 1} ${CHAIN[j]}`;
    const mercs0 = Object.values(s.fight!.units).filter(u => u.side === 'merc' && !u.dead);
    const hp0 = mercs0.reduce((a, u) => a + u.hp, 0), max = mercs0.reduce((a, u) => a + u.maxHp, 0), st0 = mercs0.reduce((a, u) => a + u.stress, 0);
    let dd = 0, deaths = 0, foeFirst = false, guard = 0;
    // the opening order may already be in the start events; read the queue the fight holds now
    const firstRound = s.fight!.round === 1;
    if (firstRound) foeFirst = false;
    while (s.screen === 'fight' && !s.fight!.result && ++guard < 2000) {
      const cs = choices(s);
      const c = fightPick(s, cs)!;
      const r = step(s, c.cmd);
      for (const e of r.events) {
        if (e.t === 'deathsDoor') dd++;
        if (e.t === 'death' && s.fight!.units[e.unit]?.side === 'merc') deaths++;
      }
      s = r.state;
    }
    const f = s.fight!, mercs = Object.values(f.units).filter(u => u.side === 'merc');
    const hp1 = mercs.filter(u => !u.dead).reduce((a, u) => a + u.hp, 0), st1 = mercs.filter(u => !u.dead).reduce((a, u) => a + u.stress, 0);
    (rows[key] ??= []).push({ rounds: f.round, result: f.result ?? 'none', hpLost: (hp0 - hp1) / max, dd, deaths, foeFirst, stress: (st1 - st0) / mercs0.length });
    if (f.result !== 'win') break;
  }
}
const mean = (a: number[]): number => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
console.log(`size ${SIZE}, chain ${CHAIN.join(' → ')}, ${N} squads per level`);
console.log('| fight | n | win | retreat | loss | rounds | HP lost (share of squad max) | DD / fight | deaths / fight | stress / merc |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const [k, r] of Object.entries(rows)) {
  const n = r.length, w = r.filter(x => x.result === 'win').length, rt = r.filter(x => x.result === 'retreat').length;
  console.log(`| ${k} | ${n} | ${Math.round((100 * w) / n)}% | ${Math.round((100 * rt) / n)}% | ${Math.round((100 * (n - w - rt)) / n)}% | ${mean(r.map(x => x.rounds)).toFixed(1)} | ${Math.round(100 * mean(r.map(x => x.hpLost)))}% | ${mean(r.map(x => x.dd)).toFixed(2)} | ${mean(r.map(x => x.deaths)).toFixed(2)} | ${mean(r.map(x => x.stress)).toFixed(1)} |`);
}
console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
