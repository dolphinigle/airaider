// E-0012 X5 adversarial verify (throwaway; imports the sim and x5-mechanics, changes no shared file). Fresh seeds (S0+1..S0+n), same bed as x5-bosses.mjs.
//   node exp/x5-verify.mjs arms  [lvls=5,8 n=300 rn=0]   confounds: escort count (super vs super-e1 vs summoner/mirror), HP budget (regular vs regular-hp),
//                                                          spike windows (held / stunned / multi-round), last stand on an over-levelled squad (L+2), rollout shown vs hidden (rn)
//   node exp/x5-verify.mjs reach [lvls=5 n=200]          the reach gap with and without back-rank escorts (super, escort 1.5 vs 0); teamScore of the +/- squads
//   node exp/x5-verify.mjs diag  [lvls=5 n=150]          countdown: merc turns with a shown big intent, and which answers are legal on those turns
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { naive, heuristic, rollout } from '../sim/policy.mjs';
import { squad, teamScore } from '../sim/mercs.mjs';
import { K, setK, buildQuest, H } from '../sim/enemies.mjs';
import { snap, fightMetrics, mean, ci } from '../sim/metrics.mjs';
import { hpM, squadsFor, hide, SHOW, isBig, ARM_X } from './x5-mechanics.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0] || 'arms';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const S0 = +(opt.S0 || 20000), pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (isNaN(x) ? '-' : x.toFixed(1));

