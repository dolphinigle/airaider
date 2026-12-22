// The quest player's translator (D-1116): one node's sim events into the stage's beats (StageBeat) and the player's own overlay steps,
// from the engine's facts only (D-0208, D-1103 point 12: no new mechanics). Pure (no DOM, no canvas): tests read it as data.
//   - the walk: the squad walks room to room (Quest.place's LOCATION, each node's `room`), the light shifting gently (point 289);
//   - a fight: the foes walk in, their battle cry, the boss's full-screen intro with the hoard behind it, then every action as one beat with
//     its per-target hits, outcomes and element, three tiers picked from the fight's own facts (point 183; E-0395's rule: the hit's share of
//     HP, crit, weak, a kill of the last foe or of an elite or the boss), statuses as pills (point 187), coins from the fallen (point 154);
//   - a check: the curio with its gold aura, the check panel (face, skill, level against the quest's, the odds, the stake before the roll),
//     the work beat, the outcome on the prop (point 14), the prize popping from the curio into the bag or struck out (E-0394);
//   - the treasure: the fallen fade, the hoard comes forward and opens (point 178), its loot into the bag.
//   - battle items (D-1119): each one's moment on its carrier as it acts: the stage's look, its icon and name popped big, its sound, a log line.
import type { Drop, FightHit, Foe, GameEvent, GameState, Merc, Quest, QuestNode } from '../../engine/types';
import { BATTLE_ITEM, BATTLE_ITEMS, ENEMY_TYPES, ELITE_TEXT, itemGlyph, typeLabel, type BattleItemDef, type Location, type PrizeHold } from '../../engine/data';
import { P, atHome, dropWords, effLevel, hazardOf, hazardText, itemLabel, itemMoment, modChips, questLocation, questMaxHp, ruleOf } from '../../engine/index';
import { abilityOf } from '../../engine/fight';
import { RARITY_COLOR, wordOf } from '../../engine/loot/table';
import { curioSound, lowBy } from '../audio/labels';
import { foeArchSheet, foeBossImage, mercSheetOf, weaponGlowOf } from '../stage/assets';
import type { ActorSpec, RoomSpec, StageBeat } from '../stage/stage';
import { holdRoomSpecs } from '../hold/art';
import type { SheetRef } from '../stage/actor';
import type { Outcome, Tier } from '../stage/beat';
import type { WorkMaterial } from '../stage/fx';
import { LOOT_SOUND, type SoundName } from '../stage/sound';

/** D-1103 point 954, the designer: "when mercs say something in quests pls add their 'grunts' to it", "the sound effects": a quest line's
 *  face sound (voice.ts): setting out plain, before a node serious, after it pleased. */
const SAY_VOICE: Record<'intro' | 'before' | 'after', string> = { intro: 'base', before: 'angry', after: 'happy' };
import { KIND_ICON, foeCasts, goodIcon, goodImg, squadUnit } from '../look';

/** A piece of loot as the bag and the loot show draw it: its words, its icon, its rarity colour (RARITY_COLOR), its tier. */
export interface LootPiece { label: string; icon: string; good?: string; rc: string; tier: number; gold?: number } // good: a goods drop's good (drawn as its picture, D-1103 point 632)
/** The check panel (point 13): who tries, the skill, the level against the quest's (the difficulty), the odds, the stake, the needle's landing. */
export interface CheckView {
  unit: string; name: string; skill: string; level: number; vs: number; chance: number; pass: boolean;
  place: string; stake: string; prize: LootPiece | null; hazard: string | null; land: number;
  /** D-1119: the Map the checker carries (its level above already counts it): its glyph, name and the level it adds. */
  map?: { icon: string; name: string; pct: number };
}
/** The boss's full-screen intro (point 184): its picture, name, ability and every mod with its effect. */
export interface BossView { id: string; name: string; type: string; img: string; ability: string; rule: string; mods: { name: string; text: string }[] }
/** Where loot pops from: the fallen (their chests) or the room's curio. */
export type LootFrom = { kind: 'actors'; ids: string[] } | { kind: 'curio'; curio?: string };

/** The player's own steps between the stage's beats (DOM overlays, sound, the log). */
export type UiStep =
  | { t: 'at'; node: number }                                        // the path bar's current stop
  | { t: 'log'; text: string; cls?: 'good' | 'bad' | 'ai' }          // one log line (the text UI's line, D-1114)
  | { t: 'check'; view: CheckView | null }                           // the check panel opens (null: it closes)
  | { t: 'boss'; view: BossView }                                    // the boss's full-screen intro
  | { t: 'gate'; label: string }                                     // a click before a fight or a claim, unless Auto (point 182)
  | { t: 'loot'; from: LootFrom; pieces: LootPiece[] }               // pops from its source, flies into the bag (point 177)
  | { t: 'lose'; piece: LootPiece }                                  // a lost prize, struck out in the bag and on the path (E-0394)
  | { t: 'pop'; actor: string; text: string; tone: 'heal' | 'bad' | 'ward' | 'word' | 'xp' } // a number or a word over a unit
  | { t: 'item'; actor: string; icon: string; name: string; note: string } // D-1119: a battle item takes effect: its icon, name and what it did, big over its carrier
  | { t: 'cutin'; actor: string; move: string; el: string }          // a big moment's fast cut-in (point 183)
  | { t: 'sound'; name: SoundName; volume?: number; rate?: number }
  | { t: 'cry'; seed: string; sex: string; voice?: 'hurt' }          // a man or woman among the foes: the shout as the fight opens, or a fall
  | { t: 'fight'; on: boolean }                                      // a fight opens or closes
  | { t: 'victory' }
  | { t: 'end'; result: string };                                    // the quest is over
export type QItem = { stage: StageBeat } | { ui: UiStep };

/** What the stage shows between nodes: the room on stage, the hoard's curio, the downed mercs lying there, a squad buff's look. */
export interface StageMemo { room: string | null; hoard: string | null; down: Set<string>; buff: boolean; foes: string[]; rewards?: boolean } // rewards: the end's curios stand (point 1220)
export const newMemo = (): StageMemo => ({ room: null, hoard: null, down: new Set(), buff: false, foes: [] });

