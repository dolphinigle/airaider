// E-0012 X4 stars and mods (design-v1.md E7, E8, T7, T8). Throwaway design tool: imports the sim, owns no rules (dealer variants live here).
//   node exp/x4-mods.mjs price  [L=5 n=2000 qn=600]     every mod alone on one 1★ foe of an on-level pack: fights (HP lost, spikes, stress) + quests (win), threat × by equivalence
//   node exp/x4-mods.mjs stars  [lvls=1,5,10 n=2000 qn=600 table=<json>]   each star 1-5 (frame only / E8-dealt mods), threat × ; table= tries another K.stars
//   node exp/x4-mods.mjs combos [L=5 n=6000]            one 5★ foe with 3 random mods per pack: E8 dealer vs no-rules dealer vs one-rule-off; worst pairs; rollout replays of losses
//   node exp/x4-mods.mjs decide [L=5 n=300]             per mod: naive / heuristic / rollout on the same fights: smart-play gain and target choice on the modded foe
//   node exp/x4-mods.mjs packs  [lvls=1,5,10 qn=600]     quests with k foes per regular pack upgraded to s★ (E8 mods): quest odds by level; early vs late placement
// THREAT ×: the mod/star makes the foe as dangerous as a plain copy of it with m× threat (√m HP and √m damage: threat ≈ HP × damage, Lanchester),
// read off an equivalence curve (same fights, the chosen foe scaled by m) on squad HP lost per fight (fights) and on quest loss rate (quests).
// Bed = lab.mjs's: designed squad, heuristic player, rule packs at 1★ (buildPack, fixed kits), seed s → pack rng s*1009+L*13; one foe per pack is the subject.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, buildPack, buildQuest, buildFoe, dealMods, MODS, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), cmd = args[0] || 'price';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 1) => (x == null || isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(d));
const MOD_NAMES = Object.keys(MODS), SCALES = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];

// ---------- the subject foe and its variants
const stuns = d => d.abilities.some(a => (a.statuses || []).some(s => s.k === 'Stun'));
const rankAt = (foes, i) => 1 + foes.slice(0, i).reduce((s, d) => s + (d.size || 1), 0);
const pickIdx = (foes, r, anyRank, not = []) => { const ok = foes.map((_, i) => i).filter(i => !not.includes(i) && (anyRank || rankAt(foes, i) <= 3)); return ok.length ? ok[Math.floor(r() * ok.length)] : null; };
const DOT = new Set(['Bleed', 'Poison', 'Burn']);
const scaleDef = (d, hm, dm) => ({ ...d, hp: Math.max(1, Math.round(d.hp * hm)),
  abilities: d.abilities.map(a => ({ ...a, ...(a.dmg ? { dmg: a.dmg * dm } : {}), ...(a.statuses ? { statuses: a.statuses.map(s => (DOT.has(s.k) && s.pot != null ? { ...s, pot: s.pot * dm } : s)) } : {}) })) });
const wpick = (r, a, w) => { let x = r() * a.reduce((s, v) => s + w(v), 0); for (const v of a) if ((x -= w(v)) <= 0) return v; return a.at(-1); };
// dealers. rules = E8 as enemies.dealMods (≤1 per tag dmg/heal/aura/tempo, tempo+dmg only 4★+, Relentless 5★, auras on ranks 1-3) + moreCap 1.6 + never-immune clamp.
// none = distinct uniform mods, no tags, no cap, no clamp, auras anywhere. One-rule-off: tags (tag rules off), cap (moreCap ∞), aura (aura rank off), immune (clamp off).
export const DEALERS = ['rules', 'none', 'tags', 'cap', 'aura', 'immune'];
function deal(dl, n, r, star, rank) {
  if (dl === 'rules' || dl === 'cap' || dl === 'immune') return dealMods(n, r, { star, rank });
  if (dl === 'aura') return dealMods(n, r, { star, rank: 1 });
  const out = [];
  for (let i = 0; i < n; i++) { const c = Object.keys(MODS).filter(nm => !out.includes(nm) && (dl === 'none' || (!(MODS[nm].aura && rank > 3) && !(MODS[nm].big && star < 5))));
    if (!c.length) break; out.push(wpick(r, c, x => (x === 'Treasure' ? 0.3 : 1))); }
  return out;
}
// spec: {k:'none'} | {k:'scale', m, hpOnly} | {k:'mod', mod, star} | {k:'star', star, dealer:'frame'|DEALERS}
function variant(L, fam, d0, rank, spec, r) {
  if (!spec || spec.k === 'none') return d0;
  if (spec.k === 'scale') return spec.hpOnly ? scaleDef(d0, spec.m, 1) : scaleDef(d0, Math.sqrt(spec.m), Math.sqrt(spec.m));
  const base = { family: fam, kits: 'fixed', r, noStun: !stuns(d0), rank };
  if (spec.k === 'mod') return buildFoe(L, d0.role, { ...base, star: spec.star || 1, mods: [spec.mod] });
  const dl = spec.dealer || 'rules', st = spec.star, mods = dl === 'frame' ? [] : deal(dl, K.stars[st].mods, r, st, rank), d = buildFoe(L, d0.role, { ...base, star: st, mods });
  if (dl === 'none' || dl === 'cap') d.moreCap = Infinity;
  if (dl === 'none' || dl === 'immune') d.mods = d.mods.filter(m => m.name !== 'caps');
  return d;
}

