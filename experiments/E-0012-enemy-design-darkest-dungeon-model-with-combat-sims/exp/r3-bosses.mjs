// E-0012 R3 bosses v2 (round2-brief.md R3; mechanics in r3-mechanics.mjs). Throwaway design tool: imports the sim, owns no shared rule.
//   node exp/r3-bosses.mjs escort [lvls=3,5,8,10 n=300]           escort layouts on the frame (super@back|front|split|flee|none): win, rounds, T4, T5, T7 (+ kits reach)
//   node exp/r3-bosses.mjs tune   [lvl=5 n=300 layout=back grid=0.7,0.85,1,1.15,1.3 arms=...]   each arm's boss-damage knob dmgX → the frame's own boss win (seeds 1..n)
//   node exp/r3-bosses.mjs main   [lvls=3,5,8,10 n=300 rn=60 layout=back tune=raw/r3-tune-back.json]   every arm, fresh seeds (S0 1000): T1 T3 T4 T5 T7, aware, rollout, answers
//   node exp/r3-bosses.mjs kits   [lvls=5,8 n=200 keys=reach,healer,control,tank,debuff]          designed squads WITH vs WITHOUT a kit (20 recruits; seeds 2000+): boss win per arm
// Bed (as x5): buildQuest(L, 3 rule packs, fixed kits, 1★), designed squad, heuristic through the 3 regular fights, then the boss. Every arm and player meets
// the SAME carried state (paired). Level slope applied (r3-mechanics slope(), as r1-calibration). Cells run in child processes (K never leaks).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { naive, heuristic, rollout } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, buildQuest } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';
import { squadsFor, kitOf } from './x5-mechanics.mjs';
import { slope, bossFoes, aware, tally, mechStats, K3 } from './r3-mechanics.mjs';

const SELF = fileURLToPath(import.meta.url), DIR = SELF.replace(/exp\/r3-bosses\.mjs$/, '');
const args = process.argv.slice(2), cmd = args[0] || 'main';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = x => (x == null || isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(0));
export const ARMS = ['super', 'countdown', 'core-noregrow', 'core-window', 'crew', 'hostage', 'mirror', 'phase', 'summoner', 'breaker'];
const LAYOUTS = ['super@back', 'super@front', 'super@split', 'super@flee', 'super@none'];

// ---------- bed
const qopt = (L, s) => ({ boss: 'none', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 });
const cp = us => us.map(u => ({ ...u, usesQ: { ...u.usesQ }, st: [...u.st] }));
function regular(L, s, defs, P, pol = heuristic) {
  const q = buildQuest(L, 3, qopt(L, s)), units = defs.map(d => E.mercUnit(d, P));
  for (let i = 0; i < 3; i++) { const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: P, log: false, events: false }); E.runFight(f, pol); if (f.result !== 'win') return { reached: false, units, family: q.family }; E.betweenFights(units, P); }
  return { reached: true, units, family: q.family };
}
function boss(units, foes, pol, seed, P, tg) {
  const tl = tg ? {} : null, f = E.newFight({ mercs: cp(units), foes, seed, params: P, log: false, events: true }), s0 = snap(f);
  E.runFight(f, tl ? tally(pol, tl) : pol); const m = fightMetrics(f, s0);
  return { w: m.win ? 1 : 0, r: m.rounds, hp: +m.hpLost.toFixed(3), sp: m.spikes ? 1 : 0, lk: m.locks ? 1 : 0, sl: m.slog ? 1 : 0, r1: m.r1down ? 1 : 0, hd: m.held, dn: m.downs, ms: mechStats(f), ...(tl ? { tg: tl } : {}) };
}
const POL = { h: heuristic, n: naive, a: aware, ro: rollout };
const seedsOf = c => { const o = []; for (let s = c.s0 + 1 + c.j; s <= c.s0 + c.n; s += c.W) o.push(s); return o; };

