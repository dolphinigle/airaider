// Turn one catalog concept into the actual offline art brief and production template.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSpec } from '../../../v5/src/unitart/build';
import { OPAQUE_SPLASH } from '../../../v5/src/unitart/prompts';
import { BULGE } from '../../../v5/src/unitart/write';

const LOWER = /\b(trousers|breeches|pants|loincloth|breechclout|fundoshi|britches|leggings|shorts|chaps)\b/i;
/** D-0837 (v5 build.ts's addBulge before point 1093 removed it from players' looks; the table's art keeps it): the fixed bulge phrase
 * right after the first lower garment; with none named, at the end of the outfit. */
function addBulge(clothes: string): [string, boolean] {
  const m = LOWER.exec(clothes);
  if (clothes.includes(BULGE)) return [clothes, !!m];
  if (!m) return [`${clothes.replace(/[.;\s]+$/, '')}, ${BULGE}`, false];
  const end = m.index + m[0].length, rest = clothes.slice(end);
  return [clothes.slice(0, end) + ' ' + BULGE + (/^\s*[,;.]/.test(rest) || !rest.trim() ? '' : ',') + rest, true];
}
import POSES from '../../../v5/src/unitart/data/poses.json';
import { ARCHETYPES } from '../../../v5/src/engine/roster/archetypes';
import type { PoseArchetype } from '../../../v5/src/unitart/deal';
import { artRace } from '../../../v5/src/unitart/input';
import { buildingWorkFor, preservedWork, workForSheet } from './work-poses';
import { CONCISE_SHEET_STYLE, INSET_LAYOUT, kitMotion, offlinePrompts, primaryKit, spriteKitText, writePrompts, type OfflinePromptSpec, type SplashScene } from './prompts';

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
  splashScene?: SplashScene;
  vignette?: string;
  palette: string | { name: string; hex: string }[];
  body: string;
  bodyDescription: string;
  appearance: string;
  face: string;
  heightCm: number;
  bulge: 'large' | 'none' | null;
  bodyHair: 'no' | 'light' | 'standard' | null;
  legacyKey: string | null;
  // E-0473 battle looks per fighting style: the roster kit for the combat poses, the camp chore, optional strike lines, the archetypes.
  styleLook?: boolean;
  artPersona?: string;
  style?: string;
  poseKit?: string;
  work?: { trade: string; pose?: string; a: string; b: string; source?: string };
  windup?: string;
  attack?: string;
  archetypes?: string[];
};

type OfflineSpec = OfflinePromptSpec & { _offlinePoseDelivery: 'webp-q95-v1' };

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
  Cooking: 'steadies the food vessel and raises the utensil above it',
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

// Both endpoints act on the same workpiece. The splash gesture is independent.
const WORK_END: Record<string, string> = {
  Nature: 'bends closer and pinches the sample between the fingertips for inspection',
  Athletics: 'straightens the front leg and shifts weight forward with the training gear extended',
  Cooking: 'bends the utensil arm down across the body and dips the utensil into the food',
  Crafting: 'steadies the piece and presses the working hand inward against it',
  Tailoring: 'draws the working hand down into the braced material',
  Mining: 'reaches the raised hand down to turn the sample or press the tool into it',
  Artistry: 'brings the working hand across to play or shape the held piece',
  Negotiation: 'extends the trading prop toward the right and brings the other elbow back',
  Leadership: 'raises the signal gear and sweeps the free arm out in the direction of the signal',
  Intimidation: 'straightens the back and thrusts the free palm forward',
  Lore: 'brings the reading or marking hand down to a point on the record',
  Smithing: 'brings the working tool down into contact with the braced material',
  Roguery: 'reaches the working hand back across the torso to manipulate the held object',
  'Animal Handling': 'moves the handling prop inward and extends the free hand low in front',
  Doctor: 'brings the working hand in and presses it onto the held medical piece',
  Alchemy: 'lowers the working hand to the vessel and turns the wrist over its mouth',
  Survival: 'leans forward and brings the outdoor kit together at waist height',
};

