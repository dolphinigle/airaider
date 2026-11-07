// board odds by difficulty for variant quest params, on healthy best squads at snapshot weeks
import { playSeed } from '/home/irvan/airaider-night/v5/src/cli/bench';
import { makeBoard } from '/home/irvan/airaider-night/v5/src/engine/quest/board';
import { bestSquad } from '/home/irvan/airaider-night/v5/src/cli/policy';
import { maxHp } from '/home/irvan/airaider-night/v5/src/engine/roster';
import { seedRng } from '/home/irvan/airaider-night/v5/src/engine/rng';
import { P } from '/home/irvan/airaider-night/v5/src/engine/params';
const seeds = (process.argv[2] ?? '1,2').split(',').map(Number), weeks = (process.argv[3] ?? '15,40').split(',').map(Number), n = Number(process.argv[4] ?? 10);
const variants: Record<string, any>[] = JSON.parse(process.argv[5] ?? '[{}]');
const base = JSON.parse(JSON.stringify({ lo: P.quest.levelOffset, th: P.quest.difficultyThreat, form: P.fight.formSpread }));
const snaps: any[] = [];
for (const seed of seeds) for (const w of weeks) snaps.push({ seed, w });
// replay each snapshot separately (playSeed is deterministic)
const states: { seed: number; w: number; s: any }[] = [];
for (const { seed, w } of snaps) { const r = playSeed(seed, w); states.push({ seed, w, s: r.final }); }
for (const v of variants) {
  P.quest.levelOffset = { ...base.lo, ...(v.lo ?? {}) }; P.quest.difficultyThreat = { ...base.th, ...(v.th ?? {}) }; P.fight.formSpread = v.form ?? base.form;
  const byStar: Record<string, number[]> = {}; const acc: Record<string, number[]> = { easy: [], medium: [], hard: [] }, dn: Record<string, number[]> = { easy: [], medium: [], hard: [] };
  for (const { s, w } of states) {
    for (let i = 0; i < n; i++) {
      const c = structuredClone(s); c.rng = seedRng(1000 + i * 17 + w);
      for (const m of c.roster.mercs) { m.injuries = []; m.hp = maxHp(m); }
      const board = makeBoard(c); c.quest.board = board;
      for (const q of board) { const e = bestSquad(c, q, false); if (e) { (byStar[`${q.difficulty[0]}${q.star}`] ??= []).push(e.win); acc[q.difficulty]!.push(e.win); dn[q.difficulty]!.push(e.downs); } }
    }
  }
  const f = (d: string) => { const a = acc[d]!; const hi = a.filter(x => x >= 0.9).length / a.length, lo = a.filter(x => x < 0.3).length / a.length; return `${d} ${(a.reduce((x, y) => x + y, 0) / a.length * 100).toFixed(0)}% (>=90 ${(hi * 100).toFixed(0)}% <30 ${(lo * 100).toFixed(0)}% downs ${(dn[d]!.reduce((x, y) => x + y, 0) / a.length).toFixed(1)})`; };
  console.log('by star', Object.entries(byStar).sort().map(([k, a]) => `${k}:${(a.reduce((x, y) => x + y, 0) / a.length * 100).toFixed(0)}% n${a.length}`).join(' '));
  console.log(JSON.stringify(v), '=>', f('easy'), '|', f('medium'), '|', f('hard'));
}
