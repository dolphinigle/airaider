// Splash-only staging. These lines never supply a sprite's gear or motions.
import { readFileSync } from 'node:fs';
import { stageSplashDirections } from './splash-variety.mjs';
import { stageNewLocations } from './location-variety.mjs';
import { createHash } from 'node:crypto';
import { ensureVignetteVariety, vignetteFor } from './splash-settings.mjs';

export const sceneOrder = (id) => createHash('sha256').update('splash-scenes/' + id).digest().readUInt32BE();

const forge = [
  ['impact', 'strikes a hot iron bar flat on an anvil, free gauntlet steadying the cool end, both feet planted in a side-on stance'],
  ['impact', 'drives the sledge into the near edge of an iron blank on the anvil, weight shifting into the bent front knee as the back heel lifts'],
  ['rebound', 'lifts the sledge a finger-width from the iron bar just struck on the anvil, free gauntlet steady on the bar as the body rises off both planted heels'],
];

const trades = {
  Smithing: [/square-faced hand sledge/],
  Athletics: [/round stone with two deep grips/, 'lifting', 'hoists the round stone out of a deep crouch, both hands sunk into its grips and feet flat', 'one low loading skiff lined with a folded pad'],
  Leadership: [/short signal baton/, 'signaling', 'plants the front foot and sweeps the baton sideways in a landing signal, the rolled flag tucked under the far elbow', 'a knee-high mooring bollard with one short rope coil'],
  Intimidation: [/knotted ring rope/, 'securing', 'leans back on a planted heel and hauls the ring rope tight, the blunt truncheon tucked through the belt', 'one short heavy ring post trailing the rope'],
  Roguery: [/single hooked pick/, 'picking', 'half kneels and turns the hooked pick inside the padlock, the far hand gripping the lock casing', 'a low practice chest with the lock hung through its clasp'],
  'Animal Handling': [/braided halter/, 'fitting', 'threads the halter strap through the buckle, both wrists supported on the raised thigh', 'a low tack stool with a rolled cloth'],
  Doctor: [/two smooth wooden splints/, 'wrapping', 'pulls the bandage around the crossed ends of the splints, holding them flat on one raised thigh', 'an open linen bag beside the planted foot'],
  Alchemy: [/wide mortar bowl/, 'grinding', 'turns the pestle through dried leaves, pressing down as the other hand steadies the mortar against one thigh', 'two squat stoppered jars on a low side stand'],
  Nature: [/brass dibber/, 'planting', 'kneels beside a row of starter pots, driving the dibber into the next pot while the seed tray rests on the thigh', 'three squat clay pots close to the forward foot'],
  Cooking: [/sugar shears/, 'cutting', 'snips a curl of spun sugar over the paddle and turns at the waist toward the viewer', 'a low side stool with two little trays of finished sweets'],
  Crafting: [/pin punch/, 'fitting', 'presses the punch onto a hinge pin while the open lock case rests on a short work stump beside the leading knee', 'a short work stump and one small wooden parts dish'],
  Tailoring: [/curve ruler/, 'marking', 'draws a chalk line along the curve ruler with one hand pinning the linen pattern flat', 'a narrow side stand carrying the pattern and a folded length of linen'],
  Mining: [/flat chisel/, 'splitting', 'leans into the flat chisel as it levers a thin flake from the ore seam, one knee on the ground and the other foot planted', 'a grounded knee-high ore block beside the forward foot'],
  Artistry: [/small oval panel/, 'painting', 'sweeps the brush across an oval panel braced against the raised thigh in a half kneel', 'a closed paint box with two shallow pigment cups on its lid'],
  Negotiation: [/folding beam scale/, 'weighing', 'lowers the wrapped ingot into the scale pan, one foot forward and the beam steady in the other hand', 'a squat side crate with two spare balance weights'],
  Lore: [/stone rubbing board/, 'rubbing', 'draws the chalk firmly across the rubbing board, bracing the board against the raised thigh', 'a small carved fragment on a low padded stand'],
  Survival: [/short waxed sample tube/, 'sampling', 'balances on one knee and tips the dip cup into the waxed sample tube with both elbows braced near the thighs', 'a small cluster of smooth stream stones beside the planted foot'],
};

