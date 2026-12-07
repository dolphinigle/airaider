// AI text requests (stage 6, D-0208, D-0322; ui-ai.md "The AI calls"). The engine records a request with the inputs it dealt
// and uses its fallback meanwhile; the orchestrator (src/ai) answers with { t: 'aiText', id, out }; engine/text/ai.ts checks
// every field against the request (picks on their deal, short lines, no digits, no markup) and keeps the fallback for a bad one.
// Inputs are words only: the model never sees a number (D-0278).

export type AiKind = 'quest' | 'run' | 'recruit' | 'abilities' | 'relic' | 'theme' | 'report' | 'moment';

interface ReqBase {
  id: string;              // `${kind}:${ref}`: one request per artifact (D-0309, single-shot)
  ref: string;             // the artifact it writes for (quest id, unit id, relic id, building name)
  week: number;            // made this week; it expires when the week ends (pruneAi)
  fallback: Record<string, unknown>; // what stands with no reply (the artifact's own text and the engine's picks), for the log and the GUI
}

/** A quest card (D-0310): picks from the card's deals, names, title, hook and a line per Unknown it drops. */
export interface QuestReq extends ReqBase {
  kind: 'quest';
  foeType: string; place: string; atoms: string[]; // the enemy type (data/foes.ts ENEMY_TYPES)
  mods: { deal: string[]; n: number };          // battle mods: pick n from the deal (D-0295)
  checks: { deal: string[]; n: number };        // check skills: pick n from the deal
  pairs: string[] | null;                        // Unknown only: the Weak/Resist pairs in words ("weak to fire, resists frost", "no weakness")
  foes: number;                                  // how many foe names (2–3)
  foeLooks?: string[];                           // FT-074 (D-1103 point 1156): what each named foe is as its art draws it, in name order ("Bandit wheel-shield thug, wolfkin (a man)")
  bossIs?: string;                               // FT-074: the boss's gender as its art draws it ('man' | 'woman'), absent for a beast or a thing
  // the Unknowns it drops, in node order (star as a word: plain, fine, rare); its Guaranteed leans in words, given facts the line may name
  // (D-0466, D-0467): `leans` the skills and qualities it is known for, `is` what it is (X2: a race or body word, a gender)
  drops: { kind: string; star: string; leans: string[]; is?: string[] }[];
  goal: string; bossWord: string;                // hashed atoms for the hook's job and the boss's name (E-0040: variety)
  boss: boolean;                                 // the card has a boss to name (E-0387 section 9: easy has none, point 136)
  // D-1124 (D-1103 point 397): a faction quest's sender: the faction's name, story, how its work arrives and how it talks (the roster's), its
  // sample line, and the envoy's title; the hook is written in the envoy's voice and the call names the envoy
  faction?: { name: string; story: string; form: string; voice: string; line: string; envoy: string; who: string; leader: string }; // D-1186: `who` the envoy's dealt first name, `leader` the leader's title and dealt name (the AI never names them)
}

/** A quest run (D-0309): lines in the order the run shows them. */
export interface RunReq extends ReqBase {
  kind: 'run';
  title: string; hook: string; foeType: string; place: string;
  weather?: string;    // D-1114: the quest's one weather in words ("rain"), absent when clear
  odd?: string;        // D-1103 point 1176: the quest's weird faction terms or its foes' battle mod, in plain words
  foes: string[]; boss: string; bossIs?: string; // bossIs: FT-074, the boss's gender as its art draws it
  // foes: E-0387, the fight's own foes (not the boss); a check: its curio's name (place), the reward check (prize) or a hazard (D-1103
  // point 154) and its kind (D-1114); room: D-1114, the room of the LOCATION the node plays in; odds: D-1156, the check's pass chance for
  // the merc who faces it as a word band (dialogue's ODDS_WORDS)
  nodes: ({ kind: 'fight'; boss: boolean; foes?: string[]; room?: string } | { kind: 'check'; skill: string; place?: string; act?: string; prize?: string; endsQuest?: boolean; hazard?: string; room?: string; odds?: string })[];
  party: { id: string; name: string; gender?: string; persona: string; speech: string; speechExamples?: string[]; speechExample?: string; traits: string[]; ties?: string[]; epithet?: string; leader?: string }[]; // D-1103 point 914: `leader`, the avatar's title, on the avatar alone; D-1186: `epithet` only on the departure call of a boss beaten // ties: D-1123's blurb for each squadmate with family or a status
  speaking: number[];  // node indices that speak (engine-selected, no gameplay rng): `before` lines; with `after`, the after-lines' nodes
  // D-0599: the after lines, from the run as foreseen: what happened at each speaking node in words (in `speaking` order; D-1191: the
  // words alone, the prompt names the node from `nodes`), the end in words, and the mercs alive at the end (each gets an end line).
  // Absent: the before lines (intro and one line a speaking node). D-1191: both are asked in one call at departure (src/ai).
  after?: { facts: string[]; end: string; alive: string[]; talk?: Record<string, string> }; // talk: D-1072, each merc's dealt Reward topic in words
}

