// Merc generator for skirmish mode (no AI): E-0011 recruit.mjs + E-0009 attributes.mjs + E-0012 mercs.mjs (level-ups, equip rule),
// on the v4 rules: mercs.md (stats, races, skills, stars, traits, level up), D-0175 (abilities at skill levels 1, 2, 4, 7, 10),
// D-0018 (3 coins a level), D-0104 → D-0279 (each battle skill's deal of 12 bases with mod offers rolled at recruitment, the engine's pick of 6), D-0121 → D-0173 (support riders).
// The AI's picks (skills, abilities, mods, names) are random stand-ins here.

import type { Ability, DamageType, Rank, Stat, Stats, Unit, WeaponStyle } from '../types';
import { P } from '../params';
import { chance, float, pick, seedRng, shuffle, weighted, type RngState } from '../rng';
import { CHECK_SKILLS, SKILLS, SKILL_ABILITIES, ability, abilityId, abilityRef, isDamaging, isSupport, isZeroCdAttack, healsTarget } from './abilities';
import { applyMods, fitMods, modOffer, rollModCount } from './abilityMods';
import { mercHpRaw, roundMaxHp } from './hp';
import { BODY_LEAN, TRAITS, starWeights, traitsOf, type TraitDef } from './traits';

export const STATS: Stat[] = ['STR', 'DEX', 'INT', 'CHA', 'CON', 'LUK'];
export type Race = 'human' | 'wolfkin' | 'catfolk' | 'elf' | 'dragonkin' | 'orc';
export type People = 'northerner' | 'western' | 'eastern' | 'southern';

// ============================================================ tables (mercs.md; E-0009, E-0011, E-0004 working odds)

/** Race weights (E-0011: human 40%, other races 12% each) and the race trait's +1 / −1 (D-0108, D-0110). */
export const RACE_WEIGHT: Record<Race, number> = { human: 40, wolfkin: 12, catfolk: 12, elf: 12, dragonkin: 12, orc: 12 };
export const RACE_SHIFT: Record<Race, [Stat, Stat] | null> = { human: null, wolfkin: ['DEX', 'INT'], catfolk: ['CHA', 'CON'], elf: ['INT', 'STR'], dragonkin: ['CON', 'DEX'], orc: ['STR', 'CHA'] };
export const PEOPLES: People[] = ['northerner', 'western', 'eastern', 'southern'];
/** D-0113: each stat 5–15 on a bell curve (Battle Brothers odds, %). */
export const STAT_ODDS: Record<number, number> = { 5: 0.1, 6: 1, 7: 5, 8: 14, 9: 19, 10: 21.8, 11: 19, 12: 14, 13: 5, 14: 1, 15: 0.1 };
/** Merc star, 1★–5★ in half steps: pull odds early and late in a game, mixed by progress (E-0004). */
export const MERC_STARS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const PULL_EARLY = [30, 22, 18, 12, 8, 5, 3, 1.5, 0.5], PULL_LATE = [8, 10, 14, 16, 16, 14, 11, 7, 4];
/** Skill and trait stars around the merc's star: same 45%, ±½★ 20% each, ±1★ 7.5% each (E-0011). */
const NEAR = [[-1, 7.5], [-0.5, 20], [0, 45], [0.5, 20], [1, 7.5]] as const;
/** Ability base rarity weights by skill star (E-0011 DEAL_W): rarer bases likelier at higher skill stars. */
const dealWeight = (skillStar: number, abStar: number): number => {
  const w = [0, 8, 6, 3, Math.max(0, 2 + (skillStar - 3)), 1][Math.min(5, abStar)] ?? 0;
  return abStar >= 3 ? w * (0.5 + skillStar / 4) : w;
};
/** D-0244: a battle skill gives its six abilities at these skill levels. */
export const ABILITY_LEVELS = [1, 2, 4, 6, 8, 10];
/** mercs.md: 2 battle + 2 check skills at the start; a battle skill at Lv 3, a check skill at Lv 5. Deals of 8, at least 3 weapon or magic. */
const BATTLE_DEAL = 8, BATTLE_DEAL_WM = 3, CHECK_DEAL = 8, OFFER = 3;
const BG_LEAN = 1.5;           // mercs.md: every lean is ×1.5 (background → skills)
const BODY_COUNT = [70, 27, 3]; // mercs.md working: no body trait / one / two (D-0168)
const MARK_CHANCE = 0.4;
const PERSONALITY_COUNT = [[1, 25], [2, 50], [3, 25]] as const;
const SKILL_CAP = 10;

