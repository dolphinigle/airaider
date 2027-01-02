// Written by tools/types.mjs from schemas/. Change those, then: npm run types

export interface AttackOffered {
  /** "Sword and shield". */
  style: string;
  /** What it does, a sentence each. */
  does: readonly string[];
}

export interface AttackWordsDealt {
  who: Person;
  /** By their number from 1. The first is the one they have. */
  offered: readonly AttackOffered[];
}

export interface BackgroundOffered {
  key: string;
  /** Jobs such a person can have had: "ship's cook". */
  jobs: readonly string[];
}

export interface CardDealt {
  company: string;
  who: Person;
  /** How they come to us: "caught on a quest". */
  from: string;
  /** Grown up at the fort. */
  isOurChild?: boolean;
  /** The first is the one they have. More than one: one may be picked. */
  backgrounds: readonly BackgroundOffered[];
}

export interface CommentAsked {
  field: string;
  speaker: Speaker;
  /** What it is about, in a sentence. */
  about: string;
}

export interface CommentsDealt {
  company: string;
  all: readonly CommentAsked[];
}

/** text: something said or told. texts: several, a bad one is passed over. name: Latin letters, no digits. names: exactly `most` of them. one-of: one of `of`. some-of: `least` to `most` of `of`, all different. nearest: one of `of`, a slip in its spelling is forgiven. as-it-is: kept as it comes. other: whoever asks checks it alone. */
export type FieldFormSort = 'text' | 'texts' | 'name' | 'names' | 'one-of' | 'some-of' | 'nearest' | 'as-it-is' | 'other';

/** One field the answer is to have, and how it is checked. Game and server check by this and nothing else, so they can't disagree. */
export interface FieldForm {
  name: string;
  /** text: something said or told. texts: several, a bad one is passed over. name: Latin letters, no digits. names: exactly `most` of them. one-of: one of `of`. some-of: `least` to `most` of `of`, all different. nearest: one of `of`, a slip in its spelling is forgiven. as-it-is: kept as it comes. other: whoever asks checks it alone. */
  sort: FieldFormSort;
  /** Letters of one text. */
  longest?: number;
  /** Letters of one text. */
  shortest?: number;
  /** The most words of one text. */
  words?: number;
  noDigits?: boolean;
  /** So many at least. */
  least?: number;
  /** So many at most. */
  most?: number;
  /** What can be picked. */
  of?: readonly string[];
  /** Their names may stand before a text ("Ann: …") and are taken off. */
  speakers?: readonly string[];
}

export interface AiRequest {
  kind: string;
  /** The number of the kind's form. A changed form is a new number. */
  form: number;
  /** Names the request for good. Sent twice, it is paid once. */
  key: string;
  /** What the kind's own form says. */
  dealt: Record<string, unknown>;
  fields: readonly FieldForm[];
  /** By button only: the most credits the player saw on it. */
  most?: number;
}

/** Tokens. */
export interface Used {
  /** Without those that were remembered. */
  in: number;
  remembered: number;
  out: number;
}

export interface AiAnswer {
  key: string;
  /** Each field with what it says, one text or several. A field that is missing keeps what the game has. */
  answer: Record<string, readonly string[]>;
  used: Used;
  /** In millionths of a dollar of our spend; 4,000 are one credit. */
  charge: number;
  /** The same. */
  balance: number;
}

/** credit: the balance doesn't cover it. price: dearer than the player saw. bad: not in the form. update: a form that is no longer known. slow: over a limit, or the same one is still under way. refused: the provider won't. gone: the answer was deleted. failed: no answer that can be used; it cost nothing. closed: provider down, our ceiling reached, or switched off. session: no pass, or an old one. */
export type RefusedBecause = 'credit' | 'price' | 'bad' | 'update' | 'slow' | 'refused' | 'gone' | 'failed' | 'closed' | 'session';

export interface AiRefusal {
  key?: string;
  refused: RefusedBecause;
  balance?: number;
}

export interface SessionRequest {
  /** At home the test build's key; later a ticket from Steam. */
  proof: string;
}

export interface SessionAnswer {
  pass: string;
  /** Seconds since 1970. */
  until: number;
  balance: number;
}

export interface KnownKind {
  kind: string;
  forms: readonly number[];
}

