// E-0012 round 2: adversarial verify of R4 (exp/r4-foe-rules.md). Throwaway: imports the sim, owns no rules, edits no sim or R4 file.
// Fresh seeds 9001+ (R4 used 3001+). Every arm of a table is paired on the same seeds. Same baseline as R4 (R1 level slope on K.dmg while F() is flat).
//   node exp/r4-verify.mjs reach   [n=2000]   (a) replicate k=2/3 × any/rank-1; EQUAL TOTAL DAMAGE arms (is it heavy COUNT or total damage?)
//   node exp/r4-verify.mjs pair    [n=2000]   (b) is 'shown payoff removes the spike tax' the heuristic reading, or the round-start plan delay? + a focus-fire Mark
//   node exp/r4-verify.mjs big     [n=2000]   (c) Brute 5★: plain curve incl. slog, Regen vs RegenL, dealt vs ≤1 sustain/def vs the recommended rule
//   node exp/r4-verify.mjs fast    [n=1500]   (d) fast band replicate (Lv 5)
//   node exp/r4-verify.mjs size    [n=2000]   (e1) concentration premium replicate (Lv 5)
//   node exp/r4-verify.mjs budget  [n=600]    (e2) k=3: which merc is dropped; where the deficit sits (packs vs boss); k=2 half-weight with foes ≤ mercs+1
//   node exp/r4-verify.mjs stars   [n=600]    (f) base / top4 / mix at Lv 1, 5, 10
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { heuristic, score } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, H, F, mercHP, speedAt, ROLES, FAMILIES, MODS, MECHS, buildFoe, buildPack, buildBoss, buildQuest, dealMods, budgetFor, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, runQuestM, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0] || 'help';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const P = withParams({}), S0 = +(opt.seed0 || 9000);
const r1 = x => Math.round(x * 10) / 10, pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d));
const sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const ciR = xs => 1.96 * Math.sqrt(Math.max(mean(xs) * (1 - mean(xs)), 0.25 / xs.length) / xs.length);
const rate = (xs, d = 1) => `${pct(mean(xs), d)}±${pct(ciR(xs), d)}`;
const pd = (a, b, d = 1) => { const x = a.map((v, i) => v - b[i]); return `${mean(x) >= 0 ? '+' : ''}${pct(mean(x), d)}±${pct(1.96 * sd(x) / Math.sqrt(x.length), d)}`; };
const DMG0 = K.dmg, FLAT = Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9, atLevel = L => { if (FLAT) setK({ dmg: DMG0 * (1 + (K.dmgPerLv ?? 0.025) * (L - 1)) }); };
FAMILIES.V4H = { kind: 'human', roles: Object.keys(ROLES).filter(x => x !== 'Brute'), def: {}, twist: 'none' };
FAMILIES.V4M = { kind: 'monster', roles: Object.keys(ROLES), def: {}, twist: 'none' };
MODS.RegenL = { ...MODS.Regenerating, cut: true, make: c => MODS.Regenerating.make({ ...c, H: H(c.L) }) };
const FAMS = ['Bandits', 'Cult', 'Undead', 'Beasts', 'Constructs'];
const SQ = new Map(), sq = (s, L) => { const k = `${s}|${L}`; if (!SQ.has(k)) SQ.set(k, squad(s, L, 'designed')); return SQ.get(k); };
function fight(defs, foes, pol, seed, start = 1) {
  const units = defs.map(d => { const u = E.mercUnit(d, P); if (start < 1) u.hp = Math.max(1, Math.round(u.maxHp * start)); return u; });
  const f = E.newFight({ mercs: units, foes, seed, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, pol); return { f, m: fightMetrics(f, s0) };
}
function probe(L, { pw = 1, reach, spd = 5, name = 'Probe' } = {}) {
  return { name, role: 'Probe', size: 1, level: L, star: 1, hp: Math.max(1, Math.round(H(L))), speed: r1(speedAt(L, spd)), def: {}, resist: 0.2, resists: {}, mods: [],
    abilities: [{ name: `${name} Hit`, skill: 'Probe', from: [1, 2, 3, 4], target: { side: 'foe', ...(reach ? { ranks: reach } : {}) }, dmg: r1(pw * F(L)), type: 'Physical', weight: 3 }], tags: ['probe'], threat: pw };
}
const biased = bonus => (f, u) => { const acts = E.legalActions(f, u); let best = acts[0], bv = -Infinity; for (const a of acts) { const v = score(f, u, a) + bonus(f, u, a); if (v > bv) { bv = v; best = a; } } return best; };
const hitsTag = (f, u, a, pred) => a.kind === 'ab' && E.isAttack(a.ab) && a.ts.ids.some(i => { const t = f.units[i]; return t.side !== u.side && pred(t); });
const CELL = {};

// (a) probe packs: a list of [pw, reach, spd] per foe
const PACKS = {
  'R4 k2 any (1.3,1.3,.5,.5; spd 4/5)': [[1.3, null, 4], [1.3, null, 4], [0.5], [0.5]], 'R4 k2 rank1': [[1.3, [1], 4], [1.3, [1], 4], [0.5], [0.5]],
  'R4 k3 any (1.3×3,.5)': [[1.3, null, 4], [1.3, null, 4], [1.3, null, 4], [0.5]], 'R4 k3 rank1': [[1.3, [1], 4], [1.3, [1], 4], [1.3, [1], 4], [0.5]],
  'tot 3.6: 4 × 0.9 (0 heavy)': [[0.9], [0.9], [0.9], [0.9]], 'tot 3.6: 2 × 1.3 + 2 × 0.5': [[1.3], [1.3], [0.5], [0.5]],
  'tot 4.4: 4 × 1.1 (0 heavy)': [[1.1], [1.1], [1.1], [1.1]], 'tot 4.4: 2 × 1.3 + 2 × 0.9': [[1.3], [1.3], [0.9], [0.9]], 'tot 4.4: 3 × 1.3 + 0.5': [[1.3], [1.3], [1.3], [0.5]],
  'tot 4.4: 4 × 1.1 rank1 (0 heavy, narrow)': [[1.1, [1]], [1.1, [1]], [1.1, [1]], [1.1, [1]]], 'tot 4.4: 3 × 1.3 rank1 + 0.5': [[1.3, [1]], [1.3, [1]], [1.3, [1]], [0.5]],
  'tot 4.4: 4 × 1.1 ranks 3-4': [[1.1, [3, 4]], [1.1, [3, 4]], [1.1, [3, 4]], [1.1, [3, 4]]], 'tot 4.4: 3 × 1.3 ranks 3-4 + 0.5': [[1.3, [3, 4]], [1.3, [3, 4]], [1.3, [3, 4]], [0.5]],
};
CELL.reach = c => { atLevel(c.L); const o = { sp: [], hp: [], win: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const foes = PACKS[c.pack].map(([pw, reach, spd], i) => probe(c.L, { pw, reach, spd: spd ?? 5, name: 'P' + i }));
    const x = fight(sq(s, c.L), foes, heuristic, s * 7919 + 11); o.sp.push(x.m.spikes ? 1 : 0); o.hp.push(x.m.hpLost); o.win.push(x.m.win ? 1 : 0); }
  return o; };
// real packs: share of foes with a single hit ≥ 1/3 average merc HP (the rule's threshold) vs ≥ 1.0 F (R4's measured threshold)
CELL.thr = c => { atLevel(c.L); let a = 0, b = 0, packs3 = 0, packsF = 0, N = 0;
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const p = buildPack(c.L, undefined, rng(s * 1009 + c.L * 13), { stars: c.stars, kits: 'fixed' });
    const big = (d, t) => d.abilities.some(x => x.dmg && (x.target?.area || 'one') === 'one' && x.dmg * (x.hits || 1) >= t);
    const n3 = p.foes.filter(d => big(d, mercHP(c.L) / 3)).length, nF = p.foes.filter(d => big(d, F(c.L))).length; a += n3; b += nF; N += p.foes.length; if (n3 >= 3) packs3++; if (nF >= 3) packsF++; }
  return { a: a / N, b: b / N, p3: packs3 / c.n, pF: packsF / c.n }; };

