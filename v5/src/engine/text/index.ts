// engine/text: fallback text (names, titles, ticket lines) and the AI requests (ai.ts; stage 6, D-0208, D-0322).
// Fallback text never draws from the game's rng: it hashes ids and the seed (ui-ai.md: the rng stream is the same with
// the AI on or off).

import type { GameState, Lean, Quest, Ticket } from '../types';
import { hash, hashPick } from '../util';
import { defaultFoeName } from '../fight/foes';
import { raceWord } from '../data';

export {
  abilitiesRequest, ruleWords, aiRequests, applyAiText, auditAi, checkReply, forgeRequest, line, materialRequest, modLabel, NAME, pruneAi,
  planRunRequest, questDeal, questRequest, quirkSpeech, recruitRequest, reportRequest, runAfterRequest, runRequest, starWord, styleDeal, themeRequest,
} from './ai';
export { ATOMS, INITIALS, STUFF, hashDeal } from './atoms';

const FIRST = ['Ash', 'Bryn', 'Cato', 'Dara', 'Edda', 'Fenn', 'Gale', 'Hale', 'Ines', 'Jory', 'Kael', 'Lark', 'Mira', 'Nox', 'Orla', 'Pell', 'Quin', 'Rook', 'Sela', 'Tamsin', 'Ulla', 'Vane', 'Wren', 'Yara', 'Zed'];
const LAST = ['Ashford', 'Blackwell', 'Crane', 'Dunmore', 'Ember', 'Fallow', 'Greaves', 'Holt', 'Ironside', 'Marsh', 'Northway', 'Pike', 'Rook', 'Stone', 'Thorne', 'Vale'];
/** D-0818: the four human peoples' stand-in names (plain, period-neutral, D-0820: the northern Nordic and Slavic, the western medieval European, Roman and Greek (D-0834), the eastern Japanese,
 *  Chinese and Korean, the southern Persian-style and Polynesian-style, D-0823). Other races keep the lists above. */
export const PEOPLE_NAMES: Record<string, { men: string[]; women: string[]; last: string[] }> = {
  northerner: {
    men: ['Erik', 'Bjorn', 'Leif', 'Ivar', 'Gunnar', 'Ulf', 'Harald', 'Ivan', 'Dmitri', 'Mikhail', 'Bogdan', 'Yuri'],
    women: ['Astrid', 'Sigrid', 'Ingrid', 'Freya', 'Solveig', 'Runa', 'Anya', 'Katya', 'Mila', 'Olga', 'Vera', 'Nadia'],
    last: ['Berg', 'Lund', 'Dahl', 'Holm', 'Vik', 'Novak', 'Koval', 'Horvat', 'Moroz'],
  },
  westerner: {
    men: ['Aldric', 'Roland', 'Gareth', 'Edmund', 'Hugh', 'Walter', 'Marius', 'Cassius', 'Lucius', 'Felix', 'Nikos', 'Leander'],
    women: ['Maud', 'Agnes', 'Isabel', 'Matilda', 'Edith', 'Cecily', 'Aurelia', 'Livia', 'Lucia', 'Elena', 'Daphne', 'Thalia'],
    last: ['Ashford', 'Blackwell', 'Crane', 'Holt', 'Marsh', 'Thorne', 'Vale', 'Varro', 'Corvus', 'Doukas', 'Andros'],
  },
  easterner: {
    men: ['Haruto', 'Kenji', 'Takeshi', 'Daichi', 'Ren', 'Wei', 'Jian', 'Liang', 'Bo', 'Minho', 'Jisung', 'Taeyang'],
    women: ['Akane', 'Yuki', 'Hana', 'Aiko', 'Rin', 'Mei', 'Lian', 'Xiu', 'Ying', 'Jiwoo', 'Seoyeon', 'Minji'],
    last: ['Sato', 'Mori', 'Tanaka', 'Li', 'Chen', 'Zhao', 'Kim', 'Park', 'Choi'],
  },
  southerner: {
    men: ['Dariush', 'Cyrus', 'Kian', 'Arash', 'Bijan', 'Kaveh', 'Kai', 'Koa', 'Tane', 'Manu', 'Keanu', 'Rangi'],
    women: ['Shirin', 'Roxana', 'Laleh', 'Parisa', 'Soraya', 'Azita', 'Leilani', 'Tiare', 'Nalani', 'Kaia', 'Hina', 'Malia'],
    last: ['Azadi', 'Bahrami', 'Rostami', 'Golzar', 'Kahale', 'Makoa', 'Tupou', 'Kealoha'],
  },
};

/**
 * A merc's or thrall's fallback name, stable for its id and the game's seed. A name already held by a unit in the fort or
 * among the met Strangers is skipped (E-0039 playtest r2: 25 × 16 names gave two "Jory Northway" within 13 weeks).
 */
