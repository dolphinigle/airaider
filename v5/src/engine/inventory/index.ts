// engine/inventory: the consumables and the Inventory (D-0967, D-0968, D-0970 to D-0976; docs/design/currency.md, the Inventory
// System artifact docs/design/inventory-system.artifact.html). The Warehouse opens the Inventory; before it stands, consumables won
// are kept but cannot be seen or used. Each consumable has a kind, a form, maybe a star (its power) and a rarity word (how seldom it
// drops, set by its star and form: D-0971, D-0972; a half star sits at the "+" tier between its neighbours: D-0973, D-0974). For now
// they come only from the Prestige ladder (D-0976: rungItem) and the Warehouse's key event (giftItem).
//
// A use is instant, while planning, on any valid target wherever the unit is (D-0964). Its dice are the stream of the game's seed and
// the use's count (s.inv.uses), so a reload gives the same result and s.rng draws nothing for it. Files: index.ts (catalogue, rarity,
// draws, targets, uses, choices), combine.ts (the Warehouse's combinator, D-0968).

import { P } from '../params';
import { chance, pick, seedRng, weighted, type RngState } from '../rng';
import {
  ALL_SKILLS, ATTRS, BATTLE_SKILLS, BODY_AXES, COMMON_SKILLS, FOUND_GROUPS, GENDERS, QUALITY_VALUES, RACES, RELIC_SKILLS, RELIC_TYPES, SKILL_MIN_STAR, SPECIFIC_SKILLS, WORK_SKILLS,
  isBattleSkill, raceLabel, type Attr, type BattleSkill, type SkillName,
} from '../data';
import type { Choice, GameEvent, GameState, InventoryCommand, InventoryState, Item, ItemTarget, Lean, Merc, Stack, Strength, Ticket } from '../types';
import { err, hash, idNum, tally, tenths } from '../util';
import {
  STAR_NUM, STRENGTH_WORD, attackOf, attrTenths, bestSkill, canLevelUp, curveText, fightingSkill, gainSkillXp, improvisedAttack, leanText, levelUp, maxHp, minStar, pickRace,
  restHp, rollBattleSkill, rollCurve, sortLeans, styleTrait, ticketShown, unitTicketStar, xpBar, xpRoom, xpToNext,
} from '../roster';
import { abilitiesRequest, ticketLine } from '../text';
import { combineChoices, applyCombine } from './combine';

export { combineView, combineWeek, combinatorOpen, combineCost, COMBINE_NODE } from './combine';
export type { CombineView } from './combine';

// ------------------------------------------------------------ rarity (D-0971 to D-0975)

/** D-0974, D-0975: the thirteen rarity tiers, Common (0) to Mythic++ (12); a whole word sits at an even place, its "+" tier after it. */
export const RARITY = ['Common', 'Common+', 'Uncommon', 'Uncommon+', 'Rare', 'Rare+', 'Epic', 'Epic+', 'Legendary', 'Legendary+', 'Mythic', 'Mythic+', 'Mythic++'] as const;
/** D-0974 (the artifact's colours, approved): one colour a tier; Mythic++ is the inverse of Common (D-0975: a solid ink chip). The GUI's tokens are these names. */
export const RARITY_COLOR = ['grey', 'sage', 'green', 'teal', 'blue', 'indigo', 'purple', 'orchid', 'orange', 'red-orange', 'crimson', 'ruby', 'inverse'] as const;
const C = 0, U = 2, R = 4, E = 6, L = 8, M = 10, MPP = 12;

/** One consumable family: kind and form, its rarity tier at each whole star (D-0972, D-0973), or one tier where it has no star. */
interface Family { kind: Item['kind']; form?: Item['form']; tiers: Record<number, number> | number; skill?: boolean; either?: boolean }
/**
 * The approved catalogue with D-0972's rarities (the Material consumables postponed, Chaos and Divine not planned). `skill`: a
 * specific form, one per skill. `either` (the volatile raise, "comes as specific or generic"): drawn as either, at even odds.
 */
const FAMILIES: Family[] = [
  { kind: 'raise', form: 'random', tiers: { 2: U, 3: R, 4: E, 5: L } },
  { kind: 'raise', form: 'specific', tiers: { 2: R, 3: E, 4: L, 5: M }, skill: true },
  { kind: 'raise', form: 'volatile', tiers: { 2: R, 3: E, 4: L, 5: M }, either: true },
  { kind: 'raise', form: 'generic', tiers: { 3: L, 4: M, 5: MPP } },
  { kind: 'addSkill', form: 'craft', tiers: { 1: R, 2: E, 3: L, 4: M, 5: MPP } },
  { kind: 'addSkill', form: 'martial', tiers: { 1: R, 2: E, 3: L, 4: M, 5: MPP } },
  { kind: 'addSkill', form: 'volatile', tiers: { 2: L, 3: M, 4: MPP } },
  { kind: 'skillXp', form: 'specific', tiers: { 1: C, 2: U, 3: R, 4: E, 5: L }, skill: true },
  { kind: 'skillXp', form: 'random', tiers: { 1: C, 2: C, 3: U, 4: R, 5: L } },
  { kind: 'skillXp', form: 'generic', tiers: { 1: U, 2: R, 3: E, 4: L, 5: M } },
  { kind: 'tome', tiers: { 1: C, 2: U, 3: R, 4: E, 5: L } },
  { kind: 'exalt', tiers: { 1: U, 2: R, 3: E, 4: L, 5: M } },
  { kind: 'attrTrade', tiers: E },
  { kind: 'heal', form: 'one', tiers: R },
  { kind: 'heal', form: 'all', tiers: E },
  { kind: 'rerollAttack', tiers: E },
  { kind: 'annul', tiers: E },
  { kind: 'rerollGender', tiers: C },
  { kind: 'rerollRace', tiers: C },
];
const familyOf = (it: Item): Family | undefined => FAMILIES.find(f => f.kind === it.kind && f.form === it.form);

