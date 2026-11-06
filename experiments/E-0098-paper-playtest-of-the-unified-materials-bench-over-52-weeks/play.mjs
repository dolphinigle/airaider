// E-0098: engine-assisted paper playtest of the unified materials bench (D-0403).
// A greedy player plays 52 weeks per stage: 4 dealt orders, stock from quest drops, a Market, rerolls, labour.
// usage: node play.mjs [seeds=60] ; node play.mjs log  (prints a readable text-UI log of weeks 1-3 and 30 of stage 2)
const ELEM = ['Fire', 'Ice', 'Thunder', 'Holy', 'Dark', 'Physical'];
const E = ELEM.length;
const STARW = [15, 30, 30, 18, 7];
const BANDS = ['Miss', 'Fair', 'Good', 'Superb'];
const BAND_MULT = [0, 0.5, 1.0, 1.6];
const STAGES = {
  1: { name: 'stage 1 (tier I, 2-3 picks)', tiers: [1, 0, 0], picks: 3, labour: 6, drops: 5 },
  2: { name: 'stage 2 (30% tier II, 3 picks)', tiers: [0.7, 0.3, 0], picks: 3, labour: 7, drops: 5 },
  3: { name: 'stage 3 (tiers I-III, 4 picks)', tiers: [0.4, 0.4, 0.2], picks: 4, labour: 8, drops: 6 },
};
const CFG = JSON.parse(process.env.CFG || '{}');
const SHELF = CFG.shelf ?? 16, ORDERS = 4, MARKET = CFG.market ?? 6, BUY_MAX = CFG.buy ?? 2, RECAST_COST = CFG.hone ? 8 : 6;

