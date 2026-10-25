// Ability value budget (D-0221, proposed): every battle card is worth 100 points plus what its drawbacks pay; a point is 1% of a
// standard hit. abilityValue prices a card's effects against its budget, so a script can list the cards that are off. Design tool only:
// the fight never reads it.
import { P } from '../params';
import { BAD_STACKS, BAD_TOKENS } from '../fight/core';
import type { Ability, Effect, HitMod, Targeting } from '../types';

/** the price table, in points (1 = 1% of a standard hit); statuses are priced raw here and then × delay */
export const VALUE = {
  base: 100,               // a 0-cd card used from 2 ranks, reaching 2 foe ranks, one target
  rank: 10,                // each "from" or foe target rank fewer than 2 pays +10, each one more costs −10
  cd: 10,                  // each round of cooldown
  usesFight: 50,           // 1 a fight
  usesQuest: { 1: 120, 2: 80 } as Record<number, number>,
  selfBadToken: 20,        // each bad token you put on yourself
  stress: 2,               // each point of stress the card costs
  hpPct: 1.5,              // each % of max HP the card costs
  areaShare: 1.2,          // an area card splits 120% of its budget between its targets
  delay: 2 / 3,            // what pays off on a later turn (statuses, stacks, setup) counts ×⅔
  token: { strength: 50, block: 50, vulnerable: 50, weak: 50, dodge: 50, blessed: 30, cursed: 30, keen: 25, haste: 15, slow: 15, stun: 90,
    physicalVuln: 25, fireVuln: 25, frostVuln: 25, lightningVuln: 25, chaosVuln: 25, festering: 20, grievous: 25, grappled: 20, ward: 30,
    empowered: 50, lingering: 30, echo: 100, deathward: 40 } as Record<string, number>,
  plus: 1.5,               // a plus tier
  state: { guarded: 25, stealth: 25, taunt: 20, riposte: 20, marked: 15, leech: 15, steeled: 15, frostguard: 15, vengeful: 15 } as Record<string, number>, // each turn; Riposte at 60% potency
  move: 20,                // a push or pull on a foe, an ally moved or swapped
  cleanse: { all: 40, one: 30, list: 30 },
  stressPoint: 5,          // each point of ally stress relieved (−5 = 25)
  extraTurn: 100,
  cooldownRound: 20,       // each round of cooldown cut
  condition: 0.5,          // a payoff on a condition (vs Marked, on kill, an "if") counts half
  unpriced: 40,            // a card shape with no rule yet (burst, cash in, spread): flagged
  // a skill's role (designer 2026-10-25: "being weak from the skill (eg attack skills of the holy magic category) also adds a malus"):
  // an attack from a support skill gets a smaller budget; damage skills keep the full one
  roleMalus: { damage: 0, mixed: -10, support: -25 },
  role: {
    'Two-handed': 'damage', Polearm: 'damage', 'Dual Wield': 'damage', 'Single Weapon': 'damage', Unarmed: 'damage', Shooting: 'damage', Throwing: 'damage',
    Fire: 'damage', Frost: 'damage', Lightning: 'damage', Executioner: 'damage', 'Beast Blood': 'damage', 'Ancient Blood': 'damage',
    'Weapon and Shield': 'mixed', Dark: 'mixed', Berserk: 'mixed', Stealth: 'mixed', Retaliation: 'mixed', 'Dirty Fighting': 'mixed', 'Animal Companion': 'mixed',
    Holy: 'support', Doctor: 'support', Alchemy: 'support', Leadership: 'support', Performance: 'support', Warfare: 'support', Defender: 'support',
    Survivor: 'support', Precision: 'support', Concentration: 'support', Carousing: 'support',
  } as Record<string, 'damage' | 'mixed' | 'support'>,
  // a card that goes against its skill's theme (designer 2026-10-25: "polearm main theme is advancing, so any attack that moves user
  // backwards has a big malus") gets a smaller budget; each skill names what is against it
  againstTheme: -30,
  against: {
    Polearm: ['stepBack'], 'Beast Blood': ['stepBack'], Shooting: ['frontOnly'], Unarmed: ['backRanks'],
  } as Record<string, ('stepBack' | 'stepForward' | 'frontOnly' | 'backRanks')[]>,
};

/** which of a skill's against-theme rules a card breaks */
export function againstTheme(ab: Ability): string[] {
  const skill = ab.rider?.skill ?? ab.skill, out: string[] = [];
  const steps = [...ab.effects, ...(ab.rider?.effects ?? [])].filter((e): e is Extract<Effect, { k: 'step' }> => e.k === 'step');
  for (const r of VALUE.against[skill] ?? []) {
    if (r === 'stepBack' && steps.some(e => e.dir === -1)) out.push('steps you back');
    if (r === 'stepForward' && steps.some(e => e.dir === 1)) out.push('steps you forward');
    if (r === 'frontOnly' && ab.from.every(x => x <= 2)) out.push('used only from the front');
    if (r === 'backRanks' && ab.from.some(x => x >= 3)) out.push('used from the back');
  }
  return out;
}

