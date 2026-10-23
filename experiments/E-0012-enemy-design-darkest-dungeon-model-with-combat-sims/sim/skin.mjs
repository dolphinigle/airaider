// E-0012 round 3: skin-lab hooks (Q4). The engine fixes role, star, slot, budget and EVERY number; the AI only picks flavor from a priced menu and names it.
//   kitShape(def)        → the foe's kit SHAPE: slot 'main' (its main attack) + 1-2 'secondary' slots, each with a MENU of 3 slot-legal options of equal engine price
//   packMenus(pack)      → kitShape for every foe of a built pack
//   reprice(def, picks)  → the foe rebuilt from the chosen options (one per slot, merc-format abilities); every damaging pick is re-sized to its slot's price,
//                          so even an off-menu flavor comes out at the engine's number; returns the new def + a per-slot price check
//   node skin.mjs [lvl] [seed]   → menus for one built pack, as text
// Price model (engine units: standard hits of THIS foe's hit unit, per use, over every target it can reach; estimates, documented in SCHEMA Round 3):
//   damage = per-target power (after the area rule) × hits × reach; a flavor rider adds (landing chance K.chance) ×
//   DoT (Bleed/Burn/Poison): K.dot × 3 ticks × 0.8 (late, skips defense) × per-target power · Weakened 0.3 · Exposed 0.3 · Shocked 0.25 · Blinded 0.25 ·
//   Chilled 0.2 · Slowed 0.15 (per target). Function parts (Stun, Mark, stress, heals, guards, specials, cd) are NOT flavor: every option keeps them as dealt.
// A slot is 'damage' (it hits: options = damage type × rider, power solved so the price matches the dealt card), 'debuff' (no damage, a hostile flavor status:
// options swap the status, landing chance solved to equal price) or 'function' (heal, guard, buff, setup, summon: no numeric flavor freedom; the 3 options
// share the dealt mechanic and differ only in the flavor tag the AI names from).
import { K, rng, buildFoe, areaFactor, areaShares, isDmg } from './enemies.mjs';

export const FLAVORS = [{ type: 'Physical' }, { type: 'Physical', rider: 'Bleed' }, { type: 'Fire', rider: 'Burn' }, { type: 'Frost', rider: 'Chilled' },
  { type: 'Lightning', rider: 'Shocked' }, { type: 'Chaos', rider: 'Poison' }, { type: 'Chaos', rider: 'Weakened' }];
const DOT = new Set(['Bleed', 'Burn', 'Poison']), RIDER = { Weakened: 0.3, Exposed: 0.3, Shocked: 0.25, Blinded: 0.25, Chilled: 0.2, Slowed: 0.15 };
const FLAVOR_K = new Set([...DOT, ...Object.keys(RIDER)]), DEBUFFS = ['Weakened', 'Blinded', 'Chilled', 'Exposed', 'Slowed'];
const THEMES = ['grim', 'wild', 'arcane', 'holy', 'rotten', 'iron', 'shadow', 'storm'];
const STR = { light: 0.6, strong: 1.6 };
const flavorRiders = a => (a.statuses || []).filter(s => FLAVOR_K.has(s.k) && s.to !== 'self');
const chanceOf = s => s.chance ?? K.chance;
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const r3 = x => +x.toFixed(3);
// rider price per target, given the per-target power pw that a DoT is sized from
export const riderPrice = (s, pw) => (DOT.has(s.k) ? K.dot * (s.n ?? 3) * 0.8 * (pw || 1) * (STR[s.str] || 1) : (RIDER[s.k] || 0) * (s.n ?? 2) / 2) * chanceOf(s);
const reachN = a => (a.target?.side === 'foe' ? areaShares(a) : 1);
// the FLAVOR part of an ability's price (damage + flavor riders); function parts are equal across options by construction
export function abPrice(a) {
  const pw = (a.power || 0) * (a.target?.side === 'foe' ? areaFactor(a) : 1), n = reachN(a);
  return pw * (a.hits || 1) * n + flavorRiders(a).reduce((p, s) => p + riderPrice(s, pw || 1) * n, 0);
}
// a damaging card re-flavored: same targeting, hits, cd and function statuses; new damage type and rider; power solved so abPrice equals `price`
export function flavored(a, fl, price = abPrice(a)) {
  const n = reachN(a), hits = a.hits || 1, rider = fl.rider ? { k: fl.rider } : null, T = price / n;
  const D = rider && DOT.has(rider.k) ? K.dot * 3 * 0.8 * K.chance : 0, C = rider && !DOT.has(rider.k) ? riderPrice(rider, 1) : 0;
  const pw = Math.max(0.15, (T - C) / (hits + D));
  return { ...a, type: fl.type, power: r3(pw), statuses: [...(a.statuses || []).filter(s => !(FLAVOR_K.has(s.k) && s.to !== 'self')), ...(rider ? [rider] : [])], flavor: flavorName(fl) };
}
const flavorName = fl => fl.type + (fl.rider ? '+' + fl.rider : '');
const flavorOf = a => { const rd = flavorRiders(a)[0]; return { type: a.type || 'Physical', ...(rd ? { rider: rd.k } : {}) }; };
// a hostile no-damage debuff with a different flavor status; its landing chance solved to equal price (clamped 0.3-0.9)
function swapped(a, k, price) { const s0 = flavorRiders(a)[0], n = reachN(a), per = (RIDER[k] || 0.2) * ((s0?.n ?? 2) / 2) * n;
  const chance = Math.max(0.3, Math.min(0.9, price / per));
  return { ...a, statuses: [...(a.statuses || []).filter(s => s !== s0), { k, ...(s0?.n ? { n: s0.n } : {}), chance: r3(chance) }], flavor: k }; }
