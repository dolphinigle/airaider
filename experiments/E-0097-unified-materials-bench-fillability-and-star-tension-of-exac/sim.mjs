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

// ---- Mode B: requests built from the player's own stock (fill-path check, D-0395) ----
function evalAll(st, target, picks) {
  let exactN = 0, bestEx = -1, bestE1 = -1;
  for (let k = 1; k <= picks; k++) for (const c of combos(st, k)) {
    const sum = new Array(E).fill(0); let s = 0;
    for (const i of c) { for (let e = 0; e < E; e++) sum[e] += st[i].v[e]; s += st[i].s; }
    let err = 0; for (let e = 0; e < E; e++) err += Math.abs(sum[e] - target[e]);
    const avg = s / c.length;
    if (err === 0) { exactN++; if (avg > bestEx) bestEx = avg; }
    if (err <= 1 && avg > bestE1) bestE1 = avg;
  }
  return { exactN, bestEx, bestE1 };
}
console.log('\nMode B: request built from a random 2-3 pick subset of the stock (guaranteed fill)');
console.log('picks p2 stock | avg exact sets | 1 exact set only | gen set is best-star | err<=1 beats best exact by >=0.5 | best exact ★ (gen avg ★)');
for (const [picks, p2] of [[3, 0], [3, 0.3], [3, 0.6]]) {
  for (const n of [8, 12, 16, 24]) {
    let sets = 0, one = 0, genBest = 0, ten = 0, bs = 0, gs = 0;
    for (let i = 0; i < N; i++) {
      const st = stock(n, p2);
      const k = 2 + Math.floor(rnd() * (picks - 1));
      const idx = new Set(); while (idx.size < k) idx.add(Math.floor(rnd() * n));
      const tg = new Array(E).fill(0); let gsum = 0;
      for (const j of idx) { for (let e = 0; e < E; e++) tg[e] += st[j].v[e]; gsum += st[j].s; }
      const gavg = gsum / k;
      const r = evalAll(st, tg, picks);
      sets += r.exactN; if (r.exactN === 1) one++;
      if (r.bestEx <= gavg + 1e-9) genBest++;
      if (r.bestE1 >= r.bestEx + 0.5) ten++;
      bs += r.bestEx; gs += gavg;
    }
    console.log(`${picks} ${p2} ${String(n).padStart(2)} | ${(sets / N).toFixed(2)} | ${(100 * one / N).toFixed(0).padStart(3)}% | ${(100 * genBest / N).toFixed(0).padStart(3)}% | ${(100 * ten / N).toFixed(0).padStart(3)}% | ${(bs / N).toFixed(2)} (${(gs / N).toFixed(2)})`);
  }
}
// planned-step requests: remove one generating item from the stock, see how often near/exact still holds
console.log('\nMode C: one generating material missing from stock ("one planned step")');
console.log('stock | exact% | err<=1% | err<=2%');
for (const n of [8, 12, 16, 24]) {
  let a = 0, b = 0, c2 = 0;
  for (let i = 0; i < N; i++) {
    const st = stock(n, 0.3);
    const k = 2 + Math.floor(rnd() * 2);
    const idx = new Set(); while (idx.size < k) idx.add(Math.floor(rnd() * n));
    const tg = new Array(E).fill(0); for (const j of idx) for (let e = 0; e < E; e++) tg[e] += st[j].v[e];
    const rm = [...idx][0]; const st2 = st.filter((_, j) => j !== rm);
    const r = evalSets(st2, tg, 3);
    if (r[0] >= 0) a++; if (r[1] >= 0) b++; if (r[2] >= 0) c2++;
  }
  console.log(`${String(n).padStart(2)} | ${(100 * a / N).toFixed(0).padStart(3)} | ${(100 * b / N).toFixed(0).padStart(3)} | ${(100 * c2 / N).toFixed(0).padStart(3)}`);
}
