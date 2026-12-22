// What a redrawn unit sounds like in a fight (D-1103 point 1990): the writer says it with the look, in one word each from these closed
// lists, and it goes live with the sprites it was written for (ArtSet.sound). No word, a word outside the list, or a look the player
// rewrote since: read from the gear and clothes lines; nothing found there: the stage goes by the drawn weapon's shape (audio/labels.ts).
import type { UnitSound } from '../engine/types';

export const WEAPON_WORDS = ['blade', 'knife', 'axe', 'blunt', 'spear', 'fists', 'claws', 'bite', 'whip', 'slam', 'bow', 'crossbow', 'gun', 'throw', 'flask', 'net', 'machine', 'spell', 'song'] as const;
/** The spec's own note: the words, and the lines they were written for. */
export interface SoundNote { weapon: string; body: string; of: string }
interface Lines { gear?: string; clothes?: string; _sound?: SoundNote }
const linesOf = (sp: Lines): string => `${sp.gear ?? ''}|${sp.clothes ?? ''}`;

/** The writer's two words as the spec keeps them; undefined when the weapon is not on the list. */
export function soundNote(a: Record<string, unknown>, sp: Lines): SoundNote | undefined {
  const w = typeof a.attackSound === 'string' ? a.attackSound.trim().toLowerCase() : '';
  return (WEAPON_WORDS as readonly string[]).includes(w) ? { weapon: w, body: a.hitSound === 'armour' ? 'armour' : 'flesh', of: linesOf(sp) } : undefined;
}

const GEAR: [string, RegExp][] = [
  ['crossbow', /crossbow|arbalest/], ['bow', /\b(long|short|war|horn|recurve)?bows?\b/], ['gun', /\b(pistols?|muskets?|rifles?|blunderbuss|guns?|flintlocks?|cannons?|arquebus)\b/], ['net', /\bnets?\b/],
  ['throw', /\b(thrown|throwing|javelins?|slings?|darts?|boomerangs?|chakrams?|shuriken)\b/], ['flask', /\b(flasks?|vials?|bombs?|grenades?)\b/], ['whip', /whips?\b|\b(chains?|flails?|lash)\b/],
  ['axe', /axes?\b|\b(cleavers?|hatchets?)\b/], ['spear', /\b(spears?|lances?|halberds?|glaives?|tridents?|pikes?|harpoons?|polearms?|naginatas?)\b/], ['knife', /\b(daggers?|knife|knives|stilettos?|kunai|sickles?)\b/],
  ['blade', /sword|\b(sabres?|sabers?|blades?|katanas?|scimitars?|rapiers?|cutlass(es)?|scythes?|falchions?)\b/], ['song', /\b(lutes?|harps?|flutes?|drums?|fiddles?|horn|lyres?|violins?)\b/],
  ['spell', /\b(wands?|orbs?|tomes?|grimoires?|spellbooks?|crystals?|censers?|holy symbols?)\b/], ['blunt', /\b(hammers?|maces?|clubs?|sta(ff|ves)|cudgels?|mauls?|quarterstaff|shovels?|spades?|picks?|pickaxes?|mallets?|wrench(es)?)\b/],
  ['claws', /\bclaws?|talons?\b/], ['bite', /\b(wolf|hound|bear|panther|companion)\b/], ['fists', /\b(fists?|gauntlets?|knuckles?|bare hands|hand wraps?)\b/],
];
/** What the sprites drawn from this spec sound like. */
export function soundOfSpec(sp: Lines): UnitSound | undefined {
  const n = sp._sound;
  if (n && n.of === linesOf(sp)) return { weapon: n.weapon, body: n.body };
  const gear = (sp.gear ?? '').toLowerCase(), weapon = GEAR.find(([, re]) => re.test(gear))?.[0];
  return weapon ? { weapon, body: /\b(plate|breastplate|cuirass|chainmail|mail|lamellar)\b/i.test(sp.clothes ?? '') ? 'armour' : 'flesh' } : undefined;
}
/** The two answer lines both writers ask for (write.ts). */
const EXPLAIN: Partial<Record<(typeof WEAPON_WORDS)[number], string>> = { blunt: 'a hammer, mace or staff', slam: 'a shield or the whole body', whip: 'a whip, chain or rope', flask: 'a thrown bottle or bomb', bite: 'an animal companion' };
export const SOUND_SHAPE = [
  ` "attackSound": "<one word from this list, the nearest to what strikes in the attack pose: ${WEAPON_WORDS.map(w => (EXPLAIN[w] ? `${w} (${EXPLAIN[w]})` : w)).join(', ')}>",`,
  ' "hitSound": "<what a blow to their own chest meets: armour if a metal breastplate or mail covers it, else flesh>",',
];
