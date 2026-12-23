// The mock's own small week: work fills tiles in order, a tile takes one work, each makes its good, inputs may run out.
const clone = o => JSON.parse(JSON.stringify(o)), sum = a => a.reduce((x, y) => x + y, 0);
const nice = g => ({ 'frost-essence': 'Iced drinks' }[g] || g.replace(/-/g, ' ')).replace(/^./, c => c.toUpperCase()), n1 = x => { const r = Math.round(x * 10) / 10; return Math.abs(r) >= 10 ? String(Math.round(r)) : String(r); };
const own = (B, id) => !!B.ups.find(u => u.id === id)?.own;
const goodsOf = B => [...(B.b === 'farm' ? ['vegetables'] : []), ...B.ups.filter(u => u.kind === 'good' && u.own).map(u => u.g)];
const lockedGoods = B => B.ups.filter(u => u.kind === 'good' && !u.own);
const lvOf = (B, u) => UNITS[u].lv[B.skill] || 1, here = B => B.staff.filter(u => !(B.away || []).includes(u));
const togs = B => B.ups.filter(u => u.kind === 'tog' && u.own).map(u => ({ ...u, ...(B.tog[u.id] ||= { on: false, lv: u.t }) }));
const NET = [0, 0, .25, .35, .45], eff = B => 1 + .1 * (B.tier - 1) + sum(togs(B).filter(t => t.on).map(t => 2 * NET[t.lv]));
const work = B => sum(here(B).map(u => W(lvOf(B, u)))), tilePrice = B => 10 + B.tiles.length - 2;
const togUse = (B, t) => NET[t.lv] * work(B) / (.15 + .1 * t.t);
function plan(B) {
  if (B.kind) return null;
  const e = eff(B), avail = {}, res = B.tiles.map(g => ({ g, share: 0, who: [], miss: [] })), crew = here(B).map(u => ({ u, lv: lvOf(B, u), w: W(lvOf(B, u)) })), made = {}, used = {};
  for (const g of new Set([...Object.keys(B.stock), ...Object.keys(B.flow)])) avail[g] = (B.stock[g] || 0) + Math.max(0, B.flow[g] || 0);
  for (const t of togs(B)) if (t.on) used[t.g] = (used[t.g] || 0) + togUse(B, t);
  for (const r of res) { if (!r.g) continue; const inp = IN[r.g] || {}, u = Y[r.g] * e; let max = 1; for (const [i, k] of Object.entries(inp)) { const m = (avail[i] || 0) / (k * u); if (m < .999) { max = Math.min(max, m); r.miss.push(i); } }
    let gate = GATE[TG[r.g]]; for (const c of crew) { if (c.w < .01 || r.share > max - .01) continue; if (c.lv < gate) { r.gate = gate; continue; } const d = Math.min(c.w, max - r.share); if (d <= 0) continue; c.w -= d; r.share += d; r.who.push(c.u); r.gate = 0; }
    made[r.g] = (made[r.g] || 0) + r.share * u; avail[r.g] = (avail[r.g] || 0) + r.share * u; for (const [i, k] of Object.entries(inp)) { const q = r.share * u * k; avail[i] -= q; used[i] = (used[i] || 0) + q; } }
  return { e, res, made, used, idle: sum(crew.map(c => c.w)), net: g => (B.flow[g] || 0) + (made[g] || 0) - (used[g] || 0) };
}
function autoPaint(B) { // checked goods, the lowest stock after a week's use first; below its lower limit a good goes first
  const gs = goodsOf(B).filter(g => !B.off?.[g]); if (!gs.length) return; const n = B.tiles.length, top = Math.max(...here(B).map(u => lvOf(B, u)), 1); B.tiles = Array(n).fill(null); const u = g => Y[g] * eff(B), left = {}; for (const g of gs) left[g] = (B.stock[g] || 0) + (B.flow[g] || 0);
  const ok = g => GATE[TG[g]] <= top && Object.keys(IN[g] || {}).every(i => (B.stock[i] || 0) + (left[i] || 0) > .5);
  for (let k = 0; k < n; k++) { const c = gs.filter(ok); if (!c.length) break; const score = g => ((B.floor?.[g] || 0) > left[g] ? -1000 * (B.prio?.[g] || 1) : 0) + left[g]; c.sort((a, b) => score(a) - score(b)); const g = c[0]; B.tiles[k] = g; left[g] += u(g); for (const [i, q] of Object.entries(IN[g] || {})) if (i in left) left[i] -= q * u(g); }
  const o = goodsOf(B); B.tiles.sort((a, b) => (a ? o.indexOf(a) : 99) - (b ? o.indexOf(b) : 99));
}
const drink = B => { const on = B.items.filter(([g]) => B.isOn[g] && (g === 'water' || (B.stock[g] || 0) + (B.flow[g] || 0) > 0)); return { items: 2.01 * (on.length - 1) + 1, staff: work(B) * .5, total: 2.01 * (on.length - 1) + 1 + work(B) * .5 }; };
const prest = B => { const bonus = .2 * (1 - Math.exp(-B.relics / 30)), w = work(B) * (eff(B)) * 1.4; return { w, bonus, total: w * (1 + bonus) }; };
