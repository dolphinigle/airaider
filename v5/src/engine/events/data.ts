// engine/events/data.ts: the event and condition tables (D-0406, D-1126; docs/design/events.artifact.html, its "Event list" tab, the
// list as data in tools/event-list.py). An event row holds what it is: its fixed title and line, its star (its size and its memory's
// rarity) and class (how loudly it shows), its forecast, the condition it spawns and what it gives. Adding an event is adding a row.
// The weights, week gates and magnitudes are P.events's (the balancer's).

import { P } from '../params';
import type { EventClass } from '../types';

export type EventKey =
  | 'outputMild' | 'outputStrong' | 'outputHuge' | 'outputDisaster' | 'needDrain' | 'needFree' | 'needDrainMild' | 'needFreeMild' | 'marketBad' | 'bloodMoon' | 'dreadFog'
  | 'regionBad' | 'regionBoon' | 'freeGoods' | 'freeTicket' | 'freeTicketRare' | 'freeTicketTop' | 'refugees'
  | 'escape' | 'moodGood' | 'moodBad'; // D-1127: the escape attempt (the bad roll's pool), company mood (the director's mood roll)

/**
 * D-1126 (D-1103 points 472-476): what a condition changes, in the engine's terms. Percents of the same kind add up (never below 0);
 * a need's use rates multiply.
 *   output: a production building's goods ×(1 + pct) (its work, its labour, is exempt) · drain: a need's baskets ×mult · free: the need
 *   met free · marketClosed: no stall this week · quest: the quests' foes, rewards (the loot budget), gold and the squad's starting HP,
 *   all quests or one region's (a biome group) · halt: winter, the gatherers' food goods −100% and the Market's food ×foodPrice ·
 *   work: a relation event, +deals a week of the two factions' work (factions/deals.ts applies it; listed here so the one list shows it).
 */
export type CondEffect =
  | { kind: 'output'; building: string; pct: number }
  | { kind: 'drain'; need: string; mult: number }
  | { kind: 'free'; need: string }
  | { kind: 'marketClosed' }
  | { kind: 'quest'; region?: string; foes?: number; rewards?: number; gold?: number; startHp?: number }
  | { kind: 'halt'; buildings: readonly string[]; foodPrice: number }
  | { kind: 'work'; deals: number; what: string }
  // D-1103 point 1541: the E-0516 list's rows 4 (a building's Effectiveness ±points) and 9 (one item's use ±x% in a need)
  | { kind: 'eff'; building: string; pts: number }
  | { kind: 'use'; need: string; item: string; pct: number };

/** D-1126: a condition's row: its name (the player's), buff or debuff, what it changes and how many weeks it lasts when spawned. */
export interface ConditionDef { id: string; name: string; good: boolean; effect: CondEffect; weeks: number }

/** D-1126: what an event gives (one-shot, when it happens). `step`: how many difficulties above the board's hardest the ticket's star odds sit. */
export type EventGive =
  | { kind: 'ticket'; ticket: 'recruit' | 'relic' | 'captive'; step: number }
  | { kind: 'refugees' } | { kind: 'goods' } | { kind: 'item' } | { kind: 'recruits'; n: number } | { kind: 'favour' }
  | { kind: 'captive'; star: number }; // D-1103 point 1218: a captive Unknown of this star (the Prison's opening)

export interface EventDef {
  id: string;
  title: string;
  good: boolean;
  key: EventKey;           // the type the director weighs (P.events.weights)
  target: string;          // what it bends: `building:<name>`, `need:<name>`, `quest`, `region:<group>`, `market`, `free:<what>`; one event per target a week, none repeated within P.events.targetRepeatWeeks
  star: number;            // D-1126 (point 469): its size on the game's one star scale, and its memory's rarity
  class: EventClass;       // D-1126 (point 470): how loudly it shows, set apart from the star
  forecast: number;        // D-1126 (point 478): how many weeks ahead its Rumour is posted (0: none; every bad event has one)
  condition?: ConditionDef; // what it spawns (its id is the event's)
  give?: EventGive;        // what it gives when it happens
  flavor: string;          // its fixed line
  tier?: number;           // D-1126 (point 478): the Prestige tier it is locked behind (a rarer ticket's "drawn by your name")
  thralls?: boolean;       // D-1126 (point 478): a thrall need's event, only while the company holds thralls
  mood?: EventMood;        // D-1127 (point 494): a company mood event: the moodlet it gives, to whom, in which season
}

