// engine/inventory: the consumables and the Inventory (D-0967, D-0968, D-0970 to D-0976; docs/design/currency.md, the Inventory
// System artifact docs/design/inventory-system.artifact.html). The Warehouse opens the Inventory; before it stands, consumables won
// are kept but cannot be seen or used. Each consumable has a kind, a form, maybe a star (its power) and a rarity word (how seldom it
// drops, set by its star and form: D-0971, D-0972; a half star sits at the "+" tier between its neighbours: D-0973, D-0974). For now
// they come from the Prestige ladder (D-1103 point 333: P.prestige.ladder.rewards), the loot and the Warehouse's key event (giftItem).
//
// A use is instant, while planning, on any valid target wherever the unit is (D-0964). Its dice are the stream of the game's seed and
// the use's count (s.inv.uses), so a reload gives the same result and s.rng draws nothing for it. Files: index.ts (catalogue, rarity,
// draws, targets, uses, choices), combine.ts (the Warehouse's combinator, D-0968).

import { P } from '../params';
import { chance, pick, seedRng, weighted, type RngState } from '../rng';
import {
  ALL_SKILLS, ATTRS, BATTLE_SKILLS, BODY_AXES, COMMON_SKILLS, GENDERS, RACES, RELIC_TYPES, SKILL_MIN_STAR, SPECIFIC_SKILLS, WORK_SKILLS,
  isBattleSkill, raceLabel, type Attr, type BattleSkill, type SkillName,
} from '../data';
import type { Choice, GameEvent, GameState, InventoryCommand, InventoryState, Item, ItemTarget, Lean, Merc, Relic, Stack, Strength, Ticket } from '../types';
import { err, hash, idNum, signedTenths, tally, tenths, earnGold } from '../util';
import {
  STAR_NUM, STRENGTH_WORD, injuryFee, injuryLabel, injuryTenths, attackOf, attackSkill, attrTenths, bestSkill, curveText, fightingSkill, mainSkill, gainSkillXp, improvisedAttack, leanText, maxHp, minStar, pickRace,
  rollBattleSkill, rollCurve, sortLeans, styleTrait, ticketShown, unitTicketStar, xpBar, syncLevel,
} from '../roster';
import { abilitiesRequest, ticketLine } from '../text';
import { RARITY, RARITY_COLOR, itemEntries, itemStars, itemTierOf, itemValue } from '../loot/table';
import { combineChoices, applyCombine } from './combine';
import { exaltRelic, huntHit, huntPossible, modsLine, orbBlock, rerollRelic } from '../roster/relics';
import { RELIQUARY } from '../base/tree';

export { combineView, combineWeek, combinatorOpen, combineCost, COMBINE_NODE } from './combine';
export type { CombineView } from './combine';

// ------------------------------------------------------------ rarity (D-0971 to D-0975; D-1098: the loot table's cells)

export { RARITY, RARITY_COLOR } from '../loot/table';

/** One consumable family: kind and form. `skill`: a specific form, one per skill. `either` (the volatile raise, "comes as specific or generic"): drawn as either, at even odds. */
interface Family { kind: Item['kind']; form?: Item['form']; skill?: boolean; either?: boolean }
const FAMILIES: Family[] = [
  { kind: 'raise', form: 'specific', skill: true },
  { kind: 'raise', form: 'volatile', either: true },
  { kind: 'raise', form: 'generic' },
  { kind: 'raise', form: 'best' }, // D-1120 (FT-035), D-1103 point 432: the skill the unit's attack is based on
  { kind: 'addSkill', form: 'craft' },
  { kind: 'addSkill', form: 'martial' },
  { kind: 'addSkill', form: 'volatile' },
  { kind: 'skillXp', form: 'specific', skill: true },
  { kind: 'skillXp', form: 'random' },
  { kind: 'skillXp', form: 'generic' },
  { kind: 'attrTrade' },
  { kind: 'heal' },
  { kind: 'rerollAttack' },
  { kind: 'annul' },
  { kind: 'reroll' }, // D-1237: the relic orbs
  { kind: 'exalt' },
];
const familyOf = (it: Item): Family | undefined => FAMILIES.find(f => f.kind === it.kind && f.form === it.form);

/** A consumable's rarity tier, 0 (Common) to 12 (Mythic++): the loot table's cell it sits in (D-1098; a Skill XP item by its form, D-1097 point 33). */
export const itemTier = (it: Item): number => itemTierOf(it);
export const rarityWord = (it: Item): string => RARITY[itemTier(it)]!;
export const rarityColor = (it: Item): string => RARITY_COLOR[itemTier(it)]!;