export interface NodePlan { items: QItem[]; words: Record<string, string> }

// ------------------------------------------------------------------ small reads

const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** The light shifts gently room to room (point 289): half an hour a node from the quest's start hour. */
export const HOUR_STEP = 0.5;
export const nodeHour = (q: Pick<Quest, 'place'>, idx: number): number => ((q.place?.hour ?? 12) + idx * HOUR_STEP) % 24;

/** A node's room: its own (D-1114), else the LOCATION's first room that hosts its kind (a hand-built node); a raid fought at home (D-1103
 *  point 887), the hold's building it plays in ('' with none: the stage shows the hold's open slot, hold/art.ts holdRoomSpec). */
export function nodeRoom(q: Quest, i: number): string {
  const n = q.nodes[i]!, loc = questLocation(q);
  if (atHome(q)) return n.room ?? '';
  if (n.room && loc.rooms.some(r => r.slug === n.room)) return n.room;
  const host = n.kind === 'check' ? 'curio' : n.kind === 'treasure' || (n.kind === 'fight' && n.boss) ? 'boss' : 'fight';
  return (loc.rooms.find(r => r.hosts.includes(host)) ?? loc.rooms[0]!).slug;
}
/** A check node's curio: its own, else a curio of the LOCATION that fits its room. */
export function nodeCurio(q: Quest, i: number): string {
  const n = q.nodes[i]!, loc = questLocation(q);
  if (n.kind === 'check' && n.curio && loc.curios.some(c => c.slug === n.curio)) return n.curio;
  const room = loc.rooms.find(r => r.slug === nodeRoom(q, i));
  return (loc.curios.find(c => room?.curioTypes.includes(c.type)) ?? loc.curios[0]!).slug;
}
/**
 * The boss's hoard (point 178): a curio of the LOCATION that holds gold or a lootbox, one that fits the boss room first, picked by the
 * quest's id (the LOCATIONs have no hoard picture of their own; Claude's, D-1116).
 */
export function hoardOf(q: Quest): string {
  const loc = questLocation(q), bi = q.nodes.findIndex(n => n.kind === 'treasure' || (n.kind === 'fight' && n.boss));
  const room = bi >= 0 ? loc.rooms.find(r => r.slug === nodeRoom(q, bi)) : undefined;
  // D-1103 point 757 ("the end of quest curio should ONLy show more than one if there are more than one type of reward"): a treasure of one
  // kind of reward has one curio, the hoard, picked among those that hold that kind; else one that holds gold or a lootbox
  const tn = bi >= 0 ? q.nodes.slice(bi).find(n => n.kind === 'treasure') : undefined;
  const kinds = tn?.kind === 'treasure' ? [...new Set<PrizeHold>([...(tn.gold > 0 ? ['gold' as const] : []), ...tn.drops.map(holdOf)])] : [];
  const one = kinds.length === 1 ? loc.curios.filter(c => c.holds.includes(kinds[0]!)) : [];
  const holds = one.length ? one : loc.curios.filter(c => c.holds.includes('gold') || c.holds.includes('lootbox'));
  const fit = holds.filter(c => room?.curioTypes.includes(c.type));
  const pool = fit.length ? fit : holds.length ? holds : loc.curios;
  return pool[hash(`${q.id}:hoard`) % pool.length]!.slug;
}
/** A drop's kind as a curio holds it (D-1103 point 742): a ticket by its kind, a lootbox, goods, an item. */
export const holdOf = (d: Drop): PrizeHold => d.kind === 'ticket' ? d.ticket.kind : d.kind === 'box' ? 'lootbox' : d.kind;
/** D-1103 points 742, 1220: the end's curios as stage beats, each at its place and full size (the hoard first, then one a kind of reward). */
const rewardSetup = (q: Quest): StageBeat[] => rewardCurios(q).at.map((c, i) => ({ t: 'curio' as const, curio: c.curio, x: c.x, scale: c.scale, ...(i ? { add: true } : {}) }));
/** Where the end's curios stand (x, scale), the hoard first: spread over the right of the room, smaller as they grow in number. */
const REWARD_AT = (n: number): { x: number; scale: number }[] => {
  const xs = n <= 1 ? [0.72] : n === 2 ? [0.64, 0.84] : n === 3 ? [0.6, 0.75, 0.9] : Array.from({ length: n }, (_, i) => 0.55 + (0.39 * i) / (n - 1));
  const scale = n <= 2 ? 1 : n === 3 ? 0.85 : n === 4 ? 0.75 : 0.65;
  return xs.map(x => ({ x, scale }));
};
/**
 * D-1103 point 742 (the designer: "when a quest node awards a recruit or otheriwse extra stuffs at the end, it should pick a curio that
 * matches it. if there are multiple rewards, have multiple curios"; display only): the quest's end shows one curio a kind of reward. The
 * hoard (the boss's, point 178) keeps what it holds (gold, a lootbox, any other kind it holds); each other kind gets a curio of the
 * LOCATION that holds it (a cell's prisoner for a recruit or captive, a chest for a relic: the location data's holds), one that fits the
 * boss room first, picked by the quest's id. `of`: each kind's curio; `at`: every curio on stage, the hoard first, with its place.
 */
