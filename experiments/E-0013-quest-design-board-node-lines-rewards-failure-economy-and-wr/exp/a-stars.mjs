// E-0013 part A: what a quest's STARS do to its threat budget. Imports the E-0012 sim unchanged (defaults = the decided round-3 rules + the decided
// DD-aligned math of D-0115; see a-stars.md on why lab.mjs's `math=dd` preset is NOT used). Owns no rules; edits no E-0012 file.
//   node exp/a-stars.mjs sweep [n=600] [seed0=20000] [lvls=1,5,10] [ms=0.7,...] [shapes=S1,S2,M3,L4] [pol=heuristic]   the grid (cells cached in raw/a-cache/)
//   node exp/a-stars.mjs map map='S1:1,S2:1,...' [stars=3] [offs=0,-1,-2] [n=600] [seed0=40000] [pol=heuristic]    one m per shape (a star's row)
//   node exp/a-stars.mjs cell '{json}'                                                                                  one cell → JSON on stdout (child)
// Shapes (squad size sets length; F = fight, C = check node; ??? is treated as a check):
//   S1 1 merc   F C F            fights: solo, solo                 base budget budgetFor(1) = 0.5 (D-0119: a squad of 1 faces 1 foe)
//   S2 2 mercs  F C F            fights: hall, hall                 base 1.25 × budgetFor(2) = 1.77 (D-0119)
//   M3 3 mercs  F C F C F        fights: hall, hall, room           base 4·(3/4)^1.2 = 2.83 (q2-verify 4c's fit; it is ×1.25 of Lanchester at k = 2)
//   L4 4 mercs  F C F C F F B    fights: hall, hall, hall, room, crew boss   base 4
//   hall = 0.85 × base, 3 bodies · room = 1.0 × base, free fill (4 ranks) · solo = 1 body. m multiplies every fight's budget.
// Builder wrapper (local rule, spelled out): each fight kind lists shapes in order (solo [1]; hall [3, free, 2, 1]; room [free, 4, 3, 2]); the first whose
//   threat lands in [0.9, 1.09] × budget is used, else the one closest to the budget (over-spend weighs 3×, as composePack). So when bodies run out (a full
//   4-rank room) a fixed body count lets STARS spend the rest (D-0116: stars are paid from the budget); a hall that can't buy 3 bodies falls back to free fill.
// Boss (L4): the D-0117 frame + crew rule. m on a boss: boss HP × √m and boss damage × √m (threat ∝ HP × damage), escort budget × m (crew HP pays it).
// Check node: 50% pass; 50% fail = one random merc loses 10% of max HP (never below 1). After the 15% breather (engine.betweenFights) of the fight before it.
// Retreat variant (computed on the same runs, exact because play is identical up to the decision): before each fight after the first, retreat if any merc
//   has been downed this quest or the squad's mean HP share < 35%.
// Cell flags for probes: noCheck (check nodes skipped), noBoss (L4 without its boss).
// Seeds: quest s = seed0+1 … seed0+n; quest rng s·1009 + L·13 (as lab.mjs), squad seed s, fight rng s·7919 + i, check rng s·104729 + 5. Paired across m.
// Squads: the designed squad (best 4 of 12) at quest level + off; for k < 4 the best ordered k-subset by teamScore (q2-encounters' kSquad).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const SIM = '../../E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/sim/';
const { withParams } = await import(SIM + 'params.mjs');
const E = await import(SIM + 'engine.mjs');
const { POLICIES } = await import(SIM + 'policy.mjs');
const { squad, teamScore } = await import(SIM + 'mercs.mjs');
const { K, setK, buildPack, buildBoss, budgetFor, rng, FAMILIES } = await import(SIM + 'enemies.mjs');
const { runFightM, ci, mean } = await import(SIM + 'metrics.mjs');

const SELF = fileURLToPath(import.meta.url), RAW = path.join(path.dirname(SELF), '..', 'raw'), CACHE = path.join(RAW, 'a-cache');
const args = process.argv.slice(2), cmd = args[0] || 'sweep';
const opt = Object.fromEntries(args.filter(a => a.includes('=') && !a.startsWith('{')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));

export const SHAPES = {
  S1: { k: 1, base: budgetFor(1), nodes: ['solo', 'C', 'solo'] },
  S2: { k: 2, base: 1.25 * budgetFor(2), nodes: ['hall', 'C', 'hall'] },
  M3: { k: 3, base: 4 * (3 / 4) ** 1.2, nodes: ['hall', 'C', 'hall', 'C', 'room'] },
  L4: { k: 4, base: 4, nodes: ['hall', 'C', 'hall', 'C', 'hall', 'room', 'boss'] },
};
const KIND = { solo: { mult: 1, tries: [1] }, hall: { mult: 0.85, tries: [3, 'free', 2, 1] }, room: { mult: 1, tries: ['free', 4, 3, 2] } };
const QOPTS = { kits: 'fixed', packs: 'rules', stars: 1, roster: 'bestiary', rosterN: 6 };   // D-0119: fixed core roster of ~6 per family, 1 family, memory 2

