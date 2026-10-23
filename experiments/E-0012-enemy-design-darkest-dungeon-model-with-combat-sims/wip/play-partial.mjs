// E-0012 play.mjs: hand-played fights, the TEXT version of the fight screen (a person or a shell agent plays; foes use the sim's foe AI).
// Stateless and replay-based: a save = options + the list of chosen actions. Every call rebuilds the squad and the quest from the seed and replays
// the actions through the engine, so the same save always gives the same screen. Invalid input changes nothing.
//   node sim/play.mjs new <save.json> [lvl=5] [mode=quest|hall|room|elite|boss] [seed=1] [family=Bandits|Cult|Undead|Beasts|Constructs]
//                                     [mech=crew|countdown|hostage|super|phase|summoner|core|breaker|mirror|regular] [mercs=4] [elite=1] [<P key>=v]
//   node sim/play.mjs show <save.json>                 the current screen
//   node sim/play.mjs act <save.json> <abilityNo> [targetNo]   one merc decision (target may be left out when there is only one)
//   node sim/play.mjs act <save.json> move fwd|back  ·  act <save.json> pass  ·  act <save.json> go|skip   (the elite-room offer)
//   node sim/play.mjs log <save.json>                  the full fight log so far
// Quest (D-0119): 3 hallway fights (3 bodies at 0.85 budget) + 1 room (full budget, ranks filled) + the boss; HP and stress carry; the 15% breather (D-0121)
// after each won fight. elite=1 offers one shown, skippable elite room (a priced room pack with one 3-5★ foe on top of the budget, D-0116) after hallway 2.
// Builder options as decided: bestiary roster (6 designs), native family + 1 guest, memory 2, no corpses. Squad: the lab's designed squad at that level.
// Params: the sim defaults + shieldCap = healCap (D-0115 caps merc shields like heals; the global sim default is still off). Any P key can be overridden at `new`.
import fs from 'fs';
import { P, withParams } from './params.mjs';
import * as E from './engine.mjs';
import * as S from './statuses.mjs';
import { squad } from './mercs.mjs';
import { K, buildQuest, budgetFor, rng, FAMILIES, MODS, entriesFor, composePack, instantiate, packLine } from './enemies.mjs';

// ---------------------------------------------------------------- options, world
const num = v => (v === 'true' ? true : v === 'false' ? false : v !== '' && !isNaN(+v) ? +v : v);
function optsFrom(kv) {
  const o = { lvl: 5, mode: 'quest', seed: 1, family: null, mech: null, mercs: 4, elite: 0, P: {} };
  for (const [k, v] of Object.entries(kv)) {
    if (k in P) o.P[k] = num(v);
    else if (k in o) o[k] = ['lvl', 'seed', 'mercs', 'elite'].includes(k) ? +v : v;
    else throw new Error(`unknown option ${k}`);
  }
  if (!['quest', 'hall', 'room', 'elite', 'boss'].includes(o.mode)) throw new Error(`mode must be quest|hall|room|elite|boss`);
  if (o.family && !FAMILIES[o.family]) throw new Error(`family must be one of ${Object.keys(FAMILIES).join('|')}`);
  if (!(o.lvl >= 1 && o.lvl <= 12)) throw new Error('lvl must be 1-12');
  if (!(o.mercs >= 1 && o.mercs <= 4)) throw new Error('mercs must be 1-4');
  return o;
}
const paramsOf = o => withParams({ shieldCap: P.healCap, ...o.P });
const TYPE = { hall: 'HALLWAY', room: 'ROOM', elite: 'ELITE ROOM', boss: 'BOSS' };

function world(o) {
  const L = o.lvl, qseed = o.seed * 1009 + L * 13, B = budgetFor(o.mercs);
  const q = buildQuest(L, 4, { boss: o.mech || 'random', kits: 'fixed', packs: 'rules', stars: 1, family: o.family || undefined, mercs: o.mercs,
    bodies: [3, 3, 3, 'free'], pacing: [0.85, 0.85, 0.85, 1], families: 2, roster: 'bestiary', rosterN: 6, memory: 2, seed: qseed });
  const node = (type, p) => ({ type, foes: p.foes, line: p.line, pack: p });
  const halls = q.fights.slice(0, 3).map(p => node('hall', p)), room = node('room', q.fights[3]);
  const b = q.boss, bossNode = { type: 'boss', foes: b.foes, boss: b.boss,
    line: `${q.family} · boss ${b.boss.name} (rule: ${b.boss.boss}) · HP ${b.boss.hp} = ${K.bossHp} packs · escort budget ${(K.escort * budgetFor(o.mercs) / K.budget).toFixed(2)}: ${b.foes.filter(d => d !== b.boss).map(d => d.label || d.name).join(', ') || 'none'}` };
  let elite = null;
  if (o.elite || o.mode === 'elite') {   // a normal room pack (full budget, bestiary) with ONE non-Fodder foe raised to 3-5★ on top of the budget (D-0116)
    const r = rng(qseed ^ 0x5eed), xs = composePack(entriesFor(q.family, { roster: 'bestiary', rosterN: 6, guest: q.guest }), B, r, { rules: true, bodies: 'free', stars: 1, L });
    const c = xs.filter(x => x.e.role !== 'Fodder'); if (c.length) c[Math.floor(r() * c.length)].star = 3 + Math.floor(r() * 3);
    const foes = instantiate(L, xs, r, { kits: 'fixed' }), p = { family: q.family, guest: q.guest, foes, threat: foes.reduce((t, d) => t + d.threat, 0), budget: B, mult: 1,
      bodies: foes.length, ranks: foes.reduce((t, d) => t + d.size, 0), source: 'bestiary', kind: 'elite' };
    p.line = packLine(p); elite = { ...node('elite', p), reward: 1 + 0.3 * Math.max(0, p.threat - B) };   // D-0116: about +30% reward per +1 threat over the budget
  }
  let nodes;
  if (o.mode === 'quest') nodes = [halls[0], halls[1], ...(elite ? [{ ...elite, offer: true }] : []), halls[2], room, bossNode];
  else nodes = [{ hall: halls[0], room, boss: bossNode, elite }[o.mode]];
  return { q, nodes, squad: squad(o.seed, L, 'designed').slice(0, o.mercs) };
}

