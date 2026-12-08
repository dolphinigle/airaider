// D-1122 (D-1103 points 337, 395, 396, 409, 411-424): the nine factions, one per race, as a scenario sets them. Copied from the
// ROSTER block of docs/design/factions.artifact.html (the accepted roster, point 424); change it there first. Each row is what a
// scenario sets (name, home, leader, envoy, story, how its work arrives, its voice and a sample line, its banner's colours and mark)
// and its favours (its loot lean, its skills, traits, backgrounds, style, favoured goods by tier, its one T5 blueprint). Its loot
// table is derived from the row (engine/factions loot.ts, points 426-430), never hand-made. "No faction" is the tenth, flavour only.

import type { Race } from './content';
import ledgerJson from './ledger.json';

/** A faction's loot lean (point 411): one of the six plain loot rows, XP items, Items, or none (null). */
export type LootLean = 'Gold' | 'Goods' | 'Recruit ticket' | 'Captive ticket' | 'Relic ticket' | 'Lootbox' | 'XP items' | 'Items' | null;

/** A faction's colour scheme (FactionDef.colors). */
export interface FactionColors { main: string; accent: string; light: string; ink: string }
export interface FactionDef {
  id: string;              // short stable id (choice ids use the faction's place in FACTIONS)
  name: string;
  race: Race;              // the race its rewards are coded for (point 396: race is not its identity)
  home: string;
  leader: string;
  envoy: string;
  story: string;
  form: string;            // how its work arrives
  voice: string;           // how it talks
  line: string;            // a sample work offer in its voice
  banner: [string, string]; // its banner's two colours (point 414: the real game draws the flag; the prototype a code-drawn stand-in)
  mark: string;            // the banner's mark in words
  /** D-1103 point 1261 (the designer: "add color scheme to each faction -- so we can make them consistent for quest color, and tile color in
   *  embassy, etc"): the one source of a faction's colours away from its flag. `main` fills (a poster's ribbon, the map's tint), `accent`
   *  edges it (the ribbon's rules, a poster's frame), `light` is its ground (a poster's paper, a quest tab, its Embassy tile and chips),
   *  `ink` the text on that ground (light on the two dark grounds). */
  colors: FactionColors;
  lean: LootLean;
  skills: string[];        // its favoured skills: its own specific raises and Skill XP (the item lean, point 411)
  traits: string[];
  backgrounds: string[];
  styles: string[];
  goodsFrom: string[];     // D-1103 points 599-600: the production buildings whose goods it favours (each of the 16 has one home)
  goods: Record<1 | 2 | 3 | 4, string[]>; // favoured goods by tier: every good its goodsFrom buildings make (factionGoods; D-1136 replaced point 411's temporary lists)
  t5: string;              // the one building its 1000 step's T5 blueprint opens (point 409)
}

/** D-1103 points 599-600 (D-1136): a faction's favoured goods by tier are every good its goodsFrom production buildings make (the page's PLAN,
 *  through the ledger), less the goods the default company never makes; a tier with none draws its lower goods (point 378). */
function factionGoods(from: readonly string[]): Record<1 | 2 | 3 | 4, string[]> {
  const out: Record<1 | 2 | 3 | 4, string[]> = { 1: [], 2: [], 3: [], 4: [] };
  for (const g of (ledgerJson as unknown as { goods: { name: string; tier: 1 | 2 | 3 | 4; notMade?: boolean; sources: { building: string }[] }[] }).goods)
    if (!g.notMade && g.sources.some(x => from.includes(x.building))) out[g.tier].push(g.name);
  return out;
}

