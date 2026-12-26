// The pools of the samples SOP (docs/design/samples.md, sections 6-7; E-0478): one spec each. A spec gives its keys (read from the
// game's data, so a new archetype, background or foe type is a new key with no edit here), the writer's system prompt, the user message
// for one key, the size kept per key and the code checks. Every pool is v6 text (the designer, 2026-12-09: "remember we want this to be
// v6 quality" / "it will be used in v6"): the offline game's own text and the AI's dealt examples.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const json = <T,>(p: string): T => JSON.parse(readFileSync(join(REPO, p), 'utf8')) as T;
const DATA = 'v5/src/engine/data', OUT = 'v5/src/engine/data/pools';

export interface Key { key: string; brief: string }
export interface PoolSpec {
  name: string; kind: 'short' | 'everyday' | 'long'; out: string;
  exp?: string; // the experiment folder its raw answers go in (default E-0478)
  size: number; over?: number; // kept per key; asked size × over (default 1.15)
  keys: () => Key[];
  system: string;
  user: (k: Key, ask: number) => string;
  words: [number, number]; chars: number; // per item, after cleaning (text pools)
  spoken?: boolean; // the spoken-line filters (figures of speech, forms of address)
  slots?: string[]; // every item must hold these
  tags?: (key: string) => string[]; // items written "tag | item", filed under key/tag
  explained?: boolean; // items written "item | why": the why is dropped
  drop?: string; // a drop list in the repo, { "<item key>": ["line", …] }: lines a reader struck (E-0496's clever lines), skipped before the cap
  json?: boolean; // one JSON object per line
  fields?: string[]; // a JSON row keeps these keys only
  unwrap?: (key: string) => RegExp; // an item the writer wrapped (the good's name before it): the capture is kept
  check?: (x: never, key: string) => boolean;
}

// ------------------------------------------------------------ the game's data the keys come from

