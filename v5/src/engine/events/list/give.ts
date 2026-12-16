// engine/events/list/give.ts: the E-0516 event list's effects (docs/design/event-design.md "Every reward and penalty, and its value"; the
// rows' fields in experiments/E-0516-*/compile_effects.py's header). applyGive(s, e, binding, ev) applies each effect row of a fired
// event through the game's own systems and returns the report lines it wrote, one a row (a row it cannot apply yet: a "not applied" line).
//
// Growing amounts (event-design.md "Growing and flat effects") are given at Lv 9 in the list; they scale by the company's week C at the
// company's level (the board's world level, as the director's Windfall Cart reads it) over C at Lv 9: C is the event-design table's
// "C: the company's WP a week" (11.0 / 85.5 / 283.5 / 859.0 at Lv 3 / 9 / 14 / 19), log-linear between and past the rows. A share of the
// company's week is share x C in WP; WP turns into goods at the good's value and into gold at P.base.wpToGold.
//
// Conditions (a building's output, a need met free or drained, the weekly quest's gold, rewards and foes) are spawned through
// events/read.ts spawnCondition, on rows registered here in CONDITIONS (ids `list.*`), so the systems that read conditions apply them.
// A unit's or a group's work ±x% (rows 5, 6) is read as its workplace's output ±x × its share of that building's work (the value
// row 5 gives, x × the unit's WP); a unit at no production work gets nothing (Claude's reading, flagged).

import { P } from '../../params';
import type { GameEvent, GameState, Merc, Ticket, Drop } from '../../types';
import type { ConditionDef } from '../data';
import { CONDITIONS, spawnCondition } from '../read';
import { EVENT_BY_ID, ESCAPE } from '../data';
import { earnGold, hash, tally } from '../../util';
import { BUILDINGS, NEEDS, DREADS, isBattleSkill } from '../../data';
import type { SkillName } from '../../data/content';
import { goodValue, jobOf, lessonStatus, lessonsOf, ownGoods } from '../../base';
import { isProduction } from '../../base/tree';
import EVENTS_JSON from '../../data/events-list.json'; // straight from tree (it imports no events): the registration below runs at load, before the base index is ready in a cycle
import { staffOf, wpCtx } from '../../base/wp';
import { OBEDIENCE, attackOf, bestSkill, convertForecast, drawStarAtOdds, fromEvent, gainSkillXp, innLeans, newTicket, prepareUnit, promiseLean, pushFind, rareTicket, skillStateOf, skillXpToReach, starCap, ticketShown, topSkillOf, trainedLevel, breakOut } from '../../roster';
import { drawItem, giveItem, itemName } from '../../inventory';
import { seedRng } from '../../rng';
import { difficultyOdds, itemStars, itemValue, levelTier, grantDrops, noteBox, openBox } from '../../loot';
import { FACTION, addFavour } from '../../factions';
import { giveMoodlet } from '../../relations/moodlets';
import { opinion, pairKey, pairOf, postRelationshipNotice } from '../../relations';
import { raceOf, rel } from '../../relations/kin';
import { makeThreatQuest, questLocation, worldLevel } from '../../quest/board';
import { dateShort } from '../../calendar';
import type { Item, ItemForm } from '../../types/inventory';
import { LIST_EVENTS, ListCtx, peopleFaction, type Binding, type ListEvent, type ListGive } from './when';

const EPS = 1e-9;
const r1 = (x: number): number => Math.round(x * 10) / 10;
const pc = (x: number): string => `${x < 0 ? '−' : '+'}${Math.round(Math.abs(x) * 100)}%`;
const wk = (n: number): string => (n === 1 ? 'this week' : `${n} weeks`);
const units = (n: number): string => (n === 1 ? '1 unit' : `${n} units`);

// ------------------------------------------------------------ the company's week and growth

/** event-design.md "The row values used throughout": C, the company's WP a week, at the four tier middles. */
const C_ROWS: readonly [number, number][] = [[3, 11.0], [9, 85.5], [14, 283.5], [19, 859.0]];
/** C at a level: log-linear between the rows, the end segments carried past them (levels 1-21). */
export function companyWeekAt(level: number): number {
  const L = Math.max(1, Math.min(P.roster.topLevel, level)), R = C_ROWS;
  let i = 0;
  while (i < R.length - 2 && L > R[i + 1]![0]) i++;
  const [l0, c0] = R[i]!, [l1, c1] = R[i + 1]!;
  return Math.exp(Math.log(c0) + ((Math.log(c1) - Math.log(c0)) * (L - l0)) / (l1 - l0));
}
/** The company's level the growing amounts read: the board's world level (the director's Windfall Cart's). */
export const companyLevel = (s: GameState): number => worldLevel(s);
/** The company's week in WP now. */
export const companyWeek = (s: GameState): number => companyWeekAt(companyLevel(s));
/** A Lv 9 amount's factor now (1 at Lv 9). */
export const growth = (s: GameState): number => companyWeek(s) / companyWeekAt(9);
/** event-design.md "The values": an event's value at its star, as a share of the company's week (a half star between its neighbours). */
const STAR_SHARE: readonly number[] = [0.03, 0.06, 0.12, 0.25, 0.5];
export const starShare = (star: number): number => {
  const x = Math.max(1, Math.min(5, star)), lo = Math.floor(x), hi = Math.ceil(x);
  return lo === hi ? STAR_SHARE[lo - 1]! : Math.sqrt(STAR_SHARE[lo - 1]! * STAR_SHARE[hi - 1]!);
};
/** A growing amount now: `share` of the company's week (in WP), else the Lv 9 amount × growth (or flat when it does not grow). */
const amount = (s: GameState, g: ListGive, lv9: number | undefined, toUnits: (wp: number) => number): number =>
  g.share != null ? toUnits(g.share * companyWeek(s)) : (lv9 ?? 0) * (g.grows ? growth(s) : 1);

