// E-0012 round 2, R4 foe rules (round2-brief.md "Re-test"). Throwaway design tool: imports the sim, owns no rules. Every variant is a local copy of a
// foe def, a local probe foe, a local dealer or a local policy bias; the sim files are untouched.
//   node exp/r4-foe-rules.mjs reach    [n=2000] [lvls=1,5,10]   (a) narrow-reach heavy hitters × count vs reach width (probe packs); real rule packs by count
//   node exp/r4-foe-rules.mjs packrule [n=1000] [lvls=1,5,10]   (a) the pack rule in real quests: as built / ≤ 1 narrow heavy per pack (re-roll) / widen heavy reach to 3 ranks
//   node exp/r4-foe-rules.mjs pair     [n=1000] [rn=120]        (b) setup + payoff: no pair / zero-dmg Mark / Mark on a hit / strong; payoff after vs before the Marker; answer policies + rollout
//   node exp/r4-foe-rules.mjs big      [n=3000] [lvls=5,10]     (c) sustain/defense mods on big bodies: forced 5★ combos, dealt vs ≤ 1 sustain-or-defense; unwinnable = heuristic + 3 rollouts lose
//   node exp/r4-foe-rules.mjs fast     [n=1000] [lvls=1,5,10]   (d) fast band (speed vs the merc mean) × HP × player intent (focus the fast foe while it hasn't acted)
//   node exp/r4-foe-rules.mjs size     [n=2000] [lvls=1,5,10]   (e1) size-2 concentration premium: Brute vs the same Brute split in two (scaled ×m) vs 2 Bruisers
//   node exp/r4-foe-rules.mjs budget   [n=600]  [L=5]           (e2) squad size 1-4 × budget × half-weight foes (quests: 3 packs + boss)
//   node exp/r4-foe-rules.mjs stars    [n=600] [lvls=1,3,5,8,10] (f) stars by level: one foe per regular pack upgraded on top (k★) vs budget-paid 'mix'
// Defaults = the round-2 baseline (params.mjs, enemies.mjs K) + the R1 level slope on foe damage (applied here while enemies.mjs F() is still flat).
// Seeds 3001+ (fresh vs round 1 and R1), squads = designed (heuristic player) unless stated; every arm of a table runs on the same seeds (paired).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { heuristic, score, rollout } from '../sim/policy.mjs';
import { squad, mercAt } from '../sim/mercs.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { K, setK, H, F, mercHP, speedAt, ROLES, FAMILIES, MODS, MECHS, buildFoe, buildPack, buildBoss, buildQuest, dealMods, budgetFor, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, runQuestM, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0] || 'reach';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const P = withParams({}), S0 = +(opt.seed0 || 3000);
const r1 = x => Math.round(x * 10) / 10, pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d));
const sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const ciR = xs => 1.96 * Math.sqrt(Math.max(mean(xs) * (1 - mean(xs)), 0.25 / xs.length) / xs.length);        // ± of a rate
const rate = (xs, d = 1) => `${pct(mean(xs), d)}±${pct(ciR(xs), d)}`;
const pd = (a, b, d = 0) => { const x = a.map((v, i) => v - b[i]); return `${mean(x) >= 0 ? '+' : ''}${pct(mean(x), d)}±${pct(1.96 * sd(x) / Math.sqrt(x.length), d)}`; };   // paired Δ
const lvls = (d) => String(opt.lvls ?? d).split(',').map(Number);

// ---------- the R1 level slope: F = K.dmg × (1 + dmgPerLv (L − 1)) × mercHP. enemies.mjs F() does not apply it yet, so scale K.dmg per level here.
const DMG0 = K.dmg, SLOPE = K.dmgPerLv ?? 0.025, FLAT = Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9;
const atLevel = L => { if (FLAT) setK({ dmg: DMG0 * (1 + SLOPE * (L - 1)) }); };

// probe families: no resists, no twist (human / monster kits)
FAMILIES.R4H = { kind: 'human', roles: Object.keys(ROLES).filter(x => x !== 'Brute'), def: {}, twist: 'none' };
FAMILIES.R4M = { kind: 'monster', roles: Object.keys(ROLES), def: {}, twist: 'none' };
// (c) level-unit sustain variants (local, never dealt): heal on the standard foe H(L) / the standard hit F(L), not on the role's own pool or hit
MODS.RegenL = { ...MODS.Regenerating, cut: true, text: 'heals 10% of a standard foe H(L) each turn', make: c => MODS.Regenerating.make({ ...c, H: H(c.L) }) };
MODS.VampL = { ...MODS.Vampiric, cut: true, text: 'heals 50% of the damage it deals, scaled to a standard hit F(L)', make: c => MODS.Vampiric.make({ ...c, starDmg: c.starDmg * c.hit / F(c.L) }) };
const FAMS = ['Bandits', 'Cult', 'Undead', 'Beasts', 'Constructs'];
const stuns = a => (a.statuses || []).some(s => s.k === 'Stun');

// designed squads: cached on disk as pool indices (raw/r4-squads-L<L>.json, built by the 'squads' command); squad() is the fallback
const RAW = new URL('../raw/', import.meta.url).pathname, IDX = {}, idxFile = L => `${RAW}r4-squads-L${L}.json`;
const sqIdx = (s, L) => { const d = squad(s, L, 'designed'), pool = Array.from({ length: 12 }, (_, i) => mercAt(s * 100 + i + 1, L)); return d.map(x => pool.findIndex(y => y.name === x.name && JSON.stringify(y.attrs) === JSON.stringify(x.attrs))); };
const SQ = new Map(), sq = (s, L, mode = 'designed') => { const k = `${s}|${L}|${mode}`; if (SQ.has(k)) return SQ.get(k);
  if (mode === 'designed' && IDX[L] === undefined) IDX[L] = existsSync(idxFile(L)) ? JSON.parse(readFileSync(idxFile(L), 'utf8')) : null;
  const ix = mode === 'designed' && IDX[L]?.[s]; SQ.set(k, ix && !ix.includes(-1) ? ix.map(i => mercAt(s * 100 + i + 1, L)) : squad(s, L, mode)); return SQ.get(k); };
