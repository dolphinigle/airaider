// E-0012 R3 bosses v2: boss mechanic modules, escort layouts, the 'aware' player, action tags (throwaway design tool; imports the sim, changes no shared file).
// A boss fight = the round-2 frame (enemies.mjs buildBoss 'super': size 2, 2 shown actions, HP K.bossHp × a pack) + ONE mechanic module + escorts from ONE budget (K.escort).
//   arm = 'mech' or 'mech@layout'.  mech: super | countdown | core-noregrow | core-window | crew | hostage | mirror | phase | summoner | breaker
//   layout (escorts, same budget): back (ranks 3-4 behind the boss) | front (ranks 1-2, boss at 3-4) | split (one at 1, boss 2-3, one at 4) | flee (back, and they flee when the boss falls) | none
//   o.dmgX scales the boss's regular actions (its kit and the mechanic's ordinary moves, NOT the mechanic's telegraphed ult): the one knob that tunes each arm to the frame's odds.
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { heuristic, score } from '../sim/policy.mjs';
import { K, setK, F, H, ROLES, FAMILIES, buildBoss, buildFoe, threatOf, rng, mercHP } from '../sim/enemies.mjs';
import { FEATS } from './x5-mechanics.mjs';

// ---------- R1 level slope (F() in enemies.mjs is still flat): scale K.dmg at this level, once per process (as r1-calibration.mjs does)
export function slope(L) { if (Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9) setK({ dmg: K.dmg * (1 + (K.dmgPerLv || 0) * (L - 1)) }); }

// ---------- mechanic numbers (R3 defaults)
export const K3 = {
  every: 3, doom: 2.2,          // countdown: Doom every 3 rounds on the merc in ONE shown rank, 2.2 F (the 50% shown cap binds)
  expose: 0.3, window: 2, regrow: 3, wallHp: 0.6,   // core-window: a wall's death exposes the core (+30% taken, unguarded) for 2 rounds; walls regrow every 3 rounds at 60%
  load: 6, shot: 1.0, call: 4,  // crew: crew load 1 a round each; at 6 the Big Shot (1.0 F on every merc, shown); fresh crew every 4 rounds while < 2
  holdShield: 0.5,              // hostage: the boss takes 50% less while it holds a merc; a fresh debuff on it breaks the grip; the hold costs the merc 1 turn at most
};
const r1 = x => Math.round(x * 10) / 10;
const LAYI = { back: 1, front: 2, split: 3, flee: 4, none: 5 };
const roomFor = (f, u) => f.lines[u.side].reduce((s, id) => s + f.units[id].size, 0) < 4;
const toFront = (f, u) => { const L = f.lines[u.side]; L.splice(L.indexOf(u.id), 1); L.unshift(u.id); };
const payFrom = (defs, budget) => { const k = budget / defs.reduce((s, d) => s + d.threat, 0); for (const d of defs) { d.hp = Math.max(1, Math.round(d.hp * k)); d.threat *= k; d.reward *= k; } return defs; };
const anyRank = a => (a.from && !a.from.some(r => r >= 3) ? { ...a, from: [1, 2, 3, 4] } : a);

// ---------- escorts: one budget, roles that fit the ranks they stand in
const FRONT = rn => ROLES[rn].ranks.some(q => q <= 2), BACK = rn => ROLES[rn].ranks.some(q => q >= 3);
function pickEsc(L, budget, r, fam, want, n, rank0, out = []) {
  const pool = FAMILIES[fam].roles.filter(x => want(x) && !ROLES[x].size && x !== 'Marker' && x !== 'Payoff'); let left = budget - out.reduce((s, d) => s + threatOf(d.role), 0);
  for (let i = 0; i < n; i++) { const c = pool.filter(x => threatOf(x) <= left + 0.35 && !(ROLES[x].healer && out.some(d => ROLES[d.role].healer)) && !(ROLES[x].horror && out.some(d => ROLES[d.role].horror)));
    if (!c.length) break; const rn = c[Math.floor(r() * c.length)]; out.push(buildFoe(L, rn, { family: fam, star: 1, kits: 'fixed', r, rank: rank0 + i, noStun: true })); left -= threatOf(rn); }
  return out;
}
function layoutFoes(L, boss, lay, r, fam) {
  const b = K.escort;
  if (lay === 'none') return [boss];
  if (lay === 'front') { const esc = pickEsc(L, b, r, fam, FRONT, 2, 1); boss.abilities = boss.abilities.map(anyRank); return [...esc, boss]; }
  if (lay === 'split') { const fr = pickEsc(L, b, r, fam, FRONT, 1, 1), bk = pickEsc(L, b, r, fam, BACK, 1, 4, [...fr]).slice(fr.length); return [...fr, boss, ...bk]; }
  const esc = pickEsc(L, b, r, fam, BACK, 2, 3);
  if (lay === 'flee') boss.mods.push({ name: 'flee', hooks: { onDeath: [({ f, u, api }) => { for (const x of api.allies(f, u)) api.flee(f, x); }] } });
  return [boss, ...esc];
}

