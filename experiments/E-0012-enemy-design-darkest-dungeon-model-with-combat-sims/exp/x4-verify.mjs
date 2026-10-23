// E-0012 X4 adversarial verify. Imports x4-mods.mjs's cells (fightCell, questCell, FIXES) and reruns them on fresh seeds, plus probes that read the code paths.
//   node exp/x4-verify.mjs v-run <set> [par=4]   sets: price | quests | stars | packs | decide | probes | combos-orig | combos-prop
// Fresh seeds: seed0 = 20000 (fights/quests), 40000 (decide); combos-orig replays X4's own seeds 1-6000 to read every unwinnable fight.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, buildPack, buildFoe, MODS, rng } from '../sim/enemies.mjs';
import { mean } from '../sim/metrics.mjs';
import { fightCell, questCell, FIXES } from './x4-mods.mjs';   // x4-mods's own CLI sees cmd 'v-…' and only prints its help line

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0];
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 1) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const SCALES = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5], S0 = 20000, L = 5;
const T = { 2: { hp: 1.1, dmg: 1.15 }, 3: { hp: 1.15, dmg: 1.15 }, 4: { hp: 1.25, dmg: 1.15 }, 5: { hp: 1.3, dmg: 1.15 } };
const KP = { stars: Object.fromEntries(Object.entries(K.stars).map(([s, v]) => [s, { ...v, ...(T[s] || {}) }])) }, CUT = ['Relentless', 'Splitting', 'Executioner'];
const applyFixes = () => { for (const [k, v] of Object.entries(FIXES)) MODS[k] = { ...MODS[k], ...v }; };
const pairedSE = (a, b) => { const d = a.map((x, i) => x - b[i]), m = mean(d); return 1.96 * Math.sqrt(mean(d.map(x => (x - m) ** 2)) / d.length); };
function equiv(ys, y, xs = SCALES) { for (let i = 0; i < xs.length - 1; i++) if ((y >= ys[i] && y <= ys[i + 1]) || (i === 0 && y < ys[0]) || (i === xs.length - 2 && y > ys[i + 1])) { const d = ys[i + 1] - ys[i]; return d ? xs[i] + ((y - ys[i]) / d) * (xs[i + 1] - xs[i]) : xs[i]; } return NaN; }