// ---------- bed (as x5-bosses.mjs)
const qopt = (L, s, boss) => ({ boss, kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 });
const cp = us => us.map(u => ({ ...u, usesQ: { ...u.usesQ }, st: [...u.st] }));
function regular(L, s, defs, P) {
  const q = buildQuest(L, 3, qopt(L, s, 'none')), units = defs.map(d => E.mercUnit(d, P));
  for (let i = 0; i < 3; i++) { const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: P, log: false, events: true }); E.runFight(f, heuristic); if (f.result !== 'win') return { reached: false, units }; E.betweenFights(units, P); }
  return { reached: true, units };
}
// arms beyond x5: super-e1 = the super frame with summoner/mirror's escort budget (1); regular-hp = the 5★ regular with the frame's HP (bossHp × 4 × H)
const ARMV = {
  'super-e1': { mech: 'super', K: { escort: 1 } }, 'super-e0': { mech: 'super', K: { escort: 0 } },
  'regular-hp': { mech: 'regular', apply: (foes, L) => foes.map((d, i) => (i ? d : { ...d, hp: Math.round(K.bossHp * 4 * H(L)) })) },
};
function bossFoes(L, s, arm) {
  const v = ARMV[arm] || ARM_X[arm], k0 = { ...K }; if (v?.K) setK(v.K);
  const q = buildQuest(L, 3, qopt(L, s, v ? v.mech : arm)); let foes = q.all.at(-1); if (v?.apply) foes = v.apply(foes, L); setK(k0); return foes;
}
// spikes split by window: 'lost' (a held or stunned turn inside the window), 'multi' (window > 1 round), 'clean' (≤ 1 round, acted normally)
function spikeKinds(f, s0) {
  const last = {}, lastR = {}, lost = {}, acted = {}, done = {}, out = { clean: 0, lost: 0, multi: 0 };
  for (const u of f.units) if (u.merc) { last[u.id] = s0[u.id].hp / s0[u.id].maxHp; lastR[u.id] = 1; }
  const chk = e => { if (last[e.id] >= 0.7 && !done[e.id]) { done[e.id] = 1; out[lost[e.id] ? 'lost' : e.r - lastR[e.id] > 1 ? 'multi' : 'clean']++; } };
  for (const e of f.ev) { const u = f.units[e.id]; if (!u?.merc) continue;
    if (e.t === 'turn') acted[e.id] = 1; else if (e.t === 'lost') lost[e.id] = 1;
    else if (e.t === 'endTurn') { if (acted[e.id]) { last[e.id] = e.hp / e.maxHp; lastR[e.id] = e.r; done[e.id] = 0; lost[e.id] = 0; } acted[e.id] = 0; }
    else if (e.t === 'dd' || e.t === 'down') chk(e); }
  return out;
}
function boss(units, foes, pol, seed, P) {
  const f = E.newFight({ mercs: cp(units), foes, seed, params: P, log: false, events: true }), s0 = snap(f), b = f.units.find(u => !u.merc && (u.d.role === 'Boss' || u.d.boss));
  E.runFight(f, pol); const m = fightMetrics(f, s0), sk = spikeKinds(f, s0), bd = f.ev.find(e => e.t === 'death' && e.id === b?.id);
  return { w: m.win ? 1 : 0, r: m.rounds, sp: m.spikes ? 1 : 0, ...sk, sl: m.slog ? 1 : 0, hp: m.hpLost, esc: foes.length - 1, bhp: b ? b.maxHp : 0, bd: bd ? bd.r : 99 };
}
const seedsOf = c => { const o = []; for (let s = S0 + 1 + c.j; s <= S0 + c.n; s += c.W) o.push(s); return o; };
const ARMS = ['super', 'super-e1', 'summoner', 'mirror', 'regular', 'regular-hp', 'countdown', 'crew', 'phase', 'hostage', 'hostage-safe'];
function armsCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) {
    const d = regular(L, s, squad(s, L, 'designed'), P), rec = { s, reached: d.reached, a: {} };
    if (d.reached) for (const arm of ARMS) { const foes = bossFoes(L, s, arm), o = { h: boss(d.units, foes, heuristic, s * 7919 + 3, P), n: boss(d.units, foes, naive, s * 7919 + 3, P) };
      o.h.bhp /= H(L);
      if (s - S0 <= c.rn && (arm === 'super' || arm === 'countdown')) { o.ro = boss(d.units, foes, rollout, s * 7919 + 3, P).w; o.ron = boss(d.units, foes, hide(rollout, SHOW.none), s * 7919 + 3, P).w; }
      rec.a[arm] = o; }
    // last stand on an over-levelled squad (L+2) vs the level-L quest
    const o2 = regular(L, s, squad(s, L + 2, 'designed'), P); rec.ov = o2.reached;
    if (o2.reached) { const foes = bossFoes(L, s, 'super'), ls = K.lastStand; rec.ls2 = boss(o2.units, foes, heuristic, s * 7919 + 3, P); setK({ lastStand: 0 }); rec.ls0 = boss(o2.units, foes, heuristic, s * 7919 + 3, P); setK({ lastStand: ls }); }
    recs.push(rec);
  }
  return { c, recs };
}
function reachCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) { const sq = squadsFor(s, L, ['reach']), rec = { s, sq: {} };
    for (const k of ['+reach', '-reach']) { if (!sq[k]) continue; const d = regular(L, s, sq[k], P), o = { ts: teamScore(sq[k]), reached: d.reached ? 1 : 0 };
      if (d.reached) { o.e15 = boss(d.units, bossFoes(L, s, 'super'), heuristic, s * 7919 + 3, P).w; o.e0 = boss(d.units, bossFoes(L, s, 'super-e0'), heuristic, s * 7919 + 3, P).w; }
      rec.sq[k] = o; }
    recs.push(rec); }
  return { c, recs };
}
// diag: wrap the heuristic; on every merc turn with a shown big intent of a foe still to act, list the legal answers
function diagCell(c) {
  const P = withParams({}), L = c.L, t = { turns: 0, big: 0, stunUser: 0, killUser: 0, guard: 0, taunt: 0, brace: 0, healShield: 0, lethal: 0 };
  for (const s of seedsOf(c)) { const d = regular(L, s, squad(s, L, 'designed'), P); if (!d.reached) continue;
    const pol = (f, u) => { t.turns++; const th = f.units.filter(x => !x.merc && !x.out && x.intent && f.queue.includes(x.id) && isBig(f, x, x.intent));
      if (th.length) { t.big++; const acts = E.legalActions(f, u).filter(a => a.kind === 'ab'), has = p => acts.some(p), sts = a => [...(a.ab.statuses || []), ...(a.ab.self || [])];
        const users = new Set(th.map(x => x.id));
        if (has(a => a.ts.ids.some(i => users.has(i)) && sts(a).some(q => q.k === 'Stun'))) t.stunUser++;
        if (has(a => E.isAttack(a.ab) && a.ts.ids.some(i => users.has(i) && E.expectedDamage(f, u, a.ab, f.units[i]) >= f.units[i].hp + f.units[i].shield))) t.killUser++;
        if (has(a => sts(a).some(q => q.k === 'Guarded'))) t.guard++; if (has(a => sts(a).some(q => q.k === 'Taunting'))) t.taunt++; if (has(a => sts(a).some(q => q.k === 'Braced'))) t.brace++;
        if (has(a => (a.ab.heal || a.ab.shield) && a.ab.target?.side !== 'foe')) t.healShield++;
        const dmg = th.reduce((m, x) => Math.max(m, x.intent.ab.dmg || 0), 0); if (E.line(f, 'm').some(m => m.hp + m.shield <= dmg)) t.lethal++; }
      return heuristic(f, u); };
    const foes = bossFoes(L, s, 'countdown'), f = E.newFight({ mercs: cp(d.units), foes, seed: s * 7919 + 3, params: P, log: false, events: true });
    E.runFight(f, pol); }
  return { c, t };
}
const CELLS = { arms: armsCell, reach: reachCell, diag: diagCell };

function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = []; let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', x => (buf += x)); p.stderr.on('data', x => process.stderr.write(x));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const W = +(opt.W || 8), lvls = d => String(opt.lvls || d).split(',').map(Number);
const spread = (kind, L, x) => Array.from({ length: W }, (_, j) => ({ kind, L, j, W, ...x }));
const byL = rs => { const m = {}; for (const r of rs) (m[r.c.L] ||= []).push(...r.recs); return m; };
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]), n = d.length, m = mean(d), sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1)); return `${m >= 0 ? '+' : ''}${pct(m)}±${pct(1.96 * sd / Math.sqrt(n))}`; };

