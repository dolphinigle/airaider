// E-0097: exact-sum bench fillability and star tension. Pure Monte Carlo, seeded.
// usage: node sim.mjs
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (w) => { let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
const E = 6; // elements (list open; Water may be added)
const STARW = [15, 30, 30, 18, 7];       // stars 1..5
const AMTW1 = [2, 3, 3, 2];              // tier I amount 1..4
const AMTW2 = [3, 3, 2];                 // tier II amount 1..3 per element
function mat(tier) {
  const v = new Array(E).fill(0);
  const e1 = Math.floor(rnd() * E);
  if (tier === 1) v[e1] = 1 + pick(AMTW1);
  else { let e2; do { e2 = Math.floor(rnd() * E); } while (e2 === e1); v[e1] = 1 + pick(AMTW2); v[e2] = 1 + pick(AMTW2); }
  return { v, s: 1 + pick(STARW) };
}
// stock mix: share of tier II
function stock(n, p2) { return Array.from({ length: n }, () => mat(rnd() < p2 ? 2 : 1)); }
function combos(arr, k) { const out = []; const rec = (st, c) => { if (c.length === k) { out.push(c.slice()); return; } for (let i = st; i < arr.length; i++) { c.push(i); rec(i + 1, c); c.pop(); } }; rec(0, []); return out; }
function evalSets(st, target, picks) {
  const best = { 0: -1, 1: -1, 2: -1 }; // best avg star by error<=0,1,2
  for (let k = 1; k <= picks; k++) for (const c of combos(st, k)) {
    const sum = new Array(E).fill(0); let s = 0;
    for (const i of c) { for (let e = 0; e < E; e++) sum[e] += st[i].v[e]; s += st[i].s; }
    let err = 0; for (let e = 0; e < E; e++) err += Math.abs(sum[e] - target[e]);
    if (err <= 2) { const avg = s / c.length; for (const t of [0, 1, 2]) if (err <= t && avg > best[t]) best[t] = avg; }
  }
  return best;
}
// request: sum of `k` random materials from the world distribution (so it is solvable in principle)
function request(p2, k) { const t = new Array(E).fill(0); for (let i = 0; i < k; i++) { const m = mat(rnd() < p2 ? 2 : 1); for (let e = 0; e < E; e++) t[e] += m.v[e]; } return t; }
const N = 4000;
console.log('picks p2 stock | exact% err<=1% err<=2% | tension: err<=1 beats exact by >=0.5 star (of exact-fillable) | mean best exact star');
for (const [picks, p2, reqK] of [[3, 0, 3], [3, 0.3, 3], [3, 0.6, 3], [2, 0, 2], [4, 0.3, 4]]) {
  for (const n of [6, 8, 10, 14, 20]) {
    let ex = 0, e1 = 0, e2 = 0, ten = 0, exN = 0, starSum = 0;
    for (let i = 0; i < N; i++) {
      const st = stock(n, p2), tg = request(p2, reqK), b = evalSets(st, tg, picks);
      if (b[0] >= 0) { ex++; exN++; starSum += b[0]; if (b[1] >= b[0] + 0.5) ten++; }
      if (b[1] >= 0) e1++; if (b[2] >= 0) e2++;
    }
    console.log(`${picks} ${p2} ${String(n).padStart(2)} | ${(100 * ex / N).toFixed(0).padStart(3)} ${(100 * e1 / N).toFixed(0).padStart(3)} ${(100 * e2 / N).toFixed(0).padStart(3)} | ${(100 * ten / Math.max(exN, 1)).toFixed(0).padStart(3)}% | ${(starSum / Math.max(exN, 1)).toFixed(2)}`);
  }
}