// ---------------------------------------------------------------- replay
// foe display names: the design label (stars and mods go in their own columns), letters only when two share a name
function tidy(f) {
  const foes = f.units.filter(u => !u.merc && !u.corpse);
  for (const u of foes) if (!u._base) { const d = u.d; u._base = d.label && d.name.endsWith(d.label) ? d.label : d.name.replace(/^\d★ /, ''); }
  const by = {}; for (const u of foes) (by[u._base] ||= []).push(u);
  for (const [b, us] of Object.entries(by)) us.forEach((u, i) => { u.name = us.length > 1 ? `${b} ${'ABCDEFGH'[i]}` : b; });
}
function run(save) {
  const o = save.opts, params = paramsOf(o), W = world(o), units = W.squad.map(d => E.mercUnit(d, params));
  const R = { o, W, params, units, log: [], fights: [], mark: 0, state: null }, acts = save.actions, push = s => R.log.push(s);
  let ai = 0;
  for (let i = 0; i < W.nodes.length; i++) {
    const nd = W.nodes[i], no = `${i + 1}/${W.nodes.length}`;
    if (nd.offer) {
      if (ai === acts.length) { R.state = { kind: 'offer', node: nd, i }; return R; }
      if (ai === acts.length - 1) R.mark = R.log.length;
      const a = acts[ai++];
      if (a.k === 'skip') { push(`\n== Fight ${no}: elite room SKIPPED ==`); R.fights.push({ node: nd, skipped: true }); continue; }
      push(`\n== Elite room accepted (reward ×${nd.reward.toFixed(2)}) ==`);
    }
    push(`\n════ Fight ${no}: ${TYPE[nd.type]} ════`); push(`builder: ${nd.line}`);
    const f = E.newFight({ mercs: units, foes: nd.foes, seed: o.seed * 7919 + i, params, log: true, events: true }); tidy(f);
    const s0 = units.map(u => ({ hp: u.hp, stress: u.stress })); let u, k = 0;
    const flush = () => { tidy(f); while (k < f.log.length) push(f.log[k++]); };
    while ((u = E.advance(f))) {
      flush();
      if (ai === acts.length) { R.state = { kind: 'decide', f, u, node: nd, i }; return R; }
      if (ai === acts.length - 1) R.mark = R.log.length;
      const a = resolve(f, u, acts[ai]); if (a.err) throw new Error(`save does not replay at action ${ai + 1} (${JSON.stringify(acts[ai])}): ${a.err}`);
      ai++; E.act(f, u, a.a);
    }
    flush();
    const tot = units.reduce((s, x) => s + x.maxHp, 0), rec = { node: nd, result: f.result, rounds: f.round, hpLost: units.reduce((s, x, j) => s + s0[j].hp - x.hp, 0) / tot,
      downs: units.filter(x => x.down).length, stress: units.reduce((s, x, j) => s + x.stress - s0[j].stress, 0) / units.length };
    R.fights.push(rec);
    push(`\n== ${f.result === 'win' ? 'WIN' : f.result === 'cap' ? 'LOSS (round cap)' : 'LOSS'} · ${f.round} rounds · squad HP lost ${pc(rec.hpLost)} · downs ${rec.downs} · stress +${rec.stress.toFixed(0)}/merc ==`);
    if (f.result !== 'win') break;
    if (i < W.nodes.length - 1) {
      const before = units.map(x => x.hp); E.betweenFights(units, params);
      push(`breather (+${pc(params.restHeal)} max HP each, downed mercs rise at ${pc(params.riseHp)}): ` + units.map((x, j) => `${x.name} ${before[j]}→${x.hp}/${x.maxHp}`).join(' · '));
    }
  }
  R.state = { kind: 'end' }; return R;
}
// one stored decision → an engine action, or { err }
function resolve(f, u, a) {
  if (!a) return { err: 'no action' };
  if (a.k === 'pass') return { a: { kind: 'pass' } };
  if (a.k === 'move') {
    const L = f.lines.m, i = L.indexOf(u.id);
    if (S.has(u, 'Grappled')) return { err: `${u.name} is Grappled and can't move` };
    if (a.dir > 0 && i === 0) return { err: `${u.name} is already in rank 1` };
    if (a.dir < 0 && i === L.length - 1) return { err: `${u.name} is already at the back` };
    return { a: { kind: 'move', dir: a.dir } };
  }
  if (a.k === 'skip' || a.k === 'go') return { err: 'no elite room is on offer right now' };
  if (a.k !== 'ab') return { err: 'unknown action' };
  const ab = u.abilities[a.n - 1]; if (!ab) return { err: `no ability ${a.n} (1-${u.abilities.length})` };
  const why = blocked(f, u, ab); if (why) return { err: `${ab.name}: ${why}` };
  const sets = E.actionSets(f, u, ab);
  if (a.t == null) { if (sets.length === 1) return { a: { kind: 'ab', ab, ts: sets[0] } }; return { err: `${ab.name}: pick a target 1-${sets.length}` }; }
  const ts = sets[a.t - 1]; if (!ts) return { err: `${ab.name}: no target ${a.t} (1-${sets.length})` };
  return { a: { kind: 'ab', ab, ts } };
}
function blocked(f, u, ab) {
  if ((u.cd[ab.name] || 0) > 0) return `on cooldown (${u.cd[ab.name]} more round${u.cd[ab.name] > 1 ? 's' : ''})`;
  if (ab.usesQuest != null && (u.usesQ[ab.name] ?? ab.usesQuest) <= 0) return 'no uses left this quest';
  if (ab.usesBattle != null && (u.usesB[ab.name] ?? ab.usesBattle) <= 0) return 'no uses left this fight';
  if (ab.hpCost && u.hp <= 1) return 'needs more than 1 HP';
  if (!E.occ(f, u, ab.from)) return `not from rank ${E.rankOf(f, u)} (used from ${rk(ab.from)})`;
  if (!E.actionSets(f, u, ab).length) return `no target in reach (${reach(ab)})`;
  return null;
}

