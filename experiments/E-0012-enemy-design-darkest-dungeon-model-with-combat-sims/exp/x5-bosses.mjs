// E-0012 X5 bosses + X9 intents (design-v1.md E9, C4, T1-T7). Throwaway design tool: imports the sim, owns no rules (helpers in x5-mechanics.mjs).
//   node exp/x5-bosses.mjs main  [lvls=3,5,8 n=400 rn=50 R=4]   every boss arm as the 4th fight of a calibrated quest, all arms from the SAME carried state:
//        win, rounds, T7, T4 (naive / heuristic / plus / rollout on the same state), T5 (random squads' own quests), luck share (R replays), X9 shown/big/none, last stand off
//   node exp/x5-bosses.mjs kits  [lvls=3,5,8 n=240]            designed squads WITH vs WITHOUT reach / healer / control / tank / stun (20-recruit pool): boss win per arm
//   node exp/x5-bosses.mjs stun  [lvls=5 n=300]                boss control rules (stun resist, stun→Slowed) × squads with / without a stunner
//   node exp/x5-bosses.mjs var   [lvls=5,8 n=360 arms=hostage,hostage-safe,core,core-noregrow]   fixes for failing patterns (ARM_X in x5-mechanics.mjs)
//   node exp/x5-bosses.mjs x9r   [lvls=5 n=400 rn=40]          regular quests (3 packs, no boss), every foe picks at round start: telegraph none / big / all × players; bed=plain|charging
// Bed: lab.mjs quests (buildQuest(L, 3, rule packs, fixed kits, 1★), seed s*1009+L*13), designed squad (squad()), heuristic through the 3 regular fights; foe HP on M′ (hpM=0 to turn off).
// Regular packs don't depend on the boss arm (packs are built first), so every arm meets the same squads in the same state: arm differences are paired.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { naive, heuristic, rollout } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, buildQuest, buildFoe, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';
import { hpM, squadsFor, kitOf, hide, SHOW, isBig, plus, ARM_X } from './x5-mechanics.mjs';

const SELF = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), cmd = args[0] || 'main';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = x => (x == null || isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(0));
export const ARMS = ['regular', 'super', 'countdown', 'summoner', 'core', 'phase', 'crew', 'breaker', 'hostage', 'mirror', 'super1x'];
const X9_ARMS = ['regular', 'super', 'countdown', 'crew', 'phase', 'hostage', 'super1x'];

