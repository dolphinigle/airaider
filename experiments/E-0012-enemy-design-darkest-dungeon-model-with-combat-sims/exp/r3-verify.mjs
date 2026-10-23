// E-0012 R3 adversarial verify (throwaway; imports the sim + r3-mechanics, changes no shared file, writes only raw/r3v-*).
//   node exp/r3-verify.mjs audit L=5 n=200 S0=60000 [arms=...]   code-path audit per arm: escort threat, Doom cap/brace, hostage grip, crew kills, aware≠heuristic, per policy
//   node exp/r3-verify.mjs tune  L=5 n=300 S0=61000               fresh-seed dmgX per arm to the super frame's win (writes raw/r3v-tune-L<L>.json)
//   node exp/r3-verify.mjs cap                                     analytic: Doom (2.2 F, capShown 0.5) share of a merc's max HP, with and without Brace, Lv 1-10
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { naive, heuristic } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, F, buildQuest, mercHP } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';
import { slope, bossFoes, aware, K3 } from './r3-mechanics.mjs';

const DIR = fileURLToPath(import.meta.url).replace(/exp\/r3-verify\.mjs$/, '');
const args = process.argv.slice(2), cmd = args[0];
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const L = +(opt.L || 5), N = +(opt.n || 200), S0 = +(opt.S0 || 60000);
const ARMS = String(opt.arms || 'super,countdown,core-noregrow,core-window,crew,hostage,mirror,phase,summoner,breaker').split(',');
const pct = x => (100 * x).toFixed(1), f2 = x => (isNaN(x) ? '-' : x.toFixed(2));
const cp = us => us.map(u => ({ ...u, usesQ: { ...u.usesQ }, st: [...u.st] }));
slope(L);
const P = withParams({});

function regular(s) { // the R3 bed, verbatim (r3-bosses.mjs regular)
  const q = buildQuest(L, 3, { boss: 'none', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 }), units = squad(s, L, 'designed').map(d => E.mercUnit(d, P));
  for (let i = 0; i < 3; i++) { const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: P, log: false, events: false }); E.runFight(f, heuristic); if (f.result !== 'win') return null; E.betweenFights(units, P); }
  return { units, family: q.family };
}