// ------------------------------------------------------------ words (both UIs)

const st = (x: number | undefined): string => (x == null ? '' : ` ${STAR_NUM(x)}`);
/** A consumable's name: "Raise Cooking 3★", "Healing potion 3½★". Never "ticket" (the player-facing word is Unknown). */
export function itemName(it: Item): string {
  switch (it.kind) {
    case 'raise': return it.form === 'generic' ? `Raise any skill${st(it.star)}` : it.form === 'best' ? `Raise main skill${st(it.star)}`
      : it.form === 'volatile' ? `Volatile raise${it.skill ? ` ${it.skill}` : ', any skill'}${st(it.star)}` : `Raise ${it.skill}${st(it.star)}`;
    case 'addSkill': return it.form === 'volatile' ? `Volatile Add a skill${st(it.star)}` : `Add a ${it.form} skill${st(it.star)}`;
    case 'skillXp': return it.form === 'specific' ? `${it.skill} XP${st(it.star)}` : it.form === 'random' ? `Random skill XP${st(it.star)}` : `Skill XP, any skill${st(it.star)}`;
    case 'attrTrade': return 'Attribute trade';
    case 'heal': return `Healing potion${st(it.star)}`;
    case 'rerollAttack': return 'Reroll an attack';
    case 'annul': return 'Annul a skill';
    case 'reroll': return `Reroll orb${st(it.star)}`; // D-1237 (names open)
    case 'exalt': return `Exalt orb${st(it.star)}`;
  }
}
/** Its name with its rarity word and its gold value, as the ladder, the quest card and the notices name it: "Raise Cooking 3★ (Epic, 1100 gold)". */
export const itemLabel = (it: Item): string => `${itemName(it)} (${rarityWord(it)}, ${itemGold(it)} gold)`;
/** What it does, one line (the artifact's readings, approved). */
export function itemText(it: Item): string {
  const x = it.star ?? 1, xp = xpOf(it);
  switch (it.kind) {
    case 'raise': {
      if (it.form === 'best') return `+½★ to the unit's main skill, up to ${STAR_NUM(x)}; level and XP kept`; // D-1120, D-1103 points 432, 1019
      const on = it.skill ?? 'a skill you pick';
      return it.form === 'volatile' ? `${on}: 50% +½★ (up to ${STAR_NUM(x)}), 50% −½★ (never below its minimum)` : `${on}: +½★, up to ${STAR_NUM(x)}; level and XP kept`;
    }
    case 'addSkill': return it.form === 'craft' ? `adds a random specific skill (fewer than ${P.inventory.craftMax} held), ${STAR_NUM(Math.max(1.5, x))} or better, at level 1`
      : it.form === 'martial' ? `adds a random combat skill to a unit with none, ${STAR_NUM(Math.max(1.5, x))} or better (it fights only with its main skill)`
      : `adds a random skill, ${STAR_NUM(Math.max(1.5, x))} or better, and removes a random other starred skill`;
    case 'skillXp': return `${xp} XP into ${it.form === 'specific' ? it.skill : it.form === 'random' ? 'a random held skill' : 'a skill you pick'} (past its star cap the XP is cut steeply); captives too`;
    case 'attrTrade': return '+1 to one attribute, −1 to another, leaning to even the unit out';
    case 'heal': return `heals one injury you pick, whole, of ${STAR_NUM(x)} or less`; // D-1112
    case 'rerollAttack': return 'redoes an attack: a new move, mods at the skill\'s star odds and a new name';
    case 'annul': return 'removes a random starred skill (never a common one)';
    case 'reroll': return `rerolls every mod of a relic up to ${STAR_NUM(x)}`; // D-1237
    case 'exalt': return `adds a mod to an empty slot of a relic up to ${STAR_NUM(x)}`;
  }
}

/** One stack's key: kind, form, star and skill (the artifact: same kind, form and star share a tile with a count). */
export const itemKey = (it: Item): string => [it.kind, it.form ?? '', it.star ?? '', it.skill ?? ''].join('|');
const sameItem = (a: Item, b: Item): boolean => itemKey(a) === itemKey(b);

/** D-1097 point 32: a Skill XP item's XP is its value, 1 XP a gold (its form's P.loot.skillXpScale x its level's easy reward, D-1100 point 29). */
export const xpOf = (it: Item): number => itemValue(it);