/** D-1127 (point 494): a mood event's moodlet (P.moodlets.kinds) for everyone, one race present or one gender, in a season or out of winter. */
export interface EventMood { moodlet: string; who: 'all' | 'race' | 'gender'; season?: 'spring' | 'notWinter' }

/** D-0603: a key event (a milestone): fires once a game, the week after its milestone (the building first stands), on top of the week's draw. */
export interface KeyEventDef extends EventDef { milestone: { built: string } }

/** [building, −10%, −50%, +10%, +50%, −100%, +100%, −100% for 4 weeks] (the Event list tab; tools/event-list.py `B`). */
const BUILDING_NAMES: [string, string, string, string, string, string, string, string][] = [
  ['Farm', 'Scarecrow Toppled', 'Locust Summer', 'Kind Rains', 'Bumper Harvest', 'Blight', 'Miracle Harvest', 'The Great Blight'],
  ['Pasture', 'Broken Fence', 'Stampede', 'Green Grass', 'Calving Season', 'Wolves in the Fold', 'Fat Herds', 'The Cattle Plague'],
  ["Hunter's Lodge", 'Scarce Game', 'Empty Woods', 'Fresh Tracks', 'Great Migration', 'Game Fled', 'Teeming Woods', 'The Silent Forest'],
  ['Work Yard', 'Rotted Timber', 'Flooded Yard', 'Dry Logs', 'Windfall Grove', 'Yard Fire', 'Timber Bonanza', 'The Great Fire'],
  ['Mine', 'Loose Rubble', 'Shaft Collapse', 'Shallow Vein', 'Rich Seam', 'Flooded Shafts', 'Mother Lode', 'The Deep Collapse'],
  ['Workshop', 'Warped Boards', 'Woodworm Scare', 'Seasoned Lumber', "Master Joiner's Visit", 'Tools Stolen', 'Guild Commission', 'The Workshop Burns'],
  ['Tailor', 'Moth Season', 'Dye Spill', 'Fine Flax', 'Silk Caravan', 'Bolt Rot', 'Royal Order', 'The Moth Plague'],
  ['Smithy', 'Damp Coal', 'Cracked Anvil', 'Good Draught', 'Forge Fever', 'Bellows Burst', 'Star-Metal Week', 'The Forge Goes Cold'],
  ['Alchemy Lab', 'Cloudy Vials', 'Volatile Batch', 'Clear Spring', 'Inspired Brew', 'Tainted Reagents', "Philosopher's Week", 'The Lab Explosion'],
  // D-1070's Apothecary is a production building the Event list leaves out: it keeps its four and takes the same three new shapes (D-1126, Claude's names)
  ['Apothecary', 'Spoiled Tinctures', 'Mislabelled Jars', 'Fresh Herbs', 'Steady Hands', 'Poisoned Stock', "Herbalist's Year", 'The Apothecary Burns'],
  ['Kitchen', 'Smoky Hearth', 'Grease Fire Scare', 'Sharp Knives', "Cook's Inspiration", 'Spoiled Larder', 'Feast Masters', 'The Kitchen Fire'],
  ['Shrine', 'Quiet Prayers', 'Doubt Among the Faithful', 'Pilgrim Visit', 'Blessed Week', 'Desecration', 'Divine Favour', 'The Gods Turn Away'],
  ['Mage Tower', 'Static Haze', 'Short-Circuited Coils', 'Charged Air', 'Storm Overhead', 'Coil Meltdown', 'Lightning Harvest', 'The Great Burnout'],
];
/** [need key, name shown, used ×2, met free] (the Event list tab; the thralls' three after the mercs' six). */
/** [need, shown, drain ×2, free, D-1103 point 946: mild drain ×1.5, mild saving ×0.5] */
const NEED_NAMES: [string, string, string, string, string, string][] = [
  ['Hygiene', 'Hygiene', 'Mud Season', 'Bath Day', 'Dusty Week', 'Soap Sale'], ['Food', 'Food', 'Hungry Week', 'Feast Day', 'Big Appetites', "Neighbours' Pot"],
  ['Drink', 'Drink', 'Heat Wave', 'Open Cellar', 'Dry Throats', 'Cool Spell'], ['Clothing', 'Clothing', 'Cold Snap', 'Clothing Drive', 'Chilly Week', 'Mild Weather'],
  ['Entertainment', 'Entertainment', 'Dull Week', 'Festival Week', 'Restless Week', 'Street Players'], ['Medicine', 'Medicine', 'Cough Season', "Healer's Fair", 'Sniffles', 'Clean Air'],
  ['ThrallFood', "thralls' Food", 'Lean Rations', 'Charity Bread', 'Hungry Cells', 'Kitchen Scraps'], ['Discipline', "thralls' Discipline", 'Restless Cells', 'Iron Calm', 'Grumbling Cells', 'Quiet Cells'],
  ['Wellbeing', "thralls' Wellbeing", 'Damp Cells', 'Fresh Straw', 'Drafty Cells', 'Dry Spell'],
];
const THRALL_NEEDS = new Set(['ThrallFood', 'Discipline', 'Wellbeing']);