// ---------- probes: read what a mod actually does in fights (same bed as fightCell: pack seed s*1009+L*13, subject ranks 1-3)
const rankAt = (foes, i) => 1 + foes.slice(0, i).reduce((s, d) => s + (d.size || 1), 0);
const stunsD = d => d.abilities.some(a => (a.statuses || []).some(s => s.k === 'Stun'));
function subjectFight(s, star, mods, P, pol = 'heuristic') {
  const pk = buildPack(L, K.budget, rng(s * 1009 + L * 13), { packs: 'rules', stars: 1, kits: 'fixed' }), r = rng(s * 7777 + L);
  const ok = pk.foes.map((_, i) => i).filter(i => rankAt(pk.foes, i) <= 3), i = ok[Math.floor(r() * ok.length)], d0 = pk.foes[i];
  const d = buildFoe(L, d0.role, { family: pk.family, kits: 'fixed', r: rng(s * 4243 + L * 7), noStun: !stunsD(d0), rank: rankAt(pk.foes, i), star, mods });
  const f = E.newFight({ mercs: squad(s, L, 'designed'), foes: pk.foes.map((x, j) => (j === i ? d : x)), seed: s * 7919, params: P, log: false, events: true });
  const n0 = f.units.length; E.runFight(f, POLICIES[pol]); return { f, sid: f.units.find(u => u.d === d).id, n0 };
}
function probe(c) {
  if (c.fixed) applyFixes(); setK(c.K || {}); const P = withParams({}), out = { c };
  if (c.p === 'charge') {   // every Charged Blow hit: share of the TARGET's max HP
    const xs = [];
    for (let s = S0 + 1; s <= S0 + c.n; s++) { const { f, sid } = subjectFight(s, c.star, c.mods, P); let cur = null;
      for (const e of f.ev) { if (e.t === 'use' && e.id === sid) cur = e.ab; else if (e.t === 'turn') cur = e.id === sid ? cur : null;
        if (e.t === 'dmg' && e.src === sid && !e.dot && cur === 'Charged Blow' && f.units[e.id].merc) xs.push(e.n / f.units[e.id].maxHp); } }
    Object.assign(out, { hits: xs.length, ge40: xs.filter(x => x >= 0.4).length / xs.length, ge50: xs.filter(x => x > 0.505).length / xs.length, ge60: xs.filter(x => x >= 0.6).length / xs.length, max: Math.max(...xs), mean: mean(xs) });
  }
  if (c.p === 'split') {   // how often a Splitting foe actually splits
    let sp = 0, low = 0;
    for (let s = S0 + 1; s <= S0 + c.n; s++) { const { f, sid, n0 } = subjectFight(s, 1, ['Splitting'], P); if (f.units.slice(n0).some(u => u.split)) sp++; if (f.units.length > n0) low++; }
    Object.assign(out, { splitRate: sp / c.n, anyNewUnit: low / c.n });
  }
  if (c.p === 'exec') {    // Executioner (original, +50% vs mercs < 50%): share of its hits on mercs that get the bonus, single fights from full HP vs quest-carried HP
    const cnt = { tot: 0, fire: 0 }, orig = MODS.Executioner.make;
    MODS.Executioner = { ...MODS.Executioner, make: ctx => { const m = orig(ctx); return { ...m, hooks: { ...m.hooks, dealMore: m.hooks.dealMore.map(fn => a => { const v = fn(a); if (a.other?.merc) { cnt.tot++; if (v > 1) cnt.fire++; } return v; }) } }; } };
    if (c.mode === 'fight') for (let s = S0 + 1; s <= S0 + c.n; s++) subjectFight(s, 1, ['Executioner'], P);
    else { const q = questCell({ t: 'q', L, n: c.n, seed0: S0, spec: { k: 'mod', mod: 'Executioner' } }); out.quest = q.quest; }
    Object.assign(out, { hitsOnMercs: cnt.tot, fireRate: cnt.fire / Math.max(1, cnt.tot) });
  }
  return out;
}

// ---------- cells
const cellRun = c => { if (c.t === 'p') return probe(c); if (c.fixed) applyFixes(); for (const m of c.cut || []) delete MODS[m];
  const r = c.t === 'q' ? questCell(c) : fightCell(c); if (c.slim) { delete r.keep; } if (c.keepLost) r.keep = r.keep.filter(k => !k.win); else delete r.keep; return r; };
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'v-cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { try { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); } catch { console.error('cell failed', JSON.stringify(cells[i]).slice(0, 200)); out[i] = null; } if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const fc = (spec, x = {}) => ({ t: 'f', L, n: 2000, seed0: S0, spec, ...x }), qc = (spec, x = {}) => ({ t: 'q', L, n: 2000, seed0: S0, spec, ...x });
const curve = () => SCALES.map(m => fc({ k: 'scale', m }));
const curveY = rs => SCALES.map(m => rs.find(r => r.c.t === 'f' && r.c.spec.k === 'scale' && r.c.spec.m === m && !r.c.spec.hpOnly).agg.heuristic.hp);

