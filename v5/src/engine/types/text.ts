// AI text requests (stage 6, D-0208, D-0322; ui-ai.md "The AI calls"). The engine records a request with the inputs it dealt
// and uses its fallback meanwhile; the orchestrator (src/ai) answers with { t: 'aiText', id, out }; engine/text/ai.ts checks
// every field against the request (picks on their deal, short lines, no digits, no markup) and keeps the fallback for a bad one.
// Inputs are words only: the model never sees a number (D-0278).

import type { BarkOn } from './core';

export type AiKind = 'run' | 'recruit' | 'abilities' | 'relic' | 'theme' | 'report' | 'moment' | 'thrall' | 'chat';

interface ReqBase {
  id: string;              // `${kind}:${ref}`: one request per artifact (D-0309, single-shot)
  ref: string;             // the artifact it writes for (quest id, unit id, relic id, building name)
  week: number;            // made this week; it expires when the week ends (pruneAi)
  fallback: Record<string, unknown>; // what stands with no reply (the artifact's own text and the engine's picks), for the log and the GUI
}

/** A quest run (D-0309): lines in the order the run shows them. */
export interface RunReq extends ReqBase {
  kind: 'run';
  company?: string;                              // the company's name (names/company companyForAi)
  title: string; hook: string; foeType: string; place: string;
  weather?: string;    // D-1114: the quest's one weather in words ("rain"), absent when clear
  // D-1103 points 1176, 1178, 1216 (E-0475): one or two dealt remarks: the quest's odd terms (no id), or a squad merc's match on the quest
  // (id: that merc says it; sure: it suits them, else it works against them; like: lines of its archetype's pool in that tone), plain words
  remarks?: { id?: string; about: string; sure?: boolean; like?: string[] }[];
  naming?: { looks: string[]; bossWord?: string; bossLike?: string }; // D-1103 point 1187: the foes to name (each one's look, in order) and the boss's word; the card call did it
  foes: string[]; boss: string; bossIs?: string; // bossIs: FT-074, the boss's gender as its art draws it
  // foes: E-0387, the fight's own foes (not the boss); a check: its curio's name (place), the reward check (prize) or a hazard (D-1103
  // point 154) and its kind (D-1114); room: D-1114, the room of the LOCATION the node plays in; odds: D-1156, the check's pass chance for
  // the merc who faces it as a word band (dialogue's ODDS_WORDS)
  nodes: ({ kind: 'fight'; boss: boolean; foes?: string[]; room?: string } | { kind: 'check'; skill: string; place?: string; act?: string; prize?: string; endsQuest?: boolean; hazard?: string; room?: string; odds?: string })[];
  party: { id: string; name: string; gender?: string; persona: string; speech: string; speechExamples?: string[]; traits: string[]; ties?: string[]; epithet?: string; leader?: string; thrall?: string }[]; // D-1103 point 1370: `thrall`, a thrall's disposition (points 1140, 1141: a thrall speaker is named as one, its disposition for flavor); // D-1103 point 914: `leader`, the avatar's title, on the avatar alone; D-1186, point 1284: `epithet`, the displayed one, on every run call // ties: D-1123's blurb for each squadmate with family or a status
  speaking: number[];  // node indices that speak (engine-selected, no gameplay rng): `before` lines; with `after`, the after-lines' nodes
  // D-0599: the after lines, from the run as foreseen: what happened at each speaking node in words (in `speaking` order; D-1191: the
  // words alone, the prompt names the node from `nodes`), the end in words, and the mercs alive at the end (each gets an end line).
  // Absent: the before lines (intro and one line a speaking node). D-1191: both are asked in one call at departure (src/ai).
  after?: { facts: string[]; end: string; alive: string[]; talk?: Record<string, string> }; // talk: D-1072, each merc's dealt Reward topic in words
}

/** A met recruit or captive (a captive ticket's Stranger, D-0428), or a starter (D-0298, D-0304, D-0309). D-1103 point 1628: the engine
 *  rolls every skill; the model picks the background from the offer, then writes the trade, the hidden gist and the bio. */
