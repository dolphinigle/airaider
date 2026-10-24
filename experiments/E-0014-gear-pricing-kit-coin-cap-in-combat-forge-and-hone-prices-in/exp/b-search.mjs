// E-0014 B: grid / random search over gear prices in exp/b-economy.mjs, scored against the D-0133 / D-0134 targets plus gear ≈ 20–30% of spend.
//   node exp/b-search.mjs grid f=0.15,0.3,0.5 fs=1,1.3,1.69 [k=v ...] [runs=300] [seed0=1] [tag=g1]   → stdout table + raw/b-search-<tag>.jsonl
//   node exp/b-search.mjs rand n=40 [shard=0] [runs=300] [tag=r1]                                       → random draws from RANGES
// Fixed keys (k=v without commas) override PAR for every cell. Each cell runs the sensible (main) and greedy players on the same seeds.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAR, runConfig } from './b-economy.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(HERE, '..', 'raw');
export const RANGES = { f: [0.1, 0.8], fs: [1.0, 1.8], hh: [0.5, 2.5] };
const inRange = (x, lo, hi) => x < lo ? lo - x : x > hi ? x - hi : 0;
// lower is better; each term is a target in rough units of miss
export function score(main, greedy) {
  const t = {}, tw = main.tierWeek, wkOr = (v, cap) => v === Infinity ? cap : v;
  t.gear = inRange(main.gear, 0.20, 0.30) * 40;                                        // gear 20–30% of spend (sensible)
  const banks = [20, 30, 40, 50, 60].map(w => main.bank[w].mean), bank = banks.reduce((a, b) => a + b, 0) / banks.length;
  t.bank = inRange(bank, 1.5, 2.5) * 2;                                                 // ≈ 2 weeks of income through week 60
  t.spiral = Math.max(0, main.spiral - 0.01) * 100 + Math.max(0, greedy.spiral - 0.05) * 50;
  t.x = Math.max(0, 0.70 - tw[10].reach) * 20 + inRange(wkOr(tw[10].med, 100), 70, 78) / 3;   // Tier X ≥ 70% of runs, median ≈ week 75
  t.t5 = inRange(wkOr(tw[5].med, 120), 20, 25) / 3;
  t.wipe = isNaN(main.w4fix) ? 2 : inRange(main.w4fix, 2.0, 3.0) * 4;                  // 4-merc Long wipe fix ≈ 2.5 weeks
  return { total: Object.values(t).reduce((a, b) => a + b, 0), terms: t, bank };
}
export function brief(cfg, main, greedy) {
  const sc = score(main, greedy), tw = main.tierWeek;
  return { cfg, score: +sc.total.toFixed(2), terms: Object.fromEntries(Object.entries(sc.terms).map(([k, v]) => [k, +v.toFixed(2)])),
    gear: +main.gear.toFixed(3), gearPh: main.gearPh.map(v => +v.toFixed(3)), ggear: +greedy.gear.toFixed(3), bank: +sc.bank.toFixed(2), bank80: +main.bank[80].mean.toFixed(2),
    t5: tw[5].med, t10: tw[10].med, t10reach: tw[10].reach, gt10reach: greedy.tierWeek[10].reach, w4fix: +main.w4fix.toFixed(2), spiral: main.spiral, gspiral: greedy.spiral,
    inc80: +main.inc[80].toFixed(0), prest: +main.share.prestige.toFixed(3), prLate: +main.phaseShare[2].prestige.toFixed(3), forged: +main.forged.toFixed(1),
    chase: +main.forgeBy.reduce((a, b) => a + b.chase, 0).toFixed(2), hones: +main.honeUsed.reduce((a, b) => a + b, 0).toFixed(2),
    lag80: +main.lagWk[80].toFixed(2), mods80: +main.modWk[80].toFixed(2), mine: +main.bld80.mine.toFixed(2), merch: +main.bld80.merchant.toFixed(2), merchAll: +main.merchAll.toFixed(3) };
}
const pc = x => (100 * x).toFixed(0);
export const HEAD = '| cfg | score | gear % (w1-20/21-50/51-80) · greedy | bank wk @20-60 / @80 | T5 | T10 (reach %) · greedy reach | wipe fix | spiral / greedy % | income @80 | prestige % (late) | forged · chase · hones | lag / mods @80 | Mine / Merchant Lv |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
export const row = b => `| ${Object.entries(b.cfg).map(([k, v]) => `${k}=${v}`).join(' ')} | ${b.score.toFixed(1)} | ${pc(b.gear)} (${b.gearPh.map(pc).join('/')}) · ${pc(b.ggear)} | ${b.bank.toFixed(1)} / ${b.bank80.toFixed(1)} | ${b.t5} | ${b.t10 === Infinity ? '–' : b.t10} (${pc(b.t10reach)}) · ${pc(b.gt10reach)} | ${b.w4fix.toFixed(2)} | ${(100 * b.spiral).toFixed(1)} / ${(100 * b.gspiral).toFixed(1)} | ${b.inc80} | ${pc(b.prest)} (${pc(b.prLate)}) | ${b.forged} · ${b.chase} · ${b.hones} | ${b.lag80} / ${b.mods80} | ${b.mine} / ${b.merch} |`;

const SELF = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const args = process.argv.slice(2), cmd = args[0] || 'grid';
  const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
  const runs = +(opt.runs || 300), seed0 = +(opt.seed0 || 1), tag = opt.tag || cmd;
  const parse = (k, v) => Array.isArray(PAR[k]) ? v.split('/').map(Number) : Number(v);
  const fixed = Object.fromEntries(Object.entries(opt).filter(([k, v]) => k in PAR && !v.includes(',')).map(([k, v]) => [k, parse(k, v)]));
  let cells = [{}];
  if (cmd === 'grid') {
    for (const [k, v] of Object.entries(opt).filter(([k, v]) => k in PAR && v.includes(','))) cells = cells.flatMap(c => v.split(',').map(x => ({ ...c, [k]: parse(k, x) })));
  } else {
    let a = 12345 + (+(opt.shard || 0)) * 7777; const R = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    cells = Array.from({ length: +(opt.n || 20) }, () => Object.fromEntries(Object.entries(RANGES).filter(([k]) => !(k in fixed)).map(([k, [lo, hi]]) => [k, +(lo + R() * (hi - lo)).toFixed(2)])));
  }
  fs.mkdirSync(RAW, { recursive: true });
  const out = path.join(RAW, `b-search-${tag}${opt.shard ? '-' + opt.shard : ''}.jsonl`); fs.writeFileSync(out, '');
  console.log(HEAD);
  for (const cell of cells) {
    const p = { ...PAR, ...fixed, ...cell };
    const main = runConfig({ ...p, pol: 'main' }, runs, seed0), greedy = runConfig({ ...p, pol: 'greedy' }, runs, seed0);
    const b = brief({ ...cell }, main, greedy); b.fixed = fixed;
    fs.appendFileSync(out, JSON.stringify(b) + '\n'); console.log(row(b));
  }
}