const FOES = json<{ types: { name: string; people: boolean; look: string }[] }>(`${DATA}/foes.json`).types;
const LOOKS = json<Record<string, [string, string]>>(`${DATA}/foe-looks.json`);
const lookKeys = (type: string): [string, [string, string]][] => Object.entries(LOOKS).filter(([k]) => k.startsWith(`${type.toLowerCase().replace(/ /g, '-')}--`));
/** a foe type's fighters as the art draws them (no bosses; the elite's "of <clan>" dropped), or its bosses */
const looksOf = (type: string, boss = false): string[] => [...new Set(lookKeys(type).filter(([k]) => k.endsWith('--boss') === boss).map(([, v]) => v[0].split(',')[0]!.replace(/ of [A-Z][\w'-]+$/, '')))];
const bossGenders = (type: string): Set<string> => new Set(Object.entries(LOOKS).filter(([k]) => k.startsWith(`${type.toLowerCase().replace(/ /g, '-')}--`) && k.endsWith('--boss')).map(([, v]) => v[1]).filter(Boolean));
const content = readFileSync(join(REPO, `${DATA}/content.ts`), 'utf8');
const BACKGROUNDS = Object.keys(Function(`return ${/export const BACKGROUNDS[^=]*= (\{[\s\S]*?\n\});/.exec(content)![1]!.replace(/\/\/.*$/gm, '')}`)() as object);
const FIGHT = Function(`return ${/export const FIGHT_STYLES[^=]*= (\{[\s\S]*?\n\});/.exec(content)![1]}`)() as Record<string, string[]>;
const RELICS = Function(`return ${/export const RELIC_SUBTYPES[^=]*= (\{[\s\S]*?\n\});/.exec(content)![1]!.replace(/\/\/.*$/gm, '')}`)() as Record<string, string[]>;
const GOODS = Object.values(json<{ quarters: { pools: Record<string, string[]> } }>(`${DATA}/ledger.json`).quarters.pools).flat();
const LOCS = json<{ types: Record<string, unknown>; locations: { type: string; name: string }[] }>(`${DATA}/locations.json`);
const ART = json<Record<string, unknown>>('v5/src/unitart/data/pools.json');
const BOSS_WORDS = { any: ['Warden', 'Butcher', 'Brute', 'Glutton', 'Hunter', 'Tyrant', 'Jailer'], person: ['Captain', 'Hermit', 'Prophet', 'Saint', 'Smith', 'Fool', 'Shepherd'], man: ['King', 'Baron', 'Bishop', 'Knight'], woman: ['Widow', 'Hag', 'Matron', 'Queen'] };
const TEMPERAMENTS = ['Defiant', 'Menacing', 'Shy', 'Devoted', 'Docile', 'Obsessive', 'Captured noble', 'Unruffled', 'Cheerful survivor', 'Charmer', 'Schemer', 'Enduring', 'Resigned', 'Earnest worker', 'Serene', 'Dramatic', 'Cold', 'Fearful', 'Resentful', 'Masochistic',
  'Broken will', 'Perfectly trained', 'Content in slavery', 'Longing', 'Brainwashed', 'Willing', 'Blind loyalty', 'Violent', 'Gagged defiant', 'Gagged obedient']; // D-1103 point 1383

// ------------------------------------------------------------ the shared writing rules

const SHIP = 'You write text that ships in a finished fantasy mercenary game: it is the game\'s own text when its AI is off, and the examples its AI writer is shown. Write to the standard of a well-edited commercial game: natural, clear and specific; every item usable exactly as it stands; nothing a player would find odd, forced, cheesy or embarrassing.';
const SET = 'Every item differs from every other in its words and its idea: cover the whole range the brief gives instead of making variations on a few ideas, and vary how items open. Output only the items, one per line: no numbering, no headings, no blank lines, no comments before or after.';
const SPEAK = 'These are spoken lines: what a real person would actually say out loud, in plain everyday words and short sentences (the bar is Animal Crossing dialogue). Every word means what it says, and things do only what they really do (a mule kicks, the wind is cold, a rope burns your hands). Nothing clever, quotable, poetic or wise-sounding. They speak to the leader as "you", or with no address at all, and name nobody.';
const ART_RULES = 'The art rules (the game\'s unit art): every character is a grown adult with an adult build, a mature face and an adult manner, and is drawn hot but safe for work: attractive, confident, appealing; a deep neckline, a bare chest on a man or a thigh window is fine, but the cloth over the bust and the crotch is opaque and structural (a laced bodice, a vest over a shirt, a breastband, wrapped cloth), never sheer, thin, unlaced or open there. A skirt or a slit reaches no higher than mid-thigh, with shorts or leggings under a short skirt. No fetish gear. No readable writing on anything (tally marks or a plain brand mark instead). Catkin and wolfkin men may be furry anthros and dragonkin men scaled; women of those races are human-skinned with ears, tails or horns.';
/** a crude double meaning in a name ("Frank Prick", "Cold Cock" in the E-0478 pilot) */
const CRUDE = /\b(prick|cock|balls?|nuts?|screw|dick|wang|tits?|booty|butt|ass|arse|bang|knob|willy|wiener|sack)\b/i;
const TITLE = (x: string): boolean => !CRUDE.test(x) && x.split(/[ -]/).every(w => /^[A-Z]/.test(w) || ['of', 'the', 'and', 'in', 'on', 'from', 'to', 'a'].includes(w));
const LOWER = (x: string): boolean => /^[a-z]/.test(x);
const GENDERED = /\b(maiden|boy|girl|lad|lass|wife|widow|husband|mother|father|son|daughter)\b/i;
const PRONOUN = /\b(I|me|my|mine|he|she|his|her|him|hers)\b/i;
const lines = (ask: number, what: string): string => `Write ${ask} ${what}.`;

// ------------------------------------------------------------ short items: 1000 a key (the designer: "for the short items make them 1000 instead for ultimate variety")

const foeNames: PoolSpec = {
  name: 'foe-names', kind: 'short', out: `${OUT}/foe-names.json`, size: 1000, over: 1.1,
  keys: () => FOES.map(t => ({ key: t.name, brief: `Foe type: ${t.name}. ${t.people ? 'They are people' : 'They are creatures'}: ${t.look}. Its fighters, as the game draws them: ${looksOf(t.name).join(', ')}.` })),
  system: [SHIP, 'Write names for one kind of foe the squad meets on a quest: what the mercenaries and the game call one foe of that kind, as "Bone Hound" for a skeletal dog, "Road Cutthroat" for a highway robber or "Ash Crawler" for a burrowing beetle. Each name is one to three words, singular, in Title Case: a kind of foe, never one person\'s own name. Plain fantasy-game names a player understands at once: familiar English words put together freshly; no invented words, no apostrophes. Cover the whole foe type: all of its creatures or people, their roles, sizes and ranks, their weapons, looks, habits and haunts.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'foe names for this foe type')}`,
  words: [1, 3], chars: 28, check: (x: string) => TITLE(x),
};

/** what a weapon field names, by class and style (ai/prompts/abilities.ts WEAPON) */
const weaponWhat = (cls: string, style: string): string =>
  style === 'Animal companion' ? 'the animal companion that fights beside them, as "grey hunting wolf" or "one-eyed war hawk"'
    : style === 'Natural weapons' ? 'their own natural weapons (they are wolfkin, catfolk or dragonkin), as "hooked black claws" or "barbed tail and fangs"'
      : style === 'Beast form' ? 'the beast form they change into to fight, as "shaggy cave-bear form" or "great grey wolf shape"'
        : style === 'Unorthodox' ? `an odd, unexpected ${cls === 'Magic' ? 'focus for magic' : cls === 'Spirit' ? 'thing to call spirit power through' : cls === 'Ranged' ? 'missile weapon' : 'weapon'} that still works, as ${cls === 'Melee' ? '"iron frying pan" or "ship\'s anchor chain"' : cls === 'Ranged' ? '"sling of plaited hair" or "bag of loaded dice"' : '"cracked hand mirror" or "conductor\'s baton"'}`
          : cls === 'Melee' ? 'the weapon they fight with, as "notched war axe"'
            : cls === 'Ranged' ? 'the missile weapon they fight with, as "worn yew bow"'
              : cls === 'Magic' ? 'the focus or weapon they cast through, as "rune-cut staff"' : 'what they call on or carry, as "old oak charm"';
const weapons: PoolSpec = {
  name: 'weapons', kind: 'short', out: `${OUT}/weapons.json`, size: 1000, over: 1.1,
  keys: () => Object.entries(FIGHT).flatMap(([cls, styles]) => styles.map(s => ({ key: `${cls}: ${s}`, brief: `Class: ${cls}. Fighting style: ${s}. Each item names ${weaponWhat(cls, s)}.` }))),
  system: [SHIP, 'Write the names of what a mercenary fights with, as the game shows it on their card: two to four words, all in lower case, a concrete thing a player can picture, with a material, a make, a mark of wear or an origin where it helps. Fits the fighting style given. Cover the real range of that style: every kind and size of weapon or focus it can use, every material and maker, every people of the world (northern, western, eastern and southern humans, elves, orcs, dragonkin, wolfkin, catfolk), new, old, plain, fine, battered or odd. Plain words; nothing magical in the name unless the style is magic or spirit.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'items for this fighting style')}`,
  words: [1, 5], chars: 38, check: (x: string) => LOWER(x),
};

/** the 29 moves in plain words (foes.json abilities: the game's rule text is for the code, not the writer) */
const MOVES: Record<string, string> = {
  'Attack': 'a plain hit on the foe in front', 'Heavy Attack': 'a slow, very heavy blow on the foe in front', 'Quick Attack': 'fast, light hits on the foe in front',
  'Cleave': 'a blow that hits the foe in front and carries into the next', 'Slow Cleave': 'a slow, heavy blow through two foes in a row', 'Double Attack': 'hits the front two foes at once',
  'Area Attack': 'hits every foe at once', 'Slow Area Attack': 'a slow, heavy blow on every foe at once', 'Stun': 'knocks the foe in front off its stride',
  'Area Stun': 'knocks every foe off its stride', 'Weaken': 'leaves the foe in front weaker, so it hits softer', 'Area Weaken': 'leaves every foe weaker',
  'Mark': 'marks the foe in front so the whole squad hits it harder', 'Guard': 'blocks part of the next hit it takes', 'Shield Wall': 'blocks a big part of the next hit it takes',
  'Brace': 'braces to take the next hit lighter', 'Spikes': 'hurts whatever strikes it', 'Self Heal': 'heals itself as it fights', 'Heal': 'heals the most hurt ally as it fights',
  'Ward': 'shields the ally in front from the next hit', 'Rally': 'spurs the other allies to act sooner', 'Inspire': 'makes every other ally hit harder',
  'Empower': 'makes one ally hit harder', 'DoT': 'a hit that keeps hurting after it lands (poison, fire, bleeding)', 'Pure DoT': 'a light touch that does its harm over time',
  'Slow Pure DoT': 'a slow, strong curse or poison that works over time', 'Area DoT': 'hurts every foe over time', 'Execute': 'hits harder the more hurt the foe is', 'Berserk': 'hits harder the more hurt the user is',
};
const MANNERS = ['humble', 'proud', 'cruel'];
const moveNames: PoolSpec = {
  name: 'move-names', kind: 'short', out: `${OUT}/move-names.json`, size: 300, over: 3.4, // written ~1000, the first 100 a manner kept (E-0478 pilot: the tail of a thousand names for one move turns odd); keeping all is a re-merge
  keys: () => Object.entries(MOVES).map(([k, v]) => ({ key: k, brief: `The move: ${k}: ${v}.` })),
  system: [SHIP, 'Write the names a mercenary gives their signature move, as shown on their card: two or three words in Title Case saying what it does, as a fantasy game names a skill ("Shield Bash", "Twin Fang", "Mending Light"). Three manners, a third each, mixed through the list: humble (a plain merc names it plainly, "Steady Swing"), proud (a proud merc names it grandly, "Crown Breaker") and cruel (a cruel merc names it menacingly, "Gut Opener"). Each name says what the move looks like or does: the motion, the part of the weapon or body used, where it lands, or what it leaves behind. Fits any weapon, element or fighting style that move could be done with, or names a common one. Words a player connects with fighting at once; no random nouns (places, weather, gems, food, trades) unless the motion clearly calls them up; no invented words, no apostrophes.', 'Write each line as the manner, a bar, the name, a bar, and in a few words what the move looks like: "humble | Steady Swing | an even, patient cut at the chest". The game keeps only the manner and the name; the description is there so every name means something.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'names for this move, a third in each manner, each with what it looks like')}`,
  words: [1, 4], chars: 30, tags: () => MANNERS, explained: true, check: (x: string) => TITLE(x),
};

/** what an epithet is earned for (engine/names/epithets.ts milestones): a skill mastered or held at 5★, or twenty years' service */
const SKILLS = ['Melee', 'Ranged', 'Magic', 'Spirit', 'Nature', 'Athletics', 'Cooking', 'Crafting', 'Tailoring', 'Mining', 'Artistry', 'Negotiation', 'Leadership', 'Intimidation', 'Lore', 'Smithing', 'Roguery', 'Animal Handling', 'Doctor', 'Alchemy', 'Survival'];
const epithets: PoolSpec = {
  name: 'epithets', kind: 'short', out: `${OUT}/epithets.json`, size: 300, over: 3.7, // written ~1100, the first 300 kept (E-0478 bulk: past a few hundred a deed's list pads out with synonyms, "Sly, Cunning, Crafty, Wily"); keeping more is a re-merge
  keys: () => [...SKILLS.map(k => ({ key: k, brief: `The deed: became one of the best in the company at ${SKILL_TASKS[k] ?? (k === 'Melee' ? 'fighting hand to hand' : k === 'Ranged' ? 'shooting and throwing: bows, crossbows, knives, firearms' : k === 'Magic' ? 'battle magic: fire, frost, lightning and dark spells' : 'spirit power: holy, nature, fae and animal spirits')}.` })),
    { key: 'service', brief: 'The deed: served the company for twenty years.' }],
  system: [SHIP, 'Write nicknames a mercenary company gives one of its own for the deed given, said after the first name ("Bryn the Anvil", "Ada Two-Pots"): one to three words in Title Case, often starting with "the". The way soldiers really nickname each other: blunt, earthy, sometimes wry or teasing, sometimes a plain description, drawn from a deed, a habit, a look, a mishap or the tools of that skill. Each makes sense on its own, without its story, to a player who knows only the deed: "Two-Pots" on a cook, "Iron Knuckles" on a brawler. No bare object or animal that needs the story to make sense, no game words (skill names, levels). Never grand, mystical or edgy; no personal names; no invented words; no apostrophes except in a common word.', 'After each nickname write a bar and, in a few words, the story behind it, as "Two-Pots | carried two cook pots into a fight". The game keeps only the nickname; the story is there so every nickname has one.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'nicknames for this deed, each with its story')}`,
  words: [1, 3], chars: 24, explained: true, check: (x: string) => TITLE(x),
};

const trades: PoolSpec = {
  name: 'trades', kind: 'short', out: `${OUT}/trades.json`, size: 1000, over: 1.15,
  keys: () => BACKGROUNDS.map(b => ({ key: b, brief: `The background: ${b.toLowerCase()}.` })),
  system: [SHIP, 'Write a mercenary\'s exact former trade, a specific kind of the background given, as the game shows it on their card: one to three words, all in lower case, as "squire", "pike sergeant" or "garrison cook" for a soldier. Real jobs, ranks, posts and specialities within that walk of life, from every kind of place, people and station in a fantasy world (city and village, army and guild, rich and poor, north, south, east and west); plain words a player knows; no invented words. Each fits a man or a woman (no maiden, boy, girl, lad, lass, wife or widow).', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'former trades within this background')}`,
  words: [1, 3], chars: 30, check: (x: string) => LOWER(x) && !GENDERED.test(x),
};

const quartersUses: PoolSpec = {
  name: 'quarters-uses', kind: 'short', out: `${OUT}/quarters-uses.json`, size: 1000, over: 1.1,
  keys: () => GOODS.map(g => ({ key: g, brief: `The good: ${g}.` })),
  system: [SHIP, 'A mercenary keeps a good in their room at the fort. Write why they want it or what they do with it: the game shows it in brackets after the good\'s name, so write only the words that go inside the brackets, as "for a woodcarving hobby" (iron tools) or "to remember a lost sister" (flowers): two to six plain words, all in lower case, never naming the good itself. Written about them, not in their voice and not naming them: no I, me, my, he, she, his or her. Plain and concrete: an actual use or a real reason, never a mood, an omen or a saying. Cover every kind of reason: hobbies and crafts, comforts and habits, vanity and looks, memories and keepsakes, faith and luck, plans and ambitions, small secrets, gifts for someone, the old trade.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'reasons for keeping this good')}`,
  words: [2, 7], chars: 42, unwrap: key => new RegExp(`^${key}\\s*\\((.*)\\)$`, 'i'), check: (x: string, key: string) => LOWER(x) && !PRONOUN.test(x) && !/[?]|fetish/i.test(x) && !x.toLowerCase().includes(key.toLowerCase()),
};

const relicNames: PoolSpec = {
  name: 'relic-names', kind: 'short', out: `${OUT}/relic-names.json`, size: 1000, over: 1.1,
  keys: () => Object.entries(RELICS).flatMap(([t, subs]) => subs.map(s => ({ key: s, brief: `The relic: a ${s.toLowerCase()} (${t.toLowerCase()}).` }))),
  system: [SHIP, 'A mercenary company finds old, notable things on its quests and keeps them as relics. Write relic names: two to four words in Title Case naming the thing as its kind, with its look, make, material, age or origin, as "Moth-Eaten Velvet Cape", "Dented Brass Lantern" or "Admiral\'s Sea Chest". Concrete, picturable things; no claims of power or magic (its effects are shown elsewhere); no invented words. Cover every people, station and age of a fantasy world, from humble to royal, new to ancient, fine to battered.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'relic names of this kind')}`,
  words: [2, 5], chars: 36, check: (x: string) => TITLE(x),
};

// ------------------------------------------------------------ everyday: 100 a key

const bossNames: PoolSpec = {
  name: 'boss-names', kind: 'everyday', out: `${OUT}/boss-names.json`, size: 100, over: 1.2,
  keys: () => FOES.map(t => { const g = bossGenders(t.name); return { key: t.name, brief: `Foe type: ${t.name}. ${t.people ? 'They are people' : 'They are creatures'}: ${t.look}. Its bosses, as the game draws them: ${looksOf(t.name, true).join(', ')}.${g.size ? ` Bosses of this type are ${[...g].map(x => x === 'man' ? 'men' : 'women').join(' or ')}.` : ' Bosses of this type are beasts or things.'}` }; }),
  system: [SHIP, 'Write the names of a quest\'s boss, the foe at the end of the quest, each built on one of the words given: the word with a fitting descriptor, two to four words in Title Case, as "Mire Warden", "Old Gristle the Butcher" or "Gravel Queen". The descriptor fits the foe type: its look, its haunt, a habit, a wound, a trophy, a nickname. Plain, picturable words a player reads at once; no invented words, no apostrophes except in a common word. Spread the words evenly.', 'Write each line as the word, a bar, then the name: "Warden | Mire Warden".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\nThe words: ${bossWordsOf(k.key).join(', ')}.\n\n${lines(n, 'boss names for this foe type, about as many on each word')}`,
  words: [1, 5], chars: 32, tags: key => bossWordsOf(key), check: (x: string) => TITLE(x),
};
function bossWordsOf(type: string): string[] {
  const g = bossGenders(type);
  return g.size ? [...BOSS_WORDS.any, ...BOSS_WORDS.person, ...(g.has('man') ? BOSS_WORDS.man : []), ...(g.has('woman') ? BOSS_WORDS.woman : [])] : BOSS_WORDS.any;
}

/** what a quest check of each skill asks (the curios of locations.json, in plain words) */
const SKILL_TASKS: Record<string, string> = {
  Nature: 'reading the land: safe plants and bad ones, the weather, a way through thick growth, an animal trail', Athletics: 'the body: climbing, jumping a gap, swimming, lifting or forcing something heavy, running',
  Cooking: 'food: stretching rations, judging what is safe to eat, cooking a meal that wins someone over', Crafting: 'hands-on fixing: a jammed winch, a broken bridge plank, a cart wheel, a makeshift raft',
  Tailoring: 'cloth and rope: mending a sail, a disguise, knotting a rope ladder, stitching torn gear', Mining: 'rock: a cave-in, a weak tunnel wall, a seam to break through, loose stone',
  Artistry: 'performing: a song or a show to calm, charm or distract someone', Negotiation: 'talk and trade: a toll, a bribe, a deal, a price, a guard to talk round',
  Leadership: 'leading: rallying scared people, giving orders in a crisis, keeping a crowd in hand', Intimidation: 'threat: scaring someone off, making someone talk, facing someone down',
  Lore: 'old knowledge: old script, a seal, a puzzle of the old world, a ritual, a map', Smithing: 'metal: a rusted gate, a chain, a lock mechanism, a weapon rack, a broken hinge',
  Roguery: 'stealth and tricks: a lock, a trap, sneaking past, a pocket, a hidden door', 'Animal Handling': 'animals: calming a beast, a pack mule, a guard dog, a spooked horse',
  Doctor: 'healing: patching a wound, a fever, a poisoned bite, a sick villager', Alchemy: 'mixtures: an unknown potion, a poison, a reagent, a bubbling vat, a strange smell',
  Survival: 'the wild: tracking, finding water, a shelter, a snare, a way through hard country',
};
const CHECK_PARTS: Record<string, string> = {
  sure: 'said as they step up to it, sure of themselves (their odds are good): what they see and what they will do, how it goes not yet known',
  unsure: 'said as they step up to it, unsure (their odds are poor): what they see and what they will do, how it goes not yet known',
  pass: 'said right after they pulled it off',
  fail: 'said right after they failed at it (they may be hurt, or the way stays shut)',
};
const checkLines: PoolSpec = {
  name: 'check-lines', kind: 'everyday', out: `${OUT}/check-lines.json`, size: 100, over: 1.2,
  keys: () => Object.entries(SKILL_TASKS).flatMap(([s, t]) => Object.entries(CHECK_PARTS).map(([p, d]) => ({ key: `${s}/${p}`, brief: `The skill: ${s}, for ${t}. The line: ${d}.` }))),
  system: [SHIP, SPEAK, 'Write what a mercenary says on a quest when they take on a task that needs one skill: one bubble, two to ten words. Each line fits any task of that skill, so it calls the thing "this", "it", "that" or a general word, and covers the whole range of tasks given, each about as often. Vary the openings: at most a quarter of the lines start with "I".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'lines')}`,
  words: [2, 10], chars: 60, spoken: true,
};

const PLACE_PARTS: Record<string, string> = {
  start: 'said as the squad sets out to the place or arrives at it, about the place or the job ahead',
  win: 'said as the squad leaves the place after winning the quest',
  retreat: 'said as the squad pulls out of the place, beaten back, the quest lost but everyone alive',
};
const placeLines: PoolSpec = {
  name: 'place-lines', kind: 'everyday', out: `${OUT}/place-lines.json`, size: 100, over: 1.2,
  keys: () => Object.keys(LOCS.types).flatMap(t => Object.entries(PLACE_PARTS).map(([p, d]) => ({ key: `${t}/${p}`, brief: `The kind of place: ${t}, such as ${LOCS.locations.filter(l => l.type === t).filter((_, i) => i % 4 === 0).slice(0, 8).map(l => l.name.replace(/^The /, 'the ')).join(', ')}. The line: ${d}.` }))),
  system: [SHIP, SPEAK, 'Write what a mercenary says about a quest\'s place: one bubble, two to ten words. Each line fits any place of the kind given, so it names the place only by a general word ("these woods", "this place", "the ruins") and covers the whole range of such places, their look, smell, sound, cold or heat, and how the squad feels about them.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'lines')}`,
  words: [2, 10], chars: 60, spoken: true,
};

/** the paper's comment kinds (events/post.ts commentLine): one key each, slots where the line names a building or a region */
const COMMENTS: Record<string, string> = {
  'output-slow': 'the {building} will produce less this week (fewer of the goods it makes: food, timber, tools, cloth and the like; not money)', 'output-good': 'the {building} will produce more this week (more of the goods it makes: food, timber, tools, cloth and the like; not money)',
  'drain-less': 'the company will use up less of one of its stores (food, drink, firewood or the like) this week', 'drain-more': 'the company will use up more of one of its stores (food, drink, firewood or the like) than usual this week',
  'drain-double': 'the company will use up twice its usual amount of one of its stores (food, drink, firewood or the like) this week', free: 'one of the company\'s weekly costs is paid for this week',
  'market-closed': 'the market is closed this week', 'quest-region-gold': 'quests in {region} pay more this week',
  'quest-region-hard': 'quests in {region} are harder but pay better this week', 'quest-hard': 'every quest is harder this week',
  winter: 'winter has come', 'give-goods': 'goods fell into the company\'s hands through someone else\'s bad luck',
  'give-favour': 'the company gained a favour with someone who matters', 'give-other': 'the company gained new hands or something to sell',
  bad: 'some other bad news for the company', good: 'some other good news for the company',
};
const paperComments: PoolSpec = {
  name: 'paper-comments', kind: 'everyday', out: `${OUT}/paper-comments.json`, size: 100, over: 1.2,
  keys: () => Object.entries(COMMENTS).map(([k, v]) => ({ key: k, brief: `The news: ${v}.${/\{(building|region)\}/.test(v) ? ` Every line uses ${/\{building\}/.test(v) ? '{building}' : '{region}'} exactly as written, where the name goes (the game fills it in).` : ''}` })),
  system: [SHIP, SPEAK, 'The company\'s weekly paper prints each piece of news with one mercenary\'s comment under it. Write those comments: three to fourteen words, one or two short sentences, reacting to the news as a member of the company would: glad, worried, practical, grumbling, joking, planning.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'comments on this news')}`,
  words: [3, 14], chars: 90, spoken: true, check: (x: string, key: string) => !/\{(building|region)\}/.test(COMMENTS[key]!) || x.includes(/\{building\}/.test(COMMENTS[key]!) ? '{building}' : '{region}'),
};

const MOMENT_AT: Record<string, string> = { fort: 'around the fort', building: 'at the {building} (any workplace of the fort: a kitchen, a smithy, a farm, a library, a tavern…)', quest: 'on a quest, in the field' };
const moments: PoolSpec = {
  name: 'moments', kind: 'everyday', out: `${OUT}/moments.json`, size: 100, over: 1.2,
  keys: () => ['good', 'bad'].flatMap(g => Object.entries(MOMENT_AT).map(([w, d]) => ({ key: `${g}/${w}`, brief: `A ${g} moment, ${d}.` }))),
  system: [SHIP, 'The company\'s weekly paper prints the moment of the week: one plain sentence, ten to twenty words, in the past tense, telling what happened between two mercenaries, {a} and {b}, and where, {at}. Write it with {a}, {b} and {at} exactly as written; the game fills in the two first names and the place ("around the fort", "at the Kitchen", "on the quest \\"Rats in the cellar\\""). A small, real, specific happening between two people who live and work together: help, a laugh, a shared job, a kindness, a gift, a secret, a rivalry, an argument, a prank gone wrong, a slight, a misunderstanding. Plain, warm or wry, never grand; no names but {a} and {b}.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'moment lines')}`,
  words: [9, 24], chars: 150, slots: ['{a}', '{b}', '{at}'],
};

const relicLines: PoolSpec = {
  name: 'relic-lines', kind: 'everyday', out: `${OUT}/relic-lines.json`, size: 100, over: 1.2,
  keys: () => Object.entries(RELICS).flatMap(([t, subs]) => subs.map(s => ({ key: s, brief: `The relic: a ${s.toLowerCase()} (${t.toLowerCase()}).` }))),
  system: [SHIP, 'A mercenary company finds old, notable things on its quests and keeps them as relics. Write the first sentence of a relic\'s card: what the piece is and how it looks, one plain sentence of eight to sixteen words, as "A heavy brass lantern, its glass cracked and its handle wrapped in old rope." Concrete and picturable: its make, material, wear, marks and age. It says nothing of what it does (the card says that after), and claims no power or magic.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'first sentences for a relic of this kind')}`,
  words: [6, 20], chars: 120,
};

// ------------------------------------------------------------ long examples: 100 a key, left open for the AI to play with

const bios: PoolSpec = {
  name: 'bios', kind: 'long', out: `${OUT}/bios.json`, size: 100, over: 1.2,
  keys: () => BACKGROUNDS.map(b => ({ key: b, brief: `The background: ${b.toLowerCase()}.` })),
  system: [SHIP, 'Write the bio on a mercenary\'s card: a short noun phrase that begins "A" or "An", eight to twenty words, rooted in their former trade and their life so far, as "A border guide who led caravans and smugglers through the marshes for a price." It fits anyone of the background given, of any people, man or woman: no race, no "he" or "she", no names (anyone else is a role: a mentor, a captain, a sister). These are examples the game\'s AI writer is shown to write its own, so each is a different take: vary the shape (a trade and a turn, a reputation, a mistake, a habit, a loss, a lucky break, an odd specialty, how they ended up a mercenary) and the opening words. Plain, specific and human: facts, not a punchline, a witty twist or a quotable turn; no grand or tragic clichés.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'bios for this background')}`,
  words: [7, 24], chars: 140, check: (x: string) => /^An? /.test(x) && !/\b(he|she|his|her|him)\b/i.test(x),
};

// D-1103 point 1399 (E-0500; the designer: "their bios for thralls are often wrong, feels like its merc bio instead of thrall"): a captive's
// or thrall's bio, the dealt example of the card call for a held unit and its text with the AI off. It ends at the capture: the disposition
// (what captivity made of them) is the player's to change, so the bio never says how they feel now.
const E0500 = 'E-0500-captive-bios-pool-a-held-unit-s-bio-is-its-old-trade-and-how';
const captiveBios: PoolSpec = {
  name: 'captive-bios', kind: 'long', exp: E0500, out: `${OUT}/captive-bios.json`, size: 100, over: 1.2,
  keys: () => BACKGROUNDS.map(b => ({ key: b, brief: `The background: ${b.toLowerCase()}.` })),
  system: [SHIP, 'A mercenary company takes prisoners on its quests and raids, buys them at market, or has them handed over, and keeps them at its fort as captives and thralls. Write the bio on a captive\'s card: a short noun phrase that begins "A" or "An", eight to twenty words: their former trade and life, then how they came to be taken, as "A river smuggler, caught with a hold full of salt when the company stopped the barge." It ends at the capture: nothing of how they feel now or what they do at the fort. It fits anyone of the background given, of any people, man or woman: no race, no "he" or "she", no names (anyone else is a role: a captain, a brother, a rival). These are examples the game\'s AI writer is shown to write its own, so each is a different take: vary how they were taken (beaten in a fight, caught in a raid, run down after a battle, sold for a debt, handed over by a rival or their own people, bought at a slave market, caught stealing from the company, found hiding in a ruin, surrendered to save others, taken from a wreck) and the opening words. Plain, specific and human: facts, not a punchline, a witty twist or a quotable turn; no grand or tragic clichés.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'captive bios for this background')}`,
  words: [7, 24], chars: 140, check: (x: string) => /^An? /.test(x) && !/\b(he|she|his|her|him|hers|himself|herself)\b/i.test(x),
};

const ART_KEYS = (): Key[] => Object.keys(ART).map(k => { const [race, g] = k.split('-'); return { key: k, brief: `Race: ${race === 'northerner' ? 'a Northern human (Nordic or Slavic)' : race === 'westerner' ? 'a Western human (European or Greco-Roman)' : race === 'easterner' ? 'an Eastern human (East Asian)' : race === 'southerner' ? 'a Southern human (Persian, Polynesian or island)' : race}. Gender: ${g}.` }; });
const thrallLooks: PoolSpec = {
  name: 'thrall-looks', kind: 'long', out: `${OUT}/thrall-looks.json`, size: 100, over: 1.2,
  keys: ART_KEYS,
  system: [SHIP, ART_RULES, 'Write the art concept rows for thralls: captives kept to work at a mercenary fort, drawn like RimWorld or Kenshi prisoner workers, still hot and appealing. Each row is a new character (not a merc in chains). Each row is one JSON object on its own line, with these keys: "look": an archetype label, a colon, and one line about them as a thrall (10 to 25 words); "rags": their prisoner clothes, top to feet, plain undyed cloth, worn but whole, shaped by who they were (12 to 30 words, the bust and crotch covered as the art rules say); "keepsake": one small thing they keep from their old life (3 to 8 words). No restraints and nothing that reads as one (no collar of any kind; the game adds them), no tools (the game adds the work piece), no colours by name. Vary the archetypes, former lives and builds across the set: popular, attractive types weighted over odd ones.', 'Example row (another race): {"look": "fallen duelist: a proud swordsman sold for debts, still standing straight in the yard", "rags": "a torn linen shirt tied shut at the waist, a laced work vest over it, rough wool trousers rolled at the calf, bare feet", "keepsake": "a cracked fencing medal on a cord"}', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'thrall rows for this race and gender, one JSON object per line')}`,
  words: [0, 0], chars: 0, json: true, fields: ['look', 'rags', 'keepsake'],
  check: (o: Record<string, unknown>) => ['look', 'rags', 'keepsake'].every(f => typeof o[f] === 'string' && (o[f] as string).length > 3 && !/\d/.test(o[f] as string)) && /:/.test(o.look as string) && !/\b(sheer|see-through|transparent|nude|naked|chains?|collar|shackles?|manacles?|fetters?|irons|slit to the (hip|thigh))\b/i.test(`${o.rags as string} ${o.keepsake as string}`),
};

const expressions: PoolSpec = {
  name: 'expressions', kind: 'long', out: `${OUT}/expressions.json`, size: 100, over: 1.2,
  keys: () => TEMPERAMENTS.map(t => ({ key: t, brief: `The temperament: ${t}.` })),
  system: [SHIP, ART_RULES, 'Write the look on a character\'s face in their splash art, for a captive worker (a thrall) of the temperament given: five to ten words, all lower case, what the eye sees (the eyes, the brows, the mouth, a blush, the set of the jaw), as "a sly half-smile, the eyes narrowed and amused". Literal words only, since an image model draws them as written: no fire, sparks, ice, light or colour in the eyes, nothing burning, blazing or glowing, no eye colour, nothing about the viewer. Attractive and in character; an adult face. Cover the whole range of that temperament.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'expressions for this temperament')}`,
  words: [4, 13], chars: 85, check: (x: string) => LOWER(x),
};

/** the jobs per trade (E-0213 work-redo/brief.md): what the trade's building does */
const WORK_JOBS: Record<string, string> = {
  Alchemy: 'Alchemy Lab: presses oil, then makes soap, salves and potions (pestle and mortar, a small oil press, pouring into a vial, stirring a small flask over a burner); not their own ammunition',
  'Animal handling': 'Pasture: milks, shears, feeds and grooms livestock; Zoo: feeds or grooms a strange beast for the crowd; a small animal at the feet is the one object',
  Artistry: 'Common Room: performance only: plays music, sings, dances, juggles, does tricks; not painting, sculpting or sketching',
  Athletics: 'Work Yard: splits logs, hauls and stacks timber, carries loads, digs',
  Cooking: 'Kitchen: gruel, bread, cheese, meals; Mess Hall: serves the food',
  Crafting: 'Workshop: woodenware, rope and planks (planing a plank, sawing, carving a bowl or spoon, twisting rope, hammering a stool joint); not their own gear',
  Doctor: 'Infirmary: rolling bandages, grinding a remedy, laying out instruments, filling a dose (no patient in the picture); Bathhouse: heats water, folds towels, scrubs a tub',
  Intimidation: 'Torture Chamber, the thrall master: cracks a whip, rattles keys, glowers with a club (no second person); Training Pit: trains fighters',
  Leadership: 'Guild Hall steward: lays a long table, pours for guests, rings a bell; Inn recruiter: writes a hiring poster, stamps a contract, waves recruits in; Training Ground: calls cadence, points with a baton, blows a whistle (alone in the picture)',
  Lore: 'Library scribe: writes in a ledger, copies a page, files a scroll, stamps a record; Museum curator: dusts and labels a relic; Tavern barkeep: pours and serves drinks; not reading for themselves',
  Mining: 'Mine: coal, stone, ore and gems (a pick at a small rock, a sack of ore, a sieve)',
  Nature: 'Farm: hoeing, planting, watering, harvesting vegetables, flax, grain or fruit; Garden: pruning, watering flowers; not foraging',
  Negotiation: 'Market trader: weighs goods, counts coin, shows wares, haggles (alone); Contracts Office broker: seals a contract, tallies a ledger',
  Roguery: 'Salon courtier: court charm, not crime: pours wine with a flourish, deals or shuffles cards, a fan and a curtsy, a tray of sweets, a toast, a bow with a rose',
  Smithing: 'Smithy: forges iron, steel and tools at a small anvil; Armory quartermaster: sharpens, oils and racks the company\'s weapons',
  Survival: 'Hunter\'s Lodge: picks herbs into a basket, skins or scrapes a hide, guts a fish, hangs game, sets a snare; not splitting logs or camp chores',
  Tailoring: 'Tailor: weaves at a small hand loom, sews a shirt or boots, cuts cloth, rolls bandages; Laundry: scrubs on a washboard, wrings, hangs a sheet',
};
const workPoses: PoolSpec = {
  name: 'work-poses', kind: 'long', out: `${OUT}/work-poses.json`, size: 100, over: 1.2,
  keys: () => Object.entries(WORK_JOBS).map(([k, v]) => ({ key: k, brief: `The trade: ${k}. The job (what the trade's building does): ${v}.` })),
  system: [SHIP, ART_RULES, 'Write work-pose ideas for a game\'s unit sprites: a mercenary or thrall shown doing their trade\'s real job at the fort, as one repeating motion that loops in two frames, A and B. Any character of any build, race or gender may be given the idea, so it says "the weapon" for whatever they carry and names no outfit.',
    'Each row is one JSON object on its own line, with these keys: "name": the idea in three to six words ("kneading bread dough"); "line": one line of 30 to 60 words in all: where the feet are first (standing with feet apart, kneeling on one knee, sitting cross-legged, crouched), then the hands, the tool and the one small object, the weapon\'s place ("the weapon slung on the back", "leaning upright beside them"), the look on the face; then " A: " and the motion\'s start, " / B: " and its end, each naming the tool and the object again.',
    'The rules of a sprite box: the character alone (no second person, no patient, no customer); the whole body in a box taller than wide, so the pose is compact, long things upright and close; hands and tools at head height or below (never over the shoulder, overhead or raised high); a tool in hand and at most one small object (a rock, a small anvil, a bucket, a pouch), the room comes from the building; no smoke, glow, sparks or other effects; the clothes unchanged (nothing taken off, rolled up or put on). The job is the trade\'s real job, not exercise, weapon drill, reading for oneself or a hobby. Vary the tasks across the set: cover every task the job lists, each about as often.',
    'Example row (another trade): {"name": "kneading bread dough", "line": "Kneeling upright on both knees over one small floured board, kneading one round of dough, the weapon slung on the back, flour on the cheek. A: the heels of the hands pushed into the dough / B: the dough folded back over on the board"}', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'work-pose rows for this trade, one JSON object per line')}`,
  words: [0, 0], chars: 0, json: true, fields: ['name', 'line'],
  check: (o: Record<string, unknown>) => typeof o.name === 'string' && typeof o.line === 'string' && / A: .+ \/ B: /.test(o.line) && !/\b(over (his|her|the|their) shoulders?|on (his|her|their) shoulders?|across (his|her|their) shoulders|overhead|above (his|her|their) head|raised high|held high|high above|skyward)\b/i.test(o.line) && (o.line.split(' ').length >= 25 && o.line.split(' ').length <= 66),
};

// ------------------------------------------------------------ names from parts (E-0479; the designer, 2026-12-09: "boss names: ok sounds good. move names:
// modifier: have like 150 for every personality and every ability mod, action word list also best if we can get 100 ish for each (COMBAT STYLE x move name)")
const E0479 = 'E-0479-names-from-parts-boss-descriptors-per-foe-type-move-modifier';
const PAIRS = Function(`return ${/export const PERSONALITY_PAIRS[^=]*= (\[[\s\S]*?\n\]);/.exec(content)![1]}`)() as [string, string][];
const AMODS = Function(`return ${/export const ABILITY_MODS = (\[[^\]]*\])/.exec(content)![1]}`)() as string[];
const PMODS = Object.keys(Function(`return ${/export const PASSIVE_MODS = (\{[^}]*\})/.exec(content)![1]}`)() as object);
/** each ability mod in plain words (fight/view.ts modText, without its numbers) */
const MOD_WORDS: Record<string, string> = {
  Potent: 'the move hits harder', Keen: 'the move lands critical hits more often', Quick: 'the move comes faster', Heavy: 'the move comes slower but hits much harder',
  Guarded: 'each use also blocks part of the next hit the user takes', Leeching: 'each use heals the user a little', Poisonous: 'each hit poisons',
  Stunning: 'each use knocks the foe in front off its stride', Weakening: 'each use leaves the foe in front weaker for a while', Strengthening: 'each use makes another ally hit harder for a while',
  Berserking: 'the move hits harder the more hurt the user is', Executioner: 'the move hits harder on hurt foes', 'Slow Start': 'the move hits a little harder with every use',
  Lumbering: 'the move hits hardest at first and less with every use',
  Strong: 'the user is stronger', Dexterous: 'the user is quicker of hand', Clever: 'the user is cleverer', Charming: 'the user is more charming', Hardy: 'the user is hardier',
};
const CAPS = (x: string): boolean => !CRUDE.test(x) && x.split(/[ -]/).every(w => /^[A-Z]/.test(w));

const bossDescriptors: PoolSpec = {
  name: 'boss-descriptors', kind: 'short', exp: E0479, out: `${OUT}/boss-descriptors.json`, size: 100, over: 1.3, explained: true,
  keys: bossNames.keys,
  system: [SHIP, 'Write the first half of a quest boss\'s name, the foe at the end of a quest. The game puts it before the boss\'s title word, which it deals from the words given: "<first half> <title word>", as "Mire" with "Warden", "Queen" or "Butcher" makes "Mire Warden", "Mire Queen", "Mire Butcher". Each first half is one word, two at most, in Title Case: an adjective or a noun used like one, and it makes a good name with every one of the title words given. It fits the foe type: its look, its haunt, a habit, a wound, a trophy, its size or age, what it eats or keeps. Plain, picturable words a player reads at once; no invented words, no apostrophes, no person\'s own name, never one of the title words.', 'Write each line as the first half, a bar, then in a few words why it fits this foe type: "Mire | it lairs in the bog".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\nThe title words: ${bossWordsOf(k.key).join(', ')}.\n\n${lines(n, 'first halves for this foe type\'s bosses, each with why it fits')}`,
  words: [1, 2], chars: 16, check: (x: string, key: string) => CAPS(x) && !bossWordsOf(key).some(w => x.split(' ').includes(w)),
};

const MOD_FRONT = 'Write words a mercenary\'s signature move is named with: the game puts one before the move\'s own name on their card, "<word> <move>", as "Furious Cleave", "Gentle Mending", "Venom Volley". Each is one word, two at most, in Title Case: an adjective or a noun used like one. It must read well before ANY move (a blow, a volley, a spell, a heal, a guard, a curse) done with any weapon, element or fighting style. It sounds like a fantasy game\'s skill name, a word a player is glad to see on their own merc\'s card: a strong, common word of one to three syllables that shows the trait or mod in a fight (a kind merc\'s move is "Merciful" or "Sparing", a wrathful one\'s "Furious" or "Savage", a poisonous one\'s "Venom" or "Blight"). Plain words a player reads at once; no invented words, no apostrophes; never a move or weapon word itself (Strike, Slash, Blade, Arrow, Bolt).';
const moveModifiers: PoolSpec = {
  name: 'move-modifiers', kind: 'short', exp: E0479, out: `${OUT}/move-modifiers.json`, size: 150, over: 1.25, explained: true,
  keys: () => [
    ...PAIRS.flatMap(([a, b]) => [[a, b], [b, a]]).map(([t, o]) => ({ key: t!, brief: `The merc's nature: ${t} (the opposite of ${o}). The word shows a ${t.toLowerCase()} merc in how they fight: the way a ${t.toLowerCase()} person would do the move, or name it.` })),
    ...[...AMODS, ...PMODS].map(m => ({ key: m, brief: `The move's mod: ${m}: ${MOD_WORDS[m]}. The word shows what the mod adds to the move.` })),
  ],
  system: [SHIP, MOD_FRONT, 'Write each line as the word, a bar, then in a few words why it fits: "Furious | swings in a rage".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'words for the front of a move\'s name, each with why it fits')}`,
  words: [1, 2], chars: 16, check: (x: string) => CAPS(x),
};

const moveActions: PoolSpec = {
  name: 'move-actions', kind: 'short', exp: E0479, out: `${OUT}/move-actions.json`, size: 100, over: 1.25, explained: true,
  keys: () => Object.entries(FIGHT).flatMap(([cls, styles]) => styles.flatMap(st => Object.entries(MOVES).map(([mv, d]) => ({
    key: `${cls}/${st}/${mv}`, brief: `Class: ${cls}. Fighting style: ${st}; they fight with ${weaponWhat(cls, st)}. The move: ${mv}: ${d}.`,
  })))),
  system: [SHIP, 'Write names for one move done in one fighting style: the second half of a mercenary\'s move name, as shown on their card. The game puts a word before it from the merc\'s nature or the move\'s mod ("Furious ...", "Gentle ...", "Venom ..."), so each name is a noun or two nouns, one or two words in Title Case, that reads well with such a word in front: "Volley" makes "Furious Volley", "Shield Bash" makes "Gentle Shield Bash", "Ember Lash" makes "Venom Ember Lash". It names the move itself: the blow, the shot, the spell or the blessing, as a noun of action (Bash, Thrust, Volley, Burst, Mending) or the thing thrown, cast or swung (Arrow Rain, Ember Lash, Fae Light), never an object that only sits nearby. It opens with a noun, never with a describing word (the front word describes). Each says what the move looks like in this style: the motion, the part of the weapon or body used, the element, where it lands, what it leaves behind. Words a player connects with fighting at once, as a fantasy game names a skill; no random nouns (places, weather, gems, food, trades) unless the move clearly calls them up; no invented words, no apostrophes.', 'Write each line as the name, a bar, then in a few words what the move looks like: "Shield Bash | the shield\'s rim driven into a face".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'names for this move in this style, each with what it looks like')}`,
  words: [1, 2], chars: 20, check: (x: string) => CAPS(x),
};

// relic names from parts (the designer, 2026-12-09: "relics should have compound names too. for example, it can have at most 3 prefix and at
// most one suffix. eg [prefixes] [object name] [suffix]. for example, create 300 prefix and 100 suffix for every mod. then it deals randomly.
// the reason: this is more for the offline version. for example: shipwright spectable of frost, or electrifying aerial elixir of doom. -- for
// the object name keep about 1000 per SUBTYPE"). E-0479 pilot: three parts stack into word salad ("Pit Fighter Miracle Rancher Tonic Locket"); the designer:
// "oke one prefx/suffx probably best. in that case just make the number of prefix and sfufx generated the same instead of heavily towards prefix".
// So a name is [prefix] <object> [of ...], each part from a different mod; the object is bare, so the parts do the describing.
const RELIC_BUILDINGS = Function(`return ${/export const RELIC_MOD_BUILDINGS = (\[[^\]]*\])/.exec(readFileSync(join(REPO, `${DATA}/relicMods.ts`), 'utf8'))![1]}`)() as string[];
const ATTR_WORDS: Record<string, string> = { Strong: 'Strength', Dexterous: 'Dexterity', Clever: 'Intelligence', Charming: 'Charisma', Hardy: 'Constitution' };
const RELIC_MOD_KEYS = (): Key[] => [
  ...SKILLS.map(k => ({ key: k, brief: `The mod: ${k}. Whoever holds the relic is better at ${k}${SKILL_WHAT[k] ? ` (${SKILL_WHAT[k]})` : ''}.` })),
  ...Object.entries(ATTR_WORDS).map(([n, a]) => ({ key: n, brief: `The mod: ${n}. Whoever holds the relic gains ${a}.` })),
  ...RELIC_BUILDINGS.map(b => ({ key: b, brief: `The mod: ${b}. Whoever holds the relic gets more done working at the ${b}.` })),
  { key: 'Damage', brief: 'The mod: Damage. Whoever holds the relic hits harder in a fight.' },
  { key: 'HP', brief: 'The mod: HP. Whoever holds the relic can take more hurt in a fight before falling.' },
  { key: 'Morale', brief: 'The mod: Morale. Whoever holds the relic keeps their spirits up.' },
  { key: 'Thrifty', brief: 'The mod: Thrifty. Whoever holds the relic uses fewer goods to keep.' },
];
const SKILL_WHAT: Record<string, string> = { Melee: 'close fighting', Ranged: 'shooting and throwing', Magic: 'spellcasting', Spirit: 'calling on spirits and gods', 'Animal Handling': 'tending and taming beasts', Doctor: 'healing the hurt', Roguery: 'sneaking, locks and tricks', Lore: 'old knowledge and reading', Artistry: 'making art' };
const RELIC_FRAME = 'A mercenary company finds old, notable things on its quests and keeps them as relics; each relic has up to three mods. The game names a relic from parts: a word in front for one mod, the thing itself, and an "of ..." for another mod, as "Shipwright Spectacles of Frost" or "Crackling Elixir of Ruin". Each part shows its mod, so a player reading the name can guess what the relic does.';
const relicPrefixes: PoolSpec = {
  name: 'relic-prefixes', kind: 'short', exp: E0479, out: `${OUT}/relic-prefixes.json`, size: 200, over: 1.2, explained: true,
  keys: RELIC_MOD_KEYS,
  system: [SHIP, RELIC_FRAME, 'Write the words that go in front of the thing\'s name for one mod: one word, two at most, in Title Case: an adjective or a noun used like one, that shows the mod. It must fit ANY relic, a chair, a cape, a sword, a potion, a book or a statue, and read well before any thing\'s name ("Shipwright Lantern", "Shipwright Elixir"). Plain words a player reads at once, the way a fantasy game names loot; no invented words, no apostrophes.', 'Write each line as the word, a bar, then in a few words how it shows the mod: "Shipwright | a shipbuilder\'s, good for building work".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'front words for this mod, each with how it shows the mod')}`,
  words: [1, 2], chars: 16, check: (x: string) => CAPS(x),
};
const relicSuffixes: PoolSpec = {
  name: 'relic-suffixes', kind: 'short', exp: E0479, out: `${OUT}/relic-suffixes.json`, size: 200, over: 1.2, explained: true,
  keys: RELIC_MOD_KEYS,
  system: [SHIP, RELIC_FRAME, 'Write the "of ..." endings for one mod: "of" and one to three words in Title Case after it, that show the mod, as "of Frost", "of the Forge", "of Ruin". It must fit ANY relic, a chair, a cape, a sword, a potion, a book or a statue. Plain words a player reads at once, the way a fantasy game names loot; no invented words, no apostrophes, no person\'s own name.', 'Write each line as the ending, a bar, then in a few words how it shows the mod: "of the Forge | the smith\'s fire, good for smithing".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, '"of ..." endings for this mod, each with how it shows the mod')}`,
  words: [2, 4], chars: 24, check: (x: string) => /^of (?:the )?[A-Z]/.test(x) && TITLE(x),
};
const relicObjects: PoolSpec = {
  name: 'relic-objects', kind: 'short', exp: E0479, out: `${OUT}/relic-objects.json`, size: 1000, over: 1.1,
  keys: relicNames.keys,
  system: [SHIP, RELIC_FRAME, 'Write the middle part: the thing itself, one or two words in Title Case, as "Spectacles", "Elixir", "Brass Lantern", "Rocking Chair": the kind of thing, with at most one word of material, make or kind, never a describing word of age, wear or feeling (the parts around it describe). Concrete, picturable things a player knows at once; no invented words, no apostrophes. Cover every kind and form of this sort of thing a fantasy world holds, every people\'s make, humble to royal.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, 'names of the thing itself, of this kind')}`,
  words: [1, 2], chars: 22, check: (x: string) => CAPS(x),
};

// ------------------------------------------------------------ thrall speech (E-0496; the designer, 2026-12-11: "thralls are still missing greetings, text
// when they are sent on quests, etc?"): a thrall's lines to the player's actions, keyed by disposition, one call a disposition writing its four
// kinds tagged ("job | line"), so the writer sees the kinds side by side. The engine would deal one by hash, no AI call (Claude's plan, docs/now/4.md).
// PILOT size: about 20 a kind (80 a disposition); the bulk at the SOP's 100 a key is size 400.
const E0496 = 'E-0496-thrall-speech-pilot-greeting-job-quest-and-thanks-lines-per-';
const ARCH_SRC = readFileSync(join(REPO, 'v5/src/engine/roster/archetypes.ts'), 'utf8');
const CAPTIVITY = Function(`return ${/export const CAPTIVITY_DISPOSITIONS[^=]*= (\{[\s\S]*?\n\});/.exec(ARCH_SRC)![1]!.replace(/\/\/.*$/gm, '')}`)() as Record<string, string>;
const THRALL_FACES = json<Record<string, { archetypes: string[]; faces: { splash: string } }>>('experiments/E-0358-thrall-art-concept-samples-eight-thrall-splashes-edited-from/temperaments.json');
/** D-1103 point 1383: the two dispositions whose voice is only muffles ("their \"voices\" are just muffles") */
const MUFFLED = new Set(['Gagged defiant', 'Gagged obedient']);
/** a muffle: sounds only (Mmph! Mm-mmh. Hnnngh?), no word */
const MUFFLE = (x: string): boolean => x.replace(/[-'!?.,…\s]/g, '').length > 0 && x.split(/\s+/).every(w => /^[MmHhNnFfPpGgRrUuKkAaBbLl]+$/.test(w.replace(/[-'!?.,…]/g, '')) && !/^(run|gun|nun|pun|hug|rug|fun|hung|rum|hum|gum|mum|mug|pug|hun|ham|bag|bug|lab|lap|pal|map|fan|ban|man|bun|bang|hang|rank|bulk|hulk|ball|hall|mall|gall|lamb|mama|papa|bah|blah|burn|bark|park|lark|mark|harm|farm|palm|balm|halal|kaka)$/i.test(w.replace(/[-'!?.,…]/g, '')));
/** the speaker or the leader given a gender, where every line must fit anyone (the designer: "master still kinda work for mistress") */
const THRALL_GENDERED = /\b(he|she|his|her|him|hers|mistress|madam|girl|boy|lad|lass|milady|mylady)\b/i;
const SPEECH_KINDS: Record<string, string> = {
  greeting: 'said when the leader comes to see them (it also shows on their card)',
  job: 'said when the leader puts them to work at one of the fort\'s jobs; the same lines serve every job, so a line names none (it, this, the work)',
  quest: 'said when the leader picks them to go out on a quest with the squad (a journey, a fight)',
  thanks: 'said when the leader does them a kindness; the same lines serve a sickbed while they are hurt and a gift to keep, so a line names neither',
};
/** the designer, 2026-12-11 (E-0496 pilot): "\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls":
 *  no demand or bargain for freedom, no talk of pay, no hired-hand banter; and (Claude's) no restraint named, since the art decides those */
const NOT_THRALL = /\b(unchain|untie|uncuff|unlock me|let me go(?: home| free)?(?=[.!?,]|$)|set me free|locks? off|chains?|chained|collar|leash|shackles?|manacles?|cuffs|fetters|ropes?|paid|for pay|my pay|no pay|the pay|wages?|my share|a share|price|money|guv|chief|handsome|beautiful)\b/i;
/** the designer, 2026-12-11, on the E-0496 pilot: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing." */
const BRAINWASHED = ' This thrall\'s mind is not their own: every line is very short and flat, like mind-controlled speech, with unnatural pauses that break a word or a phrase ("Go...ing.", "Yes. ...Yes.", "Ser...ving."), a stock phrase said again and again, nothing witty or self-aware (the designer: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing.").';
/** the designer, 2026-12-11, on the E-0496 pilot: "broken will is incorrect. they should be like few words, words are hard. E.g., Y-yes... \"W-work...\"" */
const BROKEN = ' Speaking is hard for this thrall: every line is one to three words, faint and frightened, the first sound stuttered and the words trailing off ("Y-yes...", "W-work...", "O-okay...", "Th-thank... you..."); never calm or drawn out mid-word (the designer: "broken will is incorrect. they should be like few words, words are hard. E.g., Y-yes... \"W-work...\"").';
const thrallSpeech: PoolSpec = {
  name: 'thrall-speech', kind: 'everyday', exp: E0496, out: `${OUT}/thrall-speech.json`, size: 80, over: 1.25, drop: `experiments/${E0496}/drop.json`,
  keys: () => TEMPERAMENTS.map(t => {
    const gloss = CAPTIVITY[t] ?? (t === 'Masochistic' ? 'glad of the hard work and proud to serve' : null), f = THRALL_FACES[t]; // Claude's: the art gloss's "collar" left out (the art decides restraints)
    const who = gloss ?? `${f!.faces.splash}; the kind of person: ${f!.archetypes.slice(0, 6).join(', ')}`;
    return { key: t, brief: `The disposition: ${t}: ${who}.${t === 'Brainwashed' ? BRAINWASHED : t === 'Broken will' ? BROKEN : ''}${MUFFLED.has(t) ? ' This thrall is gagged: every line is muffled sounds only, written as the sounds ("Mmph!", "Mm-mmh.", "Hnnngh?"), never a word and never a description; the sounds and the punctuation show the mood and the moment.' : ''}` };
  }),
  system: [SHIP,
    'A thrall is a captive owned by a mercenary company\'s leader, kept in a cell at the fort to work it; some go out on quests with the squad. Write what a thrall of the disposition given says to the leader at four moments, a quarter of the lines each:',
    Object.entries(SPEECH_KINDS).map(([k, d]) => `${k}: ${d}`).join('\n'),
    SPEAK.replace(' They speak to the leader as "you", or with no address at all, and name nobody.', ''),
    'Every line is said by someone who knows they are a thrall and speaks from that place (the designer: "\"unchain me\" should not be there. the dialgoues should be such that the thralls knows theyre thralls"). They may resent it, sulk, grumble or obey grudgingly, or be glad of it, as their disposition is; they do as they are told: they may grumble, sulk, warn or complain, but the leader decides, so they never tell the leader what to do, where to stand or when to go. They speak as owned, never as a hired hand: they never ask to be let go or bargain for anything (a wish for home may show, as a wish). Being held shows in plain words (kept here, locked up, yours, a thrall), never in the gear on them.',
    'One to twelve words a line; many short. Plain lines a real person would say, never clever (the designer: "remove the clever lines, clever bad"): no jokes, punchlines, wit, irony or one-liners; a threat or a complaint is said straight. Every line shows how a thrall of that disposition feels about the leader and being held, in their own plain words, and fits any thrall of it, man or woman, of any people. They speak to the leader as "you" or with no address, and name nobody. A thrall may call the leader "master" where it suits them: often for the obedient, loyal or content, seldom for the rest. Adult and safe for work: a flirt may tease or pay a compliment as in a teen-rated game; nothing sexual.',
    'Write each line as the moment, a bar, then the line: "job | Fine. Where do you want me?".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, `lines, about ${Math.round(n / 4)} for each moment (greeting, job, quest, thanks)`)}`,
  words: [1, 12], chars: 80, spoken: true, tags: () => Object.keys(SPEECH_KINDS),
  check: (x: string, key: string) => !THRALL_GENDERED.test(x) && !NOT_THRALL.test(x) && (MUFFLED.has(key) ? MUFFLE(x) : !MUFFLE(x)),
};

// ------------------------------------------------------------ D-1103 point 1628 (E-0543): the bios' loose themes, the quirks, and what a merc says to a job, a quest or a gift

const E0543 = 'E-0543-recruit-bios-from-dealt-story-seeds';
/** a theme is one of each, joined: 500 x 500 x 400 = 100 million (the designer: "we want 100,000,000"; vague: "for example 'betrayed', 'deception' etc") */
const THEME: Record<string, [number, [number, number], string]> = {
  what: [500, [1, 4], 'What happened to someone or what they did, kept vague, so a writer can make any story of it: one to four words, all in lower case, as "betrayed", "lied", "won too much", "kept a secret", "took the blame", "mistaken for someone else", "refused an order", "got lucky". Cover every kind of turn a life takes: good and bad luck, right and wrong, work, love, family, money, health, crime, pride, fear, kindness, foolishness, talent, travel, small things and large.'],
  who: [500, [1, 4], 'Who or what a story involves, kept general, so a writer can fit it to any trade and place: one to four words, all in lower case, with "a", "the" or "their" where it reads naturally, as "a parent", "an old rival", "the law", "a whole village", "a customer", "an animal", "a borrowed tool", "a bad road". About two thirds are people and groups of every station, the rest are animals, things, places and forces. General, never an odd or joking detail.'],
  end: [400, [1, 2], 'How a story turned out or how it sits with someone, one or two words, all in lower case, as "badly", "well", "unsettled", "secret", "costly", "regret", "worth it", "unfair", "ongoing", "misunderstood", "quickly forgotten". Plain common words only, nothing rare.'],
};
const themes: PoolSpec = {
  name: 'themes', kind: 'short', exp: E0543, out: `${OUT}/themes.json`, size: 500, over: 1.3,
  keys: () => Object.entries(THEME).map(([key, [, , brief]]) => ({ key, brief })),
  system: [SHIP, 'Each list holds one part of a loose story theme. The game deals one part from each of three lists at random (what happened, who or what it involved, how it turned out) and a writer makes a life story from them, so every part must sit beside any other.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(k.key === 'end' ? 520 : n, 'of these')}`,
  words: [1, 5], chars: 34, check: (x: string) => LOWER(x) && !/\b(he|she|his|her|him)\b/i.test(x),
};

const ARCHES = json<{ archetypes: { name: string; what: string; talk?: string }[] }>(`${DATA}/archetypes.json`).archetypes;
/** what TV Tropes and All The Tropes file people's oddities under (E-0543 tropes.json, read by a browsing Sonnet) */
const TROPES = ((): { topic: string; what: string }[] => { try { return json<{ topic: string; what: string }[]>(`experiments/${E0543}/tropes.json`); } catch { return []; } })();
const QUIRK = (small: boolean): PoolSpec => ({
  name: small ? 'quirks-small' : 'quirks', kind: 'short', exp: E0543, out: `${OUT}/${small ? 'quirks-small' : 'quirks'}.json`, size: small ? 45 : 19, over: 1.3, // kept past the 10,000 asked: repeats between keys drop at the merge (E-0543 dedupe.py)
  keys: () => [...ARCHES.map(a => ({ key: a.name, brief: `The kind of person: ${a.name}: ${a.what}` })), ...TROPES.map(t => ({ key: `trope: ${t.topic}`, brief: `The kind of oddity: ${t.topic}: ${t.what}` }))],
  system: [SHIP, 'A mercenary\'s bio sometimes mentions a quirk. You write the quirks the writer picks from.', small
    ? 'Small everyday quirks, two to six words each, all in lower case, as "prone to yawns", "hums while working", "hates wet socks", "eats apples whole": a little habit, like, dislike, or way of moving, eating, sleeping, sitting, talking or working. Real things real people do, seen by anyone who shares a camp with them.'
    : 'Bigger quirks, eight to eighteen words each, all in lower case, each starting with a verb, as "thinks anyone could swing a greatsword as well, when it is simply a rare gift" or "gives money to anyone who asks, then wonders where it went": a wrong idea about their own talent, a blind spot, or a way of treating people, which the rest of the company has noticed.',
  small ? 'Hundreds of other lists exist beside this one, so the common ones are taken: boots on in bed, counting coins or anything twice, back to the wall, checking doors or straps, whittling, humming, whistling, cracking knuckles, tapping fingers, biting nails, eating apples whole, knife in the boot, up before dawn. Write the ones nobody else would think of, still ordinary.' : 'Hundreds of other lists exist beside this one: leave the obvious ones for this kind to them, and write the ones nobody else would think of, still believable.',
  'Plain words and a plain fact, never cute, poetic, gross or a joke. It fits a man or a woman of any people (no beards, no he, she, his or her; say "their" only where needed), in a world of inns, roads, camps and villages. The kind given sets the direction; a quirk must also make sense on someone who is not that kind, so never name the kind.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, small ? 'small quirks' : 'bigger quirks')}`,
  words: small ? [2, 7] : [6, 20], chars: small ? 44 : 125, check: (x: string) => LOWER(x) && !/\b(he|she|his|her|him|beard|moustache|mustache|skirt)\b/i.test(x),
});

const REPLY_KINDS: Record<string, string> = {
  job: 'the leader gives them a job at the fort (cooking, mining, sewing, anything): they take it',
  quest: 'the leader puts them on the squad for a quest: they say they are coming',
  gift: 'the leader hands them something to carry or keep: they take it',
};
const mercReplies: PoolSpec = {
  name: 'merc-replies', kind: 'everyday', exp: E0543, out: `${OUT}/merc-replies.json`, size: 60, over: 1.35,
  keys: () => ARCHES.map(a => ({ key: a.name, brief: `The kind of person: ${a.name}: ${a.what}${a.talk ? ` How they talk: ${a.talk}.` : ''}` })),
  system: [SHIP, 'Write what a hired mercenary of the kind given says to the company\'s leader at three moments, a third of the lines each:', Object.entries(REPLY_KINDS).map(([k, d]) => `${k}: ${d}`).join('\n'), SPEAK,
    'Three to nine words a line. Each fits any job, quest or item, so it names none. The kind of person shows in how they take it: pleased, bored, sulking, boasting, worried, brisk. Safe for work.',
    'Write each line as the moment, a bar, then the line: "job | Fine. Where do you want me?".', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n, `lines, about ${Math.round(n / 3)} for each moment (job, quest, gift)`)}`,
  words: [1, 11], chars: 64, spoken: true, tags: () => Object.keys(REPLY_KINDS),
};

// What a merc says in the crowd when the company reaches a new Prestige tier (D-1103 points 2764, 2768; E-0680): five lines an archetype a tier.
// The offline game shows them; with the AI on the AI writes the lines and is dealt these as examples. Filed under archetype/tier number.
const E0680 = 'E-0680-what-the-mercs-say-when-a-new-prestige-tier-is-reached-five-';
/** how known the company is at each tier, by number: the names are the scenario's (P.prestige.standings), so no line says one */
const FAME: Record<string, string> = { // how known, never an example of it: the pilot's examples ("guards nod to them") came back from every speaker
  2: 'the very first step: almost nobody knows them yet',
  3: 'a few people nearby have started to notice them',
  4: 'their name is said now and then in the nearest village',
  5: 'the villages around know them by sight',
  6: 'people a day away recognise them',
  7: 'the whole district knows them',
  8: 'they have a good name: people trust them with their business',
  9: 'they are respected: people take them seriously',
  10: 'they are popular: people like them and are glad to see them',
  11: 'they are admired: others want to be like them',
  12: 'they are important in the region: people of rank deal with them',
  13: 'every town of the province knows them',
  14: 'they are famous all over the kingdom',
  15: 'they are celebrated wherever they go',
  16: 'the great of the land praise them',
  17: 'they are the most splendid company of the kingdom',
  18: 'the whole world knows them',
  19: 'tales are told about them, half of them untrue',
  20: 'they are living legends',
  21: 'greater than any company there ever was',
};
/** every merc's voice, from docs/design/archetypes.md (D-1103 points 2766, 2777; made by E-0681 page.py): the brief of every pool keyed by archetype */
const VOICES = json<Record<string, { kind: 'merc' | 'thrall'; who: string; talks: string; apart: string; gender: string; lines: Record<string, string> }>>('tools/pools/archetypes.json');
const voiceOf = (n: string): string => { const v = VOICES[n]!; return [`The kind of person: ${n}${v.gender === 'any' ? '' : ` (always ${v.gender})`}.`, `Who they are: ${v.who}`, `How they talk: ${v.talks}`, ...(v.apart ? [`Apart from their neighbours: ${v.apart}`] : []), 'How they sound at other moments (the bar for voice and length; never use these lines or their ideas again):', ...Object.entries(v.lines).map(([k, x]) => `- ${k}: ${x}`)].join('\n'); };
const prestigeCheers: PoolSpec = {
  name: 'prestige-cheers', kind: 'everyday', exp: E0680, out: `${OUT}/prestige-cheers.json`, size: 100, over: 1.3,
  keys: () => Object.keys(VOICES).filter(n => VOICES[n]!.kind === 'merc').map(n => ({ key: n, brief: voiceOf(n) })),
  system: [SHIP, 'A mercenary company lives and works together in its own fort. Its good name grows in twenty steps, and at each new step everybody gathers in the hall, where a new painting of their fort is unveiled. A few of them say something out loud, to the others or to nobody in particular. Write what a hired mercenary of the kind given says there, for each step.',
    `The steps, and how well known the company is when it reaches each:\n${Object.entries(FAME).map(([k, d]) => `${k}: ${d}`).join('\n')}`,
    SPEAK.replace(' They speak to the leader as "you", or with no address at all, and name nobody.', ' They name nobody.'),
    'Three to ten words a line, one or two short sentences. The voice is the first thing: a reader who knows the kinds can tell from the line alone who speaks. Their signature words come in about one line in three, never in all. What a line is about comes from who the speaker is: something only this kind of person would think of on this day, from their own habits, wants, worries and dealings with the others. Spread the lines of each step over different matters, such as being known now, the work it took, the others in the hall, the painting, their pay, tonight\'s feast, harder quests to come, new people joining, their family hearing of it, or what they still want. At most one line of a step says how well known they are; the others speak of their own matters. Let the step show: early on small and hopeful or doubtful, in the middle proud or used to it, at the end amazed at how far they came. A reader who sees one line alone understands it at once.',
    'Each line fits any mercenary of that kind and any company: no past event that may not have happened (a won battle, a dead friend), no man or woman said of the speaker (unless the kind is always one), no name of a step and no number. Safe for work.',
    'Write each line as the number of the step, a bar, then the line: "3 | The baker knew who we were today." Go through the steps in order.', SET].join('\n\n'),
  user: (k, n) => `${k.brief}\n\n${lines(n + n % 20, `lines, ${Math.ceil(n / 20)} for each step from 2 to 21`)}`,
  words: [2, 12], chars: 66, spoken: true, tags: () => Object.keys(FAME),
};

export const POOLS: PoolSpec[] = [prestigeCheers, foeNames, weapons, moveNames, epithets, trades, quartersUses, relicNames, bossNames, checkLines, placeLines, paperComments, moments, relicLines, bios, thrallLooks, expressions, workPoses, bossDescriptors, moveModifiers, moveActions, relicPrefixes, relicSuffixes, relicObjects, thrallSpeech, captiveBios, themes, QUIRK(true), QUIRK(false), mercReplies];