// ------------------------------------------------------------ state and draws

export const inventoryOpen = (s: GameState): boolean => !!s.base.buildings[P.inventory.building];
export const newInventory = (): InventoryState => ({ stacks: [], uses: 0, got: RARITY.map(() => 0) });
const inv = (s: GameState): InventoryState => (s.inv ??= newInventory());

/** A specific form's skill: one that can use it (a raise: below its star can exist; Skill XP: any). */
const skillsFor = (it: Item): SkillName[] => (it.kind === 'raise' ? ALL_SKILLS.filter(k => floorStar(k) < (it.star ?? 5)) : [...ALL_SKILLS]);

/**
 * One consumable from the tiers lo..hi, each tier by the loot's base odds (P.loot.base, D-1098 point 11: one set of base odds for every
 * draw), then an entry of the loot table's cells at even odds, then its skill. A Skill XP item drawn here has no budget to pick its star:
 * it takes its lowest (Claude's; the Prestige ladder and the Warehouse gift, outside the loot, D-1097 point 4).
 */
export function drawItem(r: RngState, hi: number, lo = 0): Item {
  const entries = itemEntries(), tiers = RARITY.map((_, i) => i).filter(i => i >= lo && i <= hi && entries[i]!.length);
  const t = weighted(r, tiers, i => P.loot.base[i] ?? 0), e: Item = { ...pick(r, entries[t]!) };
  if ((e.kind === 'skillXp' || e.kind === 'heal') && e.star == null) e.star = itemStars(e.kind, e.form)[0]!; // D-1103 point 413: a potion too
  return withSkill(r, e);
}
/** A specific form's skill (and the volatile raise's specific half, at even odds). */
export function withSkill(r: RngState, e: Item): Item {
  const f = familyOf(e)!;
  if (f.skill || (f.either && chance(r, 0.5))) return { ...e, skill: pick(r, skillsFor(e)) };
  return { ...e };
}
/** D-1097 points 8, 15, 32 (currency.md "Values"): a consumable's gold value, the easy quest's whole reward at its level (Skill XP x5). Both UIs show it. */
export const itemGold = (it: Item): number => itemValue(it);
/** D-1103 point 315: what one sells for, P.inventory.sellShare (half) of its gold value. */
export const itemSellGold = (it: Item): number => Math.round(itemGold(it) * P.inventory.sellShare);
/** D-0996: the rarity tier of a star (D-0970's words by star: 1★ Common .. 5★ Legendary, a half star at the "+" tier between). */
export const starTier = (star: number): number => Math.max(0, Math.min(RARITY.length - 1, Math.round((star - 1) * 2)));
export const starRarity = (star: number): string => RARITY[starTier(star)]!;
export const starColor = (star: number): string => RARITY_COLOR[starTier(star)]!;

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
/** D-1120, D-1103 point 432: the skill the unit's attack is based on: its fighting combat skill, else its improvised attack's skill (its best work skill, D-0631). */
/** D-1103 point 1019: the main skill is fixed: Annul and Volatile Add never take it. */
const removable = (m: Merc): SkillName[] => { const k = mainSkill(m); return starred(m).filter(z => z !== k); };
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
        if (it.form === 'best') { // D-1120, points 432, 1019: the main skill is the one target; at or above the item's star, dimmed
          const k = mainSkill(m);
          if (!k) row({ unit: m.id }, whoOf(m), whoOf(m), { ok: false, why: 'no skill', odds: '' });
          else if (m.skills[k]!.star >= (it.star ?? 5)) row({ unit: m.id }, whoOf(m), `${whoOf(m)}: ${k}`, { ok: false, why: `main skill ${k} already ${STAR_NUM(m.skills[k]!.star)}`, odds: '' });
          else row({ unit: m.id, skill: k }, whoOf(m), `${whoOf(m)}: ${k}`, raiseRow(m, k, it));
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
          const has = BATTLE_SKILLS.find(k => m.skills[k]); // D-1103 point 1019: a plain add (combat skills serve production too)
          add(has ? { ok: false, why: `already holds ${has}`, odds: '' } : { ok: true, why: null, odds: `a random combat skill (${BATTLE_SKILLS.join(', ')}: even odds); star ${floor}` });
        } else {
          const can = addable(m), lose = removable(m);
          add(!can.length ? { ok: false, why: 'no skill left to add', odds: '' } : { ok: true, why: null, odds: `adds one of ${can.length} at random (star ${floor}); removes one of ${lose.length ? lose.join(', ') : 'none (no starred skill)'} at random` });
        }
      }
      break;
    case 'skillXp': {
      const xp = xpOf(it);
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
    case 'attrTrade':
      for (const m of units(s, true)) row({ unit: m.id }, whoOf(m), whoOf(m), { ok: true, why: null, odds: tradeOdds(m) });
      break;
    case 'heal':
      for (const m of units(s, false)) {
        if (!m.injuries.length) { row({ unit: m.id }, whoOf(m), whoOf(m), { ok: false, why: 'not injured', odds: '' }); continue; }
        // D-1112: an injury of the potion's star or less; a worse one is listed as out of its reach
        m.injuries.forEach((j, i) => row({ unit: m.id, injury: i }, whoOf(m), `${whoOf(m)}: ${injuryLabel(j)}`, j.star <= (it.star ?? 1) + 1e-9
          ? { ok: true, why: null, odds: `heals ${injuryLabel(j)} (${j.attr} ${signedTenths(injuryTenths(j))}; saves its ${injuryFee(j.star)} gold treatment)` }
          : { ok: false, why: `${injuryLabel(j)} is worse than ${STAR_NUM(it.star ?? 1)}`, odds: '' }));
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
    case 'reroll': case 'exalt': // D-1237: every relic, held or loose
      for (const rl of s.roster.relics) { const why = orbBlock(it.kind, x, rl); row({ relic: rl.id }, rl.name, `${rl.name} ${STAR_NUM(rl.star)}`, why ? { ok: false, why, odds: '' } : { ok: true, why: null, odds: it.kind === 'reroll' ? `${rl.mods.length} new mod${rl.mods.length === 1 ? '' : 's'}` : `+1 mod (${rl.mods.length + 1}/${P.relic.slots})` }); }
      break;
    case 'annul':
      for (const m of units(s, false)) {
        const ks = removable(m); // D-1103 point 1019: never the main skill
        row({ unit: m.id }, whoOf(m), whoOf(m), ks.length ? { ok: true, why: null, odds: `removes one of ${ks.join(', ')} at random (${pct(1 / ks.length)} each); never the main skill` } : { ok: false, why: 'no starred skill but the main one', odds: '' });
      }
      break;
  }
  return out;
}
/** The star an attack's mods roll at: its combat skill's, an improvised attack's its skill's (D-0631). */
const attackStar = (m: Merc): number => m.skills[attackSkill(m)]?.star ?? 1;
/** Volatile Add's pool: a starred skill it lacks (a combat one only while it holds fewer than two, D-0585). */
const addable = (m: Merc): SkillName[] => [...(BATTLE_SKILLS.filter(k => m.skills[k]).length < 2 ? BATTLE_SKILLS : []), ...SPECIFIC_SKILLS].filter(k => !m.skills[k]);

