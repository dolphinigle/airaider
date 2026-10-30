// E-0029: v5 combat sim. D-0293 basics, D-0294 mods, D-0295 battle mods, D-0296 first abilities.
// node sim.mjs [matrix|squads|all] [seed]
const MODE = process.argv[2] || 'all', SEED = +(process.argv[3] || 1);
let s = SEED >>> 0;
const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];

// ---- tunables (all balance, not design) ----
const DT = 0.05, TMAX = 90, GCD = 1, UNIT = 10, MERC_HP = 100;
const BASE_DODGE = 0.05, FOE_DODGE = 0.05, CRIT = 0.05, CRIT_X = 2;
const FIRST_FIRE = 0.5;
let POW = 1;                       // squad Power multiplier (damage and HP), the 'levels' knob            // abilities start at half cooldown
const THORNS = 2, REGEN = 0.015, SHIELD_BACK = 3, EVASIVE_CUT = 0.75;
const TYPE_X = { weak: 1.5, res: 0.5, imm: 0 };
const TYPES = ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos'];

// ---- D-0296 first ability per skill ----
const SKILLS = {
  'Two-handed':   { name: 'Cleave',          pct: 80,  others: 50, cd: 6 },
  'Polearm':      { name: 'Sweep',           pct: 60,  all: true, cd: 5 },
  'Weapon+Shield':{ name: 'Shield Bash',     pct: 70,  weak: 0.30, cd: 5 },
  'Dual Wield':   { name: 'Flurry',          pct: 40,  cd: 2 },
  'Single Weapon':{ name: 'Lunge',           pct: 90,  sure: true, cd: 5 },
  'Unarmed':      { name: 'Jab',             pct: 40,  cd: 2, dodge: 0.15 },
  'Shooting':     { name: 'Aimed Shot',      pct: 160, sure: true, cd: 9 },
  'Throwing':     { name: 'Crippling Knife', pct: 45,  weak: 0.15, cd: 2.5 },
  'Fire':         { name: 'Fireball',        pct: 120, others: 40, cd: 8, type: 'Fire' },
  'Frost':        { name: 'Ice Lance',       pct: 220, cd: 10, type: 'Frost' },
  'Lightning':    { name: 'Chain Lightning', pct: 40,  n: 3, random: true, cd: 5, type: 'Lightning' },
  'Holy':         { name: 'Blessed Strike',  pct: 80,  strength: true, cd: 5 },
  'Dark':         { name: 'Hex',             pct: 90,  noHeal: true, cd: 5, type: 'Chaos' },
  'Animal':       { name: 'Bite',            pct: 50,  cd: 2.5 },
};
const SKILL_NAMES = Object.keys(SKILLS);

// ---- D-0294 mods and odds ----
const MODS = ['conv', 'potent', 'leech', 'keen', 'quick', 'heavy', 'charging', 'slowstart', 'guarded', 'evasive',
  'cleaving', 'focused', 'accurate', 'warded', 'wounding', 'slayer'];
const ODDS = { 1: [50, 50], 1.5: [20, 65, 15], 2: [0, 60, 35, 5], 2.5: [0, 25, 55, 20], 3: [0, 0, 55, 40, 5],
  3.5: [0, 0, 20, 60, 20], 4: [0, 0, 0, 60, 39, 1], 4.5: [0, 0, 0, 20, 77, 3], 5: [0, 0, 0, 0, 90, 10] };
const rollCount = star => { let r = rnd() * 100; const o = ODDS[star]; for (let i = 0; i < o.length; i++) { r -= o[i]; if (r < 0) return i; } return o.length - 1; };

function makeMerc(skills, mods = [], name, conv) {
  const abil = skills.map(k => ({ ...SKILLS[k], skill: k, type: SKILLS[k].type || 'Physical' }));
  const m = { name: name || skills.join('/'), skills, mods, abil, hp: MERC_HP * POW, maxHp: MERC_HP * POW };
  if (mods.includes('conv')) { // one conversion, applied per ability to a type other than its own
    m.conv = conv ? conv.map((t, i) => t === abil[i].type ? TYPES.find(x => x !== t) : t) : abil.map(a => pick(TYPES.filter(t => t !== a.type)));
  }
  return m;
}

