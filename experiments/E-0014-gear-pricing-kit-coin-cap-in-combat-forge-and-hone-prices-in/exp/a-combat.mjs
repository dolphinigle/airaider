// E-0014 part A: kits in combat. The kit coin cap (gear.mjs capOf), kit lag, and mods, on E-0013 A's quests.
// Sim: exp/sim/ = a copy of E-0012's sim (imports re-pointed) with the gear hook points of patch-engine.py; E-0012 untouched.
// Quests: E-0013 A's L4 shape (4 mercs, F C F C F F B: 3 halls, a room, a crew boss) with its builder wrapper, check node and seeds, copied here
//   (a-stars.mjs imports the E-0012 modules, so it is copied rather than imported). Star → m: 3★ 0.90, 5★ 1.09 (E-0013 A recommendation).
//   M3 (3 mercs, hall hall room, 3★ 1.45 / 5★ 1.75) is available as shape=M3.
//   node exp/a-combat.mjs grid  [n=2000] [seed0=100000] [lvls=3,6,9] [stars=3,5]      lag + mods + typical tables (cells cached in raw/a-cache/)
//   node exp/a-combat.mjs screen [n=1500] [seed0=300000] [L=6] [star=3]               each mod alone on every merc it fits
//   node exp/a-combat.mjs cell '{json}'                                                one cell → JSON (child)
// Cell: { shape, L, star, n, seed0, pol, lag: number | 'none', one: d | undefined (one random merc lags d, the rest on-level), mods: count, modId }
// Kits: kit level K = max(1, L − lag); lag 'none' = no cap at all (the E-0012/E-0013 sim). Mods: per merc, rollMods() from rng(s·7777 + i·131 + L)
//   gives an ordered 4-draw list; a cell with c mods takes the first c, so cells are paired (same squad, same quests, same fight rng, nested mods).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { withParams } from './sim/params.mjs';
import * as E from './sim/engine.mjs';
import { POLICIES } from './sim/policy.mjs';
import { squad, teamScore } from './sim/mercs.mjs';
import { K, setK, buildPack, buildBoss, budgetFor, rng, FAMILIES } from './sim/enemies.mjs';
import { runFightM, ci, mean } from './sim/metrics.mjs';
import { kitUnit, rollMods, MODS, profile as profileOf } from './gear.mjs';

const SELF = fileURLToPath(import.meta.url), RAW = path.join(path.dirname(SELF), '..', 'raw'), CACHE = path.join(RAW, 'a-cache');
const args = process.argv.slice(2), cmd = args[0] || 'grid';
const opt = Object.fromEntries(args.filter(a => a.includes('=') && !a.startsWith('{')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));

// ---------- E-0013 A quests (copied)
const SHAPES = {
  M3: { k: 3, base: 4 * (3 / 4) ** 1.2, nodes: ['hall', 'C', 'hall', 'C', 'room'], m: { 3: 1.45, 5: 1.75 } },
  L4: { k: 4, base: 4, nodes: ['hall', 'C', 'hall', 'C', 'hall', 'room', 'boss'], m: { 3: 0.9, 5: 1.09 } },
};
const KIND = { hall: { mult: 0.85, tries: [3, 'free', 2, 1] }, room: { mult: 1, tries: ['free', 4, 3, 2] } };
const QOPTS = { kits: 'fixed', packs: 'rules', stars: 1, roster: 'bestiary', rosterN: 6 };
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
function questOf(shape, L, m, s) {
  const S = SHAPES[shape], r = rng(s * 1009 + L * 13), family = Object.keys(FAMILIES)[Math.floor(r() * 5)], recent = [], fights = [];
  for (const kind of S.nodes) {
    if (kind === 'C') continue;
    if (kind === 'boss') { fights.push({ kind, foes: boss(L, m, r, family).foes }); continue; }
    const B = S.base * KIND[kind].mult * m, p = pack(L, kind, B, r, family, recent, S.k); recent.push(p.sig);
    fights.push({ kind, foes: p.foes });
  }
  return { family, fights };
}
function squadOf(s, L, k) {
  const four = squad(s, L, 'designed'); if (k >= 4) return four;
  let best = four, bv = -Infinity; const go = (pre, rest) => { if (pre.length === k) { const v = teamScore(pre); if (v > bv) { bv = v; best = pre; } return; } rest.forEach((d, i) => go([...pre, d], rest.filter((_, j) => j !== i))); }; go([], four);
  return best;
}

