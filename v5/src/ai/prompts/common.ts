// What every prompt shares (v4's common.ts, D-0322): the system line, the voices, plain-word glosses for engine names, schema
// helpers. Prompts are for a cheap model (D-0278): short, every rule earns its place, positive instructions, voice steered by a
// few samples marked as from elsewhere, variety from the dealt word atoms, numbers left to the engine. Each field line says where
// the game shows the text, and fields come in dependency order (picks first, then names, then lines).

/** the shared system prompt: v4's world line and the one rule every call keeps (the engine prints every number) */
export const SYSTEM = 'You write text for a gritty fantasy mercenary game. Plain, concrete words. The game shows every number, so your text has none, in digits or in words.';

/** the run's voice (v4, D-0123: arcade callouts), steered by sample lines from another quest */
export const CALLOUT = [
  'Voice: arcade callouts: short present-tense lines, a little wry. Lines from another quest, for the voice only:',
  '"The chapel bells ring every night. Make them stop!" "Skeletons rise from the water!" "{m} swims across and ties off a rope."',
].join('\n');

/** D-0310: what each foe family is, in words the model can picture */
export const FAMILY: Record<string, string> = {
  Humanoid: 'humanoid foes: bandits, raiders, cultists', Beast: 'beasts', Undead: 'the undead', Construct: 'constructs: golems and clockwork',
  Eldritch: 'eldritch horrors', Unknown: 'something nobody can name',
};
/** D-0295: battle mods as the fight twist they make */
export const BATTLE_MOD: Record<string, string> = {
  Swarm: 'many weak foes', 'Single target': 'one big foe', Evasive: 'foes that are hard to hit', Thorns: 'foes that hurt whoever hits them',
  Regenerating: 'foes that heal', Boss: 'a boss',
};
/** D-0298: what each non-battle skill is about, so a check or a pick reads as a scene */
export const SKILL: Record<string, string> = {
  Nature: 'plants and weather', Athletics: 'climbing and running', Mining: 'digging and rock', Cooking: 'food', Crafting: 'making and mending',
  Tailoring: 'cloth and sewing', Survival: 'tracking and the wild', Artistry: 'art, song and show', Negotiation: 'talk and bargains',
  Leadership: 'leading people', Intimidation: 'threats', Lore: 'old writing and riddles', Smithing: 'metal and forges',
  Roguery: 'locks, traps and sneaking', 'Animal Handling': 'calming beasts', Doctor: 'wounds and sickness', Alchemy: 'potions and poisons',
  // D-0296: the battle skills as the way someone fights
  'Two-handed': 'a big two-handed weapon', Polearm: 'a spear or halberd', 'Weapon and Shield': 'a weapon and a shield', 'Dual Wield': 'two blades',
  'Single Weapon': 'one blade', Unarmed: 'bare fists', Shooting: 'a bow', Throwing: 'thrown weapons', 'Fire Magic': 'fire spells',
  'Frost Magic': 'frost spells', 'Lightning Magic': 'lightning spells', 'Holy Magic': 'holy prayers', 'Dark Magic': 'dark spells',
  'Animal Companion': 'a beast at their side', Berserk: 'battle rage, with a big weapon or bare hands', // D-0333
};
/** D-0294: ability mods as feel words (combat.md's table, numbers left out) */
export const MOD: Record<string, string> = {
  Potent: 'more damage', Leech: 'heals on hit', Keen: 'more crits', Quick: 'faster', Heavy: 'slow but huge', Charging: 'strong at the start',
  'Slow Start': 'weak at first, strong later', Guarded: 'takes less damage', Evasive: 'dodges more', Cleaving: 'spills onto every foe',
  Focused: 'strong against a lone foe', Accurate: 'never misses', Warded: 'ignores thorns', Wounding: 'stops foes healing', Slayer: 'strong against bosses',
};
export const modGloss = (m: string): string => (m.startsWith('to ') ? `${m} (turns it to ${m.slice(3).toLowerCase()})` : MOD[m] ? `${m} (${MOD[m]})` : m);
/** "Roguery (locks, traps and sneaking)" */
export const gloss = (k: string, g: Record<string, string> = SKILL): string => (g[k] ? `${k} (${g[k]})` : k);
export const list = (xs: readonly string[]): string => xs.join(', ');
/** a count in words (the model never sees a digit, D-0278) */
export const num = (n: number): string => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? 'several';
export const an = (w: string): string => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
/** D-0427: a relic Type as a thing the model can picture, with its article ("a piece of furniture", "a provision: a meal, a brew or a remedy") */
export const TYPE_WORD: Record<string, string> = {
  furniture: 'a piece of furniture', decor: 'a piece of decor', tool: 'a tool', literature: 'a book or scroll', baubles: 'a bauble',
  restraint: 'a restraint', equipment: 'a piece of gear to wear or wield', provision: 'a provision: a meal, a brew or a remedy',
};
export const typeWord = (t: string): string => TYPE_WORD[t.toLowerCase()] ?? an(t);

// ------------------------------------------------------------ JSON schema helpers (strict structured outputs: every key required, no extras)
// The model writes the keys in schema order, so a field that follows from another comes after it.

export type Schema = Record<string, unknown>;
export const str: Schema = { type: 'string' };
export const strEnum = (values: readonly string[]): Schema => ({ type: 'string', enum: [...new Set(values)] });
export const arr = (items: Schema, n?: number, min = n): Schema => ({ type: 'array', items, ...(n != null ? { minItems: min, maxItems: n } : {}) });
export function obj(props: Record<string, Schema>): Schema {
  return { type: 'object', additionalProperties: false, required: Object.keys(props), properties: props };
}