/** D-0973: a half star drops at the tier between its neighbours' (the mean of two even places: a whole word's "+" tier, D-0974). */
function tierAt(f: Family, star: number | undefined): number {
  if (typeof f.tiers === 'number') return f.tiers;
  const t = f.tiers, lo = t[Math.floor(star ?? 1)], hi = t[Math.ceil(star ?? 1)];
  return Math.round(((lo ?? hi ?? 0) + (hi ?? lo ?? 0)) / 2);
}
/** A consumable's rarity tier, 0 (Common) to 12 (Mythic++). */
export const itemTier = (it: Item): number => { const f = familyOf(it); return f ? tierAt(f, it.star) : 0; };
export const rarityWord = (it: Item): string => RARITY[itemTier(it)]!;
export const rarityColor = (it: Item): string => RARITY_COLOR[itemTier(it)]!;

/** Every entry of the catalogue (a family at one star, whole and half: D-0973), by tier: the draws pick among them. */
const ENTRIES: Item[][] = (() => {
  const out: Item[][] = RARITY.map(() => []);
  for (const f of FAMILIES) {
    if (typeof f.tiers === 'number') { out[f.tiers]!.push({ kind: f.kind, ...(f.form ? { form: f.form } : {}) }); continue; }
    const ks = Object.keys(f.tiers).map(Number), lo = Math.min(...ks), hi = Math.max(...ks);
    for (let st = lo; st <= hi + 1e-9; st += 0.5) out[tierAt(f, st)]!.push({ kind: f.kind, ...(f.form ? { form: f.form } : {}), star: st });
  }
  return out;
})();

// ------------------------------------------------------------ words (both UIs)

const st = (x: number | undefined): string => (x == null ? '' : ` ${STAR_NUM(x)}`);
/** A consumable's name: "Raise Cooking 3★", "Healing potion (one injury)". Never "ticket" (the player-facing word is Unknown). */
export function itemName(it: Item): string {
  switch (it.kind) {
    case 'raise': return it.form === 'random' ? `Raise a random skill${st(it.star)}` : it.form === 'generic' ? `Raise any skill${st(it.star)}`
      : it.form === 'volatile' ? `Volatile raise${it.skill ? ` ${it.skill}` : ', any skill'}${st(it.star)}` : `Raise ${it.skill}${st(it.star)}`;
    case 'addSkill': return it.form === 'volatile' ? `Volatile Add a skill${st(it.star)}` : `Add a ${it.form} skill${st(it.star)}`;
    case 'skillXp': return it.form === 'specific' ? `${it.skill} XP${st(it.star)}` : it.form === 'random' ? `Random skill XP${st(it.star)}` : `Skill XP, any skill${st(it.star)}`;
    case 'tome': return `Tome of experience${st(it.star)}`;
    case 'attrTrade': return 'Attribute trade';
    case 'heal': return it.form === 'all' ? 'Greater healing potion (all injuries)' : 'Healing potion (one injury)';
    case 'rerollAttack': return 'Reroll an attack';
    case 'annul': return 'Annul a skill';
    case 'exalt': return `Exalt an Unknown${st(it.star)}`;
    case 'rerollGender': return 'Reroll gender';
    case 'rerollRace': return 'Reroll race';
  }
}
/** Its name with its rarity word and its gold value, as the ladder, the quest card and the notices name it: "Raise Cooking 3★ (Epic, 1100 gold)". */
export const itemLabel = (it: Item): string => `${itemName(it)} (${rarityWord(it)}, ${itemGold(it)} gold)`;
/** What it does, one line (the artifact's readings, approved). */
export function itemText(it: Item): string {
  const x = it.star ?? 1, xp = xpOf(x);
  switch (it.kind) {
    case 'raise': {
      const on = it.form === 'random' ? 'a random held skill' : it.skill ?? 'a skill you pick';
      return it.form === 'volatile' ? `${on}: 50% +½★ (up to ${STAR_NUM(x)}), 50% −½★ (never below its minimum)` : `${on}: +½★, up to ${STAR_NUM(x)}; level and XP kept`;
    }
    case 'addSkill': return it.form === 'craft' ? `adds a random specific skill (fewer than ${P.inventory.craftMax} held), ${STAR_NUM(Math.max(1.5, x))} or better, at level 1`
      : it.form === 'martial' ? `adds a random combat class to a unit with none, ${STAR_NUM(Math.max(1.5, x))} or better: it fights with it`
      : `adds a random skill, ${STAR_NUM(Math.max(1.5, x))} or better, and removes a random other starred skill`;
    case 'skillXp': return `${xp} XP into ${it.form === 'specific' ? it.skill : it.form === 'random' ? 'a random held skill' : 'a skill you pick'} (past its star cap the XP is cut steeply); captives too`;
    case 'tome': return `${xp} XP for the unit's own level (Morale still gates each level)`;
    case 'attrTrade': return '+1 to one attribute, −1 to another, leaning to even the unit out';
    case 'heal': return it.form === 'all' ? 'heals every injury of one unit' : 'heals one injury you pick';
    case 'rerollAttack': return 'redoes an attack: a new move, mods at the skill\'s star odds and a new name';
    case 'annul': return 'removes a random starred skill (never a common one)';
    case 'exalt': return `adds one random lean to an Unknown (up to ${P.inventory.maxLeans}) at ${STRENGTH_WORD[exaltStrength(x)]}`;
    case 'rerollGender': return 'sets a recruit or captive Unknown\'s gender lean to another, Guaranteed';
    case 'rerollRace': return 'sets a recruit or captive Unknown\'s race lean to another, Guaranteed';
  }
}

/** One stack's key: kind, form, star and skill (the artifact: same kind, form and star share a tile with a count). */
export const itemKey = (it: Item): string => [it.kind, it.form ?? '', it.star ?? '', it.skill ?? ''].join('|');
const sameItem = (a: Item, b: Item): boolean => itemKey(a) === itemKey(b);

