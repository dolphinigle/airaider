// Fallback text for the campaign (no AI in v4 until step 4): quest cards, node lines, check results, run ends, tickets, recruits.
// Voice: arcade callouts (quests.md Text, D-0123, D-0132): a card hook = the situation + a short order with "!"; one line per moment,
// "!" only when something jumps out; results are a plain sentence of what the merc did; the engine prints every tag and number.
// Step 4 swaps these for AI lines delivered as commands; everything text-shaped lives here so that swap touches one module.

import * as R from '../rng';
import type { RngState } from '../rng';
import type { CheckFail, CheckPass, NodeKind, QuestLength, Ticket, TokenKind } from '../types';

/** 'a' or 'an' before a word, by its first letter */
export const an = (w: string): string => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
const cap = (w: string): string => w.charAt(0).toUpperCase() + w.slice(1);

// ------------------------------------------------------------ fixed engine icons (D-0123)

export const FAMILY_EMOJI: Record<string, string> = { Bandits: '🏴', Cult: '🕯', Undead: '💀', Beasts: '🐺', Constructs: '⚙' };
export const NODE_EMOJI: Record<NodeKind | 'hidden', string> = { fight: '⚔', check: '🎲', room: '🏰', boss: '👑', rest: '⛺', hidden: '❓' };
export const SKILL_EMOJI: Record<string, string> = {
  Athletics: '🧗', Survival: '🏕', Perception: '👁', Thievery: '🗝', Streetwise: '🏘', Persuasion: '🗣', Intimidation: '😠', Lore: '📜',
  Smithing: '⚒', Engineering: '🔧', Cooking: '🍲', Stealth: '🥷', Doctor: '⚕', Alchemy: '⚗', Leadership: '📯', 'Animal Companion': '🐕',
  Warfare: '🚩', Performance: '🎻', Carousing: '🍺', Fire: '🔥', Frost: '❄', Lightning: '⚡', Holy: '✨', Dark: '🌑',
};
export const GOAL_EMOJI: Record<string, string> = { clear: '🗡', rescue: '🆘', retrieve: '📦', hunt: '🎯', destroy: '💥', stop: '✋' };
export const LENGTH_EMOJI: Record<QuestLength, string> = { Short: '·', Medium: '··', Marathon: '···' };
/** the healing point's line (D-0249: the engine's for now; an AI line can come later) */
export const REST_LINE = '⛺ A quiet spot to catch your breath. The squad patches up.';

// ------------------------------------------------------------ places: each fits a few check skills (quests.md: one named skill fitting the place)

