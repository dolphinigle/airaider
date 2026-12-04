// Turn one catalog concept into the actual offline art brief and production template.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSpec } from '../../../v5/src/unitart/build';
import { addBulge } from '../../../v5/src/unitart/build';
import POSES from '../../../v5/src/unitart/data/poses.json';
import { ARCHETYPES } from '../../../v5/src/engine/roster/archetypes';
import type { PoseArchetype } from '../../../v5/src/unitart/deal';
import { artRace } from '../../../v5/src/unitart/input';
import { CONCISE_SHEET_STYLE, offlinePrompts, primaryKit, writePrompts, type OfflinePromptSpec } from './prompts';

type Concept = {
  name: string;
  seedName?: string;
  race: string;
  gender: 'man' | 'woman';
  skill: string;
  group: string;
  clothes: string;
  kit: string;
  action: string;
  palette: string | { name: string; hex: string }[];
  body: string;
  bodyDescription: string;
  appearance: string;
  face: string;
  heightCm: number;
  bulge: 'large' | 'none' | null;
  bodyHair: 'no' | 'light' | 'standard' | null;
  legacyKey: string | null;
};

type OfflineSpec = OfflinePromptSpec & { _offlinePoseDelivery?: 'webp-q95-v1'; _offlineSheetCohort?: string };

const PALETTE: [RegExp, string][] = [
  [/cream|white|chalk|ivory|parchment|oat|alabaster|linen|pearl|bone|oyster/i, '#e7dbbd'],
  [/amber|saffron|ochre|yellow|mustard|marigold|butter|gold|lemon|yolk|harvest|brass|wheat/i, '#d19a36'],
  [/crimson|berry|rust|vermilion|oxblood|red|poppy|scarlet|brick|garnet|raspberry|ember|maroon|wine/i, '#a83a3f'],
  [/coral|salmon|orange|apricot|cider|copper|sienna|clay/i, '#cc805c'],
  [/plum|violet|purple|orchid|heather|magenta|fuchsia|amethyst|aubergine|mulberry/i, '#8d4e8d'],
  [/navy|indigo|blue|lapis|cobalt|denim|kingfisher|cerulean|ultramarine|ocean/i, '#3b638f'],
  [/teal|turquoise|petrol|eucalyptus|sea|peacock|lake/i, '#287f86'],
  [/green|dill|sage|willow|olive|fern|spruce|pine|dill|moss|juniper|pistachio|malachite|celadon|jade/i, '#65814f'],
  [/brown|umber|sand|oak|wicker|rawhide|tawny|canvas|flax|tann?|camel|clove|saddle|peat|biscuit/i, '#9a7255'],
  [/black|pitch|soot|tar|charcoal|coal|graphite|ink/i, '#302e35'],
  [/gray|grey|iron|slate|tin|steel|quartz|fog|zinc|nickel|ash|smoke|silver|storm|pewter|gunmetal/i, '#808990'],
];

const TEMPERAMENTS: Record<string, string[]> = {
  Careful: ['Earnest worker'], Bold: ['Defiant', 'Menacing', 'Masochistic'],
  Showy: ['Charmer', 'Captured noble', 'Dramatic', 'Cheerful survivor'],
  Guarded: ['Cold', 'Shy', 'Fearful', 'Resentful'],
  Steady: ['Enduring', 'Unruffled', 'Resigned'], Gentle: ['Devoted', 'Docile', 'Serene'],
  Uncanny: ['Schemer', 'Obsessive'],
};
const ROSTER = POSES as unknown as Record<string, PoseArchetype[]>;
const STANCES: Record<string, readonly string[]> = {
  hurt: ['forearm-over-face', 'hugged-to-chest', 'twisted-aside', 'cold-wince', 'flailing-stumble'],
  victory: ['fist-pump-cheer', 'admire-the-work', 'curtsy-or-bow', 'ta-da-flourish', 'relieved-exhale'],
  serious: ['arms-folded-stare', 'tool-raised-guard', 'halt-palm', 'upright-guard-by-face'],
  leisure: ['book-held-open', 'hand-mirror', 'coin-across-the-knuckles', 'keepsake-to-the-light', 'tankard-toast', 'sketchbook-on-the-knee'],
  rest: ['hands-on-knees-panting', 'knees-hugged-doze', 'kneading-a-sore-shoulder', 'standing-back-stretch', 'sentry-doze', 'chin-in-hand-yawn'],
};
const WORK_START: Record<string, string> = {
  Nature: 'brings the sample low and opens the working hand well away from it',
  Athletics: 'starts in a low brace with bent knees and the training gear close to the torso',
  Cooking: 'raises the working utensil above the food and keeps the supporting arm steady',
  Crafting: 'sets the piece at waist height and draws the working hand well out to the side',
  Tailoring: 'braces the cloth or leather and lifts the working hand away from the material',
  Mining: 'sets the sample or tool low and raises the other arm to shoulder height',
  Artistry: 'spreads the arms to set the instrument or workpiece for the start of the motion',
  Negotiation: 'keeps the trading prop low and the other palm open at chest height',
  Leadership: 'holds the signal gear low and sets the free arm for a broad command gesture',
  Intimidation: 'leans forward from a wide stance and keeps the prop lowered beside the leg',
  Lore: 'holds the record low and stretches the reading or marking hand away from it',
  Smithing: 'braces the material low and holds the working tool high and back above it',
  Roguery: 'keeps the object close and draws the working hand to the opposite shoulder',
  'Animal Handling': 'keeps the handling prop low and away from the body, free elbow out wide',
  Doctor: 'holds the medical piece close and reaches outward to ready the working hand',
  Alchemy: 'sets the vessel below chest height and draws the working hand well above it',
  Survival: 'settles into a low stance and holds the outdoor kit apart before the action',
};