/** The artifact's XP table (P.inventory.xp, 1★ to 5★); a half star the geometric mean of its neighbours. */
export function xpOf(star: number): number {
  const t = P.inventory.xp, lo = t[Math.max(0, Math.floor(star) - 1)]!, hi = t[Math.min(t.length - 1, Math.ceil(star) - 1)]!;
  return Math.round(Math.sqrt(lo * hi));
}
/** Exalt's new lean's strength by its star (P.inventory.exaltStrength by the whole part). */
const exaltStrength = (star: number): Strength => P.inventory.exaltStrength[Math.min(5, Math.max(1, Math.floor(star))) - 1]!;

// ------------------------------------------------------------ state and draws

export const inventoryOpen = (s: GameState): boolean => !!s.base.buildings[P.inventory.building];
export const newInventory = (): InventoryState => ({ stacks: [], uses: 0, got: RARITY.map(() => 0) });
const inv = (s: GameState): InventoryState => (s.inv ??= newInventory());

/** A specific form's skill: one that can use it (a raise: below its star can exist; Skill XP: any). */
const skillsFor = (it: Item): SkillName[] => (it.kind === 'raise' ? ALL_SKILLS.filter(k => floorStar(k) < (it.star ?? 5)) : [...ALL_SKILLS]);

/** One consumable from the tiers lo..hi, each tier by its weight (P.inventory.tierWeight: D-0973's smoothed counts), then an entry at even odds, then its skill. */
export function drawItem(r: RngState, hi: number, lo = 0): Item {
  const tiers = RARITY.map((_, i) => i).filter(i => i >= lo && i <= hi && ENTRIES[i]!.length);
  const t = weighted(r, tiers, i => P.inventory.tierWeight[i] ?? 0), e = pick(r, ENTRIES[t]!);
  const f = familyOf(e)!;
  if (f.skill || (f.either && chance(r, 0.5))) return { ...e, skill: pick(r, skillsFor(e)) };
  return { ...e };
}
/**
 * D-0996 (Claude's starting weights): a quest's consumable drop: its rarity tier by P.items.dropWeights from Uncommon (tier 2) up,
 * "Legendary and above" (tiers 8 to 12) sharing P.items.dropTop by the Inventory's tierWeight; then an entry of that tier.
 */
export function dropItem(r: RngState): Item {
  const w = P.items.dropWeights, top = RARITY.map((_, i) => i).filter(i => i >= 8), topSum = top.reduce((a, i) => a + (P.inventory.tierWeight[i] ?? 0), 0);
  const tiers = RARITY.map((_, i) => i).filter(i => i >= 2 && ENTRIES[i]!.length);
  const t = weighted(r, tiers, i => (i < 8 ? w[i - 2] ?? 0 : (P.items.dropTop * (P.inventory.tierWeight[i] ?? 0)) / topSum));
  return drawItem(r, t, t);
}
/**
 * A consumable's gold value (P.inventory.gold: one number each, by kind and form, a whole star's; a half star the geometric mean of
 * its neighbours, a star outside the row its nearest). Both UIs show it on the item (balance.md section 0 step 6).
 */
export function itemGold(it: Item): number {
  const row = P.inventory.gold[it.form ? `${it.kind}:${it.form}` : it.kind];
  if (row == null || typeof row === 'number') return row ?? 0;
  const ks = Object.keys(row).map(Number), at = (x: number): number => row[Math.max(Math.min(...ks), Math.min(Math.max(...ks), x))]!, st = it.star ?? 1;
  return Math.round(Math.sqrt(at(Math.floor(st)) * at(Math.ceil(st))));
}
/** D-0996: the rarity tier of a star (D-0970's words by star: 1★ Common .. 5★ Legendary, a half star at the "+" tier between). */
export const starTier = (star: number): number => Math.max(0, Math.min(RARITY.length - 1, Math.round((star - 1) * 2)));
export const starRarity = (star: number): string => RARITY[starTier(star)]!;
export const starColor = (star: number): string => RARITY_COLOR[starTier(star)]!;

/** D-0976 (Claude's, D-0994): the tiers rung k can pay: up to floor(capBase + capPerRung x k). */
export const rungCap = (k: number): number => Math.min(RARITY.length - 1, Math.floor(P.inventory.capBase + P.inventory.capPerRung * k + 1e-9));
/** D-0976: rung k's consumable, drawn from the rung's own stream (the game's seed and k): the next rung shows what it pays, and s.rng draws nothing. */
export const rungItem = (s: GameState, k: number): Item => drawItem(seedRng(hash(`${s.seed}:rung:${k}`)), rungCap(k));
/** D-0970: the Warehouse's key event's one consumable (the artifact: Uncommon), from its own stream. */
export const giftItem = (s: GameState): Item => drawItem(seedRng(hash(`${s.seed}:warehouse-gift`)), P.inventory.giftTier, P.inventory.giftTier);

/** Add one consumable to the Inventory (kept, even before the Warehouse stands); the bench counts it by tier. */
export function giveItem(s: GameState, it: Item): void {
  const v = inv(s), at = v.stacks.find(x => sameItem(x, it));
  if (at) at.n++; else v.stacks.push({ ...it, n: 1 });
  v.got[itemTier(it)] = (v.got[itemTier(it)] ?? 0) + 1;
  tally(s, 'item');
}

// ------------------------------------------------------------ the Inventory's rows (both UIs)

export interface InvRow { key: string; n: number; item: Item; name: string; star: number | null; tier: number; word: string; color: string; gold: number; text: string; targets: number }
/** Every stack, rarest first, then by name: the tiles (GUI) and the `inv` list (CLI); `targets` the valid targets now. */
export function inventoryView(s: GameState): InvRow[] {
  return (s.inv?.stacks ?? []).filter(x => x.n > 0).map(x => {
    const item: Item = { kind: x.kind, ...(x.form ? { form: x.form } : {}), ...(x.star != null ? { star: x.star } : {}), ...(x.skill ? { skill: x.skill } : {}) };
    return { key: itemKey(item), n: x.n, item, name: itemName(item), star: item.star ?? null, tier: itemTier(item), word: rarityWord(item), color: rarityColor(item), gold: itemGold(item), text: itemText(item), targets: itemTargets(s, itemKey(item)).filter(t => t.ok).length };
  }).sort((a, b) => b.tier - a.tier || a.name.localeCompare(b.name));
}
export const stackOf = (s: GameState, key: string): Stack | undefined => (s.inv?.stacks ?? []).find(x => x.n > 0 && itemKey(x) === key);