// ------------------------------------------------------------ the condition rows (registered in CONDITIONS)

const cond = (id: string, name: string, good: boolean, effect: ConditionDef['effect']): ConditionDef => ({ id, name, good, effect, weeks: 1 });
const reg = (d: ConditionDef): void => { (CONDITIONS as Record<string, ConditionDef>)[d.id] ??= d; };
/** A production building's output ±pct (whole percents, −100 to +300): one row a building and percent, so a reload finds it. */
const outId = (b: string, pct: number): string => `list.out.${b}.${Math.round(pct * 100)}`;
const PROD = Object.keys(BUILDINGS).filter(isProduction);
for (const b of PROD) for (let k = -100; k <= 300; k++) if (k) reg(cond(outId(b, k / 100), `${b} ${pc(k / 100)}`, k > 0, { kind: 'output', building: b, pct: k / 100 }));
const freeId = (need: string): string => `list.free.${need}`;
for (const n of [...NEEDS, ...DREADS]) reg(cond(freeId(n), `${n} met free`, true, { kind: 'free', need: n }));
const drainId = (need: string, mult: number): string => `list.drain.${need}.${mult}`;
const effId = (b: string, pts: number): string => `list.eff.${b}.${pts}`; // point 1541: row 4
const useId = (g: ListGive): string => `list.use.${g.need}.${g.item}.${g.pct ?? 0}`; // point 1541: row 9
const questId = (g: ListGive): string => `list.quest.${g.row}.${g.pct ?? 0}.${g.foes ?? 0}.${g.rewards ?? 0}`;
for (const e of EVENTS_JSON as unknown as ListEvent[]) for (const g of e.give) { // the JSON itself (a leaf): when.ts may not be ready at load in a cycle
  if (g.row === 8 && g.need && g.mult != null) reg(cond(drainId(g.need, g.mult), `${g.need} used ×${g.mult}`, g.mult < 1, { kind: 'drain', need: g.need, mult: g.mult }));
  if (g.row === 4 && g.b && g.points) reg(cond(effId(g.b, g.points), `${g.b} Effectiveness ${g.points > 0 ? '+' : '−'}${Math.abs(g.points)}`, g.points > 0, { kind: 'eff', building: g.b, pts: g.points }));
  if (g.row === 9 && g.need && g.item) reg(cond(useId(g), `${g.item} used ${pc(g.pct ?? 0)}`, (g.pct ?? 0) < 0, { kind: 'use', need: g.need, item: g.item, pct: g.pct ?? 0 }));
  if (g.row === 10) reg(cond(questId(g), `Quest gold ${pc(g.pct ?? 0)}`, (g.pct ?? 0) > 0, { kind: 'quest', gold: g.pct ?? 0 }));
  if (g.row === 11) reg(cond(questId(g), `Quest rewards ${pc(g.pct ?? 0)}`, (g.pct ?? 0) > 0, { kind: 'quest', rewards: g.pct ?? 0 }));
  if (g.row === 12) reg(cond(questId(g), `Quest foes ${pc(g.foes ?? 0)}, rewards ${pc(g.rewards ?? 0)}`, false, { kind: 'quest', foes: g.foes ?? 0, rewards: g.rewards ?? 0 }));
}
const spawn = (s: GameState, e: ListEvent, id: string, weeks: number, week = s.week): void => { spawnCondition(s, id, weeks, { source: e.title, target: e.title, week }); };

// ------------------------------------------------------------ who

const unitById = (s: GameState, id: string | undefined): Merc | undefined => (id ? [...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])].find(u => u.id === id) : undefined);
const nameOf = (m: Merc): string => m.name.split(' ')[0] ?? m.name;
const order = (s: GameState, key: string, xs: Merc[]): Merc[] => [...xs].sort((a, b) => (hash(`${key}:${a.id}`) - hash(`${key}:${b.id}`)) || a.id.localeCompare(b.id));
/** A group of the company (row 6's, row 36's): race, background, trait, mood, a people ({faction}/{other}), the newcomers. */
function groupOf(s: GameState, c: ListCtx, gr: Record<string, unknown>, b: Binding): Merc[] {
  const us = [...s.roster.mercs, ...s.roster.thralls], has = (m: Merc, names: unknown): boolean => Array.isArray(names) && names.some(n => m.traits.some(t => t.name === n));
  return us.filter(m => {
    if (gr.race && !(gr.race as string[]).includes(raceOf(m))) return false;
    if (gr.background && !has(m, gr.background)) return false;
    if (gr.trait && !has(m, gr.trait)) return false;
    if (gr.mood && !has(m, gr.mood)) return false;
    if (gr.newcomer && !(s.week - m.joined < 4)) return false;
    if (gr.peopleOf) {
      const ids = (gr.peopleOf === 'that' ? [b.faction] : (gr.peopleOf as string[]).map(x => (x === '{faction}' ? b.faction : x === '{other}' ? b.other : x))).filter((x): x is string => !!x);
      if (!ids.includes(peopleFaction(c, m) ?? '')) return false;
    }
    return true;
  });
}
/** The units a row's `who` names. */
function whoOf(s: GameState, e: ListEvent, g: ListGive, b: Binding, c: ListCtx): Merc[] {
  const A = unitById(s, b.A), B = unitById(s, b.B), us = [...s.roster.mercs, ...s.roster.thralls];
  switch (g.who) {
    case 'A': return A ? [A] : [];
    case 'B': return B ? [B] : [];
    case 'both': return [A, B].filter((m): m is Merc => !!m);
    case 'everyone': return g.row === 36 ? s.roster.mercs : us;
    case 'mercs': return s.roster.mercs;
    case 'thralls': return s.roster.thralls;
    case 'squad': return us.filter(m => c.quest.squad.has(m.id));
    case 'oneThrall': return order(s, `${s.seed}:${s.week}:${e.id}:one`, s.roster.thralls).slice(0, 1);
    case 'half': { const xs = order(s, `${s.seed}:${s.week}:${e.id}:half`, us); return xs.slice(0, Math.ceil(xs.length / 2)); }
    case 'group': return groupOf(s, c, g.group ?? {}, b);
    case 'crew': return us.filter(m => jobOf(s, m.id)?.building === g.b);
    default: return [];
  }
}

