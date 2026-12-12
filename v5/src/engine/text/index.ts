// engine/text: fallback text (names, titles, ticket lines) and the AI requests (ai.ts; stage 6, D-0208, D-0322).
// Fallback text never draws from the game's rng: it hashes ids and the seed (ui-ai.md: the rng stream is the same with
// the AI on or off).

import type { Foe, GameState, Lean, Quest, Ticket } from '../types';
import { hash, hashPick } from '../util';
import { defaultFoeName } from '../fight/foes';
import { RELIC_SUBTYPES, raceWord, typeSingular, type RelicType } from '../data';
import { BOSS_WORDS } from './atoms';
import { foeLook } from '../data/foeLooks';
import BOSS_DESCRIPTORS from '../data/pools/boss-descriptors.json';
import RELIC_OBJECTS from '../data/pools/relic-objects.json';
import RELIC_PREFIXES from '../data/pools/relic-prefixes.json';
import RELIC_SUFFIXES from '../data/pools/relic-suffixes.json';
import CAPTIVE_BIOS from '../data/pools/captive-bios.json';
import { RELIC_MOD } from '../data/relicMods';

export {
  abilitiesRequest, ruleWords, aiRequests, applyAiText, auditAi, checkReply, line, relicRequest, modLabel, NAME, pruneAi,
  QUARTERS_TIERS, quartersKey, questDeal, quirkSpeech, recruitRequest, reportRequest, runAfterRequest, runRequest, starWord, styleDeal, themeRequest, thrallRequest, becomingThrall, chatRequest,
} from './ai';
export { ATOMS, STUFF, hashDeal } from './atoms';

// D-1186: names are the engine's (engine/names: the E-0418 lists and generators); the stand-in name lists and fallbackName are gone.

const PLACES = ['the salt marsh', 'the old mill', 'the north road', 'the sunken chapel', 'the quarry', 'the border fort', 'the ash woods', 'the river ford'];
const GOALS = ['Clear', 'Scout', 'Raid', 'Escort through', 'Hunt in', 'Secure'];

/** A quest card's fallback title and hook (stage 6: the quest card call writes them). TODO(text): v4's tone (D-0309). */
export function questText(s: GameState, q: Pick<Quest, 'id' | 'foeType' | 'difficulty'> & Partial<Pick<Quest, 'place'>>): { title: string; hook: string } {
  const place = questPlace(s, q);
  return { title: `${hashPick(`${s.seed}:${q.id}:g`, GOALS)} ${place}`, hook: `${q.foeType} gather near ${place}.` };
}
/** The quest's place (the fallback title's, and the words the quest card call is dealt): D-1114, its LOCATION's name ("the robbers'
 *  woods"); a hand-built quest without one, a hashed place word. */
export const questPlace = (s: GameState, q: Pick<Quest, 'id'> & Partial<Pick<Quest, 'place'>>): string =>
  q.place?.home ? 'the hold' : q.place?.location ? q.place.location.replace(/^The /, 'the ') : hashPick(`${s.seed}:${q.id}:p`, PLACES); // D-1103 point 887: a raid at home

/** The word the quest's boss name is built on: the card call's dealt word (E-0040: variety), and the fallback's. */
/** FT-074 (D-1103 point 1156): the boss word, hashed from the words that fit the boss's art (its gender; a beast or a thing the plain ones) */
export const bossWord = (s: GameState, q: Pick<Quest, 'id' | 'foeType' | 'nodes'>): string => {
  const g = bossGender(q), W = BOSS_WORDS;
  return hashPick(`${s.seed}:${q.id}:boss`, g ? [...W.any, ...W.person, ...W[g]] : W.any);
};
/** E-0479 (the designer, 2026-12-09, names from parts: "boss names: ok sounds good"): the first half of the boss's name, dealt by hash from its
 *  foe type's descriptor pool (data/pools/boss-descriptors.json, each fitting every boss word): "Pyre" + "Widow"; a type with none, its singular */
export const bossDescriptor = (s: GameState, q: Pick<Quest, 'id' | 'foeType'>): string => {
  const xs = (BOSS_DESCRIPTORS as Record<string, string[]>)[q.foeType];
  return xs?.length ? hashPick(`${s.seed}:${q.id}:bossd`, xs) : typeSingular(q.foeType);
};
/** FT-074: the boss's gender as its art draws it ('' a beast or a thing, or a quest with no boss) */
export const bossGender = (q: Pick<Quest, 'foeType' | 'nodes'>): '' | 'man' | 'woman' => {
  const b = q.nodes.flatMap(n => (n.kind === 'fight' ? n.line ?? [] : [])).find(f => f.boss);
  return (b && foeLook(q.foeType, b.arch, 'boss')?.gender) || '';
};

/**
 * A quest's fallback foe names and boss name (D-0310: the quest card call names them). E-0387 section 5: every foe but the boss, in line
 * order fight by fight, is named its type's singular + archetype ("Skeleton Guardian"); the card call's names replace them in order. The
 * boss is its type's singular + the card's boss word ("Skeleton Widow"; D-1110).
 */
