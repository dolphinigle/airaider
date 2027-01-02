// People in words, the same in every recipe.
import { readFileSync } from 'node:fs';
import type { Person, Speaker } from '@misfits/contracts';

interface Voice { readonly who: string; readonly talks: string; readonly lines: readonly string[] }
const voices = JSON.parse(readFileSync(new URL('../texts/voices.json', import.meta.url), 'utf8')) as Record<'archetypes' | 'dispositions', Record<string, Voice>>;

const Standings = {
  mercenary: 'a mercenary of the company',
  captive: 'a captive, locked in the cells until they are sold or put to work',
  thrall: 'a thrall: owned by the company, unpaid, working under watch',
  child: 'a child of the company',
  retired: 'retired from the company',
} as const;

/** "Edvardt Garnas: a man, Westerner, a thrall: …; patient; best at cooking; once a baker." */
export function describe(person: Person): string {
  const parts = [`a ${person.gender}`, person.race, Standings[person.standing]];
  if (person.traits.length > 0) parts.push(person.traits.join(' and ').toLowerCase());
  if (person.skills.length > 0) parts.push(`best at ${person.skills.slice(0, 2).join(' and ').toLowerCase()}`);
  if (person.background) parts.push(`before that: ${person.background.toLowerCase()}`);
  return `${person.name}: ${parts.join('; ')}.`;
}

export const isHeld = ({ standing }: Person): boolean => standing === 'captive' || standing === 'thrall';
const voiceIn = (person: Person): Voice | undefined => isHeld(person) && person.disposition ? voices.dispositions[person.disposition] : voices.archetypes[person.archetypes[0] ?? ''];

/** Who somebody is inside and how they talk. Whoever is held talks by how they bear it. */
export function voiceOf(person: Person): string {
  const voice = voiceIn(person), talks = person.speaks ?? voice?.talks;
  return [
    ...natureOf(person),
    ...(talks ? [`How ${person.name} talks: ${talks}`] : []),
    ...(voice ? [`Lines that show the tone, from other days: ${quoted(voice.lines.slice(-Shown))}`] : []),
  ].join('\n');
}

export const natureOf = (person: Person): string[] => voiceIn(person) ? [`Who ${person.name} is inside, never said aloud: ${voiceIn(person)!.who}`] : [];

/** One of several natures somebody may get. */
export function voiceOfKind(archetype: string): string {
  const voice = voices.archetypes[archetype];
  return `- ${archetype}${voice ? `: ${voice.who} Talks: ${voice.talks} ${quoted(voice.lines.slice(-ShownOfMany))}` : ''}`;
}
const Shown = 3, ShownOfMany = 3;
const quoted = (lines: readonly string[]): string => lines.map(line => `"${line}"`).join(' ');

/** What the speaker is to those it is about, and what they think of it. */
export const speaks = ({ who, isTo, sample }: Speaker): string => [
  ...(isTo && isTo.length > 0 ? [`${who.name} is ${isTo.join(', ')}.`] : []),
  `What ${who.name} thinks of it, in an older line: "${sample}"`,
].join(' ');
