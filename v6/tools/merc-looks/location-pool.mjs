import { createHash } from 'node:crypto';

const places = {
  colosseum: 'the floor of an open colosseum, with broad sunlit tiers rising behind a low stone parapet',
  cell: 'a roomy stone holding cell, with a barred window casting a strip of light across the floor',
  'training-yard': 'a fortress drill yard with a worn practice lane under a line of timber galleries',
  jungle: 'a jungle clearing under enormous buttress roots, with shafts of light cutting through the canopy',
  'forest-verge': 'a birch forest verge with pale trunks, a ridge of exposed roots and bracken in the distance',
  'riverbank': 'a broad gravel bank above a slow river, with reeds bent downstream and fields on the far shore',
  'high-pass': 'a high mountain pass with slate underfoot and layers of cloud behind the far peaks',
  moor: 'an open heather moor, with a line of standing stones outlined against rain clouds',
  'desert-oasis': 'the sandstone ledge above an oasis, with palm crowns below and bare ochre ridges beyond',
  'sea-cliffs': 'a sheltered shelf high above sea cliffs, with gulls banking into the wind',
  ruins: 'a fallen hill fort with a broad paved court and nettles growing through the broken outer wall',
  'bridge-approach': 'the broad approach to a stone bridge, with worn milestones and an empty road climbing beyond it',
  'roadside-camp': 'a sheltered camp above a wagon road, with an awning pitched against a low bank',
  'shrine-court': 'a hill shrine court with weathered votive niches and a narrow cypress grove beyond the wall',
  'cavern-mouth': 'the broad mouth of a limestone cavern, with morning light striking the stone floor from the valley',
  'gatehouse': 'a gatehouse landing between deep masonry piers, with the raised portcullis leading out to the road',
  'town-square': 'a cobbled town square beneath a well canopy, with coloured shutters around the far side',
  'market-arcade': 'a market arcade with broad stone arches and folded stall shades overhead',
  'canal-quay': 'a canal quay with stout mooring rings, cargo steps above the water and the roofs of storehouses behind',
  'estate-yard': 'a walled estate yard with a rain cistern below pale shutters and a line of worn stone steps',
  'caravanserai': 'an inn’s open caravan court, with tether rails and balconies around the flagstones',
  'barn': 'a high timber barn with slatted light across the boards and open doors onto a sloping pasture',
  'kitchen-garden': 'a walled kitchen garden with cloches, espalier trees and a narrow gravel walk',
  'orchard': 'a farm orchard beneath a low canopy of fruit trees with russet leaves drifting along the path',
  'covered-porch': 'a deep covered porch looking onto a rain-dark village lane',
  'guild-workshop': 'a guild workshop with high windows, old oak beams and drawers built into the far wall',
  'low-hearth': 'a stone hearth room with a smoke-dark lintel and copper pans hanging against the wall',
  'field-hospital': 'a white field-hospital awning with a line of folded linen and sunlight filtered through canvas',
  'archive': 'an archive room with tall latticed windows and recessed shelves of tied manuscripts',
  'assay-office': 'an assay office set above the street, with morning light picking out a slate floor and leaded windows',
  'quarry': 'a stepped quarry with pale faces of fresh stone and a narrow cart track cutting across the upper terraces',
  'mine-gallery': 'a high mining gallery where an oil lamp picks out the grain of the ore in a supported wall',
  'volcanic-slope': 'a broken basalt shelf on a volcanic slope, with fresh stones tumbling down a distant scree',
};

const adventurer = [
  'training-yard', 'jungle', 'forest-verge', 'riverbank', 'high-pass', 'moor', 'desert-oasis', 'sea-cliffs',
  'ruins', 'bridge-approach', 'roadside-camp', 'shrine-court', 'cavern-mouth', 'gatehouse', 'town-square',
  'canal-quay', 'estate-yard', 'caravanserai', 'orchard', 'volcanic-slope', 'quarry',
];
const gladiator = [
  'colosseum', 'cell', 'training-yard', 'jungle', 'ruins', 'quarry', 'estate-yard', 'sea-cliffs',
  'cavern-mouth', 'moor', 'desert-oasis', 'high-pass',
];