// ---- battle mods (D-0295) ----
// fight: { n, mods:Set, type:{t,kind} }
function makeFoes(spec, H, D) {
  const foes = [];
  const add = (hp, dps, cd, boss) => foes.push({ hp, maxHp: hp, dmg: dps * cd, cd, t: cd * FIRST_FIRE, boss, shield: spec.mods.has('evasive'), shieldAt: 0, weak: 0, noHealUntil: -1, noHealTicks: 0 });
  if (spec.mods.has('boss')) { add(H * 0.6, D * 0.6, 5, true); add(H * 0.2, D * 0.2, 2.5); add(H * 0.2, D * 0.2, 2.5); }
  else { const n = spec.mods.has('swarm') ? 5 : spec.mods.has('single') ? 1 : 3; for (let i = 0; i < n; i++) add(H / n, D / n, 2.5); }
  return foes;
}

function fight(squad, spec, H, D, opts = {}) {
  const foes = makeFoes(spec, H, D), lone = foes.length === 1;
  const thorns = spec.mods.has('thorns'), regen = spec.mods.has('regen');
  const stats = { dealt: 0, thorns: 0, wasted: 0 };
  for (const m of squad) {
    m.timers = m.abil.map(a => cdOf(m, a) * FIRST_FIRE); m.gcdAt = 0; m.strength = false;
  }
  let t = 0, nextTick = 1;
  const alive = a => a.filter(x => x.hp > 0);
  while (t < TMAX) {
    t += DT;
    // mercs act
    for (const m of squad) {
      if (m.hp <= 0) continue;
      for (let i = 0; i < m.abil.length; i++) {
        m.timers[i] -= DT;
        if (m.timers[i] <= 0 && t >= m.gcdAt && alive(foes).length) {
          fire(m, i, foes, squad, spec, t, lone, stats, thorns);
          m.timers[i] = cdOf(m, m.abil[i]); m.gcdAt = t + GCD;
        }
      }
    }
    if (!alive(foes).length) return { win: true, t, stats };
    // foes act
    for (const f of foes) {
      if (f.hp <= 0) continue;
      if (f.shield === false && spec.mods.has('evasive') && t >= f.shieldAt) f.shield = true;
      f.t -= DT;
      if (f.t <= 0) {
        f.t = f.cd;
        const target = squad.find(m => m.hp > 0); if (!target) break;
        let dmg = f.dmg * (1 - f.weak); f.weak = 0;
        const dodge = BASE_DODGE + (target.mods.includes('evasive') ? 0.10 : 0) + Math.max(0, ...target.abil.map(a => a.dodge || 0));
        if (rnd() < dodge) continue;
        if (target.mods.includes('guarded')) dmg *= 0.9;
        target.hp -= dmg;
      }
    }
    if (!alive(squad).length) return { win: false, t, stats };
    if (regen && t >= nextTick) {
      nextTick += 1;
      for (const f of alive(foes)) {
        if (t < f.noHealUntil) continue;
        if (f.noHealTicks > 0) { f.noHealTicks--; continue; }
        f.hp = Math.min(f.maxHp, f.hp + f.maxHp * REGEN);
      }
    }
  }
  return { win: false, t, stats, timeout: true };
}

const cdOf = (m, a) => a.cd * (m.mods.includes('quick') ? 0.9 : 1) * (m.mods.includes('heavy') ? 1.5 : 1);

