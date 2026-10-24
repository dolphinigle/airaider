// E-0014 A: kits in the combat sim. The kit coin cap, the mod pool of design/equipment.md (D-0138/D-0139/D-0143/D-0144), the material roll,
// and kitUnit(): a merc unit wearing a kit. Hook points live in sim/engine.mjs (patched copy of E-0012's, see patch-engine.py).
import { mercUnit } from './sim/engine.mjs';
import * as S from './sim/statuses.mjs';
import { WEAPON, MAGIC } from './sim/skillsets.mjs';

// ---------- the cap: kit level K caps every battle-ability flip (damage, heal, shield; riposte uses the card's capped coins)
export const CAP = { a: 13, b: 1.5 };
export const capOf = K => (K === Infinity ? Infinity : Math.floor(CAP.a + CAP.b * Math.max(1, K)));

// ---------- the merc's equipped cards, read for "fits the merc"
const isAtk = a => !!a.power && a.target?.side === 'foe';
export function profile(u) {
  const ab = u.abilities, atk = ab.filter(isAtk);
  const negOut = a => [...(a.statuses || []), ...(a.allies?.statuses || [])].some(s => S.isNeg(s.k) && s.to !== 'self') || a.special?.anyElement;
  return {
    types: new Set(atk.map(a => (a.special?.anyElement ? 'Elemental' : a.type || 'Physical'))),
    heals: ab.some(a => a.heal || a.special?.healSelf || a.allies?.heal || a.special?.cashIn?.heal),
    allyHeal: ab.some(a => (a.heal && a.target?.side === 'ally') || a.allies?.heal),
    shields: ab.some(a => a.shield || a.special?.shieldSelf || a.allies?.shield || a.special?.cashIn?.shield || a.special?.cashIn?.shieldSelf || a.special?.guardShield),
    zeroCd: atk.some(a => !a.cd), withCd: atk.some(a => a.cd), anyCd: ab.some(a => a.cd),
    multi: atk.some(a => a.target?.area && a.target.area !== 'one'),
    debuffs: ab.some(negOut),
    skills: Object.entries(u.d.skills || {}).filter(([, v]) => v.lvl > 0).map(([k]) => k),
  };
}