const STYLE: Record<string, WeaponStyle> = {
  'Two-handed': 'twohanded', Polearm: 'polearm', 'Weapon and Shield': 'shield', 'Dual Wield': 'dualwield', 'Single Weapon': 'singleweapon',
  Unarmed: 'unarmed', Shooting: 'shooting', Throwing: 'throwing',
};
export const STYLE_EMOJI: Record<WeaponStyle, string> = {
  twohanded: '🪓', polearm: '🔱', shield: '🛡', dualwield: '⚔', singleweapon: '🗡', unarmed: '👊', shooting: '🏹', throwing: '🪃', mage: '🔮',
};
const BLOODLINES: DamageType[] = ['Fire', 'Frost', 'Lightning', 'Chaos']; // baseline CALLS; Chaos breathes Poison (D-0204 F22)

/** Fallback names per race / human people (the AI names mercs in campaign mode). */
export const NAMES: Record<string, string[]> = {
  northerner: ['Brann', 'Hilde', 'Sigrun', 'Torvald', 'Ylva', 'Ragna', 'Eirik', 'Asta'],
  western: ['Oswin', 'Mira', 'Teodor', 'Ilse', 'Marek', 'Petra', 'Corin', 'Edda'],
  eastern: ['Kenji', 'Aiko', 'Haru', 'Rin', 'Takeshi', 'Yuki', 'Sora', 'Mei'],
  southern: ['Kofi', 'Amara', 'Jabari', 'Nia', 'Tendai', 'Zola', 'Sefu', 'Imani'],
  wolfkin: ['Fenn', 'Grey', 'Rusk', 'Vael', 'Howl', 'Sable'],
  catfolk: ['Purr', 'Mags', 'Sly', 'Whisk', 'Tabby', 'Saffi'],
  elf: ['Ysolde', 'Elarin', 'Thalia', 'Ithil', 'Sael', 'Lirien'],
  dragonkin: ['Vorth', 'Kessa', 'Drax', 'Ssira', 'Ember', 'Korrath'],
  orc: ['Grim', 'Urza', 'Mog', 'Throk', 'Gasha', 'Brug'],
};

// ============================================================ the merc

export interface PrerolledAbility { id: string; at: number; mods: string[]; name?: string } // name: the merc's own name for it (AI)
/** D-0279: a base dealt for a battle skill's AI call: how many mods it takes and the mod names offered for them */
export interface DealtAbility { id: string; take: number; offer: string[] }
export interface MercSkillInfo { name: string; star: number; from: 1 | 3 | 5; abilities?: PrerolledAbility[]; deal?: DealtAbility[] } // from: the merc level it is learned at; deal: D-0279 (none in an old save)
export interface MercInfo {
  race: Race; people: People | null; gender: 'man' | 'woman'; star: number; talents: [Stat, Stat];
  background: string; traits: string[];
  battle: MercSkillInfo[]; checks: MercSkillInfo[]; lv3Offer: string[]; lv5Offer: string[];
  bloodline: DamageType | null;
  seed?: number;                 // campaign: the merc's own seed; fixes every level up's coins and stat offer (D-0252)
  lv3Rolled?: MercSkillInfo[];   // campaign: the Lv 3 offer's skills with stars and pre-rolled abilities (D-0104)
  lv5Rolled?: MercSkillInfo[];   // campaign: the Lv 5 offer's check skills with stars
  deal?: { battle: string[]; check: string[] }; // D-0114: the dealt skills the picks came from (the AI's menu, step 4)
}
export interface MercGenOpts {
  id: string;
  level?: number;          // 1-12 (default 1)
  star?: number;           // default: rolled by progress
  progress?: number;       // game progress 0..1 for the star roll (default 0)
  race?: Race;
  name?: string;
  offers?: boolean;        // campaign: also pre-roll the Lv 3 / Lv 5 offers (drawn last, so skirmish rolls are unchanged)
  // a ticket's core facts, rolled when the quest was made (D-0160): they hold at the pull
  gender?: 'man' | 'woman';
  background?: string;
  weapon?: string;         // the starting weapon skill
  /** D-0114: the AI's skill picks from this merc's deals (checked by the caller against `info.deal`); the deals and every roll before
   *  them stay the same, so the same rng state + picks rebuilds the same recruit on other skills */
  picks?: { battle: string[]; lv3: string[]; checks: string[]; lv5: string[] };
}