/** D-1126 (the Event list's regional dangers and boons): the regions, each a group of LOCATION biomes, with [danger, boon]. */
export const REGIONS: readonly { id: string; name: string; biomes: readonly string[]; bad: string; good: string }[] = [
  { id: 'north', name: 'the north', biomes: ['tundra', 'taiga'], bad: 'Blizzard', good: 'Thaw Roads' },
  { id: 'mountains', name: 'the mountains', biomes: ['mountains', 'volcanic'], bad: 'Rockfall Season', good: 'Ore Rush' },
  { id: 'woods', name: 'the woods', biomes: ['forest', 'jungle'], bad: 'Overgrowth', good: 'Hunting Season' },
  { id: 'dry', name: 'the dry lands', biomes: ['desert', 'savanna'], bad: 'Sandstorm', good: 'Caravan Season' },
  { id: 'waters', name: 'the waters', biomes: ['riverlands', 'marsh', 'waterside'], bad: 'Floods', good: 'Fishing Fair' },
  { id: 'open', name: 'the open lands', biomes: ['plains', 'hills'], bad: 'Bandit Summer', good: 'Harvest Fair' },
];
export const REGION: Readonly<Record<string, (typeof REGIONS)[number]>> = Object.fromEntries(REGIONS.map(r => [r.id, r]));
/** The region a LOCATION's biome is in (undefined: none). */
export const regionOfBiome = (biome: string | undefined): string | undefined => REGIONS.find(r => !!biome && r.biomes.includes(biome))?.id;

const lower = (s: string): string => s.toLowerCase();
const OUT_FLAVOR: Record<string, (b: string) => string> = {
  'down.mild': b => `Something is off at the ${b}: a little less comes out of it this week.`,
  'down.strong': b => `The ${b} is in real trouble this week: half of what it would make is gone.`,
  'down.huge': b => `The ${b} makes nothing at all this week.`,
  'down.disaster': b => `Disaster at the ${b}: it makes nothing for a month.`,
  'up.mild': b => `The ${b} has a good week: a little more comes out of it.`,
  'up.strong': b => `The ${b} is blessed this week: half again as much comes out of it.`,
  'up.huge': b => `The ${b} has its best week in years: twice as much comes out of it.`,
};
const cond = (id: string, name: string, good: boolean, effect: CondEffect, weeks = 1): ConditionDef => ({ id, name, good, effect, weeks });