// ------------------------------------------------------------ the rows

type Row = (s: GameState, e: ListEvent, g: ListGive, b: Binding, c: ListCtx, ev: GameEvent[]) => string;
const NOT = (what: string): string => `not applied: ${what}`;

/** Goods by name, or the biggest pile, or one of the company's own goods (by hash). */
function goodsOf(s: GameState, e: ListEvent, g: ListGive): string[] {
  if (Array.isArray(g.goods)) return g.goods;
  if (g.goods === 'biggestPile') { const xs = Object.entries(s.stock).filter(([, n]) => n > EPS).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); return xs.length ? [xs[0]![0]] : []; }
  const own = [...ownGoods(s)].sort();
  return own.length ? [own[hash(`${s.seed}:${s.week}:${e.id}:good`) % own.length]!] : [];
}
/** Rows 1 and 31: goods to the stores, or taken from them (never more than they hold). */
const goodsRow: Row = (s, e, g) => {
  const goods = goodsOf(s, e, g);
  if (!goods.length) return NOT('no good to give or take');
  const parts = goods.map((good, i) => {
    const v = goodValue(good) || 1, n = amount(s, g, g.qty9?.[i] ?? g.qty9?.[0], wp => wp / v / goods.length);
    if (n >= 0) { const q = Math.max(1, Math.round(n)); s.stock[good] = (s.stock[good] ?? 0) + q; return `+${q} ${good}`; }
    const q = Math.min(s.stock[good] ?? 0, Math.round(-n));
    s.stock[good] = (s.stock[good] ?? 0) - q;
    return `−${r1(q)} ${good}`;
  });
  return `${parts.join(', ')} (the stores)`;
};
/** Rows 2 and 32: gold, or gold taken (never more than the chest holds). */
const goldRow: Row = (s, _e, g) => {
  const n = Math.round(amount(s, g, g.gold9, wp => wp * P.base.wpToGold));
  if (n >= 0) { earnGold(s, n); return `+${n} gold`; }
  const take = Math.min(Math.max(0, s.gold), -n);
  s.gold -= take;
  return `−${take} gold${take < -n ? ` (the chest held only ${take})` : ''}`;
};
/** Row 3: a building's output ±x% for its weeks. */
const outputRow: Row = (s, e, g, b) => {
  const bn = g.b === 'workplaceOfA' ? (b.A ? jobOf(s, b.A)?.building : undefined) : g.b;
  if (!bn) return NOT('no workplace');
  if (!isProduction(bn)) return NOT(`the ${bn} makes no goods (an output effect reads production buildings only)`);
  if (!s.base.buildings[bn]) return NOT(`no ${bn} stands`);
  const pct = Math.max(-1, Math.min(3, g.pct ?? 0)), weeks = g.weeks ?? 1;
  spawn(s, e, outId(bn, pct), weeks);
  return `${bn} goods ${pc(pct)}, ${wk(weeks)}`;
};
/** Rows 5 and 6: each unit's work ±x% as its workplace's output ±x × its share of that building's work (Claude's reading). */
const workRow: Row = (s, e, g, b, c) => {
  const us = whoOf(s, e, g, b, c), ctx = wpCtx(s), by = new Map<string, number>(), pct = g.pct ?? 0, weeks = g.weeks ?? 1;
  for (const m of us) {
    const j = jobOf(s, m.id), bs = j ? s.base.buildings[j.building] : undefined;
    if (!bs || !isProduction(bs.name)) continue;
    const st = staffOf(s, bs, ctx), i = st.present.findIndex(x => x.id === m.id);
    if (i < 0 || st.raw <= EPS) continue;
    by.set(bs.name, (by.get(bs.name) ?? 0) + (pct * st.powers[i]!) / st.raw);
  }
  const who = g.who === 'A' || g.who === 'B' || g.who === 'both' ? us.map(nameOf).join(' and ') || 'nobody' : units(us.length);
  if (!by.size) return NOT(`${who}: work ${pc(pct)}, but no production work to bend`);
  const parts = [...by].map(([bn, x]) => { const k = Math.max(-1, Math.min(3, Math.round(x * 100) / 100)); if (Math.abs(k) >= 0.005) spawn(s, e, outId(bn, k), weeks); return `${bn} ${pc(k)}`; });
  return `${who}: work ${pc(pct)}, ${wk(weeks)} (${parts.join(', ')} goods, by their share of the work)`;
};
const freeRow: Row = (s, e, g) => { const w = g.weeks ?? 1; spawn(s, e, freeId(g.need ?? ''), w); return `${g.need} met free, ${wk(w)}`; };
const drainRow: Row = (s, e, g) => { const w = g.weeks ?? 1; spawn(s, e, drainId(g.need ?? '', g.mult ?? 1), w); return `${g.need} used ×${g.mult}, ${wk(w)}`; };
/** Row 4 (point 1541): a building's Effectiveness ±points for its weeks (base/rules.ts buildingModParts reads it). */
const effRow: Row = (s, e, g) => {
  if (!g.b || !g.points) return NOT('no building or points');
  if (!s.base.buildings[g.b]) return NOT(`no ${g.b} stands`);
  const w = g.weeks ?? 1; spawn(s, e, effId(g.b, g.points), w);
  return `${g.b} Effectiveness ${g.points > 0 ? '+' : '−'}${Math.abs(g.points)}%, ${wk(w)}`;
};
/** Row 9 (point 1541): one item's draw in a need ±x% for its weeks (base/week.ts baskets reads it). */
const useRow: Row = (s, e, g) => {
  if (!g.need || !g.item) return NOT('no need or item');
  const w = g.weeks ?? 1; spawn(s, e, useId(g), w);
  return `${g.item} used ${pc(g.pct ?? 0)}, ${wk(w)}`;
};
const questRow: Row = (s, e, g) => {
  const next = g.week === 'next';
  spawn(s, e, questId(g), 1, s.week + (next ? 1 : 0));
  const what = g.row === 10 ? `gold ${pc(g.pct ?? 0)}` : g.row === 11 ? `rewards ${pc(g.pct ?? 0)}` : `foes ${pc(g.foes ?? 0)}, rewards ${pc(g.rewards ?? 0)}`;
  return `${next ? "next week's" : "this week's"} quests: ${what}`;
};

