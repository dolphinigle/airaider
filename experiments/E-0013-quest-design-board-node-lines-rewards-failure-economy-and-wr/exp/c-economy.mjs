// E-0013 part C: a Darkest-Dungeon-style week-loop economy sim on part A's outcome tables. Plain Node, no deps, seeded RNG. No combat sim is run:
// a quest's win / retreat / wipe, downs and stress come from A's self-check rows (raw/a-selfcheck.txt, retreat variant) and A's under-level rows
// (raw/a-off.txt), interpolated by star (row), squad level (Lv 1/5/10) and effective win (see `curve`).
//   node exp/c-economy.mjs sweep [runs=2000] [seed0=1] [pol=main,greedy,cautious] [ts=..] [ss=..] [rs=..]   the t × s × r grid → stdout + raw/c-sweep-<pol>.json
//   node exp/c-economy.mjs one t=0.12 s=0.10 r=1.0 [runs=2000] [seed0=1] [pol=main] [k=v ...]                 one config, full report (JSON in raw/c-one-*.json)
//   node exp/c-economy.mjs trace t=.. s=.. r=.. [seed=1] [pol=main] [weeks=40]                                 one run, week by week, as text
// Any PAR key can be overridden on the command line (k=v), e.g. retreatKeepsDowns=0 injPts=6 overBonus=0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(HERE, '..', 'raw');

// ---------- A's tables. Row = [win, retreat, wipe, downs/merc (retreat variant), stress/merc at end], per Lv 1 / 5 / 10. ----------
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
// 3★ squads 1 and 2 levels under, at Lv 5 and Lv 10 (raw/a-off.txt).
const UNDER = {
  S1: { 5: [[74, 16, 9, .07, 9], [59, 25, 16, .15, 11]], 10: [[80, 12, 8, .05, 7], [69, 18, 13, .09, 10]] },
  S2: { 5: [[66, 11, 23, .30, 25], [45, 18, 38, .47, 30]], 10: [[74, 9, 17, .22, 23], [60, 14, 26, .32, 29]] },
  M3: { 5: [[72, 12, 16, .28, 28], [43, 28, 29, .45, 39]], 10: [[73, 10, 17, .25, 29], [61, 17, 21, .32, 36]] },
  L4: { 5: [[60, 11, 29, .37, 33], [26, 32, 42, .54, 50]], 10: [[70, 8, 23, .28, 31], [51, 16, 34, .41, 43]] },
};
const SHAPE_OF = [null, 'S1', 'S2', 'M3', 'L4'];
const NODES = { S1: 3, S2: 3, M3: 5, L4: 7 };     // A's node lines: F C F / F C F / F C F C F / F C F C F F B

// ---------- parameters (designer-ruled ones cite the decision; the rest are Claude's working numbers) ----------
export const PAR = {
  weeks: 40, startGold: 300, startMercs: 4,
  board: 3,                                   // D-0122
  starW: [15, 25, 30, 20, 10],                // star distribution
  expiry: [1, 3],                             // uniform weeks
  lvlJitter: 1,
  sizeRamp: [[4, 2], [10, 3], [Infinity, 4]], // D-0052: weeks 1-4 up to 2, 5-10 up to 3, 11+ up to 4; sizes uniform 1..max
  injPts: 4,                                  // win points lost per injured merc in the squad (placeholder)
  overBonus: 0.5,                             // a merc 1-2 above the quest adds this × the 1-under penalty / k (placeholder; A has no over-level rows)
  winCap: 98, winFloor: 3,
  beneath: [[3, 25, 1.5], [4, 50, 2]],        // D-0105: levels above, stress per node, stress-taken multiplier
  retreatStress: 15,                          // placeholder
  retreatKeepsDowns: 1,                       // reading of D-0125: downs taken before the retreat still injure; the retreat itself adds none
  stressScale: 1,                             // × A's stress/merc at quest end (1 = A as measured)
  stressJitter: 0.5,                          // a goer's stress = mean × U[1-j, 1+j]
  breakPts: 10, breakReset: 70,               // D-0079 unruled: breakdown placeholder
  rest: 8,                                    // D-0125 "only a little"
  calmAmt: 50,
  curve: [1, 2, 2, 3, 3, 4, 5, 10, 20, 100, 1000, 10000],   // D-0105 quests at level to next level
  xpBelow: [1, 1, 0.5, 0.2, 0],               // XP share at 0/1/2/3/4+ levels below the merc (D-0102 working); quests above pay 1
  payStar: [0.6, 0.8, 1, 1.3, 1.7], paySize: [0.35, 0.55, 0.8, 1.0], payRetreat: 0.4, payWipe: 0.2,
  matStar: [0.05, 0.08, 0.12, 0.18, 0.25],    // material drop chance on a win; boss quests (L4) +1 on a win
  t: 0.12, s: 0.10, r: 3,                     // the recommendation (c-economy.md)
  // proxy player
  bankCapP: 0,                                // 0 = off; else a stand-in building sink: once the roster is at target, gold above bankCapP × P(median) is spent at week end
  calmAt: 60, maxStressGo: 80, maxInjGo: 1, safetyP: 1, rosterPerSize: 2, choiceBand: 0.2,
};
export const P = L => 100 * (1 + 0.25 * (L - 1));