export function rewardCurios(q: Quest): { hoard: string; of: Map<PrizeHold, string>; at: { curio: string; x: number; scale: number }[] } {
  const loc = questLocation(q), hoard = hoardOf(q), ti = q.nodes.findIndex(n => n.kind === 'treasure'), node = q.nodes[ti];
  const of = new Map<PrizeHold, string>(), order = [hoard];
  if (node?.kind === 'treasure') {
    const room = loc.rooms.find(r => r.slug === nodeRoom(q, ti)), held = loc.curios.find(c => c.slug === hoard)?.holds ?? [];
    const kinds = [...new Set<PrizeHold>([...(node.gold > 0 ? ['gold' as const] : []), ...node.drops.map(holdOf)])];
    for (const k of kinds) {
      if (held.includes(k)) { of.set(k, hoard); continue; }
      const can = loc.curios.filter(c => c.holds.includes(k) && !order.includes(c.slug)), fit = can.filter(c => room?.curioTypes.includes(c.type));
      const pool = fit.length ? fit : can;
      if (!pool.length) { of.set(k, hoard); continue; }
      const slug = pool[hash(`${q.id}:reward:${k}`) % pool.length]!.slug;
      of.set(k, slug); order.push(slug);
    }
  }
  const at = REWARD_AT(order.length);
  return { hoard, of, at: order.map((curio, i) => ({ curio, ...at[i]! })) };
}
/** Everything a quest's stage loads ahead: its LOCATION, every room and curio of its nodes, the hoard, the squad's and foes' sheets; `hold`:
 *  a raid fought at home's rooms (the stage's setPlace `rooms`, D-1103 point 887), else none. */
export function questAssets(s: GameState): { location: Location; rooms: string[]; curios: string[]; hoard: string; mercs: SheetRef[]; foe: string; hold: Record<string, RoomSpec> } {
  const run = s.quest.run!, q = run.quest;
  const rooms = [...new Set(q.nodes.map((_, i) => nodeRoom(q, i)))], hoard = hoardOf(q), ends = rewardCurios(q).at.map(x => x.curio);
  const curios = [...new Set([...q.nodes.flatMap((n, i) => (n.kind === 'check' ? [nodeCurio(q, i)] : [])), hoard, ...ends])];
  return { location: questLocation(q), rooms, curios, hoard, hold: holdRoomSpecs(s, q), mercs: run.squad.flatMap(id => { const m = mercOf(s, id), sh = m && mercSheetOf(m); return sh ? [sh] : []; }), foe: q.foeType };
}

const mercOf = (s: GameState, id: string): Merc | undefined => squadUnit(s, id); // point 1247: a thrall in the squad too
const round = (n: number): number => Math.round(n);
const shown = (n: number): number | undefined => (Math.round(n) >= 1 ? Math.round(n) : undefined);

/** A loot piece from a drop (its words, icon and rarity) or from gold. */
export function pieceOf(d: Drop): LootPiece {
  const rc = RARITY_COLOR[d.tier] ?? 'grey';
  const icon = d.kind === 'goods' ? goodIcon(d.good) : d.kind === 'ticket' ? KIND_ICON[d.ticket.kind] ?? '❔' : d.kind === 'box' ? '🎁' : '🧪';
  const label = d.kind === 'item' ? itemLabel(d.item) : dropWords(d);
  return { label, icon, ...(d.kind === 'goods' ? { good: d.good } : {}), rc, tier: d.tier };
}
/** A piece's icon as HTML for the hand-built loot flights: a good's picture (its emoji if the file is missing), else the glyph. */
export const pieceHtml = (p: LootPiece): string => (p.good ? `<img class="gi" src="${goodImg(p.good)}" alt="" draggable="false" onerror="this.replaceWith('${p.icon}')">` : p.icon);
export const goldPiece = (n: number): LootPiece => ({ label: `${n} gold`, icon: '🪙', rc: 'gold', tier: 0, gold: n });
/** The chime a piece lands with (E-0405 loot-*, coins-*): by its rarity word (wordOf), coins by the pile. */
export const chimeOf = (p: LootPiece): SoundName =>
  p.gold != null ? (p.gold >= 100 ? 'coins-pile' : 'coins-few') : LOOT_SOUND[wordOf(p.tier)]!;

/** The work beat's impact by the skill worked (the stage's work materials, E-0399); a person is talked round, no impact. */
const IMPACT: Record<string, WorkMaterial> = {
  Melee: 'rock', Athletics: 'rock', Mining: 'rock', Intimidation: 'rock',
  Smithing: 'anvil', Roguery: 'anvil', Crafting: 'anvil',
  Alchemy: 'steam', Cooking: 'steam',
  Lore: 'paper', Magic: 'paper', Spirit: 'paper', Artistry: 'paper', Negotiation: 'paper', Leadership: 'paper', Doctor: 'paper',
};
export const impactOf = (skill: string, person: boolean): WorkMaterial | 'none' => (person ? 'none' : IMPACT[skill] ?? 'wood');

/** One hit's outcome on the stage, from its tags (sim.ts): crit first, then the matchup, a block or ward, a resist, Ethereal. */
export function outcomeOf(h: FightHit): Outcome {
  const has = (p: string): boolean => h.tags.some(t => t.startsWith(p));
  if (h.dodged) return 'miss';
  if (h.crit || h.tags.includes('crit')) return 'crit';
  if (has('weak to')) return 'weak';
  if (has('immune')) return 'immune';
  if (h.amount < 1 && (has('block') || has('ward'))) return 'blocked';
  if (has('resists')) return 'resist';
  if (has('ethereal')) return 'ethereal';
  return 'normal';
}
/** The rule a hit's tags name, as one word over the target (the medium tier's word, point 183), when no outcome badge already says it. */
export function ruleWord(hs: FightHit[], counter: boolean): string | undefined {
  const any = (p: string): boolean => hs.some(h => h.tags.some(t => t.startsWith(p)));
  if (any('broken skin')) return 'Broken skin!';
  if (any('skin')) return 'Skin';
  if (any('ward') || any('block')) return 'Ward';
  if (hs.some(h => h.tags.includes('cleave'))) return 'Cleave';
  if (counter) return 'Counter';
  if (any('Executioner')) return 'Executioner';
  if (any('countered')) return 'Countered';
  if (any('marked')) return 'Marked';
  return undefined;
}
/**
 * A hit's tier, 1 small, 2 medium, 3 big (E-0395's rule from the fight's own facts, approved with the mock): a kill of the fight's last foe
 * or of an elite or the boss, a hit of 30% of max HP or more, or a crit on a weakness is big; a crit, a weakness, a kill, a hit of 15%
 * or more, a boss's blow or a rule firing is medium; the rest small.
 */