/** event-design.md row 14: the tier's own potion star (the star a down deals on the weekly quest at the tier's middle): T1 1½★ .. T4 4½★. */
const TIER_POTION: readonly number[] = [1.5, 3, 3.5, 4.5];
const potionStar = (s: GameState, star: ListGive['star']): number => {
  const own = TIER_POTION[Math.max(1, Math.min(4, levelTier(companyLevel(s)))) - 1]!, top = itemStars('heal').at(-1)!;
  return star === 'top' ? top : Math.max(1, own - (star === 'tier-1' ? 1 : star === 'tier-2' ? 2 : 0));
};
/** Take one held consumable of a kind (and form), the strongest up to `upTo`; returns its name, or ''. */
function takeItem(s: GameState, kind: Item['kind'], upTo = Infinity, form?: string): string {
  const st = (s.inv?.stacks ?? []).filter(x => x.n > 0 && x.kind === kind && (!form || x.form === form) && (x.star ?? 1) <= upTo + EPS).sort((a, b) => (b.star ?? 1) - (a.star ?? 1))[0];
  if (!st) return '';
  st.n--;
  if (s.inv) s.inv.stacks = s.inv.stacks.filter(x => x.n > 0);
  return itemName(st);
}
const potionRow: Row = (s, _e, g) => {
  const star = potionStar(s, g.star);
  if ((g.count ?? 1) < 0) { const got = takeItem(s, 'heal', star); return got ? `lost: ${got}` : NOT(`no Healing potion of ${star}★ or less held to lose`); }
  const it: Item = { kind: 'heal', star };
  giveItem(s, it);
  return `+1 ${itemName(it)} (the Inventory)`;
};
/** The star of a family whose value is nearest `target` (gold; a Skill XP item's XP is its gold). */
const nearestStar = (kind: Item['kind'], form: ItemForm | undefined, target: number, skill?: SkillName): number =>
  itemStars(kind, form).reduce((b, x) => (Math.abs(itemValue({ kind, form, star: x, skill }) - target) < Math.abs(itemValue({ kind, form, star: b, skill }) - target) ? x : b), itemStars(kind, form)[0]!);
/** Row 15: a Skill XP item (Specific, Random, Generic; "Uncommon": the form whose rarity is Uncommon), or one held lost. */
const skillItemRow: Row = (s, _e, g, b) => {
  if ((g.count ?? 1) < 0) {
    const up = g.band ?? Infinity, got = takeItem(s, 'skillXp', up);
    return got ? `lost: ${got}` : NOT(`no Skill XP item${g.band ? ` up to ${g.band}★` : ''} held to lose`);
  }
  if (g.form === 'Uncommon') { // "one Uncommon consumable": the Warehouse's gift draw (D-0970), on the event's own stream
    const it = drawItem(seedRng(hash(`${s.seed}:${s.week}:${_e.id}:item`)), P.inventory.giftTier, P.inventory.giftTier);
    giveItem(s, it);
    return `+1 ${itemName(it)} (the Inventory)`;
  }
  const form = (g.form?.toLowerCase() ?? 'generic') as ItemForm;
  const A = unitById(s, b.A), skill = form === 'specific' ? (g.skill === 'weaponOfA' ? (A ? attackOf(A)?.skill : undefined) : (g.skill as SkillName | undefined)) : undefined;
  if (form === 'specific' && !skill) return NOT('a Specific Skill XP item with no skill to name');
  const target = g.band != null ? itemValue({ kind: 'skillXp', form, star: g.band, skill }) : amount(s, g, g.xp9, wp => wp * P.base.wpToGold);
  const it: Item = { kind: 'skillXp', form, star: g.band ?? nearestStar('skillXp', form, target, skill), ...(skill ? { skill } : {}) };
  giveItem(s, it);
  return `+1 ${itemName(it)} (the Inventory)`;
};
/** Row 16: a Raise / Add / Annul / Reroll an attack / Attribute trade item (into the Inventory), or one held lost. Its star: the band, else
 *  the strongest whose value fits the event's (its star's share of the company's week, in gold; Claude's reading). */
