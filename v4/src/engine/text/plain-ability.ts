// An ability in plain words for the AI (D-0279): what it does, to whom, no numbers ("Cleave: damage to two front foes"). The game's
// own card text keeps the numbers; this line only lets a cheap model see what each dealt base is for (D-0278: short and simple).

import type { Ability, Condition, Effect, HitMod, Rank, StatusKey, Targeting } from '../types';
import { ELEMENT_STACK, STATUS_WORD } from '../fight/core';
import { P } from '../params';
import { SKILLS } from '../data/abilities';

const st = (k: string): string => STATUS_WORD[k as StatusKey] ?? k;
const NUM = ['', 'one', 'two', 'three', 'four'];
const zone = (r: Rank[]): string => (r.every(x => x <= 2) ? 'front ' : r.every(x => x >= 3) ? 'back ' : '');

function cond(c: Condition): string {
  switch (c.k) {
    case 'targetHas': return `a foe with ${c.status === 'any' ? 'any status' : c.status === 'bad' ? 'a bad status' : st(c.status)}`;
    case 'selfHas': return `while you have ${st(c.status)}`;
    case 'targetHpBelow': return 'a badly hurt foe';
    case 'selfHpBelow': return 'while you are badly hurt';
    case 'selfHpFull': return 'while you are unhurt';
    case 'targetShielded': return 'a shielded foe';
    case 'targetIsBoss': return 'a boss';
    case 'round': return 'early in the fight';
    case 'fromRank': return 'from the right rank';
    case 'allyHurt': return 'when an ally is badly hurt';
    case 'not': return c.cond.k === 'selfHpFull' ? 'while you are hurt' : `unless ${cond(c.cond)}`;
    default: return 'the right moment';
  }
}

function target(t: Targeting): string {
  if (t.side === 'self') return 'yourself';
  const r = t.ranks ?? [1, 2, 3, 4], a = t.area ?? 'one';
  if (t.side === 'ally') return a === 'all' ? (t.other ? 'all other allies' : 'all allies') : a === 'pair' ? 'two allies side by side' : t.pick === 'lowestHp' ? 'the most hurt ally' : t.other ? 'another ally' : t.ranks && zone(t.ranks) ? `a ${zone(t.ranks)}ally` : 'an ally'; // D-0281: a card for front (or back) allies only says so
  if (t.pick === 'lowestHp') return 'the weakest foe';
  if (t.pick === 'random') return `a random ${zone(r)}foe`;
  if (t.pick === 'marked') return 'a marked foe';
  if (t.pick === 'lastAttacker') return 'the foe that last hit you';
  const z = zone(r);
  switch (a) {
    case 'all': return t.ranks && r.length < 4 ? `${NUM[r.length]} ${z}foes` : 'all foes';
    case 'pair': return `two ${z}foes side by side`;
    case 'arc': return `a ${z}foe and the ones beside it`;
    case 'chain': return `a ${z}foe and the ones behind it`;
    case 'bounce': return `a ${z}foe, bouncing to the next`;
    default: return `${z ? `a ${z}foe` : 'any foe'}${t.withBehind ? ' and the one behind it' : ''}`;
  }
}

function hitMod(m: HitMod): string {
  switch (m.k) {
    case 'moreVs': case 'increased': return m.cond ? `more against ${cond(m.cond)}` : 'more damage';
    case 'morePerBad': return 'more for each bad status on the foe';
    case 'execute': return 'more the more hurt the foe is';
    case 'desperate': return 'more the more hurt you are';
    case 'payback': return 'more after you take damage';
    case 'perSelf': return `more for each ${st(m.status)} on you`;
    case 'whileStealth': return 'stronger from Stealth';
    case 'crit': return 'more likely to crit';
  }
}

