// E-0183 (copied from E-0180): the pressure targets by 30-week band from the bench dumps (D-0524 fields). `node summarize.mjs <tag>`.
// Seeds 1-8 for weeks 1-120 (seeds 1-3 from the 240-week file), seeds 1-3 for weeks 121-240.
import { readFileSync, existsSync } from 'node:fs';
const dir = new URL('./raw/', import.meta.url).pathname;
const tag = process.argv[2] ?? 'base';
const load = f => existsSync(dir + f) ? JSON.parse(readFileSync(dir + f, 'utf8')) : [];
const runs = [...load(`${tag}-s1-3x240.json`), ...load(`${tag}-s4-8x120.json`)].sort((a, b) => a.seed - b.seed);
const BASE_RUNGS = { 1: 40, 2: 43, 3: 42, 4: 36, 5: 46, 6: 44, 7: 38, 8: 49 }; // E-0177 r3 (the post-world-level baseline)
const pct = x => Number.isFinite(x) ? `${Math.round(x * 100)}%` : '-';
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
const sum = xs => xs.reduce((a, b) => a + b, 0);
const maxW = Math.max(...runs.map(r => r.weeks.length));
const out = [];
out.push(`E-0183 ${tag}: seeds ${runs.map(r => `${r.seed}x${r.weeks.length}`).join(' ')}`);
out.push('band     n   gate(25-40)  fWalled(<50)  needHands  hungry>12(0)  wage/pay(25-30 late)  gold>2000  idle>2000(<5 late)  goalShortGold(>60 wk13-120)  deaths/100wk');
for (let a = 0; a < maxW; a += 30) {
  const ws = runs.flatMap(r => r.weeks.slice(a, a + 30));
  const deaths = sum(runs.filter(r => r.weeks.length > a).map(r => r.deaths.filter(w => w > a && w <= a + 30).length));
  const idle = ws.filter(w => w.gold > 2000 && w.gl !== 3).length;
  const span = ws.filter(w => w.w >= 13);
  out.push([`${a + 1}-${a + 30}`.padEnd(8), String(ws.length).padStart(3),
    pct(mean(ws.map(w => w.at))).padStart(11), pct(mean(ws.map(w => w.fw))).padStart(13),
    pct(sum(ws.map(w => w.nh)) / Math.max(1, sum(ws.map(w => w.h)))).padStart(10),
    String(sum(ws.filter(w => w.w > 12).map(w => w.hu))).padStart(13),
    pct(sum(ws.map(w => w.wg)) / Math.max(1, sum(ws.map(w => w.g)))).padStart(21),
    pct(ws.filter(w => w.gold > 2000).length / ws.length).padStart(10),
    pct(idle / ws.length).padStart(19),
    pct(span.filter(w => w.gl === 3).length / Math.max(1, span.length)).padStart(28),
    (Math.round(deaths / ws.length * 1000) / 10).toString().padStart(13)].join(' '));
}
const late = runs.flatMap(r => r.weeks.filter(w => w.w > 120));
out.push(`after week 120 (seeds ${runs.filter(r => r.weeks.length > 120).map(r => r.seed).join(',')}): gold>2000 ${pct(late.filter(w => w.gold > 2000).length / Math.max(1, late.length))} · idle (>2000, goal not short of gold) ${pct(late.filter(w => w.gold > 2000 && w.gl !== 3).length / Math.max(1, late.length))} · wages/quest pay ${pct(sum(late.map(w => w.wg)) / Math.max(1, sum(late.map(w => w.g))))} · hungry merc-weeks ${sum(late.map(w => w.hu))}`);
out.push('seed  rungs@120 (vs E-0177 r3)  firstRung(2-4)  starters@120  goalShortGold wk13-120  fWalled wk1-120  deaths/100wk  hungry>12');
for (const r of runs) {
  const w120 = r.weeks.find(w => w.w === 120) ?? r.weeks.at(-1);
  const first = r.weeks.find(w => w.r >= 1)?.w ?? '-';
  const span = r.weeks.filter(w => w.w >= 13 && w.w <= 120), early = r.weeks.filter(w => w.w <= 120);
  out.push([String(r.seed).padEnd(5), `${w120.r} (${pct(w120.r / BASE_RUNGS[r.seed])})`.padStart(14), String(first).padStart(25), `${w120.st}/3`.padStart(13),
    pct(span.filter(w => w.gl === 3).length / Math.max(1, span.length)).padStart(23), pct(mean(early.map(w => w.fw))).padStart(16),
    (Math.round(r.deaths.length / r.weeks.length * 1000) / 10).toString().padStart(13), String(sum(r.weeks.filter(w => w.w > 12).map(w => w.hu))).padStart(10)].join(' '));
}
const w120s = runs.map(r => r.weeks.find(w => w.w === 120) ?? r.weeks.at(-1));
const firstOk = runs.filter(r => { const f = r.weeks.find(w => w.r >= 1)?.w; return f >= 2 && f <= 4; }).length;
const deathRate = sum(runs.map(r => r.deaths.filter(w => w <= 120).length)) / sum(runs.map(r => Math.min(120, r.weeks.length))) * 100;
out.push(`lines: rungs within 10% ${runs.filter(r => Math.abs(w120s[runs.indexOf(r)].r / BASE_RUNGS[r.seed] - 1) <= 0.1).length}/8 · first rung wk 2-4 ${firstOk}/8 (>=6) · starters alive at 120 ${sum(w120s.map(w => w.st))}/24 (>=14) · deaths wk 1-120 ${Math.round(deathRate * 10) / 10}/100wk (<=2.5) · goal short of gold >60% of wk 13-120 on ${runs.filter(r => { const s = r.weeks.filter(w => w.w >= 13 && w.w <= 120); return s.filter(w => w.gl === 3).length > 0.6 * s.length; }).length}/8 seeds`);
console.log(out.join('\n'));