const ITEM_FORM: Record<string, ItemForm | undefined> = { any: 'generic', craft: 'craft', martial: 'martial' };
const itemRow: Row = (s, e, g, b) => {
  const kind = g.item as Item['kind'];
  if ((g.count ?? 1) < 0) { const got = takeItem(s, kind); return got ? `lost: ${got}` : NOT(`no ${kind} item held to lose`); }
  const A = unitById(s, b.A);
  let form: ItemForm | undefined, skill: SkillName | undefined;
  if (kind === 'raise') {
    if (g.skill === 'bestOfA' || (g.skill && g.skill !== 'any')) { form = 'specific'; skill = g.skill === 'bestOfA' ? (A ? topSkillOf(A) ?? undefined : undefined) : (g.skill as SkillName); if (!skill) return NOT('Raise a skill for a unit not bound'); }
    else form = 'generic';
  } else if (kind === 'addSkill') form = ITEM_FORM[g.skill ?? ''] ?? 'craft';
  const stars = itemStars(kind, form), value = starShare(e.star) * companyWeek(s) * P.base.wpToGold;
  const star = g.band != null ? Math.max(stars[0]!, Math.min(stars.at(-1)!, g.band)) : stars.filter(x => itemValue({ kind, form, star: x, skill }) <= value + EPS).at(-1) ?? stars[0]!;
  const it: Item = { kind, ...(form ? { form } : {}), ...(stars.length > 1 || kind === 'raise' ? { star } : {}), ...(skill ? { skill } : {}) };
  giveItem(s, it);
  return `+1 ${itemName(it)} (the Inventory${g.direct ? '; given to the Inventory, not used on the unit: an item is used by the player' : ''})`;
};
/** The skill a row-17 name means for a unit. */
function skillFor(s: GameState, m: Merc, name: string | undefined): string | undefined {
  switch (name) {
    case 'battle': case 'battleOfA': return attackOf(m)?.skill ?? bestSkill(m);
    case 'bestOfA': return topSkillOf(m) ?? undefined;
    case 'bestWeaponOfA': return (Object.keys(m.skills) as SkillName[]).filter(isBattleSkill).sort((a, b) => (m.skills[b]?.level ?? 0) - (m.skills[a]?.level ?? 0))[0] ?? attackOf(m)?.skill;
    case 'capOfA': return (Object.keys(m.skills) as SkillName[]).find(k => trainedLevel(m, k) >= starCap(m.skills[k]!.star)) ?? topSkillOf(m) ?? undefined;
    case 'lesson': return lessonsOf(s).find(l => l.student === m.id && !l.convert)?.skill;
    default: return name;
  }
}
/** Row 17: skill XP straight to the unit(s). */
const skillXpRow: Row = (s, e, g, b, c, ev) => {
  const us = whoOf(s, e, g, b, c), xp = Math.round(amount(s, g, g.xp9, wp => wp * P.training.xpPerWp));
  if (!us.length) return NOT('nobody to train');
  const A = unitById(s, b.A);
  return us.map(m => {
    const k = skillFor(s, g.skill?.endsWith('OfA') && A ? A : m, g.skill);
    if (!k || !skillStateOf(m, k)) return `${nameOf(m)}: no ${k ?? 'such'} skill, no XP`;
    gainSkillXp(m, k, xp, ev, 'item');
    return `${nameOf(m)}: +${xp} ${k} XP`;
  }).join('; ');
};
/** Row 18: merc XP. D-1094 point 33 made a unit's level its top skill's, so it goes to the top skill, at its value (event-design.md:
 *  a WP buys P.training.xpPerWp skill XP or 19.8 merc XP; Claude's reading). `split` shares it, `each` gives it to each. */
