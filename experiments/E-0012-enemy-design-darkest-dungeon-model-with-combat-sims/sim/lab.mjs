// E-0012 lab: experiments on enemy system v1 (enemies.mjs) with real mercs (mercs.mjs) and the metrics (metrics.mjs).
//   node lab.mjs quest lvl=5 squad=designed policy=heuristic n=200 fights=3 boss=countdown kits=fixed packs=rules stars=1
//       lists run every combination, paired (same quests and squads): policy=naive,heuristic,rollout squad=designed,random off=-2,0,2 (merc level − foe level)
//   node lab.mjs sweep lvls=1,3,5,8,10 ...      one row per level (same options as quest)
//   node lab.mjs fight lvl=5 seed=3 [which=1|boss] [log]   one fight (quest seed's fight n, or its boss) with a readable log
//   node lab.mjs pack lvl=5 n=4 stars=mix       packs as the builder makes them;   node lab.mjs table   the level math
// Options: family=Bandits|Cult|Undead|Beasts|Constructs (default random per quest) · budget=4 · rn=40 (rollout quests) · usage (top abilities per side)
//   k.<name>=v overrides an enemies.mjs K constant (k.hp=3 k.dmg=0.15 k.bossHp=1.5) · any params.mjs key overrides P (landRule=chance)
//   round 2: support=none|quick|quickTank|rider|hybrid · healMeter=none|cooldown|size · landRule=chance|flip|coscale (landHeads=1|2) · chain=N (quests in a row,
//   stress + unhealed HP carry; quest% = per quest attempted, 'chain' line = whole chains won) · mercs=k (squad = the designed squad's first k, budget × (k/4)^1.5)
//   round 3 (defaults = the decided rules; SCHEMA 'Round 3'): capOrder=r3|final · support=rider|riderSkill|none|… · healMeter=size|none · payoffShown=true|false
//   encounter options: bodies=free|2|3|4 or per fight 3,3,4 · pacing=0.75,0.75,1 (budget × per regular fight) · families=1|2 (native + one guest family)
//   roster=generated|bestiary (rosterN=6 rosterSeed=1) · mash=true (mashK=12 mashSeed=1; fights drawn from the fixed table, hall when pacing < 0.9) · memory=2
//   corpses=true (P) · math=dd (DD-aligned math preset: enemies.DD_MATH; k.* still override) · cards=raw|readable (merc card set; readable = round-3 default)
//   node lab.mjs skin lvl=5 seed=3 [kits=dealt|fixed] [json]   priced flavor menus for one pack (Q4 hooks, skin.mjs)
//   node lab.mjs roster [family=Bandits]   the bestiary designs ·   node lab.mjs mash [family=Bandits]   the mash table
import { P, withParams } from './params.mjs';
import * as E from './engine.mjs';
import { POLICIES } from './policy.mjs';
import { squad } from './mercs.mjs';
import { K, setK, levelTable, H, F, M, mercHP, buildQuest, buildPack, foeSheet, rng, MECHS, budgetFor, DD_MATH, FAMILIES, bestiary, designSheet, mashTable, packLine } from './enemies.mjs';
import { setCards } from './abilities.mjs';
import { packMenus, menuText } from './skin.mjs';
import { runQuestM, runFightM, runChainM, aggQuests, usage, ci, mean } from './metrics.mjs';

const args = process.argv.slice(2), cmd = args[0] || 'quest', flags = new Set(args.filter(a => !a.includes('=')).slice(1));
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const num = v => (v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v);
if (opt.cards) setCards(opt.cards.includes(',') ? opt.cards.split(',') : opt.cards);
const dd = opt.math === 'dd', over = dd ? { ...DD_MATH.p } : {}; for (const [k, v] of Object.entries(opt)) if (k in P) over[k] = num(v);
if (dd) setK(DD_MATH.k);
const kOver = {}; for (const [k, v] of Object.entries(opt)) if (k.startsWith('k.')) kOver[k.slice(2)] = num(v); setK(kOver);
const params = withParams(over), list = (k, d) => String(opt[k] ?? d).split(',');
const L0 = +(opt.lvl || 5), n = +(opt.n || 200), rn = +(opt.rn || Math.min(n, 40)), nF = +(opt.fights ?? 3), seed0 = +(opt.seed0 || 0);
const nM = +(opt.mercs || 4), nums = v => (v == null ? undefined : String(v).split(',').map(num)), bod = nums(opt.bodies);
const qopts = { boss: opt.boss || 'random', kits: opt.kits || 'fixed', packs: opt.packs || 'rules', stars: num(opt.stars ?? 1), family: opt.family, budget: opt.budget ? +opt.budget : undefined, mercs: nM,
  bodies: bod ? (bod.length > 1 ? bod : bod[0]) : undefined, pacing: nums(opt.pacing), families: +(opt.families || 1), roster: opt.roster, rosterN: opt.rosterN ? +opt.rosterN : undefined,
  rosterSeed: opt.rosterSeed ? +opt.rosterSeed : undefined, mash: opt.mash === 'true', mashK: opt.mashK ? +opt.mashK : undefined, mashSeed: opt.mashSeed ? +opt.mashSeed : undefined, memory: opt.memory ? +opt.memory : 0 };