// ---------- bed
const qopt = (L, s, boss) => ({ boss, kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 });
export function bossFoes(L, s, arm) { const x = ARM_X[arm], q = buildQuest(L, 3, qopt(L, s, x ? x.mech : arm)), foes = q.all.at(-1); return x ? x.apply(foes) : foes; }
const cp = units => units.map(u => ({ ...u, usesQ: { ...u.usesQ }, st: [...u.st] }));
function regular(L, s, defs, P, pol = heuristic, xform) {   // the 3 regular fights; → { reached, units, out }
  const q = buildQuest(L, 3, qopt(L, s, 'none')), units = defs.map(d => E.mercUnit(d, P)), out = [];
  for (let i = 0; i < 3; i++) { const foes = xform ? xform(q.all[i], q.family, i) : q.all[i];
    const f = E.newFight({ mercs: units, foes, seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, pol);
    const m = fightMetrics(f, s0); m.bigHits = bigHits(f); out.push(m); if (!m.win) return { reached: false, units, out }; E.betweenFights(units, P); }
  return { reached: true, units, out };
}
const bigHits = f => f.ev.filter(e => e.t === 'dmg' && !e.dot && e.src != null && !f.units[e.src].merc && f.units[e.id]?.merc && e.n >= 0.4 * f.units[e.id].maxHp).length;
// one boss fight from a carried state; → compact record
function boss(units, foes, pol, seed, P, extra) {
  const f = E.newFight({ mercs: cp(units), foes, seed, params: P, log: false, events: true }), s0 = snap(f), st = { stunTry: 0 };
  const b = f.units.find(u => !u.merc && (u.d.role === 'Boss' || u.d.boss)), wrap = extra?.countStun ? (g, u) => { const a = pol(g, u); if (a.kind === 'ab' && a.ts.ids.includes(b?.id) && (a.ab.statuses || []).some(x => x.k === 'Stun')) st.stunTry++; return a; } : pol;
  E.runFight(f, wrap); const m = fightMetrics(f, s0);
  return { w: m.win ? 1 : 0, r: m.rounds, hp: +m.hpLost.toFixed(3), sp: m.spikes ? 1 : 0, lk: m.locks ? 1 : 0, hd: m.held, sl: m.slog ? 1 : 0, r1: m.r1down ? 1 : 0, dn: m.downs, big: bigHits(f),
    bl: b ? f.ev.filter(e => e.t === 'lost' && e.id === b.id).length : 0, st: st.stunTry };
}
const POL = { n: naive, h: heuristic, p: plus, hb: hide(heuristic, SHOW.big), hn: hide(heuristic, SHOW.none), ro: rollout, ron: hide(rollout, SHOW.none) };

// ---------- cells (seeds s ≡ j mod W, so rollout seeds 1..rn spread over workers)
const seedsOf = c => { const out = []; for (let s = 1 + c.j; s <= c.n; s += c.W) out.push(s); return out; };
function mainCell(c) {
  const P = withParams(c.P || {}), L = c.L, R = c.R ?? 4, recs = [];
  for (const s of seedsOf(c)) {
    const rec = { s, arms: {}, rnd: {} }, d = regular(L, s, squad(s, L, 'designed'), P); rec.reached = d.reached; rec.reg = d.out.map(m => ({ w: m.win ? 1 : 0, hp: m.hpLost, sp: m.spikes ? 1 : 0 }));
    const rd = regular(L, s, squad(s, L, 'random'), P); rec.rReached = rd.reached;
    for (const arm of c.arms || ARMS) {
      const k0 = { ...K }; if (ARM_X[arm]?.K) setK(ARM_X[arm].K);
      const foes = bossFoes(L, s, arm), seed = s * 7919 + 3, o = {};
      if (d.reached) {
        for (const k of c.pols || ['h', 'n', 'p', 'hb', 'hn']) o[k] = boss(d.units, foes, POL[k], seed, P);
        if (s <= c.rn) { o.ro = boss(d.units, foes, POL.ro, seed, P); if (X9_ARMS.includes(arm)) o.ron = boss(d.units, foes, POL.ron, seed, P); }
        const ls = K.lastStand; setK({ lastStand: 0 }); o.ls0 = boss(d.units, foes, heuristic, seed, P); setK({ lastStand: ls });
        o.rep = 0; for (let k = 1; k <= R; k++) o.rep += boss(d.units, foes, heuristic, seed + k * 100003, P).w; o.R = R;
      }
      if (rd.reached) rec.rnd[arm] = boss(rd.units, foes, heuristic, seed, P).w;
      rec.arms[arm] = o; setK(k0);
    }
    recs.push(rec);
  }
  return { c, recs };
}
function kitsCell(c) {
  const P = withParams(c.P || {}), L = c.L, recs = [];
  for (const s of seedsOf(c)) {
    const sq = squadsFor(s, L), rec = { s, sq: {} };
    for (const [key, defs] of Object.entries(sq)) { if (!defs) continue; const d = regular(L, s, defs, P), o = { reached: d.reached, kit: kitOf(defs), w: {} };
      if (d.reached) for (const arm of ARMS) o.w[arm] = boss(d.units, bossFoes(L, s, arm), heuristic, s * 7919 + 3, P).w;
      rec.sq[key] = o; }
    recs.push(rec);
  }
  return { c, recs };
}
export const STUN_V = { full: { bossStunResist: 0.3, bossStunConvert: 0 }, 'resist+slow½': { bossStunResist: 0.3, bossStunConvert: 0.5 }, slowOnly: { bossStunResist: 0.3, bossStunConvert: 1 },
  immune: { bossStunResist: 1.5, bossStunConvert: 0 }, interrupt: { bossStunResist: 0.3, bossStunConvert: 0, interrupt: true }, 'interrupt+slow½': { bossStunResist: 0.3, bossStunConvert: 0.5, interrupt: true } };
// interrupt: a stun that lands on the boss cancels its shown (telegraphed) move; else a 2-action boss still fires it on its other action
const interrupt = foes => foes.map(d => (d.role !== 'Boss' ? d : { ...d, mods: [...d.mods, { name: 'interrupt', hooks: { onTurnStart: [({ f, u, api }) => { if (S.has(u, 'Stun') && u.intent && isBig(f, u, u.intent)) { api.log(f, `  ${u.name}'s ${u.intent.ab.name} is INTERRUPTED`); u.intent = null; } }] } }] }));
const STUN_ARMS = ['super', 'countdown', 'crew', 'phase', 'hostage', 'summoner'];
function stunCell(c) {
  const P = withParams(c.P || {}), L = c.L, recs = [], k0 = { bossStunResist: K.bossStunResist, bossStunConvert: K.bossStunConvert };
  for (const s of seedsOf(c)) {
    const sq = squadsFor(s, L, ['stun']), rec = { s, sq: {} };
    for (const key of ['+stun', '-stun']) { if (!sq[key]) continue; const d = regular(L, s, sq[key], P), o = { reached: d.reached, v: {} };
      if (d.reached) for (const [vn, kv] of Object.entries(STUN_V)) { setK(kv); o.v[vn] = {}; for (const arm of STUN_ARMS) { const foes = kv.interrupt ? interrupt(bossFoes(L, s, arm)) : bossFoes(L, s, arm); o.v[vn][arm] = boss(d.units, foes, heuristic, s * 7919 + 3, P, { countStun: true }); o.v[vn][arm + ':p'] = boss(d.units, foes, plus, s * 7919 + 3, P).w; } setK(k0); }
      rec.sq[key] = o; }
    recs.push(rec);
  }
  return { c, recs };
}
// X9 regular: every foe picks its action at round start (intents: true) in every arm; arms differ only in what the player is shown
const stuns = d => d.abilities.some(a => (a.statuses || []).some(s => s.k === 'Stun'));
function x9xform(L, s, bed, intents = true) {
  return (foes, fam, i) => { let out = foes.map(d => ({ ...d, intents }));
    if (bed === 'charging') { const r = rng(s * 4243 + L * 7 + i * 11), ok = out.map((d, j) => j).filter(j => out[j].role !== 'Fodder'), j = ok[Math.floor(r() * ok.length)], d0 = out[j];
      out[j] = { ...buildFoe(L, d0.role, { family: fam, star: 3, mods: ['Charging'], kits: 'fixed', r, noStun: !stuns(d0), rank: j + 1 }), intents }; }
    return out; };
}
function x9rCell(c) {
  const P = withParams(c.P || {}), L = c.L, recs = [], X = x9xform;
  const runs = { n: naive, 'h:none': hide(heuristic, SHOW.none), 'h:big': hide(heuristic, SHOW.big), 'h:all': heuristic, 'p:big': hide(plus, SHOW.big), 'p:all': plus };
  for (const s of seedsOf(c)) {
    const defs = squad(s, L, 'designed'), rec = { s, q: {} }, sum = d => ({ won: d.reached ? 1 : 0, sp: d.out.reduce((a, m) => a + (m.spikes ? 1 : 0), 0), nf: d.out.length, hp: mean(d.out.map(m => m.hpLost)), big: d.out.reduce((a, m) => a + m.bigHits, 0), dd: d.out.reduce((a, m) => a + m.dd + m.downs, 0) });
    for (const [k, pol] of Object.entries(runs)) rec.q[k] = sum(regular(L, s, defs, P, pol, X(L, s, c.bed)));
    rec.q.def = sum(regular(L, s, defs, P, heuristic, X(L, s, c.bed, false)));   // default AI: no round-start picks (a Charging blow still shows)
    if (s <= c.rn) { rec.q['r:none'] = sum(regular(L, s, defs, P, hide(rollout, SHOW.none), X(L, s, c.bed))); rec.q['r:all'] = sum(regular(L, s, defs, P, rollout, X(L, s, c.bed))); }
    recs.push(rec);
  }
  return { c, recs };
}
const CELLS = { main: mainCell, kits: kitsCell, stun: stunCell, x9r: x9rCell };

// ---------- parallel driver (each cell its own process, so K overrides never leak)
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => {
    const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', x => (buf += x)); p.stderr.on('data', x => process.stderr.write(x));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}
const lvls = d => String(opt.lvls || d).split(',').map(Number), W = +(opt.W || 8);
const spread = (kind, L, extra) => Array.from({ length: W }, (_, j) => ({ kind, L, j, W, hpM: opt.hpM !== '0', ...extra }));
const byL = rs => { const m = {}; for (const r of rs) (m[r.c.L] ||= []).push(...r.recs); for (const L in m) m[L].sort((a, b) => a.s - b.s); return m; };
// paired difference of two 0/1 (or numeric) lists: mean and ±95%
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]), n = d.length, m = mean(d), sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1)); return { m, ci: 1.96 * sd / Math.sqrt(Math.max(1, n)), n }; };
const pds = (a, b) => { const x = pd(a, b); return `${sgn(x.m)}±${pct(x.ci)}`; };
const sd = xs => { const m = mean(xs); return Math.sqrt(mean(xs.map(x => (x - m) ** 2))); };