// (b) pair pack (R4's construction, re-implemented): Bruiser / Payoff / Marker / Striker
const isMarkAb = a => a.target?.side === 'foe' && (a.statuses || []).some(s => s.k === 'Mark'), isPayAb = a => [].concat(a.special?.moreVs || []).some(x => x.k === 'Mark');
function pairPack(L, v) {
  const mk = rn => buildFoe(L, rn, { family: 'V4H', kits: 'fixed', r: rng(5) }), [br, pay, mar, st] = [mk('Bruiser'), mk('Payoff'), mk('Marker'), mk('Striker')];
  const throwDmg = mar.abilities.find(a => a.name === 'Throw')?.dmg ?? r1(0.6 * F(L)), M = { ...mar }, Y = { ...pay }; let B = br, T = st;
  if (v === 'none') { M.abilities = mar.abilities.map(a => (isMarkAb(a) ? { ...a, statuses: [], dmg: throwDmg, weight: 3, rule: undefined, when: undefined } : a));
    Y.abilities = pay.abilities.map(a => (isPayAb(a) ? { ...a, special: undefined, weight: 3, rule: undefined } : a)); }
  else { M.abilities = mar.abilities.map(a => (isMarkAb(a) ? { ...a, dmg: throwDmg, statuses: a.statuses.map(x => (x.k === 'Mark' ? { ...x, chance: 0.9, n: 3 } : x)) } : a));
    Y.abilities = pay.abilities.map(a => (isPayAb(a) ? { ...a, special: { ...a.special, moreVs: { k: 'Mark', more: 1.5 } }, weight: 6, when: 'markedExists' } : a)); }
  if (v === 'shown' || v === 'shownBlind') Y.intents = true;
  if (v === 'strongBefore') Y.speed = r1(M.speed + 2);   // same one-round delay as a round-start plan, no telegraph
  if (v === 'focus') { const foc = d => ({ ...d, abilities: d.abilities.map(a => (a.dmg && (a.target?.area || 'one') === 'one' && a.target?.side === 'foe' ? { ...a, rule: 'marked' } : a)) }); B = foc(br); T = foc(st); }
  M.tagM = 1; Y.tagP = 1; return [B, Y, M, T];
}
const blind = pol => (f, u) => { const y = f.units.find(x => x.d?.tagP && !x.out), it = y?.intent; if (y) y.intent = null; const a = pol(f, u); if (y) y.intent = it; return a; };
const PAIR_POL = { h: heuristic, kM: biased((f, u, a) => (hitsTag(f, u, a, t => t.d?.tagM) ? 6 : 0)) };
CELL.pair = c => { atLevel(c.L); const o = { hp: [], sp: [], downs: [] }; let pol = PAIR_POL[c.pol]; if (c.v === 'shownBlind') pol = blind(pol);
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const x = fight(sq(s, c.L), pairPack(c.L, c.v), pol, s * 7919 + 41); o.hp.push(x.m.hpLost); o.sp.push(x.m.spikes ? 1 : 0); o.downs.push(x.m.downs); }
  return o; };