const rollStat = (rng: RngState): number => weighted(rng, Object.keys(STAT_ODDS).map(Number), v => STAT_ODDS[v]!);
const near = (rng: RngState, st: number): number => Math.min(5, Math.max(1, st + weighted(rng, NEAR, x => x[1])[0]));
const coins = (stats: Stats, attrs: Stat[], level: number, kitLevel: number): number =>
  Math.min(Math.ceil(attrs.reduce((s, a) => s + stats[a], 0) / attrs.length) + level, Math.floor(P.kitCoinBase + P.kitCoinPerLevel * kitLevel));
export const isWM = (skill: string) => SKILLS[skill]?.kind === 'weapon' || SKILLS[skill]?.kind === 'magic';

/** D-0018 (E-0008, reimplemented in E-0012 mercs.mjs): exactly three coins a level, at most one per stat, talent-led. */
export function levelUpStats(rng: RngState, stats: Stats, [t1, t2]: [Stat, Stat]): Stat[] {
  const got = new Set<Stat>(), rand = () => pick(rng, STATS.filter(s => !got.has(s)));
  if (t1 === t2) { got.add(t1); got.add(rand()); }
  else { const [a, b] = chance(rng, 0.5) ? [t1, t2] : [t2, t1]; got.add(a); got.add(chance(rng, 0.5) ? b : rand()); }
  got.add(rand());
  for (const s of got) stats[s]++;
  return [...got];
}

/** a seed from a dice state, drawing nothing (D-0252: a merc's seed must not shift the campaign's rolls) */
export const seedOf = (r: readonly number[]): number => r.reduce((h, x) => Math.imul(h ^ x, 0x01000193) >>> 0, 0x811c9dc5);
/**
 * D-0252: a level up's two rolled coins (D-0018's first two) and the two stats offered for the third, out of the four the coins missed (D-0253).
 * Fixed by the merc's seed and the level reached: no reload or order of play changes it.
 */
export function levelPlan(seed: number, level: number, talents: [Stat, Stat]): { coins: Stat[]; offer: Stat[] } {
  const rng = seedRng(seedOf([seed, level]));
  const got: Stat[] = [], rand = (): Stat => pick(rng, STATS.filter(s => !got.includes(s)));
  const [t1, t2] = talents;
  if (t1 === t2) { got.push(t1); got.push(rand()); }
  else { const [a, b] = chance(rng, 0.5) ? [t1, t2] : [t2, t1]; got.push(a); got.push(chance(rng, 0.5) ? b : rand()); }
  const offer = shuffle(rng, STATS.filter(s => !got.includes(s))).slice(0, 2); // D-0253: two
  return { coins: got, offer: STATS.filter(s => offer.includes(s)) };
}

/** D-0244: levels a skill trails the merc by: the starting skills none, the Lv 3 battle skill 1, the Lv 5 check skill 2 */
export const SKILL_LAG: Record<1 | 3 | 5, number> = { 1: 0, 3: 1, 5: 2 };
/**
 * A skill's level is the merc's level minus its lag, capped at 10 (D-0244: no skill XP). `learned`: the merc already has it (a star-up's
 * reset to Lv 1 keeps learned skills at Lv 1 or more); otherwise a skill learned at a later level is 0 below that level.
 */