// ---------- the boss fight for one arm
const nTargets = a => { const t = a.target || {}, ar = t.area || 'one'; return ar === 'all' ? Math.min(4, t.ranks?.length ?? 4) : ar === 'pair' ? 2 : ar === 'arc' ? 1 + 2 * (a.splash ?? 0.5) : 1; };
const kitPunch = d => { const at = d.abilities.filter(a => a.dmg && a.name !== 'Flail'); return at.reduce((s, a) => s + a.dmg * (a.hits || 1) * nTargets(a), 0) / Math.max(1, at.length); };
export function bossFoes(L, s, family, arm, o = {}) {
  const [mech, lay0] = arm.split('@'), lay = lay0 || o.layout || 'back', x = o.dmgX ?? 1, seed = s * 7717 + L * 31;
  const base = mech === 'mirror' ? 'mirror' : mech.startsWith('core') ? 'core' : 'super', fr = buildBoss(L, base, { r: rng(seed), family });
  const boss = { ...fr.boss, abilities: fr.boss.abilities.map(a => ({ ...a, ...(a.dmg ? { dmg: r1(a.dmg * x) } : {}) })), mods: [...fr.boss.mods.filter(m => m.name !== 'boss')], name: `${mech} boss` };
  if (mech === 'mirror') { const sup = buildBoss(L, 'super', { r: rng(seed), family }).boss, k = kitPunch({ abilities: sup.abilities.map(a => ({ ...a, dmg: a.dmg && r1(a.dmg * x) })) }) / Math.max(0.1, kitPunch(boss));
    boss.abilities = boss.abilities.map(a => (a.dmg && a.name !== 'Flail' ? { ...a, dmg: r1(a.dmg * k) } : a)); }
  const hooks = {}, add = (h, fn) => (hooks[h] ||= []).push(fn); boss.mods.push({ name: 'mech', hooks });
  const ctx = { L, boss, add, x, family, hit: F(L), r: rng(seed + 1) };
  const own = MECH[mech] ? MECH[mech](ctx, fr) : null;   // a mechanic with its own adds (walls, crew) returns the foe list: its adds ARE the escort budget
  return own || layoutFoes(L, boss, lay, rng(s * 4441 + L * 17 + LAYI[lay] * 101), family);
}