function reportMain(data) {
  for (const L of Object.keys(data)) {
    const recs = data[L], n = recs.length, R = recs.find(r => r.reached)?.arms.super.R ?? 4, reached = recs.filter(r => r.reached), rr = recs.filter(r => r.rReached);
    console.log(`\n=== Lv ${L} · n=${n} quests · designed squad, heuristic, reached the boss ${reached.length} (${pct(reached.length / n)}%); random squad reached ${rr.length} (${pct(rr.length / n)}%) · foe HP on M′`);
    console.log('arm        quest%  boss|reached ±  rounds(sd)  bossHP  spike lock held/f slog r1dn | T4 heur−naive  plus−heur  roll−heur (n)   | T5 quest d−r (boss|r d / r) | luck');
    for (const arm of ARMS) {
      const A = reached.map(r => r.arms[arm]), h = A.map(o => o.h), w = h.map(o => o.w), win = mean(w), q = recs.map(r => (r.reached ? r.arms[arm].h.w : 0));
      const ro = reached.filter(r => r.arms[arm].ro), roW = ro.map(r => r.arms[arm].ro.w), roH = ro.map(r => r.arms[arm].h.w);
      const rq = recs.map(r => (r.rReached ? r.rnd[arm] : 0)), rb = mean(rr.map(r => r.rnd[arm]));
      const reps = A.map(o => (o.rep + o.h.w) / (o.R + 1)), luck = mean(reps.map(p => p * (1 - p))) * (R + 1) / R / Math.max(1e-9, win * (1 - win));
      console.log(`${arm.padEnd(10)} ${pct(mean(q)).padStart(5)}  ${pct(win).padStart(6)} ±${pct(ci(win, w.length)).padEnd(3)} ${f1(mean(h.map(o => o.r))).padStart(6)}(${f1(sd(h.map(o => o.r)))})  ${pct(mean(h.map(o => o.hp))).padStart(5)}  ${pct(mean(h.map(o => o.sp)), 1).padStart(5)} ${pct(mean(h.map(o => o.lk)), 1).padStart(4)} ${f2(mean(h.map(o => o.hd))).padStart(6)} ${pct(mean(h.map(o => o.sl)), 1).padStart(4)} ${pct(mean(h.map(o => o.r1)), 1).padStart(4)} | ${pds(w, A.map(o => o.n.w)).padEnd(13)} ${pds(A.map(o => o.p.w), w).padEnd(10)} ${(ro.length ? pds(roW, roH) + ` (${ro.length})` : '-').padEnd(15)} | ${pds(q, rq).padEnd(8)} (${pct(win)} / ${pct(rb)}) | ${f2(luck)}`);
    }
    console.log(`X9 bosses (same states; shown = intents of every boss action; big = only the big telegraphed moves; none = nothing shown):`);
    console.log('arm        heur all−none  heur big−none  plus(all)−heur(all) | roll all−none (n) | spikes h:all / h:none / plus · boss big hits ≥40% per fight | last stand: win LS2−LS0  won in ≤2 rds (LS0 / LS2)  ≤3 rds');
    for (const arm of ARMS) {
      const A = reached.map(r => r.arms[arm]), g = k => A.map(o => o[k].w), ro = A.filter(o => o.ron);
      const x9 = X9_ARMS.includes(arm) ? `${pds(ro.map(o => o.ro.w), ro.map(o => o.ron.w))} (${ro.length})` : '-';
      const short = (k, r) => mean(A.map(o => (o[k].w && o[k].r <= r ? 1 : 0)));
      console.log(`${arm.padEnd(10)} ${pds(g('h'), g('hn')).padEnd(14)} ${pds(g('hb'), g('hn')).padEnd(14)} ${pds(g('p'), g('h')).padEnd(19)} | ${x9.padEnd(17)} | ${pct(mean(A.map(o => o.h.sp)), 1)} / ${pct(mean(A.map(o => o.hn.sp)), 1)} / ${pct(mean(A.map(o => o.p.sp)), 1)} · ${f2(mean(A.map(o => o.h.big)))} | ${pds(g('h'), g('ls0')).padEnd(8)} ${pct(short('ls0', 2), 1)} / ${pct(short('h', 2), 1)}  ${pct(short('ls0', 3), 1)} / ${pct(short('h', 3), 1)}`);
    }
  }
}
function reportKits(data) {
  const keys = ['reach', 'healer', 'control', 'tank', 'stun'];
  for (const L of Object.keys(data)) {
    const recs = data[L]; console.log(`\n=== Lv ${L} · n=${recs.length} seeds · designed squads from 20 recruits, best teamScore WITH (+) / WITHOUT (−) a kit · heuristic · boss win given reached (n reached)`);
    console.log('squads:  ' + ['base', ...keys.flatMap(k => ['+' + k, '-' + k])].map(k => { const xs = recs.filter(r => r.sq[k]); return `${k} ${xs.length} built, reached ${pct(mean(xs.map(r => (r.sq[k].reached ? 1 : 0))))}%`; }).join(' · '));
    console.log('arm        base  ' + keys.map(k => `${k.padEnd(7)} +/−   Δ  xs`.padEnd(25)).join('') + '| worst-missing win');
    const delta = {};
    for (const arm of ARMS) {
      const cell = k => { const xs = recs.filter(r => r.sq[k]?.reached).map(r => r.sq[k].w[arm]); return { w: mean(xs), n: xs.length }; }, b = cell('base');
      let worst = 1, row = `${arm.padEnd(10)} ${pct(b.w).padStart(4)}  `;
      for (const k of keys) { const p = cell('+' + k), m = cell('-' + k), d = p.w - m.w; (delta[k] ||= {})[arm] = d; worst = Math.min(worst, m.w);
        const xs = arm === 'super' ? '' : sgn(d - delta[k].super); row += `${pct(p.w).padStart(3)}/${pct(m.w).padEnd(3)} ${sgn(d).padStart(4)} ${xs.padStart(4)}`.padEnd(25); }
      console.log(row + `| ${pct(worst)}`);
    }
    console.log('Δ = win with kit − without (± ~8-10 at these n); xs = Δ minus the super frame\'s Δ for that kit (how much MORE this mechanic asks for the kit)');
  }
}
function reportStun(data) {
  for (const L of Object.keys(data)) {
    const recs = data[L]; console.log(`\n=== Lv ${L} · boss control rules · n=${recs.length} seeds · squads with / without a stunner (designed, 20 recruits) · heuristic · boss win given reached`);
    console.log('rule           arm        +stun win (n)   −stun win  stun gain  | plus +stun   | stun tries/fight  boss turns lost/fight  rounds +stun');
    for (const vn of Object.keys(STUN_V)) { for (const arm of STUN_ARMS) {
      const ok = k => recs.filter(r => r.sq[k]?.reached && r.sq[k].v[vn]), P = ok('+stun').map(r => r.sq['+stun'].v[vn][arm]), Mn = ok('-stun').map(r => r.sq['-stun'].v[vn][arm]);
      const pw = ok('+stun').map(r => r.sq['+stun'].v[vn][arm + ':p']);
      console.log(`${vn.padEnd(14)} ${arm.padEnd(10)} ${pct(mean(P.map(o => o.w))).padStart(4)} (${P.length})   ${pct(mean(Mn.map(o => o.w))).padStart(5)}    ${sgn(mean(P.map(o => o.w)) - mean(Mn.map(o => o.w))).padStart(4)}     | ${pct(mean(pw)).padStart(4)}        | ${f2(mean(P.map(o => o.st))).padStart(8)}          ${f2(mean(P.map(o => o.bl))).padStart(8)}             ${f1(mean(P.map(o => o.r)))}`);
    } console.log(''); }
    console.log('stun gain ± ~10 (unpaired squads). The same +stun seeds play every rule: rule differences within a column are paired.');
  }
}
function reportX9r(data, bed) {
  for (const L of Object.keys(data)) {
    const recs = data[L], ks = ['def', 'n', 'h:none', 'h:big', 'h:all', 'p:big', 'p:all', 'r:none', 'r:all'];
    console.log(`\n=== Lv ${L} · X9 regular quests (3 packs, no boss) · bed ${bed} · n=${recs.length} (rollout ${recs.filter(r => r.q['r:none']).length}) · every foe picks at round start; arms differ only in what the player sees`);
    console.log('player:show   quest%   spikes/fight  big hits≥40%/fight  HP lost/fight  DD+downs/fight');
    for (const k of ks) { const xs = recs.filter(r => r.q[k]).map(r => r.q[k]); if (!xs.length) continue; const nf = xs.reduce((s, x) => s + x.nf, 0);
      console.log(`${k.padEnd(12)} ${pct(mean(xs.map(x => x.won))).padStart(6)}   ${f2(xs.reduce((s, x) => s + x.sp, 0) / nf).padStart(10)}    ${f2(xs.reduce((s, x) => s + x.big, 0) / nf).padStart(12)}      ${pct(mean(xs.map(x => x.hp))).padStart(8)}     ${f2(xs.reduce((s, x) => s + x.dd, 0) / nf).padStart(8)}`); }
    const g = k => recs.map(r => r.q[k].won), ro = recs.filter(r => r.q['r:none']);
    console.log(`paired quest diffs: heur all−none ${pds(g('h:all'), g('h:none'))} · heur big−none ${pds(g('h:big'), g('h:none'))} · plus big−heur none ${pds(g('p:big'), g('h:none'))} · plus all−heur none ${pds(g('p:all'), g('h:none'))} · heur(none)−naive ${pds(g('h:none'), g('n'))} · plus(big)−naive ${pds(g('p:big'), g('n'))}` +
      (ro.length ? ` · roll all−none ${pds(ro.map(r => r.q['r:all'].won), ro.map(r => r.q['r:none'].won))} (${ro.length})` : ''));
  }
}