// ---------------------------------------------------------------- text helpers
const pc = x => `${Math.round(100 * x)}%`;
const rk = rs => (rs ? (rs.length > 1 && rs.every((r, i) => !i || r === rs[i - 1] + 1) ? `${rs[0]}-${rs.at(-1)}` : rs.join(',')) : 'any');
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);
const bar = u => { const n = Math.max(u.hp > 0 ? 1 : 0, Math.round((10 * u.hp) / u.maxHp)); return '█'.repeat(n) + '░'.repeat(10 - n); };
const UNIT = { rounds: 'r', hits: ' hit', attacks: ' atk', flips: ' flip', actions: ' act', charges: ' chg', turns: ' turn', fight: '' };
function stText(f, s) {
  const m = S.ST[s.k] || {}, n = s.n ?? f.P.st[s.k]?.n ?? 1, cnt = m.unit === 'fight' ? '' : ` ${n}${UNIT[m.unit] ?? ''}`;
  if (m.dot) return `${s.k} ${s.pot}/turn${cnt}`;
  if (m.hot) return `Regen +${s.pot}/turn${cnt}`;
  if (s.k === 'Guarded' || s.k === 'Guarding' || s.k === 'Grappled') { const x = f.units[s.src]; return `${s.k}${s.k === 'Guarded' ? ' by ' : s.k === 'Guarding' ? ' ' : ' by '}${x ? x.name : '?'}${cnt}`; }
  if (s.k === 'StunResist') return `stun-proof${cnt}`;
  return `${s.k}${cnt}`;
}
const sts = (f, u) => (u.st.length ? ' [' + u.st.map(s => stText(f, s)).join(', ') + ']' : '');
const reach = ab => { const t = ab.target || { side: 'foe' }; if (t.side === 'self') return 'self';
  return `${t.side === 'ally' ? 'ally' : 'foe'} ${t.pick === 'marked' ? 'Marked (any rank)' : t.pick === 'lastAttacker' ? 'who hit you last' : rk(t.ranks)}${t.area && t.area !== 'one' ? ' ' + t.area : ''}${t.pick === 'lowestHp' ? ' (auto: lowest HP)' : ''}${t.adjacent ? ' next to you' : ''}${t.other ? ' (not you)' : ''}`; };