function poseFor(look: Concept, slot: string, kit: string, alternateTo?: string): PoseArchetype {
  const allowed = look.styleLook && kit === 'unarmed' && slot === 'serious'
    ? [...STANCES.serious!, 'beast-crouch', 'knuckle-crack'] : STANCES[slot];
  const vetted = ROSTER[slot]!.filter(p =>
    (!allowed || allowed.includes(p.id)) && (!p.kits || p.kits.includes('any') || p.kits.includes(kit)));
  const matches = vetted.filter(p => p.temperaments.some(t => TEMPERAMENTS[look.group]?.includes(t)));
  const acceptable = vetted.filter(p => p.temperaments.includes('any'));
  // Prefer a match, with a smaller share of temperament-neutral alternatives.
  const candidates = matches.length ? [...matches, ...matches, ...acceptable] : acceptable.length ? acceptable : vetted;
  const seed = createHash('sha256').update([look.race, look.gender, look.name, slot].join('/')).digest().readUInt32BE();
  if (!candidates.length) throw new Error(`No vetted ${slot} pose for ${look.name}`);
  if (alternateTo) {
    const alternatives = candidates.filter(p => p.id !== alternateTo);
    const compatible = alternatives.length ? alternatives : vetted.filter(p => p.id !== alternateTo);
    if (compatible.length) return compatible[seed % compatible.length]!;
  }
  return candidates[seed % candidates.length]!;
}

// E-0473: a fighter's wind-up and attack by the kind of weapon (two each, picked per look); T is the main weapon. Seeds may override.
const STRIKES: Record<string, [string, string][]> = {
  heavy: [['feet planted wide, the T drawn upright close to the rear shoulder in both hands, the torso coiled away', 'steps in and brings the T down in a long two-handed chop to the right at full reach'],
    ['knees bent, the T swung low behind the rear hip in both hands', 'a huge rising sweep to the right, the T swung up at full reach, the body turning behind it']],
  melee: [['side-on, the T drawn back beside the rear hip, the free hand forward to measure the distance', 'a long lunge to the right, back leg straight, the T thrust out level at full reach'],
    ['feet apart, the T held diagonally beside the rear shoulder, ready to cut', 'a big diagonal cut down to the right, the T swung at full reach, the front knee bent']],
  shield: [['the shield raised before the chest, the T drawn back over the shoulder behind it', 'steps in behind the shield and drives the T out to the right at full reach, the shield still up'],
    ['crouched behind the shield, the T held low and back', 'a shield bash to the right with the whole body behind it, the T raised to follow']],
  dual: [['knees bent, both weapons crossed before the chest', 'a spinning double slash to the right, both arms swept out at full reach'],
    ['one weapon raised high and the other low behind, weight on the rear foot', 'a lunge to the right, one weapon thrust out at full reach and the other drawn back to strike again']],
  unarmed: [['a low fighting stance, the rear fist cocked back by the chin, the lead hand up', 'a straight punch to the right off a planted foot, the whole body behind it, the arm at full reach'],
    ['weight on the rear leg, the lead knee raised and chambered', 'a high roundhouse kick to the right, the leg at full extension, the arms balancing']],
  claws: [['crouched low on wide feet, both clawed hands drawn back to the chest, ready to spring', 'a long low pounce to the right, both clawed hands raking forward at full reach'],
    ['side-on, one clawed hand drawn back by the ear, the fangs bared', 'a wide raking swipe to the right, the claws spread at full reach']],
  bow: [['side-on, the T raised and an arrow nocked, the string half drawn', 'the T at full draw and aimed level to the right, the bow hand steady and the draw hand drawn back beside the jaw'],
    ['dropped onto one knee, an arrow nocked and the T lifted', 'kneeling, the T drawn to the cheek and aimed level to the right, the bow hand steady and the draw hand drawn back beside the jaw']],
  crossbow: [['feet braced, the loaded T held low in both hands and angled down', 'plants the front foot, shoulders the T and aims it level to the right'],
    ['crouches with the loaded T close across the waist, eyes turned right', 'rises into a forward brace and extends the T level to the right']],
  gun: [['feet braced, the T brought up from the hip toward the shoulder in both hands', 'the T shouldered and aimed level to the right, braced into the stock with the rear shoulder drawn back'],
    ['dropped onto one knee, the T lifted toward the shoulder', 'kneeling, the T aimed level to the right, braced into the stock with the rear shoulder drawn back']],
  thrown: [['side-on, front foot forward, the throwing hand drawn back beside the ear with its weapon in hand, the free arm pointed right', 'a whipping overhand throw to the right off the front foot, the throwing arm following through and the fingers open'],
    ['turned away, the throwing arm swung low behind the hip', 'a whipping sidearm throw to the right, the throwing arm following through and the fingers open']],
  caster: [['feet set apart, the T drawn back by the ear, the free hand open at chest height', 'standing on the left, feet apart, the T thrust out to the right at full reach, the free hand flung back'],
    ['the T held upright in front in both hands below the chest', 'steps to the right and drives the T forward in both hands at shoulder height, weight over the front foot']],
  companion: [['one hand raised beside the cheek to signal, the companion crouched low at the boots facing right', 'one arm swept out in command, the companion leaping out to the right at full reach'],
    ['kneeling beside the companion, one hand on its back, both facing right', 'pointing right with the whole arm as the companion springs to the right at full reach']],
};

