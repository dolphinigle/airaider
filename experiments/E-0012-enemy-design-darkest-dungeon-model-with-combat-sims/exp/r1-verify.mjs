// E-0012 round 2, R1 adversarial verify. Throwaway: imports the sim, owns no rules, does not touch r1-calibration.mjs.
//   node exp/r1-verify.mjs heal                    analytic: does merc sustain outgrow merc HP? best ally heal / shield (expected) ÷ mercHP, M′ ÷ mercHP, share with a heal
//   node exp/r1-verify.mjs c3 [n=600] [seed0=1800]  C3 attrition test (paired): HP at boss entry, where quests are lost, boss win carried vs the SAME boss fight with a fresh squad;
//                                                  (a) rest 0.15 slope 0.025 vs (b) rest 0, dmg 0.21, bossHp 1.05, slope 0.02 · heuristic AND naive · flat (slope 0) arms for the T4 confound
// Cell = { L, pol, n, seed0, rest, dmg, bossHp, slope }. Slope applied as R1 does it (F() is still flat in enemies.mjs): K.dmg × (1 + slope (L − 1)) at the cell's level.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams, P as P0 } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad, mercAt } from '../sim/mercs.mjs';
import { K, setK, F, M, mercHP, buildQuest } from '../sim/enemies.mjs';
import { snap, fightMetrics, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0];
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), sgn = x => (x >= 0 ? '+' : '') + (100 * x).toFixed(0);
const hw = xs => { const m = mean(xs); return 1.96 * Math.sqrt(mean(xs.map(x => (x - m) ** 2)) / Math.max(1, xs.length - 1)); };