const ROWS: readonly Omit<FactionDef, 'goods'>[] = [
  { id: 'jarldom', name: 'Northern Jarldom', race: 'northerner', home: 'A snow city in the northern mountains',
    leader: 'Jarl', envoy: 'A shieldbearer',
    story: 'A cold mountain city ruled by its Jarl from a great timber hall. Its people are sailors, soldiers and fighters who settle quarrels with steel and keep their word. The Jarl sends a shieldbearer with each request, and pays in silver and in young fighters who want to see the world.',
    form: 'Spoken at the gate by the shieldbearer, who will not come inside.',
    voice: 'Short and blunt. The job, the danger, the pay; nothing else.',
    line: 'Jarl Hrolf sends me. Raiders at the east pass. Bring blades. Silver when it is done.',
    banner: ['#4a5560', '#f1f1ec'], mark: 'crossed white axes on slate',
    colors: { main: '#4a5560', accent: '#f1f1ec', light: '#d3d9df', ink: '#2a1c08' },
    lean: 'Recruit ticket', skills: ['Melee', 'Leadership', 'Animal Handling'], traits: ['Tough', 'Brave'],
    backgrounds: ['Soldier', 'Officer', 'Sailor'], styles: ['Rustic'],
    goodsFrom: ['Pasture'],
    t5: 'Training Ground' },
  { id: 'kingdom', name: 'Western Kingdom', race: 'westerner', home: 'The royal castle',
    leader: 'King', envoy: 'A knight of the court',
    story: 'An old kingdom of castles, knights and noble houses. The King rules from the royal castle with a court that loves fine clothes, good manners and long talks. A knight of the court carries his requests, always politely and always under seal.',
    form: 'A sealed letter, written as a royal decree and read aloud by the knight.',
    voice: 'Formal and grand, in the King’s own voice: "hereby", "His Majesty", titles in full.',
    line: 'By royal decree of His Majesty King Aldric the Second: the company is hereby called upon to clear the bandits from the King’s road. A fitting reward shall be paid upon completion. Sealed this day at the royal castle.',
    banner: ['#1f3a5f', '#d9b44a'], mark: 'a gold lion on blue',
    colors: { main: '#1f3a5f', accent: '#d9b44a', light: '#c9d6e8', ink: '#2a1c08' },
    lean: 'Gold', skills: ['Negotiation', 'Tailoring'], traits: ['Gregarious', 'Honest'],
    backgrounds: ['Merchant', 'Noble', 'Knight'], styles: ['Medieval'],
    goodsFrom: ['Tailor'],
    t5: 'Tailor' },
  { id: 'empire', name: 'Eastern Empire', race: 'easterner', home: 'The imperial palace',
    leader: 'Empress', envoy: 'A court scribe',
    story: 'A vast and very old empire, ruled by the Empress from the imperial palace. Its court is full of scholars, physicians and mages, and nothing happens there without a letter. Her requests come through a court scribe, written out with great care.',
    form: 'A long scroll in fine brushwork, brought by the scribe, who waits while it is read.',
    voice: 'Very polite and indirect. Greets at length, praises the reader, asks humbly.',
    line: 'To the honoured captain, greetings from the imperial palace. Her Radiance the Empress has heard of your company’s skill, and wonders, humbly, whether you might look into a small trouble on the river road.',
    banner: ['#8e2a2a', '#1b1b1b'], mark: 'a paper lantern on crimson',
    colors: { main: '#8e2a2a', accent: '#1b1b1b', light: '#ecc6c0', ink: '#2a1c08' },
    lean: 'Items', skills: ['Alchemy', 'Doctor', 'Magic'], traits: ['Clever', 'Calm'],
    backgrounds: ['Physician', 'Wizard', 'Monk'], styles: ['Japanese'],
    goodsFrom: ['Alchemy Lab', 'Apothecary', 'Mage Tower'],
    t5: 'Alchemy Lab' },
  { id: 'isles', name: 'Southern Isles', race: 'southerner', home: 'The great harbour city of the tropics',
    leader: 'Prince of the Isles', envoy: 'A trade captain',
    story: 'Sunny island cities with busy harbours, big markets and bigger feasts. The Prince of the Isles rules from the largest port, and the island ships carry fruit, grain and pottery up and down the coast. A trade captain brings the requests, usually with something to eat.',
    form: 'Shouted from the deck of a ship, or across the yard, by the trade captain.',
    voice: 'A pirate captain, for fun: "ahoy", "ye", "be", loud and cheerful.',
    line: 'Ahoy, friend! There be smugglers in the north cove, and the Prince wants ’em gone. Fair pay, and a barrel of rum for yer trouble. What say ye?',
    banner: ['#d99a2b', '#1f7a73'], mark: 'a sun over waves on saffron',
    colors: { main: '#d99a2b', accent: '#1f7a73', light: '#f3d9a4', ink: '#2a1c08' },
    lean: 'Goods', skills: ['Cooking', 'Crafting'], traits: ['Diligent', 'Kind'],
    backgrounds: ['Farmer', 'Cook', 'Artisan'], styles: ['Tropical'],
    goodsFrom: ['Kitchen', 'Workshop'],
    t5: 'Kitchen' },
  { id: 'tribes', name: 'Wolfkin Tribes', race: 'wolfkin', home: 'The hunting camps of the deep forest',
    leader: 'Chieftain', envoy: 'A warrior',
    story: 'Wolfkin tribes who follow the hunt through the deep forest, moving camp with the seasons. The Chieftain leads because nobody hunts better. A warrior brings each request, and the tribes trust only those who have bled beside them.',
    form: 'Said once by the warrior at the edge of camp, who leaves a fang as a token.',
    voice: 'Few words, no small talk. Talks like a hunter: the prey, the place, the pack.',
    line: 'Big beast. North woods. Chieftain says you hunt with us.',
    banner: ['#7a6450', '#e8e0cc'], mark: 'a bone fang on brown-grey',
    colors: { main: '#7a6450', accent: '#e8e0cc', light: '#ddd0bf', ink: '#2a1c08' },
    lean: null, skills: ['Survival', 'Athletics'], traits: ['Nimble', 'Patient'],
    backgrounds: ['Bandit', 'Freed Thrall', 'Witch'], styles: ['Tribal'],
    goodsFrom: ["Hunter's Lodge", 'Work Yard'],
    t5: "Hunter's Lodge" },
  { id: 'bazaar', name: 'Catfolk Bazaar', race: 'catfolk', home: 'The market at the desert oasis',
    leader: 'Bazaar Master', envoy: 'A fence',
    story: 'A huge market at a desert oasis, where caravans stop and anything can be bought. The Bazaar Master takes a cut of every deal and knows every secret in it. A fence brings the jobs, quietly, usually after dark.',
    form: 'Whispered by the fence in a dark corner, or slipped under the door as a note.',
    voice: 'Sly and friendly. Hints, winks, never says the whole thing out loud.',
    line: 'Psst. A little bird says a merchant’s caravan carries something it should not. Bring it to me, and nobody asks questions. Deal?',
    banner: ['#5b2a6e', '#d9b44a'], mark: 'a gold key on violet',
    colors: { main: '#5b2a6e', accent: '#d9b44a', light: '#dccbe6', ink: '#2a1c08' },
    lean: 'Lootbox', skills: ['Roguery', 'Artistry'], traits: ['Deceitful', 'Handsome'],
    backgrounds: ['Thief', 'Entertainer', 'Assassin'], styles: ['Arabesque'],
    goodsFrom: ['Brewery', 'Atelier'],
    t5: 'Salon' },
  { id: 'woods', name: 'Elven Woods', race: 'elf', home: 'The city in the great trees',
    leader: 'Elder', envoy: 'An emissary',
    story: 'An elven city built high in the branches of great trees. The Elder has led it for longer than anyone remembers, and its archers and sages keep the old lore. An emissary of the woods brings their requests, which start small.',
    form: 'The emissary is simply there one evening, by the fire, and no guard saw them come. Sometimes only a pale leaf is left, the words written on it.',
    voice: 'A short prophecy in verse, like a line of an old song: two rhymed lines, no more.',
    line: 'When the moon is thin and the river black, / the barrow wakes. The fort shall put it back.',
    banner: ['#e9ece4', '#3f6b3a'], mark: 'a green leaf on white',
    colors: { main: '#3f6b3a', accent: '#e9ece4', light: '#cfe0c8', ink: '#2a1c08' },
    lean: 'XP items', skills: ['Nature', 'Lore', 'Ranged'], traits: ['Sharp-eyed', 'Quiet'],
    backgrounds: ['Scholar', 'Shaman', 'Hunter'], styles: ['Elven'],
    goodsFrom: ['Farm', 'Scriptorium'],
    t5: 'Library' },
  { id: 'throne', name: 'Dragon Throne', race: 'dragonkin', home: 'The vaults inside the mountain',
    leader: 'Hoardlord', envoy: 'An appraiser',
    story: 'Proud dragonkin houses carved into a mountain, full of forges, fire shrines and vaults. The Hoardlord rules because that vault is the deepest. Requests come through an appraiser, who writes down the price of everything.',
    form: 'A written contract with a number, a list and a price, brought by the appraiser.',
    voice: 'Exact and dry, like a ledger. Numbers, weights and terms; no feelings.',
    line: 'Contract 4,112. Item: one blue gem, three grains, stolen. Task: recover and return. Fee: weighed in gold on delivery. For the Hoardlord.',
    banner: ['#1d1d1d', '#d9672b'], mark: 'an ember in a locked chest on black',
    colors: { main: '#1d1d1d', accent: '#d9672b', light: '#585858', ink: '#fffaf0' },
    lean: 'Relic ticket', skills: ['Smithing', 'Spirit'], traits: ['Proud', 'Greedy'], // D-1178: the lean was the Material ticket
    backgrounds: ['Smith', 'Priest', 'Apprentice'], styles: ['Ancient'],
    goodsFrom: ['Smithy', 'Shrine'],
    t5: 'Smithy' },
  { id: 'horde', name: 'Orc Horde', race: 'orc', home: 'The war camp, always on the move',
    leader: 'Warchief', envoy: 'A slave trader',
    story: 'Orc warbands that raid and roam under one Warchief, who keeps the title by winning. They sell what they take, people included, and respect anyone who fights well. A slave trader brings their offers, with a wagon of cages behind.',
    form: 'Shouted by the slave trader from the wagon, cages rattling behind.',
    voice: 'Crude and loud. Simple words, bad grammar, all business.',
    line: 'Oi! Warchief got a job. River village don’t pay tribute no more. Go remind ’em. Bring back anybody, I buy ’em.',
    banner: ['#2e3430', '#c0281f'], mark: 'a red tusk on iron black',
    colors: { main: '#2e3430', accent: '#c0281f', light: '#646966', ink: '#fffaf0' },
    lean: 'Captive ticket', skills: ['Intimidation', 'Mining'], traits: ['Scarred', 'Wrathful'],
    backgrounds: ['Thug', 'Mercenary', 'Laborer'], styles: ['Martial'],
    goodsFrom: ['Mine'],
    t5: 'Mine' },
];
export const FACTIONS: readonly FactionDef[] = ROWS.map(f => ({ ...f, goods: factionGoods(f.goodsFrom) }));

/** Point 349, 425: the tenth, flavour only: no favour gained or lost. Every quest, request and event before the Embassy, and a factionless merc. */
export const NO_FACTION = 'No faction';
export const FACTION: Record<string, FactionDef> = Object.fromEntries(FACTIONS.map(f => [f.id, f]));
/** The faction a race's rewards are coded for (point 396: one faction per race in the starting set). */
export const FACTION_OF_RACE: Partial<Record<Race, FactionDef>> = Object.fromEntries(FACTIONS.map(f => [f.race, f]));
