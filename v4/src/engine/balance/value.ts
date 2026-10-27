// Ability value budget (D-0221, proposed): every battle card is worth 100 points plus what its drawbacks pay; a point is 1% of a
// standard hit. abilityValue prices a card's effects against its budget, so a script can list the cards that are off. Design tool only:
// the fight never reads it.
import { P } from '../params';
import { BAD_TOKENS } from '../fight/core';
import type { Ability, Effect, HitMod, Targeting } from '../types';
import { BASE_ABILITIES, SKILL_ABILITIES } from '../data/abilities';

/** the price table, in points (1 = 1% of a standard hit); status prices are raw here and then × delay. Designer rulings 2026-10-25 are marked (d); the rest the designer left to Claude (D-0221).
 * A new mechanic gets its price here before any card uses it (D-0221). */
export const VALUE = {
  base: 100,               // a 0-cd card used from ranks 1-2, reaching one foe in ranks 1-2
  rank: 10,                // width: each "from" or foe target rank fewer than 2 pays +10, each one more costs −10
  width: false,            // proposed: position replaces width (both together price the same thing twice: Heavy Strike 120, Smite 10)
  // position (d: "melee > ranged", "hitting backline is harder"): the card takes the lowest value of its ranks, for both sides
  posFrom: { 1: 10, 2: 0, 3: -5, 4: -10 } as Record<number, number>,
  posTarget: { 1: 10, 2: 0, 3: -5, 4: -10 } as Record<number, number>,
  cd: 10,                  // (d) each round of cooldown (cooldown 1: used turn 1, usable again turn 3)
  usesFight: 50,           // 1 a fight
  usesQuest: { 1: 100, 2: 80 } as Record<number, number>, // (d)
  selfBadShare: 0.7,       // (d) a bad token on yourself pays 70% of what it would be worth on a foe
  stress: 3,               // (d) each point of stress the card costs
  hpPct: 2,                // (d) each % of max HP the card costs
  areaTotal: { 1: 1, 2: 1.3, 3: 1.6, 4: 1.9 } as Record<number, number>, // (d, D-0223) the total an area card spreads over its targets: more targets, more bonus
  delay: 2 / 3,            // what pays off on a later turn counts ×⅔ (d: delayed damage may be 150% of a direct hit)
  copies: [1, 0.85, 0.7],  // (d: the first copy costs the most) each further copy of a token
  token: { strength: 60, block: 60, vulnerable: 60, weak: 60, dodge: 60, blessed: 60, cursed: 60, keen: 60, haste: 15, slow: 15,
    // D-0228: every token that changes a number sits at the 50% baseline; one that touches only one damage type, DoT or healing is priced lower
    physicalVuln: 45, fireVuln: 45, frostVuln: 45, lightningVuln: 45, chaosVuln: 45, festering: 40, grievous: 45, grappled: 25, ward: 35,
    empowered: 60, lingering: 35, echo: 120, deathward: 45 } as Record<string, number>,
  stun: 60,                // (d) Stun: flat, no delay, no copies
  stunArea: 100,           // D-0281 (d: "add budget for stun on two targets to be like 200%. its VERY rare"): Stun on an area, 100 a foe with no area share
  plus: 1.5,               // a plus tier
  plusOf: { keen: 1.8 } as Record<string, number>, // D-0226: Keen+ is a sure crit (about +90% damage at usual heads odds) against Keen's +50%
  // each turn; Riposte at 60% potency. D-0281 (d): Marked 35 like Guarded and Stealth ("a skill that marks 3 turns should just be that alone");
  // Taunt 20 → 10, so a card affords Taunt 3 rounds (+ its 1 Block, abilities.ts tauntRule) with a small hit or a self shield; Dread (stress each turn) as the rest
  state: { guarded: 35, stealth: 35, marked: 35, taunt: 10, riposte: 20, leech: 15, steeled: 15, frostguard: 15, vengeful: 15, dread: 15, root: 15 } as Record<string, number>,
  stateNow: ['guarded', 'stealth', 'marked', 'root'] as string[], // Root (D-0286 proposed, Unarmed's Grapple) holds the foe from its next move at once; // (d: "guard should be 35 per turn, same for stealth (so by default 3 turns)"; D-0281 Marked) they work at once: no delay
  move: 30,                // (d) a push or pull on a foe; an ally moved or swapped
  moveRanks: { 1: 1, 2: 1.33, 3: 1.67 } as Record<number, number>, // D-0281 (d: "moving 2 ranks doesn't cost double, only slightly more"): a move of n ranks × this (pushes, pulls, ally steps, steps priced by a theme or out of position)
  // D-0281 (Claude, D-0282): your own fixed step that leaves the card's own ranks (from every rank it is used from) pays back: you can't use it again
  // where you land. By the ranks it really moves (the least from any of its ranks): 1 rank 20, 2 ranks 27, 3 ranks (the far end of the line) 60.
  // A 1-rank step that lands in the skill's home ranks (its first card's) pays nothing; not when a theme rule prices the step
  outOfPosition: { 1: 20, 2: 27, 3: 60 } as Record<number, number>,
  pickRandom: 20,          // D-0281: a random foe among 4 ranks pays back 20 (you lose the choice); × (ranks − 1) / 3, so 3 ranks 13, 2 ranks 7
  pickLowest: 1,           // D-0281 (designer: "strike the frailest with 'random' targeting should get extra budget"): an auto-pick of the weakest foe pays what random does (D-0282)
  allyRank: 10,            // D-0281 (Claude, D-0282, for Doctor's "stronger heal but more restrictive targeting"): a one-ally card that reaches only some ally ranks pays back 10 for each rank it can't reach, as the foe-side position rule; not a move card (its limit only rules out allies that can't move)
  // D-0281 (designer: Executioner "most of their attacks should hit 1-3 ... from range 1-3 ... its ok to give it extra budget for this line"; Claude, D-0282):
  // an attack of the skill used from rank 3 gets back the −10 the position rule takes for reaching from rank 3 and to rank 3
  reachBonus: { Executioner: 10 } as Record<string, number>,
  only: { stealth: 90, hurt: 10, other: 20 } as Record<string, number>, // D-0281: usable only from Stealth +90 (d: Stealth costs a turn, "like 90%"); only while hurt (not at full HP) +10 (a small drawback)
  cleanse: { all: 60, one: 30, list: 40 }, // (d) every bad status 60, one kind 30
  stressPoint: 12,         // D-0240 → D-0241: each point of ally stress relieved
  extraTurn: 150,          // D-0281 (d): an ally (or you) acting again
  cooldownRound: 20,       // each round of cooldown cut
  executePct: 2,           // (d: depends on X) each % of an execute threshold
  clearCorpses: 20,        // D-0281 (Claude, D-0282, for Holy's corpse cards): clearing the corpses a hit touches opens the foes' line (reach and pace); its payoff counts half (a corpse must be there)
  condition: 0.5,          // a payoff on a condition (on kill, an "if") counts half
  condMore: 0.25,          // D-0281 (d, as in Darkest Dungeon): "X% more damage against a condition" counts a quarter: +80% on a 100% hit is 20 points
  unpriced: 40,            // a card shape with no rule yet (burst, cash in, spread): flagged
  // priced by Claude (D-0221: a mechanic gets its price before cards use it); each needs the status already there, so half (condition)
  burst: { bleed: 75, burn: 75, poison: 75, chilled: 75, shocked: 25, regen: 45 } as Record<string, number>, // one full application, dealt now
  cashInCopies: 1.5,       // statuses a cash in expects to remove
  spreadTo: 2,             // a spread copies the stack onto both neighbours
  // a skill's role (designer 2026-10-25: "being weak from the skill (eg attack skills of the holy magic category) also adds a malus"):
  // an attack from a support skill gets a smaller budget; damage skills keep the full one
  roleMalus: { damage: 0, mixed: -10, support: -30 }, // (d) support −30
  offRoleSupport: -15,     // a damage skill's card that doesn't attack (Frost's Ice Shield): weaker than a support skill's
  role: {
    'Two-handed': 'damage', Polearm: 'damage', 'Dual Wield': 'damage', 'Single Weapon': 'damage', Unarmed: 'damage', Shooting: 'damage', Throwing: 'damage',
    Fire: 'damage', Frost: 'damage', Lightning: 'damage', Executioner: 'damage', 'Beast Blood': 'damage', 'Ancient Blood': 'damage',
    'Weapon and Shield': 'mixed', Dark: 'mixed', Berserk: 'mixed', Stealth: 'mixed', Retaliation: 'mixed', 'Dirty Fighting': 'mixed', 'Animal Companion': 'mixed',
    Holy: 'support', Doctor: 'support', Alchemy: 'support', Leadership: 'support', Performance: 'support', Warfare: 'support', Defender: 'support',
    Survivor: 'support', Precision: 'support', Concentration: 'support', Carousing: 'support',
  } as Record<string, 'damage' | 'mixed' | 'support'>,
  // a card that goes against its skill's theme (designer 2026-10-25: "polearm main theme is advancing, so any attack that moves user
  // backwards has a big malus") gets a smaller budget; each skill names what is against it
  againstTheme: -40,       // (d)
  // a card that does its skill's theme at a cost (d: "FOR skill theme is +40 (ie polearm advancing and putting you in a wrong position)")
  forTheme: 40,
  for: { Polearm: ['stepForward'] } as Record<string, ('stepBack' | 'stepForward' | 'frontOnly' | 'backRanks' | 'allyStress' | 'allAllies')[]>,
  against: {
    Polearm: ['stepBack'], 'Beast Blood': ['stepBack'], Shooting: ['frontOnly'], Unarmed: ['backRanks'], Carousing: ['allyStress'], // D-0241: relieving an ally's stress isn't Carousing's theme
    Doctor: ['allAllies'], // D-0281 (d): "the all allies version of their skills should be weaker, their focus is single target"
  } as Record<string, ('stepBack' | 'stepForward' | 'frontOnly' | 'backRanks' | 'allyStress' | 'allAllies')[]>,
};

