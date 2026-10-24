// E-0014 part B: E-0013 C2's whole gold system (E-0013 exp/c2-economy.mjs, copied) with the stand-in forge replaced by the real equipment model
// (docs/design/equipment.md): per-merc kits (level K, star, mods, fit), a locker of 4, the forge (material + gold → kit; level from the material,
// mods rolled by D-0141 from the material star), the hone as a rare quest drop (D-0137 odds; fail destroys the kit), and Part A's gear win points.
// Everything else (quests, tickets, merchant, buildings, Prestige, outcome model, players) is C2 unchanged unless marked "B:".
//   node exp/b-economy.mjs one [runs=1000] [seed0=1] [pol=main,greedy,cautious] [k=v ...]   one config → stdout table + raw/b-one-<tag>.json
//   node exp/b-economy.mjs sweep key=v1,v2,... [key2=...] [runs=1000] [pol=main,greedy]     grid over the listed keys (others at PAR) → stdout
//   node exp/b-economy.mjs trace [seed=1] [pol=main] [weeks=80] [k=v ...]                    one run as text
// Any scalar PAR key can be overridden (k=v). Arrays: lenF=0.55/1/1.6 (slash-separated).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(HERE, '..', 'raw');

// ---------- A's tables (copied from c-economy.mjs). Row = [win, retreat, wipe, downs/merc, stress/merc], per Lv 1 / 5 / 10. ----------
const A = {
  S1: { 1: [[93, 5, 2, .02, 4], [92, 5, 4, .03, 5], [93, 3, 4, .03, 4]], 2: [[93, 5, 2, .02, 4], [92, 5, 3, .03, 5], [93, 3, 4, .03, 5]],
        3: [[85, 12, 3, .03, 5], [84, 10, 6, .04, 6], [85, 9, 6, .03, 6]], 4: [[70, 20, 11, .11, 9], [67, 19, 15, .11, 11], [69, 15, 16, .12, 12]],
        5: [[69, 20, 11, .12, 9], [66, 19, 16, .12, 11], [68, 16, 17, .13, 12]] },
  S2: { 1: [[93, 2, 5, .10, 9], [94, 3, 3, .08, 10], [95, 1, 4, .07, 10]], 2: [[89, 4, 7, .12, 12], [91, 4, 6, .11, 15], [94, 2, 4, .07, 15]],
        3: [[77, 9, 13, .20, 15], [81, 8, 11, .18, 19], [81, 7, 12, .16, 20]], 4: [[70, 10, 20, .30, 18], [69, 10, 22, .29, 23], [71, 9, 20, .26, 25]],
        5: [[62, 13, 26, .36, 20], [61, 14, 25, .34, 26], [60, 11, 28, .35, 28]] },
  M3: { 1: [[93, 5, 2, .08, 11], [96, 3, 2, .05, 12], [96, 2, 2, .05, 14]], 2: [[88, 6, 6, .14, 14], [90, 5, 5, .11, 16], [91, 4, 5, .10, 19]],
        3: [[79, 10, 11, .20, 17], [83, 8, 9, .17, 21], [84, 6, 10, .17, 24]], 4: [[66, 17, 17, .29, 23], [69, 14, 17, .27, 28], [70, 12, 18, .28, 32]],
        5: [[54, 23, 24, .38, 29], [58, 20, 22, .33, 34], [54, 22, 24, .35, 39]] },
  L4: { 1: [[93, 3, 4, .08, 11], [94, 2, 4, .06, 12], [93, 1, 5, .07, 15]], 2: [[88, 6, 6, .11, 14], [90, 3, 7, .11, 16], [88, 3, 9, .13, 20]],
        3: [[81, 9, 10, .17, 18], [84, 5, 11, .17, 21], [81, 5, 14, .19, 25]], 4: [[72, 14, 14, .24, 23], [74, 9, 17, .24, 26], [69, 9, 22, .29, 33]],
        5: [[56, 26, 18, .30, 31], [58, 18, 25, .34, 35], [58, 16, 26, .33, 39]] },
};
const UNDER = {
  S1: { 5: [[74, 16, 9, .07, 9], [59, 25, 16, .15, 11]], 10: [[80, 12, 8, .05, 7], [69, 18, 13, .09, 10]] },
  S2: { 5: [[66, 11, 23, .30, 25], [45, 18, 38, .47, 30]], 10: [[74, 9, 17, .22, 23], [60, 14, 26, .32, 29]] },
  M3: { 5: [[72, 12, 16, .28, 28], [43, 28, 29, .45, 39]], 10: [[73, 10, 17, .25, 29], [61, 17, 21, .32, 36]] },
  L4: { 5: [[60, 11, 29, .37, 33], [26, 32, 42, .54, 50]], 10: [[70, 8, 23, .28, 31], [51, 16, 34, .41, 43]] },
};
const LEN = ['S', 'M', 'L'];
const NODES = { S: 3, M: 5, L: 7 };
// A's shape for a quest: Short ≈ S1 (1 merc) / S2 (2-3 mercs), Medium ≈ M3, Long ≈ L4 (the boss quest)
const shapeOf = (size, len) => len === 'S' ? (size === 1 ? 'S1' : 'S2') : len === 'M' ? 'M3' : 'L4';

