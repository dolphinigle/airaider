// E-0013 C2: random search over the c2-economy prices, scored against the spec's targets (exp/c2-spec.md "What the sim must show").
//   node exp/c2-search.mjs shard=0 shards=4 n=100 runs=200 seed0=1 [fix k=v ...] [around=<json of a center>] [spread=0.25]  → raw/c2-search-<tag>-<shard>.jsonl
// Without `around`, each config is drawn uniformly from RANGES; with `around`, each key is drawn within ±spread of the center (log-uniform for scalars).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAR, runConfig } from './c2-economy.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(HERE, '..', 'raw');
export const RANGES = {
  p0: [0.2, 1.5], prGrowth: [1.1, 1.6], u: [0.03, 0.2], f: [0.05, 0.4], c: [0.1, 0.8], h: [0.1, 0.4], k: [1.5, 2.5],
  s: [0.2, 0.35], t: [0.07, 0.15], lenS: [0.45, 0.65], lenL: [1.5, 2.1], deedEvery: [2, 3], startMercs: [3, 3],
};
const INT = new Set(['deedEvery', 'startMercs']);
export function toPar(cfg) {
  const p = { ...PAR };
  for (const [k, v] of Object.entries(cfg)) if (k in PAR) p[k] = v;
  p.lenF = [cfg.lenS ?? PAR.lenF[0], 1, cfg.lenL ?? PAR.lenF[2]];
  return p;
}
const inRange = (x, lo, hi) => x < lo ? lo - x : x > hi ? x - hi : 0;
// score: lower is better; each term is a target from the spec, in rough "units of miss"
export function score(main, greedy) {
  const tw = main.tierWeek, terms = {};
  const wkOr = (v, cap) => v === Infinity ? cap : v;
  terms.t3 = inRange(wkOr(tw[3].med, 120), 8, 12) / 2;
  terms.t5 = inRange(wkOr(tw[5].med, 120), 20, 25) / 3;
  terms.t10 = inRange(wkOr(tw[10].med, 110), 60, 80) / 5;
  const banks = [30, 40, 50, 60, 70, 80].map(w => main.bank[w].mean), bank = banks.reduce((a, b) => a + b, 0) / banks.length;
  terms.bank = Math.max(0, bank - 3) * 2;
  terms.wipe = isNaN(main.w4fix) ? 2 : Math.max(0, 1.5 - main.w4fix) * 4;
  terms.spiral = Math.max(0, main.spiral - 0.03) * 100 + Math.max(0, greedy.spiral - 0.10) * 50;
  const recMid = main.phaseShare[1].recovery; terms.rec = inRange(recMid, 0.3, 0.5) * 20;
  const early = main.phaseShare[0], others = Math.max(...Object.entries(early).filter(([k]) => k !== 'hiring').map(([, v]) => v));
  terms.hire = Math.max(0, others - early.hiring) * 5;
  terms.five = Math.max(0, main.five.top - 0.7) * 10;
  // each tier is a few weeks of saving: mean tier cost (III..X) in weeks of income at purchase within [2, 5]; Prestige soaks late gold (≥ 25% of late spend)
  const cw = [3, 4, 5, 6, 7, 8, 9, 10].map(T => main.tierWeek[T].costWk).filter(x => !isNaN(x));
  const tierWk = cw.length ? cw.reduce((a, b) => a + b, 0) / cw.length : 0;
  terms.tierWk = inRange(tierWk, 2, 5) * 2;
  terms.prLate = Math.max(0, 0.25 - main.phaseShare[2].prestige) * 20;
  const total = Object.values(terms).reduce((a, b) => a + b, 0);
  return { total, terms, bank, tierWk };
}

const SELF = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const opt = Object.fromEntries(process.argv.slice(2).filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
  const shard = +(opt.shard || 0), shards = +(opt.shards || 1), n = +(opt.n || 50), runs = +(opt.runs || 200), seed0 = +(opt.seed0 || 1), tag = opt.tag || 'r1';
  const fix = Object.fromEntries(Object.entries(opt).filter(([k]) => k in RANGES && !opt.around).map(([k, v]) => [k, +v]));
  const center = opt.around ? JSON.parse(opt.around) : null, spread = +(opt.spread || 0.25);
  let a = 12345 + shard * 7777; const R = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
  const out = path.join(RAW, `c2-search-${tag}-${shard}.jsonl`);
  fs.writeFileSync(out, '');
  for (let i = 0; i < n; i++) {
    const cfg = {};
    for (const [k, [lo, hi]] of Object.entries(RANGES)) {
      if (k in fix) { cfg[k] = fix[k]; continue; }
      if (center && k in center) {
        if (INT.has(k)) { cfg[k] = center[k]; continue; }
        const v = center[k] * Math.exp((2 * R() - 1) * spread); cfg[k] = +Math.min(hi * 1.5, Math.max(lo / 1.5, v)).toFixed(3);
        if (k === 'prGrowth') cfg[k] = +Math.max(1.02, 1 + (center[k] - 1) * Math.exp((2 * R() - 1) * spread)).toFixed(3);
      } else cfg[k] = INT.has(k) ? lo + Math.floor(R() * (hi - lo + 1)) : +(lo + R() * (hi - lo)).toFixed(3);
    }
    const p = toPar(cfg);
    const main = runConfig({ ...p, pol: 'main' }, runs, seed0), greedy = runConfig({ ...p, pol: 'greedy' }, runs, seed0);
    const sc = score(main, greedy);
    const brief = { cfg, score: +sc.total.toFixed(2), terms: Object.fromEntries(Object.entries(sc.terms).map(([k, v]) => [k, +v.toFixed(2)])),
      t3: main.tierWeek[3].med, t5: main.tierWeek[5].med, t10: main.tierWeek[10].med, t10reach: main.tierWeek[10].reach, tier80: main.tiers[80][0],
      bank: +sc.bank.toFixed(2), tierWk: +sc.tierWk.toFixed(2), w4fix: +main.w4fix.toFixed(2), spiral: main.spiral, gspiral: greedy.spiral, early: main.phaseShare[0], mid: main.phaseShare[1], late: main.phaseShare[2],
      five: main.five.top, inc80: main.inc[80] };
    fs.appendFileSync(out, JSON.stringify(brief) + '\n');
  }
}