export interface RecruitReq extends ReqBase {
  kind: 'recruit';
  thrall: boolean;
  captive?: true;                                // D-0594: a captive ticket's Stranger (its greeting is a captive's)
  race: string; gender: string; traits: string[];
  nature: string[];                              // the traits its story may use: personality, body, mark and mood (no Body type)
  met: string;                                   // D-1103 points 1236, 1624: how it came to the company, in words
  skills: { name: string; grade: string }[];     // point 1628: storySkills, the best first, each with how good it is in words
  offer: { name: string; like: string[] }[];     // point 1628: the backgrounds to pick from, each with example trades
  theme: string;                                 // point 1628: the loose theme its story is built around
  bioQuirk?: { small: boolean; like: string[] }; // point 1628: the quirk its bio tells, three to choose from
  quarters?: { n: number; pools: Record<string, string[]> }; // D-1145 (D-1103 points 538-540, 594-595, 613): its own Quarters goods, pick n a tier from each tier's pool (keys "2"-"4"); absent for a captive
  leader?: string;                               // D-1103 point 914: the avatar's title, what the company calls the leader the recruit talks to
  name: string;                                  // D-1186: the person's dealt name, given whole (the AI never writes or completes it)
  quirk?: string;                                // D-0548: a rare dealt speech quirk (QUIRKS), stored after the tone words in speech
  archetypes: { name: string; what: string; trait: string; talk: string; greet?: string; remark?: string; reply?: { on: BarkOn; line: string } }[]; // D-0619: the six dealt archetypes (roster/archetypes.ts), each with its meaning, the trait that dealt it and how it talks (E-0215 round 5); greet, remark, reply: a line dealt from its pools
  named?: boolean;                               // D-0614, D-0622: whether its greeting gives its first name (about half); absent for a captive
}

/**
 * D-0561 item 8: a merc's fight call. A fighter (`skill` its class): pick a style of three and name the exact weapon or school,
 * pick one of three moves (plain name and rule), its mods from the offer, and name the move. `plain` (no combat skill; `skill`
 * its best skill): only a name for its plain hit.
 */
export interface AbilitiesReq extends ReqBase {
  kind: 'abilities';
  skill: string; who: string; name: string;
  uses?: string;                                 // D-0631: an improvised attack (no combat skill): the skill it fights with
  rule: string;                                  // the class's rule in words
  elements: string[];                            // D-0562: a Magic merc's two dealt elements by their labels ('Fire', 'Dark'): pick one; else []
  deal: { name: string; text: string }[];       // the three moves, rules in words
  nameLike?: { move: string; name: string };    // E-0479: the offline name of one move (from parts), the writer's dealt example
  offer: string[]; take: number;                 // mods: take `take` of the offer (at most one "to X")
  styles: string[];                              // the three styles: pick one ([] for an improvised attack: no style)
}

/** D-1178: a relic just revealed: `found` its Unknown's words, `kinds` its Type's subtypes, the model picks one as `kind` (the fallback's
 *  `kind` the hashed one), names it and writes a flavor line. The engine made every other pick. */
// D-1181: a Reliquary relic's crafter (maker), one of its memories in words and the relic sacrificed as its material (its name and Type)
export interface RelicReq extends ReqBase { kind: 'relic'; found: string; type: string; kinds: string[]; mods: string[]; theme: string } // D-1237: mods, the relic's mods in plain words

/** A building theme (D-0303, D-0308): the Job's title and flavor, 0–2 wanted traits (D-1179: no relic slot's Style). */
export interface ThemeReq extends ReqBase {
  kind: 'theme';
  building: string; job: string; skill: string; text: string; theme: string;
  traits: string[];
}

/** The Base report's speech bubbles (D-0320): two or three speakers the engine picked, each with what they react to. */
export interface ReportReq extends ReqBase {
  kind: 'report';
  company?: string;                              // the company's name (names/company companyForAi)
  speakers: { unit: string; who: string; about: string; take: string; ties?: string; paper?: PaperRef }[]; // ties: D-1123's blurb for each other speaker with family or a status // who: name, race, gender, background; about: the week's event in words
}
/** D-1103 point 1889 (the designer: "split that prompt, so the event flavor is a standalone prompt"): next week's list event re-titled and
 *  re-told for its cast (point 1550; events.md, point 1484), with its headline's comment (D-1187), said of that same telling. The post (id,
 *  week, its offline title), the news in words with the cast named, the cast, good or bad; `comment`: the headline's speaker as the report's. */
