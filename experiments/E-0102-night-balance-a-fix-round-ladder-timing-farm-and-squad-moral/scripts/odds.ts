import { playSeed, applySets } from '/home/irvan/airaider-night/v5/src/cli/bench';
import { HABITS } from '/home/irvan/airaider-night/v5/src/cli/policy';
const [, , seeds = '6', weeks = '45', sets = '', habits = ''] = process.argv;
applySets(sets || undefined);
for (const kv of habits.split(',').filter(Boolean)) { const [k, v] = kv.split('='); (HABITS as any)[k!] = JSON.parse(v!); }
const runs = []; for (let s = 1; s <= Number(seeds); s++) runs.push(playSeed(s, Number(weeks)));
const pct = (x: number) => Math.round(x * 100) + '%';
for (const [label, a, b] of [['1-10', 0, 10], ['11-25', 10, 25], ['26-45', 25, 45], ['46-80', 45, 80]] as [string, number, number][]) {
  const out: string[] = [];
  for (const d of ['easy', 'medium', 'hard'] as const) {
    const os = runs.flatMap(r => r.weeks.slice(a, b).map(w => w.odds[d]).filter(Boolean)) as { win: number; downs: number }[];
    if (!os.length) continue;
    out.push(`${d} ${pct(os.reduce((x, o) => x + o.win, 0) / os.length)} [>=90 ${pct(os.filter(o => o.win >= 0.9).length / os.length)} <30 ${pct(os.filter(o => o.win < 0.3).length / os.length)}]`);
  }
  console.log(`wk ${label}: ${out.join(' | ')}`);
}
for (const sz of [1, 2, 3]) {
  const out: string[] = [];
  for (const d of ['easy', 'medium', 'hard'] as const) {
    const os = runs.flatMap(r => r.weeks.filter(w => w.size === sz).map(w => w.odds[d]).filter(Boolean)) as { win: number; downs: number }[];
    if (os.length) out.push(`${d} ${pct(os.reduce((x, o) => x + o.win, 0) / os.length)} [>=90 ${pct(os.filter(o => o.win >= 0.9).length / os.length)} <30 ${pct(os.filter(o => o.win < 0.3).length / os.length)}] n${os.length}`);
  }
  console.log(`squad ${sz}: ${out.join(' | ')}`);
}
const taken = (d: string) => { const qs = runs.flatMap(r => r.weeks.map(w => w.log.quest).filter(q => q?.difficulty === d)); const w = qs.filter(q => q!.outcome === 'win').length; return `${d} ${qs.length} taken win ${pct(w / Math.max(1, qs.length))}`; };
console.log(['easy', 'medium', 'hard'].map(taken).join(' | '), '| deaths', runs.reduce((a, r) => a + r.deaths, 0));

const gold = runs.map(r => Math.round(r.weeks.reduce((a, w) => a + w.goldIn, 0) / r.weeks.length));
const lv = runs.map(r => { const l = r.weeks.at(-1)!.log; return (l.levelSum / l.mercs).toFixed(1); });
console.log('gold in/wk', gold.join(' '), '| mean level at end', lv.join(' '));
const dq = (d: string) => { const qs = runs.flatMap(r => r.weeks.map(w => w.log.quest).filter(q => q?.difficulty === d)); return { n: qs.length, win: qs.filter(q => q!.outcome === 'win').length, wipe: qs.filter(q => q!.outcome === 'wipe').length, ret: qs.filter(q => q!.outcome === 'retreat').length }; };
console.log(JSON.stringify(['easy','medium','hard'].map(d => [d, dq(d)])));