// ---------- one fight with the extra X4 reads: big foe hits (share of the target's max HP), attacks on the subject, its kill order
function track(pol, st) { return (f, u) => { const a = pol(f, u); if (a.kind === 'ab' && E.isAttack(a.ab)) { st.atk++; if (a.ts.main === st.tid || (a.ts.main == null && a.ts.ids.includes(st.tid))) st.on++; } return a; }; }
function runOne(mercs, foes, tdef, pol, seed, P) {
  const f = E.newFight({ mercs, foes, seed, params: P, log: false, events: true }), s0 = snap(f), st = { atk: 0, on: 0, tid: f.units.find(u => u.d === tdef)?.id ?? -1 };
  E.runFight(f, track(POLICIES[pol], st)); const m = fightMetrics(f, s0);
  let big40 = 0, big60 = 0, maxHit = 0, order = 0, kOrder = 0;
  for (const e of f.ev) { const t = f.units[e.id];
    if (e.t === 'dmg' && !e.dot && t?.merc && e.src != null && !f.units[e.src].merc) { const x = e.n / t.maxHp; if (x > maxHit) maxHit = x; if (x >= 0.4) big40++; if (x >= 0.6) big60++; }
    if (e.t === 'death') { order++; if (e.id === st.tid) kOrder = order; } }
  return { win: m.win ? 1 : 0, hp: +m.hpLost.toFixed(4), rounds: m.rounds, spike: m.spikes ? 1 : 0, lock: m.locks ? 1 : 0, slog: m.slog ? 1 : 0, r1: m.r1down ? 1 : 0, stress: +m.stress.toFixed(2),
    downs: m.downs, big40: big40 ? 1 : 0, big60: big60 ? 1 : 0, maxHit: +maxHit.toFixed(3), atk: st.atk, on: st.on, kOrder };
}
const sqCache = new Map(), squadOf = (s, L) => { const k = `${s}|${L}`; if (!sqCache.has(k)) sqCache.set(k, squad(s, L, 'designed')); return sqCache.get(k); };
export function aggF(ms) {
  const n = ms.length, r = k => mean(ms.map(m => m[k])), atk = ms.reduce((s, m) => s + m.atk, 0);
  return { n, win: r('win'), hp: r('hp'), rounds: r('rounds'), spike: r('spike'), lock: r('lock'), slog: r('slog'), r1: r('r1'), stress: r('stress'), downs: r('downs'), big40: r('big40'), big60: r('big60'),
    maxHit: r('maxHit'), tShare: ms.reduce((s, m) => s + m.on, 0) / Math.max(1, atk), kFirst: ms.filter(m => m.kOrder === 1).length / n, kNever: ms.filter(m => !m.kOrder).length / n };
}

