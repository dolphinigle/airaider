// What the AI's life stories are seeded with (D-1103 point 1628, E-0543): loose themes, quirks, example trades and replies, each dealt by
// hash from a written pool (docs/design/samples.md), never s.rng.

import THEMES from '../data/pools/themes.json';
import TRADES from '../data/pools/trades.json';
import QUIRKS from '../data/pools/quirks.json';
import SMALL from '../data/pools/quirks-small.json';
import REPLIES from '../data/pools/merc-replies.json';
import { P } from '../params';
import { hash, hashPick } from '../util';
import { archetypeName } from '../roster/archetypes';
import type { BarkOn } from '../types';

const T = THEMES as { what: string[]; who: string[]; end: string[] };
/** A loose theme (the designer: "you want to be vague too. for example 'betrayed', 'deception' etc", "we want 100,000,000"): what happened,
 *  who or what it involved, how it turned out. */
export const dealtTheme = (key: string): string => `${hashPick(`${key}:what`, T.what)}; ${hashPick(`${key}:who`, T.who)}; ${hashPick(`${key}:end`, T.end)}`;

const once = (p: unknown): string[] => [...new Set(Object.values(p as Record<string, string[]>).flat())]; // two kinds of person may share a quirk
const ALL = { small: once(SMALL), big: once(QUIRKS) };
/** The quirk a bio may tell (the designer: "25% chance of quirks, 25% of no quirk, 50% of small quirk"; "10,000 seeds then deal 3 randomly
 *  and allow it to make up things too"): three to choose from, or none. */
export function dealtQuirks(key: string): { small: boolean; like: string[] } | undefined {
  const roll = (hash(`${key}:bioquirk`) % 1000) / 1000, [small, big] = P.ai.bioQuirk;
  if (roll >= small! + big!) return undefined;
  const pool = roll < small! ? ALL.small : ALL.big;
  return { small: roll < small!, like: [0, 1, 2].map(i => hashPick(`${key}:bioquirk:${i}`, pool)) };
}

/** Example trades of a background, for the trade the recruit call writes. */
export const dealtTrades = (key: string, background: string): string[] => {
  const pool = (TRADES as Record<string, string[]>)[background] ?? [];
  return pool.length ? [...new Set([0, 1, 2].map(i => hashPick(`${key}:trade:${background}:${i}`, pool)))] : [];
};

/** What a merc of an archetype says to a job, a quest or a gift: the recruit call's example beside each archetype and the AI-off line. */
export const dealtReply = (key: string, word: string, on: BarkOn): string => {
  const pool = (REPLIES as Record<string, string[]>)[`${archetypeName(word) ?? word}/${on}`];
  return pool?.length ? hashPick(`${key}:reply:${word}:${on}`, pool) : '';
};

/** How a speaker of the week report takes its news (D-1103 point 1628), so a remark says more than the news itself. None puts a blame on
 *  anyone: the remark would state something untrue (E-0543). Every take stays on the news: point 1907 cut "changes the subject to food or
 *  the weather" (the designer: "very often the merc comment on the event is irrelevant and about food"; 14 of 137 remarks were stew). */
const TAKES = ['brags about it', 'worries what comes next', 'finds it funny', 'is a little jealous', 'wants something because of it', 'makes a small plan', 'does not quite believe it', 'is secretly pleased',
  'compares it to the old days', 'gives advice nobody asked for', 'shrugs it off', 'is proud of the company', 'complains about the work it means', 'asks a question about it', 'is relieved'] as const;
export const dealtTake = (key: string): string => hashPick(`${key}:take`, TAKES);
