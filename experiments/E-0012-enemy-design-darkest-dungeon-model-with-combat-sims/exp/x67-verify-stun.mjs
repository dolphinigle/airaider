// x67 verify: merc turns lost to Stun by the number of stunners in a pack (0 / 1 / 2+) and whether a 2nd stunner can stun from where it stands. node exp/x67-verify-stun.mjs [n=400]
const B = new URL('..', import.meta.url).pathname, a0 = process.argv; process.argv = [a0[0], B + 'exp/x67-kits-packs.mjs', 'noop'];
const X = await import(B + 'exp/x67-kits-packs.mjs'); process.argv = a0;
const E = await import(B + 'sim/engine.mjs'), EN = await import(B + 'sim/enemies.mjs'), { hpM } = await import(B + 'exp/x5-mechanics.mjs'), { withParams } = await import(B + 'sim/params.mjs');
const { heuristic } = await import(B + 'sim/policy.mjs'), { squad } = await import(B + 'sim/mercs.mjs');
const L = 5, n = +(process.argv[2]?.split('=')[1] || 400); hpM(L); const P = withParams({}), FAMS = ['Bandits', 'Cult', 'Undead', 'Beasts', 'Constructs'];
const stunAbs = d => d.abilities.filter(a => (a.statuses || []).some(s => s.k === 'Stun'));
const by = {}; const fromOf = new Set();
for (const [arm, R, kits] of [['random', {}, 'fixed'], ['random+dealt', {}, 'dealt'], ['-stun1', { ...X.RULES_ALL, stun1: 0 }, 'fixed'], ['-stun1 dealt', { ...X.RULES_ALL, stun1: 0 }, 'dealt']])
  for (let s = 1; s <= n; s++) { const fam = FAMS[s % 5], r = EN.rng(s * 1009 + L * 13);
    for (let i = 0; i < 3; i++) { const p = X.packOf(L, 4, r, fam, R, { kits }); if (!p) continue; let at = 1, k = 0, live = 0;
      for (const d of p.foes) { const sa = stunAbs(d); if (sa.length) { k++; sa.forEach(a => fromOf.add(a.name + ' from ' + a.from.join(''))); if (sa.some(a => a.from.some(x => x >= at && x < at + d.size))) live++; } at += d.size; }
      const f = E.newFight({ mercs: squad(s, L).map(x => E.mercUnit(x, P)), foes: p.foes, seed: s * 31 + i, params: P, log: false, events: true }); E.runFight(f, heuristic);
      const lost = f.ev.filter(e => e.t === 'lost' && f.units[e.id].merc).length, key = `${arm} stunners ${Math.min(k, 2)}${k >= 2 ? ` (can stun from start rank: ${Math.min(live, 2)})` : ''}`; (by[key] ||= []).push(lost); } }
console.log(`=== stunners · Lv ${L} · ${n} seeds × 3 packs per arm · merc turns lost per fight (heuristic, designed squad)`);
for (const [k, xs] of Object.entries(by).sort()) console.log(`${k.padEnd(52)} n ${String(xs.length).padStart(4)}  lost/fight ${(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2)}`);
console.log('stun abilities seen: ' + [...fromOf].join('; '));