function fight(defs, foes, pol, seed, start = 1) {
  const units = defs.map(d => { const u = E.mercUnit(d, P); if (start < 1) u.hp = Math.max(1, Math.round(u.maxHp * start)); return u; });
  const f = E.newFight({ mercs: units, foes, seed, params: P, log: false, events: true }), s0 = snap(f); f.r4 = {}; E.runFight(f, pol); return { f, m: fightMetrics(f, s0) };
}
// a probe foe: one attack of pw × F(L) at the given reach (default any rank), HP = hpW × H(L)
function probe(L, { hpW = 1, pw = 1, reach, spd = 5, name = 'Probe' } = {}) {
  return { name, role: 'Probe', size: 1, level: L, star: 1, hp: Math.max(1, Math.round(H(L) * hpW)), speed: r1(speedAt(L, spd)), def: {}, resist: 0.2, resists: {}, mods: [],
    abilities: [{ name: `${name} Hit`, skill: 'Probe', from: [1, 2, 3, 4], target: { side: 'foe', ...(reach ? { ranks: reach } : {}) }, dmg: r1(pw * F(L)), type: 'Physical', weight: 3 }], tags: ['probe'], threat: hpW * pw };
}
// a foe's single-target attacks: reach width (ranks it can target) and size (× F(L))
const reachOf = a => (a.target?.pick ? 4 : a.target?.ranks?.length ?? 4);
const heavyNarrow = (d, L, thr = 1.0, w = 2) => d.abilities.some(a => a.dmg && a.name !== 'Flail' && (a.target?.area || 'one') === 'one' && a.dmg * (a.hits || 1) >= thr * F(L) && reachOf(a) <= w);
const widen = r => { if (!r || r.length >= 3) return r; const lo = Math.min(...r), hi = Math.max(...r); return lo === 1 ? [1, 2, 3] : hi === 4 ? [2, 3, 4] : [lo - 1, ...r, hi + 1].filter(x => x >= 1 && x <= 4).slice(0, 3); };
const widenFoe = (d, L) => ({ ...d, abilities: d.abilities.map(a => (a.dmg && a.name !== 'Flail' && (a.target?.area || 'one') === 'one' && a.dmg * (a.hits || 1) >= F(L) && reachOf(a) <= 2 ? { ...a, target: { ...a.target, ranks: widen(a.target.ranks) } } : a)) });
// spike sources: per spiked merc, the distinct foes that damaged it since its last own action
function spikeSrcs(f) {
  const out = [], last = {}, acted = {}, win = {}, done = {};
  for (const u of f.units) if (u.merc) { last[u.id] = 1; win[u.id] = []; }
  for (const e of f.ev) { const u = f.units[e.id]; if (!u?.merc) continue;
    if (e.t === 'turn') acted[e.id] = true;
    if (e.t === 'endTurn') { if (acted[e.id]) { last[e.id] = e.hp / e.maxHp; win[e.id] = []; done[e.id] = false; } acted[e.id] = false; }
    if (e.t === 'dmg') win[e.id].push(e);
    if ((e.t === 'dd' || e.t === 'down') && last[e.id] >= 0.7 && !done[e.id]) { done[e.id] = true; out.push(new Set(win[e.id].map(x => (x.dot ? 'dot' : x.src))).size); } }
  return out;
}
// policy bias: heuristic score + bonus(f, u, action)
const biased = bonus => (f, u) => { const acts = E.legalActions(f, u); let best = acts[0], bv = -Infinity; for (const a of acts) { const v = score(f, u, a) + bonus(f, u, a); if (v > bv) { bv = v; best = a; } } return best; };
const hitsTag = (f, u, a, pred) => a.kind === 'ab' && E.isAttack(a.ab) && a.ts.ids.some(i => { const t = f.units[i]; return t.side !== u.side && pred(t); });

// ================= cells (each runs in its own process; returns per-seed arrays so the parent can pair arms)
const CELL = {};

// (a) probe packs: k heavy hitters (pw c.heavy, speed 4) at reach R + (4 − k) fillers (pw c.fill, any rank)
CELL.reach = c => { atLevel(c.L); const o = { sp: [], hp: [], win: [], srcs: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) {
    const foes = [...Array.from({ length: c.k }, () => probe(c.L, { pw: c.heavy, spd: 4, reach: c.reach, name: 'Heavy' })), ...Array.from({ length: 4 - c.k }, () => probe(c.L, { pw: c.fill, name: 'Filler' }))];
    const x = fight(sq(s, c.L), foes, heuristic, s * 7919 + 11); o.sp.push(x.m.spikes ? 1 : 0); o.hp.push(x.m.hpLost); o.win.push(x.m.win ? 1 : 0); o.srcs.push(...spikeSrcs(x.f)); }
  return o; };
// (a) real rule packs (1★ and 'mix'): narrow heavy count (single target ≥ 1.0 F, reach ≤ 1 or ≤ 2 ranks) and the fight's spike
CELL.realReach = c => { atLevel(c.L); const o = { n1: [], n2: [], sp: [], hp: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const p = buildPack(c.L, undefined, rng(s * 1009 + c.L * 13), { stars: c.stars, kits: 'fixed' });
    o.n1.push(p.foes.filter(d => heavyNarrow(d, c.L, 1.0, 1)).length); o.n2.push(p.foes.filter(d => heavyNarrow(d, c.L, 1.0, 2)).length);
    const x = fight(sq(s, c.L), p.foes, heuristic, s * 7919 + 21); o.sp.push(x.m.spikes ? 1 : 0); o.hp.push(x.m.hpLost); }
  return o; };
// (a) the pack rule in real quests
CELL.packrule = c => { atLevel(c.L); const o = { q: [], sp: [], hp: [], cnt: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const seed = s * 1009 + c.L * 13, q = buildQuest(c.L, 3, { seed, boss: 'random', kits: 'fixed', packs: 'rules', stars: c.stars ?? 1 });
    let fights = q.fights.map(p => p.foes);
    if (c.arm === 'widen') fights = fights.map(fs => fs.map(d => widenFoe(d, c.L)));
    if (c.arm === 'cap1') fights = fights.map((fs, i) => { let t = 0; while (fs.filter(d => heavyNarrow(d, c.L)).length > 1 && t < 40) fs = buildPack(c.L, undefined, rng(seed * 31 + i * 101 + ++t), { family: q.family, kits: 'fixed', stars: c.stars ?? 1 }).foes; return fs; });
    o.cnt.push(mean(fights.map(fs => fs.filter(d => heavyNarrow(d, c.L)).length)));
    const all = [...fights, ...(q.boss ? [q.boss.foes] : [])], r = runQuestM({ mercs: sq(s, c.L), fights: all, policy: heuristic, seed: s, params: P, bossIndex: all.length - 1 });
    const reg = r.fights.filter(x => !x.boss); o.q.push(r.won ? 1 : 0); o.sp.push(mean(reg.map(x => (x.spikes ? 1 : 0)))); o.hp.push(mean(reg.map(x => x.hpLost))); }
  return o; };