export function fallbackName(s: GameState, key: string, race = '', gender = ''): string {
  const taken = new Set([...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? []), ...s.roster.met].map(m => m.name));
  const own = PEOPLE_NAMES[race], first = own ? (gender === 'woman' ? own.women : own.men) : FIRST, last = own?.last ?? LAST;
  let name = '';
  for (let i = 0; i < 50 && (!name || taken.has(name)); i++) {
    const k = i ? `${key}:${i}` : key;
    name = `${hashPick(`${s.seed}:${k}:f`, first)} ${hashPick(`${s.seed}:${k}:l`, last)}`;
  }
  return name;
}

const PLACES = ['the salt marsh', 'the old mill', 'the north road', 'the sunken chapel', 'the quarry', 'the border fort', 'the ash woods', 'the river ford'];
const GOALS = ['Clear', 'Scout', 'Raid', 'Escort through', 'Hunt in', 'Secure'];

/** A quest card's fallback title and hook (stage 6: the quest card call writes them). TODO(text): v4's tone (D-0309). */
export function questText(s: GameState, q: Pick<Quest, 'id' | 'foeType' | 'difficulty'>): { title: string; hook: string } {
  const place = questPlace(s, q);
  return { title: `${hashPick(`${s.seed}:${q.id}:g`, GOALS)} ${place}`, hook: `${q.foeType} gather near ${place}.` };
}
/** The quest's place (the fallback title's, and the word the quest card call is dealt). */
export const questPlace = (s: GameState, q: Pick<Quest, 'id'>): string => hashPick(`${s.seed}:${q.id}:p`, PLACES);

const FOES: Record<string, { foes: string[]; boss: string[] }> = {
  Humanoid: { foes: ['Bandit', 'Cutthroat', 'Deserter', 'Raider', 'Trafficker'], boss: ['Bandit Chief', 'Warlord', 'Renegade Captain'] },
  Beast: { foes: ['Wolf', 'Boar', 'Marsh Lizard', 'Carrion Bird', 'Cave Bear'], boss: ['Alpha Wolf', 'Old Tusker', 'Great Wyrm'] },
  Undead: { foes: ['Skeleton', 'Ghoul', 'Wight', 'Restless Dead', 'Bone Hound'], boss: ['Barrow King', 'Lich', 'Grave Lord'] },
  Construct: { foes: ['Clockwork Guard', 'Stone Sentinel', 'Iron Hound', 'Golem Shard', 'Brass Drone'], boss: ['Iron Colossus', 'Forge Golem', 'Warden Engine'] },
  Eldritch: { foes: ['Spawn', 'Gibberer', 'Void Eye', 'Tendril Horror', 'Shade'], boss: ['Dreaming Maw', 'Star Spawn', 'Hollow Prophet'] },
  Unknown: { foes: ['Thing', 'Stalker', 'Mimic', 'Shape', 'Lurker'], boss: ['Nameless One', 'The Hunger', 'Veiled Horror'] },
};

/**
 * A quest's fallback foe names and boss name (D-0310: the quest card call names them). E-0387 section 5: every foe but the boss, in line
 * order fight by fight, is named its type's singular + archetype ("Skeleton Guardian"); the card call's names replace them in order. The
 * boss's fallback name comes from its art family's list.
 */
export function questFoes(s: GameState, q: Pick<Quest, 'id' | 'family' | 'foeType' | 'nodes'>): { foeNames: string[]; bossName: string } {
  const t = FOES[q.family] ?? FOES.Unknown!;
  const foeNames = q.nodes.flatMap(n => (n.kind === 'fight' ? (n.line ?? []).filter(f => !f.boss).map(f => defaultFoeName(q.foeType, f.arch)) : []));
  return { foeNames, bossName: hashPick(`${s.seed}:${q.id}:b`, t.boss) };
}

const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
const KIND_WORD: Record<Ticket['kind'], string> = { recruit: 'Stranger (recruit)', captive: 'Stranger (captive)', material: 'Unidentified material' };
// D-0304: the reveal never contradicts the line, so a Stranger is a person and an Unidentified item a thing. D-0467: a ticket with no
// Guaranteed lean gets a plain noun that names no trait, skill, background, race, gender, Type or quality (test/pull.test.ts checks)
export const PEOPLE = ['a drifter', 'a traveller', 'a wanderer', 'a newcomer'];
export const THINGS = ['a wrapped parcel', 'a strange bundle', 'a dented crate', 'a sealed sack'];

