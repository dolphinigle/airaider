// E-0012 round 3, Q2 adversarial verify. Throwaway: imports q2-encounters.mjs (questCell, fightCell, questFor) and the sim; owns no rules; edits no Q2 file.
//   node exp/q2-verify.mjs run [n=600] [fn=600] [seed0=12000] [only=A,B,...]   runs the planned cells (4 processes, cached in raw/q2v/) and prints the report
//   node exp/q2-verify.mjs build                                                builder-only checks (no fights): N4/N5/N6 fill across roster seeds, rulesPlus bind rate
// Fresh block: quests 12001-12600 (Q2 used 6001-6700, Q1 <= 4200). Paired across arms on squads and fight rng, as Q2.
// Local test pieces (each spelled out):
//   pol 'naiveC'  the naive player (policy.mjs naive, same steps) except it picks the front-most NON-corpse target when one is legal for that card.
//   famPatch 'nodef'  every family's damage defenses and status resists zeroed (twists, roles, bosses kept): how much of the family dial is the defense profile.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { FAMILIES, buildQuest, bestiary, rng } from '../sim/enemies.mjs';
import { mean } from '../sim/metrics.mjs';
import { questCell, fightCell, questFor } from './q2-encounters.mjs';

const SELF = fileURLToPath(import.meta.url), OUT = path.join(path.dirname(SELF), '..', 'raw', 'q2v');
const args = process.argv.slice(2), cmd = args[0];
const opt = Object.fromEntries(args.filter(a => a.includes('=') && !a.startsWith('{')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const N = +(opt.n || 600), FN = +(opt.fn || 600), S0 = +(opt.seed0 ?? 12000);
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d));

// ---------- local pieces
const frontMost = (f, acts) => acts.reduce((a, b) => (E.rankOf(f, f.units[b.ts.main ?? b.ts.ids[0]]) < E.rankOf(f, f.units[a.ts.main ?? a.ts.ids[0]]) ? b : a));
function stepToward(f, u, acts) { const r = E.rankOf(f, u), want = u.abilities.filter(E.isAttack).flatMap(a => a.from || []); const fwd = want.some(x => x < r);
  return acts.find(a => a.kind === 'move' && a.dir === (fwd ? 1 : -1)) || acts.find(a => a.kind === 'pass'); }
POLICIES.naiveC = (f, u) => {
  const acts = E.legalActions(f, u), q = acts.find(a => a.quick); if (q) return q;
  const live = xs => { const y = xs.filter(x => !f.units[x.ts.main ?? x.ts.ids[0]]?.corpse); return y.length ? y : xs; };
  for (const ab of u.abilities) { if (!ab.allies) continue; const a = acts.filter(x => x.kind === 'ab' && x.ab === ab && !x.quick); if (a.length) return frontMost(f, live(a)); }
  for (const ab of u.abilities) { if (!E.isAttack(ab) || ab.cd) continue; const a = acts.filter(x => x.kind === 'ab' && x.ab === ab && !x.quick); if (a.length) return frontMost(f, live(a)); }
  return stepToward(f, u, acts);
};
function patch(c) { if (c.famPatch === 'nodef') for (const fm of Object.values(FAMILIES)) { fm.def = {}; fm.resists = {}; delete fm.resistsAdd; } }