// (c) big bodies: 5★ Brute + 1★ Striker + Caster (V4M monster kits)
const SUSDEF = nm => MODS[nm].tags.some(t => t === 'heal' || t === 'def');
const dealUntil = (r, ok) => { for (let t = 0; t < 300; t++) { const m = dealMods(3, r, { star: 5, rank: 1 }); if (ok(m)) return m; } return dealMods(3, r, { star: 5, rank: 1 }); };
function bigPack(L, c, s) {
  const r = rng(s * 13 + 1), mk = (rn, o = {}) => buildFoe(L, rn, { family: 'V4M', kits: 'fixed', r: rng(5), ...o }); let subj;
  if (c.arm === 'plain') { subj = mk('Brute'); const k = Math.sqrt(c.m); subj = { ...subj, hp: Math.round(subj.hp * k), abilities: subj.abilities.map(a => (a.dmg ? { ...a, dmg: r1(a.dmg * k) } : a)), threat: subj.threat * c.m }; }
  else if (c.arm === 'forced') subj = mk('Brute', { star: 5, mods: c.mods });
  else if (c.arm === 'dealt') subj = mk('Brute', { star: 5, mods: dealMods(3, r, { star: 5, rank: 1 }) });
  else if (c.arm === 'dealt1') subj = mk('Brute', { star: 5, mods: dealUntil(r, m => m.filter(SUSDEF).length <= 1) });
  else if (c.arm === 'rec') subj = mk('Brute', { star: 5, mods: dealUntil(r, m => m.filter(SUSDEF).length <= 1 && !m.includes('Vampiric') && !m.includes('Riposting')) });
  return [subj, mk('Striker'), mk('Caster')];
}
CELL.big = c => { atLevel(c.L); const o = { hp: [], loss: [], slog: [], threat: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const foes = bigPack(c.L, c, s), x = fight(sq(s, c.L), foes, heuristic, s * 7919 + 61);
    o.hp.push(x.m.hpLost); o.loss.push(x.m.win ? 0 : 1); o.slog.push(x.m.slog ? 1 : 0); o.threat.push(foes[0].threat); }
  return o; };