// ---------- parameters ----------
export const PAR = {
  weeks: 80, startGold: 100, startMercs: 3, startStarW: [0, 30, 40, 30],        // start mercs 1★/1.5★/2★/2.5★ weights
  board: 3, expiry: [1, 3], lvlJitter: 1,
  // quests (spec)
  starOdds: [[70, 30, 0, 0, 0], [70, 30, 0, 0, 0], [50, 35, 15, 0, 0], [50, 35, 15, 0, 0], [35, 35, 22, 8, 0], [35, 35, 22, 8, 0],
             [25, 32, 25, 13, 5], [25, 32, 25, 13, 5], [20, 30, 27, 15, 8]],     // by tier I..IX+
  squadCap: [2, 3, 4],                       // tier I, II, III+
  starF: [0.6, 0.8, 1, 1.25, 1.5],
  lenF: [0.55, 1, 1.8],                      // Short / Medium / Long  (`?`)
  pLong0: 0.3, pLongLv: 0.06, pLongStar: 0.1, // chance of the longer option: base + per level above 1 + per star above 1
  // drops (`?`): chance of a non-boss ticket by length + per star; the boss always drops one
  dropS: 0.2, dropM: 0.35, dropL: 0.3, dropStar: 0.05, recShare: 0.45, ticketCap: 0.75, lenStarBonus: [0, 0.5, 1],
  // item values (`?`)
  r0: 20, m0: 0.15, g: 1.3,                  // R(s) = r0 × g^(2(s-1)) gold; M(s,L) = m0 × P(L) × g^(2(s-1))
  h: 0.25, b: 1.0, k: 2.0,                   // hire H = h P(med) g^(2(star-1)); buy B = b M(pulled star); merchant = k × value
  starPts: 2, sellBack: 0.15, holdTickets: 3,
  // B: forge price F = f × P(kit level) × fs^(star-1), star = the pulled material star
  f: 0.3, fs: 1.3,
  // B: gear win points (Part A, E-0014 raw/a-grid.txt): whole-squad points at a 3★ quest; a merc contributes its kit's points ÷ squad size
  lag: [0, 1, 3.5, 7, 15], lagPer: 10, lagStarF: [0.5, 0.75, 1, 1.25, 1.5],          // kit lag d = merc Lv − kit Lv (d ≤ 0 → 0); × quest-star factor
  modVal: [0, 2, 4, 5.8, 7.4], modStarF: [0.3, 0.4, 1, 1.6, 2.2],                     // mods (squad mean), × quest-star factor (5★ ≈ 2.2× 3★)
  engineGap: 8,     // calibration: E-0014 A vs E-0013 A tables (on-level, 0-mod kit) is +5.5 pp at 3★ (+11 at 5★); 8 puts week-80 income back on C2 (b-economy.md finding 1); × modStarF, whole squad
  pFit: 0.5,                                                                           // a rolled mod fits the merc's build; fit counts 1, misfit 0.5, normalised so E = Part A's random mods
  kitStart: [1, 2], locker: 4, holdMat: 4,
  // B: hone = rare quest drop; chance per won quest = hd × ramp(tier), ramp = clamp((tier-1)/4, hdMin, 1); a retreat keeps a found one with the share cleared
  hd: 0.11, hdMin: 0.25, holdHone: 3, hh: 1.5,      // using a hone also costs hh × P(kit level) gold (designer, 2026-10-24)
  // B: sensible gear policy. kp = kit points at 3★ (look = weight on the merc's next level). Need-forge: E[gain] ≥ theta and ≥ mu × cost / P(merc Lv),
  // paid at step 3b; chase-forge: E[gain] ≥ thetaC, paid last, only from gold above a cushion (chaseKeep weeks of income, and never blocking a deed-ready tier ≤ X)
  prFirst: 8,       // B: from this tier up to X, a deed-ready Prestige tier is bought before the forge (0 = never, C2's order; 2 = every tier)
  look: 0.5, theta: 3, mu: 3, thetaC: 0.5, chaseKeep: 1.5, honeMin: 0.3,
  // recovery (`?`)
  t: 0.10, s: 0.25, u: 0.1,                  // treat t P(merc L); calm (-50) s P(merc L); level-up u P(new L)
  // buildings (`?`)
  c: 0.4, bldGrowth: 1.8,
  // prestige (`?`)
  p0: 0.12, prGrowth: 1.4, deedBonus: 0.5, deedEvery: 2, deedLv: [5, 7, 9, 10], legendFree: 1,   // deedLv: boss level for V, VII, IX; 5★ Long level for X
  // outcome model (C)
  injPts: 4, overBonus: 0.5, winCap: 98, winFloor: 3, beneath: [[3, 25, 1.5], [4, 50, 2]], retreatStress: 20, retreatKeepsDowns: 1,
  stressScale: 1, stressJitter: 0.5, breakPts: 10, breakReset: 70, rest: 8, calmAmt: 50,
  curve: [1, 2, 2, 3, 3, 4, 5, 10, 20, 40, 80, 160, 320], xpBelow: [1, 1, 0.5, 0.2, 0], wipePay: 0.2,
  // proxy player
  greedyMinWin: 0.5, calmAt: 60, maxStressGo: 80, maxInjGo: 1, safetyP: 0.5, coreExtra: 2, rosterTarget: 2.5, blockTrigger: 1.5, slotNeed: 1, blockDecay: 0.7,
};
export const P = L => 100 * (1 + 0.25 * (L - 1));
const phOf = w => w <= 20 ? 0 : w <= 50 ? 1 : w <= 80 ? 2 : 3;   // phases w1-20 / 21-50 / 51-80 / 81+ (only with weeks > 80)
const PHN = ['w1-20', 'w21-50', 'w51-80', 'w81+'];
// ---------- B: kits ----------
// kit = { K, s (star), n (mods), fit (mods that fit the build) }; m.kit = worn (best by kp), m.locker = all kits incl. worn (≤ par.locker); null = no kit (K 0)
const MODODDS = [[60, 40], [30, 65, 5], [0, 90, 10], [0, 70, 28, 2], [0, 50, 45, 5], [0, 25, 55, 20], [0, 0, 60, 40], [0, 0, 40, 55, 5], [0, 0, 30, 60, 10]];  // D-0141, 1★..5★ in ½★
const HONE = [70, 60, 50, 40, 30, 22.5, 15, 12.5, 10];                                 // D-0137, success % by kit star in ½★
const si = s => Math.round((Math.min(5, Math.max(1, s)) - 1) * 2);
const lagLoss = (d, par) => d <= 0 ? 0 : d < par.lag.length ? par.lag[d] : par.lag[par.lag.length - 1] + par.lagPer * (d - par.lag.length + 1);
const modQ = kit => kit.n ? (kit.fit + 0.5 * (kit.n - kit.fit)) / (0.75 * kit.n) : 0;   // E = 1 at pFit 0.5
const modPart = (kit, par) => kit ? par.modVal[Math.min(4, kit.n)] * modQ(kit) : 0;
function kitPts(kit, lvl, star, par) { return -lagLoss(lvl - (kit ? kit.K : 0), par) * par.lagStarF[star - 1] + modPart(kit, par) * par.modStarF[star - 1]; }
const lagPart = (K, lvl, par) => -((1 - par.look) * lagLoss(lvl - K, par) + par.look * lagLoss(lvl + 1 - K, par));
const kp = (kit, lvl, par) => lagPart(kit ? kit.K : 0, lvl, par) + modPart(kit, par);      // the player's score for a kit (3★, look-ahead)
// mod-value outcomes of forging a material of star s: [[value, prob, n, fit]]
const MODDIST = {};
function modDist(s, par) {
  const key = si(s) + ':' + par.pFit; if (MODDIST[key]) return MODDIST[key];
  const out = [], od = MODODDS[si(s)], tot = od.reduce((a, b) => a + b, 0);
  od.forEach((w, n) => { if (!w) return; for (let f = 0; f <= n; f++) {
    const pb = binom(n, f) * par.pFit ** f * (1 - par.pFit) ** (n - f), v = n ? par.modVal[n] * (f + 0.5 * (n - f)) / (0.75 * n) : 0;
    out.push([v, w / tot * pb, n, f]); } });
  return (MODDIST[key] = out);
}
const EMV = {};
const eModV = (s, par) => EMV[si(s) + ':' + par.pFit] ??= PULL.reduce((a, [ds, pp]) => a + pp * modDist(Math.min(5, s + ds), par).reduce((b, [v, pr]) => b + v * pr, 0), 0);
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
const PULL = [[0, 0.6], [0.5, 0.25], [1, 0.1], [1.5, 0.05]];
function rollKit(R, K, s, par) {
  const n = pickW(R, MODODDS[si(s)]); let fit = 0; for (let i = 0; i < n; i++) if (R() < par.pFit) fit++;
  return { K, s, n, fit };
}
function wearBest(m, par) { m.kit = m.locker.length ? m.locker.slice().sort((a, b) => kp(b, m.lvl, par) - kp(a, m.lvl, par))[0] : null; }
const BLD_MAX = { barracks: 5, infirmary: 4, tavern: 4, merchant: 4, forge: 5, mine: 4 };
const bldCapOf = tier => tier >= 9 ? 5 : tier >= 7 ? 4 : tier >= 5 ? 3 : tier >= 3 ? 2 : 1;
const beds = co => 6 + 2 * (co.bld.barracks - 1);
const infBeds = co => 2 + (co.bld.infirmary - 1);
const tavSeats = co => 2 + (co.bld.tavern - 1);
const stockN = co => 4 + 2 * (co.bld.merchant - 1);
const forgeMax = co => 3 + 2 * (co.bld.forge - 1);
const mineRate = co => 0.5 + 0.25 * (co.bld.mine - 1);   // tickets a week
const mineStar = co => 1 + 0.5 * (co.bld.mine - 1);
const capOf = (par, tier) => par.squadCap[Math.min(tier, 3) - 1];
const merchCap = tier => 0.5 * ((tier >= 5) + (tier >= 8));
const TITLES = ['', 'Sellswords', 'Free Blades', 'Free Company', 'Iron Company', 'Banner Company', 'Storm Company', 'Crown Company', 'Black Company', 'Grand Company', 'Legendary Company'];

