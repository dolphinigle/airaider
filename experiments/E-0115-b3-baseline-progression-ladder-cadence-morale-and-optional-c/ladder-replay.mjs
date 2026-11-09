import { readFileSync } from 'node:fs';
const files = process.argv.slice(2);
const runs = files.flatMap(f => JSON.parse(readFileSync(f)).map(r => ({ f, seed: r.seed, held: r.diag.prestige, rungsAt: r.diag.rungsAt })));
const at = (L, k) => k === 0 ? L.first : Math.max(1, Math.round(L.first + L.linear * k + L.quad * k * k + L.afterFirst));
function sched(L, held) { let k = 0, mx = 0; return held.map(h => { mx = Math.max(mx, h); while (at(L, k) <= mx && k < 500) k++; return k; }); }
const med = xs => { const a = [...xs].sort((a, b) => a - b); return a[Math.floor((a.length - 1) / 2)]; };
function metrics(ra, W) {
  ra = ra.slice(0, W);
  let multi = 0, prev = 0; const pay = [];
  ra.forEach((x, w) => { const d = x - prev; if (d >= 2) multi += d; if (d > 0) pay.push(w + 1); prev = x; });
  const first = pay[0] ?? null; let lng = 0;
  for (let i = 1; i < pay.length; i++) lng = Math.max(lng, pay[i] - pay[i - 1] - 1);
  lng = Math.max(lng, W - (pay.at(-1) ?? W));
  const late = ra[W - 1] - ra[Math.floor(W / 2) - 1];
  const weeksWithRung = pay.length;
  return { first, total: ra[W - 1], multi: multi / Math.max(1, ra[W - 1]), lng, lateWpr: (W / 2) / Math.max(1, late), weeksWithRung };
}
const base = { first: 32, linear: 11, quad: 0.5, afterFirst: 16 };
// verify
let ok = 0; for (const r of runs) { const s = sched(base, r.held); if (s.every((x, i) => x === r.rungsAt[i])) ok++; }
console.log('reproduced', ok, 'of', runs.length);
const W = Number(process.env.W ?? 120);
const variants = JSON.parse(process.env.V ?? '[]');
for (const v of [base, ...variants]) {
  const L = { ...base, ...v };
  const ms = runs.map(r => metrics(sched(L, r.held), W));
  console.log(JSON.stringify(v), 'first', ms.map(m => m.first).join(' '), '| total med', med(ms.map(m => m.total)), `(${Math.min(...ms.map(m => m.total))}-${Math.max(...ms.map(m => m.total))})`, '| multi med', Math.round(100 * med(ms.map(m => m.multi))) + '%', '| longest no-rung med', med(ms.map(m => m.lng)), 'max', Math.max(...ms.map(m => m.lng)), '| wk/rung 2nd half med', med(ms.map(m => m.lateWpr)).toFixed(1), '| weeks with a rung med', med(ms.map(m => m.weeksWithRung)));
}
// lump stats
const ups = runs.flatMap(r => r.held.slice(0, W).map((h, i) => i ? h - r.held[i - 1] : 0).filter(d => d > 0));
console.log('weekly held rises: n', ups.length, 'median', med(ups), 'p75', [...ups].sort((a,b)=>a-b)[Math.floor(ups.length*0.75)], 'p90', [...ups].sort((a,b)=>a-b)[Math.floor(ups.length*0.9)]);
// queued: at most one rung paid a week (what a one-a-week rule would show)
{
  const ms = runs.map(r => { const s = sched(base, r.held); let paid = 0; const q = s.map(x => { if (x > paid) paid++; return paid; }); return metrics(q, W); });
  console.log('one rung a week (queued): total med', med(ms.map(m => m.total)), '| longest no-rung med', med(ms.map(m => m.lng)), 'max', Math.max(...ms.map(m => m.lng)), '| weeks with a rung med', med(ms.map(m => m.weeksWithRung)));
}