export function skillLevelAt(mercLevel: number, from: 1 | 3 | 5, learned = false): number {
  if (!learned && mercLevel < from) return 0;
  return Math.min(SKILL_CAP, Math.max(1, mercLevel - SKILL_LAG[from]));
}

export function legalBattle(race: Race, have: string[]): string[] {
  return Object.values(SKILLS).filter(k => !have.includes(k.name)
    && !(k.kind === 'weapon' && have.some(h => SKILLS[h]!.kind === 'weapon'))            // at most one weapon skill (D-0090)
    && (!k.blood || k.blood.includes(race))                                               // exclusive blood skills (D-0200)
    && !(k.blood && have.some(h => SKILLS[h]!.blood))).map(k => k.name);
}
function deal(rng: RngState, pool: string[], n: number, w: (s: string) => number): string[] {
  const p = [...pool], out: string[] = [];
  while (out.length < n && p.length) { const x = weighted(rng, p, w); out.push(x); p.splice(p.indexOf(x), 1); }
  return out;
}

/** D-0279: a battle skill's deal for its AI call: 12 of its 15 bases (17 for a kit that attacks at 0 cd, D-0280) (rarer ones less likely at lower skill stars), each with its mod count by
 *  the skill's star (capped at what the offer can fit together) and an offer of count + 3 fitting mod names. Fixed draw order: the bases, then per base its count and offer. */
export const ABILITY_DEAL = 12;
export function rollSkillDeal(rng: RngState, skill: string, skillStar: number): DealtAbility[] {
  const ids = shuffle(rng, deal(rng, SKILL_ABILITIES[skill] ?? [], ABILITY_DEAL, id => Math.max(0.001, dealWeight(skillStar, abilityRef(id).star ?? 1))));
  return ids.map(id => {
    const n = rollModCount(rng, skillStar), offer = modOffer(rng, abilityRef(id), n);
    return { id, take: fitMods(seedRng(0), abilityRef(id), offer, n, offer).length, offer }; // at most what fits together from the offer (family limits), drawing nothing
  });
}
/** the skill's 0-cooldown attack bases among `ids` (D-0104: a weapon or magic skill's first ability) */
export const zeroCdBases = (ids: string[]): string[] => ids.filter(id => isZeroCdAttack(abilityRef(id)));
/** D-0281: a card usable only from Stealth needs a card in the kit that hides you */
export const needsHide = (id: string): boolean => { const o = abilityRef(id).cost?.only; return o?.k === 'selfHas' && o.status === 'stealth'; };
export const hidesYou = (id: string): boolean => { const a = abilityRef(id); return a.effects.some(e => e.k === 'state' && e.state === 'stealth' && (e.to === 'self' || a.target.side === 'self')); };
/** a card the kit can use once it holds `have`: an only-from-Stealth card comes after a card that hides you (unlock order, D-0244) */
export const usableAfter = (id: string, have: string[]): boolean => !needsHide(id) || have.some(hidesYou);
/**
 * D-0279: the engine's pick from a deal, used until or without the AI: six bases in unlock order (D-0244), weighted by rarity, mods at random
 * from each offer; a weapon or magic skill's first is a 0-cd attack (D-0104: from the deal, else from the skill's bases) and stays 0-cd.
 */
