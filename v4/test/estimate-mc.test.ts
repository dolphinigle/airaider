// D-0212 Monte Carlo: the preview's average (and min / max) against the real resolution, rolled many times on cloned states.
// 40 seeded fight states (mercs and foes acting; multi-hit, crits, Block / Vulnerable, Defense weaknesses and resists, Blessed / Cursed,
// Chilled, Shocked, Death's Door, Strength / Weak / Keen), every checked choice resolved through useAbility with fresh rng seeds.
// Measured: the damage the action's hits deal to each previewed target (HP + shield), the heal and the shield on the previewed receiver.
// Not in the estimate by design (the preview notes them): Dodge, Echo, the repeat-chance mod, a Cursed foe's miss; so the states hold none.
import { describe, expect, it } from 'vitest';
import * as R from '../src/engine/rng';
import { ABILITIES, SKILLS, ability, isSupport, isZeroCdAttack } from '../src/engine/data/abilities';
import { FAMILY_NAMES, buildPack } from '../src/engine/data/foes';
import { generateSquad, withRider } from '../src/engine/data/mercgen';
import { newFightState, prepareFight } from '../src/engine/fight/setup';
import { addTok, pushStack } from '../src/engine/fight/statuses';
import { useAbility } from '../src/engine/fight/resolve';
import { abilityOptions, mercChoices } from '../src/engine/fight/choices';
import { atRank, targetSets } from '../src/engine/fight/targeting';
import { order, type Ctx } from '../src/engine/fight/core';
import { abilityDetails } from '../src/engine/index';
import type { Ability, ChoicePreview, DamageType, Effect, Estimate, GameEvent, GameState, Unit } from '../src/engine/types';

const N = 3000, STATES = 40;
const TYPES: DamageType[] = ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos'];

/** effects that deal or give the measured numbers outside the estimate's own part: such choices aren't compared on that number */
const deep = (effs: Effect[]): Effect[] => effs.flatMap(e => [e, ...(e.k === 'if' ? deep([...e.then, ...(e.else ?? [])]) : e.k === 'onKill' ? deep(e.then) : e.k === 'allyStep' ? deep([...(e.onForward ?? []), ...(e.onBack ?? [])]) : [])]);
const extraDamage = (ab: Ability): boolean => deep(ab.effects).some(e => e.k === 'hurt' || (e.k === 'onKill' && e.carry));
const extraHeal = (ab: Ability): boolean => deep([...ab.effects, ...(ab.rider?.effects ?? [])]).filter(e => e.k === 'heal' || e.k === 'leechHit' || (e.k === 'cashIn' && e.heal)).length > 1;
const extraShield = (ab: Ability): boolean => deep([...ab.effects, ...(ab.rider?.effects ?? [])]).filter(e => e.k === 'shield' || (e.k === 'heal' && e.overflowShield) || (e.k === 'cashIn' && e.shield) || (e.k === 'state' && e.state === 'guarded')).length > 1;
const noRepeat = (ab: Ability): boolean => !ab.coin?.repeatChance;