// ------------------------------------------------------------ targets (the artifact: valid lit, the others dimmed with the reason)

/** One target of a consumable: the use command, who or what, whether it works now and why not, and the odds in numbers. */
export interface UseTarget { target: ItemTarget; who: string; label: string; ok: boolean; why: string | null; odds: string }

const units = (s: GameState, captives: boolean): Merc[] => [...s.roster.mercs, ...s.roster.thralls, ...(captives ? s.roster.pens ?? [] : [])];
export const unitOf = (s: GameState, id: string): Merc | undefined => units(s, true).find(u => u.id === id);
const isCommon = (k: string): boolean => (COMMON_SKILLS as readonly string[]).includes(k);
/** A held skill's lowest star: a common one 1★, else its minimum (D-0298). */
const floorStar = (k: SkillName): number => (isCommon(k) ? 1 : minStar(k));
const held = (m: Merc): SkillName[] => ALL_SKILLS.filter(k => m.skills[k]);
const starred = (m: Merc): SkillName[] => held(m).filter(k => !isCommon(k));
const specificHeld = (m: Merc): number => SPECIFIC_SKILLS.filter(k => m.skills[k]).length;
const whoOf = (m: Merc): string => `${m.name}${m.captive ? ' (captive)' : m.thrall ? ' (thrall)' : ''}`;
const pct = (p: number): string => `${Math.round(p * 100)}%`;

/** A raise on one held skill: the result star now (+½★ up to its star), or why it can't. */
function raiseRow(m: Merc, k: SkillName, it: Item): { ok: boolean; why: string | null; odds: string } {
  const sk = m.skills[k], x = it.star ?? 5;
  if (!sk) return { ok: false, why: `doesn't hold ${k}`, odds: '' };
  if (sk.star >= x) return { ok: false, why: `${k} already ${STAR_NUM(sk.star)}`, odds: '' };
  const up = Math.min(x, sk.star + 0.5), down = Math.max(floorStar(k), sk.star - 0.5);
  if (it.form === 'volatile') return { ok: true, why: null, odds: `${pct(P.inventory.volatileUp)} ${k} ${STAR_NUM(sk.star)} → ${STAR_NUM(up)} · ${pct(1 - P.inventory.volatileUp)} → ${STAR_NUM(down)}${down === sk.star ? ' (at its minimum: no change)' : ''}` };
  return { ok: true, why: null, odds: `${k} ${STAR_NUM(sk.star)} → ${STAR_NUM(up)}` };
}

/** Skill XP into one held skill, played on a copy: the level it reaches, or why nothing would come of it. */
function xpRow(m: Merc, k: SkillName, amount: number): { ok: boolean; why: string | null; odds: string } {
  const sk = m.skills[k];
  if (!sk) return { ok: false, why: `doesn't hold ${k}`, odds: '' };
  const c: Merc = { ...m, skills: { ...m.skills, [k]: { ...sk } } };
  gainSkillXp(c, k, amount, []);
  const after = c.skills[k]!, gained = after.level - sk.level, dxp = after.xp - sk.xp;
  if (gained <= 0 && dxp < 1) return { ok: false, why: `${k} ${sk.level} would gain nothing now (capped)`, odds: '' };
  return { ok: true, why: null, odds: `${k} ${sk.level} → ${after.level}${gained ? ` (+${gained} level${gained > 1 ? 's' : ''})` : ` (+${Math.round(dxp)} XP)`}` };
}

/** The tome on a merc or thrall, played on a copy: the level it reaches (Morale gating each level), or why it would be wasted. */
function tomeRow(m: Merc, amount: number): { ok: boolean; why: string | null; odds: string } {
  if (m.level >= P.roster.maxLevel) return { ok: false, why: 'at the top level', odds: '' };
  const bar = xpBar(m);
  if (bar.frozen || (bar.full && !canLevelUp(m))) return { ok: false, why: bar.why, odds: '' };
  const c: Merc = { ...m }; // the levels played on a copy (canLevelUp reads its level, XP and Morale only)
  c.xp += amount;
  while (canLevelUp(c)) { c.xp -= xpToNext(c); c.level++; }
  c.xp = Math.min(c.xp, xpRoom(c));
  return { ok: true, why: null, odds: c.level > m.level ? `Lv ${m.level} → ${c.level}, XP ${Math.round(c.xp)}/${xpToNext(c)}` : `XP ${Math.round(m.xp)} → ${Math.round(c.xp)}/${xpToNext(c)}` };
}
/** The tome's XP: added, each level taken while Morale allows (the click's levelUp), then the bar holds one full bar (D-0390). */
function addXp(s: GameState, m: Merc, amount: number, ev: GameEvent[]): void {
  m.xp += amount;
  while (canLevelUp(m)) levelUp(s, m, ev);
  m.xp = Math.min(m.xp, xpRoom(m));
}

/** The attribute trade's lean (D-0966): raised toward the lowest, lowered toward the highest (rolled attributes, 5 to 15). */
const raiseW = (v: number): number => (v >= 150 ? 0 : (16 - v / 10) ** P.inventory.attrLean);
const lowerW = (v: number): number => (v <= 50 ? 0 : (v / 10 - 4) ** P.inventory.attrLean);
function tradeOdds(m: Merc): string {
  const up = ATTRS.map(a => raiseW(m.attrs[a])), dn = ATTRS.map(a => lowerW(m.attrs[a])), su = up.reduce((a, b) => a + b, 0), sd = dn.reduce((a, b) => a + b, 0);
  const iu = up.indexOf(Math.max(...up)), id = dn.indexOf(Math.max(...dn));
  return `+1 most likely ${ATTRS[iu]} ${tenths(m.attrs[ATTRS[iu]!])} (${pct(up[iu]! / su)}), −1 most likely ${ATTRS[id]} ${tenths(m.attrs[ATTRS[id]!])} (${pct(dn[id]! / sd)})`;
}

