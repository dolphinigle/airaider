import { createHash } from 'node:crypto';
import { workKey, type PoseArchetype } from '../../../v5/src/unitart/deal';
import POSES from '../../../v5/src/unitart/data/poses.json';

const workPoses = POSES.work as Record<string, PoseArchetype[]>;
export const preservedWork = new Set(['Bridge pikeman', 'Mirror-shield trickster', 'Arbalest siege-shooter', 'Storm-rod engineer']);
// Use compact building work from the existing pose roster for the additions.
const buildingWork: Record<string, string[]> = {
  Alchemy: ['mortar-on-the-thigh', 'pouring-into-a-vial', 'small-oil-press'],
  'Animal Handling': ['scattering-feed', 'oiling-a-bridle', 'fish-for-the-beast'],
  Artistry: ['fiddle-for-the-room', 'crooning-with-a-lute', 'hand-drum-rhythm'],
  Athletics: ['splitting-a-log', 'digging-a-sand-heap', 'stacking-the-woodpile'],
  Cooking: ['stirring-the-pot', 'kneading-dough', 'flipping-a-pancake', 'chopping-on-a-board'],
  Crafting: ['planing-a-plank', 'sawing-a-plank', 'carving-a-spoon', 'twisting-rope'],
  Doctor: ['rolling-a-bandage', 'measuring-a-dose', 'tying-a-poultice', 'binding-splints'],
  Lore: ['ledger-on-the-forearm', 'dusting-a-relic', 'stamping-a-record', 'tying-a-scroll'],
  Nature: ['hoeing-a-furrow', 'planting-a-seedling', 'watering-can', 'sickle-harvest', 'pruning-a-rose'],
  Negotiation: ['weighing-coins', 'sealing-with-wax', 'abacus-on-the-forearm', 'offering-a-ware'],
  Roguery: ['pouring-with-a-flourish', 'riffling-cards', 'tray-of-sweets', 'vanishing-coin'],
  Smithing: ['hammer-on-the-anvil', 'quenching-a-blade', 'pumping-bellows', 'beating-out-a-dent'],
  Survival: ['herbs-into-a-basket', 'scraping-a-hide', 'setting-a-snare'],
  Tailoring: ['cutting-cloth', 'sewing-a-button', 'embroidery-hoop', 'drop-spindle'],
};
type WorkMotion = { trade: string; pose?: string; a: string; b: string; source?: string };

// Keep the same tool and task. Read fluid or loose-material work from the hands and props.
const workMotion: Record<string, { pose?: [string, string]; a?: string; b?: string }> = {
  'measuring-a-dose': {
    pose: ['eyes on the drops', 'eyes on the spoon'],
    a: 'tips the bottle toward the spoon while the other hand holds the spoon level',
  },
  'pouring-into-a-vial': {
    pose: ['pouring a thin stream from one flask into one small vial', 'holding one flask beside one small vial'],
    a: 'angles the flask mouth over the vial, with the vial held steady in the other hand',
  },
  'pouring-with-a-flourish': {
    pose: ['pouring from one long-spouted jug held up at head height into one goblet at the chest',
      'holding one long-spouted jug near the shoulder and one goblet at the chest'],
    a: 'raises the jug and tips its spout toward the goblet',
  },
  'small-oil-press': {
    b: 'pushes the screw handle around with both hands, elbows swinging across the body',
  },
  'scattering-feed': {
    pose: ['scattering feed with the other hand', 'the other hand doing the feeding'],
    b: 'sweeps the feeding hand outward low with fingers open, the bucket steady on the hip',
  },
  'watering-can': {
    a: 'tips the watering can toward the sprout with both hands',
    b: 'lifts the watering can upright with bent elbows, clear of the sprout',
  },
  'weighing-coins': {
    b: 'lowers the coin hand to steady the pan as the scale beam settles',
  },
};

export function workForSheet(pair: WorkMotion): WorkMotion {
  const motion = workMotion[pair.source ?? ''];
  const pose = pair.pose && motion?.pose ? pair.pose.replace(...motion.pose) : pair.pose;
  const trim = (line: string) => line.replace(/, (?:a puff of air|green dust puffing|dust drifting|a curl of shaving rising|a shaving curling off the spoon|scrapings falling)$/, '');
  return { ...pair, pose, a: trim(motion?.a ?? pair.a), b: trim(motion?.b ?? pair.b) };
}

export function buildingWorkFor(trade: string, key: string, companion: boolean, used?: ReadonlySet<string>) {
  const choices = buildingWork[trade];
  const score = (id: string) => createHash('sha256').update(`${key}/work/${id}`).digest().readUInt32BE();
  const chosen = workPoses[workKey(trade)]?.filter(pose =>
    choices?.includes(pose.id) && (pose.id !== 'fish-for-the-beast' || companion) && !used?.has(pose.id))
    .sort((a, b) => score(a.id) - score(b.id))[0];
  if (!chosen) throw new Error(`${key}: missing building work option for ${trade}`);
  const [pose, a, b] = chosen.line.split(/ A: | \/ B: /);
  if (!pose || !a || !b || a === b) throw new Error(`Invalid work pair: ${chosen.id}`);
  return { trade, pose, a, b: b.replace(/, (?:a puff of air|green dust puffing|dust drifting)$/, ''), source: chosen.id };
}