// an audit mod on the boss: every hit it lands, with the raw (uncapped) number
function spy(foes, rec) {
  const b = foes.find(d => d.role === 'Boss');
  b.mods = [...b.mods, { name: 'spy', hooks: {
    onHit: [({ f, u, other, ab, amount }) => { if (!other.merc) return; const raw = E.damageOf(f, u, ab, other, ab.dmg || 0, false, true, true), cap = 0.5 * other.maxHp;
      if (ab.name === 'Doom') rec.doom.push({ dealt: amount / other.maxHp, raw: raw / other.maxHp, capped: raw >= cap - 0.5, braced: S.has(other, 'Braced'), guard: S.has(other, 'Guarding') }); }],
    onHitTaken: [({ u, amount }) => { if (u.hostage != null) rec.inHeld += amount; else rec.inFree += amount; }] } }];
  return b;
}
function audit() {
  const out = {}; for (const a of ARMS) out[a] = { h: [], n: [], a: [] };
  let reached = 0;
  for (let s = S0 + 1; s <= S0 + N; s++) {
    const d = regular(s); if (!d) continue; reached++;
    for (const arm of ARMS) for (const pk of ['h', 'n', 'a']) {
      const foes = bossFoes(L, s, d.family, arm, {}), rec = { doom: [], inHeld: 0, inFree: 0, diff: 0, dec: 0 };
      spy(foes, rec);
      const escDefs = foes.filter(x => x.role !== 'Boss'), f = E.newFight({ mercs: cp(d.units), foes, seed: s * 7919 + 3, params: P, log: false, events: true }), s0 = snap(f);
      const base = pk === 'h' ? heuristic : pk === 'n' ? naive : aware;
      const pol = (g, u) => { const x = base(g, u); if (pk === 'a') { rec.dec++; const y = heuristic(g, u); if (x !== y && JSON.stringify([x.kind, x.dir, x.ab?.name, x.ts?.ids]) !== JSON.stringify([y.kind, y.dir, y.ab?.name, y.ts?.ids])) rec.diff++; } return x; };
      E.runFight(f, pol); const m = fightMetrics(f, s0), b = f.units.find(u => u.d?.role === 'Boss'), ev = f.ev;
      const crewIds = new Set(f.units.filter(u => u.d?.crew).map(u => u.id));
      out[arm][pk].push({ w: m.win ? 1 : 0, r: m.rounds, hp: m.hpLost, sp: m.spikes ? 1 : 0, escT: escDefs.reduce((t, x) => t + (x.threat || 0), 0), escN: escDefs.length, escHp: escDefs.reduce((t, x) => t + x.hp, 0) / b.maxHp,
        heldLost: ev.filter(e => e.t === 'lost' && e.why === 'held').length, seize: b.m_seize || 0, broke: b.m_broke || 0, time: b.m_time || 0, inHeld: rec.inHeld, inFree: rec.inFree,
        crewKilled: ev.filter(e => e.t === 'death' && crewIds.has(e.id) ).length, crewFled: ev.filter(e => e.t === 'flee' && crewIds.has(e.id)).length, shots: ev.filter(e => e.t === 'use' && e.id === b.id && e.ab === 'Big Shot').length,
        dooms: ev.filter(e => e.t === 'use' && e.id === b.id && e.ab === 'Doom').length, doomShown: b.m_shown || 0, stunB: ev.filter(e => e.t === 'lost' && e.id === b.id && e.why === 'stun').length,
        doom: rec.doom, expose: b.m_expose || 0, walls: b.m_walls || 0, regrow: b.m_regrow || 0, summons: ev.filter(e => e.t === 'use' && e.id === b.id && e.ab === 'Raise Minions').length,
        diff: rec.diff, dec: rec.dec, moved: b.m_moved || 0, guardD: b.m_guard || 0 });
    }
  }
  console.log(`audit Lv ${L} · seeds ${S0 + 1}-${S0 + N} · reached boss ${reached}/${N} · K.escort ${K.escort} · K3 ${JSON.stringify(K3)}`);
  console.log('arm            pol win±       rnds  hp%   spike | escT  escN escHP/boss | arm-specific');
  for (const arm of ARMS) for (const pk of ['h', 'n', 'a']) { const R = out[arm][pk], g = k => mean(R.map(x => x[k])), w = g('w');
    let extra = '';
    if (arm === 'countdown') { const D = R.flatMap(x => x.doom); extra = `doom/f ${f2(g('dooms'))} shown/f ${f2(g('doomShown'))} stunB/f ${f2(g('stunB'))} | Doom hits ${D.length}: capped ${pct(mean(D.map(x => x.capped ? 1 : 0)))}% dealt ${pct(mean(D.map(x => x.dealt)))}% maxHP raw ${pct(mean(D.map(x => x.raw)))}% · braced ${D.filter(x => x.braced).length} (dealt ${pct(mean(D.filter(x => x.braced).map(x => x.dealt)))}%) · moved-away ${f2(g('moved'))} guard ${f2(g('guardD'))}/f`; }
    if (arm === 'hostage') extra = `seize/f ${f2(g('seize'))} broke ${f2(g('broke'))} timeout ${f2(g('time'))} held turns lost/f ${f2(g('heldLost'))} | boss dmg taken while holding ${pct(mean(R.map(x => x.inHeld / Math.max(1, x.inHeld + x.inFree))))}%`;
    if (arm === 'crew') extra = `shots/f ${f2(g('shots'))} crew killed/f ${f2(g('crewKilled'))} fled ${f2(g('crewFled'))} stunB/f ${f2(g('stunB'))}`;
    if (arm.startsWith('core')) extra = `walls killed/f ${f2(g('walls'))} exposures ${f2(g('expose'))} regrow ${f2(g('regrow'))}`;
    if (arm === 'summoner') extra = `summons/f ${f2(g('summons'))}`;
    if (pk === 'a') extra += ` · aware≠heur decisions ${pct(g('diff') / Math.max(1e-9, g('dec')))}%`;
    console.log(`${(pk === 'h' ? arm : '').padEnd(14)} ${pk.padEnd(2)} ${pct(w).padStart(5)}±${pct(ci(w, R.length)).padEnd(4)} ${f2(g('r')).padStart(5)} ${pct(g('hp')).padStart(5)} ${pct(g('sp')).padStart(5)} | ${f2(g('escT'))} ${f2(g('escN')).padStart(4)} ${f2(g('escHp')).padStart(5)}      | ${extra}`); }
  // paired aware − heuristic per arm
  console.log('paired aware−heuristic boss win per arm (same seeds/state): ' + ARMS.map(a => { const d = out[a].a.map((x, i) => x.w - out[a].h[i].w), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2))); return `${a} ${(100 * m).toFixed(1)}±${(196 * sd / Math.sqrt(d.length)).toFixed(1)}`; }).join(' · '));
}

