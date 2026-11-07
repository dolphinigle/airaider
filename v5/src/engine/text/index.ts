// engine/text: fallback text (names, titles, ticket lines) and the AI requests (ai.ts; stage 6, D-0208, D-0322).
// Fallback text never draws from the game's rng: it hashes ids and the seed (ui-ai.md: the rng stream is the same with
// the AI on or off).

import type { GameState, Quest, Ticket } from '../types';
import { hash, hashPick } from '../util';

export {
  abilitiesRequest, weakRequest, aiLine, aiRequests, applyAiText, auditAi, checkReply, forgeRequest, line, materialRequest, modLabel, NAME, plainEffect, pruneAi,
  questDeal, questRequest, recruitRequest, reportRequest, runRequest, starWord, styleDeal, themeRequest,
} from './ai';
export { ATOMS, INITIALS, STUFF, hashDeal } from './atoms';

const FIRST = ['Ash', 'Bryn', 'Cato', 'Dara', 'Edda', 'Fenn', 'Gale', 'Hale', 'Ines', 'Jory', 'Kael', 'Lark', 'Mira', 'Nox', 'Orla', 'Pell', 'Quin', 'Rook', 'Sela', 'Tamsin', 'Ulla', 'Vane', 'Wren', 'Yara', 'Zed'];
const LAST = ['Ashford', 'Blackwell', 'Crane', 'Dunmore', 'Ember', 'Fallow', 'Greaves', 'Holt', 'Ironside', 'Marsh', 'Northway', 'Pike', 'Rook', 'Stone', 'Thorne', 'Vale'];

/**
 * A merc's or thrall's fallback name, stable for its id and the game's seed. A name already held by a unit in the fort or
 * among the met Strangers is skipped (E-0039 playtest r2: 25 × 16 names gave two "Jory Northway" within 13 weeks).
 */
export function fallbackName(s: GameState, key: string): string {
  const taken = new Set([...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? []), ...s.roster.met].map(m => m.name));
  let name = '';
  for (let i = 0; i < 50 && (!name || taken.has(name)); i++) {
    const k = i ? `${key}:${i}` : key;
    name = `${hashPick(`${s.seed}:${k}:f`, FIRST)} ${hashPick(`${s.seed}:${k}:l`, LAST)}`;
  }
  return name;
}

const PLACES = ['the salt marsh', 'the old mill', 'the north road', 'the sunken chapel', 'the quarry', 'the border fort', 'the ash woods', 'the river ford'];
const GOALS = ['Clear', 'Scout', 'Raid', 'Escort through', 'Hunt in', 'Secure'];

/** A quest card's fallback title and hook (stage 6: the quest card call writes them). TODO(text): v4's tone (D-0309). */
export function questText(s: GameState, q: Pick<Quest, 'id' | 'family' | 'difficulty'>): { title: string; hook: string } {
  const place = questPlace(s, q);
  return { title: `${hashPick(`${s.seed}:${q.id}:g`, GOALS)} ${place}`, hook: `${q.family} foes gather near ${place}.` };
}
/** The quest's place (the fallback title's, and the word the quest card call is dealt). */
export const questPlace = (s: GameState, q: Pick<Quest, 'id'>): string => hashPick(`${s.seed}:${q.id}:p`, PLACES);

const FOES: Record<string, { foes: string[]; boss: string[] }> = {
  Humanoid: { foes: ['Bandit', 'Cutthroat', 'Deserter', 'Raider', 'Slaver'], boss: ['Bandit Chief', 'Warlord', 'Renegade Captain'] },
  Beast: { foes: ['Wolf', 'Boar', 'Marsh Lizard', 'Carrion Bird', 'Cave Bear'], boss: ['Alpha Wolf', 'Old Tusker', 'Great Wyrm'] },
  Undead: { foes: ['Skeleton', 'Ghoul', 'Wight', 'Restless Dead', 'Bone Hound'], boss: ['Barrow King', 'Lich', 'Grave Lord'] },
  Construct: { foes: ['Clockwork Guard', 'Stone Sentinel', 'Iron Hound', 'Golem Shard', 'Brass Drone'], boss: ['Iron Colossus', 'Forge Golem', 'Warden Engine'] },
  Eldritch: { foes: ['Spawn', 'Gibberer', 'Void Eye', 'Tendril Horror', 'Shade'], boss: ['Dreaming Maw', 'Star Spawn', 'Hollow Prophet'] },
  Unknown: { foes: ['Thing', 'Stalker', 'Mimic', 'Shape', 'Lurker'], boss: ['Nameless One', 'The Hunger', 'Veiled Horror'] },
};

/** A quest's fallback foe names (2–3) and boss name, from its family (D-0310: the quest card call names them in stage 6). */
export function questFoes(s: GameState, q: Pick<Quest, 'id' | 'family'>): { foeNames: string[]; bossName: string } {
  const t = FOES[q.family] ?? FOES.Unknown!, n = 2 + (hash(`${s.seed}:${q.id}:n`) % 2), start = hash(`${s.seed}:${q.id}:f`) % t.foes.length;
  return { foeNames: Array.from({ length: n }, (_, i) => t.foes[(start + i) % t.foes.length]!), bossName: hashPick(`${s.seed}:${q.id}:b`, t.boss) };
}

const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
const KIND_WORD: Record<Ticket['kind'], string> = { recruit: 'Stranger (recruit)', captive: 'Stranger (captive)', material: 'Unidentified material' };
// D-0304: the reveal never contradicts the line, so a Stranger is a person and an Unidentified item a thing
const PEOPLE = ['a scarred deserter', 'a quiet wanderer', 'a sharp-eyed drifter', 'a sullen brute'];
const THINGS = ['a worn trinket', 'a strange bundle', 'a dented crate', 'a tarnished heirloom'];

/** A ticket's fallback line (D-0304: the game says what the unknown is; never "ticket"). */
export function ticketLine(s: GameState, t: Pick<Ticket, 'id' | 'kind' | 'star'>): string {
  const nouns = t.kind === 'recruit' || t.kind === 'captive' ? PEOPLE : THINGS;
  return `${ticketPrefix(t)}: ${hashPick(`${s.seed}:${t.id}:n`, nouns)}`;
}
/** A ticket line's fixed part (kind and star); the AI writes the words after it. */
export const ticketPrefix = (t: Pick<Ticket, 'kind' | 'star'>): string => `${KIND_WORD[t.kind]} ${STAR(t.star)}`;
export const starText = STAR;

// ------------------------------------------------------------ roster fallback text (plain, no AI; the reveal call replaces it in stage 6)

const PLACE_FROM = ['the salt marsh', 'the north road', 'a border village', 'the river towns', 'the hill farms', 'the old capital', 'a fishing port', 'the ash woods'];
const TURNS = ['left after a bad season', 'is looking for steady pay', 'owes money to the wrong people', 'wants a roof and a meal', 'was thrown out by kin', 'is running from something'];

/** A very short backstory for a revealed merc or thrall (D-0309), from its background and race. */
export function backstoryLine(s: GameState, id: string, background: string, race: string, thrall: boolean): string {
  const from = hashPick(`${s.seed}:${id}:b`, PLACE_FROM), a = /^[aeiou]/i.test(race) ? 'An' : 'A';
  return thrall ? `${a} ${race} ${background.toLowerCase()} taken near ${from}.` : `${a} ${race} ${background.toLowerCase()} from ${from}; ${hashPick(`${s.seed}:${id}:t`, TURNS)}.`;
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