function pack(L, kind, B, r, family, recent, mercs) {
  let best = null, bestErr = Infinity;
  for (const bodies of KIND[kind].tries) {
    const p = buildPack(L, B, rng(Math.floor(r() * 2 ** 31)), { ...QOPTS, family, bodies, mercs, avoid: recent.slice(-2) }), fill = p.threat / B;
    if (fill >= 0.9 && fill <= 1.09) return p;
    const err = fill > 1.09 ? 3 * (fill - 1) : 0.9 - fill; if (err < bestErr) { best = p; bestErr = err; }
  }
  return best;
}
function boss(L, m, r, family) {
  const k0 = { bossHp: K.bossHp, bossDmg: K.bossDmg, escort: K.escort };
  setK({ bossHp: k0.bossHp * Math.sqrt(m), bossDmg: k0.bossDmg * Math.sqrt(m), escort: k0.escort * m });
  try { return buildBoss(L, 'crew', { ...QOPTS, family, r, mercs: 4 }); } finally { setK(k0); }
}
export function questOf(shape, L, m, s) {
  const S = SHAPES[shape], r = rng(s * 1009 + L * 13), family = Object.keys(FAMILIES)[Math.floor(r() * 5)], recent = [], fights = [];
  for (const kind of S.nodes) {
    if (kind === 'C') continue;
    if (kind === 'boss') { const b = boss(L, m, r, family); fights.push({ kind, foes: b.foes, threat: NaN, budget: NaN, stars: [] }); continue; }
    const B = S.base * KIND[kind].mult * m, p = pack(L, kind, B, r, family, recent, S.k); recent.push(p.sig);
    fights.push({ kind, foes: p.foes, threat: p.threat, budget: B, bodies: p.bodies, stars: p.foes.map(d => d.star || 1), mods: p.foes.reduce((t, d) => t + (d.modNames?.length || 0), 0) });
  }
  return { family, fights };
}
const sqCache = new Map();
function squadOf(s, L, k) {
  const key = `${s}|${L}|${k}`; if (sqCache.has(key)) return sqCache.get(key);
  const four = squad(s, L, 'designed'); let best = four;
  if (k < 4) { let bv = -Infinity; const go = (pre, rest) => { if (pre.length === k) { const v = teamScore(pre); if (v > bv) { bv = v; best = pre; } return; } rest.forEach((d, i) => go([...pre, d], rest.filter((_, j) => j !== i))); }; go([], four); }
  sqCache.set(key, best); return best;
}
const hpMean = us => mean(us.map(u => u.hp / u.maxHp));
// one quest → { out: 'win'|'wipe', reached, downs[], stress, ret: null | { reached, downs[], stress } , fight stats }
export function runQuest(c, s) {
  const S = SHAPES[c.shape], params = withParams(c.P || {}), q = questOf(c.shape, c.L, c.m, s), mL = c.L + (c.off || 0);
  const units = squadOf(s, mL, S.k).map(d => E.mercUnit(d, params)), downs = units.map(() => 0), cr = rng(s * 104729 + 5), pol = POLICIES[c.pol || 'heuristic'];
  let fi = 0, out = 'win', ret = null; const fx = [];
  for (const node of S.nodes.filter(x => !(c.noBoss && x === 'boss'))) {
    if (node === 'C') { if (c.noCheck) continue; if (cr() < 0.5) { const u = units[Math.floor(cr() * units.length)]; u.hp = Math.max(1, u.hp - Math.round(0.1 * u.maxHp)); } continue; }
    if (fi > 0 && !ret && (downs.some(x => x > 0) || hpMean(units) < 0.35)) ret = { reached: fi, downs: [...downs], stress: mean(units.map(u => u.stress)) };
    const fight = q.fights[fi], hp0 = units.reduce((t, u) => t + u.hp, 0) / units.reduce((t, u) => t + u.maxHp, 0);
    const m = runFightM({ mercs: units, foes: fight.foes, policy: pol, seed: s * 7919 + fi, params });
    for (const e of m.f.ev) if (e.t === 'down') { const i = units.indexOf(m.f.units[e.id]); if (i >= 0) downs[i]++; else { const j = units.findIndex(u => u.name === m.f.units[e.id].name); if (j >= 0) downs[j]++; } }
    fx.push({ kind: fight.kind, win: m.win, rounds: m.rounds, hpLost: m.hpLost, hp0, fill: fight.threat / fight.budget, stars: fight.stars, mods: fight.mods, bodies: fight.bodies });
    fi++; if (!m.win) { out = 'wipe'; break; } E.betweenFights(units, params);
  }
  return { out, reached: fi, downs, stress: mean(units.map(u => u.stress)), ret, fx };
}
export function runCell(c) {
  const qs = []; for (let s = c.seed0 + 1; s <= c.seed0 + c.n; s++) qs.push(runQuest(c, s));
  return agg(c, qs);
}
function agg(c, qs) {
  const n = qs.length, k = SHAPES[c.shape].k, rate = p => qs.filter(p).length / n;
  const dpm = q => mean(q.downs), any = q => q.downs.filter(x => x > 0).length / k;
  const rq = qs.map(q => (q.ret ? { out: 'retreat', downs: q.ret.downs, stress: q.ret.stress, reached: q.ret.reached } : q));
  const reg = qs.flatMap(q => q.fx.filter(x => x.kind !== 'boss')), bos = qs.flatMap(q => q.fx.filter(x => x.kind === 'boss'));
  const stars = reg.flatMap(x => x.stars);
  return { c, n, win: rate(q => q.out === 'win'), wipe: rate(q => q.out === 'wipe'), downs: mean(qs.map(dpm)), anyDown: mean(qs.map(any)), stress: mean(qs.map(q => q.stress)), reached: mean(qs.map(q => q.reached)),
    rWin: rq.filter(q => q.out === 'win').length / n, rWipe: rq.filter(q => q.out === 'wipe').length / n, rRet: rq.filter(q => q.out === 'retreat').length / n,
    rDowns: mean(rq.map(dpm)), rAny: mean(rq.map(any)), rStress: mean(rq.map(q => q.stress)), rReached: mean(rq.map(q => q.reached)),
    fill: mean(reg.map(x => x.fill)), star: mean(stars), star3: stars.filter(x => x >= 3).length / Math.max(1, stars.length), mods: mean(reg.map(x => x.mods / Math.max(1, x.stars.length))),
    bodies: mean(reg.map(x => x.bodies)), regWin: mean(reg.map(x => +x.win)), regHp: mean(reg.map(x => x.hpLost)), regRounds: mean(reg.map(x => x.rounds)),
    bossN: bos.length, bossWin: bos.length ? mean(bos.map(x => +x.win)) : NaN, bossRounds: bos.length ? mean(bos.map(x => x.rounds)) : NaN, bossHp0: bos.length ? mean(bos.map(x => x.hp0)) : NaN };
}

