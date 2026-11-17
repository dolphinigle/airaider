// E-0368 (copied from E-0363, mean rungs added): one line per game from a bench run's dump and text (raw/<label>-<seeds>-<weeks>.json / .txt):
//   rungs at 60 / 120 / 240, Morale-walled (all mercs, fighters) from the text, mean Morale at 60 / 120, hard's shown odds wk 41-60,
//   gold at 60 / 120, deaths, thralls/masters at 60 / 120, weeks with thralls unhandled (thralls > masters x 4), goods decayed over
//   goods made (wk 1-60, 61-120), home WP made wk 1-60, ration weeks out (wood, linen) from the text, quests won.
//   node sum.mjs raw/r1-2-60 raw/r1-1-120 ...
import { readFileSync } from 'node:fs';
const pct = x => `${Math.round(100 * x)}%`;
for (const base of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(`${base}.json`, 'utf8')), txt = readFileSync(`${base}.txt`, 'utf8');
  const walled = [...txt.matchAll(/Morale-walled (\d+)% of mercs \(fighters (\d+)%\)/g)].map(m => `${m[1]}/${m[2]}%`);
  const out = [...txt.matchAll(/weeks out: vegetables [\d.]+, water [\d.]+, wood ([\d.]+), linen ([\d.]+)/g)].map(m => `${m[1]}/${m[2]}`);
  const wonQ = [...txt.matchAll(/quests won (\d+)\/(\d+)/g)].map(m => `${m[1]}/${m[2]}`);
  const agg = { r60: [], r120: [], r240: [], mo60: [], mo120: [], w: [], hard: [], g60: [], g120: [], d: 0, unh: 0, th60: [], th120: [], hw: [], wood: [], home: [] };
  const med = xs => { const s = xs.filter(x => x != null && !Number.isNaN(x)).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : '-'; };
  runs.forEach((r, i) => {
    const at = n => r.weeks.find(w => w.w === n);
    const band = (a, b) => { const ws = r.weeks.filter(w => w.w >= a && w.w <= b); const d = ws.reduce((x, w) => x + (w.dw ?? 0), 0), m = ws.reduce((x, w) => x + (w.hw ?? 0), 0); return ws.length && m ? pct(d / m) : '-'; };
    const hard = r.weeks.filter(w => w.w >= 41 && w.w <= 60 && w.o?.hard != null).map(w => w.o.hard);
    const unh = r.weeks.filter(w => w.mp && w.mp[4] > w.mp[5] * 4).length;
    const tm = n => (at(n)?.mp ? `${at(n).mp[4]}/${at(n).mp[5]}` : '-');
    const hw60 = r.weeks.filter(w => w.w <= 60).reduce((a, w) => a + (w.hw ?? 0), 0);
    const last = r.weeks.at(-1).w;
    const hm = r.weeks.reduce((a, w) => a + (w.hm ?? 0), 0), bm = r.weeks.reduce((a, w) => a + (w.bm ?? 0), 0), home = hm + bm > 0 ? pct(hm / (hm + bm)) : '-'; // E-0363 (D-0916)
    const A = agg; A.r60.push(at(60)?.r); A.r120.push(at(120)?.r); A.r240.push(at(240)?.r); A.mo60.push(at(60)?.mo); A.mo120.push(at(120)?.mo); A.w.push(Number((walled[i] ?? '').split('/')[0])); if (hard.length) A.hard.push(hard.reduce((a, x) => a + x, 0) / hard.length);
    A.g60.push(at(60)?.gold); A.g120.push(at(120)?.gold); A.d += r.deaths.length; A.unh += unh; A.th60.push(at(60)?.mp?.[4]); A.th120.push(at(120)?.mp?.[4]); A.hw.push(hw60); A.home.push(hm + bm > 0 ? hm / (hm + bm) : null); A.wood.push(Number((out[i] ?? '').split('/')[0]));
    console.log(`${base.split('/').pop()} s${r.seed}: rungs ${at(60)?.r ?? '-'}/${at(120)?.r ?? '-'}${last >= 240 ? `/${at(240)?.r}` : ''} · walled ${walled[i] ?? '-'} · Morale ${at(60)?.mo ?? '-'}/${at(120)?.mo ?? '-'} · hard41-60 ${hard.length ? pct(hard.reduce((a, x) => a + x, 0) / hard.length) : '-'} · gold ${at(60)?.gold ?? '-'}/${at(120)?.gold ?? '-'} · deaths ${r.deaths.length} · thralls/masters ${tm(60)} ${tm(120)} · unhandled ${unh} wk · decay/made ${band(1, 60)} ${band(61, 120)} · homeWP60 ${Math.round(hw60)} · out wood/linen ${out[i] ?? '-'} · won ${wonQ.length === runs.length ? wonQ[i] : '-'} · Morale goods home ${home} (${Math.round(hm)} made / ${Math.round(bm)} bought WP)`);
  });
  if (runs.length > 1) { const A = agg, mean = xs => (xs.length ? Math.round(xs.reduce((a, x) => a + x, 0) / xs.length) : '-'); console.log(`${base.split("/").pop()} MEDIAN of ${runs.length}: rungs ${med(A.r60)}/${med(A.r120)} (mean ${mean(A.r60.filter(x => x != null))}/${mean(A.r120.filter(x => x != null))})${med(A.r240) !== '-' ? '/' + med(A.r240) : ''} · walled mean ${mean(A.w)}% · Morale ${med(A.mo60)}/${med(A.mo120)} · hard41-60 mean ${Math.round(100 * A.hard.reduce((a, x) => a + x, 0) / Math.max(1, A.hard.length))}% · gold ${med(A.g60)}/${med(A.g120)} · deaths ${A.d} · thralls ${med(A.th60)}/${med(A.th120)} · unhandled ${A.unh} wk · homeWP60 ${Math.round(med(A.hw))} · wood out ${med(A.wood)} · Morale goods home ${med(A.home) === '-' ? '-' : pct(med(A.home))}`); }
}