// (d) fast band
const mercSpeed = L => { const xs = []; for (let s = S0 + 1; s <= S0 + 200; s++) for (const d of sq(s, L)) { const p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (d.attrs.LUK - 10))); xs.push(d.attrs.DEX * p); } return mean(xs); };
const FAST_POL = { h: heuristic, focus: biased((f, u, a) => (hitsTag(f, u, a, t => t.d?.tagT) ? 12 : 0)) };
CELL.fast = c => { atLevel(c.L); const ms = mercSpeed(c.L), o = { pre: [], hp: [], ms };
  for (let s = S0 + 1; s <= S0 + c.n; s++) {
    const T = () => ({ ...buildFoe(c.L, 'Skirmisher', { family: 'V4H', kits: 'fixed', r: rng(1) }), tagT: 1, speed: r1(ms + c.off), hp: Math.max(1, Math.round(H(c.L) * c.hpW)) });
    const x = fight(sq(s, c.L), [T(), T(), buildFoe(c.L, 'Striker', { family: 'V4H', kits: 'fixed', r: rng(5) })], FAST_POL[c.pol], s * 7919 + 31);
    const tids = x.f.units.filter(u => u.d?.tagT).map(u => u.id), ever = new Set(); let pre = 0;
    for (const e of x.f.ev) { if (e.t === 'turn' && tids.includes(e.id)) ever.add(e.id); if (e.t === 'death' && tids.includes(e.id) && !ever.has(e.id)) pre++; }
    o.pre.push(pre / tids.length); o.hp.push(x.m.hpLost); }
  return o; };

// (e1) size
CELL.size = c => { atLevel(c.L); const mk = rn => buildFoe(c.L, rn, { family: 'V4M', kits: 'fixed', r: rng(5) }), o = { hp: [], win: [] };
  const half = m => { const b = mk('Brute'), k = Math.sqrt(m); return { ...b, name: 'Half Brute', size: 1, hp: Math.round((b.hp / 2) * k), abilities: b.abilities.map(a => (a.dmg ? { ...a, dmg: r1((a.dmg / 2) * k) } : a)) }; };
  const pack = () => (c.arm === 'brute' ? [mk('Brute')] : c.arm === 'bruisers' ? [mk('Bruiser'), mk('Bruiser')] : [half(c.m), half(c.m)]).concat([mk('Striker'), mk('Caster')]);
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const x = fight(sq(s, c.L), pack(), heuristic, s * 7919 + 51), y = fight(sq(s, c.L), pack(), heuristic, s * 7919 + 52, 0.25); o.hp.push(x.m.hpLost); o.win.push(y.m.win ? 1 : 0); }
  return o; };

// (e2) budget: drop = 'last' (R4/lab: first k mercs) | 'rand' (a seeded random merc removed); cap = re-roll packs with more than k+1 foes
CELL.budget = c => { atLevel(c.L); const o = { q: [], run: [], hp: [], boss: [], foes: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const r = rng(s * 1009 + c.L * 13), family = FAMS[Math.floor(r() * FAMS.length)], b = budgetFor(c.k) * c.mult;
    const one = () => (c.build === 'half' ? buildPack(c.L, 2 * b, r, { family, kits: 'fixed' }).foes.map(d => ({ ...d, hp: Math.max(1, Math.round(d.hp / 2)), threat: d.threat / 2 })) : buildPack(c.L, b, r, { family, kits: 'fixed', mercs: c.k }).foes);
    const packs = [0, 1, 2].map(() => { let p = one(), t = 0; while (c.cap && p.length > c.k + 1 && t++ < 60) p = one(); return p; });
    const boss = buildBoss(c.L, MECHS[Math.floor(r() * MECHS.length)], { family, r, kits: 'fixed', mercs: c.k }).foes;
    let m = sq(s, c.L); if (c.k < 4) { if (c.drop === 'rand') { const d = Math.floor(rng(s * 17 + c.k)() * 4); m = m.filter((_, i) => i !== d).slice(0, c.k); } else m = m.slice(0, c.k); }
    const qr = runQuestM({ mercs: m, fights: [...packs, boss], policy: heuristic, seed: s, params: P, bossIndex: 3 }), reg = qr.fights.filter(x => !x.boss), bf = qr.fights.find(x => x.boss);
    o.q.push(qr.won ? 1 : 0); o.run.push(reg.length === 3 && reg.every(x => x.win) ? 1 : 0); o.foes.push(mean(packs.map(p => p.length))); o.hp.push(mean(reg.map(x => x.hpLost))); if (bf) o.boss.push(bf.win ? 1 : 0); }
  return o; };

