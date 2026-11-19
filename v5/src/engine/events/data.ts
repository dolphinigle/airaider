// engine/events/data.ts: the event tables (D-0406, docs/design/events.md): about 85 events from 8 shapes, each with its own fixed
// title (the AI-free fallback; names come from here) and a plain flavour line. The weights, week gates and magnitudes are
// P.events's (the balancer's); this file holds only what an event is.

export type EventKey =
  | 'outputMild' | 'outputStrong' | 'needDrain' | 'needFree' | 'marketBad' | 'marketGood' | 'foulWeather' | 'bloodMoon' | 'dreadFog'
  | 'questBoon' | 'freeGoods' | 'freeRecruit' | 'freeUnknown';

export type EventEffect =
  | { kind: 'output'; building: string; dir: 1 | -1; tier: 'mild' | 'strong' } // a production building's goods ×(1 ± P.events[tier]); work output is exempt
  | { kind: 'drain'; need: string }          // the need's baskets draw ×P.events.drainMult
  | { kind: 'free'; need: string }           // the need is met free: every item ON, no stock drawn, this week only
  | { kind: 'freeRecruit' } | { kind: 'freeGoods' } | { kind: 'freeUnknown' } | { kind: 'freeItem' } // D-0970: the Warehouse's key event's consumable
  | { kind: 'foulWeather' } | { kind: 'bloodMoon' } | { kind: 'dreadFog' } // Quest Danger
  | { kind: 'omens' } | { kind: 'hero' }    // Quest Boon
  | { kind: 'washedRoad' } | { kind: 'merchant' } | { kind: 'caravan' } | { kind: 'quietRoad' }; // Market and Inn (D-0672: the Visiting Surgeon went with the heal work it doubled)

export interface EventDef {
  id: string;
  title: string;
  good: boolean;
  key: EventKey;           // the type the director weighs (P.events.weights)
  target: string;          // what it bends: `building:<name>`, `need:<name>`, `quest`, `market`, `inn`, `infirmary`, `free:<what>`; one event per target a week, none repeated within P.events.targetRepeatWeeks
  effect: EventEffect;
  flavor: string;          // the fallback flavour line (the AI may write one later)
  times?: number;          // D-0603: a free recruit's count (default 1): the Inn's opening gives two
}

/** D-0603: a key event: fires once a game, the week after its milestone (the building first stands), on top of the week's draw. */
export interface KeyEventDef extends EventDef { milestone: { built: string } }

/** [building, down mild, down strong, up mild, up strong] (design/events.md "Names: production buildings"). */
const BUILDING_NAMES: [string, string, string, string, string][] = [
  ['Farm', 'Scarecrow Toppled', 'Locust Summer', 'Kind Rains', 'Bumper Harvest'],
  ['Pasture', 'Broken Fence', 'Stampede', 'Green Grass', 'Calving Season'],
  ["Hunter's Lodge", 'Scarce Game', 'Empty Woods', 'Fresh Tracks', 'Great Migration'],
  ['Work Yard', 'Rotted Timber', 'Flooded Yard', 'Dry Logs', 'Windfall Grove'],
  ['Mine', 'Loose Rubble', 'Shaft Collapse', 'Shallow Vein', 'Rich Seam'],
  ['Workshop', 'Warped Boards', 'Woodworm Scare', 'Seasoned Lumber', "Master Joiner's Visit"],
  ['Tailor', 'Moth Season', 'Dye Spill', 'Fine Flax', 'Silk Caravan'],
  ['Smithy', 'Damp Coal', 'Cracked Anvil', 'Good Draught', 'Forge Fever'],
  ['Alchemy Lab', 'Cloudy Vials', 'Volatile Batch', 'Clear Spring', 'Inspired Brew'],
  ['Apothecary', 'Spoiled Tinctures', 'Mislabelled Jars', 'Fresh Herbs', 'Steady Hands'], // D-1070
  ['Kitchen', 'Smoky Hearth', 'Grease Fire Scare', 'Sharp Knives', "Cook's Inspiration"],
  ['Shrine', 'Quiet Prayers', 'Doubt Among the Faithful', 'Pilgrim Visit', 'Blessed Week'],
  ['Laboratory', 'Static Haze', 'Short-Circuited Coils', 'Charged Air', 'Storm Overhead'],
];
/** [need, Drain ×2, Met free] (design/events.md "Names: needs"). */
const NEED_NAMES: [string, string, string][] = [
  ['Hygiene', 'Mud Season', 'Bath Day'], ['Food', 'Hungry Week', 'Feast Day'], ['Drink', 'Heat Wave', 'Open Cellar'],
  ['Clothing', 'Cold Snap', 'Clothing Drive'], ['Entertainment', 'Dull Week', 'Festival Week'], ['Medicine', 'Cough Season', "Healer's Fair"],
];

