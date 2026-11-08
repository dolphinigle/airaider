// E-0115 (B3): progression and optional-content summary from b3-bench.ts DIAG_OUT json (or E-0107/E-0113 diag json where noted).
// node b3.mjs normal.json [ignore.json]
import { readFileSync } from 'node:fs';
const [nf, igf] = process.argv.slice(2);
const N = JSON.parse(readFileSync(nf)), I = igf ? JSON.parse(readFileSync(igf)) : null;
const med = xs => { const a = xs.filter(x => x != null && !Number.isNaN(x)).sort((a, b) => a - b); return a.length ? a[Math.floor((a.length - 1) / 2)] : null; };
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const f1 = x => x == null ? '-' : (Math.round(x * 10) / 10).toString();
const pc = x => x == null ? '-' : Math.round(100 * x) + '%';
const firstWeek = (ra, r) => { const i = ra.findIndex(x => x >= r); return i < 0 ? null : i + 1; };
const W = N[0].weeks;
console.log(`seeds ${N.map(r => r.seed).join(',')} x ${W} weeks`);
// (a) Morale and levels
if (N[0].diag.weekly) {
  console.log('\n(a) Morale (mercs): mean Morale by window, Morale-walled share of mercs, mean level / Morale level');
  const win = (r, a, b, k) => r.diag.weekly.filter(x => x.w >= a && x.w <= b);
  for (const r of N) {
    const wk = (a, b) => win(r, a, b), mo = (a, b) => mean(wk(a, b).map(x => x.mo)), wl = (a, b) => mean(wk(a, b).map(x => x.walled / Math.max(1, x.mercs)));
    const row = w => { const x = r.diag.weekly[w - 1]; return x ? `${f1(x.lv)}/${f1(x.mlv)}` : '-'; };
    const hw = r.diag.weekly.filter(x => x.w >= 9 && x.w <= 12).reduce((a, x) => a + x.hungry, 0);
    console.log(`  seed ${r.seed}: Mo wk1-8 ${f1(mo(1, 8))} wk9-11 ${f1(mo(9, 11))} (min merc ${f1(Math.min(...wk(9, 11).map(x => x.moMin)))}) wk12-24 ${f1(mo(12, 24))} wk25-60 ${f1(mo(25, 60))} wk61-120 ${f1(mo(61, 120))} | walled wk9-24 ${pc(wl(9, 24))} wk25-120 ${pc(wl(25, 120))} | hungry merc-wk 9-12 ${hw} | lv/MoLv wk12 ${row(12)} wk30 ${row(30)} wk60 ${row(60)} wk120 ${row(120)} | left ${r.left}`);
  }
  const all = (a, b, f) => med(N.map(r => mean(r.diag.weekly.filter(x => x.w >= a && x.w <= b).map(f))));
  console.log(`  median: Mo wk9-11 ${f1(all(9, 11, x => x.mo))}, wk12-24 ${f1(all(12, 24, x => x.mo))}; walled wk9-24 ${pc(all(9, 24, x => x.walled / Math.max(1, x.mercs)))}, wk25-120 ${pc(all(25, 120, x => x.walled / Math.max(1, x.mercs)))}`);
}
// (b) ladder
console.log('\n(b) ladder: first rung, rungs by wk 30/60/90/W, share of rungs paid in weeks paying 2+, longest run with no rung (after the first), weeks with a rung');
const lad = r => { const ra = r.diag.rungsAt; let prev = 0, multi = 0; const pay = []; ra.forEach((x, w) => { if (x - prev >= 2) multi += x - prev; if (x > prev) pay.push(w + 1); prev = x; });
  let g = 0; for (let i = 1; i < pay.length; i++) g = Math.max(g, pay[i] - pay[i - 1] - 1); g = Math.max(g, ra.length - (pay.at(-1) ?? ra.length));
  return { first: pay[0], r30: ra[29], r60: ra[59], r90: ra[89], end: ra.at(-1), multi: multi / Math.max(1, ra.at(-1)), gap: g, weeks: pay.length }; };