const secondTrades = {
  Nature: [/hooked pruning bill/, 'pruning', 'draws the hook through a thorn shoot with the branch braced against a forked stump, one knee bent', 'a short forked stump supporting the branch'],
  Athletics: [/squat sand weights/, 'hauling', 'carries the loaded yoke through a firm step, one leg taking its weight and both hands keeping the bar level', 'one squat bundle of spare sacks set behind the trail foot'],
  Cooking: [/small bread peel/, 'withdrawing', 'draws the loaded bread peel out with both hands, knees braced and elbows folding to keep the loaf level', 'a small low portable bread oven beside the working arm'],
  Crafting: [/spoke shave/, 'shaving', 'pulls the shave down a spoke of the half-built wheel while the other forearm keeps its rim against one bent knee', 'one shallow tray of curled wood shavings'],
  Tailoring: [/curved sail needle/, 'stitching', 'pulls the needle up through the doubled canvas corner, one hand pinning the fold against the raised thigh', 'a low side stool carrying the folded sail edge'],
  Mining: [/tall steel wedge/, 'impact', 'strikes the top of the wedge with the short sledge, both knees bent and the wedge fixed in a stone seam', 'one low stone block split at the wedge'],
  Artistry: [/wooden bird puppet/, 'performing', 'plants the forward foot and turns the wrist to flap the carved bird’s wing on its short rod', 'a small folded puppet case on the ground'],
  Negotiation: [/folding magnifier/, 'appraising', 'leans toward the raised lens and turns the tarnished brooch edge-on to catch the light, both elbows close', 'a little lined case open on a low side stool'],
  Leadership: [/short route pennant/, 'directing', 'plants both feet and swings the route pennant sideways in a halt signal, the brass waypoints clasped in the other hand', 'one low stone route marker'],
  Roguery: [/flat bone wedge/, 'prying', 'slips the wedge under the wooden box’s false panel, one knee down and one hand holding the lid open', 'a little low crate beneath the box'],
  'Animal Handling': [/curved wooden pack-saddle frame/, 'padding', 'drags the folded pad tight around the saddle frame, steadying its weight across one thigh in a half kneel', 'a compact bundle of saddle straps near the forward foot'],
  Doctor: [/clean basin/, 'dressing prep', 'pulls fresh linen out across the rim while the other forearm steadies the basin against the hip', 'a squat linen case with its lid folded back'],
  Alchemy: [/glass dropper/, 'dosing', 'presses the dropper over one test bulb with the other hand bracing their shared foot against the work stand', 'a narrow side stand with a low rack of test bulbs'],
  Lore: [/rolled survey/, 'flattening', 'draws the smoothing knife across the survey’s curling edge while the far palm pins the other side', 'a short reading stand with two little page weights'],
  Survival: [/wooden peg mallet/, 'impact', 'sets the knee close to the ground and brings the peg mallet down on a shelter stake beside the planted foot', 'a short bundle of remaining shelter stakes set just behind the peg'],
};

const styles = {
  'Two-handed heavy': ['impact', 'drops the two-handed weapon onto the top of a low practice block, knees flexed and the rear heel still down', 'one low battered practice block'],
  'Two-handed graceful': ['recovery', 'pivots on the front sole after a low sweeping cut, both hands guiding the long blade out to the side and the rear toe still grounded', 'a short practice peg shedding a single cut ribbon'],
  Polearm: ['thrust', 'drives the polearm on a rising diagonal toward a straw target, rear heel braced and front knee bent', 'a single narrow straw target on a short wooden stand'],
  'Weapon and shield': ['counter', 'bursts from behind the shield with a compact counterstrike, shield angled away from the face and front sole planted', 'a nicked wooden training shield on a short stand'],
  'Dual wield': ['cross-cut', 'strikes across with the lead-hand weapon while the other weapon guards low and the trailing toe pivots', 'one waist-low cord-wrapped practice post'],
  'Single weapon': ['riposte', 'extends the weapon sideways from a bent front knee, free hand drawn back and trailing sole grounded', 'a short padded practice target off the leading hip'],
  Unarmed: ['body blow', 'drives the lead fist into a waist-high practice pad, other fist guarding the ribs and both feet gripping the ground', 'one small leather pad fixed to a squat stand'],
  'Natural weapons': ['rake', 'rakes one clawed hand down a cord-wrapped practice post, the other hand close and both knees bent', 'one short cord-wrapped practice post with fresh scoring'],
  'Beast form': ['transformation strike', 'plants the rear foot and sweeps one partly transformed forearm through the impact arc, the face and planted legs still recognizable', 'a small splintered practice block to the side'],
  Bow: ['release', 'releases the arrow in profile across the panel, drawing fingers opening beside the jaw and the front foot planted', 'a low straw archery butt with one lodged arrow'],
  Crossbow: ['brace and fire', 'fires the crossbow across the panel in a half kneel, supporting the stock with one palm and keeping the trigger elbow low', 'a nicked wooden practice mark on a low stand'],
  Firearm: ['recoil', 'checks the firearm’s recoil with a bent front knee and braced rear foot, muzzle angled across the panel and face clear of its short puff', 'a squat practice block and a tight wisp of powder smoke'],
  Fire: ['ignition', 'turns off the rear heel and sends a tight tongue of flame into the brazier with the named casting gear', 'a small brazier beside the forward foot'],
  Frost: ['freeze', 'bends over the planted front foot as the named focus sends a thin crust of frost over the basin', 'a shallow metal basin set on a low stone'],
  Lightning: ['discharge', 'twists through the casting stroke with bent knees and sends one short spark from the named gear into the ground rod', 'a knee-high metal rod on a weighted base'],
  Dark: ['unbinding', 'draws a tight band of shadow away from the grounded ward stone with the named focus, dropping into a half kneel', 'one palm-wide ward stone on the ground'],
  Elemental: ['release', 'lifts from a low stance and releases a short eddy of grit around the grounded stones, the named focus held clear of the face', 'three small flat stones circled by a tight eddy of grit'],
  Blood: ['sealing', 'leans into a tight turn as the named casting piece pulls a short ribbon of red light around the ward stone', 'a squat ward stone with a small red seal'],
  Fae: ['binding', 'turns on one planted sole and works the named focus as a narrow band of thorn shoots curls around the practice stake', 'a short wooden stake with a few climbing thorns'],
  Holy: ['warding', 'raises the named focus from a half kneel and casts a palm-wide gold ward above the candle', 'one low candle on a weighted holder'],
  Nature: ['binding', 'sinks onto the leading leg and channels through the named focus as a root loops around the stone', 'one grounded stone with a short visible root'],
  Faith: ['deflection', 'braces both feet and leans into the named focus as a narrow shield of light catches a single practice dart', 'one dart breaking against the small ward off the hip'],
  Draconic: ['release', 'pivots from the rear sole and channels a tight flash of bronze light through the named focus at the practice stone', 'one short inscribed stone with abstract marks'],
};

