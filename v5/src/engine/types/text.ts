// AI text requests (stage 6, D-0208, D-0322; ui-ai.md "The AI calls"). The engine records a request with the inputs it dealt
// and uses its fallback meanwhile; the orchestrator (src/ai) answers with { t: 'aiText', id, out }; engine/text/ai.ts checks
// every field against the request (picks on their deal, short lines, no digits, no markup) and keeps the fallback for a bad one.
// Inputs are words only: the model never sees a number (D-0278).

export type AiKind = 'quest' | 'run' | 'recruit' | 'abilities' | 'relic' | 'material' | 'forge' | 'theme' | 'report';

interface ReqBase {
  id: string;              // `${kind}:${ref}`: one request per artifact (D-0309, single-shot)
  ref: string;             // the artifact it writes for (quest id, unit id, relic id, gear id, building name)
  week: number;            // made this week; it expires when the week ends (pruneAi)
  fallback: Record<string, unknown>; // what stands with no reply (the artifact's own text and the engine's picks), for the log and the GUI
}

/** A quest card (D-0310): picks from the card's deals, names, title, hook and a line per Unknown it drops. */
export interface QuestReq extends ReqBase {
  kind: 'quest';
  family: string; difficulty: string; place: string; atoms: string[];
  mods: { deal: string[]; n: number };          // battle mods: pick n from the deal (D-0295)
  checks: { deal: string[]; n: number };        // check skills: pick n from the deal
  pairs: string[] | null;                        // Unknown only: the Weak/Resist pairs in words ("weak to fire, resists frost", "no weakness")
  foes: number;                                  // how many foe names (2–3)
  drops: { kind: string; star: string }[];       // the Unknowns it drops, in node order (star as a word: plain, fine, rare)
  goal: string; bossWord: string;                // hashed atoms for the hook's job and the boss's name (E-0040: variety)
}

/** A quest run (D-0309): lines in the order the run shows them. */
export interface RunReq extends ReqBase {
  kind: 'run';
  title: string; hook: string; family: string; place: string; atoms: string[];
  foes: string[]; boss: string;
  nodes: ({ kind: 'fight'; boss: boolean } | { kind: 'check'; skill: string; endsQuest?: boolean })[];
  party?: { id: string; name: string; persona: string; speech: string; speechExamples?: string[]; speechExample?: string; traits: string[] }[]; // absent on old queued requests
  speaking?: number[]; // engine-selected node indices, without gameplay RNG

}

/** A met recruit or thrall-to-be (a captive ticket's Stranger), or a starter (fixed: the engine's skill picks stand) (D-0298, D-0304, D-0309). */
export interface RecruitReq extends ReqBase {
  kind: 'recruit';
  thrall: boolean; fixed: boolean;
  race: string; gender: string; background: string; traits: string[]; found: string;
  wild: string;                                  // the wild skill, outside the deal
  work: { deal: string[]; n: number };           // non-battle skills: pick n
  battle: { deal: string[]; n: number };         // battle skills: pick n (0: none)
  styles: string[];                              // their room's Style: pick one
  initial: string; atom: string;                 // dealt atoms: the name's first letters, a word for the backstory
}

/**
 * One battle skill's ability (D-0293, D-0294): pick one of three, its mods from the offer, and name it. A weak ability
 * (D-0331, `weak` true): `skill` is its base (non-battle) skill, no mods; the model picks and names it from that skill.
 */
export interface AbilitiesReq extends ReqBase {
  kind: 'abilities';
  skill: string; who: string; name: string; weak?: boolean;
  deal: { name: string; text: string }[];       // the three abilities, effects in words
  offer: string[]; take: number;                 // mods: take `take` of the offer (at most one "to X")
  skin: string;                                  // the weapon, school or beast as the card shows it (E-0040: names came from nowhere)
}

/** An identified relic (D-0299): the subtype and qualities from deals, and a name. */
export interface RelicReq extends ReqBase {
  kind: 'relic';
  type: string; found: string; subtypes: string[]; // subtypes: '' = none
  qualities: { group: string; deal: string[] }[]; // the non-wild qualities, one pick each
  fixed: string[];                               // the wild quality's value (not picked)
}

/** An identified material (D-0304): its name and a flavor line. */
export interface MaterialReq extends ReqBase { kind: 'material'; found: string; mods: string[]; stuff: string }

/** A forged kit (D-0304; v4's kit call): the outfit's name and a flavor line. */
export interface ForgeReq extends ReqBase { kind: 'forge'; material: string; mods: string[]; outcome: string; who: string; weapon: string }

/** A building theme (D-0303, D-0308): the Job's title and flavor, 0–2 wanted traits, the relic slot's Style. */
export interface ThemeReq extends ReqBase {
  kind: 'theme';
  building: string; job: string; skill: string; text: string; theme: string;
  traits: string[]; styles: string[];
}

/** The Base report's speech bubbles (D-0320): two or three speakers the engine picked, each with what they react to. */
export interface ReportReq extends ReqBase {
  kind: 'report';
  speakers: { unit: string; who: string; about: string }[]; // who: name, race, gender, background; about: the week's event in words
}

export type AiRequest = QuestReq | RunReq | RecruitReq | AbilitiesReq | RelicReq | MaterialReq | ForgeReq | ThemeReq | ReportReq;

export interface AiState { requests: AiRequest[] }

/** The orchestrator's answer (out null = keep the fallback). Not a player choice: index.ts takes it outside choices(). */
export type TextCommand = { t: 'aiText'; id: string; out: Record<string, unknown> | null };
