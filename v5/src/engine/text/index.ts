// engine/text: fallback text (names, titles, ticket lines) and the AI request list (stage 6, D-0208, D-0322).
// Fallback text never draws from the game's rng: it hashes ids and the seed (ui-ai.md: the rng stream is the same with
// the AI on or off). Stage 6 adds the requests, their checks and applyAiText; until then the list stays empty.

import type { AiRequest, Command, GameEvent, GameState, Quest, Ticket } from '../types';
import { hash, hashPick } from '../util';

const FIRST = ['Ash', 'Bryn', 'Cato', 'Dara', 'Edda', 'Fenn', 'Gale', 'Hale', 'Ines', 'Jory', 'Kael', 'Lark', 'Mira', 'Nox', 'Orla', 'Pell', 'Quin', 'Rook', 'Sela', 'Tamsin', 'Ulla', 'Vane', 'Wren', 'Yara', 'Zed'];
const LAST = ['Ashford', 'Blackwell', 'Crane', 'Dunmore', 'Ember', 'Fallow', 'Greaves', 'Holt', 'Ironside', 'Marsh', 'Northway', 'Pike', 'Rook', 'Stone', 'Thorne', 'Vale'];

/** A merc's or captive's fallback name, stable for its id and the game's seed. */
export function fallbackName(s: GameState, key: string): string {
  return `${hashPick(`${s.seed}:${key}:f`, FIRST)} ${hashPick(`${s.seed}:${key}:l`, LAST)}`;
}

const PLACES = ['the salt marsh', 'the old mill', 'the north road', 'the sunken chapel', 'the quarry', 'the border fort', 'the ash woods', 'the river ford'];
const GOALS = ['Clear', 'Scout', 'Raid', 'Escort through', 'Hunt in', 'Secure'];

/** A quest card's fallback title and hook (stage 6: the quest card call writes them). TODO(text): v4's tone (D-0309). */
export function questText(s: GameState, q: Pick<Quest, 'id' | 'family' | 'difficulty'>): { title: string; hook: string } {
  const place = hashPick(`${s.seed}:${q.id}:p`, PLACES);
  return { title: `${hashPick(`${s.seed}:${q.id}:g`, GOALS)} ${place}`, hook: `${q.family} foes gather near ${place}.` };
}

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
const KIND_WORD: Record<Ticket['kind'], string> = { recruit: 'Stranger (recruit)', captive: 'Stranger (captive)', relic: 'Unidentified relic', material: 'Unidentified material' };
const NOUNS = ['a scarred deserter', 'a quiet wanderer', 'a sharp-eyed drifter', 'a sullen brute', 'a worn trinket', 'a strange bundle', 'a dented crate', 'a tarnished heirloom'];

/** A ticket's fallback line (D-0304: the game says what the unknown is; never "ticket"). */
export function ticketLine(s: GameState, t: Pick<Ticket, 'id' | 'kind' | 'star'>): string {
  return `${KIND_WORD[t.kind]} ${STAR(t.star)}: ${hashPick(`${s.seed}:${t.id}:n`, NOUNS)}`;
}
export const starText = STAR;

// ------------------------------------------------------------ AI requests (stage 6)

/** What waits for AI text (the src/ai orchestrator reads this). Empty until stage 6. */
export const aiRequests = (s: GameState): AiRequest[] => s.ai.requests;

/** Drop requests whose artifact is gone (an expired quest, a passed Stranger …). TODO(stage 6). */
export function pruneAi(_s: GameState): void {}

/** Apply an AI reply field by field against its request; a bad field keeps its fallback (ui-ai.md). TODO(stage 6). */
export function applyAiText(s: GameState, cmd: Extract<Command, { t: 'aiText' }>, ev: GameEvent[]): void {
  const req = s.ai.requests.find(r => r.id === cmd.id);
  if (!req) return; // the artifact moved on: nothing to do, never an error (v4)
  s.ai.requests = s.ai.requests.filter(r => r.id !== cmd.id);
  ev.push({ t: 'info', text: `AI text for ${req.kind} ${req.ref} (not applied yet: stage 6).` });
}

// ------------------------------------------------------------ roster fallback text (plain, no AI; the reveal call replaces it in stage 6)

const PLACE_FROM = ['the salt marsh', 'the north road', 'a border village', 'the river towns', 'the hill farms', 'the old capital', 'a fishing port', 'the ash woods'];
const TURNS = ['left after a bad season', 'is looking for steady pay', 'owes money to the wrong people', 'wants a roof and a meal', 'was thrown out by kin', 'is running from something'];

/** A very short backstory for a revealed merc or captive (D-0309), from its background and race. */
export function backstoryLine(s: GameState, id: string, background: string, race: string, captive: boolean): string {
  const from = hashPick(`${s.seed}:${id}:b`, PLACE_FROM), a = /^[aeiou]/i.test(race) ? 'An' : 'A';
  return captive ? `${a} ${race} ${background.toLowerCase()} taken near ${from}.` : `${a} ${race} ${background.toLowerCase()} from ${from}; ${hashPick(`${s.seed}:${id}:t`, TURNS)}.`;
}

const RELIC_ADJ = ['Old', 'Worn', 'Fine', 'Carved', 'Gilded', 'Plain', 'Painted', 'Heavy'];
/** A relic's fallback name from its Style (if any), subtype and Type (D-0299). */
export function relicName(s: GameState, id: string, type: string, subtype: string | null, style: string | null): string {
  return `${style ?? hashPick(`${s.seed}:${id}:a`, RELIC_ADJ)} ${subtype ?? type}`;
}

const KIT_ADJ = ['Worn', 'Patched', 'Sturdy', 'Fine', 'Masterwork', 'Storied'];
const KIT_NOUN = ['Mercenary Outfit', 'Traveler\'s Gear', 'Scout Kit', 'Field Harness', 'Guard Uniform', 'Hunter\'s Garb'];
/** A material's (kit's) fallback name: the whole outfit, its adjective from the star (D-0304). */
export function gearName(s: GameState, id: string, star: number): string {
  return `${KIT_ADJ[Math.min(KIT_ADJ.length - 1, Math.floor(star) - 1)]} ${hashPick(`${s.seed}:${id}:k`, KIT_NOUN)}`;
}
