// D-1209 (docs/design/unit-redraw.md section 4 step 1): the engine's suggestions for one regenerate, a port of E-0429's deal.py (the
// suggest part; body, height, bulge, fur and the trade are the merc's own, dealt at recruit). Seeded on v5's rng, so the rules match
// deal.py but not its draws. The AI picks a suggestion or writes its own (write.ts). Server and CLI only: it loads the pools.

import ARCH from '../engine/data/archetypes.json';
import { float, seedRng, shuffle, type RngState } from '../engine/rng';
import POOLS from './data/pools.json';
import POSES from './data/poses.json';
import SPLASHES from './data/splashes.json';
import THRALLS from './data/thralls.json';
import { artRace, type ArtInput } from './input';

export interface PoolRow {
  key: string; name: string; body: string; height_cm: number; furry: string; bulge?: string; archetype_family: string; twist: string;
  clothing: string; clothing_family: string; clothing_subtype: string; dress?: string; colors: [string, string][]; gear: string;
  body_text?: string; face?: string; // D-1103 point 1008: the row's written look (its spec's body and face)
}
export interface PoseArchetype { id: string; name: string; line: string; temperaments: string[]; kits?: string[] }
export interface PoseIdea { id: string; name: string; line: string }
export interface Deal {
  seed: number | string;
  temperaments: string[];
  kit: string;
  suggest: {
    look: { family: string; twist: string; from: string }[];
    clothes: { family: string; subtype: string; line: string; dress?: string }[];
    colours: { name: string; hex: string }[];
    gear: { line: string; from: string }[];
    appearance: { body: string; face: string; from: string }[]; // D-1103 point 1008
    faces?: string[][];      // point 2034: two approved face sets (neutral, happy, serious, shocked), to show the kind of line
    restraints?: string[];   // a thrall's: three written restraints of its weight
  };
  poses: Record<string, PoseIdea[]>;   // the sprites' ideas a slot, and three splash inspirations (name: the kind of moment)
  worn?: 'rags' | 'worn-out';   // a thrall's (D-1103 point 1746: half and half): the kind of clothes its suggestions are
  sky?: { hour: string; weather: string }; // the splash's hour and outdoor weather: left to itself a writer sets every scene at dusk (E-0622)
  life?: string[];         // a thrall's: the parts of its life now, in a dealt order (the first named is taken most, E-0622)
  restraint?: Restraint;   // a thrall's (D-1103 point 1081): its restraints' weight, dealt by its temperament's shares (D-0863, D-0864)
}

/** The final unit table's thralls (E-0564, one a job a table). */
interface ThrallRow { key: string; body: string; kind: 'rags' | 'worn-out'; clothing: string; weight: Restraint; restraint: string; gear: string; body_text: string; face: string }
interface SplashLine { who: string; thrall: boolean; key: string; kind: 'movement' | 'attitude' | 'quiet'; line: string }
const TABLES = POOLS as unknown as Record<string, PoolRow[]>;
const THRALL_TABLES = THRALLS as unknown as Record<string, ThrallRow[]>;
const SPLASH = SPLASHES as unknown as { splash: SplashLine[]; faces: { fur: boolean; thrall: boolean; line: string[] }[] };
/** D-1103 point 1966's guide over many units (half big movement, two in five attitude, one in ten quiet). One call writes one unit and cannot
 *  balance the next, so the inspirations it sees are dealt in this mix; the writer still chooses freely (point 1983). */
const KIND_SHARES: [SplashLine['kind'], number][] = [['movement', 50], ['attitude', 40], ['quiet', 10]];
const PA = POSES as unknown as Record<string, PoseArchetype[] | Record<string, PoseArchetype[]>>;