// D-0466, D-0467: the templates' flavor for a ticket's leans (the E-0127 mock's; the AI writes its own on the quest card call).
// Flavor only: it names nothing the leans lack, and the chips beside it carry every fact.
const SKILL_FLAVOR: Record<string, string> = {
  Cooking: 'smells of woodsmoke and onions', Crafting: 'whittles while waiting', Tailoring: 'a needle tucked in the collar', Survival: 'boots caked with mud from three roads',
  Negotiation: 'talked the barkeep down twice', Intimidation: 'the room hushes when they stand', Artistry: 'paint under the nails', Leadership: 'the table waits for their word',
  Lore: 'a stack of borrowed books', Smithing: 'forearms freckled by sparks', Roguery: 'a purse that is not their own', 'Animal Handling': 'a dog that will not leave their side',
  Doctor: 'smells of camphor and clean linen', Alchemy: 'singed eyebrows and a fizzing vial', Nature: 'pockets full of seeds', Athletics: 'never takes the stairs one at a time',
  Mining: 'grey dust ground into the knuckles', 'Two-handed': 'a greatsword wrapped in sacking', Polearm: 'a spear propped by the door', 'Weapon and Shield': 'a dented shield on the back',
  'Dual Wield': 'two curved blades at the hips', 'Single Weapon': 'a well-kept sabre', Unarmed: 'knuckles like walnuts', Shooting: 'a bow case and a squint',
  Throwing: 'a bandolier of knives', Berserk: 'a wild grin and a broken chain', 'Fire Magic': 'the candle leans toward them', 'Frost Magic': 'their cup frosts over',
  'Lightning Magic': 'hair that will not lie flat', 'Animal Companion': 'a hawk on one shoulder', 'Holy Magic': 'a worn prayer cord', 'Dark Magic': 'shadows that sit a little too close',
};
const RACE_FLAVOR: Record<string, string> = { wolfkin: 'a tail swishing under the cloak', catfolk: 'ears flicking at every sound', elf: 'long ears under the hood', dragonkin: 'scales glinting at the throat', orc: 'tusks and a broad grin',
  // D-0818, D-0820: the four human races, by where they come from (cold-climate Viking and Slavic north; the eastern lands Japanese, Chinese and Korean)
  northerner: 'Viking-built, from the cold north', westerner: 'from the western kingdoms', easterner: 'from the far eastern lands', southerner: 'from the sunlit south' };
const BODY_FLAVOR: Record<string, string> = {
  Strong: 'lifts the bench to sweep under it', Weak: 'thin wrists', Tough: 'shrugs off the cold', Frail: 'a cough in the cold', Nimble: 'never spills a drop', Clumsy: 'already knocked over a stool',
  Clever: 'answers before the question ends', Dim: 'a slow, friendly stare', Tall: 'ducks under every beam', Short: 'feet that do not reach the floor', Fat: 'a third bowl of stew', Skinny: 'all elbows',
};
const TYPE_FLAVOR: Record<string, string> = { Furniture: 'cut for a joiner', Decor: 'made to catch the light', Tool: 'heavy, made for working', Literature: 'pages waiting for ink', Baubles: 'small enough to pocket', Restraint: 'cold links and buckles', Equipment: 'cut to be worn', Provision: 'packed in salt and wax' };
const ELEMENT_FLAVOR: Record<string, string> = { Fire: 'warm to the touch', Frost: 'cold as a winter well', Lightning: 'it crackles faintly', Spirit: 'it hums like a bell', Dark: 'it drinks the lamplight', Physical: 'dense and unyielding' };
const ATTR_FLAVOR: Record<string, string> = { STR: 'a weight that steadies the arm', DEX: 'light and quick in the hand', INT: 'patterns that pull at the mind', CHA: 'it catches every glance', CON: 'hard as old roots' };
/** Every lean's template flavor by the lean's name (a test checks no line names another trait, skill, race, gender or quality). */
export const LEAN_FLAVOR: Record<string, string>[] = [SKILL_FLAVOR, RACE_FLAVOR, BODY_FLAVOR, TYPE_FLAVOR, ELEMENT_FLAVOR, ATTR_FLAVOR];
const leanFlavor = (l: Lean): string | undefined =>
  l.group === 'Skill' ? (l.star != null ? SKILL_FLAVOR[l.name] : `${/^[aeiou]/i.test(l.name) ? 'an' : 'a'} ${l.name.toLowerCase()} hand would want it`) : l.group === 'Trait' ? (l.kind === 'Type' ? TYPE_FLAVOR[l.name] : l.kind === 'race' ? RACE_FLAVOR[l.name] : BODY_FLAVOR[l.name])
    : l.group === 'Element' ? ELEMENT_FLAVOR[l.name] : l.group === 'Attribute' ? ATTR_FLAVOR[l.name] : `worked in the ${l.name} manner`;