// ---------- cells
function mainCell(c) {
  const P = withParams(c.P || {}), L = c.L, recs = [];
  for (const s of seedsOf(c)) {
    const d = regular(L, s, squad(s, L, 'designed'), P), nq = regular(L, s, squad(s, L, 'designed'), P, naive), rq = regular(L, s, squad(s, L, 'random'), P), rec = { s, reached: d.reached, nqR: nq.reached, rqR: rq.reached, a: {} };
    for (const arm of c.arms) { const x = c.dmgX?.[arm] ?? 1, foes = bossFoes(L, s, d.family, arm, { layout: c.layout, dmgX: x }), seed = s * 7919 + 3, o = {};
      if (d.reached) { o.h = boss(d.units, foes, heuristic, seed, P, true); o.n = boss(d.units, foes, naive, seed, P, true); if (c.aware) o.a = boss(d.units, foes, aware, seed, P, true);
        if (s - c.s0 <= c.rn) o.ro = boss(d.units, foes, rollout, seed, P, true); }
      if (nq.reached) o.nq = boss(nq.units, foes, naive, seed, P).w;
      if (rq.reached) o.rq = boss(rq.units, foes, heuristic, seed, P).w;
      rec.a[arm] = o; }
    recs.push(rec);
  }
  return { c, recs };
}
function tuneCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) { const d = regular(L, s, squad(s, L, 'designed'), P), rec = { s, reached: d.reached, a: {} };
    if (d.reached) for (const arm of c.arms) { rec.a[arm] = {}; for (const x of (arm.startsWith('super') ? [1] : c.grid)) { const b = boss(d.units, bossFoes(L, s, d.family, arm, { layout: c.layout, dmgX: x }), heuristic, s * 7919 + 3, P); rec.a[arm][x] = [b.w, b.r]; } }
    recs.push(rec); }
  return { c, recs };
}
function kitsCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) { const sq = squadsFor(s, L, c.keys), rec = { s, sq: {} };
    for (const [key, defs] of Object.entries(sq)) { if (!defs) continue; const d = regular(L, s, defs, P), o = { reached: d.reached, w: {} };
      if (d.reached) for (const arm of c.arms) o.w[arm] = boss(d.units, bossFoes(L, s, d.family, arm, { layout: c.layout, dmgX: c.dmgX?.[arm] ?? 1 }), heuristic, s * 7919 + 3, P).w;
      rec.sq[key] = o; }
    recs.push(rec); }
  return { c, recs };
}
const CELLS = { main: mainCell, tune: tuneCell, kits: kitsCell };

// ---------- parallel driver
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', x => (buf += x)); p.stderr.on('data', x => process.stderr.write(x));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const lvls = d => String(opt.lvls || d).split(',').map(Number), W = +(opt.W || 8);
const spread = (kind, L, extra) => Array.from({ length: W }, (_, j) => ({ kind, L, j, W, ...extra }));
const byL = rs => { const m = {}; for (const r of rs) (m[r.c.L] ||= []).push(...r.recs); for (const L in m) m[L].sort((a, b) => a.s - b.s); return m; };
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]), n = d.length, m = mean(d), sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1)); return { m, ci: 1.96 * sd / Math.sqrt(Math.max(1, n)), n }; };
const pds = (a, b) => { if (!a.length) return '-'; const x = pd(a, b); return `${sgn(x.m)}±${pct(x.ci)}`; };
const sd = xs => { const m = mean(xs); return Math.sqrt(mean(xs.map(x => (x - m) ** 2))); };
const loadTune = () => { const p = DIR + (opt.tune || `raw/r3-tune-${opt.layout || 'back'}.json`); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {}; };