// (b) setup + payoff: pack Bruiser / Payoff / Marker / Striker (R4H, fixed kits)
const isMarkAb = a => a.target?.side === 'foe' && (a.statuses || []).some(s => s.k === 'Mark'), isPayAb = a => [].concat(a.special?.moreVs || []).some(x => x.k === 'Mark');
function pairPack(L, v) {
  const mk = rn => buildFoe(L, rn, { family: 'R4H', kits: 'fixed', r: rng(5) }), [br, pay, mar, st] = [mk('Bruiser'), mk('Payoff'), mk('Marker'), mk('Striker')];
  const throwDmg = mar.abilities.find(a => a.name === 'Throw')?.dmg ?? r1(0.6 * F(L));
  const M = { ...mar }, Y = { ...pay };
  if (v === 'none') { M.abilities = mar.abilities.map(a => (isMarkAb(a) ? { ...a, statuses: [], dmg: throwDmg, weight: 3, rule: undefined, when: undefined } : a));
    Y.abilities = pay.abilities.map(a => (isPayAb(a) ? { ...a, special: undefined, weight: 3, rule: undefined } : a)); }
  if (v !== 'none' && v !== 'zero') M.abilities = mar.abilities.map(a => (isMarkAb(a) ? { ...a, dmg: throwDmg } : a));   // the Mark rides on a Throw-sized hit
  if (v === 'hitStrong' || v === 'hitShown') { M.abilities = M.abilities.map(a => (isMarkAb(a) ? { ...a, statuses: a.statuses.map(x => (x.k === 'Mark' ? { ...x, chance: 0.9, n: 3 } : x)) } : a));
    Y.abilities = Y.abilities.map(a => (isPayAb(a) ? { ...a, special: { ...a.special, moreVs: { k: 'Mark', more: 1.5 } }, weight: 6, when: 'markedExists' } : a)); }
  if (v === 'hitPriced') Y.abilities = Y.abilities.map(a => (isPayAb(a) ? { ...a, special: { ...a.special, moreVs: { k: 'Mark', more: 0.25 } } } : a));   // payoff × Mark ≈ the cap on an average merc
  if (v === 'hitShown') Y.intents = true;   // the payoff shows its move (target) at round start: the Mark becomes a readable telegraph
  if (v === 'hitBefore') Y.speed = r1(M.speed + 2);   // the payoff acts before the Marker: a fresh Mark is cashed next round (one round's answer window)
  Y.hooks = { onHit: [({ f, u, other, ab, amount }) => { if (!f.ev || !other?.merc || !isPayAb(ab)) return; const r = f.r4; r.pay = (r.pay || 0) + 1;
    if (S.has(other, 'Mark')) { r.payM = (r.payM || 0) + 1; if (amount >= Math.floor(E.capOf(f, u, other, false))) r.capped = (r.capped || 0) + 1; } }] };
  M.tagM = 1; Y.tagP = 1;
  return [br, Y, M, st];
}
const protectAct = (f, u, a) => { if (a.kind !== 'ab') return false; const ab = a.ab, ids = a.ts.ids.map(i => f.units[i]), marked = ids.filter(t => t.merc && t.side === u.side && S.has(t, 'Mark'));
  const anyMarked = E.line(f, u.side).some(t => t !== u && S.has(t, 'Mark')), sts = [...(ab.statuses || []), ...(ab.self || [])];
  return (marked.length && (sts.some(s => s.k === 'Guarded' || s.k === 'Braced') || ab.shield || ab.heal || ab.special?.cleanse)) || (anyMarked && sts.some(s => s.k === 'Taunting')); };
const PAIR_POL = { h: heuristic, kM: biased((f, u, a) => (hitsTag(f, u, a, t => t.d?.tagM) ? 6 : 0)), kP: biased((f, u, a) => (hitsTag(f, u, a, t => t.d?.tagP) ? 6 : 0)),
  prot: biased((f, u, a) => (protectAct(f, u, a) ? 6 : 0)), roll: rollout };
CELL.pair = c => { atLevel(c.L); const o = { hp: [], sp: [], win: [], down: [], pay: 0, payM: 0, capped: 0, mFirst: [], prot: [] }, pol = PAIR_POL[c.pol];
  const tracked = (f, u) => { const a = pol(f, u); if (protectAct(f, u, a)) f.r4.prot = (f.r4.prot || 0) + 1; return a; };
  for (let s = S0 + 1; s <= S0 + c.n; s++) {
    const x = fight(sq(s, c.L), pairPack(c.L, c.v), tracked, s * 7919 + 41, c.start);
    o.hp.push(x.m.hpLost); o.sp.push(x.m.spikes ? 1 : 0); o.win.push(x.m.win ? 1 : 0); o.down.push(x.m.downs); o.prot.push(x.f.r4.prot || 0);
    for (const k of ['pay', 'payM', 'capped']) o[k] += x.f.r4[k] || 0;
    const ids = Object.fromEntries(x.f.units.filter(u => !u.merc).map(u => [u.id, u.d.tagM ? 'M' : u.d.tagP ? 'P' : '-'])), d = x.f.ev.find(e => e.t === 'death' && ids[e.id] !== '-');
    o.mFirst.push(d ? (ids[d.id] === 'M' ? 1 : 0) : 0.5); }
  return o; };

// (c) big bodies: subject + Striker + Caster (R4M monster kits, 1★); Bruiser subjects also bring a Skirmisher (4 bodies)
const SUSTAIN_DEF = nm => MODS[nm].tags.some(t => t === 'heal' || t === 'def');
function dealRule(n, r, o) { for (let t = 0; t < 200; t++) { const m = dealMods(n, r, o); if (m.filter(SUSTAIN_DEF).length <= 1) return m; } return dealMods(n, r, o); }
function bigPack(L, c, s) {
  const r = rng(s * 13 + 1), mk = (rn, o = {}) => buildFoe(L, rn, { family: 'R4M', kits: 'fixed', r: rng(5), ...o }), role = c.role;
  let subj;
  if (c.arm === 'plain') { subj = mk(role); const k = Math.sqrt(c.m); subj = { ...subj, hp: Math.round(subj.hp * k), abilities: subj.abilities.map(a => (a.dmg ? { ...a, dmg: r1(a.dmg * k) } : a)), threat: subj.threat * c.m }; }
  else if (c.arm === 'forced') subj = mk(role, { star: 5, mods: c.mods });
  else if (c.arm === 'dealt') subj = mk(role, { star: 5, mods: dealMods(3, r, { star: 5, rank: 1 }) });
  else if (c.arm === 'dealt1') subj = mk(role, { star: 5, mods: dealRule(3, r, { star: 5, rank: 1 }) });
  else subj = mk(role);
  return [subj, ...(role === 'Bruiser' ? [mk('Skirmisher')] : []), mk('Striker'), mk('Caster')];
}
CELL.big = c => { atLevel(c.L); const o = { hp: [], loss: [], slog: [], rnds: [], loss50: [], unwin: 0, checked: 0, lostMods: [], threat: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) {
    const foes = bigPack(c.L, c, s), x = fight(sq(s, c.L), foes, heuristic, s * 7919 + 61), y = fight(sq(s, c.L), bigPack(c.L, c, s), heuristic, s * 7919 + 62, 0.5);
    o.hp.push(x.m.hpLost); o.loss.push(x.m.win ? 0 : 1); o.slog.push(x.m.slog ? 1 : 0); o.rnds.push(x.m.rounds); o.loss50.push(y.m.win ? 0 : 1); o.threat.push(foes[0].threat);
    if (!x.m.win) { o.lostMods.push(foes[0].modNames || []);
      if (c.unwin && o.checked < c.unwin) { o.checked++; let lost = 0; for (let k = 1; k <= 3; k++) if (!fight(sq(s, c.L), bigPack(c.L, c, s), rollout, s * 7919 + 61 + k * 1000).m.win) lost++; else break; if (lost === 3) o.unwin++; } } }
  return o; };

