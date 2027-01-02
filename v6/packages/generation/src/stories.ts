// Background stories the designer accepted (D-1103 point 3972; E-0761 hand20.txt), and which of them a request is shown.
import { readFileSync } from 'node:fs';

interface Stories { readonly mercenary: readonly string[]; readonly captive: readonly string[]; readonly letters: Readonly<Record<string, string>> }
const stories = JSON.parse(readFileSync(new URL('../texts/stories.json', import.meta.url), 'utf8')) as Stories;

/** So many of them, others for each request and always the same for one; none about a life that is on offer. */
export function storiesFor(key: string, isHeld: boolean, howMany: number, jobs: readonly string[] = []): readonly string[] {
  const all = (isHeld ? stories.captive : stories.mercenary).filter(story => !jobs.some(job => story.includes(job)));
  return Array.from({ length: Math.min(howMany, all.length) }, (_, at) => all[(numberOf(key) + at * 3) % all.length]!);
}

/** From an accepted letter (D-1103 point 4187), by somebody of another nature. */
export function letterFor(key: string, archetype: string | undefined): string {
  const all = Object.entries(stories.letters).filter(([who]) => who !== archetype);
  return all[numberOf(key) % all.length]![1];
}

const numberOf = (key: string): number => Number.parseInt(key.slice(0, 8), 16);