// ---------- rng ----------
function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickW = (R, w) => { let x = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; } return w.length - 1; };
const ri = (R, lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
const lerp = (a, b, f) => a + (b - a) * f;
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// ---------- outcome model (from c-economy.mjs, + merc star and gear win points) ----------
function baseRow(shape, star, lvl) {
  const rows = A[shape][star];
  if (lvl <= 1) return rows[0];
  if (lvl <= 5) { const f = (lvl - 1) / 4; return rows[0].map((v, i) => lerp(v, rows[1][i], f)); }
  if (lvl <= 10) { const f = (lvl - 5) / 5; return rows[1].map((v, i) => lerp(v, rows[2][i], f)); }
  return rows[2];
}
function penUnder(shape, lvl, d) {
  const on5 = A[shape][3][1][0], on10 = A[shape][3][2][0];
  const p5 = [on5 - UNDER[shape][5][0][0], on5 - UNDER[shape][5][1][0]], p10 = [on10 - UNDER[shape][10][0][0], on10 - UNDER[shape][10][1][0]];
  const f = clamp((lvl - 5) / 5, 0, 1), p1 = lerp(p5[0], p10[0], f), p2 = lerp(p5[1], p10[1], f);
  if (d <= 0) return 0; if (d === 1) return p1; if (d === 2) return p2;
  return p2 + (p2 - p1) * (d - 2);
}
const CURVE = {};
for (const sh of Object.keys(A)) {
  const pts = [1, 2, 3, 4, 5].map(s => A[sh][s][1]).concat(UNDER[sh][5]).map(([w, r, x, d, st]) => ({ w, rf: r / Math.max(1e-9, r + x), d, st }));
  pts.sort((a, b) => a.w - b.w); CURVE[sh] = pts;
}
function curve(shape, w) {
  const pts = CURVE[shape], lo = pts[0], hi = pts[pts.length - 1];
  if (w >= hi.w) return { rf: hi.rf, d: hi.d * (100 - w) / Math.max(1e-9, 100 - hi.w), st: hi.st };
  if (w <= lo.w) return { rf: lo.rf, d: Math.min(1, lo.d + (1 - lo.d) * (lo.w - w) / Math.max(1e-9, lo.w)), st: lo.st };
  for (let i = 1; i < pts.length; i++) if (w <= pts[i].w) {
    const a = pts[i - 1], b = pts[i], f = (w - a.w) / Math.max(1e-9, b.w - a.w);
    return { rf: lerp(a.rf, b.rf, f), d: lerp(a.d, b.d, f), st: lerp(a.st, b.st, f) };
  }
}
function beneathOf(m, q, par) { const up = m.lvl - q.lvl; let r = [0, 0, 1]; for (const b of par.beneath) if (up >= b[0]) r = b; return { node: r[1] * NODES[q.len], mult: r[2] }; }
function mercPts(m, q, k, par) {
  const d = q.lvl - m.lvl;
  let w = d > 0 ? -penUnder(q.shape, m.lvl, d) / k : d < 0 ? par.overBonus * penUnder(q.shape, m.lvl, 1) * Math.min(2, -d) / k : 0;
  w += (par.starPts * (m.star - 2) + kitPts(m.kit, m.lvl, q.star, par)) / k;
  return w;
}
function preview(q, squad, par) {
  const k = squad.length, mlvl = squad.reduce((a, m) => a + m.lvl, 0) / k;
  let w = baseRow(q.shape, q.star, mlvl)[0] + par.engineGap * par.modStarF[q.star - 1];
  for (const m of squad) { w += mercPts(m, q, k, par); if (m.inj > 0) w -= par.injPts; }
  w = clamp(w, par.winFloor, par.winCap);
  const c0 = curve(q.shape, w), bm = squad.map(m => beneathOf(m, q, par));
  const gains = bm.map(b => c0.st * par.stressScale * b.mult + b.node);
  const breakers = squad.filter((m, i) => m.stress + gains[i] >= 100).length;
  const w2 = clamp(w - par.breakPts * breakers, par.winFloor, par.winCap);
  const c = curve(q.shape, w2), win = w2 / 100, loss = 1 - win, ret = loss * c.rf, wipe = loss - ret;
  return { w0: w, w: w2, win, ret, wipe, c, gains, breakers, st0: c0.st * par.stressScale, bm };
}

// ---------- items ----------
const R_ = (s, par) => par.r0 * par.g ** (2 * (s - 1));
const M_ = (s, L, par) => par.m0 * P(L) * par.g ** (2 * (s - 1));
const ticketValue = (tk, par) => tk.type === 'rec' ? R_(tk.s, par) : M_(tk.s, tk.L, par);
const hireCost = (star, co, par) => par.h * P(medLvl(co)) * par.g ** (2 * (star - 1));
const forgeCost = (K, s, par) => par.f * P(K) * par.fs ** (s - 1);                 // B: F = f × P(kit Lv) × fs^(star−1)
const matBuy = (s, L, par) => par.b * M_(s, L, par);                                 // B: buy at the pulled star's value
const medLvl = co => median(co.roster.map(m => m.lvl));
const topLvl = co => Math.max(...co.roster.map(m => m.lvl));
const top4Mean = co => { const ls = co.roster.map(m => m.lvl).sort((a, b) => b - a).slice(0, 4); return ls.reduce((a, b) => a + b, 0) / ls.length; };
const coLvl = co => { const ls = co.roster.map(m => m.lvl).sort((a, b) => b - a).slice(0, 4); return Math.floor(ls.reduce((a, b) => a + b, 0) / ls.length); };
// a pull: the ticket's floor plus ½★ steps (60% floor, 25% +½, 10% +1, 5% +1½), capped at 5★
function pullStar(R, s) { const x = R(); return Math.min(5, s + (x < 0.6 ? 0 : x < 0.85 ? 0.5 : x < 0.95 ? 1 : 1.5)); }

// ---------- quests ----------
function makeQuest(R, co, lvl, par, week) {
  const tier = co.tier, cap = capOf(par, tier);
  const star = 1 + pickW(R, par.starOdds[Math.min(tier, 9) - 1]);
  const size = 1 + pickW(R, Array.from({ length: cap }, (_, i) => i + 1));          // weights ∝ squad size
  const L = Math.max(1, lvl + ri(R, -par.lvlJitter, par.lvlJitter));
  const pL = clamp(par.pLong0 + par.pLongLv * (L - 1) + par.pLongStar * (star - 1), 0.05, 0.9);
  let len = 'S';
  if (size === 3) len = R() < pL ? 'M' : 'S';
  if (size === 4) len = (L >= 4 || star >= 3) && R() < pL ? 'L' : 'M';
  const li = LEN.indexOf(len), V = P(L) * par.starF[star - 1] * par.lenF[li];
  const tickets = [], sBase = clamp(star - 1 + par.lenStarBonus[li], 1, 5);
  const mk = boss => ({ type: R() < par.recShare ? 'rec' : 'mat', s: sBase, L, boss });
  if (len === 'L') tickets.push(mk(true));
  if (R() < ({ S: par.dropS, M: par.dropM, L: par.dropL }[len]) + par.dropStar * (star - 1)) tickets.push(mk(false));
  // value split: tickets ≤ ticketCap × V (downgrade, then drop the extra ticket)
  const tv = () => tickets.reduce((a, t) => a + ticketValue(t, par), 0);
  while (tv() > par.ticketCap * V) {
    const hi = tickets.slice().sort((a, b) => b.s - a.s)[0];
    if (hi.s > 1) hi.s -= 0.5; else if (tickets.length > 1) tickets.splice(tickets.findIndex(t => !t.boss), 1); else break;
  }
  for (const t of tickets) t.v = ticketValue(t, par);
  const tval = tv(), gold = Math.max(0, V - tval);
  const expiry = ri(R, par.expiry[0], par.expiry[1]);
  return { id: ++co.qid, lvl: L, star, size, len, shape: shapeOf(size, len), V, gold, tval, tickets, last: week + expiry - 1, boss: len === 'L' };
}
// does winning q satisfy the deed for the next tier?
let DL = [5, 7, 9, 10], LEG_FREE = true;
function deedMetBy(q, tierNext) {
  switch (tierNext) {
    case 2: return true;                                   // a finished quest counts toward "finish 3"
    case 3: return q.size === 3 && q.len === 'M';
    case 4: return q.boss;
    case 5: return q.boss && q.lvl >= DL[0];
    case 6: return q.star >= 4;
    case 7: return q.boss && q.lvl >= DL[1];
    case 8: return q.star >= 5;
    case 9: return q.boss && q.lvl >= DL[2];
    default: return q.boss && q.star >= 5 && q.lvl >= DL[3];  // X, and every Legendary tier after it
  }
}
const deedDone = co => co.tier + 1 === 2 ? co.wins >= 3 : co.tier >= 10 && LEG_FREE ? true : co.deed;   // past X (Legendary II, III…): gold only

// ---------- squad and EV ----------
function pickSquad(q, roster, par, healthy) {
  const k = q.size, elig = healthy ? roster : roster.filter(m => m.stress < par.maxStressGo && m.inj <= par.maxInjGo);
  if (elig.length < k) return null;
  const val = m => {
    const b = beneathOf(m, q, par), mm = healthy ? { ...m, stress: 0 } : m;
    let pts = mercPts(m, q, k, par);
    const gain = 20 * par.stressScale * b.mult + b.node;
    if (mm.stress + gain >= 100) pts -= par.breakPts;
    const d = q.lvl - m.lvl, xp = (d >= 0 ? 1 : par.xpBelow[Math.min(4, -d)]) * 2;
    return q.V * pts / 100 - gain * par.s * P(m.lvl) / par.calmAmt - mm.stress * 0.05 + xp;
  };
  const hl = elig.filter(m => healthy || m.inj === 0).sort((a, b) => val(b) - val(a));
  const hurt = healthy ? [] : elig.filter(m => m.inj > 0).sort((a, b) => val(b) - val(a));
  const sq = hl.slice(0, k); for (const m of hurt) { if (sq.length >= k) break; sq.push(m); }
  return sq.length === k ? (healthy ? sq.map(m => ({ ...m, inj: 0, stress: 0 })) : sq) : null;
}
function evOf(q, squad, co, par) {
  const pv = preview(q, squad, par);
  const nb = q.tickets.filter(t => !t.boss).reduce((a, t) => a + t.v, 0);
  let gold = q.V * pv.win + pv.ret * 0.5 * (q.gold + nb) + pv.wipe * par.wipePay * 0.5 * q.gold;
  if (co.tier + 1 > 2 && !deedDone(co) && deedMetBy(q, co.tier + 1)) gold += par.deedBonus * P(q.lvl) * pv.win;
  const pNoWipeDown = Math.max(0, pv.c.d - pv.wipe) / Math.max(1e-9, 1 - pv.wipe);
  const injPer = pv.wipe + (pv.win + (par.retreatKeepsDowns ? pv.ret : 0)) * pNoWipeDown;
  let cost = 0;
  squad.forEach((m, i) => { cost += injPer * par.t * P(m.lvl) + (pv.gains[i] + pv.ret * par.retreatStress) * par.s * P(m.lvl) / par.calmAmt; });
  return { ev: gold - cost, pv };
}

// ---------- merchant ----------
function restock(R, co, par) {
  const n = stockN(co), capR = 2 + merchCap(co.tier), capM = 1.5 + merchCap(co.tier), L = coLvl(co);
  const items = [{ type: 'rec', s: 1, L }];                     // the safety net: always one plain recruit ticket
  for (let i = 1; i < n; i++) {
    const type = R() < 0.5 ? 'rec' : 'mat', cap = type === 'rec' ? capR : capM;
    items.push({ type, s: 1 + 0.5 * ri(R, 0, Math.round((cap - 1) * 2)), L });
  }
  for (const it of items) { it.v = ticketValue(it, par); it.price = it.v * par.k; }
  co.stock = items;
}

// ---------- one run ----------
export function runOne(par, seed, log) {
  DL = par.deedLv; LEG_FREE = !!par.legendFree;
  const R = rng(seed * 7919 + 17);
  let nid = 0;
  const co = { lastDeedQ: 0, gold: par.startGold, tier: 1, roster: [], qid: 0, reserve: null, wins: 0, deed: false, stock: [],
    bld: { barracks: 1, infirmary: 1, tavern: 1, merchant: 1, forge: 1, mine: 1 }, recT: [], matT: [], hones: 0, mineAcc: 0,
    block: { barracks: 0, infirmary: 0, tavern: 0, forge: 0, mine: 0, merchant: 0 } };
  const newMerc = star => { const k0 = { K: ri(R, par.kitStart[0], par.kitStart[1]), s: 1, n: 0, fit: 0 }; return { id: ++nid, lvl: 1, xp: 0, inj: 0, stress: 0, star, kit: k0, locker: [k0] }; };
  for (let i = 0; i < par.startMercs; i++) co.roster.push(newMerc(1 + 0.5 * pickW(R, par.startStarW)));
  const sink = { recovery: 0, hiring: 0, merchant: 0, merchMat: 0, material: 0, forge: 0, hone: 0, buildings: 0, training: 0, prestige: 0 };
  const W = par.weeks;
  const st = { sink, income: 0, valueIn: 0, sell: 0, taken: 0, win: 0, ret: 0, wipe: 0, benched: 0, breakdowns: 0, injuries: 0,
    tierW: new Array(W + 1).fill(0), bankW: new Array(W + 1).fill(0), incW: new Array(W + 1).fill(0), rosterW: new Array(W + 1).fill(0), bedsW: new Array(W + 1).fill(0), top4W: new Array(W + 1).fill(0), topW: new Array(W + 1).fill(0),
    tierAt: {}, tierCostWk: {}, spiral: 0, streak: 0, stuck: 0, sstreak: 0, prGold: 0, prDeed: 0, prBoth: 0, atTier: new Array(11).fill(0), deedHeld: new Array(11).fill(0),
    phase: [0, 1, 2, 3].map(() => Object.fromEntries(Object.keys(sink).map(k => [k, 0]))), lastSink: { ...sink }, phaseInc: [0, 0, 0, 0],
    wipe4L: [], five: { offered: 0, picked: 0, top: 0, rankSum: 0, offH: 0, pickH: 0, offU: 0, pickU: 0 },
    res: { made: 0, used: 0, expired: 0, replaced: 0, standMade: 0, standUsed: 0, standExpired: 0 },
    lenTaken: [0, 0, 0], starTaken: [0, 0, 0, 0, 0], hires: 0, refused: 0, pulls: 0, forged: 0, levelUps: 0, bldLv: 0, matBought: 0,
    blockedInf: 0, blockedTav: 0,
    // B: gear
    lagW: new Array(W + 1).fill(0), modW: new Array(W + 1).fill(0), qW: new Array(W + 1).fill(0), gearPh: [0, 0, 0],
    forgeBy: [0, 1, 2, 3].map(() => ({ lag: 0, mods: 0, need: 0, chase: 0 })), matSrc: { quest: 0, mine: 0, shop: 0 }, matRefused: 0, matStar: [0, 1, 2, 3].map(() => new Array(9).fill(0)),
    kitN: [0, 1, 2, 3].map(() => new Array(5).fill(0)), jackpot: [0, 0, 0, 0], hiStarMat: [0, 0, 0, 0],
    honeGot: [0, 0, 0, 0], honeUsed: [0, 0, 0, 0], honeOk: 0, honeFail: 0, honeWhy: { need: 0, chase: 0 }, honeSold: 0, honeHeld80: 0, noKit: 0, scrapped: 0, forgeCapped: 0 };
  const pay = (amt, cat) => { co.gold -= amt; sink[cat] += amt; };
  for (let week = 1; week <= W; week++) {
    const cap = capOf(par, co.tier);
    restock(R, co, par);
    // ---- board ----
    const lv = co.roster.map(m => m.lvl), board = [Math.max(...lv), median(lv), Math.min(...lv)].slice(0, par.board).map(L => makeQuest(R, co, L, par, week));
    // deed quest (structural option): if the next deed is unmet, the top-level slot is redrawn until it fits the deed every `deedEvery` weeks
    if (par.deedEvery > 0 && co.tier >= 2 && !deedDone(co) && week - co.lastDeedQ >= par.deedEvery
        && !board.some(q => deedMetBy(q, co.tier + 1)) && !(co.reserve && deedMetBy(co.reserve, co.tier + 1))) {
      for (let i = 0; i < 400; i++) { const q = makeQuest(R, co, Math.max(...lv), par, week); if (deedMetBy(q, co.tier + 1)) { board[0] = q; co.lastDeedQ = week; break; } }
    }
    if (board.some(q => deedMetBy(q, co.tier + 1))) co.lastDeedQ = week;
    const cands = board.slice(); if (co.reserve) cands.push(co.reserve);
    const healthyAll = co.roster.every(m => m.inj === 0 && m.stress < par.calmAt);
    const scored = [];
    for (const q of cands) {
      if (q.size > cap) continue;
      const sq = pickSquad(q, co.roster, par, false), hsq = pickSquad(q, co.roster, par, true);
      const hev = hsq ? evOf(q, hsq, co, par).ev : -Infinity;
      if (!sq) { scored.push({ q, sq: null, ev: -Infinity, hev }); continue; }
      const e = evOf(q, sq, co, par); scored.push({ q, sq, ...e, hev });
    }
    const field = scored.filter(x => x.sq), byEv = field.slice().sort((a, b) => b.ev - a.ev);
    let pick = null;
    if (par.pol === 'greedy') pick = field.filter(x => x.pv.win >= par.greedyMinWin).sort((a, b) => b.q.V - a.q.V)[0] || null;   // the biggest pay it can field at ≥ 50% shown odds
    else if (par.pol === 'cautious') pick = byEv.find(x => healthyAll || (x.q.star <= 3 && !x.q.boss)) || null;
    else pick = byEv[0] || null;
    if (pick && par.pol !== 'greedy' && pick.ev <= 0) pick = null;
    // 5★ bookkeeping
    const f5 = field.filter(x => x.q.star === 5);
    if (f5.length) {
      const best5 = f5.sort((a, b) => b.ev - a.ev)[0], rank = 1 + byEv.indexOf(best5);
      st.five.offered++; st.five.rankSum += rank; if (rank === 1) st.five.top++;
      const pk = pick && pick.q.star === 5; if (pk) st.five.picked++;
      if (healthyAll) { st.five.offH++; if (pk) st.five.pickH++; } else { st.five.offU++; if (pk) st.five.pickU++; }
    }
    if (log) {
      log(`week ${week}: gold ${co.gold.toFixed(0)} · tier ${co.tier} ${TITLES[Math.min(10, co.tier)]} · bld ${Object.values(co.bld).join('/')} · tickets R${co.recT.length} M${co.matT.map(t => `${t.s}★L${t.L}`).join(',')} · hones ${co.hones}`);
      log(`  roster ${co.roster.map(m => `#${m.id} L${m.lvl}${m.xp >= par.curve[m.lvl - 1] ? '+' : ''} ${m.star}★ k${m.kit ? `${m.kit.K}/${m.kit.s}★/${m.kit.n}m${m.kit.fit}f` : '-'}(${m.locker.length})${m.inj ? ' inj' + m.inj : ''} s${Math.round(m.stress)}`).join(', ')}`);
      for (const x of scored) log(`  ${x.q === co.reserve ? 'R' : ' '} q${x.q.id} Lv${x.q.lvl} ${x.q.star}★ ${x.q.len}${x.q.size} V ${x.q.V.toFixed(0)} (gold ${x.q.gold.toFixed(0)} + ${x.q.tickets.map(t => `${t.type}${t.s}★`).join(' ') || '-'}) exp w${x.q.last} · ${x.sq ? `win ${x.pv.w.toFixed(0)}% EV ${x.ev.toFixed(0)}` : 'cannot field'}`);
    }
    const goers = new Set(pick ? pick.sq : []);
    // ---- recovery (D-0129 slots): core first ----
    const core = new Set(co.roster.slice().sort((a, b) => b.lvl - a.lvl || a.inj - b.inj).slice(0, cap + par.coreExtra));
    const others = co.roster.filter(m => !goers.has(m)), acted = new Set();
    let beds = infBeds(co), seats = tavSeats(co);
    const rich = par.safetyP * P(medLvl(co));
    for (const m of others.filter(m => m.inj > 0).sort((a, b) => core.has(b) - core.has(a) || b.lvl - a.lvl)) {
      const T = par.t * P(m.lvl);
      if (beds > 0 && co.gold >= T + (core.has(m) ? 0 : rich)) { pay(T, 'recovery'); m.inj--; acted.add(m); beds--; if (log) log(`  infirmary #${m.id} ${T.toFixed(0)}`); }
      else if (beds === 0 && core.has(m)) { co.block.infirmary++; st.blockedInf++; }
    }
    for (const m of others.filter(m => !acted.has(m) && m.stress >= par.calmAt).sort((a, b) => core.has(b) - core.has(a) || b.stress - a.stress)) {
      const S = par.s * P(m.lvl);
      if (seats > 0 && co.gold >= S + (core.has(m) ? 0 : rich)) { pay(S, 'recovery'); m.stress = Math.max(0, m.stress - par.calmAmt); acted.add(m); seats--; if (log) log(`  tavern #${m.id} ${S.toFixed(0)}`); }
      else if (seats === 0 && core.has(m)) { co.block.tavern++; st.blockedTav++; }
    }
    for (const m of others) if (!acted.has(m)) m.stress = Math.max(0, m.stress - par.rest);
    // ---- the quest ----
    let weekGold = 0;
    if (!pick) { st.benched++; if (log) log('  benched'); }
    else {
      const { q, sq } = pick;
      if (q === co.reserve) { st.res.used++; if (q.boss || q.star === 5) st.res.standUsed++; co.reserve = null; }
      const pv = preview(q, sq, par);
      const gains = pv.bm.map(b => pv.st0 * b.mult * (1 - par.stressJitter + 2 * par.stressJitter * R()) + b.node);
      const brk = sq.map((m, i) => m.stress + gains[i] >= 100), nb = brk.filter(Boolean).length;
      const w = clamp(pv.w0 - par.breakPts * nb, par.winFloor, par.winCap);
      const c = curve(q.shape, w), x = R() * 100;
      const out = x < w ? 'win' : x < w + (100 - w) * c.rf ? 'ret' : 'wipe';
      const wipeP = (100 - w) * (1 - c.rf) / 100, pd = Math.max(0, c.d - wipeP) / Math.max(1e-9, 1 - wipeP);
      let injN = 0;
      sq.forEach((m, i) => {
        const inj = out === 'wipe' ? 1 : (out === 'win' || par.retreatKeepsDowns) && R() < pd ? 1 : 0;
        m.inj += inj; injN += inj;
        let s2 = m.stress + gains[i] + (out === 'ret' ? par.retreatStress : 0);
        if (brk[i] || s2 >= 100) { st.breakdowns++; s2 = par.breakReset; }
        m.stress = clamp(s2, 0, 100);
      });
      st.injuries += injN;
      const frac = 0.2 + 0.6 * R();                       // share of the line cleared before a retreat / wipe
      let got = [];
      if (out === 'win') { weekGold = q.gold; got = q.tickets; }
      else if (out === 'ret') { weekGold = q.gold * frac; got = q.tickets.filter(t => !t.boss && R() < frac); }
      else weekGold = q.gold * frac * par.wipePay;
      co.gold += weekGold; st.income += weekGold; st.valueIn += weekGold + got.reduce((a, t) => a + t.v, 0);
      for (const t of got) (t.type === 'rec' ? co.recT : co.matT).push({ ...t, src: 'quest' });
      // B: the hone, a rare quest drop
      const ph0 = phOf(week), pH = par.hd * clamp((co.tier - 1) / 4, par.hdMin, 1);
      if ((out === 'win' && R() < pH) || (out === 'ret' && R() < pH * frac)) { co.hones++; st.honeGot[ph0]++; if (log) log('  + hone'); }
      st.taken++; st[out]++; st.lenTaken[LEN.indexOf(q.len)]++; st.starTaken[q.star - 1]++;
      if (out === 'wipe' && q.boss) {
        const fix = sq.reduce((a, m) => a + (par.t + par.s) * P(m.lvl), 0);
        st.wipe4L.push({ week, fix, lost: q.V, mlvl: sq.reduce((a, m) => a + m.lvl, 0) / 4 });
      }
      if (out === 'win') {
        co.wins++;
        if (co.tier + 1 > 2 && deedMetBy(q, co.tier + 1)) co.deed = true;
        for (const m of sq) { const d = m.lvl - q.lvl; m.xp += d <= 0 ? 1 : par.xpBelow[Math.min(4, d)]; }
      }
      if (log) log(`  → q${q.id} ${out} (win ${w.toFixed(0)}%${nb ? `, ${nb} breakdown` : ''}) +${weekGold.toFixed(0)} gold${got.length ? ' + ' + got.map(t => `${t.type}${t.s}★`).join(' ') : ''}, ${injN} injur${injN === 1 ? 'y' : 'ies'}`);
    }
    // ---- reserve: the best leftover by healthy-squad EV, if it beats the current reserve ----
    const left = scored.filter(x => x.q !== co.reserve && (!pick || x.q !== pick.q) && x.q.last > week && x.hev > 0).sort((a, b) => b.hev - a.hev)[0];
    if (left) {
      const cur = co.reserve ? scored.find(x => x.q === co.reserve) : null, curEv = co.reserve ? (cur ? cur.hev : -Infinity) : -Infinity;
      if (left.hev > curEv) {
        if (co.reserve) st.res.replaced++;
        co.reserve = left.q; st.res.made++; if (left.q.boss || left.q.star === 5) st.res.standMade++;
        if (log) log(`  reserve q${left.q.id} (to week ${left.q.last})`);
      }
    }
    if (co.reserve && co.reserve.last <= week) { st.res.expired++; if (co.reserve.boss || co.reserve.star === 5) st.res.standExpired++; if (log) log(`  reserved q${co.reserve.id} expires unused`); co.reserve = null; }
    // ---- mine ----
    co.mineAcc += mineRate(co);
    while (co.mineAcc >= 1) { co.mineAcc -= 1; const t = { type: 'mat', s: mineStar(co), L: coLvl(co), src: 'mine' }; t.v = ticketValue(t, par); co.matT.push(t); }
    // ---- week-end spending (the sensible priority list) ----
    spend(co, par, st, R, pay, newMerc, log, week);
    // excess tickets sold back at 15% of value
    // B: material tickets are ranked by use: the best expected kit score they would make for an active merc (value breaks ties)
    { const act = co.roster.slice().sort((a, b) => b.lvl - a.lvl).slice(0, capOf(par, co.tier)), fm = forgeMax(co);
      for (const t of co.matT) t.use = Math.max(...act.map(m => lagPart(Math.min(t.L, fm), m.lvl, par))) + eModV(t.s, par); }
    co.matT.sort((a, b) => b.use - a.use || b.v - a.v); co.recT.sort((a, b) => b.v - a.v);
    for (const [arr, hold] of [[co.recT, par.holdTickets], [co.matT, par.holdMat]]) { while (arr.length > hold) { const t = arr.pop(); co.gold += t.v * par.sellBack; st.sell += t.v * par.sellBack; } }
    if (co.hones > par.holdHone) { st.honeSold += co.hones - par.holdHone; co.hones = par.holdHone; }
    for (const kk of Object.keys(co.block)) co.block[kk] *= par.blockDecay;
    // ---- metrics ----
    { const t4 = co.roster.slice().sort((a, b) => b.lvl - a.lvl).slice(0, 4);
      st.lagW[week] = t4.reduce((a, m) => a + Math.max(0, m.lvl - (m.kit ? m.kit.K : 0)), 0) / t4.length;
      st.modW[week] = t4.reduce((a, m) => a + (m.kit ? m.kit.n : 0), 0) / t4.length;
      st.qW[week] = t4.reduce((a, m) => a + (m.kit ? m.kit.fit : 0), 0) / t4.length;
      st.noKit += co.roster.filter(m => !m.kit).length; }
    st.incW[week] = weekGold; st.tierW[week] = co.tier; st.bankW[week] = co.gold; st.rosterW[week] = co.roster.length; st.bedsW[week] = beds_(co); st.top4W[week] = top4Mean(co); st.topW[week] = topLvl(co);
    // spiral: 3+ weeks in a row with half the roster injured and not enough gold to treat them all;
    // stuck: 3+ weeks in a row unable to field a full squad of fit mercs and not enough gold to treat the injured
    const injured = co.roster.filter(m => m.inj > 0), treatAll = injured.reduce((a, m) => a + m.inj * par.t * P(m.lvl), 0), low = co.gold < treatAll;
    if (low && injured.length >= co.roster.length / 2) { if (++st.streak >= 3) st.spiral = 1; } else st.streak = 0;
    const fit = co.roster.filter(m => m.inj === 0 && m.stress < par.maxStressGo).length;
    if (low && fit < capOf(par, co.tier)) { if (++st.sstreak >= 3) st.stuck = 1; } else st.sstreak = 0;
    // what holds Prestige back this week
    { const pc = par.p0 * P(topLvl(co)) * par.prGrowth ** (co.tier - 1), dd = deedDone(co), rich = co.gold >= pc;
      if (dd && !rich) st.prGold++; else if (!dd && rich) st.prDeed++; else if (!dd && !rich) st.prBoth++;
      const T = Math.min(co.tier, 10); st.atTier[T]++; if (!dd) st.deedHeld[T]++; }
    const ph = phOf(week);
    for (const kk of Object.keys(sink)) { st.phase[ph][kk] += sink[kk] - st.lastSink[kk]; st.lastSink[kk] = sink[kk]; }
    st.phaseInc[ph] += weekGold;
  }
  st.finalRoster = co.roster.map(m => ({ lvl: m.lvl, star: m.star, gear: m.kit ? m.kit.n : 0 })); st.honeHeld80 = co.hones;
  st.bld = { ...co.bld }; st.finalGold = co.gold; st.finalTier = co.tier;
  return st;
}
const beds_ = beds;

function spend(co, par, st, R, pay, newMerc, log, week) {
  const cap = capOf(par, co.tier), Pm = P(medLvl(co));
  const coreList = co.roster.slice().sort((a, b) => b.lvl - a.lvl).slice(0, cap + par.coreExtra);
  // 1. recovery needed next week for the core (slot-limited), kept back
  const injC = coreList.filter(m => m.inj > 0).sort((a, b) => b.lvl - a.lvl).slice(0, infBeds(co));
  const strC = coreList.filter(m => m.stress >= par.calmAt && !injC.includes(m)).slice(0, tavSeats(co));
  const reserve = injC.reduce((a, m) => a + par.t * P(m.lvl), 0) + strC.reduce((a, m) => a + par.s * P(m.lvl), 0) + par.safetyP * Pm;
  const avail = () => co.gold - reserve;
  // 2. hire when beds are free and a ticket is in hand (the merchant's plain ticket if the roster is short of a squad + bench)
  for (let guard = 0; guard < 4 && co.roster.length < beds(co); guard++) {
    if (!co.recT.length && co.roster.length < cap + par.coreExtra) {
      const it = co.stock.filter(i => i.type === 'rec').sort((a, b) => a.price - b.price)[0];
      if (it && avail() >= it.price + hireCost(it.s + 0.5, co, par)) { pay(it.price, 'merchant'); co.stock.splice(co.stock.indexOf(it), 1); co.recT.push({ type: 'rec', s: it.s, v: it.v }); if (log) log(`  buy recruit ticket ${it.s}★ ${it.price.toFixed(0)}`); }
    }
    if (!co.recT.length) break;
    co.recT.sort((a, b) => b.s - a.s);
    const tk = co.recT[0];
    if (avail() < hireCost(tk.s + 0.5, co, par)) break;      // wait until the likely fee is in hand
    co.recT.shift(); st.pulls++;
    const star = pullStar(R, tk.s), H = hireCost(star, co, par);
    if (avail() >= H) { pay(H, 'hiring'); co.roster.push(newMerc(star)); st.hires++; if (log) log(`  pull ${tk.s}★ → ${star}★ recruit, hire ${H.toFixed(0)}`); }
    else { st.refused++; if (log) log(`  pull ${tk.s}★ → ${star}★ recruit, turned away (${H.toFixed(0)})`); }
  }
  if (co.roster.length >= beds(co) && co.roster.length < par.rosterTarget * cap) co.block.barracks++;   // beds are a bottleneck only below 2.5 × the squad cap
  // 3a. Training Hall: level-ups for mercs with the XP, highest first (the active squad first); no week taken
  let again = true;
  while (again) {
    again = false;
    for (const m of co.roster.slice().sort((a, b) => b.lvl - a.lvl)) {
      if (m.xp >= par.curve[m.lvl - 1] - 1e-9) {
        const U = par.u * P(m.lvl + 1);
        if (avail() >= U) { pay(U, 'training'); m.xp -= par.curve[m.lvl - 1]; m.lvl++; st.levelUps++; again = true; if (log) log(`  level up #${m.id} → L${m.lvl} ${U.toFixed(0)}`); }
      }
    }
  }
  function prestigeStep() {
    const pc = par.p0 * P(topLvl(co)) * par.prGrowth ** (co.tier + 1 - 2);
    if (deedDone(co) && avail() >= pc) {
      { let a = 0, c = 0; for (let i = Math.max(1, week - 8); i < week; i++) { a += st.incW[i]; c++; } st.tierCostWk[Math.min(co.tier + 1, 11)] = pc / Math.max(1, a / Math.max(1, c)); }
      pay(pc, 'prestige'); co.tier++; co.deed = false; st.tierAt[co.tier] = week;
      if (log) log(`  PRESTIGE → tier ${co.tier} ${TITLES[Math.min(10, co.tier)]}${co.tier > 10 ? ' ' + (co.tier - 9) : ''} for ${pc.toFixed(0)}`);
    }
  }
  if (par.prFirst && co.tier + 1 >= par.prFirst && co.tier < 10) prestigeStep();
  // 3b. B: hones (rare quest drops), then need-forges, for the active squad (top `cap` by level)
  const active = co.roster.slice().sort((a, b) => b.lvl - a.lvl).slice(0, cap), ph = phOf(week);
  const cands = () => co.matT.map(t => ({ t, s: t.s, L: t.L, price: 0, src: t.src || 'quest' }))
    .concat(co.stock.filter(i => i.type === 'mat').map(i => ({ shop: i, s: i.s, L: i.L, price: i.price, src: 'shop' })));
  const needNet = (m, cs) => { const o = bestForge(m, co, par, cs, 'need'); return o ? o.score : 0; };
  // hone value for merc m: success raises the worn kit's level by 1; a fail destroys it (fall back to the best spare)
  function honeOpt(m) {
    if (!co.hones || !m.kit) return null;
    const kit = m.kit, p = HONE[si(kit.s)] / 100, others = m.locker.filter(k => k !== kit);
    const spare = others.length ? Math.max(...others.map(k => kp(k, m.lvl, par))) : kp(null, m.lvl, par), cur = kp(kit, m.lvl, par);
    const hv = p * (kp({ ...kit, K: kit.K + 1 }, m.lvl, par) - cur) - (1 - p) * (cur - spare);
    return { kit, p, hv, H: par.hh * P(kit.K) };
  }
  function doHone(m, o, why) {
    pay(o.H, 'hone'); co.hones--; st.honeUsed[ph]++; st.honeWhy[why]++;
    if (R() < o.p) { o.kit.K++; st.honeOk++; if (log) log(`  hone(${why}) #${m.id} kit → K${o.kit.K} ok · ${o.H.toFixed(0)}`); }
    else { m.locker.splice(m.locker.indexOf(o.kit), 1); st.honeFail++; if (log) log(`  hone(${why}) #${m.id} kit K${o.kit.K} ${o.kit.s}★ ${o.kit.n}m destroyed · ${o.H.toFixed(0)}`); }
    wearBest(m, par);
  }
  for (const m of active) {
    const o = honeOpt(m); if (!o || avail() < o.H) continue;
    const net = o.hv - par.mu * o.H / P(m.lvl);
    if (o.hv < par.honeMin || net <= 0 || net < needNet(m, cands())) continue;
    doHone(m, o, 'need');
  }
  // bottlenecks, once per merc a week: no material on hand would make a need-forge although an on-level 1★ one would (Mine/Merchant);
  // the merc lags ≥ 2 and is above the Forge's level cap (Forge)
  for (const m of active) {
    if (bestForge(m, co, par, cands(), 'need')) continue;
    if (bestForge(m, { ...co, bld: { ...co.bld, forge: 99 } }, par, [{ s: 1, L: m.lvl, price: 0 }], 'need')) {
      if (m.lvl > forgeMax(co)) { co.block.forge++; st.forgeCapped++; } else { co.block.mine++; co.block.merchant += 0.5; }
    }
  }
  const done = new Set();
  for (let it = 0; it < active.length; it++) {
    let pickF = null;
    const cs = cands();
    for (const m of active) {
      if (done.has(m)) continue;
      const o = bestForge(m, co, par, cs, 'need', avail());
      if (o && (!pickF || o.score > pickF.o.score)) pickF = { m, o };
    }
    if (!pickF) break;
    doForge(pickF.m, pickF.o, 'need');
    done.add(pickF.m);
  }
  function doForge(m, o, why) {
    const c = o.c;
    if (c.shop) { pay(c.price, 'merchMat'); co.stock.splice(co.stock.indexOf(c.shop), 1); co.block.mine += 0.5; st.matSrc.shop++; }
    else { co.matT.splice(co.matT.indexOf(c.t), 1); st.matSrc[c.src]++; }
    const star = pullStar(R, c.s), B = matBuy(star, c.L, par), F = forgeCost(o.K, star, par);
    st.matStar[ph][si(star)]++; if (star >= 4) st.hiStarMat[ph]++;
    if (avail() < B + F) { st.matRefused++; if (log) log(`  pull ${c.s}★ L${c.L} → ${star}★, can't pay ${(B + F).toFixed(0)}`); return; }
    pay(B, 'material'); pay(F, 'forge'); st.matBought++; st.forged++;
    const kit = rollKit(R, o.K, star, par);
    st.kitN[ph][kit.n]++; if (kit.n >= 3 && kit.fit >= 3) st.jackpot[ph]++;
    st.forgeBy[ph][o.lagGain >= o.eg / 2 && o.lagGain > 0 ? 'lag' : 'mods']++; st.forgeBy[ph][why]++;
    m.locker.push(kit);
    if (m.locker.length > par.locker) { const w = m.locker.slice().sort((a, b) => kp(a, m.lvl, par) - kp(b, m.lvl, par))[0]; m.locker.splice(m.locker.indexOf(w), 1); st.scrapped++; }
    wearBest(m, par);
    if (log) log(`  forge(${why}) #${m.id} L${m.lvl}: ${c.src} ${c.s}★ L${c.L} → ${star}★ kit K${o.K} ${kit.n} mods (${kit.fit} fit) · buy ${B.toFixed(0)} + forge ${F.toFixed(0)}${c.shop ? ' + shop ' + c.price.toFixed(0) : ''} · E[gain] ${o.eg.toFixed(1)}`);
  }
  // a full-squad wipe should recover in one week: Infirmary beds / Tavern seats below the squad cap are a bottleneck
  if (par.slotNeed && infBeds(co) < cap) co.block.infirmary += 1;
  if (par.slotNeed && tavSeats(co) < cap) co.block.tavern += 1;
  // 4. building levels that remove a bottleneck (biggest block first)
  const bcap = bldCapOf(co.tier);
  for (const b of Object.keys(co.block).sort((x, y) => co.block[y] - co.block[x])) {
    if (co.block[b] < par.blockTrigger || co.bld[b] >= Math.min(BLD_MAX[b], bcap)) continue;
    const cost = par.c * P(coLvl(co)) * par.bldGrowth ** co.bld[b];     // level k costs c P 1.8^(k-1); next level = current + 1
    if (avail() >= cost) { pay(cost, 'buildings'); co.bld[b]++; co.block[b] = 0; st.bldLv++; if (log) log(`  build ${b} → Lv ${co.bld[b]} ${cost.toFixed(0)}`); }
  }
  // 5. Prestige when affordable and the deed is met (B: from tier prFirst up to X this also runs before 3b)
  prestigeStep();
  // 6. B: chase-forge (mods): only from gold above a cushion (chaseKeep weeks of income; before Tier X also the next tier if its deed is met)
  { let a = 0, c = 0; for (let i = Math.max(1, week - 8); i < week; i++) { a += st.incW[i]; c++; }
    const inc = a / Math.max(1, c), pc2 = par.p0 * P(topLvl(co)) * par.prGrowth ** (co.tier + 1 - 2);
    const cushion = par.chaseKeep * inc + (co.tier < 10 && deedDone(co) ? pc2 : 0);
    const done2 = new Set();
    for (let it = 0; it < active.length; it++) {
      let pickF = null; const cs = cands();
      for (const m of active) { if (done2.has(m)) continue; const o = bestForge(m, co, par, cs, 'chase', avail() - cushion); if (o && (!pickF || o.score > pickF.o.score)) pickF = { m, o }; }
      if (!pickF) break;
      doForge(pickF.m, pickF.o, 'chase'); done2.add(pickF.m);
    }
    for (const m of active) { const o = honeOpt(m); if (o && o.hv >= par.honeMin && avail() - cushion >= o.H) doHone(m, o, 'chase'); }
  }
  // 7. otherwise save
}
// B: the best forge option for merc m among candidates cs. mode 'need': E[gain] ≥ theta and ≥ mu × cost/P (score = E[gain] − mu cost/P);
// mode 'chase': E[gain] ≥ thetaC (score = E[gain] per P of cost). gain = max(0, new kit kp − worn kp): the locker keeps the old kit.
// budget: the most gold this may cost (uses the cost at the floor + ½★ pull, as hiring does); undefined = ignore gold.
function bestForge(m, co, par, cs, mode, budget) {
  const cur = kp(m.kit, m.lvl, par), fmax = forgeMax(co), Pm = P(m.lvl), lp0 = lagPart(m.kit ? m.kit.K : 0, m.lvl, par);
  let best = null;
  for (const c of cs) {
    const K = Math.min(c.L, fmax), lp = lagPart(K, m.lvl, par);
    let eg = 0, ecost = c.price || 0;
    for (const [ds, pp] of PULL) {
      const s = Math.min(5, c.s + ds); ecost += pp * (matBuy(s, c.L, par) + forgeCost(K, s, par));
      for (const [v, pr] of modDist(s, par)) eg += pp * pr * Math.max(0, lp + v - cur);
    }
    const s5 = Math.min(5, c.s + 0.5), hi = (c.price || 0) + matBuy(s5, c.L, par) + forgeCost(K, s5, par);
    if (budget !== undefined && budget < hi) continue;
    let score;
    if (mode === 'need') { if (eg < par.theta || eg < par.mu * ecost / Pm) continue; score = eg - par.mu * ecost / Pm; }
    else { if (eg < par.thetaC) continue; score = eg / (ecost / Pm); }
    if (!best || score > best.score) best = { c, K, eg, ecost, score, lagGain: lp - lp0 };
  }
  return best;
}

// ---------- aggregate ----------
const GEAR = ['merchMat', 'material', 'forge', 'hone'];   // gear spend = materials bought (shop tickets + buy fee) + forge fees + hone fees
const SK = ['recovery', 'hiring', 'merchant', 'merchMat', 'material', 'forge', 'hone', 'buildings', 'training', 'prestige'];
const pct = (arr, p) => { const s = arr.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
export function runConfig(par, runs, seed0) {
  const acc = []; for (let i = 0; i < runs; i++) acc.push(runOne(par, seed0 + i));
  const W = par.weeks, PHS = W > 80 ? [0, 1, 2, 3] : [0, 1, 2], m = f => acc.reduce((a, s) => a + f(s), 0) / acc.length;
  const WK = [10, 20, 30, 40, 50, 60, 70, 80, 100, 120].filter(w => w <= W);
  const trail = (s, w, n = 8) => { let a = 0, c = 0; for (let i = Math.max(1, w - n + 1); i <= w; i++) { a += s.incW[i]; c++; } return a / c; };
  const tiers = {}, bank = {}, roster = {}, inc = {};
  for (const w of WK) {
    const t = acc.map(s => s.tierW[w]);
    tiers[w] = [pct(t, 0.5), pct(t, 0.1), pct(t, 0.9)];
    const bw = acc.map(s => s.bankW[w] / Math.max(1, trail(s, w)));
    bank[w] = { mean: bw.reduce((a, b) => a + b, 0) / bw.length, med: pct(bw, 0.5), p90: pct(bw, 0.9) };
    roster[w] = [m(s => s.rosterW[w]), m(s => s.bedsW[w]), m(s => s.top4W[w]), m(s => s.topW[w])];
    inc[w] = m(s => trail(s, w));
  }
  const tierWeek = {};
  for (const T of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const ws = acc.map(s => s.tierAt[T] ?? Infinity);
    const reach = ws.filter(x => x < Infinity).length / acc.length;
    const cw = acc.map(s => s.tierCostWk[T]).filter(x => x !== undefined);
    tierWeek[T] = { reach, med: pct(ws, 0.5), p10: pct(ws, 0.1), p90: pct(ws, 0.9), costWk: cw.length ? cw.reduce((a, b) => a + b, 0) / cw.length : NaN };
  }
  const sinks = Object.keys(acc[0].sink), tot = m(s => Object.values(s.sink).reduce((a, b) => a + b, 0));
  const share = Object.fromEntries(sinks.map(k => [k, m(s => s.sink[k]) / tot]));
  // per-phase shares (weeks 1-20, 21-50, 51-80) are not tracked per week; mid-game recovery share uses the whole run
  const w4 = acc.flatMap(s => s.wipe4L.map(e => ({ ...e, inc: trail(s, e.week) })));
  const w4fix = w4.length ? w4.reduce((a, e) => a + e.fix / Math.max(1, e.inc), 0) / w4.length : NaN;
  const w4lost = w4.length ? w4.reduce((a, e) => a + e.lost / Math.max(1, e.inc), 0) / w4.length : NaN;
  const f = k => m(s => s.five[k]);
  const res = k => m(s => s.res[k]);
  return {
    pol: par.pol, runs, seed0, tiers, tierWeek, bank, roster, inc, share, tot: tot / W,
    incomeWk: m(s => s.income) / W, valueWk: m(s => s.valueIn) / W, sellWk: m(s => s.sell) / W,
    spiral: m(s => s.spiral), stuck: m(s => s.stuck), benched: m(s => s.benched) / W,
    winSh: m(s => s.win) / m(s => s.taken), retSh: m(s => s.ret) / m(s => s.taken), wipeSh: m(s => s.wipe) / m(s => s.taken),
    breakPer10: m(s => s.breakdowns) / W * 10, injPer10: m(s => s.injuries) / W * 10,
    w4n: w4.length / acc.length, w4fix, w4lost,
    five: { offered: f('offered'), pick: f('picked') / Math.max(1e-9, f('offered')), top: f('top') / Math.max(1e-9, f('offered')), rank: f('rankSum') / Math.max(1e-9, f('offered')),
            pickH: f('pickH') / Math.max(1e-9, f('offH')), pickU: f('pickU') / Math.max(1e-9, f('offU')), offH: f('offH'), offU: f('offU') },
    res: { made: res('made'), used: res('used') / Math.max(1e-9, res('made')), expired: res('expired') / Math.max(1e-9, res('made')),
           standMade: res('standMade'), standUsed: res('standUsed') / Math.max(1e-9, res('standMade')), standExpired: res('standExpired') / Math.max(1e-9, res('standMade')) },
    lenSh: PHS.map(i => m(s => s.lenTaken[i]) / m(s => s.taken)), starSh: [0, 1, 2, 3, 4].map(i => m(s => s.starTaken[i]) / m(s => s.taken)),
    hires: m(s => s.hires), refused: m(s => s.refused), pulls: m(s => s.pulls), forged: m(s => s.forged), levelUps: m(s => s.levelUps), bldLv: m(s => s.bldLv), matBought: m(s => s.matBought),
    finalTier: m(s => s.finalTier), finalGold: m(s => s.finalGold),
    topLv80: m(s => Math.max(...s.finalRoster.map(x => x.lvl))), meanLv80: m(s => s.finalRoster.reduce((a, x) => a + x.lvl, 0) / s.finalRoster.length),
    gear80: m(s => s.finalRoster.slice().sort((a, b) => b.lvl - a.lvl).slice(0, 4).reduce((a, x) => a + x.gear, 0) / 4),
    star80: m(s => s.finalRoster.reduce((a, x) => a + x.star, 0) / s.finalRoster.length),
    bld80: Object.fromEntries(Object.keys(acc[0].bld).map(k => [k, m(s => s.bld[k])])),
    blockedInf: m(s => s.blockedInf) / W, blockedTav: m(s => s.blockedTav) / W,
    phaseShare: PHS.map(i => { const t = m(s => Object.values(s.phase[i]).reduce((a, b) => a + b, 0)); return Object.fromEntries(Object.keys(acc[0].sink).map(k => [k, m(s => s.phase[i][k]) / Math.max(1e-9, t)])); }),
    phaseSpendOfInc: PHS.map(i => m(s => Object.values(s.phase[i]).reduce((a, b) => a + b, 0)) / Math.max(1e-9, m(s => s.phaseInc[i]))),
    atTier: Array.from({ length: 11 }, (_, T) => m(s => s.atTier[T])), deedHeld: Array.from({ length: 11 }, (_, T) => m(s => s.deedHeld[T])),
    prGold: m(s => s.prGold) / W, prDeed: m(s => s.prDeed) / W, prBoth: m(s => s.prBoth) / W,
    // B: gear
    gear: GEAR.reduce((a, k) => a + share[k], 0), gearPh: PHS.map(i => { const t = m(s => Object.values(s.phase[i]).reduce((a, b) => a + b, 0)); return GEAR.reduce((a, k) => a + m(s => s.phase[i][k]), 0) / Math.max(1e-9, t); }),
    merchAll: share.merchant + share.merchMat,
    lagWk: Object.fromEntries(WK.map(w => [w, m(s => s.lagW[w])])), modWk: Object.fromEntries(WK.map(w => [w, m(s => s.modW[w])])), fitWk: Object.fromEntries(WK.map(w => [w, m(s => s.qW[w])])),
    forgeBy: PHS.map(i => Object.fromEntries(['lag', 'mods', 'need', 'chase'].map(k => [k, m(s => s.forgeBy[i][k])]))),
    matSrc: Object.fromEntries(['quest', 'mine', 'shop'].map(k => [k, m(s => s.matSrc[k])])), matRefused: m(s => s.matRefused),
    hiStarMat: PHS.map(i => m(s => s.hiStarMat[i])), jackpot: PHS.map(i => m(s => s.jackpot[i])),
    kitN: PHS.map(i => [0, 1, 2, 3, 4].map(n => m(s => s.kitN[i][n]))),
    honeGot: PHS.map(i => m(s => s.honeGot[i])), honeUsed: PHS.map(i => m(s => s.honeUsed[i])), honeOk: m(s => s.honeOk), honeFail: m(s => s.honeFail), honeChase: m(s => s.honeWhy.chase),
    honeSold: m(s => s.honeSold), honeHeld80: m(s => s.honeHeld80), noKit: m(s => s.noKit) / W, scrapped: m(s => s.scrapped), forgeCapped: m(s => s.forgeCapped),
  };
}

// ---------- reporting ----------
const pc0 = x => (100 * x).toFixed(0), f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), f0 = x => x.toFixed(0);
const wk = x => x === Infinity ? '–' : String(x);
export function report(x) {
  const L = [];
  L.push(`#### ${x.pol} · runs ${x.runs} · seeds ${x.seed0}-${x.seed0 + x.runs - 1}`);
  L.push(`tier median [p10, p90] by week: ` + Object.entries(x.tiers).map(([w, t]) => `w${w} ${t[0]} [${t[1]},${t[2]}]`).join(' · '));
  L.push(`tier reached, median week [p10, p90] (share reaching by w${Object.keys(x.tiers).slice(-1)[0]}): ` + Object.entries(x.tierWeek).map(([T, v]) => `${T}: ${wk(v.med)} [${wk(v.p10)},${wk(v.p90)}] ${pc0(v.reach)}%`).join(' · '));
  L.push(`tier cost in weeks of income at purchase (mean): ` + Object.entries(x.tierWeek).filter(([, v]) => !isNaN(v.costWk)).map(([T, v]) => `${T}: ${f1(v.costWk)}`).join(' · '));
  L.push(`bank in weeks of income (mean / median / p90): ` + Object.entries(x.bank).map(([w, b]) => `w${w} ${f1(b.mean)}/${f1(b.med)}/${f1(b.p90)}`).join(' · '));
  L.push(`income/wk (trailing 8): ` + Object.entries(x.inc).map(([w, v]) => `w${w} ${f0(v)}`).join(' · ') + ` · mean gold ${f0(x.incomeWk)} value ${f0(x.valueWk)} sell-back ${f1(x.sellWk)}`);
  L.push(`spend shares %: ` + Object.entries(x.share).map(([k, v]) => `${k} ${pc0(v)}`).join(' / ') + ` · spend/wk ${f0(x.tot)}`);
  L.push(`spend shares by phase % (${SK.join('/')}; spend ÷ gold income): ` + x.phaseShare.map((_, i) => PHN[i]).map((n, i) => `${n} ${SK.map(k => pc0(x.phaseShare[i][k])).join('/')} (${pc0(x.phaseSpendOfInc[i])})`).join(' · '));
  L.push(`weeks at tier (of which deed not yet met): ` + x.atTier.map((v, T) => T ? `${T}: ${f1(v)} (${f1(x.deedHeld[T])})` : '').filter(Boolean).join(' · '));
  L.push(`roster / beds: ` + Object.entries(x.roster).map(([w, r]) => `w${w} ${f1(r[0])}/${f1(r[1])}`).join(' · '));
  L.push(`top-4 mean Lv / top Lv: ` + Object.entries(x.roster).map(([w, r]) => `w${w} ${f1(r[2])}/${f1(r[3])}`).join(' · '));
  L.push(`4-merc Long wipes/run ${f2(x.w4n)}: fix = ${f2(x.w4fix)} wk of income, lost pay = ${f2(x.w4lost)} wk · spiral ${f1(100 * x.spiral)}% · stuck ${f1(100 * x.stuck)}% · benched ${pc0(x.benched)}%`);
  L.push(`win/ret/wipe ${pc0(x.winSh)}/${pc0(x.retSh)}/${pc0(x.wipeSh)} · injuries/10wk ${f1(x.injPer10)} · breakdowns/10wk ${f1(x.breakPer10)} · length S/M/L ${x.lenSh.map(pc0).join('/')} · stars ${x.starSh.map(pc0).join('/')}`);
  L.push(`5★: offered ${f1(x.five.offered)} wk/run · picked ${pc0(x.five.pick)}% (healthy roster ${pc0(x.five.pickH)}% of ${f1(x.five.offH)}, hurt ${pc0(x.five.pickU)}% of ${f1(x.five.offU)}) · top EV ${pc0(x.five.top)}% · mean EV rank ${f2(x.five.rank)}`);
  L.push(`reserve: made ${f1(x.res.made)}/run used ${pc0(x.res.used)}% expired ${pc0(x.res.expired)}% · standouts (boss/5★) made ${f1(x.res.standMade)} used ${pc0(x.res.standUsed)}% expired ${pc0(x.res.standExpired)}%`);
  L.push(`hires ${f1(x.hires)} (pulls ${f1(x.pulls)}, refused ${f1(x.refused)}) · level-ups ${f1(x.levelUps)} · forged ${f1(x.forged)} (materials ${f1(x.matBought)}) · building levels ${f1(x.bldLv)} [${Object.entries(x.bld80).map(([k, v]) => k + ' ' + f1(v)).join(', ')}]`);
  L.push(`GEAR share ${pc0(x.gear)}% (by phase ${x.gearPh.map(pc0).join('/')}) · merchant all ${pc0(x.merchAll)}% · top-4 kit lag / mods / fit mods by week: ` + Object.keys(x.lagWk).map(w => `w${w} ${f1(x.lagWk[w])}/${f1(x.modWk[w])}/${f1(x.fitWk[w])}`).join(' · '));
  L.push(`forges by phase (lag-driven/mod-driven · need/chase): ` + x.forgeBy.map((b, i) => `${PHN[i]} ${f1(b.lag)}/${f1(b.mods)} · ${f1(b.need)}/${f1(b.chase)}`).join(' | ') + ` · materials from quest/mine/shop ${f1(x.matSrc.quest)}/${f1(x.matSrc.mine)}/${f1(x.matSrc.shop)} (refused ${f1(x.matRefused)}) · scrapped ${f1(x.scrapped)} · forge-capped ${f1(x.forgeCapped)}`);
  L.push(`4★+ materials pulled by phase ${x.hiStarMat.map(f2).join('/')} · jackpots (≥3 mods all fit) ${x.jackpot.map(f2).join('/')} · kits by mod count (0..4) by phase ` + x.kitN.map(r => r.map(f1).join('/')).join(' | '));
  L.push(`hones: got ${x.honeGot.map(f2).join('/')} used ${x.honeUsed.map(f2).join('/')} by phase (chase ${f2(x.honeChase)}) · ok ${f2(x.honeOk)} fail ${f2(x.honeFail)} · overflow ${f2(x.honeSold)} · held @80 ${f2(x.honeHeld80)} · mercs without a kit ${f2(x.noKit)}/wk`);
  L.push(`@80: tier ${f1(x.finalTier)} · top Lv ${f1(x.topLv80)} mean Lv ${f1(x.meanLv80)} · top-4 mods ${f2(x.gear80)} · roster star ${f2(x.star80)} · gold ${f0(x.finalGold)} · core blocked: infirmary ${f2(x.blockedInf)}/wk tavern ${f2(x.blockedTav)}/wk · prestige held by gold ${pc0(x.prGold)}% / deed ${pc0(x.prDeed)}% / both ${pc0(x.prBoth)}% of weeks`);
  return L.join('\n');
}
export const HEAD = '| config | pol | T3 wk | T5 wk | T10 wk (reach%) | tier @40/80 | bank wk @40/60/80 | income/wk @40/80 | rec/hire/merch/mMat/mat/forge/hone/bld/train/prest % | GEAR % (w1-20/21-50/51-80) | rec mid / prest late % | wipe4L fix wk | spiral / stuck % | roster/beds @40/80 | 5★ pick% / top% | res used/exp % |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
export function row(tag, x) {
  const tw = x.tierWeek, b = x.bank, sh = x.share;
  const bk = w => b[w] ? f1(b[w].mean) : '–';
  return `| ${tag} | ${x.pol} | ${wk(tw[3].med)} | ${wk(tw[5].med)} | ${wk(tw[10].med)} (${pc0(tw[10].reach)}) | ${x.tiers[40][0]} / ${x.tiers[x.tiers[80] ? 80 : 40][0]} | ${bk(40)} / ${bk(60)} / ${bk(80)} | ${f0(x.inc[40])} / ${f0(x.inc[x.inc[80] ? 80 : 40])} | ${SK.map(k => pc0(sh[k])).join('/')} | ${pc0(x.gear)} (${x.gearPh.map(pc0).join('/')}) | ${pc0(x.phaseShare[1].recovery)} / ${pc0(x.phaseShare[2].prestige)} | ${f2(x.w4fix)} | ${f1(100 * x.spiral)} / ${f1(100 * x.stuck)} | ${f1(x.roster[40][0])}/${f1(x.roster[40][1])} · ${f1(x.roster[x.roster[80] ? 80 : 40][0])}/${f1(x.roster[x.roster[80] ? 80 : 40][1])} | ${pc0(x.five.pick)} / ${pc0(x.five.top)} | ${pc0(x.res.used)} / ${pc0(x.res.expired)} |`;
}

const SELF = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const args = process.argv.slice(2), cmd = args[0] || 'one';
  const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
  const parse = (k, v) => Array.isArray(PAR[k]) ? v.split('/').map(Number) : Number(v);
  const base = { ...PAR, pol: 'main' };
  const sweepKeys = Object.entries(opt).filter(([k, v]) => k in PAR && v.includes(',')).map(([k]) => k);
  for (const [k, v] of Object.entries(opt)) if (k in PAR && !v.includes(',')) base[k] = parse(k, v);
  const runs = +(opt.runs || 1000), seed0 = +(opt.seed0 || 1);
  fs.mkdirSync(RAW, { recursive: true });
  if (cmd === 'trace') {
    const lines = [];
    runOne({ ...base, pol: opt.pol || 'main', weeks: +(opt.weeks || base.weeks) }, +(opt.seed || 1), l => lines.push(l));
    console.log(lines.join('\n'));
  } else if (cmd === 'one') {
    const out = [];
    for (const pol of (opt.pol || 'main').split(',')) { const x = runConfig({ ...base, pol }, runs, seed0); out.push(x); console.log(report(x) + '\n'); }
    const tag = opt.tag || 'base';
    fs.writeFileSync(path.join(RAW, `b-one-${tag}-seed${seed0}.json`), JSON.stringify(out, null, 1));
  } else if (cmd === 'sweep') {
    const grid = [{}];
    for (const k of sweepKeys) { const vs = opt[k].split(','); const g2 = []; for (const gcell of grid) for (const v of vs) g2.push({ ...gcell, [k]: parse(k, v) }); grid.splice(0, grid.length, ...g2); }
    console.log(HEAD);
    const out = [];
    for (const cell of grid) for (const pol of (opt.pol || 'main,greedy').split(',')) {
      const x = runConfig({ ...base, ...cell, pol }, runs, seed0);
      const tag = Object.entries(cell).map(([k, v]) => `${k}=${Array.isArray(v) ? v.join('/') : v}`).join(' ');
      out.push({ cell, x }); console.log(row(tag, x));
    }
    if (opt.tag) fs.writeFileSync(path.join(RAW, `b-sweep-${opt.tag}.json`), JSON.stringify(out.map(o => ({ cell: o.cell, x: o.x })), null, 1));
  }
}