export function tierOf(h: FightHit, max: number, big: boolean, last: boolean, bossHit: boolean, word: boolean): 1 | 2 | 3 {
  const share = h.amount / Math.max(1, max), crit = outcomeOf(h) === 'crit', weak = h.tags.some(t => t.startsWith('weak to'));
  if (h.down && (last || big)) return 3;
  if (share >= 0.3 || (crit && weak)) return 3;
  if (crit || weak || h.down || share >= 0.15 || bossHit || word) return 2;
  return 1;
}
const TIER: Record<1 | 2 | 3, Tier> = { 1: 'small', 2: 'medium', 3: 'big' };
/** A big merc moment's cut-in at most every this many fight seconds (E-0395's spacing). */
export const CUTIN_EVERY = 2.5;

/** The boss intro's data from its Foe (point 184): name, ability and its rule, every quest mod with its effect, its own mods, the elite mod. */
export function bossView(q: Quest, f: Foe): BossView {
  const ab = abilityOf(f.ability);
  const own = [...(f.mods ?? []).map(m => ({ name: m, text: '' })), ...(f.starred ?? []).map(x => ({ name: `${x.mod} ${'★'.repeat(Math.max(1, Math.floor(x.star)))}`, text: '' }))];
  const card = modChips(q).map(c => ({ name: c.mod, text: c.text }));
  const elite = q.elite ? [{ name: q.elite, text: ELITE_TEXT[q.elite] }] : [];
  return { id: f.id, name: q.bossName || f.name, type: q.foeType, img: foeBossImage(q.foeType, f.arch), ability: ab.name, rule: ab.rule, mods: [...card, ...elite, ...own] };
}

/** The squad's look on stage: each merc's sheet, HP, an enchanted attack's item glow (its converted element). */
function squadSpecs(s: GameState, ids: string[]): ActorSpec[] {
  const run = s.quest.run!;
  return ids.flatMap((id, i): ActorSpec[] => {
    const m = mercOf(s, id), sheet = m && mercSheetOf(m); if (!m || !sheet) return [];
    const glow = weaponGlowOf(m);
    return [{ id, side: 'squad', sheet, slot: i, hp: round(run.hp[id] ?? 1), max: questMaxHp(m, run.items?.[id]), ...(glow ? { status: { glow } } : {}) }];
  });
}
/** Foe slots, squeezed so a long line stays inside the stage (the stage's slots run 0.13 of the width apart from 0.62). */
export const foeSlot = (j: number, n: number): number => (n <= 3 ? j : (j * 2.3) / (n - 1));

// ------------------------------------------------------------------ battle items (D-1119)

/** How an item's moment looks on the stage and sounds: a heal sparkle, a rise, a buff flash, a ward ring, a bomb's sparks. */
export type ItemLook = 'heal' | 'rise' | 'buff' | 'ward' | 'bomb';
const ITEM_SOUND: Record<ItemLook, SoundName> = { heal: 'heal', rise: 'buff', buff: 'buff', ward: 'ward', bomb: 'bomb' };
const pc = (x: number): number => Math.round(x * 100);
/** A passive item's few words on its pop (what it does all fight), from its rule's numbers (P.items). */
export function passiveNote(d: BattleItemDef): string {
  const I = P.items;
  switch (d.effect) {
    case 'whetstone': return `+${pc(I.whetstone)}% damage`;
    case 'jack': return `+${pc(I.jack)}% max HP`;
    case 'counter': return `no ${d.mod}, +${pc(I.t3Gain)}% damage`;
    case 'ward': return `−${pc(1 - I.ward)}% ${typeLabel(d.type!)} damage`;
    case 'soften': return `${d.elite} softened, +${pc(I.t4Gain)}% damage`;
    default: return d.name;
  }
}
/** A ward scroll's hit tag on a merc (sim.ts hurtMerc: the touched element's factor, "Fire ×0.8"). */
const wardTag = (d: BattleItemDef): string => `${typeLabel(d.type!)} ×`;

// ------------------------------------------------------------------ one node

export interface NodeCtx {
  before: GameState;       // the state before the node played (its run.at is the node)
  after: GameState;        // the state after it
  events: GameEvent[];     // what the engine said while it played
  foes: Foe[] | null;      // a fight's line as dealt (nextFight before the step)
  memo: StageMemo;         // what the stage shows, carried node to node (mutated)
}