function tune() {
  const grid = String(opt.grid || '0.6,0.8,1,1.2,1.4').split(',').map(Number), res = {}; let reached = 0;
  for (const a of ARMS) res[a] = grid.map(() => []);
  for (let s = S0 + 1; s <= S0 + N; s++) { const d = regular(s); if (!d) continue; reached++;
    for (const arm of ARMS) grid.forEach((x, i) => { if (arm === 'super' && x !== 1) return; const f = E.newFight({ mercs: cp(d.units), foes: bossFoes(L, s, d.family, arm, { dmgX: x }), seed: s * 7919 + 3, params: P, log: false }); E.runFight(f, heuristic); res[arm][i].push(f.result === 'win' ? 1 : 0); }); }
  const target = mean(res.super[grid.indexOf(1)]), outJ = { _target: target }; console.log(`tune Lv ${L} · seeds ${S0 + 1}-${S0 + N} · reached ${reached} · super win ${pct(target)}±${pct(ci(target, reached))}`);
  for (const arm of ARMS) { if (arm === 'super') { outJ.super = 1; continue; } const ws = res[arm].map(mean); let xt = null;
    for (let i = 0; i + 1 < grid.length; i++) if ((ws[i] - target) * (ws[i + 1] - target) <= 0 && ws[i] !== ws[i + 1]) { xt = grid[i] + (grid[i + 1] - grid[i]) * (ws[i] - target) / (ws[i] - ws[i + 1]); break; }
    if (xt == null) xt = ws[0] < target ? grid[0] : grid.at(-1); outJ[arm] = +xt.toFixed(3);
    console.log(`${arm.padEnd(14)} ${grid.map((x, i) => `${x}: ${pct(ws[i])}`).join('  ')} → dmgX ${xt.toFixed(2)}${xt === grid[0] || xt === grid.at(-1) ? ' (OFF GRID)' : ''}`); }
  writeFileSync(DIR + `raw/r3v-tune-L${L}.json`, JSON.stringify(outJ, null, 1));
}

function cap() {
  console.log('Doom = 2.2 F(L) (slope applied), capShown 0.5 of the TARGET\'s max HP, Brace 25% applied BEFORE the cap (engine damageOf → capOf)');
  console.log('L   F/avgMercHP  Doom/avgHP | share of own maxHP dealt, merc maxHP = 0.8 / 1.0 / 1.2 / 1.4 × avg: unbraced → braced');
  const p = withParams({}), br = p.st?.Braced?.pot ?? 0.25;
  for (let l = 1; l <= 10; l++) { const kd = K.dmg, f = kd * (1 + (K.dmgPerLv || 0) * (l - 1)) * mercHP(l), avg = mercHP(l), D = 2.2 * f;
    const row = [0.8, 1, 1.2, 1.4].map(k => { const mh = k * avg, u = Math.min(D, 0.5 * mh) / mh, b = Math.min(D * (1 - br), 0.5 * mh) / mh; return `${(100 * u).toFixed(0)}→${(100 * b).toFixed(0)}`; });
    console.log(`${String(l).padEnd(3)} ${(f / avg).toFixed(3).padStart(10)}  ${(D / avg).toFixed(2).padStart(9)}  | ${row.join('  ')}`); }
}

if (cmd === 'audit') audit(); else if (cmd === 'tune') tune(); else if (cmd === 'cap') cap(); else console.log('audit | tune | cap');