// E-0429 common.py: an archetype's temperament (v5 archetypes.json, its gendered words too); the art table's families that are no v5
// archetype, mapped to the temperament of their nearest archetype
const TEMP: Record<string, string> = {};
for (const a of (ARCH as { archetypes: { name: string; temperament: string; words?: Record<string, string> }[] }).archetypes) {
  TEMP[a.name] = a.temperament;
  for (const w of Object.values(a.words ?? {})) TEMP[w] = a.temperament;
}
const FAMILY_TEMP: Record<string, string> = {
  'stoic warrior': 'Enduring', 'jaded cynic': 'Resigned', 'bishop cynic': 'Resigned', 'golden himbo': 'Docile', 'hot-blooded hero': 'Defiant',
  'earnest hard worker': 'Earnest worker', 'smiling schemer': 'Schemer', 'gruff grump': 'Resentful', 'sly rogue': 'Schemer',
  'innocent sweetheart': 'Devoted', 'lazy / laid-back': 'Unruffled', 'sadistic villain': 'Menacing', 'holy saint': 'Serene',
  'strict disciplinarian': 'Earnest worker', 'strict perfectionist': 'Earnest worker', 'genius scientist': 'Earnest worker',
  'craftsman': 'Earnest worker', 'idol / diva': 'Dramatic', 'ancient sage': 'Serene', 'lazy slacker': 'Unruffled', 'divine entity': 'Captured noble',
  'hero otaku': 'Dramatic', 'chuunibyou': 'Dramatic', 'daddy': 'Enduring', 'schemer': 'Schemer',
};
const temperament = (family: string): string | undefined => FAMILY_TEMP[family] ?? TEMP[family] ?? TEMP[family.split(' / ')[0]!];
/** A fight style's kit: what the merc carries and fights with (the pose archetypes' kit tags). */
export const KIT: Record<string, string> = {
  'Two-handed heavy': 'heavy', 'Two-handed graceful': 'heavy', Polearm: 'heavy', 'Weapon and shield': 'shield', 'Dual wield': 'dual',
  'Single weapon': 'melee', Unarmed: 'unarmed', 'Natural weapons': 'unarmed', 'Beast form': 'unarmed', Bow: 'bow', Crossbow: 'bow',
  Throwing: 'thrown', Firearm: 'gun', Fire: 'caster', Frost: 'caster', Lightning: 'caster', Dark: 'caster', Elemental: 'caster',
  Blood: 'caster', Fae: 'caster', Holy: 'caster', Nature: 'caster', Faith: 'caster', Draconic: 'caster', 'Animal companion': 'companion',
};
/** The art table's keys by fight style (the gear pool); a non-fighter's key is its trade. */
const STYLE_KEY: Record<string, string> = {
  'Two-handed heavy': 'two-handed-heavy', 'Two-handed graceful': 'two-handed-graceful', Polearm: 'polearm', 'Weapon and shield': 'weapon-and-shield',
  'Dual wield': 'dual-wield', 'Single weapon': 'single-weapon', Unarmed: 'unarmed', 'Natural weapons': 'natural-weapons', 'Beast form': 'natural-weapons', // the final table keeps the two in one group
 
  Bow: 'bow', Crossbow: 'crossbow', Throwing: 'throwing', Firearm: 'firearm', Fire: 'fire-magic', Frost: 'frost-magic',
  Lightning: 'lightning-magic', Dark: 'dark-magic', Elemental: 'elemental-magic', Blood: 'blood-magic', Fae: 'fae', Holy: 'holy',
  Nature: 'spirit-nature', Faith: 'faith', Draconic: 'draconic', 'Animal companion': 'animal-companion',
};
const UNORTHODOX: Record<string, [kit: string, key: string]> = {
  Melee: ['melee', 'melee'], Ranged: ['thrown', 'ranged'], Magic: ['caster', 'magic'], Spirit: ['caster', 'spirit'],
};
/** The pose archetypes' work key of a trade (v5 'Animal Handling' is 'Animal handling' there). */
const BATTLE = ['Melee', 'Ranged', 'Magic', 'Spirit'];
export const workKey = (trade: string): string => (trade === 'Animal Handling' ? 'Animal handling' : trade);