if (cmd === 'cell') { const c = JSON.parse(args[1]); if (c.hpM) hpM(c.L); setK(c.K || {}); console.log(JSON.stringify(CELLS[c.kind](c))); }
else if (cmd === 'main') { const cells = lvls('3,5,8').flatMap(L => spread('main', L, { n: +(opt.n || 400), rn: +(opt.rn || 50), R: +(opt.R || 4) })); reportMain(byL(await runCells(cells))); }
else if (cmd === 'var') { const arms = String(opt.arms || 'hostage,hostage-safe,core,core-noregrow').split(','), cells = lvls('5,8').flatMap(L => spread('main', L, { n: +(opt.n || 360), rn: 0, R: 0, arms, pols: ['h', 'n'] }));
  const data = byL(await runCells(cells)); for (const L in data) { const recs = data[L], re = recs.filter(r => r.reached); console.log(`\n=== Lv ${L} · variants · n=${recs.length}, reached ${re.length} · designed, heuristic`); console.log('arm             boss|reached ±   rounds(sd)  bossHP  spike  held/f  slog | heur−naive (paired)');
    for (const arm of arms) { const h = re.map(r => r.arms[arm].h), w = h.map(o => o.w); console.log(`${arm.padEnd(15)} ${pct(mean(w)).padStart(6)} ±${pct(ci(mean(w), w.length)).padEnd(3)}  ${f1(mean(h.map(o => o.r))).padStart(5)}(${f1(sd(h.map(o => o.r)))})  ${pct(mean(h.map(o => o.hp))).padStart(5)}  ${pct(mean(h.map(o => o.sp)), 1).padStart(5)}  ${f2(mean(h.map(o => o.hd))).padStart(5)}  ${pct(mean(h.map(o => o.sl)), 1).padStart(4)} | ${pds(w, re.map(r => r.arms[arm].n.w))}`); } } }
else if (cmd === 'kits') { const cells = lvls('3,5,8').flatMap(L => spread('kits', L, { n: +(opt.n || 240) })); reportKits(byL(await runCells(cells))); }
else if (cmd === 'stun') { const cells = lvls('5').flatMap(L => spread('stun', L, { n: +(opt.n || 300) })); reportStun(byL(await runCells(cells))); }
else if (cmd === 'x9r') { const bed = opt.bed || 'plain', cells = lvls('5').flatMap(L => spread('x9r', L, { n: +(opt.n || 400), rn: +(opt.rn || 40), bed })); reportX9r(byL(await runCells(cells)), bed); }
else console.log('commands: main | kits | stun | var | x9r   (see the header)');