// ---------- one quest with kits
function kitsFor(c, s, defs, params) {
  const one = c.one != null ? Math.floor(rng(s * 4241 + 9)() * defs.length) : -1;
  return defs.map((d, i) => {
    const lag = i === one ? c.one : c.lag ?? 0, Kk = lag === 'none' ? Infinity : Math.max(1, c.L - lag);
    let mods = [], skillName = null;
    if (c.mods || c.modId != null) {
      const u0 = E.mercUnit(d, params), roll = rollMods(u0, rng(s * 7777 + i * 131 + c.L));
      skillName = roll.skillName;
      if (c.modId != null) { const m = MODS[c.modId], pr = profileOf(u0); mods = m.fit(pr) && !(m.skill && !pr.skills.length) ? [m] : []; }
      else mods = roll.mods.slice(0, c.mods);
    }
    return kitUnit(d, { K: Kk, mods, skillName }, params);
  });
}
const hpMean = us => mean(us.map(u => u.hp / u.maxHp));
function runQuest(c, s) {
  const S = SHAPES[c.shape], params = withParams(c.P || {}), m = S.m[c.star], q = questOf(c.shape, c.L, m, s);
  const units = kitsFor(c, s, squadOf(s, c.L, S.k), params), downs = units.map(() => 0), cr = rng(s * 104729 + 5), pol = POLICIES[c.pol || 'heuristic'];
  let fi = 0, out = 'win', ret = null; const fx = [];
  for (const node of S.nodes) {
    if (node === 'C') { if (cr() < 0.5) { const u = units[Math.floor(cr() * units.length)]; u.hp = Math.max(1, u.hp - Math.round(0.1 * u.maxHp)); } continue; }
    if (fi > 0 && !ret && (downs.some(x => x > 0) || hpMean(units) < 0.35)) ret = { reached: fi };
    const fight = q.fights[fi], r = runFightM({ mercs: units, foes: fight.foes, policy: pol, seed: s * 7919 + fi, params });
    for (const e of r.f.ev) if (e.t === 'down') { const i = units.indexOf(r.f.units[e.id]); if (i >= 0) downs[i]++; }
    fx.push({ kind: fight.kind, win: r.win, hpLost: r.hpLost, rounds: r.rounds });
    fi++; if (!r.win) { out = 'wipe'; break; } E.betweenFights(units, params);
  }
  return { out, downs, stress: mean(units.map(u => u.stress)), ret, fx };
}
export function runCell(c) {
  const qs = []; for (let s = c.seed0 + 1; s <= c.seed0 + c.n; s++) qs.push(runQuest(c, s));
  const n = qs.length, reg = qs.flatMap(q => q.fx.filter(x => x.kind !== 'boss')), bos = qs.flatMap(q => q.fx.filter(x => x.kind === 'boss'));
  return { c, n, wins: qs.map(q => +(q.out === 'win')).join(''), win: mean(qs.map(q => +(q.out === 'win'))), downs: mean(qs.map(q => mean(q.downs))), stress: mean(qs.map(q => q.stress)),
    rWin: mean(qs.map(q => +(q.out === 'win' && !q.ret))), regWin: mean(reg.map(x => +x.win)), regHp: mean(reg.map(x => x.hpLost)), rounds: mean(reg.map(x => x.rounds)),
    bossWin: bos.length ? mean(bos.map(x => +x.win)) : NaN, flips: E.GSTAT.flips, capped: E.GSTAT.capped / Math.max(1, E.GSTAT.flips), lostPer: E.GSTAT.lost / Math.max(1, E.GSTAT.capped) };
}

// ---------- cells in child processes, cached by cell JSON
const keyOf = c => crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 16);
function runCells(cells, par = 4) {
  fs.mkdirSync(CACHE, { recursive: true });
  const res = new Array(cells.length); let next = 0, done = 0; const t0 = Date.now();
  return new Promise(ok => {
    if (!cells.length) ok(res);
    const go = () => {
      if (next >= cells.length) return;
      const i = next++, c = cells[i], f = path.join(CACHE, keyOf(c) + '.json');
      if (fs.existsSync(f)) { res[i] = JSON.parse(fs.readFileSync(f, 'utf8')); if (++done === cells.length) ok(res); else go(); return; }
      const p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(c)], { cwd: path.dirname(SELF) }); let out = '', err = '';
      p.stdout.on('data', d => (out += d)); p.stderr.on('data', d => (err += d));
      p.on('close', () => { try { res[i] = JSON.parse(out); fs.writeFileSync(f, out); } catch { console.error('cell failed', JSON.stringify(c), err.slice(0, 800)); res[i] = null; }
        process.stderr.write(`\r${done + 1}/${cells.length} cells, ${((Date.now() - t0) / 1000).toFixed(0)}s   `); if (++done === cells.length) { process.stderr.write('\n'); ok(res); } else go(); });
    };
    for (let j = 0; j < Math.min(par, cells.length); j++) go();
  });
}
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d));
// paired difference a − b (same quests): mean and 95% half-width, in points
const pair = (a, b) => { const n = Math.min(a.wins.length, b.wins.length), d = []; for (let i = 0; i < n; i++) d.push(+a.wins[i] - +b.wins[i]); const m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2))); return [100 * m, 196 * sd / Math.sqrt(n)]; };
const fmtD = ([m, h]) => `${m >= 0 ? '+' : ''}${m.toFixed(1)} ±${h.toFixed(1)}`;