// ---------- X4 fixes under test (cell flag fixed: true swaps these into MODS for that process only; enemies.mjs is untouched)
// principle each fix follows: a mod's price comes from the decision it asks for, not from a hidden tax paid every fight.
const r1 = x => Math.round(x * 10) / 10, pctHp = u => u.hp / u.maxHp;
export const FIXES = {
  // death burst at half a normal hit (was min(20% foe HP, 1.2 hits) ≈ a full hit on every kill): picks WHO lands the kill, not a flat HP tax
  Volatile: { tags: ['death'], text: 'on death, Fire burst on its killer: half a normal hit',
    make: c => ({ hooks: { onDeath: [({ f, u, other, api }) => { const t = other?.merc && !other.out ? other : api.foes(f, u)[0]; if (!t) return; api.hit(f, u, t, Math.max(1, Math.round(0.5 * c.hit * (1 - Math.min(0.95, S.defOf(t, 'Fire')))))); }] } }) },
  // riposte at 25% of a hit, first hit each round (was 50%)
  Riposting: { tags: ['def'], text: 'strikes back at the first hit each round (25%)',
    make: c => ({ hooks: { onRoundStart: [({ f, u }) => { if (!S.has(u, 'Riposte')) S.add(f, u, { k: 'Riposte', n: 1, pot: r1(0.25 * c.hit) }); }] } }) },
  // splits the first time it is hit under half HP WHEN there is room (was: only at the crossing moment, so a full line never split)
  Splitting: { tags: ['def'], text: 'under half HP splits into two as soon as there is room',
    make: () => ({ hooks: { onHitTaken: [({ f, u, api }) => { if (u.split || u.out || u.hp <= 1 || pctHp(u) > 0.5) return; if (f.lines[u.side].reduce((s, id) => s + f.units[id].size, 0) + u.size > 4) return;
      u.split = 1; const half = Math.ceil(u.hp / 2); u.hp = half; const d = { ...u.d, name: u.d.name.replace(/ Splitting/, '') + ' (split)', hp: half, mods: (u.d.mods || []).filter(m => m.name !== 'Splitting') }; const x = api.summon(f, u.side, d); if (x) x.split = 1; }] } }) },
  // hunts the most hurt merc in reach (a visible AI change) + 25% more vs mercs under 50% (was +50% vs <50% on random targets: almost never fired)
  Executioner: { tags: ['dmg'], text: 'attacks the most hurt merc in reach; deals 25% more to mercs under 50% HP',
    make: () => ({ stats: u => { u.abilities = u.abilities.map(a => (a.dmg && a.target?.side === 'foe' && a.target?.area !== 'all' && !a.rule ? { ...a, rule: 'lowestPct' } : a)); },
      hooks: { dealMore: [({ other }) => (other?.merc && pctHp(other) < 0.5 ? 1.25 : 1)] } }) },
  // telegraphed big hit: capped at 50% of a merc's HP and can't crit (was 2.2 hits × star × mods × crit 1.5: up to ~0.9 of a merc in one shown hit)
  Charging: { tags: ['dmg'], text: 'every 3rd round a shown Charged Blow (up to half a merc\'s HP, never crits); stun delays it',
    make: c => { const ab = { name: 'Charged Blow', skill: 'Mod', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: r1(Math.min(K.charge * c.hit, 0.5 * c.mhp)), type: 'Physical', when: () => false, special: { crit: -1 } };
      return { hooks: { onRoundStart: [({ f, u }) => { u.chg = (u.chg || 0) + 1; if (S.has(u, 'Stun')) return;
        if (u.chg % 3 === 0 && !u.intent) { const tss = E.targetSets(f, u, ab); if (tss.length) u.intent = { ab, main: tss[Math.floor(E.rand(f) * tss.length)].main }; } }] } }; } },
  // heals 10% of its 1★ body each turn (was 10% of its own max HP, so a 5★ Brute healed 2.4× more: mods compounding with stars)
  Regenerating: { tags: ['heal'], text: 'heals 10% of its 1★ HP each turn, halved under Bleed or Burn',
    make: () => ({ hooks: { onTurnStart: [({ f, u, api }) => { api.heal(f, u, Math.ceil((u.maxHp / (K.stars[u.d.star || 1]?.hp || 1)) * 0.1 * (S.has(u, 'Bleed') || S.has(u, 'Burn') ? 0.5 : 1))); }] } }) },
};
const applyFixes = () => { for (const [k, v] of Object.entries(FIXES)) MODS[k] = { ...MODS[k], ...v }; };