export function planNode({ before, after, events, foes, memo }: NodeCtx): NodePlan {
  const run = before.quest.run!, q = run.quest, idx = run.at, node: QuestNode | undefined = q.nodes[idx];
  const items: QItem[] = [], words: Record<string, string> = {};
  const S = (b: StageBeat): void => { items.push({ stage: b }); };
  const U = (u: UiStep): void => { items.push({ ui: u }); };
  const log = (text: string, cls?: 'good' | 'bad' | 'ai'): void => { if (text && !/^Node \d+\/\d+:/.test(text)) U({ t: 'log', text, ...(cls ? { cls } : {}) }); };
  const squadIds = new Set(run.squad), isMerc = (id: string): boolean => squadIds.has(id);
  if (!node) { for (const e of events) if ('text' in e) log(e.text); return { items, words }; }
  U({ t: 'at', node: idx });
  const finalWin = node.kind === 'fight' && !q.nodes.slice(idx + 1).some(n => n.kind === 'fight') &&
    events.some(e => e.t === 'fightEnd' && e.outcome === 'win');
  const lastDown = finalWin ? [...events].reverse().find(e => e.t === 'down' && e.side === 'foe') : undefined;
  // D-1119: a battle item taking effect shows on its carrier: the stage's look, its icon and name popped big, its sound, a log line
  const pack = run.items ?? {}, nameOf = (id: string): string => mercOf(before, id)?.name ?? id;
  const showItem = (actor: string, id: string, look: ItemLook, note: string, line: string, el?: string): void => {
    const d = BATTLE_ITEM[id]; if (!d) return;
    S({ t: 'item', actor, look, ...(el ? { el } : {}) });
    log(line, 'good');
    U({ t: 'sound', name: ITEM_SOUND[look] });
    U({ t: 'item', actor, icon: itemGlyph(id), name: d.name, note });
  };
  const firstFight = node.kind === 'fight' && !(run.facts ?? []).some(f => f.kind === 'fight');
  const ward = Object.values(pack).map(i => BATTLE_ITEM[i]).find((d): d is BattleItemDef => d?.effect === 'ward' && q.mods.includes(d.mod!));
  let wardShown = false;

  // ---- the setting: the room, the squad, the curio or the foes
  const room = nodeRoom(q, idx);
  for (const id of memo.down) S({ t: 'status', actor: id, set: {}, hp: round(run.hp[id] ?? 1), dead: false }); // the downed stand again at 1 HP (D-0305)
  memo.down.clear();
  // D-1103 point 306: the room's foes and curio are there first, standing; the squad walks in to them (never the foes walking in).
  const setup: StageBeat[] = [];
  const lineFoes = foes ?? [];
  const boss = node.kind === 'fight' && node.boss ? lineFoes.find(f => f.boss) : undefined;
  if (node.kind === 'fight') {
    // the hoard behind the boss (point 178); D-1103 point 1220 (the designer: "for final quest room, dont make the curios "zoom in" after the
    // fight, it was weird. just make them full sized from start positioned behind the enemies"): every reward curio stands at its own place
    // and size from the start, behind the foes, and nothing moves after the fight
    if (node.boss) { memo.hoard = hoardOf(q); setup.push(...rewardSetup(q)); memo.rewards = true; }
    if (lineFoes.length) setup.push({ t: 'spawn', enter: 'stand', actors: lineFoes.map((f, j): ActorSpec => ({
      id: f.id, side: 'foe', sheet: foeArchSheet(q.foeType, f.arch, '', f.boss ? 'boss' : f.ver), slot: foeSlot(j, lineFoes.length), hp: round(f.hp), max: round(f.maxHp), boss: f.boss,
      ...(f.ver === 'elite' ? { status: { aura: 'elite' as const } } : {}),
    })) });
  } else if (node.kind === 'check') setup.push({ t: 'curio', curio: nodeCurio(q, idx) });
  if (memo.room == null) {
    S({ t: 'room', room });
    for (const b of setup) S(b);
    S({ t: 'spawn', actors: squadSpecs(before, run.squad), enter: 'walk' });
  } else if (memo.room !== room) {
    S({ t: 'walk', room, setup });
    memo.foes = [];
  } else for (const b of setup) S(b);
  if (idx > 0) S({ t: 'hour', hour: nodeHour(q, idx), ms: 2500 });
  memo.room = room;
  const speeches = events.filter((e): e is Extract<GameEvent, { t: 'speech' }> => e.t === 'speech');
  const say = (e: Extract<GameEvent, { t: 'speech' }>): void => { if (isMerc(e.unit)) S({ t: 'say', actor: e.unit, text: e.line, ms: 2400, wait: true, voice: SAY_VOICE[e.moment] }); log(e.text, 'ai'); };
  for (const e of speeches) if (e.moment === 'intro') say(e); // D-1075: as the squad sets out

  if (node.kind === 'fight') {
    if (lineFoes.length) {
      memo.foes = lineFoes.map(f => f.id);
      // the foes' battle cry as the fight opens (point 187), in the voice of the boss or the first of them (E-0616)
      const f = boss ?? lineFoes[0]!, sheet = foeArchSheet(q.foeType, f.arch, '', f.boss ? 'boss' : f.ver), v = sheet.sound?.voice;
      if (v === 'man' || v === 'woman') U({ t: 'cry', seed: `${sheet.base}:${f.id}`, sex: v });
      else U(v ? { t: 'sound', name: `voice-${v}-cry`, rate: lowBy(sheet.cm) } : { t: 'sound', name: ENEMY_TYPES.find(t => t.name === q.foeType)?.people ? 'cry-man' : 'cry-monster' });
    }
    if (boss) U({ t: 'boss', view: bossView(q, boss) });
    const buff = run.buff ?? 1; // D-1114: a Strengthen passed or a Weaken failed rides on this fight
    if (buff !== 1) { for (const id of run.squad) S({ t: 'status', actor: id, set: buff > 1 ? { aura: 'str' } : { weak: true } }); memo.buff = true; }
  } else if (node.kind === 'treasure') {
    // the fallen fade, the hoard comes forward and opens (point 178)
    if (memo.foes.length) S({ t: 'remove', ids: memo.foes, fade: 700 });
    memo.foes = [];
    memo.hoard ??= hoardOf(q);
    if (!memo.rewards) { for (const b of rewardSetup(q)) S(b); memo.rewards = true; } // point 1220: already standing after the boss; else now, at their size
  }
  for (const e of speeches) if (e.moment === 'before') say(e);

  // ---- the node's own events
  const fight = { max: {} as Record<string, number>, cd: {} as Record<string, number>, ability: {} as Record<string, string | undefined>, dead: new Set<string>(), lastCut: -99, lastFoe: '' };
  const big = new Set(lineFoes.filter(f => f.boss || f.ver === 'elite').map(f => f.id));
  const foeById = new Map(lineFoes.map(f => [f.id, f]));
  const downs = events.filter(e => e.t === 'down' && e.side === 'foe'); fight.lastFoe = downs.length ? (downs.at(-1) as { unit: string }).unit : '';
  // statuses held for their time on the fight clock: [unit, state] -> the fight second they clear
  const until = new Map<string, number>();
  const expire = (at: number): void => {
    for (const [k, t] of [...until]) {
      if (t > at) continue;
      until.delete(k);
      const [unit, st] = k.split('|') as [string, 'weak' | 'mark' | 'stun' | 'dot'];
      if (fight.dead.has(unit)) continue;
      S({ t: 'status', actor: unit, set: st === 'dot' ? { dot: null } : { [st]: false } });
    }
  };
  const hold = (unit: string, st: string, t: number): void => { const k = `${unit}|${st}`; until.set(k, Math.max(until.get(k) ?? 0, t)); };
  const fallen: string[] = [];
  let gated = false, opened = false;
  const claim = (): void => { if (!gated) { U({ t: 'gate', label: 'Claim ▸' }); gated = true; } };
  const treasure: { p: LootPiece; hold: PrizeHold }[] = [];
  const ends = node.kind === 'treasure' ? rewardCurios(q) : null;

  for (const [i, e] of events.entries()) {
    if ('at' in e && typeof e.at === 'number' && node.kind === 'fight') expire(e.at);
    switch (e.t) {
      case 'node': case 'speech': case 'depart': case 'board': break;
      case 'fightStart': {
        for (const u of e.units) { fight.max[u.id] = u.maxHp; fight.cd[u.id] = u.cooldown; fight.ability[u.id] = u.side === 'merc' ? u.ability : foeById.get(u.id)?.ability; if (u.hp <= 0) fight.dead.add(u.id); }
        // D-1103 point 787: each unit's attack bar under its HP, filling to its first action on the fight clock
        S({ t: 'time', at: 0, reset: true });
        for (const u of e.units) if (u.hp > 0) S({ t: 'status', actor: u.id, set: {}, ready: u.first, cd: u.cooldown });
        if (!gated) { U({ t: 'gate', label: node.kind === 'fight' && node.boss ? 'Face the boss ▸' : 'Fight ▸' }); gated = true; }
        U({ t: 'fight', on: true });
        log(e.text);
        // D-1119: at the quest's first fight each item that works all fight on its own flashes once over its carrier
        if (firstFight) for (const u of e.units) {
          const d = u.passive ? BATTLE_ITEM[u.passive] : undefined;
          if (!d || u.hp <= 0) continue;
          showItem(u.id, d.id, d.effect === 'ward' ? 'ward' : 'buff', passiveNote(d), itemMoment(d.id, u.name));
          S({ t: 'wait', ms: 450 });
        }
        break;
      }
      case 'act': {
        // D-1119: a bomb's opening throw (no hits: every skin breaks) is the item's moment on its carrier, downed or not
        if (e.kind === 'item' && !e.hits.length) {
          const d = BATTLE_ITEM[pack[e.unit] ?? '']?.effect === 'bomb' ? BATTLE_ITEM[pack[e.unit]!]! : BATTLE_ITEMS.find(x => x.name === e.move);
          if (d) showItem(e.unit, d.id, 'bomb', 'every skin breaks', itemMoment(d.id, nameOf(e.unit)), e.type ?? undefined);
          log(e.text);
          break;
        }
        if (fight.dead.has(e.unit)) break;
        S({ t: 'time', at: e.at }); // D-1103 point 787: the clock reaches this action, so its bar is full as it acts
        const counter = e.kind === 'counter', merc = e.side === 'merc';
        const hits = e.hits.filter(h => h.to !== e.unit && !h.tags.includes('thorns') && !fight.dead.has(h.to));
        const thorns = e.hits.filter(h => h.to === e.unit || h.tags.includes('thorns'));
        const key = `${idx}:${i}`, word = ruleWord(hits, counter);
        if (hits.length) {
          const rule = ruleOf(fight.ability[e.unit]), fmods = foeById.get(e.unit)?.mods ?? [];
          const dot = hits.some(h => h.tags.includes('DoT'));
          const applies = dot ? 'dot' : rule.fx === 'weak' || fmods.includes('Weakening') ? 'weaken' : rule.fx === 'mark' ? 'mark' : rule.fx === 'knock' || fmods.includes('Stunning') ? 'stun' : 'none';
          const bossHit = !merc && big.has(e.unit) && !!foeById.get(e.unit)?.boss;
          const t = Math.max(...hits.map(h => tierOf(h, fight.max[h.to] ?? 1, big.has(h.to), h.to === fight.lastFoe, bossHit, !!word))) as 1 | 2 | 3;
          if (word) words[key] = word;
          if (t === 3 && merc && e.at - fight.lastCut >= CUTIN_EVERY) { fight.lastCut = e.at; U({ t: 'cutin', actor: e.unit, move: e.move, el: e.type ?? 'Physical' }); }
          const cast = merc ? e.cls === 'Magic' || e.cls === 'Spirit' : foeCasts(foeById.get(e.unit) ?? {});
          const weight = t === 3 || rule.speed === 'slow' ? 'heavy' : rule.speed === 'quick' ? 'light' : 'normal';
          S({ t: 'attack', actor: e.unit, key, el: e.type ?? 'Physical', kind: cast ? 'cast' : 'attack', weight, tier: TIER[t], applies, ability: counter ? 'Counter' : e.move,
            hits: hits.map(h => ({ target: h.to, ...(shown(h.amount) != null ? { dmg: shown(h.amount) } : {}), hp: round(h.hp), kill: !!h.down, outcome: outcomeOf(h) })) });
          // the states the action leaves, held on the fight clock: a DoT for its seconds, Weak and Mark for the user's cooldown, a knock until the bar's new time
          const touched = rule.fxAll ? hits : hits.slice(0, 1);
          for (const h of hits) if (!h.down && applies === 'dot' && h.tags.includes('DoT')) hold(h.to, 'dot', e.at + P.foes.dotSeconds);
          for (const h of touched) {
            if (h.down || applies === 'dot' || applies === 'none') continue;
            const st = applies === 'weaken' ? 'weak' : applies;
            const push = e.help.find(x => x.kind === 'push' && x.to === h.to) as { next: number } | undefined;
            hold(h.to, st, st === 'stun' ? push?.next ?? e.at + 1 : e.at + (fight.cd[e.unit] ?? 2));
          }
          for (const h of hits) if (h.down) { fight.dead.add(h.to); if (isMerc(h.to)) memo.down.add(h.to); else fallen.push(h.to); }
        }
        // D-1103 point 780: a hit a Block or Ward took spends the whole shield (sim.ts: the block goes to 0 on a hit)
        for (const h of hits) if (h.tags.some(t => t.startsWith('ward −') || t.startsWith('block −'))) S({ t: 'status', actor: h.to, set: {}, shield: 0 });
        // D-1119: the ward scroll's answer, named on the first foe hit it cuts in each fight
        if (ward && !merc && !wardShown) {
          const h = hits.find(x => isMerc(x.to) && x.tags.some(t => t.startsWith(wardTag(ward))));
          if (h) { wardShown = true; const by = Object.keys(pack).find(u => pack[u] === ward.id); showItem(h.to, ward.id, 'ward', passiveNote(ward), itemMoment(ward.id, by ? nameOf(by) : '')); }
        }
        for (const h of thorns) { if (shown(h.amount)) { S({ t: 'status', actor: e.unit, set: {}, hp: round(h.hp) }); U({ t: 'pop', actor: e.unit, text: `−${shown(h.amount)} Thorns`, tone: 'bad' }); } }
        if (e.kind !== 'counter') S({ t: 'status', actor: e.unit, set: {}, ready: e.next }); // the bar starts again to its next action
        for (const x of e.help) {
          if (x.kind === 'push' || x.kind === 'rally') S({ t: 'status', actor: x.to, set: {}, ready: x.next }); // a knock back or a rally moves its bar
          if (x.kind === 'heal') { S({ t: 'status', actor: x.to, set: {}, hp: round(x.hp) }); if (shown(x.amount)) U({ t: 'pop', actor: x.to, text: `+${shown(x.amount)}`, tone: 'heal' }); }
          else if (x.kind === 'ward' && shown(x.amount)) U({ t: 'pop', actor: x.to, text: `🛡 ${shown(x.amount)}`, tone: 'ward' });
          if (x.kind === 'ward') S({ t: 'status', actor: x.to, set: {}, shield: round(x.amount) }); // D-1103 point 780: the shield on its bar
        }
        if (!hits.length && e.help.some(x => x.kind === 'heal')) U({ t: 'sound', name: 'heal' });
        else if (!hits.length && e.help.some(x => x.kind === 'ward')) U({ t: 'sound', name: 'ward' });
        log(e.text);
        break;
      }
      case 'heal': {
        if (fight.dead.has(e.unit) && e.hp > 0) { fight.dead.delete(e.unit); memo.down.delete(e.unit); S({ t: 'status', actor: e.unit, set: {}, hp: round(e.hp), dead: false }); }
        else S({ t: 'status', actor: e.unit, set: {}, hp: round(e.hp) });
        const by = e.cause ? BATTLE_ITEM[e.cause] : undefined;
        // D-1119: the item's own pop carries a draught's heal
        if (by?.effect !== 'draught' && by?.effect !== 'salts' && shown(e.amount)) U({ t: 'pop', actor: e.unit, text: `+${shown(e.amount)}`, tone: 'heal' });
        log(e.text, 'good');
        if (by?.effect === 'draught') showItem(e.unit, by.id, 'heal', `+${round(e.amount)} HP`, itemMoment(by.id, nameOf(e.unit), { amount: round(e.amount) }));
        else if (by?.effect === 'salts') showItem(e.unit, by.id, 'rise', 'back up, no injury', itemMoment(by.id, nameOf(e.unit)));
        break;
      }
      case 'hurt': S({ t: 'status', actor: e.unit, set: {}, hp: round(e.hp) }); if (shown(e.amount)) U({ t: 'pop', actor: e.unit, text: `−${shown(e.amount)}`, tone: 'bad' }); log(e.text); break;
      case 'down': {
        if (e === lastDown) U({ t: 'victory' });
        if (!fight.dead.has(e.unit)) {
          fight.dead.add(e.unit);
          S({ t: 'status', actor: e.unit, set: { dot: null, stun: false, weak: false, mark: false }, hp: 0, dead: true });
          if (e.side === 'merc') { memo.down.add(e.unit); U({ t: 'sound', name: 'merc-downed' }); } else {
            // a fall outside a blow (poison, burning): the same voice and body as one under a blow (stage/beat.ts afterHold)
            fallen.push(e.unit);
            const f = lineFoes.find(x => x.id === e.unit), sh = f && foeArchSheet(q.foeType, f.arch, '', f.boss ? 'boss' : f.ver), v = sh?.sound?.voice;
            if (f?.boss || !v) U({ t: 'sound', name: f?.boss ? 'boss-death' : 'kill' });
            if (sh && (v === 'man' || v === 'woman')) U({ t: 'cry', seed: `${sh.base}:${e.unit}`, sex: v, voice: 'hurt' });
            else if (sh && v) U({ t: 'sound', name: `voice-${v}-hurt`, rate: lowBy(sh.cm) * 0.86 });
            if (sh?.sound) U({ t: 'sound', name: `body-${sh.sound.body}`, volume: 0.8, rate: lowBy(sh.cm) * 0.9 });
          }
        }
        log(e.text, e.side === 'merc' ? 'bad' : undefined);
        break;
      }
      case 'clock': { const f = memo.foes.find(id => !fight.dead.has(id)); if (f) U({ t: 'pop', actor: f, text: 'Enraged', tone: 'word' }); log(e.text, 'bad'); break; }
      case 'fightEnd': {
        const won = e.outcome === 'win';
        if (finalWin && !lastDown) U({ t: 'victory' });
        for (const [k] of until) { const [unit, st] = k.split('|') as [string, string]; if (!fight.dead.has(unit)) S({ t: 'status', actor: unit, set: st === 'dot' ? { dot: null } : { [st]: false } }); }
        until.clear();
        if (memo.buff) { for (const id of run.squad) S({ t: 'status', actor: id, set: { aura: null, weak: false } }); memo.buff = false; }
        S({ t: 'wait', ms: 450 });
        U({ t: 'fight', on: false });
        if (won && node.kind === 'fight' && node.gold > 0) U({ t: 'loot', from: { kind: 'actors', ids: fallen.length ? fallen : memo.foes }, pieces: [goldPiece(node.gold)] }); // coins from the fallen (point 154)
        log(e.text, won ? 'good' : 'bad');
        break;
      }
      case 'check': {
        if (node.kind !== 'check') { log(e.text); break; }
        const m = mercOf(before, e.unit), hz = node.prize ? null : hazardOf(node);
        const prize = node.prize ? (node.prize.kind === 'gold' ? goldPiece(node.prize.amount) : pieceOf(node.prize.drop)) : null;
        const f = (hash(`${q.id}:${idx}:needle`) % 1000) / 1000, a = 0.12 + 0.76 * f;
        const map = e.item && BATTLE_ITEM[e.item]?.effect === 'map' ? BATTLE_ITEM[e.item]! : undefined, mapK = map ? 1 + P.items.map : 1;
        const view: CheckView = {
          unit: e.unit, name: m?.name ?? e.unit, skill: e.skill, level: m ? Math.round(effLevel(m, node.skill) * mapK * 10) / 10 : 0, vs: q.level, chance: e.chance, pass: e.passed,
          place: node.place, stake: prize ? `${prize.label} (a fail loses it)` : hazardText(node), prize, hazard: hz?.kind ?? null,
          land: e.passed ? e.chance * a : e.chance + (1 - e.chance) * a,
          ...(map ? { map: { icon: itemGlyph(map.id), name: map.name, pct: pc(P.items.map) } } : {}),
        };
        const person = questLocation(q).curios.find(c => c.slug === nodeCurio(q, idx))?.form === 'person';
        U({ t: 'check', view });
        if (map) showItem(e.unit, map.id, 'buff', `+${pc(P.items.map)}% level`, itemMoment(map.id, m?.name ?? e.unit)); // D-1119: the Map adds its level
        const rope = e.item && BATTLE_ITEM[e.item]?.effect === 'rope' ? BATTLE_ITEM[e.item]! : undefined; // D-1103 point 1583: the Climbing rope's flat bonus
        if (rope) showItem(e.unit, rope.id, 'buff', `+${pc(P.items.rope)}% chance`, itemMoment(rope.id, m?.name ?? e.unit));
        S({ t: 'wait', ms: 900 }); // the stake shows before the roll (point 13)
        S({ t: 'check', actor: e.unit, pass: e.passed, impact: impactOf(node.skill, person), ...curioSound(questLocation(q).dir, nodeCurio(q, idx), node.skill), ...(e.passed ? {} : { word: person ? 'not today' : 'it holds' }) });
        S({ t: 'wait', ms: 500 });
        // D-1103 point 1516 (the designer: "when doing skill checks, the XP gained should be shown/animated too (if any)"): the skill XP it adds
        if (e.xp) { U({ t: 'pop', actor: e.unit, text: `✦ +${e.xp} ${e.skill} XP`, tone: 'xp' }); }
        U({ t: 'check', view: null });
        // what it did, read from the run as it stands after (D-1114): HP lost or healed, an injury, the next fight's edge
        const hpA = after.quest.run?.hp ?? {}, hpB = run.hp;
        for (const id of run.squad) {
          const d = round((hpA[id] ?? 0) - (hpB[id] ?? 0));
          if (!d || fight.dead.has(id)) continue;
          S({ t: 'status', actor: id, set: {}, hp: round(hpA[id] ?? 0) });
          U({ t: 'pop', actor: id, text: d > 0 ? `+${d}` : `−${-d}`, tone: d > 0 ? 'heal' : 'bad' });
        }
        if (hz?.kind === 'strengthen' && e.passed) { for (const id of run.squad) S({ t: 'status', actor: id, set: { aura: 'str' } }); memo.buff = true; }
        if (hz?.kind === 'weaken' && !e.passed) { for (const id of run.squad) S({ t: 'status', actor: id, set: { weak: true } }); memo.buff = true; }
        if (prize && e.passed) { claim(); U({ t: 'loot', from: { kind: 'curio' }, pieces: [prize] }); }
        if (prize && !e.passed) U({ t: 'lose', piece: prize });
        log(e.text, e.passed ? 'good' : 'bad');
        break;
      }
      case 'drop': {
        if (node.kind === 'treasure') treasure.push({ p: pieceOf(e.drop), hold: holdOf(e.drop) }); // the treasure's pieces fly together below; a check's prize flew above
        log(e.text, 'good');
        break;
      }
      case 'injury':
        if (e.injury) { U({ t: 'pop', actor: e.unit, text: '🩹', tone: 'bad' }); log(e.text, 'bad'); }
        break;
      case 'info': {
        if (node.kind === 'treasure' && !opened) { opened = true; claim(); S({ t: 'curio', curio: memo.hoard!, state: 'open' }); for (const c of ends?.at.slice(1) ?? []) S({ t: 'curio', curio: c.curio, state: 'open' }); U({ t: 'sound', name: 'chest' }); }
        log(e.text, node.kind === 'treasure' ? 'good' : 'ai');
        break;
      }
      case 'questEnd': U({ t: 'end', result: e.result }); log(e.text, e.result === 'win' ? 'good' : 'bad'); break;
      default: if ('text' in e) log((e as { text: string }).text);
    }
  }
  if (node.kind === 'fight') for (const id of run.squad) S({ t: 'status', actor: id, set: {}, shield: 0, ready: null }); // point 787: and the attack bar // D-1103 point 780: a shield ends with its fight
  // the tail, before the quest's end: the hoard's loot (its gold and every piece, out of the opened hoard), then the words after the node
  const end = items.findIndex(x => 'ui' in x && x.ui.t === 'end'), tail = end < 0 ? [] : items.splice(end);
  if (node.kind === 'treasure') {
    // D-1103 point 742: each curio gives what it holds, the hoard first
    const all = [...(node.gold > 0 ? [{ p: goldPiece(node.gold), hold: 'gold' as PrizeHold }] : []), ...treasure];
    const by = new Map<string, LootPiece[]>();
    for (const x of all) { const c = ends?.of.get(x.hold) ?? memo.hoard!; by.set(c, [...(by.get(c) ?? []), x.p]); }
    const order = [memo.hoard!, ...(ends?.at.slice(1).map(c => c.curio) ?? [])].filter(c => by.has(c));
    for (const [k, c] of order.entries()) { S({ t: 'wait', ms: k ? 250 : 400 }); U({ t: 'loot', from: { kind: 'curio', curio: c }, pieces: by.get(c)! }); }
  }
  for (const e of speeches) if (e.moment === 'after') say(e);
  items.push(...tail);
  return { items, words };
}