export interface Place { name: string; emoji: string; skills: string[] }
export const PLACES: Place[] = [
  { name: 'Chapel', emoji: '⛪', skills: ['Athletics', 'Lore', 'Perception', 'Thievery'] },
  { name: 'Crypt', emoji: '⚰', skills: ['Lore', 'Perception', 'Thievery', 'Stealth'] },
  { name: 'Mine', emoji: '⛏', skills: ['Engineering', 'Athletics', 'Smithing', 'Survival'] },
  { name: 'Forest Road', emoji: '🌲', skills: ['Survival', 'Perception', 'Animal Companion', 'Stealth', 'Athletics'] },
  { name: 'Bridge', emoji: '🌉', skills: ['Engineering', 'Athletics', 'Intimidation'] },
  { name: 'Marsh', emoji: '🐸', skills: ['Survival', 'Alchemy', 'Doctor', 'Athletics', 'Cooking'] },
  { name: 'Manor', emoji: '🏚', skills: ['Thievery', 'Persuasion', 'Lore', 'Stealth', 'Performance'] },
  { name: 'Harbor', emoji: '⚓', skills: ['Streetwise', 'Athletics', 'Persuasion', 'Carousing', 'Intimidation'] },
  { name: 'Caves', emoji: '🕳', skills: ['Survival', 'Perception', 'Athletics'] },
  { name: 'Watchtower', emoji: '🗼', skills: ['Athletics', 'Warfare', 'Engineering', 'Perception', 'Leadership'] },
  { name: 'Farmstead', emoji: '🌾', skills: ['Cooking', 'Animal Companion', 'Persuasion', 'Survival', 'Doctor'] },
  { name: 'Old Fort', emoji: '🏯', skills: ['Warfare', 'Engineering', 'Smithing', 'Leadership', 'Intimidation'] },
  { name: 'Sewers', emoji: '🐀', skills: ['Streetwise', 'Thievery', 'Alchemy', 'Survival', 'Stealth'] },
  { name: 'Market Town', emoji: '🏘', skills: ['Streetwise', 'Persuasion', 'Intimidation', 'Carousing', 'Performance'] },
];
const ADJ = ['Drowned', 'Burning', 'Silent', 'Broken', 'Hollow', 'Black', 'Red', 'Sunken', 'Rotten', 'Howling', 'Cursed', 'Frozen', 'Lost', 'Crooked'];
/** quest-wide keyword atoms (D-0132): single words the engine deals two of, so cards vary (findings: variety comes from dealt inputs) */
export const ATOMS = [
  'bells', 'fog', 'rats', 'blood', 'gold', 'smoke', 'bones', 'rain', 'debt', 'fever', 'wolves', 'ash', 'salt', 'oath', 'mud', 'iron',
  'wedding', 'funeral', 'harvest', 'tithe', 'ransom', 'feud', 'flood', 'drought', 'famine', 'plague', 'curse', 'prophecy', 'eclipse',
  'comet', 'storm', 'snow', 'thaw', 'wine', 'ale', 'honey', 'silk', 'spices', 'coins', 'ledger', 'map', 'key', 'crown', 'banner',
  'statue', 'mirror', 'mask', 'lantern', 'candles', 'hymn', 'drums', 'masks', 'puppets', 'circus', 'pilgrims', 'orphans', 'widow',
  'twins', 'bride', 'heir', 'monk', 'witch', 'smuggler', 'deserter', 'hostage', 'traitor', 'bounty', 'contract', 'wager', 'duel',
  'riddle', 'secret', 'letter', 'egg', 'antler', 'crows', 'moths', 'eels', 'spiders', 'horses', 'goats', 'bees', 'mushrooms', 'roots',
  'thorns', 'moss', 'well', 'mill', 'kiln', 'quarry', 'gallows', 'shrine', 'orchard', 'vineyard', 'tannery', 'glassworks', 'beacon',
];
export const GOALS = ['clear', 'rescue', 'retrieve', 'hunt', 'destroy', 'stop'];
/** single words the engine deals for a recruit's habit today (designer 2026-10-25: more dealt words for varied recruits); things and pastimes, never traits */
export const HABITS = [
  'knots', 'whittling', 'dice', 'cards', 'birds', 'stars', 'tea', 'pipe', 'hymns', 'ballads', 'letters', 'ledgers', 'maps', 'knives', 'boots',
  'beard', 'braids', 'rings', 'coins', 'bread', 'onions', 'garlic', 'snuff', 'cats', 'dogs', 'horses', 'pigeons', 'frogs', 'beetles', 'flowers',
  'herbs', 'pebbles', 'feathers', 'teeth', 'scars', 'tattoos', 'prayers', 'curses', 'jokes', 'riddles', 'rhymes', 'whistling', 'humming', 'counting',
  'sleep', 'dreams', 'mirrors', 'candles', 'ash', 'rust', 'oil', 'polish', 'needles', 'thread', 'buttons', 'bells', 'chalk', 'charcoal', 'ink',
];
/** keepsakes the engine deals for a recruit's image line (D-0149: the AI adds hair, a keepsake, wear; a dealt word keeps them varied) */
export const KEEPSAKES = [
  'locket', 'wolf-tooth necklace', 'ring', 'ribbon', 'feather', 'dice', 'coin', 'whistle', 'pipe', 'flask', 'charm', 'bead string', 'key',
  'bell', 'shell', 'compass', 'letter', 'doll', 'medal', 'bird skull', 'rosary', 'bear-claw charm', 'scarf', 'spoon', 'comb', 'map', 'mask',
  'drinking horn', 'button', 'pressed flower', 'chess piece', 'fish hook', 'broken arrow', 'tin soldier', 'lucky stone', 'earring', 'prayer book',
];
/** first letters the engine deals for a recruit's name (a cheap model's names collapse onto a few sounds per race otherwise) */
export const INITIALS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'W', 'Y', 'Z'];
/** a culture's own name openings where INITIALS doesn't fit its names (Japanese names open on these syllables, never on B, C, D, L, P, V…) */
export const INITIALS_FOR: Record<string, string[]> = {
  eastern: ['A', 'E', 'I', 'O', 'U', 'Ka', 'Ki', 'Ko', 'Sa', 'Shi', 'Su', 'Ta', 'To', 'Chi', 'Na', 'No', 'Ha', 'Hi', 'Ma', 'Mi', 'Mo', 'Ya', 'Yu', 'Yo', 'Ri', 'Ryo', 'Ren', 'Kei'],
};
/** base stuff words the engine deals for a material's name (variety from dealt inputs; working, step 4) */
export const MATERIAL_STUFF = [
  'iron', 'bronze', 'steel', 'copper', 'pewter', 'bone', 'horn', 'antler', 'hide', 'leather', 'scale', 'chitin', 'shell', 'oak', 'ash wood',
  'yew', 'silk', 'wool', 'linen', 'felt', 'glass', 'stone', 'amber', 'jet', 'feather', 'resin',
];

