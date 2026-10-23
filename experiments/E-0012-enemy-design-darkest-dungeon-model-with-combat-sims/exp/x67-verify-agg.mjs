// aggregates x67-verify.mjs packs chunks: node exp/x67-verify-agg.mjs raw/x67v-packs-*.json
import { readFileSync } from 'node:fs';
const all = {}; for (const p of process.argv.slice(2)) { const j = JSON.parse(readFileSync(p, 'utf8').trim().split('\n').at(-1)); for (const [a, xs] of Object.entries(j.res)) (all[a] ||= []).push(...xs); }
const mean = a => a.reduce((s, x) => s + x, 0) / a.length, sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)); };
const base = all.rules, n = base.length;
console.log(`=== packs · Lv 5 · n=${n} seeds · quest = 3 packs (budget 4) + super boss, designed squad, heuristic · Δ vs rules paired (±95%)`);
for (const [a, xs] of Object.entries(all)) { const ok = xs.map((x, i) => (x && base[i] ? i : -1)).filter(i => i >= 0), d = ok.map(i => xs[i].q - base[i].q), dh = ok.map(i => xs[i].hp - base[i].hp);
  const diffSig = ok.filter(i => xs[i].sig !== base[i].sig).length, flips = ok.filter(i => xs[i].q !== base[i].q).length;
  console.log(`${a.padEnd(10)} quest ${(100 * mean(ok.map(i => xs[i].q))).toFixed(0)}  Δ ${(100 * mean(d)).toFixed(1)}±${(196 * sd(d) / Math.sqrt(d.length)).toFixed(1)}  pack HP ${(100 * mean(ok.map(i => xs[i].hp))).toFixed(1)} Δ ${(100 * mean(dh)).toFixed(1)}±${(196 * sd(dh) / Math.sqrt(dh.length)).toFixed(1)}  support share ${(100 * mean(ok.map(i => xs[i].sup))).toFixed(0)}%  packs w/ 2+ stunners ${ok.reduce((s, i) => s + xs[i].stun2, 0)}  seeds w/ different packs ${diffSig}  quest flips ${flips}`); }