export function pickFromDeal(rng: RngState, skill: string, skillStar: number, dl: DealtAbility[]): PrerolledAbility[] {
  const pool = dl.map(d => d.id), out: PrerolledAbility[] = [], w = (id: string) => Math.max(0.001, dealWeight(skillStar, abilityRef(id).star ?? 1));
  for (let i = 0; i < ABILITY_LEVELS.length; i++) {
    let src = pool;
    if (i === 0 && isWM(skill)) { const z = zeroCdBases(pool); src = z.length ? z : zeroCdBases(SKILL_ABILITIES[skill] ?? []); if (!src.length) src = pool; }
    if (!src.length) break;
    const have = out.map(p => p.id), ok = src.filter(id => usableAfter(id, have));
    if (ok.length) src = ok; // an ambush waits for a card that hides you (D-0281); a deal with nothing else left takes the skill's hiding card
    else { const hide = (SKILL_ABILITIES[skill] ?? []).filter(id => hidesYou(id) && !have.includes(id)); if (hide.length) src = hide; }
    const id = weighted(rng, src, w), d = dl.find(x => x.id === id);
    if (pool.includes(id)) pool.splice(pool.indexOf(id), 1);
    out.push({ id, at: ABILITY_LEVELS[i]!, mods: d ? fitMods(rng, abilityRef(id), d.offer, d.take, [], { zeroCd: i === 0 && isWM(skill) }) : [] });
  }
  return out;
}
/** D-0279 (was D-0104's six pre-rolled abilities): a battle skill's deal and the engine's pick from it */
export function rollSkill(rng: RngState, skill: string, skillStar: number): { deal: DealtAbility[]; abilities: PrerolledAbility[] } {
  const dl = rollSkillDeal(rng, skill, skillStar);
  return { deal: dl, abilities: pickFromDeal(rng, skill, skillStar, dl) };
}
export const rollSkillAbilities = (rng: RngState, skill: string, skillStar: number): PrerolledAbility[] => rollSkill(rng, skill, skillStar).abilities;

function rollTraits(rng: RngState, star: number, stats: Stats, bg?: string): { background: TraitDef; traits: TraitDef[] } {
  const roll = (list: TraitDef[], lean: (t: TraitDef) => number = () => 1): TraitDef => { const w = starWeights(list, star); return weighted(rng, list, t => w.get(t)! * lean(t)); };
  const background = (bg ? TRAITS[bg] : undefined) ?? roll(traitsOf('background'));
  const traits: TraitDef[] = [background];
  // personality: 1-3 from the ten pairs, never both ends
  const nP = weighted(rng, PERSONALITY_COUNT, x => x[1])[0];
  const pairs = shuffle(rng, [...new Set(traitsOf('personality').map(t => t.pair!))]).slice(0, nP);
  for (const p of pairs) traits.push(pick(rng, traitsOf('personality').filter(t => t.pair === p)));
  // body: most have none; the end by star odds; the top stat leans its end ×1.5
  const nB = weighted(rng, [0, 1, 2], i => BODY_COUNT[i]!), top = STATS.filter(s => s !== 'LUK').reduce((a, b) => (stats[b] > stats[a] ? b : a));
  for (const axis of shuffle(rng, [...new Set(traitsOf('body').map(t => t.axis!))]).slice(0, nB)) {
    traits.push(roll(traitsOf('body').filter(t => t.axis === axis), t => (BODY_LEAN[top] === t.name ? BG_LEAN : 1)));
  }
  if (chance(rng, MARK_CHANCE)) traits.push(roll(traitsOf('mark')));
  return { background, traits };
}

/** The merc's own best 0-cd weapon or magic attack for a support card (E-0012 ownAttack, R3): coins × power × hits × area weight, preferring one usable where the card is. */
function ownAttack(all: Ability[], card: Ability, coinsOf: (a: Ability) => number): Ability | null {
  const areaW = (a: Ability) => (a.target.area === 'all' ? 1.8 : a.target.area && a.target.area !== 'one' ? 1.4 : 1);
  const c = all.filter(a => isZeroCdAttack(a) && isWM(a.skill) && !a.rider);
  if (!c.length) return null;
  const val = (a: Ability) => coinsOf(a) * a.hit!.power * (a.hit!.hits ?? 1) * areaW(a);
  const fits = c.filter(a => a.from.some(r => card.from.includes(r)));
  return (fits.length ? fits : c).reduce((x, y) => (val(y) > val(x) ? y : x));
}
/**
 * D-0121 → D-0173: a support card also makes the merc's own best 0-cd weapon/magic attack at P.supportRider power; the support part rides
 * along. The card stays usable wherever the support works (its own `from`); the attack joins only from `rider.atkFrom` (engine: choices.ts).
 */