const FOE_WORD: Record<string, string> = { Bandits: 'Bandits', Cult: 'Cultists', Undead: 'The dead', Beasts: 'Beasts', Constructs: 'Iron things' };
const CAPTIVE = ['A merchant', "The miller's son", 'A priest', 'A scout', 'A tax collector', "The reeve's daughter"];
const ITEM = ['The tax chest', "The bishop's relic", 'A wagon of grain', 'The guild ledger', 'A sword from the armory'];
const SPREAD = ['fog', 'rot', 'fever', 'smoke', 'ash', 'sickness'];
const PLOT = ['a ritual', 'a raid on the village', 'an ambush on the road', 'a ransom'];
const HOOK: Record<string, (r: RngState, p: string, f: string) => string> = {
  clear: (r, p, f) => `${FOE_WORD[f] ?? f} hold the ${p.toLowerCase()}. Clear them out!`,
  rescue: (r, p, f) => `${R.pick(r, CAPTIVE)} is trapped in the ${p.toLowerCase()} with ${(FOE_WORD[f] ?? f).toLowerCase()}. Get them out!`,
  retrieve: (r, p, f) => `${R.pick(r, ITEM)} was taken into the ${p.toLowerCase()} by ${(FOE_WORD[f] ?? f).toLowerCase()}. Bring it back!`,
  hunt: (r, p, f) => `${FOE_WORD[f] ?? f} come out of the ${p.toLowerCase()} every night. Hunt them down!`,
  destroy: (r, p, f) => `Something in the ${p.toLowerCase()} spreads ${R.pick(r, SPREAD)}. ${FOE_WORD[f] ?? f} guard it. Destroy it!`,
  stop: (r, p, f) => `${FOE_WORD[f] ?? f} in the ${p.toLowerCase()} are planning ${R.pick(r, PLOT)}. Stop them!`,
};

/** the quest-wide atoms and the card text (title, hook, emoji) for a quest */
export function questCard(r: RngState, place: Place, family: string, goal: string, shownTitles: string[] = []): { atoms: string[]; title: string; hook: string; emoji: string } {
  const atoms = R.shuffle(r, ATOMS).slice(0, 2);
  const adj = ADJ.filter(a => !shownTitles.some(t => t.split(' ').includes(a))); // no adjective twice on one board
  return { atoms, title: `The ${R.pick(r, adj.length ? adj : ADJ)} ${place.name}`, hook: HOOK[goal]!(r, place.name, family), emoji: place.emoji };
}

// ------------------------------------------------------------ node lines

const FIGHT_VERB = ['block the way!', 'jump out of the dark!', 'are waiting around the corner!', 'charge!', 'come screaming in!'];
export const PLURAL: Record<string, string> = { Bandits: 'Bandits', Cult: 'Cultists', Undead: 'Undead', Beasts: 'Beasts', Constructs: 'Constructs' };
/** fights are written as family and count ("3 Undead"); the fight screen shows exactly who (quests.md Text) */
export function fightLine(r: RngState, family: string, count: number, kind: NodeKind): string {
  const e = FAMILY_EMOJI[family] ?? '⚔', fam = PLURAL[family] ?? family;
  if (kind === 'room') return `${e} A room full of ${fam}! ${count} of them.`;
  if (kind === 'boss') return `${e} The boss and its gun crew! ${count} ${fam}.`;
  return `${e} ${count} ${fam} ${R.pick(r, FIGHT_VERB)}`;
}