const MERC_XP_PER_WP = 19.8; // event-design.md row 18: "the Pit row: 19.8 merc XP a point"
const mercXpRow: Row = (s, e, g, b, c, ev) => {
  const us = whoOf(s, e, g, b, c);
  if (!us.length) return NOT('nobody to train');
  const raw = amount(s, g, g.xp9, wp => wp * MERC_XP_PER_WP) * (P.training.xpPerWp / MERC_XP_PER_WP), each = Math.round(g.split ? raw / us.length : raw);
  return us.map(m => { const k = topSkillOf(m); if (!k) return `${nameOf(m)}: no skill`; gainSkillXp(m, k, each, ev, 'item'); return `${nameOf(m)}: +${each} ${k} XP`; }).join('; ');
};
/** Row 19: a lesson's or a conversion's progress ±n weeks (the unit is its trainee or its Trainer). */
const lessonRow: Row = (s, e, g, b, c, ev) => {
  const m = whoOf(s, e, g, b, c)[0], n = g.weeks ?? 1;
  if (!m) return NOT('nobody bound');
  const l = lessonsOf(s).find(x => (x.student === m.id || x.trainer === m.id) && (g.lesson === 'conversion' ? !!x.convert : g.lesson === 'trainee' ? !x.convert : true));
  if (!l) return NOT(`${nameOf(m)} is in no lesson`);
  const st = unitById(s, l.student);
  if (!st) return NOT('the trainee is gone');
  if (l.convert) {
    const f = convertForecast(s, st, unitById(s, l.trainer), l.convert, l.progress ?? 0);
    if (f.weeks == null) return NOT(`${nameOf(st)}'s conversion is refused (${f.refused})`);
    l.progress = Math.max(0, Math.min(1, (l.progress ?? 0) + n / f.weeks));
    return `${nameOf(st)}'s conversion ${n > 0 ? '+' : '−'}${Math.abs(n)} week${Math.abs(n) === 1 ? '' : 's'} (${Math.round(l.progress * 100)}% done)`;
  }
  const xp = lessonStatus(s, l).xpWeek * Math.abs(n), sk = skillStateOf(st, l.skill);
  if (!sk) return NOT(`${nameOf(st)} no longer holds ${l.skill}`);
  if (n > 0) gainSkillXp(st, l.skill, Math.min(xp, skillXpToReach(st, l.skill, l.target)), ev, 'lesson');
  else sk.xp = Math.max(0, sk.xp - xp); // a lost week: the bar's XP, never a level (D-0406: no permanent loss)
  return `${nameOf(st)}'s ${l.skill} lesson ${n > 0 ? '+' : '−'}${Math.abs(n)} week${Math.abs(n) === 1 ? '' : 's'} (${r1(xp)} XP)`;
};
/** The event as the player reads it (fire.ts sets `told`), for what it gives. */
const toldOf = (e: ListEvent): { t: string; l: string } => e.told ?? { t: e.title, l: e.ai };
/** A free Unknown, as the director's dealNow gives one: a recruit at the Inn's, a relic or a captive at the Market's, its star given. */
function freeTicket(s: GameState, e: ListEvent, kind: 'recruit' | 'relic' | 'captive', star: number, ev: GameEvent[]): string {
  const t: Ticket = kind === 'recruit'
    ? newTicket(s, 'recruit', star, 1, 'inn', innLeans(s, star >= 1.5 ? [promiseLean(s.rng, star)] : []), false)
    : newTicket(s, kind, star, companyLevel(s), 'market', kind !== 'relic' && star >= 1.5 ? [promiseLean(s.rng, star)] : [], kind === 'relic');
  s.roster.tickets.push(fromEvent(t, toldOf(e)));
  prepareUnit(s, t);
  tally(s, 'unknown');
  if (rareTicket(t)) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
  return ticketShown(t);
}
const ticketRow: Row = (s, e, g, _b, _c, ev) => {
  const n = Math.max(1, g.count ?? 1), star = typeof g.star === 'number' ? g.star : 1, kind = g.ticket ?? 'recruit';
  return `free ${kind} Unknown${n > 1 ? 's' : ''}: ${Array.from({ length: n }, () => freeTicket(s, e, kind, star, ev)).join('; ')} (see Unknowns)`;
};
/** Row 23: recruits, as the director's Inn opening and Refugees give them: recruit Unknowns, each star drawn at the odds of the hardest
 *  difficulty the board deals now (D-1101 point 3). The band is the event's value, not the recruit's star. Joining outright and the kin
 *  tie are not built: an Unknown instead. */
const DIFFS = ['easy', 'medium', 'hard', 'nightmare'] as const;
const hardestOdds = (s: GameState): number[] => difficultyOdds(DIFFS[levelTier(companyLevel(s)) - 1]!); // D-1103 point 1605: the Prestige tier's stage (was the board's hardest open difficulty)
const recruitRow: Row = (s, e, g, _b, _c, ev) => {
  const n = Math.max(1, g.count ?? 1), got = Array.from({ length: n }, () => freeTicket(s, e, 'recruit', drawStarAtOdds(s, 'recruit', hardestOdds(s)), ev));
  return `free recruit Unknown${n > 1 ? 's' : ''}: ${got.join('; ')} (see Unknowns)${g.band != null || g.kin ? ` (not built: "joins outright"${g.kin ? ' and the kin tie' : ''}; an Unknown instead)` : ''}`;
};
/** Row 22: a lootbox opened on the spot: at the band's box, else at the ladder box whose worth is nearest the amount. */
const boxRow: Row = (s, e, g, _b, _c, ev) => {
  const boxes = P.prestige.ladder.boxes, want = g.band != null ? undefined : amount(s, g, g.gold9, wp => wp * P.base.wpToGold);
  const bx = g.band != null ? boxes.find(x => x.star === g.band) ?? boxes.at(-1)! : boxes.reduce((a, x) => (Math.abs(x.worth - want!) < Math.abs(a.worth - want!) ? x : a), boxes[0]!);
  const worth = g.band != null ? bx.worth * (g.grows ? growth(s) : 1) : want!;
  const box = openBox(s, bx.star, worth, { level: companyLevel(s), from: 'market' });
  const mark = (d: Drop): void => { if (d.kind === 'ticket') fromEvent(d.ticket, toldOf(e)); else if (d.kind === 'box') d.box.contents.forEach(mark); };
  box.contents.forEach(mark);
  const gold = grantDrops(s, box.contents, ev) + box.gold;
  if (gold) earnGold(s, gold);
  noteBox(s, box, ev);
  return `a ${bx.star}★ lootbox (worth ${Math.round(worth)} gold), opened`;
};
/** Row 24: favour. A size word is the row's star's value (event-design.md's band, a share of the company's week) at favour's worth
 *  (P.factions.favourWp a point; Claude's reading: event-design.md left the row without a method). */
