// E-0012 round 3, Q3: bosses v3 + persistent foe synergy (throwaway design tool; imports the sim, changes no shared file, writes only raw/q3-*).
// Bed = the round-3 baseline at the files' defaults (Q1 DD-aligned math, R6 cap order offense → cap → defense, R3 own-attack riders, R4 heals, bossHp 1.5, bossDmg 0.8).
// (a) BOSSES v3: the frame (buildBoss 'super': size 2, 2 shown actions) + ONE mechanic + escorts from ONE budget (K.escort; walls / crew are paid from it).
//     Every boss action is sized from hit = F(L) × K.bossDmg (round-2 R3 forgot bossDmg on the ults). o.dmgX scales the boss's ordinary moves, never the shown ult.
//   node exp/q3-bosses-synergy.mjs tune  [L=5 n=300 S0=5000 grid=...]          dmgX per arm → the frame's boss win (heuristic, carried state) → raw/q3-tune.json
//   node exp/q3-bosses-synergy.mjs main  L=5 [n=400 S0=6000 rn=40]            every arm: T1 T3 T4 T5 T7, aware (+ each answer alone), rollout, action mix → raw/q3-main-L<L>.json
//   node exp/q3-bosses-synergy.mjs kits  L=5 [n=200 S0=7000]                  squads WITH vs WITHOUT reach/healer/control/tank/debuff (20 recruits) → raw/q3-kits-L<L>.json
// (b) PERSISTENT SYNERGY: a rule pack (1★, fixed kits) + one carrier (front unit or back unit) holding one persistent effect; paired policies.
//   node exp/q3-bosses-synergy.mjs syn   L=5 [n=600 S0=8000 rn=0]              → raw/q3-syn-L<L>.json
//   node exp/q3-bosses-synergy.mjs report [what=tune,main,kits,syn]            tables from the raw json
//   node exp/q3-bosses-synergy.mjs log arm=countdown L=5 s=6001 [pol=aware]    one boss fight log (or syn=commander place=back for a synergy fight)
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { naive, heuristic, rollout, score } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, F, H, ROLES, buildBoss, buildFoe, buildPack, buildQuest, budgetFor, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';
import { squadsFor } from './x5-mechanics.mjs';
import './r3-mechanics.mjs';   // side effect: FEATS.debuff (a non-DoT foe debuff usable from the merc's rank)

const SELF = fileURLToPath(import.meta.url), RAW = SELF.replace(/exp\/q3-bosses-synergy\.mjs$/, 'raw/');
const args = process.argv.slice(2), cmd = args[0] || 'report';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const r1 = x => Math.round(x * 10) / 10, pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 0) => (x == null || isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(d));

// ================= (a) boss mechanics v3 =================
export const K3 = { every: 3, doom: 2.5, load: 6, shot: 1.5, call: 4, expose: 0.3, window: 2, regrow: 3, wallHp: 0.6, holdShield: 0.5 };
export const ARMS = ['super', 'countdown', 'phase', 'summoner', 'crew', 'hostage', 'mirror', 'breaker', 'core'];
const payFrom = (defs, budget) => { const k = budget / defs.reduce((s, d) => s + d.threat, 0); for (const d of defs) { d.hp = Math.max(1, Math.round(d.hp * k)); d.threat *= k; d.reward *= k; } return defs; };
const roomFor = (f, u) => f.lines[u.side].reduce((s, id) => s + f.units[id].size, 0) < 4;
const toFront = (f, u) => { const L = f.lines[u.side]; L.splice(L.indexOf(u.id), 1); L.unshift(u.id); };
const nTargets = a => { const t = a.target || {}, ar = t.area || 'one'; return ar === 'all' ? Math.min(4, t.ranks?.length ?? 4) : ar === 'pair' ? 2 : ar === 'arc' ? 1 + 2 * (a.splash ?? 0.5) : 1; };
const kitPunch = abs => { const at = abs.filter(a => a.dmg && a.name !== 'Flail'); return at.reduce((s, a) => s + a.dmg * (a.hits || 1) * nTargets(a), 0) / Math.max(1, at.length); };

export function bossFoes(L, s, family, mech, x = 1) {
  const seed = s * 7717 + L * 31, base = mech === 'mirror' ? 'mirror' : mech === 'core' ? 'core' : 'super', fr = buildBoss(L, base, { r: rng(seed), family }), hit = F(L) * K.bossDmg;
  const boss = { ...fr.boss, abilities: fr.boss.abilities.map(a => (a.dmg ? { ...a, dmg: r1(a.dmg * x) } : { ...a })), mods: fr.boss.mods.filter(m => m.name !== 'boss'), name: mech === 'super' ? fr.boss.name : `${mech} boss`, mechQ: mech };
  if (mech === 'mirror') { const sup = buildBoss(L, 'super', { r: rng(seed), family }).boss, k = kitPunch(sup.abilities) / Math.max(0.1, kitPunch(fr.boss.abilities));   // the frame's punch per action, then dmgX
    boss.abilities = boss.abilities.map(a => (a.dmg && a.name !== 'Flail' ? { ...a, dmg: r1(a.dmg * k) } : a)); }
  const hooks = {}, add = (h, fn) => (hooks[h] ||= []).push(fn); boss.mods.push({ name: 'mech', hooks });
  const own = MECH[mech]({ L, boss, add, x, hit, family, r: rng(seed + 1), fr });   // a mechanic with its own adds (walls, crew) returns the foe list: its adds ARE the escort budget
  return own || fr.foes.map(d => (d === fr.boss ? boss : d));
}
function guardHook(add) { add('onRoundStart', ({ f, u, api }) => { if (u.exposed > 0) return; const g = api.allies(f, u).find(y => y.d.wall); if (g && !S.has(u, 'Guarded')) api.addStatus(f, g, u, { k: 'Guarded', n: 1 }); }); }
const wall = d => ({ ...d, wall: true, name: d.name.replace(/Guard/, 'Wall'), mods: [...(d.mods || []), { name: 'wall', hooks: { onDeath: [({ f, u, api }) => { const c = api.allies(f, u).find(y => y.d.role === 'Boss'); if (!c || c.out) return;
  c.exposed = K3.window; for (const s of [...c.st]) if (s.k === 'Guarded') S.drop(f, c, s, false); S.add(f, c, { k: 'Exposed', n: K3.window + 1, pot: K3.expose }); c.m_expose = (c.m_expose || 0) + 1; c.m_walls = (c.m_walls || 0) + 1;
  api.log(f, `      the core is EXPOSED for ${K3.window} rounds`); }] } }] });