/** The mod count odds at a skill star (P.fight.modOdds), "1 / 2 / 3 mods at 60 / 35 / 5%". */
function modOddsText(star: number): string {
  const o = P.fight.modOdds[star] ?? P.fight.modOdds[Math.floor(star)] ?? [100];
  const xs = o.map((p, i) => [i, p] as const).filter(([, p]) => p > 0);
  return `${xs.map(([i]) => i).join(' / ')} mods at ${xs.map(([, p]) => p).join(' / ')}%`;
}

const ticketNo = (s: GameState, t: Ticket): number => s.roster.tickets.indexOf(t) + 1;
const ticketWho = (s: GameState, t: Ticket): string => `Unknown #${ticketNo(s, t)}: ${ticketShown(t)}`;

/** Every target of a stack, valid and not: the screens show the valid ones lit and the rest dimmed with the reason. */
export function itemTargets(s: GameState, key: string): UseTarget[] {
  const it = stackOf(s, key);
  if (!it) return [];
  const out: UseTarget[] = [], x = it.star ?? 1;
  const row = (target: ItemTarget, who: string, label: string, r: { ok: boolean; why: string | null; odds: string }): void => { out.push({ target, who, label, ...r }); };
  const noCaptive = (m: Merc): { ok: boolean; why: string | null; odds: string } | null => (m.captive ? { ok: false, why: 'a captive (pen stock): mercs and thralls only', odds: '' } : null);
  switch (it.kind) {
    case 'raise': {
      for (const m of units(s, false)) {
        if (it.skill) { row({ unit: m.id, skill: it.skill }, whoOf(m), `${whoOf(m)}: ${it.skill}`, raiseRow(m, it.skill, it)); continue; }
        if (it.form === 'random') {
          const ks = held(m), can = ks.filter(k => m.skills[k]!.star < x);
          row({ unit: m.id }, whoOf(m), whoOf(m), { ok: true, why: null, odds: `a random held skill: ${can.length} of ${ks.length} can rise (${pct(can.length / Math.max(1, ks.length))}; otherwise nothing)` });
          continue;
        }
        for (const k of held(m)) row({ unit: m.id, skill: k }, whoOf(m), `${whoOf(m)}: ${k}`, raiseRow(m, k, it)); // generic (and the generic volatile): the player picks the skill
      }
      break;
    }
    case 'addSkill':
      for (const m of units(s, false)) {
        const floor = curveText(Math.max(1.5, x)), add = (r: { ok: boolean; why: string | null; odds: string }): void => row({ unit: m.id }, whoOf(m), whoOf(m), r);
        if (it.form === 'craft') {
          const left = SPECIFIC_SKILLS.filter(k => !m.skills[k]);
          add(specificHeld(m) >= P.inventory.craftMax ? { ok: false, why: `holds ${specificHeld(m)} specific skills (fewer than ${P.inventory.craftMax} only)`, odds: '' }
            : !left.length ? { ok: false, why: 'holds every specific skill', odds: '' } : { ok: true, why: null, odds: `one of ${left.length} specific skills it lacks, at random; star ${floor}` });
        } else if (it.form === 'martial') {
          add(m.battle.length ? { ok: false, why: `already fights with ${m.battle[0]!.skill}`, odds: '' } : { ok: true, why: null, odds: `a random combat class (${BATTLE_SKILLS.join(', ')}: even odds); star ${floor}` });
        } else {
          const can = addable(m), lose = starred(m);
          add(!can.length ? { ok: false, why: 'no skill left to add', odds: '' } : { ok: true, why: null, odds: `adds one of ${can.length} at random (star ${floor}); removes one of ${lose.length ? lose.join(', ') : 'none (no starred skill)'} at random` });
        }
      }
      break;
    case 'skillXp': {
      const xp = xpOf(x);
      for (const m of units(s, true)) {
        if (it.form === 'specific') { row({ unit: m.id, skill: it.skill }, whoOf(m), `${whoOf(m)}: ${it.skill}`, xpRow(m, it.skill!, xp)); continue; }
        if (it.form === 'random') {
          const ks = held(m), can = ks.filter(k => xpRow(m, k, xp).ok);
          row({ unit: m.id }, whoOf(m), whoOf(m), can.length ? { ok: true, why: null, odds: `${xp} XP into a random held skill: ${can.length} of ${ks.length} would gain (otherwise wasted)` } : { ok: false, why: 'no held skill would gain now', odds: '' });
          continue;
        }
        for (const k of held(m)) row({ unit: m.id, skill: k }, whoOf(m), `${whoOf(m)}: ${k}`, xpRow(m, k, xp));
      }
      break;
    }
    case 'tome':
      for (const m of units(s, true)) row({ unit: m.id }, whoOf(m), whoOf(m), noCaptive(m) ?? tomeRow(m, xpOf(x)));
      break;
    case 'attrTrade':
      for (const m of units(s, true)) row({ unit: m.id }, whoOf(m), whoOf(m), { ok: true, why: null, odds: tradeOdds(m) });
      break;
    case 'heal':
      for (const m of units(s, false)) {
        if (!m.injuries.length) { row({ unit: m.id }, whoOf(m), whoOf(m), { ok: false, why: 'not injured', odds: '' }); continue; }
        if (it.form === 'all') row({ unit: m.id }, whoOf(m), whoOf(m), { ok: true, why: null, odds: `heals ${m.injuries.map(j => j.name).join(', ')}` });
        else m.injuries.forEach((j, i) => row({ unit: m.id, injury: i }, whoOf(m), `${whoOf(m)}: ${j.name}`, { ok: true, why: null, odds: `heals ${j.name} (−${Math.abs(P.roster.injuryAttrTenths) / 10} ${j.attr})` }));
      }
      break;
    case 'rerollAttack':
      for (const m of units(s, true)) {
        const b = m.captive ? undefined : attackOf(m);
        if (!b) { row({ unit: m.id }, whoOf(m), whoOf(m), noCaptive(m) ?? { ok: false, why: 'no attack', odds: '' }); continue; }
        const star = attackStar(m);
        row({ unit: m.id }, whoOf(m), `${whoOf(m)}: ${b.name} (${b.skill}${m.battle.length ? '' : ', improvised'})`, { ok: true, why: null, odds: `a new move of three dealt, ${modOddsText(star)} (its ${STAR_NUM(star)} odds), a new name` });
      }
      break;
    case 'annul':
      for (const m of units(s, false)) {
        const ks = starred(m);
        row({ unit: m.id }, whoOf(m), whoOf(m), ks.length ? { ok: true, why: null, odds: `removes one of ${ks.join(', ')} at random (${pct(1 / ks.length)} each)${m.battle.length ? `; if ${m.battle[0]!.skill} goes, the class falls back` : ''}` } : { ok: false, why: 'no starred skill', odds: '' });
      }
      break;
    case 'exalt':
      for (const t of s.roster.tickets) row({ ticket: t.id }, ticketWho(s, t), ticketWho(s, t), (t.leans?.length ?? 0) >= P.inventory.maxLeans ? { ok: false, why: `holds ${P.inventory.maxLeans} leans already`, odds: '' }
        : { ok: true, why: null, odds: `one random lean added at ${STRENGTH_WORD[exaltStrength(x)]} (${pct(P.tickets.strength[exaltStrength(x)] ?? 0)})${t.kind === 'material' ? '' : `; a skill lean ${STAR_NUM(Math.max(1.5, x))} or better`}; it rolls when opened` });
      break;
    case 'rerollGender': case 'rerollRace': {
      const kind = it.kind === 'rerollGender' ? 'gender' : 'race';
      for (const t of s.roster.tickets) {
        if (t.kind === 'material') { row({ ticket: t.id }, ticketWho(s, t), ticketWho(s, t), { ok: false, why: 'a Material: recruit and captive Unknowns only', odds: '' }); continue; }
        const l = t.leans.find(x => x.kind === kind), others = kind === 'gender' ? GENDERS.filter(g => g !== l?.name) : RACES.filter(r => r !== l?.name);
        row({ ticket: t.id }, ticketWho(s, t), ticketWho(s, t), { ok: true, why: null, odds: `${l ? `${kindWord(kind, l.name)} becomes` : 'gets'} one of ${others.map(o => kindWord(kind, o)).join(', ')} at random, Guaranteed; it rolls when opened` });
      }
      break;
    }
  }
  return out;
}
const kindWord = (kind: string, v: string): string => (kind === 'race' ? raceLabel(v) : v);
/** The star an attack's mods roll at: its combat skill's, an improvised attack's its skill's (D-0631). */
const attackStar = (m: Merc): number => (m.battle.length ? m.skills[m.battle[0]!.skill]?.star ?? 1 : m.skills[bestSkill(m)]?.star ?? 1);
/** Volatile Add's pool: a starred skill it lacks (a combat one only while it holds fewer than two, D-0585). */
const addable = (m: Merc): SkillName[] => [...(BATTLE_SKILLS.filter(k => m.skills[k]).length < 2 ? BATTLE_SKILLS : []), ...SPECIFIC_SKILLS].filter(k => !m.skills[k]);