// New looks keep long equipment upright in the narrow wind-up cell.
const SPECIAL_STRIKES: Record<string, [string, string][]> = {
  blowpipe: [
    ['turns side-on, holding the blowpipe upright close to the chest with both hands',
      'leans forward, cheeks tensed at the mouthpiece, the blowpipe aimed level to the right'],
    ['kneels with the blowpipe across the near shoulder and both elbows tucked close',
      'braces on the front knee and blows with the pipe held level to the right, the free elbow lowered'],
  ],
  tube: [
    ['braces both feet and cradles the tube diagonally against the rear shoulder in both hands',
      'plants the front foot with the tube braced on the shoulder and aimed to the right, rear elbow drawn back'],
    ['kneels, bracing the tube close upright with both hands and one elbow against the body',
      'lowers the tube level at the shoulder and leans into a steady aim to the right from the front knee'],
  ],
  slingstaff: [
    ['braces side-on with both hands on the shaft, the slingstaff upright beside the rear shoulder',
      'steps right and swings the slingstaff through at shoulder height, both hands gripping the shaft'],
    ['lowers into a wide stance with both hands gripping the slingstaff upright by the rear hip',
      'turns into a rising sweep to the right, keeping both hands on the slingstaff'],
  ],
  sling: [
    ['plants both feet and draws the loaded sling back beside the rear shoulder, the other hand forward',
      'strides right with the sling arm extended and the sling cord still in the hand'],
    ['turns the shoulders and draws the sling in low beside the rear hip, the other elbow bent',
      'swings the sling arm side-on to the right, keeping hold of the cord'],
  ],
  bolas: [
    ['braces on the rear foot with one hand gripping the joined cords beside the shoulder, the weights close',
      'steps right and sweeps the bolas hand forward at chest height, fingers easing around the joined cords'],
    ['kneels with the joined cords held low in the throwing hand and the weights close to the rear thigh',
      'rises into a low rightward swing, holding the joined cords at the start of release'],
  ],
  worn: [
    ['braces side-on and draws both forearms close to the ribs, hands open and elbows bent',
      'leans forward with feet planted and thrusts both forearms to the right, fingers spread'],
    ['draws the near wrist back at chest height with the other hand low, weight on the rear foot',
      'turns through a rightward sweep with the near hand open and the other arm drawn back'],
  ],
  floating: [
    ['braces side-on, one palm drawn in to the chest as the floating kit hovers close to the rear shoulder',
      'steps toward the right with an open hand extended, the floating kit beside the reaching forearm'],
    ['bends both knees and gathers the hands near the waist with the floating kit close beside the ribs',
      'straightens into a forward brace, arms spread low with the floating kit ahead on the right'],
  ],
};