function build(): EventDef[] {
  const E = P.events, out: EventDef[] = [];
  // the director: production, seven a building (point 478); stars 1/2/3/4½ bad and 1/2/3 good, the bad ones forecast
  const shapes: [string, EventKey, number, number, number, number][] = [ // [id part, key, pct, star, weeks, forecast]
    ['down.mild', 'outputMild', -E.mild, 1, 1, E.forecast.bad], ['down.strong', 'outputStrong', -E.strong, 2, 1, E.forecast.bad],
    ['down.huge', 'outputHuge', -E.huge, 3, 1, E.forecast.bad], ['down.disaster', 'outputDisaster', -E.huge, 4.5, E.disasterWeeks, E.forecast.disaster],
    ['up.mild', 'outputMild', E.mild, 1, 1, 0], ['up.strong', 'outputStrong', E.strong, 2, 1, 0], ['up.huge', 'outputHuge', E.huge, 3, 1, 0],
  ];
  for (const [b, dm, ds, um, us, dx, ux, cat] of BUILDING_NAMES) {
    const title: Record<string, string> = { 'down.mild': dm, 'down.strong': ds, 'down.huge': dx, 'down.disaster': cat, 'up.mild': um, 'up.strong': us, 'up.huge': ux };
    for (const [part, key, pct, star, weeks, forecast] of shapes) {
      const id = `out.${lower(b)}.${part}`, good = pct > 0;
      out.push({ id, title: title[part]!, good, key, target: `building:${b}`, star, class: 'headline', forecast, flavor: OUT_FLAVOR[part]!(b), condition: cond(id, title[part]!, good, { kind: 'output', building: b, pct }, weeks) });
    }
  }
  // the director: needs (point 478: the thralls' three only while thralls are held), 1½★
  for (const [n, shown, drain, free, drainMild, freeMild] of NEED_NAMES) {
    const th = THRALL_NEEDS.has(n), idD = `need.${lower(n)}.drain`, idF = `need.${lower(n)}.free`;
    out.push({ id: idD, title: drain, good: false, key: 'needDrain', target: `need:${n}`, star: 1.5, class: 'headline', forecast: E.forecast.bad, ...(th ? { thralls: true } : {}),
      flavor: `${shown.charAt(0).toUpperCase()}${shown.slice(1)} runs down twice as fast this week: everyone draws double.`, condition: cond(idD, drain, false, { kind: 'drain', need: n, mult: E.drainMult }) });
    out.push({ id: idF, title: free, good: true, key: 'needFree', target: `need:${n}`, star: 1.5, class: 'headline', forecast: 0, ...(th ? { thralls: true } : {}),
      flavor: `${shown.charAt(0).toUpperCase()}${shown.slice(1)} is seen to for free this week: every item is out and nothing is drawn from the stock.`, condition: cond(idF, free, true, { kind: 'free', need: n }) });
    // D-1103 point 946, the designer: "add the midler version of goods event, e.g, dinstead of free drink, 50% less drink. similarly to
    // consumption, 50% more and 100%": the mild pair, the need's baskets ×1.5 and ×0.5 (the drain effect), 1★
    const idDm = `need.${lower(n)}.drain.mild`, idFm = `need.${lower(n)}.free.mild`, Shown = `${shown.charAt(0).toUpperCase()}${shown.slice(1)}`;
    out.push({ id: idDm, title: drainMild, good: false, key: 'needDrainMild', target: `need:${n}`, star: 1, class: 'headline', forecast: E.forecast.bad, ...(th ? { thralls: true } : {}),
      flavor: `${Shown} runs down faster this week: everyone draws half again as much.`, condition: cond(idDm, drainMild, false, { kind: 'drain', need: n, mult: E.drainMild }) });
    out.push({ id: idFm, title: freeMild, good: true, key: 'needFreeMild', target: `need:${n}`, star: 1, class: 'headline', forecast: 0, ...(th ? { thralls: true } : {}),
      flavor: `${Shown} goes further this week: everyone draws half as much.`, condition: cond(idFm, freeMild, true, { kind: 'drain', need: n, mult: E.saveMild }) });
  }
  // the director: quests (point 478: every danger that makes foes stronger raises the rewards by the same share; Blood Moon's extra foe cut)
  out.push(
    { id: 'danger.moon', title: 'Blood Moon', good: false, key: 'bloodMoon', target: 'quest', star: 2.5, class: 'headline', forecast: E.forecast.bad,
      flavor: 'A red moon rises and the foes come out angrier, and their hoards with them.', condition: cond('danger.moon', 'Blood Moon', false, { kind: 'quest', foes: E.bloodMoon, rewards: E.bloodMoon }) },
    { id: 'danger.fog', title: 'Dread Fog', good: false, key: 'dreadFog', target: 'quest', star: 2, class: 'headline', forecast: E.forecast.bad,
      flavor: 'A cold fog lies on the road; whoever goes out is worn thin before the first blow, and paid more for it.', condition: cond('danger.fog', 'Dread Fog', false, { kind: 'quest', startHp: E.dreadFogHp, rewards: E.dreadFogRewards }) },
  );
  for (const r of REGIONS) {
    const bad = `region.${r.id}.bad`, good = `region.${r.id}.good`;
    out.push(
      { id: bad, title: r.bad, good: false, key: 'regionBad', target: `region:${r.id}`, star: 1.5, class: 'headline', forecast: E.forecast.bad,
        flavor: `Hard going in ${r.name} (${r.biomes.join(', ')}): the foes there are stronger this week, and pay better.`, condition: cond(bad, r.bad, false, { kind: 'quest', region: r.id, foes: E.regionFoes, rewards: E.regionFoes }) },
      { id: good, title: r.good, good: true, key: 'regionBoon', target: `region:${r.id}`, star: 1.5, class: 'headline', forecast: 0,
        flavor: `Good roads in ${r.name} (${r.biomes.join(', ')}): work there pays more gold this week.`, condition: cond(good, r.good, true, { kind: 'quest', region: r.id, gold: E.regionGold }) },
    );
  }
  // the director: the Market and visitors (point 478)
  out.push(
    { id: 'market.closed', title: 'Market Closed', good: false, key: 'marketBad', target: 'market', star: 1, class: 'headline', forecast: E.forecast.bad,
      flavor: 'The road to market is washed out: no stall this week, nothing to buy.', condition: cond('market.closed', 'Market Closed', false, { kind: 'marketClosed' }) },
    { id: 'free.goods', title: 'Windfall Cart', good: true, key: 'freeGoods', target: 'free:goods', star: 1, class: 'headline', forecast: 0, give: { kind: 'goods' },
      flavor: 'A cart overturned on the road and its load is yours for the taking.' },
    { id: 'free.refugees', title: 'Refugees', good: true, key: 'refugees', target: 'free:refugees', star: 2, class: 'headline', forecast: 0, give: { kind: 'refugees' },
      flavor: 'A ragged band reaches the gate with nowhere else to go. A few would work for a roof.' },
  );
  const tickets: [string, string, string, string, string][] = [ // [ticket, 2★, 3★, 4★, needs]
    ['recruit', 'Wandering Sellsword', 'A Veteran Seeks Work', 'A Famed Blade Arrives', 'a free room'],
    ['relic', "Peddler's Find", "Salvager's Prize", "A Relic Hunter's Gift", 'nothing'],
    ['captive', 'A Deserter Caught', 'A Bounty Delivered', 'A Notorious Prisoner', 'a free cell'],
  ];
  const what: Record<string, string> = { recruit: 'a sellsword', relic: 'a relic', captive: 'a captive' };
  for (const [t, plain, rare, top] of tickets) {
    const ticket = t as 'recruit' | 'relic' | 'captive';
    out.push(
      { id: `free.${t}`, title: plain, good: true, key: 'freeTicket', target: `free:${t}`, star: 2, class: 'headline', forecast: 0, give: { kind: 'ticket', ticket, step: 0 },
        flavor: t === 'recruit' ? 'A sellsword turns up at the gate and asks for no fee to be met.' : t === 'relic' ? 'A peddler leaves an odd find at the gate, asking nothing for it.' : 'A deserter was caught near the fort and handed over to you.' },
      { id: `free.${t}.rare`, title: rare, good: true, key: 'freeTicketRare', target: `free:${t}`, star: 3, class: 'headline', forecast: 0, give: { kind: 'ticket', ticket, step: E.ticketSteps.rare }, tier: E.ticketTier.rare,
        flavor: `Drawn by your company's name, ${what[t]} of the better sort comes your way.` },
      { id: `free.${t}.top`, title: top, good: true, key: 'freeTicketTop', target: `free:${t}`, star: 4, class: 'headline', forecast: 0, give: { kind: 'ticket', ticket, step: E.ticketSteps.top }, tier: E.ticketTier.top,
        flavor: `Your fame reached far: ${what[t]} of real note comes to you.` },
    );
  }
  // D-1127 (point 487): the escape attempt, from the bad pool while captives or thralls are held; it deals a threat card (events/threats.ts).
  // D-1103 point 1302 (the designer: "escape attempt start date should not be forecast table lol it behaves like raider at gate where it has a
  // deadline instead"): no forecast; it turns up as its card with its deadline, as the raiders do
  out.push({ id: ESCAPE, title: 'Escape Attempt', good: false, key: 'escape', target: 'threat:escape', star: 3, class: 'headline', forecast: 0,
    flavor: 'A prisoner slips their bonds in the night and runs for the hills.' });
  // D-1127 (point 494): company mood, the director's mood roll: minor headlines, the bad ones forecast a week ahead
  for (const [id, title, good, star, moodlet, who, season, flavor] of MOODS) {
    out.push({ id: `mood.${id}`, title, good, key: good ? 'moodGood' : 'moodBad', target: `mood:${id}`, star, class: 'headline', forecast: good ? 0 : E.forecast.bad, flavor,
      mood: { moodlet, who, ...(season ? { season } : {}) } });
  }
  return out;
}