const work = {
  Nature: ['kitchen-garden', 'orchard', 'estate-yard', 'barn', 'riverbank', 'forest-verge', 'jungle', 'shrine-court'],
  Athletics: ['canal-quay', 'quarry', 'barn', 'training-yard', 'estate-yard', 'caravanserai', 'town-square', 'gatehouse'],
  Cooking: ['low-hearth', 'roadside-camp', 'caravanserai', 'barn', 'market-arcade', 'covered-porch', 'estate-yard', 'kitchen-garden'],
  Crafting: ['guild-workshop', 'market-arcade', 'barn', 'roadside-camp', 'covered-porch', 'canal-quay', 'caravanserai', 'estate-yard'],
  Tailoring: ['guild-workshop', 'canal-quay', 'market-arcade', 'caravanserai', 'covered-porch', 'estate-yard', 'barn', 'roadside-camp'],
  Mining: ['quarry', 'mine-gallery', 'cavern-mouth', 'volcanic-slope', 'high-pass', 'assay-office', 'guild-workshop', 'canal-quay'],
  Artistry: ['guild-workshop', 'shrine-court', 'market-arcade', 'covered-porch', 'town-square', 'estate-yard', 'orchard', 'caravanserai'],
  Negotiation: ['market-arcade', 'assay-office', 'canal-quay', 'town-square', 'caravanserai', 'gatehouse', 'covered-porch', 'estate-yard'],
  Leadership: ['gatehouse', 'training-yard', 'bridge-approach', 'roadside-camp', 'canal-quay', 'caravanserai', 'high-pass', 'town-square'],
  Intimidation: ['gatehouse', 'training-yard', 'canal-quay', 'estate-yard', 'market-arcade', 'bridge-approach', 'caravanserai', 'town-square'],
  Lore: ['archive', 'ruins', 'shrine-court', 'covered-porch', 'roadside-camp', 'guild-workshop', 'estate-yard', 'gatehouse'],
  Smithing: ['guild-workshop', 'estate-yard', 'caravanserai', 'gatehouse', 'roadside-camp', 'quarry', 'training-yard', 'canal-quay'],
  Roguery: ['guild-workshop', 'canal-quay', 'ruins', 'market-arcade', 'roadside-camp', 'gatehouse', 'estate-yard', 'caravanserai'],
  'Animal Handling': ['barn', 'orchard', 'caravanserai', 'estate-yard', 'roadside-camp', 'riverbank', 'training-yard', 'bridge-approach'],
  Doctor: ['field-hospital', 'shrine-court', 'covered-porch', 'estate-yard', 'gatehouse', 'roadside-camp', 'guild-workshop', 'caravanserai'],
  Alchemy: ['guild-workshop', 'assay-office', 'covered-porch', 'shrine-court', 'archive', 'kitchen-garden', 'roadside-camp', 'cavern-mouth'],
  Survival: ['roadside-camp', 'forest-verge', 'high-pass', 'jungle', 'riverbank', 'sea-cliffs', 'moor', 'desert-oasis'],
};

const order = (key, value) => createHash('sha256').update(`fresh-location/${key}/${value}`).digest().readUInt32BE();
export const familyFor = place => {
  if (/\b(?:arena|colosseum|coliseum|amphitheat(?:er|re))s?\b/.test(place)) return 'colosseum';
  return place === 'holding-cell' ? 'cell' : place;
};