function fire(m, i, foes, squad, spec, t, lone, stats, thorns) {
  const a = m.abil[i], mods = m.mods, live = foes.filter(f => f.hp > 0);
  const main = live[0];
  const hits = new Map(); // foe -> pct (merged per foe per hit)
  const addHit = (f, p) => hits.set(f, (hits.get(f) || 0) + p);
  const list = []; // separate hits for multi-hit
  if (a.random) { for (let k = 0; k < a.n; k++) { const l = foes.filter(f => f.hp > 0); if (!l.length) break; list.push([[pick(l), a.pct]]); } }
  else {
    if (a.all) live.forEach(f => addHit(f, a.pct));
    else { addHit(main, a.pct); if (a.others) live.slice(1).forEach(f => addHit(f, a.others)); }
    list.push([...hits]);
  }
  let mult = 1;
  if (mods.includes('potent')) mult *= 1.10;
  if (mods.includes('conv')) mult *= 1.08;
  if (mods.includes('heavy')) mult *= 1.65;
  if (mods.includes('charging') && t < 10) mult *= 1.20;
  if (mods.includes('slowstart')) mult *= t < 10 ? 0.80 : 1.20;
  if (mods.includes('focused') && lone) mult *= 1.30;
  if (m.strength) { mult *= 1.15; m.strength = false; }
  const type = mods.includes('conv') ? m.conv[i] : a.type;
  const tx = spec.type && spec.type.t === type ? TYPE_X[spec.type.kind] : 1;
  const sure = a.sure || mods.includes('accurate');
  const crit = CRIT + (mods.includes('keen') ? 0.10 : 0);
  for (const group of list) {
    for (let [f, p] of group) {
      if (f.hp <= 0) continue;
      if (thorns && !mods.includes('warded')) { m.hp -= THORNS; stats.thorns += THORNS; }
      if (!sure && rnd() < FOE_DODGE) continue;
      let dmg = UNIT * POW * p / 100 * mult * tx * (f.boss && mods.includes('slayer') ? 1.3 : 1) * (rnd() < crit ? CRIT_X : 1);
      if (f.shield && !sure) { dmg *= 1 - EVASIVE_CUT; f.shield = false; f.shieldAt = t + SHIELD_BACK; }
      const done = Math.min(dmg, f.hp); stats.dealt += done; stats.wasted += dmg - done;
      f.hp -= dmg;
      if (mods.includes('leech')) m.hp = Math.min(m.maxHp, m.hp + done * 0.1);
      if (mods.includes('wounding')) f.noHealUntil = t + 3;
      if (a.noHeal) f.noHealTicks = 1;
    }
  }
  // Cleaving: 10% of the hit to every other foe (a separate splash, no extra thorns)
  if (mods.includes('cleaving') && main) for (const f of foes.filter(x => x.hp > 0 && x !== main)) {
    const dmg = UNIT * POW * a.pct / 100 * 0.10 * mult * tx; const done = Math.min(dmg, f.hp); stats.dealt += done; f.hp -= dmg;
  }
  if (a.weak && main && main.hp > 0) main.weak = Math.max(main.weak, a.weak);
  if (a.strength) { const ally = squad.find(x => x !== m && x.hp > 0) || m; ally.strength = true; }
}

// ---- quest specs ----
const Q = (label, mods = [], type) => ({ label, mods: new Set(mods), type });
const QUESTS = [
  Q('neutral'), Q('swarm', ['swarm']), Q('single', ['single']), Q('evasive', ['evasive']), Q('thorns', ['thorns']),
  Q('regen', ['regen']), Q('boss', ['boss']),
  Q('res Physical', [], { t: 'Physical', kind: 'res' }), Q('imm Physical', [], { t: 'Physical', kind: 'imm' }),
  Q('weak Fire', [], { t: 'Fire', kind: 'weak' }), Q('imm Lightning', [], { t: 'Lightning', kind: 'imm' }),
  Q('swarm+thorns', ['swarm', 'thorns']), Q('single+evasive', ['single', 'evasive']), Q('boss+regen', ['boss', 'regen']),
  Q('swarm+res Phys', ['swarm'], { t: 'Physical', kind: 'res' }),
];

// ---- A: each ability alone, vs each battle mod. Effective DPS as % of baseline (100% every 5s = 20%/s) ----
function matrix() {
  const N = 400, H = 60; // foes can't hurt (D=0): pure damage speed; thorns reported separately
  const rows = [];
  for (const k of SKILL_NAMES) {
    const row = { skill: k, ability: SKILLS[k].name };
    for (const q of QUESTS) {
      let tt = 0, th = 0, n = 0;
      for (let r = 0; r < N; r++) {
        const m = makeMerc([k]); m.hp = 1e9; m.maxHp = 1e9;
        const res = fight([m], q, H, 0);
        tt += res.win ? res.t : TMAX; th += res.stats.thorns; n++;
      }
      // eff = H / time, in % of the baseline's DPS (UNIT*1/5 per s)
      const H2 = H;
      row[q.label] = Math.round(100 * (H2 / (tt / n)) / (UNIT / 5));
      if (q.mods.has('thorns')) row[q.label + ' selfdmg/s'] = +(th / tt).toFixed(2);
    }
    rows.push(row);
  }
  return rows;
}