// ---------- cells
const DD3 = { pacing: [0.75, 0.75, 1], bodies: [3, 3, 'free'] }, N6 = { ...DD3, roster: 'bestiary', rosterN: 6 };
const Q = (id, L, q, more = {}) => [id, { kind: 'q', L, n: N, seed0: S0, q, ...more }];
const FC = (id, L, q, more = {}) => [id, { kind: 'f', L, n: FN, seed0: S0, q, ...more }];
const FAMS = Object.keys(FAMILIES);
function plan() {
  const c = [];
  // A family dial: each family fixed, DD3 + bestiary N6, roster seeds 1/2/3 (Q2 ran seed 1 only), Lv 5; random squads at seed 2 (T5); defense ablation at seed 1
  for (const fm of FAMS) { for (const rs of [1, 2, 3]) c.push(Q(`A-${fm}-rs${rs}`, 5, { ...N6, family: fm, rosterSeed: rs }));
    c.push(Q(`A-${fm}-rs2-rand`, 5, { ...N6, family: fm, rosterSeed: 2 }, { sq: 'random' }));
    c.push(Q(`A-${fm}-nodef`, 5, { ...N6, family: fm }, { famPatch: 'nodef' }));
    c.push(Q(`G-${fm}-guest`, 5, { ...N6, family: fm, families: 2 })); }
  // B roster draw: bestiary N6 at roster seeds 1-6 (random family per quest), N4 at seeds 1-3, gen role-kits; Lv 5
  for (const rs of [1, 2, 3, 4, 5, 6]) c.push(Q(`B-N6-rs${rs}`, 5, { ...N6, rosterSeed: rs }));
  for (const rs of [1, 2, 3]) c.push(Q(`B-N4-rs${rs}`, 5, { ...DD3, roster: 'bestiary', rosterN: 4, rosterSeed: rs }));
  c.push(Q('B-gen', 5, { ...DD3 }));
  // C rest heal: does attrition stack without the 15% between-fight heal? flat / DD3 / DD5 .75 / DD5 .85 at restHeal .15 / .05 / 0, Lv 5
  const PAC = { flat: [{ pacing: [1, 1, 1] }, 3], DD3: [DD3, 3], DD5: [{ pacing: [0.75, 0.75, 0.75, 0.75, 1], bodies: [3, 3, 3, 3, 'free'] }, 5], DD5h: [{ pacing: [0.85, 0.85, 0.85, 0.85, 1], bodies: [3, 3, 3, 3, 'free'] }, 5] };
  for (const rh of [0.15, 0.05, 0]) for (const [k, [q, nF]] of Object.entries(PAC)) c.push(Q(`C-${k}-rh${rh}`, 5, q, { nF, P: { restHeal: rh } }));
  // D pack size at matched cost (Q2's multipliers), Lv 5 and 10: heuristic + random squads; fight cells at Lv 5
  const SZ = { free: {}, b2: { bodies: 2, budget: 4 * 1.15 }, b3: { bodies: 3, budget: 4 * 1.1 }, b4: { bodies: 4, budget: 4 * 1.1 } };
  for (const L of [5, 10]) for (const [k, q] of Object.entries(SZ)) { c.push(Q(`D-${k}-L${L}`, L, q)); c.push(Q(`D-${k}-L${L}-rand`, L, q, { sq: 'random' })); }
  for (const [k, q] of Object.entries(SZ)) c.push(FC(`D-${k}-fight`, 5, q));
  // E corpses: DD3 N6, Lv 1 and 5: heuristic / naive / naiveC, corpses off/on, rank stats on
  for (const L of [1, 5]) for (const pol of ['heuristic', 'naive', 'naiveC']) for (const co of [0, 1]) c.push(Q(`E-${pol}-c${co}-L${L}`, L, N6, { pol, rank: true, ...(co ? { P: { corpses: true } } : {}) }));
  // F small squads: 2 mercs at budgetFor(2)=1.41 vs 1.77 (Q2's x1.25), Lv 1/5/10; 1 merc at 0.5 vs 0.76 (Q2's 4·(k/4)^1.2 extrapolated), Lv 5
  for (const L of [1, 5, 10]) for (const b of [1.414, 1.77]) c.push(Q(`F-2m-${b}-L${L}`, L, { budget: b }, { mercs: 2 }));
  for (const b of [0.5, 0.758]) c.push(Q(`F-1m-${b}-L5`, 5, { budget: b }, { mercs: 1 }));
  return c.filter(([id]) => !opt.only || opt.only.split(',').some(p => id.startsWith(p + '-')));
}
function runCells(cells, par = +(opt.par || 4)) {
  fs.mkdirSync(OUT, { recursive: true });
  const key = c => path.join(OUT, crypto.createHash('sha1').update(JSON.stringify(c)).digest('hex').slice(0, 16) + '.json');
  return new Promise(res => { const out = {}; let next = 0, done = 0;
    const fin = () => { if (++done === cells.length) res(out); else go(); };
    const go = () => { if (next >= cells.length) return; const [id, c] = cells[next++], kf = key(c);
      if (fs.existsSync(kf)) { out[id] = JSON.parse(fs.readFileSync(kf, 'utf8')); return setImmediate(fin); }
      const p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(c)]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { const line = buf.trim().split('\n').at(-1); out[id] = JSON.parse(line); fs.writeFileSync(kf, line); process.stderr.write(`done ${id}\n`); fin(); }); };
    if (!cells.length) res(out); else for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
// ---------- stats
const wins = r => r.qs.map(q => q.w), rate = xs => mean(xs), ci = (p, n) => 1.96 * Math.sqrt(p * (1 - p) / n);
const pdiff = (a, b) => { const d = a.map((x, i) => x - b[i]), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) * d.length / (d.length - 1)); return [m, 1.96 * sd / Math.sqrt(d.length)]; };
const fmtD = ([m, h]) => `${m >= 0 ? '+' : ''}${pct(m)} ±${pct(h)}`;
const q = r => `${pct(rate(wins(r)))} ±${pct(ci(rate(wins(r)), r.qs.length))}`;
const regHp = r => mean(r.qs.flatMap(x => x.F.filter(f => !f[6] && !f[9]).map(f => f[1])));
const bossEntry = r => mean(r.qs.map(x => x.F.find(f => f[6])?.[7]).filter(v => v != null));
const bossWin = r => mean(r.qs.map(x => x.F.find(f => f[6])?.[0]).filter(v => v != null));