/** A met recruit or captive (a captive ticket's Stranger, D-0428; `thrall` false for both now), or a starter (fixed: the engine's skill picks stand) (D-0298, D-0304, D-0309). */
export interface RecruitReq extends ReqBase {
  kind: 'recruit';
  thrall: boolean; fixed: boolean;
  captive?: true;                                // D-0594: a captive ticket's Stranger (its greeting is a captive's)
  race: string; gender: string; background: string; traits: string[]; found: string;
  known: string[];                               // D-0466: given facts outside the deal: the skill leans that applied, then the wild skill
  fights: string[];                              // D-0466: the battle-skill leans that applied (given, outside the deal)
  work: { deal: string[]; n: number };           // non-battle skills: pick n
  battle: { deal: string[]; n: number };         // battle skills: pick n (0: none)
  quarters?: { n: number; pools: Record<string, string[]> }; // D-1145 (D-1103 points 538-540, 594-595, 613): its own Quarters goods, pick n a tier from each tier's pool (keys "2"-"4"); absent for a captive
  leader?: string;                               // D-1103 point 914: the avatar's title, what the company calls the leader the recruit talks to
  name: string; atom: string;                    // D-1186: the person's dealt name, given whole (the AI never writes or completes it); a dealt word for the backstory
  quirk?: string;                                // D-0548: a rare dealt speech quirk (QUIRKS), stored after the tone words in speech
  archetypes: { name: string; what: string; trait: string; talk: string }[]; // D-0619: the six dealt archetypes (roster/archetypes.ts), each with its meaning, the trait that dealt it and how it talks (E-0215 round 5)
  named?: boolean;                               // D-0614, D-0622: whether its greeting gives its first name (about half); absent for a captive
  does?: string;                                 // D-0641: the skill its greeting starts from: the highest-star skill the card gives as a fact (a starter: of all its skills), so the line matches what the unit can do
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
  offer: string[]; take: number;                 // mods: take `take` of the offer (at most one "to X")
  styles: string[];                              // the three styles: pick one ([] for an improvised attack: no style)
}

/** D-1178: a relic just revealed: `found` its Unknown's words, `kinds` its Type's subtypes, the model picks one as `kind` (the fallback's
 *  `kind` the hashed one), names it and writes a flavor line. The engine made every other pick. */
// D-1181: a Reliquary relic's crafter (maker), one of its memories in words and the relic sacrificed as its material (its name and Type)
export interface RelicReq extends ReqBase { kind: 'relic'; found: string; type: string; kinds: string[]; mods: string[] } // D-1237: mods, the relic's mods in plain words

/** A building theme (D-0303, D-0308): the Job's title and flavor, 0–2 wanted traits (D-1179: no relic slot's Style). */
export interface ThemeReq extends ReqBase {
  kind: 'theme';
  building: string; job: string; skill: string; text: string; theme: string;
  traits: string[];
}

/** The Base report's speech bubbles (D-0320): two or three speakers the engine picked, each with what they react to. */
export interface ReportReq extends ReqBase {
  kind: 'report';
  epithet?: EpithetNaming;
  speakers: { unit: string; who: string; about: string; ties?: string; paper?: PaperRef }[]; // ties: D-1123's blurb for each other speaker with family or a status // who: name, race, gender, background; about: the week's event in words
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
  good: boolean; place: string;
  pair: { name: string; persona: string; traits: string[]; examples: string[]; tie: string; leader?: string }[]; // D-1103 point 914: `leader`, the avatar's title
}

export interface EpithetNaming { unit: string; milestone: string; name: string; feat: string; detail: string }

export type AiRequest = QuestReq | RunReq | RecruitReq | AbilitiesReq | RelicReq | ThemeReq | ReportReq | MomentReq;

export interface AiState { requests: AiRequest[] }

/** The orchestrator's answer (out null = keep the fallback). Not a player choice: index.ts takes it outside choices(). */
export type TextCommand = { t: 'aiText'; id: string; out: Record<string, unknown> | null };