const MECH = {
  super: () => null,
  // COUNTDOWN v2: shown count + shown rank; Doom is a single-target hit on whoever stands in that rank when it fires.
  //   answers: swap a sturdier merc into the rank (or the hurt one out), Guard the merc there, pre-heal/shield/Brace it, stun the boss (interrupts the shown big move)
  countdown: ({ L, add }) => {
    const ults = {}, ult = X => (ults[X] ||= { name: 'Doom', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [X] }, dmg: r1(K3.doom * F(L)), type: 'Physical', when: () => false, big: true });
    add('onRoundStart', ({ f, u, api }) => {
      const ms = E.line(f, 'm'), nm = ms.length; if (!nm) return;
      if (u.doom == null) { u.doom = K3.every; u.doomRank = 1 + Math.floor(api.rand(f) * nm); }
      u.doom--; const X = Math.min(u.doomRank, nm), ab = ult(X);
      if (u.doom > 0) { u.countdown = { in: u.doom, ab }; api.log(f, `  ${u.name}: Doom in ${u.doom} on rank ${X}`); return; }
      u.intent = { ab, main: null }; u.countdown = { in: 0, ab }; u.doomMain = ms[X - 1].id; u.m_shown = (u.m_shown || 0) + 1;
      u.doom = K3.every; u.doomRank = 1 + Math.floor(api.rand(f) * nm); api.log(f, `  ${u.name} READIES DOOM on rank ${X} (${ms[X - 1].name})`); });
    add('onHit', ({ u, other, ab, amount }) => { if (ab?.name !== 'Doom' || !other.merc) return; u.m_hit = (u.m_hit || 0) + 1; u.m_dmg = (u.m_dmg || 0) + amount / other.maxHp;
      if (other.id !== u.doomMain) { if (S.has(other, 'Guarding')) u.m_guard = (u.m_guard || 0) + 1; else u.m_moved = (u.m_moved || 0) + 1; } });
    return null;
  },
  // PROTECTED CORE v2a: the core (boss) stands at 3-4 behind two walls (the escort budget); a living wall guards it; walls NEVER regrow
  'core-noregrow': ({ boss, add }, fr) => { guardHook(add); return [wall(fr.foes[0]), wall(fr.foes[1]), boss]; },
  // PROTECTED CORE v2b: walls regrow every 3 rounds, BUT killing a wall exposes the core for 2 rounds (unguarded, +30% taken). answer: burst in the window
  'core-window': ({ L, boss, add, family }, fr) => {
    boss.window = true;
    guardHook(add);
    add('onRoundStart', ({ f, u, api }) => { if (u.exposed > 0) { u.exposed--; return; } u.wallT = (u.wallT || 0) + 1;
      if (u.wallT % K3.regrow === 0 && api.allies(f, u).filter(y => y.d.wall).length < 2) { const g = wall(buildFoe(L, 'Guard', { family, kits: 'fixed', r: rng(f.round * 97 + u.id), summoned: true, noStun: true })); g.hp = Math.round(g.hp * K3.wallHp);
        const y = api.summon(f, u.side, g); if (y) { toFront(f, y); u.m_regrow = (u.m_regrow || 0) + 1; api.log(f, `  ${u.name} raises a new wall: ${y.name}`); } } });
    add('onHitTaken', ({ u, amount }) => { if (u.exposed > 0) u.m_dmgIn = (u.m_dmgIn || 0) + amount; else u.m_dmgOut = (u.m_dmgOut || 0) + amount; });
    return [wall(fr.foes[0]), wall(fr.foes[1]), boss];
  },
  // CREW v2: boss in front, its crew in the back ranks (the escort budget). Crew load the Big Shot (1 a round each; fires at K3.load, shown with its count).
  //   answers: kill the crew (reach, area), stun the boss when the shot is shown (interrupt), pre-heal/shield, or race the boss (crew leave when it falls)
  crew: ({ L, boss, add, family, r }) => {
    const shot = { name: 'Big Shot', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', area: 'all' }, dmg: r1(K3.shot * F(L)), type: 'Physical', when: () => false, big: true };
    const mk = rr => { const d = buildFoe(L, 'Fodder', { family, kits: 'fixed', r: rr, name: 'Crew', noStun: true }); d.crew = true; return d; };
    add('onRoundStart', ({ f, u, api }) => { const crew = api.allies(f, u).filter(y => y.d.crew).length; u.load = (u.load || 0) + crew;
      if (u.load >= K3.load) { u.load = 0; u.intent = { ab: shot, main: null }; u.countdown = { in: 0, ab: shot }; u.m_shown = (u.m_shown || 0) + 1; api.log(f, `  ${u.name} FIRES THE BIG SHOT this round`); }
      else { u.countdown = { in: crew ? Math.ceil((K3.load - u.load) / crew) : 9, ab: shot }; api.log(f, `  ${u.name}: Big Shot ${u.load}/${K3.load} (${crew} crew)`); }
      u.call = (u.call || 0) + 1; if (u.call % K3.call === 0 && crew < 2) { const y = api.summon(f, u.side, mk(rng(f.round * 31 + u.id))); if (y) { u.m_call = (u.m_call || 0) + 1; api.log(f, `  ${u.name} calls fresh crew`); } } });
    add('onDeath', ({ f, u, api }) => { for (const y of api.allies(f, u)) if (y.d.crew) api.flee(f, y); });
    return [boss, ...payFrom([mk(r), mk(r)], K.escort)];
  },
  // HOSTAGE v2: Seize holds a merc (untargetable, takes nothing, loses ONE turn at most). While it holds, the boss takes 50% less (it hides behind the hostage).
  //   A fresh debuff that lands on the boss (any non-DoT negative status: stun, Weakened, Mark, ...) breaks the grip at once. answers: a debuff, a stun, or wait one round
  hostage: ({ L, boss, add, x }) => {
    boss.abilities.splice(-1, 0, { name: 'Seize', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: r1(0.5 * F(L) * x), type: 'Physical', cd: 4, weight: 4, rule: 'highestThreat',
      when: (f, u) => u.hostage == null && f.round >= 2 && E.line(f, 'm').length > 1 });
    const negs = u => u.st.filter(s => S.isNeg(s.k) && !S.ST[s.k].dot).map(s => s.k), broken = u => u.hostage != null && negs(u).some(k => !u.negKeys.split(',').includes(k));
    const free = (f, u, api, why) => { const m = f.units[u.hostage]; u.hostage = null; if (m) { m.held = false; if (!m.out) api.log(f, `      ${m.name} is free (${why})`); } };
    add('onHit', ({ f, u, other, ab, api }) => { if (ab?.name !== 'Seize' || !other.merc || other.out || u.hostage != null) return;
      other.held = true; u.hostage = other.id; u.negKeys = negs(u).join(','); u.relRound = f.queue.includes(other.id) ? f.round + 1 : f.round + 2; u.m_seize = (u.m_seize || 0) + 1;
      api.log(f, `      ${u.name} SEIZES ${other.name}: it hides behind the hostage (takes ${K3.holdShield * 100}% less) until a debuff lands on it`); });
    const check = ({ f, u, api }) => { if (u.hostage == null) return; const m = f.units[u.hostage]; if (!m || m.out) { u.hostage = null; return; }
      if (broken(u)) { u.m_broke = (u.m_broke || 0) + 1; return free(f, u, api, 'the grip breaks'); } if (f.round >= u.relRound) { u.m_time = (u.m_time || 0) + 1; free(f, u, api, 'released'); } };
    add('onRoundStart', check); add('onTurnStart', check); add('onHitTaken', ({ f, u, api }) => { if (broken(u)) { u.m_broke = (u.m_broke || 0) + 1; free(f, u, api, 'the grip breaks'); } });
    add('takenMore', ({ u }) => (u.hostage != null && !broken(u) ? 1 - K3.holdShield : 1));
    add('onDeath', ({ f, u, api }) => { if (u.hostage != null) free(f, u, api, 'the boss falls'); });
    return null;
  },
  // MIRROR v2: a merc weapon skill's kit (buildBoss 'mirror'), scaled to the frame kit's punch per action (in bossFoes)
  mirror: () => null,
  // PHASE: at 66% / 33% the boss cleanses, gains Raging (20% / 35%) and, from phase 2, a sweep on ranks 1-3. Tuned to the frame by dmgX like every arm.
  phase: ({ add, hit, x }) => {
    add('onHitTaken', ({ f, u, api }) => { const p = u.hp / u.maxHp, ph = p < 0.33 ? 3 : p < 0.66 ? 2 : 1; if (u.out || ph <= (u.phase || 1)) return; u.phase = ph;
      for (const s of [...u.st]) if (S.isNeg(s.k)) S.drop(f, u, s, false); S.add(f, u, { k: 'Raging', n: 99, pot: ph === 2 ? 0.2 : 0.35 });
      if (ph === 2) u.abilities = [...u.abilities, { name: 'Frenzied Sweep', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [1, 2, 3], area: 'all' }, dmg: r1(0.6 * hit * x), type: 'Physical', weight: 3 }];
      api.log(f, `      ${u.name} enters PHASE ${ph} (cleansed, Raging)`); });
    return null;
  },
  // SUMMONER: raises Fodder into empty ranks (cd 1); its summons crumble when it falls. Killing the escorts makes room for summons.
  summoner: ({ L, boss, add, family, r }) => {
    boss.abilities.splice(-1, 0, { name: 'Raise Minions', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'self' }, cd: 1, weight: 3, when: roomFor,
      special: { summon: { def: buildFoe(L, 'Fodder', { family, star: 1, kits: 'fixed', r, summoned: true }), n: 1 } } });
    add('onDeath', ({ f, u, api }) => { for (const y of api.allies(f, u)) if (y.d.summoned) { api.log(f, `      ${y.name} crumbles with its master`); api.hit(f, null, y, y.hp + y.shield); } });
    return null;
  },
  // BREAKER: pulls a back-rank merc forward 2 / pushes the front merc back 2. answers: re-form (moves), mercs whose kits work from several ranks
  breaker: ({ boss, hit, x }) => {
    boss.abilities.splice(-1, 0, { name: 'Upheaval', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [3, 4] }, dmg: r1(0.6 * hit * x), type: 'Physical', weight: 2, special: { pull: 2 } },
      { name: 'Shove', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [1] }, dmg: r1(0.8 * hit * x), type: 'Physical', weight: 2, special: { push: 2 } });
    return null;
  },
};
// core helpers: the core keeps buildBoss('core')'s body and back-rank kit (the clone in bossFoes); R3 hooks replace its round-1 hooks
function guardHook(add) { add('onRoundStart', ({ f, u, api }) => { if (u.exposed > 0) return; const g = api.allies(f, u).find(y => y.d.role === 'Guard'); if (g && !S.has(u, 'Guarded')) api.addStatus(f, g, u, { k: 'Guarded', n: 1 }); }); }
const wall = d => ({ ...d, wall: true, mods: [...(d.mods || []), { name: 'wall', hooks: { onDeath: [({ f, u, api }) => { const c = api.allies(f, u).find(y => y.d.role === 'Boss'); if (!c || c.out) return;
  if (c.d.boss === 'core' && c.d.window) { c.exposed = K3.window; for (const s of [...c.st]) if (s.k === 'Guarded') S.drop(f, c, s, false); S.add(f, c, { k: 'Exposed', n: K3.window + 1, pot: K3.expose }); c.m_expose = (c.m_expose || 0) + 1; api.log(f, `      the core is EXPOSED for ${K3.window} rounds`); }
  c.m_walls = (c.m_walls || 0) + 1; }] } }] });

