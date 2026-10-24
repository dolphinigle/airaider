// E-0012 metrics: per fight and per quest, read from the engine's event stream (newFight({ events: true }) → f.ev; SCHEMA.md 'Events').
// Per fight: win, rounds, squad HP lost (share of squad max HP), downs, Death's Door entries, stress gained (per merc), ability uses per side,
// and the T7 BULLSHIT DETECTORS:
//   spike   a merc that was at ≥ 70% HP after its last own action is downed or put at Death's Door before it acts again
//           (a turn lost to stun does not count as acting: it is 'without acting')
//   lock    a merc loses 2+ of its turns in a row to Stun (a hostage boss's hold is counted apart, as 'held')
//   slog    the fight lasts more than 12 rounds (a 'cap' at P.roundCap is a slog and a loss)
//   r1down  a merc that started the fight at ≥ 70% HP is downed in round 1 (a merc carried in at 1 HP is attrition, not a spike)
import * as E from './engine.mjs';

export const snap = f => Object.fromEntries(f.units.filter(u => u.merc).map(u => [u.id, { hp: u.hp, maxHp: u.maxHp, stress: u.stress }]));
const key = (f, e) => { const u = f.units[e.id]; return `${e.ab} (${u.merc ? e.skill : u.d.role + (e.skill && e.skill !== 'Fallback' ? ', ' + e.skill : '')})`; };

export function fightMetrics(f, s0) {
  const ms = f.units.filter(u => u.merc), last = {}, acted = {}, hit = {}, streak = {};
  for (const u of ms) last[u.id] = s0[u.id].hp / s0[u.id].maxHp;
  const m = { win: f.result === 'win', result: f.result, rounds: f.round, downs: 0, dd: 0, spikes: 0, locks: 0, held: 0, r1down: 0, use: { m: {}, f: {} } };
  const spikeCheck = id => { if (last[id] >= 0.7 && !hit[id]) { m.spikes++; hit[id] = true; } };
  for (const e of f.ev) {
    const u = f.units[e.id], merc = u?.merc;
    switch (e.t) {
      case 'turn': acted[e.id] = true; if (merc) streak[e.id] = 0; break;
      case 'endTurn': if (merc && acted[e.id]) { last[e.id] = e.hp / e.maxHp; hit[e.id] = false; } acted[e.id] = false; break;
      case 'lost': if (merc && e.why === 'stun') { streak[e.id] = (streak[e.id] || 0) + 1; if (streak[e.id] === 2) m.locks++; } if (merc && e.why === 'held') m.held++; break;
      case 'dd': if (merc) { m.dd++; spikeCheck(e.id); } break;
      case 'down': m.downs++; if (e.r === 1 && merc && s0[e.id].hp / s0[e.id].maxHp >= 0.7) m.r1down++; spikeCheck(e.id); break;   // r1down: only mercs that started the fight healthy (≥ 70%)
      case 'use': { const b = m.use[e.side]; const k = key(f, e); b[k] = (b[k] || 0) + 1; break; }
    }
  }
  const tot = ms.reduce((s, u) => s + u.maxHp, 0);
  m.hpLost = ms.reduce((s, u) => s + s0[u.id].hp - u.hp, 0) / tot;
  m.hpEnd = ms.reduce((s, u) => s + u.hp, 0) / tot;
  m.stress = ms.reduce((s, u) => s + u.stress - s0[u.id].stress, 0) / ms.length;
  m.slog = f.round > 12 || f.result === 'cap';
  return m;
}

// one fight with metrics (mercs: defs or units)
export function runFightM({ mercs, foes, policy, seed = 1, params, log = false }) {
  const f = E.newFight({ mercs, foes, seed, params, log, events: true }), s0 = snap(f); E.runFight(f, policy);
  const m = fightMetrics(f, s0); m.log = f.log; m.f = f; return m;
}
// a quest: fights in a row (HP, stress, Death's Door, per-quest uses carry; engine.betweenFights between won fights)
export function runQuestM({ mercs, fights, policy, seed = 1, params, log = false, bossIndex = -1 }) {
  const units = mercs.map(d => (d.merc ? d : E.mercUnit(d, params))), out = [];
  for (let i = 0; i < fights.length; i++) {
    const m = runFightM({ mercs: units, foes: fights[i], policy, seed: seed * 7919 + i, params, log }); delete m.f; m.boss = i === (bossIndex < 0 ? fights.length + bossIndex : bossIndex); out.push(m);
    if (!m.win) break; E.betweenFights(units, params);
  }
  const won = out.length === fights.length && out.at(-1).win, tot = units.reduce((s, u) => s + u.maxHp, 0);
  return { won, fights: out, reached: out.length, units, hpEnd: units.reduce((s, u) => s + u.hp, 0) / tot, stressEnd: units.reduce((s, u) => s + u.stress, 0) / units.length };
}

// a quest chain (P.chain, D-0042): quests in a row with the same units; between quests engine.betweenQuests (stress and unhealed HP carry)
export function runChainM({ mercs, quests, policy, seed = 1, params, log = false }) {
  const units = mercs.map(d => (d.merc ? d : E.mercUnit(d, params))), out = [];
  for (let k = 0; k < quests.length; k++) {
    const q = runQuestM({ mercs: units, fights: quests[k].fights, policy, seed: seed * 104729 + k, params, log, bossIndex: quests[k].bossIndex }); q.link = k; out.push(q);
    if (!q.won) break; E.betweenQuests(units, params);
  }
  return { won: out.length === quests.length && out.at(-1).won, quests: out, units };
}

// ---------- aggregation
export const mean = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
export const ci = (p, n) => 1.96 * Math.sqrt(Math.max(p * (1 - p), 0.25 / Math.max(n, 1)) / Math.max(n, 1));   // ± of a rate (95%; floor so 0%/100% still show a width)
// summarise a list of fight metrics
export function aggFights(ms) {
  const n = ms.length, rate = k => ms.filter(m => m[k]).length / Math.max(1, n), per = k => mean(ms.map(m => m[k]));
  return { n, win: rate('win'), rounds: per('rounds'), hpLost: per('hpLost'), downs: per('downs'), dd: per('dd'), stress: per('stress'),
    spike: ms.filter(m => m.spikes).length / Math.max(1, n), lock: ms.filter(m => m.locks).length / Math.max(1, n), slog: rate('slog'), r1down: ms.filter(m => m.r1down).length / Math.max(1, n),
    held: ms.filter(m => m.held).length / Math.max(1, n) };
}
// summarise quests: success, regular fights, boss fights (when reached)
export function aggQuests(qs) {
  const reg = qs.flatMap(q => q.fights.filter(x => !x.boss)), boss = qs.flatMap(q => q.fights.filter(x => x.boss));
  return { n: qs.length, quest: qs.filter(q => q.won).length / qs.length, reg: aggFights(reg), boss: aggFights(boss), all: aggFights(qs.flatMap(q => q.fights)),
    hpEnd: mean(qs.filter(q => q.won).map(q => q.hpEnd)), stressEnd: mean(qs.map(q => q.stressEnd)) };
}
export function usage(list, side, top = 12) {
  const c = {}; for (const m of list) for (const [k, v] of Object.entries(m.use[side])) c[k] = (c[k] || 0) + v;
  const tot = Object.values(c).reduce((s, x) => s + x, 0) || 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, v]) => [k, v / tot]);
}
