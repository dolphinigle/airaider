// An ability's full details in words, with every number (D-0212): what it does, ranks, reach, power, type, coins, every hit mod and
// effect (statuses with potency, copies, turns, land %), cooldown, uses, costs, the support rider; plus the estimate. Both UIs render it.

import { P } from '../params';
import type { Ability, Condition, DamageType, Effect, EffectTo, Estimate, GameState, HitMod, StackKind, StateKind, StatusKey, TokenKind, Unit } from '../types';
import { BAD_STACKS, BAD_STATES, BAD_TOKENS, ELEMENT_STACK, STATUS_WORD, tokSize, type Ctx } from './core';
import { headsChance } from './damage';
import { abilityAttrText, coinBreakdown } from '../coins';
import { cutPotency, landPct } from './statuses';
import { atRank } from './targeting';
import { castOutcomes, damageEstimate, dummyUnit, hitOutcomes, hitType, peekBuffs, plainEstimate, standaloneCtx, type PlainEstimate } from './estimate';
import { foeHit, needsFlip } from './resolve';
import { SKILLS } from '../data/abilities';
import { expectedMercHp } from '../data/hp';
import { modDetails, type ModDetail } from '../data/abilityMods';

export interface DetailLine { text: string; status?: StatusKey; pct?: number }
export interface AbilityDetails {
  id: string;
  name: string;
  skill: string;             // the skill its coins flip
  attr: string;              // the attribute(s) that skill flips: "CHA", "DEX+STR"; '' for a foe (D-0218)
  ownSkill: string;          // the card's own skill (a support card's, when it brings an attack)
  mods: ModDetail[];         // ability mods rolled at recruitment, each by name with what it changes (D-0219)
  summary: string;           // what it does, in plain words
  gist: string;              // the summary without ranks, for a UI that draws them as rank circles
  from: number[];            // ranks it is used from
  fromText: string;
  targets: string;           // who it reaches, in words
  power?: string;            // "110% power per head" / "12 a hit"
  type?: DamageType;
  hits: number;
  coins?: { n: number; text: string; headsPct: number; critPct?: number }; // only for a card that flips (a hit, or a number scaled by the flip); crit only on a hit
  hitMods: string[];
  effects: DetailLine[];
  estimate: PlainEstimate & { vs?: string; vsDmg?: Estimate }; // plain (no target); vs a target when one was given
  cooldown?: number;
  uses?: string;
  costs: string[];
  rider?: { attack: string; from: string; text: string; gist: string }; // a support card's attack (D-0121 → D-0173); gist: without ranks
  notes: string[];
}

const pc = (x: number): string => `${Math.round(x * 100)}%`;
const rankText = (rs: number[]): string => {
  const s = [...rs].sort((a, b) => a - b);
  if (!s.length) return '—';
  if (s.length > 1 && s[s.length - 1]! - s[0]! === s.length - 1) return `${s[0]}–${s[s.length - 1]}`;
  return s.join(', ');
};
const ranksWord = (rs: number[]): string => `rank${rs.length > 1 ? 's' : ''} ${rankText(rs)}`;
const num = (x: number): string => String(Math.round(x * 10) / 10);
/** an estimate with its average, for the details panel only (D-0212 → D-0214): "0–10 · avg 5" */
export const estText = (e: Estimate): string => `${rangeText(e)} · avg ${num(e.avg)}`;
/** an estimate as descriptions, buttons and choices print it (D-0214: no average there): "0–10" */
export const rangeText = (e: Estimate): string => `${e.min === e.max ? e.min : `${e.min}–${e.max}`}`;

export { STATUS_WORD }; // lives in core.ts (shared with the ability mods' words, D-0219)
const VULN_TYPE: Partial<Record<TokenKind, string>> = { physicalVuln: 'Physical', fireVuln: 'Fire', frostVuln: 'Frost', lightningVuln: 'Lightning', chaosVuln: 'Chaos' };