export function withRider(card: Ability, atk: Ability): Ability {
  const { mods: _m, ...h } = atk.hit!; void _m;
  return {
    ...card, skill: atk.skill, target: atk.target,
    hit: { ...h, power: Math.round(atk.hit!.power * P.supportRider * 1000) / 1000 }, effects: [],
    rider: { target: card.target, effects: card.effects, atkFrom: [...atk.from] as Rank[], skill: card.skill, atkName: atk.name },
  };
}

/** E-0012 equip rule: the first 0-cd attack, an ally heal usable at its home ranks, a second (hardest-hitting) attack, then by star (home ranks first). */
export function equipFour(all: Ability[]): string[] {
  const out: Ability[] = [], put = (a?: Ability) => { if (a && !out.includes(a) && out.length < 4) out.push(a); };
  const first = all.find(isZeroCdAttack); put(first);
  const home = first?.from ?? [1, 2, 3, 4], atHome = (a: Ability) => a.from.some(r => home.includes(r));
  put(all.find(a => healsTarget(a) && a.target.side === 'ally' && atHome(a)));
  const punch = (a: Ability) => (a.hit?.power ?? 0) * (a.hit?.hits ?? 1) * (a.target.area === 'all' ? 1.8 : a.target.area && a.target.area !== 'one' ? 1.4 : 1) * (a.cost?.cd ? 0.7 : 1) + (a.effects.length ? 0.2 : 0);
  const atks = all.filter(a => isDamaging(a) && atHome(a)).sort((a, b) => punch(b) - punch(a));
  while (out.length < 4 && out.filter(isDamaging).length < 2) { const x = atks.find(a => !out.includes(a)); if (!x) break; put(x); }
  const byStar = [...all].sort((a, b) => (b.star ?? 1) - (a.star ?? 1) || all.indexOf(a) - all.indexOf(b));
  byStar.filter(atHome).forEach(put); byStar.forEach(put);
  return out.map(a => a.id);
}