function poseFor(look: Concept, slot: string, kit: string): PoseArchetype {
  const vetted = ROSTER[slot]!.filter(p =>
    (!STANCES[slot] || STANCES[slot].includes(p.id)) && (!p.kits || p.kits.includes('any') || p.kits.includes(kit)));
  const matches = vetted.filter(p => p.temperaments.some(t => TEMPERAMENTS[look.group]?.includes(t)));
  const acceptable = vetted.filter(p => p.temperaments.includes('any'));
  // Prefer a match, with a smaller share of temperament-neutral alternatives.
  const candidates = matches.length ? [...matches, ...matches, ...acceptable] : acceptable.length ? acceptable : vetted;
  const seed = createHash('sha256').update([look.race, look.gender, look.name, slot].join('/')).digest().readUInt32BE();
  if (!candidates.length) throw new Error(`No vetted ${slot} pose for ${look.name}`);
  return candidates[seed % candidates.length]!;
}

function useKit(line: string, ranged: boolean, slung = false): string {
  const tool = ranged ? 'ranged weapon' : 'work kit';
  return line
    .replace(/the weapon slung on the back or the companion at the boots/g, 'kit secured at the hip')
    .replace(/the weapon (?:slung on the back|leaning upright against the (?:shoulder|hip))/g, `the ${tool} ${slung ? 'secured at the hip' : 'settled close against the body'}`)
    .replace(/the weapon|the tool/g, `the ${tool}`)
    .replace(/the trade's small object|the trade's object|the finished piece of the trade/g, 'the small object from the kit');
}

function combat(look: Concept) {
  const kit = look.kit.toLowerCase();
  if (look.skill === 'Ranged') {
    return kit.includes('sling') ? {
      windup: 'braces on the rear boot and raises the braided sling behind the shoulder',
      attack: 'plants the leading foot and releases a clay shot right with the sling arm extended',
    } : {
      windup: 'plants both feet and raises the loaded crossbow from the hip',
      attack: 'shoulders the compact crossbow and sends a bolt to the right',
    };
  }
  if (/hammer|mallet|sledge|mace|pestle/.test(kit)) return {
    windup: 'plants the rear boot and cocks the striking tool high beside the shoulder',
    attack: 'steps through right and brings the striking tool down in a short heavy arc',
  };
  if (/knife|shear|blade|hook|scraper|spade|pick|awl/.test(kit)) return {
    windup: 'turns the shoulders left, weapon hand drawn back near the hip',
    attack: 'drives the tool from the rear hip across to the right in a low sweeping blow',
  };
  if (/staff|rod|pole|baton|yoke|crook|whip|rope|cord/.test(kit)) return {
    windup: 'takes one step back, raises the long end of the kit and turns the torso away',
    attack: 'rotates the shoulders and snaps the long end of the kit forward at full reach right',
  };
  if (/thrown|stone|stone|shot|pebble|token|waxed tube|weighted lid/.test(kit)) return {
    windup: 'rocks onto the rear foot, holding the smallest carried object loose at the ear',
    attack: 'steps right and sends the small carried object forward from the shoulder',
  };
  return {
    windup: 'plants the rear heel, secures the fragile kit close under one arm and raises the other elbow',
    attack: 'keeps the kit secured close and delivers a fast open-handed shove to the right',
  };
}

