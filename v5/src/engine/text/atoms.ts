// Word atoms the engine deals into AI requests for variety (D-0304, findings: variety comes only from dealt inputs; left free,
// a cheap model collapses). Single plain words, picked by hashing ids and the seed: never the game's rng (ui-ai.md).

import { hash } from '../util';

/** Keyword atoms for quest cards and runs: concrete things a place can hold. */
export const ATOMS = [
  'bells', 'salt', 'lantern', 'rope', 'honey', 'ash', 'eels', 'crows', 'tar', 'wheel', 'ledger', 'candles', 'goats', 'anvil', 'fog', 'moss',
  'ice', 'silk', 'bones', 'copper', 'teeth', 'masks', 'maps', 'reeds', 'drums', 'kettle', 'hooks', 'feathers', 'rust', 'wine', 'chains',
  'mirrors', 'beehives', 'scarecrow', 'ferry', 'cradle', 'gallows', 'banners', 'mushrooms', 'statues', 'coffins', 'nets', 'pigs', 'smoke',
];
/** Name openings (a letter, or a consonant with its vowel): a cheap model gives one name per letter, so the engine deals the start. */
export const INITIALS = [
  'Ka', 'Bri', 'To', 'Se', 'Mo', 'Da', 'Li', 'Ve', 'Ru', 'Ha', 'Fi', 'Jo', 'Ne', 'Ol', 'Ya', 'Ze', 'Ca', 'Wi', 'Ta', 'El', 'Ma', 'Pe', 'Gu',
  'Sa', 'Ro', 'No', 'Ar', 'Is', 'Um', 'Ti', 'Bo', 'Ky', 'Dre', 'Fa', 'Lu', 'Mi', 'Sto', 'Vi', 'He', 'Go',
];
/** E-0040: what the client wants, for a quest card's hook (left free, Haiku wrote "clear them out" on half the cards). */
export const GOALS = [
  'clear them out', 'rescue someone taken', 'take back something stolen', 'hunt down their leader', 'hold the place until dawn',
  'burn their nest', 'escort someone through', 'avenge someone', 'scare them off for good', 'find what went missing',
];
/** E-0040: a word the boss's name builds on (left free, Haiku named eight of twenty-one bosses "Mother"). */
export const BOSS_WORDS = [
  'Captain', 'Warden', 'Butcher', 'King', 'Widow', 'Hermit', 'Brute', 'Prophet', 'Jailer', 'Twins', 'Glutton', 'Saint', 'Hunter',
  'Baron', 'Hag', 'Shepherd', 'Tyrant', 'Smith', 'Matron', 'Fool', 'Bishop', 'Knight', 'Queen', 'Sow',
];
/** D-0548: rare speech quirks the engine deals a recruit (P.ai.quirkChance); each fits the word cap and holds no digit. */
export const QUIRKS = [
  'often ends a line with ", friend"', 'often ends a line with ", eh?"', 'gives everyone a nickname', 'calls everyone "boss"',
  'speaks of themselves by their own name', 'often says "mark my words"', 'often starts with "Right then"', 'often starts with "Hm."',
  'tells everyone "easy now"', 'calls their weapon "old girl"', 'says "aye" and "nay"', 'often says "by the old gods"',
];
/** What a material is made of, for its name. */
export const STUFF = ['hide', 'iron', 'cloth', 'bone', 'bronze', 'leather', 'wood', 'silk', 'scale', 'steel', 'wool', 'chitin', 'felt', 'horn'];

/** n distinct items of `pool` by hash of `key` (no rng): deals the engine adds beside its own rolls. */
export function hashDeal<T>(key: string, pool: readonly T[], n: number): T[] {
  const left = pool.slice(), out: T[] = [];
  for (let i = 0; out.length < n && left.length; i++) out.push(left.splice(hash(`${key}:${i}`) % left.length, 1)[0]!);
  return out;
}