export const temperaments = (input: Pick<ArtInput, 'archetypes'>): string[] => [...new Set(input.archetypes.map(a => TEMP[a] ?? 'any'))].sort();
export function kitOf(input: Pick<ArtInput, 'battle' | 'styles' | 'thrall'>): string {
  if (!input.battle.length || input.thrall) return 'tool'; // D-1103 point 1081: a thrall carries its trade's tool
  const s = input.styles[0] ?? '';
  if (s === 'Unorthodox') return UNORTHODOX[input.battle[0]!]?.[0] ?? 'melee';
  return KIT[s] ?? 'melee';
}

/** deal.py wpick: a weighted pick (null when every weight is 0). */
function wpick<T>(r: RngState, items: readonly T[], w: readonly number[]): number {
  const tot = w.reduce((a, x) => a + x, 0);
  if (tot <= 0) return -1;
  let x = float(r) * tot;
  for (let i = 0; i < items.length; i++) { x -= w[i]!; if (x <= 0) return i; }
  return items.length - 1;
}
/** n picks, weighted; after each pick the rows alike lose their weight (2: all of it, 1: to 0.15), so the picks spread apart. */
function spread<T>(r: RngState, pool: readonly T[], n: number, weight: (x: T) => number, same: (a: T, b: T) => number): T[] {
  const out: T[] = [];
  let ws = pool.map(weight);
  for (let k = 0; k < n; k++) {
    const i = wpick(r, pool, ws);
    if (i < 0) break;
    const p = pool[i]!;
    out.push(p); ws[i] = 0;
    ws = ws.map((w, j) => { const s = same(pool[j]!, p); return w * (s === 2 ? 0 : s === 1 ? 0.15 : 1); });
  }
  return out;
}
/** sRGB hex to CIE Lab (D65). */
function lab(hx: string): [number, number, number] {
  const f = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [1, 3, 5].map(i => f(parseInt(hx.slice(i, i + 2), 16) / 255)) as [number, number, number];
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089;
  const h = (t: number) => (t > 0.008856 ? t ** (1 / 3) : 7.787 * t + 16 / 116);
  return [116 * h(y) - 16, 500 * (h(x) - h(y)), 200 * (h(y) - h(z))];
}
const dist = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]!));

/** D-0838: a large-bulge man's outfit has nothing hanging over the front. */
/** The least Lab distance between two offered colours (point 956; Claude's: about a clearly different hue at the same lightness). */
const MIN_LAB = 30;

/** D-0861 (the designer: "colours yea we can make rags etc have slight variations"; "shared accent bad"): a thrall's undyed palette. */
export const THRALL_COLOURS = [
  { name: 'linen', hex: '#d8ccb0' }, { name: 'sackcloth', hex: '#b39d78' }, { name: 'ash grey', hex: '#8b8782' }, { name: 'dirt brown', hex: '#6b4e36' },
  { name: 'faded rust', hex: '#9a5c40' }, { name: 'bone', hex: '#e4dac4' }, { name: 'undyed wool', hex: '#cbbd9c' }, { name: 'moss drab', hex: '#6d6a4c' }, { name: 'soot', hex: '#3d3a37' },
  // D-1103 point 1519 (the designer: "you can have dull colors on rags too, eg dull blue etc"): dull dyed tones beside the undyed ones
  { name: 'dull blue', hex: '#5d6f86' }, { name: 'faded indigo', hex: '#4b4f72' }, { name: 'washed red', hex: '#8e4b48' }, { name: 'dull green', hex: '#5f7556' },
  { name: 'faded plum', hex: '#6e5266' }, { name: 'washed teal', hex: '#4f7472' }, { name: 'dull ochre', hex: '#a08343' },
];
export type Restraint = 'none' | 'light' | 'middle' | 'heavy';
/** D-0863 with D-0864's four rows: each temperament's shares (none, light, middle, heavy, in %); Menacing takes Dangerous's (D-0865's name). */
const RESTRAINT_SHARES: Record<string, [number, number, number, number]> = {
  Defiant: [0, 10, 40, 50], Dangerous: [0, 0, 30, 70], Menacing: [0, 0, 30, 70], Shy: [50, 40, 10, 0], Devoted: [60, 30, 10, 0], Docile: [60, 30, 10, 0],
  Obsessive: [60, 30, 10, 0], 'Captured noble': [20, 50, 30, 0], Unruffled: [20, 30, 40, 10], 'Cheerful survivor': [60, 30, 10, 0], Charmer: [40, 50, 10, 0],
  Schemer: [10, 30, 50, 10], Enduring: [20, 50, 20, 10], Resigned: [20, 30, 40, 10], 'Earnest worker': [70, 30, 0, 0], Serene: [60, 30, 10, 0],
  Dramatic: [20, 50, 20, 10], Cold: [20, 50, 30, 0], Fearful: [20, 50, 30, 0], Resentful: [0, 10, 40, 50], Masochistic: [0, 20, 40, 40],
  // D-1103 point 1383 (Claude's, by D-0863: restraints are for the defiant, the tame wear rags or a single piece)
  'Broken will': [70, 30, 0, 0], 'Perfectly trained': [40, 60, 0, 0], 'Content in slavery': [60, 40, 0, 0], Longing: [30, 50, 20, 0],
  Brainwashed: [40, 60, 0, 0], Willing: [50, 50, 0, 0], 'Blind loyalty': [60, 40, 0, 0], Violent: [0, 0, 30, 70], 'Gagged defiant': [0, 10, 40, 50], 'Gagged obedient': [40, 60, 0, 0], // Violent takes Dangerous's D-0864 row; the gagged ones Defiant's and Perfectly trained's
};
/** A thrall's temperament: its stored disposition (D-1103 point 1141, the player's to change), else its first archetype's (D-0861: from the merc's archetype). */
export const thrallTemperament = (input: Pick<ArtInput, 'archetypes' | 'disposition'>): string => input.disposition ?? TEMP[input.archetypes[0] ?? ''] ?? '';