function locationOptions(look, trade) {
  const action = look.splash ?? look.action ?? '';
  const role = `${look.role ?? ''} ${look.sources?.work ?? ''} ${look.concept?.split(/\bnow\b/i).at(-1) ?? ''}`;
  // Some staging already names a specific feature. Keep the action compatible.
  if (/\b(?:arena|colosseum)\b/i.test(action) || /\b(?:in|inside) [^.;]*\b(?:arena|colosseum)\b/i.test(role)) {
    return ['colosseum'];
  }
  if (/\b(?:gladiator|arena combat)\b/i.test(role)) {
    return /\b(?:releases the arrow|fires|throws|send .+ across the panel)\b/i.test(action)
      ? gladiator.filter(place => place !== 'cell') : gladiator;
  }
  if (/\b(?:skiff|mooring bollard)\b/.test(`${action} ${look.splashScene?.props ?? ''}`)) return ['canal-quay', 'riverbank'];
  if (/\b(?:ore|stone) seam\b/.test(action)) {
    return ['quarry', 'mine-gallery', 'cavern-mouth', 'volcanic-slope', 'high-pass'];
  }
  return look.splashScene?.kind === 'combat' ? adventurer : work[trade] ?? adventurer;
}

function sceneProps(look, trade) {
  const vignette = look.vignette ?? '';
  const props = look.splashScene?.props ?? vignette.split('; beside the figure, ')[1];
  if (props) return props;
  if (trade === 'Smithing') return 'a waist-high anvil, a low forge and three swords hanging on a freestanding rack';
  // A small staged vignette may be just the essential work or attack prop.
  if (look.splashScene?.kind === 'work' || look.splashScene?.kind === 'combat') {
    const detail = vignette.match(/^a small vignette of (.+)$/)?.[1];
    if (detail && !/\b(?:patch|strip|underfoot|shade|painted|floor|paving)\b/.test(detail)) return detail;
  }
}

function dealGroup(key, group) {
  const reserved = new Set();
  for (const { look } of group) {
    const place = look.splashScene?.location;
    if (!place) continue;
    const family = familyFor(place);
    if (reserved.has(family)) throw new Error('Repeated authored location in ' + key + ': ' + family);
    reserved.add(family);
  }
  const assigned = new Map();
  // If two rows want the same place, move the earlier row to another compatible
  // one when possible. A row with a fixed part of the set keeps that feature.
  function assign(candidate, tried) {
    for (const place of candidate.options) {
      if (reserved.has(place) || tried.has(place)) continue;
      tried.add(place);
      const other = assigned.get(place);
      if (!other || assign(other, tried)) {
        assigned.set(place, candidate);
        return true;
      }
    }
    return false;
  }
  const pending = group.filter(({ look }) => !look.splashScene?.location);
  pending.sort((a, b) => a.options.length - b.options.length || order(key, a.look.id) - order(key, b.look.id));
  for (const candidate of pending) {
    candidate.options = [...candidate.options].sort((a, b) => order(key, a) - order(key, b));
    if (!assign(candidate, new Set())) throw new Error('No distinct compatible splash location for ' + candidate.look.id);
  }
  return assigned;
}

// Call with fresh, unfrozen rows only. Deal distinct compatible location
// families within each group, with a different seeded order across groups.
export function applyFreshLocations(looks) {
  const groups = new Map();
  for (const look of looks) {
    if (look.designerApproved || look.legacyKey || (look.origin && look.origin !== 'new')) continue;
    const id = look.id;
    if (!id) throw new Error('Fresh splash location requires a look id');
    const key = JSON.stringify([look.race, look.gender, look.skill, look.style ?? null]);
    const trade = look.workTrade ?? look.skill;
    const candidate = { look, trade, options: locationOptions(look, trade) };
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(candidate);
  }
  const deals = [...groups].map(([key, group]) => dealGroup(key, group));
  for (const assigned of deals) {
    for (const [place, { look, trade }] of assigned) {
      const props = sceneProps(look, trade);
      look.splashScene = { kind: 'quiet', phase: 'rest', ...look.splashScene, location: place };
      look.vignette = props ? `${places[place]}; beside the figure, ${props}` : places[place];
    }
  }
  return looks;
}
