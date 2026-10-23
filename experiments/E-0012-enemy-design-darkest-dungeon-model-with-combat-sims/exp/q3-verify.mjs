// E-0012 round 3: adversarial verify of Q3 (bosses v3 + persistent synergy). Throwaway; imports the sim and q3 (argv-guarded), changes no shared file, writes raw/q3v-*.
//   (fresh main runs: node exp/q3-bosses-synergy.mjs main L=.. S0=16000.. tag=q3v.. then the json is renamed to raw/q3v-main-*.json so q3's report never merges it)
//   node exp/q3-verify.mjs main                     paired tables from raw/q3v-main-L{3,5,10}*.json (fresh seeds 16001-16400)
//   node exp/q3-verify.mjs syn L=5 s0=28000 n=150   confound arms for (b): active heal at mender30's size, auras at mender30's cost, mender30 in front → stdout JSON
//   node exp/q3-verify.mjs synrep files=a,b,..      merge syn chunks and print
//   node exp/q3-verify.mjs doom                     how much headroom Doom has under the shown cap (designed squads)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2), cmd = args[0], opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const argv0 = process.argv; process.argv = [argv0[0], argv0[1], 'noop'];
const origLog = console.log; console.log = () => {};
const Q3 = await import('./q3-bosses-synergy.mjs');
console.log = origLog; process.argv = argv0;
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { heuristic } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, F, H } from '../sim/enemies.mjs';
import { snap, fightMetrics, mean } from '../sim/metrics.mjs';
const RAW = fileURLToPath(import.meta.url).replace(/exp\/q3-verify\.mjs$/, 'raw/');
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]), n = d.length, m = mean(d), sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1)); return { m, ci: 1.96 * sd / Math.sqrt(n), n }; };
const fmt = (x, k = 100, d = 0) => `${x.m >= 0 ? '+' : ''}${(k * x.m).toFixed(d)}±${(k * x.ci).toFixed(d)}`;
const pc = x => (100 * x).toFixed(0);

if (cmd === 'main') {
  for (const L of [3, 5, 10]) {
    const fs2 = fs.readdirSync(RAW).filter(n => n.startsWith(`q3v-main-L${L}`) && n.endsWith('.json')); if (!fs2.length) continue;
    const recs = fs2.flatMap(n => JSON.parse(fs.readFileSync(RAW + n, 'utf8')).recs), re = recs.filter(r => r.reached);
    console.log(`\n## fresh main Lv ${L}: ${recs.length} quests (${fs2.join(',')}), ${re.length} reach the boss. win pts / HP pts, paired ±95%`);
    console.log('arm        h win  slog%boss | h−blind win  hp    | aware−blind win  hp     | aware−h win   hp     | aF−h win | ro−h win (n)');
    for (const arm of Q3.ARMS) {
      const A = re.map(r => r.a[arm]), g = k => A.map(o => o[k].w), hp = k => A.map(o => o[k].hp), ro = A.filter(o => o.ro);
      console.log(`${arm.padEnd(10)} ${pc(mean(g('h'))).padStart(4)}   ${pc(mean(A.map(o => o.h.sl))).padStart(4)}     | ${fmt(pd(g('h'), g('bl'))).padEnd(9)} ${fmt(pd(hp('h'), hp('bl')), 100, 1).padEnd(9)} | ${fmt(pd(g('a'), g('bl'))).padEnd(9)} ${fmt(pd(hp('a'), hp('bl')), 100, 1).padEnd(11)} | ${fmt(pd(g('a'), g('h'))).padEnd(7)} ${fmt(pd(hp('a'), hp('h')), 100, 1).padEnd(10)} | ${fmt(pd(g('aF'), g('h'))).padEnd(8)} | ${ro.length ? fmt(pd(ro.map(o => o.ro.w), ro.map(o => o.h.w))) + ` (${ro.length})` : '-'}`);
    }
    // the crew answer's size depends on where the arm's threat sits: show the crew's shot counts (h / aware / blind) for context
    const C = re.map(r => r.a.crew); console.log(`crew shots fired/fight h ${mean(C.map(o => o.h.ms.ult || 0)).toFixed(2)} aware ${mean(C.map(o => o.a.ms.ult || 0)).toFixed(2)} · hostage broke/fight h ${mean(re.map(r => r.a.hostage.h.ms.broke || 0)).toFixed(2)} aware ${mean(re.map(r => r.a.hostage.a.ms.broke || 0)).toFixed(2)}`);
  }
}