const SETS = {
  price: () => [...curve(), fc({ k: 'star', star: 1, dealer: 'frame' }), fc({ k: 'scale', m: 1.5, hpOnly: true }),
    ...['Volatile', 'Riposting', 'Relentless', 'Brutal', 'Hasted', 'Commander', 'Bulwark', 'Executioner', 'Splitting', 'Charging', 'Enraged', 'Armored', 'Regenerating'].map(mod => fc({ k: 'mod', mod })),
    ...['Volatile', 'Riposting'].map(mod => fc({ k: 'mod', mod }, { fixed: true, tag: 'fixed' }))],
  quests: () => [qc({ k: 'none' }), qc({ k: 'mod', mod: 'Executioner' }), qc({ k: 'mod', mod: 'Volatile' }), qc({ k: 'mod', mod: 'Volatile' }, { fixed: true, tag: 'fixed' }), qc({ k: 'mod', mod: 'Riposting' }), qc({ k: 'mod', mod: 'Brutal' }), qc({ k: 'mod', mod: 'Relentless' }), qc({ k: 'scale', m: 1.5 }), qc({ k: 'scale', m: 2 })],
  stars: () => [...curve(), fc({ k: 'star', star: 5, dealer: 'rules' }, { tag: 'E7' }), ...[2, 3, 4, 5].map(st => fc({ k: 'star', star: st, dealer: 'rules' }, { fixed: true, cut: CUT, K: KP, tag: 'prop' }))],
  packs: () => [qc({ k: 'none' }, { K: KP }), ...[0, 2].map(fi => qc({ k: 'star', star: 4, dealer: 'rules' }, { count: 2, fights: [fi], fixed: true, cut: CUT, K: KP, tag: `2x4* fight ${fi + 1}` }))],
  decide: () => [{ k: 'none' }, { k: 'scale', m: 1.5, hpOnly: true }, ...['Bulwark', 'Relentless', 'Armored', 'Regenerating'].map(mod => ({ k: 'mod', mod, star: 3 }))]
    .map(spec => ({ t: 'f', L, n: 600, seed0: 40000, spec, pols: ['heuristic', 'rollout'], fixed: true, K: KP })),
  probes: () => [{ t: 'p', p: 'charge', n: 3000, star: 5, mods: ['Charging'], tag: 'orig 5* Charging' }, { t: 'p', p: 'charge', n: 3000, star: 5, mods: ['Charging'], fixed: true, tag: 'fixed 5* Charging' },
    { t: 'p', p: 'charge', n: 3000, star: 5, mods: ['Charging', 'Brutal'], fixed: true, tag: 'fixed 5* Charging+Brutal (no-rules dealer)' }, { t: 'p', p: 'charge', n: 3000, star: 5, mods: ['Charging'], fixed: true, K: KP, tag: 'fixed, proposed table' },
    { t: 'p', p: 'split', n: 2000, tag: 'orig Splitting' }, { t: 'p', p: 'split', n: 2000, fixed: true, tag: 'fixed Splitting' },
    { t: 'p', p: 'exec', mode: 'fight', n: 2000, tag: 'Executioner, fights from full HP' }, { t: 'p', p: 'exec', mode: 'quest', n: 1000, tag: 'Executioner, quests (HP carried)' }],
  'combos-orig': () => [0, 1500, 3000, 4500].map(s0 => ({ t: 'f', L, n: 1500, seed0: s0, spec: { k: 'star', star: 5, dealer: 'rules' }, anyRank: true, rolloutLost: true, keep: true, keepLost: true })),
  'combos-prop': () => [0, 1].map(k => ({ t: 'f', L, n: 2000, seed0: S0 + k * 2000, spec: { k: 'star', star: 5, dealer: 'rules' }, anyRank: true, rolloutLost: true, keep: true, keepLost: true, fixed: true, cut: CUT, K: KP })),
};
const nm = c => (c.tag ? c.tag + ' ' : '') + (c.spec ? (c.spec.k === 'mod' ? c.spec.mod : c.spec.k === 'scale' ? `x${c.spec.m}${c.spec.hpOnly ? 'HP' : ''}` : c.spec.k === 'star' ? `${c.spec.star}* ${c.spec.dealer}` : 'none') : '');