/** which of a skill's theme rules a card meets: `against` (a malus) or `for` (its theme at a cost, a bonus) */
export function themeRules(ab: Ability, which: 'against' | 'for'): string[] {
  const skill = ab.rider?.skill ?? ab.skill, out: string[] = [];
  const steps = [...ab.effects, ...(ab.rider?.effects ?? [])].filter((e): e is Extract<Effect, { k: 'step' }> => e.k === 'step');
  for (const r of VALUE[which][skill] ?? []) {
    if (r === 'stepBack' && steps.some(e => e.dir === -1)) out.push('steps you back');
    if (r === 'stepForward' && steps.some(e => e.dir === 1)) out.push('steps you forward');
    if (r === 'frontOnly' && ab.from.every(x => x <= 2)) out.push('used only from the front');
    if (r === 'backRanks' && ab.from.some(x => x >= 3)) out.push('used from the back');
    if (r === 'allyStress' && [...ab.effects, ...(ab.rider?.effects ?? [])].some(e => e.k === 'stress' && e.n < 0 && e.to !== 'self')) out.push("relieves an ally's stress");
    if (r === 'allAllies' && ab.target.side === 'ally' && ab.target.area === 'all') out.push('reaches all allies');
  }
  return out;
}

export interface ValueLine { what: string; pts: number }
export interface AbilityValue { budget: number; value: number; ratio: number; budgetLines: ValueLine[]; valueLines: ValueLine[]; flags: string[]; effects: number }