// ---------- cells. fight cell: n single fights from full HP; c = { L, n, seed0, spec, pols, anyRank, keep, rolloutLost, K, P }
export function fightCell(c) {
  setK(c.K || {}); const P = withParams(c.P || {}), L = c.L, pols = c.pols || ['heuristic'], res = Object.fromEntries(pols.map(p => [p, []])), keep = [];
  for (let s = 1 + (c.seed0 || 0); s <= (c.n || 2000) + (c.seed0 || 0); s++) {
    const pk = buildPack(L, K.budget, rng(s * 1009 + L * 13), { packs: 'rules', stars: 1, kits: 'fixed' });
    const i = pickIdx(pk.foes, rng(s * 7777 + L), c.anyRank), d = variant(L, pk.family, pk.foes[i], rankAt(pk.foes, i), c.spec, rng(s * 4243 + L * 7));
    const foes = pk.foes.map((x, j) => (j === i ? d : x));
    for (const pol of pols) {
      const m = runOne(squadOf(s, L), foes, d, pol, s * 7919, P); m.s = s; res[pol].push(m);
      if (c.rolloutLost && pol === 'heuristic' && !m.win) { m.rWins = 0; for (let k = 0; k < 3; k++) m.rWins += runOne(squadOf(s, L), foes, d, 'rollout', s * 7919 + k * 1000003, P).win; }
      if (c.keep && pol === pols[0]) keep.push({ s, mods: d.modNames || [], rank: rankAt(pk.foes, i), role: d.role, ...m });
    }
  }
  return { c, agg: Object.fromEntries(pols.map(p => [p, aggF(res[p])])), hp: Object.fromEntries(pols.map(p => [p, res[p].map(m => m.hp)])), win: Object.fromEntries(pols.map(p => [p, res[p].map(m => m.win)])), keep };
}
// quest cell: lab.mjs quests (3 rule packs at 1★ + random boss); in regular fights `fights` (default all), `count` foes get the spec (E8 dealer by default)
export function questCell(c) {
  setK(c.K || {}); const P = withParams(c.P || {}), L = c.L, N = c.n || 600, qs = [];
  for (let s = 1 + (c.seed0 || 0); s <= N + (c.seed0 || 0); s++) {
    const q = buildQuest(L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 }), fights = q.all.map(x => [...x]);
    for (let i = 0; i < q.fights.length; i++) { if (c.fights && !c.fights.includes(i)) continue; const used = [];
      for (let k = 0; k < (c.count ?? 1); k++) { const j = pickIdx(fights[i], rng(s * 7777 + L * 31 + i * 3 + k), c.anyRank, used); if (j == null) break; used.push(j);
        fights[i][j] = variant(L, q.family, fights[i][j], rankAt(fights[i], j), c.spec, rng(s * 4243 + L * 7 + i * 11 + k)); } }
    const units = squadOf(s, L + (c.off || 0)).map(d => E.mercUnit(d, P)), out = [];
    for (let i = 0; i < fights.length; i++) {
      const f = E.newFight({ mercs: units, foes: fights[i], seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, POLICIES[c.pol || 'heuristic']);
      const m = fightMetrics(f, s0); m.boss = !!q.boss && i === fights.length - 1; out.push(m); if (!m.win) break; E.betweenFights(units, P);
    }
    qs.push({ won: out.length === fights.length && out.at(-1).win ? 1 : 0, out });
  }
  const reg = qs.flatMap(q => q.out.filter(m => !m.boss)), bs = qs.flatMap(q => q.out.filter(m => m.boss)), all = qs.flatMap(q => q.out);
  const rate = (xs, fn) => xs.filter(fn).length / Math.max(1, xs.length);
  return { c, n: N, quest: mean(qs.map(q => q.won)), won: qs.map(q => q.won), regWin: rate(reg, m => m.win), regHp: mean(reg.map(m => m.hpLost)), boss: rate(bs, m => m.win), bossN: bs.length,
    reach: bs.length / N, spike: rate(all, m => m.spikes), slog: rate(all, m => m.slog), lock: rate(all, m => m.locks), rounds: mean(reg.map(m => m.rounds)) };
}

// ---------- parallel driver (each cell its own process, so K overrides never leak)
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => {
    const tb = opt.table ? JSON.parse(opt.table) : null, Kst = tb && { stars: Object.fromEntries(Object.entries(K.stars).map(([s, v]) => [s, { ...v, ...(tb[s] || {}) }])) };
    cells.forEach(c => { if (opt.fixed) c.fixed = true; if (opt.cut) c.cut = opt.cut.split(','); if (Kst) c.K = { ...(c.K || {}), ...Kst }; });
    const out = new Array(cells.length); let next = 0, done = 0; if (!cells.length) return res(out);
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { try { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); } catch (e) { console.error('cell failed', JSON.stringify(cells[i]).slice(0, 200)); out[i] = null; } if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}
// equivalence: m where the curve (ys over SCALES, increasing in m) reaches y; linear between points, extrapolated past the ends
function equiv(ys, y, xs = SCALES) {
  for (let i = 0; i < xs.length - 1; i++) if ((y >= ys[i] && y <= ys[i + 1]) || (i === 0 && y < ys[0]) || (i === xs.length - 2 && y > ys[i + 1])) { const d = ys[i + 1] - ys[i]; return d ? xs[i] + ((y - ys[i]) / d) * (xs[i + 1] - xs[i]) : xs[i]; }
  return NaN;
}
const pairedSE = (a, b) => { const d = a.map((x, i) => x - b[i]), m = mean(d); return 1.96 * Math.sqrt(mean(d.map(x => (x - m) ** 2)) / d.length); };
const lvls = d => String(opt.lvls || d).split(',').map(Number), N = +(opt.n || 2000), QN = +(opt.qn || 600), L0 = +(opt.L || 5);
const curveCells = (L, extra = {}) => [...SCALES.map(m => ({ t: 'f', L, n: N, spec: { k: 'scale', m }, ...extra })), ...SCALES.map(m => ({ t: 'q', L, n: QN, spec: { k: 'scale', m }, ...extra }))];
const curvesOf = (rs, L) => { const f = SCALES.map(m => rs.find(r => r.c.t === 'f' && r.c.L === L && r.c.spec.k === 'scale' && r.c.spec.m === m && !r.c.spec.hpOnly));
  const q = SCALES.map(m => rs.find(r => r.c.t === 'q' && r.c.L === L && r.c.spec.k === 'scale' && r.c.spec.m === m && !r.c.spec.hpOnly));
  return { f, q, fy: f.map(r => r.agg.heuristic.hp), qy: q.map(r => 1 - r.quest) }; };