/** E-0468 cold read ("Spirit Area Damage Wizard"): a fallback foe name is its art's look, in title case ("Shieldback Beetle"), not its role */
const artFoeName = (type: string, arch: string | undefined, ver: Foe['ver']): string | undefined => {
  const w = foeLook(type, arch, ver ?? 'normal')?.what.split(',')[0];
  return w ? w.replace(/\b[a-z]/g, c => c.toUpperCase()) : undefined;
};
export function questFoes(s: GameState, q: Pick<Quest, 'id' | 'foeType' | 'nodes'>): { foeNames: string[]; bossName: string } {
  const foeNames = q.nodes.flatMap(n => (n.kind === 'fight' ? (n.line ?? []).filter(f => !f.boss).map(f => artFoeName(q.foeType, f.arch, f.ver) ?? defaultFoeName(q.foeType, f.arch)) : []));
  return { foeNames, bossName: `${bossDescriptor(s, q)} ${bossWord(s, q)}` }; // E-0479: was the type's singular ("Skeleton Widow")
}

const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
const KIND_WORD: Record<Ticket['kind'], string> = { recruit: 'Stranger (recruit)', captive: 'Stranger (captive)', relic: 'Unidentified relic' };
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
  Clever: 'answers before the question ends', Dim: 'a slow, friendly stare', Tall: 'ducks under every beam', Short: 'feet that do not reach the floor',
};
/** Every lean's template flavor by the lean's name (a test checks no line names another trait, skill, race, gender or quality). */
export const LEAN_FLAVOR: Record<string, string>[] = [SKILL_FLAVOR, RACE_FLAVOR, BODY_FLAVOR];
const leanFlavor = (l: Lean): string | undefined =>
  l.group === 'Skill' ? (l.star != null ? SKILL_FLAVOR[l.name] : `${/^[aeiou]/i.test(l.name) ? 'an' : 'a'} ${l.name.toLowerCase()} hand would want it`) : (l.kind === 'race' ? RACE_FLAVOR[l.name] : BODY_FLAVOR[l.name]);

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

/** D-1103 point 1399 (E-0500): the captive bios for a background: a held unit's old trade and how it was taken, ending at the capture. */
const CAPTIVE_BIO: Readonly<Record<string, readonly string[]>> = CAPTIVE_BIOS;
/** Point 1399: the card call's example bio for a held unit (another line than its AI-off bio); '' with no pool for the background. */
export const captiveBioLike = (s: Pick<GameState, 'seed'>, id: string, background: string): string => {
  const pool = CAPTIVE_BIO[background];
  return pool?.length ? hashPick(`${s.seed}:${id}:biolike`, pool) : '';
};

/** A very short backstory for a revealed merc or thrall (D-0309), from its background and race. Point 1399: a held one (a captive or a
 *  thrall) deals its background's captive bio (E-0500), the template only for a background with none. */
export function backstoryLine(s: GameState, id: string, background: string, race: string, thrall: boolean): string {
  const from = hashPick(`${s.seed}:${id}:b`, PLACE_FROM), word = raceWord(race), a = /^[aeiou]/i.test(word) ? 'An' : 'A'; // D-0821: the shown name
  const held = thrall ? CAPTIVE_BIO[background] : undefined;
  if (held?.length) return hashPick(`${s.seed}:${id}:bio`, held);
  return thrall ? `${a} ${word} ${background.toLowerCase()} taken near ${from}.` : `${a} ${word} ${background.toLowerCase()} from ${from}; ${hashPick(`${s.seed}:${id}:t`, TURNS)}.`;
}

const RELIC_ADJ = ['Old', 'Worn', 'Fine', 'Carved', 'Gilded', 'Plain', 'Painted', 'Heavy'];
/** D-1178: a relic's subtype with the AI off, hashed from its id: one of its Type's subtypes (RELIC_SUBTYPES). */
export const relicSubtype = (s: GameState, id: string, type: string): string => hashPick(`${s.seed}:${id}:n`, RELIC_SUBTYPES[type as RelicType] ?? [type]);
/** A relic's fallback name (D-0427): a plain adjective and its subtype (the subtypes are the nouns; D-1237: no Style or Element to lead). */
/** E-0479 (the designer, 2026-12-09: "relics should have compound names too" ... "oke one prefx/suffx probably best"): [prefix] <object>
 *  [of ...]: the object dealt from its subtype's pool, a front word from one mod's pool and an ending from another's (one mod: either);
 *  no mods (or no parts yet), a plain word and the object. `mods` are RELIC_MOD ids. */
export function relicName(s: GameState, id: string, type: string, subtype = relicSubtype(s, id, type), mods: readonly string[] = []): string {
  const k = `${s.seed}:${id}`, objs = (RELIC_OBJECTS as Record<string, string[]>)[subtype] ?? [];
  const pre = RELIC_PREFIXES as Record<string, string[]>, suf = RELIC_SUFFIXES as Record<string, string[]>;
  const ms = mods.map(x => RELIC_MOD[x]?.name ?? '').filter(x => pre[x]?.length && suf[x]?.length);
  const i = hash(`${k}:p`) % Math.max(1, ms.length), front = ms.length > 1 || (ms.length === 1 && hash(`${k}:f`) % 2) ? ms[i] : undefined;
  const end = ms.length > 1 ? ms[(i + 1 + (hash(`${k}:s`) % (ms.length - 1))) % ms.length] : front ? undefined : ms[0];
  // E-0479 read: a front word before a two-word thing stacks ("Javelin Satyr Greaves"), so a name with one takes a one-word thing
  const short = objs.filter(x => !x.includes(' ')), pool = (front || !ms.length) && short.length ? short : objs, obj = pool.length ? hashPick(`${k}:o`, pool) : subtype;
  if (!ms.length) return `${hashPick(`${k}:a`, RELIC_ADJ)} ${obj}`;
  return [front && hashPick(`${k}:pw`, pre[front]!), obj, end && hashPick(`${k}:sw`, suf[end]!)].filter(Boolean).join(' ');
}