// ---------- the 'aware' player: the heuristic, plus a generic read of shown RANK-targeted threats (an intent or a countdown due next round):
// a move that puts a sturdier merc into the shown rank (or takes a merc the hit would drop out of it) is valued by the loss it saves, minus the rank fit it costs.
const ehp = t => t.hp + t.shield;
const lossOf = (t, d) => (d >= ehp(t) ? 8 + ehp(t) : d * (1 + (1 - t.hp / t.maxHp)));
function rankThreats(f) {
  const out = [];
  for (const x of f.units) { if (x.merc || x.out) continue;
    for (const it of [x.intent, x.intent2]) if (it?.ab.target?.ranks && (it.ab.target.area || 'one') === 'one' && f.queue.includes(x.id) && E.isBigIntent(f, x, it)) out.push({ x, ab: it.ab, w: 1 });
    if (x.countdown?.in === 1 && x.countdown.ab.target?.ranks) out.push({ x, ab: x.countdown.ab, w: 0.7 }); }
  return out;
}
const fitR = (u, r) => u.abilities.filter(a => !a.from || a.from.includes(r)).length;
export function aware(f, u) {
  const base = heuristic(f, u), th = rankThreats(f); if (!th.length) return base;
  const moves = E.legalActions(f, u).filter(a => a.kind === 'move'); if (!moves.length) return base;
  const L = E.line(f, 'm'), i = L.indexOf(u), bv = score(f, u, base); let best = base, top = bv;
  for (const a of moves) { const j = a.dir > 0 ? i - 1 : i + 1, o = L[j]; if (!o || o.held) continue; const after = [...L]; after[i] = o; after[j] = u; let v = 0;
    for (const { x, ab, w } of th) for (const R of ab.target.ranks) { const t0 = L[R - 1], t1 = after[R - 1]; if (t0 === t1) continue;
      if (t0) v += w * lossOf(t0, E.expectedDamage(f, x, ab, t0, 1, undefined, true)); if (t1) v -= w * lossOf(t1, E.expectedDamage(f, x, ab, t1, 1, undefined, true)); }
    v -= 1.5 * Math.max(0, fitR(u, i + 1) - fitR(u, j + 1)) + 1.5 * Math.max(0, fitR(o, j + 1) - fitR(o, i + 1));
    if (v > top) { top = v; best = a; } }
  return best;
}