// ---------- rng ----------
function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickW = (R, w) => { let x = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; } return w.length - 1; };
const ri = (R, lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
const lerp = (a, b, f) => a + (b - a) * f;

// ---------- outcome model ----------
// base win of an on-level squad: star row, interpolated over Lv 1 / 5 / 10 by the squad's mean level
function baseRow(shape, star, lvl) {
  const rows = A[shape][star];
  if (lvl <= 1) return rows[0];
  if (lvl <= 5) { const f = (lvl - 1) / 4; return rows[0].map((v, i) => lerp(v, rows[1][i], f)); }
  if (lvl <= 10) { const f = (lvl - 5) / 5; return rows[1].map((v, i) => lerp(v, rows[2][i], f)); }
  return rows[2];
}
// under-level penalty in win points for one merc d levels under (d > 0), at merc level lvl, from the 3★ rows
function penUnder(shape, lvl, d) {
  const on5 = A[shape][3][1][0], on10 = A[shape][3][2][0];
  const p5 = [on5 - UNDER[shape][5][0][0], on5 - UNDER[shape][5][1][0]], p10 = [on10 - UNDER[shape][10][0][0], on10 - UNDER[shape][10][1][0]];
  const f = Math.min(1, Math.max(0, (lvl - 5) / 5));
  const p1 = lerp(p5[0], p10[0], f), p2 = lerp(p5[1], p10[1], f);
  if (d <= 0) return 0; if (d === 1) return p1; if (d === 2) return p2;
  return p2 + (p2 - p1) * (d - 2);
}
// effective-win curve per shape: Lv 5 star rows + Lv 5 under rows, sorted by win → retreat share of losses, downs/merc, stress/merc at a given win
const CURVE = {};
for (const sh of Object.keys(A)) {
  const pts = [1, 2, 3, 4, 5].map(s => A[sh][s][1]).concat(UNDER[sh][5]).map(([w, r, x, d, st]) => ({ w, rf: r / Math.max(1e-9, r + x), d, st }));
  pts.sort((a, b) => a.w - b.w);
  CURVE[sh] = pts;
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
function beneathOf(merc, q, par) {
  const up = merc.lvl - q.lvl; let r = [0, 0, 1];
  for (const b of par.beneath) if (up >= b[0]) r = b;
  return { node: r[1] * NODES[q.shape], mult: r[2] };
}
// deterministic preview of a quest with a given squad (also the player's EV); breakdowns from mean stress
function preview(q, squad, par) {
  const k = squad.length, mlvl = squad.reduce((a, m) => a + m.lvl, 0) / k;
  const base = baseRow(q.shape, q.star, mlvl)[0];
  let w = base;
  for (const m of squad) {
    const d = q.lvl - m.lvl;
    if (d > 0) w -= penUnder(q.shape, m.lvl, d) / k;
    else if (d < 0) w += par.overBonus * penUnder(q.shape, m.lvl, 1) * Math.min(2, -d) / k;
    if (m.inj > 0) w -= par.injPts;
  }
  w = Math.min(par.winCap, Math.max(par.winFloor, w));
  const c0 = curve(q.shape, w);
  const bm = squad.map(m => beneathOf(m, q, par));
  const gains = bm.map(b => c0.st * par.stressScale * b.mult + b.node);
  const breakers = squad.filter((m, i) => m.stress + gains[i] >= 100).length;
  const w2 = Math.min(par.winCap, Math.max(par.winFloor, w - par.breakPts * breakers));
  const c = curve(q.shape, w2), win = w2 / 100, loss = 1 - win, ret = loss * c.rf, wipe = loss - ret;
  return { w0: w, w: w2, win, ret, wipe, c, gains, breakers, st0: c0.st * par.stressScale, bm };
}
export function ev(q, squad, par) {
  const pv = preview(q, squad, par);
  const gold = q.pay * (pv.win + par.payRetreat * pv.ret + par.payWipe * pv.wipe);
  const pNoWipeDown = Math.max(0, pv.c.d - pv.wipe) / Math.max(1e-9, 1 - pv.wipe);
  const injPer = pv.wipe * 1 + (pv.win + (par.retreatKeepsDowns ? pv.ret : 0)) * pNoWipeDown;
  let cost = 0;
  squad.forEach((m, i) => {
    cost += injPer * par.t * P(m.lvl);
    cost += (pv.gains[i] + pv.ret * par.retreatStress) * par.s * P(m.lvl) / par.calmAmt;
  });
  return { ev: gold - cost, gold, pv };
}

// ---------- the game ----------
function maxSize(week, par) { for (const [w, s] of par.sizeRamp) if (week <= w) return s; return 4; }
function median(a) { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; }
function makeQuest(R, week, lvl, par, id) {
  const star = 1 + pickW(R, par.starW), size = ri(R, 1, maxSize(week, par)), shape = SHAPE_OF[size];
  const expiry = ri(R, par.expiry[0], par.expiry[1]);
  const L = Math.max(1, lvl + ri(R, -par.lvlJitter, par.lvlJitter));
  return { id, lvl: L, star, size, shape, expiry, born: week, last: week + expiry - 1, pay: P(L) * par.payStar[star - 1] * par.paySize[size - 1] };
}
// pick a squad for q from the roster: eligible mercs ranked by their gold value on this quest; healthy first, injured only to fill
function pickSquad(q, roster, par) {
  const k = q.size, elig = roster.filter(m => m.stress < par.maxStressGo && m.inj <= par.maxInjGo);
  if (elig.length < k) return null;
  const val = m => {
    const d = q.lvl - m.lvl, b = beneathOf(m, q, par);
    let pts = d > 0 ? -penUnder(q.shape, m.lvl, d) / k : d < 0 ? par.overBonus * penUnder(q.shape, m.lvl, 1) * Math.min(2, -d) / k : 0;
    const gain = 20 * par.stressScale * b.mult + b.node;
    if (m.stress + gain >= 100) pts -= par.breakPts;
    const xp = (d >= 0 ? 1 : par.xpBelow[Math.min(4, -d)]) * 2;   // small tiebreak toward mercs who still learn from it
    return q.pay * pts / 100 - gain * par.s * P(m.lvl) / par.calmAmt - m.stress * 0.05 + xp;
  };
  const healthy = elig.filter(m => m.inj === 0).sort((a, b) => val(b) - val(a));
  const hurt = elig.filter(m => m.inj > 0).sort((a, b) => val(b) - val(a));
  const sq = healthy.slice(0, k);
  for (const m of hurt) { if (sq.length >= k) break; sq.push(m); }
  return sq.length === k ? sq : null;
}

export function runOne(par, seed, log) {
  const R = rng(seed * 7919 + 17), RB = s => rng(seed * 104729 + s * 31 + 5);
  let nid = 0, qid = 0;
  const newMerc = () => ({ id: ++nid, lvl: 1, xp: 0, inj: 0, stress: 0 });
  const roster = Array.from({ length: par.startMercs }, newMerc);
  let gold = par.startGold, reserve = null;
  const st = { income: 0, treat: 0, calm: 0, recruit: 0, benched: 0, breakdowns: 0, injCarried: 0, mats: 0, choice: 0, taken: 0,
    win: 0, ret: 0, wipe: 0, starSum: 0, sizeSum: 0, resMade: 0, resUsed: 0, resExpired: 0, resReplaced: 0, recruits: 0, injuries: 0,
    spiral: 0, streak: 0, build: 0, snaps: {}, goldLow: 0 };
  for (let week = 1; week <= par.weeks; week++) {
    const B = RB(week), med = median(roster.map(m => m.lvl)), Pm = P(med), ms = maxSize(week, par);
    // recruit (one a week)
    const Rc = par.r * Pm;
    if (roster.length < par.rosterPerSize * ms && gold >= Rc + par.safetyP * Pm) {
      gold -= Rc; st.recruit += Rc; st.recruits++; roster.push(newMerc());
      if (log) log(`  recruit Lv1 for ${Rc.toFixed(0)}`);
    }
    const lv = roster.map(m => m.lvl), top = Math.max(...lv), min = Math.min(...lv), med2 = median(lv);
    const board = [top, med2, min].slice(0, par.board).map(L => makeQuest(B, week, L, par, ++qid));
    const cands = board.slice(); if (reserve) cands.push(reserve);
    const healthyAll = roster.every(m => m.inj === 0 && m.stress < par.calmAt);
    const scored = [];
    for (const q of cands) {
      const sq = pickSquad(q, roster, par);
      if (!sq) continue;
      const e = ev(q, sq, par);
      scored.push({ q, sq, ...e });
    }
    const byEv = scored.slice().sort((a, b) => b.ev - a.ev);
    if (byEv.length >= 2 && byEv[0].ev > 0 && byEv[1].ev >= (1 - par.choiceBand) * byEv[0].ev) st.choice++;
    let pick = null;
    if (par.pol === 'greedy') pick = scored.slice().sort((a, b) => b.q.pay - a.q.pay)[0] || null;
    else if (par.pol === 'cautious') pick = byEv.find(x => healthyAll || x.q.star <= 3) || null;
    else pick = byEv[0] || null;
    if (pick && par.pol !== 'greedy' && pick.ev <= 0) pick = null;
    if (log) {
      log(`week ${week}: gold ${gold.toFixed(0)} · roster ${roster.map(m => `#${m.id} L${m.lvl}${m.inj ? ' inj' + m.inj : ''} s${Math.round(m.stress)}`).join(', ')}`);
      for (const x of scored) log(`  ${x.q === reserve ? 'R' : ' '} q${x.q.id} Lv${x.q.lvl} ${x.q.star}★ ${x.q.shape} exp${x.q.expiry} pay ${x.q.pay.toFixed(0)} · win ${x.pv.w.toFixed(0)}% · EV ${x.ev.toFixed(0)} · squad ${x.sq.map(m => '#' + m.id).join(' ')}`);
    }
    const goers = new Set(pick ? pick.sq : []);
    // infirmary / rest for everyone else
    const others = roster.filter(m => !goers.has(m)), acted = new Set();
    for (const m of others.filter(m => m.inj > 0).sort((a, b) => b.lvl - a.lvl)) {
      const T = par.t * P(m.lvl);
      if (gold >= T) { gold -= T; st.treat += T; m.inj--; acted.add(m); if (log) log(`  treat #${m.id} ${T.toFixed(0)}`); }
    }
    for (const m of others.filter(m => !acted.has(m) && m.stress >= par.calmAt).sort((a, b) => b.stress - a.stress)) {
      const S = par.s * P(m.lvl);
      if (gold >= S) { gold -= S; st.calm += S; m.stress = Math.max(0, m.stress - par.calmAmt); acted.add(m); if (log) log(`  calm #${m.id} ${S.toFixed(0)}`); }
    }
    for (const m of others) if (!acted.has(m)) m.stress = Math.max(0, m.stress - par.rest);
    // the quest
    if (!pick) { st.benched++; if (log) log('  benched'); }
    else {
      const { q, sq } = pick;
      if (q === reserve) { st.resUsed++; reserve = null; }
      const pv = preview(q, sq, par);
      const gains = pv.bm.map(b => pv.st0 * b.mult * (1 - par.stressJitter + 2 * par.stressJitter * R()) + b.node);
      const breakers = sq.map((m, i) => m.stress + gains[i] >= 100);
      const nb = breakers.filter(Boolean).length;
      const w = Math.min(par.winCap, Math.max(par.winFloor, pv.w0 - par.breakPts * nb));
      const c = curve(q.shape, w), x = R() * 100;
      const out = x < w ? 'win' : x < w + (100 - w) * c.rf ? 'ret' : 'wipe';
      const wipeP = (100 - w) * (1 - c.rf) / 100, pd = Math.max(0, c.d - wipeP) / Math.max(1e-9, 1 - wipeP);
      let injN = 0;
      sq.forEach((m, i) => {
        let inj = 0;
        if (out === 'wipe') inj = 1;
        else if (out === 'win' || par.retreatKeepsDowns) inj = R() < pd ? 1 : 0;
        m.inj += inj; injN += inj;
        let s2 = m.stress + gains[i] + (out === 'ret' ? par.retreatStress : 0);
        if (breakers[i] || s2 >= 100) { st.breakdowns++; s2 = par.breakReset; }
        m.stress = Math.min(100, Math.max(0, s2));
      });
      st.injuries += injN;
      const g = q.pay * (out === 'win' ? 1 : out === 'ret' ? par.payRetreat : par.payWipe);
      gold += g; st.income += g; st.taken++; st[out]++; st.starSum += q.star; st.sizeSum += q.size;
      if (out === 'win') {
        if (B() < par.matStar[q.star - 1]) st.mats++;
        if (q.shape === 'L4') st.mats++;
        for (const m of sq) {
          const d = m.lvl - q.lvl, xs = d <= 0 ? 1 : par.xpBelow[Math.min(4, d)];
          m.xp += xs;
          while (m.lvl - 1 < par.curve.length && m.xp >= par.curve[m.lvl - 1] - 1e-9) { m.xp -= par.curve[m.lvl - 1]; m.lvl++; }
        }
      }
      if (log) log(`  → q${q.id} ${out} (win ${w.toFixed(0)}%${nb ? `, ${nb} breakdown` : ''}) +${g.toFixed(0)} gold, ${injN} injur${injN === 1 ? 'y' : 'ies'}`);
    }
    // reserve the best leftover if it beats the current reserve
    const left = scored.filter(x => x.q !== reserve && (!pick || x.q !== pick.q) && x.q.last > week).sort((a, b) => b.ev - a.ev)[0];
    if (left && left.ev > 0) {
      const cur = reserve ? scored.find(x => x.q === reserve) : null;
      const curEv = reserve ? (cur ? cur.ev : -Infinity) : -Infinity;
      if (left.ev > curEv) { if (reserve) st.resReplaced++; reserve = left.q; st.resMade++; if (log) log(`  reserve q${left.q.id} (to week ${left.q.last})`); }
    }
    if (reserve && reserve.last <= week) { st.resExpired++; if (log) log(`  reserved q${reserve.id} expires unused`); reserve = null; }
    // stand-in building sink (forge / buildings later)
    if (par.bankCapP > 0 && roster.length >= par.rosterPerSize * ms) { const cap = par.bankCapP * P(median(roster.map(m => m.lvl))); if (gold > cap) { st.build += gold - cap; gold = cap; } }
    // week-end metrics
    const injured = roster.filter(m => m.inj > 0).length;
    st.injCarried += roster.reduce((a, m) => a + m.inj, 0) / roster.length;
    const low = gold < P(median(roster.map(m => m.lvl)));
    if (low) st.goldLow++;
    if (low && injured >= roster.length / 2) { st.streak++; if (st.streak >= 3) st.spiral = 1; } else st.streak = 0;
    if (week === 10 || week === 20 || week === 40 || week === par.weeks) {
      const ls = roster.map(m => m.lvl);
      st.snaps[week] = { n: roster.length, mean: ls.reduce((a, b) => a + b, 0) / ls.length, max: Math.max(...ls), gold };
    }
  }
  st.finalGold = gold;
  return st;
}

export function runConfig(par, runs, seed0) {
  const acc = [];
  for (let i = 0; i < runs; i++) acc.push(runOne(par, seed0 + i));
  const m = f => acc.reduce((a, s) => a + f(s), 0) / acc.length;
  const W = par.weeks;
  const spend = m(s => s.treat + s.calm + s.recruit);
  const buildWk = m(s => s.build) / par.weeks;
  const snap = wk => ({ n: m(s => s.snaps[wk].n), mean: m(s => s.snaps[wk].mean), max: m(s => s.snaps[wk].max), gold: m(s => s.snaps[wk].gold) });
  const resMade = m(s => s.resMade);
  return {
    t: par.t, s: par.s, r: par.r, pol: par.pol, runs, seed0,
    incomeWk: m(s => s.income) / W, buildWk, buildSh: m(s => s.build / (par.startGold + s.income)),
    treatWk: m(s => s.treat) / W, calmWk: m(s => s.calm) / W, recruitWk: m(s => s.recruit) / W,
    treatSh: m(s => s.treat) / spend, calmSh: m(s => s.calm) / spend, recruitSh: m(s => s.recruit) / spend,
    surplus: m(s => s.finalGold / (par.startGold + s.income)), finalGold: m(s => s.finalGold),
    snaps: { 10: snap(10), 20: snap(20), 40: snap(Math.min(40, W)) },
    benched: m(s => s.benched) / W, injCarried: m(s => s.injCarried) / W, injPer10: m(s => s.injuries) / W * 10,
    breakPer10: m(s => s.breakdowns) / W * 10, mats40: m(s => s.mats),
    fix4: 4 * (par.t + par.s), fix4inj: 4 * par.t,
    spiral: m(s => s.spiral), goldLowSh: m(s => s.goldLow) / W,
    resMade, resUsed: m(s => s.resUsed) / Math.max(1e-9, resMade), resExpired: m(s => s.resExpired) / Math.max(1e-9, resMade),
    resReplaced: m(s => s.resReplaced) / Math.max(1e-9, resMade), resPerRun: resMade, resUsedRun: m(s => s.resUsed),
    choice: m(s => s.choice) / W, recruits: m(s => s.recruits),
    winSh: m(s => s.win) / Math.max(1e-9, m(s => s.taken)), retSh: m(s => s.ret) / Math.max(1e-9, m(s => s.taken)), wipeSh: m(s => s.wipe) / Math.max(1e-9, m(s => s.taken)),
    starMean: m(s => s.starSum) / Math.max(1e-9, m(s => s.taken)), sizeMean: m(s => s.sizeSum) / Math.max(1e-9, m(s => s.taken)),
  };
}

// ---------- reporting ----------
const pc = x => (100 * x).toFixed(0);
const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2), f0 = x => x.toFixed(0);
export const HEAD = '| pol | t | s | r | income/wk | spend treat / calm / recruit %  | surplus @40 % | roster n @10/20/40 | mean Lv @10/20/40 | benched % | inj carried/merc | breakdowns/10wk | fix 4-wipe (P) | spiral % | reserve used / expired % | real choice % | win/ret/wipe % |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
export function row(x) {
  const sn = x.snaps;
  return `| ${x.pol} | ${x.t} | ${x.s} | ${x.r} | ${f0(x.incomeWk)} | ${pc(x.treatSh)} / ${pc(x.calmSh)} / ${pc(x.recruitSh)} | ${pc(x.surplus)} | ${f1(sn[10].n)} / ${f1(sn[20].n)} / ${f1(sn[40].n)} | ${f1(sn[10].mean)} / ${f1(sn[20].mean)} / ${f1(sn[40].mean)} | ${pc(x.benched)} | ${f2(x.injCarried)} | ${f1(x.breakPer10)} | ${f2(x.fix4)} | ${f1(100 * x.spiral)} | ${pc(x.resUsed)} / ${pc(x.resExpired)} | ${pc(x.choice)} | ${pc(x.winSh)} / ${pc(x.retSh)} / ${pc(x.wipeSh)} |`;
}

const SELF = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const args = process.argv.slice(2), cmd = args[0] || 'sweep';
  const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
  const par = { ...PAR, pol: 'main' };
  for (const [k, v] of Object.entries(opt)) if (k in PAR && !Array.isArray(PAR[k])) par[k] = Number(v);
  const runs = +(opt.runs || 2000), seed0 = +(opt.seed0 || 1);
  fs.mkdirSync(RAW, { recursive: true });
  if (cmd === 'trace') {
    const lines = [];
    const st = runOne({ ...par, pol: opt.pol || 'main', weeks: +(opt.weeks || par.weeks) }, +(opt.seed || 1), l => lines.push(l));
    console.log(lines.join('\n')); console.log(JSON.stringify({ ...st, snaps: undefined, finalGold: st.finalGold }));
  } else if (cmd === 'one') {
    const pols = (opt.pol || 'main').split(',');
    console.log(HEAD);
    const out = [];
    for (const pol of pols) { const x = runConfig({ ...par, pol }, runs, seed0); out.push(x); console.log(row(x)); }
    const file = path.join(RAW, `c-one-t${par.t}-s${par.s}-r${par.r}-seed${seed0}.json`);
    fs.writeFileSync(file, JSON.stringify(out, null, 1));
    for (const x of out) console.log(`${x.pol}: income ${f0(x.incomeWk)}/wk; treat ${f0(x.treatWk)} calm ${f0(x.calmWk)} recruit ${f0(x.recruitWk)} /wk; final gold ${f0(x.finalGold)}; build ${f0(x.buildWk)}/wk (${pc(x.buildSh)}% of income); gold @10/20/40 ${f0(x.snaps[10].gold)}/${f0(x.snaps[20].gold)}/${f0(x.snaps[40].gold)}; max Lv @40 ${f1(x.snaps[40].max)}; recruits ${f1(x.recruits)}; injuries/10wk ${f1(x.injPer10)}; mats/40wk ${f1(x.mats40)}; star ${f2(x.starMean)} size ${f2(x.sizeMean)}; reserves/run ${f1(x.resPerRun)} (used ${f1(x.resUsedRun)}, replaced ${pc(x.resReplaced)}%); weeks gold<1P ${pc(x.goldLowSh)}%; fix inj-only ${f2(x.fix4inj)} P`);
  } else if (cmd === 'sweep') {
    const ts = (opt.ts || '0.08,0.12,0.18,0.25').split(',').map(Number), ss = (opt.ss || '0.06,0.10,0.15').split(',').map(Number), rs = (opt.rs || '0.5,1.0,1.5').split(',').map(Number);
    for (const pol of (opt.pol || 'main,greedy,cautious').split(',')) {
      const out = [];
      console.log(`\n### ${pol} · runs ${runs} · seeds ${seed0}-${seed0 + runs - 1}\n`); console.log(HEAD);
      for (const t of ts) for (const s of ss) for (const r of rs) { const x = runConfig({ ...par, pol, t, s, r }, runs, seed0); out.push(x); console.log(row(x)); }
      fs.writeFileSync(path.join(RAW, `c-sweep-${pol}-r${rs.join("_")}-seed${seed0}.json`), JSON.stringify(out, null, 1));
    }
  }
}