const pct = (x, d = 0) => (isNaN(x) ? '   -' : (100 * x).toFixed(d).padStart(d ? 5 : 4)), f1 = x => (isNaN(x) ? '  -' : x.toFixed(1).padStart(4));
const sqCache = new Map(), squadOf = (s, L, mode) => { const k = `${s}|${L}|${mode}`; if (!sqCache.has(k)) sqCache.set(k, squad(s, L, mode).slice(0, nM)); return sqCache.get(k); };
const questOf = (s, L, boss = qopts.boss, link = 0) => buildQuest(L, nF, { ...qopts, boss, seed: s * 1009 + L * 13 + link * 7777 });

function batch(L, pol, sq, off, boss) {
  const N = pol === 'rollout' ? rn : n, mL = L + off, qs = [], t0 = performance.now();
  if (mL < 1 || mL > 12) return null;
  const chains = [], packs = [];
  for (let s = 1 + seed0; s <= N + seed0; s++) {
    if ((params.chain || 1) > 1) {   // a chain: the same squad through params.chain quests; every attempted quest counts in quest%
      const quests = Array.from({ length: params.chain }, (_, k) => { const q = questOf(s, L, boss, k); return { fights: q.all, bossIndex: q.boss ? q.all.length - 1 : 99 }; });
      const c = runChainM({ mercs: squadOf(s, mL, sq), quests, policy: POLICIES[pol], seed: s, params }); chains.push(c); qs.push(...c.quests); continue; }
    const q = questOf(s, L, boss), fights = q.all; packs.push(...q.fights);
    qs.push(runQuestM({ mercs: squadOf(s, mL, sq), fights, policy: POLICIES[pol], seed: s, params, bossIndex: q.boss ? fights.length - 1 : 99 }));
  }
  const a = aggQuests(qs); a.packs = packs.length ? { bodies: mean(packs.map(p => p.bodies)), ranks: mean(packs.map(p => p.ranks)), fill: mean(packs.map(p => p.threat / p.budget)), threat: mean(packs.map(p => p.threat)) } : null; a.ms = (performance.now() - t0) / N; a.qs = qs; a.key = { L, pol, sq, off, boss };
  if (chains.length) { a.chain = { n: chains.length, won: chains.filter(c => c.won).length / chains.length, links: Array.from({ length: params.chain }, (_, k) => { const at = qs.filter(q => q.link === k); return [at.length, at.filter(q => q.won).length / Math.max(1, at.length), at.length ? at.reduce((x, q) => x + q.stressEnd, 0) / at.length : NaN]; }) }; }
  return a;
}
const HEAD = 'lvl policy    squad    off boss       quest%  ±   | reg win% rnds HPlost downs  DD  strs spike lock slog r1dn | boss% rnds HPlost spike lock slog | ms/q';
function row(a) {
  const { L, pol, sq, off, boss } = a.key, r = a.reg, b = a.boss;
  return `${String(L).padStart(3)} ${pol.padEnd(9)} ${sq.padEnd(8)} ${String(off).padStart(3)} ${boss.padEnd(10)} ${pct(a.quest)} ±${pct(ci(a.quest, a.n)).trim().padStart(2)} | ${pct(r.win)}   ${f1(r.rounds)} ${pct(r.hpLost)}  ${r.downs.toFixed(2)} ${r.dd.toFixed(2)} ${f1(r.stress)} ${pct(r.spike, 1)} ${pct(r.lock, 1)} ${pct(r.slog, 1)} ${pct(r.r1down, 1)} | ${b.n ? pct(b.win) : '   -'} ${f1(b.rounds)} ${pct(b.hpLost)}  ${pct(b.spike, 1)} ${pct(b.lock, 1)} ${pct(b.slog, 1)} | ${a.ms.toFixed(0)}`;
}
const band = (x, lo, hi) => (x >= lo && x <= hi ? 'ok' : x < lo ? 'LOW' : 'HIGH');
function targets(a) {
  const r = a.reg, b = a.boss, out = [];
  out.push(`T1 length   regular ${r.rounds.toFixed(1)} rounds (3–5: ${band(r.rounds, 3, 5)}) · boss ${b.n ? b.rounds.toFixed(1) + ` (6–10: ${band(b.rounds, 6, 10)})` : '-'}`);
  out.push(`T2 cost     regular fight costs ${pct(r.hpLost).trim()}% of squad HP (15–35: ${band(r.hpLost, 0.15, 0.35)})`);
  out.push(`T3 odds     regular win ${pct(r.win, 1).trim()}% ±${pct(ci(r.win, r.n), 1).trim()} (93–99: ${band(r.win, 0.93, 0.99)}) · quest ${pct(a.quest).trim()}% ±${pct(ci(a.quest, a.n)).trim()} (60–80: ${band(a.quest, 0.6, 0.8)}) · boss when reached ${b.n ? pct(b.win).trim() + `% of ${b.n} (70–85: ${band(b.win, 0.7, 0.85)})` : '-'}`);
  const all = a.all;
  out.push(`T7 fairness spike ${pct(all.spike, 1).trim()}% of fights (<5: ${all.spike < 0.05 ? 'ok' : 'HIGH'}) · lock ${pct(all.lock, 1).trim()}% (<1: ${all.lock < 0.01 ? 'ok' : 'HIGH'}) · slog ${pct(all.slog, 1).trim()}% (<2: ${all.slog < 0.02 ? 'ok' : 'HIGH'}) · round-1 down ${pct(all.r1down, 1).trim()}% (~0) · held ${pct(all.held, 1).trim()}% of fights  [${all.n} fights]`);
  out.push(`   also     quest end (won): HP ${pct(a.hpEnd).trim()}%, stress/merc ${a.stressEnd.toFixed(0)} · regular: downs ${r.downs.toFixed(2)}, Death's Door ${r.dd.toFixed(2)}, stress/merc ${r.stress.toFixed(1)} per fight`);
  if (a.packs) out.push(`   packs    regular: ${a.packs.bodies.toFixed(2)} bodies, ${a.packs.ranks.toFixed(2)} ranks, threat ${a.packs.threat.toFixed(2)} (${pct(a.packs.fill).trim()}% of its budget)`);
  if (a.chain) out.push(`   chain    ${a.chain.won * 100 | 0}% ±${pct(ci(a.chain.won, a.chain.n)).trim()} of ${a.chain.n} chains of ${a.chain.links.length} won · per link (reached, won%, stress/merc at end): ${a.chain.links.map(([n, w, st]) => `${n} ${(w * 100).toFixed(0)}% ${isNaN(st) ? '-' : st.toFixed(0)}`).join(' | ')}`);
  return out.join('\n');
}
function compare(rs) {   // T4 decisions, T5 team design, T6 leveling, from whatever combos ran
  const get = (pol, sq, off, L) => rs.find(a => a && a.key.pol === pol && a.key.sq === sq && a.key.off === off && a.key.L === L && a.key.boss === rs[0].key.boss), out = [];
  for (const L of [...new Set(rs.filter(Boolean).map(a => a.key.L))]) {
    const h = get('heuristic', 'designed', 0, L), nv = get('naive', 'designed', 0, L), ro = get('rollout', 'designed', 0, L), rd = get('heuristic', 'random', 0, L);
    const d = (a, b) => `${((a.quest - b.quest) * 100).toFixed(0)} points (±${(100 * Math.hypot(ci(a.quest, a.n), ci(b.quest, b.n))).toFixed(0)})`;
    if (h && nv) out.push(`T4 Lv${L} decisions: heuristic − naive quest ${d(h, nv)} (≥ 30)${ro ? ` · rollout − heuristic ${d(ro, h)} on ${ro.n} (≥ 0)` : ''}`);
    if (h && rd) out.push(`T5 Lv${L} team design: designed − random quest ${d(h, rd)} (≥ 15)`);
    const lo = get('heuristic', 'designed', -2, L), hi = get('heuristic', 'designed', 2, L);
    if (h && (lo || hi)) out.push(`T6 Lv${L} leveling: on-level ${pct(h.quest).trim()}%${lo ? ` · 2 under ${pct(lo.quest).trim()}% (≤ half: ${lo.quest <= h.quest / 2 ? 'ok' : 'NO'})` : ''}${hi ? ` · 2 over ${pct(hi.quest).trim()}% (≥ 90: ${hi.quest >= 0.9 ? 'ok' : 'NO'})` : ''}`);
  }
  return out.join('\n');
}
const header = L => `foes Lv${L}: H ${H(L).toFixed(1)} F ${F(L).toFixed(2)} (M′ ${M(L).toFixed(2)}, mercHP ${mercHP(L).toFixed(1)}) · K hp ${K.hp} dmg ${K.dmg} bossHp ${K.bossHp} budget ${(qopts.budget ?? budgetFor(nM)).toFixed(2)}${nM !== 4 ? ` (${nM} mercs)` : ''} · ${nF} fights + boss ${qopts.boss} · kits ${qopts.kits} · packs ${qopts.packs} · stars ${qopts.stars}${qopts.family ? ' · ' + qopts.family : ''}` +
  ` · land ${params.landRule}${params.landRule === 'flip' || params.landRule === 'skillFlip' ? '≥' + params.landHeads : ''} · support ${params.support} · heals ${params.healMeter}${params.healMeter === 'size' ? '×' + params.healSize : ''}${params.chain > 1 ? ' · chain ' + params.chain : ''} · rest ${params.restHeal}` +
  `\n   round 3: cap ${params.capOrder} · payoffShown ${params.payoffShown} · bossHp ${K.bossHp} bossDmg ${K.bossDmg}${K.hpSlope ? ' hpSlope ' + K.hpSlope : ''}${K.hpClass ? ' hpClass' : ''}${params.healCap ? ' healCap ' + params.healCap : ''} · dmgPerLv ${K.dmgPerLv}` +
  `${qopts.bodies != null ? ' · bodies ' + [].concat(qopts.bodies).join(',') : ''}${qopts.pacing ? ' · pacing ' + qopts.pacing.join(',') : ''}${qopts.families > 1 ? ' · families 2' : ''}${qopts.roster ? ' · roster ' + qopts.roster : ''}${qopts.mash ? ' · mash' : ''}${qopts.memory ? ' · memory ' + qopts.memory : ''}${params.corpses ? ' · corpses' : ''}${dd ? ' · math dd' : ''}${opt.cards ? ' · cards ' + opt.cards : ''}`;