/** what one copy of a token does, with its size */
function tokenWhat(k: TokenKind, plus: boolean): string {
  const v = tokSize(k, plus);
  switch (k) {
    case 'strength': return `+${pc(v)} damage on the next attack`;
    case 'weak': return `−${pc(v)} damage on the next attack`;
    case 'blessed': return `+${Math.round(v * 100)} points heads chance on the next flip`;
    case 'cursed': return `−${Math.round(v * 100)} points heads chance on its flips; coins flipped against a Cursed foe get +${Math.round(v * 100)} points`;
    case 'keen': return plus ? 'the next attack crits' : `+${pc(v)} crit chance on the next attack`;
    case 'block': return `−${pc(v)} damage from the next hit`;
    case 'vulnerable': return `+${pc(v)} damage from the next hit`;
    case 'dodge': return `${pc(v)} to dodge the next attack`;
    case 'ward': return 'stops the next bad token or stack';
    case 'stun': return 'skips its next turn';
    case 'haste': return 'acts first next round';
    case 'slow': return 'acts last next round';
    case 'festering': return `−${pc(v)} DoT resistance`;
    case 'deathward': return "no injury for reaching Death's Door, once";
    case 'grievous': return `−${pc(v)} healing received`;
    case 'grappled': return "can't be moved";
    case 'empowered': return `+${pc(v)} power on the next action`;
    case 'lingering': return "the next action's statuses last 1 longer";
    case 'echo': return 'the next action fires twice';
    default: return VULN_TYPE[k] ? `−${pc(v)} ${VULN_TYPE[k]} Defense` : '';
  }
}

/** a Condition in words */
export function condWords(c: Condition): string {
  const st = (s: string): string => (s === 'any' ? 'any status' : s === 'bad' ? 'a bad status' : STATUS_WORD[s as StatusKey] ?? s);
  switch (c.k) {
    case 'targetHas': return `the target has ${st(c.status)}`;
    case 'selfHas': return `you have ${st(c.status)}`;
    case 'targetHpBelow': return `the target is under ${pc(c.share)} HP`;
    case 'selfHpBelow': return `you are under ${pc(c.share)} HP`;
    case 'selfHpFull': return 'you are at full HP';
    case 'targetShielded': return 'the target has a shield';
    case 'targetIsBoss': return 'the target is a boss';
    case 'round': return c.max === 1 ? 'in round 1' : `in rounds 1–${c.max}`;
    case 'fromRank': return `used from ${ranksWord(c.ranks)}`;
    case 'allyHurt': return `an ally is under ${pc(c.share)} HP`;
    case 'not': return `not (${condWords(c.cond)})`;
  }
}

/** a hit mod in words */
export function hitModWords(m: HitMod): string {
  switch (m.k) {
    case 'moreVs': return `+${pc(m.more)} damage when ${condWords(m.cond)}`;
    case 'morePerBad': return `+${pc(m.more)} damage per bad status on the target${m.consume ? ' (they end after)' : ''}`;
    case 'execute': return `up to +${pc(m.upTo)} damage by the target's HP lost`;
    case 'desperate': return `up to +${pc(m.upTo)} damage by your HP lost`;
    case 'payback': return `up to +${pc(m.upTo)} damage by the damage you took since your last turn`;
    case 'perSelf': return `+${pc(m.more)} damage per ${STATUS_WORD[m.status] ?? m.status} on you${m.end ? ' (it ends after)' : ''}`;
    case 'whileStealth': return `${pc(m.power)} power while in Stealth${m.reachAny ? ', reaching any rank' : ''}`;
    case 'crit': return `+${pc(m.add)} crit chance`;
    case 'increased': return `+${pc(m.inc)} increased damage${m.cond ? ` when ${condWords(m.cond)}` : ''}`;
  }
}