// (d) fast band: 2 fast Skirmishers (R4H fixed kit, speed = merc mean + off, HP = hpW × H) + a 1★ Striker
export const mercSpeed = L => { const xs = []; for (let s = S0 + 1; s <= S0 + 200; s++) for (const d of sq(s, L)) { const p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (d.attrs.LUK - 10))); xs.push(d.attrs.DEX * p); } return { mean: mean(xs), sd: sd(xs) }; };
const notActed = (f, t) => f.queue.includes(t.id);   // still to act this round
const FAST_POL = { h: heuristic, focusQ: biased((f, u, a) => (hitsTag(f, u, a, t => t.d?.tagT && notActed(f, t)) ? 12 : 0)), focus: biased((f, u, a) => (hitsTag(f, u, a, t => t.d?.tagT) ? 12 : 0)) };
CELL.fast = c => { atLevel(c.L); const ms = mercSpeed(c.L), o = { pre: [], preR: [], hp: [], acts: [], ms };
  for (let s = S0 + 1; s <= S0 + c.n; s++) {
    const T = () => { const d = buildFoe(c.L, 'Skirmisher', { family: 'R4H', kits: 'fixed', r: rng(1) }); return { ...d, tagT: 1, speed: r1(ms.mean + c.off), hp: Math.max(1, Math.round(H(c.L) * c.hpW)) }; };
    const x = fight(sq(s, c.L), [T(), T(), buildFoe(c.L, 'Striker', { family: 'R4H', kits: 'fixed', r: rng(5) })], FAST_POL[c.pol], s * 7919 + 31);
    const tids = x.f.units.filter(u => u.d?.tagT).map(u => u.id), ever = new Set(); let round = 0, actedR = new Set(), pre = 0, preR = 0, deaths = 0, acts = 0;
    for (const e of x.f.ev) { if (e.t === 'round') { round = e.r; actedR = new Set(); }
      if (e.t === 'turn' && tids.includes(e.id)) { ever.add(e.id); actedR.add(e.id); acts++; }
      if (e.t === 'death' && tids.includes(e.id)) { deaths++; if (!ever.has(e.id)) pre++; if (!actedR.has(e.id)) preR++; } }
    o.pre.push(pre / tids.length); o.preR.push(deaths ? preR / deaths : NaN); o.hp.push(x.m.hpLost); o.acts.push(acts / tids.length); }
  return o; };

// (e1) concentration: Brute (size 2) vs the same Brute split into two size-1 halves (same total HP and damage per round; scaled ×m in threat) vs 2 Bruisers
CELL.size = c => { atLevel(c.L); const mk = rn => buildFoe(c.L, rn, { family: 'R4M', kits: 'fixed', r: rng(5) }), o = { hp: [], win: [], rnds: [] };
  const half = m => { const b = mk('Brute'), k = Math.sqrt(m); return { ...b, name: 'Half Brute', size: 1, hp: Math.round((b.hp / 2) * k), abilities: b.abilities.map(a => (a.dmg ? { ...a, dmg: r1((a.dmg / 2) * k) } : a)) }; };
  const pack = () => (c.arm === 'brute' ? [mk('Brute')] : c.arm === 'bruisers' ? [mk('Bruiser'), mk('Bruiser')] : [half(c.m), half(c.m)]).concat([mk('Striker'), mk('Caster')]);
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const x = fight(sq(s, c.L), pack(), heuristic, s * 7919 + 51), y = fight(sq(s, c.L), pack(), heuristic, s * 7919 + 52, 0.25);
    o.hp.push(x.m.hpLost); o.rnds.push(x.m.rounds); o.win.push(y.m.win ? 1 : 0); }
  return o; };

// (e2) squad size: the designed squad's first k mercs (lab mercs=k); packs at mult × budgetFor(k); 'half' = packs bought at 2× the budget with every foe at half HP (threat ½)
CELL.budget = c => { atLevel(c.L); const o = { q: [], run: [], hp: [], rnds: [], win: [], boss: [], foes: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const r = rng(s * 1009 + c.L * 13), family = FAMS[Math.floor(r() * FAMS.length)], b = budgetFor(c.k) * c.mult;
    const packs = [0, 1, 2].map(() => (c.build === 'half' ? buildPack(c.L, 2 * b, r, { family, kits: 'fixed' }).foes.map(d => ({ ...d, hp: Math.max(1, Math.round(d.hp / 2)), threat: d.threat / 2 })) : buildPack(c.L, b, r, { family, kits: 'fixed', mercs: c.k }).foes));
    const boss = buildBoss(c.L, MECHS[Math.floor(r() * MECHS.length)], { family, r, kits: 'fixed', mercs: c.k }).foes, all = [...packs, boss];
    const qr = runQuestM({ mercs: sq(s, c.L).slice(0, c.k), fights: all, policy: heuristic, seed: s, params: P, bossIndex: 3 }), reg = qr.fights.filter(x => !x.boss), bf = qr.fights.find(x => x.boss);
    o.q.push(qr.won ? 1 : 0); o.run.push(reg.length === 3 && reg.every(x => x.win) ? 1 : 0); o.foes.push(mean(packs.map(p => p.length)));
    for (const x of reg) { o.hp.push(x.hpLost); o.rnds.push(x.rounds); o.win.push(x.win ? 1 : 0); } if (bf) o.boss.push(bf.win ? 1 : 0); }
  return o; };