/** per skill: the situation, what the merc does on a pass, how the attempt fails ({m} = the merc); the fail's cost comes from FAIL_COST */
const CHECKS: Record<string, [string, string, string]> = {
  Athletics: ['The way on is up a crumbling wall. Someone has to climb it.', '{m} climbs up and drops a rope.', "{m} can't get a grip."],
  Survival: ['The trail splits in three. Someone has to read the tracks.', '{m} finds the right trail.', '{m} leads the squad in a circle.'],
  Perception: ['Something is wrong with this corridor. Someone has to look closer.', '{m} spots the tripwire in time.', '{m} sees nothing wrong.'],
  Thievery: ['A locked iron door. Someone has to pick it.', '{m} picks the lock in a few breaths.', "{m} can't crack the lock."],
  Streetwise: ['Nobody here will talk. Someone has to find the right person.', '{m} finds a man who knows the way.', '{m} asks the wrong man.'],
  Persuasion: ['A frightened guard bars the gate. Someone has to talk him down.', '{m} talks him into opening up.', "{m} can't talk him down."],
  Intimidation: ['A smuggler knows the way in. Someone has to make him talk.', '{m} leans in and he talks.', '{m} growls and he laughs.'],
  Lore: ['Old runes cover the door. Someone has to read them.', '{m} reads the runes and the door opens.', '{m} reads the runes wrong.'],
  Smithing: ['A rusted portcullis blocks the way. Someone has to break the hinges.', '{m} knocks the hinges loose.', "{m} can't budge the hinges."],
  Engineering: ['The old lift is jammed. Someone has to fix it.', '{m} gets the lift running.', "{m} can't fix the lift. The squad climbs."],
  Cooking: ['Everyone is starving and the food smells off. Someone has to cook it.', '{m} makes a meal everyone keeps down.', '{m} burns the meal.'],
  Stealth: ['Guards sleep by the only door. Someone has to sneak past.', '{m} slips past without a sound.', '{m} kicks a bucket.'],
  Doctor: ['A wounded scout lies in the road. Someone has to patch him up.', '{m} saves him, and he points the way.', "{m} can't save him."],
  Alchemy: ['A wall of green fumes. Someone has to mix a counter-brew.', '{m} brews something that clears the air.', '{m} mixes it wrong.'],
  Leadership: ['The hired porters want to run. Someone has to rally them.', '{m} gives a speech and they stay.', '{m} shouts and they scatter.'],
  'Animal Companion': ['A guard dog blocks the path. Someone has to calm it.', '{m} calms the dog. It follows the squad.', "{m} can't calm the dog."],
  Warfare: ['The old defenses are still standing. Someone has to find the weak point.', '{m} finds the gap in the wall.', '{m} picks the wrong spot.'],
  Performance: ['A crowd blocks the street. Someone has to draw them off.', '{m} plays a tune and the crowd follows.', '{m} gets booed off.'],
  Carousing: ['The gatekeeper is drinking. Someone has to out-drink him.', '{m} drinks him under the table.', '{m} passes out first.'],
  Fire: ['Thick webs fill the passage. Someone has to burn them.', '{m} burns a clean path.', "{m} can't get the webs to catch."],
  Frost: ['A river cuts the path. Someone has to freeze it.', '{m} freezes a bridge of ice.', '{m} freezes it too thin.'],
  Lightning: ['A dead mechanism needs a spark. Someone has to give it one.', '{m} jolts it back to life.', "{m} can't raise a spark."],
  Holy: ['A cursed shrine pulses with dread. Someone has to bless it.', '{m} speaks the rite and the dread lifts.', '{m} falters mid-rite.'],
  Dark: ['A ghost guards the stair. Someone has to bargain with it.', '{m} strikes a deal with the ghost.', '{m} botches the deal.'],
};
const FAIL_COST: Record<CheckFail, string> = { hurt: '{m} gets hurt.', stress: 'It shakes {m}.', harder: 'The foes ahead hear it.' };
export function checkLines(skill: string, fail: CheckFail): { line: string; pass: string; fail: string } {
  const c = CHECKS[skill] ?? ['Something stands in the way. Someone has to deal with it.', '{m} deals with it.', '{m} fails.'];
  return { line: `${SKILL_EMOJI[skill] ?? '🎲'} ${c[0]}`, pass: c[1], fail: `${c[2]} ${FAIL_COST[fail]}` };
}
export const withMerc = (line: string, name: string): string => line.replace(/\{m\}/g, name);
/** a card's skill for labels: a support card names its own skill and the attack skill it flips (D-0121 → D-0173) */
export const skillLabel = (a: { skill: string; rider?: { skill?: string } }): string =>
  a.rider?.skill && a.rider.skill !== a.skill ? `${a.rider.skill}, flips ${a.skill}` : a.skill;

const TOKEN_WORD: Partial<Record<TokenKind, string>> = {
  strength: '💪 Strength', block: '🛡 Block', dodge: '💨 Dodge', blessed: '🍀 Blessed', keen: '🗡 Keen', haste: '⏩ Haste',
  weak: '🥀 Weak', vulnerable: '🎯 Vulnerable', cursed: '🕯 Cursed', slow: '⏪ Slow',
};
/** the tag a check outcome prints (the engine prints every number) */
export function passTag(pass: CheckPass, gold: number, token?: TokenKind, ticket?: Pick<Ticket, 'star' | 'level'>): string {
  if (pass === 'gold') return `💰 +${gold}`;
  if (pass === 'ticket') return `🎟 a ${starNum(ticket?.star ?? 1)} recruit ticket${(ticket?.level ?? 1) > 1 ? ` Lv ${ticket!.level}` : ''}`; // D-0276
  if (pass === 'buff') return `${TOKEN_WORD[token!] ?? token} on every goer next fight`;
  if (pass === 'debuff') return `${TOKEN_WORD[token!] ?? token} on every foe next fight`;
  return '❓ next ??? revealed';
}
export function failTag(fail: CheckFail, name: string, pct: number, stress: number): string {
  if (fail === 'hurt') return `❤ ${name} −${Math.round(pct * 100)}%`;
  if (fail === 'stress') return `😰 ${name} +${stress}`;
  return '★ next fight +1★';
}