const MECH = {
  super: () => null,
  // COUNTDOWN: shown count + shown rank; Doom (K3.doom × hit, single) hits whoever stands in that rank when it fires. Answers: guard / brace / shield the merc there,
  //   swap a sturdier merc in, stun the boss (a landed stun interrupts the shown big move; a stun after it acted, with Doom due next round, costs it that Doom).
  countdown: ({ add, hit }) => {
    const ults = {}, ult = X => (ults[X] ||= { name: 'Doom', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [X] }, dmg: r1(K3.doom * hit), type: 'Physical', when: () => false, big: true });
    add('onRoundStart', ({ f, u, api }) => {
      const ms = E.line(f, 'm'), nm = ms.length; if (!nm) return;
      if (u.doom == null) { u.doom = K3.every; u.doomRank = 1 + Math.floor(api.rand(f) * nm); }
      u.doom--; const X = Math.min(u.doomRank, nm), ab = ult(X);
      if (u.doom > 0) { u.countdown = { in: u.doom, ab }; api.log(f, `  ${u.name}: Doom in ${u.doom} on rank ${X}`); return; }
      if (S.has(u, 'Stun')) { u.m_lost = (u.m_lost || 0) + 1; api.log(f, `  ${u.name} is stunned: Doom is lost`); }
      else { u.intent = { ab, main: null }; u.m_shown = (u.m_shown || 0) + 1; api.log(f, `  ${u.name} READIES DOOM on rank ${X} (${ms[X - 1].name})`); }
      u.countdown = { in: 0, ab }; u.doom = K3.every; u.doomRank = 1 + Math.floor(api.rand(f) * nm); });
    return null;
  },
  // CORE (window): the core (boss, back-rank kit) at 3-4 behind two walls (the escort budget, paid); a living wall guards it; a wall's death EXPOSES the core for
  //   K3.window rounds (unguarded, +30% taken); walls regrow every K3.regrow rounds at K3.wallHp of the PAID wall. Answers: reach, kill a wall then burst the core.
  core: ({ boss, add, fr }) => {
    const walls = fr.foes.filter(d => d !== fr.boss).map(wall), proto = walls[0];
    guardHook(add);
    add('onRoundStart', ({ f, u, api }) => { if (u.exposed > 0) { u.exposed--; return; } u.wallT = (u.wallT || 0) + 1;
      if (u.wallT % K3.regrow === 0 && api.allies(f, u).filter(y => y.d.wall).length < 2) { const y = api.summon(f, u.side, { ...proto, hp: Math.max(1, Math.round(proto.hp * K3.wallHp)), summoned: true });
        if (y) { toFront(f, y); u.m_regrow = (u.m_regrow || 0) + 1; api.log(f, `  ${u.name} raises a new wall`); } } });
    return [...walls, boss];
  },
  // CREW: boss in front, 2 crew in the back (the escort budget, paid). Crew load the Big Shot (1 a round each; at K3.load: K3.shot × hit on every merc, shown with
  //   its count); fresh crew (same paid body) every K3.call rounds while < 2; crew leave when the boss falls. Answers: kill crew, stun on the shot round, pre-heal, race.
  crew: ({ L, boss, add, family, hit, r }) => {
    const shot = { name: 'Big Shot', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', area: 'all' }, dmg: r1(K3.shot * hit), type: 'Physical', when: () => false, big: true };
    const crew = payFrom([0, 1].map(() => { const d = buildFoe(L, 'Fodder', { family, kits: 'fixed', r, name: 'Crew', noStun: true }); d.crew = true; return d; }), K.escort), proto = crew[0];
    add('onRoundStart', ({ f, u, api }) => { const n = api.allies(f, u).filter(y => y.d.crew).length; u.load = (u.load || 0) + n;
      if (u.load >= K3.load) { u.load = 0; if (S.has(u, 'Stun')) { u.m_lost = (u.m_lost || 0) + 1; api.log(f, `  ${u.name} is stunned: the Big Shot is lost`); }
        else { u.intent = { ab: shot, main: null }; u.m_shown = (u.m_shown || 0) + 1; api.log(f, `  ${u.name} FIRES THE BIG SHOT this round`); } u.countdown = { in: 0, ab: shot }; }
      else { u.countdown = { in: n ? Math.ceil((K3.load - u.load) / n) : 9, ab: shot }; api.log(f, `  ${u.name}: Big Shot ${u.load}/${K3.load} (${n} crew)`); }
      u.call = (u.call || 0) + 1; if (u.call % K3.call === 0 && n < 2) { const y = api.summon(f, u.side, { ...proto, summoned: true }); if (y) { u.m_call = (u.m_call || 0) + 1; api.log(f, `  ${u.name} calls fresh crew`); } } });
    add('onDeath', ({ f, u, api }) => { for (const y of api.allies(f, u)) if (y.d.crew) api.flee(f, y); });
    return [boss, ...crew];
  },
  // HOSTAGE: Seize holds a merc (untargetable, takes nothing, loses ONE turn at most); while it holds, the boss takes 50% less. A fresh non-DoT debuff that lands on
  //   the boss breaks the grip. Answers: a debuff or stun on the boss, hit the escorts during the hold, or wait one round.
  hostage: ({ boss, add, x, hit }) => {
    boss.abilities.splice(-1, 0, { name: 'Seize', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: r1(0.5 * hit * x), type: 'Physical', cd: 4, weight: 4, rule: 'highestThreat',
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
  mirror: () => null,   // a merc weapon skill's kit (buildBoss 'mirror') at the frame's punch per action
  // PHASE: at 66% / 33% the boss cleanses, gains Raging (20% / 35%) and, from phase 2, a sweep on ranks 1-3. Answers: hold debuffs until after a threshold, burst.
  phase: ({ add, hit, x }) => {
    add('onHitTaken', ({ f, u, api }) => { const p = u.hp / u.maxHp, ph = p < 0.33 ? 3 : p < 0.66 ? 2 : 1; if (u.out || ph <= (u.phase || 1)) return; u.phase = ph; u.m_phase = (u.m_phase || 0) + 1;
      for (const s of [...u.st]) if (S.isNeg(s.k)) S.drop(f, u, s, false); S.add(f, u, { k: 'Raging', n: 99, pot: ph === 2 ? 0.2 : 0.35 });
      if (ph === 2) u.abilities = [...u.abilities, { name: 'Frenzied Sweep', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [1, 2, 3], area: 'all' }, dmg: r1(0.6 * hit * x), type: 'Physical', weight: 3 }];
      api.log(f, `      ${u.name} enters PHASE ${ph} (cleansed, Raging)`); });
    return null;
  },
  // SUMMONER: raises Fodder into empty ranks (cd 1); its summons crumble when it falls. Answers: kill the master through the adds; area.
  summoner: ({ L, boss, add, family, r }) => {
    boss.abilities.splice(-1, 0, { name: 'Raise Minions', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'self' }, cd: 1, weight: 3, when: roomFor,
      special: { summon: { def: buildFoe(L, 'Fodder', { family, star: 1, kits: 'fixed', r, summoned: true }), n: 1 } } });
    add('onDeath', ({ f, u, api }) => { for (const y of api.allies(f, u)) if (y.d.summoned) { api.log(f, `      ${y.name} crumbles with its master`); api.hit(f, null, y, y.hp + y.shield); } });
    return null;
  },
  // BREAKER: pulls a back-rank merc forward 2 / pushes the front merc back 2. Answers: re-form (moves), kits that work from several ranks.
  breaker: ({ boss, hit, x }) => {
    boss.abilities.splice(-1, 0, { name: 'Upheaval', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [3, 4] }, dmg: r1(0.6 * hit * x), type: 'Physical', weight: 2, special: { pull: 2 } },
      { name: 'Shove', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', ranks: [1] }, dmg: r1(0.8 * hit * x), type: 'Physical', weight: 2, special: { push: 2 } });
    return null;
  },
};

// ---------- what an action does (riders included: the support part rides in ab.allies with its own ally target set ts.ally)
function effects(f, u, a) {
  const o = { guard: [], brace: 0, taunt: false, heal: new Map(), shield: new Map(), stun: [], debuff: [] }; if (a.kind !== 'ab') return o;
  const ab = a.ab, eh = E.expHeads(f, u, u.coins[ab.name] || 0) * f.P.hit, cap = t => (f.P.healCap ? f.P.healCap * t.maxHp : Infinity);
  const parts = [[ab, a.ts]]; if (ab.allies && a.ts.ally) parts.push([ab.allies, a.ts.ally]);
  for (const [p, ts] of parts) {
    const ids = (ts?.ids || []).map(i => f.units[i]).filter(Boolean);
    const one = (s, t) => { if (!t) return; if (t.side === u.side) { if (s.k === 'Guarded' && t !== u) o.guard.push(t); if (s.k === 'Braced' && t === u) o.brace = Math.max(o.brace, s.pot ?? f.P.st.Braced.pot); if (s.k === 'Taunting' && t === u) o.taunt = true; }
      else if (S.isNeg(s.k)) { if (s.k === 'Stun') o.stun.push(t); else if (!S.ST[s.k]?.dot) o.debuff.push(t); } };
    for (const s of p.statuses || []) for (const t of s.to === 'self' ? [u] : s.to === 'main' ? [f.units[ts.main]] : ids) one(s, t);
    for (const s of p.self || []) one(s, u);
    if (p.heal && p.target?.side !== 'foe') for (const t of ids) if (t.side === u.side) o.heal.set(t.id, Math.min(cap(t), eh * p.heal));
    if (p.shield && p.target?.side !== 'foe') for (const t of ids) if (t.side === u.side) o.shield.set(t.id, eh * p.shield);
    if (p.special?.shieldSelf) o.shield.set(u.id, (o.shield.get(u.id) || 0) + eh * p.special.shieldSelf);
  }
  return o;
}
const isAtk = E.isAttack, ehp = t => t.hp + t.shield;
const lossOf = (t, d) => (d >= ehp(t) ? 8 + ehp(t) : d * (1 + (1 - t.hp / t.maxHp)));
const fit = (u, r) => u.abilities.filter(a => !a.from || a.from.includes(r)).length;

// ---------- boss state as a card reader sees it
export function mechState(f) {
  const b = f.units.find(x => !x.merc && !x.out && x.d?.role === 'Boss'); if (!b) return null;
  const ms = E.line(f, 'm'), st = { b, mech: b.d.mechQ, ms, threats: [], inQ: f.queue.includes(b.id) };
  const push = (ab, main, w) => { const area = ab.target?.area || 'one', d = t => E.expectedDamage(f, b, ab, t, 1, undefined, true);
    if (area === 'all') { for (const m of ms) if (!ab.target.ranks || ab.target.ranks.includes(E.rankOf(f, m))) st.threats.push({ ab, t: m, d: d(m), w, kind: 'area' }); }
    else if (ab.target?.ranks?.length === 1) { const R = ab.target.ranks[0], m = ms[R - 1]; if (m) st.threats.push({ ab, t: m, d: d(m), w, kind: 'rank', R }); }
    else { const m = main != null ? f.units[main] : null; if (m?.merc && !m.out) st.threats.push({ ab, t: m, d: d(m), w, kind: 'single' }); } };
  if (st.inQ) for (const it of [b.intent, b.intent2]) if (it && E.isBigIntent(f, b, it)) push(it.ab, it.main, 1);
  if (b.countdown?.in === 1 && b.countdown.ab) push(b.countdown.ab, null, 0.7);
  st.crew = E.line(f, 'f').filter(x => x.d?.crew); st.walls = E.line(f, 'f').filter(x => x.d?.wall); st.held = b.hostage != null; st.exposed = b.exposed > 0;
  st.summoned = E.line(f, 'f').filter(x => x.d?.summoned && !x.d?.wall && !x.d?.crew);
  st.answer = st.threats.length > 0 || st.held || st.exposed;
  let td = null; st.team = () => (td ??= ms.reduce((s, m) => s + Math.max(0, ...m.abilities.filter(isAtk).map(ab => E.expectedDamage(f, m, ab, b))), 0));
  return st;
}
// ---------- the answer-aware player: the heuristic + a read of the mechanic. comp letters: P protect the shown target (guard / brace / taunt / shield / heal / swap),
//   I interrupt (stun the boss before its shown big move, incl. after it acted when the ult is due next round), F focus the mechanic's target (crew, walls then the
//   exposed core, a debuff to break a hostage grip, the master over its summons, debuffs held until after a phase threshold), R re-form (moves that restore rank fit)
function bonus(f, u, a, st, comp) {
  let v = 0; const b = st.b, ef = effects(f, u, a), ids = a.kind === 'ab' ? a.ts.ids.map(i => f.units[i]) : [], atk = a.kind === 'ab' && isAtk(a.ab);
  const E1 = t => E.expectedDamage(f, u, a.ab, t, a.ts.shares?.[a.ts.ids.indexOf(t.id)] ?? 1), on = (th, m) => E.expectedDamage(f, b, th.ab, m, 1, undefined, true);
  if (comp.includes('P')) {
    for (const th of st.threats) { const t = th.t;
      if (th.kind !== 'area' && t !== u && ef.guard.includes(t)) v += th.w * (lossOf(t, th.d) - lossOf(u, on(th, u)));
      if (ef.brace && t === u) v += th.w * (lossOf(u, th.d) - lossOf(u, th.d * (1 - ef.brace)));
      if (ef.taunt && th.kind === 'single' && t !== u) v += th.w * (lossOf(t, th.d) - lossOf(u, on(th, u)));
      const g = ef.heal.get(t.id) || 0, sh = ef.shield.get(t.id) || 0;
      if (g || sh) v += th.w * (lossOf(t, th.d) - lossOf({ hp: Math.min(t.maxHp, t.hp + g), shield: t.shield + sh, maxHp: t.maxHp }, th.d)); }
    if (a.kind === 'move') { const L = st.ms, i = L.indexOf(u), j = a.dir > 0 ? i - 1 : i + 1, o = L[j];
      if (o && !o.held) for (const th of st.threats) if (th.kind === 'rank' && (th.R === i + 1 || th.R === j + 1)) { const nowIn = L[th.R - 1], after = th.R === i + 1 ? o : u;
        v += th.w * (lossOf(nowIn, th.d) - lossOf(after, on(th, after))) - 1.5 * Math.max(0, fit(u, i + 1) - fit(u, j + 1)) - 1.5 * Math.max(0, fit(o, j + 1) - fit(o, i + 1)); } }
  }
  if (comp.includes('I') && ef.stun.includes(b)) { const lp = E.landChance(f, u, b, 'Stun', a.ab), w = st.inQ ? 1 : 0.7, ok = st.inQ || b.countdown?.in === 1;
    if (ok) v += lp * st.threats.filter(th => th.w === w).reduce((s, th) => s + lossOf(th.t, th.d), 0); }
  if (comp.includes('F')) {
    if (atk && st.crew.length) for (const t of ids) if (t.d?.crew) v += Math.min(1, E1(t) / ehp(t)) * K3.shot * F(b.level || 1) * K.bossDmg * st.ms.length * 0.5;
    if (atk && st.mech === 'core') { if (st.exposed && ids.includes(b)) v += 0.6 * E1(b); else for (const t of ids) if (t.d?.wall) v += Math.min(1, E1(t) / ehp(t)) * 0.3 * st.team(); }
    if (st.held && (ef.debuff.includes(b) || ef.stun.includes(b))) v += E.landChance(f, u, b, ef.stun.includes(b) ? 'Stun' : 'Weakened', a.ab) * 0.75 * st.team();
    if (atk && st.mech === 'summoner') for (const t of ids) { if (t.d?.summoned && E1(t) < ehp(t) * 0.95) v -= 0.4 * E1(t); if (t === b) v += 0.2 * E1(b); }
    if (st.mech === 'phase' && (ef.debuff.includes(b) || ef.stun.includes(b))) { const p = b.hp / b.maxHp, nx = p >= 0.66 ? 0.66 : p >= 0.33 ? 0.33 : 0; if (nx && (b.hp - st.team()) / b.maxHp < nx) v -= 4; }
  }
  if (comp.includes('R') && a.kind === 'move') { const L = st.ms, i = L.indexOf(u), j = a.dir > 0 ? i - 1 : i + 1, o = L[j], home = m => m.id + 1;   // mercs are placed first: id = home rank − 1
    if (o && !o.held && Math.abs(j + 1 - home(u)) + Math.abs(i + 1 - home(o)) < Math.abs(i + 1 - home(u)) + Math.abs(j + 1 - home(o))) {   // a real re-form (a death shift is not)
      const g = fit(u, j + 1) - fit(u, i + 1) + fit(o, i + 1) - fit(o, j + 1); if (g > 0) v += 4 * g; } }
  return v;
}
export const makeAware = (comp = 'PIFR') => function aware(f, u) {
  const base = heuristic(f, u), st = mechState(f); if (!st) return base;
  const b0 = bonus(f, u, base, st, comp); let best = base, bv = score(f, u, base) + b0;
  for (const a of E.legalActions(f, u)) { if (a === base) continue; const bb = bonus(f, u, a, st, comp); if (!bb && b0 >= 0) continue; const v = score(f, u, a) + bb; if (v > bv + 1e-9) { bv = v; best = a; } }
  return best;
};
// ---------- action tags (riders read through), tallied per decision; 'B:' = an answer turn (a shown big threat this round or next, a hostage held, the core exposed)
const TAGS = ['hitBoss', 'hitAdd', 'area', 'stunBoss', 'debuffBoss', 'guard', 'taunt', 'brace', 'heal', 'shield', 'move'];
function tagsOf(f, u, a) {
  if (a.kind !== 'ab') return [a.kind]; const ef = effects(f, u, a), ids = a.ts.ids.map(i => f.units[i]).filter(t => t && !t.merc), boss = ids.some(t => t.d?.role === 'Boss'), out = [];
  if (isAtk(a.ab)) { out.push(boss ? 'hitBoss' : 'hitAdd'); if (ids.length > 1) out.push('area'); }
  if (ef.stun.some(t => t.d?.role === 'Boss')) out.push('stunBoss'); if (ef.debuff.some(t => t.d?.role === 'Boss')) out.push('debuffBoss');
  if (ef.guard.length) out.push('guard'); if (ef.taunt) out.push('taunt'); if (ef.brace) out.push('brace'); if (ef.heal.size) out.push('heal'); if (ef.shield.size) out.push('shield');
  return out.length ? out : ['other'];
}
// 'blind' = default play: the same heuristic deciding with the boss's telegraphs hidden (both intents, the countdown, the hostage shield). On an answer turn, a decision
// that differs from the blind one is an ANSWER to the mechanic (the action-mix comparison across turns is confounded by fight phase, so this is the clean read)
export const hideBoss = pol => (f, u) => { const b = f.units.find(x => !x.merc && !x.out && x.d?.role === 'Boss'); if (!b) return pol(f, u);
  const sv = [b.intent, b.intent2, b.countdown, b.hostage]; b.intent = b.intent2 = b.countdown = null; b.hostage = null; try { return pol(f, u); } finally { [b.intent, b.intent2, b.countdown, b.hostage] = sv; } };
const blindH = hideBoss(heuristic), sameA = (a, b) => JSON.stringify([a.kind, a.dir, a.ab?.name, a.ts?.ids, a.ts?.ally?.ids]) === JSON.stringify([b.kind, b.dir, b.ab?.name, b.ts?.ids, b.ts?.ally?.ids]);
const tally = (pol, out) => (f, u) => { const a = pol(f, u), st = mechState(f), B = !!st?.answer; out.n = (out.n || 0) + 1; if (B) out.B = (out.B || 0) + 1;
  for (const t of tagsOf(f, u, a)) { out[t] = (out[t] || 0) + 1; if (B) out['B:' + t] = (out['B:' + t] || 0) + 1; }
  if (B) { const z = blindH(f, u); if (!sameA(a, z)) { out.chg = (out.chg || 0) + 1; for (const t of tagsOf(f, u, a)) out['C:' + t] = (out['C:' + t] || 0) + 1; for (const t of tagsOf(f, u, z)) out['D:' + t] = (out['D:' + t] || 0) + 1; } }
  return a; };
function mechStats(f) {
  const b = f.units.find(u => !u.merc && u.d?.role === 'Boss'); if (!b) return {}; const o = {}, ev = f.ev || [];
  for (const k of Object.keys(b)) if (k.startsWith('m_')) o[k.slice(2)] = b[k];
  o.bossStun = ev.filter(e => e.t === 'lost' && e.id === b.id && e.why === 'stun').length; o.ult = ev.filter(e => e.t === 'use' && e.id === b.id && (e.ab === 'Doom' || e.ab === 'Big Shot')).length;
  o.addDeaths = ev.filter(e => e.t === 'death' && e.id !== b.id).length; o.disp = ev.filter(e => e.t === 'use' && e.id === b.id && (e.ab === 'Upheaval' || e.ab === 'Shove')).length;
  o.summons = ev.filter(e => e.t === 'use' && e.id === b.id && e.ab === 'Raise Minions').length; return o;
}

// ---------- the bed: 3 regular fights (rule packs, 1★, fixed kits) with HP carried, then the boss; every arm and player meets the SAME carried state
const cp = us => us.map(u => ({ ...u, usesQ: { ...u.usesQ }, st: [...u.st] }));
function regular(L, s, defs, P, pol = heuristic) {
  const q = buildQuest(L, 3, { boss: 'none', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 }), units = defs.map(d => E.mercUnit(d, P));
  for (let i = 0; i < 3; i++) { const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: P, log: false, events: false }); E.runFight(f, pol); if (f.result !== 'win') return { reached: false, units, family: q.family }; E.betweenFights(units, P); }
  return { reached: true, units, family: q.family };
}
function bossFight(units, foes, pol, seed, P, tg) {
  const tl = tg ? {} : null, f = E.newFight({ mercs: cp(units), foes, seed, params: P, log: false, events: true }), s0 = snap(f);
  E.runFight(f, tl ? tally(pol, tl) : pol); const m = fightMetrics(f, s0);
  return { w: m.win ? 1 : 0, r: m.rounds, hp: +m.hpLost.toFixed(3), sp: m.spikes ? 1 : 0, lk: m.locks ? 1 : 0, sl: m.slog ? 1 : 0, dn: m.downs, ms: mechStats(f), ...(tl ? { tg: tl } : {}) };
}
const AW = { a: makeAware('PIFR'), aP: makeAware('P'), aI: makeAware('I'), aF: makeAware('F'), aR: makeAware('R') };
const seedsOf = c => { const o = []; for (let s = c.s0 + 1 + c.j; s <= c.s0 + c.n; s += c.W) o.push(s); return o; };
const xOf = (c, arm) => c.dmgX?.[arm] ?? 1;

function tuneCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) { const d = regular(L, s, squad(s, L, 'designed'), P), rec = { s, reached: d.reached, a: {} };
    if (d.reached) for (const arm of ARMS) { rec.a[arm] = {}; for (const x of (arm === 'super' ? [1] : c.grid)) { const b = bossFight(d.units, bossFoes(L, s, d.family, arm, x), heuristic, s * 7919 + 3, P); rec.a[arm][x] = [b.w, b.r]; } }
    recs.push(rec); }
  return recs;
}
function mainCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) {
    const d = regular(L, s, squad(s, L, 'designed'), P), nq = regular(L, s, squad(s, L, 'designed'), P, naive), rq = regular(L, s, squad(s, L, 'random'), P), rec = { s, reached: d.reached, nqR: nq.reached, rqR: rq.reached, a: {} };
    for (const arm of ARMS) { const foes = bossFoes(L, s, d.family, arm, xOf(c, arm)), seed = s * 7919 + 3, o = {};
      if (d.reached) { o.esc = foes.filter(x => x.role !== 'Boss').reduce((t, x) => t + (x.threat || 0), 0); o.escHp = foes.filter(x => x.role !== 'Boss').reduce((t, x) => t + x.hp, 0) / foes.find(x => x.role === 'Boss').hp;
        o.h = bossFight(d.units, foes, heuristic, seed, P, true); o.n = bossFight(d.units, foes, naive, seed, P); o.bl = bossFight(d.units, foes, blindH, seed, P);
        for (const k of Object.keys(AW)) o[k] = bossFight(d.units, foes, AW[k], seed, P, k === 'a');
        if (s - c.s0 <= c.rn) o.ro = bossFight(d.units, foes, rollout, seed, P, true); }
      if (nq.reached) o.nq = bossFight(nq.units, foes, naive, seed, P).w;
      if (rq.reached) o.rq = bossFight(rq.units, foes, heuristic, seed, P).w;
      rec.a[arm] = o; }
    recs.push(rec);
  }
  return recs;
}
const KEYS = ['reach', 'healer', 'control', 'tank', 'debuff'];
function kitsCell(c) {
  const P = withParams({}), L = c.L, recs = [];
  for (const s of seedsOf(c)) { const sq = squadsFor(s, L, KEYS), rec = { s, sq: {} };
    for (const [key, defs] of Object.entries(sq)) { if (!defs) continue; const d = regular(L, s, defs, P), o = { reached: d.reached, h: {}, a: {} };
      if (d.reached) for (const arm of ARMS) { const foes = bossFoes(L, s, d.family, arm, xOf(c, arm)); o.h[arm] = bossFight(d.units, foes, heuristic, s * 7919 + 3, P).w; o.a[arm] = bossFight(d.units, foes, AW.a, s * 7919 + 3, P).w; }
      rec.sq[key] = o; }
    recs.push(rec); }
  return recs;
}