function battleKit(look: Concept): string {
  return look.poseKit ?? (look.skill === 'Ranged' ? (look.kit.includes('sling') ? 'thrown' : 'bow') : 'tool');
}

const NARROW_WINDUPS: Record<string, readonly [string, string]> = {
  heavy: [
    'feet planted wide, both hands drawing the T upright against the rear shoulder as the torso coils away',
    'knees bent, both hands low and the T angled tightly upright behind the rear hip, ready to sweep',
  ],
  melee: [
    'side-on, the T upright and drawn close to the rear hip, the free hand reaching forward at chest height',
    'feet apart, the T standing diagonally beside the rear shoulder, elbow bent close, ready to cut',
  ],
  shield: [
    'the shield raised before the chest, the T held upright just behind the shield beside the shoulder',
    'crouched behind the shield, gripping the T low with its tip angled up close to the rear leg',
  ],
  dual: [
    'knees bent, weapons crossed close before the chest, both hilts below the shoulders',
    'weight on the rear foot, one weapon held upright beside the cheek and the other drawn back at the hip',
  ],
  caster: [
    'feet set apart, holding the T upright close beside the rear shoulder, the free palm open at chest height',
    'braced side-on, the T held upright in front with both hands below the chest, eyes on the target',
  ],
};

function strikePair(look: Concept, alternate = false): [string, string] {
  const special = kitMotion(primaryKit(look.kit));
  const styleKit = look.style === 'Natural weapons' ? 'claws' : look.style === 'Crossbow' ? 'crossbow' : battleKit(look);
  const options = (special && SPECIAL_STRIKES[special]) || STRIKES[styleKit] || STRIKES.melee!;
  const base = createHash('sha256').update(look.name + '/strike').digest().readUInt32BE();
  const index = (base + Number(alternate)) % options.length;
  const [windup, attack] = options[index]!;
  return [
    look.windup ?? (!special && NARROW_WINDUPS[styleKit]?.[index] || windup),
    look.attack ?? attack,
  ];
}

function backCarry(kit: string): boolean {
  return /\b(?:staff|spear|halberd|pike|scythe|greatsword|zweihänder|maul|glaive|trident|estoc|nodachi|rifle|(?:war|long)bow|bow|crossbow|slingstaff|blowpipe|arbalest|musket|harpoon|javelins?|greataxe|shoulder tube|war banner|totem pole|long-hafted)\b/i.test(kit)
    || /\b(?:long|two-handed|long ash haft)\b.*\b(?:blade|sword|hammer|axe)\b|\blong ash haft\b/i.test(kit);
}

function useKit(line: string, ranged: boolean, slung = false, named?: string, long = false): string {
  const tool = named ?? (ranged ? 'ranged weapon' : 'work kit');
  return line
    .replace(/the weapon secured at the hip/g, `the ${tool} ${long ? 'secured upright on the back' : 'secured at the hip'}`)
    .replace(/the weapon slung on the back or the companion at the boots/g, 'kit secured at the hip')
    .replace(/the weapon (?:slung on the back|leaning upright against the (?:shoulder|hip))/g, `the ${tool} ${slung ? (long ? 'secured upright on the back' : 'secured at the hip') : 'settled close against the body'}`)
    .replace(/the weapon|the tool/g, `the ${tool}`)
    .replace(/the trade's small object|the trade's object|the finished piece of the trade/g, 'the small object from the kit');
}