export interface ValueLine { what: string; pts: number }
export interface AbilityValue { budget: number; value: number; ratio: number; budgetLines: ValueLine[]; valueLines: ValueLine[]; flags: string[]; effects: number }

const count = (t: Targeting): number => (t.ranks ?? [1, 2, 3, 4]).length;
/** how many units an area effect lands on, as a single-target equivalent (÷ the area share) */
function areaN(t: Targeting): number {
  if (t.side === 'self') return 1;
  const a = t.area ?? 'one';
  if (a === 'all') return Math.max(1, count(t) - (t.other ? 1 : 0));
  if (a === 'pair') return 2;
  return t.withBehind ? 2 : 1;
}

/** what a card is worth against what it may spend */
export function abilityValue(ab0: Ability): AbilityValue {
  // the support rider is priced out (D-0221 removes it): the card is its support part only
  const ab: Ability = ab0.rider ? { ...ab0, target: ab0.rider.target, effects: ab0.rider.effects, hit: undefined } : ab0;
  const B: ValueLine[] = [], V: ValueLine[] = [], flags: string[] = [];
  const b = (what: string, pts: number): void => { if (pts) B.push({ what, pts }); };
  const v = (what: string, pts: number): void => { if (pts) V.push({ what, pts }); };
  const t = ab.target, foe = t.side === 'foe', area = (t.area ?? 'one') === 'all' || t.area === 'pair';
  const n = areaN(t), split = area ? n / VALUE.areaShare : 1; // area: n targets at 1/1.2 each

  b('base', VALUE.base);
  b(`used from ${ab.from.length} rank${ab.from.length > 1 ? 's' : ''}`, (2 - ab.from.length) * VALUE.rank);
  if (foe && !area && !t.pick) b(`reaches ${count(t)} foe rank${count(t) > 1 ? 's' : ''}`, (2 - count(t)) * VALUE.rank);
  if (t.pick === 'marked' || t.pick === 'lastAttacker') b(`reaches ${t.pick === 'marked' ? 'a Marked foe' : 'the last attacker'} anywhere`, -2 * VALUE.rank);
  const role = VALUE.role[ab0.rider?.skill ?? ab0.skill] ?? 'damage';
  if (ab.hit) b(`${role} skill's attack`, VALUE.roleMalus[role]);
  for (const w of againstTheme(ab0)) b(`against ${ab0.rider?.skill ?? ab0.skill}'s theme: ${w}`, VALUE.againstTheme);
  const c = ab.cost;
  if (c?.cd) b(`cooldown ${c.cd}`, c.cd * VALUE.cd);
  if (c?.usesFight != null) b(`${c.usesFight}/fight`, c.usesFight === 1 ? VALUE.usesFight : VALUE.usesFight * 0.6);
  if (c?.usesQuest != null) b(`${c.usesQuest}/quest`, VALUE.usesQuest[c.usesQuest] ?? 50);
  if (c?.stress) b(`${c.stress} stress`, c.stress * VALUE.stress);
  if (c?.hpShare) b(`${Math.round(c.hpShare * 100)}% HP`, c.hpShare * 100 * VALUE.hpPct);

  const h = ab.hit, power = h ? h.power * 100 : 100; // a no-hit card's flip is a 100% flip
  if (h) {
    const hits = h.hits ?? 1;
    v(`${Math.round(power)}%${hits > 1 ? ` ×${hits}` : ''}${area ? ` on ${n} (÷${VALUE.areaShare})` : ''}`, power * hits * split);
    if (h.splash) v(`splash ${Math.round(h.splash * 100)}% on a neighbour`, power * h.splash);
    if (h.chain) v(`chain ${h.chain.map(x => Math.round(x * 100)).join('/')}`, power * h.chain.reduce((s, x) => s + x, 0) * 0.75); // later links often miss
    for (const m of h.mods ?? []) v(...hitMod(m, power));
  }
  let effects = 0;
  const walk = (es: Effect[], mult: number, label = ''): void => {
    for (const e of es) {
      effects++;
      const self = e.k !== 'if' && e.k !== 'onKill' && 'to' in e && e.to === 'self';
      const onArea = self ? 1 : split;
      const D = VALUE.delay;
      switch (e.k) {
        case 'token': {
          const base = VALUE.token[e.token] ?? 30, copies = e.copies ?? 1, bad = BAD_TOKENS.has(e.token);
          if (bad && (self || (t.side !== 'foe' && e.to !== 'target'))) { b(`${label}${e.token} on you`, VALUE.selfBadToken * copies); break; }
          v(`${label}${copies} ${e.token}${e.plus ? '+' : ''}`, base * copies * (e.plus ? VALUE.plus : 1) * D * onArea * mult * (e.chance ?? 1));
          break;
        }
        case 'state': v(`${label}${e.state} ${e.turns ?? 1}t`, (VALUE.state[e.state] ?? 15) * (e.turns ?? 1) * (e.state === 'riposte' ? (e.potency ?? 0.6) / 0.6 : 1) * D * onArea * mult); break;
        case 'stack': case 'elementStack': {
          const s = 'stack' in e ? e.stack : 'element';
          const share = e.share ?? (s === 'shocked' ? P.shockedShare : s === 'regen' ? P.regenShare : P.dotShare), cnt = s === 'shocked' ? 1 : ('count' in e ? e.count : undefined) ?? P.dotCount;
          const basis = s === 'regen' || ('of' in e && e.of && e.of !== 'hit') ? 100 : power;
          v(`${label}${s} ${Math.round(share * 100)}%×${cnt}`, basis * share * cnt * D * onArea * mult);
          break;
        }
        case 'heal': case 'shield': {
          if (e.maxHpShare) { flags.push(`${e.k} by max HP share: unpriced`); v(`${label}${e.k} ${Math.round(e.maxHpShare * 100)}% max HP`, VALUE.unpriced * mult); break; }
          const p = (e.power ?? 1) * 100 + ((e.k === 'heal' && (e.triage ?? e.desperate)) || 0) * 50;
          v(`${label}${e.k} ${Math.round(p)}%`, p * onArea * mult);
          break;
        }
        case 'hurt': b(`${label}hurts the ally ${Math.round((e.power ?? 0) * 100)}%`, (e.power ?? 0) * 100); break;
        case 'leechHit': v(`${label}leech ${Math.round(e.share * 100)}%`, power * e.share); break;
        case 'step': break; // your own step: free
        case 'push': case 'pull': v(`${label}${e.k} ${e.n}`, VALUE.move * mult); break;
        case 'allyStep': v(`${label}ally steps`, VALUE.move * mult); walk([...(e.onForward ?? []), ...(e.onBack ?? [])], mult * 0.5, label); break;
        case 'swapPair': v(`${label}swap`, VALUE.move * mult); break;
        case 'cleanse': v(`${label}cleanse ${Array.isArray(e.what) ? 'some' : e.what}`, (Array.isArray(e.what) ? VALUE.cleanse.list : VALUE.cleanse[e.what]) * onArea * mult); break;
        case 'end': if (self || e.to === 'self') b(`${label}ends your ${e.what.join('/')}`, VALUE.selfBadToken); break;
        case 'burst': case 'cashIn': case 'spread': flags.push(`${e.k}: unpriced`); v(`${label}${e.k}`, VALUE.unpriced * onArea * mult); break;
        case 'if': walk(e.then, mult * VALUE.condition, `${label}if: `); if (e.else) walk(e.else, mult * VALUE.condition, `${label}else: `); break;
        case 'onKill': walk(e.then, mult * VALUE.condition, `${label}on kill: `); if (e.carry) v(`${label}on kill: carry on`, power * VALUE.condition * mult); break;
        case 'executeBelow': v(`${label}execute <${Math.round(e.share * 100)}%`, 30 * mult); break;
        case 'cooldowns': v(`${label}cooldowns ${e.delta}`, Math.abs(e.delta) * VALUE.cooldownRound * D * mult * (e.delta < 0 ? 1 : -1)); break;
        case 'extraTurn': v(`${label}ally acts again`, VALUE.extraTurn * mult); break;
        case 'stress': if (e.n < 0) v(`${label}stress ${e.n}`, -e.n * VALUE.stressPoint * (e.to === 'otherAllies' ? 3 / VALUE.areaShare : onArea) * mult); break;
      }
    }
  };
  walk(ab.effects, 1);
  if (ab0.byRank) flags.push('rank patches: priced as the base card');
  if (ab.coin) flags.push('coin mods: unpriced');
  const budget = B.reduce((s, x) => s + x.pts, 0), value = V.reduce((s, x) => s + x.pts, 0);
  return { budget, value, ratio: value / budget, budgetLines: B, valueLines: V, flags, effects: effects + (h ? 1 : 0) };
}

function hitMod(m: HitMod, power: number): [string, number] {
  const half = VALUE.condition;
  switch (m.k) {
    case 'moreVs': return [`+${Math.round(m.more * 100)}% on a condition`, power * m.more * half];
    case 'morePerBad': return [`+${Math.round(m.more * 100)}% a bad status`, power * m.more * half];
    case 'execute': case 'desperate': case 'payback': return [`up to +${Math.round(m.upTo * 100)}%`, power * m.upTo * half * 0.5];
    case 'perSelf': return [`+${Math.round(m.more * 100)}% per ${m.status}`, power * m.more * half];
    case 'whileStealth': return [`${Math.round(m.power * 100)}% from Stealth`, (m.power * 100 - power) * half];
    case 'crit': return [`+${Math.round(m.add * 100)}% crit`, power * m.add];
    case 'increased': return [`${Math.round(m.inc * 100)}% increased`, power * m.inc * (m.cond ? half : 1)];
  }
}