// ---------- action tags (what a player does), tallied per decision; 'B:' prefix = a shown big threat was on the board (an answer turn)
const negOn = (ab, k) => (ab.statuses || []).some(s => s.to !== 'self' && (k ? s.k === k : S.isNeg(s.k) && !S.ST[s.k]?.dot && s.k !== 'Stun'));
const selfOr = (ab, k) => [...(ab.statuses || []), ...(ab.self || [])].some(s => s.k === k);
const bigOnBoard = f => f.units.some(x => !x.merc && !x.out && (([x.intent, x.intent2].some(it => it && E.isBigIntent(f, x, it)) && f.queue.includes(x.id)) || (x.countdown && x.countdown.in <= 1)));
export function tags(f, u, a) {
  if (a.kind !== 'ab') return [a.kind];
  const ab = a.ab, ids = a.ts.ids.map(i => f.units[i]), foe = ids.filter(t => !t.merc), boss = foe.some(t => t.d?.role === 'Boss'), out = [];
  if (E.isAttack(ab)) { out.push(boss ? 'hitBoss' : 'hitAdd'); if (foe.length > 1) out.push('area'); }
  if (foe.length && negOn(ab, 'Stun')) out.push(boss ? 'stunBoss' : 'stunAdd');
  if (foe.length && negOn(ab)) out.push(boss ? 'debuffBoss' : 'debuffAdd');
  if (ab.special?.push || ab.special?.pull) out.push('displace');
  if (selfOr(ab, 'Guarded')) out.push('guard'); if (selfOr(ab, 'Taunting')) out.push('taunt'); if (selfOr(ab, 'Braced')) out.push('brace');
  if (ab.heal && ab.target?.side !== 'foe') out.push('heal'); if (ab.shield || ab.special?.shieldSelf) out.push('shield');
  if (ab.special?.move || ab.special?.swap || ab.special?.allyMove) out.push('move');
  return out.length ? out : ['other'];
}
export const tally = (pol, out) => (f, u) => { const a = pol(f, u), b = bigOnBoard(f); out.n = (out.n || 0) + 1; if (b) out.B = (out.B || 0) + 1;
  for (const t of tags(f, u, a)) { out[t] = (out[t] || 0) + 1; if (b) out['B:' + t] = (out['B:' + t] || 0) + 1; } return a; };

