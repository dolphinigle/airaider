// What every prompt shares: the system line, the callout voice (quests.md Text, D-0123), plain-word glosses for engine keys, schema helpers.
// Prompts are for a cheap model (findings): short, every rule earns its place, positive instructions, variety from the dealt inputs,
// numbers left to the engine. Each field line says where the game shows the text, so the model can pitch it.

/** the shared system prompt: the world and the one rule every call keeps (the engine prints every number) */
export const SYSTEM = 'You write text for a gritty fantasy mercenary game. Plain, concrete words. The game shows every number, so your text has none, in digits or in words.';

/** the quest voice (D-0123: arcade callouts), steered by the designer-approved sample lines from another quest (quests.md Text) */
export const CALLOUT = [
  'Voice: arcade callouts: short present-tense lines, a little wry. Lines from another quest, for the voice only:',
  '"The chapel bells ring every night. Make them stop!" "Skeletons rise from the water!" "Brann swims across and ties off a rope."',
].join('\n');

/** what each foe family is, in words the model can picture */
export const FAMILY: Record<string, string> = {
  Bandits: 'bandits', Cult: 'cultists', Undead: 'the undead', Beasts: 'beasts', Constructs: 'iron constructs',
};
/** one foe of a family, as an adjective ("undead healer") */
export const FAMILY_ONE: Record<string, string> = { Bandits: 'bandit', Cult: 'cultist', Undead: 'undead', Beasts: 'beast', Constructs: 'construct' };
/** the goal kinds (D-0132) as a job */
export const GOAL: Record<string, string> = {
  clear: 'clearing them out', rescue: 'a rescue: they hold someone', retrieve: 'getting back something they took', hunt: 'a hunt for one of them with a price on its head',
  destroy: 'destroying something they guard', stop: 'stopping what they plan',
};
/** the humans' peoples (mercs.md: flavor for looks, names and writing) */
export const PEOPLE: Record<string, [string, string]> = {
  northerner: ['northern human', 'Norse-style names'], western: ['western human', 'European-style names'], eastern: ['eastern human', 'Japanese-style names'],
  southern: ['southern human', 'African-style names'],
};
/** what a skill is, for the skills that are not a weapon or a magic school (mercs.md) */
export const SKILL_GLOSS: Record<string, string> = {
  Defender: 'guarding others', Berserk: 'rage', Executioner: 'finishing blows', Survivor: 'toughing it out', Precision: 'aimed strikes',
  Warfare: 'battle tactics', Leadership: 'rallying the squad', Performance: 'song and show', 'Animal Companion': 'a beast companion',
  'Dirty Fighting': 'cheap tricks', Retaliation: 'striking back', Stealth: 'sneaking', Doctor: 'healing', Alchemy: 'potions and poisons',
  Concentration: 'focus', Carousing: 'drink for courage', 'Beast Blood': 'beast bloodline', 'Ancient Blood': 'dragon bloodline',
};
/** a material trait in feel words (equipment.md: each trait leans the kit toward its mods) */
export const TRAIT_GLOSS: Record<string, string> = {
  Heavy: 'heavy, hits hard', Lightweight: 'light and quick', Arcane: 'touched by magic', Ornate: 'showy, worth a lot', Sturdy: 'tough and solid',
  Lucky: 'charmed', Sharp: 'keen-edged', Fiery: 'hot, burning', Shocking: 'crackling with sparks', Frozen: 'ice-cold', Tainted: 'rotten, cursed',
  Inflexible: 'rigid and brutal', Masterwork: 'finely made', Healing: 'soothing to wounds', Protective: 'guarding', Serene: 'calming',
  Fluffy: 'soft and comforting', Flexible: 'supple', Translucent: 'see-through, hard to hit', Hardened: 'hard to cut', Warded: 'charmed against harm',
};
export const glossTraits = (ts: string[]): string => ts.map(t => (TRAIT_GLOSS[t] ? `${t} (${TRAIT_GLOSS[t]})` : t)).join(', ');

// ------------------------------------------------------------ JSON schema helpers (strict structured outputs: every key required, no extras)
// The model writes the keys in schema order, so a field that should follow from another comes after it.

export type Schema = Record<string, unknown>;
export const str: Schema = { type: 'string' };
export const strEnum = (values: string[]): Schema => ({ type: 'string', enum: [...new Set(values)] });
export const arr = (items: Schema, n?: number): Schema => ({ type: 'array', items, ...(n != null ? { minItems: n, maxItems: n } : {}) });
export function obj(props: Record<string, Schema>): Schema {
  return { type: 'object', additionalProperties: false, required: Object.keys(props), properties: props };
}