/** A complete merc at a level, ready to fight. Deterministic for a given rng state. */
export function generateMerc(rng: RngState, o: MercGenOpts): { unit: Unit; info: MercInfo } {
  const level = Math.max(1, Math.min(12, Math.round(o.level ?? 1)));
  const race = o.race ?? weighted(rng, Object.keys(RACE_WEIGHT) as Race[], r => RACE_WEIGHT[r]);
  const people = race === 'human' ? pick(rng, PEOPLES) : null;
  const prog = Math.max(0, Math.min(1, o.progress ?? 0));
  const star = o.star ?? weighted(rng, MERC_STARS, s => { const i = MERC_STARS.indexOf(s); return PULL_EARLY[i]! * (1 - prog) + PULL_LATE[i]! * prog; });
  // stats (D-0113) + race shift (D-0110) + two talents (D-0018)
  const stats = Object.fromEntries(STATS.map(s => [s, rollStat(rng)])) as Stats;
  const shift = RACE_SHIFT[race]; if (shift) { stats[shift[0]]++; stats[shift[1]]--; }
  const talents: [Stat, Stat] = [pick(rng, STATS), pick(rng, STATS)];
  const { background, traits } = rollTraits(rng, star, stats, o.background);
  const lean = (s: string) => (background.skills?.includes(s) ? BG_LEAN : 1);
  // skills (D-0114): one battle deal of 8 (≥3 weapon or magic) → 2 starting (one weapon or magic) + the Lv 3 offer; one check deal → 2 + the Lv 5 offer
  const L0 = legalBattle(race, []), wmPool = L0.filter(isWM);
  const forced = o.weapon && wmPool.includes(o.weapon) ? o.weapon : null; // a ticket's weapon skill (D-0160)
  const bDeal = forced ? [forced, ...deal(rng, wmPool.filter(s => s !== forced && SKILLS[s]!.kind !== 'weapon'), BATTLE_DEAL_WM - 1, lean)] : deal(rng, wmPool, BATTLE_DEAL_WM, lean);
  bDeal.push(...deal(rng, legalBattle(race, bDeal).filter(s => !bDeal.includes(s)), BATTLE_DEAL - bDeal.length, lean));
  const wm = forced ?? pick(rng, bDeal.filter(isWM));
  const seconds = legalBattle(race, [wm]).filter(s => bDeal.includes(s));
  const second = seconds.length ? pick(rng, seconds) : pick(rng, legalBattle(race, [wm]));
  let battleNames = [wm, second];
  let lv3Offer = shuffle(rng, legalBattle(race, battleNames).filter(s => bDeal.includes(s))).slice(0, OFFER);
  const cDeal = deal(rng, Object.keys(CHECK_SKILLS), CHECK_DEAL, lean);
  let checkNames = cDeal.slice(0, 2), lv5Offer = shuffle(rng, cDeal.slice(2)).slice(0, OFFER);
  if (o.picks) { // the AI's picks replace the engine's (rolled anyway, so the rolls after them line up); weapon / magic first
    battleNames = [...o.picks.battle].sort((a, b) => Number(isWM(b)) - Number(isWM(a)));
    lv3Offer = [...o.picks.lv3]; checkNames = [...o.picks.checks]; lv5Offer = [...o.picks.lv5];
  }
  const skillStar = () => Math.min(5, near(rng, star) + (background.star >= 5 ? 1 : background.star >= 4 ? 0.5 : 0));
  const battle: MercSkillInfo[] = battleNames.map(name => ({ name, star: skillStar(), from: 1 }));
  if (level >= 3 && lv3Offer.length) battle.push({ name: lv3Offer[0]!, star: skillStar(), from: 3 });
  for (const k of battle) Object.assign(k, rollSkill(rng, k.name, k.star));
  const checks: MercSkillInfo[] = checkNames.map(name => ({ name, star: skillStar(), from: 1 }));
  const bloodline = battle.some(k => k.name === 'Ancient Blood') ? pick(rng, BLOODLINES) : null;
  const gender = o.gender ?? (chance(rng, 0.5) ? 'man' : 'woman');
  // level ups (D-0018), skill levels, kit level = merc level (equipment.md)
  for (let lv = 2; lv <= level; lv++) levelUpStats(rng, stats, talents);
  const skills: Unit['skills'] = {};
  for (const k of battle) skills[k.name] = { level: skillLevelAt(level, k.from), attrs: SKILLS[k.name]!.attrs };
  const { abilities, equipped, style } = mercKit(battle, bloodline, skills, stats, level);
  const maxHp = baseMaxHp(stats, traits.map(t => t.name), level);
  const debuff = Math.min(P.debuffResistCap, P.resistStart.debuff + traits.reduce((s, t) => s + (t.build?.debuff ?? 0), 0));
  const names = NAMES[people ?? race] ?? NAMES.western!;
  const unit: Unit = {
    id: o.id, side: 'merc', name: o.name ?? pick(rng, names), emoji: STYLE_EMOJI[style], style, star, mods: traits.map(t => t.name), size: 1, level,
    stats, skills, kitLevel: level, maxHp, hp: maxHp, shield: 0, stress: 0, injuries: [],
    resist: { defense: { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 }, dot: P.resistStart.dot, debuff, stun: P.resistStart.stun, move: P.resistStart.move },
    stunBonus: 0, tokens: [], states: [], stacks: [], cooldowns: {}, uses: {}, abilities, equipped, deathsDoor: false, dead: false, corpse: false,
  };
  const info: MercInfo = { race, people, gender, star, talents, background: background.name, traits: traits.map(t => t.name), battle, checks, lv3Offer, lv5Offer, bloodline, deal: { battle: [...bDeal], check: [...cDeal] } };
  if (o.offers) {
    info.lv3Rolled = lv3Offer.map(name => { const st = skillStar(); return { name, star: st, from: 3, ...rollSkill(rng, name, st) }; });
    info.lv5Rolled = lv5Offer.map(name => ({ name, star: skillStar(), from: 5 }));
  }
  return { unit, info };
}