export interface MeAnswer {
  balance: number;
  /** No: everything gets written words for now. */
  isOpen: boolean;
  kinds: readonly KnownKind[];
}

export interface HomeOffered {
  key: string;
  looks: string;
  /** Keys. It lies in one of these. */
  zones: readonly string[];
}

export interface EpilogueDealt {
  company: string;
  who: Person;
  /** They are among the best at what they do, and lead a grander life. */
  isMaster?: boolean;
  /** How long they were with us: "about two years". */
  served: string;
  /** What the letter tells of, a sentence each, as people would say it: "She became a far better cook", never "gained a star". */
  memories: readonly string[];
  homes: readonly HomeOffered[];
  speaker?: Speaker;
}

export interface EventDealt {
  company: string;
  /** The written one. */
  title: string;
  /** The written one, with the names in it. */
  text: string;
  /** What came of it, a sentence each. The AI changes nothing of that. */
  did: readonly string[];
  /** Who plays in it. */
  people: readonly Person[];
  /** The name of a child in it. */
  child?: string;
  speaker?: Speaker;
}

export interface NicknameDealt {
  who: Person;
  /** None: after twenty years the name says who they are, and never comes from the years (D-1103 point 3281). Then who has to have a life. */
  deed?: string;
  /** What else is true of that deed. */
  alsoTrue?: string;
  /** What they do best. */
  craft?: string;
  /** Written for the same case, to show how one sounds. */
  like: readonly string[];
  /** By others: theirs is another one. */
  worn: readonly string[];
}

export type Gender = 'man' | 'woman';

export type PersonStanding = 'mercenary' | 'captive' | 'thrall' | 'child' | 'retired';

export interface Person {
  name: string;
  /** The player's own person: what is told of them says "you" (D-1103 point 4286). */
  isYou?: boolean;
  gender: Gender;
  race: string;
  standing: PersonStanding;
  /** Keys; the first leads. The server knows who they are and how they talk. */
  archetypes: readonly string[];
  /** A key. A captive or thrall talks by it, not by their archetype. */
  disposition?: string;
  traits: readonly string[];
  /** What they do best, the best first, in the words the game has for doing it: "fighting up close". */
  skills: readonly string[];
  background?: string;
  /** Their life story. */
  life?: string;
  /** Their own way of speaking, where somebody wrote one. It goes before the archetype's. */
  speaks?: string;
}

export interface Speaker {
  who: Person;
  /** What they are to whoever it is about: "wife of Dagg". */
  isTo?: readonly string[];
  /** The written line they would say. It shows what they think of it. */
  sample: string;
}

export interface Walker {
  who: Person;
  /** The battle item they carry. */
  item?: string;
}

export interface Room {
  /** From 1. */
  number: number;
  /** What lies ahead there: "A rope ferry. It takes Survival to pole across." */
  waits: string;
  /** How each of them looks, front to back. Their names are asked for. */
  foes?: readonly string[];
  /** What came of it. Who speaks before it does not know it. How somebody was felled stands in it as it was done: shot with a bow, stabbed, burned. */
  came?: string;
}

export type LineAskedWhen = 'before' | 'after' | 'home';

/** One thing that is said. */
export interface LineAsked {
  field: string;
  /** The speaker's name. */
  by: string;
  when: LineAskedWhen;
  /** Its number. None: at home. */
  room?: number;
  /** "Torv did most of it". */
  about: string;
  /** The name of whoever it is about. */
  of?: string;
  /** The written line they would say. */
  sample: string;
}

export interface QuestTalkDealt {
  company: string;
  /** What it is for, and how hard: "A Nightmare quest, asked for by the Western Kingdom". */
  quest: string;
  /** Its name and how it looks. */
  place: string;
  against: string;
  /** With the time of day. */
  weather: string;
  squad: readonly Walker[];
  /** "Vildrid is Dagg's wife". */
  between: readonly string[];
  rooms: readonly Room[];
  /** How the quest ended. */
  end: string;
  /** In the order in which they are said. */
  lines: readonly LineAsked[];
}

export interface ReturnDealt {
  company: string;
  who: Person;
  /** What they did until now: "shepherd". */
  was: string;
  away: string;
  speaker?: Speaker;
}

export interface ThrallWordsDealt {
  who: Person;
}