// ---------- mechanic counters at fight end (boss unit m_* fields + events)
export function mechStats(f) {
  const b = f.units.find(u => !u.merc && u.d?.role === 'Boss'); if (!b) return {};
  const o = {}; for (const k of Object.keys(b)) if (k.startsWith('m_')) o[k.slice(2)] = +b[k].toFixed?.(3) || b[k];
  const ev = f.ev || []; o.bossStun = ev.filter(e => e.t === 'lost' && e.id === b.id && e.why === 'stun').length;
  o.ult = ev.filter(e => e.t === 'use' && e.id === b.id && (e.ab === 'Doom' || e.ab === 'Big Shot')).length;
  o.addDeaths = ev.filter(e => e.t === 'death' && e.id !== b.id).length; o.disp = ev.filter(e => e.t === 'use' && e.id === b.id && (e.ab === 'Upheaval' || e.ab === 'Shove')).length;
  o.summons = ev.filter(e => e.t === 'use' && e.id === b.id && e.ab === 'Raise Minions').length;
  return o;
}

// ---------- kits: FEATS (x5) + debuff (equips a non-DoT negative status for foes, from its rank)
const eqC = new WeakMap(), eq = d => { if (!eqC.has(d)) eqC.set(d, E.equip(d)); return eqC.get(d); };
FEATS.debuff = (d, r) => eq(d).some(a => (!a.from || a.from.includes(r)) && a.target?.side === 'foe' && negOn(a));