const where = (f, u) => { const r = E.rankOf(f, u); return `${u.side === 'm' ? 'M' : 'F'}${r}${u.size > 1 ? '-' + (r + u.size - 1) : ''}`; };
// binomial quantile: smallest h with P(heads ≤ h) ≥ q
function bq(n, p, q) { let c = 0; for (let h = 0; h <= n; h++) { let b = 1; for (let i = 0; i < h; i++) b = (b * (n - i)) / (i + 1); c += b * p ** h * (1 - p) ** (n - h); if (c >= q) return h; } return n; }
const SPX = {
  move: v => (v === 1 ? 'you step forward' : v === -1 ? 'you step back' : 'you shift rank'), push: v => `pushes target back ${v}`, pull: v => `pulls target forward ${v}`,
  moreVs: v => [].concat(v).map(m => `+${pc(m.more)} vs ${m.k === 'any' ? 'any status' : m.k}`).join(', '), morePerDebuff: v => `+${pc(v)} per debuff`, consume: () => 'ends its debuffs',
  execute: v => `up to +${pc(v)} vs hurt targets`, executeBelow: v => `kills a foe under ${pc(v)} HP`, desperate: v => `up to +${pc(v)} as you lose HP`, triage: v => `up to +${pc(v)} heal on hurt targets`,
  payback: v => `up to +${pc(v)} from damage you took`, burst: v => `${v} ticks all at once`, cleanse: v => `cleanses ${Array.isArray(v) ? v.join('/') : v}`,
  cooldowns: v => `your cooldowns ${v}`, allyCooldowns: v => `ally cooldowns ${v}`, extraTurn: () => 'ally acts again at once', swap: () => 'swaps the pair', shieldSelf: v => `self shield ${pc(v)}`,
  healSelf: v => `self heal ${pc(v)}`, selfStressHeal: v => `−${v} stress to you`, crit: v => `+${pc(v)} crit`, summon: () => 'summons', hurtAlly: v => `hurts allies ${pc(v)}`,
  onKill: v => `on kill: ${[v.heal && 'heal', v.carry && 'carries on', ...(v.self || []).map(s => s.k)].filter(Boolean).join(', ')}`, hidden: () => 'stronger while Hidden', anyElement: () => 'picks the weakest element',
  onStatus: v => `vs ${v.k}: ${(v.statuses || []).map(s => s.k).join(', ')}`, cashIn: v => `cashes in ${v.k}`, perSelf: v => `+${pc(v.more)} per ${v.k} on you`, spread: v => `spreads ${v}`,
  guardShield: () => 'shield per guarded hit', endSelf: v => `ends your ${v.join('/')}`, stressOthers: () => 'others only', allyMove: v => `ally ${v === 1 ? 'forward' : v === -1 ? 'back' : 'moves'}`, moveFirst: () => '(moves first)',
  byRank: () => 'changes by rank', onForward: () => '', onBack: () => '',
};
const spText = sp => Object.entries(sp || {}).map(([k, v]) => (SPX[k] ? SPX[k](v) : k)).filter(Boolean).join(', ');

// ---------------------------------------------------------------- screen parts
function orderLine(f, cur) {
  if (!f.order) return '';
  const since = []; for (let i = f.ev.length - 1; i >= 0 && f.ev[i].t !== 'round'; i--) since.unshift(f.ev[i]);
  const acted = {}; for (const e of since) if (e.t === 'turn' || e.t === 'lost') acted[e.id] = (acted[e.id] || 0) + 1;
  const seen = {};
  return f.order.map(o => { const x = f.units[o.id], k = (seen[o.id] = (seen[o.id] || 0) + 1) - 1, done = (acted[o.id] || 0) > k;
    const tag = x === cur && k === (acted[o.id] || 0) - 1 ? '▶' : x.out ? '†' : done ? '✓' : '';
    return `${tag}${x.name} ${+o.s.toFixed(1)}`; }).join(' · ');
}
function foeIntents(f, x) {
  const out = [];
  for (const it of [x.intent, x.intent2]) {
    if (!it) continue; const ab = it.ab, area = (ab.target?.area || 'one') !== 'one' || it.main == null;
    let tg = []; const sets = E.targetSets(f, x, ab);
    if (!area) { const t = f.units[it.main]; if (t && !t.out) tg = [[t, 1]]; } else if (sets[0]) tg = sets[0].ids.map((id, i) => [f.units[id], sets[0].shares?.[i] ?? 1]);
    const dm = tg.map(([t, sh]) => [t, Math.round(E.expectedDamage(f, x, ab, t, sh, undefined, true))]);
    const sx = (ab.statuses || []).filter(s => s.to !== 'self').map(s => `${s.k}${s.chance != null ? ' ' + pc(s.chance) : ''}`);
    out.push(`intends ${ab.name}${ab.big ? ' (BIG)' : ''} → ${dm.length ? dm.map(([t, d]) => `${where(f, t)} ${t.name}${d ? ' ~' + d : ''}`).join(', ') : 'no target in reach'}${sx.length ? ' + ' + sx.join(', ') : ''}${ab.stress ? ` +${ab.stress} stress` : ''}`);
  }
  let s = out.join('; then ');
  if (x.countdown) s += `${s ? ' · ' : ''}${x.countdown.ab.name} ${x.countdown.in === 0 ? 'THIS ROUND' : `in ${x.countdown.in} round${x.countdown.in > 1 ? 's' : ''}`}`;
  return s;
}
const foeTg = t => (t?.side === 'self' ? 'self' : t?.pick === 'marked' ? 'Marked merc' : t?.side === 'ally' ? `ally ${rk(t.ranks)}` : t?.ranks ? `M${rk(t.ranks)}` : 'any merc');
const foeAb = ab => `${ab.name} (r${rk(ab.from)}→${foeTg(ab.target)}${ab.target?.area && ab.target.area !== 'one' ? ' ' + ab.target.area : ''}` +
  `${ab.dmg ? ' ' + Math.round(ab.dmg) + (ab.hits > 1 ? '×' + ab.hits : '') : ''}${ab.heal ? ' heal ' + Math.round(ab.heal) : ''}${ab.shield ? ' shield ' + Math.round(ab.shield) : ''}${ab.stress ? ' stress ' + ab.stress : ''}` +
  `${(ab.statuses || []).length ? ' +' + ab.statuses.map(s => s.k + (s.to === 'self' ? '(self)' : '')).join('+') : ''}${(ab.self || []).length ? ' self:' + ab.self.map(s => s.k).join('+') : ''}${ab.cd ? ' cd' + ab.cd : ''}${ab.special?.push ? ' push' : ''}${ab.special?.pull ? ' pull' : ''})`;