// ---------- the mod pool. kind: 'combat' (simulated), 'approx' (simulated with a stated simplification), 'none' (no combat effect: XP, gold, Tavern)
// fit(p) = fits the merc (default: always). g = the gear accumulator (see newGear).
const typeMod = t => ({ text: `15% increased ${t} damage`, fit: p => p.types.has(t) || (t !== 'Physical' && p.types.has('Elemental')), apply: g => g.inc.push((f, u, ab) => (ab.type === t ? 0.15 : 0)) });
export const TRAITS = {
  Heavy: [{ text: '+1 STR', attr: 'STR' }, { text: '10% increased damage', apply: g => g.inc.push(() => 0.1) }],
  Lightweight: [{ text: '+1 DEX', attr: 'DEX' }, { text: '+1 speed coin', apply: g => g.speed.push(() => 1) }],
  Arcane: [{ text: '+1 INT', attr: 'INT' }, { text: '10% increased XP', kind: 'none' }],
  Ornate: [{ text: '+1 CHA', attr: 'CHA' }, { text: '10% increased quest gold', kind: 'none' }],
  Sturdy: [{ text: '+1 CON', attr: 'CON' }, { text: '10% increased max HP', apply: g => (g.hpMult += 0.1) }],
  Lucky: [{ text: '+1 LUK', attr: 'LUK' }, { text: '+1% heads chance', apply: g => (g.heads += 0.01) }],
  Sharp: [typeMod('Physical')], Fiery: [typeMod('Fire')], Shocking: [typeMod('Lightning')], Frozen: [typeMod('Frost')], Tainted: [typeMod('Chaos')],
  Inflexible: [
    { text: '5% increased damage, healing and shields', apply: g => { g.inc.push(() => 0.05); g.healInc += 0.05; g.shieldInc += 0.05; } },
    { text: '15% increased damage with 0-cooldown abilities', fit: p => p.zeroCd, apply: g => g.inc.push((f, u, ab) => (ab.cd ? 0 : 0.15)) },
    { text: '15% increased damage with cooldown abilities', fit: p => p.withCd, apply: g => g.inc.push((f, u, ab) => (ab.cd ? 0.15 : 0)) },
    { text: '15% increased damage with abilities that hit more than one foe', fit: p => p.multi, apply: g => g.inc.push((f, u, ab) => (ab.target?.area && ab.target.area !== 'one' ? 0.15 : 0)) },
    { text: '15% increased damage against debuffed foes', apply: g => g.inc.push((f, u, ab, t) => (S.negCount(t) ? 0.15 : 0)) },
    { text: '15% increased damage against bosses', apply: g => g.inc.push((f, u, ab, t) => (t.tags?.includes('boss') || t.d?.boss ? 0.15 : 0)) },
    { text: '15% increased damage against shielded or armored foes', apply: g => g.inc.push((f, u, ab, t) => (t.shield > 0 || S.defOf(t, ab.type || 'Physical') > 0 ? 0.15 : 0)) },
    { text: '20% increased damage at full HP', apply: g => g.inc.push((f, u) => (u.hp >= u.maxHp ? 0.2 : 0)) },
    { text: 'up to 30% increased damage, the more HP you have lost', apply: g => g.inc.push((f, u) => 0.3 * (1 - u.hp / u.maxHp)) },
    { text: '25% increased damage in round 1', apply: g => g.inc.push(f => (f.round === 1 ? 0.25 : 0)) },
  ],
  Masterwork: [
    { text: '5% crit chance', apply: g => g.crit.push(() => 0.05) },
    { text: '+5% crit chance below 50% HP', apply: g => g.crit.push((f, u) => (u.hp < 0.5 * u.maxHp ? 0.05 : 0)) },
    { text: 'once per fight, re-flip an attack that came up badly (under 20% heads)', apply: g => (g.reflip = true) },
    { text: '+2 to one skill the merc has', skill: 2 },
    { text: '+2 max coins (raises the kit cap)', capPlus: 2 },
  ],
  Healing: [
    { text: '15% increased healing', fit: p => p.heals, apply: g => (g.healInc += 0.15) },
    { text: '10% increased healing and shields', fit: p => p.heals || p.shields, apply: g => { g.healInc += 0.1; g.shieldInc += 0.1; } },
    { text: '15% increased healing on allies with a negative status', fit: p => p.allyHeal, apply: g => g.healNeg.push(0.15) },
    { text: '15% increased healing and shields received', apply: g => (g.recvInc += 0.15) },
  ],
  Protective: [
    { text: '15% increased shields', fit: p => p.shields, apply: g => (g.shieldInc += 0.15) },
    { text: 'a 10% max HP shield at fight start', apply: g => (g.startShield += 0.1) },
    { text: '30% of healing past full HP becomes a shield', fit: p => p.heals, apply: g => (g.overShield += 0.3) },
  ],
  Serene: [{ text: '15% less stress taken', apply: g => (g.stressMult *= 0.85) }],
  Fluffy: [{ text: '20% more stress removed at the Tavern and when resting', kind: 'none' }],
  Flexible: [
    { text: '+3 speed coins in round 1', apply: g => g.speed.push(f => (f.round === 1 ? 3 : 0)) },
    { text: '+1 speed coin below 50% HP', apply: g => g.speed.push((f, u) => (u.hp < 0.5 * u.maxHp ? 1 : 0)) },
    { text: '8% chance to act twice', apply: g => (g.twice += 0.08) },
    { text: '10% chance an ability skips its cooldown', fit: p => p.anyCd, apply: g => (g.cdSkip += 0.1) },
    { text: 'one random buff for 2 turns at fight start', kind: 'approx', apply: g => (g.startBuff = true) },
  ],
  Translucent: [
    { text: '+1 dodge charge at fight start', kind: 'approx', apply: g => (g.dodgeStart += 1) },
    { text: '+1 dodge charge the first time HP falls below 25% (once per fight)', kind: 'approx', apply: g => (g.dodgeLow = true) },
  ],
  Hardened: [{ text: '5% less damage taken', apply: g => (g.taken *= 0.95) }],
  Warded: [
    { text: '+10% debuff resistance', apply: g => g.resAll.push(0.1) },
    { text: '+20% resistance to Bleed, Poison, Burn, Shock, Chill', apply: g => g.resDot.push(0.2) },
    { text: '+20% resistance to the other debuffs', apply: g => g.resOther.push(0.2) },
    { text: '15% increased status potency', fit: p => p.debuffs, kind: 'approx', apply: g => (g.potency *= 1.15) },
    { text: '+1 coin on your debuff flips', fit: p => p.debuffs, apply: g => (g.debuffCoin += 1) },
    { text: 'debuff resistance capped at 75%', kind: 'none' },
  ],
};
export const MODS = Object.entries(TRAITS).flatMap(([trait, ms]) => ms.map(m => ({ kind: 'combat', fit: () => true, ...m, trait })));
MODS.forEach((m, i) => (m.id = i));
const DOTS = new Set(['Bleed', 'Poison', 'Burn', 'Shocked', 'Chilled']);
const BUFFS = ['Raging', 'Haste', 'Braced', 'Blessed', 'Emboldened', 'Keen'];