// ================= (b) persistent-state foe synergy =================
// a carrier = one unit of a rule pack (the front unit or the back unit) holding ONE persistent effect for as long as it lives:
//   commander / commander30: other foes deal 15% / 30% more (aura) · mender / mender30: each round heals the most hurt other foe 15% / 30% of its max HP ·
//   healer: gains Mend (ally heal 0.25 H, weight 4, when an ally is under 60%) · guard (front only): guards the highest-threat other foe every round ·
//   stunner: gains Stunning Blow (cd 2, 0.5 of its hit, Stun at K.stunChance, any rank) · none: the same pack, no effect (control).
export const SYNS = ['none', 'commander', 'commander30', 'mender', 'mender30', 'healer', 'guard', 'stunner'];
const FAMS = ['Bandits', 'Cult', 'Undead', 'Beasts', 'Constructs'];
export function synFoes(L, s, syn, place) {
  let p = null; for (let k = 0; k < 30 && !(p && p.foes.length >= 3); k++) p = buildPack(L, budgetFor(4), rng(s * 977 + L * 13 + k * 7919), { family: FAMS[s % 5], packs: 'rules', stars: 1, kits: 'fixed' });
  const foes = p.foes.map(d => ({ ...d, mods: [...d.mods], abilities: [...d.abilities] })), i = place === 'front' ? 0 : foes.length - 1, c = foes[i], hit = F(L) * ROLES[c.role].dmg;
  c.carrier = syn; c.name = `${c.name} (${syn})`; c.cRank = foes.slice(0, i).reduce((t, d) => t + d.size, 1);
  const pot = /30$/.test(syn) ? 0.3 : 0.15;
  if (syn.startsWith('commander')) c.mods.push({ name: 'syn', hooks: { auraMore: [() => 1 + pot] } });
  if (syn.startsWith('mender')) c.mods.push({ name: 'syn', hooks: { onRoundStart: [({ f, u, api }) => { const a = api.allies(f, u).filter(x => x !== u && !x.corpse && x.hp < x.maxHp).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (a) api.heal(f, a, a.maxHp * pot); }] } });
  if (syn === 'healer') c.abilities.splice(-1, 0, { name: 'Mend', skill: 'Syn', from: [1, 2, 3, 4], target: { side: 'ally' }, heal: r1(K.heal * H(L)), type: 'Physical', weight: 4, rule: 'lowestPct', when: 'allyHurt' });
  if (syn === 'guard') c.mods.push({ name: 'syn', hooks: { onRoundStart: [({ f, u, api }) => { const w = api.allies(f, u).filter(x => x !== u && !x.corpse).sort((x, y) => y.threat - x.threat)[0]; if (w && !S.has(w, 'Guarded')) api.addStatus(f, u, w, { k: 'Guarded', n: 1 }); }] } });
  if (syn === 'stunner') c.abilities.splice(-1, 0, { name: 'Stunning Blow', skill: 'Syn', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: r1(0.5 * hit), type: 'Physical', statuses: [{ k: 'Stun', n: 1, chance: K.stunChance }], cd: 2, weight: 4 });
  return foes;
}
const carrierOf = f => f.units.find(x => !x.merc && !x.out && x.d?.carrier && x.d.carrier !== 'none');
const ctrlOf = f => f.units.find(x => !x.merc && !x.out && x.d?.carrier);   // in the control pack the marked unit has no effect
// kill-order players: 'first' = whenever the heuristic attacks, the best attack that hits the carrier (if any); 'last' = the best attack that does not (while others live)
export const focus = mode => (f, u) => { const h = heuristic(f, u), c = ctrlOf(f); if (!c || h.kind !== 'ab' || !isAtk(h.ab)) return h;
  const hits = a => a.ts.ids.includes(c.id), want = a => (mode === 'first' ? hits(a) : !hits(a)); if (want(h)) return h;
  const acts = E.legalActions(f, u).filter(a => a.kind === 'ab' && isAtk(a.ab) && want(a)); if (!acts.length) return h;
  let best = acts[0], bv = -Infinity; for (const a of acts) { const v = score(f, u, a); if (v > bv) { bv = v; best = a; } } return best; };