function makeRng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function run(stageKey, seed, log) {
  const rnd = makeRng(seed);
  const st = STAGES[stageKey];
  const pickW = (w) => { let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
  const star = () => 1 + pickW(STARW);
  const tierRoll = () => { const r = rnd(); let c = 0; for (let i = 0; i < 3; i++) { c += st.tiers[i]; if (r < c) return i + 1; } return 1; };
  let nextId = 1;
  function mat() {
    const t = tierRoll(); const v = new Array(E).fill(0);
    const es = []; while (es.length < t) { const e = Math.floor(rnd() * E); if (!es.includes(e)) es.push(e); }
    for (const e of es) v[e] = t === 1 ? 1 + pickW([2, 3, 3, 2]) : 1 + pickW([3, 3, 2]);
    return { id: nextId++, v, s: star(), t };
  }
  const pts = (v) => v.reduce((a, b) => a + b, 0);
  const cost = (m) => Math.round(5 * pts(m.v) * (1 + 0.35 * (m.s - 1)));
  const name = (m) => { const parts = []; m.v.forEach((a, e) => { if (a) parts.push(ELEM[e][0] + a); }); return parts.join(' ') + ' ★' + m.s; };
  function order(fromStock) {
    const k = 2 + Math.floor(rnd() * (st.picks - 1)); const t = new Array(E).fill(0);
    for (let i = 0; i < k; i++) { const m = fromStock && stock.length ? stock[Math.floor(rnd() * stock.length)] : mat(); for (let e = 0; e < E; e++) t[e] += m.v[e]; }
    const bonus = rnd() < 0.5 ? (rnd() < 0.5 ? 3 : 4) : 0;
    return { t, bonus, points: pts(t) };
  }
  const tstr = (t) => t.map((a, e) => a ? ELEM[e] + ' ' + a : '').filter(Boolean).join(' · ');
  function combos(n, kmax) { const out = []; const rec = (s, c) => { if (c.length) out.push(c.slice()); if (c.length === kmax) return; for (let i = s; i < n; i++) { c.push(i); rec(i + 1, c); c.pop(); } }; rec(0, []); return out; }
  const comboCache = {};
  const getCombos = (n, k) => comboCache[n + ',' + k] ??= combos(n, k);
  function evalSet(ms, o) {
    const sum = new Array(E).fill(0); let s = 0;
    for (const m of ms) { for (let e = 0; e < E; e++) sum[e] += m.v[e]; s += m.s; }
    let err = 0; for (let e = 0; e < E; e++) err += Math.abs(sum[e] - o.t[e]);
    if (err > 2) return null;
    const avg = s / ms.length; const cap = err === 0 ? 3 : err === 1 ? (CFG.cap1 ?? 2) : (CFG.cap2 ?? 1);
    const q = avg >= 4 ? 3 : avg >= 3 ? 2 : avg >= 2 ? 1 : 0;
    const band = Math.min(cap, q); if (band === 0) return null;
    const bonusOk = o.bonus && avg >= o.bonus;
    const pay = Math.round(10 * o.points * BAND_MULT[band] * (bonusOk ? 1.25 : 1));
    return { err, avg, band, bonusOk, pay };
  }
  // best set for an order from a pool; `must` = a material that must be included (market buy)
  function bestFor(pool, o, must) {
    let best = null; const cs = getCombos(pool.length, st.picks);
    for (const c of cs) {
      const ms = c.map((i) => pool[i]);
      if (must && !ms.includes(must)) continue;
      const r = evalSet(ms, o); if (!r) continue;
      const net = r.pay - (must ? cost(must) : 0);
      if (!best || net > best.net) best = { ms, r, net };
    }
    return best;
  }
  let stock = Array.from({ length: 8 }, mat); let gold = 0;
  const S = { weeks: 0, anyDeliv: 0, deliv: 0, crafts: 0, gold: 0, bands: [0, 0, 0, 0], stockSum: 0, lowStock: 0, buys: 0, rerolls: 0, rerollUp: 0, bonusMet: 0, bonusAsked: 0, tension: 0, optionSum: 0, errBuckets: [0, 0, 0], sold: 0 };
  const logLines = [];
  const L = (s) => { if (log) logLines.push(s); };
  for (let w = 1; w <= 52; w++) {
    for (let i = 0; i < st.drops; i++) stock.push(mat());
    const orders = Array.from({ length: ORDERS }, (_, i) => order(i < Math.round((CFG.sbf ?? 0) * ORDERS)));
    const market = Array.from({ length: MARKET }, mat);
    let labour = st.labour; let weekGold = 0; let delivered = 0;
    // stock cap: sell the cheapest overflow at 40%
    if (stock.length > SHELF) { stock.sort((a, b) => cost(b) - cost(a)); const drop = stock.splice(SHELF); const g = drop.reduce((a, m) => a + Math.round(0.4 * cost(m)), 0); weekGold += g; S.sold += drop.length; }
    L(`\n=== WEEK ${w} · gold ${gold} · labour ${labour} · shelf ${stock.length}/${SHELF} ===`);
    L('STOCK  ' + stock.map((m) => name(m)).join(' | '));
    orders.forEach((o, i) => L(`ORDER ${i + 1}  needs ${tstr(o.t)}${o.bonus ? '   bonus ★' + o.bonus + '+' : ''}   (${o.points} pts)`));
    L('MARKET ' + market.map((m) => name(m) + ' ' + cost(m) + 'g').join(' | '));
    // option counting
    let weekOptions = 0, anyFromStock = false;
    orders.forEach((o) => { const b = bestFor(stock, o); if (b) { anyFromStock = true; } });
    if (anyFromStock) S.anyDeliv++;
    orders.forEach((o) => { const cs = getCombos(stock.length, st.picks); for (const c of cs) { const r = evalSet(c.map((i) => stock[i]), o); if (r && r.band >= 2) weekOptions++; } });
    S.optionSum += weekOptions;
    // greedy play
    const done = new Set(); let buysLeft = BUY_MAX;
    while (labour > 0) {
      let best = null;
      orders.forEach((o, i) => {
        if (done.has(i)) return;
        const b = bestFor(stock, o); if (b && (!best || b.net > best.net)) best = { i, ...b, buy: null };
        if (buysLeft > 0) for (const m of market) { const pool = stock.concat([m]); const bb = bestFor(pool, o, m); if (bb && (!best || bb.net > best.net)) best = { i, ...bb, buy: m }; }
      });
      if (!best || best.net <= 0) break;
      const o = orders[best.i]; let ms = best.ms; let r = best.r;
      if (best.buy) { gold -= cost(best.buy); weekGold -= cost(best.buy); S.buys++; buysLeft--; market.splice(market.indexOf(best.buy), 1); stock.push(best.buy); }
      labour -= 1;
      L(`> ORDER ${best.i + 1}: ${ms.map(name).join(' + ')}${best.buy ? '   (bought ' + name(best.buy) + ' for ' + cost(best.buy) + 'g)' : ''}`);
      L(`   sums ${tstr(ms.reduce((t, m) => t.map((a, e) => a + m.v[e]), new Array(E).fill(0)))}  off by ${r.err}  avg ★${r.avg.toFixed(1)}  → ${BANDS[r.band]}  pays ${r.pay}g`);
      // tension: is there a lower-error set with fewer pay?
      // rerolls: Recast the lowest-star material, keep better; up to 2 per craft, while labour spare beyond remaining orders
      let tries = 0;
      while (tries < 2 && labour > 0 && r.band < 3) {
        const low = ms.slice().sort((a, b) => a.s - b.s)[0]; if (low.s >= 5) break;
        const old = low.s; let ns; if (CFG.hone) { ns = rnd() < 0.6 ? Math.min(5, old + 1) : old; } else { ns = star(); }
        S.rerolls++; labour -= 1; gold -= RECAST_COST; weekGold -= RECAST_COST; tries++;
        if (ns > low.s) low.s = ns;
        const r2 = evalSet(ms, o);
        L(`   [r] Recast ${name({ ...low, s: old })} → ★${ns} ${ns > old ? 'kept new' : 'kept old'}  (−${RECAST_COST}g)`);
        if (r2) { if (r2.band > r.band) { S.rerollUp++; L(`   now avg ★${r2.avg.toFixed(1)} → ${BANDS[r2.band]}  pays ${r2.pay}g`); } r = r2; }
      }
      stock = stock.filter((m) => !ms.includes(m)); done.add(best.i);
      gold += r.pay; weekGold += r.pay; S.crafts++; S.bands[r.band]++; S.errBuckets[r.err]++; delivered++;
      if (o.bonus) { S.bonusAsked++; if (r.bonusOk) S.bonusMet++; }
    }
    L(`WEEK ${w}: delivered ${delivered}, net ${weekGold >= 0 ? '+' : ''}${weekGold}g, labour left ${labour}`);
    S.weeks++; S.deliv += delivered; S.gold += weekGold; S.stockSum += stock.length; if (stock.length < 4) S.lowStock++;
  }
  return log ? logLines.join('\n') : S;
}

if (process.argv[2] === 'log') {
  console.log(run(1, 7, true).split('\n').slice(0, 40).join('\n'));
  console.log('\n--- stage 2, weeks 1-2 ---');
  console.log(run(2, 11, true).split('\n').slice(0, 36).join('\n'));
  process.exit(0);
}
const seeds = +process.argv[2] || 60;
console.log('stage | ≥1 fillable from stock | crafts/wk | gold/wk | band Fair/Good/Superb % | shelf avg | weeks shelf<4 | buys/wk | rerolls/craft | rerolls that raised band | bonus met | options(Good+)/wk | exact/off1/off2 %');
for (const k of [1, 2, 3]) {
  const T = { weeks: 0, anyDeliv: 0, deliv: 0, crafts: 0, gold: 0, bands: [0, 0, 0, 0], stockSum: 0, lowStock: 0, buys: 0, rerolls: 0, rerollUp: 0, bonusMet: 0, bonusAsked: 0, optionSum: 0, errBuckets: [0, 0, 0] };
  for (let s = 1; s <= seeds; s++) { const S = run(k, s * 7919); for (const f in T) { if (Array.isArray(T[f])) T[f] = T[f].map((x, i) => x + S[f][i]); else T[f] += S[f]; } }
  const c = T.crafts, wk = T.weeks, bs = T.bands;
  console.log(`${k} | ${(100 * T.anyDeliv / wk).toFixed(0)}% | ${(c / wk).toFixed(2)} | ${(T.gold / wk).toFixed(0)} | ${(100 * bs[1] / c).toFixed(0)}/${(100 * bs[2] / c).toFixed(0)}/${(100 * bs[3] / c).toFixed(0)} | ${(T.stockSum / wk).toFixed(1)} | ${(100 * T.lowStock / wk).toFixed(0)}% | ${(T.buys / wk).toFixed(2)} | ${(T.rerolls / c).toFixed(2)} | ${(100 * T.rerollUp / Math.max(T.rerolls, 1)).toFixed(0)}% | ${(100 * T.bonusMet / Math.max(T.bonusAsked, 1)).toFixed(0)}% | ${(T.optionSum / wk).toFixed(0)} | ${(100 * T.errBuckets[0] / c).toFixed(0)}/${(100 * T.errBuckets[1] / c).toFixed(0)}/${(100 * T.errBuckets[2] / c).toFixed(0)}`);
}