// ---------- cells in child processes (4 at a time), cached by cell JSON
const keyOf = c => crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 16);
function runCells(cells, par = 4) {
  fs.mkdirSync(CACHE, { recursive: true });
  const res = new Array(cells.length); let next = 0, done = 0; const t0 = Date.now();
  return new Promise(ok => {
    const go = () => {
      if (next >= cells.length) { if (done === cells.length) ok(res); return; }
      const i = next++, c = cells[i], f = path.join(CACHE, keyOf(c) + '.json');
      if (fs.existsSync(f)) { res[i] = JSON.parse(fs.readFileSync(f, 'utf8')); done++; go(); return; }
      const p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(c)], { cwd: path.dirname(SELF) }); let out = '', err = '';
      p.stdout.on('data', d => (out += d)); p.stderr.on('data', d => (err += d));
      p.on('close', () => { try { res[i] = JSON.parse(out); fs.writeFileSync(f, out); } catch { console.error('cell failed', JSON.stringify(c), err.slice(0, 500)); res[i] = null; }
        done++; process.stderr.write(`\r${done}/${cells.length} cells, ${((Date.now() - t0) / 1000).toFixed(0)}s   `); if (done === cells.length) { process.stderr.write('\n'); ok(res); } else go(); });
    };
    for (let j = 0; j < Math.min(par, cells.length); j++) go();
  });
}
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const HEAD = '| shape | Lv | m | win % (±) | wipe % | downs/merc | mercs ≥1 down % | stress/merc | fights reached | retreat: win / ret / wipe % | ret downs/merc | fill % | mean foe ★ | foes ≥3★ % | mods/foe | reg HP lost % | boss win % when reached |';
const SEP = '|' + '---|'.repeat(HEAD.split('|').length - 2);
const line = a => `| ${a.c.shape} | ${a.c.L}${a.c.off ? ' (' + a.c.off + ')' : ''} | ${a.c.m} | ${pct(a.win)} ±${pct(ci(a.win, a.n))} | ${pct(a.wipe)} | ${f2(a.downs)} | ${pct(a.anyDown)} | ${a.stress.toFixed(0)} | ${f2(a.reached)} | ${pct(a.rWin)} / ${pct(a.rRet)} / ${pct(a.rWipe)} | ${f2(a.rDowns)} | ${pct(a.fill)} | ${f2(a.star)} | ${pct(a.star3)} | ${f2(a.mods)} | ${pct(a.regHp)} | ${a.bossN ? pct(a.bossWin) : '-'} |`;

