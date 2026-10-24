// E-0012 combat sim engine (design tool, throwaway). Data-driven: abilities, foes and mods are plain objects (SCHEMA.md); numbers in params.mjs.
// Flow: newFight → advance() runs foe turns until a merc must decide (returns it) → act(f, merc, action) → … → f.result 'win' | 'loss' | 'cap'.
import { P as P0 } from './params.mjs';
import * as S from './statuses.mjs';
import { WEAPON, MAGIC } from './skillsets.mjs';

// ---------- rng (mulberry32, state in f.rs so clones are deterministic)
export const rand = f => { let t = (f.rs = (f.rs + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pickR = (f, a) => a[Math.floor(rand(f) * a.length)];
const say = (f, s) => { if (f.log) f.log.push(s); };
// event stream (metrics.mjs): newFight({ events: true }) → f.ev = [{ t, r: round, ... }]; clones (rollouts) never emit
export const emit = (f, t, o) => { if (f.ev) f.ev.push({ t, r: f.round, ...o }); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const SPECIALS = new Set(['move', 'moveFirst', 'push', 'pull', 'allyMove', 'onForward', 'onBack', 'swap', 'moreVs', 'morePerDebuff', 'consume', 'execute', 'executeBelow', 'desperate', 'triage', 'payback', 'hidden', 'onKill', 'burst', 'cleanse', 'cooldowns', 'allyCooldowns', 'extraTurn', 'byRank', 'shieldSelf', 'healSelf', 'selfStressHeal', 'summon', 'crit',
  'onStatus', 'hurtAlly', 'cashIn', 'perSelf', 'spread', 'guardShield', 'endSelf', 'stressOthers', 'anyElement']);
const ELEMENT_STATUS = { Fire: 'Burn', Frost: 'Chilled', Lightning: 'Shocked', Chaos: 'Weakened', Physical: 'Bleed' }; // anyElement / bloodline breath
export const warnings = new Set();

// E-0014: gear hook points (u.gear, set by exp/gear.mjs kitUnit); all no-ops without u.gear. See exp/a-combat.md.
export const GSTAT = { flips: 0, capped: 0, lost: 0 };
// ---------- units
export const isAttack = ab => !!(ab.power || ab.dmg) && ab.target?.side === 'foe';
// equip rule (a player's loadout): explicit list; else the first 0-cd attack, whose 'from' ranks become the merc's home ranks;
// then an ally heal usable from home; then abilities usable from home, attacks first until two are equipped, then by highest star;
// then the rest by star, then list order (4 total). A self-only heal is not 'a heal' here.
export function equip(def) {
  const all = def.abilities; if (def.equip) return def.equip.map(n => all.find(a => a.name === n)).filter(Boolean);
  const out = [], put = a => { if (a && !out.includes(a) && out.length < 4) out.push(a); };
  const first = all.find(a => isAttack(a) && !a.cd); put(first);
  const home = first?.from || [1, 2, 3, 4], atHome = a => !a.from || a.from.some(r => home.includes(r));
  put(all.find(a => a.heal && a.target?.side === 'ally' && atHome(a)));
  const byStar = [...all].sort((a, b) => (b.star || 1) - (a.star || 1) || all.indexOf(a) - all.indexOf(b));
  const punch = a => (a.power || 0) * (a.hits || 1) * (a.target?.area === 'all' ? 1.8 : a.target?.area ? 1.4 : 1) * (a.cd ? 0.7 : 1) + (a.statuses?.length ? 0.2 : 0) + (a.special ? 0.2 : 0);
  const atks = all.filter(a => isAttack(a) && atHome(a)).sort((a, b) => punch(b) - punch(a));   // the second attack: the hardest-hitting card
  while (out.length < 4 && out.filter(isAttack).length < 2) { const x = atks.find(a => !out.includes(a)); if (!x) break; put(x); }
  byStar.filter(atHome).forEach(put); byStar.forEach(put);
  return out;
}
export function coinsFor(def, ab) { // attribute (avg of two, rounded up) + skill level
  const sk = def.skills?.[ab.skill] || { lvl: 0, attrs: [ab.attr || 'STR'] };
  return Math.ceil(sk.attrs.reduce((s, a) => s + def.attrs[a], 0) / sk.attrs.length) + sk.lvl;
}
// ---------- round-2 card rules (P.support, P.healMeter): applied to the EQUIPPED cards, so every rule plays the same loadout
// a support card: neither damages nor heals, targets an ally or self (X8: the dead half of the kit)
export const isSupport = ab => !isAttack(ab) && !ab.heal && ['ally', 'self'].includes(ab.target?.side) && !ab.allies;
const TANK_K = new Set(['Taunting', 'Guarded']);
export const isTankCard = ab => !!ab.shield || [...(ab.statuses || []), ...(ab.self || [])].some(s => TANK_K.has(s.k));
// may this card be played as the squad's quick action under P.support?
export const quickOK = (P, ab) => (P.support === 'quick' && isSupport(ab)) || (P.support === 'quickTank' && isSupport(ab) && isTankCard(ab));
// round 3 (R3, decided): the merc's OWN best 0-cd weapon-or-magic attack (any it knows): best = coins × power × hits × area weight, among those usable from a
// rank the support card is used from (else the best overall). null = no weapon/magic attack: the card stays a pure support card.
const areaW = a => (a.target?.area === 'all' ? 1.8 : a.target?.area ? 1.4 : 1);
export function ownAttack(d, ab) {
  const c = (d.abilities || []).filter(a => isAttack(a) && !a.cd && a.usesBattle == null && a.usesQuest == null && !a.allies && (WEAPON.has(a.skill) || MAGIC.has(a.skill)));
  if (!c.length) return null; const val = a => coinsFor(d, a) * (a.power || 0) * (a.hits || 1) * areaW(a), fits = c.filter(a => !ab.from || !a.from || a.from.some(r => ab.from.includes(r)));
  return (fits.length ? fits : c).reduce((x, y) => (val(y) > val(x) ? y : x));
}
// round 2 ('riderSkill'): its skill's basic attack: the merc's own first 0-cd attack in that skill (any it knows, equipped or not), else a plain 100% hit (foe ranks 1-2 from ranks 1-2, any rank from the back)
function basicOf(d, ab) {
  const ok = a => isAttack(a) && !a.cd && a.skill === ab.skill && !a.allies, b = (d.abilities || []).find(ok);
  if (b) return { power: (b.power || 1) * (b.hits || 1), target: { side: 'foe', ...(b.target.ranks ? { ranks: b.target.ranks } : {}) }, type: b.type || 'Physical' };
  return { power: 1, target: ab.from?.some(r => r <= 2) ? { side: 'foe', ranks: [1, 2] } : { side: 'foe' }, type: ab.type || 'Physical' };
}
// 'rider' / 'hybrid': the support card becomes an attack on a foe in its skill's basic reach; the support part rides along (ab.allies, the original
// target spec and effects, applied after the hit with the same flip). rider: power = riderPower × basic power; hybrid: hybridPower. Costs, cd, from kept.
export function toRider(d, ab, P = P0, mode = P.support) {
  const { statuses, self, shield, stressHeal, special, target, ...rest } = ab;
  const allies = { name: ab.name, skill: ab.skill, target, statuses, self, shield, stressHeal, special };
  if (mode === 'rider') {   // round 3: the merc's own attack (its reach, area, hits, type and skill coins) at riderPower; usable where both the card and the attack work
    const a = ownAttack(d, ab); if (!a) return ab;
    const from = ab.from && a.from ? ab.from.filter(r => a.from.includes(r)) : a.from || ab.from;
    const o = { ...rest, skill: a.skill, from: from?.length ? from : a.from, power: +(P.riderPower * a.power).toFixed(3), target: a.target, type: a.type || 'Physical', allies, rider: mode, base: a.name };
    for (const k of ['hits', 'splash', 'chain']) if (a[k] != null) o[k] = a[k];
    return o;
  }
  const b = basicOf(d, ab);
  return { ...rest, power: +((mode === 'hybrid' ? P.hybridPower : P.riderPower * b.power)).toFixed(3), target: b.target, type: b.type, allies, rider: mode };
}
function meterHeal(ab, P) {
  if (!ab.heal || ab.target?.side !== 'ally' || P.healMeter === 'none' || !P.healMeter) return ab;
  if (P.healMeter === 'cooldown') return ab.cd || ab.usesQuest != null || ab.usesBattle != null ? ab : { ...ab, cd: 1 };
  if (P.healMeter === 'size') { const { cd, ...o } = ab; return { ...o, heal: +(ab.heal * P.healSize).toFixed(3) }; }
  return ab;
}
export const cardRules = (d, abs, P = P0) => abs.map(a => meterHeal(a, P)).map(a => (['rider', 'riderSkill', 'hybrid'].includes(P.support) && isSupport(a) ? toRider(d, a, P) : a));
export function mercUnit(d, P = P0) {
  const maxHp = Math.max(1, P.mercHpBase + P.mercHpPerCon * (d.attrs.CON - 10)), abilities = cardRules(d, equip(d), P), coins = {}, skillLvl = {};
  for (const ab of abilities) coins[ab.name] = coinsFor(d, ab);
  for (const [k, v] of Object.entries(d.skills || {})) skillLvl[k] = v.lvl;
  const u = { name: d.name, merc: true, d, size: 1, maxHp, hp: maxHp, shield: 0, st: [], cd: {}, usesB: {}, usesQ: {}, stress: d.stress || 0,
    attrs: d.attrs, def: d.traits?.def || {}, abilities, coins, skillLvl, hooks: {} };
  u.threat = Math.max(1, ...abilities.map(a => (a.power || 0) * coins[a.name] * 0.5)); u.healer = abilities.some(a => a.heal);
  return u;
}
export function foeUnit(d, P = P0) {
  const u = { name: d.name, merc: false, d, size: d.size || 1, maxHp: d.hp, hp: d.hp, shield: 0, st: [], cd: {}, usesB: {}, usesQ: {},
    speed: d.speed ?? 4, crit: d.crit ?? P.foeCrit, def: { ...(d.def || {}) }, resist: d.resist ?? 0, resists: { ...(d.resists || {}) },
    actions: d.actions || 1, intents: !!d.intents, abilities: [...d.abilities], tags: d.tags || [], hooks: {}, level: d.level || 1, star: d.star || 1 };
  for (const m of d.mods || []) { m.stats?.(u, P); for (const [k, fn] of Object.entries(m.hooks || {})) (u.hooks[k] ||= []).push(...[].concat(fn)); }   // a hook: a function or a list of them
  for (const [k, fn] of Object.entries(d.hooks || {})) (u.hooks[k] ||= []).push(...[].concat(fn));
  u.threat = Math.max(1, ...u.abilities.map(a => (a.dmg || 0) * (a.hits || 1) * (a.target?.area === 'all' ? Math.min(4, a.target.ranks?.length || 4) : 1) + (a.stress || 0) / 3 + (a.heal || 0) * 0.8));
  return u;
}
const fire = (f, u, hook, ctx = {}) => { const hs = u.hooks?.[hook]; if (hs) for (const fn of hs) fn({ f, u, api, ...ctx }); };

// ---------- line
export const other = s => (s === 'm' ? 'f' : 'm');
export const line = (f, side) => f.lines[side].map(id => f.units[id]);
export function span(f, u) { let r = 1; for (const id of f.lines[u.side]) { const x = f.units[id]; if (x === u) return [r, r + x.size - 1]; r += x.size; } return [9, 9]; }
export const rankOf = (f, u) => span(f, u)[0];
export const occ = (f, u, ranks) => { if (!ranks) return true; const [a, b] = span(f, u); for (let r = a; r <= b; r++) if (ranks.includes(r)) return true; return false; };
const lineSize = (f, side) => f.lines[side].reduce((s, id) => s + f.units[id].size, 0);
function shift(f, u, d) { // d > 0 forward (toward rank 1); swaps with neighbours; Grappled units neither move nor get moved
  if (!d || u.out || S.has(u, 'Grappled')) return 0; const L = f.lines[u.side]; let moved = 0;
  for (let k = 0; k < Math.abs(d); k++) {
    const i = L.indexOf(u.id), j = d > 0 ? i - 1 : i + 1; if (j < 0 || j >= L.length || S.has(f.units[L[j]], 'Grappled')) break;
    [L[i], L[j]] = [L[j], L[i]]; moved++;
  }
  return moved;
}
// how many of u's abilities would be usable from rank r (to pick 'either' moves)
const fitAt = (u, r) => u.abilities.filter(a => !a.from || a.from.includes(r)).length;
function bestDir(f, u) { const L = f.lines[u.side], i = L.indexOf(u.id), r = rankOf(f, u), fw = i > 0 ? fitAt(u, r - 1) : -1, bk = i < L.length - 1 ? fitAt(u, r + u.size) : -1; return fw >= bk ? 1 : -1; }

// ---------- targeting
function redirect(c) { const vis = c.filter(x => !S.has(x, 'Hidden')); if (vis.length) c = vis; const tt = c.filter(x => S.has(x, 'Taunting')); return tt.length ? tt : c; }
export function targetSets(f, u, ab) {
  const t = ab.target || { side: 'foe' }, area = t.area || 'one';
  if (t.side === 'self') return [{ main: u.id, ids: [u.id] }];
  const L = line(f, t.side === 'ally' ? u.side : other(u.side)).filter(x => (!x.held || x === u) && !(x.corpse && t.side === 'ally'));   // a held merc is out of reach of everything (round 2: removal is not punishment); a corpse is never an ally target
  const reachAny = ab.special?.hidden?.reachAny && S.has(u, 'Hidden'), inR = x => reachAny || occ(f, x, t.ranks);
  if (t.side === 'ally') {
    const i = L.indexOf(u);
    if (i < 0) return [];
    if (t.withBehind) return [{ main: u.id, ids: L[i + 1] ? [u.id, L[i + 1].id] : [u.id] }];
    let c = t.adjacent ? [L[i - 1], L[i + 1]].filter(Boolean) : L.filter(inR); if (t.other) c = c.filter(x => x !== u);
    if (area === 'all') return c.length ? [{ main: null, ids: c.map(x => x.id) }] : [];
    if (area === 'pair') { const out = []; for (let k = 0; k + 1 < L.length; k++) if (inR(L[k]) && inR(L[k + 1])) out.push({ main: L[k].id, ids: [L[k].id, L[k + 1].id] }); return out; }
    if (t.pick === 'lowestHp' && c.length) c = [c.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a))];
    return c.map(x => ({ main: x.id, ids: [x.id] }));
  }
  let c = L.filter(inR);
  if (t.pick && c.some(x => x.corpse)) c = c.filter(x => !x.corpse);   // auto-picks (lowestHp, marked, lastAttacker) never choose a corpse
  if (t.pick === 'marked') c = L.filter(x => S.has(x, 'Mark'));
  if (t.pick === 'lastAttacker') { const x = f.units[u.lastAttacker]; c = x && !x.out && x.side !== u.side ? [x] : []; }
  if (!c.length) return [];
  if (area === 'all') return [{ main: null, ids: c.map(x => x.id) }];
  if (area === 'pair') { const out = []; for (let k = 0; k + 1 < L.length; k++) if (c.includes(L[k]) && c.includes(L[k + 1])) out.push({ main: L[k].id, ids: [L[k].id, L[k + 1].id] }); return out; }
  c = redirect(c);
  if (t.pick === 'lowestHp') c = [c.reduce((a, b) => (b.hp + b.shield < a.hp + a.shield ? b : a))];
  if (area === 'arc') return c.map(x => { const i = L.indexOf(x), ids = [x.id], shares = [1]; for (const y of [L[i - 1], L[i + 1]]) if (y) { ids.push(y.id); shares.push(ab.splash ?? 0.5); } return { main: x.id, ids, shares }; });
  if (area === 'bounce') return c.map(x => { const i = L.indexOf(x), y = L[i + 1] || L[i - 1], ids = [x.id], shares = [1]; if (y) { ids.push(y.id); shares.push(ab.splash ?? 0.6); } return { main: x.id, ids, shares }; });
  if (area === 'chain') return c.map(x => { const i = L.indexOf(x), ch = ab.chain || [1, 0.5], ids = [], shares = []; for (let k = 0; k < ch.length && L[i + k]; k++) { ids.push(L[i + k].id); shares.push(ch[k]); } return { main: x.id, ids, shares }; });
  return c.map(x => ({ main: x.id, ids: [x.id] }));
}
export function usable(f, u, ab) {
  if ((u.cd[ab.name] || 0) > 0) return false;
  if (ab.usesQuest != null && (u.usesQ[ab.name] ?? ab.usesQuest) <= 0) return false;
  if (ab.usesBattle != null && (u.usesB[ab.name] ?? ab.usesBattle) <= 0) return false;
  if (ab.hpCost && u.hp <= 1) return false;
  return occ(f, u, ab.from);
}
// target sets of a rider card: foe sets × ally sets (ts.ally = { main, ids })
function riderSets(f, u, ab) { const fs = targetSets(f, u, ab), as = targetSets(f, u, ab.allies); if (!as.length) return [];
  return fs.flatMap(ts => as.map(a => ({ ...ts, ally: a }))); }
export const actionSets = (f, u, ab) => (ab.allies ? riderSets(f, u, ab) : targetSets(f, u, ab));
export function legalActions(f, u) {
  const acts = [], quick = u.merc && f.P.support?.startsWith?.('quick') && f.quickRound !== f.round;
  for (const ab of u.abilities) if (usable(f, u, ab)) for (const ts of actionSets(f, u, ab)) { acts.push({ kind: 'ab', ab, ts }); if (quick && quickOK(f.P, ab)) acts.push({ kind: 'ab', ab, ts, quick: true }); }
  if (!S.has(u, 'Grappled')) { const L = f.lines[u.side], i = L.indexOf(u.id); if (i > 0) acts.push({ kind: 'move', dir: 1 }); if (i < L.length - 1) acts.push({ kind: 'move', dir: -1 }); }
  acts.push({ kind: 'pass' });
  return acts;
}

// ---------- coins
export const headsP = (f, u) => clamp(f.P.headsBase + f.P.lukPerPoint * ((u.attrs?.LUK ?? 10) - 10) + S.headsShift(u) + (u.gear?.heads || 0), f.P.headsClamp[0], f.P.headsClamp[1]);
export const expHeads = (f, u, n) => n * headsP(f, u);
function flip(f, u, n, crit = 0) {
  const p = headsP(f, u), c = crit > 0 && rand(f) < crit; let h = 0, row = '';
  for (let i = 0; i < n; i++) { const x = c || rand(f) < p; h += x; if (f.log) row += x ? '●' : '○'; }
  return { heads: h, n, crit: c, row };
}
const critOf = (f, u, ab) => (u.merc ? f.P.mercCrit : u.crit) + S.pot(u, 'Keen') + (ab.special?.crit || 0) + (u.gear ? u.gear.crit(f, u) : 0);

// ---------- damage pipeline (Path of Exile increased / more, D-0082)
function condMore(u, ab, t) {
  const sp = ab.special; if (!sp) return 1; let m = 1;
  for (const mv of [].concat(sp.moreVs || [])) if (mv.k === 'any' ? t.st.length : mv.k === 'debuff' ? S.negCount(t) : S.has(t, mv.k)) m *= 1 + mv.more;
  if (sp.morePerDebuff) m *= 1 + sp.morePerDebuff * S.negCount(t);
  if (sp.execute) m *= 1 + sp.execute * (1 - t.hp / t.maxHp);
  if (sp.desperate) m *= 1 + sp.desperate * (1 - u.hp / u.maxHp);
  if (sp.payback) m *= 1 + sp.payback * Math.min(1, (u.tookSince || 0) / u.maxHp);
  if (sp.perSelf) m *= 1 + sp.perSelf.more * (S.get(u, sp.perSelf.k)?.n || 0);
  return m;
}
// base = heads × power × hit (merc) or dmg (foe), already × share and Empowered
// mod / aura damage multipliers: hooks dealMore on the attacker × auraMore on its living allies, capped at u.d.moreCap (E8 shared cap)
function moreOf(f, u, ab, t) {
  let m = 1; for (const fn of u.hooks?.dealMore || []) m *= fn({ f, u, other: t, ab, api });
  for (const id of f.lines[u.side] || []) { const a = f.units[id]; if (a !== u && a.hooks?.auraMore) for (const fn of a.hooks.auraMore) m *= fn({ f, u: a, other: u, ab, api }); }
  return Math.min(m, u.d?.moreCap ?? Infinity);
}
// C4 cap (round 2): foe → merc damage against the target's OWN max HP (P.capShown for a telegraphed hit, else P.capHit)
export const capOf = (f, u, t, shown) => (u && !u.merc && t.merc ? (shown ? f.P.capShown : f.P.capHit) * t.maxHp : Infinity);
// the attacker's side: base × STR × deal more/less (statuses) × conditional specials × mods and auras (star sizes are already in base)
const offenseOf = (f, u, ab, t, base) => base * (u.merc ? 1 + f.P.strIncPerPoint * (u.attrs.STR - 10) + (u.gear ? u.gear.inc(f, u, ab, t) : 0) : 1) * S.dealMult(f, u) * condMore(u, ab, t) * moreOf(f, u, ab, t);
// the target's defensive reductions: defense % (− Sundered), Braced, takenMore hooks (Bulwark, a boss's last stand: amount = damage so far). Shields absorb later, in hit().
function defenseOf(f, u, ab, t, d) {
  let m = (1 - Math.min(0.95, S.defOf(t, ab.type || 'Physical'))) * S.takenLess(t);
  if (t.hooks?.takenMore) for (const fn of t.hooks.takenMore) m *= fn({ f, u: t, other: u, ab, amount: d * m, api });
  return m;
}
// round 3 (R6, P.capOrder 'r3'): offensive multipliers (crit, mods, auras, Mark/moreVs, Exposed/Staggered/Shocked) → the cap → defense, so armor and Braced still
// answer a capped big hit. 'final' = round 2: every multiplier, then the cap.
export function damageOf(f, u, ab, t, base, crit, shown = false, noCap = false) {
  let d = offenseOf(f, u, ab, t, base) * S.takenMore(t); if (!u.merc && crit) d *= f.P.foeCritMult;
  if (f.P.capOrder === 'final') { d *= defenseOf(f, u, ab, t, d); return noCap ? d : Math.min(d, capOf(f, u, t, shown)); }
  if (!noCap) d = Math.min(d, capOf(f, u, t, shown));
  return d * defenseOf(f, u, ab, t, d);
}
const rnd = (f, d, cap = Infinity) => (d <= 0 ? 0 : Math.max(f.P.minHit, Math.min(Math.round(d), Math.floor(cap))));   // a cap is never exceeded by rounding
// expected damage for policies (no rng): merc E[heads] with crit folded in; foe crit folded in
export function expectedDamage(f, u, ab, t, share = 1, powerOverride, shown = false) {
  const emp = 1 + S.pot(u, 'Empowered'), power = powerOverride ?? ((ab.special?.hidden && S.has(u, 'Hidden') && ab.special.hidden.power) || ab.power);
  if (u.merc) { const n = u.coins[ab.name] ?? 10, c = Math.min(1, critOf(f, u, ab)), eh = (1 - c) * expHeads(f, u, n) + c * n; return (ab.hits || 1) * damageOf(f, u, ab, t, eh * (power || 0) * f.P.hit * share * emp, false); }
  const cap = capOf(f, u, t, shown); let d = offenseOf(f, u, ab, t, (ab.dmg || 0) * share * emp) * S.takenMore(t) * (shown ? 1 : 1 + u.crit * (f.P.foeCritMult - 1));   // crit folded in
  if (f.P.capOrder === 'final') { d *= defenseOf(f, u, ab, t, d); return (ab.hits || 1) * Math.min(d, cap); }
  d = Math.min(d, cap); return (ab.hits || 1) * d * defenseOf(f, u, ab, t, d);
}

// ---------- effects
export const hpStr = u => `${u.hp}/${u.maxHp}${u.shield ? '+' + u.shield : ''}${u.dd ? ' DEATH\'S DOOR' : ''}`;
export function hit(f, src, t, amt, o = {}) { // shield, then HP; Death's Door for mercs
  if (t.out || amt <= 0 || t.held) return { dealt: 0 };
  if (t.dodge > 0 && src && src.side !== t.side && !o.dot) { t.dodge--; say(f, `      ${t.name} DODGES`); return { dealt: 0 }; }
  let a = amt, sh = 0, killed = false;
  if (t.shield > 0 && !(o.dot && !f.P.dotHitsShield)) { sh = Math.min(t.shield, a); t.shield -= sh; a -= sh; }
  let door = 0; // 1 = enters Death's Door, 2 = survives a hit on it
  if (a > 0) {
    if (t.merc && f.P.deathsDoor) {
      if (t.dd) { if (rand(f) >= f.P.ddSurvive) killed = true; else door = 2; }
      else if (a >= t.hp) { t.hp = 0; t.dd = true; door = 1; }
      else t.hp -= a;
    } else { t.hp -= a; if (t.hp <= 0) { t.hp = 0; killed = true; } }
  }
  t.tookSince = (t.tookSince || 0) + a + sh; if (f.ev) emit(f, 'dmg', { src: src?.id ?? null, id: t.id, n: a + sh, dot: !!o.dot });
  if (o.say && f.log) say(f, o.say(a + sh));
  if (door === 1) { emit(f, 'dd', { id: t.id }); say(f, `      ${t.name} is at DEATH'S DOOR`); addStress(f, t, f.P.ddStress); } else if (door === 2) say(f, `      ${t.name} clings on at Death's Door`);
  if (t.gear?.dodgeLow && !t.dodgeLowUsed && !killed && t.hp < 0.25 * t.maxHp) { t.dodgeLowUsed = true; t.dodge = (t.dodge || 0) + 1; }
  if (killed) knockOut(f, t, src);
  return { dealt: a + sh, killed };
}
function knockOut(f, u, by) {
  if (u.out) return; u.out = true; u.hp = 0; u.shield = 0; u.dd = false; const L = f.lines[u.side], at = L.indexOf(u.id); L.splice(at, 1);
  if (u.corpse) { say(f, `      ${u.name} is cleared`); checkEnd(f); return; }
  if (!u.merc && f.P.corpses && !f.result && L.some(id => !f.units[id].corpse)) {   // round 3 option (DD): the corpse holds the ranks until hit or corpseRounds pass
    const c = { name: u.name + ' (corpse)', merc: false, corpse: true, d: { name: 'corpse', role: 'Corpse', tags: ['corpse'] }, size: u.size, maxHp: 1, hp: 1, shield: 0, st: [], cd: {}, usesB: {}, usesQ: {},
      speed: 0, crit: 0, def: {}, resist: 1, resists: {}, actions: 0, intents: false, abilities: [], tags: ['corpse'], hooks: {}, level: u.level, star: 1, threat: 0, until: f.round + f.P.corpseRounds };
    c.id = f.units.length; c.side = u.side; c.out = false; f.units.push(c); L.splice(at, 0, c.id); }
  for (const x of f.units) if (!x.out) for (const s of [...x.st]) if (s.src === u.id && /Guarded|Guarding|Grappled/.test(s.k)) S.drop(f, x, s, false);
  emit(f, u.merc ? 'down' : 'death', { id: u.id, by: by?.id ?? null });
  if (u.merc) { u.down = true; say(f, `      ${u.name} is DOWNED`); fire(f, u, 'onDowned', { other: by }); for (const x of line(f, 'm')) addStress(f, x, f.P.stressAllyDowned); }
  else { u.dead = true; say(f, `      ${u.name} dies`); fire(f, u, 'onDeath', { other: by }); }
  if (by) fire(f, by, 'onKill', { other: u });
  checkEnd(f);
}
export function heal(f, u, amt) {
  if (u.out || amt <= 0) return 0; const h = Math.min(Math.round(amt), u.maxHp - u.hp); u.hp += h;
  if (u.dd && u.hp > 0) { u.dd = false; say(f, `      ${u.name} leaves Death's Door`); }
  return h;
}
export const shieldAdd = (f, u, amt) => { const b = u.shield; u.shield = Math.min(u.maxHp, u.shield + Math.round(amt)); return u.shield - b; };
export function addStress(f, u, n) {
  if (!u.merc || u.out || !n || (n > 0 && S.has(u, 'Steeled'))) return;
  if (n > 0 && u.gear?.stressMult) n = Math.round(n * u.gear.stressMult);
  const s0 = u.stress; u.stress = clamp(u.stress + n, 0, 100); if (f.ev && u.stress !== s0) emit(f, 'stress', { id: u.id, n: u.stress - s0 });
  if (u.stress >= 100 && !u.broke) {
    u.broke = rand(f) < f.P.resolveChance ? 'Resolved' : 'Breakdown'; S.add(f, u, { k: u.broke });
    say(f, `      ${u.name} hits 100 stress: ${u.broke.toUpperCase()}`);
    if (u.broke === 'Breakdown') for (const x of line(f, 'm')) if (x !== u) addStress(f, x, f.P.breakdownAllyStress);
  }
}
function resistOf(f, t, k) { return (t.resists[k] ?? t.resist ?? 0) + (k === 'Stun' && S.has(t, 'StunResist') ? f.P.stunResist : 0); }
export const tail = (n, p, k) => { let t = 0; for (let h = Math.max(0, k); h <= n; h++) { let c = 1; for (let i = 0; i < h; i++) c = (c * (n - i)) / (i + 1); t += c * p ** h * (1 - p) ** (n - h); } return t; }; // P(heads ≥ k of n)
// coscale resist: the foe's resist rises with its level and star (DD tiers), so on-level stays ~70% while skill levels pay off against lower content
const coResist = (f, t, k) => resistOf(f, t, k) + f.P.coResistPerLvl * ((t.level || 1) - 1) + f.P.coResistPerStar * ((t.star || 1) - 1);
const skillOf = (src, ab) => src.skillLvl?.[ab?.skill] ?? 0;
// the chance a merc's hostile debuff lands (policies read this; 'attackHeads' is approximated by its expected heads share)
export function landChance(f, src, t, k, ab) {
  const P = f.P, r = resistOf(f, t, k);
  if (P.landRule === 'chance') return clamp(P.statusBaseChance - r, 0, 1);
  if (P.landRule === 'coscale') return clamp(P.coBase + P.coPerSkill * skillOf(src, ab) - coResist(f, t, k), 0, 1);
  if (P.landRule === 'attackHeads') { const n = src.coins?.[ab?.name] || 1, c = P.mercCrit; return c + (1 - c) * tail(n, headsP(f, src), Math.ceil(r * n)); }
  return tail(skillOf(src, ab) + (src.gear?.debuffCoin || 0), headsP(f, src), P.landHeads) * (P.resistAfterFlip ? 1 - clamp(r, 0, 1) : 1);   // 'flip' / 'skillFlip'
}
function lands(f, src, t, k, spec, ctx) { // hostile negative status: does it land?
  const P = f.P;
  if (!src.merc) { // foe → merc
    if (P.foeLandRule === 'mercSaves') {   // the stun-proof window holds here too (x123: without it saves locked 4-18%)
      if (k === 'Stun' && S.has(t, 'StunResist') && rand(f) < P.stunResist) { say(f, `      ${t.name} is stun-proof`); return false; }
      const n = t.attrs.CON, r = flip(f, t, n); const ok = r.heads < Math.ceil(P.saveFrac * n); say(f, `      ${t.name} save flip ${r.row} ${ok ? 'fails' : 'saves'} (${k})`); return ok; }
    return rand(f) < (spec.chance ?? P.foeStatusChance) - (k === 'Stun' && S.has(t, 'StunResist') ? P.stunResist : 0) - (t.gear ? t.gear.res(k) : 0);
  }
  const r = resistOf(f, t, k);
  if (P.landRule === 'chance') return rand(f) < P.statusBaseChance - r;
  if (P.landRule === 'coscale') return rand(f) < landChance(f, src, t, k, ctx.ab);
  if (P.landRule === 'attackHeads') { let h = ctx.heads, n = ctx.coins, c = ctx.crit; if (h == null) { const x = flip(f, src, n); h = x.heads; c = x.crit; } return c || h / Math.max(1, n) >= r; }
  const n = skillOf(src, ctx.ab) + (src.gear?.debuffCoin || 0), x = flip(f, src, n), ok = x.heads >= P.landHeads && (!P.resistAfterFlip || rand(f) >= r);   // 'flip' (D-0069) / 'skillFlip'
  say(f, `      ${k} flip ${x.row || '(no skill coins)'} ${ok ? 'lands' : 'fails'}`); return ok;
}
export function applyStatus(f, src, t, spec, ctx = {}) {
  if (t.out) return false; const P = f.P, k = spec.k, meta = S.ST[k] || {};
  if (src.side !== t.side && S.isNeg(k) && !lands(f, src, t, k, spec, ctx)) return false;
  let pt = spec.pot;
  if (spec.potLost) pt = spec.potLost[0] + (spec.potLost[1] - spec.potLost[0]) * (1 - src.hp / src.maxHp); // stronger the more HP the user lost
  if (pt == null) pt = meta.dot || meta.hot ? (src.merc ? (meta.dot ? P.dotShare : P.regenShare) * expHeads(f, src, ctx.coins || 0) * P.hit : 1) : P.st[k]?.pot ?? 0;
  if (spec.str) pt *= P.strength[spec.str]; if (src.gear?.potency && src.side !== t.side && S.isNeg(k)) pt *= src.gear.potency; if (meta.dot || meta.hot) pt = Math.max(1, Math.round(pt));
  const s = { k, n: ctx.ling ? (spec.n ?? P.st[k]?.n ?? 1) + 1 : spec.n, pot: pt, then: spec.then, src: src.id };
  if (k === 'Frostguard') { s.skill = ctx.ab?.skill; s.coins = ctx.coins; }
  if (k === 'Riposte' && src.merc) s.coins = ctx.coins || src.coins[ctx.ab?.name] || 10;
  if (k === 'Guarded') { if (t === src) return false; for (const x of f.units) for (const g of [...x.st]) if ((g.k === 'Guarding' && x === src) || (g.k === 'Guarded' && x === t)) S.drop(f, x, g, false); S.add(f, src, { k: 'Guarding', n: spec.n, src: t.id }); }
  S.add(f, t, s); say(f, `      ${t.name}: ${S.short({ ...s, n: s.n ?? P.st[k]?.n })}`); return true;
}
function guardOf(f, t, u) { const g = S.get(t, 'Guarded'); if (!g) return t; const x = f.units[g.src]; return x && !x.out && x !== u && x.side === t.side ? x : t; }
function riposte(f, h, att) {
  const s = S.get(h, 'Riposte'); if (!s || h.out || att.out || S.has(h, 'Stun')) return;
  let base, row = '';
  if (h.merc) { const x = flip(f, h, s.coins || 10); base = x.heads * s.pot * f.P.hit; row = x.row + ' '; } else base = s.pot;
  const d = rnd(f, damageOf(f, h, { type: 'Physical' }, att, base, false), capOf(f, h, att, false)); S.spend(f, h, 'Riposte');
  hit(f, h, att, d, { say: n => `      ${h.name} ripostes ${row}→ ${att.name} −${n} (${hpStr(att)})` });
}
// a foe leaves the fight alive (Treasure mod): no kill, no death hooks
export function flee(f, u) { if (u.out) return; u.out = true; u.fled = true; const L = f.lines[u.side]; L.splice(L.indexOf(u.id), 1); emit(f, 'flee', { id: u.id }); say(f, `      ${u.name} flees`);
  for (const x of f.units) if (!x.out) for (const s of [...x.st]) if (s.src === u.id && /Guarded|Guarding|Grappled/.test(s.k)) S.drop(f, x, s, false); checkEnd(f); }
export function summon(f, side, def) { if (lineSize(f, side) + (def.size || 1) > 4) return null; const u = foeUnit(def, f.P); place(f, u, side); say(f, `      ${u.name} joins the fight`); return u; }
function selfMove(f, u, mv) { if (u.out) return; const d = mv === 'either' || mv === 'any' ? bestDir(f, u) : mv; const m = shift(f, u, d); if (m) say(f, `      ${u.name} steps ${d > 0 ? 'forward' : 'back'} to rank ${rankOf(f, u)}`); }

// ---------- one ability use
// pick the element the main target defends worst against (Any-Element Breath)
export function bestElement(f, ab, ts) { const t = f.units[ts.main ?? ts.ids[0]]; return ['Fire', 'Frost', 'Lightning', 'Chaos'].reduce((a, b) => (S.defOf(t, b) < S.defOf(t, a) ? b : a)); }
// o: { shown (a foe's telegraphed intent: never crits, capShown), quick (the squad's quick action), sub + fr (a rider's support part: no event, no costs, the attack's flip) }
function useAbility(f, u, ab0, ts, free = false, o = {}) { // free: a repeat (Echo) pays no costs
  const P = f.P, br = ab0.special?.byRank?.[rankOf(f, u)], had = new Set(u.st); // per-use statuses held BEFORE this action are the ones it spends
  let ab = br ? { ...ab0, ...br, special: { ...ab0.special, ...(br.special || {}) } } : ab0; const sp = ab.special || {};
  for (const k in sp) if (!SPECIALS.has(k)) warnings.add('unknown special ' + k);
  if (sp.anyElement) { const type = bestElement(f, ab, ts); ab = { ...ab, type, statuses: [{ k: ELEMENT_STATUS[type] }] }; }
  if (!free) {
    if (ab.cd) u.cd[ab0.name] = ab.cd + 1;
    if (ab.usesQuest != null) u.usesQ[ab0.name] = (u.usesQ[ab0.name] ?? ab.usesQuest) - 1;
    if (ab.usesBattle != null) u.usesB[ab0.name] = (u.usesB[ab0.name] ?? ab.usesBattle) - 1;
    if (ab.stressCost) addStress(f, u, ab.stressCost);
    if (ab.hpCost) { const c = Math.min(u.hp - 1, Math.round(ab.hpCost * u.maxHp)); u.hp -= c; say(f, `      ${u.name} pays ${c} HP`); }
  }
  if (!o.sub) emit(f, 'use', { id: u.id, side: u.side, ab: ab0.name, skill: ab0.skill, free, quick: !!o.quick, shown: !!o.shown });
  if (f.log) say(f, `  ${o.sub ? '    rider:' : u.name + ':'} ${ab.name}${o.quick ? ' (quick)' : ''}${o.shown ? ' (shown)' : ''}${free && !o.sub ? ' (again)' : ''}${sp.anyElement ? ' (' + ab.type + ')' : ''}${ab.target?.side === 'self' ? '' : ' → ' + ts.ids.map(i => (i === u.id ? 'self' : f.units[i].name)).join(', ')}`);
  if (sp.moveFirst) selfMove(f, u, sp.move);
  const ling = S.has(u, 'Lingering') && !(ab.self || ab.statuses || []).some(s => s.k === 'Lingering');
  const coins = u.merc ? u.coins[ab0.name] : 0, emp = 1 + S.pot(u, 'Empowered'), ctx = { ab: ab0, coins, ling };
  const power = (sp.hidden && S.has(u, 'Hidden') && sp.hidden.power) || ab.power;
  const single = (ab.target?.area || 'one') === 'one', kills = [], took = new Map(); let dealt = 0, fr = null, cashSelf = 0; // took: target id → the guard that took the hit
  const main0 = ts.main != null ? f.units[ts.main] : null, Lm = main0 ? f.lines[main0.side] : null;
  const spreadSrc = sp.spread && main0 ? { st: S.get(main0, sp.spread) && { ...S.get(main0, sp.spread) }, nb: [Lm[Lm.indexOf(main0.id) - 1], Lm[Lm.indexOf(main0.id) + 1]].filter(x => x != null) } : null;
  const doFlip = () => { if (!u.merc) return { heads: 0, crit: !o.shown && rand(f) < critOf(f, u, ab) };
    let x = flip(f, u, coins, critOf(f, u, ab)); const raw = u.coinsRaw?.[ab0.name] ?? coins; GSTAT.flips++; if (raw > coins) { GSTAT.capped++; GSTAT.lost += raw - coins; }
    if (u.gear?.reflip && !u.reflipUsed && !x.crit && (power || ab.dmg) && x.heads < 0.2 * x.n) { u.reflipUsed = true; x = flip(f, u, coins, critOf(f, u, ab)); }
    return x; };   // telegraphed foe hits never crit
  const strike = (t0, share, x) => { // one hit on one target with flip x
    let t = single || P.guardAoE ? guardOf(f, t0, u) : t0; if (t.out) return;
    if (t !== t0) { say(f, `      ${t.name} guards ${t0.name}`); took.set(t0.id, t.id); }
    const gs = t !== t0 && S.get(t, 'Guarding');
    const base = u.merc ? x.heads * power * P.hit * share * emp : ab.dmg * share * emp;
    const d = rnd(f, damageOf(f, u, ab, t, base, x.crit, o.shown), capOf(f, u, t, o.shown)); if (S.has(t, 'Shocked')) S.spend(f, t, 'Shocked');
    const r = hit(f, u, t, d, { ab, say: n => `      ${t.name} −${n}${!u.merc && x.crit ? ' CRIT' : ''} (${hpStr(t)})` }); dealt += r.dealt;
    if (r.dealt > 0) {
      t.lastAttacker = u.id; fire(f, u, 'onHit', { other: t, amount: r.dealt, ab }); fire(f, t, 'onHitTaken', { other: u, amount: r.dealt, ab });
      const l = S.pot(u, 'Leech'); if (l) heal(f, u, r.dealt * l);
      if (!u.merc && x.crit && t.merc) addStress(f, t, P.stressCritTaken);
      if (gs?.shieldPer && !t.out) say(f, `      ${t.name} hardens: +${shieldAdd(f, t, gs.shieldPer)} shield`);
      const fg = S.get(t, 'Frostguard'); if (fg && !u.out && u.side !== t.side) applyStatus(f, t, u, { k: 'Chilled' }, { ab: { skill: fg.skill }, coins: fg.coins });
      if (S.has(t, 'Vengeful') && !t.out) { const e = S.get(t, 'Emboldened'); if (e) e.n = Math.min(3, e.n + 1); else S.add(f, t, { k: 'Emboldened', n: 1 }); say(f, `      ${t.name} grows angry (Emboldened×${S.get(t, 'Emboldened').n})`); }
    }
    if (r.killed || t.out) { if (!t.corpse) kills.push(t); }
    else { if (sp.executeBelow && !t.merc && t.hp / t.maxHp < sp.executeBelow) { say(f, `      ${t.name} is executed`); knockOut(f, t, u); kills.push(t); } else if (r.dealt > 0) riposte(f, t, u); }
  };
  if (power || ab.dmg) {
    for (let h = 0; h < (ab.hits || 1); h++) {
      const x = doFlip(); fr ||= x;
      if (u.merc && f.log) say(f, `      ${x.crit ? 'CRIT ' : ''}${x.row} ${x.heads}/${x.n} × ${Math.round(power * 100)}%`);
      ts.ids.forEach((id, i) => { const t = f.units[id]; if (!t.out) strike(t, ts.shares?.[i] ?? 1, x); });
    }
    if (sp.onKill?.carry && kills.length && fr) { const nx = targetSets(f, u, ab)[0]; if (nx) { say(f, `      the swing carries on`); strike(f.units[nx.main ?? nx.ids[0]], 1, fr); } }
  } else if (o.fr) fr = o.fr;
  else if (u.merc && (ab.heal || ab.shield || sp.shieldSelf || sp.healSelf || sp.cashIn || sp.hurtAlly || sp.guardShield || (ab.statuses || []).some(s => S.ST[s.k]?.dot || S.ST[s.k]?.hot) || (P.landRule === 'attackHeads' && ab.target?.side === 'foe'))) {
    fr = doFlip(); if (f.log) say(f, `      ${fr.crit ? 'CRIT ' : ''}${fr.row} ${fr.heads}/${fr.n}`);
  }
  const fctx = { ...ctx, heads: fr?.heads, crit: fr?.crit }, amt = (pw, extra = 1) => (u.merc ? (fr?.heads ?? 0) * pw * P.hit * emp * extra : pw * emp * extra);
  for (const id0 of ts.ids) {
    const id = took.get(id0) ?? id0, t = f.units[id]; if (t.out) continue;   // a guard takes the whole hit: its statuses and stress too
    if (ab.heal) { let a = amt(ab.heal, (sp.triage ? 1 + sp.triage * (1 - t.hp / t.maxHp) : 1) * (sp.desperate ? 1 + sp.desperate * (1 - u.hp / u.maxHp) : 1));
      if (u.gear || t.gear) a *= (u.gear ? u.gear.healMult(u, t) : 1) * (t.gear?.recvMult || 1);
      if (P.healCap && u.merc && ab.target?.side === 'ally') a = Math.min(a, P.healCap * t.maxHp * (ab.target.area === 'all' ? 0.5 : 1));   // round 3 option: heal size capped vs the target's max HP
      const h = heal(f, t, a); if (u.gear?.overShield && a > h) shieldAdd(f, t, u.gear.overShield * (a - h)); say(f, `      ${t.name} +${h} HP (${hpStr(t)})`); }
    if (ab.shield) { const s = shieldAdd(f, t, amt(ab.shield) * (u.gear?.shieldMult || 1) * (t.gear?.recvMult || 1)); say(f, `      ${t.name} +${s} shield`); }
    if (t.merc && ab.stress && t.side !== u.side) { addStress(f, t, ab.stress); say(f, `      ${t.name} +${ab.stress} stress (${t.stress})`); }
    if (ab.stressHeal && !(sp.stressOthers && t === u)) addStress(f, t, -ab.stressHeal);
    if (sp.hurtAlly && t.side === u.side) { const d = rnd(f, damageOf(f, u, { type: ab.type || 'Physical' }, t, (fr?.heads ?? 0) * sp.hurtAlly * P.hit, false)); hit(f, u, t, d, { say: n => `      ${t.name} −${n} ${ab.type || 'Physical'} (${hpStr(t)})` }); if (t.out) continue; }
    if (sp.consume && t.side !== u.side) for (const s of t.st.filter(s => S.isNeg(s.k))) S.drop(f, t, s, false);
    for (const s of ab.statuses || []) if (s.to !== 'self' && (s.to !== 'main' || id0 === ts.main)) applyStatus(f, u, t, s, fctx);
    if (sp.onStatus && id0 === ts.main && S.has(t, sp.onStatus.k)) { for (const s of sp.onStatus.statuses || []) applyStatus(f, u, t, s, fctx); if (sp.onStatus.end) { S.dropAll(f, t, sp.onStatus.k); say(f, `      ${t.name}'s ${sp.onStatus.k} ends`); } }
    if (sp.cashIn) { const c = sp.cashIn, ins = t.st.filter(s => (c.k === 'debuff' ? S.isNeg(s.k) : s.k === c.k)), cnt = c.count === 'n' ? ins.reduce((a, s) => a + s.n, 0) : ins.length;
      ins.forEach(s => S.drop(f, t, s, false));
      if (cnt) { say(f, `      ${t.name} cashes in ${cnt} ${c.k}`); if (c.heal) say(f, `      ${t.name} +${heal(f, t, amt(c.heal, cnt))} HP (${hpStr(t)})`); if (c.shield) say(f, `      ${t.name} +${shieldAdd(f, t, amt(c.shield, cnt))} shield`); if (c.shieldSelf) cashSelf += cnt; } }
    if (sp.cleanse) { const neg = t.st.filter(s => S.isNeg(s.k) && (sp.cleanse === 'all' || sp.cleanse === 'one' || sp.cleanse.includes(s.k))); for (const s of sp.cleanse === 'one' ? neg.slice(0, 1) : neg) S.drop(f, t, s, false); if (neg.length) say(f, `      ${t.name} cleansed`); }
    if (sp.burst) { const ins = t.st.filter(s => s.k === sp.burst), tot = ins.reduce((a, s) => a + s.pot * s.n, 0); ins.forEach(s => S.drop(f, t, s, false));
      if (tot) { if (S.ST[sp.burst]?.hot) say(f, `      ${t.name} +${heal(f, t, tot)} HP at once`); else hit(f, u, t, tot, { dot: true, say: n => `      ${t.name} takes all its ${sp.burst}: −${n} (${hpStr(t)})` }); } }
    if (sp.allyCooldowns) for (const k in t.cd) t.cd[k] = Math.max(0, t.cd[k] + sp.allyCooldowns);
    if (sp.extraTurn && t !== u) { f.queue.unshift(t.id); say(f, `      ${t.name} acts again next`); }
    if (sp.allyMove) { const d = sp.allyMove === 'either' ? bestDir(f, t) : sp.allyMove, m = shift(f, t, d); if (m) { say(f, `      ${t.name} moves ${d > 0 ? 'forward' : 'back'}`); for (const s of (d > 0 ? sp.onForward : sp.onBack) || []) applyStatus(f, u, t, s, fctx); } }
  }
  const main = ts.main != null ? f.units[ts.main] : null;
  if (main && !main.out && main.side !== u.side) { if (sp.push && shift(f, main, -sp.push)) say(f, `      ${main.name} is pushed back`); if (sp.pull && shift(f, main, sp.pull)) say(f, `      ${main.name} is pulled forward`); }
  if (sp.swap && ts.ids.length === 2) { const L = f.lines[u.side], [a, b] = ts.ids.map(i => L.indexOf(i)); if (a >= 0 && b >= 0 && !ts.ids.some(i => S.has(f.units[i], 'Grappled'))) { [L[a], L[b]] = [L[b], L[a]]; say(f, `      swap`); } }
  if (spreadSrc) { const st = spreadSrc.st || (main0 && S.get(main0, sp.spread)); if (st) for (const id of spreadSrc.nb) { const x = f.units[id]; if (!x.out) { S.add(f, x, { k: st.k, n: st.n, pot: st.pot }); say(f, `      ${sp.spread} spreads to ${x.name}`); } } }
  for (const s of [...(ab.self || []), ...(ab.statuses || []).filter(s => s.to === 'self')]) applyStatus(f, u, u, s, fctx);
  if (sp.guardShield) { const g = S.get(u, 'Guarding'); if (g) g.shieldPer = amt(sp.guardShield); }
  if (cashSelf) say(f, `      ${u.name} +${shieldAdd(f, u, amt(sp.cashIn.shieldSelf, cashSelf))} shield`);
  for (const k of sp.endSelf || []) S.dropAll(f, u, k);
  if (sp.perSelf?.end) S.dropAll(f, u, sp.perSelf.k);
  if (ling) S.spend(f, u, 'Lingering');
  if (sp.shieldSelf) say(f, `      ${u.name} +${shieldAdd(f, u, amt(sp.shieldSelf) * (u.gear ? u.gear.shieldMult * u.gear.recvMult : 1))} shield`);
  if (sp.healSelf) say(f, `      ${u.name} +${heal(f, u, amt(sp.healSelf) * (u.gear ? u.gear.healMult(u, u) * u.gear.recvMult : 1))} HP`);
  if (sp.selfStressHeal) addStress(f, u, -sp.selfStressHeal);
  if (sp.cooldowns) for (const k in u.cd) if (k !== ab0.name) u.cd[k] = Math.max(0, u.cd[k] + sp.cooldowns);
  if (sp.summon) for (let i = 0; i < (sp.summon.n || 1); i++) summon(f, u.side, sp.summon.def);
  if (kills.length && sp.onKill) { const k = sp.onKill; if (k.heal) say(f, `      ${u.name} +${heal(f, u, amt(k.heal))} HP`); for (const s of k.self || []) applyStatus(f, u, u, s, fctx); }
  if (sp.move && !sp.moveFirst) selfMove(f, u, sp.move);
  if (ab.allies && ts.ally && !u.out) useAbility(f, u, ab.allies, ts.ally, true, { sub: true, fr: fr || { heads: 0, n: 0 } });   // the rider: support part, same flip
  if (o.sub) return;
  // spend per-use counts
  const use = k => { const s = S.get(u, k); if (s && had.has(s)) S.spend(f, u, k); };   // a buff gained during this action (Emboldening Kill) is kept
  if (power || ab.dmg) { use('Emboldened'); use('Keen'); if (!u.merc) { use('Blinded'); use('Blessed'); } }
  if (emp > 1) use('Empowered');
  if (u.merc && fr) { use('Blessed'); use('Blinded'); }
  const hd = S.get(u, 'Hidden'); if (hd && dealt > 0 && !(kills.length && sp.onKill?.stayHidden)) { if (hd.pot > 0) hd.pot--; else S.drop(f, u, hd, false); }
}

// ---------- foe AI
const WHEN = { allyHurt: (f, u) => line(f, u.side).some(x => x.hp / x.maxHp < f.P.foeHealAt), selfHurt: (f, u) => u.hp / u.maxHp < 0.5,
  noMarked: (f, u) => !line(f, other(u.side)).some(x => S.has(x, 'Mark')), markedExists: (f, u) => line(f, other(u.side)).some(x => S.has(x, 'Mark')) };
function pickByRule(f, u, ab, tss) {
  const M = t => f.units[t.main ?? t.ids[0]], by = (fn, lo = true) => { const v = tss.map(t => fn(M(t))), best = lo ? Math.min(...v) : Math.max(...v); return pickR(f, tss.filter((t, i) => v[i] === best)); };
  switch (ab.rule || f.P.foeRule) {
    case 'front': return by(x => rankOf(f, x)); case 'back': return by(x => rankOf(f, x), false);
    case 'lowestHp': return by(x => x.hp + x.shield); case 'lowestPct': return by(x => x.hp / x.maxHp);
    case 'highestThreat': return by(x => x.threat, false); case 'stressed': return by(x => x.stress || 0, false);
    case 'marked': { const m = tss.filter(t => S.has(M(t), 'Mark')); return pickR(f, m.length ? m : tss); }
    case 'healer': { const m = tss.filter(t => M(t).healer); return pickR(f, m.length ? m : tss); }
    default: return pickR(f, tss);
  }
}
// round 3 (R9): a payoff = an ability that cashes a Mark (moreVs Mark or pick 'marked'); aimed at a Marked merc it is planned at round start and shown
export const isPayoff = ab => ab.target?.pick === 'marked' || [].concat(ab.special?.moreVs || []).some(m => m.k === 'Mark');
function planPayoff(f, u) {
  if (u.intent || u.out || S.has(u, 'Stun')) return;
  for (const ab of u.abilities) { if (!isPayoff(ab) || !usable(f, u, ab)) continue; const tss = targetSets(f, u, ab).filter(t => S.has(f.units[t.main ?? t.ids[0]], 'Mark'));
    if (tss.length) { const ts = pickR(f, tss); u.intent = { ab, main: ts.main ?? ts.ids[0] }; return; } }
}
// big intent (telegraph rule, x5): flagged big (mechanic ults, Charged Blow), or ≥ 30% (single) / 20% (area) of the average living merc's max HP
export function isBigIntent(f, x, it) {
  const ab = it?.ab; if (!ab) return false; if (ab.big) return true; const ms = line(f, 'm'), mhp = ms.reduce((s, m) => s + m.maxHp, 0) / Math.max(1, ms.length);
  return (ab.dmg || 0) * (ab.hits || 1) >= (ab.target?.area === 'all' ? 0.2 : 0.3) * mhp;
}
// u.intent = the foe's next action (shown), u.intent2 = a 2-action foe's second (shown, round 2). Using the first moves the second up.
export function foeChoose(f, u) {
  const it = u.intent; u.intent = u.intent2 || null; u.intent2 = null;
  if (it && usable(f, u, it.ab)) { const tss = targetSets(f, u, it.ab); if (tss.length) return { kind: 'ab', ab: it.ab, ts: tss.find(t => t.main === it.main && t.main != null) || pickByRule(f, u, it.ab, tss), shown: true }; }
  const opts = [];
  for (const ab of u.abilities) {
    if (!usable(f, u, ab)) continue; const w = ab.when && (typeof ab.when === 'function' ? ab.when(f, u) : WHEN[ab.when](f, u)); if (ab.when && !w) continue;
    let tss = targetSets(f, u, ab); if (f.P.payoffShown && isPayoff(ab)) tss = tss.filter(t => !S.has(f.units[t.main ?? t.ids[0]], 'Mark'));   // R9: never an unshown payoff on a Marked merc
    if (tss.length) opts.push({ ab, tss, w: ab.weight ?? 1 });
  }
  if (!opts.length) { const fwd = u.abilities.some(a => a.from && Math.min(...a.from) < rankOf(f, u)), L = f.lines[u.side], i = L.indexOf(u.id);
    if (fwd && i > 0) return { kind: 'move', dir: 1 }; if (!fwd && i < L.length - 1) return { kind: 'move', dir: -1 }; return { kind: 'pass' }; }
  let r = rand(f) * opts.reduce((s, o) => s + o.w, 0), o = opts[0]; for (const x of opts) { r -= x.w; if (r <= 0) { o = x; break; } }
  return { kind: 'ab', ab: o.ab, ts: pickByRule(f, u, o.ab, o.tss) };
}

// ---------- fight
function place(f, u, side) { u.id = f.units.length; u.side = side; u.out = false; f.units.push(u); f.lines[side].push(u.id); }
function resetForFight(u) { u.st = u.broke ? [{ k: u.broke, n: 1, pot: 0 }] : []; u.cd = {}; u.usesB = {}; u.shield = 0; u.tookSince = 0; u.lastAttacker = null; u.intent = u.intent2 = u.countdown = null; u.down = false; u.held = false; u.dotRound = u.tickRound = 0; }
// mercs: merc defs or merc units (a quest passes its units so HP/stress/uses carry); foes: foe defs
export function newFight({ mercs, foes, seed = 1, params = P0, log = true, events = false }) {
  const f = { P: params, units: [], lines: { m: [], f: [] }, round: 0, queue: [], rs: seed | 0, log: log ? [] : null, ev: events ? [] : null, result: null, cur: null, stopRound: 0 };
  for (const m of mercs) { const u = m.merc ? m : mercUnit(m, params); resetForFight(u); place(f, u, 'm'); }
  const names = {}; for (const d of foes) names[d.name] = (names[d.name] || 0) + 1;
  const seen = {}; for (const d of foes) { const u = foeUnit(d, params); if (names[d.name] > 1) u.name += ' ' + 'ABCDEFGH'[(seen[d.name] = (seen[d.name] || 0) + 1) - 1]; place(f, u, 'f'); }
  return f;
}
function checkEnd(f) { if (f.result) return; if (!f.lines.f.some(id => !f.units[id].corpse)) f.result = 'win'; else if (!f.lines.m.length) f.result = 'loss'; }
function startRound(f) {
  f.round++; emit(f, 'round', {}); const at = f.log?.length;
  for (const u of f.units) if (!u.out && u.corpse && u.until < f.round) { u.out = true; const L = f.lines[u.side]; L.splice(L.indexOf(u.id), 1); say(f, `  ${u.name} crumbles away`); }
  const live = f.units.filter(u => !u.out && !u.corpse);
  for (const u of live) fire(f, u, 'onRoundStart');
  const order = [];
  for (const u of f.units) if (!u.out && !u.corpse) {
    let s; if (u.merc) { const p = clamp(f.P.headsBase + f.P.lukPerPoint * (u.attrs.LUK - 10), ...f.P.headsClamp); s = 0; const nd = u.attrs.DEX + (u.gear ? u.gear.speed(f, u) : 0); for (let i = 0; i < nd; i++) s += rand(f) < p; } else s = u.speed;
    s += S.speedShift(u); for (let k = 0; k < (u.actions || 1); k++) order.push({ id: u.id, s: s - k * f.P.secondActionGap, r: rand(f) });
  }
  order.sort((a, b) => b.s - a.s || a.r - b.r); f.queue = order.map(o => o.id);
  for (const u of f.units) if (!u.out && u.intents) {   // every action of an intents foe is planned and shown at round start (both of a boss's)
    const a = foeChoose(f, u); u.intent = a.kind === 'ab' ? { ab: a.ab, main: a.ts.main } : null;
    if ((u.actions || 1) > 1) { const it1 = u.intent, cd0 = u.cd[it1?.ab.name]; if (it1?.ab.cd) u.cd[it1.ab.name] = 99; u.intent = null;   // the second pick can't repeat a cooldown move
      const b = foeChoose(f, u); if (it1?.ab.cd) u.cd[it1.ab.name] = cd0 || 0; u.intent = it1; u.intent2 = b.kind === 'ab' ? { ab: b.ab, main: b.ts.main } : null; }
  }
  if (f.P.payoffShown) for (const u of f.units) if (!u.out && !u.merc && !u.corpse && !u.intents) planPayoff(f, u);
  if (f.log) {
    const hs = f.log.splice(at);   // round-start hook lines go under the round header
    say(f, `\n── Round ${f.round} ── order: ${order.map(o => `${f.units[o.id].name} ${+o.s.toFixed(1)}`).join(', ')}`);
    for (const side of ['m', 'f']) line(f, side).forEach((u, i) => say(f, `   ${side === 'm' ? 'M' : 'F'}${rankOf(f, u)}${u.size > 1 ? '-' + (rankOf(f, u) + 1) : ''} ${u.name.padEnd(14)} ${bar(u)} ${hpStr(u)}${u.merc ? ` st ${u.stress}` : ''}${u.held ? ' HELD' : ''}${u.st.length ? ' [' + u.st.map(S.short).join(', ') + ']' : ''}${[u.intent, u.intent2].filter(Boolean).map(it => ` intends ${it.ab.name}${it.main != null ? ' → ' + f.units[it.main].name : ''}`).join(', then')}${u.countdown ? ` [${u.countdown.ab.name} in ${u.countdown.in}]` : ''}`));
    f.log.push(...hs);
  }
}
const bar = u => { const n = Math.round((10 * u.hp) / u.maxHp); return '█'.repeat(n) + '░'.repeat(10 - n); };
function turnStart(f, u) { // DoTs and Regen tick once per round (a 2-action foe or an extra turn doesn't tick them twice)
  if (u.dotRound !== f.round) for (const s of (u.dotRound = f.round, [...u.st])) {
    const m = S.ST[s.k]; if (!m?.dot && !m?.hot) continue;
    if (m.dot) { const d = rnd(f, s.pot * (f.P.dotIgnoresDefense ? 1 : 1 - S.defOf(u, m.dot))); hit(f, null, u, d, { dot: true, say: n => `  ${u.name} ${s.k} −${n} (${hpStr(u)})` }); }
    else say(f, `  ${u.name} Regen +${heal(f, u, s.pot)} (${hpStr(u)})`);
    if (--s.n <= 0) S.drop(f, u, s, true); if (u.out) return false;
  }
  fire(f, u, 'onTurnStart'); if (u.out || f.result) return false;
  if (u.held) { emit(f, 'lost', { id: u.id, why: 'held' }); say(f, `  ${u.name} is held captive and loses the turn`); endTurn(f, u); return false; }   // u.held: set by a hook (hostage boss)
  if (S.has(u, 'Stun')) { S.spend(f, u, 'Stun'); S.add(f, u, { k: 'StunResist', n: f.P.stunResistRounds }); emit(f, 'lost', { id: u.id, why: 'stun' }); say(f, `  ${u.name} is stunned and loses the turn`);
    if (!u.merc) { const lost = u.intent; u.intent = u.intent2 || null; u.intent2 = null;   // the stunned action is gone; a landed stun also interrupts the shown big move
      if (u.intent && isBigIntent(f, u, u.intent)) { say(f, `  ${u.name}'s ${u.intent.ab.name} is INTERRUPTED`); u.intent = null; }
      else if (lost && isBigIntent(f, u, lost)) say(f, `  ${u.name}'s ${lost.ab.name} is INTERRUPTED`); }
    endTurn(f, u); return false; }
  return true;
}
// end of a turn: cooldowns and round counts tick after the unit's LAST turn of the round (a 2-action foe ticks once a round, like everyone);
// round counts at most once a round; statuses gained this turn skip the tick (statuses.mjs tickRounds)
function endTurn(f, u) {
  const last = !f.queue.includes(u.id);
  if (last) for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
  if (last && u.tickRound !== f.round && !u.out) { u.tickRound = f.round; S.tickRounds(f, u); }
  S.clearFresh(u); f.acting = null; u.tookSince = 0; emit(f, 'endTurn', { id: u.id, hp: u.hp, maxHp: u.maxHp }); checkEnd(f);
}
// run until a merc must decide (returns it) or the fight ends (null). f.stopRound: rollouts stop at that round.
export function advance(f) {
  while (!f.result) {
    if (f.cur != null) return f.units[f.cur];
    if (!f.queue.length) { if (f.stopRound && f.round >= f.stopRound) return null; if (f.round >= f.P.roundCap) { f.result = 'cap'; break; } startRound(f); continue; }
    const u = f.units[f.queue.shift()]; if (u.out) continue; f.acting = u.id; if (!turnStart(f, u)) continue; emit(f, 'turn', { id: u.id });
    if (u.merc) {
      if (S.has(u, 'Breakdown') && rand(f) < f.P.breakdownRandom) { say(f, `  ${u.name} breaks down and acts at random`); act(f, u, pickR(f, legalActions(f, u))); continue; }
      f.cur = u.id; return u;
    }
    act(f, u, foeChoose(f, u));
  }
  return null;
}
export function act(f, u, a) {
  f.cur = null;
  if (a.kind === 'ab' && a.quick) {   // P.support quick: the squad's one quick card this round; the merc then takes its main action (no turn end in between)
    f.quickRound = f.round; useAbility(f, u, a.ab, a.ts, false, { quick: true });
    if (!u.out && !f.result) { f.cur = u.id; return; }
  } else if (a.kind === 'ab') {
    const echo = S.has(u, 'Echo'); useAbility(f, u, a.ab, a.ts, false, { shown: a.shown });
    if (u.gear) { if (u.gear.cdSkip && a.ab.cd && rand(f) < u.gear.cdSkip) u.cd[a.ab.name] = 0; if (u.gear.twice && !u.out && !f.result && rand(f) < u.gear.twice) f.queue.unshift(u.id); }
    if (echo && !u.out && !f.result && S.has(u, 'Echo')) { S.spend(f, u, 'Echo'); // repeat: same targets if all still stand, else the first legal set
      const ts = a.ts.ids.every(i => !f.units[i].out) ? a.ts : actionSets(f, u, a.ab)[0]; if (ts && occ(f, u, a.ab.from)) useAbility(f, u, a.ab, ts, true); }
  }
  else if (a.kind === 'move') { const m = shift(f, u, a.dir); say(f, `  ${u.name} ${m ? `moves ${a.dir > 0 ? 'forward' : 'back'} to rank ${rankOf(f, u)}` : 'is held in place'}`); }
  else say(f, `  ${u.name} waits`);
  endTurn(f, u);
}
export function runFight(f, policy) { let u; while ((u = advance(f))) act(f, u, policy(f, u)); if (f.log) say(f, `\n== ${f.result.toUpperCase()} after ${f.round} rounds ==`); return f.result; }
const cloneUnit = u => ({ ...u, st: u.st.map(s => ({ ...s })), cd: { ...u.cd }, usesB: { ...u.usesB }, usesQ: { ...u.usesQ }, intent: u.intent && { ...u.intent }, intent2: u.intent2 && { ...u.intent2 }, countdown: u.countdown && { ...u.countdown } });
export const clone = f => ({ ...f, units: f.units.map(cloneUnit), lines: { m: [...f.lines.m], f: [...f.lines.f] }, queue: [...f.queue], log: null, ev: null });
export function summary(f) {
  const ms = f.units.filter(u => u.merc);
  const fs = f.units.filter(u => !u.merc && !u.corpse);
  return { result: f.result, rounds: f.round, hpFrac: ms.reduce((s, u) => s + u.hp, 0) / ms.reduce((s, u) => s + u.maxHp, 0),
    downed: ms.filter(u => u.down).length, stress: ms.reduce((s, u) => s + u.stress, 0) / ms.length, foeHpFrac: fs.reduce((s, u) => s + u.hp, 0) / fs.reduce((s, u) => s + u.maxHp, 0) };
}

// ---------- quest: fights in a row; HP, stress, per-quest uses, Death's Door carry; downed mercs rise after a won fight, injured
export function runQuest({ mercs, fights, policy, seed = 1, params = P0, log = false }) {
  const units = mercs.map(d => (d.merc ? d : mercUnit(d, params))), out = [];
  for (let i = 0; i < fights.length; i++) {
    const f = newFight({ mercs: units, foes: fights[i], seed: seed * 7919 + i, params, log }); runFight(f, policy);
    out.push({ ...summary(f), log: f.log });
    if (f.result !== 'win') break;
    betweenFights(units, params);
  }
  return { won: out.length === fights.length && out.at(-1).result === 'win', fights: out, units };
}

// after a won quest fight: downed mercs rise injured, Death's Door clears, optional rest heal (also used by metrics.mjs runQuestM)
export function betweenFights(units, params = P0) {
  for (const u of units) {
    if (u.down) { u.down = false; u.hp = Math.max(1, Math.round(params.riseHp * u.maxHp)); u.injured = true; }
    if (u.dd && params.ddClearsAfterFight) { u.dd = false; u.hp = Math.max(1, u.hp); }
    if (params.restHeal) u.hp = Math.min(u.maxHp, u.hp + Math.round(params.restHeal * u.maxHp));
    u.held = false;
  }
}
// hook hits from a foe on a merc (mod bursts, mechanic hits) obey the untelegraphed cap (o.shown: the telegraphed one)
const apiHit = (f, src, t, amt, o = {}) => hit(f, src, t, o.dot ? amt : Math.min(amt, Math.floor(capOf(f, src, t, o.shown))), o);
// between two quests of a chain (P.chain): downed mercs rise, chainHeal of the missing HP returns, stress eases by chainStress; per-quest uses refill.
// A merc whose stress fell below 100 is no longer Resolved/Broken (it rolls again at the next 100).
export function betweenQuests(units, params = P0) {
  for (const u of units) {
    if (u.down || u.out) { u.down = false; u.out = false; u.hp = Math.max(u.hp, Math.max(1, Math.round(params.riseHp * u.maxHp))); }
    u.dd = false; u.hp = Math.max(1, Math.min(u.maxHp, u.hp + Math.round(params.chainHeal * (u.maxHp - u.hp)))); u.held = false;
    u.stress = clamp((u.stress || 0) - params.chainStress, 0, 100); if (u.stress < 100) u.broke = null; u.usesQ = {};
  }
}
export const api = { hit: apiHit, heal, shield: shieldAdd, addStatus: (f, src, t, spec) => applyStatus(f, src, t, spec, {}), addStress, summon, flee, emit, rand,
  log: say, alive: (f, side) => line(f, side), allies: (f, u) => line(f, u.side), foes: (f, u) => line(f, other(u.side)), rankOf };