// ------------------------------------------------------------ uses

const bgOf = (m: Merc): string => m.traits.find(t => t.kind === 'background')?.name ?? '';
const raceOf = (m: Merc): string => m.traits.find(t => t.kind === 'race')?.name ?? '';

/**
 * After a skill is added or removed (Add a skill, Annul): the fighting skill still held keeps its attack; one gone gives the class to
 * the other combat skill (its new attack dealt, the AI's picks open) or, with none, the improvised attack returns (the artifact,
 * approved). A style trait follows its combat skill (D-0585), the fighting one's first.
 */
function refreshCombat(s: GameState, m: Merc, r: RngState): void {
  const f = m.battle[0];
  if (f && !m.skills[f.skill]) m.battle = [];
  m.traits = m.traits.filter(t => t.kind !== 'style' || !t.skill || !!m.skills[t.skill]);
  if (!m.battle.length) {
    const cs = BATTLE_SKILLS.filter(k => m.skills[k]), k = fightingSkill(m.skills, cs);
    if (k) {
      const b = rollBattleSkill(r, k, m.skills[k]!.star, bgOf(m), raceOf(m));
      b.open = true;
      m.battle = [b];
      delete m.improvised;
      const own = m.traits.find(t => t.kind === 'style' && t.skill === k) ?? styleTrait(b);
      m.traits = [...m.traits.filter(t => t.kind !== 'style'), own, ...m.traits.filter(t => t.kind === 'style' && t !== own)];
      abilitiesRequest(s, m, b);
    } else {
      const imp = improvisedAttack(s.seed, m);
      if (imp) m.improvised = imp; else delete m.improvised;
    }
  } else delete m.improvised;
}

/** A new skill's star (the artifact): the recruit curve with every star below the item's removed (1★: the whole curve), at least the skill's minimum. */
const newStar = (r: RngState, k: SkillName, x: number): number => Math.max(rollCurve(r, Math.max(1.5, x)), minStar(k));