// ---------- reports
const TAGS = ['hitBoss', 'hitAdd', 'area', 'stunBoss', 'debuffBoss', 'guard', 'taunt', 'brace', 'heal', 'shield', 'move', 'displace'];
function reportMain(data, arms) {
  for (const L of Object.keys(data)) {
    const recs = data[L], re = recs.filter(r => r.reached);
    console.log(`\n=== Lv ${L} · n=${recs.length} quests · designed heuristic reached the boss ${re.length} (${pct(re.length / recs.length)}%) · naive-quest ${pct(mean(recs.map(r => (r.nqR ? 1 : 0))))}% · random squad ${pct(mean(recs.map(r => (r.rqR ? 1 : 0))))}%`);
    console.log('arm               quest%  boss|reached ±   rnds(sd)  bossHP spike lock held/f slog r1 | T4 boss h−n   T4 quest h−n | aware−h   roll−h (n)   | T5 quest d−r');
    for (const arm of arms) {
      const A = re.map(r => r.a[arm]), w = A.map(o => o.h.w), q = recs.map(r => (r.reached ? r.a[arm].h.w : 0)), qn = recs.map(r => r.a[arm].nq ?? 0), qr = recs.map(r => r.a[arm].rq ?? 0);
      const ro = A.filter(o => o.ro), aw = A.filter(o => o.a), g = k => mean(A.map(o => o.h[k]));
      console.log(`${arm.padEnd(17)} ${pct(mean(q)).padStart(5)}  ${pct(mean(w)).padStart(6)} ±${pct(ci(mean(w), w.length)).padEnd(3)} ${f1(g('r')).padStart(5)}(${f1(sd(A.map(o => o.h.r)))})  ${pct(g('hp')).padStart(5)} ${pct(g('sp'), 1).padStart(5)} ${pct(g('lk'), 1).padStart(4)} ${f2(g('hd')).padStart(5)} ${pct(g('sl'), 1).padStart(4)} ${pct(g('r1'), 1).padStart(3)} | ${pds(w, A.map(o => o.n.w)).padEnd(12)} ${pds(q, qn).padEnd(12)} | ${(aw.length ? pds(aw.map(o => o.a.w), aw.map(o => o.h.w)) : '-').padEnd(9)} ${(ro.length ? pds(ro.map(o => o.ro.w), ro.map(o => o.h.w)) + ` (${ro.length})` : '-').padEnd(12)} | ${pds(q, qr)}`);
    }
    console.log('mechanic counters per boss fight (heuristic / rollout on the same fights / naive): shown ult, ult fired, boss stunned, adds killed, mechanic fields');
    for (const arm of arms) { const A = re.map(r => r.a[arm]), ro = A.filter(o => o.ro);
      const line = (xs, k) => { const keys = [...new Set(xs.flatMap(o => Object.keys(o[k]?.ms || {})))].sort(); return keys.map(kk => `${kk} ${f2(mean(xs.map(o => o[k].ms[kk] || 0)))}`).join(' '); };
      console.log(`${arm.padEnd(17)} h: ${line(A, 'h')}\n${''.padEnd(17)} ro: ${ro.length ? line(ro, 'ro') + ' | h same fights: ' + line(ro, 'h') : '-'}\n${''.padEnd(17)} n: ${line(A, 'n')}`); }
    console.log('what players do: share of decisions by tag (all turns) · [answer turns, a shown big threat on the board: share of decisions | that tag]');
    for (const arm of arms) for (const k of ['n', 'h', 'a', 'ro']) { const xs = re.map(r => r.a[arm][k]?.tg).filter(Boolean); if (!xs.length) continue; const sum = t => xs.reduce((s, x) => s + (x[t] || 0), 0), N = sum('n') || 1, B = sum('B') || 1;
      console.log(`${(k === 'n' ? arm : '').padEnd(17)} ${k.padEnd(2)} ${TAGS.map(t => `${t} ${pct(sum(t) / N)}`).join(' ')} | B ${pct(sum('B') / N)}%: ${TAGS.filter(t => sum('B:' + t)).map(t => `${t} ${pct(sum('B:' + t) / B)}`).join(' ')}`); }
  }
}
function reportKits(data, arms, keys) {
  for (const L of Object.keys(data)) {
    const recs = data[L]; console.log(`\n=== Lv ${L} · n=${recs.length} seeds · best teamScore squad from 20 recruits WITH (+) / WITHOUT (−) the kit · heuristic · boss win given reached`);
    console.log('squads: ' + ['base', ...keys.flatMap(k => ['+' + k, '-' + k])].map(k => { const xs = recs.filter(r => r.sq[k]); return `${k} ${xs.length} (${pct(mean(xs.map(r => (r.sq[k].reached ? 1 : 0))))}% reach boss)`; }).join(' · '));
    console.log('arm               base | ' + keys.map(k => `${k}: +/−  Δ  Δ−frame`.padEnd(26)).join(''));
    const dl = {};
    for (const arm of arms) { const cell = k => { const xs = recs.filter(r => r.sq[k]?.reached).map(r => r.sq[k].w[arm]); return { w: mean(xs), n: xs.length }; };
      let row = `${arm.padEnd(17)} ${pct(cell('base').w).padStart(4)} | `;
      for (const k of keys) { const p = cell('+' + k), m = cell('-' + k), d = p.w - m.w; (dl[k] ||= {})[arm] = d; const ref = dl[k][arms[0]];
        row += `${pct(p.w).padStart(3)}/${pct(m.w).padEnd(3)} ${sgn(d).padStart(4)} ${(arm === arms[0] ? '' : sgn(d - ref)).padStart(5)}`.padEnd(26); }
      console.log(row); }
    console.log(`Δ = win with − without (unpaired squads, ±~8-12 at n≈${recs.length}); Δ−frame = Δ minus ${arms[0]}'s Δ: how much MORE this arm asks for the kit (selection confounds cancel to first order)`);
  }
}
function reportTune(data, arms, grid) {
  const out = {};
  for (const L of Object.keys(data)) { const re = data[L].filter(r => r.reached), sup = arms.find(a => a.startsWith('super')), target = mean(re.map(r => r.a[sup][1][0]));
    console.log(`\n=== tune Lv ${L} · n=${data[L].length}, reached ${re.length} · heuristic · target = ${sup} boss win ${pct(target, 1)}% (±${pct(ci(target, re.length), 0)}) · boss win (rounds) per dmgX`);
    for (const arm of arms) { if (arm === sup) continue; const ws = grid.map(x => mean(re.map(r => r.a[arm][x][0]))), rs = grid.map(x => mean(re.map(r => r.a[arm][x][1])));
      let xt = null; for (let i = 0; i + 1 < grid.length; i++) { const [a, b] = [ws[i], ws[i + 1]]; if ((a - target) * (b - target) <= 0 && a !== b) { xt = grid[i] + (grid[i + 1] - grid[i]) * (a - target) / (a - b); break; } }
      if (xt == null) xt = ws[0] < target ? grid[0] : grid.at(-1); out[arm] = +xt.toFixed(3);
      console.log(`${arm.padEnd(17)} ${grid.map((x, i) => `${x}: ${pct(ws[i])} (${f1(rs[i])})`).join('  ')}  → dmgX ${xt.toFixed(2)}`); }
    out[sup] = 1; out._target = target; }
  return out;
}

