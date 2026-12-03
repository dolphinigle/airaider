// What every prompt shares (v4's common.ts, D-0322): the system line, the voices, plain-word glosses for engine names, schema
// helpers. Prompts are for a cheap model (D-0278): short, every rule earns its place, positive instructions, voice steered by a
// few samples marked as from elsewhere, variety from the dealt word atoms, numbers left to the engine. Fields come in dependency
// order (picks first, then names, then lines). E-0218, D-0624 (the designer: "cheap ai models need clear concise instruction"): each
// field line says what to write, not where the game shows it.

import { ENEMY_TYPE } from '../../engine/data';

/** the shared system prompt: v4's world line and the one rule every call keeps (the engine prints every number) */
export const SYSTEM = 'You write text for a fantasy mercenary game. Plain, concrete words. The game shows every number, so your text has none, in digits or in words.';

/** E-0218, D-0624: wording shared by several calls, said one way */
export const BUBBLE = 'Plain spoken words, three to eight words a bubble.';
export const LINE = 'line: one plain sentence, under twelve words, on how it looks or feels.';
/** D-1159 (D-1103 point 651: "mercs saying things like "vegetables are gone, and i'm maelor's friend"????"): a merc's ties (D-1123) are
 *  background, written "Background: friend of Maelor Vane." after the merc; this one sentence, shown only when some merc has one */
export const TIES = 'Background is who a merc is to another; it only shapes how they speak of that merc.';
/** D-0627, D-1159: the four faces every unit has (web/look.ts Mood); a call that writes a merc's spoken line asks its face with it */
export const FACES = ['neutral', 'happy', 'serious', 'shocked'] as const;

/** D-1110: an enemy type in words the model can picture: its name and its look line (foes.json); Unknown's look is a rule, so its own words */
export const foeWords = (type: string): string =>
  `${type} (${type === 'Unknown' ? 'something nobody can name' : ENEMY_TYPE[type]?.look ?? type.toLowerCase()})`;
/** D-0295: battle mods as the fight twist they make */
export const BATTLE_MOD: Record<string, string> = {
  // R99: the T3 counter mods
  Thorns: 'foes that hurt whoever hits them', Regenerating: 'foes that heal', Vampiric: 'foes that drink life', Ambush: 'foes that strike first',
  Mirrored: 'foes that reflect spells', Ethereal: 'ghostly foes', 'Fire-touched': 'foes that hit with fire', 'Frost-touched': 'foes that hit with frost',
  'Storm-touched': 'foes that hit with lightning', 'Iron-skinned': 'foes with iron skin', 'Hex-skinned': 'foes with hexed skin', 'Radiant-skinned': 'foes with radiant skin',
};
/** D-1103 point 938: a skill's name as the model reads it, where the engine's name misleads it (the designer: "ai keeps confusing
 *  athletics with sports / acrobatics, where in game its acutally used for things like work yard etc"). The game keeps its own name;
 *  every prompt passes through aiFacing (src/ai promptFor) and the unit-art writer through aiSkill, and a reply's pick maps back (fromAi). */
export const AI_SKILL_NAME: Record<string, string> = { Athletics: 'Physical labor' };
export const aiSkill = (k: string): string => AI_SKILL_NAME[k] ?? k;
const TO_AI = new RegExp(`\\b(${Object.keys(AI_SKILL_NAME).join('|')})\\b`, 'g');
const FROM_AI = new Map(Object.entries(AI_SKILL_NAME).map(([k, v]) => [v.toLowerCase(), k]));
/** any text with the engine's skill names put as the model reads them */
export const aiWords = (s: string): string => s.replace(TO_AI, k => aiSkill(k));
/** a whole prompt as the model sees it: system, user and the schema's enums */
export const aiFacing = <T extends { system: string; user: string; schema: Record<string, unknown> }>(p: T): T =>
  ({ ...p, system: aiWords(p.system), user: aiWords(p.user), schema: JSON.parse(aiWords(JSON.stringify(p.schema))) as Record<string, unknown> });
/** a reply read along its schema: every enum pick that is an AI skill name back to the engine's name (written text stays as written) */
export function fromAi(x: unknown, s: Record<string, unknown>): unknown {
  if (typeof x === 'string') return s.enum ? FROM_AI.get(x.trim().toLowerCase()) ?? x : x;
  if (Array.isArray(x)) return s.items ? x.map(v => fromAi(v, s.items as Record<string, unknown>)) : x;
  const ps = s.properties as Record<string, Record<string, unknown>> | undefined;
  return x && typeof x === 'object' && ps ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ps[k] ? fromAi(v, ps[k]) : v])) : x;
}
/** D-0298: what each non-battle skill is about, so a check or a pick reads as a scene (keyed by the engine's names; aiWords renames) */
export const SKILL: Record<string, string> = {
  Nature: 'plants and weather', Athletics: 'hauling, lifting, digging and building; climbing and forcing a way through', Mining: 'digging and rock', Cooking: 'food', Crafting: 'making and mending',
  Tailoring: 'cloth and sewing', Survival: 'tracking and the wild', Artistry: 'art, song and show', Negotiation: 'talk and bargains',
  Leadership: 'leading people', Intimidation: 'threats', Lore: 'old writing and riddles', Smithing: 'metal and forges',
  Roguery: 'locks, traps and sneaking', 'Animal Handling': 'calming beasts', Doctor: 'wounds and sickness', Alchemy: 'potions and poisons',
  // D-0556: the combat skills as the way someone fights
  Melee: 'close combat, with weapons or bare hands', Ranged: 'bows, slings and thrown weapons', Magic: 'battle spells',
  Spirit: 'holy, nature or fae powers that strike and help',
};
/** D-0294, D-1109: ability mods (Foe Archetypes 5b) and the passive mods as feel words (numbers left out) */
export const MOD: Record<string, string> = {
  Potent: 'more damage', Keen: 'more crits', Quick: 'faster', Heavy: 'slow but huge', Guarded: 'blocks part of the next hit',
  Leeching: 'heals itself as it hits', Poisonous: 'its hits poison', Stunning: "knocks the foe's attack back", Weakening: 'weakens the foe it hits',
  Strengthening: 'makes an ally hit harder', Berserking: 'stronger as it gets hurt', Executioner: 'stronger against hurt foes',
  'Slow Start': 'grows stronger with each hit', Lumbering: 'strong at first, then fading',
  Strong: 'a stronger body', Dexterous: 'quicker hands', Clever: 'sharper wits', Charming: 'more charm', Hardy: 'a tougher body',
};
export const modGloss = (m: string): string => (m.startsWith('to ') ? `${m} (turns it to ${m.slice(3).toLowerCase()})` : MOD[m] ? `${m} (${MOD[m]})` : m);
/** "Roguery (locks, traps and sneaking)" */
export const gloss = (k: string, g: Record<string, string> = SKILL): string => (g[k] ? `${k} (${g[k]})` : k);
export const list = (xs: readonly string[]): string => xs.join(', ');
/** a count in words (the model never sees a digit, D-0278) */
export const num = (n: number): string => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? 'several';
export const an = (w: string): string => `${/^(?!eu|uni|use)[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`; // "a European" (D-0821's mask)
/** D-0427: a relic Type as a thing the model can picture, with its article ("a piece of furniture", "something to wear") */
export const TYPE_WORD: Record<string, string> = { // D-1178: the six Types
  furniture: 'a piece of furniture', clothing: 'something to wear', metalwork: 'a piece of metalwork', baubles: 'a small precious thing',
  literature: 'a piece of writing', artwork: 'a work of art',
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