/**
 * A ticket's fallback line (D-0304: the game says what the unknown is; never "ticket"): its prefix, then flavor from its leans
 * (D-0466, D-0467: the templates' words for up to three Guaranteed ones, a person by a Guaranteed gender lean), or a plain noun with none.
 */
export function ticketLine(s: GameState, t: Pick<Ticket, 'id' | 'kind' | 'star' | 'leans'>): string {
  // Claude's reading: only the Guaranteed leans get words, so the reveal never contradicts the line (D-0304); the others are chips alone
  const person = t.kind === 'recruit' || t.kind === 'captive', leans = (t.leans ?? []).filter(l => l.strength === 'guaranteed');
  if (!leans.length) return `${ticketPrefix(t)}: ${hashPick(`${s.seed}:${t.id}:n`, person ? PEOPLE : THINGS)}`;
  const g = leans.find(l => l.kind === 'gender'), bits = leans.filter(l => l !== g).slice(0, 3).map(leanFlavor).filter(Boolean);
  const who = person ? (g ? (g.name === 'man' ? 'a man' : 'a woman') : 'a stranger') : hashPick(`${s.seed}:${t.id}:n`, THINGS);
  return `${ticketPrefix(t)}: ${who}${bits.length ? `, ${bits.join('; ')}` : ''}`;
}
/** A ticket line's fixed part (kind and star); the AI writes the words after it. */
export const ticketPrefix = (t: Pick<Ticket, 'kind' | 'star'>): string => `${KIND_WORD[t.kind]} ${STAR(t.star)}`;
export const starText = STAR;

// ------------------------------------------------------------ roster fallback text (plain, no AI; the reveal call replaces it in stage 6)

const PLACE_FROM = ['the salt marsh', 'the north road', 'a border village', 'the river towns', 'the hill farms', 'the old capital', 'a fishing port', 'the ash woods'];
const TURNS = ['left after a bad season', 'is looking for steady pay', 'owes money to the wrong people', 'wants a roof and a meal', 'was thrown out by kin', 'is running from something'];

/** A very short backstory for a revealed merc or thrall (D-0309), from its background and race. */
export function backstoryLine(s: GameState, id: string, background: string, race: string, thrall: boolean): string {
  const from = hashPick(`${s.seed}:${id}:b`, PLACE_FROM), word = raceWord(race), a = /^[aeiou]/i.test(word) ? 'An' : 'A'; // D-0821: the shown name
  return thrall ? `${a} ${word} ${background.toLowerCase()} taken near ${from}.` : `${a} ${word} ${background.toLowerCase()} from ${from}; ${hashPick(`${s.seed}:${id}:t`, TURNS)}.`;
}

const RELIC_ADJ = ['Old', 'Worn', 'Fine', 'Carved', 'Gilded', 'Plain', 'Painted', 'Heavy'];
/** D-0427 (E-0103 mock): a few plain nouns per Type for a forged relic's fallback name. */
const RELIC_NOUN: Record<string, string[]> = {
  Furniture: ['Chair', 'Table', 'Bed', 'Lamp'], Decor: ['Tapestry', 'Statue', 'Vase'], Tool: ['Pick', 'Hammer', 'Awl', 'Scythe'],
  Literature: ['Codex', 'Scroll', 'Map'], Baubles: ['Charm', 'Brooch', 'Curio'], Restraint: ['Chains', 'Cage', 'Collar'],
  Equipment: ['Cuirass', 'Blade', 'Cloak', 'Shield'], Provision: ['Feast', 'Elixir', 'Salve', 'Stew'],
};
/** A forged relic's fallback name (D-0427): its Style (else Element, else a plain adjective) and a noun of its Type. */
export function relicName(s: GameState, id: string, type: string, lead: string | null): string {
  return `${lead ?? hashPick(`${s.seed}:${id}:a`, RELIC_ADJ)} ${hashPick(`${s.seed}:${id}:n`, RELIC_NOUN[type] ?? [type])}`;
}

const MATERIAL_NOUN = ['ironbark slab', 'bone lot', 'silk bolt', 'clay crate', 'glass shards', 'salvage hoard', 'reed bundle', 'ore chunk'];
/** A Material's fallback name (D-0427, E-0103 mock): its lead found quality's value and a stuff noun ("Tribal ironbark slab"). */
export function materialName(s: GameState, id: string, lead: string): string {
  return `${lead} ${hashPick(`${s.seed}:${id}:k`, MATERIAL_NOUN)}`;
}
/** The found quality a Material's fallback name leads with: its first Element or Style, else its first quality. */
export const materialLead = (qs: readonly { group: string; value: string }[]): string => (qs.find(q => q.group !== 'Attribute') ?? qs[0])?.value ?? '';