/** Exalt (the artifact): one random lean of the ticket's kind (P.tickets' shares), not one it holds, at the item's strength. */
function exaltLean(r: RngState, t: Ticket, x: number): Lean | null {
  const strength = exaltStrength(x), has = (n: string): boolean => t.leans.some(l => l.name === n);
  if (t.kind === 'material') {
    const tp = P.tickets, count = (f: (l: Lean) => boolean): number => t.leans.filter(f).length;
    const groups = (['Type', 'quality', 'Skill'] as const).filter(g => (g === 'Type' ? count(l => l.kind === 'Type') : g === 'quality' ? count(l => l.star != null) : count(l => l.group === 'Skill')) < tp.materialPerGroup);
    for (let guard = 0; guard < 20 && groups.length; guard++) {
      const g = weighted(r, groups, k => tp.materialGroups[k] ?? 0);
      if (g === 'Type') { const xs = RELIC_TYPES.filter(v => !has(v)); if (xs.length) return { group: 'Trait', kind: 'Type', name: pick(r, xs), strength }; }
      if (g === 'quality') { const gs = FOUND_GROUPS.filter(q => !t.leans.some(l => l.group === q)); if (gs.length) { const q = pick(r, gs); return { group: q, name: pick(r, QUALITY_VALUES[q]), star: Math.max(1, Math.min(5, Math.floor(x * 2) / 2)), strength }; } }
      if (g === 'Skill') { const xs = RELIC_SKILLS.filter(v => !has(v)); if (xs.length) return { group: 'Skill', name: pick(r, xs), strength }; }
    }
    return null;
  }
  for (let guard = 0; guard < 30; guard++) {
    if (chance(r, P.tickets.skillShare)) {
      const battle = chance(r, P.tickets.battleShare) && !t.leans.some(l => l.group === 'Skill' && isBattleSkill(l.name));
      const star = rollCurve(r, Math.max(1.5, x)), pool = (battle ? BATTLE_SKILLS : WORK_SKILLS).filter(k => minStar(k) <= star && !has(k));
      if (pool.length) return { group: 'Skill', name: pick(r, pool), star, strength };
      continue;
    }
    const kind = weighted(r, ['race', 'gender', 'body'] as const, k => P.tickets.traitKinds[k] ?? 0);
    if (kind !== 'body') { if (!t.leans.some(l => l.kind === kind)) return { group: 'Trait', kind, name: kind === 'race' ? pickRace(r) : pick(r, GENDERS), strength }; continue; }
    const axes = BODY_AXES.filter(a => a[0] !== 'Handsome' && !a.some(v => has(v)));
    if (axes.length) return { group: 'Trait', kind: 'body', name: pick(r, pick(r, axes)), strength };
  }
  return null;
}

/** D-0964: a ticket a consumable was used on loses its pre-roll (its hidden recruit) and rolls when opened; its star and line follow its leans. */
function retouch(s: GameState, t: Ticket): void {
  t.leans = sortLeans(t.leans);
  if (t.kind !== 'material') t.star = unitTicketStar(t.leans);
  t.text = ticketLine(s, t);
  if (s.roster.hidden?.[t.id]) delete s.roster.hidden[t.id];
}

/** Apply one consumable to its target (checked valid); returns the change in words (the reveal). */
function applyUse(s: GameState, it: Stack, tg: ItemTarget, r: RngState, ev: GameEvent[]): string {
  const m = tg.unit ? unitOf(s, tg.unit) : undefined, t = tg.ticket ? s.roster.tickets.find(x => x.id === tg.ticket) : undefined, x = it.star ?? 1;
  switch (it.kind) {
    case 'raise': {
      const k = tg.skill ?? (pick(r, held(m!)));
      const sk = m!.skills[k]!, from = sk.star;
      if (sk.star >= x) return `${m!.name}'s ${k} is already ${STAR_NUM(sk.star)}: nothing happens`;
      if (it.form === 'volatile' && !chance(r, P.inventory.volatileUp)) {
        sk.star = Math.max(floorStar(k), sk.star - 0.5);
        return sk.star < from ? `${m!.name}'s ${k} falls ${STAR_NUM(from)} → ${STAR_NUM(sk.star)}` : `${m!.name}'s ${k} holds at ${STAR_NUM(from)} (its minimum)`;
      }
      sk.star = Math.min(x, sk.star + 0.5);
      return `${m!.name}'s ${k} rises ${STAR_NUM(from)} → ${STAR_NUM(sk.star)}`;
    }
    case 'addSkill': {
      const u = m!;
      if (it.form === 'martial') {
        const k = weighted(r, BATTLE_SKILLS, c => P.roster.classWeight[c] ?? 1) as BattleSkill;
        u.skills[k] = { star: newStar(r, k, x), level: 1, xp: 0 };
        refreshCombat(s, u, r);
        return `${u.name} learns ${k} at ${STAR_NUM(u.skills[k]!.star)}: it fights with it now (${u.battle[0]?.name ?? k})`;
      }
      const pool = it.form === 'craft' ? SPECIFIC_SKILLS.filter(k => !u.skills[k]) : addable(u), k = pick(r, pool as SkillName[]);
      u.skills[k] = { star: newStar(r, k, x), level: 1, xp: 0 };
      let lost = '';
      if (it.form === 'volatile') {
        const rm = starred(u).filter(z => z !== k);
        if (rm.length) { const z = pick(r, rm); delete u.skills[z]; lost = `; ${z} is gone`; }
      }
      refreshCombat(s, u, r);
      return `${u.name} learns ${k} at ${STAR_NUM(u.skills[k]!.star)}${lost}`;
    }
    case 'skillXp': {
      const xp = xpOf(x), k = tg.skill ?? pick(r, held(m!));
      const before = m!.skills[k]!.level;
      gainSkillXp(m!, k, xp, ev, 'item');
      const after = m!.skills[k]!.level;
      return `${m!.name}'s ${k} takes ${xp} XP: ${after > before ? `level ${before} → ${after}` : `still ${after}`}`;
    }
    case 'tome': {
      const lv = m!.level;
      addXp(s, m!, xpOf(x), ev);
      return `${m!.name} takes ${xpOf(x)} XP: ${m!.level > lv ? `Lv ${lv} → ${m!.level}` : `XP ${Math.round(m!.xp)}/${xpToNext(m!)}`}`;
    }
    case 'attrTrade': {
      const u = m!, upA = weighted(r, ATTRS, a => raiseW(u.attrs[a])) as Attr, dnA = weighted(r, ATTRS.filter(a => a !== upA), a => lowerW(u.attrs[a])) as Attr;
      u.attrs[upA] += 10; u.attrs[dnA] -= 10;
      u.hp = Math.min(u.hp, maxHp(u));
      return `${u.name}: ${upA} ${tenths(u.attrs[upA] - 10)} → ${tenths(u.attrs[upA])}, ${dnA} ${tenths(u.attrs[dnA] + 10)} → ${tenths(u.attrs[dnA])}`;
    }
    case 'heal': {
      const u = m!, gone = it.form === 'all' ? u.injuries.splice(0) : u.injuries.splice(tg.injury ?? 0, 1);
      u.hp = restHp(u);
      return `${u.name} is healed of ${gone.map(j => j.name).join(', ')}`;
    }
    case 'rerollAttack': {
      const u = m!, b = attackOf(u)!, star = attackStar(u), was = b.name;
      const nb = rollBattleSkill(r, b.skill as BattleSkill, star, bgOf(u), raceOf(u));
      nb.deal = { ...nb.deal!, styles: b.deal?.styles ?? nb.deal!.styles };
      if (!u.battle.length) nb.deal.styles = [];
      nb.open = true;
      if (u.battle.length) u.battle = [nb]; else u.improvised = nb;
      abilitiesRequest(s, u, nb);
      return `${u.name}'s ${was} is redone: ${nb.name}, ${nb.mods.length} mod${nb.mods.length === 1 ? '' : 's'}`;
    }
    case 'annul': {
      const u = m!, k = pick(r, starred(u));
      delete u.skills[k];
      refreshCombat(s, u, r);
      return `${u.name} loses ${k}${isBattleSkill(k) ? ` (now ${u.battle[0] ? `fights with ${u.battle[0].skill}` : 'an improvised attack'})` : ''}`;
    }
    case 'exalt': {
      const l = exaltLean(r, t!, x);
      if (!l) return `${ticketWho(s, t!)}: no lean could be added`;
      t!.leans = [...t!.leans, l];
      retouch(s, t!);
      return `the Unknown gains ${leanText(l)}; it rolls when opened`;
    }
    case 'rerollGender': case 'rerollRace': {
      const kind = it.kind === 'rerollGender' ? 'gender' : 'race', l = t!.leans.find(z => z.kind === kind);
      const name = kind === 'gender' ? pick(r, GENDERS.filter(g => g !== l?.name)) : pick(r, RACES.filter(v => v !== l?.name));
      const nl: Lean = { group: 'Trait', kind, name, strength: 'guaranteed' };
      t!.leans = [...t!.leans.filter(z => z.kind !== kind), nl];
      retouch(s, t!);
      return `the Unknown's ${kind} is now ${kindWord(kind, name)}, Guaranteed; it rolls when opened`;
    }
  }
}

