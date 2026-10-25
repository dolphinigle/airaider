// Starting a fight: lines filled from the front, per-fight resets, foe mods and boss frame, the support rider, fight-start injuries.

import { P } from '../params';
import * as R from '../rng';
import type { Ability, FightState, Unit } from '../types';
import { ceil, emit, setOrder, uniqueName, type Ctx } from './core';
import { H } from './hooks';
import { addStress, coinsFor, isMagicSkill, isWeaponSkill } from './damage';
import { addTok, pushStack } from './statuses';
import { isAttack } from './targeting';

const GOOD_START = ['strength', 'block', 'dodge', 'blessed', 'keen', 'haste'] as const;

export function newFightState(mercs: Unit[], foes: Unit[], templates?: Record<string, Unit>): FightState {
  const f: FightState = { round: 0, units: {}, lines: { merc: [], foe: [] }, queue: [], acting: null, result: null, nextId: 1, ...(templates ? { templates } : {}) };
  for (const u of [...mercs, ...foes]) { f.units[u.id] = u; if (u.side === 'foe') uniqueName(f, u); }
  // a squad fills ranks from the front, no gaps (quests.md Fights); at most 4 ranks
  const fit = (list: Unit[]): string[] => { const out: string[] = []; let r = 0; for (const u of list) if (!u.dead && r + u.size <= 4) { out.push(u.id); r += u.size; } return out; };
  setOrder(f, 'merc', fit(mercs));
  setOrder(f, 'foe', fit(foes));
  return f;
}

/** per-fight resets and fight-start effects; call once on a fresh FightState inside a Ctx */
export function prepareFight(c: Ctx): void {
  for (const u of Object.values(c.f.units)) {
    u.tokens = []; u.states = []; u.stacks = []; u.shield = 0; u.cooldowns = {}; u.uses = {}; u.stunBonus = 0; u.damageSinceTurn = 0; u.intents = [];
    u.corpse = false; delete u.lastAttacker; delete u.riposteRound; delete u.load; delete u.stunCancelled; delete u.cdRound; delete u.speedTok;
    if (u.side === 'merc') prepareMerc(c, u);
  }
  for (const u of Object.values(c.f.units)) startHooks(c, u);
  const crew = Object.values(c.f.units).find(u => u.side === 'foe' && H(u).crew);
  if (crew && !c.f.templates?.crew) c.f.templates = { ...c.f.templates, crew: JSON.parse(JSON.stringify(crew)) as Unit };
}

function prepareMerc(c: Ctx, u: Unit): void {
  void u; // D-0221: support cards carry no attack; the rider is no longer added at fight start
}

/** fight-start passives (hooks): tokens, shields, stacks (Deep Gash), stress (Shaken); D-0206 starting mods */
function startHooks(c: Ctx, u: Unit): void {
  const h = H(u);
  if (u.boss) u.resist.stun = Math.max(u.resist.stun, P.bossStunResist);
  for (const t of h.startTokens ?? []) addTok(c, u, t.token, !!t.plus, t.copies);
  for (let i = 0; i < (h.startRandomGood ?? 0); i++) addTok(c, u, R.pick(c.s.rng, GOOD_START), false, 1); // Flexible kit mod (D-0197)
  if (h.startShieldShare) { // Shielded: sized on the 1★ body (enemies.md mod rules)
    u.shield = ceil(h.startShieldShare * (u.baseHp ?? u.maxHp));
    emit(c, { t: 'shield', unit: u.id, amount: u.shield, text: `${u.name} starts with ${u.shield} shield.` });
  }
  for (const s of h.startStacks ?? []) pushStack(c, u, s.stack, Math.max(1, ceil(s.potencyShare * u.maxHp)), s.count, u.id);
  if (h.startStress) addStress(c, u, h.startStress);
}

/**
 * The support rider (D-0121 → D-0173, mercs.md): a guard, Block, taunt, shield or buff card also makes the merc's own best
 * 0-cooldown weapon or magic attack at P.supportRider power. Usable where the support works; the attack joins from its own ranks.
 */
export function withRider(u: Unit, ab: Ability): Ability {
  if (ab.rider || ab.noRider || ab.hit || ab.target.side === 'foe' || ab.effects.some(e => e.k === 'heal')) return ab;
  const own = u.abilities.filter(a => isAttack(a) && !a.cost?.cd && a.cost?.usesFight == null && a.cost?.usesQuest == null && !a.rider && (isWeaponSkill(a.skill) || isMagicSkill(a.skill)));
  if (!own.length) return ab;
  const val = (a: Ability): number => coinsFor(u, a) * (a.hit!.power) * (a.hit!.hits ?? 1) * (a.target.area === 'all' ? 1.8 : a.target.area && a.target.area !== 'one' ? 1.4 : 1);
  const fits = own.filter(a => a.from.some(r => ab.from.includes(r)));
  const best = (fits.length ? fits : own).reduce((x, y) => (val(y) > val(x) ? y : x));
  return {
    ...ab, skill: best.skill, target: best.target,
    hit: { ...best.hit!, power: +(P.supportRider * best.hit!.power).toFixed(3) },
    effects: [], rider: { target: ab.target, effects: ab.effects, atkFrom: [...best.from], skill: ab.skill, atkName: best.name },
  };
}