function cell(c) {
  const flat = Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9; if (!flat) throw new Error('F() applies a slope now: drop the emulation');
  setK({ dmg: c.dmg * (1 + c.slope * (c.L - 1)), bossHp: c.bossHp });
  const P = withParams({ restHeal: c.rest, ...(c.P || {}) }), pol = POLICIES[c.pol], rows = [];
  for (let s = 1 + c.seed0; s <= c.n + c.seed0; s++) {
    const q = buildQuest(c.L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + c.L * 13, mercs: 4 });
    if (c.bossDmg) for (const d of q.all.at(-1)) if (d.boss) d.abilities = d.abilities.map(a => (a.dmg ? { ...a, dmg: Math.round(a.dmg * c.bossDmg * 10) / 10 } : a));   // boss damage knob (ability numbers; hook-made moves keep their size)
    const defs = squad(s, c.L, 'designed'), units = defs.map(d => E.mercUnit(d, P)), nF = q.all.length;
    let lostAt = -1, entry = null, bossCarried = null, bossRounds = null;
    for (let i = 0; i < nF; i++) {
      if (i === nF - 1) entry = units.reduce((a, u) => a + u.hp, 0) / units.reduce((a, u) => a + u.maxHp, 0);
      const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f);
      E.runFight(f, pol); const m = fightMetrics(f, s0);
      if (i === nF - 1) { bossCarried = m.win ? 1 : 0; bossRounds = f.round; }
      if (!m.win) { lostAt = i; break; } E.betweenFights(units, P);
    }
    // the same boss fight (same foes, same fight seed) with a fresh full-HP squad
    const fresh = defs.map(d => E.mercUnit(d, P)), fb = E.newFight({ mercs: fresh, foes: q.all[nF - 1], seed: s * 7919 + nF - 1, params: P, log: false, events: true });
    E.runFight(fb, pol);
    rows.push({ won: lostAt < 0 ? 1 : 0, lostAt, nF, entry, bossCarried, bossRounds, bossFresh: fb.result === 'win' ? 1 : 0 });
  }
  const reached = rows.filter(r => r.entry != null), losses = rows.filter(r => !r.won);
  const pairs = reached.map(r => r.bossFresh - r.bossCarried);
  return { c, quest: mean(rows.map(r => r.won)), qhw: hw(rows.map(r => r.won)), reach: reached.length / rows.length, entry: mean(reached.map(r => r.entry)),
    lossBoss: losses.length ? losses.filter(r => r.lostAt === r.nF - 1).length / losses.length : NaN,
    bossCarried: mean(reached.map(r => r.bossCarried)), bossFresh: mean(reached.map(r => r.bossFresh)), attr: mean(pairs), attrHw: hw(pairs),
    bossFreshAll: mean(rows.map(r => r.bossFresh)), bossRounds: mean(reached.map(r => r.bossRounds)), wins: rows.map(r => r.won) };
}
function runCells(cells, par = 4) {
  return new Promise(res => { const out = []; let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let b = '';
      p.stdout.on('data', d => (b += d)); p.stderr.on('data', d => process.stderr.write(d)); p.on('close', () => { out[i] = JSON.parse(b.trim().split('\n').at(-1)); if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}

if (cmd === 'cell') console.log(JSON.stringify(cell(JSON.parse(args[1]))));
else if (cmd === 'heal') {
  const P = withParams({}), hd = P.headsBase;
  console.log('HEAL (analytic, 300 recruits/level, same seeds as levelTable): best expected ally heal and shield per use ÷ mercHP; M′ ÷ mercHP; share of recruits equipping an ally heal');
  console.log(' L   M′/mercHP  heal/mercHP (of healers)  shield/mercHP  healers%');
  for (const L of [1, 3, 5, 8, 10]) {
    const hs = [], ss = []; let healers = 0;
    for (let s = 1; s <= 300; s++) {
      const d = mercAt(s * 7 + 1000, L), p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], hd + P.lukPerPoint * (d.attrs.LUK - 10))), hp = P.mercHpBase + P.mercHpPerCon * (d.attrs.CON - 10);
      const al = E.equip(d).filter(a => a.target?.side === 'ally' || a.target?.side === 'self');
      const h = Math.max(0, ...al.filter(a => a.heal).map(a => E.coinsFor(d, a) * p * a.heal * P.hit)), sh = Math.max(0, ...al.filter(a => a.shield).map(a => E.coinsFor(d, a) * p * a.shield * P.hit));
      if (h > 0) { healers++; hs.push(h / hp); } if (sh > 0) ss.push(sh / hp);
    }
    console.log(`${String(L).padStart(2)}   ${(M(L) / mercHP(L)).toFixed(3).padStart(8)}   ${hs.length ? mean(hs).toFixed(3) : '-'}${''.padEnd(20)}  ${ss.length ? mean(ss).toFixed(3) : '-'}${''.padEnd(9)}  ${pct(healers / 300)}`);
  }
}
else if (cmd === 'c3') {
  const n = +(opt.n || 600), seed0 = +(opt.seed0 || 1800), cells = [], tag = [];
  const arms = [['(a) heur', { pol: 'heuristic', rest: 0.15, dmg: 0.25, bossHp: 1.15, slope: 0.025 }], ['(a) naive', { pol: 'naive', rest: 0.15, dmg: 0.25, bossHp: 1.15, slope: 0.025 }],
    ['(a) heur flat', { pol: 'heuristic', rest: 0.15, dmg: 0.25, bossHp: 1.15, slope: 0 }], ['(a) naive flat', { pol: 'naive', rest: 0.15, dmg: 0.25, bossHp: 1.15, slope: 0 }],
    ['(b) heur', { pol: 'heuristic', rest: 0, dmg: 0.21, bossHp: 1.05, slope: 0.02 }]];
  for (const L of [1, 5, 10]) for (const [t, a] of arms) { cells.push({ L, n, seed0, ...a }); tag.push(t); }
  const rs = await runCells(cells);
  console.log(`C3 / T4 · designed squads · n=${n} paired quests per cell (seeds ${seed0 + 1}-${seed0 + n}) · attr = boss win fresh − boss win carried, paired on quests that reach the boss (95% hw)`);
  console.log('arm              Lv  quest ±   reach  HP@boss  loss-at-boss  boss carried  boss fresh  attr (paired)');
  rs.forEach((r, i) => console.log(`${tag[i].padEnd(16)} ${String(r.c.L).padStart(3)}  ${pct(r.quest).padStart(4)} ±${pct(r.qhw)}  ${pct(r.reach).padStart(5)}  ${pct(r.entry).padStart(6)}  ${pct(r.lossBoss).padStart(11)}  ${pct(r.bossCarried).padStart(12)}  ${pct(r.bossFresh).padStart(10)}  ${sgn(r.attr)} ±${pct(r.attrHw)}`));
  console.log('\nT4 confound: heuristic − naive (paired) with the slope vs flat');
  for (const L of [1, 5, 10]) { const g = t => rs.find((r, i) => tag[i] === t && r.c.L === L), d = (a, b) => { const x = a.wins.map((w, k) => w - b.wins[k]); return `${sgn(mean(x))} ±${pct(hw(x))}`; };
    console.log(`Lv${L}: slope ${d(g('(a) heur'), g('(a) naive'))} · flat ${d(g('(a) heur flat'), g('(a) naive flat'))} · naive slope − flat ${d(g('(a) naive'), g('(a) naive flat'))} · heur slope − flat ${d(g('(a) heur'), g('(a) heur flat'))}`); }
}
else if (cmd === 'boss') {   // T1 vs T3: tune boss length with HP and boss odds with damage (R1 only had the HP knob)
  const n = +(opt.n || 600), seed0 = +(opt.seed0 || 1800), cells = [], tag = [], A = { pol: 'heuristic', rest: 0.15, dmg: 0.25, slope: 0.025 };
  const arms = [['bossHp 1.15 dmg×1', { bossHp: 1.15 }], ['bossHp 1.5 dmg×1', { bossHp: 1.5 }], ['bossHp 1.5 dmg×0.8', { bossHp: 1.5, bossDmg: 0.8 }], ['bossHp 1.5 dmg×0.65', { bossHp: 1.5, bossDmg: 0.65 }]];
  for (const L of [1, 5, 10]) for (const [t, a] of arms) { cells.push({ L, n, seed0, ...A, ...a }); tag.push(t); }
  const rs = await runCells(cells);
  console.log(`BOSS KNOBS · heuristic designed (a) · n=${n} (seeds ${seed0 + 1}-${seed0 + n}) · boss win when reached, boss rounds (T1 6-10), quest; Δ quest paired vs bossHp 1.15`);
  rs.forEach((r, i) => { const b = rs.find((x, j) => x.c.L === r.c.L && tag[j] === arms[0][0]), d = r.wins.map((w, k) => w - b.wins[k]);
    console.log(`${tag[i].padEnd(20)} Lv${String(r.c.L).padEnd(3)} quest ${pct(r.quest)} ±${pct(r.qhw)} · boss ${pct(r.bossCarried)} · boss rounds ${r.bossRounds.toFixed(1)} · Δquest ${r === b ? '' : sgn(mean(d)) + ' ±' + pct(hw(d))}`); });
}
else if (cmd === 'deb') {   // power check for the landing battery: what is the whole merc → foe debuff layer worth? (land 0% vs 90 − resist vs flip ≥ 1)
  const n = +(opt.n || 600), seed0 = +(opt.seed0 || 1800), cells = [], tag = [], A = { pol: 'heuristic', rest: 0.15, dmg: 0.25, bossHp: 1.15, slope: 0.025 };
  const arms = [['chance90', { P: { landRule: 'chance', statusBaseChance: 0.9 } }], ['never lands', { P: { landRule: 'chance', statusBaseChance: 0 } }], ['always lands', { P: { landRule: 'chance', statusBaseChance: 9 } }], ['flip>=1', { P: { landRule: 'flip', landHeads: 1 } }]];
  for (const L of [1, 5, 10]) for (const [t, a] of arms) { cells.push({ L, n, seed0, ...A, ...a }); tag.push(t); }
  const rs = await runCells(cells);
  console.log(`DEBUFF LAYER · heuristic designed (a) · n=${n} paired (seeds ${seed0 + 1}-${seed0 + n}) · Δ quest vs chance90`);
  rs.forEach((r, i) => { const b = rs.find((x, j) => x.c.L === r.c.L && tag[j] === 'chance90'), d = r.wins.map((w, k) => w - b.wins[k]);
    console.log(`${tag[i].padEnd(14)} Lv${String(r.c.L).padEnd(3)} quest ${pct(r.quest)} ±${pct(r.qhw)} · Δ ${r === b ? '' : sgn(mean(d)) + ' ±' + pct(hw(d))}`); });
}
else console.log('commands: heal | c3 | boss | deb');