// ------------------------------------------------------------ choices and commands (ids iv, iu; the combinator's wc, wcx)

/** The Inventory's choices: on its list each stack opens (iv<n>, n its place in inventoryView); on a stack each valid target is used (iu<k>, k its place in itemTargets). */
export function inventoryChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  if (s.screen.name === 'building' && s.screen.id === P.inventory.building) return combineChoices(s);
  if (s.screen.name !== 'inventory' || !inventoryOpen(s)) return [];
  const rows = inventoryView(s), key = s.screen.id, out: Choice[] = [];
  rows.forEach((x, i) => { if (x.key !== key) out.push({ id: `iv${i + 1}`, label: `${x.name} ×${x.n} (${x.word}): ${x.targets ? `${x.targets} target${x.targets === 1 ? '' : 's'}` : 'no valid target now'}`, group: 'inventory', cmd: { t: 'open', screen: 'inventory', id: x.key } }); });
  const it = key ? stackOf(s, key) : undefined;
  if (it) {
    out.push({ id: 'ivl', label: 'Back to every consumable', group: 'inventory', cmd: { t: 'open', screen: 'inventory' } });
    itemTargets(s, key!).forEach((t, k) => { if (t.ok) out.push({ id: `iu${k + 1}`, label: `Use ${itemName(it)} on ${t.label}: ${t.odds}`, group: 'use', cmd: { t: 'useItem', key: key!, ...t.target }, preview: { odds: t.odds, rarity: rarityWord(it) } }); });
  }
  return out;
}

const sameTarget = (a: ItemTarget, b: ItemTarget): boolean => a.unit === b.unit && a.skill === b.skill && a.injury === b.injury && a.ticket === b.ticket;

export function applyInventoryCommand(s: GameState, cmd: InventoryCommand, ev: GameEvent[]): void {
  if (cmd.t === 'combine') return applyCombine(s, cmd, ev);
  if (s.phase !== 'plan') return err(ev, 'Consumables are used while planning.');
  if (!inventoryOpen(s)) return err(ev, 'Build a Warehouse to open the Inventory.');
  const it = stackOf(s, cmd.key);
  if (!it) return err(ev, 'No such consumable held.');
  const tg: ItemTarget = { ...(cmd.unit ? { unit: cmd.unit } : {}), ...(cmd.skill ? { skill: cmd.skill } : {}), ...(cmd.injury != null ? { injury: cmd.injury } : {}), ...(cmd.ticket ? { ticket: cmd.ticket } : {}) };
  const row = itemTargets(s, cmd.key).find(t => sameTarget(t.target, tg));
  if (!row?.ok) return err(ev, `Can't use ${itemName(it)} there${row?.why ? `: ${row.why}` : ''}.`);
  const v = inv(s), r = seedRng(hash(`${s.seed}:use:${v.uses}`)); // the use's own dice: a reload gives the same result
  v.uses++;
  v.used = (v.used ?? 0) + 1;
  const change = applyUse(s, it, tg, r, ev);
  it.n--;
  v.stacks = v.stacks.filter(x => x.n > 0);
  tally(s, 'use');
  const name = itemName(it);
  ev.push({ t: 'used', key: cmd.key, item: name, target: row.who, change, text: `Used ${name} on ${row.who}: ${change}.` });
  if (!stackOf(s, cmd.key) && s.screen.name === 'inventory') delete s.screen.id; // the last of a stack: back to the list
}

/** The Inventory's lines for the base and the text UI: locked, or how many it holds. */
export function inventoryLine(s: GameState): string {
  const n = (s.inv?.stacks ?? []).reduce((a, x) => a + x.n, 0);
  return inventoryOpen(s) ? `Inventory: ${n} consumable${n === 1 ? '' : 's'}` : `Inventory 🔒 Build a Warehouse to open the Inventory${n ? ` (${n} kept until then)` : ''}`;
}
export const idOfTicket = (t: Ticket): string => idNum(t.id);