// the synergy reader: the heuristic + the carrier's persistent value per round (what its card says) × ~2.5 rounds left, credited by the share of its eHP an attack removes;
// a single hit on a ward its guard covers is worth little (the guard takes it)
function synValue(f, c) {
  const foes = E.line(f, 'f').filter(x => x !== c && !x.corpse), ms = E.line(f, 'm'), k = c.d.carrier, pot = /30$/.test(k) ? 0.3 : 0.15;
  if (k.startsWith('commander')) return pot * foes.reduce((s, x) => s + x.threat, 0) * 0.8;
  if (k.startsWith('mender')) return foes.length ? Math.min(pot * Math.max(...foes.map(x => x.maxHp)), Math.max(...foes.map(x => x.maxHp - x.hp)) + pot * 4) : 0;
  if (k === 'healer') return K.heal * H(c.level || 1) * (foes.some(x => x.hp < x.maxHp * 0.8) ? 0.8 : 0.3);
  if (k === 'guard') { const w = foes.find(x => S.get(x, 'Guarded')?.src === c.id); return w ? w.threat * 0.6 : 0; }
  if (k === 'stunner') return K.stunChance * 0.5 * mean(ms.map(m => m.threat)) * 1.5;
  return 0;
}
export function synAware(f, u) {
  const base = heuristic(f, u), c = carrierOf(f); if (!c) return base;
  const V = synValue(f, c) * 2.5, bon = a => { if (a.kind !== 'ab' || !isAtk(a.ab)) return 0; let v = 0;
    a.ts.ids.forEach((id, i) => { const t = f.units[id], E1 = E.expectedDamage(f, u, a.ab, t, a.ts.shares?.[i] ?? 1);
      if (t === c) v += Math.min(1, E1 / ehp(c)) * V; else if (c.d.carrier === 'guard' && a.ts.ids.length === 1 && S.get(t, 'Guarded')?.src === c.id) v -= 0.6 * E1; }); return v; };
  let best = base, bv = score(f, u, base) + bon(base);
  for (const a of E.legalActions(f, u)) { if (a === base) continue; const bb = bon(a); if (!bb && bon(base) >= 0) continue; const v = score(f, u, a) + bb; if (v > bv + 1e-9) { bv = v; best = a; } }
  return best;
};
// rollout tracked: how often it overrides the heuristic, and whether the override targets the carrier
const trackRo = out => (f, u) => { const h = heuristic(f, u), a = rollout(f, u), c = ctrlOf(f); out.n = (out.n || 0) + 1;
  if (c && a.kind === 'ab' && isAtk(a.ab)) { out.atk = (out.atk || 0) + 1; if (a.ts.ids.includes(c.id)) out.atkC = (out.atkC || 0) + 1; }
  if (a !== h && JSON.stringify([a.kind, a.dir, a.ab?.name, a.ts?.ids]) !== JSON.stringify([h.kind, h.dir, h.ab?.name, h.ts?.ids])) { out.ov = (out.ov || 0) + 1; if (c && a.kind === 'ab' && a.ts.ids.includes(c.id)) out.ovC = (out.ovC || 0) + 1; if (c && h.kind === 'ab' && h.ts.ids.includes(c.id)) out.ovOff = (out.ovOff || 0) + 1; }
  return a; };
