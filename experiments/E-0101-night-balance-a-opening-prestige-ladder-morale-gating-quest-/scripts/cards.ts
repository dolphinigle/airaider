import { playSeed } from '/home/irvan/airaider-night/v5/src/cli/bench';
import { maxHp } from '/home/irvan/airaider-night/v5/src/engine/roster';
import { seedRng } from '/home/irvan/airaider-night/v5/src/engine/rng';
import { makeBoard } from '/home/irvan/airaider-night/v5/src/engine/quest/board';
import { bestSquad } from '/home/irvan/airaider-night/v5/src/cli/policy';
const seed = Number(process.argv[2] ?? 1), weeks = Number(process.argv[3] ?? 50), n = Number(process.argv[4] ?? 12);
const r = playSeed(seed, weeks);
const s = r.final; import('/home/irvan/airaider-night/v5/src/engine/index').then(() => 0); for (const m of s.roster.mercs) { m.injuries = []; m.hp = maxHp(m); }
console.log('week', s.week, 'mercs', s.roster.mercs.map(m => m.level + (m.battle.length ? 'F' : '')).join(','));
const rows: Record<string, number[]> = { easy: [], medium: [], hard: [] };
for (let i = 0; i < n; i++) {
  const c = structuredClone(s); c.rng = seedRng(1000 + i * 17);
  const board = makeBoard(c);
  c.quest.board = board;
  const line: string[] = [];
  for (const q of board) {
    const e = bestSquad(c, q, false);
    rows[q.difficulty]!.push(e?.win ?? -1);
    line.push(`${q.difficulty[0]}L${q.level} ${q.family} [${q.mods.join('+')}] sz${q.size} f${q.nodes.filter(x => x.kind === 'fight').map(x => (x as any).foes).join('/')} win ${e ? Math.round(e.win * 100) : '-'} dn ${e ? e.downs.toFixed(1) : '-'}`);
  }
  console.log(line.join(' | '));
}
for (const d of ['easy', 'medium', 'hard']) { const a = rows[d]!.filter(x => x >= 0); console.log(d, 'mean', (a.reduce((x, y) => x + y, 0) / a.length * 100).toFixed(0), 'sorted', a.map(x => Math.round(x * 100)).sort((x, y) => x - y).join(' ')); }