// ------------------------------------------------------------ run ends and tickets

export function beneathLine(names: string[], level: number, perNode: number): string { return `😤 ${names.join(' and ')} think a Lv ${level} job is beneath them: up to +${perNode} stress a node, more stress taken.`; }
export function startLine(title: string, size: number): string { return `🚩 ${size} mercs set out for ${title}.`; }
export function endLine(outcome: 'win' | 'retreat' | 'wipe', place: string, goal: string): string {
  const done: Record<string, string> = { clear: 'The place is quiet.', rescue: 'The captive walks out with the squad.', retrieve: 'The chest comes home.', hunt: 'The hunt is over.', destroy: 'It burns.', stop: 'The plan is ruined.' };
  if (outcome === 'win') return `🏁 QUEST COMPLETE. ${done[goal] ?? ''}`.trim();
  if (outcome === 'retreat') return `🏳 The squad falls back from the ${place.toLowerCase()}.`;
  return `☠ The squad never comes back from the ${place.toLowerCase()}.`;
}

/** a ticket line says where and how the squad got it, built from the ticket's facts (D-0160) */
export function ticketLine(t: Pick<Ticket, 'kind' | 'star' | 'facts'>, place: string | null): string {
  const where = place ? ` in the ${place.toLowerCase()}` : '';
  if (t.kind === 'recruit') return `🎟 ${cap(an(String(t.facts.race)))} ${String(t.facts.background).toLowerCase()} with ${an(String(t.facts.weapon).toLowerCase())} skill offers to join${where}.`;
  return `🎟 A Lv ${t.facts.level} material (${t.facts.traits} trait${t.facts.traits === 1 ? '' : 's'}) turns up${where}.`;
}

/** a recruit's clipped arcade description (D-0149): who they were, one thing that happened, where they stand now */
export function recruitLine(r: RngState, background: string, race: string): string {
  const happened = ['Survived a shipwreck.', 'Lost a bet.', 'Burned down a barn.', 'Owes the wrong people.', 'Saw a ghost once.', 'Got thrown out of the guild.'];
  const now = ['Now needs the coin.', 'Now hates boats.', 'Now fights for anyone.', 'Now wants a fresh start.', 'Now keeps quiet about it.'];
  return `Ex-${background.toLowerCase()} ${race}. ${R.pick(r, happened)} ${R.pick(r, now)}`;
}

// ------------------------------------------------------------ the base: kits, materials, generic tickets (step 3)

const STARTER_KIT = ['patched leathers and an old blade', 'a dented helm and a borrowed weapon', 'travel gear and a plain weapon', 'a quilted coat and a notched weapon'];
/** a starting kit (equipment.md: Lv 1–2, 1★, no mods); the AI names kits in step 4 */
export function starterKitName(r: RngState): string { return R.pick(r, STARTER_KIT); }

const STUFF: Record<number, string> = { 1: 'iron', 1.5: 'iron', 2: 'steel', 2.5: 'steel', 3: 'darksteel', 3.5: 'darksteel', 4: 'starmetal', 4.5: 'starmetal', 5: 'dragonbone' };
/** a material's name from its traits and star (the AI names it in step 4, D-0143) */
export function materialName(traits: string[], star: number): string { return `${traits.join(' ')} ${STUFF[star] ?? 'iron'}`; }
/** a kit forged from a material keeps its name (the AI names and flavors the kit in step 4, equipment.md) */
export function kitName(material: string): string { return `${material} kit`; }

export function mineTicketLine(level: number): string { return `⛏ The Mine turns up a Lv ${level} material.`; }
/** a star count as the decisions write it: 1★, 1½★ (D-0274: half-star tickets) */
export const starNum = (n: number): string => `${Math.floor(n)}${n % 1 ? '½' : ''}★`;
export function shopTicketLine(kind: 'recruit' | 'material', star: number): string {
  return `🎟 A ${starNum(star)} ${kind} ticket from the Merchant.`;
}