function newGear() {
  return { inc: [], crit: [], speed: [], heads: 0, hpMult: 1, healInc: 0, shieldInc: 0, recvInc: 0, healNeg: [], overShield: 0, startShield: 0, stressMult: 1,
    twice: 0, cdSkip: 0, startBuff: false, dodgeStart: 0, dodgeLow: false, taken: 1, resAll: [], resDot: [], resOther: [], potency: 1, debuffCoin: 0, reflip: false };
}
function finish(g) {
  const sum = a => a.reduce((x, y) => x + y, 0);
  const inc = g.inc, crit = g.crit, speed = g.speed, rAll = sum(g.resAll), rDot = sum(g.resDot), rOth = sum(g.resOther), hn = sum(g.healNeg);
  return { ...g,
    inc: (f, u, ab, t) => { let s = 0; for (const fn of inc) s += fn(f, u, ab, t); return s; },
    crit: (f, u) => { let s = 0; for (const fn of crit) s += fn(f, u); return s; },
    speed: (f, u) => { let s = 0; for (const fn of speed) s += fn(f, u); return s; },
    healMult: (u, t) => 1 + g.healInc + (hn && S.negCount(t) ? hn : 0),
    shieldMult: 1 + g.shieldInc, recvMult: 1 + g.recvInc,
    res: k => Math.min(0.75, rAll + (DOTS.has(k) ? rDot : rOth)),
    potency: g.potency === 1 ? 0 : g.potency, debuffCoin: g.debuffCoin, stressMult: g.stressMult === 1 ? 0 : g.stressMult };
}

// ---------- the material roll (D-0139/D-0143): 1-3 traits (45/40/15) from the concepts; every fitting mod weight 1, each trait +10 split
// among its fitting mods; one weighted draw per mod, no mod twice. Returns the FULL order of 4 draws (c mods = the first c, so counts nest).
// Traits are drawn uniformly (the AI picks them to fit the ticket line, which knows nothing of the merc).
export function rollMods(u0, r, count = 4, traitsForce = null) {
  const p = profile(u0), fit = MODS.filter(m => m.fit(p) && !(m.skill && !p.skills.length));
  const concepts = Object.keys(TRAITS), nT = r() < 0.45 ? 1 : r() < 0.4 / 0.55 ? 2 : 3, traits = traitsForce || [];
  while (!traitsForce && traits.length < nT) { const t = concepts[Math.floor(r() * concepts.length)]; if (!traits.includes(t)) traits.push(t); }
  const w = new Map(fit.map(m => [m, 1]));
  for (const t of traits) { const ms = fit.filter(m => m.trait === t); for (const m of ms) w.set(m, w.get(m) + 10 / ms.length); }
  const out = [];
  while (out.length < count && w.size) {
    let x = r() * [...w.values()].reduce((a, b) => a + b, 0), pick = [...w.keys()].at(-1);
    for (const [m, v] of w) if ((x -= v) <= 0) { pick = m; break; }
    w.delete(pick); out.push(pick);
  }
  const skillName = p.skills.length ? p.skills[Math.floor(r() * p.skills.length)] : null;
  return { traits, mods: out, skillName };
}

// ---------- a merc unit wearing a kit: { K: kit level (Infinity = no cap), mods: [mod], skillName }
export function kitUnit(def, kit, P) {
  const mods = kit.mods || [], d = { ...def, attrs: { ...def.attrs }, skills: Object.fromEntries(Object.entries(def.skills || {}).map(([k, v]) => [k, { ...v }])) };
  let capPlus = 0;
  for (const m of mods) { if (m.attr) d.attrs[m.attr]++; if (m.skill && kit.skillName && d.skills[kit.skillName]) d.skills[kit.skillName].lvl += m.skill; if (m.capPlus) capPlus += m.capPlus; }
  const u = mercUnit(d, P), cap = capOf(kit.K ?? Infinity) + capPlus;
  u.coinsRaw = { ...u.coins }; for (const k in u.coins) u.coins[k] = Math.min(u.coins[k], cap);
  u.cap = cap;
  const live = mods.filter(m => m.apply); if (!live.length) return u;
  const g0 = newGear(); for (const m of live) m.apply(g0); const g = finish(g0);
  if (g0.hpMult !== 1) { u.maxHp = Math.round(u.maxHp * g0.hpMult); u.hp = u.maxHp; }
  if (g0.taken !== 1) (u.hooks.takenMore ||= []).push(() => g0.taken);
  (u.hooks.onRoundStart ||= []).push(({ f, u, api }) => {
    if (f.round !== 1) return;
    u.dodge = g0.dodgeStart; u.dodgeLowUsed = false; u.reflipUsed = false;
    if (g0.startShield) api.shield(f, u, g0.startShield * u.maxHp);
    if (g0.startBuff) api.addStatus(f, u, u, { k: BUFFS[Math.floor(api.rand(f) * BUFFS.length)], n: 2 });
  });
  u.gear = g;
  return u;
}