function targetWords(t: Ability['target'], withRanks = true): string {
  if (t.side === 'self') return 'yourself';
  const who = t.side === 'ally' ? 'ally' : 'foe', whos = t.side === 'ally' ? 'allies' : 'foes';
  const rs = t.ranks ?? [1, 2, 3, 4], where = !withRanks ? '' : rs.length >= 4 ? 'in any rank' : `in ${ranksWord(rs)}`;
  const extra = [t.pick === 'lowestHp' ? 'the weakest' : t.pick === 'marked' ? 'a Marked one' : t.pick === 'lastAttacker' ? 'the last one that hit you' : '', t.adjacent ? 'next to you' : '', t.other ? 'not you' : '', t.withBehind ? 'you and the one behind you' : ''].filter(Boolean).join(', ');
  const area = t.area ?? 'one';
  const base = area === 'all' ? `every ${who} ${where}` : area === 'pair' ? `two neighbouring ${whos} ${where}` : area === 'arc' ? `one ${who} ${where} and its neighbours (splash)`
    : area === 'bounce' ? `one ${who} ${where}, bouncing to the next` : area === 'chain' ? `one ${who} ${where}, chaining down the line` : `one ${who} ${where}`;
  return extra ? `${base} (${extra})` : base;
}

interface WordCtx { c: Ctx; u: Unit; ab: Ability; target?: Unit; plusLand: number; pre: number; heads: number; defTo: EffectTo }

function toWords(to: EffectTo, x: WordCtx): string {
  switch (to) {
    case 'self': return 'you';
    case 'allies': return 'every ally';
    case 'otherAllies': return 'every other ally';
    case 'main': return 'the main target';
    case 'mainNeighbours': return "the main target's neighbours";
    default: return x.defTo === 'self' ? 'you' : x.ab.target.side === 'ally' ? 'the ally' : x.ab.target.area && x.ab.target.area !== 'one' ? 'each target' : 'the target';
  }
}
const foeSideTo = (to: EffectTo, x: WordCtx): boolean => x.ab.target.side === 'foe' && (to === 'target' || to === 'main' || to === 'mainNeighbours');

function landWords(x: WordCtx, what: Parameters<typeof landPct>[2], chance: number | undefined, resName: string): { text: string; pct?: number } {
  const base = (chance ?? (x.u.side === 'merc' ? P.mercCardChance : P.foeCardChance)) + x.plusLand;
  // designer 2026-10-25: "100% to land" says nothing; the chance shows only when it is under 100%
  if (x.target && x.target.side !== x.u.side) { const p = landPct(x.u, x.target, what, chance, x.plusLand); return { text: p < 1 ? `${pc(p)} to land on ${x.target.name}` : '', pct: p }; }
  return { text: base < 1 ? `${pc(base)} to land, minus the target's ${resName} resistance` : '' };
}

