// E-0012 round 3, Q1 adversarial verify. Throwaway: imports the sim and q1-calibration.mjs (ARMS, runCell), owns no rules, does not touch Q1's files.
//   node exp/q1-verify.mjs cell '<json>'                 one runCell cell → JSON line (raw/q1v/<name>.json written by the driver below)
//   node exp/q1-verify.mjs runall seed0=4200 n=600 [par=4]  runs every planned cell (A / B / Bsc at Lv 1/3/5/8/10 + ablations at Lv 8/10) → raw/q1v/
//   node exp/q1-verify.mjs report seed0=4200             reads raw/q1v/*.json: per level A / B / Bsc + ablations, paired quest diffs, slog binomial ±
//   node exp/q1-verify.mjs boss arm=A|B|Bsc lvl=10 n=600 seed0=4200   boss fight anatomy: rounds p50/p90, slog = win or loss, caps, slog at 15 rounds
//   node exp/q1-verify.mjs heal seed0=4200 n=200 [sc=0.15]        analytic: equipped merc heal / shield card size ÷ max HP (pre-cap, and under healCap 0.15), Lv 1/5/10
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARMS, runCell } from './q1-calibration.mjs';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { setK, buildQuest } from '../sim/enemies.mjs';
import { runQuestM, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url), OUT = path.join(path.dirname(SELF), '..', 'raw', 'q1v');
const args = process.argv.slice(2), cmd = args[0];
const opt = Object.fromEntries(args.filter(a => a.includes('=') && !a.startsWith('{')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => x.toFixed(1);
const seed0 = +(opt.seed0 ?? 4200), N = +(opt.n || 600);

// the three Q1 arms exactly as the record's fresh-block headers print them (raw/q1-final{A,B,Bsc}.txt)
const KA = { dmg: 0.25, dmgPerLv: 0.045, bossDmg: 0.7 }, KB = { dmg: 0.22, hpSlope: 0.015, bossHp: 1.5, bossDmg: 0.8 };
const ARM = {
  A: { arm: 'A', K: KA },
  B: { arm: 'B', K: KB, P: { healCap: 0.15 } },
  Bsc: { arm: 'B', K: KB, P: { healCap: 0.15 }, sustainCap: 0.15 },
  // ablations (Lv 8/10): which part of the B package does the work?
  'B-uniformHP': { arm: 'B', K: { ...KB, hpClass: null }, P: { healCap: 0.15 } },
  'B-noHealCap': { arm: 'B', K: KB, P: { healCap: 0 } },
  'A+healCap': { arm: 'A', K: KA, P: { healCap: 0.15 } },
};
const LV = [1, 3, 5, 8, 10], ABL = [8, 10];
const cells = () => {
  const out = [];
  for (const L of LV) for (const a of ['A', 'B', 'Bsc']) out.push([`${a}-L${L}`, { ...ARM[a], L, pol: 'heuristic', sq: 'designed', n: N, seed0 }]);
  for (const L of ABL) for (const a of ['B-uniformHP', 'B-noHealCap', 'A+healCap']) out.push([`${a}-L${L}`, { ...ARM[a], L, pol: 'heuristic', sq: 'designed', n: N, seed0 }]);
  return out;
};
const paired = (a, b) => { const d = a.wins.map((w, i) => w - b.wins[i]), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) * d.length / (d.length - 1)); return `${m >= 0 ? '+' : ''}${pct(m)} ±${pct(1.96 * sd / Math.sqrt(d.length))}`; };
const binHW = (p, n) => 1.96 * Math.sqrt(p * (1 - p) / n);

// verbatim copy of q1-calibration.mjs capSustain (not exported there)
function capSustain(d, sc, P) {
  const p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (d.attrs.LUK - 10))), hp = P.mercHpBase + P.mercHpPerCon * (d.attrs.CON - 10);
  const fix = ab => { if (!['ally', 'self'].includes(ab.target?.side) || !(ab.heal || ab.shield)) return ab; const cap = sc * hp * (ab.target.area === 'all' ? 0.5 : 1), c = E.coinsFor(d, ab) * p * P.hit, o = { ...ab };
    if (ab.heal && c * ab.heal * (P.healMeter === 'size' ? P.healSize : 1) > cap) o.heal = +(cap / (c * (P.healMeter === 'size' ? P.healSize : 1))).toFixed(3);
    if (ab.shield && c * ab.shield > cap) o.shield = +(cap / c).toFixed(3); return o; };
  return { ...d, abilities: d.abilities.map(fix) };
}