export function menuFor(a, r) {
  const price = abPrice(a);
  if (isDmg(a)) { const own = flavorOf(a), others = shuffle(r, FLAVORS.filter(fl => flavorName(fl) !== flavorName(own))).slice(0, 2);
    return { kind: 'damage', base: a.name, price: r3(price), options: [own, ...others].map((fl, i) => ({ id: i, flavor: flavorName(fl), ab: flavored(a, fl, price) })) }; }
  const s0 = flavorRiders(a)[0];
  if (a.target?.side === 'foe' && s0 && DEBUFFS.includes(s0.k)) {   // only swaps whose solved landing chance fits 0.3-0.9 (so the price really is equal)
    const need = k => price / ((RIDER[k] || 0.2) * ((s0.n ?? 2) / 2) * reachN(a)), others = shuffle(r, DEBUFFS.filter(k => k !== s0.k && need(k) >= 0.3 && need(k) <= 0.9)).slice(0, 2);
    return { kind: 'debuff', base: a.name, price: r3(price), options: [{ id: 0, flavor: s0.k, ab: { ...a, flavor: s0.k } }, ...others.map((k, i) => ({ id: i + 1, flavor: k, ab: swapped(a, k, price) }))] };
  }
  const th = shuffle(r, THEMES).slice(0, 3);
  return { kind: 'function', base: a.name, price: r3(price), options: th.map((t, i) => ({ id: i, flavor: t, ab: { ...a, flavor: t } })) };
}
// the shape: main = the dealer's main attack (first 0-cd damaging card, else the first damaging, else the first card) + up to 2 secondary slots
export function kitShape(def, o = {}) {
  const r = rng(o.seed ?? 1), src = def.kitSrc || [], zero = a => !a.cd && a.usesBattle == null && a.usesQuest == null;
  const main = src.find(a => isDmg(a) && zero(a)) || src.find(isDmg) || src[0], sec = src.filter(a => a !== main).slice(0, 2);
  return { foe: def.name, role: def.role, family: def.family, star: def.star, level: def.level, ranks: def.slot, mods: def.modNames,
    slots: [main, ...sec].filter(Boolean).map((a, i) => ({ slot: i ? 'secondary' : 'main', ...menuFor(a, r) })) };
}
export const packMenus = (pack, o = {}) => pack.foes.map((d, i) => kitShape(d, { seed: (o.seed ?? 1) * 101 + i }));
// picks: one merc-format ability per slot (a menu option's ab, or anything the AI produced from it). Damaging picks are re-sized to their slot's price.
export function reprice(def, picks, o = {}) {
  const shape = o.shape || kitShape(def, o), check = [];
  const kit = picks.map((p, i) => { const sl = shape.slots[i]; if (!sl) return p; const q = isDmg(p) && Math.abs(abPrice(p) - sl.price) > 0.005 ? flavored(p, flavorOf(p), sl.price) : p;
    check.push({ slot: sl.slot, base: sl.base, pick: q.name, flavor: q.flavor ?? flavorName(flavorOf(q)), price: r3(abPrice(q)), slotPrice: sl.price, off: r3(abPrice(q) / Math.max(1e-9, sl.price) - 1) }); return q; });
  const nd = buildFoe(def.level, def.role, { family: def.family, star: def.star, mods: def.modNames, kit, label: def.label, slot: def.slot, r: rng(o.seed ?? 1) });
  return { def: nd, check, threat: nd.threat };
}
export const menuText = sh => [`${sh.foe} [${sh.role}, ${sh.family}${sh.star > 1 ? ', ' + sh.star + '★' : ''}] ranks ${sh.ranks?.join('') ?? '-'}`,
  ...sh.slots.map(sl => `  ${sl.slot.padEnd(9)} ${sl.kind.padEnd(8)} (${sl.base}, price ${sl.price}): ` + sl.options.map(op => `[${op.id}] ${op.flavor} ${op.ab.power ? Math.round(op.ab.power * 100) + '%' : ''}${(op.ab.statuses || []).map(s => ' ' + s.k + (s.chance != null ? ' ' + Math.round(s.chance * 100) + '%' : '')).join('')}`).join(' | '))].join('\n');

if (import.meta.url === `file://${process.argv[1]}`) {
  const { buildPack, rng: R } = await import('./enemies.mjs'), L = +(process.argv[2] || 5), seed = +(process.argv[3] || 3);
  const p = buildPack(L, undefined, R(seed), { kits: process.argv[4] || 'dealt' }); console.log(p.line);
  const ms = packMenus(p, { seed }); ms.forEach(m => console.log(menuText(m)));
  const rp = reprice(p.foes[0], ms[0].slots.map(sl => sl.options.at(-1).ab)); console.log('reprice foe 1 with the last option per slot:', JSON.stringify(rp.check), 'threat', rp.threat.toFixed(2), '(was', p.foes[0].threat.toFixed(2) + ')');
}
