// E-0017 resistance sim: which resistance cuts a stack's potency?
//   A = one Ailment % (base 10%) cuts every stack, Defense skips stacks (D-0179 as recorded)
//   B = the target's Defense % for the stack's damage type cuts its potency, same as a direct hit (designer's lean)
//   C = nothing cuts stacks (control)
// node sim.mjs            → all tables (duel matchup index at Lv 1 and Lv 5, then full fights)
// node sim.mjs n=500      → fewer fights per cell (default 2000); seed=7 to change the seed (default 17017)
const opt = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const N = +(opt.n || 2000), SEED = +(opt.seed || 17017);

// ---------- rng (mulberry32, seeded)
let s0 = SEED >>> 0;
const rand = () => { s0 = (s0 + 0x6d2b79f5) >>> 0; let t = s0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const reseed = k => { s0 = (SEED + k * 7919) >>> 0; };

// ---------- repo numbers
const HEADS = 0.5, CRIT = 0.05;   // heads chance at LUK 10; merc crit = every coin heads (D-0092)
const STR_MULT = 1.0;             // STR 10 (1% increased per point over 10; same for every kit, so it cancels in the index)
const DOT_SHARE = 0.25, COUNT = 3; // potency = ceil(25% of the actual hit × cuts), count fixed at 3 (D-0178)
const DEF_CAP = 0.9;              // Defense cap (D-0179); a 100% immunity is the rare exception
const H = { 1: 12.9, 5: 25.0 };   // foe standard HP H(L)
const COINS = { 1: 12, 5: 18 };   // attribute + skill level: Lv 1 ~12; Lv 5 assumed ~15 + 3
const MERC_HP = 30, FOE_HIT = 0.22 * MERC_HP, FOE_CRIT = 0.05, CAP_HIT = 0.4 * MERC_HP;

// ---------- families: Defense per damage type (proposal.md §6 draft; + = resist, − = weakness); IMMUNE = the rare immunity
const FAMILIES = {
  Neutral: {},
  Undead: { Fire: -0.25, Physical: 0.25 },   // + immune to Chaos ("Undead ignore Chaos", proposal §6)
  Beasts: { Fire: -0.25, Frost: 0.25 },
  Bandits: { Lightning: -0.25 },
  Cultists: { Physical: -0.25, Chaos: 0.25 },
  Constructs: { Lightning: -0.25, Physical: 0.25 },
  Spirits: { Lightning: -0.25, Physical: 0.5 },
};
// variants: base family · Armored (+50% Physical, a Guard/Armored mod) · Boss (+25% on every type, Ailment 25% under A)
const IMMUNE = { Undead: ['Chaos'] };
const VARIANTS = {
  base: d => ({ def: { ...d }, ailment: 0.1 }),
  armored: d => ({ def: { ...d, Physical: (d.Physical || 0) + 0.5 }, ailment: 0.1 }),
  boss: d => ({ def: Object.fromEntries(TYPES.map(t => [t, (d[t] || 0) + 0.25])), ailment: 0.25 }),
};
const TYPES = ['Physical', 'Fire', 'Chaos', 'Lightning', 'Frost'];
const KITS = [
  { id: 'Phys', type: 'Physical', stack: null },
  { id: 'Bleed', type: 'Physical', stack: 'Bleed' },
  { id: 'Burn', type: 'Fire', stack: 'Burn' },
  { id: 'Poison', type: 'Chaos', stack: 'Poison' },
  { id: 'Shock', type: 'Lightning', stack: 'Shocked' },
  { id: 'Chill', type: 'Frost', stack: 'Chilled' },
];
const DOTS = ['Bleed', 'Burn', 'Poison'];

// ---------- rules
const defOf = (foe, type) => foe.def[type] || 0;
const directMult = (foe, type) => foe.immune.includes(type) ? 0 : 1 - Math.min(DEF_CAP, defOf(foe, type));
const stackMult = (design, foe, type) => design === 'A' ? 1 - foe.ailment : design === 'B' ? directMult(foe, type) : 1;
function flip(coins) { if (rand() < CRIT) return coins; let h = 0; for (let i = 0; i < coins; i++) if (rand() < HEADS) h++; return h; }
// one merc hit: Shocked bonus first, then the direct hit, then the new stack (always lands; 0 heads = no stack)
function mercHit(design, kit, foe, coins) {
  const raw = flip(coins) * STR_MULT;          // power 1.0
  let dmg = raw > 0 ? Math.ceil(raw * directMult(foe, kit.type)) : 0, bonus = 0;
  const sh = foe.st.Shocked; if (sh) { bonus = sh.pot; if (--sh.n <= 0) delete foe.st.Shocked; }
  let pot = 0;
  if (kit.stack && raw > 0) { const m = stackMult(design, foe, kit.type); pot = m > 0 ? Math.ceil(DOT_SHARE * raw * m) : 0; if (pot > 0) addStack(foe, kit.stack, pot, COUNT); }
  return { dmg, bonus, pot };
}
// proposal §1 stacking: a new application adds its potency and raises the count to at least its own
function addStack(foe, k, pot, n) { const s = foe.st[k]; if (s) { s.pot += pot; s.n = Math.max(s.n, n); } else foe.st[k] = { pot, n }; }
// turn-start ticks (D-0170): DoTs deal potency, count −1; Chilled loses a count per turn
function ticks(foe) {
  let d = 0;
  for (const k of DOTS) { const s = foe.st[k]; if (!s) continue; d += s.pot; if (--s.n <= 0) delete foe.st[k]; }
  return d;
}

// ---------- 1) duel: one merc, its kit every round, 4 rounds, vs an endless dummy; merc acts, then the foe's turn starts (ticks)
// effective damage per action = (direct + Shocked bonus + DoT ticks inside the 4 rounds) / 4; Chill = mean speed coins removed at the foe's turn
function duel(design, kit, foeT, lvl, reps) {
  let dmg = 0, chill = 0;
  for (let r = 0; r < reps; r++) {
    const foe = { ...foeT, st: {} };
    for (let round = 0; round < 4; round++) {
      const h = mercHit(design, kit, foe, COINS[lvl]); dmg += h.dmg + h.bonus;
      dmg += ticks(foe);
      const c = foe.st.Chilled; if (c) { chill += c.pot; if (--c.n <= 0) delete foe.st.Chilled; }
    }
  }
  return { dpa: dmg / reps / 4, chill: chill / reps / 4 };
}

// ---------- 2) full fight: 4 mercs of ONE kit vs a 4-foe pack (or boss + escort), Lv 1
const PACK = [{ role: 'Guard', size: 1.9, speed: 3 }, { role: 'Bruiser', size: 1.7, speed: 4 }, { role: 'Striker', size: 0.7, speed: 4 }, { role: 'Skirmisher', size: 0.6, speed: 6 }];
function makeFoes(foeT, variant) {
  if (variant === 'boss') return [
    { ...foeT, name: 'Boss', hp: Math.round(1.5 * 4 * H[1]), speed: 4, actions: 2, hitMult: 0.8, st: {} },
    { ...fam(foeT.famName, 'base'), name: 'Escort', hp: Math.round(0.6 * H[1]), speed: 6, actions: 1, hitMult: 1, st: {} }];
  // armored pack: only the front two (Guard, Bruiser) carry the +50% Physical mod
  return PACK.map((p, i) => ({ ...(variant === 'armored' && i > 1 ? fam(foeT.famName, 'base') : foeT), name: p.role, hp: Math.round(p.size * H[1]), speed: p.speed, actions: 1, hitMult: 1, st: {} }));
}
const pendingDot = f => DOTS.reduce((a, k) => a + (f.st[k] ? f.st[k].pot * f.st[k].n : 0), 0);
function killed(foes, i) {   // Burn jumps to the unit behind (proposal §3)
  const b = foes[i].st.Burn; foes[i].st = {};
  if (b) { const nx = foes.slice(i + 1).find(f => f.hp > 0); if (nx) addStack(nx, 'Burn', b.pot, b.n); }
}
function fight(design, kit, foeT, variant) {
  const mercs = Array.from({ length: 4 }, () => ({ hp: MERC_HP })), foes = makeFoes(foeT, variant);
  for (let round = 1; round <= 20; round++) {
    const order = [];
    mercs.forEach((m, i) => m.hp > 0 && order.push({ m: i, s: flip(10) + rand() }));
    foes.forEach((f, i) => { if (f.hp <= 0) return; const cs = f.st.Chilled ? f.st.Chilled.pot : 0; for (let a = 0; a < f.actions; a++) order.push({ f: i, a, s: f.speed - cs - 3 * a + rand() }); });
    order.sort((x, y) => y.s - x.s);
    for (const o of order) {
      if (o.m != null) {
        const m = mercs[o.m]; if (m.hp <= 0) continue;
        const live = foes.filter(f => f.hp > 0); if (!live.length) break;
        // DoT-aware focus fire: the foe closest to death counting pending DoT; skip foes the DoT will finish if others remain
        const eff = f => f.hp - pendingDot(f), alive = live.filter(f => eff(f) > 0), t = (alive.length ? alive : live).sort((a, b) => eff(a) - eff(b))[0];
        const h = mercHit(design, kit, t, COINS[1]); t.hp -= h.dmg + h.bonus;
        if (t.hp <= 0) killed(foes, foes.indexOf(t));
      } else {
        const f = foes[o.f]; if (f.hp <= 0) continue;
        if (o.a === 0) {   // turn start, once a round: ticks, Chilled count
          f.hp -= ticks(f); if (f.hp <= 0) killed(foes, o.f);
          const c = f.st.Chilled; if (c && --c.n <= 0) delete f.st.Chilled;
        }
        const live = mercs.filter(m => m.hp > 0);
        if (f.hp > 0 && live.length) {
          const t = live[Math.floor(rand() * live.length)];
          t.hp -= Math.min(CAP_HIT, Math.ceil(FOE_HIT * f.hitMult * (rand() < FOE_CRIT ? 1.5 : 1)));
        }
      }
      if (foes.every(f => f.hp <= 0)) return { win: 1, rounds: round, hp: mercs.reduce((a, m) => a + Math.max(0, m.hp), 0) / (4 * MERC_HP) };
      if (mercs.every(m => m.hp <= 0)) return { win: 0, rounds: round, hp: 0 };
    }
  }
  return { win: 0, rounds: 20, hp: 0 };
}

// ---------- output
const fam = (name, variant) => ({ ...VARIANTS[variant](FAMILIES[name]), immune: IMMUNE[name] || [], fam: FAMILIES[name], famName: name });
const pct = x => (x * 100).toFixed(0).padStart(4);
const pad = (s, n) => String(s).padEnd(n);
const head = cols => console.log(pad('family', 11) + cols.map(c => pad(c, 7)).join('') + '  best/worst  spread  dead(<70%)');

function duelTables(lvl, reps) {
  console.log(`\n## 1-2. Duel matchup index, Lv ${lvl} (${COINS[lvl]} coins): kit dmg per action vs family ÷ same kit vs a Neutral foe (same design, base variant). ${reps} reps/cell.`);
  console.log('Index 100 = the kit does what it does on a neutral foe. Chill = direct damage only (its speed cut is listed separately).');
  for (const variant of ['base', 'armored', 'boss']) for (const design of ['A', 'B', 'C']) {
    reseed(lvl * 1000 + design.charCodeAt(0));
    const par = Object.fromEntries(KITS.map(k => [k.id, duel(design, k, fam('Neutral', 'base'), lvl, reps)]));
    console.log(`\n### ${variant} · design ${design}   (neutral dmg/action: ${KITS.map(k => k.id + ' ' + par[k.id].dpa.toFixed(2)).join(', ')}; neutral Chill −${par.Chill.chill.toFixed(2)} speed)`);
    head(KITS.map(k => k.id).concat(['ChillSpd']));
    for (const name of Object.keys(FAMILIES).filter(n => n !== 'Neutral' || variant !== 'base')) {
      const r = KITS.map(k => duel(design, k, fam(name, variant), lvl, reps)), idx = r.map((x, i) => x.dpa / par[KITS[i].id].dpa);
      const best = Math.max(...idx), worst = Math.min(...idx), bi = idx.indexOf(best), wi = idx.indexOf(worst);
      const dead = KITS.filter((k, i) => idx[i] < 0.7).map(k => k.id).join(',') || '-';
      console.log(pad(name, 11) + idx.map(x => pad(pct(x), 7)).join('') + pad(pct(r[5].chill / par.Chill.chill), 7) + `  ${KITS[bi].id}/${KITS[wi].id}`.padEnd(14) + pad((best - worst).toFixed(2), 8) + dead);
    }
  }
}

function fightTables() {
  console.log(`\n## 3. Full fights, Lv 1: 4 mercs of ONE kit vs the pack (Guard, Bruiser, Striker, Skirmisher) or Boss (1.5 packs, 2 actions) + escort. N=${N} per cell, seed ${SEED}.`);
  console.log('Cell = squad HP left % (losses count 0) / mean rounds; a win % is added when below 100.');
  for (const variant of ['base', 'armored', 'boss']) for (const design of ['A', 'B', 'C']) {
    console.log(`\n### ${variant} · design ${design}`);
    console.log(pad('family', 11) + KITS.map(k => pad(k.id, 15)).join('') + ' best-worst HP');
    for (const name of Object.keys(FAMILIES)) {
      const cells = KITS.map((k, ki) => {
        reseed(variant.length * 100000 + design.charCodeAt(0) * 1000 + ki * 37 + name.length);
        let w = 0, hp = 0, rd = 0;
        for (let i = 0; i < N; i++) { const r = fight(design, k, fam(name, variant), variant); w += r.win; hp += r.hp; rd += r.rounds; }
        return { w: w / N, hp: hp / N, rd: rd / N };
      });
      const hps = cells.map(c => c.hp);
      console.log(pad(name, 11) + cells.map(c => pad(`${pct(c.hp).trim()}/${c.rd.toFixed(1)}${c.w < 0.995 ? ' w' + pct(c.w).trim() : ''}`, 15)).join('') + ' ' + pct(Math.max(...hps) - Math.min(...hps)));
    }
  }
}

console.log(`E-0017 resistance sim · seed ${SEED} · A = Ailment 10% cuts stacks · B = Defense by type cuts stacks · C = nothing cuts stacks`);
duelTables(1, 10000);
duelTables(5, 10000);
fightTables();