const favourRow: Row = (s, e, g, b, c) => {
  const A = unitById(s, b.A);
  const of = (x: string | undefined): string | undefined => {
    if (x === '{faction}') return b.faction;
    if (x === '{other}') return b.other;
    if (x === 'peopleOfA') return A ? peopleFaction(c, A) : undefined;
    if (x === 'warSide') return b.faction ?? c.running.filter(r => r.shape === 'War').flatMap(r => [r.a, r.b])[0];
    return x && FACTION[x] ? x : undefined;
  };
  if (g.faction === 'newcomerFoes') return NOT("favour with the newcomer's old enemies (no record of a unit's enemies)");
  const ids = [of(g.faction), g.also ? of(g.also) : undefined].filter((x): x is string => !!x);
  if (!ids.length) return NOT(`favour with ${g.faction} (no such faction bound)`);
  const n = g.favour ?? (g.sign ?? 1) * Math.max(1, Math.round((starShare(typeof g.star === 'number' ? g.star : e.star) * companyWeek(s)) / P.factions.favourWp));
  return ids.map(id => addFavour(s, id, n, e.title) ?? `favour ${n > 0 ? '+' : '−'}${Math.abs(n)} with ${FACTION[id]?.name ?? id}`).join('; ');
};
/** Row 33: a captive or thrall breaks out and its escape card goes on the board (D-1127's threat card: caught, it is back). */
const escapeRow: Row = (s, e, g, b, c) => {
  const m = whoOf(s, e, g, b, c)[0];
  if (!m || !(m.captive || m.thrall)) return NOT('nobody held to escape');
  if (s.quest.board.some(q => q.threat?.kind === 'escape' && q.threat.unit === m.id)) return NOT(`${nameOf(m)}'s escape card is already up`);
  const due = s.week + P.threats.escapeWeeks - 1, q = makeThreatQuest(s, { kind: 'escape', due, unit: m.id, name: m.name });
  const place = questLocation(q).name.replace(/^The /, 'the ');
  Object.assign(q, { title: `${EVENT_BY_ID[ESCAPE]!.title}: ${m.name}`, hook: `${m.name} broke out and is hiding at ${place}. Catch them by ${dateShort(s, due)}, or they are gone for good.` });
  s.quest.board.push(q);
  breakOut(s, m.id);
  return `${m.name} broke out: the card "${q.title}" is on the board`;
};
/** Row 34: a captive's Obedience XP (a thrall has none, D-1244). */
const obedienceRow: Row = (s, e, g, b, c, ev) => {
  const us = whoOf(s, e, g, b, c), xp = Math.round(amount(s, g, g.xp9, wp => wp * P.base.wpToGold));
  if (!us.length) return NOT('nobody bound');
  return us.map(m => {
    // D-1103 point 1547 (Claude's recommendation, the designer asked 2026-12-14): a thrall holds no Obedience, so its event gives Terror: a
    // moodlet, its points by the star the way the 1★ Terror events' 2-3 are (2.5 x the star's value over 1★'s: 2★ 5, 3★ 10, 4★ 21), 2 weeks
    if (m.thrall && !m.captive) {
      const pts = Math.sign(xp || 1) * Math.round(2.5 * starShare(e.star) / starShare(1));
      giveMoodlet(m, e.title, s.week, pts, 2);
      return `${nameOf(m)}: Terror ${pts > 0 ? '+' : '−'}${Math.abs(pts)} points, 2 weeks`;
    }
    const sk = m.captive ? skillStateOf(m, OBEDIENCE) : undefined;
    if (!sk) return `${nameOf(m)}: no Obedience (not a captive), not applied`;
    if (xp >= 0) gainSkillXp(m, OBEDIENCE, xp, ev, 'pit'); else sk.xp = Math.max(0, sk.xp + xp);
    return `${nameOf(m)}: Obedience ${xp >= 0 ? '+' : '−'}${Math.abs(xp)} XP`;
  }).join('; ');
};
/** Rows 36 and 37: a moodlet (its points the list's Morale or Terror, its kind the event's title, so the same event again refreshes it). */
const moodRow: Row = (s, e, g, b, c) => {
  const us = whoOf(s, e, g, b, c), pts = g.row === 36 ? g.morale ?? 0 : g.terror ?? 0, weeks = g.weeks ?? 1;
  if (!us.length) return NOT('nobody to feel it');
  for (const m of us) giveMoodlet(m, e.title, s.week, pts, weeks);
  const thralls = us.filter(m => m.thrall || m.captive).length;
  const who = us.length > 2 ? units(us.length) : us.map(nameOf).join(' and ');
  return `${who}: ${e.title} (${pts > 0 ? '+' : '−'}${Math.abs(pts)} ${g.row === 36 ? 'Morale' : 'Terror'} points, ${weeks === 1 ? '1 week' : `${weeks} weeks`})${thralls ? ` (not felt yet by ${thralls} thrall${thralls === 1 ? '' : 's'}: setMorale reads the mercs' moodlets only)` : ''}`;
};
/** Row 38: a relation step. The pair's opinion is moved into the target status's band by an opinion moodlet (it fades as every one does,
 *  relations/index.ts), its status set and its notice posted; lovers to engaged sets the wedding as the couples' week does. */
const BAND: Record<string, [number, number]> = { Friend: [1, 25], 'Good friend': [2, 50], 'Best friend': [3, 80], Rival: [-1, -30], Nemesis: [-2, -70], neutral: [0, 0], 'good terms': [0, 8], 'bad terms': [0, -8] };
const UP_NOTICE: Record<string, string> = { '1': 'friend', '2': 'goodFriend', '3': 'bestFriend', '-1': 'rival', '-2': 'nemesis' };
const relRow: Row = (s, e, g, b) => {
  const A = unitById(s, b.A), B = unitById(s, b.B);
  if (!A || !B) return NOT('no pair bound');
  const R = rel(s), key = pairKey(A.id, B.id), p = (R.pairs[key] ??= { a: A.id < B.id ? A.id : B.id, b: A.id < B.id ? B.id : A.id, ops: [], status: 0 });
  if (g.to === 'engaged') {
    if (p.romance !== 'lovers') return NOT(`${nameOf(A)} and ${nameOf(B)} are not lovers`);
    Object.assign(p, { romance: 'engaged', wedding: s.week + P.relations.engage.wedding });
    delete p.high;
    postRelationshipNotice(s, 'engaged', [A.id, B.id], `the wedding in week ${p.wedding}`);
    return `${nameOf(A)} and ${nameOf(B)} are engaged (the wedding in week ${p.wedding})`;
  }
  const band = BAND[g.to ?? ''];
  if (!band) return NOT(`a step to ${g.to}`);
  const [rank, target] = band, now = opinion(s, A, B), delta = target - now;
  if ((g.step ?? 1) > 0 ? delta <= EPS : delta >= -EPS) return `${nameOf(A)} and ${nameOf(B)}: already ${g.to} or past it`;
  p.ops.push([s.week, Math.round(delta * 100) / 100]);
  const was = p.status;
  if (!(p.romance && ['lovers', 'engaged', 'married'].includes(p.romance))) p.status = rank;
  if (p.status !== was) {
    // as relationsWeek posts them: a tie lost (Drifted apart, Buried the hatchet), a step up or deeper (its notice); a step back within a tie is silent
    const ns = p.status, k = was > 0 && ns <= 0 ? 'drifted' : was < 0 && ns >= 0 ? 'hatchet' : null, up = (ns > 0 && ns > was) || (ns < 0 && ns < was) ? UP_NOTICE[String(ns)] : null;
    if (k) postRelationshipNotice(s, k, [A.id, B.id], e.title);
    if (up) postRelationshipNotice(s, up, [A.id, B.id], e.title);
  }
  return `${nameOf(A)} and ${nameOf(B)}: ${g.to} (opinion ${Math.round(now)} → ${Math.round(opinion(s, A, B))})`;
};

const ROWS: Record<number, Row> = {
  1: goodsRow, 31: goodsRow, 2: goldRow, 32: goldRow, 3: outputRow, 4: effRow, 9: useRow, 5: workRow, 6: workRow, 7: freeRow, 8: drainRow, 10: questRow, 11: questRow, 12: questRow,
  14: potionRow, 15: skillItemRow, 16: itemRow, 17: skillXpRow, 18: mercXpRow, 19: lessonRow, 20: ticketRow, 22: boxRow, 23: recruitRow, 24: favourRow,
  33: escapeRow, 34: obedienceRow, 36: moodRow, 37: moodRow, 38: relRow,
};
/** The rows the game has no door for yet: their words. */
export const ROWS_NOT_BUILT: Readonly<Record<number, string>> = {}; // point 1541: rows 4 and 9 built

/**
 * Apply every effect row of a fired event, in order, through the game's systems; returns the report lines it wrote, one a row
 * ("<title>: <what it did>"). A row the game has no door for yet, or one that finds nothing to act on, gives a "not applied" line.
 */
/** D-1103 point 1549: the rows whose whole effect the prepared week carries (week/prep.ts: the events' conditions, the board, the tickets
 *  and their hidden units): applied when the event is dealt, maybe on the prepared copy. Every other row (gold, a unit's XP, moodlets,
 *  items, favour, a unit's escape) changes what the copy drops, so it is applied on the real state when the week opens. */
export const DEAL_ROWS: ReadonlySet<number> = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 23]);
export function applyGive(s: GameState, e: ListEvent, binding: Binding, ev: GameEvent[], phase: 'deal' | 'open' | 'all' = 'all'): string[] {
  const c = new ListCtx(s);
  return e.give.filter(g => phase === 'all' || DEAL_ROWS.has(g.row) === (phase === 'deal')).map(g => {
    const f = ROWS[g.row];
    const line = f ? f(s, e, g, binding, c, ev) : NOT(ROWS_NOT_BUILT[g.row] ?? `row ${g.row}`);
    return `${e.title}: ${line}`;
  });
}

/** The list's effect coverage: rows with a door and rows without, by row. */
export function giveCoverage(events: readonly ListEvent[] = LIST_EVENTS): { rows: number; applied: number; notBuilt: Record<number, number> } {
  let rows = 0, applied = 0;
  const notBuilt: Record<number, number> = {};
  for (const e of events) for (const g of e.give) { rows++; if (ROWS[g.row]) applied++; else notBuilt[g.row] = (notBuilt[g.row] ?? 0) + 1; }
  return { rows, applied, notBuilt };
}