const lower = (s: string): string => s.toLowerCase();
const OUT_FLAVOR = {
  'down.mild': (b: string) => `Something is off at the ${b}: a little less comes out of it this week.`,
  'down.strong': (b: string) => `The ${b} is in real trouble this week: half of what it would make is gone.`,
  'up.mild': (b: string) => `The ${b} has a good week: a little more comes out of it.`,
  'up.strong': (b: string) => `The ${b} is blessed this week: half again as much comes out of it.`,
};

function build(): EventDef[] {
  const out: EventDef[] = [];
  for (const [b, dm, ds, um, us] of BUILDING_NAMES) {
    const t = `building:${b}`;
    out.push({ id: `out.${lower(b)}.down.mild`, title: dm, good: false, key: 'outputMild', target: t, effect: { kind: 'output', building: b, dir: -1, tier: 'mild' }, flavor: OUT_FLAVOR['down.mild'](b) });
    out.push({ id: `out.${lower(b)}.down.strong`, title: ds, good: false, key: 'outputStrong', target: t, effect: { kind: 'output', building: b, dir: -1, tier: 'strong' }, flavor: OUT_FLAVOR['down.strong'](b) });
    out.push({ id: `out.${lower(b)}.up.mild`, title: um, good: true, key: 'outputMild', target: t, effect: { kind: 'output', building: b, dir: 1, tier: 'mild' }, flavor: OUT_FLAVOR['up.mild'](b) });
    out.push({ id: `out.${lower(b)}.up.strong`, title: us, good: true, key: 'outputStrong', target: t, effect: { kind: 'output', building: b, dir: 1, tier: 'strong' }, flavor: OUT_FLAVOR['up.strong'](b) });
  }
  for (const [n, drain, free] of NEED_NAMES) {
    out.push({ id: `need.${lower(n)}.drain`, title: drain, good: false, key: 'needDrain', target: `need:${n}`, effect: { kind: 'drain', need: n }, flavor: `${n} runs down twice as fast this week: everyone draws double.` });
    out.push({ id: `need.${lower(n)}.free`, title: free, good: true, key: 'needFree', target: `need:${n}`, effect: { kind: 'free', need: n }, flavor: `${n} is seen to for free this week: every item is out and nothing is drawn from the stock.` });
  }
  out.push(
    { id: 'free.recruit', title: 'Wandering Sellsword', good: true, key: 'freeRecruit', target: 'free:recruit', effect: { kind: 'freeRecruit' }, flavor: 'A sellsword turns up at the gate and asks for no fee to be met.' },
    { id: 'free.goods', title: 'Windfall Cart', good: true, key: 'freeGoods', target: 'free:goods', effect: { kind: 'freeGoods' }, flavor: 'A cart overturned on the road and its load is yours for the taking.' },
    { id: 'free.unknown', title: 'Found Cache', good: true, key: 'freeUnknown', target: 'free:unknown', effect: { kind: 'freeUnknown' }, flavor: 'Someone has found a sealed cache near the fort and left it at your door.' },
    { id: 'danger.foul', title: 'Foul Weather', good: false, key: 'foulWeather', target: 'quest', effect: { kind: 'foulWeather' }, flavor: 'Storms roll over the roads and the foes press harder for it.' },
    { id: 'danger.moon', title: 'Blood Moon', good: false, key: 'bloodMoon', target: 'quest', effect: { kind: 'bloodMoon' }, flavor: 'A red moon rises and more of them come out, and angrier.' },
    { id: 'danger.fog', title: 'Dread Fog', good: false, key: 'dreadFog', target: 'quest', effect: { kind: 'dreadFog' }, flavor: 'A cold fog lies on the road; whoever goes out is worn thin before the first blow.' },
    { id: 'boon.omens', title: 'Favourable Omens', good: true, key: 'questBoon', target: 'quest', effect: { kind: 'omens' }, flavor: 'The signs are good: patrons pay more for work done this week.' },
    { id: 'boon.hero', title: "Hero's Welcome", good: true, key: 'questBoon', target: 'quest', effect: { kind: 'hero' }, flavor: 'The roads cheer your name and the foes lose their nerve.' },
    { id: 'market.washed', title: 'Washed-Out Road', good: false, key: 'marketBad', target: 'market', effect: { kind: 'washedRoad' }, flavor: 'The road to market is mud and half the traders stayed home.' },
    { id: 'market.merchant', title: 'Travelling Merchant', good: true, key: 'marketGood', target: 'market', effect: { kind: 'merchant' }, flavor: 'A merchant sets up a stall for the week, no Trader needed.' },
    { id: 'inn.caravan', title: 'Mercenary Caravan', good: true, key: 'marketGood', target: 'inn', effect: { kind: 'caravan' }, flavor: 'A caravan of sellswords passes by and one wants a word.' },
    { id: 'inn.quiet', title: 'Quiet Road', good: false, key: 'marketBad', target: 'inn', effect: { kind: 'quietRoad' }, flavor: 'Nobody travels this week and nobody comes to the Inn.' },
  );
  return out;
}