export interface EventReq extends ReqBase {
  kind: 'event';
  company?: string;
  event: { id: string; week: number; title: string; line: string; about: string; cast: string; names?: string[]; good: boolean };
  comment?: { unit: string; who: string; take: string; own: boolean; ties?: string }; // own: the speaker is in the event's cast
}
/** D-1103 point 1889 (the designer: "epithet should be its own, since its RARE and tiny"): this week's earned epithet, named by its own call. */
export interface EpithetReq extends ReqBase {
  kind: 'epithet';
  naming: EpithetNaming;
}
/** D-1187 (D-1103 points 764, 765): a paper headline's comment rides on the week report's call: the headline its line lands on (the log's
 *  id, week and title), found in the log or in the prepared week's posts. */
export interface PaperRef { id: string; week: number; title: string }

/**
 * D-1127 (D-1103 point 492): the paper's moment of the week, one interaction between two mercs: good or bad, the place in words, and
 * each merc's data (name, persona, personality traits, sample lines, how they stand to the other); the model writes the one line.
 */
export interface MomentReq extends ReqBase {
  kind: 'moment';
  good: boolean; place: string; theme: string; // theme: D-1103 point 1628, what it was about, loosely
  places?: string[]; // point 1297: a moment at home: the built buildings and 'outdoors', the writer picks `where` (its room in the scene)
  pair: { name: string; persona: string; traits: string[]; examples: string[]; tie: string; gist?: string; leader?: string; epithet?: string; thrall?: string }[]; // gist: point 1628, its past in one line; D-1103 point 914: `leader`, the avatar's title; point 1284: `epithet`, the displayed one; point 1429: `thrall`, a thrall's disposition (absent: a merc)
}

/**
 * D-1103 point 1388 (amends D-0613 for thralls; Claude's engine choices): a thrall's own lines, asked once its making is decided (the
 * Training Pit's make-a-thrall lesson set, a safety net at the conversion) and again when the player changes its disposition: its greeting
 * and two lines each for a job, a quest and a kindness (`gift`, said for a relic and a Patient bed). The id carries the disposition, so a
 * reply for an old one finds nothing. Never asked for a gagged disposition (its pool's muffles stand).
 */
export interface ThrallReq extends ReqBase {
  kind: 'thrall';
  disposition: string; gloss: string;           // the disposition (roster's TEMPERAMENTS) and its plain gloss ('' for a thrall-table temperament)
  manner?: string;                               // the designer's ruled manner (Brainwashed, Broken will), one sentence
  like: { greeting: string[]; job: string[]; quest: string[]; gift: string[] }; // dealt by hash from the disposition's pool (thrall-speech.json)
}

export interface EpithetNaming { unit: string; milestone: string; name: string; feat: string; detail: string }

/**
 * D-1103 point 1446 (the designer: "add a basic chat with merc/thrall feature", the basic version of v6's FT-097): one reply to the avatar's
 * last words. The id carries the talk's length, so a reply for a talk that moved on finds nothing. `lines`: the talk's last lines, as many as
 * the unit's memory size holds (P.ai.chatMemory tokens, about four characters a token), the avatar's newest last.
 */
export interface ChatReq extends ReqBase {
  kind: 'chat';
  company?: string;                              // the company's name (names/company companyForAi)
  name: string; persona: string; traits: string[]; speech: string; examples: string[];
  bio?: string;                                     // D-1103 point 1464: its bio (Merc.backstory, the recruit card's), its life before the company
  thrall?: string; manner?: string;                 // a thrall's disposition (absent: a merc) and its ruled manner (THRALL_MANNER: the gagged only muffle)
  doing?: string;                                   // what it does this week, in words ("works at the Farm", "is hurt: a broken arm")
  avatar: { name: string; title?: string };         // who it talks with: the player's avatar
  context?: string;                                 // the player's free text for this talk
  lines: { by: 'you' | 'unit'; text: string }[];
  goOn?: boolean;                                   // D-1103 point 1453: the avatar said nothing: the unit goes on (says or does what comes next)
}

export type AiRequest = RunReq | RecruitReq | AbilitiesReq | RelicReq | ThemeReq | ReportReq | EventReq | EpithetReq | MomentReq | ThrallReq | ChatReq;

export interface AiState { requests: AiRequest[] }

/** The orchestrator's answer (out null = keep the fallback). Not a player choice: index.ts takes it outside choices(). */
export type TextCommand = { t: 'aiText'; id: string; out: Record<string, unknown> | null };