const countAtk = (pol, out) => (f, u) => { const a = pol(f, u), c = ctrlOf(f); if (c && a.kind === 'ab' && isAtk(a.ab)) { out.atk = (out.atk || 0) + 1; if (a.ts.ids.includes(c.id)) out.atkC = (out.atkC || 0) + 1; } return a; };
function synFight(defs, foes, pol, seed, P) {
  const tr = {}, f = E.newFight({ mercs: defs.map(d => E.mercUnit(d, P)), foes, seed, params: P, log: false, events: true }), s0 = snap(f);
  E.runFight(f, pol === 'ro' ? trackRo(tr) : countAtk(pol, tr)); const m = fightMetrics(f, s0), c = f.units.find(x => !x.merc && x.d?.carrier), deaths = f.ev.filter(e => e.t === 'death' && !f.units[e.id].d?.summoned);
  const dc = deaths.find(e => e.id === c.id);
  return { w: m.win ? 1 : 0, hp: +m.hpLost.toFixed(4), dn: m.downs, r: m.rounds, sp: m.spikes ? 1 : 0, first: deaths[0]?.id === c.id ? 1 : 0, cr: dc ? dc.r : null, rank: c.d.cRank, tr };
}
const PLACES = ['front', 'back'];
function synCell(c) {
  const P = withParams({}), L = c.L, recs = [], POL = { h: heuristic, first: focus('first'), last: focus('last'), aw: synAware };
  for (const s of seedsOf(c)) { const defs = squad(s, L, 'designed'), rec = { s, x: {} };
    for (const syn of SYNS) for (const place of PLACES) { if ((syn === 'guard' && place === 'back') || (c.only && !c.only.includes(`${syn}@${place}`))) continue; const foes = synFoes(L, s, syn, place), o = {};
      for (const [k, pol] of Object.entries(POL)) o[k] = synFight(defs, foes, pol, s * 7919 + 5, P);
      if (s - c.s0 <= c.rn && (c.only || (syn !== 'commander30' && syn !== 'mender30'))) o.ro = synFight(defs, foes, 'ro', s * 7919 + 5, P);
      rec.x[`${syn}@${place}`] = o; }
    recs.push(rec); }
  return recs;
}

// ---------- parallel driver (children; each writes one JSON line)
const CELLS = { tune: tuneCell, main: mainCell, kits: kitsCell, syn: synCell };
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', x => (buf += x)); p.stderr.on('data', x => process.stderr.write(x));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); if (++done === cells.length) res(out.flat().sort((a, b) => a.s - b.s)); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const W = +(opt.W || 8), spread = (kind, extra) => Array.from({ length: W }, (_, j) => ({ kind, j, W, ...extra }));
const loadJ = p => (fs.existsSync(RAW + p) ? JSON.parse(fs.readFileSync(RAW + p, 'utf8')) : null), saveJ = (p, o) => fs.writeFileSync(RAW + p, JSON.stringify(o));
const tuneX = () => { const t = loadJ('q3-tune.json'); return t ? t.x : {}; };

// ---------- stats
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]), n = d.length, m = mean(d), sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1)); return { m, ci: 1.96 * sd / Math.sqrt(Math.max(1, n)), n }; };
const pds = (a, b, d = 0) => { if (!a.length) return '-'; const x = pd(a, b); return `${sgn(x.m, d)}±${pct(x.ci, d)}`; };