// (f) stars: lab quests; 'topK' = one random foe per regular pack rebuilt in place at K★ (mods dealt blind), on top of the budget; 'top3x2' = two foes at 3★; 'mix' = builder stars, budget-paid
CELL.stars = c => { atLevel(c.L); const o = { q: [], add: [], tot: [], rew: [], mods: [], sp: [], slog: [] };
  for (let s = S0 + 1; s <= S0 + c.n; s++) { const q = buildQuest(c.L, 3, { seed: s * 1009 + c.L * 13, boss: 'random', kits: 'fixed', packs: 'rules', stars: c.arm === 'mix' ? 'mix' : 1 });
    const base = q.fights.map(p => p.foes.reduce((x, d) => x + d.threat, 0));
    const fights = q.fights.map((p, i) => { const fs = [...p.foes], r = rng(s * 7 + i * 131 + c.L), up = c.arm.startsWith('top') ? (c.arm === 'top3x2' ? [3, 3] : [+c.arm.slice(3)]) : [];
      const idx = fs.map((_, j) => j).sort(() => r() - 0.5).slice(0, up.length);
      idx.forEach((j, k) => { const d = fs[j]; fs[j] = buildFoe(c.L, d.role, { family: q.family, star: up[k], kits: 'fixed', r, rank: fs.slice(0, j).reduce((a, x) => a + x.size, 1), noStun: !d.abilities.some(stuns) }); });
      return fs; });
    o.tot.push(mean(fights.map(fs => fs.reduce((x, d) => x + d.threat, 0)))); o.add.push(mean(fights.map((fs, i) => fs.reduce((x, d) => x + d.threat, 0) - base[i])));
    o.rew.push(fights.reduce((x, fs) => x + fs.reduce((y, d) => y + d.reward, 0), 0)); o.mods.push(mean(fights.map(fs => fs.reduce((y, d) => y + (d.modNames?.length || 0), 0))));
    const all = [...fights, ...(q.boss ? [q.boss.foes] : [])], r = runQuestM({ mercs: sq(s, c.L), fights: all, policy: heuristic, seed: s, params: P, bossIndex: all.length - 1 });
    o.q.push(r.won ? 1 : 0); o.sp.push(mean(r.fights.map(x => (x.spikes ? 1 : 0)))); o.slog.push(mean(r.fights.map(x => (x.slog ? 1 : 0)))); }
  return o; };