// ------------------------------------------------------------ uses

const bgOf = (m: Merc): string => m.traits.find(t => t.kind === 'background')?.name ?? '';
const raceOf = (m: Merc): string => m.traits.find(t => t.kind === 'race')?.name ?? '';

/**
 * After a skill is added or removed (Add a skill, Annul): the fighting skill still held keeps its attack. D-1103 point 1019: only a
 * combat main skill fights (the main skill is never removed), so a merc whose main skill is a work one keeps its improvised attack
 * whatever combat skill it learns. A style trait follows its combat skill (D-0585), the fighting one's first.
 */
function refreshCombat(s: GameState, m: Merc, r: RngState): void {
  const f = m.battle[0];
  if (f && !m.skills[f.skill]) m.battle = [];
  m.traits = m.traits.filter(t => t.kind !== 'style' || !t.skill || !!m.skills[t.skill]);
  if (!m.battle.length) {
    const main = mainSkill(m), k = main && isBattleSkill(main) && m.skills[main] ? main : undefined;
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

/** Apply one consumable to its target (checked valid); returns the change in words (the reveal). */
function applyUse(s: GameState, it: Stack, tg: ItemTarget, r: RngState, ev: GameEvent[]): string {
  const m = tg.unit ? unitOf(s, tg.unit) : undefined, x = it.star ?? 1;
  switch (it.kind) {
    case 'reroll': case 'exalt': { // D-1237
      const rl = s.roster.relics.find(x => x.id === tg.relic)!, before = modsLine(rl);
      if (it.kind === 'reroll') rerollRelic(r, rl); else exaltRelic(r, rl);
      return `${rl.name}: ${before} → ${modsLine(rl)}`;
    }
    case 'raise': {
      const k = it.form === 'best' ? mainSkill(m!)! : tg.skill ?? pick(r, held(m!)); // D-1103 point 1019: the main skill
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
        return `${u.name} learns ${k} at ${STAR_NUM(u.skills[k]!.star)}`;
      }
      const pool = it.form === 'craft' ? SPECIFIC_SKILLS.filter(k => !u.skills[k]) : addable(u), k = pick(r, pool as SkillName[]);
      u.skills[k] = { star: newStar(r, k, x), level: 1, xp: 0 };
      let lost = '';
      if (it.form === 'volatile') {
        const rm = removable(u).filter(z => z !== k);
        if (rm.length) { const z = pick(r, rm); delete u.skills[z]; lost = `; ${z} is gone`; }
      }
      refreshCombat(s, u, r);
      syncLevel(u, ev); // D-1094 point 33: a lost skill may lower the level (its top skill)
      return `${u.name} learns ${k} at ${STAR_NUM(u.skills[k]!.star)}${lost}`;
    }
    case 'skillXp': {
      const xp = xpOf(it), k = tg.skill ?? pick(r, held(m!));
      const before = m!.skills[k]!.level;
      gainSkillXp(m!, k, xp, ev, 'item');
      const after = m!.skills[k]!.level;
      return `${m!.name}'s ${k} takes ${xp} XP: ${after > before ? `level ${before} → ${after}` : `still ${after}`}`;
    }
    case 'attrTrade': {
      const u = m!, upA = weighted(r, ATTRS, a => raiseW(u.attrs[a])) as Attr, dnA = weighted(r, ATTRS.filter(a => a !== upA), a => lowerW(u.attrs[a])) as Attr;
      u.attrs[upA] += 10; u.attrs[dnA] -= 10;
      u.hp = Math.min(u.hp, maxHp(u));
      return `${u.name}: ${upA} ${tenths(u.attrs[upA] - 10)} → ${tenths(u.attrs[upA])}, ${dnA} ${tenths(u.attrs[dnA] + 10)} → ${tenths(u.attrs[dnA])}`;
    }
    case 'heal': {
      const u = m!, gone = u.injuries.splice(tg.injury ?? 0, 1);
      u.hp = maxHp(u);
      return `${u.name} is healed of ${gone.map(injuryLabel).join(', ')}`;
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
      const u = m!, k = pick(r, removable(u));
      delete u.skills[k];
      refreshCombat(s, u, r);
      syncLevel(u, ev); // D-1094 point 33: the level follows the top skill left
      return `${u.name} loses ${k}${isBattleSkill(k) ? ` (now ${u.battle[0] ? `fights with ${u.battle[0].skill}` : 'an improvised attack'})` : ''}`;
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
    out.push({ id: 'ivs', label: `Sell one ${itemName(it)} for ${itemSellGold(it)} gold (half its value)`, group: 'inventory', cmd: { t: 'sellItem', key: key! } }); // D-1103 point 315
    itemTargets(s, key!).forEach((t, k) => { if (t.ok) out.push({ id: `iu${k + 1}`, label: `Use ${itemName(it)} on ${t.label}: ${t.odds}`, group: 'use', cmd: { t: 'useItem', key: key!, ...t.target }, preview: { odds: t.odds, rarity: rarityWord(it) } }); });
  }
  return out;
}

const sameTarget = (a: ItemTarget, b: ItemTarget): boolean => a.unit === b.unit && a.skill === b.skill && a.injury === b.injury && a.ticket === b.ticket && a.relic === b.relic;
/** D-1237: the orbs are used on the Relic menu once the Reliquary stands; every other consumable needs the Warehouse's Inventory. */
export const isOrb = (it: Pick<Item, 'kind'>): it is Item & { kind: 'reroll' | 'exalt' } => it.kind === 'reroll' || it.kind === 'exalt';
const usable = (s: GameState, it: Item): boolean => (isOrb(it) ? !!s.base.buildings[RELIQUARY] : inventoryOpen(s));

export function applyInventoryCommand(s: GameState, cmd: InventoryCommand, ev: GameEvent[]): void {
  if (cmd.t === 'combine') return applyCombine(s, cmd, ev);
  if (cmd.t === 'sellItem') return sellItem(s, cmd.key, ev);
  if (cmd.t === 'hunt') return huntRelic(s, cmd.relic, cmd.mod, cmd.star, ev);
  if (s.phase !== 'plan') return err(ev, 'Consumables are used while planning.');
  const it = stackOf(s, cmd.key);
  if (!it) return err(ev, 'No such consumable held.');
  if (!usable(s, it)) return err(ev, isOrb(it) ? `Build the ${RELIQUARY} to use orbs.` : 'Build a Warehouse to open the Inventory.');
  const tg: ItemTarget = { ...(cmd.unit ? { unit: cmd.unit } : {}), ...(cmd.skill ? { skill: cmd.skill } : {}), ...(cmd.injury != null ? { injury: cmd.injury } : {}), ...(cmd.ticket ? { ticket: cmd.ticket } : {}), ...(cmd.relic ? { relic: cmd.relic } : {}) };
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

/** D-1237 (Claude's reading of the hunt): the Reliquary spends reroll orbs on a relic until it holds the skill mod at `star` or more: the
 *  lowest-star orbs that reach the relic first, each with its own dice; it stops at the hit, when no orb is left, or after P.relic.huntMax. */
export function huntOrbs(s: GameState, x: Relic): Stack[] {
  return (s.inv?.stacks ?? []).filter(k => k.n > 0 && k.kind === 'reroll' && !orbBlock('reroll', k.star ?? 1, x)).sort((a, b) => (a.star ?? 1) - (b.star ?? 1));
}
function huntRelic(s: GameState, relic: string, mod: string, star: number, ev: GameEvent[]): void {
  if (s.phase !== 'plan') return err(ev, 'Hunt while planning.');
  if (!s.base.buildings[RELIQUARY]) return err(ev, `Build the ${RELIQUARY} to hunt.`);
  const x = s.roster.relics.find(r => r.id === relic);
  if (!x) return err(ev, 'No such relic.');
  if (!huntPossible(x, mod, star)) return err(ev, `${x.name} can't roll that.`);
  if (huntHit(x, mod, star)) return err(ev, `${x.name} has it already.`);
  const v = inv(s);
  let spent = 0;
  while (spent < P.relic.huntMax && !huntHit(x, mod, star)) {
    const k = huntOrbs(s, x)[0];
    if (!k) break;
    const r = seedRng(hash(`${s.seed}:use:${v.uses}`));
    v.uses++; v.used = (v.used ?? 0) + 1; k.n--; spent++;
    rerollRelic(r, x);
  }
  v.stacks = v.stacks.filter(k => k.n > 0);
  const hit = huntHit(x, mod, star), text = `${hit ? 'Hunted' : 'Hunt failed'}: ${spent} reroll orb${spent === 1 ? '' : 's'}. ${x.name}: ${modsLine(x)}.`;
  ev.push({ t: 'hunted', relic: x.id, mod, spent, hit, text });
}

/** D-1103 point 315: sell one of a stack for half its gold value, while planning (the use's rules: the Inventory open, the stack held). */
function sellItem(s: GameState, key: string, ev: GameEvent[]): void {
  if (s.phase !== 'plan') return err(ev, 'Consumables are sold while planning.');
  if (!inventoryOpen(s)) return err(ev, 'Build a Warehouse to open the Inventory.');
  const it = stackOf(s, key);
  if (!it) return err(ev, 'No such consumable held.');
  const gold = itemSellGold(it), name = itemName(it), v = inv(s);
  it.n--;
  v.stacks = v.stacks.filter(x => x.n > 0);
  earnGold(s, gold);
  tally(s, 'sell');
  ev.push({ t: 'itemSold', key, item: name, gold, text: `Sold ${name} for ${gold} gold (gold ${s.gold}).` });
  if (!stackOf(s, key) && s.screen.name === 'inventory') delete s.screen.id; // the last of a stack: back to the list
}

/** The Inventory's lines for the base and the text UI: locked, or how many it holds. */
export function inventoryLine(s: GameState): string {
  const n = (s.inv?.stacks ?? []).reduce((a, x) => a + x.n, 0);
  return inventoryOpen(s) ? `Inventory: ${n} consumable${n === 1 ? '' : 's'}` : `Inventory 🔒 Build a Warehouse to open the Inventory${n ? ` (${n} kept until then)` : ''}`;
}
export const idOfTicket = (t: Ticket): string => idNum(t.id);