// (f) stars (R4's construction)
const stuns = a => (a.statuses || []).some(s => s.k === 'Stun');
CELL.stars = c => { atLevel(c.L); const o = { q: [], add: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const q = buildQuest(c.L, 3, { seed: s * 1009 + c.L * 13, boss: 'random', kits: 'fixed', packs: 'rules', stars: c.arm === 'mix' ? 'mix' : 1 });
    const base = q.fights.map(p => p.foes.reduce((x, d) => x + d.threat, 0));
    const fights = q.fights.map((p, i) => { const fs = [...p.foes], r = rng(s * 7 + i * 131 + c.L); if (c.arm === 'top4') { const j = Math.floor(r() * fs.length), d = fs[j];
      fs[j] = buildFoe(c.L, d.role, { family: q.family, star: 4, kits: 'fixed', r, rank: fs.slice(0, j).reduce((a, x) => a + x.size, 1), noStun: !d.abilities.some(stuns) }); } return fs; });
    o.add.push(mean(fights.map((fs, i) => fs.reduce((x, d) => x + d.threat, 0) - base[i])));
    const all = [...fights, ...(q.boss ? [q.boss.foes] : [])], r = runQuestM({ mercs: sq(s, c.L), fights: all, policy: heuristic, seed: s, params: P, bossIndex: all.length - 1 }); o.q.push(r.won ? 1 : 0); }
  return o; };