/** a seeded fight with random statuses; even i: a merc acts (random kit incl. a multi-hit card), odd i: a foe acts */
function build(i: number): { s: GameState; actor: string } {
  const r = R.seedRng(7000 + i);
  const level = R.int(r, 1, 10);
  const s: GameState = { v: 1, seed: i, rng: R.seedRng(i), mode: 'skirmish', screen: 'fight', level, fight: null };
  const squad = generateSquad(r, 4, level);
  const pack = buildPack(r, { level, kind: R.pick(r, ['hallway', 'room', 'boss'] as const), family: FAMILY_NAMES[i % FAMILY_NAMES.length] });
  s.fight = newFightState(squad, pack.units);
  const c: Ctx = { s, f: s.fight, ev: [] };
  prepareFight(c);
  s.fight.round = 1;
  const all = Object.values(s.fight.units);
  for (const u of all) {
    for (const t of TYPES) if (R.chance(r, 0.4)) u.resist.defense[t] = R.pick(r, [-0.5, -0.25, 0.2, 0.4, 0.6]); // weaknesses and resists
    u.tokens = u.tokens.filter(x => x.kind !== 'dodge' && x.kind !== 'echo' && x.kind !== 'cursed');
    if (R.chance(r, 0.35)) addTok(c, u, 'block', R.chance(r, 0.3), R.int(r, 1, 2));
    if (R.chance(r, 0.35)) addTok(c, u, 'vulnerable', R.chance(r, 0.3), 1);
    if (R.chance(r, 0.35)) pushStack(c, u, 'shocked', R.int(r, 1, 4), 0, 'x');
    if (R.chance(r, 0.3)) pushStack(c, u, 'chilled', R.int(r, 1, 3), 2, 'x'); // the attacker's Chilled cuts its hits
    if (R.chance(r, 0.25)) addTok(c, u, R.pick(r, ['strength', 'weak', 'keen'] as const), R.chance(r, 0.3), 1);
    if (u.side === 'merc' && R.chance(r, 0.3)) addTok(c, u, R.pick(r, ['blessed', 'cursed'] as const), R.chance(r, 0.3), 1);
    if (u.side === 'merc' && R.chance(r, 0.2)) { u.hp = 0; u.deathsDoor = true; }
    else if (R.chance(r, 0.4)) u.hp = Math.max(1, Math.round(u.hp * R.float(r)));
    if (R.chance(r, 0.2)) u.shield = R.int(r, 1, 6);
  }
  const side = i % 3 === 2 ? 'foe' : 'merc';
  const ids = order(s.fight, side);
  const actor = s.fight.units[ids[R.int(r, 0, side === 'merc' && i % 2 === 0 ? 1 : ids.length - 1)]!]!; // half the mercs in rank 1–2 (Twin Strike's ranks)
  if (side === 'merc') {
    // a kit that works from the merc's rank: a multi-hit card, a heal or shield card, a card with hit mods, one more
    const rank = ids.indexOf(actor.id) + 1;
    const pool = Object.keys(ABILITIES).filter(id => ABILITIES[id]!.from.includes(rank as 1));
    const effs = (id: string): Effect[] => deep([...ABILITIES[id]!.effects, ...(ABILITIES[id]!.rider?.effects ?? [])]);
    const want = [
      pool.filter(id => (ABILITIES[id]!.hit?.hits ?? 1) > 1),
      pool.filter(id => effs(id).some(e => (e.k === (i % 2 ? 'shield' : 'heal')) && (e.power != null || e.flat != null || e.maxHpShare != null))),
      pool.filter(id => ABILITIES[id]!.hit?.mods?.length),
      pool,
    ];
    const picks = new Set<string>();
    for (const xs of want) { const left = xs.filter(id => !picks.has(id)); if (left.length) picks.add(R.pick(r, left)); }
    const kit = [...picks].map(id => {
      let ab = ability(id);
      actor.skills![ab.skill] = { level: R.int(r, 0, 6), attrs: SKILLS[ab.skill]!.attrs };
      if (isSupport(ab)) { const atk = actor.abilities.find(isZeroCdAttack); if (atk) ab = withRider(ab, atk); }
      return ab;
    });
    actor.abilities = [...kit, ...actor.abilities.filter(a => !picks.has(a.id))];
    actor.equipped = kit.map(a => a.id);
    actor.cooldowns = {};
  }
  s.fight.acting = actor.id;
  return { s, actor: actor.id };
}

interface Case { label: string; est: Estimate; obs: number[]; tags: string[] }
/** what a case covers (the test asserts each shows up) */
function tagsOf(u: Unit, ab: Ability, t: Unit | undefined, key: string): string[] {
  const tg: string[] = [key.split(' ')[0]!, u.side];
  if ((ab.hit?.hits ?? 1) > 1) tg.push('multi-hit');
  if (u.deathsDoor) tg.push('attacker on DD');
  if (u.stacks.some(x => x.kind === 'chilled')) tg.push('attacker Chilled');
  if (u.tokens.some(x => x.kind === 'blessed' || x.kind === 'cursed')) tg.push('Blessed/Cursed');
  if (ab.hit?.mods?.length) tg.push('hit mods');
  if (t) {
    if (t.tokens.some(x => x.kind === 'block')) tg.push('Block');
    if (t.tokens.some(x => x.kind === 'vulnerable')) tg.push('Vulnerable');
    if (t.stacks.some(x => x.kind === 'shocked')) tg.push('Shocked');
    if (Object.values(t.resist.defense).some(v => v < 0)) tg.push('weakness');
    if (Object.values(t.resist.defense).some(v => v > 0)) tg.push('resist');
    if (t.deathsDoor) tg.push('target on DD');
  }
  return tg;
}
const one = (id: string) => ({ main: id, ids: [id], shares: [1] });