const cellRun = c => { if (c.fixed) applyFixes(); for (const m of c.cut || []) delete MODS[m]; return c.t === 'q' ? questCell(c) : fightCell(c); };

if (cmd === 'cell') console.log(JSON.stringify(cellRun(JSON.parse(args[1]))));
else if (cmd === 'price') {
  const L = L0, cells = [...curveCells(L), ...SCALES.slice(2, 8).map(m => ({ t: 'f', L, n: N, spec: { k: 'scale', m, hpOnly: true } }))];
  const PM = opt.mods ? opt.mods.split(',') : MOD_NAMES, fx = opt.fixed ? { fixed: true } : {};
  for (const mod of PM) cells.push({ t: 'f', L, n: N, spec: { k: 'mod', mod }, ...fx }, { t: 'q', L, n: QN, spec: { k: 'mod', mod }, ...fx });
  const rs = await runCells(cells), cv = curvesOf(rs, L), b = cv.f[2], bq = cv.q[2], B = b.agg.heuristic;
  console.log(`X4 PRICE${opt.fixed ? ' (X4 FIXES: ' + Object.keys(FIXES).join(', ') + ' as in FIXES)' : ''} · Lv${L} · one 1★ foe per pack (ranks 1-3) gets the mod · fights n=${N} from full HP · quests n=${QN} (the mod on one foe in each of the 3 regular packs) · heuristic, designed squad`);
  console.log('equivalence curve (subject foe scaled to m× threat = √m HP, √m damage):');
  console.log('  m      ' + SCALES.map(m => String(m).padStart(6)).join('') + '\n  HPlost ' + cv.fy.map(y => pct(y, 1).padStart(6)).join('') + '\n  quest% ' + cv.q.map(r => pct(r.quest).padStart(6)).join('') + '\n  spike% ' + cv.f.map(r => pct(r.agg.heuristic.spike, 1).padStart(6)).join('') + '\n  rounds ' + cv.f.map(r => f1(r.agg.heuristic.rounds).padStart(6)).join(''));
  const ho = rs.filter(r => r.c.spec.hpOnly); console.log('  HP-only scaling m×HP: ' + ho.map(r => `${r.c.spec.m}: HPlost ${pct(r.agg.heuristic.hp, 1)} rounds ${f1(r.agg.heuristic.rounds)}`).join(' · '));
  console.log(`baseline (no mod): HP lost ${pct(B.hp, 1)}% · fight win ${pct(B.win, 1)} · spike ${pct(B.spike, 1)} · slog ${pct(B.slog, 1)} · rounds ${f1(B.rounds)} · stress/merc ${f1(B.stress)} · hits ≥40% maxHP in ${pct(B.big40, 1)}% of fights · quest ${pct(bq.quest)}%`);
  console.log('\nmod           tags         old× | ΔHPlost ±   Δrounds Δstress Δspike Δslog big40 | threat×(HP) | Δquest ±   threat×(quest) | attacks on it  killed 1st');
  const rows = [];
  for (const mod of PM) {
    const f = rs.find(r => r.c.t === 'f' && r.c.spec.mod === mod), q = rs.find(r => r.c.t === 'q' && r.c.spec.mod === mod), A = f.agg.heuristic;
    const tf = equiv(cv.fy, A.hp), tq = equiv(cv.qy, 1 - q.quest); rows.push({ mod, tf, tq, A, q });
    console.log(`${mod.padEnd(13)} ${MODS[mod].tags.join(',').padEnd(11)} ${f2(MODS[mod].price)} | ${sgn(A.hp - B.hp).padStart(6)} ${pct(pairedSE(f.hp.heuristic, b.hp.heuristic), 1).padStart(3)}  ${(A.rounds - B.rounds >= 0 ? '+' : '') + f2(A.rounds - B.rounds)}   ${(A.stress - B.stress >= 0 ? '+' : '') + f1(A.stress - B.stress)}  ${sgn(A.spike - B.spike).padStart(5)} ${sgn(A.slog - B.slog).padStart(5)} ${pct(A.big40, 1).padStart(5)} | ${f2(tf).padStart(8)}    | ${sgn(q.quest - bq.quest, 0).padStart(4)} ±${pct(pairedSE(q.won, bq.won))}  ${f2(tq).padStart(8)}      | ${pct(A.tShare).padStart(3)}% (base ${pct(B.tShare)}%)  ${pct(A.kFirst).padStart(3)}% (${pct(B.kFirst)}%)`);
  }
  console.log('\nthreat×(HP) = equivalent m on squad HP lost per fight; threat×(quest) = equivalent m on quest loss rate. ± = 95% paired.');
}
else if (cmd === 'stars') {
  const table = opt.table ? JSON.parse(opt.table) : null, Kx = table ? { stars: Object.fromEntries(Object.entries(K.stars).map(([s, v]) => [s, { ...v, ...(table[s] || {}) }])) } : {}, cells = [];
  for (const L of lvls('1,5,10')) { cells.push(...curveCells(L));
    for (const st of [2, 3, 4, 5]) for (const dealer of ['frame', 'rules']) cells.push({ t: 'f', L, n: N, spec: { k: 'star', star: st, dealer }, K: Kx, fixed: !!opt.fixed }, { t: 'q', L, n: QN, spec: { k: 'star', star: st, dealer }, K: Kx, fixed: !!opt.fixed }); }
  const rs = await runCells(cells);
  console.log(`X4 STARS · one foe per pack (ranks 1-3) at s★ · fights n=${N}, quests n=${QN} (one s★ foe in each regular pack) · K.stars ${JSON.stringify((table ? Kx.stars : K.stars))}`);
  for (const L of lvls('1,5,10')) { const cv = curvesOf(rs, L), B = cv.f[2].agg.heuristic, bq = cv.q[2];
    console.log(`\nLv${L}: baseline HP lost ${pct(B.hp, 1)}% · quest ${pct(bq.quest)}% · spike ${pct(B.spike, 1)}%`);
    console.log('star dealer | HPlost  Δ     threat×(HP)  step | quest  Δ    threat×(quest) | spike slog big40 rounds');
    for (const dealer of ['frame', 'rules']) { let prev = 1;
      for (const st of [2, 3, 4, 5]) { const f = rs.find(r => r.c.t === 'f' && r.c.L === L && r.c.spec.star === st && r.c.spec.dealer === dealer), q = rs.find(r => r.c.t === 'q' && r.c.L === L && r.c.spec.star === st && r.c.spec.dealer === dealer), A = f.agg.heuristic;
        const tf = equiv(cv.fy, A.hp), tq = equiv(cv.qy, 1 - q.quest);
        console.log(`${st}★   ${dealer.padEnd(6)} | ${pct(A.hp, 1).padStart(5)} ${sgn(A.hp - B.hp).padStart(5)}  ${f2(tf).padStart(6)}     ×${f2(tf / prev)} | ${pct(q.quest).padStart(4)} ${sgn(q.quest - bq.quest, 0).padStart(4)}  ${f2(tq).padStart(6)}        | ${pct(A.spike, 1).padStart(4)} ${pct(A.slog, 1).padStart(4)} ${pct(A.big40, 1).padStart(5)} ${f1(A.rounds)}`); prev = tf; } }
  }
}
else if (cmd === 'combos') {
  const L = L0, n = +(opt.n || 6000), cells = [{ t: 'f', L, n, spec: { k: 'none' }, anyRank: true, rolloutLost: true, keep: true }];
  for (const dealer of DEALERS) cells.push({ t: 'f', L, n, spec: { k: 'star', star: 5, dealer }, anyRank: true, rolloutLost: true, keep: true });
  cells.push({ t: 'f', L, n, spec: { k: 'star', star: 5, dealer: 'frame' }, anyRank: true, rolloutLost: true, keep: true });
  if (opt.fixed) cells.forEach(c => (c.fixed = true)); if (opt.cut) cells.forEach(c => (c.cut = opt.cut.split(',')));
  const rs = await runCells(cells);
  console.log(`X4 COMBOS${opt.fixed ? ' (FIXES on)' : ''}${opt.cut ? ' (cut: ' + opt.cut + ')' : ''} · Lv${L} · one foe per pack (any rank) → 5★ with 3 mods · n=${n} fights per dealer from full HP · heuristic; each heuristic loss replayed 3× by rollout`);
  console.log('dealer   | win%   HPlost rounds | spike%  lock%  slog%  r1down% | fights with a hit ≥40% / ≥60% of a merc\'s max HP | losses  rollout wins 0/3 (unwinnable)');
  const sum = r => { const A = r.agg.heuristic, ls = r.keep.filter(k => !k.win), un = ls.filter(k => k.rWins === 0).length;
    return `${pct(A.win, 1).padStart(5)}  ${pct(A.hp, 1).padStart(5)}  ${f1(A.rounds).padStart(4)}  | ${pct(A.spike, 2).padStart(5)} ${pct(A.lock, 2).padStart(6)} ${pct(A.slog, 2).padStart(6)} ${pct(A.r1, 2).padStart(6)}  | ${pct(A.big40, 1).padStart(5)} / ${pct(A.big60, 2).padStart(5)}${' '.repeat(28)} | ${String(ls.length).padStart(4)}  ${String(un).padStart(4)} (${pct(un / r.c.n, 2)}%)`; };
  console.log(`no star  | ${sum(rs[0])}`); DEALERS.forEach((d, i) => console.log(`${d.padEnd(8)} | ${sum(rs[i + 1])}`)); console.log(`frame    | ${sum(rs.at(-1))}   (5★ HP/damage, no mods)`);
  console.log('dealer one-rule-off: tags = no ≤1-per-tag rule; cap = no ×1.6 shared damage cap; aura = auras allowed on rank 4; immune = no defense/resist clamp');
  // per mod and per pair in the no-rules and rules sets
  for (const [name, r] of [['none', rs[2]], ['rules', rs[1]]]) {
    const K2 = r.keep, base = aggF(K2), by = {};
    for (const k of K2) { const ms = [...k.mods].sort(); for (let a = 0; a < ms.length; a++) for (let b2 = a + 1; b2 < ms.length; b2++) (by[ms[a] + '+' + ms[b2]] ||= []).push(k); }
    const score = g => g.spike + g.slog + (1 - g.win) + g.big60;
    const rows = Object.entries(by).filter(([, v]) => v.length >= 25).map(([p, v]) => [p, aggF(v)]).sort((a, b) => score(b[1]) - score(a[1]));
    console.log(`\n${name} dealer: worst mod pairs (≥25 fights; set mean: loss ${pct(1 - base.win, 1)} spike ${pct(base.spike, 1)} slog ${pct(base.slog, 1)} big60 ${pct(base.big60, 1)}  HP ${pct(base.hp, 1)})`);
    for (const [p, g] of rows.slice(0, 10)) console.log(`  ${p.padEnd(26)} n=${String(g.n).padStart(4)}  loss ${pct(1 - g.win, 1).padStart(4)}  spike ${pct(g.spike, 1).padStart(4)}  slog ${pct(g.slog, 1).padStart(4)}  big60 ${pct(g.big60, 1).padStart(4)}  HP ${pct(g.hp, 1)}  rounds ${f1(g.rounds)}`);
    const pm = MOD_NAMES.map(m => { const w = K2.filter(k => k.mods.includes(m)), wo = K2.filter(k => !k.mods.includes(m)); return w.length >= 30 ? [m, aggF(w), aggF(wo)] : null; }).filter(Boolean).sort((a, b) => score(b[1]) - score(b[2]) - (score(a[1]) - score(a[2])));
    console.log(`${name} dealer: each mod present vs absent (Δ loss / spike / slog / big60 / HP lost, points)`);
    console.log('  ' + pm.map(([m, w, wo]) => `${m} ${sgn(wo.win - w.win)}/${sgn(w.spike - wo.spike)}/${sgn(w.slog - wo.slog)}/${sgn(w.big60 - wo.big60)}/${sgn(w.hp - wo.hp)}`).join('\n  '));
    const r4 = K2.filter(k => k.rank === 4 && k.mods.some(m => MODS[m].aura)), r13 = K2.filter(k => k.rank <= 3 && k.mods.some(m => MODS[m].aura));
    if (r4.length) console.log(`${name}: aura carrier on rank 4 (n=${r4.length}): loss ${pct(1 - aggF(r4).win, 1)} slog ${pct(aggF(r4).slog, 1)} HP ${pct(aggF(r4).hp, 1)} killed-never ${pct(aggF(r4).kNever, 1)} · on ranks 1-3 (n=${r13.length}): loss ${pct(1 - aggF(r13).win, 1)} slog ${pct(aggF(r13).slog, 1)} HP ${pct(aggF(r13).hp, 1)}`);
    const un = K2.filter(k => !k.win && k.rWins === 0); if (un.length) console.log(`${name}: unwinnable-for-rollout fights: ` + un.slice(0, 12).map(k => `[${k.role} r${k.rank}: ${k.mods.join('+')}]`).join(' '));
  }
}
else if (cmd === 'decide') {
  const L = L0, n = +(opt.n || 300), pols = ['naive', 'heuristic', 'rollout'], cells = [{ t: 'f', L, n, spec: { k: 'none' }, pols }, { t: 'f', L, n, spec: { k: 'scale', m: 1.5 }, pols }, { t: 'f', L, n, spec: { k: 'scale', m: 1.5, hpOnly: true }, pols }];
  for (const mod of (opt.mods ? opt.mods.split(',') : MOD_NAMES)) cells.push({ t: 'f', L, n, spec: { k: 'mod', mod, star: +(opt.star || 3) }, pols, ...(opt.fixed ? { fixed: true } : {}) });
  cells.push({ t: 'f', L, n, spec: { k: 'star', star: +(opt.star || 3), dealer: 'frame' }, pols });
  const rs = await runCells(cells), b = rs[0];
  console.log(`X4 DECIDE · Lv${L} · one foe per pack (ranks 1-3) gets the mod on a ${opt.star || 3}★ frame · n=${n} paired fights from full HP · naive / heuristic / rollout`);
  console.log('subject           | HPlost naive heur roll | smart gain heur−naive  roll−heur (±)  | attacks on subject: naive heur roll | killed 1st heur roll');
  for (const r of rs) { const s = r.c.spec, nm = s.k === 'mod' ? s.mod : s.k === 'none' ? '(1★ plain)' : s.k === 'star' ? `(${s.star}★ no mod)` : `(1★ ×${s.m}${s.hpOnly ? ' HP' : ''})`, a = r.agg;
    const g1 = a.naive.hp - a.heuristic.hp, g2 = a.heuristic.hp - a.rollout.hp;
    console.log(`${nm.padEnd(17)} | ${pct(a.naive.hp, 1).padStart(5)} ${pct(a.heuristic.hp, 1).padStart(5)} ${pct(a.rollout.hp, 1).padStart(5)} | ${sgn(g1).padStart(6)}            ${sgn(g2).padStart(6)} ±${pct(pairedSE(r.hp.heuristic, r.hp.rollout), 1)}   | ${pct(a.naive.tShare).padStart(5)} ${pct(a.heuristic.tShare).padStart(4)} ${pct(a.rollout.tShare).padStart(4)}  | ${pct(a.heuristic.kFirst).padStart(4)} ${pct(a.rollout.kFirst).padStart(4)}   win h/r ${pct(a.heuristic.win, 1)}/${pct(a.rollout.win, 1)}`); }
}
else if (cmd === 'packs') {
  const cells = [], Ls = lvls('1,5,10');
  for (const L of Ls) { cells.push({ t: 'q', L, n: QN, spec: { k: 'none' } });
    for (const [st, count] of [[2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [2, 4], [3, 4]]) cells.push({ t: 'q', L, n: QN, spec: { k: 'star', star: st, dealer: 'rules' }, count, tag: `${count}× ${st}★` });
    for (const fi of [0, 2]) cells.push({ t: 'q', L, n: QN, spec: { k: 'star', star: 4, dealer: 'rules' }, count: 2, fights: [fi], tag: `2× 4★ in fight ${fi + 1} only` }); }
  const rs = await runCells(cells);
  console.log(`X4 PACKS · quests n=${QN} (3 rule packs + random boss) · k foes per regular pack upgraded to s★ with E8-dealt mods (no budget compensation) · heuristic, designed`);
  console.log('lvl  pack upgrade                 | quest% ±   Δ   | regWin regHP rounds | boss reached / won | spike slog');
  for (const r of rs) { const b = rs.find(x => x.c.L === r.c.L && x.c.spec.k === 'none');
    console.log(`${String(r.c.L).padStart(3)}  ${(r.c.tag || '1★ (baseline)').padEnd(28)} | ${pct(r.quest).padStart(4)} ±${pct(ci(r.quest, r.n))} ${r === b ? '    ' : sgn(r.quest - b.quest, 0).padStart(4)} | ${pct(r.regWin, 1).padStart(5)} ${pct(r.regHp).padStart(4)}  ${f1(r.rounds)}  | ${pct(r.reach).padStart(4)} / ${pct(r.boss).padStart(3)}     | ${pct(r.spike, 1).padStart(4)} ${pct(r.slog, 1).padStart(4)}`); }
}
else console.log('commands: price | stars | combos | decide | packs (see the header)');