export function artSpec(look: Concept, archetypes: string[]): ArtSpec {
  if (look.legacyKey) throw new Error(`Use the preserved stock assets at ${look.legacyKey}`);
  const race = artRace(look.race), male = look.gender === 'man';
  const feline = race === 'catkin', wolf = race === 'wolfkin', dragon = race === 'dragonkin';
  const furry = male && dragon ? 'scales' : male && (feline || wolf);
  const kin = feline ? 'cat' : wolf ? 'wolf' : 'dragon';
  const features = feline || wolf || dragon
    ? male ? ` A visible ${kin} tail.` : ` Human skin and a visible ${kin} tail; ${dragon ? 'a pair of horns' : `${kin} ears`}.`
    : race === 'orc' ? ' Green skin and small orc tusks.' : race === 'elf' ? ' Long pointed ears.' : '';
  const colors: [string, string][] = typeof look.palette === 'string'
    ? look.palette.split(' / ').map(name => [name, PALETTE.find(([match]) => match.test(name))?.[1] ?? '#807568'])
    : look.palette.map(({ name, hex }) => [name, hex]);

  const ranged = look.skill === 'Ranged';
  const sling = look.kit.includes('sling');
  const kit = ranged ? (sling ? 'thrown' : 'bow') : 'tool';
  const poses = Object.fromEntries(Object.keys(STANCES).map(slot => [slot, poseFor(look, slot, kit)]));
  const line = (slot: string): string => useKit(poses[slot]!.line, ranged, slot === 'leisure' || slot === 'rest');
  const [restPose, restA, restB] = line('rest').split(/ A: | \/ B: /);
  if (!restPose || !restA || !restB) throw new Error(`Invalid rest pair: ${poses.rest!.id}`);
  const mainTool = primaryKit(look.kit);
  const work = ranged
    ? { trade: 'Crafting', pose: 'stands with gear held at waist height', a: sling ? 'pulls the sling cord taut between hands' : 'draws the string back with bent elbows', b: sling ? 'raises one clay shot and cups it deep in the sling' : 'places a bright quarrel in the track with the free hand extended' }
    : { trade: look.skill, pose: `stays planted with the ${mainTool} in clear view`, a: WORK_START[look.skill]!, b: look.action };
  if (!work.a) throw new Error(`Missing trade motion: ${look.skill}`);
  const temperament = TEMPERAMENTS[look.group] ?? [];
  const primary = ARCHETYPES.find(a => archetypes.includes(a.name) && temperament.includes(a.temperament))?.name ?? archetypes[0] ?? '';
  return {
    _sheet: { body: look.body, bulge: male && look.bulge === 'large' ? 'large' : 'none', body_hair: look.bodyHair ?? 'no', look_family: look.group },
    name: look.name, race, gender: look.gender, skill: look.skill, furry,
    body: look.bodyDescription + features,
    face: look.appearance.replace(/^Striking adult features\. /, ''),
    details: 'mature adult, with the outfit clearly showing the specified silhouette',
    clothes: male && look.bulge === 'large' ? addBulge(look.clothes)[0] : look.clothes,
    gear: look.kit, colors, persona: primary, personality: look.group.toLowerCase(), expression: look.face,
    height_cm: look.heightCm,
    faces: {
      neutral: look.face,
      happy: poseFor(look, 'face-happy', kit).line,
      serious: poseFor(look, 'face-serious', kit).line,
      shocked: poseFor(look, 'face-shocked', kit).line,
    },
    poses: {
      splash: look.action,
      idle: `a relaxed, confident stance with shoulders lowered, the near forearm down by the hip and the ${mainTool} held low`,
      ...combat(look),
      hurt: line('hurt').split(';')[0]!,
      victory: line('victory'),
      serious: line('serious'),
      leisure: line('leisure'),
      rest: { pose: restPose, a: restA, b: restB },
      work,
    },
    _kit: [look.kit],
  };
}

const looks = JSON.parse(readFileSync(new URL('./looks.json', import.meta.url), 'utf8')) as Record<string, Concept>;
const mapping = JSON.parse(readFileSync(new URL('./mapping.json', import.meta.url), 'utf8')) as Record<string, Record<string, Record<string, string>>>;