/** Point 2010: what a slice of thrall life can be. */
const LIFE = ["at hard labour among other thralls, a guard watching", "serving at someone's table, bath or bedside", 'on show in the arena or a market ring, a crowd round', 'in the hold: barracks, cell or wall ring', 'in stolen hours of its own: a meal, dice, mending, straw, a small secret, a small rebellion'];
const HOURS = ['dawn', 'early morning', 'mid-morning', 'noon', 'afternoon', 'late afternoon', 'sunset', 'evening', 'night', 'midnight'];
const WEATHER: [string, number][] = [['clear sky', 4], ['sun and wind', 2], ['cloud', 1], ['light rain', 1], ['heavy rain', 1], ['fog', 1], ['falling snow', 1], ['a thunderstorm', 1]];
export function dealSuggestions(input: ArtInput, seed: number): Deal {
  const r = seedRng(seed), g = input.gender, table = `${artRace(input.race)}-${g}`, all0 = TABLES[table] ?? [], rows = input.thrall ? all0 : all0.filter(x => !/\bthrall\b/i.test(x.name)); // a played thrall's rags are no merc's outfit
  const T = temperaments(input), K = kitOf(input);
  // look families, toward the merc's temperaments
  const fam = (row: PoolRow): [string, string | undefined] => [row.archetype_family, temperament(row.archetype_family)];
  const looks = spread(r, rows, 4, row => (T.includes(fam(row)[1] ?? '') ? 4 : 1),
    (a, b) => (fam(a)[0] === fam(b)[0] ? 2 : fam(a)[1] === fam(b)[1] ? 1 : 0));
  // outfits, toward the body
  const clothes = spread(r, rows, 4, row => (row.body === input.body ? 2 : 1),
    (a, b) => (a.clothing_subtype === b.clothing_subtype ? 2 : a.clothing_family === b.clothing_family ? 1 : 0));
  // nine single named colours, spread in Lab
  const seen = new Set<string>(), pool0: [string, string][] = [];
  for (const row of rows) for (const [n, hx] of row.colors) { const h = hx.toLowerCase(); if (!seen.has(h)) { seen.add(h); pool0.push([n, h]); } }
  // D-1103 point 956 (the designer: "the colors offered to the ai is varied right, not just the same 10 colors over and over"): farthest-first
  // offered the table's extremes nearly every time (electric violet in 93% of elf women's deals); now the colours are taken in a shuffled
  // order, each kept only when it stands at least MIN_LAB from those kept, the bar lowered until there are nine: spread apart, every
  // colour about as likely
  const pool = shuffle(r, pool0), cols: [string, string][] = [], want = Math.min(9, pool.length);
  for (let bar = MIN_LAB; cols.length < want; bar *= 0.7) {
    for (const c of pool) if (cols.length < want && !cols.includes(c) && cols.every(d => dist(lab(c[1]), lab(d[1])) >= bar)) cols.push(c);
    if (bar < 1) break;
  }
  // gear: the fight style's rows (a non-fighter: its trade's), its own gender's tables, its own table first
  const key = input.battle.length && (!input.thrall || BATTLE.includes(input.job)) // D-1103 point 1081: a thrall's gear is its trade's tool; point 1518: a combat thrall's, its fight style's
    ? STYLE_KEY[input.styles[0] ?? ''] ?? `unorthodox-${UNORTHODOX[input.battle[0]!]?.[1] ?? 'melee'}`
    : input.job.toLowerCase().replace(/ /g, '-');
  const tool = input.thrall && !BATTLE.includes(input.job); // a working thrall's tool: the final table's thralls of that job
  const all = Object.entries(tool ? THRALL_TABLES : TABLES).flatMap(([t, rs]) => (rs as { key: string; gear: string; name?: string }[]).filter(x => x.key === key).map(x => ({ gear: x.gear, name: x.name ?? 'thrall table', _t: t })));
  const mine = all.filter(x => x._t.endsWith(`-${g}`)), gp = mine.length ? mine : all;
  const gear = spread(r, gp, 4, x => (x._t === table ? 3 : 1) * (x._t.endsWith(`-${g}`) ? 1.5 : 1), (a, b) => (a.gear === b.gear ? 2 : 0));
  // D-1103 point 1008 (the designer: "for generation you are missing the body description? eg the one from the table? for example, for
  // wolfkin what fur color etc?"): three written looks (body and face: fur or skin colour, markings, hair, eyes) from the table rows of the
  // merc's own fur (furry, ears, scales; dragonkin without scales have horns), its body type first, spread apart
  const fur = input.fur ?? (input.race === 'dragonkin' ? 'horns' : input.race === 'wolfkin' || input.race === 'catfolk' ? 'ears' : 'none');
  const furRows = rows.filter(x => x.body_text && x.face && x.furry === fur); // never another fur's rows (fewer ideas, or none, instead)
  const sameBody = furRows.filter(x => x.body === input.body), apool = sameBody.length >= 3 ? sameBody : furRows; // the build matches when it can
  const appearance = spread(r, apool, 3, x => (x.body === input.body ? 3 : 1), (a, b) => (a.face === b.face ? 2 : 0));
  // three pose archetypes a slot: the merc's temperaments first (spread apart), then neutral ones, then the rest; kit-filtered
  const poses: Record<string, PoseIdea[]> = {};
  for (const [slot, lst] of Object.entries(PA)) {
    let pick: PoseArchetype[];
    if (slot === 'work') pick = spread(r, (lst as Record<string, PoseArchetype[]>)[workKey(input.job)] ?? [], 3, () => 1, () => 0);
    else {
      const fits = (lst as PoseArchetype[]).filter(a => ((a.kits ?? ['any']).includes('any') || (a.kits ?? []).includes(K))
        && (!`${a.id}${a.name}`.toLowerCase().includes('beast') || input.styles[0] === 'Beast form'));
      const t0 = fits.filter(a => a.temperaments.some(t => T.includes(t))), t1 = fits.filter(a => a.temperaments.includes('any'));
      const tiers = [t0, t1, fits.filter(a => !t0.includes(a) && !t1.includes(a))];
      pick = [];
      for (const tier of tiers) if (pick.length < 3) {
        pick.push(...spread(r, tier, 3 - pick.length, () => 1, (a, b) => (a.temperaments.length === b.temperaments.length && a.temperaments.every(t => b.temperaments.includes(t)) ? 1 : 0)));
      }
    }
    poses[slot] = pick.map(a => ({ id: a.id, name: a.name, line: a.line }));
  }
  // D-1103 points 1966, 1983, 2034: three approved splash poses as inspirations, of other jobs than this unit's (a pose of its own job would be copied)
  const own = new Set([key.replace(/-magic$/, ''), key.replace(/^(unorthodox)-(.*)$/, '$2-$1'), ...input.workSkills.map(k => k.toLowerCase().replace(/ /g, '-')), ...input.battle.map(k => k.toLowerCase())]);
  const lines = SPLASH.splash.filter(x => x.who === g && x.thrall === !!input.thrall && !own.has(x.key)), kinds = Array.from({ length: 3 }, () => KIND_SHARES[Math.max(0, wpick(r, KIND_SHARES, KIND_SHARES.map(k => k[1])))]![0]);
  poses.splash = [];
  for (const kind of kinds) poses.splash.push(...spread(r, lines.filter(x => x.kind === kind && !poses.splash!.some(y => y.line === x.line)), 1, () => 1, () => 0).map(x => ({ id: x.key, name: x.kind, line: x.line })));
  const faces = spread(r, SPLASH.faces.filter(x => x.fur === (input.fur === 'furry') && x.thrall === !!input.thrall), 2, () => 1, () => 0).map(x => x.line);
  // D-1103 point 1081: a thrall's restraint weight, drawn after everything a merc has too, so those draws stay as a merc's
  const shares = RESTRAINT_SHARES[thrallTemperament(input)] ?? RESTRAINT_SHARES.Enduring!, weights: Restraint[] = ['none', 'light', 'middle', 'heavy'];
  const restraint = input.thrall ? weights[Math.max(0, wpick(r, weights, shares))]! : undefined;
  const sky = { hour: HOURS[Math.floor(float(r) * HOURS.length)]!, weather: WEATHER[Math.max(0, wpick(r, WEATHER, WEATHER.map(w => w[1])))]![0] };
  // point 1746: a thrall's clothes are rags or worn-out clothes, half and half; the ideas are its own table's of that kind, its own job and body first
  const worn = input.thrall ? (float(r) < 0.5 ? 'rags' as const : 'worn-out' as const) : undefined;
  const thrallClothes = !worn ? [] : spread(r, (THRALL_TABLES[table] ?? []).filter(x => x.kind === worn), 4, x => (x.key === input.job.toLowerCase().replace(/ /g, '-') ? 3 : 1) * (x.body === input.body ? 2 : 1), () => 0);
  const restraints = !restraint || restraint === 'none' ? undefined
    : spread(r, Object.entries(THRALL_TABLES).filter(([t]) => t.endsWith(`-${g}`)).flatMap(([t, rs]) => rs.filter(x => x.weight === restraint && (t === table || !/\b(muzzle|snout|tail|horns?|ears?|paws?|fur|scales|boots?|waders?|sleeves?|stockings?)\b/i.test(x.restraint)))), 3, () => 1, (a, b) => (a.restraint === b.restraint ? 2 : 0)).map(x => x.restraint);
  return {
    seed, temperaments: T, kit: K,
    suggest: {
      look: looks.map(x => ({ family: x.archetype_family, twist: x.twist, from: x.name })),
      clothes: worn ? thrallClothes.map(x => ({ family: x.kind, subtype: '', line: x.clothing })) : clothes.map(x => ({ family: x.clothing_family, subtype: x.clothing_subtype, line: x.clothing, ...(x.dress ? { dress: x.dress } : {}) })),
      colours: worn === 'rags' ? THRALL_COLOURS : cols.map(([name, hex]) => ({ name, hex })),
      gear: gear.map(x => ({ line: x.gear, from: x.name })),
      appearance: appearance.map(x => ({ body: x.body_text!, face: x.face!, from: x.name })),
      faces, ...(restraints ? { restraints } : {}),
    },
    poses, sky, ...(input.thrall ? { life: shuffle(r, LIFE) } : {}), ...(worn ? { worn } : {}), ...(restraint ? { restraint } : {}),
  };
}