if (cmd === 'cell') { const c = JSON.parse(args[1]); process.stdout.write(JSON.stringify(runCell(c))); }
else if (cmd === 'sweep') {
  const n = +(opt.n || 600), seed0 = +(opt.seed0 ?? 20000), pol = opt.pol || 'heuristic';
  const lvls = String(opt.lvls || '1,5,10').split(',').map(Number), ms = String(opt.ms || '0.7,0.8,0.9,1,1.1,1.2,1.35,1.5').split(',').map(Number), shapes = String(opt.shapes || 'S1,S2,M3,L4').split(',');
  const cells = []; for (const shape of shapes) for (const L of lvls) for (const m of ms) cells.push({ shape, L, m, n, seed0, pol });
  const rs = await runCells(cells, +(opt.par || 4));
  console.log(`E-0013 A sweep · policy ${pol} · n=${n} quests per cell · seeds ${seed0 + 1}-${seed0 + n} · on-level squads`);
  for (const shape of shapes) { console.log(`\n### ${shape}\n\n${HEAD}\n${SEP}`); for (const a of rs.filter(a => a && a.c.shape === shape)) console.log(line(a)); }
}
else if (cmd === 'map') {   // one m per shape: map='S1:1,S2:1.1,M3:1,L4:0.9' at offs and levels
  const n = +(opt.n || 600), seed0 = +(opt.seed0 ?? 40000), pol = opt.pol || 'heuristic', lvls = String(opt.lvls || '1,5,10').split(',').map(Number), offs = String(opt.offs || '0').split(',').map(Number);
  const map = String(opt.map).split(';').map(x => x.split(',').map(y => y.split(':')));   // 'S1:1,S2:1;S1:1.2,...' = several star rows
  const cells = []; for (const row of map) for (const [shape, m] of row) for (const L of lvls) for (const off of offs) if (L + off >= 1) cells.push({ shape, L, m: +m, n, seed0, pol, ...(off ? { off } : {}) });
  const rs = await runCells(cells, +(opt.par || 4));
  console.log(`E-0013 A map · policy ${pol} · n=${n} · seeds ${seed0 + 1}-${seed0 + n} · ${opt.map}`); console.log(`\n${HEAD}\n${SEP}`); for (const a of rs.filter(Boolean)) console.log(line(a));
}
else if (cmd === 'compact') {   // compact tables from cached cells: win% at each level, the rest at Lv 5 (same options as sweep/map; runs missing cells)
  const n = +(opt.n || 1000), seed0 = +(opt.seed0 ?? 20000), pol = opt.pol || 'heuristic', lvls = [1, 5, 10];
  const rows = opt.map ? String(opt.map).split(';').map((r, i) => r.split(',').map(y => { const [s, m] = y.split(':'); return { shape: s, m: +m, star: i + 1 }; })).flat()
    : String(opt.shapes || 'S1,S2,M3,L4').split(',').flatMap(shape => String(opt.ms).split(',').map(m => ({ shape, m: +m })));
  const cells = rows.flatMap(r => lvls.map(L => ({ shape: r.shape, L, m: r.m, n, seed0, pol })));
  const rs = await runCells(cells); const get = (r, L) => rs.find(a => a && a.c.shape === r.shape && a.c.m === r.m && a.c.L === L);
  console.log(`| shape |${opt.map ? ' ★ |' : ''} m | win % Lv 1 / 5 / 10 | Lv 5: wipe % | downs/merc | mercs ≥1 down % | stress/merc | fights reached | retreat win / ret / wipe % | foe ★ mean | foes ≥3★ % | mods/foe | reg HP lost % | boss win % |`);
  console.log('|---|' + (opt.map ? '---|' : '') + '---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) { const a = get(r, 5), w = lvls.map(L => pct(get(r, L)?.win)).join(' / ');
    console.log(`| ${r.shape} |${opt.map ? ` ${r.star} |` : ''} ${r.m} | ${w} | ${pct(a.wipe)} | ${f2(a.downs)} | ${pct(a.anyDown)} | ${a.stress.toFixed(0)} | ${f2(a.reached)} | ${pct(a.rWin)} / ${pct(a.rRet)} / ${pct(a.rWipe)} | ${f2(a.star)} | ${pct(a.star3)} | ${f2(a.mods)} | ${pct(a.regHp)} | ${a.bossN ? pct(a.bossWin) : '-'} |`); }
}
else console.log('commands: sweep | map | compact | cell (see the header)');