/** D-1127: the escape attempt's id. */
export const ESCAPE = 'threat.escape';
/** D-1127 (the Event list's Company mood, point 494): [id, title, good, star, moodlet, who, season, its line]. */
const MOODS: [string, string, boolean, number, string, EventMood['who'], EventMood['season'] | null, string][] = [
  ['lights', 'Lights in the Sky', true, 1, 'lights', 'all', null, 'Green and violet lights ripple over the fort all night. Nobody wants to go to bed.'],
  ['bard', 'A Bard Passes Through', true, 1, 'song', 'all', null, 'A travelling bard stops for a night and sings until the fire burns low.'],
  ['warm', 'Warm Spell', true, 1, 'warm', 'all', 'notWinter', 'A week of soft sun and warm evenings. Everyone eats outside.'],
  ['blossom', 'Blossom Week', true, 1, 'blossom', 'all', 'spring', 'The trees around the fort burst into blossom.'],
  ['holy', 'A Holy Day', true, 1.5, 'holyDay', 'race', null, 'A holy day of their people: they feast, sing and rest.'],
  ['grey', 'Grey Week', false, 1, 'grey', 'all', null, 'Endless drizzle. Everything is damp and nobody smiles.'],
  ['howling', 'Howling Nights', false, 1, 'howling', 'all', null, 'Something howls beyond the walls every night. Nobody sleeps well.'],
  ['dreams', 'Bad Dreams', false, 1, 'dreams', 'all', null, 'The whole fort wakes from the same bad dream, night after night.'],
  ['hum', 'The Dread Hum', false, 1.5, 'hum', 'gender', null, 'A low hum in the air that only some can hear. It sets their teeth on edge.'],
];

