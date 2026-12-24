// The mock's own small week: work fills tiles in order, a tile takes one work, each makes its good, inputs may run out.
const clone = o => JSON.parse(JSON.stringify(o)), sum = a => a.reduce((x, y) => x + y, 0);
const nice = g => (typeof FNAME !== 'undefined' && FNAME[g] || { 'frost-essence': 'Iced drinks' }[g] || g.replace(/-/g, ' ')).replace(/^./, c => c.toUpperCase()), n1 = x => { const r = Math.round(x * 10) / 10; return Math.abs(r) >= 10 ? String(Math.round(r)) : String(r); };
const goodsOf = B => B.facs || [...(B.b === 'farm' ? ['vegetables'] : []), ...B.ups.filter(u => u.kind === 'good' && u.own && !u.off).map(u => u.g)];
const lockedGoods = B => B.ups.filter(u => u.kind === 'good' && !u.own);
const lvOf = (B, u) => UNITS[u].lv[B.skill] || 1, here = B => B.staff.filter(u => !(B.away || []).includes(u)), wOf = (B, u) => W(lvOf(B, u)) * (1 + (B.mod?.[u] || 0));
const togs = B => B.ups.filter(u => u.kind === 'tog' && u.own).map(u => ({ ...u, ...(B.tog[u.id] ||= { on: false, lv: u.t }) }));
const NET = [0, 0, .25, .35, .45], work = B => sum(here(B).map(u => wOf(B, u))), tilePrice = (B, k = 0) => 10 + B.tiles.length + k - 2;
const togUse = (B, t) => NET[t.lv] * work(B) / .201;
const BONUS_MAX = .3, BONUS_FULL = 200; // v5's own rule (base/bonus.ts): +30% at the most, at 200 Value stars held
const bonusOf = B => B.kind === 'prestige' ? BONUS_MAX * Math.min(1, B.relics / BONUS_FULL) : 0;
// every part of the effectiveness, so the calculation can be shown
const effParts = B => [{ n: 'Tier', s: `T${B.tier}`, v: .1 * sum(B.ups.filter(u => u.kind === 'step' && u.own && !u.off).map(() => 1)) }, ...togs(B).filter(t => t.on && !t.off).map(t => ({ n: t.name, g: t.g, v: 2 * NET[t.lv] })), ...(B.kind && B.gl?.all ? [{ n: 'Gold levels', s: `${B.gl.all}`, v: .1 * B.gl.all }] : []), ...(B.kind === 'prestige' ? [{ n: 'Relics held', s: String(B.relics), v: bonusOf(B) }] : [])];
const eff = B => 1 + sum(effParts(B).map(p => p.v)), effG = (B, g) => eff(B) + .1 * (B.gl?.[g] || 0), yieldOf = (B, g) => Y[g] * effG(B, g);
const goldCost = n => Math.round(1085 * 1.5 ** n);
function plan(B, plots) { // plots: [{ u, tiles }], each worker on their own; without them the workers take the tiles in order
  if (B.kind) return null;
  const avail = {}, made = {}, used = {}, mk = (g, cap, crew) => ({ g, cap, crew, share: 0, who: [], miss: [] }), crew = here(B).map(u => ({ u, lv: lvOf(B, u), w: wOf(B, u) }));
  const res = plots ? plots.flatMap(p => { const c = crew.find(x => x.u === p.u); return p.tiles.map((g, i) => mk(g, c ? Math.max(0, Math.min(1, wOf(B, p.u) - i)) : 0, c ? [c] : [])); }) : B.tiles.map(g => mk(g, 1, crew));
  for (const g of new Set([...Object.keys(B.stock), ...Object.keys(B.flow)])) avail[g] = (B.stock[g] || 0) + Math.max(0, B.flow[g] || 0);
  for (const t of togs(B)) if (t.on && !t.off) used[t.g] = (used[t.g] || 0) + togUse(B, t);
  for (const r of res) { if (!r.g || !goodsOf(B).includes(r.g)) continue; const inp = IN[r.g] || {}, u = yieldOf(B, r.g); let max = r.cap; for (const [i, k] of Object.entries(inp)) { const m = (avail[i] || 0) / (k * u); if (m < .999 * r.cap) { max = Math.min(max, m); r.miss.push(i); } }
    const gate = GATE[TG[r.g]]; for (const c of r.crew) { if (c.w < .01 || r.share > max - .01) continue; if (c.lv < gate) { r.gate = gate; continue; } const d = Math.min(c.w, max - r.share); if (d <= 0) continue; c.w -= d; r.share += d; r.who.push(c.u); } if (r.who.length) r.gate = 0;
    made[r.g] = (made[r.g] || 0) + r.share * u; avail[r.g] = (avail[r.g] || 0) + r.share * u; for (const [i, k] of Object.entries(inp)) { const q = r.share * u * k; avail[i] -= q; used[i] = (used[i] || 0) + q; } }
  return { e: eff(B), res, made, used, idle: sum(crew.map(c => c.w)), net: g => (B.flow[g] || 0) + (made[g] || 0) - (used[g] || 0) };
}
function autoPaint(B, n = B.tiles.length) { // checked goods, the lowest stock after a week's use first; below its lower limit a good goes first; past its make-until never
  const gs = goodsOf(B).filter(g => !B.off?.[g]), out = Array(n).fill(null), top = Math.max(...here(B).map(u => lvOf(B, u)), 1), left = {}; for (const g of gs) left[g] = (B.stock[g] || 0) + (B.flow[g] || 0);
  const ok = g => GATE[TG[g]] <= top && !(B.until?.[g] && left[g] >= B.until[g]) && Object.keys(IN[g] || {}).every(i => (B.stock[i] || 0) + (left[i] || 0) > .5), score = g => ((B.floor?.[g] || 0) > left[g] ? -1000 * (B.prio?.[g] || 1) : 0) + left[g];
  for (let k = 0; k < n; k++) { const g = gs.filter(ok).sort((a, b) => score(a) - score(b))[0]; if (!g) break; out[k] = g; left[g] += yieldOf(B, g); for (const [i, q] of Object.entries(IN[g] || {})) if (i in left) left[i] -= q * yieldOf(B, g); }
  const o = goodsOf(B); return out.sort((a, b) => (a ? o.indexOf(a) : 99) - (b ? o.indexOf(b) : 99));
}
const drink = B => { const on = B.items.filter(([g]) => B.isOn[g] && (g === 'water' || (B.stock[g] || 0) + (B.flow[g] || 0) > 0)), items = 2.01 * (on.length - 1) + 1, staff = work(B) * eff(B) * 10 / B.people; return { on: on.map(x => x[0]), items, staff, total: items + staff }; };
const prest = B => { const w = work(B) * eff(B); return { w, total: w * 10 }; };