/** roll one action N times on clones; returns per-key observations */
/** a fast clone of a fight state: everything the resolution writes is copied; the read-only kit (abilities) is shared */
function cloneFight(s0: GameState): GameState {
  const f0 = s0.fight!;
  const units: Record<string, Unit> = {};
  for (const [id, u] of Object.entries(f0.units)) {
    units[id] = {
      ...u, tokens: u.tokens.map(t => ({ ...t })), states: u.states.map(t => ({ ...t })), stacks: u.stacks.map(t => ({ ...t })), cooldowns: { ...u.cooldowns },
      uses: { ...u.uses }, ...(u.questUses ? { questUses: { ...u.questUses } } : {}), injuries: [...u.injuries], intents: u.intents?.map(x => ({ ...x })),
      resist: { ...u.resist, defense: { ...u.resist.defense } },
    };
  }
  return { ...s0, rng: [...s0.rng] as GameState['rng'], fight: { ...f0, units, lines: { merc: [...f0.lines.merc], foe: [...f0.lines.foe] }, queue: [...f0.queue] } };
}

function roll(json: string, run: (c: Ctx) => void, keys: Record<string, (ev: GameEvent[]) => number>): Record<string, number[]> {
  const out: Record<string, number[]> = Object.fromEntries(Object.keys(keys).map(k => [k, []]));
  const base = JSON.parse(json) as GameState;
  for (let k = 0; k < N; k++) {
    const s = cloneFight(base);
    s.rng = R.seedRng(100000 + k * 7919);
    const c: Ctx = { s, f: s.fight!, ev: [] };
    run(c);
    for (const [key, fn] of Object.entries(keys)) out[key]!.push(fn(c.ev));
  }
  expect(JSON.stringify(base)).toBe(json); // the clone held every write
  return out;
}
const dmgOn = (src: string, id: string) => (ev: GameEvent[]): number => ev.reduce((a, e) => a + (e.t === 'damage' && e.unit === id && e.source === src && !e.dot ? e.amount : 0), 0);
const healOn = (src: string, id: string) => (ev: GameEvent[]): number => ev.reduce((a, e) => a + (e.t === 'heal' && e.unit === id && e.source === src ? e.amount : 0), 0);
const shieldOn = (src: string, id: string) => (ev: GameEvent[]): number => ev.reduce((a, e) => a + (e.t === 'shield' && e.unit === id && e.source === src ? e.amount : 0), 0);