for (const [nm, R] of [['normal', N], ['ignore', I]].filter(x => x[1])) {
  const L = R.map(lad);
  console.log(`  ${nm}: first ${L.map(x => x.first).join(' ')} | by 30 ${L.map(x => x.r30).join(' ')} | by 60 ${L.map(x => x.r60).join(' ')} | by end ${L.map(x => x.end).join(' ')} (median ${med(L.map(x => x.end))}) | multi ${L.map(x => pc(x.multi)).join(' ')} | longest gap ${L.map(x => x.gap).join(' ')} | weeks with a rung ${med(L.map(x => x.weeks))}`);
}
if (I) {
  console.log('\n(c) BT-011: week each rung is first paid, median over seeds, normal / ignore, and the median of ignore/normal by seed');
  const rows = [];
  for (const R0 of [5, 10, 15, 20, 25, 30, 35, 40]) {
    const rat = N.map((n, i) => { const a = firstWeek(n.diag.rungsAt, R0), b = firstWeek(I[i].diag.rungsAt, R0); return a && b ? b / a : a && !b ? 9 : null; });
    rows.push(`  rung ${R0}: ${med(N.map(n => firstWeek(n.diag.rungsAt, R0))) ?? '-'} / ${med(I.map(n => firstWeek(n.diag.rungsAt, R0))) ?? '-'} · ratio median ${f1(med(rat))} (${rat.map(x => x == null ? '-' : x === 9 ? 'never' : f1(x)).join(' ')})`);
  }
  console.log(rows.join('\n'));
  const reach = N.map((n, i) => { const top = n.diag.rungsAt.at(-1), b = firstWeek(I[i].diag.rungsAt, top); return b ? `${top}@${b}` : `${top}:no(${I[i].diag.rungsAt.at(-1)})`; });
  console.log(`  normal's top rung by the end, reached by ignore at week: ${reach.join(' ')}`);
}
// (d) pens and forge
console.log('\n(d) pens and forge');
for (const r of N) {
  const wkly = r.diag.weekly ?? [], yard = r.diag.built?.["Captives' Yard"];
  const after = yard ? wkly.filter(x => x.w > yard) : [];
  const held = after.filter(x => x.pens > 0).length;
  const fo = r.diag.forges ?? [];
  const relic1 = r.diag.relicsOwned.findIndex(x => x > 0) + 1;
  console.log(`  seed ${r.seed}: CQ wk ${r.diag.built?.['Captive Quarters'] ?? '-'} Yard wk ${yard ?? '-'} Pit wk ${r.diag.built?.['Training Pit'] ?? '-'} Smithy wk ${r.diag.built?.Smithy ?? '-'} | weeks ending with captives in the pens ${held}/${after.length} (mean held ${f1(mean(after.map(x => x.pens)))}) | Pit XP ${r.pens.xp} | sold ${r.pens.sold} buyer ${r.pens.buyer} upgraded ${r.pens.upgraded} bought ${r.pens.bought} | thralls end ${wkly.at(-1)?.thralls ?? '-'} | forges ${r.forged} first ${r.firstForge ?? '-'} (held ${fo.map(x => x.held).join(',')}; skill-threshold ${fo.map(x => x.level - x.threshold).join(',')}) | first relic owned wk ${relic1 || '-'}`);
}
// (e) idle, unstaffed, deaths, quests
console.log('\n(e) idle mercs, never-staffed buildings, deaths, quests');
const idle = N.map(r => mean(r.diag.idle.map(x => x.mercs)));
console.log(`  idle mercs at End week, mean by seed: ${idle.map(f1).join(' ')}`);
const un = {}; for (const r of N) for (const [b, u] of Object.entries(r.diag.unstaffed)) { const x = (un[b] ??= { built: 0, empty: 0 }); x.built += u.built; x.empty += u.empty; }
console.log(`  unstaffed share of built weeks (>=40%): ${Object.entries(un).filter(([, u]) => u.built >= 40 && u.empty / u.built >= 0.4).sort((a, b) => b[1].empty / b[1].built - a[1].empty / a[1].built).map(([b, u]) => `${b} ${pc(u.empty / u.built)}`).join(', ')}`);
console.log(`  deaths by seed ${N.map(r => r.deaths).join(' ')} (per 100 weeks ${f1(100 * mean(N.map(r => r.deaths)) / W)})`);
const q = N.flatMap(r => r.diag.quests);
for (const [a, b] of [[1, 30], [31, 60], [61, 90], [91, 120], [121, 240]]) {
  const qs = q.filter(x => x.week >= a && x.week <= b); if (!qs.length) continue;
  const by = d => { const x = qs.filter(y => y.diff === d); return `${d} ${pc(x.length / qs.length)} won ${pc(x.filter(y => y.result === 'win').length / Math.max(1, x.length))}`; };
  console.log(`  wk ${a}-${b}: ${qs.length} quests · ${['easy', 'medium', 'hard'].map(by).join(' · ')} · deaths ${qs.reduce((s, x) => s + x.deaths, 0)}`);
}
