// E-0012 X67 adversarial verify (x67-verify.md). Throwaway: imports the sim and x67, owns no rules; every variant is a local copy of a foe def.
//   node exp/x67-verify.mjs dot   [m=300]        area+DoT decomposition: as is / no DoT / DoT priced by power / DoT turned into upfront damage; full, 50%, 25% starts
//   node exp/x67-verify.mjs spike [m=600]        big single hits: spike rate, what caused each spike (foes hitting the victim, biggest hit), target-relative clamp, any-rank reach
//   node exp/x67-verify.mjs packs [s0=1 s1=300]  random-pack attribution (family roles only / placement only), dealt vs fixed, -stun1 identity
//   node exp/x67-verify.mjs brute [m=600]        concentrated HP: Brute vs the same Brute split in two (same total HP and damage per round) vs 2 Bruisers
//   node exp/x67-verify.mjs speed [m=300]        E4 "kill it before it acts": speed band × HP × a focus-the-fast-foe player
//   node exp/x67-verify.mjs syn   [m=300]        T9 with the Mark riding on a hit; payoff hit size vs the C4 clamp
//   node exp/x67-verify.mjs solo  [n=300]        1-merc quests: one standard foe vs one Fodder (t 0.5) vs a standard foe at half HP
const B = new URL('..', import.meta.url).pathname, args = process.argv.slice(2), cmd = args[0] || 'dot';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const argv0 = process.argv; process.argv = [argv0[0], B + 'exp/x67-kits-packs.mjs', 'noop'];
const X = await import(B + 'exp/x67-kits-packs.mjs'); process.argv = argv0;   // packOf, RULES_ALL; adds the ProbeH/ProbeM families
const E = await import(B + 'sim/engine.mjs'), S = await import(B + 'sim/statuses.mjs');
const { withParams } = await import(B + 'sim/params.mjs');
const { heuristic, score } = await import(B + 'sim/policy.mjs');
const { squad, mercAt, teamScore } = await import(B + 'sim/mercs.mjs');
const { ABILITIES } = await import(B + 'sim/abilities.mjs');
const EN = await import(B + 'sim/enemies.mjs'); const { K, H, F, mercHP, speedAt, ROLES, FAMILIES, buildFoe, foeAbility, rng } = EN;
const { snap, fightMetrics, mean } = await import(B + 'sim/metrics.mjs');
const { hpM } = await import(B + 'exp/x5-mechanics.mjs');
const L = +(opt.L || 5); hpM(L); const P = withParams({});
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]); return `${(mean(d) >= 0 ? '+' : '') + pct(mean(d))}±${pct(1.96 * sd(d) / Math.sqrt(d.length))}`; };
const rate = (xs) => `${pct(mean(xs), 1)}±${pct(1.96 * Math.sqrt(Math.max(mean(xs) * (1 - mean(xs)), 0.25 / xs.length) / xs.length), 1)}`;
const SQ = new Map(), sq = (s, mode = 'designed') => { const k = s + mode; if (!SQ.has(k)) SQ.set(k, squad(s, L, mode)); return SQ.get(k); };
function fight(defs, foes, pol, seed, start = 1) {
  const units = defs.map(d => { const u = E.mercUnit(d, P); if (start < 1) u.hp = Math.max(1, Math.round(u.maxHp * start)); return u; });
  const f = E.newFight({ mercs: units, foes, seed, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, pol); return { f, m: fightMetrics(f, s0) };
}
// spike causes: per spiked merc, the distinct foe sources that damaged it since its last own action, and the biggest single hit (share of its max HP)
function spikeCauses(f) {
  const out = [], last = {}, acted = {}, win = {}, done = {};
  for (const u of f.units) if (u.merc) { last[u.id] = 1; win[u.id] = []; }
  for (const e of f.ev) { const u = f.units[e.id]; if (!u?.merc) continue;
    if (e.t === 'turn') acted[e.id] = true;
    if (e.t === 'endTurn') { if (acted[e.id]) { last[e.id] = e.hp / e.maxHp; win[e.id] = []; done[e.id] = false; } acted[e.id] = false; }
    if (e.t === 'dmg') win[e.id].push(e);
    if ((e.t === 'dd' || e.t === 'down') && last[e.id] >= 0.7 && !done[e.id]) { done[e.id] = true; const w = win[e.id];
      out.push({ srcs: new Set(w.map(x => (x.dot ? 'dot' : x.src))).size, big: Math.max(0, ...w.map(x => x.n)) / u.maxHp, rank: null }); } }
  return out;
}
const unitOf = () => ({ L, H: H(L), hit: F(L), heal: K.heal * H(L), cap: K.maxHit * mercHP(L), summon: rn => buildFoe(L, rn, { family: 'ProbeH', kits: 'fixed', r: rng(3) }) });
function probe(extra, tf = a => a, mods = []) {   // x67's probe foe: [ability, Probe Strike 1.0 F] (weights 3/3)
  const u = unitOf(), strike = { name: 'Probe Strike', skill: 'Probe', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: Math.round(u.hit * 10) / 10, type: 'Physical', weight: 3 };
  const abs = [strike]; if (extra) abs.unshift(tf({ ...foeAbility(extra, u), from: [1, 2, 3, 4], weight: 3 }));
  return { name: 'Probe', role: 'Probe', size: 1, hp: Math.round(H(L)), speed: speedAt(L, 5), def: {}, resist: 0.2, resists: {}, mods, abilities: abs, tags: ['probe'], threat: 1 };
}
const ab = (sk, n) => ABILITIES[sk][n];
const expTotal = a => { if (!a) return F(L); const n = a.target?.area === 'all' ? (a.target.ranks?.length ?? 4) : 1, dot = (a.statuses || []).filter(s => ['Bleed', 'Poison', 'Burn'].includes(s.k)).reduce((s, x) => s + (x.chance ?? 1) * 3 * (x.pot || 0), 0); return n * ((a.dmg || 0) + dot); };

if (cmd === 'dot') {
  const m = +(opt.m || 300), noDot = a => ({ ...a, statuses: (a.statuses || []).filter(s => !['Bleed', 'Poison', 'Burn'].includes(s.k)) });
  const scaled = pw => a => ({ ...a, statuses: (a.statuses || []).map(s => (['Bleed', 'Poison', 'Burn'].includes(s.k) ? { ...s, pot: s.pot * pw } : s)) });
  const upfront = a => { const d = (a.statuses || []).filter(s => ['Bleed', 'Poison', 'Burn'].includes(s.k)).reduce((s, x) => s + (x.chance ?? 1) * 3 * x.pot, 0); return { ...noDot(a), dmg: Math.round((a.dmg + d) * 10) / 10 }; };
  const addDot = a => ({ ...a, statuses: [...(a.statuses || []), { k: 'Burn', pot: K.dot * F(L), chance: K.chance }] });
  const one = a => ({ ...a, target: { ...a.target, area: undefined } });
  const cases = [['baseline (Probe Strike only)', null, x => x]];
  for (const [sk, n] of [['Fire', 'Fireball'], ['Fire', 'Close Fire Sweep'], ['Alchemy', 'Fire Bomb'], ['Fire', 'Heavy Close Fire Strike']]) { const a = ab(sk, n);
    cases.push([n, a, x => x], [n + ' · no DoT', a, noDot], [n + ` · DoT × power (${a.power})`, a, scaled(a.power)], [n + ' · DoT → upfront dmg', a, upfront]); }
  const tfc = ab('Two-handed', 'Three-Foe Cleave'); cases.push(['Three-Foe Cleave', tfc, x => x], ['Three-Foe Cleave · + full Burn', tfc, addDot], ['Fireball · single target (no area)', ab('Fire', 'Fireball'), one]);
  console.log(`=== dot · Lv ${L} · 3 probe foes [ability, Probe Strike] · m=${m} designed squads (paired), heuristic · exp. dmg per cast = targets × (hit + chance × 3 ticks × DoT)`);
  console.log('case                                        exp/cast  HP lost Δ(paired)   win 50%   win 25%   spikes(full)  rounds');
  let base = null;
  for (const [name, a, tf] of cases) { const hp = [], w5 = [], w2 = [], sp = [], r = [];
    for (let s = 1; s <= m; s++) { const foes = () => [probe(a, tf), probe(a, tf), probe(a, tf)];
      const x = fight(sq(s), foes(), heuristic, s * 7919 + 11), y = fight(sq(s), foes(), heuristic, s * 7919 + 12, 0.5), z = fight(sq(s), foes(), heuristic, s * 7919 + 13, 0.25);
      hp.push(x.m.hpLost); sp.push(x.m.spikes ? 1 : 0); r.push(x.m.rounds); w5.push(y.m.win ? 1 : 0); w2.push(z.m.win ? 1 : 0); }
    if (!base) base = hp; const ex = a ? expTotal(tf({ ...foeAbility(a, unitOf()) })) : F(L);
    console.log(`${name.padEnd(44)} ${ex.toFixed(1).padStart(6)}   ${pct(mean(hp)).padStart(4)}  ${a ? pd(hp, base).padEnd(8) : '        '}   ${pct(mean(w5)).padStart(4)}     ${pct(mean(w2)).padStart(4)}     ${rate(sp).padStart(9)}   ${mean(r).toFixed(1)}`); }
}

if (cmd === 'spike') {
  const m = +(opt.m || 600), rel = [{ name: 'relClamp', hooks: { dealMore: [({ other, ab: a }) => (other?.merc && a?.dmg ? Math.min(1, (K.maxHit * other.maxHp) / a.dmg) : 1)] } }];
  const any = a => ({ ...a, target: { side: 'foe' } });
  const cases = [['baseline', null, x => x, []]];
  for (const [sk, n] of [['Two-handed', 'Reckless Strike'], ['Shooting', 'Back-Rank Shot']]) { const a = ab(sk, n);
    cases.push([n, a, x => x, []], [n + ' · clamp 40% of TARGET max HP', a, x => x, rel], [n + ' · reach any rank', a, any, []]); }
  console.log(`=== spike · Lv ${L} · 3 probe foes · m=${m} full-HP fights · cap now ${(K.maxHit * mercHP(L)).toFixed(1)} (40% of avg merc HP); merc max HP p5 27, median 39`);
  console.log('case                                          dmg   spikes        spikes from 1 foe / 2 / 3+   biggest single hit (share of victim max HP), mean');
  for (const [name, a, tf, mods] of cases) { const sp = [], causes = [];
    for (let s = 1; s <= m; s++) { const x = fight(sq(s), [probe(a, tf, mods), probe(a, tf, mods), probe(a, tf, mods)], heuristic, s * 7919 + 11); sp.push(x.m.spikes ? 1 : 0); causes.push(...spikeCauses(x.f)); }
    const c = k => causes.filter(x => (k === 3 ? x.srcs >= 3 : x.srcs === k)).length;
    console.log(`${name.padEnd(44)} ${a ? foeAbility(a, unitOf()).dmg : F(L).toFixed(1)}  ${rate(sp).padStart(9)}    ${c(1)} / ${c(2)} / ${c(3)}  (of ${causes.length})          ${causes.length ? pct(mean(causes.map(x => x.big))) + '%' : '-'}`); }
}

if (cmd === 'packs') {
  const s0 = +(opt.s0 || 1), s1 = +(opt.s1 || 300), FAMS = ['Bandits', 'Cult', 'Undead', 'Beasts', 'Constructs'], R = X.RULES_ALL;
  const boss = s => EN.buildBoss(L, 'super', { family: FAMS[Math.floor(rng(s * 17 + L)() * FAMS.length)], r: rng(s * 7 + L * 3), kits: 'fixed' }).foes;
  const ARMS = { rules: [R, 'fixed'], random: [{}, 'fixed'], famOnly: [{ famRoles: 1 }, 'fixed'], placeOnly: [{ place: 1 }, 'fixed'], famPlace: [{ famRoles: 1, place: 1 }, 'fixed'],
    '-stun1': [{ ...R, stun1: 0 }, 'fixed'], dealt: [R, 'dealt'] };
  const quest = (defs, fights, seed) => { const units = defs.map(d => E.mercUnit(d, P)); for (let i = 0; i < fights.length; i++) { const f = E.newFight({ mercs: units, foes: fights[i], seed: seed * 7919 + i, params: P, log: false }); E.runFight(f, heuristic); if (f.result !== 'win') return 0; E.betweenFights(units, P); } return 1; };
  const res = {}, info = {};
  for (let s = s0; s <= s1; s++) { const fam = FAMS[Math.floor(rng(s * 17 + L)() * FAMS.length)], b = boss(s);
    for (const [arm, [Rr, kits]] of Object.entries(ARMS)) { const r = rng(s * 1009 + L * 13), packs = []; for (let i = 0; i < 3; i++) { const p = X.packOf(L, K.budget, r, fam, Rr, { kits }); if (p) packs.push(p); }
      if (packs.length < 3) { (res[arm] ||= []).push(null); continue; }
      const hp = packs.map((p, i) => fight(sq(s), p.foes, heuristic, s * 7919 + 100 + i).m.hpLost);
      const sup = packs.reduce((n, p) => n + p.foes.filter(d => ['Healer', 'Horror', 'Summoner', 'Fodder'].includes(d.role)).length, 0) / packs.reduce((n, p) => n + p.foes.length, 0);
      const stun = packs.map(p => p.foes.filter(d => d.abilities.some(a => (a.statuses || []).some(x => x.k === 'Stun'))).length);
      (res[arm] ||= []).push({ q: quest(sq(s), [...packs.map(p => p.foes), b], s), hp: mean(hp), sup, stun2: stun.filter(x => x >= 2).length, sig: packs.map(p => p.foes.map(d => d.role + d.abilities.length).join(',')).join('|') }); } }
  console.log(JSON.stringify({ s0, s1, res }));
}

if (cmd === 'brute') {
  const m = +(opt.m || 600), mk = rn => buildFoe(L, rn, { family: 'ProbeH', kits: 'fixed', r: rng(5) });
  const split = () => { const b = mk('Brute'); return { ...b, name: 'Half Brute', size: 1, hp: Math.round(b.hp / 2), abilities: b.abilities.map(a => ({ ...a, ...(a.dmg ? { dmg: Math.round(a.dmg * 5) / 10 } : {}) })) }; };
  const CASES = { 'Brute (size 2, 1 body)': () => [mk('Brute'), mk('Striker'), mk('Caster')], 'Brute split in 2 (same total HP, dmg/round)': () => [split(), split(), mk('Striker'), mk('Caster')],
    '2 Bruisers (same threat 2.2)': () => [mk('Bruiser'), mk('Bruiser'), mk('Striker'), mk('Caster')] };
  console.log(`=== brute · Lv ${L} · ProbeH, fixed kits · m=${m} designed squads (paired), heuristic · Brute HP ${mk('Brute').hp}, Bruiser HP ${mk('Bruiser').hp}`);
  const base = {}; for (const [name, foes] of Object.entries(CASES)) { const hp = [], w = [], r = [], sp = [];
    for (let s = 1; s <= m; s++) { const x = fight(sq(s), foes(), heuristic, s * 7919 + 51), y = fight(sq(s), foes(), heuristic, s * 7919 + 52, 0.25); hp.push(x.m.hpLost); r.push(x.m.rounds); sp.push(x.m.spikes ? 1 : 0); w.push(y.m.win ? 1 : 0); }
    if (!base.hp) base.hp = hp; console.log(`${name.padEnd(46)} HP lost ${pct(mean(hp))} (${pd(hp, base.hp)} vs Brute)  win 25% ${pct(mean(w))}  rounds ${mean(r).toFixed(1)}  spikes ${rate(sp)}`); }
}

if (cmd === 'speed') {
  const m = +(opt.m || 300), focus = (f, u) => { const acts = E.legalActions(f, u); let best = acts[0], bv = -Infinity;
    for (const a of acts) { let v = score(f, u, a); if (a.kind === 'ab' && E.isAttack(a.ab) && a.ts.ids.some(i => f.units[i].d?.tagT && f.units[i].side !== u.side && !f.units[i].acted)) v += 12; if (v > bv) { bv = v; best = a; } } return best; };
  const V = [['speed 7 (Lv5 8.2), HP 0.7', 7, 0.7], ['speed 6 (7.2 = merc mean+1), HP 0.7', 6, 0.7], ['speed 5 (6.2 = merc mean), HP 0.7', 5, 0.7], ['speed 3 (4.2), HP 0.7', 3, 0.7], ['speed 6, HP 0.5', 6, 0.5], ['speed 7, HP 0.5', 7, 0.5]];
  console.log(`=== speed · Lv ${L} · 2 Skirmishers (fixed kit) + Striker · m=${m} designed squads · killed before acting (both copies pooled): heuristic / focus-the-unacted-fast-foe (+12)`);
  for (const [name, spd, hpw] of V) { const T = () => { const d = buildFoe(L, 'Skirmisher', { family: 'ProbeH', kits: 'fixed', r: rng(1) }); return { ...d, tagT: 1, speed: +speedAt(L, spd).toFixed(1), hp: Math.round(H(L) * hpw) }; };
    const res = {}; for (const [pk, pol] of [['h', heuristic], ['focus', focus]]) { const pre = [], hp = [];
      for (let s = 1; s <= m; s++) { const units = sq(s).map(d => E.mercUnit(d, P)), f = E.newFight({ mercs: units, foes: [T(), T(), buildFoe(L, 'Striker', { family: 'ProbeH', kits: 'fixed', r: rng(5) })], seed: s * 7919 + 31, params: P, log: false, events: true }), s0 = snap(f);
        let u; while ((u = E.advance(f))) { if (!u.merc) u.acted = true; E.act(f, u, pol(f, u)); }   // mark foes that have taken a turn (for the focus player)
        const tids = f.units.filter(x => x.d?.tagT).map(x => x.id), acted = new Set(); let k = 0;
        for (const e of f.ev) { if (e.t === 'turn' && tids.includes(e.id)) acted.add(e.id); if (e.t === 'death' && tids.includes(e.id) && !acted.has(e.id)) k++; }
        pre.push(k / tids.length); hp.push(fightMetrics(f, s0).hpLost); }
      res[pk] = { pre: mean(pre), hp: mean(hp) }; }
    console.log(`${name.padEnd(38)} killed before acting ${pct(res.h.pre)}% / ${pct(res.focus.pre)}%   HP lost ${pct(res.h.hp)} / ${pct(res.focus.hp)}`); }
}

if (cmd === 'syn') {
  const m = +(opt.m || 300), markAb = a => (a.statuses || []).some(s => s.k === 'Mark') && a.target?.side === 'foe', payAb = a => [].concat(a.special?.moreVs || []).some(x => x.k === 'Mark') || a.target?.pick === 'marked';
  const bias = role => (f, u) => { const acts = E.legalActions(f, u); let best = acts[0], bv = -Infinity;
    for (const a of acts) { let v = score(f, u, a); if (a.kind === 'ab' && E.isAttack(a.ab) && a.ts.ids.some(i => f.units[i].d?.role === role && f.units[i].side !== u.side)) v += 6; if (v > bv) { bv = v; best = a; } } return best; };
  function foes(kind, v) { const fam = kind === 'monster' ? 'ProbeM' : 'ProbeH', mk = rn => buildFoe(L, rn, { family: fam, kits: 'fixed', r: rng(5) }), out = [mk('Bruiser'), mk('Payoff'), mk('Marker'), mk('Striker')];
    const mkHit = out[2].abilities.find(a => a.dmg && a.name !== 'Flail')?.dmg ?? 4;
    if (v.includes('Hit')) out[2] = { ...out[2], abilities: out[2].abilities.map(a => (markAb(a) && !a.dmg ? { ...a, dmg: mkHit } : a)) };   // the Mark rides on the Marker's own attack-sized hit
    if (v.startsWith('strong')) { out[2] = { ...out[2], abilities: out[2].abilities.map(a => (markAb(a) ? { ...a, statuses: a.statuses.map(x => (x.k === 'Mark' ? { ...x, chance: 0.9, n: 3 } : x)) } : a)) };
      out[1] = { ...out[1], abilities: out[1].abilities.map(a => (payAb(a) ? { ...a, special: { ...a.special, moreVs: { k: 'Mark', more: 1.5 } }, weight: 6, when: 'markedExists' } : a)) }; }
    return out; }
  for (const kind of ['human', 'monster']) { const f0 = foes(kind, 'strong'), pay = f0[1].abilities.find(payAb);
    console.log(`\n=== syn · ${kind} · Lv ${L} · m=${m} · payoff ${pay?.name} dmg ${pay?.dmg}: on a Marked merc pair ×${(1.8 * 1.3).toFixed(2)} = ${(pay?.dmg * 1.8 * 1.3).toFixed(1)}, strong ×${(2.5 * 1.3).toFixed(2)} = ${(pay?.dmg * 2.5 * 1.3).toFixed(1)} (cap ${(K.maxHit * mercHP(L)).toFixed(1)}, p5 merc HP 27)`);
    for (const v of ['pair', 'pairHit', 'strong', 'strongHit']) { const out = {};
      for (const [pk, pol] of [['h', heuristic], ['hM', bias('Marker')], ['hP', bias('Payoff')]]) { const hp = [], w = [], sp = [];
        for (let s = 1; s <= m; s++) { const x = fight(sq(s), foes(kind, v), pol, s * 7919 + 41), y = fight(sq(s), foes(kind, v), pol, s * 7919 + 42, 0.25); hp.push(x.m.hpLost); sp.push(x.m.spikes ? 1 : 0); w.push(y.m.win ? 1 : 0); }
        out[pk] = { hp, w, sp }; }
      console.log(`${v.padEnd(10)} heuristic HP ${pct(mean(out.h.hp))} win25 ${pct(mean(out.h.w))} spikes ${rate(out.h.sp)} | kill-Marker-first ΔHP ${pd(out.hM.hp, out.h.hp)} Δwin25 ${pd(out.hM.w, out.h.w)} spikes ${rate(out.hM.sp)} | kill-Payoff-first ΔHP ${pd(out.hP.hp, out.h.hp)} Δwin25 ${pd(out.hP.w, out.h.w)} spikes ${rate(out.hP.sp)}`); } }
}

if (cmd === 'solo') {
  const n = +(opt.n || 300), FAMS = ['Bandits', 'Cult', 'Undead', 'Beasts', 'Constructs'];
  const solo = s => { const pool = Array.from({ length: 12 }, (_, i) => mercAt(s * 100 + i + 1, L)); return [pool.reduce((a, b) => (teamScore([b]) > teamScore([a]) ? b : a))]; };
  const CASES = { 'one standard foe (x67 k1 cap1)': (r, fam) => X.packOf(L, 1, r, fam, X.RULES_ALL, { cap: 1, kits: 'fixed' })?.foes,
    'one Fodder (threat 0.5)': (r, fam) => [buildFoe(L, 'Fodder', { family: FAMILIES[fam].kind === 'human' ? 'ProbeH' : 'ProbeM', kits: 'fixed', r })],
    'one standard foe at half HP': (r, fam) => { const p = X.packOf(L, 1, r, fam, X.RULES_ALL, { cap: 1, kits: 'fixed' }); return p && p.foes.map(d => ({ ...d, hp: Math.round(d.hp / 2) })); } };
  console.log(`=== solo · Lv ${L} · best 1 of 12 recruits (teamScore) · n=${n} · 3 fights, HP carried, no boss · baseline 4 mercs: 20% HP per fight, 3-pack run 99%`);
  for (const [name, mk] of Object.entries(CASES)) { const hp = [], run = [], w2 = [];
    for (let s = 1; s <= n; s++) { const fam = FAMS[Math.floor(rng(s * 17 + L)() * FAMS.length)], r = rng(s * 1009 + L * 13), fs = [mk(r, fam), mk(r, fam), mk(r, fam)]; if (fs.some(x => !x)) continue; const d = solo(s);
      fs.forEach((foes, i) => { hp.push(fight(d, foes, heuristic, s * 7919 + 100 + i).m.hpLost); w2.push(fight(d, foes, heuristic, s * 7919 + 200 + i, 0.25).m.win ? 1 : 0); });
      const u = d.map(x => E.mercUnit(x, P)); let ok = 1; for (let i = 0; i < 3; i++) { const f = E.newFight({ mercs: u, foes: fs[i], seed: s * 7919 + i, params: P, log: false }); E.runFight(f, heuristic); if (f.result !== 'win') { ok = 0; break; } E.betweenFights(u, P); } run.push(ok); }
    console.log(`${name.padEnd(34)} HP lost/fight ${pct(mean(hp))}  win from 25% ${pct(mean(w2))}  3-fight run ${rate(run)}  (n ${run.length})`); }
}