const alternate = {
  'Two-handed heavy': ['rebound', 'checks the rebound of the heavy weapon just below the shoulder, one leg bent with the back heel lifting'],
  'Two-handed graceful': ['diagonal cut', 'steps onto a flat front foot as the long blade descends on a diagonal, both elbows clear of the face'],
  Polearm: ['return sweep', 'advances one foot and hooks the polearm head back in a compact horizontal sweep, both hands spaced along the shaft'],
  'Weapon and shield': ['block', 'takes a short side step and meets a blow with the shield tilted off the chest, the weapon hand held back clear of its rim'],
  'Dual wield': ['parry and thrust', 'drops into a low stance and thrusts with one weapon below chest height, the other raised off the far shoulder'],
  'Single weapon': ['low cut', 'pivots off the rear toe and cuts low across the body with one hand, the free forearm held apart for balance'],
  Unarmed: ['rising blow', 'pushes up off a bent front leg and brings one fist up in a tight arc, other fist held near the chest'],
  'Natural weapons': ['low swipe', 'sinks onto the front leg and sweeps the clawed near hand sideways, far heel planted and far hand covering the ribs'],
  'Beast form': ['rising strike', 'steps into an upward strike with the transformed wrist and elbow, head turned out of its path and the other arm held low'],
  Bow: ['full draw', 'comes to full draw from a half kneel, the bow held across the panel and the drawing wrist anchored beside the jaw'],
  Crossbow: ['recovery', 'lowers the fired crossbow diagonally as the front knee straightens, both hands still supporting the stock'],
  Firearm: ['firing', 'squeezes the trigger as the braced front leg takes the shot, keeping the muzzle across the panel and the face visible'],
  Fire: ['release', 'pushes off the bent rear leg and casts a short sideways burst with the named gear kept below the chin'],
  Frost: ['spread', 'straightens from a half kneel and fans a thin spray of frost along the ground with the named focus'],
  Lightning: ['gathering', 'draws the named gear close to the ribs and grounds both heels as short sparks gather at the focus'],
  Dark: ['release', 'opens into a side turn with one foot planted as the named focus casts a short band of shadow away from the body'],
  Elemental: ['containment', 'bends both knees and lowers the named focus as a tight ring of grit settles just below the working hands'],
  Blood: ['release', 'plants the rear foot and turns the named casting piece in a short outward stroke, a narrow red arc close to the gear'],
  Fae: ['release', 'leans back on the rear foot and sweeps the named focus low, scattering a small handful of lit petals beside the working hand'],
  Holy: ['release', 'rises from a planted front foot and sends a compact gold pulse from the named focus held away from the body'],
  Nature: ['deflection', 'plants both feet and lowers the named focus as a tight spray of leaves peels away to the side'],
  Faith: ['invocation', 'drops onto one knee and channels light through the named focus held beside the near shoulder'],
  Draconic: ['recovery', 'rocks back onto the trailing heel after the cast, a short bronze arc fading just beyond the named focus'],
};