function reportTune(t) {
  console.log(`\n## tune (Lv ${t.L}, seeds ${t.s0 + 1}-${t.s0 + t.n}, reached ${t.reached}, heuristic): frame boss win ${pct(t.target, 1)} ±${pct(ci(t.target, t.reached))}; boss win (rounds) per dmgX → dmgX`);
  for (const arm of ARMS.slice(1)) console.log(`${arm.padEnd(10)} ${t.grid.map((x, i) => `${x}: ${pct(t.w[arm][i])} (${f1(t.r[arm][i])})`).join('  ')}  → ${f2(t.x[arm])}${t.off[arm] ? ' (OFF GRID)' : ''}`);
}
function reportMain(L, recs, x) {
  const re = recs.filter(r => r.reached);
  console.log(`\n## main Lv ${L} · ${recs.length} quests · reached boss ${re.length} (${pct(re.length / recs.length)}%) · naive quest reached ${pct(mean(recs.map(r => (r.nqR ? 1 : 0))))}% · random squad ${pct(mean(recs.map(r => (r.rqR ? 1 : 0))))}% · dmgX ${JSON.stringify(x)}`);
  console.log('arm        quest% boss|re ±  rnds  hp%  spike lock slog | esc thr/HP | T4 boss h−n  T4 quest h−n | aware−h   aP−h     aI−h     aF−h     aR−h    | roll−h (n)    | T5 quest d−r');
  for (const arm of ARMS) {
    const A = re.map(r => r.a[arm]), w = A.map(o => o.h.w), q = recs.map(r => (r.reached ? r.a[arm].h.w : 0)), qn = recs.map(r => r.a[arm].nq ?? 0), qr = recs.map(r => r.a[arm].rq ?? 0), g = k => mean(A.map(o => o.h[k]));
    const ro = A.filter(o => o.ro), dv = k => pds(A.map(o => o[k].w), w).padEnd(8);
    console.log(`${arm.padEnd(10)} ${pct(mean(q)).padStart(5)}  ${pct(mean(w)).padStart(5)} ±${pct(ci(mean(w), w.length)).padEnd(2)} ${f1(g('r')).padStart(5)} ${pct(g('hp')).padStart(4)} ${pct(g('sp'), 1).padStart(5)} ${pct(g('lk'), 1).padStart(4)} ${pct(g('sl'), 1).padStart(4)} | ${f2(mean(A.map(o => o.esc)))}/${f2(mean(A.map(o => o.escHp)))} | ${pds(w, A.map(o => o.n.w)).padEnd(11)} ${pds(q, qn).padEnd(12)} | ${dv('a')} ${dv('aP')} ${dv('aI')} ${dv('aF')} ${dv('aR')} | ${(ro.length ? pds(ro.map(o => o.ro.w), ro.map(o => o.h.w)) + ` (${ro.length})` : '-').padEnd(13)} | ${pds(q, qr)}`);
  }
  console.log('boss HP lost (aware − heuristic, paired, points of squad HP): ' + ARMS.map(arm => `${arm} ${pds(re.map(r => r.a[arm].a.hp), re.map(r => r.a[arm].h.hp), 1)}`).join(' · '));
  console.log('reading the telegraph (blind = heuristic with the boss telegraphs hidden; boss win | HP lost points): ' + ARMS.map(arm => { const A = re.filter(r => r.a[arm].bl).map(r => r.a[arm]);
    return `${arm} h−blind ${pds(A.map(o => o.h.w), A.map(o => o.bl.w))}|${pds(A.map(o => o.h.hp), A.map(o => o.bl.hp), 1)} aware−blind ${pds(A.map(o => o.a.w), A.map(o => o.bl.w))}|${pds(A.map(o => o.a.hp), A.map(o => o.bl.hp), 1)}`; }).join(' · '));
  console.log('slog share of ALL quest fights (3 regular + boss; boss-fight slog / 4 + regular slogs ≈ 0): ' + ARMS.map(arm => `${arm} ${pct(mean(re.map(r => r.a[arm].h.sl)) / 4, 1)}`).join(' · '));
  console.log('mechanic counters per boss fight (heuristic | aware | naive)');
  for (const arm of ARMS) { const A = re.map(r => r.a[arm]), line = k => { const ks = [...new Set(A.flatMap(o => Object.keys(o[k].ms || {})))].sort(); return ks.map(kk => `${kk} ${f2(mean(A.map(o => o[k].ms[kk] || 0)))}`).join(' '); };
    console.log(`${arm.padEnd(10)} h: ${line('h')}\n${''.padEnd(10)} a: ${line('a')}\n${''.padEnd(10)} n: ${line('n')}`); }
  console.log('do players answer? B = share of decisions that are answer turns; ans = share of answer turns where the choice differs from the blind heuristic\'s; then per changed decision: tag share played → instead of the blind choice\'s (only tags ≥ 5% either way)');
  for (const arm of ARMS) for (const k of ['h', 'a', 'ro']) { const xs = re.map(r => r.a[arm][k]?.tg).filter(Boolean); if (!xs.length) continue; const sum = t => xs.reduce((s, y) => s + (y[t] || 0), 0), N = sum('n') || 1, B = sum('B') || 1, C = sum('chg') || 1;
    console.log(`${(k === 'h' ? arm : '').padEnd(10)} ${k.padEnd(2)} B ${pct(sum('B') / N).padStart(2)}% ans ${pct(sum('chg') / B).padStart(2)}% · ${[...TAGS, 'other'].filter(t => sum('C:' + t) / C >= 0.05 || sum('D:' + t) / C >= 0.05).map(t => `${t} ${pct(sum('C:' + t) / C)}→${pct(sum('D:' + t) / C)}`).join(' ')}`); }
}
function reportKits(L, recs) {
  console.log(`\n## kits Lv ${L} · ${recs.length} seeds · best teamScore squad from 20 recruits WITH (+) / WITHOUT (−) the kit · boss win given reached (heuristic | aware)`);
  console.log('squads: ' + ['base', ...KEYS.flatMap(k => ['+' + k, '-' + k])].map(k => { const xs = recs.filter(r => r.sq[k]); return `${k} ${xs.length} (${pct(mean(xs.map(r => (r.sq[k].reached ? 1 : 0))))}%)`; }).join(' · '));
  for (const pk of ['h', 'a']) { console.log(`${pk === 'h' ? 'heuristic' : 'aware'}: arm  base | ` + KEYS.map(k => `${k} +/− Δ Δ−frame`.padEnd(24)).join(''));
    const ref = {};
    for (const arm of ARMS) { const cell = k => mean(recs.filter(r => r.sq[k]?.reached).map(r => r.sq[k][pk][arm])); let row = `${arm.padEnd(10)} ${pct(cell('base')).padStart(3)} | `;
      for (const k of KEYS) { const d = cell('+' + k) - cell('-' + k); if (arm === 'super') ref[k] = d; row += `${pct(cell('+' + k)).padStart(3)}/${pct(cell('-' + k)).padEnd(3)} ${sgn(d).padStart(4)} ${(arm === 'super' ? '' : sgn(d - ref[k])).padStart(5)}`.padEnd(24); }
      console.log(row); } }
  console.log(`Δ = win with − without (unpaired squads, ± ~8-12 at n≈${recs.length}); Δ−frame = Δ minus the frame's Δ`);
}
function reportSyn(L, recs) {
  const keys = Object.keys(recs[0].x);
  console.log(`\n## synergy Lv ${L} · ${recs.length} packs (rule pack, 1★, fixed kits, budget ${budgetFor(4)}; designed squad, full HP, single fight) · paired on the same pack + seed`);
  console.log('carrier         rank | heur: hp%  dn/f  rnds first% | first−h hp     last−h hp     first−last hp | aware−h hp    aware first% | first−h dn   | roll−h hp (n) roll first%  ro atk→car% (h) overrides→car | cost of syn (h: syn − none)');
  const base = {}; for (const p of PLACES) if (recs[0].x[`none@${p}`]) base[p] = recs.map(r => r.x[`none@${p}`]);
  for (const k of keys) { const [syn, place] = k.split('@'), X = recs.map(r => r.x[k]), h = X.map(o => o.h), g = (a, f) => mean(a.map(f));
    const ro = X.filter(o => o.ro), tr = ro.reduce((t, o) => { for (const [kk, v] of Object.entries(o.ro.tr)) t[kk] = (t[kk] || 0) + v; return t; }, {}), trh = ro.reduce((t, o) => { t.atk = (t.atk || 0) + (o.h.tr.atk || 0); t.atkC = (t.atkC || 0) + (o.h.tr.atkC || 0); return t; }, {});
    console.log(`${k.padEnd(17)} ${f1(g(X, o => o.h.rank))} | ${pct(g(h, o => o.hp), 1).padStart(5)} ${f2(g(h, o => o.dn))} ${f1(g(h, o => o.r))} ${pct(g(h, o => o.first)).padStart(3)} | ${pds(X.map(o => o.first.hp), h.map(o => o.hp), 1).padEnd(13)} ${pds(X.map(o => o.last.hp), h.map(o => o.hp), 1).padEnd(13)} ${pds(X.map(o => o.first.hp), X.map(o => o.last.hp), 1).padEnd(13)} | ${pds(X.map(o => o.aw.hp), h.map(o => o.hp), 1).padEnd(13)} ${pct(g(X, o => o.aw.first)).padStart(3)} | ${pds(X.map(o => o.first.dn / 4), h.map(o => o.dn / 4), 1).padEnd(11)} | ${ro.length ? `${pds(ro.map(o => o.ro.hp), ro.map(o => o.h.hp), 1)} (${ro.length}) ${pct(g(ro, o => o.ro.first))}  ${pct((tr.atkC || 0) / Math.max(1, tr.atk))} (${pct((trh.atkC || 0) / Math.max(1, trh.atk))}) ${tr.ovC || 0}/${tr.ov || 0} (off car ${tr.ovOff || 0})` : '-'} | ${syn === 'none' || !base[place] ? '' : pds(h.map(o => o.hp), base[place].map(o => o.h.hp), 1)}`); }
  console.log('diff-in-diff: (first − h | synergy) − (first − h | same pack without it), hp points ± 95% (the kill-first gain the synergy itself adds)');
  console.log(keys.filter(k => !k.startsWith('none') && base[k.split('@')[1]]).map(k => { const p = k.split('@')[1], X = recs.map(r => r.x[k]), B = base[p]; return `${k} ${pds(X.map((o, i) => o.first.hp - o.h.hp), B.map(o => o.first.hp - o.h.hp), 1)}`; }).join(' · '));
  console.log('share of packs where first beats h by ≥ 2 hp points / loses by ≥ 2: ' + keys.map(k => { const X = recs.map(r => r.x[k]); return `${k} ${pct(mean(X.map(o => (o.h.hp - o.first.hp >= 0.02 ? 1 : 0))))}/${pct(mean(X.map(o => (o.first.hp - o.h.hp >= 0.02 ? 1 : 0))))}`; }).join(' · '));
}