/** a status the card puts on someone: grouped by verb so the line reads "inflicts Weak and Slow on any foe" */
interface Put { verb: 'you gain' | 'inflicts' | 'gives'; what: string }
type Part = string | Put;
function eff(e: Effect, ab: Ability, onFoe: boolean): Part {
  const verb = (x?: string): Put['verb'] => (x === 'self' || ab.target.side === 'self' ? 'you gain' : onFoe ? 'inflicts' : 'gives');
  const squad = onFoe && 'to' in e && (e.to === 'allies' || e.to === 'otherAllies') ? ` to ${e.to === 'allies' ? 'all allies' : 'the other allies'}` : ''; // a foe card that also buffs the squad
  switch (e.k) {
    case 'token': return squad ? `gives ${e.plus ? 'strong ' : ''}${st(e.token)}${squad}` : { verb: verb(e.to), what: `${e.plus ? 'strong ' : ''}${st(e.token)}${e.then?.length ? ' (with a hangover)' : ''}` };
    case 'state': return { verb: verb(e.to), what: `${e.state === 'riposte' && (e.potency ?? 0) >= 0.8 ? 'strong ' : ''}${st(e.state)}` }; // D-0281: a full-power Riposte says so
    case 'stack': { // D-0281: a strong or light stack says so (Strong Chill vs a plain chilling bolt)
      const base = e.stack === 'regen' ? P.regenShare : e.stack === 'shocked' ? P.shockedShare : P.dotShare, sh = e.share ?? base;
      return { verb: verb(e.to), what: `${sh >= base * 1.3 ? 'strong ' : sh <= base * 0.7 ? 'light ' : ''}${st(e.stack)}` };
    }
    case 'elementStack': return { verb: 'inflicts', what: st(ELEMENT_STACK[(ab.hit?.type ?? 'Physical') as keyof typeof ELEMENT_STACK] ?? 'bleed') };
    case 'heal': return `${e.to === 'self' || ab.target.side === 'self' ? 'heals you' : e.to === 'allies' ? 'heals all allies' : 'heals'}${e.desperate ? ', more the more hurt you are' : ''}`;
    case 'shield': return e.to === 'self' || ab.target.side === 'self' ? 'shields you' : 'shields';
    case 'hurt': return 'hurts the ally';
    case 'leechHit': return 'you heal from the damage';
    case 'step': return `${e.first ? 'first ' : ''}you ${e.dir === 'any' ? 'move to a better rank' : `step ${far(e.n)}${e.dir === 1 ? 'forward' : e.dir === -1 ? 'back' : 'forward or back'}`}`;
    case 'push': return `knocks the foe ${far(e.n)}back`;
    case 'pull': return `pulls the foe ${far(e.n)}forward`;
    case 'allyStep': return `the ally steps ${far(e.n)}${e.dir === 1 ? 'forward' : e.dir === -1 ? 'back' : 'forward or back'}`;
    case 'swapPair': return 'they swap places';
    case 'cleanse': return `removes ${Array.isArray(e.what) ? and(e.what.map(st)) : e.what === 'one' ? 'a bad status' : 'bad statuses'}`;
    case 'end': return `ends ${e.what.map(st).join(' and ')}`;
    case 'burst': return e.stack === 'regen' ? 'heals all its Regen at once' : `deals all its ${st(e.stack)} at once`;
    case 'cashIn': return `turns ${e.what === 'bad' ? 'bad statuses' : st(e.what)} into ${e.heal ? 'healing' : 'shields'}`;
    case 'spread': return `spreads its ${st(e.stack)} to the foes beside it`;
    case 'if': return `against ${cond(e.cond)}: ${join(e.then.map(x => eff(x, ab, onFoe)), '')}`;
    case 'onKill': return `on a kill: ${join([...e.then.map(x => eff(x, ab, onFoe)), e.carry ? 'the hit carries on' : ''], '')}`;
    case 'executeBelow': return 'kills a badly hurt foe outright';
    case 'clearCorpses': return `clears corpses${e.then?.length ? `, on clearing one: ${join(e.then.map(x => eff(x, ab, onFoe)), '')}` : ''}`;
    case 'cooldowns': return `${e.delta < 0 ? 'speeds up' : 'slows'} ${e.to === 'self' ? 'your other moves' : "the target's moves"}`;
    case 'extraTurn': return e.to === 'self' || ab.target.side === 'self' ? 'you act again' : 'the ally acts again';
    case 'stress': return e.n < 0 ? (e.to === 'self' || ab.target.side === 'self' ? 'relieves your stress' : 'relieves stress') : 'adds stress'; // yours or the target's
    case 'summon': return 'calls up help';
    case 'text': return e.line.replace(/\s*\d+%?/g, '').trim();
    default: return '';
  }
}