if (cmd === 'cell') { const c = JSON.parse(args[1]); hpM(c.L); console.log(JSON.stringify(CELLS[c.kind](c))); }
else if (cmd === 'arms') { const data = byL(await runCells(lvls('5,8').flatMap(L => spread('arms', L, { n: +(opt.n || 300), rn: +(opt.rn || 0) }))));
  for (const L in data) { const re = data[L].filter(r => r.reached); console.log(`\n=== Lv ${L} · fresh seeds ${S0 + 1}.. · n=${data[L].length}, reached ${re.length} · designed, heuristic`);
    console.log('arm           win ±    rounds  slog%  escorts  bossHP/H  hpLost | spike%  clean  lost-turn  multi-round (per 100 fights) | heur−naive');
    for (const arm of ARMS) { const h = re.map(r => r.a[arm].h), w = h.map(o => o.w), per = k => f1(100 * mean(h.map(o => o[k])));
      console.log(`${arm.padEnd(13)} ${pct(mean(w)).padStart(3)} ±${pct(ci(mean(w), w.length)).padEnd(3)} ${f1(mean(h.map(o => o.r))).padStart(5)}  ${pct(mean(h.map(o => o.sl)), 1).padStart(5)}  ${mean(h.map(o => o.esc)).toFixed(2).padStart(6)}  ${mean(h.map(o => o.bhp)).toFixed(2).padStart(7)}  ${pct(mean(h.map(o => o.hp))).padStart(5)} | ${pct(mean(h.map(o => o.sp)), 1).padStart(5)}  ${per('clean').padStart(5)}  ${per('lost').padStart(8)}  ${per('multi').padStart(8)} | ${pd(w, re.map(r => r.a[arm].n.w))}`); }
    for (const arm of ['super', 'countdown']) { const ro = re.filter(r => r.a[arm].ro != null); if (ro.length) console.log(`rollout ${arm}: shown ${pct(mean(ro.map(r => r.a[arm].ro)))} hidden ${pct(mean(ro.map(r => r.a[arm].ron)))} shown−hidden ${pd(ro.map(r => r.a[arm].ro), ro.map(r => r.a[arm].ron))} (n=${ro.length}) · heuristic on same ${pct(mean(ro.map(r => r.a[arm].h.w)))}`); }
    const ov = data[L].filter(r => r.ov), g = k => ov.map(r => r[k]);
    console.log(`last stand, squad at Lv ${+L + 2} vs Lv ${L} super boss (n=${ov.length}): win LS2 ${pct(mean(g('ls2').map(o => o.w)))} LS0 ${pct(mean(g('ls0').map(o => o.w)))} · boss dead by rd 1 / 2 / 3 with LS0: ${pct(mean(g('ls0').map(o => o.bd <= 1 ? 1 : 0)), 1)} / ${pct(mean(g('ls0').map(o => o.bd <= 2 ? 1 : 0)), 1)} / ${pct(mean(g('ls0').map(o => o.bd <= 3 ? 1 : 0)), 1)} · rounds ${f1(mean(g('ls0').map(o => o.r)))}`); } }
else if (cmd === 'reach') { const data = byL(await runCells(lvls('5').flatMap(L => spread('reach', L, { n: +(opt.n || 200) }))));
  for (const L in data) { const R = data[L], both = R.filter(r => r.sq['+reach']?.reached && r.sq['-reach']?.reached), g = (k, x) => both.map(r => r.sq[k][x]);
    console.log(`\n=== Lv ${L} · reach gap · n=${R.length} seeds, both squads reached the boss: ${both.length}`);
    console.log(`teamScore +reach ${f1(mean(R.map(r => r.sq['+reach'].ts)))} −reach ${f1(mean(R.filter(r => r.sq['-reach']).map(r => r.sq['-reach'].ts)))} · reached boss +${pct(mean(R.map(r => r.sq['+reach'].reached)))}% −${pct(mean(R.filter(r => r.sq['-reach']).map(r => r.sq['-reach'].reached)))}%`);
    console.log(`super, escorts (1.5 budget): +reach ${pct(mean(g('+reach', 'e15')))} −reach ${pct(mean(g('-reach', 'e15')))} Δ ${pd(g('+reach', 'e15'), g('-reach', 'e15'))}`);
    console.log(`super, NO escorts         : +reach ${pct(mean(g('+reach', 'e0')))} −reach ${pct(mean(g('-reach', 'e0')))} Δ ${pd(g('+reach', 'e0'), g('-reach', 'e0'))}`); } }
else if (cmd === 'diag') { const rs = await runCells(lvls('5').flatMap(L => spread('diag', L, { n: +(opt.n || 150) }))), t = {};
  for (const r of rs) for (const [k, v] of Object.entries(r.t)) t[k] = (t[k] || 0) + v;
  console.log(`countdown, Lv ${lvls('5')}: merc turns ${t.turns}, with a shown big intent still to come ${t.big} (${pct(t.big / t.turns)}%). On those turns a legal answer exists:`);
  for (const k of ['stunUser', 'killUser', 'guard', 'taunt', 'brace', 'healShield', 'lethal']) console.log(`  ${k.padEnd(11)} ${pct(t[k] / t.big)}%`); }