const defText = u => { const e = Object.entries(u.def || {}).filter(([, v]) => v); return e.length ? ' def ' + e.map(([k, v]) => `${k.slice(0, 4)}${v > 0 ? '+' : ''}${Math.round(v * 100)}`).join(' ') : ''; };
function foeBlock(f) {
  const L = [];
  for (const x of E.line(f, 'f')) {
    const d = x.d, tag = x.corpse ? 'corpse' : `${d.role || '?'}${d.star > 1 ? ' ' + d.star + '★' : ''}${d.modNames?.length ? ' [' + d.modNames.join('+') + ']' : ''}${d.guest ? ' (guest ' + d.family + ')' : ''}`;
    L.push(`  ${pad(where(f, x), 5)}${pad(x.name, 20)} ${pad(tag, 26)} ${bar(x)} ${lpad(x.hp, 3)}/${pad(x.maxHp + (x.shield ? ' +' + x.shield + 'sh' : ''), 9)} spd ${x.speed}${defText(x)}${sts(f, x)}`);
    const it = foeIntents(f, x); if (it) L.push(`         SHOWN: ${it}`);
    if (!x.corpse) L.push(`         kit: ${x.abilities.filter(a => a.name !== 'Flail').map(foeAb).join(' · ') || 'Flail only'}`);
    if (d.modNames?.length) L.push(`         mods: ${d.modNames.map(m => `${m}: ${MODS[m].text}`).join('; ')}`);
  }
  return L;
}
function mercBlock(f, cur) {
  return E.line(f, 'm').map(x => `  ${pad(where(f, x), 3)}${x === cur ? '▶' : ' '} ${pad(x.name, 10)} HP ${bar(x)} ${lpad(x.hp, 3)}/${pad(x.maxHp + (x.shield ? ' +' + x.shield + 'sh' : ''), 9)} stress ${lpad(x.stress, 3)}${x.dd ? "  DEATH'S DOOR" : ''}${x.held ? '  HELD (out of the fight)' : ''}${sts(f, x)}`)
    .concat(f.units.filter(x => x.merc && x.out).map(x => `  --   ${pad(x.name, 10)} DOWNED`));
}
// what one target set does, for the acting merc's menu
function setText(f, u, ab, ts) {
  const P = f.P, n = u.coins[ab.name] ?? 0, p = E.headsP(f, u), emp = 1 + S.pot(u, 'Empowered'), sp = ab.special || {};
  const power = (sp.hidden && S.has(u, 'Hidden') && sp.hidden.power) || ab.power, lo = bq(n, p, 0.1), parts = [];
  const tgName = id => (id === u.id ? 'self' : `${where(f, f.units[id])} ${f.units[id].name}`);
  if (power) {
    const single = (ab.target?.area || 'one') === 'one';
    const dmg = ts.ids.map((id, i) => {
      let t = f.units[id], note = ''; const sh = ts.shares?.[i] ?? 1;
      if (single || P.guardAoE) { const g = S.get(t, 'Guarded'), gx = g && f.units[g.src]; if (gx && !gx.out && gx !== u && gx.side === t.side) { note = ` (hits its guard ${gx.name})`; t = gx; } }
      const at = h => { const d = E.damageOf(f, u, ab, t, h * power * P.hit * sh * emp, false); return d <= 0 ? 0 : Math.max(P.minHit, Math.round(d)) * (ab.hits || 1); };
      const ex = E.expectedDamage(f, u, ab, t, sh, power), ehp = t.hp + t.shield;
      let kill = '';
      if (at(n) >= ehp) { if ((ab.hits || 1) > 1) kill = ex >= ehp ? ' likely kill' : ' can kill';
        else { let hm = 0; while (at(hm) < ehp) hm++; const c = Math.min(1, f.P.mercCrit + S.pot(u, 'Keen') + (sp.crit || 0)), kp = c + (1 - c) * E.tail(n, p, hm); kill = ` KILL ${pc(kp)}`; } }
      return `${tgName(id)} ~${Math.round(ex)} (${at(lo)}-${at(n)})${kill}${note}`;
    });
    parts.push(dmg.join('; '));
  } else if (!ab.heal && !ab.shield && ab.target?.side !== 'self') parts.push(ts.ids.map(tgName).join(', '));
  for (const s of (ab.statuses || []).filter(s => s.to !== 'self')) { const ids = (s.to === 'main' ? [ts.main] : ts.ids).filter(id => id != null);   // landing odds on foes; on allies always
    const odds = [...new Set(ids.map(id => (f.units[id].side !== u.side && S.isNeg(s.k) ? pc(E.landChance(f, u, f.units[id], s.k, ab)) : 'sure')))];
    parts.push(`${s.k}${s.str ? ' (' + s.str + ')' : ''} ${odds.join('/')}`); }
  if (ab.heal) for (const id of ts.ids) { const t = f.units[id]; let a = n * p * ab.heal * P.hit * emp * (sp.triage ? 1 + sp.triage * (1 - t.hp / t.maxHp) : 1);
    const cap = P.healCap && ab.target?.side === 'ally' ? P.healCap * t.maxHp * (ab.target.area === 'all' ? 0.5 : 1) : Infinity;
    parts.push(`${tgName(id)} +~${Math.round(Math.min(a, cap, t.maxHp - t.hp))} HP${a > cap ? ` (cap ${Math.round(cap)})` : ''}${t.maxHp - t.hp < Math.min(a, cap) ? ` (missing ${t.maxHp - t.hp})` : ''}`); }
  if (ab.shield) for (const id of ts.ids) { const t = f.units[id], a = n * p * ab.shield * P.hit * emp, cap = P.shieldCap ? P.shieldCap * t.maxHp * (ab.target?.area === 'all' ? 0.5 : 1) : Infinity;
    parts.push(`${tgName(id)} +~${Math.round(Math.min(a, cap))} shield${a > cap ? ` (cap ${Math.round(cap)})` : ''}`); }
  const self = [...(ab.self || []), ...(ab.statuses || []).filter(s => s.to === 'self')]; if (self.length) parts.push('you: ' + self.map(s => s.k).join(', '));
  if (ab.allies && ts.ally) {   // the rider: the support part on its own target, with the same flip
    const s = ab.allies, who = ts.ally.ids.map(id => (id === u.id ? 'self' : f.units[id].name)).join(', '), bits = [];
    if (s.shield) for (const id of ts.ally.ids) { const t = f.units[id], a = n * p * s.shield * P.hit * emp, cap = P.shieldCap ? P.shieldCap * t.maxHp * (s.target?.area === 'all' ? 0.5 : 1) : Infinity; bits.push(`+~${Math.round(Math.min(a, cap))} shield${a > cap ? ` (cap ${Math.round(cap)})` : ''}`); }
    for (const st of s.statuses || []) bits.push(st.k + (st.to === 'self' ? ' (you)' : ''));
    if (s.stressHeal) bits.push(`−${s.stressHeal} stress`); if (s.special) bits.push(spText(s.special));
    parts.push(`+ ${s.target?.side === 'self' ? 'you' : who}: ${bits.filter(Boolean).join(', ') || s.name}${(s.self || []).length ? '; you: ' + s.self.map(x => x.k).join(', ') : ''}`);
  }
  const spx = spText(sp); if (spx) parts.push(spx);
  return parts.filter(Boolean).join(' · ');
}
function menu(f, u) {
  const L = [], P = f.P, p = E.headsP(f, u);
  L.push(`YOUR MOVE: ${u.name} (M${E.rankOf(f, u)}) · heads ${pc(p)} a coin · pick: act <save> <ability> <target>`);
  u.abilities.forEach((ab, i) => {
    const n = u.coins[ab.name] ?? 0, cost = [ab.cd && `cd ${ab.cd}`, ab.usesQuest != null && `${u.usesQ[ab.name] ?? ab.usesQuest}/${ab.usesQuest} per quest`, ab.usesBattle != null && `${u.usesB[ab.name] ?? ab.usesBattle}/${ab.usesBattle} per fight`, ab.stressCost && `+${ab.stressCost} stress`, ab.hpCost && `costs ${pc(ab.hpCost)} HP`].filter(Boolean).join(', ');
    const what = [ab.power && `${Math.round(ab.power * 100)}%${ab.hits > 1 ? '×' + ab.hits : ''} ${ab.type || 'Physical'}`, ab.heal && `heal ${Math.round(ab.heal * 100)}%`, ab.shield && `shield ${Math.round(ab.shield * 100)}%`].filter(Boolean).join(', ');
    const why = blocked(f, u, ab);
    L.push(`  ${i + 1}. ${ab.name}${ab.allies ? ` (support card: rides your ${ab.base} at ${Math.round(P.riderPower * 100)}%)` : ''} · ${ab.skill} ${n} coins · ${what || 'no damage'} · from ${rk(ab.from)} → ${reach(ab)}${cost ? ' · ' + cost : ''}${why ? '  ✗ ' + why.toUpperCase() : ''}`);
    if (why) return;
    E.actionSets(f, u, ab).forEach((ts, j) => L.push(`       ${j + 1}) ${setText(f, u, ab, ts)}`));
  });
  const Lm = f.lines.m, i = Lm.indexOf(u.id), mv = [];
  if (!S.has(u, 'Grappled')) { if (i > 0) mv.push(`move fwd (swap with ${f.units[Lm[i - 1]].name})`); if (i < Lm.length - 1) mv.push(`move back (swap with ${f.units[Lm[i + 1]].name})`); }
  L.push(`  other: ${[...mv, 'pass'].join(' · ')}`);
  return L;
}
const RULE = {
  crew: 'the crew load the Big Shot (+1 a round per living crew; at 4 it fires at EVERY merc, shown); kill the crew to stop it; fresh crew come every 3 rounds',
  countdown: 'Doom hits every merc every 3 rounds (shown, with its count)', summoner: 'raises minions; they crumble when it dies',
  core: 'sits behind Guard walls; a Guard guards it each round; a lost wall regrows every 4 rounds', phase: 'at 66% and 33% HP it cleanses, rages and gains a sweep',
  breaker: 'pulls your back line forward and shoves your front line back', hostage: 'Seize: a merc is held out of the fight (untouchable) until the boss takes 20% of its HP or 3 rounds pass',
  mirror: "fights with a merc weapon skill's kit at boss scale", super: 'frame only', regular: 'a 5★ Brute with 3 mods (no frame)',
};
function famText(fam) { const F = FAMILIES[fam]; if (!F) return fam; const d = Object.entries(F.def || {}).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${Math.round(v * 100)}%`).join(', '), r = Object.entries({ ...(F.resists || {}), ...(F.resistsAdd ? { Stun: '+' + F.resistsAdd.Stun } : {}) }).map(([k, v]) => `${k} ${typeof v === 'number' ? pc(v) : v}`).join(', ');
  return `${fam} (${F.kind}) · defense ${d || 'none'}${r ? ' · resists ' + r : ''} · twist: ${F.twist}`; }

function decisionScreen(R) {
  const { f, u, node, i } = R.state, L = [], fams = [...new Set(E.line(f, 'f').map(x => x.d.family))];
  L.push(`═══ ${R.o.mode === 'quest' ? 'QUEST' : R.o.mode.toUpperCase()} Lv ${R.o.lvl} · fight ${i + 1} of ${R.W.nodes.length}: ${TYPE[node.type]} · round ${f.round} ═══`);
  L.push(`builder: ${node.line}`);
  for (const fm of fams) L.push(`family: ${famText(fm)}`);
  const bx = E.line(f, 'f').find(x => x.d.boss); if (bx) L.push(`boss rule (${bx.d.boss}): ${RULE[bx.d.boss] || bx.d.boss} · frame: ${bx.actions} actions a round, both shown; a landed stun cancels a shown big move`);
  L.push(`turn order: ${orderLine(f, u)}`);
  L.push('FOES', ...foeBlock(f), 'SQUAD', ...mercBlock(f, u), ...menu(f, u));
  return L.join('\n');
}
function offerScreen(R) {
  const { node, i } = R.state, L = [];
  L.push(`═══ QUEST Lv ${R.o.lvl} · fight ${i + 1} of ${R.W.nodes.length}: ELITE ROOM ON OFFER (skippable) ═══`, `builder: ${node.line}`, `family: ${famText(node.pack.family)}`);
  L.push(`reward ×${node.reward.toFixed(2)} (threat ${node.pack.threat.toFixed(2)} vs budget ${node.pack.budget.toFixed(2)}; about +30% per +1 threat over the budget)`, 'FOES');
  for (const d of node.foes) L.push(`  ${pad(d.label || d.name, 20)} ${pad(`${d.role}${d.star > 1 ? ' ' + d.star + '★' : ''}`, 12)} HP ${lpad(d.hp, 3)} spd ${d.speed}${d.modNames?.length ? ' · ' + d.modNames.map(m => `${m}: ${MODS[m].text}`).join('; ') : ''}`);
  L.push('SQUAD', ...R.units.map((x, j) => `  M${j + 1} ${pad(x.name, 10)} HP ${bar(x)} ${lpad(x.hp, 3)}/${x.maxHp} stress ${x.stress}`));
  L.push('choose: act <save> go   (fight it)   ·   act <save> skip   (walk past)');
  return L.join('\n');
}
function endScreen(R) {
  const L = [], won = R.fights.length && R.fights.filter(x => !x.skipped).at(-1)?.result === 'win' && R.state.kind === 'end' && R.fights.length === R.W.nodes.length;
  L.push(`═══ ${R.o.mode === 'quest' ? 'QUEST' : 'FIGHT'} ${won ? 'WON' : 'LOST'} · Lv ${R.o.lvl} · ${R.W.q.family}${R.W.q.guest ? ' + guest ' + R.W.q.guest : ''} ═══`);
  L.push(' #  type        rounds  HP lost  downs  stress  result  pack');
  R.fights.forEach((x, j) => L.push(`${lpad(j + 1, 2)}  ${pad(TYPE[x.node.type].toLowerCase(), 11)} ${x.skipped ? '     -        -      -       -  skipped' : `${lpad(x.rounds, 6)}  ${lpad(pc(x.hpLost), 7)}  ${lpad(x.downs, 5)}  ${lpad('+' + x.stress.toFixed(0), 6)}  ${pad(x.result, 6)}`}  ${x.node.foes.map(d => (d.label || d.name) + (d.star > 1 ? ' ' + d.star + '★' : '')).join(', ')}`));
  L.push('squad at the end: ' + R.units.map(x => `${x.name} ${x.hp}/${x.maxHp} st ${x.stress}${x.down ? ' DOWNED' : ''}`).join(' · '));
  return L.join('\n');
}
const screen = R => (R.state.kind === 'decide' ? decisionScreen(R) : R.state.kind === 'offer' ? offerScreen(R) : endScreen(R));
function squadSheet(R) {
  const L = [`SQUAD (designed, Lv ${R.o.lvl}, seed ${R.o.seed})`];
  R.units.forEach((u, j) => {
    const d = u.d; L.push(`  M${j + 1} ${u.name} · HP ${u.maxHp} · speed coins ${d.attrs.DEX} · ${Object.entries(d.attrs).map(([k, v]) => k + ' ' + v).join(' ')} · skills ${Object.entries(d.skills).map(([k, v]) => `${k} ${v.lvl}`).join(', ')}`);
    for (const ab of u.abilities) L.push(`       ${pad(ab.name, 28)} ${pad(ab.skill, 16)} from ${pad(rk(ab.from), 4)} → ${pad(reach(ab), 18)} ${[ab.power && `${Math.round(ab.power * 100)}%${ab.hits > 1 ? '×' + ab.hits : ''} ${ab.type || ''}`, ab.heal && `heal ${Math.round(ab.heal * 100)}%`, ab.shield && `shield ${Math.round(ab.shield * 100)}%`, ab.cd && `cd ${ab.cd}`, ab.allies && `+ support: ${ab.allies.target?.side === 'self' ? 'self' : 'ally'} ${[...(ab.allies.statuses || []), ...(ab.allies.self || [])].map(s => s.k).join('+') || (ab.allies.shield ? 'shield' : '')}`].filter(Boolean).join(', ')}`);
  });
  const W = R.W; L.push(`QUEST: ${W.nodes.map(n => (n.offer ? `[ELITE? reward ×${n.reward.toFixed(2)}]` : n.type === 'boss' ? `BOSS (${n.boss.name}: ${n.boss.boss})` : TYPE[n.type])).join(' – ')}`);
  L.push(`family: ${famText(W.q.family)}${W.q.guest ? `\nguest: ${famText(W.q.guest)} (at most 1 unit a pack)` : ''}`);
  L.push(`rules: foe hits capped at 40% (hidden) / 50% (SHOWN) of the target's max HP; shown hits never crit · merc heals and shields ≤ ${pc(R.params.healCap)}${R.params.shieldCap ? '' : ' (shields uncapped)'} of max HP · breather +${pc(R.params.restHeal)} after each won fight`);
  return L.join('\n');
}
const brief = lines => lines.filter(s => !/^ {3}[MF]\d/.test(s)).map(s => s.replace(/^\n── Round (\d+) ── order:.*$/, '\n── Round $1 ──'));