// ---------- commands
if (cmd === 'cell') { const c = JSON.parse(args[1]); if (c.K3) Object.assign(K3, c.K3); console.log(JSON.stringify(CELLS[c.kind](c))); }
else if (cmd === 'tune') {
  const L = +(opt.L || 5), n = +(opt.n || 300), s0 = +(opt.S0 ?? 5000), grid = String(opt.grid || '0.5,0.7,0.85,1,1.2,1.45,1.75,2.1').split(',').map(Number);
  const recs = await runCells(spread('tune', { L, n, s0, grid })), re = recs.filter(r => r.reached), target = mean(re.map(r => r.a.super[1][0])), t = { L, n, s0, grid, reached: re.length, target, w: {}, r: {}, x: { super: 1 }, off: {} };
  for (const arm of ARMS.slice(1)) { const ws = grid.map(x => mean(re.map(r => r.a[arm][x][0]))); t.w[arm] = ws; t.r[arm] = grid.map(x => mean(re.map(r => r.a[arm][x][1]))); let xt = null;
    for (let i = 0; i + 1 < grid.length; i++) if ((ws[i] - target) * (ws[i + 1] - target) <= 0 && ws[i] !== ws[i + 1]) { xt = grid[i] + (grid[i + 1] - grid[i]) * (ws[i] - target) / (ws[i] - ws[i + 1]); break; }
    if (xt == null) { xt = ws[0] < target ? grid[0] : grid.at(-1); t.off[arm] = 1; } t.x[arm] = +xt.toFixed(3); }
  saveJ('q3-tune.json', t); reportTune(t);
} else if (cmd === 'main') {
  const L = +(opt.L || 5), x = opt.flat ? {} : tuneX(), recs = await runCells(spread('main', { L, n: +(opt.n || 400), s0: +(opt.S0 ?? 6000), rn: +(opt.rn ?? 40), dmgX: x }));
  saveJ(`q3-main-L${L}${opt.tag ? '-' + opt.tag : ''}.json`, { L, x, recs }); reportMain(L, recs, x);
} else if (cmd === 'kits') {
  const L = +(opt.L || 5), x = tuneX(), recs = await runCells(spread('kits', { L, n: +(opt.n || 200), s0: +(opt.S0 ?? 7000), dmgX: x }));
  saveJ(`q3-kits-L${L}${opt.tag ? '-' + opt.tag : ''}.json`, { L, recs }); reportKits(L, recs);
} else if (cmd === 'syn') {
  const L = +(opt.L || 5), recs = await runCells(spread('syn', { L, n: +(opt.n || 600), s0: +(opt.S0 ?? 8000), rn: +(opt.rn ?? 0), ...(opt.only ? { only: opt.only.split(',') } : {}) }));
  saveJ(opt.file || `q3-syn-L${L}${opt.tag ? '-' + opt.tag : ''}.json`, { L, recs }); reportSyn(L, recs);   // file= keeps a side run (only=) out of the merged report
} else if (cmd === 'report') {
  const what = String(opt.what || 'tune,main,kits,syn').split(','), lv = String(opt.lvls || '3,5,10').split(',');
  console.log(`q3 report · K3 ${JSON.stringify(K3)} · K.dmg ${K.dmg} hpSlope ${K.hpSlope} bossHp ${K.bossHp} bossDmg ${K.bossDmg} escort ${K.escort}`);
  if (what.includes('tune')) { const t = loadJ('q3-tune.json'); if (t) reportTune(t); }
  const all = (k, L) => { const fs2 = fs.readdirSync(RAW).filter(n => n.endsWith('.json') && (n === `q3-${k}-L${L}.json` || n.startsWith(`q3-${k}-L${L}-`))).sort(), ms = fs2.map(loadJ);   // chunks (tag=) merge
    return ms.length ? { x: ms[0].x, recs: ms.flatMap(m => m.recs).sort((a, b) => a.s - b.s), files: fs2 } : null; };
  if (what.includes('synro')) { const m = loadJ('q3-synro-L5.json'); if (m) { console.log('\n[q3-synro-L5.json: rollout on the strong carriers]'); reportSyn(5, m.recs); } }
  for (const L of lv) for (const k of ['main', 'kits', 'syn']) { if (!what.includes(k)) continue; const m = all(k, L); if (!m) continue; console.log(`\n[${m.files.join(', ')}]`);
    if (k === 'main') reportMain(L, m.recs, m.x); if (k === 'kits') reportKits(L, m.recs); if (k === 'syn') reportSyn(L, m.recs); }
} else if (cmd === 'log') {
  const L = +(opt.L || 5), s = +(opt.s || 6001), P = withParams({}), pol = { h: heuristic, aware: AW.a, n: naive, first: focus('first'), aw: synAware }[opt.pol || 'h'];
  let f;
  if (opt.syn) f = E.newFight({ mercs: squad(s, L, 'designed'), foes: synFoes(L, s, opt.syn, opt.place || 'back'), seed: s * 7919 + 5, params: P, log: true });
  else { const d = regular(L, s, squad(s, L, 'designed'), P); f = E.newFight({ mercs: cp(d.units), foes: bossFoes(L, s, d.family, opt.arm || 'countdown', tuneX()[opt.arm] ?? 1), seed: s * 7919 + 3, params: P, log: true }); }
  E.runFight(f, pol); console.log(f.log.join('\n'));
} else console.log('commands: tune | main | kits | syn | report | log (see the header)');