const count = (t: Targeting): number => (t.ranks ?? [1, 2, 3, 4]).length;
/** a skill's home ranks: where its first card is used from (D-0224) */
const homeRanks = (skill: string): number[] => { const id = SKILL_ABILITIES[skill]?.[0]; return id ? [...(BASE_ABILITIES[id]?.from ?? [])] : []; };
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
  const n = areaN(t), split = area ? n / (VALUE.areaTotal[Math.min(4, n)] ?? 1) : 1; // area: n targets share the area total

  b('base', VALUE.base);
  if (VALUE.width) b(`used from ${ab.from.length} rank${ab.from.length > 1 ? 's' : ''}`, (2 - ab.from.length) * VALUE.rank);
  if (VALUE.width && foe && !area && !t.pick) b(`reaches ${count(t)} foe rank${count(t) > 1 ? 's' : ''}`, (2 - count(t)) * VALUE.rank);
  if (VALUE.width && (t.pick === 'marked' || t.pick === 'lastAttacker')) b(`reaches ${t.pick === 'marked' ? 'a Marked foe' : 'the last attacker'} anywhere`, -2 * VALUE.rank);
  if (ab.hit) { const pf = Math.min(...ab.from.map(r => VALUE.posFrom[r] ?? 0)); b(`used from rank ${Math.max(...ab.from)} (position)`, pf); }
  if (foe) { const rs = t.pick === 'marked' || t.pick === 'lastAttacker' ? [1, 2, 3, 4] : t.ranks ?? [1, 2, 3, 4]; b(`hits rank ${Math.max(...rs)} (position)`, Math.min(...rs.map(r => VALUE.posTarget[r] ?? 0))); }
  if (t.side === 'ally' && t.ranks && (t.area ?? 'one') === 'one' && !ab.effects.some(e => e.k === 'allyStep')) b(`reaches only ally rank ${t.ranks.join('–')}`, VALUE.allyRank * (4 - t.ranks.length));
  const role = VALUE.role[ab0.rider?.skill ?? ab0.skill] ?? 'damage';
  const reach = VALUE.reachBonus[ab0.rider?.skill ?? ab0.skill];
  if (reach && ab.hit && ab.from.includes(3)) b(`${ab0.rider?.skill ?? ab0.skill}'s reach from rank 3`, reach);
  if (ab.hit) b(`${role} skill's attack`, VALUE.roleMalus[role]);
  if (!ab.hit && role === 'damage') b("damage skill's support card", VALUE.offRoleSupport);
  const steps = ab.effects.filter((e): e is Extract<Effect, { k: 'step' }> => e.k === 'step');
  const stepF = (w: string): number => (w.startsWith('steps you') ? VALUE.moveRanks[Math.min(3, Math.max(...steps.map(e => e.n ?? 1), 1))] ?? 1 : 1); // D-0281: 2 ranks ×1.33
  const themed = [...themeRules(ab0, 'against'), ...themeRules(ab0, 'for')];
  for (const w of themeRules(ab0, 'against')) b(`against ${ab0.rider?.skill ?? ab0.skill}'s theme: ${w}`, VALUE.againstTheme * stepF(w));
  for (const w of themeRules(ab0, 'for')) b(`${ab0.rider?.skill ?? ab0.skill}'s theme at a cost: ${w}`, VALUE.forTheme * stepF(w));
  if (!themed.some(w => w.startsWith('steps you'))) for (const e of steps) {
    const d = e.dir === 1 ? 1 : e.dir === -1 ? -1 : 0;
    if (!d || e.first) continue;
    const n = e.n ?? 1, to = (r: number): number => Math.min(4, Math.max(1, r - d * n));
    const out = ab.from.every(r => to(r) !== r && !ab.from.includes(to(r) as never));
    const home = homeRanks(ab0.rider?.skill ?? ab0.skill), moved = Math.min(...ab.from.map(r => Math.abs(to(r) - r)));
    if (out && (n > 1 || !ab.from.every(r => home.includes(to(r))))) b(`steps you ${moved > 1 ? `${moved} ranks ` : ''}out of position`, VALUE.outOfPosition[Math.min(3, moved)] ?? 0);
  }
  if (foe && t.pick === 'random') b(`random foe in ${count(t)} rank${count(t) > 1 ? 's' : ''}`, VALUE.pickRandom * (count(t) - 1) / 3);
  if (foe && t.pick === 'lowestHp') b(`auto-picks the weakest of ${count(t)} rank${count(t) > 1 ? 's' : ''}`, VALUE.pickRandom * (count(t) - 1) / 3 * VALUE.pickLowest);
  const c = ab.cost;
  if (c?.cd) b(`cooldown ${c.cd}`, c.cd * VALUE.cd);
  if (c?.usesFight != null) b(`${c.usesFight}/fight`, c.usesFight === 1 ? VALUE.usesFight : VALUE.usesFight * 0.6);
  if (c?.usesQuest != null) b(`${c.usesQuest}/quest`, VALUE.usesQuest[c.usesQuest] ?? 50);
  if (c?.stress) b(`${c.stress} stress`, c.stress * VALUE.stress);
  if (c?.hpShare) b(`${Math.round(c.hpShare * 100)}% HP`, c.hpShare * 100 * VALUE.hpPct);
  if (c?.only) {
    const k = c.only.k === 'selfHas' && c.only.status === 'stealth' ? 'stealth' : c.only.k === 'not' && c.only.cond.k === 'selfHpFull' ? 'hurt' : 'other';
    if (k === 'other') flags.push('usable-only condition: unpriced');
    b(k === 'stealth' ? 'only from Stealth' : k === 'hurt' ? 'only while hurt' : 'only on a condition', VALUE.only[k]!);
  }

  const h = ab.hit, power = h ? h.power * 100 : 100; // a no-hit card's flip is a 100% flip
  if (h) {
    const hits = h.hits ?? 1;
    v(`${Math.round(power)}%${hits > 1 ? ` ×${hits}` : ''}${area ? ` on ${n} (÷${VALUE.areaTotal[Math.min(4, n)]})` : ''}`, power * hits * split);
    if (h.splash) v(`splash ${Math.round(h.splash * 100)}% on a neighbour`, power * h.splash);
    if (h.chain) v(`chain ${h.chain.map(x => Math.round(x * 100)).join('/')}`, power * h.chain.reduce((s, x) => s + x, 0) * 0.75); // later links often miss
    for (const m of h.mods ?? []) v(...hitMod(m, power));
  }
  let effects = 0;
  const walk = (es: Effect[], mult: number, label = ''): void => {
    for (const e of es) {
      if (e.k !== 'if' && e.k !== 'onKill') effects++; // a condition wraps its payoff: the payoff is the part (Stun the Marked: a hit and a Stun)
      const self = e.k !== 'if' && e.k !== 'onKill' && 'to' in e && e.to === 'self';
      const allies = e.k !== 'if' && e.k !== 'onKill' && 'to' in e && e.to === 'allies'; // the whole squad: an area of 4
      const onArea = self ? 1 : allies ? 4 / VALUE.areaTotal[4]! : split;
      const D = VALUE.delay;
      switch (e.k) {
        case 'token': {
          const copies = e.copies ?? 1, bad = BAD_TOKENS.has(e.token);
          if (e.token === 'stun' && !self && !allies && area && n > 1) { v(`${label}stun on ${n} (area)`, VALUE.stunArea * n * mult * (e.chance ?? 1)); break; } // D-0281: VERY rare
          const worth = e.token === 'stun' ? VALUE.stun : (VALUE.token[e.token] ?? 30) * VALUE.copies.slice(0, copies).reduce((a, x) => a + x, 0) * (e.plus ? VALUE.plusOf[e.token] ?? VALUE.plus : 1) * D;
          if (bad && (self || (t.side !== 'foe' && e.to !== 'target'))) { b(`${label}${copies} ${e.token} on you`, worth * VALUE.selfBadShare); break; }
          v(`${label}${copies} ${e.token}${e.plus ? '+' : ''}`, worth * onArea * mult * (e.chance ?? 1));
          // priced by Claude (D-0221): more copies by HP lost (Desperate Rage) at half, as a condition; a hangover when the last copy goes
          if (e.copiesPerThirdHpLost) v(`${label}up to +${Math.max(0, 3 - copies)} by HP lost`, (VALUE.token[e.token] ?? 30) * VALUE.copies.slice(copies, 3).reduce((a, x) => a + x, 0) * (e.plus ? VALUE.plusOf[e.token] ?? VALUE.plus : 1) * D * VALUE.condition * mult);
          for (const h of e.then ?? []) if (h.k === 'token') {
            const hw = h.token === 'stun' ? VALUE.stun : (VALUE.token[h.token] ?? 30) * VALUE.copies.slice(0, h.copies ?? 1).reduce((a, x) => a + x, 0) * D;
            if (self || t.side === 'self') b(`${label}then ${h.copies ?? 1} ${h.token} on you (hangover)`, hw * VALUE.selfBadShare);
            else v(`${label}then ${h.copies ?? 1} ${h.token} on the ally (hangover)`, -hw * VALUE.selfBadShare * onArea * mult);
          }
          break;
        }
        case 'state': {
          v(`${label}${e.state} ${e.turns ?? 1}t`, (VALUE.state[e.state] ?? 15) * (e.turns ?? 1) * (e.state === 'riposte' ? (e.potency ?? 0.6) / 0.6 : 1) * (VALUE.stateNow.includes(e.state) ? 1 : D) * onArea * mult);
          for (const h of e.then ?? []) if (h.k === 'token') { // a hangover when the state ends: priced as a token's hangover
            const hw = h.token === 'stun' ? VALUE.stun : (VALUE.token[h.token] ?? 30) * VALUE.copies.slice(0, h.copies ?? 1).reduce((a, x) => a + x, 0) * D;
            if (self || t.side === 'self') b(`${label}then ${h.copies ?? 1} ${h.token} on you (hangover)`, hw * VALUE.selfBadShare);
            else v(`${label}then ${h.copies ?? 1} ${h.token} on the ally (hangover)`, -hw * VALUE.selfBadShare * onArea * mult);
          }
          break;
        }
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
        case 'push': case 'pull': v(`${label}${e.k} ${e.n}`, VALUE.move * (VALUE.moveRanks[Math.min(3, e.n)] ?? 1) * mult); break;
        case 'allyStep': v(`${label}ally steps${(e.n ?? 1) > 1 ? ` ${e.n}` : ''}`, VALUE.move * (VALUE.moveRanks[Math.min(3, e.n ?? 1)] ?? 1) * mult); walk([...(e.onForward ?? []), ...(e.onBack ?? [])], mult * 0.5, label); break;
        case 'swapPair': v(`${label}swap`, VALUE.move * mult); break;
        case 'cleanse': v(`${label}cleanse ${Array.isArray(e.what) ? 'some' : e.what}`, (Array.isArray(e.what) ? VALUE.cleanse.list : VALUE.cleanse[e.what]) * onArea * mult); break;
        case 'end': if (self || e.to === 'self') b(`${label}ends your ${e.what.join('/')}`, (VALUE.token[e.what[0]!] ?? 30) * D * VALUE.selfBadShare); break;
        case 'burst': v(`${label}burst ${e.stack} (if there)`, (VALUE.burst[e.stack] ?? 50) * VALUE.condition * onArea * mult); break;
        case 'cashIn': {
          const per = ((e.heal ?? 0) + (e.shield ?? 0)) * 100, clean = e.what === 'bad' ? VALUE.cleanse.all : VALUE.cleanse.one;
          v(`${label}cash in ${e.what} (if there)`, (per * VALUE.cashInCopies + (BAD_TOKENS.has(e.what as never) || e.what === 'bad' ? clean : 0)) * VALUE.condition * onArea * mult);
          break;
        }
        case 'spread': {
          const share = e.stack === 'shocked' ? P.shockedShare : P.dotShare, cnt = e.stack === 'shocked' ? 1 : P.dotCount;
          v(`${label}spread ${e.stack} (if there)`, power * share * cnt * D * VALUE.spreadTo * VALUE.condition * mult);
          break;
        }
        case 'if': walk(e.then, mult * VALUE.condition, `${label}if: `); if (e.else) walk(e.else, mult * VALUE.condition, `${label}else: `); break;
        case 'onKill': walk(e.then, mult * VALUE.condition, `${label}on kill: `); if (e.carry) v(`${label}on kill: carry on`, power * VALUE.condition * mult); break;
        case 'executeBelow': v(`${label}execute <${Math.round(e.share * 100)}%`, e.share * 100 * VALUE.executePct * mult); break;
        case 'clearCorpses': v(`${label}clears corpses`, VALUE.clearCorpses * mult); walk(e.then ?? [], mult * VALUE.condition, `${label}on clearing a corpse: `); break;
        case 'cooldowns': v(`${label}cooldowns ${e.delta}`, Math.abs(e.delta) * VALUE.cooldownRound * D * mult * (e.delta < 0 ? 1 : -1)); break;
        case 'extraTurn': v(`${label}${self || t.side === 'self' ? 'you act' : 'ally acts'} again`, VALUE.extraTurn * mult); break;
        case 'stress': if (e.n < 0) v(`${label}stress ${e.n}`, -e.n * VALUE.stressPoint * (e.to === 'otherAllies' ? 3 / VALUE.areaTotal[3]! : onArea) * mult); break;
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
    case 'moreVs': return [`+${Math.round(m.more * 100)}% on a condition`, power * m.more * VALUE.condMore];
    case 'morePerBad': return [`+${Math.round(m.more * 100)}% a bad status`, power * m.more * half];
    case 'execute': case 'desperate': case 'payback': return [`up to +${Math.round(m.upTo * 100)}%`, power * m.upTo * half * 0.5];
    case 'perSelf': return [`+${Math.round(m.more * 100)}% per ${m.status}`, power * m.more * half];
    case 'whileStealth': return [`${Math.round(m.power * 100)}% from Stealth`, (m.power * 100 - power) * half];
    case 'crit': return [`+${Math.round(m.add * 100)}% crit`, power * m.add];
    case 'increased': return [`${Math.round(m.inc * 100)}% increased`, power * m.inc * (m.cond ? half : 1)];
  }
}