if (cmd === 'cell') { const c = JSON.parse(args[1]); slope(c.L); if (c.K3) Object.assign(K3, c.K3); setK(c.K || {}); console.log(JSON.stringify(CELLS[c.kind](c))); }
else if (cmd === 'escort') {
  const arms = String(opt.arms || LAYOUTS.join(',')).split(','), cells = lvls('3,5,8,10').flatMap(L => spread('main', L, { n: +(opt.n || 300), s0: +(opt.S0 ?? 3000), rn: +(opt.rn || 0), arms, aware: false }));
  reportMain(byL(await runCells(cells)), arms);
  if (opt.kits !== '0') { const kc = lvls(opt.klvls || '5,8').flatMap(L => spread('kits', L, { n: +(opt.kn || 200), s0: 4000, arms, keys: ['reach'] })); reportKits(byL(await runCells(kc)), arms, ['reach']); }
} else if (cmd === 'tune') {
  const grid = String(opt.grid || '0.7,0.85,1,1.15,1.3').split(',').map(Number), lay = opt.layout || 'back', arms = String(opt.arms || ARMS.join(',')).split(',');
  const cells = lvls(opt.lvl || '5').flatMap(L => spread('tune', L, { n: +(opt.n || 300), s0: 0, arms, grid, layout: lay }));
  const t = reportTune(byL(await runCells(cells)), arms, grid); writeFileSync(DIR + `raw/r3-tune-${lay}.json`, JSON.stringify(t, null, 1)); console.log(`\nsaved raw/r3-tune-${lay}.json`, JSON.stringify(t));
} else if (cmd === 'main') {
  const arms = String(opt.arms || ARMS.join(',')).split(','), dmgX = opt.flat ? {} : loadTune(), lay = opt.layout || 'back';
  console.log(`layout ${lay} · dmgX ${JSON.stringify(dmgX)} · K3 ${JSON.stringify(K3)} · bossHp ${K.bossHp} escort ${K.escort} · slope ${K.dmgPerLv}`);
  const cells = lvls('3,5,8,10').flatMap(L => spread('main', L, { n: +(opt.n || 300), s0: +(opt.S0 ?? 1000), rn: +(opt.rn ?? 60), arms, dmgX, layout: lay, aware: true }));
  reportMain(byL(await runCells(cells)), arms);
} else if (cmd === 'kits') {
  const arms = String(opt.arms || ARMS.join(',')).split(','), keys = String(opt.keys || 'reach,healer,control,tank,debuff').split(','), dmgX = opt.flat ? {} : loadTune();
  const cells = lvls('5,8').flatMap(L => spread('kits', L, { n: +(opt.n || 200), s0: +(opt.S0 ?? 2000), arms, keys, dmgX, layout: opt.layout || 'back' }));
  reportKits(byL(await runCells(cells)), arms, keys);
} else console.log('commands: escort | tune | main | kits (see the header)');
