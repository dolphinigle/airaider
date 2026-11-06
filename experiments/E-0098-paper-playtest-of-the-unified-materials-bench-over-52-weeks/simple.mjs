// E-0098 addendum: the KISS bench (designer 2026-11-06): one element per Material (amount 1-3), requests of 1-2 elements, exact sums, up to 3 picks.
let seed = 99; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const E = 6, STARW = [15, 30, 30, 18, 7];
const pickW = (w) => { let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
const mat = () => ({ e: Math.floor(rnd() * E), a: 1 + Math.floor(rnd() * 3), s: 1 + pickW(STARW) });
function orderFrom(pool) { // 1-2 elements, built from 2-3 materials of the pool, regenerate if 3 elements
  for (;;) { const k = 2 + Math.floor(rnd() * 2); const t = new Array(E).fill(0); for (let i = 0; i < k; i++) { const m = pool(); t[m.e] += m.a; } if (t.filter(Boolean).length <= 2) return t; }
}
function exactSets(st, t, picks) {
  const out = []; const n = st.length;
  const rec = (s, c, sum) => { if (c.length && sum.every((x, e) => x === t[e])) out.push(c.slice()); if (c.length === picks) return; for (let i = s; i < n; i++) { if (sum[st[i].e] + st[i].a > t[st[i].e]) continue; sum[st[i].e] += st[i].a; c.push(i); rec(i + 1, c, sum); c.pop(); sum[st[i].e] -= st[i].a; } };
  rec(0, [], new Array(E).fill(0)); return out;
}
const N = 3000;
console.log('stock | random order exact% | stock-built exact sets avg | weeks with >=1 of 4 (3 random + 1 stock-built) fillable | avg fillable orders/wk | star spread among sets (best-worst, orders with >=2 sets) | best set is not the first found %');
for (const picks of [3]) for (const n of [8, 12, 16, 20, 24]) {
  let r1 = 0, sbSets = 0, anyW = 0, fillSum = 0, spread = 0, spreadN = 0, multi = 0, multiN = 0;
  for (let i = 0; i < N; i++) {
    const st = Array.from({ length: n }, mat);
    let fill = 0;
    for (let o = 0; o < 4; o++) {
      const t = o === 0 ? orderFrom(() => st[Math.floor(rnd() * n)]) : orderFrom(mat);
      const sets = exactSets(st, t, picks);
      if (o > 0 && sets.length) r1++; if (o === 0) sbSets += sets.length;
      if (sets.length) fill++;
      if (sets.length >= 2) { const avgs = sets.map((c) => c.reduce((a, j) => a + st[j].s, 0) / c.length); spread += Math.max(...avgs) - Math.min(...avgs); spreadN++; }
    }
    if (fill) anyW++; fillSum += fill;
  }
  console.log(`${n} | ${(100 * r1 / (3 * N)).toFixed(0)}% | ${(sbSets / N).toFixed(1)} | ${(100 * anyW / N).toFixed(0)}% | ${(fillSum / N).toFixed(2)} | ${(spread / Math.max(spreadN, 1)).toFixed(2)} (${(100 * spreadN / (4 * N)).toFixed(0)}% of orders have 2+ sets) |`);
}