if (cmd === 'cell') console.log(JSON.stringify(runCell(JSON.parse(args[1]))));
else if (cmd === 'runall') {   // fan out every planned cell, par at a time, one process per cell (K is module state)
  const { spawn } = await import('node:child_process'); fs.mkdirSync(OUT, { recursive: true }); const todo = cells(), par = +(opt.par || 4); let i = 0;
  await new Promise(res => { let live = 0; const go = () => { if (i >= todo.length && !live) return res(); while (live < par && i < todo.length) { const [n, c] = todo[i++]; live++;
    const p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(c)]); let b = ''; p.stdout.on('data', d => (b += d)); p.stderr.on('data', d => process.stderr.write(d));
    p.on('close', () => { fs.writeFileSync(path.join(OUT, `${n}-s${seed0}.json`), b.trim().split('\n').at(-1)); live--; console.error('done ' + n); go(); }); } }; go(); });
}
else if (cmd === 'plan') for (const [n, c] of cells()) console.log(`${n}\t${JSON.stringify(c)}`);
else if (cmd === 'report') {
  const R = n => { const f = path.join(OUT, `${n}-s${seed0}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  console.log(`Q1 VERIFY · fresh seeds ${seed0 + 1}-${seed0 + N} · heuristic · designed · ± = 95%`);
  console.log('arm          lvl  quest±   boss  regHP rnds/boss  spike   slog(all) ±   bossSlog  caps  kill/die mitig');
  for (const L of LV) { for (const a of ['A', 'B', 'Bsc', 'B-uniformHP', 'B-noHealCap', 'A+healCap']) { const r = R(`${a}-L${L}`); if (!r) continue; const q = mean(r.wins), s = r.shape.reg;
      console.log(`${a.padEnd(12)} ${String(L).padStart(3)}  ${pct(q).padStart(3)} ±${pct(binHW(q, r.n))}  ${pct(r.boss.win).padStart(3)}  ${pct(r.reg.hpLost).padStart(4)}  ${f1(r.reg.rounds)}/${f1(r.boss.rounds)}  ${pct(r.all.spike, 1).padStart(5)}  ${pct(r.all.slog, 1).padStart(5)} ±${pct(binHW(r.all.slog, r.all.n), 1)}   ${pct(r.boss.slog, 1).padStart(5)}   ${String(r.caps).padStart(3)}   ${f1(r.lv.H / (s.mDmg / s.mAct))}/${f1(r.lv.mercHP / (s.fDmg / s.fAct))} ${pct(s.mitigS / s.k).padStart(4)}`); }
    const A = R(`A-L${L}`), B = R(`B-L${L}`), C = R(`Bsc-L${L}`);
    if (A && B && C) console.log(`   paired quest: B−A ${paired(B, A)} · Bsc−B ${paired(C, B)} · Bsc−A ${paired(C, A)}${R(`B-uniformHP-L${L}`) ? ` · B−(B uniformHP) ${paired(B, R(`B-uniformHP-L${L}`))} · B−(B no healCap) ${paired(B, R(`B-noHealCap-L${L}`))} · (A+healCap)−A ${paired(R(`A+healCap-L${L}`), A)}` : ''}`); }
}
else if (cmd === 'boss') {
  const a = ARM[opt.arm || 'B'], L = +(opt.lvl || 10); setK({ ...ARMS[a.arm].K, ...a.K }); const P = withParams({ ...ARMS[a.arm].P, ...(a.P || {}) });
  const bs = []; let quests = 0, qLost = 0, qLostBossSlog = 0;
  for (let s = 1 + seed0; s <= N + seed0; s++) {
    const q = buildQuest(L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13, mercs: 4 });
    const d = squad(s, L, 'designed').map(x => (a.sustainCap ? capSustain(x, a.sustainCap, P) : x));
    const r = runQuestM({ mercs: d, fights: q.all, policy: POLICIES.heuristic, seed: s, params: P, bossIndex: q.all.length - 1 }); quests++; if (!r.won) qLost++;
    const b = r.fights.find(x => x.boss); if (!b) continue; bs.push({ mech: q.boss.boss.boss, rounds: b.rounds, win: b.win, cap: b.result === 'cap', hpIn: null });
    if (!r.won && b.slog) qLostBossSlog++; }
  const sl = bs.filter(b => b.rounds > 12 || b.cap), rs = bs.map(b => b.rounds).sort((x, y) => x - y), q = p => rs[Math.min(rs.length - 1, Math.floor(p * rs.length))];
  console.log(`BOSS ANATOMY arm ${opt.arm || 'B'} Lv${L} seeds ${seed0 + 1}-${seed0 + N}: ${bs.length} boss fights reached of ${quests} quests · boss win ${pct(mean(bs.map(b => b.win)))}%`);
  console.log(`  rounds p50 ${q(0.5)} · p75 ${q(0.75)} · p90 ${q(0.9)} · p97 ${q(0.97)} · max ${rs.at(-1)}`);
  console.log(`  slog (>12 or cap) ${sl.length} = ${pct(sl.length / bs.length, 1)}% of boss fights · of them won ${sl.filter(b => b.win).length}, lost by downs ${sl.filter(b => !b.win && !b.cap).length}, lost at the 20-round cap ${sl.filter(b => b.cap).length}`);
  console.log(`  slog at >15 rounds ${pct(bs.filter(b => b.rounds > 15 || b.cap).length / bs.length, 1)}% · quest losses ${qLost}, of them in a boss slog ${qLostBossSlog}`);
  const by = {}; for (const b of bs) { const o = (by[b.mech] ||= { n: 0, slog: 0, cap: 0 }); o.n++; o.slog += b.rounds > 12 || b.cap; o.cap += b.cap; }
  console.log('  by mechanic (n, slog%, caps): ' + Object.entries(by).sort().map(([m, o]) => `${m} ${o.n}/${pct(o.slog / o.n)}%/${o.cap}`).join(' · '));
}
else if (cmd === 'heal') {
  const Pb = withParams({ healCap: 0.15 }), n = +(opt.n || 200);
  const pmf = (k, p) => { let v = [1]; for (let i = 0; i < k; i++) { const w = new Array(v.length + 1).fill(0); v.forEach((x, j) => { w[j] += x * (1 - p); w[j + 1] += x * p; }); v = w; } return v; };
  console.log(`HEAL / SHIELD card size ÷ max HP · designed squads seeds ${seed0 + 1}-${seed0 + n} · equipped cards after the card rules (heals × healSize) · cap = healCap 0.15 vs the squad's mean max HP (area ½)`);
  for (const L of [1, 5, 10]) {
    const ally = [], allyCap = [], self = [], shield = []; let mercs = 0, healers = 0;
    for (let s = 1 + seed0; s <= seed0 + n; s++) { const us = squad(s, L, 'designed').map(d => E.mercUnit(opt.sc ? capSustain(d, +opt.sc, Pb) : d, Pb)), T = mean(us.map(u => u.maxHp));
      for (const u of us) { mercs++; let h = false; const p = Math.max(0.05, Math.min(0.95, Pb.headsBase + Pb.lukPerPoint * (u.attrs.LUK - 10)));
        for (const ab of u.abilities) { const c = u.coins[ab.name], dist = pmf(c, p);
          if (ab.heal && ab.target?.side === 'ally') { h = true; const cap = 0.15 * T * (ab.target.area === 'all' ? 0.5 : 1); let m = 0, mc = 0; dist.forEach((w, k) => { const x = k * ab.heal * Pb.hit; m += w * x; mc += w * Math.min(x, cap); }); ally.push(m / T); allyCap.push(mc / T); }
          if (ab.heal && ab.target?.side === 'self') self.push(c * p * ab.heal * Pb.hit / u.maxHp);
          const sh = ab.shield ?? ab.allies?.shield, st = (ab.allies || ab).target?.side;   // round 3 'rider': a shield card rides on an attack, same flip (the attack's coins)
          if (sh) shield.push(c * p * sh * Pb.hit / (st === 'self' ? u.maxHp : T) / ((ab.allies || ab).target?.area === 'all' ? 1 : 1)); }
        if (h) healers++; } }
    console.log(`Lv${String(L).padEnd(2)} ally-heal cards ${(ally.length / mercs).toFixed(2)}/merc (mercs with one ${pct(healers / mercs)}%): mean ${pct(mean(ally))}% of max HP pre-cap → ${pct(mean(allyCap))}% under the 0.15 cap · self-heal cards ${(self.length / mercs).toFixed(2)}/merc mean ${pct(mean(self))}% · shield cards ${(shield.length / mercs).toFixed(2)}/merc mean ${pct(mean(shield))}% (uncapped by the engine)`);
  }
}
else console.log('commands: plan | cell | report | boss | heal (see the header)');