export const EVENTS: readonly EventDef[] = build();

/** The Warehouse's opening explains the Inventory, whichever way it is told (fixed.ts). */
export const INVENTORY_HELP = 'The Inventory holds your consumables now: rare things used up in one click to grow a unit you have, or to steer an Unknown before it is opened. Pick one in the Inventory, then its target.';
/**
 * D-0603, D-1126 (the Event list's milestones, point 478; Market Day cut, point 479): the key events, one row each, headlines of 3★. Never
 * in the weekly draw (EVENTS); the director fires each once (keysDone), the week after its building first stands. Its `target` keeps
 * the week's draw off the same target that week (one event per target a week).
 */
export const KEY_EVENTS: readonly KeyEventDef[] = [
  { id: 'key.inn', title: 'The Inn Opens', good: true, key: 'freeTicket', target: 'free:recruit', star: 3, class: 'headline', forecast: 0, milestone: { built: 'Inn' }, give: { kind: 'recruits', n: 2 },
    flavor: 'Word of a new Inn travels the roads, and two sellswords are first through the door, asking no fee to be met.' },
  // D-0970 (the designer: "when it open should instead spawn an event next week like market that give a free consumable"): one
  // Uncommon consumable (the artifact), once a game; its line explains the Inventory
  { id: 'key.warehouse', title: 'The Warehouse Opens', good: true, key: 'freeTicket', target: 'free:item', star: 3, class: 'headline', forecast: 0, milestone: { built: 'Warehouse' }, give: { kind: 'item' },
    flavor: 'The new Warehouse opens its doors, and a trader leaves a gift on its first shelf.' },
  // D-1126 (point 478): +10 favour with the faction of the race most of the mercs are (a random one on a tie)
  { id: 'key.embassy', title: 'The Embassy Opens', good: true, key: 'freeTicket', target: 'free:favour', star: 3, class: 'headline', forecast: 0, milestone: { built: 'Embassy' }, give: { kind: 'favour' },
    flavor: 'The new Embassy flies its flags, and the people most of your company come from send their envoy first.' },
  // D-1103 point 1218 (the designer: "add an event that gives you one 1* captive ticket the week after you build the prison")
  { id: 'key.prison', title: 'The Prison Opens', good: true, key: 'freeTicket', target: 'free:captive', star: 3, class: 'headline', forecast: 0, milestone: { built: 'Prison' }, give: { kind: 'captive', star: 1 },
    flavor: 'Word gets round that the company has cells now, and a slaver drops off a captive at the gate, a first one on the house.' },
];