// ---- B: squad pick. Roster of 8, all 3-merc squads, each quest = 3 fights, HP carries over ----
function roster(n) {
  const r = [];
  for (let i = 0; i < n; i++) {
    const star = pick([2, 2.5, 3, 3, 3.5, 4]);
    const sk = [pick(SKILL_NAMES)]; let k2; do k2 = pick(SKILL_NAMES); while (k2 === sk[0]); sk.push(k2);
    const cnt = rollCount(star), mods = [];
    while (mods.length < cnt) { const md = pick(MODS); if (!mods.includes(md)) mods.push(md); }
    r.push({ skills: sk, mods, star, id: i });
  }
  return r;
}
const orderKey = m => (m.mods.includes('guarded') ? 1 : 0) + (m.mods.includes('evasive') ? 1 : 0) + (m.skills.includes('Unarmed') ? 1 : 0) + (m.skills.includes('Weapon+Shield') ? 1 : 0);
function quest(team, q, diff) {
  const squad = team.map(r => makeMerc(r.skills, r.mods, null, r.conv)).sort((a, b) => orderKey(b) - orderKey(a));
  const H = 80 * squad.length * diff, D = 1.2 * squad.length * diff;
  for (let f = 0; f < 3; f++) { if (!fight(squad, q, H, D).win) return 0; }
  return 1;
}
function combos(arr, k) { if (!k) return [[]]; if (arr.length < k) return []; const [h, ...t] = arr; return [...combos(t, k - 1).map(c => [h, ...c]), ...combos(t, k)]; }

const SKW = {}, MODC = {};
function squads(diff, rosters = +(process.env.R || 4), sims = +(process.env.S || 20)) {
  const out = [];
  for (let ri = 0; ri < rosters; ri++) {
    const R = roster(8), teams = combos(R, 3);
    const W = teams.map(tm => QUESTS.map(q => { let w = 0; for (let i = 0; i < sims; i++) w += quest(tm, q, diff); return w / sims; }));
    const avg = W.map(r => r.reduce((a, b) => a + b, 0) / r.length);
    teams.forEach((tm, ti) => { const mc = tm.reduce((a, m) => a + m.mods.length, 0); (MODC[mc] ||= []).push(avg[ti]);
      for (const sk of new Set(tm.flatMap(m => m.skills))) QUESTS.forEach((q, qi) => { const a = (SKW[sk] ||= {})[q.label] ||= [0, 0]; a[0] += W[ti][qi]; a[1]++; }); });
    const gen = avg.indexOf(Math.max(...avg));
    const per = QUESTS.map((q, qi) => {
      const col = W.map(r => r[qi]).sort((a, b) => a - b);
      const bestIdx = W.map(r => r[qi]).indexOf(col[col.length - 1]);
      return { q: q.label, best: col[col.length - 1], generalist: W[gen][qi], median: col[col.length >> 1], worst: col[0], bestTeam: bestIdx };
    });
    out.push({ roster: R.map(m => `${m.star}★ ${m.skills.join('/')} [${m.mods.join(',')}]`), generalist: teams[gen].map(m => m.id), per });
  }
  return out;
}

