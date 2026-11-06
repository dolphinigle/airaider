// Save migrations that are plain renames (pure: no IO). A loader calls `needsRename(raw)` on the save text first, makes its own
// backup copy when true (the CLI a .bak-<n> file, the GUI a localStorage backup key), then runs `upgradeSave` (index.ts).

/** D-0410: the skill Performance is now Artistry (the old name is only ever the skill in a save). */
export const RENAMED_SKILLS: Readonly<Record<string, string>> = { Performance: 'Artistry' };

const WORDS = new RegExp(`\\b(${Object.keys(RENAMED_SKILLS).join('|')})\\b`, 'g');
const swap = (text: string): string => text.replace(WORDS, w => RENAMED_SKILLS[w]!);

/** True when the save text still holds an old skill name (the loaders back it up before migrating). */
export const needsRename = (raw: string): boolean => { WORDS.lastIndex = 0; return WORDS.test(raw); };

/**
 * A copy of the value with every old skill name renamed, in object keys (a merc's `skills`, requests' maps, history sums) and in
 * strings (jobs, goals, requests, AI requests, history lines): whole words only, so other text is left alone.
 */
export function renameSkills<T>(value: T): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return swap(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [swap(k), walk(x)]));
    return v;
  };
  return walk(value) as T;
}