export const EVENTS: readonly EventDef[] = build();

/**
 * D-0603 (designer: "a one time event that happens when inn is first opened (free recruits)", "same with market", "(it happens
 * the next week)"): the key events, one row each. Never in the weekly draw (EVENTS); the director fires each once (keysDone).
 * Its `target` keeps the week's draw off the same target that week (one event per target a week).
 */
export const KEY_EVENTS: readonly KeyEventDef[] = [
  { id: 'key.inn', title: 'The Inn Opens', good: true, key: 'freeRecruit', target: 'inn', milestone: { built: 'Inn' }, effect: { kind: 'freeRecruit' }, times: 2,
    flavor: 'Word of a new Inn travels the roads, and two sellswords are first through the door, asking no fee to be met.' },
  { id: 'key.market', title: 'Market Day', good: true, key: 'marketGood', target: 'market', milestone: { built: 'Market' }, effect: { kind: 'merchant' },
    flavor: 'The new Market opens with a fair: a visiting merchant sets up a stall for the week, no Trader needed.' },
  // D-0970 (the designer: "when it open should instead spawn an event next week like market that give a free consumable"): one
  // Uncommon consumable (the artifact), once a game; its line explains the Inventory
  { id: 'key.warehouse', title: 'The Warehouse Opens', good: true, key: 'freeUnknown', target: 'free:item', milestone: { built: 'Warehouse' }, effect: { kind: 'freeItem' },
    flavor: 'The new Warehouse opens its doors, and a trader leaves a gift on its first shelf. The Inventory holds your consumables now: rare things used up in one click to grow a unit you have, or to steer an Unknown before it is opened. Pick one in the Inventory, then its target.' },
];

export const EVENT_BY_ID: Readonly<Record<string, EventDef>> = Object.fromEntries([...EVENTS, ...KEY_EVENTS].map(e => [e.id, e]));