function specFor(id: string, look: Concept): ArtSpec {
  const [bucket, key] = id.split('/') as [string, string];
  const aliases = Object.entries(mapping[bucket]?.[key.replace(/-\d+$/, '')] ?? {})
    .filter(([, target]) => target === id).map(([name]) => name);
  const spec = artSpec(look, aliases);
  if (!spec.persona || !spec.body || !spec.face || !spec.gear || !spec.height_cm || spec.poses.work.a === spec.poses.work.b) {
    throw new Error(`Incomplete look: ${id}`);
  }
  return spec;
}

const [, , command, argument] = process.argv;
const preview = command === '--preview-concise';
const id = preview ? argument : command;
const experiment = new URL('../../../experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/', import.meta.url);
const dir = preview && id ? fileURLToPath(new URL('raw/concise-sheet-preview/' + id + '/', experiment)) : argument;
const pilots: string[] = JSON.parse(readFileSync(new URL('concise-sheet-pilots.json', experiment), 'utf8'));
const blockPath = fileURLToPath(new URL('concise-sheet-block40.json', experiment));
const block: { cohort: string; looks: { look: string; arm: 'concise' | 'standard' }[] } | undefined =
  existsSync(blockPath) ? JSON.parse(readFileSync(blockPath, 'utf8')) : undefined;
const allocation = block?.looks.find(row => row.look === id);
if (preview) {
  if (!id || !pilots.includes(id)) throw new Error('Choose a nominated concise preview ID');
  const active = fileURLToPath(new URL('raw/draws/' + id + '/', experiment));
  if (['template.png', 'spec.json', 'splash.attempt', 'sheet.attempt'].some(file => existsSync(resolve(active, file)))) {
    throw new Error('Preserve the existing queued inputs for ' + id);
  }
}
if (id === '--audit') {
  const designs = Object.entries(looks).filter(([, look]) => !look.legacyKey);
  const unique = new Map<string, Set<string>>();
  for (const [key, look] of designs) {
    const spec = specFor(key, look);
    const prompts = offlinePrompts(spec);
    if (spec._sheet.bulge === 'large' && (!prompts.splash.includes('whose crotch area bulges') || prompts.sheet.includes('whose crotch area bulges'))) {
      throw new Error(`Splash-only tailoring instruction failed: ${key}`);
    }
    for (const [slot, pose] of Object.entries(spec.poses)) {
      const seen = unique.get(slot) ?? new Set<string>();
      seen.add(JSON.stringify(pose));
      unique.set(slot, seen);
    }
  }
  console.log(JSON.stringify({ specs: designs.length, distinctPoses: Object.fromEntries([...unique].map(([slot, poses]) => [slot, poses.size])) }, null, 2));
} else {
  if (!id || !dir) throw new Error('Usage: tsx prepare.ts LOOK_ID WORK_DIR, --audit, or --preview-concise LOOK_ID');
  const look = looks[id];
  if (!look) throw new Error(`Unknown look ID: ${id}`);
  const directory = resolve(dir);
  mkdirSync(directory, { recursive: true });
  const filename = resolve(directory, 'spec.json');
  const existing = existsSync(filename) ? JSON.parse(readFileSync(filename, 'utf8')) as OfflineSpec : undefined;
  const spec: OfflineSpec = specFor(id, look);
  const delivery = existing ? existing._offlinePoseDelivery : 'webp-q95-v1';
  if (delivery) spec._offlinePoseDelivery = delivery;
  const prepared = ['template.png', 'spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt']
    .every(file => existsSync(resolve(directory, file)));
  if (!preview && (pilots.includes(id) || allocation) && prepared) {
    console.log('Existing prepared inputs retained for ' + id);
    process.exit(0);
  }
  const hasSource = ['template.png', 'splash.png', 'sheet.png', 'splash.attempt', 'sheet.attempt']
    .some(file => existsSync(resolve(directory, file)));
  const fresh = !existing && !hasSource;
  if (existing?._offlineSheetCohort) spec._offlineSheetCohort = existing._offlineSheetCohort;
  if (fresh && allocation && block) spec._offlineSheetCohort = block.cohort;
  if (preview || existing?._offlineSheetStyle === CONCISE_SHEET_STYLE ||
      (fresh && (pilots.includes(id) || allocation?.arm === 'concise'))) {
    spec._offlineSheetStyle = CONCISE_SHEET_STYLE;
  }
  writePrompts(spec, directory);
  writeFileSync(resolve(directory, 'concept.json'), JSON.stringify({ id, ...look }, null, 2) + '\n');
}