const fmt = rows => { const keys = Object.keys(rows[0]); return [keys.join('\t'), ...rows.map(r => keys.map(k => r[k]).join('\t'))].join('\n'); };
if (MODE === 'matrix' || MODE === 'all') console.log('## A: effective DPS, % of baseline (100% every 5s)\n' + fmt(matrix()));
// ---- C: Power. Per squad and quest, the Power multiplier needed to win 50% (bisection) ----
if (MODE === 'power') {
  const sims = +(process.env.S || 12), R = roster(8), teams = combos(R, 3);
  const win = (tm, q, p) => { POW = p; let w = 0; for (let i = 0; i < sims; i++) w += quest(tm, q, 1); POW = 1; return w / sims; };
  const need = (tm, q) => { let lo = 0.5, hi = 4; if (win(tm, q, hi) < 0.5) return 9; for (let k = 0; k < 7; k++) { const mid = (lo + hi) / 2; win(tm, q, mid) >= 0.5 ? hi = mid : lo = mid; } return hi; };
  const N = teams.map(tm => QUESTS.map(q => need(tm, q)));
  const neutralRank = N.map(r => r[0]);
  console.log('quest\tbest\tmedian\tworst\tbest/neutral-best\tcorr with neutral need');
  const corr = (a, b) => { const ma = a.reduce((x, y) => x + y) / a.length, mb = b.reduce((x, y) => x + y) / b.length; let c = 0, va = 0, vb = 0; a.forEach((x, i) => { c += (x - ma) * (b[i] - mb); va += (x - ma) ** 2; vb += (b[i] - mb) ** 2; }); return c / Math.sqrt(va * vb); };
  const nb = Math.min(...neutralRank);
  QUESTS.forEach((q, qi) => { const col = N.map(r => r[qi]), so = [...col].sort((a, b) => a - b);
    console.log([q.label, ...[so[0], so[so.length >> 1], so[so.length - 1]].map(x => x.toFixed(2)), (so[0] / nb).toFixed(2), corr(neutralRank, col).toFixed(2)].join('\t')); });
}
// ---- D: stupid optimized. Hill-climb 3 5★ mercs (2 skills, 4 mods, conversion types) per quest ----
if (MODE === 'optimize') {
  const sims = +(process.env.S || 24), IT = +(process.env.IT || 300);
  const labels = (process.env.Q || 'neutral,single,evasive,thorns,res Physical,imm Physical,swarm+thorns,single+evasive').split(',');
  const score = (tm, q, p) => { POW = p; let f = 0; for (let i = 0; i < sims; i++) { const sq = tm.map(r => makeMerc(r.skills, r.mods, null, r.conv)).sort((a, b) => orderKey(b) - orderKey(a)); const H = 80 * 3, D = 1.2 * 3; for (let k = 0; k < 3; k++) { if (!fight(sq, q, H, D).win) break; f++; } } POW = 1; return f / sims; };
  const rmerc = () => { const sk = [pick(SKILL_NAMES)]; let k2; do k2 = pick(SKILL_NAMES); while (k2 === sk[0]); sk.push(k2); const mods = []; while (mods.length < 4) { const m = pick(MODS); if (!mods.includes(m)) mods.push(m); } return { skills: sk, mods, conv: [pick(TYPES), pick(TYPES)] }; };
  const mutate = tm => { const t = tm.map(r => ({ skills: [...r.skills], mods: [...r.mods], conv: [...r.conv] })); const r = pick(t), w = rnd();
    if (w < 0.35) { const i = rnd() < 0.5 ? 0 : 1; let k; do k = pick(SKILL_NAMES); while (r.skills.includes(k)); r.skills[i] = k; }
    else if (w < 0.85) { const i = Math.floor(rnd() * 4); let m; do m = pick(MODS); while (r.mods.includes(m)); r.mods[i] = m; }
    else r.conv[rnd() < 0.5 ? 0 : 1] = pick(TYPES);
    return t; };
  const need = (tm, q) => { let lo = 0.3, hi = 4; for (let k = 0; k < 8; k++) { const mid = (lo + hi) / 2; POW = mid; let w = 0; for (let i = 0; i < 40; i++) w += quest(tm, q, 1); POW = 1; w / 40 >= 0.5 ? hi = mid : lo = mid; } return hi; };
  console.log('quest\toptimized need\tsquad');
  for (const lab of labels) { const q = QUESTS.find(x => x.label === lab);
    let tm = [rmerc(), rmerc(), rmerc()], p = 0.8, cur = score(tm, q, p);
    for (let it = 0; it < IT; it++) { if (cur > 2.85) { p *= 0.95; cur = score(tm, q, p); } const c = mutate(tm), sc = score(c, q, p); if (sc >= cur) { tm = c; cur = sc; } }
    console.log([lab, need(tm, q).toFixed(2), tm.map(r => `${r.skills.join('/')}[${r.mods.join(',')}${r.mods.includes('conv') ? '>' + r.conv.join('/') : ''}]`).join(' + ')].join('\t')); }
}
if (MODE === 'squads' || MODE === 'all') {
  for (const diff of [+(process.argv[4] || 1)]) {
    const res = squads(diff);
    console.log(`\n## B: squads, diff ${diff}`);
    const agg = {};
    for (const r of res) for (const p of r.per) { const a = agg[p.q] ||= { best: 0, gen: 0, med: 0, worst: 0, n: 0 }; a.best += p.best; a.gen += p.generalist; a.med += p.median; a.worst += p.worst; a.n++; }
    console.log('quest\tbest\tgeneralist\tmedian\tworst');
    for (const [q, a] of Object.entries(agg)) console.log([q, ...['best', 'gen', 'med', 'worst'].map(k => Math.round(100 * a[k] / a.n))].join('\t'));
    const distinct = res.map(r => new Set(r.per.map(p => p.bestTeam)).size);
    console.log('distinct best squads per roster (of 15 quests):', distinct.join(' '));
    console.log('\nwin % of squads with the skill, by quest');
    console.log(['skill', ...QUESTS.map(q => q.label)].join('\t'));
    for (const [sk, o] of Object.entries(SKW)) console.log([sk, ...QUESTS.map(q => o[q.label] ? Math.round(100 * o[q.label][0] / o[q.label][1]) : '-')].join('\t'));
    console.log('\nsquad mod total -> avg win % (n)');
    for (const k of Object.keys(MODC).sort((a, b) => a - b)) console.log(k, Math.round(100 * MODC[k].reduce((a, b) => a + b, 0) / MODC[k].length), MODC[k].length);
    console.log('sample roster:', JSON.stringify(res[0].roster, null, 0));
  }
}