/** D-1126: the calendar's events (point 478): Winter Comes spawns the winter condition (events/conditions.ts reads it off the calendar). */
export const CALENDAR_EVENTS = {
  winter: { id: 'cal.winter', title: 'Winter Comes', star: 2, class: 'news' as EventClass, // D-1103 point 1621: a minor event, told eight ways (fixed.ts)
    flavor: 'The first snow falls. The fields, the pastures and the woods give no food until spring.' },
  spring: { id: 'cal.spring', title: 'Spring Returns', star: 1, class: 'news' as EventClass, flavor: 'The thaw comes: the gatherers bring in food again.' },
  newYear: { id: 'cal.year', title: 'The New Year', star: 1, class: 'news' as EventClass, flavor: 'A new year begins.' },
};
/** D-1126: the winter condition's row (point 478): the gatherers' food −100% and the Market's food dearer, for the halt season. */
export const WINTER = cond('cal.winter', 'Winter', false, { kind: 'halt', buildings: P.calendar.haltBuildings, foodPrice: P.calendar.winterFoodMult }, 3);

/** D-1127: a mood event's moodlet in words: "everyone −3 Morale points, 1 week" (the rumour's and the paper's). */
export function moodText(d: EventDef): string {
  const m = d.mood!, k = P.moodlets.kinds[m.moodlet]!, whom = m.who === 'all' ? 'everyone' : m.who === 'race' ? 'one people of the company' : 'one gender';
  return `${whom} ${k.points > 0 ? '+' : '−'}${Math.abs(k.points)} Morale points, ${k.weeks === 1 ? '1 week' : `${k.weeks} weeks`}`;
}

/**
 * D-1127 (the Event list's rows outside the director's pools): what part 2 posts, each with its class and star. Threats (points 481-487),
 * the factions' standing changes (points 488, 490), the paper's moment of the week (point 492) and the company's notices (point 493:
 * star the unit's, the skill's, a year 2★).
 */
export const POSTS = {
  raid: { id: 'threat.raid', title: 'Raiders Sighted', class: 'headline' as EventClass, star: 3 },
  debt: { id: 'threat.debt', title: 'Debt Collectors', class: 'headline' as EventClass, star: 3 },
  raided: { id: 'threat.raided', title: 'Raided', class: 'headline' as EventClass, star: 3 },
  raidDue: { id: 'threat.raidDue', title: 'Raiders at the Gate', class: 'notice' as EventClass, star: 1 }, // the designer 2026-12-17: the raid's deadline week warns, no effect
  standing: { id: 'faction.standing', title: 'New standing', class: 'notice' as EventClass, star: 1 },
  out: { id: 'faction.out', title: 'Out of favour', class: 'notice' as EventClass, star: 1 },
  inDebt: { id: 'faction.debt', title: 'In debt', class: 'headline' as EventClass, star: 3 },
  settled: { id: 'faction.settled', title: 'Debt settled', class: 'news' as EventClass, star: 2 },
  moment: { id: 'moment', title: 'Moment of the week', class: 'notice' as EventClass, star: 1 },
  year: { id: 'co.year', title: 'A year with the company', class: 'notice' as EventClass, star: 2 },
};

/**
 * D-1127 (point 492): the solo moments, [id, title, star, moodlet], news; who each fits is events/threats.ts soloFits: off-screen kin
 * (the letters), the only one of their race 12+ weeks in (Homesick), an origin faction (An Old Comrade), one in a conflict (Worried).
 */
export const SOLO: readonly [string, string, number, string][] = [
  ['letter', 'Letter from Home', 1.5, 'letter'], ['badNews', 'Bad News from Home', 1.5, 'badNews'], ['homesick', 'Homesick', 1.5, 'homesick'],
  ['comrade', 'An Old Comrade', 2, 'newsHome'], ['worried', 'Worried for Home', 2, 'worried'],
];

export const EVENT_BY_ID: Readonly<Record<string, EventDef>> = Object.fromEntries([...EVENTS, ...KEY_EVENTS].map(e => [e.id, e]));