// ---------------------------------------------------------------- CLI
const [cmd, file, ...rest] = process.argv.slice(2);
const load = () => JSON.parse(fs.readFileSync(file, 'utf8')), save = s => fs.writeFileSync(file, JSON.stringify(s, null, 1));
function parseAct(a) {
  const [x, y] = a, w = String(x || '').toLowerCase();
  if (w === 'pass') return { k: 'pass' };
  if (w === 'skip' || w === 'go') return { k: w };
  if (w === 'move') { const d = String(y || '').toLowerCase(); if (['fwd', 'forward', 'f', '1', '+1'].includes(d)) return { k: 'move', dir: 1 }; if (['back', 'b', '-1', 'bwd'].includes(d)) return { k: 'move', dir: -1 }; return { err: 'move needs fwd or back' }; }
  if (/^\d+$/.test(w)) { if (y != null && !/^\d+$/.test(y)) return { err: `target must be a number, got ${y}` }; return { k: 'ab', n: +w, ...(y != null ? { t: +y } : {}) }; }
  return { err: `unknown action '${a.join(' ')}' (use: <abilityNo> [targetNo] · move fwd|back · pass · go|skip)` };
}
try {
  if (!cmd || !file) { console.log('usage: node play.mjs new|show|act|log <save.json> ... (see the header of play.mjs)'); process.exit(1); }
  if (cmd === 'new') {
    const o = optsFrom(Object.fromEntries(rest.filter(a => a.includes('=')).map(a => a.split('=')))), s = { v: 1, opts: o, actions: [] }, R = run(s);
    save(s); console.log(squadSheet(R)); console.log(brief(R.log).join('\n')); console.log('\n' + screen(R));
  } else if (cmd === 'show') { console.log(screen(run(load()))); }
  else if (cmd === 'log') { const R = run(load()); console.log(R.log.join('\n')); }
  else if (cmd === 'act') {
    const s = load(), R0 = run(s), a = parseAct(rest);
    const fail = msg => { console.log(`ERROR: ${msg} (nothing changed)\n`); console.log(screen(R0)); process.exit(2); };
    if (a.err) fail(a.err);
    if (R0.state.kind === 'end') fail('the run is over (start a new save)');
    if (R0.state.kind === 'offer') { if (a.k !== 'go' && a.k !== 'skip') fail('an elite room is on offer: act <save> go | skip'); }
    else { const r = resolve(R0.state.f, R0.state.u, a); if (r.err) fail(r.err); }
    const s2 = { ...s, actions: [...s.actions, a] }, R = run(s2); save(s2);
    console.log(brief(R.log.slice(R.mark)).join('\n').replace(/^\n+/, '')); console.log('\n' + screen(R));
  } else { console.log(`unknown command ${cmd}`); process.exit(1); }
} catch (e) { console.log('ERROR: ' + e.message); process.exit(1); }