function report(R) {
  const has = id => !!R[id], L = [];
  const p = s => { L.push(s); console.log(s); };
  p(`\n## Q2 verify · fresh quests ${S0 + 1}-${S0 + N} · ± = 95% (binomial for a rate, paired per-seed for a Δ)`);
  if (has('A-Cult-rs1')) {
    p('\n### A. family dial (DD3, bestiary N6, Lv 5): quest % by roster seed; random-squad quest (T5); defense+resists zeroed; + guest family (Δ paired vs rs1)');
    for (const fm of FAMS) { const r1 = R[`A-${fm}-rs1`];
      p(`  ${fm.padEnd(11)} rs1 ${q(r1)} · rs2 ${q(R[`A-${fm}-rs2`])} · rs3 ${q(R[`A-${fm}-rs3`])} · T5 at rs2 ${fmtD(pdiff(wins(R[`A-${fm}-rs2`]), wins(R[`A-${fm}-rs2-rand`])))}` +
        ` · nodef ${q(R[`A-${fm}-nodef`])} (Δ ${fmtD(pdiff(wins(R[`A-${fm}-nodef`]), wins(r1)))}) · +guest ${q(R[`G-${fm}-guest`])} (Δ ${fmtD(pdiff(wins(R[`G-${fm}-guest`]), wins(r1)))})`); }
    for (const tag of ['rs1', 'rs2', 'rs3', 'nodef']) { const v = FAMS.map(fm => rate(wins(R[`A-${fm}-${tag}`]))); p(`  spread (max − min) ${tag}: ${pct(Math.max(...v) - Math.min(...v))} points`); }
  }
  if (has('B-N6-rs1')) {
    p('\n### B. roster draw (random family per quest, DD3, Lv 5): quest % and regular HP cost per roster seed; Δ paired vs gen role-kits');
    for (const id of ['B-gen', ...[1, 2, 3, 4, 5, 6].map(s => `B-N6-rs${s}`), ...[1, 2, 3].map(s => `B-N4-rs${s}`)]) { const r = R[id], pk = r.qs.flatMap(x => x.pk);
      p(`  ${id.padEnd(10)} quest ${q(r)} · reg HP ${pct(regHp(r))}% · bodies ${mean(pk.map(x => x[0])).toFixed(2)} fill ${pct(mean(pk.map(x => x[2])))}%${id === 'B-gen' ? '' : ' · Δ vs gen ' + fmtD(pdiff(wins(r), wins(R['B-gen'])))}`); }
    const v = [1, 2, 3, 4, 5, 6].map(s => rate(wins(R[`B-N6-rs${s}`]))); p(`  N6 roster-seed spread: ${pct(Math.min(...v))}-${pct(Math.max(...v))} (sd ${pct(Math.sqrt(mean(v.map(x => (x - mean(v)) ** 2))), 1)})`);
  }
  if (has('C-flat-rh0.15')) {
    p('\n### C. rest heal and attrition (Lv 5): quest % · boss entry HP · boss win given reached; Δ vs flat at the same restHeal (paired)');
    for (const rh of [0.15, 0.05, 0]) for (const k of ['flat', 'DD3', 'DD5', 'DD5h']) { const r = R[`C-${k}-rh${rh}`];
      p(`  restHeal ${String(rh).padEnd(4)} ${k.padEnd(5)} quest ${q(r)} · entry ${pct(bossEntry(r))}% · boss ${pct(bossWin(r))}% · reg HP ${pct(regHp(r))}%${k === 'flat' ? '' : ' · Δ vs flat ' + fmtD(pdiff(wins(r), wins(R[`C-flat-rh${rh}`])))}`); }
  }
  if (has('D-free-L5')) {
    p('\n### D. pack size at matched cost: quest %, T5 (designed − random, paired), T5 gap vs bodies 2 (paired diff-of-diffs); Lv 5 fight cells: HP cost, win from 30%');
    for (const L of [5, 10]) for (const k of ['free', 'b2', 'b3', 'b4']) { const h = wins(R[`D-${k}-L${L}`]), rd = wins(R[`D-${k}-L${L}-rand`]), h2 = wins(R[`D-b2-L${L}`]), r2 = wins(R[`D-b2-L${L}-rand`]);
      const dd = h.map((x, i) => x - rd[i] - (h2[i] - r2[i]));
      p(`  Lv${L} ${k.padEnd(5)} quest ${q(R[`D-${k}-L${L}`])} · T5 ${fmtD(pdiff(h, rd))}${k === 'b2' ? '' : ' · T5 − T5(b2) ' + fmtD(pdiff(dd, dd.map(() => 0)))}`); }
    for (const k of ['free', 'b2', 'b3', 'b4']) { const fs2 = R[`D-${k}-fight`].fs, lw = mean(fs2.map(x => x.lw));
      p(`  fight ${k.padEnd(5)} n ${fs2.length} · HP ${pct(mean(fs2.map(x => x.h)))}% · win from 30% ${pct(lw, 1)} ±${pct(ci(lw, fs2.length), 1)} · bodies ${mean(fs2.map(x => x.bo)).toFixed(2)}`); }
  }
  if (has('E-naive-c0-L5')) {
    p('\n### E. corpses (DD3 N6): quest %, merc actions on corpses, T4 (heuristic − naive) and T4c (heuristic − corpse-aware naive), paired');
    for (const Lv of [1, 5]) { const g = (pol, co) => R[`E-${pol}-c${co}-L${Lv}`], ch = r => { const X = r.qs.flatMap(x => x.R); return X.reduce((t, x) => t + x.ch, 0) / X.reduce((t, x) => t + x.ma, 0); };
      for (const co of [0, 1]) p(`  Lv${Lv} corpses ${co ? 'on ' : 'off'} heuristic ${q(g('heuristic', co))} (corpse hits ${pct(ch(g('heuristic', co)), 1)}%) · naive ${q(g('naive', co))} (${pct(ch(g('naive', co)), 1)}%) · naiveC ${q(g('naiveC', co))} (${pct(ch(g('naiveC', co)), 1)}%)` +
        ` · T4 ${fmtD(pdiff(wins(g('heuristic', co)), wins(g('naive', co))))} · T4c ${fmtD(pdiff(wins(g('heuristic', co)), wins(g('naiveC', co))))}`);
      const t4 = co => wins(g('heuristic', co)).map((x, i) => x - wins(g('naive', co))[i]), t4c = co => wins(g('heuristic', co)).map((x, i) => x - wins(g('naiveC', co))[i]);
      p(`  Lv${Lv} corpse effect on T4: ${fmtD(pdiff(t4(1), t4(0)))} · on T4c: ${fmtD(pdiff(t4c(1), t4c(0)))} · on heuristic quest: ${fmtD(pdiff(wins(g('heuristic', 1)), wins(g('heuristic', 0))))}`); }
  }
  if (has('F-2m-1.414-L5')) {
    p('\n### F. small squads, quest level (boss scaled as the sim does)');
    for (const L of [1, 5, 10]) p(`  2 mercs Lv${L}: budget 1.41 quest ${q(R[`F-2m-1.414-L${L}`])} reg HP ${pct(regHp(R[`F-2m-1.414-L${L}`]))}% · budget 1.77 quest ${q(R[`F-2m-1.77-L${L}`])} reg HP ${pct(regHp(R[`F-2m-1.77-L${L}`]))}% boss ${pct(bossWin(R[`F-2m-1.77-L${L}`]))}%`);
    p(`  1 merc Lv5: budget 0.5 quest ${q(R['F-1m-0.5-L5'])} reg HP ${pct(regHp(R['F-1m-0.5-L5']))}% · budget 0.76 quest ${q(R['F-1m-0.758-L5'])} reg HP ${pct(regHp(R['F-1m-0.758-L5']))}% bodies ${mean(R['F-1m-0.758-L5'].qs.flatMap(x => x.pk.map(p2 => p2[0]))).toFixed(2)}`);
  }
  fs.writeFileSync(path.join(OUT, '..', 'q2v-report.txt'), L.join('\n') + '\n');
}
// ---------- builder-only checks
function build() {
  console.log('bestiary fill by roster seed (DD3 hall 3 bodies at 0.75 and free room at 1.0, Lv 5, 600 quests, random family): bodies / fill %');
  for (const N2 of [4, 5, 6]) for (const rs of [1, 2, 3, 4, 5, 6]) { const pk = []; for (let s = 1; s <= 600; s++) { const qq = questFor({ L: 5, q: { ...DD3, roster: 'bestiary', rosterN: N2, rosterSeed: rs }, boss: 'none' }, 70000 + s); pk.push(...qq.fights); }
    const fill = mean(pk.map(p => p.threat / p.budget)), under = mean(pk.map(p => (p.threat / p.budget < 0.85 ? 1 : 0))); console.log(`  N${N2} rs${rs}: bodies ${mean(pk.map(p => p.bodies)).toFixed(2)} fill ${pct(fill)}% under-85% ${pct(under)}%`); }
  const PROT = ['Guard', 'Marker', 'Payoff', 'Summoner']; let bind = 0, gg = 0, n = 0;
  for (let s = 1; s <= 2000; s++) for (const p of questFor({ L: 5, q: N6, boss: 'none' }, 80000 + s).fights) { n++; if (PROT.some(rn => p.foes.filter(d => d.role === rn).length > 1)) bind++; if (p.foes.filter(d => d.role === 'Guard').length > 1) gg++; }
  console.log(`rulesPlus bind rate on DD3 N6 (fresh quests): ${pct(bind / n, 1)}% of packs; Guard+Guard ${pct(gg / n, 1)}%`);
}

const MAIN = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (MAIN && cmd === 'cell') { const c = JSON.parse(args[1]); patch(c); console.log(JSON.stringify(c.kind === 'f' ? fightCell(c) : questCell(c))); }
else if (MAIN && cmd === 'run') report(await runCells(plan()));
else if (MAIN && cmd === 'build') build();
else if (MAIN) console.log('commands: run | build');