function cases(): Case[] {
  const out: Case[] = [];
  for (let i = 0; i < STATES; i++) {
    const { s, actor } = build(i);
    const json = JSON.stringify(s);
    const c: Ctx = { s, f: s.fight!, ev: [] };
    const u = s.fight!.units[actor]!;
    const r = R.seedRng(9000 + i);
    if (u.side === 'merc') {
      const opts = abilityOptions(c, u), chs = mercChoices(c, u).filter(x => x.cmd.t === 'ability');
      expect(chs.length).toBe(opts.length);
      // per ability: one option (a random one of its targets); at most 4 per state
      const byAb = new Map<string, number>();
      opts.forEach((o, k) => { if (!byAb.has(o.ab.id) || R.chance(r, 0.3)) byAb.set(o.ab.id, k); });
      const ks = [...byAb.values()].slice(0, 4);
      for (const k of ks) {
        const o = opts[k]!, pv: ChoicePreview = chs[k]!.preview!, ab = atRank(c, u, o.ab);
        if (!noRepeat(ab)) continue;
        const keys: Record<string, (ev: GameEvent[]) => number> = {};
        if (pv.estBy && !extraDamage(ab)) for (const id of Object.keys(pv.estBy)) keys['dmg ' + id] = dmgOn(u.id, id);
        const recvOf = (to: string | undefined, inRider: boolean): string => (to === 'self' ? u.id : inRider && o.ally ? o.ally.ids[0]! : ab.target.side === 'self' ? u.id : o.ts.main ?? o.ts.ids[0]!);
        const effs = [...ab.effects, ...(ab.rider?.effects ?? [])];
        const he = effs.find(e => e.k === 'heal' && (e.power != null || e.flat != null || e.maxHpShare != null)) as Extract<Effect, { k: 'heal' }> | undefined;
        const se = effs.find(e => e.k === 'shield' && (e.power != null || e.flat != null || e.maxHpShare != null)) as Extract<Effect, { k: 'shield' }> | undefined;
        if (pv.healEst && he && !extraHeal(ab)) keys.heal = healOn(u.id, recvOf(he.to, !!ab.rider?.effects.includes(he)));
        if (pv.shieldEst && se && !extraShield(ab)) keys.shield = shieldOn(u.id, recvOf(se.to, !!ab.rider?.effects.includes(se)));
        if (!Object.keys(keys).length) continue;
        const obs = roll(json, c2 => useAbility(c2, c2.f.units[u.id]!, o.ab, o.ts, { ally: o.ally, element: o.element, dir: o.dir }), keys);
        const tag = `#${i} ${u.name} ${o.ab.name} (${chs[k]!.label})`;
        for (const [key, xs] of Object.entries(obs)) {
          const est = key === 'heal' ? pv.healEst! : key === 'shield' ? pv.shieldEst! : pv.estBy![key.slice(4)]!;
          out.push({ label: `${tag} ${key}`, est, obs: xs, tags: tagsOf(u, ab, key.startsWith('dmg') ? s.fight!.units[key.slice(4)] : undefined, key) });
        }
      }
    } else {
      // a foe: its attacks vs each merc it can reach (the details panel's "vs target" estimate)
      const atks = u.abilities.filter(a => a.hit && noRepeat(a) && !extraDamage(a));
      for (const ab0 of atks.slice(0, 1)) {
        const ab = atRank(c, u, ab0);
        const sets = targetSets(c, u, ab).filter(ts => ts.ids.length === 1 && !s.fight!.units[ts.ids[0]!]!.corpse);
        for (const ts of sets.slice(0, 2)) {
          const tid = ts.ids[0]!;
          const d = abilityDetails(u, ab0, { state: s, target: tid });
          if (!d.estimate.vsDmg) continue;
          const obs = roll(json, c2 => useAbility(c2, c2.f.units[u.id]!, ab0, one(tid)), { dmg: dmgOn(u.id, tid) });
          out.push({ label: `#${i} foe ${u.name} ${ab0.name} → ${s.fight!.units[tid]!.name}`, est: d.estimate.vsDmg, obs: obs.dmg!, tags: tagsOf(u, ab, s.fight!.units[tid], 'dmg') });
        }
      }
    }
  }
  return out;
}

describe('estimates vs simulated rolls (D-0212)', () => {
  it('40 seeded fights: the average within sampling error, min and max bound every roll', () => {
    const all = cases();
    const bad: string[] = [];
    let multi = 0;
    const cover: Record<string, number> = {};
    for (const x of all) {
      for (const t of x.tags) cover[t] = (cover[t] ?? 0) + 1;
      const n = x.obs.length, mean = x.obs.reduce((a, b) => a + b, 0) / n;
      const sd = Math.sqrt(x.obs.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
      const tol = 0.05 + 4.5 * sd / Math.sqrt(n) + 1e-9; // the shown average is rounded to 0.1; 4.5 standard errors of sampling
      const lo = Math.min(...x.obs), hi = Math.max(...x.obs);
      if (Math.abs(mean - x.est.avg) > tol) bad.push(`${x.label}: avg ${x.est.avg} vs observed ${mean.toFixed(3)} (±${tol.toFixed(3)})`);
      if (lo < x.est.min || hi > x.est.max) bad.push(`${x.label}: range ${x.est.min}–${x.est.max} vs observed ${lo}–${hi}`);
      if (x.est.max > x.est.min) multi++;
    }
    expect(bad).toEqual([]);
    if (process.env.MC_COVER) console.log(all.length, 'cases', cover);
    expect(all.length).toBeGreaterThan(60);
    expect(multi).toBeGreaterThan(30);
    for (const t of ['dmg', 'heal', 'shield', 'merc', 'foe', 'multi-hit', 'attacker on DD', 'attacker Chilled', 'Blessed/Cursed', 'hit mods', 'Block', 'Vulnerable', 'Shocked', 'weakness', 'resist', 'target on DD'])
      expect(cover[t] ?? 0, t).toBeGreaterThan(0);
  }, 60000);
});