if (cmd === 'cell') { process.stdout.write(JSON.stringify(runCell(JSON.parse(args[1])))); }
else if (cmd === 'grid') {
  const n = +(opt.n || 2000), seed0 = +(opt.seed0 ?? 100000), shape = opt.shape || 'L4', pol = opt.pol || 'heuristic';
  const lvls = String(opt.lvls || '3,6,9').split(',').map(Number), stars = String(opt.stars || '3,5').split(',').map(Number);
  const lags = String(opt.lags || 'none,-1,0,1,2,3,4').split(',').map(x => (x === 'none' ? 'none' : +x)), ones = String(opt.ones || '2,4').split(',').filter(Boolean).map(Number);
  const modsN = String(opt.modsN || '0,1,2,3,4').split(',').map(Number), TYP = { 3: 1, 6: 2, 9: 3 };
  const base = (L, star) => ({ shape, L, star, n, seed0, pol });
  const cells = [];
  for (const L of lvls) for (const star of stars) {
    for (const lag of lags) cells.push({ ...base(L, star), lag });
    for (const one of ones) cells.push({ ...base(L, star), lag: 0, one });
    for (const mods of modsN) if (mods) cells.push({ ...base(L, star), lag: 0, mods });
  }
  const rs = await runCells(cells, +(opt.par || 4)), get = (L, star, o) => rs.find(a => a && a.c.L === L && a.c.star === star && Object.entries({ lag: 0, one: undefined, mods: undefined, ...o }).every(([k, v]) => a.c[k] === v));
  console.log(`E-0014 A grid · ${shape} · ${pol} · n=${n} quests per cell · seeds ${seed0 + 1}-${seed0 + n} · cap(K) = floor(13 + 1.5K) · on-level quests (squad level = quest level)`);
  console.log(`\n### Kit lag (whole squad wears kit level L − d; 'none' = no cap). Win % (paired Δ vs d = 0, 95%) · flips capped % · coins lost per capped flip\n`);
  console.log(`| Lv | ★ | ${lags.map(l => `d=${l}`).join(' | ')} | ${ones.map(o => `one merc d=${o}`).join(' | ')} |`); console.log('|---|---|' + '---|'.repeat(lags.length + ones.length));
  for (const L of lvls) for (const star of stars) {
    const z = get(L, star, {}), cellTxt = a => (a ? `${pct(a.win, 1)} (${a === z ? '0' : fmtD(pair(a, z))}) · ${pct(a.capped)}% · ${a.capped ? a.lostPer.toFixed(1) : '-'}` : '-');
    console.log(`| ${L} | ${star} | ${lags.map(lag => cellTxt(get(L, star, { lag }))).join(' | ')} | ${ones.map(one => cellTxt(get(L, star, { one }))).join(' | ')} |`);
  }
  console.log(`\n### Mods (on-level kit, every merc c random mods by the material rule). Win % (paired Δ vs 0 mods) · downs/merc · reg HP lost %\n`);
  console.log(`| Lv | ★ | ${modsN.map(c => `${c} mods`).join(' | ')} | typical (Lv3 1, Lv6 2, Lv9 3) |`); console.log('|---|---|' + '---|'.repeat(modsN.length + 1));
  for (const L of lvls) for (const star of stars) {
    const z = get(L, star, {}), cellTxt = a => (a ? `${pct(a.win, 1)} (${a === z ? '0' : fmtD(pair(a, z))}) · ${a.downs.toFixed(2)} · ${pct(a.regHp)}` : '-');
    console.log(`| ${L} | ${star} | ${modsN.map(c => cellTxt(c ? get(L, star, { mods: c }) : z)).join(' | ')} | ${TYP[L] ? cellTxt(get(L, star, { mods: TYP[L] })) : '-'} |`);
  }
  console.log(`\n### Other columns at d = 0 (boss win when reached, regular-fight win, rounds per regular fight, stress/merc)\n`);
  for (const L of lvls) for (const star of stars) { const z = get(L, star, {}); console.log(`Lv ${L} ${star}★: boss ${pct(z.bossWin)}% · reg win ${pct(z.regWin, 1)}% · rounds ${z.rounds.toFixed(1)} · stress ${z.stress.toFixed(0)} · retreat-rule win ${pct(z.rWin)}%`); }
}
else if (cmd === 'screen') {
  const n = +(opt.n || 1500), seed0 = +(opt.seed0 ?? 300000), L = +(opt.L || 6), star = +(opt.star || 3), shape = opt.shape || 'L4', pol = opt.pol || 'heuristic';
  const base = { shape, L, star, n, seed0, pol, lag: 0 }, cells = [base, ...MODS.filter(m => m.kind !== 'none').map(m => ({ ...base, modId: m.id }))];
  const rs = await runCells(cells, +(opt.par || 4)), z = rs[0];
  console.log(`E-0014 A mod screen · ${shape} Lv ${L} ${star}★ · n=${n} · seeds ${seed0 + 1}-${seed0 + n} · each mod alone on every merc it fits (others bare), on-level kit · base win ${pct(z.win, 1)}%\n`);
  console.log('| trait | mod | kind | Δ win (95%) |'); console.log('|---|---|---|---|');
  rs.slice(1).map(a => ({ m: MODS[a.c.modId], d: pair(a, z) })).sort((a, b) => b.d[0] - a.d[0]).forEach(({ m, d }) => console.log(`| ${m.trait} | ${m.text} | ${m.kind} | ${fmtD(d)} |`));
}
else console.log('commands: grid | screen | cell (see the header)');