function stackPotency(x: WordCtx, k: StackKind, e: { share?: number; of?: string; flat?: number }): number {
  if (e.flat != null) return e.flat;
  const share = e.share ?? (k === 'shocked' ? P.shockedShare : k === 'regen' ? P.regenShare : x.u.side === 'foe' ? P.foeDotShare : P.dotShare);
  const basis = e.of ?? (k === 'regen' || !x.ab.hit ? 'flip100' : 'hit');
  const raw = basis === 'hit' ? share * x.pre : share * (x.u.side === 'merc' ? x.heads * P.hit * (1 + peekBuffs(x.u, x.ab).emp) : foeHit(x.u, x.u.abilities.find(a => a.hit)?.hit));
  if (raw <= 0) return 0;
  return x.target && BAD_STACKS.has(k) && x.target.side !== x.u.side ? cutPotency(x.target, k, raw) : Math.ceil(raw - 1e-9);
}
function stackWords(x: WordCtx, k: StackKind, e: { share?: number; of?: string; flat?: number; count?: number }, who: string): DetailLine {
  const share = e.share ?? (k === 'shocked' ? P.shockedShare : k === 'regen' ? P.regenShare : x.u.side === 'foe' ? P.foeDotShare : P.dotShare);
  const basis = e.flat != null ? 'flat' : e.of ?? (k === 'regen' || !x.ab.hit ? 'flip100' : 'hit');
  const of = basis === 'flat' ? '' : basis === 'hit' ? `${pc(share)} of the hit` : basis === 'heal100' ? `${pc(share)} of a 100% heal flip` : `${pc(share)} of a 100% flip`;
  const pot = stackPotency(x, k, e), about = pot > 0 ? `${of ? ' ≈' : ''}${pot}` : '';
  const count = e.count ?? P.dotCount;
  const name = STATUS_WORD[k];
  let text: string;
  if (k === 'shocked') text = `${name} on ${who}: its next direct hit taken deals +${of}${about ? ` (${about.trim()})` : ''}`;
  else if (k === 'chilled') text = `${name} on ${who}: each hit of its next ${count} damaging actions is cut by ${of}${about ? ` (${about.trim()})` : ''}`;
  else if (k === 'regen') text = `${name} on ${who}: heals ${of}${about ? ` (${about.trim()})` : ''} each time it acts, ${count} times`;
  else text = `${name} on ${who}: ${of}${about ? ` (${about.trim()})` : ''} ${k === 'bleed' ? 'Physical' : k === 'burn' ? 'Fire' : 'Chaos'} damage each time it acts, ${count} times`;
  return { text, status: k };
}

function amountWords(x: WordCtx, a: { power?: number; flat?: number; maxHpShare?: number }): string {
  return [a.power != null ? (x.u.side === 'merc' ? `${pc(a.power)} power per head` : `${pc(a.power)} of a foe heal unit`) : '', a.flat != null ? `${num(a.flat)}` : '', a.maxHpShare != null ? `${pc(a.maxHpShare)} of max HP` : ''].filter(Boolean).join(' + ');
}