// runner
function pool(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const launch = () => { if (next >= cells.length) return; const i = next++, ch = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      ch.stdout.on('data', d => (buf += d)); ch.stderr.on('data', d => process.stderr.write(d)); ch.on('close', () => { out[i] = JSON.parse(buf); if (++done === cells.length) res(out); else launch(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) launch(); });
}
if (cmd === 'cell') { const c = JSON.parse(args[1]); process.stdout.write(JSON.stringify(CELL[c.kind](c))); }
const L5 = +(opt.L || 5);

if (cmd === 'reach') { const n = +(opt.n || 2000), cells = Object.keys(PACKS).map(pack => ({ kind: 'reach', L: L5, pack, n })), thr = [1, 5, 10].flatMap(L => [1, 'mix'].map(stars => ({ kind: 'thr', L, stars, n: 2000 })));
  const rs = await pool([...cells, ...thr]); atLevel(L5);
  console.log(`=== (a) probe packs, Lv ${L5}, n=${n} paired (seeds ${S0 + 1}+), designed + heuristic, full HP. pw in F(L) = ${F(L5).toFixed(1)}; 1/3 merc HP = ${(mercHP(L5) / 3).toFixed(1)} = ${(mercHP(L5) / 3 / F(L5)).toFixed(2)} F. Speed 5 unless stated.`);
  const ref = rs[Object.keys(PACKS).indexOf('tot 4.4: 4 × 1.1 (0 heavy)')];
  Object.keys(PACKS).forEach((p, i) => console.log(`${p.padEnd(44)} spikes ${rate(rs[i].sp).padStart(9)}%  HP lost ${pct(mean(rs[i].hp), 1)}  win ${pct(mean(rs[i].win), 1)}  Δspike vs 4×1.1 any ${pd(rs[i].sp, ref.sp)}`));
  console.log('\nreal rule packs: share of foes with a single hit ≥ 1/3 merc HP (the R4 rule) vs ≥ 1.0 F (R4\'s measured "narrow heavy" threshold); packs with 3+ of them');
  thr.forEach((c, i) => { const r = rs[cells.length + i]; console.log(`Lv ${c.L} stars ${c.stars}: ≥1/3 HP ${pct(r.a, 1)}% of foes (packs with 3+: ${pct(r.p3, 1)}%) · ≥1.0 F ${pct(r.b, 1)}% (3+: ${pct(r.pF, 1)}%)`); }); }

if (cmd === 'pair') { const n = +(opt.n || 2000), V = ['none', 'strong', 'shown', 'shownBlind', 'strongBefore', 'focus'], cells = [];
  for (const v of V) for (const pol of ['h', 'kM']) cells.push({ kind: 'pair', L: L5, v, pol, n });
  const rs = await pool(cells), g = (v, pol) => rs[cells.findIndex(c => c.v === v && c.pol === pol)];
  console.log(`=== (b) pair, Lv ${L5}, n=${n} paired (seeds ${S0 + 1}+). strong = R4 hitStrong (Mark 90%/3 rds on a Throw-sized hit, payoff +150% eager); shown = R4 hitShown; shownBlind = shown but the heuristic is not given the payoff's intent; strongBefore = strong, payoff 2 faster than the Marker, no telegraph; focus = strong + Bruiser and Striker single hits target the Marked (hard focus)`);
  for (const v of V) { const h = g(v, 'h'), k = g(v, 'kM'), hn = g('none', 'h'), kn = g('none', 'kM');
    console.log(`${v.padEnd(13)} HP ${pct(mean(h.hp), 1)} (Δ vs none ${pd(h.hp, hn.hp)}) · spikes ${rate(h.sp)} (Δ vs strong ${pd(h.sp, g('strong', 'h').sp)}) · downs ${mean(h.downs).toFixed(2)} | kill-Marker-first ΔHP ${pd(k.hp, h.hp)} · diff-in-diff vs none ${pd(k.hp.map((x, i) => x - h.hp[i]), kn.hp.map((x, i) => x - hn.hp[i]))} · kM spikes ${rate(k.sp)}`); } }

if (cmd === 'big') { const n = +(opt.n || 2000), cells = [];
  for (const m of [2, 2.5, 3]) cells.push({ kind: 'big', L: L5, arm: 'plain', m, n, name: `plain ×${m}` });
  cells.push({ kind: 'big', L: L5, arm: 'forced', mods: ['Regenerating', 'Armored', 'Bulwark'], n, name: 'Regen+Armored+Bulwark' }, { kind: 'big', L: L5, arm: 'forced', mods: ['RegenL', 'Armored', 'Bulwark'], n, name: 'RegenL+Armored+Bulwark' },
    { kind: 'big', L: L5, arm: 'forced', mods: ['RegenL', 'Armored', 'Warded'], n, name: 'RegenL+Armored+Warded' }, { kind: 'big', L: L5, arm: 'forced', mods: ['Armored', 'Bulwark', 'Warded'], n, name: 'Armored+Bulwark+Warded (3 def)' },
    { kind: 'big', L: L5, arm: 'dealt', n, name: 'dealt' }, { kind: 'big', L: L5, arm: 'dealt1', n, name: 'dealt ≤1 sustain/def (R4 tested)' }, { kind: 'big', L: L5, arm: 'rec', n, name: 'dealt ≤1, no Vamp/Ripost (R4 rec)' });
  const rs = await pool(cells), pl = cells.map((c, i) => [c, rs[i]]).filter(([c]) => c.arm === 'plain').map(([c, r]) => [c.m, mean(r.hp)]);
  const thr = hp => { for (let i = 1; i < pl.length; i++) if (hp <= pl[i][1]) { const [m0, h0] = pl[i - 1], [m1, h1] = pl[i]; return (m0 + (m1 - m0) * (hp - h0) / (h1 - h0)).toFixed(2); } return hp < pl[0][1] ? '<2' : '>3'; };
  console.log(`=== (c) Lv ${L5} 5★ Brute + 1★ Striker + Caster (V4M fixed kits), n=${n} paired (seeds ${S0 + 1}+), heuristic, full HP. T7: slog < 2%`);
  cells.forEach((c, i) => { const r = rs[i]; console.log(`${c.name.padEnd(36)} price ${(mean(r.threat) / ROLES.Brute.t).toFixed(2)}  measured ×${thr(mean(r.hp))}  HP ${pct(mean(r.hp), 1)}  loss ${rate(r.loss, 2)}%  slog ${rate(r.slog, 2)}%`); }); }

if (cmd === 'fast') { const n = +(opt.n || 1500), cells = [];
  for (const off of [0, 1, 2]) for (const hpW of [0.5, 0.7]) for (const pol of ['h', 'focus']) cells.push({ kind: 'fast', L: L5, off, hpW, pol, n });
  const rs = await pool(cells), g = (off, hpW, pol) => rs[cells.findIndex(c => c.off === off && c.hpW === hpW && c.pol === pol)];
  console.log(`=== (d) Lv ${L5}, 2 Skirmishers at merc mean (${g(0, 0.5, 'h').ms.toFixed(2)}) + off, HP w × H, + 1★ Striker; n=${n} paired (seeds ${S0 + 1}+)`);
  for (const off of [0, 1, 2]) for (const hpW of [0.5, 0.7]) { const h = g(off, hpW, 'h'), q = g(off, hpW, 'focus');
    console.log(`off +${off} HP ${hpW}: killed before acting h ${pct(mean(h.pre))}% / focus ${pct(mean(q.pre))}% (±${pct(1.96 * sd(q.pre) / Math.sqrt(n))}) · HP lost h ${pct(mean(h.hp), 1)} · focus Δ ${pd(q.hp, h.hp)}`); } }

if (cmd === 'size') { const n = +(opt.n || 2000), ARMS = [['brute', 1], ['split', 1], ['split', 1.15], ['bruisers', 1]], cells = ARMS.map(([arm, m]) => ({ kind: 'size', L: L5, arm, m, n }));
  const rs = await pool(cells); console.log(`=== (e1) Lv ${L5}, X + 1★ Striker + Caster (V4M), n=${n} paired (seeds ${S0 + 1}+)`);
  ARMS.forEach(([a, m], i) => console.log(`${(a + ' ×' + m).padEnd(12)} HP ${pct(mean(rs[i].hp), 1)} (Δ vs Brute ${pd(rs[i].hp, rs[0].hp)}) · win from 25% ${pct(mean(rs[i].win))} (Δ ${pd(rs[i].win, rs[0].win, 0)})`)); }

if (cmd === 'budget') { const n = +(opt.n || 600), cells = [{ kind: 'budget', L: L5, k: 4, mult: 1, build: 'default', drop: 'last', n }];
  for (const drop of ['last', 'rand']) for (const mult of [1, (0.75 ** 1.8) / (0.75 ** 1.5)]) cells.push({ kind: 'budget', L: L5, k: 3, mult, build: 'default', drop, n });
  for (const cap of [false, true]) cells.push({ kind: 'budget', L: L5, k: 2, mult: 1, build: 'half', drop: 'last', cap, n });
  cells.push({ kind: 'budget', L: L5, k: 2, mult: 1, build: 'default', drop: 'last', n });
  const rs = await pool(cells); console.log(`=== (e2) Lv ${L5}, quests 3 packs + boss (boss scaled by budgetFor(k)/4, NOT by mult), n=${n} paired (seeds ${S0 + 1}+)`);
  cells.forEach((c, i) => { const r = rs[i]; console.log(`k ${c.k} ${c.build.padEnd(7)} mult ${c.mult.toFixed(3)} (budget ${(budgetFor(c.k) * c.mult).toFixed(2)}) drop ${c.drop.padEnd(4)} cap ${c.cap ? 'k+1' : '-  '} · foes/pack ${mean(r.foes).toFixed(2)} · quest ${rate(r.q, 0)}% · 3-pack run ${pct(mean(r.run))}% · regular HP lost ${pct(mean(r.hp), 1)} · boss win when reached ${pct(mean(r.boss))}% of ${r.boss.length}`); }); }

if (cmd === 'stars') { const n = +(opt.n || 600), cells = []; for (const L of [1, 5, 10]) for (const arm of ['base', 'top4', 'mix']) cells.push({ kind: 'stars', L, arm, n });
  const rs = await pool(cells), g = (L, a) => rs[cells.findIndex(c => c.L === L && c.arm === a)];
  console.log(`=== (f) lab quests, n=${n} paired (seeds ${S0 + 1}+; mix: looser pairing)`);
  for (const L of [1, 5, 10]) { const b = g(L, 'base'); console.log(`Lv ${L}: base ${rate(b.q, 0)}% · top4 Δ ${pd(g(L, 'top4').q, b.q, 0)} (+${mean(g(L, 'top4').add).toFixed(2)} threat/pack, ${(100 * (mean(g(L, 'top4').q) - mean(b.q)) / mean(g(L, 'top4').add)).toFixed(1)} pts per +1) · mix Δ ${pd(g(L, 'mix').q, b.q, 0)}`); } }