/**
 * max HP from level, CON and the build traits (Tough / Frail), times `inc` (kit and injuries, e.g. Sturdy, Cracked Ribs): D-0213
 * (30 + 3 × (level − 1)) × (1 + 10% per CON point from 10) × (1 + traits) × (1 + inc), rounded up, min 1
 */
export function baseMaxHp(stats: Stats, traits: string[], level: number, inc = 0): number {
  const maxHpInc = traits.reduce((s, t) => s + (TRAITS[t]?.build?.maxHpInc ?? 0), 0);
  return roundMaxHp(mercHpRaw(level, stats.CON) * (1 + maxHpInc) * (1 + inc));
}

/** the abilities a merc's skill levels unlock (D-0175), support riders (D-0121 → D-0173), the auto equip and the sprite style. No rng. */
export function mercKit(battle: MercSkillInfo[], bloodline: DamageType | null, skills: NonNullable<Unit['skills']>, stats: Stats, kitLevel: number): { abilities: Ability[]; equipped: string[]; style: WeaponStyle } {
  const coinsOf = (a: Ability) => { const s = skills[a.skill]; return s ? coins(stats, s.attrs, s.level, kitLevel) : stats.STR; };
  let abilities: Ability[] = [];
  for (const k of battle) for (const pa of k.abilities ?? []) {
    if (pa.at > (skills[k.name]?.level ?? 0)) continue;
    if (abilities.some(x => x.id === abilityId(pa.id))) continue; // an old save's renamed card can land on one the merc already has (D-0281)
    let a = applyMods(ability(pa.id), pa.mods);
    if (pa.name) a = { ...a, base: a.name, name: pa.name }; // the merc's own name over the base (the AI's ability names)
    if (bloodline && a.hit?.type === 'bloodline') a = { ...a, hit: { ...a.hit, type: bloodline } };
    abilities.push(a);
  }
  // D-0221: support cards carry no attack (the rider is gone; withRider stays for the engine's rider path and its tests)
  const equipped = equipFour(abilities);
  const firstAtk = abilities.find(a => a.id === equipped[0]);
  const wSkill = battle.find(k => SKILLS[k.name]!.kind === 'weapon')?.name;
  const style: WeaponStyle = firstAtk && SKILLS[firstAtk.skill]?.kind === 'magic' ? 'mage'
    : STYLE[firstAtk?.skill ?? ''] ?? (wSkill ? STYLE[wSkill]! : 'unarmed');
  return { abilities, equipped, style };
}

/** A skirmish squad of n mercs at a level (ids m1..mn), front first by their equipped cards' mean rank. */
export function generateSquad(rng: RngState, n: number, level: number, o: Partial<MercGenOpts> = {}): Unit[] {
  const ms: Unit[] = [], used = new Set<string>();
  for (let i = 0; i < n; i++) {
    const { unit, info } = generateMerc(rng, { ...o, id: `m${i + 1}`, level });
    if (used.has(unit.name)) { // names in a squad are unique, so every event line says who (text parity)
      const free = (NAMES[info.people ?? info.race] ?? NAMES.western!).filter(x => !used.has(x));
      unit.name = free.length ? pick(rng, free) : `${unit.name} ${i + 1}`;
    }
    used.add(unit.name);
    ms.push(unit);
  }
  const meanRank = (u: Unit) => { const fr = u.abilities.filter(a => u.equipped.includes(a.id)).flatMap(a => a.from); return fr.reduce((a, b) => a + b, 0) / Math.max(1, fr.length); };
  const key = new Map(ms.map(u => [u.id, meanRank(u) + float(rng) * 1e-3]));
  return ms.sort((a, b) => key.get(a.id)! - key.get(b.id)!).map((u, i) => ({ ...u, id: `m${i + 1}` }));
}

export const TRAIT_NAMES = Object.keys(TRAITS);