if (cmd === 'v-cell') console.log(JSON.stringify(cellRun(JSON.parse(args[1]))));
else if (cmd === 'v-run') {
  const set = args[1], rs = await runCells(SETS[set]());
  console.log(`X4 VERIFY ${set} · Lv${L} · seeds ${set === 'combos-orig' ? '1-6000 (X4\'s own)' : set === 'decide' ? '40001-40600' : '20001+'}`);
  if (set === 'price' || set === 'stars') { const cy = curveY(rs), b = rs[2];
    console.log('curve HPlost ' + cy.map(y => pct(y)).join(' '));
    for (const r of rs.slice(SCALES.length)) { const A = r.agg.heuristic; console.log(`${nm(r.c).padEnd(28)} HPlost ${pct(A.hp)} (Δ ${pct(A.hp - b.agg.heuristic.hp)} ±${pct(pairedSE(r.hp.heuristic, b.hp.heuristic), 2)}) threat× ${f2(equiv(cy, A.hp))} · spike ${pct(A.spike, 2)} slog ${pct(A.slog, 2)} big40 ${pct(A.big40)} big60 ${pct(A.big60, 2)} rounds ${A.rounds.toFixed(2)} killed1st ${pct(A.kFirst, 0)}`); } }
  if (set === 'quests' || set === 'packs') { const b = rs[0];
    for (const r of rs) console.log(`${nm(r.c).padEnd(30)} quest ${pct(r.quest)} Δ ${pct(r.quest - b.quest)} ±${pct(pairedSE(r.won, b.won))} (paired) · regHP ${pct(r.regHp)} spike ${pct(r.spike, 2)} slog ${pct(r.slog, 2)}`);
    if (set === 'packs') console.log(`fight1 − fight3 placement: ${pct(rs[1].quest - rs[2].quest)} ±${pct(pairedSE(rs[1].won, rs[2].won))} (paired)`); }
  if (set === 'decide') { const b = rs[0];
    for (const r of rs) { const a = r.agg; console.log(`${nm(r.c).padEnd(20)} HP heur ${pct(a.heuristic.hp)} roll ${pct(a.rollout.hp)} gap ${pct(a.heuristic.hp - a.rollout.hp)} ±${pct(pairedSE(r.hp.heuristic, r.hp.rollout))} · killed1st heur ${pct(a.heuristic.kFirst, 1)} roll ${pct(a.rollout.kFirst, 1)} (±${pct(1.96 * Math.sqrt(a.heuristic.kFirst * (1 - a.heuristic.kFirst) / r.c.n), 1)} each)`); } }
  if (set === 'probes') for (const r of rs) { const { c, ...x } = r; console.log(`${c.tag.padEnd(44)} ${JSON.stringify(x, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v))}`); }
  if (set.startsWith('combos')) { const lost = rs.flatMap(r => r.keep), un = lost.filter(k => k.rWins === 0), n = rs.reduce((s, r) => s + r.c.n, 0), A = rs.map(r => r.agg.heuristic);
    console.log(`fights ${n} · win ${pct(mean(A.map(a => a.win)), 2)} spike ${pct(mean(A.map(a => a.spike)), 2)} slog ${pct(mean(A.map(a => a.slog)), 2)} big60 ${pct(mean(A.map(a => a.big60)), 2)} · losses ${lost.length} · unwinnable ${un.length} (${pct(un.length / n, 2)}%)`);
    const has = m => un.filter(k => k.mods.includes(m)).length; console.log('unwinnable with Relentless: ' + has('Relentless') + ' / ' + un.length + ' · by role: ' + JSON.stringify(un.reduce((o, k) => ((o[k.role] = (o[k.role] || 0) + 1), o), {})));
    console.log('mod counts in unwinnables: ' + Object.keys(MODS).map(m => [m, has(m)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', '));
    console.log('unwinnable WITHOUT Relentless: ' + un.filter(k => !k.mods.includes('Relentless')).map(k => `[${k.role} r${k.rank}: ${k.mods.join('+')}]`).join(' ')); }
}