const HANDS_ONLY: Record<string, string> = {
  serious: 'bends both knees, leans forward with both hands low and fixes a sharp stare to the right',
  hurt: 'rocks back onto one heel, one forearm up over the brow and the other arm thrown back for balance',
  victory: 'steps forward and pumps a fist at shoulder height, free hand open low at the side',
  leisure: 'tilts the head and balances a coin on the upturned near hand, opposite hand loose by the hip',
  rest: 'slumps into a seated rest, forearms on the knees A: fingers relaxed and open / B: lifts one hand to rub the nape',
};

function combat(look: Concept) {
  const kit = look.kit.toLowerCase();
  if (look.skill === 'Ranged') {
    return kit.includes('sling') ? {
      windup: 'braces on the rear boot and raises the braided sling behind the shoulder',
      attack: 'plants the leading foot and follows through to the right with the open sling extended',
    } : {
      windup: 'plants both feet and raises the loaded crossbow from the hip',
      attack: 'shoulders the compact crossbow and aims it level to the right, cheek close to the stock',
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
    attack: 'steps right and follows through from the shoulder with the throwing hand open',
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
  const kit = battleKit(look);
  const fighter = look.styleLook ? spriteKitText(primaryKit(look.kit)) : undefined;
  const peers = motionPeers.get(motionKey(look));
  const groupLast = peers?.at(-1);
  const lastInGroup = groupLast && motionKey(groupLast) === motionKey(look);
  const poses = Object.fromEntries(Object.keys(STANCES).map(slot => {
    const first = poseFor(look, slot, kit);
    const diversify = lastInGroup && (slot === 'serious' || slot === 'victory')
      && peers!.every(peer => poseFor(peer, slot, battleKit(peer)).id === first.id);
    return [slot, diversify ? poseFor(look, slot, kit, first.id) : first];
  }));
  const anatomical = look.style === 'Natural weapons' || look.style === 'Beast form';
  const handsOnly = anatomical || kit === 'unarmed';
  const special = kitMotion(fighter ?? '');
  const long = fighter !== undefined && backCarry(fighter);
  const poseLine = (pose: string, slung = false): string => {
    if (look.styleLook && (handsOnly || special === 'worn')) return pose.replace(/, (?:the weapon|the other hand on the planted weapon)[^,.]*/g, '');
    if (special === 'floating') {
      return pose.replace(/, the weapon [^,.]+/g, ', the floating kit close beside the shoulder');
    }
    if (look.styleLook && look.style === 'Animal companion') {
      return pose.replace(/, the weapon [^,.]+/g, ', the companion close at the boots');
    }
    return useKit(pose, ranged, slung, fighter, long).replace('kit secured at the hip', 'kit strapped close against the body');
  };
  const line = (slot: string): string => handsOnly && !look.styleLook
    ? HANDS_ONLY[slot]!
    : poseLine(poses[slot]!.line, slot === 'leisure' || slot === 'rest');
  const restLine = poses.rest!.id === 'sentry-doze' && look.styleLook
    ? line('rest').replace('the head nodding forward / B: snapping awake, blinking hard',
      'slumps forward with both elbows tucked / B: straightens and opens one forearm to the side at chest height')
    : line('rest');
  const [restPose, restA, restB] = restLine.split(/ A: | \/ B: /);
  if (!restPose || !restA || !restB) throw new Error(`Invalid rest pair: ${poses.rest!.id}`);
  const mainTool = primaryKit(look.kit);
  const authoredWork = look.work;
  const chosenWork = authoredWork && look.styleLook && !authoredWork.pose && !preservedWork.has(look.seedName ?? '')
    ? buildingWorkFor(authoredWork.trade, look.name, look.style === 'Animal companion')
    : authoredWork;
  const selectedWork = chosenWork && workForSheet(chosenWork);
  const work = selectedWork
    ? {
        trade: selectedWork.trade,
        pose: selectedWork.pose ? poseLine(selectedWork.pose, true).replace(/[.]$/, '') : 'keeps both feet planted and the working hands visible',
        a: selectedWork.a,
        b: selectedWork.b,
      }
    : ranged
    ? { trade: 'Crafting', pose: 'stands with gear held at waist height', a: sling ? 'pulls the sling cord taut between hands' : 'draws the string back with bent elbows', b: sling ? 'raises one clay shot and cups it deep in the sling' : 'places a bright quarrel in the track with the free hand extended' }
    : { trade: look.skill, pose: `stays planted with the ${mainTool} in clear view`, a: WORK_START[look.skill]!, b: WORK_END[look.skill]! };
  if (!work.a || !work.b) throw new Error(`Missing trade motion: ${look.skill}`);
  const temperament = TEMPERAMENTS[look.group] ?? [];
  const primary = look.artPersona ?? ARCHETYPES.find(a => archetypes.includes(a.name) && temperament.includes(a.temperament))?.name ?? archetypes[0] ?? '';
  return {
    _sheet: { body: look.body, bulge: male && look.bulge === 'large' ? 'large' : 'none', body_hair: look.bodyHair ?? 'no', look_family: look.group },
    name: look.name, race, gender: look.gender, skill: look.skill, furry,
    body: look.bodyDescription + features,
    face: look.appearance.replace(/^Striking adult features\. /, ''),
    details: 'mature adult, with the outfit clearly showing the specified silhouette',
    clothes: male && look.bulge === 'large' ? addBulge(look.clothes)[0] : look.clothes,
    gear: anatomical ? 'empty hands' : look.kit, colors, persona: primary, personality: look.group.toLowerCase(), expression: look.face,
    height_cm: look.heightCm,
    ...(look.splashScene?.view ? { _offlineSplashView: look.splashScene.view } : {}),
    ...(look.splashScene?.posture ? { posture: look.splashScene.posture } : {}),
    ...(look.vignette?.trim() ? { vignette: look.vignette.trim() } : {}),
    faces: {
      neutral: look.face,
      happy: poseFor(look, 'face-happy', kit).line,
      serious: poseFor(look, 'face-serious', kit).line,
      shocked: poseFor(look, 'face-shocked', kit).line,
    },
    poses: {
      splash: look.action,
      idle: 'a relaxed, confident stance with shoulders lowered, the near forearm down by the hip and any held gear carried low',
      ...(look.styleLook ? (() => {
        const standard = strikePair(look);
        const diversify = lastInGroup && !look.windup && !look.attack && peers!.every(peer =>
          peer.styleLook && strikePair(peer).every((line, index) => line === standard[index]));
        const [windup, attack] = diversify ? strikePair(look, true) : standard;
        return { windup: windup.replace(/\bT\b/g, fighter!), attack: attack.replace(/\bT\b/g, fighter!) };
      })() : combat(look)),
      hurt: line('hurt').split(';')[0]!,
      victory: line('victory'),
      serious: !handsOnly && special !== 'worn' && special !== 'floating' && ['tool-raised-guard', 'upright-guard-by-face'].includes(poses.serious!.id)
        ? look.styleLook && poses.serious!.id === 'upright-guard-by-face'
          ? `turns side-on, bends the front knee and holds the ${fighter} upright close to the rear shoulder, eyes fixed right`
          : 'steps into a wide brace with bent knees and leans forward, both hands held low in front of the hips and eyes fixed to the right'
        : line('serious'),
      leisure: line('leisure'),
      rest: { pose: restPose, a: restA, b: restB },
      work,
    },
    _kit: [look.kit],
  };
}

const looks = JSON.parse(readFileSync(new URL('./looks.json', import.meta.url), 'utf8')) as Record<string, Concept>;
const mapping = JSON.parse(readFileSync(new URL('./mapping.json', import.meta.url), 'utf8')) as Record<string, Record<string, Record<string, string>>>;

const motionKey = (look: Concept) => [look.race, look.gender, look.name, look.kit].join('/');
const styleMapping = JSON.parse(readFileSync(new URL('./style-mapping.json', import.meta.url), 'utf8')) as {
  tables: Record<string, Record<string, Record<string, [(string | null)[]]>>>;
};
const motionPeers = new Map<string, Concept[]>();
for (const skills of Object.values(styleMapping.tables)) {
  for (const styles of Object.values(skills)) {
    for (const [ids] of Object.values(styles)) {
      const peers = ids.flatMap(id => id && looks[id] && !looks[id].legacyKey ? [looks[id]] : []);
      for (const peer of peers) motionPeers.set(motionKey(peer), peers);
    }
  }
}

export function specFor(id: string, look: Concept): ArtSpec {
  const [bucket, key] = id.split('/') as [string, string];
  const aliases = look.archetypes ?? Object.entries(mapping[bucket]?.[key.replace(/-\d+$/, '')] ?? {})
    .filter(([, target]) => target === id).map(([name]) => name);
  const spec = artSpec(look, aliases);
  if (!spec.persona || !spec.body || !spec.face || !spec.gear || !spec.height_cm || spec.poses.work.a === spec.poses.work.b) {
    throw new Error(`Incomplete look: ${id}`);
  }
  return spec;
}

export function prepareLook(id: string, dir: string, preview = false, inset = false): void {
  const look = looks[id];
  if (!look) throw new Error(`Unknown look ID: ${id}`);
  const directory = resolve(dir);
  if (inset && (preview || look.legacyKey)) throw new Error('The inset layout is for fresh production looks');
  mkdirSync(directory, { recursive: true });
  const prepared = ['template.png', 'spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt']
    .every(file => existsSync(resolve(directory, file)));
  if (prepared) {
    if (inset && JSON.parse(readFileSync(resolve(directory, 'spec.json'), 'utf8'))._offlineArtLayout !== INSET_LAYOUT) {
      throw new Error('Use a fresh work directory for the inset layout');
    }
    console.log('Existing prepared inputs retained for ' + id);
    return;
  }
  if (['splash.png', 'sheet.png', 'splash.attempt', 'sheet.attempt'].some(file => existsSync(resolve(directory, file)))) {
    throw new Error('Keep inputs and source art together in ' + directory);
  }
  const spec: OfflineSpec = { ...specFor(id, look), _offlinePoseDelivery: 'webp-q95-v1' };
  if (preview) spec._offlineSheetStyle = CONCISE_SHEET_STYLE;
  else if (!look.legacyKey) spec._offlineSplashDelivery = OPAQUE_SPLASH;
  if (inset) spec._offlineArtLayout = INSET_LAYOUT;
  writePrompts(spec, directory);
  writeFileSync(resolve(directory, 'concept.json'), JSON.stringify({ id, ...look }, null, 2) + '\n');
}

function main() {
  const [, , command, argument, option] = process.argv;
  if (option && option !== '--inset-layout') throw new Error(`Unknown option: ${option}`);
  const preview = command === '--preview-concise';
  const id = preview ? argument : command;
  const experiment = new URL('../../../experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/', import.meta.url);
  const dir = preview && id ? fileURLToPath(new URL('raw/concise-sheet-preview/' + id + '/', experiment)) : argument;
  if (preview) {
    const pilots: string[] = JSON.parse(readFileSync(new URL('concise-sheet-pilots.json', experiment), 'utf8'));
    if (!id || !pilots.includes(id)) throw new Error('Choose a nominated concise preview ID');
  }
  if (id === '--audit') {
    const designs = Object.entries(looks).filter(([, look]) => !look.legacyKey);
    const unique = new Map<string, Set<string>>();
    for (const [key, look] of designs) {
      const spec = { ...specFor(key, look), _offlineSplashDelivery: OPAQUE_SPLASH } as const;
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
    if (!id || !dir) throw new Error('Usage: tsx prepare.ts LOOK_ID WORK_DIR [--inset-layout], --audit, or --preview-concise LOOK_ID');
    prepareLook(id, dir, preview, option === '--inset-layout');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