// ================= runner: cells in parallel child processes (4 at a time)
function pool(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const launch = () => { if (next >= cells.length) return; const i = next++, ch = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      ch.stdout.on('data', d => (buf += d)); ch.stderr.on('data', d => process.stderr.write(d));
      ch.on('close', () => { out[i] = JSON.parse(buf); if (++done === cells.length) res(out); else launch(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) launch(); });
}
const run = async cells => { const t0 = Date.now(), rs = await pool(cells); console.error(`  ${cells.length} cells in ${((Date.now() - t0) / 1000).toFixed(0)} s`); return rs; };

CELL.squads = c => { const o = {}; for (let s = S0 + 1; s <= S0 + c.n; s++) o[s] = sqIdx(s, c.L); writeFileSync(idxFile(c.L), JSON.stringify(o)); return { L: c.L, bad: Object.values(o).filter(x => x.includes(-1)).length }; };
if (cmd === 'squads') { const n = +(opt.n || 3000), L = +opt.L; if (!L) { console.log(await run(lvls('1,3,5,8,10').map(L => ({ kind: 'squads', L, n })))); } else CELL.squads({ L, n }); }
if (cmd === 'cell') { const c = JSON.parse(args[1]); process.stdout.write(JSON.stringify(CELL[c.kind](c))); }

if (cmd === 'reach') {
  const n = +(opt.n || 2000), REACH = { 'rank 1': [1], 'ranks 1-2': [1, 2], 'ranks 1-3': [1, 2, 3], 'any rank': null, 'ranks 3-4': [3, 4] }, cells = [], heavy = +(opt.heavy || 1.3), fill = +(opt.fill || 0.5), KS = String(opt.ks || '1,2,3').split(',').map(Number);
  for (const L of lvls('1,5,10')) { cells.push({ kind: 'reach', L, k: 0, reach: null, n, name: 'none', heavy, fill }); for (const k of KS) for (const [name, reach] of Object.entries(REACH)) cells.push({ kind: 'reach', L, k, reach, n, name, heavy, fill }); }
  if (!opt.noreal) for (const L of lvls('1,5,10')) for (const stars of [1, 'mix']) cells.push({ kind: 'realReach', L, stars, n });
  const rs = await run(cells);
  console.log(`=== (a) reach × count · probe packs: k heavy (${heavy} F, speed 4, HP 1 H) at a reach + (4 − k) fillers (${fill} F, any rank) · designed, heuristic, full-HP fights, n=${n} per cell, paired seeds ${S0 + 1}+`);
  for (const L of lvls('1,5,10')) { const base = rs.find((r, i) => cells[i].kind === 'reach' && cells[i].L === L && cells[i].k === 0);
    atLevel(L); console.log(`\nLv ${L} · F ${F(L).toFixed(1)} → heavy hit ${r1(heavy * F(L))} (cap 40% of the target) · no heavy: spikes ${rate(base.sp)}%, HP lost ${pct(mean(base.hp))}%`);
    console.log('k  reach        spikes %     ΔHP lost vs any-rank (paired)   spike windows by sources 1 / 2 / 3+');
    for (const k of KS) { const any = rs.find((r, i) => cells[i].kind === 'reach' && cells[i].L === L && cells[i].k === k && cells[i].name === 'any rank');
      for (const nm of Object.keys(REACH)) { const r = rs.find((x, i) => cells[i].kind === 'reach' && cells[i].L === L && cells[i].k === k && cells[i].name === nm), c3 = j => r.srcs.filter(x => (j === 3 ? x >= 3 : x === j)).length;
        console.log(`${k}  ${nm.padEnd(10)}  ${rate(r.sp).padStart(10)}   ${nm === 'any rank' ? `(HP lost ${pct(mean(r.hp))})`.padEnd(14) : pd(r.hp, any.hp, 1).padEnd(14)}                  ${c3(1)} / ${c3(2)} / ${c3(3)}`); } } }
  console.log(`\n=== (a) real rule packs (fixed kits): narrow heavy = a single-target attack ≥ 1.0 F with reach ≤ 2 ranks (≤ 1 rank in brackets) · full-HP fights, n=${n}`);
  for (const L of lvls('1,5,10')) for (const stars of [1, 'mix']) { const r = rs.find((x, i) => cells[i].kind === 'realReach' && cells[i].L === L && cells[i].stars === stars);
    const by = k => r.sp.filter((_, j) => Math.min(3, r.n2[j]) === k), by1 = k => r.n1.filter(x => Math.min(2, x) === k).length / r.n1.length;
    console.log(`Lv ${String(L).padStart(2)} stars ${String(stars).padEnd(3)} · packs with 0/1/2/3+ narrow heavies ${[0, 1, 2, 3].map(k => pct(by(k).length / r.sp.length)).join('/')}% (≤1 rank: 0/1/2+ ${[0, 1, 2].map(k => pct(by1(k))).join('/')}%) · spikes by count ${[0, 1, 2, 3].map(k => (by(k).length >= 30 ? rate(by(k)) : '-')).join(' | ')}`); }
}

if (cmd === 'packrule') {
  const n = +(opt.n || 1000), cells = []; for (const L of lvls('1,5,10')) for (const arm of ['asis', 'cap1', 'widen']) cells.push({ kind: 'packrule', L, arm, n, stars: opt.stars ? (isNaN(+opt.stars) ? opt.stars : +opt.stars) : 1 });
  const rs = await run(cells);
  console.log(`=== (a) pack rule in real quests (3 rule packs, fixed kits, stars ${opt.stars || 1}, random boss) · n=${n} paired · cap1: a pack with 2+ narrow heavies is re-rolled · widen: narrow heavy reach → 3 ranks`);
  console.log('Lv  arm     narrow heavies/pack   quest %     Δquest      regular spike %   Δspike      regular HP lost   ΔHP');
  for (const L of lvls('1,5,10')) { const g = a => rs[cells.findIndex(c => c.L === L && c.arm === a)], b = g('asis');
    for (const a of ['asis', 'cap1', 'widen']) { const r = g(a); console.log(`${String(L).padStart(2)}  ${a.padEnd(6)}  ${mean(r.cnt).toFixed(2).padStart(10)}            ${rate(r.q, 0).padStart(6)}   ${a === 'asis' ? '      ' : pd(r.q, b.q).padEnd(7)}     ${pct(mean(r.sp), 2).padStart(5)}        ${a === 'asis' ? '      ' : pd(r.sp, b.sp, 2).padEnd(10)}  ${pct(mean(r.hp), 1).padStart(5)}          ${a === 'asis' ? '' : pd(r.hp, b.hp, 1)}`); } }
}

if (cmd === 'pair') {
  const n = +(opt.n || 1000), rn = +(opt.rn || 120), L = +(opt.L || 5), V = String(opt.vs || 'none,zero,hit,hitPriced,hitStrong,hitBefore').split(','), cells = [];
  for (const v of V) for (const pol of ['h', 'kM', 'kP', 'prot']) for (const start of [1, 0.5]) cells.push({ kind: 'pair', L, v, pol, start, n });
  if (rn) for (const v of ['none', 'hit', 'hitStrong']) cells.push({ kind: 'pair', L, v, pol: 'roll', start: 1, n: rn }, { kind: 'pair', L, v, pol: 'h', start: 1, n: rn, tagRn: 1 });
  const rs = await run(cells), g = (v, pol, start, rn1) => rs[cells.findIndex(c => c.v === v && c.pol === pol && c.start === start && !!c.tagRn === !!rn1)];
  atLevel(L); const pk = pairPack(L, 'hit'), pay = pk[1].abilities.find(isPayAb), cap = 0.4 * mercHP(L);
  console.log(`=== (b) setup + payoff · Lv ${L} · R4H Bruiser / Payoff / Marker / Striker (fixed kits) · n=${n} paired (seeds ${S0 + 1}+) · payoff ${pay.name} ${pay.dmg} → on a Marked merc ×1.8×1.3 = ${r1(pay.dmg * 2.34)} (strong ×2.5×1.3 = ${r1(pay.dmg * 3.25)}); cap 40% of the target (≈ ${cap.toFixed(0)} on an average merc)`);
  console.log(`speeds: Marker ${pk[2].speed}, Payoff ${pk[1].speed} (hitBefore: ${r1(pk[2].speed + 2)}); merc mean ≈ ${mercSpeed(L).mean.toFixed(1)}`);
  console.log('variant    heuristic: HP lost · spikes · win from 50% | payoff hits on Marked (capped) | kill-Marker-first ΔHP · spikes | kill-Payoff-first ΔHP · spikes | protect-the-Marked ΔHP · spikes · Δwin50 · uses/fight');
  for (const v of V) { const h = g(v, 'h', 1), h5 = g(v, 'h', 0.5), m = g(v, 'kM', 1), p = g(v, 'kP', 1), q = g(v, 'prot', 1), q5 = g(v, 'prot', 0.5);
    console.log(`${v.padEnd(10)} ${pct(mean(h.hp), 1)} · ${rate(h.sp)} · ${pct(mean(h5.win))} | ${h.pay ? pct(h.payM / h.pay) + '% of ' + (h.pay / n).toFixed(2) + '/fight (' + pct(h.payM ? h.capped / h.payM : 0) + '%)' : '-'} | ${pd(m.hp, h.hp, 1)} · ${rate(m.sp)} | ${pd(p.hp, h.hp, 1)} · ${rate(p.sp)} | ${pd(q.hp, h.hp, 1)} · ${rate(q.sp)} · ${pd(q5.win, h5.win)} · ${mean(q.prot).toFixed(2)} (h ${mean(h.prot).toFixed(2)})`); }
  console.log('\nkill order (heuristic): Marker dies before Payoff in ' + V.filter(v => v !== 'none').map(v => `${v} ${pct(mean(g(v, 'h', 1).mFirst))}%`).join(', ') + ' · kill-Payoff-first: ' + V.filter(v => v !== 'none').map(v => `${v} ${pct(mean(g(v, 'kP', 1).mFirst))}%`).join(', '));
  if (rn) { console.log(`\nrollout (skilled player) vs heuristic, same ${rn} seeds, full HP:`); for (const v of ['none', 'hit', 'hitStrong']) { const a = g(v, 'roll', 1), b = g(v, 'h', 1, true);
    console.log(`${v.padEnd(10)} HP lost ${pct(mean(b.hp), 1)} → ${pct(mean(a.hp), 1)} (${pd(a.hp, b.hp, 1)}) · spikes ${rate(b.sp)} → ${rate(a.sp)} · Marker dies first ${pct(mean(b.mFirst))} → ${pct(mean(a.mFirst))}% · protect uses/fight ${mean(b.prot).toFixed(2)} → ${mean(a.prot).toFixed(2)}`); } }
}

if (cmd === 'big') {
  const n = +(opt.n || 3000), cells = [], U = +(opt.unwin ?? 40);
  const COMBOS = { 'Regen+Armored+Bulwark': ['Regenerating', 'Armored', 'Bulwark'], 'Vampiric+Armored+Riposting': ['Vampiric', 'Armored', 'Riposting'], 'Mender+Armored+Warded': ['Mender', 'Armored', 'Warded'],
    'Regen+Armored+Brutal': ['Regenerating', 'Armored', 'Brutal'], 'Armored+Bulwark+Brutal': ['Armored', 'Bulwark', 'Brutal'], 'Regen+Brutal+Hasted': ['Regenerating', 'Brutal', 'Hasted'], 'Brutal+Hasted+Commander': ['Brutal', 'Hasted', 'Commander'] };
  const ROLESC = String(opt.roles || 'Brute,Bruiser').split(','), only = opt.combos ? String(opt.combos).split(',') : null;
  if (opt.levelUnit) Object.assign(COMBOS, { 'RegenL+Armored+Bulwark': ['RegenL', 'Armored', 'Bulwark'], 'VampL+Armored+Riposting': ['VampL', 'Armored', 'Riposting'], 'RegenL+Armored+Brutal': ['RegenL', 'Armored', 'Brutal'], 'RegenL+Brutal+Hasted': ['RegenL', 'Brutal', 'Hasted'],
    'Armored+Riposting+Brutal': ['Armored', 'Riposting', 'Brutal'], 'VampL+Armored+Bulwark': ['VampL', 'Armored', 'Bulwark'], 'VampL+Riposting+Hasted': ['VampL', 'Riposting', 'Hasted'] });
  for (const L of lvls('5,10')) for (const role of ROLESC) {
    if (!only) for (const m of [1, 1.5, 2, 3, 4, 6]) cells.push({ kind: 'big', L, role, arm: 'plain', m, n: Math.min(n, 1500) });
    for (const [name, mods] of Object.entries(COMBOS)) if (!only || only.includes(name)) cells.push({ kind: 'big', L, role, arm: 'forced', mods, name, n, unwin: U });
    if (!only) for (const arm of ['dealt', 'dealt1']) cells.push({ kind: 'big', L, role, arm, n, unwin: U }); }
  const rs = await run(cells);
  console.log(`=== (c) sustain/defense mods on big bodies · subject + 1★ Striker + Caster (Bruiser also + Skirmisher), R4M fixed kits · designed, heuristic · n=${n} full-HP + n from 50% HP, paired seeds · unwinnable = heuristic loses and 3 of 3 rollout replays lose (first ${U} losses checked)`);
  for (const L of lvls('5,10')) for (const role of ROLESC) {
    const pl = cells.map((c, i) => [c, rs[i]]).filter(([c]) => c.L === L && c.role === role && c.arm === 'plain'), curve = pl.length ? pl.map(([c, r]) => [c.m, mean(r.hp)]) : [[1, 0.318], [1.5, 0.395], [2, 0.457], [3, 0.55], [4, 0.64], [6, 0.742]];   // no plain cells: Lv 5 Brute curve from raw/r4-big.txt
    const thr = hp => { for (let i = 1; i < curve.length; i++) if (hp <= curve[i][1]) { const [m0, h0] = curve[i - 1], [m1, h1] = curve[i]; return m0 + (m1 - m0) * (hp - h0) / Math.max(1e-9, h1 - h0); } return `>${curve.at(-1)[0]}`; };
    console.log(`\nLv ${L} ${role} · plain 1★ scaled ×m (√m HP, √m dmg): m ${curve.map(([m, h]) => `${m}: ${pct(h, 1)}%`).join(' · ')} HP lost; loss ${pl.map(([c, r]) => pct(mean(r.loss), 1)).join('/')}%`);
    console.log('subject (5★)                     price   measured ×   HP lost   loss %      slog %     rounds  loss from 50% HP   unwinnable (checked)');
    for (const [c, r] of cells.map((c, i) => [c, rs[i]]).filter(([c]) => c.L === L && c.role === role && c.arm !== 'plain')) {
      const m = thr(mean(r.hp)), price = mean(r.threat) / ROLES[role].t;
      console.log(`${(c.name || c.arm).padEnd(32)} ${price.toFixed(2).padStart(5)}   ${typeof m === 'number' ? m.toFixed(2).padStart(5) : m.padStart(5)}        ${pct(mean(r.hp), 1).padStart(5)}    ${rate(r.loss, 2).padStart(10)}  ${rate(r.slog, 2).padStart(10)}  ${mean(r.rnds).toFixed(1)}    ${rate(r.loss50, 1).padStart(9)}          ${r.unwin} (${r.checked} of ${r.loss.filter(Boolean).length})`);
      if (c.arm.startsWith('dealt') && r.lostMods.length) { const cnt = {}; for (const ms of r.lostMods) for (const x of ms) cnt[x] = (cnt[x] || 0) + 1; const sdm = r.lostMods.filter(ms => ms.filter(SUSTAIN_DEF).length >= 2).length;
        console.log(`      losses: ${r.lostMods.length} · with 2+ sustain/defense mods ${sdm} · mods in losses: ${Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', ')}`); } } }
}

if (cmd === 'fast') {
  const n = +(opt.n || 1000), cells = [], OFF = [-2, -1, 0, 1, 2, 3], HPW = [0.5, 0.7, 1.0];
  for (const L of lvls('1,5,10')) for (const off of OFF) for (const hpW of HPW) for (const pol of ['h', 'focusQ', 'focus']) cells.push({ kind: 'fast', L, off, hpW, pol, n });
  const rs = await run(cells), g = (L, off, hpW, pol) => rs[cells.findIndex(c => c.L === L && c.off === off && c.hpW === hpW && c.pol === pol)];
  console.log(`=== (d) fast band × player intent · 2 Skirmishers (R4H fixed kit) at speed = merc mean + off, HP = w × H, + a 1★ Striker · designed squads, n=${n} paired · `
    + 'killed before its first action (% of fast foes) · pre-empted deaths (% of fast-foe deaths in a round before it acted) · HP lost');
  console.log('policies: h = heuristic · focusQ = +12 to hit a fast foe that has not acted yet this round · focus = +12 to hit a fast foe always');
  for (const L of lvls('1,5,10')) { const ms = g(L, 0, 0.7, 'h').ms; console.log(`\nLv ${L} · merc round speed mean ${ms.mean.toFixed(2)} (sd ${ms.sd.toFixed(2)} between mercs; per-round flips add ≈ ±1.6) · role speeds at this level: Skirmisher ${speedAt(L, 7).toFixed(1)}, Striker ${speedAt(L, 5).toFixed(1)}`);
    console.log('off  HP w   killed before acting h / focusQ / focus     pre-empted deaths h / focusQ     fast-foe turns h / focusQ   HP lost h / focusQ (Δ paired)');
    for (const off of OFF) for (const hpW of HPW) { const h = g(L, off, hpW, 'h'), q = g(L, off, hpW, 'focusQ'), a = g(L, off, hpW, 'focus'), nn = xs => xs.filter(x => !isNaN(x));
      console.log(`${(off >= 0 ? '+' : '') + off}   ${hpW.toFixed(1)}    ${pct(mean(h.pre)).padStart(3)} / ${pct(mean(q.pre)).padStart(3)} / ${pct(mean(a.pre)).padStart(3)}  (±${pct(1.96 * sd(q.pre) / Math.sqrt(n))})             ${pct(mean(nn(h.preR))).padStart(3)} / ${pct(mean(nn(q.preR))).padStart(3)}                ${mean(h.acts).toFixed(2)} / ${mean(q.acts).toFixed(2)}             ${pct(mean(h.hp), 1)} / ${pct(mean(q.hp), 1)} (${pd(q.hp, h.hp, 1)})`); } }
}

if (cmd === 'size') {
  const n = +(opt.n || 2000), cells = [], ARMS = [['brute', 1], ['split', 1], ['split', 1.1], ['split', 1.2], ['split', 1.35], ['bruisers', 1]];
  for (const L of lvls('1,5,10')) for (const [arm, m] of ARMS) cells.push({ kind: 'size', L, arm, m, n });
  const rs = await run(cells), g = (L, arm, m) => rs[cells.findIndex(c => c.L === L && c.arm === arm && c.m === m)];
  console.log(`=== (e1) size-2 concentration · R4M fixed kits, pack = X + 1★ Striker + Caster · designed, heuristic, n=${n} paired · split = the Brute as two size-1 halves (same total HP and damage per round), ×m threat (√m HP, √m dmg)`);
  for (const L of lvls('1,5,10')) { const b = g(L, 'brute', 1), sp = ARMS.filter(([a]) => a === 'split').map(([, m]) => [m, mean(g(L, 'split', m).hp)]);
    let prem = '>1.35'; for (let i = 1; i < sp.length; i++) if (mean(b.hp) <= sp[i][1]) { const [m0, h0] = sp[i - 1], [m1, h1] = sp[i]; prem = (m0 + (m1 - m0) * (mean(b.hp) - h0) / Math.max(1e-9, h1 - h0)).toFixed(2); break; }
    if (mean(b.hp) < sp[0][1]) prem = '<1';
    console.log(`\nLv ${L}: concentration premium (split ×m that matches the Brute's HP lost) ≈ ${prem}`);
    for (const [arm, m] of ARMS) { const r = g(L, arm, m); console.log(`  ${(arm + (arm === 'split' ? ' ×' + m : '')).padEnd(12)} HP lost ${pct(mean(r.hp), 1)} (${arm === 'brute' && m === 1 ? 'base' : pd(r.hp, b.hp, 1) + ' vs Brute'})  win from 25% ${pct(mean(r.win))}  rounds ${mean(r.rnds).toFixed(2)}`); } }
}

if (cmd === 'budget') {
  const n = +(opt.n || 600), L = +(opt.L || 5), cells = [];
  cells.push({ kind: 'budget', L, k: 4, build: 'default', mult: 1, n });
  for (const k of [1, 2, 3]) for (const build of ['default', 'half']) for (const mult of [0.6, 0.8, 1, 1.25]) cells.push({ kind: 'budget', L, k, build, mult, n });
  const rs = await run(cells), g = (k, build, mult) => rs[cells.findIndex(c => c.k === k && c.build === build && c.mult === mult)], b4 = g(4, 'default', 1);
  console.log(`=== (e2) squad size × budget · Lv ${L} · squad = the designed squad's first k mercs (lab mercs=k) · packs at mult × budgetFor(k) = 4 (k/4)^1.5 · half = bought at 2× budget, every foe at half HP · boss scaled by budgetFor(k)/4 (HP, escort) · n=${n} quests`);
  console.log('k  build    mult  budget   foes/pack   quest %    3-pack run %   regular HP lost   rounds   regular win %   boss win when reached');
  const row = (k, build, mult, r) => console.log(`${k}  ${build.padEnd(7)}  ${mult.toFixed(2)}  ${(budgetFor(k) * mult).toFixed(2).padStart(5)}    ${mean(r.foes).toFixed(2)}        ${rate(r.q, 0).padStart(6)}    ${rate(r.run, 0).padStart(6)}        ${pct(mean(r.hp), 1).padStart(5)}           ${mean(r.rnds).toFixed(2)}     ${pct(mean(r.win), 1)}           ${r.boss.length ? pct(mean(r.boss)) + '% of ' + r.boss.length : '-'}`);
  row(4, 'default', 1, b4); for (const k of [1, 2, 3]) for (const build of ['default', 'half']) for (const mult of [0.6, 0.8, 1, 1.25]) row(k, build, mult, g(k, build, mult));
}

if (cmd === 'stars') {
  const n = +(opt.n || 600), cells = [], ARMS = ['base', 'top2', 'top3', 'top4', 'top5', 'top3x2', 'mix'];
  for (const L of lvls('1,3,5,8,10')) for (const arm of ARMS) cells.push({ kind: 'stars', L, arm, n });
  const rs = await run(cells), g = (L, arm) => rs[cells.findIndex(c => c.L === L && c.arm === arm)];
  console.log(`=== (f) stars by level · lab quests (3 rule packs at budget 4, fixed kits, random boss), n=${n} paired (mix draws extra rng: looser pairing) · topK = one random foe per regular pack rebuilt at K★ ON TOP of the budget (mods dealt blind) · top3x2 = two foes at 3★ · mix = the builder's stars, budget-paid`);
  console.log('Lv  arm      +threat/pack (total)  mods/pack  quest %    Δquest      Δquest per +1 threat   reward/quest (×base)   spike %  slog %');
  for (const L of lvls('1,3,5,8,10')) { const b = g(L, 'base');
    for (const arm of ARMS) { const r = g(L, arm), dq = mean(r.q) - mean(b.q), add = mean(r.add);
      console.log(`${String(L).padStart(2)}  ${arm.padEnd(7)}  ${arm === 'base' || arm === 'mix' ? '    -' : add.toFixed(2).padStart(5)} (${mean(r.tot).toFixed(2)})        ${mean(r.mods).toFixed(2)}      ${rate(r.q, 0).padStart(6)}   ${arm === 'base' ? '       ' : pd(r.q, b.q).padEnd(7)}     ${arm.startsWith('top') ? (100 * dq / add).toFixed(1).padStart(6) : '     -'}                 ${(mean(r.rew) / mean(b.rew)).toFixed(2)}                 ${pct(mean(r.sp), 2)}    ${pct(mean(r.slog), 2)}`); } }
}