/** a move of 2+ ranks, without numbers (D-0281) */
const far = (n?: number): string => ((n ?? 1) > 1 ? 'far ' : '');
const and = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] ?? '');
/** the parts in order, statuses with one verb merged ("inflicts Weak and Slow"); `on`: the target, said once after the first group */
function join(parts: Part[], on: string): string {
  const out: string[] = [];
  let said = !on;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]!;
    if (!p) continue;
    if (typeof p === 'string') { out.push(p); continue; }
    const same = [p.what];
    while (i + 1 < parts.length && typeof parts[i + 1] === 'object' && (parts[i + 1] as Put).verb === p.verb) same.push((parts[++i] as Put).what);
    const tail = !said && p.verb !== 'you gain' ? ` ${p.verb === 'inflicts' ? 'on' : 'to'} ${on}` : '';
    if (tail) said = true;
    out.push(`${p.verb} ${and(same)}${tail}`);
  }
  return out.join(', ');
}

/** "Cleave: melee hit on two front foes." */
export function plainAbility(ab: Ability): string {
  const t = ab.rider?.target ?? ab.target, effects = ab.rider?.effects ?? ab.effects, onFoe = t.side === 'foe';
  const from = zone(ab.from).trim();
  let head = '', on = '';
  if (ab.hit && !ab.rider) {
    const h = ab.hit, type = h.type === 'Physical' ? '' : `${h.type.toLowerCase()} `;
    // size against a standard hit of the same shape (ability-budget.md Area: 2 share 130%, 3 share 160%, 4 share 190%), hits summed
    const a = t.area ?? 'one', count = a === 'one' ? 1 : a === 'all' ? (t.ranks?.length ?? 4) : a === 'arc' ? 3 : 2;
    const r = (h.power * (h.hits ?? 1)) / ([1, 1, 0.65, 0.533, 0.475][count] ?? 0.475);
    const size = r >= 1.5 ? 'big ' : r >= 1.2 ? 'heavy ' : r <= 0.6 ? 'light ' : '';
    // the reach word says how the hit lands: a ranged weapon's hit is ranged anywhere; a hit that steps you forward from behind is a lunge
    const lunge = from !== 'front' && effects.some(e => e.k === 'step' && e.dir === 1 && !e.first);
    const reach = SKILLS[ab.skill]?.ranged ? 'ranged ' : lunge ? 'lunging ' : from === 'front' ? 'melee ' : from === 'back' ? 'ranged ' : '';
    const n = h.hits && h.hits > 1 ? `${NUM[h.hits] ?? 'several'} ` : '';
    head = [`${n}${size}${reach}${type}${n ? 'hits' : 'hit'} on ${target(t)}`, ...(h.mods ?? []).map(hitMod), h.splash ? 'splashes the foe beside it' : '', h.chain ? 'carries on to the foes behind' : ''].filter(Boolean).join(', ');
  } else {
    const first = effects[0] && eff(effects[0], ab, onFoe);
    if (typeof first === 'string' && /^(heals|shields)$/.test(first)) head = `${first} ${target(t)}`;
    else if (t.side !== 'self') on = target(t);
    if (from) head = head ? `from the ${from}, ${head}` : `from the ${from}`;
  }
  let parts = effects.map(e => eff(e, ab, onFoe));
  if (head && /^(from the \w+, )?(heals|shields) /.test(head)) parts = parts.slice(1);
  const c = ab.cost;
  const costs = [c?.only ? `only ${c.only.k === 'selfHas' && c.only.status === 'stealth' ? 'from Stealth' : cond(c.only)}` : '', c?.hpShare ? 'costs your HP' : '', c?.stress ? 'costs stress' : '', c?.usesFight === 1 ? 'once a fight' : '', c?.usesQuest ? 'a few times a quest' : ''];
  const body = [head, join(parts, on), ...costs].filter(Boolean).join(', ');
  return `${ab.name}: ${body}.`;
}