if (cmd === 'table') {
  console.log(' L   M′(L)   M0(L)  mercHP   H(L)  F(L)'); for (const t of levelTable().slice(1)) console.log(`${String(t.L).padStart(2)} ${t.M.toFixed(2).padStart(6)} ${t.M0.toFixed(2).padStart(7)} ${t.mercHP.toFixed(1).padStart(6)} ${H(t.L).toFixed(1).padStart(6)} ${F(t.L).toFixed(2).padStart(5)}`);
} else if (cmd === 'quest' || cmd === 'sweep') {
  const lvls = cmd === 'sweep' ? list('lvls', '1,3,5,8,10').map(Number) : [L0], rs = [];
  for (const L of lvls) {
    console.log('\n' + header(L)); console.log(HEAD);
    for (const pol of list('policy', 'heuristic')) for (const sq of list('squad', 'designed')) for (const off of list('off', 0).map(Number)) for (const boss of list('boss', 'random')) { const a = batch(L, pol, sq, off, boss); if (a) { rs.push(a); console.log(row(a)); } }
    const first = rs.filter(a => a.key.L === L)[0]; if (first && cmd === 'quest') console.log('\n' + targets(first));
    if (flags.has('usage') && first) for (const side of ['m', 'f']) console.log(`\nuse (${side === 'm' ? 'mercs' : 'foes'}): ` + usage(first.qs.flatMap(q => q.fights), side, 14).map(([k, v]) => `${k} ${(v * 100).toFixed(1)}%`).join(' · '));
  }
  const c = compare(rs); if (c) console.log('\n' + c);
  if (cmd === 'sweep') { console.log('\nper level vs targets (first combo):'); for (const a of rs.filter(a => a.key.pol === list('policy', 'heuristic')[0] && a.key.sq === list('squad', 'designed')[0] && a.key.off === 0)) console.log(`Lv${a.key.L}: ` + targets(a).split('\n').slice(0, 4).map(s => s.replace(/^T\d \w+\s+/, '')).join(' | ')); }
  if (E.warnings.size) console.log('engine warnings:', [...E.warnings].join('; '));
} else if (cmd === 'fight') {
  const s = +(opt.seed || 1), L = L0, mL = L + +(opt.off || 0), q = questOf(s, L), which = opt.which || 'boss';
  const foes = which === 'boss' ? q.all.at(-1) : q.all[+which - 1], ms = squadOf(s, mL, opt.squad || 'designed');
  console.log(header(L)); console.log(`squad (${opt.squad || 'designed'}, Lv ${mL}): ` + ms.map((d, i) => `${i + 1} ${d.name} [${Object.keys(d.skills).join(', ')}] ${E.equip(d).map(a => a.name).join(' / ')}`).join('\n   '));
  console.log(`foes (${q.family}, ${which === 'boss' ? 'boss fight' : 'fight ' + which}):${which === 'boss' ? '' : '\n  builder: ' + q.fights[+which - 1].line}`); foes.forEach(d => console.log('  ' + foeSheet(d)));
  const m = runFightM({ mercs: ms, foes, policy: POLICIES[opt.policy || 'heuristic'], seed: s * 7919, params, log: flags.has('log') || true });
  if (flags.has('log') || !flags.has('quiet')) console.log(m.log.join('\n'));
  console.log(`\nmetrics: ${m.result} in ${m.rounds} rounds · HP lost ${pct(m.hpLost).trim()}% · downs ${m.downs} · Death's Door ${m.dd} · stress/merc +${m.stress.toFixed(1)} · spikes ${m.spikes} · locks ${m.locks} · held ${m.held} · r1 downs ${m.r1down}`);
  if (E.warnings.size) console.log('engine warnings:', [...E.warnings].join('; '));
} else if (cmd === 'pack') {
  const r = rng(+(opt.seed || 7)); for (let i = 0; i < +(opt.n || 4); i++) { const p = buildPack(L0, qopts.budget ?? budgetFor(nM), r, { ...qopts, bodies: Array.isArray(qopts.bodies) ? qopts.bodies[0] : qopts.bodies }); console.log(`\n== ${p.line}`); p.foes.forEach(d => console.log('  ' + foeSheet(d))); }
} else if (cmd === 'skin') {
  const s = +(opt.seed || 3), p = buildPack(L0, qopts.budget ?? budgetFor(nM), rng(s), { ...qopts, kits: opt.kits || 'dealt', bodies: Array.isArray(qopts.bodies) ? qopts.bodies[0] : qopts.bodies }), ms = packMenus(p, { seed: s });
  if (flags.has('json')) console.log(JSON.stringify({ line: p.line, menus: ms }, null, 1)); else { console.log(p.line); ms.forEach(m => console.log(menuText(m))); }
} else if (cmd === 'roster') {
  for (const fam of opt.family ? [opt.family] : Object.keys(FAMILIES)) { console.log(`\n== ${fam} bestiary`); bestiary(fam, qopts).forEach(d => console.log('  ' + designSheet(d))); }
} else if (cmd === 'mash') {
  for (const fam of opt.family ? [opt.family] : Object.keys(FAMILIES)) { const t = mashTable(fam, qopts); console.log(`\n== ${fam} mash`);
    for (const g of [...t.hall, ...t.room]) console.log(`  ${g.id} w${g.weight} threat ${g.threat.toFixed(2)}: ` + g.xs.map(x => `${x.e.key}${x.star > 1 ? ' ' + x.star + '★' : ''}${x.mods?.length ? ' [' + x.mods.join('+') + ']' : ''}`).join(', ')); }
} else console.log('commands: quest | sweep | fight | pack | table | skin | roster | mash   (see the header of lab.mjs);  boss mechanics: ' + MECHS.join(', '));