const companionActions = [
  [/ox calf/, 'charges into the padded practice post'],
  [/falcon/, 'swoops with talons extended toward the leather lure'],
  [/fox|hound|cat|lynx/, 'pounces on the moving leather lure'],
  [/boar|bear|ram/, 'drives into the padded practice post'],
  [/snake|serpent/, 'strikes forward at the leather lure'],
];

function styleScene(look, id) {
  if (look.style === 'Animal companion') {
    const motion = companionActions.find(([pattern]) => pattern.test(look.kit))?.[1];
    if (motion) return ['command', 'braces the front foot and signals low as the companion ' + motion, 'one small training target to the side'];
    return;
  }

  if (look.style === 'Throwing') {
    if (/bolas/.test(look.kit)) return ['release', 'opens the casting hand to release the bolas in a short sideways arc, weight over the leading heel', 'a knee-high forked training stake'];
    return ['follow-through', 'finishes a short sideways throw with the throwing hand open, lead sole planted and rear heel rising', 'a small round practice mark on a short stand'];
  }
  if (look.style !== 'Unorthodox') return sceneOrder(id) % 3 === 0 && alternate[look.style] || styles[look.style];
  if (look.skill === 'Ranged') {
    if (/slingstaff/.test(look.kit)) return ['release', 'swings the slingstaff through release with one heel planted and both hands below the face', 'a low stone target with one chipped edge'];
    if (/chakram/.test(look.kit)) return ['release', 'lets one chakram go edge-on across the panel and keeps the second by the rear hip, front heel down', 'one nicked wooden practice peg'];
    return;
  }
  if (look.skill === 'Melee') {
    if (/cargo chain|weighted chain/.test(look.kit)) return ['hooking strike', 'turns from a planted rear foot and snaps the hooked chain low around the training post', 'a short cord-wrapped training post'];
    return;
  }
  return look.skill === 'Magic' ? styles.Elemental : styles.Holy;
}

export function applyMercSplashScenes(looks) {
  const chosen = new Set();
  const staged = new Set();
  const options = Object.entries(looks).filter(([, look]) => !look.workExpansion && !look.designerApproved)
    .sort(([a], [b]) => sceneOrder(a) - sceneOrder(b));
  const eligible = options.filter(([, look]) => !look.legacyKey);
  for (const [id, look] of eligible) {
    const group = id.replace(/-\d+$/, '');
    if (chosen.has(group)) continue;
    const rank = sceneOrder(group) % 5;
    const trade = !look.styleLook && [trades[look.skill], secondTrades[look.skill]].find(candidate => candidate?.[0].test(look.kit));
    const work = trade && (look.skill === 'Smithing' || rank < 3);
    const combat = look.styleLook && rank < 2 && styleScene(look, id);
    const scene = work ? look.skill === 'Smithing' ? forge[sceneOrder(id + '/forge') % forge.length] : trade.slice(1) : combat;
    if (!scene) continue;
    const [phase, action, props] = scene;
    chosen.add(group);
    staged.add(id);
    look.action = action;
    const posture = /\bkneels\b|\bhalf kneel\b|\bone knee (?:down|on the ground)\b|\bdrops onto one knee\b|\bbalances on one knee\b/i.test(action) ? 'kneeling' : undefined;
    look.splashScene = { kind: work ? 'work' : 'combat', phase, posture };
    look.vignette = vignetteFor({ skill: look.skill, style: look.style, variation: sceneOrder(id + '/setting'), props,
      forge: look.skill === 'Smithing' });
  }
  for (const [id, look] of options) {
    if (staged.has(id)) continue;
    look.vignette = vignetteFor({ skill: look.skill, style: look.style, variation: sceneOrder(id + '/setting/' + look.group) });
  }
  const groups = new Map();
  for (const [id, look] of options) {
    const key = id.replace(/-\d+$/, '');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(look);
  }
  for (const group of groups.values()) {
    ensureVignetteVariety(group, (look, variation) => vignetteFor({ skill: look.skill, style: look.style, variation }));
  }
  const previous = JSON.parse(readFileSync(new URL('./looks.json', import.meta.url)));
  stageNewLocations(looks, previous);
  stageSplashDirections(looks, previous, JSON.parse(readFileSync(new URL('./splash-directions.json', import.meta.url))));
  const stale = eligible.find(([id, look]) => look.splashScene && !look.splashScene.location && !staged.has(id));
  if (stale) throw new Error('Merc scene selection changed. Start from retained pre-revision concepts for ' + stale[0]);
}

// One readable line per look keeps the catalog below the repository's file cap.
export function mercCatalogJson(looks) {
  const data = '{\n' + Object.entries(looks).map(([id, look]) =>
    '  ' + JSON.stringify(id) + ': ' + JSON.stringify(look)).join(',\n') + '\n}\n';
  if (Buffer.byteLength(data) >= 10_000_000) throw new Error('Merc look catalog exceeds the 10 MB repository limit');
  return data;
}