function effWords(e: Effect, x: WordCtx): DetailLine[] {
  const to = (('to' in e && e.to) || x.defTo) as EffectTo, who = toWords(to, x);
  switch (e.k) {
    case 'token': {
      const n = e.copies ?? P.defaultCopies[e.token] ?? 1;
      const name = `${STATUS_WORD[e.token]}${e.plus ? '+' : ''}`;
      let text = `${n > 1 ? n + ' ' : ''}${name} on ${who} (${tokenWhat(e.token, !!e.plus)}${n > 1 ? ', each copy once' : ''})`;
      if (e.copiesPerThirdHpLost) text += ', +1 copy per third of your HP lost';
      let pct: number | undefined;
      if (BAD_TOKENS.has(e.token) && foeSideTo(to, x)) { const l = landWords(x, { token: e.token }, e.chance, e.token === 'stun' ? 'Stun' : 'Debuff'); if (l.text) text += ` · ${l.text}`; pct = l.pct; }
      else if (e.chance != null && e.chance < 1) text += ` · ${pc(e.chance)} chance`;
      const out: DetailLine[] = [{ text, status: e.token, ...(pct != null ? { pct } : {}) }];
      if (e.then?.length) out.push(...e.then.flatMap(t => effWords(t, x)).map(l => ({ ...l, text: `when it ends: ${l.text}` })));
      return out;
    }
    case 'state': {
      const turns = e.turns ?? P.defaultTurns[e.state] ?? 1, name = STATUS_WORD[e.state];
      const what: Partial<Record<StateKind, string>> = {
        riposte: `strikes back at every attack at ${pc(e.potency ?? (x.u.side === 'merc' ? (turns <= 1 ? P.riposte1 : P.riposte2) : P.foeRiposte))} power`,
        taunt: 'foes must target it', stealth: `foes can't single it out${e.survive ? `; survives ${e.survive} damaging action${e.survive > 1 ? 's' : ''}` : ''}`,
        leech: `its attacks heal ${pc(e.potency ?? P.leechShare)} of the damage`, steeled: 'gains no stress', frostguard: 'every attacker gets Chilled',
        vengeful: 'each attack it takes gives it 1 Strength', guarded: `you take every single-target attack meant for it${e.guardShield ? ` (+${pc(e.guardShield)} power per head shield each time)` : ''}`,
        marked: 'Mark payoffs deal more to it',
      };
      let text = `${name} on ${who} for ${turns} turn${turns > 1 ? 's' : ''} (${what[e.state] ?? ''})`;
      let pct: number | undefined;
      if (BAD_STATES.has(e.state) && foeSideTo(to, x)) { const l = landWords(x, { state: e.state }, e.chance, 'Debuff'); if (l.text) text += ` · ${l.text}`; pct = l.pct; }
      const out: DetailLine[] = [{ text, status: e.state, ...(pct != null ? { pct } : {}) }];
      if (e.then?.length) out.push(...e.then.flatMap(t => effWords(t, x)).map(l => ({ ...l, text: `when it ends: ${l.text}` })));
      return out;
    }
    case 'stack': return [stackWords(x, e.stack, e, who)];
    case 'elementStack': {
      const type = x.ab.hit ? hitType(x.u, x.ab.hit, x.target) : undefined;
      return type && type in ELEMENT_STACK ? [stackWords(x, ELEMENT_STACK[type], { share: e.share }, who)] : [{ text: `the hit type's own status on ${who}` }];
    }
    case 'heal': return [{ text: `heals ${who}: ${amountWords(x, e)}${e.triage ? `, up to +${pc(e.triage)} by its HP lost` : ''}${e.desperate ? `, up to +${pc(e.desperate)} by your HP lost` : ''}${x.u.side === 'merc' ? ` (at most ${pc(P.healCap)} of its max HP, half for an area)` : ''}${e.overflowShield ? `; ${pc(e.overflowShield)} of the overheal becomes shield` : ''}` }];
    case 'shield': return [{ text: `shields ${who}: ${amountWords(x, e)}${x.u.side === 'merc' ? ` (at most ${pc(P.healCap)} of its max HP, half for an area)` : ''}` }];
    case 'hurt': return [{ text: `hurts ${who}: ${amountWords(x, e)} ${e.type} damage` }];
    case 'leechHit': return [{ text: `you heal ${pc(e.share)} of the damage dealt` }];
    case 'step': return [{ text: `you step ${e.dir === 1 ? 'forward' : e.dir === -1 ? 'back' : e.dir === 'either' ? 'forward or back (your pick)' : 'to your best rank'}${(e.n ?? 1) > 1 ? ` ${e.n} ranks` : ''}${e.first ? ', before the hit' : ''}` }];
    case 'push': case 'pull': {
      const l = landWords(x, { move: true }, e.chance, 'Move');
      return [{ text: `${e.k === 'push' ? 'pushes the target back' : 'pulls the target forward'} ${e.n} rank${e.n > 1 ? 's' : ''}${l.text ? ` · ${l.text}` : ''}`, ...(l.pct != null ? { pct: l.pct } : {}) }];
    }
    case 'allyStep': return [{ text: `the ally steps ${e.dir === 1 ? 'forward' : e.dir === -1 ? 'back' : 'forward or back (your pick)'}` }, ...(e.onForward ?? []).flatMap(t => effWords(t, x)).map(l => ({ ...l, text: `if forward: ${l.text}` })), ...(e.onBack ?? []).flatMap(t => effWords(t, x)).map(l => ({ ...l, text: `if back: ${l.text}` }))];
    case 'swapPair': return [{ text: 'the two allies swap places' }];
    case 'cleanse': return [{ text: `removes ${e.what === 'all' ? 'every bad status' : e.what === 'one' ? 'one bad status' : e.what.map(k => STATUS_WORD[k]).join(', ')} from ${who}` }];
    case 'end': return [{ text: `ends ${e.what.map(k => STATUS_WORD[k]).join(', ')} on ${who}` }];
    case 'burst': return [{ text: e.stack === 'regen' ? `${who === 'you' ? 'you heal' : `${who} heals`} all its Regen now (potency × ticks left)` : `${who} takes all its ${STATUS_WORD[e.stack]} now (potency × ticks left)`, status: e.stack }];
    case 'cashIn': return [{ text: `removes ${e.what === 'bad' ? 'every bad status' : STATUS_WORD[e.what]} from ${who}; per ${e.per} removed, ${[e.heal ? `heals ${pc(e.heal)}` : '', e.shield ? `shields ${pc(e.shield)}` : ''].filter(Boolean).join(' and ')} power per head to ${e.gainTo === 'self' ? 'you' : 'it'}` }];
    case 'spread': return [{ text: `copies the main target's ${STATUS_WORD[e.stack]} onto its neighbours`, status: e.stack }];
    case 'if': {
      const then = e.then.flatMap(t => effWords(t, x)).map(l => l.text).join('; '), els = (e.else ?? []).flatMap(t => effWords(t, x)).map(l => l.text).join('; ');
      return [{ text: `if ${condWords(e.cond)}: ${then}${els ? `; otherwise: ${els}` : ''}` }];
    }
    case 'onKill': return [{ text: `on a kill: ${[...e.then.flatMap(t => effWords(t, { ...x, defTo: 'self' })).map(l => l.text), e.carry ? 'the swing carries on to the next foe in reach' : '', e.keepStealth ? 'you keep Stealth' : ''].filter(Boolean).join('; ')}` }];
    case 'executeBelow': return [{ text: `after the hit, a foe under ${pc(e.share)} HP dies outright (not a boss)` }];
    case 'cooldowns': return [{ text: `${to === 'self' ? 'your other' : `${who}'s`} cooldowns ${e.delta < 0 ? '−' : '+'}${Math.abs(e.delta)}` }];
    case 'extraTurn': return [{ text: 'the ally acts again right after this turn' }];
    case 'stress': return [{ text: e.n > 0 ? `+${e.n} stress to ${who}` : `${who === 'you' ? 'you lose' : `${who} loses`} ${-e.n} stress` }];
    case 'summon': return [{ text: `summons ${e.n} ${e.role}` }];
    case 'text': return [{ text: e.line }];
    default: return [];
  }
}

const costList = (ab: Ability): string[] => [
  ab.cost?.stress ? `costs ${ab.cost.stress} stress` : '', ab.cost?.hpShare ? `costs ${pc(ab.cost.hpShare)} of your max HP (never below 1 HP)` : '',
].filter(Boolean);

/**
 * The full details of one of the unit's abilities. With `state` holding a fight the unit is in, it reads as used now (rank, tokens,
 * auras); without, a plain sheet. With `target` (a fight unit id), the land % and the damage are against it.
 */
export function abilityDetails(unit: Unit, ability: Ability, ctx?: { state?: GameState | null; target?: string }): AbilityDetails {
  const { c, u, ab, inFight } = prep(unit, ability, ctx?.state);
  const f = c.f;
  const target = inFight && ctx?.target ? f.units[ctx.target] : undefined;
  const b = peekBuffs(u, ab);
  const est = plainEstimate(c, u, ab);
  const outs = ab.hit ? hitOutcomes(c, u, ab, b, target) : castOutcomes(c, u, ab, b);
  const heads = outs.reduce((s, o) => s + o.p * o.heads, 0);
  const dmgT = ab.hit && target ? damageEstimate(c, u, ab, target, outs, b) : undefined;
  const plainPre = ab.hit ? damageEstimate(c, u, ab, dummyUnit(u.side === 'merc' ? 'foe' : 'merc', expectedMercHp(u.level ?? 1)), outs, b, { plain: true }).pre : 0;
  const x: WordCtx = { c, u, ab, target, plusLand: ab.coin?.land ?? 0, pre: dmgT?.pre ?? plainPre, heads, defTo: ab.target.side === 'self' ? 'self' : 'target' };

  const d: AbilityDetails = {
    id: ab.id, name: ab.name, skill: ab.skill, attr: abilityAttrText(ab, u), ownSkill: ab.rider?.skill ?? ab.skill, mods: modDetails(ab), summary: '', gist: '', from: [...ab.from], fromText: `from ${ranksWord(ab.from)}`,
    targets: targetWords(ab.rider ? ab.rider.target : ab.target), hits: ab.hit?.hits ?? 1, hitMods: (ab.hit?.mods ?? []).map(hitModWords), effects: [],
    estimate: { ...est, ...(target && dmgT ? { vs: target.name, vsDmg: { min: dmgT.min, max: dmgT.max, avg: dmgT.avg } } : {}) }, costs: costList(ab), notes: [],
  };
  if (u.side === 'merc' && (ab.hit || needsFlip([...ab.effects, ...(ab.rider?.effects ?? [])]))) { // resolve.ts: a card flips only for a hit or a flip-scaled number
    const cb = coinBreakdown(u, ab)!; // D-0218: "CHA 11 + Holy 2 = 13 coins"
    d.coins = { n: cb.total, headsPct: target ? headsChance(c, u, b.bless, ab, target) : est.headsPct, ...(ab.hit ? { critPct: est.critPct } : {}), text: cb.text };
  }
  if (ab.hit) {
    const h = ab.hit;
    d.type = hitType(u, h, target);
    d.power = h.dmg != null ? `${num(h.dmg)} a hit${h.hits && h.hits > 1 ? ` × ${h.hits} hits` : ''}` : `${pc(h.power)} power per head${h.hits && h.hits > 1 ? ` × ${h.hits} hits, each its own flip` : ''}`;
    if (h.type === 'anyElement') d.notes.push("any element: you pick Fire, Frost, Lightning or Chaos each use");
    if (h.type === 'bloodline') d.notes.push(`your bloodline element (${d.type})`);
    if (h.splash) d.notes.push(`neighbours take ${pc(h.splash)} of the hit`);
    if (h.chain) d.notes.push(`chain: ${h.chain.map(pc).join(' → ')} down the line`);
  }
  d.effects = (ab.rider ? ab.rider.effects : ab.effects).flatMap(e => effWords(e, ab.rider ? { ...x, ab: { ...ab, target: ab.rider.target }, defTo: ab.rider.target.side === 'self' ? 'self' : 'target' } : x));
  if (ab.rider) {
    d.rider = {
      attack: ab.rider.atkName ?? 'your best 0-cooldown attack', from: `from ${ranksWord(ab.rider.atkFrom ?? ab.from)}`,
      text: `also attacks ${targetWords(ab.target)} with ${ab.rider.atkName ?? 'your best 0-cooldown attack'} at ${pc(P.supportRider)} power (${pc(ab.hit?.power ?? 0)} per head, ${d.type ?? ''}), from ${ranksWord(ab.rider.atkFrom ?? ab.from)}; where it can't, the support part works alone`,
      gist: `also attacks ${targetWords(ab.target, false).replace(/ {2,}/g, ' ').trim()} with ${ab.rider.atkName ?? 'your best 0-cooldown attack'} at ${pc(P.supportRider)} power (${pc(ab.hit?.power ?? 0)} per head, ${d.type ?? ''}); where it can't reach, the support part works alone`,
    };
  }
  if (ab.cost?.cd) d.cooldown = ab.cost.cd;
  if (ab.cost?.usesFight != null) d.uses = `${ab.cost.usesFight} use${ab.cost.usesFight > 1 ? 's' : ''} a fight`;
  if (ab.cost?.usesQuest != null) d.uses = `${ab.cost.usesQuest} use${ab.cost.usesQuest > 1 ? 's' : ''} a quest`;
  if (ab.coin?.heads) d.notes.push(`+${Math.round(ab.coin.heads * 100)} points heads chance`);
  if (ab.noRider) d.notes.push('no attack: unlike other support cards, it brings no attack' /* D-0215 */);
  if (ab.coin?.gamble) d.notes.push('Gamble: all heads or all tails');
  if (ab.coin?.reroll) d.notes.push(`re-flips once when under ${pc(P.badFlipShare)} heads`);
  if (ab.coin?.land) d.notes.push(`+${pc(ab.coin.land)} land chance on its bad statuses and moves`);
  if (ab.coin?.repeatChance) d.notes.push(`${pc(ab.coin.repeatChance)} chance to fire again (not in the estimate)`);
  if (ab.hit && u.side === 'merc') d.notes.push(`crit ${pc(est.critPct)} a hit: every coin heads`);

  // the summary: one plain sentence of what it does
  const e = target && d.estimate.vsDmg ? d.estimate.vsDmg : est.dmg;
  const range = (x: Estimate): string => (x.min === x.max ? `${x.min}` : `${x.min}–${x.max}`);
  const dmg = ab.hit && e ? ` for ${range(e)} ${d.type} damage (avg ${num(e.avg)})${d.hits > 1 ? ` over ${d.hits} hits` : ''}${target ? ` vs ${target.name}` : ''}` : '';
  const sum = (wr: boolean): string => {
    const tw = (t: Ability['target']): string => targetWords(t, wr).replace(/ {2,}/g, ' ').replace(/ (?=[,)])/g, '').trim();
    const head = ab.rider ? `Supports ${tw(ab.rider.target)}` : ab.hit ? `Hits ${tw(ab.target)}${dmg}` : ab.target.side === 'self' ? 'Used on yourself' : `Used on ${tw(ab.target)}`;
    return [
      `${head}${sup ? `; ${sup}` : ''}.`, fx ? `${cap(fx)}${rest.length > 3 ? '; …' : ''}.` : '',
      ab.rider ? `Also attacks ${tw(ab.target)}${dmg} with ${d.rider!.attack}.` : '', wr ? `Used ${d.fromText}.` : '',
    ].filter(Boolean).join(' ');
  };
  const sup = [est.heal ? `heals ${range(est.heal)} (avg ${num(est.heal.avg)})` : '', est.shield ? `shields ${range(est.shield)} (avg ${num(est.shield.avg)})` : ''].filter(Boolean).join(', ');
  const rest = d.effects.filter(l => !/^(heals|shields) /.test(l.text));
  const fx = rest.slice(0, 3).map(l => l.text.replace(/ \(.*?\)/, '')).join('; ');
  const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
  d.summary = sum(true);
  d.gist = sum(false);
  return d;
}

/** the unit and ability as used now (a fight it is in: its live unit, rank patch) or on a sheet (a neutral fight around it) */
function prep(unit: Unit, ability: Ability, state?: GameState | null): { c: Ctx; u: Unit; ab: Ability; inFight: boolean } {
  const f = state?.fight;
  const inFight = !!f && f.units[unit.id] != null && !f.result;
  let u = inFight ? f!.units[unit.id]! : unit;
  // a skill the merc hasn't learned yet (a level-up pick card): its coins as it will start, Lv 1 with the skill's attrs
  if (u.side === 'merc' && !u.skills?.[ability.skill] && SKILLS[ability.skill]) u = { ...u, skills: { ...u.skills, [ability.skill]: { level: 1, attrs: [...SKILLS[ability.skill]!.attrs] } } };
  const c: Ctx = inFight ? { s: state!, f: f!, ev: [] } : standaloneCtx(u);
  return { c, u, ab: inFight ? atRank(c, u, ability) : ability, inFight };
}

/** the plain estimate of a unit's ability (no target), as used now in a fight when `state` holds one */
export function abilityEstimate(unit: Unit, ability: Ability, state?: GameState | null): PlainEstimate {
  const { c, u, ab } = prep(unit, ability, state);
  return plainEstimate(c, u, ab);
}