// ---------- (b) confound arms: is it PASSIVE or SIZE (and is it heal or any effect)?
// healer30 / healer60: an active Mend (weight 4, used when an ally is under 60%) healing 30% / 60% of the mean max HP of the other foes (mender30's size and
//   twice it, but each use costs the carrier's action) · mender30@front: the passive in reach · commander60 / commander100: auras sized toward mender30's cost
const ARMS_B = [['none', 'back'], ['mender30', 'back'], ['healer', 'back'], ['healer30', 'back'], ['healer60', 'back'], ['healer30any', 'back'], ['healer30every', 'back'], ['commander30', 'back'], ['commander60', 'back'], ['commander100', 'back'], ['none', 'front'], ['mender30', 'front'], ['healer30', 'front']];
function foesB(L, s, syn, place) {
  if (Q3.SYNS.includes(syn)) return Q3.synFoes(L, s, syn, place);
  const foes = Q3.synFoes(L, s, 'none', place), c = foes.find(d => d.carrier); c.carrier = syn; c.name = c.name.replace('(none)', `(${syn})`);
  if (syn.startsWith('commander')) { const pot = +syn.slice(9) / 100; c.mods.push({ name: 'syn', hooks: { auraMore: [() => 1 + pot] } }); }
  if (syn.startsWith('healer')) { const k = parseInt(syn.slice(6)) / 100, others = foes.filter(d => d !== c), mh = mean(others.map(d => d.hp));
    c.abilities.splice(-1, 0, { name: 'Mend', skill: 'Syn', from: [1, 2, 3, 4], target: { side: 'ally' }, heal: +(k * mh).toFixed(1), type: 'Physical', weight: syn.endsWith('every') ? 999 : 4, rule: 'lowestPct',
      when: /any|every/.test(syn) ? (f, u) => E.line(f, 'f').some(x => x !== u && !x.corpse && x.hp < x.maxHp * 0.9) : 'allyHurt' }); }   // healer30any: heals as soon as an ally is under 90% · healer30every: the same, weight 999 (heals on every turn it can: a passive's frequency, at an action's cost)
  return foes;
}
function fightB(defs, foes, mode, seed, P) {
  const f = E.newFight({ mercs: defs.map(d => E.mercUnit(d, P)), foes, seed, params: P, log: false, events: true }), s0 = snap(f), c = f.units.find(x => !x.merc && x.d?.carrier);
  E.runFight(f, mode === 'h' ? heuristic : Q3.focus(mode)); const m = fightMetrics(f, s0);
  const mends = f.ev.filter(e => e.t === 'use' && e.id === c.id && /Mend/.test(e.ab)).length, deaths = f.ev.filter(e => e.t === 'death' && !f.units[e.id].d?.summoned);
  return { hp: m.hpLost, w: m.win ? 1 : 0, r: m.rounds, first: deaths[0]?.id === c.id ? 1 : 0, mends };
}
if (cmd === 'syn') {
  const L = +(opt.L || 5), s0 = +(opt.s0 || 28000), n = +(opt.n || 150), P = withParams({}), out = [];
  for (let s = s0 + 1; s <= s0 + n; s++) { const defs = squad(s, L, 'designed'), rec = { s, x: {} };
    for (const [syn, place] of ARMS_B) { const foes = foesB(L, s, syn, place), o = {}; for (const k of ['h', 'first', 'last']) o[k] = fightB(defs, foes, k, s * 7919 + 5, P); rec.x[`${syn}@${place}`] = o; }
    rec.size = Q3.synFoes(L, s, 'none', 'back').length; out.push(rec); }
  console.log(JSON.stringify(out));
}
if (cmd === 'synrep') {
  const recs = String(opt.files).split(',').flatMap(n => JSON.parse(fs.readFileSync(RAW + n, 'utf8'))), keys = Object.keys(recs[0].x);
  console.log(`## (b) confound arms · ${recs.length} packs, seeds ${recs[0].s}-${recs.at(-1).s} · HP pts paired ±95% (positive = squad loses more)`);
  console.log('carrier            h hp%  rnds first% mends/f | cost (h: syn − none same place) | first−h      | last−h       | dd: (first−h)syn − (first−h)none');
  for (const k of keys) { const [syn, place] = k.split('@'), X = recs.map(r => r.x[k]), B = recs.map(r => r.x[`none@${place}`]);
    const bySize = [3, 4].map(z => { const I = recs.map((r, i) => ((z === 3 ? r.size <= 3 : r.size >= 4) ? i : -1)).filter(i => i >= 0); return I.length ? `${z === 3 ? '≤3' : '4+'} (${I.length}) ${fmt(pd(I.map(i => X[i].first.hp), I.map(i => X[i].h.hp)), 100, 1)}` : ''; }).join(' · ');
    console.log(`${k.padEnd(18)} ${(100 * mean(X.map(o => o.h.hp))).toFixed(1).padStart(5)} ${mean(X.map(o => o.h.r)).toFixed(1).padStart(5)} ${pc(mean(X.map(o => o.h.first))).padStart(5)}  ${mean(X.map(o => o.h.mends)).toFixed(2).padStart(5)}  | ${syn === 'none' ? '-'.padEnd(12) : fmt(pd(X.map(o => o.h.hp), B.map(o => o.h.hp)), 100, 1).padEnd(12)}                    | ${fmt(pd(X.map(o => o.first.hp), X.map(o => o.h.hp)), 100, 1).padEnd(12)} | ${fmt(pd(X.map(o => o.last.hp), X.map(o => o.h.hp)), 100, 1).padEnd(12)} | ${syn === 'none' ? '-' : fmt(pd(X.map(o => o.first.hp - o.h.hp), B.map(o => o.first.hp - o.h.hp)), 100, 1)} | first−h by pack size: ${bySize}`); }
}

// ---------- Doom vs the shown cap: Doom = K3.doom × F × bossDmg (pre-mitigation, no crit when shown); cap = capShown × target max HP
if (cmd === 'doom') {
  const P = withParams({});
  for (const L of [3, 5, 10]) { const doom = Q3.K3.doom * F(L) * K.bossDmg, rs = [];
    for (let s = 40001; s <= 40400; s++) for (const d of squad(s, L, 'designed')) { const u = E.mercUnit(d, P); rs.push(doom / u.maxHp); }
    rs.sort((a, b) => a - b); const q = p => rs[Math.floor(p * (rs.length - 1))].toFixed(2);
    console.log(`Lv ${L}: Doom ${doom.toFixed(1)} = share of the target's max HP: p10 ${q(0.1)} median ${q(0.5)} p90 ${q(0.9)} · capped (≥ ${P.capShown}) before any mitigation: ${pc(rs.filter(x => x >= P.capShown).length / rs.length)}% · headroom to the cap at the median: ×${(P.capShown / rs[rs.length >> 1]).toFixed(2)}`); }
}
